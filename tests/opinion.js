// DEV > "Your opinion" (play/dev-opinion.js): every entry is tapped in turn; lists page errors and where each one put the boat, and takes
// a picture of the menu and of each place (out/<tag>_*.png).   node opinion.js [out/game] [tag] [pics|nopics]      (from tests/, after prep.sh)
(async()=>{const [root='out/game',tag='op',pics='pics']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
const n=await pg.evaluate(()=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;ENC.cool=SEV.cd=1e9;TEST.noRender=false;return DEV.sections[0][0]==='Your opinion'?DEV.sections[0][1].length:0}).catch(e=>0);
if(!n){console.log('no "Your opinion" section at the top of DEV');await k.end();process.exit(1)}
const shot=async name=>{if(pics!=='pics')return;await pg.evaluate(()=>TEST.step(.034));await pg.waitForTimeout(150);await pg.evaluate(()=>TEST.step(.02));await pg.screenshot({path:`out/${tag}_${name}.png`,timeout:150000})};
await pg.evaluate(()=>{$("bDev").style.display="";$("bDev").onclick()});await pg.waitForTimeout(500);await shot('menu');
await pg.evaluate(()=>{$('dev').scrollTop=520});await pg.waitForTimeout(200);await shot('menu2');
let bad=0;
for(let i=0;i<n;i++){
 const r=await pg.evaluate(async i=>{const [lab,fn]=DEV.sections[0][1][i];const b=[B.x,B.z];let er='';try{fn()}catch(e){er=e.message}
  for(let q=0;q<24;q++){TEST.step(.25,{dt:1/30});for(let c=0;c<3&&(CUT.on||SPG.on);c++){if(CUT.on)cutNext();else spgNext()}await new Promise(r=>setTimeout(r,2))}
  return {lab,er,moved:Math.round(Math.hypot(B.x-b[0],B.z-b[1])),open:DEV.open,guard:typeof GD!=='undefined'&&GD.on?String(GD.on.id||GD.on.sea||'on'):'',pnl:$('pnl').style.display!=='none'&&$('pnl').style.display!=='' ,errs:TEST.errors.splice(0).slice(0,2)}},i);
 await shot(i+1);
 await pg.evaluate(async()=>{for(let q=0;q<160;q++){TEST.step(.5,{dt:1/20});for(let c=0;c<3&&(CUT.on||SPG.on);c++){if(CUT.on)cutNext();else spgNext()}if(q%8===0)await new Promise(r=>setTimeout(r,2))}const e=TEST.errors.splice(0).slice(0,2);window.__e=e;try{devStop();$('pnl').style.display='none'}catch(x){}});
 const later=await pg.evaluate(()=>window.__e);
 console.log(`${r.lab}: moved ${r.moved} m`+(r.guard?', fight on':'')+(r.pnl?', a panel open':'')+(r.er?'  THREW '+r.er:'')+(r.errs.length?'  ERRORS '+r.errs.join(' | '):'')+(later.length?'  LATER ERRORS '+later.join(' | '):''));
 if(r.er||r.errs.length||later.length)bad++}
console.log(bad?'FAILED: '+bad:'ok');await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
