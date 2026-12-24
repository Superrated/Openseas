import json,sys,glob,collections,re
D=[json.load(open(f)) for f in sorted(glob.glob(sys.argv[1]+'/*.json'))]
O=['king','witch','drown','murk','ember','sleep','frost']
hdr=['voyage','end','king','witch','drown','murk','ember','sleep','frost','total','caps','hullLow','stuck','calm%','coins','races','quiet','stuck']
print(' | '.join(hdr))
txt=collections.Counter();wtxt=collections.defaultdict(set);ends=collections.defaultdict(list);wear=collections.Counter();stk=[];ask=collections.Counter();errs=collections.Counter();enc=collections.Counter();moneyin=collections.Counter();T=0;boss=collections.defaultdict(list)
for d in D:
    V=d['V'];ph={p[0]:p for p in V['ph']};t=lambda k:ph[k][1] if k in ph else None
    b=[0]+[t('guard '+s) if s!='king' else t('vane beaten') for s in O]
    seg=[]
    for i in range(1,8): seg.append('%d'%((b[i]-b[i-1])/60) if b[i] and b[i-1] is not None else '-')
    calm=V.get('becalm',0)/max(1,d['time']);T+=d['time']
    print(d['style'],d['seed'],'|','YES' if t('end') else (V['ph'][-1][0] if V['ph'] else '-'),'|',' | '.join(seg),'|',round(d['time']/60),'|',V['caps'],'|',round(V['hullLow']),'|',len(V['stuck']),'|',round(calm*100),'|',d['coins'],'|',d['vane']['races'],'|',round(V['quietMax']),'| mem',V['objs'][-1] if V['objs'] else '', 'errs',len(d['errs']),d['er'][:1])
    for l in V['log']:
        if l[1] in('say','now','hint'):txt[re.sub(r'\d+','#',l[2])[:100]]+=1;wtxt[re.sub(r'\d+','#',l[2])[:100]].add(d['style']+str(d['seed']))
        if l[1]=='END':
            m=re.match(r'(\S+) (.*) (true|false|null|undefined) coins (-?\d+) hull (-?\d+) in (\d+)s',l[2])
            if m:ends[m[1]+' '+m[2]].append((m[3],int(m[4]),int(m[5]),int(m[6])))
        if l[1]=='coin':
            m=re.match(r'(-?\d+) ?(.*)',l[2]);
            if m:moneyin[re.sub(r'(to|searching|for) .*','\\1',m[2])[:26]]+=int(m[1])
        if l[1]=='BOSS':boss[l[2].split()[0]].append(d['style']+str(d['seed']))
    for k,v in V['n'].items():
        if k.startswith('wear'):wear[k]+=v
        if k.startswith('calm'):enc[k]+=v
    for s in V['stuck']:stk.append((d['style']+str(d['seed']),s))
    for e in d['errs']+d['er']+V['errs']:errs[e[:260]]+=1
print('hours',T/3600)
print('ERRS');[print(n,e) for e,n in errs.most_common(12)]
print('STUCK');[print(*s) for s in stk[:40]]
print('WEAR per voyage',{k:round(v/len(D)) for k,v in wear.most_common()})
print('CALM min per voyage',{k:round(v/len(D)/60,1) for k,v in enc.most_common()})
print('MONEY per voyage',{k:round(v/len(D)) for k,v in sorted(moneyin.items(),key=lambda q:-abs(q[1]))[:30]})
print('BOSS tries',{k:collections.Counter(v) for k,v in boss.items()})
print('EVENTS');
for k,v in sorted(ends.items(),key=lambda q:-len(q[1])):
    w=collections.Counter(x[0] for x in v);print(f"{len(v):4} {k:36} {dict(w)} coins {sum(x[1] for x in v)/len(v):.0f} hull {sum(x[2] for x in v)/len(v):.1f} {sum(x[3] for x in v)/len(v):.0f}s")
print('TEXT');[print(f"{n/len(D):5.1f} per voyage in {len(wtxt[k])} | {k}") for k,n in txt.most_common(55)]
