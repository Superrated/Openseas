// =====================================================================
//  THE DROWNED SPIRES, island by island: a drowned city where there used to be cliffs. Each looks like what the chart says about it.
//    Aurelis Sunk        the capital: a ring of tower tops round a square of still green water, a copper dome, a leaning campanile
//                        with a gold bell as big as a boat, a loggia all round the bay
//    Campanile Reef      one striped bell tower, alone in the sea, out of true
//    The Hundred Bells   a shoal of steeples, a bell in every one, ropes of small bells between them
//    Porta Muta          the Silent Gate: an arch you can sail through
//    Basilica Shoal      a dome just out of the water, green with weed, the sea going in and out of its windows
//    Low Belfry          one enormous bell tower, with a town living on its upper floors
//    Saltgate            salvagers on a hill that is a rooftop
//  islands/lab-islands.js asks for all this while it builds an island: sunkIsle(kind, K), K being its own tools and measures.
//  The towers out at sea are made of the same parts (SUNKY.sea, used by world/sea-ambience.js).
//  Changed something? The islands from afar must be baked again (tools/far-bake).
// =====================================================================
const SUNK_KIND = { 'Aurelis Sunk': 'capital', 'Campanile Reef': 'campanile', 'The Hundred Bells': 'bells', 'Porta Muta': 'gate', 'Basilica Shoal': 'dome', 'Low Belfry': 'belfry', Saltgate: 'roof' };
const SUNK_PAL = {
  grass: ['#b9b290', '#a3a581', '#cabf9c'],
  leaf: ['#40624c', '#54734f', '#6f8557'],
  rock: ['#d9c9a4', '#c0ad88', '#8f8468'],
  sand: '#dccfae',
  path: '#d8c8a2',
  wall: '#efe3c6',
  roof: '#b9573a',
  accent: '#3f8f80',
  wood: '#8a6446'
};
const SUNKY = (() => {
  const C = h => {
      const c = new THREE.Color(h);
      return [c.r, c.g, c.b];
    },
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    hsh = (a, b) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
  const STONE = ['#e2d3ae', '#d6c49c', '#e9dcbc', '#cdb990'].map(C),
    TRIM = C('#f2e8cd'),
    GREENM = ['#5f8f7c', '#54806f'].map(C), // (green marble, in bands)
    WET = ['#4f5f4c', '#445443', '#5c6a4e'].map(C),
    SALT = C('#aeb08c'),
    TILE = ['#c0603f', '#ad4f35', '#cc7049', '#9c4630'].map(C),
    COPPER = ['#5fae98', '#4f9a88', '#73bba2', '#478a7c'].map(C),
    SLATE = ['#5b6470', '#4c5663', '#69717a'].map(C),
    GOLD = C('#e4ae3c'),
    GOLDL = C('#f5cf6a'),
    DARK = C('#2c3a42'),
    IRON = C('#33343a'),
    LAMP = C('#ffd890'),
    MOSS = ['#6d7f45', '#5a7048', '#849050'].map(C),
    CLOTHS = ['#c8553d', '#e3b24a', '#3f7f8f', '#f0e6cf', '#7d9a6a', '#d58a6a'].map(C);
  // a set of tools that all work in the place of one building: turned by ry, out of true by (ax, az) per metre of height
  const at = (K, x, y, z, ry, ax, az) => {
    const G = K.G,
      cs = Math.cos(ry || 0),
      sn = Math.sin(ry || 0),
      lx = ax || 0,
      lz = az || 0,
      T = p => {
        const u = p[0] + lx * p[1],
          w = p[2] + lz * p[1];
        return [x + u * cs - w * sn, y + p[1], z + u * sn + w * cs];
      },
      A = {
        T,
        K,
        tri: (a, b, c, col, ref, g) => (g || G).tri(T(a), T(b), T(c), col, ref ? T(ref) : null),
        quad: (a, b, c, d, col, ref, g) => (g || G).quad(T(a), T(b), T(c), T(d), col, ref ? T(ref) : null),
        limb: (a, b, r0, r1, col, n, g) => K.limb(g || G, T(a), T(b), r0, r1, col, n || 4),
        // rings of points on top of each other
        skin(R, col, lid, g) {
          const n = R[0].length;
          for (let k = 0; k < R.length - 1; k++) {
            const m = [0, 1, 2].map(q => (R[k].reduce((s, p) => s + p[q], 0) + R[k + 1].reduce((s, p) => s + p[q], 0)) / (2 * n));
            for (let i = 0; i < n; i++) A.quad(R[k][i], R[k][(i + 1) % n], R[k + 1][(i + 1) % n], R[k + 1][i], typeof col === 'function' ? col(k, i) : col, m, g);
          }
          if (lid) {
            const t = R[R.length - 1],
              m = [0, 1, 2].map(q => t.reduce((s, p) => s + p[q], 0) / n);
            for (let i = 0; i < n; i++) A.tri(t[i], t[(i + 1) % n], m, lid, [m[0], m[1] - 9, m[2]], g);
          }
        },
        // a block, its middle at (bx, bz), its foot at by
        box(bx, by, bz, w, h, d, col, g) {
          const q = t => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(s => [bx + (s[0] * w) / 2, by + t * h, bz + (s[1] * d) / 2]);
          A.skin([q(0), q(1)], col, col, g);
        },
        ring: (r, yy, n, rot, cx, cz) => [...Array(n)].map((_, i) => {
          const a = (i / n) * TAU + (rot || 0);
          return [(cx || 0) + Math.cos(a) * r, yy, (cz || 0) + Math.sin(a) * r];
        }),
        // one side of a building with n sides, b from the middle to that side: f(along, height, out)
        side: (n, i, b) => {
          const a = (i / n) * TAU,
            c = Math.cos(a),
            s = Math.sin(a);
          return (u, h, o) => {
            const r = (typeof b === 'function' ? b(h) : b) + (o || 0);
            return [c * r - s * u, h, s * r + c * u];
          };
        }
      };
    return A;
  };
  // the outline of an opening with a round head: from its left foot over the top to its right foot
  const archLine = (w, h, m) => {
    const r = w / 2,
      L = [[-r, 0]];
    for (let k = 0; k <= m; k++) {
      const a = Math.PI * (1 - k / m);
      L.push([Math.cos(a) * r, h - r + Math.sin(a) * r]);
    }
    L.push([r, 0]);
    return L;
  };
  // a window that is not a hole: a pale frame, a dark pane, sometimes a light behind it
  const pane = (A, f, u, y, w, h, lit, o) => {
    o = o || {};
    const m = o.m || 4,
      c = f(u, y + h * 0.4, -3),
      put = (P, d, col, g) => {
        const mid = f(u, y + h * 0.45, d);
        for (let k = 0; k < P.length; k++) {
          const a = P[k],
            b = P[(k + 1) % P.length];
          A.tri(f(u + a[0], y + a[1], d), f(u + b[0], y + b[1], d), mid, col, c, g);
        }
      };
    if (!o.plain) put(archLine(w * 1.42, h * 1.12, m).map(p => [p[0], p[1] - 0.05 * h]), 0.09, o.frame || TRIM);
    put(archLine(w, h, m), 0.2, o.col || DARK);
    if (lit && A.K.WG) put(archLine(w * 0.86, h * 0.92, m), 0.27, LAMP, A.K.WG);
  };
  // a piece of wall with an arch right through it. f(along, height, out); from u0 to u1, y0 to y1; the opening: middle uc, width w, height h
  const archWall = (A, f, u0, u1, y0, y1, uc, w, h, th, col, m) => {
    m = m || 6;
    const L = archLine(w, h, m).map(p => [uc + p[0], y0 + p[1]]),
      n = L.length,
      c1 = typeof col === 'function' ? col : () => col;
    for (const d of [0, -th]) {
      const ref = f(uc, (y0 + y1) / 2, d ? 9 : -9);
      A.quad(f(u0, y0, d), f(L[0][0], y0, d), f(L[1][0], L[1][1], d), f(u0, L[1][1], d), c1(0), ref);
      A.quad(f(L[n - 1][0], y0, d), f(u1, y0, d), f(u1, L[n - 2][1], d), f(L[n - 2][0], L[n - 2][1], d), c1(0), ref);
      // (above the springing: from the arch to the top edge)
      for (let k = 1; k < n - 2; k++) {
        const a = L[k],
          b = L[k + 1],
          ta = k === 1 ? u0 : a[0],
          tb = k === n - 3 ? u1 : b[0];
        A.quad(f(a[0], a[1], d), f(b[0], b[1], d), f(tb, y1, d), f(ta, y1, d), c1(0), ref); // (one tone: it is one flat wall)
        if (k === 1) A.tri(f(a[0], a[1], d), f(u0, y1, d), f(u0, a[1], d), c1(0), ref);
        if (k === n - 3) A.tri(f(b[0], b[1], d), f(u1, b[1], d), f(u1, y1, d), c1(0), ref);
      }
    }
    // the inside of the arch
    for (let k = 0; k < n - 1; k++) {
      const a = L[k],
        b = L[k + 1],
        q = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5],
        away = f(q[0] * 2 - uc, q[1] * 2 - (y0 + h * 0.4), -th / 2);
      A.quad(f(a[0], a[1], 0), f(b[0], b[1], 0), f(b[0], b[1], -th), f(a[0], a[1], -th), mul(c1(k), 0.86), away);
    }
  };
  // a bell, its crown at y, s: how wide its mouth is
  const bell = (A, x, y, z, s, col) => {
    const P = [[0, 0.1], [-0.08, 0.36], [-0.5, 0.5], [-0.95, 0.66], [-1.2, 0.95], [-1.32, 1.0]],
      n = s > 1.2 ? 10 : 7,
      c = col || GOLD;
    A.skin(P.map(q => A.ring(q[1] * s, y + q[0] * s, n, 0, x, z)).reverse(), (k, i) => (k === 1 || k === 3 ? GOLDL : i % 2 ? c : mul(c, 0.9)));
    A.limb([x, y + 0.3 * s, z], [x, y - 1.5 * s, z], 0.07 * s, 0.13 * s, IRON, 5);
  };
  const vane = (A, x, y, z, s) => {
    A.limb([x, y - 0.3, z], [x, y + 2.6 * s, z], 0.09 * s, 0.05 * s, IRON, 4);
    A.skin([[0.5, 0.05], [0.62, 0.34], [0.95, 0.42], [1.25, 0.3], [1.36, 0.04]].map(q => A.ring(q[1] * s, y + q[0] * s, 6, 0, x, z)), GOLD);
    A.box(x + 0.35 * s, y + 2.0 * s, z, 1.1 * s, 0.28 * s, 0.09 * s, GOLD);
  };
  // roofs. b: half the width; n sides; rot: how the ring is turned
  const roof = (A, kind, y, b, n, rot, h, o) => {
    o = o || {};
    const r = b / Math.cos(Math.PI / n);
    if (kind === 'dome' || kind === 'onion') {
      const m = 8,
        N = Math.max(10, n),
        R = b * 1.06,
        P = kind === 'dome' ? [...Array(m + 1)].map((_, k) => { const a = (k / m) * 1.38; return [Math.sin(a) * h, Math.cos(a) * R]; }) : [[0, 0.86], [0.12, 1.02], [0.28, 1.1], [0.45, 0.96], [0.6, 0.66], [0.75, 0.36], [0.9, 0.14], [1, 0.05]].map(q => [q[0] * h, q[1] * R]);
      A.skin(P.map(q => A.ring(q[1], y + q[0], N, 0)), (k, i) => (o.moss && hsh(i, k + 9) < o.moss * (1 - k / m) ? MOSS[(i + k) % 3] : i % 2 ? COPPER[(i + k * 3) % 4] : mul(COPPER[(i + k) % 4], 0.92)), COPPER[0]);
      // ribs
      if (b > 3) for (let i = 0; i < N; i += 2) for (let k = 0; k < P.length - 1; k++) { const a = (i / N) * TAU, q = j => [Math.cos(a) * (P[j][1] + 0.05), y + P[j][0], Math.sin(a) * (P[j][1] + 0.05)]; A.limb(q(k), q(k + 1), 0.035 * b, 0.035 * b, o.rib || TRIM, 4); }
      const t = y + P[P.length - 1][0];
      if (o.lantern) {
        const s = b * 0.2;
        A.skin([A.ring(s * 1.2, t - 0.2 * s, 8), A.ring(s * 1.2, t + 0.3 * s, 8)], TRIM, TRIM);
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; A.limb([Math.cos(a) * s, t + 0.3 * s, Math.sin(a) * s], [Math.cos(a) * s, t + 2.3 * s, Math.sin(a) * s], 0.13 * s, 0.13 * s, TRIM, 4); }
        if (A.K.LG && o.light) A.skin([A.ring(s * 0.62, t + 0.4 * s, 8), A.ring(s * 0.62, t + 2.2 * s, 8)], (k, i) => (i % 2 ? LAMP : C('#fff0c0')), null, A.K.LG);
        A.skin([[2.2, 1.25], [2.45, 1.25], [3.1, 0.8], [3.7, 0.1]].map(q => A.ring(q[1] * s, t + q[0] * s, 8)), COPPER[1]);
        vane(A, 0, t + 3.6 * s, 0, Math.max(0.7, s * 0.7));
        return t + 5 * s;
      }
      vane(A, 0, t, 0, Math.max(0.6, b * 0.2));
      return t + 2;
    }
    // tiles (or slate, or copper) in courses, each a little over the one below; now and then a hole
    const cols = kind === 'slate' ? SLATE : kind === 'copper' ? COPPER : TILE,
      m = o.m || Math.max(3, Math.round(h / 2.2));
    for (let k = 0; k < m; k++) {
      const u0 = k / m,
        u1 = (k + 1) / m,
        w = u => r * 1.13 * (1 - u) * (1 - 0.13 * Math.sin(u * Math.PI)) + 0.06;
      A.skin([A.ring(w(u0) * 1.05 + 0.05, y + h * u0 - 0.05, n, rot), A.ring(w(u1), y + h * u1, n, rot)], (_, i) => (o.holes && hsh(i + k * 7, n + h) < o.holes ? DARK : mul(cols[(i * 3 + k * 5) % cols.length], 0.92 + 0.16 * hsh(i, k))));
    }
    A.skin([A.ring(r * 1.18, y - 0.35, n, rot), A.ring(r * 1.2, y + 0.02, n, rot)], TRIM, TRIM);
    vane(A, 0, y + h - 0.2, 0, Math.max(0.55, b * 0.2));
    return y + h;
  };
  // a tower. o: x z ry lean, b (half its width), h (to the bell floor), n 4 or 8 sides, bands, top, bell, lit, foot
  const tower = (K, o) => {
    const n = o.n || 4,
      rot = Math.PI / n,
      A = at(K, o.x, o.y || 0, o.z, o.ry, o.ax, o.az),
      b = o.b,
      h = o.h,
      foot = o.foot === undefined ? -4 : o.foot,
      taper = o.taper === undefined ? 0.07 : o.taper,
      w = y => b * (1 + taper * (1 - clamp(y / h, 0, 1))),
      R = (y, k) => A.ring((w(y) * (k || 1)) / Math.cos(Math.PI / n), y, n, rot),
      cols = o.cols || STONE,
      sd = Math.abs(o.seed || Math.round(o.x * 7 + o.z * 3)),
      fl = o.fl || Math.max(3.4, b * 1.25), // (how high a floor is)
      Y = [];
    if (foot < 0) Y.push(foot, 1.0, 1.7);
    else Y.push(foot);
    for (let y = (foot < 0 ? 1.7 : foot) + fl * 0.8; y < h - fl * 0.45; y += o.bands ? fl * 0.5 : fl) Y.push(y);
    Y.push(h);
    for (let k = 0; k < Y.length - 1; k++) {
      const low = foot < 0 && k < 2,
        c = low ? null : o.bands && k % 2 ? GREENM : cols;
      A.skin([R(Y[k]), R(Y[k + 1])], (_, i) => (low ? (k ? SALT : WET[i % 3]) : c === GREENM ? GREENM[i % 2] : mul(c[(i * 3 + k * 5 + sd) % c.length], 0.95 + 0.1 * hsh(i + k, sd))));
      if (!low && !o.bands && k > (foot < 0 ? 2 : 0)) A.skin([R(Y[k] - 0.16, 1 + 0.35 / b), R(Y[k] + 0.2, 1 + 0.35 / b)], TRIM, TRIM);
    }
    // strips up the corners
    if (n === 4 && b > 1.6 && !o.simple)
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const y0 = foot < 0 ? 1.4 : foot,
          q = (y, t) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(v => [sx * (w(y) - 0.1 * b) + v[0] * t, y, sz * (w(y) - 0.1 * b) + v[1] * t]);
        A.skin([q(y0, 0.17 * b), q(h, 0.16 * b)], (_, i) => mul(TRIM, i % 2 ? 0.95 : 1));
      }
    // windows, one above the other
    if (o.win !== 0)
      for (let i = 0; i < n; i += n === 8 ? 2 : 1) {
        const f = A.side(n, i, w);
        for (let y = (foot < 0 ? 2.9 : foot + 1), q = 0; y < h - 2.6; y += fl, q++) {
          const ww = Math.min(1.5, b * 0.42),
            wh = Math.min(fl * 0.62, ww * 2.1),
            t = hsh(i * 5 + q * 3, sd);
          if (t < (o.win === undefined ? 0.22 : 1 - o.win)) continue;
          if (b > 3.4) for (const s of [-1, 1]) pane(A, f, s * b * 0.42, y, ww, wh, o.lit && hsh(i + q * 11 + s, sd) < o.lit);
          else pane(A, f, 0, y, ww, wh, o.lit && hsh(i + q * 11, sd) < o.lit);
        }
      }
    let y = h;
    // the bell floor: an arch in every side, right through, and a bell hanging in it
    if (o.bell !== 0) {
      const bh = o.bh || b * 2.1,
        th = b * 0.28,
        hw = (b * Math.sin(Math.PI / n)) / Math.cos(Math.PI / n);
      A.skin([R(y - 0.3, 1.13), R(y + 0.25, 1.13)], TRIM, mul(TRIM, 0.8));
      y += 0.25;
      for (let i = 0; i < n; i++) {
        const f = A.side(n, i, b);
        archWall(A, f, -hw, hw, y, y + bh, 0, hw * (n === 8 ? 1.25 : 1.22), bh * 0.84, th, k => mul(cols[(k + i) % cols.length], 1.02), 6);
      }
      A.skin([R(y + bh, 1.0), R(y + bh + 0.3, 1.15), R(y + bh + 0.75, 1.15)], TRIM, mul(TRIM, 0.9));
      if (!o.hang) bell(A, 0, y + bh * 0.86, 0, b * (o.bs || 0.5));
      A.hang = [A.T([0, y + bh * 0.86, 0]), b * (o.bs || 0.5)];
      A.limb([-b * 0.8, y + bh * 0.9, 0], [b * 0.8, y + bh * 0.9, 0], b * 0.07, b * 0.07, C('#6b4a34'), 4);
      if (o.lamp && K.LG) A.skin([A.ring(b * 0.2, y + 0.1, 6), A.ring(b * 0.26, y + b * 0.42, 6), A.ring(b * 0.08, y + b * 0.62, 6)], (k, i) => (i % 2 ? LAMP : C('#fff0c0')), null, K.LG);
      A.bell = A.T([0, y + bh * 0.6, 0]);
      y += bh + 0.75;
    }
    if (o.crown) {
      // small points on the corners
      for (let i = 0; i < n; i++) {
        const p = R(y, 1.02)[i];
        A.skin([[0, 0.17], [1.1, 0.15], [1.2, 0.2], [2.7, 0.01]].map(q => A.ring(q[1] * b, y + q[0] * b * 0.5, 4, Math.PI / 4, p[0] * 0.9, p[2] * 0.9)), TRIM);
      }
    }
    const t = o.top || 'tile';
    if (t === 'broken') {
      // the roof went long ago: walls of different height, a young tree in the corner
      const P = R(y),
        Q = P.map((p, i) => [p[0], y + (0.3 + 1.5 * hsh(i, sd + 3)) * b, p[2]]);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          I = k => [P[k][0] * 0.75, P[k][1], P[k][2] * 0.75],
          IQ = k => [Q[k][0] * 0.75, Q[k][1], Q[k][2] * 0.75],
          m = [(P[i][0] + P[j][0]) / 2, y + (0.2 + 0.4 * hsh(i, sd)) * b, (P[i][2] + P[j][2]) / 2],
          mi = [m[0] * 0.75, m[1], m[2] * 0.75],
          c = cols[(i + sd) % cols.length];
        A.quad(P[i], P[j], m, Q[i], c, [0, y, 0]);
        A.tri(P[j], Q[j], m, c, [0, y, 0]);
        A.quad(I(i), I(j), mi, IQ(i), mul(c, 0.8), [m[0] * 3, y, m[2] * 3]);
        A.tri(I(j), IQ(j), mi, mul(c, 0.8), [m[0] * 3, y, m[2] * 3]);
        A.quad(Q[i], m, mi, IQ(i), TRIM, [0, y - 20, 0]);
        A.quad(m, Q[j], IQ(j), mi, TRIM, [0, y - 20, 0]);
      }
      const p = A.T([b * 0.3, y, b * 0.2]);
      K.blob(K.G, p[0], p[1] + b * 0.6, p[2], b * 0.75, b * 0.6, b * 0.75, MOSS[sd % 3], sd, 0.2);
      A.top = y + b;
    } else A.top = roof(A, t, y, b, n === 4 ? 4 : 8, rot, o.rh || b * (t === 'dome' ? 1.15 : t === 'onion' ? 2.1 : t === 'tile' ? 1.9 : 3.6), Object.assign({ holes: o.holes }, o.roof));
    A.deck = h;
    // weed on the foot
    if (foot < 0 && !o.simple)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.27 + sd,
          p = A.T([Math.cos(a) * w(0) * 1.2, 0.1, Math.sin(a) * w(0) * 1.2]);
        K.blob(K.G, p[0], p[1], p[2], 0.34 * b, 0.55, 0.34 * b, WET[k % 3], k, 0.25);
      }
    return A;
  };
  // a row of arches from P to Q ([x, z] each), standing in the water. gap(x, z): leave this one out; it breaks off there
  const arcade = (K, P, Q, y1, n, o) => {
    o = o || {};
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      A = at(K, P[0], 0, P[1], Math.atan2(Q[1] - P[1], Q[0] - P[0])),
      th = o.th || 1.5,
      y0 = o.y0 === undefined ? -3 : o.y0,
      w = L / n,
      f = (u, y, d) => [u, y, -(d || 0) - th / 2];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w,
        c = A.T([u, 0, 0]);
      if (o.gap && o.gap(c[0], c[2])) continue;
      const col = k => STONE[(k + i) % 4];
      archWall(A, f, i * w, (i + 1) * w, y0, y1, u, w * (o.open || 0.72), (y1 - y0) * 0.88, -th, col, 6);
      A.box((i + 0.5) * w, y1, 0, w + 0.05, 0.4, th + 0.7, TRIM);
      A.box(i * w, y0, 0, w * 0.3, 1.2 - y0, th + 0.4, WET[i % 3]);
      A.box((i + 1) * w, y0, 0, w * 0.3, 1.2 - y0, th + 0.4, WET[(i + 1) % 3]);
      if (o.rail) for (let k = 0; k < 3; k++) A.box((i + (k + 0.5) / 3) * w, y1 + 0.4, -th / 2 - 0.1, 0.2, 0.7, 0.2, TRIM);
      if (o.rail) A.box((i + 0.5) * w, y1 + 1.05, -th / 2 - 0.1, w, 0.18, 0.36, TRIM);
    }
    return A;
  };
  // a small house: plaster, a tiled gable, a lit window or two
  const house = (K, x, y, z, ry, s, i, o) => {
    o = o || {};
    const A = at(K, x, y, z, ry),
      w = 4.2 * s,
      d = 3.6 * s,
      h = (2.9 + 1.3 * hsh(i, 3)) * s * (o.tall || 1),
      wall = [C('#efe0bf'), C('#e2b38c'), C('#d9c08a'), C('#e8cdb4'), C('#c9d0b4')][i % 5],
      ov = 0.45 * s,
      rh = 1.7 * s;
    A.box(0, -1.5, 0, w, h + 1.5, d, wall);
    for (const q of [-1, 1]) {
      A.tri([(q * w) / 2, h, -d / 2], [(q * w) / 2, h, d / 2], [(q * w) / 2, h + rh, 0], wall, [0, h, 0]);
      const m = 3;
      for (let k = 0; k < m; k++) {
        const e = t => [h + rh * t + 0.12, q * (d / 2 + ov) * (1 - t)],
          a = e(k / m),
          b = e((k + 1) / m),
          c = TILE[(i + k + (q > 0 ? 1 : 0)) % 4];
        A.quad([-w / 2 - ov, a[0] - 0.05, a[1] + q * 0.12], [w / 2 + ov, a[0] - 0.05, a[1] + q * 0.12], [w / 2 + ov, b[0], b[1]], [-w / 2 - ov, b[0], b[1]], c, [0, h - 3, 0]);
      }
    }
    const f = (u, yy, e) => [u, yy, d / 2 + (e || 0)],
      g = (u, yy, e) => [-u, yy, -d / 2 - (e || 0)],
      l = (u, yy, e) => [w / 2 + (e || 0), yy, u];
    pane(A, f, -w * 0.24, 0, 1.0 * s, 1.9 * s, 0, { col: CLOTHS[i % 6] });
    pane(A, f, w * 0.22, 0.9 * s, 0.8 * s, 1.2 * s, 1);
    pane(A, g, 0, 0.9 * s, 0.8 * s, 1.2 * s, i % 2);
    pane(A, l, 0, 0.9 * s, 0.8 * s, 1.2 * s, i % 3 === 0);
    A.box(w * 0.28, h + rh * 0.3, -d * 0.16, 0.6 * s, 1.7 * s, 0.6 * s, STONE[i % 4]);
    const c = A.T([w * 0.28, h + rh * 0.3 + 1.8 * s, -d * 0.16]);
    if (K.smoke && !o.cold) K.smoke.push(c);
    return A;
  };
  const cypress = (K, x, y, z, s, i) => {
    const c = [C('#3f6048'), C('#4a6c4c'), C('#365643')][i % 3];
    K.limb(K.G, [x, y - 0.4, z], [x, y + 0.9 * s, z], 0.16 * s, 0.14 * s, C('#6b4a34'), 4);
    K.G.frustum(x, y + 0.6 * s, z, 0.62 * s, 0.95 * s, 1.4 * s, 7, c);
    K.G.frustum(x, y + 2.0 * s, z, 0.95 * s, 0.62 * s, 2.2 * s, 7, mul(c, 1.08));
    K.G.frustum(x, y + 4.2 * s, z, 0.62 * s, 0, 2.4 * s, 7, mul(c, 1.16));
  };
  // a line from A to B: washing, or small bells
  const line = (K, P, Q, sag, n, what) => {
    let p = P;
    const m = n + 1,
      dx = Q[0] - P[0],
      dz = Q[2] - P[2],
      l = Math.hypot(dx, dz) || 1,
      G = K.D || K.G;
    for (let k = 1; k <= m; k++) {
      const t = k / m,
        q = [P[0] + dx * t, P[1] + (Q[1] - P[1]) * t - Math.sin(t * Math.PI) * sag, P[2] + dz * t];
      K.limb(K.G, p, q, 0.045, 0.045, IRON, 3);
      if (k < m) {
        if (what === 'bells') {
          K.G.frustum(q[0], q[1] - 0.95, q[2], 0.5, 0.2, 0.8, 6, k % 2 ? GOLD : GOLDL);
        } else {
          const w = 0.55 + 0.35 * hsh(k, l),
            h = 0.9 + 0.7 * hsh(k, l + 2),
            ux = (dx / l) * w,
            uz = (dz / l) * w,
            c = CLOTHS[Math.floor(hsh(k, l + 5) * 6)];
          G.quad([q[0] - ux, q[1], q[2] - uz], [q[0] + ux, q[1], q[2] + uz], [q[0] + ux * 0.9 + 0.2, q[1] - h, q[2] + uz * 0.9], [q[0] - ux * 0.9 + 0.2, q[1] - h, q[2] - uz * 0.9], c, null);
        }
      }
      p = q;
    }
  };
  // stones of what fell
  const rubble = (K, x, z, r, n, rg, y) => {
    for (let k = 0; k < n; k++) {
      const a = rg() * TAU,
        d = Math.sqrt(rg()) * r,
        s = 0.7 + rg() * 1.6,
        A = at(K, x + Math.cos(a) * d, (y || 0) - 0.5 + rg() * 0.5, z + Math.sin(a) * d, rg() * TAU, (rg() - 0.5) * 0.8, (rg() - 0.5) * 0.8);
      if (k % 3 === 0) A.skin([A.ring(0.6 * s, -1, 8), A.ring(0.56 * s, 1.6 * s, 8)], STONE[k % 4], TRIM);
      else A.box(0, -0.8, 0, 1.6 * s, 1.3 * s + 0.8, 1.1 * s, k % 2 ? STONE[k % 4] : MOSS[k % 3]);
    }
  };
  // a saint of the old city, up to the waist in the sea
  const saint = (K, x, z, ry, s) => {
    const A = at(K, x, 0, z, ry, 0.05, 0),
      c = STONE[1],
      e = (r, y, d, ox) => [...Array(8)].map((_, i) => { const a = (i / 8) * TAU; return [(ox || 0) + Math.cos(a) * r * s, y * s, Math.sin(a) * d * s]; });
    A.skin([e(1.7, -3, 1.5), e(1.5, 0.8, 1.2)], WET[0]);
    A.skin([e(1.5, 0.8, 1.2), e(1.2, 2.6, 0.95), e(1.55, 4.3, 0.95), e(1.0, 5.0, 0.7), e(0.36, 5.3, 0.36)], (k, i) => mul(STONE[(k + i) % 3], i % 2 ? 0.94 : 1));
    A.skin([e(0.4, 5.2, 0.4), e(0.72, 5.7, 0.72), e(0.74, 6.4, 0.76), e(0.4, 6.95, 0.45)], (k, i) => mul(c, i % 2 ? 1.02 : 0.96), MOSS[0]);
    // a halo: a gold ring that stands behind the head
    for (let i = 0; i < 12; i++) {
      const q = (k, r) => { const a = (k / 12) * TAU; return [-0.55 * s, (6.35 + Math.cos(a) * r) * s, Math.sin(a) * r * s]; };
      A.quad(q(i, 1.15), q(i + 1, 1.15), q(i + 1, 1.5), q(i, 1.5), GOLD, [9, 6 * s, 0]);
      A.quad(q(i, 1.15), q(i + 1, 1.15), q(i + 1, 1.5), q(i, 1.5).map((v, k) => (k ? v : v + 0.01)), GOLD, [-9, 6 * s, 0]);
    }
    // one hand held out, flat, for the birds
    A.limb([0.3 * s, 4.4 * s, 1.35 * s], [1.6 * s, 3.5 * s, 1.7 * s], 0.42 * s, 0.32 * s, STONE[2], 6);
    A.limb([1.6 * s, 3.5 * s, 1.7 * s], [2.9 * s, 4.0 * s, 1.3 * s], 0.32 * s, 0.24 * s, STONE[2], 6);
    A.box(3.2 * s, 3.95 * s, 1.25 * s, 0.9 * s, 0.22 * s, 0.7 * s, STONE[0]);
    A.limb([0.3 * s, 4.4 * s, -1.35 * s], [0.9 * s, 2.9 * s, -1.2 * s], 0.42 * s, 0.32 * s, STONE[2], 6);
    A.limb([0.9 * s, 2.9 * s, -1.2 * s], [1.5 * s, 3.3 * s, -0.2 * s], 0.3 * s, 0.22 * s, STONE[2], 6);
    A.hand = A.T([3.2 * s, 4.2 * s, 1.25 * s]);
    return A;
  };

  // ---------- out at sea: one of eight, r a dice. It returns how wide it is, where its bell hangs, where a bird can sit ----------
  const SEA = ['square', 'round', 'needle', 'dome', 'broken', 'aqueduct', 'saint', 'roof'];
  // the same tools, writing to a model of the prop kit (boat/prop-kit.js): its own light, its own style
  class PropGeo extends Geo {
    constructor(P) {
      super();
      this.P = P;
      this.m = new Map();
    }
    tri(a, b, c, col) {
      let h = this.m.get(col);
      if (!h) this.m.set(col, (h = '#' + new THREE.Color(col[0], col[1], col[2]).getHexString()));
      this.P.tri(a, b, c, h);
    }
    quad(a, b, c, d, col) {
      this.tri(a, b, c, col);
      this.tri(a, c, d, col);
    }
  }
  const sea = (kind, seed, far) => {
    const nw = seaPlace('spire ' + kind, seed, far);
    if (nw) return nw;
    const o = { r: 3, sit: null, bell: null };
    o.mesh = prop(seed, P => {
      const G = new PropGeo(P);
      const rg = rng(seed * 17 + 5),
        K = { G, limb: (g, a, b, r0, r1, c, n) => P.beam([a, b], u => lerp(r0, r1, u) + 0.004, far ? 3 : n || 4, '#' + new THREE.Color(...c).getHexString()), blob: (g, x, y, z, rx, ry, rz, c) => far || G.frustum(x, y - ry, z, rx, rx * 0.5, ry * 1.6, 6, c) },
        ln = () => (rg() - 0.5) * 0.09,
        T = q => {
          const A = tower(K, Object.assign({ x: 0, z: 0, ry: rg() * TAU, ax: ln(), az: ln(), seed, simple: far, win: far ? 0.45 : 0.8, bs: 0.46, hang: 1 }, q));
          o.r = q.b * 1.3;
          if (A.hang) { o.bell = A.hang[0]; o.bs = A.hang[1] / 0.62; }
          o.sit = A.T([0, A.top + 0.6, 0]);
          return A;
        };
      if (kind === 'square') T({ b: 2.1 + rg() * 0.7, h: 9 + rg() * 8, top: 'tile', holes: 0.16 });
      else if (kind === 'round') T({ b: 2.1 + rg() * 0.6, h: 11 + rg() * 9, n: 8, top: 'dome', bands: rg() < 0.5 });
      else if (kind === 'needle') T({ b: 1.7 + rg() * 0.5, h: 7 + rg() * 5, top: rg() < 0.5 ? 'copper' : 'slate', crown: 1, holes: 0.08 });
      else if (kind === 'broken') T({ b: 2.3 + rg() * 0.8, h: 7 + rg() * 9, top: 'broken', bell: 0 });
      else if (kind === 'dome') {
        const b = 5 + rg() * 2.5,
          A = at(K, 0, 0, 0, rg() * TAU, ln(), ln());
        A.skin([A.ring(b * 1.04, -4, 12), A.ring(b, 1, 12)], (k, i) => WET[i % 3]);
        A.skin([A.ring(b, 1, 12), A.ring(b, 3.4, 12), A.ring(b * 1.07, 3.6, 12), A.ring(b * 1.07, 4.1, 12)], (k, i) => (k ? TRIM : STONE[i % 4]), TRIM);
        for (let i = 0; i < 12; i += far ? 2 : 1) pane(A, A.side(12, i, b * Math.cos(Math.PI / 12)), 0, 1.0, b * 0.2, 2.0, 0);
        A.top = roof(A, 'dome', 4.0, b * 0.97, 12, 0, b * 0.95, { lantern: 1, moss: 0.4 });
        o.r = b + 0.6;
        o.sit = A.T([0, A.top + 0.6, 0]);
      } else if (kind === 'aqueduct') {
        const n = 2 + Math.floor(rg() * 3),
          a = rg() * TAU,
          w = 6.5,
          h = 8 + rg() * 5,
          q = s => [Math.cos(a) * s * (n / 2) * w, Math.sin(a) * s * (n / 2) * w];
        const A = arcade(K, q(-1), q(1), h, n, { th: 2.0 });
        // it goes on for a little, and stops
        A.box(-w * 0.18, -3, 0, w * 0.42, h * 0.7 + 3, 2.0, STONE[1]);
        A.box(n * w + w * 0.1, -3, 0, w * 0.3, h * 0.45 + 3, 2.0, STONE[2]);
        o.line = [];
        for (let i = 0; i <= n; i++) {
          const p = A.T([i * w, 0, 0]);
          o.line.push([p[0], p[2]]);
        }
        o.r = 1.6;
        o.sit = A.T([w * (n - 0.5), h + 0.4, 0]);
      } else if (kind === 'saint') {
        const A = saint(K, 0, 0, rg() * TAU, 1.25 + rg() * 0.4);
        o.r = 2.6;
        o.sit = A.hand;
      } else if (kind === 'roof') {
        // the ridge of a big house, two chimneys, and somebody's nest
        const A = at(K, 0, 0, 0, rg() * TAU, 0, 0.03),
          l = 7 + rg() * 5,
          H = 4.4;
        for (const s of [-1, 1]) {
          for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) {
            const y = t => lerp(-1.6, H, t),
              z = t => s * lerp(5.6, 0, t),
              x = t => lerp(-l, l, t);
            A.quad([x(i / 4), y(k / 4) - 0.1, z(k / 4) + s * 0.12], [x((i + 1) / 4), y(k / 4) - 0.1, z(k / 4) + s * 0.12], [x((i + 1) / 4), y((k + 1) / 4), z((k + 1) / 4)], [x(i / 4), y((k + 1) / 4), z((k + 1) / 4)], k ? (hsh(i * 3 + k, seed + s) < 0.12 ? DARK : TILE[(i * 3 + k + (s > 0 ? 2 : 0)) % 4]) : WET[i % 3], [0, -9, 0]);
          }
          A.tri([s * (l - 0.5), H - 0.2, 0], [s * (l - 0.5), -2, 5.4], [s * (l - 0.5), -2, -5.4], STONE[1], [0, 0, 0]);
          A.box(s * l * 0.55, 2, 1.2 * s, 1.5, 4.8, 1.3, STONE[2]);
          A.box(s * l * 0.55, 6.6, 1.2 * s, 1.9, 0.4, 1.7, TRIM);
        }
        A.box(0, H - 0.12, 0, 2 * l + 0.4, 0.4, 0.7, TILE[3]);
        const c = [l * 0.55, 7.0, 1.2];
        A.skin([A.ring(1.1, c[1], 8, 0, c[0], c[2]), A.ring(1.5, c[1] + 0.5, 8, 0, c[0], c[2]), A.ring(1.1, c[1] + 0.55, 8, 0, c[0], c[2])], C('#8a6f4a'), C('#6e5738'));
        o.r = 5;
        o.sit = A.T([c[0], c[1] + 0.6, c[2]]);
      }
    });
    return o;
  };
  return { PropGeo, C, mul, hsh, STONE, TRIM, WET, SALT, TILE, COPPER, SLATE, GOLD, DARK, IRON, LAMP, MOSS, CLOTHS, GREENM, at, archLine, archWall, pane, bell, vane, roof, tower, arcade, house, cypress, line, rubble, saint, SEA, sea };
})();

// ---------- the islands ----------
function* sunkIsle(kind, K) {
  const W = SUNKY,
    { C, mul, STONE, TRIM, TILE, WET, MOSS, GOLD, at } = W,
    { G, R, thc, HX, HZ, rA, topY, limb, blob, seed } = K,
    rg = rng(seed * 317 + 91),
    ux = Math.cos(thc),
    uz = Math.sin(thc),
    vx = -uz,
    vz = ux,
    pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r],
    // (a place: along the way in, and to the side of it)
    pl = (al, ac) => [ux * al + vx * ac, uz * al + vz * ac],
    jetNear = (x, z, m) => {
      const J = K.JET();
      if (!J) return false;
      const al = x * Math.cos(J.ja) + z * Math.sin(J.ja),
        sd = Math.abs(-x * Math.sin(J.ja) + z * Math.cos(J.ja));
      return al > J.r0j - 8 && al < J.r0j + J.jl + 18 && sd < m;
    },
    full = [], // (what is taken: x, z, r)
    taken = (x, z, r) => full.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r) || jetNear(x, z, r + 3),
    put = (x, z, r) => full.push([x, z, r]),
    dry = (x, z, m) => Math.hypot(x, z) < rA(Math.atan2(z, x)) - m,
    T = o => {
      const one = o.as && greatSet(K, o.as, o.x, o.y, o.z, o.ry - Math.PI / 2), // (a great one is a model by itself)
        A = one ? Object.assign(at(greatNul(K), o.x, o.y, o.z, o.ry, o.ax, o.az), (({ bell, hang, top, deck }) => ({ bell, hang, top, deck }))(W.tower(greatNul(K), o))) : W.tower(K, o);
      put(o.x, o.z, o.b * 1.6);
      if (!dry(o.x, o.z, 0)) K.solid(o.x, o.z);
      return A;
    },
    // small houses wherever there is room
    homes = (n, s0, s1, m) => {
      const L = [];
      for (let t = 0; t < 500 && L.length < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.2),
          s = s0 + rg() * (s1 - s0);
        if (!dry(x, z, m || 4) || taken(x, z, 3.3 * s)) continue;
        W.house(K, x, topY(x, z), z, Math.atan2(-ux, uz) + Math.PI + (rg() - 0.5) * 0.9, s, L.length + (seed % 5), { tall: 1 + rg() * 0.7 });
        put(x, z, 2.7 * s);
        L.push([x, z]);
      }
      return L;
    },
    trees = (n, m) => {
      for (let t = 0, k = 0; t < 300 && k < n; t++) {
        const [x, z] = pol(rg() * TAU, Math.sqrt(rg()) * R * 1.2);
        if (!dry(x, z, m || 2.5) || taken(x, z, 1.2)) continue;
        W.cypress(K, x, topY(x, z), z, 1.1 + rg() * 0.9, k++);
        put(x, z, 1.4);
      }
    },
    // tower tops in the water round the shore, all sorts
    ring = function* (n, r0, r1, o) {
      const TP = ['tile', 'dome', 'copper', 'tile', 'slate', 'onion', 'broken'],
        L = [];
      for (let k = 0; k < n; k++) {
        const a = thc + o.from + ((k + 0.5) / n) * (TAU - 2 * o.from) + (rg() - 0.5) * 0.12,
          [x, z] = pol(a, rA(a) + r0 + rg() * (r1 - r0)),
          b = o.b0 + rg() * (o.b1 - o.b0),
          t = TP[(k * 3 + seed) % 7];
        if (taken(x, z, b * 1.6)) continue;
        const A = T({ x, z, b, h: o.h0 + rg() * (o.h1 - o.h0), ry: rg() * TAU, ax: (rg() - 0.5) * 0.08, az: (rg() - 0.5) * 0.08, n: t === 'dome' || t === 'onion' ? 8 : 4, top: t, crown: t === 'copper', bands: k % 4 === 1, bell: t === 'broken' ? 0 : 1, lit: o.lit, holes: 0.08 });
        L.push([x, z, A]);
        yield 0;
      }
      return L;
    };
  // ---- no cliffs: the land stands on the old city's walls, all the way round ----
  {
    const n = Math.round((TAU * R) / 5.6),
      P = [...Array(n)].map((_, i) => { const a = thc + ((i + 0.5) / n) * TAU; return [...pol(a, rA(a) + 2.3), a, topY(...pol(a, rA(a) - 1.5))]; });
    for (let i = 0; i < n; i++) {
      const p = P[i],
        q = P[(i + 1) % n],
        am = wrapA(p[2] + Math.PI / n - thc),
        mx = (p[0] + q[0]) / 2,
        mz = (p[1] + q[1]) / 2;
      if (kind === 'capital' && Math.abs(am) < 0.95) continue; // (the loggia stands there)
      if ((am > -0.42 && am < 0.16) || jetNear(mx, mz, 1.5)) continue; // (the stair, the jetty)
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        A = at(K, p[0], 0, p[1], Math.atan2(q[1] - p[1], q[0] - p[0])),
        t = W.hsh(i, seed),
        y = Math.max(p[3], q[3]) + 0.25 + (t < 0.16 ? -1.3 : 0),
        f = (u, h, d) => [u, h, -(d || 0)],
        c = k => mul(STONE[(i + k) % 4], 0.94 + 0.08 * W.hsh(i, k)),
        ins = [l / 2, y / 2, 9];
      if (great('sunk seawall1')) {
        const m = A.T([l / 2, 0, 0]);
        seaSet(K, 'sunk seawall' + (t < 0.35 ? 3 : t > 0.8 ? 2 : 1), [mul(C(['#d4cdbf', '#ccc4b5', '#dad4c8', '#c6beae'][i % 4]), 0.95 + 0.08 * W.hsh(i, 1))], m[0], y, m[2], Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI, (l / 5.6) * 1.01, 1, 1);
        if (t < 0.16) W.rubble(K, mx * 1.03, mz * 1.03, 2.5, 3, rg);
        if (i % 8 === 0) yield 0;
        continue;
      }
      A.quad(f(0, -4, 0.7), f(l, -4, 0.7), f(l, 1.2, 0.35), f(0, 1.2, 0.35), WET[i % 3], ins);
      A.quad(f(0, 1.2, 0.35), f(l, 1.2, 0.35), f(l, 1.8, 0.3), f(0, 1.8, 0.3), W.SALT, ins);
      A.quad(f(0, 1.8, 0.3), f(l, 1.8, 0.3), f(l, y, 0), f(0, y, 0), c(1), ins);
      A.quad(f(0, y, 0.3), f(l, y, 0.3), f(l, y + 0.05, -5), f(0, y + 0.05, -5), mul(TRIM, 0.95), [l / 2, -9, 0]);
      A.quad(f(0, y - 0.5, 0.35), f(l, y - 0.5, 0.35), f(l, y, 0.35), f(0, y, 0.35), TRIM, ins);
      // cellars and water gates, half under; a buttress between them
      if (t > 0.3) W.pane(A, (u, h, d) => f(u, h, d + 0.36), l / 2, -1.4, l * 0.46, Math.min(y, 6.6), 0, { m: 5 });
      if (i % 2) A.skin([[[-0.7, -4, -1.5], [0.7, -4, -1.5], [0.7, -4, 0.5], [-0.7, -4, 0.5]], [[-0.7, 1.4, -1.2], [0.7, 1.4, -1.2], [0.7, 1.4, 0.5], [-0.7, 1.4, 0.5]], [[-0.55, y - 0.7, -0.5], [0.55, y - 0.7, -0.5], [0.55, y - 0.7, 0.5], [-0.55, y - 0.7, 0.5]]], (k, j) => (k ? c(j) : WET[j % 3]), TRIM);
      if (t < 0.16) W.rubble(K, mx * 1.03, mz * 1.03, 2.5, 3, rg);
      if (t > 0.86) blob(G, mx * 0.99, y + 0.1, mz * 0.99, 1.6, 0.9, 1.6, MOSS[i % 3], i, 0.2);
      if (i % 8 === 0) yield 0;
    }
  }
  if (kind === 'capital') {
    yield 'sunk: the basilica';
    // ---- the great dome, at the head of the bay, its front to whoever comes in ----
    const y0 = topY(HX, HZ) - 1.5,
      ry = thc,
      B0 = 12.5,
      NEW = greatSet(K, 'great basilica', HX, y0, HZ, ry - Math.PI / 2),
      KN = NEW ? greatNul(K) : K,
      D = at(KN, HX, y0, HZ, ry);
    put(HX, HZ, 21);
    // the body, square, and the drum on it
    D.box(0, -3, 0, 27, 13, 27, STONE[0]);
    D.box(0, 10, 0, 28.6, 0.9, 28.6, TRIM);
    for (let i = 0; i < 4; i++) {
      const f = D.side(4, i, 13.5);
      if (i) for (const u of [-9, -4.5, 0, 4.5, 9]) W.pane(D, f, u, 2.2, 1.9, 5.6, (u + i) % 2);
      const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i];
      const c = D.T([p[0] * 12.2, 0, p[1] * 12.2]);
      W.tower(KN, { x: c[0], y: y0, z: c[2], ry, b: 2.0, h: 15, foot: 9, top: 'dome', n: 8, bh: 3.6, taper: 0, win: 0, seed: i });
    }
    D.skin([D.ring(B0, 10.8, 16), D.ring(B0, 17.6, 16), D.ring(B0 * 1.07, 17.9, 16), D.ring(B0 * 1.07, 18.8, 16)], (k, i) => (k ? TRIM : STONE[i % 4]), TRIM);
    for (let i = 0; i < 16; i++) W.pane(D, D.side(16, i, B0 * Math.cos(Math.PI / 16)), 0, 11.6, 2.1, 5.0, 1);
    const top = W.roof(D, 'dome', 18.7, B0, 16, 0, 13.5, { lantern: 1, light: 1, rib: GOLD });
    // the front: a gable with a round window, a deep door, steps down into the water
    {
      const f = (u, y, d) => [21 + (d || 0), y, u],
        w = 9;
      D.box(17, -3, 0, 8, 18, 2 * w, STONE[2]);
      D.tri([21, 15, -w - 1], [21, 15, w + 1], [21, 22.5, 0], TRIM, [0, 15, 0]);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const q = t => [15 + 7.5 * t, s * (w + 1.2) * (1 - t)];
          D.quad([12, q(k / 4)[0], q(k / 4)[1] + s * 0.15], [21.8, q(k / 4)[0], q(k / 4)[1] + s * 0.15], [21.8, q((k + 1) / 4)[0] + 0.1, q((k + 1) / 4)[1]], [12, q((k + 1) / 4)[0] + 0.1, q((k + 1) / 4)[1]], TILE[(k + (s > 0 ? 1 : 0)) % 4], [16, 5, 0]);
        }
        D.box(20.6, -3, s * w, 2.6, 20, 2.6, TRIM);
        W.vane(D, 20.6, 17, s * w, 1.1);
        W.pane(D, f, s * 5.4, 0.5, 2.4, 5.2, 0);
      }
      W.pane(D, f, 0, 0, 4.6, 8.2, 1, { m: 6 });
      // the round window: twelve petals of coloured glass, lit from behind
      const cy = 12.6,
        q = (a, r, d) => f(Math.cos(a) * r, cy + Math.sin(a) * r, d);
      for (let k = 0; k < 16; k++) D.quad(q((k / 16) * TAU, 2.7, 0.25), q(((k + 1) / 16) * TAU, 2.7, 0.25), q(((k + 1) / 16) * TAU, 3.3, 0.3), q((k / 16) * TAU, 3.3, 0.3), GOLD, [0, cy, 0]);
      const GL = ['#4fc0c8', '#f0b84a', '#e0705a', '#7fd0a0'].map(C);
      for (let k = 0; k < 16; k++) D.tri(q((k / 16) * TAU, 2.7, 0.22), q(((k + 1) / 16) * TAU, 2.7, 0.22), q(0, 0, 0.22), GL[k % 4], null, KN.LG);
      for (let k = 0; k < 6; k++) D.box(22 + k * 1.1, -4 - k * 0.55, 0, 1.2, 4, 14 + k * 1.4, k % 2 ? TRIM : STONE[1]);
    }
    K.lms.push({ x: HX, z: HZ, r: 14, name: 'the great dome', id: 'greatdome' });
    yield 0;
    // ---- the campanile: on the point of the bay, a little out of true, the city's lamp under its gold bell ----
    let ta = thc + 0.45;
    for (let a = thc + 0.35; a < thc + 1.15; a += 0.02) if (rA(a) > rA(ta)) ta = a;
    let tb = thc - 0.5;
    for (let a = thc - 1.15; a < thc - 0.4; a += 0.02) if (rA(a) > rA(tb)) tb = a;
    const cp = pol(ta, rA(ta) - 7),
      cA = T({ as: 'great campanile', x: cp[0], z: cp[1], y: topY(...cp) - 1.5, foot: 0, b: 4.6, h: 41, fl: 6.4, ry: thc, ax: -0.035, az: -0.05, bh: 10.5, bs: 0.56, top: 'tile', rh: 13, crown: 1, lit: 0.35, lamp: 1, seed: 4 });
    K.big(cA.bell[0], cA.bell[1], cA.bell[2], 9);
    K.lms.push({ x: cp[0], z: cp[1], r: 6, name: 'the leaning campanile', id: 'campanile' });
    yield 0;
    // ---- the clock tower on the other point. It stopped when the water reached the bell floor of the fish market ----
    const ck = pol(tb, rA(tb) - 6),
      kA = T({ as: 'great clock', x: ck[0], z: ck[1], y: topY(...ck) - 1.5, foot: 0, b: 3.7, h: 22, ry: thc, bh: 6, top: 'copper', rh: 15, crown: 1, lit: 0.4, seed: 9 });
    for (let i = 0; i < 4; i++) {
      const f = kA.side(4, i, 3.72),
        q = (a, r, d) => f(Math.sin(a) * r, 18.4 + Math.cos(a) * r, d);
      for (let k = 0; k < 12; k++) {
        kA.tri(q((k / 12) * TAU, 2.5, 0.4), q(((k + 1) / 12) * TAU, 2.5, 0.4), q(0, 0, 0.4), C('#f6edd2'), [0, 18.4, 0]);
        kA.quad(q((k / 12) * TAU, 2.5, 0.42), q(((k + 1) / 12) * TAU, 2.5, 0.42), q(((k + 1) / 12) * TAU, 3.0, 0.3), q((k / 12) * TAU, 3.0, 0.3), GOLD, [0, 18.4, 0]);
      }
      for (const [a, l, w] of [[2.0, 2.0, 0.13], [-1.1, 1.35, 0.2]]) kA.quad(q(a + 1.57, w, 0.5), q(a, l, 0.5), q(a - 1.57, w, 0.5), q(a + 3.14, 0.4, 0.5), W.IRON, [0, 18.4, 0]);
    }
    K.lms.push({ x: ck[0], z: ck[1], r: 5, name: 'the stopped clock', id: 'stoppedclock' });
    yield 'sunk: the square of water';
    // ---- the loggia: arches all round the still water, with a walk on top ----
    {
      const P = [];
      for (let a = tb + 0.16; a <= ta - 0.14; a += 0.004) {
        const p = pol(a, rA(a) + 1.6);
        if (!P.length || Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]) >= 10.5) P.push(p);
      }
      for (let i = 0; i < P.length - 1; i++) {
        W.arcade(K, P[i], P[i + 1], 6.2, 2, { rail: 1, th: 2.4, gap: (x, z) => jetNear(x, z, 4.2) });
        const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
        put(m[0], m[1], 3);
        if (i % 2 && !jetNear(m[0], m[1], 6)) {
          // an awning over the walk
          const A = at(K, P[i][0], 6.6, P[i][1], Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]));
          for (let k = 0; k < 6; k++) A.quad([2 + k, 2.9, 1.2], [3 + k, 2.9, 1.2], [3 + k, 2.1, -1.8], [2 + k, 2.1, -1.8], k % 2 ? TRIM : W.CLOTHS[i % 3], [5, -9, 0]);
          for (const u of [2.1, 7.9]) for (const w of [1.1, -1.7]) A.limb([u, 0, w], [u, w > 0 ? 2.9 : 2.1, w], 0.08, 0.08, K.P.wood, 4);
        }
        yield 0;
      }
    }
    // ---- the great ring of tower tops, and what is left of the aqueduct between them ----
    const L = yield* ring(13, 7, 17, { from: 0.8, b0: 2.2, b1: 3.6, h0: 9, h1: 25, lit: 0.3 });
    for (let k = 0; k < L.length - 1; k++) {
      const a = L[k],
        b = L[k + 1],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (k % 3 === 1 || d > 42) continue;
      // (it may not cut through the land)
      if ([0.25, 0.5, 0.75].some(t => dry(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -2.5))) continue;
      const q = 3.4 / d,
        P = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q],
        Q = [b[0] + (a[0] - b[0]) * q, b[1] + (a[1] - b[1]) * q],
        n = Math.max(2, Math.round((d - 7) / 6.2)),
        br = k % 3 === 2 ? Math.floor(n / 2) : -1;
      let i = 0;
      W.arcade(K, P, Q, 8.4, n, { th: 1.8, gap: () => i++ === br });
      for (let t = 0.5; t < n; t += 1.5) K.solid(P[0] + ((Q[0] - P[0]) * t) / n, P[1] + ((Q[1] - P[1]) * t) / n);
      yield 0;
    }
    // ---- where people live: up on the old roofs ----
    const H = homes(17, 1.05, 1.5, 6);
    trees(15);
    yield 0;
    // washing from house to house, a flag line from the campanile to the dome
    for (let k = 0; k < H.length; k++) {
      let j = -1;
      for (let i = k + 1; i < H.length; i++) { const d = Math.hypot(H[i][0] - H[k][0], H[i][1] - H[k][1]); if (d > 7 && d < 15) j = i; }
      if (j > 0 && k % 2 === 0) W.line(K, [H[k][0], topY(...H[k]) + 5, H[k][1]], [H[j][0], topY(...H[j]) + 5, H[j][1]], 1, 6);
    }
    W.line(K, cA.T([0, 30, 0]), D.T([20.6, 17.6, 9]), 5, 16);
    W.line(K, kA.T([0, 21, 0]), D.T([20.6, 17.6, -9]), 3, 11);
    // a saint in the water of the square
    {
      const p = pl(Math.max(rA(thc) + 17, R * 0.62), 12);
      W.saint(K, p[0], p[1], thc + 0.4, 1.35);
      K.solid(p[0], p[1]);
    }
    for (const [al, ac, a] of [[R * 0.52, -9, 1], [R * 0.75, 17, 2.2], [R * 0.86, -16, 0.3], [R * 0.45, 8, 2.8]]) { const p = pl(al, ac); if (!dry(p[0], p[1], -4) && !jetNear(p[0], p[1], 5)) K.boat(p[0], p[1], a); }
  } else if (kind === 'campanile') {
    yield 'sunk: the bell tower';
    const y0 = topY(HX * 0.3, HZ * 0.3) - 1.5,
      A = T({ x: HX * 0.3, z: HZ * 0.3, y: y0, foot: 0, b: 6.4, h: 43, fl: 7.6, bands: 1, ry: thc + 0.35, ax: 0.05, az: 0.055, bh: 12, bs: 0.5, top: 'dome', rh: 8, crown: 1, win: 1, roof: { lantern: 1 }, lamp: 1, seed: 3 });
    put(HX * 0.3, HZ * 0.3, 11);
    K.lms.push({ x: HX * 0.3, z: HZ * 0.3, r: 8, name: 'the bell tower', id: 'belltower' });
    // galleries: a row of small arches under every third band
    for (const y of [15, 29]) {
      const w = 6.4 * (1 + 0.07 * (1 - y / 43));
      for (let i = 0; i < 4; i++) {
        const f = A.side(4, i, w + 1.5);
        for (let k = -2; k <= 2; k++) W.archWall(A, f, k * 3.1 - 1.55, k * 3.1 + 1.55, y, y + 3.5, k * 3.1, 2.2, 3.0, 0.5, STONE[2], 4);
      }
      A.box(0, y - 0.5, 0, 2 * w + 3.8, 0.5, 2 * w + 3.8, TRIM);
      A.box(0, y + 3.5, 0, 2 * w + 3.8, 0.45, 2 * w + 3.8, TRIM);
    }
    yield 0;
    // the church it belonged to: one wall, with its great window, and what fell
    {
      const a = thc + Math.PI + 0.5,
        p = pol(a, rA(a) + 5),
        B2 = at(K, p[0], 0, p[1], a + Math.PI / 2 + 0.2, 0.04, 0),
        f = (u, y, d) => [u, y, -(d || 0)];
      W.archWall(B2, f, -9, 9, -3, 17, 0, 8.5, 16, 1.8, k => STONE[k % 4], 8);
      B2.tri([-9, 17, 0], [9, 17, 0], [2, 24, 0], STONE[1], [0, 17, -9]);
      B2.tri([-9, 17, 1.8], [9, 17, 1.8], [2, 24, 1.8], STONE[1], [0, 17, 9]);
      B2.quad([-9, 17, 0], [-9, 17, 1.8], [2, 24, 1.8], [2, 24, 0], TRIM, [0, 0, 1]);
      B2.quad([9, 17, 0], [9, 17, 1.8], [2, 24, 1.8], [2, 24, 0], TRIM, [0, 0, 1]);
      for (const u of [-9.6, 9.6]) B2.box(u, -3, 0.9, 2.6, 15, 4, STONE[2]);
      for (const u of [-7, 7]) { const q = B2.T([u, 0, 0]); K.solid(q[0], q[2]); }
    }
    yield* ring(5, 6, 16, { from: 0.9, b0: 1.7, b1: 2.6, h0: 5, h1: 12 });
    for (let k = 0; k < 4; k++) { const a = thc + 1 + k * 1.4, p = pol(a, rA(a) + 1); W.rubble(K, p[0], p[1], 5, 8, rg); }
    trees(6);
  } else if (kind === 'bells') {
    yield 'sunk: a shoal of steeples';
    const TOPS = ['copper', 'tile', 'slate', 'copper', 'onion', 'dome'],
      L = [];
    // on the bank and in the water all round it, the tallest in the middle
    for (let t = 0; t < 900 && L.length < 26; t++) {
      const a = rg() * TAU,
        d = Math.sqrt(rg()) * (R + 22),
        [x, z] = pol(a, d),
        b = L.length < 3 ? 3.3 - 0.3 * L.length : 1.5 + rg() * 1.1;
      if ((L.length < 3 && d > R * 0.4) || taken(x, z, b * 1.6 + 2.6)) continue;
      if (Math.abs(wrapA(a - thc)) < 0.3 && d > rA(a) * 0.6) continue;
      const land = dry(x, z, 2),
        wet = !dry(x, z, -2);
      if (!land && !wet) continue;
      const k = L.length,
        tp = TOPS[k % 6],
        h = k < 3 ? 26 - 5 * k : 7 + rg() * 13 * (1 - (0.5 * d) / (R + 22)),
        A = T({ x, z, y: land ? topY(x, z) - 1 : 0, foot: land ? 0 : -4, b, h, ry: rg() * TAU, ax: (rg() - 0.5) * 0.12, az: (rg() - 0.5) * 0.12, n: tp === 'dome' || tp === 'onion' ? 8 : 4, top: tp, crown: k % 2, bs: 0.62, bh: b * 2.5, bands: k % 5 === 3, lit: 0.25, lamp: k < 3, seed: k + 2 });
      L.push(A);
      yield 0;
    }
    // ropes with small bells from steeple to steeple
    for (let k = 0, m = 0; k < L.length && m < 12; k++)
      for (let j = k + 1; j < L.length; j++) {
        const P = L[k].bell,
          Q = L[j].bell,
          d = Math.hypot(P[0] - Q[0], P[2] - Q[2]);
        if (d > 24 || d < 9 || (k * 7 + j) % 3) continue;
        W.line(K, P, Q, 2.2, Math.round(d / 2.4), 'bells');
        m++;
        break;
      }
    homes(4, 1, 1.25);
    trees(6);
    K.lms.push({ x: L[0].T([0, 0, 0])[0], z: L[0].T([0, 0, 0])[2], r: 6, name: 'the steeples', id: 'steeples' });
  } else if (kind === 'gate') {
    yield 'sunk: the silent gate';
    // ---- the arch, off the shore beside the landing: you sail through it along the coast ----
    const a = thc + 0.95,
      s = 17, // (from the middle of a pier to the middle of the arch)
      m = pol(a, rA(a) + s + 5),
      NEW = greatSet(K, 'great gate', m[0], 0, m[1], a),
      A = at(NEW ? greatNul(K) : K, m[0], 0, m[1], a),
      f = (u, y, d) => [u, y, (d || 0) + 4.5];
    W.archWall(A, f, -s - 5, s + 5, -5, 40, 0, 2 * s - 9, 35, 9, k => STONE[k % 4], 12);
    for (const q of [-1, 1]) {
      const px = q * s;
      A.box(px, -5, 0, 12, 6.3, 12, WET[1]);
      A.box(px, 1.3, 0, 12, 0.7, 12, W.SALT);
      A.box(px, 2, 0, 11.2, 3, 11, TRIM);
      A.box(px, 20.5, 0, 11, 1, 10.4, TRIM);
      // a figure in a niche on either side, a finger on her lips
      for (const z of [-1, 1]) {
        const g = (u, y, d) => [px + u, y, z * (4.5 + (d || 0))];
        W.pane(A, g, 0, 6, 3.6, 9, 0, { m: 6, col: mul(STONE[3], 0.62) });
        const e = (r, y) => [...Array(7)].map((_, i) => { const t = (i / 7) * TAU; return [px + Math.cos(t) * r, y, z * 5 + Math.sin(t) * r * 0.6]; });
        A.skin([e(1.1, 6), e(0.8, 9), e(1.05, 11.4), e(0.35, 12.3), e(0.62, 12.7), e(0.6, 13.6), e(0.2, 14.1)], (k, i) => (i % 2 ? TRIM : STONE[2]), TRIM);
        A.limb([px + 0.9, 11, z * 5.3], [px + 0.8, 10.4, z * 6.3], 0.26, 0.22, TRIM, 5);
        A.limb([px + 0.8, 10.4, z * 6.3], [px + 0.1, 12.6, z * 5.8], 0.2, 0.1, TRIM, 5);
        // a small bell under it: no clapper
      }
      for (const z of [-3, 3]) { const p = A.T([px, 0, z]); K.solid(p[0], p[2]); }
      // turrets on the shoulders
      const t = A.T([px, 0, 0]);
      W.tower(K, { x: t[0], z: t[2], y: 41, foot: 0, b: 3, h: 5, ry: a, bell: 0, top: 'copper', rh: 10, win: 1, taper: 0, seed: q + 3 });
      yield 0;
    }
    // over the arch: a frieze, a row of small windows, a gable with a closed eye
    A.box(0, 40, 0, 2 * s + 12, 1.2, 11, TRIM);
    for (const z of [-1, 1]) {
      A.tri([-10, 41.2, z * 4.6], [10, 41.2, z * 4.6], [0, 50, z * 4.6], STONE[2], [0, 41, 0]);
      for (let k = 0; k <= 8; k++) {
        // the shut eye: a lid and its lashes
        const t = k / 8,
          e = q => [lerp(-3.6, 3.6, q), 45.4 - 1.5 * Math.sin(q * Math.PI), z * 4.9];
        if (k < 8) A.limb(e(t), e((k + 1) / 8), 0.3, 0.3, GOLD, 4);
        if (k % 2 === 0) A.limb(e(t), [e(t)[0] * 1.25, e(t)[1] - 1.2, z * 5], 0.18, 0.08, GOLD, 4);
      }
    }
    for (const x of [-1, 1]) A.quad([x * 10.6, 41.0, -5.2], [x * 10.6, 41.0, 5.2], [0, 50.6, 5.2], [0, 50.6, -5.2], TILE[x > 0 ? 0 : 1], [0, 30, 0]);
    K.gate(m[0], m[1], a, s - 5);
    K.lms.push({ x: m[0], z: m[1], r: 8, name: 'the Silent Gate', id: 'silentgate' });
    yield 0;
    // ---- the city wall it was the gate of: it goes up onto the land in broken pieces ----
    const wl = (P, Q, h, n, br) => {
      let i = 0;
      W.arcade(K, P, Q, h, n, { th: 2.6, open: 0.55, gap: () => i++ === br });
    };
    const w0 = A.T([-s - 5, 0, 0]);
    {
      const p = pol(a + 0.32, rA(a + 0.32) - 6);
      wl([w0[0], w0[2]], p, 13, 3, -1);
      const p2 = pol(a + 1.0, rA(a + 1.0) - 5);
      wl(p, p2, 10, 4, 2);
    }
    const w1 = A.T([s + 5, 0, 0]),
      far = A.T([s + 24, 0, 3]);
    wl([w1[0], w1[2]], [far[0], far[2]], 11, 3, 1);
    for (const q of [w1, far]) K.solid(q[0], q[2]);
    // a guard tower on the hill, empty; a few more in the water behind
    T({ x: HX * 0.7, z: HZ * 0.7, y: topY(HX * 0.7, HZ * 0.7) - 1.5, foot: 0, b: 4, h: 20, ry: thc, top: 'broken', bell: 0, seed: 7 });
    yield* ring(6, 7, 17, { from: 1.7, b0: 1.8, b1: 2.8, h0: 6, h1: 14 });
    for (let k = 0; k < 4; k++) { const b = thc + 1.9 + k, p = pol(b, rA(b)); W.rubble(K, p[0], p[1], 5, 7, rg); }
    trees(8);
  } else if (kind === 'dome') {
    yield 'sunk: the dome';
    // ---- it fills the island: the drum at the waterline, arches the sea goes in and out of ----
    const N = 20,
      r = R * 0.62,
      cx = -ux * R * 0.16,
      cz = -uz * R * 0.16,
      y0 = 0,
      A = at(greatSet(K, 'great seadome', cx, y0, cz, thc - Math.PI / 2) ? greatNul(K) : K, cx, y0, cz, thc, 0.02, 0.035);
    put(cx, cz, r + 1);
    const drum = r + 0.5;
    for (let i = 0; i < N; i++) {
      const f = A.side(N, i, drum * Math.cos(Math.PI / N)),
        hw = drum * Math.sin(Math.PI / N);
      W.archWall(A, f, -hw, hw, -3, 11, 0, hw * 1.25, 11.6, 1.6, k => (k % 5 === 1 ? MOSS[(i + k) % 3] : STONE[(k + i) % 4]), 6);
      W.pane(A, f, 0, -2.5, hw * 1.2, 11, i % 3 === 0, { plain: 1, col: C('#1f5a5c') });
      const c = f(-hw, 0, 0.6);
      A.limb([c[0], -3, c[2]], [c[0], 11, c[2]], 0.9, 0.8, i % 3 ? TRIM : MOSS[1], 6);
      if (i % 4 === 0) yield 0;
    }
    A.skin([A.ring(drum * 1.0, 11, N), A.ring(drum * 1.05, 11.4, N), A.ring(drum * 1.05, 12.6, N)], TRIM, TRIM);
    // the dome itself, half gone to weed; panels have fallen in near the top
    const m = 9,
      H = r * 0.86,
      P = [...Array(m + 1)].map((_, k) => { const q = (k / m) * 1.36; return [12.4 + Math.sin(q) * H, Math.cos(q) * r]; });
    A.skin(P.map(q => A.ring(q[1], q[0], N)), (k, i) => (W.hsh(i * 3 + 1, k) < 0.62 - 0.075 * k ? MOSS[(i + k) % 3] : k > 3 && W.hsh(i, k * 5) < 0.09 ? W.DARK : W.COPPER[(i + k * 3) % 4]), W.COPPER[0]);
    for (let i = 0; i < N; i += 2) for (let k = 0; k < m; k++) { const t = (i / N) * TAU, q = j => [Math.cos(t) * (P[j][1] + 0.1), P[j][0], Math.sin(t) * (P[j][1] + 0.1)]; A.limb(q(k), q(k + 1), 0.6, 0.55, k < 3 && i % 4 === 0 ? MOSS[1] : TRIM, 4); }
    {
      // the lantern on top, with a gold angel who has lost a wing
      const t = P[m][0];
      A.skin([A.ring(4.6, t - 1, 10), A.ring(4.6, t + 0.8, 10)], TRIM, TRIM);
      for (let i = 0; i < 10; i++) { const q = (i / 10) * TAU; A.limb([Math.cos(q) * 3.7, t + 0.8, Math.sin(q) * 3.7], [Math.cos(q) * 3.7, t + 7, Math.sin(q) * 3.7], 0.42, 0.36, TRIM, 5); }
      A.skin([[7, 4.5], [7.8, 4.5], [9.6, 3.0], [10.8, 0.9], [11, 0.7]].map(q => A.ring(q[1], t + q[0], 10)), (k, i) => W.COPPER[(i + k) % 4], GOLD);
      const e = (rr, y) => A.ring(rr, t + y, 7);
      A.skin([e(0.95, 11), e(0.6, 13), e(0.8, 14.6), e(0.3, 15.2), e(0.5, 15.6), e(0.45, 16.3), e(0.1, 16.7)], GOLD);
      A.quad([0, t + 14.6, 0.4], [0.5, t + 17, 1.8], [0.4, t + 15.2, 3.4], [0, t + 13.2, 0.7], GOLD, null);
      A.limb([0.3, t + 14.4, -0.6], [2.2, t + 15.8, -1], 0.2, 0.14, GOLD, 5);
      K.lms.push({ x: cx, z: cz, r: r + 1, name: 'the green dome', id: 'greendome' });
    }
    yield 0;
    // two smaller domes beside it, deeper; the tip of a third
    for (const [q, d, b, y] of [[2.2, r + 15, 6.4, 2.6], [-2.0, r + 17, 7.4, 1.4], [2.95, r + 21, 4.6, 3.8]]) {
      const x = cx + Math.cos(thc + q) * d,
        z = cz + Math.sin(thc + q) * d,
        S = at(K, x, 0, z, q, 0.05, -0.04);
      S.skin([S.ring(b * 1.04, -4, 12), S.ring(b * 1.04, y, 12)], (k, i) => (i % 2 ? WET[i % 3] : STONE[3]), TRIM);
      W.roof(S, 'dome', y, b, 12, 0, b * 0.95, { lantern: 1, moss: 0.6 });
      K.solid(x, z);
    }
    yield* ring(4, 9, 20, { from: 1.2, b0: 1.8, b1: 2.6, h0: 5, h1: 11 });
    for (let k = 0; k < 5; k++) { const b = thc + 0.7 + k * 1.2, p = pol(b, rA(b) + 1); W.rubble(K, p[0], p[1], 4, 6, rg); }
    trees(4, 1.5);
  } else if (kind === 'belfry') {
    yield 'sunk: the town in the tower';
    // ---- one tower as wide as a square, and a town that moved upstairs ----
    const cx = HX * 0.25,
      cz = HZ * 0.25,
      y0 = topY(cx, cz) - 1.5,
      b = 10.5,
      h = 40,
      A = T({ as: 'great belfry', x: cx, z: cz, y: y0, foot: 0, b, h, fl: 7.4, ry: thc, ax: -0.02, az: 0.03, bh: 19, bs: 0.52, top: 'tile', rh: 17, crown: 1, lit: 0.75, win: 1, lamp: 1, taper: 0.05, seed: 6 });
    put(cx, cz, 17);
    K.lms.push({ x: cx, z: cz, r: 11, name: 'the belfry', id: 'belfry' });
    yield 0;
    // balconies round three floors, on struts, with houses hung on the walls and people's washing between them
    const wd = K.P.wood;
    for (const [y, o, q] of [[14.5, 4.4, 0], [25, 3.8, 1], [36, 4.2, 2]]) {
      const w = b * (1 + 0.05 * (1 - y / h)),
        r = w + o;
      for (let i = 0; i < 4; i++) {
        const f = A.side(4, i, w),
          n = 9;
        for (let k = 0; k < n; k++) {
          const u0 = lerp(-r, r, k / n),
            u1 = lerp(-r, r, (k + 1) / n) - 0.12,
            c = mul(wd, 0.86 + 0.3 * W.hsh(k + i * 9, q)),
            t = [f(u0, y, 0), f(u1, y, 0), f(u1, y, o), f(u0, y, o)];
          A.quad(...t, c, [0, y - 9, 0]);
          A.quad(...t.map(p => [p[0], p[1] - 0.3, p[2]]), mul(wd, 0.6), [0, y + 9, 0]);
          A.quad(t[2], t[3], [t[3][0], y - 0.3, t[3][2]], [t[2][0], y - 0.3, t[2][2]], mul(wd, 0.75), [0, y, 0]);
          if (k % 2 === 0) {
            A.limb(f(u0 + 0.4, y - 4.2, 0), f(u0 + 0.4, y - 0.3, o * 0.85), 0.24, 0.24, mul(wd, 0.72), 4);
            A.limb(f(u0 + 0.2, y, o - 0.15), f(u0 + 0.2, y + 1.2, o - 0.15), 0.09, 0.09, wd, 4);
          }
        }
        A.limb(f(-r, y + 1.15, o - 0.15), f(r, y + 1.15, o - 0.15), 0.1, 0.1, mul(wd, 1.1), 4);
        // the houses: two to a side, not the same on each floor
        for (const s of [-1, 1]) {
          if (W.hsh(i * 3 + s, q + 1) < 0.24) continue;
          const u = s * (4.6 + 1.6 * W.hsh(i, q)),
            p = A.T(f(u, y, o * 0.42)),
            a = thc + (i / 4) * TAU;
          W.house(K, p[0], p[1] + 1.5 * 0, p[2], a - Math.PI / 2, 0.98, i * 2 + q + (s > 0 ? 1 : 0), { tall: 0.95, cold: (i + q) % 2 });
        }
        if ((i + q) % 2 === 0) W.line(K, A.T(f(-r + 0.6, y + 3.4, o)), A.T(f(r - 0.6, y + 3.4, o)), 0.7, 11);
        for (const s of [-1, 1]) A.limb(f(s * (r - 0.6), y, o), f(s * (r - 0.6), y + 3.5, o), 0.12, 0.1, wd, 4);
      }
      yield 0;
    }
    // the way up: a stair that winds round the tower on beams
    {
      const n = 96;
      let l = null;
      for (let k = 0; k < n; k++) {
        const t = k / n,
          y = 1.4 + t * 13,
          a = -0.6 + t * TAU * 0.95,
          e = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
          r = (b * 1.05 + 1.3) / e,
          c = [Math.cos(a) * r, y, Math.sin(a) * r];
        A.box(c[0], y - 0.18, c[2], 1.7, 0.2, 1.7, mul(wd, k % 2 ? 1 : 0.86));
        if (l && k % 3 === 0) A.limb([l[0] * 1.07, l[1] + 1.1, l[2] * 1.07], [c[0] * 1.07, y + 1.1, c[2] * 1.07], 0.07, 0.07, wd, 4);
        if (k % 3 === 0) { l = c; A.limb([c[0] * 1.07, y, c[2] * 1.07], [c[0] * 1.07, y + 1.1, c[2] * 1.07], 0.07, 0.07, wd, 4); }
      }
      // a hoist: a beam, a rope, a boat on its way up
      const f = A.side(4, 0, b),
        p = A.T(f(7.4, 40, 7.4));
      A.limb(f(7.4, 39, 0), f(7.4, 40.4, 8), 0.34, 0.26, wd, 5);
      A.limb(f(7.4, 34, 0.2), f(7.4, 39.6, 5), 0.2, 0.2, wd, 4);
      limb(G, p, [p[0], 9.4, p[2]], 0.07, 0.07, W.IRON, 3);
      const B2 = at(K, p[0], 7.6, p[2], thc + 0.5),
        q = (w, y, l2) => [[-l2, y, 0], [-l2 * 0.5, y, w], [l2 * 0.5, y, w], [l2, y + 0.3, 0], [l2 * 0.5, y, -w], [-l2 * 0.5, y, -w]];
      B2.skin([q(0.4, 0, 1.6), q(1.0, 1.1, 2.6)], (k, i) => (i % 2 ? W.CLOTHS[2] : W.CLOTHS[0]), mul(wd, 0.7));
    }
    yield 0;
    // at the foot: sheds of the boatmen, and the drowned street's other roofs
    homes(5, 0.95, 1.2, 3.5);
    trees(5);
    yield* ring(6, 7, 17, { from: 0.8, b0: 1.8, b1: 2.8, h0: 6, h1: 13, lit: 0.3 });
    for (const da of [0.5, 0.62, -0.75]) { const p = pol(thc + da, rA(thc + da) + 7); if (!jetNear(p[0], p[1], 4)) K.boat(p[0], p[1], rg() * 6); }
  } else if (kind === 'roof') {
    yield 'sunk: the hill that is a roof';
    // ---- the roof of the old exchange: a whole hill of tiles, the ridge across the way in ----
    const l = R * 0.72,
      w = R * 0.66,
      H = 25,
      e0 = 2.0,
      cx = -ux * R * 0.12,
      cz = -uz * R * 0.12,
      A = at(greatSet(K, 'great rooftop', cx, 0, cz, thc + Math.PI / 2) ? greatNul(K) : K, cx, 0, cz, thc + Math.PI / 2, 0, 0),
      yz = z => lerp(H, e0, Math.pow(Math.min(1, Math.abs(z) / w), 0.88)),
      nx = 14,
      nz = 9;
    put(cx, cz, 1);
    for (const s of [-1, 1])
      for (let k = 0; k < nz; k++)
        for (let i = 0; i < nx; i++) {
          // (hips: the roof draws in towards the ridge)
          const X = (t, q) => lerp(-1, 1, t) * lerp(l * 0.72, l, q),
            z0 = (k / nz) * w,
            z1 = ((k + 1) / nz) * w,
            t = W.hsh(i * 3 + s, k * 5),
            c = k === nz - 1 ? MOSS[(i + k) % 3] : t < 0.05 ? W.DARK : t < 0.16 ? MOSS[i % 3] : mul(TILE[(i * 5 + k * 3 + (s > 0 ? 1 : 0)) % 4], 0.95 + 0.12 * t);
          A.quad([X(i / nx, k / nz), yz(z0), s * z0], [X((i + 1) / nx, k / nz), yz(z0), s * z0], [X((i + 1) / nx, (k + 1) / nz), yz(z1) + 0.35, s * z1], [X(i / nx, (k + 1) / nz), yz(z1) + 0.35, s * z1], c, [0, -30, 0]);
          A.quad([X(i / nx, (k + 1) / nz), yz(z1) + 0.35, s * z1], [X((i + 1) / nx, (k + 1) / nz), yz(z1) + 0.35, s * z1], [X((i + 1) / nx, (k + 1) / nz), yz(z1) - 0.1, s * z1], [X(i / nx, (k + 1) / nz), yz(z1) - 0.1, s * z1], mul(TILE[3], 0.8), [0, yz(z1), 0]);
        }
    yield 0;
    // the gable ends, with a round window each; the ridge
    for (const s of [-1, 1]) {
      for (let k = 0; k < nz; k++)
        for (const q of [-1, 1]) {
          const z0 = (k / nz) * w,
            z1 = ((k + 1) / nz) * w,
            x0 = s * lerp(l * 0.72, l, k / nz),
            x1 = s * lerp(l * 0.72, l, (k + 1) / nz);
          A.quad([x0, yz(z0), q * z0], [x1, yz(z1), q * z1], [x1 * 1.0, -4, q * z1], [x0, -4, q * z0], STONE[(k + (q > 0 ? 1 : 0)) % 4], [0, 0, 0]);
        }
      const f = (u, y, d) => [s * (l * 0.74 + (d || 0) + 0.5), y, u];
      W.pane(A, f, 0, 9, 6, 9.5, 1, { m: 8 });
      W.vane(A, s * l * 0.72, H + 0.4, 0, 2);
    }
    A.box(0, H - 0.4, 0, l * 1.46, 1.1, 1.7, TILE[3]);
    // chimneys like towers, dormers where people live, one bell turret in the middle
    const on = (x, z) => A.T([x, yz(z), z]);
    for (const [x, z, h2] of [[-l * 0.42, 5, 11], [l * 0.36, -6, 13], [l * 0.52, 7, 9]]) {
      const y = yz(z) - 3;
      A.box(x, y, z, 3.4, h2, 2.8, STONE[1]);
      A.box(x, y + h2, z, 4.2, 0.9, 3.6, TRIM);
      for (const u of [-0.9, 0.9]) A.skin([A.ring(0.65, y + h2 + 0.9, 6, 0, x + u, z), A.ring(0.5, y + h2 + 2.6, 6, 0, x + u, z)], TILE[0], W.DARK);
      const c = A.T([x + 0.9, y + h2 + 2.8, z]);
      K.smoke.push([c[0], c[1], c[2], 1.3]);
    }
    {
      const p = on(0, 0);
      W.tower(K, { x: p[0], z: p[2], y: H - 2, foot: 0, b: 2.9, h: 6.5, ry: thc, bh: 6.2, top: 'copper', rh: 11, crown: 1, win: 1, lit: 1, lamp: 1, taper: 0, seed: 5 });
    }
    yield 0;
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = lerp(-l * 0.66, l * 0.66, (i + 0.5) / 6) + (rg() - 0.5) * 2,
          z = s * (w * (i % 2 ? 0.36 : 0.66)),
          y = yz(z),
          p = A.T([x, y - 0.3, z]);
        if (Math.abs(x) < 4 && s > 0) continue;
        W.house(K, p[0], p[1], p[2], thc + Math.PI / 2 + (s > 0 ? 0 : Math.PI), 1.25, i + (s > 0 ? 0 : 3), { cold: i % 2 });
        // a deck in front of the door
        const q = A.T([x, 0, z + s * 4.2]);
        G.box(q[0], y - 1.7, q[2], 6.4, 0.3, 4, mul(K.P.wood, 1), thc + Math.PI / 2);
        for (const u of [-2.8, 2.8]) { const r2 = A.T([x + u, 0, z + s * 5.8]); limb(G, [r2[0], y - 8, r2[2]], [r2[0], y - 1.4, r2[2]], 0.16, 0.16, mul(K.P.wood, 0.75), 4); }
        yield 0;
      }
    // steps up the tiles from the landing; washing; what they brought up: a gold clock face, a bell, a pile of beams
    for (let k = 0; k < 40; k++) {
      const z = lerp(-w * 1.0, -2, k / 40), // (the side of the landing: away from +z)
        p = A.T([0, yz(z) + 0.15, z]);
      G.box(p[0], p[1], p[2], 2.6, 0.32, 0.8, mul(K.P.wood, 0.85 + 0.25 * W.hsh(k, 2)), thc + Math.PI / 2);
    }
    W.line(K, A.T([-l * 0.42, yz(5) + 7, 5]), A.T([0, H + 3, 0]), 1.4, 9);
    W.line(K, A.T([l * 0.36, yz(6) + 8, -6]), A.T([0, H + 3, 0]), 1.4, 8);
    const dk = pol(thc + 0.34, rA(thc + 0.34) - 4),
      S = at(K, dk[0], topY(...dk), dk[1], thc);
    W.bell(S, 0, 3.6, 0, 2.6);
    for (const q of [-1, 1]) { S.limb([0, -0.3, q * 3], [0, 5.4, 0], 0.2, 0.16, K.P.wood, 5); S.limb([q * 2.4, -0.3, 0], [0, 5.4, 0], 0.2, 0.16, K.P.wood, 5); }
    K.lms.push({ x: cx, z: cz, r: w * 0.7, name: 'the great roof', id: 'greatroof' });
    yield* ring(6, 7, 18, { from: 0.9, b0: 1.7, b1: 2.7, h0: 5, h1: 12, lit: 0.2 });
    for (const da of [0.55, -0.8]) { const p = pol(thc + da, rA(thc + da) + 7); if (!jetNear(p[0], p[1], 4)) K.boat(p[0], p[1], rg() * 6); }
  }
}
