// =====================================================================
//  THE FIRE UNDER, THE RUN: the ash comes up behind you, and row after row of vents lies across your way to the Arch. The sea of fire taught
//  what they do: where the water bubbles a vent is about to blow, and where one has just blown the steam carries you. So: ride the steam, keep
//  clear of the red rings (the harbourmaster's words).
//    a row        five vents side by side. In all but one the water boils in a red ring; out of one stands a white column of steam. Through the
//                 steam: a rush, a note, and the ash falls back. The others go up on both sides as you shoot through
//    the catch    the steam is never straight ahead: whoever just steers for the Arch sails on to a vent that is about to blow
//    the ash      it gains on you all the time (EMB.L, the gauge); a ride throws it back, a vent under you lets it come on
//    lost         it goes over you, the sea draws back like a breath and takes you a little way back with it. Three seconds, and you run again
//    easier       every defeat (LOG.gtry.ember, play/guardians.js: guardEase): slower ash, two columns in a row; after three every vent in your way
//                 is steam and the current runs to the Arch, so nobody is ever stuck
//  How robots fare: tests/guards.js. How it starts, the Arch and what comes after: play/guardians2.js.
// =====================================================================
const ASH = {
  LAST: [21, 29, 40, 60], // seconds the ash needs to come up to you, after 0, 1, 2, 3 defeats
  RIDE: 0.46, // what a ride puts between you and it (1 = as far off as it gets)
  BLOWN: 0.26, // what a vent under you takes off
  ROWS: 86, // metres to the next row
  LANE: 17, // metres between the vents
  WIDE: 8, // how near counts
  FROM: 900, // the longest run, in metres
  AGAIN: 540, // after a defeat it is at least this far
  BACK: 3
};
const ashEase = () => guardEase('ember');
// ---------- the vents ----------
function ashVent(x, z, open) {
  const g = new THREE.Group(),
    base = new THREE.Mesh(AMBG.quad, AMBM.glow.clone()),
    V = { x, z, open, g, base, puffs: [], ph: Math.random() * 6, t: 0, blown: 0 };
  base.scale.setScalar(open ? 10 : 12);
  base.position.y = 0.2;
  g.add(base);
  if (open) {
    V.foot = gdGlow(0xffe2a0, 11);
    V.foot.material.fog = false;
    V.foot.position.y = 2;
    g.add(V.foot);
    for (let k = 0; k < 10; k++) {
      const p = gdGlow(k % 2 ? 0xffffff : 0xfff0dc, 6);
      p.material.blending = THREE.NormalBlending; // (light added to a pale sky is nothing)
      p.material.fog = false;
      g.add(p);
      V.puffs.push(p);
    }
  } else {
    V.ring = softRing(5.8, 8.2, { color: 0xff2a12, opacity: 0.9, torn: 0.15 });
    V.ring.position.y = 0.8;
    V.glow = gdGlow(0xff3212, 12);
    V.glow.material.blending = THREE.NormalBlending;
    V.glow.material.fog = false;
    V.glow.position.y = 2;
    V.hot = gdGlow(0xffc25a, 5);
    V.hot.material.fog = false;
    V.hot.position.y = 1.2;
    g.add(V.ring, V.glow, V.hot);
  }
  g.position.set(x, 0, z);
  EMB.g.add(g);
  return V;
}
function ashRow() {
  const A = EMB.A,
    E = ashEase(),
    d = Math.hypot(A.x - B.x, A.z - B.z),
    ux = (A.x - B.x) / d,
    uz = (A.z - B.z) / d,
    r = Math.min(ASH.ROWS + (EMB.n ? 0 : 20) + 2.2 * B.speed - 18, d - 60),
    at = k => ({ x: B.x + ux * r - uz * ASH.LANE * k, z: B.z + uz * r + ux * ASH.LANE * k }),
    free = k => {
      const p = at(k);
      return bellsFree(p.x, p.z) && groundH((p.x + B.x) / 2, (p.z + B.z) / 2) < -3;
    };
  // (one lane over or two, and not three times to the same side)
  let L = [1, -1, 2, -2].filter(free).sort((a, b) => Math.random() - 0.5 + 0.35 * Math.sign(EMB.side || 0) * (Math.sign(a) - Math.sign(b)));
  if (E >= 3 || !L.length) L = [0];
  const open = [L[0]];
  if (E === 2) open.push(-Math.sign(L[0]));
  if (E >= 3) open.push(-1, 1);
  EMB.side = Math.sign(L[0]);
  EMB.n++;
  const R = { v: [], ux, uz, x: at(0).x, z: at(0).z, done: 0, open: L[0] };
  for (let k = -2; k <= 2; k++) {
    const p = at(k);
    if (groundH(p.x, p.z) < -2.5) R.v.push(ashVent(p.x, p.z, open.includes(k)));
  }
  EMB.rows.push(R);
}
// one goes up
function ashBlow(V, big) {
  V.blown = 0.01;
  splash(V.x, V.z, big ? 5 : 3.6);
  emberSparks(V.x, 1, V.z, big ? 26 : 12, 17, 5, 0.9);
  V.ring.material.opacity = 0;
  V.glow.material.color.set(0xffb060);
  V.hot.material.opacity = 0;
}
function ashVents(dt) {
  const near = 1;
  for (const R of EMB.rows.slice()) {
    const past = (B.x - R.x) * R.ux + (B.z - R.z) * R.uz;
    for (const V of R.v) {
      const y = seaY(V.x, V.z),
        d = Math.hypot(V.x - B.x, V.z - B.z);
      V.t += dt;
      V.g.position.y = y;
      const up = Math.min(1, V.t * 1.6);
      if (V.open) {
        V.base.material.opacity = V.took ? Math.max(0, V.base.material.opacity - dt * 1.4) : 0.5 * up;
        V.foot.material.opacity = (V.took ? 0.3 : 0.75 + 0.2 * Math.sin(time * 7 + V.ph)) * up;
        V.puffs.forEach((p, k) => {
          const f = (V.t * 0.36 + k / 10) % 1;
          p.position.set(0.6 * Math.sin(k * 2 + V.t), 2 + f * 34, 0.6 * Math.cos(k * 3));
          p.scale.setScalar((8.5 + 8 * f) * (V.took ? 1.5 : 1));
          p.material.opacity = 0.95 * up * (1 - f * f) * smooth(0, 0.08, f) * (V.took ? 0.5 : 1);
        });
        if (!V.took && d < ASH.WIDE) ashRide(V, R);
      } else if (!V.blown) {
        const f = 0.5 + 0.5 * Math.sin(time * 9 + V.ph);
        V.base.material.opacity = 0.5 * up;
        V.ring.material.opacity = (0.5 + 0.4 * f) * up;
        V.glow.material.opacity = (0.6 + 0.3 * f) * up;
        V.glow.scale.setScalar(12 + 3 * f);
        V.hot.material.opacity = (0.5 + 0.5 * f) * up;
        if (d < 130 && Math.random() < dt * 7) splash(V.x + (Math.random() - 0.5) * 9, V.z + (Math.random() - 0.5) * 9, 1.3); // (the bubbles)
        if (d < ASH.WIDE - 0.7 && !R.done) {
          // right under you
          R.done = 1;
          ashBlow(V, true);
          ashHit();
        } else if (past > -1 && Math.abs(past) < 30) ashBlow(V); // (and the rest as you go by)
      } else {
        V.blown += dt;
        V.glow.position.y = 1 + 22 * V.blown - 9 * V.blown * V.blown;
        V.glow.scale.setScalar(9 + 7 * V.blown);
        V.glow.material.opacity = Math.max(0, 0.9 - 0.5 * V.blown);
        V.base.material.opacity = Math.max(0, 0.5 - 0.4 * V.blown);
      }
    }
    if (past > 45 || past < -260) {
      for (const V of R.v) EMB.g.remove(V.g);
      EMB.rows.splice(EMB.rows.indexOf(R), 1);
    }
    if (past > -6 * near) R.by = 1;
  }
}
function ashRide(V, R) {
  V.took = 1;
  R.done = 1;
  EMB.L = Math.min(1, EMB.L + ASH.RIDE);
  EMB.rush = 1;
  B.speed = Math.min((B.speed || 0) + 3.4, 14);
  EMB.up = Math.min(7, (EMB.up || 0) + 1);
  const n = 67 + [0, 2, 4, 7, 9, 12, 14, 16][EMB.up];
  [n, n + 4, n + 7].forEach((m, i) => setTimeout(() => hum(m, 0, 0.09, 0.9), i * 80));
  buzz([14, 30, 20]);
  for (const s of [-1, 1]) splash(B.x + s * 1.8 * Math.cos(B.h), B.z - s * 1.8 * Math.sin(B.h), 0.5);
}
function ashHit() {
  EMB.up = 0;
  EMB.L -= ASH.BLOWN;
  EMB.flash = 1;
  if (LOG.hull > 35) hullWear(2, 'lava');
  B.speed *= 0.4;
  B.slam = 1;
  DREAD.tiltK = (Math.random() < 0.5 ? -1 : 1) * 0.28;
  thud(1);
  SHAKE = 0.9;
  buzz([90, 40, 60]);
}
// ---------- the run ----------
function emberGo(again) {
  const A = emberArch();
  EMB.armed = false;
  EMB.g.clear();
  EMB.rows = [];
  EMB.boats = [];
  EMB.A = A;
  EMB.L = 1;
  EMB.grace = 4.5;
  EMB.back = 0;
  EMB.n = 0;
  EMB.up = 0;
  EMB.rush = 0;
  EMB.flash = 0;
  EMB.quiet = EMB.gold = false;
  if (!again) EMB.music = D.look.music;
  const D0 = Math.hypot(A.x - B.x, A.z - B.z),
    ux = (A.x - B.x) / D0,
    uz = (A.z - B.z) / D0,
    h = Math.atan2(-ux, -uz);
  // (the mountain blows you there: the wind over your quarter, whichever way it was)
  EMB.wf = h + Math.PI + (wrapA(WIND.wf - h) < 0 ? 0.8 : -0.8);
  // the burning boats of old loops, drifting by, well to the side
  for (let k = 0; k < 7; k++) {
    const d = 120 + k * (D0 / 8),
      o = (k % 2 ? 1 : -1) * (58 + Math.random() * 40),
      x = B.x + ux * d + uz * o,
      z = B.z + uz * d - ux * o;
    if (groundH(x, z) > -3) continue;
    const b = propHulk(0.3, null, true);
    const f = gdGlow(0xff6a1a, 9);
    f.position.y = 2.5;
    b.add(f);
    b.rotation.order = 'YXZ';
    EMB.g.add(b);
    EMB.boats.push({ x, z, m: b, f, h: Math.random() * TAU });
  }
  // the ash wall: dark billows across the run, behind you
  EMB.wall = new THREE.Group();
  for (let k = -11; k <= 11; k++) {
    const up = k & 1,
      s = gdGlow(up ? 0x3a322c : 0x241f1d, up ? 120 : 95);
    s.material.blending = THREE.NormalBlending;
    s.material.opacity = 0.92;
    s.position.set(k * 19 + (Math.random() - 0.5) * 12, (up ? 52 : 18) + Math.random() * 16, up ? 14 : 0);
    EMB.wall.add(s);
  }
  EMB.g.add(EMB.wall);
  GD.on = 'ember';
  if (again) return;
  thunder(1.2, 1);
  sayNow('', 'The mountain splits open behind you with a sound like the sky tearing. Run for the Arch!');
  evBegin('ember', 'The Fire Under', 'Run for the Arch. Ride the steam, keep clear of the red rings.', 'danger');
}
function emberTick(dt) {
  const A = EMB.A,
    E = ashEase(),
    dA = Math.hypot(A.x - B.x, A.z - B.z),
    ux = (A.x - B.x) / (dA || 1),
    uz = (A.z - B.z) / (dA || 1),
    near = smooth(300, 110, dA);
  EMB.flash *= Math.exp(-dt * 4);
  EMB.rush = Math.max(0, EMB.rush - dt / 2.6);
  // (the sea's own vents hold their breath: only the rows speak)
  for (const it of AMB.cells.values()) if (it && it.kind === 'vent') it.blow = Math.max(it.blow || 0, 9);
  ashVents(dt);
  if (EMB.back > 0) {
    EMB.back -= dt;
    if (EMB.back < ASH.BACK - 1.1 && !EMB.set) ashSetBack();
    if (EMB.back <= 0) emberGo(true);
  } else {
    // the ash gains
    if (EMB.grace > 0) EMB.grace -= dt;
    else if (dA > 150) EMB.L -= dt / ASH.LAST[E];
    // the next row, as soon as this one is behind you
    const R = EMB.rows[EMB.rows.length - 1];
    if ((!R || R.by) && dA > 215) ashRow();
    // (past the middle of nowhere: a row left lying to one side is given up)
    if (R && !R.by && Math.hypot(R.x - B.x, R.z - B.z) > ASH.ROWS + 75) R.by = 1;
    if (E >= 3) ashDrift(dt, ux, uz);
  }
  const L = clamp(EMB.L, 0, 1),
    gap = EMB.back > 0 ? -12 : 214 * L - 6;
  EMB.gap = (EMB.gap === undefined ? gap : EMB.gap) + (gap - (EMB.gap === undefined ? gap : EMB.gap)) * Math.min(1, dt * 2.2);
  EMB.wall.position.set(B.x - ux * EMB.gap, 0, B.z - uz * EMB.gap);
  EMB.wall.rotation.y = Math.atan2(ux, uz);
  for (const s of EMB.wall.children) s.material.opacity = 0.75 + 0.2 * Math.sin(time * 0.7 + s.position.x);
  // the world burns: sky and sea redden; near the Arch the light goes out and the sound with it
  if (EMB.back > 0) gdWash('#1a1210', 0.96);
  else if (L < 0.38 && near < 0.3) gdWash('radial-gradient(ellipse at 50% 38%, rgba(255,140,60,.45), rgba(52,26,18,.92) 72%)', 0.4 + 1.5 * (0.38 - L)); // (it is close: dark from all sides)
  else gdWash('radial-gradient(ellipse at 50% 40%, rgba(255,140,60,.55), rgba(120,20,0,.9))', 0.22 + 0.2 * (1 - L) * (1 - near) - 0.12 * near + 0.3 * EMB.flash);
  if (near > 0.5 && !EMB.quiet) {
    EMB.quiet = true;
    D.look.music = 0.0001;
  }
  gdHud('The ash', EMB.back > 0 ? 1 : 1 - L, L < 0.35 ? '#e04a2a' : '#c9962c');
  for (const b of EMB.boats) {
    b.m.position.set(b.x, seaY(b.x, b.z) - 0.5, b.z);
    b.m.rotation.set(0.1, b.h, 0.25);
    b.f.scale.setScalar(8 + 2 * Math.sin(time * 6 + b.x));
    if (!EMB.toldBoats && Math.hypot(b.x - B.x, b.z - B.z) < 70) {
      EMB.toldBoats = 1;
      say('', 'Burning boats drift past. Small ones. Like yours. Exactly like yours.');
    }
  }
  if (EMB.back > 0) return;
  if (EMB.L <= 0) return emberLost();
  // through: the last of it on a gold ring
  if (dA < 125 && !EMB.gold) {
    EMB.gold = true;
    guardShine();
    grunRing.setAttribute('stroke-dasharray', '100 200');
    grunRing.style.opacity = 1;
    $('wind').classList.add('full');
  }
  if (dA < 55) return emberReveal();
}
function emberEnd() {
  GD.on = null;
  gdHud(null);
  gdWash(null, 0);
  GRUN.css = ''; // (the ring round the compass is its own again)
  if (EMB.music !== undefined) D.look.music = EMB.music;
  EMB.g.clear();
  EMB.rows = [];
  EMB.boats = [];
}
// it goes over you
function emberLost() {
  const first = !LOG.gtry.ember;
  guardLoss('ember');
  EMB.back = ASH.BACK;
  EMB.set = 0;
  thud(1);
  SHAKE = 1;
  cineSfx('groan', 0.6);
  cineSfx('breath', 0.4, 0.8);
  buzz([120, 60, 120]);
  if (first) say('', lineFrom('ember.ash') || '');
}
// in the dark of it the sea draws back, and takes you with it: so far that there is a run again, and pointing the right way
function ashSetBack() {
  EMB.set = 1;
  for (const R of EMB.rows) for (const V of R.v) EMB.g.remove(V.g);
  EMB.rows = [];
  const A = EMB.A,
    d0 = Math.hypot(A.x - B.x, A.z - B.z),
    a0 = Math.atan2(B.x - A.x, B.z - A.z),
    want = Math.min(Math.max(d0 + 90, ASH.AGAIN), 1000);
  for (let k = 0; k < 60; k++) {
    const a = a0 + (k % 2 ? 1 : -1) * k * 0.05,
      x = A.x + Math.sin(a) * want,
      z = A.z + Math.cos(a) * want;
    if (!bellsFree(x, z) || groundH(x, z) > -5 || seaAt(x, z) !== 'ember' || (k < 50 && !emberClear(x, z))) continue;
    B.x = x;
    B.z = z;
    break;
  }
  B.h = Math.atan2(-(A.x - B.x), -(A.z - B.z));
  B.speed = 6;
}
// after three defeats the current runs to the Arch, and with nobody at the helm she follows it
function ashDrift(dt, ux, uz) {
  pushBoat(ux * 3 * dt, uz * 3 * dt);
  if (Math.abs(B.lean) > 0.08) return;
  B.h += clamp(wrapA(Math.atan2(-ux, -uz) - B.h), -0.6, 0.6) * dt * 1.6;
}
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if (GD.on !== 'ember') return;
    WIND.wf = EMB.wf;
    WIND.ws = clamp(WIND.ws, 0.66, 0.85);
  };
}
{
  // (a steam ride carries on for a moment)
  const _k = boatSpeedK;
  boatSpeedK = function () {
    return _k.apply(this, arguments) * (GD.on === 'ember' ? 1 + 0.35 * Math.min(1, EMB.rush * 1.5) : 1);
  };
}
