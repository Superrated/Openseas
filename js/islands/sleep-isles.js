// =====================================================================
//  THE SLEEPING SEA, island by island: round pale stone, moss, blossom and cloth. Each looks like what the chart says about it.
//    Hush              a bed as big as a hill, with a canopy on four towers. Somebody is asleep in it, her back to the harbour; her quilt is
//                      sewn out of fields, her plait comes down to the quay. Sail round, and you see her face. Nobody speaks above a whisper
//    The Long Breath   a clock with one hand that says IN and OUT, and a float in the water that turns it (life/sleep-life.js)
//    Lull              a round green pudding with one enormous tree; on the beach the boats that only meant to stay a night, grown over
//    Pillow Rocks      white rocks like pillows, in heaps. There is a dent in the top one. A feather or two
//    Stillwater Light  a white tower on a flat sea; its keeper has let a lamp down into the water, and at night something answers
//    Drowse            a harbour of hammocks: big ones, between bent masts. People live in them, houses and boats and all
//    Slumber           a magnifying glass as big as a sail, held over the water, and high chairs in the shallows: they fish by looking
//  islands/lab-islands.js asks for all this while it builds an island: sleepIsle(kind, K), K being its own tools and measures.
//  The parts are at() and pane() from sunk-isles.js, tube() and lantern() from witch-isles.js.
//  What stands out at sea is made here as well (DROWSY.sea, used by world/sea-ambience.js).
//  Changed something? The islands from afar must be baked again (tools/far-bake).
// =====================================================================
const SLEEP_KIND = { Hush: 'bed', 'The Long Breath': 'clock', Lull: 'pudding', 'Pillow Rocks': 'pillows', 'Stillwater Light': 'light', Drowse: 'hammocks', Slumber: 'lens' };
const DOZE_PAL = {
  grass: ['#a3b784', '#8fa877', '#bfcb98'],
  leaf: ['#e3a3b6', '#c98ca8', '#f1c3cc'],
  rock: ['#d9cdd0', '#bfb2c0', '#9c92a8'],
  sand: '#f1e2d2',
  path: '#e6d6c8',
  wall: '#f3e9de',
  roof: '#8f9f74',
  accent: '#d77a8c',
  wood: '#8c6c60'
};
// the ground each of them stands on (put over the ordinary settings in settingsFor)
const SLEEP_SET = {
  bed: { aim: 0.12, arch: 'Hook harbour', outline: 'Bay', size: 66, height: 6, cove: 0 },
  clock: { size: 54, height: 5, life: 'Inhabited' },
  pudding: { size: 44, height: 4, life: 'Wild' },
  pillows: { size: 42, height: 4, life: 'Wild' },
  light: { size: 42, height: 5, life: 'Inhabited' },
  hammocks: { size: 46, height: 5, life: 'Inhabited' },
  lens: { size: 44, height: 5, life: 'Inhabited' }
};
const DROWSY = (() => {
  const { C, mul, hsh, at, pane, archLine } = SUNKY,
    { tube, lantern } = WITCHY,
    rnd8 = EMBERY.rnd8,
    // (threes: in the shade, in the light, on top)
    STONE = ['#a79bb0', '#d6cacf', '#efe6e0'].map(C),
    WHITE = ['#b9adc2', '#e6dcde', '#faf4ec'].map(C),
    BLOOM = [['#bf7f9e', '#e6a2b7', '#f7cdd3'], ['#a98abb', '#cdaed3', '#ead4e6'], ['#cf9aa2', '#f0c6c4', '#fcebe2']].map(q => q.map(C)),
    MOSS = ['#71875f', '#93a976', '#b8c68d'].map(C),
    THATCH = [['#6f855f', '#8ea474', '#b3c28a'], ['#84749c', '#a294b8', '#c5b8d0'], ['#a08a62', '#c5ac7c', '#e0cc9c']].map(q => q.map(C)),
    WALL = ['#f3e8dc', '#ead9d0', '#f7efe2', '#e2d3d6'].map(C),
    CLOTH = ['#e59aa8', '#f6ecdc', '#9dbfb0', '#b9a5d1', '#efcf8a', '#8fadc6', '#f0bfa2'].map(C),
    CREAM = C('#f8efdf'),
    ROSE = C('#dc8698'),
    RED = C('#c9485a'),
    GOLD = C('#e6b85c'),
    WOOD = ['#7d5f56', '#8f6f62', '#694e48', '#a5836f'].map(C),
    HAIR = ['#b98a62', '#cda075', '#a87a56', '#dcb68a'].map(C),
    SKIN = ['#dcb8a6', '#edd0bf', '#f6e0d0'].map(C),
    ROPE = C('#cdb78e'),
    DARK = C('#4a4460'),
    LAMP = C('#ffd9a0'),
    MOON = C('#ffeec2');
  const lit = K => Object.assign({}, K, { WG: K.LG || K.WG });
  // something soft and round: a stone, a crown of blossom, a cushion. c: three colours, dark to light
  const puff = (A, x, y, z, rx, ry, rz, c, i, o) => {
    o = o || {};
    const n = o.n || 7,
      j = o.j === undefined ? 0.14 : o.j,
      P = o.low ? [[-0.6, 0.72], [0.1, 1], [0.72, 0.6]] : [[-0.62, 0.6], [-0.12, 1], [0.42, 0.88], [0.82, 0.48]];
    A.skin(P.map((q, k) => A.ring(1, 0, n, k * 0.35 + i).map((p, m) => { const w = q[1] * (1 + j * (2 * hsh(m, i + k * 3) - 1)); return [x + p[0] * rx * w, y + q[0] * ry, z + p[2] * rz * w]; })), (k, m) => mul(c[k === 0 ? 0 : k === P.length - 2 ? 2 : 1], 0.95 + 0.1 * hsh(m, k + i)), o.lid || c[2], o.g);
  };
  // a pillow: fat in the middle, four pointed corners, sides a little hollow. w along x, d along z. dent: [x, z, how wide, how deep]
  const pillow = (A, x, y, z, w, h, d, c, i, o) => {
    o = o || {};
    const n = o.n || 6,
      P = (a, b, s) => {
        const u = (a / n) * 2 - 1,
          v = (b / n) * 2 - 1,
          su = Math.sign(u) * Math.pow(Math.abs(u), 0.8),
          sv = Math.sign(v) * Math.pow(Math.abs(v), 0.8),
          t = Math.pow(Math.max(0, (1 - Math.pow(Math.abs(su), 3.2)) * (1 - Math.pow(Math.abs(sv), 3.2))), 0.42);
        let q = (h / 2) * t * (s > 0 ? 1 : 0.8) * (1 + 0.1 * (hsh(a + i, b) - 0.5));
        const X = (w / 2) * su * (1 - 0.1 * (1 - v * v)), Z = (d / 2) * sv * (1 - 0.1 * (1 - u * u));
        if (o.dent && s > 0) q -= o.dent[3] * Math.exp(-(Math.pow(X - o.dent[0], 2) + Math.pow(Z - o.dent[1], 2)) / (o.dent[2] * o.dent[2]));
        return [x + X, y + s * q + (o.tx || 0) * X + (o.tz || 0) * Z, z + Z];
      };
    for (const s of [1, -1]) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) A.quad(P(a, b, s), P(a + 1, b, s), P(a + 1, b + 1, s), P(a, b + 1, s), mul(o.stripe && (a % 2) ? o.stripe : c[s < 0 ? 0 : a === 0 || b === 0 || a === n - 1 || b === n - 1 ? 1 : 2], 0.95 + 0.08 * hsh(a + i, b * 3)), [x, y, z], o.g);
  };
  // a tree in blossom: a trunk that leans, crowns like cushions
  const bloom = (K, x, y, z, s, i, far) => {
    const A = at(K, x, y, z, i * 2.4), c = BLOOM[[0, 0, 2, 0, 1][i % 5]], h = 4.6 + 1.6 * hsh(i, 2);
    A.limb([0, -0.6, 0], [0.5 * s, h * 0.55 * s, 0.1], 0.5 * s, 0.32 * s, WOOD[2], 5);
    A.limb([0.5 * s, h * 0.5 * s, 0.1], [1.5 * s, h * s, 0.5 * s], 0.32 * s, 0.16 * s, WOOD[0], 4);
    if (!far) A.limb([0.4 * s, h * 0.45 * s, 0], [-1.5 * s, h * 0.86 * s, -0.5 * s], 0.24 * s, 0.12 * s, WOOD[0], 4);
    puff(A, 1.4 * s, (h + 1.0) * s, 0.4 * s, 2.7 * s, 1.7 * s, 2.5 * s, c, i);
    puff(A, -1.7 * s, (h + 0.2) * s, -0.5 * s, 2.1 * s, 1.35 * s, 2.0 * s, c, i + 3);
    if (!far) { puff(A, 0.2 * s, (h + 2.5) * s, -0.4 * s, 1.8 * s, 1.2 * s, 1.8 * s, c, i + 5); puff(A, 0.5 * s, (h + 0.1) * s, 2.2 * s, 1.6 * s, 1.05 * s, 1.5 * s, c, i + 7, { low: 1 }); }
  };
  // ---- a cottage: round, thick, under a roof of moss that comes down like a night-cap; its windows have half-shut eyes. The door looks to +z ----
  const house = (K0, x, y, z, ry, s, i, o) => {
    o = o || {};
    const K = lit(K0), A = at(K, x, y, z, ry, 0, (hsh(i, 8) - 0.5) * 0.07), n = 8, r = 2.7 * s, h = 2.6 * s, c = THATCH[o.roof === undefined ? [0, 1, 0, 2][i % 4] : o.roof], rot = Math.PI / 8;
    if (!o.air) A.skin([A.ring(r * 1.12, -2.2, n, rot), A.ring(r * 1.08, 0.45 * s, n, rot)], STONE[0], STONE[1]);
    A.skin([A.ring(r * 0.98, 0, n, rot), A.ring(r * 1.04, h * 0.5, n, rot), A.ring(r, h, n, rot)], (k, j) => mul(WALL[i % 4], 0.95 + 0.07 * hsh(j, k + i)), o.air ? WALL[1] : null);
    const tl = 0.5 + 0.5 * hsh(i, 4);
    A.skin([[1.24, h - 0.65 * s], [1.36, h - 0.15 * s], [1.22, h + 1.0 * s], [0.86, h + 2.1 * s], [0.42, h + 2.9 * s], [0.12, h + 3.5 * s]].map((q, k) => A.ring(r * q[0], q[1], n, rot + 0.12 * k, k > 2 ? tl * s * (k - 2) * 0.3 : 0, 0)), (k, j) => mul(c[k < 1 ? 0 : k < 3 ? 1 : 2], 0.93 + 0.13 * hsh(j * 3, k + i)), c[2]);
    const W = q => A.side(n, q, r * Math.cos(Math.PI / 8) * 1.03),
      eye = (f, w, hh, yy) => {
        pane(A, f, 0, yy, w, hh, 1, { frame: CREAM, m: 4 });
        const L = archLine(w * 1.3, hh * 1.06, 4).map(p => [p[0], yy + p[1]]), m = [0, yy + hh * 0.62], ref = f(0, yy + hh * 0.5, -3); // (the lid)
        for (let k = 1; k < L.length - 2; k++) A.tri(f(L[k][0], Math.max(L[k][1], m[1]), 0.36), f(L[k + 1][0], Math.max(L[k + 1][1], m[1]), 0.36), f(m[0], m[1], 0.4), c[1], ref);
      };
    pane(A, W(2), 0, 0.1 * s, 1.25 * s, 2.05 * s, 0, { frame: CREAM, col: CLOTH[(i * 3) % 7], m: 4 });
    for (const q of [1, 3, 6]) eye(W(q), 0.95 * s, 1.15 * s, 0.85 * s);
    if (i % 3 === 0 && !o.air) { A.limb([-r * 0.55, h + 0.6 * s, -r * 0.4], [-r * 0.6, h + 3.4 * s, -r * 0.45], 0.42 * s, 0.36 * s, STONE[1], 6); if (K0.smoke) K0.smoke.push(A.T([-r * 0.6, h + 3.7 * s, -r * 0.45])); }
    // slippers by the door
    for (const q of [-1, 1]) A.box(q * 0.24 * s + r * 0.42, o.air ? 0 : 0.45 * s, r * 1.2, 0.26 * s, 0.2 * s, 0.6 * s, RED, K.D);
    return A;
  };
  // sheets on a line from P to Q
  const sheets = (K, P, Q, sag, hh, i) => {
    const L = Math.hypot(Q[0] - P[0], Q[2] - P[2]), n = Math.max(2, Math.round(L / (hh * 0.95))), pt = t => [0, 1, 2].map(j => lerp(P[j], Q[j], t) - (j === 1 ? Math.sin(t * Math.PI) * sag : 0)), nx = -(Q[2] - P[2]) / L, nz = (Q[0] - P[0]) / L;
    for (let k = 0; k < n; k++) {
      K.limb(K.G, pt(k / n), pt((k + 1) / n), 0.06, 0.06, ROPE, 3);
      if (hsh(k, i) < 0.18) continue;
      const c = CLOTH[(k * 2 + i) % 7], m = 3, h = hh * (0.8 + 0.35 * hsh(k, i + 2));
      for (let q = 0; q < m; q++) { const a = pt((k + 0.08 + (0.84 * q) / m) / n), b = pt((k + 0.08 + (0.84 * (q + 1)) / m) / n), w = e => 0.32 * Math.sin((q + e) * 2.4 + k), lo = (p, e) => [p[0] + nx * w(e), p[1] - h, p[2] + nz * w(e)]; K.G.quad(a, b, lo(b, 1), lo(a, 0), mul(c, q % 2 ? 0.93 : 1.03), [a[0] + nx * 9, a[1], a[2] + nz * 9]); }
    }
  };
  // ---- a hammock from P to Q. w: half its width. c, c2: its stripes. Returns the middle of it ----
  const hammock = (K, P, Q, sag, w, i, o) => {
    o = o || {};
    const n = o.n || 12, m = 6, L = Math.hypot(Q[0] - P[0], Q[2] - P[2]) || 1, ux = (Q[0] - P[0]) / L, uz = (Q[2] - P[2]) / L, c = CLOTH[(o.c === undefined ? i * 2 : o.c) % 7], c2 = o.c2 || CREAM,
      F = (t, v) => { const s = Math.sin(Math.PI * t), b = w * Math.pow(s, 0.6), q = [0, 1, 2].map(j => lerp(P[j], Q[j], t)); return [q[0] - uz * v * b, q[1] - sag * Math.pow(s, 0.85) + 0.75 * b * v * v, q[2] + ux * v * b]; };
    for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) { const t0 = 0.12 + (0.76 * k) / n, t1 = 0.12 + (0.76 * (k + 1)) / n, v0 = (j / m) * 2 - 1, v1 = ((j + 1) / m) * 2 - 1; K.G.quad(F(t0, v0), F(t1, v0), F(t1, v1), F(t0, v1), mul(Math.floor(k / 2) % 2 ? c2 : c, 0.92 + 0.05 * Math.abs(j - 2.5)), [F(0.5, 0)[0], F(0.5, 0)[1] + 40, F(0.5, 0)[2]]); }
    for (const [e, p] of [[0.12, P], [0.88, Q]]) for (const v of [-1, -0.34, 0.34, 1]) K.limb(K.G, F(e, v), p, 0.09, 0.12, ROPE, 3);
    if (o.fringe !== 0) for (const v of [-1, 1]) for (let k = 0; k < n; k++) { const p = F(0.12 + (0.76 * (k + 0.5)) / n, v); K.limb(K.D, p, [p[0], p[1] - 0.13 * w, p[2]], 0.09, 0.02, c, 3); }
    return Object.assign(F(0.5, 0), { F });
  };
  // somebody asleep: a round shape under a blanket, a head, a night-cap. Along x, the head at +x
  const sleeper = (K, x, y, z, ry, s, i, g) => {
    const A = at(K, x, y, z, ry), c = CLOTH[(i * 2 + 1) % 7], n = 6;
    A.skin([[-1.5, 0.1, 0.1], [-1.3, 0.34, 0.45], [-0.5, 0.5, 0.52], [0.4, 0.56, 0.55], [0.72, 0.3, 0.36]].map(q => [...Array(n)].map((_, k) => { const a = (k / n) * TAU; return [q[0] * s, (0.3 + Math.cos(a) * q[1]) * s, Math.sin(a) * q[2] * s]; })), (k, j) => (k % 2 ? c : mul(c, 0.88)), null, g || K.D);
    puff(A, 1.0 * s, 0.42 * s, 0, 0.36 * s, 0.38 * s, 0.34 * s, SKIN, i, { n: 6, low: 1, j: 0.04, g: g || K.D });
    A.limb([1.15 * s, 0.5 * s, 0], [1.95 * s, 0.2 * s, 0.35 * s], 0.32 * s, 0.05 * s, i % 2 ? RED : CLOTH[3], 5, g || K.D);
  };
  // ---- a boat that came for one night: heeled over, moss on her deck, flowers, her sail for a blanket. Her bow to +x ----
  const sloop = (K, x, y, z, ry, s, heel, i, far) => {
    const A = at(K, x, y, z, ry, 0, heel), S = [[-5.4, 1.5, 1.05], [-3, 2.0, 1.0], [0, 2.15, 1.0], [3, 1.6, 1.1], [5.2, 0.7, 1.25], [6.4, 0.05, 1.4]], col = CLOTH[(i * 3) % 7],
      R = S.map(q => [[-q[1], 2.5 * q[2]], [-q[1] * 0.92, 1.3], [-q[1] * 0.4, 0], [q[1] * 0.4, 0], [q[1] * 0.92, 1.3], [q[1], 2.5 * q[2]]].map(p => [q[0] * s, p[1] * s, p[0] * s]));
    for (let k = 0; k < 5; k++) { for (let j = 0; j < 5; j++) A.quad(R[k][j], R[k + 1][j], R[k + 1][j + 1], R[k][j + 1], j === 0 || j === 4 ? mul(col, 0.95) : j === 2 ? MOSS[0] : WOOD[(j + k) % 4], [S[k][0] * s, 1.2 * s, 0]); A.quad(R[k][0], R[k + 1][0], R[k + 1][5], R[k][5], MOSS[1 + (k % 2)], [0, -9, 0]); }
    for (let j = 1; j < 5; j++) A.tri(R[0][0], R[0][j], R[0][j + 1], WOOD[1], [0, 1, 0]);
    A.limb([0.6 * s, 1.5 * s, 0], [0.3 * s, 11.5 * s, 0], 0.26 * s, 0.13 * s, WOOD[1], 5);
    A.limb([0.5 * s, 3.6 * s, 0], [-5.2 * s, 3.5 * s, 0.2 * s], 0.15 * s, 0.12 * s, WOOD[1], 4);
    // the sail lies over the boom like a blanket
    for (let k = 0; k < 4; k++) { const a = -0.2 - k * 1.2, b = a - 1.2, q = (u, e, t) => [u * s, (3.7 - t * (1.4 + 0.5 * hsh(k + t, i))) * s, e * t * 1.15 * s]; for (const e of [-1, 1]) A.quad(q(a, e, 0), q(b, e, 0), q(b, e, 1), q(a, e, 1), k % 2 ? CREAM : mul(CREAM, 0.9), [a * s, 0, -e * 9]); }
    if (far) return A;
    // what grows on her: up the mast too
    for (let k = 0; k < 6; k++) { const u = -4.4 + k * 1.7, e = k % 2 ? 1 : -1; puff(A, u * s, 2.7 * s, e * 0.9 * s, 0.95 * s, 0.6 * s, 0.8 * s, k % 3 ? MOSS : BLOOM[(k + i) % 3], i + k, { n: 6, low: 1 }); }
    for (let k = 0; k < 4; k++) puff(A, 0.45 * s + 0.25 * Math.sin(k * 2.2) * s, (4.8 + k * 1.6) * s, 0.25 * Math.cos(k * 2.2) * s, (0.75 - 0.1 * k) * s, 0.8 * s, (0.75 - 0.1 * k) * s, k % 2 ? BLOOM[i % 3] : MOSS, k + i, { n: 5, low: 1 });
    return A;
  };
  // a crescent, standing up, seen from x. r: how big; shines when g is the light
  const moon = (A, x, y, z, r, tilt, g, c) => {
    const n = 12, P = [...Array(n + 1)].map((_, k) => { const a = -2.25 + (4.5 * k) / n, i = 0.80 * Math.cos((a / 2.25) * 1.571), T = (u, v) => { const cs = Math.cos(tilt), sn = Math.sin(tilt); return [u * cs - v * sn, u * sn + v * cs]; }, o = T(-Math.cos(a) * r, Math.sin(a) * r), q = T((-Math.cos(a) + i * Math.cos(a * 0.55)) * r, Math.sin(a) * r * (1 - 0.12 * i)); return [o, q]; });
    for (let k = 0; k < n; k++) { const a = P[k], b = P[k + 1], f = (p, e) => [x + e, y + p[1], z + p[0]]; for (const e of [-1, 1]) A.quad(f(a[0], e * 0.05 * r), f(b[0], e * 0.05 * r), f(b[1], e * 0.16 * r), f(a[1], e * 0.16 * r), mul(c || MOON, k % 2 ? 1 : 0.95), [x, y, z], g); A.quad(f(a[1], -0.16 * r), f(b[1], -0.16 * r), f(b[1], 0.16 * r), f(a[1], 0.16 * r), mul(c || MOON, 0.88), null, g); }
  };
  const star = (A, x, y, z, r, g, c) => {
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + Math.PI / 2, q = (e, w) => [x, y + Math.sin(a + e) * r * w, z + Math.cos(a + e) * r * w]; for (const e of [-1, 1]) A.tri(q(0, 1), q(e * 0.628, 0.45), [x + 0.16 * r, y, z], c || MOON, null, g); }
  };

  // ---------- out at sea: one of seven ----------
  const SEA = ['pillows', 'gate', 'isle', 'cradle', 'sleeper', 'lily', 'stack'];
  const sea = (kind, seed, far) => {
    // (from Blender: tools/blender/models/far_seas.py; what follows is the old one)
    const nw = seaPlace('doze ' + kind, seed, far);
    if (nw) return Object.assign(nw, { lamp: nw.lamps[0] });
    const o = { r: 2, sit: null };
    o.mesh = prop(seed, P => {
      const G = new SUNKY.PropGeo(P), rg = rng(seed * 31 + 5), hexs = c => '#' + new THREE.Color(...c).getHexString(),
        K = { G, limb: (g, a, b, r0, r1, c, n) => P.beam([a, b], u => lerp(r0, r1, u) + 0.004, far ? 3 : n || 4, hexs(c)), blob() {} };
      K.D = G;
      K.LG = G;
      const A = at(K, 0, 0, 0, rg() * TAU), pt = q => { const p = A.T([q[0], 0, q[1]]); return [p[0], p[2]]; };
      if (kind === 'pillows') {
        // somebody has made up a bed here
        const w = 10 + rg() * 4;
        pillow(A, 0, 1.6, 0, w, 6.5, w * 0.72, WHITE, seed, { n: far ? 3 : 6, tz: 0.05 });
        pillow(at(K, 0, 0, 0, rg() * TAU), 0.8, 5.8, 0.4, w * 0.8, 5, w * 0.56, WHITE, seed + 2, { n: far ? 3 : 6, tx: 0.12, stripe: seed % 3 ? null : C('#b9c4d8') });
        if (seed % 2) pillow(at(K, 0, 0, 0, rg() * TAU), -0.4, 9.2, 0, w * 0.6, 4, w * 0.44, WHITE, seed + 4, { n: far ? 2 : 5, tx: -0.1 });
        o.r = w * 0.47;
        o.sit = A.T([0, seed % 2 ? 11 : 8.1, 0]);
      } else if (kind === 'gate') {
        // a ring of stone, half of it under water. The other half is the reflection
        const r = 8.5 + rg() * 2, m = far ? 9 : 16, n = far ? 4 : 6, R = [...Array(m + 1)].map((_, k) => { const a = -0.35 + ((Math.PI + 0.7) * k) / m, th = 1.55 * (0.94 + 0.12 * hsh(k, seed)); return [...Array(n)].map((_, j) => { const b = (j / n) * TAU + 0.4; return [Math.cos(a) * (r + Math.cos(b) * th), Math.sin(a) * (r + Math.cos(b) * th) + 0.6, Math.sin(b) * th * 1.15]; }); });
        A.skin(R, (k, j) => mul(R[k][j][1] < 1.4 ? STONE[0] : hsh(j, k + seed) < 0.2 && k > 4 && k < m - 4 ? MOSS[1] : STONE[1 + ((k + j) % 2)], 0.96 + 0.07 * hsh(k, j)));
        if (!far) { for (let k = 0; k < 3; k++) puff(A, (k - 1) * 2.4, r + 2.2 - 0.35 * Math.abs(k - 1), 0, 1.6, 0.9, 1.6, k === 1 ? BLOOM[seed % 3] : MOSS, seed + k, { low: 1 }); }
        o.line = [pt([-r, 0]), pt([r, 0])];
        o.r = 2.2;
        o.sit = A.T([0, r + 2.9, 0]);
      } else if (kind === 'isle') {
        // an island for one tree
        const r = 5.5 + rg() * 2;
        puff(A, 0, 0.2, 0, r * 1.12, 1.9, r * 1.12, STONE, seed, { n: far ? 6 : 10, low: 1 });
        puff(A, 0, 1.3, 0, r * 0.86, 2.2, r * 0.86, MOSS, seed + 1, { n: far ? 6 : 10 });
        bloom(K, 0, 2.7, 0, 1.55 + 0.4 * rg(), seed, far);
        if (!far) { sleeper(K, ...A.T([2.6, 2.6, 2.3]), 0.7, 1.3, seed); }
        o.r = r * 1.1;
      } else if (kind === 'cradle') {
        // a stone moon, on its back. A lamp in one horn
        const r = 6.5 + rg() * 2;
        moon(A, 0, r * 0.78, 0, r, Math.PI / 2 + 0.2, null, STONE[2]);
        puff(A, 0, 0.1, 0, r * 0.62, 1.6, r * 0.62, STONE, seed, { n: far ? 5 : 8, low: 1 });
        if (!far) for (const s of [-1, 1]) puff(A, 0, 0.9, s * r * 0.4, 1.9, 1.1, 1.6, MOSS, seed + s, { low: 1 });
        const h = A.T([0, r * 1.36, r * 0.56]);
        if (!far) { K.limb(G, [h[0], h[1] + 0.6, h[2]], [h[0], h[1] - 1.3, h[2]], 0.05, 0.05, ROPE, 3); lantern(K, h[0], h[1] - 2.0, h[2], 1.6, 'amber'); }
        o.lamp = [h[0], h[1] - 2.0, h[2]];
        o.r = r * 0.7;
      } else if (kind === 'sleeper') {
        // a boat that has been here for some time
        puff(A, 0, 0, 0, 7.6, 1.5, 4.4, STONE, seed, { n: far ? 6 : 10, low: 1 });
        sloop(K, 0, 0.7, 0, Math.atan2(A.T([1, 0, 0])[2], A.T([1, 0, 0])[0]), 1.15, 0.2 + 0.12 * rg(), seed, far);
        o.r = 5.2;
        o.sit = A.T([0.2, 13.8, 2.6]);
      } else if (kind === 'lily') {
        // leaves as wide as a deck, and one flower that is open. You sail through them
        for (let k = 0; k < (far ? 4 : 9); k++) {
          const a = k * 2.4 + rg(), d = 2.6 * Math.sqrt(k) * 1.7, r = 2.3 + 1.7 * rg(), x = Math.cos(a) * d, z = Math.sin(a) * d, n = far ? 6 : 9, gap = Math.floor(rg() * n);
          for (let j = 0; j < n; j++) { if (j === gap) continue; const q = (e, w, yy) => [x + Math.cos((e / n) * TAU) * r * w, yy, z + Math.sin((e / n) * TAU) * r * w]; A.tri(q(j, 0.96, 0.22), q(j + 1, 0.96, 0.22), [x, 0.12, z], mul(MOSS[(j + k) % 3], 0.9), [x, -9, z]); A.quad(q(j, 0.96, 0.22), q(j + 1, 0.96, 0.22), q(j + 1, 1.05, 0.5), q(j, 1.05, 0.5), BLOOM[0][0], [x, 0, z]); }
          if (!far && k % 4 === 1) for (const [w, h, m, c] of [[1.5, 0.75, 7, 1], [1.0, 1.35, 6, 2]]) for (let j = 0; j < m; j++) { const e = (j / m) * TAU + w, q = (b, l, y) => [x + Math.cos(e + b) * l, 0.25 + y, z + Math.sin(e + b) * l]; A.quad([x, 0.3, z], q(-0.32, w * 0.62, h * 0.5), q(0, w, h), q(0.32, w * 0.62, h * 0.5), BLOOM[seed % 3][c], [x, -3, z]); }
        }
        o.r = 0;
      } else {
        // three round stones on top of each other, by somebody with patience
        let y = 0.2, r = 4.2 + rg();
        for (let k = 0; k < 4; k++) { const h = r * 0.5; puff(A, (rg() - 0.5) * 0.8, y + h * 0.5, (rg() - 0.5) * 0.8, r, h, r * 0.92, k === 1 ? WHITE : STONE, seed + k, { n: far ? 6 : 9, j: 0.07 }); y += h * 1.32; r *= 0.7; }
        o.r = 4.4;
        o.sit = A.T([0, y - 0.1, 0]);
      }
    });
    return o;
  };
  return { C, mul, hsh, STONE, WHITE, BLOOM, MOSS, THATCH, WALL, CLOTH, CREAM, ROSE, RED, GOLD, WOOD, HAIR, SKIN, ROPE, DARK, LAMP, MOON, rnd8, lit, puff, pillow, bloom, house, sheets, hammock, sleeper, sloop, moon, star, tube, lantern, SEA, sea };
})();

// ---------- the islands ----------
function* sleepIsle(kind, K) {
  const W = DROWSY,
    { C, mul, hsh, STONE, WHITE, BLOOM, MOSS, CLOTH, CREAM, ROSE, RED, GOLD, WOOD, HAIR, SKIN, ROPE, DARK, LAMP, MOON } = W,
    { at, pane } = SUNKY,
    { G, R, thc, rA, topY, limb, seed } = K,
    rg = rng(seed * 331 + 17),
    ux = Math.cos(thc),
    uz = Math.sin(thc),
    pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r],
    pl = (al, ac) => [ux * al - uz * ac, uz * al + ux * ac],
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
    scatter = (n, m, r, f, wide) => {
      for (let t = 0, k = 0; t < 900 && k < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * (wide || 1.3));
        if (!dry(x, z, m) || taken(x, z, r)) continue;
        f(x, z, k++);
        put(x, z, r);
      }
    },
    homes = (n, s0, s1) => scatter(n, 5, 3.9 * s1, (x, z, k) => W.house(K, x, topY(x, z), z, face(x, z) + (rg() - 0.5) * 0.8, s0 + rg() * (s1 - s0), k + (seed % 5))),
    trees = (n, s0, s1) => scatter(n, 3.5, 2.2, (x, z, k) => W.bloom(K, x, topY(x, z), z, s0 + rg() * (s1 - s0), k + (seed % 7))),
    // moss like cushions, a round stone here and there
    tufts = n => scatter(n, 2, 1.2, (x, z, k) => { const s = 0.7 + rg() * 1.1, A = at(K, x, topY(x, z), z, k); if (!seaSet(K, 'sleep cushion3', [(k % 4 ? MOSS : STONE)[1]], x, topY(x, z), z, k, 1.5 * s, 1.35 * s, 1.35 * s)) W.puff(A, 0, 0.1, 0, 1.7 * s, 0.75 * s, 1.4 * s, k % 4 ? MOSS : STONE, k, { low: 1 }); }),
    // the shore: round stones in heaps, all round but not at the landing
    shore = function* (n, big) {
      for (let k = 0; k < n; k++) {
        const a = thc + 0.55 + ((k + 0.5 * hsh(k, 4)) / n) * (TAU - 1.1), [x, z] = pol(a, rA(a) + 0.5 + 2.2 * hsh(k, 2)), r = big * (0.65 + 0.6 * hsh(k, 6));
        if (jetNear(x, z, 7)) continue;
        const A = at(K, x, 0, z, a), c = k % 3 ? STONE : WHITE;
        if (seaSet(K, 'sleep cushion' + (k % 2 ? 2 : 1), [c[1]], x, 0, z, a + k, r * 1.05, r, r * 1.1)) { seaSet(K, 'sleep cushion1', [STONE[1]], x + Math.cos(a + 1.2) * 1.3 * r, 0, z + Math.sin(a + 1.2) * 1.3 * r, k, r * 0.5); continue; }
        W.puff(A, 0, 0.5, 0, r, r * 0.72, r * 1.15, c, k, { n: 8, j: 0.09 });
        if (k % 2) W.puff(A, -0.35 * r, r * 0.95, 0.15 * r, r * 0.62, r * 0.46, r * 0.7, k % 4 === 1 ? MOSS : c, k + 9, { j: 0.09, low: k % 4 === 1 });
        W.puff(A, 0.8 * r, 0.1, 1.15 * r, r * 0.5, r * 0.42, r * 0.5, STONE, k + 4, { low: 1 });
        if (k % 8 === 7) yield 0;
      }
    };

  if (kind === 'bed') {
    yield 'sleep: the bed';
    // ---- it stands across the island behind the bay. A: x to the landing, z along the bed, her head at +z ----
    const o0 = pl(-R * 0.24, 0), y0 = topY(o0[0], o0[1]) - 0.5, A = at(W.lit(K), o0[0], y0, o0[1], thc), X = 17.5, Z = 41, mt = 13;
    lmark(o0[0], o0[1], 34, 'the bed', 'bed');
    for (let z = -44; z <= 44; z += 8) { const p = A.T([0, 0, z]); put(p[0], p[2], 21); }
    // the frame: a row of houses, really. Arches, lamps, doors in soft colours
    if (greatSet(W.lit(K), 'great bed', o0[0], y0, o0[1], thc - Math.PI / 2)) {
      // (from Blender, all of it. The trees along the hems, and the places other things have to know)
      const g = (z, m, s) => Math.exp(-Math.pow((z - m) / s, 2)),
        HH = z => 1.0 + 3.2 * g(z, -29, 5) + 4.6 * g(z, -18, 7) + 9.6 * g(z, -4, 7.5) + 2.4 * g(z, 5, 6) + 11.0 * g(z, 14, 6),
        up = (x, z) => mt + 0.3 + HH(z) * Math.exp(-Math.pow(Math.abs((x + 1.5 + 3.5 * g(z, -16, 9)) / (6.2 + 2.2 * g(z, -4, 8) + 1.6 * g(z, 14, 7))), 2.6));
      for (let k = 0; k < 15; k++) { const z = -30.25 + 7.25 * Math.floor(hsh(k, 1) * 7), x = -11 + 24 * hsh(k, 2), p = A.T([x, up(x, z), z]); W.bloom(K, p[0], p[1], p[2], 0.55 + 0.25 * hsh(k, 5), k); }
      for (const [x, z, r] of [[23.5, 17, 3], [29, 11, 3]]) { const q = A.T([x, 0, z]); put(q[0], q[2], r); }
      const q = A.T([32, 0, 5]), m = A.T([9.5, 38.5, -2]);
      put(q[0], q[2], 4.5);
      lmark(q[0], q[2], 5, 'the ribbon', 'ribbon');
      K.big(m[0], m[1], m[2], 6.5);
      yield 0;
    } else {
    const rr = (w, d, y) => W.rnd8(w * 2, d * 2, y, 3.5);
    A.skin([rr(X + 1.6, Z - 1, -4), rr(X + 1.4, Z - 1.2, 0.8), rr(X + 0.4, Z - 2, 1.4), rr(X + 0.2, Z - 2, 8.2), rr(X + 1.2, Z - 1.2, 8.8), rr(X + 1.2, Z - 1.2, 9.9)], (k, j) => mul(k === 3 ? W.WALL[j % 4] : STONE[k < 1 ? 0 : k % 2 ? 1 : 2], 0.97 + 0.05 * hsh(j, k)), STONE[2]);
    for (const s of [1, -1]) for (let k = 0; k < 11; k++) { const f = (u, y, e) => [s * (X + 0.2 + (e || 0)), y, u * s]; pane(A, f, (k - 5) * 6.2, 1.5, k % 2 ? 2.0 : 2.7, k % 2 ? 3.4 : 5.2, k % 2 ? 1 : 0, { frame: CREAM, col: k % 2 ? DARK : CLOTH[(k + 3) % 7], m: 4 }); if (k % 2 === 0) for (const u of [-1, 1]) pane(A, f, (k - 5) * 6.2 + u * 2.1, 5.4, 0.8, 1.5, 1, { frame: CREAM, m: 3 }); }
    // the mattress
    A.skin([rr(X - 0.6, Z - 3, 9.9), rr(X + 0.4, Z - 2.2, 10.7), rr(X + 0.4, Z - 2.2, 12.2), rr(X - 0.8, Z - 3.2, 13)], (k, j) => mul(CREAM, [0.86, 0.97, 1][k]), CREAM);
    yield 0;
    // ---- the four posts: towers, with somebody in every one of them ----
    const POST = [[-3, 4.6], [2, 4.4], [2.7, 3.5], [10.5, 3.2], [11.3, 4.1], [12.8, 4.1], [13.6, 2.9], [22, 2.7], [30, 2.45], [31, 3.4], [32.6, 3.4], [33.5, 2.3], [46, 2.05], [47, 3.0], [49.5, 3.0], [50, 1.3], [51, 1.2], [52.2, 2.4], [54, 2.7], [55.8, 1.9], [56.8, 0.2]];
    for (const [i, s] of [[0, [1, -1]], [1, [1, 1]], [2, [-1, -1]], [3, [-1, 1]]]) {
      const B2 = at(W.lit(K), ...A.T([s[0] * X, 0, s[1] * Z]), thc), n = 9;
      B2.skin(POST.map(q => B2.ring(q[1], q[0], n, Math.PI / n)), (k, j) => mul(k > 14 ? GOLD : k === 4 || k === 9 || k === 13 ? ROSE : STONE[(j + k) % 3 ? 2 : 1], 0.95 + 0.09 * hsh(j, k + i)), null);
      for (const [y, b] of [[4, 3.4], [17, 2.8], [25, 2.6], [38, 2.2]]) for (const j of s[0] > 0 ? [0, 1, 8] : [4, 5, 7]) if (hsh(j + y, i) < 0.62) pane(B2, B2.side(n, j, b * 0.95), 0, y, 1.0, 1.9, 1, { frame: CREAM, m: 3 });
    }
    yield 0;
    // ---- the canopy: striped cloth, high in the middle, a scalloped edge, and curtains tied back to the posts ----
    {
      const N = 16, M = 6, top = (a, b) => { const u = (a / N) * 2 - 1, v = (b / M) * 2 - 1; return [v * (X + 2.4), 49.1 + 7.8 * Math.pow(1 - u * u, 0.8) * (1 - v * v) + 1.2 * (1 - v * v) - 0.7 * Math.abs(Math.sin(a * Math.PI / 2 + 0.78)) * (1 - v * v), u * (Z + 2.4)]; };
      for (let a = 0; a < N; a++) for (let b = 0; b < M; b++) A.quad(top(a, b), top(a + 1, b), top(a + 1, b + 1), top(a, b + 1), mul(a % 2 ? CREAM : ROSE, 0.94 + 0.05 * hsh(a, b)), [0, 20, 0]);
      const edge = (P, Q, n, i) => { const m = 5; for (let k = 0; k < n * m; k++) { const t = e => (k + e) / (n * m), p = e => [0, 1, 2].map(j => lerp(P[j], Q[j], t(e))), d = e => 3.0 + 2.6 * Math.pow(Math.abs(Math.sin(t(e) * n * Math.PI)), 0.7), a = p(0), b = p(1), c = Math.floor(k / m) % 2 ? CREAM : ROSE; A.quad(a, b, [b[0], b[1] - d(1), b[2]], [a[0], a[1] - d(0), a[2]], mul(c, 0.93 + 0.05 * (k % 2)), [0, 45, 0]); const q = e => { const v = p(e); return [v[0], v[1] - d(e), v[2]]; }; A.limb(q(0), q(1), 0.28, 0.28, GOLD, 3); if (k % m === 2) { const v = q(0.5); A.limb(v, [v[0], v[1] - 1.8, v[2]], 0.34, 0.08, GOLD, 4); } } void i; };
      const c = (a, b) => [a * (X + 2.4), 49.2, b * (Z + 2.4)];
      edge(c(1, -1), c(1, 1), 10); edge(c(-1, -1), c(-1, 1), 10); edge(c(-1, 1), c(1, 1), 4); edge(c(-1, -1), c(1, -1), 4);
      yield 0;
      for (const a of [1, -1]) for (const b of [1, -1]) {
        // (gathered at the top, tied at the waist, wide at the foot)
        const cx = a * (X + 0.6), H = [[46, 9.5, 2.0], [38, 7.4, 1.8], [30, 4.0, 1.4], [24, 1.8, 1.1], [21.5, 1.5, 1.0], [16, 3.0, 1.5], [9.5, 4.2, 1.9]], n = 9,
          Rr = H.map(([y, w, d], k) => [...Array(n * 2)].map((_, j) => { const f = j < n, u = f ? j / (n - 1) : (2 * n - 1 - j) / (n - 1), q = Math.sin(u * 15 + k * 0.35) * 0.32 * d; return [cx + (f ? 0.5 : -0.5) * d + q, y, b * (Z - 2.4 - u * w)]; }));
        for (let k = 0; k < H.length - 1; k++) for (let j = 0; j < 2 * n; j++) { const e = (j + 1) % (2 * n); A.quad(Rr[k][j], Rr[k][e], Rr[k + 1][e], Rr[k + 1][j], mul(j % 2 ? CREAM : CLOTH[0], 0.93 + 0.08 * hsh(j, k)), [cx, (H[k][0] + H[k + 1][0]) / 2, b * (Z - 2.4 - H[k][1] / 2)]); }
        A.skin([24.4, 21.4].map(y => W.rnd8(2.6, 3.0, y, 0.6).map(p => [p[0] + cx, p[1], p[2] + b * (Z - 3.4)])), GOLD, GOLD);
        A.limb([cx + a * 1.2, 21.6, b * (Z - 4)], [cx + a * 1.5, 16.5, b * (Z - 4.4)], 0.3, 0.75, GOLD, 5);
      }
    }
    yield 0;
    // ---- who is in it. Her back, her hip, her knees drawn up; the quilt over her is fields, sewn together ----
    const g = (z, m, s) => Math.exp(-Math.pow((z - m) / s, 2)),
      HH = z => 1.0 + 3.2 * g(z, -29, 5) + 4.6 * g(z, -18, 7) + 9.6 * g(z, -4, 7.5) + 2.4 * g(z, 5, 6) + 11.0 * g(z, 14, 6),
      wd = z => 6.2 + 2.2 * g(z, -4, 8) + 1.6 * g(z, 14, 7),
      cz = z => -1.5 - 3.5 * g(z, -16, 9), // (her knees are towards the far side)
      Zq = [...Array(29)].map((_, k) => lerp(-37.5, 20.5, k / 28)),
      Xq = [[-20.6, 5], [-20, 9], [-18.6, 13.2], [-13], [-9.6], [-6.4], [-3.4], [-0.6], [2.2], [5], [8], [11], [14], [18.6, 13.2], [20, 9], [20.6, 5]],
      Q = (a, b) => { const z = Zq[b], q = Xq[a], f = 0.75 * Math.sin(b * 1.5 + a) * (q[1] !== undefined && q[1] < 12 ? 1 : 0); if (q[1] !== undefined) return [q[0] + f * Math.sign(q[0]), q[1] + (q[1] < 6 ? 0.8 * Math.sin(b * 0.9) : 0) + 0.3, z]; const d = (q[0] - cz(z)) / wd(z); return [q[0], mt + 0.5 + HH(z) * Math.exp(-Math.pow(Math.abs(d), 2.6)) + 0.25 * hsh(a, b), z]; },
      FIELD = [CLOTH[0], MOSS[2], CREAM, CLOTH[3], MOSS[1], CLOTH[4], CLOTH[5], CLOTH[6], CLOTH[2]];
    for (let a = 0; a < 15; a++) for (let b = 0; b < 28; b++) { const pa = Math.floor((a + 1) / 2), pb = Math.floor(b / 3), c = FIELD[(pa * 4 + pb * 7 + ((pa * pb) % 3)) % 9], ck = (pa + pb) % 3 === 0 && (a + b) % 2 ? mul(c, 0.86) : c; A.quad(Q(a, b), Q(a + 1, b), Q(a + 1, b + 1), Q(a, b + 1), mul(ck, 0.95 + 0.07 * hsh(a, b)), [0, 2, Zq[b]]); }
    // the hems: rows of hedge, and trees in blossom along some of them
    for (let b = 3; b < 28; b += 3) for (let a = 2; a < 13; a++) { const p = Q(a, b), e = Q(a + 1, b); A.limb([p[0], p[1] + 0.12, p[2]], [e[0], e[1] + 0.12, e[2]], 0.34, 0.34, b % 2 ? MOSS[0] : MOSS[1], 3); }
    for (let k = 0; k < 15; k++) { const b = 3 + 3 * Math.floor(hsh(k, 1) * 8), a = 3 + Math.floor(hsh(k, 2) * 10), p = A.T(Q(a, b)); W.bloom(K, p[0], p[1], p[2], 0.55 + 0.25 * hsh(k, 5), k); }
    // (the sheet, folded back)
    { const e = [...Array(12)].map((_, k) => { const a = 2 + k, p = Q(a, 28); return [p[0], p[1] + 0.6, p[2] + 0.5]; }); W.tube(G, e.map(p => A.T(p)), 22, () => 1.35, [CREAM, mul(CREAM, 0.95), W.WALL[2]], 6, { kn: 0.05, tw: 0.2 }); }
    yield 0;
    // one foot has come out. It always does
    {
      const F = [[-35, 15.2, 1.7, 1.7], [-38, 15.4, 1.9, 1.9], [-40.5, 15.4, 2.1, 1.5], [-43.5, 15.2, 2.3, 1.1], [-45.2, 15.1, 1.9, 0.8]], n = 8;
      A.skin(F.map(q => [...Array(n)].map((_, k) => { const t = (k / n) * TAU; return [6.4 + Math.cos(t) * q[2], q[1] + Math.sin(t) * q[3], q[0]]; })), (k, j) => mul(SKIN[Math.sin(((j + 0.5) / n) * TAU) > 0 ? 2 : 1], 0.97 + 0.05 * hsh(j, k)), SKIN[1]);
      for (let k = 0; k < 5; k++) W.puff(A, 4.9 + k * 0.82, 15.2, -45.9 + 0.22 * k * k * 0.3, 0.62 - 0.07 * k, 0.75 - 0.07 * k, 0.8 - 0.08 * k, SKIN, k, { n: 6, j: 0.04 });
    }
    // ---- the pillows, her head, her face (only from the far side), the plait ----
    W.pillow(A, 0.5, 15.0, 30, 31, 8, 15, WHITE, 3, { n: 8 });
    W.pillow(A, -1, 17.2, 32, 25, 7, 11, [CLOTH[3], mul(CLOTH[3], 1.12), CLOTH[1]], 5, { n: 7 });
    {
      const hx = -1.5, hy = 23.2, hz = 27.4, rh = 7.0, n = 14, m = 8,
        S = (k, j) => { const e = -1.35 + (2.7 * k) / m, a = (j / n) * TAU, c = Math.cos(e); return [hx + Math.cos(a) * c * rh * 0.98, hy + Math.sin(a) * c * rh * 0.94, hz + Math.sin(e) * rh * 1.08]; };
      A.skin([...Array(m + 1)].map((_, k) => [...Array(n)].map((_, j) => S(k, j))), (k, j) => { const x = Math.cos(((j + 0.5) / n) * TAU); return x < -0.45 && k < 6 ? SKIN[k % 2 ? 2 : 1] : mul(HAIR[(j * 3 + (k > 5 ? 1 : 0)) % 4], 0.95 + 0.08 * (k % 2)); }, HAIR[1]);
      // her hair, combed back to where the plait begins; and a fringe
      for (let k = 0; k < 9; k++) { const a = -1.25 + k * 0.32; W.tube(G, [[hx - 2 + 0.5 * k * 0, hy + Math.sin(a) * 3.2, hz + rh * 1.0], [hx + rh * 0.62, hy + Math.sin(a) * 6.0, hz + rh * 0.62], [hx + rh * 0.98, hy + Math.sin(a) * 4.6, hz - 0.6], [hx + rh * 0.8, hy + Math.sin(a) * 1.4, hz - 4.6]].map(p => A.T(p)), 7, t => 1.25 - 0.5 * t, HAIR, 5, { kn: 0.06, s: k, tw: 0.3 }); }
      for (let k = 0; k < 5; k++) A.limb([hx - 1.5, hy - 4 + k * 2, hz + rh * 0.98], [hx - rh * 0.93, hy - 4.2 + k * 2.1, hz + 3.0], 1.15, 0.35, HAIR[k % 4], 5);
      // the face: two shut eyes, a nose, a mouth that is nearly smiling, a pink cheek
      const f = (y, z) => { const v = (y - hy) / (rh * 0.94), w = (z - hz) / (rh * 1.08); return [hx - rh * 0.98 * Math.sqrt(Math.max(0.05, 1 - v * v - w * w)) - 0.12, y, z]; };
      for (const s of [-1, 1]) { const E = t => f(hy + s * 2.5 + (t - 0.5) * 2.4, hz + 0.6 - 0.8 * Math.sin(t * Math.PI)); for (let k = 0; k < 4; k++) A.limb(E(k / 4), E((k + 1) / 4), 0.2, 0.2, DARK, 4); for (let k = 0; k < 4; k++) { const p = E((k + 0.5) / 4); A.limb(p, [p[0] - 0.5, p[1] + (k - 1.5) * 0.18, p[2] - 0.6], 0.1, 0.03, DARK, 3); } const q = f(hy + s * 3.4, hz - 2.0); W.puff(A, q[0] + 0.5, q[1], q[2], 0.75, 1.0, 1.1, [BLOOM[0][1], BLOOM[0][1], BLOOM[0][2]], 3, { n: 7, low: 1 }); }
      { const p = f(hy, hz - 1.3); W.puff(A, p[0], p[1], p[2], 0.8, 0.8, 1.0, SKIN, 4, { n: 6, j: 0.03 }); for (let k = 0; k < 4; k++) A.limb(f(hy - 0.9 + k * 0.45, hz - 3.8 - 0.35 * Math.sin((k / 4) * Math.PI)), f(hy - 0.45 + k * 0.45, hz - 3.8 - 0.35 * Math.sin(((k + 1) / 4) * Math.PI)), 0.15, 0.15, ROSE, 4); }
      { const p = [hx + 0.4, hy + rh * 0.93, hz - 0.8]; W.puff(A, p[0], p[1], p[2], 1.2, 0.8, 1.6, SKIN, 6, { n: 7, j: 0.05 }); } // (an ear)
      // the plait: over the edge of the bed, down to the square. Children slide off it when nobody is looking
      const L = [[hx + rh * 0.8, hy, hz - 4.6], [10, 18.8, 21.5], [16.6, 15.6, 19.5], [20.6, 11, 19], [21.6, 5, 18.5], [23.5, 1.5, 17], [29, 1.3, 11], [32, 1.2, 5]].map(p => { const q = A.T(p); if (p[1] < 2) q[1] = topY(q[0], q[2]) + 1.2; return q; });
      W.tube(G, L, 56, t => (2.0 - 0.75 * t) * (0.76 + 0.42 * Math.abs(Math.sin(t * 44))), HAIR, 7, { kn: 0.03, s: 3, tw: 2.5 });
      { const p = L[7], B2 = at(K, p[0], p[1] + 0.4, p[2], thc); for (const s of [-1, 1]) { W.puff(B2, s * 1.7, 0.5, 0, 1.6, 1.2, 0.8, [mul(RED, 0.8), RED, mul(RED, 1.12)], 5, { n: 6, j: 0.05 }); B2.limb([0, 0.2, 0], [s * 1.6, -0.9, -2.4], 0.5, 0.75, RED, 4); } W.puff(B2, 0, 0.4, 0, 0.8, 0.8, 0.8, [RED, RED, RED], 2, { n: 6 }); put(p[0], p[2], 4.5); lmark(p[0], p[2], 5, 'the ribbon', 'ribbon'); }
      for (const q of [L[5], L[6]]) put(q[0], q[2], 3);
    }
    yield 0;
    // ---- over her: a moon that is a lamp, and small stars, a fish, a boat, on threads ----
    {
      const mx = 9.5, my = 38.5, mz = -2;
      W.moon(A, mx, my, mz, 6.0, -0.35, K.LG);
      A.limb([mx, my + 5.8, mz], [mx, 53, mz], 0.12, 0.12, ROPE, 3);
      { const p = A.T([mx, my, mz]); K.big(p[0], p[1], p[2], 6.5); }
      for (const [x, y, z, r] of [[8, 35.5, 12, 1.7], [4, 39.5, 19, 1.4], [9, 36.5, 27, 1.8], [5, 34, -14, 1.5], [9, 39, -22, 1.7]]) { W.star(A, x, y, z, r, K.LG); A.limb([x, y + r, z], [x, 51, z], 0.07, 0.07, ROPE, 3); }
      { const [x, y, z] = [7, 33.5, 21]; W.puff(A, x, y, z, 0.8, 1.2, 2.2, [CLOTH[5], CLOTH[5], CLOTH[1]], 2, { n: 7, j: 0.03 }); for (const e of [-1, 1]) A.tri([x, y, z - 1.8], [x + e * 0.2, y + 1.4, z - 3.6], [x - e * 0.2, y - 1.4, z - 3.6], CLOTH[0], null); A.limb([x, y + 1, z], [x, 51, z], 0.07, 0.07, ROPE, 3); }
      { const [x, y, z] = [7, 34, -7.5 - 22]; for (const e of [-1, 1]) A.quad([x + e, y, z - 2.4], [x + e, y, z + 2.4], [x, y - 1.3, z + 1.6], [x, y - 1.3, z - 1.6], RED, [x, y, z]); A.limb([x, y - 0.6, z], [x, 50, z], 0.09, 0.07, ROPE, 3); A.tri([x, y + 0.4, z + 0.3], [x, y + 4.4, z + 0.3], [x, y + 0.4, z + 2.4], CREAM, null); A.tri([x, y + 0.4, z - 0.1], [x, y + 3.6, z - 0.1], [x, y + 0.4, z - 1.8], CREAM, null); }
    }
    }
    // ---- a choir, that has never been heard: five on a step, mouths open, and one who beats time ----
    {
      const p = pl(R * 0.42, 17); let q = p; for (let t = 0; t < 20 && !(dry(q[0], q[1], 6) && !taken(q[0], q[1], 3)); t++) q = pl(R * 0.42 - t * 0.9, 15 + t * 0.8);
      const y = topY(q[0], q[1]), T = at(K, q[0], y, q[1], thc - Math.PI / 2 + 0.5);
      if (!greatSet(K, 'great choir', q[0], y, q[1], thc - Math.PI / 2 + 0.5)) {
      T.box(0, -0.5, -1.2, 8, 1.1, 1.8, STONE[1]);
      const kid = (x, yy, z, s, i) => { T.skin([T.ring(0.5 * s, yy, 6, 0, x, z), T.ring(0.42 * s, yy + 0.8 * s, 6, 0, x, z), T.ring(0.2 * s, yy + 1.3 * s, 6, 0, x, z)], CLOTH[(i * 2) % 7], CLOTH[(i * 2) % 7], K.D); W.puff(T, x, yy + 1.6 * s, z, 0.4 * s, 0.42 * s, 0.38 * s, SKIN, i, { n: 6, j: 0.03, g: K.D }); W.puff(T, x, yy + 1.86 * s, z - 0.06, 0.42 * s, 0.24 * s, 0.42 * s, HAIR, i, { n: 6, low: 1, g: K.D }); T.box(x, yy + 1.42 * s, z + 0.36 * s, 0.14 * s, 0.16 * s, 0.08, RED, K.D); };
      for (let k = 0; k < 5; k++) kid(-2.8 + k * 1.4, 0.6, -1.2, 1.1 + 0.2 * hsh(k, 3), k);
      kid(0, 0, 2.2, 1.7, 3); T.limb([0.6, 2.0, 2.0], [1.5, 3.4, 1.6], 0.12, 0.08, CLOTH[6], 4, K.D);
      }
      put(q[0], q[1], 5); lmark(q[0], q[1], 5, 'the silent choir', 'choir');
    }
    homes(20, 1.15, 1.5);
    yield 0;
    trees(26, 0.95, 1.5);
    // washing over the square
    for (let k = 0; k < 4; k++) { const a = thc + (k % 2 ? 1 : -1) * (0.5 + 0.22 * k), p = pol(a, rA(a) - 9), q = pol(a + 0.2, rA(a + 0.2) - 9); if (jetNear(p[0], p[1], 5) || jetNear(q[0], q[1], 5)) continue; const y = topY(...p), e = topY(...q); limb(G, [p[0], y - 1, p[1]], [p[0], y + 6.2, p[1]], 0.2, 0.16, WOOD[0], 5); limb(G, [q[0], e - 1, q[1]], [q[0], e + 6.2, q[1]], 0.2, 0.16, WOOD[0], 5); W.sheets(K, [p[0], y + 6, p[1]], [q[0], e + 6, q[1]], 0.9, 2.9, k * 2); }
    yield* shore(24, 3.8);
    tufts(26);
  } else if (kind === 'clock') {
    yield 'sleep: the clock';
    // ---- a round tower with a round face: one hand, two words. A: +x to the landing ----
    const p0 = pl(-R * 0.12, 0), y0 = topY(p0[0], p0[1]), A = at(greatSet(K, 'great breath', p0[0], y0, p0[1], thc - Math.PI / 2) ? greatNul(K) : W.lit(K), p0[0], y0, p0[1], thc), cy = 27, rf = 12.5, n = 12;
    A.skin([[-3, 11], [1.5, 10.6], [2.4, 8.8], [9, 8.0], [16, 7.6], [24, 7.4], [36, 7.2]].map(q => A.ring(q[1], q[0], n, Math.PI / n)), (k, j) => mul(k < 2 ? STONE[k] : (j + k) % 3 ? W.WALL[j % 4] : STONE[2], 0.95 + 0.08 * hsh(j, k)));
    A.skin([[36, 9.4], [37, 9.8], [40, 8.6], [43.5, 5.8], [46, 2.6], [47, 0.6]].map((q, k) => A.ring(q[1], q[0], n, Math.PI / n + k * 0.1)), (k, j) => mul(W.THATCH[1][k < 1 ? 0 : k < 3 ? 1 : 2], 0.93 + 0.13 * hsh(j, k)), W.THATCH[1][2]);
    for (const j of [0, 1, 11, 6, 4, 8]) for (const y of [4, 11.5]) if (j || y < 5) pane(A, A.side(n, j, y < 9 ? 8.5 : 7.8), 0, y, 1.5, y < 5 && !j ? 4.2 : 2.6, j ? 1 : 0, { frame: CREAM, col: j ? DARK : ROSE, m: 4 });
    // the face: a disc that stands out from the wall; the upper half says IN, the lower half OUT
    const f = (a, r, e) => [9.2 + (e || 0), cy + Math.sin(a) * r, -Math.cos(a) * r], m = 28;
    for (let k = 0; k < m; k++) { const a = (k / m) * TAU, b = ((k + 1) / m) * TAU, up = Math.sin((a + b) / 2) > 0; A.tri(f(a, rf), f(b, rf), f(0, 0, 0.3), up ? CREAM : mul(CLOTH[5], 1.05), [-9, cy, 0]); A.quad(f(a, rf, 0.8), f(b, rf, 0.8), f(b, rf + 1.5, 0.8), f(a, rf + 1.5, 0.8), k % 2 ? GOLD : mul(GOLD, 0.92), [-9, cy, 0]); A.quad(f(a, rf + 1.5, 0.8), f(b, rf + 1.5, 0.8), f(b, rf + 0.8, -2.6), f(a, rf + 0.8, -2.6), STONE[1], [0, cy, 0]); A.quad(f(a, rf, 0.8), f(b, rf, 0.8), f(b, rf, 0), f(a, rf, 0), mul(GOLD, 0.8), [9, cy, 0]); A.quad(f(a, rf + 0.8, -2.6), f(b, rf + 0.8, -2.6), f(b, 5, -2.6), f(a, 5, -2.6), STONE[0], [20, cy, 0]); }
    // marks, small ones and large ones; a sun-cheeked face up, a shut eye down; the words
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU, w = k % 4 ? 0.22 : 0.42; A.limb(f(a, rf - (k % 4 ? 1.6 : 2.8), 0.5), f(a, rf - 0.6, 0.5), w, w, DARK, 4); }
    const word = (L, y) => { for (const [a, b] of L) A.limb([10.0, cy + y + a[1], -a[0]], [10.0, cy + y + b[1], -b[0]], 0.4, 0.4, y > 0 ? ROSE : DARK, 4); };
    word([[[-1.6, 0], [-1.6, 3]], [[0.2, 0], [0.2, 3]], [[0.2, 3], [2.2, 0]], [[2.2, 0], [2.2, 3]]], 3.6);
    word([[[-4, 0], [-4, 3]], [[-4, 3], [-2, 3]], [[-2, 3], [-2, 0]], [[-2, 0], [-4, 0]], [[-1, 3], [-1, 0]], [[-1, 0], [1, 0]], [[1, 0], [1, 3]], [[2, 3], [4, 3]], [[3, 3], [3, 0]]], -7);
    K.anim.clock = [...A.T([10.6, cy, 0]), thc, rf - 1.8];
    put(p0[0], p0[1], 12);
    lmark(p0[0], p0[1], 13, 'the breath clock', 'clock');
    yield 0;
    // ---- the float that turns it: between two posts in the water, a rope over the wheel and up to the tower ----
    {
      let a = thc + 0.62; const p = pol(a, rA(a) + 9), T = at(K, p[0], 0, p[1], a);
      for (const s of [-1, 1]) { T.limb([0, -5, s * 5.6], [0, 19, s * 5.0], 0.85, 0.6, WOOD[1], 7); for (let k = 0; k < 6; k++) T.box(0.7, 1.5 + k * 2.4, s * 5.4, 0.3, 0.5, 1.6, k % 2 ? CREAM : ROSE); W.puff(T, 0, 0.3, s * 5.8, 2.4, 1.6, 2.4, STONE, k0(s), { low: 1 }); }
      T.limb([0, 18.4, -6.4], [0, 18.4, 6.4], 0.7, 0.7, WOOD[3], 6);
      for (let k = 0; k < 12; k++) { const b = (k / 12) * TAU, c = ((k + 1) / 12) * TAU, q = b => [Math.cos(b) * 2.4, 20.6 + Math.sin(b) * 2.4, 0]; T.limb(q(b), q(c), 0.35, 0.35, GOLD, 4); if (k % 3 === 0) T.limb([0, 20.6, 0], q(b), 0.16, 0.16, WOOD[0], 3); }
      const t = T.T([-2.4, 21, 0]), e = A.T([9, 24, 9]); for (let k = 0; k < 8; k++) { const q = u => [lerp(t[0], e[0], u), lerp(t[1], e[1], u) - 2.2 * Math.sin(u * Math.PI), lerp(t[2], e[2], u)]; limb(G, q(k / 8), q((k + 1) / 8), 0.14, 0.14, ROPE, 3); if (k && k % 2 === 0) { const v = q(k / 8); G.tri([v[0], v[1], v[2]], [v[0] + 1, v[1] - 0.1, v[2]], [v[0] + 0.5, v[1] - 1.6, v[2]], CLOTH[k % 7], null); } }
      K.anim.float = [...T.T([2.4, 0, 0]), 21];
      K.solid(p[0], p[1]);
      lmark(p[0], p[1], 6, 'the float', 'float');
    }
    function k0(s) { return s > 0 ? 3 : 8; }
    // ---- steps down to the water, all round, painted with how high it came; people sit there with their tea and wait for it ----
    for (const [w, y, c] of [[2.4, 2.6, STONE[2]], [4.8, 1.7, CLOTH[2]], [7.2, 0.8, STONE[1]], [9.4, 0.0, CLOTH[5]]]) for (let k = 0; k < 26; k++) { const a0 = thc + 0.95 + k * 0.17, a1 = a0 + 0.17; if (a1 > thc + TAU - 0.55) break; const q = (a, r, yy) => { const p = pol(a, rA(a) - 3 + r); return [p[0], yy, p[1]]; }, C0 = [0, y - 3, 0]; if (jetNear(...pol(a0, rA(a0) + 3), 8)) continue; G.quad(q(a0, w - 2.6, y), q(a1, w - 2.6, y), q(a1, w, y), q(a0, w, y), mul(STONE[2], 0.96 + 0.06 * (k % 2)), [0, y - 40, 0]); G.quad(q(a0, w, y), q(a1, w, y), q(a1, w + 0.1, y - 2.4), q(a0, w + 0.1, y - 2.4), mul(c, 0.94 + 0.06 * (k % 2)), C0); }
    yield 0;
    homes(11, 1.15, 1.45);
    trees(24, 0.95, 1.5);
    for (let k = 0; k < 12; k++) { const a = thc + 0.5 + (k / 11) * (TAU - 1), p = pol(a, rA(a) - 5); if (taken(p[0], p[1], 0.5)) continue; const y = topY(...p), h = 6 + 3 * hsh(k, 1); limb(G, [p[0], y - 1, p[1]], [p[0], y + h, p[1]], 0.16, 0.1, WOOD[1], 4); const c = CLOTH[(k * 3) % 7]; for (let q = 0; q < 4; q++) { const o = u => [p[0] - Math.sin(a) * u * 1.1 + 0.25 * Math.sin(u * 2), y + h - 0.3 - 0.35 * u, p[1] + Math.cos(a) * u * 1.1], A1 = o(q), B1 = o(q + 1); G.quad(A1, B1, [B1[0], B1[1] - 1.3 + 0.16 * q, B1[2]], [A1[0], A1[1] - 1.5 + 0.16 * q, A1[2]], q % 2 ? CREAM : c, null); } }
    tufts(26);
  } else if (kind === 'pudding') {
    yield 'sleep: the round island';
    // ---- perfectly round, as if it came out of a mould; a stripe of flowers round it; and one tree ----
    const D = 32, H = 21, n = 26, m = 8, A = at(greatSet(K, 'great pudding', 0, 0, 0, thc - Math.PI / 2) ? greatNul(K) : K, 0, 0, 0, thc), pt = (e, a) => [Math.cos(a) * D * Math.cos(e), 1 + H * Math.sin(e), Math.sin(a) * D * Math.cos(e)];
    A.skin([...Array(m + 1)].map((_, k) => [...Array(n)].map((_, j) => pt(((k / m) * Math.PI) / 2 * 0.985, (j / n) * TAU))), (k, j) => mul(k === 2 ? BLOOM[(j % 3 ? 0 : 2)][1] : MOSS[(j * 3 + k * 5) % 5 ? 1 : 2], 0.95 + 0.09 * hsh(j, k)), MOSS[2]);
    put(0, 0, D + 1);
    for (let k = 0; k < 44; k++) { const a = hsh(k, 1) * TAU, e = 0.12 + 1.1 * hsh(k, 2), p = A.T(pt(e, a)); W.puff(at(A.K, ...p, k), 0, 0.1, 0, 1.5, 0.8, 1.4, k % 4 ? MOSS : BLOOM[k % 3], k, { low: 1, n: 6 }); }
    yield 0;
    // the tree: a trunk like a leg, crowns like clouds; petals under it; a hammock; somebody who has been asleep since Thursday
    {
      const T = at(A.K, 0, H + 0.4, 0, 0.4), s = 1;
      W.tube(T.K.G, [[0, -3, 0], [0.8, 5, 0.4], [-0.6, 11, 0], [1.2, 17, 0.6]].map(p => T.T(p)), 9, t => 3.0 - 1.4 * t + 1.6 * Math.pow(1 - t, 6), WOOD, 8, { kn: 0.12, s: 4 });
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; T.limb([Math.cos(a) * 1.6, 1.6, Math.sin(a) * 1.6], [Math.cos(a) * 6, -1.6, Math.sin(a) * 6], 1.1, 0.3, WOOD[k % 3], 5); }
      const CR = [[1, 23, 0, 11, 6]]; for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.3; CR.push([Math.cos(a) * 11.5, 17.6 + 2.6 * hsh(k, 3), Math.sin(a) * 11.5, 7.2 + 1.5 * hsh(k, 5), 4.2]); T.limb([0.2, 10 + k * 0.6, 0], [Math.cos(a) * 9, 17, Math.sin(a) * 9], 0.95, 0.4, WOOD[k % 3], 5); }
      for (const [k, q] of CR.entries()) { W.puff(T, q[0], q[1], q[2], q[3], q[4], q[3] * 0.95, BLOOM[k % 4 === 3 ? 2 : 0], k, { n: 11, j: 0.11 }); if (k) W.puff(T, q[0] * 0.75, q[1] + 3.6, q[2] * 0.75, q[3] * 0.6, q[4] * 0.62, q[3] * 0.6, BLOOM[k % 2 ? 0 : 2], k + 9, { n: 8 }); }
      for (let k = 0; k < 26; k++) { const a = hsh(k, 8) * TAU, r = 4 + 13 * hsh(k, 9), y = 1 + H * Math.sqrt(1 - (r * r) / (D * D)), q = [Math.cos(a) * r, y + 0.14, Math.sin(a) * r], w = 1.2 + hsh(k, 4); for (let j = 0; j < 5; j++) { const e = i => { const x = q[0] + Math.cos((i / 5) * TAU) * w, z = q[2] + Math.sin((i / 5) * TAU) * w; return [x, 1 + H * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (D * D))) + 0.35, z]; }; A.tri(e(j), e(j + 1), [q[0], q[1] + 0.3, q[2]], BLOOM[0][2], [q[0], 0, q[2]]); } }
      const P = T.T([-1.2, 6.2, 0]), Q = T.T([-13, 4.4, 4]); at(K, 0, H + 0.4, 0, 0.4).limb([-13, -5, 4], [-13, 5, 4], 0.4, 0.3, WOOD[1], 5); const c = W.hammock(K, P, Q, 2.4, 1.7, 1, { n: 8 }); W.sleeper(K, c[0], c[1] + 0.1, c[2], 0.4, 1.9, 2, G); void s;
      lmark(0, 0, 14, 'the tree', 'tree');
    }
    yield 0;
    // ---- the boats that only meant to stay a night. The oldest is nearly a hedge ----
    for (let k = 0; k < 9; k++) { const a = thc + 0.5 + (k / 8) * (TAU - 1.0), p = pol(a, rA(a) - 2.5); if (jetNear(p[0], p[1], 8)) continue; W.sloop(K, p[0], Math.min(topY(...p), 2.2) - 0.4, p[1], a + 0.5 + 0.9 * hsh(k, 3), 1.15 + 0.35 * hsh(k, 4), (k % 2 ? 1 : -1) * (0.22 + 0.2 * hsh(k, 5)), k); put(p[0], p[1], 6); if (k === 4) lmark(p[0], p[1], 7, 'the boats that stayed', 'stayed'); if (k % 3 === 2) yield 0; }
    for (const [d, k] of [[0.42, 3], [-0.5, 6]]) { const p = pol(thc + d, rA(thc + d) + 14); if (jetNear(p[0], p[1], 10)) continue; W.sloop(K, p[0], -0.9, p[1], thc + d + 1.9, 1.3, 0.08, k); K.solid(p[0], p[1]); }
    yield* shore(18, 2.6);
    trees(8, 0.9, 1.3);
  } else if (kind === 'pillows') {
    yield 'sleep: the pillows';
    // ---- three heaps. In the top one of the biggest there is a dent, the size of a head, and it is not cold ----
    const heap = (al, ac, s, L, id) => {
      const p = pl(al, ac), y = topY(p[0], p[1]);
      L.forEach((q, k) => { const B2 = at(K, p[0], y, p[1], thc + q[5]); W.pillow(B2, q[0] * s, q[1] * s, q[2] * s, q[3] * s, q[4] * s, q[3] * s * 0.66, WHITE, k + id, { n: 8, tx: q[6] || 0, tz: q[7] || 0, dent: q[8], stripe: q[9] ? C('#c3cbdc') : null }); });
      // (moss in the folds)
      for (let k = 0; k < 7; k++) { const a = k * 0.9 + id, B2 = at(K, p[0], y, p[1], a); W.puff(B2, 9.6 * s, 0.3, 0, 2.0 * s, 1.0 * s, 2.6 * s, MOSS, k + id, { low: 1 }); }
      put(p[0], p[1], 11.5 * s);
      return p;
    };
    const p0 = heap(-6, 0, 1.35, [[0, 3.6, 0, 26, 11, 1.4, 0.03], [1.5, 10.8, -0.5, 23, 10, 1.75, 0.08, 0, 0, 1], [-1.2, 17.6, 0.6, 21, 9.5, 1.45, -0.1], [0.5, 24.2, 0, 19, 9, 1.62, 0.04, 0.06, [0.5, 0, 5.4, 4.4]]], 1);
    lmark(p0[0], p0[1], 17, 'the pillow with the dent', 'dent');
    yield 0;
    heap(4, 24, 0.95, [[0, 3, 0, 22, 9, 0.6], [0.6, 8.8, 0, 18, 8, 1.1, 0.1, 0, 0, 1], [0, 14.2, 0, 15, 7, 0.3, -0.12]], 21);
    heap(0, -25, 0.95, [[0, 3, 0, 23, 9, 2.2], [-1, 9, 0.5, 18, 8, 1.7, -0.14, 0.05]], 31);
    heap(-27, 14, 0.8, [[0, 3, 0, 22, 9, 1.2], [0, 9, 0, 19, 8, 2.0, 0.1]], 41);
    // one leans against the big heap, on its corner
    { const p = pl(12, 8), B2 = at(K, p[0], topY(...p) + 6.5, p[1], thc + 0.9, 0, 0); W.pillow(B2, 0, 0, 0, 15, 6.5, 11, WHITE, 6, { n: 7, tx: -0.62 }); put(p[0], p[1], 7); }
    yield 0;
    // ---- feathers: one stands in the ground like a tree ----
    const feather = (x, y, z, ry, l, lean, i) => { if (great('great feather') && seaSet(K, 'great feather', [], x, y, z, ry, (l * lean) / 3.4, l / 10, l / 10)) return; const T = at(K, x, y, z, ry), q = t => [lean * l * t * t, l * t * (1 - 0.18 * t), 0], w = t => l * 0.17 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * Math.max(0, (t - 0.18) / 0.82))), 0.6), n = 11; for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, A1 = q(a), B1 = q(b); T.limb(A1, B1, 0.3 * (1 - a) + 0.07, 0.3 * (1 - b) + 0.07, mul(CREAM, 0.94), 5); if (a < 0.17) continue; for (const s of [-1, 1]) { const gp = hsh(k, i + s) < 0.13 ? 0.55 : 1; T.quad(A1, B1, [B1[0] + 0.5, B1[1] + l * 0.05, s * w(b) * gp], [A1[0] + 0.5, A1[1] + l * 0.05, s * w(a) * gp], k % 2 ? WHITE[2] : WHITE[1], null); } } };
    { const p = pl(16, -11); feather(p[0], topY(...p) - 0.5, p[1], thc + 0.5, 21, 0.34, 1); put(p[0], p[1], 2.5); lmark(p[0], p[1], 3, 'the feather', 'feather'); const q = pl(-20, -8); feather(q[0], topY(...q) - 0.5, q[1], thc + 0.2, 16, 0.5, 2); put(q[0], q[1], 2); const e = at(K, p0[0], topY(...p0), p0[1], thc).T([-9, 31, 7]); feather(e[0], e[1], e[2], thc + 1, 9, 0.7, 3); }
    for (let k = 0; k < 10; k++) { const a = rg() * TAU, p = pol(a, rA(a) - 3 - 5 * rg()); if (taken(p[0], p[1], 0)) continue; const T = at(K, p[0], topY(...p) + 0.25, p[1], rg() * TAU); for (const s of [-1, 1]) { T.quad([-2, 0, 0], [0, 0.3, 0], [0.2, 0.2, s * 0.9], [-1.6, 0.1, s * 0.6], WHITE[2], [0, -9, 0]); T.tri([0, 0.3, 0], [2.2, 0.5, 0], [0.2, 0.2, s * 0.9], WHITE[1], [0, -9, 0]); } }
    yield* shore(20, 3.4);
    trees(16, 0.9, 1.4);
    tufts(18);
  } else if (kind === 'light') {
    yield 'sleep: the lighthouse';
    // ---- a white tower, wide at the foot and again under the lamp: as if it stood on its own reflection ----
    const p0 = pl(-3, 0), y0 = topY(p0[0], p0[1]), A = at(greatSet(K, 'great still', p0[0], y0, p0[1], thc - Math.PI / 2) ? greatNul(K) : W.lit(K), p0[0], y0, p0[1], thc), n = 12, cl = [CREAM, W.WALL[2], WHITE[2]];
    A.skin([[-3, 9.6], [1.6, 9.4], [2.4, 7.8], [6, 6.3], [12, 4.9], [20, 4.1], [28, 4.0], [34, 4.7], [38, 6.3], [40, 7.4]].map(q => A.ring(q[1], q[0], n, Math.PI / n)), (k, j) => mul(k < 1 ? STONE[0] : k === 1 ? STONE[2] : k === 4 || k === 6 ? CLOTH[0] : cl[(j + k) % 3], 0.95 + 0.08 * hsh(j, k)));
    A.skin([A.ring(8.3, 40, n, Math.PI / n), A.ring(8.3, 41, n, Math.PI / n)], ROSE, STONE[2]);
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 1) / n) * TAU; A.limb([Math.cos(a) * 7.8, 41, Math.sin(a) * 7.8], [Math.cos(a) * 7.8, 43.2, Math.sin(a) * 7.8], 0.14, 0.14, WOOD[0], 4); A.limb([Math.cos(a) * 7.8, 43.2, Math.sin(a) * 7.8], [Math.cos(b) * 7.8, 43.2, Math.sin(b) * 7.8], 0.16, 0.16, WOOD[0], 4); }
    // the lamp room, and a roof like a night-cap with a gold button
    A.skin([A.ring(3.7, 41, 8), A.ring(3.7, 42.4, 8)], STONE[1], STONE[1]);
    A.skin([A.ring(2.4, 42.4, 8), A.ring(2.7, 45, 8), A.ring(2.2, 47.4, 8)], (k, j) => (j % 2 ? MOON : LAMP), null, K.LG);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; A.limb([Math.cos(a) * 3.6, 42.4, Math.sin(a) * 3.6], [Math.cos(a) * 3.6, 47.8, Math.sin(a) * 3.6], 0.2, 0.2, WOOD[2], 4); }
    A.skin([[47.6, 5.0], [48.4, 5.2], [50.6, 4.2], [53, 2.6], [55, 1.2]].map((q, k) => A.ring(q[1], q[0], 9, k * 0.12, k > 2 ? (k - 2) * 0.7 : 0, 0)), (k, j) => mul(W.THATCH[1][k < 1 ? 0 : k < 3 ? 1 : 2], 0.94 + 0.1 * hsh(j, k)));
    A.limb([1.4, 54.8, 0], [3.8, 54.6, 0], 1.2, 0.5, W.THATCH[1][1], 6); A.limb([3.8, 54.6, 0], [4.6, 52, 0], 0.5, 0.2, W.THATCH[1][1], 5); W.puff(A, 4.7, 51.5, 0, 0.9, 0.9, 0.9, [GOLD, GOLD, mul(GOLD, 1.15)], 1, { n: 6 });
    { const q = A.T([0, 45, 0]); K.big(q[0], q[1], q[2], 5.5); }
    for (const [j, y] of [[0, 9], [1, 15], [0, 22], [11, 29], [6, 12], [7, 20], [5, 28]]) pane(A, A.side(n, j, y < 10 ? 5.7 : y < 16 ? 4.7 : 4.15), 0, y, 1.2, 2.2, 1, { frame: ROSE, m: 4 });
    pane(A, A.side(n, 0, 7.3), 0, 2.3, 2.0, 3.6, 0, { frame: STONE[2], col: CLOTH[5], m: 5 });
    put(p0[0], p0[1], 11);
    lmark(p0[0], p0[1], 12, 'the lighthouse', 'light');
    yield 0;
    // ---- his other lamp: a crane over the water, a rope, and at the end of it a lantern that he lets down every evening. A chair, to wait in ----
    {
      const a = thc - 0.6, p = pol(a, rA(a) - 3), T = at(K, p[0], topY(...p), p[1], a);
      T.limb([0, -2, 0], [0, 9, 0], 0.7, 0.5, WOOD[0], 6); T.limb([-3, 6.4, 0], [15, 12.5, 0], 0.5, 0.3, WOOD[1], 6); T.limb([0, 2.5, 0], [6, 9.4, 0], 0.32, 0.28, WOOD[3], 5);
      const e = T.T([15, 12.3, 0]); limb(G, e, [e[0], 3.4, e[2]], 0.1, 0.1, ROPE, 3); W.lantern(K, e[0], 2.0, e[2], 3.4, 'amber', 1);
      K.anim.answer = [e[0] + Math.cos(a) * 9, e[2] + Math.sin(a) * 9];
      T.box(-0.6, 0, 3.6, 1.7, 1.0, 1.7, WOOD[3]); T.box(-1.3, 1.0, 3.6, 0.3, 2.0, 1.7, WOOD[3]); W.sleeper(K, ...T.T([-0.8, 1.0, 3.6]), a, 0.9, 3);
      put(p[0], p[1], 5); lmark(p[0], p[1], 6, 'the lamp he lets down', 'downlamp');
    }
    homes(4, 1.2, 1.5);
    trees(20, 0.95, 1.5);
    yield* shore(24, 3.2);
    { const q = pol(thc + 0.7, rA(thc + 0.7) - 7), e = pol(thc + 1.15, rA(thc + 1.15) - 7), y = topY(...q); for (const v of [q, e]) limb(G, [v[0], topY(...v) - 1, v[1]], [v[0], topY(...v) + 5.4, v[1]], 0.18, 0.15, WOOD[0], 4); W.sheets(K, [q[0], y + 5.2, q[1]], [e[0], topY(...e) + 5.2, e[1]], 0.8, 2.6, 4); }
    tufts(26);
  } else if (kind === 'hammocks') {
    yield 'sleep: the hammocks';
    // ---- a ring of masts that lean outward, one tall one in the middle, and cloth between them ----
    const p0 = pl(-R * 0.1, 0), y0 = topY(p0[0], p0[1]), top = 37, N = 9, rm = Math.min(29, R * 0.62), LK = Object.assign({}, W.lit(K));
    const M = [...Array(N)].map((_, k) => { const a = thc + ((k + 0.5) / N) * TAU, b = [p0[0] + Math.cos(a) * rm, 0, p0[1] + Math.sin(a) * rm], h = 21 + 5 * hsh(k, 2); b[1] = topY(b[0], b[2]) || 2; const t = [b[0] + Math.cos(a) * 5.5, b[1] + h, b[2] + Math.sin(a) * 5.5]; if (!(great('sleep mast') && seaSet(K, 'sleep mast', [], b[0], b[1], b[2], a - Math.PI / 2, 1, h / 23.5, 1))) W.tube(G, [[b[0], b[1] - 2, b[2]], [b[0] - Math.cos(a) * 1.2, b[1] + h * 0.45, b[2] - Math.sin(a) * 1.2], t], 7, u => 1.15 - 0.65 * u, WOOD, 7, { kn: 0.05, s: k }); if (!great('sleep mast')) W.puff(at(K, ...t, 0), 0, 0.5, 0, 0.9, 0.9, 0.9, [GOLD, GOLD, mul(GOLD, 1.12)], k, { n: 6 }); put(b[0], b[2], 2.5); const m = [0, 1, 2].map(j => lerp(b[j], t[j], 0.8)); return { a, b, t, m }; });
    const MID = greatSet(LK, 'sleep midmast', p0[0], y0, p0[1], thc - Math.PI / 2);
    if (!MID) limb(G, [p0[0], y0 - 2, p0[1]], [p0[0], y0 + top, p0[1]], 1.8, 0.8, WOOD[0], 9);
    { const A = at(MID ? greatNul(K) : K, p0[0], y0, p0[1], thc); for (let k = 0; k < 7; k++) A.skin([A.ring(1.95 - k * 0.12, 3 + k * 4.2, 9), A.ring(1.93 - k * 0.12, 4.4 + k * 4.2, 9)], k % 2 ? CREAM : ROSE); if (!MID) W.moon(A, 0, top + 4.4, 0, 3.6, -0.35, K.LG); { const q = A.T([0, top + 4.4, 0]); K.big(q[0], q[1], q[2], 4); } put(p0[0], p0[1], 3); lmark(p0[0], p0[1], 5, 'the middle mast', 'mast'); }
    yield 0;
    // from the middle outward: the big ones. In each somebody's house, or their boat, or only they
    for (let k = 0; k < N; k++) {
      const q = M[k], P = [p0[0] + Math.cos(q.a) * 1.2, y0 + 19 + 9 * hsh(k, 6), p0[1] + Math.sin(q.a) * 1.2], c = W.hammock(K, P, q.m, 7.5, 5.2, k, { c: k * 2 });
      if (k % 3 === 2) W.sloop(K, c[0], c[1] - 0.2, c[2], q.a, 0.95, 0.05, k, true);
      else if (k % 3 === 0) W.house(LK, c[0], c[1] - 0.1, c[2], q.a - Math.PI / 2 + (Math.cos(q.a - thc) > 0 ? 0 : Math.PI), 1.18, k, { air: 1 });
      else { W.sleeper(K, c[0], c[1] + 0.2, c[2], q.a, 3.0, k, G); }
      if (k % 3 === 2) yield 0;
    }
    // and round the outside, lower, from mast to mast
    for (let k = 0; k < N; k++) {
      const a = M[k], b = M[(k + 1) % N], h = 0.42 + 0.16 * hsh(k, 7), P = [0, 1, 2].map(j => lerp(a.b[j], a.t[j], h)), Q = [0, 1, 2].map(j => lerp(b.b[j], b.t[j], h)), am = a.a + Math.PI / N;
      if (Math.abs(wrapA(am - thc)) < 0.3) continue;
      const c = W.hammock(K, P, Q, 3.6, 2.6, k + 4, { n: 10, c: k * 2 + 3 });
      if (k % 2) W.sleeper(K, c[0], c[1] + 0.15, c[2], am + Math.PI / 2, 2.0, k + 3);
      if (k === 3) lmark(c[0], c[2], 5, 'the hammocks', 'hammocks');
    }
    // lamps between the tops
    for (let k = 0; k < N; k++) { const a = M[k].t, b = M[(k + 1) % N].t; let p = a; for (let q = 1; q <= 5; q++) { const t = q / 5, e = [0, 1, 2].map(j => lerp(a[j], b[j], t) - (j === 1 ? Math.sin(t * Math.PI) * 2.6 : 0)); limb(G, p, e, 0.08, 0.08, ROPE, 3); if (q < 5 && q % 2) W.lantern(K, e[0], e[1] - 1.1, e[2], 1.5, 'amber'); p = e; } }
    yield 0;
    homes(9, 1.1, 1.35);
    trees(28, 0.9, 1.4);
    yield* shore(22, 3.0);
    // small ones at the water, for whoever is waiting
    for (const d of [0.55, -0.55, 0.95, -0.95]) { const a = thc + d, p = pol(a, rA(a) + 5), q = pol(a + 0.2, rA(a + 0.2) + 5); if (jetNear(p[0], p[1], 7) || jetNear(q[0], q[1], 7)) continue; for (const v of [p, q]) limb(G, [v[0], -4, v[1]], [v[0], 6, v[1]], 0.4, 0.26, WOOD[1], 5); const c = W.hammock(K, [p[0], 5.4, p[1]], [q[0], 5.4, q[1]], 2.4, 1.5, Math.round(d * 9) + 12, { n: 8 }); W.sleeper(K, c[0], c[1] + 0.1, c[2], a + 1.6, 1.35, Math.round(d * 9) + 12); }
    tufts(24);
  } else if (kind === 'lens') {
    yield 'sleep: the glass';
    // ---- a glass with a handle, as big as a sail, on a stand by the water. In it: a fish. It is a small fish. A: +x to the landing ----
    const a0 = thc + 0.5, pp = pol(a0, rA(a0) - 9), y0 = topY(...pp), A = at(greatSet(K, 'great lens', pp[0], y0, pp[1], thc + 0.12 - Math.PI / 2) ? greatNul(K) : K, pp[0], y0, pp[1], thc + 0.12), r = 11.5, cy = 21, tl = 0.2, n = 28,
      f = (a, q, e) => { const u = Math.sin(a) * q; return [-2 - u * tl + (e || 0), cy + u, -Math.cos(a) * q]; };
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU, b = ((k + 1) / n) * TAU, S = (t, e) => { const q = r + Math.cos(t) * 1.15; return f(e, q, Math.sin(t) * 1.15); };
      for (let j = 0; j < 6; j++) A.quad(S((j / 6) * TAU, a), S((j / 6) * TAU, b), S(((j + 1) / 6) * TAU, b), S(((j + 1) / 6) * TAU, a), mul(j < 2 ? mul(GOLD, 1.12) : GOLD, k % 2 ? 1 : 0.94), f((a + b) / 2, r));
      for (const [q0, q1, c] of [[0.0, 0.55, '#bfe3e0'], [0.55, 0.86, '#9ed0d2'], [0.86, 1, '#e4f4ee']]) A.quad(f(a, r * q0 + 0.01), f(b, r * q0 + 0.01), f(b, r * q1), f(a, r * q1), C(c), null);
    }
    // the fish, both sides
    for (const s of [-1, 1]) {
      const o = 0.35 * s, F = (z, y, e) => { const p = f(Math.PI / 2, y, 0); return [p[0] + o + (e || 0) * s, p[1], -z]; }, col = C('#e8875a'), c2 = C('#f4b183'), m = 12, body = [...Array(m)].map((_, k) => { const a = (k / m) * TAU; return [-0.8 + Math.cos(a) * 6.6, Math.sin(a) * 4.3 * (1 - 0.15 * Math.cos(a)) - 0.4]; });
      for (let k = 0; k < m; k++) { const p = body[k], q = body[(k + 1) % m]; A.tri(F(p[0], p[1]), F(q[0], q[1]), F(-0.8, -0.4, 0.8), k > 5 ? c2 : col, null); }
      A.tri(F(5.2, -0.4), F(9.6, 3.6), F(8.4, -0.4), col, null); A.tri(F(5.2, -0.4), F(8.4, -0.4), F(9.6, -4.4), col, null);
      A.tri(F(-1.5, 3.4), F(2.8, 3.2), F(1.6, 6.4), mul(col, 0.88), null); A.tri(F(-0.6, -0.6, 0.85), F(2.4, 0.6, 0.8), F(2.6, -2.2, 0.8), mul(col, 0.85), null);
      for (const [rr, c, e] of [[1.45, CREAM, 0.75], [0.8, DARK, 0.9]]) for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, b = ((k + 1) / 8) * TAU, z0 = -4.6 - (rr < 1 ? 0.25 : 0); A.tri(F(z0 + Math.cos(a) * rr, 0.9 + Math.sin(a) * rr, e), F(z0 + Math.cos(b) * rr, 0.9 + Math.sin(b) * rr, e), F(z0, 0.9, e + 0.1), c, null); }
      for (let k = 0; k < 3; k++) A.limb(F(-1.2 + k * 1.7, 1.8, 0.72), F(-0.6 + k * 1.7, -1.6, 0.72), 0.22, 0.22, CREAM, 3);
    }
    // the handle goes down into the ground; two forks hold the ring; a wheel to tilt it by
    A.limb(f(-Math.PI / 2, r + 0.6), [1.2, -3, 0], 1.25, 1.7, WOOD[1], 8); for (const y of [3, 6]) A.skin([A.ring(1.95, y, 8, 0, 0.6, 0), A.ring(1.9, y + 0.9, 8, 0, 0.6, 0)], GOLD, GOLD);
    for (const s of [-1, 1]) { A.limb([-7, -2, s * 9], f(s > 0 ? Math.PI : 0, r + 1.2), 0.85, 0.55, WOOD[0], 6); A.limb([6, -2, s * 9.5], f(s > 0 ? Math.PI : 0, r + 1.2), 0.85, 0.55, WOOD[2], 6); }
    { const q = A.T([-2, cy, 0]); lmark(q[0], q[2], 12, 'the looking glass', 'glass'); }
    for (const [x, z] of [[0, 0], [-6, 9], [-6, -9], [5, 9], [5, -9]]) { const q = A.T([x, 0, z]); put(q[0], q[2], 4.4); }
    yield 0;
    // ---- the chairs: in the shallows, high, with a ladder and a parasol. They look down. They are very good at it ----
    let nC = 0;
    for (let k = 0; k < 13; k++) {
      const a = thc + 0.42 + (k / 12) * (TAU - 0.84), p = pol(a, rA(a) + 6.5 + 4 * hsh(k, 1)), h = 8.5 + 3.5 * hsh(k, 2);
      if (jetNear(p[0], p[1], 8)) continue;
      const T = at(K, p[0], 0, p[1], a + (hsh(k, 3) - 0.5) * 0.9), c = CLOTH[(k * 2) % 7];
      for (const x of [-1, 1]) for (const z of [-1, 1]) T.limb([x * 1.9, -4, z * 1.9], [x * 0.95, h, z * 0.95], 0.26, 0.2, WOOD[(k + x + 2) % 4], 5);
      for (let q = 0; q < 6; q++) { const y = 0.6 + (q * (h - 1)) / 6, w = lerp(1.75, 1.0, y / h); T.limb([-w, y, -w], [-w, y, w], 0.12, 0.12, WOOD[3], 4); }
      T.box(0, h, 0, 2.3, 0.3, 2.3, WOOD[3]); T.box(-1.05, h + 0.3, 0, 0.25, 2.5, 2.2, WOOD[1]);
      const m = 8, cy2 = h + 6.4; T.limb([-0.9, h, 0], [-0.6, cy2 + 0.4, 0], 0.13, 0.1, WOOD[0], 4); T.skin([T.ring(3.3, cy2 - 1.5, m, 0, -0.5, 0), T.ring(2.0, cy2 - 0.4, m, 0, -0.5, 0), T.ring(0.15, cy2, m, 0, -0.5, 0)], (_, j) => (j % 2 ? CREAM : c));
      // who sits there: bent forward, a hat, a string with nothing on it
      T.skin([T.ring(0.62, h + 0.3, 6, 0, 0.1, 0), T.ring(0.58, h + 1.3, 6, 0, 0.35, 0), T.ring(0.25, h + 2.0, 6, 0, 0.75, 0)], CLOTH[(k * 3 + 1) % 7], CLOTH[(k * 3 + 1) % 7], K.D); W.puff(T, 1.05, h + 2.25, 0, 0.44, 0.44, 0.42, SKIN, k, { n: 6, j: 0.03, g: K.D }); T.skin([T.ring(0.95, h + 2.45, 7, 0, 0.98, 0), T.ring(0.45, h + 2.6, 7, 0, 0.9, 0), T.ring(0.35, h + 2.95, 7, 0, 0.86, 0)], C('#e0c68c'), C('#e0c68c'), K.D);
      for (const z of [-0.25, 0.25]) T.limb([0.5, h + 0.5, z], [1.3, h - 0.9, z], 0.18, 0.14, WOOD[2], 4, K.D);
      K.solid(p[0], p[1]);
      if (nC++ === 2) lmark(p[0], p[1], 5, 'the high chairs', 'chairs');
      if (k % 4 === 3) yield 0;
    }
    homes(10, 1.15, 1.45);
    trees(22, 0.9, 1.4);
    yield* shore(20, 2.8);
    // a catch, drying: nothing, on a rack; they only look
    { const a = thc - 0.75, p = pol(a, rA(a) - 7); if (!taken(p[0], p[1], 2)) { const T = at(K, p[0], topY(...p), p[1], a); for (const z of [-3, 3]) T.limb([0, -1, z], [0, 3.6, z], 0.18, 0.15, WOOD[1], 4); T.limb([0, 3.4, -3.3], [0, 3.4, 3.3], 0.12, 0.12, WOOD[3], 4); for (let k = 0; k < 6; k++) { T.limb([0, 3.4, -2.5 + k], [0, 2.5, -2.5 + k], 0.05, 0.05, ROPE, 3); T.box(0, 1.2, -2.5 + k, 0.12, 1.3, 0.85, CREAM); T.box(0.1, 1.6, -2.5 + k, 0.06, 0.35, 0.5, k % 2 ? CLOTH[5] : C('#e8875a')); } put(p[0], p[1], 3.5); lmark(p[0], p[1], 4, 'portraits of fish', 'portraits'); } }
    tufts(24);
  }
}
