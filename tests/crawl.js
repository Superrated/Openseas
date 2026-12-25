// opens every menu and presses every button, once. Pictures in out/ui_*.png, what happened on the screen.   node crawl.js
(async()=>{const fs=require('fs');const k=await require('./kit.js')('out/robot',{seed:5,dpr:1});const {pg}=k;let n=0;const log=[];
const pic=async l=>{const f='out/ui_'+String(n++).padStart(2,'0')+'.png';await pg.screenshot({path:f,timeout:150000});log.push([f,l]);};
const st=()=>pg.evaluate(()=>{const p=$('pnl'),m=$('menu');return JSON.stringify([getComputedStyle(p).display==='flex'?p.innerText.slice(0,90).replace(/\n/g,' / '):'',m.classList.contains('on')?m.innerText.slice(0,60).replace(/\n/g,' / '):'',WC.open,document.body.className])});
const H=process.argv[2]==='harbour';await k.go(1);if(!H){await pic('title');

for(const f of ['menuSlots()','menuSettings()','menuControls()',"menuAct('credits')"]){await pg.evaluate(f);await pg.waitForTimeout(400);const o=await pg.evaluate(()=>{const c=document.querySelector('#menu .card');return c&&[c.scrollHeight,c.clientHeight,c.innerText.split(/\s+/).length]});console.log(f,o);await pic(f)}
await pg.evaluate(()=>menuSettings());console.log('settings pressed:',await pg.evaluate(()=>{const o=[];const keep=JSON.stringify(SET);const L=[...document.querySelectorAll('#menu [data-s]')].map(b=>[b.dataset.s,b.dataset.v]);for(const [s,v] of L){const b=[...document.querySelectorAll('#menu [data-s]')].find(b=>b.dataset.s===s&&b.dataset.v===v);b.click();o.push(s+'='+SET[s]+(String(SET[s])===v?'':' WRONG'))}Object.assign(SET,JSON.parse(keep));setSave();return o.join(' ')}));
}
await pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.coins=2400;LOG.open=3;LOG.visited={Zoutmond:1};LOG.vane.won=true;LOG.story=LOG.story||{};LOG.story.bookCut=1;CRS.on=false;SET.dev=true;TEST.teleport('Zoutmond',{a:.7,d:70})});await k.go(5);
if(!H){
const vis=()=>pg.evaluate(()=>[...document.querySelectorAll('button.rb,.rb,#coin,#wind,#trim,#spd')].filter(b=>{const c=getComputedStyle(b),r=b.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&r.width>2}).map(b=>{const r=b.getBoundingClientRect();return[b.id||b.className,(b.title||''),(b.textContent||'').trim().slice(0,20),Math.round(r.width)+'x'+Math.round(r.height),Math.round(r.x)+','+Math.round(r.y)].join('|')}));
console.log('HUD',(await vis()).join('\n    '));await pic('hud');
console.log('ALL .rb',await pg.evaluate(()=>[...document.querySelectorAll('.rb')].map(b=>b.id+':'+(b.title||b.textContent.trim().slice(0,14))).join(' ')));
for(const id of ['bAnchor','bReef','bRow','bFish','bSpy','bWhis','bChart','coin','bMenu','bDev','bEdit','bChat','bHail','bLog']){const r=await pg.evaluate(id=>{const b=$(id);if(!b)return'NOT THERE';const v=getComputedStyle(b).display!=='none';const e=TEST.errors.length;try{b.click()}catch(x){return 'ERR '+x.message}TEST.noRender=true;TEST.step(.4,{dt:.05});return (v?'':'(hidden) ')+(TEST.errors.length>e?'ERROR '+TEST.errors.at(-1):'ok')},id);await pg.waitForTimeout(350);console.log('press',id,r,await st());await pic('press '+id);await pg.evaluate(id=>{if(WC.open){try{const c=[...document.querySelectorAll('#chart button,#wc button,button')].find(b=>/^(×|✕|Close|Back)/i.test(b.textContent.trim())&&b.getBoundingClientRect().width>2);c&&c.click()}catch(e){}WC.open=false;const w=$('chart');if(w)w.style.display='none'}if(id==='bEdit'&&edOpen)toggleEd();if(id==='bSpy')spyToggle(false);$('pnl').style.display='none';if(MENU.paused)menuPause(false);const d=$('dev');if(d&&id==='bDev')$('bDev').click();if(B.anchor)toggleAnchor();TEST.step(.3)},id)}
await pg.evaluate(()=>{menuPause(true)});await pic('pause');await pg.evaluate(()=>menuPause(false));
// the logbook, tab by tab
await pg.evaluate(()=>openLogbook());const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#pnl .tabs button')].map(b=>b.textContent));console.log('LOGBOOK TABS',tabs.join(', '));
for(let i=0;i<tabs.length;i++){const r=await pg.evaluate(i=>{openLogbook();const b=document.querySelectorAll('#pnl .tabs button')[i];b.click();const c=document.querySelector('#pnl .pc');return [c.scrollHeight,c.clientHeight,c.innerText.split(/\s+/).length,TEST.errors.length]},i);await pg.waitForTimeout(250);console.log('  tab',tabs[i],r);await pic('log '+tabs[i])}
}
// the harbour card, row by row
await pg.evaluate(()=>{$('pnl').style.display='none';const e=ISL.find(e=>e.o.name==='Zoutmond');openHarbour(e)});await pg.waitForTimeout(500);await pic('harbour talk');
const flush=()=>pg.evaluate(()=>{for(let i=0;i<14;i++){const b=document.querySelector('#pnlB .hmOn');if(b)b.click()}});await flush();await pic('harbour card');
const rows=await pg.evaluate(()=>[...document.querySelectorAll('#pnl button.hb')].map(b=>[b.querySelector('b')&&b.querySelector('b').textContent,b.querySelector('small')&&b.querySelector('small').textContent,b.disabled]));console.log('HARBOUR ROWS',rows.map(r=>r.join(' | ')).join('\n    '));
for(const [t,,dis] of rows){if(dis||/Cast off|Regatta/.test(t))continue;const r=await pg.evaluate(t=>{const e=ISL.find(e=>e.o.name==='Zoutmond');$('pnl').style.display='none';LOG.coins=2400;openHarbour(e);for(let i=0;i<14;i++){const b=document.querySelector('#pnlB .hmOn');if(b)b.click()}const b=[...document.querySelectorAll('#pnl button.hb')].find(b=>b.querySelector('b')&&b.querySelector('b').textContent===t);if(!b)return 'row gone';const n=TEST.errors.length;b.click();return (TEST.errors.length>n?'ERROR '+TEST.errors.at(-1):'ok')},t);await pg.waitForTimeout(500);const back=await pg.evaluate(()=>{const c=document.querySelector('#pnl .pc');return [[...document.querySelectorAll('#pnl button')].map(b=>b.textContent.trim().slice(0,26)).slice(0,14).join(' ; '),c&&c.scrollHeight,c&&c.clientHeight]});console.log('row',t,'=>',r,JSON.stringify(back));await pic('row '+t)}
fs.writeFileSync('out/ui.json',JSON.stringify(log));await k.end();
require('child_process').execSync(`python3 - <<'P'
import json
from PIL import Image,ImageDraw
L=json.load(open('out/ui.json'))
for h in range(0,len(L),14):
  im=Image.new('RGB',(7*290,2*535),'white')
  for i,(f,t) in enumerate(L[h:h+14]):
    p=Image.open(f).convert('RGB').resize((286,510));im.paste(p,((i%7)*290,(i//7)*535+22));ImageDraw.Draw(im).text(((i%7)*290+4,(i//7)*535+4),t,fill='black')
  im.save('out/ui_sheet%d.png'%(h//14))
P`);process.exit()})()
