// step 1: every island as the game builds it, its triangles written to <dir>/<n>.bin (9 floats place, 3 colour, 1 kind: 0 plain, 1 a window lit at night)
// node tools/far-bake/export.js <game> <dir> [name,...]
(async()=>{const fs=require('fs'),[root,dir,only]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const k=await require('../../tests/kit.js')(root,{dpr:1}),pg=k.pg;
const L=await pg.evaluate(sh=>{TEST.noRender=true;TEST.step(.1);if(sh){shapesAdd();window.BGO=Object.keys(BIG).flatMap(bigObjs).map(q=>({o:Object.assign({t:'island',rough:.7,cliff:.3,trees:.55,pal:'green',land:true,reg:'king',main:false},q)}));const _=ISL;ISL=_.concat(BGO)}return ISL.map(e=>e.o.name)},process.env.SHAPES);const meta=[];const SHN=process.env.SHAPES&&await pg.evaluate(()=>ISL.filter(e=>e.o.form).map(e=>e.o.name));
for(let i=0;i<L.length;i++){if(SHN&&!SHN.includes(L[i]))continue;if(only&&!only.split(',').includes(L[i]))continue;
const r=await pg.evaluate(i=>{const e=ISL[i],o=e.o,B0=LAB.make(o),R=B0.root;R.updateMatrixWorld(true);const out=[],v=new THREE.Vector3(),inv=new THREE.Matrix4();const skip=new Set();
for(const b of B0.anim.birds||[])skip.add(b.m);for(const f of B0.anim.foam||[])skip.add(f.m);for(const s of B0.anim.smoke||[])for(const p of s.p)skip.add(p.m);
const say=[];(function walk(m){if(skip.has(m)||!m.visible||m===B0.anim.beam||(m.userData&&(m.userData.near||m.userData.critter)))return;
if(m.isMesh&&!m.isSkinnedMesh&&m.material!==folkMat()&&(!m.material.transparent||(B0.anim.falls||[]).includes(m.material))){const g=m.geometry,P=g.attributes.position,C=g.attributes.color,I=g.index,n=I?I.count:P.count,fall=(B0.anim.falls||[]).includes(m.material),mc=fall?new THREE.Color('#e4f1f4'):m.material.color||new THREE.Color(1,1,1),lit=m.material===B0.anim.win||((o.reg==='murk'||o.reg==='ember')&&m.material===WITCH_LIT)?1:0;
const at=m.isInstancedMesh?[...Array(m.count)].map((_,q)=>{const x=new THREE.Matrix4();m.getMatrixAt(q,x);return x.premultiply(m.matrixWorld)}):[m.matrixWorld];
for(const M of at)for(let t=0;t<n;t+=3){let cr=0,cg=0,cb=0;for(let j=0;j<3;j++){const q=I?I.getX(t+j):t+j;v.fromBufferAttribute(P,q).applyMatrix4(M);out.push(v.x,v.y,v.z);if(C&&!fall){cr+=C.getX(q)/3;cg+=C.getY(q)/3;cb+=C.getZ(q)/3}else cr=cg=cb=1}if(lit)out.push(cr,cg,cb,1);else out.push(cr*mc.r,cg*mc.g,cb*mc.b,0)}}
m.children.forEach(walk)})(R);
const F=new Float32Array(out),U=new Uint8Array(F.buffer);let s='';for(let q=0;q<U.length;q+=32768)s+=String.fromCharCode.apply(null,U.subarray(q,q+32768));
const sig=FAR_SIG(o);R.traverse(m=>m.geometry&&m.geometry.dispose());
return {b:btoa(s),name:o.name,big:!!o.big,main:!!o.main,sig,len:B0.form?B0.form.len:0,lms:B0.lms,stacks:B0.stacks,n:F.length/13}},i);
fs.writeFileSync(`${dir}/${i}.bin`,Buffer.from(r.b,'base64'));delete r.b;r.i=i;meta.push(r);console.log(i,r.name,r.n)}
fs.writeFileSync(`${dir}/meta.json`,JSON.stringify(meta));process.exit()})()
