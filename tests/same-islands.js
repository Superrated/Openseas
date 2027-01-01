// are the islands of two builds the same, to the last bit? every shape of every island: corners, colours, the ground, landmarks, stacks, bearings.
//   node same-islands.js <game before> <game after>      (from tests/)   PLACES=1: where everything stands to the last bit, and the sum of its colours; not its normals and edges
(async()=>{const go=async root=>{const k=await require('./kit.js')(root,{dpr:1});const r=await k.pg.evaluate(async PL=>{TEST.noRender=true;const out={};
 const h=(s,A)=>{const U=new Uint32Array(A.buffer.slice(A.byteOffset,A.byteOffset+(A.byteLength&~3)));for(let i=0;i<U.length;i++){s=Math.imul(s^U[i],16777619)}return s>>>0};
 for(const e of ISL){let sd=1;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const L=LAB.make(e.o);let s=2166136261,n=0,cs=0;L.root.updateMatrixWorld(true);
  L.root.traverse(m=>{s=h(s,new Float64Array(m.matrixWorld.elements));if(!m.geometry)return;for(const k of Object.keys(m.geometry.attributes).sort()){if(PL&&k!=='position'){if(k==='color')for(const v of m.geometry.attributes[k].array)cs+=v;continue}s=h(s,m.geometry.attributes[k].array);n+=m.geometry.attributes[k].array.length}if(m.geometry.index)s=h(s,m.geometry.index.array);if(m.isInstancedMesh){s=h(s,m.instanceMatrix.array)}});
  const g=[];for(let x=-150;x<=150;x+=3)for(let z=-150;z<=150;z+=3)g.push(L.ground(x,z));s=h(s,new Float64Array(g));
  out[e.o.name]=s+' '+(PL?cs.toPrecision(5)+' ':'')+n+' '+JSON.stringify([L.lms,L.stacks,L.aim,L.finds]).length+' '+h(7,new Float64Array(L.lms.flatMap(q=>[q.x,q.z,q.r]).concat(L.stacks.flatMap(q=>[q.x,q.z,q.r]),(L.aim||[]).map(v=>v||0),L.finds.flatMap(q=>[q.x,q.y,q.z]))));
  L.root.traverse(m=>m.geometry&&m.geometry.dispose());await 0}return out},!!process.env.PLACES);k.pg.context().browser().close();return r};
const a=await go(process.argv[2]),b=await go(process.argv[3]);let d=0;for(const n of new Set([...Object.keys(a),...Object.keys(b)]))if(a[n]!==b[n]){d++;console.log('DIFFERENT',n,a[n],'|',b[n])}
console.log(Object.keys(a).length+' islands, '+d+' different');process.exit(d?1:0)})().catch(e=>{console.error(e);process.exit(1)});
