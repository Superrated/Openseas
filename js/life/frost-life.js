// =====================================================================
//  WHAT MOVES IN THE FROZEN REACH (the flames of its towers, its stove and its kettle: life/ember-life.js)
//    the giant    of Jotun's Brow breathes out: a long slow cloud over the beach, every eleven seconds. It has always done so
//    the ravens   go round their rock in a loose ring, all of them one drawing command
//  And small lives (visitors like those in little-things.js: they ask nothing, give nothing and are never on the chart)
//    the fisher   sits by his hole in front of his hut, on ice that broke off some time ago. Nobody has told him
//    the penguin  with a suitcase, on a floe, studying a map. He turns it round. That is not better
//    the bear     on a piece of ice that was bigger this morning. He looks at you as if you had something to do with it
// =====================================================================
const FRL = { rv: null, n: 13, br: null, t: 0 };
{
  // a raven on the wing: body, tail and two wings that a stretch up and down makes beat
  const P = [],
    t = (...q) => q.forEach(p => P.push(...p));
  t([0, 0, -1.1], [0.22, 0, -0.2], [-0.22, 0, -0.2], [0.22, 0, -0.2], [0, 0, 0.7], [-0.22, 0, -0.2], [0, 0, 0.5], [0.35, 0, 1.25], [-0.35, 0, 1.25]);
  for (const s of [-1, 1]) t([s * 0.15, 0, -0.45], [s * 1.2, 0.5, -0.5], [s * 0.15, 0, 0.4], [s * 1.2, 0.5, -0.5], [s * 1.1, 0.44, 0.35], [s * 0.15, 0, 0.4], [s * 1.2, 0.5, -0.5], [s * 2.3, 0.62, 0.15], [s * 1.1, 0.44, 0.35]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const m = new THREE.MeshBasicMaterial({ color: 0x23252e, side: THREE.DoubleSide });
  m.userData.noPoly = true;
  FRL.rv = new THREE.InstancedMesh(g, m, FRL.n);
  FRL.rv.userData.noPoly = true;
  FRL.rv.frustumCulled = false;
  FRL.rv.visible = false;
  scene.add(FRL.rv);
}
const _frM = new THREE.Matrix4(), _frV = new THREE.Vector3(), _frQ = new THREE.Quaternion(), _frE = new THREE.Euler(0, 0, 0, 'YXZ'), _frS = new THREE.Vector3();
SEA_TICKS.push(dt => {
  const w = FLT.k,
    R = FRL.R || (FRL.R = ISL.find(q => q.o.name === 'Ravnsey')),
    J = FRL.J || (FRL.J = ISL.find(q => q.o.name === "Jotun's Brow")),
    dr = R ? Math.hypot(R.o.x - camera.position.x, R.o.z - camera.position.z) : 1e9,
    on = w > 0.05 && dr < 620 && DARK < 0.75;
  FRL.rv.visible = on;
  if (on) {
    for (let i = 0; i < FRL.n; i++) {
      const v = (0.16 + 0.05 * ((i * 0.37) % 1)) * (i % 3 ? 1 : -1),
        a = time * v + i * 1.9,
        r = 24 + 26 * ((i * 0.61) % 1) + 4 * Math.sin(time * 0.31 + i),
        gl = smooth(-0.2, 0.4, Math.sin(time * 0.5 + i * 2.1)), // (now and then it only glides)
        s = 1.5;
      _frE.set(0, -a + (v > 0 ? Math.PI : 0), (v > 0 ? 1 : -1) * 0.3);
      _frM.compose(_frV.set(R.o.x + Math.cos(a) * r, 34 + 20 * ((i * 0.43) % 1) + 2.5 * Math.sin(time * 0.7 + i), R.o.z + Math.sin(a) * r), _frQ.setFromEuler(_frE), _frS.set(s, s * lerp(0.7, 1.7 * Math.sin(time * 7.5 + i * 1.7), gl), s));
      FRL.rv.setMatrixAt(i, _frM);
    }
    FRL.rv.instanceMatrix.needsUpdate = true;
  }
  // the giant breathes
  const F = J && J.lab && J.lab.fount,
    dj = F ? Math.hypot(J.o.x - camera.position.x, J.o.z - camera.position.z) : 1e9,
    onb = !!F && w > 0.05 && dj < 520;
  if (onb && !FRL.br)
    FRL.br = [...Array(6)].map(() => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT_TEX, transparent: true, opacity: 0, depthWrite: false }));
      m.renderOrder = 7.5;
      scene.add(m);
      return m;
    });
  if (FRL.br) {
    const T = (time % 11) / 11,
      c = F ? Math.cos(F[3]) : 0,
      s = F ? Math.sin(F[3]) : 0;
    FRL.br.forEach((m, i) => {
      const q = i % 3,
        sd = i < 3 ? 1 : -1,
        p = clamp((T - q * 0.07) / 0.62, 0, 1),
        o = onb ? 0.55 * smooth(0, 0.12, p) * Math.pow(1 - p, 1.3) * smooth(520, 380, dj) : 0;
      m.visible = o > 0.005;
      if (!m.visible) return;
      const out = 2 + 17 * Math.pow(p, 0.6),
        ac = sd * (F[4] * 0.55 + 7 * p);
      m.position.set(J.o.x + F[0] + c * out - s * ac, F[1] + 0.8 + 5.5 * p, J.o.z + F[2] + s * out + c * ac);
      m.scale.set(6 + 15 * p, 4 + 8 * p, 1);
      m.material.color.copy(scene.fog.color).lerp(_emC.set(0xffffff), 0.45);
      m.material.opacity = o;
    });
    if (onb && Math.hypot(J.o.x - B.x, J.o.z - B.z) < J.o.r + 70 && T < 0.05) lilSay('brow');
  }
});

// ---------- the small lives ----------
// the ice they are on: a plate with a thick blue edge. r: how big, long: longer than it is wide
const frostPlate = (seed, r, long) => prop(seed, (K, C) => {
  const n = 9, R = (q, y) => [...Array(n)].map((_, i) => { const a = (i / n) * TAU, k = 0.86 + 0.26 * SUNKY.hsh(i, seed); return [Math.cos(a) * r * q * k, y + 0.04 * Math.sin(i * 2.3), Math.sin(a) * r * q * k * (long || 1)]; });
  K.skin([R(0.84, -0.9), R(1.04, -0.05), R(1.0, 0.2), R(0.95, 0.4), R(0.5, 0.46), R(0.05, 0.47)], (i, k) => (i < 1 ? C.iceDD : i === 1 ? C.iceD : i === 2 ? '#dcebf0' : (i + k) % 3 ? '#f3f1ea' : '#e6edf0'));
});
Object.assign(LILM, {
  fisher() {
    const nw = bakedRig([['fisherice'], ['fisherman', 'man', [-0.9, 0.98, 0.0]], ['fishrod', 'rod', [-0.9, 1.5, -0.5]]]);
    if (nw) return Object.assign(nw, { puff: emberPuff(nw, 2.2, 4.3, 2.0, 3) });
    const g = new THREE.Group(),
      b = prop(391, (K, C) => {
        // the hut: planks, a red door, a pipe with a cap, snow on the roof
        const X = 1.5, Z = 1.6;
        K.block(2.4, 2.1, 2.2, X, 1.4, Z, C.woodM, 0, 0.05);
        for (let k = 0; k < 5; k++) K.block(0.05, 2.0, 0.06, X - 1.0 + k * 0.5, 1.4, Z - 1.12, C.dark, 0, 0.01);
        for (const s of [-1, 1]) { K.quad([X + s * 1.5, 2.3, Z - 1.4], [X + s * 1.5, 2.3, Z + 1.4], [X, 3.5, Z + 1.4], [X, 3.5, Z - 1.4], '#f3f1ea'); K.quad([X + s * 1.5, 2.05, Z - 1.4], [X + s * 1.5, 2.3, Z - 1.4], [X, 3.5, Z - 1.4], [X, 3.2, Z - 1.4], '#dfe8ec'); K.quad([X + s * 1.5, 2.05, Z - 1.4], [X + s * 1.5, 2.05, Z + 1.4], [X + s * 1.5, 2.3, Z + 1.4], [X + s * 1.5, 2.3, Z - 1.4], '#dfe8ec'); }
        for (const z of [Z - 1.12, Z + 1.12]) K.tri([X - 1.2, 2.4, z], [X + 1.2, 2.4, z], [X, 3.3, z], C.wood);
        K.block(0.75, 1.45, 0.08, X - 0.35, 1.1, Z - 1.14, C.red, 0, 0.02);
        K.block(0.5, 0.5, 0.08, X + 0.6, 1.7, Z - 1.14, '#ffd890', 0, 0.01);
        K.beam([[X + 0.7, 2.5, Z + 0.4], [X + 0.7, 4.1, Z + 0.4]], [0.13, 0.13], 6, C.iron, [1, 0, 0]);
        K.turned([[4.1, 0.24], [4.25, 0.2], [4.4, 0.02]], 6, X + 0.7, 0, Z + 0.4, C.iron);
        // the hole, a crate, a bucket with two tails, a flag to find it back by
        K.turned([[0.47, 0.62], [0.485, 0.02]], 9, -0.9, 0, -1.6, '#1f3f58');
        K.turned([[0.4, 0.8], [0.52, 0.74], [0.5, 0.6]], 9, -0.9, 0, -1.6, '#dcebf0');
        K.block(0.75, 0.5, 0.6, -0.9, 0.7, 0.05, C.woodL, 0.1, 0.03);
        K.turned([[0.42, 0.26], [0.9, 0.33]], 7, -1.8, 0, -0.5, C.wood);
        for (const s of [-1, 1]) K.beam([[-1.8 + s * 0.1, 0.8, -0.5], [-1.8 + s * 0.2, 1.25, -0.5]], [0.08, 0.04], 4, '#8fa6b4', [1, 0, 0]);
        K.beam([[-2.4, 0.3, 1.4], [-2.35, 3.0, 1.4]], [0.05, 0.04], 4, C.dark, [1, 0, 0]);
        K.tri([-2.35, 3.0, 1.4], [-2.35, 2.4, 1.4], [-1.5, 2.65, 1.5], C.red);
        K.tri([-2.35, 3.0, 1.41], [-1.5, 2.65, 1.51], [-2.35, 2.4, 1.41], C.red);
      }),
      ice = frostPlate(392, 3.7),
      man = prop(393, K => pSailor(K, 0, 0, 0, { coat: '#8f5a36', hat: 'hood', beard: '#d8d2c4', trousers: '#3a3f4c', arm: s => (s > 0 ? [0.12, 0.36, -0.5] : [-0.1, 0.4, -0.46]) })),
      rod = prop(394, K => { K.beam([[0, 0, 0], [0, 0.5, -0.7], [0, 0.72, -1.35]], [0.035, 0.015], 4, PROP_C.woodL, [1, 0, 0]); K.beam([[0, 0.72, -1.35], [0, -0.75, -1.38]], [0.008, 0.008], 3, '#e8e2d2', [1, 0, 0]); });
    man.position.set(-0.9, 1.24, 0.0);
    man.scale.setScalar(1.15);
    rod.position.set(-0.9, 1.62, -0.55);
    g.add(ice, b, man, rod);
    Object.assign(g, { man, rod, puff: emberPuff(g, 2.2, 4.4, 2.0, 3) });
    return g;
  },
  penguin() {
    const nw = bakedRig([['penguinice'], ['penguin', 'p', [0, 0.46, 0]], ['penguinhead', 'head', [0, 1.3, 0], 'p'], ['map', 'map', [0, 0.85, -0.62], 'p'], ['pflip', 'f0', [-0.36, 0.95, 0], 'p'], ['pflip', 'f1', [0.36, 0.95, 0], 'p']]);
    if (nw) {
      nw.map.rotation.x = -0.35;
      nw.f0.rotation.set(1.1, 0, -0.18);
      nw.f1.rotation.set(1.1, 0, 0.18);
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(395, (K, C) => {
        const n = 9, R = (y, r, z) => [...Array(n)].map((_, i) => { const a = (i / n) * TAU; return [Math.sin(a) * r, y, (z || 0) - Math.cos(a) * r * 0.92]; });
        K.skin([R(0.02, 0.2), R(0.12, 0.36, 0.02), R(0.5, 0.42, 0.02), R(0.95, 0.34), R(1.16, 0.22), R(1.22, 0.1)], (i, k) => (k < 2 || k > n - 3 ? '#f6f1e6' : k % 2 ? '#2c2f3a' : '#353946'));
        for (const s of [-1, 1]) K.quad([s * 0.06, 0.03, -0.2], [s * 0.3, 0.03, -0.2], [s * 0.34, 0.0, -0.52], [s * 0.05, 0.0, -0.5], '#e08a3a');
        // a scarf somebody knitted for the journey
        K.turned([[1.02, 0.31], [1.1, 0.33], [1.2, 0.25]], 8, 0, 0, 0, C.red);
        K.block(0.16, 0.5, 0.07, 0.17, 0.85, -0.36, C.red, 0, 0.02);
        // the suitcase, with labels
        K.block(0.95, 0.68, 0.34, 0.95, 0.36, 0.05, '#a5673a', 0.25, 0.04);
        K.beam([[0.76, 0.7, 0.1], [0.8, 0.84, 0.09], [1.06, 0.84, 0.02], [1.1, 0.7, 0.01]], [0.03, 0.03], 4, C.dark, [0, 0, 1]);
        for (const [x, y, c] of [[0.78, 0.45, C.cream], [1.1, 0.3, C.teal], [1.05, 0.52, C.gold]]) K.block(0.2, 0.15, 0.02, x, y, -0.15 + (x - 0.95) * -0.25, c, 0.25, 0.005);
        K.turned([[0.0, 0.3], [0.12, 0.26], [0.2, 0.1]], 6, -1.1, 0, 0.5, '#eef0ec');
      }),
      h = prop(396, K => {
        lilBody(K, [[-0.22, 0, 0.1, 0.1], [-0.12, 0.04, 0.2, 0.19], [0.08, 0.05, 0.21, 0.21], [0.2, 0.01, 0.1, 0.12]], 8, '#2c2f3a', { at: -0.1, c: '#f6f1e6' });
        K.beam([[0, 0, -0.2], [0, -0.03, -0.42]], u => 0.06 * (1 - 0.85 * u), 5, '#e08a3a', [0, 1, 0]);
        lilEye(K, 0.17, 0.08, -0.13, 0.035);
      }),
      map = prop(397, K => {
        for (const s of [-1, 1]) for (const e of [0, 0.012]) K.quad([0, -0.3, e], [s * 0.42, -0.3, 0.07 + e], [s * 0.42, 0.3, 0.07 + e], [0, 0.3, e], s > 0 ? '#f1e6c6' : '#e6d9b6');
        for (const [x, y, w] of [[-0.24, 0.12, 0.1], [0.15, 0.16, 0.12], [0.26, -0.12, 0.08], [-0.12, -0.1, 0.09]]) K.quad([x - w, y - w * 0.6, 0.075], [x + w, y - w * 0.5, 0.085], [x + w * 0.7, y + w * 0.6, 0.085], [x - w * 0.8, y + w * 0.5, 0.075], '#8fae8a');
        K.tri([0.28, 0.2, 0.09], [0.36, 0.2, 0.09], [0.32, 0.29, 0.09], '#b23c2b');
      }),
      fl = [-1, 1].map(s => { const m = prop(398, K => K.skin([[0, 0.05], [0.25, 0.1], [0.55, 0.04]].map(q => [[-0.03, -q[0], -q[1]], [0.03, -q[0], -q[1]], [0.03, -q[0], q[1]], [-0.03, -q[0], q[1]]]), '#2c2f3a', true)); m.position.set(s * 0.36, 0.95, 0); m.rotation.set(-1.1, 0, s * 0.25); return m; }),
      ice = frostPlate(399, 2.0),
      p = new THREE.Group();
    h.position.set(0, 1.34, 0);
    map.position.set(0, 0.85, -0.62);
    map.rotation.x = -0.35;
    p.add(b, h, map, ...fl);
    p.position.y = 0.46;
    g.add(ice, p);
    Object.assign(g, { p, head: h, map, fl });
    return g;
  },
  bear() {
    const nw = bakedRig([['bearice'], ['bear', 'p', [0, 0.4, 0]], ['bearhead', 'head', [0, 0.86, -0.85], 'p']]);
    if (nw) {
      nw.p.scale.setScalar(1.15);
      return nw;
    }
    const g = new THREE.Group(),
      W1 = '#efe6d2', W2 = '#e2d6bd', W3 = '#f6efde',
      b = prop(401, K => {
        lilBody(K, [[-0.95, 0.5, 0.36, 0.34], [-0.55, 0.56, 0.58, 0.5], [0.1, 0.6, 0.64, 0.58], [0.75, 0.62, 0.7, 0.62], [1.15, 0.5, 0.5, 0.48], [1.35, 0.42, 0.14, 0.16]], 9, (i, k) => [W1, W2, W3][(i * 2 + k) % 3], W2);
        for (const s of [-1, 1]) {
          K.beam([[s * 0.42, 0.42, -0.6], [s * 0.56, 0.2, -1.05], [s * 0.5, 0.12, -1.55]], [0.24, 0.2, 0.17], 6, W1, [0, 1, 0]);
          for (let k = 0; k < 3; k++) K.block(0.05, 0.05, 0.1, s * 0.5 + (k - 1) * 0.1, 0.12, -1.74, '#3a3638', 0, 0.01);
          K.beam([[s * 0.6, 0.34, 0.9], [s * 0.86, 0.16, 0.65], [s * 0.84, 0.12, 0.3]], [0.3, 0.22, 0.17], 6, W2, [0, 1, 0]);
        }
      }),
      h = prop(402, K => {
        lilBody(K, [[-0.78, -0.12, 0.1, 0.09], [-0.7, -0.1, 0.16, 0.13], [-0.45, -0.04, 0.2, 0.17], [-0.25, 0.04, 0.33, 0.3], [0.05, 0.05, 0.38, 0.34], [0.35, -0.02, 0.34, 0.33]], 9, (i, k) => [W3, W1][(i + k) % 2], W2);
        K.block(0.17, 0.12, 0.1, 0, -0.06, -0.8, '#2a2628', 0, 0.03);
        lilEye(K, 0.24, 0.12, -0.34, 0.035);
        for (const s of [-1, 1]) K.turned([[0.28, 0.1], [0.38, 0.11], [0.44, 0.05]], 6, s * 0.27, 0, 0.02, W2);
      }),
      ice = frostPlate(403, 1.75, 1.2),
      p = new THREE.Group();
    h.position.set(0, 0.86, -0.85);
    p.add(b, h);
    p.position.y = 0.4;
    p.scale.setScalar(1.15);
    g.add(ice, p);
    Object.assign(g, { p, head: h });
    return g;
  }
});
const frostCalm = () => seaIs('frost') && (WX.stS || 0) < 0.25 && !(SPEC.ice > 0.1);
Object.assign(LILV, {
  fisher: {
    own: 1,
    can: frostCalm,
    go: emberIn('fisher', LILM.fisher),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.3, 1.3);
      V.h += dt * 0.03;
      m.rotation.set(0.025 * Math.sin(time * 0.9), V.h, 0.03 * Math.sin(time * 0.7));
      // a bite, now and then; and when you come by he looks up, looks at his hut, and goes on
      const t = V.t % 6.5,
        bt = t > 5.4 ? Math.sin((t - 5.4) * 22) * smooth(6.5, 5.6, t) : 0;
      if (d < 28) V.lk = (V.lk || 0) + dt;
      const L = V.lk || 0,
        a = clamp(wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - V.h), -1.3, 1.3),
        on = smooth(0.3, 0.8, L) * smooth(3.4, 2.9, L),
        hut = smooth(3.0, 3.6, L) * smooth(5.4, 4.9, L);
      m.man.rotation.set(0.12 * (1 - on), a * on + -1.4 * hut, 0);
      m.rod.rotation.set(0.1 * Math.sin(time * 0.8) - 0.22 * bt, 0, 0);
      emberPuffs(m.puff, 1);
      lilShow(m, true);
      if (L > 3.6 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('fisher');
      }
      return d < 125 && V.t < 130;
    }
  },
  penguin: {
    own: 1,
    can: frostCalm,
    go: emberIn('penguin', LILM.penguin),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.35, 1.55);
      m.rotation.set(0.05 * Math.sin(time * 1.2), V.h, 0.05 * Math.sin(time * 1.0));
      // the map: every so often he turns it upside down. Then he looks at you, and at the map again
      V.a = (V.a || 0) + dt;
      const t = V.a % 7,
        k = Math.floor(V.a / 7);
      m.map.rotation.z = Math.PI * (k + smooth(3.6, 4.5, t));
      if (d < 30) V.lk = (V.lk || 0) + dt;
      const L = V.lk || 0,
        a = clamp(wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - V.h), -1.4, 1.4),
        on = smooth(0.4, 0.9, L) * smooth(4.2, 3.7, L);
      m.head.rotation.set(-0.4 * (1 - on), a * on + 0.3 * Math.sin(time * 0.9) * (1 - on), 0.25 * Math.sin(t * 1.3) * smooth(4.5, 5, t));
      m.p.rotation.z = 0.05 * Math.sin(time * 2.2);
      m.map.position.y = 0.85 - 0.22 * on;
      lilShow(m, true);
      if (on > 0.9 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('penguin');
      }
      return d < 120 && V.t < 120;
    }
  },
  bear: {
    own: 1,
    can: frostCalm,
    go: emberIn('bear', LILM.bear),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.3, 1.6);
      m.rotation.set(0.045 * Math.sin(time * 1.0) + 0.05, V.h, 0.05 * Math.sin(time * 0.8));
      const a = clamp(wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - V.h), -1.2, 1.2),
        up = d < 40 ? 1 : 0;
      V.e = (V.e || 0) + (up - (V.e || 0)) * Math.min(1, dt * 1.4);
      // (a sigh, now and then: all of him goes up and down)
      m.p.scale.y = 1.15 * (1 + 0.025 * Math.sin(time * 1.3));
      m.head.rotation.set(-0.34 * (1 - V.e) + 0.06 * Math.sin(time * 0.6), a * V.e, 0);
      m.head.position.y = 0.6 + 0.3 * V.e;
      lilShow(m, true);
      if (d < 24 && V.e > 0.8 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 4);
        lilSay('bear');
      }
      return d < 120 && V.t < 120;
    }
  }
});
