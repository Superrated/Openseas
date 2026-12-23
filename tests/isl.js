const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=process.argv[2],out=process.argv[3],only=(process.argv[4]||'').split(',').filter(Boolean);
fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const S={king:{sea:'king',tod:.42,yaw:'isl'},witch:{sea:'witch',tod:.42,yaw:'isl'},drown:{sea:'drown',tod:.42,yaw:'isl'},murk:{sea:'murk',tod:.42,yaw:'isl'},ember:{sea:'ember',tod:.42,yaw:'isl'},sleep:{sea:'sleep',tod:.42,yaw:'isl'},frost:{sea:'frost',tod:.42,yaw:'isl'}};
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
   else {const e=ISL.filter(e=>seaAt(e.o.x,e.o.z)===s.sea).sort((a,b)=>(b.o.main?1e4:0)+b.o.r-(a.o.main?1e4:0)-a.o.r)[0];TEST.teleport(e.o.name,{a:.7,d:34});window.E1=e;for(let k=0;k<500&&!(e.lab&&!e.lab.fail);k++){TEST.noRender=true;TEST.step(.1);await wait()}TEST.teleport(e.o.name,{a:.7,d:34});}
   gateUpdate=function(){}; // no gate walls pushing back
   B.anchor=true;B.h=Math.atan2(-(E1.o.x-B.x),-(E1.o.z-B.z))+.5;
   D.wx.dayLen=D.wx.dayLen||600;WX.tod=s.tod;
   for(let i=0;i<14;i++){WX.tod=s.tod;if(s.storm){WX.stS=1;WX.loc.storm=1;}TEST.noRender=true;TEST.step(.8,{dt:1/20});await wait();}
   moodInit=false; for(const id of SEACH_IDS)SEACH.k[id]=SEACH.w[id];
   let yaw=-.5;TEST.teleport&&0; if(yaw==='sun'){const u=KU.uSun.value;yaw=Math.atan2(-u.x,-u.z)-B.h+.25;}
   if(!s.storm&&!s.wet){const _w=weatherUpdate;weatherUpdate=function(){_w.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uCover.value=0;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0;}}
   SQ.on=false;SQ.cd=9e9;SQ.k=0;__cam(yaw,s.p||.05);WX.tod=s.tod;if(s.storm){const _w=weatherUpdate;weatherUpdate=function(){_w.apply(this,arguments);WX.stS=1;WX.loc.storm=1;WX.loc.rain=.5;}}
   for(let i=0;i<3;i++){moodInit=false;WX.tod=s.tod;TEST.step(.5,{dt:1/20});}
   document.querySelectorAll('#obCard,#evCard,#pnl,#line,#hint,#menu').forEach(e=>e.style.display='none');
   TEST.step(.034); 
   const g=__R.info.render; return {errs:TEST.errors.slice(0,5),sea:seaAt(B.x,B.z),calls:g.calls,tris:g.triangles,sp:B.speed.toFixed(1),fog:MC.fogDist|0,sun:KU.uSunA.value.toFixed(2),FL:FL,L:JSON.stringify(WX.loc),FC:MC.skyHor.getHexString()+MC.skyTop.getHexString(),hor:KU.uHor.value.getHexString(),top:KU.uTop.value.getHexString(),st:KU.uStorm.value,cover:KU.uCover.value.toFixed(2)};
  },s).catch(e=>({fail:e.message}));
  // draw once and grab in the same tick
  const d=await pg.evaluate(()=>{ SET.quality='high';__R.setPixelRatio(2.4);resize();captainLight();__R.render(scene,camera); return document.getElementById('gl').toDataURL('image/jpeg',.9)}).catch(e=>null);
  if(d)fs.writeFileSync(path.join(out,n+'.jpg'),Buffer.from(d.split(',')[1],'base64'));
  if(n==='noon')await pg.screenshot({path:path.join(out,'ui.png')}).catch(()=>{});
  console.log(n,((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(info),logs.filter(l=>!/ERR_FAILED|404/.test(l)).slice(0,4).join('\n').slice(0,1500));
  await pg.close();
 }
 await b.close();srv.close();
})();
