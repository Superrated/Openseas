// sails all the way round an island of another shape, close to the shore and into every bay and out again, with the wind from four sides.
// Counts bumps, land under her, the camera inside the land, Dock shown with no jetty near, being stuck.  node shapes-robot.js "<name;name>" [metres off 14] [winds]   (out/robot, after prep.sh)
(async()=>{const [names,off='14',winds='0,90,180,270']=process.argv.slice(2);const k=await require('./kit.js')('out/robot',{seed:5,dpr:1});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);let bad=0;
for(const name of names.split(';')){const inf=await pg.evaluate(async([name,off])=>{await shapesLoad();shapesAdd();LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;ENC.cool=SEV.cd=1e9;encStart=function(){};
 const e=TEST.teleport(name,{a:0,d:60});for(let i=0;i<900&&!(e.lab&&e.lab.root&&!e.lab.lodFar);i++){while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();TEST.teleport(name,{a:0,d:60});TEST.step(.3,{dt:.1});await new Promise(r=>setTimeout(r,3))}
 const F=e.lab.form,n=F.coast.length;window.RB={e,F,P:[],bumps:[],wp:null};
 for(let i=0;i<n;i+=5){const p=F.coast[i],q=F.coast[(i+4)%n],r=F.coast[(i-4+n)%n],l=Math.hypot(q[0]-r[0],q[1]-r[1]);let o=null;const J=e.lms.find(q=>q.id==='jetty'),nj=J&&Math.hypot(p[0]-J.x,p[1]-J.z)<62,o0=nj?44:+off;for(let d=o0;d>=o0*.72;d-=1){const x=p[0]+(q[1]-r[1])/l*d,z=p[1]-(q[0]-r[0])/l*d;if(F.d(x,z)<-d*.93&&[0,1,2,3,4,5,6,7].every(k=>groundH(e.o.x+x+Math.cos(k*.785)*7,e.o.z+z+Math.sin(k*.785)*7)<-1)){o=[x,z];break}}if(o)RB.P.push(o)}
 if(!RB.once){RB.once=1;if(!window._rb){window._rb=1;const _b=bump;bump=function(){if(B.hitCd<0&&B.speed>1.2)RB.bumps.push([(B.x-RB.e.o.x)|0,(B.z-RB.e.o.z)|0].join());return _b.apply(this,arguments)};
  const _x=inX;inX=function(){const G=RB.wp;if(!G)return _x();let w=Math.atan2(-(G[0]-B.x),-(G[1]-B.z));
   // (too close to the wind: zigzag, on the side with the most water)
   const up=wrapA(WIND.wf),a=wrapA(w-up);if(Math.abs(a)<.72){const room=s=>{let d=4;while(d<60&&[0,-3,3].every(u=>{const h=up+s*.78,x=B.x-Math.sin(h)*d+Math.cos(h)*u,z=B.z-Math.cos(h)*d-Math.sin(h)*u;return groundH(x,z)<-.9}))d+=2;return d};
    RB.tk=RB.tk||1;if(room(RB.tk)<16&&(RB.tt||0)<=0&&room(-RB.tk)>room(RB.tk)){RB.tk*=-1;RB.tt=20}w=up+RB.tk*.78}RB.tt=(RB.tt||0)-.3;
   const er=wrapA(w-B.h);return Math.abs(er)<.03?0:clamp(-er*2.2,-1,1)}}}
 return{n:RB.P.length,len:F.len|0}},[name,+off]);
 for(const wd of winds.split(',')){const r=await pg.evaluate(async wd=>{const R=RB,e=R.e,P=R.P;D.sail.windDir=+wd;D.sail.windWander=0;WX.tod=.46;R.bumps.length=0;R.tk=1;R.tt=0;B.x=e.o.x+P[0][0];B.z=e.o.z+P[0][1];B.h=Math.atan2(-(P[1][0]-P[0][0]),-(P[1][1]-P[0][1]));B.speed=2;B.anchor=false;
  let i=1,t=0,skip=[],land=0,cam_=0,cm=[],dock=0,dk=[],leg=0,far=0;const J=e.lms.find(q=>q.id==='jetty');
  while(i<P.length&&t<2400){R.wp=[e.o.x+P[i][0],e.o.z+P[i][1]];TEST.step(.25,{dt:1/30});t+=.25;leg+=.25;for(let q=0;q<4&&(SPG.on||CUT.on);q++)CUT.on?cutNext():spgNext();if(HBR.e||DOCK.on){DOCK.on=false;HBR.e=null}if(RACE.state!=='none')RACE.state='none';
   if(Math.hypot(R.wp[0]-B.x,R.wp[1]-B.z)<7){i++;leg=0}else if(leg>70){skip.push(P[i].map(v=>v|0).join());B.x=R.wp[0];B.z=R.wp[1];i++;leg=0}
   if(groundH(B.x,B.z)>.3)land++;const c=camera.position,g=groundH(c.x,c.z);if(g>-50&&c.y<g+.25){cam_++;if(cm.length<5)cm.push([(c.x-e.o.x)|0,(c.z-e.o.z)|0,g.toFixed(1),c.y.toFixed(1)].join())}
   if(landing&&(!J||Math.hypot(e.o.x+J.x-B.x,e.o.z+J.z-B.z)>100)){dock++}
   if((t*4|0)%40===0)await new Promise(r=>setTimeout(r,0))}
  R.wp=null;return{t,i,of:P.length,skip,land,cam:cam_,cm,dock,bumps:R.bumps.slice()}},wd);
  const b=r.land||r.cam||r.dock||r.bumps.length||r.i<r.of||r.skip.length;if(b)bad++;
  console.log(name,'coast',inf.len,'m, wind',wd,': '+r.t.toFixed(0)+' s,',r.i+'/'+r.of,'points,',r.bumps.length,'bumps',r.bumps.slice(0,6).join(' '),', stuck',r.skip.length,r.skip.slice(0,4).join(' '),', on land',r.land,', camera in land',r.cam,r.cm.join(' '),', Dock',r.dock)}}
await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
