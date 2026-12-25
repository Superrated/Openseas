// something at stake: the empty hull, the bosses' new rounds, the old light, the people and the islands.   node step4.js [folder for pictures]
(async()=>{const k=await require('./kit.js')('out/robot',{seed:5,dpr:1});const {pg}=k;const D=process.argv[2]||'out/step4';require('fs').mkdirSync(D,{recursive:true});
const ok=(n,v,x)=>console.log(v?'ok   ':'WRONG',n,x===undefined?'':JSON.stringify(x));
const pic=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.1,{dt:1/30})});await pg.waitForTimeout(700);await pg.screenshot({path:D+'/'+n+'.png',timeout:150000})};
await k.go(.5);await pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.coins=1000;LOG.open=3;LOG.visited={Zoutmond:1};LOG.vane.won=true;LOG.story.beat=99;LOG.story.bookCut=1;CRS.on=false;SET.dev=false;WX.tod=.4;TEST.teleport('Zoutmond',{a:.7,d:170})});await k.go(4);
// 1 the hull
let r=await pg.evaluate(()=>{LOG.hull=100;const a=boatSpeedK();LOG.hull=0;return [a,boatSpeedK()]});ok('empty hull crawls',r[1]<r[0]*.6,r);
await k.go(12);await pic('tow');
r=await pg.evaluate(()=>{const c=SEA3.choice,t=c&&c.textContent,co=LOG.coins;if(c)c.querySelector('button').click();return [t,co-LOG.coins]});ok('a cog offers a tow',!!r[0]&&r[1]>0,r);
await pg.waitForTimeout(3200);await k.go(2);r=await pg.evaluate(()=>[Math.round(LOG.hull),Math.round(Math.min(...ISL.filter(e=>e.o.land!==false).map(e=>Math.hypot(e.o.x-B.x,e.o.z-B.z)-e.o.r))),!!TOW.m]);ok('and brings her in',r[0]>=29&&r[1]<200&&!r[2],r);
// 2 too much sail: seen first, said later
r=await pg.evaluate(async()=>{LOG.hull=100;LQ.length=0;B.told=0;B.reef=false;let hintAt=null,shook=null;const h0=hint;hint=t=>{if(/too much wind/.test(t)&&hintAt===null)hintAt=T;return h0(t)};let T=0;const rw=raceWind;raceWind=function(){rw();WIND.ws=1.45;WIND.wf=B.h+1.5};TEST.noRender=true;for(;T<9;T+=.25){TEST.step(.25,{dt:1/30});if(shook===null&&smooth(.05,.5,B.over)>.5)shook=T}hint=h0;window._rw=rw;return [shook,hintAt]});ok('sail shakes before the words',r[0]!==null&&(r[1]===null||r[0]<r[1]-1),r);await pic('overpowered');await pg.evaluate(()=>{raceWind=_rw;B.reef=true});
// 3 the light
r=await pg.evaluate(()=>{const o=[];LOG.light.step=1;LOG.light.paid=0;LOG.coins=3000;const e=blZ();blPanel(e);o.push([...document.querySelectorAll('#pnlB button.big')].map(b=>b.textContent));document.querySelectorAll('#pnlB button.big')[1].click();o.push(LOG.light.paid,BL.built);LOG.light.fifth=1;const c=LOG.coins,p=LOG.light.paid;coins(100,'market');o.push(LOG.coins-c,LOG.light.paid-p);blPanel(e);return o});ok('the light in pieces, and a fifth',r[1]===150&&r[3]+r[4]>=99&&r[4]>=19,r);await pic('light');
r=await pg.evaluate(()=>{LOG.light.fifth=0;$('pnl').style.display='none';return [0,1,3,5].map(n=>{LOG.light.step=n;return blHome().length})});ok('the light in the ending',r.every(n=>n>0),r);
await pg.evaluate(()=>{LOG.light.step=5;blBuild();cutPlay(blHome(),()=>{})});await pg.evaluate(()=>TEST.step(4,{dt:1/20}));await pic('light-home');await pg.evaluate(()=>{while(CUT.on)cutNext()});
// 4 goals, bounties, finds, notices
r=await pg.evaluate(()=>[GOALS.length,GOALS.map(g=>g[0])]);ok('half the goals',r[0]<=12,r);
await k.go(3);await pg.evaluate(()=>{const e=blZ();TEST.teleport('Zoutmond',{a:.7,d:60});openHarbour(e)});await k.go(3);
r=await pg.evaluate(()=>{const e=blZ();for(let i=0;i<30&&document.querySelector('#pnlB .hmOn');i++)document.querySelector('#pnlB .hmOn').click();openJobs(e);return [...document.querySelectorAll('#pnlB .tr')].map(q=>q.textContent).filter(t=>/, the/.test(t))});ok('bounties have a name',r.length>0,r.slice(0,3));await pic('jobs');
r=await pg.evaluate(()=>{const e=blZ();openNews(e);return $('pnlB').textContent.slice(0,600)});ok('notice board',/Notice|notice/.test(r),r);await pic('notices');
r=await pg.evaluate(()=>{const e=blZ();LOG.found[e.o.name]=[0,0,0,0];HBR.searched={};openHarbour(e);for(let i=0;i<30&&document.querySelector('#pnlB .hmOn');i++)document.querySelector('#pnlB .hmOn').click();const b=[...document.querySelectorAll('#pnlB .hb')].find(b=>/Search the island/.test(b.textContent));b.click();return [b.textContent,$('spg').innerHTML.includes('fpic')]});ok('a find with its picture',r[1],r);await pg.waitForTimeout(900);await pic('find');
await pg.evaluate(()=>{SPG.q.length=0;$('spg').click();spgNext();openJournal()});await pg.waitForTimeout(700);await pic('journal');await pg.evaluate(()=>{$('pnl').style.display='none';castOff()});await k.go(6);
r=await pg.evaluate(()=>ISL.filter(e=>e.bar).map(e=>e.o.name));ok('sandbars about',r.length>0,r);
// 5 every errand can be made, and its last step stands in open water
r=await pg.evaluate(()=>{const bad=[],n={};const e=ISL.find(e=>e.lab&&!e.lab.fail&&e.lab.quest)||blZ();const q0=e.lab.quest;for(const t of [...new Set([...Object.keys(QREW),...Object.keys(ERR_MORE)])]){e.lab.quest={title:t,giver:'x',text:'',reward:''};let s;try{s=questSteps(e)}catch(x){bad.push(t+' '+x.message);continue}const tw=s.some(q=>q.move||q.slow||q.fast||q.stay||q.clock||q.late||q.heavy);n[t]=s.length;if(!tw)bad.push(t+' plain');for(const q of s)if(q.kind==='sea'&&!/kite|arch|map/i.test(t)&&groundH(q.x,q.z)>-1)bad.push(t+' on land');if(s.some(q=>q.prop))for(const q of s)if(q.prop){qpropMake(q);qpropUpdate(.1);qpropClear()}}e.lab.quest=q0;return [bad,Object.keys(n).length]});ok('errands',!r[0].length,r);
for(const w of ['stag','sheep','feather']){await pg.evaluate(w=>{const s={x:B.x-Math.sin(B.h)*13,z:B.z-Math.cos(B.h)*13,prop:w};qpropMake(s);qpropUpdate(.1)},w);await pic('prop-'+w);await pg.evaluate(()=>qpropClear())}
// 6 the people at sea
await pg.evaluate(()=>{LQ.length=0;RACE.state='none';for(let i=0;i<20&&!newCourse();i++);const g=RACE.gates[0];if(g){B.x=g.x;B.z=g.z}LOG.rival.n=0;startRace();lineT=0;lineEl.style.opacity=0});await k.go(1.5);await pic('kaat');r=await pg.evaluate(()=>[lineEl.textContent,!!lineEl.querySelector('.sf')]);ok('Kaat has a face',/Kaat/.test(r[0])&&r[1],r);
r=await pg.evaluate(()=>{LOG.ship.sails=['plain'];LOG.rival.won=0;for(let i=0;i<3;i++)rivalEnd(1,0);return [LOG.rival.won,LOG.ship.sails]});ok('three wins: her sails',r[1].includes('racing'),r);
await pg.evaluate(()=>clearCourse());
r=await pg.evaluate(()=>{LQ.length=0;lineT=0;ENC.cur&&encEnd(null);LOG.metSea={};const S={x:B.x+20,z:B.z};meetOnce('patrol',S);const a=LQ.length;meetOnce('patrol',S);return [a,LQ.length,storyMoment(),dirBusy()]});ok('the navy, once',r[0]===2&&r[1]===2,r);await k.go(1.5);await pic('navy');
// 7 the Moonraker
await pg.evaluate(()=>{LQ.length=0;LOG.ship.sails.push('moon');LOG.ship.sail='moon';shipApply();WX.tod=.93});await k.go(4);await pic('moon');
await k.end()})().catch(e=>{console.error(e);process.exit(1)});
