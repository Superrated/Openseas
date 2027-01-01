// the landings of Walland (js/play/walland-landings.js, a tryout). From tests/, after prep.sh; out/robot
//   node walland-landings.js look  x_z_h[_hour],..  [windFrom] [out/x]     phone pictures from a place (metres from the middle, bow in hundredths of a radian, hour of the day in hundredths)
//   node walland-landings.js js    <file>                                  runs a file in the page (async function body), prints what it returns; it may call SHOT(name)
//   TIDE=0 high water, 1 low (falling from there); mud, cove, shut, anchor, quay, wreck: walland-tide.js
//   feast, feastodd, feastlook, feastcam: walland-feast.js
//   ZOOM=n brings the camera that much closer (scale)      W=1 H=1 other sizes
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const [what='look',a1='',a2='',a3='']=process.argv.slice(2),root=process.env.ROOT||'out/robot';
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
(async()=>{const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:+(process.env.DPR||1.5),isMobile:true,hasTouch:true});const er=[];pg.on('pageerror',e=>er.push(e.message+' '+String(e.stack).split('\n')[1]));pg.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels|404|flatShading|toNonIndexed/.test(m.text())&&er.push(m.text().slice(0,600)));
// (the page's timers run on the game's time, as in racing.js)
await pg.addInitScript(()=>{const RT=window.setTimeout.bind(window),pn=performance.now.bind(performance);window.RealTimeout=RT;let vt=0,id=1e6,on=false;const Q=[];
window.VT={start(){on=true;vt=pn()},run(ms){vt+=ms;for(let g=0;g<400;g++){let bi=-1;for(let i=0;i<Q.length;i++)if(Q[i].t<=vt&&(bi<0||Q[i].t<Q[bi].t))bi=i;if(bi<0)break;const q=Q[bi];if(q.every)q.t=Math.max(q.t+q.every,vt-q.every);else Q.splice(bi,1);try{q.f(...q.a)}catch(e){TEST.errors.push('timer: '+e.message)}}}};
const now=()=>on?vt:pn();window.setTimeout=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||0),f,a});return id};window.setInterval=(f,ms,...a)=>{Q.push({id:++id,t:now()+(ms||1),every:Math.max(16,ms||16),f,a});return id};
window.clearTimeout=window.clearInterval=i=>{const k=Q.findIndex(q=>q.id===i);if(k>=0)Q.splice(k,1)};(function own(){if(!on){vt=pn();VT.run(0);RT(own,8)}})()});
await pg.goto('http://localhost:'+srv.address().port+'/?test&seed='+(process.env.SEED||5));await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});
await pg.exposeFunction('SHOT0',async n=>{await pg.waitForTimeout(350);await pg.screenshot({path:n+'.png',timeout:150000})});
await pg.evaluate(t=>{if(t)window.TIDE0=+t},process.env.TIDE||'');
await pg.evaluate(async()=>{VT.start();menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;CRS.on=false;LOG.story.beat=99;LOG.story.bookCut=1;LOG.light.told=1;LOG.light.wrote=9;LOG.story.lead={};LOG.lcSeen=1;LOG.open=8;LOG.visited={Zoutmond:1};LOG.craft={lee:1,puff:1,start:1,early:1,good:0};LOG.run.told=1;SET.quality='high';setApply();
 encStart=function(){};gateUpdate=function(){};const _w=weatherUpdate;window.R={bumps:[],said:[],wx:1};weatherUpdate=function(){_w.apply(this,arguments);if(!R.wx)return;WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uCover.value=.15;KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0};await shapesLoad();bigAdd('Walland');if(window.TIDE0!==undefined)wtdSet(TIDE0)});
await pg.addScriptTag({content:`
for(const n of ['say','sayNow','hint','seaPop']){const f=eval(n);const w=function(){R.said.push((n==='say'||n==='sayNow'?(arguments[0]||'')+': '+arguments[1]:n+': '+arguments[0]));return f.apply(this,arguments)};eval(n+'=w')}
{const _b=bump;bump=function(){if(B.hitCd<0&&B.speed>1.2)R.bumps.push([(B.x-BIG.Walland.x)|0,(B.z-BIG.Walland.z)|0].join());return _b.apply(this,arguments)}}
window.tick=(dt=1/20)=>{TEST.noRender=!R.draw;ENC.cool=SEV.cd=SIGHT.cd=COG.cd=LIL.cd=WISP.cd=SQ.cd=1e9;GFL.t=99;LOG.hull=100;if(R.tod)WX.tod=R.tod;if(R.pin){B.x=R.pin[0];B.z=R.pin[1];B.h=R.pin[2];B.speed=R.pin[3]||0}if(!R.cut)for(let g=0;g<60&&CUT.on;g++)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}if(R.brain)R.brain(dt);TEST.now+=dt*1000;frame(TEST.now);VT.run(dt*1000)};
window.run=async(s,till)=>{for(let t=0,n=0;t<s;t+=.05){if(till&&till())return +t.toFixed(1);tick();if(++n%20===0)await new Promise(r=>RealTimeout(r,0))}return till?null:s};
window.SHOT=async n=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now);if(typeof hudStack==='function')hudStack();await new Promise(r=>RealTimeout(r,60));TEST.now+=33;frame(TEST.now);await SHOT0(n)};
window.windFrom=d=>{D.sail.windDir=((d%360)+360)%360;D.sail.windWander=0};
window.put=async(x,z,h,n=70)=>{R.pin=[BIG.Walland.x+x,BIG.Walland.z+z,h,3];cam.yo=0;for(let i=0;i<n;i++){tick();await new Promise(r=>RealTimeout(r,3))}R.pin=null};
`});
await pg.evaluate(async()=>{for(let i=0;i<40;i++)tick();R.said.length=0});
if(what==='look'){let k=0;for(const p of a1.split(',')){const [x,z,h,t]=p.split('_').map(Number);await pg.evaluate(async([x,z,h,t,w,zz,n])=>{windFrom(w);R.tod=(t||44)/100;if(zz)cam.z=cam.zw=zz;await put(x,z,h/100);R.pin=[B.x,B.z,B.h,0];await SHOT(n);R.pin=null},[x,z,h,t,+a2||0,+(process.env.ZOOM||0),(a3||'out/wl')+'_'+k++]);console.log(p,await pg.evaluate(()=>['DARK '+DARK.toFixed(2),'ws '+WIND.ws.toFixed(2),R.said.splice(0).join(' / ')].join(' ')))}}
if(what==='js'){const o=await pg.evaluate(async s=>{const A=Object.getPrototypeOf(async()=>{}).constructor;return new A(s)()},fs.readFileSync(a1,'utf8'));console.log(typeof o==='string'?o:JSON.stringify(o,null,1))}
if(/^(mud|cove|shut|anchor|quay|wreck)$/.test(what))await require('./walland-tide.js')(pg,what,process.argv.slice(3));
else if(/^(night|nightodd|film|dark|day)$/.test(what))await require('./walland-night.js')(pg,what,process.argv.slice(3));
else if(/^feast/.test(what))await require('./walland-feast.js')(pg,what,process.argv.slice(3));
else if(require.main===module&&fs.existsSync(path.join(__dirname,'walland-landings-robot.js'))&&!/^(look|js)$/.test(what))await require('./walland-landings-robot.js')(pg,what,process.argv.slice(3));
console.log('page errors',er.slice(0,5),await pg.evaluate(()=>TEST.errors.slice(0,5)));await b.close();srv.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
