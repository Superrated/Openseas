// minutes 15 to 30 of a new voyage: one line for what is left to do, copper at any carpenter of the Kingdoms, and Admiral Vane going by once before the race.
//   node before-vane.js [out/game]   pictures: out/bv-*.png
(async()=>{const [root='out/game']=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:7,dpr:1.5});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
let bad=0;const ok=(t,v)=>{console.log((v&&v!==''?'ok      ':'FAILED  ')+t+' '+(v===true?'':JSON.stringify(v)));if(!v)bad++};
const go=(n,dt=.1)=>pg.evaluate(async([n,dt])=>{for(let i=0;i<n;i++){for(let q=0;q<12&&CUT.on;q++){if(SEA3.choice){const b=SEA3.choice.querySelector('button');if(b)b.click()}cutNext()}for(let q=0;q<9&&SPG.on;q++)spgNext();TEST.step(dt);if(i%20===0)await new Promise(r=>setTimeout(r,1))}},[n,dt]);
const shot=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.05)});await pg.waitForTimeout(250);await pg.screenshot({path:`out/bv-${n}.png`});await pg.evaluate(()=>{TEST.noRender=true})};
const talk=()=>pg.evaluate(()=>{for(let q=0;q<14&&HBT.on;q++){hbtFinish();const b=document.querySelector('#pnlB .hmOn');if(b)b.click()}});
// a new sailor, the crate delivered and the cutter gone
await pg.evaluate(()=>{window.SAID_=[];const s=say;say=function(w,t){SAID_.push((w?w+': ':'')+t);return s.apply(this,arguments)};
 LOG.course=1;LOG.ob=99;CRS.on=false;CRS.g&&(CRS.g.visible=false);LOG.visited={Zoutmond:1,Lantaarnduin:1};LOG.qdone=['the three posts'];LOG.first=2;LOG.firstSpy=1;LOG.clock=400;LOG.firstT=330;LOG.deck.own.king=1;LOG.coins=265;LOG.hull=100;TEST.noRender=true;WX.auto=false;TEST.teleport('Drieschouw',{a:1,d:300});B.speed=5;TEST.step(.1)});
let r=await pg.evaluate(()=>{const S=nextStep();return {t:S.t,s:S.s,at:S.at,due:vpsDue(),beat:LOG.story.beatT}});console.log(r);
ok('one line for what is left',r.t==='One more island, one more job'&&/Vane will race you/.test(r.s));ok('she does not come before the second island',!r.due);ok('the planned moments do not start from nothing',r.beat>=100);
// the second island: its carpenter sheathes in copper
await pg.evaluate(()=>{TEST.teleport('Drieschouw',{a:1,d:70})});await go(40);await pg.evaluate(()=>openHarbour(ISL.find(e=>e.o.name==='Drieschouw')));await go(20);await talk();await go(5);await pg.evaluate(()=>openHarbour(HBR.e));
r=await pg.evaluate(()=>[...document.querySelectorAll('#pnlB .hbList .hb')].map(b=>b.textContent));console.log(r);ok('the carpenter of Drieschouw has the copper bottom',r.some(t=>/Your boat.*copper bottom: she sails faster · 140/.test(t)));await shot('drieschouw');
await pg.evaluate(()=>[...document.querySelectorAll('#pnlB .hb')].find(b=>/Your boat/.test(b.textContent)).click());await go(3);await shot('carpenter');
r=await pg.evaluate(()=>{const c=LOG.coins,b=[...document.querySelectorAll('#pnlB button')].find(b=>b.textContent==='Fit'&&!b.disabled);if(b)b.click();return {fit:!!b,lv:refitLv('copper'),paid:c-LOG.coins,said:SAID_.splice(0).filter(t=>/Copper/.test(t)),k:+boatSpeedK().toFixed(3)}});console.log(r);ok('fitted there: 140 coins, 5% faster',r.fit&&r.lv===1&&r.paid===140&&/^The carpenter/.test(r.said[0]||''));
await pg.evaluate(()=>{openHarbour(HBR.e)});r=await pg.evaluate(()=>{const S=nextStep();return {t:S.t,s:S.s,need:seaNeed('king')}});console.log(r);ok('then: one more job',r.need===0&&r.t==='One more job');
// out at sea: she goes by
await pg.evaluate(()=>{castOff()});await go(120);
await pg.evaluate(()=>{window.HH_=WIND.wf+1.9;window.ROOM_=vpsRoom(HH_);window.PUT_=()=>{B.x=ROOM_.x;B.z=ROOM_.z;B.h=HH_;B.speed=6};PUT_();DIR.quiet=0;cam.yo=0;cam.idle=99;TEST.noRender=false});await go(150);await pg.evaluate(()=>PUT_());
let seen=null;for(let i=0;i<40&&!seen;i++){await pg.evaluate(()=>{B.h=HH_;cam.idle=99});await go(15);seen=await pg.evaluate(()=>SEV.cur&&SEV.cur.k==='vanePass'&&{t:Math.round(time),d:Math.round(dist2(SEV.cur.x,SEV.cur.z)),pin:SEV_KINDS.vanePass.pin(SEV.cur).name})}
console.log(seen);ok('Admiral Vane comes up from astern',seen&&seen.d>100&&seen.pin==='Admiral Vane');
const tr=[],vis={n:0,y:0};let shot1=0,shot2=0;for(let i=0;i<260;i++){await go(5);const s=await pg.evaluate(()=>{const S=SEV.cur;if(!S||S.k!=='vanePass')return null;cam.idle=99;B.h=S.h;/* (he holds his course, as somebody at the helm would) */const q=new THREE.Vector3(S.x,3.2,S.z).project(camera),bx=new THREE.Vector3(B.x,3.2,B.z).project(camera).x;const see=Math.abs(q.x)<.9&&q.z<1&&Math.abs(q.x-bx)>=.3;/* (in the picture, and clear of his own boat and sail) */return {see,qx:+q.x.toFixed(2),al:Math.round((S.x-B.x)*S.fx+(S.z-B.z)*S.fz),d:Math.round(dist2(S.x,S.z)),ph:S.ph,v:+S.v.toFixed(1),vb:+B.speed.toFixed(1),hold:+S.hold.toFixed(0),pill:$('seaPill').textContent}});if(!s)break;if(i%8===0)tr.push(s);if(s.al>6&&s.ph<2){vis.n++;if(s.see)vis.y++}
 if(!shot1&&s.al>8){shot1=1;await pg.evaluate(()=>{cam.yo=0;cam.idle=0;TEST.noRender=false});await go(2);await shot('alongside')}
 if(!shot2&&s.ph===1&&s.hold>6){shot2=1;await pg.evaluate(()=>{TEST.noRender=false});await go(2);await shot('ahead')}}
console.log(tr.map(s=>`${s.ph}:${s.al}/${s.d} x${s.qx}${s.see?'+':'-'} h${s.hold}`).join('  '));
r=await pg.evaluate(()=>({said:SAID_.splice(0).filter(t=>/cutter|wake/.test(t)),fv:LOG.firstVane,cur:SEV.cur&&SEV.cur.k,kids:SEV.g.children.length,due:vpsDue(),pill:$('seaPill').style.opacity}));console.log(r);
console.log('in the picture, clear of his own sail:',vis.y+' of '+vis.n+' looks');ok('he sees her once she is past',vis.n>8&&vis.y/vis.n>0.7&&vis);
ok('she passes, eases, and is gone',r.said.some(t=>/as if you were moored/.test(t))&&!r.cur&&r.kids===0);ok('you held her wake: she looked round',r.fv===2&&r.said.some(t=>/looks round/.test(t)));ok('once',!r.due);
// fallen behind: she goes without a word; an older save never sees her
r=await pg.evaluate(async()=>{LOG.firstVane=0;PUT_();const S=sevForce('vanePass');if(!S)return 'no room';for(let i=0;i<1500&&SEV.cur===S;i++){if(S.ph===1)B.speed=Math.min(B.speed,1);TEST.step(.1)}const a={fv:LOG.firstVane,gone:SEV.cur!==S,said:SAID_.splice(0).filter(t=>/wake/.test(t)).length};LOG.firstVane=0;LOG.firstOld=1;a.old=vpsDue();LOG.firstOld=0;LOG.firstVane=1;return a});console.log(r);
ok('fallen behind: gone, nothing said; an older save never sees her',r.fv===1&&r.gone&&!r.said&&!r.old);
// his one tap under DEV
await pg.evaluate(()=>{LOG.firstVane=1;sevClear();vpsDev()});await go(10);await pg.waitForTimeout(2800);await go(10);ok('DEV, Vane goes by: she comes',await pg.evaluate(()=>!!(SEV.cur&&SEV.cur.k==='vanePass')));
const er=await pg.evaluate(()=>TEST.errors.splice(0));if(er.length)console.log(er);ok('no errors',!er.length);await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
