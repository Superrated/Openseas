const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');const root=process.argv[2]||'/tmp/g';
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:384,height:684},isMobile:true,hasTouch:true});
 await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await pg.goto('http://localhost:'+srv.address().port+'/?test&seed=5');await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(400);
 const c=await pg.context().newCDPSession(pg);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:200});
 console.log(await pg.evaluate(async()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;TEST.step(.5);if(CRS.on)courseEnd(false);const q=ISL.find(i=>i.o.name==='Zoutmond').o;B.anchor=false;TEST.step(20);TEST.noRender=false;TEST.step(.2);
  const out=[];const R=__R,gl=R.getContext();out.push('quality '+SET.quality+' at '+Math.round(Math.hypot(B.x-q.x,B.z-q.z)-q.r)+'m');
  // count GL draws per top-level object by toggling
  let n=0;for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=gl[f].bind(gl);gl[f]=(...a)=>{n++;return o(...a)}}
  const cnt=()=>{n=0;R.render(scene,camera);return n};const base=cnt();n=0;captainLight();out.push('main pass '+base+' light passes '+n);
  let tot=0,vis=0;scene.traverse(o=>{tot++});scene.traverseVisible(o=>{vis++});out.push('objects '+tot+' visible '+vis);
  const L=[];for(const c of scene.children){if(!c.visible)continue;let m=0;c.traverseVisible(()=>m++);c.visible=false;const d=base-cnt();c.visible=true;if(d>0||m>15)L.push([d,m,scene.children.indexOf(c),c.name||c.type,c.material?c.material.type:'',c.children[0]&&(c.children[0].name||c.children[0].type)])}
  L.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);out.push(...L.slice(0,28).map(l=>l.join(' ')));
  const bo=boat;const BL=[];const walk=(o,p)=>{for(const c of o.children){if(!c.visible)continue;c.visible=false;const d=base-cnt();c.visible=true;if(d)BL.push(d+' '+p+'/'+(c.name||c.type)+(c.isMesh?' '+c.material.type+' tr'+c.material.transparent:''));if(d>1&&!c.isMesh)walk(c,p+'/'+(c.name||c.type))}};walk(bo,'boat');out.push('-- boat',...BL);
  window.PRF=()=>{for(let i=0;i<200;i++){captainLight();R.render(scene,camera)}};return out.join('\n')}));
 // cpu profile: replace gl draws by nothing so only the processor's work shows
 await pg.evaluate(()=>{const gl=__R.getContext();for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear'])gl[f]=()=>{}});
 await c.send('Profiler.start');const t=await pg.evaluate(()=>{const a=performance.now();PRF();return (performance.now()-a)/200});const {profile}=await c.send('Profiler.stop');
 console.log('cpu per picture',t.toFixed(2));const self={};const by={};profile.nodes.forEach(n=>by[n.id]=n);profile.samples.forEach((s,i)=>{const n=by[s];const k=n.callFrame.functionName+' '+n.callFrame.url.split('/').pop().slice(0,20)+':'+n.callFrame.lineNumber;self[k]=(self[k]||0)+profile.timeDeltas[i]});
 console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>(v/200000).toFixed(3)+' '+k).join('\n'));
 // the whole frame, no drawing
 await c.send('Profiler.start');const t2=await pg.evaluate(()=>{const a=performance.now();TEST.step(10,{dt:1/60});return (performance.now()-a)});const p2=(await c.send('Profiler.stop')).profile;
 const s2={},b2={};p2.nodes.forEach(n=>b2[n.id]=n);p2.samples.forEach((s,i)=>{const n=b2[s];const k=n.callFrame.functionName+' '+n.callFrame.url.split('/').pop().slice(0,20)+':'+n.callFrame.lineNumber;s2[k]=(s2[k]||0)+p2.timeDeltas[i]});
 console.log('whole step ms',t2.toFixed(0));console.log(Object.entries(s2).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>(v/1000/t2*100).toFixed(1)+'% '+k).join('\n'));
 await b.close();srv.close()})();
