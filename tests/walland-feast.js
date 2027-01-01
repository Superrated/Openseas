// what has changed on Walland, and the feast (js/play/walland-feast.js, a tryout). Called by walland-landings.js, from tests/, after prep.sh; out/robot
//   node walland-landings.js feastlook <list> [windFrom] [out/x]    phone pictures: x_z_h[_hour[_what]]  hour in hundredths; what: m only the marks, u dressed, g going (nobody fetched), a all aboard, n nothing done
module.exports=async(pg,what,args)=>{
await pg.evaluate(()=>{R.brain=null;WRC.nope=1e9;WNT.DAY.t=1e9;
 R.feast=async(k,w,tide)=>{wallandFeast(k);for(let i=0;i<40;i++){tick();await new Promise(r=>RealTimeout(r,2))}windFrom(w);if(tide!==undefined)wtdSet(tide,true);for(let i=0;i<900&&!(WNG.P&&WTC.made&&FSB.made);i++){tick();await new Promise(r=>RealTimeout(r,1))}}});
// feastcam <list> [out/x]: a free camera, no buttons: cx_cy_cz_lx_ly_lz[_hour[_what]]; he lies at the place looked at, 60 m behind the camera
if(what==='feastcam'){await pg.evaluate(async()=>{await R.feast('changed',225);const r=renderer.render;renderer.render=function(sc,c){if(c===camera&&R.cam){const q=R.cam,S=BIG.Walland;camera.position.set(S.x+q[0],q[1],S.z+q[2]);camera.lookAt(S.x+q[3],q[4],S.z+q[5]);SU.uCamP.value.copy(camera.position);sea.position.set(camera.position.x,0,camera.position.z);sky.position.copy(camera.position)}return r.apply(this,arguments)};
  const t=document.createElement('style');t.textContent='body *:not(#gl):not(:has(#gl)){visibility:hidden!important}';document.head.append(t)});let k=0;
 for(const p of args[0].split(',')){const r=await pg.evaluate(async([p,n])=>{const q=p.split('_'),c=q.slice(0,6).map(Number),t=q[6]||'45',o=q[7]||'u',a=Math.atan2(c[0]-c[3],c[2]-c[5]);
  fstUndress();if(!/m/.test(o))fstDress(true);if(/[ga]/.test(o))FST.st='go';if(/a/.test(o)){FST.G.tetje.s=2;for(const k of ['ymke','krijn','auke'])FST.G[k].s=2;for(const q of FSB.sea)q.on=q.k=1}if(/e/.test(o)){FST.st='end';for(const q of FSB.sea)q.on=q.k=1;FST.G.tetje.s=2;for(const k of ['ymke','krijn','auke'])FST.G[k].s=2;if(!FST.boats[0].ring)fstRound();}
  R.tod=+t/100;FST.tod=R.tod;cam.yo=0;R.cam=null;const P=o.match(/b(-?\d+)z(-?\d+)/);R.pin=P?[BIG.Walland.x+ +P[1],BIG.Walland.z+ +P[2],0,0]:[BIG.Walland.x+c[0]+Math.sin(a)*12,BIG.Walland.z+c[2]+Math.cos(a)*12,a,3];for(let i=0;i<90;i++){tick();await new Promise(r=>RealTimeout(r,4))}R.pin[3]=0;R.cam=c;await SHOT(n);return p+' '+__R.info.render.calls+' orders '+(__R.info.render.triangles/1e3|0)+'k'},[p,(args[1]||'out/fc')+'_'+String(k++).padStart(2,'0')]);console.log(r,await pg.evaluate(()=>TEST.errors.splice(0,3).join()))}}
// feast [winds] [orders] [tides]: a robot sails all of it. orders: east (cape, mud, mill) west (mill, mud, cape) mud (mud, cape, mill) near (whoever is quickest to reach now). tides: hf full and falling, lo low, mr half and rising.  PICS=out/x: pictures at every step
if(what==='feast'){await require('./walland-landings-robot.js')(pg,'none',[]);
 await pg.evaluate(p=>{R.pics=p;R.pn=0;
 R.T1=(x,z)=>{const g=wrcRoute(LND.F,()=>1,[[x,z]]);let q;do q=g.next();while(!q.done);const T=q.value.T,k=wrcCell(B.x-LND.S.x,B.z-LND.S.z);let b=1e9;for(const o of [0,1,-1,WRG.w,-WRG.w])b=Math.min(b,T[k+o]===undefined?1e9:T[k+o]);return b};
 R.place=k=>{const c=k==='cape'?LND.side:k,p=LND.at[c];return k==='hut'?[318,221]:[p.x+p.nx*(k==='cape'?20:14),p.z+p.nz*(k==='cape'?20:14)]};
 R.fe=async(w,ord,tide,seed)=>{let s=seed*7919+13;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const pic=async n=>{if(R.pics)await SHOT(R.pics+'_'+String(R.pn++).padStart(2,'0')+'_'+n)};R.go=null;R.brain=()=>{};
  R.tod=0;await R.feast('raft',w,tide[0]);wtdSet(tide[0],tide[1]);R.bumps.length=R.said.length=0;await run(25,()=>LND.st==='lie');await run(25,()=>LND.F&&Math.abs(wrapA(LND.F.wf-WX.loc.wf))<.3);await run(1.6);await pic('start');
  R.brain=()=>{B.reef=WIND.ws>1.05;if(R.slow)B.sheet+=(Math.min(2.6,B.sOpt+1.4)-B.sheet)*.06;else B.sheet+=(B.sOpt-B.sheet)*.03};
  const o={legs:[]},t0=time;let ev=time,gap=0,gapAt='';const L={east:['cape','hut','mill'],west:['mill','hut','cape'],mud:['hut','cape','mill'],near:null}[ord],need={cape:'ymke',hut:'krijn',mill:'auke'};
  for(let n=0;n<4;n++){const b=[...document.querySelectorAll('#lndBar button')].find(q=>/Cast/.test(q.textContent));if(!b){o.end='no cast off '+lndEl.innerText;break}b.click();await run(6,()=>LND.st==='sail');
   let k;if(n===3)k='raft';else if(L)k=L[n];else{const A=Object.keys(need).filter(q=>FST.G[need[q]].s===0).map(q=>[q,R.T1(...R.place(q))]);A.sort((a,b)=>a[1]-b[1]);k=A[0][0]}
   const t1=time;let g=R.place(k),side=LND.side,lit=FST.lit,lampT=0,cur=null;R.go=R.route(g[0],g[1],0);let P=time;
   while(time-t1<420){const X=B.x-LND.S.x,Z=B.z-LND.S.z;if(k==='cape'&&LND.side!==side){side=LND.side;g=R.place(k);R.go=R.route(g[0],g[1],0)}
    // a lamp not far off his way: he goes for it
    if(!cur){const q=FSB.sea.filter(q=>!q.on&&!(q.no>time)).map(q=>({q,d:Math.hypot(q.x-X,q.z-Z),a:Math.abs(wrapA(Math.atan2(-(q.x-X),-(q.z-Z))-B.h)),e:Math.hypot(q.x-g[0],q.z-g[1])})).filter(v=>v.d<75&&v.a<.8&&v.e+v.d<Math.hypot(g[0]-X,g[1]-Z)+30)[0];if(q&&fstAboard().length){cur=q.q;lampT=time;R.go=R.route(cur.x,cur.z,0)}}
    else if(cur.on||time-lampT>25){if(!cur.on)cur.no=time+60;cur=null;R.go=R.route(g[0],g[1],0)}
    if(FST.lit>lit){lit=FST.lit;if(time-ev>gap){gap=time-ev;gapAt=k}ev=time}
    R.slow=k==='hut'&&Math.hypot(X-318,Z-226)<75&&B.speed>3.6;const on=$('bLand').classList.contains('on'),right=k==='cape'?LND.near==='north'||LND.near==='south':LND.near===k;if(on&&right){R.go=null;R.slow=0;$('bLand').click();break}
    if(R.pics&&time-P>22){P=time;await pic(k+(time-t1|0))}
    for(let i=0;i<10;i++)tick();await new Promise(r=>RealTimeout(r,0))}
   if(LND.st!=='in'){o.end='NOT THERE '+[k,B.x-LND.S.x|0,B.z-LND.S.z|0,'v '+B.speed.toFixed(1),'ws '+WIND.ws.toFixed(2)];break}
   if(time-ev>gap){gap=time-ev;gapAt=k}ev=time;o.legs.push(k+' '+(time-t1|0));await run(14,()=>LND.st==='lie');await run(2.2);await pic('at_'+k+'_tod'+(WX.tod*100|0));if(k==='raft'){o.t=Math.round(time-t0);o.tod=WX.tod.toFixed(2);R.cut=1;for(let i=0;i<5;i++){await run(i?5:5.2);await pic('end'+i)}o.cut=CUT.on;await run(14,()=>!CUT.on);R.cut=0;await run(1);o.end='END '+FST.st+' '+lndEl.innerText.replace(/\n+/g,'|');await pic('bar')}}
  return ['wind '+w,ord,'tide '+tide[0]+'>'+(WTD.v/2.2).toFixed(2),o.end,(o.t||0)+' s',o.legs.join(', '),'lamps '+FST.lit,'longest nothing '+(gap|0)+' ('+gapAt+')','tod '+o.tod,'bumps '+R.bumps.length+' '+[...new Set(R.bumps)].slice(0,4).join(';'),'said '+R.said.filter(t=>!/hint|seaPop|^:/.test(t)).join(' / ')].join(' | ')}},process.env.PICS||'');
 const TD={hf:[.1,true],lo:[.9,true],mr:[.5,false]};for(const t of (args[2]||'hf').split(','))for(const w of (args[0]||'225').split(','))for(const q of (args[1]||'near').split(','))console.log(await pg.evaluate(([w,q,t,s])=>R.fe(w,q,t,s),[+w,q,TD[t],+(process.env.SEED||1)]),await pg.evaluate(()=>TEST.errors.splice(0,3).join()))}
if(what==='feastlook'){const [list,w='225',out='out/fe']=args;await pg.evaluate(async w=>{await R.feast('changed',+w)},w);let k=0;
 for(const p of list.split(',')){const r=await pg.evaluate(async([p,n,z0])=>{const [x,z,h,t='45',o='u']=p.split('_');if(z0)cam.z=cam.zw=z0;
  if(/n/.test(o)){LND.s=LND_NEW();FST.mark={}}else{LND.s=Object.assign(LND_NEW(),{j:4,n:3,r:3,w:1,said:'qhkKYQ123b'})}
  fstUndress();WNT.DAY.t=1e9;if(!/[mn]/.test(o))fstDress(true);R.tod=+t/100;if(/[ga]/.test(o))FST.st='go';if(/a/.test(o)){FST.G.tetje.s=2;for(const k of ['ymke','krijn','auke'])FST.G[k].s=1;for(const q of FSB.sea)q.on=q.k=1}FST.tod=+t/100;
  if(/a/.test(o)){FST.trail.length=0;const a=h/100;for(let i=0;i<60;i++)FST.trail.push([+x+Math.sin(a)*2*i,+z+Math.cos(a)*2*i]);for(const b of FST.boats)if(b.k!=='raft')Object.assign(b,{go:true,x:+x+Math.sin(a)*(20+10*(b.i-4)),z:+z+Math.cos(a)*(20+10*(b.i-4)),h:a})}
  R.pin=[BIG.Walland.x+ +x,BIG.Walland.z+ +z,h/100,4];cam.yo=0;for(let i=0;i<110;i++){tick();await new Promise(r=>RealTimeout(r,4))}R.pin[3]=0;await SHOT(n);R.pin=null;return p+' DARK '+DARK.toFixed(2)+' marks '+JSON.stringify(FST.mark)+' '+__R.info.render.calls+' orders '+(__R.info.render.triangles/1e3|0)+'k '+R.said.splice(0).filter(t=>!/hint/.test(t)).join(' / ')},[p,out+'_'+String(k++).padStart(2,'0'),+(process.env.ZOOM||0)]);console.log(r,await pg.evaluate(()=>TEST.errors.splice(0,3).join()))}}
};
