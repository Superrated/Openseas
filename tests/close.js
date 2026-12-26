// new models close by, at the distance you really see them, in three lights.   node close.js <game> <out.png> [name ...]
const {execSync}=require('child_process');
(async()=>{const [root,out,...only]=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:2});const {pg}=k;await k.go(.5);
await pg.evaluate(()=>{TEST.noRender=true;menuAct('play');SET.quality='high';setApply();LOG.course=1;LOG.ob=99;LOG.open=8;LOG.dist=9000;LOG.story.bookCut=1;LOG.story.beat=99;CRS.on=false;gateUpdate=()=>{};const s=document.createElement('style');s.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(s);
window._c=()=>{ENC.cool=SEV.cd=SIGHT.cd=1e9;while(CUT.on)cutNext()};B.x=-1100;B.z=900;B.h=.4;B.speed=0;for(let i=0;i<20;i++){_c();WX.tod=.42;TEST.step(.3,{dt:.1})}});
// name: [make, distance, camera height, look at height, turn, sink]
const L={buoy:["bakedLOD('bell buoy',90)",8,2.6,1.2,.5,-.1],hulk1:["propHulk(.1)",11,4,.9,2.2,-.3],hulk2:["propHulk(.5)",11,4,.9,2.2,-.5],hulk3:["propHulk(.95)",11,4,.7,2.2,-.7],burnt:["propHulk(.3,null,true)",11,4,.9,2.2,-.3],
 rock1:["(BAKE.pick=0,gdRock(0,0,1.6))",15,3.4,2.4,.55,0],rock2:["(BAKE.pick=1,gdRock(0,0,1.6))",13,3,1.2,.1,0],rock3:["(BAKE.pick=2,gdRock(0,0,1.6))",13,3,2.2,.35,0],
 arm:["(()=>{const a=krakenArm(0,0,0);a.segs.forEach((s,i)=>s.rotation.x=.04+.55*Math.pow(i/13,1.6));a.g.removeFromParent();return a.g})()",22,4,6,.6,-1.2]};
const F=[];for(const n of only.length?only:Object.keys(L)){for(const [t,tod] of [['day',.42],['low',.77]]){await pg.evaluate(([l,tod])=>{const [src,d,h,y,turn,sink]=l;if(window._o)scene.remove(_o);const x=-1060,z=860;window._o=eval(src);BAKE.pick=null;_o.position.set(x,(seaY(x,z)||0)+sink,z);const s=Math.atan2(CAPT.u.uSunW.value.x,CAPT.u.uSunW.value.z);_o.rotation.y=s+turn;scene.add(_o);const a=s+.75;window.__aer=[x+Math.sin(a)*d,h,z+Math.cos(a)*d,x,y,z];B.x=x-Math.sin(a)*16+Math.cos(a)*9;B.z=z-Math.cos(a)*16-Math.sin(a)*9;B.speed=0;for(let i=0;i<6;i++){_c();WX.tod=tod;TEST.step(.2,{dt:.1})}_o.position.y=(seaY(x,z)||0)+sink;WX.tod=tod;TEST.noRender=false;for(let i=0;i<3;i++){TEST.step(.02);WX.tod=tod;_o.position.y=(seaY(x,z)||0)+sink}TEST.noRender=true},[L[n],tod]);await pg.waitForTimeout(250);const f=`out/close_${n}_${t}.png`;await pg.screenshot({path:f,timeout:150000});F.push(f)}}
execSync(`python3 -c "
from PIL import Image
F='${F.join(',')}'.split(',');c=6;o=Image.new('RGB',(c*330,-(-len(F)//c)*380))
for i,f in enumerate(F):
  im=Image.open(f).convert('RGB');w,h=im.size;m=im.crop((0,int(h*.5-w*.62),w,int(h*.5+w*.53)));o.paste(m.resize((330,380)),(i%c*330,i//c*380))
o.save('${out}')"`);console.log(JSON.stringify(await pg.evaluate(()=>TEST.errors.splice(0).slice(0,2))));await k.end();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
