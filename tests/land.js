// the land in two builds, from exactly the same place, moment and light: pictures, and how far they differ (0-255, only where it differs)
// node land.js <old> <new> [names] [near|far|night|gold|storm ...]
const fs=require('fs');(async()=>{const [a,b,names='Zoutmond;Kaminos;Lantern Bight;Isvik',what='near,bay,mid,far,gold,night,storm']=process.argv.slice(2);
const Q={near:[25,.42],bay:[90,.42],mid:[230,.5],far:[420,.42],gold:[60,.725],night:[60,.97],storm:[60,.5,1]};const P={},ST={};
for(const [tag,root] of [['old',a],['new',b]]){const K=await require('./kit.js')(root,{seed:5,dpr:2}),{pg}=K;await K.go(.5);await pg.evaluate(()=>{menuAct('play');SET.quality='high';setApply();DYN.lock=1;LOG.course=1;LOG.ob=99;LOG.open=8;CRS.on=false;gateUpdate=()=>{};encStart=()=>false;for(const s of ['bird'])0;document.head.insertAdjacentHTML('beforeend','<style>body>*:not(#gl){display:none!important}</style>')});
for(const n of names.split(';'))for(const w of what.split(',')){const [d,t,st]=Q[w];const c=await pg.evaluate(async([n,d,t,st,keep])=>{TEST.noRender=true;const e=ISL.find(i=>i.o.name===n);TEST.teleport(n,{a:.7,d});B.h+=.12;const x=B.x,z=B.z,h=B.h;const hold=()=>{while(CUT.on)cutNext();ENC.cool=SEV.cd=SIGHT.cd=1e9;B.x=x;B.z=z;B.h=h;B.speed=0;WX.tod=t;if(st){WX.stS=1;WX.loc.storm=1}};
 if(d<280)for(let q=0;q<1500&&!(e.lab&&!e.lab.fail&&e.lab.merged!==undefined);q++){hold();TEST.step(.1);await new Promise(r=>setTimeout(r,1))}
 for(let q=0;q<50;q++){hold();moodInit=false;TEST.step(.2,{dt:.1})}
 // the same clock, the same waves, nothing that flies or walks
 time=1000;KU.uT.value=SU.uT.value=POLYU.uPt.value=1000;camera.position.set(x,7,z);camera.rotation.order='YXZ';camera.lookAt(e.o.x,Math.min(e.o.h*.35,22)*Math.min(1,150/d+.2),e.o.z);camera.fov=50;camera.updateProjectionMatrix();
 const U=Object.assign({},POLYU),cp=v=>v&&v.isTexture?null:v&&v.toArray?v.toArray():v;const state={};for(const k in U)state[k]=cp(U[k].value);Object.assign(state,{sun:sunL.color.toArray(),sp:sunL.position.toArray(),amb:ambL.color.toArray(),fc:scene.fog.color.toArray(),fn:scene.fog.near,ff:scene.fog.far,td:SU.uTd.value.toArray()});
 if(keep){for(const k in U)if(keep[k]!==null&&keep[k]!==undefined){const v=U[k].value;v&&v.fromArray?v.fromArray(keep[k]):U[k].value=keep[k]}sunL.color.fromArray(keep.sun);sunL.position.fromArray(keep.sp);ambL.color.fromArray(keep.amb);scene.fog.color.fromArray(keep.fc);scene.fog.near=keep.fn;scene.fog.far=keep.ff;SU.uTd.value.fromArray(keep.td)}
 const off=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&o.visible){const m=[].concat(o.material)[0];const land=o.userData.cut||m.userData.cut||m===farWinMat;if(!land){o.visible;off.push([o,o.layers.mask]);o.layers.mask=0}}});const bg=scene.background;scene.background=new THREE.Color(0x88aacc);
 __R.render(scene,camera);const I={calls:__R.info.render.calls,triangles:__R.info.render.triangles};const u=$('gl').toDataURL();for(const [o,m] of off)o.layers.mask=m;scene.background=bg;return [u,I.calls,I.triangles,state]},[n,d,t,st,ST[n+w]]);if(!ST[n+w])ST[n+w]=c[3];
 const f=`out/land_${tag}_${n.replace(/\W/g,'')}_${w}.png`;fs.writeFileSync(f,Buffer.from(c[0].split(',')[1],'base64'));(P[n+' '+w]=P[n+' '+w]||[]).push(f,c[1],c[2])}
console.log(tag,K.er.filter(e=>!/ReadPixels|404/.test(e)).slice(0,2));await K.pg.context().browser().close()}
fs.writeFileSync('out/land.json',JSON.stringify(P));
console.log(require('child_process').execSync(`python3 -c "
import json,numpy as np
from PIL import Image
for k,(a,c1,t1,b,c2,t2) in json.load(open('out/land.json')).items():
    A=np.asarray(Image.open(a).convert('RGB')).astype(int);B=np.asarray(Image.open(b).convert('RGB')).astype(int);D=np.abs(A-B).max(2);L=np.abs(A-A[0,0]).max(2)>2;n=max(1,L.sum())
    print(f'{k:22} land {100*L.mean():4.0f}% of picture | of it changed >8: {100*(D>8).sum()/n:5.2f}%  >24: {100*(D>24).sum()/n:5.2f}%  mean {D[L].mean():.2f} | calls {c1}>{c2} tris {t1}>{t2}')
"`).toString());process.exit()})().catch(e=>{console.error(e);process.exit(1)});
