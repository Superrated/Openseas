// Vane's seven letters (play/vane-letters.js): a robot save ties up at the main harbour of each sea, in story order, and is told the sea's lines as far as the letter.
// Checks: each letter is handed over once, as a sheet of paper with no face; it is in the logbook; the line it replaced is never said; the count of
// words per harbour did not grow (against the lines of v2.275, kept below); after the Arch Bertel hands the first one over again with one line more;
// an older save gets what it should at once, and its count of lines told moves down. Pictures: a letter handed over, the first one again, the logbook.
//   node letters.js [out/robot] [tag] [pics|nopics]      (run from tests/, after prep.sh)
const OLD={king:["I had a man in here once who'd nearly reached the Crown.",35],witch:['The Lantern Witch keeps the lights out on the reefs.',37],drown:['The Bell-Ringer tolls and the tide comes up.',30],murk:["There's a black ship in the fog that hunts anything with sails.",40],ember:["The mountain's waking.",25],sleep:['On the Sleeping Sea the wind stops and the dreams start.',30],frost:['Break her out if you must.',27]};
(async()=>{const [root='out/robot',tag='letters',pics='pics']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
const shot=async n=>{if(pics!=='pics')return;await pg.evaluate(()=>{while(SPG.on)spgNext();SPG.tales.length=0;SPG.q.length=0;$('spg').classList.remove('on','show');TEST.noRender=false;TEST.step(.034)});await pg.waitForTimeout(500);await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000});await pg.evaluate(()=>{TEST.noRender=true})};
let bad=0;const wrong=t=>{bad++;console.log('   WRONG '+t)};
// ---- an older save first: the lines of v2.275 told so far, no letters yet
const old=await pg.evaluate(()=>{const keep=JSON.stringify(LOG);LOG.vlv=0;LOG.story.vl={};LOG.open=3;LOG.guard={king:1,witch:1};LOG.hm={king:4,witch:1,drown:2};vlOld();const r={hm:{...LOG.hm},vl:{...LOG.story.vl}};
 LOG.story.vl={};LOG.guard={};LOG.hm={};LOG.vlv=1;return r});
console.log('older save (seas 1-3 open, told king 4, witch 1, drown 2): told now '+JSON.stringify(old.hm)+', in the logbook at once '+Object.keys(old.vl).join(' '));
if(old.hm.king!==3||old.hm.witch!==1||old.hm.drown!==1)wrong('count of lines told');if(Object.keys(old.vl).join()!=='king,witch,drown')wrong('letters at once');
// ---- a new voyage: every sea in order
await pg.evaluate(()=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};CRS.on=false;TEST.noRender=true;LOG.story.bookCut=1;LOG.story.vl={};LOG.hm={};LOG.open=1;window.VSAID=[];
 // one visit: tie up, read the pile to the end, cast off. Gives what was on the pile
 window.VISIT=async(name)=>{const e=ISL.find(q=>q.o.name===name);gdToHarbour(name);landing={x:e.o.x,z:e.o.z};HBR.visit=null;HM.at=null;for(let t=0;t<40&&!(e.lab&&!e.lab.fail);t++){TEST.step(.5,{dt:1/15});await new Promise(r=>setTimeout(r,30))}
  openHarbour(e);const out=[];let n=0;while(HBT.on&&n++<30){const it=HBT.L[HBT.i];out.push({who:it.who,paper:!!it.paper,face:!!it.face,story:!!it.story,text:it.html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()});hbtFinish();const b=document.querySelector('#pnlB .hmOn');if(!b)break;b.click()}
  HBR.e=null;$('pnl').style.display='none';VSAID.push(...out);return out};
 window.FAR=async()=>{const w=gdWater(B.x,B.z,700,1200,-8,200)||{x:B.x+900,z:B.z};devTo(w.x,w.z);TEST.step(1,{dt:1/15})}});
const W=s=>s.trim().split(/\s+/).length;let before=0,after=0;const rows=[];
const seas=['king','witch','drown','murk','ember','sleep','frost'];
for(let i=0;i<seas.length;i++){const s=seas[i];
 const info=await pg.evaluate(async([s,i])=>{LOG.open=Math.max(LOG.open,i+1);if(s==='sleep'){LOG.story.act=1;LOG.guard.ember=1}const name=MAIN[s],got=[],at=VL.at[s];let visits=0,when=-1,papers=0,faces=0;
  for(let v=0;v<5;v++){await FAR();const P=await VISIT(name);visits++;for(const it of P)if(it.paper&&it.text.includes(vlText(s).slice(0,24))){papers++;if(it.face)faces++;if(when<0)when=visits}got.push(P.filter(q=>q.story||q.paper).map(q=>(q.paper?'[paper] ':'')+q.text.slice(0,46)))}
  return {name,at,when,papers,faces,told:LOG.hm[s]|0,left:(LINES.sec['harbour.story.'+s]||[]).length,in:!!LOG.story.vl[s],letter:vlText(s),label:vlName(),got}},[s,i]);
 const w=W(info.letter);before+=OLD[s][1];after+=w;rows.push([info.name,OLD[s][1],w]);
 console.log(`${info.name}: handed over at visit ${info.when} (after ${info.at} lines), ${info.papers}x, in the logbook ${info.in}; ${OLD[s][1]} words -> ${w}\n   "${info.letter}"`);
 if(info.papers!==1)wrong('handed over '+info.papers+' times');if(info.when!==info.at+1)wrong('not in the place of the line: visit '+info.when);if(info.faces)wrong('a face beside the paper');if(!info.in)wrong('not in the logbook');
 if(info.told!==info.left)wrong('lines told '+info.told+' of '+info.left);if(w>OLD[s][1])console.log('   (longer than the line it replaced: '+w+' > '+OLD[s][1]+')');
 if(s==='witch'){await pg.evaluate(async()=>{await FAR();LOG.story.vl.witch=0;LOG.hm.witch=1;const e=ISL.find(q=>q.o.name===MAIN.witch);gdToHarbour(MAIN.witch);landing={x:e.o.x,z:e.o.z};HBR.visit=null;HM.at=null;TEST.step(2,{dt:1/15});openHarbour(e);hbtFinish()});await pg.waitForTimeout(300);await shot('hand');
  const fit=await pg.evaluate(()=>{const p=document.querySelector('#pnlB .hbTalk.paper'),b=$('pnlB'),r=p&&p.getBoundingClientRect();const o={paper:!!p,scroll:b.scrollHeight>b.clientHeight+2,right:r?r.right:0,font:p?parseFloat(getComputedStyle(p.querySelector('.nws')).fontSize):0};
   while(HBT.on){hbtFinish();const q=document.querySelector('#pnlB .hmOn');if(!q)break;q.click()}HBR.e=null;$('pnl').style.display='none';return o});
  console.log('   on the phone: paper '+fit.paper+', letters '+fit.font+' px, scrolls '+fit.scroll);if(!fit.paper||fit.scroll||fit.right>412||fit.font<15)wrong('the sheet on the phone '+JSON.stringify(fit))}
 if(s==='ember'){ // the morning after the Arch: Bertel, the same letter, one line more
  const R=await pg.evaluate(async()=>{LOG.story.act=1;LOG.guard.ember=1;LOG.open=6;await FAR();const e=ISL.find(q=>q.o.name==='Zoutmond');gdToHarbour('Zoutmond');landing={x:e.o.x,z:e.o.z};HBR.visit=null;HM.at=null;TEST.step(2,{dt:1/15});openHarbour(e);
   const L=HBT.L.map(it=>({paper:!!it.paper,text:it.html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}));while(HBT.on&&!HBT.L[HBT.i].paper){hbtFinish();document.querySelector('#pnlB .hmOn').click()}hbtFinish();return {L,v:LOG.story.vl.king}});
  await pg.waitForTimeout(300);await shot('again');
  const p=R.L.filter(q=>q.paper);console.log('after the Arch, Zoutmond: '+R.L.map(q=>(q.paper?'[paper] ':'')+q.text.slice(0,60)).join(' | '));
  if(p.length!==1||!p[0].text.includes('It is still good advice')||!p[0].text.includes('You carry too much sail')||R.v!==2)wrong('the first letter again');
  const R2=await pg.evaluate(async()=>{while(HBT.on){hbtFinish();const q=document.querySelector('#pnlB .hmOn');if(!q)break;q.click()}HBR.e=null;$('pnl').style.display='none';await FAR();const P=await VISIT('Zoutmond');return P.filter(q=>q.paper).length});
  if(R2)wrong('handed over a third time');after+=W(p[0]?p[0].text:'')}}
// ---- never said again: the seven lines that made way
const said=await pg.evaluate(()=>VSAID.map(q=>q.text).join(' || '));for(const s of seas)if(said.includes(OLD[s][0]))wrong('still said: '+OLD[s][0]);
const all=await pg.evaluate(()=>Object.values(LINES.sec).flat().join(' || '));for(const s of seas)if(all.includes(OLD[s][0]))wrong('still in lines.txt: '+OLD[s][0]);
// ---- she may not give it away before the Arch
const early=await pg.evaluate(()=>['king','witch','drown','murk','ember'].map(s=>vlText(s)).join(' '));const m=early.match(/\b(again|this time|always|never|every time|daughter|child|girl|Pip|Wren|Vane|years|remember|last time|as usual|still)\b/i);if(m)wrong('a word she may not use before the Arch: '+m[0]);
console.log('words: the seven lines that made way '+before+', the seven letters '+(after-rows.length*0)+' with the first one read twice (once: '+rows.reduce((a,r)=>a+r[2],0)+')');if(after>before)wrong('more to read than before: '+after+' > '+before);
// ---- the logbook
await pg.evaluate(()=>{while(SPG.on)spgNext();SPG.tales.length=0;SPG.q.length=0;$('spg').classList.remove('on','show');LQ.length=0;lineEl.style.opacity=0;const m=$('pnlMsg');if(m)m.textContent='';openLogbook('story')});await pg.waitForTimeout(200);await shot('story');
const st=await pg.evaluate(()=>{const b=document.querySelector('#pnlB .vlOpen');const ok=!!b;if(b)b.click();const box=$('pnlB'),S=[...box.querySelectorAll('.vlAll .e')];return {ok,n:S.length,more:!!box.querySelector('.vlAll .more'),scroll:box.scrollHeight-box.clientHeight,font:S[0]?parseFloat(getComputedStyle(S[0]).fontSize):0,h:box.scrollHeight}});
await pg.waitForTimeout(200);await shot('book');
console.log('logbook: a heading with a button '+st.ok+', '+st.n+' letters on the page, the line under the first '+st.more+', letters '+st.font+' px, to scroll '+st.scroll+' px');
if(!st.ok||st.n!==7||!st.more)wrong('the logbook page');if(st.scroll>2)wrong('the page scrolls on a phone: '+st.scroll+' px');if(st.font<15)wrong('too small to read');
const back=await pg.evaluate(()=>{const b=document.querySelector('#pnlB .vlBack');b.click();return !!document.querySelector('#pnlB .vlOpen')&&!document.querySelector('#pnlB .vlAll')});if(!back)wrong('no way back to Story');
console.log(bad?'FAILED: '+bad:'ok');await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
