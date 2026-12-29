// what a picture costs round a large island: 30 m off its coast, every so many metres, eight ways to look, High, shadow pictures too.
//   node big-budget.js <game> <island> [step in metres 180]
(async()=>{const [root,name,step='180']=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:2});const {pg}=k;await k.go(.5);
const n=await pg.evaluate(async([name,step])=>{await shapesLoad();bigAdd(name);bigFull(name);menuAct('play');SET.quality='high';setApply();LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=8;LOG.story.bookCut=1;CRS.on=false;LOG.story.beat=99;encStart=function(){};gateUpdate=function(){};
 window._cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;WISP.cd=1e9;SQ.on=false;while(CUT.on)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}};
 const gl=__R.getContext();window.GC={c:0,t:0};const add=(m,n,i)=>{GC.c++;GC.t+=(m===4?n/3:m===5||m===6?n-2:0)*i};
 for(const [f,g] of [['drawElements',a=>[a[1],1]],['drawArrays',a=>[a[2],1]],['drawElementsInstanced',a=>[a[1],a[4]]],['drawArraysInstanced',a=>[a[2],a[3]]]]){const o=gl[f].bind(gl);gl[f]=(...a)=>{const [n,i]=g(a);add(a[0],n,i);return o(...a)}}
 window.CC=BIG_AT[name].C;return Math.floor(CC.len/step)},[name,+step]);let A=[];
for(let i=0;i<n;i++){const r=await pg.evaluate(async([name,i,n])=>{TEST.noRender=true;const w=()=>new Promise(r=>setTimeout(r,1)),B1=BIG[name],q=Math.floor(i/n*CC.O.length),x=B1.x+CC.O[q][0]+CC.NR[q][0]*30,z=B1.z+CC.O[q][1]+CC.NR[q][1]*30;if(groundH(x,z)>-1)return null;const hold=()=>{_cool();B.x=x;B.z=z;B.speed=0;WX.tod=.45};
 let ms=0;for(let t=0;t<1500;t++){hold();TEST.step(.2,{dt:.1});await w();if(t>12&&!LABQ.job&&!UPQ.q.length&&!LEVEL.f&&!ISL.some(e=>e.o.big&&!e.lab&&partFar(e,x,z)<200))break}
 const P=[];for(let q=0;q<8;q++){__cam(q*Math.PI/4,.04);hold();TEST.step(.034);GC.c=GC.t=0;TEST.step(.034);P.push([GC.c,GC.t])}
 const near=ISL.filter(e=>e.o.big&&e.lvl===2);return{at:BIG[name].parts[BIG_AT[name].at(CC.O[q][0],CC.O[q][1])].name,near:near.length,built:ISL.filter(e=>e.lab&&e.lab.root).length,ms:Math.max(0,...near.map(e=>e.lab.ms)),c:Math.max(...P.map(p=>p[0])),t:Math.max(...P.map(p=>p[1]))/1e3|0,ta:P.reduce((a,p)=>a+p[1],0)/8e3|0,mem:__R.info.memory.geometries}},[name,i,n]);
 if(r){A.push(r);console.log(r.at.padEnd(16),'near parts',r.near,'built',r.built,' orders max',r.c,' thousand triangles max',r.t,'average',r.ta,' slowest build',r.ms,'ms')}}
console.log('worst: orders',Math.max(...A.map(r=>r.c)),' thousand triangles',Math.max(...A.map(r=>r.t)));await k.end();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
