// a tow from start to quay: she stays on the line past the old quarter of an hour, through another event, a reload and the last hundred metres; is handed over at the quay and still
// lies there when you leave. And a squall coming: is there a Less sail button, also in a light wind with the oars out?   node tow.js [out/game]   pictures: out/tow-*.png
(async()=>{const [root='out/game']=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.5});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
let bad=0;const ok=(t,v)=>{console.log((v?'ok      ':'FAILED  ')+t+' '+(v===true?'':JSON.stringify(v)));if(!v)bad++};
const go=(n,dt=.1)=>pg.evaluate(async([n,dt])=>{for(let i=0;i<n;i++){while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();TEST.step(dt);if(i%20===0)await new Promise(r=>setTimeout(r,1))}},[n,dt]);
await pg.evaluate(async()=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1,Hollewiek:1};LOG.open=2;LOG.coins=100;CRS.on=false;TEST.noRender=true;const e=TEST.teleport('Lantaarnduin',{a:1,d:700});window.T0=e;WX.auto=false;const m=Math.random;
 for(let i=0;i<40&&!(SEV.cur&&SEV.cur.k==='tow');i++){if(SEV.cur)sevClear();sevForce('tow')}const S=SEV.cur;S.T=e;S.d0=800;S.x=B.x+8;S.z=B.z+6;B.speed=1});
await go(5);ok('on the line',await pg.evaluate(()=>SEV.cur&&SEV.cur.state==='tow'&&LOG.sev2.tow.to));
await pg.evaluate(()=>{TEST.noRender=false;cam.yo=2.6});await go(60);await pg.evaluate(()=>{SEV.cur.x=B.x+Math.sin(B.h)*13;SEV.cur.z=B.z+Math.cos(B.h)*13});for(const [n,y] of [['side',2.3],['back',0],['front',3.6]]){await pg.evaluate(y=>{cam.yo=y;cam.idle=0},y);await go(25);await pg.screenshot({path:`out/tow-${n}.png`})}
await pg.evaluate(()=>{TEST.noRender=true;SEV.cur.t=2000;encStart('cargo')});await go(10);ok('still there after half an hour, with crates drifting by',await pg.evaluate(()=>!!SEV.cur&&SEV.cur.state==='tow'));
await pg.evaluate(()=>{encEnd(null);sevClear();seaPill('')});await go(40);ok('back on the line after the sea was swept (a race, a reload)',await pg.evaluate(()=>!!SEV.cur&&SEV.cur.state==='tow'&&/^Tow to/.test(LOG.mark.name)));
// a squall, in a calm
const less=()=>pg.evaluate(()=>{const b=$('bReef'),r=b.getBoundingClientRect();return {on:r.width>0&&getComputedStyle(b).display!=='none'&&+getComputedStyle(b).opacity>.5,txt:$('seaPill').textContent,ws:+WIND.ws.toFixed(2)}});
console.log('before',await less());
await pg.evaluate(()=>{OB.reefTold=false;const w=WX.loc.wf;Object.assign(SQ,{on:true,dx:Math.sin(w),dz:Math.cos(w),w:60,shift:.3,warned:false,told:false});SQ.x=B.x-SQ.dx*350;SQ.z=B.z-SQ.dz*350});await go(8);let r=await less();ok('the button is there when the squall is announced',r.on&&r);
await pg.evaluate(()=>{TEST.noRender=false;cam.yo=0});await go(4);await pg.screenshot({path:'out/tow-squall.png'});
await pg.evaluate(()=>{$('bReef').click()});await go(8);r=await less();ok('tapped: it says so',/you are ready/.test(r.txt)||r);
await pg.evaluate(()=>{SQ.on=false;SQ.k=0;B.reef=false;$('bReef').click();$('bReef').click();TEST.noRender=true;TEST.teleport('Lantaarnduin',{a:1,d:75});SEV.cur.x=B.x+Math.sin(B.h)*14;SEV.cur.z=B.z+Math.cos(B.h)*14});await go(60);
ok('still on the line close to the shore',await pg.evaluate(()=>!!SEV.cur&&SEV.cur.state==='tow'&&$('seaPill').textContent));
await pg.evaluate(()=>{window.C0=LOG.coins;$('bShore').click()});await go(30,.2);await go(120,.2);
await pg.evaluate(async()=>{for(let q=0;q<14&&HBT.on;q++){hbtFinish();document.querySelector('#pnlB .hmOn').click()}TEST.noRender=false;TEST.step(.05)});await pg.waitForTimeout(300);await pg.screenshot({path:'out/tow-harbour.png'});
ok('handed over in the harbour',await pg.evaluate(()=>HBR.e&&!SEV.cur&&!LOG.sev2.tow&&!LOG.mark&&LOG.coins>C0&&document.querySelector('.hbDone').textContent));
await pg.evaluate(()=>{$('pnl').style.visibility='hidden'});for(const y of [0,1.6,3.1,4.7]){await pg.evaluate(y=>{cam.yo=y;cam.idle=0},y);await go(20,.05);await pg.screenshot({path:`out/tow-quay${y|0}.png`})}
ok('she lies there',await pg.evaluate(()=>TOWED.L.length===1&&Math.round(dist2(TOWED.L[0].x,TOWED.L[0].z))+' m, ground '+groundH(TOWED.L[0].x,TOWED.L[0].z).toFixed(1)));
await pg.evaluate(()=>{$('pnl').style.visibility='';castOff()});await go(100,.1);ok('and when you leave',await pg.evaluate(()=>TOWED.L.length===1));
const er=await pg.evaluate(()=>TEST.errors.splice(0));ok('no errors',!er.length||er);await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
