// the river island by itself, from set places: the mouth, the sandbar, the narrows, the fallen tree, the pool and the stone, and from the air (seconds).
//   node river-look.js [out/game] [tag] [Krommekil]        out/<tag>_0.jpg ...
(async()=>{const [root='out/game',tag='rl',name='Krommekil']=process.argv.slice(2);const k=await require('./kit.js')(root,{dpr:1});const {pg}=k;await pg.setViewportSize({width:640,height:480});await k.go(.5);
const r=await pg.evaluate(n=>{const e=ISL.find(e=>e.o.name===n),L=LAB.make(e.o),I=L.inside;if(!I||I.kind!=='river')return null;
 const S=new THREE.Scene();S.background=new THREE.Color('#9fc4d8');S.fog=scene.fog;S.add(L.root);S.add(new THREE.HemisphereLight(0xcfe4e4,0x54706c,1.1));const d=new THREE.DirectionalLight(0xffe2b0,2.2);d.position.set(60,45,90);S.add(d);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#3f8f9a'}));S.add(w);
 const c=new THREE.PerspectiveCamera(60,4/3,.3,3000),out=[],P=(t,u)=>{const a=RV.pt(I,t,[0,0]),b=RV.pt(I,t+.004,[0,0]),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,g=I.aw+I.dir*I.sweep*t,o=Math.cos(g)*-dz+Math.sin(g)*dx>0?1:-1;return [a[0]-dz*u*o,a[1]+dx*u*o]};
 // [from t, across, eye height, to t, across, look height]
 for(const [t0,u0,y0,t1,u1,y1] of [[1.08,0,3.5,.95,0,3],[.9,-4,3.5,.8,0,2],[.6,0,3.5,.5,0,4],[.36,-3,3.5,.27,3,1.5],[.1,0,3.5,.0,-8,6],[.04,4,3,null,0,4.5]]){const p=P(t0,u0),q=t1===null?I.mark:P(t1,u1);c.position.set(p[0],y0,p[1]);c.lookAt(q[0],y1,q[1]);__R.setSize(640,480,false);__R.render(S,c);out.push(document.getElementById('gl').toDataURL('image/jpeg',.92))}
 for(const a of [.6,3.7]){c.position.set(Math.cos(a)*330,150,Math.sin(a)*330);c.lookAt(0,0,0);__R.render(S,c);out.push(document.getElementById('gl').toDataURL('image/jpeg',.92))}
 return out},name);
if(!r)console.log('no river on '+name);else r.forEach((u,i)=>require('fs').writeFileSync(`out/${tag}_${i}.jpg`,Buffer.from(u.split(',')[1],'base64')));await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
