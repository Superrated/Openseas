// stage 5: the creatures where they live, seen from close by, in the running game.   node life.js <game> <out.jpg> name[:sea[:tod]],...      T=6: how long it runs before the picture; OLD=1 the old ones; C=5 columns
// names: the visitors of js/life/ and dolphin, whale, kraken, cat, puffin, corm
const {execSync}=require('child_process');
const SEA={mover:'drown',diver:'drown',corm:'drown',hatboat:'witch',broom:'witch',toads:'witch',blind:'murk',islet:'murk',lighter:'murk',lizard:'ember',smith:'ember',tub:'ember',fisher:'frost',penguin:'frost',bear:'frost',adrift:'sleep',sheep:'sleep',heron:'sleep'};
const D={ducks:[6,2,.2],seal:[4.6,1.3,.5],otters:[4.4,2.3,.1],turtle:[5.6,2.4,.3],hatboat:[6.4,3.1,.5],broom:[9,1,0],toads:[8.5,3.4,.4],mover:[11,3.4,.8],diver:[6,1.9,1.1],blind:[8,2.6,1],islet:[15,4.4,2],lighter:[11,3,2.6],lizard:[7,3.2,.5],smith:[8.6,3.4,1.3],tub:[6.6,2.8,.9],fisher:[13,4.4,1.4],penguin:[7,2.4,1.1],bear:[7,2.6,.9],adrift:[9,4,1],sheep:[10.5,4,.8],heron:[7.5,2.6,1.6],dolphin:[8,2.4,.6],whale:[24,5,1],kraken:[52,13,7],cat:[3.6,1.2,.6],puffin:[3,.7,.4]};
(async()=>{const [root,out,L]=process.argv.slice(2);const k=await require('./kit.js')(root,{seed:5,dpr:1.6});const {pg}=k;await k.go(.5);const F=[];
await pg.evaluate(()=>{menuAct('play');if('OLD' in window&&OLD)BAKE.off=true;SET.quality='high';setApply();LOG.course=1;LOG.ob=99;LOG.dist=9000;LOG.open=8;CRS.on=false;LOG.story.beat=99;LOG.story.bookCut=1;LOG.light.told=1;LOG.light.wrote=9;gateUpdate=function(){};const s=document.createElement('style');s.textContent='body>*:not(#gl){visibility:hidden!important}body>*:not(#gl) *{visibility:hidden!important}';document.head.append(s);
 window._cool=()=>{ENC.cool=SEV.cd=SIGHT.cd=COG.cd=SQ.cd=1e9;WISP.cd=1e9;SEV.cur&&window._ok!=='sev'&&sevClear();if(ENC.cur&&window._ok!=='enc')encEnd(null);while(CUT.on)cutNext();for(let g=0;g<9&&SPG.on;g++){SPG.q.length=0;spgNext()}if(MENU.paused)MENU.paused=false;if(typeof SEA3!=='undefined'&&SEA3.choice)seaChoiceClose()}});
if(process.env.OLD)await pg.evaluate(()=>{BAKE.off=true});
for(const q of L.split(',')){const [n,s0,t0]=q.split(':'),sea=s0||SEA[n]||'king',tod=+(t0||(n==='broom'?.72:.42));
const r=await pg.evaluate(async([n,sea,tod,[dd,hh,yy],T])=>{TEST.noRender=true;window.__aer=null;window._ok='';const w=()=>new Promise(r=>setTimeout(r,1));let best=null;for(const e of ISL.filter(e=>seaAt(e.o.x,e.o.z)===sea))for(let a=0;a<6.28;a+=.35)for(const R of [320,520]){const x=e.o.x+Math.sin(a)*R,z=e.o.z+Math.cos(a)*R,d=Math.min(...ISL.map(i=>Math.hypot(i.o.x-x,i.o.z-z)-i.o.r));if(seaAt(x,z)===sea&&(!best||d>best[0]))best=[d,x,z]}
 LIL.cur&&lilEnd();B.x=best[1];B.z=best[2];B.h=.6;B.anchor=false;for(const id of SEACH_IDS)SEACH.k[id]=SEACH.w[id]=id===sea?1:0;for(let i=0;i<14;i++){_cool();WX.tod=tod;TEST.step(.2,{dt:.1});await w()}moodInit=false;LIL.cd=1e9;
 let P=null;const at=()=>P&&P();
 const st=(s,f)=>{for(let c=0;c<s*20;c++){_cool();WX.tod=tod;B.speed=Math.min(B.speed,2);TEST.step(.05,{dt:.05});if(f&&f(c))break}};
 if(LILV[n]){for(let t=0;t<9&&!LIL.cur;t++){lilStart(n)||(B.h+=.5)}if(!LIL.cur)return 'no';const V=LIL.cur;
  P=()=>V.k==='broom'||V.k==='lighter'?V.L[0].position:V.L[0].position;const near=n==='broom'?40:n==='islet'?20:16;
  if(n==='broom')st(12);else{const p=P();const a=Math.atan2(B.x-V.x,B.z-V.z);B.x=V.x+Math.sin(a)*near;B.z=V.z+Math.cos(a)*near;B.h=a+1.6;st(T,()=>{B.x=V.x+Math.sin(a)*near;B.z=V.z+Math.cos(a)*near})}}
 else if(n==='kraken'){window._ok='enc';encStart('kraken');const E=ENC.cur;E.T=200;for(let c=0;c<1200&&!(E.up>1&&E.up<2.2);c++){_cool();WX.tod=tod;TEST.step(.05,{dt:.05})}P=()=>E.head.position}
 else{const g=n==='dolphin'?dolphinMake():n==='whale'?whaleMake(.95):n==='corm'?cormorant():n==='cat'?LILM.cat():lilBird('puffin').sit;const a=B.h+1;g.position.set(B.x+Math.sin(a)*(n==='whale'?40:14),0,B.z+Math.cos(a)*(n==='whale'?40:14));g.visible=true;scene.add(g);window._g=g;P=()=>g.position;const y0=seaY(g.position.x,g.position.z);g.rotation.y=a+(n==='whale'||n==='dolphin'?1.9:3.4);if(n==='dolphin'){g.position.y=y0+.55;g.rotation.x=.3;beastSwim(g,1,.7,0)}else if(n==='whale'){g.position.y=y0-.4;beastSwim(g,1,.6,.1)}else g.position.y=y0+.1;TEST.step(.05);if(n==='dolphin'||n==='whale')g.position.y=y0+(n==='whale'?-.3:.55)}
 const p=at(),a=n==='mover'||n==='kraken'||n==='adrift'?Math.atan2(B.x-p.x,B.z-p.z)+(n==='mover'?.0:n==='adrift'?.4:0):Math.atan2(B.x-p.x,B.z-p.z)+.35,sy=seaY(p.x,p.z)||0,by=n==='broom'?p.y:sy;
 window.__aer=[p.x+Math.sin(a)*dd,by+hh,p.z+Math.cos(a)*dd,p.x,by+yy,p.z];TEST.noRender=false;TEST.step(.03);TEST.step(.03);TEST.noRender=true;__R.getContext().finish();const e=TEST.errors.splice(0).slice(0,2);if(window._g){scene.remove(_g);_g=null}return e},[n,sea,tod,D[n]||[8,3,1],+(process.env.T||6)]);
await pg.waitForTimeout(200);const f=`out/life_${n}.png`;await pg.screenshot({path:f,timeout:150000});F.push(f);if(r.length)console.log(n,JSON.stringify(r))}
await k.end();execSync(`python3 -c "
from PIL import Image
F='${F.join(',')}'.split(',');c=min(len(F),${+process.env.C||5});o=Image.new('RGB',(c*400,-(-len(F)//c)*400))
for i,f in enumerate(F):
  im=Image.open(f).convert('RGB');w,h=im.size;o.paste(im.crop((0,(h-w)//2,w,(h+w)//2)).resize((400,400)),(i%c*400,i//c*400))
o.save('${out}',quality=90)"`);process.exit()})().catch(e=>{console.error(e);process.exit(1)});
