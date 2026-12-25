// a .glb in the game: the game's own model and the new one, at sea.   node model.js <game> <slot> <file.glb> ['{"scale":1}']
// pictures: out/model_<slot>_{sea,far,dusk}_{old,new}.png (7.5 m, 30 m, and close by at dusk)
const fs=require('fs');
(async()=>{const [root,slot,file,tune]=process.argv.slice(2);const k=await require('./kit.js')(root,{dpr:2}),{pg}=k;
await pg.evaluate(()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');LOG.course=1;LOG.ob=99;LOG.open=8;TEST.step(.2);gateUpdate=()=>{};const s=document.createElement('style');s.textContent='body>*:not(canvas){visibility:hidden!important}';document.head.append(s)});
// (the live world has no buoys of this kind, only worlds from the editor: put one in open water)
if(slot==='buoy')await pg.evaluate(()=>{if(BUOYS.length)return;const o={id:1,t:'buoy',x:-900,z:700},e=buildBuoy(o);e.o=o;e.g.position.set(o.x,0,o.z);scene.add(e.g);BUOYS.push(e)});
const b64=fs.readFileSync(file).toString('base64');
const sea=(tod,far)=>pg.evaluate(([tod,far])=>{const e=BUOYS[0]||null;if(!e)return;B.x=e.o.x+30;B.z=e.o.z+40;B.speed=0;TEST.noRender=true;for(let i=0;i<8;i++){WX.tod=tod;while(CUT.on)cutNext();TEST.step(.5,{dt:1/20})}
B.x=e.o.x+30;B.z=e.o.z+40;const x=e.o.x,z=e.o.z;window.__aer=[x+far*.75,2.6+far*.1,z+far*.66,x,1.2,z];TEST.noRender=false;WX.tod=tod;TEST.step(.04)},[tod,far]);
const shot=async n=>{await pg.waitForTimeout(400);await pg.screenshot({path:`out/model_${slot}_${n}.png`,timeout:150000})};
const size=()=>pg.evaluate(s=>{const h=(meshyHosts(s)||[])[0];if(!h)return 'none in the world';const g=h.userData.meshyG||h,b=new THREE.Box3().setFromObject(g,true),v=b.getSize(new THREE.Vector3());let t=0;g.traverse(m=>{if(m.isMesh&&m.visible)t+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3});return {size:[v.x,v.y,v.z].map(q=>+q.toFixed(2)),scale:h.userData.meshyG?+h.userData.meshyG.scale.x.toFixed(3):1,y:h.userData.meshyG?+h.userData.meshyG.position.y.toFixed(3):0,tris:Math.round(t)}},slot);
for(const v of ['old','new']){
if(v==='new')await pg.evaluate(async([slot,b,t])=>{const a=Uint8Array.from(atob(b),c=>c.charCodeAt(0));await meshyUse(slot,await meshyParse(a.buffer),'test',t?JSON.parse(t):{},'phone')},[slot,b64,tune]);
console.log(v,JSON.stringify(await size()));
await sea(.42,7.5);await shot('sea_'+v);await sea(.42,30);await shot('far_'+v);await sea(.8,7.5);await shot('dusk_'+v)}
await k.end();process.exit()})()
