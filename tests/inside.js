// the island you sail into (play/inside.js): a robot goes in under the arch, up to the stone, turns and comes out again, with the wind from four sides.
// It lists how long each leg took, her speed, the bumps, whether the camera ever hung over rock (over the low ledge it may), whether Dock showed inside, and what was said.
//   node inside.js [out/robot] [tag] [Oudezand] [pics|nopics] [wind directions, degrees: 0,90,180,270]      (run from tests/, after prep.sh)
(async()=>{const [root='out/robot',tag='in',name='Oudezand',pics='pics',winds='0,90,180,270']=process.argv.slice(2);
const k=await require('./kit.js')(root,{seed:5,dpr:1.25});const {pg}=k;await pg.setViewportSize({width:412,height:860});await k.go(2);await pg.evaluate(()=>menuAct('play'));await k.go(2);
const ok=await pg.evaluate(async name=>{LOG.course=1;LOG.ob=99;LOG.visited={Zoutmond:1};LOG.open=8;CRS.on=false;TEST.noRender=true;ENC.cool=SEV.cd=1e9;
 const e=TEST.teleport(name,{a:0,d:60});for(let i=0;i<400&&!(e.lab&&e.lab.root);i++){while(CUT.on)cutNext();TEST.step(.3,{dt:.1});await new Promise(r=>setTimeout(r,8))}
 if(!e.lab||!e.lab.inside)return null;
 window.IN={e,I:e.lab.inside,bumps:0,at:[],leg:'',said:[],wp:null};const _b=bump;bump=function(){if(B.hitCd<0&&B.speed>1.2){IN.bumps++;IN.at.push(IN.leg+' '+(Math.hypot(B.x-IN.e.o.x,B.z-IN.e.o.z)|0)+'m')}return _b.apply(this,arguments)};
 const _s=say;say=function(w,t){IN.said.push(t);return _s.apply(this,arguments)};
 const _x=inX;inX=function(){const G=IN.wp;if(!G)return _x();const er=wrapA(Math.atan2(-(G[0]-B.x),-(G[1]-B.z))-B.h);return Math.abs(er)<.03?0:clamp(-er*2.2,-1,1)};
 return {rin:+IN.I.rin.toFixed(1),rout:+IN.I.rout.toFixed(1),gate:IN.I.gate.map(v=>+v.toFixed(1))}},name);
if(!ok){console.log(name+': no water inside');await k.end();process.exit(1)}console.log(name,JSON.stringify(ok));
const shot=async n=>{if(pics!=='pics')return;await pg.evaluate(()=>{TEST.noRender=false;TEST.step(.034);});await pg.waitForTimeout(120);await pg.evaluate(()=>TEST.step(.02));await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000});await pg.evaluate(()=>{TEST.noRender=true})};
let bad=0;
for(const wd of winds.split(',')){
 // the legs: [name, along the gorge from the island's middle, across, how near counts as there]
 const legs=await pg.evaluate(wd=>{const I=IN.I;while(CUT.on)cutNext();for(let q=0;q<9&&SPG.on;q++)spgNext();if(RACE.state!=='none')RACE.state='none';D.sail.windDir=+wd;D.sail.windWander=0;WX.tod=.46;IN.bumps=0;const ca=Math.cos(I.a),sa=Math.sin(I.a),P=(r,u)=>[IN.e.o.x+ca*r+sa*u,IN.e.o.z+sa*r-ca*u];
  const g=Math.hypot(I.gate[0],I.gate[1]);IN.P=P;[B.x,B.z]=P(I.rout+34,5);B.h=Math.atan2(-(P(g,0)[0]-B.x),-(P(g,0)[1]-B.z));B.speed=3;B.anchor=false;INSIDE.k=0;INSIDE.side=0;INSIDE.seen=0;cam.yo=0;
  const m=(I.rin+3+g)/2;return [['to the arch',g+13,0,5],['under it',g-7,0,4],['to the stone',I.rin+13,1,4],['round',m,6,4],['back to the arch',g-5,0,4],['out',g+14,0,5],['away',I.rout+60,-10,8]]},wd);
 let line=`wind ${wd}:`,total=0;
 for(const [n,r,u,near] of legs){
  const res=await pg.evaluate(async([r,u,near,n])=>{IN.wp=IN.P(r,u);IN.leg=n;let t=0,slow=0,top=0,low=99,camRock=0,dock=0,kmax=0,ws=9,cn=9;
   while(t<120&&Math.hypot(IN.wp[0]-B.x,IN.wp[1]-B.z)>near){TEST.step(.25,{dt:1/30});t+=.25;top=Math.max(top,B.speed);low=Math.min(low,B.speed);if(B.speed<.4)slow+=.25;for(let q=0;q<3&&(SPG.on||CUT.on);q++){if(CUT.on)cutNext();else spgNext()}
    if(INSIDE.k>.5){kmax=Math.max(kmax,INSIDE.k);ws=Math.min(ws,WIND.ws);cn=Math.min(cn,Math.hypot(camera.position.x-B.x,camera.position.z-B.z));{const gc=groundH(camera.position.x,camera.position.z);if(gc>2||camera.position.y<gc+.4)camRock+=.25}findLanding();if(landing)dock++}
    if((t*4|0)%20===0)await new Promise(r=>setTimeout(r,1))}
   return {t,slow,top:+top.toFixed(1),low:+low.toFixed(1),camRock,dock,k:+kmax.toFixed(2),ws:+ws.toFixed(2),cn:+cn.toFixed(2),got:t<120}},[r,u,near,n]);
  total+=res.t;line+=`\n   ${(n+'                ').slice(0,17)} ${(res.t.toFixed(0)+' s  ').slice(0,6)} ${res.low}-${res.top} m/s`+(res.k?`  inside ${res.k}, wind ${res.ws}, camera ${res.cn.toFixed?res.cn.toFixed(1):res.cn} m off`:'')+(res.slow>3?`  STILL ${res.slow} s`:'')+(res.camRock?`  CAMERA OVER ROCK ${res.camRock} s`:'')+(res.dock?'  DOCK SHOWN':'')+(res.got?'':'  NOT REACHED');
  if(!res.got||res.camRock||res.dock)bad++;
  if(wd===winds.split(',')[0])await shot(n.replace(/\W/g,''));
  if(!res.got)break}
 const end=await pg.evaluate(()=>({bumps:IN.bumps,at:IN.at.splice(0),said:IN.said.splice(0),log:LOG.inside,er:TEST.errors.splice(0).slice(0,3)}));
 console.log(line+`\n   in all ${total.toFixed(0)} s, ${end.bumps} bumps`+(end.at.length?' ('+end.at.join(', ')+')':'')+(end.said.length?'\n   said: '+end.said.join(' | '):'')+(end.er.length?'\n   ERRORS '+end.er.join(' | '):''));if(end.er.length)bad++}
console.log(bad?'FAILED: '+bad:'ok');await k.end();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
