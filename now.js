const $=id=>document.getElementById(id), ico={
news:'M3 4h15v16H5a2 2 0 0 1-2-2z M18 9h3v9a2 2 0 0 1-2 2h-1 M7 9h7 M7 13h7 M7 17h4',case:'M4 18l5-7 5 3 6-10 M4 4v16h17',save:'M6 3h12v18l-6-4-6 4z',bank:'M2 9l10-6 10 6z M5 12v6m5-6v6m4-6v6m5-6v6 M2 21h20',trade:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',chat:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2 M8 9h8 M8 13h5',chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',tower:'M3 21h18 M5 21V3h10v18 M15 10h5v11 M8 7h4 M8 11h4 M8 15h4',clock:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M12 6v6l4 2',read:'M3 4h5q4 0 4 3v14q-1-2-4-2H3z M21 4h-5q-4 0-4 3v14q1-2 4-2h5z',copy:'M8 7h12v14H8z M4 16V3h12',link:'M9 14l6-6 M10 7l2-2a5 5 0 0 1 7 7l-2 2 M14 17l-2 2a5 5 0 0 1-7-7l2-2'}
const icon=(i,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.75"><path d="${ico[i]}"/></svg>`

const src={"nh":"https://sbv.gov.vn/vi/w/%C4%91i%E1%BB%81u-h%C3%A0nh-ch%C3%ADnh-s%C3%A1ch-ti%E1%BB%81n-t%E1%BB%87-n%C4%83m-2026-v%E1%BB%AFng-v%C3%A0ng-tr%C6%B0%E1%BB%9Bc-th%C3%A1ch-th%E1%BB%A9c-%C4%91%E1%BB%93ng-h%C3%A0nh-c%C3%B9ng-m%E1%BB%A5c-ti%C3%AAu-t%C4%83ng-tr%C6%B0%E1%BB%9Fng-hai-con-s","bank":"https://baochinhphu.vn/tin-dung-tang-155-nhnn-giai-toan-bai-lai-suat-va-tang-truong-102261223150257806.htm","nso":"https://www.nso.gov.vn/bai-top/2026/12/mot-so-net-chinh-tinh-hinh-kinh-te-xa-hoi-thang-11-va-11-thang-nam-2026/","cn":"https://www.chinadailyasia.com/hk/article/644570","ec":"https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261217~97b834c192.en.html?date=20261217","rates":["https://xaydungchinhsach.chinhphu.vn/ngan-hang-nha-nuoc-tiep-tuc-giam-lai-suat-119230401064608221.htm","https://xaydungchinhsach.chinhphu.vn/lai-suat-tiep-tuc-giam-119230524084013598.htm","https://luatvietnam.vn/tai-chinh/quyet-dinh-1123-qd-nhnn-2023-lai-suat-cho-vay-qua-dem-va-cho-vay-bu-dap-thieu-hut-von-255980-d1.html"],"stocks":["https://www.shs.com.vn/nhan-dinh-thi-truong/ban-tin-thi-truong-ngay-03042023-ngan-hang-nha-nuoc-ha-lai-suat-vn-index-co-phien-tang-diem-thu-muoi-lien-tiep","https://pinetree.vn/wp-content/uploads/2023/07/Market-brief_03072023_V.pdf#page=1","https://www.shs.com.vn/nhan-dinh-thi-truong/ban-tin-thi-truong-ngay-25052023-vn-index-hoi-phuc-tang-diem-nhe-khoi-ngoai-ban-rong-phien-thu-4-lien-tiep","https://baotintuc.vn/phien-2382023-vn-index-giam-gan-8-diem-post1146217.html","https://baotintuc.vn/phien-1962023-vn-index-giam-gan-10-diem-post1156148.html","https://baotintuc.vn/infographics/phien-1892023-vnindex-giam-gan-16-diem-20230918153325586.htm"]}, qs=[["2017-03-31",2362.72,25],["2017-06-30",2423.41,25],["2017-09-29",2519.36,0],["2017-12-29",2673.61,25],["2018-03-29",2640.87,25],["2018-06-29",2718.37,25],["2018-09-28",2913.98,25],["2018-12-31",2506.85,25],["2019-03-29",2834.4,0],["2019-06-28",2941.76,0],["2019-09-30",2976.74,-50],["2019-12-31",3230.78,-25],["2020-03-31",2584.59,-150],["2020-06-30",3100.29,0],["2020-09-30",3363,0],["2020-12-31",3756.07,0],["2021-03-31",3972.89,0],["2021-06-30",4297.5,0],["2021-09-30",4307.54,0],["2021-12-31",4766.18,0],["2022-03-31",4530.41,25],["2022-06-30",3785.38,125],["2022-09-30",3585.62,150],["2022-12-30",3839.5,125],["2023-03-31",4109.31,50],["2023-06-30",4450.38,25],["2023-09-29",4288.05,25],["2023-12-29",4769.83,0],["2024-03-28",5254.35,0],["2024-06-28",5460.48,0],["2024-09-30",5762.48,-50],["2024-12-31",5881.63,-50],["2025-03-31",5611.85,0],["2025-06-30",6204.95,0],["2025-09-30",6688.46,-25],["2025-12-31",6845.5,-50]]
const fed=d=>'https://www.federalreserve.gov/newsevents/pressreleases/monetary2026'+d+'a.htm',pdf='https://www.federalreserve.gov/monetarypolicy/files/fomcprojtabl20261209.pdf#page=2'
const ext=(u,l)=>`<a class="ext" target="_blank" rel="noopener noreferrer" href="${u}">${l} ↗</a>`
const ns=['Ma trận','Ảnh hưởng','Bước ngoặt','Kịch bản'],pics=['grid','network','pivot','fork']
const names=['VN-Index','BĐS VN','Vàng','BTC','S&P 500','DXY','Brent','TP Mỹ','Đồng','NDX'],long=['VN-Index','Giá nhà ở Việt Nam','Vàng giao ngay','Bitcoin','S&P 500','Chỉ số USD','Dầu Brent','Giá trái phiếu Mỹ 10 năm','Đồng công nghiệp','Nasdaq-100']
const clock=['1 tuần','1 tháng','3 tháng','1 năm']
const lanes=['Chi phí vốn và dòng vốn ngoại','Khả năng vay mua nhà và nguồn cung pháp lý','Lợi suất thực và nhu cầu trú ẩn','Thanh khoản USD và khẩu vị rủi ro','Chi phí vốn và lợi nhuận doanh nghiệp','Chênh lệch lãi suất giữa các đồng tiền','Cân đối nguồn cung, tồn kho và nhu cầu','Lợi suất dài hạn và kỳ vọng lạm phát','Nhu cầu sản xuất và xây dựng','Chiết khấu dòng tiền dài hạn của nhóm công nghệ']
const R=[
['Fed · Mỹ','4,00–4,25%','09/12 · +25 điểm cơ bản','Hai lần tăng trong ba kỳ họp gần nhất. Khoảng mục tiêu tăng tổng cộng 0,50 điểm phần trăm so với tháng 7.','Lãi suất USD cao hơn tạo áp lực lên chi phí vốn. Với Việt Nam, cần kiểm tra tỷ giá và phản ứng của NHNN.','Tỷ giá ổn định hoặc lợi nhuận tăng đủ mạnh có thể bù lực cản. Lãi suất dài hạn có thể đi khác lãi suất điều hành.','--±--+±-±-',fed('1209'),'FOMC · 09/12/2026'],
['Lạm phát Mỹ','CPI +3,7%','T11 · CPI lõi +2,9%','So với cùng kỳ năm trước. Riêng tháng 11, CPI lõi tăng 0,2% so với tháng 10 sau điều chỉnh mùa vụ.','Áp lực giá có thể kéo dài thời gian duy trì chi phí vốn cao. Riêng vàng có cả lực mua phòng hộ và sức ép từ lợi suất thực.','CPI không phải thước đo duy nhất của Fed. Tách biến động năng lượng và theo dõi PCE lõi.','-?±--±±-±-','https://www.bls.gov/news.release/archives/cpi_12102026.htm','BLS · 10/12/2026'],
['ECB · Châu Âu','2,75%','23/12 · Lãi suất tiền gửi','ECB quyết định tăng cả ba lãi suất thêm 0,25 điểm phần trăm ngày 17/12, có hiệu lực ngày 23/12.','Điều kiện vay euro chặt hơn có thể làm giảm cầu nhập khẩu. Lợi thế lãi suất của USD so với euro thu hẹp nếu các yếu tố khác giữ nguyên.','Fed cũng tăng lãi. Phải xét thay đổi tương đối cùng kỳ và triển vọng tăng trưởng.','±?±±±-±±±±',src.ec,'ECB · 17/12/2026'],
['Trung Quốc','Sản xuất tăng, đơn hàng yếu','PMI 49,5 · 6 kênh ảnh hưởng','Tháng 12/2026, sản xuất tăng nhưng đơn hàng mới giảm. Ngoại thương tăng nhanh trong khi đầu tư bất động sản còn yếu.','Đơn hàng, sức mua và tín dụng có thể đi khác hướng. Chọn từng tài sản để xem kênh nào đáng chú ý.','Nếu đơn hàng mới vượt 50 và doanh số nhà ở phục hồi, cần xem lại mức độ yếu của cầu nội địa.','±?±?±±±?±±','https://www.stats.gov.cn/sj/zxfbhjd/202612/t20261231_1966220.html','NBS · PMI ngày 31/12/2026'],
['Dầu thô','Brent giao ngay','Giá và cân đối cung cầu','Giá Brent giao ngay do EIA công bố qua FRED. Theo IEA, sản lượng dầu toàn cầu tháng 11/2026 giảm gần 2,3 triệu thùng/ngày so với tháng trước.','Giá giảm có thể giúp doanh nghiệp tiêu thụ nhiên liệu tiết kiệm chi phí nhưng làm giảm doanh thu của nhà sản xuất dầu.','Nếu giá giảm do nhu cầu suy yếu, lợi ích từ nhiên liệu rẻ có thể không đủ bù doanh thu giảm.','±?±±±±?±±±','https://fred.stlouisfed.org/series/DCOILBRENTEU','EIA / FRED · Brent giao ngay'],
['NHNN','Giữ lãi suất điều hành','23/12 · Tổng kết năm 2026','NHNN báo cáo giữ nguyên các mức lãi suất điều hành trong năm. Cơ quan điều hành cũng yêu cầu giảm chi phí vốn vay cho sản xuất kinh doanh.','Việc giữ lãi suất điều hành không cho biết lãi suất vay thực trả của doanh nghiệp hay hộ gia đình.','Cần lãi suất hợp đồng mới, điều kiện giải ngân và thời gian ưu đãi.','±?????????',src.nh,'NHNN · 23/12/2026'],
['Tín dụng VN','+15,5%','21/12 · So với cuối 2025','Dư nợ nền kinh tế khoảng 21,49 triệu tỷ đồng, theo thông tin họp báo của NHNN.','Dư nợ tăng có thể hỗ trợ doanh thu tín dụng. Chưa có phân bổ riêng cho vay mua nhà trong số liệu này.','Cần so sánh huy động, nợ xấu và biên lãi. Tăng dư nợ toàn hệ thống không đồng nghĩa tiền vào bất động sản.','+?????????',src.bank,'Báo Chính phủ · 23/12/2026'],
['Lạm phát VN','CPI +4,44%','11 tháng · Bình quân so với cùng kỳ','CPI bình quân 11 tháng tăng 4,44% so với cùng kỳ 2025. Đây là mức tăng cao nhất cùng kỳ giai đoạn 2021–2026.','Áp lực giá làm thu hẹp dư địa hạ lãi, có thể bất lợi cho chi phí vay vốn.','Cần xem giá nhà so với thu nhập, lãi vay thực trả và CPI các tháng mới nhất.','--????????',src.nso,'Cục Thống kê · 11 tháng 2026'],
['Xuất khẩu VN','+31,0%','11 tháng · So với cùng kỳ','Kim ngạch xuất khẩu hàng hóa 11 tháng đầu năm 2026 tăng 31% so với cùng kỳ.','Doanh nghiệp xuất khẩu có khả năng tăng doanh thu. Mức lan tỏa phụ thuộc vào tỷ trọng đầu vào nhập khẩu và khu vực FDI.','Để đánh giá nhà ở phải kiểm tra thêm việc làm, thu nhập và giao dịch theo địa bàn.','+?????????',src.nso,'Cục Thống kê · 11 tháng 2026'],
['Xung đột địa chính trị','Rủi ro vận tải','Ảnh hưởng lên dầu có dấu hiệu dịu','IEA ghi nhận các cuộc tấn công vào tàu chở dầu và hạ tầng năng lượng gia tăng, nhưng giá dầu Biển Bắc bình quân tháng 11/2026 vẫn giảm 30 USD/thùng so với tháng 10.','Tin xung đột có thể làm tăng nhu cầu trú ẩn ngay. Giá dầu còn phụ thuộc lượng hàng giao thực tế, đường vận chuyển thay thế và tồn kho.','Đánh giá lại nếu lượng dầu vận chuyển sụt kéo dài, phí bảo hiểm tàu tăng và tồn kho giảm cùng lúc.','±?+±-±?±±-','https://www.iea.org/reports/oil-market-report-december-2026','IEA · Báo cáo ngày 11/12/2026'],
['Công nghệ AI','Đầu tư và ứng dụng','Chip · điện toán · năng suất','Doanh thu trung tâm dữ liệu của NVIDIA tăng 110% so với cùng kỳ trong quý kết thúc ngày 25/10/2026. Chỉ tiêu này bao gồm nhiều hoạt động ngoài AI.','Có hai câu hỏi riêng. Nhà cung cấp bán thêm được bao nhiêu? Doanh nghiệp sử dụng AI tiết kiệm được bao nhiêu sau chi phí triển khai?','Nếu chi phí điện, khấu hao và vốn tăng nhanh hơn doanh thu hoặc năng suất, lợi nhuận có thể giảm dù số người dùng tăng.','±???±???+±','https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027','NVIDIA · Quý III tài khóa 2027'],
['Thất nghiệp Mỹ','Đang tải','U-3 · Theo tháng','U-3 là tỷ lệ người thất nghiệp trong lực lượng lao động Mỹ, đã điều chỉnh mùa vụ. So sánh các tháng theo điểm phần trăm.','Thất nghiệp tăng có thể làm tăng kỳ vọng hạ lãi suất, đồng thời báo hiệu sức mua và lợi nhuận yếu đi.','Tỷ lệ có thể giảm khi người tìm việc rời lực lượng lao động. Đối chiếu tỷ lệ tham gia, bảng lương và tăng trưởng tiền lương.','±?±±±±±±±±','https://fred.stlouisfed.org/series/UNRATE','BLS / FRED · Tỷ lệ U-3']]

const paths=[
['Lợi suất USD cao hơn khiến nắm giữ tài sản VND kém hấp dẫn hơn khi rủi ro tỷ giá tăng. Cần kiểm tra bán ròng của khối ngoại.', 'Tác động gián tiếp qua USD/VND. Chỉ khi ngân hàng tăng lãi vay mua nhà hoặc siết cấp tín dụng, sức mua mới chịu áp lực rõ.', 'Lãi suất thực tăng làm tăng chi phí cơ hội giữ vàng, trong khi nhu cầu trú ẩn có thể đi ngược lại.', 'Chi phí tài trợ USD cao hơn có thể làm giảm nhu cầu dùng đòn bẩy.', 'Tỷ lệ chiết khấu tăng làm giảm giá trị hiện tại của dòng tiền tương lai nếu lợi nhuận không đổi.', 'Lợi thế lãi suất có thể hỗ trợ USD nếu ngân hàng trung ương khác không tăng tương ứng.', 'USD mạnh gây sức ép lên sức mua, trong khi nhu cầu năng lượng và nguồn cung có thể lấn át.', 'Giá trái phiếu giảm khi lợi suất dài hạn tăng. Fed chỉ quyết định lãi suất ngắn hạn.', 'Vốn lưu động đắt hơn có thể giảm nhu cầu dự trữ, nhưng đơn hàng sản xuất mới có thể bù đắp.', 'Chi phí chiết khấu cao hơn ảnh hưởng tới nhóm doanh nghiệp có dòng tiền kỳ vọng ở tương lai xa.'],
[],[]]
paths[3]=[
 'Đơn hàng từ Trung Quốc có thể hỗ trợ nhà xuất khẩu Việt Nam. Hàng Trung Quốc cạnh tranh về giá lại gây áp lực lên doanh nghiệp bán nội địa.', '',
 'Người mua vàng tại Trung Quốc chịu tác động của giá bằng nhân dân tệ. Nhu cầu trú ẩn và sức mua trang sức có thể đi ngược nhau.',
 'Chưa có bằng chứng từ PMI cho thấy dòng vốn chuyển sang BTC. Cần đối chiếu thanh khoản USD và dòng tiền thực tế.',
 'Doanh nghiệp Mỹ bán hàng tại Trung Quốc phụ thuộc sức mua nội địa. Nhóm nhập linh kiện còn chịu ảnh hưởng của chi phí và chính sách thương mại.',
 'Tỷ giá USD/CNY phản ánh áp lực giữa hai đồng tiền. Nhân dân tệ không nằm trong rổ DXY nên phải kiểm tra thêm EUR và JPY.',
 'Xuất khẩu tăng có thể nâng nhu cầu vận tải, trong khi xây dựng yếu có thể giảm lượng nhiên liệu sử dụng.', '',
 'Bất động sản yếu gây áp lực lên nhu cầu đồng nhưng đầu tư lưới điện và thiết bị có thể bù lại.',
 'Đơn hàng công nghệ và hạn chế xuất khẩu chip tác động khác nhau đến từng nhà cung cấp.']
paths[4]=[
 'Giá nhiên liệu thấp có thể giúp doanh nghiệp vận tải nhưng gây áp lực lên nhóm khai thác.', '',
 'Dầu rẻ có thể làm giảm nhu cầu phòng hộ lạm phát. Nếu lợi suất thực giảm theo, vàng lại có thể được hỗ trợ.',
 'Giá năng lượng tác động đến chi phí khai thác và kỳ vọng lãi suất. Cần kiểm tra thanh khoản USD trước khi xác định hướng BTC.',
 'Giá dầu thấp có thể cải thiện biên lợi nhuận của hãng vận tải và giảm lợi nhuận nhóm năng lượng.',
 'Dầu rẻ có thể hạ kỳ vọng lãi suất Mỹ. Nếu nguyên nhân là cầu thế giới giảm, nhu cầu nắm giữ USD lại có thể tăng.',
 'Brent là giá tham chiếu của chính dòng này. Để tránh tự giải thích giá bằng giá, ô này không chấm hướng. Hãy xem thay đổi sản lượng, tồn kho và tiêu thụ.',
 'Chi phí nhiên liệu giảm có thể hạ lợi suất danh nghĩa, nhưng cần đối chiếu kỳ vọng lạm phát dài hạn.',
 'Nhiên liệu rẻ giảm chi phí khai thác đồng, đồng thời có thể báo hiệu nhu cầu công nghiệp yếu.',
 'Lạm phát thấp có thể giảm áp lực định giá công nghệ. Suy giảm nhu cầu lại ảnh hưởng đến doanh thu.']
paths[9]=['Gián đoạn vận tải có thể làm tăng cước tàu và kéo dài thời gian giao hàng.', '',
 'Bất ổn có thể hỗ trợ vàng qua nhu cầu trú ẩn. USD mạnh và lợi suất thực cao có thể hạn chế tác động.',
 'Khi nhà đầu tư giảm đòn bẩy, BTC có thể chịu áp lực. Cần kiểm tra dòng tiền trước khi coi BTC là tài sản trú ẩn.',
 'Chi phí bảo hiểm và vận tải tăng có thể làm giảm biên lợi nhuận của doanh nghiệp phụ thuộc chuỗi cung ứng.',
 'Nhu cầu trú ẩn có thể hướng đến USD hoặc các đồng tiền khác. Cần so sánh với EUR và JPY.',
 'Chưa rõ hướng giá. Tác động có thể nhẹ khi hàng vẫn đến nơi. Theo dõi lượng dầu qua Hormuz, tuyến thay thế, tồn kho và phí bảo hiểm.',
 'Nhu cầu an toàn có thể hỗ trợ trái phiếu, nhưng lạm phát do đứt nguồn cung lại gây sức ép lên giá.',
 'Vận chuyển khó khăn có thể làm khan hàng trong khi sản xuất chậm lại làm giảm nhu cầu.',
 'Rủi ro đứt chuỗi cung ứng và hạn chế thương mại có thể gây áp lực lên các nhà sản xuất phần cứng.']
paths[10]=[,, 'AI có thể nâng năng suất hoặc làm tăng nhu cầu vốn. Chưa thể xác định tác động ròng lên lợi suất thực và vàng.',
 'Trung tâm dữ liệu và máy đào có thể cạnh tranh nguồn điện. Điều này chưa xác định được chiều giá BTC.',
 'Nhóm bán chip và dịch vụ đám mây có thể tăng doanh thu. Nhóm mua hạ tầng phải bù chi phí vốn, điện và khấu hao bằng năng suất hoặc doanh thu mới.',
 'Đầu tư vào doanh nghiệp Mỹ có thể thu hút vốn, nhưng còn phụ thuộc mức sinh lời và tỷ giá phòng hộ. Chưa đủ căn cứ xác định hướng DXY.']
paths[11]=[,, 'Nếu thất nghiệp tăng và lợi suất thực giảm, vàng có thể được hỗ trợ. USD tăng mạnh có thể bù tác động này.',
 'Kỳ vọng nới lỏng có thể hỗ trợ thanh khoản cho BTC, nhưng suy thoái có thể khiến nhà đầu tư giảm rủi ro.',
 'Thị trường lao động vững có lợi cho sức mua. Lãi suất duy trì cao lại có thể gây áp lực lên định giá cổ phiếu.',
 'Thị trường lao động yếu có thể làm giảm lợi thế lãi suất USD. Khi rủi ro suy thoái tăng, nhu cầu trú ẩn có thể đi ngược lại.']

const matrixGroups=[
 {assets:[0,1],rows:[0,5,6,7,8,1,2,3,9,4]},
 {assets:[2,3,4,5],rows:[0,1,11,2,3,9,4,10]},
 {assets:[6,7,8,9],rows:[0,1,2,3,9,4]}
]
const factorReview=i=>matrixGroups[1].rows.includes(i)?'31/12/2026':'29/12/2026'
function seriesPoint(key){
 const row=typeof observed==='undefined'?null:observed.latest[key]
 if(!Array.isArray(row)||!/^\d{4}-\d{2}-\d{2}$/.test(row[0])||!Number.isFinite(row[1]))return null
 return row
}
function factorData(i){
 const r=R[i].slice()
 const key=i===4?'DCOILBRENTEU':i===11?'UNRATE':null
 if(!key)return r
 const cur=seriesPoint(key),prev=seriesPoint(key+'_PREV')
 if(!cur){r[1]='Chưa có số liệu';r[2]='Xem nguồn gốc';return r}
 const [date,value]=cur
 const valid=prev&&prev[0]<date&&(i!==11||Date.parse(date)-Date.parse(prev[0])<=31*864e5)
 const delta=valid?value-prev[1]:0
 const change=(delta>0?'+':'')+num(delta,i===4?2:1)
 const month=d=>d.slice(5,7)+'/'+d.slice(0,4)
 const late=Date.now()-Date.parse(date)>(i===4?10:65)*864e5
 r[1]=i===4?'Brent '+num(value)+' USD/thùng':num(value,1)+'%'
 r[2]=i===4?viDate(date)+(valid?' · '+change+' USD':''):'T'+month(date)+(valid?' · '+change+' điểm %':'')
 if(late)r[2]+=' · Dữ liệu cũ'
 if(valid)r[3]+=' '+(i===4?'Kỳ trước có dữ liệu ngày '+viDate(prev[0])+' ở mức '+num(prev[1])+' USD/thùng.':'Tháng '+month(prev[0])+' ở mức '+num(prev[1],1)+'%.')
 return r
}
function profile(i){
 const line=(name,value,desc,url,label)=>`<section class="factorLine"><b>${name}</b><strong>${value}</strong><p>${desc}</p>${url?ext(url,label):''}</section>`
 if(i===3){
   const fx=seriesPoint('DEXCHUS')
   const report='https://www.stats.gov.cn/sj/xwfbh/fbhwd/202612/t20261215_1966084.html'
   return '<h3>Sáu kênh ảnh hưởng</h3>'+
   line('Sản xuất','PMI 49,5 · T12/2026','Chỉ số sản xuất đạt 51,2 nhưng đơn hàng mới chỉ đạt 49,3. Mốc 50 phân cách tăng và giảm so với tháng trước.',R[3][7],'NBS · Khảo sát nhà máy')+
   line('Tiêu dùng','Bán lẻ +1,0%','11 tháng đầu năm 2026 so với cùng kỳ. Sức mua nội địa ảnh hưởng đến doanh nghiệp bán hàng tại Trung Quốc.','https://www.stats.gov.cn/sj/zxfbhjd/202612/t20261215_1966080.html','NBS · Bán lẻ')+
   line('Bất động sản','Đầu tư −22,1%','Đầu tư phát triển bất động sản trong 11 tháng đầu năm 2026 so với cùng kỳ. Xây dựng chậm có thể làm giảm nhu cầu kim loại.','https://www.stats.gov.cn/sj/zxfbhjd/202612/t20261215_1966081.html','NBS · Đầu tư nhà đất')+
   line('Ngoại thương','Xuất +23,4% · Nhập +34,3%','Giá trị hàng hóa tính bằng CNY tháng 11/2026 so với cùng kỳ. Giá trị tăng có thể do giá hàng hóa hoặc khối lượng thay đổi.',report,'NBS · Thương mại')+
   line('Tỷ giá',fx?'USD/CNY '+num(fx[1],4)+' · '+viDate(fx[0]):'Chưa có số liệu','Số nhân dân tệ đổi một USD. Tỷ giá tăng làm hàng nhập khẩu định giá bằng USD đắt hơn đối với người mua Trung Quốc.','https://fred.stlouisfed.org/series/DEXCHUS','Fed · Tỷ giá')+
   line('Lãi suất cho vay','1 năm 3,0% · Trên 5 năm 3,5%','LPR là lãi suất cho vay tham chiếu. Để đánh giá tác động lên nhà ở, cần đối chiếu tín dụng thực cấp và lượng nhà bán được.','https://dfjrjgj.hlj.gov.cn/hljjrjd/c113136/202612/c00_32006587.shtml','PBoC · 21/12/2026')
 }
 if(i===10)return '<h3>Từ đầu tư đến hiệu quả sử dụng</h3>'+
   line('Hạ tầng','Doanh thu Azure +48%','Quý kết thúc 30/09/2026 so với cùng kỳ. Azure gồm cả dịch vụ ngoài AI.','https://www.microsoft.com/en-us/Investor/earnings/FY-2027-Q1/press-release-webcast','Microsoft · Báo cáo quý')+
   line('Ứng dụng','Hơn 30 triệu giấy phép trả phí','Microsoft 365 Copilot theo công bố 30/07/2026. Cần theo dõi mức sử dụng thực tế, gia hạn và chi phí trên mỗi tác vụ.','https://www.microsoft.com/en-us/copilot/blog/2026/07/30/the-next-measure-of-ai-momentum-is-work-transformed/','Microsoft · Copilot')+
   line('Năng suất','Cần thêm bằng chứng','So sánh sản lượng trên mỗi giờ làm việc, tỷ lệ lỗi và biên lợi nhuận trước và sau triển khai. Không suy rộng từ một doanh nghiệp.')
 if(i===4)return line('Cung và cầu','Kiểm tra tồn kho và lượng tiêu thụ','Đối chiếu sản lượng, công suất lọc dầu và tồn kho. Rủi ro gián đoạn vận tải được theo dõi ở dòng Xung đột địa chính trị.',R[9][7],'IEA · Tháng 12/2026')
 if(i===9)return line('Kênh truyền sang dầu','Chưa xác nhận tác động mạnh','Mức giảm giá trong một tháng chưa đủ để kết luận mối liên hệ đã thay đổi lâu dài. Nếu dòng hàng vẫn ổn định, phản ứng giá có thể chỉ diễn ra ngắn hạn.',R[4][7],'Đối chiếu giá Brent')
 if(i===11)return ext('https://www.bls.gov/news.release/empsit.nr0.htm','BLS · Báo cáo việc làm gần nhất')
 return ''
}
function refreshFactorLabels(){
 for(const i of [4,11]){
   const node=$('factor-'+i)
   if(!node)continue
   const r=factorData(i)
   node.querySelector('strong').textContent=r[1]
   node.querySelector('small').textContent=r[2]+' ↗'
 }
}
let page=0,group=0,period=2,ev=0,len=1,only=false
const sign={'+':['up','↑','Hỗ trợ'],'-':['dn','↓','Áp lực'],'±':['mix','↕','Hai chiều'],'?':['na','?','Chưa rõ']}
const seg=(items,n,fun)=>`<div class="seg">${items.map((a,i)=>`<button class="${i==n?'sel':''}" aria-pressed="${i==n}" onclick="${fun}(${i})">${a}</button>`).join('')}</div>`
const title=(t,p)=>`<div class="title"><div><h1>${t}</h1><p>${p}</p></div></div>`
function go(i){if($('detail').open)$('detail').close();page=i;render();syncRoute();window.scrollTo(0,0)}
function render(){
$('nav').innerHTML=ns.map((n,i)=>`<button class="${page==i?'on':''}" onclick="go(${i})">${icon(pics[i])}${n}</button>`).join('')
$('main').innerHTML=[matrix,influence,pivots,scenario][page]()+`<footer class="foot"><span>Nhận định theo ngày ghi trong từng hồ sơ · Tin mới hiển thị riêng</span><a href="legacy/index.html">V4 · Giả lập và ghi chú cũ ↗</a></footer>`
 if(typeof showMarket==='function')showMarket()
 if(typeof renderMacNews==="function")renderMacNews()
 if(typeof refreshFeed==='function')refreshFeed()
}
function choose(i){group=i;render();syncRoute()}
function horizon(i){period=i;render()}
function dir(i,j){
 return group===1&&typeof stCheck==='function'&&steleOn&&stPlan[i]&&stInstrument[j]?stCheck(i,j).result:baseDir(i,j)
}
function baseDir(i,j){
if(i===4&&j===6)return '?'
if(period===0||period===3)return '?'
if(period===1&&(j===1||[3,5,6,7,8,10].includes(i)))return '?'
return R[i][6][j]}
function matrix(){
const {assets:a,rows}=matrixGroups[group]
return title('Ma trận tác động','Chọn một yếu tố để xem số liệu và nguồn. Chọn ô giao với tài sản để xem lý do.')+`
<div id="marketStrip" class="observations"></div>
<details class="newsShelf macShelf" id="macNews"><summary><span class="macName">Telegram · Mac</span><span class="macBrief">Đang kiểm tra…</span></summary>
<div class="macTools"><div class="macTimes"></div><button type="button" class="macReload">Tải lại</button></div>
<div class="macAlert" role="status"></div><div class="feedFilters"></div>
<div class="macList" tabindex="0" aria-label="Tin Telegram theo nhóm"></div></details>
<details class="newsShelf" id="sourceNews"><summary>Tin từ nguồn · Đang kiểm tra…</summary><div class="feedBody"></div></details><section class="lead"><div><small>Fed · Quyết định 09/12/2026</small><b>4,00–4,25%</b><p>2 lần tăng trong 3 kỳ</p></div>
<div><small style="display:block;text-align:center;font-size:11px">Trần lãi suất theo kỳ họp</small><div class="plot" aria-label="Trần lãi suất Fed theo kỳ họp">${['3,75','4,00','4,00','4,25'].map((n,i)=>`<div><span>${n}%</span><i style="height:${[6,17,17,29][i]}px"></i>${['29/7','16/9','28/10','09/12'][i]}</div>`).join('')}</div></div>
<div><small>Trung vị dự báo cuối 2027</small> <b>4,6%</b><p> · Thành viên FOMC</p><button onclick="show(0)">Xem nguồn và dải dự báo →</button></div></section>
<button class="trycase" onclick="scenarioFor(3,0)"><span>${icon('fork',18)}Thử kịch bản</span> Nếu Fed tăng lãi, BTC sẽ ra sao? <b>→</b></button><div class="toolbar">${seg(['Việt Nam','Toàn cầu','Nhóm khác'],group,'choose')}<button class="jump mini" onclick="only=!only;render()">${only?'Hiện nhận định →':'Chỉ xem dữ kiện'}</button></div>
${only?'':`<div class="tablehint">${seg(clock,period,'horizon')}<div class="legend">${['up','dn','mix','na'].map((k,i)=>`<span><b class="s${k}">${icon(k,16)}</b>${['Hỗ trợ','Áp lực','Hai chiều','Chưa rõ'][i]}</span>`).join('')}</div></div><small style="margin-bottom:9px">${period===0?'Chưa đủ dữ liệu cho khung tuần. Không suy từ tin vừa công bố.':period===3?'Chưa đủ bằng chứng về độ bền của tác động trong một năm.':'Nhận định '+clock[period]+' · Chạm vào ô để xem lý do.'}</small>`}
${group===1&&!only&&typeof stBar==='function'?stBar():''}
<div class="sheet ${group?"world":""}" style="--n:${a.length};--w:${group?'14%':'22%'}"><div class="mr" style="${only?'display:block':''}"><div>Yếu tố (${rows.length}) · Hiện trạng</div>${only?'':a.map(j=>`<div class="assetName">${assetGlyph(j)}${names[j]}</div>`).join('')}</div>
${rows.map(i=>{let r=factorData(i);return `<div class="mr" style="${only?'display:block':''}"><button class="fact" onclick="show(${i})">${factorGlyph(i)}<span class="label6" id="factor-${i}">${r[0]} <span class="measure"><span class="separator">· </span><strong>${r[1]}</strong></span><small>${r[2]}&nbsp;↗</small></span></button>${only?'':a.map(j=>{let [c,v,t]=sign[dir(i,j)];return `<button id="st-${i}-${j}" class="cell ${c}" aria-label="${r[0]} · ${long[j]} · ${t}" onclick="show(${i},${j})">${group===1&&typeof stIcon==='function'?stIcon(i,j,c):icon(c,24)}${group?'':`<small>${t}</small>`}</button>`}).join('')}</div>`}).join('')}</div>
<p class="note">${group===2?'TP Mỹ là giá trái phiếu 10 năm. NDX là Nasdaq-100. ':group===0?'BĐS VN ở đây là giá nhà ở. Dữ liệu tín dụng toàn hệ thống chưa đủ để suy ra giá nhà. ':''}Mỗi dòng có kỳ đo riêng. Không cộng các mũi tên vì nhiều yếu tố có thể phản ánh cùng một nguyên nhân.</p>`}
function show(i,j){
if($('detail').dataset){$('detail').dataset.factor=i;$('detail').dataset.asset=j??''}
let r=factorData(i),s=j==null?null:sign[dir(i,j)]
$('detail').innerHTML=`<div class="between dhead"><b>${r[0]} · ${j==null?'Hồ sơ dữ kiện':long[j]}</b><button aria-label="Đóng" onclick="$('detail').close()">×</button></div><div class="inner"><div class="ey">RÀ SOÁT · ${factorReview(i)}</div><h2>${r[1]}</h2><small>${r[2]}</small><p>${r[3]}</p>${ext(r[7],r[8])}
${i===0?`<div class="pad" style="margin:12px 0"><b>Dự báo công bố ngày 09/12</b><p>Trung vị mức lãi suất phù hợp cuối 2027 là 4,6%, cao hơn trung vị cuối 2026 là 4,1%. Dải dự báo cá nhân cho 2027 từ 3,6% đến 4,9%. Đây là dự báo điểm giữa khoảng mục tiêu, chưa phải lịch tăng lãi.</p>${ext(pdf,'FOMC · Bảng 1')}</div>`:''}
${s?`<h3 class="tag ${s[0]}">${s[1]} ${s[2]} · ${clock[period]}</h3><p><b>Kênh cần xét</b> · ${lanes[j]}.</p>${s[0]==='na'?'<p>Chưa có đủ cơ sở xác định chiều tác động ở kỳ hạn này.</p>':''}`:''}
${group===1&&typeof stPanel==='function'&&typeof steleRefs!=='undefined'&&stPlan[i]&&(j==null||stInstrument[j])?stPanel(i,j):''}
<h3>Diễn giải cần kiểm chứng</h3><p>${paths[i]?.[j]||r[4]}</p><h3>Điều gì có thể làm nhận định sai?</h3><p>${r[5]}</p>${i===0?'<button class="jump" onclick="go(2)">Xem chuỗi quyết định của Fed →</button>':''}${profile(i)}${j==null||[3,4,9,10,11].includes(i)?'':`<button class="trycase" onclick="scenarioFor(${j},${i===0?0:2})">Thử kịch bản với ${names[j]} →</button>`}</div>`
if(!$('detail').open)$('detail').showModal();$('detail').scrollTop=0}


const num=(v,n=2)=>v.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n}), pct=x=>(x>0?'+':'')+num(x)+'%'
const bis16='https://www.bis.org/publications/triennial-survey/rpfx16fx.pdf#page=12',bis25='https://www.bis.org/publications/202509-commentary-otc-derivatives',unido='https://stat.unido.org/portal/storage/file/publications/yb/2024/UNIDO_IndustrialStatistics_Yearbook_2024.pdf#page=54'
const ms='https://www.microsoft.com/en-us/investor/events/FY-2026/earnings-fy-2026-q4',msA='https://www.microsoft.com/en-us/investor/events/fy-2027/2026-annual-shareholder-meeting'
function influence(){return title('Ai ảnh hưởng đến tài sản qua kênh nào?','Cùng một chủ thể có sức ảnh hưởng khác nhau trên từng thị trường.')+`<div class="stack">
<div class="card"><div class="ey">${icon('home',19)}VIỆT NAM · THỨ TỰ CẦN KIỂM TRA</div><div class="split">
<div class="vline"><h2>VN-Index</h2><p><b>Trực tiếp</b> · NHNN và các ngân hàng thương mại tác động đến chi phí vốn. Dư nợ tăng 15,5% so với cuối 2025, nhưng cần xem biên lãi và nợ xấu để đánh giá lợi nhuận.</p><p><b>Gián tiếp</b> · Fed tác động qua USD/VND và dòng vốn ngoại. Muốn đánh giá mức độ, cần đối chiếu thêm giao dịch khối ngoại.</p>${ext(src.bank,'Tín dụng 21/12') }${ext(fed('1209'),'Fed')}</div>
<div class="vline"><h2>Nhà ở Việt Nam</h2><p><b>Trực tiếp</b> · Điều kiện cho vay của ngân hàng và quyết định pháp lý tại từng địa phương ảnh hưởng đến sức mua và số căn đủ điều kiện bán.</p><p><b>Còn thiếu</b> · Chưa có số giải ngân mua nhà, lãi sau ưu đãi hay lượng giao dịch theo quận. Chưa thể xếp hạng tác động của Fed với chính sách trong nước.</p>${ext(src.nh,'Điều hành của NHNN')}</div></div></div>
<div class="split"><div class="card"><div class="ey">${icon('trade',19)}NGOẠI HỐI · BIS</div><h2>USD vẫn chiếm ưu thế</h2><p>Tỷ lệ giao dịch ngoại hối OTC có mặt từng đồng tiền, tháng 4/2016 → 4/2025.</p><br>
${[['USD',87.6,89.2],['EUR',31.4,28.9],['CNY',4,8.5]].map(([k,x,y])=>`<div class="between"><b>${k}</b><span>${num(x,1)}% → <b>${num(y,1)}%</b></span><span class="${y>x?'hi':'lo'}">${y>x?'+':''}${num(y-x,1)} đpt</span></div><div class="meter"><i style="width:${y}%"></i></div>`).join('')}
<p>CNY tăng tỷ trọng, EUR giảm trong kênh ngoại hối. Hai đồng tiền cùng tham gia mỗi giao dịch nên tổng tỷ trọng các đồng tiền là 200%.</p><small>Đpt là điểm phần trăm. Số 2025 theo công bố tháng 9.</small>${ext(bis16,'BIS 2016') }${ext(bis25,'BIS 2025')}</div>
<div class="card"><div class="ey">${icon('tower',19)}CHẾ TẠO · UNIDO 2023</div><h2>Trung Quốc dẫn đầu về sản xuất</h2><p>Tỷ trọng trong giá trị gia tăng ngành chế tạo thế giới ở ba nền kinh tế lớn.</p><br>
${[['Trung Quốc',31.8],['Mỹ',15],['Nhật Bản',6.6]].map(([k,x])=>`<div class="between"><b>${k}</b><b>${num(x,1)}%</b></div><div class="meter"><i style="width:${x}%"></i></div>`).join('')}
<p>Với đồng công nghiệp, ưu tiên theo dõi đơn hàng và tồn kho Trung Quốc. Với chi phí vay USD, xem Fed trước. Thị phần sản xuất không đo được toàn bộ sức mạnh của quốc gia.</p>${ext(unido,'UNIDO · Niên giám 2024')}</div></div>
<div class="card"><div class="ey">${icon('network',19)}QUYỀN LỰC MỀM · CHƯA KẾT LUẬN</div><h2>Ai tự nguyện làm theo, và vì sao?</h2><p>Ví dụ với nền tảng AI, cần ghi nhận doanh nghiệp độc lập nào tiếp tục dùng nền tảng sau khi hết hỗ trợ, dù có lựa chọn thay thế. Nếu bị ràng buộc bởi hợp đồng hoặc chi phí chuyển đổi, bằng chứng về sức hút yếu đi.</p><p>Hồ sơ cần lưu hành vi quan sát được, lý do lựa chọn, bằng chứng ngược và ngày kiểm tra lại. Chưa có chuỗi bằng chứng phù hợp để kết luận ai đang tăng ảnh hưởng.</p></div>
<div class="pad"><b>Cách cập nhật dự kiến</b><br>Dịch vụ thu thập theo lịch công bố. AI so sánh với kỳ trước, dẫn nguồn và tìm bằng chứng ngược. Chỉ phần thay đổi đã kiểm tra mới được đưa vào hồ sơ. Bản này dùng dữ liệu đã chốt, chưa chạy nền.</div></div>`}
function pivots(){return title('Bước ngoặt lớn','Một thay đổi chỉ đáng đưa vào đây khi nó buộc ta sửa một nhận định trước đó.')+`<div class="stack">
<section class="card"><div class="between"><div class="ey">${icon('bank',19)}MỸ · 16/09/2026</div><span class="tag up">Xác nhận thêm ngày 09/12</span></div>
<h2>Fed chuyển từ giữ lãi sang tăng trở lại</h2>
<div class="rail"><div><small>TRƯỚC · 17/06 & 29/07</small><b>3,50–3,75%</b>Hai kỳ họp giữ nguyên. Tháng 7 có ba phiếu muốn tăng.</div><div><small>ĐỔI HƯỚNG · 16/09</small><b>3,75–4,00%</b>Fed thực sự tăng 0,25 điểm phần trăm.</div><div><small>XÁC NHẬN · 09/12</small><b>4,00–4,25%</b>Sau khi giữ trong tháng 10, Fed tăng thêm một lần.</div></div>
<div class="vline"><b>Nhận định phải sửa</b><p>Không còn cơ sở lấy mức lãi tháng 7 làm chi phí vốn USD cố định khi định giá tài sản. Dừng tăng trong một kỳ tháng 10 cũng chưa đủ để kết luận chu kỳ đã kết thúc.</p></div>
<p><b>Chưa thể kết luận</b> · Fed chắc chắn tiếp tục tăng trong năm 2027. Cần theo dõi quyết định mới, lạm phát lõi và lợi suất thực. Một lần hạ lãi sẽ buộc đánh giá lại hướng đi hiện tại.</p>
<div class="sources">${['0617','0729','0916','1028','1209'].map(d=>ext(fed(d),d.slice(2)+'/'+d.slice(0,2))).join('')}${ext(pdf,'Dự báo 2027')}</div>
<button class="jump" style="margin-top:14px" onclick="scenarioFor(4,1)">Kiểm tra quý đầu tăng lãi với S&P 500 →</button></section>
<section class="card"><div class="between"><div class="ey">${icon('chip',19)}MICROSOFT · HẠ TẦNG AI</div><span class="tag mix">Đã triển khai · Hiệu quả còn mở</span></div><h2>Từ cam kết đầu tư đến năng lực tính toán thực tế</h2>
<div class="rail"><div><small>THÁNG 01/2023</small><h3>Cam kết nhiều năm</h3><p>Microsoft mở rộng hợp tác với OpenAI và cam kết phát triển hạ tầng Azure.</p></div><div><small>QUÝ IV TÀI KHÓA 2026</small><b>41 tỷ USD</b>Chi đầu tư, khoảng hai phần ba cho tài sản ngắn vòng đời như CPU và GPU. Bao gồm cả hạ tầng ngoài AI.</div><div><small>ĐẠI HỘI CỔ ĐÔNG 2026</small><b>88 trung tâm</b>Microsoft cho biết đã bổ sung 88 trung tâm dữ liệu trong năm, gồm cả hạ tầng chuyên cho AI.</div></div>
<div class="vline"><b>Nhận định phải sửa</b><p>Không thể chỉ nhìn vào lượng người dùng phần mềm. Phải tính cả vốn đầu tư, điện năng, khấu hao và mức sử dụng máy chủ khi đánh giá lợi nhuận.</p></div>
<p><b>Giới hạn</b> · Bằng chứng cho thấy doanh nghiệp đã triển khai hạ tầng. Chưa chứng minh AI sinh lời tương ứng hoặc làm tăng năng suất toàn nền kinh tế. Cần đối chiếu doanh thu tăng thêm với chi phí vận hành và khấu hao qua nhiều quý.</p>
${ext('https://blogs.microsoft.com/blog/2023/01/23/microsoftandopenaiextendpartnership/','Cam kết 2023') }${ext(ms,'Chi đầu tư') }${ext(msA,'Triển khai')}</section>
<section class="card"><div class="ey">${icon('bank',19)}NHẬT BẢN · MỐC LỊCH SỬ 19/03/2024</div><h2>BoJ kết thúc khuôn khổ lãi suất âm</h2><p>Thay cho lãi suất âm và kiểm soát đường cong lợi suất, BoJ chuyển trọng tâm sang lãi suất ngắn hạn, mục tiêu qua đêm lúc đó khoảng 0–0,1%.</p><p><b>Nhận định phải sửa</b> · Khi xét giao dịch vay yen để đầu tư nơi khác, phải tính lại chi phí vay và phòng hộ. Quyết định này tự nó chưa chứng minh dòng vốn đã rút khỏi tài sản rủi ro.</p>${ext('https://www.boj.or.jp/en/mopo/mpmdeci/mpr_2024/k240319a.pdf','Quyết định của BoJ')}</section>
<div class="pad warn"><b>Chưa xếp là bước ngoặt</b> · Nguồn cung dầu tháng 11 giảm trong bối cảnh xung đột. Chưa biết mức giảm có kéo dài hoặc có gây thay đổi bền vững về tuyến vận tải. Cần thêm số liệu vận chuyển, sản lượng và tồn kho. ${ext(R[4][7],'IEA')}</div></div>`}


const when=['Quý Fed tăng lãi','Quý đầu tăng sau ít nhất một quý không tăng','Quý Fed hạ lãi','Quý Fed giữ lãi']

function study(qs,ev,len){
 const w=qs.slice(0,-len).map(([d,p,bp],i)=>{
 let prev=i?qs[i-1][2]:25,hit=[bp>0,bp>0&&prev<=0,bp<0,bp===0][ev],r=qs[i+len][1]/p-1
 return {d,p,bp,r,hit,up:r>0,after:qs[i+len]}
 })
 let N=w.length,A=w.filter(v=>v.up).length,S=w.filter(v=>v.hit),B=S.length,C=S.filter(v=>v.up).length
 let prior=A/N,L=C/A,K=(B-C)/(N-A),post=prior*L/(prior*L+(1-prior)*K)
 return {w,N,A,B,C,post}}
const freq=(a,b)=>num(100*a/b,1)+'%'
function vn(){
let rows=[['03/04',1079.28,'03/07',1125.50,'6 → 5,5%'],['25/05',1064.63,'23/08',1172.56,'5,5 → 5%'],['19/06',1105.40,'18/09',1211.81,'5 → 4,5%']]
return `<section class="card"><div class="ey">VN-INDEX · NĂM 2023</div><h2>Sau 90 ngày từ khi NHNN hạ lãi suất tái cấp vốn, VN-Index thay đổi bao nhiêu?</h2><p>Đo từ đóng cửa ngày có hiệu lực tới phiên đầu tiên vào hoặc sau ngày thứ 90 theo lịch. Chưa tính cổ tức.</p><div class="rail">
${rows.map(([d,p,t,q,r],i)=>`<div><small>${d} → ${t}/2023</small><b>${pct((q/p-1)*100)}</b>${num(p)} → ${num(q)} điểm<p>Lãi suất ${r}</p>${ext(src.rates[i],'Quyết định') }${ext(src.stocks[2*i],'Đầu kỳ') }${ext(src.stocks[2*i+1],'Cuối kỳ')}</div>`).join('')}</div>
<div class="pad warn"><b>${rows.filter(x=>x[3]>x[1]).length}/3 khoảng tăng, nhưng chỉ cùng một đợt nới lỏng.</b> Ba khoảng đo chồng lấn. Chưa đủ để công bố xác suất cho lần tiếp theo.</div>
<p><b>Câu hỏi cần phản biện</b> · Nếu chỉ giữ lần hạ đầu tiên mỗi chu kỳ, còn bao nhiêu lần? So với các giai đoạn không hạ lãi có lạm phát, tỷ giá và tăng trưởng tương tự thì kết quả có khác không?</p></section>`}
