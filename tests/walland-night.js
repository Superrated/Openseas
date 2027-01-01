// the night run round Walland (js/play/walland-night.js, a tryout). Called by walland-landings.js, from tests/, after prep.sh; out/robot
//   node walland-landings.js dark  <list> [windFrom] [out/x]      phone pictures: x_z_h[_what]  what: b the beam on him, b-2 two seconds before, pNN the patrol NN m ahead (pNNs: her lantern on him), c cradle aboard
//   node walland-landings.js night [winds] [habits] [seeds] [tides]  robots carry the cradle: careful bold clumsy still west quits; tides hf mf lo mr (as he takes it: none)
const PLAN=pg=>pg.evaluate(()=>{R.brain=()=>{};const free=(x,z)=>LND.F.O[wrcCell(x,z)]!==1&&wrcRead(LND.F.D,x,z)>9;
 R.way=(gx,gz,wall)=>{const F=LND.F,g=wrcRoute(F,()=>1,[[gx,gz]],wall);let q;do q=g.next();while(!q.done);return q.value.T};
 const tt=(T,x,z)=>{const k=wrcCell(x,z);let b=1e9;for(const q of [0,1,-1,WRG.w,-WRG.w])if(T[k+q]!==undefined)b=Math.min(b,T[k+q]+(q?1.2:0));return b>1e8?400:b};
 R.plan=()=>{const S=LND.S,X=B.x-S.x,Z=B.z-S.z,H=WNH,M=R.hab,ch=H.on&&(H.mode==='chase'),see=H.on&&H.clear&&H.d<330,NG=D.sail.nogo+.1;let b=null;const G=R.T;
  const care=M.care&&see||ch&&M.flee,rng=WNT.SEE.far*wntShow()*(M.margin||1.05);
  if(Math.hypot(R.goal[0]-X,R.goal[1]-Z)<20)return Math.atan2(-(R.goal[0]-X),-(R.goal[1]-Z));
  if(R.hab.quit&&R.q)return Math.atan2(-(R.goal[0]-X),-(R.goal[1]-Z));if(Math.abs(X)>860||Math.abs(Z)>440)return Math.atan2(X*1,Z*1);const now=tt(G,X,Z);
  for(let q=-12;q<=12;q++){const h=B.h+q*.25,r=Math.abs(wrapA(h-WIND.wf));if(r<NG)continue;const v=Math.max(3,D.sail.speed*WIND.ws*polar(r,D.sail.nogo)*.85);let c=Math.abs(q)*.12+(r<NG?9:0),ok=1;
   for(const s of [2,4,7,10]){const x=X-Math.sin(h)*v*s,z=Z-Math.cos(h)*v*s;if(!free(x,z)||wtdHold(x,z)>.3&&!ch){c+=s<5?40:14/s*2;ok=0;break}
    if(s>=7)c+=Math.max(-15,(tt(G,x,z)-now))*(ch?.12:.5);
    if(care){const hx=H.x-Math.sin(H.h)*H.sp*s*(ch?0:1),hz=H.z-Math.cos(H.h)*H.sp*s*(ch?0:1),d=Math.hypot(hx-x,hz-z),R0=ch?190:rng;if(d<R0&&wntClear(hx,hz,x,z))c+=(1-d/R0)*(ch?16:12);if(ch){if(!wntPass(x,z))c-=1.5}}}
   if(!b||c<b.c)b={c,h}}
  return b?b.h:WIND.wf+NG*(wrapA(B.h-WIND.wf)>0?1:-1)};
 inX=()=>{if(!R.T||LND.st!=='sail')return 0;const M=R.hab;if(time>(R.pt||0)){R.pt=time+(M.slow||.5);R.ph=R.plan();if(M.wob)R.ph+=(Math.random()-.5)*M.wob}if(M.away&&time>(R.look||0)){R.look=time+6+9*Math.random();R.aw=time+1+1.5*Math.random()}if(M.away&&time<R.aw)return 0;
  const w=clamp(-wrapA(R.ph-B.h)*2.2,-1,1);R.hx=(R.hx||0)+(w-(R.hx||0))*.2;return Math.abs(R.hx)<.05?0:R.hx};inY=()=>0;});
//   node walland-landings.js day [winds] [seeds]   the black sail by day: lost behind rocks, over the flats, or not minded at all
module.exports=async(pg,what,args)=>{
await pg.evaluate(()=>{R.ready=async()=>{for(let i=0;i<900&&!(WNG.P&&WNB.T&&WTC.made);i++){tick();await new Promise(r=>RealTimeout(r,1))}};
 R.night=async(k,w,tod)=>{R.tod=tod||.92;for(let i=0;tod&&i<400&&DARK>.2;i++)tick();wallandNight(k);for(let i=0;i<30;i++){tick();await new Promise(r=>RealTimeout(r,2))}windFrom(w);R.tod=tod||.92;await R.ready();for(let i=0;i<5;i++){tick();await new Promise(r=>RealTimeout(r,130))}};});
if(what==='dark'){const [list,w='200',out='out/nt']=args;await pg.evaluate(async w=>{await R.night('cape',+w)},w);let k=0;
 for(const p of list.split(',')){const [x,z,h,o='']=p.split('_');const r=await pg.evaluate(async([x,z,h,o,n])=>{
  LND.s.n=/c/.test(o)?1:0;LND.s.cloth=/y/.test(o)?1:0;WNH.on&&wntGone();TER.lamp=LND.s.n?0:1;const S=LND.S;await put(x,z,h/100,60);R.pin=[B.x,B.z,B.h,/s0/.test(o)?0:4];
  const P=o.match(/p(\d+)(s?)(m?)/);if(P){const a=B.h+(P[3]?.25:-.12),d=+P[1];LND.s.n=1;wntPut('patrol',1,1);WNH.x=x-Math.sin(a)*d;WNH.z=z-Math.cos(a)*d;WNH.h=a+Math.PI+(P[2]?0:.5);if(P[2])WNH.mode='chase',WNH.last=[x,z],WNH.lk=1;for(let i=0;i<14;i++)tick();}
  const b=o.match(/b(-?[\d.]*)/);if(b){const dx=x-LND.LAMP[0],dz=z-LND.LAMP[2],a=Math.atan2(dz,dx)-(+(b[1]||0))*-.42*-1;let g=0;while(Math.abs(wrapA(WNB.ba-a))>.03&&g++<900)tick(1/50)}
  await SHOT(n);R.pin=null;return [x,z,o,'lit '+(WNB.lit||0).toFixed(2),'table '+(wntBeamIn(x,z)===null?'dark':'open'),WNH.on?'patrol '+WNH.mode+' '+(WNH.d|0)+' clear '+WNH.clear:'',R.said.splice(0).filter(t=>!/hint/.test(t)).join('/')].join(' ')},[+x,+z,+h,o,out+'_'+k++]);console.log(r)}}
if(/night|film|day/.test(what))await PLAN(pg);
if(what==='night'){const [winds='200',habits='careful,bold,clumsy,still,west,quits',seeds='1',tides='']=args;
await pg.evaluate(()=>{ R.habs={careful:{care:1,flee:1},bold:{flee:1,margin:1},clumsy:{care:1,flee:1,slow:1.6,wob:.5,away:1},still:{care:0,flee:1,stop:1},west:{care:1,flee:1,west:1},quits:{care:1,flee:1,quit:90},none:{}};
 R.go1=async(hab,w,tide,seed)=>{R.hab=R.habs[hab];R.T=null;R.tod=0;await R.night('hut',w);R.tod=0;windFrom(w);{let s=seed*7919+13;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
  LND.st!=='sail'&&0;await run(14,()=>LND.st==='lie');if(LND.st!=='lie')return 'not alongside '+LND.st;await run(.5);const btn=t=>[...document.querySelectorAll('#lndBar button')].find(q=>q.textContent.includes(t));
  const pic=async n=>{if(R.pics)await SHOT(R.pics+'_'+String(R.pn=(R.pn||0)+1).padStart(2,'0')+'_'+n)};await pic('offer');if(!btn('cradle'))return 'no offer '+lndEl.innerText+R.said.slice(-3);btn('cradle').click();await run(4,()=>btn('Cast off'));if(tide)wtdSet(tide[0],tide[1]);const V0=WTD.v;await run(.3);await run(1.5);await pic('take');btn('Cast off').click();await run(6,()=>LND.st==='sail');
  const A=WTC.arch;R.goal=[-170,-216];R.T=R.way(-170,-224,R.hab.west?(x,z)=>Math.abs(x-400)<40&&z>100?(x>400?1:2):0:null);
  const o={t:0,gap:0,bump0:R.bumps.length},t0=time;let last=time,lits=0;R.cv=R.ch=R.cn=0;let ser=[],lm='',stuck=0;
  while(time-t0<700){const H=WNH;const ev=H.on&&H.clear&&H.d<300||WNT.lits>lits||LND.s.n===2||(WNT.ease>0);lits=WNT.lits;if(ev){if(time-last>o.gap)o.gap=time-last;last=time}
   const X=B.x-LND.S.x,Z=B.z-LND.S.z;if(H.mode!==lm&&H.on){ser.push((time-t0|0)+H.mode[0]+(H.d|0));lm=H.mode;if(R.pics){await run(1);await pic((time-t0|0)+H.mode)}}else if(R.pics&&time>(R.pnT||0)+14){R.pnT=time;await pic((time-t0|0)+'')}
   if(H.mode==='chase')R.cv+=B.speed,R.ch+=H.sp,R.cn++;
   if(R.hab.stop){const st=H.on&&H.clear&&H.d<170&&H.mode!=='chase'&&time>(R.nos||0);if(st&&!B.anchor)toggleAnchor(),R.st0=time;else if(!st&&B.anchor||B.anchor&&time-R.st0>45)toggleAnchor(),R.nos=time+8}
   if(R.hab.quit&&time-t0>R.hab.quit){R.goal=[700,900];if(!R.q)R.q=1,R.T=R.way(700,500)}
   if(LND.s.n===2&&WNT.cr){const g=[WNT.cr.x-LND.S.x,WNT.cr.z-LND.S.z];R.goal=g;if(!R.fe||time>R.fe)R.fe=time+6,R.T=R.way(g[0],g[1])}
   else if(R.fe){R.fe=0;R.goal=[-170,-216];R.T=R.way(-170,-224)}
   if(R.hab.quit&&LND.far>850){o.end='left: n '+LND.s.n+' patrol '+H.on;break}
   if(Math.hypot(X+170,Z+220)<34&&LND.s.n===1){if(wtcOpen()){o.end='there';break}o.wait=(o.wait||0)+.5}
   await run(.5)}
  if(R.pics&&o.end==='there'){R.T=null;R.pin=null;R.goal=null;for(const [x,z] of [...WTC.way,[-147,-163]])for(let i=0;i<260&&Math.hypot(B.x-LND.S.x-x,B.z-LND.S.z-z)>3.5&&LND.near!=='cove';i++){const h=Math.atan2(-(x-B.x+LND.S.x),-(z-B.z+LND.S.z));B.h+=clamp(wrapA(h-B.h),-.07,.07);B.speed=Math.max(B.speed,2.4);tick();if(i===60&&x<-166)await pic('mouth')}await pic('pool');$('bLand').click();await run(16,()=>LND.st==='lie');await run(1);await pic('three');await run(3);const m=btn('morning');o.end+=' bowls '+(m?'morning':'NO')+' '+R.said.filter(t=>!/hint|Pop/.test(t)).join(' / ');m&&m.click();await run(4);await pic('dawn');await run(9);await pic('dawn2');o.end+=' st '+LND.st+' n '+LND.s.n}
  o.t=Math.round(time-t0);o.gap=Math.round(Math.max(o.gap,time-last));R.T=null;R.q=0;if(B.anchor)toggleAnchor();
  return [hab,'wind '+w,'tide '+V0.toFixed(1)+'>'+WTD.v.toFixed(1),o.end||'NOT THERE '+[B.x-LND.S.x|0,B.z-LND.S.z|0],o.t+' s','lit '+WNT.lits,'spots '+WNT.spots,'chases '+WNT.seen,'shook '+WNT.shook,'caught '+WNT.caught,'close '+WNT.close,'meets '+WNT.meets,'dull '+o.gap,'wait '+(o.wait||0),'bumps '+(R.bumps.length-o.bump0)+' '+[...new Set(R.bumps.slice(o.bump0).map(q=>q.split(',').map(v=>Math.round(v/40)*40).join()))].slice(0,3).join(';'),'v '+(R.cv/(R.cn||1)).toFixed(1)+'/'+(R.ch/(R.cn||1)).toFixed(1),ser.slice(0,24).join(' ')].join(' | ')}});
await pg.evaluate(p=>{R.pics=p},process.env.PICS||'');const TD={hf:[.1,true],mf:[.5,true],lo:[.97,true],mr:[.5,false]};
for(const s of seeds.split(','))for(const w of winds.split(','))for(const t of (tides||'-').split(','))for(const h of habits.split(',')){const r=await pg.evaluate(([h,w,t,s])=>R.go1(h,w,t,s),[h,+w,TD[t]||null,+s]);console.log(r,(await pg.evaluate(()=>TEST.errors.splice(0,3))).join())}}
if(what==='film'){const o=await pg.evaluate(async out=>{const L=[];const hold=async(x,z,h,sp,n)=>{for(let i=0;i<n;i++){R.pin=[LND.S.x+x,LND.S.z+z,h,sp];tick();if(i%10===0)await new Promise(r=>RealTimeout(r,2))}R.pin=null};const say=()=>R.said.splice(0).filter(t=>!/hint|Pop/.test(t)).join(' / ');
 await R.night('cape',200);await put(300,-250,1.2,60);wntPut('patrol',12,1);WNH.x=262;WNH.z=-268;WNH.h=-1.2;WNH.blind=0;WNH.last=[300,-250];WNH.mode='chase';WNT.halt=0;
 for(let i=0;i<300&&!(WNT.halt>0);i++){B.speed=3;tick()}await run(.9);await SHOT(out+'_1halt');L.push('halt '+WNT.caught+say());await run(1.5);await SHOT(out+'_2toss');await run(3);await SHOT(out+'_3afloat');L.push('n '+LND.s.n+' pin '+JSON.stringify(nextTarget()&&nextTarget().name)+' d '+(WNT.cr&&dist2(WNT.cr.x,WNT.cr.z)|0));
 if(WNT.cr){B.h=Math.atan2(-(WNT.cr.x-B.x),-(WNT.cr.z-B.z));for(let i=0;i<300&&LND.s.n===2;i++){B.h=Math.atan2(-(WNT.cr.x-B.x),-(WNT.cr.z-B.z));B.speed=Math.max(B.speed,4);tick()}L.push('fished up n '+LND.s.n)}
 wntGone();WNT.rest=1e9;WTD.keep.push(()=>null);wtdSet(.7,true);
 for(const [x,z,h,n] of [[120,-262,1.45,'4sign250'],[-60,-236,1.25,'5sign100'],[-178,-262,3.1,'6sign60']]){await hold(x,z,h,2,60);for(let g=0;g<200&&WNB.sign.material.opacity<.8;g++){R.pin=[LND.S.x+x,LND.S.z+z,h,0];tick()}await SHOT(out+'_'+n);R.pin=null}
 LND.s.n=3;LND.s.cloth=1;await hold(-60,-236,1.25,2,40);await SHOT(out+'_7after');
 if(1){await R.night('pirate',225,.45);L.push('pirate '+WNH.on+' '+WNH.mode+' '+(WNH.d|0));R.hab={care:0,flee:1};R.goal=[300,260];R.T=null;let n=0,m='',t0=time;B.h=Math.atan2(-(WNH.x-420),-(WNH.z-220));
  for(let i=0;i<2600&&WNH.on;i++){if(WNH.mode!==m){m=WNH.mode;L.push((time-t0|0)+' '+m+' '+(WNH.d|0)+' thrown '+WNH.throws);await SHOT(out+'_8p'+(n++)+m)}
   if(m==='round')B.h+=clamp(wrapA(Math.atan2(-(WNH.x+LND.S.x-B.x),-(WNH.z+LND.S.z-B.z))-B.h),-.04,.04);else if(!R.T){R.T=R.way(300,230)}
   if(m==='chase'&&i%200===0)await SHOT(out+'_8q'+(n++));tick();if(i%10===0)await new Promise(r=>RealTimeout(r,1))}L.push((time-t0|0)+' end on '+WNH.on+' '+WNH.mode+' loot '+LOOT.list.length+say());R.T=null}
 return L},args[0]||'out/fc');console.log(o.join('\n'))}
if(what==='day')for(const s of (args[1]||'1,2').split(','))for(const w of (args[0]||'225,0,90,180').split(','))for(const h of ['rocks','flats','sails on'])console.log(await pg.evaluate(async([w,h,s])=>{{let q=s*7919+13;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647}}
 R.T=null;LOOT.list.length=0;await R.night('pirate',w,.45);await put(470,-262,1.57,5);wntPut('pirate',13,1);R.hab={care:0,flee:h!=='sails on'};R.goal=h==='flats'?[300,230]:[-170,-262];R.T=R.way(...(h==='flats'?[300,230]:[-170,-262]));
 const c0=WNT.caught=0,t0=time;let m='',L=[],mx=0;for(let i=0;i<4400&&WNH.on;i++){if(WNH.mode!==m){m=WNH.mode;L.push((time-t0|0)+m[0]+(WNH.d|0))}tick();if(i%10===0)await new Promise(r=>RealTimeout(r,1))}R.T=null;
 return ['wind '+w,h,'caught '+WNT.caught,'casks '+(WNT.casks||[]).filter(q=>LOOT.list.includes(q)).length,(time-t0|0)+' s',L.join(' ')].join(' | ')},[+w,h,+s]))
if(what==='nightodd'){const o=await pg.evaluate(async()=>{const L=[],bar=()=>lndEl.innerText.replace(/\n+/g,'|'),btn=t=>[...document.querySelectorAll('#lndBar button')].find(q=>q.textContent.includes(t)),last=()=>R.said.filter(t=>/Krijn|Ymke|patrol|^:/.test(t)&&!/Zoutmond/.test(t)).splice(-1)[0],LS=()=>JSON.stringify(Object.entries(localStorage)),ls0=LS();
 const lie=async k=>{const p=LND.at[k];B.x=LND.S.x+p.x+p.nx*14;B.z=LND.S.z+p.z+p.nz*14;B.speed=2;await run(1);lndCome(k);await run(16,()=>LND.st==='lie');await run(.5)};
 await R.night('hut',200);R.tod=0;await run(16,()=>LND.st==='lie');await run(.5);L.push('offer: '+bar());btn('Not tonight').click();await run(.5);L.push('not tonight: '+bar()+' n '+LND.s.n);btn('Cast off').click();await run(7);
 await lie('hut');btn('cradle').click();await run(4,()=>btn('Cast off'));L.push('taken by night: n '+LND.s.n+' tide '+WTD.v.toFixed(2)+' hour '+WX.tod.toFixed(2)+' '+last());btn('Cast off').click();await run(7);L.push('lantern '+TER.lamp+' patrol '+WNH.on);
 await lie('hut');L.push('back at once: '+bar()+' '+last());btn('Cast off').click();await run(7);
 await run(1);await lie(LND.side);L.push('Ymke with it: '+bar()+' '+last()+' cloth '+LND.s.cloth);btn('Cast off').click();await run(7);B.x=LND.S.x+560;B.z=LND.S.z-110;let mx=0;for(let i=0;i<420;i++){tick();mx=Math.max(mx,WNB.lit)}L.push('north side, one round of the lamp: lit '+mx.toFixed(2));
 B.x=LND.S.x+2600;B.z=LND.S.z+900;await run(4);L.push('far away: patrol '+WNH.on+' lamp '+TER.lamp.toFixed(1)+' n '+LND.s.n);R.tod=.45;await run(30);B.x=LND.S.x-170;B.z=LND.S.z-250;await run(20,()=>LND.F&&LND.g.visible);await run(3);L.push('back by day: patrol '+WNH.on+' n '+LND.s.n+' hour '+WX.tod.toFixed(2));
 wtdSet(.8,true);await run(2);await lie('cove');L.push('cove by day: '+bar()+' '+last()+' n '+LND.s.n);btn('morning').click();await run(12);L.push('after: st '+LND.st+' hour '+WX.tod.toFixed(2)+' body '+document.body.className);R.tod=0;
 await lie('hut');L.push('Krijn after: '+bar()+' '+last());(btn('Cast off')).click();await run(7);await lie(LND.side);L.push('Ymke after: '+bar()+' '+last());btn('Cast off').click();await run(7);
 const V=ISL.find(e=>e.o.big&&e.o.form.i===4);HBR.visit=null;await put(66,136,.6,20);R.pin=[B.x,B.z,.6,0];await run(90,()=>V.lvl===2);R.pin=null;openHarbour(V);L.push('village: '+(HM.said&&HM.said.t));HBT.on=false;HM.intro=false;castOff();await run(9,()=>!DOCK.out);
 LND.s.n=1;await put(-60,300,1,20);WRC.nope=0;wrcGo('short',180);for(let i=0;i<300;i++){tick();if(i%20===0)await new Promise(r=>RealTimeout(r,0))}L.push('a race with it aboard: '+WRC.st+' patrol '+WNH.on);wrcOff();wrcClear();
 D.objs=D.objs.filter(o=>!o.big);syncWorld();await run(4);L.push('without Walland: beam '+LAND.u.uBmA.value.w+' lantern '+LAND.u.uLaA.value.w+' patrol '+WNH.on+' lamp '+TER.lamp.toFixed(1)+' furl '+DOCK.furl);L.push('save untouched '+(ls0===LS())+' off '+SAVE.off+' errors '+TEST.errors.length);return L});console.log(o.join('\n'))}
};
