// the islands of the Murk as you come in to them, by day and by night, and the horn.   node murk.js <game> <tag> [names;...] [tod] [distance] [angle from the landing]
(async()=>{const [root,tag,L='',tod='.42',dist='95',ang='.35']=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await k.go(.5);
await pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=8;CRS.on=false;LOG.story.beat=99;LOG.story.bookCut=1;LOG.light.told=1;LOG.light.wrote=9;gateUpdate=function(){};
 const st=document.createElement('style');st.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(st);
 const RW=raceWind;raceWind=function(){RW.apply(this,arguments);WIND.ws=.5;WIND.wf=B.h+1.7};const W=weatherUpdate;weatherUpdate=function(){W.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0})};
 window._cool=()=>{WNDR.fl=null;POLYU.uFl.value.w=0;for(const e of ISL)LOG.lit[e.o.name]=1;ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;LIL.cd=1e9;while(CUT.on)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}}});
const N=L?L.split(';'):await pg.evaluate(()=>ISL.filter(e=>e.o.reg==='murk').map(e=>e.o.name));
for(const n of N){const r=await pg.evaluate(async([n,tod,dist,ang])=>{TEST.noRender=true;const e=ISL.find(e=>e.o.name===n);TEST.teleport(n,{a:.7,d:dist});for(let q=0;q<2500&&!(e.lab&&!e.lab.fail&&(e.lab.root.visible||q>700));q++){_cool();TEST.step(.1);await new Promise(r=>setTimeout(r,1))}
 const th=(e.lab.aim||[0])[0]+ang,D=e.o.r*.62+dist,x=e.o.x+Math.cos(th)*D,z=e.o.z+Math.sin(th)*D,h=Math.atan2(x-e.o.x,z-e.o.z)+.25;
 for(let i=0;i<26;i++){B.x=x;B.z=z;B.h=h;B.anchor=false;for(const id of SEACH_IDS)SEACH.k[id]=SEACH.w[id]=id==='murk'?1:0;_cool();WX.tod=tod;TEST.step(.2,{dt:.1});if(i===5)moodInit=false;await new Promise(r=>setTimeout(r,1))}
 B.x=x;B.z=z;B.h=h;__cam(-.25,.04);TEST.noRender=false;TEST.step(.034);const g=__R.info.render;return [g.calls,g.triangles,scene.fog.far|0,'st '+(WX.loc.storm||0).toFixed(2)+' ra '+(WX.loc.rain||0).toFixed(2)+' fg '+(WX.loc.fog||0).toFixed(2)+' '+KU.uTop.value.getHexString()+' '+KU.uHor.value.getHexString()+' up '+KU.uFgUp.value.toFixed(2)+' '+(e.lab.root.visible?'near':'far'),TEST.errors.splice(0).slice(0,2)]},[n,+tod,+dist,+ang]);
await pg.waitForTimeout(100);await pg.screenshot({path:`out/${tag}_${n.replace(/\W/g,'')}.png`});console.log(n,JSON.stringify(r))}
await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
