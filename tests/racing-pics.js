// the pictures of racing.js: a robot sails until something is worth a picture (phone size, all buttons on).  node racing.js <game> <tag> pics [reg,gates]
module.exports=async(pg,tag,list)=>{
 const shot=async n=>{await pg.evaluate(()=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now);if(typeof hudStack==='function')hudStack()});await pg.waitForTimeout(500);await pg.evaluate(()=>{TEST.noRender=false;TEST.now+=33;frame(TEST.now)});await pg.screenshot({path:`out/${tag}_${n}.png`,timeout:150000});console.log('picture',n,await pg.evaluate(()=>[lineEl.style.opacity>0?lineEl.textContent:'',$('seaPill').style.opacity>0?$('seaPill').textContent:'',$('spd').innerText.replace(/\n/g,' / '),'me',RCF.me.toFixed(2),'gB',B.gB.toFixed(2),'v',B.speed.toFixed(1)].join(' | ')))};
 const until=(cond,max=200)=>pg.evaluate(async([c,m])=>{const f=new Function('return '+c),t0=time;let n=0;while(time-t0<m){if(f())return +(time-t0).toFixed(1);tick();if(++n%200===0)await new Promise(r=>RealTimeout(r,0))}return 'never'},[cond,max]);
 const puff="GUST.some(g=>{const d=Math.hypot(g.x-B.x,g.z-B.z);return g.on&&g.life>3.2&&g.life<g.T-5&&d>48&&d<85&&Math.abs(wrapA(Math.atan2(-(g.x-B.x),-(g.z-B.z))-B.h))<.32})";
 // side by side with the nearest of them, somebody to windward of somebody
 const beside=who=>pg.evaluate(async who=>{const o=R.others()[0],w=RCF.w.wf,wx=Math.sin(w),wz=Math.cos(w),k=who==='me'?1:-1;const fx=-Math.sin(o.h),fz=-Math.cos(o.h);B.x=B.px=o.x+k*wx*13-fx*(who==='me'?3:5);B.z=B.pz=o.z+k*wz*13-fz*(who==='me'?3:5);B.h=o.h;B.speed=o.v||o.sp;R.aim=null;for(let i=0;i<34;i++){const g=()=>{};const b=R.brain;R.brain=()=>{R.aim={x:B.x-Math.sin(o.h)*50,z:B.z-Math.cos(o.h)*50}};tick();R.brain=b;if(i<28){B.x=o.x+k*wx*13-fx*4;B.z=o.z+k*wz*13-fz*4}}},who);
 for(const kind of ['reg','gates']){if(/^(reg|gates)$/.test(list)&&list!==kind)continue;await pg.load(kind==='reg'?7:41);
  await pg.evaluate(kind=>{R.film=1;return R.one(kind,'good+sharp+blind')},kind);
  const on=kind==='reg'?"REG.st==='count'":"RACE.state==='count'",cd=kind==='reg'?'REG.cd':'RACE.cd',go=kind==='reg'?"REG.st==='race'&&REG.gone":"RACE.state==='on'&&RACE.i>0";
  if(process.env.ONLY&&process.env.ONLY!==kind)continue;console.log(kind,'count',await until(on));await shot(kind+'_count');await until(cd+'<2.6');await shot(kind+'_three');console.log('away',await until(go,30));await pg.evaluate(()=>{for(let i=0;i<8;i++)tick()});await shot(kind+'_away');
  await until('false',9);console.log('puff',await until(puff));await shot(kind+'_puff');
  await beside('me');await shot(kind+'_inlee');await beside('her');await shot(kind+'_mylee');
  console.log('leg 2',await until(kind==='reg'?'REG.i===1&&R.gap>-900':'RACE.i===3'));await until('false',6);console.log('puff',await until(puff));await shot(kind+'_puff2');
  console.log('finish',await until(kind==='reg'?'REG.i===2&&Math.hypot(REG.C.S.x-B.x,REG.C.S.z-B.z)<70':'RACE.i===RACE.gates.length-1&&Math.hypot(RACE.gates[RACE.i].x-B.x,RACE.gates[RACE.i].z-B.z)<45'));await shot(kind+'_finish');await until('false',7);await shot(kind+'_after');
  // too soon
  await pg.load(kind==='reg'?11:41);await pg.evaluate(kind=>{R.film=1;return R.one(kind,'good+early')},kind);
  console.log('too soon',await until(kind==='reg'?'REG.over':'RACE.over',100));await until('false',.6);await shot(kind+'_early');
  console.log('back in it after',await until(kind==='reg'?'!REG.over':'!RACE.over',60),await pg.evaluate(()=>TEST.errors.slice(0,3)))}
};
