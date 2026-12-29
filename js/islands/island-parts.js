// =====================================================================
//  A LARGE ISLAND, MADE OF DIFFERENT PARTS. One coast (island-shape.js), cut into parts. Each part is one run of the ordinary generator
//  (lab-islands.js) with settings of its own: its rock, its growth, its houses. So close to, it is as fine as a small island, it is built,
//  swapped for its far model and thrown away by itself, and the game (which asks ISL) sees a row of islands lying against each other.
//  What they share, so that the seams don't show: the coastline, the height of the land, the colour of the grass, the width of the beach.
//    BIG[name] = { x, z, seed, coast: { spine, bites, rough } (as a plan in island-shape.js), hills: [[x, z, height, radius] ...], parts: [ ... ] }
//    a part:  name   what it is called
//             at     [x, z] its heart: every spot belongs to the part whose heart is nearest (metres from the middle of the island)
//             shore  'cliff' or 'beach'            wide   how broad that beach is (12)
//             edge   how high the land stands at the coast (cliff 14, beach 1.7)
//             high   how high further in, reached after `rise` metres       rough   how bumpy
//             reach  how far (m) its height pushes into its neighbours: a beach takes 30 of them, so that the cliff next door comes down in time
//             kind   'marsh' (creeks) or 'dunes', if the ground is not just ground
//             dials  what the generator should make of it (settingsFor)
//             things what grows and stands there (partThings, below)
// =====================================================================
const BIG = {},
  BIG_AT = {};
// the whole: its coast, its height, who owns what. Made once
function* bigMake(name) {
  if (BIG_AT[name]) return BIG_AT[name];
  const S = BIG[name],
    T = S.tau || 20,
    C = yield* shapeCoast(S.coast, S.seed, 3),
    K = S.parts,
    PT = K.map(p => ({ x: p.at[0], z: p.at[1], reach: p.reach === undefined ? (p.shore === 'beach' ? 46 : 0) : p.reach, soft: p.shore === 'beach' ? 1 : 0, wide: p.wide || 12, edge: p.edge === undefined ? (p.shore === 'beach' ? 1.7 : 14) : p.edge, high: p.high || 0, rise: p.rise || 60, rough: p.rough === undefined ? 1 : p.rough, kind: p.kind }));
  // metres from the coast, on a grid
  const H = 4, X0 = C.x0 - 60, Z0 = C.z0 - 60, W = Math.ceil((C.x1 - C.x0 + 120) / H) + 2, V = Math.ceil((C.z1 - C.z0 + 120) / H) + 2, G = new Float32Array(W * V), near = shapeNear(C.O, C.NR);
  let t0 = performance.now();
  for (let j = 0; j < V; j++)
    for (let i = 0; i < W; i++) {
      G[j * W + i] = near(X0 + i * H, Z0 + j * H)[0];
      if ((i & 31) === 0 && performance.now() - t0 > 2.5) { yield 0; t0 = performance.now(); }
    }
  // (the borders between the parts wander: every place is asked for a little way off, now this side, now that)
  const HW = 12, WW = Math.ceil((C.x1 - C.x0 + 120) / HW) + 2, WV = Math.ceil((C.z1 - C.z0 + 120) / HW) + 2, WX_ = new Float32Array(WW * WV), WZ_ = new Float32Array(WW * WV), wo = [0, 0];
  for (let j = 0; j < WV; j++)
    for (let i = 0; i < WW; i++) {
      const x = X0 + i * HW, z = Z0 + j * HW, k = j * WW + i;
      WX_[k] = 95 * fbm(x * 0.0095 + 3, z * 0.0095, S.seed + 411) + 34 * fbm(x * 0.031, z * 0.031 + 7, S.seed + 412);
      WZ_[k] = 95 * fbm(x * 0.0095, z * 0.0095 + 5, S.seed + 413) + 34 * fbm(x * 0.031 + 9, z * 0.031, S.seed + 414);
      if ((i & 31) === 0 && performance.now() - t0 > 2.5) { yield 0; t0 = performance.now(); }
    }
  const warp = (x, z) => {
    const fx = clamp((x - X0) / HW, 0, WW - 1.001), fz = clamp((z - Z0) / HW, 0, WV - 1.001), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * WW + i, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b;
    wo[0] = x + WX_[k] * w0 + WX_[k + 1] * w1 + WX_[k + WW] * w2 + WX_[k + WW + 1] * w3;
    wo[1] = z + WZ_[k] * w0 + WZ_[k + 1] * w1 + WZ_[k + WW] * w2 + WZ_[k + WW + 1] * w3;
    return wo;
  };
  const d = (x, z) => {
      const fx = clamp((x - X0) / H, 0, W - 1.001), fz = clamp((z - Z0) / H, 0, V - 1.001), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * W + i;
      return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + W] * (1 - a) + G[k + W + 1] * a) * b;
    },
    w = new Float64Array(K.length),
    // how much each part has to say about a spot (adds up to 1). reach: with the beaches pushing outward
    weigh = (x, z, reach) => {
      let m = -1e9, s = 0;
      const q = warp(x, z), X = q[0], Z = q[1];
      for (let k = 0; k < w.length; k++) {
        const v = (w[k] = (reach ? PT[k].reach : 0) - Math.hypot(X - PT[k].x, Z - PT[k].z));
        if (v > m) m = v;
      }
      for (let k = 0; k < w.length; k++) s += w[k] = w[k] - m < -8 * T ? 0 : Math.exp((w[k] - m) / T);
      for (let k = 0; k < w.length; k++) w[k] /= s;
      return w;
    },
    sd = S.seed,
    endOf = q => smooth(0.3, 0.44, q), // (how much of the shore is a beach: 0 where the cliff still stands, 1 where it is gone)
    y = (x, z) => {
      const e = d(x, z), W2 = weigh(x, z, true), n1 = fbm(x * 0.021 + 3, z * 0.021, sd + 401), n2 = fbm(x * 0.06, z * 0.06 + 5, sd + 402), n3 = fbm(x * 0.12, z * 0.12, sd + 403);
      let r = 0, q = 0, lo = 0;
      for (let k = 0; k < W2.length; k++) if (PT[k].soft) q += W2[k], lo += W2[k] * PT[k].edge;
      for (let k = 0; k < W2.length; k++) {
        if (W2[k] < 0.001) continue;
        const p = PT[k], u = smooth(0, p.rise, e);
        let v = p.edge + (p.high - p.edge) * u * (1 - 0.25 * (1 - u));
        if (p.kind === 'marsh') {
          // (creeks: the sea stands in them)
          const c = Math.abs(fbm(x * 0.024, z * 0.024 + 9, sd + 404));
          v += 0.35 * n2 - 2.1 * smooth(0.075, 0.02, c) * smooth(2, 9, e);
        } else if (p.kind === 'dunes') {
          const c = 1 - Math.abs(fbm(x * 0.03 + 0.4 * n1, z * 0.044, sd + 405)) * 3.2;
          v += p.rough * 5.2 * Math.pow(Math.max(0, c), 1.6) * smooth(5, 22, e);
        } else if (p.soft) v += p.rough * (1.6 * n1 + 0.7 * n2) * smooth(3, 30, e) + 0.15 * n3;
        // (the rim of a cliff rises and dips; stretches and steps, as on the small islands)
        else v += p.rough * (p.edge * (0.32 * clamp(n1 * 2.6, -1, 1) + 0.1 * n2) + 0.4 * n3);
        r += v * W2[k];
      }
      // where a cliff gives way to a beach it doesn't sink along the shore: it ends. Behind that end the land comes down to the sand as a steep hillside
      const g = endOf(q);
      if (g > 0 && q < 0.985) {
        lo /= q;
        const run = 36 * (1 - smooth(0.7, 0.985, q)), up = r > lo ? smooth(0, 1, clamp(e / Math.max(run, 0.01), 0, 1)) : 1;
        r += g * (1 - up) * (lo - r);
      }
      if (S.hills)
        for (const q of S.hills) {
          const h = Math.hypot(x - q[0], z - q[1]) / q[3];
          if (h >= 1) continue;
          const u = 1 - h + 0.16 * n1 * (1 - h) * 2;
          r += q[2] * Math.pow(clamp(u, 0, 1), 1.5) * smooth(4, 26, e) * (1 + 0.25 * n2);
        }
      return r;
    };
  // ---- the parts' own outlines: the coast cut along the lines halfway between two hearts ----
  const parts = K.map((p, i) => {
    let P = C.O.map((q, k) => [q[0], q[1], C.NR[k][0], C.NR[k][1], 0]);
    for (let j = 0; j < K.length; j++) {
      if (j === i || !P.length) continue;
      const a = PT[i], b = PT[j], nx = b.x - a.x, nz = b.z - a.z, c = (nx * (a.x + b.x) + nz * (a.z + b.z)) / 2, s = q => c - nx * q[0] - nz * q[1], Q = [];
      // runs of coast on our side of the line, each from where it comes over to where it goes back
      const runs = [];
      let run = null, first = null;
      for (let k = 0; k < P.length; k++) {
        const u = P[k], v = P[(k + 1) % P.length], su = s(u), sv = s(v);
        if (su >= 0) {
          if (!run) run = first = []; // (it began in the middle of one)
          run.push(u);
        }
        if (su >= 0 !== sv >= 0) {
          const t = su / (su - sv), I = [0, 1, 2, 3].map(m => u[m] + (v[m] - u[m]) * t);
          if (su >= 0) {
            run.push([...I, 1]); // (from here along the cut)
            if (run !== first) runs.push(run);
            run = null;
          } else run = [[...I, u[4]]];
        }
      }
      if (!runs.length && first && run === first) { P = first; continue; } // (the line doesn't touch it)
      if (first) runs.push(run && run !== first ? run.concat(first) : first);
      else if (run) runs.push(run);
      if (!runs.length) { P = []; continue; }
      // the line may cross more than one arm of the land: ends that belong together are neighbours along it. Keep the piece with our heart in it
      const al = q => -nz * q[0] + nx * q[1], ends = runs.flatMap((r, m) => [[al(r[0]), m, 0], [al(r[r.length - 1]), m, 1]]).sort((p, q) => p[0] - q[0]), mate = new Map();
      for (let m = 0; m + 1 < ends.length; m += 2) { mate.set(ends[m][1] * 2 + ends[m][2], ends[m + 1]); mate.set(ends[m + 1][1] * 2 + ends[m + 1][2], ends[m]); }
      const done = new Set(), has = L => { let c = false; for (let m = 0, n = L.length - 1; m < L.length; n = m++) if (L[m][1] > a.z !== L[n][1] > a.z && a.x < ((L[n][0] - L[m][0]) * (a.z - L[m][1])) / (L[n][1] - L[m][1]) + L[m][0]) c = !c; return c; },
        size = L => (has(L) ? 1e7 : 0) + Math.abs(L.reduce((s, p, m) => { const q = L[(m + 1) % L.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
      for (let m = 0; m < runs.length; m++) {
        if (done.has(m)) continue;
        const L = [];
        for (let r = m; !done.has(r); ) { done.add(r); L.push(...runs[r]); const e = mate.get(r * 2 + 1); if (!e || e[2]) break; r = e[1]; }
        if (size(L) > size(Q)) Q.length = 0, Q.push(...L);
      }
      P = Q;
    }
    // the cuts in steps as short as the coast's
    const O = [], N = [], F = [];
    for (let k = 0; k < P.length; k++) {
      const u = P[k], v = P[(k + 1) % P.length], l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      if (l < 0.02) continue;
      O.push([u[0], u[1]]);
      N.push([u[2], u[3]]);
      F.push(0);
      if (!u[4]) continue;
      const n = Math.max(1, Math.round(l / 1.25)), ex = (v[1] - u[1]) / l, ez = -(v[0] - u[0]) / l;
      if (P[(k - 1 + P.length) % P.length][4]) N[N.length - 1] = [ex, ez], (F[F.length - 1] = 1);
      for (let m = 1; m < n; m++) {
        O.push([u[0] + ((v[0] - u[0]) * m) / n, u[1] + ((v[1] - u[1]) * m) / n]);
        N.push([ex, ez]);
        F.push(1);
      }
    }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const q of O) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    const ox = Math.round((x0 + x1) / 2), oz = Math.round((z0 + z1) / 2), r = Math.max(...O.map(q => Math.hypot(q[0] - ox, q[1] - oz)));
    return { O: O.map(q => [q[0] - ox, q[1] - oz]), N, F, ox, oz, r, area: Math.abs(O.reduce((s, p, m) => { const q = O[(m + 1) % O.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2) };
  });
  {
    const left = C.area - parts.reduce((s, p) => s + p.area, 0);
    if (Math.abs(left) > 40) console.warn(name + ': ' + Math.round(left) + ' m2 of its land belong to no part (a heart whose land falls apart in two: move it)');
  }
  yield 0;
  const at = (x, z) => { let b = 0, m = 1e9; for (let k = 0; k < PT.length; k++) { const q = Math.hypot(x - PT[k].x, z - PT[k].z); if (q < m) m = q, (b = k); } return b; },
    mixAt = (x, z, f) => { const W2 = weigh(x, z, true); let s = 0; for (let k = 0; k < W2.length; k++) s += W2[k] * PT[k][f]; return s; };
  return (BIG_AT[name] = { S, C, d, y, parts, weigh, at, soft: (x, z) => smooth(0.36, 0.62, mixAt(x, z, 'soft')), end: (x, z) => mixAt(x, z, 'soft'), wide: (x, z) => mixAt(x, z, 'wide'), len: C.len });
}
// all of it at once (the tests, and tools/far-bake)
function bigFull(name) {
  const it = bigMake(name);
  let r;
  while (!(r = it.next()).done);
  return r.value;
}
// for the island list: one entry for each part (what world-data.js makes of an island). One island: they all carry its name.
// The first, with the harbour, is the island for whoever keeps lists of islands: isles() in world-meshes.js
function bigObjs(name) {
  const S = BIG[name],
    K = (!window.BIG_FRESH && typeof BIG_BAKED !== 'undefined' && BIG_BAKED[name]) || bigBase(name),
    first = Math.max(0, S.parts.findIndex(p => p.land && p.dials.market === 'On'));
  return S.parts
    .map((p, i) => {
      const q = K.parts[i], at = v => [v[0] - q.ox, v[1] - q.oz];
      return {
        name: S.title || name, place: p.name, part2: i !== first, x: S.x + q.ox, z: S.z + q.oz, seed: S.seed * 10 + i, r: Math.ceil(q.r), h: Math.round(Math.max(p.edge || 8, p.high || 0) + 8),
        feat: p.dials.life === 'Inhabited' ? 'village' : 'none', shape: 'round', big: name, edge: q.edge,
        form: Object.assign({ kind: 'part', of: name, i, hero: at(p.hero || p.at), tiers: (p.tiers || []).map(t => [...at(t), t[2], t[3]]) }, p.land && { land: at(p.land) }),
        dials: Object.assign({ arch: 'Mesa', cliff: 'Cut stone', character: 'Green', feature: 'None', falls: 'Off', life: 'Wild', hero: 'None', fix: true, stacks: 0, cove: 0, green: 0.25, height: Math.max(8, p.edge || 8), marks: 'none', bare: !p.land }, p.dials, { part: p })
      };
    })
    .sort((a, b) => a.part2 - b.part2);
}
// what big-baked.js keeps of it
function bigBase(name) {
  return { parts: bigFull(name).parts.map(q => ({ ox: q.ox, oz: q.oz, r: Math.ceil(q.r), edge: q.O.filter((_, i) => i % 7 === 0).flatMap(p => [Math.round(p[0]), Math.round(p[1])]) })) };
}
// ---------- what grows and stands on a part ----------
// things: [[what, how many on a hectare, from, to (metres from the coast), size, how much in clumps (0..1)] ...] scattered,
//   or { at: [x, z], ... } set down by hand, metres from the middle of the island:
//   { homes: n, at, r }  a village: houses in loose rows, their fronts to the sea     { stilts: n, at }  huts on legs in the water, from there along the shore
//   { set: model, at, turn, size, cols, sink, up }  one model      { fields: n, at, turn }  strips of crops      { fence: [[x, z] ...] }
//   { stakes: n, at, out }  a row of poles out into the water
// K: the part while it is being built, with the generator's own helpers
function* partThings(K) {
  const { L, SH, P, G, topY, free, occupied, rg, WG, lms, STK, big, ox, oz, H } = K,
    col = H.col, mul = H.mul, mix = H.mix,
    bark = col('#6b4a34'),
    slope = (x, z) => Math.hypot(topY(x + 1, z) - topY(x - 1, z), topY(x, z + 1) - topY(x, z - 1)) / 2,
    set = (n, cols, x, y, z, ry, s, sy, sz) => {
      isleSet(G, n, cols, x, y, z, ry, s, sy, sz);
      if (BAKED[n + ' glow'] && WG) isleSet(WG, n + ' glow', cols, x, y, z, ry, s, sy, sz);
    },
    seaward = (x, z) => { const e = 6, gx = big.d(x + ox + e, z + oz) - big.d(x + ox - e, z + oz), gz = big.d(x + ox, z + oz + e) - big.d(x + ox, z + oz - e), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; },
    face = (x, z) => { const s = seaward(x, z); return Math.atan2(-s[0], s[1]); }, // (its front, +z, to the sea)
    J = (a, b) => a + (b - a) * rg(),
    leaf = () => mul(P.leaf[(rg() * P.leaf.length) | 0], 0.92 + 0.16 * rg());
  let t0 = performance.now();
  const late = () => performance.now() - t0 > 2 && ((t0 = performance.now()), true);
  let Q = P; // (whose colours: of this part, or of the neighbour that reaches over)
  const leafQ = () => mul(Q.leaf[(rg() * Q.leaf.length) | 0], 0.92 + 0.16 * rg());
  const GROW = {
    pine: (x, y, z, s) => set(rg() < 0.93 ? isleOf('leaf pine', 2, x, z) : 'leaf slim1', [mul(Q.leaf[1], 0.86 + 0.24 * rg()), bark], x, y, z, rg() * TAU, s, s * J(0.9, 1.2), s),
    round: (x, y, z, s) => set(rg() < 0.75 ? isleOf('leaf round', 3, x, z) : isleOf('leaf tall', 2, x, z), [leafQ(), bark, col('#d8453a')], x, y, z, rg() * TAU, s),
    flat: (x, y, z, s) => set(isleOf('leaf flat', 2, x, z), [leafQ(), bark, col(rg() < 0.5 ? '#d8453a' : '#e9a33a')], x, y, z, rg() * TAU, s),
    slim: (x, y, z, s) => set('leaf slim1', [mul(Q.leaf[1], 0.9 + 0.2 * rg()), bark], x, y, z, rg() * TAU, s),
    wind: (x, y, z, s) => set('leaf wind1', [leafQ(), bark], x, y, z, K.lean + J(-0.3, 0.3), s), // (all of them blown the same way)
    palm: (x, y, z, s) => set(isleOf('leaf palm', 2, x, z), [mix(Q.leaf[0], col('#6aa03a'), 0.5), col('#9a7650')], x, y, z, rg() * TAU, s),
    bush: (x, y, z, s) => set(isleOf('leaf bush', 3, x, z), [leafQ(), leafQ(), col('#f0a0b8')], x, y, z, rg() * TAU, s),
    bloom: (x, y, z, s) => { const c = leafQ(); set(isleOf('leaf bloom', 2, x, z), [c, c, col(['#c86ad0', '#8fa8e8', '#f0a0b8', '#f4f1ea'][(rg() * 4) | 0])], x, y, z, rg() * TAU, s); },
    gorse: (x, y, z, s) => { const c = mix(leafQ(), col('#4e6a2a'), 0.4); set('leaf gorse1', [c, c, col('#efb92e')], x, y, z, rg() * TAU, s); },
    heather: (x, y, z, s) => { const c = mix(leafQ(), col('#5a5a3a'), 0.4); set('leaf gorse1', [c, c, col(rg() < 0.6 ? '#b06ab8' : '#c890c8')], x, y, z, rg() * TAU, s * 0.8, s * 0.6, s * 0.8); },
    posy: (x, y, z, s) => set(isleOf('leaf posy', 2, x, z), [Q.leaf[0], Q.leaf[1], col(['#f2d24a', '#f7f3ea', '#e88aa8', '#d8453a', '#b79ae0'][(rg() * 5) | 0])], x, y, z, rg() * TAU, s),
    tuft: (x, y, z, s) => set(isleOf('leaf tuft', 2, x, z), [mix(Q.grass[(rg() * 3) | 0], col('#cdbb70'), K.dry)], x, y, z, rg() * TAU, s),
    reed: (x, y, z, s) => { for (let k = 0; k < 3; k++) { const a = rg() * TAU, r = rg() * 1.1; set(isleOf('leaf tuft', 2, x, z, k), [mix(col('#9aa84e'), col('#d8c070'), rg() * 0.8)], x + Math.cos(a) * r, y - 0.2, z + Math.sin(a) * r, rg() * TAU, s * 0.8, s * J(1.3, 2), s * 0.8); } },
    rock: (x, y, z, s) => set(isleOf('stone boulder', 3, x, z), [mix(Q.rock[2], Q.rock[1], rg()), mix(Q.grass[0], Q.rock[0], 0.4)], x, y - 0.2 * s, z, rg() * TAU, s),
    tor: (x, y, z, s) => set(rg() < 0.5 ? 'stone tor1' : isleOf('stone strata', 2, x, z), [mix(Q.rock[1], Q.rock[0], rg() * 0.6), mix(Q.grass[0], Q.rock[0], 0.3)], x, y - 0.3, z, rg() * TAU, s),
    crag: (x, y, z, s) => set(isleOf('stone crag', 3, x, z), [mix(Q.rock[(rg() * 3) | 0], Q.rock[1], 0.4), mix(Q.rock[0], Q.grass[0], 0.5)], x, y - 0.8 * s, z, rg() * TAU, s * 1.1, s * J(1, 1.8), s * 1.1),
    hay: (x, y, z, s) => set('yard hay1', [Q.wood], x, y, z, rg() * TAU, s),
    sheep: (x, y, z) => K.sheep(x, y, z),
    log: (x, y, z, s) => set(isleOf('small log', 2, x, z), [bark, Q.grass[1], col('#d8453a')], x, y, z, rg() * TAU, s)
  };
  const R0 = { pine: 1.7, round: 2.2, flat: 2.4, slim: 1.3, wind: 2.2, palm: 1.6, tor: 3, crag: 2.2, bush: 1.1, rock: 1.1, hay: 1.6 };
  // what grows next door comes a little way over the border, and ours goes over there: the line itself is nowhere to be seen
  const ALL = L.map(T => [T, -1]);
  if (big.weigh)
    big.S.parts.forEach((p, k) => {
      if (k === SH.part.i) return;
      let near = 0;
      for (let q = 0; q < SH.O.length; q += 9) if (big.weigh(SH.O[q][0] + ox, SH.O[q][1] + oz, false)[k] > 0.25) near++;
      if (near) for (const T of p.things || []) if (Array.isArray(T)) ALL.push([T, k]);
    });
  for (const [T, who] of ALL) {
    Q = who < 0 ? P : K.pal(who);
    if (Array.isArray(T)) {
      const [what, per, from = 6, to = 1e9, size = 1, clump = 0.5] = T, n = Math.round((SH.area / 1e4) * per * (who < 0 ? 1 : 0.9)), e = SH.ext, sd = (rg() * 1e5) | 0, small = /tuft|posy|reed|heather|sheep/.test(what);
      for (let k = 0, m = 0; k < n * (who < 0 ? 30 : 2) && m < n; k++) {
        if ((k & 31) === 0 && late()) yield 0;
        const x = J(-e, e), z = J(-e, e), d = SH.d(x, z);
        if (d < 0) continue;
        if (big.weigh) {
          const w = big.weigh(x + ox, z + oz, false)[who < 0 ? SH.part.i : who];
          if (w < 0.96 && w < 0.5 + (rg() - 0.5) * 0.7) continue;
        }
        const c = big.d(x + ox, z + oz);
        if (c < from || c > to || (clump && fbm((x + ox) * 0.03, (z + oz) * 0.03, sd) < (clump - 0.55) * 0.6)) continue;
        if (small ? occupied.some(o => o[2] < 90 && Math.hypot(o[0] - x, o[1] - z) < o[2] * 0.7) || K.path(x, z, 1.4) : !free(x, z, (R0[what] || 1) * size * 0.8)) continue;
        if (slope(x, z) > (what === 'crag' || what === 'tor' ? 2.4 : 0.75)) continue;
        const y = topY(x, z);
        if (y < 0.3 && what !== 'reed') continue;
        GROW[what](x, y, z, size * J(0.78, 1.25));
        if (!small) occupied.push([x, z, (R0[what] || 1) * size * (what === 'crag' ? 1.4 : 1)]);
        m++;
      }
      continue;
    }
    const x0 = T.at ? T.at[0] - ox : 0, z0 = T.at ? T.at[1] - oz : 0;
    if (T.homes) {
      // rows along the shore, one behind the other; between them a lane
      const s = seaward(x0, z0), tx = -s[1], tz = s[0], per = Math.ceil(Math.sqrt(T.homes * 1.9));
      let n = 0;
      for (let row = 0; row < 6 && n < T.homes; row++)
        for (let k = 0; k < per && n < T.homes; k++) {
          const u = (k - (per - 1) / 2) * 9.4 + J(-1.1, 1.1) + (row % 2) * 4, v = row * 10.5 + J(-1, 1), x = x0 + tx * u - s[0] * v, z = z0 + tz * u - s[1] * v;
          if (SH.d(x, z) < 4 || big.d(x + ox, z + oz) < 6 || occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 3) || K.path(x, z, 4.4) || slope(x, z) > 0.45) continue;
          const y = Math.min(topY(x, z), topY(x + 2, z + 2), topY(x - 2, z - 2), topY(x + 2, z - 2), topY(x - 2, z + 2)) - 0.05,
            w = mix(P.wall, [P.accent, col('#e3c25a'), col('#7fae8a'), col('#5b86b0'), P.wall][(rg() * 5) | 0], 0.24);
          const c = K.house(x, y, z, J(5, 6), J(4.2, 4.8), J(2.9, 3.4), face(x, z) + J(-0.16, 0.16), w, rg() < 0.7 ? P.roof : mul(P.roof, 0.78));
          if (c && n % 2 === 0) K.smoke(c);
          occupied.push([x, z, 3.6]);
          if (rg() < 0.5) {
            const qx = x + tx * 4.6, qz = z + tz * 4.6;
            set('yard ' + ['barrel1', 'crates2', 'logs1', 'pots2', 'cart1', 'wash1'][(rg() * 6) | 0], [P.wood, P.accent, col('#c8702e')], qx, topY(qx, qz), qz, rg() * TAU, 1);
          }
          if (rg() < 0.4) { const qx = x + s[0] * 5, qz = z + s[1] * 5; K.person(qx, topY(qx, qz), qz); }
          n++;
          if (late()) yield 0;
        }
      lms.push({ x: x0, z: z0, r: 10, name: 'the village', id: 'village' });
    } else if (T.stilts) {
      let a = SH.of([x0, z0]);
      const step = 15 / SH.R;
      for (let k = 0; k < T.stilts; k++, a += step * J(0.85, 1.2)) {
        const r = SH.R + (T.out || 15) + (k % 2) * 7, x = SH.x(a, r), z = SH.z(a, r), b = SH.b(a);
        if (big.d(x + ox, z + oz) > -6) continue;
        set('mark stilts', [P.wood, col(['#3f8a86', '#c8693a', '#7a8fb0', '#b5412f'][k % 4]), col('#d9b45a')], x, -0.6, z, b - Math.PI / 2 + J(-0.4, 0.4), J(0.95, 1.15));
        STK.push([x, z, 2.4, 1.5]);
        // (a gangway to the shore)
        const n = Math.max(2, Math.round((r - SH.R) / 2.4)), at = t => [SH.x(a, SH.R - 1 + (r - SH.R - 2) * t), 1.3, SH.z(a, SH.R - 1 + (r - SH.R - 2) * t)];
        for (let q = 0; q < n; q++) isleSpan(G, isleOf('yard bay', 3, x, q), [P.wood], at(q / n), at((q + 1) / n), 1, 0.6, 2.4), isleSet(G, 'yard pile2', [P.wood], ...at(q / n), b, 0.8);
        STK.push([SH.x(a, SH.R + (r - SH.R) * 0.55), SH.z(a, SH.R + (r - SH.R) * 0.55), 3, 1.3]);
        if (k % 2) isleSet(G, isleOf('yard skiff', 3, x, z), [P.wood, P.accent], SH.x(a + 5 / SH.R, r), -0.15, SH.z(a + 5 / SH.R, r), b, 1);
      }
    } else if (T.stakes) {
      const s = seaward(x0, z0), a = Math.atan2(s[1], s[0]) + (T.turn || 0);
      for (let k = 0; k < T.stakes; k++) {
        const x = x0 + Math.cos(a) * k * 2.6, z = z0 + Math.sin(a) * k * 2.6;
        isleSet(G, k % 5 ? 'yard pile2' : 'yard pile1', [mul(P.wood, 0.75)], x, J(0.7, 1.3), z, a, 1);
        if (k % 3 === 1) STK.push([x, z, 1.4, 1]);
      }
    } else if (T.fields) {
      // strips side by side, each with its crop
      const c = Math.cos(T.turn || 0), s = Math.sin(T.turn || 0), CR = ['#d9b84a', '#7fae4c', '#9a6b45', '#b9a2d6', '#c9c25a', '#8fbf5a', '#e0c860'].map(col), at = (u, v) => [x0 + c * u - s * v, z0 + s * u + c * v];
      for (let f = 0; f < T.fields; f++) {
        const i = f % (T.across || 3), j = (f / (T.across || 3)) | 0, cu = (i - ((T.across || 3) - 1) / 2) * 17, cv = j * 24, cc = CR[(rg() * CR.length) | 0];
        const [mx, mz] = at(cu, cv);
        if (SH.d(mx, mz) < 13 || slope(mx, mz) > 0.4 || occupied.some(o => Math.hypot(o[0] - mx, o[1] - mz) < o[2] + 9)) continue;
        for (let q = 0; q < 10; q++)
          for (let p = 0; p < 8; p++) {
            const Q = (u, v) => { const [x, z] = at(cu - 7.4 + u, cv - 10.6 + v); return [x, topY(x, z) + 0.12, z]; };
            G.quad(Q(q * 1.48, p * 2.65), Q(q * 1.48 + 1.48, p * 2.65), Q(q * 1.48 + 1.48, p * 2.65 + 2.65), Q(q * 1.48, p * 2.65 + 2.65), mul(cc, q % 2 ? 0.86 : 1.06), [mx, -99, mz]);
          }
        occupied.push([mx, mz, 11]);
        const w = mix(P.rock[0], col('#cfc8ba'), 0.35);
        for (let p = 0; p < 9; p++) { const [ax, az] = at(cu + 8.2, cv - 10.8 + p * 2.4), [bx, bz] = at(cu + 8.2, cv - 8.4 + p * 2.4); isleSpan(G, isleOf('yard wall', 3, ax, az), [mul(w, J(0.9, 1.05))], [ax, topY(ax, az), az], [bx, topY(bx, bz), bz], 1, 1, 2.4); }
        if (rg() < 0.5) { const [px, pz] = at(cu + J(-5, 5), cv + J(-7, 7)); if (rg() < 0.4) set('mark scarecrow', [mix(P.rock[1], P.rock[0], 0.5), P.grass[0], col('#4f6f9a')], px, topY(px, pz), pz, rg() * TAU, 1); else K.person(px, topY(px, pz), pz); }
        if (late()) yield 0;
      }
    } else if (T.mills) {
      // a row of mills, all turned to the same wind (these stand still; the one that turns is the part's own landmark)
      for (const [mx, mz] of T.mills) {
        const x = mx - ox, z = mz - oz, y = topY(x, z) - 0.4, t = face(mx - ox, mz - oz) + J(-0.15, 0.15), c = [P.wall, P.roof, P.wood];
        K.mill(x, y, z, t, c);
        occupied.push([x, z, 6]);
      }
    } else if (T.set) {
      const y = T.y !== undefined ? T.y : topY(x0, z0) - (T.sink || 0);
      const c0 = G.c.length;
      set(T.set, (T.cols || ['wall', 'roof', 'accent']).map(c => (c[0] === '#' ? col(c) : Array.isArray(P[c]) && Array.isArray(P[c][0]) ? P[c][1] : P[c])), x0, y, z0, T.turn === undefined ? face(x0, z0) : T.turn, ...[].concat(T.size || 1));
      if (T.lift)
        // (a model that was made for a darker place: lighter and warmer, the light and shade in it stay)
        for (let c = G.c, k = c0; k < c.length; k += 3) {
          const m = c[k] >= GEO_MADE ? GEO_MADE : 0, e = 8 * Math.floor(c[k + 1] / 8);
          c[k] = m + Math.min(1.9, (c[k] - m) * T.lift[0] + T.lift[1] * 1.25);
          c[k + 1] = e + Math.min(1.9, (c[k + 1] - e) * T.lift[0] + T.lift[1] * 0.92);
          c[k + 2] = Math.min(1.9, c[k + 2] * T.lift[0] + T.lift[1] * 0.62);
        }
      if (T.solid) STK.push([x0, z0, T.solid, 6]);
      else occupied.push([x0, z0, T.r || 4]);
      if (T.name) lms.push({ x: x0, z: z0, r: T.r || 4, name: T.name, id: 'part-' + T.set.replace(/ /g, '-') });
    }
  }
  // where a cliff ends, it has fallen down: great blocks at its foot and up its broken end, smaller ones round them
  if (SH.part) {
    const E = SH.part.end, n = E.length;
    for (let i = 0; i < n; i++) {
      const a = E[i], b = E[(i + 1) % n];
      if (a > 1 || b > 1 || a < 0.355 === b < 0.355) continue;
      const dir = a < b ? 1 : -1; // (to the side of the beach)
      for (let k = 0; k < 34; k++) {
        const u = J(-9, 17), at = ((i + dir * u / 1.25 + n) % n + 0.5) / n * TAU, big1 = k < 12, s = big1 ? J(1.9, 3.7) * (u > 11 ? 0.7 : 1) : J(0.7, 1.5), r = SH.R + (big1 ? J(-3.5, 4) : J(-3, 9)), x = SH.x(at, r), z = SH.z(at, r);
        if (SH.d(x, z) < -14) continue;
        const top = r < SH.R - 0.5 ? topY(x, z) : 0, y = Math.min(top, big1 ? 9 : 3) - s * 0.75, c = mix(P.rock[(rg() * 3) | 0], P.rock[1], 0.45);
        if (big1) isleSet(G, isleOf(k % 3 ? 'stone crag' : 'stone split', k % 3 ? 3 : 2, x, z), [c, mix(P.rock[0], P.grass[0], 0.5)], x, y, z, rg() * TAU, s * 1.25, s * J(1.1, 1.9), s * 1.25);
        else isleSet(G, isleOf('stone boulder', 3, x, z), [mul(c, r > SH.R ? 0.8 : 1), mix(P.grass[0], P.rock[0], 0.4)], x, y + s * 0.4, z, rg() * TAU, s);
      }
    }
  }
}
