# melts every exported island down (simplify.cpp), two at a time.   python3 melt.py <dir> <simplify>
# The middle level of a part gets what it needs: first all the same, then more where much was lost (cliffs with ledges, a village), less where nothing was
import json,sys,re,subprocess
from concurrent.futures import ThreadPoolExecutor
D,S=sys.argv[1:3]; M=json.load(open(D+'/meta.json'))
def run(i,n): r=subprocess.run([S,f'{D}/{i}.bin',f'{D}/{i}.far',str(n),'6' if i[-1]=='m' else '1'],capture_output=True,text=True,check=True).stdout; return float(re.search(r'err (\S+)',r)[1])
def one(m):
    i=str(m['i']); t=i[-1]; m['net']=t in 'mf'
    if t=='f': n=560; e=run(i,n)
    elif t=='m':
        n=14000; e=run(i,n) # (seen from 90 m on, and from nearer as long as the real one is not built: trees keep their trunks, houses their windows)
    else: n=round(1500*max(1,m['len']/330)*(1.25 if m['len']>700 else 1)); e=run(i,n)
    print(i,m['name'],n,'err',e)
with ThreadPoolExecutor(2) as X: list(X.map(one,M))
json.dump(M,open(D+'/meta.json','w'))
