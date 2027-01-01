/* Binance public OI snapshots. No summation or reconstruction from trades. */
(function(root){
  'use strict';
  const DAY=86400000,FIVE_MIN=300000;
  const BUCKET='https://s3-ap-northeast-1.amazonaws.com/data.binance.vision';
  const CDN='https://data.binance.vision/';
  let database;
  function checkAbort(signal){if(signal?.aborted)throw new DOMException('Đã hủy tải','AbortError')}
  function dayString(time){return new Date(time).toISOString().slice(0,10)}
  function dayStart(time){return Math.floor(time/DAY)*DAY}
  function validPoint(point){return Number.isFinite(point.t)&&Number.isFinite(point.coin)&&point.coin>=0&&Number.isFinite(point.v)&&point.v>=0}
  function openCache(){
    if(!database)database=new Promise(resolve=>{
      if(!root.indexedDB){resolve(null);return}
      try{
        const request=root.indexedDB.open('flow-lens-oi-v1',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('entries');
        request.onsuccess=()=>resolve(request.result);
        request.onerror=request.onblocked=()=>resolve(null);
      }catch{resolve(null)}
    });
    return database;
  }
  async function cacheGet(key,maxAge){
    const db=await openCache();if(!db)return null;
    return new Promise(resolve=>{
      try{const request=db.transaction('entries').objectStore('entries').get(key);request.onsuccess=()=>{const value=request.result;resolve(value&&Date.now()-value.savedAt<maxAge?value.data:null)};request.onerror=()=>resolve(null)}catch{resolve(null)}
    });
  }
  async function cachePut(key,data){
    const db=await openCache();if(!db)return;
    await new Promise(resolve=>{
      try{const tx=db.transaction('entries','readwrite');tx.objectStore('entries').put({savedAt:Date.now(),data},key);tx.oncomplete=tx.onerror=tx.onabort=()=>resolve()}catch{resolve()}
    });
  }
  async function removeCache(key){
    const db=await openCache();if(!db)return;
    try{db.transaction('entries','readwrite').objectStore('entries').delete(key)}catch{}
  }
  async function wait(ms,signal){
    checkAbort(signal);
    await new Promise((resolve,reject)=>{
      const abort=()=>{clearTimeout(timer);reject(new DOMException('Đã hủy tải','AbortError'))};
      const timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve()},ms);
      signal?.addEventListener('abort',abort,{once:true});
    });
  }
  async function fetchWithRetry(url,signal){
    for(let attempt=0;attempt<2;attempt++){
      checkAbort(signal);
      const controller=new AbortController(),abort=()=>controller.abort();
      signal?.addEventListener('abort',abort,{once:true});
      const timer=setTimeout(abort,20000);
      try{
        const response=await fetch(url,{signal:controller.signal,credentials:'omit'});
        if(!response.ok){const error=new Error(`HTTP ${response.status}`);error.status=response.status;throw error}
        // Consume within the timeout too; keep the returned body reusable by callers.
        const body=await response.arrayBuffer();
        return body;
      }catch(error){
        checkAbort(signal);
        if(error.status===404||error.status===403||attempt===1)throw error;
      }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
      await wait(500,signal);
    }
  }
  function parseCsv(csv,symbol){
    const lines=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    const headers=lines.shift().split(',').map(value=>value.trim());
    const indices=['create_time','symbol','sum_open_interest','sum_open_interest_value'].map(name=>headers.indexOf(name));
    if(indices.some(index=>index<0))throw new Error('Tệp OI không đúng cấu trúc Binance');
    const points=[];let invalid=0;
    for(const line of lines){
      if(!line.trim())continue;
      const values=line.split(',').map(value=>value.trim());
      if(values[indices[1]]!==symbol)throw new Error('Tệp OI khác mã hợp đồng');
      const date=values[indices[0]],t=Date.parse(date.includes('T')?date.replace(/Z?$/,'Z'):date.replace(' ','T')+'Z');
      const coin=values[indices[2]],v=values[indices[3]];
      const point={t,coin:coin===''?NaN:Number(coin),v:v===''?NaN:Number(v),source:'archive',gapMs:FIVE_MIN*1.5};
      if(validPoint(point))points.push(point);else invalid++;
    }
    if(invalid)throw new Error(`Tệp OI có ${invalid} dòng không hợp lệ`);
    return [...new Map(points.map(point=>[point.t,point])).values()].sort((a,b)=>a.t-b.t);
  }
  function decodeZip(bytes,symbol){
    if(!root.fflate)throw new Error('Không tải được thư viện đọc ZIP');
    const files=root.fflate.unzipSync(new Uint8Array(bytes),{filter:file=>file.name.endsWith('.csv')&&file.originalSize<10*1024*1024});
    const names=Object.keys(files);if(names.length!==1)throw new Error('Tệp ZIP OI không hợp lệ');
    const points=parseCsv(root.fflate.strFromU8(files[names[0]]),symbol);
    if(!points.length)throw new Error('Tệp OI rỗng');
    return points;
  }
  async function listFiles(symbol,start,end,signal){
    const first=dayString(start),last=dayString(end),cacheKey=`index:${symbol}:${first}:${last}`;
    const cached=await cacheGet(cacheKey,6*3600000);if(cached)return cached;
    const prefix=`data/futures/um/daily/metrics/${symbol}/`;
    let token='',files=[];
    do{
      const params=new URLSearchParams({'list-type':'2',prefix,'max-keys':'1000'});
      if(token)params.set('continuation-token',token);else params.set('start-after',`${prefix}${symbol}-metrics-${first}`);
      const xml=new TextDecoder().decode(await fetchWithRetry(`${BUCKET}?${params}`,signal));
      if(!xml.includes('<ListBucketResult'))throw new Error('Không đọc được danh mục OI Binance');
      const keys=[...xml.matchAll(/<Key>([^<]+)<\/Key>/g)].map(match=>match[1]);
      for(const key of keys){
        const match=key.match(/-metrics-(\d{4}-\d{2}-\d{2})\.zip$/);
        if(match&&match[1]>=first&&match[1]<=last)files.push({key,date:match[1]});
      }
      const next=xml.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/)?.[1]||'';
      const pastEnd=keys.some(key=>key>=`${prefix}${symbol}-metrics-${last}.zip.CHECKSUM`);
      if(!xml.includes('<IsTruncated>true</IsTruncated>')||pastEnd)break;
      if(!next||next===token)throw new Error('Danh mục OI thiếu trang tiếp theo');
      token=next;
    }while(true);
    files=[...new Map(files.map(file=>[file.date,file])).values()].sort((a,b)=>a.date.localeCompare(b.date));
    await cachePut(cacheKey,files);return files;
  }
  async function loadDay(symbol,file,signal){
    const cacheKey=`zip:${symbol}:${file.date}`;
    const cached=await cacheGet(cacheKey,7*DAY);
    if(cached){try{return {points:decodeZip(cached,symbol),cached:true}}catch{await removeCache(cacheKey)}}
    let bytes;
    try{bytes=await fetchWithRetry(CDN+file.key,signal)}catch(error){
      checkAbort(signal);if(error.status===404)throw error;
      bytes=await fetchWithRetry(`${BUCKET}/${file.key}`,signal);
    }
    const points=decodeZip(bytes,symbol),expected=Date.parse(file.date+'T00:00:00Z');
    if(points.some(point=>point.t<expected||point.t>=expected+DAY))throw new Error('Timestamp OI nằm ngoài ngày của tệp');
    await cachePut(cacheKey,bytes);return {points,cached:false};
  }
  function mergePoints(...series){
    const points=new Map();
    for(const list of series)for(const point of list)if(validPoint(point))points.set(point.t,point);
    return [...points.values()].sort((a,b)=>a.t-b.t);
  }
  function samplePoints(points,step){
    if(step<=FIVE_MIN)return points;
    const sampled=[];let bucket;
    for(let i=0;i<points.length;i++){
      const point=points[i],current=Math.floor(point.t/step),previous=points[i-1];
      // Keep both sides of a missing-data gap, even inside one display interval.
      const gap=previous&&point.t-previous.t>FIVE_MIN*1.5;
      if(gap&&sampled.at(-1)?.t!==previous.t)sampled.push(previous);
      if(current!==bucket||gap||i===points.length-1)sampled.push(gap?{...point,breakBefore:true}:point);
      bucket=current;
    }
    // Keep gaps detectable after downsampling without joining missing dates.
    return sampled.map(point=>({...point,gapMs:step*1.5}));
  }
  async function load({symbol,start,end,restStart,step=FIVE_MIN,signal,onProgress=()=>{},requestRest}){
    if(!/^[A-Z0-9]+USDT$/.test(symbol))throw new Error('Mã Futures USDT không hợp lệ');
    end=Math.min(end,Date.now());
    const meta={archiveDays:0,cachedDays:0,missingDays:0,failedDays:[],restPoints:0,sources:[],errors:[]};
    let rest=[],archives=[],archiveEnd=Math.min(end,dayStart(restStart)-1);
    if(end>=restStart){
      try{rest=await requestRest(Math.max(start,dayStart(restStart)),end);meta.restPoints=rest.length;if(rest.length)meta.sources.push('API')}
      catch(error){checkAbort(signal);meta.errors.push('OI gần đây: '+error.message)}
      // Also fill from completed daily files when REST is unavailable/empty or leaves a leading gap.
      archiveEnd=rest.length?Math.min(end,rest[0].t-1):Math.min(end,dayStart(Date.now())-1);
    }
    if(start<=archiveEnd){
      onProgress({phase:'index'});
      let files=[];
      try{files=await listFiles(symbol,start,archiveEnd,signal)}catch(error){checkAbort(signal);meta.errors.push('Kho OI: '+error.message)}
      const listed=new Set(files.map(file=>file.date));
      if(!meta.errors.some(error=>error.startsWith('Kho OI:'))){
        for(let day=dayStart(start);day<=dayStart(archiveEnd);day+=DAY)if(!listed.has(dayString(day)))meta.missingDays++;
      }
      let cursor=0,done=0;
      const worker=async()=>{
        while(cursor<files.length){
          checkAbort(signal);const file=files[cursor++];
          try{
            const result=await loadDay(symbol,file,signal);
            // Append in small per-day batches; never spread years of raw 5m data at once.
            archives.push(...samplePoints(result.points,step));
            meta.archiveDays++;if(result.cached)meta.cachedDays++;
          }catch(error){checkAbort(signal);meta.failedDays.push(file.date);meta.errors.push(file.date+': '+error.message)}
          done++;onProgress({phase:'files',done,total:files.length,cached:meta.cachedDays});
        }
      };
      await Promise.all([worker(),worker(),worker()]);
      if(meta.archiveDays)meta.sources.unshift('Binance Public Data');
    }
    checkAbort(signal);
    archives.sort((a,b)=>a.t-b.t);
    for(let i=1;i<archives.length;i++){
      const previous=archives[i-1],point=archives[i];
      if(dayStart(previous.t)!==dayStart(point.t)&&point.t-previous.t>FIVE_MIN*1.5)point.breakBefore=true;
    }
    archives=archives.filter(point=>point.t>=start&&point.t<=end);
    const points=mergePoints(archives,rest).filter(point=>point.t>=start&&point.t<=end);
    meta.first=points[0]?.t;meta.last=points.at(-1)?.t;
    return {points,meta};
  }
  root.OIHistory={load,parseCsv,decodeZip,mergePoints,samplePoints,FIVE_MIN,DAY};
})(typeof window!=='undefined'?window:globalThis);
