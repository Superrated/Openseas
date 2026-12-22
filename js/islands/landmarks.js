// ---------- landmarks: small set pieces that give every island its own character ----------
// Each one says where it belongs (on the beach, on flat ground, on a summit, on a cliff, in the shallows)
// and which kinds of island it suits. Every island picks ten that fit and puts them where they make sense.
const mul3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
function limb(G, a, b, r0, r1, col, n) {
  n = n || 4;
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    L = Math.hypot(dx, dy, dz) || 1,
    d = [dx / L, dy / L, dz / L];
  let u = Math.abs(d[1]) < 0.95 ? [-d[2], 0, d[0]] : [1, 0, 0];
  const ul = Math.hypot(u[0], u[1], u[2]);
  u = [u[0] / ul, u[1] / ul, u[2] / ul];
  const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    ring = (c, r, i) => {
      const t = (i / n) * TAU,
        cs = Math.cos(t) * r,
        sn = Math.sin(t) * r;
      return [c[0] + u[0] * cs + v[0] * sn, c[1] + u[1] * cs + v[1] * sn, c[2] + u[2] * cs + v[2] * sn];
    };
  for (let i = 0; i < n; i++) {
    const p0 = ring(a, r0, i),
      p1 = ring(a, r0, i + 1);
    if (r1 <= 0.001) {
      G.tri(p0, p1, b, col, mid);
      continue;
    }
    const q0 = ring(b, r1, i),
      q1 = ring(b, r1, i + 1);
    G.tri(p0, p1, q1, col, mid);
    G.tri(p0, q1, q0, col, mid);
    G.tri(q0, q1, b, col, a);
  }
}
function star5(G, x, y, z, r, col) {
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU,
      P = (t, rr) => [x + Math.cos(t) * rr, y, z + Math.sin(t) * rr];
    G.tri([x, y, z], P(a - 0.32, r * 0.4), P(a, r), col, [x, y - 5, z]);
    G.tri([x, y, z], P(a, r), P(a + 0.32, r * 0.4), col, [x, y - 5, z]);
  }
}
const LC = {
  wd: hex('#8a6744'),
  dw: hex('#5a3b22'),
  st: hex('#8b8478'),
  st2: hex('#6e685f'),
  wh: hex('#efe8d8'),
  rd: hex('#b5412f'),
  or: hex('#e8792b'),
  gd: hex('#d9b24a'),
  rope: hex('#cbb98a'),
  dk: hex('#2c2a28'),
  bone: hex('#e9e1cf'),
  rust: hex('#5b4b44'),
  straw: hex('#d9b45a'),
  ice: hex('#bfe3ee'),
  ice2: hex('#e9f6fa'),
  sheep: hex('#f2efe6'),
  canvas: hex('#e6dcc3'),
  steel: hex('#c9ced3'),
  bronze: hex('#a8783a'),
  copper: hex('#5f8f86'),
  net: hex('#4d5a4f'),
  purple: hex('#8a4fa8'),
  mush: hex('#c0392b'),
  lit: [1.0, 0.86, 0.5]
};
const ALLP = 'green sand rock snow dark';
const LMK = [
  // ---- on the beach ----
  {
    id: 'wreck',
    name: 'Wreck of a fishing boat',
    place: 'shore',
    pals: ALLP,
    w: 3,
    r: 8,
    b: c => {
      const { G, x, y, z, a, rg } = c,
        ry = a + Math.PI / 2 + (rg() - 0.5) * 0.7,
        ex = Math.cos(ry),
        ez = Math.sin(ry);
      G.frustum(x, y - 1.1, z, 0.65, 1.05, 1.5, 7, LC.dw, { sx: 3.4, sz: 1.3, ry });
      for (let k = 0; k < 4; k++) {
        const qx = x + ex * (3.4 + k * 0.9),
          qz = z + ez * (3.4 + k * 0.9);
        for (const s of [-1, 1])
          limb(
            G,
            [qx, y - 0.3, qz],
            [qx - ez * s * 1.25, y + 1.3 - k * 0.2, qz + ex * s * 1.25],
            0.08,
            0.06,
            LC.wd
          );
      }
      limb(
        G,
        [x + ex, y, z + ez],
        [x + ex * 3 + Math.cos(a) * 1.5, y + 3.8, z + ez * 3 + Math.sin(a) * 1.5],
        0.11,
        0.07,
        LC.dw
      );
    }
  },
  {
    id: 'rowboat',
    name: 'A rowing boat pulled up',
    place: 'shore',
    pals: 'green sand rock',
    w: 3,
    r: 4,
    b: c => {
      const { G, x, y, z, a, rg } = c,
        BC = [hex('#2f5f7a'), hex('#b5412f'), hex('#3d6b4a'), hex('#e9e2d0')][Math.floor(rg() * 4)],
        px = -Math.sin(a),
        pz = Math.cos(a);
      G.frustum(x, y - 0.2, z, 0.45, 0.75, 0.6, 7, BC, { sx: 2.1, sz: 0.8, ry: a });
      G.frustum(x, y + 0.35, z, 0.72, 0.72, 0.06, 7, LC.wd, { sx: 2.1, sz: 0.8, ry: a });
      limb(
        G,
        [x - px * 1.2, y + 0.5, z - pz * 1.2],
        [x + px * 1.6 + Math.cos(a) * 0.8, y + 0.1, z + pz * 1.6 + Math.sin(a) * 0.8],
        0.05,
        0.05,
        LC.wd
      );
    }
  },
  {
    id: 'nets',
    name: 'Nets hung up to dry',
    place: 'shore',
    pals: 'green sand rock snow',
    w: 2,
    r: 6,
    b: c => {
      const { G, x, z, a, f } = c,
        px = -Math.sin(a),
        pz = Math.cos(a),
        P = [-1, 0, 1].map(i => [x + px * i * 2.6, f(x + px * i * 2.6, z + pz * i * 2.6), z + pz * i * 2.6]);
      P.forEach(p => limb(G, [p[0], p[1] - 0.3, p[2]], [p[0], p[1] + 3, p[2]], 0.08, 0.06, LC.dw));
      for (let i = 0; i < 2; i++) {
        const A = P[i],
          B2 = P[i + 1],
          M = [(A[0] + B2[0]) / 2, (A[1] + B2[1]) / 2 + 1.4, (A[2] + B2[2]) / 2];
        G.tri([A[0], A[1] + 2.8, A[2]], [B2[0], B2[1] + 2.8, B2[2]], M, LC.net, null);
        G.tri([A[0], A[1] + 2.8, A[2]], M, [A[0], A[1] + 1.2, A[2]], LC.net, null);
        G.tri([B2[0], B2[1] + 2.8, B2[2]], [B2[0], B2[1] + 1.2, B2[2]], M, LC.net, null);
        for (let k = 1; k < 4; k++) {
          const t = k / 4;
          G.frustum(
            A[0] + (B2[0] - A[0]) * t,
            A[1] + (B2[1] - A[1]) * t + 2.6 - Math.sin(t * Math.PI) * 0.4,
            A[2] + (B2[2] - A[2]) * t,
            0.14,
            0.14,
            0.22,
            6,
            LC.or
          );
        }
      }
    }
  },
  {
    id: 'boathouse',
    name: 'A boathouse',
    place: 'shore',
    pals: 'green rock snow',
    w: 2,
    r: 7,
    b: c => {
      const { G, GL, x, y, z, a, rg } = c,
        ry = a + Math.PI / 2,
        ox = Math.cos(a),
        oz = Math.sin(a);
      G.box(x, y - 0.4, z, 4.6, 3.0, 6.2, WALLS[Math.floor(rg() * WALLS.length)], ry);
      G.frustum(
        x,
        y + 2.6,
        z,
        Math.SQRT1_2 * 1.12,
        Math.SQRT1_2 * 0.15,
        1.9,
        4,
        ROOFS[Math.floor(rg() * ROOFS.length)],
        { sx: 4.6, sz: 6.2, ry, rot: Math.PI / 4 }
      );
      G.box(x + ox * 3.12, y - 0.4, z + oz * 3.12, 3.2, 2.3, 0.1, LC.dk, ry);
      GL.box(x - ox * 3.16, y + 1.3, z - oz * 3.16, 0.6, 0.6, 0.08, LC.lit, ry);
      G.box(x - ox * 3.13, y + 1.3, z - oz * 3.13, 0.6, 0.6, 0.08, hex('#33414f'), ry);
    }
  },
  {
    id: 'whalebones',
    name: 'The bones of a whale',
    place: 'shore',
    pals: ALLP,
    w: 2,
    r: 8,
    b: c => {
      const { G, x, y, z, a } = c,
        ox = Math.cos(a),
        oz = Math.sin(a),
        px = -oz,
        pz = ox;
      limb(G, [x - px * 4, y + 0.2, z - pz * 4], [x + px * 4, y + 0.25, z + pz * 4], 0.22, 0.14, LC.bone, 5);
      for (let k = 0; k < 7; k++) {
        const t = k / 6,
          cx = x + px * (t * 7 - 3.6),
          cz = z + pz * (t * 7 - 3.6),
          w = 1.9 * (1 - 0.5 * Math.abs(t - 0.4)),
          h = 2.4 * (1 - 0.45 * Math.abs(t - 0.4));
        for (const s of [-1, 1]) {
          let prev = null;
          for (const th of [0, 0.5, 1.0, 1.38]) {
            const p = [
              cx + ox * s * Math.cos(th) * w,
              y + 0.1 + Math.sin(th) * h,
              cz + oz * s * Math.cos(th) * w
            ];
            if (prev) limb(G, prev, p, 0.1, 0.08, LC.bone);
            prev = p;
          }
        }
      }
      G.frustum(x + px * 5, y - 0.2, z + pz * 5, 1.0, 0.45, 1.2, 6, LC.bone, {
        sx: 1.7,
        ry: Math.atan2(pz, px)
      });
    }
  },
  {
    id: 'anchor',
    name: 'A great rusted anchor',
    place: 'shore',
    pals: ALLP,
    w: 2,
    r: 4,
    b: c => {
      const { G, x, y, z, a } = c,
        ox = Math.cos(a),
        oz = Math.sin(a),
        px = -oz,
        pz = ox,
        top = [x + ox * 0.9, y + 4.2, z + oz * 0.9];
      limb(G, [x, y - 0.6, z], top, 0.2, 0.16, LC.rust);
      for (const s of [-1, 1]) {
        const m = [x + px * s * 1.1, y + 0.2, z + pz * s * 1.1],
          t = [x + px * s * 1.7, y + 1.3, z + pz * s * 1.7];
        limb(G, [x, y - 0.2, z], m, 0.17, 0.15, LC.rust);
        limb(G, m, t, 0.15, 0, LC.rust);
      }
      limb(
        G,
        [top[0] - ox * 1.4, top[1] - 0.5, top[2] - oz * 1.4],
        [top[0] + ox * 1.4, top[1] - 0.5, top[2] + oz * 1.4],
        0.13,
        0.13,
        LC.dw
      );
      G.frustum(top[0], top[1], top[2], 0.5, 0.5, 0.18, 8, LC.rust);
    }
  },
  {
    id: 'pots',
    name: 'Lobster pots',
    place: 'shore',
    pals: 'green rock snow',
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z, a } = c;
      for (let i = 0; i < 5; i++) {
        const up = i > 2;
        G.box(
          x + ((i % 3) - 1) * 1.0 + (up ? 0.5 : 0),
          y - 0.1 + (up ? 0.8 : 0),
          z + (up ? 0.5 : 0),
          0.9,
          0.75,
          0.9,
          hex('#7d6448'),
          a
        );
      }
      G.frustum(x + 1.8, y, z + 0.8, 0.3, 0.3, 0.45, 6, LC.or);
      G.frustum(x - 1.8, y - 0.1, z + 0.6, 0.5, 0.5, 0.25, 8, LC.rope);
    }
  },
  {
    id: 'pyre',
    name: 'An unlit beacon pile',
    place: 'shore',
    pals: 'green sand rock',
    w: 1,
    r: 3,
    b: c => {
      const { G, x, y, z, rg } = c;
      for (let i = 0; i < 11; i++) {
        const t = (i / 11) * TAU + rg() * 0.3;
        limb(
          G,
          [x + Math.cos(t) * 1.4, y - 0.2, z + Math.sin(t) * 1.4],
          [x + Math.cos(t + 2) * 0.2, y + 2.8, z + Math.sin(t + 2) * 0.2],
          0.08,
          0.05,
          LC.wd
        );
      }
    }
  },
  {
    id: 'pools',
    name: 'Rock pools',
    place: 'shore',
    pals: 'green sand rock dark',
    w: 2,
    r: 5,
    b: c => {
      const { G, x, y, z, rg } = c;
      for (let i = 0; i < 4; i++) {
        const t = rg() * TAU,
          d = rg() * 2.5,
          qx = x + Math.cos(t) * d,
          qz = z + Math.sin(t) * d,
          r = 0.9 + rg();
        G.frustum(qx, y - 0.5, qz, r, r * 0.75, 0.75, 6, LC.st2, { rot: rg() * TAU });
        star5(
          G,
          qx + (rg() - 0.5) * 0.6,
          y + 0.27,
          qz + (rg() - 0.5) * 0.6,
          0.35,
          rg() < 0.5 ? LC.or : LC.purple
        );
      }
    }
  },
  {
    id: 'stilts',
    name: 'A hut on stilts',
    place: 'shore',
    pals: 'sand',
    w: 3,
    r: 6,
    b: c => {
      const { G, GL, x, y, z, a } = c;
      for (const [dx, dz] of [
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6]
      ])
        limb(G, [x + dx, y - 1, z + dz], [x + dx, y + 2.4, z + dz], 0.12, 0.1, LC.dw);
      G.box(x, y + 2.3, z, 4.2, 0.25, 4.2, LC.wd, a);
      G.box(x, y + 2.55, z, 3.2, 2.0, 3.2, hex('#c9a66b'), a);
      G.frustum(x, y + 4.5, z, Math.SQRT1_2 * 1.45, 0, 2.0, 4, LC.straw, {
        sx: 3.2,
        sz: 3.2,
        ry: a,
        rot: Math.PI / 4
      });
      GL.box(
        x + Math.cos(a) * 1.62,
        y + 3.3,
        z + Math.sin(a) * 1.62,
        0.7,
        0.7,
        0.08,
        LC.lit,
        a + Math.PI / 2
      );
    }
  },
  {
    id: 'canoe',
    name: 'An outrigger canoe',
    place: 'shore',
    pals: 'sand green',
    w: 2,
    r: 5,
    b: c => {
      const { G, x, y, z, a } = c,
        ox = Math.cos(a),
        oz = Math.sin(a),
        px = -oz,
        pz = ox,
        BR = hex('#8a5a34');
      G.frustum(x, y - 0.1, z, 0.3, 0.48, 0.45, 7, BR, { sx: 3.4, sz: 0.75, ry: a });
      limb(G, [x + ox * 3.4, y, z + oz * 3.4], [x + ox * 3.9, y + 0.7, z + oz * 3.9], 0.08, 0.03, BR);
      for (const t of [-0.9, 0.9])
        limb(
          G,
          [x + ox * t, y + 0.3, z + oz * t],
          [x + ox * t + px * 2.2, y + 0.25, z + oz * t + pz * 2.2],
          0.06,
          0.06,
          LC.wd
        );
      limb(
        G,
        [x - ox * 1.6 + px * 2.2, y, z - oz * 1.6 + pz * 2.2],
        [x + ox * 1.6 + px * 2.2, y, z + oz * 1.6 + pz * 2.2],
        0.13,
        0.1,
        LC.wd,
        6
      );
    }
  },
  // ---- on flat ground ----
  {
    id: 'fold',
    name: 'A sheepfold',
    place: 'flat',
    pals: 'green rock',
    w: 3,
    r: 7,
    b: c => {
      const { G, x, z, rg, f } = c;
      for (let i = 0; i < 16; i++) {
        if (i === 3) continue;
        const t = (i / 16) * TAU,
          qx = x + Math.cos(t) * 5,
          qz = z + Math.sin(t) * 5;
        G.box(qx, f(qx, qz) - 0.3, qz, 2.1, 0.9, 0.6, mul3(LC.st, 0.9 + rg() * 0.2), t + Math.PI / 2);
      }
      for (let i = 0; i < 6; i++) {
        const t = rg() * TAU,
          d = rg() * 3.6,
          qx = x + Math.cos(t) * d,
          qz = z + Math.sin(t) * d,
          qy = f(qx, qz),
          ry = rg() * TAU,
          cr = Math.cos(ry),
          sr = Math.sin(ry);
        G.box(qx, qy + 0.3, qz, 1.1, 0.65, 0.7, LC.sheep, ry);
        G.box(qx + cr * 0.65, qy + 0.55, qz + sr * 0.65, 0.38, 0.38, 0.32, LC.dk, ry);
        for (const s2 of [-1, 1])
          for (const q of [-1, 1])
            G.box(
              qx + cr * 0.35 * q - sr * 0.22 * s2,
              qy - 0.05,
              qz + sr * 0.35 * q + cr * 0.22 * s2,
              0.12,
              0.4,
              0.12,
              LC.dk,
              ry
            );
      }
    }
  },
  {
    id: 'well',
    name: 'An old well',
    place: 'flat',
    pals: 'green sand rock',
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z, a } = c;
      G.frustum(x, y - 0.3, z, 1.05, 1.05, 1.2, 8, LC.st);
      G.frustum(x, y - 0.3, z, 0.82, 0.82, 1.25, 8, LC.dk);
      for (const s2 of [-1, 1])
        limb(
          G,
          [x + Math.cos(a) * 0.95 * s2, y + 0.8, z + Math.sin(a) * 0.95 * s2],
          [x + Math.cos(a) * 0.95 * s2, y + 2.6, z + Math.sin(a) * 0.95 * s2],
          0.08,
          0.08,
          LC.dw
        );
      G.frustum(x, y + 2.55, z, Math.SQRT1_2 * 1.6, 0, 0.9, 4, LC.rd, { ry: a, rot: Math.PI / 4 });
      limb(G, [x, y + 2.0, z], [x, y + 1.1, z], 0.02, 0.02, LC.rope);
      G.frustum(x, y + 0.9, z, 0.2, 0.25, 0.3, 6, LC.wd);
    }
  },
  {
    id: 'menhir',
    name: 'A standing stone',
    place: 'flat',
    pals: ALLP,
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z, rg } = c,
        h = 4 + rg() * 3;
      limb(
        G,
        [x, y - 0.6, z],
        [x + (rg() - 0.5) * 0.8, y + h, z + (rg() - 0.5) * 0.8],
        0.75,
        0.45,
        LC.st2,
        4
      );
      for (let i = 0; i < 3; i++) {
        const t = rg() * TAU;
        G.frustum(x + Math.cos(t) * 2, y - 0.3, z + Math.sin(t) * 2, 0.5, 0.25, 0.5, 5, LC.st);
      }
    }
  },
  {
    id: 'hives',
    name: 'Beehives',
    place: 'flat',
    pals: 'green',
    w: 2,
    r: 4,
    b: c => {
      const { G, x, z, a, f } = c;
      for (let i = -1; i <= 1; i++) {
        const qx = x - Math.sin(a) * i * 1.6,
          qz = z + Math.cos(a) * i * 1.6,
          qy = f(qx, qz);
        G.box(qx, qy - 0.2, qz, 0.9, 0.6, 0.9, LC.wd, a);
        let yy = qy + 0.4;
        for (let k = 0; k < 4; k++) {
          const r = 0.55 - k * 0.11;
          G.frustum(qx, yy, qz, r, r - 0.1, 0.3, 8, k % 2 ? LC.straw : mul3(LC.straw, 0.8));
          yy += 0.3;
        }
      }
    }
  },
  {
    id: 'scarecrow',
    name: 'A scarecrow over a field',
    place: 'flat',
    pals: 'green',
    w: 2,
    r: 6,
    b: c => {
      const { G, x, y, z, a, f } = c,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (let i = -3; i <= 3; i++)
        for (let k = -3; k <= 3; k += 2) {
          const qx = x + ca * i * 0.9 - sa * k,
            qz = z + sa * i * 0.9 + ca * k;
          G.box(qx, f(qx, qz) - 0.1, qz, 0.5, 0.4, 1.4, hex('#6a9a48'), a);
        }
      limb(G, [x, y - 0.3, z], [x, y + 2.9, z], 0.07, 0.06, LC.dw);
      limb(
        G,
        [x - sa * 1.2, y + 2.1, z + ca * 1.2],
        [x + sa * 1.2, y + 2.1, z - ca * 1.2],
        0.06,
        0.06,
        LC.dw
      );
      G.box(x, y + 1.3, z, 0.7, 1.0, 0.4, hex('#6e4a6e'), a + Math.PI / 2);
      G.frustum(x, y + 2.75, z, 0.28, 0.25, 0.4, 6, hex('#d6c38f'));
      G.frustum(x, y + 3.1, z, 0.55, 0.55, 0.06, 8, LC.straw);
      G.frustum(x, y + 3.15, z, 0.3, 0.25, 0.35, 8, LC.straw);
    }
  },
  {
    id: 'graves',
    name: 'An old graveyard',
    place: 'flat',
    pals: 'green rock dark snow',
    w: 1,
    r: 6,
    b: c => {
      const { G, x, z, a, f, rg } = c,
        ox = Math.cos(a),
        oz = Math.sin(a),
        px = -oz,
        pz = ox;
      for (let i = 0; i < 5; i++) {
        const qx = x + px * (i - 2) * 1.5 + ox * (rg() - 0.5),
          qz = z + pz * (i - 2) * 1.5 + oz * (rg() - 0.5),
          qy = f(qx, qz);
        if (rg() < 0.5)
          G.box(qx, qy - 0.3, qz, 0.7, 1.2 + rg() * 0.4, 0.22, LC.st, a + Math.PI / 2 + (rg() - 0.5) * 0.2);
        else {
          G.box(qx, qy - 0.3, qz, 0.18, 1.6, 0.18, LC.st, a);
          G.box(qx, qy + 0.8, qz, 0.8, 0.18, 0.18, LC.st, a + Math.PI / 2);
        }
      }
      for (let i = 0; i < 14; i++) {
        const t = (i / 14) * TAU,
          qx = x + Math.cos(t) * 4.8,
          qz = z + Math.sin(t) * 3.2;
        G.box(qx, f(qx, qz) - 0.2, qz, 0.12, 0.9, 0.12, LC.dk, 0);
      }
    }
  },
  {
    id: 'camp',
    name: "Somebody's camp",
    place: 'flat',
    pals: 'green sand rock snow',
    w: 3,
    r: 6,
    b: c => {
      const { G, x, y, z, a, rg, lamps, smokes } = c,
        ry = a + Math.PI / 2 + (rg() - 0.5);
      G.frustum(x + Math.cos(a) * 1.8, y - 0.1, z + Math.sin(a) * 1.8, 1.55, 0, 2.0, 4, LC.canvas, {
        sx: 1.1,
        sz: 1.7,
        ry,
        rot: Math.PI / 4
      });
      const fx = x - Math.cos(a) * 1.4,
        fz = z - Math.sin(a) * 1.4;
      for (let i = 0; i < 7; i++) {
        const t = (i / 7) * TAU;
        G.frustum(fx + Math.cos(t) * 0.75, y - 0.2, fz + Math.sin(t) * 0.75, 0.22, 0.12, 0.3, 5, LC.st);
      }
      limb(G, [fx - 0.5, y, fz - 0.3], [fx + 0.5, y + 0.1, fz + 0.3], 0.08, 0.08, LC.dw);
      limb(G, [fx - 0.4, y, fz + 0.4], [fx + 0.4, y + 0.1, fz - 0.4], 0.08, 0.08, LC.dw);
      G.frustum(fx, y, fz, 0.32, 0, 0.7, 5, LC.or);
      lamps.push([fx, y + 0.5, fz, 0.3]);
      smokes.push({ x: fx, y: y + 1, z: fz, s: 0.35, h: 8, n: 4, c: 0xd9d6cf });
    }
  },
  {
    id: 'head',
    name: 'A great stone head',
    place: 'flat',
    pals: 'rock sand dark',
    w: 2,
    r: 4,
    b: c => {
      const { G, x, y, z, a } = c,
        ox = Math.cos(a),
        oz = Math.sin(a),
        ry = a + Math.PI / 2,
        S = hex('#6f6a63');
      G.box(x, y - 0.5, z, 3.0, 0.9, 2.4, LC.st2, ry);
      G.box(x, y + 0.4, z, 1.6, 4.6, 1.3, S, ry);
      G.box(x + ox * 0.55, y + 3.0, z + oz * 0.55, 1.75, 0.45, 0.4, S, ry);
      G.box(x + ox * 0.75, y + 1.9, z + oz * 0.75, 0.45, 1.2, 0.35, S, ry);
      G.box(x + ox * 0.62, y + 1.2, z + oz * 0.62, 1.0, 0.22, 0.12, LC.dk, ry);
      G.frustum(x, y + 5.0, z, 0.75, 0.7, 0.75, 8, hex('#9c4a32'));
    }
  },
  {
    id: 'crowtree',
    name: 'A dead tree full of crows',
    place: 'flat',
    pals: 'dark rock snow',
    w: 2,
    r: 4,
    b: c => {
      const { G, x, y, z, rg } = c,
        T = hex('#3b3530'),
        top = [x + (rg() - 0.5), y + 4.5, z + (rg() - 0.5)];
      limb(G, [x, y - 0.3, z], top, 0.35, 0.15, T, 5);
      for (let i = 0; i < 5; i++) {
        const t = (i / 5) * TAU + rg() * 0.5,
          h = 2.4 + rg() * 2,
          s2 = [x + ((top[0] - x) * h) / 4.5, y + h, z + ((top[2] - z) * h) / 4.5],
          e = [
            s2[0] + Math.cos(t) * (1.4 + rg()),
            s2[1] + 1 + rg() * 1.2,
            s2[2] + Math.sin(t) * (1.4 + rg())
          ];
        limb(G, s2, e, 0.12, 0.04, T);
        if (i < 4) {
          const q = [e[0], e[1] + 0.1, e[2]];
          G.tri([q[0] - 0.28, q[1], q[2]], [q[0] + 0.28, q[1], q[2]], [q[0], q[1] + 0.4, q[2]], LC.dk, null);
          G.tri([q[0], q[1], q[2] - 0.22], [q[0], q[1], q[2] + 0.22], [q[0], q[1] + 0.4, q[2]], LC.dk, null);
        }
      }
    }
  },
  {
    id: 'toadstools',
    name: 'Giant toadstools',
    place: 'flat',
    pals: 'green dark',
    w: 2,
    r: 5,
    b: c => {
      const { G, GL, x, z, rg, f } = c,
        n = 3 + Math.floor(rg() * 3);
      for (let i = 0; i < n; i++) {
        const t = rg() * TAU,
          d = i ? 1.5 + rg() * 2 : 0,
          qx = x + Math.cos(t) * d,
          qz = z + Math.sin(t) * d,
          qy = f(qx, qz),
          h = (i ? 1.4 : 2.8) + rg() * 1.2,
          R0 = (i ? 0.9 : 1.9) + rg() * 0.4,
          cc = rg() < 0.6 ? LC.mush : LC.purple,
          y0 = qy + h - 0.05;
        G.frustum(qx, qy - 0.2, qz, 0.3 * R0, 0.2 * R0, h, 7, hex('#efe6d0'));
        G.frustum(qx, qy + h - 0.3, qz, R0, R0 * 0.85, 0.25, 9, mul3(cc, 0.8));
        G.frustum(qx, y0, qz, R0 * 0.85, R0 * 0.2, 0.75 * R0, 9, cc);
        for (let k = 0; k < 5; k++) {
          const s2 = rg() * TAU,
            sd = R0 * (0.3 + rg() * 0.4),
            sy = y0 + 0.75 * R0 * clamp((0.85 * R0 - sd) / (0.65 * R0), 0, 1);
          G.box(
            qx + Math.cos(s2) * sd,
            sy - 0.08,
            qz + Math.sin(s2) * sd,
            0.2 * R0,
            0.12,
            0.2 * R0,
            LC.wh,
            s2
          );
          GL.box(
            qx + Math.cos(s2) * sd,
            sy - 0.06,
            qz + Math.sin(s2) * sd,
            0.22 * R0,
            0.12,
            0.22 * R0,
            [0.75, 1.0, 0.8],
            s2
          );
        }
      }
    }
  },
  {
    id: 'shards',
    name: 'Ice shards',
    place: 'flat',
    pals: 'snow',
    w: 3,
    r: 5,
    b: c => {
      const { G, x, y, z, rg } = c;
      for (let i = 0; i < 7; i++) {
        const t = rg() * TAU,
          l = 2 + rg() * 4,
          tl = 0.15 + rg() * 0.45;
        limb(
          G,
          [x + Math.cos(t) * 0.6, y - 0.4, z + Math.sin(t) * 0.6],
          [x + Math.cos(t) * l * tl * 1.5, y + l, z + Math.sin(t) * l * tl * 1.5],
          0.35 + rg() * 0.35,
          0,
          rg() < 0.5 ? LC.ice : LC.ice2,
          5
        );
      }
    }
  },
  {
    id: 'snowhouse',
    name: 'A snow house',
    place: 'flat',
    pals: 'snow',
    w: 2,
    r: 4,
    b: c => {
      const { G, GL, x, y, z, a } = c,
        W2 = hex('#f4f6f7'),
        ox = Math.cos(a),
        oz = Math.sin(a);
      let yy = y - 0.3;
      for (const [r0, r1, h] of [
        [2.2, 2.0, 0.7],
        [2.0, 1.6, 0.7],
        [1.6, 0.95, 0.6],
        [0.95, 0, 0.45]
      ]) {
        G.frustum(x, yy, z, r0, r1, h, 10, W2);
        yy += h;
      }
      G.box(x + ox * 2.3, y - 0.3, z + oz * 2.3, 1.3, 1.2, 1.6, W2, a + Math.PI / 2);
      G.box(x + ox * 3.11, y - 0.2, z + oz * 3.11, 0.8, 0.9, 0.06, LC.dk, a + Math.PI / 2);
      GL.box(x + ox * 3.13, y - 0.2, z + oz * 3.13, 0.8, 0.9, 0.06, LC.lit, a + Math.PI / 2);
    }
  },
  {
    id: 'vent',
    name: 'A smoking vent',
    place: 'flat',
    pals: 'dark',
    w: 3,
    r: 4,
    b: c => {
      const { G, x, y, z, rg, extra, smokes } = c;
      for (let i = 0; i < 8; i++) {
        const t = (i / 8) * TAU;
        G.frustum(
          x + Math.cos(t) * 1.5,
          y - 0.4,
          z + Math.sin(t) * 1.5,
          0.6,
          0.3,
          0.6 + rg() * 0.6,
          5,
          hex('#24221f'),
          { rot: rg() * TAU }
        );
      }
      extra.push({ t: 'lava', x, y: y + 0.05, z, r: 1.1 });
      smokes.push({ x, y: y + 0.5, z, s: 0.6, h: 14, n: 5, c: 0x8a8688 });
    }
  },
  {
    id: 'gate',
    name: 'A spirit gate',
    place: 'flat',
    pals: ALLP,
    w: 2,
    r: 4,
    b: c => {
      const { G, GL, x, y, z, a, f } = c,
        px = -Math.sin(a),
        pz = Math.cos(a),
        V = hex('#b5412f');
      for (const s2 of [-1, 1]) {
        const qx = x + px * 1.8 * s2,
          qz = z + pz * 1.8 * s2;
        limb(G, [qx, f(qx, qz) - 0.3, qz], [qx, y + 4, qz], 0.2, 0.17, V, 6);
      }
      G.box(x, y + 3.9, z, 5.4, 0.35, 0.55, LC.dk, a + Math.PI / 2);
      G.box(x, y + 3.2, z, 4.4, 0.25, 0.35, V, a + Math.PI / 2);
      G.box(x + Math.cos(a) * 2, y - 0.2, z + Math.sin(a) * 2, 0.7, 0.5, 0.5, LC.st, a);
      GL.box(x + Math.cos(a) * 2, y + 0.32, z + Math.sin(a) * 2, 0.25, 0.35, 0.25, LC.lit, a);
    }
  },
  {
    id: 'orchard',
    name: 'An orchard',
    place: 'flat',
    pals: 'green',
    w: 2,
    r: 8,
    b: c => {
      const { G, x, z, a, f, rg } = c,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (let i = -1; i <= 1; i++)
        for (let k = -1; k <= 1; k += 2) {
          const qx = x + ca * i * 3 - sa * k * 1.8,
            qz = z + sa * i * 3 + ca * k * 1.8,
            qy = f(qx, qz);
          G.frustum(qx, qy - 0.2, qz, 0.2, 0.15, 1.4, 5, LC.wd);
          G.frustum(qx, qy + 1.1, qz, 0.6, 1.5, 0.8, 7, hex('#5f9a42'), { rot: rg() * TAU });
          G.frustum(qx, qy + 1.9, qz, 1.5, 0.4, 0.9, 7, hex('#6aa64a'), { rot: rg() * TAU });
          for (let q = 0; q < 4; q++) {
            const t = rg() * TAU;
            G.box(
              qx + Math.cos(t) * 1.3,
              qy + 1.6 + rg() * 0.6,
              qz + Math.sin(t) * 1.3,
              0.22,
              0.22,
              0.22,
              rg() < 0.6 ? LC.rd : LC.gd,
              t
            );
          }
        }
    }
  },
  {
    id: 'hay',
    name: 'Hay bales',
    place: 'flat',
    pals: 'green sand',
    w: 1,
    r: 5,
    b: c => {
      const { G, x, z, f, rg } = c;
      for (let i = 0; i < 5; i++) {
        const t = rg() * TAU,
          d = rg() * 3,
          qx = x + Math.cos(t) * d,
          qz = z + Math.sin(t) * d,
          qy = f(qx, qz);
        G.frustum(qx, qy - 0.2, qz, 0.75, 0.75, 1.0, 8, hex('#d9c06a'));
        G.frustum(qx, qy + 0.8, qz, 0.75, 0.6, 0.08, 8, hex('#e8d589'));
      }
    }
  },
  {
    id: 'lanterns',
    name: 'A lantern walk',
    place: 'flat',
    pals: ALLP,
    w: 2,
    r: 7,
    b: c => {
      const { G, GL, x, z, a, f, lamps } = c,
        ox = Math.cos(a),
        oz = Math.sin(a);
      for (let i = 0; i < 4; i++) {
        const sd = (i % 2 ? 1 : -1) * 0.6,
          qx = x + ox * (i - 1.5) * 2.6 - oz * sd,
          qz = z + oz * (i - 1.5) * 2.6 + ox * sd,
          qy = f(qx, qz);
        limb(G, [qx, qy - 0.3, qz], [qx, qy + 2.2, qz], 0.06, 0.05, LC.dk);
        G.box(qx, qy + 2.0, qz, 0.4, 0.5, 0.4, LC.dk, a);
        GL.box(qx, qy + 2.05, qz, 0.44, 0.4, 0.44, LC.lit, a);
        lamps.push([qx, qy + 2.25, qz, 0.18]);
      }
    }
  },
  // ---- on a summit ----
  {
    id: 'cairn',
    name: 'A cairn',
    place: 'high',
    pals: 'green rock snow dark',
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z, rg } = c;
      let yy = y - 0.3,
        r = 1.2;
      for (let i = 0; i < 6; i++) {
        const h = 0.45 + rg() * 0.2;
        G.frustum(
          x + (rg() - 0.5) * 0.2,
          yy,
          z + (rg() - 0.5) * 0.2,
          r,
          r * 0.85,
          h,
          6,
          mul3(LC.st, 0.85 + rg() * 0.3),
          { rot: rg() * TAU }
        );
        yy += h;
        r *= 0.78;
      }
    }
  },
  {
    id: 'flag',
    name: 'A flagpole',
    place: 'high',
    pals: ALLP,
    w: 2,
    r: 2,
    b: c => {
      const { G, x, y, z, rg } = c,
        t = rg() * TAU,
        FC = [LC.rd, hex('#2f5f7a'), LC.gd, hex('#3d6b4a')][Math.floor(rg() * 4)];
      limb(G, [x, y - 0.4, z], [x, y + 6.5, z], 0.09, 0.06, LC.wh);
      G.tri(
        [x, y + 6.4, z],
        [x, y + 5.2, z],
        [x + Math.cos(t) * 2.2, y + 5.9, z + Math.sin(t) * 2.2],
        FC,
        null
      );
      G.frustum(x, y + 6.5, z, 0.12, 0.12, 0.15, 6, LC.gd);
    }
  },
  {
    id: 'beacon',
    name: 'A lit beacon',
    place: 'high',
    pals: ALLP,
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z, lamps, smokes } = c;
      for (let i = 0; i < 3; i++) {
        const t = (i / 3) * TAU;
        limb(
          G,
          [x + Math.cos(t) * 1.6, y - 0.3, z + Math.sin(t) * 1.6],
          [x + Math.cos(t) * 0.4, y + 4.4, z + Math.sin(t) * 0.4],
          0.1,
          0.08,
          LC.dw
        );
      }
      G.frustum(x, y + 4.3, z, 0.5, 0.85, 0.6, 7, LC.rust);
      G.frustum(x, y + 4.85, z, 0.55, 0, 0.9, 6, LC.or);
      lamps.push([x, y + 5.1, z, 0.5]);
      smokes.push({ x, y: y + 5.4, z, s: 0.5, h: 12, n: 5, c: 0xd9d6cf });
    }
  },
  {
    id: 'observatory',
    name: 'An observatory',
    place: 'high',
    pals: 'green rock snow',
    w: 1,
    r: 5,
    b: c => {
      const { G, GL, x, y, z, a } = c,
        ox = Math.cos(a),
        oz = Math.sin(a);
      G.frustum(x, y - 0.4, z, 2.3, 2.2, 3.4, 10, LC.wh);
      let yy = y + 3.0;
      for (const [r0, r1, h] of [
        [2.3, 2.0, 0.7],
        [2.0, 1.3, 0.7],
        [1.3, 0, 0.6]
      ]) {
        G.frustum(x, yy, z, r0, r1, h, 10, LC.copper);
        yy += h;
      }
      G.box(x + ox * 1.55, y + 3.1, z + oz * 1.55, 0.6, 1.6, 0.9, LC.dk, a + Math.PI / 2);
      limb(
        G,
        [x + ox * 1.4, y + 3.6, z + oz * 1.4],
        [x + ox * 2.8, y + 5.2, z + oz * 2.8],
        0.2,
        0.16,
        LC.bronze,
        6
      );
      GL.box(x + ox * 2.21, y + 1.2, z + oz * 2.21, 0.6, 0.8, 0.06, LC.lit, a + Math.PI / 2);
    }
  },
  {
    id: 'spyglass',
    name: 'A spyglass on a tripod',
    place: 'high',
    pals: 'green sand rock snow',
    w: 1,
    r: 2,
    b: c => {
      const { G, x, y, z, a } = c;
      for (let i = 0; i < 3; i++) {
        const t = (i / 3) * TAU;
        limb(G, [x + Math.cos(t) * 0.7, y - 0.2, z + Math.sin(t) * 0.7], [x, y + 1.6, z], 0.04, 0.04, LC.dw);
      }
      limb(
        G,
        [x - Math.cos(a) * 0.6, y + 1.4, z - Math.sin(a) * 0.6],
        [x + Math.cos(a), y + 2.0, z + Math.sin(a)],
        0.14,
        0.09,
        LC.bronze,
        6
      );
    }
  },
  {
    id: 'sword',
    name: 'A sword in the stone',
    place: 'high',
    pals: 'rock dark green',
    w: 1,
    r: 3,
    b: c => {
      const { G, x, y, z, a, rg } = c,
        px = -Math.sin(a),
        pz = Math.cos(a);
      G.frustum(x, y - 0.4, z, 1.7, 0.9, 1.6, 6, LC.st2, { rot: rg() * TAU });
      limb(G, [x, y + 0.9, z], [x, y + 3.4, z], 0.14, 0.05, LC.steel, 4);
      limb(
        G,
        [x - px * 0.6, y + 3.4, z - pz * 0.6],
        [x + px * 0.6, y + 3.4, z + pz * 0.6],
        0.07,
        0.07,
        LC.gd
      );
      limb(G, [x, y + 3.4, z], [x, y + 4.1, z], 0.06, 0.06, LC.dw);
      G.frustum(x, y + 4.05, z, 0.12, 0.12, 0.18, 6, LC.gd);
    }
  },
  {
    id: 'bell',
    name: 'A bell on a frame',
    place: 'high',
    pals: 'green rock snow',
    w: 1,
    r: 3,
    b: c => {
      const { G, x, y, z, a } = c,
        px = -Math.sin(a),
        pz = Math.cos(a);
      for (const s2 of [-1, 1])
        limb(
          G,
          [x + px * 1.2 * s2, y - 0.3, z + pz * 1.2 * s2],
          [x + px * s2, y + 3, z + pz * s2],
          0.12,
          0.1,
          LC.dw
        );
      limb(G, [x - px * 1.3, y + 3, z - pz * 1.3], [x + px * 1.3, y + 3, z + pz * 1.3], 0.12, 0.12, LC.dw);
      G.frustum(x, y + 1.9, z, 0.6, 0.25, 0.85, 8, LC.bronze);
      limb(G, [x, y + 2.7, z], [x, y + 3, z], 0.04, 0.04, LC.dk);
    }
  },
  {
    id: 'obelisk',
    name: 'A black obelisk',
    place: 'high',
    pals: 'dark sand rock',
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z, a } = c;
      G.box(x, y - 0.4, z, 2.2, 0.8, 2.2, LC.st2, a);
      G.frustum(x, y + 0.4, z, 1.0, 0.62, 7, 4, hex('#3a3734'), { ry: a, rot: Math.PI / 4 });
      G.frustum(x, y + 7.4, z, 0.62, 0, 0.9, 4, LC.gd, { ry: a, rot: Math.PI / 4 });
    }
  },
  // ---- on a cliff ----
  {
    id: 'falls',
    name: 'A waterfall',
    place: 'steep',
    pals: 'green rock snow',
    w: 4,
    r: 6,
    req: o => o.h > 14,
    b: c => {
      const { G, x, z, f } = c;
      let p = [x, z];
      const pts = [];
      for (let i = 0; i < 60; i++) {
        const yy = f(p[0], p[1]);
        pts.push([p[0], yy, p[1]]);
        if (yy < 0.3) break;
        const gx = f(p[0] + 0.7, p[1]) - f(p[0] - 0.7, p[1]),
          gz = f(p[0], p[1] + 0.7) - f(p[0], p[1] - 0.7),
          gl = Math.hypot(gx, gz) || 1;
        p = [p[0] - (gx / gl) * 1.4, p[1] - (gz / gl) * 1.4];
      }
      if (pts.length < 5) return false;
      const W1 = hex('#eef5f4'),
        W2 = hex('#b8dbe2');
      for (let i = 0; i < pts.length - 1; i++) {
        const A = pts[i],
          B2 = pts[i + 1],
          dx = B2[0] - A[0],
          dz = B2[2] - A[2],
          L = Math.hypot(dx, dz) || 1,
          nx = -dz / L,
          nz = dx / L,
          w = 0.9 + i * 0.03,
          rf = [A[0], A[1] - 5, A[2]];
        const a0 = [A[0] + nx * w, A[1] + 0.25, A[2] + nz * w],
          a1 = [A[0] - nx * w, A[1] + 0.25, A[2] - nz * w],
          b0 = [B2[0] + nx * w, B2[1] + 0.25, B2[2] + nz * w],
          b1 = [B2[0] - nx * w, B2[1] + 0.25, B2[2] - nz * w];
        G.tri(a0, a1, b1, i % 2 ? W1 : W2, rf);
        G.tri(a0, b1, b0, i % 2 ? W1 : W2, rf);
      }
      const E = pts[pts.length - 1];
      for (let k = 0; k < 8; k++) {
        const t = (k / 8) * TAU,
          t2 = ((k + 1) / 8) * TAU;
        G.tri(
          [E[0], E[1] + 0.12, E[2]],
          [E[0] + Math.cos(t) * 2.2, E[1] + 0.12, E[2] + Math.sin(t) * 2.2],
          [E[0] + Math.cos(t2) * 2.2, E[1] + 0.12, E[2] + Math.sin(t2) * 2.2],
          W1,
          [E[0], E[1] - 5, E[2]]
        );
      }
      return { x: (x + E[0]) / 2, z: (z + E[2]) / 2 };
    }
  },
  {
    id: 'cave',
    name: 'A cave mouth',
    place: 'steep',
    pals: 'rock dark green',
    w: 3,
    r: 4,
    req: o => o.h > 9,
    b: c => {
      const { G, x, y, z, f, rg } = c,
        gx = f(x + 0.7, z) - f(x - 0.7, z),
        gz = f(x, z + 0.7) - f(x, z - 0.7),
        gl = Math.hypot(gx, gz) || 1,
        ox = -gx / gl,
        oz = -gz / gl,
        px = -oz,
        pz = ox,
        cx = x + ox * 0.6,
        cz = z + oz * 0.6,
        R2 = 1.6 + rg() * 0.8;
      for (let k = 0; k < 8; k++) {
        const t = (k / 8) * Math.PI,
          t2 = ((k + 1) / 8) * Math.PI;
        G.tri(
          [cx, y - 0.6, cz],
          [cx + px * Math.cos(t) * R2, y - 0.6 + Math.sin(t) * R2 * 1.2, cz + pz * Math.cos(t) * R2],
          [cx + px * Math.cos(t2) * R2, y - 0.6 + Math.sin(t2) * R2 * 1.2, cz + pz * Math.cos(t2) * R2],
          hex('#151414'),
          [cx - ox, y, cz - oz]
        );
      }
    }
  },
  // ---- in the shallows ----
  {
    id: 'weir',
    name: 'A fish weir',
    place: 'off',
    pals: 'sand green rock',
    w: 2,
    r: 8,
    b: c => {
      const { G, x, z, a, f } = c;
      for (const s2 of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const ang = a + s2 * 0.5,
            qx = x + Math.cos(ang) * i * 1.1,
            qz = z + Math.sin(ang) * i * 1.1,
            qy = Math.min(f(qx, qz), -0.3);
          limb(G, [qx, qy - 0.5, qz], [qx, 1.0 + (i % 2) * 0.2, qz], 0.07, 0.06, LC.dw);
        }
    }
  },
  {
    id: 'hand',
    name: 'A stone hand rising from the sea',
    place: 'off',
    pals: 'rock dark',
    w: 1,
    r: 5,
    b: c => {
      const { G, x, y, z, a } = c,
        S = hex('#6b746f'),
        ox = Math.cos(a),
        oz = Math.sin(a),
        px = -oz,
        pz = ox,
        by = Math.min(y, -0.5) - 1;
      limb(G, [x, by, z], [x + ox * 0.3, 2.6, z + oz * 0.3], 0.9, 0.75, S, 6);
      const pc = [x + ox * 0.35, 3.4, z + oz * 0.35];
      G.box(pc[0], 2.5, pc[2], 1.9, 1.6, 0.9, S, a + Math.PI / 2);
      for (let i = 0; i < 4; i++) {
        const s2 = (i - 1.5) * 0.45,
          b0 = [pc[0] + px * s2, 4.0, pc[2] + pz * s2],
          L = [1.5, 1.9, 1.8, 1.3][i],
          m = [b0[0] + ox * 0.2, 4.0 + L * 0.55, b0[2] + oz * 0.2];
        limb(G, b0, m, 0.2, 0.18, S);
        limb(G, m, [m[0] + ox * 0.35, m[1] + L * 0.4, m[2] + oz * 0.35], 0.18, 0.12, S);
      }
      limb(
        G,
        [pc[0] - px * 0.9, 3.0, pc[2] - pz * 0.9],
        [pc[0] - px * 1.6 + ox * 0.2, 4.0, pc[2] - pz * 1.6 + oz * 0.2],
        0.22,
        0.15,
        S
      );
    }
  },
  {
    id: 'mooring',
    name: 'A mooring post',
    place: 'off',
    pals: ALLP,
    w: 2,
    r: 3,
    b: c => {
      const { G, x, y, z } = c,
        by = Math.min(y, -0.3) - 0.5;
      limb(G, [x, by, z], [x, 1.6, z], 0.22, 0.2, LC.dw, 6);
      G.frustum(x, 0.9, z, 0.34, 0.34, 0.25, 8, LC.rd);
      G.frustum(x, 1.6, z, 0.24, 0.24, 0.1, 6, LC.dk);
    }
  },
  {
    id: 'oldpier',
    name: 'The posts of an old pier',
    place: 'off',
    pals: ALLP,
    w: 2,
    r: 9,
    b: c => {
      const { G, x, z, a, f, rg } = c,
        ox = Math.cos(a),
        oz = Math.sin(a),
        px = -oz,
        pz = ox;
      for (let i = 0; i < 6; i++)
        for (const s2 of [-1, 1]) {
          if (rg() < 0.25) continue;
          const qx = x + ox * (i * 1.8 - 4) + px * s2 * 1.1,
            qz = z + oz * (i * 1.8 - 4) + pz * s2 * 1.1,
            qy = Math.min(f(qx, qz), 0.5);
          limb(G, [qx, qy - 0.6, qz], [qx, 0.6 + rg() * 1.4, qz], 0.15, 0.12, mul3(LC.dw, 0.8));
        }
    }
  }
];
const PUFFG = new THREE.IcosahedronGeometry(1, 0);
const FIELDS = [
  hex('#d8c466'),
  hex('#93b452'),
  hex('#6a9a48'),
  hex('#a07a52'),
  hex('#c9b25a'),
  hex('#7fae5c'),
  hex('#a892c4')
];
const WALLS = [hex('#f1ead9'), hex('#f6f1e6'), hex('#f0dfa8'), hex('#e9c4b4'), hex('#c9dbe2')],
  ROOFS = [hex('#b5412f'), hex('#c8662e'), hex('#4f6478'), hex('#5a4a44'), hex('#a8372c')];
