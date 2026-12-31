// the pictures of walland-race.js: a robot races until something is worth a picture (phone size, all buttons on)
//   moments: count, away, s45 (45 s into the race), turn (buoy near), past, finish, card, again (tapped), at@x_z (within 45 m of that place), look@x_z_h (put down there), strip12 (twelve pictures, two seconds apart)
module.exports=async(pg,{len,wind,hand,out,moments})=>{
 await pg.evaluate(()=>{const k=+(new URLSearchParams(location.search).get('q')||0);SET.quality='high';setApply()});
 const shot=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now);if(typeof hudStack==='function')hudStack()});await pg.waitForTimeout(500);await pg.evaluate(()=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now)});await pg.screenshot({path:`${out}_${n.replace(/\W/g,'')}.png`,timeout:150000});
  console.log('picture',n,await pg.evaluate(()=>[WRC.st,WRC.t.toFixed(0)+' s','at '+(B.x-WRC.S.x|0)+','+(B.z-WRC.S.z|0),'wind '+(WRC.F?wrcRead(WRC.F.W,B.x-WRC.S.x,B.z-WRC.S.z).toFixed(2):''),'v '+B.speed.toFixed(1),$('spd').innerText.replace(/\n/g,' / '),WRC.rivals.map(r=>r.like+' '+Math.hypot(r.x-B.x,r.z-B.z).toFixed(0)).join(' '),'levels '+ISL.filter(e=>e.o.big).map(e=>'fmN'[e.lvl]).join(''),R.said.splice(0).join(' / ')].join(' | ')))};
 const until=(cond,max=400)=>pg.evaluate(async([c,m])=>{const f=new Function('return '+c),t0=time;let n=0;while(time-t0<m){if(f())return +(time-t0).toFixed(1);tick();if(++n%20===0)await new Promise(r=>RealTimeout(r,0))}return 'never'},[cond,max]);
 const start=()=>pg.evaluate(async([len,deg,hand])=>{const [like,h,np]=hand.split('-');Object.assign(R,{like,hand:h,nopuff:np==='nopuff',n:0,near:0,nn:0,n60:0,mud:0,lee:0,wsum:0,ash:{},stuck:{},tack:0,tackT:0,look:0,off0:.6,free:0});WRC.i=0;wrcGo(len,+deg);for(let i=0;i<50;i++){const p=[B.x,B.z,B.h,WRC.cd];tick();[B.x,B.z,B.h,WRC.cd]=p;await new Promise(r=>RealTimeout(r,2))}wrcGo(len,+deg)},[len,wind,hand]);
 await start();
 for(const m of moments.split(',')){let c='true',q;
  if(m==='count')c='WRC.st==="count"&&WRC.cd<4.6';else if(m==='away')c='WRC.i>0&&WRC.t>2.5';else if(/^s\d/.test(m))c='WRC.t>='+m.slice(1);else if(m==='turn')c=len==='short'?'WRC.i===2&&Math.hypot(B.x-WRC.S.x-WRC.TURN.x,B.z-WRC.S.z-WRC.TURN.z)<75':'WRC.i===4&&Math.hypot(B.x-WRC.S.x-WRC.TURN.x,B.z-WRC.S.z-WRC.TURN.z)<75';else if(m==='past')c='false';
  else if(m==='finish')c='WRC.i>wrcMarks().length&&Math.hypot(B.x-WRC.S.x-WRC.LINE.x,B.z-WRC.S.z-WRC.LINE.z)<85';else if(m==='card')c='WRC.st==="done"&&WRC.doneT>1.6';else if(q=m.match(/^at@(-?\d+)_(-?\d+)/))c=`Math.hypot(B.x-WRC.S.x-(${q[1]}),B.z-WRC.S.z-(${q[2]}))<45`;
  if(m==='again'){await pg.evaluate(()=>{WRE.querySelector('button').click()});await until('false',.5);await until('WRC.cd<5');await shot(m);continue}
  if(/^strip/.test(m)){for(let i=0;i<+m.slice(5);i++){await until('false',2);await shot(m+'_'+String(i).padStart(2,'0'))}continue}
  // look@x_z_h: put down there, bow at h (hundredths of a radian), nobody steering
  if(q=m.match(/^look@(-?\d+)_(-?\d+)_(-?\d+)/)){await pg.evaluate(async([x,z,h])=>{R.free=1;WRC.st='race';WRC.i=Math.max(1,WRC.i);WRC.over=0;WRC.k=1;for(let i=0;i<70;i++){B.x=WRC.S.x+x;B.z=WRC.S.z+z;B.h=h/100;B.speed=4;WRC.lost=0;WRC.least=1e9;tick();await new Promise(r=>RealTimeout(r,4))}},q.slice(1).map(Number));await shot(m);continue}
  const t=await until(c,m==='past'?4:400);if(t==='never'&&m!=='past'){console.log('never',m);continue}await shot(m)}
 console.log(await pg.evaluate(()=>TEST.errors.slice(0,5)));
};
