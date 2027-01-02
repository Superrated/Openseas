// ---------- procedural island generator ----------
const SHAPES = ['round', 'crescent', 'atoll', 'ridge', 'twin', 'volcano'],
  FEATS = ['none', 'lighthouse', 'village', 'windmill', 'ruin', 'hut', 'jetty', 'hut+jetty', 'stones'];
const PALS = {
  green: {
    sand: hex('#d9c79a'),
    low: hex('#72a04c'),
    mid: hex('#4f8246'),
    rock: hex('#7d756a'),
    top: hex('#928c7e'),
    tree: hex('#2d5c39'),
    tree2: hex('#3a7244')
  },
  sand: {
    sand: hex('#ecdcae'),
    low: hex('#e2cc90'),
    mid: hex('#c8b47a'),
    rock: hex('#a9916a'),
    top: hex('#dac694'),
    tree: hex('#4f8540'),
    tree2: hex('#6a9a48')
  },
  rock: {
    sand: hex('#b8ac97'),
    low: hex('#8b8575'),
    mid: hex('#706b61'),
    rock: hex('#59554f'),
    top: hex('#a8a49b'),
    tree: hex('#3c5540'),
    tree2: hex('#4a6348')
  },
  snow: {
    sand: hex('#c9c8c0'),
    low: hex('#a3b3ab'),
    mid: hex('#e0e8eb'),
    rock: hex('#6e7881'),
    top: hex('#ffffff'),
    tree: hex('#335646'),
    tree2: hex('#42695a')
  },
  dark: {
    sand: hex('#4c4842'),
    low: hex('#3b4539'),
    mid: hex('#2d362f'),
    rock: hex('#26262b'),
    top: hex('#1c1c21'),
    tree: hex('#17241b'),
    tree2: hex('#1e2e23')
  }
};
// the height of an island at a point (local coordinates, island centre = 0,0). Below 0 is seabed.
function islandFn(o) {
  const R = o.r,
    H = o.h,
    sd = o.seed | 0,
    th = rng(sd)() * TAU,
    rough = o.rough,
    cliff = o.cliff || 0,
    c = Math.cos(th),
    s = Math.sin(th);
  const base0 = (x, z) => {
    const lx = x * c + z * s,
      lz = -x * s + z * c,
      wob = 1 + 0.32 * rough * fbm((lx / R) * 1.6 + 3.1, (lz / R) * 1.6 - 1.7, sd + 5);
    const blob = (px, pz, rr) => 1 - Math.hypot(lx - px, lz - pz) / (rr * wob);
    switch (o.shape) {
      case 'crescent':
        return Math.min(blob(0, 0, R), (Math.hypot(lx - R * 0.42, lz) / (R * 0.6 * wob) - 1) * 1.6);
      case 'atoll': {
        const d = Math.hypot(lx, lz) / (R * wob);
        let b = 1 - Math.abs(d - 0.72) / 0.28;
        b -= 1.6 * smooth(0.5, 0, Math.abs(Math.atan2(lz, lx)));
        return b > 0 ? b * 0.6 : b;
      }
      case 'ridge':
        return 1 - Math.hypot(lx / (R * wob), lz / (R * 0.38 * wob));
      case 'twin':
        return Math.max(
          blob(-R * 0.42, 0, R * 0.6),
          blob(R * 0.45, R * 0.1, R * 0.5),
          0.16 - Math.abs(lz) / (R * 0.35) - Math.max(0, Math.abs(lx) - R * 0.4) / (R * 0.3)
        );
      default:
        return blob(0, 0, R);
    }
  };
  // a cove bitten out of the coast
  const dr = rng(sd + 555),
    bth = dr() * TAU,
    bay = o.bay || 0,
    bx = Math.cos(bth) * R * 0.8,
    bz = Math.sin(bth) * R * 0.8 * (o.shape === 'ridge' ? 0.45 : 1);
  const base = (x, z) => {
    let b = base0(x, z);
    if (bay > 0) b -= bay * 1.5 * smooth(R * (0.3 + 0.35 * bay), 0, Math.hypot(x - bx, z - bz));
    return b;
  };
  // extra hills
  const PK = [];
  {
    const pr = rng(sd + 777);
    for (let i = 0; i < (o.peaks | 0); i++)
      for (let t = 0; t < 24; t++) {
        const px = (pr() * 2 - 1) * R * 0.6,
          pz = (pr() * 2 - 1) * R * 0.6;
        if (base(px, pz) > 0.3) {
          PK.push([px, pz, H * (0.3 + 0.45 * pr()), R * (0.12 + 0.1 * pr())]);
          break;
        }
      }
  }
  const raw = (x, z) => {
    const b = base(x, z);
    if (b <= 0) return Math.max(-12, b * 14);
    const n = fbm((x / R) * 3.2 + 9, (z / R) * 3.2 + 4, sd + 11);
    let y =
      0.9 * smooth(0, 0.14, b) +
      H * Math.pow(Math.max(0, b - 0.06), 1.35) * (0.75 + 0.6 * rough * n) +
      rough * 0.8 * n * smooth(0.05, 0.3, b);
    for (const p of PK) {
      y += p[2] * Math.exp(-((x - p[0]) ** 2 + (z - p[1]) ** 2) / (p[3] * p[3])) * smooth(0, 0.2, b);
    }
    if (o.shape === 'volcano') {
      y =
        0.9 * smooth(0, 0.14, b) +
        H * Math.pow(Math.max(0, b - 0.05), 1.12) * (0.88 + 0.25 * rough * n) -
        H * 0.4 * smooth(0.8, 0.93, b);
    }
    if (cliff > 0) {
      const st = Math.max(2, H * 0.22),
        t = y / st,
        fl = Math.floor(t);
      y = lerp(y, (fl + smooth(0.35, 0.65, t - fl)) * st, cliff * smooth(1.2, 3, y));
    }
    return y;
  };
  // a lake held up in a hollow of the hills
  let LK = null;
  const lk = o.lake || 0;
  if (lk > 0 && o.shape !== 'atoll' && o.shape !== 'volcano') {
    const lr = rng(sd + 999);
    for (let t = 0; t < 6 && !LK; t++) {
      const la = lr() * TAU,
        ld = R * 0.32 * lr(),
        lx = Math.cos(la) * ld,
        lz = Math.sin(la) * ld,
        rl = R * (0.1 + 0.12 * lk);
      let L = 1e9;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        L = Math.min(L, raw(lx + Math.cos(a) * rl * 1.15, lz + Math.sin(a) * rl * 1.15));
      }
      L -= 0.35;
      if (L > 2.2 && raw(lx, lz) > 1.2) LK = { x: lx, z: lz, r: rl, L };
    }
  }
  const fn = LK
    ? (x, z) => {
        const y = raw(x, z),
          d = Math.hypot(x - LK.x, z - LK.z);
        if (d > LK.r * 1.15) return y;
        const k = smooth(LK.r * 1.15, LK.r * 0.6, d);
        return y * (1 - k) + (LK.L - 2.4) * k;
      }
    : raw;
  fn.lake = LK;
  return fn;
}

// ---------- the islands as you see them from afar (js/islands/far-baked.js, made by tools/far-bake) ----------
// each one is the real island (lab-islands.js), simplified to what shows from the sea: one mesh, two or three thousand triangles.
// FAR_SIG: what the baked one was made from; an island changed in the editor no longer matches and gets the old procedural stand-in
const FAR_SIG = o => [o.seed, o.shape, o.r, o.h, o.pal, o.feat, o.reg || '', o.trees, o.main ? 1 : 0].join('|');
const farWinMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0x2f3b46 }); // (all the windows of all far islands; lit at dusk: farTick)
let farByS = null;
// { g, f, lamps, stacks, vill, lms } as buildIsland gives it, or null if this island was not baked
function farBuild(o, sig) {
  if (typeof FAR_BAKED === 'undefined') return null;
  if (!farByS) farByS = new Map(FAR_BAKED.map(q => [q[0], q]));
  const Q = farByS.get(sig || FAR_SIG(o));
  if (!Q) return null;
  const [, nv, nt, nl, , lms, stacks, b64] = Q,
    bs = atob(b64),
    U = new Uint8Array(bs.length);
  for (let i = 0; i < bs.length; i++) U[i] = bs.charCodeAt(i);
  const V = new Int16Array(U.buffer, 0, nv * 3),
    I = new Uint16Array(U.buffer, nv * 6, nt * 3),
    pal = nv * 6 + nt * 6,
    ci = pal + Q[4] * 3,
    g = new THREE.Group();
  let top = 0;
  for (let i = 1; i < V.length; i += 3) if (V[i] > top) top = V[i];
  const m0 = o.big && Q[8] ? nt - nl - Q[8] : 1e9; // (of a large island: from here on what was made in Blender. A normal half as long says so, and it gets the light it has close by: render/land.js)
  const g1 = nt - nl - (Q[8] || 0), g0 = g1 - (Q[9] || 0); // (and just before that the ground itself: soft, so its corners share their light and their colour)
  let SG = null;
  if (g1 > g0) {
    const c = new Float32Array((g1 - g0) * 3);
    for (let t = g0; t < g1; t++) for (let k = 0, q = pal + U[ci + t] * 3; k < 3; k++) c[(t - g0) * 3 + k] = (U[q + k] * U[q + k]) / 255;
    SG = groundSoft(V, I.subarray(g0 * 3, g1 * 3), g1 - g0, nv, o.big ? 0.3 : SOFT_NY(o), c, !!o.big); // (a large island's rock is made, not ground: here the steepest bank is earth)
  }
  const part = (t0, t1, mat) => {
    const n = t1 - t0;
    if (n < 1) return;
    const P = new Float32Array(n * 9), N = new Int8Array(n * 9), C = new Uint8Array(n * 9);
    for (let t = 0; t < n; t++) {
      const p = t * 9;
      for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) P[p + j * 3 + k] = V[I[(t0 + t) * 3 + j] * 3 + k] / 100;
      if (SG && t0 + t >= g0 && t0 + t < g1 && SG.S[t0 + t - g0]) {
        for (let j = 0; j < 3; j++) { const v = I[(t0 + t) * 3 + j] + (SG.S[t0 + t - g0] - 1) * nv; for (let k = 0; k < 3; k++) { N[p + j * 3 + k] = SG.N[v * 3 + k] * 90; C[p + j * 3 + k] = Math.round(SG.K[v * 4 + k]); } }
        continue;
      }
      const ax = P[p + 3] - P[p], ay = P[p + 4] - P[p + 1], az = P[p + 5] - P[p + 2], bx = P[p + 6] - P[p], by = P[p + 7] - P[p + 1], bz = P[p + 8] - P[p + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = (t0 + t >= m0 ? 60 : 127) / (Math.hypot(nx, ny, nz) || 1), c = pal + U[ci + t0 + t] * 3;
      for (let j = 0; j < 9; j += 3) {
        N[p + j] = nx * l;
        N[p + j + 1] = ny * l;
        N[p + j + 2] = nz * l;
        for (let k = 0; k < 3; k++) C[p + j + k] = Math.round((U[c + k] * U[c + k]) / 255); // (stored as square roots: finer in the dark)
      }
    }
    const h = new THREE.BufferGeometry();
    h.setAttribute('position', new THREE.BufferAttribute(P, 3));
    h.setAttribute('normal', new THREE.BufferAttribute(N, 3, true));
    h.setAttribute('color', new THREE.BufferAttribute(C, 3, true));
    const m = new THREE.Mesh(h, mat);
    if (m0 < t1) m.userData.edge = m0 - t0; // (its rock gets its lines when it comes near: farEdges)
    g.add(m);
  };
  part(0, nt - nl, o.big ? LAND.big() : LAND.far());
  part(nt - nl, nt, farWinMat);
  if (nl) g.add(winGlow(g.children[g.children.length - 1].geometry.attributes.position.array)); // (and the light round them)
  return { g, f: islandFn(o), lamps: [], stacks: stacks.map(q => ({ ...q })), vill: null, lms: lms.map(q => ({ ...q })), baked: true, topY: top / 100 };
}
// the lines along the edges of the rock in a far model, as the near one has them (render/land.js). Only what was made in Blender and is not green. ~10 ms for a part with a long cliff
function farEdges(g) {
  for (const m of g.children) {
    const t0 = m.userData.edge;
    if (t0 === undefined) continue;
    delete m.userData.edge;
    const P = m.geometry.attributes.position.array, C = m.geometry.attributes.color.array, n = P.length / 9, L = [], X = [];
    for (let t = Math.max(0, t0); t < n; t++) {
      const c = t * 9, r = C[c], q = C[c + 1], b = C[c + 2];
      if (q > r * 1.16 && q > b * 1.25) continue;
      L.push(t);
      for (let j = 0; j < 9; j++) X.push(P[c + j]);
    }
    const E = edgesOf(X, 0.1, 0.42), A = new Uint8Array(n * 12);
    for (let i = 0; i < L.length; i++)
      for (let j = 0; j < 3; j++) {
        const v = L[i] * 12, k = E[i * 3 + j];
        if (k) A[v + j * 4 + j] = k;
        else A[v + j] = A[v + 4 + j] = A[v + 8 + j] = 255;
      }
    // (three times 255 is no edge at all: then nothing, so that the shader passes it by)
    for (let t = 0; t < n; t++) { const v = t * 12; if (A[v] === 255 && A[v + 1] === 255 && A[v + 2] === 255) A[v] = A[v + 1] = A[v + 2] = A[v + 4] = A[v + 5] = A[v + 6] = A[v + 8] = A[v + 9] = A[v + 10] = 0; }
    m.geometry.setAttribute('aE', new THREE.BufferAttribute(A, 4));
  }
}
function farTick() {
  const k = smooth(0.25, 0.75, DARK);
  farWinMat.color.setRGB(0.18 + 0.82 * k, 0.23 + 0.62 * k, 0.27 + 0.25 * k); // (as LAB.animate does it close by)
}
