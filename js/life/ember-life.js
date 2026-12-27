// =====================================================================
//  WHAT MOVES IN THE EMBER SEA
//    fire        every flame, on the islands (K.anim.fire in islands/ember-isles.js) and on the bowls at sea, is one drawing command
//    the smoke   of the two mountains, seen from a long way off (Kaminos and Kalderos: EML.pl)
//    the hammer  the great hammer of Kaminos goes up slowly, thinks about it, and comes down. You hear it a second later when you are far off
//    Kalderos    coughs, now and then, and throws a handful of sparks
//  And small lives (visitors like those in little-things.js: they ask nothing, give nothing and are never on the chart)
//    the tub     somebody having a bath, a long way from any bathroom. The water is warm here, and nobody rings the bell. He has a paper
//    the smith   on a raft with an anvil, at work on something. He holds it up to the light. It is a fish-hook. He is not satisfied
//    the lizard  asleep on a stone that floats. It opens one eye; when you come too near it slides off, and the sea hisses
// =====================================================================
const EML = { fl: null, n: 40, F: [], sp: null, S: [], ham: null, hp: 0, hit: 0, cough: 6, near: null, t: 0 };
{
  // a flame: two crooked cones, one in the other. A unit wide, two and a half high
  const P = [],
    Q = [],
    cone = (r, h, n, c0, c1, tw, y0) => {
      const R = [[r * 0.75, 0], [r, h * 0.22], [r * 0.62, h * 0.55], [r * 0.22, h * 0.82]],
        a = new THREE.Color(c0),
        b = new THREE.Color(c1),
        pt = (k, i) => { const t = (i / n) * TAU + k * tw, q = R[k]; return [Math.cos(t) * q[0] + 0.12 * k * r * Math.sin(k * 2), q[1] + y0, Math.sin(t) * q[0]]; },
        put = (p, k) => { P.push(...p); const c = a.clone().lerp(b, k); Q.push(c.r, c.g, c.b); };
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < 3; k++) { const A = pt(k, i), B2 = pt(k, i + 1), D = pt(k + 1, i), E = pt(k + 1, i + 1); put(A, k / 3); put(D, (k + 1) / 3); put(B2, k / 3); put(B2, k / 3); put(D, (k + 1) / 3); put(E, (k + 1) / 3); }
        put(pt(3, i), 1);
        put([0.1 * r, h + y0, 0], 1);
        put(pt(3, i + 1), 1);
      }
    };
  cone(0.92, 2.6, 6, '#ff9a32', '#d93c12', 0.45, 0);
  cone(0.96, 1.25, 6, '#ffe39a', '#ffb545', -0.5, -0.05); // (the hot foot, a little wider than the red round it)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(Q, 3));
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.userData.noPoly = true;
  EML.fl = new THREE.InstancedMesh(g, m, EML.n);
  EML.fl.userData.noPoly = true;
  EML.fl.frustumCulled = false;
  EML.fl.visible = false;
  scene.add(EML.fl);
  // sparks
  const N = 56,
    sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3).fill(-999), 3));
  sg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  EML.sp = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.55, map: SOFT_TEX, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  EML.sp.frustumCulled = false;
  EML.sp.visible = false;
  EML.sp.userData.noPoly = true;
  scene.add(EML.sp);
  EML.S = [...Array(N)].map(() => ({ t: 9, l: 1, p: [0, -999, 0], v: [0, 0, 0] }));
}
// n sparks from a place; up: how hard they are thrown up, out: how hard to all sides
function emberSparks(x, y, z, n, up, out, size) {
  EML.sp.material.size = size || 0.55;
  for (const s of EML.S) {
    if (n <= 0) break;
    if (s.t < s.l) continue;
    const a = Math.random() * TAU,
      o = out * (0.3 + 0.7 * Math.random());
    s.t = 0;
    s.l = 0.7 + 0.9 * Math.random() + up * 0.05;
    s.p = [x, y, z];
    s.v = [Math.cos(a) * o, up * (0.5 + 0.6 * Math.random()), Math.sin(a) * o];
    n--;
  }
}
// iron on iron. v: how loud, big: the great one
function emberClang(v, big, pan) {
  if (!AU.C || !SX.out || v < 0.004) return;
  const C = AU.C,
    t = C.currentTime + 0.01,
    g = C.createGain(),
    p = C.createStereoPanner ? C.createStereoPanner() : null,
    f0 = big ? 147 : 720;
  g.gain.value = v;
  [[1, 1, 1], [2.32, 0.5, 0.7], [3.87, 0.34, 0.45], [5.9, 0.2, 0.25]].forEach(([k, a, l]) => {
    const o = C.createOscillator(),
      q = C.createGain(),
      T = (big ? 2.6 : 0.7) * l;
    o.type = k === 1 ? 'triangle' : 'sine';
    o.frequency.value = f0 * k * (1 + 0.004 * Math.random());
    q.gain.setValueAtTime(0.0001, t);
    q.gain.linearRampToValueAtTime(a, t + 0.004);
    q.gain.exponentialRampToValueAtTime(0.0002, t + T);
    o.connect(q);
    q.connect(g);
    o.start(t);
    o.stop(t + T + 0.05);
  });
  if (p) {
    p.pan.value = clamp(pan || 0, -1, 1);
    g.connect(p);
    p.connect(SX.out);
  } else g.connect(SX.out);
}
const emberPan = (x, z) => clamp(Math.sin(Math.atan2(x - camera.position.x, z - camera.position.z) - Math.atan2(B.x - camera.position.x, B.z - camera.position.z)) * -0.8, -0.8, 0.8);
const emberHammer = () => {
  const m = bakedMesh('great hammer') || prop(351, (K, C) => {
    // a tree for a handle, bound with bronze; a head of iron, scarred; a rope to pull it up by
    K.beam([[0, 0, 3.4], [0, 0, -2], [0, 0, -9.6]], [0.62, 0.5], 7, C.woodM, [0, 1, 0]);
    for (const z of [-7.2, -4, -0.9, 0.9]) K.beam([[0, 0, z - 0.3], [0, 0, z + 0.3]], [0.78, 0.78], 7, '#b0763a', [0, 1, 0]);
    K.block(3.1, 5.0, 2.9, 0, -1.4, -9.5, '#5b5662', 0, 0.35);
    K.block(3.4, 0.7, 3.2, 0, -3.5, -9.5, '#7b7684', 0, 0.2);
    K.block(3.3, 0.6, 3.1, 0, 0.4, -9.5, '#c48a48', 0, 0.15);
    K.block(1.7, 1.8, 1.8, 0, -0.4, 3.4, '#4a4650', 0, 0.3); // (what balances it)
  });
  m.rotation.order = 'YXZ';
  scene.add(m);
  return m;
};
const _emC = new THREE.Color(), _emU = new THREE.Matrix4(), _emV = new THREE.Vector3(), _emQ = new THREE.Quaternion(), _emE = new THREE.Euler(), _emS = new THREE.Vector3();
SEA_TICKS.push(dt => {
  const w0 = ELT.k,
    on = Math.max(w0, FLT.k) > 0.05; // (the fires of the Frozen Reach burn here as well: islands/frost-isles.js)
  if (!on) {
    if (EML.fl.visible) EML.fl.visible = false;
    if (EML.sp.visible) EML.sp.visible = false;
    if (EML.ham) EML.ham.visible = false;
    if (EML.pl) for (const q of EML.pl) for (const m of q.L) m.visible = false;
    return;
  }
  // which flames: those of the islands near by, and of the bowls round you; looked up twice a second
  EML.t -= dt;
  if (EML.t < 0) {
    EML.t = 0.5;
    const L = [];
    for (const e of ISL) {
      if (e.o.reg !== 'ember' && e.o.reg !== 'frost') continue;
      const d = Math.hypot(e.o.x - camera.position.x, e.o.z - camera.position.z),
        F = e.fire || (e.lab && e.lab.fire && (e.fire = e.lab.fire));
      if (F && d < 1100) for (const f of F) L.push([e.o.x + f[0], f[1], e.o.z + f[2], f[3], d - f[3] * 60]);
    }
    for (const it of AMB.cells.values()) if (it && it.fire) for (const f of it.fire) L.push([it.x + f[0], f[1], it.z + f[2], f[3], Math.hypot(it.x - camera.position.x, it.z - camera.position.z)]);
    EML.F = L.sort((a, b) => a[4] - b[4]).slice(0, EML.n);
  }
  const fl = EML.fl;
  fl.visible = EML.F.length > 0;
  fl.count = EML.F.length;
  EML.F.forEach((f, i) => {
    const p = i * 2.4 + f[0],
      h = 1 + 0.22 * Math.sin(time * 6.3 + p) + 0.13 * Math.sin(time * 11.7 + p * 1.7),
      b = 1 + 0.1 * Math.sin(time * 7.9 + p * 2.1);
    _emQ.setFromEuler(_emE.set(0.13 * Math.sin(time * 3.1 + p) + 0.16 * (WX.loc.wz || 0), Math.floor(time * 7 + p) * 1.3, 0.13 * Math.cos(time * 2.7 + p) - 0.16 * (WX.loc.wx || 0)));
    _emU.compose(_emV.set(f[0], f[1], f[2]), _emQ, _emS.set(f[3] * b, f[3] * h, f[3] * b));
    fl.setMatrixAt(i, _emU);
  });
  fl.instanceMatrix.needsUpdate = true;
  // the smoke of the mountains: you steer by it
  if (!EML.pl) {
    EML.pl = [['Kaminos', 80, 1, -29], ['Kalderos', 52, 0.6, 0]].map(([n, y, s, c]) => ({ e: ISL.find(q => q.o.name === n), y, s, cx: Math.cos(0.12) * c, cz: Math.sin(0.12) * c, L: [...Array(8)].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT_TEX, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = 7.5; scene.add(m); return m; }) }));
  }
  for (const q of EML.pl) {
    const dd = q.e ? Math.hypot(q.e.o.x - camera.position.x, q.e.o.z - camera.position.z) : 1e9,
      on2 = dd < 1500 && dd > q.e.o.r * 0.5,
      wx = WX.loc.wx || 0,
      wz = WX.loc.wz || 0;
    q.L.forEach((m, i) => {
      m.visible = on2;
      if (!on2) return;
      const p = (time * 0.028 + i / 8) % 1,
        z = q.s * (13 + 58 * Math.pow(p, 0.8));
      m.position.set(q.e.o.x + (q.cx || 0) + q.s * (wx * 95 * p * p + 5 * Math.sin(i * 2.4 + time * 0.1)), q.y + q.s * 92 * Math.pow(p, 0.72), q.e.o.z + (q.cz || 0) + q.s * wz * 95 * p * p);
      m.scale.set(z * 1.15, z, 1);
      // (dark above, lit from below by the fire)
      m.material.color.copy(KU.uTop.value).multiplyScalar(0.62).lerp(_emC.set(0xff7a3a), 0.5 * Math.exp(-p * 9) + 0.12);
      m.material.opacity = 0.62 * w0 * smooth(0, 0.1, p) * Math.pow(1 - p, 0.8) * smooth(1500, 1100, dd);
    });
  }
  // the great hammer
  const e = ELT.e,
    H = e && e.lab && e.lab.hammer,
    d = H ? Math.hypot(B.x - e.o.x - H[0], B.z - e.o.z - H[2]) : 1e9;
  if (H && d < 520) {
    if (!EML.ham) EML.ham = emberHammer();
    const m = EML.ham,
      p0 = EML.hp;
    EML.hp = (EML.hp + dt / 7.5) % 1;
    const t = EML.hp,
      up = t < 0.62 ? smooth(0.04, 0.62, t) : t < 0.8 ? 1 + 0.03 * Math.sin((t - 0.62) * 60) : t < 0.845 ? 1 - Math.pow((t - 0.8) / 0.045, 2) : 0.07 * Math.exp(-(t - 0.845) * 40) * Math.abs(Math.sin((t - 0.845) * 90));
    m.visible = true;
    m.position.set(e.o.x + H[0], H[1], e.o.z + H[2]);
    m.rotation.set(0.62 * up, -H[3], 0);
    if (p0 < 0.845 && t >= 0.845) {
      const c = Math.cos(H[3]),
        s = Math.sin(H[3]),
        x = e.o.x + H[0] + 9.5 * s,
        z = e.o.z + H[2] - 9.5 * c;
      emberSparks(x, H[4], z, 34, 9, 9, 0.8);
      EML.hit = 1;
      setTimeout(() => emberClang(0.2 * smooth(520, 40, d), true, emberPan(x, z)), Math.min(1400, d * 2.9));
      if (d < 130 && typeof lilSay === 'function') lilSay('hammer');
    }
  } else if (EML.ham) EML.ham.visible = false;
  EML.hit = Math.max(0, EML.hit - dt * 2.2);
  ELT.flare = EML.hit;
  // Kalderos coughs
  const k = EML.kal || (EML.kal = ISL.find(q => q.o.name === 'Kalderos')),
    f = k && k.lab && k.lab.fount;
  EML.cough -= dt;
  if (f && EML.cough < 0) {
    EML.cough = 7 + Math.random() * 9;
    const dd = Math.hypot(B.x - k.o.x, B.z - k.o.z);
    if (dd < 480) {
      emberSparks(k.o.x + f[0], f[1], k.o.z + f[2], 44, 24, 9, 1.7);
      if (typeof seachRumble === 'function') setTimeout(() => seachRumble(0.16 * smooth(480, 80, dd)), Math.min(1300, dd * 2.9));
      if (dd < 200) lilSay('kalderos');
    }
  }
  // sparks fly
  const P = EML.sp.geometry.attributes.position,
    Q = EML.sp.geometry.attributes.color;
  let any = false;
  EML.S.forEach((s, i) => {
    if (s.t >= s.l) {
      if (s.p[1] > -900) { s.p[1] = -999; P.setXYZ(i, 0, -999, 0); any = true; }
      return;
    }
    any = true;
    s.t += dt;
    s.v[1] -= 13 * dt;
    for (let q = 0; q < 3; q++) s.p[q] += s.v[q] * dt;
    const a = clamp(1 - s.t / s.l, 0, 1);
    P.setXYZ(i, s.p[0], s.p[1], s.p[2]);
    Q.setXYZ(i, 1.0 * a, (0.3 + 0.5 * a) * a, 0.25 * a * a);
  });
  EML.sp.visible = any;
  if (any) P.needsUpdate = Q.needsUpdate = true;
});

// ---------- the small lives ----------
const emberPuff = (g, x, y, z, n) => [...Array(n)].map((_, i) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xfff0e0, transparent: true, opacity: 0, depthWrite: false }));
  s.o = [x, y, z, i / n];
  g.add(s);
  return s;
});
const emberPuffs = (L, k) => L.forEach(s => {
  const p = (time * 0.33 + s.o[3]) % 1;
  s.position.set(s.o[0] + 0.5 * p, s.o[1] + 2.4 * p, s.o[2]);
  s.scale.setScalar(0.8 + 2.4 * p);
  s.material.opacity = 0.42 * k * smooth(0, 0.2, p) * (1 - p);
});
Object.assign(LILM, {
  tub() {
    const nw = bakedRig([['tub'], ['tubman', 'man', [0, 0.34, 0.72]], ['paper', 'pap', [0, 1.12, -0.02]]]);
    if (nw) return Object.assign(nw, { puff: emberPuff(nw, 0, 0.8, -0.2, 3) });
    const g = new THREE.Group(),
      b = prop(361, (K, C) => {
        const n = 12, r = (y, a, c) => [...Array(n)].map((_, i) => { const t = (i / n) * TAU; return [Math.sin(t) * a, y + 0.16 * Math.max(0, Math.cos(t)) * (y > 0.5 ? 1 : 0), Math.cos(t) * c]; });
        K.skin([r(-0.5, 0.72, 1.15), r(0.1, 0.86, 1.36), r(0.78, 0.95, 1.5), r(0.84, 0.84, 1.38), r(0.5, 0.8, 1.32)], (i, k) => (i === 2 ? C.woodL : k % 2 ? C.woodM : C.wood), true);
        for (const y of [0.0, 0.55]) K.skin([r(y, 0.9 + 0.09 * y, 1.41 + 0.12 * y), r(y + 0.12, 0.91 + 0.1 * y, 1.43 + 0.12 * y)], '#b0763a', true);
        K.skin([r(0.52, 0.8, 1.32), r(0.55, 0.05, 0.1)], (i, k) => (k % 3 ? '#bfe6e0' : '#f4faf4'), true);
        // foam, knees, a duck of wood, a towel over the side
        for (const [x, z, s] of [[-0.3, 0.1, 0.24], [0.36, -0.1, 0.2], [0.1, 0.42, 0.22], [-0.45, 0.6, 0.17]]) K.turned([[0.5, s], [0.5 + s * 0.6, s * 0.9], [0.5 + s, s * 0.2]], 6, x, 0, z, '#fbfaf3');
        for (const s of [-1, 1]) K.turned([[0.45, 0.15], [0.72, 0.15], [0.84, 0.06]], 6, s * 0.2, 0, -0.55, C.skin);
        K.turned([[0.52, 0.12], [0.64, 0.14], [0.7, 0.05]], 6, -0.35, 0, -0.95, C.ochre);
        K.turned([[0.68, 0.07], [0.78, 0.08], [0.83, 0.02]], 5, -0.35, 0, -1.05, C.ochre);
        K.block(0.08, 0.62, 0.6, 0.97, 0.5, 0.2, C.red, 0, 0.02);
      }),
      man = prop(362, K => {
        lilBody(K, [[-0.26, 0.2, 0.3, 0.3], [0, 0.2, 0.36, 0.36], [0.24, 0.2, 0.24, 0.3]], 8, PROP_C.skin, PROP_C.skin);
        placed(K, { y: 0.86, s: 1.25 }, () => {
          lilBody(K, [[-0.22, -0.02, 0.08, 0.09], [-0.14, 0, 0.19, 0.2], [0.08, 0.02, 0.21, 0.22], [0.2, 0, 0.1, 0.12]], 8, '#e0b08c', '#e0b08c');
          K.beam([[0, -0.02, -0.2], [0, -0.05, -0.31]], [0.06, 0.04], 5, '#d08a6c', [0, 1, 0]);
          for (const s of [-1, 1]) K.beam([[0, -0.1, -0.22], [s * 0.15, -0.12, -0.2], [s * 0.26, -0.04, -0.13]], [0.05, 0.035, 0.012], 4, '#3a2e2c', [0, 1, 0]);
          lilEye(K, 0.09, 0.05, -0.2, 0.028);
          // a towel round his head
          K.turned([[0.1, 0.235], [0.2, 0.26], [0.32, 0.2], [0.42, 0.06]], 8, 0, 0, 0.02, (i, k) => ((i + k) % 2 ? '#f4efe4' : '#dfe6ea'));
        });
      }),
      pap = prop(363, K => {
        for (const s of [-1, 1]) {
          K.quad([0, -0.32, 0], [s * 0.46, -0.32, 0.09], [s * 0.46, 0.34, 0.09], [0, 0.34, 0], s > 0 ? '#f1e6c6' : '#e6d9b6');
          for (let q = 0; q < 4; q++) K.quad([s * 0.07, 0.2 - q * 0.12, -0.012], [s * 0.4, 0.2 - q * 0.12, 0.066], [s * 0.4, 0.155 - q * 0.12, 0.066], [s * 0.07, 0.155 - q * 0.12, -0.012], '#8a7f6c');
          K.turned([[-0.06, 0.07], [0.06, 0.07]], 5, s * 0.46, 0, 0.1, PROP_C.skin);
        }
      });
    man.position.set(0, 0.34, 0.72);
    pap.position.set(0, 1.12, -0.02);
    g.add(b, man, pap);
    Object.assign(g, { man, pap, puff: emberPuff(g, 0, 0.8, -0.2, 3) });
    return g;
  },
  smith() {
    const nw = bakedRig([['smithraft'], ['smith', 'man', [0, 0.86, 0.35]], ['hammerarm', 'arm', [0.36, 1.6, 0.28]], ['hook', 'hook']]);
    if (nw) {
      const l = gdGlow(0xff8a3a, 2.6);
      l.position.set(-1.2, 1.2, 0.5);
      nw.add(l);
      nw.arm.scale.setScalar(1.25);
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(364, (K, C) => {
        for (let q = 0; q < 6; q++) K.beam([[-1.6 + q * 0.64, 0, -2.0 + 0.2 * (q % 2)], [-1.6 + q * 0.64, 0, 2.0 - 0.25 * (q % 3)]], [0.34, 0.34], 6, q % 2 ? C.wood : C.woodM, [0, 1, 0]);
        for (const z of [-1.4, 1.3]) K.block(4.0, 0.14, 0.4, 0, 0.36, z, C.woodL, 0, 0.03);
        // the anvil on its block
        K.turned([[0.3, 0.42], [0.85, 0.38]], 8, 0, 0, -0.75, C.woodM);
        K.block(0.5, 0.2, 0.42, 0, 0.95, -0.75, C.iron, 0, 0.03);
        K.block(1.0, 0.26, 0.42, 0.04, 1.14, -0.75, '#6b6674', 0, 0.05);
        K.beam([[0.5, 1.18, -0.75], [0.95, 1.24, -0.75]], u => 0.13 * (1 - 0.85 * u), 5, '#6b6674', [0, 1, 0]);
        K.block(0.8, 0.5, 0.7, 0, 0.62, 0.45, C.woodM, 0.1, 0.05); // (a crate to sit on)
        // a fire in a drum, a bucket, a row of finished hooks on a line
        K.turned([[0.3, 0.42], [0.9, 0.46], [0.95, 0.5], [0.95, 0.38]], 8, -1.2, 0, 0.5, C.iron);
        K.turned([[0.9, 0.38], [1.02, 0.12]], 8, -1.2, 0, 0.5, '#ff8f2e');
        K.turned([[0.3, 0.22], [0.7, 0.28]], 7, 1.25, 0, -0.9, C.wood);
        for (const x of [-1.5, 1.5]) K.beam([[x, 0.3, 1.7], [x, 2.7, 1.75]], [0.07, 0.06], 5, C.dark, [1, 0, 0]);
        K.beam([[-1.5, 2.6, 1.75], [0, 2.42, 1.75], [1.5, 2.6, 1.75]], [0.025, 0.025], 3, C.dark, [0, 1, 0]);
        for (let q = 0; q < 7; q++) { const x = -1.2 + q * 0.4, y = 2.5 - 0.1 * Math.cos(x); K.beam([[x, y, 1.75], [x, y - 0.3, 1.75], [x + 0.09, y - 0.36, 1.75], [x + 0.12, y - 0.25, 1.75]], [0.022, 0.016], 4, '#8a8694', [0, 0, 1]); }
      }),
      man = prop(365, K => pSailor(K, 0, 0, 0, { coat: '#8a4a34', hat: 'none', beard: '#c9c2b6', trousers: '#3b3842', arm: s => (s > 0 ? [0.31, 0.52, 0.02] : [-0.34, 0.86, -0.42]) })),
      arm = prop(366, K => {
        K.beam([[0, 0, 0], [0.02, -0.06, -0.3], [0, 0, -0.55]], [0.1, 0.08], 6, '#c98a62', [0, 1, 0]);
        K.beam([[0, -0.25, -0.55], [0, 0.42, -0.55]], [0.035, 0.035], 5, PROP_C.woodL, [1, 0, 0]);
        K.block(0.2, 0.22, 0.42, 0, 0.42, -0.55, '#5b5662', 0, 0.04);
      }),
      hook = prop(367, K => K.beam([[0, 0.12, 0], [0, -0.06, 0], [0.05, -0.12, 0], [0.09, -0.04, 0]], [0.026, 0.02], 5, '#ff9a3c', [0, 0, 1])),
      f = gdGlow(0xff8a3a, 2.6);
    man.position.set(0, 0.86, 0.35);
    man.scale.setScalar(1.25);
    arm.position.set(0.36, 1.6, 0.28);
    arm.scale.setScalar(1.25);
    f.position.set(-1.2, 1.2, 0.5);
    g.add(b, man, arm, hook, f);
    Object.assign(g, { man, arm, hook });
    return g;
  },
  lizard() {
    const nw = bakedRig([['hotstone'], ['lizard', 'lz', [0, 0.5, 0]], ['lizeyes', 'eye', [0, 0.275, -0.78], 'lz']]);
    if (nw) {
      nw.lz.scale.setScalar(1.25);
      nw.lz.full = 1.25;
      return Object.assign(nw, { puff: emberPuff(nw, 0, 0.2, -1.6, 3) });
    }
    const g = new THREE.Group(),
      b = prop(368, K => {
        const n = 10, r = (R, y, w) => [...Array(n)].map((_, i) => { const a = (i / n) * TAU, k = 1 + 0.14 * Math.sin(i * 2.1 + 1); return [Math.cos(a) * R * k * 0.85, y + 0.07 * Math.sin(i * 1.7) * w, Math.sin(a) * R * k * 1.25]; });
        K.skin([r(1.2, -0.7, 0), r(1.75, 0.0, 1), r(1.6, 0.42, 1), r(1.1, 0.6, 0.6)], (i, k) => ['#c9c0b4', '#b4aba0', '#d6cec2'][(i * 2 + k) % 3]);
        for (const [x, z, s] of [[0.9, 1.1, 0.2], [-0.8, 0.5, 0.16], [0.6, -1.3, 0.18], [-0.5, -1.2, 0.13]]) K.turned([[0.5, s], [0.53, s * 0.5]], 6, x, 0, z, '#8d857b');
      }),
      z = prop(369, K => {
        const col = (i, k) => (k % 3 === 0 ? '#2c2630' : (i + k) % 2 ? '#e2622a' : '#f08a34');
        lilBody(K, [[-0.95, 0.14, 0.05, 0.05], [-0.82, 0.16, 0.2, 0.12], [-0.6, 0.18, 0.24, 0.16], [-0.42, 0.17, 0.17, 0.14], [-0.1, 0.2, 0.28, 0.19], [0.3, 0.19, 0.24, 0.17], [0.55, 0.16, 0.13, 0.12]], 8, col, '#f6c274');
        K.beam([[0, 0.16, 0.5], [0.2, 0.12, 0.95], [0.6, 0.1, 1.15], [0.95, 0.1, 0.95]], u => 0.12 * (1 - 0.85 * u), 6, (i, k) => ((i + k) % 2 ? '#e2622a' : '#2c2630'), [0, 1, 0]);
        for (const [s, zz, f] of [[-1, -0.25, -1], [1, -0.25, -1], [-1, 0.38, 1], [1, 0.38, 1]]) { K.beam([[s * 0.2, 0.18, zz], [s * 0.45, 0.2, zz + f * 0.08], [s * 0.52, 0.02, zz + f * 0.2]], [0.075, 0.05], 5, '#e2622a', [0, 1, 0]); }
      }),
      e = prop(370, K => lilEye(K, 0.15, 0.27, -0.8, 0.055, '#ffe28a')),
      lz = new THREE.Group();
    lz.add(z, e);
    lz.position.y = 0.5;
    lz.scale.setScalar(1.25);
    g.add(b, lz);
    Object.assign(g, { lz, eye: e, puff: emberPuff(g, 0, 0.2, -1.6, 3) });
    return g;
  }
});
const emberCalm = () => seaIs('ember') && (WX.stS || 0) < 0.25;
const emberDrift = (V, m, dt, v, s) => {
  if (!lilFree(V.x - Math.sin(V.h) * 10, V.z - Math.cos(V.h) * 10)) V.h += dt * 0.7;
  V.x -= Math.sin(V.h) * v * dt;
  V.z -= Math.cos(V.h) * v * dt;
  // (it gives way: you can't sail over it)
  const dx = B.x - V.x, dz = B.z - V.z, d = Math.hypot(dx, dz) || 1;
  if (d < 6.5) {
    V.x -= (dx / d) * (6.5 - d);
    V.z -= (dz / d) * (6.5 - d);
  }
  m.position.set(V.x, seaYq(V.x, V.z) + 0.05, V.z);
  m.scale.setScalar(s);
  return d;
};
const emberIn = (k, f) => V => {
  const s = Math.random() < 0.5 ? -1 : 1,
    p = lilSpot(58, s * 15);
  V.L = [lilMake(k, f)];
  V.x = p[0];
  V.z = p[1];
  V.h = B.h - s * 2.1;
  V.a = 0;
  return lilFree(...p);
};
Object.assign(LILV, {
  tub: {
    own: 1,
    can: emberCalm,
    go: emberIn('tub', LILM.tub),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.35, 1.5);
      m.rotation.set(0.05 * Math.sin(time * 1.1), V.h + 0.12 * Math.sin(time * 0.3), 0.06 * Math.sin(time * 0.9));
      // the paper comes down, he looks, he nods, the paper goes up again
      const look = d < 26 ? 1 : 0;
      V.lk = look ? (V.lk || 0) + dt : V.lk || 0;
      const dn = smooth(0.4, 1.1, V.lk) * smooth(6.6, 5.6, V.lk);
      m.pap.position.set(0, 1.12 - 0.34 * dn, -0.02 - 0.16 * dn);
      m.pap.rotation.set(-0.12 - 0.9 * dn, 0, 0.02 * Math.sin(time * 2));
      const a = clamp(wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - m.rotation.y), -1.2, 1.2);
      m.man.rotation.set(-0.22 * dn * Math.max(0, Math.sin((V.lk - 2.2) * 5)) * (V.lk > 2.2 && V.lk < 3.6 ? 1 : 0), a * dn, 0);
      emberPuffs(m.puff, 1);
      lilShow(m, true);
      if (dn > 0.8 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('tub');
      }
      return d < 120 && V.t < 120;
    }
  },
  smith: {
    own: 1,
    can: emberCalm,
    go: emberIn('smith', LILM.smith),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.25, 1.35),
        T = 7.2,
        p0 = V.a;
      m.rotation.set(0.03 * Math.sin(time * 1.2), V.h, 0.04 * Math.sin(time * 0.8));
      V.a = (V.a + dt) % T;
      // five blows, then he holds it up and looks at it, and shakes his head
      const t = V.a,
        b = t < 4 ? (t / 0.8) % 1 : 0,
        up = t < 4 ? (b < 0.7 ? smooth(0, 0.7, b) : 1 - smooth(0.7, 0.85, b)) : 0,
        see = smooth(4.3, 4.9, t) * smooth(7.1, 6.6, t);
      m.arm.rotation.set(-0.25 + 1.25 * up, 0.25, 0);
      m.hook.position.set(lerp(0.02, -0.36, see), lerp(1.36, 2.2, see), lerp(-0.75, -0.3, see));
      m.hook.scale.setScalar(1.5);
      m.hook.rotation.set(lerp(1.5, 0, see), see * time * 1.4, 0);
      m.man.rotation.set(-0.1 * (1 - up) * (t < 4 ? 1 : 0), see * 0.35 * Math.sin((t - 5.4) * 7) * smooth(5.4, 5.6, t), 0);
      if (t < 4 && Math.floor((p0 + 0.12) / 0.8) !== Math.floor((t + 0.12) / 0.8) && d < 130) {
        const c = Math.cos(V.h), s = Math.sin(V.h);
        emberSparks(V.x - s * 1.0, m.position.y + 1.8, V.z - c * 1.0, 6, 3, 2.6, 0.3);
        emberClang(0.07 * smooth(130, 12, d), false, emberPan(V.x, V.z));
      }
      lilShow(m, true);
      if (see > 0.8 && d < 26 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('smith');
      }
      return d < 130 && V.t < 130;
    }
  },
  lizard: {
    own: 1,
    can: emberCalm,
    go: emberIn('lizard', LILM.lizard),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.2, 1.5);
      m.rotation.set(0.05 * Math.sin(time * 1.1), V.h, 0.05 * Math.sin(time * 0.9));
      const op = d < 34 ? 1 : 0;
      V.e = (V.e || 0) + ((op && Math.sin(time * 0.9) > -0.93 ? 1 : 0) - (V.e || 0)) * Math.min(1, dt * 6);
      m.eye.scale.set(1, Math.max(0.05, V.e), 1);
      if (d < 13.5 && V.off === undefined && V.t > 1) V.off = V.t;
      const t = V.off === undefined ? -1 : V.t - V.off,
        q = smooth(0, 1.3, t);
      m.lz.position.set(0.06 * Math.sin(time * 9) * q * (1 - q) * 4, 0.5 + 0.02 * Math.sin(time * 1.6) - 0.02 * q - 1.7 * smooth(0.75, 1.5, t), -2.5 * q);
      m.lz.rotation.x = -0.7 * smooth(0.6, 1.2, t);
      rigShow(m.lz, t < 1.6);
      if (t > 1.05 && !V.hiss) {
        V.hiss = 1;
        const c = Math.cos(V.h), s = Math.sin(V.h);
        splash(V.x - s * 3.4, V.z - c * 3.4, 0.5);
      }
      emberPuffs(m.puff, t > 1 ? smooth(1, 1.3, t) * smooth(6, 3.5, t) * 1.8 : 0);
      lilShow(m, true);
      if ((t > 1.8 || (d < 20 && V.e > 0.9)) && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 4);
        lilSay('lizard');
      }
      return d < 120 && V.t < 120;
    }
  }
});
