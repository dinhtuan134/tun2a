"""Freeze an input vintage, validate model batches, and evaluate only matured calls."""
from analyze import *
import os

def evaluate(log,now):
    # Compare directional calls against observed asset changes, not causal attribution.
    days=sorted(log)
    stats={}
    samples=0
    for n,d in enumerate(days):
        vintage=log[d]
        start=day(d)
        for key,rows in vintage['pred'].items():
            h,i=map(int,key.split('/'))
            target=start+timedelta(days=h)
            if target>now:continue
            group=stats.setdefault(key,dict(n=0,hits=0,independent=0,totalTrust=0))
            scored=False
            for j,values in rows.items():
                k=PRICES[int(j)]
                if k is None or k not in vintage['anchors']:continue
                base=vintage['anchors'][k]
                if (start-day(base[0])).days>5 or not base[1]:continue
                end=next((log[t]['anchors'][k] for t in days[n+1:] if k in log[t]['anchors'] and
                          target<=day(log[t]['anchors'][k][0])<=min(now,target+timedelta(days=5))),None)
                if not end:continue
                level,trust=values
                if level not in ('+','++','-','--'):continue
                move=end[1]/base[1]-1
                if not move:continue
                group['hits']+=int((move>0)==level.startswith('+'))
                group['n']+=1
                group['totalTrust']+=trust
                samples+=1
                scored=True
            if scored and ('next' not in group or d>=group['next']):
                group['independent']+=1
                group['next']=(start+timedelta(days=h)).isoformat()
    return dict(scored=samples,stats={k:v for k,v in stats.items() if v['n']})

def join(ctx,batches,folder):
    results={}
    for b in batches:
        if b['cut']!=ctx['cut']:raise ValueError('Mixed input dates')
        for key,a in b['results'].items():
            h,i=map(int,key.split('/'))
            if not (h in DAYS and 0<=i<12 and key not in results):raise ValueError('Unexpected output')
            if not all(safe(a[k]) for k in ('state','priced','pro','con')):raise ValueError('Invalid analysis')
            for j,c in a['cells'].items():
                if not (int(j) in assets(i) and check(c,a['evidence'])):raise ValueError('Invalid cell')
            results[key]=a
    count=sum(len(v['cells']) for v in results.values())
    if not count:raise ValueError('No usable AI results')
    old=load(folder/'matrix.json') if (folder/'matrix.json').exists() else None
    if old and old['cut']>=ctx['cut']:raise ValueError('Out of order')
    if old and count<old['count']:
        raise ValueError('Incomplete update: retain previous complete vintage')
    now=clock()
    anchors={k:ctx['history'][k][-1] for k in PRICES if k and ctx['history'].get(k)}
    ledger=folder/'matrix-outcomes.json'
    history=load(ledger) if ledger.exists() else {}
    # First call each VN day only for scoring. Full intraday snapshots live in Git history.
    history.setdefault(now.date().isoformat(),dict(anchors=anchors,at=now.isoformat(),
        pred={k:{j:[c['dir'],c['trust']] for j,c in a['cells'].items()} for k,a in results.items()}))
    report=evaluate(history,now.date())
    archive=dict(version=1,cut=ctx['cut'],at=now.isoformat(),signal=ctx['signal'],model=MODEL,cause=ctx['cause'],
        count=count,rows=results,anchors=anchors,test=report,knowledge=ctx['lenses'],
        prior={k:{j:c['dir'] for j,c in a['cells'].items()} for k,a in old['rows'].items()} if old else {})
    save(ledger,history)
    save(folder/'matrix.json',archive)
    print('AI cells',count,'of 304. Mature comparisons',report['scored'])
    return count
if __name__=='__main__':
    folder=Path('data')
    if sys.argv[1]=='prepare':
        ctx=prepare(folder,os.getenv('GITHUB_EVENT_NAME')=='workflow_dispatch')
        if ctx: save('context.json',ctx)
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:
            print('due='+('true' if ctx else 'false'),file=f)
        print('Reason:',ctx['cause'] if ctx else 'No new material input')
    else:
        join(load('context.json'),[load(f) for f in Path('out').glob('batch-*.json')],folder)
