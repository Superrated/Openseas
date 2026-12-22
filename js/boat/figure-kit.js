// =====================================================================
//  FIGURE KIT: low-poly anime people, built from lofted cross-sections like the boat's hull.
//  Shared by Island Lab (the islanders) and the game (the main character): the same file lives in both.
//  FK.person(rg, o) gives one islander (~1500 triangles); FK.parts(...) builds the pieces the main character's rig moves.
//  Local units: 1 = one metre, feet on y=0, facing +z.
// =====================================================================
const FK = {};
FK.col = h => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};
FK.mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
FK.mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
class FGeo {
  constructor() {
    this.p = [];
    this.c = [];
  }
  tri(A, B, C, c, ref) {
    if (ref) {
      const ux = B[0] - A[0],
        uy = B[1] - A[1],
        uz = B[2] - A[2],
        vx = C[0] - A[0],
        vy = C[1] - A[1],
        vz = C[2] - A[2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx,
        mx = (A[0] + B[0] + C[0]) / 3 - ref[0],
        my = (A[1] + B[1] + C[1]) / 3 - ref[1],
        mz = (A[2] + B[2] + C[2]) / 3 - ref[2];
      if (nx * mx + ny * my + nz * mz < 0) {
        const t = B;
        B = C;
        C = t;
      }
    }
    this.p.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]);
    for (let i = 0; i < 3; i++) this.c.push(c[0], c[1], c[2]);
  }
  quad(A, B, C, D, c, ref) {
    this.tri(A, B, C, c, ref);
    this.tri(A, C, D, c, ref);
  }
  // rings: closed loops of the same number of points; cols: one colour per band, or a function (band, segment)
  loft(R, cols, o) {
    o = o || {};
    const N = R[0].length,
      cen = r => {
        let x = 0,
          y = 0,
          z = 0;
        for (const q of r) {
          x += q[0];
          y += q[1];
          z += q[2];
        }
        return [x / N, y / N, z / N];
      },
      C = R.map(cen);
    for (let i = 0; i < R.length - 1; i++) {
      const ref = [(C[i][0] + C[i + 1][0]) / 2, (C[i][1] + C[i + 1][1]) / 2, (C[i][2] + C[i + 1][2]) / 2];
      for (let k = 0; k < N; k++) {
        const c =
          typeof cols === 'function'
            ? cols(i, k)
            : Array.isArray(cols[0])
              ? cols[Math.min(i, cols.length - 1)]
              : cols;
        this.quad(R[i][k], R[i][(k + 1) % N], R[i + 1][(k + 1) % N], R[i + 1][k], c, o.inside ? null : ref);
      }
    }
    const cap = (i, j, c) => {
      const r = R[i],
        cc = C[i],
        far = C[j];
      for (let k = 0; k < N; k++) this.tri(cc, r[k], r[(k + 1) % N], c, far);
    };
    if (o.capA) cap(0, 1, o.capA);
    if (o.capB) cap(R.length - 1, R.length - 2, o.capB);
  }
  // into an island's merged mesh, turned by ry, scaled by s, placed at x,y,z
  into(G, x, y, z, ry, s) {
    const c = Math.cos(ry),
      n = Math.sin(ry),
      P = this.p;
    for (let i = 0; i < P.length; i += 3) {
      const lx = P[i],
        ly = P[i + 1],
        lz = P[i + 2];
      G.p.push(x + (lx * c - lz * n) * s, y + ly * s, z + (lx * n + lz * c) * s);
    }
    for (const q of this.c) G.c.push(q);
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    return m;
  }
  get tris() {
    return this.p.length / 9;
  }
}
// a horizontal ring (round the y axis); f(a) optionally scales the radius by direction (a=PI/2 is the front, +z)
FK.ringY = (cx, cy, cz, rx, rz, N, f) => {
  const r = [];
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2 + Math.PI / 2,
      m = f ? f(a) : 1;
    r.push([cx + Math.cos(a) * rx * m, cy, cz + Math.sin(a) * rz * m]);
  }
  return r;
};
// a ring square to a direction (for arms, legs, locks of hair)
FK.ringAx = (P, d, rx, rz, N) => {
  const L = Math.hypot(d[0], d[1], d[2]) || 1,
    D = [d[0] / L, d[1] / L, d[2] / L],
    up = Math.abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u = [D[1] * up[2] - D[2] * up[1], D[2] * up[0] - D[0] * up[2], D[0] * up[1] - D[1] * up[0]];
  const ul = Math.hypot(...u) || 1;
  u = u.map(v => v / ul);
  const v = [D[1] * u[2] - D[2] * u[1], D[2] * u[0] - D[0] * u[2], D[0] * u[1] - D[1] * u[0]];
  const r = [];
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2,
      ca = Math.cos(a) * rx,
      sa = Math.sin(a) * rz;
    r.push([P[0] + u[0] * ca + v[0] * sa, P[1] + u[1] * ca + v[1] * sa, P[2] + u[2] * ca + v[2] * sa]);
  }
  return r;
};
// a tube along points, with a radius at each point ([rx,rz] for flattened), one colour per band
FK.tube = (G, pts, rads, N, cols, o) => {
  const R = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)],
      rr = rads[i];
    return FK.ringAx(
      p,
      [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      Array.isArray(rr) ? rr[0] : rr,
      Array.isArray(rr) ? rr[1] : rr,
      N
    );
  });
  G.loft(R, cols, o);
};
// a small flat ellipse laid on a surface (eyes, mouth, blush): surf(x,y) gives the surface z there
FK.fan = (G, surf, cx, cy, ex, ey, n, c, off, rot) => {
  const s = Math.sin(rot || 0),
    co = Math.cos(rot || 0),
    P = (x, y) => [x, y, surf(x, y) + off],
    C = P(cx, cy),
    back = [cx, cy, C[2] - 1];
  let prev = null,
    first = null;
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * Math.PI * 2,
      dx = Math.cos(a) * ex,
      dy = Math.sin(a) * ey,
      p = P(cx + dx * co - dy * s, cy + dx * s + dy * co);
    if (prev) G.tri(C, prev, p, c, back);
    prev = p;
  }
};
// a thick curved stroke on a surface (lashes, brows, the mouth): from angle a0 to a1 round an ellipse
FK.arc = (G, surf, cx, cy, ex, ey, a0, a1, w, n, c, off) => {
  const P = (x, y) => [x, y, surf(x, y) + off];
  let pi = null,
    po = null;
  for (let k = 0; k <= n; k++) {
    const a = a0 + ((a1 - a0) * k) / n,
      wk = w * (0.55 + 0.45 * Math.sin((Math.PI * k) / n)),
      i = P(cx + Math.cos(a) * ex, cy + Math.sin(a) * ey),
      o = P(cx + Math.cos(a) * (ex + wk), cy + Math.sin(a) * (ey + wk));
    if (pi) G.quad(pi, i, o, po, c, [cx, cy, i[2] - 1]);
    pi = i;
    po = o;
  }
};

// ---------- the head ----------
// rings from the chin up: [height above chin, half width, half depth, forward offset]
FK.HEAD = [
  [0, 0.042, 0.036, 0.062],
  [0.035, 0.082, 0.075, 0.04],
  [0.085, 0.118, 0.11, 0.016],
  [0.145, 0.137, 0.128, 0.004],
  [0.205, 0.142, 0.134, 0],
  [0.265, 0.136, 0.132, -0.006],
  [0.315, 0.116, 0.118, -0.012],
  [0.355, 0.08, 0.086, -0.016],
  [0.385, 0.03, 0.034, -0.016]
];
FK.headSurf = (yb, sc) => (x, y) => {
  const H = FK.HEAD,
    t = (y - yb) / sc;
  let i = 0;
  while (i < H.length - 2 && H[i + 1][0] < t) i++;
  const a = H[i],
    b = H[i + 1],
    f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))),
    rx = (a[1] + (b[1] - a[1]) * f) * sc,
    rz = (a[2] + (b[2] - a[2]) * f) * sc,
    cz = (a[3] + (b[3] - a[3]) * f) * sc;
  const u = x / rx;
  return cz + rz * Math.sqrt(Math.max(0.02, 1 - u * u)) * 0.97;
};
FK.head = (G, yb, sc, o) => {
  const N = 10,
    front = a => 1 - 0.06 * Math.max(0, Math.sin(a)) * Math.abs(Math.cos(a));
  const R = FK.HEAD.map(h => FK.ringY(0, yb + h[0] * sc, h[3] * sc, h[1] * sc, h[2] * sc, N, front));
  G.loft(R, o.skin, { capA: o.skin, capB: o.skin });
  const surf = FK.headSurf(yb, sc),
    ey = yb + 0.145 * sc,
    ex = 0.062 * sc,
    big = o.big || 1,
    INK = o.ink,
    WH = o.white,
    eyes = o.eyes !== false;
  // ears
  for (const k of [-1, 1]) {
    const ex2 = k * 0.136 * sc,
      ey2 = yb + 0.15 * sc;
    const pts = [
      [ex2, ey2 + 0.04 * sc, -0.01 * sc],
      [ex2 + k * 0.028 * sc, ey2 + 0.02 * sc, -0.02 * sc],
      [ex2 + k * 0.026 * sc, ey2 - 0.035 * sc, -0.012 * sc],
      [ex2, ey2 - 0.045 * sc, 0.004 * sc],
      [ex2 - k * 0.004 * sc, ey2, 0.012 * sc]
    ];
    const cc = [ex2 - k * 0.01 * sc, ey2, -0.004 * sc];
    for (let q = 0; q < pts.length; q++)
      G.tri(cc, pts[q], pts[(q + 1) % pts.length], o.skinD, [ex2 - k * 0.2, ey2, 0]);
  }
  if (eyes)
    for (const k of [-1, 1]) {
      const cx = k * ex;
      FK.fan(G, surf, cx, ey, 0.04 * sc * big, 0.05 * sc * big, 10, WH, 0.004 * sc);
      FK.fan(
        G,
        surf,
        cx + k * 0.003 * sc,
        ey - 0.006 * sc,
        0.029 * sc * big,
        0.04 * sc * big,
        10,
        o.iris,
        0.007 * sc
      );
      FK.fan(
        G,
        surf,
        cx + k * 0.003 * sc,
        ey - 0.014 * sc,
        0.022 * sc * big,
        0.026 * sc * big,
        8,
        o.irisL,
        0.009 * sc
      );
      FK.fan(
        G,
        surf,
        cx + k * 0.003 * sc,
        ey - 0.004 * sc,
        0.013 * sc * big,
        0.019 * sc * big,
        8,
        INK,
        0.011 * sc
      );
      FK.fan(G, surf, cx - k * 0.008 * sc, ey + 0.014 * sc, 0.009 * sc, 0.009 * sc, 6, WH, 0.013 * sc);
      FK.fan(G, surf, cx + k * 0.012 * sc, ey - 0.022 * sc, 0.005 * sc, 0.005 * sc, 5, WH, 0.013 * sc);
      // a thick upper lash line with a flick at the outer corner, a thin lower line, and the brow
      const a0 = k > 0 ? 0.08 : Math.PI - 0.08,
        a1 = k > 0 ? Math.PI - 0.5 : 0.5;
      FK.arc(
        G,
        surf,
        cx,
        ey,
        0.04 * sc * big,
        0.05 * sc * big,
        Math.min(a0, a1),
        Math.max(a0, a1),
        0.012 * sc,
        6,
        INK,
        0.014 * sc
      );
      const fx = cx + k * 0.043 * sc * big,
        fy = ey + 0.012 * sc;
      G.tri(
        [fx, fy, surf(fx, fy) + 0.014 * sc],
        [fx + k * 0.02 * sc, fy + 0.012 * sc, surf(fx, fy) + 0.012 * sc],
        [fx - k * 0.004 * sc, fy + 0.016 * sc, surf(fx, fy) + 0.014 * sc],
        INK,
        [fx, fy, -1]
      );
      FK.arc(
        G,
        surf,
        cx,
        ey,
        0.036 * sc * big,
        0.045 * sc * big,
        -Math.PI * 0.75,
        -Math.PI * 0.25,
        0.004 * sc,
        4,
        FK.mul(o.skin, 0.62),
        0.008 * sc
      );
      const by = ey + 0.072 * sc,
        bo = k * 0.004 * sc;
      FK.arc(
        G,
        surf,
        cx + bo,
        by - 0.03 * sc,
        0.045 * sc,
        0.03 * sc,
        Math.PI * 0.25,
        Math.PI * 0.75,
        0.011 * sc * (o.thick || 1),
        5,
        o.brow,
        0.008 * sc
      );
      if (o.blush)
        FK.fan(G, surf, cx + k * 0.024 * sc, ey - 0.06 * sc, 0.022 * sc, 0.011 * sc, 6, o.blush, 0.004 * sc);
    }
  // a small nose and mouth
  {
    const ny = yb + 0.095 * sc,
      nz = surf(0, ny);
    G.tri(
      [0, ny + 0.02 * sc, nz + 0.002],
      [-0.012 * sc, ny - 0.006 * sc, nz + 0.004 * sc],
      [0.012 * sc, ny - 0.006 * sc, nz + 0.004 * sc],
      o.skinD,
      [0, ny, 0]
    );
    G.tri(
      [0, ny + 0.02 * sc, nz + 0.002],
      [0.012 * sc, ny - 0.006 * sc, nz + 0.004 * sc],
      [0, ny - 0.004 * sc, nz + 0.012 * sc],
      FK.mul(o.skinD, 0.94),
      [0, ny, 0]
    );
  }
  if (o.mouth !== false)
    FK.arc(
      G,
      surf,
      0,
      yb + 0.07 * sc,
      0.018 * sc,
      0.006 * sc,
      Math.PI * 1.1,
      Math.PI * 1.9,
      0.004 * sc,
      4,
      o.lip,
      0.004 * sc
    );
  return surf;
};
// ---------- hair: a cap that hugs the skull (low at the back, high at the front), a fringe of locks, and a style ----------
FK.hair = (G, yb, sc, o, rg) => {
  const N = 10,
    H = FK.HEAD,
    hc = o.hair,
    hd = FK.mul(hc, 0.82),
    prof = t => {
      let i = 0;
      while (i < H.length - 2 && H[i + 1][0] < t) i++;
      const a = H[i],
        b = H[i + 1],
        f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
    };
  const lowT = a => {
      const fr = (1 + Math.sin(a)) / 2;
      return 0.04 + 0.21 * Math.pow(fr, 1.6);
    },
    R = [];
  for (let j = 0; j <= 5; j++) {
    const r = [];
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2 + Math.PI / 2,
        t = lowT(a) + (0.392 - lowT(a)) * Math.pow(j / 5, 0.85),
        [rx, rz, cz] = prof(Math.min(0.385, t)),
        g = 1.075 + 0.01 * (j % 2);
      r.push([
        Math.cos(a) * rx * g * sc,
        yb + t * sc + (j === 5 ? 0.01 * sc : 0),
        (cz + Math.sin(a) * rz * g) * sc
      ]);
    }
    R.push(r);
  }
  G.loft(R, (i, k) => ((i + k) % 3 === 0 ? hd : hc), { capB: hc });
  const lock = (a, b, c, w, col) =>
    FK.tube(
      G,
      [a, b, c],
      [
        [w, w * 0.55],
        [w * 0.75, w * 0.42],
        [0.003, 0.003]
      ],
      4,
      col || hc,
      {}
    );
  const S = v => v * sc,
    Y = v => yb + v * sc;
  // the fringe: chunky locks from the crown down over the forehead
  const nf = o.fringe || 7;
  for (let q = 0; q < nf; q++) {
    const t = q / (nf - 1) - 0.5,
      x0 = t * 0.22,
      sx = x0 + t * 0.03 + (rg() - 0.5) * 0.015;
    lock(
      [S(x0 * 0.6), Y(0.37), S(0.03)],
      [S(x0 * 1.02), Y(0.31), S(0.118)],
      [S(sx), Y(0.2 + 0.025 * (q % 2) + rg() * 0.02), S(0.135 - Math.abs(t) * 0.08)],
      S(0.034),
      q % 2 ? hc : hd
    );
  }
  // side locks down past the ears
  for (const k of [-1, 1]) {
    lock(
      [S(k * 0.12), Y(0.3), S(0.04)],
      [S(k * 0.15), Y(0.2), S(0.05)],
      [S(k * 0.15), Y(o.long ? 0.0 : 0.06), S(0.07)],
      S(0.035)
    );
    lock(
      [S(k * 0.13), Y(0.3), S(-0.04)],
      [S(k * 0.155), Y(0.18), S(-0.03)],
      [S(k * 0.16), Y(o.long ? -0.05 : 0.04), S(-0.02)],
      S(0.035),
      hd
    );
  }
  const st = o.style;
  if (st === 'bob') {
    for (let q = 0; q < 9; q++) {
      const a = Math.PI * (1.15 + q * 0.0875) + (Math.PI / 2) * 0,
        ca = Math.cos(a + Math.PI / 2),
        sa = Math.sin(a + Math.PI / 2);
      const x = Math.sin(Math.PI * (0.12 + q * 0.095)) * (q < 5 ? -1 : 1) * 0,
        ang = Math.PI * (0.2 + q * 0.075) + Math.PI;
      const dx = Math.cos(ang),
        dz = Math.sin(ang);
      lock(
        [S(dx * 0.1), Y(0.3), S(dz * 0.1 - 0.01)],
        [S(dx * 0.15), Y(0.17), S(dz * 0.14 - 0.01)],
        [S(dx * 0.16), Y(0.03), S(dz * 0.15 - 0.01)],
        S(0.04),
        q % 2 ? hc : hd
      );
    }
  } else if (st === 'spiky') {
    for (let q = 0; q < 9; q++) {
      const a = (q / 9) * Math.PI * 2 + 0.3,
        dx = Math.cos(a),
        dz = Math.sin(a) * 0.9 - 0.25;
      lock(
        [S(dx * 0.06), Y(0.34), S(dz * 0.06)],
        [S(dx * 0.13), Y(0.38 + 0.02 * (q % 2)), S(dz * 0.13)],
        [S(dx * 0.22), Y(0.45 + 0.04 * (q % 3)), S(dz * 0.22)],
        S(0.045),
        q % 2 ? hc : hd
      );
    }
  } else if (st === 'ponytail') {
    const t0 = [0, Y(0.25), S(-0.15)];
    FK.tube(
      G,
      [[0, Y(0.27), S(-0.12)], t0, [0, Y(0.12), S(-0.24)], [0, Y(-0.08), S(-0.22)], [0, Y(-0.18), S(-0.18)]],
      [S(0.03), S(0.045), S(0.05), S(0.035), 0.003],
      5,
      hc,
      { capA: hc }
    );
    FK.tube(G, [t0, [0, Y(0.23), S(-0.16)]], [S(0.034), S(0.034)], 6, o.tie || FK.col('#c0392b'), {
      capA: o.tie || FK.col('#c0392b'),
      capB: o.tie || FK.col('#c0392b')
    });
  } else if (st === 'long') {
    for (let q = 0; q < 9; q++) {
      const ang = Math.PI * (1.1 + q * 0.1) + Math.PI * 0,
        dx = Math.cos(ang),
        dz = Math.sin(ang);
      lock(
        [S(dx * 0.11), Y(0.28), S(dz * 0.1 - 0.02)],
        [S(dx * 0.15), Y(0.1), S(dz * 0.14 - 0.03)],
        [S(dx * 0.15), Y(-0.2 - rg() * 0.06), S(dz * 0.13 - 0.05)],
        S(0.045),
        q % 2 ? hc : hd
      );
    }
  } else if (st === 'bun') {
    FK.tube(
      G,
      [
        [0, Y(0.33), S(-0.1)],
        [0, Y(0.4), S(-0.15)],
        [0, Y(0.44), S(-0.15)]
      ],
      [S(0.05), S(0.065), S(0.02)],
      7,
      hd,
      { capB: hd }
    );
  }
  // crop: just the cap, the fringe and the side locks
};
FK.beard = (G, yb, sc, o, surf) => {
  const c = o.hair,
    S = v => v * sc,
    Y = v => yb + v * sc;
  FK.tube(
    G,
    [
      [0, Y(0.075), S(0.08)],
      [0, Y(0.02), S(0.09)],
      [0, Y(-0.06), S(0.07)]
    ],
    [
      [S(0.1), S(0.05)],
      [S(0.08), S(0.05)],
      [S(0.02), S(0.02)]
    ],
    8,
    c,
    {}
  );
  for (const k of [-1, 1])
    FK.tube(
      G,
      [
        [S(k * 0.1), Y(0.13), S(0.06)],
        [S(k * 0.11), Y(0.05), S(0.07)],
        [S(k * 0.07), Y(0.0), S(0.09)]
      ],
      [S(0.025), S(0.03), S(0.02)],
      5,
      c,
      {}
    );
  FK.arc(G, surf, 0, Y(0.083), S(0.03), S(0.012), Math.PI * 0.05, Math.PI * 0.95, S(0.012), 5, c, S(0.01));
};

// ---------- an islander ----------
FK.PAL = {
  coats: ['#8a3a2e', '#3f6f8a', '#5f7f5a', '#c9785a', '#e3c25a', '#6a5a8a', '#2f5f62', '#d97a8a', '#7a6a3a'],
  trou: ['#3a3f4a', '#5a4a3a', '#3f5a6a', '#6f7276', '#7a6a5a', '#2e3a4e'],
  shirt: ['#f4f1ea', '#e8dcc0', '#cfe0e8', '#f2e2b0', '#e8c8c0'],
  hair: ['#2a2226', '#4a3426', '#7a4a2a', '#c88a3a', '#d8b060', '#9a3a2a', '#3a3a4a', '#5a2a20'],
  iris: ['#5a3a20', '#2f5f8a', '#3f6f3a', '#a0701a', '#5a6a70', '#6a3a6a'],
  shoe: ['#3a2a22', '#7fb0c8', '#8a3a2e', '#e8dcc0', '#4a5a3a'],
  sock: ['#5a5a60', '#f4f1ea', '#3f6f8a', '#c0392b'],
  skin: ['#f2c8a4', '#e6b592', '#c98e6a', '#a0694a', '#7a4e34'],
  knit: ['#b5523a', '#3f8a8a', '#e3c25a', '#7a4a6a', '#5f7f5a']
};
FK.person = (rg, o) => {
  o = o || {};
  const C = FK.col,
    pk = a => a[Math.floor(rg() * a.length) % a.length],
    G = new FGeo(),
    P = FK.PAL;
  const v = o.v !== undefined ? o.v : Math.floor(rg() * 3),
    age = rg(),
    child = age < 0.15,
    old = age > 0.86,
    w = rg() < 0.3 ? 1.15 : 1,
    ks = child ? 0.78 : 1;
  const skin = C(pk(P.skin)),
    skinD = FK.mul(skin, 0.86),
    hair = old ? C('#e4e0d8') : C(pk(P.hair)),
    body = o.coat || C(pk(P.coats)),
    shirt = C(pk(P.shirt)),
    trou = C(pk(P.trou)),
    shoe = C(pk(P.shoe)),
    sock = C(pk(P.sock)),
    OIL = C('#e8c23a'),
    INK = C('#1e1a1c'),
    WH = C('#fbfaf6');
  const iris = C(pk(P.iris)),
    F = {
      skin,
      skinD,
      ink: INK,
      white: WH,
      iris,
      irisL: FK.mix(iris, WH, 0.35),
      brow: FK.mul(hair, old ? 0.7 : 0.75),
      lip: FK.mix(skin, C('#8a3a3a'), 0.5),
      blush: !old && rg() < 0.55 ? FK.mix(skin, C('#e06a6a'), 0.4) : null,
      big: child ? 1.12 : 1,
      thick: old ? 1.3 : 1
    };
  const shorts = v === 0 && !old && rg() < 0.35,
    pose = child ? (rg() < 0.45 ? 1 : 0) : Math.floor(rg() * 5);
  // heights (children are a smaller version with a relatively bigger head)
  const hip = 0.6 * ks,
    waist = 0.72 * ks,
    chest = 0.84 * ks,
    sh = 0.94 * ks,
    neck = 0.99 * ks,
    yb = 1.02 * ks,
    hs = child ? 0.92 : 1;
  const T = [],
    ring = (y, rx, rz, cz) => FK.ringY(0, y, cz || 0, rx * w, rz * w, 8);
  // legs: thigh, knee, shin, ankle; trousers, bare legs with socks, or a dress over them
  for (const k of [-1, 1]) {
    const x = k * 0.065 * w,
      a = [x, hip + 0.02, 0],
      kn = [x * 1.05, 0.35 * ks, 0.018],
      an = [x * 1.08, 0.11 * ks, 0],
      top = [x, hip + 0.02, 0];
    const leg = v === 1 || shorts ? skin : trou,
      low = v === 1 || shorts ? skin : trou;
    FK.tube(
      G,
      [a, [x * 1.02, (hip + 0.35 * ks) / 2, 0.01], kn, [x * 1.06, 0.22 * ks, 0.012], an],
      [0.056 * w, 0.05 * w, 0.043, 0.04, 0.033],
      6,
      [shorts ? trou : leg, shorts ? skin : leg, low, low],
      {}
    );
    if (v === 1 || shorts)
      FK.tube(
        G,
        [
          [x * 1.08, 0.09 * ks, 0],
          [x * 1.08, 0.2 * ks, 0.008]
        ],
        [0.036, 0.04],
        6,
        sock,
        { capB: sock }
      );
    // the shoe: lofted heel to toe, a darker sole
    const sx = x * 1.08,
      R = [];
    for (const [zz, rx, ry, cy] of [
      [-0.05, 0.034, 0.035, 0.05],
      [-0.01, 0.045, 0.05, 0.05],
      [0.06, 0.05, 0.045, 0.04],
      [0.12, 0.044, 0.033, 0.033],
      [0.15, 0.026, 0.02, 0.026]
    ]) {
      const r = [];
      for (let q = 0; q < 8; q++) {
        const a = (q / 8) * Math.PI * 2;
        r.push([sx + Math.cos(a) * rx, Math.max(0.008, cy * ks + Math.sin(a) * ry), zz * ks * 1.05]);
      }
      R.push(r);
    }
    G.loft(R, shoe, { capA: shoe, capB: shoe });
    const sole = FK.mul(shoe, 0.55);
    G.quad(
      [sx - 0.05, 0.006, -0.055 * ks],
      [sx + 0.05, 0.006, -0.055 * ks],
      [sx + 0.05, 0.006, 0.16 * ks],
      [sx - 0.05, 0.006, 0.16 * ks],
      sole,
      [sx, 1, 0]
    );
    G.quad(
      [sx - 0.05, 0.0, -0.055 * ks],
      [sx + 0.05, 0.0, -0.055 * ks],
      [sx + 0.05, 0.0, 0.16 * ks],
      [sx - 0.05, 0.0, 0.16 * ks],
      sole,
      [sx, -1, 0]
    );
    for (const zz of [0.03, 0.07])
      G.quad(
        [sx - 0.025, 0.09 * ks, zz * ks],
        [sx + 0.025, 0.09 * ks, zz * ks],
        [sx + 0.025, 0.088 * ks, zz * ks + 0.012],
        [sx - 0.025, 0.088 * ks, zz * ks + 0.012],
        WH,
        [sx, 0, 0]
      );
  }
  // the body
  const lean = old ? 0.05 : 0;
  if (v === 1) {
    // a dress: a bodice and a full skirt, an apron with a bib, a sash
    G.loft(
      [
        ring(0.28 * ks, 0.26, 0.22),
        ring(0.42 * ks, 0.22, 0.19),
        ring(hip, 0.15, 0.12),
        ring(waist, 0.118, 0.088)
      ],
      [body, body, body],
      { capA: FK.mul(body, 0.7) }
    );
    G.loft(
      [
        ring(waist, 0.118, 0.088),
        ring(chest, 0.135, 0.098, 0.008),
        ring(sh - 0.02, 0.14, 0.09),
        ring(sh, 0.12, 0.08),
        ring(neck, 0.05, 0.045)
      ],
      [body, body, body, shirt],
      { capB: skin }
    );
    const ap = (y1, y2, w1, w2, zf) =>
      G.quad([-w1, y1, zf(y1)], [w1, y1, zf(y1)], [w2, y2, zf(y2)], [-w2, y2, zf(y2)], WH, [
        0,
        (y1 + y2) / 2,
        0
      ]);
    ap(waist - 0.02, 0.3 * ks, 0.09, 0.17, y => 0.09 + (waist - y) * 0.55 + 0.005);
    ap(chest + 0.04, waist, 0.06, 0.07, y => 0.1);
    G.loft(
      [ring(waist - 0.015, 0.122, 0.092), ring(waist + 0.015, 0.122, 0.092)],
      FK.mix(body, C('#f4f1ea'), 0.2)
    );
  } else if (v === 2) {
    // an oilskin coat to the knee, toggles, a high collar
    G.loft(
      [
        ring(0.36 * ks, 0.17, 0.14),
        ring(hip, 0.15, 0.115),
        ring(waist, 0.135, 0.1),
        ring(chest, 0.14, 0.102, 0.008),
        ring(sh - 0.02, 0.145, 0.095),
        ring(sh, 0.12, 0.082),
        ring(neck + 0.02, 0.075, 0.07)
      ],
      OIL,
      { capA: FK.mul(OIL, 0.6), capB: skin }
    );
    for (let q = 0; q < 4; q++) {
      const y = 0.48 * ks + q * 0.12 * ks;
      G.quad(
        [-0.016, y, 0.12],
        [0.016, y, 0.12],
        [0.016, y + 0.03, 0.118],
        [-0.016, y + 0.03, 0.118],
        FK.mul(OIL, 0.5),
        [0, y, 0]
      );
    }
  } else {
    // trousers or shorts, a belt with a buckle, a shirt, sometimes a waistcoat
    G.loft([ring(hip - 0.06, 0.12, 0.09), ring(hip, 0.13, 0.095), ring(waist - 0.02, 0.122, 0.09)], trou, {
      capA: trou
    });
    G.loft([ring(waist - 0.02, 0.126, 0.094), ring(waist + 0.02, 0.126, 0.094)], C('#2a2226'));
    G.quad(
      [-0.02, waist - 0.015, 0.096 * w],
      [0.02, waist - 0.015, 0.096 * w],
      [0.02, waist + 0.015, 0.096 * w],
      [-0.02, waist + 0.015, 0.096 * w],
      C('#e0b84a'),
      [0, waist, 0]
    );
    const vest = rg() < 0.6;
    G.loft(
      [
        ring(waist + 0.02, 0.12, 0.088),
        ring(chest, 0.137, 0.099, 0.008),
        ring(sh - 0.02, 0.142, 0.092),
        ring(sh, 0.12, 0.08),
        ring(neck, 0.05, 0.045)
      ],
      (i, k) => (vest && (k < 2 || k > 6) && i < 3 ? shirt : vest ? body : shirt),
      { capB: skin }
    );
    if (!vest)
      for (let q = 0; q < 3; q++) {
        const y = waist + 0.05 + q * 0.06;
        G.quad(
          [-0.008, y, 0.1 * w],
          [0.008, y, 0.1 * w],
          [0.008, y + 0.012, 0.1 * w],
          [-0.008, y + 0.012, 0.1 * w],
          FK.mul(shirt, 0.6),
          [0, y, 0]
        );
      }
    for (const k of [-1, 1])
      G.tri(
        [0, sh - 0.01, 0.085 * w],
        [k * 0.06, sh + 0.0, 0.06 * w],
        [k * 0.03, sh - 0.06, 0.095 * w],
        FK.mul(shirt, 0.92),
        [0, sh, 0]
      );
  }
  // arms: a sleeve (short or long) over the shoulder, a cuff, a hand with a thumb, in one of the poses
  const sleeve = v === 2 ? OIL : v === 1 ? body : shirt,
    longS = v === 2 || old || rg() < 0.35;
  for (const k of [-1, 1]) {
    const s = [k * 0.145 * w, sh - 0.025, lean * 0.5];
    let e, h;
    if (pose === 1 && k > 0) {
      e = [0.25 * w, sh + 0.08, 0.04];
      h = [0.27 * w, sh + 0.28, 0.06];
    } else if (pose === 2) {
      e = [k * 0.26 * w, waist + 0.03, -0.02];
      h = [k * 0.13 * w, hip + 0.02, 0.07];
    } else if (pose === 3 && k < 0) {
      e = [-0.19 * w, waist, 0.08];
      h = [-0.17 * w, waist + 0.02, 0.25];
    } else if (pose === 4 && k > 0) {
      e = [0.2 * w, waist + 0.02, 0.08];
      h = [0.21 * w, waist - 0.02, 0.2];
    } else {
      e = [k * 0.18 * w, waist + 0.01, 0.02];
      h = [k * 0.19 * w, hip - 0.07, 0.05];
    }
    const m = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2, (s[2] + e[2]) / 2],
      f = [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2, (e[2] + h[2]) / 2];
    FK.tube(
      G,
      [[s[0] * 0.85, s[1] + 0.02, s[2]], s, m, e, f, h],
      [0.04, 0.05, 0.042, 0.034, 0.032, 0.026],
      6,
      longS ? [sleeve, sleeve, sleeve, sleeve, FK.mul(sleeve, 0.85)] : [sleeve, sleeve, skin, skin, skin],
      { capA: sleeve }
    );
    if (!longS) {
      const r1 = FK.ringAx(m, [e[0] - s[0], e[1] - s[1], e[2] - s[2]], 0.046, 0.046, 6),
        r0 = FK.ringAx(
          [(s[0] + m[0]) / 2, (s[1] + m[1]) / 2, (s[2] + m[2]) / 2],
          [e[0] - s[0], e[1] - s[1], e[2] - s[2]],
          0.052,
          0.052,
          6
        );
      G.loft([r0, r1], FK.mul(sleeve, 0.9), { capB: FK.mul(sleeve, 0.9) });
    }
    // the hand: a flattened palm, a block of fingers, a thumb
    const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]],
      dl = Math.hypot(...d),
      u = d.map(q => q / dl),
      p1 = [h[0] + u[0] * 0.03, h[1] + u[1] * 0.03, h[2] + u[2] * 0.03],
      p2 = [h[0] + u[0] * 0.075, h[1] + u[1] * 0.075, h[2] + u[2] * 0.075];
    FK.tube(
      G,
      [h, p1, p2],
      [
        [0.026, 0.018],
        [0.032, 0.016],
        [0.024, 0.013]
      ],
      6,
      skin,
      { capB: skin }
    );
    FK.tube(
      G,
      [
        [h[0] + u[0] * 0.01 - k * 0.02 * 0, h[1] + u[1] * 0.01, h[2] + u[2] * 0.01 + 0.02],
        [h[0] + u[0] * 0.035, h[1] + u[1] * 0.035, h[2] + u[2] * 0.035 + 0.035]
      ],
      [0.012, 0.009],
      4,
      skinD,
      { capB: skinD }
    );
  }
  if (pose === 3) {
    const b = [-0.17 * w, waist - 0.05, 0.29];
    G.loft(
      [FK.ringY(b[0], b[1] - 0.08, b[2], 0.08, 0.07, 8), FK.ringY(b[0], b[1], b[2], 0.1, 0.085, 8)],
      C('#e2c46a'),
      { capA: C('#c8a85a') }
    );
    for (let q = 0; q < 4; q++) {
      const fx = b[0] + (q - 1.5) * 0.035,
        c = [C('#d8453a'), C('#f2d24a'), C('#7fae4c'), C('#d8453a')][q];
      FK.tube(
        G,
        [
          [fx, b[1] - 0.01, b[2]],
          [fx, b[1] + 0.03, b[2]],
          [fx, b[1] + 0.06, b[2]]
        ],
        [0.02, 0.03, 0.005],
        5,
        c,
        {}
      );
    }
  }
  if (pose === 4 || old) {
    const sx = old ? -0.21 : 0.21;
    FK.tube(
      G,
      [
        [sx * w, 0, 0.2],
        [sx * w, (old ? 0.62 : 1.25) * ks, 0.19]
      ],
      [0.016, 0.014],
      5,
      C('#8a6a48'),
      { capB: C('#6a4a2a') }
    );
  }
  // the neck and the head
  FK.tube(
    G,
    [
      [0, neck - 0.02, lean * 0.6],
      [0, yb + 0.04 * ks, lean + 0.005]
    ],
    [0.038, 0.036],
    6,
    skin,
    {}
  );
  const sc = hs * (child ? 0.95 : 1),
    surf = (() => {
      const T2 = new FGeo();
      const s2 = FK.head(T2, 0, sc, F);
      for (let i = 0; i < T2.p.length; i += 3) {
        G.p.push(T2.p[i], T2.p[i + 1] + yb, T2.p[i + 2] + lean);
      }
      for (const q of T2.c) G.c.push(q);
      return s2;
    })();
  const HG = new FGeo(),
    style = old
      ? rg() < 0.5
        ? 'crop'
        : 'bun'
      : pk(['bob', 'spiky', 'ponytail', 'crop', 'long', 'bob', 'spiky']);
  const bald = old && rg() < 0.25;
  if (!bald)
    FK.hair(
      HG,
      0,
      sc,
      { hair, style, long: style === 'long', fringe: style === 'crop' ? 5 : 7, tie: C(pk(P.knit)) },
      rg
    );
  if (old && rg() < 0.55) FK.beard(HG, 0, sc, { hair }, surf);
  // hats
  const hat = v === 2 ? 4 : child ? -1 : Math.floor(rg() * 8) - 3,
    hy = 0.33 * sc,
    kc = C(pk(P.knit));
  if (hat === 0) {
    const hc = C(pk(P.trou));
    HG.loft(
      [
        FK.ringY(0, hy, -0.01, 0.152, 0.146, 10),
        FK.ringY(0, hy + 0.06, -0.005, 0.146, 0.14, 10),
        FK.ringY(0, hy + 0.075, 0, 0.1, 0.1, 10)
      ],
      hc,
      { capB: hc }
    );
    HG.loft(
      [FK.ringY(0, hy + 0.005, 0.12, 0.11, 0.075, 8), FK.ringY(0, hy + 0.012, 0.13, 0.1, 0.07, 8)],
      FK.mul(hc, 0.8),
      { capA: FK.mul(hc, 0.8), capB: FK.mul(hc, 0.8) }
    );
  } else if (hat === 1) {
    HG.loft(
      [FK.ringY(0, hy - 0.05, -0.01, 0.155, 0.15, 10), FK.ringY(0, hy + 0.0, -0.01, 0.157, 0.152, 10)],
      FK.mul(kc, 0.82),
      {}
    );
    HG.loft(
      [
        FK.ringY(0, hy, -0.01, 0.152, 0.146, 10),
        FK.ringY(0, hy + 0.08, -0.02, 0.13, 0.125, 10),
        FK.ringY(0, hy + 0.15, -0.03, 0.07, 0.07, 10),
        FK.ringY(0, hy + 0.18, -0.035, 0.02, 0.02, 10)
      ],
      (i, k) => (k % 2 ? kc : FK.mul(kc, 0.92)),
      {}
    );
  } else if (hat === 2) {
    const S2 = C('#e2c46a');
    HG.loft(
      [
        FK.ringY(0, hy + 0.02, 0, 0.3, 0.29, 12),
        FK.ringY(0, hy + 0.035, 0, 0.29, 0.28, 12),
        FK.ringY(0, hy + 0.04, 0, 0.15, 0.145, 12)
      ],
      S2,
      { capA: FK.mul(S2, 0.8) }
    );
    HG.loft(
      [FK.ringY(0, hy + 0.04, 0, 0.15, 0.145, 10), FK.ringY(0, hy + 0.07, 0, 0.15, 0.145, 10)],
      FK.mix(body, WH, 0.2)
    );
    HG.loft([FK.ringY(0, hy + 0.07, 0, 0.148, 0.143, 10), FK.ringY(0, hy + 0.13, 0, 0.12, 0.115, 10)], S2, {
      capB: S2
    });
  } else if (hat === 3) {
    const scC = FK.mix(body, WH, 0.4);
    FK.hair(HG, 0, sc * 1.04, { hair: scC, style: 'crop', fringe: 0 }, rg);
    FK.tube(
      HG,
      [
        [0, 0.06 * sc, -0.14 * sc],
        [0, 0.02 * sc, -0.18 * sc],
        [0, -0.04 * sc, -0.17 * sc]
      ],
      [0.03, 0.04, 0.01],
      5,
      scC,
      {}
    );
  } else if (hat === 4) {
    HG.loft(
      [
        FK.ringY(0, hy - 0.04, -0.03, 0.24, 0.27, 12),
        FK.ringY(0, hy - 0.02, -0.03, 0.23, 0.26, 12),
        FK.ringY(0, hy, -0.02, 0.16, 0.155, 12)
      ],
      OIL,
      { capA: FK.mul(OIL, 0.7) }
    );
    HG.loft(
      [
        FK.ringY(0, hy, -0.02, 0.158, 0.153, 10),
        FK.ringY(0, hy + 0.09, -0.02, 0.11, 0.105, 10),
        FK.ringY(0, hy + 0.12, -0.02, 0.03, 0.03, 10)
      ],
      OIL,
      {}
    );
  }
  for (let i = 0; i < HG.p.length; i += 3) {
    G.p.push(HG.p[i], HG.p[i + 1] + yb, HG.p[i + 2] + lean);
  }
  for (const q of HG.c) G.c.push(q);
  return G;
};

// =====================================================================
//  THE TOY STYLE (the one in use): chunky, rounded, smooth-shaded people like little wooden toys.
//  Round heads, dot eyes with a glint, solid hair shapes, bean bodies, mitten hands, round boots.
//  FK.toy(rg,o) builds one in its bind pose (standing, feet on y=0, facing +z) and returns {G, J}:
//  G.t holds a tag per vertex ('legL','armR','head', ...) so the main character can be skinned from it;
//  J holds the joint positions (hip, knee, shoulder, elbow, neck, head) for his skeleton.
// =====================================================================
FK.rot = (v, r) => {
  if (!r) return v;
  let [x, y, z] = v;
  const [ax, ay, az] = r;
  let c = Math.cos(ax),
    s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay);
  s = Math.sin(ay);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(az);
  s = Math.sin(az);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
};
// an ellipsoid (or a slice of one: v0..v1 from the top), optionally turned
FK.ell = (G, c, r, nu, nv, col, o) => {
  o = o || {};
  const v0 = o.v0 || 0,
    v1 = o.v1 === undefined ? Math.PI : o.v1,
    P = (i, j) => {
      const u = (i / nu) * Math.PI * 2,
        v = v0 + ((v1 - v0) * j) / nv,
        p = FK.rot(
          [Math.sin(v) * Math.cos(u) * r[0], Math.cos(v) * r[1], Math.sin(v) * Math.sin(u) * r[2]],
          o.rot
        );
      return [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
    };
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = P(i, j),
        b = P(i + 1, j),
        cc = P(i + 1, j + 1),
        d = P(i, j + 1),
        cl = typeof col === 'function' ? col(i, j) : col;
      if (!(j === 0 && v0 < 1e-6)) G.tri(a, b, cc, cl, c);
      if (!(j === nv - 1 && v1 > Math.PI - 1e-6)) G.tri(a, cc, d, cl, c);
    }
  if (o.cap) {
    const cb = [c[0], c[1] + Math.cos(v1) * r[1], c[2]];
    for (let i = 0; i < nu; i++) G.tri(cb, P(i, nv), P(i + 1, nv), o.cap, [c[0], c[1] + r[1] * 2, c[2]]);
  }
};
// smooth normals: average the faces meeting at each point
FK.smoothN = p => {
  const M = new Map(),
    key = i =>
      Math.round(p[i] * 2000) + ',' + Math.round(p[i + 1] * 2000) + ',' + Math.round(p[i + 2] * 2000),
    N = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i],
      uy = p[i + 4] - p[i + 1],
      uz = p[i + 5] - p[i + 2],
      vx = p[i + 6] - p[i],
      vy = p[i + 7] - p[i + 1],
      vz = p[i + 8] - p[i + 2],
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (let k = 0; k < 3; k++) {
      const q = key(i + k * 3);
      let a = M.get(q);
      if (!a) {
        a = [0, 0, 0];
        M.set(q, a);
      }
      a[0] += n[0];
      a[1] += n[1];
      a[2] += n[2];
    }
  }
  for (let i = 0; i < p.length; i += 3) {
    const a = M.get(key(i)),
      l = Math.hypot(a[0], a[1], a[2]) || 1;
    N[i] = a[0] / l;
    N[i + 1] = a[1] / l;
    N[i + 2] = a[2] / l;
  }
  return N;
};
FK.mat = () => {
  if (FK._mat) return FK._mat;
  const v = [90, 150, 205, 250],
    t = new THREE.DataTexture(new Uint8Array(v.flatMap(a => [a, a, a, 255])), v.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: t, side: THREE.DoubleSide });
  m.userData.noPoly = true;
  FK._mat = m;
  return m;
};
FK.smoothMesh = (G, mat) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(FK.smoothN(G.p), 3));
  const m = new THREE.Mesh(g, mat || FK.mat());
  m.castShadow = true;
  return m;
};
FK.toy = (rg, o) => {
  o = o || {};
  const C = FK.col,
    pk = a => a[Math.floor(rg() * a.length) % a.length],
    P = FK.PAL,
    G = new FGeo();
  G.t = [];
  const tri0 = G.tri.bind(G);
  G.tri = (A, B, Cc, c, ref) => {
    tri0(A, B, Cc, c, ref);
    G.t.push(G.tag, G.tag, G.tag);
  };
  const tag = t => {
      G.tag = t;
    },
    hero = !!o.hero,
    v = o.v !== undefined ? o.v : Math.floor(rg() * 3),
    age = hero ? 0.5 : rg(),
    child = age < 0.15,
    old = age > 0.86,
    w = hero ? 1 : rg() < 0.3 ? 1.18 : 1;
  const skin = o.skin || C(pk(P.skin)),
    skinD = FK.mul(skin, 0.86),
    hair = o.hair || (old ? C('#e4e0d8') : C(pk(P.hair))),
    body = o.coat || C(pk(P.coats)),
    trou = o.trou || C(pk(P.trou)),
    shoe = o.shoe || C(pk(P.shoe)),
    shirt = C(pk(P.shirt)),
    OIL = C('#e8c23a'),
    INK = C('#1e1a1c'),
    WH = C('#fbfaf6');
  const kL = hero ? 1.3 : child ? 0.72 : 1,
    kB = hero ? 1.12 : child ? 0.75 : 1,
    hk = hero ? 0.95 : child ? 0.88 : 1,
    shorts = !hero && v === 0 && !old && rg() < 0.35,
    pose = hero ? 0 : child ? (rg() < 0.45 ? 1 : 0) : Math.floor(rg() * 5);
  const hipY = 0.4 * kL,
    kneeY = 0.22 * kL,
    shY = hipY + 0.36 * kB,
    neckY = shY + 0.045,
    hr = [0.19 * hk, 0.18 * hk, 0.17 * hk],
    hcY = neckY + 0.16 * hk,
    chestY = hipY + 0.27 * kB;
  const J = {
    hip: hipY,
    knee: kneeY,
    shX: 0.15 * w * (hero ? 0.95 : 1),
    sh: shY - 0.02,
    elbow: hipY + 0.17 * kB,
    neck: neckY,
    head: neckY + 0.02,
    legX: 0.075 * w,
    hcY,
    hr
  };
  const ring = (y, rx, rz, cz) => FK.ringY(0, y, cz || 0, rx * w, rz * w, 10); // (10 round: k=9,0 are the front)
  // legs and round boots
  for (const k of [-1, 1]) {
    const x = k * J.legX,
      tL = k < 0 ? 'L' : 'R';
    tag('leg' + tL);
    const lc = v === 1 || shorts ? skin : trou;
    FK.tube(
      G,
      [
        [x, hipY + 0.02, 0],
        [x, (hipY + kneeY) / 2, 0.006],
        [x, kneeY, 0.012],
        [x, (kneeY + 0.08) / 2, 0.008],
        [x, 0.08, 0]
      ],
      [0.06 * w, 0.055 * w, 0.05, 0.047, 0.044],
      7,
      [shorts ? trou : lc, lc, lc, lc],
      {}
    );
    tag('foot' + tL);
    FK.ell(G, [x * 1.05, 0.055, 0.03], [0.064, 0.058, 0.1], 7, 4, shoe, {});
    FK.ell(G, [x * 1.05, 0.012, 0.03], [0.066, 0.014, 0.104], 7, 2, FK.mul(shoe, 0.6), {});
  }
  // the body
  tag('body');
  const fr = k => k === 9 || k === 0,
    fr2 = k => k >= 8 || k <= 1;
  if (v === 1 && !hero) {
    G.loft(
      [
        ring(0.12, 0.27, 0.23),
        ring(0.2, 0.26, 0.22),
        ring(0.32, 0.21, 0.18),
        ring(hipY + 0.06, 0.15, 0.12),
        ring(chestY, 0.165, 0.13, 0.008),
        ring(shY - 0.02, 0.145, 0.11),
        ring(shY + 0.025, 0.1, 0.085),
        ring(neckY, 0.055, 0.05)
      ],
      (i, k) => ((i < 3 && fr2(k)) || (i === 3 && fr(k)) ? WH : body),
      { capA: FK.mul(body, 0.7) }
    );
  } else if (v === 2 && !hero) {
    G.loft(
      [
        ring(0.26, 0.19, 0.16),
        ring(hipY, 0.17, 0.14),
        ring(chestY, 0.172, 0.135, 0.008),
        ring(shY - 0.02, 0.15, 0.115),
        ring(shY + 0.025, 0.1, 0.085),
        ring(neckY + 0.02, 0.07, 0.065)
      ],
      OIL,
      { capA: FK.mul(OIL, 0.7) }
    );
    for (let q = 0; q < 3; q++)
      FK.ell(G, [0, 0.4 + q * 0.11, 0.14 * w], [0.018, 0.018, 0.012], 6, 4, FK.mul(OIL, 0.55), {});
  } else {
    const jk = hero ? o.jacket : body;
    G.loft(
      [
        ring(hipY - 0.06, 0.14, 0.11),
        ring(hipY + 0.04, 0.152, 0.12),
        ring(hipY + 0.05, 0.156, 0.123),
        ring(hipY + 0.075, 0.156, 0.123),
        ring(hipY + 0.085, 0.152, 0.12),
        ring(chestY, 0.168, 0.132, 0.008),
        ring(shY - 0.02, 0.15, 0.115),
        ring(shY + 0.025, 0.1, 0.085),
        ring(neckY, 0.056, 0.05)
      ],
      (() => {
        const vest = !hero && rg() < 0.55,
          B = [trou, trou, C('#2a2226'), trou, jk, jk, jk, jk];
        return (i, k) => (hero ? jk : vest && (i === 4 || i === 5) && fr(k) ? shirt : B[i]);
      })(),
      { capA: hero ? jk : trou }
    );
    if (hero) {
      for (let q = 0; q < 3; q++)
        FK.ell(G, [0, hipY + 0.08 + q * 0.1, 0.13], [0.022, 0.014, 0.012], 6, 4, o.toggle, {});
    } else {
      FK.ell(G, [0, hipY + 0.065, 0.123 * w], [0.026, 0.018, 0.01], 6, 4, C('#e0b84a'), {});
    }
  }
  // arms and mitten hands
  const sleeve = hero ? o.jacket : v === 2 ? OIL : v === 1 ? body : rg() < 0.5 ? body : shirt,
    longS = hero || v === 2 || old || rg() < 0.4;
  for (const k of [-1, 1]) {
    const tL = k < 0 ? 'L' : 'R',
      s = [k * J.shX, J.sh, 0];
    let e, h;
    if (pose === 1 && k > 0) {
      e = [0.25 * w, shY + 0.06, 0.03];
      h = [0.27 * w, shY + 0.24, 0.05];
    } else if (pose === 2) {
      e = [k * 0.26 * w, hipY + 0.14, -0.02];
      h = [k * 0.15 * w, hipY + 0.02, 0.07];
    } else if (pose === 3 && k < 0) {
      e = [-0.2 * w, hipY + 0.1, 0.08];
      h = [-0.18 * w, hipY + 0.12, 0.24];
    } else if (pose === 4 && k > 0) {
      e = [0.21 * w, hipY + 0.12, 0.08];
      h = [0.22 * w, hipY + 0.08, 0.2];
    } else {
      e = [k * (J.shX + 0.04), J.elbow, 0.01];
      h = [k * (J.shX + 0.05), hipY + 0.0, 0.03];
    }
    tag('arm' + tL);
    FK.tube(
      G,
      [
        [s[0] * 0.8, s[1] + 0.025, 0],
        s,
        [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2, (s[2] + e[2]) / 2],
        e,
        [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2, (e[2] + h[2]) / 2],
        h
      ],
      [0.045, 0.052, 0.047, 0.043, 0.04, 0.038],
      7,
      longS ? sleeve : [sleeve, sleeve, skin, skin, skin],
      { capA: sleeve }
    );
    tag('hand' + tL);
    const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]],
      dl = Math.hypot(...d);
    FK.ell(
      G,
      [h[0] + (d[0] / dl) * 0.035, h[1] + (d[1] / dl) * 0.035, h[2] + (d[2] / dl) * 0.035],
      [0.042, 0.05, 0.04],
      6,
      4,
      skin,
      {}
    );
  }
  tag('body');
  if (pose === 3) {
    const b = [-0.18 * w, hipY + 0.06, 0.29];
    FK.ell(G, b, [0.1, 0.08, 0.085], 10, 4, C('#e2c46a'), {
      v0: Math.PI / 2,
      v1: Math.PI,
      cap: C('#c8a85a')
    });
    for (let q = 0; q < 4; q++)
      FK.ell(
        G,
        [b[0] + (q - 1.5) * 0.04, b[1] + 0.02, b[2] + (q % 2) * 0.02],
        [0.03, 0.03, 0.03],
        6,
        4,
        [C('#d8453a'), C('#f2d24a'), C('#7fae4c'), C('#e07a3a')][q],
        {}
      );
  }
  if (!hero && (pose === 4 || old)) {
    const sx = old ? -0.22 : 0.22;
    FK.tube(
      G,
      [
        [sx * w, 0, 0.2],
        [sx * w, (old ? 0.6 : 1.2) * kL, 0.19]
      ],
      [0.016, 0.014],
      6,
      C('#8a6a48'),
      { capB: C('#6a4a2a') }
    );
  }
  // the neck and the head: a round head, little ears, dot eyes with a glint, a nose, rosy cheeks
  tag('neck');
  FK.tube(
    G,
    [
      [0, neckY - 0.03, 0],
      [0, neckY + 0.04, 0.003]
    ],
    [0.045, 0.043],
    8,
    skin,
    {}
  );
  tag('head');
  const hc = [0, hcY, 0.005];
  FK.ell(G, hc, hr, 12, 9, skin, {});
  for (const k of [-1, 1])
    FK.ell(G, [k * hr[0] * 0.97, hcY - 0.01, -0.01], [0.026, 0.036, 0.02], 5, 3, skinD, {});
  const front = (x, y) =>
    hc[2] + hr[2] * Math.sqrt(Math.max(0.02, 1 - (x / hr[0]) ** 2 - ((y - hcY) / hr[1]) ** 2));
  const ex = 0.068 * hk,
    ey = hcY - 0.01;
  if (!o.noEyes)
    for (const k of [-1, 1]) {
      const z = front(k * ex, ey);
      FK.ell(G, [k * ex, ey, z - 0.006], [0.021 * hk, 0.03 * hk, 0.014], 7, 5, INK, {});
      FK.ell(G, [k * ex - 0.006, ey + 0.01, z + 0.006], [0.0075, 0.0075, 0.005], 4, 3, WH, {});
      if (!o.noBrows)
        FK.ell(
          G,
          [k * ex, ey + 0.058, front(k * ex, ey + 0.058) - 0.003],
          [0.028, 0.007, 0.008],
          5,
          2,
          FK.mul(hair, old ? 0.75 : 0.7),
          { rot: [0, 0, k * -0.12] }
        );
    }
  FK.ell(G, [0, hcY - 0.045, front(0, hcY - 0.045) - 0.01], [0.024, 0.02, 0.02], 6, 4, skinD, {});
  if (!old || hero)
    for (const k of [-1, 1])
      FK.ell(
        G,
        [k * 0.105 * hk, hcY - 0.055, front(k * 0.105 * hk, hcY - 0.055) - 0.004],
        [0.03, 0.015, 0.008],
        6,
        3,
        FK.mix(skin, C('#e8727a'), 0.45),
        {}
      );
  if (!o.noMouth && rg() < 0.6)
    FK.ell(
      G,
      [0, hcY - 0.09, front(0, hcY - 0.09) - 0.003],
      [0.018, 0.006, 0.006],
      5,
      2,
      FK.mix(skin, C('#7a2a2a'), 0.6),
      {}
    );
  // hair: a solid shell over the skull (high at the brow, low at the back), then a style
  const hat = hero ? -1 : v === 2 ? 4 : child ? -1 : Math.floor(rg() * 7) - 2,
    capped = hat === 0 || hat === 1;
  tag('hair');
  const style =
      o.style ||
      (old ? pk(['bald', 'short', 'bun']) : pk(['short', 'bob', 'bun', 'pony', 'pigtails', 'short', 'bob'])),
    hd = FK.mul(hair, 0.86);
  if (style !== 'bald') {
    const low = style === 'bob' ? 2.35 : 2.05,
      R = [];
    for (let j = 0; j <= 5; j++) {
      const r = [];
      for (let q = 0; q < 12; q++) {
        const a = (q / 12) * Math.PI * 2 + Math.PI / 2,
          fr = (1 + Math.sin(a)) / 2,
          vl = low + (1.12 - low) * Math.pow(fr, 1.4),
          vv = vl * (1 - j / 5),
          g = 1.075;
        r.push([
          hc[0] + Math.sin(vv) * Math.cos(a) * hr[0] * g,
          hc[1] + Math.cos(vv) * hr[1] * g,
          hc[2] + Math.sin(vv) * Math.sin(a) * hr[2] * g
        ]);
      }
      R.push(r);
    }
    G.loft(R, hair, {});
    // a soft fringe of three rounded locks over the brow
    if (!capped)
      for (let q = 0; q < 3; q++) {
        const x = (q - 1) * 0.075 * hk,
          y = hcY + 0.105 * hk - (q === 1 ? 0 : 0.01);
        FK.ell(G, [x, y, front(x, y) - 0.025], [0.07 * hk, 0.045 * hk, 0.05], 6, 4, q === 1 ? hair : hd, {
          rot: [-0.3, 0, (q - 1) * 0.35]
        });
      }
  }
  if (style === 'bob')
    for (const k of [-1, 1])
      FK.ell(G, [k * 0.165 * hk, hcY - 0.05, -0.02], [0.065, 0.12, 0.12], 8, 6, hd, {});
  else if (style === 'bun' && !capped)
    FK.ell(G, [0, hcY + 0.15 * hk, -0.1 * hk], [0.075, 0.07, 0.075], 8, 6, hd, {});
  else if (style === 'pony') {
    FK.ell(G, [0, hcY + 0.03, -0.2 * hk], [0.03, 0.03, 0.03], 6, 4, C(pk(P.knit)), {});
    FK.tube(
      G,
      [
        [0, hcY + 0.03, -0.21 * hk],
        [0, hcY - 0.08, -0.26 * hk],
        [0, hcY - 0.2, -0.23 * hk]
      ],
      [0.05, 0.045, 0.01],
      8,
      hd,
      {}
    );
  } else if (style === 'pigtails')
    for (const k of [-1, 1]) {
      FK.ell(G, [k * 0.2 * hk, hcY - 0.06, -0.04], [0.05, 0.09, 0.05], 8, 6, hd, { rot: [0, 0, k * 0.4] });
    }
  else if (style === 'bald')
    for (const k of [-1, 1])
      FK.ell(G, [k * 0.17 * hk, hcY + 0.0, -0.04], [0.045, 0.06, 0.08], 7, 5, hair, {});
  else if (style === 'messy') {
    const tufts = [
      [0, 0.18, 0.02, [-0.5, 0, 0]],
      [0.08, 0.16, -0.02, [-0.2, 0, -0.6]],
      [-0.09, 0.16, -0.03, [-0.2, 0, 0.7]],
      [0.03, 0.15, -0.11, [0.6, 0, -0.3]],
      [-0.05, 0.13, -0.14, [0.9, 0, 0.4]],
      [0.15, 0.08, -0.06, [0, 0, -1.1]],
      [-0.15, 0.07, -0.07, [0, 0, 1.1]],
      [0.1, 0.02, -0.15, [1, 0, -0.6]],
      [-0.1, 0.03, -0.15, [1, 0, 0.6]]
    ];
    for (const [x, y, z, r] of tufts)
      FK.ell(G, [x * hk, hcY + y * hk, z * hk], [0.055 * hk, 0.07 * hk, 0.04 * hk], 7, 5, x > 0 ? hair : hd, {
        rot: r
      });
  }
  if (old && !hero && rg() < 0.5)
    FK.ell(G, [0, hcY - 0.11, front(0, hcY - 0.11) - 0.05], [0.12, 0.09, 0.08], 10, 6, hair, {});
  // hats
  tag('hat');
  const top = hcY + hr[1] * 0.55;
  if (hat === 0) {
    const hc2 = C(pk(P.trou));
    FK.ell(G, [0, top - 0.02, -0.01], [hr[0] * 1.1, hr[1] * 0.55, hr[2] * 1.1], 12, 5, hc2, {
      v1: Math.PI / 2
    });
    FK.ell(G, [0, top - 0.02, 0.15 * hk], [0.12, 0.015, 0.08], 8, 3, FK.mul(hc2, 0.8), {});
  } else if (hat === 1) {
    const kc = C(pk(P.knit)),
      by = hcY + hr[1] * 0.2;
    FK.ell(G, [0, by, -0.01], [hr[0] * 1.16, hr[1] * 1.05, hr[2] * 1.16], 12, 5, kc, { v1: Math.PI / 2 });
    FK.ell(G, [0, by, -0.01], [hr[0] * 1.2, 0.035, hr[2] * 1.2], 12, 3, FK.mul(kc, 0.85), {});
    FK.ell(G, [0, by + hr[1] * 1.05, -0.01], [0.035, 0.035, 0.035], 6, 4, WH, {});
  } else if (hat === 2) {
    const S2 = C('#e2c46a');
    FK.ell(G, [0, top + 0.0, 0], [0.3, 0.018, 0.3], 14, 3, S2, {});
    FK.ell(G, [0, top, 0], [0.15, 0.12, 0.15], 12, 5, S2, { v1: Math.PI / 2 });
    FK.ell(G, [0, top + 0.015, 0], [0.153, 0.025, 0.153], 12, 2, FK.mix(body, WH, 0.2), {});
  } else if (hat === 4) {
    FK.ell(G, [0, top - 0.035, -0.03], [0.26, 0.02, 0.29], 14, 3, OIL, { rot: [0.12, 0, 0] });
    FK.ell(G, [0, top - 0.035, -0.01], [0.17, 0.13, 0.165], 12, 5, OIL, { v1: Math.PI / 2 });
  }
  // the main character's own things: a scarf, a satchel on a strap, a brass compass
  if (hero) {
    tag('body');
    FK.ell(
      G,
      [0, neckY - 0.005, 0.005],
      [0.105, 0.042, 0.095],
      12,
      4,
      (i, j) => (i % 3 === 0 ? o.scarfB : o.scarfA),
      {}
    );
    tag('body');
    FK.ell(G, [-0.165, hipY + 0.03, 0.02], [0.035, 0.08, 0.1], 8, 5, o.boots, {});
    FK.tube(
      G,
      [
        [0.12, shY - 0.01, 0.06],
        [0.0, chestY, 0.135],
        [-0.13, hipY + 0.06, 0.09]
      ],
      [
        [0.016, 0.006],
        [0.016, 0.006],
        [0.016, 0.006]
      ],
      4,
      o.boots,
      {}
    );
    FK.ell(G, [0.0, chestY + 0.03, 0.142], [0.026, 0.026, 0.01], 8, 4, o.brass, {});
    FK.ell(G, [0.0, chestY + 0.03, 0.149], [0.017, 0.017, 0.006], 8, 3, FK.mix(o.brass, WH, 0.4), {});
  }
  G.tag = null;
  return { G, J };
};
