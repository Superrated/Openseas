// =====================================================================
//  DOCKING AND CASTING OFF, the way a good sailor does it
//   Dock:     from wherever she is she follows one long curve in, losing way as she goes; half way the sail comes down; she comes to lie
//             alongside the jetty, touches, two lines go over to the posts, and only then the harbourmaster speaks.
//             (No jetty here, or no room beside it? Then she glides to deep water off the landing, bow to the shore, and drops the anchor.)
//   Cast off: the lines come aboard, she slips sideways off the jetty and a little astern, turns, the sail goes up and draws, and she
//             gathers way out to open water. Take the helm any time after the first moment and she is yours.
//   Also: a treasure map's chest is dug up from the harbour card of its island (no walking needed).
// =====================================================================
const DOCK = { on: false, t: 0, T: 4, out: null, tie: 0, tied: null, furl: 0, view: 0 };
const dockHerm = (a, b, ma, mb, k) => {
  const k2 = k * k,
    k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a + (k3 - 2 * k2 + k) * ma + (3 * k2 - 2 * k3) * b + (k3 - k2) * mb;
};
// a curve of one or two pieces: [x, z, direction x, direction z] at k
function dockPath(L) {
  const n = L.length - 1;
  return k => {
    const u = Math.min(n - 1e-6, Math.max(0, k * n)),
      i = Math.floor(u),
      a = L[i],
      b = L[i + 1];
    return [dockHerm(a[0], b[0], a[2], b[2], u - i), dockHerm(a[1], b[1], a[3], b[3], u - i)];
  };
}
// the same curve at an even pace: equal steps of k are equal metres. (As it was drawn she crept round the bends and shot down the straights)
function dockEven(P) {
  const n = 64,
    L = [0];
  let p = P(0);
  for (let i = 1; i <= n; i++) {
    const q = P(i / n);
    L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
    p = q;
  }
  if (!(L[n] > 0.01)) return P;
  return k => {
    const d = Math.min(1, Math.max(0, k)) * L[n];
    let i = 1;
    while (i < n && L[i] < d) i++;
    return P((i - 1 + (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])) / n);
  };
}
// the highest ground (or stone, or jetty) under a curve, and how long it is
function dockProbe(P, from) {
  let top = -99,
    len = 0,
    p = P(0);
  for (let k = 1; k <= 30; k++) {
    const q = P(k / 30);
    len += Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (k / 30 > (from || 0)) top = Math.max(top, groundH(q[0], q[1]));
    p = q;
  }
  return [top, len];
}
// a place beside the jetty: which way it runs, and the free side of it
function dockBerth(e) {
  const j = (e.lms || []).find(q => q.id === 'jetty');
  if (!j) return null;
  const x = e.o.x + j.x,
    z = e.o.z + j.z;
  if (Math.hypot(x - B.x, z - B.z) > 120) return null;
  let best = null;
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * TAU,
      ix = Math.cos(a),
      iz = Math.sin(a);
    let n = 0;
    for (const r of [3, 5, 7, 9, 11]) for (const w of [-0.7, 0, 0.7]) if (groundH(x + ix * r - iz * w, z + iz * r + ix * w) > 0.5) n++;
    // (towards the island, not along a quay)
    const s = n + 0.5 * -((ix * j.x + iz * j.z) / (Math.hypot(j.x, j.z) || 1));
    if (n >= 12 && (!best || s > best.s)) best = { s, ix, iz };
  }
  if (!best) return null;
  const { ix, iz } = best;
  for (const s of [1, -1]) {
    // (looking out along the jetty, the islanders' own rowing boat always lies on the other side)
    const px = iz * s,
      pz = -ix * s,
      bx = x + ix * 1.2 + px * 3.75,
      bz = z + iz * 1.2 + pz * 3.75;
    if ([[0, 0], [2.6, 0], [-3, 0], [0, 1.2]].every(([a, b]) => groundH(bx + ix * a + px * b, bz + iz * a + pz * b) < -0.7))
      return { x: bx, z: bz, ix, iz, px, pz, posts: [[x + ix * 3.6 + px * 1.35, z + iz * 3.6 + pz * 1.35], [x - ix * 1.0 + px * 2.2, z - iz * 1.0 + pz * 2.2]] };
  }
  return null;
}
// where the camera hangs best while she lies there: nothing tall in it, nothing right behind it
function dockView(x, z, h, e) {
  let best = 0.3,
    bs = 1e9;
  for (const y of [0.3, -0.3, 0.6, -0.6, 0, 1, -1, 1.4, -1.4, 2, -2]) {
    let s = Math.abs(y) * 0.5;
    for (const r of [6, 10, 15]) {
      const cx = x + Math.sin(h + y) * r,
        cz = z + Math.cos(h + y) * r;
      if (groundH(cx, cz) > 0.4) s += 2;
      if (((e && e.lms) || []).some(q => q.r && Math.hypot(e.o.x + q.x - cx, e.o.z + q.z - cz) < q.r + 4)) s += 3;
    }
    if (s < bs) bs = s, (best = y);
  }
  return best;
}
function dockStart(e) {
  if (DOCK.on || !landing) return;
  const L = landing,
    v0 = Math.max(0.6, B.speed || 0),
    fx = -Math.sin(B.h),
    fz = -Math.cos(B.h),
    J = dockBerth(e);
  let to = null,
    P = null;
  if (J) {
    const d = Math.hypot(J.x - B.x, J.z - B.z),
      m = clamp(d * 0.9, 6, 26),
      A = [B.x, B.z, fx * m, fz * m],
      Z = [J.x, J.z, J.ix * clamp(d * 0.7, 5, 14), J.iz * clamp(d * 0.7, 5, 14)],
      W = (o, w) => [J.x - J.ix * o + J.px * w, J.z - J.iz * o + J.pz * w],
      tries = [[A, Z]];
    for (const [o, w] of [[10, 2], [14, 5], [12, 10], [18, -4], [9, 13], [24, 0], [22, 12], [24, -14], [34, -8], [34, 14], [16, 22]]) {
      const w0 = W(o, w),
        tx = J.x - B.x,
        tz = J.z - B.z,
        l = Math.hypot(tx, tz) || 1,
        mx = (tx / l + J.ix) * 6,
        mz = (tz / l + J.iz) * 6;
      tries.push([[B.x, B.z, fx * m * 0.7, fz * m * 0.7], [w0[0], w0[1], mx, mz], [Z[0], Z[1], J.ix * 9, J.iz * 9]]);
    }
    let bt = 1e9;
    for (const T of tries) {
      const p = dockPath(T),
        q = dockProbe(p, 0.06),
        s = Math.max(-0.6, q[0]) * 60 + q[1];
      if (s < bt) bt = s, (P = p), (DOCK.len = q[1]), (DOCK.top = q[0]);
    }
    if (DOCK.top < -0.4) to = { h1: Math.atan2(-J.ix, -J.iz), J };
  }
  if (!to) {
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
        mx += dx * 3.5;
        mz += dz * 3.5;
        break;
      }
    }
    if (Math.hypot(mx - B.x, mz - B.z) > 45 || groundH(mx, mz) > -1.2) {
      mx = B.x;
      mz = B.z;
    } // (far out, or no clear water found: just stop where she is)
    const d = Math.hypot(mx - B.x, mz - B.z),
      m = Math.min(d, 12);
    P = dockPath([[B.x, B.z, fx * m * 0.8, fz * m * 0.8], [mx, mz, -dx * m * 0.5, -dz * m * 0.5]]);
    if (dockProbe(P, 0.06)[0] > -0.6) P = dockPath([[B.x, B.z, mx - B.x, mz - B.z], [mx, mz, mx - B.x, mz - B.z]]);
    DOCK.len = dockProbe(P)[1];
    to = { h1: Math.atan2(-(L.x - mx), -(L.z - mz)), J: null };
  }
  // (the further off, the longer it takes: with one limit for all she raced in from far. The player, 27 December: "hyperspeed")
  const T = clamp((1.6 * DOCK.len) / Math.max(v0, 3.5), 3.4, Math.min(13, 3.4 + 0.13 * DOCK.len));
  P = dockEven(P);
  Object.assign(DOCK, { on: true, t: 0, T, e, P, hurry: 0, h1: to.h1, J: to.J, a: clamp((v0 * T) / Math.max(DOCK.len, 0.5), 0.6, 2.4), px: B.x, pz: B.z, v0, tie: 0, out: null });
  const end = P(1);
  DOCK.view = dockView(end[0], end[1], to.h1, e);
  if (FSH.state !== 'off') fishReel();
  if (SPY.on) spyToggle(false);
  document.body.classList.add('docking');
}
// ---------- the two lines ----------
const DLN = { m: null, k: 0 };
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(2 * 8 * 12 * 3), 3));
  DLN.m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xd9c08c, side: THREE.DoubleSide }));
  DLN.m.geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(2 * 8 * 12 * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  DLN.m.frustumCulled = false;
  DLN.m.visible = false;
  DLN.m.userData.noPoly = true;
  scene.add(DLN.m);
}
const _dl = new THREE.Vector3();
function dockLines(J, k) {
  // k 0..1: thrown (or, going down, taken aboard)
  DLN.m.visible = !!J && k > 0.01;
  if (!DLN.m.visible) return;
  const A = DLN.m.geometry.attributes.position.array;
  let n = 0;
  boat.updateWorldMatrix(true, false);
  J.posts.forEach((p, i) => {
    const u = clamp(k * 1.35 - i * 0.35, 0, 1),
      side = Math.sign((p[0] - B.x) * Math.cos(B.h) - (p[1] - B.z) * Math.sin(B.h)) || 1;
    _dl.set(side * (i ? 0.8 : 0.5), 1.0, i ? 1.9 : -2.3).applyMatrix4(boat.matrixWorld);
    const y1 = 1.55 + (DOCK.e && DOCK.e.o.big ? landUp(DOCK.e) : 0),
      ex = _dl.x + (p[0] - _dl.x) * u,
      ez = _dl.z + (p[1] - _dl.z) * u,
      ey = _dl.y + (y1 - _dl.y) * u + 1.5 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0),
      at = q => [_dl.x + (ex - _dl.x) * q, _dl.y + (ey - _dl.y) * q - (0.28 + 0.03 * Math.sin(time * 1.4 + i)) * Math.sin(Math.PI * q) * u, _dl.z + (ez - _dl.z) * q],
      l = Math.hypot(ex - _dl.x, ez - _dl.z) || 1,
      wx = (-(ez - _dl.z) / l) * 0.06,
      wz = ((ex - _dl.x) / l) * 0.06;
    for (let s = 0; s < 8; s++) {
      const a = at(s / 8),
        b = at((s + 1) / 8);
      for (const [ox, oy, oz] of [[wx, 0, wz], [0, 0.06, 0]])
        for (const [q, m] of [[a, -1], [b, -1], [b, 1], [a, -1], [b, 1], [a, 1]]) {
          A[n++] = q[0] + ox * m;
          A[n++] = q[1] + oy * m;
          A[n++] = q[2] + oz * m;
        }
    }
  });
  DLN.m.geometry.attributes.position.needsUpdate = true;
}
// (in a hurry? A tap on the screen, and she gets on with it)
addEventListener('pointerdown', () => {
  if (DOCK.on && DOCK.t > 0.5) DOCK.hurry = 1;
});
function dockPut(p, h, dt) {
  if (dt > 0) B.speed = Math.min(12, Math.hypot(p[0] - DOCK.px, p[1] - DOCK.pz) / dt);
  B.x = DOCK.px = p[0];
  B.z = DOCK.pz = p[1];
  const w = wrapA(h - B.h);
  B.h += w * Math.min(1, dt * 3.2);
  B.hv = 0;
  B.lean += (clamp(-w * 0.8, -0.5, 0.5) - B.lean) * Math.min(1, dt * 4);
  B.knock = B.over = 0;
}
SEA_TICKS.push(dt => {
  // the sail: down as she comes in, up again when she is clear
  const down = DOCK.on ? DOCK.t > DOCK.T * 0.42 : DOCK.out ? DOCK.out.t < DOCK.out.T * 0.42 : !!HBR.e && !MENU.title;
  DOCK.furl = down ? 1 : 0;
  if (DOCK.on) {
    if (DOCK.hurry) dt *= 1.6; // (gently: a thumb that was still steering counts as a tap too)
    DOCK.t += dt;
    const k = Math.min(1, DOCK.t / DOCK.T),
      a = DOCK.a,
      s = Math.min(1, a * k + (3 - 2 * a) * k * k + (a - 2) * k * k * k), // (she starts at the speed she had, and ends still)
      p = DOCK.P(s),
      q = DOCK.P(Math.min(1, s + 0.03)),
      dx = q[0] - p[0],
      dz = q[1] - p[1],
      al = Math.hypot(dx, dz) > 0.02 && s < 0.97 ? Math.atan2(-dx, -dz) : DOCK.h1;
    if (k < 1) dockPut(p, al + wrapA(DOCK.h1 - al) * smooth(0.6, 0.95, s), dt);
    else {
      dockPut(p, DOCK.h1, dt);
      B.speed = 0;
      B.h += wrapA(DOCK.h1 - B.h) * Math.min(1, dt * 5);
    }
    B.sheet += (0.9 - B.sheet) * Math.min(1, dt * 1.5) * (k < 0.5 ? 1 : 0);
    cam.yo += (DOCK.view * smooth(0.1, 0.8, k) - cam.yo) * Math.min(1, dt * 1.6);
    cam.idle = 0;
    if (k >= 1) {
      // alongside: she touches, the lines go over, a breath
      if (!DOCK.tie) {
        B.heel = (B.heel || 0) + 0.07; // (a nudge)
        thud(0.16);
        if (!B.anchor) toggleAnchor();
        if (DOCK.J) {
          heroWave(DOCK.J.posts[0][0], DOCK.J.posts[0][1]);
          whoosh(0.1, false);
          DOCK.tied = DOCK.J;
        }
      }
      DOCK.tie += dt;
      if (DOCK.tie > (DOCK.J ? 1.7 : 0.7)) {
        DOCK.on = false;
        document.body.classList.remove('docking');
        openHarbour(DOCK.e);
        const p = $('pnl');
        p.classList.remove('cardOut');
        p.classList.remove('cardIn');
        void p.offsetWidth;
        p.classList.add('cardIn');
      }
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
    const k = Math.max(0, Math.min(1, (O.t - O.wait) / O.T)),
      s = (3 - O.m) * k * k + (O.m - 2) * k * k * k;
    dockPut(O.P(s), O.h0 + wrapA(O.h - O.h0) * smooth(0.08, 0.72, k), dt);
    cam.yo += (DOCK.view * (1 - smooth(0, 0.8, k)) - cam.yo) * Math.min(1, dt * 1.8);
    cam.idle = 0;
    // (the helm is yours as soon as she is clear)
    if (k >= 1 || (k > 0.5 && Math.abs(inX()) > 0.3)) {
      B.speed = Math.max(B.speed, 2.4);
      whoosh(0.16, true);
      B.pop = 1;
      DOCK.out = null;
      document.body.classList.remove('docking');
    }
  }
  // the lines
  const want = DOCK.tied && ((DOCK.on && DOCK.tie > 0) || HBR.e) ? 1 : 0;
  if (DLN.k !== want) DLN.k = clamp(DLN.k + (want ? dt / 1.1 : -dt / 0.6), 0, 1);
  if (DLN.k <= 0 && !want) DOCK.tied = null;
  if (DOCK.tied || DLN.m.visible) dockLines(DOCK.tied, DLN.k);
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
  // off the jetty first, then out along whichever of twenty-four ways is clear, open, and asks the least turning
  const J = DOCK.tied,
    hx = -Math.sin(B.h),
    hz = -Math.cos(B.h),
    ox = J ? J.px : 0,
    oz = J ? J.pz : 0;
  let best = null;
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * TAU,
      fx = -Math.sin(a),
      fz = -Math.cos(a);
    let far = -99;
    for (const r of [34, 44, 56]) far = Math.max(far, groundH(B.x + fx * r, B.z + fz * r));
    for (const R of [30, 20, 12]) {
      const P = dockPath([[B.x, B.z, ox * 9 - hx * 9, oz * 9 - hz * 9], [B.x + fx * R + ox * 4, B.z + fz * R + oz * 4, fx * R * 1.1, fz * R * 1.1]]),
        q = dockProbe(P, 0.12);
      if (q[0] > -0.8) continue;
      const out = e ? (fx * (B.x - e.o.x) + fz * (B.z - e.o.z)) / Math.max(1, Math.hypot(B.x - e.o.x, B.z - e.o.z)) : 0,
        s = (far > -1 ? 6 : 0) + (30 - R) * 0.15 - 2.2 * out + 0.25 * Math.abs(wrapA(a - B.h)) + (Math.abs(wrapA(a - WIND.wf)) < D.sail.nogo ? 1.2 : 0);
      if (!best || s < best.s) best = { s, P, a, len: q[1] };
      break;
    }
  }
  if (!best) {
    // hemmed in: just turn her to the open side and let the player sail
    const a = e ? Math.atan2(-(B.x - e.o.x), -(B.z - e.o.z)) : B.h;
    best = { P: () => [B.x, B.z], a, len: 1 };
  }
  const T = clamp(best.len / 4.2, 3.4, 7);
  DOCK.out = { t: 0, wait: J ? 0.7 : 0.25, T, P: dockEven(best.P), h0: B.h, h: best.a, m: clamp((3.8 * T) / Math.max(best.len, 1), 0.6, 2.6) };
  DOCK.px = B.x;
  DOCK.pz = B.z;
  document.body.classList.add('docking');
  if (J) whoosh(0.08, true);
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
  // one button at the foot of every card, and it says what it does: Cast off on the harbour card, Back on a page behind it, Close anywhere else
  const main = () => PL.cur ? !!$('pnlB').querySelector('.hbList') : !!$('pnlB').querySelector('.hbMain');
  x.onclick = function () {
    if (HBR.e) return main() ? castOff() : hbReshow();
    return _x && _x.apply(this, arguments);
  };
  new MutationObserver(() => {
    const w = !HBR.e ? 'Close' : main() ? 'Cast off' : 'Back to the harbour';
    if (x.textContent !== w) x.textContent = w;
  }).observe($('pnlB'), { childList: true });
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
