const $=s=>document.getElementById(s),paths={
graph:'M3 3v18h18 M6 15l5-5 4 3 6-8',layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',book:'M4 4h13a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2z M4 17h15 M8 8h7 M8 12h5',clock:'M3 5v5h5 M3 10a9 9 0 1 1 1 7 M12 7v5l3 2',check:'M4 12l5 5L20 6',eye:'M2 12q10-16 20 0-10 16-20 0 M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0',chart:'M3 15l5-6 5 5 8-10 M15 4h6v6',dollar:'M12 2v20 M17 7c-1-4-10-4-10 1s10 3 10 8-9 5-11 1',coin:'M12 2a10 10 0 1 1-.01 0 M9 7h5a2.5 2.5 0 0 1 0 5H9h6a2.5 2.5 0 0 1 0 5H9z M11 5v2m3-2v2m-3 10v2m3-2v2',bank:'M2 9l10-6 10 6z M5 12v6m5-6v6m4-6v6m5-6v6 M2 21h20',plus:'M12 5v14M5 12h14',close:'M5 5l14 14M19 5L5 19',warn:'M12 3L2 21h20z M12 9v5m0 3v.2',chat:'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',mouse:'M5 3l15 11-7 1-3 6z',pin:'M5 21V3c6-3 9 4 15 0v10c-6 4-9-3-15 0',info:'M12 2a10 10 0 1 1-.01 0 M12 11v6m0-10v.2'}
function ic(i,size=18){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85"><path d="${paths[i]}"/></svg>`}
const names=['Lợi suất Mỹ 2 năm','Lãi suất Fed kỳ tới¹','Chỉ số USD (DXY)','Bitcoin (BTC/USD)'],full=['Lợi suất trái phiếu Mỹ 2 năm','Lãi suất kỳ vọng kỳ họp tới','Chỉ số sức mạnh USD','Giá Bitcoin theo USD'],icons=['chart','bank','dollar','coin'],anchor=[
[[1,4.08],[10,4.21],[14,4.13],[23,4.32],[31,4.22],[40,4.46],[44,4.37],[53,4.63],[57,4.54],[60,4.68],[66,4.50],[71,4.56],[76,4.38],[80,4.43],[86,4.19],[90,4.12]],
[[1,4.43],[16,4.52],[23,4.56],[31,4.46],[45,4.60],[51,4.63],[59,4.54],[68,4.49],[75,4.34],[80,4.38],[90,4.29]],
[[1,102.2],[11,101.3],[25,103.52],[40,102.72],[57,105.33],[66,104.1],[71,104.65],[80,103.84],[86,102.31],[90,102.68]],
[[1,59600],[15,64200],[28,60400],[40,65600],[51,64100],[61,61200],[72,65300],[80,64900],[85,68500],[90,67840]]]
let seed=2411
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const data=anchor.map((a,k)=>Array.from({length:90},(_,i)=>{let d=i+1,b=a.findIndex(v=>v[0]>=d);if(d==a[b][0])return a[b][1];let [x,y]=a[b-1],[X,Y]=a[b];return +(y+(d-x)*(Y-y)/(X-x)+(rand()-.5)*[.088,.047,.53,1660][k]).toFixed(k==3?0:2)}))
const fmt=(v,n=2)=>v.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n}), val=(k,v)=>fmt(v,k==3?0:2)+(k<2?'%':''), level=d=>d<37?4.25:4.50
const tags=['Điểm đảo chiều','Kịch bản','Nhật ký'], colors=['#5750dd','#49b5a4','#efac54'], actions=['Giảm','Giữ nguyên','Tăng'], rules=['Tất cả kỳ họp','Lợi suất giảm ≥ 20 bp','Thêm CPI dưới dự báo'], counts=[[18,33,9],[11,8,1],[6,2,0]]
let tab=0,k=0,span=90,filter=1,selected=60,custom=false,log=[],timer,storage=true
try{log=JSON.parse(localStorage.getItem('tun2aDemoJournalV2')||'[]')}catch{storage=false}
function save(){try{localStorage.setItem('tun2aDemoJournalV2',JSON.stringify(log))}catch{storage=false}}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3400)}
function dialog(title,body){$('modal').innerHTML=`<div class="line"><h2>${title}</h2><button class="x" aria-label="Đóng" onclick="$('modal').close()">×</button></div>${body}`;$('modal').showModal()}
function go(i){tab=i;render();window.scrollTo(0,0)}
function button(label,fn,icon='',cls=''){return `<button class="btn ${cls}" onclick="${fn}">${icon?ic(icon):''}${label}</button>`}
function render(){
$('nav').innerHTML=tags.map((v,i)=>`<button class="${tab==i?'active':''}" onclick="go(${i})">${ic(['graph','layers','book'][i])}${v}</button>`).join('')
$('main').innerHTML=`<div class="line title"><div><h1>${['Theo dõi điểm đảo chiều','Kịch bản lãi suất Fed','Nhật ký nhận định'][tab]}</h1><p>${['Mỹ · Phiên 90 trong mô phỏng · So sánh 10 phiên gần nhất','Kỳ họp tiếp theo · So với cận trên hiện tại 4,50%','Các nhận định được lưu riêng trên trình duyệt này.'][tab]}</p></div>${tab===0?button('Đánh dấu pivot','mark()','pin','primary'):tab==1?button('Lưu dự báo','recordForecast()','book','primary'):button('Xuất nhật ký','downloadLog()','book')}</div>
${tab===0?overview():tab===1?scenarios():journal()}<div class="foot"><span>${tab===0?'¹ Lãi suất kỳ vọng do thị trường định giá, giả lập. ':''}Mọi con số và nhận xét AI đều là ví dụ.</span><button class="link" onclick="explain()">Phương pháp tính</button></div>`
if(!tab)chart();if(tab===1)hypothesis(0)}
function spark(d,i){let a=d.slice(-30),m=Math.min(...a),M=Math.max(...a),c=d[89]>d[79]?'#049777':'#df5b6a',points=a.map((v,j)=>[j*100/29,34-(v-m)/(M-m)*29].join(',')).join(' ');return `<svg class="spark" viewBox="0 0 100 42" preserveAspectRatio="none"><defs><linearGradient id="s${i}" x2="0%" y2="100%"><stop stop-color="${c}" stop-opacity=".18"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><polygon points="0,42 ${points} 100,42" fill="url(#s${i})"/><polyline points="${points}" stroke="${c}" fill="none" stroke-width="1.9" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`}
function choose(i){k=i;selected=[60,50,57,3][k];span=90;custom=false;render()}
function overview(){
return `<div class="tiles">${data.map((d,i)=>{let delta=d[89]-d[79],up=delta>0;return `<button class="tile ${i==k?'active':''}" aria-pressed="${i==k}" onclick="choose(${i})"><div class="key">${ic(icons[i],17)}${names[i]}</div><div class="stat"><strong>${val(i,d[89])}</strong>${spark(d,i)}</div><span class="change ${up?'up':'down'}">${up?'+':'−'}${i<2?fmt(Math.abs(delta)*100,0)+' bp':fmt(Math.abs(delta)*100/d[79])+'%'} <small> / 10 phiên</small></span></button>`}).join('')}</div>
<div class="grid"><section class="panel"><div class="line"><h2>${full[k]}</h2><div class="seg">${[30,60,90].map(x=>`<button class="${x==span?'active':''}" onclick="span=${x};render()">${x}P</button>`).join('')}</div></div>
<div class="legend"><span><b class="sample"></b>${['Lợi suất 2 năm','Kỳ vọng','DXY','BTC/USD'][k]}</span>${k<2?'<span><b class="sample dashed"></b>Cận trên lãi suất Fed</span>':''}</div><div class="chart" id="chart"></div>
<div class="hint">${ic('mouse',17)}<span>Chọn một điểm trên biểu đồ để đánh dấu pivot. P là số phiên.</span></div></section>
<section class="panel case"><div class="line"><h2>Hồ sơ pivot</h2><span class="tag status">Chờ xác nhận</span></div>${evidence()}<div class="action">${button('Phản biện AI','critique()','chat')+button('Ghi nhận định','mark()','plus','primary')}</div></section></div>
<section class="panel"><div class="probhead"><div><h2>Fed sẽ làm gì ở kỳ họp tới?</h2><p>${rules[filter]} · ${total()} kỳ họp giả lập${filter==2?' · Mẫu rất nhỏ':''}</p></div><button class="link" onclick="go(1)">Xem cách tính xác suất</button></div>${bars()}</section>
<section class="panel detail"><h2>Ba mốc có trùng nhau?</h2><div class="assets">
<div><h3>P37 · Chính sách</h3><p>Fed tăng cận trên từ 4,25% lên 4,50%. Sau đó chưa có lần cắt giảm nào trong mô phỏng.</p><button class="link" onclick="focusEvent(0,37)">Xem quyết định</button></div>
<div><h3>P50 · Kỳ vọng</h3><p>Lãi suất kỳ vọng đạt 4,64%, sau đó giảm còn 4,29%. Đây là đỉnh nhìn lại của chuỗi mô phỏng.</p><button class="link" onclick="focusEvent(1,50)">Xem kỳ vọng</button></div>
<div><h3>P60 · Thị trường</h3><p>Lợi suất 2 năm đạt 4,68%, muộn hơn 10 phiên. Chưa đủ căn cứ để kết luận Fed đổi hướng.</p><button class="link" onclick="focusEvent(0,60)">Xem lợi suất</button></div>
</div></section>`}
function focusEvent(i,d){k=i;span=90;selected=d;custom=true;render();$('chart').scrollIntoView({block:'center'})}
function evidence(){let facts=[
['Kỳ vọng lãi suất kỳ tới giảm 9 bp trong 10 phiên. Lợi suất 2 năm cùng chiều, giảm 31 bp.','Fed vẫn giữ cận trên ở 4,50%. Hai tín hiệu thị trường có thể phản ánh cùng một thông tin.','Theo dõi thông cáo và quyết định tại kỳ họp kế tiếp.'],
['Mức kỳ vọng 4,29% thấp hơn cận trên 4,50% của Fed.','Giá hợp đồng còn chịu ảnh hưởng của phần bù rủi ro. Fed chưa hạ lãi suất.','Đối chiếu kỳ vọng với quyết định thực tế của Fed.'],
['USD yếu đi cùng lúc với lợi suất 2 năm giảm.','DXY còn phụ thuộc vào đồng euro và yen. USD đã hồi từ phiên 86.','Kiểm tra chênh lệch lợi suất Mỹ với Đức và Nhật.'],
['BTC tăng trong 10 phiên khi DXY và lợi suất cùng giảm.','BTC đã lùi từ đỉnh phiên 86. Chưa có dữ liệu dòng tiền giao ngay.','Đối chiếu với CVD Spot, OI và biến động của Nasdaq.']][k]
return `<div><h3 class="up">${ic('check')}Bằng chứng ủng hộ</h3><p>${facts[0]}</p></div><div><h3 class="down">${ic('warn')}Bằng chứng trái chiều</h3><p>${facts[1]}</p></div><div class="note"><h3>${ic('eye')}Cần theo dõi</h3><p>${facts[2]}</p></div>`}
function critique(){dialog('Phản biện AI · Mẫu viết sẵn',`<p><b>${['Lợi suất giảm có đồng nghĩa Fed sắp cắt lãi suất?','Kỳ vọng đã chuyển thành chính sách?','USD giảm có phải do Fed?','BTC hồi phục có phải nhờ thanh khoản?'][k]}</b></p>
<p>${['Có thể nhà đầu tư đang mua trái phiếu để phòng rủi ro suy thoái. Nếu chênh lệch tín dụng nới rộng và chứng khoán cùng giảm, cách giải thích này đáng được ưu tiên kiểm tra.','Một kỳ vọng giảm có thể bị đảo ngược sau số liệu việc làm hoặc lạm phát. Cần đọc thông cáo, so sánh câu chữ giữa hai kỳ và xác nhận bằng quyết định.','Một khả năng khác là chính sách ở châu Âu hoặc Nhật Bản thắt chặt hơn dự kiến. Hãy kiểm tra các cặp tiền riêng lẻ trước khi quy kết cho Mỹ.','Giá có thể tăng do đóng vị thế bán. Nếu OI giảm mạnh mà CVD giao ngay không tăng thì luận điểm dòng tiền mới sẽ yếu đi.'][k]}</p><div class="call">Dữ liệu demo chưa có đủ chuỗi để phân biệt các giả thuyết. Chưa gọi mô hình AI trực tuyến.</div>`)}

function chart(){
const el=$('chart');if(!el)return
const w=el.clientWidth,h=el.clientHeight,L=6,R=w-(k===3?65:53),T=33,B=h-31,first=91-span,sub=data[k].slice(-span),extra=k<2?[4.5,level(first)]:[],lo=Math.min(...sub,...extra),hi=Math.max(...sub,...extra),step=[.05,.1,.2,.25,.5,1,2,5,10,100,250,500,1000,2000,2500,5000].find(u=>u>=(hi-lo)/5),min=Math.floor(lo/step)*step,max=Math.ceil(hi/step)*step,x=d=>L+(d-first)*(R-L)/(span-1),y=v=>B-(B-T)*(v-min)/(max-min),pt=d=>y(data[k][d-1]),main='#554de2'
let a=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${full[k]} từ phiên ${first} đến 90"><defs><linearGradient id="area" x2="0" y2="100%"><stop stop-color="#7668f5" stop-opacity=".21"/><stop offset="1" stop-color="#786dff" stop-opacity=".006"/></linearGradient></defs>`
const line=(i,j,u,v,c='#e3e7f0',dash='4 4',t=1)=>`<line x1="${i}" x2="${u}" y1="${j}" y2="${v}" stroke="${c}" stroke-dasharray="${dash}" stroke-width="${t}"/>`
const label=(X,Y,s,c='#68758d',anchor='middle',bold=400)=>`<text x="${X}" y="${Y}" font-size="12.5" fill="${c}" text-anchor="${anchor}" font-weight="${bold}">${s}</text>`
for(let t=min;t<=max+.0001;t+=step){a+=line(L,y(t),R,y(t))+label(w-1,y(t)+4,val(k,t),'#68758d','end')}
let n=w<460?4:6
for(let i=0;i<=n;i++){let d=i===0?first:Math.round(first-1+i*span/n);a+=label(x(d),h-7,'P'+d,'#68758d',i?'middle':'start')}
let path=sub.map((v,i)=>(i?'L':'M')+x(first+i)+' '+y(v)).join(' ')
a+=`<path fill="url(#area)" d="${path} V${B}H${L}Z"/>`
if(k<2)a+=`<path d="M${L} ${y(level(first))} ${first<37?'H'+x(37)+'V'+y(4.5):''} H${R}" stroke="#d79326" stroke-width="2" stroke-dasharray="6 5" fill="none"/>`
a+=`<path fill="none" d="${path}" stroke="${main}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
function flag(d,txt,low=false){let X=x(d),Y=pt(d),width=txt.length*7+18,cx=Math.min(R-width/2+8,Math.max(L+width/2,X)),yy=low?Y+15:Y-37
if(yy<T-28)yy=Y+15;if(yy>B-23)yy=Y-37
a+=line(X,Y,X,B,'#a8a6f6')+`<circle cx="${X}" cy="${Y}" r="5" fill="white" stroke="${main}" stroke-width="2.6"/><rect x="${cx-width/2}" y="${yy}" width="${width}" height="24" rx="6" fill="#eeedff"/>`+label(cx,yy+16,txt,'#4740bf','middle',600)}
if(custom&&selected>=first)flag(selected,'Mốc P'+selected)
else{let top=first+sub.indexOf(k===3?Math.min(...sub):Math.max(...sub));flag(top,(k===3?'Đáy':'Đỉnh')+' P'+top,k===3)}
if(k<2&&first<37&&w>485&&!custom&&k===0){let X=x(37),Y=y(4.5);a+=`<circle cx="${X}" cy="${Y}" r="5" stroke="white" fill="#db9123" stroke-width="2"/>`+label(X,Y-13,'Fed +25 bp','#ab6b0a','middle',600)}
a+=`<circle cx="${R}" cy="${pt(90)}" r="8" fill="#d9d7ff"/><circle cx="${R}" cy="${pt(90)}" r="4" fill="${main}"/><g id="cursor"></g></svg><div hidden class="tip" id="tip"></div>`
el.innerHTML=a
function get(e){return Math.max(first,Math.min(90,first+Math.round((e.clientX-el.getBoundingClientRect().left-L)/(R-L)*(span-1))))}
el.onpointermove=e=>{let d=get(e),tip=$('tip');$('cursor').innerHTML=line(x(d),T,x(d),B,'#8b94b0')+`<circle cx="${x(d)}" cy="${pt(d)}" r="4" fill="${main}" stroke="white"/>`;tip.hidden=false;tip.innerText='Phiên '+d+' · '+val(k,data[k][d-1])+(k<2?'\nFed  '+val(0,level(d)):'');tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(d)+(x(d)>w*.55?-tip.offsetWidth-12:12)))+'px'}
el.onpointerleave=()=>{$('tip').hidden=true;$('cursor').innerHTML=''}
el.onclick=e=>{selected=get(e);custom=true;chart();mark()}
}
window.addEventListener('resize',chart)
const total=()=>counts[filter].reduce((s,v)=>s+v,0)
function wilson(r,n){let z=1.96,p=r/n,b=1+z*z/n,m=(p+z*z/2/n)/b,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/b;return fmt(Math.max(0,(m-h)*100),1)+'–'+fmt(Math.min(100,(m+h)*100),1)+'%'}
function bars(detail=false){
let a=counts[filter],n=total()
return `<div class="bars">${a.map((v,i)=>`<div style="width:${100*v/n}%;background:${colors[i]}"></div>`).join('')}</div><div class="probcols">${a.map((v,i)=>`<div><div class="row"><span class="dot" style="background:${colors[i]}"></span>${actions[i]} lãi suất</div><div class="row"><strong>${fmt(100*v/n,0)}%</strong><small>${v}/${n} kỳ</small></div>${detail?`<small>Wilson 95% · ${wilson(v,n)}</small>`:''}</div>`).join('')}</div>`}
function scenarios(){return `<section class="panel"><h2>Chọn nhóm kỳ họp để so sánh</h2>
<div class="filters">${rules.map((v,i)=>`<button class="${filter===i?'active':''}" onclick="filter=${i};render()">${v}</button>`).join('')}</div><p>${['60 kỳ họp giả lập, mỗi kỳ chỉ được tính một lần.','Trong 60 kỳ, có 20 kỳ lợi suất Mỹ 2 năm giảm ít nhất 20 điểm cơ bản trong 10 phiên trước mốc dự báo.','Trong 20 kỳ lợi suất giảm, chỉ 8 kỳ có CPI mới nhất thấp hơn dự báo đồng thuận. Đây là một nhóm con, không phải bằng chứng độc lập.'][filter]}</p>
${bars(true)}
<div class="call"><b>${['Tần suất cơ sở','Xác suất có điều kiện','Mẫu nhỏ, độ bất định lớn'][filter]}</b> · ${['18 trong 60 kỳ giảm lãi suất. Đây là mốc so sánh cho các bộ lọc.','Khi thêm điều kiện lợi suất, tỷ lệ giảm từ 30% lên 55%. Khoảng ước lượng vẫn rộng.','6 trong 8 kỳ có quyết định giảm. Không quan sát thấy lần tăng nào trong nhóm này vẫn chưa đủ để kết luận xác suất tăng bằng 0.'][filter]} Đây là số đếm giả lập, chưa qua kiểm định ngoài mẫu.</div>
<div class="line" style="margin-top:18px"><button class="link" onclick="explain()">Công thức và giả định</button>${button('Lưu dự báo','recordForecast()','book','primary')}</div></section>
<section class="panel detail"><h2>Nếu Fed giảm lãi suất, BTC sẽ phản ứng thế nào?</h2><p>Dự báo giá cần một bộ mẫu riêng. Chọn một giả thuyết để xem điều kiện kiểm chứng.</p>
<div class="filters" id="hyp"></div><div id="asset" class="bodytext"></div></section>`}
function hypothesis(i){$('hyp').innerHTML=['Hạ cánh mềm','Căng thẳng tín dụng','Đã phản ánh vào giá'].map((v,j)=>`<button class="${i==j?'active':''}" onclick="hypothesis(${j})">${v}</button>`).join('');$('asset').innerHTML=`<div class="note">${['Giả thuyết BTC tăng sau 7 ngày nếu tín dụng ổn định và dòng mua giao ngay cải thiện. Bác bỏ nếu lợi suất BTC sau 7 ngày không dương.','Giả thuyết BTC giảm sau 7 ngày nếu chi phí tín dụng tăng mạnh dù Fed hạ lãi suất. Bác bỏ nếu lợi suất BTC sau 7 ngày không âm.','Giả thuyết BTC đi ngang nếu mức cắt đúng kỳ vọng. Thử định nghĩa đi ngang là lợi suất 7 ngày trong khoảng ±2%.'][i]}</div><p>Chưa có mẫu giá BTC quanh các kỳ họp để ước lượng xác suất. Thời điểm đo thử nghiệm là lúc ra quyết định và đúng 168 giờ sau đó.</p>`}
function explain(){dialog('Cách tính và giới hạn',`<p>Ba kết quả loại trừ nhau theo thay đổi cận trên lãi suất mục tiêu so với ngay trước kỳ họp.</p><p><b>Tần suất có điều kiện</b> bằng số kỳ có kết quả cần xét chia cho tổng số kỳ thỏa cùng điều kiện. Các nhóm giả lập lồng nhau.</p>
<div class="call">Tất cả · 18 giảm / 33 giữ / 9 tăng<br>Lợi suất giảm · 11 giảm / 8 giữ / 1 tăng<br>Thêm CPI thấp · 6 giảm / 2 giữ / 0 tăng</div>
<p>Khoảng Wilson 95% tính riêng cho mỗi kết quả với giả định các quan sát độc lập. Các kỳ họp thực tế có thể phụ thuộc cùng chu kỳ. Cần kiểm định theo từng chu kỳ trước khi sử dụng.</p><p>1 bp bằng 0,01 điểm phần trăm. Biểu đồ gồm 90 phiên tạo bằng mã. Đỉnh và đáy là cực trị nhìn lại trong cửa sổ hiển thị.</p>`)}

function mark(){dialog('Đánh dấu điểm đảo chiều',`<p><b>${full[k]}</b></p><label id="picked" for="pick"></label><input id="pick" type="range" min="${91-span}" max="90" value="${Math.max(91-span,selected)}" oninput="showPick()"><p>Nhận định được lập tại phiên 90. Mốc chọn trên đồ thị là thời điểm nghi ngờ có đảo chiều.</p><label for="verdict">Đánh giá của anh</label><select id="verdict"><option>Chờ xác nhận</option><option>Đã xác nhận</option><option>Đã bác bỏ</option></select><label for="remark">Luận điểm và điều kiện bác bỏ</label><textarea id="remark" maxlength="1200" placeholder="Ví dụ, đỉnh lợi suất có thể đã hình thành. Xem xét lại nếu lợi suất vượt đỉnh cũ."></textarea><div class="line">${button('Hủy',"$('modal').close()")}${button('Lưu vào nhật ký','addMark()','check','primary')}</div>`);showPick()}
function showPick(){let d=+$('pick').value;$('picked').innerText='Phiên '+d+' · '+val(k,data[k][d-1])}
function appendLog(o){log.unshift({...o,id:Date.now(),time:new Date().toLocaleString('vi-VN')});save();$('modal').close();render();toast(storage?'Đã lưu vào Nhật ký trên trình duyệt':'Chỉ lưu trong phiên đang mở')}
function addMark(){selected=+$('pick').value;custom=true;appendLog({title:full[k]+' · P'+selected+' · '+val(k,data[k][selected-1]),note:$('remark').value.trim()||'Chờ xác nhận',label:'Pivot · P90 · '+($('verdict').value||'Chờ xác nhận')})}
function recordForecast(){let p=counts[filter].map(v=>v/total());dialog('Lưu phiên bản dự báo',`<p>Kỳ họp kế tiếp · ${rules[filter]} · ${total()} kỳ</p>${bars()}<p>Chốt dự báo tại phiên 90 để đối chiếu sau. Mỗi lần lưu sẽ tạo một bản mới.</p><textarea aria-label="Lý do" id="reason" placeholder="Ghi thêm lý do hoặc điều kiện thay đổi…" maxlength="1200"></textarea>${button('Lưu dự báo','finishForecast()','check','primary')}`)}
function finishForecast(){appendLog({title:'Fed kỳ tới · '+rules[filter],label:'Dự báo tại P90 · '+total()+' kỳ',note:$('reason').value.trim(),p:counts[filter].map(v=>v/total())})}
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function journal(){return `<div class="archive">${log.length?log.map((r,i)=>`<section class="panel entry"><div class="line"><h2>${safe(r.title)}</h2><span class="tag status">${safe(r.label)}</span></div><div class="historyMeta">${safe(r.time)}</div>${r.p?`<div>${r.p.map((p,j)=>actions[j]+' '+fmt(p*100,0)+'%').join(' · ')}</div>`:''}<p>${safe(r.note)}</p>${r.p?`<div class="call">Thử chấm kết quả giả định cùng kỳ họp cho mọi phiên bản<div class="filters">${actions.map((a,j)=>`<button class="${j===outcome?'active':''}" onclick="outcome=${j};render()">${a}</button>`).join('')}</div>${outcome<0?'Chọn kết quả để so sánh.':`Brier ba lớp · <b>${brier(r.p)}</b> &nbsp; Cơ sở · ${brier([.3,.55,.15])} <br><small>Tổng bình phương sai số ba xác suất, từ 0 đến 2. Thấp hơn tốt hơn. Một kỳ chưa chứng minh được hiệu quả.</small>`}</div>`:''}</section>`).join(''):`<section class="panel empty"><h2>Chưa có nhận định</h2><p>Đánh dấu một phiên trên biểu đồ hoặc lưu dự báo để so sánh các phiên bản.</p>${button('Mở biểu đồ','go(0)','graph','primary')}</section>`}</div><div style="margin-top:16px" class="line">${button('Xuất JSON','downloadLog()','book')}${log.length?button('Xóa nhật ký demo','erase()'):''}</div>`}
let outcome=-1
function brier(p){return fmt(p.reduce((a,v,j)=>a+(v-(j===outcome?1:0))**2,0),3)}
function erase(){dialog('Xóa nhật ký demo?',`<p>Chỉ các bản ghi của demo này trên trình duyệt hiện tại sẽ bị xóa.</p><div class="line">${button('Hủy',"$('modal').close()")}${button('Xác nhận xóa','clearLog()')}</div>`)}
function clearLog(){log=[];outcome=-1;save();$('modal').close();render()}
function downloadLog(){if(!log.length)return toast('Nhật ký đang trống');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({simulation:true,order:actions,log},null,2)],{type:'application/json'}));a.download='Tun2a_pivot_demo.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
render()
