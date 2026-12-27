// the stone at the end of the gorge, close by, on the island by itself (seconds).   node inside-stone.js [out/game] [tag] [Oudezand]
(async()=>{const [root='out/game',tag='stone',name='Oudezand']=process.argv.slice(2);const k=await require('./kit.js')(root,{dpr:1});const {pg}=k;await pg.setViewportSize({width:640,height:480});await k.go(.5);
const r=await pg.evaluate(n=>{const e=ISL.find(e=>e.o.name===n),L=LAB.make(e.o),I=L.inside;if(!I)return null;
 const S=new THREE.Scene();S.background=new THREE.Color('#8fa9a4');S.fog=scene.fog;S.add(L.root);S.add(new THREE.HemisphereLight(0xcfe4e4,0x54706c,1.1));const d=new THREE.DirectionalLight(0xffe2b0,2.2);d.position.set(60,45,90);S.add(d);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2f6b68'}));S.add(w);
 const c=new THREE.PerspectiveCamera(50,4/3,.3,3000),ca=Math.cos(I.a),sa=Math.sin(I.a),P=(r,u)=>[ca*r+sa*u,sa*r-ca*u],out=[];
 for(const [r,u,y,ly,rl] of [[I.rin+11,1.5,3.2,4.4,I.rin+3],[I.rin+7.5,.8,4.2,4.6,I.rin+3],[I.rout+22,6,5,7,I.rout-10],[I.rin+20,-3,2.5,4,I.rin+3]]){const p=P(r,u),q=P(rl,0);c.position.set(p[0],y,p[1]);c.lookAt(q[0],ly,q[1]);__R.setSize(640,480,false);__R.render(S,c);out.push(document.getElementById('gl').toDataURL('image/jpeg',.92))}return out},name);
if(!r){console.log('no water inside '+name)}else r.forEach((u,i)=>require('fs').writeFileSync(`out/${tag}_${i}.jpg`,Buffer.from(u.split(',')[1],'base64')));await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
