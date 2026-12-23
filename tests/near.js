// near an island: what the picture costs, looking at it and away from it; picture saved
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [tag,root] of [['old',process.argv[2]],['new',process.argv[3]]]){const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
 const pg=await b.newPage({viewport:{width:384,height:684},isMobile:true,hasTouch:true});const er=[];pg.on('pageerror',e=>er.push(e.message));pg.on('console',m=>m.type()=='error'&&er.push(m.text().slice(0,300)));
 await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:'node_modules/three/build/three.module.js',contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await pg.addInitScript(()=>{let s=7;Math.random=()=>((s=(s*16807)%2147483647)/2147483647)});
 await pg.goto('http://localhost:'+srv.address().port+'/?test&seed=5');await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(400);
 await pg.evaluate(()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;TEST.step(.5);if(CRS.on)courseEnd(false);WX.tod=.42;TEST.step(6,{dt:1/15})});
 for(const [n,d,t,isl] of [['harbour',null,0],['s60at',60,1],['s60away',60,0],['s200at',200,1],['s200away',200,0]]){const r=await pg.evaluate(async([n,d,t])=>{TEST.noRender=true;const q=ISL.find(i=>i.o.name==='Zoutmond').o;if(d!==null){const L=Math.hypot(B.x-q.x,B.z-q.z);const ux=window.U0||(U0=[(B.x-q.x)/L,(B.z-q.z)/L]);B.x=q.x+ux[0]*(q.r+d);B.z=q.z+ux[1]*(q.r+d);B.h=Math.atan2(ux[0],ux[1])+(t?0:Math.PI);B.anchor=true}TEST.step(3,{dt:1/15});TEST.noRender=false;TEST.step(.05);
   const gl=__R.getContext(),px=new Uint8Array(4),T=[];for(let i=0;i<6;i++){const a=performance.now();__R.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);T.push(performance.now()-a)}const I=__R.info.render;return [T.sort((a,b)=>a-b)[2].toFixed(0)+' ms',I.calls+' calls',I.triangles+' tris',(__R.render(scene,camera),$('gl').toDataURL())]},[n,d,t]);
  fs.mkdirSync('/tmp/near',{recursive:true});fs.writeFileSync(`/tmp/near/${n}_${tag}.png`,Buffer.from(r.pop().split(',')[1],'base64'));console.log(tag,n,r.join(' '))}
 console.log(tag,er.filter(e=>!/ERR_FAILED|Failed to load/.test(e)).slice(0,3));await pg.close();srv.close()}await b.close()})();
