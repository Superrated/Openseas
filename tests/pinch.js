// two fingers on the screen: pinch zooms and is remembered; steering plus looking round is not a pinch.  node pinch.js out/game
(async()=>{const k=await require('./kit.js')(process.argv[2]||'out/game',{});const {pg}=k;const c=await pg.context().newCDPSession(pg);
const T=(type,L)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:L.map(([x,y,id])=>({x,y,id}))});
await pg.evaluate(()=>{TEST.noRender=true;TEST.step(.1);menuAct('play');for(let i=0;i<9&&CUT.on;i++)cutNext();LOG.course=1;LOG.ob=99;TEST.step(1)});
const st=()=>pg.evaluate(()=>{TEST.step(1.5);return {want:+cam.zw.toFixed(2),z:+cam.z.toFixed(2),joy:joy.id!==null,look:look.id!==null,yo:+cam.yo.toFixed(2),dist:+Math.hypot(camera.position.x-B.x,camera.position.z-B.z).toFixed(1),saved:SET.zoom}});
const move=async(a,b,n=6)=>{for(let i=1;i<=n;i++)await T('touchMove',a.map((p,q)=>[p[0]+(b[q][0]-p[0])*i/n,p[1]+(b[q][1]-p[1])*i/n,p[2]]))};
const chk=(n,ok,s)=>console.log(ok?'ok  ':'BAD ',n,JSON.stringify(s));let s=await st();chk('start',s.z===1,s);const d1=s.dist;
let A=[[150,500,1],[230,500,2]],Z=[[60,560,1],[330,430,2]];await T('touchStart',[A[0]]);await T('touchStart',A);await move(A,Z);await T('touchEnd',[Z[0]]);await T('touchEnd',[]);s=await st();chk('spread: closer',s.z<.6&&s.dist<d1*.75&&!s.joy&&!s.look&&s.saved===s.want,s);
await T('touchStart',Z);await move(Z,A);await T('touchEnd',[]);await T('touchStart',Z);await move(Z,A);await T('touchEnd',[]);s=await st();chk('pinch: further',s.z>1.8,s);
const z=s.want;await T('touchStart',[[90,500,1]]);await T('touchMove',[[60,500,1]]);await pg.waitForTimeout(450);await T('touchStart',[[60,500,1],[300,400,2]]);await move([[60,500,1],[300,400,2]],[[50,500,1],[220,400,2]]);s=await st();chk('steer and look: no zoom',s.want===z&&s.joy&&s.look,s);await T('touchEnd',[]);s=await st();chk('all let go',!s.joy&&!s.look,s);
await pg.evaluate(()=>{zoomSet(1,true)});console.log('errors',await pg.evaluate(()=>TEST.errors.length));await k.end();process.exit()})()
