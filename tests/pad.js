// a pretend gamepad plays: title, question, story page, harbour, market, chart, settings, the night's hold, fishing
const kit=require('./kit');
(async()=>{const K=await kit(process.argv[2]||'out/game'),{pg}=K;pg.on('console',m=>m.text().startsWith('PAD ')&&console.log(m.text().slice(4)));
await pg.evaluate(async()=>{const o={push:x=>console.warn('PAD '+x),join:()=>''};const P={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
navigator.getGamepads=()=>[P];GP.any=true;const T=n=>{for(let i=0;i<n;i++){TEST.noRender=true;TEST.now+=1000/30;frame(TEST.now)}};
const hit=b=>{P.buttons[b].pressed=true;T(2);P.buttons[b].pressed=false;T(2)};const ok=(n,v)=>o.push((v?'ok   ':'FAIL ')+n+(v===true||!v?'':' · '+v));const at=()=>PAD.at&&PAD.at.textContent.trim().slice(0,40);
T(3);ok('title: the ring is on a button',at());hit(13);ok('title: down',at());hit(13);hit(0);ok('title: opens something',$('menu').querySelector('.card')&&at());hit(1);ok('title: B goes back',!!$('menu').querySelector('h1'));
menuSettings();T(2);const l=[];for(let i=0;i<40;i++){hit(13);l.push(PAD.at)}ok('settings: reaches the last button',at()==='Done'&&new Set(l).size+' stops');
const R=$('menu').querySelector('input[type=range]');padRing(R);T(1);const v0=+R.value;hit(14);ok('settings: slider moves',+PAD.at.value!==v0&&v0+' → '+PAD.at.value);hit(1);
for(let i=0;i<12&&!/Set sail|Continue/.test(at());i++)hit(12);hit(0);ok('set sail',!MENU.title);
let n=0;T(5);while((CUT.on||SPG.on)&&n++<60){hit(0);T(6)}ok('the opening: A goes on',!CUT.on&&n+' presses');
P.axes[0]=.9;T(4);ok('stick steers',inX()>.5);P.axes[0]=0;T(2);
let got='';seaChoice('Q','?',[['one',()=>got='one'],['two',()=>got='two'],['no',()=>got='no',true]]);T(3);const first=at();P.axes[0]=1;T(3);P.axes[0]=0;T(2);if(at()===first)hit(13);ok('question: moved',at());hit(0);ok('question: answered',got==='two'&&got);
storyPage('A page.');T(3);hit(0);T(3);ok('story page: A',!SPG.on);
LOG.unl=LOG.unl||{};for(const k in UNL)LOG.unl[k]=1;CRS.on=false;
const e=TEST.teleport('Zoutmond');T(20);openHarbour(e);T(3);n=0;while(HBT.on&&n++<60){hit(0);T(3)}ok('harbour talk: A to the end',!HBT.on&&n+' presses');
const rows=padList('pnl').length;const seen=new Set();for(let i=0;i<60;i++){seen.add(at());hit(13)}ok('harbour card: every row',rows+' buttons, '+seen.size+' texts passed · last '+at());
hit(1);for(let i=0;i<40&&(DOCK.out||DOCK.on);i++)T(30);await new Promise(r=>setTimeout(r,400));ok('harbour: B casts off',$('pnl').style.display!=='flex');
LOG.coins=500;openTrade(e);T(3);n=0;while(!/^Buy$/.test(at())&&n++<20)hit(n<2?13:15);const h0=holdN();hit(0);T(2);ok('market: buys',holdN()>h0&&'ring after: '+at());hit(1);if($('pnl').style.display==='flex'){$('pnl').style.display='none'}
for(let i=0;i<40&&(SEA3.choice||CUT.on||SPG.on);i++)hit(0),T(3);
hit(4);ok('chart opens',WC.open);LOG.mark=null;P.axes[0]=.6;T(20);P.axes[0]=0;T(2);for(let i=0;i<4&&!LOG.mark;i++){await new Promise(r=>setTimeout(r,350));hit(0);P.axes[1]=.8;T(7);P.axes[1]=0;T(2)}ok('chart: mark set',LOG.mark&&Math.round(LOG.mark.x)+','+Math.round(LOG.mark.z));hit(1);if(WC.open)hit(1);ok('chart: B closes',!WC.open);
hit(5);ok('logbook',$('pnl').style.display==='flex'&&at());hit(1);ok('logbook: B closes',$('pnl').style.display!=='flex');
hit(9);ok('pause',MENU.paused&&at());hit(1);ok('pause: B resumes',!MENU.paused);
B.anchor=false;B.speed=0;B.x+=300;T(3);hit(15);ok('d-pad right: oars',ROW.on);hit(15);LOG.ob=99;obApply();T(3);await new Promise(r=>setTimeout(r,1200));hit(3);ok('Y: spyglass',SPY.on);hit(7);hit(1);ok('B: glass away',!SPY.on);
let up=0;const S=thumbHold({text:'hold',up:h=>up=h||.01});P.buttons[0].pressed=true;T(5);ok('hold: held',S.on);P.buttons[0].pressed=false;T(2);ok('hold: let go',up>0);S.close();
P.connected=false;P.axes[0]=.9;T(3);ok('unplugged: helm free',joy.x===0)});
K.er.splice(0,K.er.length,...K.er.filter(e=>!e.startsWith('PAD')));await K.end()})().catch(e=>{console.error(e);process.exit(1)});
