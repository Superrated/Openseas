// =====================================================================
//  THE MURK, island by island: black rock, thatch and lamps that burn all day. Each looks like what the chart says about it.
//    Inis Ceo            the Isle of Mist: a brass foghorn as big as a ship leans out from the headland with a fire in its throat; low houses
//                        under roped thatch round the bay; two rows of lamp posts in the water, a rope with floats between them (the way home, blindfold)
//    Dubh Sgeir          the Black Skerry: a crown of black columns that every boat finds. Those that did are still there; people live in them
//    The Wandering Holm  a green hill with a head, four flippers and one eye. Somebody has tried to chain it
//    Cailleach's Rest    the old woman of the fog, asleep where she sat down; in her lap a cottage with a light and no door
//    Sruthan             blades of rock with a stream between every two, each running its own way, and a wheel in each
//    Lantern Hold        a heap of houses, one on top of the other, a lamp in every window
//    Corran              the sickle: nets as high as masts to catch the fog, and three great ears that listen to the sea
//  islands/lab-islands.js asks for all this while it builds an island: murkIsle(kind, K), K being its own tools and measures.
//  The parts are at(), pane() and friends from sunk-isles.js, tube() and lantern() from witch-isles.js. Lamps go in K.LG: always lit here.
//  What stands out at sea is made here as well (MURKY.sea, used by world/sea-ambience.js).
//  Changed something? The islands from afar must be baked again (tools/far-bake).
// =====================================================================
const MURK_KIND = { 'Inis Ceo': 'mist', 'Dubh Sgeir': 'skerry', 'The Wandering Holm': 'holm', "Cailleach's Rest": 'rest', Sruthan: 'streams', 'Lantern Hold': 'hold', Corran: 'corran' };
const MURK_PAL = {
  grass: ['#7f8450', '#666f4c', '#8d7a5e'],
  leaf: ['#5a6644', '#6f5a3c', '#6d4a5e'],
  rock: ['#646b70', '#4c5359', '#363c42'],
  sand: '#a8a28f',
  path: '#a0967e',
  wall: '#dcd4c0',
  roof: '#a98d58',
  accent: '#b8402e',
  wood: '#66564a'
};
// the ground each of them stands on (put over the ordinary settings in settingsFor)
const MURK_SET = {
  mist: { aim: 0.12, arch: 'Hook harbour', outline: 'Bay', size: 60, height: 19, cove: 0.3 },
  skerry: { size: 40, height: 7, outline: 'Angular', life: 'Inhabited' },
  holm: { arch: 'Green dome', size: 42, height: 23, life: 'Wild' },
  rest: { arch: 'Green dome', size: 42, height: 11, life: 'Abandoned' },
  streams: { size: 40, height: 7, life: 'Wild' },
  hold: { size: 38, height: 7, life: 'Inhabited' },
  corran: { arch: 'Hook harbour', outline: 'Bay', size: 46, height: 7, cove: 0.2, life: 'Inhabited' }
};
const MURKY = (() => {
  const { C, mul, hsh, at, pane } = SUNKY,
    BLACK = ['#454c52', '#3a4046', '#525a60', '#31363c'].map(C),
    TOP = ['#6c747a', '#5d656b', '#7a8288'].map(C),
    GUANO = C('#c9ccc4'),
    MOSS = ['#5f6b40', '#6f7a48', '#4f5a3c'].map(C),
    STONE = ['#8d8b84', '#7c7b76', '#9d9a90', '#6d6d6a'].map(C),
    PLAIN = ['#e0d8c4', '#cfc8b6', '#c9b48a', '#a9b6b8', '#c08a72'].map(C),
    THATCH = ['#b0945c', '#a08450', '#bda069', '#927846'].map(C),
    SLATE = ['#454e5a', '#3a434f', '#535c68', '#4a4656'].map(C),
    DOOR = ['#b8402e', '#2f6470', '#c9922f', '#4f6a44'].map(C),
    BRASS = ['#c08a3a', '#d3a04a', '#b07a30', '#dfb25c'].map(C),
    GREENB = C('#6f8f78'),
    WOOD = ['#66564a', '#574a40', '#776656', '#4a3f38'].map(C),
    TAR = ['#2e3034', '#383a3e', '#262a2e'].map(C),
    ROPE = C('#a8946a'),
    IRON = C('#33343a'),
    RUST = ['#7a4a34', '#8f5a3c', '#5f3c30'].map(C),
    LAMP = ['#ffc869', '#ffe2a0'].map(C),
    RED = C('#b8402e');
  // ---- black columns with six sides, shoulder to shoulder. h(x, z, i): how high this one is (null: leave it out) ----
  const columns = (K, cx, cz, R, r, h, o) => {
    o = o || {};
    const dx = r * 1.74,
      dz = r * 1.51,
      n = Math.ceil(R / dz) + 1;
    let i = 0;
    for (let q = -n; q <= n; q++)
      for (let p = -n; p <= n; p++) {
        const x = (p + (q & 1) * 0.5) * dx,
          z = q * dz;
        if (Math.hypot(x, z) > R) continue;
        const y = h(x, z, ++i);
        if (y === null || y === undefined) continue;
        const a = hsh(p + 3, q + 7),
          y0 = o.foot === undefined ? -4 : o.foot,
          ring = (yy, k) => [...Array(6)].map((_, j) => { const t = (j / 6) * TAU + Math.PI / 6; return [cx + x + Math.cos(t) * r * k, yy + (yy > y0 ? 0.12 * r * Math.cos(t - a * 6) : 0), cz + z + Math.sin(t) * r * k]; }),
          A = ring(y0, 1.0),
          B2 = ring(y, 0.97),
          m = [cx + x, (y0 + y) / 2, cz + z],
          c = BLACK[(i * 7 + q * 3 + 40) % 4];
        for (let j = 0; j < 6; j++) K.G.quad(A[j], A[(j + 1) % 6], B2[(j + 1) % 6], B2[j], mul(c, 0.88 + 0.26 * hsh(j + i, 5)), m);
        const t = o.top ? o.top(x, z, y, i) : a < 0.12 ? GUANO : a < 0.42 ? MOSS[i % 3] : TOP[i % 3];
        for (let j = 1; j < 5; j++) K.G.tri(B2[0], B2[j], B2[j + 1], t, m);
      }
  };
  const lit = K => Object.assign({}, K, { WG: K.LG || K.WG }); // (a lamp in the window, day and night)
  // ---- a low house: thick walls of loose stone with round corners, a roof of thatch tied down with ropes and stones ----
  const low = (K0, x, y, z, ry, s, i, o) => {
    o = o || {};
    const K = lit(K0),
      A = at(K, x, y, z, ry),
      w = (o.w || 6.6) * s,
      d = 4.4 * s,
      h = 2.2 * s,
      R = (W, D, yy, c) => {
        const a = W / 2,
          b = D / 2,
          q = (c === undefined ? 0.75 : c) * s;
        return [[a - q, b], [a, b - q], [a, -b + q], [a - q, -b], [-a + q, -b], [-a, -b + q], [-a, b - q], [-a + q, b]].map(p => [p[0], yy, p[1]]);
      };
    const wall = o.wall || (i % 3 ? null : PLAIN[i % 2]);
    A.skin([R(w + 0.7 * s, d + 0.7 * s, -1.8), R(w + 0.35 * s, d + 0.35 * s, h * 0.5), R(w + 0.1 * s, d + 0.1 * s, h)], (k, j) => mul(wall || STONE[(j * 3 + k + i) % 4], 0.92 + 0.16 * hsh(j + k * 3, i)), STONE[1]);
    const P = [[w * 1.09, d * 1.13, h - 0.25 * s], [w * 1.05, d * 1.04, h + 0.35 * s], [w * 0.95, d * 0.74, h + 1.35 * s], [w * 0.8, d * 0.36, h + 2.1 * s], [w * 0.66, d * 0.08, h + 2.35 * s]].map((q, k) => R(q[0], q[1], q[2], [0.9, 0.85, 0.6, 0.3, 0.05][k]));
    A.skin(P, (k, j) => mul(THATCH[(j + k * 3 + i) % 4], k ? 0.94 + 0.12 * hsh(j, k + i) : 0.72), THATCH[2]);
    // the ropes, a stone on each end
    for (let k = 0; k < 4; k++) {
      const u = lerp(-0.36, 0.36, k / 3) * w,
        L = [[h - 0.9 * s, 0.6], [h + 0.0 * s, 0.578], [h + 0.42 * s, 0.53], [h + 1.4 * s, 0.38], [h + 2.42 * s, 0]];
      for (const q of [-1, 1]) {
        for (let j = 0; j < 4; j++) if (j || k % 2) A.limb([u, L[j][0], q * L[j][1] * d], [u, L[j + 1][0] + 0.04, q * L[j + 1][1] * d], 0.05 * s, 0.05 * s, ROPE, 3);
        const p = A.T([u, h - 0.35 * s, q * 0.585 * d]);
        K.blob(K.G, p[0], p[1], p[2], 0.2 * s, 0.26 * s, 0.2 * s, STONE[(k + i) % 4], k, 0.1);
      }
    }
    const f = (u, yy, e) => [u, yy, d / 2 + 0.22 * s + (e || 0)],
      g = (u, yy, e) => [-u, yy, -d / 2 - 0.22 * s - (e || 0)],
      e2 = (u, yy, e) => [w / 2 + 0.22 * s + (e || 0), yy, -u];
    A.box(0, 0, d / 2 + 0.12 * s, 1.15 * s, 1.75 * s, 0.3 * s, DOOR[i % 4]);
    for (const u of [-1, 1]) pane(A, f, u * w * 0.29, 0.75 * s, 0.75 * s, 0.85 * s, 1, { frame: PLAIN[0], m: 3 });
    pane(A, g, 0, 0.75 * s, 0.75 * s, 0.85 * s, 1, { frame: PLAIN[0], m: 3 });
    pane(A, e2, 0, 0.75 * s, 0.7 * s, 0.8 * s, 1, { frame: PLAIN[0], m: 3 });
    const c = A.T([w * 0.22, h + 2.3 * s, 0]);
    A.box(w * 0.22, h + 1.7 * s, 0, 0.55 * s, 1.0 * s, 0.55 * s, STONE[i % 4]);
    if (K0.smoke && !o.cold) K0.smoke.push([c[0], c[1] + 0.6, c[2]]);
    // peat for the winter, stacked against the end wall
    if (i % 2) A.skin([R(1.8 * s, 1.3 * s, -0.6, 0.3), R(1.1 * s, 0.7 * s, 1.0 * s, 0.2)].map(r => r.map(p => [p[0] - w * 0.5 - 1.3 * s, p[1], p[2]])), (k, j) => WOOD[(j + 1) % 4], WOOD[3]);
    return A;
  };
  // ---- half a boat, keel up: a shed ----
  const upturned = (K, x, y, z, ry, s, i) => {
    const A = at(K, x, y, z, ry),
      q = (w, yy, l) => [[l, yy, 0], [l * 0.55, yy, w], [-l * 0.5, yy, w], [-l, yy, w * 0.45], [-l, yy, -w * 0.45], [-l * 0.5, yy, -w], [l * 0.55, yy, -w]];
    A.skin([q(1.5 * s, -0.3, 3.6 * s), q(1.45 * s, 0.7 * s, 3.5 * s), q(0.95 * s, 1.5 * s, 3.0 * s), q(0.12 * s, 1.9 * s, 2.4 * s)], (k, j) => (k === 0 ? DOOR[i % 4] : TAR[(j + k) % 3]), TAR[1]);
    A.limb([-2.6 * s, 1.92 * s, 0], [2.6 * s, 1.92 * s, 0], 0.1 * s, 0.1 * s, WOOD[2], 4);
  };
  // ---- a lamp on a post that stands in the sea. y: how high the lamp hangs ----
  const post = (K, x, z, y, ry, s, o) => {
    o = o || {};
    const A = at(K, x, o.y0 || 0, z, ry, o.ax || 0, o.az || 0);
    A.limb([0, o.y0 === undefined ? -4 : -0.6, 0], [0, y * 0.5, 0], 0.3 * s, 0.24 * s, WOOD[3], 6);
    A.limb([0, y * 0.5, 0], [0, y + 1.5 * s, 0], 0.24 * s, 0.18 * s, WOOD[1], 6);
    A.limb([-0.4 * s, y + 0.95 * s, 0], [1.7 * s, y + 1.1 * s, 0], 0.13 * s, 0.1 * s, WOOD[2], 4);
    A.limb([0, y + 0.1 * s, 0], [1.1 * s, y + 1.0 * s, 0], 0.09 * s, 0.09 * s, WOOD[2], 4);
    const p = A.T([1.5 * s, y + 0.15 * s, 0]);
    WITCHY.lantern(K, p[0], p[1], p[2], 1.5 * s, 'amber');
    A.lamp = p;
    A.top = A.T([0, y + 1.5 * s, 0]);
    if (o.y0 === undefined) A.skin([A.ring(0.34 * s, 0.4, 6), A.ring(0.36 * s, 1.3, 6)], MOSS[0]);
    return A;
  };
  // a rope from P to Q with floats (or bells) on it
  const rope = (K, P, Q, sag, n, what) => {
    let p = P;
    for (let k = 1; k <= n; k++) {
      const t = k / n,
        q = [0, 1, 2].map(j => P[j] + (Q[j] - P[j]) * t - (j === 1 ? Math.sin(t * Math.PI) * sag : 0));
      K.limb(K.G, p, q, 0.06, 0.06, ROPE, 3);
      if (k < n && what) {
        if (what === 'bells' && k % 2) K.G.frustum(q[0], q[1] - 0.8, q[2], 0.42, 0.16, 0.7, 6, BRASS[k % 4]);
        else K.blob(K.D || K.G, q[0], q[1] - 0.2, q[2], 0.26, 0.26, 0.26, k % 3 ? RED : PLAIN[0], k, 0.05);
      }
      p = q;
    }
  };
  // ---- the horn: a brass tube along a line, flaring; seams, bands, a rim, fire in the throat ----
  const horn = (K, P, r0, r1, o) => {
    o = o || {};
    const m = 26,
      n = 14,
      L = WITCHY.tube(K.G, P, m, t => r0 * (1 + 0.9 * t) + (r1 - 1.9 * r0) * Math.pow(t, o.flare || 4.5), BRASS, n, { kn: 0, tw: 0, closed: true, up: [0, 1, 0], hue: (c, t) => { const q = Math.round(t * m), b = BRASS[[0, 1, 0, 2][q % 4]]; return mul(q % 4 === 2 && hsh(q, c[0] * 77) < 0.3 ? GREENB : b, 0.94 + 0.1 * hsh(c[0] * 50, q)); } }),
      rad = t => r0 * (1 + 0.9 * t) + (r1 - 1.9 * r0) * Math.pow(t, o.flare || 4.5),
      dir = k => { const a = L[Math.max(0, k - 1)], b = L[Math.min(m, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [0, 1, 2].map(j => (b[j] - a[j]) / l); },
      ring = (k, r, out) => {
        const d = dir(k),
          l = Math.hypot(d[0], d[2]) || 1,
          u = [-d[2] / l, 0, d[0] / l],
          v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
        return [...Array(n)].map((_, i) => { const a = (i / n) * TAU; return [0, 1, 2].map(j => L[k][j] + d[j] * (out || 0) + (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * r); });
      };
    const band = (k, w, c) => {
      const r = rad(k / m) * 1.07;
      for (const [a, b] of [[-w, w]]) { const A = ring(k, r, a), B2 = ring(k, r, b); for (let i = 0; i < n; i++) K.G.quad(A[i], A[(i + 1) % n], B2[(i + 1) % n], B2[i], c, L[k]); }
    };
    for (let k = 3; k < m - 2; k += 4) band(k, 0.35, BRASS[3]);
    // the rim: a fat ring
    {
      const A = ring(m, r1 * 0.99, 0);
      for (let i = 0; i < n; i++) K.limb(K.G, A[i], A[(i + 1) % n], r1 * 0.055, r1 * 0.055, BRASS[3], 5);
    }
    // inside: darker brass that turns to fire
    const kf = Math.round(m * (o.fire || 0.86)),
      F = ring(kf, rad(kf / m) * 0.97),
      F2 = ring(kf, rad(kf / m) * 0.55, 0.05);
    if (K.LG) for (let i = 0; i < n; i++) { K.LG.quad(F[i], F[(i + 1) % n], F2[(i + 1) % n], F2[i], C('#ff9a3c'), null); K.LG.tri(F2[i], F2[(i + 1) % n], L[kf].map((q, j) => q + dir(kf)[j] * 0.1), LAMP[1], null); }
    for (let k = kf; k < m; k++) {
      const A = ring(k, rad(k / m) * 0.965),
        B2 = ring(k + 1, rad((k + 1) / m) * 0.965),
        t = (k - kf) / (m - kf),
        c = [0, 1, 2].map(j => lerp([1, 0.62, 0.25][j], [0.34, 0.2, 0.09][j], Math.pow(t, 0.55)));
      for (let i = 0; i < n; i++) (t < 0.7 && K.LG ? K.LG : K.G).quad(A[i], A[(i + 1) % n], B2[(i + 1) % n], B2[i], mul(c, i % 2 ? 1 : 0.9), null);
    }
    return { L, throat: L[kf], mouth: L[m], dir: dir(m) };
  };
  // ---- a net to catch the fog: two masts, a grid of cord, drops on it, a gutter ----
  const net = (K, P, Q, y0, h, i) => {
    const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      A = at(K, P[0], y0, P[1], Math.atan2(Q[1] - P[1], Q[0] - P[0]), 0, (hsh(i, 4) - 0.5) * 0.06),
      nx = Math.round(l / 1.7),
      ny = Math.round(h / 1.7),
      G = K.D || K.G,
      pt = (u, v) => [u * l, 1.6 + v * h - 0.5 * Math.sin(u * Math.PI) * v, 0.9 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)];
    for (const u of [0, l]) {
      A.limb([u, -4, 0], [u, h + 3, 0], 0.32, 0.17, WOOD[1], 6);
      A.limb([u, h * 0.7, 0], [u, 0.2, -h * 0.34], 0.06, 0.06, ROPE, 3);
    }
    A.limb([-0.6, h + 1.7, 0], [l + 0.6, h + 1.5, 0], 0.13, 0.13, WOOD[2], 4);
    const c = C('#d5dcd8');
    for (let a = 0; a <= nx; a++) for (let b = 0; b < ny; b += 2) A.limb(pt(a / nx, b / ny), pt(a / nx, Math.min(1, (b + 2) / ny)), 0.045, 0.045, c, 3);
    for (let b = 0; b <= ny; b++) for (let a = 0; a < nx; a += 2) A.limb(pt(a / nx, b / ny), pt(Math.min(1, (a + 2) / nx), b / ny), 0.045, 0.045, c, 3);
    // (what it has caught, already: pale tufts)
    for (let k = 0; k < 9; k++) { const u = 0.1 + 0.8 * hsh(k, i), v = 0.1 + 0.75 * hsh(k + 5, i + 2), p = A.T(pt(u, v)); K.blob(G, p[0], p[1], p[2], 1.1, 0.5, 0.45, C('#e4e9e6'), k, 0.2); }
    A.limb([0, 1.1, 0.2], [l, 0.8, 0.2], 0.22, 0.22, WOOD[0], 5);
    K.G.frustum(...A.T([l, -0.6, 0.9]), 0.7, 0.8, 1.7, 8, WOOD[2]);
    return A;
  };
  // ---- a great ear: a horn of planks on a turntable, somebody's chair at the small end ----
  const ear = (K, x, y, z, ry, s) => {
    const A = at(K, x, y, z, ry),
      n = 10,
      rr = [[-3.4, 0.22], [-1.6, 0.42], [0.6, 0.95], [2.8, 1.8], [4.6, 3.0], [5.6, 4.1]],
      yy = 6.2,
      R = rr.map(q => [...Array(n)].map((_, i) => { const a = (i / n) * TAU; return [q[0] * s, (yy + q[0] * 0.16 + Math.cos(a) * q[1]) * s, Math.sin(a) * q[1] * s]; }));
    A.skin(R, (k, i) => mul(i % 2 ? WOOD[2] : C('#8a7258'), 0.92 + 0.16 * hsh(i, k)));
    for (const k of [2, 4, 5]) for (let i = 0; i < n; i++) A.limb(R[k][i], R[k][(i + 1) % n], (k === 5 ? 0.17 : 0.11) * s, (k === 5 ? 0.17 : 0.11) * s, k === 5 ? RED : IRON, 4);
    for (let i = 0; i < n; i++) A.tri(R[3][i], R[3][(i + 1) % n], [2.4 * s, (yy + 0.4) * s, 0], TAR[2], null);
    A.skin([A.ring(2.4 * s, -1.5, 9), A.ring(2.2 * s, 0.7, 9)], (k, i) => STONE[i % 4], STONE[2]);
    A.skin([A.ring(1.9 * s, 0.7, 9), A.ring(1.9 * s, 1.1, 9)], WOOD[1], WOOD[2]);
    for (const q of [-1, 1]) { A.limb([1.2 * s, 1, q * 1.3 * s], [1.2 * s, 5.3 * s, q * 1.0 * s], 0.17 * s, 0.15 * s, WOOD[1], 5); A.limb([-1.3 * s, 1, q * 1.1 * s], [0.6 * s, 5.2 * s, q * 0.8 * s], 0.14 * s, 0.14 * s, WOOD[1], 5); }
    return A;
  };
  // ---- the front half of a ship that found the rock ----
  const bow = (K0, x, y, z, ry, s, i, home) => {
    const K = lit(K0),
      A = at(K, x, y, z, ry, home ? 0 : -0.1, (hsh(i, 2) - 0.5) * 0.3),
      S = [[0, 1.0, 1.0], [1.8, 0.98, 1.0], [3.6, 0.84, 1.06], [5.2, 0.55, 1.2], [6.6, 0.1, 1.46]], // (along, half width, height of the rail)
      P = S.map(q => [[0, -1.5], [q[1] * 0.75, -0.6], [q[1] * 1.6, 0.9], [q[1] * 1.9, 2.5 * q[2]]]),
      c = [TAR, WOOD, SLATE][i % 3];
    for (let k = 0; k < S.length - 1; k++)
      for (const q of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const f = (a, b) => [S[a][0] * s, P[a][b][1] * s, q * P[a][b][0] * s];
          if (!home && k === 0 && hsh(j + q, i) < 0.4) continue; // (torn off)
          A.quad(f(k, j), f(k + 1, j), f(k + 1, j + 1), f(k, j + 1), j === 2 ? mul(DOOR[(i + 1) % 4], 0.85 + 0.2 * hsh(k, i)) : mul(c[(j + k) % c.length], 0.9 + 0.2 * hsh(k + j, i)), [S[k][0] * s, 1, 0]);
        }
    for (let k = 0; k < S.length - 1; k++) for (const q of [-1, 1]) A.limb([S[k][0] * s, P[k][3][1] * s, q * P[k][3][0] * s], [S[k + 1][0] * s, P[k + 1][3][1] * s, q * P[k + 1][3][0] * s], 0.13 * s, 0.13 * s, WOOD[2], 4);
    for (let k = 0; k < 3; k++) for (const q of [-1, 1]) A.limb([-0.3 * s - k * 0.95 * s, -1.2 * s, 0], [-0.4 * s - k * s, (1.9 - 0.5 * k) * s, q * 1.7 * s], 0.15 * s, 0.1 * s, WOOD[3], 4);
    A.limb([5.9 * s, 3.5 * s, 0], [9.6 * s, 5.3 * s, 0], 0.2 * s, 0.1 * s, WOOD[2], 5);
    if (home) {
      // the open end is boarded up: a door, two windows, a stove pipe
      const f = (u, yy, d) => [-(d || 0), yy, -u];
      A.quad([0, -1.6 * s, -1.6 * s], [0, -1.6 * s, 1.6 * s], [0, 2.5 * s, 1.95 * s], [0, 2.5 * s, -1.95 * s], WOOD[2], [3, 0, 0]);
      A.tri([0, 2.5 * s, -2.1 * s], [0, 2.5 * s, 2.1 * s], [0, 4.0 * s, 0], WOOD[0], [3, 3, 0]);
      for (const q of [-1, 1]) A.quad([-0.4, 2.35 * s, q * 2.4 * s], [4.2 * s, 2.7 * s, q * 1.6 * s], [4.4 * s, 3.9 * s, 0], [-0.4, 4.1 * s, 0], SLATE[(i + q + 4) % 4], [1, -5, 0]);
      A.box(-0.1, -0.8 * s, 0, 0.3, 2.0 * s, 1.0 * s, DOOR[i % 4]);
      for (const q of [-1, 1]) pane(A, f, q * 1.05 * s, 0.5 * s, 0.7 * s, 0.9 * s, 1, { frame: PLAIN[0], m: 3 });
      A.limb([1.6 * s, 3.3 * s, 0.7 * s], [1.6 * s, 5.0 * s, 0.7 * s], 0.17 * s, 0.17 * s, IRON, 5);
      const p = A.T([1.6 * s, 5.1 * s, 0.7 * s]);
      if (K0.smoke) K0.smoke.push(p);
    } else if (i % 2) A.limb([2.2 * s, -0.5 * s, 0], [1.5 * s, 9 * s, 0.6 * s], 0.24 * s, 0.13 * s, WOOD[1], 5);
    return A;
  };
  // ---- a tall narrow house for the heap, a lamp in every window ----
  const tall = (K0, x, y, z, ry, w, d, h, i) => {
    const K = lit(K0),
      A = at(K, x, y, z, ry),
      c = i % 4 === 1 ? STONE[i % 3] : PLAIN[(i * 3 + 1) % 5],
      rh = w * 0.62;
    A.box(0, -3, 0, w, h + 3, d, c);
    A.box(0, h - 0.18, 0, w + 0.3, 0.3, d + 0.35, WOOD[0]);
    for (const q of [-1, 1]) {
      A.tri([-w / 2, h, (q * d) / 2], [w / 2, h, (q * d) / 2], [0, h + rh, (q * d) / 2], c, [0, h, 0]);
      for (let k = 0; k < 3; k++) {
        const e = t => [q * (w / 2 + 0.35) * (1 - t), h + rh * t + 0.12 - (t ? 0 : 0.2)],
          a = e(k / 3), b = e((k + 1) / 3);
        A.quad([a[0] + q * 0.1, a[1] - 0.05, -d / 2 - 0.35], [a[0] + q * 0.1, a[1] - 0.05, d / 2 + 0.35], [b[0], b[1], d / 2 + 0.35], [b[0], b[1], -d / 2 - 0.35], SLATE[(k + i + (q > 0 ? 1 : 0)) % 4], [0, h - 3, 0]);
      }
    }
    const f = (u, yy, e) => [u, yy, d / 2 + (e || 0)],
      l = (u, yy, e) => [w / 2 + (e || 0), yy, u],
      r = (u, yy, e) => [-w / 2 - (e || 0), yy, -u];
    for (let yy = 0.6, n = 0; yy < h - 1.1; yy += 2.35, n++) for (const u of w > 4.4 ? [-0.27, 0.27] : [0]) if (n || u > 0 || w <= 4.4) pane(A, f, u * w, yy, 0.85, 1.35, 1, { frame: mul(c, 0.68), m: 3 });
    pane(A, f, 0, h + 0.25, 0.7, 1.05, 1, { frame: mul(c, 0.68), m: 3 });
    if (h > 4) { pane(A, l, 0, h - 1.9, 0.8, 1.2, 1, { frame: mul(c, 0.68), m: 3 }); pane(A, r, 0, h - 1.9, 0.8, 1.2, 1, { frame: mul(c, 0.68), m: 3 }); }
    if (i % 3 === 0) A.box(w * 0.22, h + rh * 0.4, -d * 0.2, 0.7, 1.9, 0.7, STONE[1]);
    if (i % 3 === 0 && K0.smoke && i % 2) K0.smoke.push(A.T([w * 0.22, h + rh * 0.4 + 2, -d * 0.2]));
    return A;
  };
  // ---- a thorn tree that has only ever known one wind ----
  const thorn = (K, x, y, z, s, leaf, rg) => {
    const c = leaf[Math.floor(rg() * leaf.length)],
      a = -0.7 + (rg() - 0.5) * 0.3,
      P = [[x, y - 0.4, z], [x + Math.cos(a) * 0.4 * s, y + 1.3 * s, z + Math.sin(a) * 0.4 * s], [x + Math.cos(a) * 1.5 * s, y + 2.3 * s, z + Math.sin(a) * 1.5 * s], [x + Math.cos(a) * 3.0 * s, y + 2.7 * s, z + Math.sin(a) * 3.0 * s]];
    WITCHY.tube(K.G, P, 4, t => (0.3 - 0.2 * t) * s, WOOD, 5, { s: (x * 7) | 0 });
    for (let k = 0; k < 4; k++) { const t = k / 3, r = (1.25 - 0.32 * t) * s; K.blob(K.G, x + Math.cos(a) * (1.2 + 2.5 * t) * s, y + (2.65 + 0.35 * t) * s, z + Math.sin(a) * (1.2 + 2.5 * t) * s, r, r * 0.45, r * 0.8, mul(c, 0.92 + 0.07 * k), (x * 13 + k) | 0, 0.2); }
  };
  const chain = (K, P, Q, sag, s) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]),
      n = Math.max(3, Math.round(L / (1.5 * s))),
      q = t => [0, 1, 2].map(j => P[j] + (Q[j] - P[j]) * t - (j === 1 ? Math.sin(t * Math.PI) * sag : 0));
    for (let k = 0; k < n; k++) {
      const a = q(k / n), b = q((k + 1.12) / n), m = [0, 1, 2].map(j => (a[j] + b[j]) / 2), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, w = 0.34 * s,
        o = k % 2 ? [0, w, 0] : [(-dz / l) * w, 0, (dx / l) * w];
      for (const e of [-1, 1]) { const M = m.map((v, j) => v + o[j] * e); K.limb(K.G, a, M, 0.13 * s, 0.15 * s, RUST[k % 3], 4); K.limb(K.G, M, b, 0.15 * s, 0.13 * s, RUST[k % 3], 4); }
    }
  };
  // a post with boards that all point somewhere else
  const signpost = (K, x, y, z, n, s) => {
    const A = at(K, x, y, z, 0, 0.05, -0.03);
    A.limb([0, -3, 0], [0, (n * 0.75 + 2.4) * s, 0], 0.2 * s, 0.15 * s, WOOD[1], 6);
    for (let k = 0; k < n; k++) {
      const p = A.T([0, (2.1 + k * 0.72) * s, 0]), B2 = at(K, p[0], p[1], p[2], k * 2.4 + 0.3, (hsh(k, 3) - 0.5) * 0.1, 0), l = (1.9 + hsh(k, 8)) * s, c = [PLAIN[0], DOOR[1], PLAIN[2], DOOR[0]][k % 4];
      for (const q of [-1, 1]) { const P = [[-0.5 * s, 0, q * 0.1], [l, 0, q * 0.1], [l + 0.5 * s, 0.27 * s, q * 0.1], [l, 0.54 * s, q * 0.1], [-0.5 * s, 0.54 * s, q * 0.1]]; for (let j = 1; j < 4; j++) B2.tri(P[0], P[j], P[j + 1], c, [0, 0, 0]); }
    }
    return A;
  };
  // the water wheel: drawn round the middle, turning about z. (Sruthan's are turned by life/murk-life.js)
  const wheel = (T, r, w) => {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, p = (t, q, z) => [Math.cos(t) * q, Math.sin(t) * q, z];
      for (const z of [-w / 2, w / 2]) { T.limb(p(a, r, z), p(b, r, z), 0.16, 0.16, WOOD[2], 4); if (i % 2 === 0) T.limb([0, 0, z], p(a, r, z), 0.13, 0.13, WOOD[0], 4); }
      T.quad(p(a, r * 0.8, -w / 2), p(a, r * 0.8, w / 2), p(a, r * 1.1, w / 2), p(a, r * 1.1, -w / 2), i % 2 ? WOOD[2] : WOOD[1]);
    }
    T.limb([0, 0, -w * 0.8], [0, 0, w * 0.8], 0.3, 0.3, IRON, 6);
  };

  // ---------- out at sea: one of six ----------
  const SEA = ['stack', 'lamp', 'ribs', 'sign', 'bow', 'pair'];
  const sea = (kind, seed, far) => {
    const nw = seaPlace('murk ' + (kind === 'stack' && seed % 2 ? 'stool' : kind), seed, far);
    if (nw) return nw;
    const o = { r: 2, sit: null, lamps: [] };
    o.mesh = prop(seed, P => {
      const G = new SUNKY.PropGeo(P),
        rg = rng(seed * 23 + 3),
        hex = c => '#' + new THREE.Color(...c).getHexString(),
        K = { G, limb: (g, a, b, r0, r1, c, n) => P.beam([a, b], u => lerp(r0, r1, u) + 0.004, far ? 3 : n || 4, hex(c)), blob: (g, x, y, z, rx, ry, rz, c) => far || G.frustum(x, y - ry, z, rx, rx * 0.5, ry * 1.6, 6, c) },
        lamp = p => { o.lamps.push(p); };
      K.D = G;
      K.LG = { tri() {}, quad() {} }; // (what shines is put there by sea-ambience.js)
      if (kind === 'stack') {
        const R = 3.4 + rg() * 3.4, h = 7 + rg() * 13, cx = (rg() - 0.5) * 2, r = far ? 2.3 : 1.35;
        columns(K, 0, 0, R, r, (x, z, i) => { const d = Math.hypot(x - cx, z) / R; return Math.max(0.6, h * (1 - Math.pow(d, 1.7)) * (0.72 + 0.4 * hsh(i, seed))); }, {});
        o.r = R + 0.6;
        o.sit = [cx, h * 1.02 + 0.2, 0];
      } else if (kind === 'lamp') {
        const y = 5.5 + rg() * 2.5, A = post(K, 0, 0, y, rg() * TAU, 1.35, { ax: (rg() - 0.5) * 0.22, az: (rg() - 0.5) * 0.22 });
        lamp(A.lamp);
        o.r = 1.1;
        o.sit = A.top;
      } else if (kind === 'pair') {
        const w = 6.5, a = rg() * TAU, q = [[Math.cos(a) * w, Math.sin(a) * w], [-Math.cos(a) * w, -Math.sin(a) * w]], T = q.map((p, i) => post(K, p[0], p[1], 7.5 + rg(), i ? a : a + Math.PI, 1.3, { ax: (rg() - 0.5) * 0.1, az: (rg() - 0.5) * 0.1 }));
        if (!far) rope(K, T[0].top, T[1].top, 1.6, 9, 'bells');
        T.forEach(t => lamp(t.lamp));
        o.line = q;
        o.r = 1.0;
        o.sit = T[0].top;
      } else if (kind === 'ribs') {
        const A = at(K, 0, 0, 0, rg() * TAU, 0.08, (rg() - 0.5) * 0.4), n = 7;
        for (let k = 0; k < n; k++) for (const q of [-1, 1]) {
          if (hsh(k + q, seed) < 0.16) continue;
          const x = (k - 3) * 2.0, w = 2.7 * Math.sqrt(1 - Math.pow((k - 3) / 4.6, 2)), h = (3.0 + 2.2 * hsh(k, seed + q)) * (1 + 0.05 * k);
          A.limb([x, -2.5, q * w * 0.4], [x, 0.9, q * w], 0.3, 0.27, TAR[k % 3], 5);
          A.limb([x, 0.9, q * w], [x + 0.2, h, q * w * 0.86], 0.27, 0.13, WOOD[(k + 1) % 4], 5);
        }
        A.limb([5.5, -2, 0], [9.0, 5.6, 0], 0.42, 0.25, WOOD[1], 5);
        for (const h of [1.1, 2.0]) A.limb([-5.4, h, 2.25], [1.5, h + 0.2, 2.75], 0.13, 0.13, WOOD[2], 4);
        o.r = 5;
        o.sit = A.T([9, 5.8, 0]);
      } else if (kind === 'sign') {
        const A = signpost(K, 0, 0, 0, 5, 1.5);
        o.r = 1.0;
        o.sit = A.T([0, 9.4, 0]);
      } else {
        const a = rg() * TAU, A = bow(K, 0, -0.4, 0, a, 1.5, 1 + 2 * Math.floor(rg() * 3));
        columns(K, Math.cos(a) * 3, Math.sin(a) * 3, 5.4, far ? 2.2 : 1.5, (x, z, i) => 0.7 + 1.6 * hsh(i, seed), {});
        o.r = 6;
        o.sit = A.T([14.2, 8.0, 0]);
      }
    });
    return o;
  };
  return { C, mul, hsh, BLACK, TOP, GUANO, MOSS, STONE, PLAIN, THATCH, SLATE, DOOR, BRASS, WOOD, TAR, ROPE, IRON, RUST, LAMP, RED, columns, low, upturned, post, rope, horn, net, ear, bow, tall, thorn, chain, signpost, wheel, SEA, sea };
})();

// ---------- the islands ----------
function* murkIsle(kind, K) {
  let G = K.G;
  const W = MURKY,
    { C, mul, hsh, STONE, WOOD, MOSS, PLAIN, BLACK, TOP } = W,
    at = SUNKY.at,
    K0 = K,
    // (on: what comes now is only said, not built: a model from Blender stands there. islands/great-parts.js)
    hush = on => { K = on ? greatNul(K0) : K0; G = K.G; },
    { R, thc, HX, HZ, rA, topY, limb, blob, seed } = K,
    LEAF = K.P.leaf,
    rg = rng(seed * 313 + 61),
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
    flat = (x, z, r) => { const L = [0, 1, 2, 3].map(k => topY(x + Math.cos(k * 1.57) * r, z + Math.sin(k * 1.57) * r)); return Math.max(...L) - Math.min(...L); },
    lmark = (x, z, r, name, id) => K.lms.push({ x, z, r, name, id }),
    // which way a door looks: to the landing, or to the nearest shore
    face = (x, z) => { const p = pl(rA(thc) * 0.9, 0); return Math.atan2(p[1] - z, p[0] - x) - Math.PI / 2; },
    homes = (n, s0, s1, o) => {
      o = o || {};
      const L = [];
      for (let t = 0; t < 700 && L.length < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.2),
          s = s0 + rg() * (s1 - s0);
        if (!dry(x, z, o.m || 5) || taken(x, z, 4.6 * s) || flat(x, z, 3 * s) > 2.2) continue;
        if (L.length % 5 === 4 && !o.plain) W.upturned(K, x, topY(x, z), z, rg() * TAU, 1.15 * s, L.length);
        else W.low(K, x, topY(x, z), z, face(x, z) + (rg() - 0.5) * 0.7, s, L.length + (seed % 3), { cold: L.length % 2 });
        put(x, z, 4.0 * s);
        L.push([x, z]);
      }
      return L;
    },
    trees = (n, m) => {
      for (let t = 0, k = 0; t < 300 && k < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.2);
        if (!dry(x, z, m || 3) || taken(x, z, 2)) continue;
        W.thorn(K, x, topY(x, z), z, 1.1 + rg() * 0.8, LEAF, rg);
        put(x, z, 2.6);
        k++;
      }
    },
    // heather and boulders
    heath = n => {
      for (let t = 0, k = 0; t < 400 && k < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.25);
        if (!dry(x, z, 2) || taken(x, z, 0.8)) continue;
        const s = 0.7 + rg() * 0.9;
        if (k % 4 === 3) blob(G, x, topY(x, z) + 0.2 * s, z, 1.2 * s, 0.8 * s, 1.0 * s, BLACK[k % 4], k, 0.25);
        else blob(K.D, x, topY(x, z) + 0.1, z, 1.3 * s, 0.55 * s, 1.2 * s, [C('#8a5a78'), C('#74506e'), MOSS[1]][k % 3], k, 0.25);
        k++;
      }
    },
    // the causeway: steps of black columns that go down into the sea from the shore, on a stretch of it
    causeway = function* (a, r, h) {
      const p = pol(a, rA(a) + r * 0.35),
        c = Math.cos(a), s = Math.sin(a);
      W.columns(K, p[0], p[1], r, 1.7, (x, z, i) => { const al = (x * c + z * s) / r; if (jetNear(p[0] + x, p[1] + z, 5) || Math.hypot(x, z) > r * (0.82 + 0.3 * hsh(i, 2))) return null; return Math.max(0.35, h * (0.55 - 0.62 * al) + 1.7 * (hsh(i, seed) - 0.5)); });
      const q = pol(a, rA(a) + r * 0.7);
      K.solid(q[0], q[1]);
      yield 0;
    },
    // a lamp by the way up from the jetty
    lampLand = (x, z, s) => W.post(K, x, z, 3.6 * s, rg() * TAU, s, { y0: topY(x, z) });

  if (kind === 'mist') {
    yield 'murk: the great horn';
    // ---- the horn on the headland, its mouth over the way in ----
    let ta = thc + 0.45, tb = thc - 0.5;
    for (let a = thc + 0.35; a < thc + 1.15; a += 0.02) if (rA(a) > rA(ta)) ta = a;
    for (let a = thc - 1.15; a < thc - 0.4; a += 0.02) if (rA(a) > rA(tb)) tb = a;
    const [bx, bz] = pol(ta, rA(ta) - 13),
      by = topY(bx, bz),
      q = (al, y, ac) => [bx + ux * al + vx * (ac || 0), by + y, bz + uz * al + vz * (ac || 0)],
      NEW = greatSet(K, 'great horn', bx, by, bz, thc),
      H = W.horn(NEW ? greatNul(K) : K, [q(-7, 1), q(-9.5, 8), q(-6, 17), q(3, 22.5), q(13, 23), q(22, 21.5)], 1.7, 10.2, { flare: 4.2 });
    K.big(H.throat[0], H.throat[1], H.throat[2], 11);
    lmark(bx, bz, 9, 'the great horn', 'greathorn');
    put(bx, bz, 13);
    // what carries it: two trestles, a boiler house with a tall pipe
    if (!NEW) for (const [al, y, w] of [[2, 19.2, 3.2], [13, 17.5, 3.8]]) {
      const S = [-1, 1].map(s => [q(al, y, s * 1.4), (() => { const p = q(al, 0, s * w); p[1] = dry(p[0], p[2], 1) ? topY(p[0], p[2]) - 1 : -4; return p; })()]);
      for (const s of S) limb(G, s[1], s[0], 0.62, 0.48, WOOD[1], 6);
      for (const t of [0.25, 0.6, 0.98]) { const m = s => [0, 1, 2].map(j => lerp(s[1][j], s[0][j], t)); limb(G, m(S[0]), m(S[1]), 0.36, 0.36, WOOD[2], 5); }
      for (const [a, b] of [[0.25, 0.6], [0.6, 0.98]]) limb(G, [0, 1, 2].map(j => lerp(S[0][1][j], S[0][0][j], a)), [0, 1, 2].map(j => lerp(S[1][1][j], S[1][0][j], b)), 0.22, 0.22, WOOD[0], 4);
    }
    {
      const p = q(-10, 0, 0),
        A = W.low(K, p[0], topY(p[0], p[2]), p[2], thc - Math.PI / 2, 1.9, 0, { w: 7.5, cold: 1 }),
        c = A.T([4.4, 0, -3]);
      if (!greatSet(K, 'great pipe', c[0], c[1], c[2], thc)) G.frustum(c[0], c[1] - 1, c[2], 1.1, 0.75, 17, 8, STONE[1]);
      if (!NEW) G.frustum(c[0], c[1] + 15.6, c[2], 1.0, 1.0, 1.0, 8, W.RED);
      K.smoke.push([c[0], c[1] + 17, c[2], 2.4]);
    }
    yield 0;
    // ---- the town: up the slope behind the bay, all doors to the water ----
    const L = homes(21, 1.15, 1.6, { m: 5 });
    yield 0;
    // washing lines of nets, lamps between the houses
    for (let k = 0; k < L.length; k += 2) { const p = L[k], a = rg() * TAU, x = p[0] + Math.cos(a) * 6, z = p[1] + Math.sin(a) * 6; if (dry(x, z, 3) && !taken(x, z, 0)) lampLand(x, z, 1.25); }
    yield 0;
    // ---- the way home, blindfold: two rows of posts in the water, a rope from each to the next ----
    const J = K.JET(), ja = J ? J.ja : thc, row = [];
    for (const s of [-1, 1]) {
      let last = null;
      for (let k = 0; k < 6; k++) {
        const al = R * (0.78 + 0.27 * k), ac = s * (15 + k * 1.6), p = [Math.cos(ja) * al - Math.sin(ja) * ac, Math.sin(ja) * al + Math.cos(ja) * ac];
        if (dry(p[0], p[1], -4)) { last = null; continue; }
        const A = W.post(K, p[0], p[1], 6.2 + 0.9 * hsh(k, s + 2), ja + (s > 0 ? -Math.PI / 2 : Math.PI / 2), 1.7, { ax: (hsh(k, 4 + s) - 0.5) * 0.12, az: (hsh(k, 7 + s) - 0.5) * 0.12 });
        K.solid(p[0], p[1]);
        row.push(p);
        if (last) W.rope(K, last, A.T([0, 5.0, 0]), 1.9, 12, k % 2 ? 'floats' : 'bells');
        last = A.T([0, 5.0, 0]);
        yield 0;
      }
    }
    // ---- the other point: columns stepping down, a cairn with a lamp on it ----
    for (const [a, r, h] of [[tb, 13, 15], [tb - 0.45, 11, 13], [ta + 0.5, 12, 15], [thc + 2.4, 13, 12], [thc - 2.3, 12, 14]]) yield* causeway(a, r, h);
    {
      const [x, z] = pol(tb, rA(tb) - 9), y = topY(x, z);
      const CN = greatSet(K, 'great cairn', x, y, z, thc);
      if (!CN) for (let k = 0; k < 6; k++) G.frustum(x, y - 0.8 + k * 1.35, z, 3.0 - k * 0.42, 2.6 - k * 0.42, 1.4, 7, STONE[k % 4], { rot: k });
      if (!CN) WITCHY.lantern(K, x, y + 9.3, z, 3.4, 'amber', true);
      put(x, z, 5);
      lmark(x, z, 4, 'the lamp cairn', 'cairn');
    }
    trees(9);
    heath(46);
    for (const [al, ac, a] of [[R * 0.62, -9, 1], [R * 0.8, 9, 2.2], [R * 0.55, 8, 0.3]]) { const p = pl(al, ac); if (!dry(p[0], p[1], -4) && !jetNear(p[0], p[1], 5)) K.boat(p[0], p[1], a); }
  } else if (kind === 'skerry') {
    yield 'murk: the black crown';
    // ---- a crown of columns, with a cleft in it ----
    const cx = HX * 0.35, cz = HZ * 0.35, r = R * 0.62, hh = 31,
      ca = thc + 0.5, c1 = Math.cos(ca), s1 = Math.sin(ca);
    W.columns(K, cx, cz, r, 1.9, (x, z, i) => {
      const d = Math.hypot(x, z) / r, ac = -x * s1 + z * c1, al = x * c1 + z * s1;
      if (Math.abs(ac) < 2.3) return topY(cx + x, cz + z) - 0.4;
      const pk = Math.exp(-Math.pow((ac - 7) / 8, 2)) * hh + Math.exp(-(Math.pow((ac + 9) / 6, 2) + Math.pow((al - 3) / 11, 2))) * hh * 0.72;
      return topY(cx, cz) + 1 + pk * Math.pow(Math.max(0, 1 - d * d), 0.8) * (0.86 + 0.24 * hsh(i, 3)) + 2.6 * hsh(i, 8);
    });
    put(cx, cz, r - 1);
    lmark(cx, cz, r * 0.8, 'the black crown', 'blackcrown');
    yield 0;
    for (let k = 0; k < 7; k++) yield* causeway(thc + 0.8 + k * 0.78, 7 + 4 * hsh(k, 5), 8 + 5 * hsh(k, 2));
    // ---- those that found it: bows up on the rock all round; three of them lived in ----
    for (let k = 0; k < 9; k++) {
      const a = thc + 0.62 + (k / 9) * (TAU - 1.1), d = rA(a) + (k % 3 === 0 ? -5 : 4 + 3 * hsh(k, 9)), [x, z] = pol(a, d), home = k % 3 === 0;
      if (taken(x, z, 2)) continue;
      W.bow(K, x, home ? topY(x, z) + 2.6 : 0.2, z, a + Math.PI + (hsh(k, 6) - 0.5) * 0.9 + (home ? Math.PI * 0.5 : 0), 1.5 + 0.5 * hsh(k, 4), k, home);
      put(x, z, 7);
      if (!home) K.solid(x, z);
      yield 0;
    }
    // every chart puts it somewhere else: the post on the landing agrees with all of them
    { const a = thc + 0.3, [x, z] = pol(a, rA(a) - 6); if (!jetNear(x, z, 2)) { W.signpost(K, x, topY(x, z), z, 6, 1.35); put(x, z, 2); } }
    for (const da of [-0.28, 0.5, -0.6]) { const [x, z] = pol(thc + da, rA(thc + da) - 4); if (!taken(x, z, 1)) lampLand(x, z, 1.4); }
    heath(20);
  } else if (kind === 'holm') {
    yield 'murk: the island that walks';
    hush(greatSet(K, 'great holm', 0, 0, 0, thc - Math.PI / 2));
    // ---- its shell: big worn plates all round the foot of the hill ----
    const n = 20, SH = [C('#6f7360'), C('#5f6455'), C('#7f8068'), C('#565c52')], SKIN = [C('#77806c'), C('#687260'), C('#879078'), C('#5c6656')];
    for (let i = 0; i < n; i++) {
      const a = thc + ((i + 0.5) / n) * TAU, w = Math.PI / n;
      if (Math.abs(wrapA(a - thc)) < 0.34 || jetNear(...pol(a, rA(a)), 5)) continue;
      const e = (t, r, y) => { const p = pol(a + t * w, rA(a + t * w) + r); return [p[0], y, p[1]]; },
        y1 = topY(...pol(a, rA(a) - 7)) + 0.7, c = SH[i % 4], ref = [0, -6, 0];
      G.quad(e(-1.02, -7, y1), e(1.02, -7, y1), e(1.0, 0.5, 4.4), e(-1.0, 0.5, 4.4), c, ref);
      G.quad(e(-1.0, 0.5, 4.4), e(1.0, 0.5, 4.4), e(0.86, 4.6, 1.5), e(-0.86, 4.6, 1.5), mul(c, 0.88), ref);
      G.quad(e(-0.86, 4.6, 1.5), e(0.86, 4.6, 1.5), e(0.8, 3.4, -3), e(-0.8, 3.4, -3), mul(c, 0.6), [0, 0, 0]);
      G.quad(e(-0.5, -4.5, y1 + 0.35), e(0.5, -4.5, y1 + 0.35), e(0.5, -0.4, 5.3), e(-0.5, -0.4, 5.3), i % 3 ? MOSS[i % 3] : mul(c, 1.15), ref);
      if (i % 5 === 0) yield 0;
    }
    // ---- the head, asleep on the water ----
    const ha = thc + 1.0, A = at(K, ...(p => [p[0], 0, p[1]])(pol(ha, rA(ha))), ha),
      ell = (x, y, w, h, m) => [...Array(10)].map((_, i) => { const t = (i / 10) * TAU, s = Math.sin(t); return [x, y + s * h * (s < 0 ? 0.8 : 1), Math.cos(t) * w * (1 + (m || 0) * (i % 2 ? 1 : -1))]; });
    A.skin([ell(-8, 4.5, 5.6, 5.0), ell(0, 5.4, 4.2, 4.0, 0.04), ell(6, 7.4, 3.5, 3.4, 0.05), ell(11, 9.4, 3.6, 3.5, 0.04), ell(13.5, 10.6, 5.6, 5.0), ell(18, 11.2, 7.2, 6.3), ell(23, 10.6, 7.0, 6.0), ell(28, 8.8, 5.0, 4.6), ell(31.5, 7.4, 2.8, 2.9), ell(32.6, 6.8, 1.1, 1.3)], (k, i) => (i > 0 && i < 4 && hsh(i, k) < 0.5 ? MOSS[(i + k) % 3] : SKIN[(i * 3 + k) % 4]), SKIN[0]);
    // the mouth, a brow over each eye, the lids down; a small tree has settled on top
    for (const s of [-1, 1]) {
      const ze = u => s * u;
      A.limb([16.5, 8.9, ze(6.4)], [24, 8.9, ze(6.15)], 0.3, 0.28, C('#2f382f'), 4);
      A.limb([24, 8.9, ze(6.15)], [29.4, 7.4, ze(4.0)], 0.28, 0.26, C('#2f382f'), 4);
      A.limb([29.4, 7.4, ze(4.0)], [32.7, 6.5, ze(0.9)], 0.26, 0.24, C('#2f382f'), 4);
      A.limb([18.4, 15.4, ze(5.2)], [26.0, 13.2, ze(5.6)], 1.15, 0.7, SKIN[2], 6);
      const e = A.T([22.6, 11.9, ze(6.7)]);
      blob(G, e[0], e[1], e[2], 1.9, 1.75, 1.9, SKIN[1], 1, 0.03);
      A.limb([20.9, 11.3, ze(8.1)], [24.6, 11.0, ze(7.9)], 0.2, 0.2, C('#232a24'), 4);
    }
    K.anim.eye = [...A.T([22.6, 12.0, 7.3]), ...A.T([22.6, 12.0, -7.3]), ha];
    { const p = A.T([18, 16.6, 0.5]); W.thorn(K0, p[0], p[1], p[2], 1.3, LEAF, rg); }
    for (const u of [10, 16, 22]) { const p = A.T([u, 0, 0]); K.solid(p[0], p[2]); }
    lmark(...(p => [p[0], p[2]])(A.T([20, 0, 0])), 7, 'the head', 'holmhead');
    yield 0;
    // ---- flippers and tail ----
    for (const [da, l] of [[0.42, 17], [1.62, 17], [2.85, 12], [-2.05, 12]]) {
      const a = thc + da + (da === 0.42 ? 0.02 : 0), p = pol(a, rA(a) - 1), F = at(K, p[0], 0, p[1], a), b = da < 1 ? -1 : 1;
      if (jetNear(...pol(a, rA(a) + 9), 8)) continue;
      const f = (x, y, w, t) => [[x, y, b * t - w], [x, y + 0.9, b * t], [x, y, b * t + w], [x, y - 1.4, b * t]];
      F.skin([f(-2, 1.8, 4, 0), f(l * 0.4, 1.6, 4.2, 1.5), f(l * 0.75, 0.9, 3.2, 4), f(l, 0.2, 1.0, 7)], (k, i) => SKIN[(i + k) % 4], SKIN[0]);
      const e = F.T([l * 0.6, 0, b * 2.5]);
      K.solid(e[0], e[2]);
    }
    { const a = ha + Math.PI, p = pol(a, rA(a)), F = at(K, p[0], 0, p[1], a), f = (x, y, w) => F.ring(1, 0, 6).map(q => [x, y + q[2] * w * 0.6, q[0] * w]); F.skin([f(0, 1.6, 2.4), f(6, 1.0, 1.4), f(11, 0.3, 0.3)], (k, i) => SKIN[(i + k) % 4]); }
    yield 0;
    const HOLM = K !== K0;
    hush();
    // ---- somebody has tried: a collar and chains to iron posts in the sea; one has come away ----
    const ch = (da, d, y, broken) => {
      const a = thc + da, p0 = pol(a, rA(a) - 2), p1 = pol(a + 0.1, rA(a) + d), T = [p0[0], 6.5, p0[1]];
      G.frustum(p1[0], -4, p1[1], 1.5, 1.1, 9.5, 8, W.RUST[1]);
      G.frustum(p1[0], 5.2, p1[1], 1.6, 1.6, 0.8, 8, W.RUST[2]);
      K.solid(p1[0], p1[1]);
      if (broken) { W.chain(K, [p1[0], 5, p1[1]], [p1[0] + (p0[0] - p1[0]) * 0.12, -1.5, p1[1] + (p0[1] - p1[1]) * 0.12], 0, 1.5); W.chain(K, T, [p0[0] + (p1[0] - p0[0]) * 0.3, -1, p0[1] + (p1[1] - p0[1]) * 0.3], 1, 1.5); }
      else W.chain(K, T, [p1[0], 5, p1[1]], 2.6, 1.5);
    };
    ch(-0.75, 21, 0, 0);
    ch(2.35, 20, 0, 1);
    ch(-1.45, 21, 0, 1);
    { const N = [...Array(12)].map((_, i) => { const t = (i / 12) * TAU; return A.T([5 - Math.sin(t) * 1.4, 7.0 + Math.sin(t) * 3.9, Math.cos(t) * 4.0]); }); if (!HOLM) for (let i = 0; i < 12; i++) limb(G, N[i], N[(i + 1) % 12], 0.42, 0.42, W.RUST[i % 3], 5); }
    // ---- on its back: a ring of stones that has slid, a cottage without a roof, trees ----
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, x = HX * 0.3 + Math.cos(a) * 6.5, z = HZ * 0.3 + Math.sin(a) * 6.5, S = at(K, x, topY(x, z), z, a, 0.1 + 0.18 * hsh(k, 2), 0.12), h = 3.2 + 2 * hsh(k, 7); S.skin([S.ring(1.0, -1, 5), S.ring(0.9, h * 0.6, 5), S.ring(0.5, h, 5)], (q, i) => STONE[(i + k) % 4], MOSS[k % 3]); }
    put(HX * 0.3, HZ * 0.3, 8.5);
    lmark(HX * 0.3, HZ * 0.3, 7, 'the stones that slid', 'slidstones');
    for (let t = 0; t < 60; t++) { const [x, z] = pol(rg() * TAU, R * (0.3 + 0.35 * rg())); if (taken(x, z, 4) || !dry(x, z, 8)) continue; const S = at(K, x, topY(x, z), z, rg() * 6, 0.05, 0.12); for (const [u, w, a, b, h] of [[0, -1.9, 5.4, 0.7, 2.4], [0, 1.9, 5.4, 0.7, 1.3], [2.5, 0, 0.7, 4.2, 3.6], [-2.5, 0, 0.7, 4.2, 2.0]]) S.box(u, -1.5, w, a, h + 1.5, b, STONE[Math.round(h) % 4]); put(x, z, 5); break; }
    { const p = pl(rA(thc) - 8, 7); if (!taken(p[0], p[1], 1)) W.signpost(K, p[0], topY(...p), p[1], 3, 1.2); }
    trees(12);
    heath(40);
  } else if (kind === 'rest') {
    yield 'murk: the old woman of the fog';
    // ---- she sits with her face to the landing, her shawl run out into the hill ----
    const S = 1.12, bx = -ux * R * 0.2, bz = -uz * R * 0.2, y0 = topY(bx, bz) - 3,
      A = at(greatSet(K, 'great cailleach', bx, y0, bz, thc - Math.PI / 2) ? greatNul(K) : K, bx, y0, bz, thc), N = 26,
      GREY = ['#6d7274', '#5f6467', '#7c8080', '#565b60'].map(C), HAIR = ['#dfe0d8', '#cbcec8', '#eeeee6'].map(C), FACE = ['#a8a59a', '#b5b1a4', '#9a978d'].map(C),
      ring = (y, rf, rb, rz, cx, fold) => [...Array(N)].map((_, i) => { const t = (i / N) * TAU, c = Math.cos(t), s = Math.sin(t), k = 1 + fold * (i % 2 ? 1 : -1) + fold * 0.7 * Math.sin(t * 5 + y); return [(cx + c * (c > 0 ? rf : rb) * k) * S, y * S, s * rz * k * S]; }),
      Q = [[0, 20, 13, 19, 0, 0.07], [6, 16.5, 11.5, 16, 0, 0.07], [10.5, 14.6, 10, 13.5, 0, 0.05], [12.6, 12.4, 9.5, 12, 0, 0.03], [13.6, 5.2, 9, 10.6, 0, 0.04], [19, 5.4, 8, 10.4, 0, 0.05], [24.5, 5.4, 7.2, 10.2, 0.2, 0.05], [28, 5.0, 6.4, 8.6, 0.8, 0.04], [30, 3.8, 4.8, 5.4, 1.4, 0.03]].map(q => ring(...q));
    A.skin(Q, (k, i) => { const u = hsh(i * 3, k + 2); return k < 2 ? (hsh(i * 3, 2) < 0.55 ? K.P.grass[i % 3] : i % 2 ? C('#6d5c68') : GREY[(i + k) % 4]) : k === 2 || k === 3 ? (u < 0.4 ? MOSS[i % 3] : GREY[(i + k) % 4]) : mul(GREY[(i * 3) % 4], (i % 2 ? 1.05 : 0.88) * (0.96 + 0.08 * hsh(i, k))); }, GREY[1]);
    put(bx + ux * 3, bz + uz * 3, 21 * S);
    // the head, bowed, under the shawl
    const hd = (P, col) => A.skin(P.map(q => [...Array(14)].map((_, i) => { const t = (i / 14) * TAU; return [(q[0] + Math.cos(t) * q[2]) * S, (q[1] - Math.cos(t) * q[2] * 0.34) * S, Math.sin(t) * q[3] * S]; })), col, GREY[2]);
    hd([[1.0, 29, 4.2, 4.4], [2.2, 31.5, 5.0, 5.0], [2.8, 34.5, 5.2, 5.1], [2.4, 37.4, 4.4, 4.4], [1.2, 39.4, 2.6, 2.7], [0.6, 40, 0.5, 0.6]], (k, i) => mul(GREY[(i * 3) % 4], i % 2 ? 1.06 : 0.94));
    const F = (x, y, z) => [(3.0 + x) * S, (33.4 + y - 0.3 * x) * S, z * S],
      fr = (y, d, w) => [[d - 1.6, y, -w], [d - 0.3, y, -w * 0.72], [d, y, 0], [d - 0.3, y, w * 0.72], [d - 1.6, y, w], [d - 4, y, 0]].map(p => F(...p));
    A.skin([fr(-4.4, 4.6, 1.1), fr(-3.2, 5.6, 2.2), fr(-1.4, 5.7, 3.2), fr(0.6, 5.7, 3.5), fr(2.4, 5.4, 3.2), fr(3.6, 4.4, 2.4)], (k, i) => FACE[(i + k) % 3], FACE[1]);
    A.skin([[F(5.4, 1.4, -0.5), F(5.4, 1.4, 0.5), F(6.0, 1.5, 0)], [F(5.5, -0.3, -0.85), F(5.5, -0.3, 0.85), F(7.7, -0.7, 0)], [F(5.4, -1.0, -0.6), F(5.4, -1.0, 0.6), F(6.7, -1.2, 0)]], (k, i) => FACE[(i + 1) % 3], FACE[2]); // (her nose)
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) { const e = t => F(5.85 - 0.35 * t, 0.55 - 0.35 * Math.sin(t * 3.1), s * (0.95 + 1.6 * t)); A.limb(e(k / 4), e((k + 1) / 4), 0.17 * S, 0.17 * S, C('#4a4a4a'), 4); } // (eyes shut)
      A.limb(F(5.9, 1.55, s * 0.8), F(5.3, 1.5, s * 2.7), 0.36 * S, 0.24 * S, HAIR[1], 5);
      // her hair: two white falls, all the way down over the knees into the heather
      for (let k = 0; k < 5; k++) { const z = s * (3.0 + k * 0.85); WITCHY.tube(A.K.G, [F(4.6 - k * 0.5, 3.0, s * (1.6 + k * 0.45)), F(4.7 - k * 0.5, -2, z * 0.95), [(6.6 - k * 0.3) * S, 23 * S, z * 1.18 * S], [(7.0 - k * 0.2) * S, 15.2 * S, z * 1.35 * S], [(13.6 - k * 0.5) * S, 12.2 * S, z * 1.5 * S], [(17.8 - k * 0.5) * S, 5 * S, z * 1.6 * S]].map(p => A.T(p)), 9, t => (0.62 - 0.2 * t) * S, HAIR, 5, { kn: 0.1, s: k * 5 }); }
      // her hands, round the cottage
      const sl = [[3, 22, s * 9.2], [8, 16.5, s * 9.6], [11, 14.2, s * 7.4]].map(p => A.T(p.map(q => q * S)));
      WITCHY.tube(A.K.G, sl, 5, t => (2.7 - 0.7 * t) * S, GREY, 8, { kn: 0.08 });
      for (let k = 0; k < 4; k++) WITCHY.tube(A.K.G, [[11, 14, s * (7.4 - k * 0.2)], [12.6 - k * 0.7, 14.6, s * (5.9 - k * 0.1)], [12.3 - k * 0.9, 13.4, s * 4.4]].map(p => A.T(p.map(q => q * S))), 3, t => (0.62 - 0.15 * t) * S, FACE, 5, { kn: 0.05 });
    }
    yield 0;
    // ---- the cottage with a light in the window, and no door ----
    {
      const p = A.T([8.4 * S, 13.0 * S, 0]), H = W.low(Object.assign({}, K), p[0], p[1], p[2], thc - Math.PI / 2, 1.0, 3, { wall: PLAIN[0], w: 6.4 }),
        f = (u, yy, e) => [u, yy, 2.42 + (e || 0)];
      H.box(0, 0, 2.33, 1.5, 1.95, 0.42, mul(PLAIN[0], 0.97)); // (where a door would be: more wall)
      SUNKY.pane(Object.assign({}, H, { K: Object.assign({}, K, { WG: K.LG }) }), f, 0, 0.5, 1.15, 1.2, 1, { m: 4, frame: STONE[2] });
      const q = H.T([0, 1.2, 3]);
      K.big(q[0], q[1], q[2], 4);
    }
    lmark(bx, bz, 15, 'the old woman', 'cailleach');
    // stones on the way up: she had company once
    for (let k = 0; k < 9; k++) { const a = thc + (k % 2 ? 0.34 : -0.34) + (hsh(k, 1) - 0.5) * 0.1, d = rA(a) * (0.93 - 0.045 * k), [x, z] = pol(a, d); if (taken(x, z, 0.5)) continue; const T = at(K, x, topY(x, z), z, a, 0.08, 0), h = 1.8 + 1.5 * hsh(k, 3); T.skin([T.ring(0.75, -1, 5), T.ring(0.7, h * 0.7, 5), T.ring(0.35, h, 5)], (q, i) => STONE[(i + k) % 4], MOSS[k % 3]); put(x, z, 1.2); }
    for (const [a, r, h] of [[thc + 1.6, 9, 8], [thc - 1.7, 10, 9], [thc + 2.9, 9, 7]]) yield* causeway(a, r, h);
    trees(9);
    heath(50);
  } else if (kind === 'streams') {
    yield 'murk: the streams';
    // ---- blades of rock, a stream between every two ----
    const n = 7, wh = [], WATER = [C('#a3c0be'), C('#b4cdca'), C('#97b6b5')], tilt = thc + 0.5, c1 = Math.cos(tilt), s1 = Math.sin(tilt), T0 = (al, ac) => [c1 * al - s1 * ac, s1 * al + c1 * ac];
    const HT = [];
    hush(greatSet(K, 'great blades', 0, 0, 0, tilt - Math.PI / 2));
    for (let k = 0; k < n; k++) {
      const ac = (k - 3) * 9.6, l = R * (1.0 - 0.05 * Math.pow(k - 3, 2)), h = [17, 30, 22, 41, 25, 33, 15][k], sh = [6, -7, 3, -4, 8, -6, 2][k], m = 9;
      HT.push(h);
      const P = [...Array(m + 1)].map((_, j) => { const t = j / m * 2 - 1, w = (1.9 + 0.8 * hsh(j, k)) * Math.pow(1 - Math.pow(Math.abs(t), 3), 0.6) + 0.3; return { al: t * l + sh, w, h: h * (0.42 + 0.58 * Math.pow(1 - t * t, 0.6)) * (0.8 + 0.34 * hsh(j + 3, k)), o: 1.4 * (hsh(j, k + 9) - 0.5) }; });
      const v = (p, s, y) => { const q = T0(p.al, ac + p.o + s * p.w); return [q[0], y, q[1]]; };
      for (let j = 0; j < m; j++) {
        const a = P[j], b = P[j + 1], mid = v({ al: (a.al + b.al) / 2, o: 0, w: 0 }, 0, h / 3);
        if (jetNear(mid[0], mid[2], 7) || (Math.abs(wrapA(Math.atan2(mid[2], mid[0]) - thc)) < 0.3 && Math.hypot(mid[0], mid[2]) > R * 0.55)) continue;
        for (const s of [-1, 1]) {
          G.quad(v(a, s * 1.35, -4), v(b, s * 1.35, -4), v(b, s * 1.05, b.h * 0.5), v(a, s * 1.05, a.h * 0.5), mul(BLACK[(j + k) % 4], s > 0 ? 1.05 : 0.95), mid);
          G.quad(v(a, s * 1.05, a.h * 0.5), v(b, s * 1.05, b.h * 0.5), v(b, s * 0.7, b.h), v(a, s * 0.7, a.h), mul(TOP[(j + k) % 3], 0.86), mid);
        }
        G.quad(v(a, -0.7, a.h), v(a, 0.7, a.h), v(b, 0.7, b.h), v(b, -0.7, b.h), (j + k) % 3 ? MOSS[(j + k) % 3] : TOP[0], [mid[0], -50, mid[2]]);
        if (j % 3 === 1) { const q = v({ al: (a.al + b.al) / 2, o: a.o, w: 0 }, 0, 0); put(q[0], q[2], 4); if (!dry(q[0], q[2], 0)) K.solid(q[0], q[2]); }
      }
      yield 0;
    }
    hush();
    // the streams: troughs on legs, each running its own way, spilling onto a wheel
    for (let k = 0; k < n - 1; k++) {
      const ac = (k - 2.5) * 9.6, dir = k % 2 ? 1 : -1, g0 = topY(...(p => [p[0], p[1]])(T0(dir * R * 0.34, ac))), y = g0 + Math.max(8.5, Math.min(HT[k], HT[k + 1]) * 0.5), x0 = -dir * R * 0.6, x1 = dir * R * 0.22, B2 = at(K, 0, 0, 0, tilt), r = Math.min(4.8, (y - g0) * 0.5), yw = g0 + r * 0.95;
      B2.quad([x0, y, ac - 1.1], [x1, y - 1.2, ac - 1.1], [x1, y - 1.2, ac + 1.1], [x0, y, ac + 1.1], WOOD[1], [0, 99, ac]);
      for (const s of [-1, 1]) B2.quad([x0, y - 0.1, ac + s * 1.1], [x1, y - 1.3, ac + s * 1.1], [x1, y - 0.2, ac + s * 1.3], [x0, y + 1.0, ac + s * 1.3], WOOD[s > 0 ? 2 : 0], [0, y, ac]);
      const m = 7;
      for (let j = 0; j < m; j++) { const q = t => [lerp(x0, x1, t), lerp(y, y - 1.2, t) + 0.55, 0]; const a = q(j / m), b = q((j + 1) / m); B2.quad([a[0], a[1], ac - 1.1], [b[0], b[1], ac - 1.1], [b[0], b[1], ac + 1.1], [a[0], a[1], ac + 1.1], WATER[j % 3], [0, -99, 0]); }
      for (let j = 0; j < 4; j++) { const u = lerp(x0, x1, (j + 0.5) / 4), yy = lerp(y, y - 1.2, (j + 0.5) / 4); for (const s of [-1, 1]) B2.limb([u, yy, ac + s * 0.9], [u, -3, ac + s * 1.7], 0.2, 0.24, WOOD[(j + 1) % 4], 4); }
      // where it falls
      const xf = x1 + dir * 0.6, F2 = [[x1, y - 0.65], [xf + dir * 0.7, y - 1.6], [xf + dir * 1.2, lerp(g0, y, 0.45)], [xf + dir * 1.3, g0 - 0.3]];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const z = q => ac + lerp(-1.0, 1.0, q / 3) * (1 + 0.12 * j); B2.quad([F2[j][0], F2[j][1], z(i)], [F2[j][0], F2[j][1], z(i + 1)], [F2[j + 1][0], F2[j + 1][1], z(i + 1)], [F2[j + 1][0], F2[j + 1][1], z(i)], WATER[(i + j) % 3], null); }
      const w = B2.T([xf + dir * (r + 0.9), yw, ac]);
      wh.push([w[0], w[1], w[2], tilt, r, -dir]);
      for (const s of [-1, 1]) B2.limb([xf + dir * (r + 0.9), yw, ac + s * 1.7], [xf + dir * (r + 0.9), -3, ac + s * 2.2], 0.3, 0.36, WOOD[1], 5);
      put(w[0], w[2], r);
      if (!dry(w[0], w[2], 0)) K.solid(w[0], w[2]);
      // the stream on the ground below, still in a hurry
      for (let j = 0; j < 9; j++) { const u = xf + dir * (1.2 + j * 2.6), p = B2.T([u, 0, ac]), p2 = B2.T([u + dir * 2.7, 0, ac]); if (!dry(p[0], p[2], 1) || !dry(p2[0], p2[2], 1)) break; B2.quad([u, topY(p[0], p[2]) + 0.25, ac - 1.5], [u + dir * 2.7, topY(p2[0], p2[2]) + 0.25, ac - 1.5], [u + dir * 2.7, topY(p2[0], p2[2]) + 0.25, ac + 1.5], [u, topY(p[0], p[2]) + 0.25, ac + 1.5], WATER[j % 3], [0, -99, 0]); }
      yield 0;
    }
    K.anim.wheels = wh;
    lmark(0, 0, R * 0.5, 'the seven streams', 'streams');
    // a rope bridge along the tops
    for (let k = 0; k < n - 1; k++) { const p = i => { const q = T0([6, -7, 3, -4, 8, -6, 2][i], (i - 3) * 9.6); return [q[0], HT[i] * 0.93 + 1, q[1]]; }, a = p(k), b = p(k + 1); W.rope(K, a, b, 1.5, 7); W.rope(K, [a[0], a[1] - 1.1, a[2]], [b[0], b[1] - 1.1, b[2]], 1.5, 7); for (let j = 1; j < 9; j++) { const t = j / 9; K.D.box(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 1.1 - 1.5 * Math.sin(t * Math.PI), lerp(a[2], b[2], t), 1.1, 0.12, 0.5, WOOD[j % 4], tilt + 1.57); } }
    for (let k = 0; k < 5; k++) yield* causeway(thc + 0.9 + k * 1.1, 6 + 3 * hsh(k, 5), 6 + 3 * hsh(k, 2));
    heath(24);
  } else if (kind === 'hold') {
    yield 'murk: a lamp in every window';
    // ---- a hill of houses. Nobody has seen the hill for three hundred years ----
    const cx = HX * 0.2, cz = HZ * 0.2, y0 = topY(cx, cz) - 1.5, T = [[21, 0, 7], [17.2, 5.4, 7.4], [13.6, 11, 7.6], [10.2, 17, 7.6], [7.0, 23.4, 7.8], [3.8, 30.2, 8]];
    let i = 0;
    for (const [k, [r, y, h]] of T.entries()) {
      const n = Math.round((TAU * r) / 5.3);
      G.frustum(cx, y0 + y - 3, cz, r - 1.2, r - 2.2, h + 1, 14, BLACK[k % 4]);
      for (let j = 0; j < n; j++) {
        const a = thc + (j / n) * TAU + k * 0.37, t = hsh(j, k + 3), rr = r + (t - 0.5) * 1.6, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
        W.tall(K, x, y0 + y, z, a - Math.PI / 2, 3.9 + 1.4 * hsh(j, k), 4.4, h * (0.72 + 0.62 * t), ++i);
        if (j % 5 === 4) yield 0;
      }
    }
    put(cx, cz, 24);
    {
      // on top of it all the lamp-house: eight panes, a pointed cap, a gold bird
      const y = y0 + 37.5, A = at(greatSet(K, 'great lamphouse', cx, y, cz, thc - Math.PI / 2) ? greatNul(K) : K, cx, y, cz, 0);
      A.skin([A.ring(3.4, -4, 8), A.ring(3.0, 4.5, 8), A.ring(3.9, 5.0, 8), A.ring(3.9, 5.5, 8)], (k, j) => (k > 1 ? WOOD[0] : STONE[j % 4]), WOOD[2]);
      A.skin([A.ring(2.3, 5.5, 8), A.ring(2.7, 8.2, 8), A.ring(2.2, 10.4, 8)], (k, j) => W.LAMP[(j + k) % 2], null, K.LG);
      for (let j = 0; j < 8; j++) { const p = A.ring(2.75, 5.5, 8)[j]; A.limb(p, [p[0], 10.6, p[2]], 0.16, 0.16, W.IRON, 4); }
      A.skin([A.ring(3.7, 10.4, 8), A.ring(1.6, 13.0, 8), A.ring(0.2, 16.5, 8)], (k, j) => W.SLATE[(j + k) % 4], W.SLATE[0]);
      if (A.K === K) SUNKY.vane(A, 0, 16.4, 0, 1.4);
      const c = A.T([0, 8, 0]);
      K.big(c[0], c[1], c[2], 8);
      lmark(cx, cz, 14, 'the heap of houses', 'heap');
    }
    // stairs up between the houses, from the landing
    for (let k = 0; k < 44; k++) { const t = k / 44, r = lerp(25.5, 8, t), a = thc - 0.15 + 0.9 * t, x = cx + Math.cos(a) * (r + 2.6), z = cz + Math.sin(a) * (r + 2.6), y = y0 + Math.max(0.6, t * 27); K.D.box(x, y - 0.4, z, 2.2, 0.4, 0.9, STONE[k % 4], a); }
    // strings of lamps down to posts at the water's edge
    for (let k = 0; k < 7; k++) {
      const a = thc + 0.5 + (k / 7) * TAU, [x, z] = pol(a, rA(a) + 5);
      if (jetNear(x, z, 6)) continue;
      const P = W.post(K, x, z, 5.5, a + 1.57, 1.5), q = [cx + Math.cos(a) * 11, y0 + 27, cz + Math.sin(a) * 11];
      K.solid(x, z);
      WITCHY.string(K, q, P.top, 4, 9, 1.0);
      yield 0;
    }
    for (let k = 0; k < 5; k++) yield* causeway(thc + 0.8 + k * 1.12, 6 + 3 * hsh(k, 5), 6 + 3 * hsh(k, 2));
    homes(4, 0.95, 1.1, { m: 3.5, plain: 1 });
    heath(18);
  } else if (kind === 'corran') {
    yield 'murk: nets for the fog';
    // ---- the nets, as high as masts, along the outside of the sickle ----
    let nn = 0;
    for (let k = 0; k < 9; k++) {
      const a = thc + 1.25 + (k / 9) * (TAU - 2.35), w = 7.2 / rA(a), p = pol(a - w, rA(a - w) + 1 + 4 * hsh(k, 3)), q = pol(a + w, rA(a + w) + 1 + 4 * hsh(k + 1, 3));
      if (jetNear(p[0], p[1], 5) || jetNear(q[0], q[1], 5)) continue;
      W.net(K, p, q, 0.4, 14 + 6 * hsh(k, 7), k);
      put((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 5);
      for (const e of [p, q]) if (!dry(e[0], e[1], 0)) K.solid(e[0], e[1]);
      nn++;
      yield 0;
    }
    // ---- the ears: one on either horn of the sickle, a bigger one in the middle ----
    let ta = thc + 0.45, tb = thc - 0.5;
    for (let a = thc + 0.35; a < thc + 1.15; a += 0.02) if (rA(a) > rA(ta)) ta = a;
    for (let a = thc - 1.15; a < thc - 0.4; a += 0.02) if (rA(a) > rA(tb)) tb = a;
    for (const [a, r, s, ry] of [[ta, rA(ta) - 8, 1.7, thc + 0.35], [tb, rA(tb) - 8, 1.55, thc - 0.5], [Math.atan2(HZ, HX), Math.hypot(HX, HZ) * 0.7, 2.5, thc + 0.05]]) {
      const [x, z] = pol(a, r);
      if (!greatSet(K, 'great ear', x, topY(x, z), z, ry - Math.PI / 2, s)) W.ear(K, x, topY(x, z), z, ry, s);
      put(x, z, 5 * s);
      if (s > 2) lmark(x, z, 8, 'the great ear', 'greatear');
      yield 0;
    }
    // ---- what they catch: jars on a rack by the landing, each with a little fog in it ----
    { const p = pol(thc - 0.34, rA(thc - 0.34) - 6), A = at(K, p[0], topY(...p), p[1], thc - Math.PI / 2 - 0.3); for (const y of [0.9, 2.1, 3.3]) { A.box(0, y, 0, 6.2, 0.16, 1.0, WOOD[2]); for (let k = 0; k < 7; k++) { const x = -2.6 + k * 0.87; A.skin([A.ring(0.3, y + 0.16, 6, 0, x, 0), A.ring(0.33, y + 0.6, 6, 0, x, 0), A.ring(0.17, y + 0.8, 6, 0, x, 0)], k % 3 ? C('#cfe0dc') : C('#fff0cc'), WOOD[1], K.LG); } } for (const u of [-3, 3]) A.limb([u, -1, 0], [u, 4.3, 0], 0.17, 0.15, WOOD[1], 5); put(p[0], p[1], 4); }
    homes(10, 1.05, 1.35, { m: 4 });
    for (const da of [0.3, -0.62, 0.7]) { const [x, z] = pol(thc + da, rA(thc + da) - 3.5); if (!taken(x, z, 1)) lampLand(x, z, 1.4); }
    trees(5);
    heath(30);
    for (const da of [0.5, -0.5]) { const p = pol(thc + da, rA(thc + da) + 6); if (!jetNear(p[0], p[1], 4)) K.boat(p[0], p[1], rg() * 6); }
  }
}
