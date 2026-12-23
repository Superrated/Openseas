# the clouds of render/clouds.js: heaped from blobs, cut flat underneath, melted down to big facets.  python3 tools/clouds/bake.py  (needs numpy, scikit-image)
import numpy as np, heapq, base64, json, sys, os
from skimage.measure import marching_cubes
rng=np.random.default_rng(12)
def field(bl,X,Y,Z,k=.016):
    acc=0
    for (x,y,z,r,sy) in bl:
        d=np.sqrt((X-x)**2+((Y-y)/sy)**2+(Z-z)**2)-r
        acc=acc+np.exp(np.clip(-d/k,-60,60))
    return -k*np.log(acc+1e-30)
def heap(w,dp,mounds):
    "a cloud is a row of mounds (place, height, half width); every mound is a dome of bulges, big ones low, small ones near the top, no two alike"
    B=[]
    for (tx,th,tw) in mounds:
        B.append((tx,th*.30,0,min(tw,th)*.62,th/max(tw,.01)*.8 if th>tw else .8))
        n=int(15+34*th); g=rng.uniform(0,6.28)
        for i in range(n):
            f=(i+.5)/n; a=g+i*2.39996; el=f**.9                       # up the dome, turning
            r=(.150-.055*el)*rng.uniform(.75,1.3)*(.6+.7*tw/.3*.5)
            c=np.sqrt(max(0,1-el*el*.94))
            B.append((tx+np.cos(a)*c*tw*.86,.02+el*(th-r*.8),np.sin(a)*c*dp*.86,r,rng.uniform(.8,1.0)))
    for i in range(12):                                                # low skirts that tie it together
        u=rng.uniform(-1,1); B.append((u*w,rng.uniform(.0,.05),rng.uniform(-.7,.7)*dp*(1-u*u*.6),rng.uniform(.07,.12),.75))
    return B
def mesh(B,cell=.022):
    b=np.array(B); lo=np.array([(b[:,0]-b[:,3]).min(),-.12,(b[:,2]-b[:,3]).min()])-.08; hi=np.array([(b[:,0]+b[:,3]).max(),(b[:,1]+b[:,3]).max(),(b[:,2]+b[:,3]).max()])+.08
    g=[np.arange(lo[i],hi[i]+cell,cell) for i in range(3)]; X,Y,Z=np.meshgrid(*g,indexing='ij')
    F=field(B,X,Y,Z); F=np.maximum(F,-.035*0-Y-.012*np.sin(X*9)*np.cos(Z*8))
    v,f,_,_=marching_cubes(F,0,spacing=(cell,)*3); return v+lo,f
def melt(V,F,target):
    V=[np.array(p) for p in V]; F=[list(t) for t in F]; alive=[True]*len(F); vf=[set() for _ in V]
    Q=[np.zeros((4,4)) for _ in V]
    for i,t in enumerate(F):
        n=np.cross(V[t[1]]-V[t[0]],V[t[2]]-V[t[0]]); l=np.linalg.norm(n)
        for a in t: vf[a].add(i)
        if l<1e-12: continue
        n/=l; p=np.append(n,-n@V[t[0]]); K=np.outer(p,p)*l
        for a in t: Q[a]+=K
    ver=[0]*len(V); h=[]
    def push(a,b):
        M=Q[a]+Q[b]; A=M[:3,:3]+np.eye(3)*1e-7*np.trace(M[:3,:3]); mid=(V[a]+V[b])/2
        try: p=np.linalg.solve(A,-M[:3,3]+1e-7*np.trace(M[:3,:3])*mid)
        except Exception: p=mid
        if np.linalg.norm(p-mid)>2.5*np.linalg.norm(V[a]-V[b]): p=mid
        q=np.append(p,1); heapq.heappush(h,(float(q@M@q)+2e-6*np.linalg.norm(V[a]-V[b])**2,a,b,ver[a],ver[b],tuple(p)))
    seen=set()
    for t in F:
        for j in range(3):
            e=tuple(sorted((t[j],t[(j+1)%3])))
            if e not in seen: seen.add(e); push(*e)
    n=len(F)
    while n>target and h:
        _,a,b,va,vb,p=heapq.heappop(h)
        if ver[a]!=va or ver[b]!=vb: continue
        p=np.array(p); ok=True
        for i in (vf[a]|vf[b]):
            t=F[i]
            if a in t and b in t: continue
            o=[V[x] for x in t]; m=[p if x in(a,b) else V[x] for x in t]
            n0=np.cross(o[1]-o[0],o[2]-o[0]); n1=np.cross(m[1]-m[0],m[2]-m[0])
            if n0@n1<.15*np.linalg.norm(n0)*np.linalg.norm(n1): ok=False;break
        if not ok: continue
        V[a]=p; Q[a]=Q[a]+Q[b]
        for i in list(vf[b]):
            t=F[i]
            if a in t:
                alive[i]=False; n-=1
                for x in t: vf[x].discard(i)
            else: F[i]=[a if x==b else x for x in t]; vf[a].add(i)
        vf[b]=set(); ver[a]+=1; ver[b]=-1
        nb={x for i in vf[a] for x in F[i]}-{a}
        for x in nb: push(min(a,x),max(a,x))
    F=[t for t,k in zip(F,alive) if k]; u=sorted({x for t in F for x in t}); w={x:i for i,x in enumerate(u)}
    return np.array([V[x] for x in u]),np.array([[w[x] for x in t] for t in F])
KINDS=[ # half width, depth, mounds, triangles
 (.85,.26,[(-.50,.26,.26),(-.08,.52,.34),(.42,.34,.28)],1500),
 (.95,.22,[(-.68,.16,.20),(-.30,.30,.26),(.14,.40,.30),(.60,.20,.24)],1400),
 (.75,.28,[(-.40,.40,.28),(.08,.80,.34),(.46,.44,.26)],1700),
 (1.0,.20,[(-.62,.15,.26),(-.10,.22,.28),(.42,.16,.26),(.80,.09,.16)],1000),
 (.40,.20,[(-.16,.16,.20),(.12,.27,.24)],700)]
out=[]
for K in KINDS:
    B=heap(*K[:3]); v,f=mesh(B); m=len(f); v,f=melt(v,f,K[3]); 
    # how open to the sky a corner is: high and on the outside is bright, deep in a fold is dark
    d=field(B,*(v+np.array([0,.10,0])).T); ao=np.clip(.15+d/.085,0,1)
    v=np.clip(np.round(v*20000),-32767,32767).astype('<i2'); print(m,'->',len(f),v.max(0)/2e4,file=sys.stderr)
    out.append([len(v),len(f),base64.b64encode(v.tobytes()+f.astype('<u2').tobytes()+np.round(ao*255).astype('u1').tobytes()).decode()])
p=os.path.join(os.path.dirname(__file__),'../../js/render/cloud-shapes.js')
open(p,'w').write('// made by tools/clouds/bake.py: [corners, facets, base64 of (x,y,z as int16/20000; three corners per facet as uint16; how open to the sky as uint8)]\nconst CLOUD_SHAPES = '+json.dumps(out)+';\n')
