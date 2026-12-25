// what step 4 is about, out of a voyage: tries, wear, tows, money.   node sum4.js out/<folder>/<file>.json ...
for(const f of process.argv.slice(2)){const d=JSON.parse(require('fs').readFileSync(f));console.log('==',f,'hull low',Math.round(d.V.hullLow),'capsized',d.V.caps,'coins left',d.coins,'errors',d.errs.length+d.er.length);
console.log(Object.entries(d.V.n).filter(q=>/try|wear/.test(q[0])).map(q=>q[0]+' '+Math.round(q[1])).join(', '));
for(const l of d.V.log)if(/tow|cog comes|taking water|letter from B|END (witch|drown|murk|frost) /i.test(l[1]+' '+l[2])&&/ASK|PICK|END|say|coin/.test(l[1]))console.log(' ',l.join(' ').slice(0,170))}
