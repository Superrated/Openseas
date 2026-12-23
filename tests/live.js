const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=process.argv[2],out=process.argv[3],only=(process.argv[4]||'').split(',').filter(Boolean);
fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const S={ // name:[tod, place(sea/island), storm, cam yaw, pitch]
 noon:{tod:.45,isl:1,yaw:.5},open:{tod:.40,open:1,yaw:.3},gold:{tod:.715,isl:1,yaw:'sun'},night:{tod:.97,isl:1,yaw:'sun'},storm:{tod:.5,open:1,storm:1,yaw:.4},witch:{sea:'witch',tod:.5,yaw:.5},ember:{sea:'ember',tod:.5,yaw:.5},frost:{sea:'frost',tod:.45,yaw:.5},sleep:{sea:'sleep',tod:.5,yaw:'sun'}};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const [n,s] of Object.entries(S)){ if(only.length&&!only.includes(n))continue;
  const pg=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:1.25,isMobile:true,hasTouch:true});
  const logs=[];pg.on('console',m=>{if(['error','warning'].includes(m.type()))logs.push(m.text().slice(0,700))});pg.on('pageerror',e=>logs.push('PE '+e.message));
  await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
  const t0=Date.now();
await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForTimeout(22000);await pg.screenshot({path:'l1.png'});await pg.evaluate(()=>menuAct('play'));await pg.waitForTimeout(14000);await pg.screenshot({path:'l2.png'});await pg.evaluate(()=>{document.getElementById('bShore').onclick()});await pg.waitForTimeout(16000);await pg.screenshot({path:'l3.png'});console.log(await pg.evaluate(()=>JSON.stringify([HMF.m&&HMF.m.position.toArray(),!!HMF.map,B.x,B.z])));await pg.evaluate(()=>{HBR.e&&castOff()});await pg.waitForTimeout(2500);await pg.screenshot({path:'l4.png'});console.log(logs.filter(l=>!/ERR_FAILED|404|toNonIndexed|ReadPixels/.test(l)).join('\n').slice(0,900));
  await pg.close();
 }
 await b.close();srv.close();
})();
