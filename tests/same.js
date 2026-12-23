// node same.js <old build> <new build> : the same scenes in both, into out/same
// the same scenes in the old and the new build, side by side
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});fs.mkdirSync('out/same',{recursive:true});
for(const [tag,root] of [['old',process.argv[2]],['new',process.argv[3]]]){const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(d)})}).listen(0);
 const pg=await b.newPage({viewport:{width:384,height:684},isMobile:true,hasTouch:true});const er=[];pg.on('pageerror',e=>er.push(e.message));pg.on('console',m=>m.type()=='error'&&er.push(m.text().slice(0,300)));
 await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await pg.addInitScript(()=>{let s=7;Math.random=()=>((s=(s*16807)%2147483647)/2147483647)});
 await pg.goto('http://localhost:'+srv.address().port+'/?test&seed=5');await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(400);
 await pg.evaluate(()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;TEST.step(.5);if(CRS.on)courseEnd(false)});
 for(const [n,f] of [['noon','WX.tod=.42'],['gold','WX.tod=.74'],['night','WX.tod=.98'],['storm','WX.tod=.45;spawnCell("storm",B.x,B.z,1.6)']]){await pg.evaluate(f=>{TEST.noRender=true;const q=ISL.find(i=>i.o.name==='Zoutmond').o;B.x=q.x+q.r+230;B.z=q.z+60;B.h=1.2;B.anchor=true;eval(f);TEST.step(f.includes('storm')?14:4,{dt:1/20});TEST.noRender=false;TEST.step(.05)},f);await pg.waitForTimeout(250);
  fs.writeFileSync(`out/same/${n}_${tag}.png`,Buffer.from((await pg.evaluate(()=>{__R.render(scene,camera);return $('gl').toDataURL()})).split(',')[1],'base64'))}
 console.log(tag,er.filter(e=>!/ERR_FAILED|Failed to load/.test(e)).slice(0,3));await pg.close();srv.close()}await b.close()})();
