# what a folder of voyages met at sea, and what kept the deck waiting.   python3 deck-sum.py out/v222
import json,glob,collections,sys
T=collections.Counter()
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    d=json.load(open(f));n=d['deck']['n'];T.update(n);w=collections.Counter()
    for k,v in d['V'].get('why',{}).items():w[k.split(' ',1)[1]]+=round(v)
    print(f,round(d['time']/60),'min',sum(n.values()),'met, most',max(n.values()),'own',' '.join(d['deck']['own']),'stuck',len(d['V']['stuck']),'errors',len(d['errs']),'coins',d['coins'])
    print('  ',n);print('  ',dict(w.most_common(24)))
print(len(T),'kinds',dict(T.most_common()))
