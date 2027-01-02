// the three short cuts of the first half hour: leaving with the crate, the sheep's jump, a sail astern.   node first-cuts.js [out/game]   pictures: out/fc-*.png
(async()=>{const [root='out/game']=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.5});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
let bad=0;const ok=(t,v)=>{console.log((v&&v!==''?'ok      ':'FAILED  ')+t+' '+(v===true?'':JSON.stringify(v)));if(!v)bad++};
const raw=(n,dt=.05)=>pg.evaluate(async([n,dt])=>{for(let i=0;i<n;i++){for(let q=0;q<9&&SPG.on;q++)spgNext();TEST.step(dt);if(i%20===0)await new Promise(r=>setTimeout(r,1))}},[n,dt]);
const shot=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.02)});await pg.waitForTimeout(250);await pg.screenshot({path:`out/fc-${n}.png`})};
const cut=()=>pg.evaluate(()=>CUT.on&&{i:CUT.i,t:+CUT.t.toFixed(1),line:(document.querySelector('#cutLine,.cutLine,#cut')||{}).textContent||''});
// a new sailor with the crate aboard, off Zoutmond
await pg.evaluate(()=>{LOG.course=1;LOG.ob=99;CRS.on=false;CRS.g&&(CRS.g.visible=false);LOG.visited={Zoutmond:1};WX.auto=false;WX.tod=.4;fjTake();TEST.teleport('Zoutmond',{a:2.2,d:230});const s=LOG.q.steps[0];B.h=Math.atan2(-(s.x-B.x),-(s.z-B.z));B.speed=5;cam.idle=99});
let c=null;for(let i=0;i<60&&!c;i++){await raw(10);c=await cut()}
ok('leaving with the crate: a cut',c);await raw(40);await shot('leaving');console.log(await cut());
for(let i=0;i<200&&(await cut());i++)await raw(10);
ok('it ends by itself, and she sails on',await pg.evaluate(()=>!CUT.on&&B.speed>2&&LOG.q.cutL===1));
// at the posts
await pg.evaluate(()=>{const s=LOG.q.steps[0];B.x=s.x-75;B.z=s.z-25;B.h=Math.atan2(-(s.x-B.x),-(s.z-B.z));B.speed=5});
c=null;for(let i=0;i<80&&!c;i++){await raw(6);c=await cut()}
ok('at the posts: a cut',c&&(await pg.evaluate(()=>LOG.q.i===1)));await raw(30);await shot('posts');
for(let i=0;i<80&&((await cut())||{}).i===0;i++)await raw(4);await raw(25);await shot('sheep-looks');console.log(await cut(),await pg.evaluate(()=>({side:B.side,vis:FCU.j&&FCU.j.S.g.visible})));
for(let i=0;i<120&&!(await pg.evaluate(()=>FCU.j&&FCU.j.t>0.35));i++)await raw(2);await shot('sheep-jumps');console.log(await pg.evaluate(()=>({jt:FCU.j&&+FCU.j.t.toFixed(2),ts:+CINE.ts.toFixed(2)})));
for(let i=0;i<120&&((await cut())||{}).i===1;i++)await raw(4);await raw(25);await shot('sheep-swims');console.log(await cut());
for(let i=0;i<200&&(await cut());i++)await raw(10);
let r=await pg.evaluate(()=>({cut:CUT.on,i:LOG.q.i,prop:QP.kind,left:!!FCU.j,d:Math.round(dist2(LOG.q.steps[1].x,LOG.q.steps[1].z)),ts:CINE.ts}));console.log(r);ok('after it: she is in the water, a little way off, and the world runs at its own speed again',!r.cut&&r.i===1&&r.prop==='fsheep'&&!r.left&&r.d>12&&r.d<60&&Math.abs(r.ts-1)<.05);
// a sail astern
await pg.evaluate(()=>{LOG.q=null;LOG.first=2;const h=WIND.wf+1.9,p=vpsRoom(h);B.x=p.x;B.z=p.z;B.h=h;B.speed=6;cam.idle=99});await raw(120);
await pg.evaluate(()=>{sevForce('vanePass')});await raw(4);c=await cut();ok('Vane: a sail astern',c);await raw(30);await shot('astern');
for(let i=0;i<200&&(await cut());i++)await raw(10);ok('and on: she is still coming',await pg.evaluate(()=>!CUT.on&&SEV.cur&&SEV.cur.k==='vanePass'));
// a tap goes on
await pg.evaluate(()=>{sevClear();LOG.first=0;LOG.firstVane=0;fjTake();LOG.q.cutL=1;const s=LOG.q.steps[0];B.x=s.x-75;B.z=s.z-25;B.h=Math.atan2(-(s.x-B.x),-(s.z-B.z));B.speed=5});
c=null;for(let i=0;i<80&&!c;i++){await raw(6);c=await cut()}
r=await pg.evaluate(()=>{let n=0;while(CUT.on&&n<20){cutNext();n++}TEST.step(.05);return {n,cut:CUT.on,left:!!FCU.j,i:LOG.q.i}});ok('tapped through: over in a few taps, nothing left on deck',!r.cut&&r.n<=6&&!r.left&&r.i===1&&r);
const er=await pg.evaluate(()=>TEST.errors.splice(0));if(er.length)console.log(er);ok('no errors',!er.length);await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
