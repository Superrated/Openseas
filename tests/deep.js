const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');const root=process.argv[2]||'/tmp/g',where=process.argv[3]||'near';
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc']});const pg=await b.newPage({viewport:{width:384,height:684},isMobile:true,hasTouch:true});
 await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await pg.goto('http://localhost:'+srv.address().port+'/?test&seed=5');await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(400);
 const c=await pg.context().newCDPSession(pg);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:100});
 console.log(await pg.evaluate(async where=>{TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;TEST.step(.5);if(CRS.on)courseEnd(false);SET.quality='high';const q=ISL.find(i=>i.o.name==='Zoutmond').o;B.anchor=false;TEST.step(20,{dt:1/30});if(where==='near'){B.x=q.x+q.r+150;B.z=q.z}else{B.x=q.x+q.r+900;B.z=q.z}TEST.step(4,{dt:1/30});TEST.noRender=false;TEST.step(.2);
  const gl=__R.getContext(),N={};const pr=Object.getPrototypeOf(gl);for(const k of Object.getOwnPropertyNames(pr)){let d;try{d=gl[k]}catch(e){continue}if(typeof d==='function'){gl[k]=function(...a){N[k]=(N[k]||0)+1;return d.apply(gl,a)}}}
  captainLight();__R.render(scene,camera);const s=Object.values(N).reduce((a,b)=>a+b);const o='GL calls '+s+' '+JSON.stringify(Object.fromEntries(Object.entries(N).sort((a,b)=>b[1]-a[1]).slice(0,14)));
  for(const k of Object.keys(gl))if(typeof gl[k]==='function')delete gl[k];
  for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear'])gl[f]=()=>{};return o},where));
 await c.send('Profiler.start');const t=await pg.evaluate(()=>{const a=performance.now();TEST.step(15,{dt:1/60});return performance.now()-a});const p=(await c.send('Profiler.stop')).profile;
 const by={};p.nodes.forEach(n=>{by[n.id]=n;n.self=0});p.nodes.forEach(n=>(n.children||[]).forEach(k=>by[k].par=n));p.samples.forEach((s,i)=>by[s].self+=p.timeDeltas[i]);
 const nm=n=>(n.callFrame.functionName||'(anon)')+' '+n.callFrame.url.split('/').pop().slice(0,22)+':'+(n.callFrame.lineNumber+1);const F=900;
 console.log('ms/frame',(t/F).toFixed(3));const incl={},self={};for(const n of p.nodes){const seen=new Set();self[nm(n)]=(self[nm(n)]||0)+n.self;for(let q=n;q;q=q.par){const k=nm(q);if(!seen.has(k)){seen.add(k);incl[k]=(incl[k]||0)+n.self}}}
 console.log('INCL');console.log(Object.entries(incl).sort((a,b)=>b[1]-a[1]).slice(4,60).map(([k,v])=>(v/1000/F).toFixed(3)+' '+k).join('\n'));
 console.log('SELF');console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,24).map(([k,v])=>(v/1000/F).toFixed(3)+' '+k).join('\n'));
 const cal={};for(const n of p.nodes)if(/^(waveAt|seaY|seaYq|groundH|gateDepth|calmAt)$/.test(n.callFrame.functionName)){let tot=0;const st=[n];while(st.length){const q=st.pop();tot+=q.self;(q.children||[]).forEach(k=>st.push(by[k]))}let q=n.par;while(q&&/^(waveAt|seaY|seaYq|groundH|gateDepth|calmAt|groundAt)$/.test(q.callFrame.functionName))q=q.par;const k=n.callFrame.functionName+' < '+nm(q);cal[k]=(cal[k]||0)+tot}
 console.log('CALLERS');console.log(Object.entries(cal).sort((a,b)=>b[1]-a[1]).slice(0,18).map(([k,v])=>(v/1000/F).toFixed(3)+' '+k).join('\n'));
 const ln={};for(const n of p.nodes)if(n.callFrame.functionName==='frame'&&n.positionTicks)for(const q of n.positionTicks)ln[q.line]=(ln[q.line]||0)+q.ticks;console.log('frame lines',Object.entries(ln).sort((a,b)=>b[1]-a[1]).slice(0,14).join(' '));
 await b.close();srv.close()})();
