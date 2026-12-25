// the ugly spots of the review, always from the same place: ice, whirlpool, reef, log, splashes, noon, rock, quay at low and high tide.   node spots.js <game> <tag> [names]
const S={
 noon:{},patch:{pitch:.55},side:{turn:1.5},
 ice:{sea:'frost',run:()=>{SPEC.ice=1;B.speed=0;WIND.ws=0},pitch:.5,cam:.9},
 iceopen:{sea:'frost',run:()=>{SPEC.ice=.45;B.speed=0},pitch:.5,cam:.9},
 floes:{sea:'frost',go:()=>{const f=[...AMB.cells.values()].flat().filter(q=>q&&q.kind==='floe').sort((a,b)=>Math.hypot(a.x-B.x,a.z-B.z)-Math.hypot(b.x-B.x,b.z-B.z))[0];return f&&{x:f.x,z:f.z,d:32}}},
 whirl:{ev:'whirl',pitch:.35},
 reef:{go:()=>{const R=NAV.reefs.sort((a,b)=>Math.hypot(a.heads[0].x-B.x,a.heads[0].z-B.z)-Math.hypot(b.heads[0].x-B.x,b.heads[0].z-B.z))[0];R.g.visible=true;const h=R.heads[2];return {x:h.x,z:h.z,d:26}},pitch:.2},
 log:{run:()=>{if(!window._lg){_lg=debMake(false)}const x=B.x-Math.sin(B.h+.5)*13,z=B.z-Math.cos(B.h+.5)*13;_lg.position.set(x,seaY(x,z)-.25,z)}},
 splash:{late:()=>{const x=B.x-Math.sin(B.h+.4)*16,z=B.z-Math.cos(B.h+.4)*16;splash(x,z,4)},wait:.45},
 splash0:{late:()=>{const x=B.x-Math.sin(B.h+.4)*16,z=B.z-Math.cos(B.h+.4)*16;splash(x,z,4)},wait:.2},
 small:{late:()=>{const x=B.x-Math.sin(B.h+.4)*12,z=B.z-Math.cos(B.h+.4)*12;splash(x,z,.8)},wait:.3},
 splashs:{late:()=>{const x=B.x-Math.sin(B.h+.4)*16,z=B.z-Math.cos(B.h+.4)*16;splash(x,z,4)},wait:.95},
 rock:{go:()=>{const L=STACKS.concat(ROCKS).filter(q=>q.o.reg!=='x'&&seaAt(q.o.x,q.o.z)==='king').sort((a,b)=>b.o.s-a.o.s)[0];return {x:L.o.x,z:L.o.z,d:L.o.s*2+34,sun:1}}},
 mark:{run:()=>{if(!window._mk){_mk=1;const L=B.rig.localToWorld(new THREE.Vector3(0,3,1.6)),c=camera.position,a=Math.atan2(L.x-c.x,L.z-c.z);markSet(c.x+Math.sin(a)*170,c.z+Math.cos(a)*170,'x')}cam.idle=9}},
 stack:{go:()=>{const L=STACKS.filter(q=>seaAt(q.o.x,q.o.z)==='king'&&!NAV.lights.some(l=>Math.hypot(l.x-q.o.x,l.z-q.o.z)<40)).sort((a,b)=>b.o.s-a.o.s)[0];return {x:L.o.x,z:L.o.z,d:L.o.s*2+24,sun:1}}},
 frozen:{sea:'frost',go:()=>{const W=frozenShip();return {x:W.x,z:W.z,d:55}}},
 cliffy:{isl:'Kraaienhoek',d:34},
 cliff:{isl:'Kraaienhoek',d:60},
 low:{isl:'Zoutmond',d:46,tide:0},high:{isl:'Zoutmond',d:46,tide:1},
 rlow:{tide:0,go:()=>{const L=STACKS.filter(q=>seaAt(q.o.x,q.o.z)==='king').sort((a,b)=>b.o.s-a.o.s)[1];return {x:L.o.x,z:L.o.z,d:L.o.s*2+22,sun:1}}},
};
(async()=>{const [root,tag,only]=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.5});const {pg}=k;
await k.go(.5);await pg.evaluate(()=>{menuAct('play');LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=7;LOG.story.bookCut=1;CRS.on=false;LOG.story.beat=99;LOG.light.told=1;LOG.light.wrote=9;gateUpdate=function(){};
 const st=document.createElement('style');st.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(st);
 const W=weatherUpdate;weatherUpdate=function(){W.apply(this,arguments);WX.stS=0;Object.assign(WX.loc,{storm:0,rain:0,fog:0});KU.uStorm.value=0;SU.uStorm.value=0;SU.uRain.value=0};
 const RW=raceWind;raceWind=function(){RW.apply(this,arguments);WIND.ws=.62;WIND.wf=B.h+1.7}});
for(const n of (only?only.split(','):Object.keys(S))){const s=S[n];
const r=await pg.evaluate(async([src,n])=>{const s=eval('('+src+')');const f=q=>q&&eval('('+q+')');TEST.noRender=true;const w=()=>new Promise(r=>setTimeout(r,0));if(ENC.cur)encEnd(null);sevClear();SPEC.ice=0;__cam(0,.05);window._lg&&(_lg.position.y=-99);
 const cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;SQ.on=false;ENC.cur&&s.ev!==ENC.cur.k&&encEnd(null);while(CUT.on)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}chartOpen=false;$('pnl').style.display='none';if(SEA3.choice)seaChoiceClose();LQ.length=0;WX.tod=s.tod||.45;if(s.tide!==undefined){DEV.tideOff=s.tide}else DEV.tideOff=null};
 const reg=s.sea||'king',e=ISL.filter(e=>e.o.reg===reg&&e.o.land!==false).sort((a,b)=>b.o.r-a.o.r)[0];let best=null;for(let a=0;a<6.28;a+=.35)for(const r of [500,700,900]){const x=e.o.x+Math.sin(a)*r,z=e.o.z+Math.cos(a)*r;const d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)===reg&&(!best||d>best[0]))best=[d,x,z]}B.x=best[1];B.z=best[2];B.h=.6+(s.turn||0);B.anchor=false;
 for(let i=0;i<8;i++){cool();TEST.step(.6,{dt:.1});await w()}
 if(s.isl)TEST.teleport(s.isl,{a:.7,d:s.d});
 let go=null;if(s.go){go=f(s.go)();if(go){const u=KU.uSun.value,a=go.sun?Math.atan2(u.x,u.z)+.7:.5;B.x=go.x+Math.sin(a)*go.d;B.z=go.z+Math.cos(a)*go.d;B.h=Math.atan2(-(go.x-B.x),-(go.z-B.z))-.3}}
 if(s.ev){for(let i=0;i<9&&!ENC.cur;i++){encStart(s.ev);if(!ENC.cur){B.x+=80;TEST.step(.3)}}const E=ENC.cur;if(E){B.x=E.x+Math.sin(.4)*50;B.z=E.z+Math.cos(.4)*50;B.h=.4;E.inside=false}}
 const x0=B.x,z0=B.z,h0=B.h;const hold=(go||s.isl||s.ev);
 for(let i=0;i<14;i++){cool();if(s.run)f(s.run)();TEST.step(.5,{dt:.1});if(hold){B.x=x0;B.z=z0;B.h=h0}await w()}
 if(s.late){f(s.late)();TEST.step(s.wait,{dt:1/30})}
 __cam(s.cam||0,s.pitch||.05);cool();if(s.run)f(s.run)();TEST.noRender=false;TEST.step(.05);TEST.step(.034);return [seaAt(B.x,B.z),!!go,TEST.errors.splice(0).slice(0,2)]},
 ['({'+Object.entries(s).map(([k,v])=>k+':'+(typeof v==='function'?JSON.stringify(v.toString()):JSON.stringify(v))).join(',')+'})',n]);
await pg.waitForTimeout(400);await pg.evaluate(()=>TEST.step(.02));await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000});console.log(n,JSON.stringify(r))}
await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
