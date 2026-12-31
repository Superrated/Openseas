// =====================================================================
//  HIS BOAT: the body, in the captain's style. Big facets, thick timber, everything a little too chunky.
//  Overlapping planks, a fat rail, ribs, a planked deck above the waterline, a barrel, a crate,
//  fenders, a brass anchor on the stern. All of it is ONE mesh with its colours in it (B.paint repaints the painted planks).
//  boatBuild(station) returns { body, mast, boom, till, oars, row, bow, lamp, till0 }.
//  Below it: BLIGHT, the same live light as the captain's, with real shadows: sail on deck, sail on him, all of her on the sea.
// =====================================================================
function facetKit(seed0) {
  let seed = seed0 || 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    D = { p: [], c: [], tag: [], j: [], soft: [] }, // (soft: [corner, nx, ny, nz], the faces without facets: baked.js)
    CC = new Map(),
    cl = h => CC.get(h) || (CC.set(h, new THREE.Color(h)), CC.get(h)),
    nrm = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // (the shader works out each facet's normal itself and turns it to the eye, so it does not matter which way round a triangle goes)
  // col '#hex', or 'hull' / 'stripe' / 'bottom' / 'accent': a painted part that follows the boat's colours
  const tri = (a, b, c, col, j) => {
    const paint = col[0] !== '#',
      k = j === undefined ? 0.95 + 0.1 * rnd() : j,
      q = paint ? null : cl(col);
    for (const v of [a, b, c]) {
      D.p.push(v[0], v[1], v[2]);
      D.tag.push(paint ? col : '');
      D.j.push(k);
      if (paint) D.c.push(1, 1, 1);
      else D.c.push(q.r * k, q.g * k, q.b * k);
    }
  };
  const quad = (a, b, c, d, col, j) => {
    const k = j === undefined ? 0.95 + 0.1 * rnd() : j;
    tri(a, b, c, col, k);
    tri(a, c, d, col, k * (0.985 + 0.03 * rnd()));
  };
  const skin = (R, col, open) => {
    // rings of points, all of one length; closed at the ends unless open
    const n = R[0].length;
    for (let i = 0; i < R.length - 1; i++)
      for (let k = 0; k < n; k++) quad(R[i][k], R[i][(k + 1) % n], R[i + 1][(k + 1) % n], R[i + 1][k], typeof col === 'function' ? col(i, k) : col);
    if (!open)
      for (const i of [0, R.length - 1]) {
        const c = [0, 1, 2].map(q => R[i].reduce((a, p) => a + p[q], 0) / n);
        for (let k = 0; k < n; k++) tri(R[i][k], R[i][(k + 1) % n], c, typeof col === 'function' ? col(Math.min(i, R.length - 2), k) : col);
      }
  };
  // a beam of n sides along points; r: number, [w, h], or a function of 0..1
  const beam = (P, r, n, col, up, turn) => {
    const R = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(P.length - 1, i + 1)],
        d = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
        s = nrm(cr(d, up || (Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]))),
        u = cr(s, d);
      let w = typeof r === 'function' ? r(i / (P.length - 1)) : r;
      if (!Array.isArray(w)) w = [w, w];
      return [...Array(n)].map((_, k) => {
        const an = ((k + (turn === undefined ? 0.5 : turn)) / n) * TAU,
          e = n === 4 ? Math.SQRT2 : 1,
          x = Math.cos(an) * w[0] * e,
          y = Math.sin(an) * w[1] * e;
        return [p[0] + s[0] * x + u[0] * y, p[1] + s[1] * x + u[1] * y, p[2] + s[2] * x + u[2] * y];
      });
    });
    skin(R, col);
  };
  // a block with its edges planed off
  const block = (w, h, d, x, y, z, col, ry, ch) => {
    // (thin edges: the light finds them, they are not drawn. The rule for every asset: docs/DESIGN-STYLE.md, part 2)
    const c = (ch === undefined ? Math.min(w, h, d) * 0.22 : ch) * 0.42,
      s = Math.sin(ry || 0),
      o = Math.cos(ry || 0),
      ring = (yy, i) =>
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
          const X = a * (w / 2 - i),
            Z = b * (d / 2 - i);
          return [x + X * o + Z * s, y + yy, z - X * s + Z * o];
        });
    skin([ring(-h / 2, c), ring(-h / 2 + c, 0), ring(h / 2 - c, 0), ring(h / 2, c)], col);
  };
  // something turned on a lathe: [y, radius]
  const turned = (P, n, x, y, z, col, sq) =>
    skin(P.map(q => [...Array(n)].map((_, k) => [x + Math.sin((k / n) * TAU) * q[1], y + q[0], z + Math.cos((k / n) * TAU) * q[1] * (sq || 1)])), col);
  // a flat shape with thickness. P: outline [a, b]; to3(a, b, t) places it, t = -1 or 1 for the two faces
  const plate = (P, to3, col, edge) => {
    const A = P.map(p => to3(p[0], p[1], -1)),
      B2 = P.map(p => to3(p[0], p[1], 1)),
      m = [0, 1].map(q => P.reduce((a, p) => a + p[q], 0) / P.length),
      ca = to3(m[0], m[1], -1),
      cb = to3(m[0], m[1], 1);
    for (let i = 0; i < P.length; i++) {
      const k = (i + 1) % P.length;
      tri(A[i], A[k], ca, col);
      tri(B2[i], B2[k], cb, col);
      quad(A[i], A[k], B2[k], B2[i], edge || col);
    }
  };
  const mesh = mat => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3));
    g.computeVertexNormals();
    for (const q of D.soft) g.attributes.normal.setXYZ(...q);
    const m = new THREE.Mesh(g, mat);
    m.userData.noPoly = true;
    m.userData.D = D;
    return m;
  };
  return { D, rnd, tri, quad, skin, beam, block, turned, plate, mesh, nrm };
}
const BOAT_C = {
  wood: '#b27a45',
  woodL: '#d09c61',
  woodM: '#99663b',
  dark: '#6b4830',
  darkL: '#835a3d',
  rope: '#d9c08c',
  ropeD: '#4a3a2c',
  iron: '#3a3d45',
  gold: '#f0bd45',
  cream: '#efe7da',
  navy: '#33456b',
  ink: '#2b2624'
};
// her as she is since v2.269: from Blender (tools/blender/models/wren.py), part for part in the places of the old ones, or null
function boatBaked(station) {
  const m = n => bakedMesh('wren ' + n),
    body = m('hull');
  if (!body) return null;
  const top = station(1).s,
    z = station(1).z;
  body.userData.low = true; // (a hull, however high her stem stands: core/meshy.js)
  body.userData.paint = cols => (body.geometry = bakedDye('wren hull', cols));
  return { body, mast: m('mast'), boom: m('boom'), till: m('tiller'), oars: m('oars'), row: [m('oar0'), m('oar1')], bow: { y: station(0).s, z: station(0).z }, lamp: [0.6, top + 0.5, z + 0.27], till0: [0, top + 0.12, z + 0.12] };
}
function boatBuild(station) {
  const baked = typeof bakedMesh === 'function' && boatBaked(station);
  if (baked) return baked;
  const K = facetKit(23),
    { beam, block, turned, plate, quad, tri, rnd } = K,
    C = BOAT_C,
    NS = 11,
    M = 5,
    lerp = (a, b, t) => a + (b - a) * t,
    // a point on the outside of the hull: u along (0 bow, 1 stern), t round (0 keel, 1 rail), out = how far off
    P = (u, t, sd, out) => {
      const S = station(u),
        th = (t * Math.PI) / 2,
        x = S.b * Math.pow(Math.sin(th), 0.85),
        y = S.s - S.d * Math.pow(Math.cos(th), 1.25),
        e = 0.02,
        t2 = Math.min(1, t + e),
        t1 = Math.max(0, t - e),
        dx = S.b * (Math.pow(Math.sin((t2 * Math.PI) / 2), 0.85) - Math.pow(Math.sin((t1 * Math.PI) / 2), 0.85)),
        dy = -S.d * (Math.pow(Math.cos((t2 * Math.PI) / 2), 1.25) - Math.pow(Math.cos((t1 * Math.PI) / 2), 1.25)),
        l = Math.hypot(dx, dy) || 1,
        o = out || 0;
      return [sd * Math.max(0, x + (dy / l) * o), y - (dx / l) * o, S.z + 0.6 * Math.pow(1 - u, 4) * (1 - t)];
    },
    U = [...Array(NS + 1)].map((_, i) => i / NS);
  // ---------- the planks: each one laps over the one below ----------
  for (const sd of [-1, 1])
    for (let k = 0; k < M; k++) {
      const col = k === M - 1 ? 'stripe' : k <= 1 ? 'bottom' : 'hull',
        lap = i => (k ? 0.055 * Math.min(1, i * 0.7) : 0);
      for (let i = 0; i < NS; i++) {
        const a = P(U[i], k / M, sd, lap(i)),
          b = P(U[i + 1], k / M, sd, lap(i + 1)),
          c = P(U[i + 1], (k + 1) / M, sd, 0.012),
          d = P(U[i], (k + 1) / M, sd, 0.012);
        quad(a, b, c, d, col);
        if (k) quad(a, b, P(U[i + 1], k / M, sd, 0), P(U[i], k / M, sd, 0), col, 0.8);
        // bare wood inside
        quad(P(U[i], k / M, sd, -0.07), P(U[i + 1], k / M, sd, -0.07), P(U[i + 1], (k + 1) / M, sd, -0.07), P(U[i], (k + 1) / M, sd, -0.07), k % 2 ? C.wood : C.woodM);
      }
    }
  // ribs
  for (const u of [0.36, 0.48, 0.6, 0.72, 0.84, 0.94]) for (const sd of [-1, 1]) beam([0.45, 0.62, 0.8, 0.98].map(t => P(u, t, sd, -0.1)), [0.04, 0.03], 4, C.dark, [0, 0, 1]);
  // the rail: thick, square, proud of the planks, light on top
  for (const sd of [-1, 1]) {
    const R = U.map((u, i) => {
      const p = P(u, 1, sd, 0);
      return [
        [p[0] + sd * 0.085, p[1] - 0.06, p[2]],
        [p[0] + sd * 0.095, p[1] + 0.03, p[2]],
        [p[0] + sd * 0.05, p[1] + 0.075, p[2]],
        [p[0] - sd * 0.06, p[1] + 0.075, p[2]],
        [p[0] - sd * 0.1, p[1] + 0.03, p[2]],
        [p[0] - sd * 0.09, p[1] - 0.06, p[2]]
      ].map(q => (i === 0 ? [q[0] * 0.55 + sd * 0.02, q[1], q[2] + 0.02] : q));
    });
    K.skin(R, (i, k) => (k === 2 || k === 1 ? C.darkL : C.dark));
  }
  // ---------- the stem, the keel, and the wren carved on the stem ----------
  const b0 = P(0, 1, 1, 0),
    bow = { y: b0[1], z: b0[2] };
  {
    const line = [[0, bow.y + 0.06, bow.z - 0.1], [0, bow.y, bow.z - 0.09]];
    for (const t of [0.85, 0.65, 0.45, 0.25, 0]) {
      const p = P(0, t, 1, 0);
      line.push([0, p[1], p[2] - 0.03]);
    }
    for (const u of [0.1, 0.25, 0.45, 0.7, 1]) {
      const p = P(u, 0, 1, 0);
      line.push([0, p[1] - 0.05, p[2]]);
    }
    beam(line, v => [lerp(0.085, 0.06, v), lerp(0.1, 0.07, v)], 4, C.dark, [1, 0, 0]);
    // the stem head: a squared post with a brass cap
    block(0.22, 0.12, 0.2, 0, bow.y - 0.01, bow.z - 0.11, C.darkL, 0, 0.03);
    turned([[0, 0.12], [0.03, 0.135], [0.05, 0.12], [0.07, 0.05]], 4, 0, bow.y + 0.04, bow.z - 0.11, C.gold);
  }
  // ---------- decks and floor: a planked floor well above the water, a foredeck ----------
  const FY = 0.43,
    half = (u, y) => {
      let t = 0.98;
      for (let i = 0; i < 40; i++) {
        const p = P(u, t, 1, -0.07);
        if (p[1] <= y) return p[0];
        t -= 0.024;
      }
      return 0;
    };
  {
    const us = [0.33, 0.37, 0.42, 0.52, 0.64, 0.76, 0.88, 1],
      W = us.map(u => half(u, FY) - 0.02),
      Z = us.map(u => station(u).z),
      nb = 7;
    for (let i = 0; i < us.length - 1; i++) {
      quad([-W[i], FY - 0.03, Z[i]], [W[i], FY - 0.03, Z[i]], [W[i + 1], FY - 0.03, Z[i + 1]], [-W[i + 1], FY - 0.03, Z[i + 1]], C.dark, 0.6);
      for (let b = 0; b < nb; b++) {
        const f = q => -1 + (2 * q) / nb,
          g = 0.018;
        quad([W[i] * f(b) + g, FY, Z[i]], [W[i] * f(b + 1) - g, FY, Z[i]], [W[i + 1] * f(b + 1) - g, FY, Z[i + 1]], [W[i + 1] * f(b) + g, FY, Z[i + 1]], b % 2 ? C.woodL : C.wood, 0.94 + 0.1 * ((b * 5) % 3) / 2);
      }
    }
    const fu = [0.0, 0.07, 0.14, 0.21, 0.28];
    for (let i = 0; i < 4; i++) {
      const A = station(fu[i]),
        B2 = station(fu[i + 1]);
      for (let b = 0; b < 6; b++) {
        const f = q => -1 + q / 3;
        quad([A.b * f(b), A.s - 0.015, A.z], [A.b * f(b + 1), A.s - 0.015, A.z], [B2.b * f(b + 1), B2.s - 0.015, B2.z], [B2.b * f(b), B2.s - 0.015, B2.z], b % 2 ? C.woodL : C.wood, 0.93 + 0.12 * ((b * 7) % 4) / 3);
      }
    }
    const S = station(0.28);
    const E = half(0.33, FY) - 0.16;
    quad([-S.b * 0.96, S.s - 0.02, S.z], [S.b * 0.96, S.s - 0.02, S.z], [E, FY - 0.02, station(0.33).z], [-E, FY - 0.02, station(0.33).z], C.woodM);
    beam([[-S.b * 0.97, S.s + 0.0, S.z], [0, S.s + 0.04, S.z], [S.b * 0.97, S.s + 0.0, S.z]], [0.05, 0.055], 4, C.dark);
  }
  // thwarts, thick, on knees
  for (const u of [0.464, 0.74]) {
    const S = station(u),
      y = S.s - 0.27,
      w = half(u, y);
    block(2 * w + 0.04, 0.1, 0.4, 0, y, S.z, C.woodL, 0, 0.025);
    for (const sd of [-1, 1]) block(0.09, 0.13, 0.26, sd * (w - 0.17), y - 0.1, S.z, C.dark, 0, 0.02);
  }
  // ---------- the stern: a solid board, her name, the rudder ----------
  const st = P(1, 0, 1, 0),
    top = station(1).s;
  {
    const out = [];
    for (let k = 0; k <= 6; k++) out.push(P(1, 1 - k / 6, 1, 0.02));
    for (let k = 1; k <= 6; k++) out.push(P(1, k / 6, -1, 0.02));
    const O = out.map(p => [p[0], p[1]]);
    O.push([-0.42, top + 0.12], [0, top + 0.19], [0.42, top + 0.12]);
    const c = [0, top - 0.3];
    for (let i = 0; i < O.length; i++) {
      const a = O[i],
        b = O[(i + 1) % O.length],
        z0 = st[2] - 0.05,
        z1 = st[2] + 0.07;
      tri([a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1 + 0.02], (a[1] + b[1]) / 2 > top - 0.24 ? C.woodL : C.wood);
      tri([a[0], a[1], z0], [b[0], b[1], z0], [c[0], c[1], z0], C.woodM);
      quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], C.dark);
    }
    // the name board
    const y = top - 0.1,
      z = st[2] + 0.12;
    block(0.92, 0.25, 0.07, 0, y, z, C.navy, 0, 0.02);
    // his anchor, the one from the cap, in brass
    {
      for (const x0 of [-0.28, 0.28]) {
        const pl = P => plate(P, (a, b, t) => [x0 + a, y + b, z + 0.045 + 0.012 * t], C.gold);
        pl([[-0.014, -0.085], [0.014, -0.085], [0.014, 0.06], [-0.014, 0.06]]);
        pl([[-0.05, 0.028], [0.05, 0.028], [0.05, 0.052], [-0.05, 0.052]]);
        pl([[-0.025, 0.08], [0, 0.055], [0.025, 0.08], [0, 0.105]]);
        for (const q of [-1, 1]) {
          pl([[0, -0.1], [q * 0.06, -0.075], [q * 0.085, -0.03], [q * 0.062, -0.035], [q * 0.045, -0.06], [0, -0.075]]);
          pl([[q * 0.1, -0.035], [q * 0.05, -0.03], [q * 0.09, 0.012]]);
        }
      }
    }
    const zr = st[2] + 0.1;
    plate([[0, top + 0.06], [0.16, top + 0.02], [0.2, top - 0.3], [0.44, st[1] - 0.25], [0.4, st[1] - 0.62], [0, st[1] - 0.62]], (a, b, t) => [0.05 * t, b, zr + 0.06 + a], C.woodM, C.dark);
    for (const yy of [top - 0.36, st[1] - 0.1]) block(0.15, 0.06, 0.2, 0, yy, zr + 0.1, C.iron, 0, 0.012);
  }
  // ---------- what lies in her ----------
  turned([[0, 0.14], [0.1, 0.185], [0.21, 0.2], [0.32, 0.185], [0.42, 0.14]], 9, -0.25, FY, -1.0, C.wood);
  for (const y of [0.075, 0.31]) turned([[y, 0.186], [y + 0.045, 0.197]], 9, -0.25, FY, -1.0, C.iron);
  turned([[0.4, 0.125], [0.415, 0.12]], 9, -0.25, FY, -1.0, C.woodL);
  {
    const x = 0.2,
      z = -1.0,
      s = 0.32;
    block(s, s * 0.86, s, x, FY + s * 0.43, z, C.woodL, 0.18, 0.012);
    for (const y of [0.05, 0.245]) block(s + 0.035, 0.055, s + 0.035, x, FY + y, z, C.woodM, 0.18, 0.01);
  }
  const coil = (x, y, z, r, n) => {
    for (let q = 0; q < n; q++) {
      const R = r * (1 - 0.1 * q),
        L = [...Array(10)].map((_, i) => [x + Math.sin((i / 9) * TAU) * R, y + 0.035 + q * 0.06, z + Math.cos((i / 9) * TAU) * R]);
      beam(L, 0.038, 5, C.rope);
    }
  };
  coil(0.02, station(0.17).s - 0.02, station(0.17).z, 0.19, 2);
  coil(-0.3, FY, 1.55, 0.16, 3);
  // fenders on ropes, both sides
  for (const sd of [-1, 1])
    for (const u of [0.42, 0.82]) {
      const S = station(u),
        x = sd * (S.b + 0.17),
        y = S.s - 0.36;
      turned([[-0.2, 0.045], [-0.15, 0.092], [0.12, 0.092], [0.17, 0.045]], 8, x, y, S.z, C.cream);
      turned([[-0.045, 0.096], [0.02, 0.096]], 8, x, y, S.z, C.navy);
      beam([[x, y + 0.15, S.z], [sd * (S.b + 0.08), S.s + 0.05, S.z]], 0.014, 4, C.ropeD);
    }
  // ---------- mast and bowsprit ----------
  // (a mesh of its own: the ship at the end of the story keeps this rig and loses the hull)
  const Km = facetKit(17);
  const mz = -0.5;
  Km.beam([[0, 0.3, mz], [0, 2.4, mz], [0, 4.6, mz], [0, 6.86, mz]], v => lerp(0.135, 0.06, v), 8, C.dark, [0, 0, 1]);
  for (const [y, r] of [[0.86, 0.15], [1.16, 0.135], [6.5, 0.085]]) Km.turned([[0, r * 0.95], [0.02, r], [0.07, r], [0.09, r * 0.95]], 8, 0, y, mz, y < 1 ? C.darkL : C.iron);
  Km.turned([[0, 0.05], [0.03, 0.11], [0.1, 0.125], [0.17, 0.09], [0.21, 0.02]], 8, 0, 6.84, mz, C.gold);
  const sy = bow.y + 0.12,
    s0 = [0, sy - 0.02, bow.z + 0.5],
    s1 = [0, sy + 0.24, bow.z - 1.2];
  Km.beam([s0, [0, sy + 0.1, bow.z - 0.35], s1], v => lerp(0.085, 0.05, v), 7, C.dark);
  for (const q of [0.02, 0.1]) Km.turned([[-0.012, 0.13], [0.03, 0.13]], 7, 0, sy + 0.02, bow.z + 0.2 + q, C.rope);
  // (the mast stands by itself: no ropes to the sides or forward, so the sails swing free. The jib flies on its own front edge)
  Km.beam([[0, s1[1] - 0.03, s1[2] + 0.05], [0, P(0, 0.4, 1, 0)[1], P(0, 0.4, 1, 0)[2] - 0.05]], 0.017, 4, C.ropeD); // holds the bowsprit down
  // on the starboard quarter, just behind the stern board: clear of the front sail, and out of reach of the boom
  const lx = 0.6,
    lz = st[2] + 0.27,
    ly = top + 0.5;
  Km.beam([[lx, top - 0.22, st[2] + 0.05], [lx, top - 0.02, lz], [lx, ly - 0.17, lz]], 0.035, 4, C.iron, [1, 0, 0]);
  Km.turned([[-0.19, 0.06], [-0.16, 0.115], [-0.13, 0.115]], 6, lx, ly, lz, C.gold);
  Km.turned([[0.13, 0.13], [0.16, 0.125], [0.23, 0.05], [0.27, 0.035], [0.29, 0.01]], 6, lx, ly, lz, C.gold);
  for (let q = 0; q < 3; q++) {
    const a = ((q + 0.5) / 3) * TAU;
    Km.beam([[lx + Math.sin(a) * 0.105, ly - 0.14, lz + Math.cos(a) * 0.105], [lx + Math.sin(a) * 0.105, ly + 0.14, lz + Math.cos(a) * 0.105]], 0.012, 4, C.iron);
  }
  const body = K.mesh(BLIGHT.mat()),
    mast = Km.mesh(BLIGHT.mat());
  body.userData.low = true; // (a hull, however high her stem stands: core/meshy.js)
  // ---------- parts that move ----------
  const Kb = facetKit(5);
  Kb.beam([[0, 1.0, -0.02], [0, 1.0, 1.3], [0, 1.0, 2.68]], v => 0.06 + 0.02 * Math.sin(v * Math.PI), 7, C.darkL);
  for (const z of [0.16, 2.3, 2.44]) Kb.beam([[0, 1.0, z], [0, 1.0, z + 0.06]], 0.09, 7, z < 1 ? C.iron : C.rope);
  Kb.beam([[0, 1.0, 2.66], [0, 1.0, 2.74]], 0.085, 7, C.gold);
  const boom = Kb.mesh(BLIGHT.mat());
  // the oars: shipped along the sides, or out on their pins when he rows (boat/oars.js)
  const Ko = facetKit(7),
    blade = (kit, to3) => {
      kit.plate([[-0.55, -0.045], [-0.7, -0.09], [-1.12, -0.09], [-1.2, 0], [-1.12, 0.09], [-0.7, 0.09], [-0.55, 0.045]], (a, b, t) => to3(a, b, 0.018 * t), C.woodL);
      kit.plate([[-0.93, -0.094], [-1.12, -0.094], [-1.204, 0], [-1.12, 0.094], [-0.93, 0.094]], (a, b, t) => to3(a, b, 0.021 * t), C.cream);
    };
  for (const sd of [-1, 1]) {
    const y = station(0.464).s - 0.17;
    Ko.beam([[sd * 0.72, y, 1.35], [sd * 0.62, y + 0.01, -0.55]], 0.034, 6, C.woodL);
    blade(Ko, (a, b, t) => [sd * (0.62 + (a + 0.55) * 0.05) + b, y + 0.012 + t, a]);
  }
  const oars = Ko.mesh(BLIGHT.mat());
  const row = [-1, 1].map(s => {
    const k = facetKit(8);
    k.beam([[s * -0.2, 0, 0], [s * 1.75, 0, 0]], 0.04, 6, C.woodL);
    k.beam([[s * -0.06, 0, 0], [s * 0.1, 0, 0]], 0.055, 6, C.ropeD);
    blade(k, (a, b, t) => [s * (1.15 - a), t, b]);
    return k.mesh(BLIGHT.mat());
  });
  const Kt = facetKit(9);
  Kt.beam([[0, 0, 0.12], [0, 0.03, -0.5], [0, 0.0, -1.08]], v => lerp(0.055, 0.036, v), 6, C.darkL);
  Kt.beam([[0, 0.0, -1.06], [0, 0, -1.1], [0, 0, -1.2], [0, 0, -1.24]], v => 0.03 + 0.03 * Math.sin(v * Math.PI), 6, C.gold);
  const till = Kt.mesh(BLIGHT.mat());
  return { body, mast, boom, till, oars, row, bow, lamp: [lx, ly, lz], till0: [0, top + 0.12, st[2] + 0.12] };
}

// =====================================================================
//  HER LIGHT. CAPT (boat/captain.js) holds the shared sun; this adds a second depth picture, seen from the sun, of the
//  whole boat with sail and captain. Her own shader, the captain's and the sea's all look things up in it.
//  On Low quality the picture is not made, and the old soft blob lies on the water instead.
// =====================================================================
const BLIGHT = {
  size: 1024,
  half: 4.9,
  list: [],
  mats: {},
  // sail: cloth, lit through from behind
  // stone: rocks and lighthouses out at sea: the same light, but every facet a shade of its own, the bright end bent so that sunlit stone
  //  does not all run into one cream, and the mark of the tide round the foot (render/lowpoly.js)
  // skin: the same as wood, for what bends on bones (its own material: one that is used both ways is looked up again at every draw)
  // crowd: the same as wood, for what is instanced (its own material for the same reason)
  // beast: the same as wood, for a whale or a dolphin: its own numbers (life/sea-beasts.js) bend the back half along an arc
  mat(sail, stone, skin, crowd, beast) {
    const id = sail ? 'sail' : stone ? 'stone' : skin ? 'skin' : crowd ? 'crowd' : beast ? 'beast' : 'wood';
    if (!sail && !beast && this.mats[id]) return this.mats[id];
    const m = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.userData.noPoly = true;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, CAPT.u, stone ? { uLow: POLYU.uLow, uTi: POLYU.uTi } : null);
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vCapW; varying vec3 vCapR; varying vec3 vCapN;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n  vec4 capP=vec4(transformed,1.0); mat3 capM=mat3(modelMatrix);\n  #ifdef USE_INSTANCING\n  capP=instanceMatrix*capP; capM=capM*mat3(instanceMatrix);\n  #endif\n  vCapW=(modelMatrix*capP).xyz; vCapR=capM*transformed; vCapN=capM*objectNormal; // (vCapR: without the place on the map, so the facets stay clean far from its middle)');
      if (beast) {
        Object.assign(sh.uniforms, beast);
        sh.vertexShader = BEAST_BEND(sh.vertexShader);
      }
      sh.fragmentShader = sh.fragmentShader
        .replace('void main() {', CAPT.head + (stone ? '\nuniform float uLow; uniform vec4 uTi; ' + POLY_TI : '') + '\nvarying vec3 vCapW; varying vec3 vCapR; varying vec3 vCapN;\nvoid main() {')
        .replace(
          '#include <opaque_fragment>',
          `{ vec3 N=normalize(cross(dFdx(vCapR),dFdy(vCapR))); float nn=dot(vCapN,vCapN); if(nn>2.2) N=vCapN/sqrt(nn); vec3 V=normalize(cameraPosition-vCapW); if(nn<2.2&&dot(N,V)<0.0) N=-N;
    ${stone ? `{ vec3 vPolyW=vCapR; float ph=fract(sin(dot(floor(N*5.0+0.5),vec3(12.9898,78.233,37.719)))*43758.5453); diffuseColor.rgb*=0.84+0.24*ph; float vTi=tiAt(vCapW.xz); if(vCapR.y+max(vTi,0.0)<3.4&&N.y<0.93){ float wl=vCapR.y+0.3*(ph-0.5); ${POLY_WET} } }` : ''}
    float nl=dot(N,uSunW), thr=bigShadow(vCapW+N*${sail ? '0.03' : '(0.02+0.05*(1.0-abs(nl)))'}+uSunW*${sail ? '0.09' : '0.045'});
    ${
      sail
        ? // cloth: soft on the sunny side, glowing warm where the sun comes through
          `float thr2=bigShadow(vCapW-N*0.03+uSunW*0.09); float lit=smoothstep(-0.1,0.8,nl)*mix(1.0,thr,0.85), glow=smoothstep(0.0,0.7,-nl)*mix(1.0,thr2,0.85);
    vec3 c=diffuseColor.rgb*(capShade(N)*1.12+vec3(0.86,0.81,0.72)*lit*uSunK+vec3(0.62,0.48,0.27)*glow*uSunK);`
        : `float lit=smoothstep(-0.05,0.72,nl)*(nl>0.0?mix(1.0,thr,0.92):0.0)*uSunK; vec3 c=capTone(diffuseColor.rgb,lit)*(capShade(N)+vec3(1.18,1.04,0.82)*1.08*lit);`
    }
    #if NUM_DIR_LIGHTS > 0
      c*=directionalLights[0].color/2.2;
    #endif
    c=moodOf(c)*uDim; c+=diffuseColor.rgb*capLamp(vCapW,N);
    outgoingLight=c+totalEmissiveRadiance; ${stone ? POLY_KNEE : ''} }
#include <opaque_fragment>`
        );
    };
    m.customProgramCacheKey = () => 'boat-' + id;
    return sail || beast ? m : (this.mats[id] = m);
  },
  // who throws shadows in the big picture
  add(...ms) {
    for (const m of ms) {
      m.layers.enable(7);
      this.list.push(m);
    }
  },
  tick(R) {
    const on = !(typeof SET !== 'undefined' && SET.quality === 'low') && boat.visible,
      u = CAPT.u;
    u.uBgK.value = on ? 1 : 0;
    // the lantern: it matters more the darker it gets
    if (B.lamp) {
      B.lamp.getWorldPosition(u.uLmpP.value);
      const out = typeof TER !== 'undefined' ? TER.lamp : 1;
      u.uLmpK.value = (1.13 * smooth(0.5, 0.9, Math.max(DARK, typeof TER !== 'undefined' ? TER.k * 0.95 : 0))) * out * (0.93 + 0.07 * Math.sin(time * 11) * Math.sin(time * 4.7));
      B.lamp.visible = out > 0.05;
      B.glow.visible = out > 0.05;
    }
    if (!on) return;
    if (!this.rt) {
      this.rt = new THREE.WebGLRenderTarget(this.size, this.size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
      this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
      this.cam.layers.set(7);
      this.c = new THREE.Vector3();
      u.uBgT.value = this.rt.texture;
      B.hero.flip.traverse(o => o.isMesh && this.add(o));
    }
    if (SHALT.skip(1, u.uBgM.value)) return;
    const cam = this.cam,
      c = this.c;
    boat.updateWorldMatrix(true, false);
    c.set(0, 3.05, 0.1).applyMatrix4(boat.matrixWorld);
    cam.left = cam.bottom = -this.half;
    cam.right = cam.top = this.half;
    cam.position.copy(c).addScaledVector(u.uSunW.value, 16);
    cam.lookAt(c);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    u.uBgM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    CAPT.depth(R, boat, cam, this.rt, this.list);
    SHALT.keep(1, u.uBgM.value);
  }
};
// the sea looks things up in the same picture: her shadow lies on the real waves (the lookup itself is in render/sea.js)
Object.assign(seaMat.uniforms, CAPT.u);
seaMat.fragmentShader = '#include <packing>\n' + CAPT.head + seaMat.fragmentShader;
