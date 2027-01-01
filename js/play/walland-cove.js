// =====================================================================
//  WHAT THE TIDE OF WALLAND SHOWS (TRYOUT, stage 3 of docs/WALLAND-PLAN.md; the tide itself: play/walland-tide.js)
//    the nook       in the high cliff on the north side: an arch, a bend, a pool under high walls (nook in islands/big-tryout.js). At high water the stone hangs lower than her
//                   mast is tall and the sea breaks in the mouth; a little below half water she fits under it. Nobody mentions it, no pin points at it. What catches the eye:
//                   a lantern in the dark of the mouth, thin smoke out of the rock, birds that fly out, the white water at high tide
//                   Once inside, the water does not rise above the height she came in at (WTD.keep), so nobody is ever shut in
//      in it        a landing (LND.at.cove), a fire that still smokes, two bowls, and a dark sail. Take it, and she carries it; those who know that sail say so, once each
//    the wreck      on the edge of the flats: at high water her mast with a gull on it, at low water a ship, and what the sea has left in her (once every low water)
//    the boats      of the village and the flats: they float, and lie on their side when the water has gone
//    gulls on the mud, stones and weed at the foot of the cliffs
//  Test: tests/walland-tide.js
// =====================================================================
const WTC = {
  S: BIG.Walland,
  OPEN: 1.15, // how far the water must be down before her mast fits under the arch
  arch: { x: -169.3, z: -199.5, nx: -0.05, nz: -1 }, // (its middle, and the way out)
  way: [[-169.8, -214], [-169, -199], [-165, -187], [-158, -176], [-150, -166], [-145, -158]], // from the sea to the pool
  pool: [-146, -160, 15],
  PACE: 3, // m/s, in there
  in: 0, // how far inside he is (0 to 1)
  k: 0, // the same, gliding (the light, the camera)
  sail: 0, // carries the dark sail
  wreck: { x: 404, z: 283, a: 1.25, s: 1.55 },
  BOATS: [[-156, 160, 0.4, 0], [70, 104, 0.5, 1], [24, 106, 2.2, 2], [12, 99, 1.9, 0], [330, 186, 0.6, 1], [292, 202, 1.4, 2], [262, 208, 2.6, 0], [84, 121, 1, 1]]
};
Object.assign(LND.at, { cove: { x: -146.6, z: -156.8, nx: 0.33, nz: -0.944, gx: -148.8, gz: -150.6, out: [[-152.5, -167], [-159, -178]] } });
Object.assign(LND_SAY, {
  bowls: 'Two bowls. One is still warm.',
  // whoever sees the dark sail, once each
  sailKrijn: 'My sail. Keep it. You have not been there.',
  sailYmke: 'That sail I know. The face under it I never saw.',
  sailQuay: 'Black sail? We see no sail. Good evening.'
});
// ---------- what it is made of ----------
function wtcFlock(n) {
  const L = Array.from({ length: n }, (_, i) => { const m = propBird({ s: 1.15 }); m.visible = false; scene.add(m); return { m, i, t: 99 }; });
  return { L, on: false };
}
// off they go: from a spot (world), out over (dx, dz)
function wtcFly(F, x, y, z, dx, dz, wide) {
  F.on = true;
  F.L.forEach((u, i) => Object.assign(u, { t: -i * 0.22 - Math.random() * 0.15, x: x + (Math.random() - 0.5) * wide, y, z: z + (Math.random() - 0.5) * wide, a: Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.8, v: 8 + 3 * Math.random(), c: (Math.random() - 0.5) * 0.35, up: 1.6 + 1.6 * Math.random() }));
}
function wtcFlyTick(F, dt) {
  if (!F.on) return;
  let any = false;
  for (const u of F.L) {
    u.t += dt;
    const on = u.t > 0 && u.t < 13;
    u.m.visible = on;
    if (u.t < 13) any = true;
    if (!on) continue;
    u.a += u.c * dt;
    u.x += Math.sin(u.a) * u.v * dt;
    u.z += Math.cos(u.a) * u.v * dt;
    u.y += u.up * dt * smooth(13, 3, u.t);
    u.m.position.set(u.x, u.y, u.z);
    u.m.rotation.y = u.a + Math.PI;
    birdFlap(u.m, Math.sin(u.t * 11 + u.i) * 0.8);
    u.m.scale.setScalar(smooth(13, 10, u.t));
  }
  if (!any) F.on = false;
}
const WTB = {};
const WTC_STONE = ['#5a5d5c', '#6b6e6a', '#4b4f4e'], WTC_WEED = ['#56682f', '#48592c', '#66713a'];
function wtcMesh(list, stone) {
  const m = lndMesh(list);
  if (stone) m.material = BLIGHT.mat(false, true);
  m.castShadow = false;
  WTD.g.add(m);
  return m;
}
function* wtcMake() {
  const S = WTC.S, rg = rng(9102), J = (a, b) => a + (b - a) * rg(), pick = L => L[(rg() * L.length) | 0], O = BIG_AT.Walland.C, B2 = BIG_AT.Walland;
  // ---- stones and weed on the ledges under the cliffs and along the low shore: only what the tide covers ----
  const near = [];
  for (let i = 0; i < O.O.length; i += 4) {
    const [x0, z0] = O.O[i], [nx, nz] = O.NR[i];
    if (fbm(x0 * 0.03, z0 * 0.03 + 5, 77) < -0.05 || rg() < 0.35) continue;
    const s = J(2, 7), x = x0 + nx * s + J(-1, 1), z = z0 + nz * s + J(-1, 1), y = wtdBed(x, z);
    if (y > -0.75 || y < -2.4 || WTD.S.deep.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 2) || WTD.DEEP.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue;
    const r = wtdRead(WTD.R, x, z, 0), k = J(0.5, 1.25) * (r > 0.5 ? 1 : 0.7);
    const c = x0 < -350 ? 0 : x0 < -150 ? 1 : x0 < 60 ? 2 : x0 < 260 ? 3 : x0 < 460 ? 4 : 5, part = c * 2 + (z0 > 20 ? 1 : 0);
    (near[part] || (near[part] = [])).push([rg() < 0.7 ? 'stone boulder' + (1 + ((rg() * 3) | 0)) : 'stone split' + (1 + ((rg() * 2) | 0)), [pick(WTC_STONE), pick(WTC_WEED)], x, y - 0.1, z, rg() * TAU, [k * 1.2, k * 0.8, k * 1.1]]);
    if (r > 0.5 && rg() < 0.16) near[part].push(['kelp', null, x + J(-2, 2), y + 0.3, z + J(-2, 2), rg() * TAU, 0.55]);
  }
  for (const L of near) if (L) { const m = wtcMesh(L, true); (WTB.low || (WTB.low = [])).push(m); yield 0; }
  // ---- on the flats: old stones, a basket weir, driftwood ----
  {
    const L = [], [cx, rx, zz, rz] = WRC.SHOAL;
    for (let k = 0, n = 0; k < 300 && n < 34; k++) {
      const x = J(cx - rx, cx + rx), z = J(178, zz + rz), y = wtdBed(x, z);
      if (y < -1.7 || wtdMud(x, z) < 0.3 || fbm(x * 0.05, z * 0.05, 33) < 0 || Math.hypot(x - 320, z - 232) < 12) continue;
      const s = J(0.35, 0.85);
      L.push(rg() < 0.12 ? ['small log1', ['#6b5a48', '#5a4c3e', '#5a4c3e'], x, y + 0.1, z, rg() * TAU, 0.7] : rg() < 0.12 ? ['kelp', null, x, y - 0.02, z, rg() * TAU, 0.5] : ['stone boulder' + (1 + ((rg() * 3) | 0)), [pick(WTC_STONE), pick(WTC_WEED)], x, y - 0.15, z, rg() * TAU, [s, s * 0.7, s]]);
      n++;
    }
    WTB.low.push(wtcMesh(L, true));
  }
  yield 0;
  // ---- the wreck ----
  {
    const W = WTC.wreck, y = Math.max(-3, wtdBed(W.x, W.z)) + 0.35, g = new THREE.Group(), m = bakedMesh('wreck');
    g.position.set(W.x, y, W.z);
    g.rotation.set(0.05, W.a, 0.22, 'YXZ');
    m.scale.setScalar(W.s);
    g.add(m);
    WTB.chest = lndMesh([['crate strong', null, 0, 0, 0, 0.5, 1.15]]);
    WTB.chest.position.set(0.2, 0.9, 3.4);
    g.add(WTB.chest);
    WTD.g.add(g);
    WTB.wreck = g;
    WTB.hard = [[W.x, W.z, 4.6], [W.x + Math.sin(W.a) * 4.5, W.z + Math.cos(W.a) * 4.5, 3.4], [WTC.arch.x - 8.6, WTC.arch.z, 3.4], [WTC.arch.x + 8.4, WTC.arch.z, 3.4]].map(([x, z, r]) => ({ x: S.x + x, z: S.z + z, s: r / 1.35 }));
  }
  // ---- the boats ----
  const paint = [['#8a6744', '#c0432f'], ['#7b5a3e', '#3f6f8a'], ['#96754e', '#e3c25a']];
  WTB.boats = WTC.BOATS.map(([x, z, a, c], i) => {
    const m = lndMesh([['yard skiff' + (1 + (i % 3)), paint[c], 0, 0, 0, 0, 1.15]]);
    m.castShadow = false;
    scene.add(m);
    return { m, x, z, a, k: 0, lie: (i % 2 ? 1 : -1) * (0.42 + 0.12 * ((i * 7) % 3)) };
  });
  yield 0;
  // ---- gulls on the mud ----
  {
    const n = 14, m = (WTB.gulls = new THREE.InstancedMesh(bakedGeo('gull sit'), BLIGHT.mat(), n)), P = (WTB.gp = []);
    for (let k = 0; k < 900 && P.length < n; k++) {
      const h = P.length % 5 ? P[P.length - (P.length % 5)] : null, x = h ? h.x + J(-5, 5) : J(262, 455), z = h ? h.z + J(-5, 5) : J(196, 296), y = wtdBed(x, z);
      if (y < -1.35 || wtdMud(x, z) < 0.5) continue;
      P.push({ x, y, z, a: rg() * TAU, s: 1.7 + 0.3 * rg() });
    }
    m.count = P.length;
    m.frustumCulled = false;
    WTD.g.add(m);
    WTB.go = new THREE.Object3D();
    WTB.flock = wtcFlock(5);
    WTB.doves = wtcFlock(6);
  }
  yield 0;
  // ---- in the nook ----
  {
    const p = LND.at.cove, g = lndGroup(p), Y = 1.5, w = LND_WOOD, L = [];
    // (a shelf of rock under the wall, and on it what two people need)
    for (const [x, z, a, s, h] of [[-3.4, -0.6, 0.3, 2.1, 1.1], [-0.3, -1.2, 1.9, 2.3, 1.15], [3, -0.7, 0.1, 2.1, 1.05], [5.4, -1.6, 2.4, 1.9, 1.2], [-5.8, -1.4, 1.1, 1.9, 1.2]]) L.push(['stone strata' + (s > 2 ? 1 : 2), ['#53575a', '#63675f'], x, Y - 1.3 * h, z, a, [s, h, s * 0.85]], ['stone boulder' + (1 + ((x + 6) | 0) % 3), ['#4b4f51', '#4c5a34'], x * 1.05, Y - 3.4 * h, z - 0.3, a + 1, [s * 0.95, h * 1.9, s * 0.8]]);
    L.push(['yard bay2', [w[0]], -1.2, Y + 0.12, 1.2, 0.03, [1.25, 1, 0.8]], ['yard pile2', [w[2]], -1.3, Y, 2.2], ['yard pile2', [w[2]], 1.7, Y, 2.2], ['mark mooring', ['#5a5d5c', '#5a5d5c', '#6b4830'], 3.4, Y - 0.6, 1.5, 0.6, 0.62]);
    L.push(['yard barrel1', ['#5f5348'], -3.7, Y + 0.1, -0.4, 0.4, 0.95], ['yard barrel2', ['#6b5a48'], -4.6, Y + 0.1, -0.9, 1.4, 0.9], ['yard crates1', ['#8a7352'], 4.6, Y + 0.25, -1.1, 0.5, 0.85], ['keep rope', null, 2.6, Y + 0.1, -0.2, 0.4, 0.7]);
    // (straw to sleep on, two of them; two bowls by the fire)
    L.push(['yard hay1', ['#b39a58'], -2.1, Y + 0.05, -1.7, 1.5, [0.75, 0.22, 0.75]], ['yard pots1', ['#8f887b', '#6b4830'], 1.35, Y + 0.12, 0.2, 0.3, 0.6]);
    g.add(lndMesh(L));
    const F = new THREE.Group(), fire = new THREE.Mesh(bakedGeo('mark camp glow'), WITCH_LIT);
    fire.geometry.computeBoundingBox();
    const b = fire.geometry.boundingBox;
    fire.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    F.add(fire);
    F.position.set(0.6, Y + 0.12, -0.7);
    F.scale.setScalar(0.62);
    const ring = lndMesh([0, 1, 2, 3, 4, 5].map(q => ['stone boulder1', ['#4b4a48', '#4b4a48'], 0.6 + Math.cos(q * 1.05) * 0.55, Y + 0.12, -0.7 + Math.sin(q * 1.05) * 0.5, q, 0.17]));
    const glow = gdGlow(0xff9a4a, 5);
    glow.position.set(0.6, Y + 0.7, -0.5);
    // the dark sail, hung up to dry on a spar against the wall
    const sail = new THREE.Group(), cloth = new THREE.Mesh(rivalGeo(5), rivalCloth(0x3a2c33, 0x54434c, -1));
    sailSet(cloth.geometry, 5, [0, 1.0, 0.1], [0, 5.0, 0.05], [0, 0.75, 2.9], 0.34, 0, 0);
    cloth.frustumCulled = false;
    sail.add(cloth, lndMesh([['yard pole1', [w[2]], 0, 4.6, 0, 0, [1.5, 0.75, 1.5]]]));
    sail.position.set(-0.7, Y - 0.1, -1.25);
    sail.rotation.set(0, -1.5, 0.06);
    // (what the camera looks at when he lies there: LND's own view asks for somebody)
    const who = new THREE.Object3D();
    who.position.set(0.4, Y + 0.2, 0);
    g.add(F, ring, glow, sail, who);
    g.userData = { who, F, glow, sail };
    LNB.cove = g;
    // the lantern in the mouth, on the wall where the passage bends
    const H = new THREE.Group(), q = new THREE.Mesh(bakedGeo('mark lampwalk glow'), WITCH_LIT), post = lndMesh([['mark lampwalk', ['#4b3a2c', '#3a3d45'], 0, 0, 0, 0, 1.15]]);
    q.scale.setScalar(1.15);
    H.add(q, post);
    H.position.set(-162.6, 1.6, -178.4);
    H.rotation.y = -0.6;
    const hg = gdGlow(0xffb35a, 6);
    hg.position.set(0.3, 2.6, 0.2);
    H.add(hg);
    WTD.g.add(H);
    WTB.lamp = { H, glow: hg };
    const rock = wtcMesh([['stone strata1', ['#53575a', '#63675f'], -163.2, 0.4, -178.2, 0.9, [1.5, 1, 1.4]], ['stone boulder2', ['#4f5355', '#5d6158'], -162.4, -1, -177.4, 0.4, 1.7]], true);
    WTB.low.push(rock);
    rock.userData.stay = true;
    // white water in the mouth, while the sea stands in it
    WTB.surf = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const m = softRing(0, 3.2, { opacity: 0, torn: 0.9, lace: 1 });
      m.position.set(WTC.arch.x + ((i % 4) - 1.5) * 3.4, 0, WTC.arch.z - 1.5 - (i % 3) * 2.6 + 3);
      m.rotation.y = i * 2;
      m.renderOrder = 2;
      WTB.surf.add(m);
    }
    WTD.g.add(WTB.surf);
    WTB.smoke = lndSmoke(p.gx + 1, 24, p.gz + 1, 0xb9b4ac, 1.5);
    // (light on the stone round the fire: the land asks for a lamp, render/land.js)
    const l = (WTB.fire = Object.assign(new THREE.Object3D(), { color: new THREE.Color(0xff9440), intensity: 0, distance: 26 }));
    l.position.set(0.6, Y + 2.4, 1.4);
    g.add(l);
    LAND.lamps.push(l);
  }
  WTC.made = true;
}
// how dark the water lies in there (for its colour: wrcPaint)
WTD.shade = (x, z) => {
  if (x < -190 || x > -112 || z < -206 || z > -128) return 1;
  let d = Math.max(0, Math.hypot(x - WTC.pool[0], z - WTC.pool[1]) - 9);
  for (let i = 1; i + 1 < WTC.way.length; i++) d = Math.min(d, wtcSeg(x, z, WTC.way[i], WTC.way[i + 1])[0]);
  return Math.max(smooth(9, 24, d), smooth(-190, -204, z));
};
function wtcSeg(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
  return [Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), t, dx / Math.sqrt(l2), dz / Math.sqrt(l2)];
}
// how far inside a spot is: 0 at sea, 1 past the arch
function wtcIn(x, z) {
  if (x < -190 || x > -115 || z < -216 || z > -130) return 0;
  const A = WTC.arch, s = (x - A.x) * A.nx + (z - A.z) * A.nz;
  if (s > -1 && Math.abs(x - A.x) > 9) return 0;
  return smooth(10, -4, s);
}
const wtcOpen = () => WTD.v >= WTC.OPEN;
// she stays free to leave: while she is in there the water does not come up any further than this
WTD.keep.push(() => (WTC.in > 0.45 ? WTC.OPEN + 0.12 : null));
// ---------- in there: the light, the camera, a breath of wind across the way ----------
{
  const _a = insideAt;
  insideAt = function (x, z) {
    const k = WTC.made && WTC.near && LND.st === 'sail' ? wtcIn(x - WTC.S.x, z - WTC.S.z) : 0;
    if (k > 0) {
      INSIDE.e = ISL.find(e => e.o.big === 'Walland' && e.o.form.i === 1) || INSIDE.e;
      return k;
    }
    return _a.apply(this, arguments);
  };
  // the camera keeps to the middle of the water: somewhere on the way behind her, or over the pool; never in the rock
  const _v = insideView, C = { x: 0, z: 0, t: 0, on: false, to: null, L: null, out: [0, 0, 1] };
  insideView = function (dt, yaw, dist) {
    if (!(WTC.in > 0)) return (C.on = false), _v.apply(this, arguments);
    const S = WTC.S, x = B.x - S.x, z = B.z - S.z, want = Math.min(dist, 9.5);
    if (!C.L) {
      C.L = [];
      const W = [[-171.5, -236], ...WTC.way];
      for (let i = 0; i + 1 < W.length; i++) for (let k = 0; k < 6; k++) C.L.push([lerp(W[i][0], W[i + 1][0], k / 6), lerp(W[i][1], W[i + 1][1], k / 6), i]);
      for (const r of [4, 8, 10.5]) for (let q = 0; q < 20; q++) C.L.push([WTC.pool[0] + Math.cos(q * 0.314) * r, WTC.pool[1] + Math.sin(q * 0.314) * r, 9]);
    }
    if ((C.t -= dt) < 0) {
      C.t = 0.12;
      let b = null;
      const free = (X, Z) => WTC.way.some((p, i) => i && wtcSeg(X, Z, WTC.way[i - 1], p)[0] < 4.6) || Math.hypot(X - WTC.pool[0], Z - WTC.pool[1]) < 13 || Z < -204;
      for (const p of C.L) {
        const dx = p[0] - x, dz = p[1] - z, d = Math.hypot(dx, dz);
        if (d < 5 || d > 14) continue;
        const s = Math.abs(wrapA(Math.atan2(dx, dz) - yaw)) * 1.3 + Math.abs(d - want) * 0.16 + (free(x + dx * 0.5, z + dz * 0.5) ? 0 : 3) + (C.to ? Math.hypot(p[0] - C.to[0], p[1] - C.to[1]) * 0.035 : 0);
        if (!b || s < b.s) b = { s, p };
      }
      if (b) C.to = b.p;
    }
    const px = Math.sin(yaw) * dist + x, pz = Math.cos(yaw) * dist + z;
    if (!C.on) (C.x = px), (C.z = pz), (C.on = true);
    if (C.to) { const k = Math.min(1, dt * 1.7); C.x += (C.to[0] - C.x) * k; C.z += (C.to[1] - C.z) * k; }
    const k = smooth(0.05, 0.6, WTC.in), X = lerp(px, C.x, k) - x, Z = lerp(pz, C.z, k) - z;
    C.out[0] = Math.atan2(X, Z);
    C.out[1] = Math.hypot(X, Z);
    C.out[2] = 1 - 0.24 * k + 0.35 * k * smooth(7, 4, C.out[1]);
    return C.out;
  };
  const _w = insideWind;
  insideWind = function (dt) {
    _w(dt);
    if (!(WTC.in > 0.02) || LND.st !== 'sail') return;
    const x = B.x - WTC.S.x, z = B.z - WTC.S.z;
    let b = null;
    for (let i = 0; i + 1 < WTC.way.length; i++) { const q = wtcSeg(x, z, WTC.way[i], WTC.way[i + 1]); if (!b || q[0] < b[0]) b = q; }
    const a = Math.atan2(-b[3], b[2]), to = Math.abs(wrapA(a - (WTC.wf === undefined ? WIND.wf : WTC.wf))) < Math.PI / 2 ? a : a + Math.PI;
    WTC.wf = to;
    WIND.wf += wrapA(to - WIND.wf) * smooth(0, 0.3, WTC.in);
    WIND.ws += (0.5 - WIND.ws) * smooth(0.4, 0.9, WTC.in);
    if (B.speed > WTC.PACE) B.speed -= (B.speed - WTC.PACE) * Math.min(1, dt * 2.2) * smooth(0.15, 0.7, WTC.in);
  };
  const _r = renderer.render;
  renderer.render = function (sc) {
    const k = sc === scene && !CUT.on ? WTC.k : 0;
    if (k < 0.01) return _r.apply(this, arguments);
    const a = sunL.intensity, b = ambL.intensity, d = CAPT.u.uDim.value;
    sunL.intensity = a * (1 - 0.62 * k);
    ambL.intensity = b * (1 - 0.3 * k);
    CAPT.u.uDim.value = d * (1 - 0.18 * k);
    const o = _r.apply(this, arguments);
    sunL.intensity = a;
    ambL.intensity = b;
    CAPT.u.uDim.value = d;
    return o;
  };
}
// ---------- the dark sail ----------
const WTC_SAIL = new THREE.Color('#40333a');
function wtcSail(on) {
  if (!WTC.own) WTC.own = B.sailBase.clone();
  WTC.sail = on ? 1 : 0;
  B.sailBase.copy(on ? WTC_SAIL : WTC.own);
}
// what he can do when he lies there (walland-landings.js, lndMeet)
function wtcMeet() {
  if (lndOnce('b')) sayNow('', LND_SAY.bowls);
  WTC.seen = 1;
  return [
    WTC.sail ? ['Your own sail', () => { wtcSail(0); lndCheer(); lndBar([['Cast off', () => lndGo(), 1]]); }] : ['Take the dark sail', () => { wtcSail(1); lndCheer(); lndBar([['Cast off', () => lndGo(), 1]]); }, 1],
    lndLeave
  ];
}
// the first time each of them sees that sail
const wtcSeen = who => (WTC.sail && lndOnce({ Krijn: 'K', Ymke: 'Y', quay: 'Q' }[who]) ? LND_SAY[{ Krijn: 'sailKrijn', Ymke: 'sailYmke', quay: 'sailQuay' }[who]] : null);
HB_ARRIVE.push(e => {
  if (e.o.big !== 'Walland' || !HM.intro || HM.said) return;
  const t = wtcSeen('quay');
  if (t) HM.said = { t };
});
// ---------- every frame ----------
function wtcTick(dt) {
  if (!WTD.on || !LNB.hut) {
    WTC.in = WTC.k = 0;
    if (WTB.boats) for (const b of WTB.boats) b.m.visible = false;
    return;
  }
  if (!WTC.made) {
    if (!WTD.done) return;
    if (!WTC.it) WTC.it = wtcMake();
    const t0 = performance.now();
    while (performance.now() - t0 < 2) if (WTC.it.next().done) break;
    return;
  }
  const S = WTC.S, X = B.x - S.x, Z = B.z - S.z, V = WTD.vis;
  WTC.near = Math.hypot(X + 160, Z + 180) < 260;
  WTC.in = WTC.near ? wtcIn(X, Z) : 0;
  WTC.k += ((WTC.near ? wtcIn(camera.position.x - S.x, camera.position.z - S.z) * 0.6 + 0.4 * WTC.in : 0) - WTC.k) * Math.min(1, dt * 1.8);
  if (WTC.k < 0.004 && !WTC.in) WTC.k = 0;
  if (!STACKS.some(q => q.o === WTB.hard[0])) for (const o of WTB.hard) STACKS.push({ o });
  for (const m of WTB.low) {
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    const c = m.geometry.boundingSphere;
    m.visible = (V > 0.35 || !!m.userData.stay) && Math.hypot(c.center.x - X, c.center.z - Z) < c.radius + 130;
  }
  // the boats: afloat, or on their side
  for (const b of WTB.boats) {
    const d = Math.hypot(b.x - X, b.z - Z);
    b.m.visible = d < 300 && Z > -60;
    if (!b.m.visible) continue;
    const w = seaY(S.x + b.x, S.z + b.z), g = wtdBed(b.x, b.z) + V + 0.1, dry = g > w - 0.12;
    b.k += ((g > w - 0.02 ? 1 : 0) - b.k) * Math.min(1, dt * 0.5);
    b.m.position.set(S.x + b.x, Math.max(g + 0.24 * b.k, w - 0.12), S.z + b.z);
    b.m.rotation.set(dry ? 0 : 0.05 * Math.sin(time * 1.1 + b.x), b.a, b.lie * b.k + (1 - b.k) * 0.06 * Math.sin(time * 0.9 + b.z), 'YXZ');
    b.m.rotation.order = 'YXZ';
    // (the skiff is long along x: she rolls about that)
    const r = b.m.rotation.z;
    b.m.rotation.z = b.m.rotation.x * 0.6;
    b.m.rotation.x = r;
  }
  // the wreck, and what is in her
  {
    const W = WTC.wreck, d = Math.hypot(W.x - X, W.z - Z);
    WTB.wreck.visible = d < 620 && Z > -60;
    if (V < 0.5) WTC.took = 0;
    WTB.chest.visible = !WTC.took;
    if (!WTC.took && V > 1.3 && d < 20 && B.speed < 7.5 && LND.st === 'sail' && !lndBusy()) {
      WTC.took = 1;
      coins(15, 'from the wreck');
      lndCheer();
      splash(S.x + W.x, S.z + W.z, 0.5);
    }
  }
  // gulls: on whatever is dry, until he comes
  {
    const o = WTB.go, m = WTB.gulls;
    m.visible = V > 0.9 && Math.hypot(360 - X, 240 - Z) < 260 && DARK < 0.75;
    if (m.visible) {
      let up = null;
      WTB.gp.forEach((p, i) => {
        const h = p.y + V, d = Math.hypot(p.x - X, p.z - Z);
        if (d < 17 && !(p.off > 0) && h > 0.05) (p.off = 45), (up = p);
        if (p.off > 0) p.off -= dt;
        o.position.set(p.x, p.y - 0.02, p.z);
        o.rotation.y = p.a + 0.5 * Math.sin(time * 0.3 + i * 2) * step01(Math.sin(time * 0.23 + i));
        o.scale.setScalar(h > 0.05 && !(p.off > 0) ? p.s : 0.0001);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
      if (up && !WTB.flock.on) wtcFly(WTB.flock, S.x + up.x, 1, S.z + up.z, up.x - X, up.z - Z, 6), birdCry();
    }
    wtcFlyTick(WTB.flock, dt);
  }
  // ---- the nook ----
  const A = WTC.arch, s = (X - A.x) * A.nx + (Z - A.z) * A.nz, la = (X - A.x) * A.nz - (Z - A.z) * A.nx, U = LNB.cove.userData, fl = 0.85 + 0.15 * Math.sin(time * 9) * Math.sin(time * 5.3), open = wtcOpen(), dA = Math.hypot(X - A.x, Z - A.z);
  LNB.cove.visible = WTC.near;
  WTB.lamp.H.visible = WTC.near;
  U.sail.visible = !WTC.sail;
  U.F.scale.set(0.62, 0.62 * (0.85 + 0.25 * fl), 0.62);
  U.glow.material.opacity = 0.55 * fl;
  U.glow.scale.setScalar(4.4 + 0.5 * fl);
  WTC.home = 1;
  WTB.fire.intensity = WTC.near ? 130 * fl : 0;
  WTB.lamp.glow.material.opacity = 0.75 + 0.1 * fl;
  WTB.lamp.glow.scale.setScalar(5 + 0.012 * dA);
  WTB.smoke.on = Math.hypot(X + 150, Z + 150) < 380 && Z < 0 && DARK < 0.7;
  lndSmokeTick(WTB.smoke);
  WTB.smoke.L.forEach(m => (m.material.opacity *= 0.62));
  // the sea in its mouth: it breaks there as long as the water stands high
  const rough = smooth(WTC.OPEN + 0.1, WTC.OPEN - 0.5, WTD.v);
  WTB.surf.visible = WTC.near && rough > 0.02;
  if (WTB.surf.visible) {
    WTB.surf.children.forEach((m, i) => {
      const f = (time * 0.34 + i * 0.31) % 1;
      m.scale.setScalar(0.6 + 0.9 * f);
      m.material.opacity = 0.9 * rough * smooth(0, 0.15, f) * (1 - f * f);
      m.position.y = seaY(S.x + m.position.x, S.z + m.position.z) + 0.12 - V;
    });
    if (dA < 240 && (WTC.surfT = (WTC.surfT || 0) - dt) < 0) {
      WTC.surfT = 0.5 + 0.6 * Math.random();
      splash(S.x + A.x + (Math.random() - 0.5) * 9, S.z + A.z - 2 - 4 * Math.random(), (1.2 + 2.2 * Math.random()) * rough);
    }
  }
  // too low for her mast: the stone holds her, and the next wave sets her back
  if (!open && LND.st === 'sail' && Math.abs(la) < 11 && s < 5.5 && s > -7 && WTC.in < 0.75) {
    const p = 5.5 - s;
    B.x += A.nx * p * Math.min(1, dt * 5);
    B.z += A.nz * p * Math.min(1, dt * 5);
    if (B.speed > 1.4 && B.hitCd < 0) bump(), splash(B.x - A.nx * 3, B.z - A.nz * 3, 1.2);
    B.speed = Math.min(B.speed, 1.2);
  }
  // birds out of the dark, when he comes along the cliff and it stands open
  WTC.birdT = (WTC.birdT || 0) - dt;
  if (open && dA < 95 && dA > 30 && Z < A.z - 12 && WTC.birdT < 0 && DARK < 0.6 && !wrcBusy()) {
    WTC.birdT = 100;
    wtcFly(WTB.doves, S.x + A.x + 1, 4.5, S.z + A.z + 6, (X - A.x) * 0.4, -30, 3);
    birdCry();
  }
  wtcFlyTick(WTB.doves, dt);
  // (drops off the rock: play/inside.js has the sound)
  if (WTC.in > 0.7 && (WTC.drip = (WTC.drip || 2) - dt) < 0) (WTC.drip = 1.4 + 3 * Math.random()), insideDrip(0.5 + 0.5 * Math.random());
}
const step01 = v => (v > 0.4 ? 1 : 0);
const birdCry = () => { if (typeof sxGull === 'function' && SX.C) try { sxGull(0.03, 0); } catch (e) {} };
SEA_TICKS.push(wtcTick);
