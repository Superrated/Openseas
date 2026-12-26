// =====================================================================
//  LIFE IN THE BAY: what goes on round a harbour whether you are there or not.
//    the fleet     fishing boats and coasters under sail, going about their work round every island where people live (more of them at a capital).
//                  They keep clear of the land, of each other and of you, and wave when you pass close by
//    the school    Zoutmond: a teacher in a rowing boat and five children in little boats with one coloured sail each. Now and then one goes over
//    the balloon   the mapmaker of Zoutmond draws her coasts from above; the basket hangs on a long line over the castle, and glows after sunset
//    strollers     people walking up and down the promenade of Zoutmond, and stopping to look at the ships
//  All of it goes on during the first course as well: it is scenery, it never asks anything, and it is in nobody's way.
// =====================================================================
const BAY = { e: null, k: 0, F: [], S: null, bal: null, W: [], t: 0 };
const BAY_COL = [['#2f5f8a', '#eadfc4'], ['#b8472f', '#f0e2c0'], ['#3f6f5a', '#d9853f'], ['#e2b84a', '#efe7da'], ['#6a4a7a', '#e8c25a'], ['#8a5a3a', '#c0583f'], ['#2f7a78', '#f0e2c0'], ['#c9785a', '#dfe6e2']];
// the wash of a small boat: torn strokes on the water behind her, one picture for all of them
const BAY_WASH = (() => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const x = c.getContext('2d');
  let sd = 9;
  const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (const s of [-1, 1])
    for (let i = 0; i < 70; i++) {
      const t = Math.pow(r(), 1.3),
        w = 11 + 38 * t;
      x.fillStyle = `rgba(255,255,255,${(0.95 * (1 - t) * (0.6 + 0.4 * r())).toFixed(2)})`;
      x.beginPath();
      x.ellipse(64 + s * w * (0.72 + 0.28 * r()), 6 + t * 236, (1 - t) * 6 + 1.6, 7 + 11 * r(), -s * 0.16, 0, 7);
      x.fill();
    }
  const T = new THREE.CanvasTexture(c);
  T.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false });
})();
const BAY_WG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
function bayWash(m, w, l, z) {
  const q = new THREE.Mesh(BAY_WG, BAY_WASH);
  q.scale.set(w, 1, l);
  q.position.set(0, 0.16, z);
  q.renderOrder = 3;
  q.rotation.order = 'YXZ';
  m.add(q);
  return q;
}
const bayDeep = (x, z) => groundH(x, z) < -2.6;
// ---------- models ----------
function bayBoat(i) {
  const c = BAY_COL[i % BAY_COL.length];
  return propBoat(['sloop', 'smack', 'sloop', 'cog'][i % 4], c[0], c[1], { seed: 60 + i, pen: c[1] === '#eadfc4' ? '#c0432f' : undefined });
}
function bayDinghy(i) {
  const c = ['#d8472f', '#f0b93a', '#3f86c0', '#5f9a4a', '#a0559a'][i % 5];
  return bakedShip('dinghy', [c]) || prop(80 + i, (K, C) => {
    pHull(K, { L: 2.5, b: 0.6, d: 0.2, free: 0.34, sheer: 0.16, full: 0.35, taper: 0.12, hull: '#efe7da', bottom: c, stripe: c, wood: C.woodL, deck: 0.1, NS: 6, railW: 0.06, boards: 3 });
    K.beam([[0, 0.3, -0.75], [0, 2.75, -0.75]], [0.045, 0.03], 5, C.woodM);
    K.beam([[0.02, 0.62, -0.75], [0.28, 0.66, 0.95]], [0.03, 0.03], 4, C.woodL);
    // one square sail with a number of its own: as many bars as he is old
    const P = (u, v) => [0.03 + 0.26 * v * (1 - 0.3 * u) + 0.22 * Math.sin(Math.PI * v) * Math.sin(Math.PI * Math.min(1, u + 0.2)), 0.68 + (1.95 + 0.35 * v) * u, -0.73 + (1.62 - 0.35 * u) * v];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) K.quad(P(a / 3, b / 3), P(a / 3, (b + 1) / 3), P((a + 1) / 3, (b + 1) / 3), P((a + 1) / 3, b / 3), (a + b) % 2 ? c : pShade(c, 1.12));
    pSailor(K, -0.12, 0.42, 0.55, { s: 0.62, coat: '#e8743b', hat: i % 2 ? 'cap' : 'straw', hatC: c, hair: ['#5a3a24', '#c9a04a', '#2c2620'][i % 3], arm: s => [s * 0.3, 0.42, -0.4] });
  });
}
function bayBalloon() {
  const nw = bakedMesh('balloon');
  if (nw) {
    const g = new THREE.Group();
    g.add(nw);
    g.gl = gdGlow(0xffa050, 17);
    g.gl.position.y = 7.5;
    g.gl.material.opacity = 0;
    g.add(g.gl);
    return g;
  }
  const g = new THREE.Group(),
    N = 14,
    R = [[3.1, 0.75], [3.7, 1.25], [4.9, 2.35], [6.6, 3.65], [8.5, 4.35], [10.3, 4.25], [11.8, 3.35], [12.9, 1.95], [13.3, 0.5]],
    cols = ['#c0432f', '#efe2c0'],
    top = prop(95, K => {
      K.skin(R.map(q => [...Array(N)].map((_, k) => { const a = (k / N) * TAU, b = 1 + 0.035 * Math.cos(a * N); return [Math.sin(a) * q[1] * b, q[0], Math.cos(a) * q[1] * b]; })), (i, k) => (i === 3 ? (k % 2 ? '#2f4a72' : '#dfa93f') : i < 1 ? '#7a4a2f' : k % 2 ? cols[0] : cols[1]), true);
      // the net's ring, and little pennants round the middle
      for (let k = 0; k < N; k++) { const a = ((k + 0.5) / N) * TAU; K.tri([Math.sin(a - 0.12) * 3.95, 7.1, Math.cos(a - 0.12) * 3.95], [Math.sin(a + 0.12) * 3.95, 7.1, Math.cos(a + 0.12) * 3.95], [Math.sin(a) * 4.25, 6.25, Math.cos(a) * 4.25], '#dfa93f'); }
    }),
    car = prop(96, (K, C) => {
      for (const s of [-1, 1]) for (const z of [-1, 1]) K.beam([[s * 0.55, 0.9, z * 0.55], [s * 0.62, 3.2, z * 0.62]], [0.025, 0.025], 3, C.rope);
      K.skin([[0, 0.5], [0.35, 0.62], [0.95, 0.66]].map(q => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * q[1], q[0], p[1] * q[1]])), (i, k) => ((i + k) % 2 ? '#b98a4a' : '#a5763a'));
      K.skin([[0.95, 0.72], [1.08, 0.72]].map(q => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * q[1], q[0], p[1] * q[1]])), '#7a4a2f');
      pSailor(K, 0.1, 0.62, 0.05, { coat: '#3f6f8a', hat: 'straw', hair: '#c9a04a' });
      K.beam([[0.25, 1.2, -0.45], [0.35, 1.32, -0.95]], [0.05, 0.07], 5, C.gold); // (her telescope)
      for (const [x, z] of [[0.75, 0.3], [-0.75, -0.2], [0.2, 0.78], [-0.3, -0.78]]) K.turned([[-0.5, 0.08], [-0.42, 0.17], [-0.2, 0.17], [-0.1, 0.05]], 6, x, 0.75, z, '#c9b98a');
    });
  g.add(top, car);
  g.gl = gdGlow(0xffa050, 17);
  g.gl.position.y = 7.5;
  g.gl.material.opacity = 0;
  g.add(g.gl);
  return g;
}
// ---------- the fleet ----------
function bayPlace(e, i, n) {
  // spread round the island; at the capital mostly in front of the quay, where you are
  const o = e.o,
    q = (e.lms || []).find(l => l.id === 'quay' || l.id === 'jetty'),
    front = q ? Math.atan2(q.z, q.x) : 0;
  for (let k = 0; k < 14; k++) {
    const a = (o.main ? front + (Math.random() - 0.5) * 2.7 : Math.random() * TAU),
      r = o.r + 42 + Math.random() * (o.main ? 190 : 120),
      x = o.x + Math.cos(a) * r,
      z = o.z + Math.sin(a) * r;
    if (bayDeep(x, z) && Math.hypot(x - B.x, z - B.z) > 34) return [x, z];
  }
  return null;
}
function bayOpen(e) {
  BAY.e = e;
  BAY.k = 0;
  const n = e.o.main ? 7 : 3;
  for (let i = 0; i < 7; i++) {
    const f = BAY.F[i] || (BAY.F[i] = { m: null, i });
    f.on = false;
    const p = i < n && bayPlace(e, i, n);
    if (!p) continue;
    if (!f.m) {
      f.m = bayBoat(i);
      f.m.rotation.order = 'YXZ';
      f.wash = bayWash(f.m, 4.6, 11, 1.6);
      scene.add(f.m);
    }
    const w = bayPlace(e, i, n) || p;
    Object.assign(f, { on: true, x: p[0], z: p[1], wx: w[0], wz: w[1], h: Math.atan2(-(w[0] - p[0]), -(w[1] - p[1])), v: 2.6, v0: 2.3 + Math.random() * 1.9, heel: 0, ph: Math.random() * 9, hail: 0 });
  }
}
// the course to steer: to where it is going, but away from land and from you
function baySteer(f, dt, tx, tz, turn, keep) {
  let want = Math.atan2(-(tx - f.x), -(tz - f.z));
  const dx = f.x - B.x,
    dz = f.z - B.z,
    d = Math.hypot(dx, dz);
  if (d < keep) want = Math.atan2(-dx, -dz);
  let near = 1;
  for (const r of [9, 19, 31]) {
    const ax = f.x - Math.sin(f.h) * r,
      az = f.z - Math.cos(f.h) * r;
    if (!bayDeep(ax, az)) {
      want = Math.atan2(-(f.x - BAY.e.o.x), -(f.z - BAY.e.o.z)) + 0.5;
      turn *= r < 12 ? 3 : 1.8;
      near = r / 31;
      break;
    }
  }
  const t = clamp(wrapA(want - f.h), -1, 1) * turn;
  f.h += t * dt;
  return { t, near, d };
}
// never between you and your boat: whoever comes near the line from the camera to her is eased aside, faster the closer it is
function bayAside(f, dt, r) {
  let ex = B.x - camera.position.x,
    ez = B.z - camera.position.z;
  const L = ex * ex + ez * ez || 1,
    t = clamp(((f.x - camera.position.x) * ex + (f.z - camera.position.z) * ez) / L, -0.25, 1.35),
    dx = f.x - (camera.position.x + ex * t),
    dz = f.z - (camera.position.z + ez * t),
    d = Math.hypot(dx, dz);
  if (d < r) {
    const v = Math.min(r - d, dt * (4 + 26 * (1 - d / r))),
      nx = f.x + (d > 0.05 ? dx / d : 1) * v,
      nz = f.z + (d > 0.05 ? dz / d : 0) * v;
    if (bayDeep(nx, nz)) f.x = nx, f.z = nz;
  }
  return d > r * 0.4; // (and if there was no room to give way, it is not drawn for that moment)
}
function fleetTick(dt) {
  const fair = 1 - smooth(0.4, 0.8, WX.stS || 0);
  for (const f of BAY.F) {
    if (!f.m) continue;
    if (!f.on) {
      f.m.visible = false;
      continue;
    }
    if (Math.hypot(f.wx - f.x, f.wz - f.z) < 24 || (f.tt = (f.tt || 0) - dt) < 0) {
      const p = bayPlace(BAY.e, f.i, 7);
      if (p) f.wx = p[0], f.wz = p[1];
      f.tt = 60 + Math.random() * 60;
    }
    const s = baySteer(f, dt, f.wx, f.wz, 0.32, 36),
      v = f.v0 * (0.7 + 0.5 * Math.min(1.2, WIND.ws)) * (s.d < 24 ? 1.35 : 1) * (0.4 + 0.6 * s.near);
    f.v += (v - f.v) * Math.min(1, dt * 0.6);
    const nx = f.x - Math.sin(f.h) * f.v * dt,
      nz = f.z - Math.cos(f.h) * f.v * dt;
    if (bayDeep(nx, nz)) f.x = nx, f.z = nz;
    const clear = bayAside(f, dt, 15),
      y = seaYq(f.x, f.z),
      yb = seaYq(f.x - Math.sin(f.h) * 2.6, f.z - Math.cos(f.h) * 2.6);
    f.heel += (0.07 + 0.10 * Math.min(1.2, WIND.ws) + s.t * 0.25 - f.heel) * Math.min(1, dt);
    f.m.visible = BAY.k > 0.02 && clear;
    f.m.position.set(f.x, y - 0.12 - (1 - Math.min(1, BAY.k)) * 9, f.z);
    f.m.rotation.set(Math.atan((yb - y) / 2.6) * 0.8, f.h, -(f.heel + 0.05 * Math.sin(time * 0.9 + f.ph)));
    f.wash.rotation.set(-f.m.rotation.x * 0.8, 0, -f.m.rotation.z); // (it stays flat on the water)
    f.wash.scale.z = 3.4 * f.v;
    // close by: a hand goes up on both sides
    f.hail -= dt;
    if (s.d < 34 && f.hail < 0 && fair > 0.5 && !CUT.on) {
      f.hail = 60;
      if (heroWave(f.x, f.z)) {
        if (typeof SX !== 'undefined' && SX.C && typeof sxBell === 'function') sxBell(0.035, 0);
        if (!CRS.on) lilSay('fleet');
      }
    }
  }
}
// ---------- the sailing school ----------
function schoolTick(dt) {
  const on = BAY.e && BAY.e.o.name === 'Zoutmond' && DARK < 0.4 && (WX.stS || 0) < 0.35;
  let S = BAY.S;
  if (!S) {
    if (!on) return;
    S = BAY.S = { t: propFisher(), L: [], a: Math.random() * TAU, over: 26 };
    S.t.rotation.order = 'YXZ';
    scene.add(S.t);
    for (let i = 0; i < 5; i++) {
      const m = bayDinghy(i);
      m.rotation.order = 'YXZ';
      m.scale.setScalar(1.15);
      scene.add(m);
      S.L.push({ wash: bayWash(m, 1.9, 4, 0.7), m, i, x: 0, z: 0, h: 0, v: 1.5, ph: i * 1.9, tip: 0 });
    }
  }
  if (on && S.e !== BAY.e) {
    // their water: to one side of the harbour mouth, out of the way of the course
    S.e = BAY.e;
    S.ok = false;
    const o = BAY.e.o,
      q = (BAY.e.lms || []).find(l => l.id === 'quay' || l.id === 'jetty') || { x: 1, z: 0 },
      f = Math.atan2(q.z, q.x);
    for (const [da, r] of [[0.62, 78], [-0.62, 78], [0.75, 95], [-0.75, 95], [0.5, 110], [-0.5, 110], [0.95, 80], [-0.95, 80]]) {
      const x = o.x + Math.cos(f + da) * (o.r * 0.55 + r),
        z = o.z + Math.sin(f + da) * (o.r * 0.55 + r);
      if ([0, 1, 2, 3, 4, 5, 6, 7].every(k => bayDeep(x + Math.cos(k * 0.785) * 27, z + Math.sin(k * 0.785) * 27)) && (!CRS.home || CRS.home.pts.every(p => Math.hypot(p.x - x, p.z - z) > 34))) {
        Object.assign(S, { x, z, ok: true });
        S.L.forEach((d, i) => Object.assign(d, { x: x + Math.cos(i * 1.26) * 13, z: z + Math.sin(i * 1.26) * 13, h: i, tip: 0 }));
        break;
      }
    }
  }
  const vis = on && S.ok && Math.hypot(S.x - B.x, S.z - B.z) < 420;
  S.t.visible = vis;
  S.L.forEach(d => (d.m.visible = vis));
  if (!vis) return;
  S.a += dt * 0.09;
  const tx = S.x + Math.cos(S.a) * 4,
    tz = S.z + Math.sin(S.a) * 4,
    near = Math.hypot(S.x - B.x, S.z - B.z);
  S.t.position.set(tx, seaYq(tx, tz) - 0.05, tz);
  S.t.rotation.set(0.05 * Math.sin(time * 1.2), -S.a, 0.06 * Math.sin(time * 0.9));
  if (near < 48 && !S.told && !CRS.on) {
    S.told = 1;
    lilSay('school');
  }
  // now and then one of them goes over, always when it is going well
  S.over -= dt;
  if (S.over < 0) {
    S.over = 34 + Math.random() * 40;
    const d = S.L[Math.floor(Math.random() * 5)];
    d.tip = 9;
    splash(d.x, d.z, 0.7);
    if (near < 42 && S.told) lilSay('capsize');
  }
  for (const d of S.L) {
    d.tip = Math.max(0, d.tip - dt);
    // round and round the teacher, each with ideas of its own about the distance
    const a = Math.atan2(d.z - S.z, d.x - S.x) + 0.55,
      r = 13 + 5 * Math.sin(time * 0.13 + d.ph) + d.i * 0.8,
      s = baySteer(d, dt, S.x + Math.cos(a) * r, S.z + Math.sin(a) * r, 0.9, 13),
      v = d.tip > 0 ? 0 : (1.5 + 0.8 * Math.sin(time * 0.31 + d.ph * 2)) * (s.d < 13 ? 1.6 : 1) + 0.4;
    d.v += (v - d.v) * Math.min(1, dt * 1.2);
    for (const q of S.L) if (q !== d) {
      const ex = d.x - q.x,
        ez = d.z - q.z,
        l = Math.hypot(ex, ez);
      if (l < 4 && l > 0.01) d.x += (ex / l) * dt * 1.2, d.z += (ez / l) * dt * 1.2;
    }
    d.x -= Math.sin(d.h) * d.v * dt;
    d.z -= Math.cos(d.h) * d.v * dt;
    d.m.visible = bayAside(d, dt, 9);
    d.wash.visible = d.v > 0.5 && d.tip <= 0;
    d.wash.scale.z = 2 * d.v;
    const k = d.tip > 0 ? smooth(9, 8.2, d.tip) * smooth(0, 1.4, d.tip) : 0;
    d.m.position.set(d.x, seaYq(d.x, d.z) - 0.02 - 0.12 * k, d.z);
    d.m.rotation.set(0.08 * Math.sin(time * 1.6 + d.ph), d.h, -(0.16 + s.t * 0.3 + 0.10 * Math.sin(time * 1.1 + d.ph)) * (1 - k) - 1.62 * k - 0.08 * k * Math.sin(time * 3));
    d.wash.rotation.z = -d.m.rotation.z;
  }
}
// ---------- the balloon ----------
function balloonTick(dt) {
  const e = BAY.e,
    on = e && e.o.name === 'Zoutmond' && (WX.stS || 0) < 0.5 && (WX.loc.rain || 0) < 0.35;
  let b = BAY.bal;
  if (!b) {
    if (!on) return;
    b = BAY.bal = bayBalloon();
    b.up = 1;
    scene.add(b);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
    b.line = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x6a5236, side: THREE.DoubleSide }));
    b.line.frustumCulled = false;
    b.line.userData.noPoly = true;
    scene.add(b.line);
  }
  // (hauled down when it starts to blow, let up again after)
  b.up = clamp(b.up + (on ? dt / 25 : -dt / 14), 0, 1);
  b.visible = b.line.visible = b.up > 0.12 && !!e && e.o.name === 'Zoutmond';
  if (!b.visible) return;
  const o = e.o,
    q = (e.lms || []).find(l => l.id === 'quay' || l.id === 'jetty') || { x: 1, z: 0 },
    f = Math.atan2(q.z, q.x),
    X = o.x + Math.cos(f + 1.9) * o.r * 0.42,
    Z = o.z + Math.sin(f + 1.9) * o.r * 0.42,
    gy = (b.gy = b.gy === undefined || b.gy < 1 ? Math.max(0, groundH(X, Z)) : b.gy),
    H = 50 * b.up,
    x = X + (WX.loc.wx || 0) * 9 * b.up + 2.5 * Math.sin(time * 0.17),
    z = Z + (WX.loc.wz || 0) * 9 * b.up + 2.5 * Math.cos(time * 0.13),
    y = gy + H + 1.2 * Math.sin(time * 0.4);
  b.position.set(x, y, z);
  b.rotation.set(0.03 * Math.sin(time * 0.6), 0.25 * Math.sin(time * 0.05), 0.035 * Math.sin(time * 0.47));
  b.scale.setScalar(1.25);
  b.gl.material.opacity = 0.55 * smooth(0.25, 0.7, DARK) * (0.75 + 0.25 * Math.sin(time * 2.1) * Math.sin(time * 0.7));
  b.gl.visible = b.gl.material.opacity > 0.01;
  const A = b.line.geometry.attributes.position.array,
    w = 0.09;
  let i = 0;
  for (const p of [[X - w, gy, Z], [X + w, gy, Z], [x + w, y, z], [X - w, gy, Z], [x + w, y, z], [x - w, y, z]]) for (const c of p) A[i++] = c;
  b.line.geometry.attributes.position.needsUpdate = true;
  b.line.material.color.setHex(0x6a5236).multiply(sunL.color);
  if (!b.told && !CRS.on && !dirBusy() && Math.hypot(x - B.x, z - B.z) < 260 && Math.hypot(x - B.x, z - B.z) > 60) {
    b.told = 1;
    lilSay('balloon');
    lilLook(x, z, 5);
  }
}
// ---------- the promenade ----------
function strollTick(dt) {
  const e = BAY.e,
    P = e && e.lab && e.lab.root && !e.lab.lodFar && e.lab.root.userData.lab && e.lab.root.userData.lab.prom,
    on = P && P.length > 12 && Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 190 && DARK < 0.75 && !(typeof storyAfter === 'function' && storyAfter());
  if (on && !BAY.W.length) {
    // whole stretches only: the walk is broken where the stair comes down
    BAY.R = [];
    let r = [P[0]];
    for (let i = 1; i < P.length; i++) {
      if (Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]) > 6) BAY.R.push(r), (r = []);
      r.push(P[i]);
    }
    BAY.R.push(r);
    BAY.R = BAY.R.filter(q => q.length > 5);
    let sd = 19;
    const rg = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9 && BAY.R.length; i++) {
      const F = { p: [], c: [], l: [] };
      folkInto(F, 0, 0, 0, 0, null, rg, i % 4 === 3 ? 0.68 : 1);
      if (i % 4 === 3) folkInto(F, 0.62, 0, 0.1, 0, null, rg, 1); // (a child, holding on to somebody)
      const m = folkMesh(F);
      scene.add(m);
      const R = BAY.R[i % BAY.R.length];
      BAY.W.push({ m, R, s: rg() * (R.length - 1), d: rg() < 0.5 ? 1 : -1, v: 0.55 + 0.35 * rg(), rest: 0, ph: rg() * 9 });
    }
  }
  for (const w of BAY.W) {
    w.m.visible = !!on;
    if (!on) continue;
    const R = w.R,
      i = Math.min(R.length - 2, Math.floor(w.s)),
      f = w.s - i,
      a = R[i],
      b = R[i + 1],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    if (w.rest > 0) w.rest -= dt;
    else {
      w.s += (w.d * w.v * dt) / l;
      if (w.s <= 0.02 || w.s >= R.length - 1.02) w.d *= -1, (w.s = clamp(w.s, 0.03, R.length - 1.03));
      if (Math.random() < dt * 0.05) w.rest = 3 + Math.random() * 7;
    }
    const x = e.o.x + a[0] + (b[0] - a[0]) * f,
      z = e.o.z + a[2] + (b[2] - a[2]) * f,
      out = Math.atan2(-(x - e.o.x), -(z - e.o.z)),
      go = Math.atan2(-(b[0] - a[0]) * w.d, -(b[2] - a[2]) * w.d),
      h = w.rest > 0 ? out : go;
    w.h = w.h === undefined ? h : w.h + wrapA(h - w.h) * Math.min(1, dt * 4);
    w.m.position.set(x, a[1] + (b[1] - a[1]) * f + (w.rest > 0 ? 0 : 0.07 * Math.abs(Math.sin(time * 5.5 + w.ph))), z);
    w.m.rotation.set(0, w.h, w.rest > 0 ? 0 : 0.05 * Math.sin(time * 5.5 + w.ph));
  }
}
SEA_TICKS.push(dt => {
  BAY_WASH.color.copy(SU.uP4.value);
  if (typeof END !== 'undefined' && END.ph) {
    for (const f of BAY.F) if (f.m) f.m.visible = false;
    return;
  }
  // which harbour: the nearest with people in it
  if ((BAY.t -= dt) < 0) {
    BAY.t = 1;
    const q = (LOOK.near || []).find(q => q.d < q.e.o.r + 520 && wnLives(q.e)),
      sea = typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king',
      ok = q && !['sleep', 'mael'].includes(sea) && !(typeof storyAfter === 'function' && storyAfter() && sea !== 'king');
    BAY.want = ok ? q.e : null;
    if (BAY.want && BAY.want !== BAY.e && (!BAY.e || BAY.k <= 0.02)) bayOpen(BAY.want);
  }
  if (firstSail()) BAY.want = null;
  const stay = BAY.e && BAY.want === BAY.e && !(typeof GD !== 'undefined' && GD.on) && !(typeof REG !== 'undefined' && REG.on);
  BAY.k = clamp(BAY.k + (stay ? dt / 1.5 : -dt / 3), 0, 1);
  if (BAY.k <= 0 && !stay && BAY.want !== BAY.e) {
    for (const f of BAY.F) if (f.m) f.m.visible = false;
    BAY.e = null;
  }
  if (BAY.e) fleetTick(dt);
  schoolTick(dt);
  balloonTick(dt);
  strollTick(dt);
});
