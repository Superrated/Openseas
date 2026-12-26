// fishing, trading, hailing and the spyglass, with a real finger on the screen (the robot of voyage.js never does these)
// node hand.js [game] [fish,trade,hail,spy]
const kit=require('./kit');
(async()=>{const K=await kit(process.argv[2]||'out/game'),{pg}=K,want=(process.argv[3]||'fish,trade,hail,spy').split(',');
await pg.evaluate(()=>{window.T=(s,dt=1/30)=>{const n=Math.round(s/dt);for(let i=0;i<n;i++){TEST.noRender=true;TEST.now+=dt*1000;frame(TEST.now)}};
window.calm=()=>{for(let i=0;i<50&&(CUT.on||SPG.on);i++){CUT.on?cutNext():spgNext();T(.1)}};
menuAct('play');T(1);calm();for(const k in UNL)LOG.unl[k]=1;LOG.ob=99;obApply();CRS.on=false;LOG.coins=400;
window.said=[];const s=say;say=function(w,t){said.push((w?w+': ':'')+t);return s.apply(this,arguments)};const h=hint;hint=function(t){said.push('('+t+')');return h.apply(this,arguments)};
window.goSea=n=>{const c={king:'Zoutmond'}[n];const L=ISL.filter(e=>e.o.reg===n&&e.o.land!==false);for(const e of L)for(let a=0;a<6.2;a+=.4){const x=e.o.x+Math.sin(a)*(e.o.r+190),z=e.o.z+Math.cos(a)*(e.o.r+190);if(groundH(x,z)<-14&&seaAt(x,z)===n){B.x=x;B.z=z;B.speed=0;B.anchor=false;return e.o.name}}};
window.quiet=()=>{ENC.cur=null;ENC.t=999;SIGHT.cd=999;COG.cd=999;if(typeof SEV!=='undefined')SEV.cd=999}});
// a finger: only if the button is really on top there
const tap=async sel=>{const q=await pg.evaluate(sel=>{const e=typeof sel==='string'?[...document.querySelectorAll(sel.split('|')[0])].find(b=>b.offsetWidth&&(!sel.includes('|')||b.textContent.includes(sel.split('|')[1]))):null;if(!e)return{no:'not there'};e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return e===t||e.contains(t)?{x,y,w:r.width|0,h:r.height|0}:{no:'covered by '+(t&&(t.id||t.className||t.tagName)),x,y}},sel);if(q.no){console.log('   !!',sel,q.no);return false}await pg.touchscreen.tap(q.x,q.y);return q};
if(want.includes('fish')){
 for(const sea of ['king','witch','drown','murk','ember','sleep','frost']){
  // the fight by a hand that sees 0.2 s late and is not very steady; the button itself is pressed by a real finger once per sea
  const at=await pg.evaluate(s=>{const n=goSea(s);quiet();T(1);calm();quiet();B.speed=0;return n},sea);
  const c=await tap('#bFish');
  const r=await pg.evaluate(async s=>{const R={cast:FSH.state,n:0,win:0,snap:0,off:0,slow:0,kinds:{},t:0};
   const run=late=>{let g=0;while(FSH.state==='wait'&&g<60){quiet();B.speed=Math.min(B.speed,1);T(.1);g+=.1}if(FSH.state!=='bite')return'no bite: '+FSH.state;T(.55);if(FSH.state!=='bite')return'late';fishTap();const f=REEL.f,q=[];let t=0;while(REEL.on&&t<40){q.push(REEL.zone-REEL.tens);const e=q.length>7?q[q.length-7]:0;if(Math.random()<.35)REEL.hold=e+(Math.random()-.5)*.08>0;T(1/30);B.speed=Math.min(B.speed,1);t+=1/30}REEL.hold=false;return[f.id,t,said[said.length-1]]};
   LOG.hold={};for(let k=0;k<14;k++){if(k||FSH.state==='off'){if(FSH.state==='off')fishTap()}const q=run();if(typeof q==='string'){R[q]=(R[q]||0)+1;continue}R.n++;R.t+=q[1];if(/snaps/.test(q[2]))R.snap++;else if(/shakes/.test(q[2]))R.off++;else{R.win++;R.kinds[q[0]]=(R.kinds[q[0]]||0)+1}if(FSH.state!=='off')fishReel();LOG.hold={}}
   R.t=+(R.t/R.n).toFixed(1);R.last=said.slice(-2);return R},sea);
  console.log('fish',sea,'at',at,'button',c.w+'x'+c.h,JSON.stringify(r));}
 // one whole catch with the finger, holding on the button itself
 await pg.evaluate(()=>{goSea("king");quiet();T(1);B.speed=0;if(FSH.state!=='off')fishReel();LOG.hold={}});await tap('#bFish');
 await pg.evaluate(()=>{let g=0;while(FSH.state!=='bite'&&g++<900){quiet();B.speed=0;T(.1)}});await pg.screenshot({path:'out/hd_bite.png'});await tap('#bFish');await pg.evaluate(()=>TEST.step(.3));await pg.screenshot({path:'out/hd_reel.png'});
 const cdp=await pg.context().newCDPSession(pg),bx=await pg.evaluate(()=>{const r=$('bFish').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});let down=false;
 for(let i=0;i<260;i++){const s=await pg.evaluate(()=>{T(.1);B.speed=0;return[REEL.on,REEL.zone-REEL.tens]});if(!s[0])break;if((s[1]>0)!==down){down=!down;await cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:bx[0],y:bx[1]}]:[]})}}
 if(down)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 console.log('one catch by finger:',await pg.evaluate(()=>JSON.stringify([LOG.hold,said.slice(-2)])));await pg.evaluate(()=>TEST.step(.4));await pg.screenshot({path:'out/hd_caught.png'});
}
if(want.includes('trade')){
 const st=()=>pg.evaluate(()=>[LOG.coins,JSON.stringify(LOG.hold)].join(' '));
 await pg.evaluate(()=>{LOG.coins=300;LOG.hold={cod:3,mackerel:2};const e=TEST.teleport('Zoutmond');T(1);calm();openHarbour(e);T(.2);for(let i=0;i<20&&HBT.on;i++)document.querySelector('.hmOn').click()});
 console.log('before',await st());await tap('#pnlB button|market')||await tap('#pnlB .hb|market');await pg.waitForTimeout(100);await pg.screenshot({path:'out/hd_market.png'});
 if(await pg.evaluate(()=>![...document.querySelectorAll('#pnlB button')].some(b=>b.textContent==='Buy')))console.log('   !! no market open',await pg.evaluate(()=>$('pnlB').innerText.slice(0,300)));
 await tap('#pnlB button|Buy');console.log('bought',await st());await tap('#pnlB button|Sell all');console.log('all fish sold',await st());for(let i=0;i<30&&await tap('#pnlB button|Buy');i++)if(await pg.evaluate(()=>[...document.querySelectorAll('#pnlB button')].filter(b=>b.textContent==='Buy').every(b=>b.disabled)))break;console.log('bought until it stops',await st());
 console.log('first line of the card',await pg.evaluate(()=>$('pnlB').innerText.slice(0,120).replace(/\n/g,' / ')));
 // is there a trip that pays? every good, bought at one harbour, sold at the best other one of the same sea
 console.log('best trips',await pg.evaluate(()=>{const o={};LOG.mkt={};for(const s of SEA_ORDER){const L=[];for(const e of ISL.filter(e=>e.o.reg===s&&e.o.land!==false)){B.x=e.o.x+e.o.r+60;B.z=e.o.z;for(let i=0;i<40&&!(e.lab&&e.lab.econ);i++)T(.1);if(e.lab&&e.lab.econ)L.push({o:e.o,lab:e.lab})}let b=[-1e9],W=0,P=0;for(const e of L){W+=Object.keys(priceList(e).buys).length}for(const a of L)for(const [g,p] of priceList(a).sells)for(const c of L)if(c!==a){const q=sellPrice(c,g);if(q>p*1.1)P++;if(q-p>b[0])b=[q-p,g,a.o.name,p,c.o.name,q]};o[s]=L.length+' harbours, '+P+' trips that pay; best: '+b.join(' ')}return o}));
 await tap('#pnlX');
}
if(want.includes('hail')){
 for(const [n,mk,b] of [['cog',()=>{goSea("king");quiet();T(1);SPEC.sea='king';for(let i=0;i<30&&!COG.on;i++)cogStart();B.x=COG.x+12;B.z=COG.z;B.speed=0},'#bHail'],['fisher',()=>{COG.on=false;if(COG.g)COG.g.visible=false;$('pnl').style.display='none';goSea("king");quiet();T(.5);SIGHT.cur=null;SIGHT.kinds=['fisher'];for(let i=0;i<40&&!SIGHT.cur;i++){SIGHT.cd=-1;T(.1)}if(!SIGHT.cur)SIGHT.cur={kind:'fisher',x:B.x+20,z:B.z,t:0,life:75},FISHER.g||(FISHER.g=fisherMake()),FISHER.g.visible=true;B.x=SIGHT.cur.x+10;B.z=SIGHT.cur.z;B.speed=0},'#bChat']]){
  await pg.evaluate(f=>{eval('('+f+')')();T(.3);TEST.step(.1)},mk.toString());await pg.screenshot({path:'out/hd_'+n+'.png'});const q=await tap(b);await pg.evaluate(()=>TEST.step(.5));await pg.screenshot({path:'out/hd_'+n+'2.png'});
  console.log(n,JSON.stringify(q),await pg.evaluate(()=>JSON.stringify([said.slice(-3),$('pnl').style.display,LOG.sights,LOG.spec.hails])));
  if(n==='cog'){const c0=await pg.evaluate(()=>LOG.coins);await tap('#pnlB button|Buy');console.log('   bought from her',c0,'→',await pg.evaluate(()=>LOG.coins+' '+JSON.stringify(LOG.hold)));await tap('#pnlX')}}
}
if(want.includes('spy')){
 for(const [n,f] of [['Zoutmond',null],['Saltgate',null]]){
 await pg.evaluate(n=>{LOG.photos={};const e=TEST.teleport(n,{d:160});T(1);calm();quiet();B.speed=0;B.anchor=true;const a=Math.atan2(e.o.x-B.x,e.o.z-B.z);window.want=a;T(.5)},n);
 await tap('#bSpy');await pg.evaluate(()=>{T(1.2);TEST.step(.1)});
 // drag on the looking side until the island is in the circle
 let k=0;for(;k<30;k++){const o=await pg.evaluate(()=>{const v=new THREE.Vector3();camera.getWorldDirection(v);const w=wrapA(Math.atan2(v.x,v.z)-want);return w});if(Math.abs(o)<.08)break;const d=Math.max(-90,Math.min(90,o/.007));const c=await pg.context().newCDPSession(pg);const x=290,y=330;await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=4;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+d*i/4,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.evaluate(()=>T(.2))}
 await pg.evaluate(()=>TEST.step(.3));await pg.screenshot({path:'out/hd_spy_'+n+'.png'});const c0=await pg.evaluate(()=>LOG.coins);const q=await tap('#bSnap');await pg.evaluate(()=>TEST.step(1));
 console.log('spy',n,'drags',k,JSON.stringify(q),await pg.evaluate(()=>JSON.stringify([Object.keys(LOG.photos),LOG.coins,said.slice(-2)])),'was',c0);await tap('#bSpy');console.log('   away:',await pg.evaluate(()=>!SPY.on));}
 console.log('album',await pg.evaluate(()=>{openLogbook('album');return $('pnlB').querySelectorAll('img').length+' pictures in the album'}));
}
await K.end()})().catch(e=>{console.error(e);process.exit(1)});
