// whole voyages, from the first buoy to the book on the quay. node voyage.js <game> <out folder> <style:seed,style:seed...> [minutes of real time each]   (VMAX=3000: stop after so many seconds of sailing)
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const [root,out,list,maxm]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
(async()=>{const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const it of list.split(',')){const [style,seed]=it.split(':');const cx=await b.newContext({viewport:{width:384,height:684},isMobile:true,hasTouch:true});const pg=await cx.newPage();const er=[];pg.on('pageerror',e=>er.push(e.message+' '+String(e.stack).split('\n')[1]));
// the page's clocks run with the game's own time, so what the game does 'after three seconds' comes after three seconds of sailing
await pg.addInitScript(()=>{const RT=window.setTimeout.bind(window),pn=performance.now.bind(performance);window.RealTimeout=RT;window.RealNow=pn;let vt=0,id=1e6,mark=0,on=false;const Q=[];
window.VT={start(){on=true;vt=pn();mark=pn()},run(ms){vt+=ms;mark=pn();for(let g=0;g<400;g++){let bi=-1;for(let i=0;i<Q.length;i++)if(Q[i].t<=vt&&(bi<0||Q[i].t<Q[bi].t))bi=i;if(bi<0)break;const q=Q[bi];if(q.every)q.t=Math.max(q.t+q.every,vt-q.every);else Q.splice(bi,1);try{q.f(...q.a)}catch(e){TEST.errors.push('timer: '+e.message+' '+String(e.stack).split('\n').slice(1,4).join('|'))}}}};
performance.now=()=>on?vt+Math.min(40,pn()-mark):pn();const now=()=>on?vt:pn();
window.setTimeout=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||0),f,a});return id};window.setInterval=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||1),every:Math.max(16,ms||16),f,a});return id};
window.clearTimeout=window.clearInterval=i=>{const k=Q.findIndex(q=>q.id===i);if(k>=0)Q.splice(k,1)};
// (until the voyage starts, they run by themselves)
(function own(){if(!on){vt=pn();VT.run(0);RT(own,8)}})();
window.AudioContext=window.webkitAudioContext=undefined;window.requestAnimationFrame=f=>{Q.push({id:++id,t:now()+16,f:()=>f(performance.now()),a:[]});return id};
});
const t0=Date.now();await pg.goto('http://localhost:'+srv.address().port+'/?test&seed='+seed);await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});
await pg.addScriptTag({path:path.join(__dirname,'voyage-bot.js')});await pg.evaluate(()=>{VT.start();TEST.noRender=true});
let r,last='';while((Date.now()-t0)/60000<(+maxm||25)){r=await pg.evaluate(([s,M])=>voyageRun(s,20000,+M||6*3600),[style,process.env.VMAX||'']).catch(e=>({x:e.message.slice(0,300)}));if(r.x){console.log(it,'CRASH',r.x);break}if(r.ph!==last||process.env.VERB){last=r.ph;console.log(it,JSON.stringify(r))}if(r.done)break}
const d=await pg.evaluate(()=>({V:Object.assign({},V,{S:undefined,pair:undefined,pg:undefined}),errs:TEST.errors.slice(0,40),coins:LOG.coins,hull:LOG.hull,visited:Object.keys(LOG.visited).length,met:LOG.met,deck:LOG.deck,vane:LOG.vane,dist:LOG.dist,cargo:LOG.cargoStats,hullStats:LOG.hullStats,ship:LOG.ship,up:LOG.up,light:LOG.light,story:LOG.story,tg:TG&&TG.name,time})).catch(e=>({x:e.message}));
fs.writeFileSync(path.join(out,style+'_'+seed+'.json'),JSON.stringify(Object.assign({style,seed,wall:(Date.now()-t0)/1000,er,res:r},d)));console.log(it,'SAVED',Math.round((Date.now()-t0)/1000)+'s real',JSON.stringify(r));await cx.close()}
await b.close();srv.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
