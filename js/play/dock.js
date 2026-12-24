// =====================================================================
//  DOCKING AND CASTING OFF, gracefully
//   Dock:     she glides in over a second and a half, turns her bow to the quay, drops the anchor
//             (you hear the chain), the camera swings round a little, then the harbour card slides up.
//   Cast off: the card slides away, the anchor comes up, she turns her bow out to sea and gets a
//             gentle push, so you are sailing again without fumbling.
//   Also: a treasure map's chest is dug up from the harbour card of its island (no walking needed).
// =====================================================================
const DOCK = { on: false, t: 0, T: 1.6, out: null };
function dockStart(e) {
  if (DOCK.on || !landing) return;
  const L = landing;
  let dx = B.x - L.x,
    dz = B.z - L.z;
  const dl = Math.hypot(dx, dz) || 1;
  dx /= dl;
  dz /= dl;
  // the mooring: back from the landing along the way you came, to the first deep-enough water, plus a little
  let mx = L.x,
    mz = L.z;
  for (let s = 0; s < 60; s += 1) {
    mx = L.x + dx * s;
    mz = L.z + dz * s;
    if (groundH(mx, mz) < -1.2) {
      mx += dx * 2.5;
      mz += dz * 2.5;
      break;
    }
  }
  if (Math.hypot(mx - B.x, mz - B.z) > 45 || groundH(mx, mz) > -1.2) {
    mx = B.x;
    mz = B.z;
  } // (far out, or no clear water found: just stop where she is)
  const h1 = Math.atan2(-(L.x - mx), -(L.z - mz));
  Object.assign(DOCK, { on: true, t: 0, e, x0: B.x, z0: B.z, h0: B.h, v0: B.speed, x1: mx, z1: mz, h1 });
  if (FSH.state !== 'off') fishReel();
  if (SPY.on) spyToggle(false);
  $('bShore').style.opacity = 0.4;
}
SEA_TICKS.push(dt => {
  if (DOCK.on) {
    DOCK.t += dt;
    const k = Math.min(1, DOCK.t / DOCK.T),
      s = k * k * (3 - 2 * k);
    B.x = DOCK.x0 + (DOCK.x1 - DOCK.x0) * s;
    B.z = DOCK.z0 + (DOCK.z1 - DOCK.z0) * s;
    B.h = DOCK.h0 + wrapA(DOCK.h1 - DOCK.h0) * s;
    B.speed = DOCK.v0 * (1 - s);
    B.hv = 0;
    if (typeof cam !== 'undefined') {
      cam.yo += (0.55 - cam.yo) * Math.min(1, dt * 2);
      cam.idle = 0;
    }
    if (k > 0.55 && !B.anchor) toggleAnchor();
    if (k >= 1) {
      DOCK.on = false;
      $('bShore').style.opacity = '';
      openHarbour(DOCK.e);
      const p = $('pnl');
      p.classList.remove('cardOut');
      p.classList.remove('cardIn');
      void p.offsetWidth;
      p.classList.add('cardIn');
    }
  }
  if (
    HBR.e &&
    !DOCK.on &&
    $('pnl').style.display !== 'flex' &&
    !(typeof MENU !== 'undefined' && MENU.paused)
  ) {
    if (HBR.paused) {
      HBR.paused = false;
      openHarbour(HBR.e);
    } else castOff();
  }
  if (DOCK.out) {
    const O = DOCK.out;
    O.t += dt;
    const k = Math.min(1, O.t / 1.8);
    B.h += wrapA(O.h - B.h) * Math.min(1, dt * 2.2);
    if (B.speed < O.v) B.speed += (O.v - B.speed) * Math.min(1, dt * 1.5);
    if (k >= 1) DOCK.out = null;
  }
});
function castOff() {
  const e = HBR.e;
  const p = $('pnl');
  p.classList.remove('cardIn');
  p.classList.add('cardOut');
  setTimeout(() => {
    p.style.display = 'none';
    p.classList.remove('cardOut');
  }, 260);
  HBR.e = null;
  HBT.on = false;
  if (B.anchor) toggleAnchor();
  // head for open water: of sixteen directions, the one where the sea is deepest a little way off (not just 'away from the middle': in a harbour that can be a quay)
  // (and with nothing tall where the camera will hang, behind her: it could end up inside the lighthouse)
  let best = null,
    bd = 1e9,
    bs = 1e9;
  const lms = (e && e.lms) || [];
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU,
      fx = -Math.sin(a),
      fz = -Math.cos(a);
    let worst = -99;
    for (const r of [6, 12, 20, 30]) {
      worst = Math.max(worst, groundH(B.x + fx * r, B.z + fz * r));
    }
    let score = worst + (e ? (0.4 * (fx * (e.o.x - B.x) + fz * (e.o.z - B.z))) / Math.max(1, Math.hypot(e.o.x - B.x, e.o.z - B.z)) : 0);
    for (const r of [7, 13, 19])
      if (lms.some(q => q.r && Math.hypot(e.o.x + q.x - (B.x - fx * r), e.o.z + q.z - (B.z - fz * r)) < q.r + 2.5)) score += 3;
    if (worst < -1 && score < bs) {
      bs = score;
      bd = worst;
      best = a;
    }
  }
  if (best !== null && bd < -1.0) DOCK.out = { t: 0, h: best, v: 1.6 };
  else if (e) {
    const ax = B.x - e.o.x,
      az = B.z - e.o.z;
    DOCK.out = { t: 0, h: Math.atan2(-ax, -az), v: 0.8 };
  }
}
// Dock glides in first; the card opens when she is tied up
$('bShore').onclick = () => {
  const e = hbIsland();
  if (e && !DOCK.on && !HBR.e) dockStart(e);
};
// leaving the card (Cast off, or Close on any harbour panel) casts off
{
  const x = $('pnlX'),
    _x = x.onclick;
  x.onclick = function () {
    if (HBR.e) return castOff();
    return _x && _x.apply(this, arguments);
  };
}
// on the harbour card: an old treasure map (from before the map pieces) is dug up here; your chart mark is reached
HB_ARRIVE.push(e => {
  if (LOG.mark && Math.hypot(LOG.mark.x - e.o.x, LOG.mark.z - e.o.z) < e.o.r + 40) markClear();
});
hbAddRows(12, e => {
  const T = LOG.tmap;
  if (!(T && T.isl === e.o.name)) return null;
  return hbRow('&#10005;', 'Dig up the treasure', 'the map says: ' + T.hint, () => {
    const n = 40 + Math.floor(Math.random() * 30);
    LOG.tmap = null;
    if (ENC.xm) ENC.xm.visible = false;
    encHUD('');
    placeEl.textContent = 'Treasure!';
    placeEl.style.opacity = 1;
    placeT = 3;
    if (typeof chime === 'function') chime([72, 76, 79, 84], 0.12, 0.1);
    coins(n, 'you dig up an old sea chest');
    saveLog();
    openHarbour(e);
  });
});

// pausing while docked: the card comes back when you resume (instead of being left half-docked)
{
  const _mp = menuPause;
  menuPause = function (on) {
    if (on && HBR.e) HBR.paused = true;
    return _mp.apply(this, arguments);
  };
}
// the anchor stays down while you are tied up (Cast off lifts it)
{
  const _ta = toggleAnchor;
  toggleAnchor = function () {
    if (HBR.e && B.anchor) return;
    return _ta.apply(this, arguments);
  };
  $('bAnchor').onclick = toggleAnchor;
}
// no market or logbook over the pause menu (a key press could open one)
for (const n of ['openLogbook', 'openTrade', 'openQuest']) {
  const f = window[n];
  if (typeof f !== 'function') continue;
  window[n] = function () {
    if (typeof MENU !== 'undefined' && MENU.paused) return;
    return f.apply(this, arguments);
  };
}
// docking always puts the line and the reel away
{
  const _fr = fishReel;
  fishReel = function () {
    const r = _fr.apply(this, arguments);
    if (typeof REEL !== 'undefined' && REEL.on) {
      REEL.on = false;
      REEL.hold = false;
      REEL.el.classList.remove('on');
    }
    return r;
  };
}

// tied up, but no card showing (a popup closed it, a pause, a stray Close): bring the card back
function hbReshow() {
  const e = HBR.e;
  if (!e) return;
  if (e.place && typeof plDraw === 'function') {
    plDraw();
    $('pnl').style.display = 'flex';
  } else openHarbour(e);
}
// (on its own timer: the sea's ticks don't all run while you're tied up)
setInterval(() => {
  const hidden =
    HBR.e &&
    $('pnl').style.display !== 'flex' &&
    !(typeof MENU !== 'undefined' && (MENU.paused || MENU.title)) &&
    !(typeof WC !== 'undefined' && WC.open) &&
    !(typeof chartOpen !== 'undefined' && chartOpen) &&
    !DOCK.on &&
    !DOCK.out;
  HBR.lostN = hidden ? (HBR.lostN || 0) + 1 : 0;
  if (HBR.lostN >= 2) {
    HBR.lostN = 0;
    hbReshow();
  }
}, 300);
