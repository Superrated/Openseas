// step 1: every island as the game builds it, its triangles written to <dir>/<n>.bin (9 floats place, 3 colour, 1 kind: 0 plain, 1 a window lit at night)
// node tools/far-bake/export.js <game> <dir> [name,...]
(async()=>{const fs=require('fs'),[root,dir,only]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const k=await require('../../tests/kit.js')(root,{dpr:1}),pg=k.pg;
const SHP=process.env.SHAPES;
// (a large island is looked at from 90 m on in its middle form: the shade under trees and houses and in the hollows goes along, and the sun's shadows, the more the longer they lie there in the course of a day: a wall to the north is always in the shade)
await pg.evaluate(()=>{window.bakeShade=(R,L,o)=>{for(const _ of islandShade(R,L,o));R.traverse(m=>{const g=m.geometry,S=g&&g.attributes.aSh,C=g&&g.attributes.color;if(!S||!C)return;const N=g.attributes.normal;for(let i=0;i<C.count;i++){const w=1,s0=(S.getX(i)*.5+S.getY(i)+S.getZ(i)+S.getW(i)*.5)/3,s=s0*s0*.85;C.setXYZ(i,C.getX(i)*w*(1-.56*s),C.getY(i)*w*(1-.5*s),C.getZ(i)*w*(1-.26*s))}})}});const L=await pg.evaluate(async sh=>{TEST.noRender=true;TEST.step(.1);if(sh){window.BIG_FRESH=1;await shapesLoad();ISL=SHAPES_TRY.concat(Object.keys(BIG).flatMap(bigObjs)).map(q=>({o:shapeObj(q)}))}return ISL.map(e=>e.o.place||e.o.name)},SHP);const meta=[];
if(SHP)fs.writeFileSync(dir+'/big.json',JSON.stringify(await pg.evaluate(()=>{const R={};for(const n in BIG){const B2=bigFull(n),H=8,x0=B2.C.x0-60,z0=B2.C.z0-60,w=Math.ceil((B2.C.x1-B2.C.x0+120)/H)+2,h=Math.ceil((B2.C.z1-B2.C.z0+120)/H)+2,D=[],Y=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i*H,z=z0+j*H,d=B2.d(x,z);D.push(Math.max(-127,Math.min(127,Math.round(d))));Y.push(d>-6?Math.max(0,Math.min(255,Math.round(B2.y(x,z)*4))):0)}
 R[n]=Object.assign(bigBase(n),{x0,z0,w,h,H,d:D,y:Y,o:B2.C.O.filter((_,i)=>i%5===0).flatMap(p=>[Math.round(p[0]*10),Math.round(p[1]*10)])})}return R})));
const RUNS=[];for(let i=0;i<L.length;i++){const big=SHP&&await pg.evaluate(i=>!!ISL[i].o.big,i);const own=big&&await pg.evaluate(i=>(ISL[i].o.dials.part||{}).net,i);RUNS.push(...(big?[[i,+process.env.NET||own||6.8,'m'],[i,14,'f']]:[[i,0,'']]))}
const ONLY=process.env.ONLY; // (one large island: the others keep what they have)
for(const [i,net,tag] of RUNS){if(ONLY&&!await pg.evaluate(([i,n])=>ISL[i].o.big===n,[i,ONLY]))continue;if(only&&!only.split(',').includes(L[i]))continue;
const r=await pg.evaluate(([i,net])=>{window.LAB_NET=net||undefined;const e=ISL[i],o=e.o,B0=LAB.make(o),R=B0.root;if(net)bakeShade(R,B0,o);R.updateMatrixWorld(true);const out=[],v=new THREE.Vector3(),inv=new THREE.Matrix4();const skip=new Set();
for(const b of B0.anim.birds||[])skip.add(b.m);for(const f of B0.anim.foam||[])skip.add(f.m);for(const s of B0.anim.smoke||[])for(const p of s.p)skip.add(p.m);
const say=[];(function walk(m){if(skip.has(m)||!m.visible||m===B0.anim.beam||(m.userData&&(m.userData.near||m.userData.critter)))return;
if(m.isMesh&&!m.isSkinnedMesh&&m.material!==folkMat()&&(!m.material.transparent||(B0.anim.falls||[]).includes(m.material))){const g=m.geometry,P=g.attributes.position,C=g.attributes.color,I=g.index,n=I?I.count:P.count,fall=(B0.anim.falls||[]).includes(m.material),mc=fall?new THREE.Color('#e4f1f4'):m.material.color||new THREE.Color(1,1,1),lit=m.material===B0.anim.win||((o.reg==='murk'||o.reg==='ember')&&m.material===WITCH_LIT)?1:0;
const at=m.isInstancedMesh?[...Array(m.count)].map((_,q)=>{const x=new THREE.Matrix4();m.getMatrixAt(q,x);return x.premultiply(m.matrixWorld)}):[m.matrixWorld];
for(const M of at)for(let t=0;t<n;t+=3){let cr=0,cg=0,cb=0;const NM=g.attributes.normal,q0=I?I.getX(t):t,mk=net&&NM&&NM.getX(q0)**2+NM.getY(q0)**2+NM.getZ(q0)**2>2.2?.25:0;for(let j=0;j<3;j++){const q=I?I.getX(t+j):t+j;v.fromBufferAttribute(P,q).applyMatrix4(M);out.push(v.x,v.y,v.z);if(C&&!fall){cr+=C.getX(q)/3;cg+=C.getY(q)/3;cb+=C.getZ(q)/3}else cr=cg=cb=1}if(net&&m.userData.net)out.push(cr*mc.r,cg*mc.g,cb*mc.b,2);else if(lit)out.push(cr,cg,cb,1);else out.push(cr*mc.r,cg*mc.g,cb*mc.b,mk)}}
m.children.forEach(walk)})(R);
const F=new Float32Array(out),U=new Uint8Array(F.buffer);let s='';for(let q=0;q<U.length;q+=32768)s+=String.fromCharCode.apply(null,U.subarray(q,q+32768));
const sig=FAR_SIG(o);R.traverse(m=>m.geometry&&m.geometry.dispose());
return {b:btoa(s),name:o.name,big:!!o.big,main:!!o.main,sig,len:B0.form?B0.form.len:0,lms:B0.lms,stacks:B0.stacks,n:F.length/13}},[i,net]);if(tag==='f')r.sig+='|far';
fs.writeFileSync(`${dir}/${i}${tag}.bin`,Buffer.from(r.b,'base64'));delete r.b;r.i=i+tag;meta.push(r);console.log(i,r.name,r.n)}
fs.writeFileSync(`${dir}/meta.json`,JSON.stringify(meta));process.exit()})()
