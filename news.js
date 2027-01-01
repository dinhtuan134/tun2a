// New releases stay separate from the reviewed data and the impact matrix.
let bulletin=null, bulletinError='',selectedFeed=-1
const formatStamp=iso=>iso&&Number.isFinite(Date.parse(iso))?new Date(iso).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):'Chưa rõ thời điểm'
function refreshFeed(){
 const box=document.getElementById('sourceNews')
 if(!box)return
 const body=box.querySelector('.feedBody'),summary=box.querySelector('summary')
 const put=(tag,parent,str,cl='')=>{const el=document.createElement(tag);el.className=cl;el.textContent=str;parent.append(el);return el}
 body.replaceChildren()
 if(!bulletin){summary.textContent='Tin từ nguồn · '+(bulletinError||'Đang kiểm tra…');return}
 const feeds=bulletin.feeds,ok=feeds.filter(f=>f.items.length&&!f.cachedAt).length
 const vnDay=value=>new Date(value).toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})
 const today=vnDay(Date.now()),daily=bulletin.daily
 const complete=daily?.rssChecked===bulletin.checked&&Array.isArray(daily.items)&&daily.items.length
 const status=vnDay(bulletin.checked)!==today?'Chưa cập nhật hôm nay':complete&&daily.day===today?(daily.count?'AI đã đọc '+daily.count+' tiêu đề':'Không có tin mới'):'Chờ AI đọc tin'
 summary.textContent='Tin từ nguồn · RSS '+ok+'/'+feeds.length+' · '+formatStamp(bulletin.checked)+' · '+status+(bulletinError?' · Lỗi tải':'')
 put('small',body,'Cập nhật mỗi ngày một lần sau khi Mac đồng bộ. Nhận định AI từ tiêu đề RSS và Telegram chỉ để tham khảo, chưa thay đổi ma trận.')
 if(complete&&selectedFeed===-1){
  put('h3',body,'Bản tin ngày '+daily.day.split('-').reverse().join('/'))
  put('small',body,(daily.model?daily.model+' · ':'')+formatStamp(daily.completedAt)+' (giờ Việt Nam)')
  for(const item of daily.items){
   if(!item.url){put('p',body,item.impact);continue}
   try{
    const url=new URL(item.url)
    if(url.protocol!=='https:')continue
    const a=put('a',body,'','feedLink')
    a.href=url.href;a.rel='noopener noreferrer';a.target='_blank'
    put('small',a,item.source+' · '+formatStamp(item.published)+' ↗')
    put('b',a,item.title)
    put('p',a,item.impact)
   }catch{}
  }
 }
 const filter=put('div',body,'','feedFilters')
 ;['Tất cả',...feeds.map(f=>f.title.split(' · ')[0])].forEach((name,i)=>{
 const button=put('button',filter,name)
 button.setAttribute('aria-pressed',i-1===selectedFeed)
 button.onclick=()=>{selectedFeed=i-1;refreshFeed()}
 })
 const list=[]
 feeds.forEach((f,i)=>{
  if(selectedFeed!==-1&&selectedFeed!==i)return
  if(f.cachedAt)put('p',body,f.title+' · Bản lưu lúc '+formatStamp(f.cachedAt),'missFeed')
  if(!f.items.length)put('p',body,'Chưa đọc được '+f.title+' trong lần kiểm tra này.','missFeed')
  f.items.forEach(it=>list.push({...it,source:f.title}))
 })
 list.sort((a,b)=>(Date.parse(b.published)||0)-(Date.parse(a.published)||0))
 const used=new Set()
 for(const item of list){
  try{
   const u=new URL(item.url)
   if(!['http:','https:'].includes(u.protocol)||used.has(u.href))continue
   used.add(u.href)
   const a=put('a',body,'','feedLink');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer'
   put('small',a,item.source+' · '+formatStamp(item.published))
   put('b',a,item.title+' ↗')
  }catch{}
 }
}
function fetchNews(){
 const fail=()=>{bulletinError='Chưa tải được dữ liệu RSS';refreshFeed()}
 const ok=data=>{if(!Array.isArray(data?.feeds)||!Number.isFinite(Date.parse(data.checked)))return fail();if(!bulletin||Date.parse(data.checked)>Date.parse(bulletin.checked)||
    (data.checked===bulletin.checked&&(!bulletin.daily||data.daily)))bulletin=data;bulletinError='';refreshFeed()}
 if(typeof google!=='undefined'&&google.script?.run){
  google.script.run.withSuccessHandler(ok).withFailureHandler(fail).getBulletin()
 }else if(location.protocol==='file:'){
 bulletinError='Chế độ ngoại tuyến';refreshFeed()
 }else readPublic('news.json').then(ok).catch(fail)
}
start6()
function reloadData(){
 if(document.hidden)return
 fetchNews()
 fetchMarket()
}
reloadData()
setInterval(reloadData,300000)
document.addEventListener('visibilitychange',reloadData)
window.addEventListener('online',reloadData)
