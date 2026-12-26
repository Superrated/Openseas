// stage 6: every portrait of the harbours, and the islanders at home from close by.   node folk-faces.js <game> [place:where,...]   -> out/faces.png, out/home_*.jpg   OLD=1 the old people
(async()=>{const k=await require('./kit.js')(process.argv[2],{seed:5,dpr:1.5});const {pg}=k;await k.go(1);if(process.env.OLD)await pg.evaluate(()=>{BAKE.off=true});
const r=await pg.evaluate(()=>{const L=[...Object.keys(CAST_DEF),...[...Array(14).keys()].map(i=>({seed:i*37+5,she:i%2}))],c=document.createElement('canvas');c.width=7*200;c.height=4*200;const x=c.getContext('2d'),er=[];L.forEach((w,i)=>{try{const o=faceMake(w,'#7f9bb0');x.drawImage(o[0],(i%7)*200,(i/7|0)*200,196,196)}catch(e){er.push(e.message)}});return [c.toDataURL('image/png'),er]});
require('fs').writeFileSync('out/faces.png',Buffer.from(r[0].split(',')[1],'base64'));console.log(r[1]);
await pg.evaluate(()=>{TEST.noRender=true;menuAct('play');SET.quality='high';setApply();LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=8;CRS.on=false;LOG.story.beat=99;LOG.story.bookCut=1;gateUpdate=()=>{};const s=document.createElement('style');s.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(s)});
for(const n of (process.argv[3]||'Zoutmond').split(',')){const e=await pg.evaluate(async n=>{const e=ISL.find(e=>e.lab===n||e.name===n||(e.o&&e.o.name===n));if(!e)return [...new Set(ISL.map(e=>e.name||e.lab||e.o.name))].join();const cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=WISP.cd=1e9;while(CUT.on)cutNext();SPG.on=false;MENU.paused=false;WX.tod=.42};
 B.x=e.o.x+e.o.r+60;B.z=e.o.z;B.speed=0;B.anchor=true;for(let i=0;i<60;i++){cool();TEST.step(.2,{dt:.1});await new Promise(r=>setTimeout(r,20))}
 const S=[];scene.traverse(m=>{if(m.isMesh&&m.geometry.attributes.aLive&&m.visible){m.updateMatrixWorld();const a=m.geometry.attributes.aLive.array,v=new THREE.Vector3();const s=new Map();for(let i=0;i<a.length;i+=4){const key=a[i]+','+a[i+2];if(!s.has(key)){v.set(a[i],a[i+1],a[i+2]).applyMatrix4(m.matrixWorld);s.set(key,[v.x,v.y,v.z,(a[i+3]%10)])}}for(const q of s.values())S.push(q)}});
 // the closest group of them
 const near=S.map(p=>[p,S.filter(q=>Math.hypot(q[0]-p[0],q[2]-p[2])<7)]).filter(q=>Math.hypot(q[0][0]-e.o.x,q[0][2]-e.o.z)<e.o.r*1.5).sort((a,b)=>b[1].length-a[1].length);if(!near[0])return 'nobody of '+S.length;
 const L=near[0][1],c=[0,1,2].map(i=>L.reduce((a,q)=>a+q[i],0)/L.length);window._c=c;window._n=[S.length,L.length];return null},n);
 if(e){console.log(n,e);continue}
 for(const [i,a] of [.3,1.9,3.5,5.1].entries()){await pg.evaluate(a=>{const c=_c;window.__aer=[c[0]+Math.sin(a)*8.5,c[1]+3.2,c[2]+Math.cos(a)*8.5,c[0],c[1]+.8,c[2]];TEST.noRender=false;TEST.step(.04);TEST.step(.04);TEST.noRender=true;__R.getContext().finish()},a);await pg.screenshot({path:`out/home_${n}_${i}.jpg`,type:'jpeg',quality:88,timeout:150000})}
 console.log(n,await pg.evaluate(()=>[_n,TEST.errors.slice(0,2)]))}
await k.end();process.exit()})()
