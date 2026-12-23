// records the score to a file, faster than real time. node music.js <game> <out.wav> <sea> <seconds> [scene: calm|sail|storm|night|tour]
const fs=require('fs');
(async()=>{const [root,out,sea,sec,scene]=process.argv.slice(2);const k=await require('./kit.js')(root,{dpr:1});
await k.pg.exposeFunction('__chunk',b=>fs.appendFileSync(out+'.raw',Buffer.from(b,'base64')));try{fs.unlinkSync(out+'.raw')}catch(e){}
const r=await k.pg.evaluate(async([sea,sec,scene])=>{TEST.noRender=true;const SR=32000,O=new OfflineAudioContext(2,SR*sec,SR);
window.setInterval0=window.setInterval;const tick=musicTick;musicTick=()=>{}; // (only our own clock drives it)
let R=5;Math.random=()=>((R=(R*16807)%2147483647)/2147483647);
AU.C=O;try{SX.C=O}catch(e){}AU.buf=O.createBuffer(1,SR*2,SR);{const d=AU.buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const st={I:0,dark:0,sp:3};seaAt=()=>st.sea||sea;musicMood=()=>{MU.It=st.I;MU.dark=st.dark};musicModeNow=I=>I>.65?'storm':I>.3?'tension':B.speed>4.2?'sail':'calm';gateDepth=()=>-1e9;DOCK.on=false;MU.on=true;MU.sea='none';D.look.music=1;MU.heard={};let w0=0,vmax=0;
const SEAS=['king','witch','drown','murk','ember','sleep','frost'];
for(let t=0.02;t<sec-.2;t+=.18)O.suspend(t).then(()=>{const u=t/sec;st.sp=3;st.I=0;st.dark=0;if(scene==='sail')st.sp=7.5;if(scene==='storm')st.I=u>.3?.85:0;if(scene==='night')st.dark=.9;if(scene==='tour'){st.sea=SEAS[Math.min(6,Math.floor(u*7))];st.sp=(u*7)%1>.55?7:3}
B.speed=st.sp;B.grv=.9;B.anchor=0;
if(typeof tonesWork==='function'){const a=performance.now();while((TONE.job||TONE.queue.length)&&t>.1&&tonesWork(400));w0+=performance.now()-a}
tick();vmax=Math.max(vmax,MU.voices.length);O.resume()});
const t0=performance.now();const b=await O.startRendering();const el=performance.now()-t0;const L=b.getChannelData(0),Q=b.getChannelData(1),n=L.length;const I16=new Int16Array(n*2);let pk=0;for(let i=0;i<n;i++){pk=Math.max(pk,Math.abs(L[i]),Math.abs(Q[i]));I16[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;I16[2*i+1]=Math.max(-1,Math.min(1,Q[i]))*32767}
const u8=new Uint8Array(I16.buffer);for(let i=0;i<u8.length;i+=300000){let s='';const c=u8.subarray(i,i+300000);for(let j=0;j<c.length;j+=8000)s+=String.fromCharCode.apply(null,c.subarray(j,j+8000));await __chunk(btoa(s))}
return {peak:+pk.toFixed(3),renderMs:Math.round(el-w0),makeMs:Math.round(w0),pads:typeof TONE!=='undefined'?Object.keys(TONE.pads).join(' '):'',part:MU.part}},[sea,+sec,scene||'calm']);
console.log(sea,scene||'calm',JSON.stringify(r));
require('child_process').execSync(`ffmpeg -y -loglevel error -f s16le -ar 32000 -ac 2 -i ${out}.raw ${out} && rm ${out}.raw`);await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
