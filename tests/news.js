// the news of the Wide Water: every text there, prices without a loophole, every ending, the meetings at sea, the reset. node news.js <game>
(async()=>{const k=await require('./kit.js')(process.argv[2]||'out/game',{dpr:2});const {pg}=k;await pg.setViewportSize({width:412,height:860});
const R=await pg.evaluate(async()=>{const bad=[],ok=(c,t)=>{if(!c)bad.push(t)};TEST.noRender=true;TEST.step(.1);while(!LINES.ready)await new Promise(r=>setTimeout(r,20));menuAct('play');LOG.course=1;LOG.ob=99;TEST.step(.2);while(CUT.on)cutNext();
gateUpdate=()=>{};encStart=()=>false;storyPage=h=>{window.PG=(window.PG||[]);PG.push(h)};
for(const A of NEWS){A.st.forEach((_,i)=>{ok(newsText(A.id,i).length===2,'text '+A.id+i);ok(LINES.sec['talk.'+A.id+'.'+i],'talk '+A.id+i)});for(const e of [...new Set([...A.ask.map(q=>q.end),...(A.id==='war'?['peace','bad','wind']:['bad'])])])ok(newsText(A.id,e).length===2&&LINES.sec['talk.'+A.id+'.'+e],'end '+A.id+e);for(const Q of A.ask){ok(ISL.some(e=>e.o.name===Q.at&&e.o.reg===A.sea),'place '+Q.at);ok(newsText(A.id,'ask'+(A.ask.length>1?'.'+Q.end:'')).length===2,'ask '+A.id)}}
ok(ISL.filter(e=>!e.lab).every(e=>e.g.children.length<=2),'far islands not from the baked file');
const go=n=>{const e=ISL.find(q=>q.o.name===n);TEST.teleport(n,{a:-1,d:25});TEST.step(.3);for(let j=0;j<400&&!(e.lab&&e.lab.econ);j++)TEST.step(.05);return e};
// prices: never sell for more than it costs here, in any stage
for(const n of ['Zoutmond','Kraaienhoek','Veerhaven']){const e=go(n);LOG.visited[n]=1;for(const st of [0,1,2,'good','bad']){LOG.news.a={harvest:{st:+st||0,t:0,got:{},end:isNaN(st)?st:null},war:{st:2,t:0,got:{}}};LOG.open=4;const P=priceList(e);for(const [g,p] of P.sells){LOG.hold={[g]:1};ok(sellPrice(e,g)<=p,`loophole ${n} ${g} ${st}: buy ${p} sell ${sellPrice(e,g)}`)}}}
LOG.hold={};LOG.open=1;LOG.news.a={};for(let i=0;i<8;i++)TEST.step(1,{dt:.25});const st0=Object.keys(LOG.news.a);
// give the food
const e=go('Veerhaven');LOG.news.a.harvest.st=1;LOG.hold={fish:0,eggs:4,cheese:3,rope:1};for(const q in LOG.hold)if(!LOG.hold[q])delete LOG.hold[q];const c0=LOG.coins;openHarbour(e);const rows=[...document.querySelectorAll('.hb')].map(b=>b.innerText.replace(/\n/g,' | '));
[...document.querySelectorAll('.hb')].find(b=>/soup kitchen/.test(b.innerText)).click();const gave=[LOG.news.a.harvest.end,LOG.coins-c0,JSON.stringify(LOG.hold),window.PG&&PG.pop()];
return {bad,st0,rows,gave,err:TEST.errors}});console.log(JSON.stringify(R,null,1));
await pg.evaluate(()=>{LOG.open=2;LOG.news.a.war.st=1;LOG.news.a.feud=LOG.news.a.feud||{st:1,t:0,got:{},seen:0};LOG.news.a.harvest={st:1,t:0,got:{},seen:0};TEST.noRender=false;TEST.step(.05);openHarbour(HBR.e)});await pg.waitForTimeout(500);await pg.screenshot({path:'out/news_harbour.png'});
await pg.evaluate(()=>openNews(HBR.e));await pg.waitForTimeout(500);await pg.screenshot({path:'out/news_board.png'});
// the meetings
const M=await pg.evaluate(async()=>{$('pnl').style.display='none';castOff();const out=[];SAYS=[];const s0=say;say=function(w,t){if(t)SAYS.push((w?w+': ':'')+t);return s0.apply(this,arguments)};TEST.noRender=true;const e=ISL.find(q=>q.o.name==='Zoutmond');
const sea=(x,z)=>{B.x=x;B.z=z;B.speed=2};
const run=async(k,setup,pick)=>{setup();sea(e.o.x+500,e.o.z+700);TEST.step(.3);sevClear();const ok=SEV_KINDS[k].ok();for(let t=0;t<12&&!SEV.cur;t++){sea(e.o.x+500+t*60,e.o.z+700);sevForce(k)}const S=SEV.cur;if(!S){out.push([k,ok,'NO SPAWN']);return}
for(let i=0;i<500&&SEV.cur===S;i++){const X=S.L?S.x+Math.sin(S.h)*20:S.x,Z=S.L?S.z+Math.cos(S.h)*20:S.z;B.x=X+9;B.z=Z+9;B.speed=2;TEST.step(.1,{dt:.05});const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&new RegExp(pick||'zzz').test(b.innerText))[0];if(b)b.click();if(i===12&&window.SHOT!==k)window.SHOT=k}
out.push([k,ok,SEV.cur===S?'STILL ON':'done',SAYS.slice(-2)])};
await run('leaving',()=>{LOG.news.a.harvest.st=2;LOG.hold={apples:3}},'Give them food');
await run('hatch',()=>{LOG.open=6;LOG.news.a.war.st=3},'Take them both');
await run('wedding',()=>{newsEnd('feud','kraai')});
LOG.story.act=1;for(let i=0;i<12;i++)TEST.step(1,{dt:.25});out.push(['reset',LOG.news.again,JSON.stringify(LOG.news.old),Object.keys(LOG.news.a).map(i=>i+LOG.news.a[i].st).join()]);
await run('halcyon',()=>{});out.push(['war',LOG.news.a.war,PG.pop()]);
LOG.story.end=9;TEST.step(2.5,{dt:.5});out.push(['after the end, peace kept',LOG.news.a.war.end]);LOG.news.a.war.end='bad';for(let i=0;i<10;i++)TEST.step(1,{dt:.25});out.push(['after the end, war',LOG.news.a.war.end,storyMoment()]);LOG.story.end=0;return {out,err:TEST.errors}});
console.log(JSON.stringify(M,null,1));await k.end();process.exit()})()
