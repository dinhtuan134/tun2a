let macData,macFailure=false,macBusy=false,macExpanded=false,macFilter='Tất cả'
function renderMacNews(){
  const box=document.getElementById('macNews')
  if(!box)return
  const q=selector=>box.querySelector(selector)
  const fmt=stamp=>new Date(stamp).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
  const put=(node,tag,label,cls='')=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=label;node.append(el);return el
  }
  const reload=q('.macReload')
  reload.onclick=pollMacNews;reload.disabled=macBusy;reload.textContent=macBusy?'Đang tải…':'Tải lại'
  box.open=macExpanded
  box.ontoggle=()=>{if(box.isConnected)macExpanded=box.open}
  const brief=q('.macBrief'), times=q('.macTimes'),alert=q('.macAlert'),filters=q('.feedFilters'),list=q('.macList')
  if(!macData){
    brief.textContent=macFailure?'Chưa kết nối':'Đang kiểm tra…'
    alert.textContent=macFailure?'Chưa đọc được dữ liệu từ Mac. Trang sẽ tự thử lại.':''
    return
  }
  const {items,exportedAt,latestTelegramAt,offline}=macData
  const stale=Date.now()-exportedAt>90*60000
  const delayed=Date.now()-latestTelegramAt>90*60000
  const issue=offline||macFailure||stale||delayed
  const latest=items[0]?.published
  brief.textContent=(issue?'Bản lưu · ':'')+(latest?'Tin liên quan lúc '+fmt(latest):'Chưa có tin liên quan')
  brief.classList.toggle('late',!!issue)
  times.textContent='Mac đồng bộ '+fmt(exportedAt)+' · Bài mới nhất trước lọc '+fmt(latestTelegramAt)+' · Giờ VN'
  alert.textContent=(macFailure||offline?'Lỗi tải, đang xem bản lưu. ':stale?'Đã quá 90 phút từ lần đồng bộ. ':delayed?'Nguồn chưa có bài mới trong 90 phút. ':'')+'Tin từ các kênh công khai do Mac tổng hợp. Tin chờ kiểm chứng chưa làm thay đổi ma trận.'
  const groups=['Tất cả','Chờ kiểm chứng','Đã xếp vào hồ sơ',...new Set(items.map(x=>x.topic))]
  if(!groups.includes(macFilter))macFilter='Tất cả'
  const scroll=list.scrollTop
  filters.replaceChildren(); list.replaceChildren()
  for(const group of groups){
    const button=put(filters,'button',group)
    button.setAttribute('aria-pressed',String(group===macFilter))
    button.onclick=()=>{macFilter=group;list.scrollTop=0;renderMacNews()}
  }
  const matches=items.filter(x=>macFilter==='Tất cả'||(macFilter==='Chờ kiểm chứng'?x.pending:macFilter==='Đã xếp vào hồ sơ'?!x.pending:macFilter===x.topic))
  for(const x of matches){
    if(!/^https:\/\/t\.me\/[a-z0-9_]+\/[0-9]+$/i.test(x.url))continue
    const link=put(list,'a','','feedLink')
    link.href=x.url;link.target='_blank';link.rel='noopener noreferrer'
    const meta=put(link,'small',fmt(x.published)+' · '+x.topic+' · @'+x.channel)
    put(meta,'span',x.pending?'Chờ kiểm chứng':'Đã xếp vào hồ sơ',x.pending?'waiting':'filed')
    put(link,'b',x.title)
  }
  if(!matches.length)put(list,'p','Chưa có tin thuộc nhóm này.')
  list.scrollTop=scroll
}
async function pollMacNews(){
  if(macBusy||document.hidden)return
  macBusy=true
  try{
    const r=await fetch('./telegram.json',{cache:'no-store',signal:AbortSignal.timeout(20000)})
    if(!r.ok)throw Error('Unavailable')
    const data=await r.json()
    if(!Array.isArray(data.items)||!Number.isSafeInteger(data.exportedAt)||!Number.isSafeInteger(data.latestTelegramAt))throw Error('Invalid feed')
    if(!macData||macData.exportedAt<=data.exportedAt)macData=data
    macFailure=false
  }catch{macFailure=true}
  finally{macBusy=false;renderMacNews()}
}
setInterval(pollMacNews,60000)
document.addEventListener('visibilitychange',pollMacNews)
window.addEventListener('online',pollMacNews)
window.addEventListener('load',pollMacNews)
