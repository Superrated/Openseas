// the tune of the feast (js/play/walland-feast.js) rendered to a file, a part joining every 9 seconds, with its loudness beside that of the score:  node feast-tune.js <game> <out.wav>
const fs=require('fs');
(async()=>{const [root,out]=process.argv.slice(2),sec=54;const k=await require('./kit.js')(root,{dpr:1});
await k.pg.exposeFunction('__chunk',b=>fs.appendFileSync(out+'.raw',Buffer.from(b,'base64')));try{fs.unlinkSync(out+'.raw')}catch(e){}
const r=await k.pg.evaluate(async sec=>{TEST.noRender=true;await shapesLoad();bigAdd("Walland");const SR=32000,O=new OfflineAudioContext(2,SR*sec,SR);const tick=musicTick;musicTick=()=>{};
AU.C=O;try{SX.C=O}catch(e){}AU.buf=O.createBuffer(1,SR*2,SR);{const d=AU.buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
seaAt=()=>'king';musicMood=()=>{MU.It=0;MU.dark=.2};musicModeNow=()=>'sail';DOCK.on=false;MU.on=true;MU.sea='none';D.look.music=undefined;MU.heard={king:1};B.cap=0;
const G=FST.G,X=FST.RAFT[0],Z=FST.RAFT[1],log=[];
for(let t=0.02;t<sec-.2;t+=.18)O.suspend(t).then(()=>{const s=Math.floor(t/9);B.speed=6;B.x=FST.S.x+(s===5?X:X+900);B.z=FST.S.z+Z;FST.st=s?'go':'';FST.up={raft:1};G.tetje.s=s===1?1:0;G.ymke.s=s>1?1:0;G.krijn.s=s>2?1:0;G.auke.s=s>3?1:0;if(s===5)for(const k of ['ymke','krijn','auke'])G[k].s=2;
 if(typeof tonesWork==='function'){while((TONE.job||TONE.queue.length)&&t>.1&&tonesWork(400));}
 tick();fstTune(.18,B.x-FST.S.x,B.z-FST.S.z);O.resume()});
const b=await O.startRendering(),L=b.getChannelData(0),Q=b.getChannelData(1),n=L.length,I16=new Int16Array(n*2);let pk=[];const rms=[];for(let s=0;s<6;s++){let a=0,p=0;const i0=(s*9+2)*SR,i1=Math.min(n,(s*9+9)*SR);for(let i=i0;i<i1;i++){a+=L[i]*L[i]+Q[i]*Q[i];p=Math.max(p,Math.abs(L[i]),Math.abs(Q[i]))}rms.push(+(10*Math.log10(a/2/(i1-i0))).toFixed(1));pk.push(+p.toFixed(2))}
for(let i=0;i<n;i++){I16[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;I16[2*i+1]=Math.max(-1,Math.min(1,Q[i]))*32767}
const u8=new Uint8Array(I16.buffer);for(let i=0;i<u8.length;i+=300000){let s='';const c=u8.subarray(i,i+300000);for(let j=0;j<c.length;j+=8000)s+=String.fromCharCode.apply(null,c.subarray(j,j+8000));await __chunk(btoa(s))}
return {parts:'score only | Tetje | Ymke | + Krijn | + Auke | the raft',dB:rms,peak:pk,voices:Object.keys(TONE.one).join(' ')}},sec);console.log(JSON.stringify(r));
require('child_process').execSync(`ffmpeg -y -loglevel error -f s16le -ar 32000 -ac 2 -i ${out}.raw ${out} && rm ${out}.raw`);await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
