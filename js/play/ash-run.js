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
// ---------- what hunts you ----------
// it is behind you, so you must feel it without turning round: its fire lies on your sail and on the water, the sky goes red and dark, embers and ash
// blow past you on ahead, and it roars. One look back at it when it comes (ashLook).
// the wall itself: the great clouds of the sky (render/cloud-shapes.js), black, with the fire in their feet. One piece
function ashWall() {
  if (ASH.wall) return ASH.wall;
  const P = [],
    C = [],
    k0 = new THREE.Color('#171110'),
    k1 = new THREE.Color('#4a3a36'),
    f0 = new THREE.Color('#ff7a24'),
    f1 = new THREE.Color('#b52a10'),
    c = new THREE.Color(),
    S = CLOUD_SHAPES.map(([nv, nt, b64]) => {
      const bs = atob(b64),
        U = new Uint8Array(bs.length);
      for (let i = 0; i < bs.length; i++) U[i] = bs.charCodeAt(i);
      return { nt, V: new Int16Array(U.buffer, 0, nv * 3), I: new Uint16Array(U.buffer, nv * 6, nt * 3) };
    });
  // (a row in front, a higher one behind)
  for (const [q, x, z, s, h, a] of [[0, -8, 0, 70, 1.1, 0.4], [1, 88, -8, 78, 1.1, 0.2], [0, -105, -6, 74, 1.2, 3.5], [2, 190, -14, 90, 0.8, 0.5], [1, -205, -12, 88, 1.1, 2.9], [2, 34, -66, 125, 1.05, 3.3], [0, -110, -74, 130, 1.15, 0.3], [2, 180, -90, 135, 0.95, 0.2], [2, -240, -96, 130, 0.9, 3]]) {
    const G = S[q],
      ca = Math.cos(a) * s,
      sa = Math.sin(a) * s,
      at = i => {
        const u = G.V[i] / 20000,
          v = G.V[i + 1] / 20000,
          w = G.V[i + 2] / 20000;
        return [x + u * ca + w * sa, v * s * h, z + w * ca - u * sa];
      };
    for (let t = 0; t < G.nt; t++) {
      const v = [0, 1, 2].map(j => at(G.I[t * 3 + j] * 3)),
        A = v[0],
        ux = v[1][0] - A[0], uy = v[1][1] - A[1], uz = v[1][2] - A[2], wx = v[2][0] - A[0], wy = v[2][1] - A[1], wz = v[2][2] - A[2],
        nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx,
        l = Math.hypot(nx, ny, nz) || 1,
        y = (A[1] + v[1][1] + v[2][1]) / 3,
        up = 0.5 + (0.5 * ny) / l,
        fire = smooth(26, 2, y) * (1.1 - 0.8 * up) + 0.3 * smooth(80, 15, y) * smooth(0.42, 0.1, up);
      c.copy(k0).lerp(k1, up * up * 0.9 + 0.1 * Math.random());
      c.lerp(fire > 0.55 ? f0 : f1, Math.min(0.95, fire));
      for (const p of v) P.push(...p), C.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  m.material.userData.noPoly = m.userData.noPoly = true;
  return (ASH.wall = m);
}
// embers (light) and flakes of ash (dark), blown past you on its wind
const ASHF = { n: 70, L: [], hot: null, dark: null };
function ashFlakes() {
  const mk = (size, hot) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(ASHF.n * 3).fill(-999), 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: SOFT_TEX, color: hot ? 0xffa04a : 0x1c1412, transparent: true, opacity: hot ? 1 : 0.85, depthWrite: false, blending: hot ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false }));
    m.frustumCulled = false;
    m.userData.noPoly = m.material.userData.noPoly = true;
    return m;
  };
  if (!ASHF.hot) {
    ASHF.hot = mk(0.24, true);
    ASHF.dark = mk(0.17, false);
    for (let i = 0; i < ASHF.n * 2; i++) ASHF.L.push({ t: 9, l: 1, x: 0, y: -999, z: 0, v: 0, s: 0, w: 0, p: 0 });
    ASHF.fire = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 8, 10).rotateX(-Math.PI / 2), AMBM.glow.clone()); // (it lies on the waves)
    ASHF.fire.frustumCulled = false;
    ASHF.fire.material.blending = THREE.AdditiveBlending;
    ASHF.fire.material.color.set(0xff5a1c);
    ASHF.fire.material.fog = false;
  }
  EMB.g.add(ASHF.hot, ASHF.dark, ASHF.fire);
}
// h: how near it is, 0..1; (ux, uz): the way you run
function ashFeel(dt, h, ux, uz) {
  // the fire of it on everything: the light, the sky, the sea
  const fl = 1 + 0.1 * Math.sin(time * 7.3) + 0.07 * Math.sin(time * 12.1),
    c = ASHF.c || (ASHF.c = ['#ff7a30', '#241019', '#e2481c', '#8a2f1c', '#150a10', '#2c1218', '#d8501e'].map(q => new THREE.Color(q)));
  sunL.color.lerp(c[0], 0.75 * h);
  KU.uTop.value.lerp(c[1], 0.95 * h);
  KU.uHor.value.lerp(c[2], 0.7 * h);
  SU.uFogC.value.lerp(c[3], 0.7 * h);
  scene.fog.color.lerp(c[3], 0.7 * h);
  SU.uP0.value.lerp(c[4], 0.7 * h);
  SU.uP1.value.lerp(c[4], 0.6 * h);
  SU.uP2.value.lerp(c[5], 0.6 * h);
  SU.uP3.value.lerp(c[6], 0.3 * h);
  KU.uGoldK.value *= 1 - 0.75 * h; // (no golden evening any more: smoke)
  KU.uSunC.value.lerp(c[2], 0.8 * h);
  // its light on the water comes up from behind and under her
  const F = ASHF.fire,
    r = 34 + 14 * h,
    b = 50 - 24 * h;
  F.position.set(B.x - ux * b, 0, B.z - uz * b);
  F.scale.set(r, 1, r * 1.25);
  F.rotation.y = Math.atan2(ux, uz);
  F.visible = h > 0.06;
  if (F.visible) {
    const G = F.geometry.attributes.position;
    for (let i = 0; i < G.count; i++) {
      const u = G.getX(i) * r,
        w = G.getZ(i) * r * 1.25;
      G.setY(i, seaY(F.position.x + u * uz + w * ux, F.position.z - u * ux + w * uz) + 0.3);
    }
    G.needsUpdate = true;
  }
  F.material.opacity = 0.62 * smooth(0.05, 0.8, h) * fl;
  // what flies past
  const P = [ASHF.hot.geometry.attributes.position, ASHF.dark.geometry.attributes.position];
  let born = dt * (8 + 95 * h) + (ASHF.r || 0);
  ASHF.L.forEach((q, i) => {
    const k = i % 2,
      j = i >> 1;
    if (q.t >= q.l) {
      if (born >= 1 && h > 0.02) {
        born--;
        const o = (Math.random() + Math.random() - 1) * 13;
        q.t = 0;
        q.l = 1.5 + Math.random();
        const a = 3 + 7 * Math.random(); // (never right before the lens)
        q.x = camera.position.x + ux * a - uz * o;
        q.z = camera.position.z + uz * a + ux * o;
        q.y = 0.6 + 7 * Math.random();
        q.v = B.speed + 9 + 12 * Math.random() + 6 * h;
        q.s = (Math.random() - 0.5) * 3;
        q.w = k ? -0.7 : 0.5 + Math.random();
        q.p = Math.random() * 9;
      } else {
        if (q.y > -900) P[k].setXYZ(j, 0, (q.y = -999), 0);
        return;
      }
    }
    q.t += dt;
    const w = q.s + 2.4 * Math.sin(q.t * 5 + q.p);
    q.x += (ux * q.v - uz * w) * dt;
    q.z += (uz * q.v + ux * w) * dt;
    q.y = Math.max(0.3, q.y + (q.w + 1.6 * Math.sin(q.t * 4 + q.p * 2)) * dt);
    P[k].setXYZ(j, q.x, q.y, q.z);
  });
  ASHF.r = Math.min(3, born);
  P[0].needsUpdate = P[1].needsUpdate = true;
  // and it roars, deeper and more often the nearer it is
  if ((EMB.roar = (EMB.roar === undefined ? 2 : EMB.roar) - dt) < 0) {
    EMB.roar = 3.4 - 2.2 * h;
    if (h > 0.25) {
      if (typeof seachRumble === 'function') seachRumble(0.06 + 0.2 * h);
      buzz(10 + 30 * h);
    }
  }
}
// the one look back: she runs toward you, and behind her it comes up out of the sea
function ashLook(done) {
  const w = EMB.wall,
    sd = Math.sin(EMB.wf - B.h) < 0 ? 1 : -1; // (from windward: the sail does not hide him)
  EMB.look = 0;
  cutPlay([{
    cut: 'none', lens: [58, 50], shake: 0.5, hush: 0, sail: true, min: 3.1,
    from: cutBoat(3 * sd, 8.5, 1.1), to: cutBoat(2.2 * sd, 10, 1.5), look: cutBoat(-0.5 * sd, -30, 11),
    tick: dt => {
      EMB.look += dt;
      w.position.y = -70 + 70 * smooth(0, 1.7, EMB.look);
      EMB.gap = 150 - 34 * EMB.look;
      SHAKE = Math.max(SHAKE, 0.35);
    }
  }], () => {
    w.position.y = 0;
    done && done();
  });
}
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
  // the ash wall, across the run, behind you
  EMB.g.add((EMB.wall = ashWall()));
  EMB.wall.position.y = 0;
  EMB.gap = undefined;
  EMB.h = Math.min(EMB.h || 0, 0.4);
  ashFlakes();
  GD.on = 'ember';
  if (again) return;
  thunder(1.2, 1);
  sayNow('', 'The mountain splits open behind you with a sound like the sky tearing. Run for the Arch!');
  evBegin('ember', 'The Fire Under', 'Run for the Arch. Ride the steam, keep clear of the red rings.', 'danger');
  B.speed = Math.max(B.speed, 5);
  ashLook();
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
    gap = EMB.back > 0 ? -12 : 70 + 150 * L; // (never so near that you are in it before it has you)
  EMB.gap = (EMB.gap === undefined ? gap : EMB.gap) + (gap - (EMB.gap === undefined ? gap : EMB.gap)) * Math.min(1, dt * 2.2);
  EMB.wall.position.set(B.x - ux * EMB.gap, EMB.wall.position.y, B.z - uz * EMB.gap);
  EMB.wall.rotation.y = Math.atan2(ux, uz);
  EMB.h += ((EMB.back > 0 ? 1 : smooth(0.95, 0.12, L) * (1 - near)) - EMB.h) * Math.min(1, dt * 1.6);
  ashFeel(dt, EMB.h, ux, uz);
  // the world burns: sky and sea redden; near the Arch the light goes out and the sound with it
  if (EMB.back > 0) gdWash('#1a1210', 0.96);
  else gdWash('radial-gradient(ellipse 78% 62% at 50% 50%, rgba(255,255,255,0) 30%, rgba(60,20,12,.75) 78%, rgba(22,8,6,.96))', 0.12 + 0.88 * EMB.h + 0.2 * EMB.flash); // (the edges close as it comes)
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
  EMB.h = 0;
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
    if (EMB.armed && !GD.on && !HBR.e && !DOCK.on && !DOCK.out) {
      // on the way out to it as well: a good breeze, and never from ahead (in light wind it took minutes before the run could begin)
      const A = emberArch();
      WIND.ws = Math.max(WIND.ws, 0.62);
      if (A) {
        const h = Math.atan2(-(A.x - B.x), -(A.z - B.z)),
          q = wrapA(WIND.wf - h);
        if (Math.abs(q) < 1.35) WIND.wf = h + (q < 0 ? -1.35 : 1.35);
      }
      return;
    }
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
