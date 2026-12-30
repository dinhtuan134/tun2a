const vnPairs=[
['1110','..01','USD hạ nhiệt có thể giảm áp lực tỷ giá và hỗ trợ định giá cổ phiếu nếu lợi nhuận không suy yếu.','Chỉ có tác động rõ khi điều kiện vay VND thực sự nới lỏng.'],
['0001','....','Đơn hàng xuất khẩu có thể tăng nhưng lợi suất USD cao cũng có thể hút vốn.',''],
['aaba','..aa','Lợi suất USD cao có thể gây áp lực lên tỷ giá và dòng vốn ngoại.','Nếu áp lực tỷ giá làm tăng chi phí vay VND thì sức mua nhà có thể yếu đi.'],
['aa00','..0.','Lãi suất Mỹ có thể duy trì ở mức cao, nhưng cầu nhập khẩu của Mỹ cũng có thể còn vững.','Cần xác minh đường truyền từ tỷ giá sang chi phí vay và vật liệu.'],
['0110','..00','Xuất khẩu nguyên liệu có thể hưởng lợi trong khi giá đầu vào của doanh nghiệp khác tăng.','Chi phí vật liệu và thu nhập từ xuất khẩu có thể cùng tăng.'],
['00..','....','Dòng vốn và sức mua hàng Việt ở châu Âu có thể thay đổi theo hai hướng.',''],
['baa0','..0a','Doanh nghiệp dùng nhiều nhiên liệu có thể chịu chi phí lớn hơn, dù cổ phiếu năng lượng có thể hưởng lợi.','Lạm phát chi phí có thể đẩy giá xây dựng lên nhưng làm giảm sức mua nhà.'],
['aba0','..aa','Hạn mức tài trợ thương mại và vốn ngoại có thể bị thu hẹp.','Khó tiếp cận vốn quốc tế có thể làm giảm khả năng tài trợ của chủ đầu tư.'],
['0010','....','Nhà cung cấp hạ tầng điện và dịch vụ số có thể có thêm đơn hàng.',''],
['0000','..00','Dịch chuyển đơn hàng và chi phí tuân thủ xuất xứ có thể tác động ngược chiều.','Việc làm tại khu công nghiệp và nhu cầu nhà ở có thể khác biệt theo địa bàn.']]
assets.push('VN-Index','BĐS VN')
longA.push('VN-Index','Căn hộ thứ cấp · Hà Nội')
vnPairs.forEach(([x,y,m,n],i)=>{rows[i].codes.push(x,y);mechanisms[i].push(m,n)})
const domestic=[
['NHNN','Hạ lãi suất','1221','..11','NHNN giảm lãi suất tái cấp vốn so với mức trước đó.','Chi phí vốn có thể giảm, hỗ trợ định giá nếu lãi vay thực tế hạ theo.','Khoản trả nợ hàng tháng có thể nhẹ hơn nếu ngân hàng giảm lãi suất vay mua nhà.','Lãi điều hành và lãi vay thực trả có thể đi khác hướng.','Nhóm theo chu kỳ điều chỉnh. Ghép các kỳ có điều kiện tín dụng và tỷ giá tương tự.'],
['Vay mua nhà','Chi phí vay giảm','0010','..12','Lãi suất vay mua nhà sau thời gian ưu đãi giảm so với quý trước trong cùng nhóm ngân hàng.','Giao dịch nhà ở có thể hỗ trợ doanh thu doanh nghiệp bất động sản. Biên lãi ngân hàng có thể chịu áp lực.','Khả năng chi trả có thể cải thiện, nhất là với người mua dùng đòn bẩy.','Giá đã quá cao so với thu nhập hoặc ngân hàng siết yêu cầu tài sản bảo đảm.','So sánh cùng kỳ hạn, tỷ lệ cho vay và nhóm khách hàng. Loại lãi ưu đãi ngắn hạn.'],
['Tín dụng VN','Doanh nghiệp vay dễ hơn','1121','..01','Điều kiện cho vay doanh nghiệp được nới và giải ngân mới tăng so với cùng kỳ.','Vốn lưu động có thể giúp mở rộng sản xuất và cải thiện lợi nhuận.','Cầu nhà ở có thể hưởng lợi gián tiếp qua việc làm và thu nhập.','Tăng dư nợ có thể phản ánh đảo nợ hoặc tập trung vào một số ít ngành.','Tách tín dụng mới và cơ cấu nợ. Đối chiếu tỷ lệ nợ quá hạn.'],
['USD/VND','VND mất giá','aaa0','..00','Tỷ giá USD/VND tăng ít nhất 3% trong 90 ngày theo một chuỗi tỷ giá nhất quán.','Chi phí nhập khẩu và nợ USD tăng có thể bất lợi cho doanh nghiệp, trong khi nhà xuất khẩu có thể được lợi.','Nhu cầu tài sản giữ giá và áp lực lãi suất có thể ngược chiều.','Phòng hộ tỷ giá và nguồn thu USD tự nhiên có thể giảm tác động.','Chốt nguồn tỷ giá và thời điểm vượt ngưỡng lần đầu. Không đếm mỗi ngày sau đó là một cú sốc mới.'],
['Lạm phát VN','CPI lõi tăng tốc','0aa0','..00','Lạm phát cơ bản so cùng kỳ tăng liên tiếp qua ba lần công bố tháng.','Chi phí vốn và chi phí đầu vào có thể tăng khi kỳ vọng chính sách thay đổi.','Giá thay thế có thể tăng nhưng khả năng vay mua giảm.','Giá danh nghĩa và giá sau điều chỉnh lạm phát có thể đi ngược hướng.','Tách biến động do nền so sánh. Dùng thời điểm công bố thực tế.'],
['Đầu tư công','Giải ngân tăng','0111','..01','Tốc độ giải ngân thực tế tăng so với cùng kỳ tại địa bàn nghiên cứu.','Doanh nghiệp xây dựng, vật liệu và logistics có thể nhận thêm đơn hàng.','Khả năng kết nối tốt hơn có thể làm tăng giá trị sử dụng tại khu vực hưởng lợi.','Giá có thể đã tăng từ lúc công bố quy hoạch hoặc hạ tầng không phục vụ khu vực khảo sát.','Đối chiếu địa bàn có dự án tương tự nhưng chưa giải ngân. Xem riêng ngày hoàn thành.'],
['Pháp lý dự án','Tăng nguồn cung','0110','..0a','Nhiều dự án được tháo gỡ pháp lý và số căn đủ điều kiện bán tăng so với cùng kỳ.','Doanh nghiệp có thể mở bán và cải thiện dòng tiền trước khi ghi nhận lợi nhuận.','Căn hộ mới có thể cạnh tranh với căn hộ thứ cấp và giảm áp lực khan hiếm.','Nguồn cung mới có thể lệch phân khúc hoặc chỉ tăng trên giấy.','Ghép theo vị trí, phân khúc và chất lượng. Kiểm tra số căn thực mở bán, lượng hấp thụ và bàn giao.'],
['Kinh tế VN','Thu nhập thực tăng','0111','..11','Thu nhập thực của người lao động tăng hai quý liên tiếp so với cùng kỳ.','Sức mua tốt hơn có thể hỗ trợ lợi nhuận các doanh nghiệp tiêu dùng.','Tích lũy tiền trả trước và sức trả nợ có thể cải thiện.','Thu nhập của người có nhu cầu mua nhà có thể tăng chậm hơn thu nhập bình quân.','So sánh với khả năng chi trả tại địa phương. Loại thay đổi do cơ cấu mẫu lao động.'],
['Xuất khẩu VN','Đơn hàng phục hồi','0111','..01','Xuất khẩu hàng hóa ngoài nhóm có yếu tố đột biến tăng ba tháng liên tiếp so với cùng kỳ.','Doanh nghiệp sản xuất và logistics có thể tăng doanh thu.','Việc làm tại vùng sản xuất có thể hỗ trợ nhu cầu nhà ở với độ trễ.','Tăng kim ngạch chưa chắc làm tăng giá trị gia tăng trong nước.','Dùng số thương mại theo kỳ công bố. Kiểm tra giá, lượng và tỷ lệ đầu vào nhập khẩu.']]
domestic.forEach(([title,sub,x,y,event,m,n,counter,study])=>{rows.push({title,sub,event,counter,study,id:-1,codes:[...Array(8).fill('....'),x,y]});mechanisms.push([...Array(8).fill(''),m,n])})
let scope='all',loc=0,market='vn',mask=[],softIndex=0
const places=['Hà Nội','TP.HCM'],softActors=['Mỹ','Trung Quốc','EU','Nhật Bản','Việt Nam','Tổ chức khác']
let views=[]
try{mask=JSON.parse(localStorage.getItem('tun2aV4hide')||'[]');views=JSON.parse(localStorage.getItem('tun2aV4soft')||'[]')}catch{}
const indices=()=>rows.map((r,i)=>i).filter(i=>market==='world'?i<10:(scope==='all'||(scope==='vn'?i>=10:i<10)))
const visibleRows=()=>indices().filter(i=>!mask.includes(i))
const assetName=j=>longA[j],horizon=(j,t)=>j===9?['1 tuần','1 tháng','1 quý','4 quý'][t]:hz[t]
const isShort=(j,t)=>j===9&&t<2
function place(n){loc=n;longA[9]='Căn hộ thứ cấp · '+places[n];render()}
function fixRow(){if(!visibleRows().includes(ri))ri=visibleRows()[0]??indices()[0]}
function territory(v){market=v;scope='all';group=v==='vn'?2:0;ci=v==='vn'?8:0;ri=v==='vn'?10:0;fixRow();render()}
function setScope(v){scope=v;fixRow();render()}
function selector(id,label,options,selected,action){return `<label class="sel" for="${id}">${label}<select id="${id}" onchange="${action}">${options.map(([k,v])=>`<option value="${k}" ${String(k)===String(selected)?'selected':''}>${safe(v)}</option>`).join('')}</select></label>`}
function locationPick(){return selector('address','Thị trường căn hộ',places.map((n,i)=>[i,n]),loc,'place(+this.value)')}
const guide=()=>`<div class="guide mt"><section class="surface"><h3>Quyền lực mềm</h3><p class="intro">Ghi nhận sức hút, niềm tin và sự tự nguyện làm theo. Lưu cả phản chứng và bối cảnh.</p><button class="link" onclick="channel=2;go(6)">Mở hồ sơ định tính</button></section><section class="surface"><h3>Bayes theo từng tài sản</h3><p class="intro">Chọn yếu tố, tài sản và kỳ hạn rồi nhập số trường hợp đã quan sát. Không suy xác suất từ màu ô.</p><button class="link" onclick="go(1)">Mở bảng tính</button></section></div>`
function factorDialog(){let opts=indices();$('inside').innerHTML=`<h2>Chọn yếu tố theo dõi</h2><p class="intro">Các giả định do người dùng chọn. Chưa có luồng tin tự động. Bỏ chọn chỉ ẩn dòng trên thiết bị này.</p><div class="factorChecks">${opts.map(i=>`<label><input type="checkbox" name="vis" value="${i}" ${mask.includes(i)?'':'checked'}>${rows[i].title} · ${rows[i].sub}</label>`).join('')}</div><div class="actions mt">${button('Hiện tất cả','showEverything()')+button('Áp dụng','applyMask()','','green')}</div>`;$('sheet').showModal();$('sheet').scrollTop=0}
function showEverything(){document.querySelectorAll('[name=vis]').forEach(q=>q.checked=true)}
function applyMask(){let skip=Array.from(document.querySelectorAll('[name=vis]')).filter(q=>!q.checked).map(q=>+q.value);mask=mask.filter(i=>!indices().includes(i)).concat(skip);try{localStorage.setItem('tun2aV4hide',JSON.stringify(mask))}catch{message('Chỉ áp dụng trong phiên này')}$('sheet').close();fixRow();render()}
function heat(){
const local=market==='vn',cols=local?[8,9]:[0,1,2,3,4,5,6,7],list=visibleRows().sort((i,j)=>Number(j>=10)-Number(i>=10))
return `<div class="between title"><div><h1>Ma trận tác động lên giá</h1><p>Chọn từng ô để xem cơ chế, phản chứng và cách kiểm định.</p></div><div class="switch">${ranges()}</div></div>
<div class="marketline"><div class="switch market"><button class="${local?'chosen':''}" onclick="territory('vn')">Việt Nam</button><button class="${local?'':'chosen'}" onclick="territory('world')">Quốc tế</button></div>${local?locationPick():''}<button class="btn" onclick="factorDialog()">${icon('grid',17)}Chọn yếu tố · ${list.length}/${indices().length}</button></div>
<div class="matrixLayout"><section class="surface">${local?`<div class="switch vnScope">${[['all','Tất cả'],['vn','Trong nước'],['world','Thế giới']].map(([key,label])=>`<button onclick="setScope('${key}')" class="${scope===key?'chosen':''}">${label}</button>`).join('')}</div>`:`<div class="mobileOnly switch">${['Vàng · BTC · S&P · USD','Dầu · TP Mỹ · Đồng · NDX'].map((s,g)=>`<button class="${group===g?'chosen':''}" onclick="flip(${g})">${s}</button>`).join('')}</div>`}
<div class="keyline">${['1','2','a','b','0','.'].map(v=>`<span class="keyitem"><b class="mini ${signs[v][2]}">${signs[v][0]}</b>${signs[v][1]}</span>`).join('')}</div>
${local?`<p class="vnhint">${h<2?'Giá căn hộ chỉ đánh giá theo quý. Kỳ này chưa đủ độ phân giải.':'Căn hộ thứ cấp · '+places[loc]+' · '+horizon(9,h)+'.'} Màu thể hiện giả thuyết.</p>`:''}
<div class="matrix ${local?'localGrid':''}"><div class="factor micro">Yếu tố / Giá</div>${cols.map(j=>`<button class="hcell ${j===ci?'is':''} ${(j>>2)!==group?'omit':''}" title="${longA[j]}" onclick="cell(${ri},${j})" ${list.length?'':'disabled'}>${assets[j]}</button>`).join('')}
${list.map((i,ix)=>{let r=rows[i];return `${local&&(ix===0||i<10&&list[ix-1]>=10)?`<div class="sect">${i>=10?'Việt Nam':'Tác động từ thế giới'}</div>`:''}<button class="factor ${i===ri?'is':''}" onclick="cell(${i},${ci})">${r.title}<span>${r.sub}</span></button>${cols.map(j=>{let [v,txt,cl]=at(i,j);return `<button class="tile ${cl} ${i===ri&&ci===j?'is':''} ${(j>>2)!==group?'omit':''}" aria-label="${r.title}, ${longA[j]}, ${txt}" onclick="cell(${i},${j})">${v}</button>`}).join('')}`}).join('')}</div>
${list.length?'':'<p class="empty">Không còn dòng nào trong bộ lọc. Mở “Chọn yếu tố” để hiện lại.</p>'}
<p class="caption">Hai dấu chỉ ảnh hưởng giả định mạnh hơn. Không cộng các ô vì các yếu tố có thể cùng phản ánh một cú sốc. ${local?'Giả thuyết chung cho hai thành phố, chưa hiệu chỉnh theo địa bàn.':'TP Mỹ là giá trái phiếu 10 năm. NDX là Nasdaq-100.'}</p></section>
<aside class="surface desktopDetail detailBox">${list.length?explainCell():'Chọn yếu tố để xem hồ sơ.'}</aside></div>${guide()}`}
function horizonRule(j,t){return j===9?(t<2?'Không ước lượng biến động theo tuần hoặc tháng từ dữ liệu quý.':'Đo từ cuối quý ghi nhận sự kiện đến cuối kỳ sau '+horizon(j,t)+'. Dùng giá giao dịch danh nghĩa theo m² của nhóm căn hộ tương đồng, giữ cố định vị trí, diện tích, chất lượng và tuổi nhà. Không trộn giá rao bán với giao dịch.'):('Đo từ mức đóng cửa đầu tiên sau mốc thông tin công khai đến mức đóng cửa đầu tiên tại hoặc sau ngày thứ '+days[t]+'. Dùng cùng nguồn và quy ước giá ở cả hai đầu kỳ.')}
function assetRule(j){return ['Vàng giao ngay, USD/oz.','BTC/USD, chốt ngày theo UTC.','Chỉ số giá S&P 500, không gồm cổ tức.','Dùng cùng một chuỗi chỉ số DXY.','Dầu Brent giao ngay, USD/thùng.','Dùng chỉ số giá trái phiếu Mỹ kỳ hạn 10 năm, không dùng trực tiếp lợi suất.','Giá đồng giao ngay theo USD/tấn.','Chỉ số giá Nasdaq-100.','Chỉ số giá VN-Index theo điểm, không gồm cổ tức.','Căn hộ thứ cấp tại '+places[loc]+', giá VND/m². Tách từng địa bàn và phân khúc.'][j]}
function explainCell(){let r=rows[ri],[v,txt,cl]=at(ri,ci),a=assetName(ci),short=isShort(ci,h),reason=short?'Giá giao dịch căn hộ trong thiết kế này đo theo quý. Chọn 3 tháng hoặc 1 năm.':v==='?'?'Chưa đủ cơ sở để chọn hướng trong kỳ hạn này.':mechanisms[ri][ci];return `<div class="caps">${r.title} · ${horizon(ci,h)}</div><h2>${a}</h2><div class="result"><span class="mini ${cl}">${v}</span>${short?'Không đo ở kỳ này':txt}</div><div class="minihorizons">${hz.map((n,t)=>`<button onclick="timePick(${t})">${horizon(ci,t)}<span class="tile ${at(ri,ci,t)[2]} ${t===h?'is':''}">${at(ri,ci,t)[0]}</span></button>`).join('')}</div>
${pair('Giả định',r.event)}${pair('Kênh tác động',reason)}${pair('Điều có thể làm sai nhận định',r.counter)}
<div class="actions">${short?button('Đổi sang 1 quý','timePick(2)','','green'):button('Bayes cho ô này','jump(1)','case','green')}${r.id>=0?button('Hồ sơ liên quan','jump(4,'+r.id+')','read'):''}${short?'':button('Soạn câu hỏi AI','promptForCell()','chat')}</div>
<details><summary>Thiết kế mẫu và phản biện</summary><p>${r.study}</p><p>${assetRule(ci)} ${horizonRule(ci,h)}</p><p>Chỉ dùng dữ kiện có sẵn khi phát tín hiệu. Tách các biến động cùng chu kỳ khỏi những quan sát độc lập.</p></details>`}

const multiKey=()=>[ri,ci,h,ci===9?loc:''].join('/'),countsByKey=new Map()
function fromBayes(j,i,t){ci=j;market=j>=8?'vn':'world';ri=ci<8&&i>=10?0:i;group=j>>2;h=t;scope='all';if(mask.includes(ri))mask=mask.filter(k=>k!==ri);render()}
function sampleRow(){return countsByKey.get(multiKey())||{counts:['','','',''],origin:'blank'}}
function clearInput(){countsByKey.delete(multiKey());render()}
function example(){countsByKey.set(multiKey(),{counts:[28,18,12,42],origin:'demo'});render()}
function modify(k,v){let e=sampleRow();e.counts[k]=v;e.origin=e.origin==='demo'||e.origin==='modified'?'modified':'manual';countsByKey.set(multiKey(),e);drawIndividual()}
function compute(c){
 if(c.some(x=>String(x).trim()===''))return {error:'Chưa có đủ số đếm. Chưa thể ước lượng xác suất.'}
 const vals=c.map(Number)
 if(vals.some(n=>!Number.isSafeInteger(n)||n<0||n>100000000))return {error:'Nhập số nguyên từ 0 đến 100 triệu. Số 0 khác dữ liệu còn thiếu.'}
 let [a,b,d,e]=vals,n=a+b+d+e,s=a+b
 if(!n||!s||s===n)return {error:'Cần cả trường hợp có và không có tín hiệu để so sánh.'}
 let p=(a+d)/n,r=a/s,control=d/(d+e),x=1.96,D=1+x*x/s,C=(r+x*x/(2*s))/D,W=x*Math.sqrt(r*(1-r)/s+x*x/(4*s*s))/D
 return {n,s,p,r,control,up:a,lo:Math.max(0,C-W),hi:Math.min(1,C+W)}
}
function individual(){
let e=sampleRow(),short=isShort(ci,h)
return `<div class="title"><h1>Bayes theo tài sản</h1><p>Chọn cùng một tập quan sát để so sánh xác suất trước và sau khi biết tín hiệu.</p></div>
<div class="cols"><section class="card"><div class="selectors">${selector('ba','Tài sản',longA.map((a,j)=>[j,j===9?'BĐS Việt Nam':a]),ci,'fromBayes(+this.value,ri,h)') }${selector('bh','Kỳ hạn',hz.map((_,t)=>[t,horizon(ci,t)]),h,'fromBayes(ci,ri,+this.value)') }${ci===9?locationPick():''}</div>
<div class="mt">${selector('be','Tín hiệu cần kiểm tra',rows.map((r,i)=>[i,r.title+' · '+r.sub]).filter(([i])=>ci>=8||i<10),ri,'fromBayes(ci,+this.value,h)')}</div>
<div class="note">${pair('Nếu có tín hiệu này…',rows[ri].event)}<div class="mt">${pair('Cách đo kết quả',assetRule(ci)+' '+horizonRule(ci,h))}</div></div>
${short?`<div class="mt">${button('Chuyển sang 1 quý','fromBayes(ci,ri,2)','','green')}</div>`:`<h3 class="mt">Giá tăng sau ${horizon(ci,h)}?</h3>
<p class="hint">Nhập số trường hợp, không nhập phần trăm. Chỉ tính các kỳ có đủ dữ liệu giá đầu kỳ và cuối kỳ.</p>
<table class="tableN counts"><thead><tr><th>Tín hiệu</th><th>Giá tăng</th><th>Không tăng</th></tr></thead><tbody>${['Có','Không'].map((t,j)=>`<tr><td>${t}</td>${[0,1].map(k=>`<td><input type="number" inputmode="numeric" min="0" step="1" placeholder="—" aria-label="${t} tín hiệu · ${k?'không tăng':'tăng'}" value="${e.counts[2*j+k]}" oninput="modify(${2*j+k},this.value)"></td>`).join('')}</tr>`).join('')}</tbody></table>
<div id="summary" aria-live="polite"></div>
<div class="actions mt">${button('Dùng 100 ca giả lập','example()','','green')+button('Xóa số đã nhập','clearInput()')}</div>
<p class="hint">Ví dụ dùng lại đúng 28, 18, 12, 42 ở mọi tài sản để dạy phép tính. Không phải quan sát thực. Số tự nhập được giữ riêng cho từng ô đến khi tải lại trang.</p>`}</section>
<div class="stack"><section class="card"><h2>100 trường hợp ở đâu ra?</h2><p class="intro">Người thiết kế tự chọn một tổng tròn để giải thích Bayes. Không có 100 kỳ họp Fed hay 100 giao dịch nhà phía sau ví dụ này.</p><ol><li>Giả sử 40 lần giá tăng, 60 lần còn lại giá đi ngang hoặc giảm.</li><li>Đặt giả định rằng tín hiệu xuất hiện ở 70% nhóm tăng và 30% nhóm không tăng.</li><li>Như vậy có 28 và 18 lần có tín hiệu. Tỷ lệ tăng khi có tín hiệu bằng 28 / (28 + 18), tức 60,87%.</li></ol><button class="link" onclick="go(8)">Thử thay đổi giả định với vàng</button></section>
<section class="card"><h2>Tiêu chuẩn cho dữ liệu thực</h2><p class="intro">${rows[ri].study}</p><p>Chọn trước các kỳ đủ điều kiện, gồm cả kỳ không có tín hiệu. Chốt định nghĩa “không tăng” là lợi suất ≤ 0. Mỗi sự kiện chỉ dùng một lần. Tách kết quả chưa đến hạn, mẫu trùng kỳ và chu kỳ dùng để kiểm định.</p><p class="hint">Chưa có nguồn tự động. Phần mềm không kiểm tra nguồn gốc số anh nhập. Tỷ lệ quan sát có điều kiện không chứng minh nhân quả.</p>
<div class="mt">${short?'':button('Soạn câu hỏi cho AI','promptForCell()','chat')}</div></section></div></div>`}
const pct=v=>nf(100*v)+'%'
function drawIndividual(){if(isShort(ci,h))return;let e=sampleRow(),v=compute(e.counts),lab={blank:'Chưa nhập dữ liệu',demo:'Giả lập · Không dùng dự báo',modified:'Đã sửa ví dụ giả lập',manual:'Tự nhập · Chưa kiểm chứng'}[e.origin];
$('summary').innerHTML=`<div class="demoBanner">${lab}</div>`+(v.error?`<p class="intro">${v.error}</p>`:`<div class="bayes"><div class="num">Tất cả · ${v.n} kỳ<strong>${pct(v.p)}</strong></div><div class="num">Có tín hiệu · ${v.s} kỳ<strong>${pct(v.r)}</strong></div></div><div class="note"><h3>${v.up} / ${v.s} trường hợp tăng</h3><p>Nhóm không có tín hiệu tăng trong ${pct(v.control)} số kỳ. So với toàn bộ mẫu, nhóm có tín hiệu chênh ${nf(100*(v.r-v.p))} điểm phần trăm.</p></div><p class="hint">Khoảng Wilson 95% của nhóm có tín hiệu, nếu quan sát độc lập, là ${pct(v.lo)} đến ${pct(v.hi)}. Chu kỳ chồng lấn có thể khiến khoảng này quá hẹp.</p>`)}
const softThemes=[
['Sức hút giáo dục và đổi mới của Mỹ','Sinh viên và nhà sáng lập có tự nguyện chọn hệ sinh thái Mỹ dù có các phương án khác?','Học bổng, chênh lệch lương và quy định visa có thể giải thích lựa chọn.'],
['Mức độ chấp nhận công nghệ Trung Quốc','Đối tác có tự chọn tiêu chuẩn và tiếp tục hợp tác sau giai đoạn ưu đãi?','Kiểm tra trợ cấp, tài trợ đi kèm và chi phí đổi nhà cung cấp.'],
['Uy tín tiêu chuẩn của EU','Đối tác ngoài EU có tự áp dụng tiêu chuẩn ngay cả khi không xuất khẩu vào EU?','Tuân thủ để được tiếp cận thị trường có thể xuất phát từ nghĩa vụ pháp lý.'],
['Sức hút văn hóa và thương hiệu Nhật','Thiện cảm với văn hóa có đi cùng lựa chọn dịch vụ của doanh nghiệp Nhật?','Tách ảnh hưởng của tỷ giá, giá bán và mạng lưới phân phối.'],
['Sức hút của Việt Nam với nhân tài và doanh nghiệp','Đối tác có tự nguyện quay lại hợp tác sau khi ưu đãi kết thúc?','So sánh chi phí lao động, ưu đãi thuế, hạ tầng và xu hướng chuyển dịch chuỗi cung ứng.'],
['Uy tín của một tổ chức','Ai đã tự nguyện thay đổi hành vi vì niềm tin hoặc sức hút của tổ chức?','Kiểm tra hợp đồng độc quyền, lợi ích tài chính và sức ép pháp lý.']]
function soft(){let t=softThemes[softIndex]
return `<div class="cols"><section class="card">${selector('actor','Chủ thể',softActors.map((v,i)=>[i,v]),softIndex,'softIndex=+this.value;render()')}<div class="mt caps">GỢI Ý NGHIÊN CỨU · CHƯA PHẢI KẾT LUẬN</div><h2>${t[0]}</h2><div class="mt">${pair('Dấu hiệu cần tìm',t[1])}${pair('Giải thích cạnh tranh',t[2])}</div>
<div class="note">${pair('Vai trò của AI','So sánh tài liệu gốc, khảo sát độc lập và hành vi thực tế theo nhóm đối tượng. Ghi cả bằng chứng thuận, nghịch và điều chưa rõ. Chỉ liên hệ đến giá khi có kênh truyền dẫn kiểm chứng được.')}</div>
<button class="link mt" onclick="softPrompt()">Soạn phiếu phản biện cho AI</button></section>
<section class="card"><h2>Nhật ký quyền lực mềm</h2><p class="intro">Tách cảm nhận khỏi bằng chứng kiểm chứng được. Mỗi lần ghi tạo một mốc mới trên thiết bị này.</p>
${selector('sense','Cảm nhận hiện tại',['Chưa rõ','Tăng sức hút','Ít thay đổi','Giảm sức hút','Phân hóa theo nhóm'].map(a=>[a,a]),'Chưa rõ','')}
<label class="sel mt">Quan sát, nguồn và nhóm đối tượng<textarea id="proof" maxlength="1400" placeholder="Địa bàn, mốc thời gian, ai làm gì, bằng chứng nào?"></textarea></label>
<label class="sel">Phản chứng hoặc điều chưa rõ<textarea id="counter" maxlength="1000" placeholder="Có phải do giá rẻ, ràng buộc hay quy định?"></textarea></label>
${button('Lưu mốc đánh giá','saveSoft()','save','green wide')}${views.filter(v=>v.actor===softIndex).map(v=>`<article class="divider"><h3>${safe(v.sense)}</h3><small>${safe(v.at)}</small><p class="record">${safe(v.proof)}</p><p class="record">Phản biện · ${safe(v.counter)}</p></article>`).join('')}</section></div>`}
function saveSoft(){let p=$('proof').value.trim(),c=$('counter').value.trim();if(!p||!c)return message('Ghi quan sát và điều còn nghi ngờ');views.unshift({actor:softIndex,at:new Date().toLocaleString('vi-VN'),proof:p,counter:c,sense:$('sense').value});try{localStorage.setItem('tun2aV4soft',JSON.stringify(views));message('Đã lưu trên thiết bị này')}catch{message('Chỉ lưu trong phiên này')}render()}
function softPrompt(){let t=softThemes[softIndex];$('inside').innerHTML=`<h2>Phiếu nghiên cứu quyền lực mềm</h2><textarea id="query" rows="11">${safe([t[0],t[1],t[2],'Chọn đối tượng tiếp nhận, địa bàn và hai mốc so sánh. Kiểm tra hành vi tự nguyện, khảo sát độc lập, nguồn gốc và các ý kiến trái chiều. Tách hiệu ứng của tiền, cưỡng chế và rào cản chuyển đổi. Chỉ rõ mắt xích nào có thể liên quan tới tài sản và cách bác bỏ. Không chấm điểm, không tự gán xác suất.'].join('\n'))}</textarea>${button('Sao chép câu hỏi','copyStudy()','copy','wide green')}`;$('sheet').showModal();$('sheet').scrollTop=0}
function influence(){return `<div class="title"><h1>Sức ảnh hưởng</h1><p>Phân biệt sức hút tự nguyện, vị thế tiền tệ và năng lực sản xuất.</p></div><div class="switch vnScope">${['Ngoại hối','Chế tạo','Quyền lực mềm'].map((t,i)=>`<button class="${channel===i?'chosen':''}" onclick="channel=${i};render()">${t}</button>`).join('')}</div>`+(channel===2?soft():power())}
ri=10;ci=8;group=2;page=5;fixRow();render()

