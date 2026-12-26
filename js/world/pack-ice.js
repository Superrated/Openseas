// =====================================================================
//  PACK ICE: lie still in the Frozen Reach and the floes come in round the hull (world/sea-specials.js says how much: SPEC.ice).
//  Broken plates with thickness: snow on top, blue at the edge. They knock against each other, ride the swell, slide aside for the boat
//  and drift apart again when she gets under way. All of them are one drawing command.
//   packIce(dt) moves them. n: how many; each has its own moment (at) to arrive.
// =====================================================================
const PACK = { n: 58, L: [], m: null, k: 0 };
function packMake() {
  // one plate: a flat top a little smaller than the waterline, seven uneven sides
  const g = bakedGeo('floe a') || prop(5150, (K, C) => pRock(K, 0, 0, [[-0.62, 0.74], [-0.06, 1.02], [0.24, 0.98], [0.36, 0.86]], 7, 0.24, i => (i < 1 ? C.iceDD : i === 1 ? C.iceD : C.ice), { jy: 0.03 })).geometry;
  PACK.m = new THREE.InstancedMesh(g, BLIGHT.mat(false, false, false, true), PACK.n);
  PACK.m.frustumCulled = false;
  PACK.m.visible = false;
  scene.add(PACK.m);
  let s = 77;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < PACK.n; i++) {
    const big = i < 20;
    PACK.L.push({ x: 0, z: 0, vx: 0, vz: 0, r: big ? 1.5 + r() * 1.1 : 0.4 + r() * 0.75, at: 0.05 + 0.9 * r(), yaw: r() * TAU, sx: 0.85 + r() * 0.4, k: 0, ph: r() * 6, a: r() * TAU, d: r() });
  }
}
const _pkM = new THREE.Matrix4(),
  _pkQ = new THREE.Quaternion(),
  _pkE = new THREE.Euler(),
  _pkP = new THREE.Vector3(),
  _pkS = new THREE.Vector3();
function packIce(dt) {
  if (SPEC.ice <= 0.01 && PACK.k <= 0) return;
  if (!PACK.m) packMake();
  const L = PACK.L,
    s = Math.sin(B.h),
    c = Math.cos(B.h);
  PACK.k = 0;
  for (const p of L) {
    const on = SPEC.ice > p.at,
      far = Math.hypot(p.x - B.x, p.z - B.z) > 17;
    if (on && p.k <= 0) {
      // a new one comes in from outside
      p.a += 2.4;
      const d = 8 + 6 * p.d;
      p.x = B.x + Math.sin(p.a) * d;
      p.z = B.z + Math.cos(p.a) * d;
      p.vx = p.vz = 0;
    }
    p.k = clamp(p.k + (on && !far ? dt / 2.5 : -dt / 3), 0, 1);
    if (p.k <= 0) continue;
    PACK.k = 1;
    // they press in towards her
    const dx = B.x - p.x,
      dz = B.z - p.z,
      d = Math.hypot(dx, dz) || 1,
      pull = on && d > 3.4 ? 0.5 * SPEC.ice : 0;
    p.vx += (dx / d) * pull * dt;
    p.vz += (dz / d) * pull * dt;
    // her hull: a long shape, wider in the middle. Whatever touches it slides off
    const lx = -dx * c + dz * s, // to her side
      lz = -dx * s - dz * c, // along her
      ex = lx / (1.35 + p.r),
      ez = lz / (3.0 + p.r),
      q = Math.hypot(ex, ez);
    if (q < 1) {
      const u = (1 - q) * 1.2,
        nx = ex / (q || 1),
        nz = (ez / (q || 1)) * 0.6;
      p.x += (nx * c - nz * -s) * u;
      p.z += (-nx * s + nz * c) * u;
      p.vx *= 0.8;
      p.vz *= 0.8;
    }
    p.vx *= 1 - Math.min(1, dt * 0.8);
    p.vz *= 1 - Math.min(1, dt * 0.8);
    p.x += p.vx * dt;
    p.z += p.vz * dt;
  }
  // and each other: two plates never lie on top of one another
  for (let i = 0; i < L.length; i++) {
    const a = L[i];
    if (a.k <= 0) continue;
    for (let j = i + 1; j < L.length; j++) {
      const b = L[j];
      if (b.k <= 0) continue;
      const dx = b.x - a.x,
        dz = b.z - a.z,
        m = (a.r + b.r) * 0.93,
        d2 = dx * dx + dz * dz;
      if (d2 >= m * m || d2 < 1e-6) continue;
      const d = Math.sqrt(d2),
        o = (0.5 * (m - d)) / d,
        wa = (2 * b.r * b.r) / (a.r * a.r + b.r * b.r),
        wb = 2 - wa;
      a.x -= dx * o * wa;
      a.z -= dz * o * wa;
      b.x += dx * o * wb;
      b.z += dz * o * wb;
    }
  }
  let n = 0;
  for (const p of L) {
    if (p.k <= 0) continue;
    const e = p.k * p.k * (3 - 2 * p.k),
      y = seaYq(p.x, p.z),
      t = 1.1 / Math.max(1, p.r);
    _pkE.set(0.05 * t * Math.sin(time * 0.9 + p.ph), p.yaw + 0.08 * Math.sin(time * 0.13 + p.ph), 0.05 * t * Math.cos(time * 0.8 + p.ph * 2));
    _pkP.set(p.x, y - 0.08 - 0.75 * (1 - e), p.z);
    _pkS.set(p.r * p.sx * (0.7 + 0.3 * e), 0.62 + 0.2 * p.r, (p.r / p.sx) * (0.7 + 0.3 * e));
    PACK.m.setMatrixAt(n++, _pkM.compose(_pkP, _pkQ.setFromEuler(_pkE), _pkS));
  }
  PACK.m.count = n;
  PACK.m.visible = n > 0;
  PACK.m.instanceMatrix.needsUpdate = true;
}
