// =====================================================================
//  SPRAY: white water torn off the crests.
//   - the great wave: a curtain of spray blowing back off its lip as it comes (dread.js sets WSPR.emit)
//   - storms: spindrift ripped off the tops of the waves around you and carried down the wind
//  One small pool of points, reused.
// =====================================================================
const WSPR = { n: MOBILE ? 150 : 260, emit: 0, q: [], acc: 0, sacc: 0, geo: null };
{
  const g = new THREE.BufferGeometry(),
    P = new Float32Array(WSPR.n * 3);
  for (let i = 0; i < WSPR.n; i++) {
    P[i * 3 + 1] = -99;
    WSPR.q.push({ l: 0, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0 });
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({
      color: 0xf6f8f6,
      map: DROP_TEX,
      size: MOBILE ? 0.5 : 0.45,
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    })
  );
  dotCap(m.material, 0.013);
  m.frustumCulled = false;
  scene.add(m);
  WSPR.geo = g;
}
function sprayOne(x, y, z, vx, vy, vz, life) {
  const q = WSPR.q.find(p => p.l <= 0);
  if (!q) return;
  Object.assign(q, { x, y, z, vx, vy, vz, l: life });
}
SEA_TICKS.push(dt => {
  const wx = Math.sin(WIND.wf),
    wz = Math.cos(WIND.wf),
    ws = Math.max(0.4, WIND.ws);
  // off the great wave's lip, along the stretch of crest nearest you
  if (WSPR.emit > 0 && ROG.on) {
    WSPR.acc += dt * 90 * WSPR.emit;
    const px = -ROG.uz,
      pz = ROG.ux,
      bl = (B.x - ROG.ox) * px + (B.z - ROG.oz) * pz;
    while (WSPR.acc >= 1) {
      WSPR.acc -= 1;
      const la = bl + (Math.random() - 0.5) * 110,
        cx = ROG.ox + ROG.ux * (ROG.s + ROG.w * 0.1) + px * la,
        cz = ROG.oz + ROG.uz * (ROG.s + ROG.w * 0.1) + pz * la;
      sprayOne(
        cx,
        seaY(cx, cz) + 0.4,
        cz,
        -ROG.ux * (2 + Math.random() * 3) + wx * ws * 4,
        3 + Math.random() * 5,
        -ROG.uz * (2 + Math.random() * 3) + wz * ws * 4,
        1.2 + Math.random() * 1.2
      );
    }
  }
  // storm spindrift off the crests around you
  const st = WX.stS || 0;
  if (st > 0.35) {
    WSPR.sacc += dt * 70 * st;
    let tries = 0;
    while (WSPR.sacc >= 1 && tries++ < 40) {
      const a = Math.random() * TAU,
        r = 8 + Math.random() * 70,
        x = B.x + Math.sin(a) * r,
        z = B.z + Math.cos(a) * r,
        y = seaY(x, z);
      if (y < 0.5 * (WV.big || 1)) continue;
      WSPR.sacc -= 1;
      sprayOne(
        x,
        y + 0.2,
        z,
        wx * ws * 7 * (0.7 + Math.random() * 0.6),
        1 + Math.random() * 2.2,
        wz * ws * 7 * (0.7 + Math.random() * 0.6),
        0.8 + Math.random() * 0.9
      );
    }
    if (tries >= 40) WSPR.sacc = 0;
  }
  const P = WSPR.geo.attributes.position;
  let any = false;
  WSPR.q.forEach((q, i) => {
    if (q.l > 0) {
      any = true;
      q.l -= dt;
      q.vy -= 6 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      if (q.l <= 0) q.y = -99;
    }
    P.setXYZ(i, q.x, q.y, q.z);
  });
  if (any || WSPR.dirty) {
    P.needsUpdate = true;
    WSPR.dirty = any;
  }
});
