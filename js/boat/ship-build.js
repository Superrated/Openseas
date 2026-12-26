// =====================================================================
//  THE BIG SHIPS of the story, out of the same thick timber as his own boat (boat/boat-build.js):
//    wrenShip(kind)      the Wren. 'hull' only the hull and deck (his rig goes on it, play/ending.js); 'furled' with her own mast,
//                        sail stowed; 'ice' the same, sails in rags, frost on everything
//    flagShip()          Admiral Vane's grey flagship; .userData.wreck() breaks her masts (the eye of the Maelstrom)
//    cutterShip()        Vane's white race boat; gives { m, sail, pen, jib }
//  shipHull(K, o) lofts any hull: planks, wales, rail, decks, stern board.
// =====================================================================
function shipHull(K, o) {
  // o: st(u) => {b, s, d, z}; M strakes, NS sections; cols[k] per strake (0 the keel); decks [[u0, u1, y]]; rail, railTop, wood, woodL, inner, stern
  const { quad, tri, skin, beam } = K,
    { st, M, NS } = o,
    pw = 0.8,
    // a point on the skin: u bow to stern, t keel (0) to rail (1), out: how far off the planks
    P = (u, t, sd, out) => {
      const S = st(u),
        at = q => {
          const th = (Math.max(0, Math.min(1, q)) * Math.PI) / 2;
          return [S.b * Math.pow(Math.sin(th), pw), S.s - S.d * Math.pow(Math.cos(th), 1.3)];
        },
        p = at(t),
        a = at(t - 0.02),
        b = at(t + 0.02),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1,
        e = out || 0;
      return [sd * Math.max(0, p[0] + (dy / l) * e), p[1] - (dx / l) * e, S.z + (o.rake || 0.9) * Math.pow(1 - u, 4) * (1 - t)];
    },
    U = [...Array(NS + 1)].map((_, i) => i / NS),
    lapW = o.lap || 0.06,
    in0 = o.thick || 0.09;
  for (const sd of [-1, 1])
    for (let k = 0; k < M; k++)
      for (let i = 0; i < NS; i++) {
        const lap = q => (k ? lapW * Math.min(1, q * 0.7) : 0),
          a = P(U[i], k / M, sd, lap(i)),
          b = P(U[i + 1], k / M, sd, lap(i + 1)),
          c = P(U[i + 1], (k + 1) / M, sd, 0.012),
          d = P(U[i], (k + 1) / M, sd, 0.012),
          col = o.cols[k];
        quad(a, b, c, d, col);
        if (k) quad(a, b, P(U[i + 1], k / M, sd, 0), P(U[i], k / M, sd, 0), col, 0.78);
        if (k >= M / 2 - 1) quad(P(U[i], k / M, sd, -in0), P(U[i + 1], k / M, sd, -in0), P(U[i + 1], (k + 1) / M, sd, -in0), P(U[i], (k + 1) / M, sd, -in0), o.inner);
      }
  // wales: heavy ribs of timber along the side
  for (const [t, r, col] of o.wales || []) for (const sd of [-1, 1]) beam(U.map(u => P(u, t, sd, r * 0.6)), [r, r], 4, col);
  // the rail
  const rw = o.railW || 0.1;
  for (const sd of [-1, 1])
    skin(
      U.map((u, i) => {
        const p = P(u, 1, sd, 0),
          n = i === 0 ? 0.5 : 1;
        return [[0.85, -0.6], [0.95, 0.3], [0.5, 0.8], [-0.7, 0.8], [-1, 0.3], [-0.95, -0.6]].map(q => [p[0] + sd * q[0] * rw * n, p[1] + q[1] * rw, p[2]]);
      }),
      (i, k) => (k === 1 || k === 2 ? o.railTop : o.rail)
    );
  // stem and keel
  const line = [];
  for (const t of [1, 0.8, 0.6, 0.4, 0.2, 0]) {
    const p = P(0, t, 1, 0);
    line.push([0, p[1] + (t === 1 ? 0.08 : 0), p[2] - 0.05]);
  }
  for (const u of [0.12, 0.3, 0.55, 0.8, 1]) {
    const p = P(u, 0, 1, 0);
    line.push([0, p[1] - 0.05, p[2]]);
  }
  beam(line, [o.keel || 0.1, (o.keel || 0.1) * 1.2], 4, o.rail, [1, 0, 0]);
  // how wide she is inside at a height
  const half = (u, y) => {
    for (let t = 1; t > 0; t -= 0.02) {
      const p = P(u, t, 1, -in0);
      if (p[1] <= y) {
        half.z = p[2]; // (where along her that is: the bow leans)
        return Math.max(0, p[0] - 0.02);
      }
    }
    half.z = P(u, 0, 1, 0)[2];
    return 0;
  };
  for (const [u0, u1, y, nb] of o.decks) {
    const n = Math.max(2, Math.round((u1 - u0) * NS)),
      us = [...Array(n + 1)].map((_, i) => u0 + ((u1 - u0) * i) / n),
      B2 = nb || 7;
    for (let i = 0; i < n; i++) {
      const w0 = half(us[i], y),
        z0 = half.z,
        w1 = half(us[i + 1], y),
        z1 = half.z;
      quad([-w0, y - 0.03, z0], [w0, y - 0.03, z0], [w1, y - 0.03, z1], [-w1, y - 0.03, z1], o.rail, 0.6);
      for (let b = 0; b < B2; b++) {
        const f = q => -1 + (2 * q) / B2,
          g = 0.02;
        quad([w0 * f(b) + g, y, z0], [w0 * f(b + 1) - g, y, z0], [w1 * f(b + 1) - g, y, z1], [w1 * f(b) + g, y, z1], b % 2 ? o.woodL : o.wood, 0.93 + 0.06 * ((b * 5) % 3));
      }
    }
  }
  // the stern board
  {
    const O = [];
    for (let k = 0; k <= 6; k++) O.push(P(1, 1 - k / 6, 1, 0.03));
    for (let k = 1; k <= 6; k++) O.push(P(1, k / 6, -1, 0.03));
    const S = st(1),
      h = o.sternUp || 0.16,
      T = O.map(p => [p[0], p[1]]).concat([[-S.b * 0.45, S.s + h], [0, S.s + h * 1.5], [S.b * 0.45, S.s + h]]),
      c = [0, S.s - S.d * 0.3],
      z0 = S.z - 0.06,
      z1 = S.z + 0.09;
    T.forEach((a, i) => {
      const b = T[(i + 1) % T.length];
      tri([a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1 + 0.03], (a[1] + b[1]) / 2 > S.s - S.d * 0.3 ? o.stern[0] : o.stern[1]);
      tri([a[0], a[1], z0], [b[0], b[1], z0], [c[0], c[1], z0], o.inner);
      quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], o.rail);
    });
  }
  return { P, half, U };
}
// a sail of flat facets between four corners (a, b along the top; d, c along the foot), blown out by "by"
function shipSail(K, a, b, c, d, nu, nv, by, col) {
  const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
    G = [...Array(nu + 1)].map((_, i) =>
      [...Array(nv + 1)].map((_, j) => {
        const u = i / nu,
          v = j / nv,
          p = L(L(a, b, v), L(d, c, v), u),
          k = Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.8)), 0.8) * Math.sin(Math.PI * (0.06 + 0.88 * v));
        return p.map((q, n) => q + by[n] * k);
      })
    );
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const q = typeof col === 'function' ? col(i, j) : col;
      if (q) K.quad(G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j], q, (i % 2 ? 0.94 : 1) * (0.97 + 0.05 * K.rnd()));
    }
  return G;
}
// flat shapes laid on the ship's side: a along her, b up, in metres, round the point (u, t)
function shipPaint(K, H, st, u0, t0, sd, off) {
  const S = st(u0),
    lu = Math.abs(st(Math.min(1, u0 + 0.05)).z - st(Math.max(0, u0 - 0.05)).z) / 0.1,
    lt = (() => {
      const a = H.P(u0, t0 - 0.05, 1, 0),
        b = H.P(u0, t0 + 0.05, 1, 0);
      return Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.1;
    })();
  void S;
  return (P, col, th) => K.plate(P, (a, b, t) => H.P(u0 - a / lu, t0 + b / lt, sd, (off || 0.05) + ((th || 0.012) * (t + 1)) / 2), col);
}
// the bird: hers, on both bows
function shipWren(put, k) {
  const q = L => L.map(p => [p[0] * k, p[1] * k]);
  put(q([[-0.5, 0.0], [-0.3, -0.32], [0.12, -0.42], [0.5, -0.24], [0.6, 0.12], [0.4, 0.38], [0, 0.32]]), '#c8643a', 0.012);
  put(q([[-0.3, 0.04], [-0.5, -0.16], [-0.92, 0.5], [-0.74, 0.64]]), '#a44c2a', 0.02);
  put(q([[0.3, 0.28], [0.5, 0.52], [0.8, 0.5], [0.86, 0.22], [0.62, 0.02]]), '#c8643a', 0.02);
  put(q([[0.82, 0.42], [1.12, 0.32], [0.84, 0.24]]), '#f0bd45', 0.02);
  put(q([[-0.1, -0.24], [0.3, -0.3], [0.44, -0.1], [0.1, -0.02]]), '#efe0c4', 0.022);
  put(q([[-0.34, 0.16], [0.16, 0.2], [0.3, 0.02], [-0.1, -0.06]]), '#8a3f24', 0.026);
  put(q([[0.62, 0.32], [0.7, 0.32], [0.7, 0.4], [0.62, 0.4]]), '#2b2624', 0.03);
}
const shipMast = (K, x, z, y0, y1, r, col, gold) => {
  K.beam([[x, y0, z], [x, y0 + (y1 - y0) * 0.5, z], [x, y1, z]], v => r * (1 - 0.5 * v), 8, col, [0, 0, 1]);
  for (const f of [0.12, 0.45, 0.72]) K.turned([[0, r * (1.18 - 0.5 * f)], [0.1, r * (1.2 - 0.5 * f)]], 8, x, y0 + (y1 - y0) * f, z, '#3a3d45');
  K.turned([[0, r * 0.5], [0.05, r * 0.9], [0.16, r], [0.26, r * 0.6], [0.3, 0.01]], 8, x, y1 - 0.02, z, gold);
};
const shipLamp = (K, x, y, z, s, glow) => {
  K.turned([[-0.17, 0.05], [-0.14, 0.11], [-0.11, 0.11]].map(q => q.map(v => v * s)), 6, x, y, z, '#f0bd45');
  K.turned([[-0.11, 0.075], [0, 0.095], [0.11, 0.075]].map(q => q.map(v => v * s)), 6, x, y, z, glow || '#ffe09a');
  K.turned([[0.11, 0.125], [0.14, 0.12], [0.21, 0.04], [0.26, 0.01]].map(q => q.map(v => v * s)), 6, x, y, z, '#f0bd45');
};

// =================== the Wren ===================
function wrenShip(kind) {
  const K = facetKit(41),
    g = new THREE.Group(),
    ice = kind === 'ice',
    sn = (a, b) => (ice ? b : a),
    C = BOAT_C,
    st = u => ({
      b: 1.24 * (u <= 0.5 ? Math.pow(Math.sin((Math.PI * u) / 1.0), 0.66) : 1 - 0.26 * Math.pow((u - 0.5) * 2, 2)),
      s: 1.02 + 0.5 * Math.pow(1 - u, 2.4) + 0.3 * u * u * u,
      d: 1.5 * (1 - 0.72 * Math.pow(1 - u, 3)) * (1 - 0.2 * smooth(0.7, 1, u)),
      z: -3.5 + 6.8 * u
    }),
    H = shipHull(K, {
      st,
      M: 6,
      NS: 12,
      cols: ['#3a2b26', '#3a2b26', sn('#8f4d31', '#7a5a4c'), sn('#a65b38', '#8a6a5a'), sn('#8f4d31', '#7a5a4c'), sn('#efe2c6', '#e4eef2')],
      rail: C.dark,
      railTop: sn(C.darkL, '#dfeef4'),
      wood: sn(C.wood, '#a89a8c'),
      woodL: sn(C.woodL, '#c4bdb4'),
      inner: C.woodM,
      stern: [C.woodL, sn('#a65b38', '#8a6a5a')],
      wales: [[0.66, 0.035, C.dark]],
      decks: [[0.11, 0.2, 1.02, 6], [0.22, 1, 0.62, 9]]
    });
  // the foredeck's edge, a hatch, a chest, coils, two casks
  {
    const S = st(0.2),
      w = H.half(0.2, 1.0),
      w2 = H.half(0.22, 0.64) - 0.06,
      z2 = st(0.22).z + 0.12;
    K.quad([-w, 1.02, S.z], [w, 1.02, S.z], [w2, 0.62, z2], [-w2, 0.62, z2], C.woodM);
    K.beam([[-w, 1.03, S.z], [w, 1.03, S.z]], [0.05, 0.05], 4, C.dark);
    K.block(0.9, 0.14, 0.8, 0, 0.69, -1.35, C.woodM, 0, 0.03);
    for (const x of [-0.22, 0, 0.22]) K.block(0.16, 0.03, 0.72, x, 0.775, -1.35, C.woodL, 0, 0.008);
    // (the locker he sits on)
    K.block(1.9, 0.12, 0.44, 0, 0.68, 0.98, C.woodL, 0, 0.025);
    for (const x of [-0.8, 0.8]) K.block(0.1, 0.12, 0.42, x, 0.62, 0.98, C.dark, 0, 0.01);
    K.turned([[0, 0.15], [0.12, 0.2], [0.26, 0.21], [0.4, 0.19], [0.5, 0.15]], 9, -0.72, 0.62, -0.55, C.wood);
    for (const y of [0.09, 0.36]) K.turned([[y, 0.2], [y + 0.05, 0.215]], 9, -0.72, 0.62, -0.55, C.iron);
    K.block(0.44, 0.3, 0.34, 0.74, 0.77, -0.5, C.woodL, 0.12, 0.02);
    for (const [x, z, r] of [[0.7, 2.3, 0.2], [-0.02, -2.75, 0.2]])
      for (let q = 0; q < 3; q++) K.beam([...Array(10)].map((_, i) => [x + Math.sin((i / 9) * TAU) * r * (1 - 0.1 * q), (z < 0 ? 1.05 : 0.655) + q * 0.065, z + Math.cos((i / 9) * TAU) * r * (1 - 0.1 * q)]), 0.04, 5, C.rope);
  }
  // Pip's wren, painted on both bows; and the carved one that looks ahead
  for (const sd of [-1, 1]) {
    const put = shipPaint(K, H, st, 0.25, 0.7, sd, 0.07);
    put([...Array(12)].map((_, i) => [Math.cos((i / 12) * TAU) * 0.47 + 0.02, Math.sin((i / 12) * TAU) * 0.29 + 0.02]), '#efe2c6', 0.008);
    shipWren(put, 0.34);
  }
  {
    const y = st(0).s + 0.3,
      z = st(0).z - 0.16;
    K.beam([[0, y - 0.32, z + 0.1], [0, y - 0.05, z + 0.02]], [0.1, 0.09], 4, C.dark, [1, 0, 0]);
    K.skin([[-0.2, 0.05], [-0.12, 0.13], [0, 0.17], [0.11, 0.15], [0.2, 0.09], [0.25, 0.03]].map(q => [...Array(8)].map((_, k) => {
      const a = (k / 8) * TAU;
      return [Math.sin(a) * q[1] * 0.85, y + q[0] * 0.5 + Math.cos(a) * q[1], z - q[0]];
    })), (i, k) => (k === 3 || k === 4 ? '#efe0c4' : '#a65b38'));
    K.turned([[-0.1, 0.05], [-0.04, 0.11], [0.04, 0.12], [0.11, 0.06]], 8, 0, y + 0.2, z - 0.15, '#8f4d31');
    for (const q of [0.0, 0.03]) K.tri([-0.03, y + 0.18 + q, z - 0.25], [0.03, y + 0.18 + q, z - 0.25], [0, y + 0.19, z - 0.4], C.gold);
    for (const sd of [-1, 1]) {
      K.block(0.016, 0.04, 0.036, sd * 0.1, y + 0.23, z - 0.2, C.ink, 0, 0.003);
      K.plate([[0.13, 0.08], [0.03, 0.1], [-0.2, 0.0], [-0.03, -0.07], [0.12, -0.03]], (a, b, t) => [sd * (0.14 + 0.016 * t), y + b, z - a], '#7a3f26');
    }
    K.plate([[-0.05, 0], [0.05, 0], [0.065, 0.3], [-0.065, 0.3]], (a, b, t) => [a, y + 0.05 + b * 0.85, z + 0.2 + b * 0.35 + 0.016 * t], '#7a3f26');
  }
  // the stern: her name, the rudder
  {
    const S = st(1),
      y = S.s - 0.14,
      z = S.z + 0.15;
    K.block(1.5, 0.32, 0.07, 0, y, z, C.navy, 0, 0.02);
    const LET = {
      W: [[0, 1, 0.22, 0], [0.22, 0, 0.5, 0.7], [0.5, 0.7, 0.78, 0], [0.78, 0, 1, 1]],
      R: [[0, 0, 0, 1], [0, 0.94, 0.8, 0.94], [0.8, 1, 0.8, 0.45], [0.8, 0.5, 0, 0.5], [0.35, 0.5, 0.9, 0]],
      E: [[0, 0, 0, 1], [0, 0.94, 0.85, 0.94], [0, 0.5, 0.7, 0.5], [0, 0.06, 0.85, 0.06]],
      N: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1]]
    };
    'WREN'.split('').forEach((ch, i) => {
      const x0 = [-0.67, -0.4, 0.22, 0.47][i];
      for (const [xa, ya, xb, yb] of LET[ch]) {
        const A = [x0 + xa * 0.17, y - 0.09 + ya * 0.18],
          B2 = [x0 + xb * 0.17, y - 0.09 + yb * 0.18],
          l = Math.hypot(B2[0] - A[0], B2[1] - A[1]) || 1,
          nx = (-(B2[1] - A[1]) / l) * 0.016,
          ny = ((B2[0] - A[0]) / l) * 0.016;
        K.plate([[A[0] + nx, A[1] + ny], [B2[0] + nx, B2[1] + ny], [B2[0] - nx, B2[1] - ny], [A[0] - nx, A[1] - ny]], (a, b, t) => [a, b, z + 0.042 + 0.008 * t], C.gold);
      }
    });
    const yb = H.P(1, 0, 1, 0)[1];
    K.plate([[0, S.s + 0.05], [0.2, S.s], [0.26, S.s - 0.5], [0.55, yb], [0.5, yb - 0.4], [0, yb - 0.4]], (a, b, t) => [0.055 * t, b, z + 0.05 + a], C.woodM, C.dark);
    for (const q of [S.s - 0.45, yb + 0.1]) K.block(0.17, 0.07, 0.24, 0, q, z + 0.15, C.iron, 0, 0.012);
  }
  for (const sd of [-1, 1])
    for (const u of [0.38, 0.72]) {
      const S = st(u),
        x = sd * (S.b + 0.19),
        y = S.s - 0.45;
      K.turned([[-0.24, 0.05], [-0.18, 0.11], [0.14, 0.11], [0.2, 0.05]], 8, x, y, S.z, C.cream);
      K.turned([[-0.05, 0.115], [0.02, 0.115]], 8, x, y, S.z, '#a65b38');
      K.beam([[x, y + 0.18, S.z], [sd * (S.b + 0.09), S.s + 0.06, S.z]], 0.016, 4, C.ropeD);
    }
  if (kind !== 'hull') {
    // her own mast, boom and bowsprit
    shipMast(K, 0, -0.5, 0.5, 7.9, 0.15, C.dark, C.gold);
    K.beam([[0, 1.35, -2.6], [0, 1.78, -4.9]], v => 0.1 - 0.04 * v, 7, C.dark);
    K.beam([[0, 1.95, -0.4], [0, 1.95, 3.0]], 0.075, 7, C.darkL);
    shipLamp(K, 0.6, st(1).s + 0.5, st(1).z + 0.2, 1.1);
    K.beam([[0.6, st(1).s - 0.2, st(1).z + 0.06], [0.6, st(1).s, st(1).z + 0.2], [0.6, st(1).s + 0.34, st(1).z + 0.2]], 0.04, 4, C.iron, [1, 0, 0]);
    const cl = ice ? '#dfe8ea' : '#f1e8d4';
    if (!ice) {
      K.beam([[0, 2.13, -0.25], [0, 2.17, 0.9], [0, 2.13, 2.6]], v => 0.15 - 0.05 * Math.abs(v - 0.4), 7, cl);
      for (const z of [0.1, 0.8, 1.5, 2.2]) K.beam([[0, 2.14, z], [0, 2.14, z + 0.07]], 0.17, 7, '#6b4830');
    } else {
      const S2 = facetKit(8);
      shipSail(S2, [0.05, 7.2, -0.35], [0.1, 6.9, 0.5], [0.2, 2.2, 2.9], [0.05, 2.1, -0.3], 8, 5, [0.35, 0, 0], (i, j) => ((i * 7 + j * 5) % 9 < 2 || (i > 5 && j > 2 && (i + j) % 2) ? null : i < 2 ? '#a8604c' : cl));
      shipSail(S2, [0, 6.1, -0.6], [0, 6.1, -0.55], [0.35, 2.0, -1.0], [0, 1.9, -4.5], 7, 4, [0.3, 0, 0], (i, j) => ((i * 5 + j * 3) % 8 < 2 ? null : cl));
      const m2 = S2.mesh(BLIGHT.mat(true));
      g.add(m2);
      // icicles from everything
      for (let i = 0; i < 34; i++) {
        const boom = i > 23,
          u = 0.08 + (i / 24) * 0.9,
          sd = i % 2 ? 1 : -1,
          p = boom ? [0, 1.88, -0.2 + (i - 24) * 0.32] : H.P(u, 1, sd, 0.08),
          h = 0.18 + 0.4 * K.rnd();
        K.turned([[-h, 0.004], [-h * 0.4, 0.03], [0, 0.05]], 5, p[0], p[1] - 0.05, p[2], '#cfeaf4');
      }
      K.block(1.4, 0.16, 1.2, 0.2, 0.7, 1.9, '#f2fafc', 0.3, 0.06);
      K.block(1.1, 0.2, 0.9, -0.3, 1.1, -2.5, '#f2fafc', 0.2, 0.08);
    }
  }
  g.add(K.mesh(BLIGHT.mat()));
  return g;
}

// =================== Admiral Vane's flagship ===================
function flagShip() {
  const K = facetKit(53),
    g = new THREE.Group(),
    G1 = '#6f767e',
    G2 = '#7f8790',
    DK = '#3a4049',
    GO = '#d9a93f',
    st = u => ({
      b: 2.05 * (u <= 0.45 ? Math.pow(Math.sin((Math.PI * u) / 0.9), 0.62) : 1 - 0.3 * Math.pow((u - 0.45) / 0.55, 2)),
      s: 2.25 + 1.0 * Math.pow(1 - u, 2.6) + 0.95 * smooth(0.62, 0.72, u) + 0.35 * u * u * u,
      d: (2.9 + 0.95 * smooth(0.62, 0.72, u)) * (1 - 0.66 * Math.pow(1 - u, 3)),
      z: -7 + 14 * u
    }),
    H = shipHull(K, {
      st,
      M: 7,
      NS: 16,
      lap: 0.07,
      thick: 0.14,
      railW: 0.13,
      keel: 0.16,
      rake: 1.6,
      sternUp: 0.35,
      cols: ['#23272d', '#23272d', G1, G2, DK, G2, G1],
      rail: DK,
      railTop: '#565e68',
      wood: '#8d7a62',
      woodL: '#a08c70',
      inner: '#5a6169',
      stern: [G2, G1],
      wales: [[0.56, 0.06, GO], [0.73, 0.06, GO], [0.44, 0.05, DK]],
      decks: [[0.13, 0.71, 1.55, 9], [0.7, 1, 2.75, 8]]
    });
  // the quarterdeck's front wall, with a door and stairs
  {
    const z = st(0.7).z,
      w = H.half(0.7, 2.7);
    K.quad([-w, 2.75, z], [w, 2.75, z], [w, 1.55, z], [-w, 1.55, z], '#5a6169');
    K.beam([[-w, 2.78, z], [w, 2.78, z]], [0.08, 0.07], 4, GO);
    K.block(0.62, 0.95, 0.06, 0, 2.03, z - 0.04, '#5d4636', 0, 0.02);
    K.block(0.06, 0.06, 0.05, 0.2, 2.02, z - 0.1, GO, 0, 0.01);
    for (let i = 0; i < 5; i++) K.block(0.6, 0.08, 0.26, -1.15, 1.68 + i * 0.23, z - 1.2 + i * 0.25, '#8d7a62', 0, 0.012);
    for (let i = -4; i <= 4; i++) if (Math.abs(i) !== 9) K.beam([[(i * w) / 4.6, 2.8, z + 0.05], [(i * w) / 4.6, 3.22, z + 0.05]], 0.035, 5, GO);
    K.beam([[-w * 0.92, 3.24, z + 0.05], [w * 0.92, 3.24, z + 0.05]], [0.06, 0.04], 4, DK);
  }
  // gun ports with their lids up, and the guns; one more over the bow
  for (const sd of [-1, 1])
    for (const u of [0.24, 0.34, 0.44, 0.54, 0.66, 0.78]) {
      const put = shipPaint(K, H, st, u, 0.64, sd, 0.07),
        p = H.P(u, 0.64, sd, 0.05),
        q = H.P(u, 0.64, sd, 0.62);
      put([[-0.21, -0.17], [0.21, -0.17], [0.21, 0.17], [-0.21, 0.17]], '#1f2227', 0.012);
      K.beam([[p[0], p[1], p[2]], [q[0], p[1] + 0.03, q[2]]], v => 0.095 - 0.02 * v, 8, '#30343b');
      K.beam([[p[0] + (q[0] - p[0]) * 0.92, p[1] + 0.03, q[2]], [q[0] + sd * 0.03, p[1] + 0.03, q[2]]], 0.1, 8, GO);
      const l = H.P(u, 0.7, sd, 0.06);
      K.block(0.05, 0.3, 0.42, l[0] + sd * 0.14, l[1] + 0.12, l[2], '#8a2f2a', 0, 0.015);
    }
  K.beam([[0, 2.95, -5.6], [0, 3.08, -7.5]], v => 0.14 - 0.03 * v, 8, '#30343b');
  K.beam([[0, 3.075, -7.4], [0, 3.09, -7.6]], 0.15, 8, GO);
  // the bow: a grey heron with spread wings, gilded beak; bowsprit above it
  {
    const y = 2.75,
      z = -7.35;
    K.beam([[0, 1.6, -6.7], [0, 2.2, -7.25], [0, 2.75, -7.4], [0, 3.05, -7.75]], v => 0.24 - 0.13 * v, 7, '#aab1b8');
    K.turned([[-0.1, 0.06], [0, 0.13], [0.12, 0.08]], 7, 0, 3.05, -7.8, '#c6ccd2');
    K.beam([[0, 3.05, -7.85], [0, 2.95, -8.4]], v => 0.055 * (1 - v) + 0.008, 5, GO);
    for (const sd of [-1, 1])
      for (let i = 0; i < 4; i++) K.plate([[0, 0], [0.32, 0.1], [1.35 - i * 0.18, 0.28 - i * 0.22], [0.5, -0.12]], (a, b, t) => [sd * (0.16 + a * 0.42), y - 0.35 - i * 0.12 + b, z + 0.25 + a * 0.85 + 0.02 * t], i % 2 ? '#aab1b8' : '#8f979f');
    K.beam([[0, 3.35, -5.4], [0, 4.5, -9.6]], v => 0.17 - 0.08 * v, 8, '#4a3a30');
  }
  // the stern: two rows of lit windows, gold frames, three lanterns, her name in no-nonsense letters
  {
    const S = st(1),
      z = S.z + 0.13;
    for (const [y, n, w, h] of [[S.s - 0.62, 4, 0.36, 0.44], [S.s - 1.42, 4, 0.33, 0.4]])
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 0.58;
        K.block(w + 0.1, h + 0.1, 0.06, x, y, z, DK, 0, 0.015);
        K.block(w, h, 0.05, x, y, z + 0.03, '#ffedb5', 0, 0.01);
        K.block(0.035, h, 0.05, x, y, z + 0.05, DK, 0, 0.005);
        K.block(w, 0.035, 0.05, x, y, z + 0.05, DK, 0, 0.005);
      }
    for (const y of [S.s - 0.24, S.s - 1.02, S.s - 1.78]) K.beam([[-S.b * 0.9, y, z + 0.02], [S.b * 0.9, y, z + 0.02]], [0.05, 0.05], 4, GO);
    for (const x of [-1.1, 0, 1.1]) {
      const y = S.s + (x ? 0.62 : 0.95);
      K.beam([[x, S.s + 0.05, z], [x, y - 0.2, z + 0.06]], 0.045, 5, '#30343b');
      shipLamp(K, x, y + 0.05, z + 0.06, 1.5);
    }
    const yb = H.P(1, 0, 1, 0)[1];
    K.plate([[0, S.s - 1.9], [0.3, S.s - 1.95], [0.7, yb + 0.1], [0.6, yb - 0.5], [0, yb - 0.5]], (a, b, t) => [0.08 * t, b, z + 0.05 + a], '#4a4038', '#30343b');
  }
  // the wheel, a hatch, coils
  {
    const y = 3.35,
      z = 4.6;
    K.block(0.2, 0.75, 0.2, 0, 3.1, z + 0.12, '#5d4636', 0, 0.03);
    for (let i = 0; i < 8; i++) {
      const p = (q, r) => [Math.cos((q / 8) * TAU) * r, y + Math.sin((q / 8) * TAU) * r, z - 0.05];
      K.beam([p(i, 0.34), p(i + 1, 0.34)], 0.035, 5, '#6b4630');
      K.beam([p(i, 0.04), p(i, 0.5)], 0.022, 5, GO);
    }
    K.block(1.5, 0.2, 1.4, 0, 1.65, -3.6, '#5a4a3a', 0, 0.04);
    for (const x of [-0.45, -0.15, 0.15, 0.45]) K.block(0.2, 0.04, 1.26, x, 1.77, -3.6, '#a08c70', 0, 0.01);
  }
  g.add(bakedMesh('flag hull') || K.mesh(BLIGHT.mat()));
  // ---------- masts, yards, dark square sails ----------
  const R = facetKit(54),
    SL = facetKit(55),
    rig = new THREE.Group(),
    S1 = '#565e69',
    S2 = '#4a515c';
  const square = (z, y0, y1, w0, w1, nu, nv, by, badge) => {
    R.beam([[-w1 - 0.25, y1, z - 0.24], [0, y1 + 0.03, z - 0.24], [w1 + 0.25, y1, z - 0.24]], v => 0.05 + 0.05 * Math.sin(v * Math.PI), 6, '#4a3a30');
    const G = shipSail(SL, [-w1, y1 - 0.06, z - 0.3], [w1, y1 - 0.06, z - 0.3], [w0, y0, z - 0.34], [-w0, y0, z - 0.34], nu, nv, [0, 0, -by], (i, j) => (j === 0 || j === nv - 1 || i === nu - 1 ? S2 : S1));
    if (badge) {
      // a gold crown over an anchor, across the main sail
      const c = G[Math.round(nu * 0.5)][nv / 2],
        put = (P, th) => SL.plate(P, (a, b, t) => [a * 1.7, c[1] + b * 1.7, c[2] - 0.09 + a * a * 0.28 + b * b * 0.1 - 0.02 * t], GO);
      put([[-0.05, -0.75], [0.05, -0.75], [0.05, 0.25], [-0.05, 0.25]]);
      put([[-0.26, 0.06], [0.26, 0.06], [0.26, 0.15], [-0.26, 0.15]]);
      for (const k of [-1, 1]) {
        put([[0, -0.8], [k * 0.28, -0.68], [k * 0.45, -0.4], [k * 0.34, -0.42], [k * 0.22, -0.58], [0, -0.68]]);
        put([[k * 0.52, -0.44], [k * 0.28, -0.4], [k * 0.47, -0.18]]);
      }
      put([[-0.34, 0.36], [0.34, 0.36], [0.42, 0.78], [0.2, 0.56], [0, 0.86], [-0.2, 0.56], [-0.42, 0.78]]);
    }
  };
  shipMast(R, 0, -1.6, 1.4, 15.2, 0.24, '#3b322c', GO);
  shipMast(R, 0, 3.0, 2.6, 12.2, 0.18, '#3b322c', GO);
  square(-1.6, 3.7, 9.0, 3.2, 2.9, 6, 6, 1.3, true);
  square(-1.6, 9.4, 13.4, 2.7, 1.9, 4, 6, 0.95);
  square(3.0, 5.0, 10.8, 2.3, 1.7, 5, 4, 0.9);
  // two headsails down to the bowsprit
  shipSail(SL, [0, 12.6, -1.9], [0, 12.6, -1.95], [0.25, 4.3, -3.4], [0, 4.45, -9.2], 6, 3, [0.7, 0, 0], (i, j) => (j === 0 || i === 5 ? S2 : S1));
  // shrouds, well behind the square sails: ladders of rope
  for (const [mz, top, u0] of [[-1.6, 9.2, 0.47], [3.0, 8.4, 0.8]])
    for (const sd of [-1, 1]) {
      const feet = [0, 0.05, 0.1].map(q => H.P(u0 + q, 1, sd, 0.1));
      feet.forEach(f => R.beam([[f[0], f[1], f[2]], [sd * 0.15, top, mz + 0.1]], 0.026, 4, '#241f1c'));
      for (let i = 1; i < 9; i++) {
        const k = i / 9.5,
          L = f => [f[0] + (sd * 0.15 - f[0]) * k, f[1] + (top - f[1]) * k, f[2] + (mz + 0.1 - f[2]) * k];
        R.beam([L(feet[0]), L(feet[2])], 0.018, 4, '#241f1c');
      }
    }
  // the admiral's pennant
  R.plate([[0, 0.3], [2.6, 0.06], [2.2, 0], [2.6, -0.06], [0, -0.3]], (a, b, t) => [0.012 * t, 15.0 + b, -1.45 + a], '#c8432f');
  if (bakedGeo('flag rig')) rig.add(bakedMesh('flag rig'), new THREE.Mesh(bakedGeo('flag sails'), BLIGHT.mat(true)));
  else rig.add(R.mesh(BLIGHT.mat()), SL.mesh(BLIGHT.mat(true)));
  g.add(rig);
  g.rotation.order = 'YXZ';
  g.userData.rig = rig;
  // what the spiral leaves of her
  g.userData.wreck = () => {
    if (g.userData.broken) return;
    rig.visible = false;
    const W = facetKit(56),
      T = facetKit(57),
      splinter = (x, y, z, r) => {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          W.beam([[x + Math.sin(a) * r * 0.6, y - 0.1, z + Math.cos(a) * r * 0.6], [x + Math.sin(a) * r * 0.9, y + 0.3 + 0.6 * W.rnd(), z + Math.cos(a) * r * 0.9]], v => 0.07 * (1 - v) + 0.006, 4, '#8a6a4a');
        }
      };
    W.beam([[0, 1.4, -1.6], [0.1, 5.2, -1.5]], 0.23, 8, '#3b322c');
    splinter(0.1, 5.2, -1.5, 0.24);
    W.beam([[0, 2.6, 3.0], [0, 5.2, 3.05]], 0.17, 8, '#3b322c');
    splinter(0, 5.2, 3.05, 0.18);
    // the main mast lies over the side, a yard still on it
    W.beam([[0.5, 5.0, -1.8], [3.2, 2.7, -2.6], [7.2, -0.4, -3.8]], v => 0.22 - 0.1 * v, 8, '#3b322c');
    W.beam([[1.9, 4.6, -4.4], [3.4, 2.7, -2.6], [4.8, 0.8, -0.6]], 0.08, 6, '#4a3a30');
    const rag = (a, b, c, d, n, m, by, s) => shipSail(T, a, b, c, d, n, m, by, (i, j) => ((i * 7 + j * 5 + s) % 7 < 2 || (i === n - 1 && (j + s) % 2) ? null : (i + j) % 2 ? S1 : S2));
    rag([1.9, 4.5, -4.4], [4.8, 0.7, -0.6], [3.6, 0.2, -0.2], [0.6, 2.4, -3.8], 5, 6, [0.2, -0.3, 0.3], 1);
    rag([0.05, 5.0, -1.4], [0.4, 4.9, -0.6], [0.9, 2.3, 0.6], [0.2, 2.2, -0.6], 5, 3, [0.4, 0, 0.3], 3);
    rag([0.05, 5.0, 3.2], [0.5, 4.8, 3.8], [0.7, 3.2, 4.4], [0.1, 3.1, 3.6], 4, 3, [0.3, 0, 0.2], 2);
    const b = new THREE.Group();
    b.add(W.mesh(BLIGHT.mat()), T.mesh(BLIGHT.mat(true)));
    g.add(b);
    g.userData.broken = b;
  };
  return g;
}

// =================== Vane's race boat ===================
function cutterShip() {
  const K = facetKit(61),
    m = new THREE.Group(),
    NV = '#2f4a6e',
    GO = '#e0b04a',
    st = u => ({
      b: 1.12 * (u <= 0.52 ? Math.pow(Math.sin((Math.PI * u) / 1.04), 0.8) : 1 - 0.3 * Math.pow((u - 0.52) / 0.48, 2)),
      s: 1.12 + 0.42 * Math.pow(1 - u, 2.2) + 0.12 * u * u,
      d: 1.45 * (1 - 0.74 * Math.pow(1 - u, 3)) * (1 - 0.24 * smooth(0.7, 1, u)),
      z: -3.7 + 7.4 * u
    }),
    H = shipHull(K, {
      st,
      M: 6,
      NS: 13,
      cols: [NV, NV, '#efeae0', '#f6f2ea', '#efeae0', NV],
      rail: '#6a4630',
      railTop: '#9a6a44',
      wood: '#c08a55',
      woodL: '#d39d66',
      inner: '#a8794c',
      stern: ['#efeae0', '#efeae0'],
      wales: [[0.81, 0.03, GO]],
      railW: 0.08,
      decks: [[0.12, 0.4, 0.98, 7], [0.4, 1, 0.75, 8]]
    });
  {
    const S = st(0.4),
      w = H.half(0.4, 0.95);
    K.quad([-w, 0.98, S.z], [w, 0.98, S.z], [w, 0.75, S.z], [-w, 0.75, S.z], '#a8794c');
    // a low cabin roof with round windows
    K.block(1.1, 0.34, 1.5, 0, 1.12, -1.55, '#f6f2ea', 0, 0.06);
    K.block(1.2, 0.08, 1.62, 0, 1.31, -1.55, '#c08a55', 0, 0.025);
    for (const sd of [-1, 1]) for (const z of [-1.95, -1.55, -1.15]) K.block(0.05, 0.15, 0.15, sd * 0.56, 1.14, z, GO, 0, 0.03);
    for (const sd of [-1, 1]) K.block(0.3, 0.12, 2.0, sd * 0.72, 0.86, 1.5, '#d39d66', 0, 0.025);
    // a crown on each bow
    for (const sd of [-1, 1]) shipPaint(K, H, st, 0.2, 0.66, sd, 0.07)([[-0.24, -0.12], [0.24, -0.12], [0.3, 0.16], [0.14, 0.02], [0, 0.22], [-0.14, 0.02], [-0.3, 0.16]], GO, 0.014);
    const E = st(1),
      z = E.z + 0.13,
      yb = H.P(1, 0, 1, 0)[1];
    K.block(0.9, 0.2, 0.05, 0, E.s - 0.16, z, NV, 0, 0.02);
    for (let i = -2; i <= 2; i++) K.block(0.07, 0.07, 0.04, i * 0.17, E.s - 0.16, z + 0.03, GO, 0, 0.02);
    K.plate([[0, E.s], [0.16, E.s - 0.04], [0.22, E.s - 0.5], [0.42, yb], [0.38, yb - 0.45], [0, yb - 0.45]], (a, b, t) => [0.045 * t, b, z + 0.04 + a], '#9a6a44', '#6a4630');
    K.beam([[0, E.s + 0.05, z + 0.02], [0.12, E.s + 0.16, 2.6]], 0.036, 6, '#6a4630');
    K.beam([[0, 1.42, -3.0], [0, 1.72, -5.2]], v => 0.085 - 0.035 * v, 7, '#9a6a44');
    shipMast(K, 0, -0.7, 0.7, 9.2, 0.13, '#9a6a44', GO);
  }
  m.add(K.mesh(BLIGHT.mat()));
  // the main sail turns about the mast; the front sail is thrown from side to side
  const col = (n, nv) => (i, j) => (i < 2 ? GO : j === nv - 1 || i === n - 1 ? '#2b5075' : '#3a6a98'),
    sail = new THREE.Group(),
    A = facetKit(62),
    A2 = facetKit(63);
  shipSail(A, [0, 8.7, 0.12], [0, 8.75, 0.3], [0, 2.55, 3.3], [0, 2.5, 0.16], 8, 5, [0.55, 0, 0], col(8, 5));
  A2.beam([[0, 2.42, 0.05], [0, 2.42, 3.4]], 0.06, 7, '#9a6a44');
  A2.beam([[0, 2.42, 3.38], [0, 2.42, 3.46]], 0.075, 7, GO);
  sail.add(A.mesh(BLIGHT.mat(true)), A2.mesh(BLIGHT.mat()));
  sail.position.z = -0.7;
  m.add(sail);
  const J = facetKit(64),
    jib = new THREE.Group();
  shipSail(J, [0, 7.2, -0.95], [0, 7.2, -0.9], [0.55, 1.95, -1.1], [0, 1.85, -5.0], 7, 4, [0.4, 0, 0], (i, j) => (j === 0 || i === 6 ? '#dcd5c5' : '#f3eee2'));
  jib.add(J.mesh(BLIGHT.mat(true)));
  m.add(jib);
  const Q = facetKit(65);
  Q.plate([[0, 0.24], [1.5, 0.04], [1.5, -0.04], [0, -0.24]], (a, b, t) => [0.01 * t, b, a], GO);
  const pen = Q.mesh(BLIGHT.mat());
  pen.position.set(0, 9.0, -0.6);
  m.add(pen);
  m.rotation.order = 'YXZ';
  return { m, sail, pen, jib };
}

// =================== the Black Galleon ===================
// burnt, drowned and still sailing: charred planks with holes in them, ribs bare, sails in ribbons, weed on everything.
// Two gun ports high on the bow burn red. Under the soot on her stern: WREN.
function galleonShip() {
  if (bakedGeo('galleon hull')) {
    const g = new THREE.Group(),
      em = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    em.userData.noPoly = true;
    g.add(bakedMesh('galleon hull'), bakedMesh('galleon rig'), new THREE.Mesh(bakedGeo('galleon sails'), BLIGHT.mat(true)), new THREE.Mesh(bakedGeo('galleon glow'), em));
    g.userData.eyes = [[-1.55, 3.63, -7.86], [1.55, 3.63, -7.86]]; // (tools/blender/models/ships.py: galleonglow says where)
    g.userData.lit = [[-0.42, 4.9, 9.3], [-1.26, 3.55, 9.3], [0.42, 3.55, 9.3], [1.26, 2.25, 9.3]];
    return g;
  }
  const K = facetKit(71),
    g = new THREE.Group(),
    B0 = '#1c1918',
    B1 = '#262120',
    B2 = '#312a27',
    AS = '#45403c',
    WD = '#3d4a3a',
    castle = u => 1.7 * smooth(0.62, 0.66, u) + 1.5 * smooth(0.83, 0.87, u) + 1.1 * smooth(0.2, 0.14, u),
    st = u => ({
      b: 2.75 * (u <= 0.42 ? Math.pow(Math.sin((Math.PI * u) / 0.84), 0.55) : 1 - 0.34 * Math.pow((u - 0.42) / 0.58, 1.6)),
      s: 2.7 + castle(u) + 0.7 * Math.pow(1 - u, 3),
      d: (3.6 + castle(u)) * (1 - 0.6 * Math.pow(1 - u, 3)),
      z: -9 + 18 * u
    }),
    H = shipHull(K, {
      st,
      M: 8,
      NS: 20,
      lap: 0.09,
      thick: 0.16,
      railW: 0.15,
      keel: 0.2,
      rake: 2,
      sternUp: 0.5,
      cols: ['#12100f', '#141211', B0, B1, B0, B2, B1, AS],
      rail: '#161413',
      railTop: '#3a3532',
      wood: '#3a332d',
      woodL: '#484038',
      inner: '#201c1a',
      stern: [B2, B0],
      wales: [[0.46, 0.08, '#120f0e'], [0.66, 0.07, '#120f0e']],
      decks: [[0.16, 0.64, 1.9, 9], [0.65, 0.85, 3.6, 8], [0.86, 1, 5.0, 7]]
    });
  const rnd = K.rnd;
  // bulkheads under the castles, black doorways in them
  for (const [u, y0, y1] of [[0.645, 1.9, 3.6], [0.855, 3.6, 5.0]]) {
    const z = st(u).z,
      w = H.half(u, y1 - 0.05);
    K.quad([-w, y1, z], [w, y1, z], [w, y0, z], [-w, y0, z], '#241f1d');
    K.beam([[-w, y1 + 0.04, z], [w, y1 + 0.04, z]], [0.1, 0.08], 4, '#120f0e');
    K.block(0.8, (y1 - y0) * 0.75, 0.06, 0, y0 + (y1 - y0) * 0.38, z - 0.04, '#050404', 0, 0.02);
  }
  // wounds: holes burnt through her sides, ribs bare behind them, and planks sprung loose round them
  for (const [u, t, sd, w, h] of [[0.36, 0.6, 1, 1.5, 0.8], [0.55, 0.52, -1, 1.8, 0.9], [0.76, 0.6, 1, 1.2, 1.1], [0.26, 0.66, -1, 1.0, 0.7], [0.9, 0.7, -1, 1.1, 1.2]]) {
    const put = shipPaint(K, H, st, u, t, sd, 0.12),
      e = [...Array(11)].map((_, i) => {
        const a = (i / 11) * TAU,
          r = 0.72 + 0.4 * rnd();
        return [Math.cos(a) * w * 0.5 * r, Math.sin(a) * h * 0.5 * r];
      });
    put(e, '#050404', 0.01);
    for (let i = -2; i <= 2; i++) put([[i * w * 0.2 - 0.05, -h * 0.44], [i * w * 0.2 + 0.05, -h * 0.44], [i * w * 0.2 + 0.07, h * 0.44], [i * w * 0.2 - 0.03, h * 0.44]], '#4a403a', 0.05);
    for (let i = 0; i < 5; i++) {
      const a = rnd() * TAU,
        x = Math.cos(a) * w * 0.5,
        y = Math.sin(a) * h * 0.5,
        l = 0.3 + 0.5 * rnd();
      put([[x, y - 0.05], [x + l * Math.cos(a), y + 0.1 + l * 0.3 * Math.sin(a)], [x + l * Math.cos(a) * 0.96, y + 0.2 + l * 0.3 * Math.sin(a)], [x, y + 0.07]], AS, 0.12 + 0.2 * rnd());
    }
  }
  // gun ports, most of them empty, some with a gun still in it
  for (const sd of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const u = 0.24 + i * 0.075;
      shipPaint(K, H, st, u, 0.56, sd, 0.1)([[-0.24, -0.2], [0.24, -0.2], [0.24, 0.2], [-0.24, 0.2]], '#050404', 0.012);
      if ((i * 5 + (sd > 0 ? 1 : 0)) % 3) {
        const p = H.P(u, 0.56, sd, 0),
          q = H.P(u, 0.56, sd, 0.75);
        K.beam([[p[0], p[1], p[2]], [q[0], p[1] - 0.05, q[2] + 0.06]], v => 0.12 - 0.03 * v, 7, '#3b3a3d');
      }
    }
  // the bow: a drowned woman reaching out, arms and hair of weed and rib; the beak under the bowsprit
  {
    K.beam([[0, 2.2, -8.6], [0, 3.1, -9.9], [0, 4.0, -10.6]], v => 0.34 - 0.18 * v, 7, '#4a443f');
    K.turned([[-0.16, 0.09], [0, 0.2], [0.16, 0.17], [0.26, 0.05]], 7, 0, 4.2, -10.75, '#6a645c');
    for (const x of [-0.07, 0.07]) K.block(0.06, 0.07, 0.06, x, 4.24, -10.93, '#050404', 0, 0.01);
    for (const sd of [-1, 1]) {
      K.beam([[sd * 0.2, 3.6, -10.4], [sd * 0.55, 3.5, -11.1], [sd * 0.32, 3.75, -11.9]], v => 0.1 - 0.05 * v, 5, '#5a544d');
      for (let i = -1; i <= 1; i++) K.beam([[sd * 0.32, 3.75, -11.9], [sd * (0.32 + i * 0.09), 3.7 + 0.05 * i, -12.25]], v => 0.03 * (1 - v) + 0.005, 4, '#5a544d');
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.6;
      K.beam([[Math.sin(a) * 0.15, 4.35, -10.65], [Math.sin(a) * 0.45, 4.0, -10.0], [Math.sin(a) * 0.6, 3.0 - rnd(), -9.6]], v => 0.07 * (1 - v) + 0.01, 4, i % 2 ? WD : '#2c352b');
    }
    K.beam([[0, 4.6, -7.8], [0.1, 6.4, -12.4]], v => 0.24 - 0.12 * v, 8, '#241f1c');
  }
  // the stern: a gallery of black windows, a few of them lit a sick green; three lanterns, one still burning
  const lit = [];
  {
    const S = st(1),
      z = S.z + 0.12;
    for (const [y, n] of [[S.s - 1.0, 5], [S.s - 2.3, 5], [S.s - 3.5, 4]])
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 0.66;
        K.block(0.5, 0.72, 0.07, x, y, z, '#3a322d', 0, 0.02);
        const on = (i * 3 + Math.round(y)) % 4 === 1;
        if (on) lit.push([x, y, z + 0.06]);
        else K.block(0.38, 0.58, 0.06, x, y, z + 0.04, '#070606', 0, 0.01);
        K.beam([[x - 0.18, y - 0.2 + 0.3 * rnd(), z + 0.09], [x + 0.18, y + 0.2 * rnd(), z + 0.09]], 0.022, 4, '#3a322d');
      }
    for (const y of [S.s - 0.45, S.s - 1.65, S.s - 2.95]) K.beam([[-S.b * 0.92, y, z + 0.03], [S.b * 0.92, y - 0.06, z + 0.03]], [0.07, 0.06], 4, '#4a3f2c');
    for (const x of [-1.2, 0, 1.2]) {
      const y = S.s + (x ? 0.9 : 1.35);
      K.beam([[x, S.s + 0.1, z], [x * 1.05, y - 0.25, z + 0.15]], 0.055, 5, '#1a1817');
      K.turned([[-0.25, 0.1], [-0.2, 0.18], [0.18, 0.18], [0.26, 0.08], [0.36, 0.01]], 6, x * 1.05, y, z + 0.15, '#2a2624');
      if (!x) lit.push([0, y, z + 0.34]);
    }
    const yb = H.P(1, 0, 1, 0)[1];
    K.plate([[0, S.s - 4.2], [0.4, S.s - 4.3], [0.9, yb], [0.75, yb - 0.7], [0, yb - 0.7]], (a, b, t) => [0.1 * t, b, z + 0.05 + a], '#201c1a', '#120f0e');
  }
  // weed and barnacles at the waterline, chains, ropes hanging in the water
  for (let i = 0; i < 46; i++) {
    const u = 0.06 + 0.9 * rnd(),
      sd = i % 2 ? 1 : -1,
      t = i < 26 ? 1 : 0.5,
      p = H.P(u, t, sd, 0.2),
      l = 0.5 + 1.4 * rnd();
    K.beam([[p[0], p[1], p[2]], [p[0] + sd * 0.12, p[1] - l * 0.6, p[2] + 0.1], [p[0] + sd * 0.05, p[1] - l, p[2] + 0.2 * rnd()]], v => 0.05 * (1 - v) + 0.012, 4, i % 3 ? WD : '#252c24');
  }
  for (let i = 0; i < 40; i++) {
    const p = H.P(0.05 + 0.92 * rnd(), 0.24 + 0.12 * rnd(), i % 2 ? 1 : -1, 0.1);
    K.turned([[-0.05, 0.1 + 0.08 * rnd()], [0.06, 0.05]], 5, p[0], p[1], p[2], i % 3 ? '#5d5f55' : '#727263');
  }
  g.add(K.mesh(BLIGHT.mat()));
  // ---------- masts broken and leaning, yards askew, sails in ribbons ----------
  const R = facetKit(72),
    T = facetKit(73),
    MC2 = '#1f1b19',
    mast = (z, y0, y1, r, lx, lz) => {
      R.beam([[0, y0, z], [lx * 0.5, (y0 + y1) / 2, z + lz * 0.4], [lx, y1, z + lz]], v => r * (1 - 0.5 * v), 8, MC2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        R.beam([[lx + Math.sin(a) * r * 0.4, y1 - 0.1, z + lz + Math.cos(a) * r * 0.4], [lx + Math.sin(a) * r * 0.6, y1 + 0.3 + 0.7 * rnd(), z + lz + Math.cos(a) * r * 0.6]], v => 0.07 * (1 - v) + 0.006, 4, '#5a4a3c');
      }
    },
    rag = (z, y0, y1, w0, w1, tl, nu, nv, by, k0) => {
      R.beam([[-w1 - 0.4, y1 - tl, z - 0.3], [0, y1 + 0.05, z - 0.32], [w1 + 0.4, y1 + tl, z - 0.3]], v => 0.06 + 0.06 * Math.sin(v * Math.PI), 6, MC2);
      shipSail(T, [-w1, y1 - tl - 0.08, z - 0.36], [w1, y1 + tl - 0.08, z - 0.36], [w0, y0 + tl, z - 0.4], [-w0, y0 - tl, z - 0.4], nu, nv, [0, 0, -by], (i, j) => {
        const h = Math.abs(Math.sin(i * 12.9898 + j * 78.233 + k0) * 43758.5453) % 1,
          strip = Math.abs(Math.sin(j * 3.7 + k0) * 91.7) % 1; // (each strip is torn off at its own height)
        if ((h < 0.09 && i % 2) || i > nu * (0.62 + 0.42 * strip)) return null;
        return ['#393533', '#33302e', '#3f3a37'][j % 3]; // (long strips of cloth)
      });
      // threads that hang from the torn edge
      for (let j = 0; j < 7; j++) {
        const x = -w0 + (2 * w0 * j) / 6,
          y = y0 + 1.2 * rnd();
        T.beam([[x, y + 1.0, z - 0.4 - by * 0.6], [x + 0.1, y, z - 0.2], [x - 0.05, y - 0.9 * rnd(), z + 0.1]], v => 0.05 * (1 - v) + 0.008, 3, '#2b2827');
      }
    };
  mast(-3.9, 1.7, 17.5, 0.34, 0.5, 0.5);
  mast(1.8, 1.7, 19.5, 0.38, -0.7, 0.9);
  mast(6.2, 4.6, 13.5, 0.26, 0.6, 1.2);
  rag(-3.6, 4.6, 10.6, 4.2, 3.6, 0.25, 9, 9, 1.5, 1);
  rag(-3.4, 11.2, 15.6, 3.2, 2.2, -0.3, 7, 8, 1.0, 4);
  rag(2.1, 5.2, 11.8, 4.5, 3.9, -0.35, 9, 9, 1.7, 7);
  rag(2.5, 12.4, 17.6, 3.5, 2.3, 0.4, 7, 8, 1.1, 2);
  rag(6.8, 7.4, 12.2, 2.4, 1.8, 0.3, 6, 6, 0.8, 9);
  // slack rigging
  for (const [a, b, sg] of [[[0.5, 17, -3.4], [0.1, 6.2, -12], 1.5], [[-0.7, 19, 2.7], [0.5, 16.8, -3.4], 1.2], [[0.5, 13, 7.3], [-0.7, 18, 2.7], 1.4]]) R.beam([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sg, (a[2] + b[2]) / 2], b], 0.035, 4, '#141211');
  for (const [mz, tp, u0] of [[-3.7, 10, 0.28], [2.0, 11, 0.6]])
    for (const sd of [-1, 1])
      for (let i = 0; i < 4; i++) {
        if ((i + (sd > 0 ? 1 : 0)) % 4 === 3) continue;
        const f = H.P(u0 + i * 0.03, 1, sd, 0.1);
        R.beam([f, [sd * 0.2, tp, mz + 0.2]], 0.032, 4, '#141211');
      }
  // cages swing from the lower yard
  for (const x of [-3.2, 3.3]) {
    R.beam([[x, 10.5, -3.95], [x, 9.4, -3.95]], 0.03, 4, '#141211');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      R.beam([[x, 9.4, -3.95], [x + Math.sin(a) * 0.32, 9.0, -3.95 + Math.cos(a) * 0.32], [x + Math.sin(a) * 0.3, 8.2, -3.95 + Math.cos(a) * 0.3]], 0.03, 4, '#2a2624');
    }
  }
  g.add(R.mesh(BLIGHT.mat()), T.mesh(BLIGHT.mat(true)));
  // what glows: the two red eyes in her bow, the windows, the lamp
  const E = facetKit(74),
    eyes = [];
  for (const sd of [-1, 1]) {
    const p = H.P(0.085, 0.72, sd, 0.12);
    E.block(0.5, 0.26, 0.12, p[0], p[1], p[2] - 0.05, '#ff5a2e', sd * 0.6, 0.05);
    eyes.push([p[0] + sd * 0.1, p[1], p[2] - 0.25]);
  }
  for (const p of lit) E.block(p[0] || p[1] < 7 ? 0.36 : 0.2, p[0] || p[1] < 7 ? 0.56 : 0.24, 0.06, p[0], p[1], p[2], '#9fe0a0', 0, 0.02);
  const em = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  em.userData.noPoly = true;
  g.add(E.mesh(em));
  g.userData.eyes = eyes;
  g.userData.lit = lit;
  return g;
}
