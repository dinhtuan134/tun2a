"""Public, dated observations. Append only completed quarters to the study."""
import csv, json, math, calendar, subprocess
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone, timedelta
from pathlib import Path


ROOT = Path(__file__).resolve().parent
VN = 'https://api-finfo.vndirect.com.vn/v4/vnmarket_prices?sort=date:desc&q=code:VNINDEX&size=2'
KEYS = ['CBBTCUSD','SP500','DFEDTARL','DFEDTARU','VNINDEX','UNRATE','DEXCHUS','DCOILBRENTEU']

MONTHLY = {'UNRATE','CIVPART','EMRATIO','CPIAUCSL','CPILFESL'}
KEYS += ['DGS2','DFII10','DTWEXBGS','DEXUSEU','VIXCLS','NASDAQ100','CIVPART','EMRATIO','CPIAUCSL','CPILFESL']

def download(key):
    try:
        url = VN if key=='VNINDEX' else 'https://fred.stlouisfed.org/graph/fredgraph.csv?id='+key
        body=subprocess.check_output(['curl','-fsSL','--max-time','30','--retry','1',
                                      '--max-filesize','2000000',url],timeout=70).decode('utf-8-sig')
        if key=='VNINDEX':
            now=datetime.now(timezone(timedelta(hours=7)))
            rows=[(x['date'],x['close']) for x in json.loads(body)['data']
                  if x['code']==key and x['floor']=='HOSE' and
                  (x['date']<now.date().isoformat() or (x['date']==now.date().isoformat() and now.hour>=16))]
        else:
            rows=[(x['observation_date'],x[key]) for x in csv.DictReader(body.splitlines()) if x[key].strip() not in ('','.')]
        values={date.fromisoformat(d):float(v) for d,v in rows if d>='2025-12-31' and math.isfinite(float(v))}
        if not values or max(values)>datetime.now(timezone.utc).date(): raise ValueError()
        print(key,max(values))
        return values
    except Exception as e:
        print('::warning::',key,type(e).__name__)
        return {}

def build(data,old):
    latest=old.get('latest',{}).copy()
    history=old.get('history',{}).copy()
    for key,values in data.items():
        if not values: continue
        d=max(values)
        if d.isoformat()>=latest.get(key,[''])[0]:
            if key in MONTHLY|{'DCOILBRENTEU','DEXCHUS','DEXUSEU','NASDAQ100','VIXCLS','DTWEXBGS','SP500','CBBTCUSD'}:
                if values[d]<=0 or (key in {'UNRATE','CIVPART','EMRATIO'} and values[d]>100): continue
            if key in ('UNRATE','DEXCHUS','DCOILBRENTEU'):
                if not values[d]>0 or (key=='UNRATE' and values[d]>100):continue
                prev=max((day for day in values if day<d),default=None)
                latest.pop(key+'_PREV',None)
                if prev and (key!='UNRATE' or (d-prev).days<=31):
                    latest[key+'_PREV']=[prev.isoformat(),values[prev]]
            latest[key]=[d.isoformat(),values[d]]
            if key not in ('DFEDTARL','DFEDTARU','VNINDEX'):
                window=4 if key in MONTHLY else 16
                history[key]=[[day.isoformat(),values[day]] for day in sorted(values)[-window:]]
    quarters=[]
    upper=data['DFEDTARU']
    prev=date(2025,12,31)
    while prev in upper:
        y,m=prev.year+(prev.month==12),prev.month%12+3
        end=date(y,m,calendar.monthrange(y,m)[1])
        if end not in upper or end not in data['CBBTCUSD'] or end>=datetime.now(timezone.utc).date(): break
        sp=data['SP500']
        if not sp or max(sp)<end and not (end.weekday()>=5 and (end-max(sp)).days==end.weekday()-4): break
        session=max((d for d in sp if d<=end),default=None)
        if not session or (end-session).days>4: break
        bp=round((upper[end]-upper[prev])*100)
        quarters.append([[end.isoformat(),data['CBBTCUSD'][end],bp],[session.isoformat(),sp[session],bp]])
        prev=end
    if len(quarters)<len(old.get('quarters',[])): quarters=old['quarters']
    return dict(latest=latest,quarters=quarters,history=history)

if __name__=='__main__':
    path=ROOT/'website'/'market.json'
    with ThreadPoolExecutor(max_workers=5) as pool:
        data=dict(zip(KEYS,pool.map(download,KEYS)))
    if not any(data.values()): raise SystemExit('No new observations')
    result=build(data,json.loads(path.read_text()) if path.exists() else {})
    path.write_text(json.dumps(result)+'\n')
