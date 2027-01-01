# step 3: all simplified islands into js/islands/far-baked.js.   python3 tools/far-bake/pack.py <dir> js/islands/far-baked.js
import sys,json,base64,numpy as np
d,out=sys.argv[1:3]; meta=json.load(open(d+'/meta.json')); L=[]; tot=0
for m in meta:
    A=np.fromfile(f"{d}/{m['i']}.far",'<f4').reshape(-1,13);
    if m.get('net'): N=np.fromfile(f"{d}/{m['i']}.bin",'<f4').reshape(-1,13); N=N[N[:,12]>1.5].copy(); N[:,12]=.125; A=np.concatenate([A,N])   # (the ground, in its own coarse net)
    A=A[np.argsort(A[:,12],kind='stable')]   # plain, ground, made in Blender, lit windows
    P=np.clip(np.round(A[:,:9].reshape(-1,3)*100),-32767,32767).astype('<i2'); U,ix=np.unique(P,axis=0,return_inverse=True); ix=ix.reshape(-1).astype('<u2'); assert len(U)<65536
    mk=(A[:,12]>.2)&(A[:,12]<.5); A[mk,9:12]/=1.6   # (made in Blender: its colours go over 1; LAND.big in render/land.js gives it back)
    C=np.sqrt(np.clip(A[:,9:12],0,1))*255; q=np.round(C/6)*6; pal,ci=np.unique(q.astype(int),axis=0,return_inverse=True); ci=ci.reshape(-1)
    while len(pal)>256:   # (merge the rarest colour into its nearest)
        n=np.bincount(ci,minlength=len(pal)); k=int(n.argmin()); e=((pal-pal[k])**2).sum(1); e[k]=10**9; j=int(e.argmin()); ci[ci==k]=j; ci[ci>k]-=1; pal=np.delete(pal,k,0)
    pal=np.stack([[C[ci==k][:,c].mean() if (ci==k).any() else 0 for c in range(3)] for k in range(len(pal))]).round().astype('u1')
    b=U.tobytes()+ix.tobytes()+pal.tobytes()+ci.astype('u1').tobytes(); tot+=len(A)
    r=lambda x:round(x,1) if isinstance(x,float) else x
    L.append([m['sig'],len(U),len(A),int((A[:,12]>.5).sum()),len(pal),[{k:r(v) for k,v in q.items()} for q in m['lms']],[{k:r(v) for k,v in q.items()} for q in m['stacks']],base64.b64encode(b).decode()]+[int(mk.sum()),int(((A[:,12]>.1)&(A[:,12]<.2)).sum())])
s="// made by tools/far-bake (see its README): every island simplified to what shows from the sea. Don't edit by hand.\n// [signature, corners, triangles, of which lit windows, colours, landmarks, sea stacks, data, of which made in Blender (large islands), of which ground]\nconst FAR_BAKED = [\n"+",\n".join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in L)+"\n];\n"
open(out,'w').write(s); print(len(L),'islands',tot,'triangles',len(s)//1024,'KB')
