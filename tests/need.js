// an island that is short of something (the news, play/world-news.js) must say so everywhere: this sets the bad harvest at Veerhaven,
// ties up there and lists what the market sells, what it says they want, what the harbourmaster says first, and whether the
// market's row in the harbour says it too. Pictures: out/<tag>_harbour.png, out/<tag>_market.png.
//   node need.js [out/game] [tag]        (from tests/, after prep.sh)
(async()=>{const [root='out/game',tag='need']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
const r=await pg.evaluate(async()=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1,Veerhaven:1};LOG.open=8;LOG.coins=160;CRS.on=false;ENC.cool=SEV.cd=1e9;TEST.noRender=true;
 const e=TEST.teleport('Veerhaven',{a:0,d:60});for(let i=0;i<600&&!(e.lab&&e.lab.root);i++){while(CUT.on)cutNext();TEST.step(.3,{dt:.1});await new Promise(r=>setTimeout(r,8))}
 const before=priceList(e).sells.map(q=>q[0]);
 LOG.news.a.harvest={st:1,t:0,got:{},seen:1};LOG.hm=LOG.hm||{};LOG.hm[e.o.reg]=99; // (his stories told: the next thing he says is a tip)
 const L=priceList(e);const tip=hmNext(e,true);
 window.__e=e;return {before,sells:L.sells.map(q=>q[0]),food:L.sells.filter(q=>isFood(q[0])).map(q=>q[0]),tip:tip&&tip.t,hm:hmName(e),names:[1,2,3,4,5,6].map(()=>whoTalks(e,'My husband sells eggs.')).join(' ')+' | '+[1,2,3,4].map(()=>whoTalks(e,'Ask my wife.')).join(' ')}});
console.log('sold before the bad harvest: '+r.before.join(', '));console.log('sold in it:                  '+r.sells.join(', ')+(r.food.length?'   FOOD STILL SOLD: '+r.food.join(', '):''));
console.log(r.hm+' says first: '+r.tip);console.log('who says a line with "my husband" | "my wife": '+r.names);
await pg.evaluate(()=>{TEST.noRender=false;HBR.visit=null;openHarbour(__e);TEST.step(.05)});await pg.waitForTimeout(400);
const h=await pg.evaluate(()=>{for(let q=0;q<12&&typeof HBT!=='undefined'&&HBT.on;q++){const b=document.querySelector('#pnl .hbtNext,#pnl .hbt button');if(b)b.click();else break}TEST.step(.05);
 const rows=[...document.querySelectorAll('#pnl .hbList > button, #pnl .hbRest > button')].map(b=>(b.closest('.hbRest')?'   (more) ':'')+b.textContent.trim().replace(/\s+/g,' ').slice(0,60));return {rows,txt:$('pnlB').innerText.slice(0,300)}});
console.log('harbour menu:\n  '+h.rows.join('\n  '));await pg.screenshot({path:`out/${tag}_harbour.png`});
await pg.evaluate(()=>{openTrade(__e);TEST.step(.05)});await pg.waitForTimeout(300);
const m=await pg.evaluate(()=>{openTrade(__e,'sell');const a=[...document.querySelectorAll('#pnlB .th, #pnlB p.sub')].map(d=>d.textContent.trim());openTrade(__e,'buy');return a.concat([...document.querySelectorAll('#pnlB .th, #pnlB p.sub')].map(d=>d.textContent.trim()))});console.log('market: '+m.join(' | '));await pg.screenshot({path:`out/${tag}_market.png`});
const er=await pg.evaluate(()=>TEST.errors.splice(0));const bad=r.food.length||!/short of food|food we want/.test(r.tip||'')||!h.rows.some(t=>/market.*food/i.test(t))||!/[Tt]hey want food/.test(m.join(' '))||er.length;
console.log(er.length?'ERRORS '+er.join(' | '):'',bad?'FAILED':'ok');await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
