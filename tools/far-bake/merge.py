# after baking one large island: put its rows into what was there (rows are known by the seed in their signature; one line each)
import sys,re
T=sys.argv[1]
def rows(p):
    L=open(p).read().split('\n'); a=next(i for i,l in enumerate(L) if l.startswith('const ')); return L[:a+1],[l.rstrip(',') for l in L[a+1:] if l.startswith('[')]
f='js/islands/shapes-baked.js'; h,N=rows(f); _,O=rows(T+'/shapes0.js'); k=lambda r:(re.match(r'\["(-?\d+)\|',r)[1], '|far"' in r[:200])
D={k(r):r for r in N}; done=set(); out=[]
for r in O: out.append(D.get(k(r),r)); done.add(k(r))
out+=[r for r in N if k(r) not in done]
open(f,'w').write('\n'.join(h)+'\n'+',\n'.join(out)+'\n];\n'); print('merged',len(N),'of',len(out))
