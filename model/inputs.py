"""Public sources only. No paths or requests supplied by an LLM."""
from datetime import datetime,timedelta,timezone,date
from pathlib import Path
import html, json, re, subprocess, hashlib, sys
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
BASE=Path(__file__).resolve().parent
sys.path.insert(0,str(BASE.parent/'reader'))
import market
VN=timezone(timedelta(hours=7))
DAYS=[7,30,90,365]
ASSETS=['VN-Index','Giá nhà VN','Vàng giao ngay','Bitcoin','S&P 500','DXY','Brent','Giá trái phiếu Mỹ 10 năm','Đồng kim loại','Nasdaq 100']
PRICES=['VNINDEX',None,'XAUUSD','CBBTCUSD','SP500','DXY','DCOILBRENTEU',None,None,'NASDAQ100']
NEED=['DFEDTARU DGS2 DFII10','CPIAUCSL CPILFESL PCEPILFE','ECBDFR ECB_EURUSD','ECB_USDCNY DEXCHUS','DCOILBRENTEU US_CRUDE US_GAS','VNINDEX ECB_USDCNY','VNINDEX','VNINDEX DCOILBRENTEU','VNINDEX ECB_USDCNY','DCOILBRENTEU VIXCLS US_CRUDE','NASDAQ100 SP500 DFII10','UNRATE PAYEMS CIVPART EMRATIO']
TOPICS=[r'\bfed\b|fomc|lợi suất|tín phiếu',r'\bcpi\b|\bpce\b|inflation|lạm phát',r'\becb\b|châu âu|euro',r'trung quốc|china|pmi|pboc',r'\bdầu\b|brent|opec|oil\b',r'nhnn|ngân hàng nhà nước|vnd',r'tín dụng|cho vay|giải ngân',r'giá cả|cpi|lạm phát',r'xuất khẩu|thuế quan|nhập khẩu',r'hormuz|iran|chiến tranh|ngừng bắn|tấn công',r'\bai\b|gpu|nvidia|chip|dữ liệu|bán dẫn',r'thất nghiệp|unemployment|payroll|việc làm|lao động']
EXTRA={'DGS10':'Lợi suất Mỹ 10 năm %','T10YIE':'Lạm phát hòa vốn 10 năm %','BAMLH0A0HYM2':'Chênh lệch lợi suất HY %','ICSA':'Đơn trợ cấp lần đầu Mỹ','DFF':'Fed funds hiệu dụng %','T10Y2Y':'Độ dốc 10Y-2Y','WALCL':'Tổng tài sản Fed, triệu USD','DEXJPUS':'JPY mỗi USD','PCOPPUSDM':'Đồng USD/tấn theo tháng','INDPRO':'Sản lượng công nghiệp Mỹ','M2SL':'M2 Mỹ tỷ USD','T5YIE':'Lạm phát hòa vốn 5 năm %','DCOILWTICO':'WTI USD/thùng'}
URLS={'VNINDEX':market.VN,'XAUUSD':'https://api.gold-api.com/price/XAU','DXY':'https://finance.yahoo.com/quote/DX-Y.NYB/'}
def load(p):
    return json.loads(Path(p).read_text())
def save(p,d):
    Path(p).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
def clock():
    return datetime.now(VN).replace(microsecond=0)
def day(s):
    return date.fromisoformat(s[:10])
def quotes(sym):
    try:
        url='https://query1.finance.yahoo.com/v8/finance/chart/'+quote(sym)+'?range=2y&interval=1d'
        data=json.loads(subprocess.check_output(['curl','-fsSL','-A','Mozilla/5.0','--max-time','15',url], timeout=20))['chart']['result'][0]
        assert data['meta']['symbol']==sym
        return [[datetime.fromtimestamp(t,timezone.utc).date().isoformat(),round(float(p),4)]
                for t,p in zip(data['timestamp'],data['indicators']['quote'][0]['close'])
                if p and p>0 and t<clock().timestamp()-86400]
    except Exception:
        return []
def minutes(item):
    # Obtain the actual dated statement rather than inferring tone from a headline.
    m=re.search(r'/monetary(\d{8})a\.htm$',item['url'])
    if not m: return
    press='https://www.federalreserve.gov/newsevents/pressreleases/monetary'+m[1]+'a.htm'
    try:
        link=re.search(r'fomcminutes(\d{8})\.htm',market.fetch_text(press),re.I)
        if not link:return
        url='https://www.federalreserve.gov/monetarypolicy/fomcminutes'+link[1]+'.htm'
        body=market.fetch_text(url)
        paras=[' '.join(html.unescape(re.sub('<[^>]*>',' ',s)).split()) for s in re.findall(r'<p\b[^>]*>(.*?)</p>',body,re.S|re.I)]
        picked=[]
        for pattern in [r'all participants supported|participants .*target range for the federal funds rate',r'50 basis points|1/2 percentage point|half percentage point',r'market participants .*expect|market.implied path|futures.*implied|options.implied']:
            for p in paras:
                s=next((s for s in re.split(r'(?<=[.!?])\s+',p) if re.search(pattern,s,re.I)),None)
                if s and s not in picked:
                    picked.append(s[:350]);break
        if picked:
            item.update(url=url,extract=' '.join(picked))
    except Exception as err:
        print('Minutes unavailable',type(err).__name__)
def stories(news,tg,now):
    entries=[]
    for f in news['feeds']:
        for row in f['items']:
            if not row.get('published'): continue
            stamp=datetime.fromisoformat(row['published'].replace('Z','+00:00'))
            if not timedelta()<=now-stamp<=timedelta(days=40): continue
            entries.append(dict(source=f['host'],date=stamp.astimezone(VN).isoformat()[:16],title=row['title'],url=row['url']))
    for t in tg['items']:
        stamp=datetime.fromtimestamp(t['published']/1000,VN)
        if timedelta()<=now-stamp<=timedelta(days=4):
            entries.append(dict(source='Telegram',date=stamp.isoformat()[:16],title=t['title'],url=t['url']))
    return sorted(entries,key=lambda x:x['date'],reverse=True)
def trigger(now,news,tg,entries,m,prior):
    important=[e['url'] for e in entries if e['source'] not in ['Telegram','vnexpress.net'] or re.search(r'FOMC|CPI\b|PCE\b|lãi suất|tăng thuế|cắt giảm sản lượng|ngừng bắn|phong tỏa|khẩn cấp|payroll|thất nghiệp|phá sản|cấm xuất khẩu',e['title'],re.I)]
    sig={k:m['latest'].get(k) for k in ['DFEDTARU','UNRATE','ECBDFR','CPIAUCSL','PAYEMS','PCEPILFE']}
    state=dict(urls=important,macro=sig,rss=news['checked'],mac=tg['exportedAt'])
    if not prior:return 'initial',state
    before=prior['signal']
    age=now-datetime.fromisoformat(prior['cut'])
    ready=datetime.fromtimestamp(tg['exportedAt']/1000,VN).date()==now.date()
    if ready and news['checked']!=before['rss'] and datetime.fromisoformat(news['checked']).astimezone(VN).date()==now.date():
        return 'daily',state
    if age>=timedelta(minutes=45) and (set(important)-set(before['urls']) or sig!=before['macro']):
        return 'event',state
    if age>=timedelta(hours=3):
        for k in ['CBBTCUSD','SP500','DCOILBRENTEU','VNINDEX','NASDAQ100']:
            old=prior['anchors'].get(k)
            if old and k in m['latest'] and abs(m['latest'][k][1]/old[1]-1)>=.035:return 'move',state
    return '',state
def public_facts():
    # Read only the public site's existing measurements and attribution, never old signs or hypotheses.
    code=Path('now.js').read_text()
    src=json.JSONDecoder().raw_decode(code.split('const src=',1)[1])[0]
    items=code.split('const R=[',1)[1].strip().splitlines()[:12]
    facts=[]
    for i,row in enumerate(items):
        name,measure,_,text=re.findall(r"'([^']*)'",row)[:4]
        ref,label=row.rstrip(',]').rsplit(',',2)[-2:]
        url=src[ref[4:]] if ref.startswith('src.') else ref.strip("'")
        if ref.startswith('fed('):url='https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm'
        if not url.startswith('https://'):raise ValueError('Missing public reference')
        facts.append(dict(name=name,text=(measure+' · ' if i!=11 else '')+text,label=label.strip("'"),url=url,
                          reviewed='2026-12-29' if 5<=i<=8 else '2026-12-31'))
    return facts

def prepare(folder,force=False):
    now=clock()
    news,tg,m=load(folder/'news.json'),load('telegram.json'),load(folder/'market.json')
    prior=load(folder/'matrix.json') if (folder/'matrix.json').exists() else None
    entries=stories(news,tg,now)
    cause,state=trigger(now,news,tg,entries,m,prior)
    if not cause and not force:return None
    for e in entries:
        if e['source']=='federalreserve.gov' and 'minutes' in e['title'].lower():
            minutes(e);break
    history=m['history']
    try:
        gold=json.loads(market.fetch_text(URLS['XAUUSD']))
        stamp=datetime.fromisoformat(gold['updatedAt'].replace('Z','+00:00'))
        if gold['symbol']=='XAU' and gold['currency']=='USD' and 0<float(gold['price'])<1e6 and timedelta()<=clock()-stamp<timedelta(days=3):
            history['XAUUSD']=[[stamp.date().isoformat(),round(float(gold['price']),3)]]
    except Exception:print('Spot gold unavailable')
    with ThreadPoolExecutor(4) as pool:
        for k,rows in zip(['DXY'],pool.map(quotes,['DX-Y.NYB'])):
            if rows: history[k]=rows
        for k,rows in zip(['DGS10','VNINDEX'],pool.map(market.download,['DGS10','VNINDEX'])):
            if rows: history[k]=[[d.isoformat(),v] for d,v in sorted(rows.items())][-390:]
    for k,v in m['latest'].items():
        if not k.endswith('_PREV') and (not history.get(k) or history[k][-1][0]<v[0]):
            history.setdefault(k,[]).append(v)
    history={k:[x for x in v if x[0]<=now.date().isoformat()] for k,v in history.items()}
    clips=json.loads(Path('stele-refs.js').read_text().split('const stClips=')[1].strip().rstrip(';'))
    return dict(cut=clock().isoformat(),cause=cause or 'manual',signal=state,history=history,
                entries=entries,clips=clips,lenses=dict(core=['phản ứng liên thị trường theo thời gian','phản ứng chính sách','tách cấu phần và kỳ so sánh'],focus=[[] for _ in range(12)],methods=3),facts=public_facts(),
                feedback=prior.get('test',{}).get('stats',{}) if prior else {})
def point(k,rows,h):
    if not rows:return None
    end,v=rows[-1]
    target=day(end)-timedelta(days=h)
    prev=next((r for r in reversed(rows[:-1]) if day(r[0])<=target),None)
    text=EXTRA.get(k,k)+' '+end+' = '+str(v)
    if prev and (target-day(prev[0])).days<= (35 if k in market.MONTHLY or k=='PCOPPUSDM' else 8):
        text+=' so với '+str(prev[1])+' ('+prev[0]+')'
    link=URLS.get(k,'https://fred.stlouisfed.org/series/'+k)
    if k.startswith('ECB_'):link=market.ECB_URL
    if k.startswith('US_'):link=market.EIA_URL
    return dict(text=text,url=link)
def evidence(ctx,i,assets,h,extra):
    rows=ctx['history']
    fact=ctx['facts'][i]
    ev={'S':dict(text=fact['label']+' · '+fact['text'],url=fact['url'])} if (day(ctx['cut'])-day(fact['reviewed'])).days<=45 else {}
    series=NEED[i].split()+['DGS2','DFII10','VIXCLS','SP500']+[PRICES[j] for j in assets]+list(extra)
    if 5 in assets:series+=['ECB_EURUSD','DTWEXBGS']
    if 7 in assets:series+=['DGS10']
    for k in dict.fromkeys(series):
        p=point(k,extra.get(k) or rows.get(k),h) if k else None
        if p:ev[k]=p
    relevant=[e for e in ctx['entries'] if re.search(TOPICS[i],e['title'],re.I) or
              (i==0 and e['source']=='federalreserve.gov') or (i==2 and e['source']=='ecb.europa.eu')]
    official=[x for x in relevant if x['source']!='Telegram']
    tg=[x for x in relevant if x['source']=='Telegram']
    for n,e in enumerate(official[:3]+tg[:2]):
        ev['N'+str(n)]=dict(text=e['date']+' '+e['source']+' '+e['title'],url=e['url'])
        if e.get('extract'):ev['N'+str(n)]['detail']=e['extract']
    return ev
