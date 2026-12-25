// a phone picture of every event at sea (out/ev_*.png) and every portrait.   node gallery.js
(async()=>{const fs=require('fs');const mk=async()=>{const k=await require('./kit.js')('out/robot',{seed:5,dpr:1});await k.go(.5);
await k.pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.coins=900;LOG.open=7;LOG.story.bookCut=1;CRS.on=false;LOG.story.beat=99});return k};
let k=await mk();const out=[];
const list=[...['pirates','cargo','whirl','kraken','bottle'].map(q=>['enc',q]),...await k.pg.evaluate(()=>Object.keys(SEV_KINDS).map(q=>['sev',q])),['sight','shoal'],['sight','fisher'],['wave','great wave']];
const SEA={cauldron:'witch',ferry:'drown',phantom:'murk',erupt:'ember',mirage:'sleep',calve:'frost'};
const only=process.argv[2]&&process.argv[2].split(',');
for(const [t,q] of list){if(only&&!only.includes(q))continue;try{const r=await k.pg.evaluate(async([t,q,sea])=>{const w=()=>new Promise(r=>setTimeout(r,5));TEST.noRender=true;TEST.errors.length=0;for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}while(CUT.on)cutNext();if(ENC.cur)encEnd(null);sevClear();SIGHT.cur=null;$('pnl').style.display='none';
const e=ISL.filter(e=>e.o.reg===sea).sort((a,b)=>b.o.r-a.o.r)[0];let best=null;for(let a=0;a<6.28;a+=.35)for(const r of [500,700,900]){const x=e.o.x+Math.sin(a)*r,z=e.o.z+Math.cos(a)*r;const d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)===sea&&(!best||d>best[0]))best=[d,x,z]}B.x=best[1];B.z=best[2];B.anchor=false;WX.tod=.42;TEST.step(3,{dt:.1});
let ok=null;for(let i=0;i<14&&!ok;i++){try{ok=t==='enc'?(encStart(q),ENC.cur):t==='sev'?sevForce(q):t==='sight'?(sightNow(q)&&SIGHT.cur):(dreadWaveStart(),1)}catch(x){ok=null}if(!ok){B.x+=90;TEST.step(.5,{dt:.1})}}
if(!ok)return 'would not start';
const T=()=>{const c=ENC.cur||SEV.cur||SIGHT.cur||{};for(const p of [c,c.g&&c.g.position,c.m&&c.m.position,c.boat])if(p&&isFinite(p.x)&&isFinite(p.z))return p;return ENC.tgt&&isFinite(ENC.tgt.x)?ENC.tgt:null};
let p=T();if(p&&t!=='wave'&&q!=='kraken'&&q!=='pirates'){const d=Math.hypot(p.x-B.x,p.z-B.z);if(d>45){const f=1-42/d;B.x+=(p.x-B.x)*f;B.z+=(p.z-B.z)*f}}
for(let i=0;i<(t==='wave'?20:q==='kraken'?24:9);i++){TEST.step(.4,{dt:.08});for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}await w()}
p=T();if(p){const a=Math.atan2(-(p.x-B.x),-(p.z-B.z));__cam(a-B.h+.25,.12)}WX.tod=.42;TEST.noRender=false;TEST.step(.05);TEST.step(.05);return [p?Math.round(Math.hypot(p.x-B.x,p.z-B.z)):'?',TEST.errors.slice(0,1).join()]},[t,q,SEA[q]||'king']);
const f='out/ev_'+t+'_'+q.replace(/ /g,'')+'.png';await k.pg.screenshot({path:f,timeout:150000});out.push([f,q]);console.log(t,q,JSON.stringify(r));await k.pg.evaluate(()=>__cam&&__cam(0,.1))}catch(x){console.log(t,q,'FAIL',x.message.slice(0,200))}}
fs.writeFileSync('out/ev.json',JSON.stringify(out));await k.end();process.exit()})()
