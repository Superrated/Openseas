// what one picture costs on High, against the budget in docs/GRAPHICS-BUDGET.md: every drawing order of a frame, the shadow pictures too.
//   node budget.js <game> [sea,sea] [open,arrive,bay,quay]      out/budget.json
const fs=require('fs');const S={open:{open:1},arrive:{d:150},bay:{d:-8},quay:{d:52}};
const LIM={calls:[120,180],tris:[350e3,500e3]}; // [aim, never above]
(async()=>{const root=process.argv[2];const k=await require('./kit.js')(root,{seed:5,dpr:2});const {pg}=k;await k.go(.5);
const ids=await pg.evaluate(()=>{menuAct('play');SET.quality='high';setApply();LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=8;LOG.story.bookCut=1;CRS.on=false;LOG.story.beat=99;LOG.light.told=1;LOG.light.wrote=9;gateUpdate=function(){};
 window._cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;WISP.cd=1e9;SQ.on=false;ENC.cur&&encEnd(null);while(CUT.on)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}chartOpen=false;$('pnl').style.display='none';if(SEA3.choice)seaChoiceClose();LQ.length=0};
 const gl=__R.getContext();window.GC={on:0,c:0,t:0,rt:0,rtT:0,big:[]};let fb=null;const b=gl.bindFramebuffer.bind(gl);gl.bindFramebuffer=(t,f)=>{fb=f;return b(t,f)};
 const add=(m,n,i)=>{const t=(m===4?n/3:m===5||m===6?n-2:0)*i;GC.c++;GC.t+=t;if(fb){GC.rt++;GC.rtT+=t}};
 for(const [f,g] of [['drawElements',a=>[a[1],1]],['drawArrays',a=>[a[2],1]],['drawElementsInstanced',a=>[a[1],a[4]]],['drawArraysInstanced',a=>[a[2],a[3]]]]){const o=gl[f].bind(gl);gl[f]=(...a)=>{const q=g(a);add(a[0],q[0],q[1]);return o(...a)}}
 return SEACH_IDS.slice()});
const seas=process.argv[3]?process.argv[3].split(','):ids,spots=(process.argv[4]||'open,arrive,bay,quay').split(','),R=[];
for(const sea of seas)for(const n of spots){const s=S[n];const r=await pg.evaluate(async([s,sea])=>{const w=()=>new Promise(r=>setTimeout(r,1));TEST.noRender=true;const I=ISL.filter(e=>seaAt(e.o.x,e.o.z)===sea);if(!I.length)return 'no islands';const main=(I.find(e=>e.o.main)||I[0]);
 if(s.open){let best=null;for(const e of I)for(let a=0;a<6.28;a+=.35)for(const r of [300,450,600]){const x=e.o.x+Math.sin(a)*r,z=e.o.z+Math.cos(a)*r,d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)===sea&&(!best||d>best[0]))best=[d,x,z]}B.x=best[1];B.z=best[2];B.h=.6}
 else{TEST.teleport(main.o.name,{a:.7,d:s.d});B.h+=.32}
 const x0=B.x,z0=B.z,h0=B.h;B.anchor=false;const hold=()=>{_cool();B.x=x0;B.z=z0;B.h=h0;WX.tod=.45};
 if(!s.open)for(let q=0;q<1500&&!(main.lab&&!main.lab.fail);q++){hold();TEST.step(.1);await w()}
 for(let q=0;q<60;q++){hold();TEST.step(.2,{dt:.1});await w()}
 // eight pictures, looking all round: the dearest and the average
 const P=[];for(let q=0;q<8;q++){__cam((q*Math.PI)/4,.04);hold();TEST.step(.034);GC.c=GC.t=GC.rt=GC.rtT=0;TEST.step(.034);P.push([GC.c,GC.t,GC.rt,GC.rtT])}
 const mx=i=>Math.max(...P.map(p=>p[i])),av=i=>P.reduce((a,p)=>a+p[i],0)/P.length;const m=__R.info;
 return {where:s.open?'open water':main.o.name,calls:mx(0),callsAv:Math.round(av(0)),tris:Math.round(mx(1)),trisAv:Math.round(av(1)),shCalls:mx(2),shTris:Math.round(mx(3)),geo:m.memory.geometries,tex:m.memory.textures,prog:m.programs.length,err:TEST.errors.splice(0).slice(0,1)}},[s,sea]).catch(e=>e.message.slice(0,200));
 if(typeof r==='string'){console.log(sea,n,r);continue}const f=(v,l)=>v>l[1]?'OVER':v>l[0]?'high':'ok';R.push({sea,spot:n,...r});console.log(sea.padEnd(7),n.padEnd(7),r.where.padEnd(18),`calls ${r.calls} (av ${r.callsAv}, shadow ${r.shCalls}) ${f(r.calls,LIM.calls)}   tris ${(r.tris/1e3).toFixed(0)}k (av ${(r.trisAv/1e3).toFixed(0)}k, shadow ${(r.shTris/1e3).toFixed(1)}k) ${f(r.tris,LIM.tris)}   shaders ${r.prog}`,r.err[0]||'')}
fs.writeFileSync('out/budget.json',JSON.stringify(R));const over=R.filter(r=>r.calls>LIM.calls[1]||r.tris>LIM.tris[1]);console.log(over.length?'OVER BUDGET: '+over.map(r=>r.sea+' '+r.spot).join(', '):'within budget');await k.end();process.exit(over.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
