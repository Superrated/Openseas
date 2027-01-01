// the night run round Walland (js/play/walland-night.js, a tryout). Called by walland-landings.js, from tests/, after prep.sh; out/robot
//   node walland-landings.js dark  <list> [windFrom] [out/x]      phone pictures: x_z_h[_what]  what: b the beam on him, b-2 two seconds before, pNN the patrol NN m ahead (pNNs: her lantern on him), c cradle aboard
module.exports=async(pg,what,args)=>{
await pg.evaluate(()=>{R.ready=async()=>{for(let i=0;i<900&&!(WNG.P&&WNB.T&&WTC.made);i++){tick();await new Promise(r=>RealTimeout(r,1))}};
 R.night=async(k,w)=>{wallandNight(k);for(let i=0;i<30;i++){tick();await new Promise(r=>RealTimeout(r,2))}windFrom(w);R.tod=.92;await R.ready()};});
if(what==='dark'){const [list,w='200',out='out/nt']=args;await pg.evaluate(async w=>{await R.night('cape',+w)},w);let k=0;
 for(const p of list.split(',')){const [x,z,h,o='']=p.split('_');const r=await pg.evaluate(async([x,z,h,o,n])=>{
  LND.s.n=/c/.test(o)?1:0;LND.s.cloth=/y/.test(o)?1:0;WNH.on&&wntGone();TER.lamp=LND.s.n?0:1;const S=LND.S;await put(x,z,h/100,60);R.pin=[B.x,B.z,B.h,/s0/.test(o)?0:4];
  const P=o.match(/p(\d+)(s?)(m?)/);if(P){const a=B.h+(P[3]?.25:-.12),d=+P[1];LND.s.n=1;wntPut('patrol',1,1);WNH.x=x-Math.sin(a)*d;WNH.z=z-Math.cos(a)*d;WNH.h=a+Math.PI+(P[2]?0:.5);if(P[2])WNH.mode='chase',WNH.last=[x,z],WNH.lk=1;for(let i=0;i<14;i++)tick();}
  const b=o.match(/b(-?[\d.]*)/);if(b){const dx=x-LND.LAMP[0],dz=z-LND.LAMP[2],a=Math.atan2(dz,dx)-(+(b[1]||0))*-.42*-1;let g=0;while(Math.abs(wrapA(WNB.ba-a))>.03&&g++<900)tick(1/50)}
  await SHOT(n);R.pin=null;return [x,z,o,'lit '+(WNB.lit||0).toFixed(2),'table '+(wntBeamIn(x,z)===null?'dark':'open'),WNH.on?'patrol '+WNH.mode+' '+(WNH.d|0)+' clear '+WNH.clear:'',R.said.splice(0).filter(t=>!/hint/.test(t)).join('/')].join(' ')},[+x,+z,+h,o,out+'_'+k++]);console.log(r)}}
};
