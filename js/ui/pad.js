// =====================================================================
//  THE GAMEPAD, for everything: sailing, and every card, question, menu and page.
//   At sea      left stick steers and trims, right stick looks round (press it: the usual distance)
//               A does what is asked for here (dock, hail, talk, oars) · B anchor · X fish · Y spyglass
//               RT picture, or fire · LT fire · LB chart · RB logbook · Start menu
//               d-pad: up gold leap · down less sail · left whistle · right oars
//   On a card   d-pad or left stick moves the ring from button to button · A presses · B goes back · right stick scrolls
//   On the chart  left stick moves the chart under the cross, A sets the mark there, X and Y further off and nearer
//   Holding on  hold A (the night, and letting go at the end)
//  What a card is: PAD.cards below, the topmost one first. A new screen with ordinary buttons only needs its id there.
// =====================================================================
const PAD_HELP =
  'Left stick steers and sets the sail · right stick looks · A dock, hail, talk · B anchor · X fish · Y spyglass, RT picture · LT fire · LB chart · RB logbook · d-pad: leap, less sail, whistle, oars · Start menu';
const PAD = {
  // [the screen, is it up, what B does there]
  cards: [
    ['menu', () => $('menu').classList.contains('on'), () => padBack()],
    ['lastChart', () => !!$('lastChart'), null],
    ['spg', () => SPG.on, () => spgNext()],
    ['seaChoice', () => !!SEA3.choice, null],
    ['tmap', () => $('tmap').style.display === 'flex', () => $('tmapX').click()],
    ['chart', () => chartOpen, () => chartToggle()],
    ['pnl', () => $('pnl').style.display === 'flex', () => (HBR.e ? castOff() : ($('pnl').style.display = 'none'))]
  ],
  at: null, // the button the ring is on
  rep: 0,
  dir: '',
  down: null, // the button A is holding
  held: false // A is holding on to somebody
};
const padSeen = el => {
  if (el.disabled || !el.offsetWidth) return false;
  const s = getComputedStyle(el);
  return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
};
function padBack() {
  const m = $('menu'),
    b = m.querySelector('[data-a=back]') || m.querySelector('[data-a=resume]');
  if (b) b.click();
}
function padList(id) {
  return [...$(id).querySelectorAll('button,input[type=range],[data-a],[role=button],summary')].filter(padSeen);
}
function padRing(el) {
  if (PAD.at === el) return;
  if (PAD.at) PAD.at.classList.remove('padOn');
  PAD.at = el;
  if (el) {
    el.classList.add('padOn');
    el.scrollIntoView({ block: 'nearest' });
  }
}
// the nearest button on that side: straight ahead counts for more than off to the side
function padMove(L, dx, dy) {
  const a = PAD.at.getBoundingClientRect(),
    ax = a.left + a.width / 2,
    ay = a.top + a.height / 2;
  let best = null,
    bs = 1e9;
  for (const el of L) {
    if (el === PAD.at) continue;
    const r = el.getBoundingClientRect(),
      x = r.left + r.width / 2 - ax,
      y = r.top + r.height / 2 - ay,
      f = x * dx + y * dy,
      // (buttons under each other overlap sideways: then they are straight ahead, whatever their middles say)
      over = dy ? Math.max(0, Math.max(a.left, r.left) - Math.min(a.right, r.right)) : Math.max(0, Math.max(a.top, r.top) - Math.min(a.bottom, r.bottom)),
      side = over + Math.abs(dy ? x : y) * 0.15;
    if (f < 6) continue;
    const s = f + side * 2.5;
    if (s < bs) (bs = s), (best = el);
  }
  return best;
}
function padSlide(el, d) {
  const st = +el.step || 1;
  el.value = +el.value + d * Math.max(st, (el.max - el.min) / 20);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
const padPress = el => {
  if (el && el.isConnected && !el.disabled) el.click();
};
// what A does at sea: the first of these buttons that is on the screen
function padDo() {
  for (const id of ['bRope', 'bShore', 'bHail', 'bChat', 'bRow']) {
    const b = $(id);
    if (b && padSeen(b)) return b.click();
  }
}
gpTick = function () {
  if (!GP.any) return;
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(q => q && q.connected);
  if (!p) {
    // (pulled out, or its battery is flat: let go of the helm)
    if (GP.live) {
      GP.live = false;
      GP.prev = [];
      joy.x = joy.y = 0;
      padRing(null);
    }
    return;
  }
  GP.live = true;
  const ax = i => {
      const v = p.axes[i] || 0;
      return Math.abs(v) < 0.16 ? 0 : v;
    },
    bt = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5)),
    press = i => bt(i) && !GP.prev[i],
    now = performance.now();
  const done = () => (GP.prev = p.buttons.map((b, i) => bt(i)));
  if (p.buttons.some((b, i) => bt(i) && !GP.prev[i])) audioStart();
  // holding on to her, and letting go
  if (THUMB.s) {
    joy.x = joy.y = 0;
    if (bt(0) !== PAD.held) {
      PAD.held = bt(0);
      dispatchEvent(new KeyboardEvent(PAD.held ? 'keydown' : 'keyup', { code: 'Enter' }));
    }
    return done();
  }
  PAD.held = false;
  // a picture with words: A or B goes on
  if (CUT.on && !SEA3.choice) {
    padRing(null);
    joy.x = joy.y = 0;
    if (press(0) || press(1)) cutNext();
    if (press(9)) menuPause(!MENU.paused);
    return done();
  }
  if (WC.open) {
    padRing(null);
    joy.x = joy.y = 0;
    padChart(ax, bt, press);
    return done();
  }
  const C = PAD.cards.find(c => $(c[0]) && c[1]());
  if (C) {
    joy.x = joy.y = 0;
    let L = padList(C[0]);
    if (!PAD.at || !L.includes(PAD.at)) {
      // (a card that draws itself again keeps the ring where it was)
      const k = PAD.key,
        same = k && k.id === C[0] ? L.find(e => e.textContent === k.t && e.dataset.r === k.r) || L[Math.min(k.i, L.length - 1)] : null;
      padRing(same || L.find(e => e.classList.contains('hmOn')) || L.find(e => e.id !== 'pnlX' && !e.classList.contains('x') && !e.closest('.tabs')) || L[0] || null);
    }
    const h = (bt(15) || ax(0) > 0.5 ? 1 : 0) - (bt(14) || ax(0) < -0.5 ? 1 : 0),
      v = (bt(13) || ax(1) > 0.5 ? 1 : 0) - (bt(12) || ax(1) < -0.5 ? 1 : 0),
      dir = v ? 'v' + v : h ? 'h' + h : '';
    if (dir !== PAD.dir || (dir && now > PAD.rep)) {
      PAD.rep = now + (dir !== PAD.dir ? 380 : 120);
      PAD.dir = dir;
      if (dir && PAD.at) {
        if (!v && PAD.at.type === 'range') padSlide(PAD.at, h);
        else {
          const q = padMove(L, v ? 0 : h, v);
          if (q) padRing(q);
          else if (v) padScroll(PAD.at, v * 60); // (nothing further that way: the words then)
        }
      }
    }
    if (ax(3)) padScroll(PAD.at || $(C[0]), ax(3) * 14);
    if (PAD.at) PAD.key = { id: C[0], t: PAD.at.textContent, r: PAD.at.dataset.r, i: L.indexOf(PAD.at) };
    if (press(0)) C[0] === 'spg' ? spgNext() : padPress(PAD.at);
    else if (press(1) && C[2]) C[2]();
    else if (press(9) && !MENU.title && (C[0] !== 'menu' || MENU.paused)) menuPause(!MENU.paused);
    else if (press(5) && C[0] === 'pnl' && !HBR.e) $('pnl').style.display = 'none';
    return done();
  }
  padRing(null);
  PAD.key = null;
  if (joy.id === null) {
    // (the stick that chose an answer does not also turn the boat: first it has to come back to the middle)
    if (PAD.dir) {
      if (!ax(0) && !ax(1)) PAD.dir = '';
      joy.x = joy.y = 0;
    } else {
      joy.x = ax(0);
      joy.y = ax(1);
    }
  }
  if (ax(2) || ax(3)) {
    const k = SPY.on ? 0.35 : 1; // (through the glass a small push is a big one)
    cam.yo -= ax(2) * 0.05 * k;
    cam.po = clamp(cam.po + ax(3) * 0.03 * k, -0.35, 0.9);
    cam.idle = 0;
  }
  if (press(9)) menuPause(true);
  else if (REEL.on) {
    // (X held is the rod: sea/fishing-plus.js reads it)
  } else {
    if (press(0)) padDo();
    if (press(1)) SPY.on ? spyToggle(false) : toggleAnchor();
    if (press(2)) fishTap();
    if (press(3) && padSeen($('bSpy'))) spyToggle();
    if (press(7)) SPY.on ? spySnap() : padFire();
    if (press(6)) padFire();
    if (press(4)) WC.show();
    if (press(5)) openLogbook();
    if (press(11)) zoomSet(1, true);
    if (press(12)) grunGo();
    if (press(13) && padSeen($('bReef'))) $('bReef').click();
    if (press(14) && LOG.story.wh.has && whBtn.style.display !== 'none') whPlay();
    if (press(15)) rowToggle();
  }
  done();
};
function padFire() {
  if ($('bFire').style.display !== 'none') gunFire();
}
function padScroll(el, d) {
  for (let e = el; e && e !== document.body; e = e.parentElement)
    if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return void (e.scrollTop += d);
}
// the chart: a cross in the middle, the chart moves under it (as a finger would drag it)
function padChart(ax, bt, press) {
  let q = $('padX');
  if (!q) {
    q = document.createElement('div');
    q.id = 'padX';
    $('wc').append(q);
  }
  const dx = ax(0) + (bt(15) ? 1 : 0) - (bt(14) ? 1 : 0),
    dy = ax(1) + (bt(13) ? 1 : 0) - (bt(12) ? 1 : 0);
  if (dx || dy) WC.pan(dx * 11, dy * 11);
  if (press(0)) {
    const card = $('w_card'),
      mk = $('w_mk');
    if (padSeen(card) && padSeen(mk)) mk.click();
    else WC.press();
  }
  if (press(3) || press(7)) $('w_zin').click();
  if (press(2) || press(6)) $('w_zout').click();
  if (press(1) || press(4)) padSeen($('w_card')) ? $('w_cx').click() : WC.hide();
}
{
  const st = document.createElement('style');
  st.textContent =
    '.padOn{outline:3px solid #e2a93b!important;outline-offset:2px;position:relative;z-index:1}' +
    '#padX{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px;pointer-events:none;z-index:2;display:none;background:linear-gradient(#8e2f24,#8e2f24) center/2px 100% no-repeat,linear-gradient(#8e2f24,#8e2f24) center/100% 2px no-repeat}' +
    '#wc.open #padX{display:block}';
  document.head.append(st);
}
