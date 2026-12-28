// the guardians that ask for the skill of their sea: robots that do the right thing, the wrong thing, nothing at all, and something in between.
// For each run: how many tries, how long a try takes, how long from losing to being back in it, bumps, hull and coins spent, page errors.
//   node guards.js [out/robot] [tag] [witch|drown|murk|ember] [right:4,wrong:4,hands:3,mid:20] [seed] [pics]        (run from tests/, after prep.sh)
//     right   sails well and does what is asked          wrong   sails well and does the obvious wrong thing (goes straight at it)
//     trick, flame   (the Witch) takes the false light every time; goes straight for the flame and never mind the rings
//     hands   touches nothing, no helm and no sheet      sail    steers right, never touches the sheet or waits for anything
//     mid     a hand that is late, wanders, looks away now and then and is wrong now and then
//   pics: one run of each robot in the list, with phone pictures of what is asked, of a loss, of the win (out/<tag>_<robot>_*.png)
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const [root='out/robot',tag='gd',sea='witch',list='right:4,wrong:4,hands:3,mid:20',seed=5,pics='']=process.argv.slice(2);
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
(async()=>{const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:1.25,isMobile:true,hasTouch:true});const er=[];pg.on('pageerror',e=>er.push(e.message+' '+String(e.stack).split('\n')[1]));
// (the page's timers run on the game's time, as in voyage.js: a fade of a second takes a second of sailing)
await pg.addInitScript(()=>{const RT=window.setTimeout.bind(window),pn=performance.now.bind(performance);window.RealTimeout=RT;let vt=0,id=1e6,on=false;const Q=[];
window.VT={start(){on=true;vt=pn()},run(ms){vt+=ms;for(let g=0;g<400;g++){let bi=-1;for(let i=0;i<Q.length;i++)if(Q[i].t<=vt&&(bi<0||Q[i].t<Q[bi].t))bi=i;if(bi<0)break;const q=Q[bi];if(q.every)q.t=Math.max(q.t+q.every,vt-q.every);else Q.splice(bi,1);try{q.f(...q.a)}catch(e){TEST.errors.push('timer: '+e.message+' '+String(e.stack).split('\n').slice(1,3).join('|'))}}}};
const now=()=>on?vt:pn();window.setTimeout=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||0),f,a});return id};window.setInterval=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||1),every:Math.max(16,ms||16),f,a});return id};
window.clearTimeout=window.clearInterval=i=>{const k=Q.findIndex(q=>q.id===i);if(k>=0)Q.splice(k,1)};(function own(){if(!on){vt=pn();VT.run(0);RT(own,8)}})()});
await pg.goto('http://localhost:'+srv.address().port+'/?test&seed='+seed);await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});
await pg.evaluate(sea=>{VT.start();menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;CRS.on=false;LOG.story.beat=99;LOG.story.bookCut=1;LOG.light.told=1;LOG.light.wrote=9;LOG.crossSleep=1;LOG.story.lead={};LOG.lcSeen=1;toyPlay=()=>{};
 for(const q of SEA_ORDER){LOG.story.tale[q]=LOG.story.draw[q]=LOG.story.keep[q]=LOG.story.vane[q]=1}LOG.open=SEA_ORDER.indexOf(sea)+1;for(const q of SEA_ORDER.slice(0,LOG.open-1))LOG.guard[q]=1;delete LOG.guard[sea];for(const q in SEA_TASKS)taskState(q).ok=1;LOG.visited={Zoutmond:1,[MAIN[sea]]:1};
 window.process_dbg=0;window.R={sea,kind:'',said:[],ev:[]};for(const n of ['say','sayNow','hint']){const f=window[n]||eval(n);const w=function(){R.said.push((time-R.t0).toFixed(0)+' '+(n==='hint'?'(hint) '+arguments[0]:arguments[1]));return f.apply(this,arguments)};eval(n+'=w')}
 const _b=bump;bump=function(){if(B.hitCd<0&&B.speed>1.2){R.bumps++;R.ev.push((time-R.t0|0)+' BUMP g'+groundH(B.x-Math.sin(B.h)*3,B.z-Math.cos(B.h)*3).toFixed(0))}return _b.apply(this,arguments)};
 // one small step of the game, nothing drawn
 window.tick=(dt=1/20)=>{TEST.noRender=true;ENC.cool=SEV.cd=SIGHT.cd=COG.cd=LIL.cd=WISP.cd=1e9;SQ.cd=1e9;for(let g=0;g<60&&CUT.on&&!R.film;g++)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}TEST.now+=dt*1000;frame(TEST.now);VT.run(dt*1000)};
 // the hand on the helm: toward R.aim, off the wind when it has to; late and unsteady when it is a middling one
 R.look=0;R.off=0;R.hx=0;const _x=inX,_y=inY;
 inX=()=>{if(R.kind==='hands')return 0;const G=R.aim;if(!G)return 0;let h=Math.atan2(-(G.x-B.x),-(G.z-B.z));const NG=D.sail.nogo+.12,r=wrapA(h-WIND.wf);if(Math.abs(r)<NG){if(!(R.tackT>time)){R.tackT=time+9;R.tack=r<0?-1:1}h=WIND.wf+R.tack*NG}
  if(R.kind==='mid'){if(time>R.nextLook){R.nextLook=time+6+12*Math.random();R.away=time+.6+1.6*Math.random();R.off=(Math.random()-.5)*.3}if(time<R.away)return 0;h+=R.off}
  const w=clamp(-wrapA(h-B.h)*2.2,-1,1),lag=R.kind==='mid'?.09:.5;R.hx+=(w-R.hx)*lag;return Math.abs(R.hx)<.05?0:R.hx};
 inY=()=>{if(!R.slow||R.kind==='hands')return 0;return R.slow}; // (stick up lets the sail out: that is how you wait)
 },sea);
// what each robot steers for, per guardian
await pg.addScriptTag({content:`
R.brain={
 witch(k){const W=WITCH;
  if(W.pair){if(W.pair!==R.pair){R.pair=W.pair;R.pick=k==='trick'?false:k==='mid'?Math.random()>.18:true}return W.pair.find(w=>w.real===R.pick)}
  const F=W.fl;if(!F)return R.aim;
  if(k==='wrong')return WITCH.fig.position; // (straight at the witch: never mind her flame)
  if(k==='flame'||F.tired)return F; // (straight after the flame, never mind the rings)
  const L=W.rings.filter(r=>r.on&&!r.took);if(k==='mid'&&R.skip!==F.n){R.skip=F.n;R.blind=Math.random()<.12}
  if(k==='mid'&&R.blind)return F;return L.sort((a,b)=>b.t-a.t).find(r=>{const d=Math.hypot(r.x-B.x,r.z-B.z);const c=-Math.sin(B.h)*(r.x-B.x)-Math.cos(B.h)*(r.z-B.z);return c>-2||d>16})||F},
 drown(k){const L=BELLS.list;R.slow=0;if(BELLS.down>0)return BELLS.call||BELLS.c;
  if(!BELLS.call){const q=L.filter(b=>!b.rung&&BELLS.T/b.close<.78).sort((a,b)=>(a.close-b.close)*300+(Math.hypot(a.x-B.x,a.z-B.z)-Math.hypot(b.x-B.x,b.z-B.z)));return q[0]||BELLS.c}
  const c=BELLS.call;if(k==='wrong'||k==='sail'||typeof bellsOpenIn!=='function')return c;
  if(k==='mid'&&R.cc!==c){R.cc=c;R.blind=Math.random()<.35;R.mis=(Math.random()-.4)*3}if(k==='mid'&&R.blind)return c;
  // wait for the water: how long until there is room under it, how long until I am there
  const d=Math.hypot(c.x-B.x,c.z-B.z),v=Math.max(1.5,B.speed),eta=(d-6)/v+(k==='mid'?R.mis:0),w=bellsOpenIn(eta);
  if(w<=0||d>75)return c;                         // (it will stand clear when I get there; or too far off to say)
  if(d<30||R.round===c){R.round=c;if(bellsOpenIn((d-6)/v)<=0&&d>14){R.round=0;return c}const a=Math.atan2(B.x-c.x,B.z-c.z)+.8,r=34;return{x:c.x+Math.sin(a)*r,z:c.z+Math.cos(a)*r}} // (round it once)
  R.slow=-1;return c},
 // the Black Galleon: the lee of the bell; wrong = up to the bell and stay there; flee = straight away from the ship
 murk(k){R.slow=0;if(!GAL.bell||GAL.aground)return R.aim;const b=GAL.bell,bx=B.x-b.x,bz=B.z-b.z,bd=Math.hypot(bx,bz);
  if(k==='flee')return{x:B.x+(B.x-GAL.x)*3,z:B.z+(B.z-GAL.z)*3};
  if(k==='wrong'||k==='sail'){if(bd<20)R.slow=-1;return b}
  const gk=GAL.stage+'.'+(LOG.gtry.murk||0);if(k==='mid'&&R.cc!==gk){R.cc=gk;R.blind=Math.random()<.3;R.mis=(Math.random()-.5)*1.1}
  if(k==='mid'&&R.blind)return b;
  const sa=Math.atan2(b.x-GAL.x,b.z-GAL.z)+(k==='mid'?R.mis:0),me=Math.atan2(bx,bz),off=wrapA(sa-me),S={x:b.x+Math.sin(sa)*24,z:b.z+Math.cos(sa)*24};
  if(GAL.lee&&bd>14&&(GAL.ph==='aim'||GAL.ph==='come'))return{x:B.x+(B.x-GAL.x),z:B.z+(B.z-GAL.z)}; // (straight away from it, the bell in between)
  if(Math.hypot(S.x-B.x,S.z-B.z)<11){R.slow=-1;return S}
  if(Math.abs(off)>.9&&bd<60){const a=me+Math.sign(off)*.85;return{x:b.x+Math.sin(a)*22,z:b.z+Math.cos(a)*22}}return S},
 // the Black Galleon as it was (v2.278): to the nearest shallows and round them; wrong = straight away from it
 murkOld(k){R.slow=0;if(GAL.aground||GAL.stuck>0)return{x:B.x+(B.x-GAL.x),z:B.z+(B.z-GAL.z)};
  if(k==='wrong')return{x:B.x+(B.x-GAL.x)*3,z:B.z+(B.z-GAL.z)*3};
  const D=o=>Math.hypot(o.x-B.x,o.z-B.z),e=ISL.filter(e=>e.o.land!==false).sort((a,b)=>D(a.o)-a.o.r-D(b.o)+b.o.r)[0],r=e.o.r+30,a=Math.atan2(e.o.x-GAL.x,e.o.z-GAL.z);
  if(D(e.o)>e.o.r+60)return{x:e.o.x-Math.sin(a)*r,z:e.o.z-Math.cos(a)*r};const b=Math.atan2(B.x-e.o.x,B.z-e.o.z)+.7;return{x:e.o.x+Math.sin(b)*r,z:e.o.z+Math.cos(b)*r}},
 // the Fire Under: through the steam; wrong = straight for the Arch
 ember(k){R.slow=0;const A=emberArch();if(!GD.on||k==='wrong'||k==='sail')return A;const Q=EMB.rows.find(q=>!q.by);if(!Q)return A;
  if(k==='mid'&&R.cc!==Q){R.cc=Q;R.blind=Math.random()<.2;R.late=time+.6+1.6*Math.random();R.any=Q.v[Math.random()*Q.v.length|0]}
  if(k==='mid'&&time<R.late)return A;const S=k==='mid'&&R.blind?R.any:Q.v.filter(v=>v.open).sort((a,b)=>Math.hypot(a.x-B.x,a.z-B.z)-Math.hypot(b.x-B.x,b.z-B.z))[0];return S||A}};
{const _r=emberReveal;emberReveal=function(){if(R.show)return _r.apply(this,arguments);emberEnd();R.won=1}}
R.start=async function(kind,o={}){R.kind=kind;GD.on=null;for(const g of [WITCH.g,BELLS.g,GAL.g,EMB.g])g.clear();GAL.aground=0;delete LOG.guard[R.sea];LOG.gtry={};LOG.open=SEA_ORDER.indexOf(R.sea)+1;LOG.hull=100;if(LOG.mark)markClear();R.pair=null;R.round=0;R.nextLook=0;R.away=0;R.hx=0;
 if(o.kind2!==1){D.sail.windDir=Math.random()*360;TEST.teleport(MAIN[R.sea],{a:Math.random()*6.28,d:200+80*Math.random()});B.anchor=false;for(let t=0;t<3;t+=.05){WX.tod=.5;tick()}if(R.sea==='ember')for(let k=0;k<400;k++){const A=emberArch(),w=gdWater(A.x,A.z,640,890,-6,20);if(w&&emberClear(w.x,w.z)&&seaAt(w.x,w.z)==='ember'){B.x=w.x;B.z=w.z;B.h=Math.atan2(-(A.x-B.x),-(A.z-B.z))+Math.random()-.5;break}}}
 R.t0=time;R.said.length=0;R.ev.length=0;R.g=-1;R.bumps=0;R.lost=[];R.back=[];R.coins=LOG.coins;R.phase='';R.start0=0;R.won=0;R.again=0;GUARD_DEFS[R.sea].start(ISL.find(e=>e.o.name===MAIN[R.sea]))};
// is the fight on, and has it just been lost? (a loss: the lantern goes out / the tide closes)
R.state=()=>R.sea==='murk'||R.sea==='ember'?(GD.on===R.sea&&!(R.sea==='murk'&&GAL.back>0)&&!(R.sea==='ember'&&EMB.back>0)?'on':'off'):R.sea==='witch'?(GD.on==='witch'&&(WITCH.pair||WITCH.fl)&&!(WITCH.out>0)?'on':'off'):(GD.on==='drown'&&!(BELLS.down>0)?'on':'off');
R.run=async function(max,until){const t1=time;let n=0;while(time-t1<max){
  if(LOG.guard[R.sea]||R.won)return 'won';const s=R.state();
if(s!==R.phase){if(s==='on'){if(!R.start0)R.start0=time;else R.back.push(+(time-R.lost[R.lost.length-1]).toFixed(1))}else if(R.phase==='on'){R.lost.push(time);R.ev.push((time-R.t0|0)+' lost'+(R.sea==='witch'?' rings '+R.g:R.sea==='drown'?' bell '+BELLS.k:''))}R.phase=s}if(R.sea==='murk'&&GD.on&&GAL.bell){const g=GAL.stage+GAL.ph;if(g!==R.g){R.g=g;R.ev.push((time-R.t0).toFixed(0)+' '+g+(GAL.lee?' LEE':'')+' bell'+(Math.hypot(GAL.bell.x-B.x,GAL.bell.z-B.z)|0)+' ship'+(Math.hypot(GAL.x-B.x,GAL.z-B.z)|0))}}if(R.sea==='ember'&&GD.on==='ember'&&(time-R.t0|0)%4===0&&R.g!==(time-R.t0|0)){R.g=time-R.t0|0;R.ev.push(R.g+' A'+(Math.hypot(EMB.A.x-B.x,EMB.A.z-B.z)|0)+' v'+B.speed.toFixed(0)+' L'+EMB.L.toFixed(2)+' n'+EMB.n+' up'+EMB.up+(process_dbg?' T'+TOY.on+' '+SPEC.ice+' ws'+WIND.ws.toFixed(2)+' wf'+wrapA(B.h-WIND.wf).toFixed(1)+' k'+boatSpeedK().toFixed(2)+' reef'+!!B.reef+' sh'+B.sheet.toFixed(2)+'/'+B.sOpt.toFixed(2)+' hv'+B.hv.toFixed(2)+' ov'+B.over.toFixed(1)+' knock'+(B.knock||0).toFixed(1)+' m'+[...document.querySelectorAll('#trimS,#spd')].map(e=>e.textContent):''))}if(R.sea==='drown'&&GD.on){const g=BELLS.round+'.'+(BELLS.round===2?BELLS.k+'m'+BELLS.miss:BELLS.list.filter(b=>b.rung).length);if(g!==R.g){R.g=g;R.ev.push((time-R.t0|0)+' b'+g)}}if(R.sea==='witch'){if(WITCH.fl){if(WITCH.fl.got!==R.g){R.g=WITCH.fl.got;R.ev.push((time-R.t0).toFixed(1)+' r'+R.g+' L'+WITCH.L.toFixed(2)+' d'+(Math.hypot(WITCH.fl.x-B.x,WITCH.fl.z-B.z)|0)+' v'+B.speed.toFixed(1))}}else{if(WITCH.pair&&WITCH.i!==R.g){R.g=WITCH.i;R.ev.push((time-R.t0|0)+' wisp'+R.g)}}}
  if(R.kind==='right'||/wrong|trick|mid|flame|flee/.test(R.kind)){if(R.slow===0||R.sea==='witch')B.sheet+=(B.sOpt-B.sheet)*(R.kind==='mid'?.03:.5)}
  R.aim=GD.on||(R.sea==='ember'&&EMB.armed)?R.brain[R.sea](R.kind):null;tick();if(until&&until())return 'here';if(++n%400===0)await new Promise(r=>RealTimeout(r,0))}return 'time'};
`});
const shot=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now);hudStack()});await pg.waitForTimeout(700);await pg.evaluate(()=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now)});await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000})};
const mm=a=>a.length?`${Math.min(...a).toFixed(0)}-${Math.max(...a).toFixed(0)} (mean ${(a.reduce((x,y)=>x+y,0)/a.length).toFixed(0)})`:'-';
for(const it of list.split(',')){const [kind,n]=it.split(':'),T=[],D1=[],BK=[],WN=[];let line='',bumps=0,hull=0,coin=0;
 if(pics){for(const [nm,cond,max] of JSON.parse(fs.readFileSync(pics))[kind]||[]){if(nm==='start')await pg.evaluate(k=>R.start(k),kind);else{const r=await pg.evaluate(([c,m])=>R.run(m,new Function('return '+c)),[cond,max]);console.log(kind,nm,r,await pg.evaluate(()=>R.sea==='murk'?JSON.stringify({yo:+cam.yo.toFixed(2),idle:+cam.idle.toFixed(1),rel:+wrapA(Math.atan2(-(GAL.x-B.x),-(GAL.z-B.z))-B.h).toFixed(2),d:Math.hypot(GAL.x-B.x,GAL.z-B.z)|0,lee:GAL.lee|0,ph:GAL.ph,cq:+CAMD.q.toFixed(2)}):''));await shot(kind+'_'+nm)}}continue}
 for(let i=0;i<+(n||1);i++){const r=await pg.evaluate(async k=>{await R.start(k);const w=await R.run(900);const o={w,tries:R.lost.length+1,first:(R.lost[0]||time)-(R.start0||time),lastT:time-(R.lost.length?R.lost[R.lost.length-1]+(R.back[R.back.length-1]||0):R.start0),back:R.back,all:time-R.start0,bumps:R.bumps,hull:100-LOG.hull,coins:LOG.coins-R.coins,said:R.said.slice(),ev:R.ev.slice(),er:TEST.errors.splice(0).slice(0,3)};for(let t=0;t<7;t+=.05)tick();return o},kind);
  T.push(r.w==='won'?r.tries:'>'+r.tries);D1.push(r.first);BK.push(...r.back);WN.push(r.lastT);bumps+=r.bumps;hull=Math.max(hull,r.hull);coin=Math.min(coin,r.coins);if(r.er.length)line+='\n   ERRORS '+r.er.join(' | ');if(process.env.EV)line+='\n   '+r.ev.join(' ');if(process.env.SAID)line+='\n   said: '+r.said.join(' / ').slice(0,1500)}
 T.sort();console.log(`${sea} ${kind}: tries ${T.join(' ')} | first try ${mm(D1)} s, the winning one ${mm(WN)} s | from losing to back in it ${mm(BK)} s | bumps ${bumps}, hull lost at most ${hull.toFixed(0)}, coins lost ${-coin}`+line)}
console.log('page errors',er.slice(0,5));await b.close();srv.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
