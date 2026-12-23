// every story scene of the DEV menu started and run for a while; errors, and a picture of each. node story-scenes.js <game> [filter]
(async()=>{const [root,f]=process.argv.slice(2);const mk=async()=>{const k=await require('./kit.js')(root,{dpr:1});await k.pg.setViewportSize({width:480,height:270});await k.pg.evaluate(()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;LOG.ob=99;LOG.open=8;TEST.step(.2);while(CUT.on)cutNext();window.DS=()=>DEV.sections.find(q=>q[0]==='Story & bosses')[1].filter(q=>!/reset|Stop/i.test(q[0]))});return k};
let k=await mk();const names=await k.pg.evaluate(()=>DS().map(q=>q[0]));await k.end();
for(const n of names){if(f&&!n.toLowerCase().includes(f))continue;k=await mk();
await k.pg.evaluate(n=>DS().find(q=>q[0]===n)[1](),n);await new Promise(r=>setTimeout(r,2500));
const r=await k.pg.evaluate(async()=>{for(let j=0;j<60;j++){for(let q=0;q<9&&CUT.on;q++)cutNext();if(SPG.on)SPG.on=false;TEST.step(.25,{dt:1/12});await new Promise(r=>setTimeout(r,10))}TEST.noRender=false;TEST.step(.04);TEST.step(.04);return [GD.on||'',END.st,__R.info.render.calls,__R.info.render.triangles,TEST.errors.slice(0,2)]});
await k.pg.screenshot({path:`out/sc_${n.replace(/\W+/g,'_')}.png`});console.log(n,JSON.stringify(r));await k.pg.close()}process.exit()})()
