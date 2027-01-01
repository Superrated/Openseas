// DO TWO THINGS THE GAME SAYS ABOUT THE SAME ISLAND, PERSON, SEA OR MOMENT DISAGREE?
// A robot ties up at every island, in every state that changes what an island is (the news and its endings, before and after the Arch,
// day and night, a guardian waiting or beaten, first visit or fifth, hold empty or full, hull damaged), and writes down everything every
// screen says there. Then the rules at the bottom check it against itself. Whoever adds a line, a job or a price: run this.
//   node agree.js [out/game] [sea,sea|island;island|all] [dump]     (from tests/, after prep.sh; all seas: about ten minutes)
//   node agree.js rules                                            only the rules again, on what was written down last time (out/agree.json)
// `dump` also writes out/agree.txt: every harbour in words, to read.
const fs=require('fs');
const [root='out/game',only='all',dump='']=process.argv.slice(2);
const FILE=__dirname+'/out/agree.json';
async function collect(){
 const k=await require('./kit.js')(root,{seed:5,dpr:1});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
 await pg.evaluate(()=>{
  LOG.course=1;LOG.ob=99;CRS.on=false;ENC.cool=SEV.cd=1e9;gateUpdate=()=>{};encStart=()=>false;coins=(f=>function(){return f.apply(this,arguments)})(coins);
  window.PGS=[];storyPage=h=>{PGS.push(h)};window.storyScene=function(L){PGS.push(L.join(' / '))};
  const tick=(n=2)=>{for(let i=0;i<n;i++){while(CUT.on)cutNext();TEST.noRender=true;TEST.now+=33;frame(TEST.now)}};
  const T=el=>el?el.textContent.trim().replace(/\s+/g,' '):'';
  // (an older build, before v2.290, has none of the places that decide: these say what it did, so that the same rules can count what was wrong)
  if(typeof whoOn==='undefined')Object.assign(window,{RESIDENTS:{},MKT_SELLS:{},LINE_NEEDS:/^<([^>]+)>\s*/,whoOn:()=>({folk:[]}),marketWho:()=>'At the market',isleLife:e=>e.lab&&e.lab.name?e.lab.name.life:LAB.lifeOf(e.o),isleMarket:e=>!!(e.lab&&e.lab.market),isleBar:e=>!!e.bar,
   questGood:e=>({'Oil for the lamp':'lamp oil','A full hold':(e.lab.econ.buys[0]||[])[0],'Fire for the forge':'timber'})[e.lab.quest.title]||'',questPay:e=>QREW[e.lab.quest.title]||15,bountyPays:q=>Math.round(q.pay*(SEA_PAY[(ISL.find(e=>e.o.name===q.isl)||{o:{}}).o.reg]||1))});
  for(const q in UNL)LOG.unl[q]=1;
  for(const q of ['hm','guard','task','qdone','qlog'])LOG[q]=LOG[q]||(q==='qdone'?[]:{});for(const q of ['vl','chart','vane','hum'])LOG.story[q]=LOG.story[q]||{};window.BASE=JSON.stringify(LOG);
  window.reset=()=>{const b=JSON.parse(BASE);for(const q in LOG)delete LOG[q];Object.assign(LOG,b)};
  const SEAS=SEA_ORDER.slice(0,7);
  // the ordinary save of somebody who is working on sea s: everything before it is behind him
  window.baseFor=(s,o={})=>{reset();const i=SEAS.indexOf(s);LOG.open=i+1;LOG.coins=300;LOG.hold={};LOG.hull=100;LOG.food.day=6;LOG.vane.met=1;LOG.vane.won=i>0?1:0;
   for(let j=0;j<i;j++){LOG.guard[SEAS[j]]=1;LOG.task[SEAS[j]]={d:[1,1,1],ok:1,told:3};LOG.visited[MAIN[SEAS[j]]]=1;LOG.hm[SEAS[j]]=9;if(LOG.story.vl)LOG.story.vl[SEAS[j]]=1;LOG.story.vane[SEAS[j]]=1;LOG.story.chart[SEAS[j]]=1}
   LOG.story.act=i>4?1:0;LOG.news={a:{},old:{},again:i>4?1:0,wed:0,hal:0};LOG.hmN={};
   if(!o.fresh){LOG.hm[s]=9;LOG.hm['a_'+s]=9;if(LOG.story.vl)LOG.story.vl[s]=LOG.story.act&&s==='king'?2:1;LOG.story.chart[s]=1;LOG.story.vane[s]=1;for(const e of ISL)if(e.o.reg===s)LOG.visited[e.o.name]=1;LOG.task[s]={d:[],told:3}}};
  window.settle=async e=>{TEST.teleport(e.o.name,{a:0,d:40});for(let i=0;i<900&&!(e.lab&&(e.lab.fail||e.lab.econ&&e.lab.root));i++){tick(2);if(i%8===0)await new Promise(r=>setTimeout(r,4))}tick(3);return !!(e.lab&&e.lab.econ)};
  const face=f=>!f?'':typeof f==='string'?f:'folk '+f.seed+(f.she?' she':' he');
  window.visit=(e,o={})=>{const R={isl:e.o.name,reg:e.o.reg,main:!!e.o.main,life:e.lab.name.life,market:!!e.lab.market,hero:e.lab.name.hero,say:[],rows:[]};
   HBR.visit=null;HBR.e=null;HM.at=null;HM.said=null;HBT.e=null;HBT.on=false;HBR.searched={};JOBD.card=null;$('pnl').style.display='none';NXT.S=null;PGS.length=0;
   const el=$('line'),box=$('pnlB');
   R.dark=+DARK.toFixed(2);R.tod=WX.tod;R.bar=!!e.bar;R.low=tideIsLow();R.open=LOG.open;R.act=LOG.story.act|0;R.wind=+WIND.ws.toFixed(2);
   openHarbour(e);const FIRST=HBR.first;R.title=T(box.querySelector('h3'));R.sub=T(box.querySelector('p.sub'));
   for(const it of HBT.L)R.say.push([it.who||'',T(Object.assign(document.createElement('div'),{innerHTML:it.html})),face(it.face),it.top||'','arrive']);
   HBT.i=HBT.L.length;HBT.on=false;HM.intro=false;HBT.type=null;openHarbour(e);
   const nx=box.querySelector('.hbNext');R.next=T(nx);R.nextStep=(S=>S&&{t:S.t,s:S.s,at:S.at,x:S.x,z:S.z})(nextStep());
   const mark=nextTarget&&(()=>{const h=HBR.e;HBR.e=null;try{return nextTarget()}finally{HBR.e=h}})();R.pin=mark&&{x:mark.x,z:mark.z,name:mark.name};
   const rowsOf=more=>[...box.querySelectorAll('button.hb:not(.hbMore)')].map(b=>({t:T(b),more,gold:!!b.closest('.hbNext'),dis:b.disabled}));R.rows=rowsOf(false);{const m=box.querySelector('.hbMore');if(m){m.click();R.rows=R.rows.concat(rowsOf(true));openHarbour(e)}}
   R.done=T(box.querySelector('.hbDone'));
   // the harbourmaster, asked again and again
   const nm=hmLives(e.lab)?hmName(e):'';R.hm=nm.replace('Harbourmaster ','');R.hmFace=nm?face(faceHM(e)):'';
   if(nm)for(let q=0;q<(o.ask||10);q++){const n=hmNext(e,q%3===0);if(n)R.say.push([nm,n.t,R.hmFace,'','asked'])}
   if(e.lab.name.life==='Inhabited')for(let q=0;q<(o.ask||10);q++){TEST.said.length=0;const L0=HBT.L.length;HBT.on=true;HBT.opening=false;HBT.seen.clear();gossipOnLand(e);HBR.first=FIRST;for(const it of HBT.L.splice(L0))R.say.push([it.who,it.html,face(it.face),'','local']);HBT.on=false}
   // the market
   if(e.lab.market){const L=priceList(e);R.sells=L.sells;R.buys=L.buys;R.need=(L.need||[]).map(q=>q.what);R.withheld=(L.all||[]).map(q=>q.what);
    HM.need=null;HBR.mk=0;for(let q=0;q<10;q++){const m=whoOn(e).market,t=lineFrom('market.hello',Object.assign(linesVars(e),{she:m&&m.she}));if(t)R.say.push([marketWho(e),t,'','','market'])}
    R.mk=[];R.mkFor=[];R.mkHead='';for(const q of ['sell','buy']){openTrade(e,q);R.mk.push(...[...box.querySelectorAll('.th,p.sub,.tr')].map(d=>T(d)));const P=[...box.querySelectorAll('p.sub')].map(T);R.mkFor.push(...P);R.mkHead=R.mkHead||P.find(t=>/want/i.test(t))||''}
    R.fetch={};for(const g of Object.keys(BASEP))R.fetch[g]=sellPrice(e,g)}
   if(e.lab.market||e.lab.quest){try{R.jobsAll=e.lab.market?bountyPick(e).map(q=>({...q,shown:bountyPays(q),who:bountyWho(q).name,why:bountyWho(q).why})):[];R.cargo=e.lab.market?[cargoToday(e)].filter(Boolean).map(c=>({to:c.to,kind:c.kind,n:c.n,pay:cargoPays(c),does:c.does,line:c.line})):[];
     R.jobsN=hbNews(e).jobs;openJobs(e);R.jobs=[...box.querySelectorAll('.th,.tr')].map(d=>T(d))}catch(x){R.err=String(x)}}
   if(e.lab.quest){R.quest={pay:questPay(e),good:questGood(e),title:e.lab.quest.title,giver:e.lab.quest.giver,text:e.lab.quest.text,reward:e.lab.quest.reward};R.questSteps=questSteps(e).map(q=>({...q,x:undefined,z:undefined}));openQuest(e);R.questTxt=T(box)}
   if(newsLives(e)){R.asks=newsAsks(e).map(q=>({id:q.A.id,what:q.Q.what,early:q.s.st<q.Q.from}));openNews(e);R.board=[...box.querySelectorAll('.nws')].map(d=>T(d))}
   R.pages=PGS.slice();$('pnl').style.display='none';HBR.e=null;return R};
  window.tickN=tick;
 });
 const list=await pg.evaluate(o=>ISL.filter(e=>e.o.land!==false&&SEA_ORDER.slice(0,7).includes(e.o.reg)).filter(e=>o==='all'||o.split(/[,;]/).includes(e.o.reg)||o.split(';').includes(e.o.name)).sort((a,b)=>SEA_ORDER.indexOf(a.o.reg)-SEA_ORDER.indexOf(b.o.reg)).map(e=>e.o.name),only);
 const world=await pg.evaluate(()=>({pos:Object.fromEntries(ISL.map(e=>[e.o.name,{x:e.o.x,z:e.o.z,reg:e.o.reg,main:!!e.o.main,lore:e.o.lore||'',feat:e.o.feat}])),MAIN,SEA_NAME,BASEP,SEA_PAY,lines:LINES.sec,HM:STORY_HM,RES:RESIDENTS,SELLS:MKT_SELLS,early:Object.fromEntries(ISL.map(e=>[e.o.name,{life:isleLife(e),market:isleMarket(e),bar:isleBar(e)}])),needs:LINE_NEEDS.source,open:SEA_ORDER}));
 const out=[];let t0=Date.now();
 for(const n of list){const R=await pg.evaluate(async n=>{const e=ISL.find(q=>q.o.name===n),s=e.o.reg,i=SEA_ORDER.indexOf(s),out=[];baseFor(s);WX.tod=.42;if(!await settle(e))return [{isl:n,state:'NOT BUILT',say:[],rows:[]}];
   const run=(name,f,o={})=>{baseFor(s,o);WX.tod=o.tod||.42;if(f)f();tickN(o.tod?90:2);if(f)f();const st=JSON.stringify(LOG.news.a);const R=visit(e,o);R.state=name;out.push(R)};
   const nw=(id,st,end)=>{LOG.news.a[id]={st,t:0,got:{},seen:1};if(end)LOG.news.a[id].end=end};
   run('first visit',()=>{delete LOG.visited[n]},{fresh:1});
   run('ordinary');
   run('night',null,{tod:.97});
   run('hull 40',()=>{LOG.hull=40});
   run('hold full',()=>{LOG.hold={wool:2,eggs:1,'lamp oil':1,timber:1,'dressed stone':1,cheese:1,tools:1,fish:1,'salted fish':1}});
   for(const A of NEWS){if(A.sea&&A.sea!==s)continue;A.st.forEach((_,q)=>run('news '+A.id+' '+q,()=>{nw(A.id,q);if(A.stage){LOG.open=Math.max(LOG.open,[1,2,4,6][q]);LOG.vane.won=LOG.open>1?1:0}},{ask:14}));
    for(const end of [...new Set([...A.ask.map(q=>q.end),...(A.id==='war'?['peace','bad','wind']:['bad'])])])run('news '+A.id+' '+end,()=>{nw(A.id,A.st.length-1,end);if(A.id==='war'){LOG.news.again=1;LOG.story.act=1;LOG.vane.won=1;LOG.open=Math.max(6,LOG.open);if(end==='wind')LOG.story.end=6}},{ask:14});
    if(!A.stage)run('news '+A.id+' again',()=>{LOG.open=Math.max(6,LOG.open);LOG.vane.won=1;LOG.story.act=1;LOG.news.again=1;nw(A.id,0)},{ask:14})}
   if(i>0)run('guardian waits',()=>{LOG.task[s]={d:[1,1,1],ok:1,told:3}});else run('regatta waits',()=>{LOG.qdone=['a','b','c'];LOG.cargoStats.done=3});
   if(i<6)run('guardian beaten',()=>{LOG.task[s]={d:[1,1,1],ok:1,told:3};LOG.guard[s]=1;LOG.vane.won=1;LOG.open=i+2;if(s==='ember')LOG.story.act=1});
   if(i<5)run('after the Arch',()=>{LOG.open=6;LOG.story.act=1;LOG.news.again=1;LOG.vane.won=1;for(const q of ['king','witch','drown','murk','ember'])LOG.guard[q]=1});
   run('the Wren found',()=>{LOG.open=8;LOG.story.act=1;LOG.news.again=1;LOG.vane.won=1;LOG.story.wren=1;for(const q of SEA_ORDER.slice(0,7)){LOG.guard[q]=1;LOG.task[q]={d:[1,1,1],ok:1,told:3}}});
   run('after the end',()=>{LOG.open=8;LOG.story.act=1;LOG.news.again=1;LOG.vane.won=1;LOG.story.wren=1;LOG.story.end=6;LOG.story.book=1;for(const q of SEA_ORDER.slice(0,7)){LOG.guard[q]=1;LOG.task[q]={d:[1,1,1],ok:1,told:3}}});
   if(e.lab.quest){run('job taken',()=>{if(!LOG.q)questAccept(e)});run('job for another island',()=>{const o=ISL.find(q=>q!==e&&q.o.reg===s&&isleLives(q))||e;LOG.q={isl:o.o.name,title:'The big one',steps:[{kind:'sea',x:o.o.x+300,z:o.o.z,r:9,text:'Follow the diving gulls'}],i:0,cov:0,reward:40,giver:'Pier, fishing off the jetty',gift:''}});
    run('job done',()=>{LOG.qdone=[n];LOG.qlog={[n]:{t:e.lab.quest.title,c:40,g:''}}})}
   if(e.lab.market)run('cargo aboard',()=>{const o=cargoOffer(e);if(o&&!LOG.cargo)cargoTake(o)});
   // what is promised and what is paid, really handed over
   {baseFor(s);WX.tod=.42;visit(e,{ask:1});const P=[],paid=f=>{const c=LOG.coins;f();return LOG.coins-c},fill=h=>{LOG.hold=h;freshSync()};
    if(e.lab.market){for(const q of bountyBoard(e)){fill({[q.kind==='cured'?'smoked fish':q.good]:q.n});LOG.bounty.list=[{...q}];P.push([q.n+' '+q.good,bountyPays(q),paid(()=>bountyHandIn(q))])}
     for(const g of Object.keys(BASEP).filter(g=>BASEP[g]<50)){LOG.mkt={};fill({[g]:1});const p=sellPrice(e,g);openTrade(e);const b=[...document.querySelectorAll('#pnlB .tr')].find(r=>r.textContent.includes(g+' ×1'));if(b)P.push(['sell '+g,p,paid(()=>b.querySelector('button').click())])}}
    if(e.lab.quest){LOG.q=null;questAccept(e);const w=LOG.q.reward,clk=LOG.q.steps.some(x=>x.clock||x.late);delete LOG.q.clock;let c=LOG.coins,k=0;while(LOG.q&&k++<9)questStepDone();P.push([e.lab.quest.title,questPay(e),LOG.coins-c])}
    for(const A of NEWS)for(const Q of A.ask)if(Q.at===n){LOG.news.a={[A.id]:{st:Q.to,t:0,got:{},seen:1}};fill({[Q.what==='food'?'eggs':Q.what]:Q.n});PGS.length=0;const got=paid(()=>newsGive(e,A,Q,LOG.news.a[A.id])),m=(PGS.join(' ').match(/\+(\d+) coins/)||[])[1];P.push(['news '+A.id,+m,got])}
    out.push({isl:n,reg:s,state:'paid',paid:P,say:[],rows:[],life:e.lab.name.life,tod:.42})}
   // each day has its own board: a week of them
   for(let d=7;d<14;d++)if(i>0&&e.lab.market)run('day '+d,()=>{LOG.food.day=d},{ask:1});
   // buying something and selling it back here never pays
   return out},n);
  out.push(...R);console.log(n.padEnd(20),R[0].life||'?',R.length+' states',((Date.now()-t0)/1000|0)+'s')}
 fs.writeFileSync(FILE,JSON.stringify({world,out}));const er=await pg.evaluate(()=>TEST.errors.splice(0));if(er.length)console.log('PAGE ERRORS',er.slice(0,5));await k.end();
}
// ---------------------------------------------------------------------------------------------------------------------
//  THE RULES. Each gets one harbour in one state (R) and says what disagrees: bad('rule', 'the one thing', 'the other').
// ---------------------------------------------------------------------------------------------------------------------
// what was looked at and left, with the reason: [rule, pattern]
const LEFT=[];
const js=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='baked'?[]:js(d+'/'+e.name)):e.name.endsWith('.js')?[d+'/'+e.name]:[]);
function rules(world,out){
 const N={},bad=(R,rule,a,b)=>{const t=`${rule} | ${R?R.isl+' · '+R.state:''} | ${a} <> ${b}`;if(LEFT.some(([r,p])=>r===rule&&p.test(t)))return;(N[rule]=N[rule]||[]).push(t)};
 const isl=world.pos,names=Object.keys(isl),lives=n=>world.early[n]&&world.early[n].life==='Inhabited',ord={};for(const R of out)if(R.state==='ordinary')ord[R.isl]=R;
 const dir=(a,b)=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(((Math.atan2(b.x-a.x,-(b.z-a.z))/(2*Math.PI)+1)%1)*8)%8];
 const FOOD=/^(apples|eggs|cheese|flour|honey|salted fish|smoked fish|fish|bread)$/,is=(what,g)=>what==='food'?FOOD.test(g):what===g;
 const S=world.lines,inSec=(re,t)=>Object.keys(S).some(k=>re.test(k)&&S[k].some(l=>l.replace(new RegExp(world.needs),'').slice(0,40)===t.slice(0,40)&&!/\{/.test(l.slice(0,40))));
 // ---- the tables that are known before an island is built must say what was built
 for(const R of Object.values(ord)){const E=world.early[R.isl];if(E.life!==R.life)bad(R,'table',"isleLife "+E.life,'built '+R.life);if(E.market!==R.market)bad(R,'table','isleMarket '+E.market,'built '+R.market);
  if(R.market){const own=(world.SELLS[R.isl]||[]).slice().sort().join();const b=R.sells.map(q=>q[0]).filter(g=>!['lamp oil','rope','timber'].includes(g)).concat(R.withheld.filter(g=>(world.SELLS[R.isl]||[]).includes(g))).filter(g=>!['lamp oil','rope','timber','food'].includes(g)).sort().join();if(own!==b)bad(R,'table','MKT_SELLS '+own,'built '+b)}
  if(R.life==='Inhabited'&&!world.RES[R.isl])bad(R,'table','somebody lives here','no line in people/residents.js')}
 for(const k in S)for(const l of S[k]){const m=l.match(new RegExp(world.needs));if(m)for(const q of m[1].split(';')){const a=q.trim().match(/^(at|not) (.+)$/);if(a)for(const n of a[2].split(/, */))if(!isl[n])bad(null,'table','lines.txt ['+k+'] <'+q+'>','no such island')}}
 // ---- in the code: he sails alone, and a button has one name
 for(const f of js(__dirname+'/../js')){const t=fs.readFileSync(f,'utf8').replace(/^\s*\/\/.*$/gm,'');for(const m of t.matchAll(/[^'\n]*\b(your (crew|diver)|the crew tire|tap Reef|they row)\b[^'\n]*/gi))bad(null,'he sails alone, and a button has one name',m[0].slice(0,120),f.split('/js/')[1])}
 // ---- one name, one person
 const P={},person=(R,name,face,job)=>{const n=name.replace(/^Harbourmaster /,'').split(',')[0].trim();if(!n||/^(A |The |At the|Your|“|What|New|Left|In )/.test(n)||/logbook|Fishers/.test(n))return;const p=P[n]=P[n]||{isl:{},face:{},job:{}};
  if(!/^(Marthe|Warre|Rutger|Floor)$/.test(n))p.isl[R.isl]=1;if(face)p.face[face]=1;if(job)p.job[job]=1};
 for(const R of out){for(const q of R.say)if(q[0]&&q[4]!=='market')person(R,q[0],/^folk|^[a-z]+$/.test(q[2])?q[2]:'',/^Harbourm/.test(q[0])?'the harbourmaster':'');
  if(R.hm)person(R,R.hm,R.hmFace,'the harbourmaster');if(R.quest){const g=R.quest.giver;/^Harbourmaster/.test(g)?person(R,g,'','the harbourmaster'):person(R,g,'',g.split(', ')[1])}for(const q of R.jobsAll||[])person(R,q.who,'',q.who.split(', ')[1])}
 for(const n in P)for(const k of ['isl','face','job']){const L=Object.keys(P[n][k]);if(L.length>1)bad(null,'one name, one '+{isl:'island',face:'face',job:'trade'}[k],n,L.join(' / '))}
 for(const R of out){const day=R.tod>.24&&R.tod<.82,sea=R.reg,home=isl[R.isl],sells=(R.sells||[]).map(q=>q[0]),wants=Object.keys(R.buys||{}).concat(R.need||[]);
  for(const [w,p,g] of R.paid||[])if(p!==g)bad(R,'promised and paid',w+' promised '+p,'paid '+g);if(R.paid)continue;
  // ---- goods
  if(R.market){
   for(const w of wants)for(const g of sells)if(is(w,g))bad(R,'sells what it wants','for sale: '+g,'they want '+w);
   for(const w of R.need||[])if(!new RegExp('want .*'+w).test(R.mkHead))bad(R,'heading',R.mkHead,'short of '+w);
   for(const [g,p] of R.sells)if(R.fetch[g]>p)bad(R,'buy and sell back',g+' costs '+p,'they give '+R.fetch[g]);
   for(const w of R.need||[])for(const g in R.fetch)if(is(w,g)&&g!=='fish'){const near=out.filter(q=>q.state===R.state&&q.market&&q.reg===R.reg&&q.isl!==R.isl).map(q=>(q.sells.find(x=>x[0]===g)||[])[1]).filter(Boolean);if(near.length&&Math.min(...near)>R.fetch[g])bad(R,'wanted, but pays less than next door asks',g+' fetches '+R.fetch[g],'next door asks '+Math.min(...near))}
   for(const q of R.jobsAll||[])if(q.kind==='deliver'){if(sells.includes(q.good))bad(R,'a job for what they sell',`${q.who}: ${q.n} ${q.good}`,'for sale: '+q.good);
    const at=out.filter(x=>x.state==='ordinary'&&x.isl!==R.isl&&x.market&&world.open.indexOf(x.reg)<=world.open.indexOf(R.reg)&&x.sells.some(y=>y[0]===q.good));if(!at.length)bad(R,'a job for what nobody sells',`${q.who}: ${q.n} ${q.good} from another market`,'no market sells it');
    else if(Math.min(...at.map(x=>x.sells.find(y=>y[0]===q.good)[1]))*q.n>q.shown)bad(R,'a job that costs money',`${q.n} ${q.good}`,'pays '+q.shown)}
   for(const q of R.jobsAll||[])if(!(R.jobs||[]).some(t=>t.includes(q.who)&&t.includes(q.shown+'c')))bad(R,'pay on the board',q.who+' pays '+q.shown,'not on the board');
   for(const q of R.say.filter(q=>q[4]==='market')){let m;if((m=q[1].match(/We'll take (.+?) off|If it's (.+?) you're/)))if(!wants.includes(m[1]||m[2]))bad(R,'the stall says',q[1],'they want '+wants);if((m=q[1].match(/squeeze the (.+?)\./))&&!sells.includes(m[1]))bad(R,'the stall says',q[1],'for sale: '+sells)}
   for(const b of R.board||[]){const m=b.match(/Dear now: (.+?)(➤|$)/);if(m&&ord[R.isl])for(const g of m[1].split(', '))for(const [x,p] of R.sells)if(is(g,x)&&p<=(ord[R.isl].sells.find(y=>y[0]===x)||[0,0])[1])bad(R,'dear now','Dear now: '+m[1],x+' costs '+p+', as always')}}
  if(R.quest&&R.quest.good&&R.state!=='job done'){const g=R.quest.good;if(sells.includes(g)&&!(R.state==='x'))bad(R,'a job for what they sell',R.quest.title+': '+g,'for sale: '+g);if(!R.questTxt.includes(g)&&!/timber/.test(R.quest.text))bad(R,'the job and its step',R.questTxt.slice(0,160),R.questSteps[0].text);if(!R.questSteps.some(q=>q.text.includes(g)))bad(R,'the job and its step',g,R.questSteps[0].text);
   const c=Object.values(ord).filter(x=>x.market&&x.isl!==R.isl&&world.open.indexOf(x.reg)<=world.open.indexOf(R.reg)).map(x=>(x.sells.find(y=>y[0]===g)||[])[1]).filter(Boolean);if(!c.length)bad(R,'a job for what nobody sells',R.quest.title,g);else if(Math.min(...c)*(R.questSteps[0].n||1)>R.quest.pay)bad(R,'a job that costs money',R.quest.title,'pays '+R.quest.pay)}
  for(const c of R.cargo||[])if(!lives(c.to))bad(R,'cargo to nobody',c.n+' '+c.kind+' to '+c.to,c.to+' is '+world.early[c.to].life);
  // ---- people
  if(R.life!=='Inhabited'){for(const q of R.say)if(/^Harbourm|^[A-Z][a-z-]+$/.test(q[0]))bad(R,'somebody speaks where nobody lives',q[0]+': '+q[1],R.life);for(const t of [...R.rows.map(r=>r.t),...(R.jobs||[])])if(/harbourmaster/i.test(t))bad(R,'a harbourmaster where nobody lives',t,R.life)}
  if(R.quest){const g=R.quest.giver;if(/harbourmaster/i.test(g)&&!g.endsWith(R.hm||'?'))bad(R,'two harbourmasters',g,R.hm);if(/lighthouse/i.test(g)&&!/Lighthouse/.test(R.hero))bad(R,'a lighthouse where there is none',g,R.hero);if(/harbour folk|harbourmaster/.test(R.quest.text+R.questSteps.map(q=>q.text))&&R.life!=='Inhabited')bad(R,'somebody speaks where nobody lives',R.quest.text,R.life);
   for(const q of R.questSteps)if(q.isl&&q.isl!==R.isl&&!lives(q.isl))bad(R,'a job that ends at nobody',q.text,q.isl+' is '+world.early[q.isl].life);
   for(const q of R.questSteps)if(q.isl&&world.open.indexOf(isl[q.isl].reg)>=R.open)bad(R,'a job in a sea that is shut',q.text,'open: '+R.open)}
  for(const q of [...(R.jobsAll||[]).map(q=>q.who),...(R.board||[])])if(/^\w+, the ferryman/.test(q)&&R.isl!=='Veerhaven')bad(R,'the ferryman',q,'he lives at Veerhaven');
  if(world.HM[sea]&&world.MAIN[sea]===R.isl&&R.hm!==world.HM[sea][0])bad(R,'the harbourmaster',R.hm,world.HM[sea][0]);
  for(const [who,t,face,top,how] of R.say){const she=/ she$/.test(face)||/^(maud|ottilie|nell|sigrun)$/.test(face),he=/ he$/.test(face)||/^(bertel|fergus|yiannis)$/.test(face),hm=/^Harbourm/.test(who),q=t.replace(/^[“"]/,'');
   if(/\bmy husband\b/i.test(t)&&!she||/\bmy wife\b/i.test(t)&&she)bad(R,'husband and wife',who+' ['+face+']',t);
   let m=q.match(/\((He|She)\b/);if(m&&hm&&(m[1]==='He'?she:he))bad(R,'he and she',who+' ['+face+']',t);
   if(hm&&!R.main&&inSec(/^harbour\.(story|after)\./,q))bad(R,'a story told by the wrong one',who+' on '+R.isl,t);
   if(hm&&how!=='arrive'&&inSec(/^talk\./,q))bad(R,'the harbourmaster says what the people say',who,t);
   if(/never been here/.test(t)&&R.state!=='first visit')bad(R,'first and fifth visit',t,'he has been here');if(/^You again/.test(q)&&R.state==='first visit')bad(R,'first and fifth visit',t,'the first visit');
   // ---- place and time
   for(const n of names)if((m=t.match(new RegExp((n.replace(/'/g,".")+' ?,? out to the ([a-z-]+)')))) ){if(m[1].replace(/\.$/,'')!==dir(home,isl[n]))bad(R,'which way',t,'it lies '+dir(home,isl[n]));
     if(/could use a hand/.test(t)&&!lives(n))bad(R,'gossip',t,n+' is '+world.early[n].life);if(/chest on the sandbar/.test(t)&&ord[n]&&!ord[n].bar)bad(R,'gossip',t,'there is no sandbar')}
   if((m=t.match(/Nobody lives on (.+?) now/))&&lives(m[1]))bad(R,'gossip',t,m[1]+' is lived in');
   if(day&&hm&&(inSec(/^harbour\.night$/,q)))bad(R,'night by day',t,'it is '+(R.tod*24).toFixed(0)+' o’clock');if(!day&&/this morning|all morning/.test(t)&&!inSec(/^slip/,q))bad(R,'morning at night',t,'it is '+(R.tod*24).toFixed(0)+' o’clock');
   if(/our market/.test(t)&&!R.market)bad(R,'a market where there is none',t,R.isl);
   // ---- the story
   if((m=Object.keys(S).find(k=>/^harbour\.boss\./.test(k)&&S[k].includes(q.replace(/”$/,''))))){const s=m.split('.')[2];if(s!==sea||R.state!=='guardian waits'&&!(s==='king'))bad(R,'a guardian of another time or sea',t,sea+', '+R.state)}
   if(R.act===0&&inSec(/^(harbour\.after|talk\.\w+\.again|slip\.deep)/,q)&&!['ember','sleep','frost'].includes(sea)&&!/again/.test(R.state))bad(R,'said before the Arch',t,'act 0');
   if(R.state==='after the end'&&inSec(/^(slip|harbour\.story|talk\.\w+\.again)/,q))bad(R,'said after the end',t,'the loop is over');
   if(/Admiral Vane races every captain/.test(t)&&world.open.indexOf(sea)===0&&['guardian beaten','after the Arch','the Wren found','after the end'].includes(R.state))bad(R,'still said after it is over',t,'she is beaten');
   if((m=t.match(/short of (.+?) here|It's (.+?) we want/))){const w=m[1]||m[2],n=+(t.match(/(\d+) (more|would)/)||[])[1];if(R.market&&!(R.need||[]).includes(w))bad(R,'the harbourmaster and the market',t,'short of: '+R.need);if(!R.rows.some(r=>!r.more&&(r.t.includes(n+' '+w)||/market/i.test(r.t)&&r.t.includes(w))))bad(R,'the harbourmaster and the row',t,R.rows.map(r=>r.t).slice(0,3).join(' / '));if(!(R.board||[]).some(b=>b.includes(n+' '+w+' wanted at '+R.isl)))bad(R,'the harbourmaster and the notice board',t,(R.board||[]).join(' / ').slice(0,200))}}
  // ---- what to do next
  const g=R.rows.find(r=>r.gold&&!r.more&&!/old light|Repair the hull/i.test(r.t));if(g&&R.nextStep&&R.nextStep.at!==R.isl)bad(R,'what to do next','gold row: '+g.t,R.nextStep.t+' at '+R.nextStep.at);
  if(R.nextStep&&(R.nextStep.x===undefined||R.nextStep.x===null)&&/\d (k?m)\b/.test(R.next))bad(R,'what to do next',R.next,'it has no place');
  if(R.nextStep&&/^Do \d/.test(R.nextStep.t)&&R.nextStep.at===R.isl&&!R.rows.some(r=>/waiting for you|^.?A job here/.test(r.t)))bad(R,'what to do next',R.next,'no job here');
  const mine=/^(job taken|job for another island|cargo aboard)$/.test(R.state); // (a job in hand goes first: the pin is on that)
  if(!mine&&R.pin&&R.nextStep&&R.nextStep.x!==undefined&&(Math.abs(R.pin.x-R.nextStep.x)>1||Math.abs(R.pin.z-R.nextStep.z)>1))bad(R,'what to do next','pin '+JSON.stringify(R.pin),JSON.stringify(R.nextStep));if(!mine&&R.pin&&R.nextStep&&R.nextStep.x===undefined)bad(R,'what to do next','a pin on nothing',R.nextStep.t);
  // ---- numbers
  const w=R.rows.map(r=>r.t.match(/(\d+) waiting for you/)).find(Boolean);if(w){const n=(R.jobs||[]).filter(t=>/(Take|Read)$/.test(t)).length;if(n!==+w[1]&&!(R.state==='job taken'&&n===+w[1]+1))bad(R,'how many jobs',w[0],n+' on the board')}
  if(R.quest&&R.life&&R.state!=='job done'&&!R.questTxt.includes('Reward: '+R.quest.pay+' coins'))bad(R,'what a job pays',R.questTxt,R.quest.pay);
  for(const q of R.questSteps||[])if(/^(Bring|Buy) \d/.test(q.text)&&q.kind!=='deliver')bad(R,'a job that can be done with empty hands',q.text,q.kind);if(R.state==='job taken'&&R.quest.good&&!R.rows.some(r=>/^.?Hand over/.test(r.t)&&r.dis))bad(R,'a job that can be done with empty hands',R.quest.title,R.rows[0].t);
  for(const t of R.say.map(q=>q[1]))if(/\b1 (more )?(jobs|islands|coins)\b/.test(t))bad(R,'one and more',t,'one');
  // ---- one thing, one name
  for(const t of [...R.rows.map(r=>r.t),...R.say.map(q=>q[1]),...(R.board||[]),...(R.jobs||[]),R.next||''])for(const n of ['Floating Market','Royal Regatta','Lantern Witch','Bell-Ringer','Black Galleon','Ember Arch']){const m=t.replace(/The old bell-ringer/g,'').match(new RegExp(n,'i'));/* (he is a man with a trade, not the guardian) */if(m&&m[0]!==n)bad(R,'one thing, one name',m[0],n)}}
 const tot=Object.values(N).reduce((a,L)=>a+L.length,0);for(const r of Object.keys(N).sort((a,b)=>N[b].length-N[a].length)){const L=[...new Set(N[r])];console.log(`\n${r}: ${L.length}`);for(const t of L.slice(0,+process.env.MAX||6))console.log('   '+t.slice(0,420))}
 console.log(`\n${out.length} harbours in ${new Set(out.map(R=>R.state)).size} states, ${new Set(out.map(R=>R.isl)).size} islands: ${tot} breaches`);return tot}
const words=R=>R.paid?'\n=== '+R.isl+' · paid '+R.paid.map(q=>q.join(' ')).join(' / '):'\n=== '+R.isl+' · '+R.state+'  ['+[R.reg,R.life,R.hero,R.market?'market':'no market','open '+R.open,'dark '+R.dark].join(', ')+']\n'+
 [R.title+' | '+R.sub,'NEXT '+R.next,...(R.rows||[]).map(r=>'  '+(r.more?'(more) ':'')+(r.gold?'* ':'')+(r.dis?'- ':'')+r.t),...[...new Set((R.say||[]).map(q=>'  '+q[4]+' | '+q[0]+(q[2]?' ['+q[2]+']':'')+(q[3]?' ('+q[3]+')':'')+': '+q[1]))],
 R.mk?'MARKET '+R.mk.join(' / '):'',R.jobs?'JOBS '+R.jobs.join(' / '):'',R.questTxt?'QUEST '+R.questTxt+' >> '+(R.questSteps||[]).map(q=>q.text).join(' >> '):'',R.board?'BOARD '+R.board.join(' / '):'',(R.pages||[]).length?'PAGES '+R.pages.join(' / '):''].filter(Boolean).join('\n');
(async()=>{if(root!=='rules')await collect();const {world,out}=JSON.parse(fs.readFileSync(FILE));
 if(dump||process.argv[3]==='dump')fs.writeFileSync(__dirname+'/out/agree.txt',out.map(words).join('\n'));
 process.exit(rules(world,out)?1:0)})().catch(e=>{console.error(e);process.exit(1)});
