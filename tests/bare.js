// islands by themselves on a flat sea, quickly (seconds each): for judging a shape while you build it.
// node bare.js <game> <tag> "<name>;<name>" [angles from the landing] [distance] [camera height] [look height]
(async()=>{const [root,tag,names,ang='0.15,2.6',dist='110',ch='14',lh='16']=process.argv.slice(2);const k=await require('./kit.js')(root,{dpr:1});const {pg}=k;await pg.setViewportSize({width:640,height:480});await k.go(.5);
for(const n of names.split(';')){const r=await pg.evaluate(([n,ang,dist,ch,lh])=>{const e=ISL.find(e=>e.o.name===n),t=performance.now();let L;try{L=LAB.make(e.o)}catch(x){return {err:x.stack.slice(0,500)}}
 const ms=Math.round(performance.now()-t);let tr=0;L.root.traverse(m=>{if(m.geometry&&m.visible){const g=m.geometry;tr+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)}});
 const S=new THREE.Scene();S.background=new THREE.Color('#8fa9a4');S.fog=scene.fog;S.add(L.root);S.add(new THREE.HemisphereLight(0xcfe4e4,0x54706c,1.1));const d=new THREE.DirectionalLight(0xffe2b0,2.2);d.position.set(60,45,90);S.add(d);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2f6b68'}));S.add(w);
 const c=new THREE.PerspectiveCamera(50,4/3,1,3000),th0=LAB.settingsFor(e.o).aim,th=(L.aim||[th0||0])[0],out=[];
 for(const a of ang.split(',')){const q=th+ +a,D=+dist+e.o.r*.62;c.position.set(Math.cos(q)*D,+ch,Math.sin(q)*D);c.lookAt(0,+lh,0);__R.setSize(640,480,false);__R.render(S,c);out.push(document.getElementById('gl').toDataURL('image/jpeg',.9))}
 return {ms,tr:Math.round(tr),keys:Object.keys(L).join(' '),out}},[n,ang,dist,ch,lh]);
 if(r.err){console.log(n,r.err);continue}r.out.forEach((u,i)=>require('fs').writeFileSync(`out/${tag}_${n.replace(/[^\w]/g,'')}_${i}.jpg`,Buffer.from(u.split(',')[1],'base64')));console.log(n,r.ms+'ms',r.tr,r.keys)}
await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
