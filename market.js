// GitHub Pages can lag behind a scheduled data-only commit. Keep a local fallback.
async function readPublic(file){
 const get=async url=>{
   const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!response.ok)throw Error('Unavailable')
   const data=await response.json()
   if(file==='news.json' ? !Array.isArray(data.feeds)||!Date.parse(data.checked) :
       !data.latest||!Array.isArray(data.quarters))throw Error('Bad data')
   return data
 }
 const local=get('./'+file)
 if(location.hostname!=='dinhtuan134.github.io')return local
 const raw=get('https://raw.githubusercontent.com/dinhtuan134/tun2a/public-data/'+file)
 const [a,b]=await Promise.allSettled([local,raw])
 if(b.status!=='fulfilled')return local
 if(a.status!=='fulfilled')return b.value
 if(file==='news.json')return Date.parse(b.value.checked)>=Date.parse(a.value.checked)?b.value:a.value
 return mergeMarket(a.value,b.value)
}
function mergeMarket(a,b){
 const latest={...a.latest},history={...a.history}
 for(const [key,row] of Object.entries(b.latest)){
   if(key.endsWith('_PREV'))continue
   if(!Array.isArray(row)||!/^\d{4}-\d{2}-\d{2}$/.test(row[0])||!Number.isFinite(row[1]))continue
   if(!latest[key]||row[0]>=latest[key][0]){
     const prev=b.latest[key+'_PREV']
     if(Array.isArray(prev)&&/^\d{4}-\d{2}-\d{2}$/.test(prev[0])&&Number.isFinite(prev[1])&&prev[0]<row[0]){
       latest[key+'_PREV']=prev
     }else if(row[0]!==latest[key]?.[0])delete latest[key+'_PREV']
     const samples=b.history?.[key]
     if(Array.isArray(samples)&&samples.length){
       // During deployment the scheduled feed may still contain only the previous 16 rows.
       const existing=history[key]
       const sameEnd=latest[key]?.[0]===row[0]&&latest[key]?.[1]===row[1]
       if(!sameEnd||!Array.isArray(existing)||samples.length>=existing.length)history[key]=samples
     }
     else if(row[0]!==latest[key]?.[0]||row[1]!==latest[key]?.[1])delete history[key]
     latest[key]=row
   }
 }
 return {latest,history,quarters:b.quarters.length>=a.quarters.length?b.quarters:a.quarters}
}
let observed={latest:{},quarters:[]},marketError=false
function showMarket(){
 const box=document.getElementById('marketStrip')
 if(!box)return
 box.replaceChildren()
 const entries=[['VNINDEX','VN-Index'],['CBBTCUSD','BTC/USD'],['SP500','S&P 500'],['DFEDTARU','Fed · Trần (%)']]
 for(const [key,name] of entries){
   const row=observed.latest[key]
   const a=document.createElement('a')
   a.href=key==='VNINDEX'?'https://api-finfo.vndirect.com.vn/v4/vnmarket_prices?sort=date:desc&q=code:VNINDEX&size=2':'https://fred.stlouisfed.org/series/'+key
   a.rel='noopener noreferrer';a.target='_blank'
   const label=document.createElement('span'),value=document.createElement('b'),stamp=document.createElement('small')
   label.textContent=name+' ↗'
   value.textContent=row?num(row[1]):'—'
   const stale=row&&Date.now()-Date.parse(row[0]+'T23:59:59Z')>4*864e5
   stamp.textContent=(row?viDate(row[0]):'Chưa có dữ liệu')+(marketError?' · Lỗi tải':stale?' · Cũ':'')
   if(stale||marketError)stamp.className='missFeed'
   a.append(label,value,stamp);box.append(a)
 }
}
async function fetchMarket(){
 const before=JSON.stringify([observed.latest,observed.history,marketError])
 try{
   const next=mergeMarket(observed,await readPublic('market.json'))
   for(const [i,pair] of next.quarters.entries()){
     const year=2026+Math.floor(i/4),month=3*(1+i%4)
     if(pair.length!==2||pair.some(([d,v,bp])=>!/^\d{4}-\d{2}-\d{2}$/.test(d)||+d.slice(0,4)!==year||
       +d.slice(5,7)!==month||!(v>0)||!Number.isFinite(v)||!Number.isInteger(bp))||
       pair[0][2]!==pair[1][2]||Date.UTC(year,month,1)>Date.now())throw Error('Invalid period')
   }
   const changed=JSON.stringify(next.quarters)!==JSON.stringify(observed.quarters)
   observed=next;marketError=false
   if(changed){
     for(const [j,s] of [btc,qs].entries()){
       const first=s.findIndex(row=>row[0]>='2026')
       if(first>=0)s.splice(first)
       s.push(...next.quarters.map(pair=>pair[j]))
     }
     if(page===3&&hasSeries())render()
   }
 }catch{marketError=true}
 showMarket()
 if(page===0)refreshFactorLabels()
 if(page===0&&group===1&&typeof stRefresh==='function'&&before!==JSON.stringify([observed.latest,observed.history,marketError])){
   stRefresh()
   const modal=$('detail')
   if(modal?.open&&modal.dataset?.factor){
     const pos=modal.scrollTop,expanded=Array.from(modal.querySelectorAll('details'),d=>d.open)
     show(+modal.dataset.factor,modal.dataset.asset===''?undefined:+modal.dataset.asset)
     modal.querySelectorAll('details').forEach((d,i)=>d.open=!!expanded[i])
     modal.scrollTop=pos
   }
 }
}
