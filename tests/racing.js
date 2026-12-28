// the races, both kinds: the regatta against Vane, and the races of gates that appear by themselves (js/play/race-craft.js, regatta.js, races.js).
// Works on an older build too, to compare.   node racing.js [out/robot] [tag] reg|gates [good:6,mid:20,hands:4] [seed]     (run from tests/, after prep.sh)
//   the hand on the sheet:  good  always trimmed    mid  late, wanders, looks away, trims roughly    hands  never touches the sheet
//   after a +, as many as you like:
//     sharp | early | late   crosses the line at the gun, before it, four seconds after it (left out: near it for good, by luck for mid)
//     hunt | blind           steers for the dark water; never looks at it (left out: goes for it now and then)
//     cover | dirty | clear  sits on her wind; stays in it on purpose; gets out of it (left out: does not think about it)
//   KEEP=1: the regatta again and again until it is won, as he would (each defeat eases her): prints the number of tries.   EV=1: what happened, second by second
//   node racing.js out/robot <tag> pics          phone pictures of the start, the shadow, the puffs, a finish (out/<tag>_*.png)
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const [root='out/robot',tag='rc',what='reg',list='good:6,mid:20,hands:4',seed=5]=process.argv.slice(2);
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
(async()=>{const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:1.25,isMobile:true,hasTouch:true});const er=[];pg.on('pageerror',e=>er.push(e.message+' '+String(e.stack).split('\n')[1]));
// (the page's timers run on the game's time, as in guards.js)
await pg.addInitScript(()=>{const RT=window.setTimeout.bind(window),pn=performance.now.bind(performance);window.RealTimeout=RT;let vt=0,id=1e6,on=false;const Q=[];
window.VT={start(){on=true;vt=pn()},run(ms){vt+=ms;for(let g=0;g<400;g++){let bi=-1;for(let i=0;i<Q.length;i++)if(Q[i].t<=vt&&(bi<0||Q[i].t<Q[bi].t))bi=i;if(bi<0)break;const q=Q[bi];if(q.every)q.t=Math.max(q.t+q.every,vt-q.every);else Q.splice(bi,1);try{q.f(...q.a)}catch(e){TEST.errors.push('timer: '+e.message+' '+String(e.stack).split('\n').slice(1,3).join('|'))}}}};
const now=()=>on?vt:pn();window.setTimeout=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||0),f,a});return id};window.setInterval=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||1),every:Math.max(16,ms||16),f,a});return id};
window.clearTimeout=window.clearInterval=i=>{const k=Q.findIndex(q=>q.id===i);if(k>=0)Q.splice(k,1)};(function own(){if(!on){vt=pn();VT.run(0);RT(own,8)}})()});
const load=async sd=>{ // (a fresh page for every race: the same number is the same race, in any build and for any robot)
await pg.goto('http://localhost:'+srv.address().port+'/?test&seed='+sd);await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});
await pg.evaluate(()=>{VT.start();menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;CRS.on=false;LOG.story.beat=99;LOG.story.bookCut=1;LOG.light.told=1;LOG.light.wrote=9;LOG.story.lead={};LOG.lcSeen=1;if(typeof toyPlay==='function')toyPlay=()=>{};
 for(const q of SEA_ORDER){LOG.story.tale[q]=LOG.story.draw[q]=LOG.story.keep[q]=LOG.story.vane[q]=1}LOG.open=1;LOG.visited={Zoutmond:1};REG.intro=1})
await pg.addScriptTag({content:`
window.R={k:'',o:{},said:[],ev:[]};const has=x=>R.o[x];
for(const n of ['say','sayNow','hint','seaPop']){const f=eval(n);const w=function(){R.said.push((time-R.t0).toFixed(0)+' '+(n==='say'||n==='sayNow'?(arguments[0]?arguments[0]+': ':'')+arguments[1]:'('+n+') '+arguments[0]));return f.apply(this,arguments)};eval(n+'=w')}
{const _b=bump;bump=function(){if(B.hitCd<0&&B.speed>1.2)R.bumps++;return _b.apply(this,arguments)}}
window.tick=(dt=1/20)=>{TEST.noRender=!R.draw;ENC.cool=SEV.cd=SIGHT.cd=COG.cd=LIL.cd=WISP.cd=1e9;if(R.kind!=='reg')SQ.cd=1e9;LOG.hull=100;for(let g=0;g<60&&CUT.on;g++)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}R.brain();TEST.now+=dt*1000;frame(TEST.now);VT.run(dt*1000);R.watch(dt)};
const D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// the start: where the line is, which way over it, how long until the gun (null: no countdown in this build)
R.line=()=>{if(R.kind==='reg'){const C=REG.C;return REG.on&&C&&{x:C.S.x,z:C.S.z,fx:C.dx,fz:C.dz,cd:REG.st==='count'?REG.cd:REG.st==='toLine'?99:-1}}
 const g=RACE.gates[0];return g&&{x:g.x,z:g.z,fx:R.f.x,fz:R.f.z,cd:RACE.state==='count'?RACE.cd:RACE.state==='ready'?99:-1}};
R.others=()=>R.kind==='reg'?(REG.v?[REG.v]:[]):RACE.rivals.filter(r=>!r.done&&!r.quit);
R.next=()=>{if(R.kind==='reg')return REG.st==='race'?REG.legs[REG.i]:null;return RACE.state==='on'&&(RACE.i>0||!('over' in RACE))?RACE.gates[RACE.i]:null};
R.brain=()=>{const L=R.line();R.slow=0;R.aim=null;if(!L)return;const q=(B.x-L.x)*L.fx+(B.z-L.z)*L.fz,la=(B.x-L.x)*-L.fz+(B.z-L.z)*L.fx,T=R.next(),sg=R.kind==='reg'?REG.i<0||REG.over:RACE.over;
 if(!T||sg){ // before the start
  if(R.kind==='gates'&&!('over' in RACE)){R.aim={x:L.x+L.fx*20,z:L.z+L.fz*20};return}
  if(sg&&L.cd<=0){R.aim={x:L.x-L.fx*14,z:L.z-L.fz*14};return}
  if(L.cd>50){R.aim=R.kind==='reg'?(typeof RCF==='undefined'?{x:L.x-L.fx*14,z:L.z-L.fz*14}:{x:L.x-L.fx*RCF.RUNUP,z:L.z-L.fz*RCF.RUNUP}):{x:L.x+L.fx*20,z:L.z+L.fz*20};return}
  if(R.kind==='reg'&&typeof RCF==='undefined'){R.aim=D2(B,{x:L.x-L.fx*14,z:L.z-L.fz*14})<12?null:{x:L.x-L.fx*14,z:L.z-L.fz*14};return}
  if(q>-1&&L.cd>.6&&!has('early')){R.aim={x:L.x-L.fx*30-L.fz*8,z:L.z-L.fz*30+L.fx*8};return}
  const v=Math.max(3,B.speed*.35+R.vrun*.65),eta=-q/v;R.aim={x:L.x+L.fx*30-L.fz*clamp(la,-7,7),z:L.z+L.fz*30+L.fx*clamp(la,-7,7)};
  if(eta<L.cd+R.off0-.15)R.slow=-1;return}
 R.aim={x:T.x,z:T.z};const d=D2(B,T),kk=R.k,want=has('hunt')?1:has('blind')?0:kk==='mid'?.35:0;
 if(R.kind==='reg'&&T.line)R.aim=T;
 // the dark water: a patch ahead that lies not too far off the way
 if(want&&d>45){if(R.pickT<time){R.pickT=time+(has('hunt')?1.5:5);R.puff=null;if(Math.random()<want){let best=.25;for(const g of GUST){if(!g.on||g.life>g.T-5)continue;const w=WIND.wf,t=clamp(D2(B,g)/13,0,7),vg=g.v||7.5,gx=g.x+Math.sin(w)*vg*t,gz=g.z+Math.cos(w)*vg*t,h=Math.atan2(-(gx-B.x),-(gz-B.z)),hb=Math.atan2(-(T.x-B.x),-(T.z-B.z)),off=Math.abs(wrapA(h-hb)),gd=Math.hypot(gx-B.x,gz-B.z);if(gd>110||off>.75||gd>d)continue;const s=1-off*.9-gd/220;if(s>best){best=s;R.puff=g}}}}
  if(R.puff&&R.puff.on){const g=R.puff,w=WIND.wf,t=clamp(D2(B,g)/13,0,7),vg=g.v||7.5;if(D2(B,g)>g.r*.45)R.aim={x:g.x+Math.sin(w)*vg*t,z:g.z+Math.cos(w)*vg*t,puff:1}}}else R.puff=null;
 // her wind: to windward of her (cover), in it (dirty), out of it (clear)
 const w=WIND.wf,wx=Math.sin(w),wz=Math.cos(w);for(const o of R.others()){const dx=B.x-o.x,dz=B.z-o.z,al=dx*wx+dz*wz,ac=dx*wz-dz*wx;
  if(has('clear')&&al>0&&al<45&&Math.abs(ac)<3+al*.2){const s=Math.sign(ac)||1,hb=Math.atan2(-(R.aim.x-B.x),-(R.aim.z-B.z)),px=wz*s,pz=-wx*s;R.aim={x:B.x-Math.sin(hb)*30+px*22,z:B.z-Math.cos(hb)*30+pz*22}}
  if(has('dirty')&&al>-20&&al<70&&Math.abs(ac)<60)R.aim={x:R.aim.x*.3+.7*(o.x+wx*16-Math.sin(o.h)*14),z:R.aim.z*.3+.7*(o.z+wz*16-Math.cos(o.h)*14)};
  if(has('cover')&&al<20&&al>-70&&Math.abs(ac)<50&&d>40)R.aim={x:R.aim.x*.4+.6*(o.x-wx*18-Math.sin(o.h)*16),z:R.aim.z*.4+.6*(o.z-wz*18-Math.cos(o.h)*16)}}};
const _x=inX,_y=inY;R.hx=0;
inX=()=>{const G=R.aim;if(!G)return 0;let h=Math.atan2(-(G.x-B.x),-(G.z-B.z));const NG=D.sail.nogo+.12,r=wrapA(h-WIND.wf);
 if(Math.abs(r)<NG){const cur=R.tack||Math.sign(wrapA(B.h-WIND.wf))||1,dM=Math.hypot(G.x-B.x,G.z-B.z)||1,vm=s=>{const a=WIND.wf+s*NG;return(-Math.sin(a)*(G.x-B.x)-Math.cos(a)*(G.z-B.z))/dM};if(!R.tack)R.tack=cur;if(time>R.tackT&&vm(-R.tack)>vm(R.tack)+(R.k==='mid'?.3:.14)){R.tack=-R.tack;R.tackT=time+(R.k==='mid'?11:7)}h=WIND.wf+R.tack*NG}else R.tack=Math.sign(r);
 for(const a of [0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2]){const q=h+a;if(a&&Math.abs(wrapA(q-WIND.wf))<NG-.02)continue;let ok=true;for(const r of [15,35,60])if(groundH(B.x-Math.sin(q)*r,B.z-Math.cos(q)*r)>-2)ok=false;if(ok){h=q;if(a){R.tack=Math.sign(wrapA(q-WIND.wf))||1;R.tackT=time+5}break}}
 if(R.k==='mid'){if(time>R.look){R.look=time+6+12*Math.random();R.away=time+.6+1.6*Math.random();R.offH=(Math.random()-.5)*.3}if(time<R.away)return 0;h+=R.offH}
 const w=clamp(-wrapA(h-B.h)*2.2,-1,1);R.hx+=(w-R.hx)*(R.k==='mid'?.09:.5);return Math.abs(R.hx)<.05?0:R.hx};
inY=()=>R.slow&&R.k!=='hands'?R.slow:0;
R.remain=(x,z,i,G)=>{let d=0,p={x,z};for(let k=i;k<G.length;k++){d+=D2(p,G[k]);p=G[k]}return d};
R.watch=dt=>{if(!R.dump&&time-R.t0>330)R.dump=JSON.stringify({x:B.x|0,z:B.z|0,v:+B.speed.toFixed(1),h:+wrapA(B.h-WIND.wf).toFixed(2),ws:+WIND.ws.toFixed(2),i:REG.i,over:REG.over,st:REG.st,cap:CAP.t,anchor:B.anchor,dock:DOCK.on,hb:!!HBR.e,knock:B.knock,aim:R.aim&&[R.aim.x|0,R.aim.z|0],stick:inX().toFixed(1),slow:R.slow,race:RACE.state,held:edOpen,gd:GD.on,cut:CUT.on,rope:typeof RPE!=='undefined'&&!!RPE.on,isl:ISL.map(e=>[e.o.name,Math.hypot(e.o.x-B.x,e.o.z-B.z)-e.o.r|0]).sort((a,b)=>a[1]-b[1])[0],mark:LOG.mark,said:R.said.slice(-6)});B.reef=WIND.ws>1.05;if(!R.slow){if(R.k==='good')B.sheet=B.sOpt;else if(R.k==='mid')B.sheet+=(B.sOpt-B.sheet)*.03}
 const on=R.kind==='reg'?REG.on&&REG.st==='race':RACE.state==='on';if(!on)return;
 const G=R.kind==='reg'?REG.legs:RACE.gates,i=R.kind==='reg'?Math.max(0,REG.i):RACE.i,o=R.kind==='reg'?[REG.v]:RACE.rivals;
 if(R.go===undefined){R.go=time;const L=R.line();R.q0=(B.x-L.x)*L.fx+(B.z-L.z)*L.fz;R.v0=B.speed}
 const L=R.line();if(R.st===undefined&&(B.x-L.x)*L.fx+(B.z-L.z)*L.fz>0&&!(R.kind==='reg'?REG.over:RACE.over))R.st=time-R.go;
 if(i!==R.i){R.i=i;R.legs.push(Math.round(time-R.go)+'s/'+Math.round(Math.min(...o.map(r=>r.done?0:R.remain(r.x,r.z,r.i,G)))-R.remain(B.x,B.z,i,G)))}
 R.gap=Math.min(...o.map(r=>r.done?0:R.remain(r.x,r.z,r.i,G)))-R.remain(B.x,B.z,i,G);
 if(B.gB>.4)R.gT+=dt;if(typeof RCF!=='undefined'){if(RCF.me>.15)R.shT+=dt;if(o.some(r=>r.sh>.15))R.theirs+=dt}
 // (somebody is in: how far the other still had to go)
 if(R.m===undefined&&o.some(r=>r.done)){R.m=-R.remain(B.x,B.z,i,G);R.lostBy=1}};
R.one=async function(kind,ks,keep){const [k,...o]=ks.split('+');R.kind=kind;R.k=k;R.o=Object.fromEntries(o.map(q=>[q,1]));
 Object.assign(R,{dump:'',i:-9,go:undefined,st:undefined,m:undefined,lostBy:0,legs:[],gap:0,gT:0,shT:0,theirs:0,bumps:0,tack:0,tackT:0,look:0,away:0,offH:0,hx:0,pickT:0,puff:null,aim:null,slow:0});R.said.length=0;R.ev.length=0;
 R.off0=has('sharp')?.5:has('early')?-1.6:has('late')?4:k==='good'?.7+Math.random()*.6:-.7+Math.random()*3.2;if(k==='hands')R.off0=0;R.vrun=9.5;
 GUST.forEach(g=>g.on=0);SQ.on=false;SQ.k=0;B.reef=false;B.knock=0;B.anchor=false;GRUN.m=0;R.t0=time;const w0=LOG.wins||0;let r;
 if(kind==='reg'){if(!keep){LOG.vane.won=false;LOG.vane.races=0;D.sail.windDir=Math.random()*360}LOG.open=1;clearCourse();TEST.teleport('Zoutmond',{a:Math.random()*6.28,d:120});for(let t=0;t<2;t+=.05){WX.tod=.45;tick()}
  for(let q=0;q<20&&!REG.on;q++){regOffer();if(!REG.on){D.sail.windDir=Math.random()*360;for(let t=0;t<40;t++)tick()}}if(!REG.on)return{no:1};R.t0=time;if(R.film)return;const n0=LOG.vane.races;let t=0;LOG.vane.won=false;
  while(REG.on&&time-R.t0<700){tick();if(++t%400===0)await new Promise(r=>RealTimeout(r,0))}
  r={won:!!LOG.vane.won,fin:LOG.vane.races>n0}}
 else{LOG.open=2;REG.on=false;D.sail.windDir=Math.random()*360;const Z=ISL.find(e=>e.o.name==='Zoutmond').o;let ok=0;for(let q=0;q<60&&!ok;q++){const a=Math.random()*6.28,d=350+Math.random()*900;B.x=Z.x+Math.sin(a)*d;B.z=Z.z+Math.cos(a)*d;if(!waterOK(B.x,B.z)||seaAt(B.x,B.z)!=='king')continue;for(let t=0;t<6;t++){WX.tod=.45;RACE.cool=99;tick()}if(!newCourse())continue;
   const g=RACE.gates[0],n=RACE.gates[1];let fx=n.x-g.x,fz=n.z-g.z;const l=Math.hypot(fx,fz),s=Math.sign(-fx*g.pz+fz*g.px)||1;R.f={x:-g.pz*s,z:g.px*s};const p={x:g.x-R.f.x*95,z:g.z-R.f.z*95};if(waterOK(p.x,p.z)&&waterOK((p.x+g.x)/2,(p.z+g.z)/2)){B.x=B.px=p.x;B.z=B.pz=p.z;B.h=Math.atan2(-R.f.x,-R.f.z);B.speed=5;B.sheet=.5;ok=1}}
  if(!ok)return{no:1};R.t0=time;if(R.film)return;const n0=LOG.races||0;let t=0;while((LOG.races||0)===n0&&time-R.t0<600&&(RACE.state!=='none')){tick();if(++t%400===0)await new Promise(r=>RealTimeout(r,0))}
  r={won:(LOG.wins||0)>w0,fin:(LOG.races||0)>n0,pl:RACE.place}}
 r.dump=R.dump;r.T=time-(R.go===undefined?R.t0:R.go);r.m=R.m===undefined?R.gap:R.m;r.st=R.st;r.q0=R.q0;r.v0=R.v0;Object.assign(r,{gT:R.gT,shT:R.shT,theirs:R.theirs,bumps:R.bumps,legs:R.legs.join(' '),said:R.said.slice(),er:TEST.errors.splice(0).slice(0,3),wait:(R.go||time)-R.t0,K:shipSpeedK()});
 for(let t=0;t<(kind==='reg'?160:60);t++)tick();return r};
`});
};await load(+seed);
const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,f=(x,n=0)=>isFinite(x)?x.toFixed(n):'-';
if(what==='pics'){pg.load=load;await require('./racing-pics.js')(pg,tag,list.includes(':')?'':list);console.log('page errors',er.slice(0,5));await b.close();srv.close();process.exit()}
if(process.env.JS){console.log(await pg.evaluate(process.env.JS));await b.close();srv.close();process.exit()}
for(const it of list.split(',')){const [k,n]=it.split(':'),L=[];
 for(let i=0;i<+(n||1);i++){let r;await load(+seed+i*17);if(process.env.KEEP&&what==='reg'){let t=0;do{r=await pg.evaluate(([a,b,c])=>R.one(a,b,c),[what,k,t>0]);if(!r.no)t++}while(!r.won&&t<9);r.tries=t}else r=await pg.evaluate(([a,b])=>R.one(a,b),[what,k]);
  L.push(r);if(r.er&&r.er.length)console.log('   ERRORS',r.er.join(' | '));if(process.env.EV)console.log('  ',r.won?'won ':'lost',r.fin?'':'NOT FINISHED',f(r.T)+'s',f(r.m)+'m start',f(r.st,1),'q0',f(r.q0),'v0',f(r.v0,1),'| legs (s/lead)',r.legs,'| puffs',f(r.gT)+'s in her lee',f(r.shT)+'s she in mine',f(r.theirs)+'s wait',f(r.wait),'K',f(r.K,2),'bumps',r.bumps,r.tries?'tries '+r.tries:'');if(r.dump&&!r.fin)console.log('     stuck: '+r.dump);if(process.env.SAID)console.log('     '+r.said.join(' / ').slice(0,2500))}
 const F=L.filter(r=>r.fin);console.log(`${what} ${k}: won ${L.filter(r=>r.won).length}/${L.length}${what==='gates'?' places '+L.map(r=>r.pl||'x').join(''):''}${L[0].tries?' tries '+L.map(r=>r.tries).join(' '):''} | ahead by ${F.map(r=>f(r.m)).join(' ')} m (mean ${f(av(F.map(r=>r.m)))}) | time ${f(av(F.map(r=>r.T)))} s | lead at the marks ${[1,2,3,4,5].map(k=>f(av(F.map(r=>+((r.legs.split(' ')[k+(what==='gates'?1:0)]||'').split('/')[1])).filter(isFinite)))).join(' ')} m | start +${f(av(F.filter(r=>r.st!==undefined).map(r=>r.st)),1)} s | puffs ${f(av(F.map(r=>r.gT)))} s, in their lee ${f(av(F.map(r=>r.shT)))} s, they in his ${f(av(F.map(r=>r.theirs)))} s | not finished ${L.length-F.length}, bumps ${L.reduce((a,r)=>a+(r.bumps||0),0)}`)}
console.log('page errors',er.slice(0,5));await b.close();srv.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
