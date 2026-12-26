// the version for strangers: nothing of the workshop in it, and everything a player uses still works
const {execSync}=require('child_process'),kit=require('./kit');
(async()=>{const out=__dirname+'/out/release';console.log(execSync('node '+__dirname+'/../tools/release/build.js '+out).toString().trim());
const K=await kit(out),{pg}=K;
await pg.evaluate(()=>{localStorage.setItem('opensea.settings',JSON.stringify({dev:true}));localStorage.setItem('openSeaBal','{"krakenHits":99}');localStorage.setItem('opensea.lines','[greet.any]\nXX')});
await pg.reload();await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});
const r=await pg.evaluate(async()=>{const o={};const step=s=>TEST.step(s,{dt:1/15});
for(const n of ['DEV','PREC','EVL','lsnOpen','devStop'])o[n]=eval('typeof '+n);
o.dev=SET.dev;o.kraken=BAL.krakenHits;o.lines=LINES.sec['greet.any']&&LINES.sec['greet.any'].length>2;
const bad=[];const scan=w=>{for(const e of document.querySelectorAll('button,a,h3,h4,b,span,p')){const t=(e.textContent||'').trim();if(e.offsetWidth&&t.length<200&&/\bDEV\b|\beditor\b|world data|developer|listening round|event lab/i.test(t))bad.push(w+': '+t.slice(0,60))}};
step(1);scan('title');menuSettings();scan('settings');o.settings=[...document.querySelectorAll('#menu .r>span:first-child')].map(e=>e.textContent).join(', ');menuControls();scan('how');menuCredits();scan('credits');
menuAct('play');while(CUT.on)cutNext();step(5);while(CUT.on)cutNext();scan('sea');
dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',shiftKey:true}));step(.2);o.edit=edOpen;
$('coin').click();o.logbook=$('pnl').style.display;scan('logbook');for(const b of [...document.querySelectorAll('#pnlB .tabs button')]){b.click();scan('logbook '+b.textContent)}$('pnlX').click();
WC.show();step(.3);$('w_leg').click();scan('legend');o.legend=$('w_legend').textContent.length;WC.hide();$('w_legend').style.display='none';
LOG.seen.Zoutmond=1;chartToggle();step(.5);o.chart=chartOpen;scan('chart');chartToggle();
o.bad=bad;return o});
console.log(r);await K.end()})();
