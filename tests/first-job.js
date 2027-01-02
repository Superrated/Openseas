// the first job, from the quay of Zoutmond to Lantaarnduin: the gold frame on the first harbour card, the crate, the knock, the sheep in the water and on the deck, the pay,
// the spyglass afterwards, the toll cutter as the first thing after it; and that an older save keeps everything.   node first-job.js [out/game]   pictures: out/fj-*.png
(async()=>{const [root='out/game']=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.5});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
let bad=0;const ok=(t,v)=>{console.log((v&&v!==''?'ok      ':'FAILED  ')+t+' '+(v===true?'':JSON.stringify(v)));if(!v)bad++};
const go=(n,dt=.1)=>pg.evaluate(async([n,dt])=>{for(let i=0;i<n;i++){for(let q=0;q<12&&CUT.on;q++){if(SEA3.choice){const b=SEA3.choice.querySelector('button');if(b)b.click()}cutNext()}for(let q=0;q<9&&SPG.on;q++)spgNext();TEST.step(dt);if(i%20===0)await new Promise(r=>setTimeout(r,1))}},[n,dt]);
const shot=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.05)});await pg.waitForTimeout(250);await pg.screenshot({path:`out/fj-${n}.png`});await pg.evaluate(()=>{TEST.noRender=true})};
const talk=()=>pg.evaluate(()=>{for(let q=0;q<14&&HBT.on;q++){hbtFinish();const b=document.querySelector('#pnlB .hmOn');if(b)b.click()}});
ok('a new sailor',await pg.evaluate(()=>LOG.first===0&&!LOG.firstOld&&!Object.keys(LOG.visited).length&&OB_STEPS.map(s=>s.id).join()));
// the lesson is done, he ties up at Zoutmond for the first time
await pg.evaluate(()=>{window.SAID_=[];const s=say;say=function(w,t){SAID_.push((w?w+': ':'')+t);return s.apply(this,arguments)};const n=sayNow;sayNow=function(w,t){SAID_.push((w?w+': ':'')+t);return n.apply(this,arguments)};
 LOG.course=1;LOG.ob=2;CRS.on=false;courseEnd&&CRS.g&&(CRS.g.visible=false);TEST.noRender=true;WX.auto=false;TEST.teleport('Zoutmond',{a:1,d:60});openHarbour(ISL.find(e=>e.o.name==='Zoutmond'))});await go(20);await talk();await go(5);
let r=await pg.evaluate(()=>({next:(document.querySelector('.hbNext')||{}).textContent,rows:[...document.querySelectorAll('#pnlB .hbList .hb b')].map(b=>b.firstChild.textContent),said:SAID_.splice(0),spy:getComputedStyle($('bSpy')).display,ob:LOG.ob,card:$('obCard')&&$('obCard').classList.contains('on')}));
console.log(r);ok('the gold frame asks, with a button',/crate for the three posts/.test(r.next)&&/Take the crate/.test(r.next));ok('no jobs board yet, nobody gossips',!r.rows.some(t=>/Jobs/.test(t))&&!r.said.some(t=>/:/.test(t))&&r);
await shot('quay');
await pg.evaluate(()=>[...document.querySelectorAll('#pnlB .hb')].find(b=>/Take the crate/.test(b.textContent)).click());await go(5);
r=await pg.evaluate(()=>({q:LOG.q&&LOG.q.title,first:LOG.first,next:(document.querySelector('.hbNext')||{}).textContent,guide:LOG.ob+'/'+OB_STEPS.length}));ok('taken',r.q==='Bertel’s crate'&&r.first===1&&r);
await shot('taken');await pg.evaluate(()=>castOff());await go(120);
ok('spyglass waits, the guide is over',await pg.evaluate(()=>getComputedStyle($('bSpy')).display==='none'&&LOG.ob>=OB_STEPS.length&&!$('obCard').classList.contains('on')));
ok('nothing else turns up',await pg.evaluate(()=>deckHeld()==='first'&&!SEV_KINDS.toll.ok()));
// halfway
await pg.evaluate(()=>{const s=LOG.q.steps[0];B.x=s.x*.6;B.z=s.z*.6;B.h=Math.atan2(-(s.x-B.x),-(s.z-B.z));B.speed=5});await go(30);
ok('it knocks',await pg.evaluate(()=>/knocks/.test(SAID_.join())&&SAID_.splice(0).join('|')));await pg.evaluate(()=>{TEST.noRender=false});await go(20);await shot('knock');
// at the posts
await pg.evaluate(()=>{const s=LOG.q.steps[0];B.x=s.x-90;B.z=s.z-20;B.h=Math.atan2(-(s.x-B.x),-(s.z-B.z));B.speed=5});await go(80);
r=await pg.evaluate(()=>({i:LOG.q.i,said:SAID_.splice(0),d:Math.round(dist2(LOG.q.steps[1].x,LOG.q.steps[1].z)),prop:QP.kind,gh:+groundH(LOG.q.steps[1].x,LOG.q.steps[1].z).toFixed(1),hud:$('qhud').textContent,rope:!!document.querySelector('#bRope')&&getComputedStyle(document.querySelector('#bRope')).display}));console.log(r);
ok('the sheep jumps (in a short cut: tests/first-cuts.js)',r.i===1&&r.prop==='fsheep'&&r.gh<-3);
await pg.evaluate(()=>{const s=LOG.q.steps[1];B.x=s.x-Math.sin(B.h+2.2)*-14;B.z=s.z-Math.cos(B.h+2.2)*-14;B.speed=0;B.anchor||toggleAnchor();cam.yo=2.2;cam.idle=0;TEST.noRender=false;s.v=0.01});await go(25);await shot('swim');
// too fast past her: easier each time; then slowly
await pg.evaluate(()=>{B.anchor&&toggleAnchor();LOG.q.steps[1].v=1.3});
r=await pg.evaluate(async()=>{const s=LOG.q.steps[1],a=[];for(let n=0;n<3;n++){ERR.cd=-1;FJ.cd=-1;B.x=s.x+3;B.z=s.z+3;B.speed=7;TEST.step(.1);TEST.step(.1);a.push(+s.slow.toFixed(1)+'/'+LOG.q.i)}return a});ok('too fast: not aboard, and easier the next time',r[0].endsWith('/1')&&parseFloat(r[1])>parseFloat(r[0])&&r);
await pg.evaluate(()=>{const s=LOG.q.steps[1];B.x=s.x+4;B.z=s.z+4;B.speed=1.5});await go(10);
r=await pg.evaluate(()=>({i:LOG.q.i,said:SAID_.splice(0),ab:!!FJ.ab,y:FJ.ab&&+FJ.ab.g.position.y.toFixed(2),inWater:!!QP.m}));console.log(r);ok('aboard',r.i===2&&r.ab&&!r.inWater);
for(const [n,y] of [['deck-back',0],['deck-side',1.7],['deck-front',3.3]]){await pg.evaluate(y=>{B.speed=4;cam.yo=y;cam.idle=0;TEST.noRender=false},y);await go(25);await shot(n)}
// home to Lantaarnduin
await pg.evaluate(()=>{window.C0=LOG.coins;TEST.noRender=true;TEST.teleport('Lantaarnduin',{a:1,d:70});openHarbour(ISL.find(e=>e.o.name==='Lantaarnduin'))});await go(20);await talk();await go(5);
r=await pg.evaluate(()=>({first:LOG.first,q:LOG.q,paid:LOG.coins-C0,done:(document.querySelector('.hbDone')||{}).textContent,jobs:regMissions(),need:seaNeed('king'),next:(document.querySelector('.hbNext')||{}).textContent,ab:!!FJ.ab,rows:[...document.querySelectorAll('#pnlB .hbList .hb b')].map(b=>b.firstChild.textContent)}));console.log(r);
ok('paid on the quay, one job and one island counted',r.first===2&&!r.q&&r.paid>=110&&/She does that/.test(r.done)&&r.jobs===1&&r.need===1&&!r.ab);
await shot('home');await pg.evaluate(()=>castOff());await go(120);
r=await pg.evaluate(()=>({spy:getComputedStyle($('bSpy')).display,told:LOG.firstSpy,hint:$('hint').textContent}));console.log(r);
ok('the spyglass is there now',r.spy!=='none'&&r.told===1);
await pg.evaluate(()=>{B.x=0;B.z=-600;B.h=1.6;B.speed=5;LOG.clock=700;LOG.firstT=650;DECK.t=99;TEST.step(.1)});r=await pg.evaluate(()=>({toll:SEV_KINDS.toll.ok(),hand:deckHand().map(c=>c.k).join(),held:deckHeld(),quiet:Math.round(DIR.quiet)}));console.log(r);ok('the cutter is next',r.toll&&r.hand==='toll');
for(let i=0;i<9&&!(await pg.evaluate(()=>SEV.cur&&SEV.cur.k==='toll'));i++){await pg.evaluate(()=>{if(ISL.some(e=>islNear(e,B.x,B.z,260))){B.x=0;B.z=-600}});await go(80)}
r=await pg.evaluate(()=>({cur:SEV.cur&&SEV.cur.k,soft:SEV.cur&&SEV.cur.soft,toll:SEV.cur&&SEV.cur.toll,ask:SEA3.choice&&SEA3.choice.textContent}));console.log(r);ok('she comes, and is soft on a new sailor',r.cur==='toll'&&r.soft===true);
await pg.evaluate(()=>{TEST.noRender=false});await go(10);await shot('toll');
// the copper bottom
ok('the first sheet of copper is 5%',await pg.evaluate(()=>{sevClear();LOG.hull=100;const a=boatSpeedK();LOG.refit.copper=1;const b=boatSpeedK();LOG.refit.copper=3;const c=boatSpeedK();LOG.refit.copper=0;return Math.abs(b/a-1.05)<1e-6&&Math.abs(c/a-1.09)<1e-6}));
await pg.evaluate(()=>{TEST.noRender=true;SEA3.choice&&seaChoiceClose();TEST.teleport('Zoutmond',{a:1,d:60});openHarbour(ISL.find(e=>e.o.name==='Zoutmond'))});await go(20);await talk();await go(5);await pg.evaluate(()=>openHarbour(HBR.e));
r=await pg.evaluate(()=>[...document.querySelectorAll('#pnlB .hbList .hb')].map(b=>b.textContent));console.log(r);ok('the yard says what there is to want, and the jobs board is back',r.some(t=>/copper bottom: she sails faster · 140/.test(t))&&r.some(t=>/Jobs/.test(t)));
await shot('zoutmond-after');
// a save from before: everything stays, and the job is not pressed on somebody who has worked
r=await pg.evaluate(()=>{const keep=JSON.stringify(LOG);LOG.first=0;LOG.firstOld=1;LOG.firstSpy=1;LOG.qdone=[];LOG.cargoStats.done=0;LOG.cargoStats.late=0;LOG.stats.bounties=0;const a={can:fjCan(),isNew:fjNew(),toll:SEV_KINDS.toll.ok()};LOG.cargoStats.done=1;a.worked=fjCan();LOG.cargoStats.done=0;LOG.open=2;a.far=fjCan();TEST.step(.1);a.spy=getComputedStyle($('bSpy')).display;return a});console.log(r);
ok('an older save: offered only with no work done in the first sea, nothing held back',r.can&&!r.isNew&&!r.worked&&!r.far&&r.spy!=='none');
const er=await pg.evaluate(()=>TEST.errors.splice(0));if(er.length)console.log(er);ok('no errors',!er.length);await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
