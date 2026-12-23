const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=process.argv[2],out=process.argv[3],only=(process.argv[4]||'').split(',').filter(Boolean);
fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const S={ // name:[tod, place(sea/island), storm, cam yaw, pitch]
 noon:{tod:.45,isl:1,yaw:.5},open:{tod:.40,open:1,yaw:.3},near:{tod:.40,open:1,yaw:2.6},gold:{tod:.715,isl:1,yaw:'sun'},night:{tod:.97,isl:1,yaw:'sun'},storm:{tod:.5,open:1,storm:1,yaw:.4},witch:{sea:'witch',tod:.5,yaw:.5},ember:{sea:'ember',tod:.5,yaw:.5},frost:{sea:'frost',tod:.45,yaw:.5},sleep:{sea:'sleep',tod:.5,yaw:'sun'}};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const [n,s] of Object.entries(S)){ if(only.length&&!only.includes(n))continue;
  const pg=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:1.25,isMobile:true,hasTouch:true});
  const logs=[];pg.on('console',m=>{if(['error','warning'].includes(m.type()))logs.push(m.text().slice(0,700))});pg.on('pageerror',e=>logs.push('PE '+e.message));
  await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
  const t0=Date.now();
  await pg.goto('http://localhost:'+srv.address().port+'/?test&seed=5');
  await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(500);
  const info=await pg.evaluate(async s=>{
   const wait=()=>new Promise(r=>setTimeout(r,0));
   TEST.step(.1);menuAct('play');TEST.step(.1);
   let c=null;
   if(s.isl){const e=ISL.filter(e=>e.o.main&&e.o.reg==='king')[0]||ISL[0];TEST.teleport(e.o.name,{a:.7,d:70});}
   else if(s.open){const e=ISL.filter(e=>e.o.main&&e.o.reg==='king')[0];let best=null;for(let a=0;a<6.28;a+=.4)for(const r of [700,1000,1300]){const x=e.o.x+Math.sin(a)*r,z=e.o.z+Math.cos(a)*r;const d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)==='king'&&(!best||d>best[0]))best=[d,x,z];}B.x=best[1];B.z=best[2];}
   else {const e=ISL.filter(e=>seaAt(e.o.x,e.o.z)===s.sea).sort((a,b)=>b.o.r-a.o.r)[0];TEST.teleport(e.o.name,{a:.7,d:90});}
   gateUpdate=function(){}; // no gate walls pushing back
   B.h+=1.2;B.anchor=false;
   D.wx.dayLen=D.wx.dayLen||600;WX.tod=s.tod;
   for(let i=0;i<14;i++){WX.tod=s.tod;if(s.storm){WX.stS=1;WX.loc.storm=1;}TEST.noRender=true;TEST.step(.8,{dt:1/20});await wait();}
   moodInit=false; for(const id of SEACH_IDS)SEACH.k[id]=SEACH.w[id];
   let yaw=s.yaw; if(yaw==='sun'){const u=KU.uSun.value;yaw=Math.atan2(-u.x,-u.z)-B.h+.25;}
   if(!s.storm&&!s.wet){const _w=weatherUpdate;weatherUpdate=function(){_w.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uCover.value=0;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0;}}
   SQ.on=false;SQ.cd=9e9;SQ.k=0;__cam(yaw,s.p||.05);WX.tod=s.tod;if(s.storm){const _w=weatherUpdate;weatherUpdate=function(){_w.apply(this,arguments);WX.stS=1;WX.loc.storm=1;WX.loc.rain=.5;}}
   for(let i=0;i<3;i++){moodInit=false;WX.tod=s.tod;TEST.step(.5,{dt:1/20});}
   document.querySelectorAll('#obCard,#evCard,#pnl,#line,#hint,#menu').forEach(e=>e.style.display='none');
   TEST.step(.034); 
   const g=__R.info.render; return {errs:TEST.errors.slice(0,5),sea:seaAt(B.x,B.z),calls:g.calls,tris:g.triangles,sp:B.speed.toFixed(1),fog:MC.fogDist|0,sun:KU.uSunA.value.toFixed(2),FL:FL,L:JSON.stringify(WX.loc),FC:MC.skyHor.getHexString()+MC.skyTop.getHexString(),hor:KU.uHor.value.getHexString(),top:KU.uTop.value.getHexString(),st:KU.uStorm.value,cover:KU.uCover.value.toFixed(2)};
  },s).catch(e=>({fail:e.message}));
  const W=process.argv[5].split(',');fs.mkdirSync('out/cuts',{recursive:true});
  await pg.evaluate(()=>{SET.quality='high';__R.setPixelRatio(.8);resize()});
  const C={
   ember:`async()=>{devToIsland(MAIN.ember);LOG.open=5;const A=emberArch();B.x=A.x+Math.sin(A.g?A.g.rotation.y:0)*30;B.z=A.z+Math.cos(A.g?A.g.rotation.y:0)*30;EMB.A=A;TEST.step(1);emberReveal()}`,
   ice:`async()=>{const W=frozenShip();devTo(W.x+30,W.z+10);LOG.open=7;WX.tod=.42;TEST.step(1);END.g.clear();iceFree()}`,
   eye:`async()=>{LOG.open=7;const m=MZ();devTo(m.x+500,m.z);LOG.story.wren=1;wrenBoard();TEST.step(.5);chaseBegin();B.x=m.x+m.r*.9;B.z=m.z;maelBegin();B.x=END.pipAt.x+Math.sin(1)*20;B.z=END.pipAt.z+Math.cos(1)*20;for(let i=0;i<6;i++){B.speed=0;B.x=END.pipAt.x+20;B.z=END.pipAt.z;TEST.step(1)}B.x=END.pipAt.x+13;TEST.step(.1)}`,
   dive:`async()=>{finalDive()}`,
   wind:`async()=>{CUT.on&&cutEnd();windBegin();TEST.step(.1)}`,
   cred:`async()=>{while(CUT.on)cutNext();const q=ISL.find(i=>i.o.name==='Zoutmond');const w=gdWater(q.o.x,q.o.z,q.o.r+180,q.o.r+225,-5,90);B.x=w.x;B.z=w.z;B.h=Math.atan2(-(q.o.x-B.x),-(q.o.z-B.z));END.cred=1;TEST.step(1);WX.tod=.29;credits()}`,
   gal:`async()=>{devToIsland(MAIN.murk);LOG.open=4;const q=ISL.find(i=>i.o.name===MAIN.murk);const w=gdWater(q.o.x,q.o.z,q.o.r+300,q.o.r+500,-8,90);B.x=w.x;B.z=w.z;TEST.step(1);galStart()}`,
   ground:`async()=>{while(CUT.on)cutNext();TEST.step(.5);GAL.aground=.01;TEST.step(2.8)}`,
   witch:`async()=>{devToIsland(MAIN.witch);const q=ISL.find(i=>i.o.name===MAIN.witch);const w=gdWater(q.o.x,q.o.z,q.o.r+200,q.o.r+400,-6,90);B.x=w.x;B.z=w.z;WX.tod=.9;TEST.step(1);witchStart();for(let i=0;i<20&&!CUT.on;i++){TEST.step(.3);await new Promise(r=>setTimeout(r,300))}}`,
   vane:`async()=>{devToIsland('Zoutmond');B.x+=700;LOG.story.xc=LOG.story.xc||{};xcVane({sea:'witch'})}`,
   wake:`async()=>{xcWake()}`,
   book:`async()=>{const q=ISL.find(i=>i.o.name==='Zoutmond');TEST.teleport('Zoutmond',{a:.7,d:120});LOG.open=2;LOG.story.bookCut=0;LOG.cross=null;WX.tod=.7;TEST.step(1)}`,
   reg:`async()=>{while(CUT.on)cutNext();devToIsland('Zoutmond');WX.tod=.45;regOffer();for(let i=0;i<20&&!CUT.on;i++){TEST.step(.1);await new Promise(r=>setTimeout(r,200))}}`,
   dream:`async()=>{CUT.on&&cutEnd();LOG.open=6;devToIsland(MAIN.sleep);const w=gdWater(B.x,B.z,200,500,-6,90);B.x=w.x;B.z=w.z;WX.tod=.93;TEST.step(.5);dreamStart();await new Promise(r=>setTimeout(r,2500));TEST.step(1);const P=DRM.pts[3];DRM.i=3;DRM.wren=wrenMesh(false);DRM.g.add(DRM.wren);DRM.wren.position.set(P.x,seaY(P.x,P.z)-.3,P.z);B.x=P.x+20;B.z=P.z;TEST.step(.1);if(!CUT.on)dreamWin()}`};
  for(const w of W){
   const r=await pg.evaluate(async f=>{try{TEST.noRender=true;await eval(f)();return CUT.on?CUT.shots.length:'NO CUT '+TEST.errors.slice(0,2)}catch(e){return 'ERR '+e.stack.slice(0,500)}},C[w]);console.log(w,r);
   if(typeof r!=='number')continue;const ims=[];
   for(let n=0;n<r;n++){const d=await pg.evaluate(async n=>{const frac=+(window.FR||.62);for(let g=0;g<400;g++){if(!CUT.on||CUT.i>n)return 'gone '+CUT.i;if(CUT.i===n&&CUT.t>=CUT.shots[n].T*frac)break;TEST.step(.2,{dt:1/20});if(g%10===0)await new Promise(r=>setTimeout(r,0))}
      sea.position.x=B.x;captainLight();__R.render(scene,camera);const u=document.getElementById('gl').toDataURL('image/jpeg',.85);while(CUT.on&&CUT.i===n)cutNext();return u},n);
     if(d.startsWith('gone')){console.log(n,d);continue}const f='out/cuts/'+w+n+'.jpg';fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));ims.push(f)}
   console.log(' errs',await pg.evaluate(()=>JSON.stringify(TEST.errors.splice(0,5))));
  }
  console.log('ERRS',await pg.evaluate(()=>JSON.stringify(TEST.errors.slice(0,5))+' live '+CAST.live.length));
  if(n==='noon')await pg.screenshot({path:path.join(out,'ui.png')}).catch(()=>{});
  console.log(n,((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(info),logs.filter(l=>!/ERR_FAILED|404/.test(l)).slice(0,4).join('\n').slice(0,1500));
  await pg.close();
 }
 await b.close();srv.close();
})();
