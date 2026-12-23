const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const root=process.argv[2],out=process.argv[3],only=(process.argv[4]||'').split(',').filter(Boolean);
fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',txt:'text/plain',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[p.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
const Z="ISL.find(i=>i.o.name==='Zoutmond')";
const S={
 title:`menuTitle()`, slots:`menuSlots()`, settings:`menuSettings()`, controls:`menuControls()`,
 hud:`0`, hudall:`LOG.coins=1240;sayNow('Old Bertel','“Mind the bar on the way out. She bites.”');hint('a fresh breeze from the west')`,
 pill:`evBegin('witch','The Lantern Witch','Two trails of wisps. One is hers: it hums, and moves gently.','danger');gdHud('Her lantern · wisp 2 of 9',.6,'#7fe08c')`,
 evdone:`evDone&&evDone('drown',true,'All four bells rang.')`,
 pause:`menuPause(true)`, chart:`$('bChart').click()`, 
 harbour:`openHarbour(${Z})`, rows:`openHarbour(${Z});setTimeout(()=>{const b=document.querySelector('.hmOn');b&&b.click()},60)`, jobs:`openJobs(${Z})`, trade:`openTrade(${Z})`, quest:`openQuest(${Z})`,
 log1:`openLogbook('story')`, log2:`openLogbook()`, log3:`[...document.querySelectorAll('#pnl .tabs button')][2]&&[...document.querySelectorAll('#pnl .tabs button')][2].click()`, log4:`[...document.querySelectorAll('#pnl .tabs button')][3]&&[...document.querySelectorAll('#pnl .tabs button')][3].click()`,
 book:`storyBook(${Z})`, fish:`$('pnl').style.display='none';$('bFish').click()`, story:`storyScene(['The Crown is waiting at the bottom of the dark.'])`, spy:`$('bSpy').click()`, dev:`SET.dev=true;setSave&&setSave();$('bDev')&&$('bDev').click()`
};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const wide=process.argv[5]==='wide';
 for(const [n,f] of Object.entries(S)){ if(only.length&&!only.includes(n))continue;
  const pg=await b.newPage({viewport:wide?{width:1280,height:720}:{width:412,height:860},deviceScaleFactor:wide?1:1.5,isMobile:!wide,hasTouch:!wide});
  const logs=[];pg.on('pageerror',e=>logs.push('PE '+e.message));
  await pg.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();if(u.includes('three.module'))return r.fulfill({path:path.join(__dirname,'node_modules/three/build/three.module.js'),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});
    if(u.includes('fonts.googleapis'))return r.fulfill({contentType:'text/css',body:`@font-face{font-family:'IM Fell English';src:url(http://f.test/im-fell-english/files/im-fell-english-latin-400-normal.woff2)}@font-face{font-family:'IM Fell English';font-style:italic;src:url(http://f.test/im-fell-english/files/im-fell-english-latin-400-italic.woff2)}@font-face{font-family:'IM Fell English SC';src:url(http://f.test/im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2)}`});
    if(u.includes('f.test'))return r.fulfill({path:'node_modules/@fontsource'+new URL(u).pathname,contentType:'font/woff2',headers:{'access-control-allow-origin':'*'}});return r.abort()});
  await pg.goto('http://localhost:'+srv.address().port+'/?test&seed=5');
  await pg.waitForFunction(()=>window.__g&&window.__R,null,{timeout:120000});await pg.waitForTimeout(400);
  const r=await pg.evaluate(async([n,f])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));TEST.noRender=true;try{
    if(['title','slots','settings','controls'].includes(n)){TEST.step(.5)}
    else{TEST.step(.1);menuAct('play');TEST.step(.1);LOG.dist=9000;LOG.coins=1240;LOG.open=3;LOG.story=LOG.story||{};LOG.story.bookCut=1;const e=ISL.find(i=>i.o.name==='Zoutmond');LOG.visited=LOG.visited||{};LOG.visited['Zoutmond']=1;TEST.teleport('Zoutmond',{a:.7,d:60});WX.tod=.42;B.h+=1.4;TEST.step(4)}
    if(n==='log3'||n==='log4')openLogbook();
    eval(f);await w(200);if(!['pause','chart','title','slots','settings','controls'].includes(n))TEST.step(1.2);await w(900);TEST.noRender=false;TEST.step(.05);captainLight();__R.render(scene,camera);return TEST.errors.slice(0,2).join()}catch(e){return 'ERR '+e.message}},[n,f]);
  await document_fonts(pg);
  await pg.screenshot({path:path.join(out,n+'.png')}).catch(e=>console.log(n,'shot',e.message.slice(0,80)));
  if(r||logs.length)console.log(n,r,logs.slice(0,2).join());
  await pg.close();
 }
 await b.close();srv.close();
})();
async function document_fonts(pg){await pg.evaluate(()=>document.fonts.ready.then(()=>0));await pg.waitForTimeout(150)}
