// (A=<angle> node look.js ...: from which side the main harbour is seen)
// the ordinary moments of one sea, always from the same place, without buttons.   node look.js <game> <tag> <sea> [names] [tod]
const S={far:{d:330,tod:.45},arrive:{d:150,tod:.42},bay:{d:-8,tod:.45},quay:{d:52,tod:.45},open:{open:1,tod:.5},openb:{open:1,tod:.42,yaw:2.2},gold:{d:170,tod:.73},dusk:{d:170,tod:.79},night:{d:150,tod:.97},opennight:{open:1,tod:.97}};
(async()=>{const [root,tag,sea,only]=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.5});const {pg}=k;
await k.go(.5);const names=await pg.evaluate(sea=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=8;LOG.story.bookCut=1;CRS.on=false;LOG.story.beat=99;LOG.light.told=1;LOG.light.wrote=9;gateUpdate=function(){};
 const st=document.createElement('style');st.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(st);
 const W=weatherUpdate;weatherUpdate=function(){W.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0};
 const RW=raceWind;raceWind=function(){RW.apply(this,arguments);WIND.ws=.55;WIND.wf=B.h+1.7};
 window._cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;WISP.cd=1e9;SQ.on=false;ENC.cur&&encEnd(null);while(CUT.on)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}chartOpen=false;$('pnl').style.display='none';if(SEA3.choice)seaChoiceClose();LQ.length=0};
 return ISL.filter(e=>seaAt(e.o.x,e.o.z)===sea).map(e=>[e.o.name,!!e.o.main,Math.round(e.o.r)])},sea);
const main=names.find(n=>n[1])||names[0];for(const n of names){S['i:'+n[0]]={isl:n[0],d:60,tod:.42};S['f:'+n[0]]={isl:n[0],d:300,tod:.42}}
let list=only?only.split(','):Object.keys(S).filter(n=>!/^[if]:/.test(n));if(only==='isles')list=names.map(n=>'i:'+n[0]);if(only==='fars')list=names.map(n=>'f:'+n[0]);
for(const n of list){let s=S[n];if(!s){console.log('no',n);continue}const t0=Date.now();
const r=await pg.evaluate(async([s,sea,main,LA])=>{const w=()=>new Promise(r=>setTimeout(r,1));TEST.noRender=true;
 if(s.open){let best=null;for(const e of ISL.filter(e=>seaAt(e.o.x,e.o.z)===sea))for(let a=0;a<6.28;a+=.35)for(const r of [300,450,600]){const x=e.o.x+Math.sin(a)*r,z=e.o.z+Math.cos(a)*r,d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)===sea&&(!best||d>best[0]))best=[d,x,z]}B.x=best[1];B.z=best[2];B.h=.6}
 else TEST.teleport(s.isl||main,{a:s.a===undefined?LA:s.a,d:s.d});
 const e=s.open?null:ISL.find(e=>e.o.name===(s.isl||main)),x0=B.x,z0=B.z;if(!s.open)B.h+=.32;const h0=B.h;B.anchor=false;
 const hold=()=>{_cool();B.x=x0;B.z=z0;B.h=h0;WX.tod=s.tod};
 for(const id of SEACH_IDS){SEACH.k[id]=SEACH.w[id]=id===sea?1:0}
 if(e&&s.d<280)for(let q=0;q<1500&&!(e.lab&&!e.lab.fail);q++){hold();TEST.step(.1);await w()}
 for(let q=0;q<70;q++){hold();TEST.step(.2,{dt:.1});await w()}moodInit=false;
 for(let q=0;q<10;q++){hold();TEST.step(.4,{dt:.1});await w()}
 __cam(s.yaw||(e?-.32:0),s.p||.04);hold();TEST.step(.1,{dt:.05});hold();TEST.noRender=false;TEST.step(.034);
 const g=__R.info.render;return [seaAt(B.x,B.z),g.calls,g.triangles,TEST.errors.splice(0).slice(0,2)]},[s,sea,main[0],+(process.env.A||.7)]).catch(e=>e.message.slice(0,200));
await pg.waitForTimeout(150);await pg.evaluate(()=>TEST.step(.02));await pg.screenshot({path:`out/${tag}_${n.replace(/[^\w:]/g,'').replace(':','_')}.png`,timeout:150000});console.log(n,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s')}
await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
