const $ = (id) => document.getElementById(id);
const canvas = $('flowChart');
const ctx = canvas.getContext('2d');
const wrap = $('chartWrap');
const futuresCanvas = $('futuresChart');
const futuresCtx = futuresCanvas.getContext('2d');
const futuresWrap = $('futuresChartWrap');
const state = { data: [], market: 'spot', futuresSnapshot: null, futuresHistory: {funding:[],oi:[],errors:[]}, flowAxis: {delta:1,cvd:1}, flowOffset: {delta:0,cvd:0}, futuresAxis: {share:1,funding:1,oi:1,oiCoin:1}, futuresOffset: {share:0,funding:0,oi:0,oiCoin:0}, viewEnd: 0, viewCount: 180, hover: -1, dragX: null, dragY: null, dragEnd: 0, dragAxis: null, dragOffset: 0, dragMode: null, loading: false, lastRequest: 0, requestController:null };
const axisTextColor = '#f5f8fa';
const referenceLineColor = 'rgba(245,248,250,.72)';
let guidePointer = null;
const futuresPaneBounds = [
  {axis:'share',top:0,bottom:.22},
  {axis:'funding',top:.28,bottom:.45},
  {axis:'oi',top:.53,bottom:.70},
  {axis:'oiCoin',top:.78,bottom:1}
];
const endpoints = {
  spot: ['https://api.binance.com', 'https://api1.binance.com', 'https://api2.binance.com', 'https://api3.binance.com'],
  futures: ['https://fapi.binance.com']
};
const marketConfig = {
  spot: { label: 'Binance Spot', klinePath: '/api/v3/klines' },
  futures: { label: 'Binance Futures', klinePath: '/fapi/v1/klines' }
};
const fallbackSymbols=['BTC','ETH','BNB','SOL','XRP','DOGE','ADA','AVAX','LINK','BCH','SUI','DOT','LTC','TRX','NEAR','APT','ARB','OP','QNT','API3'];
const symbolUniverse={spot:[],futures:[]};
let symbolHighlight=-1;

function cleanSymbol(value) {
  let s = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.endsWith('USDT')) s = s.slice(0, -4);
  return s;
}
function fullSymbol(){ return `${cleanSymbol($('symbolInput').value)}USDT`; }
function closeSymbolSuggestions(){
  $('symbolSuggestions').hidden=true;
  $('symbolInput').setAttribute('aria-expanded','false');
  $('symbolInput').removeAttribute('aria-activedescendant');
  symbolHighlight=-1;
}
function selectSuggestedSymbol(symbol){
  $('symbolInput').value=symbol;
  closeSymbolSuggestions();
  $('symbolInput').focus();
}
function highlightSymbolSuggestion(index){
  const buttons=[...$('symbolSuggestions').querySelectorAll('button')];
  if(!buttons.length)return;
  symbolHighlight=(index+buttons.length)%buttons.length;
  buttons.forEach((button,i)=>button.classList.toggle('active',i===symbolHighlight));
  const active=buttons[symbolHighlight];
  $('symbolInput').setAttribute('aria-activedescendant',active.id);
  active.scrollIntoView({block:'nearest'});
}
function renderSymbolSuggestions(){
  const menu=$('symbolSuggestions'),query=cleanSymbol($('symbolInput').value);
  const universe=symbolUniverse[state.market].length?symbolUniverse[state.market]:fallbackSymbols;
  const matches=query?universe.filter(symbol=>symbol.startsWith(query)):fallbackSymbols.filter(symbol=>universe.includes(symbol));
  menu.replaceChildren();symbolHighlight=-1;
  if(!matches.length){
    const empty=document.createElement('span');empty.className='suggestion-empty';empty.textContent=`Không tìm thấy coin bắt đầu bằng “${query}”`;menu.appendChild(empty);
  }else matches.forEach((symbol,index)=>{
    const button=document.createElement('button');button.type='button';button.id=`symbol-option-${index}`;button.setAttribute('role','option');
    const code=document.createElement('b');code.textContent=symbol;
    const quote=document.createElement('small');quote.textContent='/USDT';
    button.append(code,quote);button.addEventListener('pointerdown',event=>event.preventDefault());button.addEventListener('click',()=>selectSuggestedSymbol(symbol));menu.appendChild(button);
  });
  menu.hidden=false;$('symbolInput').setAttribute('aria-expanded','true');
}
async function ensureSymbolUniverse(){
  const market=state.market;
  if(symbolUniverse[market].length)return;
  const key=`flowLensSymbols:${market}`;
  try{
    const cached=JSON.parse(localStorage.getItem(key));
    if(cached&&Date.now()-cached.time<12*3600000&&Array.isArray(cached.symbols)&&cached.symbols.length){symbolUniverse[market]=cached.symbols;renderSymbolSuggestions();return}
  }catch{}
  try{
    const path=market==='futures'?'/fapi/v1/exchangeInfo':'/api/v3/exchangeInfo';
    const response=await fetch(`${endpoints[market][0]}${path}`,{cache:'no-store'}),body=await response.json();
    if(!response.ok)throw new Error(body.msg||`HTTP ${response.status}`);
    const symbols=(body.symbols||[]).filter(item=>item.quoteAsset==='USDT'&&item.status==='TRADING'&&(market!=='futures'||item.contractType==='PERPETUAL')).map(item=>item.baseAsset).filter(Boolean);
    symbolUniverse[market]=[...new Set(symbols)].sort();
    localStorage.setItem(key,JSON.stringify({time:Date.now(),symbols:symbolUniverse[market]}));
    if(document.activeElement===$('symbolInput')&&state.market===market)renderSymbolSuggestions();
  }catch{}
}
function compact(n){
  const a = Math.abs(n); const sign = n < 0 ? '−' : '';
  if (a >= 1e9) return sign + (a/1e9).toFixed(2) + 'B';
  if (a >= 1e6) return sign + (a/1e6).toFixed(2) + 'M';
  if (a >= 1e3) return sign + (a/1e3).toFixed(2) + 'K';
  return sign + a.toFixed(a < 10 ? 2 : 0);
}
function priceFmt(n){
  if (n >= 1000) return n.toLocaleString('en-US',{maximumFractionDigits:2});
  if (n >= 1) return n.toLocaleString('en-US',{maximumFractionDigits:4});
  return n.toLocaleString('en-US',{maximumFractionDigits:8});
}
function timeFmt(t, detailed=false){
  const d = new Date(t);
  return new Intl.DateTimeFormat('vi-VN', detailed ? {day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'} : {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(d);
}
let workspaceTab = 'spot';
function setStatus(kind, text){
  if(workspaceTab==='news')return;
  $('statusDot').className = `status-dot ${kind || ''}`; $('statusText').textContent = text;
}
function setLoading(value,{silent=false}={}){
  state.loading=value;
  document.querySelectorAll('.control-deck input, .control-deck select, .market-tab:not(#newsTab)').forEach(element=>element.disabled=value);
  $('loadButton').disabled=value;$('cancelLoad').hidden=!value||silent;
  if(!silent){if(value)$('loading').innerHTML='<span></span>Đang lấy dữ liệu Binance…';$('loading').hidden=!value}
}
function showOiProgress(progress){
  const message=progress.phase==='index'?'Đang tìm OI trong kho lịch sử Binance…':`Đang tải OI lịch sử ${progress.done}/${progress.total} ngày · ${progress.cached} từ cache`;
  $('oiLoadProgress').textContent=message;$('oiLoadProgress').hidden=false;
  if(!$('loading').hidden)$('loading').textContent=message;
}
function localDateTimeValue(ms){
  const d=new Date(ms); return new Date(ms-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
function ensureHistoryDefaults(){
  const now=Date.now();
  if(!$('endTimeInput').value)$('endTimeInput').value=localDateTimeValue(now);
  if(!$('startTimeInput').value)$('startTimeInput').value=localDateTimeValue(now-7*86400000);
}
function selectedTimeRange(){
  if($('rangeMode').value!=='history')return {};
  const startTime=new Date($('startTimeInput').value).getTime(),endTime=new Date($('endTimeInput').value).getTime();
  if(!Number.isFinite(startTime)||!Number.isFinite(endTime))throw new Error('Hãy chọn đầy đủ thời gian bắt đầu và kết thúc.');
  if(startTime>=endTime)throw new Error('Thời gian bắt đầu phải trước thời gian kết thúc.');
  return {startTime,endTime};
}
function updateRangeControls(){
  const history=$('rangeMode').value==='history';
  $('historyFields').hidden=!history;
  $('liveToggle').disabled=history;
  $('liveToggle').closest('.live-toggle').classList.toggle('is-paused',history);
  if(history)ensureHistoryDefaults();
}

async function requestKlineBatch(symbol,interval,limit,{startTime,endTime}={}){
  const params = new URLSearchParams({symbol,interval,limit:String(limit)});
  if(startTime !== undefined) params.set('startTime',String(startTime));
  if(endTime !== undefined) params.set('endTime',String(endTime));
  let lastError;
  for (const base of endpoints[state.market]) {
    try {
      const response = await fetch(`${base}${marketConfig[state.market].klinePath}?${params}`, {cache:'no-store',signal:state.requestController?.signal});
      const body = await response.json();
      if (!response.ok) throw new Error(body.msg || `HTTP ${response.status}`);
      return body;
    } catch (error) { if(state.requestController?.signal.aborted)throw error;lastError = error; }
  }
  throw lastError || new Error('Không thể kết nối Binance.');
}
async function requestFuturesSnapshot(symbol){
  const base=endpoints.futures[0],params=new URLSearchParams({symbol});
  const [premiumResponse,oiResponse]=await Promise.all([
    fetch(`${base}/fapi/v1/premiumIndex?${params}`,{cache:'no-store',signal:state.requestController?.signal}),
    fetch(`${base}/fapi/v1/openInterest?${params}`,{cache:'no-store',signal:state.requestController?.signal})
  ]);
  const [premium,oi]=await Promise.all([premiumResponse.json(),oiResponse.json()]);
  if(!premiumResponse.ok)throw new Error(premium.msg||`HTTP ${premiumResponse.status}`);
  if(!oiResponse.ok)throw new Error(oi.msg||`HTTP ${oiResponse.status}`);
  return {funding:Number(premium.lastFundingRate),mark:Number(premium.markPrice),index:Number(premium.indexPrice),oi:Number(oi.openInterest),oiTime:Number(oi.time),fundingTime:Number(premium.time)};
}
async function requestFuturesJson(path,params){
  const response=await fetch(`${endpoints.futures[0]}${path}?${new URLSearchParams(params)}`,{cache:'no-store',signal:state.requestController?.signal});
  const body=await response.json();
  if(!response.ok)throw new Error(body.msg||`HTTP ${response.status}`);
  return body;
}
function oiPeriod(interval){
  return ['5m','15m','30m','1h','2h','4h','6h','12h','1d'].includes(interval)?interval:interval==='1m'?'5m':'1d';
}
async function requestFuturesHistory(symbol,rows){
  const start=Number(rows[0][0]),end=Math.min(Date.now(),Number(rows.at(-1)[6]||rows.at(-1)[0]),selectedTimeRange().endTime??Infinity);
  const period=oiPeriod($('intervalSelect').value),step=({'5m':5,'15m':15,'30m':30,'1h':60,'2h':120,'4h':240,'6h':360,'12h':720,'1d':1440}[period])*60000;
  const fundingTask=(async()=>{
    let cursor=start,all=[];
    for(let page=0;page<5&&cursor<=end;page++){
      const batch=await requestFuturesJson('/fapi/v1/fundingRate',{symbol,startTime:String(cursor),endTime:String(end),limit:'1000'});
      if(!Array.isArray(batch)||!batch.length)break;
      all=all.concat(batch);
      const next=Number(batch.at(-1).fundingTime)+1;
      if(batch.length<1000||next<=cursor)break;
      cursor=next;
    }
    return all.map(point=>({t:Number(point.fundingTime),v:Number(point.fundingRate)})).filter(point=>Number.isFinite(point.t)&&Number.isFinite(point.v));
  })();
  const oiTask=OIHistory.load({symbol,start,end,restStart:Date.now()-29*86400000,step,signal:state.requestController?.signal,onProgress:showOiProgress,
    requestRest:async(from,to)=>{
      let cursor=from,all=[];
      while(cursor<=to){
        const batch=await requestFuturesJson('/futures/data/openInterestHist',{symbol,period,startTime:String(cursor),endTime:String(to),limit:'500'});
        if(!Array.isArray(batch))throw new Error('OI API không đúng định dạng');
        if(!batch.length)break;
        all=all.concat(batch);
        const next=Number(batch.at(-1).timestamp)+1;
        if(next<=cursor)throw new Error('OI API không tiến tới trang tiếp theo');
        if(batch.length<500)break;
        cursor=next;
      }
      return OIHistory.mergePoints(all.map(point=>({t:Number(point.timestamp),v:Number(point.sumOpenInterestValue),coin:Number(point.sumOpenInterest),source:'rest',gapMs:step*1.5})));
    }
  });
  const [fundingResult,oiResult]=await Promise.allSettled([fundingTask,oiTask]);
  return {
    funding:fundingResult.status==='fulfilled'?fundingResult.value:[],
    oi:oiResult.status==='fulfilled'?oiResult.value.points:[],
    oiMeta:oiResult.status==='fulfilled'?oiResult.value.meta:null,
    errors:[...([fundingResult,oiResult].filter(result=>result.status==='rejected').map(result=>result.reason?.message||'Nguồn lịch sử không khả dụng')),...(oiResult.status==='fulfilled'?oiResult.value.meta.errors:[])]
  };
}
async function requestKlineHistory(symbol,interval,count,{startTime,endTime}={}){
  let rows=[];
  if(startTime!==undefined){
    let cursor=startTime;
    while(rows.length<count && cursor<=endTime){
      const batchLimit=Math.min(1000,count-rows.length);
      const batch=await requestKlineBatch(symbol,interval,batchLimit,{startTime:cursor,endTime});
      if(!batch.length)break;
      rows=rows.concat(batch);
      if(batch.length<batchLimit)break;
      const next=Number(batch.at(-1)[0])+1;
      if(next<=cursor)break;
      cursor=next;
    }
  }else{
    let cursorEnd=endTime;
    while(rows.length<count){
      const batchLimit=Math.min(1000,count-rows.length);
      const batch=await requestKlineBatch(symbol,interval,batchLimit,{endTime:cursorEnd});
      if(!batch.length)break;
      rows=batch.concat(rows);
      if(batch.length<batchLimit)break;
      cursorEnd=Number(batch[0][0])-1;
    }
  }
  const unique=[...new Map(rows.map(row=>[Number(row[0]),row])).values()].sort((a,b)=>Number(a[0])-Number(b[0]));
  return startTime!==undefined?unique.slice(0,count):unique.slice(-count);
}
function aggregateKlines(rows,sizeMs,anchorMs=0){
  const groups=new Map();
  for(const row of rows){
    const t=Number(row[0]);
    const bucket=anchorMs+Math.floor((t-anchorMs)/sizeMs)*sizeMs;
    let out=groups.get(bucket);
    if(!out){
      out=[bucket,row[1],row[2],row[3],row[4],Number(row[5]),bucket+sizeMs-1,Number(row[7]),Number(row[8]),Number(row[9]),Number(row[10]),row[11]];
      groups.set(bucket,out);
    }else{
      out[2]=String(Math.max(Number(out[2]),Number(row[2])));
      out[3]=String(Math.min(Number(out[3]),Number(row[3])));
      out[4]=row[4]; out[5]+=Number(row[5]); out[7]+=Number(row[7]); out[8]+=Number(row[8]); out[9]+=Number(row[9]); out[10]+=Number(row[10]);
    }
  }
  return [...groups.values()].sort((a,b)=>Number(a[0])-Number(b[0]));
}
async function fetchKlines(){
  const symbol = fullSymbol();
  if (!symbol || symbol === 'USDT') throw new Error('Nhập mã coin, ví dụ BTC hoặc SUI.');
  const interval=$('intervalSelect').value,limit=Number($('limitSelect').value),range=selectedTimeRange();
  if(interval==='4d'){
    const day=86400000,size=4*day,startTime=range.startTime===undefined?undefined:Math.floor(range.startTime/size)*size;
    const rows=await requestKlineHistory(symbol,'1d',limit*4+4,{startTime,endTime:range.endTime});
    const result=aggregateKlines(rows,size).filter(row=>(startTime===undefined||Number(row[0])>=startTime)&&(range.endTime===undefined||Number(row[0])<=range.endTime));
    return startTime===undefined?result.slice(-limit):result.slice(0,limit);
  }
  if(interval==='2w'){
    const week=7*86400000,size=2*week,mondayEpoch=Date.UTC(1970,0,5);
    const startTime=range.startTime===undefined?undefined:mondayEpoch+Math.floor((range.startTime-mondayEpoch)/size)*size;
    const rows=await requestKlineHistory(symbol,'1w',limit*2+2,{startTime,endTime:range.endTime});
    const result=aggregateKlines(rows,size,mondayEpoch).filter(row=>(startTime===undefined||Number(row[0])>=startTime)&&(range.endTime===undefined||Number(row[0])<=range.endTime));
    return startTime===undefined?result.slice(-limit):result.slice(0,limit);
  }
  if(range.startTime!==undefined)return requestKlineHistory(symbol,interval,limit,range);
  return requestKlineBatch(symbol,interval,limit);
}
function parse(rows){
  let cvd=0, day=''; const resetDaily=$('anchorSelect').value==='day';
  return rows.map(r=>{
    const quote=Number(r[7]), buy=Number(r[10]), delta=2*buy-quote;
    const currentDay=new Date(r[0]).toISOString().slice(0,10);
    if(resetDaily && currentDay!==day) cvd=0;
    cvd+=delta; day=currentDay;
    return {t:Number(r[0]),end:Number(r[6]),o:Number(r[1]),h:Number(r[2]),l:Number(r[3]),c:Number(r[4]),quote,buy,delta,cvd,closed:Number(r[6])<Date.now()};
  });
}
async function loadData({silent=false}={}){
  if(state.loading) return;
  const atRight = state.viewEnd >= state.data.length;
  let succeeded=false;
  state.requestController=new AbortController();setLoading(true,{silent});
  $('oiLoadProgress').hidden=true;
  setStatus('', 'Đang lấy dữ liệu…');
  try{
    const symbol=fullSymbol();
    const [rows,futuresSnapshot]=await Promise.all([
      fetchKlines(),
      state.market==='futures'?requestFuturesSnapshot(symbol).catch(error=>{if(state.requestController.signal.aborted)throw error;return null}):Promise.resolve(null)
    ]);
    if(!rows.length)throw new Error('Không có dữ liệu trong khoảng thời gian đã chọn.');
    let futuresHistory=state.futuresHistory;
    if(state.market==='futures'&&(!silent||Date.now()-(futuresHistory.loadedAt||0)>300000)){
      futuresHistory=await requestFuturesHistory(symbol,rows);futuresHistory.loadedAt=Date.now();
    }
    if(state.requestController.signal.aborted)throw new DOMException('Đã hủy tải','AbortError');
    if(state.market==='futures'&&futuresSnapshot&&$('rangeMode').value==='latest'){
      // Keep only one live point and preserve its actual observation time.
      futuresHistory.funding=[...futuresHistory.funding.filter(point=>!point.live&&point.t!==futuresSnapshot.fundingTime),{t:futuresSnapshot.fundingTime,v:futuresSnapshot.funding,live:true}].sort((a,b)=>a.t-b.t);
      futuresHistory.oi=[...futuresHistory.oi.filter(point=>!point.live&&point.t!==futuresSnapshot.oiTime),{t:futuresSnapshot.oiTime,v:futuresSnapshot.oi*futuresSnapshot.mark,coin:futuresSnapshot.oi,live:true,source:'live',gapMs:stepForOi()}].sort((a,b)=>a.t-b.t);
    }
    state.data=parse(rows); state.futuresSnapshot=futuresSnapshot; state.futuresHistory=futuresHistory; state.lastRequest=Date.now();
    if(!silent){state.flowAxis={delta:1,cvd:1};state.flowOffset={delta:0,cvd:0};state.futuresAxis={share:1,funding:1,oi:1,oiCoin:1};state.futuresOffset={share:0,funding:0,oi:0,oiCoin:0}}
    state.viewCount=Math.min(Number($('limitSelect').value), Math.max(45,state.viewCount));
    if(atRight || !silent) state.viewEnd=state.data.length;
    else state.viewEnd=Math.min(state.viewEnd,state.data.length);
    updateMetrics(); resizeAndDraw();
    const history=$('rangeMode').value==='history';
    setStatus('online', history?`${timeFmt(state.data[0].t,true)} → ${timeFmt(state.data.at(-1).t,true)}`:`${marketConfig[state.market].label} · ${timeFmt(state.data.at(-1).t,true)}`);
    localStorage.setItem('flowLensPrefs',JSON.stringify({market:state.market,symbol:cleanSymbol($('symbolInput').value),interval:$('intervalSelect').value,limit:$('limitSelect').value,anchor:$('anchorSelect').value,rangeMode:$('rangeMode').value,startTime:$('startTimeInput').value,endTime:$('endTimeInput').value}));
    succeeded=true;
  }catch(error){
    if(state.requestController.signal.aborted){setStatus('', 'Đã hủy tải · giữ dữ liệu trước đó');return}
    setStatus('error','Lỗi dữ liệu');
    if(!silent){ $('loading').hidden=false; $('loading').innerHTML=`<span style="display:none"></span>${escapeHtml(error.message)} — kiểm tra mã coin hoặc kết nối.`; }
  }finally{setLoading(false,{silent:true});$('oiLoadProgress').hidden=true;if(succeeded||state.requestController.signal.aborted)$('loading').hidden=true;}
}
function stepForOi(){return ({'5m':5,'15m':15,'30m':30,'1h':60,'2h':120,'4h':240,'6h':360,'12h':720,'1d':1440}[oiPeriod($('intervalSelect').value)])*90000}
function escapeHtml(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
function updateMetrics(){
  if(!state.data.length)return; const d=state.data.at(-1),interval=$('intervalSelect').value,bars24={'1m':1440,'5m':288,'15m':96,'1h':24,'4h':6,'12h':2,'1d':1}[interval];
  let reference,label;
  if(bars24 && state.data.length>bars24){reference=state.data[state.data.length-1-bars24];label='khoảng 24h'}
  else if(bars24){reference=state.data[0];label='từ đầu vùng tải'}
  else{reference=state.data[Math.max(0,state.data.length-2)];label='so với nến trước'}
  const change=(d.c/reference.c-1)*100;
  $('lastPrice').textContent=`${priceFmt(d.c)} USDT`; $('priceChange').textContent=`${change>=0?'+':''}${change.toFixed(2)}% · ${label}`; $('priceChange').className=change>=0?'positive':'negative';
  $('lastDelta').textContent=`${d.delta>=0?'+':''}${compact(d.delta)} USDT`; $('lastDelta').className=d.delta>=0?'positive':'negative';
  $('deltaShare').textContent=`${d.quote?Math.abs(d.delta/d.quote*100).toFixed(2):'0.00'}% volume nến`;
  $('lastCvd').textContent=`${d.cvd>=0?'+':''}${compact(d.cvd)} USDT`; $('lastCvd').className=d.cvd>=0?'positive':'negative';
  $('buyShare').textContent=`${d.quote?(d.buy/d.quote*100).toFixed(2):'0.00'}%`;
  $('cvdAnchorLabel').textContent=$('anchorSelect').value==='day'?'Tính lại mỗi ngày UTC':'Tính từ đầu dữ liệu';
  if(state.market==='futures')$('oiCoinPaneLabel').textContent=`OI SỐ LƯỢNG · ${cleanSymbol($('symbolInput').value)}`;
  if(state.market==='futures'&&state.futuresSnapshot){
    const f=state.futuresSnapshot;
    $('fundingRate').textContent=`${f.funding>=0?'+':''}${(f.funding*100).toFixed(4)}%`;
    $('fundingRate').className=f.funding>=0?'positive':'negative';
    $('markPrice').textContent=`Mark ${priceFmt(f.mark)} · Index ${priceFmt(f.index)}`;
    $('openInterest').textContent=`${compact(f.oi)} ${cleanSymbol($('symbolInput').value)}`;
    $('openInterestUsd').textContent=`≈ ${compact(f.oi*f.mark)} USDT`;
  }else if(state.market==='futures'){
    $('fundingRate').textContent='—';$('markPrice').textContent='Snapshot hiện tại không khả dụng';$('openInterest').textContent='—';$('openInterestUsd').textContent='Đọc OI lịch sử trong chart bên dưới';
  }
}
function showWorkspace(tab){
  workspaceTab=tab;
  $('marketWorkspace').hidden=tab==='news';
  $('newsWorkspace').hidden=tab!=='news';
  document.querySelectorAll('.market-tab').forEach(button=>{
    const active=button.dataset.market===tab;
    button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));
  });
}
function openNews(){
  showWorkspace('news');
  closeSymbolSuggestions();
  $('brandSubtitle').textContent='Tin thị trường · nghiên cứu phản ứng BTC';
  $('statusDot').className='status-dot';
  $('statusText').textContent='Kho sự kiện';
  document.dispatchEvent(new Event('flowlens:news'));
}
function applyMarket(market,{reload=true}={}){
  state.market=market==='futures'?'futures':'spot';
  showWorkspace(state.market);
  const futures=state.market==='futures';
  document.querySelectorAll('.futures-only').forEach(card=>card.hidden=!futures);
  document.querySelectorAll('.spot-only').forEach(card=>card.hidden=futures);
  $('metricsGrid').classList.toggle('futures-mode',futures);
  $('brandSubtitle').textContent=futures?'USDⓈ-M Futures order flow · dữ liệu công khai Binance':'Spot order flow · dữ liệu công khai Binance';
  $('deltaTitle').textContent=`${futures?'Futures':'Spot'} taker delta nến cuối`;
  $('cvdTitle').textContent=`${futures?'Futures':'Spot'} CVD hiện tại`;
  $('buyTitle').textContent=`${futures?'Futures':'Spot'} buy chủ động`;
  $('deltaPaneLabel').textContent=`${futures?'FUTURES':'SPOT'} TAKER DELTA`;
  $('cvdPaneLabel').textContent=`${futures?'FUTURES':'SPOT'} CVD`;
  $('marketNote').innerHTML=futures?'Delta và CVD tính từ giao dịch USDⓈ-M Futures đã khớp. Đọc kèm <b>Open Interest</b> và <b>Funding</b>; không xem CVD là tín hiệu mua bán độc lập.':'Delta = 2 × taker buy quote volume − tổng quote volume. CVD chỉ đại diện <b>Binance Spot</b>, không phải toàn thị trường.';
  $('loading').innerHTML='<span></span>Đang lấy dữ liệu Binance…';
  state.data=[];state.futuresSnapshot=null;state.futuresHistory={funding:[],oi:[],errors:[]};state.viewEnd=0;state.hover=-1;
  guidePointer=null;$('tooltip').hidden=$('futuresTooltip').hidden=true;
  closeSymbolSuggestions();
  if(reload)loadData();
}
function visible(){ const end=Math.min(state.data.length,Math.max(state.viewCount,state.viewEnd)); const start=Math.max(0,end-state.viewCount); return {arr:state.data.slice(start,end),start,end}; }
function resizeAndDraw(){
  const rect=wrap.getBoundingClientRect(), ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(rect.width*ratio); canvas.height=Math.round(rect.height*ratio); canvas.style.width=rect.width+'px'; canvas.style.height=rect.height+'px';
  ctx.setTransform(ratio,0,0,ratio,0,0); draw(rect.width,rect.height);
  if(state.market==='futures'){
    const futuresRect=futuresWrap.getBoundingClientRect();
    if(futuresRect.width&&futuresRect.height){
      futuresCanvas.width=Math.round(futuresRect.width*ratio);futuresCanvas.height=Math.round(futuresRect.height*ratio);futuresCanvas.style.width=futuresRect.width+'px';futuresCanvas.style.height=futuresRect.height+'px';
      futuresCtx.setTransform(ratio,0,0,ratio,0,0);drawFutures(futuresRect.width,futuresRect.height);
    }
  }
}
function range(values,pad=.08){ let min=Infinity,max=-Infinity;for(const value of values){min=Math.min(min,value);max=Math.max(max,value)}if(min===max){min-=1;max+=1} const p=(max-min)*pad; return [min-p,max+p]; }
function yMap(v,min,max,top,bottom){ return bottom-(v-min)/(max-min)*(bottom-top); }
function drawReferenceLine(context,value,pane,left,right){
  const y=yMap(value,pane.min,pane.max,pane.top,pane.bottom);
  if(y<pane.top||y>pane.bottom)return;
  context.save();context.strokeStyle=referenceLineColor;context.lineWidth=1;context.setLineDash([4,4]);
  context.beginPath();context.moveTo(left,y);context.lineTo(right,y);context.stroke();context.restore();
}
function drawGuideAxisTag(context,text,x,y,width,align='left'){
  context.save();
  context.font='11px ui-monospace, monospace';
  const tagWidth=Math.min(width,Math.ceil(context.measureText(text).width)+12);
  context.fillStyle='#344852';
  context.fillRect(align==='right'?x-tagWidth:x,y-9,tagWidth,18);
  context.fillStyle=axisTextColor;
  context.textAlign=align;
  context.textBaseline='middle';
  context.fillText(text,x+(align==='right'?-6:6),y,Math.max(1,tagWidth-12));
  context.restore();
}
function drawHorizontalGuide(context,y,pane,left,right,axisWidth){
  if(!(y>=pane.top&&y<=pane.bottom)||pane.bottom<=pane.top)return;
  const value=pane.max-(pane.max-pane.min)*(y-pane.top)/(pane.bottom-pane.top);
  context.save();
  context.strokeStyle='rgba(210,230,234,.56)';
  context.lineWidth=1;
  context.setLineDash([3,4]);
  context.beginPath();context.moveTo(left,y);context.lineTo(right,y);context.stroke();
  context.restore();
  drawGuideAxisTag(context,pane.label(value),right+1,y,axisWidth-1);
}
function draw(w,h){
  ctx.clearRect(0,0,w,h); const {arr,start}=visible(); if(!arr.length)return;
  const left=50,right=w-68, priceTop=18,priceBottom=h*.55,deltaTop=h*.61,deltaBottom=h*.76,cvdTop=h*.82,cvdBottom=h-34;
  const [pmin,pmax]=range(arr.flatMap(d=>[d.l,d.h]),.04),deltaHalf=Math.max(...arr.map(d=>Math.abs(d.delta)),1)*state.flowAxis.delta,deltaShift=state.flowOffset.delta*deltaHalf*2,dmin=-deltaHalf+deltaShift,dmax=deltaHalf+deltaShift,[baseCmin,baseCmax]=range(arr.map(d=>d.cvd),.08),cmid=(baseCmin+baseCmax)/2,chalf=(baseCmax-baseCmin)/2*state.flowAxis.cvd,cshift=state.flowOffset.cvd*chalf*2,cmin=cmid-chalf+cshift,cmax=cmid+chalf+cshift;
  ctx.font='11px ui-monospace, monospace'; ctx.lineWidth=1;
  const panes=[{top:priceTop,bottom:priceBottom,min:pmin,max:pmax,label:priceFmt},
    {top:deltaTop,bottom:deltaBottom,min:dmin,max:dmax,label:compact},
    {top:cvdTop,bottom:cvdBottom,min:cmin,max:cmax,label:compact}];
  panes.forEach(pane=>{
    for(let i=0;i<=4;i++){const y=pane.top+(pane.bottom-pane.top)*i/4;ctx.strokeStyle='#17282e';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();const val=pane.max-(pane.max-pane.min)*i/4;ctx.fillStyle=axisTextColor;ctx.textAlign='left';ctx.fillText(pane.label(val),right+7,y+4)}
  });
  const step=(right-left)/Math.max(arr.length,1), x=i=>left+(i+.5)*step;
  const candleW=Math.max(1,Math.min(8,step*.62));
  if(step<3){ctx.strokeStyle='#66b7ff';ctx.lineWidth=1.4;ctx.beginPath();arr.forEach((d,i)=>{const xx=x(i),yy=yMap(d.c,pmin,pmax,priceTop,priceBottom);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)});ctx.stroke();}
  else arr.forEach((d,i)=>{const xx=x(i), up=d.c>=d.o, color=up?'#35e0b7':'#ff6b6b';ctx.strokeStyle=color;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(xx,yMap(d.h,pmin,pmax,priceTop,priceBottom));ctx.lineTo(xx,yMap(d.l,pmin,pmax,priceTop,priceBottom));ctx.stroke();const yo=yMap(d.o,pmin,pmax,priceTop,priceBottom),yc=yMap(d.c,pmin,pmax,priceTop,priceBottom);ctx.fillRect(xx-candleW/2,Math.min(yo,yc),candleW,Math.max(1,Math.abs(yc-yo)));});
  const zero=yMap(0,dmin,dmax,deltaTop,deltaBottom);
  drawReferenceLine(ctx,0,{top:deltaTop,bottom:deltaBottom,min:dmin,max:dmax},left,right);
  drawReferenceLine(ctx,0,{top:cvdTop,bottom:cvdBottom,min:cmin,max:cmax},left,right);
  ctx.save();ctx.beginPath();ctx.rect(left,deltaTop,right-left,deltaBottom-deltaTop);ctx.clip();arr.forEach((d,i)=>{const xx=x(i),yy=yMap(d.delta,dmin,dmax,deltaTop,deltaBottom);ctx.fillStyle=d.delta>=0?'rgba(53,224,183,.76)':'rgba(255,107,107,.76)';ctx.fillRect(xx-Math.max(1,step*.32),Math.min(zero,yy),Math.max(1,step*.64),Math.max(1,Math.abs(yy-zero)));});ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(left,cvdTop,right-left,cvdBottom-cvdTop);ctx.clip();ctx.strokeStyle='#f2b84b';ctx.lineWidth=1.6;ctx.beginPath();arr.forEach((d,i)=>{const xx=x(i),yy=yMap(d.cvd,cmin,cmax,cvdTop,cvdBottom);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)});ctx.stroke();ctx.restore();
  const labels=6;ctx.fillStyle=axisTextColor;ctx.textAlign='center';ctx.font='10px ui-monospace, monospace';for(let i=0;i<labels;i++){const idx=Math.round((arr.length-1)*i/(labels-1));ctx.fillText(timeFmt(arr[idx].t),x(idx),h-11)}
  if(state.hover>=start && state.hover<start+arr.length){const i=state.hover-start,xx=x(i);ctx.strokeStyle='rgba(210,230,234,.35)';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(xx,priceTop);ctx.lineTo(xx,cvdBottom);ctx.stroke();ctx.setLineDash([]);}
  drawActiveHorizontalGuide(ctx,canvas,panes,left,right,w);
}
function latestAtOrBefore(series,t){
  let low=0,high=series.length-1,found=null;
  while(low<=high){const mid=(low+high)>>1;if(series[mid].t<=t){found=series[mid];low=mid+1}else high=mid-1}
  return found;
}
function drawFutures(w,h){
  futuresCtx.clearRect(0,0,w,h);const {arr,start}=visible();if(!arr.length)return;
  const left=50,right=w-68,tMin=arr[0].t,last=arr.at(-1),tMax=last.end+1||last.t+60000,xTime=t=>left+(t-tMin)/(tMax-tMin||1)*(right-left);
  const shareHalf=50*state.futuresAxis.share,shareShift=state.futuresOffset.share*shareHalf*2;
  const panes=futuresPaneBounds.map((pane,index)=>({...pane,top:index===0?18:h*pane.top,bottom:index===3?h-34:h*pane.bottom,min:0,max:1,label:index===0?v=>`${v.toFixed(0)}%`:index===1?v=>`${v.toFixed(4)}%`:compact}));
  panes[0].min=50-shareHalf+shareShift;panes[0].max=50+shareHalf+shareShift;
  const funding=state.futuresHistory.funding.filter(point=>point.t>=tMin&&point.t<=tMax).map(point=>({t:point.t,v:point.v*100}));
  const oi=state.futuresHistory.oi.filter(point=>point.t>=tMin&&point.t<=tMax);
  const oiCoin=oi.filter(point=>Number.isFinite(point.coin)).map(point=>({...point,v:point.coin}));
  const fundingAbs=Math.max(...funding.map(point=>Math.abs(point.v)),.0001)*state.futuresAxis.funding,fundingShift=state.futuresOffset.funding*fundingAbs*2;panes[1].min=-fundingAbs+fundingShift;panes[1].max=fundingAbs+fundingShift;
  [oi,oiCoin].forEach((series,index)=>{const pane=panes[index+2];if(!series.length)return;const [baseMin,baseMax]=range(series.map(point=>point.v),.08),mid=(baseMin+baseMax)/2,half=(baseMax-baseMin)/2*state.futuresAxis[pane.axis],shift=state.futuresOffset[pane.axis]*half*2;pane.min=mid-half+shift;pane.max=mid+half+shift});
  futuresCtx.font='11px ui-monospace, monospace';futuresCtx.lineWidth=1;
  panes.forEach(pane=>{for(let i=0;i<=3;i++){const y=pane.top+(pane.bottom-pane.top)*i/3;futuresCtx.strokeStyle='#17282e';futuresCtx.beginPath();futuresCtx.moveTo(left,y);futuresCtx.lineTo(right,y);futuresCtx.stroke();futuresCtx.fillStyle=axisTextColor;futuresCtx.textAlign='left';futuresCtx.fillText(pane.label(pane.max-(pane.max-pane.min)*i/3),right+7,y+4)}});
  const drawLine=(points,pane,color)=>{if(!points.length)return;futuresCtx.save();futuresCtx.beginPath();futuresCtx.rect(left,pane.top,right-left,pane.bottom-pane.top);futuresCtx.clip();futuresCtx.strokeStyle=color;futuresCtx.lineWidth=1.7;futuresCtx.beginPath();points.forEach((point,index)=>{const xx=xTime(point.t),yy=yMap(point.v,pane.min,pane.max,pane.top,pane.bottom),previous=points[index-1];const gap=previous&&(point.breakBefore||point.t-previous.t>Math.max(point.gapMs||Infinity,previous.gapMs||Infinity));index&&!gap?futuresCtx.lineTo(xx,yy):futuresCtx.moveTo(xx,yy)});futuresCtx.stroke();if(points.length===1){futuresCtx.fillStyle=color;futuresCtx.beginPath();futuresCtx.arc(xTime(points[0].t),yMap(points[0].v,pane.min,pane.max,pane.top,pane.bottom),2.5,0,Math.PI*2);futuresCtx.fill()}futuresCtx.restore()};
  const shares=arr.map(point=>({t:point.t,v:point.quote?point.buy/point.quote*100:50}));
  drawReferenceLine(futuresCtx,50,panes[0],left,right);drawReferenceLine(futuresCtx,0,panes[1],left,right);
  drawLine(shares,panes[0],'#35e0b7');drawLine(funding,panes[1],'#f2b84b');drawLine(oi,panes[2],'#a78bfa');drawLine(oiCoin,panes[3],'#66b7ff');
  const messages=[!funding.length?'Không có Funding trong vùng thời gian này':null,!oi.length?'Không có OI USDT trong vùng thời gian này':null,!oiCoin.length?'Không có OI coin trong vùng thời gian này':null];
  futuresCtx.fillStyle='#c4d2d7';futuresCtx.textAlign='center';futuresCtx.font='12px ui-sans-serif, sans-serif';messages.forEach((message,index)=>{if(message)futuresCtx.fillText(message,(left+right)/2,(panes[index+1].top+panes[index+1].bottom)/2)});
  futuresCtx.fillStyle=axisTextColor;futuresCtx.textAlign='center';futuresCtx.font='10px ui-monospace, monospace';for(let i=0;i<6;i++){const index=Math.round((arr.length-1)*i/5);futuresCtx.fillText(timeFmt(arr[index].t),xTime(arr[index].t),h-11)}
  if(state.hover>=start&&state.hover<start+arr.length){const xx=xTime(state.data[state.hover].t);futuresCtx.strokeStyle='rgba(210,230,234,.35)';futuresCtx.setLineDash([3,4]);futuresCtx.beginPath();futuresCtx.moveTo(xx,panes[0].top);futuresCtx.lineTo(xx,panes[3].bottom);futuresCtx.stroke();futuresCtx.setLineDash([])}
  drawActiveHorizontalGuide(futuresCtx,futuresCanvas,panes,left,right,w);
  const coverage=[],meta=state.futuresHistory.oiMeta;
  if(funding.length)coverage.push(`Funding ${funding.length} điểm`);if(oi.length)coverage.push(`OI ${oi.length} điểm trong vùng xem`);
  if(meta?.archiveDays)coverage.push(`Kho Binance ${meta.archiveDays} ngày (${meta.cachedDays} từ cache)`);
  if(meta?.restPoints)coverage.push('OI gần đây từ API');
  if(meta?.missingDays)coverage.push(`${meta.missingDays} ngày không có tệp OI`);
  if(meta?.failedDays?.length)coverage.push(`${meta.failedDays.length} ngày tải lỗi`);
  if(state.futuresHistory.errors.length)coverage.push('Một phần dữ liệu chưa tải được');
  $('futuresCoverage').textContent=(coverage.join(' · ')||'Chưa có dữ liệu lịch sử')+' · OI là snapshot (tối thiểu 5 phút); khoảng thiếu để trống.';
  $('futuresCoverage').title=state.futuresHistory.errors.join('\n');
}
function drawActiveHorizontalGuide(context,target,panes,left,right,width){
  if(guidePointer?.target!==target||guidePointer.x<left||guidePointer.x>right)return;
  const pane=panes.find(({top,bottom})=>guidePointer.y>=top&&guidePointer.y<=bottom);
  if(pane)drawHorizontalGuide(context,guidePointer.y,pane,left,right,width-right);
}
function redrawHover(){
  const {width,height}=canvas.getBoundingClientRect();
  if(width&&height)draw(width,height);
  if(state.market==='futures'){
    const {width,height}=futuresCanvas.getBoundingClientRect();
    if(width&&height)drawFutures(width,height);
  }
}
function clearChartHover(tooltip){
  tooltip.hidden=true;
  if(state.hover===-1&&!guidePointer)return;
  state.hover=-1;guidePointer=null;redrawHover();
}
function showTooltip(clientX,clientY){
  const rect=canvas.getBoundingClientRect(),{arr,start}=visible(); if(!arr.length)return;
  const left=50,right=rect.width-68, idx=Math.max(0,Math.min(arr.length-1,Math.floor((clientX-rect.left-left)/(right-left)*arr.length)));
  const d=arr[idx]; state.hover=start+idx; guidePointer={target:canvas,x:clientX-rect.left,y:clientY-rect.top}; const tip=$('tooltip'); const cls=d.delta>=0?'tbuy':'tsell';
  tip.innerHTML=`<b>${timeFmt(d.t,true)}</b><br>O ${priceFmt(d.o)} · H ${priceFmt(d.h)}<br>L ${priceFmt(d.l)} · C ${priceFmt(d.c)}<br><span class="${cls}">Delta ${d.delta>=0?'+':''}${compact(d.delta)} USDT</span><br>CVD ${d.cvd>=0?'+':''}${compact(d.cvd)} USDT<br>Buy share ${(d.buy/d.quote*100).toFixed(2)}%`;
  tip.hidden=false; const x=guidePointer.x+14,y=guidePointer.y+14;tip.style.left=Math.max(0,Math.min(x,right-tip.offsetWidth-8))+'px';tip.style.top=Math.min(y,rect.height-tip.offsetHeight-8)+'px';redrawHover();
}
function showFuturesTooltip(clientX,clientY){
  const rect=futuresCanvas.getBoundingClientRect(),{arr,start}=visible();if(!arr.length)return;
  const left=50,right=rect.width-68,index=Math.max(0,Math.min(arr.length-1,Math.round((clientX-rect.left-left)/(right-left)*(arr.length-1)))),point=arr[index],funding=latestAtOrBefore(state.futuresHistory.funding,point.t),candidate=latestAtOrBefore(state.futuresHistory.oi,point.t),oi=candidate&&point.t-candidate.t<=(candidate.gapMs||300000)?candidate:null,tip=$('futuresTooltip');state.hover=start+index;
  guidePointer={target:futuresCanvas,x:clientX-rect.left,y:clientY-rect.top};
  tip.innerHTML=`<b>${timeFmt(point.t,true)}</b><br><span class="tbuy">Mua chủ động ${(point.quote?point.buy/point.quote*100:0).toFixed(2)}%</span><br>Funding ${funding?(funding.v*100).toFixed(4)+'%':'—'}<br>OI notional ${oi?compact(oi.v)+' USDT':'—'}<br>OI số lượng ${oi&&Number.isFinite(oi.coin)?compact(oi.coin)+' '+cleanSymbol($('symbolInput').value):'—'}${oi?'<br><small>OI ghi nhận '+timeFmt(oi.t,true)+' · '+(oi.source==='archive'?'Kho Binance':oi.live?'Tức thời':'API')+'</small>':''}`;
  tip.hidden=false;const x=guidePointer.x+14,y=guidePointer.y+14;tip.style.left=Math.max(0,Math.min(x,right-tip.offsetWidth-8))+'px';tip.style.top=Math.min(y,rect.height-tip.offsetHeight-8)+'px';redrawHover();
}
const timeZoomFactors = { wheelIn: .947, wheelOut: 1.06, buttonIn: .75, buttonOut: 1.34 };
function timeZoomWindow(total,count,end,factor,center=.5){
  const minimum=Math.min(25,total);
  const next=Math.round(Math.max(minimum,Math.min(total,count*factor)));
  const anchoredEnd=Math.round(end+(next-count)*(1-center));
  return {count:next,end:Math.max(next,Math.min(total,anchoredEnd))};
}
function zoom(factor,center=.5){
  if(!state.data.length)return;
  const next=timeZoomWindow(state.data.length,state.viewCount,state.viewEnd,factor,center);
  if(next.count===state.viewCount)return;
  state.viewCount=next.count;state.viewEnd=next.end;resizeAndDraw();
}
function flowPaneAt(clientY){
  const rect=canvas.getBoundingClientRect(),y=(clientY-rect.top)/rect.height;
  if(y>=.58&&y<.79)return 'delta';
  if(y>=.79)return 'cvd';
  return null;
}
function flowAxisAt(clientX,clientY){
  const rect=canvas.getBoundingClientRect();
  return clientX-rect.left>=rect.width-86?flowPaneAt(clientY):null;
}
function zoomFlowAxis(axis,deltaY){
  const factor=deltaY>0?1.12:.89;
  state.flowAxis[axis]=Math.max(.1,Math.min(10,state.flowAxis[axis]*factor));
  resizeAndDraw();
}
function futuresPaneAt(clientY){
  const rect=futuresCanvas.getBoundingClientRect(),y=(clientY-rect.top)/rect.height;
  if(y<.25)return 'share';
  if(y<.49)return 'funding';
  if(y<.74)return 'oi';
  return 'oiCoin';
}
function futuresAxisAt(clientX,clientY){
  const rect=futuresCanvas.getBoundingClientRect();
  return clientX-rect.left>=rect.width-86?futuresPaneAt(clientY):null;
}
function zoomFuturesAxis(axis,deltaY){
  const limits=axis==='share'?[.1,1]:[.1,10],factor=deltaY>0?1.12:.89;
  state.futuresAxis[axis]=Math.max(limits[0],Math.min(limits[1],state.futuresAxis[axis]*factor));
  resizeAndDraw();
}
function paneHeight(kind,axis,height){
  if(kind==='flow')return axis==='delta'?height*.15:Math.max(36,height*.18-34);
  const pane=futuresPaneBounds.find(pane=>pane.axis===axis);
  return Math.max(36,height*(pane.bottom-pane.top)-(axis==='share'?18:axis==='oiCoin'?34:0));
}
function beginChartDrag(e,kind,target,wrapper){
  const axis=kind==='flow'?flowPaneAt(e.clientY):futuresPaneAt(e.clientY),onScale=kind==='flow'?flowAxisAt(e.clientX,e.clientY):futuresAxisAt(e.clientX,e.clientY);
  state.dragX=e.clientX;state.dragY=e.clientY;state.dragEnd=state.viewEnd;state.dragAxis=axis;state.dragOffset=axis?(kind==='flow'?state.flowOffset[axis]:state.futuresOffset[axis]):0;state.dragMode=onScale?'vertical':null;
  clearChartHover($(kind==='flow'?'tooltip':'futuresTooltip'));
  target.setPointerCapture(e.pointerId);wrapper.classList.add('dragging');target.style.cursor='grabbing';
}
function moveChartDrag(e,kind,target,tooltip){
  if(state.dragX===null){
    const scaleAxis=kind==='flow'?flowAxisAt(e.clientX,e.clientY):futuresAxisAt(e.clientX,e.clientY);
    target.style.cursor=scaleAxis?'ns-resize':'';
    if(scaleAxis){clearChartHover(tooltip);return}
    return kind==='flow'?showTooltip(e.clientX,e.clientY):showFuturesTooltip(e.clientX,e.clientY);
  }
  const dx=e.clientX-state.dragX,dy=e.clientY-state.dragY;
  if(!state.dragMode&&(Math.abs(dx)>3||Math.abs(dy)>3))state.dragMode=state.dragAxis&&Math.abs(dy)>Math.abs(dx)?'vertical':'horizontal';
  if(state.dragMode==='vertical'&&state.dragAxis){const offsets=kind==='flow'?state.flowOffset:state.futuresOffset,height=paneHeight(kind,state.dragAxis,target.clientHeight);offsets[state.dragAxis]=Math.max(-5,Math.min(5,state.dragOffset+dy/height));resizeAndDraw();return}
  if(state.dragMode==='horizontal'){const px=Math.max(2,(target.clientWidth-118)/state.viewCount),shift=Math.round((state.dragX-e.clientX)/px);state.viewEnd=Math.max(state.viewCount,Math.min(state.data.length,state.dragEnd+shift));resizeAndDraw()}
}
function endChartDrag(e,target,wrapper){
  state.dragX=null;state.dragY=null;state.dragAxis=null;state.dragMode=null;target.style.cursor='';wrapper.classList.remove('dragging');try{target.releasePointerCapture(e.pointerId)}catch{}
}
canvas.addEventListener('wheel',e=>{e.preventDefault();const axis=flowAxisAt(e.clientX,e.clientY);if(axis){zoomFlowAxis(axis,e.deltaY);return}const r=canvas.getBoundingClientRect();zoom(e.deltaY>0?timeZoomFactors.wheelOut:timeZoomFactors.wheelIn,(e.clientX-r.left)/r.width)},{passive:false});
canvas.addEventListener('pointerdown',e=>beginChartDrag(e,'flow',canvas,wrap));
canvas.addEventListener('pointermove',e=>moveChartDrag(e,'flow',canvas,$('tooltip')));
canvas.addEventListener('pointerup',e=>endChartDrag(e,canvas,wrap));canvas.addEventListener('pointercancel',e=>endChartDrag(e,canvas,wrap));canvas.addEventListener('pointerleave',()=>{if(state.dragX===null){canvas.style.cursor='';clearChartHover($('tooltip'))}});
futuresCanvas.addEventListener('wheel',e=>{e.preventDefault();const axis=futuresAxisAt(e.clientX,e.clientY);if(axis){zoomFuturesAxis(axis,e.deltaY);return}const r=futuresCanvas.getBoundingClientRect();zoom(e.deltaY>0?timeZoomFactors.wheelOut:timeZoomFactors.wheelIn,(e.clientX-r.left)/r.width)},{passive:false});
futuresCanvas.addEventListener('pointerdown',e=>beginChartDrag(e,'futures',futuresCanvas,futuresWrap));
futuresCanvas.addEventListener('pointermove',e=>moveChartDrag(e,'futures',futuresCanvas,$('futuresTooltip')));
futuresCanvas.addEventListener('pointerup',e=>endChartDrag(e,futuresCanvas,futuresWrap));futuresCanvas.addEventListener('pointercancel',e=>endChartDrag(e,futuresCanvas,futuresWrap));futuresCanvas.addEventListener('pointerleave',()=>{if(state.dragX===null){futuresCanvas.style.cursor='';clearChartHover($('futuresTooltip'))}});
$('zoomIn').onclick=()=>zoom(timeZoomFactors.buttonIn);$('zoomOut').onclick=()=>zoom(timeZoomFactors.buttonOut);$('zoomReset').onclick=()=>{state.viewCount=state.data.length;state.viewEnd=state.data.length;resizeAndDraw()};
$('loadButton').onclick=()=>{state.viewCount=Math.min(Number($('limitSelect').value),180);closeSymbolSuggestions();loadData()};
$('cancelLoad').onclick=()=>{state.requestController?.abort();$('liveToggle').checked=false};
$('symbolInput').addEventListener('focus',()=>{renderSymbolSuggestions();ensureSymbolUniverse()});
$('symbolInput').addEventListener('input',event=>{event.target.value=cleanSymbol(event.target.value);renderSymbolSuggestions();ensureSymbolUniverse()});
$('symbolInput').addEventListener('keydown',event=>{
  const open=!$('symbolSuggestions').hidden,buttons=$('symbolSuggestions').querySelectorAll('button');
  if(event.key==='ArrowDown'){event.preventDefault();if(!open)renderSymbolSuggestions();highlightSymbolSuggestion(symbolHighlight+1);return}
  if(event.key==='ArrowUp'){event.preventDefault();if(!open)renderSymbolSuggestions();highlightSymbolSuggestion(symbolHighlight-1);return}
  if(event.key==='Escape'){closeSymbolSuggestions();return}
  if(event.key==='Enter'){
    event.preventDefault();
    if(open&&symbolHighlight>=0&&buttons[symbolHighlight])selectSuggestedSymbol(buttons[symbolHighlight].querySelector('b').textContent);
    else $('loadButton').click();
  }
});
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.coin-field'))closeSymbolSuggestions()});
$('anchorSelect').addEventListener('change',()=>{state.data=parse(state.data.map(d=>[d.t,d.o,d.h,d.l,d.c,0,d.end,d.quote,0,0,d.buy]));updateMetrics();resizeAndDraw()});
$('rangeMode').addEventListener('change',updateRangeControls);
document.querySelectorAll('.market-tab').forEach(button=>button.addEventListener('click',()=>{
  const tab=button.dataset.market;
  if(tab===workspaceTab)return;
  try{history.replaceState(null,'',tab==='news'?'#news':location.pathname+location.search)}catch{}
  if(tab==='news')openNews();
  else applyMarket(tab);
  window.scrollTo(0,0);
}));
const chartObserver=new ResizeObserver(resizeAndDraw);chartObserver.observe(wrap);chartObserver.observe(futuresWrap);
setInterval(()=>{if(workspaceTab!=='news' && $('rangeMode').value==='latest' && $('liveToggle').checked && document.visibilityState==='visible' && Date.now()-state.lastRequest>14000)loadData({silent:true})},5000);
try{const p=JSON.parse(localStorage.getItem('flowLensPrefs'));if(p){state.market=p.market==='futures'?'futures':'spot';$('symbolInput').value=p.symbol||'BTC';$('intervalSelect').value=p.interval||'5m';$('limitSelect').value=p.limit||'500';$('anchorSelect').value=p.anchor||'range';$('rangeMode').value=p.rangeMode||'latest';$('startTimeInput').value=p.startTime||'';$('endTimeInput').value=p.endTime||''}}catch{}
ensureHistoryDefaults();updateRangeControls();
applyMarket(state.market,{reload:false});
openNews();
