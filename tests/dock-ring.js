// docks and casts off at many harbours from many sides.   node dock-ring.js ["name;name"]
(async()=>{const k=await require('./kit.js')('out/robot',{seed:5});const {pg}=k;await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
await pg.evaluate(()=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;SET.hints=false;window.STR=0;inX=()=>STR;CRS.on=false;ENC.cool=1e9;SEV.cd=1e9});
const names=process.argv[2]?process.argv[2].split(';'):await pg.evaluate(()=>['Zoutmond',...ISL.filter(e=>e.o.land!==false&&e.o.name!=='Zoutmond').map(e=>e.o.name).filter((n,i)=>i%5==0).slice(0,7)]);
for(const n of names){const r=await pg.evaluate(async n=>{TEST.noRender=true;const e=ISL.find(e=>e.o.name===n);TEST.teleport(n,{a:0,d:60});for(let i=0;i<80&&!(e.lab&&e.lab.root);i++){while(CUT.on)cutNext();TEST.step(.3,{dt:.1});await new Promise(r=>setTimeout(r,8))}
const j=(e.lms||[]).find(q=>q.id==='jetty'),out=[];if(!j)return n+': no jetty';const ja=Math.atan2(j.z,j.x);
for(const da of [-1.6,-1.1,-.7,-.35,0,.35,.7,1.1,1.6]){const c=Math.cos(ja+da),s=Math.sin(ja+da);let l=170;while(l>10){B.x=e.o.x+c*l;B.z=e.o.z+s*l;B.h=Math.atan2(c,s);B.speed=6;landing=null;findLanding();if(landing&&landing.d<22)break;l-=3}
if(!landing){out.push(da+' none');continue}const dj=Math.hypot(e.o.x+j.x-B.x,e.o.z+j.z-B.z)|0;DOCK.on=false;dockStart(e);out.push(da+(DOCK.J?' JETTY':' bow-in')+' from '+dj+'m len '+(DOCK.len|0)+' T '+DOCK.T.toFixed(1)+' top '+(dockProbe(DOCK.P,.06)[0]|0));
if(da===0){B.x=DOCK.P(1)[0];B.z=DOCK.P(1)[1];B.h=DOCK.h1;DOCK.tied=DOCK.J;HBR.e=e;DOCK.on=false;castOff();out.push('  leaves: '+(DOCK.out.P.length?'len '+dockProbe(DOCK.out.P,.12).map(v=>v|0):'hemmed in')+' turn '+wrapA(DOCK.out.h-DOCK.out.h0).toFixed(1))}
DOCK.out=null;DOCK.tied=null;HBR.e=null;DOCK.on=false}document.body.classList.remove('docking');return n+'\n   '+out.join('\n   ')},n);console.log(r)}
await k.end&&await k.end();process.exit()})()
