// =====================================================================
//  CHARM: small living things that ask nothing of you.
//    lanterns      on clear evenings the nearest harbour lets paper lanterns go, one for everyone at sea. One drawing command
//    butterflies   come out from the shore by day and dance round the boat for a while. One drawing command
//  (Seed fluff in the Kingdoms and petals over the Sleeping Sea: seachParticles in sea-character.js.)
// =====================================================================
const LTN = { n: MOBILE ? 60 : 90, L: [], e: null, k: 0, t: 0 };
{
  // a paper lantern: bright low down where the flame is, darker towards the top, in a soft halo
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    h = x.createRadialGradient(32, 36, 0, 32, 36, 32);
  for (const [a, o] of [[0, 0.55], [0.3, 0.26], [0.65, 0.06], [1, 0]]) h.addColorStop(a, `rgba(255,150,60,${o})`);
  x.fillStyle = h;
  x.fillRect(0, 0, 64, 64);
  const g = x.createLinearGradient(0, 18, 0, 48);
  g.addColorStop(0, 'rgb(214,92,34)');
  g.addColorStop(0.6, 'rgb(255,176,84)');
  g.addColorStop(1, 'rgb(255,240,190)');
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(25, 20);
  x.lineTo(39, 20);
  x.lineTo(43, 27);
  x.lineTo(39, 47);
  x.lineTo(25, 47);
  x.lineTo(21, 27);
  x.closePath();
  x.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LTN.n * 3), 3));
  b.setAttribute('color', new THREE.BufferAttribute(new Float32Array(LTN.n * 3), 3));
  const m = new THREE.PointsMaterial({ map: tex, size: 9, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <logdepthbuf_vertex>', '#include <logdepthbuf_vertex>\n  gl_PointSize=clamp(gl_PointSize,13.0,110.0);');
  };
  LTN.m = new THREE.Points(b, m);
  LTN.m.frustumCulled = false;
  LTN.m.visible = false;
  LTN.m.renderOrder = 8; // (over the sky)
  scene.add(LTN.m);
  for (let i = 0; i < LTN.n; i++) LTN.L.push({ x: 0, y: -1, z: 0, w: Math.random() * 26, v: 0.8 + Math.random() * 0.7, ph: Math.random() * TAU });
}
function lanternTick(dt) {
  const eve = smooth(0.795, 0.83, WX.tod) * smooth(0.985, 0.95, WX.tod),
    fair = 1 - Math.min(1, (WX.stS || 0) * 3 + (WX.loc.rain || 0) * 2 + (WX.loc.fog || 0));
  if (!LTN.e && eve > 0.1 && fair > 0.6) {
    const q = (LOOK.near || []).find(q => q.d < 850 && wnLives(q.e));
    if (q) {
      LTN.e = q.e;
      LTN.L.forEach(l => ((l.y = -1), (l.w = Math.random() * 26)));
      if (q.d < 500 && !dirBusy()) {
        const t = onceLine('lanterns', LINES.sec['charm.lanterns'] || []);
        if (t) murmur(t);
      }
    }
  }
  if (!LTN.e) return;
  const o = LTN.e.o,
    far = Math.hypot(o.x - B.x, o.z - B.z) > 1000,
    P = LTN.m.geometry.attributes.position,
    C = LTN.m.geometry.attributes.color;
  LTN.k = clamp(LTN.k + (eve > 0.1 && fair > 0.4 && !far ? dt / 4 : -dt / 6), 0, 1);
  if (LTN.k <= 0) {
    LTN.e = null;
    LTN.m.visible = false;
    return;
  }
  LTN.m.visible = true;
  const wx = (WX.loc.wx || 0) * 1.6,
    wz = (WX.loc.wz || 0) * 1.6;
  LTN.L.forEach((l, i) => {
    if (l.y < 0) {
      l.w -= dt;
      if (l.w < 0 && eve > 0.1) {
        const a = Math.random() * TAU,
          r = o.r * (0.35 + 0.6 * Math.random());
        l.x = o.x + Math.cos(a) * r;
        l.z = o.z + Math.sin(a) * r;
        l.y = 5;
        l.w = Math.random() * 14;
      }
    } else {
      const f = l.y / 150;
      l.x += (wx * (0.3 + f) + Math.sin(time * 0.4 + l.ph) * 0.5) * dt;
      l.z += (wz * (0.3 + f) + Math.cos(time * 0.33 + l.ph) * 0.5) * dt;
      l.y += l.v * 1.9 * dt;
      if (l.y > 150) l.y = -1;
    }
    const b = l.y < 0 ? 0 : LTN.k * smooth(5, 14, l.y) * smooth(150, 105, l.y) * (0.82 + 0.18 * Math.sin(time * 6 + l.ph * 9) * Math.sin(time * 2.3 + l.ph));
    P.setXYZ(i, l.x, l.y, l.z);
    C.setXYZ(i, b, b, b);
  });
  P.needsUpdate = C.needsUpdate = true;
}
// ---------- butterflies ----------
const BTF = { n: 6, L: [], k: 0 };
{
  // a fore and a hind wing on each side, with a dark hem; the body is the fold between them
  BTF.W = [[0, 0.09], [0.2, 0.27], [0.27, 0.13], [0, 0.09], [0.27, 0.13], [0.17, 0.02], [0, 0.09], [0.17, 0.02], [0, 0.0], [0.2, 0.27], [0.3, 0.3], [0.27, 0.13], [0, 0.03], [0.17, 0.02], [0.2, -0.1], [0, 0.03], [0.2, -0.1], [0.09, -0.19], [0, 0.03], [0.09, -0.19], [0, -0.06], [0.17, 0.02], [0.24, -0.06], [0.2, -0.1]];
  const g = new THREE.BufferGeometry(),
    col = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BTF.n * BTF.W.length * 6), 3));
  for (let i = 0; i < BTF.n; i++) {
    const a = new THREE.Color(['#f2a33a', '#f6efe0', '#6fa8dc', '#e8743b', '#f3d25a', '#c58ad6'][i]),
      d = a.clone().multiplyScalar(0.62);
    const h = a.clone().multiplyScalar(0.16),
      e = a.clone().multiplyScalar(0.84);
    for (let s = 0; s < 2; s++) for (const c of [a, a, a, h, e, e, d, h]) for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
    BTF.L.push({ x: 0, y: 2, z: 0, a: Math.random() * TAU, ph: Math.random() * 9, on: false });
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  BTF.mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  BTF.m = new THREE.Mesh(g, BTF.mat);
  BTF.m.frustumCulled = false;
  BTF.m.visible = false;
  BTF.m.userData.noPoly = true;
  scene.add(BTF.m);
}
function butterflyTick(dt) {
  const K = (typeof SEACH !== 'undefined' && SEACH.k) || {},
    q = (LOOK.near || [])[0],
    want = q && q.d - q.e.o.r < 95 && DARK < 0.3 && (WX.stS || 0) < 0.12 && (WX.loc.rain || 0) < 0.1 && (K.frost || 0) < 0.4 && (K.ember || 0) < 0.5 && (K.murk || 0) < 0.5 && B.speed < 9;
  BTF.k = clamp(BTF.k + (want ? dt / 6 : -dt / 5), 0, 1);
  BTF.m.visible = BTF.k > 0 && !(typeof CUT !== 'undefined' && CUT.on);
  if (!BTF.m.visible) {
    BTF.L.forEach(b => (b.on = false));
    return;
  }
  BTF.mat.color.copy(sunL.color);
  const A = BTF.m.geometry.attributes.position.array;
  BTF.L.forEach((b, i) => {
    const t = time * 0.55 + b.ph,
      R = 2.4 + 1.6 * Math.sin(t * 0.37 + b.ph),
      out = (1 - BTF.k) * 40, // (they come from the shore, and go back to it)
      ux = q ? (q.e.o.x - B.x) / q.d : 0,
      uz = q ? (q.e.o.z - B.z) / q.d : 0,
      tx = B.x + Math.cos(t + b.ph * 3) * R + ux * out,
      tz = B.z + Math.sin(t * 0.83 + b.ph * 5) * R + uz * out,
      ty = B.y + 2.6 + 1.1 * Math.sin(t * 1.7 + b.ph) + 0.35 * Math.sin(time * 7 + b.ph * 4);
    if (!b.on) {
      b.on = true;
      b.x = tx;
      b.y = ty;
      b.z = tz;
    }
    const e = Math.min(1, dt * 2.4),
      vx = tx - b.x,
      vz = tz - b.z;
    b.x += vx * e;
    b.y += (ty - b.y) * e;
    b.z += vz * e;
    if (Math.hypot(vx, vz) > 0.05) b.a += Math.atan2(Math.sin(Math.atan2(vx, vz) - b.a), Math.cos(Math.atan2(vx, vz) - b.a)) * Math.min(1, dt * 4);
    const f = 0.25 + 1.05 * Math.abs(Math.sin(time * 11 + b.ph * 7)), // (how far the wings are up)
      c = Math.cos(b.a),
      s = Math.sin(b.a);
    let o = i * BTF.W.length * 6;
    for (const w of [-1, 1]) {
      const X = Math.cos(f) * w,
        Y = Math.sin(f);
      for (const [u, z] of BTF.W) {
        const lx = u * X;
        A[o++] = b.x + lx * c + z * s;
        A[o++] = b.y + u * Y;
        A[o++] = b.z - lx * s + z * c;
      }
    }
  });
  BTF.m.geometry.attributes.position.needsUpdate = true;
}
SEA_TICKS.push(dt => {
  lanternTick(dt);
  butterflyTick(dt);
});
