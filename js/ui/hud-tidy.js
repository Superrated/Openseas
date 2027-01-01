// =====================================================================
//  A TIDY SCREEN
//   - the info bars (encounter, sea event, cargo, goal) no longer each pick their own spot: they are
//     stacked here, most urgent first, at most two on a phone (three on a big screen). The words
//     people say move up above the stack so nothing overlaps.
//   - an event pin: a small gold arrow at the edge of the screen pointing to whatever just turned up
//     (a bottle, drifting cargo, a wreck, a trader, dolphins, a buoy, a trading cog), with its name and
//     distance; and a short announcement and a bell when it first appears
//   - your chart mark on an island is reached when you get close to that island (or dock there)
//   - less on screen: no Edit button on phones, the race start gate only when you are near it
// =====================================================================
const HUDT = { order: ['enc', 'seaPill', 'cargoHud', 'qhud'], t: 0 };
function hudShown(el) {
  if (!el || !el.textContent.trim()) return false;
  const o = parseFloat(el.style.opacity);
  return !(o === 0 || (isNaN(o) && getComputedStyle(el).opacity === '0'));
}
// a style write only when the value changes: unchanged writes still dirty the page, and the size reads
// between them then force a fresh layout each time
function stS(el, k, v) {
  if (el.style[k] !== v) el.style[k] = v;
}
function hudStack() {
  const small = innerWidth <= 600,
    max = small ? 1 : 2;
  const reel = typeof REEL !== 'undefined' && REEL.on,
    busy = reel || (typeof SPY !== 'undefined' && SPY.on) || $('pnl').style.display === 'flex';
  if (small && hudSlot(busy)) return;
  const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiz')) || 1;
  let slot = 0,
    off = 30;
  for (const id of HUDT.order) {
    const el = $(id);
    if (!el) continue;
    const want = !busy && hudShown(el) && slot < max;
    stS(el, 'visibility', want ? 'visible' : 'hidden');
    if (!want) continue;
    stS(el, 'left', '50%');
    stS(el, 'transform', 'translateX(-50%)');
    stS(el, 'right', 'auto');
    stS(el, 'maxWidth', small ? '84vw' : '60vw');
    const hgt = el.offsetHeight || 28;
    if (small) {
      stS(el, 'top', 'auto');
      stS(el, 'bottom', 'calc(14% + ' + off + 'px)');
    } else {
      stS(el, 'bottom', 'auto');
      stS(el, 'top', (16 + off) / z + 'px');
    }
    off += hgt + 6;
    slot++;
  }
  // the spoken line sits above whatever is stacked at the bottom
  const line = $('line');
  if (line) {
    let lb = off + 6;
    if (reel) lb = Math.max(lb, 120 + (REEL.el.offsetHeight || 90) + 10);
    stS(line, 'bottom', small
      ? 'calc(14% + ' + lb + 'px)'
      : reel
        ? 'calc(14% + ' + (120 + (REEL.el.offsetHeight || 90) + 10) + 'px)'
        : '');
  }
  HUDT.slots = slot;
}
// ---------- one place for words (phones) ----------
// Everything that has something to say, says it in the same spot: a slip of paper at the top, next to the compass. One slip at a time (a lesson
// steps aside for it). The boat, her sail and the water stay clear, and no text runs under a button any more.
// Order: a card, the spoken line, a hint, then what you are busy with.
const SLOT = { on: null, bot: 96, key: '' };
{
  // ONE LOOK for everything that speaks: the same slip of paper, the same width, the same letter, the title in small red capitals above it.
  // It does not matter who is talking (a card, a line, a tip, the lesson, a race, a place): it is the same slip with other words on it
  const st = document.createElement('style'),
    ALL = ':is(#line,#hint,#enc,#seaPill,#cargoHud,#qhud,#evCard,#obCard,#crsTip,#place)';
  st.textContent =
    `html body.slotOn ${ALL}{position:fixed!important;left:86px!important;right:12px!important;bottom:auto!important;top:calc(env(safe-area-inset-top,0px) + 64px)!important;transform:none!important;margin:0!important;width:auto!important;min-width:0!important;max-width:none!important;box-sizing:border-box;` +
    'background:var(--paper)!important;color:var(--ink)!important;text-shadow:none!important;border:1.5px solid var(--ink)!important;border-radius:7px!important;box-shadow:var(--lift)!important;padding:8px 13px 9px!important;' +
    'font:15px/1.3 var(--fe)!important;font-style:normal!important;letter-spacing:0!important;text-transform:none!important;text-align:left!important;white-space:normal!important;overflow:visible!important;zoom:1!important;z-index:6;animation:none!important;transition:opacity .3s!important}' +
    // (a race or a guardian has its own bar at the top: the slip hangs under it)
    `html body.slotOn.barOn ${ALL}{top:calc(env(safe-area-inset-top,0px) + 112px)!important}` +
    // titles
    `html body.slotOn :is(#line small,#evCard>b:first-child,#obCard .ttl>b:first-child,#crsTip.ttl>b:first-child){display:block;font:400 14px/1.2 var(--fsc)!important;letter-spacing:.05em!important;text-transform:none!important;color:var(--red)!important;opacity:1!important;margin:0 0 2px!important;padding:0!important;border:0!important}html body.slotOn #hint::first-letter{text-transform:uppercase}` +
    'html body.slotOn #place{font:400 17px/1.2 var(--fsc)!important;letter-spacing:.04em!important}' +
    `html body.slotOn ${ALL} b{font-weight:400;font-family:var(--fsc);color:var(--red)}html body.slotOn ${ALL} i{font-style:normal}` +
    'html body.slotOn #evCard .dl{font:15px/1.3 var(--fe)!important;margin-top:3px}html body.slotOn #evCard .dl span{margin:0 12px 0 0}' +
    'body.slotTalk :is(#obCard,#crsTip){opacity:0!important;pointer-events:none;transition:opacity .12s!important}#hint:empty,body.slotOn #place:empty{display:none}html body.slotOn #spd{max-width:72px;font-size:12px;line-height:1.2;letter-spacing:.04em}' +
    // the bar of a guardian: the same paper
    'html body #gdHud{left:86px!important;right:12px;top:calc(env(safe-area-inset-top,0px) + 64px)!important;transform:none!important;box-sizing:border-box;padding:5px 13px 8px;background:var(--paper);color:var(--ink)!important;text-shadow:none!important;border:1.5px solid var(--ink);border-radius:7px;box-shadow:var(--lift);font:14px/1.2 var(--fsc)!important;letter-spacing:.04em!important;text-align:left!important}html body #gdHud div{width:100%!important;box-shadow:none!important;background:var(--paper3)!important}' +
    // just sailing: the buttons and the small words step back; touch the screen and they are there
    '.rb,#coin,#trim,#spd,#wind{transition:opacity .9s}body.seaQuiet :is(.rb:not(#bShore):not(#bReef):not(#bRow),#coin){opacity:.26}body.seaQuiet #trim span{opacity:0}#trim span{transition:opacity .9s}body.seaQuiet #trim{opacity:.62}' +
    // (where you are bound steps back too: it is still there to read, and comes forward at a touch)
    '#markPin{transition:opacity .9s}body.seaQuiet #markPin{opacity:.5}';
  document.head.append(st);
}
const slotTop = el => el && getComputedStyle(el).display !== 'none' && +getComputedStyle(el).opacity > 0.05 && (el.textContent || '').trim();
function hudSlot(busy) {
  const cl = document.body.classList,
    on =
      !(typeof MENU !== 'undefined' && MENU.title) &&
      !(typeof DOCK !== 'undefined' && DOCK.on) &&
      !(typeof HBR !== 'undefined' && HBR.e) &&
      !(typeof REEL !== 'undefined' && REEL.on) &&
      !(typeof END !== 'undefined' && END.ph) &&
      !cl.contains('ntOn');
  if (cl.contains('slotOn') !== on) {
    cl.toggle('slotOn', on);
    for (const id of HUDT.order.concat('line', 'hint', 'evCard', 'place')) for (const k of ['visibility', 'bottom', 'top', 'left', 'right', 'transform', 'maxWidth']) stS($(id), k, '');
  }
  if (!on) return false;
  // a lesson and a slip never hang there together: the spoken line and the cards go first and the lesson comes back after them; everything else waits for it
  const lesson = ['obCard', 'crsTip'].some(id => $(id) && $(id).classList.contains('on') && !$(id).classList.contains('fold'));
  const E = EVUI.t > 0,
    big = false,
    bar = $('gdHud'),
    barOn = !!bar && +bar.style.opacity > 0;
  if (cl.contains('barOn') !== barOn) cl.toggle('barOn', barOn);
  let who = E ? 'evCard' : +lineEl.style.opacity > 0.3 ? 'line' : +($('hint').style.opacity || 0) > 0.3 && $('hint').textContent ? 'hint' : null;
  if (!who && placeEl.style.opacity !== '0' && placeEl.style.opacity !== '' && placeEl.textContent) who = 'place';
  const ask = !!(SEA3.choice && SEA3.choice.isConnected),
    wave = WWARN.el.classList.contains('on');
  if (ask) who = 'seaChoice';
  else if (wave) who = 'wave';
  if (lesson && !who) who = 'lesson';
  // (a lesson shows only when it has the slip: a new one that turns up while somebody talks is never there for even a moment)
  if (cl.contains('slotTalk') !== (who !== 'lesson')) cl.toggle('slotTalk', who !== 'lesson');
  for (const id of HUDT.order) {
    const el = $(id);
    if (!who && !busy && hudShown(el)) who = id;
    stS(el, 'visibility', who === id ? 'visible' : 'hidden');
  }
  stS($('hint'), 'visibility', who === 'hint' || !who ? '' : 'hidden');
  // (what makes way is gone at once: two slips fading through each other is still two texts)
  stS(lineEl, 'visibility', who && who !== 'line' && who !== 'lesson' ? 'hidden' : '');
  stS(EVUI.el, 'visibility', ask || wave || (who && !E && !big && who !== 'lesson') ? 'hidden' : '');
  stS(placeEl, 'visibility', who && who !== 'place' ? 'hidden' : '');
  SLOT.on = who;
  // how far down the slip reaches (for the arrows): measured only when there are other words on it
  const el = who && (who === 'lesson' ? ($('obCard') && $('obCard').classList.contains('on') ? $('obCard') : $('crsTip')) : who === 'wave' ? WWARN.el.querySelector('.ww-lab') : $(who));
  if (el) {
    const key = who + el.textContent.length + barOn;
    if (key !== SLOT.key) {
      SLOT.key = key;
      SLOT.bot = el.getBoundingClientRect().bottom;
    }
  }
  HUDT.slots = who ? 1 : 0;
  return true;
}
// a page of the story, or a landing: everything else is off the screen
{
  const st = document.createElement('style'),
    all = ':is(.rb,#coin,#wind,#spd,#trim,#line,#hint,#obCard,#crsTip,#enc,#seaPill,#cargoHud,#qhud,#evCard,#evPin,#markPin,#place,#grunN,.seaPop)';
  st.textContent =
    `body:has(#spg.on) ${all},body.docking ${all}{opacity:0!important;pointer-events:none!important;transition:opacity .35s}` +
    'html body.devOn #bEdit{top:auto!important;right:auto!important;left:70px!important;bottom:30px!important;height:30px;min-width:0;padding:0 12px;font-size:11px}@media (max-height:520px){html body.devOn #bEdit{left:182px!important;bottom:14px!important}}';
  document.head.append(st);
  const _lt = lineTick;
  lineTick = function () {
    if (SPG.on) return; // (a line being spoken waits behind the page)
    return _lt.apply(this, arguments);
  };
}
// ---------- just sailing ----------
// after a few seconds in which nobody taps, the buttons fade to a shade of themselves (they still work). Steering does not bring them back, a tap does
const QUIET = { t: 0, x: 0, y: 0, at: 0 };
addEventListener('pointerdown', e => {
  QUIET.x = e.clientX;
  QUIET.y = e.clientY;
  QUIET.at = performance.now();
  if (e.target && e.target.closest && e.target.closest('button,.rb,#coin,#menu,#pnl')) QUIET.t = 0;
}, true);
addEventListener('pointerup', e => {
  if (performance.now() - QUIET.at < 260 && Math.hypot(e.clientX - QUIET.x, e.clientY - QUIET.y) < 12) QUIET.t = 0;
}, true);
SEA_TICKS.push(dt => {
  const lesson = (typeof CRS !== 'undefined' && CRS.on) || ($('obCard') && $('obCard').classList.contains('on') && !$('obCard').classList.contains('fold')),
    sail = B.speed > 2.2 && !B.anchor && !lesson && !(typeof DOCK !== 'undefined' && DOCK.on) && !(typeof HBR !== 'undefined' && HBR.e) && !(EVUI.t > 0 && /danger/.test(EVUI.el.className));
  QUIET.t = sail ? QUIET.t + dt : 0;
  const q = QUIET.t > 7;
  if (q !== !!QUIET.on) document.body.classList.toggle('seaQuiet', (QUIET.on = q));
});
// ---------- the event pin ----------
{
  const p = document.createElement('div');
  p.id = 'evPin';
  p.innerHTML = '<div class="a">&#9650;</div><div class="t"></div>';
  document.body.append(p);
}
const _ev = new THREE.Vector3();
function evTarget() {
  if (typeof HBR !== 'undefined' && HBR.e) return null;
  if (REG.on || CRS.on) return null; // (one arrow: the next mark)
  const E = ENC.cur;
  if (E) {
    const k = E.k;
    if (k === 'bottle' && E.x !== undefined) return { x: E.x, z: E.z, name: 'A jug' };
    if (k === 'cargo' && ENC.tgt) return { x: ENC.tgt.x, z: ENC.tgt.z, name: 'Drifting cargo' };
    if (k === 'pirates' && E.x !== undefined) return { x: E.x, z: E.z, name: 'Pirates', red: 1 };
    if (k === 'whirl' && E.x !== undefined) return { x: E.x, z: E.z, name: 'Whirlpool', red: 1 };
    return null;
  }
  if (typeof SEV !== 'undefined' && SEV.cur) {
    const S = SEV.cur,
      K = SEV_KINDS[S.k];
    if (K && K.pin) return K.pin(S);
    const nm =
      { wreck: 'A wreck', trader: 'Rival trader', dolphins: 'Dolphins', buoy: 'Bell buoy', leaving: 'A crowded boat', hatch: 'Two sailors adrift', wedding: 'A wedding boat', halcyon: 'The Halcyon' }[S.k] ||
      (K && K.name) ||
      'A sail';
    if (S.k === 'dolphins') return { x: S.x, z: S.z, name: nm };
    return { x: S.x, z: S.z, name: nm };
  }
  if (RACE.state === 'on' && RACE.gates[RACE.i]) return { x: RACE.gates[RACE.i].x, z: RACE.gates[RACE.i].z, name: 'Gate ' + RACE.i };
  if (typeof RUN !== 'undefined' && RUN.to && dist2(RUN.to.o.x, RUN.to.o.z) < 1500) return { x: RUN.to.o.x, z: RUN.to.o.z, name: 'Next buoy' };
  if (typeof COG !== 'undefined' && COG.on)
    return { x: COG.x, z: COG.z, name: 'A trading cog' + (COG.name ? ' · ' + COG.name : '') };
  // (it stood in small letters under the speed: "start gate 95 m")
  if (raceWaiting() && dist2(RACE.gates[0].x, RACE.gates[0].z) < 120) return { x: RACE.gates[0].x, z: RACE.gates[0].z, name: 'Start of a race' };
  return null;
}
function evPinTick() {
  const P = $('evPin'),
    T = evTarget();
  if (!T || (typeof MENU !== 'undefined' && (MENU.title || MENU.paused))) {
    stS(P, 'display', 'none');
    return;
  }
  const d = dist2(T.x, T.z);
  if (d < 22) {
    stS(P, 'display', 'none');
    return;
  }
  _ev.set(T.x, seaY(T.x, T.z) + 4, T.z).project(camera);
  const behind = _ev.z > 1;
  let sx = _ev.x,
    sy = -_ev.y;
  if (behind) {
    sx = -sx;
    sy = -sy;
  }
  const m = 0.8,
    off = behind || Math.abs(sx) > m || Math.abs(sy) > m;
  if (off) {
    const k = m / Math.max(Math.abs(sx), Math.abs(sy), 1e-3);
    sx *= k;
    sy *= k;
  }
  stS(P, 'display', 'block');
  const tx = T.name + ' · ' + fmtM(d),
    Y = pinClampY((sy * 0.5 + 0.5) * innerHeight),
    X = pinOffTrim(P, pinClampX(P, tx, (sx * 0.5 + 0.5) * innerWidth), Y);
  P._x = X;
  P._y = Y;
  stS(P, 'transform', `translate(${X.toFixed(0)}px, ${Y.toFixed(0)}px)`);
  if (P.classList.contains('red') !== !!T.red) P.classList.toggle('red', !!T.red);
  stS(P.firstChild, 'transform', `rotate(${(off ? Math.atan2(sx, -sy) : Math.PI).toFixed(2)}rad)`);
}
// a label at the left edge stands beside the sail's gauge, not on top of it (where the gauge is, is measured once for each size of the screen)
const PINT = { w: 0, r: null };
function pinOffTrim(P, X, Y) {
  if (PINT.w !== innerWidth) {
    const r = $('trim').getBoundingClientRect();
    if (!r.width) return X;
    PINT.w = innerWidth;
    PINT.r = [r.right + (r.left < innerWidth / 2 ? 58 : 0), r.top - 34, r.bottom + 12, r.left];
  }
  const [R, t, b, l] = PINT.r,
    h = (P._w || 120) / 2 + 4;
  return pinOffButtons(Y > t && Y < b && l < innerWidth / 2 && X - h < R ? R + h : X, Y, h);
}
// nor does it slide under a round button: it stops short of it (he saw half a ship's name under the yellow one, 1 January). Where they are is looked up twice in three seconds, and only while there is a label
const PINB = { t: -9, L: [] };
function pinOffButtons(X, Y, h) {
  if (time - PINB.t > 1.5 || time < PINB.t) {
    PINB.t = time;
    PINB.L = [...document.querySelectorAll('body button')].map(b => b.getBoundingClientRect()).filter(r => r.width > 30 && r.width < innerWidth * 0.4 && r.height > 24 && r.height < 120 && (r.left > innerWidth * 0.6 || r.right < innerWidth * 0.4)).map(r => [r.left, r.right, r.top, r.bottom]);
  }
  for (const [l, r, t, b] of PINB.L) {
    // (the label hangs from 12 above to 34 under its point)
    if (Y + 34 < t || Y - 12 > b || X + h < l - 4 || X - h > r + 4) continue;
    X = l > innerWidth / 2 ? Math.max(h + 4, l - 6 - h) : Math.min(innerWidth - h - 4, r + 6 + h);
  }
  return X;
}
// writes the label and keeps all of it on the screen (how wide it is, is only measured when its length changes)
function pinClampX(P, tx, X) {
  const t = P.lastChild;
  if (t.textContent !== tx) {
    if (!P._w || t.textContent.length !== tx.length) P._w = 0;
    t.textContent = tx;
  }
  if (!P._w) P._w = t.offsetWidth;
  const h = (P._w || 120) / 2 + 8;
  return Math.max(h, Math.min(innerWidth - h, X));
}
// keep screen-edge arrows out of the text windows: below the guide card and the top bars, above the bottom stack and the spoken line
// (what is in the way is measured five times a second, not every frame: asking a phone where things are makes it lay
//  the whole page out again, and with a buoy pinned that happened several times a frame. That was the stutter)
const PINC = { t: -1, top: 96, bot: 0, mk: -1 };
function pinClampY(Y) {
  if (time - PINC.t > 0.2 || time < PINC.t) {
    PINC.t = time;
    pinMeasure(Y);
  }
  return Math.max(PINC.top, Math.min(PINC.bot, Y));
}
function pinMeasure(Y) {
  if (document.body.classList.contains('slotOn')) {
    PINC.top = SLOT.on ? SLOT.bot + 18 : 96;
    PINC.bot = innerHeight * 0.84;
    return;
  }
  let top = 96,
    bot = innerHeight * 0.84;
  const vis = id => {
    const e = $(id);
    if (
      !e ||
      e.style.visibility === 'hidden' ||
      getComputedStyle(e).display === 'none' ||
      +getComputedStyle(e).opacity < 0.05 ||
      !(e.textContent || '').trim()
    )
      return null;
    return e.getBoundingClientRect();
  };
  for (const id of ['obCard', 'crsTip', 'evCard', 'hint', 'seaPill', 'cargoHud', 'qhud', 'enc']) {
    const r = vis(id);
    if (!r) continue;
    if (r.top < innerHeight * 0.5) top = Math.max(top, r.bottom + 18);
    else bot = Math.min(bot, r.top - 46);
  }
  const l = vis('line');
  if (l && l.top > innerHeight * 0.4) bot = Math.min(bot, l.top - 46);
  else if (l) top = Math.max(top, l.bottom + 18);
  PINC.top = top;
  PINC.bot = bot;
}
// ---------- announcements: when something turns up, say so ----------
function announce(title, sub) {
  if (innerWidth <= 600 && EVUI.t > 0) return; // (its card says it already)
  placeEl.textContent = title;
  placeEl.style.opacity = 1;
  placeT = 3.2;
  if (sub) hint(sub);
  try {
    if (typeof sxBell === 'function' && SX.C) sxBell(0.05, 0);
    if (typeof chime === 'function') setTimeout(() => chime([76, 81], 0.12, 0.07), 150);
  } catch (e) {}
  const P = $('evPin');
  P.classList.remove('new');
  void P.offsetWidth;
  P.classList.add('new');
}
// ---------- your chart mark, when it sits on an island ----------
{
  const _mt = markTick;
  markTick = function (dt) {
    const M = LOG.mark;
    if (M && !REG.on && !/^(Practice buoy|Zoutmond harbour|The bell)/.test(M.name || '')) {
      const e = ISL.find(q => islNear(q, M.x, M.z, 30));
      if (e && islNear(e, B.x, B.z, 70)) {
        if (!(typeof END !== 'undefined' && END.ph)) say('', 'You have reached ' + (M.name || e.o.name) + '.');
        markClear();
        return;
      }
      if (typeof HBR !== 'undefined' && HBR.e) {
        if (WMK.pin) WMK.pin.style.display = 'none';
        return;
      }
    }
    const r = _mt.apply(this, arguments);
    markPinClear();
    return r;
  };
}
// the chart mark's pin steps out of the way: below the event pin when they meet, and hidden under the guide card
function markPinClear() {
  const P = WMK.pin;
  if (!P || P.style.display === 'none') return;
  if (time - PINC.mk < 0.2 && time >= PINC.mk) return;
  PINC.mk = time;
  P.style.marginTop = '0px';
  P.style.visibility = '';
  // (there: you can see it yourself)
  if (LOG.mark && Math.hypot(LOG.mark.x - B.x, LOG.mark.z - B.z) < (REG.on ? 18 : 45)) {
    P.style.visibility = 'hidden';
    return;
  }
  // (at sea on a phone nothing is measured: every text hangs at the top, and both pins know where they are)
  if (document.body.classList.contains('slotOn')) {
    const E = $('evPin');
    if (E.style.display === 'block' && E._x !== undefined) {
      const w = 7 * ((P.lastChild.textContent.length + E.lastChild.textContent.length) / 2) + 16;
      if (Math.abs(E._x - P._x) < w && Math.abs(E._y - P._y) < 36) {
        if (LOG.mark) stS(E, 'display', 'none');
        else P.style.visibility = 'hidden'; // (your own mark stays; where the story goes next can wait until this is past)
      }
    }
    return;
  }
  const shown = el => el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.05 && (el.textContent || '').trim();
  const hit = (a, b) => !(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top);
  const O = $('obCard');
  if (shown(O) && hit(P.getBoundingClientRect(), O.getBoundingClientRect())) {
    P.style.visibility = 'hidden';
    return;
  }
  const E = $('evPin');
  if (shown(E)) {
    const pr = P.getBoundingClientRect(),
      er = E.getBoundingClientRect();
    if (hit(pr, er)) E.style.display = 'none'; // (two labels in one place: yours stays)
  }
}
// ---------- less on screen ----------
if (typeof MOBILE !== 'undefined' && MOBILE) {
  const b = $('bEdit');
  if (b) b.style.setProperty('display', 'none', 'important');
}
SEA_TICKS.push(dt => {
  HUDT.t -= dt;
  evPinTick();
  if (HUDT.t < 0) {
    HUDT.t = 0.1;
    HUDT.ran = performance.now();
    hudStack();
  }
});
// the stack also runs when not at sea (ashore or on the title, the bars just hide)
setInterval(() => {
  if (performance.now() - (HUDT.ran || 0) < 400) return; // (at sea it runs anyway)
  try {
    hudStack();
  } catch (e) {}
}, 250);
