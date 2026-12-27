// =====================================================================
//  WHAT IS AS BIG AS A HILL, from Blender (tools/blender/models/capitals.py, capitals2.py): the great pieces of the capitals, and what hangs in the air in the Sleeping Sea.
//  The island's own code (ember-isles.js, sleep-isles.js ...) still says where; it asks great(...) first and builds the old one only when that says no.
//    great(name)                        is there a new one?
//    greatSet(K, name, x, y, z, ry, s, cols)     put down at its real size (or s times that; [x, y, z] each its own), its front to +z turned by ry. What burns in it goes to the mesh that is always lit
//    greatSpan(K, name, L, p, q, s, cols)        something L metres long (along x) hung from p to q; s: how much wider and deeper
//    greatNul(K)                        the same tools, on land that keeps nothing: for an old piece that must still say where things are
// =====================================================================
const great = name => !BAKE.off && !!BAKED[name];
function greatSet(K, name, x, y, z, ry, s, cols) {
  return Array.isArray(s) ? seaSet(K, name, cols || [], x, y, z, ry, ...s) : seaSet(K, name, cols || [], x, y, z, ry, s === undefined ? 1 : s);
}
function greatSpan(K, name, L, p, q, s, cols) {
  if (!great(name)) return false;
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(d[0], d[2]) || 1;
  return isleAxes(K.G, name, cols || [], p[0], p[1], p[2], d.map(v => v / L), [0, s || 1, 0], [(-d[2] / l) * (s || 1), 0, (d[0] / l) * (s || 1)]);
}
const greatNul = K => Object.assign({}, K, { G: SEAP.nul, D: SEAP.nul, LG: K.LG && SEAP.nul, WG: K.WG && SEAP.nul, limb() {}, blob() {} });
// ---------- the Drowned Spires: every tower, arcade and sea wall there, put together from a few parts (3 half as wide, a floor 3.75 high) ----------
{
  const W = SUNKY,
    C = W.C,
    STONE_ = ['#dad4c8', '#d2cabc', '#e1dbd0', '#cbc4b6'].map(C),
    GREEN_ = ['#8fac9c', '#7f9f90'].map(C),
    oldT = W.tower,
    oldA = W.arcade,
    real = K => great('sunk tfloor4a') && K && K.G && Array.isArray(K.G.p) && !K.G.P;
  W.tower = function (K, o) {
    if (!real(K)) return oldT(K, o);
    const old = oldT(greatNul(K), o),
      A = W.at(K, o.x, o.y || 0, o.z, o.ry, o.ax, o.az),
      n = o.n === 8 ? 8 : 4,
      s = o.b / 3,
      sd = Math.abs(o.seed || Math.round(o.x * 7 + o.z * 3)),
      foot = o.foot === undefined ? -4 : o.foot,
      put = (name, y, sy, col, k, cols) => seaSet(K, name, cols || [col], ...A.T([0, y, 0]), (o.ry || 0) + (k || 0), s * 1.0, sy, s, o.ax || 0, o.az || 0),
      c = STONE_[sd % 4];
    for (const k of ['hang', 'bell', 'top', 'deck']) A[k] = old[k];
    if (foot < 0) put('sunk tfoot' + n, 0, 1, c);
    const y0 = foot < 0 ? 1.7 : foot,
      m = Math.max(1, Math.round((o.h - y0) / (3.75 * s))),
      f = (o.h - y0) / m;
    for (let k = 0; k < m; k++) put('sunk tfloor' + n + (o.win === 0 || (k * 5 + sd) % 3 === 0 ? 'b' : 'a'), y0 + k * f, f / 3.75, o.bands && k % 2 ? GREEN_[0] : c, ((k + sd) % n) * (TAU / n) * (n === 8 ? 2 : 1));
    let y = o.h;
    if (o.bell !== 0) {
      const bh = o.bh || o.b * 2.1;
      put('sunk tbelfry' + n, y, bh / 6.3, c);
      y += bh * 1.09;
    }
    if (o.crown) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) seaSet(K, 'sunk tpin', [c], ...A.T([a * o.b * 0.93, y, b * o.b * 0.93]), o.ry || 0, s, s, s, o.ax || 0, o.az || 0);
    const t = o.top || 'tile',
      H = { tile: 5.7, slate: 10.8, copper: 10.8, dome: 3.45, onion: 6.3, broken: 3 }[t],
      rh = t === 'broken' ? 3 * s : o.rh || o.b * (t === 'dome' ? 1.15 : t === 'onion' ? 2.1 : t === 'tile' ? 1.9 : 3.6);
    put('sunk ttop ' + t, y, rh / H, c);
    return A;
  };
  W.arcade = function (K, P, Q, y1, n, o) {
    if (!real(K)) return oldA(K, P, Q, y1, n, o);
    o = o || {};
    const A = W.at(K, P[0], 0, P[1], Math.atan2(Q[1] - P[1], Q[0] - P[0])),
      w = Math.hypot(Q[0] - P[0], Q[1] - P[1]) / n,
      y0 = o.y0 === undefined ? -3 : o.y0,
      ry = Math.atan2(Q[1] - P[1], Q[0] - P[0]);
    for (let i = 0; i < n; i++) {
      const c = A.T([(i + 0.5) * w, 0, 0]);
      if (o.gap && o.gap(c[0], c[2])) continue;
      seaSet(K, 'sunk arcade' + (o.rail ? ' rail' : ''), [STONE_[i % 4]], c[0], y0, c[2], ry + Math.PI, w / 5.5, (y1 - y0) / 9.2, (o.th || 1.5) / 2.2);
    }
    return A;
  };
}
// ---------- Pyrgos: a tower of glass is 1 wide and 6 high in Blender; the great one in the middle has its own size ----------
{
  const W = EMBERY,
    old = W.glassTower;
  W.glassTower = function (K, x, y, z, ry, b, h, i, o) {
    if (!great('great blade') || !K.G.p || K.G.P) return old.apply(this, arguments);
    const blade = o && o.blade;
    if (blade) greatSet(K, 'great blade', x, y, z, K.thc - Math.PI / 2);
    else seaSet(K, o && o.top === 'bell' ? 'great glass bell' : 'great glass', [], x, y, z, ry, b, h / 6, b);
    return old.apply(this, [greatNul(K), x, y, z, ry, b, h, i, o]);
  };
}
// ---------- the Sleeping Sea: a pillow of rock, 10 wide in Blender; how wide, how fat and how tilted is up to the heap it lies in ----------
{
  const W = DROWSY,
    old = W.pillow;
  W.pillow = function (A, x, y, z, w, h, d, c, i, o) {
    const G = A.K && A.K.G;
    if (!great('great pillow') || !G || !Array.isArray(G.p) || G.P) return old.apply(this, arguments);
    o = o || {};
    const p = A.T([x, y, z]),
      v = q => A.T([x + q[0], y + q[1], z + q[2]]).map((e, j) => e - p[j]);
    isleAxes(G, 'great pillow' + (o.dent ? ' dent' : o.stripe ? ' stripe' : ''), [], ...p, v([w / 10, ((o.tx || 0) * w) / 10, 0]), v([0, h / 4.9, 0]), v([0, ((o.tz || 0) * d) / 6.8, d / 6.8]));
  };
}
// ---------- Inis Ceo and its neighbours: the black columns that go down into the sea ----------
{
  const W = MURKY,
    old = W.columns;
  W.columns = function (K, cx, cz, R, r, h, o) {
    if (!great('murk column1') || !K.G.p || K.G.P) return old(K, cx, cz, R, r, h, o);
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
        const a = W.hsh(p + 3, q + 7);
        seaSet(K, 'murk column' + (a < 0.3 ? 2 : i % 2 ? 1 : 3), [], cx + x, y, cz + z, (Math.floor(a * 6) * Math.PI) / 3, r * 0.985);
      }
  };
}
