# step 3: the answers of every island in one script. python3 pack.py <dir> <out.js>
import json,sys,base64
d,o=sys.argv[1:3];old={}
try:
    for l in open(o):
        if l.startswith('"'): k,v=l.rstrip().rstrip(',').split(':',1); old[json.loads(k)]=v
except FileNotFoundError: pass
for m in json.load(open(d+'/meta.json')):
    A=open(f"{d}/{m['f']}.bin.vis",'rb').read(); assert len(A)==sum(m['n']); b=bytearray(); i=0
    # runs of one or two are made part of a neighbour (which then shows a little more than it has to: always safe): shorter lists
    R=[]
    for x in A:
        if R and R[-1][0]==x: R[-1][1]+=1
        else: R.append([x,1])
    for _ in range(3):
        Q=[]
        for k,(x,n) in enumerate(R):
            if n<=2 and Q:
                p=Q[-1][0]; q=R[k+1][0] if k+1<len(R) else p
                x=min((x|p,x|q),key=lambda v:(bin(v).count('1'),v!=p))
            if Q and Q[-1][0]==x: Q[-1][1]+=n
            else: Q.append([x,n])
        R=Q
    A=b''.join(bytes([x])*n for x,n in R)
    while i<len(A):
        j=i
        while j<len(A) and A[j]==A[i]: j+=1
        n=j-i-1; h=A[i]|((n&31)<<2); n>>=5
        while n: b.append(h|128); h=n&127; n>>=7
        b.append(h); i=j
    old[m['name']]='{n:'+json.dumps(m['n'],separators=(',',':'))+',m:'+json.dumps(m['m'],separators=(',',':'))+',d:"'+base64.b64encode(bytes(b)).decode()+'"}'
open(o,'w').write('// made by tools/seen/bake.sh: what of every island is ever seen (islands/seen.js)\nconst SEEN_BAKED = {\n'+',\n'.join(json.dumps(k)+':'+v for k,v in old.items())+'\n};\n')
print(o,len(open(o).read())//1000,'kB',len(old),'islands')
