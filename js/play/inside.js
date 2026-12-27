// =====================================================================
//  INSIDE AN ISLAND: water you can sail on between its cliffs, and what waits there (docs/STORY-PLAN.md, parts 1 and 3).
//  The first one is Oudezand in the Kingdoms: a gorge behind a stone arch, and at its end a standing stone with a count on it.
//    INSIDE.gorge[name]  where the gorge is cut: a = its bearing from the landing, w = half its width (radians),
//                        d = how deep (part of the island's radius), p = how blunt its end is, size = the island made bigger for it
//                        (Oudezand was 40). islands/lab-islands.js reads it (S.gorge)
//    insideOn(K)         asked for by lab-islands.js while it builds such an island: the arch at the mouth, the ledge, the stone, the post
//    insideWind(dt)      every frame, from sailUpdate (boat/sailing.js); it runs insideTick first: INSIDE.k goes from 0 (at sea) to 1 (inside). What follows from it:
//                          the wind drops to a breath and comes across the gorge, so she reaches in and reaches out
//                          the camera stays over the water, low and close (insideView, asked by core/main-loop.js)
//                          no docking from in there (findLanding, play/harbour.js): the quay stays the only place to dock, and nothing opens a card
//                          nothing of the open sea starts in there (encounters, events); drips; he looks at the stone; one line, once
//  Changed the gorge or what stands in it? Bake the island again (tools/far-bake, tools/seen). Test: tests/inside.js
// =====================================================================
const INSIDE = {
  gorge: { Oudezand: { a: 1.55, w: 0.42, d: 0.66, p: 8, size: 52 } },
  breath: 0.22, // (the wind in there; at sea 0.3 is the least the game ever gives)
  pace: 1.6, // (m/s: as fast as she goes in there, 3 knots)
  k: 0, // (0 at sea, 1 inside)
  raw: 0,
  e: null, // (the island she is inside of, or coming up to the mouth of)
  side: 0,
  drip: 3,
  seen: 0,
  q: [0, 0, 0], // (on a river: where she is. t, metres from the middle, metres outside the bed)
  dn: [0, 1] // (and which way the water runs there)
};
saveDefaults({ inside: {} }); // (which places he has been into: { Oudezand: 1 })

// ---------- building it ----------
function insideOn(K) {
  const { G, P, GOR } = K,
    a = GOR.a,
    ca = Math.cos(a),
    sa = Math.sin(a),
    ry = a - Math.PI / 2, // (a part's front, +z, looks out of the gorge; its x runs across)
    at = (r, u) => [ca * r + sa * u, sa * r - ca * u],
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t],
    rock = [mul(P.rock[2], 0.74), mul(P.rock[0], 1.04), P.grass[0]]; // (as the sea stacks of this island; less dark at the foot, which is twice as high here)
  const rout = K.r0(a),
    rin = K.rA(a);
  // ---- the arch: its feet stand in the two headlands, she sails in under it ----
  {
    const half = rout * Math.sin(1.12 * GOR.w) + 4.5, // (from the middle of the mouth to where a headland is solid)
      sx = half / 10.7,
      sy = 1.75, // (the mast is 8.3 m; the stone hangs at 11)
      r = rout * Math.cos(1.12 * GOR.w) - 1.5,
      c = at(r, -0.1 * sx);
    isleSet(G, 'stone gate1', rock, c[0], 0, c[1], ry, sx, sy, 1.5);
    for (const [u0, u1] of [[-10.2, -3.0], [3.2, 11.3]]) {
      const rr = 4.4,
        A = u0 * sx + rr * 0.75,
        B = u1 * sx - rr * 0.75,
        n = Math.max(2, Math.ceil((B - A) / (rr * 1.3)) + 1);
      for (let i = 0; i < n; i++) {
        const q = at(r, -0.1 * sx + A + ((B - A) * i) / (n - 1));
        K.stacks.push([q[0], q[1], rr, 12]);
      }
    }
    GOR.gate = [c[0], c[1], 3.1 * sx]; // (where it stands, and half the way through)
  }
  // ---- the end: a ledge under the cliff, and on it the stone. Beside it a mooring post ----
  const m = at(rin + 3.3, 0);
  insideStone(K, m, ry, rock);
  GOR.mark = [m[0], m[1]];
  {
    const r = rin + 9.5,
      q = at(r, -(r * Math.sin(0.62 * GOR.w)));
    insidePost(K, q, ry + 0.6);
  }
}
// the standing stone with the count on it, on its ledge. m: where; ry: its face looks along (-sin ry, cos ry)
function insideStone(K, m, ry, rock) {
  const { G, P } = K,
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t],
    s = 1.75,
    fx = -Math.sin(ry),
    fz = Math.cos(ry);
  isleSet(G, 'stone strata1', rock, m[0] - fz * 0.3, 0.12, m[1] + fx * 0.3, ry + 0.2, 2.3, 0.85, 2.0);
  K.stacks.push([m[0], m[1], 1.5, 7]); // (the stone itself: the camera keeps out of it. The ledge, below, it may hang over)
  for (const u of [-3.4, 0, 3.4]) K.stacks.push([m[0] + fz * u, m[1] - fx * u, u ? 2.6 : 3.4, 1.2]);
  const stone = mix(P.rock[1], P.rock[0], 0.45),
    X = [Math.cos(ry) * s, 0, Math.sin(ry) * s],
    Z = [-Math.sin(ry) * s, 0, Math.cos(ry) * s],
    y0 = 0.95,
    W = (x, y, z) => [m[0] + X[0] * x + Z[0] * z, y0 + s * y, m[1] + X[2] * x + Z[2] * z];
  isleSet(G, 'mark menhir', [stone, mix(P.grass[0], P.grass[1], 0.4), mul(stone, 1.25)], m[0], y0, m[1], ry, s);
  // ---- the count: strokes in fives, scratched into its face. The oldest, at the top, have gone the colour of the stone ----
  const g = isleGeo('mark menhir');
  if (g && !G.nul) {
    const T = g.P,
      zAt = (x, y) => {
        let best = -99;
        for (let i = 0; i < T.length; i += 9) {
          const ax = T[i], ay = T[i + 1], bx = T[i + 3], by = T[i + 4], cx = T[i + 6], cy = T[i + 7],
            d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
          if (Math.abs(d) < 1e-9) continue;
          const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d,
            v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d,
            w = 1 - u - v;
          if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
          const z = u * T[i + 2] + v * T[i + 5] + w * T[i + 8];
          if (z > best) best = z;
        }
        return best;
      },
      line = (x0, y0, x1, y1, t, c) => {
        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * t, ny = (dx / l) * t,
          q = (x, y) => { const z = zAt(x, y); return z < -90 ? null : W(x, y, z + 0.012); },
          A = q(x0 - nx, y0 - ny), B = q(x0 + nx, y0 + ny), C = q(x1 + nx, y1 + ny), D = q(x1 - nx, y1 - ny);
        if (A && B && C && D) G.quad(A, B, C, D, c, W((x0 + x1) / 2, (y0 + y1) / 2, -1));
      },
      die = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); },
      ROWS = INSIDE.count.rows,
      COLS = INSIDE.count.cols;
    let n = 0;
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const last = j === ROWS - 1 && i === COLS - 1,
          x = INSIDE.count.x + i * 0.34 + (die(n, 1) - 0.5) * 0.03,
          y = INSIDE.count.y - j * 0.235 + (die(n, 2) - 0.5) * 0.02,
          c = mix(mul(stone, 0.6), [0.95, 0.93, 0.86], Math.pow(n / (ROWS * COLS - 1), 1.7)); // (old scratches weather dark; a new one is white)
        for (let k = 0; k < (last ? 3 : 4); k++) {
          const lx = x + k * 0.058, t = (die(n, 3 + k) - 0.5) * 0.02;
          line(lx + t, y, lx - t, y + 0.15 + (die(n, 8 + k) - 0.5) * 0.02, 0.0085, c);
        }
        if (!last) line(x - 0.035, y + 0.035, x + 0.21, y + 0.125, 0.0085, c);
        n++;
      }
  }
}
// a mooring post in still water. Its cap is the yellow of his coat
function insidePost(K, q, ry) {
  const stone = [0.5, 0.47, 0.43];
  isleSet(K.G, 'mark mooring', [stone, stone, [0.86, 0.66, 0.18]], q[0], 0.15, q[1], ry, 1.1);
  K.stacks.push([q[0], q[1], 1.1, 1.5]);
}
// =====================================================================
//  THE RIVER (Krommekil, v2.274): an island with a river you sail up. lab-islands.js makes only the rock in its middle, with
//  the waterfall; the land round it and the river in that land are made here (riverOn), and so is where the ground is.
//  The river is a spiral round the rock, from the pool under the fall out to the sea, with meanders on it:
//    t      0 at the pool, 1 where it is well out at sea. A point's t is its bearing from the fall, so nothing has to be searched
//    u      metres from the middle of the bed (outward is positive); half(t) is half the width of the bed
//  What is in it, going up: a sandbar, the narrows between two walls of rock with two rocks in them, a fallen tree, the pool, the stone.
//  The current runs down the middle and is slack along the banks (insideFlow); the wind comes up the valley on her quarter,
//  so up is a broad reach against the stream and down is a close reach with it.
// =====================================================================
INSIDE.river = { Krommekil: { R0: 158, sweep: 4.3, dir: 1, wig: 19, wn: 7, cur: 1.7, ws: 0.24 } };
const RV = {
  mesa(I, a) {
    const u = ((((a / TAU) % 1) + 1) % 1) * 128,
      i = u | 0,
      f = u - i;
    return I.mesa[i] * (1 - f) + I.mesa[(i + 1) & 127] * f;
  },
  // (the shore. Where no river runs, between its mouth and the pool, the island is not as deep)
  coast(I, a) {
    const t = ((((a - I.aw) * I.dir) % TAU) + TAU) % TAU / I.sweep;
    return I.R0 * (1 + 0.07 * Math.sin(2 * a + I.c[0]) + 0.05 * Math.sin(3 * a + I.c[1]) + 0.03 * Math.sin(5 * a + I.c[2])) * (1 - 0.33 * smooth(1.03, 1.16, t) * smooth(1.45, 1.3, t));
  },
  bump: (t, at, w) => Math.exp(-Math.pow((t - at) / w, 2)),
  gorge: t => smooth(0.44, 0.48, t) * smooth(0.6, 0.56, t), // (the narrows: walls of rock)
  half: (I, t) => 10.5 + 4.5 * smooth(0.1, 1, t) + 5.5 * RV.bump(t, I.bar, 0.035) + 1 * RV.gorge(t),
  // the middle of the bed: how far from the island's middle, at t (a: its bearing there)
  rc(I, t, a) {
    const h = RV.half(I, t);
    let r = I.rp + (I.R0 - 30 - I.rp) * Math.pow(Math.min(t, 1.2), 1.15) + I.wig * Math.sin(I.wn * Math.PI * t) * smooth(0.1, 0.42, t) * smooth(1.08, 0.86, t); // (the meanders: none near the fall, where it runs round the rock)
    if (t < 0.86) r = Math.min(r, RV.coast(I, a) - h - 15);
    r = Math.max(r, RV.mesa(I, a) + h + 7);
    return r + 80 * smooth(0.86, 1.1, t);
  },
  pt(I, t, o) {
    const a = I.aw + I.dir * I.sweep * t,
      r = RV.rc(I, t, a);
    o[0] = Math.cos(a) * r;
    o[1] = Math.sin(a) * r;
    return o;
  },
  // where a point is: o = [t (-1: not on the river), u, how far outside the bed (negative in it)]
  at(I, x, z, o) {
    const r = Math.hypot(x, z),
      a = Math.atan2(z, x),
      t = ((((a - I.aw) * I.dir) % TAU) + TAU) % TAU / I.sweep,
      dp = Math.hypot(x - I.pool[0], z - I.pool[1]) - I.pool[2];
    o[0] = -1;
    o[1] = 0;
    o[2] = 999;
    if (t <= 1.2) {
      o[0] = t;
      o[1] = r - RV.rc(I, t, a);
      o[2] = Math.abs(o[1]) - RV.half(I, t);
    }
    if (dp < o[2]) {
      o[2] = dp;
      if (o[0] < 0) o[0] = 0;
    }
    return o;
  },
  // how high the land is. o (if given): [height, t, outside the bed, from the coast, the narrows 0..1]
  land(I, x, z, o) {
    const r = Math.hypot(x, z),
      a = Math.atan2(z, x),
      cd = RV.coast(I, a) - r,
      q = RV.at(I, x, z, RV._q),
      g = q[0] >= 0 ? RV.gorge(q[0]) : 0,
      n = 0.5 + 0.5 * Math.sin(x * 0.043 + I.c[0]) * Math.cos(z * 0.051 + I.c[1]) + 0.18 * Math.sin(x * 0.13 + z * 0.11);
    let h = cd < 0 ? Math.max(-3, cd * 0.22) : 1.5 * smooth(0, 11, cd) + smooth(9, 42, cd) * (1.3 + 2.6 * n + 4.5 * smooth(RV.mesa(I, a) + 62, RV.mesa(I, a) + 8, r));
    const u = q[2];
    if (g > 0.01 && cd > 0) h += 13 * g * smooth(1.5, 7.5, u) * smooth(40, 17, u) * smooth(4, 20, cd);
    if (u < 12) h = -1.9 + (h + 1.9) * smooth(-0.5, 7.5 - 3.5 * g, u);
    // (the sandbar: a hump in the middle of the widest stretch)
    if (q[0] > 0) {
      const al = (q[0] - I.bar) * I.sweep * r,
        d = Math.hypot(al * 0.55, q[1] - 1);
      if (d < 5) h = Math.max(h, -1.9 + 2.45 * smooth(5, 1.5, d));
    }
    if (o) {
      o[0] = h;
      o[1] = q[0];
      o[2] = u;
      o[3] = cd;
      o[4] = g;
    }
    return h;
  },
  _q: [0, 0, 0],
  _p: [0, 0],
  _l: [0, 0, 0, 0, 0]
};
function* riverOn(K) {
  const { G, P, def } = K,
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t],
    hex = h => { if (Array.isArray(h)) return h; const c = new THREE.Color(h); return [c.r, c.g, c.b]; },
    die = isleDie,
    aw = K.aw === null || K.aw === undefined ? K.thc + 1.6 : K.aw,
    I = Object.assign({ kind: 'river', aw, over: 2.6, mesa: new Float32Array(128), c: [1.3, 4.1, 2.2], bar: 0.84 }, def);
  for (let i = 0; i < 128; i++) I.mesa[i] = K.rA((i / 128) * TAU) + 1.6;
  I.rp = RV.mesa(I, aw) + 17.5;
  I.pool = [Math.cos(aw) * (RV.mesa(I, aw) + 12), Math.sin(aw) * (RV.mesa(I, aw) + 12), 19];
  // stations down the river, 18 m apart: for the stream on the water, the robot, the reeds
  I.st = [];
  {
    let last = null,
      run = 0;
    const p = [0, 0],
      p2 = [0, 0];
    for (let t = 0; t <= 1.12; t += 0.002) {
      RV.pt(I, t, p);
      if (last) run += Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (!last || run >= 18) {
        RV.pt(I, t + 0.004, p2);
        const l = Math.hypot(p2[0] - p[0], p2[1] - p[1]) || 1;
        I.st.push({ t, x: p[0], z: p[1], dx: (p2[0] - p[0]) / l, dz: (p2[1] - p[1]) / l, w: RV.half(I, t) });
        run = 0;
      }
      last = [p[0], p[1]];
    }
    I.len = I.st.length * 18;
  }
  K.inside = I;
  K.ground = (x, z, g0) => {
    const g = g0(x, z);
    return g > -50 ? g : RV.land(I, x, z);
  };
  // ---- the land: facets of 3.6 m, and of 1.8 m along the river, where she comes close. Sand at the water, grass, rock in bands in the narrows ----
  const C = 1.8,
    N = Math.ceil((I.R0 * 1.16) / (2 * C)) * 2,
    row = N * 2 + 1,
    H = new Float32Array(row * row),
    L = RV._l,
    sand = hex(P.sand),
    grass = P.grass.map(hex),
    rock = P.rock.map(hex),
    hAt = (i, j) => H[j * row + i],
    fineAt = (i, j) => {
      // (is this cell of 3.6 m cut in four? i, j: its corner, even)
      if (i < 0 || j < 0 || i >= row - 1 || j >= row - 1) return false;
      RV.at(I, (i + 1 - N) * C, (j + 1 - N) * C, RV._q);
      return RV._q[2] < 11;
    };
  for (let j = 0; j < row; j++) {
    for (let i = 0; i < row; i++) H[j * row + i] = RV.land(I, (i - N) * C, (j - N) * C);
    if ((j & 31) === 31) yield 0;
  }
  // (where a fine cell lies against a coarse one, the corner in the middle of their edge takes the height of that edge: no cracks)
  for (let j = 0; j < row - 1; j += 2)
    for (let i = 0; i < row - 1; i += 2) {
      if (!fineAt(i, j)) continue;
      if (!fineAt(i - 2, j)) H[(j + 1) * row + i] = (hAt(i, j) + hAt(i, j + 2)) / 2;
      if (!fineAt(i + 2, j)) H[(j + 1) * row + i + 2] = (hAt(i + 2, j) + hAt(i + 2, j + 2)) / 2;
      if (!fineAt(i, j - 2)) H[j * row + i + 1] = (hAt(i, j) + hAt(i + 2, j)) / 2;
      if (!fineAt(i, j + 2)) H[(j + 2) * row + i + 1] = (hAt(i, j + 2) + hAt(i + 2, j + 2)) / 2;
    }
  const cell = (i, j, n) => {
    // (one square of n corners wide, as two facets)
    const x0 = (i - N) * C,
      z0 = (j - N) * C,
      S = n * C,
      h = [hAt(i, j), hAt(i + n, j), hAt(i + n, j + n), hAt(i, j + n)];
    if (Math.max(h[0], h[1], h[2], h[3]) < -0.75) return;
    const cx = x0 + S / 2,
      cz = z0 + S / 2;
    if (Math.hypot(cx, cz) < RV.mesa(I, Math.atan2(cz, cx)) - 4) return;
    RV.land(I, cx, cz, L);
    const V = [[x0, h[0], z0], [x0 + S, h[1], z0], [x0 + S, h[2], z0 + S], [x0, h[3], z0 + S]];
    for (const T of ((i + j) / n) & 1 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
      const A = V[T[0]], B = V[T[1]], Cc = V[T[2]],
        hm = (A[1] + B[1] + Cc[1]) / 3,
        st = (Math.max(A[1], B[1], Cc[1]) - Math.min(A[1], B[1], Cc[1])) / S, // (how steep)
        d = die(cx + T[0], cz, 3);
      let c;
      if (hm < 0.45 || L[3] < 12) c = mul(sand, 0.93 + 0.1 * d);
      else if ((L[4] > 0.15 && L[2] < 34 && st > 0.5) || st > 0.95) c = mul(rock[Math.floor(hm / 1.7 + 0.3 * d) % 3], 0.9 + 0.16 * die(cx, cz + T[0], 5)); // (in bands, as the rock in the middle)
      else if (hm < 0.9) c = mix(sand, grass[1], 0.35 + 0.3 * d);
      else c = mul(L[2] < 9 ? mix(grass[1], grass[0], d) : grass[d < 0.4 ? 0 : d < 0.75 ? 2 : 1], 0.95 + 0.1 * die(cx, cz, 9));
      G.tri(A, B, Cc, c, [cx, -60, cz]);
    }
  };
  for (let j = 0; j < row - 1; j += 2) {
    for (let i = 0; i < row - 1; i += 2) {
      if (fineAt(i, j)) for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) cell(i + di, j + dj, 1);
      else cell(i, j, 2);
    }
    if ((j & 15) === 14) yield 0;
  }
  // ---- what grows on it ----
  const leaf = P.leaf.map(hex),
    wood = hex('#8a6a48'),
    Tm = (n, cols, x, y, z, sc) => isleSet(G, n, cols, x, y, z, die(x, z, 1) * TAU, sc * (0.95 + 0.1 * die(x, z, 2)), sc * (0.9 + 0.2 * die(x, z, 3)), sc * (0.95 + 0.1 * die(x, z, 4)));
  let trees = 0;
  for (let j = -N; j < N; j += 4) {
    for (let i = -N; i < N; i += 4) {
      const x = (i + 4 * die(i, j, 11)) * C,
        z = (j + 4 * die(i, j, 12)) * C,
        y = RV.land(I, x, z, L);
      if (y < 1.2 || L[3] < 17 || L[2] < 6.5 || Math.hypot(x, z) < RV.mesa(I, Math.atan2(z, x)) + 4) continue;
      const wood0 = 0.5 + 0.5 * Math.sin(x * 0.031 + 2) * Math.sin(z * 0.027 + 1) + 0.25 * Math.sin(x * 0.09 - z * 0.07),
        d = die(i, j, 13);
      if (L[4] > 0.25 && L[2] < 34) {
        // (on the rock of the narrows: a few pines against the sky)
        if (d < 0.2 && y > 8) Tm(d < 0.1 ? 'leaf slim1' : isleOf('leaf pine', 2, x, z), [mul(leaf[1], 0.95), wood], x, y - 0.2, z, 1.25);
        continue;
      }
      if (wood0 > 0.62 ? d < 0.62 : d < 0.07) {
        const v = die(i, j, 14),
          c = mul(leaf[Math.floor(die(i, j, 15) * leaf.length)], 0.94 + 0.12 * die(i, j, 16));
        Tm(v < 0.55 ? isleOf('leaf round', 3, x, z) : v < 0.8 ? isleOf('leaf tall', 2, x, z) : isleOf('leaf flat', 2, x, z), [c, wood, hex('#d8453a')], x, y - 0.25, z, 1.25 + 0.75 * die(i, j, 17));
        trees++;
      } else if (d > 0.9) Tm(isleOf('leaf bush', 3, x, z), [mul(leaf[0], 1), leaf[0], hex('#f4f1ea')], x, y - 0.1, z, 1.2 + die(i, j, 18));
      else if (d > 0.8) Tm(isleOf('leaf posy', 2, x, z), [leaf[0], leaf[0], hex(['#f0c040', '#f4f1ea', '#c86ad0'][Math.floor(die(i, j, 19) * 3)])], x, y, z, 1.3);
    }
    if ((j & 15) === 0) yield 0;
  }
  // reeds along both banks (not in the narrows), stones in the shallows
  const reed = mix(grass[2], hex('#b9a04e'), 0.45);
  for (const s of I.st) {
    if (s.t > 0.93) continue;
    const g = RV.gorge(s.t);
    for (let k = 0; k < 9; k++)
      for (const sd of [-1, 1]) {
        const al = (k / 9 - 0.5) * 18 + 2 * die(s.x + k, s.z, 21),
          off = sd * (s.w + 2.6 + 1.6 * die(s.x, s.z + k * sd, 22)),
          x = s.x + s.dx * al - s.dz * off,
          z = s.z + s.dz * al + s.dx * off,
          y = RV.land(I, x, z, L);
        if (y < -0.4 || y > 1.6 || L[2] > 6) continue;
        if (g > 0.3) {
          if (die(x, z, 23) < 0.45) isleSet(G, die(x, z, 28) < 0.3 ? isleOf('stone strata', 2, x, z) : isleOf('stone boulder', 3, x, z), [mul(rock[1], 0.9), mix(grass[0], rock[0], 0.3)], x, Math.max(-0.2, y - 0.3), z, die(x, z, 1) * TAU, 1 + die(x, z, 24));
        } else if (die(x, z, 25) < 0.75) Tm(isleOf('leaf tuft', 2, x, z), [mul(reed, 0.9 + 0.2 * die(x, z, 26))], x, Math.max(0, y) - 0.05, z, 1.9 + 1.4 * die(x, z, 27));
      }
  }
  yield 0;
  // ---- what is in the way ----
  const P2 = [0, 0],
    frame = t => {
      // (a place on the river: its middle, the way the water runs, and across)
      RV.pt(I, t, P2);
      const a = [P2[0], P2[1]];
      RV.pt(I, t + 0.004, P2);
      const l = Math.hypot(P2[0] - a[0], P2[1] - a[1]) || 1,
        dx = (P2[0] - a[0]) / l,
        dz = (P2[1] - a[1]) / l,
        ang = I.aw + I.dir * I.sweep * t,
        out = Math.cos(ang) * -dz + Math.sin(ang) * dx > 0 ? 1 : -1; // (which way across is away from the rock)
      return { at: (al, u) => [a[0] + dx * al - dz * u * out, a[1] + dz * al + dx * u * out], dx, dz, ox: -dz * out, oz: dx * out };
    },
    rockc = [mul(rock[1], 0.92), mix(grass[0], rock[0], 0.3)];
  // the narrows: two rocks to steer between, one after the other
  {
    const F = frame(0.515);
    for (const [al, u, r] of [[-11, -5.5, 2.2], [11, 5.5, 2.2]]) {
      const q = F.at(al, u);
      isleSet(G, isleOf('stone crag', 3, q[0], q[1]), rockc, q[0], -0.5, q[1], die(q[0], q[1], 1) * TAU, r, 2.3, r);
      K.stacks.push([q[0], q[1], r - 0.3, 3]);
    }
  }
  // a tree that has fallen in from the outer bank, half way across
  {
    const t = 0.27,
      F = frame(t),
      w = RV.half(I, t),
      q = F.at(0, w + 3.5),
      sc = 2.9;
    // (laid down flat: its height runs across the river, towards the middle; its branches lie along the stream)
    const o = F.ox * F.dz - F.oz * F.dx > 0 ? -1 : 1;
    isleAxes(G, 'mark crowtree', [], q[0], 0.5, q[1], [F.dx * o * sc, 0, F.dz * o * sc], [-F.ox * sc, 0, -F.oz * sc], [0, sc, 0]);
    for (let d = 2; d < 5.1 * sc - 2; d += 2.4) K.stacks.push([q[0] - F.ox * d, q[1] - F.oz * d, d > 5.1 * sc - 7 ? 2.2 : 1.3, 1.2]);
  }
  // ---- the pool under the fall: the stone, and a post ----
  {
    const a = aw - I.dir * 0.42,
      r = RV.mesa(I, a) + 7.5,
      m = [Math.cos(a) * r, Math.sin(a) * r];
    // (out of the bank and into the water of the pool)
    for (let q = 0; q < 12 && RV.land(I, m[0], m[1]) > -1.2; q++) {
      const l = Math.hypot(I.pool[0] - m[0], I.pool[1] - m[1]) || 1;
      m[0] += (I.pool[0] - m[0]) / l;
      m[1] += (I.pool[1] - m[1]) / l;
    }
    const fx = I.pool[0] + Math.cos(aw) * 6 - m[0],
      fz = I.pool[1] + Math.sin(aw) * 6 - m[1],
      ry = Math.atan2(-fx, fz);
    insideStone(K, m, ry, [mul(rock[2], 0.8), mul(rock[0], 1.02), grass[0]]);
    I.mark = m;
    const l = Math.hypot(fx, fz) || 1;
    insidePost(K, [m[0] + (fx / l) * 7 + (fz / l) * 5, m[1] + (fz / l) * 7 - (fx / l) * 5], ry + 0.5);
  }
  I.trees = trees;
}

INSIDE.count = { rows: 6, cols: 2, x: 0.02, y: 1.58 }; // (on the face of the stone, in its own measures: under the spiral)

// ---------- how far inside she is: 0 at sea, 1 once she is past the arch ----------
function insideAt(x, z) {
  for (let i = 0; i < ISL.length; i++) {
    const e = ISL[i],
      I = e.lab && e.lab.inside;
    if (!I) continue;
    const dx = x - e.o.x,
      dz = z - e.o.z,
      r = Math.hypot(dx, dz);
    if (I.kind === 'river') {
      if (r > I.R0 * 1.5) continue;
      const q = RV.at(I, dx, dz, INSIDE.q);
      if (q[0] < 0 || q[2] > 9) continue;
      INSIDE.e = e;
      return smooth(1.2, 1.02, q[0]);
    }
    if (r > I.rout + 30) continue;
    const g = Math.exp(-Math.pow(Math.abs(wrapA(Math.atan2(dz, dx) - I.a)) / I.w, I.p));
    if (g < 0.35) continue;
    INSIDE.e = e;
    return smooth(I.rout + 16, I.rout - 6, r);
  }
  return 0;
}
function insideTick(dt) {
  const N = INSIDE;
  N.raw = insideAt(B.x, B.z);
  N.k += (N.raw - N.k) * Math.min(1, dt * 1.6);
  if (N.k < 0.002) {
    N.k = 0;
    N.side = 0;
    INV.o = INV.to = INV.d = 0;
    return;
  }
  const e = N.e,
    I = e.lab && e.lab.inside;
  if (!I) {
    N.k = 0;
    return;
  }
  // nothing of the open sea starts in there: no pirates, no kraken, no event
  if (N.k > 0.4) {
    if (typeof ENC !== 'undefined' && ENC.cool < 20) ENC.cool = 20;
    if (typeof SEV !== 'undefined' && SEV.cd < 20) SEV.cd = 20;
  }
  if (I.kind === 'river') {
    // (which way the water runs where she is)
    const t = Math.max(0, N.q[0]),
      a = RV.pt(I, t, RV._p),
      ax = a[0],
      az = a[1],
      b = RV.pt(I, t + 0.004, RV._p),
      l = Math.hypot(b[0] - ax, b[1] - az) || 1;
    N.dn[0] = (b[0] - ax) / l;
    N.dn[1] = (b[1] - az) / l;
  }
  // drips off the rock: the only sound in there but her own water
  if (I.kind !== 'river' && N.k > 0.6 && (N.drip -= dt) < 0) {
    N.drip = 1.6 + Math.random() * 3.6;
    insideDrip(0.5 + 0.5 * Math.random());
  }
  // the stone: he looks at it, and says what it is. Once
  if (I.mark && N.k > 0.7) {
    const mx = e.o.x + I.mark[0],
      mz = e.o.z + I.mark[1],
      d = Math.hypot(mx - B.x, mz - B.z);
    if (d < 24 && typeof HB !== 'undefined') {
      HB.look = { x: mx, z: mz, y: 4, key: 'count' };
      HB.lookT = Math.max(HB.lookT, 2.5);
    }
    if (d < 17 && !N.seen) {
      N.seen = 1;
      if (!LOG.inside[e.o.name]) {
        LOG.inside[e.o.name] = 1;
        saveLogSoon();
      }
      // (the first stone he finds gets the line about the count; a second one, the line that it is the same count)
      const first = !Object.keys(LOG.inside).some(n => n !== e.o.name),
        t = onceLine('inside.' + e.o.name, LINES.sec[first ? 'inside.count' : 'inside.again'] || []);
      if (t) say('', t);
    }
  } else if (N.k < 0.2) N.seen = 0;
}
// the wind in there: a breath, and it comes across the gorge, so she can reach in and reach out again without a tack
function insideWind(dt) {
  insideTick(dt);
  const N = INSIDE,
    I = N.k > 0 && N.e && N.e.lab && N.e.lab.inside;
  if (!I) return;
  if (I.kind === 'river') {
    // up the valley and a little across it, on her quarter going up: a broad reach up, a close reach down, and no tack in either.
    // Light under the trees, next to nothing between the rocks of the narrows, a puff now and then where it is open
    const k = N.k,
      t = N.q[0],
      c = Math.cos(1.05 * I.dir),
      sn = Math.sin(1.05 * I.dir),
      ux = -N.dn[0],
      uz = -N.dn[1],
      to = Math.atan2(ux * c - uz * sn, ux * sn + uz * c),
      ws = I.ws * (1 - 0.18 * RV.gorge(t)) * (1 - 0.5 * smooth(0.08, 0, t)) * (1 + 0.35 * Math.pow(Math.max(0, Math.sin(time * 0.31 + t * 23)), 3));
    WIND.wf += wrapA(to - WIND.wf) * smooth(0, 0.35, k);
    WIND.ws += (ws - WIND.ws) * smooth(0.3, 1, k);
    return;
  }
  if (!N.side) {
    const t = Math.atan2(-Math.sin(I.a), Math.cos(I.a));
    N.side = Math.abs(wrapA(t - WIND.wf)) < Math.PI / 2 ? 1 : -1;
  }
  // (it has swung across before she is at the arch, whatever it did at sea: nobody lies in irons in the mouth.
  //  It only falls away once she is under the stone)
  const to = Math.atan2(-Math.sin(I.a) * N.side, Math.cos(I.a) * N.side),
    k = smooth(0.55, 1, N.k);
  WIND.wf += wrapA(to - WIND.wf) * smooth(0, 0.3, N.k);
  WIND.ws += (Math.min(WIND.ws, N.breath) - WIND.ws) * k;
  // (and she loses the way she came in with: it is a place to drift through)
  if (B.speed > N.pace) B.speed -= (B.speed - N.pace) * Math.min(1, dt * 1.5) * smooth(0.3, 0.9, N.k);
}
// the camera in there: it never hangs over the rock. Behind her if there is water behind her; if not, it swings round
// to where there is (along the gorge there always is), and comes in as close as that water allows
//   yaw: the bearing it wanted to hang on, from her; dist: how far off.  Gives [bearing, distance, height (1 = as it was)]
const INV = { o: 0, to: 0, d: 0, t: 0, out: [0, 0, 1, 2] };
function insideClear(a, far) {
  const sx = Math.sin(a),
    sz = Math.cos(a);
  const over = (INSIDE.e && INSIDE.e.lab && INSIDE.e.lab.inside && INSIDE.e.lab.inside.over) || 2;
  for (let s = 1.5; s <= far; s += 1) if (groundH(B.x + sx * s, B.z + sz * s) > over) return s - 1.6; // (a ledge, a post or a low bank it can hang over)
  return far;
}
function insideView(dt, yaw, dist) {
  const k = smooth(0, 0.5, INSIDE.k),
    far = dist + 1.5,
    need = Math.min(dist, 7.5); // (room enough to see all of her)
  if ((INV.t -= dt) < 0) {
    INV.t = 0.1;
    // (where it hangs now is good enough: stay. Dead astern is free again: go back. Otherwise the nearest bearing with room)
    if (insideClear(yaw, far) >= need + (INV.to ? 1.5 : 0)) INV.to = 0;
    else if (!(insideClear(yaw + INV.to, far) >= need - 2)) {
      let best = 0,
        bc = -1;
      for (const o of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5, 1.8, -1.8, 2.1, -2.1, 2.4, -2.4, 2.7, -2.7, Math.PI]) {
        const c = insideClear(yaw + o, far);
        if (c >= need) {
          best = o;
          bc = 99;
          break;
        }
        if (c > bc + 1.5) {
          bc = c;
          best = o;
        }
      }
      INV.to = bc > insideClear(yaw, far) + 1.5 || bc === 99 ? best : 0;
    }
  }
  INV.o += wrapA(INV.to * k - INV.o) * Math.min(1, dt * 2.2);
  const a = yaw + INV.o,
    c = Math.min(dist, Math.max(4, insideClear(a, far)));
  if (!(INV.d > 0)) INV.d = c;
  INV.d += (c - INV.d) * Math.min(1, dt * (c < INV.d ? 9 : 1.6));
  INV.out[0] = a;
  INV.out[3] = INSIDE.e.lab.inside.over || 2; // (how high a thing it may hang over)
  INV.out[1] = Math.min(dist * (1 - (INSIDE.e.lab.inside.kind === 'river' ? 0.08 : 0.2) * k), INV.d, c); // (low and close)
  INV.out[2] = 1 - (INSIDE.e.lab.inside.kind === 'river' ? 0.05 : 0.22) * k + 1.5 * k * smooth(7.5, 4, INV.out[1]); // (very close, it looks down on her instead of into her)
  return INV.out;
}
// the stream of a river: what it adds to her way (o[0], o[1], m/s), and up to four patches of it for the sea to draw
// (asked by sailUpdate, boat/sailing.js). Fast down the middle, slack along the banks: going up, the banks are the way
function insideFlow(o, cu, cd, ci) {
  const N = INSIDE,
    I = N.k > 0.02 && N.e && N.e.lab && N.e.lab.inside;
  o[0] = o[1] = 0;
  if (!I || I.kind !== 'river') return ci;
  const t = N.q[0],
    w = RV.half(I, Math.max(0, t)),
    v = I.cur * N.k * (0.3 + 0.7 * smooth(w, w * 0.25, Math.abs(N.q[1]))) * smooth(0, 0.07, t) * (1 + 0.15 * RV.gorge(t));
  o[0] = N.dn[0] * v;
  o[1] = N.dn[1] * v;
  // the four stations nearest to a point a little ahead of her
  const px = B.x - N.e.o.x - Math.sin(B.h) * 14,
    pz = B.z - N.e.o.z - Math.cos(B.h) * 14;
  let i0 = 0,
    bd = 1e9;
  for (let i = 0; i < I.st.length; i++) {
    const d = (I.st[i].x - px) ** 2 + (I.st[i].z - pz) ** 2;
    if (d < bd) {
      bd = d;
      i0 = i;
    }
  }
  for (let i = Math.max(1, i0 - 1); i <= i0 + 2 && i < I.st.length && ci < 4; i++) {
    const s = I.st[i];
    if (s.t > 1) continue;
    cu[ci].set(N.e.o.x + s.x, N.e.o.z + s.z, s.w + 1, I.cur);
    cd[ci].set(s.dx, s.dz);
    ci++;
  }
  return ci;
}
function insideDrip(v) {
  if (typeof AU === 'undefined' || !AU.C) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      f = 1500 + Math.random() * 900;
    for (const [dl, gk] of [[0, 1], [0.21, 0.32], [0.43, 0.1]]) {
      const o = C.createOscillator(),
        g = C.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t + dl);
      o.frequency.exponentialRampToValueAtTime(f * 0.55, t + dl + 0.07);
      g.gain.setValueAtTime(0.0001, t + dl);
      g.gain.exponentialRampToValueAtTime(0.035 * v * gk, t + dl + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dl + 0.16);
      o.connect(g);
      g.connect(C.destination);
      o.start(t + dl);
      o.stop(t + dl + 0.2);
    }
  } catch (e) {}
}
