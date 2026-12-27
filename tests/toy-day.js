// the day she launched the toy boat (play/toy-day.js): the memory played gently, roughly and with no hands at all. It must end by itself, put everything back, and
// the game must go on after it. Lists how long it took, how often the little boat was swamped, how it ended, what was said.
//   node toy-day.js [out/robot] [tag] [gentle,rough,none,skip,look,late,pirate] [pics|nopics]      (run from tests/, after prep.sh)
//   look: from the one look at the toy boat, as in the story. late: a save that had its look before the memory existed. skip: a tap at every picture.
//   pirate: with the pirate sloop, at night (the memory has his old boat and its own light; then his own again)
(async()=>{const [root='out/robot',tag='toy',how='gentle,rough,none,skip,look,late,pirate',pics='pics']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1.25,q:process.env.Q||''});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
await pg.evaluate(()=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=3;CRS.on=false;TEST.noRender=true;LOG.story.seat=2;LOG.story.bookCut=1;LOG.story.keep.witch=1;
 // open water in the Witch Waters, clear of everything
 const e=ISL.find(q=>q.o.name===MAIN.witch),w=gdWater(e.o.x,e.o.z,e.o.r+500,e.o.r+1500,-8,300);devTo(w.x,w.z);window.HOME=[B.x,B.z];D.sail.windWander=0;window.REACH=()=>{B.h=WIND.wf+1.8};window.HEARD=[];
 const _l=castSpeaks;castSpeaks=function(w,t){HEARD.push((w?w+': ':'')+t);return _l.apply(this,arguments)};});await k.go(3);
const shot=async n=>{if(pics!=='pics')return;await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.034)});await pg.waitForTimeout(450);await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000});await pg.evaluate(()=>{TEST.noRender=true})};
let bad=0;
for(const h of how.split(',')){
 const was=await pg.evaluate(h=>{while(CUT.on)cutNext();while(SPG.on)spgNext();LOG.ship.boat=h==='pirate'?'pirate':'sloop';shipApply();ENC.cool=SEV.cd=1e9;HEARD.length=0;LOG.story.mem={};LOG.story.looked=h==='late'?{witch:1}:{};WX.tod=h==='pirate'?.9:.42;herThings();B.speed=3;REACH();B.anchor=false;SMO.quiet=0;SMO.last=-999;SPG.last=undefined;
  const was={x:B.x,z:B.z,h:B.h,tod:WX.tod,zw:cam.zw};window._x=window._x||inX;window._y=window._y||inY;inX=()=>0;inY=()=>0;
  if(h==='look'||h==='late'){LQ.length=0;lineEl.style.opacity=0}else toyPlay();
  // hands: gentle eases before it goes too fast and hauls in when she nearly stops; rough hauls in and swings about
  if(h==='gentle'||h==='pirate'){inY=()=>TOY.on&&!CUT.on?(B.speed>2.55?1:B.speed<1.7&&!B.gB?-.6:0):0;inX=()=>{if(!TOY.on||CUT.on)return 0;const e=wrapA(TOY.h-B.h);return Math.abs(e)<.03?0:clamp(-e*2,-1,1)}}
  if(h==='rough'){inY=()=>TOY.on&&!CUT.on&&TOY.ph==='go'?-1:0;inX=()=>TOY.on&&!CUT.on?Math.sin(TOY.t*.9)*.8:0}
  return was},h);
 const R=await pg.evaluate(async()=>{let t=0;while(!TOY.on&&t<150){if(!smallClear(200)||t%12===6)[B.x,B.z]=HOME;if(dirBusy()&&t%3===0)seaClear();if(STORY.bottle){scene.remove(STORY.bottle.m||STORY.bottle);STORY.bottle=null}TEST.step(.25,{dt:1/30});t+=.25;while(SPG.on)spgNext();if(CUT.on&&CUT.i===0&&t>40)cutNext();await 0}return {on:TOY.on,wait:t,back:TOY.on&&{...TOY.back}}});
 if(!R.on){console.log(h+': NEVER STARTED '+JSON.stringify(await pg.evaluate(()=>({clear:smallClear(130),sp:B.speed,lq:LQ.length,ln:lineEl.style.opacity,ev:EVUI.t,ch:!!SEA3.choice,keep:!!KEEPS.m,pass:PASS.on,bot:!!STORY.bottle,ship:!!STORY.ship,ec:!!(ECHO.wake||ECHO.ghost),x:LOG.cross,st:WX.stS,cap:CAP.t,race:RACE.state,hert:HERT.k,last:SMO.last,q0:SPG.last,time,reel:REEL.on,dock:[DOCK.on,DOCK.out],ok:smallOk(),q:SMO.quiet,cut:CUT.on,busy:dirBusy()}))));bad++;continue}
 if(R.wait)Object.assign(was,R.back);
 let play=0,all=0,top=0,seen={},ph='';const snaps=h==='gentle'?{launch:[.5,3,6],play:[3,10,20]}:h==='rough'?{launch:[],play:[2]}:h==='pirate'?{launch:[],play:[4]}:{launch:[],play:[]};
 for(let i=0;i<400;i++){
  const s=await pg.evaluate(async skip=>{TEST.step(.25,{dt:1/30});if(skip&&CUT.on)cutNext();await new Promise(r=>setTimeout(r,2));return {on:TOY.on,ph:TOY.ph,cut:CUT.on,i:CUT.i,ct:CUT.t,tips:TOY.tips,sp:B.speed,end:TOY.end,tt:TOY.tt}},h==='skip');
  all+=.25;if(!s.cut&&s.on){play+=.25;top=Math.max(top,s.sp)}
  if(s.ph==='open'&&snaps.launch.length&&s.ct>=snaps.launch[0])await shot(h+'_launch'+snaps.launch.shift());
  if(s.on&&!s.cut&&snaps.play.length&&play>=snaps.play[0])await shot(h+'_play'+snaps.play.shift());
  if(s.ph==='tip'&&!seen['tip'+s.tips]&&s.tt>1.4&&(h==='rough'||h==='none')){seen['tip'+s.tips]=1;if(s.tips<3)await shot(h+'_tip'+s.tips)}
  if(s.ph==='bell'&&!seen.bell&&s.tt>.7){seen.bell=1;await shot(h+'_bell')}
  if(s.ph==='end'&&s.cut&&(h==='gentle'||h==='rough'||h==='pirate')&&!seen['e'+s.i]&&s.ct>[1.6,3,4][s.i]){seen['e'+s.i]=1;await shot(h+'_end'+s.i)}
  if(!s.on&&!s.cut)break}
 const e=await pg.evaluate(async was=>{const at={x:B.x,z:B.z};const r={moved0:Math.hypot(B.x-was.x,B.z-was.z),tod:WX.tod,zw:cam.zw,gd:GD.on,cls:document.body.className,filt:renderer.domElement.style.filter,ship:shipNow().id===LOG.ship.boat&&!!PIRG.on===(LOG.ship.boat==='pirate'),cast:CAST.live.filter(g=>g.userData.H.id==='pip').length};inX=()=>0;inY=()=>0;TEST.step(12,{dt:1/30});r.stop=[SPG.on,CUT.on,chartOpen,MENU.paused,B.anchor,WIND.ws.toFixed(2)].join();r.went=Math.hypot(B.x-at.x,B.z-at.z);r.sp=B.speed;r.tips=TOY.tips;r.end=TOY.end;r.said=HEARD.splice(0);r.mem=LOG.story.mem.witch;r.hert=!!(HERT.m&&HERT.m.visible);r.err=TEST.errors.splice(0).slice(0,3);return r},was);
 const wrong=[];if(e.moved0>60)wrong.push('not back: '+e.moved0.toFixed(0)+' m');if(Math.abs(e.tod-was.tod)>.03)wrong.push('hour '+e.tod);if(!e.ship)wrong.push('wrong boat');if(Math.abs(e.zw-was.zw)>.01)wrong.push('zoom');if(e.gd||/toyOn|cutOn/.test(e.cls)||e.filt||e.cast||!e.hert)wrong.push('left behind '+JSON.stringify([e.gd,e.cls,e.filt,e.cast,e.hert]));if(e.went<8)wrong.push('she does not sail on: '+e.went.toFixed(1)+' '+e.stop);if(play>50)wrong.push('too long');if(e.err.length)wrong.push(...e.err);
 if((h==='look'||h==='late')&&!e.mem)wrong.push('not remembered');
 console.log(`${h}: ${R.wait?'waited '+R.wait+' s, ':''}sailed ${play} s, in all ${all} s, swamped ${e.tips}x, ended '${e.end}', top ${top.toFixed(1)} m/s; after it ${e.went.toFixed(0)} m in 12 s; said ${e.said.join(' | ')}`+(wrong.length?'\n   WRONG '+wrong.join(' ; '):''));bad+=wrong.length;
}
console.log(bad?'FAILED: '+bad:'ok');await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
