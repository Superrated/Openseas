const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=process.argv[2],out='out',mode=process.argv[3],mins=+(process.argv[4]||10);
fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
 pg.on('pageerror',e=>console.log('PE '+e.message.slice(0,200)));
 await pg.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('three.module')?r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):r.abort());
 await pg.goto('http://localhost:'+srv.address().port+'/?test&seed='+(process.argv[5]||5));
 await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(400);
 await pg.evaluate(()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');TEST.step(.1);
  window.BOT={t:null,on:false,tack:1,tackT:0,reef:true};
  const _x=inX;inX=function(){if(!BOT.on||!BOT.t)return _x();const G=BOT.t,NG=D.sail.nogo+.12;let h=Math.atan2(-(G.x-B.x),-(G.z-B.z));const rel=wrapA(h-WIND.wf);BOT.tackT-=.05;if(Math.abs(rel)<NG){if(BOT.tackT<0){BOT.tackT=22;BOT.tack=-BOT.tack}h=WIND.wf+BOT.tack*NG}
   for(const a of [0,.5,-.5,1,-1,1.5,-1.5]){const q=h+a;let ok=true;for(const r of [15,35,60])if(groundH(B.x-Math.sin(q)*r,B.z-Math.cos(q)*r)>-2)ok=false;if(ok){h=q;break}}
   const e=wrapA(h-B.h);if(BOT.reef)B.reef=WIND.ws>1.05;return Math.abs(e)<.04?0:clamp(-e*2.2,-1,1)};
  window.LOGS=[];const _s=say;say=function(w,t){LOGS.push([time|0,'say',(w?w+': ':'')+t]);return _s.apply(this,arguments)};const _n=sayNow;sayNow=function(w,t){LOGS.push([time|0,'now',(w?w+': ':'')+t]);return _n.apply(this,arguments)};
  const _e=encStart;encStart=function(k){const r=_e.apply(this,arguments);if(ENC.cur)LOGS.push([time|0,'ENC',k]);return r};
  const _v=evBegin;evBegin=function(id,t){LOGS.push([time|0,'EV',t||id]);return _v.apply(this,arguments)};
  const _h=hint;hint=function(t){LOGS.push([time|0,'hint',t]);return _h.apply(this,arguments)};
 });
 const M=require('./modes.js');await M[mode](pg,mins);
 await b.close();srv.close();
})();
