// the beauty pass: fixed viewpoints (beauty-views.json: metres from the middle of the island, heading, look), always the same light.
//   node beauty.js <game> <out dir> <Walland|DeBoog|Zandrug|Zoutmond|Hollewiek> [names,...|all] [noon|...: only this light]     (from tests/, after prep.sh)
//   a view: [name, 'sea' x z heading look, light]   or   ['name','dock', place, light]: tied up there.    WRITE=1: works out views given as 'at' (x z metres-off look) and keeps them
//   FAR=mid|far: every part at that level.  STRIP=n: n pictures a second apart, sailing on from the first view
(async()=>{const fs=require('fs');const [root,out,name,only='all',lightOnly]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});const VF=(process.env.VIEWS||__dirname+'/beauty-views.json'),ALLV=JSON.parse(fs.readFileSync(VF));
const LIGHT={noon:[.42],dusk:[.775],gold:[.7],night:[.95],grey:[.45,{storm:.4,rain:.12,fog:.12}]};
let V=ALLV[name].filter(v=>(only==='all'||only.split(',').includes(v[0]))&&(!lightOnly||v[v.length-1]===lightOnly));
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(1);await pg.evaluate(()=>menuAct('play'));await k.go(1);
await pg.evaluate(async([name])=>{const big=!/Zoutmond|Hollewiek/.test(name);if(big){await shapesLoad();bigAdd(name)}LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;ENC.cool=SEV.cd=1e9;encStart=function(){};gateUpdate=function(){};
 const E=window.BE_=ISL.filter(e=>big?e.o.big===name:e.o.name===name);window.B0=big?BIG[name]:E[0].o;window.LW=null;window.STOD=.42;
 const W=weatherUpdate;weatherUpdate=function(){W.apply(this,arguments);const w=LW||{storm:0,rain:0,fog:0};WX.stS=w.storm;Object.assign(WX.loc,w);if(!LW){KU.uCover.value=.15;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0}};D.sail.windWander=0;D.sail.windDir=40;
 window.hold=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=1e9;if(typeof SQ!=='undefined')SQ.cd=1e9;while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();WX.tod=STOD};
 window.busy=()=>LABQ.job||UPQ.q.length||LEVEL.f||ISL.some(e=>!e.lab&&(e.o.big?partFar(e,B.x,B.z)<LEVEL.build-8:Math.hypot(e.o.x-B.x,e.o.z-B.z)-e.o.r<300));
 window.settle=async(p,h,n=1500)=>{const w=()=>new Promise(r=>setTimeout(r,1));for(let i=0;i<n;i++){hold();[B.x,B.z]=p;B.h=h;B.speed=2.5;TEST.step(.2,{dt:.05});for(let q=0;q<6&&LABQ.job;q++)labStep(80);if(i%3===0)await w();if(i>24&&!busy())break}[B.x,B.z]=p;B.h=h};
 const t=document.createElement('style');t.textContent='body *:not(#gl):not(:has(#gl)){visibility:hidden!important}';document.head.append(t);
},[name]);
if(process.env.WRITE){for(const v of ALLV[name])if(v[1]==='at'){const r=await pg.evaluate(([n,,X,Z,d,L])=>{const Q=bigQuick(B0.big||BE_[0].o.big),pt=Q?Q.O:[...Array(720)].map((_,i)=>{const a=i/114.6;let r=170;while(r>5&&BE_[0].f(Math.cos(a)*r,Math.sin(a)*r)<.4)r-=.5;return[Math.cos(a)*r,Math.sin(a)*r]});let b=0,m=1e9;pt.forEach((q,i)=>{const s=(q[0]-X)**2+(q[1]-Z)**2;if(s<m)m=s,b=i});const N=pt.length,w=Q?6:12,p=pt[(b-w+N)%N],q=pt[(b+w)%N],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;const h=Math.atan2(-nz,nx);return[+(pt[b][0]+nx*d).toFixed(1),+(pt[b][1]+nz*d).toFixed(1),+h.toFixed(3),+(wrapA(Math.atan2(nx,nz)-h)*L).toFixed(3)]},v);const li=v[v.length-1];v.length=1;v.push('sea',...r,li)}fs.writeFileSync(VF,'{\n'+Object.entries(ALLV).map(([k,L])=>JSON.stringify(k)+': [\n'+L.map(q=>'  '+JSON.stringify(q)).join(',\n')+'\n]').join(',\n')+'\n}\n');V=ALLV[name].filter(v=>(only==='all'||only.split(',').includes(v[0]))&&(!lightOnly||v[v.length-1]===lightOnly))}
const force=process.env.FAR;
const shot=async(f,p)=>{await pg.evaluate(([p])=>{TEST.noRender=false;const y=cam.yo;const s=[B.x,B.z,B.h];WX.tod=STOD;TEST.step(.034);if(p)[B.x,B.z,B.h]=s,cam.yo=y},[p]);await pg.waitForTimeout(60);await pg.evaluate(()=>TEST.step(.02));await pg.screenshot({path:f,type:'jpeg',quality:90,timeout:150000});await pg.evaluate(()=>{TEST.noRender=true})};
for(const v of V){const L=LIGHT[v[v.length-1]],t0=Date.now();const r=await pg.evaluate(async([v,L,force])=>{STOD=L[0];LW=L[1]||null;moodInit=false;
  if(v[1]==='sea'){const p=[B0.x+v[2],B0.z+v[3]];cam.yo=v[5]||0;cam.idle=-99;await settle(p,v[4]);moodInit=false;for(let i=0;i<8;i++){hold();[B.x,B.z]=p;B.h=v[4];TEST.step(.2,{dt:.05})}[B.x,B.z]=p;B.h=v[4];cam.yo=v[5]||0}
  else{const e=BE_.find(q=>(q.o.place||q.o.name)===v[2])||BE_[0],j=e.lms.find(q=>q.id==='jetty');if(!j)return'no jetty';const c=Math.hypot(j.x,j.z);let x=e.o.x+j.x,z=e.o.z+j.z,b=null;for(let a=0;a<64;a++){const q=a/64*6.283,X=x+Math.cos(q)*30,Z=z+Math.sin(q)*30;let s=0;for(let r=6;r<60;r+=6)if(groundH(x+Math.cos(q)*r,z+Math.sin(q)*r)>-1.5)s++;if(!b||s<b[0])b=[s,X,Z,q]}
   const p=[b[1],b[2]];await settle(p,Math.atan2(Math.cos(b[3]),Math.sin(b[3])));landing=null;findLanding();DOCK.on=false;dockStart(landing?hbIsland()||e:e);for(let i=0;i<120&&!HBR.e;i++){hold();TEST.step(.25,{dt:.05})}for(let i=0;i<30;i++){hold();TEST.step(.1,{dt:.05})}}
  if(force)for(const e of BE_)for(const c of e.g.children)c.visible=c===(force==='far'?e.g.userData.far:e.g.userData.mid);
  return[groundH(B.x,B.z).toFixed(1),(B.x-B0.x)|0,(B.z-B0.z)|0,B.h.toFixed(2),cam.yo.toFixed(2),BE_.map(e=>e.o.big?'fmN'[e.lvl]:'').join('')]},[v,L,force]);
 const n=+process.env.STRIP||0;
 if(n)for(let i=0;i<n;i++){await shot(`${out}/${name}_${v[0]}_${String(i).padStart(2,'0')}.jpg`);const q=await pg.evaluate(async([v])=>{for(let i=0;i<20;i++){hold();B.h=v[4];B.speed=8;B.x-=Math.sin(B.h)*.4;B.z-=Math.cos(B.h)*.4;cam.yo=v[5];TEST.step(.05,{dt:.05});await new Promise(r=>setTimeout(r,4))}return BE_.map(e=>'fmN'[e.lvl]).join('')+(LEVEL.f?' fading':'')},[v]);console.log(i,q)}
 else await shot(`${out}/${name}_${v[0]}.jpg`,v[1]==='sea');
 if(v[1]==='dock')await pg.evaluate(()=>{HBR.e=null;$('pnl').style.display='none';DOCK.on=false;DOCK.out=null;DOCK.tied=null;if(B.anchor)toggleAnchor();document.body.classList.remove('docking')});
 console.log(v[0],JSON.stringify(r),((Date.now()-t0)/1e3)|0,'s')}
await k.end();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
