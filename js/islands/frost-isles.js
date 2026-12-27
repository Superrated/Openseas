// =====================================================================
//  THE FROZEN REACH, island by island: ice in slabs, black stone, dark timber, and lamps. Each looks like what the chart says about it.
//    Frostgard      a town inside the ribs of a frozen whale; its skull and its tail are still in the ice. Behind it a tower of ice blocks with a
//                   fire in the top. In the square, behind a small fence, a tree: made of planks and paint, by people who have never seen one
//    Grimholm       a walled town of black stone. The walls are shaped like the bows of ships: they are there against the ice, and it leans on them
//    Ravnsey        a rock that is a raven, posts with arms that point the way, and ravens on everything that holds still
//    Jotun's Brow   a forehead of ice, eyes shut, fingers in the water. He breathes. A rack where sailors leave their lamps: no fires here
//    Isvik          a bay that has frozen shut round a ship. They live in her now
//    Rimehold       one enormous stove, a station built round it, and the only green grass in the Reach
//    Whitewater     a quarry of ice: steps, a crane, a slide down to the quay; something odd in one of the blocks
//    Last Kettle    a kettle as big as a house over a fire, and all the socks of the Reach on lines to dry
//  islands/lab-islands.js asks for all this while it builds an island: frostIsle(kind, K), K being its own tools and measures.
//  The parts are at(), pane() and friends from sunk-isles.js, tube() and lantern() from witch-isles.js, fire() from ember-isles.js.
//  K.anim.fire: flames (moved by life/ember-life.js, for both seas); K.anim.fount: where the giant breathes out (life/frost-life.js).
//  What stands out at sea is made here as well (FROSTY.sea, used by world/sea-ambience.js).
//  Changed something? The islands from afar must be baked again (tools/far-bake).
// =====================================================================
const FROST_KIND = { Frostgard: 'whale', Grimholm: 'walls', Ravnsey: 'raven', "Jotun's Brow": 'brow', Isvik: 'bay', Rimehold: 'stove', Whitewater: 'quarry', 'Last Kettle': 'kettle' };
const RIME_PAL = {
  grass: ['#e9eef0', '#cfdde6', '#f4f3ee'],
  leaf: ['#5f7a6c', '#4f6a60', '#7d9484'],
  rock: ['#5a6270', '#454d5b', '#363c49'],
  sand: '#dfe4e4',
  path: '#c3c2bd',
  wall: '#e8dfcc',
  roof: '#8f3527',
  accent: '#b23c2b',
  wood: '#6d5443'
};
const ICE_PAL = Object.assign({}, RIME_PAL, { rock: ['#b9d9e4', '#8fbdd0', '#5f95b0'] });
// the ground each of them stands on (put over the ordinary settings in settingsFor)
const FROST_SET = {
  whale: { aim: 0.12, arch: 'Hook harbour', outline: 'Bay', size: 66, height: 7, cove: 0 },
  walls: { size: 50, height: 6 },
  raven: { size: 44, height: 7, outline: 'Angular', life: 'Inhabited' },
  brow: { size: 64, height: 5, life: 'Wild', palette: 'RimeIce', cliff: 'Cut stone' },
  bay: { size: 48, height: 5, life: 'Inhabited', palette: 'RimeIce', cliff: 'Cut stone' },
  stove: { size: 42, height: 5 },
  quarry: { size: 44, height: 5, palette: 'RimeIce', cliff: 'Cut stone' },
  kettle: { size: 42, height: 5 }
};
const FROSTY = (() => {
  const { C, mul, hsh, at, pane } = SUNKY,
    { tube, lantern } = WITCHY,
    rnd8 = EMBERY.rnd8,
    ICE = ['#cfe6ee', '#b4d6e3', '#deeef2', '#98c4d6'].map(C),
    DEEP = ['#5f9ebb', '#4a87a8', '#76b2ca'].map(C),
    SNOW = ['#f3f1ea', '#e9eef0', '#f8f5ec', '#dde7ec'].map(C),
    BLACK = ['#454c58', '#383f4b', '#525a66', '#2f3540'].map(C),
    WOOD = ['#5e4838', '#4b392d', '#725845', '#3b2d26'].map(C),
    PLANK = ['#8a6b50', '#7a5d46', '#9a7a5c'].map(C),
    BONE = ['#ece2ca', '#dfd3b8', '#f3ecd8', '#cfc2a6'].map(C),
    HIDE = ['#4a5c70', '#3e4f63', '#586b80'].map(C),
    FUR = ['#8a6a4e', '#a88863', '#6b503d', '#c2a883'].map(C),
    IRON = ['#3d414b', '#31353f', '#4c515d'].map(C),
    COPPER = ['#b8693c', '#cb7c48', '#a45a33', '#dd9560'].map(C),
    DOOR = ['#b23c2b', '#2f6a78', '#d09a3a', '#8f3527'].map(C),
    WOOL = ['#b23c2b', '#e3b24a', '#2f6a78', '#efe6d2', '#7a8f5a', '#d5805a', '#54688c'].map(C),
    ROPE = C('#a8946a'),
    RED = C('#b23c2b'),
    LAMP = C('#ffd890');
  const lit = K => Object.assign({}, K, { WG: K.LG || K.WG }); // (a lamp in the window all day: the days are short here)
  // a block of ice, planed at the corners: blue below, pale above, snow on it
  const slab = (A, x, y, z, w, h, d, i, o) => {
    o = o || {};
    const q = Math.min(w, d) * 0.12,
      sh = r => r.map(p => [p[0] + x, p[1], p[2] + z]),
      c = o.cols || ICE;
    A.skin([sh(rnd8(w, d, y, q)), sh(rnd8(w * 0.99, d * 0.99, y + h * 0.5, q)), sh(rnd8(w * 0.95, d * 0.95, y + h, q))], (k, j) => mul(o.deep && !k ? DEEP[(i + j) % 3] : c[(i + (j >> 1) + k) % c.length], 0.95 + 0.08 * hsh(j, i)), o.bare ? ICE[2] : SNOW[i % 3]);
  };
  // an ice peak: steep facets, its top broken off on a slant
  const peak = (K, x, y, z, r, h, i, o) => {
    o = o || {};
    const A = at(K, x, y, z, i * 1.7, (hsh(i, 1) - 0.5) * 0.24, (hsh(i, 2) - 0.5) * 0.24),
      n = o.n || 6,
      j = k => 0.78 + 0.44 * hsh(k, i),
      cut = 0.35 + 0.5 * hsh(i, 7);
    A.skin([[1.12, -3], [1.0, 0.08 * h], [0.74, 0.5 * h], [0.4, 0.86 * h], [0.17, h]].map((q, k) => A.ring(r * q[0], q[1], n).map((p, m) => [p[0] * j(m), p[1] + (k > 2 ? p[0] * cut : 0), p[2] * j(m)])), (k, m) => (k === 0 ? DEEP[(m + i) % 3] : k === 3 ? SNOW[(m + i) % 4] : mul(ICE[(m * 3 + i) % 4], 0.94 + 0.09 * hsh(m, k + i) + 0.05 * k)), SNOW[0]);
  };
  // plates pushed up on end, leaning on whatever is behind them (towards -x)
  const heap = (K, x, y, z, ry, s, i) => {
    for (let k = 0; k < 3; k++) {
      const A = at(K, x, y, z, ry + (hsh(k, i) - 0.5) * 1.1),
        l = (4.2 + 3 * hsh(k, i + 3)) * s, w = (2.2 + 1.8 * hsh(k, i + 5)) * s, t = 0.65 * s, a = 0.55 + 0.6 * hsh(k, i + 9), u = (k - 1) * 2.2 * s, c = Math.cos(a), sn = Math.sin(a),
        P = (al, th) => [2.5 * s - al * c + th * sn, -1.6 + al * sn + th * c],
        q = e => [[0, 0], [l, 0], [l * 0.92, t], [0, t]].map(p => { const v = P(p[0], p[1]); return [v[0], v[1], u + e * w * (p[0] ? 0.42 : 0.5)]; });
      A.skin([q(-1), q(1)], (m, j) => (j === 2 ? SNOW[k] : j === 1 ? ICE[2] : DEEP[(k + i) % 3]));
      for (const e of [-1, 1]) { const v = q(e); A.quad(v[0], v[1], v[2], v[3], ICE[(k + i) % 4], [0, 0, 0]); }
    }
  };
  // ---- a long house: dark timber, a steep roof that nearly touches the ground, crossed boards at the ends, snow like a pillow on it. The door looks to +z ----
  const house = (K0, x, y, z, ry, s, i, o) => {
    o = o || {};
    const K = lit(K0), A = at(K, x, y, z, ry),
      w = 2.5 * s, L = (o.L || 3.6 + 1.2 * hsh(i, 3)) * s, h = 1.35 * s, H = (o.H || 5.6 + 0.8 * hsh(i, 5)) * s, e = 0.62 * s;
    A.box(0, -2.4, 0, w * 2 + 0.5 * s, 2.7, L * 2 + 0.4 * s, BLACK[i % 4]);
    for (const q of [-1, 1]) A.quad([q * w, 0.2, -L], [q * w, 0.2, L], [q * w, h, L], [q * w, h, -L], WOOD[(i + q + 4) % 3], [0, 1, 0]);
    for (const q of [-1, 1]) { const zz = q * L; A.quad([-w, 0.2, zz], [w, 0.2, zz], [w, h, zz], [-w, h, zz], PLANK[i % 3], [0, 1, 0]); A.tri([-w, h, zz], [w, h, zz], [0, H - 0.3 * s, zz], PLANK[(i + 1) % 3], [0, 1, 0]); }
    // the roof: boards, and the snow with a thick edge; it has slid off a little on one side
    const R = (t, up, q) => [q * lerp(w + e, 0, t), lerp(h - 0.75 * s, H, t) - 0.35 * s * Math.sin(Math.PI * t) + up, 0];
    for (const q of [-1, 1]) {
      const sl = hsh(i, q + 9) < 0.35 ? 0.3 : 0.06, z0 = L + 0.55 * s, ts = [0, 0.5, 1], ss = [sl, 0.55, 1];
      for (let k = 0; k < 2; k++) { const a = R(ts[k], 0, q), b = R(ts[k + 1], 0, q); A.quad([a[0], a[1], -z0], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], -z0], WOOD[(k + i) % 3], [0, h, 0]); }
      const th = 0.42 * s, zs = z0 - 0.12 * s;
      for (let k = 0; k < 2; k++) {
        const a = R(ss[k], th * (k ? 1.05 : 0.9), q), b = R(ss[k + 1], th * (k ? 1 : 1.05), q), a0 = R(ss[k], 0.03, q), b0 = R(ss[k + 1], 0.03, q);
        A.quad([a[0], a[1], -zs], [a[0], a[1], zs], [b[0], b[1], zs], [b[0], b[1], -zs], SNOW[(k + i + (q > 0 ? 1 : 0)) % 3], [0, h, 0]);
        for (const g of [-1, 1]) A.quad([a[0], a[1], g * zs], [b[0], b[1], g * zs], [b0[0], b0[1], g * zs], [a0[0], a0[1], g * zs], SNOW[3], [0, h, 0]);
        if (!k) A.quad([a[0], a[1], -zs], [a[0], a[1], zs], [a0[0], a0[1], zs], [a0[0], a0[1], -zs], SNOW[3], [0, h, 0]);
      }
      // the crossed boards
      for (const g of [-1, 1]) A.limb([q * (w + e), h - 0.8 * s, g * (z0 + 0.03)], [-q * 0.62 * s, H + 1.05 * s, g * (z0 + 0.03)], 0.17 * s, 0.13 * s, i % 3 ? WOOD[2] : DOOR[i % 4], 4);
    }
    const f = (u, yy, d) => [u, yy, L + (d || 0)], b = (u, yy, d) => [-u, yy, -L - (d || 0)];
    pane(A, f, 0, 0.25 * s, 1.25 * s, 2.0 * s, 0, { frame: BONE[1], col: DOOR[(i * 3 + 1) % 4], m: 3 });
    for (const g of [f, b]) pane(A, g, 0, 2.9 * s, 0.95 * s, 1.15 * s, 1, { frame: BONE[0], m: 3 });
    for (const g of [f, b]) for (const u of [-1, 1]) if (g === b || s > 1) pane(A, g, u * 1.45 * s, 0.85 * s, 0.62 * s, 0.85 * s, 1, { frame: BONE[1], m: 2 });
    A.box(w * 0.42, H * 0.62, -L * 0.4, 0.85 * s, H * 0.6, 0.85 * s, BLACK[(i + 1) % 4]);
    A.box(w * 0.42, H * 1.22, -L * 0.4, 1.0 * s, 0.25 * s, 1.0 * s, SNOW[0]);
    if (K0.smoke && !o.cold) K0.smoke.push(A.T([w * 0.42, H * 1.3, -L * 0.4]));
    // wood, or a sledge, or a barrel by the wall
    if (i % 3 === 0) for (let k = 0; k < 5; k++) A.limb([w + (0.75 + 0.45 * (k % 3)) * s, 0.25 * s + (k > 2 ? 0.42 : 0) * s, -L * 0.5], [w + (0.75 + 0.45 * (k % 3)) * s, 0.25 * s + (k > 2 ? 0.42 : 0) * s, L * 0.2], 0.22 * s, 0.22 * s, PLANK[k % 3], 5);
    return A;
  };
  // ---- a raven. r: its size (1: as tall as a man's knee... they are big here). Looks to +x ----
  const raven = (K, x, y, z, ry, s, i) => {
    const A = at(K, x, y, z, ry), c = [C('#2b2d38'), C('#353845'), C('#23252e')], n = 5, tl = (i % 3) * 0.12;
    A.skin([[-0.95, 0.35, 0.03, 0.03], [-0.42, 0.55, 0.2, 0.17], [0.02, 0.72, 0.3, 0.32], [0.28, 0.98 + tl * 0.4, 0.21, 0.22], [0.36, 1.2 + tl, 0.2, 0.18], [0.5, 1.26 + tl, 0.13, 0.12], [0.86, 1.18 + tl, 0.02, 0.02]].map(q => [...Array(n)].map((_, k) => { const a = (k / n) * TAU + 0.3; return [q[0] * s, (q[1] + Math.cos(a) * q[3]) * s, Math.sin(a) * q[2] * s]; })), (k, j) => (k > 4 ? C('#4c4a50') : c[(k + j) % 3]), null, K.D);
    A.limb([0.05 * s, 0.5 * s, 0], [0.08 * s, -0.05, 0], 0.07 * s, 0.05 * s, c[2], 3, K.D);
  };
  // ---- a seal, asleep or looking up. Its nose to +x ----
  const seal = (K, x, y, z, ry, s, i) => {
    if (typeof bakedLand === 'function' && bakedLand(K.D, 'isle seal still', [['#7d8790', '#8d857a', '#a9b0b0'][i % 3]], x, y, z, ry + Math.PI / 2, s * 1.45)) return;
    const A = at(K, x, y, z, ry), up = i % 3 ? 0 : 0.75, c = [C('#7d8790'), C('#8d857a'), C('#a9b0b0')][i % 3], n = 6;
    A.skin([[-1.6, 0.16, 0.1, 0.06], [-1.1, 0.26, 0.3, 0.22], [-0.3, 0.42, 0.55, 0.42], [0.5, 0.42 + up * 0.3, 0.45, 0.4], [0.95, 0.4 + up, 0.3, 0.3], [1.25, 0.38 + up * 1.1, 0.22, 0.2], [1.42, 0.34 + up * 1.1, 0.06, 0.06]].map(q => [...Array(n)].map((_, k) => { const a = (k / n) * TAU; return [q[0] * s, (q[1] + Math.cos(a) * q[3]) * s, Math.sin(a) * q[2] * s]; })), (k, j) => mul(c, j === 0 || j === 5 ? 1.06 : 0.9), null, K.D);
    for (const q of [-1, 1]) { A.tri([-1.5 * s, 0.18 * s, 0], [-2.1 * s, 0.14 * s, q * 0.5 * s], [-1.95 * s, 0.12 * s, 0], mul(c, 0.8), null, K.D); A.tri([0.4 * s, 0.3 * s, q * 0.4 * s], [0.0 * s, 0.05 * s, q * 0.95 * s], [0.65 * s, 0.05 * s, q * 0.7 * s], mul(c, 0.8), null, K.D); }
  };
  // ---- a line of washing from P to Q; what: socks ----
  const socks = (K, P, Q, sag, i, s) => {
    const L = Math.hypot(Q[0] - P[0], Q[2] - P[2]), n = Math.max(2, Math.round(L / (1.7 * s))), pt = t => [0, 1, 2].map(j => lerp(P[j], Q[j], t) - (j === 1 ? Math.sin(t * Math.PI) * sag : 0)), ux = (Q[0] - P[0]) / L, uz = (Q[2] - P[2]) / L;
    for (let k = 0; k < 6; k++) K.limb(K.G, pt(k / 6), pt((k + 1) / 6), 0.06, 0.06, ROPE, 3);
    for (let k = 0; k < n; k++) {
      if (hsh(k, i) < 0.1) continue;
      const p = pt((k + 0.5) / n), c = WOOL[(k * 3 + i) % 7], c2 = WOOL[(k * 5 + i + 3) % 7], h = (1.6 + 0.7 * hsh(k, i + 4)) * s, w = 0.32 * s,
        F = (u, v, e) => [p[0] + ux * u - uz * e, p[1] - v, p[2] + uz * u + ux * e];
      // (a leg in two colours, a heel, a foot)
      for (const e of [-0.09 * s, 0.09 * s]) {
        const r = F(0, h / 2, -e * 9);
        K.D.quad(F(-w, 0, e), F(w, 0, e), F(w, h * 0.22, e), F(-w, h * 0.22, e), c2, r);
        K.D.quad(F(-w, h * 0.22, e), F(w, h * 0.22, e), F(w * 0.9, h * 0.7, e), F(-w * 0.9, h * 0.7, e), c, r);
        K.D.quad(F(-w * 0.9, h * 0.7, e), F(w * 0.9, h * 0.7, e), F(w * 2.6, h * 0.82, e), F(-w * 0.6, h, e), c, r);
        K.D.tri(F(w * 2.6, h * 0.82, e), F(w * 2.7, h * 0.98, e), F(-w * 0.6, h, e), c2, r);
      }
    }
  };
  // ---- a post that points the way: a mast, arms of driftwood, a raven on top ----
  const waypost = (K, x, y, z, h, i) => {
    const A = at(K, x, y, z, 0, 0.03, -0.04);
    A.limb([0, -4, 0], [0, h, 0], 0.42, 0.24, WOOD[1], 6);
    for (let k = 0; k < 3; k++) { const a = i * 1.9 + k * 2.2, yy = h * (0.52 + 0.16 * k), l = 3.4 - 0.5 * k, c = Math.cos(a), s = Math.sin(a); A.limb([-c * 0.9, yy - 0.1, -s * 0.9], [c * l, yy + 0.35, s * l], 0.24, 0.15, k === 1 ? RED : PLANK[k], 5); A.limb([c * l, yy + 0.35, s * l], [c * (l - 0.8), yy + 0.95, s * (l - 0.8)], 0.13, 0.08, WOOD[2], 4); A.limb([c * l, yy + 0.35, s * l], [c * (l - 0.8), yy - 0.35, s * (l - 0.8)], 0.13, 0.08, WOOD[2], 4); }
    A.skin([A.ring(0.55, h - 0.1, 6), A.ring(0.6, h + 0.3, 6), A.ring(0.2, h + 0.55, 6)], SNOW[1]);
    raven(K, ...A.T([0, h + 0.4, 0]), i * 2.3, 1.7, i);
    return A;
  };
  // ---- a ship: hull, deck, masts. Its bow to +x. For the one that froze in ----
  const ship = (K0, x, y, z, ry, s, ax, az) => {
    const K = lit(K0), A = at(K, x, y, z, ry, ax, az),
      S = [[-11.5, 0.55, 1.5], [-9, 0.86, 1.3], [-4, 1, 1.02], [2, 1, 1.0], [7, 0.8, 1.12], [10.5, 0.42, 1.35], [12.8, 0.05, 1.6]],
      sec = q => { const w = 4.0 * q[1], h = 5.4 * q[2]; return [[-w, h], [-w * 1.06, h * 0.55], [-w * 0.72, 0.4], [0, -1.6], [w * 0.72, 0.4], [w * 1.06, h * 0.55], [w, h]].map(p => [q[0] * s, p[1] * s, p[0] * s]); },
      R = S.map(sec);
    for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < 6; j++) A.quad(R[k][j], R[k + 1][j], R[k + 1][j + 1], R[k][j + 1], j === 0 || j === 5 ? (k % 2 ? DOOR[3] : mul(DOOR[3], 0.9)) : mul(WOOD[(j + k) % 3], 1.06), [S[k][0] * s, 2, 0]);
    for (let j = 1; j < 6; j++) A.tri(R[0][0], R[0][j], R[0][j + 1], WOOD[1], [0, 3 * s, 0]);
    for (let k = 0; k < R.length - 1; k++) { const d = q => { const y1 = 0.86 * 5.4 * q[2] * s; return [[q[0] * s, y1, -3.95 * q[1] * s], [q[0] * s, y1, 3.95 * q[1] * s]]; }, a = d(S[k]), b = d(S[k + 1]); A.quad(a[0], b[0], b[1], a[1], k % 2 ? SNOW[0] : SNOW[1], [0, -9, 0]); for (const q of [0, 6]) A.limb(R[k][q], R[k + 1][q], 0.22 * s, 0.22 * s, PLANK[1], 4); }
    // the stern: windows with lamps in them
    const f = (u, yy, e) => [(-11.5 - 0.02) * s - (e || 0), yy, -u];
    for (const u of [-1.05, 1.05]) pane(A, f, u * s, 4.4 * s, 1.1 * s, 1.7 * s, 1, { frame: DOOR[2], m: 3 });
    A.limb([12 * s, 8.0 * s, 0], [18.5 * s, 11.2 * s, 0], 0.42 * s, 0.2 * s, WOOD[2], 6);
    A.box(-7.5 * s, 5.6 * s, 0, 5 * s, 2.6 * s, 5 * s, PLANK[0]);
    A.box(-7.5 * s, 8.2 * s, 0, 5.6 * s, 0.6 * s, 5.6 * s, SNOW[0]);
    for (const q of [-1, 1]) pane(A, (u, yy, e) => [-7.5 * s + u * q, yy, q * (2.5 * s + (e || 0))], 0, 6.2 * s, 0.9 * s, 1.2 * s, 1, { frame: BONE[1], m: 3 });
    A.masts = [];
    for (const [u, h] of [[-3.5, 24], [4.5, 27]]) {
      A.limb([u * s, 3 * s, 0], [u * s, h * s, 0], 0.5 * s, 0.22 * s, WOOD[2], 6);
      for (const [v, l] of [[0.58, 5.6], [0.82, 3.8]]) { A.limb([u * s, h * v * s, -l * s], [u * s, h * v * s, l * s], 0.22 * s, 0.22 * s, WOOD[0], 5); A.box(u * s, h * v * s + 0.18 * s, 0, 0.5 * s, 0.3 * s, l * 1.8 * s, SNOW[1]); for (let k = -2; k <= 2; k++) A.limb([u * s, h * v * s - 0.1, (k * l * s) / 2.4], [u * s, (h * v - 1.0 - 1.2 * hsh(k, u)) * s, (k * l * s) / 2.4], 0.16 * s, 0.02, ICE[2], 4); }
      for (const q of [-1, 1]) A.limb([(u - 1.5) * s, 5.4 * s, q * 3.9 * s], [u * s, h * 0.84 * s, 0], 0.07 * s, 0.07 * s, ROPE, 3);
      A.masts.push(A.T([u * s, h * s, 0]));
    }
    return A;
  };

  // ---------- out at sea: one of seven ----------
  const SEA = ['table', 'arch', 'peaks', 'blue', 'ghost', 'post', 'skerry'];
  // (from Blender: tools/blender/models/rocks.py and far_seas.py. The places in the model's own metres)
  const BERG = {
    table: { n: 'table', r: 11.6, sit: [-5, 6.2, 2] },
    arch: { n: 'arch', r: 4.7, line: [[-10, 0], [10.2, 0]], sit: [5, 13.6, 0] },
    peaks: { n: 'tooth', r: 7.2 },
    ruin: { n: 'ruin', r: 8.8, sit: [-5.2, 13.4, -0.2] },
    split: { n: 'split', r: 10.6 },
    blue: { n: 'saddle', r: 7, sit: [-5.2, 6.5, 0] },
    ghost: { n: 'ghost', r: 6.6, line: [[-1, -1.5], [-1.5, 3]], sit: [-1.2, 11, -2.6] }
  };
  const berg = (kind, seed, far) => {
    const k = kind === 'peaks' ? ['peaks', 'ruin', 'split'][seed % 3] : kind,
      B = BERG[k];
    if (!B) return null;
    if (k !== 'split') return bakedSea('berg ' + B.n, seed, far, B);
    // (the one that is going to calve one day: its two halves in one mesh)
    const o = bakedSea('berg half a', seed, far, B);
    if (o) o.mesh.geometry = prop(1, K => (bakedInto(K, 'berg half a', far), bakedInto(K, 'berg half b', far))).geometry;
    return o;
  };
  const sea = (kind, seed, far) => {
    const nw = berg(kind, seed, far) || seaPlace('frost ' + kind, seed, far);
    if (nw) return nw;
    const o = { r: 2, sit: null };
    o.mesh = prop(seed, P => {
      const G = new SUNKY.PropGeo(P),
        rg = rng(seed * 31 + 5),
        hexs = c => '#' + new THREE.Color(...c).getHexString(),
        K = { G, limb: (g, a, b, r0, r1, c, n) => P.beam([a, b], u => lerp(r0, r1, u) + 0.004, far ? 3 : n || 4, hexs(c)), blob: (g, x, y, z, rx, ry, rz, c) => far || G.frustum(x, y - ry, z, rx, rx * 0.5, ry * 1.6, 6, c) };
      K.D = G;
      K.LG = { tri() {}, quad() {} };
      const A = at(K, 0, 0, 0, rg() * TAU);
      if (kind === 'table') {
        // a flat one, broken off a shelf: sheer sides in steps, a skirt of blue under water
        const r = 8 + rg() * 5, h = 5 + rg() * 5, n = far ? 7 : 11, sx = 1.15 + 0.35 * rg(), cr = [...Array(n)].map((_, j) => 0.78 + 0.36 * hsh(j, seed)), til = (rg() - 0.5) * 0.12,
          L = (q, y) => A.ring(r * q, y, n).map((p, j) => [p[0] * cr[j] * sx, p[1] + (y > 1 ? p[0] * til : 0), p[2] * cr[j]]);
        A.skin([L(1.14, -3), L(1.12, 0.1), L(1.0, 0.5), L(1.0, h * 0.55), L(0.97, h - 0.7)], (k, j) => (k === 0 ? DEEP[j % 3] : k === 1 ? DEEP[2] : mul(ICE[(j * 3 + seed) % 3], 0.94 + 0.05 * k + 0.05 * hsh(j, k))));
        A.skin([L(1.0, h - 0.7), L(1.01, h - 0.25), L(0.93, h)], SNOW[1], SNOW[0]);
        if (!far) for (let k = 0; k < 3; k++) { const a = rg() * TAU; peak(K, Math.cos(a) * r * 1.35, 0, Math.sin(a) * r * 1.2, 1.4 + rg(), 1.6 + rg() * 1.4, k + seed, { n: 5 }); }
        o.r = r * 1.05;
        o.sit = A.T([0, h, 0]);
      } else if (kind === 'arch') {
        // the sea has eaten a way through: you can sail under it
        const w = 9.5, h = 12 + rg() * 3, m = far ? 6 : 10, n = far ? 5 : 7,
          R = [...Array(m + 1)].map((_, k) => { const t = k / m, a = Math.PI * (1 - t), c = [Math.cos(a) * w, Math.sin(a) * h - 1.5 * (1 - Math.sin(a)), 0], th = lerp(4.6, 2.3, Math.pow(Math.sin(a), 0.7)) * (0.9 + 0.2 * hsh(k, seed)); return [...Array(n)].map((_, j) => { const b = (j / n) * TAU, q = th * (0.82 + 0.36 * hsh(j + k, seed)); return [c[0] + Math.cos(a) * Math.cos(b) * q, c[1] + Math.sin(a) * Math.cos(b) * q * 0.85, Math.sin(b) * q * 1.1]; }); });
        A.skin(R, (k, j) => { const b = Math.cos(((j + 0.5) / n) * TAU), hi = Math.sin(Math.PI * (k / m)); return b > 0.45 && hi > 0.75 ? SNOW[(j + k) % 3] : b < -0.3 ? DEEP[2] : mul(ICE[(j * 3) % 3], 0.95 + 0.08 * hsh(j, k)); });
        o.line = [[-w, 0], [w, 0]].map(p => { const q = A.T([p[0], 0, 0]); return [q[0], q[2]]; });
        o.r = 4.4;
        o.sit = A.T([0, h + 2.0, 0]);
      } else if (kind === 'peaks') {
        const h = 15 + rg() * 8;
        peak(K, 0, 0, 0, 6.5, h, seed, { n: far ? 5 : 7 });
        peak(K, 5.2, 0, 2.6, 4.4, h * 0.58, seed + 1, { n: far ? 4 : 6 });
        if (!far) for (let k = 0; k < 4; k++) { const a = rg() * TAU; peak(K, Math.cos(a) * 8, 0, Math.sin(a) * 7, 1.6 + rg() * 1.4, 1.5 + rg() * 3, seed + k + 2, { n: 5 }); }
        o.r = 7.4;
      } else if (kind === 'blue') {
        // one that has rolled over: smooth, and blue as a bottle
        const r = 5.5 + rg() * 2, n = far ? 7 : 10, m = far ? 4 : 6;
        A.skin([...Array(m + 1)].map((_, k) => { const a = -0.45 + (k / m) * 1.95; return A.ring(Math.cos(a) * r, Math.sin(a) * r * 0.82, n).map((p, j) => [p[0] * 1.35 + p[1] * 0.3, p[1] * (1 + 0.12 * Math.sin(j * 1.3 + seed)), p[2] * (0.92 + 0.12 * Math.sin(j * 2.1))]); }), (k, j) => mul(DEEP[k > m - 3 ? 2 : 0], (k > m - 3 ? 1.15 : 1.05) + 0.07 * hsh(j, 3) + 0.05 * k), DEEP[2]);
        o.r = r * 1.15;
        o.sit = A.T([r * 0.25, r * 0.82, 0]);
      } else if (kind === 'ghost') {
        // a berg with a boat in it. She sticks out in front, her mast through the snow
        peak(K, 0, 0, 0, 7, 11 + rg() * 3, seed, { n: far ? 5 : 7 });
        peak(K, -5, 0, 2.5, 4.5, 8, seed + 3, { n: far ? 4 : 6 });
        const B2 = at(K, 0, 1.2, 0, rg() * TAU, 0.22, 0.12), S = [[0, 1.5], [3, 1.6], [6.5, 1.35], [9, 0.75], [10.6, 0.05]], R = S.map((q, k) => [[-q[1], 2.0 + k * 0.14], [-q[1] * 0.8, 0.3], [0, -0.9], [q[1] * 0.8, 0.3], [q[1], 2.0 + k * 0.14]].map(p => [q[0], p[1], p[0]]));
        for (let k = 0; k < 4; k++) { for (let j = 0; j < 4; j++) B2.quad(R[k][j], R[k + 1][j], R[k + 1][j + 1], R[k][j + 1], j === 0 || j === 3 ? DOOR[(seed + 1) % 4] : WOOD[(j + k) % 3], [S[k][0], 1, 0]); B2.quad(R[k][0], R[k + 1][0], R[k + 1][4], R[k][4], SNOW[k % 3], [0, -9, 0]); }
        B2.limb([5, 0.5, 0], [4.4, 12, 0.4], 0.26, 0.13, WOOD[2], 5);
        B2.limb([4.5, 8.6, -2.6], [4.7, 8.2, 2.7], 0.13, 0.13, WOOD[0], 4);
        if (!far) for (let k = 0; k < 6; k++) B2.limb([4.6, 8.4, -2.4 + k * 0.95], [4.6, 7.3 - 0.8 * hsh(k, seed), -2.4 + k * 0.95], 0.11, 0.02, ICE[2], 3);
        const q = B2.T([7.5, 0, 0]);
        o.line = [[0, 0], [q[0], q[2]]];
        o.r = 5.4;
        o.sit = B2.T([4.4, 12, 0.4]);
      } else if (kind === 'post') {
        waypost(K, 0, 0, 0, 8 + rg() * 2, seed);
        if (!far) for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; peak(K, Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8, 1.2, 1.0 + rg(), seed + k, { n: 5 }); }
        o.r = 2.6;
      } else {
        // black rock under a hat of snow, seals on the low side
        const r = 4.5 + rg() * 2.5, h = 5 + rg() * 4, n = far ? 6 : 9, j = [...Array(n)].map((_, k) => 0.8 + 0.36 * hsh(k, seed)), L = (q, y) => A.ring(r * q, y, n).map((p, k) => [p[0] * j[k] * 1.25, p[1] + (y > 1 ? 0.7 * hsh(k, y) + p[0] * 0.18 : 0), p[2] * j[k]]);
        A.skin([L(1.2, -3), L(1.05, 0.6), L(0.82, h * 0.5), L(0.62, h * 0.8)], (k, m) => mul(BLACK[(m * 3 + k) % 4], 0.95 + 0.16 * hsh(m, k)));
        A.skin([L(0.66, h * 0.8), L(0.62, h * 0.92), L(0.3, h)], SNOW[1], SNOW[0]);
        if (!far) for (let k = 0; k < 3; k++) { const a = 2.4 + k * 0.7, p = A.T([Math.cos(a) * (r * 1.4), 0.5, Math.sin(a) * (r * 1.35)]); slab(at(K, p[0], -1, p[2], a), 0, 0, 0, 4, 1.5, 3, k, { deep: 1 }); seal(K, p[0], 0.55, p[2], a * 2 + k, 1.15, k); }
        o.r = r * 1.35;
        o.sit = A.T([0, h + 0.2, 0]);
      }
    });
    return o;
  };
  return { C, mul, hsh, ICE, DEEP, SNOW, BLACK, WOOD, PLANK, BONE, HIDE, FUR, IRON, COPPER, DOOR, WOOL, ROPE, RED, LAMP, rnd8, lit, slab, peak, heap, house, raven, seal, socks, waypost, ship, tube, lantern, SEA, sea };
})();

// ---------- the islands ----------
function* frostIsle(kind, K) {
  let G = K.G;
  const W = FROSTY,
    { C, mul, hsh, ICE, DEEP, SNOW, BLACK, WOOD, PLANK, BONE, HIDE, FUR, IRON, COPPER, DOOR, WOOL, ROPE, RED } = W,
    { at, pane, archLine } = SUNKY,
    K0 = K,
    // (on: what comes now is only said, not built: a model from Blender stands there. islands/great-parts.js)
    hush = on => { K = on ? greatNul(K0) : K0; G = K.G; },
    { R, thc, rA, topY, limb, blob, seed } = K,
    rg = rng(seed * 331 + 17),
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
    fireAt = (x, y, z, s) => (K.anim.fire = K.anim.fire || []).push([x, y, z, s]),
    homes = (n, s0, s1, o) => {
      o = o || {};
      const L = [];
      for (let t = 0; t < 900 && L.length < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.3), s = s0 + rg() * (s1 - s0);
        if (!dry(x, z, o.m || 5) || taken(x, z, 3.7 * s) || (o.ok && !o.ok(x, z))) continue;
        W.house(K, x, topY(x, z), z, face(x, z) + (rg() - 0.5) * 0.7, s, L.length + (seed % 5), { cold: L.length % 3 });
        put(x, z, 3.5 * s);
        L.push([x, z]);
      }
      return L;
    },
    // drifts of snow, a stone that looks out of it
    drifts = n => {
      for (let t = 0, k = 0; t < 500 && k < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.25);
        if (!dry(x, z, 3) || taken(x, z, 1.2)) continue;
        const s = 0.8 + rg() * 1.2;
        if (k % 4 === 0) blob(G, x, topY(x, z) + 0.3 * s, z, 1.2 * s, 0.9 * s, 1.0 * s, BLACK[k % 4], k, 0.25);
        blob(G, x + 0.5 * s, topY(x, z), z, 2.2 * s, 0.7 * s, 1.5 * s, SNOW[k % 3], k + 3, 0.12);
        k++;
      }
    },
    // the shore: ice pushed up all round, not at the landing
    shore = function* (n, h, o) {
      o = o || {};
      for (let k = 0; k < n; k++) {
        const a = thc + 0.62 + ((k + 0.5 * hsh(k, 4)) / n) * (TAU - 1.24), [x, z] = pol(a, rA(a) + 1 + 2.5 * hsh(k, 2));
        if (jetNear(x, z, 6)) continue;
        if (k % 3 === 2 && !o.peaks) W.heap(K, x, 0, z, a, 1 + 0.5 * hsh(k, 8), k);
        else W.peak(K, x, 0, z, 2.4 + 2.4 * hsh(k, 6), h * (0.4 + 0.8 * hsh(k, 9)), k, { n: 5 });
        if (k % 6 === 5) yield 0;
      }
    },
    bunting = (P, Q, sag, n, s) => {
      let p = P;
      for (let k = 1; k <= n; k++) {
        const t = k / n, q = [0, 1, 2].map(j => lerp(P[j], Q[j], t) - (j === 1 ? Math.sin(t * Math.PI) * sag : 0));
        limb(G, p, q, 0.07, 0.07, ROPE, 3);
        if (k < n) W.lantern(K, q[0], q[1] - 0.8 * s, q[2], 1.05 * s, 'amber');
        p = q;
      }
    };

  if (kind === 'whale') {
    yield 'frost: the whale';
    // ---- she lies across the island behind the bay. A: x to the landing, z along her, her head at +z ----
    const c0 = -R * 0.2, o0 = pl(c0, 0), y0 = topY(o0[0], o0[1]) - 0.6, A = at(K, o0[0], y0, o0[1], thc),
      sp = z => [-2 - 0.0022 * z * z, 35.5 - 0.0062 * (z + 6) * (z + 6) - (z > 8 ? Math.pow((z - 8) / 24, 2) * 5 : 0) - (z < -26 ? Math.pow(-26 - z, 1.5) * 0.2 : 0), z], // (her back: highest in the middle, down to the head)
      half = z => 15.5 * Math.sqrt(Math.max(0.12, 1 - Math.pow((z - 4) / 44, 2)));
    lmark(o0[0], o0[1], 26, 'the ribs', 'ribs');
    const NEW = greatSet(K, 'great whale', o0[0], y0, o0[1], thc - Math.PI / 2);
    // the spine: a bone every three metres, each with its fin
    for (let z = -44; z <= 32 && !NEW; z += 3.1) {
      const p = sp(z), q = sp(z + 2.6), r = z < -26 ? lerp(1.0, 2.0, (z + 44) / 18) : 2.0;
      A.skin([[0, 1.1], [0.25, 0.86], [0.75, 0.86], [1, 1.1]].map(e => [...Array(7)].map((_, k) => { const a = (k / 7) * TAU; return [lerp(p[0], q[0], e[0]) + Math.cos(a) * r * e[1], lerp(p[1], q[1], e[0]) + Math.sin(a) * r * e[1], lerp(z, z + 2.6, e[0])]; })), (k, j) => (Math.sin(((j + 0.5) / 7) * TAU) > 0.6 ? SNOW[j % 3] : BONE[(j + k) % 4]), BONE[1]);
      A.limb([p[0], p[1] + r * 0.7, z + 1.2], [p[0] - 0.6, p[1] + r * 2.3, z + 0.4], r * 0.42, r * 0.2, BONE[2], 4);
      if (p[1] < 3) break;
    }
    yield 0;
    // the ribs, both sides: out of the spine, round, and into the snow
    const Z = [-24, -16.5, -9, -1.5, 6, 13.5, 21, 28];
    Z.forEach((z, i) => {
      const p = sp(z), h = half(z) * 1.05;
      for (const s of [1, -1]) {
        const broken = s > 0 && i === 2 ? 0.62 : 1,
          P = [[p[0] + s * 1.2, p[1] - 0.2, z], [p[0] + s * h * 0.72, p[1] * 0.93, z - 0.5], [p[0] + s * h * 1.14, p[1] * 0.6, z - 1], [p[0] + s * h * 1.1, p[1] * 0.25, z - 0.6], [p[0] + s * h * 0.86, -3, z + 0.4]].slice(0, broken < 1 ? 3 : 5);
        if (!NEW) W.tube(G, P.map(q => A.T(q)), broken < 1 ? 7 : 11, t => 1.75 - 0.95 * t * (broken < 1 ? 0.5 : 1), BONE, 6, { kn: 0.06, s: i * 3 + s, tw: 0.2 });
        const e = A.T([p[0] + s * h * 0.86, 0, z]);
        if (broken === 1) { put(e[0], e[2], 2); if (!NEW) blob(G, e[0], y0 + 0.4, e[2], 3.0, 1.1, 2.6, SNOW[i % 3], i, 0.12); }
      }
      if (i % 2) K.smoke.length;
    });
    yield 0;
    // on the far side, and near the tail, she still has her coat of ice: panes of it between the ribs, dripping
    for (let i = 0; i < Z.length - 1; i++) for (const s of [-1, 1]) {
      if (NEW || (s > 0 && i > 0)) continue;
      const z0 = Z[i] + 0.7, z1 = Z[i + 1] - 0.7, m = 6, a0 = i < 3 ? 0.05 : 0.32, a1 = i < 2 ? 1 : 0.78 - 0.1 * (i % 2),
        P = (z, t) => { const p = sp(z), h = half(z), a = t * 2.5; return [p[0] + s * h * 1.1 * Math.sin(Math.min(a, 2.2)) * (a > 1.57 ? 1.04 : 1), p[1] * (0.5 + 0.5 * Math.cos(a)) + (a > 2 ? -1 : 0), z]; };
      for (let k = 0; k < m; k++) { const t0 = lerp(a0, a1, k / m), t1 = lerp(a0, a1, (k + 1) / m), jg = k === m - 1 ? 0.12 * (hsh(i, 3) - 0.3) : 0; A.quad(P(z0, t0), P(z1, t0), P(z1, t1 + jg), P(z0, t1), mul(k < 1 ? SNOW[1] : ICE[(k + i * 2) % 4], 0.95 + 0.08 * hsh(i, k)), [0, 10, (z0 + z1) / 2]); }
      if (a1 < 1) for (let k = 0; k < 4; k++) { const q = P(lerp(z0, z1, (k + 0.5) / 4), a1); A.limb(q, [q[0], q[1] - 2.2 - 2.5 * hsh(k, i), q[2]], 0.42, 0.03, ICE[2], 4); }
    }
    yield 0;
    // ---- the skull: a long arched jaw coming down to the ground, two bows of jawbone round it, a hole where the eye was ----
    {
      const h0 = sp(34), Sk = [[29.5, 4.0, 12, 21.5], [33, 8.4, 9.5, 24], [38, 9.4, 8.6, 24], [42, 8.0, 9.6, 21.5], [47, 6.0, 10.6, 18.4], [53, 4.6, 10.2, 15.8], [59, 3.3, 8.6, 12.8], [64.5, 2.0, 6.4, 9.4], [68, 0.8, 5.2, 6.6]];
      if (!NEW) A.skin(Sk.map(([z, w, b, t]) => [[-w, lerp(b, t, 0.35)], [-w * 0.8, lerp(b, t, 0.85)], [-w * 0.25, t], [w * 0.25, t], [w * 0.8, lerp(b, t, 0.85)], [w, lerp(b, t, 0.35)], [w * 0.55, b], [-w * 0.55, b]].map(p => [h0[0] + p[0], p[1], z])), (k, j) => (j > 0 && j < 4 && (k < 4 || j === 2) ? SNOW[(j + k) % 3] : BONE[(j * 3 + k) % 4]), BONE[1]);
      for (const s of NEW ? [] : [-1, 1]) {
        W.tube(G, [[h0[0] + s * 8.6, 12.5, 34], [h0[0] + s * 11.5, 4.5, 39], [h0[0] + s * 13, 1.6, 49], [h0[0] + s * 9.5, 1.5, 60], [h0[0] + s * 3.0, 2.4, 68.5], [h0[0] + s * 0.4, 3.2, 70]].map(p => A.T(p)), 13, t => 2.1 - 0.8 * t, BONE, 6, { kn: 0.05, s: 5 + s, tw: 0.2 });
        // the eye socket; and somebody lives there: a lamp
        const E = (u, v) => [h0[0] + s * (9.75 - 0.05 * u * u - 0.12 * v), 14.6 + v, 36.5 + u];
        for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, b = ((k + 1) / 8) * TAU; A.tri(E(Math.cos(a) * 2.6, Math.sin(a) * 2.3), E(Math.cos(b) * 2.6, Math.sin(b) * 2.3), E(0, 0), BLACK[3], [h0[0], 14, 36]); }
        for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, b = ((k + 1) / 8) * TAU, F = (u, v) => { const q = E(u, v); q[0] += s * 0.15; return q; }; A.tri(F(Math.cos(a) * 1.35, Math.sin(a) * 1.2), F(Math.cos(b) * 1.35, Math.sin(b) * 1.2), F(0, 0), W.LAMP, null, K.LG); }
        // (what she ate with: a curtain of it, stiff with frost)
for (let k = 0; k < 10; k++) { const z = 42 + k * 2.3, y = lerp(10.8, 8, k / 9), l = lerp(7.4, 3.6, k / 9), w = lerp(5.4, 1.8, k / 9); A.quad([h0[0] + s * w, y, z], [h0[0] + s * (w - 0.3), y, z + 2.0], [h0[0] + s * (w + 0.6), y - l + hsh(k, 3), z + 1.8], [h0[0] + s * (w + 0.9), y - l, z + 0.2], HIDE[k % 3], [h0[0], y, z]); }
      }
      const q = A.T([h0[0], 0, 46]);
      put(q[0], q[2], 14);
      const e = A.T([h0[0], 0, 61]);
      put(e[0], e[2], 10);
      for (const u of [12, 21]) { const v = A.T([h0[0] + u, 0, 49]); put(v[0], v[2], 7); } // (nobody builds in front of her)
      lmark(q[0], q[2], 12, 'the skull', 'skull');
    }
    yield 0;
    // ---- her tail stands up out of the ice, whole, dark, with snow on it ----
    {
      const b = A.T([-6, 0, -52]), T0 = at(K, b[0], Math.min(y0, 1), b[2], thc + Math.PI / 2 - 0.35, 0, 0), sc = 1.55, T = {};
      for (const f of ['tri', 'limb']) T[f] = (...q) => T0[f](...q.map((v, i) => (Array.isArray(v) && v.length === 3 && i < (f === 'tri' ? 3 : 2) ? v.map(e => e * sc) : f === 'tri' && i === 4 && v ? v.map(e => e * sc) : f === 'limb' && (i === 2 || i === 3) ? v * sc : v)));
      T.T = p => T0.T(p.map(e => e * sc));
      const FL = greatSet(K, 'great fluke', b[0], Math.min(y0, 1), b[2], thc + Math.PI / 2 - 0.35);
      if (!FL) W.tube(G, [[0, -4, 3], [0, 7, 1], [0, 15, -0.5], [0, 20, -1]].map(p => T.T(p)), 6, t => 5.2 - 2.9 * t, HIDE, 8, { kn: 0.04, tw: 0.1, closed: true });
      for (const s of FL ? [] : [-1, 1]) {
        const F = [[0, 16], [s * 5, 17.2], [s * 11, 20.4], [s * 15.5, 24.8], [s * 11.5, 22.6], [s * 5.4, 20.6], [0, 21]], th = [1.4, 1.1, 0.7, 0.1, 0.4, 0.7, 1.0];
        const pt = (k, e) => [F[k][0], F[k][1], -1 + e * th[k]]; // (a fluke: thick at the root, thin at the tip)
        for (const e of [-1, 1]) for (const [a, c, d] of [[0, 1, 5], [1, 4, 5], [1, 2, 4], [2, 3, 4], [0, 5, 6]]) T.tri(pt(a, e), pt(c, e), pt(d, e), HIDE[(a + (e > 0 ? 1 : 0)) % 3], [F[c][0] * 0.5, 18, -e * 9]);
        for (const [a, c] of [[6, 5], [5, 4], [4, 3]]) T.limb([F[a][0], F[a][1] + 0.1, -1], [F[c][0], F[c][1] + 0.1, -1], 0.62, a === 4 ? 0.12 : 0.55, SNOW[a % 3], 5);
      }
      if (!FL) for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.4; W.peak(K, b[0] + Math.cos(a) * 7.5, 0, b[2] + Math.sin(a) * 7.5, 3.4, 5 + 5 * hsh(k, 3), k + 3, { n: 5 }); }
      put(b[0], b[2], 10);
      lmark(b[0], b[2], 8, 'the tail', 'tail');
    }
    yield 0;
    // ---- the tower of ice blocks, behind her: a fire in the top that you steer by ----
    {
      const p = pl(-R * 0.62, 8), y = topY(p[0], p[1]), TN = greatSet(K, 'great icetower', p[0], y, p[1], thc - Math.PI / 2 + 0.2), T = at(TN ? greatNul(K) : K, p[0], y, p[1], thc + 0.2), n = 8;
      let yy = -2;
      for (let k = 0; k < 9; k++) {
        const r = 8.2 - 0.62 * k, h = 5.6;
        for (let j = 0; j < n && !TN; j++) { const a = ((j + (k % 2) * 0.5) / n) * TAU, w = 2 * r * Math.tan(Math.PI / n) * 0.98, B2 = at(K, p[0] + Math.cos(a) * r * 0.86, y + yy, p[1] + Math.sin(a) * r * 0.86, a); if (hsh(j, k) < 0.05 && k > 1) continue; W.slab(B2, 0, 0, 0, r * 0.3 + 1.2 * hsh(j, k + 3), h, w, j + k * 3, { bare: k < 8, deep: k < 1 }); }
        yy += h - 0.1;
        if (k % 3 === 2) yield 0;
      }
      // the lamp room: four posts of ice, a roof like a hat
      const r = 3.4;
      T.skin([T.ring(r * 1.5, yy - 0.3, 8), T.ring(r * 1.5, yy + 0.5, 8)], ICE[2], SNOW[0]);
      for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; T.limb([Math.cos(a) * r, yy, Math.sin(a) * r], [Math.cos(a) * r * 0.95, yy + 6.2, Math.sin(a) * r * 0.95], 0.8, 0.65, ICE[k], 5); }
      T.skin([T.ring(r * 1.5, yy + 6, 8), T.ring(r * 1.55, yy + 6.8, 8), T.ring(r * 0.7, yy + 9.8, 8), T.ring(0.15, yy + 13, 8)], (k, j) => (k ? SNOW[(j + k) % 3] : ICE[j % 4]), SNOW[0]);
      T.skin([T.ring(1.2, yy + 0.4, 8), T.ring(2.2, yy + 1.8, 8), T.ring(2.0, yy + 2.1, 8)], IRON[0], C('#ff9a32'));
      for (let j = 0; j < 8; j++) { const q = T.ring(1.9, yy + 1.9, 8); T.tri(q[j], q[(j + 1) % 8], [0, yy + 3.6, 0], j % 2 ? C('#ffd27a') : C('#ff9a32'), null, TN ? SEAP.nul : K.LG); }
      const f = T.T([0, yy + 2.0, 0]);
      fireAt(f[0], f[1], f[2], 1.75);
      K.big(f[0], f[1] + 2, f[2], 7);
      put(p[0], p[1], 10);
      lmark(p[0], p[1], 9, 'the ice tower', 'icetower');
    }
    yield 0;
    // ---- the town under the ribs: a street along her spine, houses both sides, lamps from rib to rib ----
    let n = 0;
    for (let i = 0; i < 8; i++) for (const s of [1, -1]) {
      const z = -25 + i * 7.4, x = s > 0 ? 5.6 : -9.6, p = A.T([x, 0, z]);
      if (!dry(p[0], p[2], 4) || taken(p[0], p[2], 1.5)) continue;
      W.house(K, p[0], topY(p[0], p[2]), p[2], thc - Math.PI / 2, 1.2 + 0.25 * hsh(i, s), n++, { cold: n % 3, H: 6.2 + 1.8 * hsh(i, s + 5) });
      put(p[0], p[2], 4);
      if (n % 5 === 4) yield 0;
    }
    for (let i = 1; i < Z.length - 1; i++) { const a = sp(Z[i]), b = sp(Z[i + 1]), s = i % 2 ? 1 : -1; bunting(A.T([a[0] + s * half(Z[i]) * 1.1, a[1] * 0.62, Z[i]]), A.T([b[0] + s * half(Z[i + 1]) * 1.1, b[1] * 0.62, Z[i + 1]]), 2.2, 4, 1.5); }
    for (const z of [-16.5, -1.5, 13.5]) { const p = sp(z), q = A.T([p[0] + 1, p[1] - 2, z]), e = A.T([p[0] + 1, p[1] - 11, z]); limb(G, q, e, 0.12, 0.12, IRON[0], 3); W.lantern(K, e[0], e[1] - 1.5, e[2], 3.0, 'amber', 1); }
    // ---- the tree. Nobody here has ever seen one ----
    {
      let al = R * 0.36, p = pl(al, -7);
      for (; al > 6 && !(dry(p[0], p[1], 5) && !taken(p[0], p[1], 2.5)); al -= 1) p = pl(al, -7);
      const y = topY(p[0], p[1]), T = at(greatSet(K, 'great boardtree', p[0], y, p[1], thc - Math.PI / 2) ? greatNul(K) : K, p[0], y, p[1], thc - Math.PI / 2, 0.02), GR = [C('#5b8a4a'), C('#4c7a42'), C('#6d9a54')];
      T.box(0, 0, 0, 0.9, 4.4, 0.45, PLANK[0]);
      for (const [u, v, w, h, k] of [[0, 3.8, 5.2, 1.3, 0], [0.3, 5.0, 6.4, 1.4, 1], [-0.2, 6.3, 5.8, 1.4, 2], [0.1, 7.6, 3.8, 1.3, 0]]) T.box(u, v, 0.1, w, h, 0.4, GR[k]);
      for (const [u, v] of [[-1.7, 5.7], [1.9, 5.4], [0.4, 7.0], [-0.7, 8.2], [2.0, 7.0], [-2.1, 7.1]]) { const r = 0.42, c = [u, v, 0.55]; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, b = ((k + 1) / 6) * TAU; T.tri([u + Math.cos(a) * r, v + Math.sin(a) * r, 0.36], [u + Math.cos(b) * r, v + Math.sin(b) * r, 0.36], c, RED, [u, v, 0], T.K.D); } }
      for (const s of [-1, 1]) T.limb([s * 2.2, 0, -1.9], [0, 4.2, -0.1], 0.14, 0.14, WOOD[2], 4); // (what holds it up)
      for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, q = [Math.cos(a) * 3.9, 0, Math.sin(a) * 3.4], e = [Math.cos(a + TAU / 14) * 3.9, 0, Math.sin(a + TAU / 14) * 3.4]; if (k === 3) continue; T.limb(q, [q[0], 1.5, q[2]], 0.13, 0.1, DOOR[k % 2 ? 0 : 3], 4); T.limb([q[0], 1.05, q[2]], [e[0], 1.05, e[2]], 0.07, 0.07, PLANK[2], 3); }
      put(p[0], p[1], 4.6);
      lmark(p[0], p[1], 4, 'the tree', 'tree');
    }
    homes(15, 1.0, 1.3, { m: 5 });
    yield 0;
    yield* shore(26, 9);
    for (let k = 0; k < 5; k++) { const a = thc + (k % 2 ? 1 : -1) * (0.45 + 0.13 * k), p = pol(a, rA(a) - 4); if (!taken(p[0], p[1], 1)) W.seal(K, p[0], topY(...p), p[1], k * 2, 1.2, k); }
    drifts(20);
  } else if (kind === 'walls') {
    yield 'frost: the walls against the ice';
    // ---- a ring of black stone. Every so far a bow of a ship is built into it, and the ice has come up against that ----
    const N = 30, gap = 0.3, ro = a => rA(a) - 2.0, sec = k => thc + gap + (k / N) * (TAU - 2 * gap), H = k => 13 + 1.6 * hsh(k >> 1, 4),
      pw = (k, t, side) => { const a = sec(k), r = ro(a) - (side > 0 ? 3.2 * t : 5.6 - 0.8 * t), p = pol(a, r); return [p[0], lerp(-4, H(k), t), p[1]]; };
    hush(greatSet(K, 'great ringwall', 0, 0, 0, thc - Math.PI / 2));
    for (let k = 0; k < N; k++) {
      const a = sec(k + 0.5), md = pol(a, ro(a) - 3.2), m = [md[0], 5, md[1]], B2 = at(K, md[0], 0, md[1], a), l = Math.hypot(pw(k, 1, 1)[0] - pw(k + 1, 1, 1)[0], pw(k, 1, 1)[2] - pw(k + 1, 1, 1)[2]), h = Math.min(H(k), H(k + 1));
      for (let q = 0; q < 5; q++) { G.quad(pw(k, q / 5, 1), pw(k + 1, q / 5, 1), pw(k + 1, (q + 1) / 5, 1), pw(k, (q + 1) / 5, 1), mul(q === 0 ? DEEP[k % 3] : BLACK[[0, 1, 0, 2, 0][q]], 0.95 + 0.13 * hsh(k, q)), m); }
      G.quad(pw(k, 0.3, -1), pw(k + 1, 0.3, -1), pw(k + 1, 1, -1), pw(k, 1, -1), BLACK[(k + 2) % 4], m);
      G.quad(pw(k, 1, 1), pw(k + 1, 1, 1), pw(k + 1, 1, -1), pw(k, 1, -1), k % 3 ? SNOW[1] : BLACK[2], [m[0], -9, m[2]]);
      for (let j = 0; j < 3; j++) { const u = (j - 1) * l * 0.34; B2.box(1.2, h - 0.4, u, 1.3, 2.2, l * 0.2, BLACK[(j + k) % 4]); B2.box(1.2, h + 1.8, u, 1.45, 0.35, l * 0.22, SNOW[j]); }
      if (k % 3 === 1) {
        // the bow: a wedge of stone with an iron edge
        const b = 5.2, x0 = 0.5, x1 = 8.8, y1 = h * 0.86;
        for (const s of [-1, 1]) { B2.quad([x0 + 1.8, -4, s * b], [x1 + 1.5, -4, 0], [x1 - 1.2, y1, 0], [x0 - 0.8, y1, s * b * 0.8], mul(BLACK[(k + s + 4) % 4], 1.12), [0, 3, 0]); B2.tri([x0 - 0.8, y1, s * b * 0.8], [x1 - 1.2, y1, 0], [x0 - 1.4, y1 + 1.6, 0], SNOW[(k + 1) % 3], [0, 0, 0]); }
        B2.limb([x1 + 1.5, -4, 0], [x1 - 1.2, y1 + 0.2, 0], 0.55, 0.5, IRON[0], 5);
        for (const s of [-1, 1]) { const q = B2.T([x1 + 1, 0, s * 5.5]); if (!jetNear(q[0], q[2], 6)) { W.heap(K0, q[0], 0, q[2], a + s * 0.5, 1.4 + 0.5 * hsh(k, s), k + s); if (!jetNear(q[0], q[2], 14)) K.solid(q[0], q[2]); } }
      } else if (k % 2) { const q = B2.T([5.5, 0, 0]); if (!jetNear(q[0], q[2], 6)) W.heap(K0, q[0], 0, q[2], a, 1.3 + 0.7 * hsh(k, 2), k); }
      if (k % 5 === 4) yield 0;
    }
    hush();
    for (let a = 0; a < TAU; a += 0.12) if (Math.abs(wrapA(a - thc)) > gap) { const p = pol(a, ro(a) - 3); put(p[0], p[1], 3.6); }
    // ---- towers on the wall; two at the gate, with a lamp and a gate of iron pulled up ----
    const tw = (x, z, b, h, i, o) => {
      o = o || {};
      const y = topY(x, z), F = at(K, x, y, z, o.ry || 0), T = greatSet(K, 'great walltower', x, y, z, Math.atan2(z, x) - Math.PI / 2, [b / 4.2, h / 14.5, b / 4.2]) ? at(greatNul(K), x, y, z, o.ry || 0) : at(W.lit(K), x, y, z, o.ry || 0, 0, 0), n = 8, Rr = q => b * (1.12 - 0.2 * q);
      T.skin([-0.25, 0.2, 0.4, 0.6, 0.8, 1].map((q, k) => T.ring(Rr(Math.max(0, q)), k ? q * h : -5, n, Math.PI / 8)), (k, j) => mul(BLACK[[1, 0, 1, 0, 2][k % 5]], 0.95 + 0.13 * hsh(j, k + i)), null);
      T.skin([T.ring(b * 0.95, h - 0.5, n, Math.PI / 8), T.ring(b * 1.28, h + 0.8, n, Math.PI / 8), T.ring(b * 1.28, h + 2.6, n, Math.PI / 8)], BLACK[2], BLACK[3]);
      T.skin([T.ring(b * 1.5, h + 2.3, n, Math.PI / 8), T.ring(b * 1.46, h + 3.0, n, Math.PI / 8), T.ring(b * 1.02, h + 4.4 + b * 0.24, n, Math.PI / 8), T.ring(b * 0.42, h + 5.0 + b * 0.62, n, Math.PI / 8)], (k, j) => (k === 0 ? WOOD[1] : SNOW[(j + k + i) % 3]), SNOW[0]);
      if (o.fire) { const t = h + 5.0 + b * 0.62; F.skin([T.ring(0.5, t - 0.4, 7), T.ring(0.5, t + 1.6, 7), T.ring(1.5, t + 2.8, 7), T.ring(1.4, t + 3.0, 7)], IRON[1], C('#ff9a32'), 0); const p = T.T([0, t + 2.9, 0]); fireAt(p[0], p[1], p[2], 1.3); }
      for (let k = 0; k < n; k += o.w || 2) { const f = (u, yy, e) => { const a = ((k + 1) / n) * TAU + (k % 2 ? 0 : 0), c = Math.cos(a), s = Math.sin(a), r = b * Math.cos(Math.PI / 8) * (yy > h ? 1.28 : 1.12 - (0.2 * yy) / h) + (e || 0); return [c * r - s * u, yy, s * r + c * u]; }; pane(T, f, 0, h + 1.0, 0.8, 1.2, 1, { frame: BONE[1], m: 2 }); if (h > 12) pane(T, f, 0, h * 0.55, 0.8, 1.5, 1, { frame: BONE[1], m: 2 }); }
      put(x, z, b * 1.3);
    };
    for (const s of [-1, 1]) { const a = thc + s * (gap - 0.02), p = pol(a, ro(a) - 3.6); tw(p[0], p[1], 4.2, 14.5, s + 2, { fire: 1 }); }
    for (let k = 4; k < N; k += 7) { const a = sec(k), p = pol(a, ro(a) - 3.6); tw(p[0], p[1], 3.9, 12.5 + 3 * hsh(k, 2), k); }
    yield 0;
    {
      const a = thc, r = ro(a) - 3.6, p = pol(a, r), y = topY(p[0], p[1]), w = 2 * Math.tan(gap) * r * 0.8, B2 = at(greatSet(K, 'great gatehouse', p[0], y, p[1], thc - Math.PI / 2) ? greatNul(K) : K, p[0], y, p[1], thc), f = (u, yy, e) => [1.6 + (e || 0), yy, -u];
      SUNKY.archWall(B2, f, -w / 2, w / 2, 0, 14, 0, 7.2, 10, 3.2, () => BLACK[0]);
      for (let k = -3; k <= 3; k++) { B2.box(1.2, 14, k * (w / 7), 1.3, 1.8, w / 12, BLACK[(k + 4) % 4]); B2.box(1.2, 15.8, k * (w / 7), 1.45, 0.35, w / 11, SNOW[1]); }
      for (let k = -3; k <= 3; k++) B2.limb([0, 6.4, k * 1.05], [0, 10.2 - Math.abs(k) * 0.4, k * 1.05], 0.17, 0.17, IRON[1], 4);
      for (const yy of [7, 8.4]) B2.limb([0, yy, -3.4], [0, yy, 3.4], 0.15, 0.15, IRON[0], 4);
      for (const s of [-1, 1]) { const q = B2.T([2.6, 6.8, s * 5.2]); W.lantern(K, q[0], q[1], q[2], 2.6, 'amber', 1); limb(G, [q[0], q[1] + 1.3, q[2]], B2.T([1.2, 8.8, s * 5.2]), 0.12, 0.12, IRON[0], 4); }
      lmark(p[0], p[1], 6, 'the gate', 'icegate');
      for (let k = -4; k < 3; k++) { const q = pl(r + k * 3.2, 0); put(q[0], q[1], 3.4); }
    }
    yield 0;
    // ---- the hall in the middle: three roofs on top of each other; and the houses close round it ----
    {
      const p = pl(-R * 0.16, 0), y = topY(p[0], p[1]), T = at(W.lit(K), p[0], y, p[1], thc - Math.PI / 2);
      {
        const T2 = at(greatSet(K, 'great hall', p[0] - ux * 12, y, p[1] - uz * 12, thc - Math.PI / 2) ? greatNul(K) : W.lit(K), p[0] - ux * 12, y, p[1] - uz * 12, thc - Math.PI / 2);
        let yy = -3;
        for (const [w, h] of [[17, 15], [13.5, 9.5], [10, 8.5]]) {
          for (let q = 0; q < 4; q++) T2.skin([W.rnd8(w * (1 - 0.012 * q), w * (1 - 0.012 * q), yy + (h * q) / 4, 1.1), W.rnd8(w * (0.988 - 0.012 * q), w * (0.988 - 0.012 * q), yy + (h * (q + 1)) / 4, 1.1)], (k, j) => mul(BLACK[[1, 0, 1, 2][q]], 0.96 + 0.12 * hsh(j, q)));
          T2.skin([W.rnd8(w * 1.06, w * 1.06, yy + h - 0.3, 1.1), W.rnd8(w * 1.08, w * 1.08, yy + h + 0.5, 1.1)], SNOW[3], SNOW[1]);
          for (let k = 0; k < 4; k++) { const c = [1, 0, -1, 0][k], d = [0, 1, 0, -1][k], f = (u, v, e) => { const r = w * 0.485 + (e || 0); return [c * r - d * u, v, d * r + c * u]; }; for (const u of w > 12 ? [-0.27, 0, 0.27] : [-0.2, 0.2]) pane(T2, f, u * w, yy + h * 0.62, 0.95, 1.8, 1, { frame: BONE[1], m: 2 }); }
          yy += h;
        }
        T2.skin([[10.8, yy + 0.4], [10.4, yy + 1.4], [6.6, yy + 5.2], [1.2, yy + 7.6]].map(q => W.rnd8(q[0], q[0], q[1], q[0] * 0.12)), (k, j) => (k === 0 ? WOOD[1] : SNOW[(j + k) % 3]), SNOW[0]);
        // banners, stiff as boards; a bell that is rung when the ice moves
        for (const s of [-1, 1]) { const f = (u, v) => [s * 4.2 + u, v, 8.75]; T2.quad(f(-1.3, 11), f(1.3, 11), f(1.2, 3), f(-1.2, 3), RED, null); T2.quad(f(-0.5, 9), f(0.5, 9), f(0.5, 5.5), f(-0.5, 5.5), BONE[2], [s * 4.2, 7, 0]); }
        put(p[0] - ux * 12, p[1] - uz * 12, 11);
      }
      W.house(K, p[0], y, p[1], thc - Math.PI / 2, 2.5, 3, { L: 3.9, H: 6.4 });
      put(p[0], p[1], 11);
      void T;
      lmark(p[0], p[1], 10, 'the hall', 'hall');
    }
    homes(26, 1.15, 1.55, { m: 9 });
    yield 0;
    // (the ice that came over the wall, one winter: they have left it there, with a date on it)
    { const a = thc + 2.3, p = pol(a, ro(a) - 9), B2 = at(K, p[0], topY(...p), p[1], a); W.peak(K, p[0], topY(...p), p[1], 4.2, 15, 9, { n: 6 }); void B2; put(p[0], p[1], 5); }
    drifts(8);
  } else if (kind === 'raven') {
    yield 'frost: the raven';
    // ---- the rock: she sits with her back to the wind and looks at whoever comes in. A: +x to the landing ----
    const p0 = pl(-R * 0.26, 0), y0 = topY(p0[0], p0[1]) - 1, A = at(greatSet(K, 'great raven', p0[0], y0, p0[1], thc + 1.12 - Math.PI / 2) ? greatNul(K) : K, p0[0], y0, p0[1], thc + 1.12), n = 12,
      Q = [[-17, 3, 1.5, 1.2], [-13, 7, 5.5, 4], [-8, 12, 8.5, 9], [-2, 17, 10, 13], [4, 22, 9.6, 13], [8, 28, 7.6, 9.5], [9.6, 34, 6.2, 6.6], [11.5, 38, 5.8, 5.6], [15, 38.6, 4.4, 4.6], [17.5, 37.8, 2.7, 3.0]],
      RR = Q.map((q, k) => [...Array(n)].map((_, j) => { const a = (j / n) * TAU + 0.26, up = k < 5 ? 0.25 + 0.1 * k : 0.62, w = 1 + 0.13 * (hsh(j, k + 2) - 0.5); return [q[0] - Math.cos(a) * q[3] * Math.sin(up) * w, Math.max(-3, q[1] + Math.cos(a) * q[3] * Math.cos(up) * w), Math.sin(a) * q[2] * w]; }));
    A.skin(RR, (k, j) => { const c = Math.cos(((j + 0.5) / n) * TAU + 0.26); return c > 0.72 && k < 7 ? SNOW[(j + k) % 3] : mul(BLACK[(j * 3 + k * 2) % 4], 0.92 + 0.2 * hsh(j, k)); }, BLACK[1]);
    // her breast goes down to the ground
    A.skin([[-3, 13, 11.5], [6, 12.6, 10.6], [14, 12.6, 9.4], [21, 11.5, 7.6]].map(([y, f, w], k) => [...Array(9)].map((_, j) => { const a = -1.75 + (j / 8) * 3.5; return [f * Math.cos(a) * (0.95 + 0.12 * hsh(j, k)) + 0.5, y, w * Math.sin(a) * (0.95 + 0.12 * hsh(j, k + 5))]; })), (k, j) => mul(BLACK[(j + k * 3) % 4], j === 8 ? 0.8 : 1 + 0.16 * hsh(j, k)), BLACK[2]);
    // the beak: heavy, a little open; a tuft of icicles under it
    A.skin([[15.5, 42.0, 3.4, 35.6], [21, 41.2, 2.6, 36.2], [27, 38.4, 1.6, 35.2], [31, 34.2, 0.8, 32.6], [32.2, 30.8, 0.12, 30.6]].map(q => [[q[0], q[1], 0], [q[0], lerp(q[1], q[3], 0.45), q[2]], [q[0], q[3], q[2] * 0.6], [q[0], q[3], -q[2] * 0.6], [q[0], lerp(q[1], q[3], 0.45), -q[2]]]), (k, j) => mul(BLACK[(j + k) % 3], j === 0 || j === 4 ? 1.35 : 1.15));
    A.skin([[15.5, 34.4, 2.8, 31.0], [21, 33.9, 1.9, 31.6], [26.5, 32.0, 0.3, 31.4]].map(q => [[q[0], q[1], q[2]], [q[0], q[3], q[2] * 0.5], [q[0], q[3], -q[2] * 0.5], [q[0], q[1], -q[2]]]), BLACK[3]);
    for (let k = 0; k < 7; k++) A.limb([12.5 + k * 0.7, 32.0, (k - 3) * 1.0], [12.8 + k * 0.7, 27.5 - 3 * hsh(k, 3), (k - 3) * 1.05], 0.5, 0.04, ICE[k % 4], 4);
    // her eye: a pane of ice with a lamp behind it; the keeper lives in her head
    for (const s of [-1, 1]) {
      const E = (u, v, o) => [14.2 + u, 39.6 + v, s * (4.95 - 0.16 * u + (o || 0))], el = (r, o, c, g) => { for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, b = ((k + 1) / 8) * TAU; A.tri(E(Math.cos(a) * r, Math.sin(a) * r, o), E(Math.cos(b) * r, Math.sin(b) * r, o), E(0, 0, o + 0.1), c, [12, 39, 0], g); } };
      el(1.9, 0.0, ICE[2]);
      el(1.35, 0.25, C('#ffb347'), K.LG);
      el(0.6, 0.5, BLACK[3]);
      A.limb([12.2, 41.4, s * 5.1], [17, 41.0, s * 3.4], 0.7, 0.35, BLACK[1], 5);
    }
    // wings: three rows of long flat stones, snow in the seams
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const t = k / 6, a = [lerp(5, -7, t), lerp(24, 15.5, t), s * lerp(9.7, 9.9, t)], b = [lerp(-3, -19, t), lerp(9, 3.5, t), s * lerp(11.4, 6.5, t)]; A.limb(a, b, 2.4, 1.1, mul(BLACK[(k + (s > 0 ? 1 : 0)) % 4], 1.12), 4); if (k % 2) A.limb([a[0], a[1] + 1.7, a[2] * 0.97], [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6) + 1.3, lerp(a[2], b[2], 0.6)], 0.9, 0.4, SNOW[k % 3], 4); }
    put(p0[0], p0[1], 15);
    { const q = A.T([-12, 0, 0]); put(q[0], q[2], 8); const e = A.T([11, 0, 0]); put(e[0], e[2], 6); }
    lmark(p0[0], p0[1], 16, 'the Raven', 'raven');
    { const q = A.T([14, 39.6, 0]); K.big(q[0], q[1], q[2], 3.4); }
    yield 0;
    // ---- posts that point the way through the floes, and small ones on every stone ----
    for (let k = 0; k < 8; k++) { const a = thc + 0.4 + (k / 7) * (TAU - 0.8), p = pol(a, rA(a) - 5); if (taken(p[0], p[1], 2)) continue; W.waypost(K, p[0], topY(...p), p[1], 11 + 4 * hsh(k, 3), k); put(p[0], p[1], 2.5); lmark(p[0], p[1], 2.5, 'a post that points the way', 'way' + k); }
    yield 0;
    homes(7, 1.05, 1.3, { m: 5 });
    for (let k = 0; k < 12; k++) { const a = thc + 0.5 + rg() * (TAU - 1), p = pol(a, rA(a) * (0.55 + 0.4 * rg())); if (taken(p[0], p[1], 2)) continue; const y = topY(...p), h = 1.6 + 2.4 * rg(); blob(G, p[0], y + h * 0.3, p[1], 2.0, h, 1.7, BLACK[k % 4], k, 0.25); blob(G, p[0], y + h * 1.1, p[1], 1.3, 0.5, 1.1, SNOW[k % 3], k, 0.12); W.raven(K, p[0] + 0.3, y + h * 1.1 + 0.4, p[1], rg() * TAU, 1.5, k); put(p[0], p[1], 2); }
    for (const q of [[-6, 21.8, 0], [-10, 16, 2], [-1, 26.6, -1], [3, 31, 1.4], [11, 44.6, 0]]) W.raven(K, ...A.T(q), thc + q[2], 1.9, (q[0] + 20) | 0);
    // the table where they are fed, and somebody's notes nailed up: which cry means which way
    { const p = pol(thc - 0.4, rA(thc - 0.4) - 7); if (!taken(p[0], p[1], 1)) { const T = at(K, p[0], topY(...p), p[1], thc - Math.PI / 2); T.box(0, 1.1, 0, 3.6, 0.25, 1.7, PLANK[1]); for (const u of [-1.4, 1.4]) T.box(u, -0.5, 0, 0.3, 1.7, 1.2, WOOD[1]); T.box(0, 1.9, -1.4, 4.2, 2.6, 0.2, PLANK[0]); for (let k = 0; k < 6; k++) T.box(-1.5 + (k % 3) * 1.5, 2.15 + (k > 2 ? 1.2 : 0), -1.22, 1.05, 0.85, 0.08, BONE[k % 3], K.D); for (let k = 0; k < 3; k++) W.raven(K, ...T.T([-1.2 + k * 1.15, 1.35, 0]), k * 1.8, 1.4, k); put(p[0], p[1], 3.4); lmark(p[0], p[1], 3, 'the raven lessons', 'lessons'); } }
    for (let k = 0; k < 24; k++) { const a = thc + 0.62 + ((k + 0.5 * hsh(k, 4)) / 24) * (TAU - 1.24), p = pol(a, rA(a) + 0.5 + 2 * hsh(k, 2)); if (jetNear(p[0], p[1], 6)) continue; if (k % 3 === 0) W.heap(K, p[0], 0, p[1], a, 1.1, k); else { const B2 = at(K, p[0], 0, p[1], k), r = 2.4 + 2 * hsh(k, 6), h = 3 + 5 * hsh(k, 9); B2.skin([[1.1, -3], [0.95, h * 0.4], [0.6, h * 0.85], [0.3, h]].map((q, m) => B2.ring(r * q[0], q[1], 6, m * 0.2)), (m, j) => (m === 2 ? SNOW[j % 3] : BLACK[(j + m + k) % 4]), SNOW[0]); } if (k % 8 === 7) yield 0; }
    drifts(12);
  } else if (kind === 'brow') {
    yield "frost: the giant's forehead";
    // ---- only his brow is above the ice. A: +x to the landing ----
    const c0 = -R * 0.3, o0 = pl(c0, 0), y0 = topY(o0[0], o0[1]) - 1.5, A = at(greatSet(K, 'great jotun', o0[0], y0, o0[1], thc - Math.PI / 2) ? greatNul(K) : K, o0[0], y0, o0[1], thc), n = 22,
      // (how far his face comes out: round, with a ridge at the brows, hollow at the eyes. a: round him, y: how high)
      Rw = 31, Rf = 27,
      prof = y => (y > 21 ? 1.0 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 21) / 27, 2))) : y > 17 ? lerp(0.965, 1.05, (y - 17) / 4) : y > 8 ? lerp(0.9, 0.965, (y - 8) / 9) : 0.95),
      pt = (a, y) => { const r = prof(y), f = Math.cos(a) > 0 ? 1 : 0; return [Math.cos(a) * r * (f ? Rf : Rf * 0.86), y, Math.sin(a) * r * Rw * (0.98 + 0.03 * Math.sin(a * 6 + y))]; },
      Y = [-4, 8, 12.5, 17, 21, 25, 30, 35.5, 40.5, 44.5, 47];
    A.skin(Y.map((y, k) => [...Array(n)].map((_, j) => { const p = pt(((j + (k % 2) * 0.5) / n) * TAU, y); return p; })), (k, j) => { const a = ((j + 0.5) / n) * TAU, fr = Math.cos(a) > 0.1; return k > 7 ? SNOW[(j + k) % 3] : k === 6 || k === 7 ? (hsh(j, k) < 0.5 ? SNOW[1] : ICE[2]) : mul(fr ? ICE[(j + k * 2) % 3] : ICE[(j * 3 + k) % 4], (fr ? 1.0 : 0.94) + 0.07 * (hsh(j, k) - 0.5)); }, SNOW[0]);
    put(o0[0], o0[1], 31);
    lmark(o0[0], o0[1], 30, "the giant's brow", 'brow');
    yield 0;
    hush(A.K !== K);
    // furrows across the forehead: he is dreaming of something
    for (const [y, d, w] of [[26.5, 0, 0.62], [30.5, 0.05, 0.55], [34, -0.03, 0.4]]) for (let k = 0; k < 7; k++) { const e = t => { const a = lerp(-w, w, t) + d, p = pt(a, y + 0.9 * Math.sin(t * Math.PI) + 0.25 * Math.sin(t * 9)); return [p[0] + 0.12, p[1], p[2]]; }; A.limb(e(k / 7), e((k + 1) / 7), 0.42, 0.42, DEEP[k % 3], 4); }
    // the brows: long drifts of snow, icicles at their edge; under them the shut eyes
    for (const s of [-1, 1]) {
      const br = [0.07, 0.24, 0.44, 0.64, 0.82].map((a, k) => { const p = pt(a * s, 21); return [p[0] + [2.4, 3.2, 2.8, 1.8, 0.4][k], 20.2 + [-0.6, 0.6, 1.4, 1.0, -0.8][k], p[2]]; });
      W.tube(G, br.map(p => A.T(p)), 9, t => 2.9 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.2 + 0.72 * t)), 0.7), [SNOW[0], SNOW[1], SNOW[2]], 7, { kn: 0.08, s: 4 + s, tw: 0.3 });
      for (let k = 0; k < 11; k++) { const a = (0.12 + 0.062 * k) * s, p = pt(a, 20); A.limb([p[0] + 2.0, 18.6, p[2]], [p[0] + 2.0, 15.6 - 2.6 * hsh(k, 6), p[2]], 0.55, 0.05, ICE[k % 4], 4); }
      // lids: a big quiet curve, and lashes with frost on them
      const L = [...Array(8)].map((_, k) => { const t = k / 7, a = (0.17 + 0.46 * t) * s; return [a, 11.6 - 2.1 * Math.sin(t * Math.PI)]; }), U = L.map(([a], k) => [a, 12.6 + 3.4 * Math.sin((k / 7) * Math.PI)]);
      const q = (p, o) => { const v = pt(p[0], p[1]); return [v[0] + o, v[1], v[2]]; }, bul = k => 0.5 + 3.0 * Math.sin((k / 7) * Math.PI);
      for (let k = 0; k < 7; k++) { A.quad(q(L[k], bul(k)), q(L[k + 1], bul(k + 1)), q(U[k + 1], 0.4), q(U[k], 0.4), mul(ICE[k % 2 ? 1 : 0], 1.0), [0, 12, 0]); A.quad(q(L[k], bul(k)), q(L[k + 1], bul(k + 1)), q([L[k + 1][0], L[k + 1][1] - 2.4], 0.2), q([L[k][0], L[k][1] - 2.4], 0.2), DEEP[k % 3], [0, 12, 0]); A.limb(q(L[k], bul(k) + 0.1), q(L[k + 1], bul(k + 1) + 0.1), 0.38, 0.38, DEEP[1], 4); }
      for (let k = 1; k < 7; k++) { const p = q(L[k], bul(k)); A.limb(p, [p[0] + 1.7, p[1] - 1.7, p[2] + (k - 3.5) * 0.35 * s], 0.3, 0.05, SNOW[0], 4); }
      // hair: frozen as it fell, down both sides
      for (let k = 0; k < 6; k++) { const a = (1.02 + k * 0.24) * s, P = [40, 32, 22, 11, -1].map((y, m) => { const p = pt(a + 0.05 * Math.sin(m * 2 + k), y); return [p[0] * 1.04 + 1.0 + m * 0.9, y, p[2] * (1.03 + 0.04 * m)]; }); W.tube(G, P.map(p => A.T(p)), 8, t => 2.5 - 0.7 * t + 0.4 * Math.sin(t * 9 + k), [ICE[0], SNOW[1], ICE[1], DEEP[2]], 6, { kn: 0.1, s: k * 7 + s, tw: 0.5 }); }
      yield 0;
    }
    // the bridge of his nose goes down into the beach
    A.skin([[20, 1.6, 2.4], [16, 3.0, 2.6], [10, 5.6, 3.3], [4, 9.2, 4.4], [0.5, 11.5, 5.6], [-3, 11.8, 6]].map(([y, o, w]) => { const f = Rf * prof(y); return [[f - 2, y, -w * 1.25], [f + o, y - 0.3, -w * 0.42], [f + o, y - 0.3, w * 0.42], [f - 2, y, w * 1.25]]; }), (k, j) => mul(j === 1 ? (k < 2 ? SNOW[1] : ICE[2]) : ICE[(j + k) % 2], 1.03));
    { const q = A.T([Rf + 6, 0, 0]); put(q[0], q[2], 7); }
    // where he breathes out, slowly
    K.anim.fount = [...A.T([Rf + 11.5, 1.4, 0]), thc, 5.2];
    yield 0;
    // ---- his fingers, over the edge of the ice on either side ----
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const a = thc + s * (0.62 + k * 0.14), r = rA(a), u = [Math.cos(a), Math.sin(a)], P = [[r - 9, 0.6], [r - 5, 4.6], [r + 1.2, 5.2], [r + 3.6, 1.6], [r + 4.0, -4]].map(q => [u[0] * q[0], q[1] + (q[1] > 0 ? topY(u[0] * (r - 6), u[1] * (r - 6)) * 0.55 : 0), u[1] * q[0]]);
      if (jetNear(P[2][0], P[2][2], 6)) continue;
      W.tube(G, P, 9, t => (2.5 - 0.35 * t) * [1, 1.12, 1.05, 0.85][k], ICE, 7, { kn: 0.05, s: k + 9, tw: 0.1, hue: (c, t) => (t > 0.2 && t < 0.42 ? SNOW[k % 3] : c) });
      const N = at(K, P[3][0], P[3][1] + 0.2, P[3][2], a);
      N.quad([2.2, -2.4, -1.4], [2.2, -2.4, 1.4], [1.9, 1.4, 1.2], [1.9, 1.4, -1.2], DEEP[2], [0, 0, 0]);
      put(P[0][0], P[0][2], 3.5); put(P[1][0], P[1][2], 3.5);
      if (!jetNear(P[3][0], P[3][2], 14)) K.solid(P[3][0], P[3][2]);
      if (s > 0 && k === 1) lmark(P[1][0], P[1][2], 5, 'the fingers', 'fingers');
    }
    hush();
    // ---- no fires: the rack where you leave your lamp, all of them out; a board; buckets of snow ----
    {
      let da = 0.34, p = pol(thc + da, rA(thc + da) - 6);
      if (jetNear(p[0], p[1], 6)) { da = -0.34; p = pol(thc + da, rA(thc + da) - 6); }
      const T = at(K, p[0], topY(...p), p[1], thc - Math.PI / 2 + da);
      for (const u of [-3.2, 0, 3.2]) T.limb([u, -1, 0], [u, 3.6, 0], 0.2, 0.17, WOOD[1], 5);
      for (const yy of [3.4, 2.0]) { T.limb([-3.7, yy, 0], [3.7, yy, 0], 0.14, 0.14, PLANK[1], 4); for (let k = 0; k < 7; k++) { const u = -3 + k; if (hsh(k, yy) < 0.2) continue; T.skin([T.ring(0.26, yy - 1.05, 5, 0, u, 0.15), T.ring(0.3, yy - 0.6, 5, 0, u, 0.15), T.ring(0.08, yy - 0.3, 5, 0, u, 0.15)], (q, j) => (q ? IRON[0] : j % 2 ? BLACK[2] : IRON[2]), IRON[0], K.D); } }
      T.box(0, 4.0, 0, 5.4, 2.6, 0.25, BONE[1]);
      // (on the board: a flame, crossed out)
      T.tri([-0.65, 4.45, 0.2], [0.65, 4.45, 0.2], [0.1, 6.3, 0.2], C('#e08a3a'), [0, 5, -1]);
      T.limb([-1.4, 4.4, 0.26], [1.4, 6.3, 0.26], 0.16, 0.16, RED, 4);
      for (const u of [-4.6, 4.7]) { T.skin([T.ring(0.55, -0.4, 7, 0, u, 0.4), T.ring(0.7, 0.9, 7, 0, u, 0.4)], PLANK[0], SNOW[0]); const b = T.T([u, 1.0, 0.4]); blob(K.D, b[0], b[1], b[2], 0.6, 0.35, 0.6, SNOW[0], 2, 0.1); }
      put(p[0], p[1], 5);
      lmark(p[0], p[1], 4, 'where you leave your lamp', 'nofire');
    }
    yield* shore(22, 8, { peaks: 1 });
    drifts(16);
  } else if (kind === 'bay') {
    yield 'frost: the bay that froze';
    // ---- a ring of ice, open at the landing by a boat's width. Teeth along the top ----
    const N = 30, gap = 0.5, sec = k => thc + gap + (k / N) * (TAU - 2 * gap), hh = k => (19 - 7 * Math.pow(Math.abs((k / N) * 2 - 1), 3)) * (0.72 + 0.56 * hsh(k, 5)), ro = a => rA(a) + 1.0, ri = a => R * 0.6 * (1 + 0.06 * Math.sin(a * 3 + 1)), m = 5,
      wall = (k, q, side) => { const a = sec(k), h = hh(k), t = q / m, w = 0.9 * (hsh(q, k) - 0.5), r = side > 0 ? ro(a) - 5 * t + w : ri(a) + 3.4 * t + w, p = pol(a, r); return [p[0], lerp(-3, h, t), p[1]]; },
      mid = k => { const a = sec(k + 0.5), p = pol(a, (ro(a) + ri(a)) / 2); return [p[0], 7, p[1]]; };
    hush(greatSet(K, 'great iceshore', 0, 0, 0, thc - Math.PI / 2));
    for (let k = 0; k < N; k++) {
      for (const s of [1, -1]) for (let q = 0; q < m; q++) G.quad(wall(k, q, s), wall(k + 1, q, s), wall(k + 1, q + 1, s), wall(k, q + 1, s), mul(q === 0 ? DEEP[k % 3] : q === m - 1 ? SNOW[(k + 1) % 4] : ICE[(k * 3 + q) % 4], 0.93 + 0.12 * hsh(k, q + s)), mid(k));
      G.quad(wall(k, m, 1), wall(k + 1, m, 1), wall(k + 1, m, -1), wall(k, m, -1), SNOW[k % 3], [mid(k)[0], -40, mid(k)[2]]);
      if (k % 6 === 5) yield 0;
    }
    for (const k of [0, N]) for (let q = 0; q < m; q++) G.quad(wall(k, q, 1), wall(k, q, -1), wall(k, q + 1, -1), wall(k, q + 1, 1), ICE[q % 4], mid(k ? N - 1 : 0));
    for (let k = 0; k < N; k++) { const p = mid(k); put(p[0], p[2], 6.5); }
    // the two horns: they lean to each other over the way in
    for (const s of [-1, 1]) {
      const a = thc + s * (gap + 0.03), p = pol(a, (ro(a) + ri(a)) / 2), q = pol(thc + s * 0.17, rA(thc) * 0.93);
      W.tube(G, [[p[0], -3, p[1]], [p[0], 11, p[1]], [lerp(p[0], q[0], 0.35), 20, lerp(p[1], q[1], 0.35)], [lerp(p[0], q[0], 0.95), 25 + s, lerp(p[1], q[1], 0.95)]], 9, t => 5.2 - 4.7 * Math.pow(t, 1.1), ICE, 7, { kn: 0.13, s: 6 + s, tw: 0.4, hue: (c, t) => (t > 0.5 && t < 0.8 ? SNOW[1] : c) });
      put(p[0], p[1], 6);
      if (s > 0) lmark(p[0], p[1], 7, 'the horns', 'horns');
    }
    yield 0;
    hush();
    // ---- the bay: a floor of ice, plates that fit each other, dark water in the seams ----
    const yl = topY(0, 0) + 0.25, nn = 26;
    for (let k = 0; k < nn; k++) { const a = (k / nn) * TAU, b = ((k + 1) / nn) * TAU, e = t => { const o = Math.abs(wrapA(t - thc)) < gap ? Math.min(rA(t) - 3, ri(t) * 1.3) : ri(t) * 1.06, p = pol(t, o); return [p[0], yl, p[1]]; }; G.tri(e(a), e(b), [0, yl, 0], C('#6fa9c2'), [0, -9, 0]); }
    { const g = 6.4; let i = 0; for (let q = -7; q <= 7; q++) for (let p = -7; p <= 7; p++) { const x = (p + (q & 1) * 0.5) * g + (hsh(p, q) - 0.5) * 1.2, z = q * g * 0.87 + (hsh(q, p) - 0.5) * 1.2, a = Math.atan2(z, x), lim = Math.abs(wrapA(a - thc)) < gap ? rA(a) - 5 : ri(a) - 0.5; if (Math.hypot(x, z) > lim || jetNear(x, z, 3)) continue; const T = at(K, x, yl, z, hsh(i, 2)), r = 3.55; T.skin([T.ring(r, -0.2, 6, 0.5), T.ring(r * 0.97, 0.3, 6, 0.5)].map(L => L.map((v, j) => [v[0] * (0.9 + 0.14 * hsh(j, i)), v[1], v[2] * (0.9 + 0.14 * hsh(j + 3, i))])), DEEP[2], [SNOW[1], ICE[2], SNOW[0], ICE[0]][i % 4]); i++; } }
    yield 0;
    // ---- the ship. She came in for one night ----
    {
      const p = pl(-4, 3), A = W.ship(great('great stayed') && seaSet(K, 'great stayed', [], p[0], yl - 1.2, p[1], thc + 2.2, 1, 1, 1, 0.03, 0.13) ? greatNul(K) : K, p[0], yl - 1.2, p[1], thc + 2.2, 1.12, 0.03, 0.13);
      for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, q = A.T([Math.cos(a) * 13.5, 0, Math.sin(a) * 6.8]); W.peak(K, q[0], yl, q[2], 2.0, 2.4 + 2.2 * hsh(k, 3), k, { n: 5 }); }
      put(p[0], p[1], 9);
      for (const u of [-10, 10]) { const q = A.T([u, 0, 0]); put(q[0], q[2], 6); }
      W.socks(K, A.masts[0].map((v, j) => (j === 1 ? v - 14 : v)), A.masts[1].map((v, j) => (j === 1 ? v - 15 : v)), 1, 3, 1.1);
      // a stair up to the rail, a stove pipe, a flag that has given up
      const T = A.T([-1, 0, 9.5]), S = A.T([-1, 5.6, 4.4]);
      for (let k = 0; k < 9; k++) { const t = k / 9, q = [0, 1, 2].map(j => lerp(j === 1 ? yl : T[j], S[j], t)); G.box(q[0], q[1], q[2], 1.9, 0.3, 1.9, PLANK[k % 3], thc + 2.2); }
      const c = A.T([-7.5, 8.6, 1.4]); limb(G, c, [c[0], c[1] + 3.2, c[2]], 0.4, 0.4, IRON[0], 6); K.smoke.push([c[0], c[1] + 3.6, c[2]]);
      const M = A.masts[1]; G.quad(M, [M[0], M[1] - 1.7, M[2]], [M[0] + 0.7, M[1] - 3.6, M[2] + 0.5], [M[0] + 1.0, M[1] - 1.2, M[2] + 0.7], RED, null);
      lmark(p[0], p[1], 10, 'the ship that stayed', 'stayed');
    }
    yield 0;
    // ---- huts on the ice, a hole with a man's stool beside it, the saw that keeps the way in open ----
    homes(8, 0.95, 1.15, { m: 6, ok: (x, z) => Math.hypot(x, z) < R * 0.5 || Math.abs(wrapA(Math.atan2(z, x) - thc)) < gap });
    for (let k = 0; k < 3; k++) { const p = pl(R * 0.2 + k * 4, k % 2 ? 11 : -12); if (taken(p[0], p[1], 1.5)) continue; const T = at(K, p[0], yl + 0.3, p[1], k); for (let j = 0; j < 7; j++) { const a = (j / 7) * TAU, b = ((j + 1) / 7) * TAU; T.tri([Math.cos(a) * 1.3, 0.06, Math.sin(a) * 1.3], [Math.cos(b) * 1.3, 0.06, Math.sin(b) * 1.3], [0, 0.06, 0], C('#1f3f58'), [0, -9, 0]); } T.box(2.2, 0, 0, 0.9, 0.8, 0.9, PLANK[k]); T.limb([1.9, 0.2, 0.7], [0.2, 2.4, 0.1], 0.08, 0.04, WOOD[2], 4); T.box(2.4, 0, 1.6, 0.8, 0.6, 0.8, DOOR[k]); put(p[0], p[1], 3); }
    { const a = thc + 0.3, p = pol(a, rA(a) - 8); if (!taken(p[0], p[1], 1)) { const T = at(K, p[0], topY(...p), p[1], a); for (const s of [-1, 1]) T.limb([s * 2.4, -1, 0], [0, 6.4, 0], 0.3, 0.24, WOOD[1], 5); T.limb([0, 6.2, 0], [0.4, 0.4, 0.2], 0.09, 0.09, ROPE, 3); T.skin([[0.4, 4.2], [0.4, -0.5]].map(q => [[q[0] - 0.5, q[1], 0.2], [q[0], q[1], 0.28], [q[0] + 0.5, q[1], 0.2], [q[0], q[1], 0.12]]), IRON[2]); for (let k = 0; k < 6; k++) T.tri([0.9, k * 0.75 - 0.3, 0.2], [0.9, k * 0.75 + 0.45, 0.2], [1.45, k * 0.75, 0.2], IRON[2], null); put(p[0], p[1], 3.4); lmark(p[0], p[1], 3, 'the ice saw', 'icesaw'); } }
    yield* shore(18, 9);
  } else if (kind === 'stove') {
    yield 'frost: the stove';
    // ---- the stove, as tall as a church. A: +z to the landing (it looks at you) ----
    hush(greatSet(K, 'great stove', ...(p => [p[0], topY(p[0], p[1]), p[1]])(pl(-R * 0.14, 0)), thc - Math.PI / 2));
    const p0 = pl(-R * 0.14, 0), y0 = topY(p0[0], p0[1]), A = at(K, p0[0], y0, p0[1], thc - Math.PI / 2), n = 12, ST = [IRON[0], IRON[2], IRON[1]],
      B = [[1.4, 7.4], [2.2, 8.4], [3.0, 8.2], [3.8, 7.2], [8, 8.6], [12, 8.2], [15, 6.6], [16, 7.6], [17, 7.6], [17.6, 6.2], [20, 5.0], [21, 5.6], [21.8, 3.0], [22.4, 2.6]];
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; W.tube(G, [[Math.cos(a) * 6, 2.4, Math.sin(a) * 6], [Math.cos(a) * 8.2, 1.4, Math.sin(a) * 8.2], [Math.cos(a) * 7.8, 0, Math.sin(a) * 7.8], [Math.cos(a) * 9.6, -0.8, Math.sin(a) * 9.6]].map(p => A.T(p)), 6, t => 1.3 - 0.4 * t, IRON, 6, { kn: 0.03, tw: 0 }); }
    A.skin(B.map(([y, r]) => A.ring(r, y, n, Math.PI / n)), (k, j) => mul(k === 2 || k === 7 || k === 10 ? C('#c08a3a') : ST[k < 4 ? 2 : 0], 1.08 + 0.22 * hsh(j, k) + (j % 3 ? 0 : 0.12)), IRON[1]);
    // the door: a grate with the whole fire behind it; a tray, a handle of brass, a small window above
    const f = (u, yy, e) => [u, yy, 8.35 + (e || 0) - 0.02 * u * u];
    { const L = archLine(9.2, 7.4, 6); for (let k = 0; k < L.length - 1; k++) A.limb(f(L[k][0], 4.2 + L[k][1], 0.2), f(L[k + 1][0], 4.2 + L[k + 1][1], 0.2), 0.55, 0.55, C('#c08a3a'), 5); A.limb(f(-4.6, 4.2, 0.2), f(4.6, 4.2, 0.2), 0.55, 0.55, C('#c08a3a'), 5); }
    EMBERY.fire(A, (u, yy, e) => f(u, 4.3 + yy, (e || 0) + 0.15), 8.6, 7.0);
    for (let k = -3; k <= 3; k++) A.limb(f(k * 1.2, 4.3, 0.7), f(k * 1.2, 4.3 + 7 * Math.sqrt(Math.max(0.1, 1 - Math.pow(k / 3.9, 2))) - 0.2, 0.7), 0.2, 0.2, IRON[1], 5);
    A.limb(f(-4.2, 7.2, 0.75), f(4.2, 7.2, 0.75), 0.2, 0.2, IRON[1], 5);
    A.box(0, 2.6, 9.6, 8.5, 0.6, 3.4, IRON[2]);
    A.limb([6.6, 7.4, 7.2], [7.8, 9.8, 7.6], 0.3, 0.3, C('#dfb25c'), 5);
    { const q = A.T([0, 7.4, 9]); K.big(q[0], q[1], q[2], 6); }
    // the pipe: up, a bend, and up again, held by wires; smoke all day and all night
    { const P = [[0, 21, 0], [0, 27.5, 0], [0.6, 29.6, 0], [3.2, 31, 0], [6, 32.4, 0], [6.6, 34.6, 0], [6.6, 43, 0]]; W.tube(G, P.map(p => A.T(p)), 14, () => 1.55, IRON, 8, { kn: 0.03, tw: 0 }); for (const [q, y] of [[0, 24.5], [6.6, 38]]) A.skin([A.ring(1.95, y, 8, 0, q, 0), A.ring(1.95, y + 0.7, 8, 0, q, 0)], C('#c08a3a'), IRON[0]); A.skin([A.ring(2.6, 43.6, 8, 0, 6.6, 0), A.ring(2.4, 44.2, 8, 0, 6.6, 0), A.ring(0.3, 46, 8, 0, 6.6, 0)], SNOW[1], SNOW[0]); for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; A.limb([6.6, 40, 0], [6.6 + Math.cos(a) * 14, 14 - 14, Math.sin(a) * 14], 0.08, 0.08, IRON[2], 3); } const s = A.T([6.6, 46.5, 0]); K.smoke.push([s[0], s[1], s[2], 3.6], [s[0], s[1], s[2], 2.4]); }
    // a kettle and a pan on top: somebody uses the thing
    A.skin([A.ring(1.2, 21.4, 8, 0, -3.4, 0.6), A.ring(1.5, 22.6, 8, 0, -3.4, 0.6), A.ring(0.5, 23.6, 8, 0, -3.4, 0.6)], COPPER[1], COPPER[3]);
    hush();
    put(p0[0], p0[1], 13.5);
    for (const u of [16, 24, 32]) { const q = pl(-R * 0.14 + u, 0); put(q[0], q[1], 8); } // (nobody builds in front of it)
    lmark(p0[0], p0[1], 11, 'the stove', 'stove');
    yield 0;
    // ---- where it is warm the ground is bare, and there is grass, with flowers in it ----
    { const nn = 24, GR = ['#7f9a4e', '#6c8a44', '#90a858'].map(C); for (const [r0, r1, k0] of [[0, 9, 0], [9, 15, 1], [15, 19.5, 2]]) for (let k = 0; k < nn; k++) { const a = (k / nn) * TAU, b = ((k + 1) / nn) * TAU, w = (t, r) => r * (r > 16 ? 1 + 0.12 * Math.sin(t * 5) + 0.07 * Math.sin(t * 11) : 1), q = (t, r) => { const x = p0[0] + Math.cos(t) * w(t, r), z = p0[1] + Math.sin(t) * w(t, r); return [x, topY(x, z) + 0.14, z]; }; const c = q(a, r1); if (!dry(c[0], c[2], 3)) continue; G.quad(q(a, r0), q(b, r0), q(b, r1), q(a, r1), k0 === 2 && hsh(k, 2) < 0.4 ? C('#8a7a5a') : GR[(k + k0) % 3], [p0[0], -90, p0[1]]); } for (let k = 0; k < 46; k++) { const a = rg() * TAU, r = 11 + 7 * rg(), x = p0[0] + Math.cos(a) * r, z = p0[1] + Math.sin(a) * r; if (!dry(x, z, 4)) continue; blob(K.D, x, topY(x, z) + 0.5, z, 0.32, 0.3, 0.32, [C('#e8c84a'), C('#e07a5a'), C('#f3ecd8'), C('#b48ac0')][k % 4], k, 0.1); K.limb(K.D, [x, topY(x, z), z], [x, topY(x, z) + 0.4, z], 0.05, 0.05, GR[1], 3); } }
    // chairs round it, all facing the door; boots; seals that have found out
    for (let k = 0; k < 7; k++) { const a = -1.0 + (k / 6) * 2.0, q = A.T([Math.sin(a) * 15.5, 0, Math.cos(a) * 15.5]); if (!dry(q[0], q[2], 4) || jetNear(q[0], q[2], 3)) continue; const T = at(K, q[0], topY(q[0], q[2]), q[2], thc - Math.PI / 2 - a + Math.PI); if (k % 2) { T.box(0, 0.7, 0, 1.4, 0.2, 1.3, PLANK[k % 3]); T.box(0, 0.7, -0.65, 1.4, 1.9, 0.18, DOOR[k % 4]); for (const u of [-0.55, 0.55]) for (const w of [-0.5, 0.5]) T.limb([u, 0, w], [u, 0.8, w], 0.09, 0.09, WOOD[1], 3); } else W.seal(K, q[0], topY(q[0], q[2]), q[2], thc + Math.PI - a, 1.35, k); }
    // ---- the station: two long roofs that lean against its warm sides; the rest close by ----
    for (const s of [-1, 1]) { const q = A.T([s * 15.5, 0, -7]); if (dry(q[0], q[2], 4)) { W.house(K, q[0], topY(q[0], q[2]), q[2], thc - Math.PI / 2 + s * 0.35, 1.7, s + 3, { L: 4.4, cold: 1 }); put(q[0], q[2], 7); } }
    homes(10, 1.05, 1.35, { m: 5, ok: (x, z) => Math.hypot(x - p0[0], z - p0[1]) > 20 && Math.abs(wrapA(Math.atan2(z - p0[1], x - p0[0]) - thc)) > 0.95 });
    // skins on frames
    for (let k = 0; k < 6; k++) { const a = thc + 0.55 + k * 0.95, p = pol(a, rA(a) - 5); if (taken(p[0], p[1], 2)) continue; const T = at(K, p[0], topY(...p), p[1], a + Math.PI / 2); for (const u of [-1.7, 1.7]) T.limb([u, -0.5, 0], [u, 3.6, -0.4], 0.14, 0.12, WOOD[1], 4); for (const y of [0.7, 3.4]) T.limb([-1.9, y, -0.1], [1.9, y, -0.1], 0.11, 0.11, WOOD[2], 4); const P = [[0, 0.9], [1.2, 1.1], [0.95, 2], [1.25, 3.0], [0, 3.2], [-1.25, 3.0], [-0.95, 2], [-1.2, 1.1]]; for (const e of [-0.02, 0.1]) for (let j = 0; j < 8; j++) { const c = P[(j + 1) % 8]; T.tri([P[j][0], P[j][1], e], [c[0], c[1], e], [0, 2, e], FUR[k % 4], [0, 2, e > 0 ? -1 : 1]); } put(p[0], p[1], 2.6); }
    yield* shore(22, 7);
    for (let k = 0; k < 8; k++) { const a = thc + 0.45 + k * 0.7, p = pol(a, rA(a) - 2.5); if (!taken(p[0], p[1], 0.5)) W.seal(K, p[0], topY(...p), p[1], k * 1.3, 1.25, k); }
    drifts(12);
  } else if (kind === 'quarry') {
    yield 'frost: the ice quarry';
    // ---- what is left of the glacier: blocks on a grid, as high as they have not cut it yet. A: +x to the landing ----
    const p0 = pl(-R * 0.3, 0), y0 = topY(p0[0], p0[1]) - 0.5, A = at(K, p0[0], y0, p0[1], thc), g = 5.6, hb = 4.7, M = 5,
      H = (i, j) => { const x = i * g, z = j * g, q = A.T([x, 0, z]); if (!dry(q[0], q[2], 4.5) || Math.hypot(x, z) > 27) return 0; const d = Math.hypot(x + 9, z * 0.9) / 27, v = 7.0 * (1 - d * d) * (x > -2 ? 0.6 : 1) + 0.9 * (hsh(i, j) - 0.5) + (z > 5 ? 0.9 : 0) - (x > 2 && Math.abs(z) < 7 ? 2.4 : 0); return Math.max(0, Math.round(v)); };
    const T0 = [], A1 = greatSet(K, 'great icecut', p0[0], y0, p0[1], thc - Math.PI / 2) ? at(greatNul(K), p0[0], y0, p0[1], thc) : A;
    for (let i = -M; i <= M; i++) for (let j = -M; j <= M; j++) {
      const h = H(i, j);
      if (!h) continue;
      const x = i * g, z = j * g, w = g * 0.485, top = h * hb;
      T0.push([x, z, top, i, j, h]);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const l = H(i + di, j + dj);
        for (let k = l; k < h; k++) { const a = k * hb + (k ? 0.12 : -3), b = (k + 1) * hb - 0.12, o = w * (1 - 0.02 * hsh(i + k, j)), P = (s, y) => [x + di * o + (di ? 0 : s * w), y, z + dj * o + (dj ? 0 : s * w)]; A1.quad(P(-1, a), P(1, a), P(1, b), P(-1, b), [0, 1, 2].map(c => lerp(DEEP[2][c], ICE[(i + j + 40) % 3][c], clamp(0.25 + k * 0.2, 0, 1)) * (0.96 + 0.07 * hsh(i + di, j + k + dj))), [x, (a + b) / 2, z]); if (k < h - 1) A1.quad(P(-1, b), P(1, b), [P(1, 0)[0] + di * 0.1 - di * 0.3, b + 0.24, P(1, 0)[2] - dj * 0.3], [P(-1, 0)[0] - di * 0.3, b + 0.24, P(-1, 0)[2] - dj * 0.3], DEEP[1], [x, -99, z]); }
      }
      A1.quad([x - w, top - 0.12, z - w], [x + w, top - 0.12, z - w], [x + w, top - 0.12, z + w], [x - w, top - 0.12, z + w], h > 5 || hsh(i, j + 9) < 0.45 ? SNOW[(i + j + 20) % 3] : ICE[2], [x, -99, z]);
      const q = A.T([x, 0, z]);
      put(q[0], q[2], 3.2);
    }
    lmark(p0[0], p0[1], 20, 'the cut ice', 'cutice');
    for (let k = 0; k < 6; k++) { const q = A.T([-17 - 4 * hsh(k, 2), 0, (k - 2.5) * 8]); if (dry(q[0], q[2], 1)) W.peak(K, q[0], y0, q[2], 6 + 2 * hsh(k, 4), 24 + 13 * hsh(k, 7), k + 2, { n: 6 }); } // (the glacier behind, as it was)
    yield 0;
    // something in one of the blocks, in front, at eye height: a big dark shape with an eye. Nobody wants to be the one to cut it out
    {
      const e = T0.filter(t => t[5] >= 1 && t[5] <= 4 && Math.abs(t[4]) <= 4 && t[4] !== 0).sort((a, b) => b[0] + b[2] * 0.4 - a[0] - a[2] * 0.4)[0];
      if (e) { const x = e[0] + g * 0.5, y = Math.max(0.6, e[2] - hb), z = e[1], P = (u, v) => [x + 0.06, y + v, z + u]; A.quad(P(-g * 0.44, 0.3), P(g * 0.44, 0.3), P(g * 0.44, hb - 0.5), P(-g * 0.44, hb - 0.5), ICE[2], [0, y, z]); const F = [[-1.7, 1.7], [-0.8, 2.6], [0.6, 2.5], [1.2, 1.9], [1.9, 2.7], [1.8, 0.9], [1.2, 1.5], [0.4, 0.9], [-0.9, 0.9]].map(q => { const v = P(q[0], q[1]); v[0] += 0.08; return v; }), c = P(-0.1, 1.7); c[0] += 0.1; for (let k = 0; k < F.length; k++) A.tri(F[k], F[(k + 1) % F.length], c, HIDE[k % 2], [0, y, z]); const E = P(-1.0, 1.95); A.box(E[0] + 0.12, E[1] - 0.12, E[2], 0.06, 0.26, 0.26, BONE[2]); const q = A.T([x, 0, z]); lmark(q[0], q[2], 4, 'the one nobody cuts', 'inice'); }
    }
    // ---- the crane on the edge, a block in its tongs ----
    {
      const t = T0.filter(q => q[5] >= 4 && q[4] < 0).sort((a, b) => b[0] - a[0] || b[2] - a[2])[0] || T0[0], C2 = [t[0], t[2], t[1]], T1 = at(K, ...A.T(C2), thc - 1.15), T = greatSet(K, 'great icecrane', ...A.T(C2), thc - 1.15) ? at(greatNul(K), ...A.T(C2), thc - 1.15) : T1, h = 17;
      T.limb([0, -1, 0], [0, h, 0], 0.75, 0.55, WOOD[1], 6);
      for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.8; T.limb([Math.cos(a) * 2.2, -0.2, Math.sin(a) * 2.2], [0, 6.5, 0], 0.35, 0.3, WOOD[2], 5); }
      T.limb([-6, h - 4.5, 0], [17, h + 3, 0], 0.62, 0.42, WOOD[0], 6);
      T.limb([0, h + 2.6, 0], [16.4, h + 2.9, 0], 0.11, 0.11, ROPE, 3);
      T.limb([0, h, 0], [0, h + 2.8, 0], 0.4, 0.3, WOOD[2], 5);
      T.box(-6, h - 7.6, 0, 3, 3.4, 3, BLACK[1]);
      T.limb([16.4, h + 2.8, 0], [16.4, h - 6, 0], 0.12, 0.12, ROPE, 3);
      for (const s of [-1, 1]) { T.limb([16.4, h - 6, 0], [16.4 + s * 2.3, h - 8, 0], 0.22, 0.2, IRON[0], 5); T.limb([16.4 + s * 2.3, h - 8, 0], [16.4 + s * 1.8, h - 10, 0], 0.2, 0.16, IRON[0], 5); }
      W.slab(T1, 16.4, h - 12.4, 0, 3.8, 3.6, 3.8, 2, { bare: 1 });
      const q = A.T(C2);
      lmark(q[0], q[2], 5, 'the crane', 'crane');
    }
    yield 0;
    // ---- the slide: down through the cut to the quay, water frozen on it, blocks on their way ----
    {
      const e = rA(thc) - 6, a0 = A.T([3, 8.5, 0]), a1 = pl(e, -4), y1 = topY(...a1) + 0.7, P = t => [lerp(a0[0], a1[0], t), lerp(a0[1], y1, Math.pow(t, 0.8)), lerp(a0[2], a1[1], t)], l = Math.hypot(a1[0] - a0[0], a1[1] - a0[2]), dx = -(a1[1] - a0[2]) / l, dz = (a1[0] - a0[0]) / l, w = 2.3, m = 9;
      for (let k = 0; k < m; k++) { const p = P(k / m), q = P((k + 1) / m), s = (v, u, up) => [v[0] + dx * u, v[1] + (up || 0), v[2] + dz * u]; G.quad(s(p, -w), s(p, w), s(q, w), s(q, -w), k % 2 ? ICE[2] : ICE[0], [p[0], -99, p[2]]); for (const e2 of [-1, 1]) { limb(G, s(p, e2 * w, 0.35), s(q, e2 * w, 0.35), 0.34, 0.34, PLANK[k % 3], 4); limb(G, s(p, e2 * w, 0), [p[0] + dx * e2 * w, topY(p[0], p[2]) - 1, p[2] + dz * e2 * w], 0.24, 0.24, WOOD[1], 4); } put(p[0], p[2], 3); }
      for (const t of [0.25, 0.6]) { const p = P(t); W.slab(at(K, p[0], p[1], p[2], Math.atan2(a1[1] - a0[2], a1[0] - a0[0]), 0, 0), 0, 0.05, 0, 3.2, 2.8, 3.2, t > 0.3 ? 1 : 0, { bare: 1 }); }
    }
    // ---- blocks waiting for a ship, in straw; saws; a sledge ----
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const a = thc + s * (0.36 + 0.1 * (k % 3)), p = pol(a, rA(a) - 5.5 - 3.6 * Math.floor(k / 3)); if (jetNear(p[0], p[1], 4) || taken(p[0], p[1], 0.8)) continue; const y = topY(...p), T = at(K, p[0], y, p[1], a); T.box(0, -0.4, 0, 3.7, 0.6, 3.7, C('#d2b066')); W.slab(T, 0, 0.2, 0, 3.1, 2.8, 3.1, k, { bare: 1 }); if (k % 3 === 1) { T.box(0, 2.9, 0, 3.4, 0.35, 3.4, C('#c9a45a')); W.slab(T, 0.2, 3.2, 0.1, 2.9, 2.6, 2.9, k + 1, { bare: 1 }); } put(p[0], p[1], 1.7); }
    for (let k = 0; k < 3; k++) { const a = thc + 0.75 + k * 0.5, p = pol(a, rA(a) - 5); if (taken(p[0], p[1], 2)) continue; const T = at(K, p[0], topY(...p), p[1], a + 1.2); for (const u of [-2, 2]) for (const s of [-1, 1]) T.limb([u, -0.3, s * 0.9], [u, 2.0, 0], 0.13, 0.12, WOOD[1], 4); T.limb([-2.4, 2, 0], [2.4, 2, 0], 0.14, 0.14, WOOD[2], 4); for (let j = 0; j < 3; j++) { T.quad([-1.6 + j * 1.5, 2.1, 0.2], [-1.1 + j * 1.5, 2.1, 0.2], [-1.2 + j * 1.5, -0.1, 0.8], [-1.5 + j * 1.5, -0.1, 0.8], IRON[2], null); T.limb([-1.7 + j * 1.5, 2.2, 0.2], [-1.0 + j * 1.5, 2.2, 0.2], 0.11, 0.11, DOOR[j], 4); } put(p[0], p[1], 3); }
    homes(8, 1.05, 1.3, { m: 5 });
    yield* shore(20, 7);
    drifts(8);
  } else if (kind === 'kettle') {
    yield 'frost: the last kettle';
    // ---- three masts tied together, a chain, and the kettle over its fire ----
    hush(greatSet(K, 'great kettle', ...(p => [p[0], topY(p[0], p[1]), p[1]])(pl(-R * 0.12, 0)), thc - Math.PI / 2));
    const p0 = pl(-R * 0.12, 0), y0 = topY(p0[0], p0[1]), A = at(K, p0[0], y0, p0[1], thc - Math.PI / 2), n = 14, top = 38, ky = 8.5, s = 1.0;
    const LEG = [0, 1, 2].map(k => { const a = (k / 3) * TAU + 0.52 + Math.PI; return [Math.cos(a) * 16, -2, Math.sin(a) * 16]; });
    for (const [k, l] of LEG.entries()) { A.limb(l, [-l[0] * 0.09, top + 2.5, -l[2] * 0.09], 1.0, 0.55, WOOD[k], 7); A.skin([A.ring(1.7, -1, 7, 0, l[0], l[2]), A.ring(1.4, 1.2, 7, 0, l[0] * 0.98, l[2] * 0.98)], BLACK[k], SNOW[1]); const q = A.T([l[0], 0, l[2]]); put(q[0], q[2], 2); }
    A.skin([A.ring(1.7, top - 3, 8), A.ring(1.9, top - 2, 8), A.ring(1.7, top - 1, 8)], ROPE, ROPE);
    { const a = A.T([0, top - 2, 0]), b = A.T([0, ky + 17.2, 0]); MURKY.chain(K, a, b, 0, 1.5); }
    // the kettle: copper, black below, a dent, a patch
    const KB = [[0, 5.6], [0.8, 7.6], [3.2, 9.0], [6, 9.0], [8.6, 7.7], [10.4, 5.4], [10.9, 5.6], [11.4, 5.3], [12.4, 3.0], [12.9, 0.9]];
    A.skin(KB.map(([y, r]) => A.ring(r * s, ky + y * s, n)), (k, j) => mul(k < 2 ? (k ? COPPER[2] : IRON[1]) : k === 6 ? COPPER[3] : j === 9 && k === 3 ? C('#8a94a0') : COPPER[(j + (k > 4 ? 1 : 0)) % 3], 1.0 + 0.1 * hsh(j, k)), COPPER[3]);
    A.skin([A.ring(6.2, ky + 0.0, n), A.ring(5.6, ky - 0.05, n)], IRON[1]);
    { const c = A.T([0, ky, 0]); for (let j = 0; j < n; j++) { const q = A.ring(5.6, ky, n); A.tri(q[j], q[(j + 1) % n], [0, ky, 0], IRON[1], [0, ky + 5, 0]); } void c; }
    { const c = A.T([0, ky + 13.6, 0]); blob(G, c[0], c[1], c[2], 1.1, 1.0, 1.1, C('#e0a94e'), 2, 0.05); }
    W.tube(G, [[7.8, ky + 3.6, 0], [11.5, ky + 4.6, 0], [13.2, ky + 8.4, 0], [15.6, ky + 11, 0]].map(p => A.T(p)), 8, t => 2.3 - 1.25 * t, COPPER, 8, { kn: 0.02, tw: 0, closed: true });
    { const e = A.T([16.4, ky + 11.8, 0]); K.smoke.push([e[0], e[1], e[2], 3.4], [e[0], e[1], e[2], 2.4], [e[0], e[1], e[2], 1.6]); }
    W.tube(G, [[-6.8, ky + 9.6, 0], [-7.4, ky + 14.6, 0], [0, ky + 17.6, 0], [7.4, ky + 14.6, 0], [6.8, ky + 9.6, 0]].map(p => A.T(p)), 12, () => 0.55, IRON, 6, { kn: 0.02, tw: 0 });
    // the fire: logs from ships, stones round it
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; A.limb([Math.cos(a) * 6.6, 0.2, Math.sin(a) * 6.6], [Math.cos(a + 0.3) * 0.8, 3.4, Math.sin(a + 0.3) * 0.8], 0.75, 0.6, k % 3 ? WOOD[3] : BLACK[3], 5); }
    for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, q = A.T([Math.cos(a) * 8.6, 0.4, Math.sin(a) * 8.6]); blob(G, q[0], q[1], q[2], 1.5, 1.2, 1.3, BLACK[k % 4], k, 0.2); }
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, b = ((k + 1) / 7) * TAU; A.tri([Math.cos(a) * 5.6, 0.6, Math.sin(a) * 5.6], [Math.cos(b) * 5.6, 0.6, Math.sin(b) * 5.6], [0, 3.2, 0], k % 2 ? C('#ff8f2e') : C('#ffb545'), null, K.LG); }
    fireAt(p0[0], y0 + 1.4, p0[1], 3.0);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.4, q = A.T([Math.cos(a) * 3.6, 0.8, Math.sin(a) * 3.6]); fireAt(q[0], q[1], q[2], 1.8 + 0.6 * hsh(k, 2)); }
    { const q = A.T([0, 4, 0]); K.big(q[0], q[1], q[2], 7); }
    put(p0[0], p0[1], 11);
    lmark(p0[0], p0[1], 12, 'the kettle', 'kettle');
    yield 0;
    hush();
    // ---- the lines: from the top of the masts to poles all round, socks and socks ----
    for (let k = 0; k < 11; k++) {
      const a = thc + 0.32 + (k / 10) * (TAU - 0.64), d = Math.min(rA(a) - 5, 31), p = pol(a, d), y = topY(...p), Q = [p[0], y + 7.5, p[1]], P = A.T([0, top - 5, 0]), c = [0.5, 0.52][k % 2];
      if (jetNear(p[0], p[1], 4)) continue;
      limb(G, [p[0], y - 1, p[1]], [p[0], y + 8, p[1]], 0.26, 0.2, WOOD[1], 5);
      const S = [0, 1, 2].map(j => lerp(P[j], Q[j], c));
      limb(G, P, S, 0.07, 0.07, ROPE, 3);
      W.socks(K, S, Q, 1.2, k * 3 + 1, 1.35);
      put(p[0], p[1], 1);
      if (k % 4 === 3) yield 0;
    }
    lmark(...pol(thc + 1.0, rA(thc + 1.0) - 8), 6, 'the socks', 'socks');
    // ---- the market: stalls with striped roofs in a half ring, benches, mugs ----
    for (let k = 0; k < 6; k++) {
      const a = [-0.95, -0.62, 0.62, 0.95, 1.5, -1.5][k], p = [p0[0] + Math.cos(thc + a) * 17.5, p0[1] + Math.sin(thc + a) * 17.5];
      if (!dry(p[0], p[1], 3) || jetNear(p[0], p[1], 3) || full.some(q => q[2] < 9 && Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2] + 2)) continue;
      const T = at(K, p[0], topY(...p), p[1], thc + a - Math.PI / 2), c = [DOOR[0], DOOR[2], DOOR[1], DOOR[0], WOOL[4], WOOL[5]][k];
      for (const u of [-2.5, 2.5]) for (const w of [-1.4, 1.4]) T.limb([u, -0.5, w], [u, w > 0 ? 3.0 : 3.9, w], 0.15, 0.13, WOOD[1], 4);
      for (let j = 0; j < 6; j++) { const u = -3 + j; T.quad([u, 4.1, -1.7], [u + 1, 4.1, -1.7], [u + 1, 2.8, 2.3], [u, 2.8, 2.3], j % 2 ? BONE[2] : c, [0, -9, 0]); T.tri([u, 2.8, 2.3], [u + 1, 2.8, 2.3], [u + 0.5, 2.2, 2.4], j % 2 ? BONE[2] : c, [0, 2, 0]); }
      T.box(0, 0, 0.9, 4.8, 1.3, 1.1, PLANK[k % 3]);
      for (let j = 0; j < 5; j++) { const q = T.T([-1.9 + j * 0.95, 1.55, 0.9]); blob(K.D, q[0], q[1], q[2], 0.32, 0.3, 0.32, WOOL[(j + k) % 7], j, 0.1); }
      const q = T.T([0, 2.7, 1.4]); W.lantern(K, q[0], q[1], q[2], 1.3, 'amber');
      put(p[0], p[1], 3.4);
    }
    homes(11, 1.05, 1.3, { m: 5 });
    yield* shore(22, 7);
    drifts(10);
  }
}
