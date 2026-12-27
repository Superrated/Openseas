// the river island (play/inside.js, RV): a robot sails up the river to the pool and down again, round what is in the way.
// It lists how long up and down took, her speed through the water, the bumps and where, how long she lay still, whether the
// camera hung over high rock, whether Dock showed, and what was said. Pictures on the way (out/<tag>_*.png).
//   node river.js [out/robot] [tag] [Krommekil] [pics|nopics] [wind directions at sea, degrees: 0,180]      (run from tests/, after prep.sh)
(async()=>{const [root='out/robot',tag='rv',name='Krommekil',pics='pics',winds='0,180']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
const ok=await pg.evaluate(async name=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;ENC.cool=SEV.cd=1e9;
 const e=TEST.teleport(name,{a:0,d:60});for(let i=0;i<600&&!(e.lab&&e.lab.root);i++){while(CUT.on)cutNext();TEST.step(.3,{dt:.1});await new Promise(r=>setTimeout(r,8))}
 if(!e.lab||!e.lab.inside||e.lab.inside.kind!=='river')return null;const I=e.lab.inside;
 window.IN={e,I,bumps:0,at:[],said:[],wp:null,
  // a place on the river: t, and metres across (away from the rock is positive)
  P(t,u){const a=RV.pt(I,t,[0,0]),b=RV.pt(I,t+.004,[0,0]),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,g=I.aw+I.dir*I.sweep*t,o=Math.cos(g)*-dz+Math.sin(g)*dx>0?1:-1;return [e.o.x+a[0]-dz*u*o,e.o.z+a[1]+dx*u*o,dx,dz]},
  // the line the robot takes: round the sandbar, between the rocks, past the top of the fallen tree
  line(t){return Math.abs(t-I.bar)<.06?-10:t>.525&&t<.57?-3.5:t>.46&&t<.505?3.5:Math.abs(t-.27)<.05?-7.5:0}};
 const _b=bump;bump=function(){if(B.hitCd<0&&B.speed>1.2){IN.bumps++;IN.at.push(INSIDE.q[0].toFixed(2))}return _b.apply(this,arguments)};
 const _s=say;say=function(w,t){IN.said.push(t);return _s.apply(this,arguments)};
 const _x=inX;inX=function(){const G=IN.wp;if(!G)return _x();const er=wrapA(Math.atan2(-(G[0]-B.x),-(G[1]-B.z))-B.h);return Math.abs(er)<.03?0:clamp(-er*2.4,-1,1)};
 return {len:I.len,trees:I.trees,mesa:[Math.min(...I.mesa)|0,Math.max(...I.mesa)|0]}},name);
if(!ok){console.log(name+': no river');await k.end();process.exit(1)}console.log(name,JSON.stringify(ok));
const shot=async n=>{if(pics!=='pics')return;await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.034);});await pg.waitForTimeout(120);await pg.evaluate(()=>TEST.step(.02));await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000});await pg.evaluate(()=>{TEST.noRender=true})};
let bad=0;const first=winds.split(',')[0];
for(const wd of winds.split(',')){
 await pg.evaluate(wd=>{while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();if(RACE.state!=='none')RACE.state='none';D.sail.windDir=+wd;D.sail.windWander=0;WX.tod=.46;IN.bumps=0;
  const p=IN.P(1.12,0),q=IN.P(1.0,0);B.x=p[0];B.z=p[1];B.h=Math.atan2(-(q[0]-B.x),-(q[1]-B.z));B.speed=3;B.anchor=false;INSIDE.k=0;INSIDE.seen=0;cam.yo=0},wd);
 let line=`wind at sea ${wd}:`;
 // up to the pool, then down and out: each leg is a stretch of the river
 for(const [n,from,to] of [['up',1.1,.035],['down',.035,1.12]]){
  const marks=n==='up'?[[1.0,'mouth'],[.84,'sandbar'],[.7,'bend'],[.55,'narrows'],[.47,'rocks'],[.3,'tree'],[.12,'last bend'],[.04,'pool']]:[[.3,'down_tree'],[.6,'down_narrows'],[.95,'down_mouth']];
  let t0=0,slowAll=0,camAll=0,dockAll=0,lo=99,hi=0,sum=0,cnt=0,got=true,net=[];
  for(const [mt,mn] of marks.concat([[to,'end']])){
   const res=await pg.evaluate(async([mt,up])=>{let t=0,slow=0,cam=0,dock=0,lo=99,hi=0,sum=0,cnt=0;const s0=[B.x,B.z];let run=0;
    while(t<150){const tb=INSIDE.q[0]>=0&&INSIDE.k>0?INSIDE.q[0]:(up?1.12:IN.tb||0);IN.tb=tb;if(up?tb<=mt:tb>=mt)break;
     const ta=up?Math.max(0,tb-.035):Math.min(1.14,tb+.035);IN.wp=IN.P(ta,IN.line(ta));
     const x=B.x,z=B.z;TEST.step(.25,{dt:1/30});t+=.25;run+=Math.hypot(B.x-x,B.z-z);lo=Math.min(lo,B.speed);hi=Math.max(hi,B.speed);sum+=B.speed;cnt++;if(Math.hypot(B.x-x,B.z-z)<.1)slow+=.25;
     for(let q=0;q<3&&(SPG.on||CUT.on);q++){if(CUT.on)cutNext();else spgNext()}
     if(INSIDE.k>.5){const gc=groundH(camera.position.x,camera.position.z);if(gc>7.5||camera.position.y<gc+.4)cam+=.25;findLanding();if(landing)dock++}
     if((t*4|0)%20===0)await new Promise(r=>setTimeout(r,1))}
    return {t,slow,cam,dock,lo,hi,sum,cnt,run,got:t<150,ws:+WIND.ws.toFixed(2),at:[INSIDE.q[0].toFixed(3),INSIDE.q[1].toFixed(1),B.speed.toFixed(1),INSIDE.k.toFixed(2)]}},[mt,n==='up']);
   t0+=res.t;slowAll+=res.slow;camAll+=res.cam;dockAll+=res.dock;lo=Math.min(lo,res.lo);hi=Math.max(hi,res.hi);sum+=res.sum;cnt+=res.cnt;net.push(mn+' '+res.t.toFixed(0)+'s');
   if(!res.got){got=false;net.push('STOPPED at t '+res.at.join(', u ')+' wind '+res.ws);break}
   if(wd===first&&mn!=='end')await shot(mn)}
  line+=`\n   ${n}: ${t0.toFixed(0)} s, through the water ${lo.toFixed(1)} to ${hi.toFixed(1)} m/s (mean ${(sum/Math.max(1,cnt)).toFixed(1)})`+(slowAll>3?`, STILL ${slowAll} s`:'')+(camAll?`, CAMERA OVER ROCK ${camAll} s`:'')+(dockAll?', DOCK SHOWN':'')+(got?'':', NOT REACHED')+`\n      ${net.join(', ')}`;
  if(!got||camAll>2||dockAll)bad++;if(!got)break}
 const end=await pg.evaluate(()=>({bumps:IN.bumps,at:IN.at.splice(0),said:IN.said.splice(0),er:TEST.errors.splice(0).slice(0,3)}));
 console.log(line+`\n   ${end.bumps} bumps`+(end.at.length?' (at t '+end.at.join(', ')+')':'')+(end.said.length?'\n   said: '+end.said.join(' | '):'')+(end.er.length?'\n   ERRORS '+end.er.join(' | '):''));if(end.er.length)bad++}
console.log(bad?'FAILED: '+bad:'ok');await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
