// =====================================================================
//  WHAT THE OTHER SIX SEAS ARE BUILT OF, from Blender (stage 7, second half): tools/blender/models/sea_homes.py.
//  The Kingdoms' parts are in isle-parts.js; this file does the same for the helpers of witch-isles.js, sunk-isles.js, murk-isles.js, ember-isles.js,
//  frost-isles.js and sleep-isles.js: the old helper runs once on land that keeps nothing (its dice, its smoke, and what it gives back stay as they were),
//  and the new model is put in its place. ?oldmodels brings the old ones back.
//    seaSet(K, name, cols, x, y, z, ry, sx, sy, sz, ax, az)    one part; what glows in it goes to the mesh that is always lit. ax, az: out of true, per metre up
//    seaNew(W, 'house', (K, r, ...args) => ...)                r: what the old one gave back, and .rg: the dice it threw
//  Out at sea (prop.js) and in the bake of old models the old helpers simply go on.
// =====================================================================
const SEAP = { nul: { p: [], c: [], tri() {}, quad() {}, box() {}, frustum() {} } };
function seaSet(K, name, cols, x, y, z, ry, sx, sy, sz, ax, az) {
  if (BAKE.off || !BAKED[name]) return false;
  if (sx === undefined) sx = 1;
  if (sy === undefined) sy = sz = sx;
  const c = Math.cos(ry),
    n = Math.sin(ry),
    X = [c * sx, 0, n * sx],
    Y = [((ax || 0) * c - (az || 0) * n) * sy, sy, ((ax || 0) * n + (az || 0) * c) * sy],
    Z = [-n * sz, 0, c * sz];
  isleAxes(K.G, name, cols, x, y, z, X, Y, Z);
  if (BAKED[name + ' glow'] && (K.LG || K.WG)) isleAxes(K.LG || K.WG, name + ' glow', [], x, y, z, X, Y, Z);
  return true;
}
function seaNew(W, key, put) {
  const old = W[key];
  W[key] = function (K, ...a) {
    if (BAKE.off || !(K && K.G && Array.isArray(K.G.p)) || K.G.P) return old.call(this, K, ...a); // (K.G.P: a thing that stands out at sea)
    const N = SEAP.nul,
      dice = [],
      Q = Object.assign({}, K, { G: N, D: N, LG: K.LG && N, WG: K.WG && N, limb() {}, blob() {} }),
      at = a.findIndex(v => typeof v === 'function' && v.length === 0);
    if (K.smoke) Q.smoke = [];
    const b = a.slice();
    if (at >= 0) b[at] = () => { const v = a[at](); dice.push(v); return v; };
    const r = old.call(this, Q, ...b),
      s = put(K, { r, rg: dice, smoke: Q.smoke && Q.smoke.length }, ...a);
    if (K.smoke && Q.smoke && Q.smoke.length) K.smoke.push(...(s && s.length ? [s] : Q.smoke));
    return r;
  };
}
{
  const C = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; },
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t),
    P = (x, y, z, ry, u, v, w) => { const c = Math.cos(ry), n = Math.sin(ry); return [x + u * c - w * n, y + v, z + u * n + w * c]; },
    die = isleDie,
    any = (x, z) => die(x, z, 1) * TAU,
    of = (n, k, i) => n + (1 + (((i % k) + k) % k));
  // ---------- the Witch Waters ----------
  {
    const W = WITCHY,
      WALL = ['#ece1c6', '#c2cb98', '#d8b0ac', '#e2be84'].map(C),
      HAT = ['#5a4378', '#3b6069', '#7e4058', '#4a4470'].map(C),
      DOOR = ['#a8432e', '#d98a2e', '#3f7a70', '#7a4a72'].map(C),
      WOOD = C('#7a6152');
    seaNew(W, 'stilt', (K, o, x, z, ry, s, rg, i) => {
      const fy = 2.7 + o.rg[0] * 1.3,
        k = i % 3;
      seaSet(K, 'witch house' + (k + 1), [WALL[i % 4], HAT[(i * 3 + 1) % 4], DOOR[(i + 1) % 4], WOOD, WOOD], x, fy, z, ry, s);
      const h = [3.1, 3.7, 2.7][k];
      return P(x, fy, z, ry, (1.37 + [0.06, -0.07, 0.03][k] * h + [0.45, 0.45, -0.1][k]) * s, (h + 3.6) * s, -0.9 * s);
    });
    seaNew(W, 'tree', (K, o, x, y, z, s, leaf) => {
      const c = mul(leaf[Math.floor(die(x, z, 8) * leaf.length)], 1.02 + 0.2 * die(x, z, 9));
      seaSet(K, of('witch tree', 3, Math.floor(die(x, z, 7) * 3)), [c], x, y, z, any(x, z), s * 1.08);
    });
    seaNew(W, 'mangrove', (K, o, x, z, s, rg, leaf) => seaSet(K, of('witch mangrove', 2, Math.floor(die(x, z, 7) * 2)), [mul(leaf[Math.floor(die(x, z, 8) * leaf.length)], 1.12)], x, 0, z, any(x, z), s) && null);
    seaNew(W, 'toadstool', (K, o, x, y, z, s, c) => {
      const k = Math.floor(die(x, z, 7) * 3);
      seaSet(K, 'witch toad' + (s > 4 ? 1 : k + 1), [mul(c, 1.15)], x, y, z, s > 1.8 ? Math.atan2(-x, z) + 0.4 * (die(x, z, 2) - 0.5) : any(x, z), s, s * (0.92 + 0.2 * die(x, z, 3)), s);
    });
  }
  // ---------- the Drowned Spires ----------
  {
    const W = SUNKY,
      WALL = ['#efe0bf', '#e2b38c', '#e0c98f', '#e8cdb4', '#ced5b8'].map(C),
      TILE = ['#c0603f', '#ad4f35', '#cc7049', '#9c4630'].map(C),
      DOOR = ['#2f6f7f', '#5a7a4a', '#c8553d', '#3f7f8f', '#b8862f', '#7a5a8a'].map(C),
      TRIM = C('#f2e8cd'),
      STONE = ['#d6c49c', '#e2d3ae', '#cdb990'].map(C);
    seaNew(W, 'house', (K, o, x, y, z, ry, s, i, q) => {
      const h = (2.9 + 1.3 * W.hsh(i, 3)) * ((q && q.tall) || 1),
        tall = h > 4.3,
        k = (tall ? 2 : 0) + ((i * 7) >> 1) % 2,
        sy = Math.max(0.86, Math.min(1.16, h / (tall ? 5.3 : 3.5)));
      seaSet(K, 'sunk house' + (k + 1), [WALL[i % 5], TILE[(i * 3) % 4], DOOR[(i * 5) % 6], TRIM, STONE[i % 3]], x, y, z, ry, s, s * sy, s);
      return P(x, y, z, ry, 1.2 * s, (tall ? 5.3 : 3.5) * s * sy + 3.0 * s, -0.55 * s);
    });
    seaNew(W, 'cypress', (K, o, x, y, z, s, i) => seaSet(K, of('sunk cypress', 2, i), [mul([C('#3f6048'), C('#4a6c4c'), C('#365643')][i % 3], 1.15)], x, y, z, any(x, z), s * 0.98) && null);
    seaNew(W, 'rubble', (K, o, x, z, r, n, rg, y) => {
      for (let k = 0; k < n; k++) {
        const D = o.rg.slice(k * 7, k * 7 + 7),
          a = D[0] * TAU,
          d = Math.sqrt(D[1]) * r,
          s = 0.7 + D[2] * 1.6;
        seaSet(K, of('sunk fallen', 3, k + Math.floor(die(x, z, k) * 3)), [STONE[k % 3]], x + Math.cos(a) * d, (y || 0) - 0.2 + D[3] * 0.4, z + Math.sin(a) * d, D[4] * TAU, s * 0.85, s * 0.85, s * 0.85, (D[5] - 0.5) * 0.5, (D[6] - 0.5) * 0.5);
      }
    });
  }
  // ---------- the Murk ----------
  {
    const W = MURKY,
      { STONE, PLAIN, THATCH, SLATE, DOOR } = W;
    seaNew(W, 'low', (K, o, x, y, z, ry, s, i, q) => {
      q = q || {};
      const w = (q.w || 6.6) / 6.6,
        wall = q.wall || (i % 3 ? mul(STONE[i % 4], 1.06) : PLAIN[i % 2]);
      seaSet(K, of('murk low', 3, i), [wall, THATCH[i % 4], DOOR[i % 4], C('#7a7468'), STONE[1]], x, y, z, ry, s * w, s, s);
      return P(x, y, z, ry, 1.78 * w * s, 5.6 * s, 0);
    });
    seaNew(W, 'upturned', (K, o, x, y, z, ry, s, i) => seaSet(K, 'murk shed', [DOOR[0], DOOR[0], DOOR[i % 4]], x, y, z, ry, s) && null);
    // (made with its lamp 6 up: it is put so deep that the lamp hangs where the island wants it)
    seaNew(W, 'post', (K, o, x, z, y, ry, s, q) => { q = q || {}; const y0 = q.y0 || 0, d = y - 6 * s; seaSet(K, of('murk post', 2, Math.floor(die(x, z, 7) * 2)), [], x + d * ((q.ax || 0) * Math.cos(ry) - (q.az || 0) * Math.sin(ry)), y0 + d, z + d * ((q.ax || 0) * Math.sin(ry) + (q.az || 0) * Math.cos(ry)), ry, s, s, s, q.ax, q.az); });
    seaNew(W, 'thorn', (K, o, x, y, z, s, leaf) => seaSet(K, of('murk thorn', 2, Math.floor(die(x, z, 7) * 2)), [mul(leaf[Math.floor(die(x, z, 8) * leaf.length)], 1.1)], x, y, z, -0.7 + (die(x, z, 2) - 0.5) * 0.3, s) && null);
    seaNew(W, 'signpost', (K, o, x, y, z, n, s) => seaSet(K, 'murk signs', [], x, y, z, 0.3, s) && null);
    seaNew(W, 'tall', (K, o, x, y, z, ry, w, d, h, i) => {
      const n = Math.max(1, Math.round(h / 2.35)),
        f = h / n / 2.35,
        sx = w / 4,
        sz = d / 4,
        c = i % 4 === 1 ? STONE[i % 3] : PLAIN[(i * 3 + 1) % 5],
        cols = [c, SLATE[i % 4], DOOR[(i * 3) % 4], mix(mul(c, 0.55), C('#5a4b40'), 0.4), STONE[1]];
      for (let k = 0; k < n; k++) seaSet(K, 'murk floor' + (k === 0 ? 1 : (i * 5 + k * 3) % 4 === 0 ? 3 : 2), cols, x, y + k * 2.35 * f, z, ry, sx, f, sz);
      const r = i % 3 === 0 ? 1 : 2;
      seaSet(K, 'murk roof' + r, cols, x, y + h, z, ry, sx, sx, sz);
      if (o.smoke) return P(x, y, z, ry, 1.05 * sx, h + 3.6 * sx, -0.9 * sz);
    });
  }
  // ---------- the Ember Sea ----------
  {
    const W = EMBERY,
      { WHITE, BLUE, DOOR, ROCK, FIG, BRICK } = W,
      dark = mul(ROCK[2], 0.95);
    seaNew(W, 'cube', (K, o, x, y, z, ry, s, i, q) => {
      q = q || {};
      const k = q.kind === undefined ? i % 5 : q.kind,
        w = (q.w || 4.8 + 1.4 * W.hsh(i, 3)) / 5.4,
        h = (3.0 + 0.7 * W.hsh(i, 6)) / 3.35;
      seaSet(K, 'ember cube' + (k + 1), [q.wall || WHITE[[0, 1, 0, 2, 0, 1, 3, 0, 4][i % 9]], BLUE[i % 3], DOOR[i % 4], WHITE[1], dark], x, y, z, ry, s * w, s * h, s);
      if (k === 4) return P(x, y, z, ry, 1.4 * w * s, 5.9 * s * h, -1.1 * s);
    });
    seaNew(W, 'bellWall', (K, o, x, y, z, ry, s) => seaSet(K, 'ember bellwall', [WHITE[0], BLUE[0], DOOR[0], WHITE[1], dark], x, y, z, ry, s) && null);
    // (the great oven has an island to itself: stage 8)
    const big = W.oven;
    seaNew(W, 'oven', (K, o, x, y, z, ry, r, i, q) => {
      const k = r / 4,
        wh = q && q.cols && q.cols[0] === WHITE[0];
      seaSet(K, 'ember oven', [wh ? WHITE[1] : BRICK[i % 3], BRICK[1], DOOR[i % 4], wh ? BRICK[0] : WHITE[1], dark], x, y, z, ry, k);
      return [...P(x, y, z, ry, -1.4 * k, 5.4 * k, -1.5 * k), Math.max(1, r * 0.22)];
    });
    const nw = W.oven;
    W.oven = function (K, x, y, z, ry, r) { return (r > 8 ? big : nw).apply(this, arguments); };
    seaNew(W, 'fig', (K, o, x, y, z, s, i) => seaSet(K, of('ember fig', 2, i), [mul(FIG[i % 4], 1.12)], x, y, z, any(x, z), s) && null);
    seaNew(W, 'pole', (K, o, x, y, z, h, i) => seaSet(K, 'ember pole', [], x, y + h - 8, z, i) && null);
    seaNew(W, 'crag', (K, o, x, y, z, r, h, i) => seaSet(K, of('stone crag', 3, i), [mul(ROCK[i % 3], 1.12), mix(ROCK[1], C('#824c3c'), 0.55)], x, y, z, i, r, h / 1.7, r) && null);
    seaNew(W, 'bowl', (K, o, x, y, z, h, r, q) => {
      if (q && q.legs) for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU, l = (u, v) => [x + Math.cos(a) * u * r, y + v, z + Math.sin(a) * u * r]; K.limb(K.G, l(1.1, -3.5), l(0.45, h), 0.14 * r + 0.05, 0.12 * r + 0.04, C('#3a3438'), 5); }
      else {
        const w = r * 1.02,
          n = Math.max(1, Math.round(h / (3.9 * w)));
        for (let k = 0; k < n; k++) seaSet(K, 'ember column', [0, 0, 0, 0, mul(ROCK[2], 1.1)], x, y + (h * k) / n, z, k * 0.7, w * (1 - 0.12 * k), h / n / 3.95, w * (1 - 0.12 * k));
      }
      seaSet(K, 'ember bowl', [], x, y + h, z, (q && q.ry) || 0, r);
    });
  }
  // ---------- the Frozen Reach ----------
  {
    const W = FROSTY,
      { PLANK, DOOR, BONE, WOOL, BLACK } = W,
      WALL = ['#6e5342', '#5f4a40', '#7a5c44'].map(C);
    seaNew(W, 'house', (K, o, x, y, z, ry, s, i, q) => {
      q = q || {};
      const L = (q.L || 3.6 + 1.2 * W.hsh(i, 3)) / 4.1,
        H = (q.H || 5.6 + 0.8 * W.hsh(i, 5)) / 6;
      seaSet(K, of('frost house', 3, i), [WALL[i % 3], PLANK[i % 3], DOOR[(i * 3 + 1) % 4], BONE[1], BLACK[0]], x, y, z, ry, s, s * H, s * L);
      return P(x, y, z, ry, 1.05 * s, 7.3 * s * H, -1.6 * s * L);
    });
    seaNew(W, 'peak', (K, o, x, y, z, r, h, i) => seaSet(K, of('frost peak', 3, i), [], x, y, z, i * 1.7, r / 3.1, h / 8, r / 3.1) && null);
    seaNew(W, 'heap', (K, o, x, y, z, ry, s, i) => seaSet(K, of('frost heap', 2, i), [], x, y, z, ry, s) && null);
    seaNew(W, 'waypost', (K, o, x, y, z, h, i) => {
      seaSet(K, of('frost waypost', 2, i), [], x, y + h - 12, z, i * 1.9);
      const c = Math.cos(i * 1.9), n = Math.sin(i * 1.9);
      W.raven(K, x + 0.2 * c, y + h + 0.42, z + 0.2 * n, i * 2.3, 1.7, i);
    });
    seaNew(W, 'socks', (K, o, A, B2, sag, i, s) => {
      const L = Math.hypot(B2[0] - A[0], B2[2] - A[2]),
        n = Math.max(2, Math.round(L / (1.7 * s))),
        pt = t => [0, 1, 2].map(j => lerp(A[j], B2[j], t) - (j === 1 ? Math.sin(t * Math.PI) * sag : 0)),
        ry = Math.atan2(B2[2] - A[2], B2[0] - A[0]);
      for (let k = 0; k < 6; k++) K.limb(K.G, pt(k / 6), pt((k + 1) / 6), 0.06, 0.06, C('#c2ad7c'), 3);
      for (let k = 0; k < n; k++) {
        if (W.hsh(k, i) < 0.1) continue;
        const p = pt((k + 0.5) / n);
        seaSet(K, of('frost sock', 2, k + i), [WOOL[(k * 3 + i) % 7], WOOL[(k * 5 + i + 3) % 7]], p[0], p[1], p[2], ry, s * 0.95);
      }
    });
  }
  // ---------- the Sleeping Sea ----------
  {
    const W = DROWSY,
      { THATCH, WALL, CLOTH, BLOOM, STONE, CREAM } = W;
    const old = W.house;
    seaNew(W, 'house', (K, o, x, y, z, ry, s, i, q) => {
      const r = THATCH[q && q.roof !== undefined ? q.roof : [0, 1, 0, 2][i % 4]];
      seaSet(K, of('sleep house', 3, i), [WALL[i % 4], r[1], CLOTH[(i * 3) % 7], CREAM, STONE[0]], x, y, z, ry, s);
    });
    const nw = W.house;
    // (those that hang in the air have no foot: a cottage of their own, stage 8)
    W.house = old;
    seaNew(W, 'house', (K, o, x, y, z, ry, s, i, q) => { const r = THATCH[[0, 1, 0, 2][i % 4]]; seaSet(K, 'sleep hang', [WALL[1], r[1], CLOTH[(i * 3) % 7], CREAM], x, y + 0.6 * s, z, ry, s); });
    const air = W.house;
    W.house = function (K, x, y, z, ry, s, i, o) { return (o && o.air ? air : nw).apply(this, arguments); };
    seaNew(W, 'sloop', (K, o, x, y, z, ry, s, heel, i) => seaSet(K, 'sleep sloop', [CLOTH[(i * 3) % 7], BLOOM[i % 3][1]], x, y, z, ry, s, s, s, 0, heel) && null);
    seaNew(W, 'hammock', (K, o, P, Q, sag, w, i, q) => {
      const n = w > 4 ? 1 : w > 2 ? 2 : 3;
      greatSpan(K, 'sleep cloth' + n, [0, 31.72, 21.4, 10.4][n], P, Q, 1, [mul(CLOTH[(q && q.c !== undefined ? q.c : i * 2) % 7], 1.3), mul((q && q.c2) || CREAM, 1.2)]); // (thin cloth: the light comes through)
    });
    seaNew(W, 'bloom', (K, o, x, y, z, s, i, far) => seaSet(K, of('sleep bloom', 3, i), [BLOOM[[0, 0, 2, 0, 1][i % 5]][1]], x, y, z, i * 2.4, s) && null);
    seaNew(W, 'sleeper', (K, o, x, y, z, ry, s, i, g) => seaSet(g ? Object.assign({}, K, { G: g }) : K, 'sleep sleeper', [CLOTH[(i * 2 + 1) % 7], i % 2 ? W.RED : CLOTH[3]], x, y, z, ry, s) && null);
  }
}
// ---------- what is great in Zoutmond (tools/blender/models/town.py) ----------
// a piece of land that is still put together in code (it bends with the bay), in the light of what is made in Blender: smooth, no blocks painted over it
function isleMade(G) {
  const via = m => (...a) => {
    const n = G.c.length,
      c = a[{ quad: 4, box: 6, tri: 3 }[m]];
    G[m](...a);
    for (let i = n; i < G.c.length; i += 3) {
      G.c[i] = GEO_MADE + c[0];
      G.c[i + 1] = c[1];
      G.c[i + 2] = c[2];
    }
  };
  return { quad: via('quad'), box: via('box'), tri: via('tri') };
}
{
  const cols = (o, wall) => [wall, o.col('#465a72'), o.col('#b5412f'), o.mul(wall, 0.9), o.mix(o.mul(wall, 0.72), o.col('#7d7466'), 0.5)];
  ISLE.great = (G, WG, name, o, x, y, z, ry, sx, sy, sz) => seaSet({ G, WG }, name, cols(o, o.mix(o.wall || o.P.rock[0], o.col('#efeae0'), 0.72)), x, y, z, ry, sx, sy, sz);
  ISLE.castle = (T, o) => {
    if (BAKE.off || !BAKED['castle keep']) return false;
    const wall = o.mix(o.STONE, o.col('#f1ede4'), 0.78),
      R0 = 10,
      K = { G: T, WG: o.WG },
      put = (n, c, x, z, ry) => seaSet(K, n, c, x, 0, z, ry, 1),
      C = cols(o, wall),
      F = [...C];
    F[2] = o.col('#e0b84a');
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.3,
        m = a + TAU / 12,
        r = R0 * Math.cos(TAU / 12);
      put('castle tower', k % 2 ? C : F, Math.cos(a) * R0, Math.sin(a) * R0, a - Math.PI / 2);
      put('castle wall', C, Math.cos(m) * r, Math.sin(m) * r, m - Math.PI / 2);
    }
    const dX = Math.cos(o.da), dZ = Math.sin(o.da), s = o.tha + Math.PI / 2;
    put('castle gate', C, dX * (R0 + 0.4), dZ * (R0 + 0.4), o.da - Math.PI / 2);
    put('castle hall', C, -dX * 1.5 + Math.cos(s) * 5.2, -dZ * 1.5 + Math.sin(s) * 5.2, o.tha);
    put('castle keep', C, -dX * 1.5, -dZ * 1.5, o.da - Math.PI / 2);
    return true;
  };
  ISLE.guildHall = (H, G, x, y, z, ry, P) => { const C = cols(H, H.col('#f1e8d2')); C[1] = H.col('#46586a'); C[2] = H.col('#ad5640'); C[3] = H.col('#e2d3b2'); seaSet({ G, WG: H.now().WG }, 'town hall', C, x, y, z, ry, 1); };
  ISLE.saltMoonFountain = (H, G, x, y, z, ry, P) => { seaSet({ G }, 'town fountain', cols(H, H.mix(P.rock[0], H.col('#efe8da'), 0.75)), x, y, z, ry, 1); };
  ISLE.grandStair = (H, G, x0, z0, x1, z1, w, gy, P, lamps) => {
    const st = cols(H, H.mix(P.rock[0], H.col('#e2d8c4'), 0.6)),
      dx = x1 - x0,
      dz = z1 - z0,
      L = Math.hypot(dx, dz),
      ux = dx / L,
      uz = dz / L,
      ry = Math.atan2(-ux, uz),
      n = Math.ceil(L / 1.25),
      WG = H.now().WG;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = x0 + dx * t,
        z = z0 + dz * t,
        y = gy(x, z);
      seaSet({ G }, 'town stair', st, x, y, z, ry + Math.PI, w / 4.4, 1, L / n / 1.3);
      if (lamps && i % 6 === 3) for (const s of [-1, 1]) seaSet({ G, WG }, 'town lamp', [], x + uz * s * (w / 2 + 0.3), y + 0.76, z - ux * s * (w / 2 + 0.3), ry, 1); // (where they shine was said by the old one)
    }
  };
  ISLE.quay = (G, WG, name, o, p, ry, sx, sy) => seaSet({ G, WG }, name, o.CAP ? [mul3(o.W0, 1.1), o.W1, o.dc || o.W1, mul3(o.CAP, 1.06), mul3(o.W0, 0.85)] : o.ivy ? [mul3(o.ivy, 1.15)] : [o.fl, o.fl, o.fl], p[0], p[1], p[2], ry, sx, sy, sx);
  ISLE.log = (H, G, x, y, z, ry, P) => seaSet({ G }, isleOf('small log', 2, x, z), [H.col('#6f4f3a'), H.mix(P.grass[1], H.col('#6f8a34'), 0.4), H.col('#c0392b')], x, y, z, ry, 1);
  ISLE.springStone = (H, G, x, y, z, s, P) => seaSet({ G }, isleOf('stone boulder', 3, x, z), [H.mix(P.rock[1], P.rock[0], 0.4), H.mix(P.grass[1], P.rock[0], 0.4)], x, y, z, isleDie(x, z, 1) * TAU, s);
}
