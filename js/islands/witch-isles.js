// =====================================================================
//  THE WITCH WATERS, island by island: each looks like what the chart says about it.
//    Lantern Bight     a deep bay under one colossal crooked root that bends over the water with a lantern as big as a house on its hook.
//                      Round the bay houses on stilts under witches' hats, and mangroves hung with a hundred small lanterns
//    Crook-Root        one gigantic root, its arms plunging into the sea all round
//    Hagstone          a standing stone with a hole you can see the sky through
//    Old Mag's Kettle  her kettle, on the boil, on top of the hill
//    Toadstool Key     toadstools as tall as houses
//    everywhere here   crooked trees instead of round ones, slate-violet rock, moss, plum and rust
//  islands/lab-islands.js asks for all this while it builds an island: witchIsle(kind, K), K being its own tools and measures.
//  What shines (the glass of the lanterns, the brew) goes in K.LG: one mesh that is always lit, by day as well.
//  Changed something? The islands from afar must be baked again (tools/far-bake).
// =====================================================================
const WITCH_KIND = { 'Lantern Bight': 'bight', 'Crook-Root': 'root', Hagstone: 'stone', "Old Mag's Kettle": 'kettle', 'Toadstool Key': 'toad' };
const WITCH_PAL = {
  grass: ['#7d8f45', '#5f7a48', '#a3a052'],
  leaf: ['#6b3f63', '#8a4a3c', '#3f6a62'],
  rock: ['#8d86a0', '#6c6684', '#4b475f'],
  sand: '#cfc3a4',
  path: '#c4b48e',
  wall: '#e9dfc6',
  roof: '#4a3560',
  accent: '#d98a2e',
  wood: '#7a5a48'
};
const WITCH_LIT = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
WITCH_LIT.userData.noPoly = true;
const WITCHY = (() => {
  const C = h => {
      const c = new THREE.Color(h);
      return [c.r, c.g, c.b];
    },
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    hsh = (a, b) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
  const BARK = ['#5d4a52', '#6d5659', '#4d3f4b', '#75605c'].map(C),
    HAT = ['#4a3560', '#2f4a52', '#6b3348', '#3a3458'].map(C),
    WALL = ['#e6dabc', '#b9c08e', '#c9a0a0', '#d9b06a'].map(C),
    GLASS = { amber: ['#ffc24d', '#ffe08a'].map(C), green: ['#7fe8a0', '#c8ffd0'].map(C), rose: ['#ff9a6a', '#ffd0a0'].map(C) },
    IRON = C('#2f2a36'),
    MOSS = ['#66703f', '#566238', '#777a45'].map(C);
  // a smooth line through a few points
  const line = (P, m) => {
    const O = [],
      n = P.length - 1;
    for (let k = 0; k <= m; k++) {
      const u = (k / m) * n,
        i = Math.min(n - 1, Math.floor(u)),
        f = u - i,
        a = P[Math.max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[Math.min(n, i + 2)];
      O.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)));
    }
    return O;
  };
  // gnarled wood (or stone): one skin along a line, knotted, a little twisted. rad(t): how thick
  const tube = (G, P, m, rad, cols, n, o) => {
    o = o || {};
    const L = line(P, m),
      R = [];
    let u = null;
    for (let k = 0; k <= m; k++) {
      const a = L[Math.max(0, k - 1)],
        b = L[Math.min(m, k + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1,
        d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
      if (!u) u = o.up || (Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
      const q = u[0] * d[0] + u[1] * d[1] + u[2] * d[2];
      u = [u[0] - d[0] * q, u[1] - d[1] * q, u[2] - d[2] * q];
      const ul = Math.hypot(...u) || 1;
      u = u.map(x => x / ul);
      const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]],
        t = k / m,
        r = rad(t),
        ring = [];
      for (let i = 0; i < n; i++) {
        const w = (i / n) * TAU + (o.tw === undefined ? 1.6 : o.tw) * t,
          kn = 1 + (o.kn === undefined ? 0.17 : o.kn) * (2 * hsh(i + (o.s || 0), Math.floor(k / 1.5) + 7) - 1) + (i % 2 ? 0.09 : -0.05),
          c = Math.cos(w) * r * kn,
          s = Math.sin(w) * r * kn * (o.flat || 1);
        ring.push([L[k][0] + u[0] * c + v[0] * s, L[k][1] + u[1] * c + v[1] * s, L[k][2] + u[2] * c + v[2] * s]);
      }
      R.push(ring);
    }
    for (let k = 0; k < m; k++) {
      const mid = [0, 1, 2].map(j => (L[k][j] + L[k + 1][j]) / 2);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        let c = cols[Math.floor(hsh(i * 3 + k * 7, o.s || 1) * cols.length)];
        // moss where it looks up
        if (o.moss && R[k][i][1] + R[k][j][1] > 2 * mid[1] + 1.1 * rad(k / m) && hsh(Math.floor(i / 2), Math.floor(k / 2) + 3) < o.moss * 0.42) c = MOSS[(i + k) % 3];
        if (o.hue) c = o.hue(c, k / m);
        G.quad(R[k][i], R[k][j], R[k + 1][j], R[k + 1][i], c, mid);
      }
    }
    if (!o.closed)
      for (const [r, c, e] of [[R[0], L[0], L[1]], [R[m], L[m], L[m - 1]]]) for (let i = 0; i < n; i++) G.tri(r[i], r[(i + 1) % n], c, cols[0], e);
    return L;
  };
  // a lantern: glass that shines, a dark cap and foot. s: how tall it is, about
  const lantern = (K, x, y, z, s, kind, big) => {
    const c = GLASS[kind || 'amber'],
      n = big ? 8 : 5,
      D = big ? K.G : K.D,
      P = [[-0.42, 0.2], [-0.2, 0.34], [0.12, 0.36], [0.36, 0.2]];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          q = (w, r) => [x + Math.cos(w) * P[r][1] * s, y + P[r][0] * s, z + Math.sin(w) * P[r][1] * s];
        K.LG.quad(q(a, j), q(b, j), q(b, j + 1), q(a, j + 1), j === 1 ? c[1] : mul(c[0], i % 2 ? 1 : 0.93), [x, y, z]);
      }
    (big ? K.G : K.G).frustum(x, y + 0.36 * s, z, 0.31 * s, 0.05 * s, 0.24 * s, n, IRON);
    D.frustum(x, y - 0.52 * s, z, 0.1 * s, 0.24 * s, 0.1 * s, n, IRON);
    if (big) {
      // ribs, a ring, a tassel
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          q = r => [x + Math.cos(a) * (P[r][1] + 0.012) * s, y + P[r][0] * s, z + Math.sin(a) * (P[r][1] + 0.012) * s];
        for (let j = 0; j < 3; j++) K.limb(K.G, q(j), q(j + 1), 0.018 * s, 0.018 * s, IRON, 4);
      }
      K.limb(K.G, [x, y - 0.5 * s, z], [x, y - 0.8 * s, z], 0.03 * s, 0.07 * s, C('#a8432e'), 5);
    }
  };
  // a rope from A to B with lanterns on it
  const string = (K, A, B, sag, n, s, kinds) => {
    let p = A;
    const m = Math.max(6, n + 1);
    for (let k = 1; k <= m; k++) {
      const t = k / m,
        q = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - Math.sin(t * Math.PI) * sag, A[2] + (B[2] - A[2]) * t];
      K.limb(K.G, p, q, 0.035, 0.035, IRON, 3);
      if (k < m && (n >= m - 1 || k % 2)) lantern(K, q[0], q[1] - 0.62 * s, q[2], s, kinds ? kinds[k % kinds.length] : 'amber');
      p = q;
    }
  };
  // a witch's hat for a roof: a wide brim, and a point that has gone over
  const hat = (K, x, y, z, r, h, c, a, bend) => {
    const G = K.G,
      n = 7,
      S = [[0, 1.0, 0], [0.05, 1.06, 0], [0.14, 0.78, 0], [0.42, 0.46, 0.06], [0.7, 0.2, 0.22], [0.9, 0.09, 0.52], [0.93, 0.02, 0.86]],
      R = S.map(([u, w, b], k) =>
        [...Array(n)].map((_, i) => {
          const t = (i / n) * TAU + k * 0.12;
          return [x + Math.cos(t) * r * w + Math.cos(a) * b * bend, y + h * u + (k < 2 ? 0.16 * Math.sin(t * 2 + x) * r * 0.4 : 0), z + Math.sin(t) * r * w + Math.sin(a) * b * bend];
        })
      );
    for (let k = 0; k < S.length - 1; k++)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          mid = [x + Math.cos(a) * S[k][2] * bend, y + h * S[k][0] - (k < 1 ? 1 : 0), z + Math.sin(a) * S[k][2] * bend];
        G.quad(R[k][i], R[k][j], R[k + 1][j], R[k + 1][i], mul(c, 0.86 + 0.34 * hsh(i + k * 5, x)), mid);
      }
    for (let i = 0; i < n; i++) G.tri(R[0][i], R[0][(i + 1) % n], [x, y, z], mul(c, 0.55), [x, y + 9, z]);
    // the band, with a buckle
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        f = (P, Q, t) => [0, 1, 2].map(q => P[q] + (Q[q] - P[q]) * t),
        o = P => [x + (P[0] - x) * 1.04, P[1], z + (P[2] - z) * 1.04];
      G.quad(o(f(R[2][i], R[3][i], 0.04)), o(f(R[2][j], R[3][j], 0.04)), o(f(R[2][j], R[3][j], 0.3)), o(f(R[2][i], R[3][i], 0.3)), C('#d98a2e'), [x, y, z]);
    }
  };
  // a house on stilts in the water, none of it straight. ry: which way the door looks (as in lab-islands: loc)
  const stilt = (K, x, z, ry, s, rg, i) => {
    const { G, D, WG, limb, loc } = K,
      fy = 2.7 + rg() * 1.3,
      tilt = (rg() - 0.5) * 0.16,
      L = loc(x, fy, z, ry),
      w = (3.4 + rg() * 0.9) * s,
      d = 3.2 * s,
      h = (2.7 + rg() * 0.9) * s,
      wall = WALL[i % 4],
      wood = K.P.wood;
    for (const [lx, lz] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1.25]]) {
      const a = L((lx * w) / 2, -0.1, (lz * d) / 2),
        b = L((lx * w) / 2 + lx * (0.5 + rg() * 0.7), -fy - 2.5, (lz * d) / 2 + lz * 0.6),
        m = [(a[0] + b[0]) / 2 + (rg() - 0.5) * 0.7, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + (rg() - 0.5) * 0.7];
      limb(G, b, m, 0.2, 0.17, mul(wood, 0.62), 5);
      limb(G, m, a, 0.17, 0.2, mul(wood, 0.75), 5);
    }
    // the deck, planks sticking out
    for (let k = -3; k <= 3; k++) {
      const c = L((k * (w + 1.5)) / 7, -0.12, 0.45);
      G.box(c[0], c[1], c[2], (w + 1.5) / 7 - 0.04, 0.2, d + 2.0 + 0.5 * hsh(k, x), mul(wood, 0.92 + 0.25 * hsh(k, z)), ry);
    }
    // the house leans; wider at the eaves than at the foot
    const q = (u, v, f) => L((u * (w + f * 0.55)) / 2 + tilt * f * h, f * h, (v * (d + f * 0.4)) / 2),
      ring = f => [q(-1, -1, f), q(1, -1, f), q(1, 1, f), q(-1, 1, f)],
      r0 = ring(0.02),
      r1 = ring(1),
      ctr = L(0, h / 2, 0);
    for (let k = 0; k < 4; k++) G.quad(r0[k], r0[(k + 1) % 4], r1[(k + 1) % 4], r1[k], mul(wall, k % 2 ? 0.92 : 1), ctr);
    // timbers
    for (let k = 0; k < 4; k++) limb(G, r0[k], r1[k], 0.13, 0.13, mul(wood, 0.7), 4);
    for (const [a, b] of [[r1[2], r1[3]], [r0[2], r1[3]], [r0[3], r0[2]]]) limb(D, a, b, 0.08, 0.08, mul(wood, 0.7), 4);
    // a round window that burns, day and night, and a door
    const round = (u, f, r, front) => {
      const c = front ? L((u * w) / 2 + tilt * f * h, f * h, (d + f * 0.4) / 2 + 0.05) : L(((w + f * 0.55) / 2 + 0.05) * u + tilt * f * h, f * h, 0),
        rr = ry + (front ? 0 : Math.PI / 2),
        cs = Math.cos(rr),
        sn = Math.sin(rr),
        p = (t, k) => [c[0] + Math.cos(t) * cs * k, c[1] + Math.sin(t) * k, c[2] + Math.cos(t) * sn * k];
      for (let k = 0; k < 7; k++) K.LG.tri(p((k / 7) * TAU, r), p(((k + 1) / 7) * TAU, r), c, GLASS.amber[k % 2], null);
      for (let k = 0; k < 7; k++) limb(G, p((k / 7) * TAU, r), p(((k + 1) / 7) * TAU, r), 0.08, 0.08, mul(wood, 0.6), 3);
    };
    round(0.42, 0.58, 0.46 * s, true);
    round(-1, 0.56, 0.4 * s, false);
    round(1, 0.56, 0.4 * s, false);
    {
      const c = L(-0.22 * w, 0, d / 2 + 0.05);
      G.box(c[0], c[1], c[2], 1.0 * s, 1.8 * s, 0.14, C(['#a8432e', '#3f6a62', '#6b3f63', '#d98a2e'][(i + 1) % 4]), ry);
    }
    const t = L(tilt * h, h - 0.05, 0);
    hat(K, t[0], t[1], t[2], (w / 2 + 1.0) * 1.12, 4.6 * s + rg() * 1.6, HAT[i % 4], rg() * TAU, 1.5 * s + rg());
    // a stove pipe with an elbow, and a lantern on a hook over the water
    const p0 = L(w * 0.34 + tilt * h, h + 0.9 * s, -d * 0.2),
      p1 = L(w * 0.5 + tilt * h, h + 1.9 * s, -d * 0.2),
      p2 = L(w * 0.45 + tilt * h, h + 3.0 * s, -d * 0.2);
    limb(G, p0, p1, 0.16, 0.16, IRON, 5);
    limb(G, p1, p2, 0.16, 0.18, IRON, 5);
    K.smoke.push([p2[0], p2[1] + 0.2, p2[2]]);
    const h0 = L(-w * 0.62, h * 0.95, d / 2 + 0.3),
      h1 = L(-w * 0.75, h * 1.02, d / 2 + 1.7);
    limb(G, h0, h1, 0.07, 0.06, IRON, 4);
    lantern(K, h1[0], h1[1] - 0.6, h1[2], 0.95, i % 3 === 1 ? 'green' : 'amber');
    return { deck: L(0, 0, d / 2 + 0.8), top: L(tilt * h, h + 3.4 * s, 0) };
  };
  // flat clouds of leaves, one above the other, each blown a little to one side
  const crown = (K, x, y, z, s, c, rg, n) => {
    for (let k = 0; k < n; k++) {
      const a = rg() * TAU,
        d = k ? (0.7 + rg() * 0.9) * s : 0,
        r = (k ? 1.15 + rg() * 0.5 : 1.9) * s,
        q = K.mix(c, [0.95, 0.72, 0.42], k === 0 ? 0.13 : 0.02 + 0.1 * rg());
      K.blob(K.G, x + Math.cos(a) * d, y + (k ? (rg() - 0.35) * 0.9 : 0.35) * s, z + Math.sin(a) * d, r, r * 0.42, r, q, (rg() * 1e6) | 0, 0.16);
    }
  };
  // the trees of these waters: a trunk that changed its mind twice, a flat dark crown
  const tree = (K, x, y, z, s, leaf, rg) => {
    const a = rg() * TAU,
      b = a + 1.8 + rg() * 1.6,
      h = (3.6 + rg() * 1.6) * s,
      c = leaf[Math.floor(rg() * leaf.length)],
      P = [[x, y - 0.4, z], [x + Math.cos(a) * 0.9 * s, y + h * 0.36, z + Math.sin(a) * 0.9 * s], [x + Math.cos(b) * 0.35 * s, y + h * 0.68, z + Math.sin(b) * 0.35 * s], [x + Math.cos(b) * 1.5 * s, y + h, z + Math.sin(b) * 1.5 * s]];
    tube(K.G, P, 5, t => (0.36 - 0.2 * t) * s, BARK, 5, { s: (x * 7) | 0 });
    const m = P[2],
      e = [m[0] + Math.cos(a) * 1.5 * s, m[1] + 0.7 * s, m[2] + Math.sin(a) * 1.5 * s];
    K.limb(K.G, m, e, 0.17 * s, 0.09 * s, BARK[0], 4);
    crown(K, P[3][0], P[3][1] + 0.3 * s, P[3][2], s * 1.02, c, rg, 3);
    crown(K, e[0], e[1] + 0.2 * s, e[2], s * 0.6, mul(c, 0.9), rg, 2);
  };
  // a mangrove: it stands on its own legs in the water, with lanterns in it
  const mangrove = (K, x, z, s, rg, leaf) => {
    const { G, limb } = K,
      y0 = 2.0 * s,
      n = 6 + Math.floor(rg() * 3),
      a0 = rg() * TAU;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * TAU + (rg() - 0.5) * 0.4,
        r = (2.0 + rg() * 1.3) * s;
      const m = [x + Math.cos(a) * r * 0.62, y0 * 0.86, z + Math.sin(a) * r * 0.62];
      limb(G, [x, y0 + 0.5 * s, z], m, 0.22 * s, 0.16 * s, BARK[k % 4], 4);
      limb(G, m, [x + Math.cos(a) * r, -1.6, z + Math.sin(a) * r], 0.16 * s, 0.1 * s, BARK[(k + 1) % 4], 4);
    }
    const c = leaf[Math.floor(rg() * leaf.length)],
      nb = 3;
    tube(G, [[x, y0 * 0.8, z], [x + 0.3 * s, y0 + 1.4 * s, z - 0.2 * s], [x - 0.1 * s, y0 + 2.6 * s, z + 0.2 * s]], 3, t => (0.42 - 0.12 * t) * s, BARK, 6, {});
    for (let k = 0; k < nb; k++) {
      const a = a0 + (k / nb) * TAU + rg() * 0.6,
        r = (2.0 + rg() * 0.9) * s,
        e = [x + Math.cos(a) * r, y0 + (3.5 + rg() * 1.2) * s, z + Math.sin(a) * r];
      limb(G, [x - 0.1 * s, y0 + 2.4 * s, z + 0.2 * s], e, 0.24 * s, 0.12 * s, BARK[k % 4], 5);
      crown(K, e[0], e[1] + 0.35 * s, e[2], s * 0.95, mul(c, 0.9 + 0.2 * rg()), rg, 2);
      const l = (0.8 + rg() * 1.4) * s,
        q = [e[0] + Math.cos(a) * 0.5 * s, e[1] - l, e[2] + Math.sin(a) * 0.5 * s];
      limb(K.D, [q[0], e[1], q[2]], [q[0], q[1] + 0.3, q[2]], 0.025, 0.025, IRON, 3);
      lantern(K, q[0], q[1], q[2], 0.75 + rg() * 0.3, rg() < 0.28 ? 'green' : rg() < 0.2 ? 'rose' : 'amber');
    }
  };
  const toadstool = (K, x, y, z, s, c, rg) => {
    const { G } = K,
      a = rg() * TAU,
      h = (2.3 + rg() * 1.1) * s,
      tx = x + Math.cos(a) * 0.5 * s,
      tz = z + Math.sin(a) * 0.5 * s,
      ty = y + h,
      ST = C('#e8dcc4'),
      n = 9;
    tube(G, [[x, y - 0.6, z], [x + Math.cos(a) * 0.1 * s, y + h * 0.5, z + Math.sin(a) * 0.1 * s], [tx, ty, tz]], 4, t => (0.52 - 0.26 * Math.sin(Math.min(1, t * 1.3) * 1.5)) * s, [ST, mul(ST, 0.92), mul(ST, 1.04)], 7, { kn: 0.08, tw: 0.3 });
    // its collar
    G.frustum(tx * 0.35 + x * 0.65 + Math.cos(a) * 0.1 * s, y + h * 0.62, tz * 0.35 + z * 0.65 + Math.sin(a) * 0.1 * s, 0.62 * s, 0.3 * s, 0.2 * s, 7, mul(ST, 0.95));
    const S = [[-0.16, 1.5], [0.02, 1.66], [0.34, 1.42], [0.66, 0.92], [0.84, 0.36], [0.87, 0.02]],
      lean = 0.13,
      R = S.map(([u, r]) => [...Array(n)].map((_, i) => {
        const t = (i / n) * TAU,
          k = r * (1 + 0.07 * Math.sin(i * 2.4 + x));
        return [tx + Math.cos(t) * k * s, ty + (u + lean * k * Math.cos(t - a)) * s, tz + Math.sin(t) * k * s];
      }));
    for (let k = 0; k < S.length - 1; k++) for (let i = 0; i < n; i++) G.quad(R[k][i], R[k][(i + 1) % n], R[k + 1][(i + 1) % n], R[k + 1][i], mul(c, 0.88 + 0.26 * hsh(i + 3, k + x)), [tx, ty - s, tz]);
    for (let i = 0; i < n; i++) G.tri(R[0][i], R[0][(i + 1) % n], [tx, ty + 0.12 * s, tz], i % 2 ? mul(ST, 0.8) : mul(ST, 0.66), [tx, ty + 9 * s, tz]);
    // warts: flat chips lying on the skin
    for (let k = 0; k < 9; k++) {
      const i = Math.floor(rg() * n),
        l = 1 + Math.floor(rg() * 3),
        A = R[l][i],
        B2 = R[l][(i + 1) % n],
        E2 = R[l + 1][i],
        o = 0.055 * s,
        u = 0.25 + rg() * 0.3,
        m = [0, 1, 2].map(q => A[q] + (B2[q] - A[q]) * u + (E2[q] - A[q]) * 0.45),
        d = [m[0] - tx, m[1] - ty + 0.5 * s, m[2] - tz],
        dl = Math.hypot(...d);
      K.blob(G, m[0] + (d[0] / dl) * o, m[1] + (d[1] / dl) * o, m[2] + (d[2] / dl) * o, 0.24 * s, 0.13 * s, 0.24 * s, C('#f1e6d0'), k, 0.1);
    }
  };
  return { C, mul, hsh, BARK, HAT, WALL, GLASS, IRON, MOSS, line, tube, lantern, string, hat, stilt, crown, tree, mangrove, toadstool };
})();

// ---------- the islands ----------
function* witchIsle(kind, K) {
  let G = K.G;
  const W = WITCHY,
    { C, mul, IRON, BARK } = W,
    K0 = K,
    // (on: what comes now is only said, not built: a model from Blender stands there. islands/great-parts.js)
    hush = on => { K = on ? greatNul(K0) : K0; G = K.G; },
    { D, P, R, thc, tha, HX, HZ, rA, topY, limb, blob, loc, seed } = K,
    rg = rng(seed * 311 + 77),
    LEAF = P.leaf,
    at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r],
    ux = Math.cos(thc),
    uz = Math.sin(thc),
    vx = -uz,
    vz = ux,
    jetNear = (x, z, m) => {
      const J = K.JET();
      if (!J) return false;
      const al = x * Math.cos(J.ja) + z * Math.sin(J.ja),
        sd = Math.abs(-x * Math.sin(J.ja) + z * Math.cos(J.ja));
      return al > J.r0j - 6 && al < J.r0j + J.jl + 16 && sd < m;
    };
  if (kind === 'bight') {
    yield 'witch: houses on stilts';
    // ---- the great root: up from the headland, over the water, and down in a hook ----
    let ta = thc + 0.5;
    for (let a = thc + 0.4; a < thc + 1.15; a += 0.02) if (rA(a) > rA(ta)) ta = a;
    const tr = rA(ta) - 7,
      [bx, bz] = at(ta, tr),
      by = topY(bx, bz),
      ax = R * 0.86, // (the lantern hangs over the way in, a little aside of the middle)
      hx = ux * ax + vx * 3,
      hz = uz * ax + vz * 3,
      q = (f, y, o) => [bx + (hx - bx) * f + ux * (o || 0), y, bz + (hz - bz) * f + uz * (o || 0)],
      top = 45;
    // (from Blender: root, feet, crowns, moss and lantern; the old one still says where the strings of lamps begin, and throws its dice)
    const NEW = seaSet(K, 'great root', [], bx, by, bz, 0, 1),
      GN = NEW ? SEAP.nul : G,
      KN = NEW ? greatNul(K) : K;
    const TR = W.tube(
      GN,
      [q(-0.1, by - 3), q(-0.13, by + 7, 1.5), q(0.0, by + 17, 4), q(-0.09, by + 27, 2), q(0.12, top - 4.5, 0), q(0.52, top, -2), q(0.93, top - 4, -1), q(1.13, top - 11, 0), q(1.03, top - 15, 0), q(0.94, top - 12.6, 0)],
      40,
      t => (t < 0.08 ? 5.2 - 14 * t : 4.1 - 3.35 * Math.pow((t - 0.08) / 0.92, 0.8)),
      BARK,
      9,
      { moss: 0.75, s: 5, kn: 0.2, tw: 2.6 }
    );
    // the feet it stands on: over the rock, into the sea
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + 0.3,
        r = 9 + rg() * 8,
        e = [bx + Math.cos(a) * r, 0, bz + Math.sin(a) * r],
        land = Math.hypot(e[0], e[2]) < rA(Math.atan2(e[2], e[0])) - 1;
      e[1] = land ? topY(e[0], e[2]) - 0.8 : -3;
      W.tube(GN, [[bx + Math.cos(a) * 1.5, by + 7 + rg() * 4, bz + Math.sin(a) * 1.5], [bx + Math.cos(a) * r * 0.45, by + 3.4 + rg() * 2, bz + Math.sin(a) * r * 0.45], [bx + Math.cos(a) * r * 0.8, (by + e[1]) / 2 + 1.6, bz + Math.sin(a) * r * 0.8], e], 8, t => 1.7 - 1.2 * t, BARK, 6, { moss: 0.7, s: k });
    }
    K.occupied.push([bx, bz, 9]);
    // it is alive: a few branches with leaves on the outside of the bend
    for (const [f, a, r] of [[0.3, 2.4, 5], [0.42, 1.2, 6.5], [0.5, -1.4, 5], [0.58, 2.2, 6], [0.66, 0.6, 4.5]]) {
      const p = TR[Math.round(f * 40)],
        e = [p[0] + Math.cos(thc + a) * r, p[1] + 3.2 + rg() * 2.5, p[2] + Math.sin(thc + a) * r];
      limb(GN, p, e, 0.7, 0.25, BARK[1], 5);
      W.crown(KN, e[0], e[1] + 0.6, e[2], 2.3, LEAF[Math.floor(rg() * 2)], rg, 4);
    }
    // hanging moss
    for (let k = 12; k < 34; k += 1) {
      const p = TR[k],
        l = 2 + rg() * 5;
      if (rg() < 0.35) continue;
      const w = 0.35 + rg() * 0.4;
      GN.tri([p[0] - vx * w, p[1] - 1.0, p[2] - vz * w], [p[0] + vx * w, p[1] - 1.0, p[2] + vz * w], [p[0], p[1] - 1 - l, p[2]], W.MOSS[k % 3], null);
    }
    // the lantern, on three links of chain
    const HK = TR[37],
      LS = 11.5,
      ly = HK[1] - 3.4 - LS * 0.62;
    for (let k = 0; k < 4; k++) limb(GN, [HK[0] + (k % 2 ? 0.25 : -0.25), HK[1] - 0.6 - k * 0.85, HK[2]], [HK[0] + (k % 2 ? -0.25 : 0.25), HK[1] - 1.6 - k * 0.85, HK[2]], 0.2, 0.2, IRON, 5);
    W.lantern(KN, HK[0], ly, HK[2], LS, 'amber', true);
    K.lms.push({ x: HK[0], z: HK[2], r: 5, name: 'the great lantern', id: 'greatlantern' });
    K.big(HK[0], ly, HK[2], LS);
    yield 0;
    // ---- the houses, round the bay with their feet in the water ----
    const tops = [];
    let nh = 0;
    // (every spot three to five metres off the shore, from the head of the bay outwards)
    const spots = [],
      wet = (x, z) => Math.hypot(x, z) > rA(Math.atan2(z, x)) + 0.8,
      clear = (x, z, r) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => wet(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r));
    for (let al = 0; al < R * 1.35; al += 1.5)
      for (let ac = -R; ac <= R; ac += 1.5) {
        const x = ux * al + vx * ac,
          z = uz * al + vz * ac;
        if (Math.hypot(x, z) < R * 1.45 && clear(x, z, 3) && !clear(x, z, 4.8)) spots.push([x, z, al, ac]);
      }
    for (const ok of spots) {
      if (nh > 8) break;
      if (jetNear(ok[0], ok[1], 8) || tops.some(t => Math.hypot(t.x - ok[0], t.z - ok[1]) < 10.5) || Math.hypot(ok[0] - bx, ok[1] - bz) < 12) continue;
      const [x, z] = ok,
        tx = ux * R * 0.8 - x,
        tz = uz * R * 0.8 - z,
        s = 1.3 + rg() * 0.3,
        o = W.stilt(K, x, z, Math.atan2(-tx, tz), s, rg, nh++);
      tops.push({ x, z, t: o.top, d: o.deck });
      K.solid(x, z);
      // a gangway to the land
      const a = Math.atan2(z, x),
        [lx, lz] = at(a, rA(a) - 1.5),
        g0 = [x + (lx - x) * 0.3, 2.9, z + (lz - z) * 0.3],
        g1 = [lx, topY(lx, lz) + 0.1, lz];
      for (let k = 0; k < 9; k++) {
        const t = k / 8,
          c = [g0[0] + (g1[0] - g0[0]) * t, g0[1] + (g1[1] - g0[1]) * t - 0.5 * Math.sin(t * 3.14), g0[2] + (g1[2] - g0[2]) * t];
        D.box(c[0], c[1], c[2], 1.3, 0.12, 0.42, mul(P.wood, 0.85 + 0.3 * rg()), a + Math.PI / 2);
      }
      yield 0;
    }
    // ---- mangroves along the shore, thickest on the headlands ----
    let nm = 0;
    for (let t = 0; t < 90 && nm < 15; t++) {
      const sd = (rg() < 0.5 ? -1 : 1) * (0.25 + rg() * 1.5),
        a = thc + sd,
        s = 1.0 + rg() * 0.55,
        [x, z] = at(a, rA(a) + 3.4 + rg() * 7);
      if (jetNear(x, z, 9) || tops.some(q => Math.hypot(q.x - x, q.z - z) < 7) || Math.hypot(x - bx, z - bz) < 9 || K.mg.some(q => Math.hypot(q[0] - x, q[1] - z) < 6.2)) continue;
      // (the way in stays open)
      const al = x * ux + z * uz,
        ac = Math.abs(x * vx + z * vz);
      if (ac < 13 && al > 0) continue;
      K.mg.push([x, z]);
      W.mangrove(K, x, z, s, rg, LEAF);
      K.solid(x, z);
      nm++;
      yield 0;
    }
    // ---- strings of lanterns: from the root to the houses, from roof to roof ----
    tops.sort((a, b) => Math.atan2(a.x * vx + a.z * vz, a.x * ux + a.z * uz) - Math.atan2(b.x * vx + b.z * vz, b.x * ux + b.z * uz));
    for (let k = 0; k < tops.length - 1; k++) {
      const a = tops[k].t,
        b = tops[k + 1].t;
      if (jetNear((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 6)) continue;
      W.string(K, a, b, 1.4, Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 3)), 0.8, ['amber', 'amber', 'green', 'amber', 'rose']);
    }
    for (const [k, f] of [[0, 0.45], [tops.length - 1, 0.24]]) if (tops[k]) W.string(K, TR[Math.round(f * 40)], tops[k].t, 6, 9, 1.0, ['amber', 'green', 'amber']);
    {
      const y = K.HY + 26;
      W.string(K, TR[22], [HX, y, HZ], 5, 11, 1.1, ['amber', 'amber', 'green']);
    }
  } else if (kind === 'root') {
    yield 'witch: the root';
    // ---- one enormous root: a trunk that rears up, turns round once and bows; its arms go over the shore into the sea ----
    const cx = HX * 0.35,
      cz = HZ * 0.35,
      y0 = topY(cx, cz),
      p = (a, r, y) => [cx + Math.cos(thc + a) * r, y, cz + Math.sin(thc + a) * r],
      NEW = greatSet(K, 'great crook', 0, 0, 0, thc - Math.PI / 2),
      TR = W.tube(NEW ? SEAP.nul : G, [p(0, 0, y0 - 4), p(2.2, 2.5, y0 + 6), p(3.6, 5.5, y0 + 15), p(5.2, 6, y0 + 24), p(6.6, 5, y0 + 32), p(7.4, 11, y0 + 37), p(7.6, 18, y0 + 34), p(7.55, 21, y0 + 27.5), p(7.4, 18, y0 + 24.5), p(7.25, 15.5, y0 + 27)], 42, t => (t < 0.12 ? 9.2 - 28 * t : 5.8 - 5.0 * Math.pow((t - 0.12) / 0.88, 0.75)), BARK, 10, { moss: 0.8, s: 3, kn: 0.2, tw: 4.5 });
    const n = 10;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + 0.31 + (rg() - 0.5) * 0.2;
      if (Math.abs(wrapA(a)) < 0.36) continue; // (the landing stays free)
      const w = thc + a,
        far = rA(w) - (cx * Math.cos(w) + cz * Math.sin(w)) + 7 + rg() * 9,
        h1 = y0 + 9 + rg() * 5,
        side = (rg() - 0.5) * 0.5,
        knee = 0.5 + rg() * 0.12,
        ky = y0 + 5.5 + rg() * 7;
      W.tube(NEW ? SEAP.nul : G, [p(a, 2, h1), p(a + side * 0.3, far * 0.27, h1 + 1.8), p(a + side, far * knee, ky), p(a + side * 0.6, far * 0.83, ky * 0.62), p(a + side * 0.4, far, -4)], 15, t => 3.3 - 2.0 * t, BARK, 7, { moss: 0.85, s: k * 3 });
      const e = p(a + side * 0.4, far * 0.985, 0);
      K.solid(e[0], e[2]);
      yield 0;
    }
    K.occupied.push([cx, cz, 13]);
    for (const [f, a, r] of [[0.36, 2.5, 6], [0.47, 4.2, 7], [0.55, 1, 6], [0.62, 3.0, 6], [0.7, 5.2, 5]]) {
      const q = TR[Math.round(f * 42)],
        e = [q[0] + Math.cos(a) * r, q[1] + 3.5 + rg() * 2, q[2] + Math.sin(a) * r];
      limb(G, q, e, 0.9, 0.3, BARK[2], 5);
      W.crown(K, e[0], e[1] + 0.6, e[2], 2.6, LEAF[Math.floor(rg() * 3)], rg, 4);
    }
    for (let k = 14; k < 34; k++)
      if (rg() < 0.6) {
        const q = TR[k],
          l = 2 + rg() * 5;
        G.tri([q[0] - 0.5, q[1] - 1.4, q[2]], [q[0] + 0.5, q[1] - 1.4, q[2] + 0.3], [q[0], q[1] - 1.4 - l, q[2]], W.MOSS[k % 3], null);
      }
    // somebody lives in it: a door at the foot, round windows going up
    if (!K.wild) {
      const f = (a, y, r, c, w, h) => {
        const q = p(a, r, y);
        if (!NEW) G.box(q[0], q[1], q[2], w, h, 0.5, c, thc + a + Math.PI / 2);
        return q;
      };
      f(0, y0 - 0.2, 8.4, mul(P.wood, 0.6), 2.4, 3.4);
      f(0, y0 - 0.1, 8.6, C('#a8432e'), 1.8, 2.9);
      const q = TR[41];
      W.lantern(K, q[0], q[1] - 2.4, q[2], 2.6, 'green', true);
    }
    K.lms.push({ x: cx, z: cz, r: 9, name: 'the great root', id: 'greatroot' });
  } else if (kind === 'stone') {
    yield 'witch: the hagstone';
    // ---- the holed stone, broadside to whoever comes in ----
    const y0 = topY(HX, HZ) - 2,
      ry = thc + 0.35,
      sx = -Math.sin(ry),
      sz = Math.cos(ry),
      Rk = [C('#8f88a2'), C('#7a7391'), C('#9d95a8'), C('#6a6482')],
      q = (u, y) => [HX + sx * u, y0 + y, HZ + sz * u],
      N = 19,
      O = [], I = [];
    // a slab with a rough outline and a hole worn smooth: outer and inner edge, front and back
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        w = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + 2) + 0.16 * (W.hsh(i, 9) - 0.5);
      O.push([c * (s < 0 ? 12.2 + 2.6 * -s : 12.2 - 3.4 * s) * w, 17 + s * (s < 0 ? 19 : 16.5) * w + 0.12 * c * 14]);
      I.push([0.9 + c * 5.0 * (1 + 0.05 * Math.sin(a * 2 + 1)), 20 + s * 5.9]);
    }
    const th = 3.1,
      M = O.map((o, i) => [(o[0] * 0.42 + I[i][0] * 0.58), (o[1] * 0.42 + I[i][1] * 0.58)]), // (the thickest line, between the two edges)
      pt = (e, d) => {
        const b = q(e[0], e[1]);
        return [b[0] + Math.cos(ry) * d, b[1], b[2] + Math.sin(ry) * d];
      },
      NEW = greatSet(K, 'great hag', HX, y0, HZ, ry - Math.PI / 2),
      ST = NEW ? SEAP.nul : K.GR;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      for (const f of [1, -1]) {
        const b = th * f,
          jt = k => 1 + 0.5 * (W.hsh(k, f + 4) - 0.5),
          mid = q(M[i][0], M[i][1]);
        ST.quad(pt(O[i], b * 0.45), pt(O[j], b * 0.45), pt(M[j], b * 1.15 * jt(j)), pt(M[i], b * 1.15 * jt(i)), Rk[Math.floor(W.hsh(Math.floor(i / 2), f) * 4)], mid);
        ST.quad(pt(M[i], b * 1.15 * jt(i)), pt(M[j], b * 1.15 * jt(j)), pt(I[j], b * 0.4), pt(I[i], b * 0.4), Rk[Math.floor(W.hsh(Math.floor((i + 1) / 2), f + 3) * 4)], mid);
      }
      ST.quad(pt(O[i], -th * 0.45), pt(O[j], -th * 0.45), pt(O[j], th * 0.45), pt(O[i], th * 0.45), O[i][1] > 27 ? W.MOSS[i % 3] : Rk[i % 4], q(M[i][0], M[i][1]));
      ST.quad(pt(I[i], -th * 0.4), pt(I[j], -th * 0.4), pt(I[j], th * 0.4), pt(I[i], th * 0.4), mul(Rk[2], 1.12), q(M[i][0], M[i][1]));
    }
    K.occupied.push([HX, HZ, 13]);
    // moss on its shoulders; ribbons and small lanterns people have hung in the hole
    for (let i = 2; i < 8; i++) {
      const e = pt(O[i], (rg() - 0.5) * 2);
      blob(NEW ? SEAP.nul : G, e[0], e[1] + 0.1, e[2], 1.6 + rg(), 0.5, 1.3, W.MOSS[i % 3], i, 0.2);
    }
    for (const [k, l] of [[3, 1.4], [4, 2.8], [5, 3.4], [6, 1.8]]) {
      const e = pt(I[k], 0);
      limb(G, e, [e[0], e[1] - l, e[2]], 0.05, 0.05, IRON, 3);
      W.lantern(K, e[0], e[1] - l - 0.6, e[2], 1.5, k % 4 === 1 ? 'green' : 'amber');
    }
    // its children, in a ring round it, one of them fallen
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * TAU + 0.2,
        x = HX + Math.cos(a) * 18,
        z = HZ + Math.sin(a) * 18;
      if (Math.hypot(x, z) > rA(Math.atan2(z, x)) * 0.9 || Math.abs(wrapA(a - thc)) < 0.3) continue;
      const y = topY(x, z),
        h = 2.4 + rg() * 2.6,
        l = k === 4 ? 1.2 : (rg() - 0.5) * 0.4;
      W.tube(K.GR, [[x, y - 1, z], [x + l * h * 0.4, y + h * 0.55 * Math.cos(l), z], [x + l * h * 0.8, y + h * Math.cos(l), z + 0.2]], 3, t => 1.15 - 0.45 * t, Rk, 5, { kn: 0.2, tw: 0.4, s: k, moss: 0.9 });
      K.occupied.push([x, z, 1.8]);
    }
    K.lms.push({ x: HX, z: HZ, r: 7, name: 'the hagstone', id: 'hagstone' });
  } else if (kind === 'kettle') {
    yield 'witch: the kettle';
    // ---- Mag's kettle: over a fire that never goes out ----
    const y0 = topY(HX, HZ) - 0.4,
      s = 1.0,
      n = 14,
      S = [[4.2, 2.2], [4.6, 5.2], [6.4, 7.5], [9.0, 8.4], [11.4, 7.9], [13.2, 6.6], [13.7, 6.7], [13.9, 7.6], [14.5, 7.5]],
      tilt = 0.09,
      pt = (k, i) => {
        const a = (i / n) * TAU,
          r = S[k][1] * s;
        return [HX + Math.cos(a) * r + tilt * (S[k][0] - 4) * Math.cos(thc), y0 + S[k][0] * s - tilt * r * Math.cos(a - thc), HZ + Math.sin(a) * r + tilt * (S[k][0] - 4) * Math.sin(thc)];
      },
      IR = [C('#3c3746'), C('#474154'), C('#332f3d')];
    hush(greatSet(K, 'great mags', HX, y0, HZ, thc - Math.PI / 2));
    for (let k = 0; k < S.length - 1; k++) for (let i = 0; i < n; i++) G.quad(pt(k, i), pt(k, i + 1), pt(k + 1, i + 1), pt(k + 1, i), k > 5 ? C('#5a5268') : IR[(i * 5 + k * 3) % 3], [HX, y0 + 9, HZ]);
    for (let i = 0; i < n; i++) G.tri(pt(0, i), pt(0, i + 1), [HX, y0 + 3.9, HZ], IR[2], [HX, y0 + 20, HZ]);
    // the brew, with bubbles, and a foam that runs over one lip
    const br = i => {
        const e = pt(6, i);
        return [HX + (e[0] - HX) * 0.96, e[1] + 0.35, HZ + (e[2] - HZ) * 0.96];
      },
      BR = W.GLASS.green;
    for (let i = 0; i < n; i++) K.LG.tri(br(i), br(i + 1), [HX, y0 + 13.9, HZ], mul(BR[0], i % 2 ? 0.8 : 0.9), null);
    for (let k = 0; k < 9; k++) {
      const a = rg() * TAU, r = rg() * 5, b = 0.5 + rg() * 0.9;
      blob(K.LG, HX + Math.cos(a) * r, y0 + 13.9, HZ + Math.sin(a) * r, b, b * 0.8, b, BR[k % 2], k, 0.05);
    }
    for (const [i, l] of [[0, 3], [1, 5.2], [2, 3.8]]) {
      const w = (i - 1) * 0.16,
        a = thc + w,
        e = r => [HX + Math.cos(a) * r, HZ + Math.sin(a) * r];
      let p0 = null;
      for (let j = 0; j <= 5; j++) {
        const y = y0 + 13.8 - (j / 5) * l,
          rr = 7.9 + (j > 1 ? Math.min(1, (j - 1) * 0.35) : 0),
          c = e(rr),
          hw = 0.75 * (1 - j / 7),
          p1 = [[c[0] - Math.sin(a) * hw, y, c[1] + Math.cos(a) * hw], [c[0] + Math.sin(a) * hw, y, c[1] - Math.cos(a) * hw]];
        if (p0) K.LG.quad(p0[0], p0[1], p1[1], p1[0], BR[j % 2], null);
        p0 = p1;
      }
    }
    // three crooked legs meet above it, with the handle hooked on; a ladle as long as a mast; the fire
    const apex = [HX, y0 + 25, HZ];
    for (let k = 0; k < 3; k++) {
      const a = thc + 0.62 + (k / 3) * TAU,
        f = [HX + Math.cos(a) * 13, topY(HX + Math.cos(a) * 13, HZ + Math.sin(a) * 13) - 1, HZ + Math.sin(a) * 13];
      W.tube(G, [f, [HX + Math.cos(a + 0.12) * 9.6, y0 + 9, HZ + Math.sin(a + 0.12) * 9.6], [HX + Math.cos(a - 0.1) * 4.6, y0 + 18.5, HZ + Math.sin(a - 0.1) * 4.6], apex, [HX - Math.cos(a) * 2.2, y0 + 28.5, HZ - Math.sin(a) * 2.2]], 9, t => 1.0 - 0.45 * t, BARK, 6, { s: k + 20, moss: 0.4 });
    }
    let pr = null;
    for (let k = 0; k <= 10; k++) {
      const t = (k / 10) * Math.PI,
        c = [HX - Math.sin(thc) * Math.cos(t) * 7.4, y0 + 14 + Math.sin(t) * 7.6, HZ + Math.cos(thc) * Math.cos(t) * 7.4];
      if (pr) limb(G, pr, c, 0.3, 0.3, IRON, 5);
      pr = c;
    }
    limb(G, [HX, y0 + 21.4, HZ], [HX, y0 + 25, HZ], 0.22, 0.22, IRON, 5);
    W.tube(G, [[HX + 2, y0 + 12, HZ - 1], [HX - Math.sin(thc) * 8, y0 + 18.6, HZ + Math.cos(thc) * 8], [HX - Math.sin(thc) * 13, y0 + 21, HZ + Math.cos(thc) * 13]], 5, () => 0.42, [P.wood, mul(P.wood, 1.15)], 6, { kn: 0.05 });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU, r = 3.4 + rg() * 2.4, h = 1.6 + rg() * 2.2;
      K.LG.frustum(HX + Math.cos(a) * r, y0, HZ + Math.sin(a) * r, 0.9, 0, h, 5, W.GLASS[k % 3 ? 'amber' : 'rose'][k % 2]);
    }
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + 0.2;
      limb(G, [HX + Math.cos(a) * 2, y0 + 1.2, HZ + Math.sin(a) * 2], [HX + Math.cos(a) * 7.4, y0 - 0.1, HZ + Math.sin(a) * 7.4], 0.6, 0.7, BARK[k % 4], 6);
    }
    hush();
    K.occupied.push([HX, HZ, 14]);
    K.smoke.push([HX, y0 + 15, HZ, 2.6], [HX + 2, y0 + 14.5, HZ - 2, 2.0]);
    K.lms.push({ x: HX, z: HZ, r: 9, name: 'the kettle', id: 'kettle' });
  } else if (kind === 'toad') {
    yield 'witch: the toadstools';
    const CP = ['#b0402f', '#8a3a5a', '#c9772e', '#a8432e', '#5a4a86'].map(C),
      big = [];
    for (let t = 0; t < 260 && big.length < 13; t++) {
      const a = rg() * TAU,
        d = Math.sqrt(rg()) * R * 0.85,
        [x, z] = at(a, d),
        s = big.length < 2 ? 6.4 - big.length * 1.4 : big.length < 6 ? 2.8 + rg() * 1.2 : 1.1 + rg() * 1.1;
      if (d > rA(a) - 2 - s || !K.free(x, z, s * 0.9) || K.tierK(x, z) > 0.1 || big.some(b => Math.hypot(b[0] - x, b[1] - z) < (b[2] + s) * 1.5)) continue;
      big.push([x, z, s]);
      W.toadstool(K, x, topY(x, z), z, s, CP[big.length % 5], rg);
      K.occupied.push([x, z, s * 0.8]);
      yield 0;
    }
  }
}
