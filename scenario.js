
const btc=[["2017-03-31",1088.99,25],["2017-06-30",2455.19,25],["2017-09-30",4339,0],["2017-12-31",13863.13,25],["2018-03-31",6928.5,25],["2018-06-30",6383.19,25],["2018-09-30",6605,25],["2018-12-31",3691.86,25],["2019-03-31",4094.99,0],["2019-06-30",10778.74,0],["2019-09-30",8305.14,-50],["2019-12-31",7158.01,-25],["2020-03-31",6434.73,-150],["2020-06-30",9129.47,0],["2020-09-30",10783.24,0],["2020-12-31",29026.97,0],["2021-03-31",58837.71,0],["2021-06-30",34995.83,0],["2021-09-30",43834.03,0],["2021-12-31",46244.63,0],["2022-03-31",45475.83,25],["2022-06-30",19837.58,125],["2022-09-30",19415.8,150],["2022-12-31",16531,125],["2023-03-31",28492.72,50],["2023-06-30",30475.82,25],["2023-09-30",26959.4,25],["2023-12-31",42300.78,0],["2024-03-31",71213.11,0],["2024-06-30",62678.1,0],["2024-09-30",60790,-50],["2024-12-31",94383.59,-50],["2025-03-31",85170.37,0],["2025-06-30",105711.78,0],["2025-09-30",118659.97,-25],["2025-12-31",87696,-50]]
const fedChoices=['Tăng lãi','Tăng trở lại','Hạ lãi','Giữ nguyên']
const casesVN=fedChoices
const realEstate=['Tăng','Tăng trở lại','Giảm','Đi ngang']
const assets6=[3,4,0,1,2,5,6,7,8,9], slugs=['vnindex','nha-o','vang','btc','sp500','dxy','brent','trai-phieu','dong','nasdaq']
const scriptPath=['ma-tran','anh-huong','buoc-ngoat','kich-ban']
let asset=3
const hasSeries=()=>asset===3||asset===4
const series=()=>asset===3?btc:qs
const horizonWords=()=>asset===0?'90 ngày':asset===1?({1:'1 năm',2:'3 năm',4:'5 năm'})[len]:({1:'1 quý',2:'2 quý',4:'1 năm'})[len]
const scenarioName=()=>asset===1?'lãi vay mua nhà '+realEstate[ev].toLowerCase():(asset===0?'NHNN ':'Fed ')+fedChoices[ev].toLowerCase()
function syncRoute(){
 const hash=scriptPath[page]+(page===0&&group===1?'/toan-cau':page===3?'/'+slugs[asset]+'/'+ev+'/'+len:'')
 if(location.hash!=='#'+hash)try{history.replaceState(null,'','#'+hash)}catch{}
}
function start6(){
 const [route,a,e,h]=location.hash.slice(1).split('/')
 page=Math.max(0,scriptPath.indexOf(route))
 if(page===0&&route==='ma-tran')group=a==='toan-cau'?1:0
 if(page===3){
 asset=slugs.includes(a)?slugs.indexOf(a):3
 ev=[0,2,3].includes(+e)||(+e===1&&hasSeries())?+e:asset<=1?2:0
 len=[1,2,4].includes(+h)&&asset!==0?+h:1
 }
 render()
}
window.addEventListener('hashchange',start6)
function scenarioFor(j,e){
 asset=j;ev=e==null?(asset<2?2:0):e;len=1;go(3)
}
function adjust(node,field,value){
 const top=node.getBoundingClientRect().top,oldIsHouse=asset===1
 if(field==='asset'){
 asset=value
 if(asset<2||!hasSeries()&&ev===1)ev=2
 if(asset<2||oldIsHouse)len=1
 }else if(field==='event'){ev=value}else len=value
 render();syncRoute()
 const next=$('pick-'+field+'-'+value)||$('moreAssets')
 if(next){next.focus({preventScroll:true});window.scrollBy(0,next.getBoundingClientRect().top-top)}
}
function pick(f,k,label,selected){
 return `<button id="pick-${f}-${k}" class="choice" aria-pressed="${selected===k}" onclick="adjust(this,'${f}',${k})">${f==='asset'?assetGlyph(k):''}${label}</button>`
}
function scenario(){
 const more=assets6.slice(4),isMore=more.includes(asset)
 const label=asset===1?'Nếu lãi vay mua nhà…':asset===0?'Nếu NHNN thay đổi lãi suất tái cấp vốn…':'Nếu Fed thay đổi lãi suất trong một quý…'
 const opts=asset===1?realEstate:asset===0?casesVN:fedChoices
 return `<div class="case6"><div class="between caseTitle"><h1>Thử kịch bản</h1><button onclick="scenarioFor(3,0)" class="jump">Về ví dụ BTC</button></div>
 <div id="marketStrip" class="observations"></div>
 <div class="caseGrid"><div class="control6">
 <fieldset><legend><b>1</b> Anh muốn xem tài sản nào?</legend>
 <div class="picks asset6">${assets6.slice(0,4).map(j=>pick('asset',j,names[j],asset)).join('')}
 <select id="moreAssets" aria-label="Chọn tài sản khác" class="${isMore?'chosen':''}" onchange="adjust(this,'asset',+this.value)"><option disabled ${isMore?'':'selected'}>Khác</option>${more.map(j=>`<option value="${j}" ${asset===j?'selected':''}>${long[j]}</option>`).join('')}</select></div></fieldset>
 <fieldset><legend><b>2</b> ${label}</legend><div class="picks">${[0,3,2].map(n=>pick('event',n,opts[n],ev===1?0:ev)).join('')}</div>
 ${hasSeries()&&(ev===0||ev===1)?`<button role="switch" aria-checked="${ev===1}" id="pick-event-1" class="firstOnly" onclick="adjust(this,'event',${ev===1?0:1})"><i></i>Chỉ xem lần tăng sau ít nhất một quý không tăng</button>`:''}</fieldset>
 <fieldset><legend><b>3</b> Xem kết quả sau bao lâu?</legend>${asset===0?'<div class="fixed90">90 ngày <small>Chỉ có dữ liệu cho mốc này.</small></div>':`<div class="picks">${[1,2,4].map((h,i)=>pick('len',h,(asset===1?['1 năm','3 năm','5 năm']:['1 quý','2 quý','1 năm'])[i],len)).join('')}</div>`}</fieldset>
 </div><div class="answer6" aria-live="polite">${hasSeries()?quantitative():qualitative()}</div></div>
 ${hasSeries()?compare6():''}
 <details class="how6"><summary>Cách đọc kết quả</summary><p>Chọn một tình huống để thử. Mỗi lần đổi lựa chọn, kết quả tự thay đổi. Số liệu mô tả những lần đã xảy ra trong mẫu. Chúng không cho biết khả năng tình huống sắp xảy ra.</p><p>Khi thiếu dữ liệu phù hợp, chỉ có câu hỏi cần kiểm tra. Mở Ma trận để đối chiếu với dữ kiện đã ghi nhận.</p></details></div>`
}
const qLabel=d=>'Q'+Math.ceil(+d.slice(5,7)/3)+'/'+d.slice(0,4)
const viDate=d=>d.split('-').reverse().join('/')
function quantitative(){
 const name=names[asset],{w,N,A,B,C,post}=study(series(),ev,len)
 const hits=w.filter(m=>m.hit),worst=hits.reduce((a,b)=>a.r<b.r?a:b),best=hits.reduce((a,b)=>a.r>b.r?a:b)
 const label=ev===1?'quý Fed tăng trở lại sau ít nhất một quý không tăng':'quý Fed '+fedChoices[ev].toLowerCase()
 const delta=100*(C/B-A/N),below=delta<0
 const textSmall=B<=6?'Chỉ có '+B+' lần quan sát. Chưa đủ để suy ra xác suất cho lần tới.'+(len>1?' Các khoảng đo có thể chồng lấn.':''):'Nhiều quý thuộc cùng một chu kỳ lãi suất.'+(len>1?' Các khoảng đo còn chồng lấn.':'')+' Đây là thống kê quá khứ.'
 return `<div class="result6"><div class="ey">LỊCH SỬ Q1/2017–${qLabel(series().at(-1)[0])} · ${name}</div>
 <h2>Sau ${label}, ${name} có tăng trong ${horizonWords()} tiếp theo?</h2>
 <div class="score6"><strong>${C}<span>/${B}</span></strong><div><b>lần tăng giá</b><small>${B-C} lần không tăng</small></div>${B>6?`<div class="freq6">${freq(C,B)}</div>`:''}</div>
 <div class="dots6" aria-label="${C} lần tăng, ${B-C} lần không tăng">${hits.map(x=>`<i class="${x.up?'yes':'no'}" title="${qLabel(x.d)} · ${pct(x.r*100)}">${x.up?'↑':'↓'}</i>`).join('')}</div>
 <div class="baseline6">Nếu xét tất cả các quý đủ dữ liệu, ${name} tăng <b>${A}/${N} lần</b> (${freq(A,N)}). ${B>6?'Trong kịch bản đã chọn, tỷ lệ tăng '+(below?'thấp':'cao')+' hơn '+num(Math.abs(delta),1)+' điểm phần trăm.':''}</div>
 <div class="caution6">${textSmall}</div></div>
 <div class="guard6"><h3>${icon('check',19)}Điều dễ bỏ sót</h3><p>${ev===1?'Một quý tạm dừng có thể chỉ là quãng nghỉ giữa hai lần tăng. Chưa thể kết luận đây là một chu kỳ mới.':asset===3?['Hai lần Fed tăng lãi có thể đi kèm dòng tiền vào BTC rất khác nhau. Cần kiểm tra thanh khoản USD và đòn bẩy.','','Fed có thể hạ lãi vì kinh tế yếu. Cần xem dòng tiền có quay lại BTC hay vẫn tìm nơi trú ẩn.','Giữ nguyên lãi suất chưa nói lên thanh khoản USD đang tăng hay giảm. Kiểm tra thêm dòng vốn và chi phí vay.'][ev]:['Tăng lãi có thể đi kèm lợi nhuận doanh nghiệp tăng. Kiểm tra triển vọng lợi nhuận và mức định giá.','','Hạ lãi có thể đi kèm suy giảm lợi nhuận. Kiểm tra lý do Fed hạ lãi trước khi suy luận.','Khi lãi suất đứng yên, biến động lợi nhuận và định giá vẫn có thể làm chỉ số thay đổi mạnh.'][ev]}</p>
 <div class="spread6"><div><small>Thấp nhất trong mẫu</small><b>${pct(worst.r*100)}</b><small>${qLabel(worst.d)} → ${qLabel(worst.after[0])}</small></div><div><small>Cao nhất trong mẫu</small><b>${pct(best.r*100)}</b><small>${qLabel(best.d)} → ${qLabel(best.after[0])}</small></div></div></div>`
}
function compare6(){
 const name=names[asset],{w,N,A,B,C,post}=study(series(),ev,len)
 const tableRows=w.map(o=>`<div class="hist ${o.hit?'hit':''}"><span>${viDate(o.d)}<small>${num(o.p)}</small></span><span>${o.bp>0?'+':''}${o.bp}</span><span>${viDate(o.after[0])}<small>${num(o.after[1])}</small></span><span class="${o.up?'hi':'lo'}">${pct(o.r*100)}</span></div>`)
 return `<section class="compare6"><h2>Nếu Fed làm khác thì sao?</h2><small>Số lần ${name} tăng sau ${horizonWords()}. Chọn một dòng để xem thay đổi.</small>
 ${(ev===1?[1,0,3,2]:[0,3,2]).map(n=>{const z=study(series(),n,len);return `<button class="comp6 ${n===ev?'sel6':''}" onclick="switch6(${n})"><span>${n===1?'Tăng trở lại':fedChoices[n]}</span><i><em style="width:${100*z.C/z.B}%"></em></i><b>${z.C}/${z.B} lần</b><span>›</span></button>`}).join('')}
 ${ev===1?'<small>“Tăng trở lại” là một phần của nhóm “Tăng lãi”.</small>':''}
 <details class="how6"><summary>Xem ${B} lần đã xảy ra và nguồn dữ liệu</summary><p>Tính từ cuối quý có quyết định đến cuối kỳ đã chọn. Fed tính theo thay đổi ròng trong quý, đơn vị điểm cơ bản. 100 điểm cơ bản bằng 1 điểm phần trăm. Giá ${asset===3?'BTC theo USD trên Coinbase vào ngày cuối quý.':'đóng cửa S&P 500 phiên cuối quý, chưa gồm cổ tức.'}</p>
 <div class="hist"><span>Đầu kỳ</span><span>Fed</span><span>Cuối kỳ</span><span>Thay đổi</span></div>${tableRows.filter((_,i)=>w[i].hit).join('')}
 <details><summary>Xem cả ${N-B} mốc còn lại</summary>${tableRows.filter((_,i)=>!w[i].hit).join('')}</details>
 <div class="sources">${ext('https://fred.stlouisfed.org/data/'+(asset===3?'CBBTCUSD':'SP500'),name+' · FRED')}${ext('https://www.federalreserve.gov/monetarypolicy/openmarket.htm','Lịch lãi suất Fed')}</div></details>
 <details class="how6"><summary>Bayes tính thế nào?</summary><p>Trong ${N} quý đủ thời gian theo dõi, có ${A} lần ${name} tăng sau ${horizonWords()}. Đó là tần suất ban đầu.</p>
 <p>Trong ${A} lần tăng, có ${C} lần gặp điều kiện đã chọn. Trong ${N-A} lần không tăng, có ${B-C} lần gặp điều kiện đó.</p>
 <p class="pad">P(tăng giá | điều kiện) = P(điều kiện | tăng giá) × P(tăng giá) ÷ P(điều kiện)<br><b>(${C}/${A} × ${A}/${N}) ÷ (${B}/${N}) = ${C}/${B}${B<=6?'':' = '+num(post*100,1)+'%'}</b></p>
 <p>Các số cùng lấy từ một mẫu nên Bayes cho kết quả giống đếm trực tiếp. Không dùng lại quyết định Fed như một bằng chứng mới. Chưa có mô hình dự báo kỳ tới.</p></details></section>`
}
function switch6(n){
 ev=n;render();syncRoute()
 document.querySelector('.answer6').scrollIntoView({block:'start'})
}


const channel6={
 0:['Chi phí vay của doanh nghiệp có thể tăng nếu lãi suất ngân hàng tăng theo.','Ngân hàng có thể giữ giá vốn, nhưng lợi nhuận doanh nghiệp vẫn có thể đổi hướng.','Chi phí vay có thể giảm nếu ngân hàng hạ lãi cho vay.','Lãi vay thực trả, tăng trưởng lợi nhuận và nợ xấu','Lợi nhuận và tỷ giá có thể lấn át thay đổi lãi suất điều hành.'],
 1:['Tiền trả mỗi tháng có thể tăng khi khoản vay đến kỳ điều chỉnh.','Lãi vay ổn định giúp ước tính chi phí vốn, nhưng giá nhà còn phụ thuộc thu nhập và nguồn cung.','Người vay mới có thể được giảm áp lực trả nợ. Cần kiểm tra lãi sau thời gian ưu đãi.','Lãi suất sau ưu đãi, hồ sơ pháp lý và giá giao dịch cùng phân khúc','Giá chào bán có thể cao trong khi giao dịch thực rất ít. Cần tách dòng tiền trả nợ khỏi biến động giá nhà.'],
 2:['Lợi suất thực tăng có thể gây áp lực lên vàng.','Lãi suất danh nghĩa đi ngang nhưng lạm phát kỳ vọng vẫn có thể làm lợi suất thực thay đổi.','Vàng có thể được hỗ trợ nếu lợi suất thực giảm.','Lợi suất thực Mỹ, DXY và dòng vốn vào quỹ vàng','Dòng tiền trú ẩn có thể lấn át tác động của lãi suất.'],
 5:['USD có thể được hỗ trợ nếu chênh lệch lãi suất tăng theo hướng có lợi cho Mỹ.','Quyết định của các ngân hàng trung ương khác có thể làm thay đổi lợi thế của USD.','Chênh lệch lãi suất có thể thu hẹp nếu các nước khác không hạ theo.','Lãi suất tương đối với ECB và BoJ','Nhu cầu trú ẩn có thể làm USD đi ngược chênh lệch lãi suất.'],
 6:['USD mạnh và vốn đắt hơn có thể làm giảm nhu cầu dầu.','Khi chi phí vốn ổn định, biến động cung dầu vẫn có thể chi phối giá.','Nhu cầu dầu có thể phục hồi nếu chi phí vốn giảm và sản xuất tăng.','Tồn kho, sản lượng và nhu cầu vận tải','Gián đoạn nguồn cung hoặc suy thoái có thể đảo chiều tác động.'],
 7:['Giá trái phiếu có thể giảm nếu lợi suất dài hạn tăng theo.','Lợi suất dài hạn vẫn có thể thay đổi theo kỳ vọng lạm phát.','Giá trái phiếu có thể tăng nếu lợi suất 10 năm giảm theo.','Lợi suất 10 năm, lạm phát kỳ vọng và lượng phát hành','Lãi suất điều hành và lợi suất 10 năm có thể đi ngược nhau.'],
 8:['Chi phí vốn lưu động có thể làm giảm nhu cầu tích trữ đồng.','Đơn hàng công nghiệp có thể thay đổi khi Fed giữ lãi.','Vốn rẻ hơn có thể hỗ trợ nhu cầu vật liệu nếu sản xuất phục hồi.','Đơn hàng, nhu cầu Trung Quốc và tồn kho đồng','Biến động nguồn cung mỏ có thể chi phối kết quả.'],
 9:['Tỷ lệ chiết khấu cao hơn có thể gây áp lực lên định giá cổ phiếu công nghệ.','Định giá vẫn có thể biến động khi kỳ vọng lợi nhuận thay đổi.','Chi phí vốn giảm có thể hỗ trợ định giá cổ phiếu tăng trưởng.','Lợi suất thực, chi phí đầu tư và lợi nhuận','Kỳ vọng quá cao hoặc lợi nhuận suy giảm có thể triệt tiêu tác động.']
}
function qualitative(){
 const c=channel6[asset],h=horizonWords()
 let focus=asset===1?({1:'Tính số tiền phải trả ngay khi hết ưu đãi.',2:'Thử tính tổng chi phí vay qua các lần điều chỉnh lãi trong 3 năm.',4:'Kiểm tra khả năng trả nợ và thanh khoản khi cần bán lại sau 5 năm.'})[len]:asset===0?'So sánh giá đóng cửa vào ngày hiệu lực và phiên đầu tiên vào hoặc sau 90 ngày.':({1:'Đối chiếu thay đổi thực tế trong quý sau quyết định.',2:'Kiểm tra xem tác động có duy trì qua hai quý liên tiếp.',4:'Đánh giá lại sau bốn quý, kể cả những lần Fed đổi hướng tiếp theo.'})[len]
 return `<section class="result6"><div class="ey">GIẢ ĐỊNH · ${h.toUpperCase()}</div>
 <h2>Nếu ${scenarioName()}, điều gì có thể xảy ra với ${long[asset]}?</h2>
 <p class="take6">${c[[0,3,2].indexOf(ev)]}</p>
 <div class="caution6">${asset===0&&ev===2?'Có 3 khoảng tăng trong cùng một đợt giảm lãi năm 2023. Mẫu quá nhỏ và chồng lấn nên chưa thể tính xác suất cho lần tới.':'Chưa có đủ dữ liệu lịch sử cho lựa chọn này. Chưa tính xác suất.'}</div></section>
 <section class="guard6"><h3>${icon('check',19)}Cần kiểm tra trước khi quyết định</h3><p>${c[3]}. ${focus}</p><p><b>Điểm có thể làm nhận định sai</b> · ${c[4]}</p></section>
 ${asset===0&&ev===2?`<details class="how6"><summary>Xem 3 lần hạ lãi và số liệu VN-Index</summary>${vn()}</details>`:''}`
}

