"""Fetch public RSS metadata. This job never edits matrix opinions or forecasts."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html import unescape
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent
SOURCES = json.loads((ROOT / 'sources.json').read_text(encoding='utf8'))

def utc(value):
    try:
        dt = parsedate_to_datetime(value)
    except (ValueError, TypeError, OverflowError):
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except (TypeError, ValueError):
            return None
    if dt.tzinfo is None:
        return None
    return dt.astimezone(timezone.utc).isoformat()

def allowed(url, host):
    u = urlsplit(url)
    return (u.scheme in ('http','https') and not u.username and
            (u.hostname == host or (u.hostname or '').endswith('.'+host)))

def parse(xml, source):
    if b'<!ENTITY' in xml.upper():
        raise ValueError('Unsafe XML')
    root = ET.fromstring(xml)
    found = {}
    for item in root.iter():
        if item.tag.split('}')[-1] not in ('item','entry'):
            continue
        fields = {}
        for child in item:
            key = child.tag.split('}')[-1]
            if key == 'link' and child.get('rel', 'alternate') != 'alternate':
                continue
            fields[key] = (child.get('href') or ''.join(child.itertext())).strip()
        title = ' '.join(re.sub('<[^>]*>', ' ', unescape(fields.get('title',''))).split())[:300]
        href = fields.get('link')
        if not href or not title:
            continue
        url = urljoin(source['url'], href).split('#')[0]
        if not allowed(url, source['host']):
            continue
        stamp = next((fields[k] for k in ('pubDate','date','published','updated') if fields.get(k)), '')
        found[url] = dict(title=title, url=url, published=utc(stamp))
    return sorted(found.values(),key=lambda it:it['published'] or '',reverse=True)[:8]

def fetch_rows(source,suffix=''):
    rows = []
    try:
        url=source['url']+suffix
        req = Request(url, headers={'Cache-Control':'no-cache', 'User-Agent':'Tun2a/1.0 (personal RSS reader)', 'Accept':'application/rss+xml, application/xml, text/xml, */*'})
        with urlopen(req, timeout=20) as response:
            body = response.read(4_000_001)
            if len(body)>4_000_000 or not allowed(response.url,source['host']):
                raise ValueError('Unexpected response')
        rows = parse(body, source)
        if not rows: print('::warning::'+source['host']+' no valid articles')
    except Exception as err:
        print('::warning::'+source['host']+' '+type(err).__name__)
    return rows

def collect(source):
    rows=fetch_rows(source)
    if source['host']=='vnexpress.net':
        # Regional RSS caches sometimes drop a recently published story.
        extra=fetch_rows(source,'?ts='+str(int(datetime.now(timezone.utc).timestamp())))
        merged={}
        for row in rows+extra:
            prior=merged.get(row['url'])
            if not prior or (row['published'] or '')>(prior['published'] or ''):
                merged[row['url']]=row
        rows=sorted(merged.values(),key=lambda row:row['published'] or '',reverse=True)[:8]
    print(source['host'], len(rows))
    return dict(source, items=rows)

if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        feeds=list(pool.map(collect,SOURCES))
    if not any(f['items'] for f in feeds):
        raise SystemExit('No usable feeds. Preserve the previous deployment.')
    previous=ROOT/'website'/'news.json'
    if previous.exists():
        saved=json.loads(previous.read_text())
        by_url={f['url']:f for f in saved['feeds']}
        for feed in feeds:
            last=by_url.get(feed['url'])
            if last and last['items'] and (not feed['items'] or
                    (feed['items'][0]['published'] or '')<(last['items'][0]['published'] or '')):
                if feed['items']:
                    print('::warning::'+feed['host']+' latest publication predates saved feed')
                feed.update(items=last['items'],cachedAt=last.get('cachedAt',saved['checked']))
    out=dict(checked=datetime.now(timezone.utc).isoformat(),feeds=feeds)
    (ROOT/'website'/'news.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf8')

