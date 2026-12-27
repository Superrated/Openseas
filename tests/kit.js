const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
module.exports=async(root,o={})=>{const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const pg=await b.newPage({viewport:{width:384,height:684},deviceScaleFactor:o.dpr||1.5,isMobile:true,hasTouch:true});const er=[];pg.on('pageerror',e=>er.push(e.message));pg.on('console',m=>['error','warning'].includes(m.type())&&er.push(m.text().slice(0,900)));
await pg.goto('http://localhost:'+srv.address().port+'/?test&seed='+(o.seed||5)+(o.q||''));await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});
const go=(s,cuts=1)=>pg.evaluate(async([s,cuts])=>{TEST.noRender=true;for(let t=0;t<s;t+=.5){while(cuts&&CUT.on)cutNext();TEST.step(.5,{dt:1/15});await 0}},[s,cuts]);
return {pg,er,go,end:async()=>{console.log('errors',er.filter(e=>!/ReadPixels|404|flatShading|toNonIndexed/.test(e)).slice(0,5));await b.close();srv.close()}}};
