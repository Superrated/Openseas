// a large island in parts (islands/island-parts.js): pictures.  node big.js <game> <out dir> <island> "view view ..."   (from tests/, after prep.sh)
//   top[@part name with _]      straight down: the whole, or one part       air@bearing[_height]  from the air, all of it
//   sea@x_z_heading[_look]      from the boat, metres from the middle of the island; heading/look in radians (0 = north, 1.57 = west)
//   at@x_z[_d][_look]           from the boat, off the shore nearest to x,z: d metres out (30), sailing along with the land to starboard; look 0 ahead .. 1 at the land
// FAR=1: only the far models.  HUD=1: with the buttons
(async()=>{const fs=require('fs');const [root,out,name,views]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(1);await pg.evaluate(()=>menuAct('play'));await k.go(1);
await pg.evaluate(name=>{if(typeof BIG!=='undefined'&&BIG[name])bigAdd(name);LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;ENC.cool=SEV.cd=1e9;encStart=function(){};gateUpdate=function(){};window.STOD=.42;
 window.BB=typeof BIG_AT!=='undefined'&&BIG_AT[name];const E=ISL.filter(e=>BB?e.o.big===name:e.o.name===name);window.BE_=E;window.B0=BB?BB.S:E[0].o;
 const _w=weatherUpdate;weatherUpdate=function(){_w.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uCover.value=.15;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0};D.sail.windWander=0;D.sail.windDir=40;
 window.hold=()=>{ENC.cool=SEV.cd=1e9;while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();WX.tod=STOD};
 window.settle=async(p,h,n)=>{const w=()=>new Promise(r=>setTimeout(r,2));for(let i=0;i<n;i++){hold();[B.x,B.z]=p;B.h=h;B.speed=2.5;TEST.step(.2,{dt:.05});await w();const busy=LABQ.job||UPQ.q.length||ISL.some(e=>!e.lab&&Math.hypot(e.o.x-B.x,e.o.z-B.z)-e.o.r<(e.o.big?300:300));if(i>24&&!busy)break}[B.x,B.z]=p;B.h=h}},name);
for(const vw of views.split(' ')){const [v,at='']=vw.split('@');
 const r=await pg.evaluate(async([v,at,far,process_Z])=>{const q=at.split('_').map(Number);let p,h,look=0;
  if(v==='sea'){p=[B0.x+q[0],B0.z+q[1]];h=q[2]||0;look=q[3]||0}
  else if(v==='at'){let c;if(BB){const [,a]=shapeNear(BB.C.O,BB.C.NR)(q[0],q[1]),n=BB.C.O.length,i=Math.round(a/6.283185*n)%n;c=[...BB.C.O[i],...BB.C.NR[i]]}else{const a=Math.atan2(q[1],q[0]);let d=170;while(d>5&&BE_[0].f(Math.cos(a)*d,Math.sin(a)*d)<.4)d--;c=[Math.cos(a)*d,Math.sin(a)*d,Math.cos(a),Math.sin(a)]}
   const d=q[2]||30;p=[B0.x+c[0]+c[2]*d,B0.z+c[1]+c[3]*d];h=Math.atan2(-c[3],c[2]);const L=q[3]===undefined?.6:q[3];look=wrapA(Math.atan2(c[2],c[3])-h)*L}
  else{let e=BE_[0];p=[B0.x,B0.z+(BB?420:200)];h=0;if(v==='top'&&at){e=BE_.find(e=>e.o.name.replace(/ /g,'_')===at);p=[e.o.x,e.o.z+e.o.r*.9]}window.TE=at&&v==='top'?e:null}
  cam.yo=look;cam.idle=-99;await settle(p,h,v==='air'||(v==='top'&&!at)?40:1500);
  if(v==='top'||v==='air'){if(!window.DRY){window.DRY=1;for(const m of [LAND.near(false),LAND.near(true),LAND.far()]){m.fragmentShader=m.fragmentShader.replace(/min\(fd,700\.0\)/g,'0.0');m.needsUpdate=true}}/* (from so high the surf, which grows with distance, would lie over the low land) */const c=new THREE.PerspectiveCamera(38,412/860,1,6000),R0=window._crr=renderer.render,X=BB?Math.max(...BB.C.O.map(p=>Math.hypot(...p))):B0.r*.8;renderer.render=function(s,cc){if(cc!==camera)return R0.call(renderer,s,cc);const f=s.fog,f0=[f.near,f.far];f.near=1e5;f.far=2e5;
    if(v==='top'){const e=TE,CX=BB?(BB.C.x0+BB.C.x1)/2:0,CZ=BB?(BB.C.z0+BB.C.z1)/2:0,x=e?e.o.x:B0.x+CX,z=e?e.o.z:B0.z+CZ,H=e?e.o.r*3.3:X*3.05*(+process_Z||1);c.up.set(e?0:1,0,e?-1:0);c.position.set(x-(e?0:H*.12),H,z+(e?H*.12:0));c.lookAt(x,0,z)}
    else{const a=q[0]||0,H=q[1]||150,D=X*2.35;c.position.set(B0.x+Math.sin(a)*D,H,B0.z+Math.cos(a)*D);c.fov=30;c.updateProjectionMatrix();c.lookAt(B0.x,0,B0.z)}c.updateMatrixWorld();
    for(const e of BE_)for(const ch of e.g.children)ch.visible=e.lab&&e.lab.root&&!far&&v==='top'&&TE===e?ch===e.lab.root:e.lab&&!e.lab.lodFar?ch===e.lab.root:true;const r=R0.call(renderer,s,c);f.near=f0[0];f.far=f0[1];return r}}
  return[groundH(B.x,B.z)|0,BE_.map(e=>e.lab?(e.lab.lodFar?'f':'N'):'-').join('')]},[v,at,!!process.env.FAR,process.env.ZOOM]);
 await pg.evaluate(([v,hud])=>{TEST.noRender=false;const x=B.x,z=B.z,h=B.h,y=cam.yo;WX.tod=STOD;TEST.step(.034);B.x=x;B.z=z;B.h=h;cam.yo=y;document.querySelectorAll('#line,#place,#hint').forEach(q=>q.style.opacity=0);if(!hud){const c=$('gl');window._hid=[...document.body.querySelectorAll('*')].filter(q=>q!==c&&!q.contains(c)&&!c.contains(q)&&q.style);_hid.forEach(q=>{q._v=q.style.visibility;q.style.visibility='hidden'});if(!$('noui')){const t=document.createElement('style');t.id='noui';t.textContent='body *:not(#gl):not(:has(#gl)){visibility:hidden!important}';document.head.append(t)}}},[v,process.env.HUD]);
 await pg.waitForTimeout(150);await pg.evaluate(()=>TEST.step(.02));const f=`${out}/${name}_${vw.replace(/[@.]/g,'').replace(/[^\w-]/g,'')}.jpg`;await pg.screenshot({path:f,type:'jpeg',quality:88,timeout:150000});
 await pg.evaluate(()=>{if(window._crr){renderer.render=_crr;_crr=null}TEST.noRender=true;if(window._hid){_hid.forEach(q=>q.style.visibility=q._v||'');_hid=null}});console.log(f,JSON.stringify(r))}
await k.end();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
