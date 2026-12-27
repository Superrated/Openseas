// =====================================================================
//  THE EMBER SEA, island by island: black rock, white houses, fire. Each looks like what the chart says about it.
//    Kaminos        the Forge: a mountain with the Forge-Father's face in it. His hair burns, his mouth is the furnace, his beard comes down
//                   to the quay; a stream of fire runs into the harbour, and a hammer as big as a boat comes down on an anvil as big as a ship
//    Pyrgos         a town of towers of black glass, sharp as what they sell; bells, bridges, red banners
//    Thera Minor    a broken ring of banded cliffs round a warm lake, a white village along the rim, a small bad-tempered cone in the middle
//    Ashfall        a village up to its roofs in ash; and in the ash, each behind its own little wall, the best figs in the Wide Water
//    Kalderos       a young volcano, still growing: poles that say how high it was, most of them half under it
//    Cinder Quay    they bake in the vents: ovens like hills, a loaf on a shovel as long as a mast
//    Sulphur Rest   hot springs in white and yellow steps down to the sea, people in them with their hats on
//  islands/lab-islands.js asks for all this while it builds an island: emberIsle(kind, K), K being its own tools and measures.
//  The parts are at(), pane() and friends from sunk-isles.js, tube() from witch-isles.js. What burns goes in K.LG: always lit.
//  K.anim.fire: places where flames move; K.anim.hammer: the great hammer; K.anim.fount: Kalderos (all of it moved by life/ember-life.js).
//  What stands out at sea is made here as well (EMBERY.sea, used by world/sea-ambience.js).
//  Changed something? The islands from afar must be baked again (tools/far-bake).
// =====================================================================
const EMBER_KIND = { Kaminos: 'forge', Pyrgos: 'glass', 'Thera Minor': 'thera', Ashfall: 'ash', Kalderos: 'young', 'Cinder Quay': 'bread', 'Sulphur Rest': 'springs' };
const EMBER_PAL = {
  grass: ['#6a5a50', '#4c4140', '#8a7550'],
  leaf: ['#6d8a3e', '#5a7638', '#8a9447'],
  rock: ['#6a5852', '#4c4042', '#352d32'],
  sand: '#54484a',
  path: '#b09a80',
  wall: '#f6efe2',
  roof: '#3a78b4',
  accent: '#e2622a',
  wood: '#7a5a44'
};
// the ground each of them stands on (put over the ordinary settings in settingsFor)
const EMBER_SET = {
  forge: { aim: 0.12, arch: 'Hook harbour', outline: 'Bay', size: 68, height: 14, cove: 0 },
  glass: { size: 46, height: 8, outline: 'Angular' },
  thera: { size: 50, height: 5, life: 'Inhabited' },
  ash: { size: 46, height: 5, hero: 'Windmill' },
  young: { size: 42, height: 5 },
  bread: { size: 42, height: 7, hero: 'Windmill' },
  springs: { size: 42, height: 6 }
};
const EMBERY = (() => {
  const { C, mul, hsh, at, pane, archLine } = SUNKY,
    { tube } = WITCHY,
    LAVA = ['#8f240e', '#df4a18', '#ff8f2e', '#ffd27a'].map(C),
    ROCK = ['#54464a', '#463a3f', '#63524f', '#3a3036'].map(C),
    RUST = ['#74453a', '#824c3c', '#623a36'].map(C),
    ASH = ['#8d8580', '#7c7572', '#9d958d', '#6f6867'].map(C),
    WHITE = ['#f8f2e6', '#f1e8d8', '#f6e6d2', '#eecfae', '#e0a585'].map(C),
    BLUE = ['#3a7cba', '#2f6aa6', '#4a8cc6', '#2b5f98'].map(C),
    DOOR = ['#2f6aa6', '#c9482c', '#2f8a86', '#d79a34'].map(C),
    BRONZE = ['#b0763a', '#c48a48', '#96622f', '#d49c58'].map(C),
    VERDI = ['#5f9482', '#4f8272', '#74a692'].map(C),
    IRON = ['#4a4650', '#3b3842', '#5b5662'].map(C),
    GLASS = ['#2c2740', '#3a3454', '#221e32', '#50487a', '#7a70ac'].map(C),
    WOOD = ['#7a5a44', '#664a3a', '#8d6a50', '#54402f'].map(C),
    BRICK = ['#b5623e', '#a45436', '#c47048', '#934a32'].map(C),
    BREAD = ['#d99a4e', '#c98640', '#e5ad62'].map(C),
    SULF = ['#f0e4bc', '#e8d488', '#f4ecd2', '#dfc25e', '#eadfae'].map(C),
    POOL = ['#5cc4c0', '#6fd2ca', '#4bb2b6'].map(C),
    FIG = ['#5a7638', '#6d8a3e', '#4d6834', '#7f9446'].map(C),
    LAMP = C('#ffd890'),
    RED = C('#c23a28');
  // a block with its corners planed off: rings of eight points
  const rnd8 = (w, d, yy, q) => {
    const a = w / 2,
      b = d / 2;
    return [[a - q, b], [a, b - q], [a, -b + q], [a - q, -b], [-a + q, -b], [-a, -b + q], [-a, b - q], [-a + q, b]].map(p => [p[0], yy, p[1]]);
  };
  // ---- a mountain: ribs and gullies, a burnt rim, fire in the crater. R(a): how wide it is at the foot, that way. Gives S(a, t): a place on its side ----
  const mount = (K, cx, cz, y0, h, R, o) => {
    const N = o.n || 26,
      m = o.m || 9,
      rim = o.rim,
      A = at(K, cx, y0, cz, 0),
      rib = i => 1 + (o.gul || 0.09) * ((i % 2 ? 1 : -1) * 0.8 + 1.1 * (hsh(i >> 1, o.s || 3) - 0.5)),
      S = (a, t) => {
        const i = (((a / TAU) % 1) + 1) % 1 * N,
          i0 = Math.floor(i),
          f = i - i0,
          rb = lerp(rib(i0 % N), rib((i0 + 1) % N), f),
          r = (rim + (R(a) - rim) * Math.pow(1 - t, o.pw || 1.35)) * (1 + (rb - 1) * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)));
        return [Math.cos(a) * r, h * t, Math.sin(a) * r];
      },
      P = [...Array(m + 1)].map((_, k) => [...Array(N)].map((_, i) => {
        const p = S((i / N) * TAU, k / m);
        if (k === m) p[1] += h * (o.jag || 0.05) * (2 * hsh(i, 9) - 0.6);
        return p;
      }));
    A.skin(P, (k, i) => {
      const t = k / m,
        out = rib(i) + rib((i + 1) % N) > 2.05,
        rb = ROCK[(i * 7) % 4], // (a rib keeps its colour all the way up; the ends of it burnt, ash at its foot)
        mx = (a, b, q) => a.map((v, j) => lerp(v, b[j], q)),
        c = mx(mx(rb, RUST[i % 3], smooth(0.45, 0.95, t + 0.3 * (hsh(i, 6) - 0.5)) * 0.8), ASH[3], smooth(0.3, 0.02, t + 0.2 * (hsh(i, 7) - 0.5)) * 0.45);
      return mul(c, (out ? 1.1 : 0.88) * (0.96 + 0.08 * hsh(i + 3, k)));
    });
    // the crater: down inside, darker, then fire
    const T = P[m],
      In = T.map(p => [p[0] * 0.8, p[1] - h * 0.07, p[2] * 0.8]),
      hot = T.map(p => [p[0] * 0.66, h * 0.93, p[2] * 0.66]);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      A.quad(T[i], T[j], In[j], In[i], RUST[i % 3], [0, h * 3, 0]);
      A.quad(In[i], In[j], hot[j], hot[i], i % 2 ? LAVA[1] : LAVA[0], null, K.LG);
      A.tri(hot[i], hot[j], [0, h * 0.94, 0], i % 3 ? LAVA[2] : LAVA[3], null, K.LG);
    }
    const W = (a, t, up) => { const p = S(a, t); return A.T([p[0], p[1] + (up || 0), p[2]]); };
    W.A = A;
    return W;
  };
  // ---- a stream of fire along a line: hot in the middle, black banks, slabs of crust riding on it ----
  const lava = (K, P, w, o) => {
    o = o || {};
    if (great('great forge') && K.G.p && K.G !== SEAP.nul) { const g = isleMade(K.G), K0 = K; K = Object.assign({}, K, { G: { quad: g.quad, frustum: (...a) => seaSet(K0, 'stone boulder' + (1 + (a[1] * 7 & 1)), [ROCK[2], ROCK[1]], a[0], a[1], a[2], a[0], a[3] * 1.1, a[3] * 0.8, a[3] * 1.1) } }); }
    const D = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
        return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
      }),
      ww = i => (typeof w === 'function' ? w(i / (P.length - 1)) : w) * (0.86 + 0.28 * hsh(i, 5)),
      q = (i, s, up) => [P[i][0] + D[i][0] * ww(i) * s, P[i][1] + (up || 0), P[i][2] + D[i][1] * ww(i) * s];
    for (let i = 0; i < P.length - 1; i++) {
      const L = [[-0.5, -0.24, LAVA[1]], [-0.24, 0.24, i % 3 ? LAVA[2] : LAVA[3]], [0.24, 0.5, LAVA[1]]];
      for (const [a, b, c] of L) K.LG.quad(q(i, a, 0.25), q(i, b, 0.32), q(i + 1, b, 0.32), q(i + 1, a, 0.25), mul(c, 0.92 + 0.12 * hsh(i, a * 9)), null);
      if (!o.bare) for (const s of [-1, 1]) {
        const m = [P[i][0], P[i][1] - 3, P[i][2]];
        K.G.quad(q(i, 0.46 * s, 0.7), q(i + 1, 0.46 * s, 0.7), q(i + 1, 0.8 * s, 0.4), q(i, 0.8 * s, 0.4), ROCK[(i + 3) % 4], m);
        K.G.quad(q(i, 0.8 * s, 0.4), q(i + 1, 0.8 * s, 0.4), q(i + 1, 1.05 * s, -0.8), q(i, 1.05 * s, -0.8), ROCK[(i + 1) % 4], m);
      }
      if (hsh(i, 21) < 0.34) { const p = q(i, 0.3 * (hsh(i, 3) - 0.5), 0.3); K.G.frustum(p[0], p[1], p[2], ww(i) * 0.24, ww(i) * 0.17, 0.35, 5, ROCK[i % 4], { rot: i }); }
    }
  };
  // ---- cracks that glow, down the side of a mountain ----
  const cracks = (K, W, n, o) => {
    for (let k = 0; k < n; k++) {
      let a = (o.a0 || 0) + ((k + 0.7 * hsh(k, 3)) / n) * TAU, t = 0.92 - 0.35 * hsh(k, 8);
      if (o.skip && o.skip(a)) continue;
      for (let j = 0, L = 3 + Math.floor(hsh(k, 5) * 4); j < L && t > 0.08; j++) {
        const a1 = a + (hsh(k, j + 11) - 0.5) * 0.17, t1 = t - 0.055 - 0.05 * hsh(j, k), w = (o.w || 0.5) * (1 - j / (L + 1)), da = w / 14;
        K.LG.quad(W(a - da, t, 0.35), W(a + da, t, 0.35), W(a1 + da * 0.7, t1, 0.35), W(a1 - da * 0.7, t1, 0.35), j % 2 ? LAVA[2] : LAVA[1], null);
        a = a1;
        t = t1;
      }
    }
  };
  // ---- a white house: a cube on black stones, and on top a blue dome, a vault, a smaller cube or a vine on poles ----
  const cube = (K, x, y, z, ry, s, i, o) => {
    o = o || {};
    const A = at(K, x, y, z, ry),
      w = (o.w || 4.8 + 1.4 * hsh(i, 3)) * s,
      d = 4.8 * s,
      h = (3.0 + 0.7 * hsh(i, 6)) * s,
      c = o.wall || WHITE[[0, 1, 0, 2, 0, 1, 3, 0, 4][i % 9]],
      kind = o.kind === undefined ? i % 5 : o.kind,
      q = 0.35 * s,
      box = (cx, y0, w, d, h, col) => {
        const sh = r => r.map(p => [p[0] + cx, p[1], p[2]]);
        A.skin([sh(rnd8(w * 1.04, d * 1.04, y0, q)), sh(rnd8(w, d, y0 + h, q))], (k, j) => mul(col, 0.95 + 0.07 * (j % 2)), null);
        A.skin([sh(rnd8(w * 1.05, d * 1.05, y0 + h, q)), sh(rnd8(w * 1.05, d * 1.05, y0 + h + 0.32 * s, q))], WHITE[0], mul(col, 0.88));
      },
      f = (u, yy, e) => [u, yy, d * 0.505 + (e || 0)],
      b = (u, yy, e) => [-u, yy, -d * 0.505 - (e || 0)],
      l = (u, yy, e) => [w * 0.505 + (e || 0), yy, -u],
      r = (u, yy, e) => [-w * 0.505 - (e || 0), yy, u],
      P = (g, u, yy, ww, hh) => pane(A, g, u, yy, ww * s, hh * s, 1, { frame: DOOR[(i + 1) % 2 ? 0 : 2], m: 3 });
    A.skin([rnd8(w * 1.14, d * 1.14, -3, q), rnd8(w * 1.09, d * 1.09, 0.25 * s, q)], (k, j) => ROCK[(j + i) % 4], ASH[1]);
    box(0, 0.2 * s, w, d, h, c);
    pane(A, f, -w * 0.2, 0.25 * s, 1.25 * s, 2.15 * s, 0, { frame: WHITE[1], col: DOOR[i % 4], m: 4 });
    P(f, w * 0.24, 1.2 * s, 0.75, 1.05);
    P(l, 0, 1.2 * s, 0.75, 1.05);
    P(r, 0, 1.2 * s, 0.75, 1.05);
    P(b, 0, 1.2 * s, 0.75, 1.05);
    const t = h + 0.45 * s;
    if (kind === 0) {
      const R = Math.min(w, d) * 0.43, m = 5, n = 10;
      A.skin([A.ring(R * 1.02, t, n), A.ring(R * 1.02, t + 0.5 * s, n)], WHITE[0]);
      A.skin([...Array(m + 1)].map((_, k) => { const a = (k / m) * 1.45; return A.ring(Math.cos(a) * R, t + 0.5 * s + Math.sin(a) * R * 0.95, n); }), (k, j) => BLUE[(j % 2) + (k > 2 ? 2 : 0)], BLUE[2]);
      const y1 = t + 0.5 * s + R * 0.95;
      A.limb([0, y1 - 0.1, 0], [0, y1 + 0.9 * s, 0], 0.09 * s, 0.06 * s, WHITE[0], 4);
    } else if (kind === 1) {
      box(-w * 0.16, t - 0.2 * s, w * 0.6, d * 0.66, 2.3 * s, WHITE[(i + 1) % 3]);
      P((u, yy, e) => [u - w * 0.16, yy, d * 0.336 + (e || 0)], 0, t + 0.6 * s, 0.7, 1.0);
      A.box(w * 0.3, t - 0.2 * s, -d * 0.2, 0.6 * s, 1.5 * s, 0.6 * s, WHITE[1]);
    } else if (kind === 2) {
      const n = 6, V = [...Array(n + 1)].map((_, k) => { const a = Math.PI * (k / n); return [Math.cos(a) * w * 0.47, t - 0.15 * s + Math.sin(a) * w * 0.3]; });
      for (let k = 0; k < n; k++) A.quad([V[k][0], V[k][1], d * 0.47], [V[k + 1][0], V[k + 1][1], d * 0.47], [V[k + 1][0], V[k + 1][1], -d * 0.47], [V[k][0], V[k][1], -d * 0.47], mul(c, k % 2 ? 1 : 0.95), [0, t - 1, 0]);
      for (const e of [-1, 1]) for (let k = 0; k < n; k++) A.tri([V[k][0], V[k][1], e * d * 0.47], [V[k + 1][0], V[k + 1][1], e * d * 0.47], [0, t - 0.15 * s, e * d * 0.47], c, [0, t, 0]);
    } else if (kind === 3) {
      for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) A.limb([a * w * 0.4, t - 0.2 * s, e * d * 0.38], [a * w * 0.4, t + 1.9 * s, e * d * 0.38], 0.1 * s, 0.09 * s, WOOD[2], 4);
      for (let k = 0; k < 4; k++) { const p = A.T([(k / 3 - 0.5) * w * 0.85, t + 2.0 * s, (hsh(k, i) - 0.5) * d * 0.3]); K.blob(K.G, p[0], p[1], p[2], 1.15 * s, 0.4 * s, 1.5 * s, FIG[(k + i) % 4], k + i, 0.2); }
    } else {
      A.box(w * 0.26, t - 0.2 * s, -d * 0.22, 0.85 * s, 1.8 * s, 0.85 * s, WHITE[1]);
      A.box(w * 0.26, t + 1.6 * s, -d * 0.22, 1.05 * s, 0.25 * s, 1.05 * s, BRICK[i % 4]);
      if (K.smoke && !o.cold) K.smoke.push(A.T([w * 0.26, t + 2.2 * s, -d * 0.22]));
    }
    // pots by the door
    if (i % 2) for (const [u, k] of [[-0.42, 0], [0.02, 1]]) { const p = [u * w, 0.2 * s, d * 0.62]; A.skin([A.ring(0.2 * s, p[1], 6, 0, p[0], p[2]), A.ring(0.34 * s, p[1] + 0.5 * s, 6, 0, p[0], p[2])], BRICK[k], ROCK[2], K.D); const g = A.T([p[0], p[1] + 0.75 * s, p[2]]); K.blob(K.D, g[0], g[1], g[2], 0.42 * s, 0.4 * s, 0.42 * s, k ? RED : FIG[1], i + k, 0.2); }
    return A;
  };
  // ---- a wall with three bells in it ----
  const bellWall = (K, x, y, z, ry, s) => {
    const A = at(K, x, y, z, ry);
    A.box(0, -2, 0, 5.4 * s, 6 * s, 1.0 * s, WHITE[0]);
    for (const [u, y0] of [[-1.35, 4], [1.35, 4], [0, 7.1]]) {
      for (const e of [-1, 1]) A.box(u * s + e * 1.0 * s, y0 * s, 0, 0.55 * s, 2.4 * s, 1.0 * s, WHITE[0]);
      A.box(u * s, (y0 + 2.4) * s, 0, 2.6 * s, 0.6 * s, 1.1 * s, WHITE[1]);
      SUNKY.bell(A, u * s, (y0 + 2.2) * s, 0, 0.72 * s);
    }
    A.limb([0, 10.1 * s, 0], [0, 11.6 * s, 0], 0.13 * s, 0.09 * s, BLUE[0], 4);
    return A;
  };
  // ---- black glass: a splinter with n sides, its top cut off on a slant, each facet another dark mirror ----
  const shard = (A, x, z, y0, h, r, n, i, o) => {
    o = o || {};
    const m = o.m || 4,
      tw = (hsh(i, 2) - 0.5) * 0.5,
      P = [...Array(m + 1)].map((_, k) => {
        const t = k / m, rr = r * (1 - (o.tap || 0.42) * Math.pow(t, 1.2));
        return [...Array(n)].map((_, j) => { const a = (j / n) * TAU + tw * t + i; return [x + Math.cos(a) * rr, y0 + h * t + (k === m ? Math.cos(a - i * 2) * rr * (o.cut || 1.5) : 0), z + Math.sin(a) * rr]; });
      });
    A.skin(P, (k, j) => GLASS[hsh(j, i + 5) < 0.2 ? (hsh(k, j) < 0.35 ? 4 : 3) : (j * 2 + (hsh(k, j + i) < 0.3 ? 1 : 0)) % 3], GLASS[3]);
    return P;
  };
  // a tower of it: windows up two sides, a gallery, a spike
  const glassTower = (K, x, y, z, ry, b, h, i, o) => {
    o = o || {};
    const A = at(K, x, y, z, ry),
      n = 6,
      R = yy => b * (1 - 0.34 * Math.pow(clamp(yy / h, 0, 1), 1.3)),
      P = [-3, 0.0001, 0.33, 0.66, 1].map((t, k) => A.ring(k ? R(t * h) : b * 1.1, k ? t * h : -3, n, 0));
    A.skin(P, (k, j) => GLASS[hsh(j, i + 3) < 0.24 ? 3 + (k % 2) : (j + i + (hsh(k, j + i) < 0.3 ? 1 : 0)) % 3], GLASS[1]);
    // edges of bronze, like lead round a window
    for (let j = 0; j < n; j += 2) for (let k = 1; k < 4; k++) A.limb(P[k][j], P[k + 1][j], 0.13, 0.11, BRONZE[(j + k) % 4], 4);
    for (const s of [0, 1, 3, 4]) {
      const a = ((s + 0.5) / n) * TAU, ap = Math.cos(Math.PI / n), c = Math.cos(a), sn = Math.sin(a),
        g = (u, yy, e) => { const r = R(yy) * ap + (e || 0); return [c * r - sn * u, yy, sn * r + c * u]; };
      for (let yy = 2.4 + (s % 2), q = 0; yy < h - 3; yy += 4.1, q++) if (hsh(q, s + i) < 0.78) pane(A, g, 0, yy, 0.95, 1.9, 1, { frame: BRONZE[1], m: 2, col: GLASS[2] });
    }
    // the crown of it: a gallery, and a splinter or a blade that goes on up
    A.skin([A.ring(R(h) * 1.08, h - 0.4, n), A.ring(R(h) * 1.5, h + 0.7, n), A.ring(R(h) * 1.5, h + 1.4, n)], (k, j) => (k ? BRONZE[j % 4] : GLASS[j % 3]), GLASS[0]);
    if (o.top === 'bell') {
      for (let j = 0; j < 6; j += 2) { const p = A.ring(R(h) * 1.05, h + 1.4, n)[j]; A.limb(p, [p[0], h + 6.4, p[2]], 0.24, 0.2, BRONZE[0], 5); }
      SUNKY.bell(A, 0, h + 5.6, 0, R(h) * 0.78, BRONZE[1]);
      A.skin([A.ring(R(h) * 1.35, h + 6.3, n), A.ring(R(h) * 0.7, h + 8.2, n), A.ring(0.1, h + 12.5, n)], (k, j) => GLASS[(j + k) % 4]);
    } else {
      const q = o.blade || 7 + 5 * hsh(i, 4), r = R(h);
      A.skin([[-0.0, 0.62, 0.62], [0.12, 0.8, 0.3], [0.72, 0.62, 0.22], [1, 0.02, 0.02]].map(p => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(e => [e[0] * p[1] * r, h + 1.4 + p[0] * q, e[1] * p[2] * r])), (k, j) => (j % 2 ? GLASS[4] : GLASS[3]));
      A.limb([-r * 1.25, h + 1.4 + q * 0.12, 0], [r * 1.25, h + 1.4 + q * 0.12, 0], 0.28, 0.28, BRONZE[3], 5);
    }
    if (o.flag) {
      const y1 = h * 0.72, a = (0.5 / n) * TAU, r0 = R(y1) * 0.88, F = (u, yy) => [Math.cos(a) * (r0 + 0.5) - Math.sin(a) * u, yy, Math.sin(a) * (r0 + 0.5) + Math.cos(a) * u];
      A.quad(F(-1.1, y1), F(1.1, y1), F(1.0, y1 - 8), F(-1.0, y1 - 8), RED, null);
      A.tri(F(-1.0, y1 - 8), F(1.0, y1 - 8), F(0, y1 - 10), RED, null);
      A.quad(F(-0.4, y1 - 2), F(0.4, y1 - 2), F(0.4, y1 - 5), F(-0.4, y1 - 5), LAMP, null);
      A.limb(F(-1.4, y1 + 0.1), F(1.4, y1 + 0.1), 0.13, 0.13, BRONZE[1], 4);
    }
    return A;
  };
  // ---- an oven: a dome of brick with a mouth of fire. r: how big. ry: the way it looks (+z) ----
  const oven = (K, x, y, z, ry, r, i, o) => {
    o = o || {};
    const A = at(K, x, y, z, ry),
      n = r > 5 ? 16 : 10,
      m = r > 5 ? 7 : 5;
    A.skin([A.ring(r * 1.12, -3, n), A.ring(r * 1.08, 0.5, n)], (k, j) => ROCK[(j + i) % 4], ROCK[2]);
    A.skin([...Array(m + 1)].map((_, k) => { const a = (k / m) * 1.5; return A.ring(Math.cos(a) * r * (1 + 0.03 * Math.sin(a * 2)), 0.4 + Math.sin(a) * r * 0.92, n); }), (k, j) => (o.ice && k >= m - 2 - (hsh(j, 6) < 0.55 ? 1 : 0) - (hsh(j, 9) < 0.25 ? 1 : 0) ? mul(WHITE[0], 0.95 + 0.06 * (j % 2)) : mul((o.cols || BRICK)[(j * 3 + k) % 4], 0.96 + 0.08 * hsh(j, k))), o.ice ? WHITE[0] : BRICK[0]);
    // the mouth: a porch of stone, fire inside
    const w = r * 0.8, h = r * 0.72, zf = r * 1.02,
      f = (u, yy, e) => [u, 0.4 + yy, zf + (e || 0)],
      L = archLine(w * 1.2, h * 1.12, 6);
    for (let k = 0; k < L.length - 1; k++) for (const e of [0.05, -0.12 * r]) A.limb(f(L[k][0], L[k][1], e), f(L[k + 1][0], L[k + 1][1], e), r * 0.1, r * 0.1, k % 2 ? WHITE[1] : BRICK[2], 5);
    fire(A, (u, yy, e) => f(u, yy, (e || 0) - 0.06 * r), w, h);
    A.box(0, -1, zf + r * 0.16, w * 1.5, 1.35, r * 0.34, ASH[2]);
    if (!o.bare) {
      const p = [-r * 0.35, 0, -r * 0.35], c = o.pipe || r * 1.5;
      A.skin([A.ring(r * 0.2, r * 0.5, 7, 0, p[0], p[2]), A.ring(r * 0.15, c, 7, 0, p[0], p[2]), A.ring(r * 0.2, c + 0.1, 7, 0, p[0], p[2]), A.ring(r * 0.2, c + 0.09 * r, 7, 0, p[0], p[2])], (k, j) => (k > 1 ? WHITE[1] : BRICK[(j + k) % 4]), ROCK[3]);
      if (K.smoke) K.smoke.push([...A.T([p[0], c + 0.4, p[2]]), Math.max(1, r * 0.22)]);
    }
    return A;
  };
  // fire behind an arch: bands from dark red to nearly white
  const fire = (A, f, w, h, o) => {
    [[1, 1, 0], [0.82, 0.86, 1], [0.6, 0.68, 2], [0.34, 0.44, 3]].forEach(([a, b, c], k) => {
      const L = archLine(w * a, h * b, 6), m = f(0, h * b * 0.4, 0.06 * k);
      for (let q = 0; q < L.length; q++) { const e = L[(q + 1) % L.length]; A.tri(f(L[q][0], L[q][1], 0.06 * k), f(e[0], e[1], 0.06 * k), m, mul(LAVA[c], 0.94 + 0.1 * hsh(q, k)), null, A.K.LG); }
    });
  };
  // ---- a bowl of fire on a pillar or on three legs. Gives the place of the flame ----
  const bowl = (K, x, y, z, h, r, o) => {
    o = o || {};
    const A = at(K, x, y, z, o.ry || 0);
    if (o.legs) for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; A.limb([Math.cos(a) * r * 1.1, -3.5, Math.sin(a) * r * 1.1], [Math.cos(a) * r * 0.45, h, Math.sin(a) * r * 0.45], 0.14 * r + 0.05, 0.12 * r + 0.04, IRON[k], 5); }
    else for (let k = 0, n = Math.max(2, Math.round(h / (r * 1.5))); k < n; k++) A.skin([A.ring(r * (0.95 - 0.3 * (k / n)), k ? (h * k) / n : -3, 7, k * 0.4), A.ring(r * (0.9 - 0.3 * ((k + 1) / n)), (h * (k + 1)) / n - 0.08, 7, k * 0.4)], (q, j) => ROCK[(j + k) % 4], ROCK[2]);
    A.skin([A.ring(r * 0.42, h - 0.1, 8), A.ring(r * 1.0, h + r * 0.45, 8), A.ring(r * 1.25, h + r * 0.95, 8), A.ring(r * 1.25, h + r * 1.1, 8), A.ring(r * 0.95, h + r * 0.95, 8)], (k, j) => (k > 1 ? BRONZE[3] : BRONZE[(j + k) % 3]));
    const c = A.ring(r * 0.95, h + r * 0.95, 8);
    for (let j = 0; j < 8; j++) A.tri(c[j], c[(j + 1) % 8], [0, h + r * 1.25, 0], LAVA[2 + (j % 2)], null, K.LG);
    const p = A.T([0, h + r * 1.05, 0]);
    if (K.anim) (K.anim.fire = K.anim.fire || []).push([p[0], p[1], p[2], r]);
    return p;
  };
  // ---- the great anvil. Long side along x ----
  const anvil = (A, x, y, z, s) => {
    const q = (w, d, yy, dx) => rnd8(w * s, d * s, y + yy * s, 0.18 * s).map(p => [p[0] + x + (dx || 0) * s, p[1], p[2] + z]);
    A.skin([q(5.2, 3.6, 0), q(5.0, 3.4, 0.7), q(3.0, 1.9, 1.3), q(2.8, 1.7, 2.2), q(4.4, 2.3, 2.9), q(5.4, 2.5, 3.1), q(5.4, 2.5, 4.1)], (k, j) => mul(IRON[(k + j) % 3], k > 4 ? 1.35 : 1), mul(IRON[2], 1.8));
    // the horn, and the heel
    A.skin([[2.6, 1.15, 3.55, 0.55], [4.0, 0.85, 3.65, 0.42], [5.4, 0.12, 3.95, 0.08]].map(p => [...Array(7)].map((_, k) => { const a = (k / 7) * TAU; return [x + p[0] * s, y + (p[2] + Math.sin(a) * p[3]) * s, z + Math.cos(a) * p[1] * s]; })), (k, j) => mul(IRON[(k + j) % 3], 1.25));
    A.box(x - 3.2 * s, y + 3.35 * s, z, 1.3 * s, 0.75 * s, 2.3 * s, mul(IRON[2], 1.3));
  };
  // ---- a fig tree: many grey stems, a wide low crown, figs ----
  const fig = (K, x, y, z, s, i) => {
    for (let k = 0; k < 3; k++) { const a = i + (k / 3) * TAU; K.limb(K.G, [x + Math.cos(a) * 0.2 * s, y - 0.4, z + Math.sin(a) * 0.2 * s], [x + Math.cos(a) * 1.0 * s, y + 1.35 * s, z + Math.sin(a) * 1.0 * s], 0.2 * s, 0.11 * s, ASH[k], 4); }
    K.blob(K.G, x, y + 2.0 * s, z, 1.9 * s, 0.95 * s, 1.8 * s, FIG[i % 4], i, 0.2);
    K.blob(K.G, x + Math.cos(i * 2.1) * 0.9 * s, y + 2.5 * s, z + Math.sin(i * 2.1) * 0.9 * s, 1.1 * s, 0.65 * s, 1.0 * s, FIG[(i + 1) % 4], i + 5, 0.2);
    for (let k = 0; k < 5; k++) { const a = i + k * 1.3; K.blob(K.D, x + Math.cos(a) * 1.75 * s, y + (1.6 + 0.5 * hsh(k, i)) * s, z + Math.sin(a) * 1.7 * s, 0.2 * s, 0.24 * s, 0.2 * s, C('#6a3a66'), k, 0.05); }
  };
  // a heap of black rock
  const crag = (K, x, y, z, r, h, i) => {
    const A = at(K, x, y, z, i), n = 7;
    A.skin([[1.15, -3], [1.0, 0.15 * h], [0.82, 0.5 * h], [0.5, 0.86 * h], [0.16, h]].map((q, k) => A.ring(r * q[0], q[1], n, k * 0.25).map((p, j) => [p[0] * (0.8 + 0.4 * hsh(j, i + k)), p[1] + (k > 1 ? 0.12 * h * (hsh(j, k + i) - 0.5) : 0), p[2] * (0.8 + 0.4 * hsh(j + 4, i))])), (k, j) => mul(hsh(j, k + i) < 0.2 ? RUST[j % 3] : ROCK[(j + k * 2 + i) % 4], 0.92 + 0.18 * hsh(k, j)), ROCK[2]);
  };
  // a mast with boards that say how high the mountain was
  const pole = (K, x, y, z, h, i, n) => {
    const A = at(K, x, y, z, i, 0.03, 0.05);
    A.limb([0, -3, 0], [0, h, 0], 0.17, 0.1, WHITE[0], 5);
    for (let k = 0; k * 1.6 < h - 0.4; k++) A.skin([A.ring(0.2, k * 1.6, 5), A.ring(0.19, k * 1.6 + 0.8, 5)], RED);
    for (let k = 0; k < n; k++) { A.box(0.55, h - 0.9 - k * 1.05, 0.18, 1.9, 0.75, 0.14, WHITE[k ? 2 : 0]); if (k) A.limb([-0.3, h - 0.8 - k * 1.05, 0.28], [1.4, h - 0.3 - k * 1.05, 0.28], 0.06, 0.06, RED, 3); else for (const u of [0.1, 0.5, 0.95]) A.box(u, h - 0.72, 0.27, 0.16, 0.4, 0.04, IRON[1]); }
    A.tri([0, h, 0], [0, h - 0.7, 0], [1.5, h - 0.3, 0.2], RED, null);
  };

  // ---------- out at sea: one of six ----------
  const SEA = ['shard', 'islet', 'bowl', 'hand', 'helm', 'pumice'];
  const sea = (kind, seed, far) => {
    // (from Blender: tools/blender/models/far_seas.py; what follows is the old one)
    const nw = seaPlace('ember ' + (kind === 'bowl' ? (seed % 2 ? 'tripod' : 'pillar') : kind), seed, far);
    if (nw) return nw;
    const o = { r: 2, sit: null, fire: [], glow: null };
    o.mesh = prop(seed, P => {
      const G = new SUNKY.PropGeo(P),
        rg = rng(seed * 29 + 7),
        hexs = c => '#' + new THREE.Color(...c).getHexString(),
        K = { G, limb: (g, a, b, r0, r1, c, n) => P.beam([a, b], u => lerp(r0, r1, u) + 0.004, far ? 3 : n || 4, hexs(c)), blob: (g, x, y, z, rx, ry, rz, c) => far || G.frustum(x, y - ry, z, rx, rx * 0.5, ry * 1.6, 6, c) };
      K.D = G;
      K.LG = { tri() {}, quad() {} }; // (what burns is put there by sea-ambience.js)
      if (kind === 'shard') {
        const A = at(K, 0, 0, 0, rg() * TAU), n = far ? 3 : 5 + Math.floor(rg() * 3), h = 10 + rg() * 11;
        for (let k = 0; k < n; k++) { const a = k * 2.4 + rg(), d = k ? 1.6 + rg() * 2.6 : 0, hh = k ? h * (0.25 + 0.5 * rg()) : h, L = at(K, 0, 0, 0, a, k ? 0.1 + 0.2 * rg() : 0.05, 0); shard(L, d, 0, -3, hh + 3, k ? 0.9 + rg() * 0.7 : 1.9, 5, seed + k, { m: far ? 1 : 3, tap: 0.5 }); }
        if (!far) for (let k = 0; k < 6; k++) { const a = rg() * TAU, d = 3 + rg() * 1.8; crag(K, Math.cos(a) * d, 0, Math.sin(a) * d, 1.3, 1.2 + rg(), k + seed); }
        o.r = 4.4;
      } else if (kind === 'islet') {
        const h = 5 + rg() * 5, r = 5 + rg() * 2.5, A = at(K, 0, 0, 0, rg() * TAU), n = far ? 7 : 11;
        A.skin([[1.25, -3], [1.05, 0.4], [0.78, h * 0.4], [0.48, h * 0.78], [0.34, h]].map((q, k) => A.ring(r * q[0], q[1], n).map((p, j) => [p[0] * (0.86 + 0.28 * hsh(j, seed)), p[1] + (k === 4 ? hsh(j, 3) : 0), p[2] * (0.86 + 0.28 * hsh(j + 2, seed))])), (k, j) => mul(k > 2 ? RUST[j % 3] : ROCK[(j * 3 + k) % 4], 0.92 + 0.16 * hsh(j, k)));
        const T = A.ring(r * 0.3, h - 0.3, n);
        for (let j = 0; j < n; j++) A.tri(T[j], T[(j + 1) % n], [0, h - 0.8, 0], LAVA[1 + (j % 2)], null);
        for (let k = 0; k < (far ? 0 : 4); k++) { const a = rg() * TAU; crag(K, Math.cos(a) * r * 1.2, 0, Math.sin(a) * r * 1.2, 1.6, 1.6, k + seed); }
        o.glow = [0, h + 0.4, 0, r];
        o.r = r + 0.8;
      } else if (kind === 'bowl') {
        const h = 5.5 + rg() * 3, r = 1.5;
        if (!far) for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; crag(K, Math.cos(a) * 2.0, 0, Math.sin(a) * 2.0, 1.4, 1.1 + rg(), k + seed); }
        const p = bowl(K, 0, 0, 0, h, r, { legs: seed % 2 });
        o.fire.push([...p, r]);
        o.r = 3.0;
      } else if (kind === 'hand' || kind === 'helm') {
        // the bronze man who used to walk round these islands and throw stones at ships. He lies where he fell
        const A = at(K, 0, 0, 0, rg() * TAU, 0.14, (rg() - 0.5) * 0.16),
          // (green has run down from the seams, in streaks; the metal shows between)
          bz = (k, j) => { const g = clamp(0.62 - 0.1 * k + 0.75 * (hsh(j, seed) - 0.5), 0.08, 0.85), a = BRONZE[(j * 2) % 4], b = VERDI[j % 3]; return a.map((v, q) => lerp(v * 0.92, b[q] * 0.85, g)); },
          ov = (y, w, d, x) => [...Array(far ? 6 : 10)].map((_, j, L) => { const a = (j / L.length) * TAU; return [(x || 0) + Math.cos(a) * d, y, Math.sin(a) * w]; });
        if (kind === 'hand') {
          A.skin([ov(-4, 2.6, 2.4), ov(2.6, 2.1, 1.9), ov(3.1, 2.9, 2.6), ov(4.2, 2.9, 2.6), ov(4.5, 2.1, 1.8), ov(7, 3.1, 1.7), ov(10.4, 3.6, 1.6), ov(11.6, 3.2, 1.3)], bz, BRONZE[1]);
          for (let f = 0; f < 4; f++) {
            const z = -2.6 + f * 1.72, l = [5.4, 6.6, 6.2, 4.8][f], cu = f === 1 ? 0.1 : 0.55 + 0.2 * f, Q = [[0, 11, z], [0.3, 11 + l * 0.42, z * 1.06], [0.3 + cu * 1.8, 11 + l * 0.78, z * 1.1], [0.3 + cu * 3.8, 11 + l * (1.05 - cu * 0.25), z * 1.1]];
            for (let q = 0; q < 3; q++) { A.limb(Q[q], Q[q + 1], 0.86 - 0.1 * q, 0.8 - 0.1 * q, bz(q, f + 3), 6); if (!far) A.limb([Q[q + 1][0], Q[q + 1][1] - 0.22, Q[q + 1][2]], [Q[q + 1][0], Q[q + 1][1] + 0.22, Q[q + 1][2]], 0.95 - 0.1 * q, 0.95 - 0.1 * q, BRONZE[3], 6); }
          }
          A.limb([0.6, 6.4, 2.6], [1.6, 8.6, 4.9], 1.05, 0.9, bz(1, 2), 6);
          A.limb([1.6, 8.6, 4.9], [2.0, 11.4, 5.4], 0.9, 0.72, bz(2, 3), 6);
          o.sit = A.T([0.6, 18, -0.9]);
          o.r = 3.6;
        } else {
          // his helmet, down to the eyes: a crest, a slit, and somebody's washing
          A.skin([ov(-3, 5.4, 6.0), ov(1.5, 5.6, 6.2), ov(5, 5.4, 6.0), ov(8.2, 4.5, 5.0), ov(10.4, 2.9, 3.2), ov(11.4, 0.8, 0.9)], bz, BRONZE[2]);
          for (const s of [-1, 1]) { A.quad([5.95, 2.4, s * 0.9], [4.7, 2.2, s * 3.9], [4.6, 3.9, s * 4.1], [5.85, 3.6, s * 0.9], GLASS[2], [0, 3, 0]); A.quad([6.45, 2.4, s * 0.9], [5.2, 2.0, s * 3.9], [5.1, 2.4, s * 4.0], [6.4, 2.7, s * 0.9], BRONZE[3], [0, 3, 0]); }
          A.skin([[6.7, -2], [6.9, 2], [6.6, 5.6]].map(q => [[q[0], q[1], -0.75], [q[0] + 0.7, q[1], 0], [q[0], q[1], 0.75], [q[0] - 1.6, q[1], 0]]), BRONZE[3]);
          const m = far ? 5 : 11, cr = (k, r) => { const a = 0.35 + (k / m) * 2.5; return [Math.cos(a) * r * 0.72 - 0.3, 1.9 + Math.sin(a) * r, 0]; };
          for (let k = 0; k < m; k++) for (const s of [-1, 1]) A.quad(cr(k, 9.4), cr(k + 1, 9.4), cr(k + 1, 13.2 + 0.5 * (k % 2)), cr(k, 13.2 + 0.5 * (k % 2)), mul(RED, k % 2 ? 0.75 : 0.95), [0, 6, s * -9]);
          for (let k = 0; k < m; k++) A.limb(cr(k, 9.7), cr(k + 1, 9.7), 0.55, 0.55, BRONZE[3], 5);
          o.sit = A.T([0, 14.9, 0]);
          o.r = 6.8;
        }
      } else {
        // a raft of pumice: stones that float
        const n = far ? 9 : 30;
        for (let k = 0; k < n; k++) { const a = rg() * TAU, d = Math.sqrt(rg()) * 11, s = (far ? 1.1 : 0.5) + rg() * 1.0, c = mul(ASH[k % 3], 1.45), x = Math.cos(a) * d * 1.5, z = Math.sin(a) * d; G.frustum(x, -0.5 * s, z, s * 0.9, s, s * 0.7, 6, mul(c, 0.8), { rot: k, sx: 1 + 0.4 * rg() }); G.frustum(x, 0.2 * s, z, s * 0.98, s * 0.45, s * 0.42, 6, c, { rot: k }); }
        o.r = 0;
      }
    });
    return o;
  };
  return { C, mul, hsh, LAVA, ROCK, RUST, ASH, WHITE, BLUE, DOOR, BRONZE, VERDI, IRON, GLASS, WOOD, BRICK, BREAD, SULF, POOL, FIG, RED, LAMP, rnd8, mount, lava, cracks, cube, bellWall, shard, glassTower, oven, fire, bowl, anvil, fig, crag, pole, SEA, sea };
})();

// ---------- the islands ----------
function* emberIsle(kind, K) {
  let G = K.G;
  const W = EMBERY,
    { C, mul, hsh, LAVA, ROCK, RUST, ASH, WHITE, BLUE, BRONZE, IRON, WOOD, BRICK, BREAD, SULF, POOL } = W,
    at = SUNKY.at,
    K0 = K,
    // (on: what comes now is only said, not built: a model from Blender stands there. islands/great-parts.js)
    hush = on => { K = on ? greatNul(K0) : K0; G = K.G; },
    { R, thc, HX, HZ, rA, topY, limb, blob, seed } = K,
    rg = rng(seed * 317 + 67),
    ux = Math.cos(thc),
    uz = Math.sin(thc),
    vx = -uz,
    vz = ux,
    pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r],
    pl = (al, ac) => [ux * al + vx * ac, uz * al + vz * ac],
    jetNear = (x, z, m) => {
      const J = K.JET();
      if (!J) return false;
      const al = x * Math.cos(J.ja) + z * Math.sin(J.ja),
        sd = Math.abs(-x * Math.sin(J.ja) + z * Math.cos(J.ja));
      return al > J.r0j - 8 && al < J.r0j + J.jl + 18 && sd < m;
    },
    full = [],
    taken = (x, z, r) => full.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r) || jetNear(x, z, r + 3),
    put = (x, z, r) => full.push([x, z, r]),
    dry = (x, z, m) => Math.hypot(x, z) < rA(Math.atan2(z, x)) - m,
    lmark = (x, z, r, name, id) => K.lms.push({ x, z, r, name, id }),
    face = (x, z) => { const p = pl(rA(thc) * 0.9, 0); return Math.atan2(p[1] - z, p[0] - x) - Math.PI / 2; },
    // white houses wherever there is room
    homes = (n, s0, s1, o) => {
      o = o || {};
      const L = [];
      for (let t = 0; t < 900 && L.length < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.3),
          s = s0 + rg() * (s1 - s0);
        if (!dry(x, z, o.m || 4) || taken(x, z, 3.5 * s) || (o.ok && !o.ok(x, z))) continue;
        W.cube(K, x, topY(x, z), z, face(x, z) + (rg() - 0.5) * 0.5, s, L.length + (seed % 5), { cold: L.length % 2 });
        put(x, z, 3.1 * s);
        L.push([x, z]);
      }
      return L;
    },
    // black rocks, tufts of dry grass, cushions of thyme
    scrub = n => {
      for (let t = 0, k = 0; t < 500 && k < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.25);
        if (!dry(x, z, 2) || taken(x, z, 0.8)) continue;
        const s = 0.6 + rg() * 0.8;
        if (k % 3 === 0) blob(G, x, topY(x, z) + 0.2 * s, z, 1.2 * s, 0.8 * s, 1.0 * s, ROCK[k % 4], k, 0.28);
        else blob(K.D, x, topY(x, z) + 0.1, z, 1.1 * s, 0.5 * s, 1.0 * s, [C('#a8905a'), C('#7d8a4a'), C('#8a6a86')][k % 3], k, 0.25);
        k++;
      }
    },
    // rocks at the foot, all round but not at the landing
    skirt = function* (n, h) {
      for (let k = 0; k < n; k++) {
        const a = thc + 0.62 + ((k + 0.5 * hsh(k, 4)) / n) * (TAU - 1.24), [x, z] = pol(a, rA(a) + 0.5 + 2 * hsh(k, 2));
        if (jetNear(x, z, 6)) continue;
        W.crag(K, x, 0, z, 2.6 + 2.8 * hsh(k, 6), h * (0.4 + 0.8 * hsh(k, 9)), k);
        if (k % 6 === 5) yield 0;
      }
    },
    steam = (x, y, z, s) => K.smoke.push([x, y, z, s]),
    fireAt = (x, y, z, s) => (K.anim.fire = K.anim.fire || []).push([x, y, z, s]);

  if (kind === 'ash' || kind === 'bread') put(HX, HZ, 7); // (a windmill stands there: half buried, or grinding for the ovens)
  if (kind === 'forge') {
    yield 'ember: the mountain with a face';
    // ---- the mountain stands behind the bay. A: along x to the landing, its middle on the mountain's ----
    const c0 = -R * 0.43, cx = ux * c0, cz = uz * c0, y0 = topY(cx + ux * 22, cz + uz * 22) - 1.5, H = 66,
      NEW = great('great forge'),
      M = W.mount(NEW ? greatNul(K) : K, cx, cz, y0 - 1, H, a => { const c = Math.cos(a - thc); return c > 0 ? lerp(38, 25, c) : lerp(38, 32, -c); }, { rim: 9.5, n: 28, m: 10, pw: 1.25, gul: 0.1, s: 4, jag: 0.07 }),
      A = at(K, cx, y0, cz, thc);
    put(cx, cz, 34);
    lmark(cx, cz, 30, 'the Forge-Father', 'forgefather');
    yield 0;
    if (NEW) {
      // (from Blender: the mountain, his face, the fire in it)
      greatSet(K, 'great forge', cx, y0, cz, thc - Math.PI / 2);
      const p = A.T([24.5, 6, 0]);
      K.big(p[0], p[1], p[2], 13);
    } else {
    // ---- his head comes out of the slope ----
    const Hd = [[-3, 21, 23], [8, 20, 22.6], [18, 18, 22], [25, 16.4, 21.2], [31, 15.6, 20], [37, 16.4, 18.4], [42, 16, 16.6], [48, 12.5, 12.6], [54, 7, 8]],
      fr = y => { for (let k = 1; k < Hd.length; k++) if (y <= Hd[k][0]) return lerp(Hd[k - 1][2], Hd[k][2], (y - Hd[k - 1][0]) / (Hd[k][0] - Hd[k - 1][0])); return 8; };
    A.skin(Hd.map(([y, w, f], k) => [[f - 7, -w], [f - 1.8, -w * 0.66], [f, -w * 0.24], [f, w * 0.24], [f - 1.8, w * 0.66], [f - 7, w], [-1, w * 0.8], [-1, -w * 0.8]].map(p => [p[0] + (hsh(k, p[1]) - 0.5) * 0.9, y, p[1]])), (k, i) => mul(hsh(i, k + 2) < 0.2 ? RUST[(i + k) % 3] : ROCK[(i * 3 + k) % 4], 1.06 + 0.14 * hsh(k, i)), ROCK[2]);
    // the mouth: the furnace
    const mw = 15, mh = 17.5, fm = (u, yy, e) => [23.4 + (e || 0), yy, -u], L = SUNKY.archLine(mw * 1.08, mh * 1.05, 8);
    W.fire(A, fm, mw, mh);
    for (let k = 0; k < L.length - 1; k++) for (const [e, r, c] of [[1.9, 1.25, BRONZE], [0.4, 1.35, IRON]]) A.limb(fm(L[k][0], L[k][1], e), fm(L[k + 1][0], L[k + 1][1], e), r, r, c[k % c.length], 5);
    for (let k = -2; k <= 2; k++) A.limb(fm(k * 2.7, -1, 1.2), fm(k * 2.7, 4.6 + (k % 2 ? 0.8 : 0), 1.2), 0.34, 0.26, IRON[(k + 2) % 3], 5); // (teeth: the bars of the grate)
    A.limb(fm(-7.4, 3.2, 1.2), fm(7.4, 3.2, 1.2), 0.32, 0.32, IRON[1], 5);
    {
      const p = A.T([24.5, 6, 0]);
      K.big(p[0], p[1], p[2], 13);
    }
    // the nose
    const n = (y, o, w) => [[fr(y) - 1, y, -w], [fr(y) + o, y - 0.4 * o, -w * 0.42], [fr(y) + o, y - 0.4 * o, w * 0.42], [fr(y) - 1, y, w]];
    A.skin([n(27, 3.6, 3.5), n(29, 4.6, 3.5), n(33, 3.2, 2.2), n(39, 1.6, 1.6)], (k, i) => mul(ROCK[(i + k) % 4], 1.24), ROCK[0]);
    // the eyes: two fires under a heavy brow, a little angry, not at you
    for (const s of [-1, 1]) {
      const e = (z, y, o) => [fr(y) - 1.1 - 0.11 * Math.abs(z) + (o || 0), y, s * z],
        E = [[2.9, 33.2], [6.2, 32.4], [9.9, 34.2], [9.4, 36.6], [5.4, 35.6]],
        q = (k, sc, o) => { const m = [6.6, 34.4]; return e(m[0] + (E[k][0] - m[0]) * sc, m[1] + (E[k][1] - m[1]) * sc, o); };
      for (let k = 0; k < 5; k++) {
        const j = (k + 1) % 5;
        A.tri(q(k, 1.4, 1.0), q(j, 1.4, 1.0), e(6.6, 34.4, 1.0), ROCK[3], [0, 34, 0]);
        A.tri(q(k, 1.0, 1.2), q(j, 1.0, 1.2), e(6.6, 34.4, 1.3), LAVA[1], null, K.LG);
        A.tri(q(k, 0.6, 1.4), q(j, 0.6, 1.4), e(6.6, 34.4, 1.5), LAVA[3], null, K.LG);
      }
      // brow, cheek, moustache, beard
      A.skin([[1.4, 37.0, 1.6, 2.1], [6, 38.6, 2.5, 2.7], [11, 40.8, 2.2, 2.4], [15.6, 42.4, 0.5, 0.9]].map(([z, y, r, o]) => [...Array(6)].map((_, k) => { const a = (k / 6) * TAU; return [fr(y) - 0.7 - 0.13 * z + Math.cos(a) * o, y + Math.sin(a) * r, s * z]; })), (k, i) => mul(ROCK[(i + k) % 4], 0.86), ROCK[1]);
      WITCHY.tube(G, [[24.4, 24.6, s * 0.8], [25.8, 23.8, s * 5], [25.0, 21.4, s * 10], [22.8, 16.4, s * 14.6], [21.8, 12.4, s * 18.4]].map(p => A.T(p)), 9, t => 2.7 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.3 + 0.66 * t)), 0.8) + 0.25, [ASH[0], ASH[2], ASH[1]], 7, { kn: 0.09, s: 3 });
      for (let k = 0; k < 6; k++) {
        const z = 9.6 + k * 2.5, y1 = [19.4, 18.4, 17.4, 18.4, 21.4, 25.4][k];
        WITCHY.tube(G, [[21.6 - k * 1.0, y1, s * (z - 0.6)], [24.8 - k * 1.35, y1 * 0.66, s * z], [25.6 - k * 1.5, y1 * 0.3, s * (z + 0.5)], [26.6 - k * 1.55, -1.5, s * (z + 0.2 + 0.7 * Math.sin(k * 2))]].map(p => A.T(p)), 7, t => 1.95 - 0.95 * t * t, [ASH[(k + 1) % 4], ASH[(k + 2) % 4], ASH[0]], 6, { kn: 0.1, s: k * 5 + 1 });
      }
      yield 0;
    }
    }
    // ---- his hair burns ----
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, p = M(a, 0.985, -2); fireAt(lerp(p[0], cx, 0.3), p[1] - 1, lerp(p[2], cz, 0.3), 3.5 + 1.6 * hsh(k, 3)); }
    fireAt(cx, y0 + H * 0.95, cz, 6.2);
    if (!NEW) W.cracks(K, M, 13, { a0: thc, w: 0.75, skip: a => Math.abs(wrapA(a - thc)) < 0.5 });
    if (!NEW) for (const s of [-1, 1]) W.lava(K, [...Array(12)].map((_, k) => M(thc + s * (0.72 + 0.05 * Math.sin(k * 1.3)), 0.97 - 0.86 * (k / 11), 0.1)), t => 1.3 + 1.1 * t);
    yield 0;
    // ---- the stream out of his mouth, to the left of the quay, and into the sea ----
    {
      const P = [];
      let end = null;
      for (let k = 0; k <= 22; k++) {
        const t = k / 22, al = 24.5 + 26 * t, ac = -12.5 * smooth(0, 0.42, t) - 2.5 * t, p = A.T([al, 0, ac]), d = dry(p[0], p[2], 0.5);
        P.push([p[0], d ? topY(p[0], p[2]) + 0.3 : Math.max(-1, topY(p[0], p[2]) - (k - (end || k)) * 3), p[2]]);
        if (!d && end === null) end = k;
        if (end !== null && k > end + 1) break;
      }
      W.lava(K, P, 3.6);
      const e = P[P.length - 1];
      for (const [q, s] of [[0, 3.2], [1.6, 2.4], [-1.6, 2.2]]) steam(e[0] + vx * q, 0.6, e[2] + vz * q, s);
      K.solid(e[0], e[2]);
      P.forEach(p => put(p[0], p[2], 3));
      lmark(e[0], e[2], 5, 'where the fire meets the sea', 'firefall');
    }
    // ---- to the right of it the anvil and the hammer ----
    {
      let al = 34, p = A.T([al, 0, 15]);
      for (; al > 28 && !dry(p[0], p[2], 6); al -= 1) p = A.T([al, 0, 15]);
      const y = topY(p[0], p[2]), B2 = at(K, p[0], y, p[2], thc + Math.PI / 2);
      if (!greatSet(K, 'great anvil', p[0], y, p[2], thc + Math.PI / 2)) {
      B2.skin([W.rnd8(17, 12, -4, 2), W.rnd8(16, 11, 1.0, 2)], (k, i) => ROCK[i % 4], ASH[1]);
      W.anvil(B2, 0, 1.0, 0, 1.75);
      // what is being made: a red-hot anchor for somebody's ship
      B2.limb([-5.4, 8.4, 0], [4.4, 8.4, 0], 0.42, 0.42, LAVA[2], 5, K.LG);
      for (const s of [-1, 1]) B2.limb([4.4, 8.4, 0], [2.6, 8.5, s * 2.6], 0.42, 0.18, LAVA[1], 5, K.LG);
      // the trestle for the hammer, up the slope from the anvil (B2's -z is inland... its +z looks out to sea)
      for (const s of [-1, 1]) { limb(G, B2.T([s * 2.3, -3, 9.5]), B2.T([s * 1.5, 13.4, 9.5]), 0.75, 0.55, WOOD[1], 6); limb(G, B2.T([s * 2.3, -3, 13]), B2.T([s * 1.5, 12.6, 9.8]), 0.5, 0.45, WOOD[3], 5); }
      limb(G, B2.T([-2.2, 12.9, 9.5]), B2.T([2.2, 12.9, 9.5]), 0.5, 0.5, IRON[0], 7);
      }
      const h = B2.T([0, 12.9, 9.5]);
      K.anim.hammer = [h[0], h[1], h[2], thc + Math.PI / 2, y + 8.6];
      put(p[0], p[2], 11);
      for (const u of [10, 18, 26]) { const v = A.T([al + u, 0, 15 - u * 0.2]); put(v[0], v[2], 7); } // (nobody builds in front of it)
      const q = B2.T([0, 0, 10]);
      put(q[0], q[2], 6);
      lmark(p[0], p[2], 9, 'the great anvil', 'anvil');
    }
    yield 0;
    // ---- the bowls of fire on both horns of the bay ----
    let ta = thc + 0.6, tb = thc - 0.6;
    for (let a = thc + 0.35; a < thc + 1.15; a += 0.02) if (rA(a) > rA(ta)) ta = a;
    for (let a = thc - 1.15; a < thc - 0.35; a += 0.02) if (rA(a) > rA(tb)) tb = a;
    for (const [i, a] of [ta, tb].entries()) {
      const [x, z] = pol(a, rA(a) - 8), y = topY(x, z);
      W.bowl(K, x, y, z, 17, 3.4, { ry: a });
      put(x, z, 5);
      lmark(x, z, 4, i ? 'the left-hand fire' : 'the right-hand fire', 'fire' + i);
    }
    // ---- the town: white, up both arms of the bay ----
    const L2 = homes(30, 1.05, 1.45, { m: 4 });
    yield 0;
    // smithies: a chimney and an open door of fire, among the houses
    for (let t = 0, k = 0; t < 200 && k < 4; t++) { const [x, z] = pol(rg() * TAU, R * (0.5 + 0.7 * rg())); if (!dry(x, z, 5) || taken(x, z, 4.5)) continue; W.oven(K, x, topY(x, z), z, face(x, z), 3.5, k, { pipe: 11 }); put(x, z, 4); k++; }
    yield* skirt(34, 7);
    // (the ships that wait for their anchors)
    for (const [al, ac, a] of [[R * 0.6, -10, 1], [R * 0.74, 10, 2.2]]) { const p = pl(al, ac); if (!dry(p[0], p[1], -4) && !jetNear(p[0], p[1], 5)) K.boat(p[0], p[1], a); }
    scrub(30);
  } else if (kind === 'glass') {
    yield 'ember: towers of black glass';
    // ---- one great blade in the middle, the others round it ----
    const cx = HX * 0.25, cz = HZ * 0.25, T = [];
    const tw = (x, z, b, h, i, o) => { const y = topY(x, z); T.push([x, y, z, b, h, W.glassTower(K, x, y, z, hsh(i, 1) * 6, b, h, i, o)]); put(x, z, b + 1); };
    tw(cx, cz, 6.6, 42, 1, { blade: 21, flag: 1 });
    lmark(cx, cz, 9, 'the Blade', 'blade');
    yield 0;
    for (let k = 0; k < 6; k++) { const a = thc + 0.55 + (k / 6) * TAU, [x, z] = [cx + Math.cos(a) * 17, cz + Math.sin(a) * 17]; tw(x, z, 3.9 + hsh(k, 2), 19 + 15 * hsh(k, 6), k + 2, { top: k % 3 === 1 ? 'bell' : 0, flag: k % 2 }); yield 0; }
    for (let k = 0; k < 8; k++) { const a = thc + 0.42 + (k / 8) * TAU, d = rA(a) - 8, [x, z] = pol(a, d); if (taken(x, z, 4)) continue; tw(x, z, 2.7 + 0.7 * hsh(k, 3), 9 + 11 * hsh(k, 8), k + 9, { top: k % 4 === 2 ? 'bell' : 0 }); if (k % 2) yield 0; }
    // bridges from tower to tower
    for (let k = 1; k < 7; k++) {
      const a = T[k], b = T[k === 6 ? 1 : k + 1], c = T[0];
      for (const [p, q, f] of [[a, b, 0.62], [a, c, 0.45]]) {
        if (f < 0.5 && k % 2) continue;
        const y = Math.min(p[1] + p[4], q[1] + q[4]) * f + 3, d = Math.atan2(q[2] - p[2], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[2] - p[2]), B2 = at(K, p[0], y, p[2], d);
        B2.box(l / 2, -0.5, 0, l - p[3] - q[3] + 2.4, 0.5, 1.7, BRONZE[k % 4]);
        for (const s of [-1, 1]) { B2.limb([p[3] - 1, 1.0, s * 0.8], [l - q[3] + 1, 1.0, s * 0.8], 0.09, 0.09, IRON[2], 4); for (let j = 0; j < 5; j++) { const u = lerp(p[3], l - q[3], (j + 0.5) / 5); B2.limb([u, 0, s * 0.8], [u, 1.0, s * 0.8], 0.07, 0.07, IRON[2], 3); } }
      }
    }
    yield 0;
    // ---- raw glass, coming up through the rock everywhere ----
    for (let k = 0; k < 16; k++) {
      const a = thc + 0.55 + (k / 16) * (TAU - 1.1), [x, z] = pol(a, rA(a) + (k % 3 ? 2.5 : -2)), S = at(K, x, 0, z, a, 0.18 + 0.2 * hsh(k, 4), 0.1);
      if (jetNear(x, z, 6)) continue;
      for (let j = 0; j < 4; j++) W.shard(S, j ? Math.cos(j * 2.2) * 2 : 0, j ? Math.sin(j * 2.2) * 2 : 0, -3, (j ? 5 : 9) + 7 * hsh(j, k), j ? 1.0 : 1.7, 5, k * 4 + j, { m: 2, tap: 0.55 });
      if (k % 4 === 3) yield 0;
    }
    // ---- white houses at their feet; blades for sale on a rack by the landing ----
    homes(9, 0.95, 1.2, { m: 4 });
    for (const da of [-0.36, 0.38]) { const [x, z] = pol(thc + da, rA(thc + da) - 6); if (taken(x, z, 1)) continue; const B2 = at(K, x, topY(x, z), z, thc - Math.PI / 2); for (const y of [1.0, 3.0]) B2.limb([-3, y, 0], [3, y, 0], 0.13, 0.13, WOOD[1], 4); for (const u of [-3, 3]) B2.limb([u, -1, 0], [u, 3.8, 0], 0.17, 0.15, WOOD[3], 5); for (let k = 0; k < 7; k++) { const u = -2.6 + k * 0.87; B2.skin([[0.4, 0.05], [1.0, 0.2], [3.4, 0.17], [3.5, 0.17]].map(q => [[u - q[1], q[0], 0.25], [u, q[0], 0.36], [u + q[1], q[0], 0.25], [u, q[0], 0.18]]), W.GLASS[3 + (k % 2)]); B2.box(u, 3.5, 0.27, 0.8, 0.15, 0.2, BRONZE[3]); B2.box(u, 3.6, 0.27, 0.16, 0.7, 0.16, W.RED); } put(x, z, 3.5); }
    for (const da of [-0.62, 0.62]) { const [x, z] = pol(thc + da, rA(thc + da) - 4); if (!taken(x, z, 1)) { W.bowl(K, x, topY(x, z), z, 6, 1.5); put(x, z, 2); } }
    scrub(20);
  } else if (kind === 'thera') {
    yield 'ember: the broken ring';
    // ---- cliffs in bands, all round but for the breach ----
    const N = 34, gap = 0.62, BAND = [ROCK[3], ROCK[0], C('#8a4a3a'), C('#a8604a'), C('#d8c4a4'), C('#5a4a4c'), C('#b06a4c'), C('#e6d6ba')],
      m = BAND.length, sec = k => thc + gap + (k / N) * (TAU - 2 * gap), hh = k => { const t = Math.abs((k / N) * 2 - 1); return (27 - 15 * Math.pow(t, 3.2)) * (0.9 + 0.2 * hsh(k >> 1, 5)); },
      ro = a => rA(a) - 1.0, ri = a => R * 0.5 * (1 + 0.07 * Math.sin(a * 3 + 1));
    const wall = (k, q, side) => { const a = sec(k), h = hh(k), t = q / m, w = 0.6 * (hsh(q, k) - 0.5), r = side > 0 ? ro(a) - 4.2 * t + w : ri(a) + 3.6 * t + w, p = pol(a, r); return [p[0], lerp(-3, h, t), p[1]]; },
      mid = k => { const a = sec(k + 0.5), p = pol(a, (ro(a) + ri(a)) / 2); return [p[0], 8, p[1]]; };
    hush(greatSet(K, 'great thera', 0, 0, 0, thc - Math.PI / 2));
    for (let k = 0; k < N; k++) {
      for (const s of [1, -1]) for (let q = 0; q < m; q++) G.quad(wall(k, q, s), wall(k + 1, q, s), wall(k + 1, q + 1, s), wall(k, q + 1, s), mul(BAND[q], 0.93 + 0.14 * hsh(k, q + s)), mid(k));
      G.quad(wall(k, m, 1), wall(k + 1, m, 1), wall(k + 1, m, -1), wall(k, m, -1), k % 3 ? C('#b7a184') : C('#a4946c'), [mid(k)[0], -40, mid(k)[2]]);
      if (k % 6 === 5) yield 0;
    }
    for (const k of [0, N]) for (let q = 0; q < m; q++) { const p = mid(k ? N - 1 : 0); G.quad(wall(k, q, 1), wall(k, q, -1), wall(k, q + 1, -1), wall(k, q + 1, 1), mul(BAND[q], 0.96), p); }
    hush();
    for (let k = 0; k < N; k++) { const a = sec(k + 0.5), p = pol(a, (ro(a) + ri(a)) / 2); put(p[0], p[1], 7); }
    lmark(...pol(thc + Math.PI, R * 0.75), 14, 'the broken ring', 'ring');
    // ---- the lake: warm, milky green, steaming; steps of it run out through the breach ----
    const yl = topY(0, 0) + 1.1, n = 30;
    for (const [r0, r1, c, y] of [[0, 0.62, POOL[2], 0], [0.62, 0.88, POOL[0], 0], [0.88, 1.03, C('#a6e0cc'), 0]]) for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 1) / n) * TAU, q = (t, r) => { const p = pol(t, ri(t) * r * (Math.abs(wrapA(t - thc)) < 0.62 ? 0.96 : 1.05)); return [p[0], yl + y, p[1]]; }; G.quad(q(a, r0), q(b, r0), q(b, r1), q(a, r1), mul(c, 0.96 + 0.08 * hsh(k, r1 * 9)), [0, -90, 0]); }
    for (let k = -5; k <= 5; k++) { const a = thc + k * 0.115, p = pol(a, ri(a) * 0.98), A = at(K, p[0], yl - 1.6, p[1], a); if (Math.abs(k) < 1 && 0) continue; A.box(0, 0, 0, 2.0, 1.9 + 0.5 * hsh(k, 2), 3.2, ROCK[(k + 5) % 4]); }
    for (let k = 0; k < 5; k++) { const a = rg() * TAU, p = pol(a, R * 0.3 * rg() + 4); steam(p[0], yl, p[1], 2.0 + rg()); }
    put(0, 0, R * 0.52);
    // ---- the small one in the middle, that is sometimes too warm ----
    { const p = pl(-4, 0), M = W.mount(greatSet(K, 'great smallone', p[0], yl - 1, p[1], thc - Math.PI / 2) ? greatNul(K) : K, p[0], p[1], yl - 1, 13, () => 9, { rim: 2.4, n: 14, m: 5, pw: 1.3, gul: 0.12, s: 6 }); W.cracks(K, M, 7, { w: 1.3 }); K.smoke.push([p[0], yl + 13.4, p[1], 2.2]); fireAt(p[0], yl + 11.4, p[1], 1.9); lmark(p[0], p[1], 7, 'the small one', 'smallone'); }
    yield 0;
    // ---- the village, along the rim, shoulder to shoulder, looking in ----
    let i = 0;
    for (let k = 2; k < N - 2; k += 1) {
      const a = sec(k + 0.5), h = Math.min(hh(k), hh(k + 1)), row = hsh(k, 14) < 0.62 ? 2 : 1;
      if (hsh(k, 12) < 0.12) continue;
      for (let j = 0; j < row; j++) { const p = pol(a, ri(a) + 5.4 + j * 5.0); if (Math.hypot(...p) > ro(a) - 5) continue; W.cube(K, p[0], h - 0.4, p[1], a + Math.PI / 2 + (j ? 0 : 0), 0.92 + 0.22 * hsh(k, j), i++, { cold: 1 }); }
      if (k % 4 === 3) yield 0;
    }
    { const k = Math.round(N * 0.5), a = sec(k), p = pol(a, (ri(a) + ro(a)) / 2 + 2); W.bellWall(K, p[0], hh(k) + 3, p[1], a + Math.PI / 2, 1.3); }
    // stairs that go to and fro down the inner wall to the water, white
    for (const [k0, dir] of [[6, 1], [N - 7, -1]]) for (let j = 0; j < 26; j++) { const leg = Math.floor(j / 9), f = (j % 9) / 9, k = k0 + dir * (leg % 2 ? 2.6 * (1 - f) : 2.6 * f), t = 1 - j / 26, a = sec(k), y = lerp(yl, hh(k0) - 0.6, t), p = pol(a, ri(a) + 3.6 * (y + 3) / (hh(k0) + 3) - 0.9); K.G.box(p[0], y - 0.9, p[1], 2.3, 1.0, 1.7, WHITE[j % 2], a); }
    // the huts by the breach, where you leave your shoes
    homes(4, 0.9, 1.05, { m: 3 });
    yield* skirt(20, 5);
  } else if (kind === 'ash') {
    yield 'ember: the village under the ash';
    // ---- dunes of ash, with what they lie on ----
    const dune = (x, z, r, h, ry, i) => { const A = at(K, x, topY(x, z) - 1, z, ry), nn = 16, sh = k => 1 + 0.12 * Math.sin(k * 1.1 + i); A.skin([[1, 0, 0], [0.82, 0.34, 0.05], [0.58, 0.72, 0.1], [0.3, 0.95, 0.16], [0.08, 1, 0.2]].map(q => A.ring(1, 0, nn).map((p, k) => [(p[0] * q[0] * 1.35 + q[2]) * r * sh(k), h * q[1] + 0.02, p[2] * q[0] * r * sh(k)])), (k, j) => mul(ASH[(j + k) % 3], 1.02 + 0.1 * (j > 8 ? 1 : 0) + 0.06 * hsh(j, k)), ASH[2]); };
    const cx = HX * 0.55, cz = HZ * 0.55;
    dune(cx, cz, 17, 10.5, thc + 1.2, 1);
    dune(cx + vx * 15, cz + vz * 15, 11, 6.5, thc + 1.7, 2);
    dune(cx - vx * 16 + ux * 3, cz - vz * 16 + uz * 3, 10, 5.4, thc + 0.9, 3);
    // the tower with its clock stopped, the roofs, the top half of a windmill
    {
      const y = topY(cx, cz), A = at(K, cx - vx * 3, y + 5, cz - vz * 3, thc - Math.PI / 2 + 0.25, 0.1, 0.05), b = 2.7;
      A.skin([W.rnd8(b * 2, b * 2, -5, 0.5), W.rnd8(b * 1.92, b * 1.92, 13.5, 0.5)], (k, j) => WHITE[j % 2], null);
      A.skin([W.rnd8(b * 2.3, b * 2.3, 13.5, 0.5), W.rnd8(b * 2.3, b * 2.3, 14.3, 0.5)], WHITE[2], WHITE[1]);
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) A.box(p * b * 0.72, 14.3, q * b * 0.72, 1.1, 3.6, 1.1, WHITE[0]);
      SUNKY.bell(A, 0, 17.4, 0, 1.35, BRONZE[1]);
      A.box(0, 17.9, 0, b * 2.1, 0.7, b * 2.1, WHITE[1]);
      A.skin([...Array(6)].map((_, k) => { const a = (k / 5) * 1.45; return A.ring(Math.cos(a) * b * 0.98, 18.6 + Math.sin(a) * b, 10); }), (k, j) => BLUE[(j % 2) + (k > 2 ? 2 : 0)], BLUE[2]);
      const f = (u, yy, e) => [u, yy, b * 0.97 + (e || 0)], c = f(0, 9.8, 0.15), D = [...Array(12)].map((_, k) => f(Math.cos((k / 12) * TAU) * 1.55, 9.8 + Math.sin((k / 12) * TAU) * 1.55, 0.12));
      for (let k = 0; k < 12; k++) A.tri(D[k], D[(k + 1) % 12], c, C('#efe2b8'), [0, 9.8, 0]);
      A.limb(c, f(0.0, 11.0, 0.3), 0.1, 0.07, IRON[1], 4);
      A.limb(c, f(-0.75, 9.3, 0.3), 0.1, 0.07, IRON[1], 4);
      lmark(cx, cz, 10, 'the buried village', 'buried');
      put(cx, cz, 17);
      put(cx + vx * 15, cz + vz * 15, 11);
      put(cx - vx * 16, cz - vz * 16, 10);
    }
    for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU + 0.3, d = 9 + 4 * hsh(k, 4), x = cx + Math.cos(a) * d * (k % 2 ? 1.2 : 0.9), z = cz + Math.sin(a) * d; const S = W.cube(K, x, topY(x, z) + 3.2 - 2.2 * hsh(k, 5), z, face(x, z) + (hsh(k, 7) - 0.5), 1.05, k + 1, { kind: [0, 2, 4, 2, 0][k % 5], cold: k % 3 }); if (k % 3 === 2) yield 0; void S; }
    yield 0;
    // ---- the figs: each tree in a hollow, a half ring of stones against the wind, row upon row ----
    const g = 6.6, m = Math.ceil((R * 1.4) / g);
    let f = 0;
    for (let q = -m; q <= m; q++) for (let p = -m; p <= m; p++) {
      const al = p * g + (q & 1) * g * 0.5, ac = q * g * 0.87, [x, z] = pl(al, ac);
      if (!dry(x, z, 4.4) || taken(x, z, 2.3)) continue;
      const y = topY(x, z), A = at(K, x, y, z, thc + 1.35);
      A.skin([A.ring(2.75, 0.1, 9), A.ring(1.6, 0.16, 9)], ROCK[1], ROCK[3]);
      for (let k = 0; k < 7; k++) { const t = -0.4 + (k / 6) * 3.5, s = 0.55 + 0.25 * hsh(k, f); A.box(Math.cos(t) * 2.85, -0.3, Math.sin(t) * 2.85, 0.95, 1.1 + 0.5 * s, 0.95, ROCK[(k + f) % 4]); }
      W.fig(K, x, y + 0.1, z, 0.95 + 0.25 * hsh(f, 3), f);
      put(x, z, 2.6);
      if (++f % 8 === 0) yield 0;
    }
    lmark(...pl(R * 0.35, 0), 8, 'the fig walls', 'figs');
    // ---- the farm by the landing, figs drying on racks ----
    for (const da of [-0.42, 0.4]) { const p = pol(thc + da, rA(thc + da) - 4.6), A = at(K, p[0], topY(...p), p[1], thc - Math.PI / 2 + da); for (let j = 0; j < 3; j++) { A.quad([-2.4, 1.1, j * 1.8 - 1.8], [2.4, 1.1, j * 1.8 - 1.8], [2.4, 1.9, j * 1.8 - 0.4], [-2.4, 1.9, j * 1.8 - 0.4], WHITE[2], [0, -9, 0]); for (let q = 0; q < 12; q++) { const u = -2.1 + (q % 6) * 0.84, w = q < 6 ? 0.35 : 1.0, b = A.T([u, 1.25 + w * 0.55, j * 1.8 - 1.8 + w]); blob(K.D, b[0], b[1], b[2], 0.22, 0.17, 0.22, C(q % 3 ? '#6a3a66' : '#8a5a4a'), q, 0.1); } for (const u of [-2.3, 2.3]) A.limb([u, -0.5, j * 1.8 - 1.1], [u, 1.5, j * 1.8 - 1.1], 0.12, 0.1, WOOD[1], 4); } }
    yield* skirt(24, 4);
  } else if (kind === 'young') {
    yield 'ember: the young volcano';
    // ---- steep, raw, cracked all over ----
    const cx = -ux * R * 0.16, cz = -uz * R * 0.16, y0 = topY(cx, cz) - 1.5, H = 47,
      M = W.mount(greatSet(K, 'great young', cx, y0, cz, thc - Math.PI / 2) ? greatNul(K) : K, cx, cz, y0, H, a => Math.min(R * 0.72, rA(a) * 0.98 - 1 + 0 * a), { rim: 5.4, n: 24, m: 9, pw: 1.5, gul: 0.14, s: 11, jag: 0.1 });
    put(cx, cz, R * 0.56);
    lmark(cx, cz, R * 0.5, 'the young mountain', 'youngone');
    yield 0;
    W.cracks(K, M, 22, { a0: thc + 0.2, w: 0.95 });
    for (const [da, w] of [[0.95, 2.1], [2.5, 2.6], [-1.35, 2.3]]) {
      const a = thc + da, P = [...Array(13)].map((_, k) => M(a + 0.09 * Math.sin(k * 1.1), 0.98 - 0.95 * (k / 12), 0.1)), r = rA(a);
      for (let k = 1; k <= 5; k++) { const q = pol(a, lerp(Math.hypot(P[12][0], P[12][2]), r + 4, k / 5)); P.push([q[0], k < 4 ? topY(...q) + 0.4 : k < 5 ? 1.6 : -1, q[1]]); }
      W.lava(K, P, t => w * (0.7 + 0.8 * t));
      const e = P[P.length - 1];
      for (const q of [-2, 0, 2]) steam(e[0] - Math.sin(a) * q, 0.4, e[2] + Math.cos(a) * q, 2.4 + hsh(q, 1));
      K.solid(e[0], e[2]);
      // new land, still warm
      for (let k = 0; k < 6; k++) { const q = pol(a + (hsh(k, 2) - 0.5) * 0.4, r + 1 + 4 * hsh(k, 5)); W.crag(K, q[0], 0, q[1], 2.4, 2.4, k + 3); }
      yield 0;
    }
    fireAt(cx, y0 + H * 0.92, cz, 4.6);
    for (let k = 0; k < 5; k++) { const p = M((k / 5) * TAU, 0.98, -1); fireAt(lerp(p[0], cx, 0.34), p[1] - 1.4, lerp(p[2], cz, 0.34), 2.4); }
    K.anim.fount = [cx, y0 + H, cz];
    // ---- how high it was: a pole a year, on the way up; the first ones are nearly gone ----
    for (let k = 0; k < 8; k++) { const a = thc - 0.42 - k * 0.035, t = k / 7, p = k < 3 ? (q => [q[0], topY(...q), q[1]])(pol(a, lerp(rA(a) - 4, R * 0.62, k / 3))) : M(a, 0.12 + 0.62 * ((k - 3) / 4)); if (jetNear(p[0], p[2], 2)) continue; W.pole(K, p[0], p[1], p[2], [6.5, 5.8, 5, 2.0, 2.6, 3.4, 5, 7][k], k, k === 7 || !k ? 2 : 1); void t; }
    { const p = pol(thc + 0.36, rA(thc + 0.36) - 5); W.pole(K, p[0], topY(...p), p[1], 9.6, 2, 7); lmark(p[0], p[1], 3, 'forty years of heights', 'heights'); put(p[0], p[1], 2.5); }
    // ---- whoever measures it: a tent, a table, an instrument on three legs ----
    {
      const a = thc - 0.36, p = pol(a, rA(a) - 6.5), A = at(K, p[0], topY(...p), p[1], a - Math.PI / 2), c = [C('#e8dcc0'), C('#d9b45a')];
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = q => lerp(-3, 3, q / 4); A.quad([s * 2.6, -0.3, z(k)], [s * 2.6, -0.3, z(k + 1)], [0, 4.0, z(k + 1)], [0, 4.0, z(k)], c[k % 2], [0, 1, 0]); }
      A.tri([-2.6, -0.3, -3], [2.6, -0.3, -3], [0, 4, -3], c[0], [0, 1, 0]);
      A.tri([-0.4, 0, 2.6], [2.4, -0.3, 2.9], [0, 3.8, 2.9], mul(c[0], 0.7), [0, 1, 0]);
      A.box(4.8, 0.9, 1.6, 2.2, 0.16, 1.3, WOOD[2]);
      for (const q of [-0.9, 0.9]) A.limb([4.8 + q, -0.4, 1.6], [4.8 + q, 0.95, 1.6], 0.11, 0.11, WOOD[1], 4);
      A.box(4.8, 1.06, 1.6, 1.4, 0.05, 0.9, WHITE[0]);
      for (let k = 0; k < 3; k++) A.limb([-5 + Math.cos(k * 2.1) * 0.9, -0.3, 2.4 + Math.sin(k * 2.1) * 0.9], [-5, 2.0, 2.4], 0.09, 0.07, WOOD[0], 4);
      A.limb([-5.5, 1.95, 2.0], [-4.3, 2.5, 3.0], 0.17, 0.22, BRONZE[3], 6);
      put(p[0], p[1], 6);
      lmark(p[0], p[1], 5, 'the measurer’s tent', 'measurer');
    }
    yield* skirt(26, 7);
    scrub(12);
  } else if (kind === 'bread') {
    yield 'ember: the ovens';
    // ---- the great oven looks at the landing; the shovel comes out of it with one loaf ----
    const cx = -ux * R * 0.2, cz = -uz * R * 0.2, y = topY(cx, cz), r = 13.5,
      NEW = greatSet(K, 'great oven', cx, y, cz, thc - Math.PI / 2),
      A = W.oven(NEW ? Object.assign(greatNul(K), { smoke: null }) : K, cx, y, cz, thc - Math.PI / 2, r, 1, { pipe: 27, ice: 1 });
    if (NEW) K.smoke.push([...A.T([-5.1, 27.6, -4.9]), r * 0.22]);
    put(cx, cz, r * 1.15);
    lmark(cx, cz, r, 'the great oven', 'greatoven');
    { const p = A.T([0, 3, r]); K.big(p[0], p[1], p[2], 7); }
    // (whitewashed from the top, and it ran: o.ice)
    if (!NEW) {
      const z0 = r * 0.96, z1 = r + 13;
      A.limb([0, 3.0, z0 + 3], [0, 4.4, z1 + 8], 0.34, 0.3, WOOD[2], 6);
      A.skin([[-2.9, 0], [2.9, 0], [3.1, 3.6], [1.9, 6.4], [0, 7.2], [-1.9, 6.4], [-3.1, 3.6]].map(p => [p[0], 2.6, z0 - 0.4 + p[1]]) && [[0, 0], [1, 0]].map(q => [[-2.9, 0], [2.9, 0], [3.1, 3.6], [1.9, 6.4], [0, 7.2], [-1.9, 6.4], [-3.1, 3.6]].map(p => [p[0], 2.55 + 0.4 * q[0], z0 - 0.2 + p[1]])), WOOD[2], WOOD[0]);
      // the loaf, as long as a rowing boat, cut across four times
      const o = (z, w, h) => [...Array(9)].map((_, k) => { const a = (k / 8) * Math.PI; return [Math.cos(a) * w, 2.95 + Math.sin(a) * h, z0 + 2.9 + z]; });
      A.skin([o(-3.1, 0.3, 0.3), o(-2.5, 1.5, 1.3), o(-1.2, 2.2, 1.9), o(1.2, 2.2, 1.9), o(2.5, 1.5, 1.3), o(3.1, 0.3, 0.3)], (k, i) => mul(BREAD[(i + k) % 3], 1.05));
      for (let k = -1; k <= 2; k++) A.limb([-1.3, 4.35, z0 + 2.2 + k * 1.15], [1.3, 4.7, z0 + 3.1 + k * 1.15], 0.24, 0.24, C('#f2dcae'), 4);
      // whoever holds it stands on a cart; the shaft rests on a forked post
      for (const s of [-1, 1]) A.limb([s * 1.0, -1, z1 + 2], [s * 0.35, 4.6, z1 + 2], 0.2, 0.17, WOOD[1], 5);
    }
    for (let k = 0; k < 9; k++) put(cx + ux * (r + k * 3), cz + uz * (r + k * 3), 3.4);
    yield 0;
    // ---- smaller ovens in a half ring, each with its own smoke ----
    for (let k = 0; k < 8; k++) { const a = thc + 0.62 + (k / 7) * (TAU - 1.24), d = Math.min(rA(a) - 8, 27), [x, z] = pol(a, d); if (taken(x, z, 4.6)) continue; W.oven(K, x, topY(x, z), z, face(x, z) + (hsh(k, 3) - 0.5) * 0.4, 3.7 + 1.5 * hsh(k, 8), k, { pipe: 8 + 3 * hsh(k, 2), cols: k % 3 === 1 ? [WHITE[0], WHITE[1], WHITE[2], WHITE[1]] : BRICK }); put(x, z, 5.2); yield 0; }
    homes(12, 1.0, 1.25, { m: 3.6 });
    yield 0;
    // ---- the vents in the shore: iron racks over a glowing crack, loaves on them ----
    for (let k = 0; k < 7; k++) {
      const a = thc + 0.44 + (k / 6) * (TAU - 0.88), p = pol(a, rA(a) - 3.6), A2 = at(K, p[0], topY(...p), p[1], a + Math.PI / 2);
      if (jetNear(p[0], p[1], 5) || full.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2] + 1.5)) continue;
      A2.quad([-2.6, 0.3, -0.5], [2.6, 0.3, -0.3], [2.6, 0.3, 0.3], [-2.6, 0.3, 0.5], LAVA[2], null, K.LG);
      for (const s of [-1, 1]) A2.box(0, -0.6, s * 0.95, 5.6, 1.1, 0.7, ROCK[(k + s + 4) % 4]);
      for (let j = 0; j < 6; j++) A2.limb([-2.5 + j, 1.35, -1.1], [-2.5 + j, 1.35, 1.1], 0.07, 0.07, IRON[1], 3);
      for (const s of [-1, 1]) A2.limb([-2.8, 1.3, s * 1.0], [2.8, 1.3, s * 1.0], 0.09, 0.09, IRON[0], 4);
      for (let j = 0; j < 5; j++) { const q = A2.T([-2 + j, 1.72, (hsh(j, k) - 0.5) * 0.7]); blob(K.G, q[0], q[1], q[2], 0.5, 0.34, 0.75, BREAD[(j + k) % 3], j, 0.06); }
      steam(...A2.T([0, 1.8, 0]), 0.9);
      put(p[0], p[1], 3);
    }
    // sacks of flour by the landing, and a board with a loaf on it
    for (const da of [-0.33, 0.33]) { const p = pol(thc + da, rA(thc + da) - 5); if (taken(p[0], p[1], 1)) continue; const y2 = topY(...p); for (let k = 0; k < 7; k++) blob(G, p[0] + (k % 3) * 1.15 - 1.1, y2 + 0.5 + (k > 4 ? 0.95 : 0), p[1] + (k % 2) * 1.0, 0.62, 0.72, 0.56, WHITE[1 + (k % 2)], k, 0.09); put(p[0], p[1], 2.4); }
    yield* skirt(22, 5);
    scrub(18);
  } else if (kind === 'springs') {
    yield 'ember: the hot springs';
    // ---- a hill of white and yellow steps, a pool on each, the water running from one to the next ----
    const cx = -ux * R * 0.3, cz = -uz * R * 0.3, y0 = topY(cx, cz),
      B2 = at(greatSet(K, 'great springs', cx, y0, cz, thc - Math.PI / 2) ? greatNul(K) : K, cx, y0, cz, thc), Ed = C('#fbf6e2'), n = 26,
      ledge = (r0, y, dep, k) => { const a = (k / n) * TAU; return [Math.cos(a) * r0 * (1 + 0.075 * Math.sin(a * 5 + y) + 0.04 * Math.sin(a * 9 + y * 2)) * (Math.cos(a) > 0 ? 1.12 : 0.92), y - dep, Math.sin(a) * r0 * (1 + 0.075 * Math.sin(a * 5 + y))]; },
      T = [[25, 2.0], [20.6, 4.6], [16.6, 7.4], [12.8, 10.4], [9.2, 13.6], [5.6, 17.2]];
    T.forEach(([r, y], t) => {
      const q = [...Array(n)].map((_, k) => k), lo = q.map(k => ledge(r * 1.05, y, t ? 3.4 : 5, k)), hi = q.map(k => ledge(r, y, 0, k)), rm = q.map(k => ledge(r - 0.75, y, 0, k)), wa = q.map(k => ledge(r - 0.85, y, 0.3, k)), nx = T[t + 1] ? q.map(k => ledge(T[t + 1][0] * 1.03, y, 0.3, k)) : q.map(() => [0, y - 0.3, 0]);
      for (const k of q) {
        const j = (k + 1) % n, run = hsh(k, 3) < 0.36;
        B2.quad(lo[k], lo[j], hi[j], hi[k], run ? mul(C('#a9e2da'), 0.94 + 0.08 * hsh(k, t)) : mul(SULF[t > 3 ? 2 : t > 1 ? [0, 2, 4][k % 3] : [0, 1, 3, 4, 1][(k >> 1) % 5]], 0.95 + 0.08 * hsh(k, t)), [0, y - 1, 0]);
        B2.quad(hi[k], hi[j], rm[j], rm[k], Ed, [0, -99, 0]);
        B2.quad(wa[k], wa[j], nx[j], nx[k], mul(POOL[(k + t) % 3], 0.98 + 0.05 * hsh(k, 3)), [0, -99, 0]);
      }
    });
    put(cx, cz, 27);
    lmark(cx, cz, 20, 'the steps', 'steps');
    yield 0;
    // the spring on top: a knob of yellow, a jet of steam
    { const A = at(B2.K, cx, y0 + 16.6, cz, 0); A.skin([A.ring(3.0, 0, 9), A.ring(2.2, 2.2, 9), A.ring(1.1, 4.2, 9), A.ring(0.9, 4.0, 9)], (k, i) => SULF[(i + k) % 5], POOL[1]); steam(cx, y0 + 20.8, cz, 3.8); steam(cx, y0 + 20.8, cz, 2.6); }
    for (let k = 0; k < 7; k++) { const a = thc + (k / 7) * TAU, t = T[k % 5], p = [cx + Math.cos(a) * (t[0] - 2.2), cz + Math.sin(a) * (t[0] - 2.2)]; steam(p[0], y0 + t[1], p[1], 1.5); }
    // ---- people in it, up to the shoulders, hats on; one reads the paper ----
    for (let k = 0; k < 17; k++) {
      const t = T[k % 4], a = -1.2 + 2.4 * hsh(k, 5), A = at(K, ...(p => p)(B2.T([Math.cos(a) * (t[0] - 1.9) * 1.05, t[1] - 0.35, Math.sin(a) * (t[0] - 1.9)])), thc - Math.PI / 2 + a + 0.5 * (hsh(k, 7) - 0.5)), sk = C(['#e0b08c', '#c98a62', '#8a5a40'][k % 3]);
      A.skin([A.ring(0.5, -0.2, 7), A.ring(0.42, 0.45, 7), A.ring(0.16, 0.6, 7)], sk);
      A.skin([A.ring(0.2, 0.55, 7), A.ring(0.36, 0.85, 7), A.ring(0.34, 1.2, 7)], sk, sk);
      if (k % 3) A.skin([A.ring(0.72, 1.15, 8), A.ring(0.66, 1.22, 8), A.ring(0.36, 1.25, 8), A.ring(0.32, 1.65, 8)], [C('#e8cf8a'), W.RED, BLUE[0]][k % 3], C('#e8cf8a'));
      else A.skin([A.ring(0.4, 1.0, 7), A.ring(0.42, 1.25, 7), A.ring(0.12, 1.55, 7)], WHITE[0], WHITE[0]); // (a towel)
      if (k % 6 === 1) for (const s of [-1, 1]) A.quad([0, 0.35, 0.85], [s * 0.75, 0.4, 0.7], [s * 0.75, 1.25, 0.8], [0, 1.2, 0.95], WHITE[s > 0 ? 0 : 1], [0, 0.6, 0]);
    }
    yield 0;
    // ---- the bathhouse, long and low, blue domes with star holes, awnings in stripes ----
    {
      const a = thc + 0.62, p = pol(a, rA(a) - 10), ry = a - Math.PI / 2;
      if (!taken(p[0], p[1], 2)) {
        const y = topY(...p), A = W.cube(K, p[0], y, p[1], ry, 1.55, 0, { w: 7.2, kind: 0, wall: WHITE[0] });
        for (const s of [-1, 1]) { const q = A.T([s * 9.4, 0, -0.6]); if (dry(q[0], q[2], 3)) { W.cube(K, q[0], topY(q[0], q[2]), q[2], ry, 1.2, 0, { kind: s < 0 ? 0 : 2, wall: WHITE[1] }); put(q[0], q[2], 4.5); } }
        for (let k = 0; k < 8; k++) { const u = -5.2 + k * 1.3; A.quad([u, 5.0, 3.9], [u + 1.3, 5.0, 3.9], [u + 1.3, 3.9, 6.8], [u, 3.9, 6.8], k % 2 ? WHITE[0] : BLUE[0], [0, -9, 4]); }
        for (const u of [-5.1, 0, 5.1]) A.limb([u, -0.5, 6.7], [u, 4.0, 6.7], 0.13, 0.12, WHITE[1], 4);
        put(p[0], p[1], 7);
        lmark(p[0], p[1], 6, 'the bathhouse', 'baths');
      }
    }
    // towels on a line; small yellow vents that hiss
    for (let k = 0; k < 3; k++) { const a = thc - 0.5 - k * 0.5, p = pol(a, rA(a) - 5); if (taken(p[0], p[1], 3)) continue; const A = at(K, p[0], topY(...p), p[1], a + Math.PI / 2); for (const u of [-3, 3]) A.limb([u, -0.5, 0], [u, 3.1, 0], 0.11, 0.1, WOOD[1], 4); A.limb([-3, 3, 0], [3, 3, 0], 0.05, 0.05, WOOD[3], 3); for (let j = 0; j < 5; j++) A.quad([-2.6 + j * 1.1, 2.98, 0.03], [-1.8 + j * 1.1, 2.98, 0.03], [-1.8 + j * 1.1, 1.3, 0.25], [-2.6 + j * 1.1, 1.3, 0.25], [WHITE[0], BLUE[2], W.RED, WHITE[2], C('#e2b04a')][(j + k) % 5], null); put(p[0], p[1], 3.4); }
    for (let k = 0; k < 9; k++) { const a = thc + 0.5 + (k / 9) * (TAU - 1), p = pol(a, rA(a) - 3.5); if (taken(p[0], p[1], 1)) continue; const A = at(K, p[0], topY(...p), p[1], k); A.skin([A.ring(1.7, -0.5, 7), A.ring(1.0, 0.9, 7), A.ring(0.5, 1.7, 7)], (q, i) => SULF[(i + q + 1) % 5], SULF[3]); if (k % 2) steam(p[0], topY(...p) + 1.8, p[1], 1.1); put(p[0], p[1], 1.6); }
    homes(11, 0.95, 1.2, { m: 3.6 });
    yield* skirt(20, 4);
    scrub(22);
  }
}
