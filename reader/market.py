"""Public, dated observations. Append only completed quarters to the study."""
import csv, json, math, calendar, subprocess, re
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone, timedelta
from pathlib import Path


ROOT = Path(__file__).resolve().parent
VN = 'https://api-finfo.vndirect.com.vn/v4/vnmarket_prices?sort=date:desc&q=code:VNINDEX&size=2'
KEYS = ['CBBTCUSD','SP500','DFEDTARL','DFEDTARU','VNINDEX','UNRATE','DEXCHUS','DCOILBRENTEU']

MONTHLY = {'PAYEMS','PCEPI','PCEPILFE','UNRATE','CIVPART','EMRATIO','CPIAUCSL','CPILFESL'}
KEYS += ['ECBDFR','PAYEMS','PCEPI','PCEPILFE','DGS2','DFII10','DTWEXBGS','DEXUSEU','VIXCLS','NASDAQ100','CIVPART','EMRATIO','CPIAUCSL','CPILFESL']

EIA_URL='https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_nus_w.htm'
ECB_URL='https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml'

def fetch_text(url):
    return subprocess.check_output(['curl','-fsSL','--max-time','30','--retry','1',
                                     '--max-filesize','2000000',url],timeout=70).decode('utf-8-sig')

def inventory(html):
    # Keep complete weekly columns only. Units reported by EIA are thousand barrels.
    dates=[datetime.strptime(d,'%m/%d/%y').date() for d in re.findall(r'<th[^>]*>\s*(\d\d/\d\d/\d\d)\s*</th>',html,re.I)]
    if len(dates)<2 or dates!=sorted(set(dates)) or (dates[-1]-dates[-2]).days!=7:
        raise ValueError('Unexpected EIA dates')
    table={}
    for key,name in [('US_CRUDE','Commercial Crude Oil (Excl. Lease Stock)'),('US_GAS','Total Motor Gasoline'),('US_DIST','Distillate Fuel Oil')]:
        line=html.split('>'+name+'</td>',1)[1].split('class="DataHist"',1)[0]
        vals=[int(v.replace(',','')) for v in re.findall(r'<td[^>]*>\s*([0-9,]+)\s*</td>',line,re.I)]
        if len(vals)!=len(dates) or min(vals)<=0: raise ValueError('Unexpected EIA data')
        table[key]=dict(zip(dates,vals))
    return table

def ecb_fx(xml):
    out={'ECB_EURUSD':{},'ECB_USDCNY':{}}
    for day in ET.fromstring(xml).iter():
        if 'time' not in day.attrib: continue
        d=date.fromisoformat(day.attrib['time'])
        rates={c.attrib['currency']:float(c.attrib['rate']) for c in day if 'currency' in c.attrib}
        if not all(math.isfinite(rates[k]) and rates[k]>0 for k in ['USD','CNY']): continue
        out['ECB_EURUSD'][d]=rates['USD']
        out['ECB_USDCNY'][d]=round(rates['CNY']/rates['USD'],6)
    if not out['ECB_EURUSD']: raise ValueError('No usable rates')
    return out

def extra(url,parser):
    try:
        data=parser(fetch_text(url))
        if any(not v or max(v)>datetime.now(timezone.utc).date() for v in data.values()):
            raise ValueError('Invalid date')
        return data
    except Exception as error:
        print('::warning::',parser.__name__,type(error).__name__)
        return {}

def download(key):
    try:
        url = VN if key=='VNINDEX' else 'https://fred.stlouisfed.org/graph/fredgraph.csv?id='+key
        body=fetch_text(url)
        if key=='VNINDEX':
            now=datetime.now(timezone(timedelta(hours=7)))
            rows=[(x['date'],x['close']) for x in json.loads(body)['data']
                  if x['code']==key and x['floor']=='HOSE' and
                  (x['date']<now.date().isoformat() or (x['date']==now.date().isoformat() and now.hour>=16))]
        else:
            rows=[(x['observation_date'],x[key]) for x in csv.DictReader(body.splitlines()) if x[key].strip() not in ('','.')]
        values={date.fromisoformat(d):float(v) for d,v in rows if d>='2025-10-01' and math.isfinite(float(v))}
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
                window=15 if key in MONTHLY else 390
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
        oil=pool.submit(extra,EIA_URL,inventory)
        fx=pool.submit(extra,ECB_URL,ecb_fx)
        data=dict(zip(KEYS,pool.map(download,KEYS)))
        data.update(oil.result())
        data.update(fx.result())
    if not any(data.values()): raise SystemExit('No new observations')
    result=build(data,json.loads(path.read_text()) if path.exists() else {})
    path.write_text(json.dumps(result)+'\n')
