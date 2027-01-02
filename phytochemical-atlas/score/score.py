"""Nigeria Phytochemical Atlas: crop readiness score, protocol 1.0.
  python score.py            recompute scores from counts.csv
  python score.py --fetch    repeat the OpenAlex searches (needs internet; writes counts_new.csv, sample_new.csv
                             and scores_new.csv, and leaves the published files alone)
  python score.py --compare  show which plants changed between scores.csv and scores_new.csv
Standard library only. Counts can rise over time as databases add older papers."""
import csv,json,os,re,sys,time,urllib.parse,urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PR=json.load(open('protocol.json',encoding='utf8'));DIM=['market','growing','pressure']
norm=lambda t:re.sub(r'[^a-z0-9]+',' ',re.sub(r'<[^>]+>','',(t or '').lower())).strip()
quote=lambda a:'('+' OR '.join(f'"{x}"' for x in a)+')'
def url(plant,dim):
    q=quote(PR['names'].get(plant,[plant]))+' AND '+quote(PR['words'][dim])
    return 'https://api.openalex.org/works?filter=title.search:'+urllib.parse.quote(q)+',publication_year:%3C2027&per-page=200&select=id,title,publication_year'
def get(u):
    key=os.environ.get('OPENALEX_API_KEY');u+='&api_key='+key if key else ''
    for wait in (2,10,0):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'phytochemical-atlas-score/1.0'}),timeout=60))
        except Exception as e:
            if not wait: sys.exit(f'OpenAlex did not answer: {e}. Nothing was saved. Try again later, or set OPENALEX_API_KEY.')
            time.sleep(wait)
def fetch(rows):
    """Counts duplicates of a title once. The Europe PMC and off-topic columns are blanked: this run does not repeat them."""
    titles=[]
    for r in rows:
        for d in DIM:
            j=get(url(r['plant'],d));seen={}
            for x in j['results']: seen.setdefault(norm(x['title']),x)
            r[d+'_raw'],r[d]=j['meta']['count'],len(seen);r[d+'_clean']=r[d+'_epmc']=''
            titles+=[(x['id'].split('/')[-1],r['plant'],d,x['title']) for x in seen.values()];time.sleep(.3)
    write('counts_new.csv',rows);titles.sort();step=max(1,len(titles)//60)
    write('sample_new.csv',[dict(openalex_id=a,plant=b,search=c,title=t,on_topic_yes_no='') for a,b,c,t in titles[::step][:60]])
def write(name,rows):
    with open(name,'w',newline='',encoding='utf8') as f: w=csv.DictWriter(f,list(rows[0]));w.writeheader();w.writerows(rows)
def pts(n,cut): return sum(int(n)>=c for c in cut)
def score(r,suffix='',cut=(1,3,10)):
    m,g=(pts(r[d+suffix],cut) for d in DIM[:2])
    p=(r['red_list'] in('NT','VU','EN','CR'))+bool(re.search('root|bark',r['part_used'],re.I))+(int(r['pressure'+suffix])>=1)
    return m,g,p,m+g+p
def ranks(s): return {k:1+sum(x>v for x in s.values()) for k,v in s.items()}
def group(t): return 1 if t>=7 else 2 if t>=4 else 3
def spearman(a,b):
    def mid(v): return [sum(y>x for y in v)+(sum(y==x for y in v)+1)/2 for x in v]
    a,b=mid(a),mid(b);n=len(a);ma,mb=sum(a)/n,sum(b)/n
    return sum((x-ma)*(y-mb) for x,y in zip(a,b))/(sum((x-ma)**2 for x in a)*sum((y-mb)**2 for y in b))**.5
VERS={'main':('',(1,3,10)),'off-topic titles removed':('_clean',(1,3,10)),'easier cut-offs 1, 2, 5':('',(1,2,5)),'harder cut-offs 1, 5, 20':('',(1,5,20))}
def run(rows):
    vers={v:a for v,a in VERS.items() if not a[0] or rows[0]['market'+a[0]]!=''}
    T={v:{r['plant']:score(r,*a)[3] for r in rows} for v,a in vers.items()};R={v:ranks(t) for v,t in T.items()};out=[]
    for r in rows:
        k=r['plant'];m,g,p,t=score(r);gs={group(T[v][k]) for v in T}
        out.append(dict(plant=k,market_points=m,growing_points=g,pressure_points=p,total=t,rank=R['main'][k],rank_best=min(R[v][k] for v in R),rank_worst=max(R[v][k] for v in R),group=group(t),stable='yes' if len(gs)==1 else 'no'))
    return sorted(out,key=lambda x:(-x['total'],x['plant'])),T
def read(name): return list(csv.DictReader(open(name,encoding='utf8')))
def compare(a='scores.csv',b='scores_new.csv'):
    A,B=({x['plant']:x for x in read(f)} for f in (a,b));ch=[p for p in A if A[p]['total']!=B[p]['total']]
    for p in ch: print(p,A[p]['total'],'->',B[p]['total'])
    print(len(A)-len(ch),'of',len(A),'plants kept the same score');return A,ch
if __name__=='__main__':
    if '--compare' in sys.argv: compare();sys.exit()
    rows=read('counts.csv');new='--fetch' in sys.argv
    if new: fetch(rows)
    out,T=run(rows);write('scores_new.csv' if new else 'scores.csv',out)
    print('plant | market | growing | pressure | total | rank | best | worst | group | stable')
    for o in out: print(*o.values(),sep=' | ')
    P=list(T['main'])
    for v in list(T)[1:]: print('rank agreement, main v',v,round(spearman([T['main'][p] for p in P],[T[v][p] for p in P]),2))
    if not new:
        for d in DIM: print('OpenAlex v Europe PMC,',d,round(spearman([int(r[d]) for r in rows],[int(r[d+'_epmc']) for r in rows]),2))
