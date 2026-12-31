// SteLe supplies review questions. Tun2-a owns the window, cutoffs and conservative sign filter.
let steleOn=1
const stPlan={
 0:['DGS2','DFII10','M007','Lãi suất giữ cao có thực sự làm vốn đắt hơn?','Lợi suất 2 năm và lợi suất thực tăng cùng lúc sẽ củng cố giả thuyết thắt chặt.','Lợi suất giảm dù Fed giữ lãi cao có thể phản ánh lo ngại tăng trưởng. Cần đối chiếu hợp đồng lãi suất trước và sau cuộc họp.'],
 1:['DGS2','DFII10','M009','Áp lực giá có lan rộng?','CPI lõi và CPI chung cùng tăng qua nhiều tháng, kèm lợi suất tăng, sẽ củng cố kịch bản chi phí vốn cao.','Năng lượng có thể kéo chỉ số chung đi khác giá dịch vụ. Kiểm tra giá thuê nhà và PCE lõi trước khi suy ra phản ứng của Fed.'],
 2:['DEXUSEU','DGS2','M007','Lãi suất châu Âu có hỗ trợ euro?','Euro mạnh lên khi kỳ vọng lãi suất khu vực euro tăng tương đối so với Mỹ sẽ phù hợp với giả thuyết này.','Nếu nhu cầu trú ẩn vào USD tăng, euro có thể suy yếu. Còn thiếu đường lãi suất kỳ vọng của cả hai bên.'],
 3:['DEXCHUS','DCOILBRENTEU','M009','Mức tăng sản xuất có đi cùng sức mua?','Đơn hàng mới, bán lẻ và tín dụng cùng phục hồi sẽ củng cố kịch bản cầu nội địa tăng.','Xuất khẩu mạnh có thể che lấp tiêu dùng yếu. Cần kiểm tra khối lượng nhập khẩu, tỷ giá tham chiếu và biên độ giao dịch của CNY.','M017'],
 4:['DCOILBRENTEU','SP500','M009','Dầu biến động vì nguồn cung hay sức cầu?','Giá tăng cùng lượng dầu giao giảm và tồn kho rút ở nhiều nơi sẽ củng cố kịch bản thiếu cung.','Nếu tồn kho tăng trong khi nhà máy giảm công suất, nhu cầu yếu có thể chi phối. Giá một mình chưa phân biệt được hai kịch bản.','M013'],
 9:['VIXCLS','DCOILBRENTEU','M001','Tin xung đột đã làm gián đoạn giao hàng chưa?','Cần xác minh tuyến bị ảnh hưởng, lưu lượng thực giảm và phí bảo hiểm tăng sau sự kiện.','Tàu đổi tuyến hoặc hàng dự trữ bù thiếu hụt có thể làm giá dịu lại. Thiếu giờ sự kiện và dữ liệu vận tải để xác nhận.','M044'],
 10:['NASDAQ100','SP500','M009','Chi cho AI có tạo thêm dòng tiền?','Đối chiếu doanh thu đã thu tiền, chi đầu tư và dòng tiền tự do của cả nhà cung cấp lẫn khách hàng.','Đơn đặt hàng tăng nhưng chi phí điện, nợ và khấu hao tăng nhanh hơn có thể làm giảm hiệu quả. Nasdaq-100 gồm cả doanh nghiệp ngoài AI.','M039'],
 11:['DGS2','SP500','M007','Thất nghiệp giảm vì có thêm việc hay vì ít người tìm việc?','Nếu tỷ lệ có việc làm tăng và tỷ lệ tham gia không giảm, sức mua có thêm cơ sở. Lợi suất tăng lại có thể gây sức ép lên định giá.','Nếu tỷ lệ tham gia giảm, cần xem bảng lương và tiền lương đã điều chỉnh trước khi kết luận lao động mạnh.','M009']
}
const stLabel={DGS2:'Lợi suất Mỹ 2 năm',DFII10:'Lợi suất thực Mỹ 10 năm',DEXUSEU:'EUR/USD',DEXCHUS:'USD/CNY',DTWEXBGS:'USD rộng của Fed',VIXCLS:'VIX',DCOILBRENTEU:'Brent',SP500:'S&P 500',NASDAQ100:'Nasdaq-100',CBBTCUSD:'BTC/USD',UNRATE:'Thất nghiệp',CIVPART:'Tham gia lao động',EMRATIO:'Có việc / dân số',CPIAUCSL:'CPI chung',CPILFESL:'CPI lõi'}
const stInstrument={2:'DFII10',3:'CBBTCUSD',4:'SP500',5:'DTWEXBGS'}
const stAsset={
 2:'Vàng chịu cả chi phí cơ hội và nhu cầu trú ẩn. Lợi suất thực chỉ phản ánh kênh chi phí, còn thiếu giá vàng đồng bộ.',
 3:'Đối chiếu BTC với cổ phiếu và lợi suất. Cần kiểm tra dòng vốn riêng vào BTC nếu giá đi khác thị trường.',
 4:'Phân biệt biến động do chiết khấu với thay đổi lợi nhuận. Cần kiểm tra thêm số cổ phiếu cùng tham gia xu hướng.',
 5:'Chỉ số USD rộng của Fed dùng rổ thương mại khác DXY. Kiểm tra thêm EUR và JPY trước khi kết luận về DXY.'
}
const stDay=86400000
// Compare common dates across the selected lookback, never extrapolate from one week.
function stAnchor(end,horizon){
 const dt=new Date(end)
 if(!horizon)return new Date(dt-7*stDay).toISOString().slice(0,10)
 const day=dt.getUTCDate()
 dt.setUTCDate(1)
 dt.setUTCMonth(dt.getUTCMonth()-[0,1,3,12][horizon])
 const last=new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,0)).getUTCDate()
 dt.setUTCDate(Math.min(day,last))
 return dt.toISOString().slice(0,10)
}
const stHistoryMaps=new WeakMap()
function stWindow(keys,monthly=false,now=Date.now(),horizon=period){
 const maps=keys.map(k=>{
   const rows=observed.history?.[k]
   const memo=stHistoryMaps.get(rows),latest=seriesPoint(k)
   if(memo&&memo.key===k&&memo.size===rows.length&&memo.latest===latest&&memo.last===rows.at(-1)&&memo.time<=now)return memo.map
   if(!Array.isArray(rows)||rows.some((r,n)=>!Array.isArray(r)||(n&&rows[n-1][0]>=r[0])||!/^\d{4}-\d\d-\d\d$/.test(r[0])||!Number.isFinite(r[1])||!Number.isFinite(Date.parse(r[0]))||new Date(r[0]).toISOString().slice(0,10)!==r[0]||Date.parse(r[0])>now||(!['DGS2','DFII10'].includes(k)&&r[1]<=0)))return new Map()
   const map=new Map(rows)
   if(!latest||map.size!==rows.length||map.get(latest[0])!==latest[1]||rows.at(-1)[0]!==latest[0])return new Map()
   stHistoryMaps.set(rows,{map,key:k,latest,last:rows.at(-1),size:rows.length,time:Date.parse(latest[0])})
   return map
 })
 const common=[...maps[0].keys()].filter(d=>maps.every(m=>m.has(d))).sort()
 const end=common.at(-1)
 if(!end)return null
 const target=monthly?null:stAnchor(end,horizon)
 const start=monthly?common.at(-2):common.findLast(d=>d<=target)
 if(!start)return null
 const count=common.length-common.indexOf(start)
 if(!monthly&&(Date.parse(target)-Date.parse(start)>7*stDay||count<[4,14,43,175][horizon]))return null
 const span=(Date.parse(end)-Date.parse(start))/stDay
 if(monthly&&(span<28||span>31||!end.endsWith('-01')||!start.endsWith('-01')||keys.some(k=>seriesPoint(k)[0]!==end)))return null
 const values={}
 keys.forEach((k,n)=>{
   const a=maps[n].get(start),b=maps[n].get(end)
   const bp=['DGS2','DFII10'].includes(k),pp=monthly&&!k.startsWith('CPI')
   const delta=bp?(b-a)*100:pp||k==='VIXCLS'?b-a:(b/a-1)*100
   values[k]={a,b,d:+delta.toFixed(bp?0:pp?1:2),unit:bp?' đcb':pp?' điểm %':k==='VIXCLS'?' điểm':'%'}
 })
 return {start,end,values,monthly,horizon,count,stale:now-Date.parse(end)>(monthly?65:8)*stDay}
}
function stCheck(i,j,now=Date.now()){
 const plan=stPlan[i],keys=[...new Set([...plan.slice(0,2),...(j==null?[]:[stInstrument[j]])])]
 const daily=stWindow(keys,false,now)
 const monthly=i===11?stWindow(['UNRATE','CIVPART','EMRATIO'],true,now):i===1?stWindow(['CPIAUCSL','CPILFESL'],true,now):null
 const recent=period===0?null:stWindow(keys,false,now,0)
 const base=j==null?'?':baseDir(i,j)
 let result=base,detail='',read='',weak=false
 if(i===11&&monthly&&!monthly.stale){
   const {UNRATE:u,CIVPART:p,EMRATIO:e}=monthly.values
   read=u.d<0?(p.d<0||e.d<=0?'Thất nghiệp giảm nhưng hai tỷ lệ còn lại chưa cùng xác nhận thị trường việc làm mạnh lên.':'Thất nghiệp giảm, tỷ lệ có việc tăng và tỷ lệ tham gia không giảm.'):u.d>0?(p.d>0?'Thất nghiệp và tỷ lệ tham gia cùng tăng. Cần tách người mới tìm việc khỏi mất việc.':'Thất nghiệp tăng. Cần xem thêm số việc làm bị mất và các bản sửa đổi.'):'Thất nghiệp không đổi. Cần đối chiếu mức tham gia và việc làm.'
 }
 if(i===1&&monthly&&!monthly.stale){
   const {CPIAUCSL:h,CPILFESL:c}=monthly.values
   read=h.d*c.d<0?'CPI chung và CPI lõi trái chiều trong tháng. Chưa thấy áp lực giá cùng hướng.':h.d>0&&c.d>0?'Cả hai chỉ số tăng trong tháng. Cần kiểm tra độ bền qua các kỳ sau.':'Hai chỉ số chưa cùng tăng trong tháng.'
   weak=h.d<=0||c.d<=0
 }
 const missing=marketError||!daily||daily.stale||([1,11].includes(i)&&(!monthly||monthly.stale))
 if(missing){
   detail=marketError?'Lỗi tải dữ liệu.':daily?.stale||monthly?.stale?'Kỳ đối chiếu đã cũ.':'Thiếu dữ liệu đồng kỳ.'
 }else{
   const d=k=>daily.values[k].d
   const [a,b]=plan
   const rel=d(a)*d(b)
   detail=stLabel[a]+' và '+stLabel[b]+(rel>0?' cùng '+(d(a)>0?'tăng.':'giảm.'):rel<0?' đi ngược chiều.':' có ít nhất một chỉ báo đi ngang.')
   if(i===10)detail+=' Nasdaq-100 '+(d(a)>d(b)?'mạnh hơn':d(a)<d(b)?'yếu hơn':'ngang')+' S&P 500 trong khoảng đo.'
   if([0,1].includes(i))weak=weak||d('DGS2')<=0||d('DFII10')<=0
   if(i===2)weak=d('DEXUSEU')<=0
   if(i===9)weak=d('VIXCLS')<=0
   if(['+','-'].includes(base)){
     if(weak)detail+=' '+({0:'Hai lợi suất chưa cùng tăng.',1:'Chưa đồng thời thấy hai lợi suất và cả hai chỉ số giá tăng.',2:'EUR/USD chưa tăng.',9:'VIX chưa tăng.'}[i]||'')

     const move=d(stInstrument[j])
     // Real yields are an inverse cost channel for gold, never a gold quote.
     if((base==='+'?1:-1)*(j===2?-move:move)<=0){
       detail+=' '+stLabel[stInstrument[j]]+' chưa ủng hộ hướng gốc.'
       weak=true
     }
   }
 }
 const cut=stEventDates[i]
 const beforeEvent=daily&&cut&&daily.end<cut
 if(beforeEvent)detail+=' Dữ liệu chung dừng trước mốc '+viDate(cut)+'. Chưa thể kiểm tra phản ứng sau tin.'
 const outdated=now-Date.parse(factorReview(i).split('/').reverse().join('-'))>31*stDay
 if(outdated)detail+=' Hồ sơ đã quá 31 ngày, cần rà soát lại.'
 if(['+','-'].includes(base)&&(missing||weak||outdated||beforeEvent))result='?'
 const state=base!==result?(beforeEvent?'Chưa có giá chung sau mốc '+viDate(cut)+'.':missing||outdated?'Chưa đủ dữ liệu đúng kỳ để xác nhận.':'Các chỉ báo chưa đồng thuận với nhận định gốc.'):base==='?'?'Chưa có cơ sở chọn hướng cho kỳ hạn này.':base==='±'?'Còn cả kênh hỗ trợ và kênh gây áp lực.':'Các biến dùng để lọc ủng hộ giả thuyết gốc, chưa xác nhận nguyên nhân.'
 return {base,result,detail,read,state,daily,monthly,recent,missing:!!(missing||outdated||beforeEvent)}
}
function stTable(w){
 if(!w)return '<p>Chưa đủ quan sát khớp ngày.</p>'
 const stamp=d=>viDate(d).slice(w.monthly?3:0)
 const rows=Object.entries(w.values).map(([k,v])=>{
  const precision=k.startsWith('DEX')?4:k.startsWith('CPI')?3:2
  return '<tr><th scope="row">'+ext('https://fred.stlouisfed.org/series/'+k,stLabel[k])+'</th><td>'+num(v.a,precision)+'</td><td>'+num(v.b,precision)+'</td><td>'+(v.d>0?'+':'')+num(v.d)+v.unit+'</td></tr>'
 }).join('')
 return '<div class="stScroll"><table><caption>'+(w.monthly?'BLS · Theo tháng, đã điều chỉnh mùa vụ':'FRED · '+clock[w.horizon]+' · '+w.count+' ngày cùng có dữ liệu')+(w.stale?' · Đã cũ':'')+'</caption><thead><tr><th>Nguồn</th><th>'+stamp(w.start)+'</th><th>'+stamp(w.end)+'</th><th>Thay đổi</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
}
function stPanel(i,j){
 const [,,core,question,confirm,alt,extra]=stPlan[i],c=stCheck(i,j)
 const labels={M001:'Phản ứng liên thị trường',M007:'Rủi ro và chính sách',M009:'Tách cấu phần',M013:'Cân đối dầu',M017:'Tỷ giá quản lý',M039:'Dòng tiền AI',M044:'Xác minh sự kiện'}
 const links=[...new Set([core,extra,'M001'].filter(Boolean))].map(k=>{
   const [id,sec,date,primary]=steleRefs[k]
   const t=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':')
   return '<p>'+ext('https://www.youtube.com/watch?v='+id+'&t='+sec+'s',k+' · '+labels[k]+' · '+t)+'<small>'+(primary?'Phương pháp nền':'Gợi ý kiểm tra bổ sung')+' · '+(date?'Ngày đăng '+viDate(date):'Chưa rõ ngày đăng')+'</small></p>'
 }).join('')
 return '<section class="stBox"><div class="ey">SteLe · Đối chiếu của Tun2-a</div><h3>'+question+'</h3>'+
  (j==null?'':'<p class="stCompare">Gốc · '+sign[c.base][2]+' &nbsp; → &nbsp; Sau kiểm tra · '+sign[c.result][2]+'</p><p>'+c.state+'</p>')+
  (typeof stClips!=='undefined'?stEvidence(i):'')+
  (c.read?'<p>'+c.read+'</p>':'')+
  ([1,11].includes(i)?stTable(c.monthly):'')+
  '<p>'+c.detail+'</p>'+stTable(c.daily)+
  (c.recent?'<details><summary>So với 1 tuần gần nhất</summary>'+stTable(c.recent)+'<p>Khung tuần chỉ dùng để nhận biết chuyển động mới. Bộ lọc dùng kỳ đã chọn ở trên.</p></details>':'')+
  (j==null?'':'<p><b>'+names[j]+'</b> · '+stAsset[j]+'</p>')+
  '<p><b>Cần thấy gì?</b> '+confirm+'</p><p><b>Cách giải thích khác</b> · '+alt+'</p>'+
  '<details><summary>Phương pháp và clip đối chiếu</summary>'+links+
  '<small>Clip minh họa cách phân tích. Nội dung áp dụng và quy tắc lọc do Tun2-a xây dựng. Chưa có giá đồng bộ theo phút, thời điểm tin, dự báo đồng thuận và lịch sử sửa số liệu để quy kết nguyên nhân.</small></details>'+
  '<details><summary>Cách đọc số liệu và quy tắc lọc</summary><p>Nhấn tên chuỗi để xem nguồn. Dữ liệu theo ngày quan sát của từng nguồn, có thể lệch giờ chốt. Dùng bản mới nhất, có thể đã sửa. Lợi suất tính theo %, thay đổi theo điểm cơ bản. Brent tính bằng USD/thùng, BTC bằng USD, VIX và các chỉ số theo điểm. CPI là chỉ số, các tỷ lệ lao động theo %.</p>'+
  '<p>Giữ mũi tên một chiều khi tài sản hoặc biến đại diện đi cùng giả thuyết và '+({0:'cả hai lợi suất cùng tăng',1:'hai lợi suất, CPI chung và lõi đều tăng',2:'EUR/USD tăng',9:'VIX tăng'}[i]||'có đủ căn cứ về hướng')+'. Với vàng, dùng chiều ngược của lợi suất thực. Với DXY, dùng USD rộng để tham khảo. Các biến đại diện có thể lệch giá thực tế.</p>'+
  '<p>Tạm gác mũi tên khi mẫu kết thúc trước tin quan trọng, thiếu số liệu, mẫu ngày quá 8 ngày, tháng quá 65 ngày từ đầu kỳ hoặc hồ sơ quá 31 ngày. Không tự đảo chiều. Đo lùi từ ngày chung mới nhất theo lịch, lùi tối đa 7 ngày để khớp ngày giao dịch ở đầu kỳ. Cần ít nhất 4, 14, 43 và 175 mốc chung lần lượt cho tuần, tháng, quý và năm. Tăng giảm trong quá khứ chỉ là phép đối chiếu. Dữ liệu cùng ngày công bố chưa đủ để xác nhận thứ tự trong phiên.</p></details></section>'
}
function stSummary(){
 if(!steleOn)return 'Đang xem nhận định theo ngày rà soát.'
 if(marketError||!observed.history||!Object.keys(observed.history).length)return 'Chưa có đủ dữ liệu đối chiếu. Tạm gác mũi tên một chiều.'
 const changes=matrixGroups[1].rows.flatMap(i=>matrixGroups[1].assets.map(j=>stCheck(i,j))).filter(c=>c.result!==c.base)
 const changed=changes.length,insufficient=changes.filter(c=>c.missing).length
 return (changed?'Tạm gác '+changed+' mũi tên. '+insufficient+' ô thiếu dữ liệu phù hợp, '+(changed-insufficient)+' ô chưa đồng thuận.':'Chưa có thay đổi về hướng.')+(changed?' Mũi tên nhỏ là hướng gốc.':' Chọn ô để xem đối chiếu.')
}
function stBar(){
 return '<div id="stCoverage">'+(typeof stClips!=='undefined'?stCoverage():'Chưa tải được mốc SteLe.')+'</div><div class="stBar"><div>'+seg(['Nhận định gốc','Đối chiếu SteLe'],steleOn,'stSelect')+'</div><small id="stStatus">'+stSummary()+'</small></div>'
}
function stSelect(n){steleOn=n;render()}
function stIcon(i,j,cls){
 const original=baseDir(i,j)
 const badge=steleOn&&cls==='na'&&['+','-'].includes(original)?'<span aria-hidden="true" class="stOld">'+sign[original][1]+'</span>':''
 return icon(cls,24)+badge
}
function stRefresh(){
 if(group!==1||page!==0)return
 const coverage=$('stCoverage')
 if(coverage&&typeof stClips!=='undefined'){
   const opened=coverage.querySelector('details')?.open
   coverage.innerHTML=stCoverage()
   if(opened)coverage.querySelector('details').open=true
 }
 const status=$('stStatus')
 if(status)status.textContent=stSummary()
 for(const i of matrixGroups[1].rows)for(const j of matrixGroups[1].assets){
  const el=$('st-'+i+'-'+j)
  if(!el)continue
  const [cls,,desc]=sign[dir(i,j)]
  el.className='cell '+cls
  el.setAttribute('aria-label',R[i][0]+' · '+long[j]+' · '+desc)
  el.innerHTML=stIcon(i,j,cls)
 }
}

// Latest reviewed publication per factor, US or local market date, distinct from observation date.
const stEventDates={0:'2026-12-30',1:'2026-12-23',2:'2026-12-17',3:'2026-12-31',4:'2026-12-30',9:'2026-12-30',10:'2026-12-28',11:'2026-12-04'}
const stSources={
 0:['Biên bản họp 08–09/12, công bố 30/12 lúc 14 giờ New York (02 giờ ngày 31/12 tại Việt Nam). Hai người cân nhắc mức tăng 50 điểm cơ bản, tất cả đều ủng hộ tăng 25 điểm. Đây là thông tin về cuộc họp cũ, không phải lần tăng mới.','https://www.federalreserve.gov/monetarypolicy/fomcminutes20261209.htm','Fed · Biên bản'],
 1:['PCE lõi tháng 11 tăng 0,2% theo tháng và 3,4% so với cùng kỳ. Cần tách chỉ số này khỏi CPI. CPI chung tháng 11 giảm 0,1% theo tháng trong khi CPI lõi vẫn tăng.','https://www.bea.gov/news/2026/personal-income-and-outlays-november-2026','BEA · PCE tháng 11'],
 2:['ECB tăng 25 điểm cơ bản ngày 17/12, áp dụng từ 23/12. Fed cũng tăng 25 điểm cơ bản trong tháng. Nếu chỉ so hai thay đổi này, chênh lệch cuối kỳ không thu hẹp. Chưa đủ để kết luận USD suy yếu.','https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261217~97b834c192.en.html','ECB · Quyết định'],
 3:['PMI tháng 12 ở mức 49,5. Sản xuất 51,2 nhưng đơn hàng mới 49,3. Sản xuất mở rộng chưa xác nhận sức mua phục hồi trên diện rộng.','https://www.stats.gov.cn/sj/sjjd/202612/t20261231_1966219.html','NBS · PMI tháng 12'],
 4:['Báo cáo 30/12 cho tuần kết thúc 25/12 cho thấy tồn kho dầu thô thương mại Mỹ tăng 4,96 triệu thùng. Tồn kho xăng giảm. Đây là dữ liệu Mỹ, chưa đủ để kết luận dư cung toàn cầu.','https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_nus_w.htm','EIA · Tồn kho Mỹ'],
 9:['Dòng dầu qua một tuyến và tổng lưu lượng toàn khu vực có phạm vi khác nhau. Tồn kho Mỹ giúp đối chiếu khả năng bù nguồn cung. Chưa có dữ liệu tàu độc lập để xác nhận lượng dầu qua Hormuz.','https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_nus_w.htm','EIA · Đối chứng gián tiếp'],
 10:['Báo cáo NVIDIA ngày 17/11 cho quý kết thúc 25/10 phản ánh doanh thu nhà cung cấp. Tin về chip cuối tháng 12 chưa cho biết lợi nhuận của khách hàng dùng AI. Cần kiểm tra hợp đồng và dòng tiền ở kỳ báo cáo sau.','https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027','NVIDIA · Báo cáo quý'],
 11:['Báo cáo 04/12 ghi nhận bảng lương phi nông nghiệp tháng 11 giảm 6 nghìn việc làm. Mức tăng của tháng 9 và 10 bị sửa giảm tổng cộng 78 nghìn. Vì vậy tỷ lệ thất nghiệp giảm chưa đủ xác nhận đà tuyển dụng.','https://www.bls.gov/news.release/archives/empsit_12042026.htm','BLS · Bản công bố 04/12']
}
const stFred=k=>'https://fred.stlouisfed.org/series/'+k
const stStamp=d=>viDate(d).slice(0,5)
function stClipLink(r){
 const position=[Math.floor(r.at/60),r.at%60].map(n=>String(n).padStart(2,'0')).join(':')
 if(!r.published)return ext('https://www.youtube.com/watch?v='+r.clip+'&t=8s','Phiên '+stStamp(r.session)+' · Mở đầu 00:08 · Chưa rõ ngày đăng')
 return ext('https://www.youtube.com/watch?v='+r.clip+'&t='+r.at+'s','Phiên '+stStamp(r.session)+' · Đăng '+stStamp(r.published)+' · '+position)
}
function stPair(k){
 const v=observed.history?.[k]
 if(!Array.isArray(v)||v.length<2)return null
 const x=v.at(-2),y=v.at(-1)
 if(![x,y].every(r=>Array.isArray(r)&&/^\d{4}-\d\d-\d\d$/.test(r[0])&&Number.isFinite(r[1])&&r[1]>0&&Date.parse(r[0])<=Date.now()))return null
 const span=(Date.parse(y[0])-Date.parse(x[0]))/stDay
 if(k.startsWith('US_')?span!==7:span<28||span>31)return null
 return {start:x[0],end:y[0],delta:y[1]-x[1],rate:100*(y[1]/x[1]-1)}
}
function stSupplement(i){
 const signed=(v,n)=> (v>0?'+':'')+num(v,n)
 const rate=k=>{const row=seriesPoint(k);return row&&row[1]>0&&Date.parse(row[0])<=Date.now()?row:null}
 if(i===1){
   const a=stPair('PCEPI'),b=stPair('PCEPILFE')
   if(a&&b&&a.end===b.end)return 'Kỳ '+viDate(a.end).slice(3)+' so với tháng trước · '+ext(stFred('PCEPI'),'PCE '+signed(a.rate,1)+'%')+' · '+ext(stFred('PCEPILFE'),'PCE lõi '+signed(b.rate,1)+'%')
 }
 if(i===11){
   const payroll=stPair('PAYEMS')
   if(payroll)return ext(stFred('PAYEMS'),'Bảng lương '+viDate(payroll.end).slice(3)+' · '+signed(payroll.delta,0)+' nghìn việc làm so với tháng trước')
 }
 if(i===4||i===9){
   const entries=['US_CRUDE','US_GAS','US_DIST'].map(stPair)
   if(entries.every(x=>x&&x.end===entries[0].end)){
     return 'EIA · Tuần đến '+viDate(entries[0].end)+' so với tuần trước, triệu thùng. '+['Dầu thô thương mại','Xăng','Sản phẩm chưng cất'].map((s,n)=>s+' '+signed(entries[n].delta/1000,3)).join(' · ')
   }
 }
 if(i===2||i===3){
   const row=rate(i===2?'ECB_EURUSD':'ECB_USDCNY'),deposit=rate('ECBDFR')
   if(row)return (i===2&&deposit?ext(stFred('ECBDFR'),'Tiền gửi '+num(deposit[1])+'% · '+viDate(deposit[0]))+'<br>':'')+
    ext('https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html','ECB · '+(i===2?'EUR/USD':'USD/CNY quy đổi qua EUR')+' '+num(row[1],4)+' · '+viDate(row[0]))+
    ' Tỷ giá tham chiếu của ECB được ghi riêng do khác giờ chốt với Fed.'
 }
 if(i===0){
   const latest=rate('DFEDTARU')
   if(latest)return ext(stFred('DFEDTARU'),'Trần lãi suất Fed '+num(latest[1])+'% · '+viDate(latest[0]))
 }
 if(i===10)return 'Nasdaq-100 là chỉ số tham khảo. Chưa có dòng tiền riêng của từng dự án AI.'
 return 'Chưa đủ kỳ liên tiếp để đối chiếu.'
}
function stEvidence(i){
 const rows=stClips.filter(r=>r.factors.includes(i)).reverse(),[note,url,label]=stSources[i]
 const calendar={11:['2027-01-08','Việc làm tháng 12'],1:['2027-01-13','CPI tháng 12']}[i]
 const next=calendar?'<p>'+ext('https://www.bls.gov/schedule/2027/01_sched_list.htm',calendar[1]+' · '+viDate(calendar[0])+' lúc 20:30 giờ Việt Nam')+(Date.now()>=Date.parse(calendar[0]+'T13:30Z')?' · Đã đến lịch, cần đối chiếu bản mới.':' · Chưa đến lịch công bố.')+'</p>':''
 const sub=rows.length?'<p><b>SteLe · Phiên '+viDate(rows[0].session)+'</b> '+rows[0].summary+'</p><details><summary>Diễn biến qua '+rows.length+' đoạn video</summary>'+rows.map(r=>'<p>'+stClipLink(r)+'<br>'+r.summary+'</p>').join('')+'<small>Phụ đề tự động, tóm tắt theo thời điểm phát biểu. Ngày đăng theo YouTube.</small></details>':'<p>Đợt 18 clip chưa có phân tích trực tiếp về '+R[i][0]+'. Tun2-a bổ sung từ nguồn chính thức.</p>'
 return '<div class="stEvidence">'+sub+'<p><b>Tun2-a · Rà soát 31/12/2026</b> '+note+' '+ext(url,label)+'</p><p>'+stSupplement(i)+'</p>'+next+'</div>'
}
function stCoverage(){
 const safeSeries=k=>Array.isArray(observed.history?.[k])?observed.history[k]:[]
 const sp=safeSeries('SP500'),yields=new Map(safeSeries('DGS2').filter(r=>Array.isArray(r)&&Number.isFinite(r[1])))
 const valid=sp.filter(r=>Array.isArray(r)&&/^\d{4}-\d\d-\d\d$/.test(r[0])&&Date.parse(r[0])<=Date.now()&&Number.isFinite(r[1])&&r[1]>0)
 const sessions=valid.filter(([d])=>d>='2026-12-01'&&d<='2026-12-30')
 const indexed=new Map(stClips.map(r=>[r.session,r]))
 const missing=sessions.filter(([d])=>!indexed.has(d))
 const last=stClips.at(-1),later=valid.filter(([d])=>d>last.session).length
 const complete=sessions.length===21&&missing.length===3&&missing.every(([d])=>['2026-12-14','2026-12-17','2026-12-21'].includes(d))&&sessions.every(([d],n)=>n===0||sessions[n-1][0]<d)
 const intro=complete?'18/21 phiên có clip · 3 phiên bổ sung từ thị trường':'18 clip · Chưa đủ dữ liệu phiên để đối chiếu'
 const gaps=missing.map(([d,v])=>{
  const n=valid.findIndex(x=>x[0]===d)
  if(n<1)return ''
  const [prior,p]=valid[n-1],bp=Math.round((yields.get(d)-yields.get(prior))*100)
  return '<p><b>'+stStamp(d)+'</b> · S&P 500 '+pct((v/p-1)*100)+(Number.isFinite(bp)?' · Lợi suất Mỹ 2 năm '+(bp>0?'+':'')+bp+' đcb':'')+'</p>'
 }).join('')
 return '<details class="stDates"><summary>'+intro+'</summary><div><p>01–30/12/2026 · Phiên Mỹ gần nhất có clip ngày '+stStamp(last.session)+', đăng '+stStamp(last.published)+'. '+(later?later+' phiên sau đó chưa có clip trong bản này.':'')+'</p>'+
  (complete?gaps+'<small>Thay đổi so với phiên S&P 500 liền trước. Các con số không xác định nguyên nhân. '+ext(stFred('SP500'),'S&P 500')+' · '+ext(stFred('DGS2'),'Lợi suất Mỹ 2 năm')+'</small>':'')+
  '<details><summary>18 clip theo phiên Mỹ</summary><small>9 phiên đầu tháng xác định theo lời mở đầu. Chưa có ngày đăng nên không dùng để mô phỏng quyết định trong quá khứ.</small>'+[...indexed.values()].reverse().map(r=>'<p>'+stClipLink(r)+'<br>'+r.summary+'</p>').join('')+'</details></div></details>'
}
