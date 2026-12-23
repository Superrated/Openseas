// node water.js <game> <tag> [names]: pictures and cost of the sea
const S={noon:{tod:.45,yaw:.3},side:{tod:.42,yaw:1.6},low:{tod:.40,yaw:-.6,wsp:1.0,p:-.1},gold:{tod:.715,yaw:'sun'},dawn:{tod:.27,yaw:'sun'},night:{tod:.97,yaw:'sun'},storm:{tod:.5,storm:1,yaw:.4},isle:{tod:.45,isl:1,yaw:.5},calm:{tod:.5,wsp:.12,yaw:.3},witch:{tod:.5,sea:'witch',yaw:.5},drown:{tod:.45,sea:'drown',yaw:.5},ember:{tod:.5,sea:'ember',yaw:.5},frost:{tod:.45,sea:'frost',yaw:.5},sleep:{tod:.5,sea:'sleep',yaw:'sun'}};
(async()=>{const [root,tag,only]=process.argv.slice(2);
for(const n of (only?only.split(','):Object.keys(S))){const k=await require('./kit.js')(root,{});
const r=await k.pg.evaluate(async s=>{const wait=()=>new Promise(r=>setTimeout(r,0));TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;LOG.ob=99;TEST.step(.1);
 const main=ISL.find(e=>e.o.main&&e.o.reg==='king');
 if(s.isl)TEST.teleport(main.o.name,{a:-1.2,d:70});
 else if(!s.sea){let best=null;for(let a=0;a<6.28;a+=.4)for(const r of [700,1000,1300]){const x=main.o.x+Math.sin(a)*r,z=main.o.z+Math.cos(a)*r;const d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)==='king'&&(!best||d>best[0]))best=[d,x,z]}B.x=best[1];B.z=best[2]}
 else{const e=ISL.filter(e=>seaAt(e.o.x,e.o.z)===s.sea).sort((a,b)=>b.o.r-a.o.r)[0];TEST.teleport(e.o.name,{a:.7,d:90})}
 gateUpdate=function(){};B.h+=1.2;B.anchor=false;encStart=()=>false;const RW=raceWind;raceWind=function(){RW.apply(this,arguments);WIND.ws=s.wsp||.62;WIND.wf=B.h+1.7};
 const cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;SQ.on=false;while(CUT.on)cutNext()};
 for(let i=0;i<14;i++){WX.tod=s.tod;cool();if(s.storm){WX.stS=1;WX.loc.storm=1}TEST.step(.8,{dt:1/20});await wait()}
 moodInit=false;for(const id of SEACH_IDS)SEACH.k[id]=SEACH.w[id];
 let yaw=s.yaw;if(yaw==='sun'){const u=KU.uSun.value;yaw=Math.atan2(-u.x,-u.z)-B.h+.25}
 const W=weatherUpdate;weatherUpdate=function(){W.apply(this,arguments);if(s.storm){WX.stS=1;WX.loc.storm=1;WX.loc.rain=.5}else{WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0}};
 __cam(yaw,s.p||.05);for(let i=0;i<4;i++){moodInit=false;WX.tod=s.tod;cool();TEST.step(.5,{dt:1/20})}
 const st=document.createElement('style');st.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(st);
 WX.tod=s.tod;TEST.noRender=false;TEST.step(.034);
 const gl=__R.getContext(),px=new Uint8Array(4),m=o=>{const vis=scene.children.map(c=>c.visible);if(o)scene.children.forEach(c=>c.visible=c===o);const T=[];for(let i=0;i<17;i++){const a=performance.now();__R.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);T.push(performance.now()-a)}scene.children.forEach((c,i)=>c.visible=vis[i]);T.sort((a,b)=>a-b);return T[3].toFixed(1)};
 const e=TEST.errors.slice(0,2);m(sea);const a=m(sea),b=m(sky);__R.render(scene,camera);return `sea ${a}  sky ${b} | amp ${SU.uAmp.value.toFixed(2)} ws ${SU.uWs.value.toFixed(2)} P ${['uP0','uP1','uP2','uP3','uP4','uFogC'].map(q=>SU[q].value.getHexString()).join(' ')} ${e}`},S[n]);
 await k.pg.screenshot({path:`out/${tag}_${n}.png`});console.log(tag,n,r);const er=k.er.filter(e=>/ERROR|error/i.test(e)&&!/404/.test(e));if(er.length)console.log(er[0]);await k.pg.close();process.stdout.write('');k.end().catch(()=>{})}
})().then(()=>setTimeout(()=>process.exit(),500));
