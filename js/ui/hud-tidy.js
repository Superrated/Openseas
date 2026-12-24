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
    max = small ? 1 : 2,
    z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiz')) || 1;
  const reel = typeof REEL !== 'undefined' && REEL.on,
    busy = reel || (typeof SPY !== 'undefined' && SPY.on) || $('pnl').style.display === 'flex';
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
  const E = ENC.cur;
  if (E) {
    const k = E.k;
    if (k === 'bottle' && E.x !== undefined) return { x: E.x, z: E.z, name: 'A bottle' };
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
      { wreck: 'A wreck', trader: 'Rival trader', dolphins: 'Dolphins', buoy: 'Bell buoy' }[S.k] ||
      (K && K.name) ||
      'Something';
    if (S.k === 'dolphins') return { x: S.x, z: S.z, name: nm };
    return { x: S.x, z: S.z, name: nm };
  }
  if (RACE.state === 'on' && RACE.gates[RACE.i]) return { x: RACE.gates[RACE.i].x, z: RACE.gates[RACE.i].z, name: 'Gate ' + RACE.i };
  if (typeof RUN !== 'undefined' && RUN.to && dist2(RUN.to.o.x, RUN.to.o.z) < 1500) return { x: RUN.to.o.x, z: RUN.to.o.z, name: 'Next buoy' };
  if (typeof SIGHT !== 'undefined' && SIGHT.cur)
    return { x: SIGHT.cur.x, z: SIGHT.cur.z, name: SIGHT.cur.kind === 'shoal' ? 'A shoal' : 'A fisher' };
  if (typeof COG !== 'undefined' && COG.on)
    return { x: COG.x, z: COG.z, name: 'A trading cog' + (COG.name ? ' · ' + COG.name : '') };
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
  const X = (sx * 0.5 + 0.5) * innerWidth;
  let Y = (sy * 0.5 + 0.5) * innerHeight;
  Y = pinClampY(Y);
  stS(P, 'display', 'block');
  stS(P, 'transform', `translate(${X.toFixed(0)}px, ${Y.toFixed(0)}px)`);
  if (P.classList.contains('red') !== !!T.red) P.classList.toggle('red', !!T.red);
  stS(P.firstChild, 'transform', `rotate(${(off ? Math.atan2(sx, -sy) : Math.PI).toFixed(2)}rad)`);
  {
    const tx = T.name + ' · ' + fmtM(d);
    if (P.lastChild.textContent !== tx) P.lastChild.textContent = tx;
  }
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
  for (const id of ['obCard', 'crsTip', 'seaPill', 'cargoHud', 'qhud', 'enc']) {
    const r = vis(id);
    if (!r) continue;
    if (r.top < innerHeight * 0.5) top = Math.max(top, r.bottom + 18);
    else bot = Math.min(bot, r.top - 46);
  }
  const l = vis('line');
  if (l && l.top > innerHeight * 0.4) bot = Math.min(bot, l.top - 46);
  PINC.top = top;
  PINC.bot = bot;
}
// ---------- announcements: when something turns up, say so ----------
function announce(title, sub) {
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
{
  const _es = encStart;
  encStart = function (k) {
    const r = _es.apply(this, arguments);
    try {
      const E = ENC.cur;
      if (E && (E.k === 'bottle' || E.k === 'cargo')) {
        const x = E.x !== undefined ? E.x : ENC.tgt && ENC.tgt.x,
          z = E.z !== undefined ? E.z : ENC.tgt && ENC.tgt.z;
        if (x !== undefined)
          setTimeout(
            () =>
              hint(
                (E.k === 'bottle' ? 'a bottle bobbing ' : 'cargo adrift ') +
                  'to the ' +
                  dirWord(x, z) +
                  ' · follow the gold arrow'
              ),
            600
          );
      }
    } catch (e) {}
    return r;
  };
}
{
  const _t = SEA_TICKS;
  let last = null;
  _t.push(() => {
    const S = typeof SEV !== 'undefined' ? SEV.cur : null;
    if (S && S !== last) {
      last = S;
      const nm = {
        wreck: ['A wreck', 'a wreck to the '],
        trader: ['A rival trader', 'her sails to the '],
        dolphins: ['Dolphins', 'dolphins at the bow · follow them '],
        buoy: ['A bell buoy', 'a buoy rings to the ']
      }[S.k];
      if (nm) announce(nm[0], nm[1] + (S.k === 'dolphins' ? '' : dirWord(S.x, S.z)));
    }
    if (!S) last = null;
  });
}
if (typeof cogStart === 'function') {
  const _cs = cogStart;
  cogStart = function () {
    const was = COG.on;
    const r = _cs.apply(this, arguments);
    try {
      if (!was && COG.on)
        announce(
          'A trading cog' + (COG.name ? ' · ' + COG.name : ''),
          'a big trader under sail to the ' + dirWord(COG.x, COG.z)
        );
    } catch (e) {}
    return r;
  };
}
// ---------- your chart mark, when it sits on an island ----------
{
  const _mt = markTick;
  markTick = function (dt) {
    const M = LOG.mark;
    if (M && !/^(Practice buoy|Zoutmond harbour)/.test(M.name || '')) {
      const e = ISL.find(q => Math.hypot(q.o.x - M.x, q.o.z - M.z) < q.o.r + 30);
      if (e && Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 70) {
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
    if (hit(pr, er)) P.style.marginTop = Math.round(er.bottom - pr.top + 6) + 'px';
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
    hudStack();
  }
});
// the stack also runs when not at sea (ashore or on the title, the bars just hide)
setInterval(() => {
  try {
    hudStack();
  } catch (e) {}
}, 250);
