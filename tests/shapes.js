// islands of another shape (islands/island-shape.js, shapes-tryout.js), and ordinary ones the same way: phone pictures.
//   node shapes.js <game> <out dir> "<name;name>" [top,far,near,side,bay,low,chart]     (from tests/, after prep.sh)
//   a view may carry a bearing: side@2.1   (radians round the coast, as the generator counts; for an ordinary island plain bearing)
(async()=>{const fs=require('fs');const [root,out,names,views='top,far,near,side',tod='.42']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(1);await pg.evaluate(()=>menuAct('play'));await k.go(1);
for(const name of names.split(';')){
 const inf=await pg.evaluate(async([name,tod])=>{if(typeof shapesLoad==='function'){await shapesLoad();shapesAdd()}LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;ENC.cool=SEV.cd=1e9;encStart=function(){};sevStart=function(){};
  const e=TEST.teleport(name,{a:.7,d:60});window.SI=e;for(let i=0;i<900&&!(e.lab&&e.lab.root&&!e.lab.lodFar&&e.lab.up===0);i++){while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();if(LABQ.job&&LABQ.job.e!==e&&!e.lab)LABQ.job=null;TEST.step(.3,{dt:.1});B.speed=0;TEST.teleport(name,{a:.7,d:60});await new Promise(r=>setTimeout(r,4))}
  if(!window.SW){window.SW=1;gateUpdate=function(){};const _w=weatherUpdate;weatherUpdate=function(){_w.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uCover.value=.15;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0};D.sail.windWander=0;D.sail.windDir=40}
  window.STOD=+tod;const F=e.lab.form;
  // the coast: [x, z, bearing of the sea], of any island
  window.coast=a=>{if(F){const n=F.coast.length,u=Math.round(((a/6.28318)%1+1)%1*n)%n,p=F.coast[u],q=F.coast[(u+4)%n],r=F.coast[(u-4+n)%n],dx=q[0]-r[0],dz=q[1]-r[1],l=Math.hypot(dx,dz);return[p[0],p[1],dz/l,-dx/l]}
   let d=150;while(d>5&&e.f(Math.cos(a)*d,Math.sin(a)*d)<.4)d-=1;return[Math.cos(a)*d,Math.sin(a)*d,Math.cos(a),Math.sin(a)]};
  return{built:!!(e.lab&&e.lab.root),ext:F?F.ext:e.o.r*.75}},[name,tod]);
 for(const vw of views.split(',')){const [v,at]=vw.split('@');
  const r=await pg.evaluate(async([v,at,ext])=>{const e=SI,F=e.lab.form;const w=()=>new Promise(r=>setTimeout(r,2));
   const sea=(c,d)=>[e.o.x+c[0]+c[2]*d,e.o.z+c[1]+c[3]*d];
   let a=at===undefined||v==='pos'?.9:+at,p,h;chartOpen=false;const c=coast(a);
   if(v==='far'||v==='mid'||v==='swap'){const d=v==='far'?ext+300:v==='swap'?e.o.r+268:ext+110;p=[e.o.x+Math.cos(a)*d,e.o.z+Math.sin(a)*d];h=Math.atan2(-(e.o.x-p[0]),-(e.o.z-p[1]))+.12}
   else if(v==='near'){p=sea(c,42);h=Math.atan2(c[2],c[3])+.35}       // coming up to it
   else{p=sea(c,+(v==='low'?12:20));h=Math.atan2(-c[3],c[2])+.12}  // alongside, the land on one hand
   if(v==='alongb'){p=sea(c,20);h=Math.atan2(c[3],-c[2])-.12}
   if(v==='pos'){const q=at.split('_').map(Number);p=[e.o.x+q[0],e.o.z+q[1]];h=q[2];cam.yo=q[3]||0}   // pos@x_z_heading_look: anywhere, from the middle of the island
   B.x=p[0];B.z=p[1];B.h=h;B.speed=2.5;B.anchor=false;cam.yo=0;const look=/side|low|alongb/.test(v)?wrapA(Math.atan2(c[2],c[3])-h):0;if(v!=='pos')cam.yo=look*.5;cam.idle=-99;TEST.noRender=true;
   for(let i=0;i<26;i++){while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();WX.tod=STOD;B.x=p[0];B.z=p[1];B.h=h;B.speed=2.5;TEST.step(.2,{dt:.05});if(i%8==0)await w()}
   B.x=p[0];B.z=p[1];B.h=h;return[groundH(B.x,B.z)|0,camera.position.toArray().map(v=>v|0),groundH(camera.position.x,camera.position.z)|0,!!e.lab.lodFar]},[v,at,inf.ext]);
  if(v==='top'){ // from above: a picture of its own
   await pg.evaluate(ext=>{const e=SI,c=new THREE.PerspectiveCamera(38,412/860,1,4000);const _cr=window._crr=renderer.render;const H=ext*3.6;renderer.render=function(s,q){if(q===camera){const f=s.fog,f0=f&&[f.near,f.far,f.density];if(f){if(f.density!==undefined)f.density=0;else{f.near=1e5;f.far=2e5}}c.position.set(e.o.x,H*1.35,e.o.z+H*.75);c.lookAt(e.o.x,0,e.o.z);c.updateMatrixWorld();for(const m of e.g.children)m.visible=m===e.lab.root;e.lab.root.visible=true;for(const m of e.lab.cells||[])m.visible=true;if(e.lab.form){c.up.set(1,0,0);c.position.set(e.o.x-H*.4,H*1.35,e.o.z);c.lookAt(e.o.x,0,e.o.z);c.updateMatrixWorld()}const R=_cr.call(renderer,s,c);if(f){if(f0[2]!==undefined)f.density=f0[2];else{f.near=f0[0];f.far=f0[1]}}return R}return _cr.call(renderer,s,q)}},inf.ext)}
  if(v==='chart')await pg.evaluate(()=>{const o=SI.o;LOG.seen[o.name]=1;LOG.visited[o.name]=1;for(let x=-6;x<7;x++)for(let z=-6;z<7;z++)FOGS.add(Math.floor(o.x/FOGC+x)+','+Math.floor(o.z/FOGC+z));if(!chartOpen)chartToggle();cv.cx=o.x;cv.cz=o.z;cv.s=.62;drawChart()});
  await pg.evaluate(v0=>{TEST.noRender=false;WX.tod=STOD;const x=B.x,z=B.z,h=B.h;document.body.classList.toggle('nohud',v0==='top');TEST.step(.034);B.x=x;B.z=z;B.h=h;document.querySelectorAll('#line,#place,#hint').forEach(q=>q.style.opacity=0);if(v0==='top'){const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];window._hid=[...document.body.querySelectorAll('*')].filter(q=>q!==c&&!q.contains(c)&&!c.contains(q)&&q.style);_hid.forEach(q=>{q._v=q.style.visibility;q.style.visibility='hidden'})}},v);await pg.waitForTimeout(150);await pg.evaluate(()=>TEST.step(.02));
  const f=`${out}/${name.replace(/\W/g,'')}_${vw.replace(/\W/g,'')}.jpg`;await pg.screenshot({path:f,type:'jpeg',quality:88,timeout:150000});
  await pg.evaluate(()=>{if(window._crr){renderer.render=_crr;_crr=null}TEST.noRender=true;if(chartOpen)chartToggle();if(window._hid){_hid.forEach(q=>q.style.visibility=q._v||'');_hid=null}});
  console.log(f,JSON.stringify(r));}}
await k.end();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
