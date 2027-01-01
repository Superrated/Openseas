// once round a large island the way he sails it: the sailing camera, the phone's screen (412 x 735), the coast ahead on the left. For blandness (v2.302).
//   node round.js <game> <out dir> <metres off the coast> <noon|rain|dusk> <high|low> [every n-th place | list of places p,q,..]   (from tests/, after prep.sh)
//   the places lie 60 m of coast apart and are numbered from the west end over the north.   PLAIN=Zoutmond,Hollewiek,..: ordinary islands instead, six places each
//   AT='[["name",x,z,heading],..]': these places, metres from the middle of the island.   HIS=1: his own two places (the wall in the squall, the dunes in the evening)
(async()=>{const fs=require('fs');const [root,out,off='110',light='noon',tide='high',sel='1']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const LIGHT={noon:[.42],dusk:[.775],gold:[.72],rain:[.43,{storm:.3,rain:.5,fog:.04}]};
const plain=process.env.PLAIN?process.env.PLAIN.split(','):null;
const k=await require('./kit.js')(root,{seed:5,dpr:1});const {pg}=k;await pg.setViewportSize({width:412,height:735});await k.go(1);await pg.evaluate(()=>menuAct('play'));await k.go(1);
await pg.evaluate(async([plain,zw,WIND])=>{if(!plain){await shapesLoad();bigAdd('Walland')}LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;encStart=function(){};gateUpdate=function(){};
 window.LW=null;window.STOD=.42;window.TLOW=0;
 const W=weatherUpdate;weatherUpdate=function(){W.apply(this,arguments);const w=LW||{storm:0,rain:0,fog:0};WX.stS=w.storm;Object.assign(WX.loc,w);if(!LW){KU.uCover.value=.15;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0}};D.sail.windWander=0;D.sail.windDir=WIND;
 window.ZW=+zw;window.hold=()=>{cam.zw=cam.z=ZW;ENC.cool=SEV.cd=SIGHT.cd=COG.cd=1e9;if(typeof SQ!=='undefined')SQ.cd=1e9;while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();WX.tod=STOD;if(typeof WTD!=='undefined')wtdSet(TLOW)};
 window.busy=()=>LABQ.job||UPQ.q.length||LEVEL.f||(typeof WTD!=='undefined'&&(!WTD.done||!LND.F||LNJ.it||(typeof CST!=='undefined'&&(!CST.made||CST.pj||!CST.pk))))||ISL.some(e=>!e.lab&&(e.o.big?partFar(e,B.x,B.z)<LEVEL.build-8:Math.hypot(e.o.x-B.x,e.o.z-B.z)-e.o.r<300));
 window.settle=async(p,h,n=1500)=>{const w=()=>new Promise(r=>setTimeout(r,1));for(let i=0;i<n;i++){hold();[B.x,B.z]=p;B.h=h;B.speed=5;TEST.step(.2,{dt:.05});for(let q=0;q<6&&LABQ.job;q++)labStep(80);if(i%3===0)await w();if(i>20&&!busy())break}[B.x,B.z]=p;B.h=h};
 const t=document.createElement('style');t.textContent='body *:not(#gl):not(:has(#gl)){visibility:hidden!important}';document.head.append(t);
},[plain,process.env.ZW||2.3,+(process.env.WIND||200)]);
let P=await pg.evaluate(([plain,off])=>{const R=[];
 const view=(x,z,nx,nz,i,a=.72)=>{const tx=nz,tz=-nx;/* land on the left */const fx=tx*Math.cos(a)-nx*Math.sin(a),fz=tz*Math.cos(a)-nz*Math.sin(a);const h=Math.atan2(-fx,-fz);R.push([i,x,z,h])};
 if(plain){for(const n of plain){const e=ISL.find(q=>q.o.name===n);if(!e)continue;for(let m=0;m<6;m++){const a=m/6*6.283+.3,nx=Math.cos(a),nz=Math.sin(a);let r=e.o.r*1.6;while(r>5&&groundH(e.o.x+nx*r,e.o.z+nz*r)<.2)r-=1;r+=off;view(e.o.x+nx*r,e.o.z+nz*r,nx,nz,n+m)}}return R}
 const Q=bigQuick('Walland'),O=Q.O,N=O.length,S=Q.S;let len=0;const L=O.map((p,i)=>{const q=O[(i+1)%N],l=len;len+=Math.hypot(q[0]-p[0],q[1]-p[1]);return l});
 // from the west end, over the north
 let w=0;O.forEach((p,i)=>{if(p[0]<O[w][0])w=i});const n0=Math.round(len/60),dir=O[(w+10)%N][1]<O[w][1]?1:-1;
 const at=s=>{s=((s%len)+len)%len;let i=0;while(i+1<N&&L[i+1]<s)i++;return O[i]};
 for(let i=0;i<n0;i++){const s=L[w]+dir*i*len/n0,p=at(s),a=at(s-45),b=at(s+45);let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;let nx=dz/l,nz=-dx/l;if(Q.d(p[0]+nx*25,p[1]+nz*25)>Q.d(p[0]-nx*25,p[1]-nz*25))nx=-nx,nz=-nz;let r=5;while(r<off*2.2&&-Q.d(p[0]+nx*r,p[1]+nz*r)<off)r+=2;const X=p[0]+nx*r,Z=p[1]+nz*r;view(S.x+X,S.z+Z,nx,nz,i);R[R.length-1].push(p[0]|0,p[1]|0)}
 return R},[plain,+off]);
if(process.env.AT)P=JSON.parse(process.env.AT).map(q=>[q[0],q[1],q[2]-1000,q[3]]);else if(process.env.HIS)P=[['wall',-20,-1000-262,Math.PI+.1],['dunes',-322,-1000-172,1.62]].map((q,i)=>process.env['HIS'+i]?[q[0],...JSON.parse(process.env['HIS'+i])]:q);
else if(!plain)P=/,/.test(sel)?P.filter(p=>sel.split(',').includes(String(p[0]))):P.filter((_,i)=>i%+sel===0);
fs.writeFileSync(`${out}/places_${off}.json`,JSON.stringify(P));
for(const p of P){const t0=Date.now(),li=process.env.HIS?(p[0]==='wall'?'rain':'gold'):light,L=LIGHT[li];const r=await pg.evaluate(async([v,L,low])=>{STOD=L[0];LW=L[1]||null;TLOW=low;moodInit=false;const q=[v[1],v[2]];cam.yo=0;await settle(q,v[3]);moodInit=false;for(let i=0;i<12;i++){hold();[B.x,B.z]=q;B.h=v[3];B.speed=5;TEST.step(.2,{dt:.05})}[B.x,B.z]=q;B.h=v[3];cam.yo=0;TEST.noRender=false;hold();TEST.step(.034);[B.x,B.z]=q;B.h=v[3];return(ISL.filter(e=>e.o.big).map(e=>'fmN'[e.lvl]).join(''))+' '+groundH(B.x,B.z).toFixed(1)},[p,L,tide==='low'?1:0]);
 await pg.waitForTimeout(40);await pg.evaluate(()=>TEST.step(.02));const inf=await pg.evaluate(()=>[renderer.info.render.triangles,renderer.info.render.calls]);
 const f=`${out}/${String(p[0]).padStart(2,'0')}_${off}_${li}_${tide}.jpg`;await pg.screenshot({path:f,type:'jpeg',quality:90,timeout:150000});await pg.evaluate(()=>{TEST.noRender=true});console.log(p[0],p.slice(4).join(','),r,inf.join('/'),((Date.now()-t0)/1e3).toFixed(1)+'s')}
console.log('err',k.errs||'');await k.end();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
