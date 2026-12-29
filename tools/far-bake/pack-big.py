# what the game wants to know of a large island before it is built (islands/island-levels.js).  python3 pack-big.py <dir> js/islands/big-baked.js
import sys,json,base64,numpy as np
d,out=sys.argv[1:3]; B=json.load(open(d+'/big.json')); b=lambda v,t:base64.b64encode(np.array(v,t).tobytes()).decode(); L=[]
for n,k in B.items():
    k['d']=b(k['d'],'i1'); k['y']=b(k['y'],'u1'); k['o']=b(k['o'],'<i2')
    for p in k['parts']: p['r']=round(p['r'],1)
    L.append(json.dumps(n)+':'+json.dumps(k,separators=(',',':')))
s='// made by tools/far-bake/shapes.sh: coast, height and parts of the large islands, worked out beforehand. Do not edit by hand.\nconst BIG_BAKED = {\n'+',\n'.join(L)+'\n};\n'
open(out,'w').write(s); print(len(B),'large islands',len(s)//1024,'KB')
