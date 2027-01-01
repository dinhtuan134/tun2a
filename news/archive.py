"""Merge only public Telegram fields. No Mac credentials, private store, or network."""
import json, re, subprocess, sys
from pathlib import Path

def git(*args):
    return subprocess.check_output(['git', *args]).decode()

def merge(snapshots, prior=None):
    prior = prior or {}
    index = {}
    exported = latest = 0
    last = prior.get('through')
    total = prior.get('snapshots', 0)
    if prior:
        index = {x['url']:x for x in prior['items']}
        exported, latest = prior['exportedAt'],prior['latestTelegramAt']
    for sha, data in snapshots:
        stamp, observed = data['exportedAt'],data['latestTelegramAt']
        if not (isinstance(stamp,int) and isinstance(observed,int) and 946684800000 < observed <= stamp + 600000 < 4102444800000):
            raise ValueError('Invalid feed timestamp')
        if not data['items']:
            raise ValueError('Missing items')
        for x in data['items']:
            ref = re.fullmatch(r'https://t\.me/([a-zA-Z0-9_]{3,64})/(\d{1,18})',x['url'])
            if not ref or ref[1].lower() != x['channel'].lower() or not isinstance(x['title'],str) or not x['title'].strip() or not (946684800000 < x['published'] <= observed + 600000):
                raise ValueError('Invalid public headline')
            key = x['url'].lower()
            row = dict(url=key,channel=ref[1].lower(),published=x['published'],title=x['title'].strip()[:2000],topic=(x.get('topic') or 'Chưa phân loại')[:90],pending=x.get('pending') is not False)
            if stamp >= exported or key not in index:
                index[key] = row
        exported, latest = max(exported,stamp),max(latest,observed)
        last = sha
        total += 1
    if not index:
        raise ValueError('No public Telegram messages')
    return dict(exportedAt=exported,latestTelegramAt=latest,through=last,snapshots=total,items=sorted(index.values(),key=lambda x:(-x['published'],x['url'])))

def main(path):
    prior = json.loads(path.read_text()) if path.is_file() and path.stat().st_size else {}
    start = prior.get('through','')
    if start and not re.fullmatch('[a-f0-9]{40}',start):
        raise ValueError('Bad archive cursor')
    rev = start+'..HEAD' if start else 'HEAD'
    commits = git('log','--reverse','--format=%H',rev,'--','telegram.json').splitlines()
    result = merge(((sha,json.loads(git('show',sha+':telegram.json'))) for sha in commits),prior)
    print(len(commits),'exports merged,',len(result['items']),'unique public posts')
    path.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')

if __name__=='__main__':
    main(Path(sys.argv[1]))
