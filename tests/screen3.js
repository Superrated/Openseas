// the calm screen: questions, the great wave, logbook, market, settings, how to play (out/s3.png).   node screen3.js
(async()=>{const k=await require('./kit.js')('out/robot',{seed:5,dpr:1.25});const {pg}=k;await k.go(1);const P=[];const shot=async n=>{await pg.waitForTimeout(350);await pg.screenshot({path:'out/s3_'+n+'.png',timeout:150000});P.push(n)};
await pg.evaluate(()=>menuSettings());await shot('settings');await pg.evaluate(()=>menuControls());await shot('how');console.log('how to play',await pg.evaluate(()=>{const c=document.querySelector('#menu .card');return [c.scrollHeight,c.clientHeight,c.innerText.split(/\s+/).length]}));
await pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=3;LOG.seaIntro={king:1};LOG.visited={Zoutmond:1};LOG.vane.won=true;LOG.story.beat=99;LOG.story.bookCut=1;LOG.up.told=1;CRS.on=false;coins(900);LOG.fishing.caught={mackerel:3,eel:1,'golden bream':1};TEST.teleport('Zoutmond',{a:.7,d:600});B.anchor=false});await k.go(6);
const draw=()=>pg.evaluate(()=>{TEST.noRender=false;TEST.step(.05);hudStack();TEST.step(.05);hudStack()});
const over=()=>pg.evaluate(()=>{const c=document.querySelector('#seaChoice')||document.querySelector('.ww-lab'),a=c.getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),['trim','wind','bAnchor','bFish','bSpy','bChart','coin'].filter(i=>{const b=$(i).getBoundingClientRect();return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom}),['line','hint','evCard','enc','seaPill'].filter(i=>{const s=getComputedStyle($(i));return s.visibility!=='hidden'&&+s.opacity>.1&&$(i).textContent.trim()}),SLOT.on]});
await pg.evaluate(()=>encStart('pirates'));await k.go(1);await pg.waitForTimeout(2200);await k.go(1);await draw();console.log('pirates',await over());await shot('pirates');
await pg.evaluate(()=>{encEnd(null);LOG.hold={mackerel:2}});await k.go(6);await pg.evaluate(()=>{for(let i=0;i<9&&!SEV.cur;i++)sevForce('toll')});await k.go(1);await draw();console.log('toll',await over());await shot('toll');
await pg.evaluate(()=>{seaChoiceClose();sevClear();LQ.length=0});await k.go(5);await pg.evaluate(()=>dreadWaveStart());await k.go(3);await draw();console.log('wave',await over());await shot('wave');
await pg.evaluate(()=>{if(DREAD.wave)DREAD.wave.done=1;DREAD.wave=null});await k.go(3);
await pg.evaluate(()=>{TEST.errors.length=0;openLogbook()});await shot('story');await pg.evaluate(()=>openLogbook('coll'));await shot('coll');await pg.evaluate(()=>openLogbook('goals'));await shot('goals');await pg.evaluate(()=>openLogbook('album'));await shot('album');
await pg.evaluate(()=>{$('pnl').style.display='none';LOG.hold={mackerel:3,eel:2,rope:1};const e=ISL.find(e=>e.o.name==='Zoutmond');TEST.teleport('Zoutmond',{a:.7,d:60})});await k.go(4);await pg.evaluate(()=>{const e=ISL.find(e=>e.o.name==='Zoutmond');openHarbour(e);for(let i=0;i<14;i++){const b=document.querySelector('#pnlB .hmOn');if(b)b.click()}openTrade(e)});await shot('market');
console.log('sell all',await pg.evaluate(()=>{const c=LOG.coins;const b=[...document.querySelectorAll('#pnl .tr button')].find(b=>b.textContent==='Sell all');b.click();return [LOG.coins-c,JSON.stringify(LOG.hold)]}));
await pg.evaluate(()=>[...document.querySelectorAll('#pnl .tabs button')][1].click());await shot('yard');
await pg.evaluate(()=>{HBR.e=null;$('pnl').style.display='none';WC.show()});await k.go(1);await shot('chart');await pg.evaluate(()=>{WC.hide();SET.lefty=true;setApply()});await k.go(1);await draw();await shot('lefty');
console.log(await pg.evaluate(()=>TEST.errors.slice(0,4)));await k.end();
require('child_process').execSync(`python3 - <<'P'
from PIL import Image,ImageDraw
L='${P.join(' ')}'.split()
im=Image.new('RGB',(7*290,2*530),'white')
for i,n in enumerate(L[:14]):
  im.paste(Image.open('out/s3_'+n+'.png').convert('RGB').resize((286,510)),((i%7)*290,(i//7)*530+18));ImageDraw.Draw(im).text(((i%7)*290+4,(i//7)*530+3),n,fill='black')
im.save('out/s3.jpg',quality=92)
P`);process.exit()})()
