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
function stWindow(keys,monthly=false,now=Date.now()){
 const maps=keys.map(k=>{
   const rows=observed.history?.[k]
   if(!Array.isArray(rows)||rows.some(r=>!Array.isArray(r)||!/^\d{4}-\d\d-\d\d$/.test(r[0])||!Number.isFinite(r[1])||!Number.isFinite(Date.parse(r[0]))||new Date(r[0]).toISOString().slice(0,10)!==r[0]||Date.parse(r[0])>now||(!['DGS2','DFII10'].includes(k)&&r[1]<=0)))return new Map()
   const map=new Map(rows),latest=seriesPoint(k)
   if(!latest||map.size!==rows.length||map.get(latest[0])!==latest[1]||rows.at(-1)[0]!==latest[0])return new Map()
   return map
 })
 const common=[...maps[0].keys()].filter(d=>maps.every(m=>m.has(d))).sort()
 const end=common.at(-1),start=common.at(monthly?-2:-6)
 if(!start)return null
 const span=(Date.parse(end)-Date.parse(start))/stDay
 if(monthly?(span<28||span>31||!end.endsWith('-01')||!start.endsWith('-01')||keys.some(k=>seriesPoint(k)[0]!==end)):span>14)return null
 const values={}
 keys.forEach((k,n)=>{
   const a=maps[n].get(start),b=maps[n].get(end)
   const bp=['DGS2','DFII10'].includes(k),pp=monthly&&!k.startsWith('CPI')
   const delta=bp?(b-a)*100:pp||k==='VIXCLS'?b-a:(b/a-1)*100
   values[k]={a,b,d:+delta.toFixed(bp?0:pp?1:2),unit:bp?' đcb':pp?' điểm %':k==='VIXCLS'?' điểm':'%'}
 })
 return {start,end,values,monthly,stale:now-Date.parse(end)>(monthly?65:8)*stDay}
}
function stCheck(i,j,now=Date.now()){
 const plan=stPlan[i],keys=[...new Set([...plan.slice(0,2),...(j==null?[]:[stInstrument[j]])])]
 const daily=stWindow(keys,false,now)
 const monthly=i===11?stWindow(['UNRATE','CIVPART','EMRATIO'],true,now):i===1?stWindow(['CPIAUCSL','CPILFESL'],true,now):null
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
 const outdated=now-Date.parse(factorReview(i).split('/').reverse().join('-'))>31*stDay
 if(outdated)detail+=' Hồ sơ đã quá 31 ngày, cần rà soát lại.'
 if(['+','-'].includes(base)&&(missing||weak||outdated))result='?'
 const state=base!==result?'Tạm gác mũi tên vì bằng chứng chưa đồng thuận hoặc chưa đủ mới.':base==='?'?'Chưa có cơ sở chọn hướng cho kỳ hạn này.':base==='±'?'Còn cả kênh hỗ trợ và kênh gây áp lực.':'Các biến dùng để lọc ủng hộ giả thuyết gốc, chưa xác nhận nguyên nhân.'
 return {base,result,detail,read,state,daily,monthly}
}
function stTable(w){
 if(!w)return '<p>Chưa đủ quan sát khớp ngày.</p>'
 const stamp=d=>viDate(d).slice(w.monthly?3:0)
 const rows=Object.entries(w.values).map(([k,v])=>{
  const precision=k.startsWith('DEX')?4:k.startsWith('CPI')?3:2
  return '<tr><th scope="row">'+ext('https://fred.stlouisfed.org/series/'+k,stLabel[k])+'</th><td>'+num(v.a,precision)+'</td><td>'+num(v.b,precision)+'</td><td>'+(v.d>0?'+':'')+num(v.d)+v.unit+'</td></tr>'
 }).join('')
 return '<div class="stScroll"><table><caption>'+(w.monthly?'BLS · Theo tháng, đã điều chỉnh mùa vụ':'FRED · 5 khoảng giữa 6 ngày cùng có dữ liệu')+(w.stale?' · Đã cũ':'')+'</caption><thead><tr><th>Nguồn</th><th>'+stamp(w.start)+'</th><th>'+stamp(w.end)+'</th><th>Thay đổi</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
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
  (i===2?'<p>Phần ECB vận dụng khung chính sách chung. Chưa có hồ sơ SteLe riêng để kiểm chứng.</p>':'')+
  (c.read?'<p>'+c.read+'</p>':'')+
  ([1,11].includes(i)?stTable(c.monthly):'')+
  '<p>'+c.detail+'</p>'+stTable(c.daily)+
  (j==null?'':'<p><b>'+names[j]+'</b> · '+stAsset[j]+'</p>')+
  '<p><b>Cần thấy gì?</b> '+confirm+'</p><p><b>Cách giải thích khác</b> · '+alt+'</p>'+
  '<details><summary>Phương pháp và clip đối chiếu</summary>'+links+
  '<small>Clip minh họa cách phân tích. Nội dung áp dụng và quy tắc lọc do Tun2-a xây dựng. Chưa có giá đồng bộ theo phút, thời điểm tin, dự báo đồng thuận và lịch sử sửa số liệu để quy kết nguyên nhân.</small></details>'+
  '<details><summary>Cách đọc số liệu và quy tắc lọc</summary><p>Nhấn tên chuỗi để xem nguồn. Dữ liệu theo ngày quan sát của từng nguồn, có thể lệch giờ chốt. Dùng bản mới nhất, có thể đã sửa. Lợi suất tính theo %, thay đổi theo điểm cơ bản. Brent tính bằng USD/thùng, BTC bằng USD, VIX và các chỉ số theo điểm. CPI là chỉ số, các tỷ lệ lao động theo %.</p>'+
  '<p>Giữ mũi tên một chiều khi tài sản hoặc biến đại diện đi cùng giả thuyết và '+({0:'cả hai lợi suất cùng tăng',1:'hai lợi suất, CPI chung và lõi đều tăng',2:'EUR/USD tăng',9:'VIX tăng'}[i]||'có đủ căn cứ về hướng')+'. Với vàng, dùng chiều ngược của lợi suất thực. Với DXY, dùng USD rộng để tham khảo. Các biến đại diện có thể lệch giá thực tế.</p>'+
  '<p>Tạm gác mũi tên khi thiếu số liệu, mẫu ngày quá 8 ngày, tháng quá 65 ngày từ đầu kỳ hoặc hồ sơ quá 31 ngày. Không tự đảo chiều. Khoảng đo gần nhất chỉ kiểm tra bối cảnh, không dự báo cho cả kỳ hạn.</p></details></section>'
}
function stSummary(){
 if(!steleOn)return 'Đang xem nhận định theo ngày rà soát.'
 if(marketError||!observed.history||!Object.keys(observed.history).length)return 'Chưa có đủ dữ liệu đối chiếu. Tạm gác mũi tên một chiều.'
 const changed=matrixGroups[1].rows.reduce((n,i)=>n+matrixGroups[1].assets.filter(j=>stCheck(i,j).result!==baseDir(i,j)).length,0)
 return (changed?'Tạm gác '+changed+' mũi tên chưa đủ bằng chứng.':'Chưa có thay đổi về hướng.')+(changed?' Mũi tên nhỏ là hướng gốc.':' Chọn ô để xem đối chiếu.')
}
function stBar(){
 return '<div class="stBar"><div>'+seg(['Nhận định gốc','Đối chiếu SteLe'],steleOn,'stSelect')+'</div><small id="stStatus">'+stSummary()+'</small></div>'
}
function stSelect(n){steleOn=n;render()}
function stIcon(i,j,cls){
 const original=baseDir(i,j)
 const badge=steleOn&&cls==='na'&&['+','-'].includes(original)?'<span aria-hidden="true" class="stOld">'+sign[original][1]+'</span>':''
 return icon(cls,24)+badge
}
function stRefresh(){
 if(group!==1||page!==0)return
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
