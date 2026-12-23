function buildIsland(o) {
  const f = islandFn(o),
    R = o.r,
    H = o.h,
    N = R > 100 ? 88 : 70,
    ext = R * 1.35,
    G = new Geo(),
    GL = new Geo(),
    pal = (() => {
      const P0 = PALS[o.pal] || PALS.green,
        out = {},
        cc = new THREE.Color();
      for (const k in P0) {
        cc.setRGB(P0[k][0], P0[k][1], P0[k][2]).offsetHSL(o.hue || 0, (o.hue || 0) * 0.8, 0);
        out[k] = [cc.r, cc.g, cc.b];
      }
      return out;
    })(),
    sd = o.seed | 0,
    rg = rng(sd + 99),
    g = new THREE.Group();
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const W = hex('#efe8d8'),
    RD = hex('#b5412f'),
    DK = hex('#3a3632'),
    WD = hex('#8a6744'),
    ST = hex('#56524d'),
    WIN = hex('#33414f'),
    LIT = [1.0, 0.86, 0.5],
    FOAM = hex('#f7f1e3');
  const flat = (x, z, y, lim) => Math.abs(f(x + 2, z) - y) + Math.abs(f(x, z + 2) - y) < lim;
  // ---- first find the good spots: the headland, the top, a low spot by the shore ----
  let head = null,
    top = null,
    low = null;
  for (let k = 0; k < 700; k++) {
    const x = (rg() * 2 - 1) * R * 1.1,
      z = (rg() * 2 - 1) * R * 1.1,
      y = f(x, z);
    if (y < 1.6) continue;
    const dd = Math.hypot(x, z);
    if (!top || y > top.y) top = { x, y, z };
    if (y > 2.5 && y < H * 0.5 + 3 && (!head || dd > head.d)) head = { x, y, z, d: dd };
    if (y < 3.6 && (!low || dd < low.d * 0.9 + rg() * 8)) low = { x, y, z, d: dd };
  }
  const ft = o.feat || 'none',
    feats = [],
    lamps = [],
    smokes = [],
    stacks = [],
    extra = [];
  // ---- a village: plan the houses before the ground is coloured, so fields can be laid around them ----
  let vill = null;
  if (ft === 'village' && low) {
    vill = { x: low.x, z: low.z, r: 30 + R * 0.14, h: [] };
    const want = 6 + Math.floor(rg() * 5);
    for (let k = 0; k < 260 && vill.h.length < want; k++) {
      const x = vill.x + (rg() * 2 - 1) * vill.r,
        z = vill.z + (rg() * 2 - 1) * vill.r,
        y = f(x, z);
      if (y < 1.7 || y > Math.max(9, H * 0.4) || !flat(x, z, y, 1.5)) continue;
      if (vill.h.some(q => Math.hypot(q.x - x, q.z - z) < 7.5)) continue;
      vill.h.push({ x, y, z });
    }
    if (vill.h.length) {
      let cx = 0,
        cz = 0;
      vill.h.forEach(q => {
        cx += q.x;
        cz += q.z;
      });
      vill.x = cx / vill.h.length;
      vill.z = cz / vill.h.length;
    }
  }
  // ---- a footpath from the shore up to whatever stands on the island ----
  const mainP =
    ft === 'lighthouse'
      ? head || top
      : ft === 'stones'
        ? head && H > 20
          ? head
          : top
        : ft === 'windmill'
          ? head || top
          : ft === 'ruin' || ft === 'village'
            ? top
            : null;
  let path = null;
  if (mainP && low && Math.hypot(mainP.x - low.x, mainP.z - low.z) > 12) {
    const mx = (mainP.x + low.x) / 2,
      mz = (mainP.z + low.z) / 2,
      L = Math.hypot(mainP.x - low.x, mainP.z - low.z),
      k = (rg() - 0.5) * 0.5;
    path = [
      [low.x, low.z],
      [mx - ((mainP.z - low.z) / L) * L * k, mz + ((mainP.x - low.x) / L) * L * k],
      [mainP.x, mainP.z]
    ];
  }
  const dSeg = (px, pz, a, b) => {
    const vx = b[0] - a[0],
      vz = b[1] - a[1],
      t = clamp(((px - a[0]) * vx + (pz - a[1]) * vz) / (vx * vx + vz * vz || 1), 0, 1);
    return Math.hypot(px - a[0] - vx * t, pz - a[1] - vz * t);
  };
  const pathC = mixc(pal.sand, pal.rock, 0.25),
    rj = rng(sd + 7);
  const col0 = (ny, y, mx, mz) => {
    const j = 0.955 + rj() * 0.09;
    if (f.lake && y < f.lake.L + 0.4 && Math.hypot(mx - f.lake.x, mz - f.lake.z) < f.lake.r * 1.25)
      return mul(mixc(pal.sand, pal.low, 0.4), 0.82 * j);
    if (y < -0.3) return mul(pal.sand, 0.62);
    if (y < 0.14) return FOAM;
    if (y < 0.5) return mul(pal.sand, 0.8 * j);
    if (y < 1.0) return mul(pal.sand, j);
    if (ny < 0.74) return mul(pal.rock, (Math.floor(y / 2.3) & 1 ? 0.86 : 1) * j);
    if (o.shape === 'volcano' && y > H * 0.42)
      return mul(mixc(pal.rock, [0.16, 0.13, 0.13], smooth(H * 0.42, H * 0.56, y)), j);
    if (false) {
      const d = Math.hypot(mx - vill.x, mz - vill.z);
      if (d < vill.r * 1.9) {
        const hh = hash2(Math.floor((mx + 900) / 8.5), Math.floor((mz + 900) / 8.5), sd);
        if (hh < 0.78) {
          const str = hh > 0.39;
          return mul(
            FIELDS[Math.floor((hh / 0.78) * FIELDS.length)],
            (Math.floor((str ? mx + mz * 0.3 : mz + mx * 0.3) / 1.8) & 1 ? 0.92 : 1.05) * j
          );
        }
      }
    }
    if (y < 1.9 && ny > 0.9) return mul(mixc(pal.sand, pal.low, 0.5), j);
    return mul(y > H * 0.6 ? pal.top : y > H * 0.28 ? pal.mid : pal.low, j);
  };
  const SNOW = hex('#f4f6f7'),
    GUANO = hex('#eeeae0'),
    snowy = H > 34 && o.pal !== 'sand' && o.pal !== 'dark' && o.shape !== 'volcano';
  const col = (ny, y, mx, mz) => {
    let c = col0(ny, y, mx, mz);
    if (y < 0.6) return c;
    // snow on the high tops
    if (snowy && y > H * 0.74 + 3 * fbm(mx * 0.08, mz * 0.08, sd + 3))
      c = ny > 0.55 ? SNOW : mixc(SNOW, pal.rock, 0.4);
    // birds have been whitening the cliffs for a long time
    else if (
      ny < 0.62 &&
      y > 4 &&
      (o.pal === 'rock' || o.pal === 'dark' || o.cliff > 0.3) &&
      Math.sin(mx * 1.9 + mz * 1.3 + fbm(mx * 0.2, mz * 0.2, sd) * 3) > 0.72 &&
      fbm(mx * 0.05, mz * 0.05, sd + 9) > 0
    )
      c = mixc(c, GUANO, 0.75);
    // wind-rippled dunes
    if (o.pal === 'sand' && y > 1.2 && y < H * 0.55 && ny > 0.85)
      c = mul(c, Math.sin(mx * 0.55 + mz * 0.22 + fbm(mx * 0.05, mz * 0.05, sd) * 4) > 0.2 ? 1.05 : 0.95);
    // light pools on the ridges and shadow sits in the hollows; everything pales a little with height
    const cv = f(mx, mz) * 4 - f(mx + 3, mz) - f(mx - 3, mz) - f(mx, mz + 3) - f(mx, mz - 3);
    const k = (1 + clamp(cv * 0.05, -0.2, 0.12)) * (0.94 + 0.12 * clamp(y / H, 0, 1));
    return mul(c, k);
  };
  // ---- the ground ----
  const hs = new Float32Array((N + 1) * (N + 1)),
    X = i => -ext + (2 * ext * i) / N;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) hs[j * (N + 1) + i] = f(X(i), X(j));
  const ref = [0, -4000, 0];
  {
    const W1 = N + 1,
      dx = (2 * ext) / N,
      gp = [],
      gc = [],
      gn = [],
      gi = [],
      id = new Int32Array(W1 * W1).fill(-1),
      H0 = (i, j) => hs[clamp(j, 0, N) * W1 + clamp(i, 0, N)];
    const keep = (i, j) => {
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) if (H0(i + p, j + q) > -1.7) return true;
      return false;
    };
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        if (!keep(i, j)) continue;
        const y = H0(i, j),
          nx = -(H0(i + 1, j) - H0(i - 1, j)) / (2 * dx),
          nz = -(H0(i, j + 1) - H0(i, j - 1)) / (2 * dx),
          nl = Math.hypot(nx, 1, nz);
        id[j * W1 + i] = gp.length / 3;
        gp.push(X(i), y, X(j));
        gn.push(nx / nl, 1 / nl, nz / nl);
        const c = col(1 / nl, y, X(i), X(j));
        gc.push(c[0], c[1], c[2]);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const A = id[j * W1 + i],
          B2 = id[j * W1 + i + 1],
          C = id[(j + 1) * W1 + i],
          Dd = id[(j + 1) * W1 + i + 1];
        if (A < 0 || B2 < 0 || C < 0 || Dd < 0) continue;
        if (
          hs[j * W1 + i] < -1.7 &&
          hs[j * W1 + i + 1] < -1.7 &&
          hs[(j + 1) * W1 + i] < -1.7 &&
          hs[(j + 1) * W1 + i + 1] < -1.7
        )
          continue;
        if ((i + j) & 1) gi.push(A, C, B2, B2, C, Dd);
        else gi.push(A, C, Dd, A, Dd, B2);
      }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    gg.setAttribute('normal', new THREE.Float32BufferAttribute(gn, 3));
    gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
    gg.setIndex(gi);
    gg.computeBoundingSphere();
    g.add(new THREE.Mesh(gg, groundMat));
    g.add(new THREE.Mesh(gg, inkMat));
  }
  // the patchwork of fields round a village: each one a crisp strip-ploughed plot with a gap of hedge between
  if (vill) {
    const CS = 8.5,
      HEDGE = mul(pal.tree2, 0.9),
      x0 = Math.floor((vill.x - vill.r * 1.9 + 900) / CS),
      x1 = Math.ceil((vill.x + vill.r * 1.9 + 900) / CS),
      z0 = Math.floor((vill.z - vill.r * 1.9 + 900) / CS),
      z1 = Math.ceil((vill.z + vill.r * 1.9 + 900) / CS);
    for (let cj = z0; cj <= z1; cj++)
      for (let ci = x0; ci <= x1; ci++) {
        const hh = hash2(ci, cj, sd);
        if (hh >= 0.78) continue;
        const cx = ci * CS - 900 + CS / 2,
          cz = cj * CS - 900 + CS / 2;
        if (Math.hypot(cx - vill.x, cz - vill.z) > vill.r * 1.9) continue;
        const cy = f(cx, cz);
        if (cy < 1.6 || cy > Math.max(10, H * 0.42) || !flat(cx, cz, cy, 2.2)) continue;
        if (vill.h.some(q => Math.hypot(q.x - cx, q.z - cz) < 6)) continue;
        const fc = FIELDS[Math.floor((hh / 0.78) * FIELDS.length)],
          along = hh > 0.39,
          n = 6,
          ins = 0.55,
          sz = CS / 2 - ins;
        for (let k = 0; k < n; k++) {
          const t0 = -sz + (2 * sz * k) / n,
            t1 = -sz + (2 * sz * (k + 1)) / n,
            cc = mul(fc, k % 2 ? 0.9 : 1.06);
          const P = (u, v) => {
            const x = cx + (along ? u : v),
              z = cz + (along ? v : u);
            return [x, f(x, z) + 0.12, z];
          };
          for (let q = 0; q < 3; q++) {
            const v0 = -sz + (2 * sz * q) / 3,
              v1 = -sz + (2 * sz * (q + 1)) / 3;
            G.tri(P(t0, v0), P(t1, v0), P(t1, v1), cc, [cx, -99, cz]);
            G.tri(P(t0, v0), P(t1, v1), P(t0, v1), cc, [cx, -99, cz]);
          }
        }
        if (hash2(ci, cj, sd + 1) < 0.5)
          for (let k = 0; k < 5; k++) {
            const t = -sz + (2 * sz * k) / 4,
              x = cx + (along ? t : -CS / 2),
              z = cz + (along ? -CS / 2 : t);
            G.frustum(x, f(x, z) - 0.2, z, 0.7, 0.5, 1.0, 6, HEDGE, { rot: hh * 9 + k });
          }
      }
  }
  // the footpath, a pale ribbon with stepping stones up the steep bits
  if (path) {
    const PW = 1.25;
    for (let seg = 0; seg < 2; seg++) {
      const A = path[seg],
        B2 = path[seg + 1],
        L = Math.hypot(B2[0] - A[0], B2[1] - A[1]),
        n = Math.max(2, Math.ceil(L / 1.8)),
        ux = (B2[0] - A[0]) / L,
        uz = (B2[1] - A[1]) / L,
        nx = -uz,
        nz = ux;
      for (let k = 0; k < n; k++) {
        const t0 = k / n,
          t1 = (k + 1) / n,
          w0 = Math.sin(k * 0.9) * 0.4,
          w1 = Math.sin((k + 1) * 0.9) * 0.4,
          p0 = [A[0] + (B2[0] - A[0]) * t0 + nx * w0, A[1] + (B2[1] - A[1]) * t0 + nz * w0],
          p1 = [A[0] + (B2[0] - A[0]) * t1 + nx * w1, A[1] + (B2[1] - A[1]) * t1 + nz * w1],
          Q = (p, s2) => {
            const x = p[0] + nx * PW * s2,
              z = p[1] + nz * PW * s2;
            return [x, f(x, z) + 0.1, z];
          };
        if (f(p0[0], p0[1]) < 0.8) continue;
        G.tri(Q(p0, -1), Q(p0, 1), Q(p1, 1), pathC, [p0[0], -99, p0[1]]);
        G.tri(Q(p0, -1), Q(p1, 1), Q(p1, -1), pathC, [p0[0], -99, p0[1]]);
        if (Math.abs(f(p1[0], p1[1]) - f(p0[0], p0[1])) > 0.9 && k % 2 === 0)
          G.frustum(p0[0], f(p0[0], p0[1]) - 0.1, p0[1], 0.7, 0.6, 0.3, 6, mul(pal.rock, 1.15), {
            sx: 1.4,
            ry: Math.atan2(nz, nx)
          });
      }
    }
  }
  if (f.lake) {
    const L = f.lake,
      n = 28,
      WA = hex('#3b87ad'),
      WB = hex('#7cc0cf');
    for (let k = 0; k < n; k++) {
      const t = (k / n) * TAU,
        t2 = ((k + 1) / n) * TAU,
        P = (r, a, dy) => [L.x + Math.cos(a) * r, L.L + dy, L.z + Math.sin(a) * r];
      G.tri(P(0, 0, 0), P(L.r, t, 0), P(L.r, t2, 0), WA, [L.x, L.L - 5, L.z]);
      G.tri(P(L.r, t, 0.02), P(L.r * 0.88, t, 0.02), P(L.r * 0.88, t2, 0.02), WB, [L.x, L.L - 5, L.z]);
    }
  }
  // a lit window: a dark pane by day (in the main mesh) and a warm one laid over it that only shows at night
  const pane = (x, y, z, w, h, ry, out) => {
    const ox = Math.cos(ry + Math.PI / 2) * out,
      oz = Math.sin(ry + Math.PI / 2) * out;
    G.box(x + ox, y, z + oz, w, h, 0.12, WIN, ry);
    GL.box(x + ox * 1.04, y, z + oz * 1.04, w * 0.86, h * 0.86, 0.14, LIT, ry);
  };
  const house = (p, big) => {
    const ry = Math.atan2(p.z, p.x) + Math.PI / 2 + (rg() - 0.5) * 0.5,
      w = (big ? 6.5 : 4.2) + rg() * 1.4,
      d = (big ? 4.8 : 3.6) + rg() * 0.8,
      h = (big ? 3.6 : 2.5) + rg() * 0.7,
      y = p.y - 0.5,
      wall = WALLS[Math.floor(rg() * WALLS.length)],
      roof = ROOFS[Math.floor(rg() * ROOFS.length)];
    G.box(p.x, y, p.z, w, h, d, wall, ry);
    G.frustum(p.x, y + h, p.z, Math.SQRT1_2 * 1.12, Math.SQRT1_2 * 0.22, h * 0.62 + 0.6, 4, roof, {
      sx: w,
      sz: d,
      ry,
      rot: Math.PI / 4
    });
    const fx = Math.cos(ry + Math.PI / 2),
      fz = Math.sin(ry + Math.PI / 2),
      sx2 = Math.cos(ry),
      sz2 = Math.sin(ry);
    G.box(p.x + fx * d * 0.5, y, p.z + fz * d * 0.5, 0.9, 1.7, 0.14, WD, ry); // door
    for (const q of [-1, 1]) {
      pane(p.x + sx2 * w * 0.3 * q, y + h * 0.42, p.z + sz2 * w * 0.3 * q, 0.8, 0.8, ry, d * 0.5);
      pane(p.x + sx2 * w * 0.3 * q, y + h * 0.42, p.z + sz2 * w * 0.3 * q, 0.8, 0.8, ry, -d * 0.5);
    }
    if (rg() < 0.6) {
      const cx = p.x + sx2 * w * 0.25,
        cz = p.z + sz2 * w * 0.25;
      G.box(cx, y + h + 0.3, cz, 0.6, 1.6, 0.6, DK, ry);
      smokes.push({ x: cx, y: y + h + 2, z: cz, s: 0.5, h: 7, n: 4, c: 0xd9d6cf });
    }
    feats.push(p);
  };
  if (ft === 'lighthouse' && (head || top)) {
    const p = head || top,
      y = p.y - 0.6;
    feats.push(p);
    G.frustum(p.x, y, p.z, 3.3, 3.1, 0.9, 8, ST);
    G.frustum(p.x, y + 0.9, p.z, 2.6, 1.7, 10, 10, W);
    G.frustum(p.x, y + 2.6, p.z, 2.47, 2.26, 1.8, 10, RD);
    G.frustum(p.x, y + 6.6, p.z, 2.06, 1.86, 1.8, 10, RD);
    G.frustum(p.x, y + 10.9, p.z, 2.5, 2.5, 0.3, 10, DK);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      G.box(p.x + Math.cos(a) * 2.4, y + 11.2, p.z + Math.sin(a) * 2.4, 0.1, 0.9, 0.1, DK, 0);
    }
    G.frustum(p.x, y + 12.0, p.z, 2.45, 2.45, 0.1, 10, DK);
    G.frustum(p.x, y + 11.2, p.z, 1.25, 1.25, 1.9, 8, hex('#ffe9a8'));
    G.frustum(p.x, y + 13.1, p.z, 1.9, 0.25, 1.5, 8, RD);
    G.frustum(p.x, y + 14.6, p.z, 0.12, 0.12, 0.9, 4, DK);
    const da = Math.atan2(-p.z, -p.x);
    G.box(p.x + Math.cos(da) * 2.5, y + 0.9, p.z + Math.sin(da) * 2.5, 0.9, 1.9, 0.3, WD, da + Math.PI / 2);
    pane(p.x, y + 5.2, p.z, 0.6, 0.9, da + Math.PI / 2, 2.15);
    pane(p.x, y + 8.6, p.z, 0.6, 0.9, da + Math.PI / 2, 1.9);
    const kx = p.x + Math.cos(da) * 7,
      kz = p.z + Math.sin(da) * 7,
      ky = f(kx, kz);
    if (ky > 1.2) house({ x: kx, y: ky, z: kz }, false);
    lamps.push([p.x, y + 12.2, p.z]);
    extra.push({ t: 'beam', x: p.x, y: y + 12.2, z: p.z });
  }
  if ((ft === 'hut' || ft === 'hut+jetty') && low) house(low, false);
  if (vill) {
    vill.h.forEach((p, k) => house(p, false));
    // the church, a little apart and a little higher, with a spire and a lit clock
    for (let k = 0; k < 80; k++) {
      const x = vill.x + (rg() * 2 - 1) * vill.r * 1.2,
        z = vill.z + (rg() * 2 - 1) * vill.r * 1.2,
        y = f(x, z);
      if (y < 2.5 || !flat(x, z, y, 1.6) || vill.h.some(q => Math.hypot(q.x - x, q.z - z) < 10)) continue;
      const ry = rg() * TAU,
        y0 = y - 0.5;
      G.box(x, y0, z, 5, 4.4, 9, W, ry);
      G.frustum(x, y0 + 4.4, z, Math.SQRT1_2 * 1.1, Math.SQRT1_2 * 0.12, 2.6, 4, ROOFS[2], {
        sx: 5,
        sz: 9,
        ry,
        rot: Math.PI / 4
      });
      const tx = x + Math.cos(ry + Math.PI / 2) * 5.6,
        tz = z + Math.sin(ry + Math.PI / 2) * 5.6;
      G.box(tx, y0, tz, 3.2, 8.5, 3.2, W, ry);
      G.frustum(tx, y0 + 8.5, tz, Math.SQRT1_2 * 1.15, 0, 6.5, 4, ROOFS[2], {
        sx: 3.2,
        sz: 3.2,
        ry,
        rot: Math.PI / 4
      });
      G.box(tx, y0 + 15, tz, 0.12, 1.2, 0.12, DK, ry);
      G.box(tx, y0 + 15.7, tz, 0.7, 0.12, 0.12, DK, ry);
      pane(tx, y0 + 6.2, tz, 1.1, 1.1, ry, 1.62);
      pane(tx, y0 + 6.2, tz, 1.1, 1.1, ry + Math.PI / 2, 1.62);
      feats.push({ x, y, z });
      feats.push({ x: tx, y, z: tz });
      break;
    }
  }
  // a pier, with a lamp at the end and boats tied alongside
  if (ft === 'jetty' || ft === 'hut+jetty' || vill) {
    const p = vill ? { x: vill.x, z: vill.z } : low || top;
    if (p) {
      const a = Math.atan2(p.z, p.x) || 0;
      let r = Math.hypot(p.x, p.z);
      while (r < R * 1.4 && f(Math.cos(a) * r, Math.sin(a) * r) > 0.5) r += 1.5;
      const n = vill ? 10 : 7;
      for (let k = 0; k < n; k++) {
        const rr = r - 3 + k * 2.6,
          x = Math.cos(a) * rr,
          z = Math.sin(a) * rr;
        G.box(x, 1.0, z, 2.5, 0.22, 2.4, WD, a);
        if (k % 2 === 0) {
          G.box(x - Math.sin(a) * 1.1, -3, z + Math.cos(a) * 1.1, 0.3, 4.6, 0.3, DK, a);
          G.box(x + Math.sin(a) * 1.1, -3, z - Math.cos(a) * 1.1, 0.3, 4.6, 0.3, DK, a);
        }
      }
      const ex = Math.cos(a) * (r - 3 + (n - 1) * 2.6),
        ez = Math.sin(a) * (r - 3 + (n - 1) * 2.6);
      G.box(ex, 1.2, ez, 0.14, 2.6, 0.14, DK, a);
      G.frustum(ex, 3.8, ez, 0.28, 0.2, 0.4, 6, hex('#ffe9a8'));
      lamps.push([ex, 4.0, ez, 0.35]);
      const BC = [hex('#2f5f7a'), hex('#b5412f'), hex('#3d6b4a'), hex('#e9e2d0')];
      for (let k = 0; k < (vill ? 3 : 1); k++) {
        const rr = r + 2 + k * 5.5,
          sdx = (k % 2 ? 1 : -1) * 2.6,
          x = Math.cos(a) * rr - Math.sin(a) * sdx,
          z = Math.sin(a) * rr + Math.cos(a) * sdx,
          bc = BC[Math.floor(rg() * BC.length)];
        G.frustum(x, -0.25, z, 0.62, 1.0, 0.75, 7, bc, { sx: 2.2, sz: 0.9, ry: a });
        G.frustum(x, 0.5, z, 0.98, 0.9, 0.1, 7, WD, { sx: 2.2, sz: 0.9, ry: a });
        if (k !== 1) G.frustum(x, 0.5, z, 0.06, 0.04, 3.4, 4, DK);
      }
    }
  }
  if (ft === 'stones' && (top || head)) {
    const p = head && H > 20 ? head : top;
    feats.push(p);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + rg() * 0.2,
        x = p.x + Math.cos(a) * 6.5,
        z = p.z + Math.sin(a) * 6.5,
        y = f(x, z);
      if (y < 0.5) continue;
      G.box(x, y - 0.6, z, 1.1 + rg() * 0.5, 3.4 + rg() * 2.6, 0.7, ST, a + rg() * 0.4);
      if (k % 3 === 0 && k < 6) {
        const a2 = ((k + 1) / 8) * TAU,
          x2 = p.x + Math.cos(a2) * 6.5,
          z2 = p.z + Math.sin(a2) * 6.5;
        G.box(
          (x + x2) / 2,
          Math.max(y, f(x2, z2)) + 3.2,
          (z + z2) / 2,
          5.4,
          0.7,
          0.9,
          ST,
          Math.atan2(z2 - z, x2 - x)
        );
      }
    }
    G.box(p.x, p.y - 0.4, p.z, 2.4, 1.1, 1.4, mul(ST, 0.8), rg() * TAU);
  }
  if (ft === 'windmill' && mainP) {
    const p = mainP,
      y = p.y - 0.6,
      da = Math.atan2(p.z, p.x);
    feats.push(p);
    G.frustum(p.x, y, p.z, 3.0, 1.9, 9.5, 8, W);
    G.frustum(p.x, y + 9.5, p.z, 2.2, 0.3, 2.4, 8, ROOFS[3]);
    G.box(p.x - Math.cos(da) * 2.9, y, p.z - Math.sin(da) * 2.9, 1, 1.9, 0.3, WD, da + Math.PI / 2);
    pane(p.x, y + 5.5, p.z, 0.7, 0.9, da + Math.PI / 2, -2.35);
    extra.push({ t: 'mill', x: p.x + Math.cos(da) * 2.6, y: y + 9.2, z: p.z + Math.sin(da) * 2.6, a: da });
  }
  if (ft === 'ruin' && top) {
    const p = top,
      y = p.y - 0.8;
    feats.push(p);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU,
        hh = k < 3 ? 1 + rg() * 1.5 : 3 + rg() * 8;
      G.box(
        p.x + Math.cos(a) * 4,
        y,
        p.z + Math.sin(a) * 4,
        2.7,
        hh,
        1.1,
        mul(ST, 0.9 + rg() * 0.25),
        a + Math.PI / 2
      );
    }
    for (let k = 0; k < 6; k++) {
      const a = rg() * TAU,
        d = 6 + rg() * 6,
        x = p.x + Math.cos(a) * d,
        z = p.z + Math.sin(a) * d,
        yy = f(x, z);
      if (yy > 1) G.box(x, yy - 0.3, z, 1.3, 0.8 + rg() * 0.6, 0.9, ST, rg() * TAU);
    }
  }
  if (o.shape === 'volcano') {
    const cy = f(0, 0);
    extra.push({ t: 'lava', x: 0, y: cy + 0.6, z: 0, r: R * 0.11 });
    smokes.push({ x: 0, y: cy + 2, z: 0, s: R * 0.07, h: H * 1.2 + 30, n: 11, c: 0x8a8688 });
  }
  // ---- sea stacks, and sometimes an arch you can sail through, off the rockier islands ----
  if (o.cliff > 0.25 || o.pal === 'rock' || o.pal === 'dark' || rg() < 0.25) {
    const n = 1 + Math.floor(rg() * 3);
    for (let k = 0; k < n; k++) {
      const a = rg() * TAU;
      let r = R * 0.85;
      while (r < R * 1.5 && f(Math.cos(a) * r, Math.sin(a) * r) > -2.5) r += 2;
      r += 7 + rg() * 14;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        sr = 2.6 + rg() * 3.2,
        arch = rg() < 0.4;
      let hh = Math.min(H * 0.9 + 6, 9 + rg() * 16);
      if (arch) hh = Math.max(hh, 15);
      const stack = (sx, sz, rr, h2) => {
        G.frustum(sx, -3.5, sz, rr * 1.3, rr * 0.78, h2 + 3.5, 6, pal.rock, {
          rot: rg() * TAU,
          sx: 1 + rg() * 0.25
        });
        G.frustum(sx, -3.5, sz, rr * 1.36, rr * 1.22, 3.9, 6, mul(pal.rock, 0.6), { rot: rg() * TAU });
        G.frustum(sx, h2, sz, rr * 0.8, rr * 0.3, 0.9, 6, pal.low, { rot: rg() * TAU });
        stacks.push({ x: sx, z: sz, r: rr * 1.2 });
      };
      stack(x, z, sr, hh);
      if (arch) {
        const d = 11.5 + sr,
          x2 = x - Math.sin(a) * d,
          z2 = z + Math.cos(a) * d;
        stack(x2, z2, sr * 0.85, hh);
        G.box(
          (x + x2) / 2,
          hh - 3.2,
          (z + z2) / 2,
          d + sr * 1.3,
          3.4,
          sr * 1.35,
          pal.rock,
          Math.atan2(z2 - z, x2 - x)
        );
        G.box(
          (x + x2) / 2,
          hh + 0.2,
          (z + z2) / 2,
          d + sr,
          0.6,
          sr * 1.1,
          pal.low,
          Math.atan2(z2 - z, x2 - x)
        );
      }
    }
  }
  // ---- things that grow and lie about ----
  const LMS = [],
    inVill = (x, z) => vill && Math.hypot(x - vill.x, z - vill.z) < vill.r * 1.9,
    near = (x, z, d) =>
      feats.some(q => Math.hypot(q.x - x, q.z - z) < d) ||
      LMS.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 1.5);
  // ---- landmarks: sort the island into places (beach, flat ground, summit, cliff, shallows), then pick ones that suit it ----
  {
    const nL = o.lm === undefined ? 10 : o.lm;
    if (nL > 0) {
      const lr = rng(sd * 31 + (o.lmSeed | 0) * 977 + 5),
        pool = { shore: [], flat: [], high: [], steep: [], off: [] };
      for (let k = 0; k < 1800; k++) {
        const x = (lr() * 2 - 1) * R * 1.45,
          z = (lr() * 2 - 1) * R * 1.45,
          y = f(x, z),
          gg = Math.abs(f(x + 1.5, z) - y) + Math.abs(f(x, z + 1.5) - y);
        if (y < -0.8 && y > -3.2) pool.off.push([x, y, z]);
        else if (y > 0.25 && y < 1.4 && gg < 1.3) pool.shore.push([x, y, z]);
        else if (y > 1.5 && y < Math.max(8, H * 0.6) && gg < 0.9) pool.flat.push([x, y, z]);
        if (y > Math.max(4, H * 0.62) && gg < 1.8) pool.high.push([x, y, z]);
        if (gg > 3 && y > 6) pool.steep.push([x, y, z]);
      }
      const fits = LMK.filter(L => L.pals.includes(o.pal) && pool[L.place].length && (!L.req || L.req(o))),
        used = {};
      const clear = (x, z, r) =>
        !feats.some(q => Math.hypot(q.x - x, q.z - z) < r + 6) &&
        !LMS.some(q => Math.hypot(q.x - x, q.z - z) < r + q.r + 1) &&
        !(path && Math.min(dSeg(x, z, path[0], path[1]), dSeg(x, z, path[1], path[2])) < r + 1.5) &&
        !(vill && Math.hypot(x - vill.x, z - vill.z) < vill.r * 1.05 + r) &&
        !(f.lake && Math.hypot(x - f.lake.x, z - f.lake.z) < f.lake.r * 1.2 + r);
      let tries = 0;
      while (LMS.length < nL && tries++ < nL * 12 && fits.length) {
        let tot = 0;
        const ws = fits.map(L => {
          const w = L.w / (1 + (used[L.id] || 0) * 4);
          tot += w;
          return w;
        });
        let pk = lr() * tot,
          L = fits[0];
        for (let i = 0; i < fits.length; i++) {
          pk -= ws[i];
          if (pk <= 0) {
            L = fits[i];
            break;
          }
        }
        const P = pool[L.place];
        let spot = null;
        for (let t = 0; t < 30; t++) {
          const q = P[Math.floor(lr() * P.length)];
          if (clear(q[0], q[2], L.r)) {
            spot = q;
            break;
          }
        }
        if (!spot) continue;
        const res = L.b({
          G,
          GL,
          x: spot[0],
          y: spot[1],
          z: spot[2],
          a: Math.atan2(spot[2], spot[0]),
          rg: lr,
          f,
          pal,
          lamps,
          smokes,
          extra,
          R,
          H
        });
        if (res === false) continue;
        used[L.id] = (used[L.id] || 0) + 1;
        LMS.push({
          x: res && res.x !== undefined ? res.x : spot[0],
          z: res && res.z !== undefined ? res.z : spot[2],
          r: L.r,
          name: L.name,
          id: L.id
        });
      }
    }
  }
  // trees grow in woods with clearings between; every tree a slightly different green, and some islands have turned to autumn
  const GT = new Geo();
  GT.b = [];
  GT.base = 0;
  {
    const t0 = GT.tri.bind(GT);
    GT.tri = (A, B, C, cl, rf) => {
      t0(A, B, C, cl, rf);
      GT.b.push(GT.base, GT.base, GT.base);
    };
  }
  const AUT = [hex('#d9822b'), hex('#c4502a'), hex('#e0b43a'), hex('#9a5a2c'), hex('#7d9a3e')],
    autumn = o.pal === 'green' && hash2(sd, 7, 3) < 0.3;
  const treeCol = () => {
    if (autumn && rg() < 0.8) return AUT[Math.floor(rg() * AUT.length)];
    const b0 = rg() < 0.5 ? pal.tree : pal.tree2,
      k = 0.86 + rg() * 0.28,
      w = rg() * 0.15;
    return [b0[0] * k * (1 - w) + 0.6 * w * b0[1], b0[1] * k, b0[2] * k * (1 - w)];
  };
  const nT = Math.round((o.trees || 0) * R * 0.9);
  let tries = 0,
    placed = 0;
  while (placed < nT && tries++ < nT * 24) {
    const x = (rg() * 2 - 1) * R * 1.05,
      z = (rg() * 2 - 1) * R * 1.05,
      y = f(x, z);
    if (y < 1.5 || y > Math.max(6, H * 0.72)) continue;
    if (!flat(x, z, y, 3.2) || near(x, z, 8) || (inVill(x, z) && rg() < 0.85)) continue;
    if (path && Math.min(dSeg(x, z, path[0], path[1]), dSeg(x, z, path[1], path[2])) < 3.5) continue;
    if (fbm(x * 0.022, z * 0.022, sd + 50) < -0.04 && rg() < 0.88) continue;
    if (f.lake && Math.hypot(x - f.lake.x, z - f.lake.z) < f.lake.r * 1.2) continue;
    GT.base = y - 0.3;
    const s = 0.8 + rg() * 0.7,
      c1 = treeCol();
    if (o.pal === 'sand' && rg() < 0.7) {
      const la = rg() * TAU,
        lx = Math.cos(la) * 0.42 * s,
        lz = Math.sin(la) * 0.42 * s;
      let tx = x,
        tz = z;
      for (let q = 0; q < 4; q++) {
        GT.frustum(tx, y - 0.3 + q * 1.35 * s, tz, 0.24 * s, 0.2 * s, 1.45 * s, 5, WD);
        tx += lx * (q + 1) * 0.5;
        tz += lz * (q + 1) * 0.5;
      }
      const ty = y - 0.3 + 5.4 * s,
        pc = [c1[0] * 1.3, c1[1] * 1.35, c1[2] * 1.1];
      for (let q = 0; q < 7; q++) {
        const a = (q / 7) * TAU + rg() * 0.3,
          dx = Math.cos(a),
          dz = Math.sin(a),
          L = 2.7 * s;
        GT.tri(
          [tx, ty, tz],
          [tx + dx * L - dz * 0.55 * s, ty - 1.0 * s, tz + dz * L + dx * 0.55 * s],
          [tx + dx * L + dz * 0.55 * s, ty - 1.0 * s, tz + dz * L - dx * 0.55 * s],
          pc,
          [tx, ty - 9, tz]
        );
        GT.tri(
          [tx, ty + 0.5 * s, tz],
          [tx + dx * L * 0.55, ty + 0.35 * s, tz + dz * L * 0.55],
          [tx + dx * L, ty - 1.0 * s, tz + dz * L],
          mul(pc, 0.85),
          [tx, ty - 9, tz]
        );
      }
    } else if ((o.pal === 'green' || o.pal === 'sand') && rg() < 0.4) {
      const lc = [c1[0] * 1.25 + 0.03, c1[1] * 1.22 + 0.04, c1[2] * 1.05];
      GT.frustum(x, y - 0.3, z, 0.3 * s, 0.2 * s, 2.3 * s, 5, WD);
      GT.frustum(x, y + 1.7 * s, z, 1.2 * s, 2.3 * s, 1.5 * s, 6, lc, {
        rot: rg() * TAU,
        sx: 1 + rg() * 0.25
      });
      GT.frustum(x, y + 3.2 * s, z, 2.3 * s, 0.9 * s, 1.9 * s, 6, lc, {
        rot: rg() * TAU,
        sx: 1 + rg() * 0.25
      });
    } else if ((o.pal === 'green' || o.pal === 'snow') && rg() < 0.22) {
      const BW = hex('#e9e4da'),
        BL = autumn ? AUT[Math.floor(rg() * AUT.length)] : mul(hex('#9cc35a'), 0.9 + rg() * 0.2);
      GT.frustum(x, y - 0.3, z, 0.18 * s, 0.12 * s, 4.2 * s, 5, BW);
      for (let q = 0; q < 3; q++)
        GT.box(x, y + 0.8 * s + q * 1.1 * s, z, 0.3 * s, 0.12 * s, 0.3 * s, LC.dk, rg() * TAU);
      GT.frustum(x, y + 2.2 * s, z, 0.7 * s, 1.3 * s, 1.2 * s, 7, BL, { rot: rg() * TAU, sx: 0.9 });
      GT.frustum(x, y + 3.4 * s, z, 1.3 * s, 0.2 * s, 2.0 * s, 7, BL, { rot: rg() * TAU, sx: 0.9 });
    } else {
      GT.frustum(x, y - 0.3, z, 0.28 * s, 0.2 * s, 1.6 * s, 5, WD);
      GT.frustum(x, y + 1.1 * s, z, 2.1 * s, 0, 3.2 * s, 6, c1, { rot: rg() * TAU });
      GT.frustum(x, y + 2.7 * s, z, 1.6 * s, 0, 2.8 * s, 6, c1, { rot: rg() * TAU });
      GT.frustum(x, y + 4.3 * s, z, 1.05 * s, 0, 2.3 * s, 6, c1, { rot: rg() * TAU });
    }
    placed++;
  }
  const scatter = (n, fn) => {
    for (let k = 0; k < n; k++) {
      const x = (rg() * 2 - 1) * R * 1.05,
        z = (rg() * 2 - 1) * R * 1.05,
        y = f(x, z);
      if (y > 0.7 && !near(x, z, 4.5)) fn(x, y, z);
    }
  };
  scatter(Math.round(R * 0.3 * (o.trees > 0 ? 1 : 0.3)), (x, y, z) => {
    if (y > 1.3 && y < H * 0.65 && flat(x, z, y, 2.5) && !inVill(x, z)) {
      const s = 0.6 + rg() * 0.7;
      G.frustum(x, y - 0.2, z, 1.15 * s, 0.5 * s, 0.95 * s, 5, mul(pal.tree2, 1.15), {
        rot: rg() * TAU,
        sx: 1 + rg() * 0.4
      });
    }
  });
  scatter(Math.round(R * 0.16), (x, y, z) => {
    const s = 0.5 + rg() * 1.1;
    G.frustum(x, y - 0.45, z, 0.95 * s, 0.45 * s, 0.95 * s, 5, mul(pal.rock, 0.9 + rg() * 0.3), {
      rot: rg() * TAU,
      sx: 1 + rg() * 0.5
    });
  });
  if (o.pal === 'green' || o.pal === 'sand') {
    const FC = [hex('#f2d24a'), hex('#f7f3ea'), hex('#e88aa8'), hex('#b79ae0')];
    scatter(Math.round(R * 0.7), (x, y, z) => {
      if (y > 1.3 && y < H * 0.5 && flat(x, z, y, 1.6)) {
        const c = FC[Math.floor(rg() * FC.length)],
          a = rg() * TAU;
        G.tri(
          [x + Math.cos(a) * 0.4, y + 0.3, z + Math.sin(a) * 0.4],
          [x + Math.cos(a + 2.1) * 0.4, y + 0.3, z + Math.sin(a + 2.1) * 0.4],
          [x + Math.cos(a + 4.2) * 0.4, y + 0.34, z + Math.sin(a + 4.2) * 0.4],
          c,
          [x, -99, z]
        );
      }
    });
  }
  // ---- put it together: the ground, then the parts that move or glow ----
  // grass tufts that bend in the wind
  if (o.pal === 'green' || o.pal === 'sand' || o.pal === 'rock') {
    const GC = [mul(pal.low, 1.18), mul(pal.low, 0.9), mul(pal.mid, 1.1)];
    scatter(Math.round(R * 1.6), (x, y, z) => {
      if (y < 1.2 || y > H * 0.6 || !flat(x, z, y, 1.8)) return;
      GT.base = y - 0.1;
      const c = GC[Math.floor(rg() * 3)],
        h = 0.5 + rg() * 0.6;
      for (let k = 0; k < 3; k++) {
        const a = rg() * TAU,
          lx = Math.cos(a) * 0.35,
          lz = Math.sin(a) * 0.35;
        GT.tri(
          [x - lz * 0.4, y - 0.05, z + lx * 0.4],
          [x + lz * 0.4, y - 0.05, z - lx * 0.4],
          [x + lx, y + h, z + lz],
          c,
          null
        );
      }
    });
  }
  // flower meadows, in patches
  if (o.pal === 'green') {
    const FC = [hex('#f2d24a'), hex('#f7f3ea'), hex('#e88aa8'), hex('#b79ae0'), hex('#e8603a')];
    scatter(Math.round(R * 1.4), (x, y, z) => {
      if (y < 1.3 || y > H * 0.55 || !flat(x, z, y, 1.6) || fbm(x * 0.04, z * 0.04, sd + 70) < 0.12) return;
      const c = FC[Math.floor(hash2(Math.floor(x / 9), Math.floor(z / 9), sd) * FC.length)],
        a = rg() * TAU;
      G.tri(
        [x + Math.cos(a) * 0.35, y + 0.28, z + Math.sin(a) * 0.35],
        [x + Math.cos(a + 2.1) * 0.35, y + 0.28, z + Math.sin(a + 2.1) * 0.35],
        [x + Math.cos(a + 4.2) * 0.35, y + 0.32, z + Math.sin(a + 4.2) * 0.35],
        c,
        [x, -99, z]
      );
    });
  }
  // the shore: pebbles, a line of weed left by the tide, driftwood, and boulders in the surf off the rockier coasts
  {
    const PB = [hex('#b9b3a7'), hex('#d8d2c4'), hex('#8f897f')],
      WEED = hex('#4a5230'),
      DWD = hex('#a8998a');
    scatter(Math.round(R * 0.7), (x, y, z) => {
      if (y > 1.0) return;
      const r = 0.12 + rg() * 0.25;
      G.frustum(x, y - 0.12, z, r, r * 0.6, r * 0.9, 5, PB[Math.floor(rg() * 3)], {
        rot: rg() * TAU,
        sx: 1 + rg() * 0.5
      });
    });
    for (let k = 0; k < Math.round(R * 1.2); k++) {
      const a = rg() * TAU;
      let r = R * 0.4;
      while (r < R * 1.5 && f(Math.cos(a) * r, Math.sin(a) * r) > 0.3) r += 0.8;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        y = f(x, z);
      if (y < 0.1 || y > 0.45) continue;
      const b0 = rg() * TAU;
      G.tri(
        [x + Math.cos(b0) * 0.5, y + 0.06, z + Math.sin(b0) * 0.5],
        [x + Math.cos(b0 + 2.4) * 0.4, y + 0.06, z + Math.sin(b0 + 2.4) * 0.4],
        [x + Math.cos(b0 + 4.1) * 0.45, y + 0.06, z + Math.sin(b0 + 4.1) * 0.45],
        WEED,
        [x, -99, z]
      );
    }
    scatter(Math.round(R * 0.1) + 1, (x, y, z) => {
      if (y > 1.1) return;
      const a = rg() * TAU,
        L = 1.6 + rg() * 2.4;
      limb(
        G,
        [x - (Math.cos(a) * L) / 2, y + 0.12, z - (Math.sin(a) * L) / 2],
        [x + (Math.cos(a) * L) / 2, y + 0.16, z + (Math.sin(a) * L) / 2],
        0.17,
        0.12,
        DWD,
        5
      );
      if (rg() < 0.5)
        limb(
          G,
          [x, y + 0.15, z],
          [x + Math.cos(a + 1.2) * 0.9, y + 0.5, z + Math.sin(a + 1.2) * 0.9],
          0.07,
          0.03,
          DWD
        );
    });
    if (o.pal === 'rock' || o.pal === 'dark' || o.pal === 'snow' || o.cliff > 0.25) {
      for (let k = 0; k < Math.round(R * 0.14); k++) {
        const a = rg() * TAU;
        let r = R * 0.5;
        while (r < R * 1.6 && f(Math.cos(a) * r, Math.sin(a) * r) > -0.4) r += 1;
        r += rg() * 6;
        const x = Math.cos(a) * r,
          z = Math.sin(a) * r,
          y = f(x, z);
        if (y < -3) continue;
        const rr = 0.8 + rg() * 1.6;
        G.frustum(
          x,
          y - 0.5,
          z,
          rr * 1.2,
          rr * 0.55,
          rr + 0.8 - y * 0.6,
          6,
          mul(pal.rock, 0.75 + rg() * 0.2),
          { rot: rg() * TAU, sx: 1 + rg() * 0.4 }
        );
      }
    }
  }
  // rock outcrops breaking through the slopes
  scatter(Math.round(R * 0.14), (x, y, z) => {
    if (y < 3) return;
    const gg = Math.abs(f(x + 1.5, z) - y) + Math.abs(f(x, z + 1.5) - y);
    if (gg < 1.2 || gg > 3.5) return;
    for (let q = 0; q < 2 + Math.floor(rg() * 2); q++) {
      const r = 0.7 + rg() * 1.3;
      G.frustum(
        x + (rg() - 0.5) * 2,
        y - 0.6,
        z + (rg() - 0.5) * 2,
        r,
        r * 0.35,
        r * 1.4,
        5,
        mul(pal.rock, 0.85 + rg() * 0.3),
        { rot: rg() * TAU, sx: 1 + rg() * 0.4 }
      );
    }
  });
  // dry-stone walls running across the green islands
  if (o.pal === 'green' || (o.pal === 'rock' && rg() < 0.5)) {
    const SW = mul(LC.st, 0.95);
    for (let w = 0; w < 2 + Math.floor(rg() * 3); w++) {
      let x = (rg() * 2 - 1) * R * 0.6,
        z = (rg() * 2 - 1) * R * 0.6,
        a = rg() * TAU;
      if (f(x, z) < 1.6) continue;
      for (let k = 0; k < 26; k++) {
        const y = f(x, z);
        if (
          y < 1.4 ||
          y > H * 0.65 ||
          near(x, z, 3) ||
          (f.lake && Math.hypot(x - f.lake.x, z - f.lake.z) < f.lake.r * 1.3)
        )
          break;
        G.box(x, y - 0.35, z, 1.7, 0.95, 0.55, mul(SW, 0.9 + rg() * 0.2), a);
        a += (rg() - 0.5) * 0.25;
        x += Math.cos(a) * 1.6;
        z += Math.sin(a) * 1.6;
      }
    }
  }
  // reeds and lily pads round the lake
  if (f.lake) {
    const L = f.lake,
      RD = hex('#7d8a3e'),
      RD2 = hex('#a39257'),
      PAD = hex('#4f8a3c'),
      PINK = hex('#f1b6c8');
    for (let k = 0; k < Math.round(L.r * 2.2); k++) {
      const a = rg() * TAU,
        r = L.r * (0.9 + rg() * 0.22),
        x = L.x + Math.cos(a) * r,
        z = L.z + Math.sin(a) * r;
      GT.base = L.L - 0.2;
      for (let q = 0; q < 4; q++) {
        const qx = x + (rg() - 0.5) * 0.8,
          qz = z + (rg() - 0.5) * 0.8,
          h = 1 + rg() * 1.2;
        limb(
          GT,
          [qx, L.L - 0.2, qz],
          [qx + (rg() - 0.5) * 0.3, L.L + h, qz + (rg() - 0.5) * 0.3],
          0.04,
          0.01,
          rg() < 0.5 ? RD : RD2,
          3
        );
      }
    }
    for (let k = 0; k < Math.round(L.r * 0.9); k++) {
      const a = rg() * TAU,
        r = L.r * (0.35 + rg() * 0.5),
        x = L.x + Math.cos(a) * r,
        z = L.z + Math.sin(a) * r,
        pr = 0.4 + rg() * 0.4;
      G.frustum(x, L.L + 0.03, z, pr, pr, 0.02, 7, PAD, { rot: rg() * TAU });
      if (rg() < 0.3) G.frustum(x, L.L + 0.05, z, 0.16, 0.05, 0.14, 5, PINK);
    }
  }
  // lava running down from the crater, in three tongues
  const LV = new Geo();
  if (o.shape === 'volcano') {
    const C1 = [1, 0.42, 0.12],
      C2 = [0.85, 0.22, 0.08],
      C3 = [0.25, 0.12, 0.1];
    for (let t = 0; t < 3; t++) {
      const a0 = (t / 3) * TAU + rg() * 1.2;
      let p = [Math.cos(a0) * R * 0.2, Math.sin(a0) * R * 0.2];
      for (let q = 0; q < 40 && f(p[0], p[1]) < f(p[0] * 1.04, p[1] * 1.04); q++)
        p = [p[0] * 1.03, p[1] * 1.03];
      const pts = [];
      for (let i = 0; i < 90; i++) {
        const yy = f(p[0], p[1]);
        pts.push([p[0], yy, p[1]]);
        if (yy < 0.4) break;
        const gx = f(p[0] + 0.8, p[1]) - f(p[0] - 0.8, p[1]),
          gz = f(p[0], p[1] + 0.8) - f(p[0], p[1] - 0.8),
          gl = Math.hypot(gx, gz) || 1,
          wob = fbm(p[0] * 0.1, p[1] * 0.1, sd + t) * 0.6;
        p = [
          p[0] - ((gx / gl) * Math.cos(wob) - (gz / gl) * Math.sin(wob)) * 1.6,
          p[1] - ((gz / gl) * Math.cos(wob) + (gx / gl) * Math.sin(wob)) * 1.6
        ];
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const A = pts[i],
          B2 = pts[i + 1],
          dx = B2[0] - A[0],
          dz = B2[2] - A[2],
          Lh = Math.hypot(dx, dz) || 1,
          nx = -dz / Lh,
          nz = dx / Lh,
          w = 1.8 + 1.0 * Math.sin(i * 0.4 + t),
          cc = i % 5 === 0 ? C3 : i % 2 ? C1 : C2,
          k = 1 - (i / pts.length) * 0.5;
        LV.p.push(
          A[0] + nx * w,
          A[1] + 0.2,
          A[2] + nz * w,
          A[0] - nx * w,
          A[1] + 0.2,
          A[2] - nz * w,
          B2[0] - nx * w,
          B2[1] + 0.2,
          B2[2] - nz * w,
          A[0] + nx * w,
          A[1] + 0.2,
          A[2] + nz * w,
          B2[0] - nx * w,
          B2[1] + 0.2,
          B2[2] - nz * w,
          B2[0] + nx * w,
          B2[1] + 0.2,
          B2[2] + nz * w
        );
        for (let q = 0; q < 6; q++) LV.c.push(cc[0] * k + 0.15 * (1 - k), cc[1] * k, cc[2] * k);
      }
      const E = pts[pts.length - 1];
      if (E[1] < 0.6) smokes.push({ x: E[0], y: 0.5, z: E[2], s: 1.2, h: 16, n: 5, c: 0xe9e6e0 });
    }
  }
  g.add(G.mesh());
  if (GT.p.length) {
    const m = GT.mesh(treeMat);
    m.geometry.setAttribute('tb', new THREE.Float32BufferAttribute(GT.b, 1));
    g.add(m);
  }
  if (LV.p.length) {
    const m = LV.mesh(lavaMat);
    m.userData.lavaflow = 1;
    g.add(m);
  }
  // clouds caught on the high peaks
  if (H > 30 && o.shape !== 'atoll') {
    let tp = top || { x: 0, y: H, z: 0 };
    for (let k = 0; k < 4 + Math.floor(rg() * 3); k++) {
      const m = new THREE.Group();
      for (let q = 0; q < 4; q++) {
        const b2 = new THREE.Mesh(CLOUDG, cloudMat);
        b2.position.set(
          (q - 1.5) * 0.55 + (rg() - 0.5) * 0.3,
          (q % 2) * 0.25 + (q === 1 || q === 2 ? 0.35 : 0),
          (rg() - 0.5) * 0.4
        );
        b2.scale.setScalar(q === 1 || q === 2 ? 0.7 : 0.5);
        m.add(b2);
      }
      const a = rg() * TAU,
        d = R * (0.05 + rg() * 0.25);
      m.userData.cloud = {
        x: tp.x + Math.cos(a) * d * 1.6,
        y: Math.max(tp.y, H) + 6 + rg() * 10,
        z: tp.z + Math.sin(a) * d * 1.6,
        ph: rg() * TAU
      };
      m.scale.set(9 + rg() * 9, 3 + rg() * 2.5, 8 + rg() * 8);
      g.add(m);
    }
  }
  if (GL.p.length) {
    const m = GL.mesh(
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, fog: false })
    );
    m.userData.night = 1;
    g.add(m);
  }
  lamps.forEach(p => {
    const sc = p[3] || 1,
      m = new THREE.Mesh(
        new THREE.SphereGeometry(0.9 * sc, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfff0b0, fog: false })
      );
    m.position.set(p[0], p[1], p[2]);
    m.userData.lamp = sc;
    g.add(m);
    const gl = new THREE.Sprite(glowMat.clone());
    gl.position.set(p[0], p[1], p[2]);
    gl.userData.glow = sc;
    g.add(gl);
  });
  smokes.forEach(q => {
    for (let k = 0; k < q.n; k++) {
      const m = new THREE.Mesh(
        PUFFG,
        new THREE.MeshBasicMaterial({ color: q.c, transparent: true, opacity: 0, depthWrite: false })
      );
      m.userData.puff = {
        x: q.x,
        y: q.y,
        z: q.z,
        s: q.s,
        h: q.h,
        k: k / q.n,
        r: (q.h > 20 ? 0.035 : 0.11) * (0.8 + 0.4 * rg())
      };
      g.add(m);
    }
  });
  extra.forEach(q => {
    if (q.t === 'beam') {
      const bg = new THREE.CylinderGeometry(0.4, 7, 110, 12, 6, true);
      bg.rotateZ(Math.PI / 2);
      bg.translate(56, 0, 0);
      beamFade(bg, 111);
      const m = new THREE.Mesh(
        bg,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          color: 0xfff0b0,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
          side: THREE.DoubleSide
        })
      );
      m.position.set(q.x, q.y, q.z);
      m.userData.beam = 1;
      m.visible = false; // (shown at night, near enough: see main-loop)
      g.add(m);
      const m2 = m.clone();
      m2.rotation.y = Math.PI;
      m.add(m2);
    }
    if (q.t === 'mill') {
      const MG2 = new Geo();
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU,
          c = Math.cos(a),
          s2 = Math.sin(a);
        MG2.tri(
          [c * 0.6, s2 * 0.6, 0],
          [c * 6.6, s2 * 6.6, 0],
          [c * 6.6 - s2 * 1.3, s2 * 6.6 + c * 1.3, 0],
          W,
          null
        );
        MG2.tri(
          [c * 0.6, s2 * 0.6, 0],
          [c * 6.6 - s2 * 1.3, s2 * 6.6 + c * 1.3, 0],
          [c * 1.4 - s2 * 1.3, s2 * 1.4 + c * 1.3, 0],
          W,
          null
        );
        MG2.tri(
          [c * 0.2, s2 * 0.2, 0.05],
          [c * 6.7, s2 * 6.7, 0.05],
          [c * 6.7 - s2 * 0.14, s2 * 6.7 + c * 0.14, 0.05],
          WD,
          null
        );
      }
      const m3 = MG2.mesh();
      m3.position.set(q.x, q.y, q.z);
      m3.rotation.order = 'YXZ';
      m3.rotation.y = -q.a + Math.PI / 2;
      m3.userData.spin = 1;
      g.add(m3);
    }
    if (q.t === 'lava') {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(q.r, 9),
        new THREE.MeshBasicMaterial({ color: 0xff6a2a, fog: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(q.x, q.y, q.z);
      m.userData.lava = 1;
      g.add(m);
      const gl = new THREE.Sprite(glowMat.clone());
      gl.material.color.set(0xff7a3a);
      gl.position.set(q.x, q.y + 4, q.z);
      gl.userData.glow = q.r > 5 ? 6 : 1.5;
      g.add(gl);
    }
  });
  if (vill) {
    const FG = new Geo(),
      bc = hex('#2f5f7a');
    FG.frustum(0, -0.3, 0, 0.7, 1.1, 0.9, 7, bc, { sx: 2.6, sz: 0.95 });
    FG.frustum(0, 0.6, 0, 1.08, 1.0, 0.1, 7, WD, { sx: 2.6, sz: 0.95 });
    FG.box(-0.5, 0.6, 0, 1.3, 1.1, 1.1, W, 0);
    FG.frustum(-0.5, 1.7, 0, Math.SQRT1_2 * 1.1, Math.SQRT1_2 * 0.5, 0.35, 4, RD, {
      sx: 1.3,
      sz: 1.1,
      rot: Math.PI / 4
    });
    FG.frustum(1.6, 0.6, 0, 0.05, 0.04, 2.6, 4, DK);
    const m = FG.mesh();
    m.userData.fboat = { a: rg() * TAU, r: R * 1.45 + 40 + rg() * 30, d: rg() < 0.5 ? 1 : -1 };
    const gl = new THREE.Sprite(glowMat.clone());
    gl.position.set(1.6, 3.2, 0);
    m.add(gl);
    g.add(m);
  }
  return { g, f, lamps, stacks, vill, lms: LMS };
}
function buildRock(o) {
  const G = new Geo(),
    rg = rng((o.id || 1) * 7919),
    s = o.s || 3,
    c1 = hex('#6a655e'),
    c2 = hex('#514d47'),
    wet = hex('#2f2d2b');
  G.frustum(0, -2.5, 0, s * 1.3, s * 0.55, 2.5 + s * 1.1, 7, c1, { rot: rg() * TAU, sx: 1 + rg() * 0.35 });
  G.frustum(0, -2.5, 0, s * 1.38, s * 1.16, 3.0, 7, wet, { rot: rg() * TAU, sx: 1 + rg() * 0.3 });
  for (let k = 0; k < 3; k++) {
    const a = rg() * TAU,
      d = s * (0.75 + rg() * 0.5),
      r = s * (0.4 + rg() * 0.3);
    G.frustum(
      Math.cos(a) * d,
      -2.5,
      Math.sin(a) * d,
      r * 1.3,
      r * 0.5,
      2.6 + s * (0.3 + rg() * 0.5),
      5 + (k & 1),
      c2,
      { rot: rg() * TAU, sx: 1 + rg() * 0.3 }
    );
    G.frustum(Math.cos(a) * d, -2.5, Math.sin(a) * d, r * 1.4, r * 1.2, 2.95, 6, wet, { rot: rg() * TAU });
  }
  G.frustum(0, s * 1.1 - 0.05, 0, s * 0.5, s * 0.3, 0.12, 7, hex('#b9b5ab'), { rot: rg() * TAU });
  if (s >= 2.8 && rg() < 0.6) {
    const ry = rg() * TAU,
      sc = hex('#7d6f62');
    G.frustum(0, s * 1.1, 0, 0.5, 0.28, 0.46, 6, sc, { sx: 2.5, sz: 1, ry });
    G.frustum(Math.cos(ry) * 1.05, s * 1.1 + 0.2, Math.sin(ry) * 1.05, 0.3, 0.2, 0.5, 6, sc, { ry });
    G.frustum(-Math.cos(ry) * 1.3, s * 1.1 + 0.05, -Math.sin(ry) * 1.3, 0.34, 0.05, 0.2, 4, sc, {
      sx: 1.2,
      ry
    });
  }
  const g = new THREE.Group();
  g.add(G.mesh());
  return { g };
}
function buildBuoy(o) {
  const G = new Geo(),
    green = ((o && o.id) || 0) % 2 === 0,
    C = hex(green ? '#2f7a55' : '#b5412f'),
    W = hex('#efe8d8'),
    DK = hex('#333333');
  G.frustum(0, -0.7, 0, 0.5, 0.85, 0.8, 8, C);
  G.frustum(0, 0.1, 0, 0.85, 0.85, 0.22, 8, W);
  G.frustum(0, 0.32, 0, 0.85, 0.55, 0.4, 8, C);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + 0.4;
    G.box(Math.cos(a) * 0.4, 0.7, Math.sin(a) * 0.4, 0.06, 1.9, 0.06, DK, a);
  }
  G.frustum(0, 2.5, 0, 0.38, 0.3, 0.14, 8, DK);
  G.frustum(0, 1.3, 0, 0.2, 0.26, 0.4, 6, hex('#c9a24a'));
  G.frustum(0, 2.64, 0, 0.12, 0.12, 0.3, 6, W);
  const g = new THREE.Group();
  g.add(G.mesh());
  const l = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 6, 4),
    new THREE.MeshBasicMaterial({ color: green ? 0x9dffb0 : 0xffd27a, fog: false })
  );
  l.position.y = 3.05;
  g.add(l);
  return { g, l };
}
