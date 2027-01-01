// HOW MUCH IS THERE TO READ, AND TO TAP? Opens every working screen in four saves (start, middle, late, after the end), at the size of his
// phone, takes a picture of each and counts words, rows and buttons. For a before and after: run it on two builds and compare.
// (a line somebody happens to be saying is not counted)
//   node simple.js [out/game] [tag] [start,mid,late,end] [nopics]      (from tests/, after prep.sh)     out/<tag>_<state>_<screen>.png, out/<tag>.json
const fs=require('fs');
(async()=>{const [root='out/game',tag='simple',states='start,mid,late,end',np='']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);
const OUT={},pics=np!=='nopics';
const shot=async(s,n)=>{await pg.waitForTimeout(330);const r=await pg.evaluate(()=>{const v=e=>{const c=getComputedStyle(e),b=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&b.width>1&&b.height>1};
  const m=document.getElementById('menu'),p=document.getElementById('pnl');const el=m.classList.contains('on')?m:getComputedStyle(p).display==='flex'?p:document.getElementById('w_card')&&v(document.getElementById('w_card'))?document.getElementById('w_card'):null;if(!el)return null;
  const M=document.getElementById('pnlM'),mt=M&&el.contains(M)?M.innerText.trim():''; const t=(el.innerText||'').trim().replace(mt,''),sc=el.querySelector('.pc,.card')||el;return {words:(t.match(/[A-Za-z0-9’'+]+/g)||[]).length,btn:[...el.querySelectorAll('button')].filter(v).length,rows:[...el.querySelectorAll('.hb,.tr,.r')].filter(v).length,h:sc.scrollHeight,see:sc.clientHeight,t}});
 (OUT[s]=OUT[s]||{})[n]=r;if(pics)await pg.screenshot({path:`out/${tag}_${s}_${n}.png`,timeout:150000});if(r)console.log(s.padEnd(6),n.padEnd(16),String(r.words).padStart(4)+' words',String(r.rows).padStart(3)+' rows',String(r.btn).padStart(3)+' buttons',r.h>r.see+4?'scrolls '+r.h+'/'+r.see:'')};
await shot('title','title');for(const [n,f] of [['settings','menuSettings()'],['how','menuControls()'],['voyages','menuSlots()']]){await pg.evaluate(f);await shot('title',n)}
await pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;CRS.on=false;ENC.cool=SEV.cd=1e9;encStart=()=>false;for(const q in UNL)LOG.unl[q]=1;window.PG0=storyPage;storyPage=()=>{};LOG.toldStart=1;window.B0=JSON.stringify(LOG)});
const ST={
 start:{at:'Zoutmond',f:()=>{LOG.dist=900;LOG.coins=35;LOG.open=1;LOG.visited={Zoutmond:1};LOG.hold={}}},
 mid:{at:'Lantern Bight',f:()=>{LOG.dist=30000;LOG.coins=420;LOG.open=3;LOG.vane.won=1;LOG.vane.met=1;LOG.guard={king:1,witch:0};LOG.open=2;LOG.visited={Zoutmond:1,Hollewiek:1,Kraaienhoek:1,Veerhaven:1,'Lantern Bight':1,Nettlewick:1};LOG.hold={wool:2,fish:3,'lamp oil':1,'sea salt':1,'salted fish':2};LOG.fishing.caught={fish:4};LOG.qdone=['Hollewiek','Kraaienhoek','Veerhaven'];LOG.cargoStats={done:3};LOG.hm={king:9,witch:2};LOG.hull=62;LOG.story.draw={king:1}}},
 late:{at:'Frostgard',f:()=>{LOG.dist=200000;LOG.coins=2600;LOG.open=7;LOG.vane.won=1;LOG.vane.met=1;LOG.guard={king:1,witch:1,drown:1,murk:1,ember:1,sleep:1};LOG.story.act=1;for(const e of ISL)LOG.visited[e.o.name]=1;LOG.hold={eggs:2,'smoked fish':3};LOG.qdone=ISL.map(e=>e.o.name).filter(n=>n!=='Frostgard');LOG.cargoStats={done:12};LOG.hm={king:9,witch:9,drown:9,murk:9,ember:9,sleep:9,frost:9};LOG.news.again=1;LOG.ship.owned=LOG.ship.owned.concat('cutter');LOG.up.hold=2;for(const s of ['king','witch','drown','murk','ember'])LOG.story.draw[s]=1}},
 end:{at:'Zoutmond',f:()=>{LOG.dist=250000;LOG.coins=1200;LOG.open=8;LOG.vane.won=1;LOG.story.act=1;LOG.story.wren=1;LOG.story.end=6;LOG.story.book=1;for(const q of SEA_ORDER.slice(0,7))LOG.guard[q]=1;for(const e of ISL)LOG.visited[e.o.name]=1;LOG.qdone=ISL.map(e=>e.o.name);LOG.hold={}}}};
for(const s of states.split(',')){const S=ST[s];if(!S)continue;console.log('---- '+s);
 await pg.evaluate(async([n,f])=>{const b=JSON.parse(B0);for(const q in LOG)delete LOG[q];Object.assign(LOG,b);for(const [q,v] of Object.entries({qdone:[],hm:{},guard:{},qlog:{}}))LOG[q]=LOG[q]||v;(0,eval)('('+f+')')();HBR.e=null;HBR.visit=null;$('pnl').style.display='none';if(B.anchor)toggleAnchor();TEST.noRender=true;
  const e=window.EE=TEST.teleport(n,{a:0,d:45});for(let i=0;i<900&&!(e.lab&&e.lab.root&&e.lab.econ);i++){while(CUT.on)cutNext();TEST.step(.3,{dt:.1});await new Promise(r=>setTimeout(r,8))}TEST.noRender=false;TEST.step(.1)},[S.at,S.f.toString()]);
 if(s==='mid')await pg.evaluate(()=>{const o=cargoOffer(EE);if(o)cargoTake(o);LOG.bounty.list=bountyBoard(EE).slice(0,1).map(q=>({...q}));const v=ISL.find(e=>e.o.name==='Nettlewick');LOG.q={isl:'Nettlewick',title:'The big one',steps:[{kind:'sea',x:v.o.x+300,z:v.o.z,r:9,text:'Follow the diving gulls'}],i:0,cov:0,reward:40,giver:'Pier, fishing off the jetty',gift:''};LOG.trove&&(LOG.trove.pieces=1)});
 await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.05);openHarbour(EE)});await shot(s,'talk');
 const flush=()=>pg.evaluate(()=>{for(let i=0;i<16;i++){const b=document.querySelector('#pnlB .hbtNext,#pnlB .hbt button,#pnlB .hmOn');if(b)b.click()}});
 await flush();await shot(s,'harbour');
 const more=await pg.evaluate(()=>{const b=document.querySelector('#pnl .hbMore');if(b)b.click();return !!b});if(more)await shot(s,'more');
 const rows0=await pg.evaluate(()=>{const g=()=>[...document.querySelectorAll('#pnl button.hb')].filter(b=>!b.classList.contains('hbMore')).map(b=>[b.querySelector('b').firstChild.textContent.trim(),b.disabled]);const a=g();openHarbour(EE);return g().concat(a)});const rows=rows0;console.log('      rows: '+rows.map(r=>r[0]+(r[1]?' (grey)':'')).join(' · '));
 for(const [t,dis] of rows){if(dis||/Regatta|Race|Vane|guardian|Search|harbourmaster|Witch|Galleon|Ring|Maelstrom|Wren|Hand over|Patch/i.test(t))continue;
  const ok=await pg.evaluate(t=>{HBR.e=null;openHarbour(EE);for(let i=0;i<16;i++){const b=document.querySelector('#pnlB .hbtNext,#pnlB .hbt button,#pnlB .hmOn');if(b)b.click()}const F=()=>[...document.querySelectorAll('#pnl button.hb')].find(b=>b.querySelector('b').firstChild.textContent.trim()===t);let b=F();if(!b){const m=document.querySelector('#pnl .hbMore');if(m)m.click();b=F()}if(!b)return false;b.click();return true},t);if(!ok)continue;await flush();
  const n=t.toLowerCase().replace(/[^a-z]+/g,'-').slice(0,16);await shot(s,n);
  if(/market/i.test(t)){const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#pnl .tabs button')].map(b=>b.textContent));for(let i=1;i<tabs.length;i++){await pg.evaluate(i=>document.querySelectorAll('#pnl .tabs button')[i].click(),i);await shot(s,'market-'+tabs[i].toLowerCase().replace(/[^a-z]+/g,'-').slice(0,8))}}
  if(/jobs|job here/i.test(t)){const rd=await pg.evaluate(()=>{const b=[...document.querySelectorAll('#pnl .tr button')].find(b=>b.textContent==='Read');if(b)b.click();return !!b});if(rd)await shot(s,'job-read')}}
 await pg.evaluate(()=>{$('pnl').style.display='none';HBR.e=null;if(B.anchor)toggleAnchor();DOCK.out=null;document.body.classList.remove('docking');openLogbook()});
 const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#pnl .tabs button')].map(b=>b.textContent));
 for(let i=0;i<tabs.length;i++){await pg.evaluate(i=>{openLogbook();document.querySelectorAll('#pnl .tabs button')[i].click()},i);await shot(s,'log-'+tabs[i].toLowerCase().replace(/[^a-z]+/g,''))}
 await pg.evaluate(()=>{$('pnl').style.display='none';menuPause(true)});await shot(s,'pause');await pg.evaluate(()=>menuPause(false));
 await pg.evaluate(()=>{$('pnl').style.display='none';TEST.noRender=false;WC.show();TEST.step(.05)});await shot(s,'chart');await pg.evaluate(()=>WC.hide());
}
let W=0,R=0,Bn=0,N=0;for(const s in OUT)for(const n in OUT[s]){const r=OUT[s][n];if(r&&!/talk|room|letters/.test(n)){W+=r.words;R+=r.rows;Bn+=r.btn;N++}}console.log('TOTAL',N+' screens',W+' words',R+' rows',Bn+' buttons');
fs.writeFileSync(`out/${tag}.json`,JSON.stringify(OUT,null,1));await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
