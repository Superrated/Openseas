let LAB_T0 = 0; // (the island builder's clock for handing frames back mid-step)
// =====================================================================
//  THE ISLAND LAB, inside the game: the storybook islands, built near the boat and animated
// =====================================================================
const LAB = (() => {
  // ---------- helpers ----------
  const TAU = Math.PI * 2,
    clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(ix, iz, seed) {
    let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, z, seed) {
    const ix = Math.floor(x),
      iz = Math.floor(z),
      fx = x - ix,
      fz = z - iz,
      u = fx * fx * (3 - 2 * fx),
      v = fz * fz * (3 - 2 * fz);
    return (
      lerp(
        lerp(hash2(ix, iz, seed), hash2(ix + 1, iz, seed), u),
        lerp(hash2(ix, iz + 1, seed), hash2(ix + 1, iz + 1, seed), u),
        v
      ) *
        2 -
      1
    );
  }
  const fbm = (x, z, s) =>
    vnoise(x, z, s) * 0.55 +
    vnoise(x * 2.1, z * 2.1, s + 17) * 0.28 +
    vnoise(x * 4.3, z * 4.3, s + 31) * 0.17;
  const col = h => {
    const c = new THREE.Color(h);
    return [c.r, c.g, c.b];
  };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // ---------- curated palettes: each island gets one ----------
  const PALETTES = {
    Meadow: {
      grass: ['#8cbf4e', '#6aa443', '#b2d064'],
      leaf: ['#4f9a3c', '#3f8436', '#6db24a'],
      rock: ['#c7ad8d', '#a48a71', '#7c6a5c'],
      sand: '#ecdcb0',
      path: '#d8c79c',
      wall: '#f3ecdc',
      roof: '#c4523a',
      accent: '#c4523a',
      wood: '#a8723e'
    },
    Frost: {
      grass: ['#e6eef2', '#c9d8e0', '#f6f9fb'],
      leaf: ['#2f5a4a', '#244a3e', '#3e6c58'],
      rock: ['#9aa8b4', '#7a8896', '#5a6672'],
      sand: '#e4e6e2',
      path: '#c8ccd0',
      wall: '#eef0f2',
      roof: '#3a5a7a',
      accent: '#a83a3a',
      wood: '#8d6a4e'
    },
    Highland: {
      grass: ['#97ad5c', '#748f4b', '#bcbd70'],
      leaf: ['#3f6e43', '#335c3a', '#5d8a4c'],
      rock: ['#a4a7aa', '#7f8489', '#5c6066'],
      sand: '#ddd3b8',
      path: '#cfc6a8',
      wall: '#eeebe4',
      roof: '#46637a',
      accent: '#3f6f8a',
      wood: '#946b46'
    },
    'Ochre & teal': {
      grass: ['#a2bd52', '#7ea546', '#cdc762'],
      leaf: ['#4a8a4a', '#3a7440', '#6aa258'],
      rock: ['#d79a5e', '#b77b4a', '#8c5a3a'],
      sand: '#f2dca2',
      path: '#e2c690',
      wall: '#f6eee0',
      roof: '#2f8a86',
      accent: '#2f8a86',
      wood: '#a66e3a'
    },
    'Rose & slate': {
      grass: ['#8db57c', '#6d9869', '#b1cb95'],
      leaf: ['#5a8f63', '#477a55', '#7aa878'],
      rock: ['#c7a1a0', '#a07f85', '#74606c'],
      sand: '#efdccb',
      path: '#dcc6b4',
      wall: '#f5ede6',
      roof: '#5a4e8a',
      accent: '#5a4e8a',
      wood: '#9c6d50'
    },
    Autumn: {
      grass: ['#b9a650', '#8f8d3e', '#d6aa52'],
      leaf: ['#d9822b', '#c4502a', '#e0b43a'],
      rock: ['#b0a292', '#8c7f70', '#685d54'],
      sand: '#ead7b0',
      path: '#d6c29a',
      wall: '#f2e8d8',
      roof: '#9c3a2a',
      accent: '#9c3a2a',
      wood: '#a3693a'
    },
    Emerald: {
      grass: ['#55b46e', '#3e935c', '#86ca7c'],
      leaf: ['#2f7a4a', '#246a40', '#4c9a5a'],
      rock: ['#a2aea8', '#7d8a84', '#5c6862'],
      sand: '#f0e8cc',
      path: '#ddd5b6',
      wall: '#f4f0e6',
      roof: '#d9a23a',
      accent: '#d9a23a',
      wood: '#97693e'
    }
  };
  PALETTES.Witch = WITCH_PAL; // (islands/witch-isles.js)
  PALETTES.Sunk = SUNK_PAL; // (islands/sunk-isles.js)
  PALETTES.Murk = MURK_PAL; // (islands/murk-isles.js)
  PALETTES.Ember = EMBER_PAL; // (islands/ember-isles.js)
  PALETTES.Rime = RIME_PAL; // (islands/frost-isles.js)
  PALETTES.RimeIce = ICE_PAL;
  PALETTES.Doze = DOZE_PAL; // (islands/sleep-isles.js)
  const HEROES = [
      'Giant tree',
      'Lighthouse',
      'Ruined tower',
      'Windmill',
      'Boat house',
      'Stone circle',
      'Observatory',
      'Crooked house',
      'Whale bones',
      'Stranded galleon',
      'Sleeping giant',
      'Chapel'
    ],
    CLIFFS = ['Cut stone', 'Basalt columns', 'Layered strata', 'Fluted', 'Green ledges'],
    ARCHS = [
      'Mesa',
      'Terraced hill',
      'Green dome',
      'Fang',
      'Hook harbour',
      'Island cluster',
      'Sand cay',
      'Volcano'
    ],
    OUTLINES = ['Round', 'Long', 'Lobed', 'Angular', 'Headlands', 'Bay'],
    LIFES = ['Inhabited', 'Abandoned', 'Wild'];

  function weighted(list, wfn, u) {
    const w = list.map(wfn),
      t = w.reduce((a, b) => a + b, 0);
    let x = u * t;
    for (let i = 0; i < list.length; i++) {
      x -= w[i];
      if (x <= 0) return list[i];
    }
    return list[list.length - 1];
  }
  const $ = () => ({
    textContent: '',
    innerHTML: '',
    style: {},
    classList: { toggle() {}, add() {}, remove() {} }
  });
  const STARW = [0.04, 0.35, 1, 2.2, 4.5],
    RT = { islands: {}, items: {} },
    itemW = () => 1,
    avgIsl = () => 0,
    heroWeight = () => 1,
    palWeight = () => 1,
    lifeWeight = c => (c === 'Inhabited' ? 2.6 : 1),
    outlineWeight = () => 1,
    archWeight = () => 1,
    cliffWeight = () => 1;
  const CUR = { hero: '', pal: '', cliff: '', quest: '', market: false, arch: '', outline: '', life: '' };
  let S = {};
  let SHG = null; // (the shape of the island being built, for the faces of its coast: Geo.tri)
const GM = (() => {
    const arr = [105, 175, 235, 255],
      t = new THREE.DataTexture(
        new Uint8Array(arr.flatMap(v => [v, v, v, 255])),
        arr.length,
        1,
        THREE.RGBAFormat
      );
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  })();
  const MAT = LAND.near(false); // (render/land.js: walls and cliffs in cut blocks, a wet foot at the sea)
  // the rock of cliffs and stacks has its own: cracks, moss on its shoulders (render/lowpoly.js)
  const MATR = LAND.near(true);
  const SEA = { uR: { value: 0 } },
    camera = { position: { set() {} } },
    controls = { target: { set() {} }, minDistance: 0 },
    sun = { shadow: { camera: { updateProjectionMatrix() {} } }, target: { position: { set() {} } } };
  // ---------- a little geometry kit: faceted triangles with their own colours ----------
  const SETTLES = ['Fishing', 'Farm', 'Orchard', 'Watch post'],
    CHARS = ['Green', 'Lush', 'Autumn', 'Blossom', 'Heath'],
    FEATS = ['None', 'Hot spring', 'Wreck', 'Bird colony'];
  let SETTLE = 'Fishing',
    CHARACTER = 'Green',
    FEATURE = 'None';
  let WG = null,
    PPL = null,
    PGEO = null,
    FOLKG = null, // the villagers of the island being built
    MAING = null,
    BLOBLO = false, // true: rounded shapes with fewer facets (small trees seen from afar)
    DGEO = null; // DGEO: small details only drawn up close (Zoutmond's shutters, flower boxes, bunting)   // while an island is built: solid things to walk round, and where the islanders stand   // windows that light up at night, collected while an island is built
  class Geo {
    constructor() {
      this.p = [];
      this.c = [];
    }
    tri(A, B, C, c, ref) {
      if (window.LAB_TRIS) LAB_TRIS[LAB_TRIS._k] = (LAB_TRIS[LAB_TRIS._k] || 0) + 1; // for the triangle count test
      if (ref) {
        if (SHG && ref[0] === 0 && ref[2] === 0) ref = SHG.ref([(A[0] + B[0] + C[0]) / 3, 0, (A[2] + B[2] + C[2]) / 3], ref);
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
    frustum(x, y, z, r0, r1, h, n, c, o) {
      o = o || {};
      const sx = o.sx || 1,
        sz = o.sz || 1,
        ry = o.ry || 0,
        rot = o.rot || 0,
        cr = Math.cos(ry),
        sr = Math.sin(ry),
        ref = [x, y + h * 0.5, z];
      const pt = (a, r, yy) => {
        const lx = Math.cos(a) * r * sx,
          lz = Math.sin(a) * r * sz;
        return [x + lx * cr - lz * sr, yy, z + lx * sr + lz * cr];
      };
      for (let k = 0; k < n; k++) {
        const a0 = rot + (k / n) * TAU,
          a1 = rot + ((k + 1) / n) * TAU,
          p0 = pt(a0, r0, y),
          p1 = pt(a1, r0, y);
        if (r1 <= 0.001) this.tri(p0, p1, [x, y + h, z], c, ref);
        else {
          const q0 = pt(a0, r1, y + h),
            q1 = pt(a1, r1, y + h);
          this.tri(p0, p1, q1, c, ref);
          this.tri(p0, q1, q0, c, ref);
          this.tri(q0, q1, [x, y + h, z], c, [x, y, z]);
        }
      }
    }
    box(x, y, z, w, h, d, c, ry) {
      this.frustum(x, y, z, Math.SQRT1_2, Math.SQRT1_2, h, 4, c, {
        sx: w,
        sz: d,
        ry: ry || 0,
        rot: Math.PI / 4
      });
    }
    mesh(mat) {
      // (the great buildings are still put together in code: they get their edges here. Only what really turns a corner: their round towers have few sides)
      if ((!mat || mat.userData.cut) && this.p.length < 90000 && !BAKE.off) {
        const E = edgesOf(this.p, 0.05, 0.85);
        for (let v = 0; v < E.length; v++) if (E[v] && this.c[v * 3 + 1] < 8 && this.c[v * 3] < 4) this.c[v * 3 + 1] += 8 * E[v];
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.computeVertexNormals();
      const E = geoMade(g.attributes.color.array, g.attributes.normal.array);
      if (!mat || mat.userData.cut) g.setAttribute('aE', new THREE.BufferAttribute(E, 4));
      const m = new THREE.Mesh(g, mat || MAT);
      m.castShadow = m.receiveShadow = true;
      return m;
    }
    // the same, a slice at a time (yield* G.meshGen()): copied, its flat normals worked out and its bounds
    // gathered in steps of a couple of milliseconds, so one huge island mesh never costs one long frame
    *meshGen(mat) {
      const P = yield* geoF32(this.p, true),
        C = yield* geoF32(this.c),
        p = P.a,
        N = new Float32Array(p.length);
      let t0 = performance.now();
      for (let i = 0; i < p.length; i += 9) {
        const ux = p[i + 3] - p[i],
          uy = p[i + 4] - p[i + 1],
          uz = p[i + 5] - p[i + 2],
          vx = p[i + 6] - p[i],
          vy = p[i + 7] - p[i + 1],
          vz = p[i + 8] - p[i + 2];
        let nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= l;
        ny /= l;
        nz /= l;
        for (let k = 0; k < 9; k += 3) {
          N[i + k] = nx;
          N[i + k + 1] = ny;
          N[i + k + 2] = nz;
        }
        if ((i & 4095) === 0 && performance.now() - t0 > 2) {
          yield 0;
          t0 = performance.now();
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('color', new THREE.BufferAttribute(C.a, 3));
      const E = geoMade(C.a, N);
      if (!mat || mat.userData.cut) g.setAttribute('aE', new THREE.BufferAttribute(E, 4));
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      g.boundingBox = P.box;
      g.boundingSphere = P.box.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(g, mat || MAT);
      m.castShadow = m.receiveShadow = true;
      return m;
    }
  }
  // NUL: a piece of land that keeps nothing. The old models are run on it when a new one takes their place (isle-parts.js), only for their dice
  const NUL = { p: [], c: [], tri() {}, quad() {}, frustum() {}, box() {} };
  function limb(G, a, b, r0, r1, c, n) {
    if (G === NUL) return;
    n = n || 5;
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      L = Math.hypot(dx, dy, dz) || 1,
      d = [dx / L, dy / L, dz / L];
    let u = Math.abs(d[1]) < 0.95 ? [-d[2], 0, d[0]] : [1, 0, 0];
    const ul = Math.hypot(...u);
    u = u.map(v => v / ul);
    const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      ring = (c0, r, i) => {
        const t = (i / n) * TAU,
          cs = Math.cos(t) * r,
          sn = Math.sin(t) * r;
        return [c0[0] + u[0] * cs + v[0] * sn, c0[1] + u[1] * cs + v[1] * sn, c0[2] + u[2] * cs + v[2] * sn];
      };
    for (let i = 0; i < n; i++) {
      const p0 = ring(a, r0, i),
        p1 = ring(a, r0, i + 1);
      if (r1 <= 0.001) {
        G.tri(p0, p1, b, c, mid);
        continue;
      }
      const q0 = ring(b, r1, i),
        q1 = ring(b, r1, i + 1);
      G.tri(p0, p1, q1, c, mid);
      G.tri(p0, q1, q0, c, mid);
      G.tri(q0, q1, b, c, a);
    }
  }
  // a lumpy low-poly ball: tree crowns, bushes, boulders, clouds
  const ICO = new THREE.IcosahedronGeometry(1, 1).toNonIndexed().attributes.position.array;
  // blob: an icosphere with its corners jittered by a seed; the corners are shared, so each is hashed once. Small blobs use the coarse sphere
  const ICO0B = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  const icoU = A => {
    const key = [],
      idx = new Int16Array(A.length / 3),
      uk = [];
    for (let i = 0; i < A.length / 3; i++) {
      const px = A[i * 3],
        py = A[i * 3 + 1],
        pz = A[i * 3 + 2],
        k = Math.round(px * 97) + ',' + Math.round(py * 97) + ',' + Math.round(pz * 53);
      let j = key.indexOf(k);
      if (j < 0) {
        j = key.length;
        key.push(k);
        uk.push([Math.round(px * 97), Math.round(py * 97) + Math.round(pz * 53) * 7]);
      }
      idx[i] = j;
    }
    return { idx, uk };
  };
  const ICOU = icoU(ICO),
    ICOU0 = icoU(ICO0B);
  const _bj = new Float32Array(64);
  // a dot (a flower, an apple, a sheep's nose) needs eight facets, not twenty
  const OCT = new THREE.OctahedronGeometry(1.08, 0).toNonIndexed().attributes.position.array,
    OCTU = icoU(OCT);
  // CROWN: while a tree, a bush or a sheep is made its balls are noted; whatever lies inside another ball is cut away afterwards.
  // Nobody ever sees the inside of a tree, and it was half of it
  let CROWN = null;
  const crowned = f =>
    function (G, x, y) {
      if (CROWN) return f.apply(this, arguments);
      CROWN = [];
      const i0 = G.p.length;
      const r = f.apply(this, arguments);
      const L = CROWN,
        p = G.p,
        c = G.c;
      CROWN = null;
      if (L.length < 2) return r;
      let w = i0;
      for (const q of L) for (let j = 5; j < 8; j++) q[j] = 1 / (q[j] * 0.93);
      const inside = (i, b0) => {
        for (const q of L) {
          if (q[0] === b0) continue;
          let all = true;
          for (let j = i; j < i + 9 && all; j += 3) {
            const dx = (p[j] - q[2]) * q[5], dy = (p[j + 1] - q[3]) * q[6], dz = (p[j + 2] - q[4]) * q[7];
            if (dx * dx + dy * dy + dz * dz > 0.96) all = false;
          }
          if (all) return true;
        }
        return false;
      };
      let k = 0;
      for (let i = i0; i < p.length; i += 9) {
        while (k < L.length && i >= L[k][1]) k++;
        const own = k < L.length && i >= L[k][0] ? L[k][0] : -1;
        if (own >= 0 && (inside(i, own) || (p[i + 1] < y - 0.25 && p[i + 4] < y - 0.25 && p[i + 7] < y - 0.25))) continue;
        if (w !== i)
          for (let j = 0; j < 9; j++) {
            p[w + j] = p[i + j];
            c[w + j] = c[i + j];
          }
        w += 9;
      }
      p.length = c.length = w;
      return r;
    };
  function blob(G, x, y, z, sx, sy, sz, c, seed, jit) {
    if (G === NUL) return;
    jit = jit === undefined ? 0.12 : jit;
    const big = Math.max(sx, sy, sz),
      dot = big < 0.24,
      small = BLOBLO || big < 1.15, // small puffs: 20 facets (a big one: 80, a dot: 8)
      A = dot ? OCT : small ? ICO0B : ICO,
      UU = dot ? OCTU : small ? ICOU0 : ICOU,
      U = UU.uk,
      I = UU.idx;
    for (let j = 0; j < U.length; j++) _bj[j] = 1 + (hash2(U[j][0], U[j][1], seed) * 2 - 1) * jit;
    const cd = mul(c, 0.82);
    if (CROWN && !dot) CROWN.push([G.p.length, G.p.length + A.length, x, y, z, sx, sy, sz]);
    const Pp = G.p,
      Pc = G.c,
      lim = -sy * 0.35 * 3;
    for (let i = 0; i < A.length; i += 9) {
      const q = i / 3,
        sa = _bj[I[q]],
        sb = _bj[I[q + 1]],
        sd = _bj[I[q + 2]],
        ay = A[i + 1] * sy * sa,
        by = A[i + 4] * sy * sb,
        cy = A[i + 7] * sy * sd;
      Pp.push(
        x + A[i] * sx * sa,
        y + ay,
        z + A[i + 2] * sz * sa,
        x + A[i + 3] * sx * sb,
        y + by,
        z + A[i + 5] * sz * sb,
        x + A[i + 6] * sx * sd,
        y + cy,
        z + A[i + 8] * sz * sd
      );
      const k = ay + by + cy < lim ? cd : c;
      Pc.push(k[0], k[1], k[2], k[0], k[1], k[2], k[0], k[1], k[2]);
    }
  }

  // ---------- shared bits for the storybook pieces ----------
  const SKINS = ['#f0c4a0', '#d9a07a', '#a8714e', '#7a4e34'].map(col),
    HAIRS = ['#3a2a20', '#7a4a2a', '#d8b060', '#2a2a2e', '#c8c0b8'].map(col),
    STRAW = col('#e2c46a'),
    CLOTH = col('#f4f1ea'),
    INK = col('#2a2626'),
    GOLDC = col('#e0b84a');
  let LAMPC = col('#ffe39a'),
    DECAY = false,
    WILD = false,
    LORE = '',
    LORE_WHY = '';
  const pick = (rg, a) => a[Math.floor(rg() * a.length) % a.length];
  // a local frame: x along the piece's width, z out of its front (the same way round as fwd())
  const loc = (x, y, z, ry, s) => {
    const c = Math.cos(ry),
      n = Math.sin(ry);
    s = s || 1;
    return (lx, ly, lz) => [x + (lx * c - lz * n) * s, y + ly * s, z + (lx * n + lz * c) * s];
  };
  const lp3 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
  // a thick slab (roofs): A,B along the low edge, C above B, D above A
  function slab(G, A, B, C, D, t, c, cu, ce) {
    const dn = p => [p[0], p[1] - t, p[2]],
      m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2];
    G.quad(A, B, C, D, c, [m[0], m[1] - 50, m[2]]);
    G.quad(dn(A), dn(B), dn(C), dn(D), cu, [m[0], m[1] + 50, m[2]]);
    G.quad(A, B, dn(B), dn(A), ce, D);
    G.quad(A, D, dn(D), dn(A), ce, B);
    G.quad(B, C, dn(C), dn(B), ce, A);
  }
  // chunky faceted stone, with a moss cap on its top faces if given one
  const ICO0 = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  function rock(G, x, y, z, sx, sy, sz, c, seed, moss, ry) {
    if (G === NUL) return;
    ry = ry || 0;
    const cr = Math.cos(ry),
      sn = Math.sin(ry);
    const V = (px, py, pz) => {
      const h = hash2(Math.round(px * 97), Math.round(py * 97) + Math.round(pz * 53) * 7, seed) * 2 - 1,
        s = 1 + h * 0.22,
        qy = Math.max(py, -0.45),
        lx = px * sx * s,
        lz = pz * sz * s;
      return [x + lx * cr - lz * sn, y + qy * sy * s, z + lx * sn + lz * cr];
    };
    for (let i = 0; i < ICO0.length; i += 9) {
      const ny = (ICO0[i + 1] + ICO0[i + 4] + ICO0[i + 7]) / 3,
        cc = ny > 0.42 ? moss || mul(c, 1.12) : ny < -0.3 ? mul(c, 0.78) : c;
      G.tri(
        V(ICO0[i], ICO0[i + 1], ICO0[i + 2]),
        V(ICO0[i + 3], ICO0[i + 4], ICO0[i + 5]),
        V(ICO0[i + 6], ICO0[i + 7], ICO0[i + 8]),
        cc,
        [x, y, z]
      );
    }
  }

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
      if (window.LAB_TRIS) LAB_TRIS[LAB_TRIS._k] = (LAB_TRIS[LAB_TRIS._k] || 0) + 1; // for the triangle count test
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
          FK.fan(
            G,
            surf,
            cx + k * 0.024 * sc,
            ey - 0.06 * sc,
            0.022 * sc,
            0.011 * sc,
            6,
            o.blush,
            0.004 * sc
          );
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
        [
          [0, Y(0.27), S(-0.12)],
          t0,
          [0, Y(0.12), S(-0.24)],
          [0, Y(-0.08), S(-0.22)],
          [0, Y(-0.18), S(-0.18)]
        ],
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
    coats: [
      '#8a3a2e',
      '#3f6f8a',
      '#5f7f5a',
      '#c9785a',
      '#e3c25a',
      '#6a5a8a',
      '#2f5f62',
      '#d97a8a',
      '#7a6a3a'
    ],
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
      t = new THREE.DataTexture(
        new Uint8Array(v.flatMap(a => [a, a, a, 255])),
        v.length,
        1,
        THREE.RGBAFormat
      );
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
  // the same two, a slice at a time, for the island builder (a slow phone never waits on one big step)
  FK.smoothNGen = function* (p) {
    const M = new Map(),
      key = i =>
        Math.round(p[i] * 2000) + ',' + Math.round(p[i + 1] * 2000) + ',' + Math.round(p[i + 2] * 2000),
      N = new Float32Array(p.length);
    let t0 = performance.now();
    for (let i = 0; i < p.length; i += 9) {
      if ((i & 1023) === 0 && performance.now() - t0 > 2) {
        yield 0;
        t0 = performance.now();
      }
      const ux = p[i + 3] - p[i],
        uy = p[i + 4] - p[i + 1],
        uz = p[i + 5] - p[i + 2],
        vx = p[i + 6] - p[i],
        vy = p[i + 7] - p[i + 1],
        vz = p[i + 8] - p[i + 2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      for (let k = 0; k < 3; k++) {
        const q = key(i + k * 3);
        let a = M.get(q);
        if (!a) {
          a = [0, 0, 0];
          M.set(q, a);
        }
        a[0] += nx;
        a[1] += ny;
        a[2] += nz;
      }
    }
    for (let i = 0; i < p.length; i += 3) {
      if ((i & 1023) === 0 && performance.now() - t0 > 2) {
        yield 0;
        t0 = performance.now();
      }
      const a = M.get(key(i)),
        l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
      N[i] = a[0] / l;
      N[i + 1] = a[1] / l;
      N[i + 2] = a[2] / l;
    }
    return N;
  };
  FK.smoothMeshGen = function* (G, mat) {
    const g = new THREE.BufferGeometry(),
      P = yield* geoF32(G.p, true),
      C = yield* geoF32(G.c),
      N = yield* FK.smoothNGen(G.p);
    g.setAttribute('position', new THREE.BufferAttribute(P.a, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C.a, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.boundingBox = P.box;
    g.boundingSphere = P.box.getBoundingSphere(new THREE.Sphere());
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
        (old
          ? pk(['bald', 'short', 'bun'])
          : pk(['short', 'bob', 'bun', 'pony', 'pigtails', 'short', 'bob'])),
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
        FK.ell(
          G,
          [x * hk, hcY + y * hk, z * hk],
          [0.055 * hk, 0.07 * hk, 0.04 * hk],
          7,
          5,
          x > 0 ? hair : hd,
          { rot: r }
        );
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

  // ---------- islanders: chunky smooth-shaded toy people, built by the figure kit (pieces/figure-kit.js, FK.toy) ----------
  // v = 0 a worker · 1 a villager in a dress and apron · 2 a fisher in oilskins; age, build, hair, hats and pose come from the seed.
  // They go into their own smooth-shaded mesh (PGEO), not the island's faceted one. In the game, if better people models are
  // listed in js/core/models.js, only their places are kept here (window.__extPeople) and the game puts the models there.
  function person(G, x, y, z, ry, coat, rg, s, v) {
    if (DECAY || WILD) return;
    if (PPL) PPL.push([x, z, y, ry]);
    if (typeof window !== 'undefined' && window.__extPeople) {
      rg();
      return;
    }
    folkInto(PGEO ? FOLKG : G, x, y, z, ry, coat, rg, (s || 1) * 1.1, v); // (blocky people, boat/prop-kit.js)
  }

  // ---------- animals for the wild islands: deer (and the rare white stag), rabbits, foxes, seals, puffins; crows for the abandoned ones ----------
  function deer(G, x, y, z, ry, rg, stag, white) {
    const L = loc(x, y, z, ry),
      C = white ? col('#f4f1ea') : mul(col('#a06c42'), 0.92 + rg() * 0.15),
      C2 = col('#efe4d0'),
      D = col('#2a2222'),
      AN = col('#e4d8bc');
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        limb(G, L(b * 0.17, 0.78, a * 0.4), L(b * 0.17, 0, a * 0.44), 0.08, 0.05, C, 4);
    blob(G, ...L(0, 0.98, 0), 0.33, 0.34, 0.64, C, 1, 0.05);
    blob(G, ...L(0, 0.92, -0.58), 0.2, 0.22, 0.1, C2, 2, 0);
    blob(G, ...L(0, 0.85, 0.05), 0.24, 0.12, 0.5, mul(C2, 0.95), 5, 0.05);
    limb(G, L(0, 1.12, 0.45), L(0, 1.62, 0.66), 0.15, 0.1, C, 5);
    blob(G, ...L(0, 1.72, 0.78), 0.14, 0.15, 0.25, C, 3, 0.03);
    blob(G, ...L(0, 1.66, 1.0), 0.06, 0.06, 0.06, D, 4, 0);
    for (const k of [-1, 1]) {
      blob(G, ...L(k * 0.08, 1.8, 0.86), 0.03, 0.035, 0.02, D, 6, 0);
      G.tri(L(k * 0.06, 1.82, 0.72), L(k * 0.28, 1.97, 0.66), L(k * 0.12, 1.78, 0.62), C, null);
    }
    if (stag)
      for (const k of [-1, 1]) {
        limb(G, L(k * 0.06, 1.86, 0.74), L(k * 0.26, 2.45, 0.68), 0.035, 0.02, AN, 3);
        limb(G, L(k * 0.17, 2.15, 0.71), L(k * 0.33, 2.27, 0.86), 0.022, 0.015, AN, 3);
        limb(G, L(k * 0.26, 2.45, 0.68), L(k * 0.42, 2.6, 0.58), 0.02, 0.01, AN, 3);
        limb(G, L(k * 0.24, 2.38, 0.68), L(k * 0.2, 2.62, 0.82), 0.02, 0.01, AN, 3);
      }
  }
  function rabbit(G, x, y, z, ry, rg) {
    const L = loc(x, y, z, ry),
      C = pick(rg, [col('#9a7a5a'), col('#b8a890'), col('#6a5a4a')]);
    blob(G, ...L(0, 0.22, 0), 0.2, 0.2, 0.27, C, 1, 0.05);
    blob(G, ...L(0, 0.36, 0.22), 0.13, 0.13, 0.14, C, 2, 0.03);
    for (const k of [-1, 1]) limb(G, L(k * 0.05, 0.45, 0.2), L(k * 0.08, 0.72, 0.14), 0.045, 0.03, C, 4);
    blob(G, ...L(0, 0.26, -0.27), 0.07, 0.07, 0.07, CLOTH, 3, 0);
    blob(G, ...L(0, 0.35, 0.36), 0.03, 0.03, 0.03, INK, 4, 0);
  }
  function fox(G, x, y, z, ry, rg) {
    const L = loc(x, y, z, ry),
      O = col('#d8702a'),
      W = col('#f4ece0'),
      D = col('#2a2222');
    for (const a of [-1, 1])
      for (const b of [-1, 1]) limb(G, L(b * 0.1, 0.32, a * 0.28), L(b * 0.1, 0, a * 0.3), 0.05, 0.04, D, 4);
    blob(G, ...L(0, 0.4, 0), 0.2, 0.19, 0.42, O, 1, 0.05);
    blob(G, ...L(0, 0.52, 0.42), 0.15, 0.14, 0.15, O, 2, 0.03);
    limb(G, L(0, 0.5, 0.52), L(0, 0.44, 0.78), 0.08, 0.02, W, 4);
    blob(G, ...L(0, 0.45, 0.79), 0.03, 0.03, 0.03, D, 3, 0);
    for (const k of [-1, 1]) {
      G.tri(L(k * 0.06, 0.62, 0.42), L(k * 0.12, 0.85, 0.38), L(k * 0.13, 0.6, 0.32), O, null);
      blob(G, ...L(k * 0.06, 0.57, 0.55), 0.025, 0.03, 0.02, D, 5, 0);
    }
    blob(G, ...L(0, 0.45, -0.55), 0.13, 0.13, 0.32, O, 6, 0.08);
    blob(G, ...L(0, 0.47, -0.82), 0.08, 0.08, 0.09, W, 7, 0);
  }
  function seal(G, x, y, z, ry, rg) {
    const L = loc(x, y, z, ry),
      C = pick(rg, [col('#7a8088'), col('#8a8070'), col('#5a6068')]);
    blob(G, ...L(0, 0.28, 0), 0.36, 0.28, 0.85, C, 1, 0.05);
    blob(G, ...L(0, 0.42, 0.75), 0.22, 0.22, 0.24, mul(C, 1.05), 2, 0.03);
    for (const k of [-1, 1]) {
      blob(G, ...L(k * 0.09, 0.5, 0.93), 0.035, 0.04, 0.03, INK, 3, 0);
      G.tri(L(k * 0.25, 0.1, 0.25), L(k * 0.55, 0.02, 0.1), L(k * 0.25, 0.1, -0.05), mul(C, 0.8), null);
    }
    G.tri(L(0, 0.15, -0.8), L(-0.3, 0.08, -1.1), L(0.3, 0.08, -1.1), mul(C, 0.8), null);
  }
  function puffin(G, x, y, z, ry, rg) {
    const L = loc(x, y, z, ry),
      D = col('#1e2226');
    blob(G, ...L(0, 0.2, 0), 0.12, 0.18, 0.12, D, 1, 0.03);
    blob(G, ...L(0, 0.18, 0.06), 0.09, 0.13, 0.07, CLOTH, 2, 0);
    blob(G, ...L(0, 0.4, 0.02), 0.09, 0.09, 0.09, CLOTH, 3, 0);
    blob(G, ...L(0, 0.43, -0.02), 0.1, 0.06, 0.1, D, 4, 0);
    G.tri(L(-0.04, 0.42, 0.09), L(0.04, 0.42, 0.09), L(0, 0.37, 0.2), col('#e8792b'), null);
    G.tri(L(-0.04, 0.42, 0.09), L(0.04, 0.42, 0.09), L(0, 0.46, 0.16), col('#e8792b'), null);
    for (const k of [-1, 1])
      limb(G, L(k * 0.04, 0.06, 0), L(k * 0.05, 0, 0.04), 0.02, 0.02, col('#e8792b'), 3);
  }
  function crow(G, x, y, z, ry) {
    const L = loc(x, y, z, ry),
      D = col('#1e1e22');
    blob(G, ...L(0, 0.15, 0), 0.1, 0.1, 0.18, D, 1, 0.03);
    blob(G, ...L(0, 0.27, 0.13), 0.07, 0.07, 0.07, D, 2, 0);
    G.tri(L(-0.03, 0.27, 0.18), L(0.03, 0.27, 0.18), L(0, 0.25, 0.3), col('#3a3a3a'), null);
    G.tri(L(-0.05, 0.17, -0.15), L(0.05, 0.17, -0.15), L(0, 0.2, -0.32), D, null);
  }

  // ---------- animals: chunky storybook critters, each in parts (body, head, tail) so they can move ----------
  const mk = fn => {
    const G = new Geo();
    fn(G);
    return G.mesh();
  };
  function eye(G, x, y, z, s, nx, nz) {
    blob(G, x, y, z, s, s, s, CLOTH, 1, 0);
    blob(G, x + nx * s * 0.5, y, z + nz * s * 0.5, s * 0.62, s * 0.7, s * 0.62, INK, 2, 0);
    blob(
      G,
      x + nx * s * 0.85 + 0.02 * s,
      y + s * 0.25,
      z + nz * s * 0.85,
      s * 0.18,
      s * 0.18,
      s * 0.18,
      CLOTH,
      3,
      0
    );
  }
  // every critter faces +z; returns {g, head, tail, kind}
  function mkCritter(kind, rg, o) {
    o = o || {};
    if (typeof bakedRig === 'function' && !BAKE.off) {
      // from Blender (tools/blender/models/far_visitors.py), one drawing command each; the dice fall as they always did
      const D = (a, b, c) => { const f = [a, b, c]; return f; },
        hx = c => '#' + new THREE.Color(c).getHexString();
      let L;
      if (kind === 'deer') {
        const k = o.white ? 1 : 0.92 + rg() * 0.15,
          C = [o.white ? '#f6f2ea' : pShade('#b0743f', k), o.white ? '#f0d27a' : '#d8c6a0'];
        L = [['deer', 0, 0, 0, C], [o.stag ? 'staghead' : 'deerhead', 'head', [0, 1.42, 0.6], 0, C]];
      } else if (kind === 'rabbit') {
        const C = [pick(rg, D('#a07a5a', '#c8b898', '#6a5a4a').concat('#efe8dc'))];
        L = [['rabbit', 0, 0, 0, C], ['rabbithead', 'head', [0, 0.3, 0.14], 0, C]];
      } else if (kind === 'fox') L = [['fox'], ['foxhead', 'head', [0, 0.56, 0.4]], ['foxtail', 'tail', [0, 0.42, -0.36]]];
      else if (kind === 'seal') {
        const C = [pick(rg, D('#7d848c', '#8e8676', '#5e646c'))];
        L = [['isleseal', 0, 0, 0, C], ['islesealhead', 'head', [0, 0.5, 0.5], 0, C]];
      } else L = kind === 'puffin' ? [['isle puffin'], ['isle puffinhead', 'head', [0, 0.36, 0.12]]] : [['isle crow'], ['isle crowhead', 'head', [0, 0.36, 0.12]]];
      const g = bakedRig(L);
      if (g) return { g, head: g.head || null, tail: g.tail || null, kind };
    }
    const g = new THREE.Group();
    let head = null,
      tail = null;
    const part = (fn, x, y, z) => {
      const p = new THREE.Group();
      p.position.set(x, y, z);
      p.add(mk(fn));
      g.add(p);
      return p;
    };
    if (kind === 'deer') {
      const C = o.white ? col('#f6f2ea') : mul(col('#b0743f'), 0.92 + rg() * 0.15),
        C2 = col('#f2e6d0'),
        D = col('#2a2222'),
        AN = o.white ? col('#f0d27a') : col('#e8dcc0');
      g.add(
        mk(G => {
          for (const a of [-1, 1])
            for (const b of [-1, 1])
              limb(G, [b * 0.19, 0.62, a * 0.36], [b * 0.2, 0.02, a * 0.38], 0.1, 0.08, C, 6);
          for (const a of [-1, 1])
            for (const b of [-1, 1]) blob(G, b * 0.2, 0.05, a * 0.38, 0.1, 0.07, 0.12, D, 4, 0);
          blob(G, 0, 0.88, 0, 0.4, 0.38, 0.62, C, 1, 0.03);
          blob(G, 0, 0.76, 0.08, 0.3, 0.2, 0.48, C2, 5, 0.03);
          blob(G, 0, 1.05, -0.62, 0.11, 0.17, 0.08, C2, 2, 0);
          if (!o.white)
            for (let k = 0; k < 6; k++)
              blob(
                G,
                k % 2 ? 0.13 : -0.13,
                1.18 + (k % 3) * 0.02,
                -0.3 + k * 0.12,
                0.05,
                0.04,
                0.05,
                C2,
                k,
                0
              );
          limb(G, [0, 1.05, 0.4], [0, 1.38, 0.55], 0.17, 0.13, C, 6);
        })
      );
      head = part(
        G => {
          blob(G, 0, 0.12, 0.1, 0.25, 0.24, 0.28, C, 3, 0.02);
          blob(G, 0, 0.03, 0.34, 0.13, 0.11, 0.14, mix(C, D, 0.2), 6, 0.02);
          blob(G, 0, 0.06, 0.47, 0.06, 0.05, 0.05, D, 4, 0);
          for (const k of [-1, 1]) {
            eye(G, k * 0.15, 0.18, 0.24, 0.075, k * 0.5, 0.85);
            G.tri([k * 0.12, 0.3, 0.0], [k * 0.42, 0.42, -0.08], [k * 0.2, 0.2, -0.12], C, null);
            G.tri(
              [k * 0.15, 0.29, -0.02],
              [k * 0.38, 0.39, -0.08],
              [k * 0.2, 0.22, -0.1],
              col('#e8a8a0'),
              null
            );
          }
          if (o.stag)
            for (const k of [-1, 1]) {
              limb(G, [k * 0.1, 0.32, 0], [k * 0.28, 0.82, -0.06], 0.055, 0.04, AN, 5);
              limb(G, [k * 0.19, 0.56, -0.03], [k * 0.38, 0.66, 0.12], 0.04, 0.03, AN, 5);
              limb(G, [k * 0.28, 0.82, -0.06], [k * 0.46, 0.96, -0.18], 0.035, 0.02, AN, 5);
              limb(G, [k * 0.26, 0.76, -0.05], [k * 0.22, 1.0, 0.1], 0.035, 0.02, AN, 5);
              for (const p of [
                [k * 0.38, 0.66, 0.12],
                [k * 0.46, 0.96, -0.18],
                [k * 0.22, 1.0, 0.1]
              ])
                blob(G, ...p, 0.04, 0.04, 0.04, AN, 7, 0);
            }
        },
        0,
        1.42,
        0.6
      );
    } else if (kind === 'rabbit') {
      const C = pick(rg, [col('#a07a5a'), col('#c8b898'), col('#6a5a4a'), col('#efe8dc')]);
      g.add(
        mk(G => {
          blob(G, 0, 0.24, -0.02, 0.24, 0.24, 0.28, C, 1, 0.03);
          blob(G, 0, 0.18, 0.1, 0.16, 0.12, 0.16, mul(C, 1.08), 5, 0);
          blob(G, 0, 0.26, -0.3, 0.09, 0.09, 0.09, CLOTH, 3, 0);
          for (const k of [-1, 1]) blob(G, k * 0.12, 0.06, 0.12, 0.06, 0.05, 0.12, mul(C, 0.9), k + 6, 0);
        })
      );
      head = part(
        G => {
          blob(G, 0, 0.1, 0.08, 0.17, 0.16, 0.16, C, 2, 0.02);
          for (const k of [-1, 1]) {
            eye(G, k * 0.1, 0.14, 0.18, 0.05, k * 0.4, 0.9);
            limb(G, [k * 0.06, 0.22, 0.02], [k * 0.11, 0.62, -0.04], 0.06, 0.045, C, 6);
            limb(G, [k * 0.065, 0.26, 0.05], [k * 0.11, 0.58, 0.0], 0.03, 0.02, col('#e8a8a0'), 4);
          }
          blob(G, 0, 0.07, 0.24, 0.03, 0.025, 0.025, col('#e88aa0'), 4, 0);
        },
        0,
        0.34,
        0.14
      );
    } else if (kind === 'fox') {
      const O = col('#e0742a'),
        W = col('#f6eee2'),
        D = col('#2a2222');
      g.add(
        mk(G => {
          for (const a of [-1, 1])
            for (const b of [-1, 1])
              limb(G, [b * 0.11, 0.3, a * 0.24], [b * 0.11, 0.02, a * 0.25], 0.06, 0.05, D, 5);
          blob(G, 0, 0.4, 0, 0.24, 0.23, 0.42, O, 1, 0.03);
          blob(G, 0, 0.32, 0.14, 0.16, 0.14, 0.26, W, 5, 0.02);
        })
      );
      head = part(
        G => {
          blob(G, 0, 0.06, 0.06, 0.2, 0.18, 0.18, O, 2, 0.02);
          limb(G, [0, 0.02, 0.16], [0, -0.03, 0.42], 0.11, 0.02, O, 6);
          blob(G, 0, -0.02, 0.42, 0.035, 0.03, 0.03, D, 3, 0);
          for (const k of [-1, 1]) {
            blob(G, k * 0.1, -0.02, 0.18, 0.08, 0.06, 0.08, W, 4, 0);
            eye(G, k * 0.1, 0.09, 0.17, 0.045, k * 0.4, 0.9);
            G.tri([k * 0.07, 0.18, 0.02], [k * 0.2, 0.45, -0.02], [k * 0.2, 0.14, -0.06], O, null);
            G.tri([k * 0.14, 0.36, -0.01], [k * 0.2, 0.45, -0.02], [k * 0.19, 0.33, -0.03], D, null);
          }
        },
        0,
        0.52,
        0.38
      );
      tail = part(
        G => {
          blob(G, 0, 0.05, -0.15, 0.14, 0.14, 0.2, O, 6, 0.04);
          blob(G, 0, 0.1, -0.4, 0.17, 0.17, 0.24, O, 7, 0.04);
          blob(G, 0, 0.13, -0.64, 0.12, 0.12, 0.13, W, 8, 0.03);
        },
        0,
        0.42,
        -0.36
      );
    } else if (kind === 'seal') {
      const C = pick(rg, [col('#7d848c'), col('#8e8676'), col('#5e646c')]);
      g.add(
        mk(G => {
          blob(G, 0, 0.3, -0.1, 0.4, 0.32, 0.72, C, 1, 0.03);
          blob(G, 0, 0.18, -0.05, 0.3, 0.14, 0.62, mul(C, 1.15), 5, 0.02);
          for (const k of [-1, 1])
            G.tri([k * 0.3, 0.12, 0.15], [k * 0.62, 0.02, 0.0], [k * 0.3, 0.12, -0.12], mul(C, 0.8), null);
          G.tri([0, 0.15, -0.75], [-0.32, 0.06, -1.05], [0.32, 0.06, -1.05], mul(C, 0.8), null);
        })
      );
      head = part(
        G => {
          blob(G, 0, 0.1, 0.08, 0.25, 0.24, 0.26, mul(C, 1.05), 2, 0.02);
          blob(G, 0, 0.03, 0.3, 0.12, 0.09, 0.09, mul(C, 1.2), 3, 0);
          blob(G, 0, 0.07, 0.38, 0.04, 0.03, 0.03, INK, 4, 0);
          for (const k of [-1, 1]) {
            eye(G, k * 0.11, 0.16, 0.24, 0.06, k * 0.3, 0.95);
            for (const q of [-1, 0, 1])
              limb(
                G,
                [k * 0.07, 0.02, 0.36],
                [k * 0.28, 0.04 + q * 0.04, 0.4],
                0.008,
                0.006,
                col('#e8e4dc'),
                3
              );
          }
        },
        0,
        0.5,
        0.5
      );
    } else if (kind === 'puffin') {
      const D = col('#1e2226'),
        OR = col('#ef7a2a');
      g.add(
        mk(G => {
          blob(G, 0, 0.2, 0, 0.14, 0.2, 0.14, D, 1, 0.02);
          blob(G, 0, 0.18, 0.07, 0.1, 0.15, 0.08, CLOTH, 2, 0);
          for (const k of [-1, 1]) {
            limb(G, [k * 0.05, 0.06, 0], [k * 0.05, 0, 0.05], 0.025, 0.025, OR, 3);
            blob(G, k * 0.05, 0, 0.07, 0.04, 0.015, 0.05, OR, 3, 0);
          }
        })
      );
      head = part(
        G => {
          blob(G, 0, 0.05, 0, 0.1, 0.1, 0.1, D, 4, 0);
          blob(G, 0, 0.04, 0.05, 0.085, 0.075, 0.06, CLOTH, 5, 0);
          for (const k of [-1, 1]) blob(G, k * 0.05, 0.06, 0.07, 0.018, 0.018, 0.012, INK, 6, 0);
          G.tri([-0.04, 0.07, 0.09], [0.04, 0.07, 0.09], [0, 0.0, 0.2], OR, null);
          G.tri([-0.04, 0.0, 0.09], [0.04, 0.0, 0.09], [0, 0.07, 0.2], OR, null);
          G.tri([-0.041, 0.05, 0.1], [0.041, 0.05, 0.1], [0, 0.07, 0.12], col('#f2d24a'), null);
        },
        0,
        0.4,
        0.02
      );
    } else {
      const D = col('#1e1e24'); // crow
      g.add(
        mk(G => {
          blob(G, 0, 0.16, 0, 0.11, 0.11, 0.17, D, 1, 0.02);
          G.tri([-0.06, 0.16, -0.14], [0.06, 0.16, -0.14], [0, 0.2, -0.34], D, null);
          for (const k of [-1, 1])
            limb(G, [k * 0.04, 0.07, 0], [k * 0.04, 0, 0.03], 0.012, 0.012, col('#3a3a3a'), 3);
        })
      );
      head = part(
        G => {
          blob(G, 0, 0.03, 0.02, 0.08, 0.075, 0.08, D, 2, 0);
          for (const k of [-1, 1]) blob(G, k * 0.045, 0.05, 0.06, 0.016, 0.016, 0.012, CLOTH, 3, 0);
          G.tri([-0.025, 0.03, 0.08], [0.025, 0.03, 0.08], [0, 0.01, 0.19], col('#3a3a3a'), null);
        },
        0,
        0.26,
        0.13
      );
    }
    g.traverse(m => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = false;
      }
    });
    return { g, head, tail, kind };
  }
  // place one in the world and register it with the animator; gy gives the ground height wherever it wanders
  function critter(parent, kind, x, y, z, ry, rg, o, gy, home) {
    const c = mkCritter(kind, rg, o);
    c.g.position.set(x, y, z);
    c.g.rotation.y = ry;
    parent.add(c.g);
    anim.critters.push(
      Object.assign(c, {
        kind,
        opt: o || {},
        x,
        z,
        y0: y,
        h: ry,
        t: rg() * 10,
        ph: rg() * TAU,
        gy: gy || null,
        hx: home ? home[0] : x,
        hz: home ? home[1] : z,
        hr: home ? home[2] : 0,
        state: 0,
        st: 1 + rg() * 3
      })
    );
    return c;
  }
  function crittersUpdate(dt, list) {
    for (const c of list || anim.critters) {
      c.t += dt;
      c.st -= dt;
      const k = c.kind;
      let bob = 0;
      if (k === 'deer' || k === 'fox' || k === 'rabbit') {
        // wander round home: graze or rest, then move a little way, turning back when too far
        if (c.st < 0) {
          c.state = c.state ? 0 : 1;
          c.st = c.state
            ? k === 'rabbit'
              ? 0.55
              : k === 'fox'
                ? 4 + Math.random() * 3
                : 2 + Math.random() * 2
            : k === 'rabbit'
              ? 1 + Math.random() * 2.5
              : k === 'fox'
                ? 1.5
                : 4 + Math.random() * 4;
          if (c.state) {
            const back = Math.hypot(c.x - c.hx, c.z - c.hz) > c.hr;
            c.h = back
              ? Math.atan2(c.hx - c.x, c.hz - c.z) + (Math.random() - 0.5) * 0.6
              : c.h + (Math.random() - 0.5) * 2.2;
          }
        }
        const sp = c.state ? (k === 'rabbit' ? 1.6 : k === 'fox' ? 1.7 : 0.7) : 0;
        c.x += Math.sin(c.h) * sp * dt;
        c.z += Math.cos(c.h) * sp * dt;
        if (k === 'rabbit') bob = c.state ? Math.sin(Math.min(1, 1 - c.st / 0.55) * Math.PI) * 0.35 : 0;
        else
          bob = c.state ? Math.abs(Math.sin(c.t * (k === 'fox' ? 9 : 6))) * (k === 'fox' ? 0.06 : 0.04) : 0;
        if (c.head) {
          if (k === 'deer')
            c.head.rotation.x +=
              ((c.state ? 0 : Math.sin(c.t * 0.7) > -0.2 ? 0.95 : 0) +
                0.04 * Math.sin(c.t * 3) -
                c.head.rotation.x) *
              Math.min(1, dt * 2.5);
          else c.head.rotation.y = 0.35 * Math.sin(c.t * (k === 'fox' ? 0.9 : 1.7) + c.ph);
        }
        if (c.tail) c.tail.rotation.y = 0.45 * Math.sin(c.t * (c.state ? 7 : 2));
      } else if (k === 'seal') {
        c.g.rotation.z = 0.06 * Math.sin(c.t * 0.8 + c.ph);
        if (c.head)
          c.head.rotation.x = -0.35 * Math.max(0, Math.sin(c.t * 0.35 + c.ph)) + 0.05 * Math.sin(c.t * 2);
      } else if (k === 'puffin') {
        bob = 0.02 * Math.abs(Math.sin(c.t * 2 + c.ph));
        if (c.head) {
          c.head.rotation.y = 0.6 * Math.sin(c.t * 0.6 + c.ph);
          c.head.rotation.z = 0.15 * Math.sin(c.t * 1.3);
        }
        if (c.st < 0) {
          c.st = 2 + Math.random() * 4;
          c.h += (Math.random() - 0.5) * 1.4;
        }
      } else {
        if (c.st < 0) {
          c.st = 1 + Math.random() * 3;
          c.hop = 0.4;
          c.h += (Math.random() - 0.5) * 2;
        }
        if (c.hop > 0) {
          c.hop -= dt;
          bob = Math.sin((1 - c.hop / 0.4) * Math.PI) * 0.18;
          c.x += Math.sin(c.h) * 0.8 * dt;
          c.z += Math.cos(c.h) * 0.8 * dt;
        }
        if (c.head) c.head.rotation.x = Math.max(0, Math.sin(c.t * 3 + c.ph)) * 0.7;
      }
      const y = c.gy ? c.gy(c.x, c.z) : c.y0;
      c.g.position.set(c.x, y + bob, c.z);
      c.g.rotation.y += wrapA(c.h - c.g.rotation.y) * Math.min(1, dt * 4);
    }
  }

  // ---------- cottages: timber-framed with tiles, thatched, stone with slate ----------
  function house(G, x, y, z, w, d, h, ry, wall, roof, wood, o) {
    o = o || {};
    const rg = o.rg || rng((hash2(Math.round(x * 13), Math.round(z * 13), 91) * 1e9) | 0),
      v = o.v !== undefined ? o.v : Math.floor(rg() * 3),
      ac = o.accent || mul(roof, 1.1),
      P = loc(x, y, z, ry),
      u = Math.min(1, h / 3);
    if (DECAY) {
      wall = mix(wall, col('#8a8478'), 0.45);
      roof = mix(roof, col('#6a6660'), 0.45);
    }
    const WIN = col('#2f3b46'),
      STN = mix(mul(wall, 0.72), col('#9a948a'), 0.55),
      FR = v === 0 ? mul(wood, 0.6) : CLOTH,
      WL = v === 2 ? mix(wall, STN, 0.55) : wall;
    G.box(...P(0, -4.2, 0), w + 0.3, 4.2 + 0.7 * u, d + 0.3, STN, ry); // (deep enough for any slope)
    G.box(...P(0, 0.7 * u, 0), w, h - 0.7 * u, d, WL, ry);
    if (v === 2)
      for (let k = 0; k < 14; k++) {
        const sd = k % 4,
          px = sd < 2 ? (rg() - 0.5) * w * 0.9 : (sd === 2 ? -1 : 1) * (w / 2 + 0.03),
          pz = sd < 2 ? (sd ? -1 : 1) * (d / 2 + 0.03) : (rg() - 0.5) * d * 0.9;
        G.box(
          ...P(px, 0.8 * u + rg() * (h - 1.2 * u), pz),
          sd < 2 ? 0.5 : 0.06,
          0.26,
          sd < 2 ? 0.06 : 0.5,
          mul(STN, 1.1),
          ry
        );
      }
    if (v === 0) {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          G.box(...P((sx * w) / 2, 0.7 * u, (sz * d) / 2), 0.24, h - 0.7 * u, 0.24, FR, ry);
      for (const sz of [-1, 1]) {
        const zz = sz * (d / 2 + 0.03);
        G.box(...P(0, h * 0.55, zz), w, 0.18, 0.06, FR, ry);
        limb(G, P(-w / 2, 0.8 * u, zz), P(-w / 2 + 1.0 * u, h * 0.55, zz), 0.07, 0.07, FR, 4);
        limb(G, P(w / 2, 0.8 * u, zz), P(w / 2 - 1.0 * u, h * 0.55, zz), 0.07, 0.07, FR, 4);
      }
    }
    // the roof
    const ov = v === 1 ? 0.75 : 0.5,
      rh = d * (v === 1 ? 0.78 : 0.62),
      top = h + rh,
      eY = h - (v === 1 ? 0.5 : 0.2);
    const A = P(-w / 2 - ov, eY, d / 2 + ov),
      B = P(w / 2 + ov, eY, d / 2 + ov),
      C = P(w / 2 + ov * 0.6, top, 0),
      D = P(-w / 2 - ov * 0.6, top, 0),
      E = P(-w / 2 - ov, eY, -d / 2 - ov),
      F = P(w / 2 + ov, eY, -d / 2 - ov);
    for (const sx of [-1, 1]) {
      G.tri(
        P((sx * w) / 2, h - 0.01, -d / 2),
        P((sx * w) / 2, h - 0.01, d / 2),
        P((sx * w) / 2, top - 0.25, 0),
        WL,
        P(0, h, 0)
      );
      if (v === 0) G.box(...P(sx * (w / 2 + 0.03), h, 0), 0.06, rh - 0.3, 0.18, FR, ry);
      else G.box(...P(sx * (w / 2 + 0.04), h + rh * 0.28, 0), 0.08, 0.5, 0.5, LAMPC, ry);
    }
    const TH = DECAY ? mix(STRAW, col('#6a6050'), 0.55) : STRAW;
    if (v === 1) {
      if (DECAY) {
        slab(G, A, lp3(A, B, 0.45), lp3(D, C, 0.45), D, 0.55, TH, mul(TH, 0.55), mul(TH, 0.82));
        slab(
          G,
          lp3(A, B, 0.45),
          B,
          lp3(B, C, 0.5),
          lp3(lp3(A, B, 0.45), lp3(D, C, 0.45), 0.5),
          0.55,
          TH,
          mul(TH, 0.55),
          mul(TH, 0.82)
        );
        for (let k = 0; k < 5; k++) {
          const t = 0.48 + k * 0.12;
          limb(G, lp3(lp3(A, B, t), lp3(D, C, t), 0.45), lp3(D, C, t), 0.07, 0.07, mul(wood, 0.6), 4);
        }
      } else slab(G, A, B, C, D, 0.55, TH, mul(TH, 0.55), mul(TH, 0.82));
      slab(G, F, E, D, C, 0.55, mul(STRAW, 0.93), mul(STRAW, 0.55), mul(STRAW, 0.82));
      limb(G, lp3(D, C, -0.02), lp3(D, C, 1.02), 0.34, 0.34, mul(STRAW, 0.78), 6);
      for (let k = 0; k < 9; k++) {
        const t = (k + 0.5) / 9;
        limb(
          G,
          lp3(lp3(A, D, 0.98), lp3(B, C, 0.98), t),
          lp3(lp3(F, C, 0.98), lp3(E, D, 0.98), 1 - t),
          0.04,
          0.04,
          mul(STRAW, 0.6),
          3
        );
      }
    } else {
      const RC = v === 2 ? mix(roof, col('#4a4f57'), 0.6) : roof;
      for (const [a, b, c2, d2, k] of [
        [A, B, C, D, 1],
        [F, E, D, C, 0.9]
      ])
        for (let r = 0; r < 4; r++) {
          if (DECAY && rg() < 0.4) {
            for (let q = 0; q < 4; q++)
              limb(
                G,
                lp3(lp3(a, d2, r / 4), lp3(b, c2, r / 4), q / 3),
                lp3(lp3(a, d2, (r + 1) / 4), lp3(b, c2, (r + 1) / 4), q / 3),
                0.06,
                0.06,
                mul(wood, 0.6),
                4
              );
            continue;
          }
          slab(
            G,
            lp3(a, d2, r / 4),
            lp3(b, c2, r / 4),
            lp3(b, c2, (r + 1) / 4),
            lp3(a, d2, (r + 1) / 4),
            0.2,
            mul(RC, k * (r % 2 ? 0.88 : 1.0)),
            mul(RC, 0.5),
            mul(RC, 0.72)
          );
        }
      limb(G, D, C, 0.13, 0.13, mul(RC, 0.65), 5);
    }
    // door with frame, step and a little hood; windows with frames, shutters and flower boxes
    const dz = d / 2;
    G.box(...P(0, 0.45 * u, dz + 0.02), 1.25 * u, 2.1 * u, 0.12, FR, ry);
    G.box(...P(0, 0.5 * u, dz + 0.08), 0.95 * u, 1.9 * u, 0.1, DECAY ? INK : ac, ry);
    G.box(...P(0.3 * u, 1.35 * u, dz + 0.15), 0.1, 0.1, 0.06, GOLDC, ry);
    G.box(...P(0, 0, dz + 0.45), 1.5 * u, 0.42 * u, 0.7 * u, STN, ry);
    if (u > 0.8) {
      const hr0 = v === 1 ? STRAW : roof;
      slab(
        G,
        P(-0.95, 2.85 * u, dz + 0.85),
        P(0.95, 2.85 * u, dz + 0.85),
        P(0.95, 3.15 * u, dz + 0.05),
        P(-0.95, 3.15 * u, dz + 0.05),
        0.12,
        hr0,
        mul(hr0, 0.55),
        mul(hr0, 0.75)
      );
      G.box(...P(0.85, 2.05 * u, dz + 0.22), 0.26, 0.36, 0.26, LAMPC, ry);
    }
    for (const zs of [1, -1])
      for (const sx of w > 3.5 ? [-1, 1] : [1]) {
        const wx = sx * w * 0.31,
          wy = 0.95 * u + 0.25,
          wz = zs * (dz + 0.05),
          wsz = 0.8 * u,
          R2 = zs > 0 ? ry : ry + Math.PI;
        G.box(...P(wx, wy - 0.06, wz), wsz + 0.16, wsz + 0.12, 0.08, FR, ry);
        G.box(...P(wx, wy, wz + zs * 0.03), wsz, wsz, 0.08, WIN, ry);
        if (WG && !DECAY && hash2(Math.round(x * 7 + wx * 13), Math.round(z * 7 + wy * 11), 3) < 0.65)
          WG.box(...P(wx, wy, wz + zs * 0.06), wsz * 0.92, wsz * 0.92, 0.06, CLOTH, ry);
        G.box(...P(wx, wy + wsz * 0.45, wz + zs * 0.07), 0.07, 0.07, 0.04, FR, ry);
        G.box(...P(wx, wy, wz + zs * 0.07), 0.07, wsz, 0.04, FR, ry);
        G.box(...P(wx, wy + wsz / 2, wz + zs * 0.07), wsz, 0.07, 0.04, FR, ry);
        if (zs > 0) {
          for (const k of [-1, 1])
            G.box(...P(wx + k * (wsz / 2 + 0.26), wy, wz + 0.05), 0.42, wsz, 0.08, ac, ry);
          G.box(...P(wx, wy - 0.3, wz + 0.2), wsz + 0.2, 0.25, 0.32, mul(wood, 0.9), ry);
          for (let k = 0; k < 4; k++)
            blob(
              G,
              ...P(wx - wsz * 0.45 + k * wsz * 0.3, wy, wz + 0.22),
              0.13,
              0.13,
              0.13,
              DECAY
                ? col('#6a5038')
                : [col('#e04a5a'), col('#f2d24a'), CLOTH, col('#c86ad0')][(k + (sx > 0 ? 1 : 0)) % 4],
              k,
              0
            );
        }
        if (DECAY) {
          for (const q of [-1, 1])
            limb(
              G,
              P(wx - wsz * 0.6, wy - wsz * 0.3 * q, wz + zs * 0.12),
              P(wx + wsz * 0.6, wy + wsz * 0.3 * q, wz + zs * 0.12),
              0.07,
              0.07,
              mul(wood, 0.75),
              4
            );
        }
      }
    if (DECAY) {
      G.quad(
        P(-w * 0.1, 0.9, d / 2 + 0.13),
        P(-w * 0.05, 0.9, d / 2 + 0.13),
        P(w * 0.08, h - 0.3, d / 2 + 0.13),
        P(w * 0.02, h - 0.3, d / 2 + 0.13),
        mul(wall, 0.45),
        P(0, 1, 0)
      );
    }
    if (DECAY)
      for (let k = 0; k < 16; k++) {
        const sd = k % 3,
          px = sd === 0 ? -w / 2 - 0.1 : sd === 1 ? w / 2 + 0.1 : (rg() - 0.5) * w,
          pz = sd < 2 ? (rg() - 0.5) * d : d / 2 + 0.12;
        blob(
          G,
          ...P(px, 0.3 + rg() * h * 0.9, pz),
          0.6 + rg() * 0.5,
          0.7 + rg() * 0.8,
          0.4,
          mix(col('#3f6e35'), wall, 0.1),
          k,
          0.25
        );
      }
    // the chimney: stone, stepped, with a cap and a pot
    if (o.noChim) return P(0, top + 0.5, 0);
    const chx = -w / 2 - 0.32;
    G.box(...P(chx, -0.3, -d * 0.12), 1.0, h * 0.65 + 0.3, 0.9, STN, ry);
    G.box(...P(chx, h * 0.65 - 0.05, -d * 0.12), 0.72, top - h * 0.65 + 0.9, 0.66, mul(STN, 1.05), ry);
    G.box(...P(chx, top + 0.85, -d * 0.12), 0.92, 0.14, 0.84, mul(STN, 0.8), ry);
    G.frustum(...P(chx, top + 0.99, -d * 0.12), 0.18, 0.15, 0.35, 6, col('#a0563a'));
    // a woodpile against the far gable
    if (v !== 1 && u > 0.8 && !DECAY)
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3 - (i % 2); j++)
          limb(
            G,
            P(w / 2 + 0.25, 0.15 + j * 0.3, -d * 0.35 + i * 0.32 + (j % 2) * 0.16),
            P(w / 2 + 0.95, 0.15 + j * 0.3, -d * 0.35 + i * 0.32 + (j % 2) * 0.16),
            0.15,
            0.15,
            mul(wood, 0.85 + ((i + j) % 3) * 0.08),
            5
          );
    return P(chx, top + 1.4, -d * 0.12);
  }

  // ---------- trees: three round kinds, three pine kinds ----------
  let roundTree = crowned(roundTree_);
  function roundTree_(G, x, y, z, s, leaf, bark, rg, v) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.55 ? 0 : q < 0.8 ? 1 : 2;
    }
    const sd = () => (rg() * 1e6) | 0,
      base = leaf[Math.floor(rg() * leaf.length) % leaf.length],
      HI = c => mul(mix(c, col('#fff3b0'), 0.2), 1.1);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + rg();
      limb(
        G,
        [x + Math.cos(a) * 0.12 * s, y + 0.5 * s, z + Math.sin(a) * 0.12 * s],
        [x + Math.cos(a) * 0.62 * s, y - 0.25, z + Math.sin(a) * 0.62 * s],
        0.15 * s,
        0.05 * s,
        bark,
        4
      );
    }
    const puff = (px, py, pz, r, c) => {
      blob(G, px, py, pz, r, r * 0.86, r, c, sd(), 0.07);
      blob(G, px - 0.12 * r, py + 0.36 * r, pz + 0.08 * r, r * 0.72, r * 0.48, r * 0.72, HI(c), sd(), 0.05);
    };
    if (v === 1) {
      const ty = y + 3.6 * s;
      limb(G, [x, y - 0.3, z], [x, ty, z], 0.24 * s, 0.15 * s, bark, 6);
      puff(x, ty + 1.2 * s, z, 1.7 * s, base);
      return;
    }
    if (v === 2) {
      const ty = y + 2.0 * s,
        fc = rg() < 0.5 ? col('#d8453a') : col('#f6e0ea');
      limb(G, [x, y - 0.3, z], [x, ty, z], 0.3 * s, 0.22 * s, bark, 6);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU + rg() * 0.5;
        limb(
          G,
          [x, ty - 0.2, z],
          [x + Math.cos(a) * 1.7 * s, ty + 1.0 * s, z + Math.sin(a) * 1.7 * s],
          0.15 * s,
          0.08 * s,
          bark,
          5
        );
      }
      blob(G, x, ty + 1.6 * s, z, 3.0 * s, 1.1 * s, 3.0 * s, base, sd(), 0.08);
      blob(G, x - 0.3 * s, ty + 2.2 * s, z + 0.2 * s, 2.2 * s, 0.7 * s, 2.2 * s, HI(base), sd(), 0.06);
      for (let k = 0; k < 14; k++) {
        const a = rg() * TAU,
          d = Math.sqrt(rg()) * 2.6 * s;
        blob(
          G,
          x + Math.cos(a) * d,
          ty + 1.6 * s + Math.sqrt(Math.max(0, 1 - (d / (3.0 * s)) ** 2)) * 1.05 * s,
          z + Math.sin(a) * d,
          0.17 * s,
          0.17 * s,
          0.17 * s,
          fc,
          k,
          0
        );
      }
      return;
    }
    const lean = (rg() - 0.5) * 0.9 * s,
      la = rg() * TAU,
      tx = x + Math.cos(la) * lean,
      tz = z + Math.sin(la) * lean,
      ty = y + 2.5 * s;
    limb(G, [x, y - 0.3, z], [tx, ty, tz], 0.3 * s, 0.17 * s, bark, 6);
    const ba = la + Math.PI * (0.6 + rg() * 0.8),
      bt = [tx + Math.cos(ba) * 1.3 * s, ty + 0.7 * s, tz + Math.sin(ba) * 1.3 * s];
    limb(G, [lerp(x, tx, 0.6), y + 1.5 * s, lerp(z, tz, 0.6)], bt, 0.13 * s, 0.07 * s, bark, 5);
    puff(tx, ty + 1.5 * s, tz, 1.9 * s, base);
    const n = 2 + Math.floor(rg() * 2);
    for (let k = 0; k < n; k++) {
      const a = ba + Math.PI + k * (TAU / (n + 1)) + rg() * 0.5;
      puff(
        tx + Math.cos(a) * 1.45 * s,
        ty + (0.5 + rg() * 0.6) * s,
        tz + Math.sin(a) * 1.45 * s,
        (1.0 + rg() * 0.4) * s,
        mul(base, 0.92 + rg() * 0.12)
      );
    }
    puff(bt[0], bt[1] + 0.35 * s, bt[2], 1.05 * s, mul(base, 0.95));
  }
  // a palm: a curving ringed trunk, a crown of drooping fronds, coconuts
  function palmTree(G, x, y, z, s, P, rg) {
    const bend = rg() * TAU,
      lean = 0.25 + rg() * 0.35,
      n = 7,
      H = 6.5 * s,
      TR = col('#8a6a48');
    let p = [x, y - 0.2, z];
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n,
        q = [x + Math.cos(bend) * lean * H * t * t, y + H * t, z + Math.sin(bend) * lean * H * t * t];
      limb(G, p, q, (0.3 - 0.12 * t) * s, (0.28 - 0.12 * t) * s, mul(TR, i % 2 ? 0.88 : 1.06), 6);
      p = q;
    }
    const top = p,
      FR = mix(P.leaf[0], col('#5a9a3a'), 0.4);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + rg() * 0.3,
        L = (2.6 + rg() * 0.8) * s;
      let prev = top;
      for (let j = 1; j <= 4; j++) {
        const t = j / 4,
          q = [
            top[0] + Math.cos(a) * L * t,
            top[1] + 0.6 * s * Math.sin(t * Math.PI * 0.9) - 1.3 * s * t * t,
            top[2] + Math.sin(a) * L * t
          ],
          w = (0.55 * Math.sin(t * Math.PI) + 0.1) * s,
          nx = -Math.sin(a) * w,
          nz = Math.cos(a) * w;
        G.quad(
          [prev[0] + nx, prev[1], prev[2] + nz],
          [q[0] + nx, q[1], q[2] + nz],
          [q[0], q[1] + 0.12 * s, q[2]],
          [prev[0], prev[1] + 0.12 * s, prev[2]],
          mul(FR, 0.95 + 0.06 * (k % 2)),
          null
        );
        G.quad(
          [prev[0] - nx, prev[1], prev[2] - nz],
          [q[0] - nx, q[1], q[2] - nz],
          [q[0], q[1] + 0.12 * s, q[2]],
          [prev[0], prev[1] + 0.12 * s, prev[2]],
          mul(FR, 0.82 + 0.06 * (k % 2)),
          null
        );
        prev = q;
      }
    }
    for (let k = 0; k < 3; k++)
      blob(
        G,
        top[0] + Math.cos(k * 2.1) * 0.32 * s,
        top[1] - 0.35 * s,
        top[2] + Math.sin(k * 2.1) * 0.32 * s,
        0.22 * s,
        0.24 * s,
        0.22 * s,
        col('#6a4a2a'),
        k,
        0
      );
  }
  // a cone whose skirt is cut into drooping points
  function starCone(G, x, y, z, r, h, n, c, rot, droop) {
    const ap = [x, y + h, z],
      ins = [x, y + h * 0.2, z];
    for (let k = 0; k < n * 2; k++) {
      const a0 = rot + (k / (n * 2)) * TAU,
        a1 = rot + ((k + 1) / (n * 2)) * TAU,
        o0 = k % 2 === 0,
        r0 = o0 ? r : r * 0.62,
        r1 = o0 ? r * 0.62 : r,
        y0 = o0 ? y - droop : y + h * 0.1,
        y1 = o0 ? y + h * 0.1 : y - droop,
        p0 = [x + Math.cos(a0) * r0, y0, z + Math.sin(a0) * r0],
        p1 = [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1];
      G.tri(p0, p1, ap, o0 ? c : mul(c, 1.07), [x, y + h * 0.3, z]);
      G.tri(p0, p1, ins, mul(c, 0.62), ap);
    }
  }
  function pineTree(G, x, y, z, s, leaf, bark, rg, v) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.5 ? 0 : q < 0.8 ? 1 : 2;
    }
    const c = mul(leaf[1], 0.85 + rg() * 0.2),
      top = mul(mix(c, col('#e8f0a0'), 0.15), 1.1);
    if (v === 2) {
      const wa = rg() * TAU,
        pts = [[x, y - 0.3, z]];
      for (let k = 1; k <= 4; k++) {
        const p = pts[k - 1];
        pts.push([p[0] + Math.cos(wa) * 0.28 * k * s, p[1] + 1.2 * s, p[2] + Math.sin(wa) * 0.28 * k * s]);
      }
      for (let k = 0; k < 4; k++)
        limb(G, pts[k], pts[k + 1], (0.3 - k * 0.05) * s, (0.25 - k * 0.05) * s, bark, 5);
      for (let k = 0; k < 3; k++) {
        const p = pts[2 + Math.min(k, 2)],
          ex = [
            p[0] + Math.cos(wa + (k - 1) * 1.1) * 1.7 * s,
            p[1] + 0.3 * s,
            p[2] + Math.sin(wa + (k - 1) * 1.1) * 1.7 * s
          ];
        limb(G, p, ex, 0.12 * s, 0.06 * s, bark, 4);
        blob(
          G,
          ex[0],
          ex[1] + 0.25 * s,
          ex[2],
          1.5 * s,
          0.45 * s,
          1.2 * s,
          k === 1 ? top : c,
          (rg() * 1e6) | 0,
          0.08
        );
      }
      blob(
        G,
        pts[4][0],
        pts[4][1] + 0.4 * s,
        pts[4][2],
        1.8 * s,
        0.55 * s,
        1.5 * s,
        top,
        (rg() * 1e6) | 0,
        0.08
      );
      return;
    }
    const tiers = v === 1 ? 6 : 4,
      H = v === 1 ? 8.5 : 6.5,
      R0 = v === 1 ? 1.6 : 2.3,
      ld = (rg() - 0.5) * 0.25;
    limb(G, [x, y - 0.3, z], [x + ld * s, y + 1.4 * s, z], 0.26 * s, 0.2 * s, bark, 5);
    for (let k = 0; k < tiers; k++) {
      const t = k / tiers;
      starCone(
        G,
        x + ld * s * t * 2,
        y + (1.0 + t * (H - 2.2)) * s,
        z,
        R0 * (1 - t * 0.78) * s,
        (H / tiers) * 1.6 * s,
        v === 1 ? 6 : 7,
        k === tiers - 1 ? top : mul(c, 0.9 + t * 0.18),
        rg() * TAU,
        0.35 * s
      );
    }
    limb(
      G,
      [x + ld * s * 2, y + (H - 0.6) * s, z],
      [x + ld * s * 2, y + (H + 0.7) * s, z],
      0.08 * s,
      0.01,
      top,
      4
    );
  }
  // bushes: leafy, flowering, gorse
  let bush = crowned(bush_);
  function bush_(G, x, y, z, s, P, rg, v) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.6 ? 0 : q < 0.82 ? 1 : 2;
    }
    const base = v === 2 ? mix(P.leaf[1], col('#3e5a2a'), 0.3) : P.leaf[Math.floor(rg() * 3) % 3],
      n = 3 + Math.floor(rg() * 2);
    for (let k = 0; k < n; k++) {
      const a = rg() * TAU,
        d = k ? 0.55 * s : 0,
        r = (0.7 + rg() * 0.25) * s;
      blob(
        G,
        x + Math.cos(a) * d,
        y + 0.3 * s,
        z + Math.sin(a) * d,
        r,
        r * 0.72,
        r,
        mul(base, 0.9 + rg() * 0.15),
        (rg() * 1e6) | 0,
        0.08
      );
    }
    blob(
      G,
      x - 0.1 * s,
      y + 0.75 * s,
      z,
      0.6 * s,
      0.32 * s,
      0.6 * s,
      mul(mix(base, col('#fff3b0'), 0.2), 1.1),
      (rg() * 1e6) | 0,
      0.05
    );
    if (v > 0) {
      const fc = v === 2 ? col('#f2c230') : pick(rg, [col('#c86ad0'), col('#8fa8e8'), col('#f0a0b8'), CLOTH]),
        fs = v === 2 ? 0.09 : 0.17;
      for (let k = 0; k < (v === 2 ? 16 : 9); k++) {
        const a = rg() * TAU,
          e = 0.2 + rg() * 1.0,
          R = 0.85 * s;
        blob(
          G,
          x + Math.cos(a) * Math.cos(e) * R,
          y + 0.3 * s + Math.sin(e) * R * 0.72,
          z + Math.sin(a) * Math.cos(e) * R,
          fs * s,
          fs * 0.9 * s,
          fs * s,
          fc,
          k,
          0
        );
      }
    }
  }
  // boulders: mossy with a pup, split in two, a little cairn
  function boulder(G, x, y, z, s, P, rg, v, wet) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.6 ? 0 : q < 0.85 ? 1 : 2;
    }
    const c = mul(P.rock[2], wet ? 0.7 : 0.92),
      MOSS = wet ? null : mix(P.grass[0], P.rock[0], 0.25),
      a = rg() * TAU;
    if (v === 0) {
      rock(G, x, y + 0.35 * s, z, 1.3 * s, 0.95 * s, 1.1 * s, c, (rg() * 1e6) | 0, MOSS, a);
      rock(
        G,
        x + Math.cos(a) * 1.5 * s,
        y + 0.12 * s,
        z + Math.sin(a) * 1.5 * s,
        0.5 * s,
        0.4 * s,
        0.5 * s,
        c,
        (rg() * 1e6) | 0,
        null,
        a
      );
      return;
    }
    if (v === 1) {
      for (const k of [-1, 1])
        rock(
          G,
          x + Math.cos(a) * 0.58 * s * k,
          y + 0.42 * s,
          z + Math.sin(a) * 0.58 * s * k,
          0.5 * s,
          1.0 * s,
          1.1 * s,
          mul(c, k > 0 ? 1 : 0.94),
          (rg() * 1e6) | 0,
          MOSS,
          a
        );
      return;
    }
    let yy = y;
    for (let k = 0; k < 4; k++) {
      const r = (0.75 - k * 0.15) * s;
      rock(
        G,
        x + (rg() - 0.5) * 0.15 * s,
        yy + r * 0.45,
        z + (rg() - 0.5) * 0.15 * s,
        r,
        r * 0.5,
        r * 0.9,
        mul(c, 0.95 + k * 0.05),
        (rg() * 1e6) | 0,
        null,
        rg() * TAU
      );
      yy += r * 0.75;
    }
  }

  // ---------- farm pieces ----------
  const fwd = (ry, d) => [-Math.sin(ry) * d, Math.cos(ry) * d]; // the front of a house built with rotation ry
  // barns: red gambrel, weathered with a lean-to, red with a silo
  function barn(G, x, y, z, ry, P, v, rg) {
    rg = rg || rng((hash2(Math.round(x * 9), Math.round(z * 9), 5) * 1e9) | 0);
    if (v === undefined) v = Math.floor(rg() * 3);
    const L = loc(x, y, z, ry),
      BODY = v === 1 ? mul(P.wood, 1.15) : col('#a8402e'),
      RF = v === 1 ? col('#55606a') : col('#4a4f57'),
      STN = mix(P.rock[0], col('#9a948a'), 0.5),
      W = 5.8,
      Lz = 7.4,
      H = 3.4;
    G.box(...L(0, -1.8, 0), W + 0.3, 2.2, Lz + 0.3, STN, ry);
    G.box(...L(0, 0.4, 0), W, H - 0.4, Lz, BODY, ry);
    if (v === 1)
      for (let k = 0; k < 9; k++)
        for (const sz of [-1, 1])
          G.box(
            ...L(-W / 2 + 0.35 + (k * (W - 0.7)) / 8, 0.45, sz * (Lz / 2 + 0.02)),
            0.06,
            H - 0.5,
            0.05,
            mul(BODY, 0.8),
            ry
          );
    const pr = [
        [-W / 2 - 0.35, H - 0.1],
        [-W * 0.37, H + 1.7],
        [0, H + 2.7],
        [W * 0.37, H + 1.7],
        [W / 2 + 0.35, H - 0.1]
      ],
      z0 = -Lz / 2 - 0.35,
      z1 = Lz / 2 + 0.35;
    for (let i = 0; i < 4; i++) {
      const [xa, ya] = pr[i],
        [xb, yb] = pr[i + 1],
        lo = ya < yb;
      const a0 = lo ? [xa, ya] : [xb, yb],
        b0 = lo ? [xb, yb] : [xa, ya];
      for (let r = 0; r < 2; r++) {
        const p = t => [lerp(a0[0], b0[0], t), lerp(a0[1], b0[1], t)],
          q0 = p(r / 2),
          q1 = p((r + 1) / 2);
        slab(
          G,
          L(q0[0], q0[1], z1),
          L(q0[0], q0[1], z0),
          L(q1[0], q1[1], z0),
          L(q1[0], q1[1], z1),
          0.2,
          mul(RF, (i % 2 ? 0.92 : 1) * (r ? 0.9 : 1)),
          mul(RF, 0.5),
          mul(RF, 0.7)
        );
      }
    }
    const gp = [
      [-W / 2, H],
      [-W * 0.35, H + 1.6],
      [0, H + 2.6],
      [W * 0.35, H + 1.6],
      [W / 2, H]
    ];
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        G.tri(
          L(0, H, (sz * Lz) / 2),
          L(gp[i][0], gp[i][1], (sz * Lz) / 2),
          L(gp[i + 1][0], gp[i + 1][1], (sz * Lz) / 2),
          BODY,
          L(0, H, 0)
        );
      for (let i = 0; i < 4; i++)
        limb(
          G,
          L(pr[i][0], pr[i][1] + 0.02, sz * (Lz / 2 + 0.36)),
          L(pr[i + 1][0], pr[i + 1][1] + 0.02, sz * (Lz / 2 + 0.36)),
          0.08,
          0.08,
          CLOTH,
          4
        );
    }
    // big doors with white X braces, a hayloft door spilling hay, a beam and hook at the peak
    const fz = Lz / 2 + 0.04;
    G.box(...L(0, 0, fz), 2.9, 2.75, 0.1, mul(BODY, 0.85), ry);
    for (const k of [-1, 1]) {
      const c0 = k * 0.72;
      limb(G, L(c0 - 0.66, 0.1, fz + 0.07), L(c0 + 0.66, 2.6, fz + 0.07), 0.06, 0.06, CLOTH, 4);
      limb(G, L(c0 + 0.66, 0.1, fz + 0.07), L(c0 - 0.66, 2.6, fz + 0.07), 0.06, 0.06, CLOTH, 4);
    }
    for (const [a, b] of [
      [
        [-1.45, 0],
        [-1.45, 2.75]
      ],
      [
        [1.45, 0],
        [1.45, 2.75]
      ],
      [
        [-1.45, 2.75],
        [1.45, 2.75]
      ],
      [
        [0, 0],
        [0, 2.75]
      ]
    ])
      limb(G, L(a[0], a[1], fz + 0.08), L(b[0], b[1], fz + 0.08), 0.07, 0.07, CLOTH, 4);
    G.box(...L(0, H + 0.3, fz), 1.2, 1.15, 0.1, INK, ry);
    for (let k = 0; k < 4; k++)
      blob(G, ...L(-0.4 + k * 0.27, H + 0.4, fz + 0.15), 0.2, 0.15, 0.18, STRAW, k, 0.2);
    limb(G, L(0, H + 2.3, fz - 0.4), L(0, H + 2.3, fz + 1.1), 0.1, 0.1, P.wood, 4);
    limb(G, L(0, H + 2.3, fz + 1.0), L(0, H + 1.0, fz + 1.0), 0.02, 0.02, col('#d8c9a0'), 3);
    limb(G, L(0, H + 1.0, fz + 1.0), L(0.12, H + 0.8, fz + 1.0), 0.04, 0.03, INK, 3);
    for (const sx of [-1, 1])
      for (const zz of [-1.8, 1.8]) {
        G.box(...L(sx * (W / 2 + 0.03), 1.5, zz), 0.08, 0.8, 0.8, INK, ry);
        G.box(...L(sx * (W / 2 + 0.06), 1.45, zz), 0.06, 0.9, 0.1, CLOTH, ry);
        G.box(...L(sx * (W / 2 + 0.06), 1.85, zz), 0.06, 0.08, 0.9, CLOTH, ry);
      }
    // a cupola on the ridge with a cockerel weathervane
    G.box(...L(0, H + 2.4, 0), 0.95, 0.95, 0.95, CLOTH, ry);
    G.box(...L(0, H + 2.6, 0.5), 0.6, 0.5, 0.05, INK, ry);
    G.frustum(...L(0, H + 3.35, 0), 0.85, 0.1, 0.75, 4, RF, { ry, rot: Math.PI / 4 });
    limb(G, L(0, H + 4.0, 0), L(0, H + 5.0, 0), 0.03, 0.03, INK, 3);
    G.tri(L(-0.35, H + 4.75, 0), L(0.3, H + 4.75, 0), L(0.3, H + 5.2, 0), INK, null);
    G.tri(L(-0.35, H + 4.75, 0), L(-0.55, H + 5.05, 0), L(-0.25, H + 4.9, 0), INK, null);
    if (v === 1) {
      // a lean-to on one side, with crates under it
      const lx = W / 2,
        x1 = lx + 2.4;
      for (const zz of [-Lz / 2 + 0.3, 0, Lz / 2 - 0.3])
        limb(G, L(x1 - 0.15, -0.3, zz), L(x1 - 0.15, 1.9, zz), 0.08, 0.08, P.wood, 4);
      slab(
        G,
        L(x1, 1.95, -Lz / 2),
        L(x1, 1.95, Lz / 2),
        L(lx, H - 0.5, Lz / 2),
        L(lx, H - 0.5, -Lz / 2),
        0.14,
        mul(RF, 0.95),
        mul(RF, 0.5),
        mul(RF, 0.7)
      );
      for (let k = 0; k < 3; k++)
        G.box(
          ...L(lx + 1.0 + (k % 2) * 0.4, k === 2 ? 0.7 : 0, -1 + k * 0.9),
          0.7,
          0.7,
          0.7,
          mul(P.wood, 0.95 + k * 0.05),
          ry + k * 0.2
        );
    }
    if (v === 2) {
      // a round silo with a dome and a ladder
      const sx = -W / 2 - 1.7,
        sz = -Lz / 4;
      for (let k = 0; k < 5; k++)
        G.frustum(...L(sx, -0.3 + k * 1.5, sz), 1.45, 1.45, 1.5, 12, mul(STN, k % 2 ? 0.92 : 1.04));
      blob(G, ...L(sx, 7.2, sz), 1.5, 1.1, 1.5, RF, 5, 0);
      for (const k of [-0.3, 0.3])
        limb(G, L(sx + k, -0.2, sz + 1.5), L(sx + k, 7.0, sz + 1.5), 0.04, 0.04, INK, 3);
      for (let y2 = 0.5; y2 < 7; y2 += 0.5)
        limb(G, L(sx - 0.3, y2, sz + 1.5), L(sx + 0.3, y2, sz + 1.5), 0.03, 0.03, INK, 3);
    }
  }
  // sheep: white, black, grazing with head down
  let sheep = crowned(sheep_);
  function sheep_(G, x, y, z, ry, rg, v) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.12 ? 1 : q < 0.5 ? 2 : 0;
    }
    if (typeof bakedLand === 'function' && !BAKE.off) {
      // (from Blender; as many throws of the dice as before, or the rest of the island would change)
      const k = v === 1 ? 1 : 0.95 + rg() * 0.06;
      for (let i = 0; i < 7; i++) rg();
      if (bakedLand(G, v === 2 ? 'isle sheep grazing' : 'isle sheep', v === 1 ? ['#4a4142', '#2f2a2e'] : [pShade('#f0eadc', k), '#3a3338'], x, y, z, ry - Math.PI / 2, 1.42)) return;
    }
    const W = v === 1 ? col('#3a3434') : mul(col('#f6f2e8'), 0.95 + rg() * 0.06),
      D = col('#2a2626'),
      L = loc(x, y, z, ry - Math.PI / 2);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        limb(G, L(b * 0.17, 0.5, a * 0.3), L(b * 0.17, -0.05, a * 0.3), 0.06, 0.05, D, 4);
    for (const [px, py, pz, r] of [
      [0, 0.72, 0, 0.42],
      [0.12, 0.8, 0.25, 0.3],
      [-0.1, 0.78, -0.25, 0.32],
      [-0.12, 0.94, 0.1, 0.28],
      [0.14, 0.92, -0.15, 0.28],
      [-0.15, 0.68, 0.3, 0.26],
      [0.08, 0.66, -0.38, 0.26]
    ])
      blob(
        G,
        ...L(px, py, pz),
        r,
        r * 0.9,
        r * 1.1,
        mul(W, 0.97 + (((px * 10) | 0) % 3) * 0.03),
        (rg() * 1e6) | 0,
        0.12
      );
    const dn = v === 2,
      hz = dn ? 0.62 : 0.55,
      hy = dn ? 0.38 : 0.86;
    blob(G, ...L(0, hy, hz), 0.16, 0.19, 0.2, D, 3, 0.05);
    blob(G, ...L(0, hy - 0.06, hz + 0.14), 0.11, 0.11, 0.12, D, 4, 0.05);
    blob(G, ...L(0, hy + 0.16, hz - 0.02), 0.12, 0.08, 0.11, W, 5, 0.1);
    for (const k of [-1, 1])
      G.tri(
        L(k * 0.1, hy + 0.08, hz - 0.03),
        L(k * 0.12, hy - 0.02, hz),
        L(k * 0.34, hy - 0.02, hz - 0.06),
        D,
        null
      );
    if (!dn)
      for (const k of [-1, 1]) G.box(...L(k * 0.075, hy + 0.04, hz + 0.17), 0.05, 0.05, 0.03, CLOTH, ry);
    blob(G, ...L(0, 0.82, -0.56), 0.1, 0.1, 0.1, W, 6, 0.1);
  }
  // wells: round stone with a tiled roof, a wooden box well, an iron arch with a trough
  function well(G, x, y, z, ry, P, v, rg) {
    rg = rg || rng(5);
    if (v === undefined) v = Math.floor(rg() * 3);
    const L = loc(x, y, z, ry),
      ST = mix(P.rock[0], col('#d9d2c4'), 0.4),
      WD = P.wood,
      RF = P.roof,
      ROPE = col('#d8c9a0'),
      WAT = col('#1e2428');
    if (v === 1) {
      G.box(...L(0, -0.9, 0), 2.0, 1.9, 2.0, WD, ry);
      for (const q of [-0.6, -0.2, 0.2, 0.6])
        for (const sz of [-1, 1]) G.box(...L(q * 1.6, -0.3, sz * 1.02), 0.06, 1.3, 0.05, mul(WD, 0.72), ry);
      G.box(...L(0, 0.95, 0), 2.25, 0.14, 2.25, mul(WD, 0.85), ry);
      G.box(...L(0, 1.06, 0), 1.5, 0.04, 1.5, WAT, ry);
    } else {
      const n = 11;
      for (let c2 = 0; c2 < 3; c2++)
        for (let k = 0; k < n; k++) {
          const a = ry + ((k + (c2 % 2) * 0.5) / n) * TAU;
          G.box(
            x + Math.cos(a) * 1.02,
            y - 0.3 + c2 * 0.42 - (c2 === 0 ? 0.6 : 0),
            z + Math.sin(a) * 1.02,
            0.62,
            0.42 + (c2 === 0 ? 0.6 : 0),
            0.42,
            mul(ST, 0.86 + ((k * 7 + c2 * 3) % 5) * 0.05),
            a + Math.PI / 2
          );
        }
      for (let k = 0; k < n; k++) {
        const a = ry + (k / n) * TAU;
        G.box(
          x + Math.cos(a) * 1.05,
          y + 0.96,
          z + Math.sin(a) * 1.05,
          0.66,
          0.16,
          0.56,
          mul(ST, 1.08),
          a + Math.PI / 2
        );
      }
      G.frustum(x, y + 0.98, z, 0.95, 0.95, 0.04, 12, WAT);
    }
    const rimY = v === 1 ? 1.02 : 1.12;
    if (v === 2) {
      const D = col('#33383d');
      for (const k of [-1, 1]) {
        limb(G, L(k * 1.0, 0.9, 0), L(k * 0.8, 2.4, 0), 0.06, 0.06, D, 4);
        limb(G, L(k * 0.8, 2.4, 0), L(0, 2.8, 0), 0.06, 0.06, D, 4);
      }
      blob(G, ...L(0, 2.85, 0), 0.12, 0.12, 0.12, D, 2, 0);
      G.frustum(...L(0, 2.4, 0), 0.2, 0.2, 0.14, 8, D);
      limb(G, L(0, 2.4, 0), L(0, 1.45, 0), 0.02, 0.02, ROPE, 3);
      G.frustum(...L(0, 1.1, 0), 0.2, 0.25, 0.35, 7, WD);
      G.box(...L(2.2, -0.2, 0.2), 0.95, 0.8, 2.2, ST, ry);
      G.box(...L(2.2, 0.58, 0.2), 0.7, 0.05, 1.95, col('#6cc3d2'), ry);
    } else {
      for (const k of [-1, 1]) G.box(...L(k * 1.08, 0.6, 0), 0.2, 2.3, 0.2, WD, ry);
      limb(G, L(-1.25, 2.0, 0), L(1.35, 2.0, 0), 0.08, 0.08, mul(WD, 0.8), 5);
      limb(G, L(1.35, 2.0, 0), L(1.35, 1.6, 0), 0.04, 0.04, INK, 3);
      limb(G, L(1.35, 1.6, 0), L(1.62, 1.6, 0), 0.05, 0.05, WD, 3);
      const rH = v === 1 ? 1.3 : 1.05,
        A = L(-1.5, 2.75, 1.2),
        B = L(1.5, 2.75, 1.2),
        C = L(1.5, 2.75 + rH, 0),
        D2 = L(-1.5, 2.75 + rH, 0),
        E = L(-1.5, 2.75, -1.2),
        F = L(1.5, 2.75, -1.2),
        RC = v === 1 ? mul(WD, 1.2) : RF;
      for (let r = 0; r < 3; r++) {
        slab(
          G,
          lp3(A, D2, r / 3),
          lp3(B, C, r / 3),
          lp3(B, C, (r + 1) / 3),
          lp3(A, D2, (r + 1) / 3),
          0.12,
          mul(RC, r % 2 ? 0.86 : 1),
          mul(RC, 0.5),
          mul(RC, 0.72)
        );
        slab(
          G,
          lp3(F, C, r / 3),
          lp3(E, D2, r / 3),
          lp3(E, D2, (r + 1) / 3),
          lp3(F, C, (r + 1) / 3),
          0.12,
          mul(RC, r % 2 ? 0.8 : 0.92),
          mul(RC, 0.5),
          mul(RC, 0.72)
        );
      }
      for (const k of [-1, 1])
        G.tri(L(k * 1.08, 2.75, -1.0), L(k * 1.08, 2.75, 1.0), L(k * 1.08, 2.65 + rH, 0), WD, L(0, 2.9, 0));
      limb(G, lp3(D2, C, -0.05), lp3(D2, C, 1.05), 0.07, 0.07, mul(RC, 0.6), 4);
      limb(G, L(0, 2.0, 0), L(0, 1.4, 0), 0.025, 0.025, ROPE, 3);
      G.frustum(...L(0, 1.05, 0), 0.22, 0.27, 0.34, 7, WD);
      G.frustum(...L(0, 1.32, 0), 0.27, 0.27, 0.04, 7, INK);
    }
    G.frustum(...L(0.75, rimY, 0.62), 0.2, 0.25, 0.34, 7, mul(WD, 0.9));
    G.frustum(...L(-1.35, -0.05, 1.25), 0.24, 0.3, 0.42, 7, mul(WD, 0.9));
    G.frustum(...L(-1.35, 0.35, 1.25), 0.24, 0.24, 0.03, 7, col('#6cc3d2'));
    for (let k = 0; k < 5; k++) {
      const a = k * 1.3 + 0.4,
        d = 1.5;
      blob(G, ...L(Math.cos(a) * d, 0.12, Math.sin(a) * d), 0.24, 0.2, 0.24, P.leaf[k % 3], k, 0.1);
      blob(
        G,
        ...L(Math.cos(a) * d, 0.36, Math.sin(a) * d),
        0.08,
        0.08,
        0.08,
        [col('#e04a5a'), col('#f2d24a'), CLOTH][k % 3],
        k,
        0
      );
    }
  }
  // hay: a beehive rick under a weighted rope net, a field of stooks, a Dutch hay barrack
  function haystack(G, x, y, z, rg, v, P) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.45 ? 0 : q < 0.75 ? 1 : 2;
    }
    const H1 = col('#dcbc5a'),
      H2 = col('#c9a648'),
      ROPE = col('#7a5a3a'),
      WD = P ? P.wood : col('#8a6a48');
    if (v === 0) {
      G.frustum(x, y - 0.1, z, 1.5, 1.75, 1.0, 10, H2);
      G.frustum(x, y + 0.9, z, 1.75, 1.3, 1.1, 10, H1);
      G.frustum(x, y + 2.0, z, 1.3, 0.15, 1.4, 10, mul(H1, 1.06));
      limb(G, [x, y + 3.1, z], [x, y + 3.9, z], 0.06, 0.04, ROPE, 4);
      const q = [
        [0.25, 3.3],
        [1.25, 2.25],
        [1.8, 1.3],
        [1.72, 0.65]
      ];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.2,
          c = Math.cos(a),
          s = Math.sin(a);
        for (let i = 0; i < 3; i++)
          limb(
            G,
            [x + c * q[i][0], y + q[i][1], z + s * q[i][0]],
            [x + c * q[i + 1][0], y + q[i + 1][1], z + s * q[i + 1][0]],
            0.04,
            0.04,
            ROPE,
            3
          );
        rock(G, x + c * 1.78, y + 0.4, z + s * 1.78, 0.26, 0.3, 0.26, col('#8a8680'), k + 3, null);
      }
      for (let k = 0; k < 8; k++) {
        const a = k * 0.8;
        limb(
          G,
          [x + Math.cos(a) * 1.7, y + 0.6 + (k % 3) * 0.4, z + Math.sin(a) * 1.7],
          [x + Math.cos(a + 0.2) * 2.05, y + 0.4 + (k % 3) * 0.4, z + Math.sin(a + 0.2) * 2.05],
          0.03,
          0.01,
          H1,
          3
        );
      }
      return;
    }
    if (v === 1) {
      for (let n = 0; n < 3; n++) {
        const sx = x + (n - 1) * 1.9,
          sz = z + [0.3, -0.4, 0.5][n];
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * TAU + n,
            c = Math.cos(a),
            s = Math.sin(a);
          limb(
            G,
            [sx + c * 0.55, y - 0.1, sz + s * 0.55],
            [sx + c * 0.12, y + 1.4, sz + s * 0.12],
            0.2,
            0.12,
            k % 2 ? H1 : H2,
            5
          );
          limb(
            G,
            [sx + c * 0.12, y + 1.4, sz + s * 0.12],
            [sx + c * 0.38, y + 2.0, sz + s * 0.38],
            0.12,
            0.2,
            H1,
            5
          );
        }
        G.frustum(sx, y + 1.12, sz, 0.32, 0.32, 0.12, 8, ROPE);
      }
      limb(G, [x + 3.2, y - 0.2, z + 0.5], [x + 3.0, y + 2.2, z + 0.4], 0.04, 0.04, col('#8a6a48'), 4);
      for (const k of [-1, 0, 1])
        limb(
          G,
          [x + 3.0 + k * 0.12, y + 2.2, z + 0.4],
          [x + 3.0 + k * 0.14, y + 2.8, z + 0.4],
          0.02,
          0.01,
          INK,
          3
        );
      limb(G, [x + 2.86, y + 2.2, z + 0.4], [x + 3.14, y + 2.2, z + 0.4], 0.025, 0.025, INK, 3);
      return;
    }
    const RF = P ? P.roof : col('#8a4a3a'),
      h = 2.2 + rg() * 1.0;
    for (let a = 0; a < 4; a++) {
      const px = x + (a < 2 ? -1 : 1) * 1.6,
        pz = z + (a % 2 ? -1 : 1) * 1.6;
      limb(G, [px, y - 0.3, pz], [px, y + 5.4, pz], 0.1, 0.09, WD, 5);
      for (let k = 0; k < 5; k++) G.box(px, y + 0.6 + k * 0.9, pz, 0.26, 0.07, 0.26, INK, 0);
    }
    G.box(x, y - 0.1, z, 3.0, h, 3.0, H2, 0);
    blob(G, x, y + h - 0.1, z, 1.6, 0.6, 1.6, H1, (rg() * 1e6) | 0, 0.1);
    G.frustum(x, y + h + 0.75, z, 2.6, 0.15, 1.5, 4, RF, { rot: Math.PI / 4 });
    G.frustum(x, y + h + 0.6, z, 2.7, 2.6, 0.16, 4, mul(RF, 0.7), { rot: Math.PI / 4 });
    limb(G, [x + 1.75, y + 3.6, z + 1.75], [x + 2.5, y - 0.2, z + 2.7], 0.05, 0.05, WD, 3);
    for (let y2 = 0.3; y2 < 3.5; y2 += 0.45) {
      const t = (y2 + 0.2) / 3.8;
      limb(
        G,
        [lerp(x + 2.5, x + 1.75, t) - 0.25, y + y2, lerp(z + 2.7, z + 1.75, t) + 0.2],
        [lerp(x + 2.5, x + 1.75, t) + 0.25, y + y2, lerp(z + 2.7, z + 1.75, t) - 0.2],
        0.03,
        0.03,
        WD,
        3
      );
    }
  }
  // washing: shirts and trousers, big sheets in the wind, a mixed line with a basket
  function washLine(G, x, y, z, ry, P, rg, v) {
    if (v === undefined) v = Math.floor(rg() * 3);
    const L = loc(x, y, z, ry),
      ROPE = col('#d8c9a0'),
      span = 2.6,
      hy = 2.15,
      sag = 0.3,
      ly = t => hy - sag * (1 - (t / span) ** 2),
      wind = 0.2;
    for (const k of [-1, 1]) {
      limb(G, L(k * span, -0.3, 0), L(k * span, hy + 0.12, 0), 0.07, 0.06, P.wood, 4);
      limb(G, L(k * span, hy, -0.35), L(k * span, hy, 0.35), 0.05, 0.05, P.wood, 3);
    }
    let prev = null;
    for (let i = 0; i <= 8; i++) {
      const t = -span + (i / 8) * span * 2,
        p = L(t, ly(t), 0);
      if (prev) limb(G, prev, p, 0.015, 0.015, ROPE, 3);
      prev = p;
    }
    const CL = [P.accent, CLOTH, col('#5b86b0'), col('#e3c25a'), col('#c8665a'), col('#7fae8a')],
      kinds =
        v === 0
          ? ['shirt', 'trousers', 'shirt', 'sock', 'sock']
          : v === 1
            ? ['sheet', 'sheet']
            : ['shirt', 'dress', 'towel', 'sock', 'trousers'];
    let t = -span + 0.35;
    for (const kd of kinds) {
      const w =
          kd === 'sheet'
            ? 1.15
            : kd === 'sock'
              ? 0.12
              : kd === 'towel'
                ? 0.42
                : kd === 'trousers'
                  ? 0.32
                  : 0.38,
        cx = t + w;
      if (cx + w > span - 0.15) break;
      const y0 = ly(cx) - 0.03,
        c = pick(rg, CL),
        Q = (pts, cc) => G.quad(...pts.map(p => L(...p)), cc || c, null),
        sw = yy => (y0 - yy) * wind;
      if (kd === 'shirt') {
        Q([
          [cx - w, y0, 0],
          [cx + w, y0, 0],
          [cx + w * 0.9, y0 - 0.8, sw(y0 - 0.8)],
          [cx - w * 0.9, y0 - 0.8, sw(y0 - 0.8)]
        ]);
        for (const k of [-1, 1])
          Q([
            [cx + k * w, y0, 0],
            [cx + k * (w + 0.34), y0 - 0.14, 0.02],
            [cx + k * (w + 0.28), y0 - 0.45, 0.07],
            [cx + k * w, y0 - 0.3, 0.05]
          ]);
        G.tri(L(cx - 0.12, y0, 0.01), L(cx + 0.12, y0, 0.01), L(cx, y0 - 0.18, 0.02), mul(c, 0.7), null);
      } else if (kd === 'trousers') {
        const TC = col('#4a5a78');
        for (const k of [-1, 1])
          Q(
            [
              [cx + k * 0.02, y0, 0],
              [cx + k * w, y0, 0],
              [cx + k * w * 0.95, y0 - 1.0, sw(y0 - 1)],
              [cx + k * 0.1, y0 - 1.0, sw(y0 - 1)]
            ],
            TC
          );
      } else if (kd === 'dress')
        Q([
          [cx - w * 0.6, y0, 0],
          [cx + w * 0.6, y0, 0],
          [cx + w * 1.1, y0 - 1.1, sw(y0 - 1.1)],
          [cx - w * 1.1, y0 - 1.1, sw(y0 - 1.1)]
        ]);
      else if (kd === 'sheet') {
        Q([
          [cx - w, ly(cx - w) - 0.03, 0],
          [cx, y0, 0],
          [cx, y0 - 1.35, 0.35],
          [cx - w, y0 - 1.3, sw(y0 - 1.3)]
        ]);
        Q(
          [
            [cx, y0, 0],
            [cx + w, ly(cx + w) - 0.03, 0],
            [cx + w, y0 - 1.3, sw(y0 - 1.3)],
            [cx, y0 - 1.35, 0.35]
          ],
          mul(c, 0.9)
        );
      } else if (kd === 'towel') {
        Q([
          [cx - w, y0, 0],
          [cx + w, y0, 0],
          [cx + w, y0 - 0.7, sw(y0 - 0.7)],
          [cx - w, y0 - 0.7, sw(y0 - 0.7)]
        ]);
        Q(
          [
            [cx - w, y0 - 0.55, sw(y0 - 0.55) + 0.01],
            [cx + w, y0 - 0.55, sw(y0 - 0.55) + 0.01],
            [cx + w, y0 - 0.62, sw(y0 - 0.62) + 0.01],
            [cx - w, y0 - 0.62, sw(y0 - 0.62) + 0.01]
          ],
          CLOTH
        );
      } else {
        Q([
          [cx - 0.1, y0, 0],
          [cx + 0.1, y0, 0],
          [cx + 0.1, y0 - 0.35, 0.02],
          [cx - 0.1, y0 - 0.35, 0.02]
        ]);
        Q([
          [cx - 0.1, y0 - 0.35, 0.02],
          [cx + 0.1, y0 - 0.35, 0.02],
          [cx + 0.3, y0 - 0.47, 0.03],
          [cx + 0.3, y0 - 0.3, 0.03]
        ]);
      }
      for (const k of [-1, 1]) G.box(...L(cx + k * w * 0.8, y0 - 0.04, 0), 0.06, 0.16, 0.07, P.wood, ry);
      t += w * 2 + (kd === 'sheet' ? 0.06 : 0.22);
    }
    if (v !== 1) {
      G.frustum(...L(0.4, 0, 0.9), 0.42, 0.5, 0.45, 8, col('#b88a4a'));
      G.frustum(...L(0.4, 0.42, 0.9), 0.5, 0.5, 0.06, 8, col('#8a6a3a'));
      blob(G, ...L(0.4, 0.45, 0.9), 0.38, 0.14, 0.38, CLOTH, 4, 0.2);
    }
  }
  // rock outcrops: stepped strata, leaning shards, a split mossy tor
  function outcrop(G, x, y, z, P, rg, v) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.4 ? 0 : q < 0.7 ? 1 : 2;
    }
    const MOSS = mix(P.grass[0], P.rock[0], 0.25);
    if (v === 0) {
      let yy = y - 0.4,
        sx = 2.2 + rg() * 0.8,
        sz = 1.7 + rg() * 0.6,
        ox = 0,
        oz = 0;
      const ry = rg() * TAU;
      for (let k = 0; k < 3 + Math.floor(rg() * 2); k++) {
        const th = 0.45 + rg() * 0.35,
          c = mul(P.rock[k % 2], 0.92 + rg() * 0.14);
        G.box(x + ox, yy, z + oz, sx, th, sz, c, ry + k * 0.12);
        G.box(x + ox, yy + th, z + oz, sx * 0.94, 0.05, sz * 0.94, mul(c, 1.14), ry + k * 0.12);
        yy += th;
        ox += (rg() - 0.5) * 0.5;
        oz += (rg() - 0.5) * 0.5;
        sx *= 0.76;
        sz *= 0.8;
      }
      blob(G, x + ox, yy + 0.05, z + oz, 0.5, 0.2, 0.45, MOSS, 7, 0.1);
      for (let k = 0; k < 7; k++)
        tallGrass(G, x + (rg() - 0.5) * 3.6, y, z + (rg() - 0.5) * 3.2, mul(P.grass[k % 3], 0.9), rg);
      return;
    }
    if (v === 1) {
      const ta = rg() * TAU;
      for (let k = 0; k < 3 + Math.floor(rg() * 2); k++) {
        const a = ta + k * 1.9 + rg() * 0.4,
          d = k ? 1.0 + rg() * 0.7 : 0,
          bx = x + Math.cos(a) * d,
          bz = z + Math.sin(a) * d,
          h = k ? 1.2 + rg() * 1.4 : 3.0 + rg() * 1.6,
          r = k ? 0.45 + rg() * 0.25 : 0.8,
          tl = 0.18 + rg() * 0.2;
        limb(
          G,
          [bx, y - 0.5, bz],
          [bx + Math.cos(ta) * h * tl, y + h, bz + Math.sin(ta) * h * tl],
          r,
          0.04,
          mul(P.rock[k % 2 ? 1 : 0], 0.92 + rg() * 0.15),
          4
        );
      }
      for (let k = 0; k < 6; k++)
        tallGrass(G, x + (rg() - 0.5) * 3, y, z + (rg() - 0.5) * 3, mul(P.grass[k % 3], 0.9), rg);
      return;
    }
    const a = rg() * TAU;
    for (const k of [-1, 1])
      rock(
        G,
        x + Math.cos(a) * 1.0 * k,
        y + 0.5,
        z + Math.sin(a) * 1.0 * k,
        0.9,
        1.4,
        1.5,
        mul(P.rock[1], k > 0 ? 1 : 0.94),
        (rg() * 1e6) | 0,
        MOSS,
        a
      );
    for (let k = 0; k < 4; k++) {
      const b = rg() * TAU,
        d = 2.2 + rg() * 1.2;
      rock(
        G,
        x + Math.cos(b) * d,
        y + 0.1,
        z + Math.sin(b) * d,
        0.35 + rg() * 0.25,
        0.3,
        0.35,
        P.rock[2],
        (rg() * 1e6) | 0,
        null,
        b
      );
    }
  }
  function tallGrass(G, x, y, z, c, rg) {
    for (let k = 0; k < 3; k++) {
      const a = rg() * TAU,
        h = 0.6 + rg() * 0.6,
        lx = Math.cos(a) * 0.32,
        lz = Math.sin(a) * 0.32;
      G.tri(
        [x - lz * 0.35, y - 0.05, z + lx * 0.35],
        [x + lz * 0.35, y - 0.05, z - lx * 0.35],
        [x + lx + lz * 0.1, y + h, z + lz - lx * 0.1],
        c,
        null
      );
    }
  }
  // boats: a painted rowing boat with oars, a little sailing dinghy, a fishing boat with pots and a buoy
  function rowBoat(G, x, y, z, ry, P, rg, v) {
    if (v === undefined) v = Math.floor(rg() * 3);
    if (DECAY) {
      y -= 0.55;
      v = 0;
    }
    const L = loc(x, y, z, ry),
      hl = 2.3,
      st = [-1, -0.6, -0.2, 0.2, 0.6, 0.85, 1],
      w = t => (t >= 1 ? 0.03 : t < 0 ? 0.95 * (1 - 0.25 * t * t) : 0.95 * (1 - t * t)),
      sh = t => 0.8 + 0.2 * t * t + (t > 0 ? 0.14 * t : 0);
    const C1 = v === 2 ? col('#2f5f7a') : v === 1 ? CLOTH : P.accent,
      C2 = v === 1 ? P.accent : CLOTH,
      C3 = col('#2b2b30'),
      sec = t => {
        const hw = w(t),
          g = sh(t);
        return [
          [t * hl, g, -hw],
          [t * hl, 0.45, -hw * 0.96],
          [t * hl, 0.08, -hw * 0.58],
          [t * hl, -0.05, 0],
          [t * hl, 0.08, hw * 0.58],
          [t * hl, 0.45, hw * 0.96],
          [t * hl, g, hw]
        ];
      },
      BC = [C1, C2, C3, C3, C2, C1];
    for (let i = 0; i < st.length - 1; i++) {
      const a = sec(st[i]),
        b = sec(st[i + 1]);
      for (let j = 0; j < 6; j++)
        G.quad(L(...a[j]), L(...b[j]), L(...b[j + 1]), L(...a[j + 1]), BC[j], L(st[i] * hl, 0.7, 0));
      for (const j of [0, 6]) limb(G, L(...a[j]), L(...b[j]), 0.055, 0.055, P.wood, 3);
    }
    const tr = sec(-1);
    for (let j = 0; j < 6; j++)
      G.tri(L(-hl, 0.5, 0), L(...tr[j]), L(...tr[j + 1]), mul(C1, 0.85), L(0, 0.5, 0));
    G.box(...L(0, 0.1, 0), hl * 1.3, 0.05, 0.9, P.wood, ry);
    G.box(...L(-0.5, 0.58, 0), 0.36, 0.07, 1.78, P.wood, ry);
    G.box(...L(0.75, 0.6, 0), 0.32, 0.07, 1.42, P.wood, ry);
    limb(G, L(hl * 1.0, 1.02, 0), L(hl * 1.12, 1.16, 0), 0.06, 0.04, P.wood, 3);
    if (v === 0) {
      for (const k of [-1, 1]) {
        limb(G, L(-1.5, 0.65, k * 0.35), L(1.3, 0.7, k * 0.15), 0.045, 0.045, mul(P.wood, 1.15), 4);
        G.box(...L(1.55, 0.66, k * 0.13), 0.7, 0.04, 0.24, mul(P.wood, 1.15), ry);
      }
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU,
          a2 = ((k + 1) / 8) * TAU;
        limb(
          G,
          L(1.5 + Math.cos(a) * 0.22, 0.18, Math.sin(a) * 0.22),
          L(1.5 + Math.cos(a2) * 0.22, 0.18, Math.sin(a2) * 0.22),
          0.05,
          0.05,
          col('#d8c9a0'),
          3
        );
      }
    } else if (v === 1) {
      limb(G, L(0.75, 0.1, 0), L(0.75, 4.4, 0), 0.06, 0.04, P.wood, 4);
      limb(G, L(0.75, 1.25, 0), L(-1.9, 1.1, 0), 0.05, 0.05, P.wood, 4);
      limb(G, L(0.6, 1.33, 0), L(-1.7, 1.22, 0), 0.15, 0.1, CLOTH, 6);
      G.tri(L(0.75, 4.4, 0), L(0.75, 4.1, 0), L(1.35, 4.25, 0), P.accent, null);
      limb(G, L(0.75, 4.3, 0), L(hl * 1.05, 1.0, 0), 0.012, 0.012, INK, 3);
      limb(G, L(0.75, 4.3, 0), L(-hl, 0.9, 0), 0.012, 0.012, INK, 3);
    } else {
      for (let k = 0; k < 3; k++) {
        const px = -1.3 + k * 0.75;
        G.box(...L(px, 0.12, (k % 2) * 0.2 - 0.1), 0.55, 0.42, 0.48, mul(P.wood, 0.9), ry);
        for (const q of [-0.2, 0, 0.2])
          limb(G, L(px + q, 0.54, -0.32), L(px + q, 0.54, 0.12), 0.025, 0.025, INK, 3);
      }
      blob(G, ...L(0.6, 0.35, 0.1), 0.55, 0.25, 0.45, col('#6a6a4a'), 9, 0.25);
      blob(G, ...L(-0.3, 0.55, 1.05), 0.22, 0.3, 0.22, col('#e8792b'), 3, 0);
      limb(G, L(-0.3, 0.85, 1.05), L(-0.3, 0.9, 0.9), 0.02, 0.02, ROPEC(), 3);
    }
  }
  const ROPEC = () => col('#d8c9a0');
  // stairs: a wooden flight with rope rails and lanterns, or a stone flight; at(t) gives [x,y,z,a], a pointing out from the wall
  function stairs(G, n, at, P, rg, v, down) {
    const WD = P.wood,
      ST = mix(P.rock[0], col('#d9d2c4'), 0.4),
      ROPE = ROPEC(),
      posts = [];
    for (let s = 0; s <= n; s++) {
      const [x, y, z, a] = at(s / n),
        ox = Math.cos(a),
        oz = Math.sin(a),
        ry = a + Math.PI / 2;
      if (DECAY && s % 3 !== 0 && rg() < 0.25) continue;
      if (v === 1) {
        G.box(
          x - ox * 0.15,
          y - 0.55,
          z - oz * 0.15,
          0.95,
          0.55,
          1.9,
          mul(ST, 0.88 + ((s * 7) % 3) * 0.07),
          ry
        );
        if (s % 3 === 1)
          blob(G, x + ox * 0.85, y - 0.08, z + oz * 0.85, 0.28, 0.12, 0.28, mix(P.grass[0], ST, 0.3), s, 0.1);
      } else G.box(x, y - 0.16, z, 0.72, 0.16, 1.6, mul(WD, 0.88 + ((s * 5) % 3) * 0.08), ry);
      if (s % 3 === 0 || s === n) {
        const px = x + ox * 0.78,
          pz = z + oz * 0.78;
        limb(
          G,
          [px, y - (v === 1 ? 0.5 : down), pz],
          [px, y + 1.1, pz],
          0.08,
          0.07,
          v === 1 ? mul(ST, 0.8) : mul(WD, 0.8),
          4
        );
        blob(G, px, y + 1.15, pz, 0.11, 0.09, 0.11, v === 1 ? ST : mul(WD, 0.7), s, 0);
        if (v !== 1)
          limb(G, [px, y - 1.4, pz], [x - ox * 0.9, y - 3.0, z - oz * 0.9], 0.05, 0.05, mul(WD, 0.75), 3);
        if (s % 9 === 0 && s > 0) {
          limb(G, [px, y + 1.0, pz], [px + ox * 0.45, y + 1.0, pz + oz * 0.45], 0.03, 0.03, INK, 3);
          G.box(px + ox * 0.45, y + 0.55, pz + oz * 0.45, 0.26, 0.36, 0.26, LAMPC, 0);
          G.frustum(px + ox * 0.45, y + 0.9, pz + oz * 0.45, 0.22, 0.02, 0.18, 4, INK, { rot: Math.PI / 4 });
        }
        posts.push([px, y + 1.0, pz]);
      }
    }
    for (let i = 0; i < posts.length - 1; i++) {
      const a = posts[i],
        b = posts[i + 1];
      let prev = a;
      for (let k = 1; k <= 4; k++) {
        const t = k / 4,
          p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.2, lerp(a[2], b[2], t)];
        limb(G, prev, p, 0.03, 0.03, v === 1 ? INK : ROPE, 3);
        prev = p;
      }
    }
  }
  // sea stacks: cut stone with a grass cap, a tall needle, a natural arch; RC(k) colours the bands from the sea up
  function seaStack(G, cx, cz, rr, hh, P, RC, sr, v) {
    if (v === 2) {
      const a = sr() * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        span = rr * 1.5;
      for (const k of [-1, 1]) seaStack(G, cx + c * span * k, cz + s * span * k, rr * 0.62, hh, P, RC, sr, 0);
      for (let i = 0; i < 6; i++) {
        const t = (i + 0.5) / 6,
          px = cx + c * span * (t * 2 - 1) * 1.05,
          pz = cz + s * span * (t * 2 - 1) * 1.05,
          py = hh - 0.8 + Math.sin(t * Math.PI) * rr * 0.35;
        rock(
          G,
          px,
          py,
          pz,
          span * 0.28,
          rr * 0.34,
          rr * 0.55,
          mul(RC(2), 0.92 + sr() * 0.14),
          (sr() * 1e6) | 0,
          P.grass[0],
          a
        );
      }
      for (let k = 0; k < 4; k++)
        tallGrass(G, cx + (sr() - 0.5) * span, hh + rr * 0.5, cz + (sr() - 0.5) * rr * 0.4, P.grass[1], sr);
      return;
    }
    const n = 10 + Math.round(rr * 2),
      pts = [];
    for (let i = 0; i < n; i++) {
      const b = (i / n) * TAU,
        w = rr * (0.85 + sr() * 0.3);
      pts.push([Math.cos(b) * w, Math.sin(b) * w]);
    }
    const needle = v === 1,
      H = needle ? hh * 1.25 : hh,
      taper = needle ? 0.42 : 0.9,
      tx = (sr() - 0.5) * 0.12,
      tz = (sr() - 0.5) * 0.12,
      topAt = p => H + tx * p[0] + tz * p[1];
    // (a broad foot, a waist the sea has cut, a head that leans over it)
    const ys = [-6, 0.4, 1.7, H * 0.42 + sr() * H * 0.12, H * 0.72, H * 0.88],
      ins = [1.5, 0.7, -0.3, -0.16 * rr, -0.1 * rr, -0.02 * rr],
      K = ys.length,
      sc = (y, k) => lerp(1, taper, clamp(y / H, 0, 1)) + ins[k] / rr;
    for (let i = 0; i < n; i++) {
      const p0 = pts[i],
        p1 = pts[(i + 1) % n];
      for (let k = 0; k < K; k++) {
        const c = mul(RC(k < 2 ? 0 : k < 3 ? 1 : 2), 0.9 + sr() * 0.16),
          y0 = ys[k],
          y0b = y0,
          y1a = k === K - 1 ? topAt(p0) - 0.6 : ys[k + 1],
          y1b = k === K - 1 ? topAt(p1) - 0.6 : ys[k + 1];
        const s00 = sc(y0, k),
          s01 = sc(y1a, k),
          A0 = [cx + p0[0] * s00, y0, cz + p0[1] * s00],
          B0 = [cx + p1[0] * s00, y0b, cz + p1[1] * s00],
          A1 = [cx + p0[0] * s01, y1a, cz + p0[1] * s01],
          B1 = [cx + p1[0] * sc(y1b, k), y1b, cz + p1[1] * sc(y1b, k)];
        G.quad(A0, B0, B1, A1, c, [cx, (y0 + y1a) / 2, cz]);
        if (k < K - 1) {
          const s2 = sc(y1a, k + 1),
            up = s01 > s2;
          G.quad(
            A1,
            B1,
            [cx + p1[0] * s2, y1b, cz + p1[1] * s2],
            [cx + p0[0] * s2, y1a, cz + p0[1] * s2],
            mul(c, up ? 1.12 : 0.7),
            up ? [cx, -99, cz] : [cx, 999, cz]
          );
        }
      }
      const st = sc(H, K - 1),
        e0 = [cx + p0[0] * st * 1.05, topAt(p0) - 0.1, cz + p0[1] * st * 1.05],
        e1 = [cx + p1[0] * st * 1.05, topAt(p1) - 0.1, cz + p1[1] * st * 1.05];
      {
        const m = (p, e) => [lerp(cx, e[0], 0.55), e[1] + rr * (0.2 + 0.1 * Math.sin(p[0] * 1.7 + p[1] * 2.3)), lerp(cz, e[2], 0.55)],
          m0 = m(p0, e0),
          m1 = m(p1, e1),
          gg = mul(P.grass[0], 0.98 + sr() * 0.05);
        G.quad(e0, e1, m1, m0, gg, [cx, -99, cz]);
        G.tri([cx, H + rr * 0.36, cz], m0, m1, mul(gg, 1.05), [cx, -99, cz]);
      }
      G.quad(
        e0,
        e1,
        [e1[0] - (e1[0] - cx) * 0.06, e1[1] - 0.8 - sr() * 0.4, e1[2] - (e1[2] - cz) * 0.06],
        [e0[0] - (e0[0] - cx) * 0.06, e0[1] - 0.8, e0[2] - (e0[2] - cz) * 0.06],
        mul(P.grass[1], 0.8),
        [cx, H, cz]
      );
      if (i % Math.max(2, Math.round(n / 4)) === 0) {
        const sx = p0[0] * sc(H * 0.9, 3) * 1.01,
          sz = p0[1] * sc(H * 0.9, 3) * 1.01,
          L2 = 2 + sr() * 3,
          wv = 0.25;
        G.quad(
          [cx + sx - (p0[1] / rr) * wv, H - 0.7, cz + sz + (p0[0] / rr) * wv],
          [cx + sx + (p0[1] / rr) * wv, H - 0.7, cz + sz - (p0[0] / rr) * wv],
          [cx + sx + (p0[1] / rr) * wv * 0.4, H - 0.7 - L2, cz + sz - (p0[0] / rr) * wv * 0.4],
          [cx + sx - (p0[1] / rr) * wv * 0.4, H - 0.7 - L2, cz + sz + (p0[0] / rr) * wv * 0.4],
          col('#efece2'),
          [cx, H - 1, cz]
        );
      }
    }
    for (let k = 0; k < 5; k++) {
      const p = pts[Math.floor(sr() * n)],
        s2 = sc(H, K - 1) * 0.95;
      blob(G, cx + p[0] * s2, topAt(p) + 0.1, cz + p[1] * s2, 0.22, 0.16, 0.3, CLOTH, k, 0.05);
    }
    if (!needle && rr > 4.2 && sr() < 0.7) pineTree(G, cx, H + 0.3, cz, 0.55, P.leaf, col('#6b4a34'), sr, 2);
    else if (!needle)
      for (let k = 0; k < 4; k++)
        tallGrass(G, cx + (sr() - 0.5) * rr, H + 0.3, cz + (sr() - 0.5) * rr, P.grass[1], sr);
  }
  // fences: post and rail, white pickets, a dry-stone wall; pts is a list of [x,y,z]
  function fenceRun(G, pts, P, rg, v) {
    if (v === undefined) {
      const q = rg();
      v = q < 0.45 ? 0 : q < 0.75 ? 1 : 2;
    }
    const WD = P.wood,
      ST = mix(P.rock[0], col('#cfc8ba'), 0.35);
    if (v === 2) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, z0] = pts[i],
          [x1, y1, z1] = pts[i + 1],
          Ln = Math.hypot(x1 - x0, z1 - z0),
          n = Math.max(1, Math.round(Ln / 0.95)), // (big stones, two and a bit high)
          ry = Math.atan2(z1 - z0, x1 - x0);
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n,
            x = lerp(x0, x1, t),
            z = lerp(z0, z1, t),
            y = lerp(y0, y1, t);
          for (let r = 0; r < (rg() < 0.45 ? 3 : 2); r++)
            rock(
              G,
              x + (rg() - 0.5) * 0.08,
              y + 0.16 + r * 0.4,
              z + (rg() - 0.5) * 0.08,
              0.56 + rg() * 0.1,
              0.3,
              0.42 - r * 0.06,
              mul(ST, 0.82 + rg() * 0.26),
              (rg() * 1e6) | 0,
              r === 2 && rg() < 0.4 ? mix(P.grass[0], ST, 0.3) : null,
              ry
            );
        }
      }
      return;
    }
    let prev = null;
    pts.forEach(p => {
      const [x, y, z] = p,
        h = 1.1 + (rg() - 0.5) * 0.15,
        ln = (rg() - 0.5) * (DECAY ? 0.7 : 0.12);
      limb(G, [x, y - 0.3, z], [x + ln, y + h, z], 0.08, 0.07, WD, 4);
      G.frustum(x + ln, y + h, z, 0.1, 0.02, 0.14, 4, mul(WD, 0.8));
      if (prev) {
        const [px, py, pz] = prev;
        if (v === 0) {
          if (rg() > (DECAY ? 0.55 : 0.1))
            limb(G, [px, py + 0.95, pz], [x, y + 0.95, z], 0.045, 0.045, WD, 3);
          if (rg() > (DECAY ? 0.4 : 0)) limb(G, [px, py + 0.5, pz], [x, y + 0.5, z], 0.045, 0.045, WD, 3);
        } else {
          limb(G, [px, py + 0.85, pz], [x, y + 0.85, z], 0.035, 0.035, CLOTH, 3);
          limb(G, [px, py + 0.35, pz], [x, y + 0.35, z], 0.035, 0.035, CLOTH, 3);
          const n = Math.max(2, Math.round(Math.hypot(x - px, z - pz) / 0.3));
          for (let k = 1; k < n; k++) {
            if (DECAY && rg() < 0.4) continue;
            const t = k / n,
              qx = lerp(px, x, t),
              qz = lerp(pz, z, t),
              qy = lerp(py, y, t);
            limb(G, [qx, qy - 0.1, qz], [qx, qy + 0.95, qz], 0.05, 0.05, CLOTH, 3);
            G.frustum(qx, qy + 0.95, qz, 0.065, 0, 0.16, 4, CLOTH);
          }
        }
      }
      prev = p;
    });
  }

  // ---------- the market: stalls with striped awnings, a covered hall, or boats tied up as a floating market ----------
  const GOODS = {
    fish: { p: 6, c: '#8fa6b4' },
    wool: { p: 9, c: '#f1ece0' },
    hay: { p: 4, c: '#dcbc5a' },
    flour: { p: 8, c: '#efe8d6' },
    apples: { p: 5, c: '#d8453a' },
    cheese: { p: 12, c: '#f0c64a' },
    honey: { p: 14, c: '#e0a22a' },
    eggs: { p: 5, c: '#f4ead8' },
    'dressed stone': { p: 16, c: '#cfc6b4' },
    'basalt slabs': { p: 18, c: '#4a4e54' },
    ochre: { p: 20, c: '#c9783a' },
    'sea salt': { p: 10, c: '#f6f6f2' },
    'lamp oil': { p: 15, c: '#7a5a2a' },
    rope: { p: 8, c: '#c8a870' },
    cloth: { p: 13, c: '#5b86b0' },
    timber: { p: 9, c: '#8a6040' },
    tea: { p: 22, c: '#4a6a3a' },
    spice: { p: 26, c: '#b0402a' },
    tools: { p: 19, c: '#6a6e74' },
    'old coins': { p: 30, c: '#e0b84a' }
  };
  // a few of a good on a counter or in a crate: shapes that say what it is from a distance
  function goodsVis(G, L, lx, ly, lz, good, rg) {
    const c = col((GOODS[good] || { c: '#999' }).c);
    if (good === 'fish') {
      for (let k = 0; k < 4; k++) {
        const p = L(lx - 0.3 + k * 0.2, ly + 0.08, lz + (k % 2) * 0.1);
        blob(G, ...p, 0.08, 0.06, 0.24, c, k, 0.05);
      }
    } else if (good === 'apples' || good === 'eggs') {
      G.box(...L(lx, ly, lz), 0.7, 0.22, 0.45, col('#9a7048'), 0);
      for (let k = 0; k < 6; k++) {
        const p = L(lx - 0.22 + (k % 3) * 0.22, ly + 0.26, lz - 0.1 + Math.floor(k / 3) * 0.2);
        blob(G, ...p, 0.1, good === 'eggs' ? 0.12 : 0.1, 0.1, c, k, 0);
      }
    } else if (good === 'cheese') {
      for (let k = 0; k < 3; k++)
        G.frustum(
          ...L(lx - 0.25 + k * 0.25, ly + (k === 1 ? 0.18 : 0), lz),
          0.2,
          0.2,
          0.16,
          10,
          mul(c, 1 - k * 0.04)
        );
    } else if (good === 'honey' || good === 'lamp oil' || good === 'tea' || good === 'spice') {
      for (let k = 0; k < 4; k++)
        G.frustum(
          ...L(lx - 0.3 + k * 0.2, ly, lz + (k % 2) * 0.12),
          0.08,
          0.07,
          0.24,
          7,
          good === 'honey' ? c : mul(c, 1.1)
        );
    } else if (good === 'cloth' || good === 'rope') {
      for (let k = 0; k < 3; k++) {
        if (good === 'cloth')
          limb(
            G,
            L(lx - 0.35, ly + 0.1 + k * 0.17, lz),
            L(lx + 0.35, ly + 0.1 + k * 0.17, lz),
            0.09,
            0.09,
            pick(rg, [c, col('#c8665a'), col('#e3c25a'), col('#7fae8a')]),
            6
          );
        else G.frustum(...L(lx - 0.25 + k * 0.25, ly, lz), 0.18, 0.18, 0.12, 8, c);
      }
    } else if (good === 'wool' || good === 'flour' || good === 'sea salt' || good === 'hay') {
      for (let k = 0; k < 3; k++)
        blob(G, ...L(lx - 0.25 + k * 0.25, ly + 0.2, lz), 0.16, 0.22, 0.15, c, k + 4, 0.1);
    } else if (good === 'timber') {
      for (let k = 0; k < 5; k++)
        limb(
          G,
          L(lx - 0.4, ly + 0.08 + (k > 2 ? 0.14 : 0), lz - 0.12 + (k % 3) * 0.12),
          L(lx + 0.4, ly + 0.08 + (k > 2 ? 0.14 : 0), lz - 0.12 + (k % 3) * 0.12),
          0.07,
          0.07,
          c,
          5
        );
    } else if (good === 'old coins') {
      G.box(...L(lx, ly, lz), 0.6, 0.3, 0.4, col('#6a4a2a'), 0);
      for (let k = 0; k < 5; k++) G.frustum(...L(lx - 0.18 + k * 0.09, ly + 0.3, lz), 0.06, 0.06, 0.03, 8, c);
    } else {
      for (let k = 0; k < 2; k++)
        G.box(...L(lx - 0.2 + k * 0.38, ly, lz), 0.34, 0.24 + k * 0.08, 0.3, mul(c, 0.95 + k * 0.08), 0);
    }
  }
  // ---- small life along the paths: crates, barrels, benches, lanterns, signposts, nets, a cart, chickens, a woodpile ----
  function crateStack(G, x, y, z, ry, P, rg) {
    const L = loc(x, y, z, ry),
      W = P.wood;
    const n = 1 + Math.floor(rg() * 3);
    for (let k = 0; k < n; k++) {
      const s = 0.55 + rg() * 0.2,
        ox = k === 2 ? 0.2 : k ? 0.62 : 0,
        oy = k === 2 ? 0.62 : 0;
      const c = mul(W, 0.85 + rg() * 0.25);
      G.box(...L(ox, oy - 0.1, 0), s, s + 0.1, s, c, ry + rg() * 0.3);
      G.box(...L(ox, oy + s * 0.45, 0), s + 0.04, 0.06, s + 0.04, mul(c, 0.7), ry);
    }
  }
  function barrel(G, x, y, z, P, rg, lie) {
    const W = P.wood,
      c = mul(W, 0.9 + rg() * 0.2),
      H = mix(col('#3a3a3a'), W, 0.3);
    if (lie) {
      const a = rg() * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a);
      limb(
        G,
        [x - ca * 0.45, y + 0.36, z - sa * 0.45],
        [x + ca * 0.45, y + 0.36, z + sa * 0.45],
        0.36,
        0.36,
        c,
        9
      );
      for (const t of [-0.3, 0.3])
        limb(
          G,
          [x + ca * (t - 0.03), y + 0.36, z + sa * (t - 0.03)],
          [x + ca * (t + 0.03), y + 0.36, z + sa * (t + 0.03)],
          0.38,
          0.38,
          H,
          9
        );
      return;
    }
    G.frustum(x, y - 0.2, z, 0.34, 0.4, 0.6, 10, c);
    G.frustum(x, y + 0.4, z, 0.4, 0.34, 0.5, 10, c);
    for (const h of [0.1, 0.75]) G.frustum(x, y + h, z, 0.405, 0.405, 0.07, 10, H);
    G.frustum(x, y + 0.88, z, 0.33, 0.33, 0.03, 10, mul(c, 0.8));
  }
  function bench(G, x, y, z, ry, P) {
    const L = loc(x, y, z, ry),
      W = P.wood;
    G.box(...L(0, 0.42, 0), 1.7, 0.08, 0.42, W, ry);
    G.box(...L(0, 0.62, 0.2), 1.7, 0.3, 0.06, mul(W, 0.9), ry);
    for (const s of [-0.7, 0.7]) {
      G.box(...L(s, -0.3, 0), 0.1, 0.72, 0.4, mul(W, 0.75), ry);
    }
  }
  function lanternPost(G, x, y, z, P) {
    limb(G, [x, y - 0.4, z], [x, y + 2.3, z], 0.08, 0.065, mul(P.wood, 0.75), 5);
    limb(G, [x, y + 2.2, z], [x + 0.5, y + 2.25, z], 0.04, 0.04, mul(P.wood, 0.75), 4);
    limb(G, [x + 0.5, y + 2.25, z], [x + 0.5, y + 2.0, z], 0.015, 0.015, INK, 3);
    G.box(x + 0.5, y + 1.65, z, 0.28, 0.36, 0.28, LAMPC, 0);
    G.frustum(x + 0.5, y + 2.0, z, 0.24, 0.02, 0.18, 4, INK, { rot: Math.PI / 4 });
  }
  function signpost(G, x, y, z, ry, P, n) {
    const W = P.wood;
    limb(G, [x, y - 0.4, z], [x, y + 2.4, z], 0.08, 0.07, mul(W, 0.8), 5);
    for (let k = 0; k < (n || 2); k++) {
      const a = ry + k * 2.1 + 0.3,
        L = loc(x, y + 1.9 - k * 0.42, z, a);
      G.box(...L(0.55, 0, 0), 1.1, 0.24, 0.06, k % 2 ? mix(W, col('#e8dcc0'), 0.5) : mul(W, 1.15), a);
      G.tri(L(1.1, 0.12, 0.03), L(1.1, -0.12, 0.03), L(1.3, 0, 0.03), mul(W, 1.15), null);
    }
  }
  function netRack(G, x, y, z, ry, P, rg) {
    const L = loc(x, y, z, ry),
      W = mul(P.wood, 0.8),
      NET = mix(col('#6f7f6a'), col('#a89a72'), rg());
    for (const s of [-1.5, 1.5]) limb(G, L(s, -0.3, 0), L(s, 1.9, 0), 0.06, 0.06, W, 4);
    limb(G, L(-1.6, 1.85, 0), L(1.6, 1.85, 0), 0.05, 0.05, W, 4);
    for (let k = 0; k < 6; k++) {
      const x0 = -1.4 + k * 0.5,
        x1 = x0 + 0.5,
        s0 = 0.6 + 0.25 * Math.sin(k * 1.7),
        s1 = 0.6 + 0.25 * Math.sin(k * 1.7 + 1.7);
      G.quad(
        L(x0, 1.82, 0.02),
        L(x1, 1.82, 0.02),
        L(x1, 1.82 - s1 - 0.5, 0.08),
        L(x0, 1.82 - s0 - 0.5, 0.08),
        mul(NET, 0.9 + 0.1 * (k % 2)),
        [x, y - 50, z]
      );
    }
    for (let k = 0; k < 3; k++)
      blob(G, ...L(-0.9 + k * 0.9, 1.85 - 1.1 - 0.2 * k, 0.12), 0.12, 0.12, 0.12, col('#d9a640'), k, 0);
  }
  function cart(G, x, y, z, ry, P, rg) {
    const L = loc(x, y, z, ry),
      W = P.wood;
    G.box(...L(0, 0.55, 0), 1.3, 0.12, 2.0, W, ry);
    for (const s of [-1, 1]) {
      G.box(...L(s * 0.62, 0.67, 0), 0.06, 0.35, 2.0, mul(W, 0.9), ry);
      const c = L(s * 0.72, 0.42, -0.1);
      limb(
        G,
        [c[0] - Math.cos(ry) * 0.04, c[1], c[2] - Math.sin(ry) * 0.04],
        [c[0] + Math.cos(ry) * 0.04, c[1], c[2] + Math.sin(ry) * 0.04],
        0.45,
        0.45,
        mul(W, 0.7),
        10
      );
    }
    limb(G, L(-0.3, 0.55, 1.0), L(-0.25, 0.05, 2.3), 0.04, 0.04, W, 4);
    limb(G, L(0.3, 0.55, 1.0), L(0.25, 0.05, 2.3), 0.04, 0.04, W, 4);
    const goods = [col('#dcbc5a'), col('#7a9a4a'), col('#c8642a')];
    for (let k = 0; k < 4; k++)
      blob(
        G,
        ...L(-0.3 + (k % 2) * 0.6, 0.8, -0.5 + Math.floor(k / 2) * 0.7),
        0.32,
        0.25,
        0.32,
        goods[Math.floor(rg() * 3)],
        k,
        0.1
      );
  }
  function chicken(G, x, y, z, ry, rg) {
    const L = loc(x, y, z, ry),
      w = rg() < 0.6,
      c = w ? col('#f2ece0') : col('#b8652e');
    if (typeof bakedLand === 'function' && bakedLand(G, 'isle hen', [w ? '#f2ece0' : '#b8652e'], x, y, z, ry, 1)) return;
    blob(G, ...L(0, 0.28, 0), 0.2, 0.17, 0.26, c, 1, 0.05);
    blob(G, ...L(0, 0.47, 0.18), 0.1, 0.11, 0.1, c, 2, 0);
    blob(G, ...L(0, 0.58, 0.18), 0.03, 0.05, 0.07, col('#d23a2a'), 3, 0);
    blob(G, ...L(0, 0.46, 0.3), 0.04, 0.03, 0.06, col('#e8a83a'), 5, 0);
    blob(G, ...L(0, 0.34, -0.22), 0.06, 0.12, 0.08, mul(c, 0.85), 4, 0);
    for (const s of [-0.06, 0.06]) limb(G, L(s, 0.14, 0), L(s, 0, 0.02), 0.015, 0.015, col('#e8a83a'), 3);
  }
  function woodpile(G, x, y, z, ry, P) {
    const L = loc(x, y, z, ry),
      W = mul(P.wood, 0.95),
      E = col('#d8b888');
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 5 - r; k++) {
        const px = -0.8 + k * 0.38 + r * 0.19,
          py = 0.15 + r * 0.3;
        limb(G, L(px, py, -0.5), L(px, py, 0.5), 0.15, 0.15, mul(W, 0.9 + ((k + r) % 3) * 0.07), 6);
        G.box(...L(px, py - 0.13, 0.5), 0.24, 0.26, 0.02, E, ry);
      }
  }
  function potPlants(G, x, y, z, P, rg) {
    for (let k = 0; k < 3; k++) {
      const ox = (k - 1) * 0.42,
        s = 0.7 + rg() * 0.4;
      G.frustum(x + ox, y - 0.05, z, 0.14 * s, 0.19 * s, 0.32 * s, 8, col('#b5603a'));
      blob(
        G,
        x + ox,
        y + 0.36 * s,
        z,
        0.2 * s,
        0.18 * s,
        0.2 * s,
        k === 1 ? P.leaf[0] : mix(P.leaf[1], col('#e88aa8'), 0.3),
        k,
        0.15
      );
    }
  }
  function marketStall(G, x, y, z, ry, P, rg, goods, awn) {
    const L = loc(x, y, z, ry),
      WD = P.wood;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        limb(G, L(sx * 1.3, -0.9, sz * 0.8), L(sx * 1.3, sz > 0 ? 2.2 : 2.75, sz * 0.8), 0.06, 0.06, WD, 4);
    G.box(...L(0, 0, 0.55), 2.5, 0.98, 0.6, mul(WD, 1.05), ry);
    G.box(...L(0, 0.1, 0.87), 2.4, 0.7, 0.04, awn, ry);
    G.box(...L(0, 0, -0.65), 2.3, 0.7, 0.5, mul(WD, 0.85), ry);
    // a striped awning with a scalloped edge
    const n = 6;
    for (let i = 0; i < n; i++) {
      const xa = -1.55 + (i * 3.1) / n,
        xb = xa + 3.1 / n,
        c = i % 2 ? CLOTH : awn;
      slab(
        G,
        L(xa, 2.18, 1.35),
        L(xb, 2.18, 1.35),
        L(xb, 2.8, -1.05),
        L(xa, 2.8, -1.05),
        0.05,
        c,
        mul(c, 0.7),
        mul(c, 0.85)
      );
      G.tri(L(xa, 2.14, 1.35), L(xb, 2.14, 1.35), L((xa + xb) / 2, 1.88, 1.38), c, null);
    }
    goods.forEach((g, i) => goodsVis(G, L, -0.8 + i * 0.8, 0.98, 0.5, g, rg));
    goodsVis(G, L, 0.6, 0.7, -0.65, goods[0], rg);
    limb(G, L(1.3, 2.2, 0.8), L(1.65, 2.2, 0.8), 0.03, 0.03, INK, 3);
    G.box(...L(1.65, 1.6, 0.8), 0.06, 0.5, 0.7, mul(WD, 0.8), ry);
    G.box(...L(1.68, 1.7, 0.8), 0.04, 0.3, 0.55, awn, ry);
    person(G, ...L(0, 0, -0.25), ry, awn, rg, 1, rg() < 0.5 ? 0 : 1);
  }
  function market(G, x, y, z, ry, P, rg, v, goods, gy) {
    gy = gy || (() => y);
    const L = loc(x, y, z, ry),
      AW = [P.accent, col('#c8665a'), col('#3f6f8a'), col('#e3c25a'), col('#7fae8a')];
    if (v === 1) {
      const MN = typeof ISLE !== 'undefined' && !BAKE.off && G !== NUL,
        MG = MN ? NUL : G;
      if (MN) isleSet(G, 'yard hall1', [P.wood, P.roof], x, y, z, ry);
      // a covered market hall: a big hipped roof on posts, long tables, a weighing scale and a bell
      for (const sx of [-1, -1 / 3, 1 / 3, 1])
        for (const sz of [-1, 1]) {
          const p = L(sx * 5.4, 0, sz * 3.2);
          limb(MG, [p[0], gy(p[0], p[2]) - 0.3, p[2]], [p[0], y + 3.4, p[2]], 0.16, 0.14, P.wood, 5);
        }
      MG.box(...L(0, -0.3, 0), 12.2, 0.45, 7.4, mix(P.rock[0], col('#d9d2c4'), 0.5), ry);
      MG.frustum(...L(0, 3.3, 0), 1, 0.18, 2.6, 4, P.roof, { sx: 8.6, sz: 5.6, ry, rot: Math.PI / 4 });
      MG.frustum(...L(0, 3.18, 0), 1, 1, 0.14, 4, mul(P.roof, 0.6), {
        sx: 8.7,
        sz: 5.7,
        ry,
        rot: Math.PI / 4
      });
      for (let t = 0; t < 3; t++) {
        const tz = -2 + t * 2;
        MG.box(...L(0, 0.15, tz), 8.5, 0.75, 0.9, mul(P.wood, 1.05), ry);
        for (let i = 0; i < 5; i++)
          goodsVis(G, L, -3.4 + i * 1.7, 0.9, tz, goods[(i + t) % goods.length], rg);
        person(G, ...L(-3 + t * 3, 0.15, tz - 0.9), ry, AW[t], rg, 1, t % 2);
      }
      const sp = L(5, 0.15, 2.4);
      limb(MG, sp, [sp[0], sp[1] + 1.8, sp[2]], 0.05, 0.05, INK, 3);
      limb(MG, L(4.5, 1.95, 2.4), L(5.5, 1.95, 2.4), 0.03, 0.03, INK, 3);
      for (const k of [-0.5, 0.5]) {
        MG.frustum(...L(5 + k, 1.4, 2.4), 0.25, 0.3, 0.05, 8, GOLDC);
        limb(MG, L(5 + k, 1.45, 2.4), L(5 + k, 1.95, 2.4), 0.01, 0.01, INK, 3);
      }
      MG.frustum(...L(0, 2.4, 3.4), 0.28, 0.4, 0.45, 8, GOLDC);
      limb(MG, L(0, 2.85, 3.4), L(0, 3.3, 3.4), 0.03, 0.03, INK, 3);
      for (let k = 0; k < 3; k++)
        person(G, ...L(-4 + k * 3.6, 0.15, 4.4), ry + Math.PI, AW[k + 2], rg, 1, (k + 1) % 2);
      return;
    }
    // a market square: stalls in an arc round a flagpole, bunting strung from the pole, customers and a handcart
    const n = 5,
      pole = L(0, 0, 0),
      pt = [pole[0], gy(pole[0], pole[2]) + 7.5, pole[2]];
    limb(G, [pole[0], gy(pole[0], pole[2]) - 0.3, pole[2]], pt, 0.1, 0.07, P.wood, 5);
    G.tri(
      pt,
      [pt[0], pt[1] - 1.0, pt[2]],
      L(1.8, 7.0, 0).map((v, i) => (i === 1 ? pt[1] - 0.5 : v)),
      P.accent,
      null
    );
    for (let i = 0; i < n; i++) {
      const a = -1.05 + (i * 2.1) / (n - 1) + Math.PI,
        r = 6.6,
        lx = Math.sin(a) * r,
        lz = Math.cos(a) * r,
        p = L(lx, 0, lz),
        sy = gy(p[0], p[2]);
      marketStall(
        G,
        p[0],
        sy,
        p[2],
        ry + a + Math.PI,
        P,
        rg,
        [goods[i % goods.length], goods[(i + 1) % goods.length], goods[(i + 2) % goods.length]],
        AW[i % AW.length]
      );
      const st = [pt[0], pt[1] - 0.3, pt[2]],
        end = [p[0], sy + 2.75, p[2]];
      let prev = st;
      for (let k = 1; k <= 6; k++) {
        const t = k / 6,
          q = lp3(st, end, t);
        q[1] -= Math.sin(t * Math.PI) * 0.9;
        limb(G, prev, q, 0.015, 0.015, INK, 3);
        G.tri(
          q,
          [q[0], q[1] - 0.35, q[2]],
          [(q[0] + prev[0]) / 2, (q[1] + prev[1]) / 2 - 0.05, (q[2] + prev[2]) / 2],
          AW[(i + k) % AW.length],
          null
        );
        prev = q;
      }
    }
    for (let k = 0; k < 4; k++) {
      const p = L((rg() - 0.5) * 6, 0, (rg() - 0.5) * 4 - 1);
      person(G, p[0], gy(p[0], p[2]), p[2], rg() * TAU, AW[(k + 1) % AW.length], rg, 1, k % 2);
    }
    if (typeof ISLE !== 'undefined' && !BAKE.off && G !== NUL) {
      const q = L(-3.2, 0, -1.2);
      isleSet(G, 'yard cart1', [P.wood, P.wood, col('#c8702e')], q[0], gy(q[0], q[2]), q[2], ry + 0.5);
      for (let k = 0; k < 2; k++) { const p = L(2.5 + k * 0.9, 0, -1.8 + k * 0.4); isleSet(G, 'yard barrel1', [P.wood], p[0], gy(p[0], p[2]), p[2], k); }
      goodsVis(NUL, L, 0, 0, 0, goods[0], rg); // (for the dice)
      return;
    }
    const c2 = L(-3.2, 0, -1.2),
      cy = gy(c2[0], c2[2]);
    G.box(c2[0], cy + 0.6, c2[2], 1.6, 0.5, 1.0, P.wood, ry + 0.5);
    for (const k of [-1, 1]) {
      const w = L(-3.2 + Math.cos(0.5) * 0 * k, 0, -1.2 + k * 0.6);
      G.frustum(w[0], cy + 0.55, w[2], 0.45, 0.45, 0.08, 10, INK);
    }
    goodsVis(G, L, -3.2, cy - y + 1.1, -1.2, goods[0], rg);
    for (let k = 0; k < 3; k++) {
      const p = L(2.5 + k * 0.7, 0, -1.8 + (k % 2) * 0.5);
      G.frustum(p[0], gy(p[0], p[2]), p[2], 0.36, 0.36, 0.85, 10, mul(P.wood, 0.9));
    }
  }
  // a floating market: boats tied side by side, each with an awning on poles and goods piled in it
  function floatingMarket(G, x, z, ry, P, rg, goods) {
    const AW = [P.accent, col('#c8665a'), col('#e3c25a'), col('#7fae8a')];
    for (let i = 0; i < 4; i++) {
      const L = loc(x, 0, z, ry),
        b = L(0, 0, i * 2.3),
        awn = AW[i % 4];
      rowBoat(G, b[0], -0.2, b[2], ry, P, rg, 0);
      const LB = loc(b[0], -0.2, b[2], ry);
      for (const sx of [-1, 1])
        for (const sz of [-0.7, 0.7])
          limb(G, LB(sx * 1.0, 0.5, sz), LB(sx * 1.0, 2.1, sz), 0.04, 0.04, P.wood, 3);
      for (let s = 0; s < 4; s++) {
        const xa = -1.2 + s * 0.6,
          c = s % 2 ? CLOTH : awn;
        slab(
          G,
          LB(xa, 2.1, 0.85),
          LB(xa + 0.6, 2.1, 0.85),
          LB(xa + 0.6, 2.35, -0.85),
          LB(xa, 2.35, -0.85),
          0.04,
          c,
          mul(c, 0.7),
          mul(c, 0.85)
        );
      }
      goodsVis(G, LB, -0.6, 0.6, 0, goods[i % goods.length], rg);
      goodsVis(G, LB, 0.6, 0.6, 0, goods[(i + 1) % goods.length], rg);
      person(G, ...LB(0.1, 0.15, -0.2), ry + Math.PI / 2, awn, rg, 1, i % 3);
      if (i > 0) {
        const p0 = L(1.8, 0.6, (i - 1) * 2.3),
          p1 = L(1.8, 0.6, i * 2.3);
        limb(G, p0, p1, 0.02, 0.02, ROPEC(), 3);
      }
    }
  }

  // =====================================================================
  //  ZOUTMOND'S OWN PIECES: the capital of the Kingdoms ("salt mouth").
  //  The town itself is laid out in islands/build-island.js (search "Zoutmond");
  //  the pieces it is built from live here, so each can be improved on its own.
  // =====================================================================

  // a Zoutmond town house: tall and narrow, stepped or plain gable, shutters, flower boxes, and on some a shop with an awning
  const FLW = [col('#c0392b'), col('#e3c25a'), col('#d9a0c0'), col('#f4f1ea')],
    AWN = [col('#b5412f'), col('#3f6f8a'), col('#5f8a4a'), col('#c9785a')],
    SHUT = [col('#3f6f8a'), col('#5f7f5a'), col('#8a3a2e'), null, null];
  // (the look: a stone foot, a painted front with white corner stones, tall windows in white frames with bars, shutters in one colour for the whole
  // house, a door with a step, a light over it and a stoop, windows round the side where the neighbours are lower; on some black timber in the gable)
  function zHouse(G, x, y, z, ry, w, d, h, wall, roof, stepped, shop, P, zr) {
    let smoke = null,
      ridge;
    const DG = DGEO || G,
      L = loc(x, y, z, ry),
      // a flat pane on the front (side 0) or on a side wall (-1 left, 1 right); u along the wall, out: how far it stands off
      pane = (T, sd, u, cy, ww, hh, c, out) => {
        const q = (a, b) => (sd ? L(sd * (w / 2 + out), b, u + a) : L(u + a, b, d / 2 + out));
        T.quad(q(-ww / 2, cy - hh / 2), q(ww / 2, cy - hh / 2), q(ww / 2, cy + hh / 2), q(-ww / 2, cy + hh / 2), c, L(0, cy, 0));
      },
      WIN = col('#33475a'),
      FR = col('#f7f2e6'),
      dark = wall[0] + wall[1] + wall[2] < 1.1,
      trim = dark ? col('#e9ddc4') : mul(wall, 0.72),
      shut = pick(zr, SHUT);
    const win = (sd, u, cy, ww, hh, sh) => {
      pane(G, sd, u, cy, ww + 0.2, hh + 0.2, FR, 0.025);
      pane(G, sd, u, cy, ww, hh, WIN, 0.045);
      if (WG && zr() < (sd ? 0.35 : 0.6)) pane(WG, sd, u, cy, ww * 0.96, hh * 0.97, CLOTH, 0.055);
      // the bars, a sill, a lintel
      pane(DG, sd, u, cy, 0.06, hh, FR, 0.07);
      pane(DG, sd, u, cy + hh * 0.16, ww, 0.06, FR, 0.07);
      if (!sd) {
        DG.box(...L(u, cy - hh / 2 - 0.16, d / 2 + 0.08), ww + 0.34, 0.12, 0.2, FR, ry);
        if (sh) for (const s of [-1, 1]) pane(G, sd, u + s * (ww / 2 + 0.26), cy, 0.28, hh + 0.1, sh, 0.06);
      }
    };
    G.box(...L(0, -2.2, 0), w + 0.24, 2.75, d + 0.24, mix(wall, col('#6f665e'), 0.72), ry);
    G.box(...L(0, 0, 0), w, h, d, wall, ry);
    // corner stones and a white band under each floor
    const nf = Math.max(2, Math.round(h / 2.5)),
      fh = (h - 0.5) / nf,
      two = w > 3.2,
      wide = w > 3.7;
    for (const s of [-1, 1]) for (let q = 0; q < h / 0.62 - 1; q++) if (q % 2) DG.box(...L(s * (w / 2 - 0.14), 0.55 + q * 0.62, d / 2 - 0.02), 0.34, 0.5, 0.14, trim, ry);
    for (let f = 1; f < nf; f++) pane(G, 0, 0, 0.42 + f * fh, w - 0.02, 0.13, trim, 0.03);
    // the door
    const du = two ? (zr() < 0.5 ? -1 : 1) * (w / 2 - 0.85) : 0,
      dc = pick(zr, [col('#2f5f6a'), col('#7a2f26'), col('#3f5f3a'), col('#5a3a24')]);
    pane(G, 0, du, 1.12, 1.16, 2.1, FR, 0.03);
    pane(G, 0, du, 1.05, 0.9, 1.86, dc, 0.055);
    if (WG) pane(WG, 0, du, 1.72, 0.7, 0.34, CLOTH, 0.075);
    DG.box(...L(du, -0.5, d / 2 + 0.36), 1.3, 0.62, 0.7, col('#b9b0a2'), ry);
    for (let f = 0; f < nf; f++) {
      const wy = 0.62 + f * fh + fh * 0.52,
        hh = Math.min(1.5, fh * 0.56),
        us = wide && f ? [-w / 2 + 0.85, 0, w / 2 - 0.85] : two ? [-w / 2 + 0.88, w / 2 - 0.88] : [0];
      for (const u of us) {
        if (f === 0 && Math.abs(u - du) < 1.1) continue;
        win(0, u, wy, wide && f ? 0.6 : 0.74, hh, f && !wide ? shut : null);
        if (f && zr() < 0.42) {
          DG.box(...L(u, wy - hh / 2 - 0.42, d / 2 + 0.2), 0.95, 0.24, 0.32, mul(P.wood, 0.85), ry);
          const fl = pick(zr, FLW);
          for (let q = 0; q < 4; q++) DG.box(...L(u - 0.33 + q * 0.22, wy - hh / 2 - 0.22 + (q % 2) * 0.05, d / 2 + 0.22), 0.2, 0.2, 0.22, q % 3 === 1 ? col('#5f8a4a') : fl, ry + q);
        }
      }
      // round the side, one or two to a floor from the first up
      if (f) for (const s of [-1, 1]) for (const u of f % 2 ? [d * 0.24, -d * 0.2] : [d * 0.24]) win(s, u, wy, 0.6, hh * 0.86, null);
    }
    if (shop) {
      const AWc = pick(zr, AWN);
      for (let q = 0; q < 4; q++) {
        const x0 = -w / 2 + 0.1 + (q * (w - 0.2)) / 4,
          x1 = x0 + (w - 0.2) / 4;
        G.quad(
          L(x0, 2.7, d / 2 + 0.05),
          L(x1, 2.7, d / 2 + 0.05),
          L(x1, 2.2, d / 2 + 1.1),
          L(x0, 2.2, d / 2 + 1.1),
          q % 2 ? col('#f4f1ea') : AWc,
          L((x0 + x1) / 2, 3.5, d / 2)
        );
      }
      limb(DG, L(w / 2 - 0.2, 3.1, d / 2), L(w / 2 - 0.2, 3.1, d / 2 + 1.0), 0.03, 0.03, INK, 3);
      DG.box(...L(w / 2 - 0.2, 2.4, d / 2 + 0.9), 0.06, 0.6, 0.7, mul(P.wood, 0.7), ry);
      DG.box(...L(w / 2 - 0.17, 2.55, d / 2 + 0.9), 0.07, 0.3, 0.4, pick(zr, AWN), ry);
      for (let q = 0; q < 2; q++) {
        const gx = -w / 2 + 0.6 + q * 0.7;
        DG.box(...L(gx, 0, d / 2 + 0.6), 0.55, 0.45, 0.45, mul(P.wood, 1.05), ry);
        DG.box(
          ...L(gx, 0.45, d / 2 + 0.6),
          0.42,
          0.18,
          0.34,
          pick(zr, [col('#c0392b'), col('#e3c25a'), col('#7fae8a'), col('#d98a3a')]),
          ry
        );
      }
    }
    // the gable: stepped for brick fronts, a plain triangle with a hoist beam otherwise
    const gh = w * 0.9;
    if (stepped) {
      for (let q = 0; q < 4; q++) {
        const sw = w * (1 - q / 4.2);
        G.box(...L(0, h + (q * gh) / 4, d / 2 - 0.15), sw, gh / 4, 0.3, wall, ry);
      }
      G.box(...L(0, h + gh, d / 2 - 0.15), 0.5, 0.5, 0.3, mul(wall, 0.9), ry);
    } else {
      G.quad(L(-w / 2, h, d / 2), L(w / 2, h, d / 2), L(0, h + gh, d / 2), L(0, h + gh, d / 2), wall, null);
      limb(G, L(0, h + gh * 0.7, d / 2), L(0, h + gh * 0.7, d / 2 + 0.9), 0.08, 0.08, mul(roof, 0.7), 4);
    }
    // a round window in the gable, or black timber
    win(0, 0, h + gh * 0.24, 0.52, 0.66, null);
    if (!stepped && zr() < 0.5) {
      const tb = col('#4a352a');
      for (const s2 of [-1, 1]) limb(DG, L(s2 * w * 0.44, h + 0.06, d / 2 + 0.04), L(0, h + gh * 0.92, d / 2 + 0.04), 0.075, 0.075, tb, 4);
      limb(DG, L(-w * 0.46, h + 0.06, d / 2 + 0.04), L(w * 0.46, h + 0.06, d / 2 + 0.04), 0.085, 0.085, tb, 4);
      limb(DG, L(-w * 0.27, h + gh * 0.44, d / 2 + 0.04), L(w * 0.27, h + gh * 0.44, d / 2 + 0.04), 0.07, 0.07, tb, 4);
    }
    const A = L(-w / 2 - 0.15, h, d / 2),
      B2 = L(-w / 2 - 0.15, h, -d / 2 - 0.15),
      C = L(0, h + gh, -d / 2 - 0.15),
      D2 = L(0, h + gh, d / 2),
      E = L(w / 2 + 0.15, h, d / 2),
      F = L(w / 2 + 0.15, h, -d / 2 - 0.15);
    slab(G, A, B2, C, D2, 0.18, roof, mul(roof, 0.5), mul(roof, 0.7));
    slab(G, F, E, D2, C, 0.18, mul(roof, 0.9), mul(roof, 0.5), mul(roof, 0.7));
    ridge = L(0, h + gh + (stepped ? 0.5 : 0.05), zr() * 1.6 - 0.8).concat([ry]);
    if (zr() < 0.6) {
      const p = L(w / 2 - 0.7, h + gh * 0.3, -d / 4);
      G.box(p[0], p[1], p[2], 0.62, gh * 0.85, 0.62, mix(wall, col('#8a4a38'), 0.6), ry);
      G.box(p[0], p[1] + gh * 0.85, p[2], 0.78, 0.16, 0.78, col('#5a4a42'), ry);
      if (zr() < 0.3) smoke = [p[0], p[1] + gh * 0.95, p[2]];
    }
    return { ridge, smoke };
  }

  // the circle through three points: the harbour bay is round, so the town is laid out in rings round its middle
  function zCircle(p0, p1, p2) {
    const [ax, az] = p0,
      [bx, bz] = p1,
      [cx, cz] = p2,
      d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz));
    const ux =
        ((ax * ax + az * az) * (bz - cz) +
          (bx * bx + bz * bz) * (cz - az) +
          (cx * cx + cz * cz) * (az - bz)) /
        d,
      uz =
        ((ax * ax + az * az) * (cx - bx) +
          (bx * bx + bz * bz) * (ax - cx) +
          (cx * cx + cz * cz) * (bx - ax)) /
        d;
    return { x: ux, z: uz, r: Math.hypot(ax - ux, az - uz) };
  }

  // cobbles: a paved strip along a line of points [x,z], lying on the ground; every other stone a shade darker
  function cobbles(G, pts, w, gy, P, lift) {
    lift = lift || 0.1;
    const A = mix(P.rock[0], col('#cfc8ba'), 0.5),
      B = mul(A, 0.9),
      K = mul(A, 0.72);
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i],
        q = pts[i + 1],
        dx = q[0] - p[0],
        dz = q[1] - p[1],
        L = Math.hypot(dx, dz) || 1,
        nx = ((-dz / L) * w) / 2,
        nz = ((dx / L) * w) / 2;
      const pp = [p, q].map(o => o);
      const c = i % 2 ? A : B,
        y = (x, z) => gy(x, z) + lift;
      const a1 = [p[0] + nx, 0, p[1] + nz],
        a2 = [p[0] - nx, 0, p[1] - nz],
        b1 = [q[0] + nx, 0, q[1] + nz],
        b2 = [q[0] - nx, 0, q[1] - nz];
      for (const v of [a1, a2, b1, b2]) v[1] = y(v[0], v[2]);
      G.quad(a1, b1, b2, a2, c, [(p[0] + q[0]) / 2, a1[1] - 40, (p[1] + q[1]) / 2]);
      // a kerb of darker stones along both edges
      for (const s of [1, -1]) {
        const e1 = [p[0] + nx * s * 1.08, 0, p[1] + nz * s * 1.08],
          e2 = [q[0] + nx * s * 1.08, 0, q[1] + nz * s * 1.08],
          f1 = [p[0] + nx * s * 0.94, 0, p[1] + nz * s * 0.94],
          f2 = [q[0] + nx * s * 0.94, 0, q[1] + nz * s * 0.94];
        for (const v of [e1, e2, f1, f2]) v[1] = y(v[0], v[2]) + 0.02;
        G.quad(e1, e2, f2, f1, K, [(p[0] + q[0]) / 2, e1[1] - 40, (p[1] + q[1]) / 2]);
      }
    }
  }

  // a paved round square, laid level: on a slope it stands on its own low retaining wall. Returns its height.
  function pavedDisc(G, x, z, r, gy, P) {
    const A = mix(P.rock[0], col('#cfc8ba'), 0.5),
      B = mul(A, 0.91),
      N = 28,
      rings = [0, 0.38, 0.7, 1];
    let lv = -1e9,
      lo = 1e9;
    for (let i = 0; i < N; i++)
      for (const f of [0.5, 1]) {
        const a = (i / N) * TAU,
          h = gy(x + Math.cos(a) * r * f, z + Math.sin(a) * r * f);
        lv = Math.max(lv, h);
        lo = Math.min(lo, h);
      }
    lv = Math.max(lv, gy(x, z)) + 0.15;
    G.frustum(x, lo - 1.5, z, r + 0.35, r + 0.35, lv - lo + 1.45, N, mul(A, 0.75));
    for (let k = 0; k < rings.length - 1; k++)
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * TAU,
          a1 = ((i + 1) / N) * TAU,
          r0 = r * rings[k],
          r1 = r * rings[k + 1],
          P4 = [
            [r0, a0],
            [r1, a0],
            [r1, a1],
            [r0, a1]
          ].map(([rr, a]) => [x + Math.cos(a) * rr, lv + 0.02, z + Math.sin(a) * rr]);
        G.quad(P4[0], P4[1], P4[2], P4[3], (i + k) % 2 ? A : B, [x, lv - 40, z]);
      }
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * TAU,
        px = x + Math.cos(a) * (r + 0.1),
        pz = z + Math.sin(a) * (r + 0.1);
      G.box(px, lv - 0.05, pz, 0.55, 0.3, (r * TAU) / N + 0.08, mul(A, 0.82), -a);
    }
    return lv;
  }

  // the grand stair: wide stone steps straight up from the quay, low walls either side, a lamp every few steps
  function grandStair(G, x0, z0, x1, z1, w, gy, P, lamps) {
    const ST = mix(P.rock[0], col('#d9d2c4'), 0.42),
      NOSE = mul(ST, 0.78),
      WL = mul(ST, 0.86),
      dx = x1 - x0,
      dz = z1 - z0,
      L = Math.hypot(dx, dz),
      ux = dx / L,
      uz = dz / L,
      ry = Math.atan2(-ux, uz),
      n = Math.ceil(L / 1.25);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = x0 + dx * t,
        z = z0 + dz * t,
        y = gy(x, z);
      G.box(x, y - 0.45, z, w, 0.62, L / n + 0.12, i % 2 ? ST : mul(ST, 0.95), ry);
      G.box(x - ((ux * L) / n) * 0.46, y + 0.12, z - ((uz * L) / n) * 0.46, w, 0.06, 0.16, NOSE, ry);
      for (const s of [-1, 1]) {
        const sx = x + uz * s * (w / 2 + 0.3),
          sz = z - ux * s * (w / 2 + 0.3);
        G.box(sx, y - 0.4, sz, 0.55, 1.15, L / n + 0.14, WL, ry);
        if (lamps && i % 6 === 3) {
          limb(G, [sx, y + 0.7, sz], [sx, y + 2.9, sz], 0.06, 0.05, INK, 4);
          (WG || G).box(sx, y + 2.5, sz, 0.32, 0.42, 0.32, LAMPC, 0);
          G.frustum(sx, y + 2.92, sz, 0.28, 0.02, 0.22, 4, INK, { rot: Math.PI / 4 });
          if (lamps.push) lamps.push([sx, y + 2.7, sz]);
        }
      }
    }
  }

  // the Salt Moon: a round fountain, a stone woman on a pedestal holding up a gilded crescent moon
  function saltMoonFountain(G, x, y, z, ry, P) {
    const ST = mix(P.rock[0], col('#e0d9cc'), 0.5),
      DK = mul(ST, 0.8),
      WTR = col('#7fb6c8'),
      GOLD = col('#e2b84a');
    G.frustum(x, y - 0.3, z, 3.4, 3.5, 0.85, 16, ST);
    G.frustum(x, y + 0.5, z, 3.55, 3.55, 0.18, 16, DK);
    G.frustum(x, y + 0.4, z, 3.05, 3.05, 0.08, 16, WTR);
    G.frustum(x, y + 0.4, z, 1.0, 0.8, 1.6, 8, DK);
    G.frustum(x, y + 2.0, z, 1.5, 1.5, 0.2, 8, ST);
    G.frustum(x, y + 2.15, z, 1.35, 1.35, 0.06, 10, WTR);
    // water arcs out of four lions' mouths into the basin
    for (let k = 0; k < 4; k++) {
      const a = ry + (k * Math.PI) / 2 + Math.PI / 4,
        c = Math.cos(a),
        s = Math.sin(a);
      blob(G, x + c * 0.95, y + 1.6, z + s * 0.95, 0.28, 0.26, 0.28, GOLD, k, 0.05);
      let prev = [x + c * 1.1, y + 1.6, z + s * 1.1];
      for (let q = 1; q <= 5; q++) {
        const t = q / 5,
          p = [
            x + c * (1.1 + t * 1.5),
            y + 1.6 + Math.sin(t * Math.PI * 0.6) * 0.5 - t * t * 1.2,
            z + s * (1.1 + t * 1.5)
          ];
        limb(G, prev, p, 0.07, 0.06, col('#cfe9f2'), 4);
        prev = p;
      }
    }
    // the figure: robe, arms raised, the moon held over her head
    const L = loc(x, y + 2.2, z, ry);
    G.frustum(...L(0, 0, 0), 0.55, 0.32, 2.0, 8, ST);
    blob(G, ...L(0, 2.25, 0), 0.28, 0.33, 0.28, ST, 3, 0.04);
    G.frustum(...L(0, 2.45, -0.05), 0.3, 0.18, 0.3, 8, DK);
    for (const sx of [-1, 1]) {
      limb(G, L(sx * 0.3, 1.85, 0), L(sx * 0.45, 2.9, 0.05), 0.11, 0.08, ST, 5);
    }
    {
      const cx = 0,
        cy = 3.45,
        R1 = 0.75;
      let prev = null;
      for (let q = 0; q <= 10; q++) {
        const a = -Math.PI * 0.85 + (q / 10) * Math.PI * 1.7,
          rr = R1 * (1 - 0.35 * Math.pow(Math.cos(a / 2), 6)),
          p = L(cx + Math.sin(a) * rr, cy + Math.cos(a) * rr * 0.9, 0.05);
        if (prev)
          limb(G, prev, p, 0.13 * (1 - Math.abs(q - 5) / 7), 0.13 * (1 - Math.abs(q - 4) / 7), GOLD, 5);
        prev = p;
      }
    }
  }

  // the salt pans: shallow square ponds in a grid, the sea let in and dried off by the sun; white heaps, rakes, a shed
  function saltPans(G, x, z, ry, gy, P, rg, nx, nz) {
    nx = nx || 4;
    nz = nz || 3;
    const L = (lx, lz) => {
        const c = Math.cos(ry),
          s = Math.sin(ry);
        return [x + lx * c - lz * s, z + lx * s + lz * c];
      },
      PW = 3.4,
      PD = 2.6,
      BANK = mix(col('#b9a582'), P.rock[0], 0.3),
      FILL = [col('#9cc7cf'), col('#d6b8c0'), col('#eef0ee'), col('#bfd6d6'), col('#f6f4ef')],
      SALT = col('#f7f6f2');
    let y0 = 1e9;
    const W = nx * (PW + 0.5),
      D = nz * (PD + 0.5);
    y0 = -1e9;
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= nz; j++) {
        const [px, pz] = L(-W / 2 + (i * W) / nx, -D / 2 + (j * D) / nz);
        y0 = Math.max(y0, gy(px, pz));
      }
    y0 += 0.12;
    G.box(x, y0 - 2.6, z, W + 1.2, 2.6, D + 1.2, BANK, ry);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const lx = -W / 2 + ((i + 0.5) * W) / nx,
          lz = -D / 2 + ((j + 0.5) * D) / nz,
          [px, pz] = L(lx, lz),
          f = FILL[Math.floor(rg() * FILL.length)];
        G.box(px, y0, pz, PW, 0.05, PD, f, ry);
        if (f === FILL[2] || f === FILL[4]) {
          for (let k = 0; k < 3; k++) {
            const [hx, hz] = L(lx + (rg() - 0.5) * PW * 0.7, lz + (rg() - 0.5) * PD * 0.6);
            G.frustum(hx, y0 + 0.08, hz, 0.22 + rg() * 0.15, 0.03, 0.2 + rg() * 0.15, 6, SALT);
          }
        }
      }
    for (let i = 0; i <= nx; i++) {
      const [px, pz] = L(-W / 2 + (i * W) / nx, 0);
      G.box(px, y0, pz, 0.4, 0.22, D + 0.4, mul(BANK, 1.08), ry);
    }
    for (let j = 0; j <= nz; j++) {
      const [px, pz] = L(0, -D / 2 + (j * D) / nz);
      G.box(px, y0, pz, W + 0.4, 0.22, 0.4, mul(BANK, 1.08), ry + 0);
    }
    // great white heaps at one end, a shed, a wheelbarrow, rakes
    for (let k = 0; k < 4; k++) {
      const [hx, hz] = L(W / 2 + 1.6 + (k % 2) * 1.9, -D / 2 + 0.9 + k * 1.35),
        s = 1.0 + rg() * 0.5;
      G.frustum(hx, gy(hx, hz) - 0.1, hz, s, 0.12, s * 1.15, 9, SALT);
    }
    {
      const [sx, sz] = L(-W / 2 - 2.6, -D / 2 + 1.4),
        sy = gy(sx, sz);
      G.box(sx, sy - 0.4, sz, 2.6, 2.6, 3.0, mul(P.wood, 1.05), ry);
      G.frustum(sx, sy + 2.2, sz, 1, 0.08, 1.4, 4, P.roof, { sx: 2.3, sz: 2.6, ry, rot: Math.PI / 4 });
      G.box(
        ...(() => {
          const [a, b] = L(-W / 2 - 2.6 + 1.32, -D / 2 + 1.4);
          return [a, sy, b];
        })(),
        0.06,
        1.6,
        1.0,
        mul(P.wood, 0.6),
        ry
      );
    }
    {
      const [bx, bz] = L(W / 2 + 0.9, D / 2 - 0.5),
        by = gy(bx, bz);
      G.box(bx, by + 0.35, bz, 0.7, 0.35, 1.1, P.wood, ry + 0.4);
      G.frustum(bx, by + 0.42, bz, 0.5, 0.1, 0.35, 7, SALT);
    }
    for (let k = 0; k < 2; k++) {
      const [rx, rz] = L(-W / 2 + 1 + k * 3, D / 2 + 0.9);
      limb(G, [rx, y0, rz], [rx + 0.6, y0 + 1.9, rz + 0.3], 0.03, 0.03, P.wood, 3);
    }
    return y0;
  }

  // a guild hall: tall and narrow, a steep roof, a belfry and a spire you can see from the sea
  function guildHall(G, x, y, z, ry, P) {
    const WL = col('#e9dfc8'),
      BR = col('#a8533c'),
      RF = col('#3e4e5e'),
      L = loc(x, y, z, ry),
      WIN = col('#2f3b46'),
      GOLD = col('#e2b84a');
    G.box(...L(0, -2.5, 0), 9.2, 2.6, 7.4, mul(BR, 0.7), ry);
    G.box(...L(0, 0, 0), 9, 8.5, 7, WL, ry);
    for (let f = 0; f < 2; f++)
      for (let c = 0; c < 4; c++) {
        const wx = -3.2 + c * 2.13,
          wy = 1.6 + f * 3.4;
        G.box(...L(wx, wy, 3.52), 1.0, 2.2, 0.06, BR, ry);
        G.box(...L(wx, wy + 0.15, 3.56), 0.7, 1.8, 0.05, WIN, ry);
      }
    G.box(...L(0, 0, 3.52), 2.0, 3.0, 0.08, mul(P.wood, 0.7), ry);
    G.box(...L(0, 3.0, 3.55), 2.6, 0.4, 0.1, GOLD, ry);
    for (let q = 0; q < 5; q++) {
      const sw = 9 * (1 - q / 5.6);
      G.box(...L(0, 8.5 + q * 1.25, 3.2), sw, 1.25, 0.4, BR, ry);
      G.box(...L(0, 8.5 + q * 1.25, -3.2), sw, 1.25, 0.4, BR, ry);
    }
    slab(
      G,
      L(-4.7, 8.4, 3.4),
      L(-4.7, 8.4, -3.4),
      L(0, 14.6, -3.4),
      L(0, 14.6, 3.4),
      0.2,
      RF,
      mul(RF, 0.5),
      mul(RF, 0.7)
    );
    slab(
      G,
      L(4.7, 8.4, -3.4),
      L(4.7, 8.4, 3.4),
      L(0, 14.6, 3.4),
      L(0, 14.6, -3.4),
      0.2,
      mul(RF, 0.9),
      mul(RF, 0.5),
      mul(RF, 0.7)
    );
    // the belfry on the ridge and the spire, with a golden ship for a weathervane
    G.box(...L(0, 13.6, 0), 2.6, 3.4, 2.6, WL, ry);
    for (const [sx, sz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0]
    ])
      G.box(...L(sx * 1.32, 15.0, sz * 1.32), sz ? 1.0 : 0.06, 1.6, sx ? 1.0 : 0.06, INK, ry);
    G.box(...L(0, 17.0, 0), 2.9, 0.3, 2.9, mul(WL, 0.9), ry);
    G.frustum(...L(0, 17.3, 0), 1.9, 0.06, 8.5, 8, RF, { rot: Math.PI / 8 });
    limb(G, L(0, 25.6, 0), L(0, 27.2, 0), 0.04, 0.04, GOLD, 3);
    G.box(...L(0, 27.0, 0), 0.9, 0.25, 0.15, GOLD, ry);
    G.tri(L(0, 27.2, 0), L(0, 28.0, 0), L(0.55, 27.25, 0), GOLD, null);
  }

  // ---------- what an island trades, and one small quest of its own ----------
  const NAMES = [
    'Bram',
    'Fien',
    'Wout',
    'Lotte',
    'Jef',
    'Mieke',
    'Tuur',
    'Roos',
    'Staf',
    'Lien',
    'Warre',
    'Marthe',
    'Pier',
    'Nele',
    'Door',
    'Hanne',
    'Cas',
    'Ilse',
    'Fons',
    'Greet'
  ];
  function islandEconomy(F, rg) {
    const made = ['fish'];
    if (F.hero === 'Windmill') made.push('flour');
    if (F.hero === 'Giant tree') made.push('honey');
    if (F.hero === 'Ruined tower') made.push('old coins');
    made.push('wool');
    made.push(pick(rg, ['apples', 'cheese', 'eggs', 'hay']));
    made.push(
      {
        'Cut stone': 'dressed stone',
        'Basalt columns': 'basalt slabs',
        'Layered strata': 'ochre',
        Fluted: 'sea salt',
        'Green ledges': 'cheese',
        Beach: 'sea salt'
      }[F.cliff]
    );
    const uniq = [...new Set(made)],
      want = ['lamp oil', 'rope', 'cloth', 'timber', 'tea', 'spice', 'tools', 'sea salt'].filter(
        g => !uniq.includes(g)
      );
    if (F.hero === 'Lighthouse') want.unshift('lamp oil');
    const sells = [];
    const pool = uniq.slice();
    while (sells.length < 3 && pool.length) sells.push(pool.splice(Math.floor(rg() * pool.length), 1)[0]);
    const buys = [...new Set([want[0], want[1 + Math.floor(rg() * (want.length - 1))]])];
    const price = (g, k) => Math.round(GOODS[g].p * k * (0.9 + rg() * 0.2));
    return { made: uniq, sells: sells.map(g => [g, price(g, 0.8)]), buys: buys.map(g => [g, price(g, 1.4)]) };
  }
  function islandQuest(F, E, rg) {
    const nm = () => pick(rg, NAMES),
      Q = [];
    if (F.life === 'Abandoned')
      return pick(rg, [
        {
          title: 'The last entry',
          giver: 'A logbook on a table',
          text: 'Dust everywhere, a cup still on the table. The last page of the logbook names another island and a date. Find out where they all went.',
          reward: 'the logbook, and an answer'
        },
        {
          title: 'The bell that rings itself',
          giver: 'Fishers who sail past',
          text: 'Every night a bell rings on the empty island. Dock there and find out who rings it.',
          reward: '20 coins, and a story to tell'
        },
        {
          title: 'Salvage',
          giver: (nm(), 'Floor, a trader'),
          text: 'The old store here still holds good rope and timber. Bring three loads to any market before the winter storms.',
          reward: 'what the trader pays, and first pick of the salvage'
        }
      ]);
    if (F.life === 'Wild')
      return pick(rg, [
        {
          title: 'The white stag',
          giver: (nm(), 'Warre, a naturalist'),
          text: 'There is said to be a white stag on this island. Dock there, and find out where it grazes.',
          reward: '25 coins and a page in the naturalist’s book'
        },
        {
          title: 'Count the seals',
          giver: (nm(), 'Rutger, who counts them'),
          text: 'Sail slowly round the island and count every seal hauled out on the rocks. The colony is watched every year.',
          reward: '15 coins and the seal rocks marked on your chart'
        },
        {
          title: 'Feathers for a quill',
          giver: (nm(), 'Marthe, a scribe'),
          text: 'Puffins nest on the cliff tops here. Walk the edge and pick up three fallen feathers. Do not disturb the nests.',
          reward: 'a fine quill and 10 coins'
        }
      ]);
    const add = (w, f) => Q.push([w, f]);
    if (F.hero === 'Lighthouse')
      add(3, () => {
        const n = nm();
        return {
          title: 'Oil for the lamp',
          giver: n + ', the lighthouse keeper',
          text: 'The lamp drinks a barrel a week and the supply boat is three days late. Bring 2 barrels of lamp oil from any market before the lamp goes dark.',
          reward: '30 coins, and ' + n + ' inks the hidden shoals onto your chart'
        };
      });
    if (F.hero === 'Windmill')
      add(3, () => {
        const n = nm();
        return {
          title: 'A new millstone',
          giver: n + ', the miller',
          text: 'The bed stone cracked in the night. Fetch a new millstone from an island with cut-stone cliffs. It is heavy: your boat will sit low and slow until you are back.',
          reward: '4 sacks of flour to trade, and the mill grinds your grain for free'
        };
      });
    if (F.hero === 'Giant tree')
      add(3, () => {
        const n = nm();
        return {
          title: 'The runaway kite',
          giver: n + ', aged eight',
          text: 'Our kite snapped its string and blew out to sea. A gull saw it caught on a sea stack. Sail close and pick it off the rock.',
          reward: 'a red pennant for your mast, and a pot of honey'
        };
      });
    if (F.hero === 'Ruined tower')
      add(3, () => {
        const n = nm();
        return {
          title: 'Half a map',
          giver: n + ', camping under the tower',
          text: 'We found half a map in the old stair. It shows a stone arch and a cross beneath it. Find the arch, sail through it at low tide, and we split what is there.',
          reward: 'half the treasure, and the other half of the map'
        };
      });
    if (F.caves)
      add(4, () => {
        const n = nm();
        return {
          title: 'The lantern in the cave',
          giver: n + ', the harbourmaster',
          text: 'Every night a lantern burns in the sea cave under the cliff, and nobody owns up to it. Row in and find out who lights it.',
          reward: '25 coins, and whatever you choose to keep quiet about'
        };
      });
    if (F.ledges)
      add(4, () => {
        const n = nm();
        return {
          title: 'Sheep on the ledges',
          giver: n + ', the shepherd',
          text: 'Three of my flock jumped down onto the cliff ledges and will not come up. Sail round the island and spot all three so I can rope them in.',
          reward: 'a bale of wool and a warm jumper'
        };
      });
    if (F.market)
      add(3, () => {
        const g = E.buys[0][0],
          n = nm();
        return {
          title: 'A full hold',
          giver: n + ', at the market',
          text:
            'Nobody has brought ' +
            g +
            ' in a month. Buy 3 ' +
            g +
            ' cheap at another market and sell them here before the next fair.',
          reward: 'a good word at every stall'
        };
      });
    if (F.falls)
      add(2, () => ({
        title: 'Fresh water',
        giver: nm() + ', on the quay',
        text: 'A ketch sits becalmed beyond the stacks and the crew have run dry. Fill casks at the waterfall pool and take them out to her.',
        reward: 'a spare sail patch and a song in your honour'
      }));
    if (F.arch)
      add(2, () => ({
        title: 'Through the arch',
        giver: nm() + ', the fisher on the jetty',
        text: 'Nobody has sailed through the stone arch without touching the sides. I bet you a fish supper you cannot either.',
        reward: 'a fish supper and the fisher’s lucky float'
      }));
    add(2, () => ({
      title: 'The big one',
      giver: nm() + ', fishing off the jetty',
      text: 'There is a fish out there the size of a rowing boat. Follow the diving gulls and you will find where it feeds. Mark the spot for me.',
      reward: 'a better rod, and the spot on your chart'
    }));
    add(2, () => {
      const g = E.sells[0][0];
      return {
        title: 'Post run',
        giver: nm() + ', at the cottage',
        text:
          'My sister lives two islands over and her birthday is tomorrow. Take her this parcel of ' +
          g +
          ', and do not peek.',
        reward: '15 coins and a slice of birthday cake'
      };
    });
    add(1, () => ({
      title: 'Lost in the fog',
      giver: nm() + ', on the quay',
      text: 'A rowing boat went out in the fog and has not come back. Find them, they cannot be far.',
      reward: 'the family’s thanks and a hot meal at any cottage on the island'
    }));
    const t = Q.reduce((a, q) => a + q[0], 0);
    let u = rg() * t;
    for (const q of Q) {
      u -= q[0];
      if (u <= 0) return q[1]();
    }
    return Q[0][1]();
  }

  // ---------- the hero pieces ----------
  function buildHero(heroName, P, tha, hr) {
    const PG0 = PGEO;
    PGEO = null;
    try {
      return buildHero0(heroName, P, tha, hr);
    } finally {
      PGEO = PG0;
    }
  }
  // its windows, among the windows of the island that light up at night
  function heroGlow(HG) {
    const s = HG.scale.x, p = HG.position;
    for (const [n, x, y, z, ry, k] of HG.userData.glow || []) isleSet(WG, n, [], p.x + x * s, p.y + y * s, p.z + z * s, ry, (k || 1) * s);
  }
  function buildHero0(heroName, P, tha, hr) {
    const BARK = col('#6b4a34'),
      STONE = mix(P.rock[0], col('#d9d2c4'), 0.4),
      DARK = col('#24292e'),
      GOLD = col('#e0b84a'),
      LAMP = LAMPC;
    let heroR = 6;
    const HG = new THREE.Group(),
      smoke = [],
      people = [],
      da = tha + Math.PI,
      dX = Math.cos(da),
      dZ = Math.sin(da),
      oX = Math.cos(tha),
      oZ = Math.sin(tha),
      // (stage 8: hero-parts.js draws it. What is below then runs on nothing: for the island's dice, the people, the smoke and the beam of the light)
      NW = typeof ISLE !== 'undefined' && ISLE.hero && !BAKE.off ? ISLE.hero(heroName, { P, tha, da, WILD, DECAY, Geo, col, mul, mix, name: S && S.isle, part: !!(S && S.form && S.form.kind === 'part') }) : null,
      T = NW ? Object.assign(Object.create(NUL), { nul: true, p: [], c: [], mesh: () => NW.body }) : new Geo();
    const ring = (G, x, y, z, r, ax, col_, n) => {
      n = n || 8;
      let prev = null;
      for (let k = 0; k <= n; k++) {
        const t = (k / n) * TAU,
          p = [x + Math.cos(t) * r * ax[0], y + Math.sin(t) * r, z + Math.cos(t) * r * ax[1]];
        if (prev) limb(G, prev, p, 0.05, 0.05, col_, 3);
        prev = p;
      }
      for (let k = 0; k < n; k += 2) {
        const t = (k / n) * TAU;
        limb(
          G,
          [x, y, z],
          [x + Math.cos(t) * r * ax[0], y + Math.sin(t) * r, z + Math.cos(t) * r * ax[1]],
          0.03,
          0.03,
          col_,
          3
        );
      }
    };
    if (heroName === 'Drowned city' || heroName === 'Murk' || heroName === 'Ember' || heroName === 'Rime' || heroName === 'Doze' || heroName === 'Great root' || heroName === 'Hagstone' || heroName === 'Kettle') {
      heroR = 8; // (built by islands/witch-isles.js, where the ground is known)
    } else if (heroName === 'Giant tree') {
      heroR = 10;
      limb(T, [0, -0.5, 0], [0, 8, 0], 1.9, 1.1, BARK, 9);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU + 0.3 + hr() * 0.3;
        if (Math.abs(wrapA(a - da)) < 0.45) continue;
        limb(
          T,
          [Math.cos(a) * 0.9, 1.6, Math.sin(a) * 0.9],
          [Math.cos(a) * (3.2 + hr() * 1.4), -0.4, Math.sin(a) * (3.2 + hr() * 1.4)],
          0.75,
          0.2,
          BARK,
          6
        );
      }
      const tops = [];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + hr() * 0.5,
          e = [Math.cos(a) * (4 + hr() * 2), 10 + hr() * 3, Math.sin(a) * (4 + hr() * 2)];
        limb(T, [0, 6.5, 0], e, 0.75, 0.35, BARK, 6);
        tops.push(e);
      }
      const canopy = NW ? T : new Geo();
      tops.forEach(e =>
        blob(
          canopy,
          e[0],
          e[1] + 1.2,
          e[2],
          4.2 + hr() * 1.4,
          3.2 + hr(),
          4.2 + hr() * 1.4,
          P.leaf[Math.floor(hr() * 3)],
          (hr() * 1e6) | 0,
          0.15
        )
      );
      blob(canopy, 0, 14.5, 0, 6.5, 4.2, 6.5, P.leaf[0], (hr() * 1e6) | 0, 0.15);
      for (let k = 0; k < 6; k++) {
        const a = hr() * TAU;
        blob(
          canopy,
          Math.cos(a) * 6.5,
          11 + hr() * 3,
          Math.sin(a) * 6.5,
          3.2,
          2.6,
          3.2,
          P.leaf[2],
          (hr() * 1e6) | 0,
          0.15
        );
      }
      // a round-topped door in the trunk, a lit window above it, a lantern on a hook
      const ry = da + Math.PI / 2;
      if (!WILD) {
        T.box(dX * 1.72, -0.3, dZ * 1.72, 1.6, 2.7, 0.5, mul(BARK, 0.6), ry);
        T.box(dX * 1.92, -0.2, dZ * 1.92, 1.05, 2.1, 0.2, P.accent, ry);
        T.frustum(dX * 1.95, 1.9, dZ * 1.95, 0.53, 0.53, 0.2, 10, P.accent, { sz: 0.4, ry });
        T.box(dX * 2.04 + Math.cos(ry) * 0.3, 0.9, dZ * 2.04 + Math.sin(ry) * 0.3, 0.12, 0.12, 0.1, GOLD, ry);
      }
      if (!WILD) {
        const wa = da + 0.55;
        T.box(Math.cos(wa) * 1.55, 4.0, Math.sin(wa) * 1.55, 0.62, 0.62, 0.3, LAMP, wa + Math.PI / 2);
        limb(
          T,
          [dX * 1.9 + Math.cos(ry) * 1.0, 2.6, dZ * 1.9 + Math.sin(ry) * 1.0],
          [dX * 2.3 + Math.cos(ry) * 1.0, 2.6, dZ * 2.3 + Math.sin(ry) * 1.0],
          0.04,
          0.04,
          DARK,
          3
        );
        T.box(dX * 2.3 + Math.cos(ry) * 1.0, 2.0, dZ * 2.3 + Math.sin(ry) * 1.0, 0.3, 0.45, 0.3, LAMP, ry);
      }
      // a treehouse up on one of the big branches, with a rope ladder down
      if (!WILD) {
        const tp = tops[1],
          px = tp[0] * 0.7,
          pz = tp[2] * 0.7,
          py = tp[1] - 3.2;
        T.box(px, py, pz, 4.6, 0.3, 4.6, P.wood, 0);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU;
          limb(
            T,
            [px + Math.cos(a) * 2.2, py + 0.3, pz + Math.sin(a) * 2.2],
            [px + Math.cos(a) * 2.2, py + 1.2, pz + Math.sin(a) * 2.2],
            0.05,
            0.05,
            P.wood,
            3
          );
        }
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU,
            a2 = ((k + 1) / 8) * TAU;
          if (k === 2) continue;
          limb(
            T,
            [px + Math.cos(a) * 2.2, py + 1.2, pz + Math.sin(a) * 2.2],
            [px + Math.cos(a2) * 2.2, py + 1.2, pz + Math.sin(a2) * 2.2],
            0.04,
            0.04,
            P.wood,
            3
          );
        }
        limb(T, [px, py - 4, pz], [px, py, pz], 0.25, 0.25, BARK, 6);
        house(T, px, py + 0.3, pz, 2.6, 2.2, 1.7, Math.atan2(pz, px), P.wall, P.roof, P.wood);
        const la = (2.5 / 8) * TAU,
          lx = px + Math.cos(la) * 2.3,
          lz = pz + Math.sin(la) * 2.3,
          lc = Math.cos(la + Math.PI / 2) * 0.35,
          ls = Math.sin(la + Math.PI / 2) * 0.35;
        limb(T, [lx - lc, py + 0.2, lz - ls], [lx - lc, 0, lz - ls], 0.03, 0.03, col('#d8c9a0'), 3);
        limb(T, [lx + lc, py + 0.2, lz + ls], [lx + lc, 0, lz + ls], 0.03, 0.03, col('#d8c9a0'), 3);
        for (let y = 0.5; y < py; y += 0.5) T.box(lx, y, lz, 0.8, 0.06, 0.12, P.wood, la + Math.PI / 2);
      }
      // a swing from the lowest branch, a bench, red toadstools among the roots
      if (!WILD) {
        const sw = tops[3],
          sx = sw[0] * 0.5,
          sz = sw[2] * 0.5;
        limb(T, [sx, 8.5, sz], [sx, 1.4, sz], 0.03, 0.03, col('#d8c9a0'), 3);
        limb(T, [sx + 0.6, 8.2, sz], [sx + 0.6, 1.4, sz], 0.03, 0.03, col('#d8c9a0'), 3);
        T.box(sx + 0.3, 1.3, sz, 1.1, 0.1, 0.35, P.wood, 0);
      }
      for (let k = 0; k < 7; k++) {
        const a = hr() * TAU,
          d = 2.4 + hr() * 2.5,
          x = Math.cos(a) * d,
          z = Math.sin(a) * d,
          h = 0.3 + hr() * 0.4;
        T.frustum(x, 0, z, 0.1, 0.08, h, 6, col('#efe6d0'));
        T.frustum(x, h, z, 0.36, 0.08, 0.24, 8, col('#c0392b'));
        T.box(x + 0.12, h + 0.14, z, 0.06, 0.04, 0.06, col('#ffffff'), 0);
      }
      HG.add(T.mesh());
      const cm = NW ? NW.crown : canopy.mesh();
      HG.add(cm);
      anim.tree = cm;
      people.push([dX * 5, dZ * 5, 0.7], [dX * 4 + Math.cos(ry) * 1.6, dZ * 4 + Math.sin(ry) * 1.6, 0.7]);
    } else if (heroName === 'Lighthouse') {
      heroR = 8;
      T.frustum(0, -0.6, 0, 3.8, 3.6, 1.2, 12, STONE);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU + hr();
        blob(
          T,
          Math.cos(a) * 4.3,
          0,
          Math.sin(a) * 4.3,
          0.8 + hr() * 0.4,
          0.5,
          0.8,
          mul(STONE, 0.85),
          k,
          0.25
        );
      }
      let yy = 0.6;
      for (let k = 0; k < 6; k++) {
        const h = 2.6,
          r0_ = 2.7 - k * 0.12,
          r1_ = 2.7 - (k + 1) * 0.12;
        T.frustum(0, yy, 0, r0_, r1_, h, 14, k % 2 ? P.accent : P.wall);
        yy += h;
      }
      T.frustum(0, yy, 0, 3.0, 3.0, 0.35, 14, DARK);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        limb(
          T,
          [Math.cos(a) * 2.9, yy + 0.35, Math.sin(a) * 2.9],
          [Math.cos(a) * 2.9, yy + 1.3, Math.sin(a) * 2.9],
          0.05,
          0.05,
          DARK,
          3
        );
        const a2 = ((k + 1) / 16) * TAU;
        limb(
          T,
          [Math.cos(a) * 2.9, yy + 1.3, Math.sin(a) * 2.9],
          [Math.cos(a2) * 2.9, yy + 1.3, Math.sin(a2) * 2.9],
          0.04,
          0.04,
          DARK,
          3
        );
      }
      T.frustum(0, yy + 0.35, 0, 1.5, 1.5, 2.2, 10, LAMP);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        limb(
          T,
          [Math.cos(a) * 1.52, yy + 0.35, Math.sin(a) * 1.52],
          [Math.cos(a) * 1.52, yy + 2.55, Math.sin(a) * 1.52],
          0.06,
          0.06,
          DARK,
          3
        );
      }
      T.frustum(0, yy + 2.55, 0, 2.1, 0.2, 1.8, 10, P.accent);
      T.frustum(0, yy + 4.3, 0, 0.15, 0.15, 1.1, 5, DARK);
      blob(T, 0, yy + 5.5, 0, 0.28, 0.28, 0.28, GOLD, 3, 0);
      limb(T, [0, yy + 5.2, 0], [1.0, yy + 5.2, 0], 0.03, 0.03, DARK, 3);
      T.tri([1.0, yy + 5.4, 0], [1.0, yy + 5.0, 0], [1.5, yy + 5.2, 0], DARK, null);
      const ry = da + Math.PI / 2;
      T.box(dX * 2.75, 0.6, dZ * 2.75, 1.15, 2.2, 0.3, P.accent, ry);
      T.frustum(dX * 2.9, 2.85, dZ * 2.9, 0.85, 0.85, 0.08, 6, DARK, { sz: 0.5, ry });
      for (let k = 1; k < 5; k++) {
        const a = da + k * 1.25;
        T.frustum(
          Math.cos(a) * (2.64 - k * 0.1),
          0.6 + k * 2.6 + 0.3,
          Math.sin(a) * (2.64 - k * 0.1),
          0.32,
          0.32,
          0.2,
          10,
          col('#2f3b46'),
          { sz: 0.3, ry: a + Math.PI / 2 }
        );
      }
      // the keeper's cottage, a washing line, a fog bell facing the sea, lanterns down the path
      const ka = da + 1.15,
        kx = Math.cos(ka) * 7.5,
        kz = Math.sin(ka) * 7.5,
        kry = Math.atan2(-kz, -kx) + Math.PI / 2;
      const ch = house(T, kx, 0, kz, 5, 4, 2.6, kry, P.wall, P.roof, P.wood, { accent: P.accent });
      smoke.push(ch);
      washLine(T, Math.cos(ka + 0.7) * 8, 0, Math.sin(ka + 0.7) * 8, ka + 0.7, P, hr);
      const bx = oX * 5,
        bz = oZ * 5;
      limb(T, [bx - oZ * 0.8, 0, bz + oX * 0.8], [bx - oZ * 0.8, 2.6, bz + oX * 0.8], 0.09, 0.08, P.wood, 4);
      limb(T, [bx + oZ * 0.8, 0, bz - oX * 0.8], [bx + oZ * 0.8, 2.6, bz - oX * 0.8], 0.09, 0.08, P.wood, 4);
      limb(
        T,
        [bx - oZ * 0.9, 2.6, bz + oX * 0.9],
        [bx + oZ * 0.9, 2.6, bz - oX * 0.9],
        0.08,
        0.08,
        P.wood,
        4
      );
      T.frustum(bx, 1.5, bz, 0.65, 0.3, 0.95, 10, col('#b07a3a'));
      for (let k = 1; k < 4; k++) {
        const x = dX * (6 + k * 3.5) + Math.cos(ry) * 1.6,
          z = dZ * (6 + k * 3.5) + Math.sin(ry) * 1.6;
        limb(T, [x, -0.3, z], [x, 1.6, z], 0.06, 0.05, DARK, 4);
        T.box(x, 1.5, z, 0.32, 0.42, 0.32, LAMP, 0);
        T.frustum(x, 1.92, z, 0.26, 0, 0.2, 4, DARK, { rot: Math.PI / 4 });
      }
      HG.add(T.mesh());
      const beam = new THREE.Mesh(
        beamFade(new THREE.CylinderGeometry(0.6, 7, 60, 16, 6, true).rotateZ(Math.PI / 2).translate(30, 0, 0), 60),
        beamSoft(new THREE.MeshBasicMaterial({
          vertexColors: true,
          color: 0xfff0b0,
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          fog: false
        }), 'x')
      );
      const bg = new THREE.Group();
      bg.position.set(0, yy + 1.4, 0);
      bg.add(beam);
      const b2 = beam.clone();
      b2.rotation.y = Math.PI;
      bg.add(b2);
      HG.add(bg);
      anim.beam = bg;
      people.push([Math.cos(ka + 0.4) * 10, Math.sin(ka + 0.4) * 10, 1]);
    } else if (heroName === 'Ruined tower') {
      heroR = 8;
      const n = 18,
        low = da + Math.PI * 0.6,
        tw = [];
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU,
          fall = smooth(1.2, 0.2, Math.abs(wrapA(a - low))),
          h = lerp((k % 6 < 2 ? 9 : 13) + hr() * 5, 1 + hr() * 1.5, fall),
          x = Math.cos(a) * 3.6,
          z = Math.sin(a) * 3.6;
        T.box(x, -0.6, z, 1.4, h, 1.15, mul(STONE, 0.88 + hr() * 0.18), a + Math.PI / 2);
        tw.push([a, h]);
        if (hr() < 0.35 && h > 4)
          blob(
            T,
            x + Math.cos(a) * 0.6,
            h * 0.45 + hr() * 2,
            z + Math.sin(a) * 0.6,
            0.9,
            1.8,
            0.6,
            P.leaf[1],
            (hr() * 1e6) | 0,
            0.25
          );
        if (hr() < 0.25 && h > 6) {
          const q = [x, h - 0.6, z];
          T.tri(
            [q[0] - 0.25, q[1] + 0.1, q[2]],
            [q[0] + 0.25, q[1] + 0.1, q[2]],
            [q[0], q[1] + 0.45, q[2]],
            DARK,
            null
          );
          T.tri(
            [q[0], q[1] + 0.1, q[2] - 0.2],
            [q[0], q[1] + 0.1, q[2] + 0.2],
            [q[0], q[1] + 0.45, q[2]],
            DARK,
            null
          );
        }
      }
      // the fallen side spills its stones down the slope
      for (let k = 0; k < 18; k++) {
        const a = low + (hr() - 0.5) * 1.0,
          d = 4 + hr() * 7,
          s = 1 - (d - 4) / 9;
        blob(
          T,
          Math.cos(a) * d,
          0.1,
          Math.sin(a) * d,
          (0.5 + hr() * 0.7) * (0.6 + s),
          0.45 * (0.6 + s),
          (0.5 + hr() * 0.7) * (0.6 + s),
          mul(STONE, 0.8 + hr() * 0.15),
          (hr() * 1e6) | 0,
          0.25
        );
      }
      const ry = da + Math.PI / 2;
      T.box(dX * 3.65, -0.2, dZ * 3.65, 1.7, 3.0, 1.25, DARK, ry);
      T.frustum(dX * 3.65, 2.8, dZ * 3.65, 0.85, 0.85, 0.3, 8, DARK, { sz: 0.65, ry });
      for (let k = 0; k < 3; k++) {
        const a = da + 1.4 + k * 1.6;
        T.box(Math.cos(a) * 3.66, 5 + k * 1.6, Math.sin(a) * 3.66, 0.5, 1.3, 1.25, DARK, a + Math.PI / 2);
      }
      // what is left of the stair inside, and a tree that has grown up through the middle
      for (let k = 0; k < 12; k++) {
        const a = da + 0.6 + k * 0.42;
        T.box(
          Math.cos(a) * 2.55,
          k * 0.7,
          Math.sin(a) * 2.55,
          1.2,
          0.25,
          0.9,
          mul(STONE, 0.8),
          a + Math.PI / 2
        );
      }
      limb(T, [0.4, -0.5, 0.2], [0.6, 9, 0.3], 0.45, 0.3, BARK, 6);
      blob(T, 0.6, 11.5, 0.3, 3.6, 2.8, 3.6, P.leaf[0], (hr() * 1e6) | 0, 0.15);
      blob(T, -1.2, 10.2, 1.5, 2.2, 1.8, 2.2, P.leaf[2], (hr() * 1e6) | 0, 0.15);
      // a flag still flying, an old cannon facing the sea, and an adventurers' camp at the foot
      limb(T, [oX * 3.6, 13.5, oZ * 3.6], [oX * 3.6, 18, oZ * 3.6], 0.06, 0.05, DARK, 4);
      T.tri(
        [oX * 3.6, 18, oZ * 3.6],
        [oX * 3.6, 16.8, oZ * 3.6],
        [oX * 3.6 - oZ * 2.2, 17.4, oZ * 3.6 + oX * 2.2],
        P.accent,
        null
      );
      const cx = oX * 7,
        cz = oZ * 7;
      T.box(cx, -0.1, cz, 1.0, 0.7, 1.8, P.wood, tha + Math.PI / 2);
      limb(T, [cx - oX * 0.7, 0.8, cz - oZ * 0.7], [cx + oX * 1.9, 1.4, cz + oZ * 1.9], 0.34, 0.24, DARK, 8);
      limb(T, [cx + oX * 1.9, 1.4, cz + oZ * 1.9], [cx + oX * 2.05, 1.43, cz + oZ * 2.05], 0.3, 0.3, DARK, 8);
      const tx = dX * 9 + Math.cos(ry) * 4,
        tz = dZ * 9 + Math.sin(ry) * 4;
      T.frustum(tx, -0.1, tz, 1.7, 0, 2.2, 4, col('#e6dcc3'), { sx: 1.1, sz: 1.6, ry: da, rot: Math.PI / 4 });
      const fx = tx - Math.cos(ry) * 3,
        fz = tz - Math.sin(ry) * 3;
      for (let k = 0; k < 7; k++) {
        const t = (k / 7) * TAU;
        T.frustum(fx + Math.cos(t) * 0.75, -0.2, fz + Math.sin(t) * 0.75, 0.22, 0.12, 0.3, 5, STONE);
      }
      T.frustum(fx, 0, fz, 0.35, 0, 0.8, 5, col('#e8792b'));
      // more of the old castle: merlons on the tall stones, arrow slits, stubs of the floor beams, ivy hanging down, a ladder inside
      {
        const BEAM = mul(P.wood, 0.7),
          IVY = mul(P.leaf[1], 0.85);
        tw.forEach(([a, h], k) => {
          const c = Math.cos(a),
            s = Math.sin(a),
            tc = Math.cos(a + Math.PI / 2),
            ts = Math.sin(a + Math.PI / 2);
          if (h > 8 && k % 2 === 0)
            T.box(c * 3.6, h - 0.6, s * 3.6, 0.62, 0.9, 1.15, mul(STONE, 0.95), a + Math.PI / 2);
          if (h > 6 && k % 3 === 1)
            T.box(c * 4.19, h * 0.55, s * 4.19, 0.18, 1.2, 0.08, DARK, a + Math.PI / 2);
          if (h > 7 && k % 4 === 2) {
            limb(T, [c * 3.0, 6.2, s * 3.0], [c * 1.2, 6.0, s * 1.2], 0.16, 0.16, BEAM, 4);
            limb(T, [c * 3.0, 9.4, s * 3.0], [c * 2.0, 9.2, s * 2.0], 0.14, 0.14, BEAM, 4);
          }
          if (h > 5 && hr() < 0.3)
            for (let q = 0; q < 3; q++) {
              const ox = (q - 1) * 0.35;
              limb(
                T,
                [c * 4.22 + tc * ox, h - 0.3, s * 4.22 + ts * ox],
                [c * 4.3 + tc * ox, h - 2 - hr() * 3.5, s * 4.3 + ts * ox],
                0.12,
                0.04,
                IVY,
                3
              );
            }
        });
        const la = da - 1.0,
          lc = Math.cos(la + Math.PI / 2) * 0.32,
          ls = Math.sin(la + Math.PI / 2) * 0.32,
          L0 = [Math.cos(la) * 1.4, 0, Math.sin(la) * 1.4],
          L1 = [Math.cos(la) * 2.95, 7.2, Math.sin(la) * 2.95];
        for (const k of [-1, 1])
          limb(
            T,
            [L0[0] + lc * k, L0[1], L0[2] + ls * k],
            [L1[0] + lc * k, L1[1], L1[2] + ls * k],
            0.06,
            0.06,
            P.wood,
            4
          );
        for (let t = 0.08; t < 1; t += 0.08) {
          const p = [lerp(L0[0], L1[0], t), lerp(L0[1], L1[1], t), lerp(L0[2], L1[2], t)];
          limb(T, [p[0] - lc, p[1], p[2] - ls], [p[0] + lc, p[1], p[2] + ls], 0.04, 0.04, P.wood, 3);
        }
        // the camp: barrels, crates, a treasure chest, a pot hanging over the fire
        for (let k = 0; k < 2; k++) {
          const bx = tx + Math.cos(ry) * (1.9 + k * 0.95) + dX * 0.6,
            bz = tz + Math.sin(ry) * (1.9 + k * 0.95) + dZ * 0.6;
          T.frustum(bx, -0.1, bz, 0.42, 0.42, 1.0, 10, mul(P.wood, 0.95));
          for (const y of [0.12, 0.72]) T.frustum(bx, y, bz, 0.45, 0.45, 0.08, 10, DARK);
        }
        for (let k = 0; k < 3; k++)
          T.box(
            tx - Math.cos(ry) * (1.6 + (k % 2) * 0.4) + dX * (k === 2 ? 0 : 0.8),
            k === 2 ? 0.7 : -0.1,
            tz - Math.sin(ry) * (1.6 + (k % 2) * 0.4) + dZ * (k === 2 ? 0 : 0.8),
            0.8,
            0.8,
            0.8,
            mul(P.wood, 0.85 + k * 0.06),
            da + k * 0.3
          );
        const chx = fx + dX * 1.8 + Math.cos(ry) * 1.4,
          chz = fz + dZ * 1.8 + Math.sin(ry) * 1.4,
          ca = Math.cos(da),
          sa = Math.sin(da);
        T.box(chx, -0.05, chz, 1.2, 0.62, 0.8, mul(P.wood, 0.75), da);
        limb(
          T,
          [chx - ca * 0.6, 0.57, chz - sa * 0.6],
          [chx + ca * 0.6, 0.57, chz + sa * 0.6],
          0.4,
          0.4,
          P.accent,
          8
        );
        for (const q of [-0.35, 0.35])
          limb(T, [chx + ca * q, 0.0, chz + sa * q], [chx + ca * q, 0.98, chz + sa * q], 0.03, 0.03, GOLD, 3);
        T.box(chx - Math.sin(da) * 0.42, 0.45, chz + Math.cos(da) * 0.42, 0.2, 0.24, 0.08, GOLD, da);
        for (let k = 0; k < 3; k++) {
          const t = (k / 3) * TAU;
          limb(
            T,
            [fx + Math.cos(t) * 1.1, -0.2, fz + Math.sin(t) * 1.1],
            [fx, 2.1, fz],
            0.05,
            0.05,
            P.wood,
            3
          );
        }
        limb(T, [fx, 2.1, fz], [fx, 1.45, fz], 0.02, 0.02, DARK, 3);
        T.frustum(fx, 1.0, fz, 0.32, 0.38, 0.45, 8, DARK);
      }
      smoke.push([fx, 1.0, fz]);
      HG.add(T.mesh());
      people.push([fx + 1.3, fz + 0.6, 1], [fx - 1.2, fz + 0.9, 1]);
    } else if (heroName === 'Boat house') {
      heroR = 10; // an old ship hauled ashore, turned over and lived in
      const L = loc(0, 0, 0, da),
        hl = 6.5,
        base = 1.5,
        TAR = col('#2e2a2a'),
        PL = mul(P.wood, 0.8),
        w = t =>
          3.0 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, t), 2.2))) * (t < 0 ? 1 - 0.12 * t * t : 1),
        hg = t => 4.1 + 0.7 * t * t;
      {
        T.box(...L(0, -0.6, 0), hl * 2 - 0.6, base + 0.6, 6.2, STONE, da);
        for (let k = 0; k < 10; k++) {
          const t = -0.9 + k * 0.2;
          T.box(...L(t * hl, base - 0.2, 3.12), 1.1, 0.35, 0.1, mul(STONE, 0.9 + (k % 3) * 0.06), da);
          T.box(...L(t * hl, base - 0.2, -3.12), 1.1, 0.35, 0.1, mul(STONE, 0.9 + (k % 3) * 0.06), da);
        }
      }
      const st = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 0.9, 1],
        NT = 8,
        sec = t => {
          const a = [];
          for (let j = 0; j <= NT; j++) {
            const th = (j / NT) * Math.PI;
            a.push([t * hl, base + hg(t) * Math.sin(th), -w(t) * Math.cos(th)]);
          }
          return a;
        };
      for (let i = 0; i < st.length - 1; i++) {
        const a = sec(st[i]),
          b = sec(st[i + 1]);
        for (let j = 0; j < NT; j++) {
          const c = j === 0 || j === NT - 1 ? P.accent : j % 2 ? TAR : mul(TAR, 1.25);
          T.quad(L(...a[j]), L(...b[j]), L(...b[j + 1]), L(...a[j + 1]), c, L(st[i] * hl, base, 0));
        }
      }
      {
        const a = sec(1),
          b = sec(-1);
        limb(T, L(-hl, base + hg(-1) + 0.1, 0), L(0, base + hg(0) + 0.15, 0), 0.22, 0.22, PL, 5);
        limb(T, L(0, base + hg(0) + 0.15, 0), L(hl, base + hg(1) + 0.1, 0), 0.22, 0.2, PL, 5);
      }
      // the stern is the front wall: planks, a round-topped door, two lit portholes, a lantern
      const sb = sec(-1);
      for (let j = 0; j < NT; j++)
        T.tri(
          L(-hl, base, 0),
          L(...sb[j]),
          L(...sb[j + 1]),
          j % 2 ? mul(P.wall, 0.92) : P.wall,
          L(-hl + 1, base, 0)
        );
      T.box(...L(-hl - 0.06, 0.1, 0), 0.15, 2.6, 1.3, P.accent, da);
      T.frustum(...L(-hl - 0.08, 2.68, 0), 0.65, 0.65, 0.15, 10, P.accent, { sx: 0.25, ry: da });
      T.box(...L(-hl - 0.1, 1.3, 0.45), 0.08, 0.12, 0.12, GOLD, da);
      for (const k of [-1, 1]) {
        T.frustum(...L(-hl - 0.07, base + 1.6, k * 1.6), 0.36, 0.36, 0.1, 10, LAMP, { sx: 0.3, ry: da });
        T.frustum(...L(-hl - 0.1, base + 1.6, k * 1.6), 0.44, 0.44, 0.04, 10, GOLD, { sx: 0.3, ry: da });
      }
      for (const k of [-1, 1])
        for (const t of [-0.5, 0, 0.5]) {
          const p = sec(t)[k < 0 ? 2 : 6];
          T.frustum(...L(p[0], p[1], p[2] * 1.01), 0.3, 0.3, 0.05, 8, LAMP);
        }
      limb(T, L(-hl - 0.4, 2.9, -1.1), L(-hl - 1.2, 2.9, -1.1), 0.04, 0.04, DARK, 3);
      T.box(...L(-hl - 1.2, 2.25, -1.1), 0.34, 0.46, 0.34, LAMP, da);
      // a stovepipe, the figurehead still on the bow, the old mast as a flagpole with bunting down to the hull
      const cp = L(2.5, base + hg(0.4) - 0.2, -1.0);
      limb(T, cp, [cp[0], cp[1] + 2.8, cp[2]], 0.22, 0.22, DARK, 6);
      T.frustum(cp[0], cp[1] + 2.8, cp[2], 0.4, 0.1, 0.3, 6, DARK);
      smoke.push([cp[0], cp[1] + 3.4, cp[2]]);
      const fb = L(hl + 0.3, base + 2.6, 0);
      limb(T, L(hl - 0.2, base + 1.4, 0), fb, 0.35, 0.3, P.accent, 6);
      blob(T, ...L(hl + 0.7, base + 3.2, 0), 0.42, 0.48, 0.42, col('#e6c9a0'), 3, 0.05);
      blob(T, ...L(hl + 0.6, base + 3.45, 0), 0.46, 0.3, 0.46, GOLD, 4, 0.1);
      const mp = L(-1.5, 0, 5.5);
      limb(T, mp, [mp[0], 10, mp[2]], 0.16, 0.1, PL, 5);
      limb(T, [mp[0], 8.5, mp[2]], L(-1.5, 8.5, 4.0), 0.06, 0.06, PL, 3);
      T.tri([mp[0], 10, mp[2]], [mp[0], 9.2, mp[2]], L(0.4, 9.6, 5.5), P.accent, null);
      {
        const A0 = [mp[0], 9.6, mp[2]],
          B0 = L(-4, base + hg(-0.6) + 0.1, 0);
        let prev = A0;
        for (let k = 1; k <= 7; k++) {
          const t = k / 7,
            q = lp3(A0, B0, t);
          q[1] -= Math.sin(t * Math.PI) * 0.8;
          limb(T, prev, q, 0.02, 0.02, DARK, 3);
          T.tri(
            q,
            [q[0], q[1] - 0.45, q[2]],
            lp3(prev, q, 0.5),
            [P.accent, CLOTH, col('#e3c25a')][k % 3],
            null
          );
          prev = q;
        }
      }
      // the yard: an anchor, nets drying on poles, lobster pots, oars, a little boat
      {
        const ap = L(-hl - 3, 0, 3.2);
        limb(T, [ap[0], 0, ap[2]], [ap[0], 2.6, ap[2]], 0.12, 0.1, DARK, 5);
        const c = Math.cos(da + Math.PI / 2),
          s2 = Math.sin(da + Math.PI / 2);
        limb(T, [ap[0] - c * 1.0, 0.6, ap[2] - s2 * 1.0], [ap[0], 0.1, ap[2]], 0.1, 0.1, DARK, 4);
        limb(T, [ap[0] + c * 1.0, 0.6, ap[2] + s2 * 1.0], [ap[0], 0.1, ap[2]], 0.1, 0.1, DARK, 4);
        limb(
          T,
          [ap[0] - c * 0.7, 2.2, ap[2] - s2 * 0.7],
          [ap[0] + c * 0.7, 2.2, ap[2] + s2 * 0.7],
          0.08,
          0.08,
          DARK,
          4
        );
        T.frustum(ap[0], 2.6, ap[2], 0.3, 0.3, 0.12, 8, DARK);
      }
      {
        for (const k of [0, 1, 2]) {
          const p = L(-1 + k * 2.6, 0, -5.2);
          limb(T, [p[0], -0.2, p[2]], [p[0], 3, p[2]], 0.07, 0.07, PL, 4);
        }
        const n0 = L(-1, 2.9, -5.2),
          n1 = L(4.2, 2.9, -5.2);
        for (let k = 0; k < 6; k++) {
          const t = k / 5;
          T.quad(
            lp3(n0, n1, t),
            lp3(n0, n1, Math.min(1, t + 0.2)),
            lp3(L(-1, 0.6, -5.0), L(4.2, 0.6, -5.0), Math.min(1, t + 0.2)),
            lp3(L(-1, 0.6, -5.0), L(4.2, 0.6, -5.0), t),
            mul(col('#6a6a4a'), 0.9 + (k % 2) * 0.15),
            null
          );
        }
      }
      for (let k = 0; k < 4; k++) {
        const p = L(-hl - 2.2 + (k % 2) * 0.7, 0, -2.6);
        T.box(p[0], Math.floor(k / 2) * 0.5, p[2], 0.6, 0.48, 0.55, mul(P.wood, 0.85), da + k * 0.3);
      }
      rowBoat(T, ...L(-hl - 4, 0.1, -4.8), da + 0.5, P, hr, 0);
      // clinker seams, patched planks, turf and moss along the keel, a porch roof, a bent stovepipe with a fish vane, net floats
      for (let j = 1; j < NT; j++)
        for (let i = 0; i < st.length - 1; i++) {
          const a = sec(st[i])[j],
            b = sec(st[i + 1])[j];
          limb(
            T,
            L(a[0], a[1], a[2] * 1.01),
            L(b[0], b[1], b[2] * 1.01),
            0.06,
            0.06,
            j % 2 ? mul(TAR, 1.6) : mul(P.wood, 0.65),
            3
          );
        }
      for (let k = 0; k < 4; k++) {
        const t = -0.6 + k * 0.35,
          j = 2 + (k % 3),
          p = sec(t)[j],
          q = sec(t + 0.15)[j];
        T.quad(
          L(p[0], p[1], p[2] * 1.02),
          L(q[0], q[1], q[2] * 1.02),
          L(q[0], q[1] + 0.5, q[2] * 1.02),
          L(p[0], p[1] + 0.5, p[2] * 1.02),
          mul(P.wood, 1.2 - k * 0.06),
          null
        );
      }
      for (let k = 0; k < 14; k++) {
        const t = -0.95 + k * 0.14;
        blob(
          T,
          ...L(t * hl, base + hg(t) + 0.32, (hr() - 0.5) * 0.6),
          0.55 + hr() * 0.35,
          0.28,
          0.6,
          P.grass[k % 3],
          k,
          0.18
        );
        if (hr() < 0.4)
          blob(
            T,
            ...L(t * hl, base + hg(t) + 0.55, 0),
            0.1,
            0.1,
            0.1,
            [col('#f2d24a'), CLOTH, col('#e88aa8')][k % 3],
            k,
            0
          );
      }
      for (let k = 0; k < 5; k++)
        blob(
          T,
          ...L(
            (-0.2 + k * 0.2) * hl,
            base + hg(-0.2 + k * 0.2) * 0.55,
            (k % 2 ? 1 : -1) * w(-0.2 + k * 0.2) * 0.85
          ),
          0.5,
          0.7,
          0.25,
          mix(P.grass[1], P.rock[0], 0.3),
          k + 20,
          0.2
        );
      slab(
        T,
        L(-hl - 1.6, 3.2, -1.3),
        L(-hl - 1.6, 3.2, 1.3),
        L(-hl - 0.1, 3.8, 1.3),
        L(-hl - 0.1, 3.8, -1.3),
        0.14,
        P.accent,
        mul(P.accent, 0.6),
        mul(P.accent, 0.8)
      );
      for (const k of [-1, 1])
        limb(T, L(-hl - 1.5, 0, k * 1.2), L(-hl - 1.5, 3.15, k * 1.2), 0.08, 0.08, PL, 4);
      T.box(...L(-hl - 1.2, 0, -2.2), 0.5, 0.5, 1.6, PL, da);
      for (let k = 0; k < 3; k++) {
        const p = L(-hl - 0.6, 0, 1.6 + k * 0.5);
        T.frustum(p[0], 0, p[2], 0.2, 0.26, 0.36, 8, col('#b8643a'));
        blob(T, p[0], 0.5, p[2], 0.24, 0.22, 0.24, P.leaf[k % 3], k, 0.1);
        blob(T, p[0], 0.7, p[2], 0.08, 0.08, 0.08, [col('#e04a5a'), col('#f2d24a'), CLOTH][k], k, 0);
      }
      {
        const c0 = L(2.5, base + hg(0.4) + 2.4, -1.0),
          c1 = L(3.2, base + hg(0.4) + 2.9, -1.0);
        limb(T, c0, c1, 0.22, 0.22, DARK, 6);
        limb(T, c1, [c1[0], c1[1] + 1.0, c1[2]], 0.22, 0.22, DARK, 6);
        T.frustum(c1[0], c1[1] + 1.0, c1[2], 0.42, 0.1, 0.32, 6, DARK);
        limb(T, [c1[0], c1[1] + 1.3, c1[2]], [c1[0], c1[1] + 2.2, c1[2]], 0.03, 0.03, DARK, 3);
        blob(T, c1[0], c1[1] + 2.15, c1[2], 0.12, 0.16, 0.45, GOLD, 3, 0);
      }
      for (let k = 0; k < 9; k++) {
        const p = lp3(L(-1, 2.9, -5.2), L(4.2, 2.9, -5.2), k / 8);
        blob(T, p[0], p[1] - 0.1, p[2], 0.14, 0.14, 0.14, col('#e8792b'), k, 0);
      }
      {
        const q1 = L(-hl - 2.4, 0, 1.2),
          q2 = L(-hl - 1.5, 0, -1.6);
        people.push([q1[0], q1[2], 1], [q2[0], q2[2], 0.7]);
      }
      HG.add(T.mesh());
    } else if (heroName === 'Stone circle') {
      heroR = 11; // a ring of standing stones, two of them joined by a lintel, an altar in the middle
      const n = 9 + Math.floor(hr() * 3),
        RR = 8,
        gap = Math.floor(hr() * n),
        MOSSC = mix(P.grass[0], P.rock[0], 0.3),
        SC = mix(P.rock[1], col('#9a9890'), 0.4);
      for (let k = 0; k < n; k++) {
        if (k === gap) continue;
        const a = (k / n) * TAU + da,
          x = Math.cos(a) * RR,
          z = Math.sin(a) * RR,
          h = 4.2 + hr() * 2.4,
          lean = (hr() - 0.5) * 0.25;
        if (k === (gap + 3) % n) {
          // a trilithon: two uprights and a capstone
          const t = a + Math.PI / 2,
            c = Math.cos(t),
            s2 = Math.sin(t);
          for (const q of [-1, 1])
            rock(
              T,
              x + c * q * 1.4,
              3.0,
              z + s2 * q * 1.4,
              0.95,
              3.9,
              0.85,
              mul(SC, 0.95 + q * 0.05),
              q + 70,
              null,
              t
            );
          T.box(x, 6.2, z, 4.8, 1.2, 1.6, mul(SC, 1.05), t);
          T.box(x, 7.4, z, 4.2, 0.3, 1.3, mul(SC, 1.15), t);
          blob(T, x, 7.75, z, 1.8, 0.3, 0.6, MOSSC, 8, 0.2);
          limb(T, [x, 6.2, z], [x, 5.2, z], 0.02, 0.02, DARK, 3);
          T.box(x, 4.75, z, 0.36, 0.46, 0.36, LAMP, t);
          continue;
        }
        rock(
          T,
          x,
          h * 0.42,
          z,
          1.05 + hr() * 0.35,
          h * 0.62,
          0.8,
          mul(SC, 0.88 + hr() * 0.2),
          (hr() * 1e6) | 0,
          MOSSC,
          a + Math.PI / 2
        );
        rock(
          T,
          x + Math.cos(a) * 0.2,
          0.2,
          z + Math.sin(a) * 0.2,
          1.4,
          0.6,
          1.1,
          mul(SC, 0.85),
          k + 50,
          mix(P.grass[1], SC, 0.4),
          a
        );
        if (hr() < 0.5) {
          const gx = x - Math.cos(a) * 0.95,
            gz = z - Math.sin(a) * 0.95,
            tc = Math.cos(a + Math.PI / 2),
            ts = Math.sin(a + Math.PI / 2);
          let prev = null;
          for (let q = 0; q <= 10; q++) {
            const th = q * 0.7,
              r = 0.08 + q * 0.045,
              p = [gx + tc * Math.cos(th) * r, 2.6 + Math.sin(th) * r, gz + ts * Math.cos(th) * r];
            if (prev) limb(T, prev, p, 0.05, 0.05, mix(LAMP, col('#9fe8ff'), 0.6), 3);
            prev = p;
          }
        }
      }
      // one stone has fallen and lies in the grass
      {
        const a = (gap / n) * TAU + da + 0.25,
          x = Math.cos(a) * (RR + 2.5),
          z = Math.sin(a) * (RR + 2.5);
        limb(
          T,
          [x, 0.3, z],
          [x + Math.cos(a + 1.2) * 4.8, 0.5, z + Math.sin(a + 1.2) * 4.8],
          0.8,
          0.6,
          mul(SC, 0.9),
          4
        );
      }
      // the altar: a flat slab on two stones, a bowl, a ring of toadstools and white flowers round the middle
      for (const k of [-1, 1])
        T.box(
          Math.cos(da + Math.PI / 2) * k * 0.9,
          -0.3,
          Math.sin(da + Math.PI / 2) * k * 0.9,
          0.8,
          1.2,
          0.9,
          mul(SC, 0.9),
          da
        );
      T.box(0, 0.9, 0, 3.0, 0.35, 1.6, mul(SC, 1.08), da + Math.PI / 2);
      T.frustum(0, 1.25, 0, 0.45, 0.3, 0.3, 8, GOLD);
      T.frustum(0, 1.5, 0, 0.3, 0.3, 0.02, 8, col('#6cc3d2'));
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU,
          r = 4.2 + hr() * 0.4,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r,
          h = 0.25 + hr() * 0.25;
        T.frustum(x, 0, z, 0.08, 0.06, h, 6, col('#efe6d0'));
        T.frustum(x, h, z, 0.26, 0.06, 0.18, 8, k % 3 ? col('#c0392b') : col('#f4f0e6'));
      }
      for (let k = 0; k < 4; k++) {
        const a = hr() * TAU,
          x = Math.cos(a) * RR,
          z = Math.sin(a) * RR;
        blob(T, x, 7.2, z, 0.18, 0.18, 0.3, DARK, k, 0);
      }
      for (let k = 0; k < 26; k++) {
        const a = (k / 26) * TAU,
          r = RR - 2.4 + (k % 2) * 0.3;
        T.box(
          Math.cos(a) * r,
          -0.08,
          Math.sin(a) * r,
          1.3,
          0.16,
          1.0,
          mul(SC, 0.95 + (k % 3) * 0.05),
          a + Math.PI / 2
        );
      }
      for (let k = 0; k < 9; k++) {
        const a = k * 0.9,
          r = 0.6 + k * 0.18;
        blob(
          T,
          Math.cos(a) * r,
          2.2 + k * 0.45,
          Math.sin(a) * r,
          0.09,
          0.09,
          0.09,
          mix(LAMP, col('#9fe8ff'), 0.5),
          k,
          0
        );
      }
      for (let k = 0; k < 12; k++) {
        const a = hr() * TAU,
          r = RR + (hr() - 0.5) * 2;
        tallGrass(T, Math.cos(a) * r, 0, Math.sin(a) * r, mul(P.grass[k % 3], 0.9), hr);
      }
      {
        const a = da + 1.2,
          x = Math.cos(a) * RR,
          z = Math.sin(a) * RR;
        blob(T, x, 6.6, z, 0.25, 0.25, 0.38, DARK, 2, 0);
        blob(T, x, 6.85, z + 0.25, 0.16, 0.16, 0.16, DARK, 3, 0);
        T.tri([x, 6.85, z + 0.4], [x, 6.8, z + 0.62], [x + 0.05, 6.9, z + 0.4], GOLD, null);
      }
      HG.add(T.mesh());
      people.push([dX * 5.5, dZ * 5.5, 1]);
    } else if (heroName === 'Observatory') {
      heroR = 8; // a round stone tower with a white dome, a brass telescope out of the slit, an orrery in the yard
      T.frustum(0, -0.6, 0, 4.3, 4.1, 1.0, 14, STONE);
      T.frustum(0, 0.4, 0, 3.4, 3.1, 6.2, 14, P.wall);
      T.frustum(0, 3.3, 0, 3.5, 3.5, 0.3, 14, STONE);
      T.frustum(0, 6.6, 0, 3.6, 3.6, 0.35, 14, DARK);
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * TAU,
          a2 = ((k + 1) / 20) * TAU;
        limb(
          T,
          [Math.cos(a) * 4.1, 6.95, Math.sin(a) * 4.1],
          [Math.cos(a) * 4.1, 7.95, Math.sin(a) * 4.1],
          0.04,
          0.04,
          DARK,
          3
        );
        limb(
          T,
          [Math.cos(a) * 4.1, 7.95, Math.sin(a) * 4.1],
          [Math.cos(a2) * 4.1, 7.95, Math.sin(a2) * 4.1],
          0.04,
          0.04,
          DARK,
          3
        );
      }
      T.frustum(0, 6.6, 0, 4.2, 4.2, 0.3, 20, mul(STONE, 0.95));
      // the dome, built of rings, with its slit facing the sea
      const DOME = mix(CLOTH, col('#d8dde2'), 0.4);
      let py = 6.95,
        pr = 3.1;
      for (let k = 1; k <= 6; k++) {
        const th = ((k / 6) * Math.PI) / 2,
          r = 3.1 * Math.cos(th),
          y = 6.95 + 3.1 * Math.sin(th);
        T.frustum(0, py, 0, pr, r, y - py, 16, mul(DOME, 1 - k * 0.015));
        py = y;
        pr = r;
      }
      for (let k = 0; k < 6; k++) {
        const th0 = ((k / 6) * Math.PI) / 2,
          th1 = (((k + 1) / 6) * Math.PI) / 2;
        T.quad(
          [
            oX * 3.12 * Math.cos(th0) - oZ * 0.5,
            6.95 + 3.12 * Math.sin(th0),
            oZ * 3.12 * Math.cos(th0) + oX * 0.5
          ],
          [
            oX * 3.12 * Math.cos(th0) + oZ * 0.5,
            6.95 + 3.12 * Math.sin(th0),
            oZ * 3.12 * Math.cos(th0) - oX * 0.5
          ],
          [
            oX * 3.12 * Math.cos(th1) + oZ * 0.5,
            6.95 + 3.12 * Math.sin(th1),
            oZ * 3.12 * Math.cos(th1) - oX * 0.5
          ],
          [
            oX * 3.12 * Math.cos(th1) - oZ * 0.5,
            6.95 + 3.12 * Math.sin(th1),
            oZ * 3.12 * Math.cos(th1) + oX * 0.5
          ],
          DARK,
          [0, 7, 0]
        );
      }
      const BR = col('#c9933a'),
        tb = [oX * 0.4, 8.6, oZ * 0.4],
        tt = [oX * 5.6, 12.4, oZ * 5.6];
      limb(T, tb, tt, 0.5, 0.36, BR, 10);
      for (const t of [0.15, 0.5, 0.85]) {
        const p = lp3(tb, tt, t);
        limb(T, lp3(tb, tt, t - 0.02), lp3(tb, tt, t + 0.02), 0.58 - t * 0.15, 0.58 - t * 0.15, GOLD, 10);
      }
      limb(T, tt, lp3(tb, tt, 1.04), 0.4, 0.4, DARK, 10);
      blob(T, 0, 10.15, 0, 0.25, 0.25, 0.25, GOLD, 2, 0);
      limb(T, [0, 10.1, 0], [0, 11.3, 0], 0.04, 0.04, DARK, 3);
      T.tri([0, 11.2, 0], [1.0, 11.2, 0], [1.0, 10.9, 0], DARK, null);
      blob(T, 0, 11.4, 0, 0.14, 0.14, 0.14, LAMP, 1, 0);
      // windows lit, a door, an outside stair to the balcony
      const ry = da + Math.PI / 2;
      T.box(dX * 3.3, 0.4, dZ * 3.3, 1.2, 2.4, 0.3, P.accent, ry);
      T.frustum(dX * 3.45, 2.8, dZ * 3.45, 0.6, 0.6, 0.12, 10, P.accent, { sz: 0.4, ry });
      for (const a of [da + 1.1, da - 1.1, da + 2.4]) {
        T.box(Math.cos(a) * 3.25, 4.6, Math.sin(a) * 3.25, 0.6, 0.9, 0.25, LAMP, a + Math.PI / 2);
      }
      for (let k = 0; k < 18; k++) {
        const a = da + 0.6 + k * 0.22,
          r = 3.9,
          y = 0.4 + k * 0.36;
        T.box(Math.cos(a) * r, y, Math.sin(a) * r, 0.9, 0.18, 1.4, mul(STONE, 0.92), a + Math.PI / 2);
      }
      // the orrery: brass rings and planets on a stone pedestal
      {
        const ox = dX * 6.5 + Math.cos(ry) * 3,
          oz = dZ * 6.5 + Math.sin(ry) * 3;
        T.frustum(ox, -0.2, oz, 0.7, 0.55, 1.3, 8, STONE);
        blob(T, ox, 2.2, oz, 0.45, 0.45, 0.45, GOLD, 7, 0);
        limb(T, [ox, 1.1, oz], [ox, 2.2, oz], 0.05, 0.05, BR, 4);
        [
          [1.1, col('#5b86b0')],
          [1.7, col('#c8665a')],
          [2.3, col('#7fae8a')]
        ].forEach(([r, c], k) => {
          for (let q = 0; q < 16; q++) {
            const a = (q / 16) * TAU,
              a2 = ((q + 1) / 16) * TAU,
              tl = 0.15 * k;
            limb(
              T,
              [ox + Math.cos(a) * r, 2.2 + Math.sin(a) * r * tl, oz + Math.sin(a) * r],
              [ox + Math.cos(a2) * r, 2.2 + Math.sin(a2) * r * tl, oz + Math.sin(a2) * r],
              0.025,
              0.025,
              BR,
              3
            );
          }
          const a = k * 2.1;
          blob(
            T,
            ox + Math.cos(a) * r,
            2.2 + Math.sin(a) * r * 0.15 * k,
            oz + Math.sin(a) * r,
            0.2,
            0.2,
            0.2,
            c,
            k,
            0
          );
        });
      }
      // a chalkboard of star sums, a bench
      {
        const bx = dX * 5 + Math.cos(ry) * -3,
          bz = dZ * 5 + Math.sin(ry) * -3;
        T.box(bx, 0.0, bz, 1.8, 1.4, 0.12, DARK, da + 0.4);
        for (let k = 0; k < 5; k++)
          T.box(
            bx + Math.cos(da + 0.4) * 0.02 * k,
            0.4 + k * 0.18,
            bz,
            0.9 - k * 0.1,
            0.04,
            0.14,
            CLOTH,
            da + 0.4
          );
        for (const q of [-0.8, 0.8])
          limb(
            T,
            [bx + Math.cos(da + 0.4 + Math.PI / 2) * q, -0.3, bz + Math.sin(da + 0.4 + Math.PI / 2) * q],
            [bx + Math.cos(da + 0.4 + Math.PI / 2) * q, 1.5, bz + Math.sin(da + 0.4 + Math.PI / 2) * q],
            0.05,
            0.05,
            P.wood,
            3
          );
      }
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        let prev = null;
        for (let q = 0; q <= 6; q++) {
          const th = ((q / 6) * Math.PI) / 2,
            p = [
              Math.cos(a) * 3.14 * Math.cos(th),
              6.95 + 3.14 * Math.sin(th),
              Math.sin(a) * 3.14 * Math.cos(th)
            ];
          if (prev) limb(T, prev, p, 0.07, 0.07, mul(DARK, 1.4), 3);
          prev = p;
        }
      }
      for (const y of [1.6, 3.0, 4.6, 6.0])
        T.frustum(
          0,
          y,
          0,
          3.35 - (y - 0.4) * 0.05 + 0.08,
          3.35 - (y - 0.4) * 0.05 + 0.06,
          0.18,
          14,
          mul(STONE, 0.92)
        );
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.3;
        if (Math.abs(wrapA(a - da)) < 0.5) continue;
        limb(
          T,
          [Math.cos(a) * 4.6, -0.3, Math.sin(a) * 4.6],
          [Math.cos(a) * 3.2, 4.2, Math.sin(a) * 3.2],
          0.55,
          0.3,
          mul(STONE, 0.95),
          4
        );
      }
      {
        const a = da - 0.9,
          x = Math.cos(a) * 3.6,
          z = Math.sin(a) * 3.6;
        T.frustum(x, -0.3, z, 1.2, 1.1, 8.2, 10, mix(P.wall, STONE, 0.3));
        T.frustum(x, 7.9, z, 1.45, 0.1, 2.0, 10, P.roof);
        for (let k = 0; k < 3; k++)
          T.box(
            x + Math.cos(a) * 1.05,
            2 + k * 2.2,
            z + Math.sin(a) * 1.05,
            0.25,
            0.6,
            0.35,
            LAMP,
            a + Math.PI / 2
          );
      }
      for (let k = 0; k < 3; k++) {
        const a = da + 0.7 + k * 0.8,
          x = Math.cos(a) * 4.15,
          z = Math.sin(a) * 4.15,
          tc = Math.cos(a + Math.PI / 2) * 0.45,
          ts = Math.sin(a + Math.PI / 2) * 0.45;
        T.quad(
          [x - tc, 7.9, z - ts],
          [x + tc, 7.9, z + ts],
          [x + tc, 6.2, z + ts],
          [x - tc, 6.2, z - ts],
          k % 2 ? P.accent : col('#2f3b5a'),
          null
        );
        T.tri(
          [x - tc, 6.2, z - ts],
          [x + tc, 6.2, z + ts],
          [x, 5.8, z],
          k % 2 ? P.accent : col('#2f3b5a'),
          null
        );
        blob(T, x + Math.cos(a) * 0.05, 7.2, z + Math.sin(a) * 0.05, 0.14, 0.14, 0.14, GOLD, k, 0);
      }
      {
        const g0 = lp3(tb, tt, 0.08);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU;
          limb(
            T,
            g0,
            [g0[0] + Math.cos(a) * 0.9 * -oZ, g0[1] + Math.sin(a) * 0.9, g0[2] + Math.cos(a) * 0.9 * oX],
            0.05,
            0.05,
            GOLD,
            3
          );
        }
      }
      HG.add(T.mesh());
      people.push([dX * 6 + Math.cos(ry) * 1.2, dZ * 6 + Math.sin(ry) * 1.2, 1]);
    } else if (heroName === 'Crooked house') {
      heroR = 8; // houses stacked on houses, each a little askew, propped on beams, ladders and lines between them
      const WALLS = [
          P.wall,
          mix(P.wall, P.accent, 0.25),
          mix(P.wall, col('#e3c25a'), 0.3),
          mix(P.wall, col('#7fae8a'), 0.3),
          mix(P.wall, col('#5b86b0'), 0.25)
        ],
        ROOFS = [P.roof, P.accent, mul(P.roof, 0.8), col('#4a4f57'), mix(P.roof, P.accent, 0.5)];
      let x = 0,
        z = 0,
        y = 0,
        ryy = da + Math.PI / 2;
      const lv = 4 + Math.floor(hr() * 2),
        floors = [];
      for (let k = 0; k < lv; k++) {
        const w = 6.2 - k * 0.8,
          d = 5.2 - k * 0.6,
          h = 2.6 - k * 0.1,
          r = house(T, x, y, z, w, d, h, ryy, WALLS[k % 5], ROOFS[k % 5], P.wood, {
            v: k % 3,
            accent: ROOFS[(k + 2) % 5],
            rg: hr,
            noChim: k < lv - 1
          });
        if (k === lv - 1) smoke.push(r);
        floors.push([x, y, z, w, d, ryy]);
        const nx = x + (hr() - 0.5) * 2.2,
          nz = z + (hr() - 0.5) * 2.2,
          ny = y + h + d * 0.62 * 0.75 + 0.2,
          nry = ryy + (hr() - 0.5) * 1.2;
        if (k < lv - 1) {
          T.box(nx, ny - 0.35, nz, w * 0.9, 0.35, d * 0.95, mul(P.wood, 0.9), nry);
          for (const sx of [-1, 1])
            for (const sz of [-1, 1]) {
              const c = Math.cos(nry),
                s2 = Math.sin(nry),
                px = nx + sx * w * 0.4 * c - sz * d * 0.42 * s2,
                pz = nz + sx * w * 0.4 * s2 + sz * d * 0.42 * c;
              limb(
                T,
                [px, ny - 0.3, pz],
                [lerp(px, x, 0.3), y + h * 0.6, lerp(pz, z, 0.3)],
                0.12,
                0.12,
                mul(P.wood, 0.75),
                4
              );
            }
        }
        x = nx;
        z = nz;
        y = ny;
        ryy = nry;
      }
      // ladders up the outside, a washing line strung between floors, a crow's-nest flag on top
      for (let k = 0; k < floors.length - 1; k++) {
        const [fx, fy, fz, fw, , fr] = floors[k],
          [gx, gy, gz] = floors[k + 1],
          c = Math.cos(fr),
          s2 = Math.sin(fr),
          lx = fx + c * (fw / 2 + 0.4),
          lz = fz + s2 * (fw / 2 + 0.4),
          tx = gx + c * (fw / 2 - 0.2),
          tz = gz + s2 * (fw / 2 - 0.2);
        for (const q of [-0.3, 0.3])
          limb(T, [lx - s2 * q, fy, lz + c * q], [tx - s2 * q, gy, tz + c * q], 0.05, 0.05, P.wood, 3);
        for (let t = 0.1; t < 1; t += 0.12)
          limb(
            T,
            [lerp(lx, tx, t) - s2 * 0.3, lerp(fy, gy, t), lerp(lz, tz, t) + c * 0.3],
            [lerp(lx, tx, t) + s2 * 0.3, lerp(fy, gy, t), lerp(lz, tz, t) - c * 0.3],
            0.035,
            0.035,
            P.wood,
            3
          );
      }
      {
        const top = floors[floors.length - 1];
        limb(T, [top[0], top[1] + 3.5, top[2]], [top[0], top[1] + 7, top[2]], 0.06, 0.05, DARK, 3);
        T.tri(
          [top[0], top[1] + 7, top[2]],
          [top[0], top[1] + 6.2, top[2]],
          [top[0] + oZ * -1.6, top[1] + 6.6, top[2] + oX * 1.6],
          P.accent,
          null
        );
        const a0 = floors[1],
          A0 = [a0[0] + 5, a0[1] + 1.5, a0[2]],
          B0 = [a0[0], a0[1] + 1.8, a0[2]];
        limb(T, [A0[0], 0, A0[2]], A0, 0.07, 0.07, P.wood, 3);
        let prev = A0;
        for (let k = 1; k <= 6; k++) {
          const t = k / 6,
            q = lp3(A0, B0, t);
          q[1] -= Math.sin(t * Math.PI) * 0.4;
          limb(T, prev, q, 0.015, 0.015, ROPEC(), 3);
          if (k < 6)
            T.quad(
              [q[0] - 0.2, q[1], q[2]],
              [q[0] + 0.2, q[1], q[2]],
              [q[0] + 0.2, q[1] - 0.6, q[2] + 0.1],
              [q[0] - 0.2, q[1] - 0.6, q[2] + 0.1],
              [P.accent, CLOTH, col('#5b86b0')][k % 3],
              null
            );
          prev = q;
        }
      }
      for (let k = 0; k < 5; k++) {
        const a = hr() * TAU,
          r = 5 + hr() * 2;
        T.frustum(Math.cos(a) * r, -0.2, Math.sin(a) * r, 0.4, 0.4, 0.9, 10, mul(P.wood, 0.9));
      }
      floors.forEach(([fx, fy, fz, fw, fd, fr], k) => {
        if (k === 0) return;
        const L2 = loc(fx, fy, fz, fr);
        T.box(...L2(0, 0.05, fd / 2 + 0.6), fw * 0.7, 0.12, 1.2, mul(P.wood, 0.95), fr);
        for (let q = 0; q <= 6; q++) {
          const px = -fw * 0.35 + (q * fw * 0.7) / 6;
          limb(T, L2(px, 0.1, fd / 2 + 1.15), L2(px, 0.9, fd / 2 + 1.15), 0.04, 0.04, P.wood, 3);
        }
        limb(T, L2(-fw * 0.35, 0.9, fd / 2 + 1.15), L2(fw * 0.35, 0.9, fd / 2 + 1.15), 0.05, 0.05, P.wood, 3);
        for (let q = 0; q < 3; q++) {
          const p = L2(-fw * 0.25 + q * fw * 0.25, 0.15, fd / 2 + 0.9);
          T.frustum(p[0], p[1], p[2], 0.16, 0.2, 0.28, 8, col('#b8643a'));
          blob(T, p[0], p[1] + 0.4, p[2], 0.2, 0.18, 0.2, P.leaf[q % 3], q, 0.1);
          blob(
            T,
            p[0],
            p[1] + 0.58,
            p[2],
            0.07,
            0.07,
            0.07,
            [col('#e04a5a'), col('#f2d24a'), col('#b79ae0')][q],
            q,
            0
          );
        }
      });
      {
        const top = floors[floors.length - 1],
          L2 = loc(top[0], top[1], top[2], top[5]),
          arm0 = L2(top[3] / 2 - 0.2, 2.4, 0),
          arm1 = L2(top[3] / 2 + 1.6, 2.6, 0);
        limb(T, arm0, arm1, 0.08, 0.08, P.wood, 4);
        limb(T, arm1, [arm1[0], 0.8, arm1[2]], 0.015, 0.015, ROPEC(), 3);
        T.frustum(arm1[0], 0.5, arm1[2], 0.22, 0.28, 0.35, 8, P.wood);
        blob(T, arm1[0], arm1[1] - 0.05, arm1[2], 0.14, 0.14, 0.14, DARK, 2, 0);
        const c0 = L2(-top[3] * 0.2, 2.6, -0.4);
        let p = c0;
        for (let k = 0; k < 4; k++) {
          const q = [p[0] + (k % 2 ? 0.4 : -0.25), p[1] + 0.8, p[2] + 0.2];
          limb(T, p, q, 0.24, 0.22, mix(STONE, col('#a0563a'), 0.4), 5);
          p = q;
        }
        T.frustum(p[0], p[1], p[2], 0.4, 0.4, 0.2, 6, DARK);
        smoke.push([p[0], p[1] + 0.4, p[2]]);
      }
      for (let k = 0; k < floors.length - 1; k++) {
        const a = floors[k],
          b = floors[k + 1],
          A0 = [a[0] - oZ * 3, a[1] + 2.4, a[2] + oX * 3],
          B0 = [b[0] + oZ * 2.5, b[1] + 2.2, b[2] - oX * 2.5];
        let prev = A0;
        for (let q = 1; q <= 6; q++) {
          const t = q / 6,
            pq = lp3(A0, B0, t);
          pq[1] -= Math.sin(t * Math.PI) * 0.5;
          limb(T, prev, pq, 0.012, 0.012, DARK, 3);
          T.tri(
            pq,
            [pq[0], pq[1] - 0.4, pq[2]],
            lp3(prev, pq, 0.5),
            [P.accent, CLOTH, col('#e3c25a'), col('#5b86b0')][(q + k) % 4],
            null
          );
          prev = pq;
        }
      }
      HG.add(T.mesh());
      people.push([dX * 6, dZ * 6, 1], [dX * 5 + oZ * 2, dZ * 5 - oX * 2, 0.7]);
    } else if (heroName === 'Whale bones') {
      heroR = 10; // the skeleton of a great whale, washed up long ago; its jawbones make the gate
      const L = loc(0, 0, 0, da),
        BONE = col('#efe6d2'),
        BD = mul(BONE, 0.85),
        arc = (pts, r) => {
          for (let i = 0; i < pts.length - 1; i++)
            limb(T, pts[i], pts[i + 1], r * (1 - i * 0.08), r * (1 - (i + 1) * 0.08), BONE, 6);
        };
      for (const sg of [-1, 1])
        arc(
          [
            [0, 0],
            [1.9, 2.2],
            [1.6, 4.4],
            [0.8, 5.6],
            [0, 5.9]
          ].map(([z, y]) => L(8.2, y, sg * z * 1.1)),
          0.6
        );
      blob(T, ...L(5, 1.3, 0), 2.5, 1.2, 1.6, BONE, 5, 0.08);
      blob(T, ...L(6.4, 0.9, 0), 1.6, 0.7, 1.1, BD, 6, 0.08);
      for (const sg of [-1, 1]) blob(T, ...L(4.6, 1.6, sg * 1.45), 0.4, 0.35, 0.2, DARK, 7, 0);
      const sp = k => {
        const t = k / 22;
        return L(
          3.2 - t * 17,
          0.4 + 2.9 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.6) * (1 - t * 0.5),
          Math.sin(t * 3) * 0.4
        );
      };
      for (let k = 0; k < 22; k++) {
        const p = sp(k),
          r = 0.8 * (1 - k / 30);
        blob(T, ...p, r, r * 1.1, r, k % 2 ? BONE : BD, k, 0.06);
        if (k < 18) limb(T, p, [p[0], p[1] + r * 1.5, p[2]], r * 0.4, 0.06, BONE, 4);
      }
      for (let k = 1; k < 13; k++) {
        const p = sp(k),
          s = 1 - k * 0.05;
        for (const sg of [-1, 1]) {
          const lx = -Math.sin(da),
            lz = Math.cos(da),
            loc2 = (z, y) => [p[0] + lx * sg * z, y, p[2] + lz * sg * z];
          arc(
            [
              loc2(0.3, p[1]),
              loc2(1.7 * s, p[1] + 0.6 * s),
              loc2(3.0 * s, p[1] - 0.3),
              loc2(3.5 * s, p[1] * 0.45),
              loc2(3.6 * s, -0.1)
            ],
            0.32 * s + 0.1
          );
          blob(T, ...loc2(3.6 * s, 0.15), 0.4 * s + 0.1, 0.3, 0.4 * s + 0.1, BD, k, 0.1);
          blob(
            T,
            ...loc2(1.7 * s, p[1] + 0.6 * s),
            0.28 * s + 0.08,
            0.28 * s + 0.08,
            0.28 * s + 0.08,
            BONE,
            k + 40,
            0.05
          );
          if (k % 3 === 0)
            blob(T, ...loc2(3.5 * s, 0.4), 0.5, 0.6, 0.5, mix(P.grass[1], P.rock[0], 0.3), k, 0.2);
        }
      }
      for (let k = 0; k < 5; k++) {
        const a = hr() * TAU,
          d = hr() * 1.6;
        for (let q = 0; q < 5; q++)
          blob(
            T,
            ...L(-3 + Math.cos(a) * d + (q % 3) * 0.4, 0.25, Math.sin(a) * d + Math.floor(q / 3) * 0.4),
            0.16,
            0.16,
            0.16,
            [col('#e04a5a'), col('#f2d24a'), col('#b79ae0')][k % 3],
            q,
            0
          );
      }
      for (let k = 0; k < 10; k++)
        tallGrass(T, ...L(-6 + hr() * 9, 0, (hr() - 0.5) * 5), mul(P.grass[k % 3], 0.9), hr);
      // a little shrine of shells and sea glass under the skull, a bench to sit and draw
      if (!WILD) {
        {
          const b = L(5.5, 0, 3.2);
          for (let k = 0; k < 7; k++)
            blob(
              T,
              b[0] + (hr() - 0.5) * 1.2,
              0.15 + k * 0.05,
              b[2] + (hr() - 0.5) * 1.2,
              0.22,
              0.12,
              0.18,
              [CLOTH, col('#f0b8a8'), col('#9fd8e0')][k % 3],
              k,
              0.1
            );
          T.box(...L(1, 0, -4.2), 2.2, 0.5, 0.6, P.wood, da);
        }
      }
      for (let k = 0; k < 10; k++)
        T.box(
          ...L(5.6 + (k - 5) * 0.22, 0.5, k % 2 ? 0.4 : -0.4),
          0.1,
          0.7,
          0.9,
          mix(BONE, col('#3a3430'), 0.5),
          da
        );
      for (let k = 0; k < 4; k++) {
        const p = L(5 + hr() * 2, 0.6 + hr() * 0.8, (hr() - 0.5) * 2.6);
        for (let q = 0; q < 4; q++)
          blob(
            T,
            p[0] + (hr() - 0.5) * 0.4,
            p[1] + (hr() - 0.5) * 0.3,
            p[2] + (hr() - 0.5) * 0.4,
            0.12,
            0.1,
            0.12,
            CLOTH,
            q,
            0
          );
      }
      if (!WILD) {
        {
          const p = L(8.2, 5.9, 0);
          limb(T, p, [p[0], p[1] - 1.4, p[2]], 0.02, 0.02, DARK, 3);
          T.box(p[0], p[1] - 1.95, p[2], 0.4, 0.55, 0.4, LAMP, da);
          T.frustum(p[0], p[1] - 1.42, p[2], 0.32, 0.04, 0.22, 4, DARK, { rot: Math.PI / 4 });
        }
      }
      HG.add(T.mesh());
      {
        const q = L(1, 0, -3.6);
        people.push([q[0], q[2], 1]);
      }
    } else if (heroName === 'Stranded galleon') {
      heroR = 10; // a ship on the hilltop where no ship should be, lived in now
      const SG = new Geo(),
        hl = 7,
        w = t =>
          2.9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.4)), 0.5) * (t < 0 ? 1 : 1 - 0.15 * t),
        keel = t => 0.6 * t * t,
        sheer = t => 4.2 + 0.9 * t * t + (t < 0 ? 0.6 * t * t : 0),
        BOT = col('#3e5a48'),
        WD = P.wood,
        BAND = P.accent;
      const st = [-1, -0.8, -0.55, -0.3, 0, 0.3, 0.55, 0.75, 0.9, 1],
        NT = 6,
        sec = t => {
          const W2 = w(t),
            k = keel(t),
            sh = sheer(t),
            a = [];
          for (let j = 0; j <= NT; j++) {
            const f = j / NT,
              y = lerp(k, sh, f),
              z = W2 * Math.sin(((f * Math.PI) / 2) * 1.15) * (f > 0.9 ? 0.96 : 1);
            a.push([t * hl, y, z]);
          }
          return a;
        };
      for (const sg of [-1, 1])
        for (let i = 0; i < st.length - 1; i++) {
          const a = sec(st[i]),
            b = sec(st[i + 1]);
          for (let j = 0; j < NT; j++) {
            const c =
              j < 2 ? BOT : j === NT - 2 ? BAND : j === NT - 1 ? mul(WD, 0.8) : mul(WD, j % 2 ? 1 : 0.9);
            SG.quad(
              [a[j][0], a[j][1], a[j][2] * sg],
              [b[j][0], b[j][1], b[j][2] * sg],
              [b[j + 1][0], b[j + 1][1], b[j + 1][2] * sg],
              [a[j + 1][0], a[j + 1][1], a[j + 1][2] * sg],
              c,
              [st[i] * hl, 2, 0]
            );
          }
        }
      for (let i = 0; i < st.length - 1; i++) {
        const a = sec(st[i])[NT],
          b = sec(st[i + 1])[NT];
        SG.quad(
          [a[0], a[1] - 0.3, -a[2]],
          [b[0], b[1] - 0.3, -b[2]],
          [b[0], b[1] - 0.3, b[2]],
          [a[0], a[1] - 0.3, a[2]],
          mul(WD, 1.15),
          [0, -50, 0]
        );
        for (const sg of [-1, 1])
          limb(SG, [a[0], a[1], a[2] * sg], [b[0], b[1], b[2] * sg], 0.1, 0.1, mul(WD, 0.7), 4);
      }
      for (const sg of [-1, 1])
        for (let k = 0; k < 6; k++) {
          const t = -0.6 + k * 0.24,
            p = sec(t)[NT - 2];
          SG.box(p[0], p[1] - 0.2, p[2] * sg * 1.02, 0.5, 0.45, 0.08, DARK, 0);
        }
      {
        const tr = sec(-1);
        for (let j = 0; j < NT; j++)
          for (const sg of [-1, 1])
            SG.tri(
              [-hl, 3, 0],
              [tr[j][0], tr[j][1], tr[j][2] * sg],
              [tr[j + 1][0], tr[j + 1][1], tr[j + 1][2] * sg],
              mul(WD, 0.85),
              [-hl + 1, 3, 0]
            );
      }
      // the stern castle with lit windows and a gallery, the bowsprit, masts with torn sails and a crow's nest
      SG.box(-hl + 1.6, sheer(-0.8) - 0.4, 0, 3.0, 2.2, w(-0.8) * 1.8, mul(WD, 0.95), 0);
      SG.box(-hl + 1.6, sheer(-0.8) + 1.8, 0, 3.3, 0.2, w(-0.8) * 1.9, mul(WD, 0.7), 0);
      for (const z of [-1.2, 0, 1.2]) SG.box(-hl + 0.06, sheer(-1) + 0.3, z, 0.1, 0.7, 0.6, LAMP, 0);
      limb(SG, [hl - 0.3, sheer(1) - 0.3, 0], [hl + 4, sheer(1) + 1.6, 0], 0.2, 0.1, WD, 5);
      const masts = [
        [2.6, 10],
        [-1.4, 12],
        [-hl + 1.8, 8]
      ];
      masts.forEach(([mx, mh], mi) => {
        const y0 = keel(mx / hl) + 0.2,
          mt = y0 + mh;
        limb(SG, [mx, y0, 0], [mx, mt, 0], 0.22, 0.14, mul(WD, 0.85), 6);
        for (const f of [0.55, 0.85]) {
          const yy = y0 + mh * f,
            yw = 2.8 * (1.1 - f);
          limb(SG, [mx, yy, -yw], [mx, yy, yw], 0.08, 0.06, WD, 4);
          if (mi < 2) {
            const yb = yy - mh * 0.26,
              tear = hr();
            SG.quad(
              [mx + 0.05, yy, -yw * 0.95],
              [mx + 0.05, yy, yw * 0.95],
              [mx + 0.4, yb, yw * (tear < 0.5 ? 0.9 : 0.4)],
              [mx + 0.4, yb + (tear < 0.5 ? 0 : 0.8), -yw * 0.9],
              mix(CLOTH, col('#d8cba8'), 0.4),
              null
            );
          }
        }
        if (mi === 1) {
          SG.frustum(mx, y0 + mh * 0.72, 0, 0.9, 1.0, 0.5, 10, mul(WD, 0.8));
        }
      });
      SG.tri(
        [-1.4, keel(-0.2) + 12.2, 0],
        [-1.4, keel(-0.2) + 11.4, 0],
        [0.6, keel(-0.2) + 11.8, 0],
        P.accent,
        null
      );
      for (const sg of [-1, 1])
        limb(
          SG,
          [-1.4, keel(-0.2) + 9, 0],
          [-1.4 + (sg > 0 ? 3 : -3), sheer(0) - 0.2, w(0) * sg],
          0.02,
          0.02,
          DARK,
          3
        );
      for (const sg of [-1, 1])
        for (let i = 0; i < st.length - 1; i++) {
          const a = sec(st[i])[NT - 2],
            b = sec(st[i + 1])[NT - 2];
          limb(
            SG,
            [a[0], a[1] + 0.55, a[2] * sg * 1.01],
            [b[0], b[1] + 0.55, b[2] * sg * 1.01],
            0.06,
            0.06,
            GOLD,
            3
          );
        }
      for (const z of [-1.6, 1.6]) {
        SG.box(-hl + 0.2, sheer(-1) + 1.3, z, 0.4, 0.6, 0.4, LAMP, 0);
        SG.frustum(-hl + 0.2, sheer(-1) + 1.9, z, 0.3, 0.05, 0.3, 4, DARK, { rot: Math.PI / 4 });
      }
      for (let k = 0; k < 5; k++)
        blob(SG, -hl - 0.05, sheer(-1) + 2.3, -1.6 + k * 0.8, 0.18, 0.18, 0.12, GOLD, k, 0);
      {
        const fb = [hl + 0.4, sheer(1) - 0.6, 0];
        limb(SG, [hl - 0.4, sheer(1) - 1.4, 0], fb, 0.3, 0.25, P.accent, 6);
        blob(SG, fb[0] + 0.4, fb[1] + 0.6, 0, 0.36, 0.42, 0.34, col('#e6c9a0'), 3, 0.05);
        blob(SG, fb[0] + 0.3, fb[1] + 0.85, 0, 0.42, 0.3, 0.42, GOLD, 4, 0.1);
      }
      for (const [mx, mh] of masts.slice(0, 2))
        for (const sg of [-1, 1]) {
          const y0 = sheer(mx / hl) - 0.3,
            z0 = w(mx / hl) * sg,
            top = [mx, keel(mx / hl) + 0.2 + mh * 0.72, 0];
          for (let q = 0; q < 5; q++) {
            const t = q / 4;
            limb(SG, [mx - 1.0 + t * 2.0, y0, z0], top, 0.015, 0.015, DARK, 3);
          }
          for (let r = 1; r < 6; r++) {
            const t = r / 6;
            limb(SG, lp3([mx - 1, y0, z0], top, t), lp3([mx + 1, y0, z0], top, t), 0.012, 0.012, DARK, 3);
          }
        }
      house(SG, 0.6, sheer(0) - 0.3, 0, 3.2, 2.6, 1.8, Math.PI / 2, P.wall, P.roof, P.wood, {
        v: 1,
        accent: P.accent,
        rg: hr
      });
      for (let k = 0; k < 4; k++) {
        const x = -3.5 + k * 1.6;
        SG.frustum(x, sheer(x / hl) - 0.3, (k % 2 ? 1 : -1) * 1.6, 0.35, 0.35, 0.6, 8, mul(P.wood, 0.9));
        blob(SG, x, sheer(x / hl) + 0.55, (k % 2 ? 1 : -1) * 1.6, 0.4, 0.35, 0.4, P.leaf[k % 3], k, 0.12);
      }
      const sm = SG.mesh(),
        sgp = new THREE.Group();
      sgp.add(sm);
      sm.position.y = -1.1;
      sgp.rotation.y = -da + Math.PI / 2;
      sm.rotation.x = 0.14;
      sm.rotation.z = 0.05;
      HG.add(sgp);
      // a gangplank to the grass, a vegetable patch with a fence, washing between a pole and the bowsprit, chickens
      {
        const L = loc(0, 0, 0, da - Math.PI / 2);
        const g0 = L(0.5, 3.0, 3.2),
          g1 = L(0.5, 0, 6.6);
        T.quad(
          [g0[0] - oX * 0.5, g0[1], g0[2] - oZ * 0.5],
          [g0[0] + oX * 0.5, g0[1], g0[2] + oZ * 0.5],
          [g1[0] + oX * 0.5, g1[1], g1[2] + oZ * 0.5],
          [g1[0] - oX * 0.5, g1[1], g1[2] - oZ * 0.5],
          mul(WD, 1.05),
          null
        );
        const vp = L(-3, 0, 7.5);
        for (let r = 0; r < 4; r++)
          for (let k = 0; k < 5; k++)
            blob(
              T,
              vp[0] + (k - 2) * 0.8,
              0.25,
              vp[2] + (r - 1.5) * 0.9,
              0.3,
              0.25,
              0.3,
              r % 2 ? P.leaf[2] : col('#e8792b'),
              r * 5 + k,
              0.1
            );
        const fp = [];
        for (let k = 0; k <= 8; k++) {
          const a = (k / 8) * TAU;
          fp.push([vp[0] + Math.cos(a) * 3.0, 0, vp[2] + Math.sin(a) * 2.6]);
        }
        fenceRun(T, fp, P, hr, 1);
        for (let k = 0; k < 4; k++) {
          const c = L(2 + hr() * 3, 0, 7 + hr() * 2);
          blob(T, c[0], 0.3, c[2], 0.25, 0.25, 0.3, k % 2 ? CLOTH : col('#b8643a'), k, 0.05);
          T.tri(
            [c[0], 0.55, c[2]],
            [c[0], 0.75, c[2] + 0.05],
            [c[0], 0.6, c[2] + 0.15],
            col('#d8453a'),
            null
          );
        }
      }
      HG.add(T.mesh());
      people.push([dX * 6 + oZ * 2, dZ * 6 - oX * 2, 1], [dX * 7, dZ * 7, 0.7]);
    } else if (heroName === 'Sleeping giant') {
      heroR = 10; // a colossal stone head half sunk in the hill, eyes shut, someone living inside; a giant hand with a tree in its palm
      const ry = Math.atan2(-dX, dZ),
        L = loc(0, 0, 0, ry),
        SK = mix(P.rock[0], col('#c9c2b0'), 0.5),
        SD = mul(SK, 0.85),
        MOSSC = mix(P.grass[0], P.rock[0], 0.2);
      blob(T, ...L(0, 3.0, 0), 4.2, 5.2, 4.0, SK, 11, 0.05);
      T.box(...L(0, 5.0, 3.0), 5.6, 0.9, 1.4, SD, ry);
      for (const k of [-1, 1]) {
        T.box(...L(k * 1.45, 4.25, 3.75), 1.5, 0.16, 0.12, DARK, ry);
        blob(T, ...L(k * 1.45, 4.1, 3.55), 0.85, 0.45, 0.35, mul(SK, 1.05), k + 3, 0.05);
        blob(T, ...L(k * 2.6, 2.6, 2.8), 1.1, 1.0, 0.8, SK, k + 5, 0.05);
        blob(T, ...L(k * 4.05, 3.6, 0.2), 0.6, 1.5, 1.1, SD, k + 7, 0.08);
      }
      limb(T, L(0, 4.7, 3.7), L(0, 2.8, 4.8), 0.95, 0.55, mul(SK, 1.02), 4);
      T.box(...L(0, 1.4, 3.8), 2.3, 0.32, 0.45, mul(SD, 0.85), ry);
      blob(T, ...L(0, 0.7, 3.3), 2.6, 0.9, 1.1, MOSSC, 9, 0.15);
      blob(T, ...L(0, 7.7, -0.3), 3.6, 1.2, 3.4, MOSSC, 12, 0.12);
      roundTree(T, ...L(0.9, 8.4, -0.8), 0.75, P.leaf, BARK, hr, 0);
      for (let k = 0; k < 5; k++)
        limb(
          T,
          L(-2 + k, 7.4, 2.4 + (k % 2) * 0.4),
          L(-2 + k + 0.2, 3.5 - k * 0.3, 3.6),
          0.12,
          0.04,
          mul(P.leaf[1], 0.8),
          3
        );
      // the door in the side of the head, a round window, a stovepipe out of the crown, a ladder up
      T.box(...L(-3.9, -0.1, 1.0), 0.4, 2.3, 1.3, P.accent, ry + Math.PI / 2);
      limb(T, L(-3.75, 2.2, 1.0), L(-4.15, 2.2, 1.0), 0.65, 0.65, P.accent, 10);
      T.box(...L(-4.2, 1.5, -0.1), 0.2, 0.4, 0.3, LAMP, ry);
      T.box(...L(-3.6, 4.6, -1.4), 0.2, 0.8, 0.8, LAMP, ry);
      const cp = L(-1.2, 8.2, -1.6);
      limb(T, cp, [cp[0], cp[1] + 2.4, cp[2]], 0.2, 0.2, DARK, 6);
      smoke.push([cp[0], cp[1] + 2.8, cp[2]]);
      for (const q of [-0.35, 0.35])
        limb(T, L(-4.6, 0, -1.8 + q), L(-3.0, 7.6, -1.6 + q), 0.05, 0.05, P.wood, 3);
      for (let t = 0.08; t < 1; t += 0.09) {
        const a = lp3(L(-4.6, 0, -2.15), L(-3.0, 7.6, -1.95), t),
          b = lp3(L(-4.6, 0, -1.45), L(-3.0, 7.6, -1.25), t);
        limb(T, a, b, 0.035, 0.035, P.wood, 3);
      }
      // the hand: palm up out of the grass, fingers curled, a little tree growing in it
      {
        const H = (x, y, z) => L(6.5 + x, y, 2.6 + z);
        T.box(...H(0, -0.2, 0), 3.0, 1.5, 3.4, SK, ry);
        for (let k = 0; k < 4; k++) {
          const z = -1.2 + k * 0.8;
          limb(T, H(1.3, 1.0, z), H(2.0, 2.4, z * 1.05), 0.36, 0.32, SK, 5);
          limb(T, H(2.0, 2.4, z * 1.05), H(1.6, 3.4, z * 1.1), 0.32, 0.26, SD, 5);
        }
        limb(T, H(-0.6, 1.0, 1.7), H(0.4, 2.3, 2.6), 0.42, 0.34, SK, 5);
        blob(T, ...H(0, 1.3, 0), 1.2, 0.4, 1.3, MOSSC, 4, 0.1);
        roundTree(T, ...H(0, 1.4, 0), 0.8, P.leaf, BARK, hr, 2);
      }
      for (let k = 0; k < 6; k++) {
        const a = hr() * TAU,
          d = 6 + hr() * 3;
        rock(T, Math.cos(a) * d, 0.2, Math.sin(a) * d, 0.5 + hr() * 0.5, 0.4, 0.6, SK, k, MOSSC, a);
      }
      for (const k of [-1, 1]) {
        blob(T, ...L(k * 1.5, 5.55, 3.55), 1.0, 0.42, 0.6, MOSSC, k + 30, 0.25);
        blob(T, ...L(k * 2.0, 2.9, 3.4), 0.8, 0.55, 0.4, mix(SK, col('#d89080'), 0.25), k + 32, 0.05);
      }
      for (let k = 0; k < 9; k++) {
        const sd = k % 2 ? 1 : -1,
          t = Math.floor(k / 2) / 4;
        blob(
          T,
          ...L(sd * (3.6 + t * 0.4), 7.0 - t * 4.5, -1.6 + t * 0.6),
          1.0 - t * 0.3,
          1.0,
          0.9,
          MOSSC,
          k + 34,
          0.25
        );
      }
      {
        const e = L(4.4, 2.0, 0.3);
        let prev = null;
        for (let q = 0; q <= 12; q++) {
          const th = (q / 12) * TAU,
            p = [e[0] + Math.cos(th) * 0 * 1, e[1] + Math.sin(th) * 0.6 - 0.6, e[2] + Math.cos(th) * 0.6];
          const pp = L(4.45, 2.0 + Math.sin(th) * 0.6 - 0.6, 0.3 + Math.cos(th) * 0.6);
          if (prev) limb(T, prev, pp, 0.1, 0.1, GOLD, 4);
          prev = pp;
        }
      }
      for (let k = 0; k < 3; k++)
        T.box(
          ...L(-4.4 - k * 0.4, -0.2 + k * 0.0, 1.0),
          0.4,
          0.25 + 0.0,
          1.4 - k * 0.1,
          mul(SK, 0.9),
          ry + Math.PI / 2
        );
      slab(
        T,
        L(-5.1, 2.9, 0.0),
        L(-5.1, 2.9, 2.0),
        L(-4.0, 3.4, 2.0),
        L(-4.0, 3.4, 0.0),
        0.12,
        P.accent,
        mul(P.accent, 0.6),
        mul(P.accent, 0.8)
      );
      {
        const lp = L(-4.7, 2.4, 2.1);
        T.box(lp[0], lp[1], lp[2], 0.3, 0.4, 0.3, LAMP, ry);
      }
      for (let k = 0; k < 3; k++) {
        const p = L(-4.9, 0, -0.4 - k * 0.5);
        T.frustum(p[0], 0, p[2], 0.18, 0.24, 0.32, 8, col('#b8643a'));
        blob(T, p[0], 0.45, p[2], 0.22, 0.2, 0.22, P.leaf[k % 3], k, 0.1);
      }
      {
        const H = (x, y, z) => L(6.5 + x, y, 2.6 + z);
        blob(T, ...H(0, 0.6, 0), 2.0, 1.0, 2.1, SK, 60, 0.08);
        for (let k = 0; k < 4; k++) {
          const z = -1.2 + k * 0.8;
          blob(T, ...H(2.0, 2.4, z * 1.05), 0.42, 0.42, 0.42, SD, k + 61, 0.05);
        }
        limb(T, H(1.6, 3.4, -0.4), H(1.6, 1.6, -0.4), 0.02, 0.02, ROPEC(), 3);
        limb(T, H(1.6, 3.4, 0.4), H(1.6, 1.6, 0.4), 0.02, 0.02, ROPEC(), 3);
        T.box(...H(1.6, 1.55, 0), 0.4, 0.08, 1.0, P.wood, ry);
      }
      HG.add(T.mesh());
      {
        const q = L(-5.5, 0, 2.2);
        people.push([q[0], q[2], 1]);
      }
    } else if (heroName === 'Castle') {
      heroR = 13; // Zoutmond's castle: a curtain wall with round towers, a gatehouse toward the town, a tall keep with a flag
      const NW = typeof ISLE !== 'undefined' && ISLE.castle && ISLE.castle(T, { WG, P, tha, da, STONE, mix, mul, col });
      const old = T => {
      const WLc = mix(STONE, col('#d8ccb2'), 0.45),
        PLc = mix(STONE, col('#7d7466'), 0.55),
        RFc = col('#3e4e62'),
        n = 6,
        R0 = 10;
      const banner = (cx, cy, cz, ry, w, h, c) => {
        const L2 = loc(cx, cy, cz, ry);
        T.quad(L2(-w / 2, 0, 0), L2(w / 2, 0, 0), L2(w / 2, -h, 0), L2(-w / 2, -h, 0), c, L2(0, -h / 2, -1));
        T.tri(L2(-w / 2, -h, 0), L2(w / 2, -h, 0), L2(0, -h - w * 0.6, 0), c, L2(0, -h, -1));
        T.box(...L2(0, 0, 0.02), w + 0.3, 0.14, 0.14, GOLD, ry);
        T.box(...L2(0, -h * 0.35, 0.03), w * 0.5, w * 0.5, 0.03, GOLD, ry + 0);
      };
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + 0.3,
          b = ((k + 1) / n) * TAU + 0.3,
          ax = Math.cos(a) * R0,
          az = Math.sin(a) * R0,
          bx = Math.cos(b) * R0,
          bz = Math.sin(b) * R0,
          mx = (ax + bx) / 2,
          mz = (az + bz) / 2,
          L = Math.hypot(bx - ax, bz - az),
          ry = Math.atan2(bz - az, bx - ax) + Math.PI / 2;
        T.box(mx, -1.5, mz, 1.6, 7.5, L, WLc, ry);
        T.box(mx, -2.2, mz, 2.3, 2.8, L + 0.4, PLc, ry);
        T.box(mx, 4.2, mz, 1.8, 0.22, L, mul(WLc, 0.86), ry);
        for (let q = 0; q < 5; q++) {
          const t = (q + 0.5) / 5;
          T.box(ax + (bx - ax) * t, 6.0, az + (bz - az) * t, 1.7, 0.7, L / 10, mul(WLc, 0.92), ry);
        }
        T.frustum(ax, -1.6, az, 2.2, 2.0, 9.6, 10, mul(WLc, 1.04));
        T.frustum(ax, -2.4, az, 2.9, 2.25, 3.2, 10, PLc);
        T.frustum(ax, 7.4, az, 2.15, 2.5, 0.6, 10, mul(WLc, 0.88));
        T.frustum(ax, 8.0, az, 2.5, 2.5, 0.5, 10, mul(WLc, 0.9));
        T.frustum(ax, 8.5, az, 2.6, 0.1, 3.8, 10, RFc);
        limb(T, [ax, 12.1, az], [ax, 13.7, az], 0.04, 0.04, DARK, 3);
        T.tri(
          [ax, 13.7, az],
          [ax, 13.2, az],
          [ax + Math.cos(a + 1) * 1.5, 13.5, az + Math.sin(a + 1) * 1.5],
          k % 2 ? P.accent : GOLD,
          null
        );
        for (let q = 0; q < 3; q++) {
          const s = a + q * 2.1;
          T.box(ax + Math.cos(s) * 2.05, 5.0, az + Math.sin(s) * 2.05, 0.12, 0.7, 0.35, DARK, s);
        }
      }
      {
        const ga = da,
          gx = Math.cos(ga) * R0,
          gz = Math.sin(ga) * R0,
          ry = ga + Math.PI / 2;
        T.box(gx, -1.5, gz, 4.6, 9.0, 3.4, mul(WLc, 1.05), ry);
        T.box(gx + Math.cos(ga) * 1.75, 0.0, gz + Math.sin(ga) * 1.75, 2.0, 3.2, 0.12, DARK, ry);
        T.frustum(gx + Math.cos(ga) * 1.75, 3.2, gz + Math.sin(ga) * 1.75, 1.0, 1.0, 0.12, 10, DARK, {
          rx: 0
        });
        for (let q = 0; q < 4; q++) {
          const L2 = loc(gx, 7.5, gz, ry);
          T.box(...L2(-1.8 + q * 1.2, 0, 0), 0.7, 0.8, 3.5, mul(WLc, 0.92), ry);
        }
        T.box(gx + Math.cos(ga) * 1.82, 5.4, gz + Math.sin(ga) * 1.82, 0.6, 0.6, 0.1, P.accent, ry);
        for (const sd of [-1, 1]) {
          const bx = gx + Math.cos(ga) * 1.76 + Math.cos(ry) * sd * 1.65,
            bz = gz + Math.sin(ga) * 1.76 + Math.sin(ry) * sd * 1.65;
          banner(bx, 7.2, bz, ry + Math.PI, 1.0, 3.6, col('#b5412f'));
        }
        for (const sd of [-1, 1]) {
          const lx = gx + Math.cos(ga) * 2.2 + Math.cos(ry) * sd * 1.3,
            lz = gz + Math.sin(ga) * 2.2 + Math.sin(ry) * sd * 1.3;
          limb(
            T,
            [lx, 2.6, lz],
            [lx + Math.cos(ga) * 0.3, 2.6, lz + Math.sin(ga) * 0.3],
            0.04,
            0.04,
            DARK,
            3
          );
          T.box(lx + Math.cos(ga) * 0.35, 2.1, lz + Math.sin(ga) * 0.35, 0.3, 0.4, 0.3, LAMP, 0);
        }
      }
      // the great hall inside the walls, against the keep: a long steep roof and tall lit windows
      {
        const hx = -dX * 1.5 + Math.cos(tha + Math.PI / 2) * 5.2,
          hz = -dZ * 1.5 + Math.sin(tha + Math.PI / 2) * 5.2,
          L2 = loc(hx, 0, hz, tha);
        T.box(...L2(0, -1, 0), 4.2, 6.2, 8.5, mul(WLc, 0.97), tha);
        slab(
          T,
          L2(-2.4, 5.2, 4.4),
          L2(-2.4, 5.2, -4.4),
          L2(0, 8.4, -4.4),
          L2(0, 8.4, 4.4),
          0.2,
          RFc,
          mul(RFc, 0.5),
          mul(RFc, 0.7)
        );
        slab(
          T,
          L2(2.4, 5.2, -4.4),
          L2(2.4, 5.2, 4.4),
          L2(0, 8.4, 4.4),
          L2(0, 8.4, -4.4),
          0.2,
          mul(RFc, 0.9),
          mul(RFc, 0.5),
          mul(RFc, 0.7)
        );
        for (const z of [-2.6, 0, 2.6])
          for (const sx of [-1, 1]) T.box(...L2(sx * 2.12, 2.2, z), 0.06, 2.2, 0.8, LAMP, tha);
      }
      {
        const kx = -dX * 1.5,
          kz = -dZ * 1.5;
        T.box(kx, -1, kz, 6.4, 15, 6.4, WLc, tha);
        T.box(kx, 14, kz, 7.0, 0.5, 7.0, mul(WLc, 0.9), tha);
        for (let q = 0; q < 4; q++) {
          const L2 = loc(kx, 14.5, kz, tha + (q * Math.PI) / 2);
          for (let w = 0; w < 4; w++)
            T.box(...L2(-2.6 + w * 1.75, 0, 3.3), 0.8, 0.9, 0.5, mul(WLc, 0.92), tha + (q * Math.PI) / 2);
        }
        for (let q = 0; q < 4; q++) {
          const L2 = loc(kx, 0, kz, tha + (q * Math.PI) / 2);
          for (const yy of [6, 10.5])
            T.box(...L2(0, yy, 3.22), 0.6, 1.2, 0.08, DARK, tha + (q * Math.PI) / 2);
          T.box(...L2(0, 10.3, 3.24), 0.8, 0.25, 0.06, LAMP, tha + (q * Math.PI) / 2);
          const bp = L2(-1.9, 13.5, 3.26);
          banner(
            bp[0],
            bp[1],
            bp[2],
            tha + (q * Math.PI) / 2,
            1.1,
            4.5,
            q % 2 ? col('#b5412f') : col('#2f4a6a')
          );
        }
        T.box(kx, -1.8, kz, 7.6, 3.0, 7.6, PLc, tha);
        T.frustum(
          kx + 3.2 * Math.cos(tha + 0.8),
          14,
          kz + 3.2 * Math.sin(tha + 0.8),
          1.3,
          1.3,
          4.2,
          10,
          mul(WLc, 1.05)
        );
        T.frustum(
          kx + 3.2 * Math.cos(tha + 0.8),
          18.2,
          kz + 3.2 * Math.sin(tha + 0.8),
          1.5,
          0.1,
          2.6,
          10,
          RFc
        );
        T.frustum(
          kx + 3.2 * Math.cos(tha + 0.8 + Math.PI),
          14,
          kz + 3.2 * Math.sin(tha + 0.8 + Math.PI),
          1.1,
          1.1,
          3.2,
          10,
          mul(WLc, 1.05)
        );
        T.frustum(
          kx + 3.2 * Math.cos(tha + 0.8 + Math.PI),
          17.2,
          kz + 3.2 * Math.sin(tha + 0.8 + Math.PI),
          1.3,
          0.1,
          2.3,
          10,
          RFc
        );
        limb(T, [kx, 14.5, kz], [kx, 21, kz], 0.08, 0.07, DARK, 4);
        T.quad(
          [kx, 20.9, kz],
          [kx + Math.cos(tha) * 3.2, 20.5, kz + Math.sin(tha) * 3.2],
          [kx + Math.cos(tha) * 3.0, 19.0, kz + Math.sin(tha) * 3.0],
          [kx, 19.4, kz],
          P.accent,
          null
        );
        T.quad(
          [kx, 20.15, kz],
          [kx + Math.cos(tha) * 3.1, 19.75, kz + Math.sin(tha) * 3.1],
          [kx + Math.cos(tha) * 3.05, 19.4, kz + Math.sin(tha) * 3.05],
          [kx, 19.8, kz],
          col('#f4f1ea'),
          null
        );
      }
      };
      if (!NW) old(T);
      smoke.push([-dX * 1.5 + 2, 15, -dZ * 1.5 + 2]);
      for (let k = 0; k < 6; k++) {
        const a = hr() * TAU,
          r = 4 + hr() * 3;
        T.box(Math.cos(a) * r, -0.2, Math.sin(a) * r, 0.9, 0.9, 0.9, mul(P.wood, 0.9), a);
      }
      HG.add(T.mesh());
      people.push(
        [Math.cos(da) * 12.5, Math.sin(da) * 12.5, 0],
        [Math.cos(da) * 12.5 + 1.2, Math.sin(da) * 12.5, 1]
      );
    } else if (heroName === 'Chapel') {
      heroR = 8; // a little stone chapel with a bell tower, a walled garden, beehives
      const ry = Math.atan2(-dX, dZ),
        L = loc(0, 0, 0, ry),
        WL = mix(P.wall, STONE, 0.5),
        RF = P.roof;
      T.box(...L(0, -0.5, -1), 5.4, 1.0, 10.4, STONE, ry);
      T.box(...L(0, 0.5, -1), 5, 4.0, 10, WL, ry);
      const A = L(-3.0, 4.3, 4.2),
        B = L(-3.0, 4.3, -6.2),
        C = L(0, 7.6, -6.2),
        D = L(0, 7.6, 4.2),
        E = L(3.0, 4.3, 4.2),
        F = L(3.0, 4.3, -6.2);
      for (let r = 0; r < 4; r++) {
        slab(
          T,
          lp3(A, D, r / 4),
          lp3(B, C, r / 4),
          lp3(B, C, (r + 1) / 4),
          lp3(A, D, (r + 1) / 4),
          0.22,
          mul(RF, r % 2 ? 0.88 : 1),
          mul(RF, 0.5),
          mul(RF, 0.7)
        );
        slab(
          T,
          lp3(F, C, r / 4),
          lp3(E, D, r / 4),
          lp3(E, D, (r + 1) / 4),
          lp3(F, C, (r + 1) / 4),
          0.22,
          mul(RF, r % 2 ? 0.8 : 0.92),
          mul(RF, 0.5),
          mul(RF, 0.7)
        );
      }
      T.tri(L(-2.5, 4.5, -6.02), L(2.5, 4.5, -6.02), L(0, 7.3, -6.02), WL, L(0, 5, -1));
      limb(T, L(0, 5.6, -6.0), L(0, 5.6, -6.15), 0.7, 0.7, LAMP, 12);
      for (const sx of [-1, 1])
        for (const z of [-4.5, -1.8, 0.9]) {
          T.box(...L(sx * 2.52, 1.7, z), 0.08, 2.0, 0.8, LAMP, ry);
          limb(T, L(sx * 2.5, 3.7, z), L(sx * 2.58, 3.7, z), 0.4, 0.4, LAMP, 8);
          T.box(...L(sx * 2.6, 1.5, z), 0.1, 0.15, 1.0, STONE, ry);
        }
      // the tower: belfry openings, a bell inside, a tall spire with a weathercock
      T.box(...L(0, 0, 5.4), 3.4, 10, 3.4, mul(WL, 1.03), ry);
      T.box(...L(0, 10, 5.4), 3.7, 0.35, 3.7, STONE, ry);
      for (const [sx, sz] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
      ])
        T.box(...L(sx * 1.72, 7.4, 5.4 + sz * 1.72), sz ? 1.2 : 0.1, 1.9, sx ? 1.2 : 0.1, DARK, ry);
      T.frustum(...L(0, 7.4, 5.4), 0.6, 0.35, 0.9, 10, GOLD);
      T.frustum(...L(0, 10.35, 5.4), 2.6, 0.08, 5.6, 4, RF, { ry, rot: Math.PI / 4 });
      limb(T, L(0, 15.9, 5.4), L(0, 17, 5.4), 0.04, 0.04, DARK, 3);
      T.tri(L(-0.5, 16.6, 5.4), L(0.5, 16.6, 5.4), L(0.5, 17.1, 5.4), GOLD, null);
      blob(T, ...L(0, 16.4, 5.4), 0.15, 0.15, 0.15, GOLD, 1, 0);
      T.box(...L(0, 0, 7.12), 1.4, 2.6, 0.12, P.accent, ry);
      limb(T, L(0, 2.6, 7.06), L(0, 2.6, 7.2), 0.7, 0.7, P.accent, 10);
      T.box(...L(0, -0.1, 7.6), 2.0, 0.3, 0.9, STONE, ry);
      // the garden: a low wall, beehives, flower beds, a bench, a yew
      {
        const gp = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          gp.push(L(-7 + Math.sin(t * Math.PI) * 1.5, 0, -7 + t * 12));
        }
        gp.forEach(p => (p[1] = 0));
        fenceRun(T, gp, P, hr, 2);
        for (let k = 0; k < 3; k++) {
          const h = L(-5, 0, -4.5 + k * 1.8);
          T.box(h[0], 0, h[2], 0.9, 0.9, 0.9, CLOTH, ry);
          T.frustum(h[0], 0.9, h[2], 0.72, 0.1, 0.4, 4, P.wood, { ry, rot: Math.PI / 4 });
          T.box(...L(-4.55, 0.15, -4.5 + k * 1.8), 0.05, 0.1, 0.4, DARK, ry);
        }
        for (let k = 0; k < 12; k++) {
          const p = L(-3.6 + (k % 2) * 0.3, 0.2, -6 + k * 0.9);
          blob(T, ...p, 0.3, 0.22, 0.3, P.leaf[k % 3], k, 0.1);
          blob(
            T,
            p[0],
            0.5,
            p[2],
            0.12,
            0.12,
            0.12,
            [col('#e04a5a'), col('#f2d24a'), col('#b79ae0'), CLOTH][k % 4],
            k,
            0
          );
        }
        T.box(...L(4.5, 0, 2), 0.6, 0.5, 2.2, P.wood, ry);
        pineTree(T, ...L(5, 0, -4), 1.1, P.leaf, BARK, hr, 0);
      }
      for (const [qx, qz] of [
        [-2.5, 4.0],
        [2.5, 4.0],
        [-2.5, -6.0],
        [2.5, -6.0],
        [-1.7, 7.1],
        [1.7, 7.1],
        [-1.7, 3.7],
        [1.7, 3.7]
      ])
        for (let k = 0; k < (Math.abs(qz) > 6.5 || qz === 3.7 ? 12 : 5); k++)
          T.box(
            ...L(qx, 0.5 + k * 0.8, qz),
            k % 2 ? 0.7 : 0.45,
            0.4,
            k % 2 ? 0.45 : 0.7,
            mul(STONE, 1.05),
            ry
          );
      for (const sx of [-1, 1])
        for (const z of [-3.2, -0.4])
          limb(T, L(sx * 3.4, -0.3, z), L(sx * 2.6, 3.4, z), 0.45, 0.25, STONE, 4);
      for (const sx of [-1, 1])
        for (const z of [-4.5, -1.8, 0.9])
          for (let k = 0; k < 3; k++)
            T.box(
              ...L(sx * 2.56, 1.1 + k * 0.6, z),
              0.06,
              0.55,
              0.75,
              [col('#c8403a'), col('#3f6fb0'), col('#e3c25a')][(k + (z > 0 ? 1 : 0)) % 3],
              ry
            );
      limb(T, L(0, 8.4, 7.12), L(0, 8.4, 7.22), 0.75, 0.75, CLOTH, 14);
      limb(T, L(0, 8.4, 7.24), L(0, 8.85, 7.24), 0.04, 0.04, DARK, 3);
      limb(T, L(0, 8.4, 7.24), L(0.3, 8.4, 7.24), 0.04, 0.04, DARK, 3);
      for (let k = 0; k < 10; k++)
        blob(T, ...L(0, 7.75, -6 + k * 1.1), 0.15, 0.22, 0.15, mul(RF, 0.75), k, 0);
      for (let k = 0; k < 10; k++)
        blob(
          T,
          ...L(1.72 * (k % 2 ? 1 : -1) * 0 + 1.72, 0.8 + k * 0.7, 5.4 + (hr() - 0.5) * 2.4),
          0.4,
          0.5,
          0.25,
          P.leaf[k % 3],
          k,
          0.2
        );
      {
        const g0 = L(-6.4, 0, 9.2),
          g1 = L(-6.4, 0, 6.2);
        for (const p of [g0, g1]) limb(T, p, [p[0], 2.4, p[2]], 0.12, 0.12, P.wood, 4);
        slab(
          T,
          L(-7.6, 2.3, 9.4),
          L(-7.6, 2.3, 6.0),
          L(-6.4, 3.2, 6.0),
          L(-6.4, 3.2, 9.4),
          0.12,
          RF,
          mul(RF, 0.6),
          mul(RF, 0.8)
        );
        slab(
          T,
          L(-5.2, 2.3, 6.0),
          L(-5.2, 2.3, 9.4),
          L(-6.4, 3.2, 9.4),
          L(-6.4, 3.2, 6.0),
          0.12,
          mul(RF, 0.9),
          mul(RF, 0.6),
          mul(RF, 0.8)
        );
      }
      HG.add(T.mesh());
      {
        const q = L(1.6, 0, 8.4);
        people.push([q[0], q[2], 1]);
      }
    } else {
      heroR = 7;
      const ry = da + Math.PI / 2;
      T.frustum(0, -0.7, 0, 4.8, 4.5, 1.0, 12, STONE);
      T.box(dX * 4.9, -0.6, dZ * 4.9, 2.0, 0.5, 1.2, STONE, ry);
      T.box(dX * 5.6, -0.8, dZ * 5.6, 2.0, 0.4, 1.0, STONE, ry);
      T.frustum(0, 0.3, 0, 3.5, 3.3, 1.4, 12, STONE);
      T.frustum(0, 1.7, 0, 3.3, 2.2, 9.2, 12, P.wall);
      // the stage: a wooden gallery round the tower with a railing
      const gy = 4.4,
        gr_ = 4.3;
      T.frustum(0, gy, 0, gr_, gr_, 0.25, 16, P.wood);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU,
          a2 = ((k + 1) / 16) * TAU;
        limb(
          T,
          [Math.cos(a) * gr_, gy, Math.sin(a) * gr_],
          [Math.cos(a) * gr_, gy + 1.1, Math.sin(a) * gr_],
          0.05,
          0.05,
          P.wood,
          3
        );
        limb(
          T,
          [Math.cos(a) * gr_, gy + 1.1, Math.sin(a) * gr_],
          [Math.cos(a2) * gr_, gy + 1.1, Math.sin(a2) * gr_],
          0.04,
          0.04,
          P.wood,
          3
        );
        limb(
          T,
          [Math.cos(a) * 2.9, gy - 0.1, Math.sin(a) * 2.9],
          [Math.cos(a) * gr_ * 0.95, gy - 1.6, Math.sin(a) * gr_ * 0.95],
          0.06,
          0.06,
          P.wood,
          3
        );
      }
      // a door with a little awning, windows with flower boxes
      T.box(dX * 3.2, 0.7, dZ * 3.2, 1.2, 2.4, 0.3, P.wood, ry);
      const aw = [dX * 3.6, 3.3, dZ * 3.6],
        c = Math.cos(ry),
        s2 = Math.sin(ry);
      T.quad(
        [aw[0] - c * 0.9, aw[1], aw[2] - s2 * 0.9],
        [aw[0] + c * 0.9, aw[1], aw[2] + s2 * 0.9],
        [aw[0] + c * 0.9 + dX * 0.9, aw[1] - 0.5, aw[2] + s2 * 0.9 + dZ * 0.9],
        [aw[0] - c * 0.9 + dX * 0.9, aw[1] - 0.5, aw[2] - s2 * 0.9 + dZ * 0.9],
        P.accent,
        [0, 0, 0]
      );
      for (const [a, h] of [
        [da + 0.9, 6.2],
        [da - 0.9, 6.2],
        [da + 0.2, 8.6]
      ]) {
        const r = 3.3 - ((h - 1.7) / 9.2) * 1.1;
        T.box(Math.cos(a) * r, h, Math.sin(a) * r, 0.75, 0.95, 0.25, col('#2f3b46'), a + Math.PI / 2);
        T.box(
          Math.cos(a) * (r + 0.2),
          h - 0.25,
          Math.sin(a) * (r + 0.2),
          0.9,
          0.25,
          0.3,
          P.accent,
          a + Math.PI / 2
        );
        for (let k = 0; k < 3; k++)
          blob(
            T,
            Math.cos(a) * (r + 0.25) + Math.cos(a + Math.PI / 2) * (k - 1) * 0.28,
            h + 0.05,
            Math.sin(a) * (r + 0.25) + Math.sin(a + Math.PI / 2) * (k - 1) * 0.28,
            0.14,
            0.14,
            0.14,
            k % 2 ? col('#f2d24a') : col('#e04a5a'),
            k,
            0
          );
      }
      // the cap with its finial and weathervane, the tail pole down to its wheel
      T.frustum(0, 10.8, 0, 2.6, 0.4, 3.0, 12, P.roof);
      blob(T, 0, 13.9, 0, 0.3, 0.3, 0.3, GOLD, 2, 0);
      limb(T, [0, 13.9, 0], [0, 15.2, 0], 0.04, 0.04, DARK, 3);
      T.tri([0, 15.1, 0], [1.3, 15.1, 0], [1.3, 14.8, 0], DARK, null);
      T.tri([1.3, 15.25, 0], [1.3, 14.65, 0], [1.75, 14.95, 0], DARK, null);
      const tb = [-oX * 2.2, 11.0, -oZ * 2.2],
        tg = [-oX * 7.2, 0.9, -oZ * 7.2];
      limb(T, tb, tg, 0.16, 0.12, P.wood, 5);
      ring(T, tg[0], 0.9, tg[2], 0.85, [-oZ, oX], P.wood, 10);
      // sacks of flour by the door, a cart
      for (let k = 0; k < 4; k++)
        blob(
          T,
          dX * 4.3 + Math.cos(ry) * (1.2 + k * 0.55),
          0.35 + (k === 3 ? 0.6 : 0),
          dZ * 4.3 + Math.sin(ry) * (1.2 + k * 0.55),
          0.38,
          0.42,
          0.32,
          col('#e9e0cc'),
          k + 7,
          0.1
        );
      const kx = dX * 5.8 - Math.cos(ry) * 2.8,
        kz = dZ * 5.8 - Math.sin(ry) * 2.8;
      T.box(kx, 0.6, kz, 2.4, 0.5, 1.3, P.wood, ry);
      ring(
        T,
        kx + Math.cos(ry) * 0.4 + dX * 0.7,
        0.55,
        kz + Math.sin(ry) * 0.4 + dZ * 0.7,
        0.55,
        [Math.cos(ry), Math.sin(ry)],
        DARK,
        8
      );
      ring(
        T,
        kx + Math.cos(ry) * 0.4 - dX * 0.7,
        0.55,
        kz + Math.sin(ry) * 0.4 - dZ * 0.7,
        0.55,
        [Math.cos(ry), Math.sin(ry)],
        DARK,
        8
      );
      limb(
        T,
        [kx - Math.cos(ry) * 1.2 + dX * 0.4, 0.9, kz - Math.sin(ry) * 1.2 + dZ * 0.4],
        [kx - Math.cos(ry) * 2.6 + dX * 0.4, 0.4, kz - Math.sin(ry) * 2.6 + dZ * 0.4],
        0.05,
        0.05,
        P.wood,
        3
      );
      limb(
        T,
        [kx - Math.cos(ry) * 1.2 - dX * 0.4, 0.9, kz - Math.sin(ry) * 1.2 - dZ * 0.4],
        [kx - Math.cos(ry) * 2.6 - dX * 0.4, 0.4, kz - Math.sin(ry) * 2.6 - dZ * 0.4],
        0.05,
        0.05,
        P.wood,
        3
      );
      HG.add(T.mesh());
      // the sails: three clothed, one left bare
      const sg = NW ? T : new Geo(),
        WD = P.wood,
        CL = mix(P.wall, col('#ffffff'), 0.3);
      limb(sg, [0, 0, -3.2], [0, 0, 0.9], 0.35, 0.3, DARK, 8);
      sg.frustum(0, 0, 0.5, 0.6, 0.6, 0.01, 8, DARK);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU,
          ca = Math.cos(a),
          sa = Math.sin(a);
        limb(sg, [0, 0, 0], [ca * 6.6, sa * 6.6, 0], 0.13, 0.08, WD, 4);
        const q = (t, w) => [ca * t - sa * w, sa * t + ca * w, 0.08];
        if (k !== 2) sg.quad(q(1.3, 0.2), q(6.4, 0.2), q(6.4, 1.6), q(1.3, 1.45), CL, null);
        limb(sg, q(1.3, 1.45), q(6.4, 1.6), 0.04, 0.04, WD, 3);
        for (let t = 1.7; t < 6.6; t += 1.15) limb(sg, q(t, 0.1), q(t, 1.55), 0.04, 0.04, WD, 3);
      }
      const sm = NW ? NW.sails : sg.mesh(),
        sh = new THREE.Group();
      sh.add(sm);
      sh.position.set((NW ? dX : oX) * 4.7, 12.2, (NW ? dZ : oZ) * 4.7);
      sh.rotation.y = -(NW ? da : tha) + Math.PI / 2;
      HG.add(sh);
      anim.sails = sm;
      people.push([dX * 5.2 + Math.cos(ry) * 0.8, dZ * 5.2 + Math.sin(ry) * 0.8, 1]);
    }
    if (NW) {
      if (NW.smoke) smoke.splice(0, smoke.length, ...NW.smoke);
      if (NW.lamp) HG.add(NW.lamp);
      if (NW.mid) HG.add(NW.mid);
      HG.userData.mid = NW.mid && [NW.mid, NW.lamp];
      HG.userData.glow = NW.glow;
    }
    return { HG, heroR, smoke, people };
  }

  let island = null;
  const anim = {
    critters: [],
    lava: [],
    smoke: [],
    birds: [],
    sails: null,
    falls: [],
    foam: [],
    tree: null,
    beam: null
  };
  const MAINS = {
    Zoutmond: {
      seed: 7351,
      size: 95,
      height: 30,
      cove: 0.3,
      green: 0.55,
      stacks: 1,
      falls: 'Off',
      hero: 'Auto',
      palette: 'Meadow',
      cliff: 'Cut stone',
      market: 'On',
      arch: 'Hook harbour',
      outline: 'Bay',
      life: 'Inhabited',
      settle: 'Fishing',
      character: 'Green',
      feature: 'None'
    }
  };
  // (small things that are set down in the middle of the land's own code)
  const HP = { col, mul, mix };
  // the new models (isle-parts.js) take the place of the old ones: the old one is run without drawing, for its dice and its people, and says where the smoke goes
  {
    const H = { col, mul, mix, loc, lerp, good: g => col((GOODS[g] || { c: '#999' }).c), now: () => ({ main: S.main, DECAY, WILD, LAMPC, WG, DG: DGEO }) },
      neu = (k, f) =>
        function (G) {
          if (G === NUL || typeof ISLE === 'undefined' || !ISLE[k] || BAKE.off) return f.apply(this, arguments);
          const w = WG,
            d = DGEO;
          if (w) WG = NUL;
          if (d) DGEO = NUL;
          let r;
          try {
            r = f.apply(this, [NUL, ...[].slice.call(arguments, 1)]);
          } finally {
            WG = w;
            DGEO = d;
          }
          H.r = r;
          const q = ISLE[k](H, ...arguments);
          return q === undefined ? r : q;
        };
    roundTree = neu('roundTree', roundTree);
    palmTree = neu('palmTree', palmTree);
    pineTree = neu('pineTree', pineTree);
    bush = neu('bush', bush);
    tallGrass = neu('tallGrass', tallGrass);
    boulder = neu('boulder', boulder);
    outcrop = neu('outcrop', outcrop);
    seaStack = neu('seaStack', seaStack);
    house = neu('house', house);
    zHouse = neu('zHouse', zHouse);
    barrel = neu('barrel', barrel);
    crateStack = neu('crateStack', crateStack);
    bench = neu('bench', bench);
    lanternPost = neu('lanternPost', lanternPost);
    signpost = neu('signpost', signpost);
    netRack = neu('netRack', netRack);
    cart = neu('cart', cart);
    woodpile = neu('woodpile', woodpile);
    potPlants = neu('potPlants', potPlants);
    washLine = neu('washLine', washLine);
    haystack = neu('haystack', haystack);
    well = neu('well', well);
    rowBoat = neu('rowBoat', rowBoat);
    goodsVis = neu('goodsVis', goodsVis);
    marketStall = neu('marketStall', marketStall);
    fenceRun = neu('fenceRun', fenceRun);
    stairs = neu('stairs', stairs);
    guildHall = neu('guildHall', guildHall);
    saltMoonFountain = neu('saltMoonFountain', saltMoonFountain);
    grandStair = neu('grandStair', grandStair);
  }
  // the triangle count test (tests): which helper made how many triangles
  {
    const tg = (k, f) =>
      function () {
        if (!window.LAB_TRIS) return f.apply(this, arguments);
        const p = LAB_TRIS._k,
          g = LAB_TRIS.G,
          n0 = g ? g.p.length : 0;
        LAB_TRIS._k = k;
        try {
          return f.apply(this, arguments);
        } finally {
          LAB_TRIS._k = p;
          if (g) LAB_TRIS['+' + k] = (LAB_TRIS['+' + k] || 0) + (g.p.length - n0) / 9;
        }
      };
    person = tg('person', person);
    deer = tg('deer', deer);
    rabbit = tg('rabbit', rabbit);
    fox = tg('fox', fox);
    seal = tg('seal', seal);
    puffin = tg('puffin', puffin);
    crow = tg('crow', crow);
    house = tg('house', house);
    roundTree = tg('roundTree', roundTree);
    palmTree = tg('palmTree', palmTree);
    starCone = tg('starCone', starCone);
    pineTree = tg('pineTree', pineTree);
    bush = tg('bush', bush);
    boulder = tg('boulder', boulder);
    barn = tg('barn', barn);
    sheep = tg('sheep', sheep);
    well = tg('well', well);
    haystack = tg('haystack', haystack);
    washLine = tg('washLine', washLine);
    outcrop = tg('outcrop', outcrop);
    tallGrass = tg('tallGrass', tallGrass);
    rowBoat = tg('rowBoat', rowBoat);
    stairs = tg('stairs', stairs);
    seaStack = tg('seaStack', seaStack);
    fenceRun = tg('fenceRun', fenceRun);
    goodsVis = tg('goodsVis', goodsVis);
    crateStack = tg('crateStack', crateStack);
    barrel = tg('barrel', barrel);
    bench = tg('bench', bench);
    lanternPost = tg('lanternPost', lanternPost);
    signpost = tg('signpost', signpost);
    netRack = tg('netRack', netRack);
    cart = tg('cart', cart);
    chicken = tg('chicken', chicken);
    woodpile = tg('woodpile', woodpile);
    potPlants = tg('potPlants', potPlants);
    marketStall = tg('marketStall', marketStall);
    market = tg('market', market);
    floatingMarket = tg('floatingMarket', floatingMarket);
    zHouse = tg('zHouse', zHouse);
    blob = tg('blob', blob);
    limb = tg('limb', limb);
    rock = tg('rock', rock);
    slab = tg('slab', slab);
    cobbles = tg('cobbles', cobbles);
    pavedDisc = tg('pavedDisc', pavedDisc);
    grandStair = tg('grandStair', grandStair);
    saltMoonFountain = tg('saltMoonFountain', saltMoonFountain);
    saltPans = tg('saltPans', saltPans);
    guildHall = tg('guildHall', guildHall);
  }
  // small things go into the up-close detail (DGEO) when they are drawn into the island's main geometry
  {
    const near = f =>
      function (G) {
        if (DGEO && G === MAING) arguments[0] = DGEO;
        return f.apply(this, arguments);
      };
    fenceRun = near(fenceRun);
    rowBoat = near(rowBoat);
    goodsVis = near(goodsVis);
    crateStack = near(crateStack);
    barrel = near(barrel);
    bench = near(bench);
    lanternPost = near(lanternPost);
    signpost = near(signpost);
    netRack = near(netRack);
    cart = near(cart);
    chicken = near(chicken);
    woodpile = near(woodpile);
    potPlants = near(potPlants);
    marketStall = near(marketStall);
    washLine = near(washLine);
    haystack = near(haystack);
  }
  function* buildGen() {
    if (MAINS[S.main]) Object.assign(S, MAINS[S.main]);

    WG = new Geo();
    PGEO = new Geo();
    FOLKG = { p: [], c: [], l: [] };
    DGEO = new Geo(); // small things only drawn up close, on every island
    anim.win = null;
    anim.critters = [];
    LORE = '';
    const LMSL = [],
      STK = [],
      PEOPLE = [];
    let QUAYR = null;
    PPL = PEOPLE;
    let JET = null;
    anim.great = null;
    anim.wheels = anim.eye = anim.fire = anim.hammer = anim.fount = anim.clock = anim.float = anim.answer = null;
    anim.gate = null;
    anim.lava = [];
    anim.smoke = [];
    anim.birds = [];
    anim.sails = null;
    anim.falls = [];
    anim.foam = [];
    anim.tree = null;
    anim.beam = null;
    // the shape of this island (island-shape.js), or null: then a bearing and a distance are just that
    const SH = (SHG = S.form ? yield* islandShape(S.form, S.seed | 0) : null),
      PX = (a, r, k) => (SH ? SH.x(a, k === undefined ? r : r * k) : k === undefined ? Math.cos(a) * r : Math.cos(a) * r * k),
      PZ = (a, r, k) => (SH ? SH.z(a, k === undefined ? r : r * k) : k === undefined ? Math.sin(a) * r : Math.sin(a) * r * k),
      AN = (x, z) => (SH ? SH.a(x, z) : Math.atan2(z, x)),
      RD = (x, z) => (SH ? SH.r(x, z) : Math.hypot(x, z)),
      BE = a => (SH ? SH.b(a) : a), // (which way the sea is from there)
      SP = SH && SH.part, // (a part of a large island: island-parts.js)
      CUT = a => !!SP && SP.cut(a),
      SOFTA = a => (SP && !SP.cut(a) ? SP.soft(a) : 0), // (how much of a beach the shore is there)
      
      seed = S.seed | 0,
      R = SH ? SH.R : S.size,
      RS = SH ? SH.RS : R, // (what hills and terraces are measured by)
      Hh = S.height,
      root = new THREE.Group();
    island = root;
    const pr = rng(seed * 7 + 1),
      palName =
        S.palette === 'Auto'
          ? weighted(
              Object.keys(PALETTES).filter(k => k !== 'Frost'),
              palWeight,
              pr()
            )
          : S.palette,
      PP = PALETTES[palName];
    const P = {
      grass: PP.grass.map(col),
      leaf: PP.leaf.map(col),
      rock: PP.rock.map(col),
      sand: col(PP.sand),
      path: col(PP.path),
      wall: col(PP.wall),
      roof: col(PP.roof),
      accent: col(PP.accent),
      wood: col(PP.wood)
    };
    if (S.tint) for (const k in S.tint) P[k] = Array.isArray(S.tint[k]) ? S.tint[k].map(col) : col(S.tint[k]);
    const PALS_ = [],
      paletteOf = d => {
        const q = PALETTES[d.palette || 'Meadow'], t = d.tint || {}, r = {};
        for (const k in q) r[k] = t[k] ? (Array.isArray(t[k]) ? t[k].map(col) : col(t[k])) : Array.isArray(q[k]) ? q[k].map(col) : col(q[k]);
        return r;
      };
    const grassOf = d => ((d.tint && d.tint.grass) || PALETTES[d.palette || 'Meadow'].grass).map(col),
      GRS = SP ? SP.big.S.parts.map(p => grassOf(p.dials)) : null; // (the grass of the neighbours: colours run into each other)
    {
      const vr = rng(seed * 233 + 64);
      SETTLE = S.settle === 'Auto' ? SETTLES[Math.floor(vr() * SETTLES.length)] : S.settle;
      CHARACTER =
        S.character === 'Auto' ? (vr() < 0.45 ? 'Green' : CHARS[1 + Math.floor(vr() * 4)]) : S.character;
      FEATURE = S.feature === 'Auto' ? (vr() < 0.3 ? 'None' : FEATS[1 + Math.floor(vr() * 3)]) : S.feature;
      CUR.character = CHARACTER;
      if (CHARACTER === 'Autumn') {
        P.leaf = [col('#d9822b'), col('#b84a26'), col('#e6b33a')];
        P.grass = P.grass.map((c, i) => mix(c, col(['#a8a04a', '#8a8a3a', '#c9b45a'][i % 3]), 0.35));
      } else if (CHARACTER === 'Blossom') {
        P.leaf = [col('#f2b8c8'), P.leaf[0], col('#f7d8e0')];
      } else if (CHARACTER === 'Heath') {
        P.grass = P.grass.map((c, i) => mix(c, col(['#8a7a5a', '#7a6a4a', '#9a7a8a'][i % 3]), 0.3));
      } else if (CHARACTER === 'Lush') {
        P.grass = P.grass.map(c => mul(mix(c, col('#4a8a3a'), 0.2), 1.02));
        P.leaf = P.leaf.map(c => mix(c, col('#3e7a34'), 0.2));
      }
    }
    const GRN = clamp(S.green * (CHARACTER === 'Lush' ? 1.45 : CHARACTER === 'Heath' ? 0.45 : 1), 0, 1.3);
    const LIFE = S.life === 'Auto' ? weighted(LIFES, lifeWeight, rng(seed * 197 + 42)()) : S.life;
    CUR.life = LIFE;
    DECAY = LIFE === 'Abandoned';
    WILD = LIFE === 'Wild';
    LAMPC = DECAY || WILD ? col('#3a4046') : col('#ffe39a');
    const ARCH = S.arch === 'Auto' ? weighted(ARCHS, archWeight, rng(seed * 149 + 33)()) : S.arch;
    CUR.arch = ARCH;
    const SOFT = ARCH === 'Green dome' || ARCH === 'Sand cay';
    $('arch').textContent = ARCH + ' · ' + palName;
    $('seedv').textContent = 'seed ' + seed;
    SEA.uR.value = R * (ARCH === 'Sand cay' ? 1.05 : ARCH === 'Island cluster' ? 1.25 : 1);

    yield 'the outline: a wobbly ring with ';
    // ---- the outline: a wobbly ring with a cove bitten out of it ----
    const or = rng(seed * 13 + 2),
      HM = [];
    for (let k = 2; k <= 7; k++) HM.push([k, ((or() * 2 - 1) * 0.15) / Math.pow(k, 0.75), or() * TAU]);
    const thc0 = or() * TAU,
      thc = SH && SH.F.land ? SH.of(SH.F.land) : S.aim === undefined ? thc0 : S.aim, // (which way the landing looks)
      wc = (0.26 + or() * 0.12) * (SP ? 95 / R : 1), // (so many radians: on a long outline fewer for the same metres)
      cove = ARCH === 'Hook harbour' ? Math.min(S.cove, 0.3) : S.cove;
    // the outline family: round, long, lobed, angular, with headlands, or bitten by a big bay; tabulated once, read by interpolation
    const OL = S.outline === 'Auto' ? weighted(OUTLINES, outlineWeight, rng(seed * 163 + 36)()) : S.outline,
      ol = rng(seed * 157 + 35),
      ph = ol() * TAU;
    CUR.outline = OL;
    let base = () => 1,
      hk = 1;
    if (OL === 'Long') {
      const ax = 1.4 + ol() * 0.3,
        by = 0.74 - ol() * 0.08,
        bend = (ol() - 0.5) * 0.5;
      base = a => {
        const c = Math.cos(a - ph),
          s = Math.sin(a - ph);
        return (1 / Math.sqrt((c / ax) ** 2 + (s / by) ** 2)) * (1 + bend * c * s);
      };
      hk = 0.6;
    } else if (OL === 'Lobed') {
      const n = ol() < 0.55 ? 2 : 3,
        A0 = 0.26 + ol() * 0.12,
        sk = (ol() - 0.5) * 0.3;
      base = a => 1 + A0 * Math.cos(n * (a - ph)) + sk * Math.cos(a - ph);
      hk = 0.55;
    } else if (OL === 'Angular') {
      const N = 4 + Math.floor(ol() * 3),
        V = [];
      for (let k = 0; k < N; k++) {
        const t = ph + ((k + (ol() - 0.5) * 0.5) * TAU) / N,
          r = 0.88 + ol() * 0.42;
        V.push([Math.cos(t) * r, Math.sin(t) * r, ((t % TAU) + TAU) % TAU]);
      }
      V.sort((p, q) => p[2] - q[2]);
      base = a => {
        a = ((a % TAU) + TAU) % TAU;
        let k = V.length - 1;
        for (let i = 0; i < V.length; i++) if (V[i][2] <= a) k = i;
        const A1 = V[k],
          B1 = V[(k + 1) % V.length],
          ex = B1[0] - A1[0],
          ez = B1[1] - A1[1],
          dx = Math.cos(a),
          dz = Math.sin(a),
          den = dx * ez - dz * ex;
        return Math.abs(den) < 1e-6 ? 1 : (A1[0] * ez - A1[1] * ex) / den;
      };
      hk = 0.4;
    } else if (OL === 'Headlands') {
      const H = [];
      const n = 2 + Math.floor(ol() * 2);
      for (let k = 0; k < n; k++)
        H.push([ph + (k * TAU) / n + (ol() - 0.5) * 0.8, 0.35 + ol() * 0.35, 0.13 + ol() * 0.1]);
      base = a => {
        let v = 0.86;
        for (const h of H) v += h[1] * Math.exp(-Math.pow(wrapA(a - h[0]) / h[2], 2));
        return v;
      };
      hk = 0.7;
    } else if (OL === 'Bay') {
      const bp = ph,
        bw = 0.5 + ol() * 0.3,
        bd = 0.38 + ol() * 0.12;
      base = a => 1.08 - bd * Math.exp(-Math.pow(wrapA(a - bp) / bw, 2)) + 0.08 * Math.cos(2 * (a - bp));
      hk = 0.7;
    }
    if (ARCH === 'Hook harbour') {
      const bw = S.main === 'Zoutmond' ? 1.05 : 0.62 + ol() * 0.15,
        bdp = S.main === 'Zoutmond' ? 0.62 : 0.78;
      base = a => {
        const d = Math.abs(wrapA(a - thc));
        return (
          1.0 - bdp * Math.exp(-Math.pow(d / bw, 4)) + 0.32 * Math.exp(-Math.pow((d - bw * 1.05) / 0.16, 2))
        );
      };
      hk = 0.35;
    }
    if (SH) {
      // (the coast has its shape already: only a little life along it)
      base = () => 1;
      hk = 3.2 / R;
      for (const h of HM) h[0] = Math.max(2, Math.round((h[0] * R) / 26)), h[1] = Math.sign(h[1]) * (0.12 + Math.abs(h[1]));
    }
    const OSC = SH ? 1 : ARCH === 'Sand cay' ? 0.62 : ARCH === 'Island cluster' ? 0.6 : ARCH === 'Fang' ? 0.85 : 1;
    const LN = 1024,
      LUT = new Float32Array(LN + 1),
      LUTS = new Float32Array(LN + 1);
    for (let i = 0; i <= LN; i++) {
      const a = (i / LN) * TAU;
      let v = base(a);
      for (const h of HM) v += hk * h[1] * Math.sin(h[0] * a + h[2]);
      LUT[i] = v;
    }
    if (OL === 'Angular') {
      const tmp = LUT.slice(),
        w = 10;
      for (let i = 0; i <= LN; i++) {
        let t = 0;
        for (let d = -w; d <= w; d++) t += tmp[(((i + d) % LN) + LN) % LN];
        LUT[i] = t / (2 * w + 1);
      }
    }
    {
      const w = 60;
      for (let i = 0; i <= LN; i++) {
        let t = 0;
        for (let d = -w; d <= w; d++) t += LUT[(((i + d) % LN) + LN) % LN];
        LUTS[i] = t / (2 * w + 1);
      }
    } // a smoothed copy: the terraces follow it
    const lut = (T, a) => {
      const u = ((((a / TAU) % 1) + 1) % 1) * LN,
        i = Math.floor(u),
        f = u - i;
      return T[i] * (1 - f) + T[i + 1] * f;
    };
    const r0 = a => (SP ? R + R * (lut(LUT, a) - 1) * SP.k(a) : R * OSC * lut(LUT, a)),
      rShape = a => lut(LUTS, a);
    const notch = a => Math.exp(-Math.pow(wrapA(a - thc) / wc, 2));
    // (a gorge: water you can sail on inside the island. Steep walls, a flat end, at S.gorge.a from the landing)
    const GOR = S.gorge ? { a: thc + S.gorge.a, w: S.gorge.w, d: S.gorge.d, p: S.gorge.p || 4 } : null,
      gorge = a => (GOR ? Math.exp(-Math.pow(Math.abs(wrapA(a - GOR.a)) / GOR.w, GOR.p)) : 0);
    const rA = a => (r0(a) - cove * (SH ? 45 : R) * 0.4 * notch(a)) * (1 - (GOR ? GOR.d * gorge(a) : 0));
    const hr = rng(seed * 31 + 7),
      WILDH = ['Giant tree', 'Whale bones', 'Stone circle'],
      heroName =
        S.main === 'Zoutmond'
          ? 'Castle'
          : S.fix
            ? S.hero
          : WILD
            ? WILDH.includes(S.hero)
              ? S.hero
              : WILDH[Math.floor(hr() * WILDH.length)]
            : S.hero === 'Auto'
              ? weighted(HEROES, heroWeight, hr())
              : S.hero;
    const tha = thc + Math.PI + (hr() - 0.5) * 0.9,
      hR =
        rA(tha) *
        {
          Mesa: 0.48,
          'Terraced hill': 0.2,
          'Green dome': 0.12,
          Fang: 0.45,
          'Hook harbour': 0.5,
          'Island cluster': 0.3,
          'Sand cay': 0.2,
          Volcano: 0.74
        }[ARCH],
      HX = SH && SH.F.hero ? SH.F.hero[0] : PX(tha, hR),
      HZ = SH && SH.F.hero ? SH.F.hero[1] : PZ(tha, hR);
    // the plateau tilts a little, and rises into knolls: one under the hero, one or two elsewhere crowned with rock
    const kr = rng(seed * 53 + 12),
      td = kr() * TAU,
      KN = [
        [
          HX,
          HZ,
          S.sunk ? 0.6 : ARCH === 'Terraced hill' || ARCH === 'Volcano' ? 1.2 : ARCH === 'Sand cay' ? 0.4 : 4.5 + kr() * 3,
          RS * (ARCH === 'Terraced hill' || ARCH === 'Volcano' ? 0.15 : 0.26)
        ]
      ];
    for (
      let k = 0;
      k <
      (S.sunk || ARCH === 'Terraced hill' || ARCH === 'Sand cay' || ARCH === 'Volcano' || ARCH === 'Island cluster'
        ? 0
        : 1 + Math.floor(kr() * 2));
      k++
    ) {
      const a = kr() * TAU,
        d = R * (0.2 + kr() * 0.4),
        x = PX(a, d),
        z = PZ(a, d);
      if (Math.hypot(x - HX, z - HZ) < RS * 0.45) continue;
      KN.push([x, z, 3 + kr() * 4, RS * (0.15 + kr() * 0.1), 1]);
    }
    if (SH && SH.F.hills) for (const q of SH.F.hills) KN.push([q[0], q[1], q[2], q[3]]);
    // an upper terrace: a second, smaller table rising round the hero, with its own little cliff
    // tiers: the mesa's upper terrace, or the stacked terraces of a terraced hill; each a wobbly ring with a little cliff
    const MOUND = S.main === 'Zoutmond' ? [HX, HZ, 8, 19, 33] : null; // Zoutmond's castle stands on its own flat-topped hill
    const tr = rng(seed * 59 + 13),
      TIERS = [],
      E0 = Math.max(4, Hh * 0.3),
      DH = Hh * 0.6;
    const rTi = (T, a) => {
      let v = rShape(a);
      for (const h of T.hm) v += 0.6 * h[1] * Math.sin(h[0] * a + h[2]);
      if (SH) v *= 1 + 0.2 * Math.cos(2 * (a - T.lie)) + 0.09 * Math.sin(3 * a + T.H * 7) + 0.06 * Math.sin(5 * a + T.R0);
      return T.R0 * v;
    };
    const mkTier = (cx, cz, R0, H) => {
      const hm = [];
      for (let k = 2; k <= 4; k++) hm.push([k, ((tr() * 2 - 1) * 0.14) / k, tr() * TAU]);
      const T = { cx, cz, R0, H, hm, lie: SH ? SH.lie(cx, cz) : 0 }; // (lie: the way the land runs there)
      for (let it = 0; it < 30; it++) {
        let ok = true;
        for (let q = 0; q < 48; q++) {
          const a = (q / 48) * TAU,
            r = rTi(T, a),
            x = cx + Math.cos(a) * r,
            z = cz + Math.sin(a) * r;
          if (SH ? SH.d(x, z) < 7.5 : RD(x, z) > rA(AN(x, z)) * 0.9 - 5) {
            ok = false;
            break;
          }
        }
        if (ok) break;
        T.R0 *= 0.95;
      }
      TIERS.push(T);
    };
    if (ARCH === 'Mesa') {
      const TH = Hh >= 16 ? 3.5 + tr() * 3.5 : 0;
      if (TH && !(SH && SH.F.tiers)) mkTier(SH ? HX : HX * 0.78, SH ? HZ : HZ * 0.78, RS * (0.27 + tr() * 0.08), TH);
    } else if (ARCH === 'Fang') {
      const sd = tr() < 0.5 ? 1 : -1,
        sa = tha + sd * (1.3 + tr() * 0.5),
        sr = rA(sa) * 0.4,
        SX = PX(sa, sr),
        SZ = PZ(sa, sr);
      mkTier(SX, SZ, R * 0.22, Hh * 0.75);
      mkTier(SX + Math.cos(sa) * 0.8, SZ + Math.sin(sa) * 0.8, R * 0.16, Hh * 0.6);
      mkTier(SX + Math.cos(sa) * 1.6, SZ + Math.sin(sa) * 1.6, R * 0.105, Hh * 0.5);
      mkTier(SX + Math.cos(sa) * 2.2, SZ + Math.sin(sa) * 2.2, R * 0.06, Hh * 0.3);
    } else if (ARCH === 'Terraced hill') {
      const nT = Hh >= 30 ? 4 : 3;
      for (let i = 1; i <= nT; i++) {
        const f = i / nT;
        mkTier(
          SH ? HX : HX * f * 0.85,
          SH ? HZ : HZ * f * 0.85,
          RS * lerp(0.68, 0.33, (i - 1) / (nT - 1)),
          ((Hh - E0) / nT) * (0.85 + tr() * 0.3)
        );
      }
    }
    if (SH && SH.F.tiers) for (const q of SH.F.tiers) mkTier(q[0], q[1], q[2], q[3]);
    const tK = (T, x, z) => {
      const a = Math.atan2(z - T.cz, x - T.cx),
        r = rTi(T, a);
      return smooth(r + 1.3, r - 1.3, Math.hypot(x - T.cx, z - T.cz));
    };
    const tierSum = (x, z) => {
      let y = 0;
      for (const T of TIERS) y += T.H * tK(T, x, z);
      return y;
    };
    // how close a point is to any tier's cliff (1 on the edge): keeps buildings and fields off the drops
    const tierK = (x, z) => {
      let m = 0;
      for (const T of TIERS) {
        const a = Math.atan2(z - T.cz, x - T.cx),
          d = Math.abs(Math.hypot(x - T.cx, z - T.cz) - rTi(T, a));
        m = Math.max(m, smooth(3.2, 0.5, d));
      }
      return m;
    };
    // the shape of the land on top of its plain form: headlands and dips along the rim, steps up a hill, gullies down a volcano.
    // (everything that stands on the island asks topY where the ground is, so it all moves along)
    const RLF = S.main === 'Zoutmond' ? 0 : 1,
      rs1 = (seed % 89) * 0.37,
      rimN = a => {
        if (SH) a *= Math.max(1, Math.round(R / 52)); // (a long coast has more of them, not longer ones)
const v = 0.62 * Math.sin(a * 2 + rs1) + 0.5 * Math.sin(a * 5 + rs1 * 2.3) + 0.3 * Math.sin(a * 9 - rs1 * 1.7);
        return clamp(v * 1.5, -1, 1); // (flat stretches with a step between them)
      },
      gulA = (a, u) => {
        const n = 11 + (seed % 4);
        return Math.pow(Math.abs(Math.sin((a * n) / 2 + rs1 + 0.5 * Math.sin(u * 7 + a * 3))), 0.7);
      };
    // where the cottage and the path will be, settled before the land gets its shape: the ground is laid level for them, not they on the bumps
    const sr2 = rng(seed * 37 + 8);
    let cA = tha,
      cR = 0,
      cx = 0,
      cz = 0;
    for (let t = 0; t < 30; t++) {
      cA = tha + (sr2() < 0.5 ? 1 : -1) * (0.45 + sr2() * 0.5);
      cR = rA(cA) * (ARCH === 'Volcano' ? 0.77 + sr2() * 0.07 : 0.5 + sr2() * 0.2); // (down in the meadow, not on the cone)
      cx = PX(cA, cR);
      cz = PZ(cA, cR);
      if (tierK(cx, cz) < 0.02 && tierK(cx * 1.15, cz * 1.15) < 0.02 && tierK(cx * 0.85, cz * 0.85) < 0.02)
        break;
    }
    // the path: from the top of the stair to the hero's door, curving a little; up a hill it winds, so it need not be so steep
    const planPath = [];
    {
      const a = thc - 0.35 * wc,
        r0p = rA(a) - 3.4,
        pS = [PX(a, r0p), PZ(a, r0p)],
        pE = [HX + Math.cos(tha + Math.PI) * 8.5, HZ + Math.sin(tha + Math.PI) * 8.5];
      let pM = [
        (pS[0] + pE[0]) / 2 + (pE[1] - pS[1]) * 0.22 * (sr2() < 0.5 ? 1 : -1),
        (pS[1] + pE[1]) / 2 - (pE[0] - pS[0]) * 0.22 * (sr2() < 0.5 ? 1 : -1)
      ];
      if (ARCH === 'Volcano') {
        const a1 = Math.atan2(pS[1], pS[0]),
          a2 = Math.atan2(pE[1], pE[0]),
          am = a1 + wrapA(a2 - a1) / 2 + (Math.abs(wrapA(a2 - a1)) > 2.9 ? Math.PI / 2 : 0),
          rm = rA(am) * 1.02;
        pM = [PX(am, rm), PZ(am, rm)];
      }
      const L = Math.hypot(pE[0] - pS[0], pE[1] - pS[1]) || 1,
        wx = -(pE[1] - pS[1]) / L,
        wz = (pE[0] - pS[0]) / L,
        lay = amp => {
          const O = [];
          for (let t = 0; t <= 1.0001; t += 0.015) {
            const w = amp * Math.sin(t * Math.PI * 3) * smooth(0, 0.18, t) * smooth(1, 0.85, t);
            O.push([
              (1 - t) * (1 - t) * pS[0] + 2 * (1 - t) * t * pM[0] + t * t * pE[0] + wx * w,
              (1 - t) * (1 - t) * pS[1] + 2 * (1 - t) * t * pM[1] + t * t * pE[1] + wz * w
            ]);
          }
          return O;
        };
      let best = null;
      for (const k of RLF && ARCH === 'Green dome' ? [0.17, -0.17, 0.12, -0.12, 0] : [0]) {
        best = lay(k * L);
        if (WILD || Math.min(...best.map(p => Math.hypot(p[0] - cx, p[1] - cz))) > 7) break;
      }
      planPath.push(...best);
    }
    // LEVEL: for each square metre near the path or a house plot: how much it is laid level [0..1], and to what height
    const LVN = Math.ceil(SH ? SH.ext + 6 : R * 1.15),
      LVS = 2 * LVN + 1,
      LVW = new Float32Array(LVS * LVS),
      LVH = new Float32Array(LVS * LVS),
      level = (x, z, y) => {
        const fx = clamp(x + LVN, 0, LVS - 1.001),
          fz = clamp(z + LVN, 0, LVS - 1.001),
          i = Math.floor(fx),
          j = Math.floor(fz),
          k = j * LVS + i,
          a = fx - i,
          b = fz - j,
          m = A => (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + LVS] * (1 - a) + A[k + LVS + 1] * a) * b,
          w = m(LVW);
        if (SP && w > 0) {
          const q = smooth(1, 14, SH.d(x, z)); // (not across the seam)
          return y * (1 - w * q) + m(LVH) * q;
        }
        return w <= 0 ? y : y * (1 - w) + m(LVH); // (LVH holds height times weight)
      },
      levelPlan = bare => {
        if (!RLF) return;
        const pts = planPath.map(p => bare(p[0], p[1])),
          put = (x, z, r0, r1, h) => {
            for (let j = Math.max(0, Math.floor(z - r1) + LVN); j <= Math.min(LVS - 1, Math.ceil(z + r1) + LVN); j++)
              for (let i = Math.max(0, Math.floor(x - r1) + LVN); i <= Math.min(LVS - 1, Math.ceil(x + r1) + LVN); i++) {
                const w = smooth(r1, r0, Math.hypot(i - LVN - x, j - LVN - z)),
                  k = j * LVS + i;
                if (w > LVW[k]) {
                  LVW[k] = w;
                  LVH[k] = w * h;
                }
              }
          };
        if (!WILD) planPath.forEach((p, i) => { // (nobody laid a path on a wild island)
          let h = 0,
            n = 0;
          for (let q = -5; q <= 5; q++) if (pts[i + q] !== undefined) (h += pts[i + q]), n++;
          put(p[0], p[1], 1.7, 5.2, h / n);
        });
        if (!WILD) put(cx, cz, 4.6, 9, bare(cx, cz));
        // (the hero's own yard: his outbuildings stand up to a dozen metres off, so a proper terrace, a little below the old top)
        let hh = 0;
        for (let k = 0; k < 8; k++) hh += bare(HX + Math.cos((k / 8) * TAU) * 9, HZ + Math.sin((k / 8) * TAU) * 9) / 8;
        const far = SH ? SH.d(HX, HZ) : rA(tha) - Math.hypot(HX, HZ);
        // (on a volcano a small one: it must not bite into the cone)
        if (ARCH === 'Volcano') put(HX, HZ, 6, 11, bare(HX, HZ));
        else put(HX, HZ, Math.min(15, far * 0.6), Math.min(23, far * 0.95), hh);
      };
    const relief = (x, z, a, u, y) => {
      if (!RLF || SP) return y;
      if (ARCH === 'Volcano') {
        const mid = smooth(0.1, 0.2, u) * smooth(0.7, 0.45, u);
        return y - Hh * 0.17 * mid * (1 - gulA(a, u)) + Hh * 0.07 * smooth(0.22, 0.13, u) * smooth(0.05, 0.12, u) * Math.sin(a * 5 + rs1);
      }
      if (ARCH === 'Sand cay') return y;
      if (ARCH === 'Green dome') {
        // a hill in steps, as sheep and rain make them, with a spine of higher ground
        const e = smooth(1, 0.72, u),
          sp = Hh * 0.13 * e * fbm(x * 0.045 + 5, z * 0.045, seed + 91),
          st = Math.max(2.6, Hh * 0.13),
          v = (y + sp - 1.7) / st + 1.5 * fbm(x * 0.035, z * 0.035, seed + 92) + 0.3 * Math.sin(a * 3 + rs1),
          f = v - Math.floor(v),
          t = (Math.floor(v) + smooth(0.4, 0.95, f)) * st + 1.7 - st * (1.5 * fbm(x * 0.035, z * 0.035, seed + 92) + 0.3 * Math.sin(a * 3 + rs1));
        return lerp(y + sp, t, (0.3 + 0.5 * smooth(-0.15, 0.25, fbm(x * 0.05, z * 0.05, seed + 93))) * e);
      }
      return y + Math.min(4.6, Hh * 0.17) * rimN(a) * (SH ? smooth(19, 4, SH.d(x, z)) : smooth(0.5, 0.86, u)) * (1 - smooth(0.05, 0.4, notch(a)));
    };
    yield 'the plateau: gently domed, softl';
    // ---- the plateau: gently domed, softly rolling ----
    const bareY = (x, z) => {
      const a = AN(x, z),
        u = clamp(RD(x, z) / rA(a), 0, 1);
      let y;
      if (ARCH === 'Green dome')
        y =
          1.7 +
          DH * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * u), 0.9) +
          Hh * 0.05 * fbm(x * 0.03, z * 0.03, seed + 3) * (1.1 - u * u) +
          0.3 * fbm(x * 0.11, z * 0.11, seed + 4);
      else if (ARCH === 'Hook harbour')
        y =
          Math.max(3.5, Hh * 0.22) +
          Hh * 0.38 * Math.pow(1 - u, 1.3) * (0.55 + 0.45 * Math.cos(a - tha)) +
          0.35 * fbm(x * 0.11, z * 0.11, seed + 4) +
          Hh * 0.03 * fbm(x * 0.03, z * 0.03, seed + 3);
      else if (ARCH === 'Island cluster') {
        const Hm = Hh * 0.55;
        y =
          Hm +
          Hm * 0.06 * (1 - u * u) +
          Hm * 0.05 * fbm(x * 0.03, z * 0.03, seed + 3) +
          0.5 * fbm(x * 0.11, z * 0.11, seed + 4);
      } else if (ARCH === 'Sand cay') y = 1.0 + 1.6 * (1 - u * u) + 0.25 * fbm(x * 0.08, z * 0.08, seed + 4);
      else if (ARCH === 'Volcano') {
        const HC = Hh * 1.5,
          cu = clamp((0.66 - u) / 0.66, 0, 1);
        y =
          Math.max(4, Hh * 0.25) +
          HC * Math.pow(cu, 1.15) +
          Hh * 0.02 * fbm(x * 0.03, z * 0.03, seed + 3) +
          0.3 * fbm(x * 0.11, z * 0.11, seed + 4);
        if (u < 0.13) y -= HC * 0.35 * Math.pow(1 - u / 0.13, 2);
      } else if (ARCH === 'Terraced hill' || ARCH === 'Fang')
        y =
          E0 +
          Hh * 0.03 * (1 - u * u) +
          0.35 * fbm(x * 0.11, z * 0.11, seed + 4) +
          Hh * 0.02 * fbm(x * 0.03, z * 0.03, seed + 3);
      else
        y =
          Hh +
          Hh * 0.06 * (1 - u * u) +
          Hh * 0.05 * fbm(x * 0.03, z * 0.03, seed + 3) +
          0.5 * fbm(x * 0.11, z * 0.11, seed + 4) +
          (Hh * 0.11 * (x * Math.cos(td) + z * Math.sin(td))) / R;
      if (SP) {
        const m = smooth(3, 24, SH.d(x, z)), c = smooth(0, 16, SP.dc(x, z));
        y = SP.y(x, z);
        if (m * c > 0) for (const k of KN) y += m * c * k[2] * Math.exp(-((x - k[0]) ** 2 + (z - k[1]) ** 2) / (k[3] * k[3]));
        return y;
      }
      for (const k of KN) y += k[2] * Math.exp(-((x - k[0]) ** 2 + (z - k[1]) ** 2) / (k[3] * k[3]));
      if (MOUND) y += MOUND[2] * smooth(MOUND[4], MOUND[3], Math.hypot(x - MOUND[0], z - MOUND[1]));
      return y;
    };
    levelPlan(bareY);
    const topY = (x, z) => (SH && SH.low ? SH.low(x, z, topY0(x, z)) : topY0(x, z));
    const topY0 = (x, z) => {
      if (!RLF) return bareY(x, z) + tierSum(x, z);
      const a = AN(x, z);
      return level(x, z, relief(x, z, a, clamp(RD(x, z) / rA(a), 0, 1), bareY(x, z))) + tierSum(x, z);
    };
    let Z_TOWN = null;
    const PROM = []; // (the promenade: where people stroll, life/bay-life.js)
    const HULKS = [],
      MOLES = [],
      ZROOF = [];
    const edgeM = new Map(), // (asked for the same bearings over and over by the walls)
      edgeY = a => {
        let v = edgeM.get(a);
        if (v === undefined) {
          const r = rA(a) * 0.985;
          v = topY(PX(a, r), PZ(a, r));
          if (edgeM.size < 60000) edgeM.set(a, v);
        }
        return v;
      };
    const M = Math.round(clamp(R * 1.7, 80, SH ? 260 : 150)), // points round the island's edge (fewer: lighter surfaces, same shape)
      A = i => (i / M) * TAU;
    const G = new Geo(),
      G0 = G;
    MAING = G;
    if (window.LAB_TRIS) LAB_TRIS.G = G; // the triangle count test

    // a part of a large island: a beach wherever its shore is one, narrower and lower where the cliff takes over
    const sbY = (a, t) => lerp(Math.min(edgeY(a) - 0.3, 0.25 + 1.6 * SOFTA(a)), -1.3, Math.pow(t, 0.8)),
      sbN = new Map(),
      // (how broad: bays and points, and small cusps as the waves leave them; the same number on both sides of a seam)
      sbW = a => {
        let v = sbN.get(a);
        if (v === undefined) {
          const x = PX(a, R) + SP.ox, z = PZ(a, R) + SP.oz, s = SP.big.S.seed;
          v = SP.wide(a) * clamp(0.98 + 1.7 * fbm(x * 0.013, z * 0.013 + 6, s + 420) + 0.5 * fbm(x * 0.055 + 2, z * 0.055, s + 421), 0.42, 1.24);
          if (sbN.size < 60000) sbN.set(a, v);
        }
        return v;
      },
      sbR = (a, t) => lerp(rA(a) - (SOFTA(a) > 0.9 ? 2.6 : 0.8), rA(a) + 1 + (SP ? sbW(a) : 0) * SOFTA(a), t);
    // how much of the ground at a spot is sand, blown up behind a beach (a part of a large island): it is painted so there, and no grass grows on it
    const STRAND = (x, z, yy, n2, n3) => SP.big.soft(x + SP.ox, z + SP.oz) * smooth(17, 3, SP.dc(x, z) + 26 * n2 + 9 * n3) * smooth(4.6, 2.6, yy),
      sandy = SP ? (x, z) => { const X = x + SP.ox, Z = z + SP.oz, g = SP.big.S.seed; return STRAND(x, z, topY(x, z), fbm(X * 0.06 + 9, Z * 0.06, g + 12), fbm(X * 0.15, Z * 0.15, g + 13)) > 0.22; } : () => false;
    yield 'the grass top: one smooth surfac';
    // ---- the grass top: one smooth surface, painted in patches of the palette's greens ----
    {
      const bank = [];
      const K = ARCH === 'Sand cay' ? 34 : 50,
        pos = [],
        cols = [],
        idx = [];
      // the ground of a large island, painted: sand blown up into the grass behind a beach, turf that pales on the ridges and deepens in the hollows,
      // bare rock where it is steep, paths, and over all of it the soft light a hill has of itself. The same at every level of detail
      const DUNE = SP && S.part.kind === 'dunes', STRAW = col('#c9b872'), CROPS = ['#d8bc52', '#86ae4e', '#a8b85a', '#b49ac8', '#c9a84c', '#7fa04a', '#cfc468'].map(col), COOL = [0.80, 0.90, 1.10], WARM = [1.06, 1.02, 0.93],
        partGround = (c, x, z, yy, sl, n1, n2, n3) => {
          const X = x + SP.ox, Z = z + SP.oz, dc = SP.dc(x, z), so = SP.big.soft(X, Z), li = SP.big.lie(X, Z);
          const strand = STRAND(x, z, yy, n2, n3);
          if (!DUNE) c = mix(c, mix(P.grass[2], STRAW, 0.5), so * smooth(30, 8, dc + 30 * n1) * 0.55);
          c = mix(c, mul(P.sand, 0.98 + 0.12 * n3), strand * 0.92);
          // (terraces: each has its own crop)
          if (S.part.steps && SP.big.weigh(X, Z, false)[SP.i] > 0.75) { const q = (yy - 1.4) / S.part.steps; if (q > 0.8) c = mix(c, CROPS[(Math.floor(q + 0.2) * 3 + Math.floor(3 + 3 * fbm(X * 0.012, Z * 0.012, SP.big.S.seed + 440))) % CROPS.length], 0.62); }
          // (what lies high and open is drier, what lies low and wet is greener)
          if (!DUNE) c = li > 0 ? mix(c, mix(P.grass[2], STRAW, 0.35), Math.min(0.55, li * 1.5)) : mix(c, mul(P.grass[1], 0.8), Math.min(0.6, -li * 1.6));
          // (dunes with a crest: marram on the backs and the tops, clean pale sand where they fall away to the lee, warm sand in the hollows)
          if (DUNE && S.part.crest) {
            const [u, k] = SP.big.dune(X, Z), up = smooth(3.2, 5, yy) * smooth(12, 22, dc + 14 * n2), gr = smooth(0.26, 0.5, u + 0.5 * n2) * smooth(0.8, 0.7, u + 0.08 * n3) * smooth(-0.16, 0.1, n1 + 0.5 * n3) * up, le = smooth(0.69, 0.75, u) * smooth(0.3, 0.55, k + 0.3);
            c = mix(mul(P.sand, 0.9 + 0.14 * n2), mul(mix(P.grass[1], P.grass[0], 0.3 + n3), 0.94), smooth(0.1, 0.8, gr) * 0.1);
            c = mix(c, [P.sand[0] * 0.9, P.sand[1] * 0.78, P.sand[2] * 0.66], smooth(0.34, 0.1, u) * 0.5 * up);
            c = mix(c, [0.37, 0.4, 0.15], gr * 0.72);
            c = mix(c, [P.sand[0] * 0.66, P.sand[1] * 0.64, P.sand[2] * 0.78], le * smooth(1.02, 0.9, u) * 0.85 * up);
            c = mix(c, mul(P.sand, 1.16), smooth(0.56, 0.66, u) * smooth(0.72, 0.68, u) * (1 - gr) * up * 0.8);
            const h = 0.97 + 0.07 * n3;
            return mul(c, h * (1 + clamp(li * 0.3, -0.14, 0.14)));
          }
          const st = sl + 0.5 * n3;
          c = mix(c, DUNE ? mul(P.sand, 0.95) : mul(mix(P.grass[1], P.grass[2], 0.35), 0.82), smooth(0.6, 1.05, sl) * 0.6);
          c = mix(c, DUNE ? mul(P.sand, 0.92 + 0.1 * n3) : mul(mix(P.rock[1], P.rock[0], 0.45), 1.02 + 0.3 * n3), smooth(1.05, 1.5, st));
          const w = SP.big.way(X, Z);
          if (w < 4) c = mix(c, mul(P.path || P.sand, 0.98 + 0.12 * n3), smooth(2.6, 1.2, w + 1.6 * n3));
          const k = 1 + clamp(li * (DUNE ? 0.34 : 0.62), DUNE ? -0.17 : -0.34, 0.2), t = li < 0 ? Math.min(1, -li * 1.7) : 0, u = li > 0 ? Math.min(1, li * 1.8) : 0, h = 0.96 + 0.08 * n3;
          return [0, 1, 2].map(i => c[i] * k * h * (1 + (COOL[i] - 1) * t) * (1 + (WARM[i] - 1) * u));
        };
      const gcol = (x, z, yy) => {
        const bx = SP ? SP.ox : 0, bz = SP ? SP.oz : 0, gs = SP ? SP.big.S.seed : seed, // (over a seam the same patches run on)
          n1 = fbm((x + bx) * 0.028, (z + bz) * 0.028, gs + 11),
          n2 = fbm((x + bx) * 0.06 + 9, (z + bz) * 0.06, gs + 12),
          n3 = fbm((x + bx) * 0.15, (z + bz) * 0.15, gs + 13),
          patch = g => mix(mix(g[1], g[0], smooth(-0.18, 0.06, n1)), g[2], smooth(0.22, 0.38, n2) * 0.85);
        let c;
        if (SP) {
          const w = SP.big.weigh(x + bx, z + bz, false);
          c = [0, 0, 0];
          {
            // (tufts and tongues of the one land in the other, not a line)
            let t = 0;
            for (let k = 0; k < w.length; k++) t += w[k] = w[k] < 0.004 ? 0 : Math.pow(w[k] * (1 + 0.95 * Math.sin(n2 * 11 + n3 * 9 + k * 2.4)), 1.8);
            for (let k = 0; k < w.length; k++) w[k] /= t || 1;
          }
          for (let k = 0; k < w.length; k++) if (w[k] > 0.004) { const q = patch(GRS[k]); for (let j = 0; j < 3; j++) c[j] += q[j] * w[k]; }
        } else c = patch(P.grass);
        if (ARCH === 'Volcano') {
          const e0 = Math.max(4, Hh * 0.25);
          c = mix(
            c,
            mix(mix(P.rock[2], col('#3a3634'), 0.6), col('#6a625a'), smooth(0.1, 0.4, n3)),
            smooth(e0 + 2, e0 + 7, yy)
          );
          // the ribs between the gullies stand out in rust and pale ash; the gullies hold black sand; the rim is burnt
          const gu = gulA(AN(x, z), RD(x, z) / rA(AN(x, z))),
            up = smooth(e0 + 4, e0 + 9, yy);
          c = mix(c, mul(c, 0.55), up * smooth(0.55, 0.2, gu));
          c = mix(c, mix(P.rock[0], col('#a8523a'), 0.5), up * smooth(0.72, 0.98, gu) * 0.55);
          c = mix(c, col('#7d2f22'), smooth(e0 + Hh * 1.05, e0 + Hh * 1.4, yy) * 0.5);
        }
        if (ARCH === 'Sand cay')
          c = mix(
            mul(P.sand, 1.02),
            c,
            smooth(0.12, 0.32, n2) * 0.85 * smooth(0.1, 0.5, 1 - RD(x, z) / (R * 0.62))
          );
        // where the ground is steep the turf gives way to bare earth and rock
        if (RLF && ARCH !== 'Volcano' && ARCH !== 'Sand cay') {
          const sl = Math.hypot(topY(x + 0.9, z) - topY(x - 0.9, z), topY(x, z + 0.9) - topY(x, z - 0.9)) / 1.8;
          if (SP && yy < 1.5) c = mix(mul(P.sand, 0.8), c, smooth(0.5, 1.5, yy)); // (wet ground, the banks of a creek)
          if (SP) return partGround(c, x, z, yy, sl, n1, n2, n3);
          c = mix(c, S.part && S.part.kind === 'dunes' ? mul(P.sand, 0.95) : mul(P.grass[1], 0.72), smooth(0.42, 0.8, sl) * 0.7);
          c = mix(c, S.part && S.part.kind === 'dunes' ? mul(P.sand, 0.86 + 0.1 * n3) : mul(P.rock[1], 1.0 + 0.2 * n3), smooth(0.85, 1.25, sl + 0.5 * n3));
        }
        return mul(c, 0.96 + 0.08 * n3);
      };
      let tg = performance.now();
      if (SH) {
        // (a long or bent island: rings round a middle would draw its hills out into streaks. A net of equal triangles, its rim pulled onto the coast)
        const h = window.LAB_NET || 1.9, hz = h * 0.866, X = Math.ceil(SH.ext / h) + 2, Zn = Math.ceil(SH.ext / hz) + 2, W2 = 2 * X + 1, at = new Int32Array(W2 * (2 * Zn + 1)).fill(-1), rim = R * 0.015, rimC = new Set();
        for (let j = -Zn; j <= Zn; j++) {
          for (let i = -X; i <= X; i++) {
            let x = (i + (j & 1 ? 0.5 : 0)) * h, z = j * hz;
            const cut = SP && CUT(AN(x, z)), d = SH.d(x, z) - (cut ? -2 : rim); // (a cut: the parts lie two metres over each other)
            if (d < -h * 0.5) continue;
            if (d < h * 0.5) {
              const a = AN(x, z), r = cut ? R + 2 : rA(a) * 0.985;
              x = PX(a, r);
              z = PZ(a, r);
            }
            const yy = topY(x, z);
            at[(j + Zn) * W2 + i + X] = pos.length / 3;
            if (d < h * 0.5 && (cut || (SP && SOFTA(AN(x, z)) > 0.03))) rimC.add(pos.length / 3);
            pos.push(x, yy, z);
            cols.push(...gcol(x, z, yy));
          }
          if (performance.now() - tg > 2) {
            yield 0;
            tg = performance.now();
          }
        }
        for (let j = 0; j < 2 * Zn; j++)
          for (let i = 0; i < W2 - 1; i++) {
            const o = (j - Zn) & 1, a = at[j * W2 + i], b = at[j * W2 + i + 1], c = at[(j + 1) * W2 + i], d = at[(j + 1) * W2 + i + 1];
            for (const [p, q, r] of o ? [[a, c, d], [a, d, b]] : [[a, c, b], [b, c, d]]) if (p >= 0 && q >= 0 && r >= 0) idx.push(p, r, q);
          }
        if (rimC.size) {
          // (a hem along a cut: the neighbour may be standing there in a coarser net, and nobody may look through between the two;
          //  and behind a beach: the turf ends a hand above the sand, and from a boat you looked in under it, at the sea on the other side)
          const E = new Map();
          for (let t = 0; t < idx.length; t += 3)
            for (let j = 0; j < 3; j++) {
              const p = idx[t + j], q = idx[t + ((j + 1) % 3)];
              if (!rimC.has(p) || !rimC.has(q)) continue;
              const k = Math.min(p, q) * 1e6 + Math.max(p, q);
              E.set(k, E.has(k) ? null : [p, q]);
            }
          for (const e of E.values()) {
            if (!e) continue;
            const n = pos.length / 3, dp = 1.2 + h * 0.55;
            const b0 = AN(pos[e[0] * 3], pos[e[0] * 3 + 2]), b1 = AN(pos[e[1] * 3], pos[e[1] * 3 + 2]);
            if (!CUT(b0) && !CUT(b1)) {
              // (behind a beach it runs down as a low bank of sand, onto the beach a few steps further on. Lit as level ground)
              for (const [p, a] of [[e[0], b0], [e[1], b1]]) {
                const q = sbR(a, 0.3);
                pos.push(PX(a, q), Math.min(pos[p * 3 + 1] - 0.2, sbY(a, 0.3) - 0.04), PZ(a, q));
                cols.push(...mul(mix(P.sand, col('#fff6df'), 0.2), 0.97));
              }
              bank.push(e[0], e[1], n, n + 1);
              const v = i => [pos[i * 3], pos[i * 3 + 2]], [A0, B0, C0] = [v(e[0]), v(e[1]), v(n)], up = (B0[1] - A0[1]) * (C0[0] - A0[0]) - (B0[0] - A0[0]) * (C0[1] - A0[1]) > 0;
              if (up) idx.push(e[0], e[1], n, e[1], n + 1, n);
              else idx.push(e[0], n, e[1], e[1], n, n + 1);
              continue;
            }
            for (const p of e) pos.push(pos[p * 3], pos[p * 3 + 1] - dp, pos[p * 3 + 2]), cols.push(cols[p * 3] * 0.8, cols[p * 3 + 1] * 0.8, cols[p * 3 + 2] * 0.8);
            idx.push(e[0], n, e[1], e[1], n, n + 1);
          }
        }
      }
      if (!SH) for (let k = 0; k <= K; k++) {
        for (let i = 0; i < M; i++) {
          const a = A(i),
            r = rA(a) * 0.985 * Math.pow(k / K, 0.85),
            x = PX(a, r),
            z = PZ(a, r);
          const yy = topY(x, z);
          pos.push(x, yy, z);
          cols.push(...gcol(x, z, yy));
        }
        // (a ring at a time, handing the frame back every couple of milliseconds)
        if (performance.now() - tg > 2) {
          yield 0;
          tg = performance.now();
        }
      }
      if (!SH) for (let k = 0; k < K; k++)
        for (let i = 0; i < M; i++) {
          const a = k * M + i,
            b = k * M + ((i + 1) % M),
            c = (k + 1) * M + i,
            d = (k + 1) * M + ((i + 1) % M);
          idx.push(a, c, b, b, c, d);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      for (const i of bank) g.attributes.normal.setXYZ(i, 0, 1, 0);
      const m = new THREE.Mesh(g, MAT);
      m.receiveShadow = true;
      m.castShadow = ARCH !== 'Sand cay';
      if (SH) m.userData.net = true; // (the ground itself: tools/far-bake makes it again in a coarser net)
      root.add(m);
    }

    yield 'the cliff walls: five styles, ch';
    LAB_T0 = performance.now();
    const rock0 = G.p.length;
    // ---- the cliff walls: five styles, chosen by the Cliff dial (or by your ratings on Auto) ----
    const cr0 = rng(seed * 83 + 21),
      cliffName = SOFT ? 'Beach' : S.cliff === 'Auto' ? weighted(CLIFFS, cliffWeight, cr0()) : S.cliff;
    CUR.cliff = root.userData.cliff = cliffName;
    // (the new cliffs, cliff-parts.js: CN. G_: the land itself, also where the old code draws on nothing)
    const SMALL = typeof ISLE !== 'undefined' && !!ISLE.log && !BAKE.off, // (asked for each island: this file is read before sea-parts.js)
      CN = SMALL && !SOFT && !!isleGeo('cliff block1'),
      G_ = G,
      // (Blender's stone is lit warm and has no blue of its own in the shade: the colour has to bring it)
      cool = (c, k) => (S.rime ? [c[0] * k * 0.86, c[1] * k * 0.95, c[2] * k * 1.25] : [c[0] * k, c[1] * k * 1.05, c[2] * k * 1.2]),
      topC = (y, c, k) => mix(cool(c, 1.2), P.grass[k % 3], 0.88 * smooth(1.4, 3, y)),
      darkBack = (o, c) => {
        for (let i = 0; i < M; i++) G_.quad(W(A(i), -6, o), W(A(i + 1), -6, o), W(A(i + 1), edgeY(A(i + 1)) - 1.2, o), W(A(i), edgeY(A(i)) - 1.2, o), c, [0, 0, 0]);
      };
    // the stair zone: the walls flatten there so the stair can climb them, and the turf lip opens at the top
    const stA0 = thc - 0.62 * wc,
      stA1 = thc + 0.24 * wc,
      stTopA = thc - 0.35 * wc,
      stZ = a => {
        const d = Math.max(wrapA(stA0 - a), wrapA(a - stA1), 0);
        return smooth(0.08, 0, d);
      };
    // (a part of a large island has a cliff on some of its outline only: nothing is made for the rest)
    const noWall = (a, b) => SP && !SP.cliff(a) && !SP.cliff(b) && !SP.cliff((a + b) / 2);
    const batter = (a, y) => 1.1 * Math.pow(clamp(1 - y / edgeY(a), 0, 1), 1.6);
    // the great shapes of a cliff: buttresses that reach out at the foot, gullies between them, broad shelves on the way up
    // (none at the stair, in the cove, behind the waterfall)
    const fr0 = rng(seed * 43 + 10),
      aw0 = (() => {
        if (SOFT || !(S.falls === 'On' || (S.falls === 'Auto' && fr0() < 0.6))) return null;
        const w = thc + (fr0() < 0.5 ? 1 : -1) * (Math.PI / 2 + fr0() * 0.4);
        return Math.abs(wrapA(w - tha)) < 0.7 ? thc - (w - thc) : w;
      })(),
      nBut = Math.max(4, Math.round((TAU * R) / 27)),
      butt = a => {
        const v = a * nBut * 0.5 + rs1 + 0.8 * Math.sin(a * 3 + rs1);
        return Math.pow(Math.abs(Math.sin(v)), 1.5) * (0.6 + 0.4 * Math.sin(a * 2 + rs1 * 3));
      },
      bMask = a => (RLF && !S.sunk ? (1 - stZ(a)) * (1 - smooth(0.04, 0.22, notch(a))) * (aw0 === null ? 1 : 1 - Math.exp(-Math.pow((wrapA(a - aw0) * rA(a)) / 7, 2))) : 0),
      macM = new Map(),
      macro = (a, y) => {
        let K = macM.get(a);
        if (!K) {
          K = [bMask(a), butt(a), 0.35 * Math.sin(a * 4 + rs1)];
          if (macM.size < 60000) macM.set(a, K);
        }
        const m = K[0];
        if (m <= 0) return 0;
        const e = edgeY(a),
          w = clamp(1 - y / e, 0, 1),
          b = K[1],
          n = e > 15 ? 3 : 2,
          v = w * n + K[2],
          f = v - Math.floor(v),
          s = clamp((Math.floor(v) + smooth(0.78, 0.98, f)) / n, 0, 1), // (shelves)
          q = 0.35 * w + 0.65 * s * smooth(0, 0.12, w);
        return m * (SP ? SP.k(a) * (1 - SOFTA(a)) : 1) * Math.min(1, e / 11) * (5.0 * b * q - 1.5 * (1 - b) * Math.sin(Math.PI * Math.min(1, w * 1.15)));
      };
    const W = (a, y, o) => {
      const rr = rA(a) + o + batter(a, y) + macro(a, y);
      return [PX(a, rr), y, PZ(a, rr)];
    };
    let caveN = 0,
      archN = 0;
    const mr = rng(seed * 113 + 28),
      wantMarket = !DECAY && !WILD && (S.market === 'On' || (S.market === 'Auto' && mr() < 0.45)),
      marketV = Math.floor(mr() * 3),
      ECON = islandEconomy({ hero: heroName, cliff: cliffName }, rng(seed * 127 + 29));
    let marketPlaced = false;
    let LGo = () => 0;
    const baseOut = a => (cliffName === 'Green ledges' ? LGo(a, 0) : 0);
    // the dome's shore: a beach all the way round, dune grass along its top, rocks at the water
    const shR = (a, t) => lerp(rA(a) * 0.96, rA(a) + 7 + 3 * (0.5 + 0.5 * Math.sin(a * 5 + seed)), t),
      shY = (a, t) => lerp(edgeY(a) - 0.35, -1.3, Math.pow(t, 0.8));
    // turf hanging over an edge, all the way round: put(angle, up, out), ok(i): not here
    // (a part of a large island: where its edge comes down steeply the cliff ends, and there it is broken rock)
    const fall = SP ? i => { const l = (TAU * R) / M; return Math.max(Math.abs(edgeY(A(i + 1)) - edgeY(A(i))), Math.abs(edgeY(A(i + 2)) - edgeY(A(i))) / 2, Math.abs(edgeY(A(i + 1)) - edgeY(A(i - 1))) / 2) / l; } : () => 0,
      nearEnd = i => SP.big.end(PX(A(i), R) + SP.ox, PZ(A(i), R) + SP.oz) > 0.08,
      ROCKT = mul(mix(P.rock[0], P.rock[1], 0.4), 1.15), ROCKU = mul(P.rock[1], 1.02);
    const cliffTurf = (put, ok, k) => {
      const n = Math.max(1, Math.round(5 / ((TAU * R) / M)));
      for (let i = 0, m; i < M; i += m) {
        m = 1;
        if (!ok(i)) continue;
        while (m < n && i + m < M && ok(i + m)) m++;
        const a0 = A(i),
          a1 = A(i + m),
          g = P.grass[0],
          bare = SP && Math.max(fall(i), fall(i + m - 1)) > 0.62 && nearEnd(i);
        if (bare && k === 9 && Math.max(fall(i), fall(i + m - 1)) > 1.3) continue; // (nothing hangs over there: island-parts.js sets the broken stones)
        cliffTile(G_, isleOf('cliff turf', 3, i, k), bare ? [ROCKT, ROCKU] : [mul(g, 1.12), mul(P.grass[1], 1.1)], (a, b, d) => put(lerp(a1, a0, (a + 2.5) / 5), b, d));
      }
    };
    if (SOFT) {
      const NR = 10,
        pos = [],
        cols = [],
        idx = [];
      for (let i = 0; i <= M; i++)
        for (let j = 0; j <= NR; j++) {
          const a = A(i),
            t = j / NR,
            r = j ? shR(a, t) : rA(a) * 0.975,
            y = j ? shY(a, t) : edgeY(a) - 0.03; // (its inner rim goes up under the turf: there was a gap, and the sea shone through it as a blue line)
          pos.push(PX(a, r), y, PZ(a, r));
          cols.push(
            ...(y < 0.05
              ? mix(P.sand, P.rock[2], 0.45)
              : y < 0.4
                ? mul(P.sand, 0.82)
                : mul(P.sand, 0.97 + 0.06 * fbm(r * 0.3, a * 20, seed)))
          );
        }
      for (let i = 0; i < M; i++)
        for (let j = 0; j < NR; j++) {
          const a = i * (NR + 1) + j,
            b = a + 1,
            c = a + NR + 1,
            d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, MAT);
      m.receiveShadow = true;
      root.add(m);
      const sh = rng(seed * 137 + 31);
      for (let i = 0; i < M; i++) {
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const a = A(i);
        for (let q = 0; q < 2; q++)
          if (sh() < 0.6) {
            const t = 0.06 + sh() * 0.14,
              r = shR(a, t);
            tallGrass(G, PX(a, r), shY(a, t), PZ(a, r), mix(P.grass[2], P.sand, 0.35), sh);
          }
        if (sh() < 0.05 && stZ(a) < 0.1) {
          const t = 0.55 + sh() * 0.3,
            r = shR(a, t);
          boulder(
            G,
            PX(a, r),
            shY(a, t) - 0.2,
            PZ(a, r),
            0.6 + sh() * 0.6,
            P,
            sh,
            sh() < 0.7 ? 0 : 1,
            true
          );
        }
      }
      const ba = thc + wc * 0.5,
        bt = 0.42,
        bx = PX(ba, shR(ba, bt)),
        bz = PZ(ba, shR(ba, bt));
      rowBoat(G, bx, shY(ba, bt) - 0.05, bz, BE(ba), P, sh, 0);
      for (let k = 0; k < 2; k++) {
        const a = thc + 0.06 + k * 0.07,
          t = 0.35,
          r = shR(a, t);
        person(G, PX(a, r), shY(a, t), PZ(a, r), k, [P.accent, col('#3f6f8a')][k], sh);
      }
    } else if (cliffName === 'Cut stone') {
      const G = CN ? NUL : G_;
      yield 'chunky faceted rock walls: block';
      // ---- chunky faceted rock walls: blocks and bands, each face bulging like a cut stone, with ledges where bands step in or out ----
      const wr = rng(seed * 17 + 3),
        blocks = [];
      for (let i = 0; i < M;) {
        let n = RLF ? 3 + Math.floor(wr() * 4) : 5 + Math.floor(wr() * 5); // (short enough to follow the rim up and down, and the buttresses in and out)
        while (RLF && n > 1 && (Math.abs(macro(A(i), 2) - macro(A(i + n), 2)) > 1.1 || Math.abs(rA(A(i)) + rA(A(i + n)) - 2 * rA(A(i + n / 2))) > 2.4)) n--;
        blocks.push([i, Math.min(M, i + n)]);
        i += n;
      }
      if (blocks.length > 1 && blocks[blocks.length - 1][1] - blocks[blocks.length - 1][0] < 4) {
        const l = blocks.pop();
        blocks[blocks.length - 1][1] = l[1];
      }
      const nb = 2 + Math.floor(Hh / 18),
        wts = [];
      let tw = 0;
      for (let k = 0; k < nb; k++) {
        const w = 0.6 + wr();
        wts.push(w);
        tw += w;
      }
      const cum = [0];
      for (let k = 0; k < nb; k++) cum.push(cum[k] + wts[k] / tw);
      const cumJ = blocks.map(() =>
        cum.map((v, k) => (k === 0 || k === nb ? v : clamp(v + (wr() - 0.5) * 0.3, 0.08, 0.92)))
      );
      let curJ = 0;
      const bandY = (a, k) =>
          k === 0 ? -6 : k === 1 ? 0.55 : 0.55 + (edgeY(a) - 0.75 - 0.55) * cumJ[curJ][k - 1],
        NB = nb + 1; // band 0: under water, band 1..: up to the lip
      const gully = blocks.map(bl => wr() < 0.1 && (A(bl[1]) - A(bl[0])) * R < 12);
      const off = blocks.map((b, j) => {
        const o = [];
        for (let k = 0; k < NB; k++)
          o.push(
            k === 0
              ? 0.8 + wr() * 0.6
              : gully[j]
                ? -1.6 - wr() * 0.8
                : k === 1
                  ? 0.5 + wr() * 0.9
                  : (wr() - 0.5) * 2.8
          );
        return o;
      });
      const bulge = blocks.map(() => {
        const b = [];
        for (let k = 0; k < NB; k++) b.push([0.6 + wr() * 1.7, 0.25 + wr() * 0.5, 0.25 + wr() * 0.5]);
        return b;
      });
      const rockC = k =>
        k === 0
          ? mul(P.rock[2], 0.5)
          : k === 1
            ? mul(P.rock[2], 0.72)
            : k >= NB - 1
              ? P.rock[0]
              : P.rock[k >= NB - 2 ? 0 : 1];
      const MOSS = mix(P.grass[1], P.rock[1], 0.35);
      // every block is a carved stone: a chamfered face standing proud of a dark backing, so the joints read as deep shadow lines;
      // wide blocks split into two or three stones laid like brickwork; now and then a sea cave under a lintel stone
      const DK = mul(P.rock[2], 0.36),
        CAVE = col('#11161a'),
        cave = blocks.map((bl, j) => {
          const am = A((bl[0] + bl[1]) / 2);
          return !gully[j] && stZ(am) < 0.02 && notch(am) < 0.2 && wr() < 0.2;
        });
      caveN = cave.filter(Boolean).length;
      // (a dark wall behind all of it, so no daylight shows between two stones)
      for (let i = 0; i < M; i++)
        for (let k = 0; k < 4; k++) {
          const p = (b, u) => W(b, lerp(-6, edgeY(b) - 1.2, u), -3);
          G_.quad(p(A(i), k / 4), p(A(i + 1), k / 4), p(A(i + 1), (k + 1) / 4), p(A(i), (k + 1) / 4), DK, [0, 0, 0]);
        }
      for (const [j, bl] of blocks.entries()) {
        curJ = j;
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const aA = A(bl[0]),
          aB = A(bl[1]),
          am = (aA + aB) / 2,
          zm = 1 - 0.85 * stZ(am),
          span = (aB - aA) * rA(am),
          os = off[j].map(v => v * zm),
          ob = Math.min(...os.slice(1)) - 0.9,
          dip = (() => {
            // (a stone's top is straight; where the rim dips between its corners it stays under the turf)
            let d = 0;
            for (let q = 1; q < 6; q++) d = Math.min(d, edgeY(lerp(aA, aB, q / 6)) - lerp(edgeY(aA), edgeY(aB), q / 6));
            return d;
          })();
        for (let k = 0; k < NB; k++) {
          const y0 = t => (k === 0 ? -6 : bandY(lerp(aA, aB, t), k)),
            y1 = t => (k === NB - 1 ? edgeY(lerp(aA, aB, t)) - 0.75 + dip : bandY(lerp(aA, aB, t), k + 1)),
            Q = (t, u, o) => W(lerp(aA, aB, t), lerp(y0(t), y1(t), u), o),
            hgt = Math.max(1, y1(0.5) - y0(0.5)),
            yc = (y0(0.5) + y1(0.5)) / 2,
            REF = [0, yc, 0];
          // (bent along with the shore: a straight one stood in front of its own stones at a corner)
          for (let q = 0; q < 4; q++) G_.quad(Q(q / 4, 0, ob), Q((q + 1) / 4, 0, ob), Q((q + 1) / 4, 1, ob), Q(q / 4, 1, ob), DK, REF);
          // where the stones go in this band: split points shift from band to band, like brickwork
          const cuts = [0];
          const ns = span > 22 ? 3 : span > 11 ? 2 : 1;
          for (let s = 1; s < ns; s++)
            cuts.push(clamp(s / ns + (wr() - 0.5) * 0.25 + (k % 2 ? 0.12 : -0.12), 0.18, 0.82));
          cuts.push(1);
          cuts.sort((a, b) => a - b);
          let pieces = [];
          for (let s = 0; s < cuts.length - 1; s++) pieces.push([cuts[s], cuts[s + 1], 0, 1]);
          const isCave = k === 1 && cave[j] && hgt > 3.5;
          if (isCave) {
            pieces = [
              [0, 0.3, 0, 1],
              [0.7, 1, 0, 1],
              [0.27, 0.73, 0.62, 1]
            ];
          }
          for (const [ta, tb, ua, ub] of pieces) {
            const g = 0.18 / span,
              gu = 0.14 / hgt,
              t0 = ta + g,
              t1 = tb - g,
              u0 = k === 0 && ua === 0 ? 0 : ua + gu,
              u1 = k === NB - 1 && ub === 1 ? 1 : ub - gu,
              pw = (t1 - t0) * span,
              ph = (u1 - u0) * hgt;
            const o = os[k] + (wr() - 0.5) * 0.6,
              d = 0.35 + wr() * 0.45,
              b = Math.min(0.45 + wr() * 0.4, pw * 0.3, ph * 0.3) * 0.42, // (thin, soft edges: docs/DESIGN-STYLE.md, part 2)
              bt = b / span,
              bu = b / hgt;
            const c = mul(
              mix(rockC(k), P.rock[(k + Math.round(ta * 3)) % 2], 0.25 + wr() * 0.2),
              (gully[j] ? 0.8 : 0.86) + wr() * 0.26
            );
            if (CN) {
              const id = isleOf('cliff block', pw > 5.5 ? 4 : 2, aA + ta, k, seed % 97),
                yt = Q((t0 + t1) / 2, u1, o)[1];
              cliffTile(G_, id, [cool(c, 1.22), topC(yt, c, j)], (a, b, d) => Q(lerp(t1, t0, cliffKeep(a + 3, 6, pw, 0.7)), lerp(u0, u1, cliffKeep(b, 4, ph, 0.7)), o + d));
            }
            const O00 = Q(t0, u0, o),
              O10 = Q(t1, u0, o),
              O11 = Q(t1, u1, o),
              O01 = Q(t0, u1, o),
              I00 = Q(t0 + bt, u0 + bu, o + d),
              I10 = Q(t1 - bt, u0 + bu, o + d),
              I11 = Q(t1 - bt, u1 - bu, o + d),
              I01 = Q(t0 + bt, u1 - bu, o + d);
            const Cc = Q(
              (t0 + t1) / 2 + (wr() - 0.5) * 0.25 * (t1 - t0),
              (u0 + u1) / 2 + (wr() - 0.5) * 0.25 * (u1 - u0),
              o + d + 0.15 + wr() * 0.4
            );
            G.tri(I00, I10, Cc, mul(c, 0.97), REF);
            G.tri(I10, I11, Cc, c, REF);
            G.tri(I11, I01, Cc, mul(c, 1.05), REF);
            G.tri(I01, I00, Cc, mul(c, 0.99), REF);
            G.quad(O00, O10, I10, I00, mul(c, 0.7), REF);
            G.quad(O01, O11, I11, I01, mul(c, 1.07), REF);
            G.quad(O00, I00, I01, O01, mul(c, 0.88), REF);
            G.quad(O10, I10, I11, O11, mul(c, 0.94), REF);
            // the stone's own top, bottom and sides back to the backing, so a proud stone is a real block
            const moss = o - ob > 1.3 && k > 0 && wr() < 0.55;
            G.quad(O01, O11, Q(t1, u1, ob), Q(t0, u1, ob), moss ? MOSS : mul(c, 1.1), [0, -999, 0]);
            G.quad(O00, O10, Q(t1, u0, ob), Q(t0, u0, ob), mul(c, 0.6), [0, 999, 0]);
            G.quad(O00, O01, Q(t0, u1, ob), Q(t0, u0, ob), mul(c, 0.8), Q(t1, 0.5, ob));
            G.quad(O10, O11, Q(t1, u1, ob), Q(t1, u0, ob), mul(c, 0.8), Q(t0, 0.5, ob));
            if (moss && wr() < 0.5) {
              const p = Q((t0 + t1) / 2, u1, (o + ob) / 2);
              if (wr() < 0.5)
                blob(G_, p[0], p[1] + 0.15, p[2], 0.9, 0.45, 0.9, P.leaf[1], (wr() * 1e6) | 0, 0.15);
              else
                for (let q = 0; q < 3; q++)
                  tallGrass(G_, p[0] + (wr() - 0.5) * 1.4, p[1], p[2] + (wr() - 0.5) * 1.4, P.grass[1], wr);
            }
          }
          if (isCave) {
            const ca = 0.3,
              cb = 0.7,
              uT = 0.62,
              deep = ob - 4;
            G_.quad(Q(ca, 0, deep), Q(cb, 0, deep), Q(cb, uT, deep), Q(ca, uT, deep), CAVE, REF);
            G_.quad(
              Q(ca, uT, os[1] + 0.3),
              Q(cb, uT, os[1] + 0.3),
              Q(cb, uT, deep),
              Q(ca, uT, deep),
              mul(DK, 0.7),
              [0, 999, 0]
            );
            G_.quad(
              Q(ca, 0, os[1] + 0.3),
              Q(ca, uT, os[1] + 0.3),
              Q(ca, uT, deep),
              Q(ca, 0, deep),
              mul(DK, 0.8),
              Q(cb, 0.3, deep)
            );
            G_.quad(
              Q(cb, 0, os[1] + 0.3),
              Q(cb, uT, os[1] + 0.3),
              Q(cb, uT, deep),
              Q(cb, 0, deep),
              mul(DK, 0.8),
              Q(ca, 0.3, deep)
            );
            if (wr() < 0.6) {
              const p = Q(0.5, uT * 0.8, ob - 1.5);
              G_.box(p[0], p[1] - 0.3, p[2], 0.4, 0.5, 0.4, LAMPC, 0);
              limb(G_, [p[0], p[1] + 0.2, p[2]], [p[0], Q(0.5, uT, ob - 1.5)[1], p[2]], 0.02, 0.02, INK, 3);
            }
          }
        }
      }
      // cut blocks that have fallen and lie half-sunk at the foot of the walls
      for (let i = 0; i < 10; i++) {
        const a = wr() * TAU;
        if (stZ(a) > 0.05 || notch(a) > 0.3) continue;
        const rr = rA(a) + 3 + wr() * 7,
          x = PX(a, rr),
          z = PZ(a, rr),
          w = 1.6 + wr() * 2.4,
          h = 1.4 + wr() * 2.2,
          c = mul(P.rock[wr() < 0.5 ? 1 : 2], 0.8 + wr() * 0.2),
          ry = wr() * TAU;
        if (CN) isleSet(G_, isleOf('cliff fallen', 2, x, z), [cool(c, 1.2), cool(c, 1.35)], x, h * 0.25, z, ry, w / 2.4, h / 2, w / 2.4);
        G.box(x, -1.2, z, w, h, w * (0.7 + wr() * 0.5), c, ry);
        G.box(x, h - 1.21, z, w * 0.82, 0.12, w * 0.6, mul(c, 1.18), ry);
        if (wr() < 0.4) G.box(x, h - 1.1, z, w * 0.5, 0.1, w * 0.4, col('#efece2'), ry + 0.3);
      }
    } else if (cliffName === 'Basalt columns') {
      const G = CN ? NUL : G_;
      const bc = rng(seed * 89 + 22);
      let a = 0,
        k_ = 0;
      // (a dark wall behind the columns, so no daylight shows between them)
      for (let i = 0; i < M; i++) {
        const p = (b, y) => [PX(b, rA(b) - 1.5), y, PZ(b, rA(b) - 1.5)];
        G_.quad(p(A(i), -6), p(A(i + 1), -6), p(A(i + 1), edgeY(A(i + 1)) - 1), p(A(i), edgeY(A(i)) - 1), mul(P.rock[2], 0.5), [0, 0, 0]);
      }
      const post = (x, z, top, r, rot, c, t, far) => {
        const cs = Math.cos(rot),
          sn = Math.sin(rot);
        cliffTile(G_, far ? 'cliff back1' : isleOf('cliff column', 3, x, z), [cool(c, 1.45), c, t], (a, b, d) => [x + (a * cs - d * sn) * r, b > -2 ? top + b : lerp(top - 2, -6, -2 - b), z + (a * sn + d * cs) * r]);
      };
      while (a < TAU - 0.02) {
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const r = rA(a),
          cw = 1.5 + bc() * 0.9,
          da = Math.min(cw / r, TAU - a),
          am = a + da / 2,
          z = stZ(am),
          top = edgeY(am) - 0.75;
        for (const ring of [1, 0]) {
          const rr = rA(am) + (ring ? -1.1 : 0.15 + bc() * 0.6 * (1 - z)),
            x = PX(am, rr),
            zz = PZ(am, rr),
            cut = ring ? bc() * 0.4 : bc() < 0.32 ? (0.25 + bc() * 0.6) * (top - 1.0) * (1 - z) : bc() * 0.9,
            h = top - cut + 6,
            rot = bc() * TAU,
            c = mul(P.rock[bc() < 0.5 ? 1 : 2], 0.82 + bc() * 0.22);
          if (CN) post(x, zz, h - 6, cw * 0.6, rot, c, topC(ring ? h - 6 : 0, mix(c, P.rock[0], 0.5), k_++), ring);
          G.frustum(x, -6, zz, cw * 0.6, cw * 0.57, h, 6, c, { rot });
          G.frustum(x, h - 6, zz, cw * 0.57, cw * 0.5, 0.1, 6, mul(P.rock[0], 1.0 + bc() * 0.1), { rot });
        }
        if (z < 0.3 && bc() < 0.28)
          for (let k = 0; k < 1 + Math.floor(bc() * 3); k++) {
            const rr = rA(am) + cw * (1.1 + k * 0.95),
              b = am + (bc() - 0.5) * da,
              x = PX(b, rr),
              zz = PZ(b, rr),
              h = 0.4 + bc() * 2.2 * (1 - k * 0.3),
              rot = bc() * TAU;
            if (CN) post(x, zz, h, cw * 0.55, rot, mul(P.rock[2], 0.92), cool(mix(P.rock[2], P.rock[0], 0.6), 1.2));
            G.frustum(x, -3, zz, cw * 0.55, cw * 0.52, h + 3, 6, mul(P.rock[2], 0.8 + bc() * 0.2), { rot });
            G.frustum(x, h, zz, cw * 0.52, cw * 0.46, 0.08, 6, P.rock[0], { rot });
          }
        a += da;
      }
    } else if (cliffName === 'Layered strata') {
      const G = CN ? NUL : G_;
      const ls = rng(seed * 97 + 23),
        lay = [{ y: -6, o: 0.9, c: mul(P.rock[2], 0.55), p: 0, q: 0 }],
        SC = [P.rock[0], P.rock[1], mix(P.rock[0], P.sand, 0.45), mix(P.rock[1], P.rock[2], 0.5)];
      let y = 0.5,
        ci = 0;
      while (y < Hh * 1.5) {
        lay.push({
          y,
          o: (ls() - 0.5) * 1.5 + (ls() < 0.2 ? -0.9 : 0),
          c: mul(SC[ci % 4], 0.92 + ls() * 0.14),
          p: ls() * TAU,
          q: ls() * TAU
        });
        ci += 1 + (ls() < 0.3 ? 1 : 0);
        y += 0.9 + ls() * 2.0;
      }
      const oL = (a, k) =>
        k === 0
          ? 0.9
          : (lay[k].o + 0.35 * Math.sin(a * 3 + lay[k].p) + 0.2 * Math.sin(a * 8 + lay[k].q)) *
            (1 - 0.85 * stZ(a));
      if (CN) {
        darkBack(-2.6, mul(P.rock[2], 0.4));
        const seg = (TAU * R) / M;
        for (let k = 0; k < lay.length; k++)
          for (let i = -Math.floor(isleDie(k, seed % 89, 1) * 6), n; i < M; i += n) {
            n = Math.max(2, Math.round((7 + 6 * isleDie(i, k, seed % 97)) / seg));
            const i0 = Math.max(0, i),
              i1 = Math.min(M, i + n),
              y0 = lay[k].y,
              nx = lay[k + 1] ? lay[k + 1].y : 1e9,
              top = a => Math.max(y0, Math.min(nx, edgeY(a) - 0.75));
            if (performance.now() - LAB_T0 > 2) { yield 0; LAB_T0 = performance.now(); }
            if (i1 <= i0 || noWall(A(i0), A(i1)) || Math.max(top(A(i0)), top(A(i1)), top(A((i0 + i1) >> 1))) < y0 + 0.2) continue;
            const am = A((i0 + i1) / 2),
              c = cool(lay[k].c, 1.15 + 0.1 * isleDie(i, k, 5)),
              j = 0.3 * (isleDie(i, k, 6) - 0.5) * (1 - stZ(am));
            cliffTile(G_, isleOf('cliff layer', 3, i, k), [c, topC(top(am), c, i + 99)], (a, b, d) => {
              const g = lerp(A(i1), A(i0), (a + 5) / 10);
              return W(g, lerp(y0, top(g), b / 1.6), oL(g, k) + j + d);
            });
          }
      }
      for (let i = 0; i < M; i++) {
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const a0 = A(i),
          a1 = A(i + 1),
          t0 = edgeY(a0) - 0.75,
          t1 = edgeY(a1) - 0.75;
        for (let k = 0; k < lay.length; k++) {
          const y0 = lay[k].y;
          if (y0 >= Math.max(t0, t1)) break;
          const nx = lay[k + 1] ? lay[k + 1].y : 1e9,
            ya = Math.max(y0, Math.min(nx, t0)),
            yb = Math.max(y0, Math.min(nx, t1)),
            o0 = oL(a0, k),
            o1 = oL(a1, k),
            c = lay[k].c;
          G.quad(W(a0, y0, o0), W(a1, y0, o1), W(a1, yb, o1), W(a0, ya, o0), c, [0, y0, 0]);
          if (nx < t0 && nx < t1) {
            const p0 = oL(a0, k + 1),
              p1 = oL(a1, k + 1),
              up = o0 > p0;
            G.quad(
              W(a0, nx, o0),
              W(a1, nx, o1),
              W(a1, nx, p1),
              W(a0, nx, p0),
              up ? mul(c, 1.14) : mul(c, 0.62),
              up ? [0, -99, 0] : [0, 999, 0]
            );
            if (up && o0 - p0 > 0.8 && ls() < 0.12) {
              const q = W(a0, nx, (o0 + p0) / 2);
              tallGrass(G_, q[0], nx, q[2], P.grass[1], ls);
            }
          }
        }
      }
    } else if (cliffName === 'Fluted') {
      const G = CN ? NUL : G_;
      const NC = M * 3,
        NRb = Math.max(12, Math.round((TAU * R) / 4.6)),
        dep = [];
      for (let k = 0; k < NRb; k++) dep.push(1.6 + hash2(k, 3, seed) * 1.8);
      const rib = a => {
        const u = ((((a / TAU) % 1) + 1) % 1) * NRb,
          k = Math.floor(u),
          f = u - k;
        return Math.pow(1 - Math.abs(2 * f - 1), 0.85) * dep[k % NRb];
      };
      const fy = [0, 0.0, 0.1, 0.3, 0.5, 0.68, 0.85, 1],
        YS = (a, r) => (r === 0 ? -6 : lerp(0.2, edgeY(a) - 0.75, fy[r])),
        OF = (a, r, y) => {
          const z = 1 - 0.85 * stZ(a);
          let o = -0.4 + rib(a) * (0.75 + 0.25 * Math.sin(y * 0.3 + a * 5));
          if (r === 1) o -= 1.1;
          if (r === 2) o -= 0.5;
          return o * z + 0.3;
        };
      if (CN)
        for (let k = 0; k < NRb; k++) {
          if (performance.now() - LAB_T0 > 2) { yield 0; LAB_T0 = performance.now(); }
          if (noWall((k / NRb) * TAU, ((k + 1) / NRb) * TAU)) continue;
          const b0 = P.rock[1],
            c = mul(mix(b0, P.rock[0], 0.35 + 0.4 * isleDie(k, seed % 89, 2)), 1.12 + 0.14 * isleDie(k, seed % 89, 3));
          cliffTile(G_, isleOf('cliff flute', 3, k, seed % 89), [c, c, mul(P.rock[2], 0.8)], (a, b, d) => {
            const g = ((k + 0.5 - a / 4.6) / NRb) * TAU,
              y = b < 1.1 ? lerp(-6, 0.9, b / 1.1) : lerp(0.9, edgeY(g) - 0.7, (b - 1.1) / 10.9);
            return W(g, y, (d * dep[k] * 1.15 - 0.4) * (1 - 0.85 * stZ(g)) + 0.3);
          });
        }
      for (let i = 0; i < NC; i++) {
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const a0 = (i / NC) * TAU,
          a1 = ((i + 1) / NC) * TAU,
          ra = rib(a0),
          rb = rib(a1);
        for (let r = 0; r < fy.length - 1; r++) {
          const ya0 = YS(a0, r),
            ya1 = YS(a0, r + 1),
            yb0 = YS(a1, r),
            yb1 = YS(a1, r + 1),
            sh = 0.5 + 0.6 * clamp((ra + rb) / 5.4, 0, 1),
            base = r < 2 ? mul(P.rock[2], 0.7) : r >= fy.length - 3 ? P.rock[0] : P.rock[1];
          G.quad(
            W(a0, ya0, OF(a0, r, ya0)),
            W(a1, yb0, OF(a1, r, yb0)),
            W(a1, yb1, OF(a1, r + 1, yb1)),
            W(a0, ya1, OF(a0, r + 1, ya1)),
            mul(base, sh),
            [0, (ya0 + ya1) / 2, 0]
          );
        }
      }
    } else {
      // Green ledges: the cliff steps up in terraces, every ledge turfed, with sheep grazing where no one else can reach
      const G = CN ? NUL : G_;
      const gl = rng(seed * 103 + 25),
        nL = 2 + Math.floor(Hh / 9),
        ph = [],
        fr = [0];
      for (let k = 0; k < nL; k++) ph.push([gl() * TAU, gl() * TAU, 0.8 + gl() * 0.8]);
      for (let k = 1; k < nL; k++) fr.push(clamp(k / nL + (gl() - 0.5) * 0.1, 0.08, 0.92));
      fr.push(1);
      LGo = (a, k) => {
        if (k >= nL) return 0;
        const q = (1 - stZ(a)) * (1 - smooth(0.05, 0.45, notch(a))) * (SP ? SP.k(a) * (1 - SOFTA(a)) : 1);
        return (
          q *
            ((nL - 1 - k) * 1.5 * ph[k][2] +
              (k < nL - 1 ? 1 : 0.3) *
                (0.6 * Math.sin(a * 3 + ph[k][0]) + 0.35 * Math.sin(a * 7 + ph[k][1]))) +
          0.2
        );
      };
      const yAt = (a, k) =>
        k === 0 ? -6 : k >= nL ? edgeY(a) - 0.75 : 0.6 + (edgeY(a) - 0.75 - 0.6) * fr[k];
      if (CN) {
        const seg = (TAU * R) / M;
        for (let k = 0; k < nL; k++) {
          for (let i = 0, n; i < M; i += n) {
            if (performance.now() - LAB_T0 > 2) { yield 0; LAB_T0 = performance.now(); }
            n = Math.min(M - i, Math.max(2, Math.round((9 + 5 * isleDie(i, k, seed % 97)) / seg)));
            if (noWall(A(i), A(i + n))) continue;
            const i0 = i,
              a0 = A(i0),
              a1 = A(i0 + n),
              L = (a1 - a0) * rA(a0),
              am = (a0 + a1) / 2,
              h = yAt(am, k + 1) - yAt(am, k),
              c = cool(k === 0 ? mix(P.rock[2], P.rock[1], 0.4) : mix(P.rock[k % 2], P.rock[1], 0.3), 1.25 + 0.14 * isleDie(i, k, 5));
            cliffTile(G_, isleOf('cliff face', 3, i, k), [c, mul(c, 1.1)], (a, b, d) => {
              const g = lerp(a1, a0, cliffKeep(a + 4, 8, L, 0.6));
              return W(g, lerp(yAt(g, k), yAt(g, k + 1), cliffKeep(b, 4, Math.max(1, h), 0.6)), LGo(g, k) - 0.3 + d);
            });
          }
          if (k < nL - 1) cliffTurf((a, y, o) => W(a, yAt(a, k + 1) + 0.1 + y, LGo(a, k) - 0.3 + o), () => true, k);
        }
      }
      for (let i = 0; i < M; i++) {
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const a0 = A(i),
          a1 = A(i + 1);
        for (let k = 0; k < nL; k++) {
          const y0a = yAt(a0, k),
            y0b = yAt(a1, k),
            y1a = yAt(a0, k + 1),
            y1b = yAt(a1, k + 1),
            o0 = LGo(a0, k),
            o1 = LGo(a1, k),
            c = mul(k === 0 ? mul(P.rock[2], 0.7) : P.rock[k % 2], 0.92 + gl() * 0.12);
          if (CN) G_.quad(W(a0, y0a, o0 - 0.9), W(a1, y0b, o1 - 0.9), W(a1, y1b, o1 - 0.9), W(a0, y1a, o0 - 0.9), mul(c, 0.45), [0, y0a, 0]);
          G.quad(W(a0, y0a, o0), W(a1, y0b, o1), W(a1, y1b, o1), W(a0, y1a, o0), c, [0, y0a, 0]);
          if (k < nL - 1) {
            const p0 = LGo(a0, k + 1),
              p1 = LGo(a1, k + 1),
              gc = SP && fall(i) * fr[k + 1] > 0.5 && nearEnd(i) ? mul(ROCKU, 0.92 + gl() * 0.1) : mul(P.grass[(k + (i >> 3)) % 3], 0.92 + gl() * 0.1);
            G_.quad(
              W(a0, y1a + 0.06, o0 + 0.25),
              W(a1, y1b + 0.06, o1 + 0.25),
              W(a1, y1b + 0.06, p1),
              W(a0, y1a + 0.06, p0),
              gc,
              [0, -99, 0]
            );
            G.quad(
              W(a0, y1a + 0.06, o0 + 0.25),
              W(a1, y1b + 0.06, o1 + 0.25),
              W(a1, y1b - 0.5, o1 + 0.12),
              W(a0, y1a - 0.5, o0 + 0.12),
              mul(gc, 0.78),
              [0, y1a, 0]
            );
            if (o0 - p0 > 1.2 && gl() < 0.06) {
              const q = W(a0, y1a, (o0 + p0) / 2);
              if (gl() < 0.5) bush(G_, q[0], y1a, q[2], 0.8, P, gl);
              else
                for (let n = 0; n < 3; n++)
                  tallGrass(G_, q[0] + (gl() - 0.5) * 1.5, y1a, q[2] + (gl() - 0.5) * 1.5, P.grass[1], gl);
            }
          }
        }
      }
      for (let s = 0; s < 3; s++)
        for (let t = 0; t < 40; t++) {
          const a = gl() * TAU,
            k = Math.floor(gl() * (nL - 1));
          if (LGo(a, k) - LGo(a, k + 1) < 1.6) continue;
          const y = yAt(a, k + 1),
            q = W(a, y, (LGo(a, k) + LGo(a, k + 1)) / 2);
          sheep(G_, q[0], y + 0.06, q[2], BE(a) + Math.PI / 2 + (gl() - 0.5), gl);
          break;
        }
    }

    if (SP) {
      const NR = 14, pos = [], cols = [], idx = [], gs = SP.big.S.seed, SANDP = mix(P.sand, col('#fff6df'), 0.5), SANDW = mul(mix(P.sand, P.rock[2], 0.34), 0.86), WRACK = mul(mix(P.sand, col('#5c5a34'), 0.6), 0.9);
      for (let i = 0; i <= M; i++) {
        const a = A(i);
        for (let j = 0; j <= NR; j++) {
          const t = j / NR, r = sbR(a, t), x = PX(a, r), z = PZ(a, r), y = sbY(a, t) + (j === 0 && SOFTA(a) > 0.9 ? 0.18 : 0), n = fbm((x + SP.ox) * 0.09, (z + SP.oz) * 0.09, gs + 15);
          pos.push(x, y, z);
          // dark and wet at the water, a line of weed where the last high water was, and paler the higher it lies
          const nf = fbm((x + SP.ox) * 0.3, (z + SP.oz) * 0.3, gs + 16), yn = y + 0.5 * n + 0.16 * nf, wet = smooth(0.62, 0.18, yn), wrack = smooth(0.17, 0.05, Math.abs(yn - 0.92 - 0.3 * n)) * smooth(-0.1, 0.12, nf + 0.4 * n);
          let c = mul(mix(P.sand, SANDP, smooth(0.9, 1.7, yn) * 0.55), 0.96 + 0.16 * n);
          c = mix(c, SANDW, wet * (y < 0.05 ? 1 : 0.86));
          c = mix(c, WRACK, wrack * 0.62);
          cols.push(...c);
        }
        if (i && SOFTA(a) > 0.03 && SOFTA(A(i - 1)) > 0.03)
          for (let j = 0; j < NR; j++) {
            const p = (i - 1) * (NR + 1) + j, q = p + 1, u = p + NR + 1, v = u + 1;
            idx.push(p, u, q, q, u, v);
          }
      }
      if (idx.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, MAT);
        m.receiveShadow = true;
        root.add(m);
      }
    }
    // the rock goes to a mesh of its own. Its shelves grow turf (or carry snow), its shoulders are pale
    const GR = new Geo();
    const trim = (g, from) => {
      // (what the coast's makers put where there is no such coast: on a cut, on a beach)
      const p = g.p, c = g.c;
      let w = from;
      for (let i = from; i < p.length; i += 9) {
        if (!SP.cliff(AN((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3))) continue;
        if (w !== i) for (let j = 0; j < 9; j++) { p[w + j] = p[i + j]; c[w + j] = c[i + j]; }
        w += 9;
      }
      p.length = c.length = w;
    };
    if (!SOFT) {
      GR.p = G.p.splice(rock0);
      GR.c = G.c.splice(rock0);
      yield 0;
      LAB_T0 = performance.now();
      if (SP) { trim(GR, 0); yield 0; LAB_T0 = performance.now(); }
      const p = GR.p,
        c = GR.c;
      for (let i = 0; i < p.length; i += 9) {
        if ((i / 9) % 512 === 0 && performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2],
          vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2],
          nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx,
          l = Math.hypot(nx, ny, nz),
          y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3;
        if (l < 0.5 || y < 1.4 || c[i] >= GEO_MADE) continue; // (what comes from Blender has its turf already)
        const up = Math.abs(ny) / l, // (every one of these faces shows its outside)
          k = smooth(0.58, 0.74, up) * smooth(1.4, 3, y);
        if (k > 0) {
          const g = P.grass[(i / 9) % 3 | 0];
          for (let j = i; j < i + 9; j += 3) {
            const m = mix([c[j], c[j + 1], c[j + 2]], g, 0.85 * k);
            c[j] = m[0];
            c[j + 1] = m[1];
            c[j + 2] = m[2];
          }
        }
      }
    }
    // a crag: a leaning, broken tooth of rock. Hills and shores have them
    const crag = (g, x, y, z, r, h, rg) => {
      if (typeof ISLE !== 'undefined' && !BAKE.off) {
        ISLE.crag({ col, mul, mix }, g, x, y, z, r, h, P);
        g = NUL;
      }
      const n = 5 + Math.floor(rg() * 3),
        lx = (rg() - 0.5) * r * 0.9,
        lz = (rg() - 0.5) * r * 0.9,
        a0 = rg() * TAU,
        J = [0, 1, 2, 3].map(() => Array.from({ length: n }, () => 0.78 + rg() * 0.42)),
        LV = [[-1.2, 1.12], [h * 0.32, 1.0], [h * 0.72, 0.7], [h, 0.34]],
        P3 = (k, i) => {
          const a = a0 + ((i % n) / n) * TAU,
            q = LV[k][1] * r * J[k][i % n],
            t = Math.max(0, LV[k][0] / h);
          return [x + lx * t + Math.cos(a) * q, y + LV[k][0] + (k === 3 ? (J[3][i % n] - 1) * r * 0.9 : 0), z + lz * t + Math.sin(a) * q];
        };
      for (let i = 0; i < n; i++) {
        const c = mul(P.rock[(i + (r * 10 | 0)) % 3], 0.88 + rg() * 0.22);
        for (let k = 0; k < 3; k++) g.quad(P3(k, i), P3(k, i + 1), P3(k + 1, i + 1), P3(k + 1, i), mul(c, 0.84 + 0.1 * k), [x + lx * 0.4, y + h * 0.4, z + lz * 0.4]);
        g.tri(P3(3, i), P3(3, i + 1), [x + lx, y + h * 1.04, z + lz], mix(P.rock[0], P.grass[0], 0.55), [x + lx, -99, z + lz]);
      }
    };
    yield 'the grass lip: a thick turf edge';
    // ---- the grass lip: a thick turf edge hanging over the top of the walls ----
    if (!SOFT) {
      const lr = rng(seed * 19 + 4),
        lip0 = G.p.length,
        drop = [];
      let cur = 0;
      for (let i = 0; i <= M; i++) {
        if (i % 2 === 0) cur = 0.2 + lr() * 0.9;
        drop.push(cur);
      }
      const GT = P.grass[0],
        GS = mul(P.grass[1], 0.85),
        GU = mul(P.grass[1], 0.55);
      const ovs = [];
      let co = 1;
      for (let i = 0; i <= M; i++) {
        if (i % 3 === 0) co = 0.7 + lr() * 1.3;
        ovs.push(co);
      }
      for (let i = 0; i <= M; i++) drop[i] *= 1.6;
      if (CN)
        cliffTurf(
          (a, y, o) => { const r = o < -1 ? rA(a) * 0.975 : rA(a) + 0.4 + o; return [PX(a, r), edgeY(a) + (o < -1 ? Math.max(y, -0.04) : 0.05 + y), PZ(a, r)]; },
          i => S.bare || Math.abs(wrapA(A(i) + (0.5 / M) * TAU - stTopA)) * rA(stTopA) >= 1.25,
          9
        );
      for (let i = 0; i < M; i++) {
        if (!S.bare && Math.abs(wrapA(A(i) + (0.5 / M) * TAU - stTopA)) * rA(stTopA) < 1.25) continue;
        const a0 = A(i),
          a1 = A(i + 1),
          e0 = edgeY(a0),
          e1 = edgeY(a1),
          r0_ = rA(a0),
          r1_ = rA(a1),
          c0 = Math.cos(BE(a0)),
          s0 = Math.sin(BE(a0)),
          ov = ovs[i],
          ov1 = ovs[i + 1];
        const In0 = [PX(a0, r0_, 0.985), e0, PZ(a0, r0_, 0.985)],
          In1 = [PX(a1, r1_, 0.985), e1, PZ(a1, r1_, 0.985)],
          Out0 = [PX(a0, r0_ + ov), e0 - 0.15, PZ(a0, r0_ + ov)],
          Out1 = [PX(a1, r1_ + ov1), e1 - 0.15, PZ(a1, r1_ + ov1)];
        const Dr0 = [PX(a0, r0_ + ov * 0.8), e0 - 0.75 - drop[i], PZ(a0, r0_ + ov * 0.8)],
          Dr1 = [PX(a1, r1_ + ov1 * 0.8), e1 - 0.75 - drop[i + 1], PZ(a1, r1_ + ov1 * 0.8)],
          Wa0 = [PX(a0, r0_ - 1.2), e0 - 0.85, PZ(a0, r0_ - 1.2)],
          Wa1 = [PX(a1, r1_ - 1.2), e1 - 0.85, PZ(a1, r1_ - 1.2)];
        if (!CN) {
          G.quad(In0, In1, Out1, Out0, GT, [0, -999, 0]);
          G.quad(Out0, Out1, Dr1, Dr0, GS, [0, (e0 + e1) / 2, 0]);
          G.quad(Dr0, Dr1, Wa1, Wa0, GU, [PX(a0, r0_), e0 + 20, PZ(a0, r0_)]);
        }
        if (lr() < 0.07 && notch(a0) < 0.3) {
          const L = 3 + lr() * 6,
            top = [Dr0[0], Dr0[1] + 0.3, Dr0[2]],
            bot = [Dr0[0] + c0 * 0.6, Dr0[1] - L, Dr0[2] + s0 * 0.6];
          limb(G, top, bot, 0.12, 0.05, mul(P.leaf[1], 0.8), 4);
          for (let q = 0; q < 3; q++) {
            const t = 0.2 + q * 0.3;
            blob(
              G,
              lerp(top[0], bot[0], t),
              lerp(top[1], bot[1], t),
              lerp(top[2], bot[2], t),
              0.45,
              0.6,
              0.45,
              P.leaf[q % 3],
              (lr() * 1e6) | 0,
              0.25
            );
          }
        }
      }
      if (SP) trim(G, lip0);
    }

    yield 'the cove: a beach of soft sand w';
    // ---- the cove: a beach of soft sand where the cliff has been bitten away ----
    const beachR = a => rA(a) + (r0(a) - rA(a)) + 9 * Math.sqrt(notch(a));
    const beachY = (a, t) => {
      const n = smooth(0.1, 0.45, notch(a));
      return lerp(-1.2, 1.8 * Math.pow(1 - t, 1.3) - 0.9 * t, n);
    };
    if (cove > 0.08 && !SOFT) {
      const NA = 40,
        NR = 16,
        pos = [],
        cols = [],
        idx = [],
        a0 = thc - 2.1 * wc,
        a1 = thc + 2.1 * wc;
      for (let j = 0; j <= NA; j++)
        for (let i = 0; i <= NR; i++) {
          const a = lerp(a0, a1, j / NA),
            t = i / NR,
            rr = lerp(rA(a) - 0.6, beachR(a), t),
            y = beachY(a, t);
          pos.push(PX(a, rr), y, PZ(a, rr));
          const c =
            y < 0.05
              ? mix(P.sand, P.rock[2], 0.45)
              : y < 0.4
                ? mul(P.sand, 0.82)
                : mul(P.sand, 0.97 + 0.06 * fbm(rr * 0.3, a * 20, seed));
          cols.push(...c);
        }
      for (let j = 0; j < NA; j++)
        for (let i = 0; i < NR; i++) {
          const a = j * (NR + 1) + i,
            b = a + 1,
            c = a + NR + 1,
            d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, MAT);
      m.receiveShadow = true;
      root.add(m);
      // a boat pulled up, nets on poles, and a few people at the water's edge
      const br = rng(seed * 23 + 5),
        bt = 0.38,
        ba = thc + wc * 0.5,
        brr = lerp(rA(ba), beachR(ba), bt),
        bx = PX(ba, brr),
        bz = PZ(ba, brr),
        by = beachY(ba, bt);
      rowBoat(G, bx, by - 0.05, bz, BE(ba), P, br, 0);
      const na = thc - wc * 0.55;
      for (let k = 0; k < 3; k++) {
        const t = 0.25 + k * 0.07,
          a = na + k * 0.04,
          rr = lerp(rA(a), beachR(a), t),
          x = PX(a, rr),
          z = PZ(a, rr),
          y = beachY(a, t);
        limb(G, [x, y - 0.3, z], [x, y + 2.6, z], 0.08, 0.06, P.wood);
      }
      person(
        G,
        ...(() => {
          const a = thc + 0.05,
            t = 0.45,
            rr = lerp(rA(a), beachR(a), t);
          return [PX(a, rr), beachY(a, t), PZ(a, rr)];
        })(),
        0,
        P.accent,
        br
      );
      person(
        G,
        ...(() => {
          const a = thc + 0.12,
            t = 0.42,
            rr = lerp(rA(a), beachR(a), t);
          return [PX(a, rr), beachY(a, t), PZ(a, rr)];
        })(),
        1,
        col('#3f6f8a'),
        br
      );
    }
    const waterR = a => {
      if (SOFT) {
        let lo = 0,
          hi = 1;
        for (let q = 0; q < 12; q++) {
          const t = (lo + hi) / 2;
          if (shY(a, t) > 0.02) lo = t;
          else hi = t;
        }
        return shR(a, lo);
      }
      if (SOFTA(a) > 0.25) {
        let lo = 0,
          hi = 1;
        for (let q = 0; q < 12; q++) {
          const t = (lo + hi) / 2;
          if (sbY(a, t) > 0.02) lo = t;
          else hi = t;
        }
        return sbR(a, lo);
      }
      if (!(cove > 0.08) || notch(a) < 0.12) return rA(a) + 1.4 + batter(a, 0) + 0.5 + baseOut(a) + Math.max(0, macro(a, 0));
      let lo = 0,
        hi = 1;
      for (let q = 0; q < 10; q++) {
        const t = (lo + hi) / 2;
        if (beachY(a, t) > 0.02) lo = t;
        else hi = t;
      }
      return lerp(rA(a) - 0.6, beachR(a), lo);
    };
    yield 'the way up: a jetty to moor at, ';
    // ---- the way up: a jetty to moor at, a stair zig-zagging up the cliff, a gap in the turf at the top onto the path ----
    // (wild islands get the same way up, in rough stone, unlit: an old landing left by whoever was here before. S.bare: nobody ever was)
    if (!S.bare) {
      const top = edgeY(stTopA),
        LOW = SOFT || SOFTA(thc) > 0.5, // (a landing on a beach: no stair, no platform)
        sr = a => rA(a) + 5.8,
        sr2 = a => rA(a) + 2.2,
        y0 = 1.5,
        fa = thc - 0.5 * wc,
        fm2 = thc + 0.15 * wc,
        mid = (top + y0) / 2,
        srg = rng(seed * 107 + 26),
        sv =
          WILD || S.main === 'Zoutmond' || cliffName === 'Layered strata' || cliffName === 'Green ledges'
            ? 1
            : srg() < 0.25
              ? 1
              : 0;
      if (!LOW)
        [
          [fa, fm2, y0, mid, sr],
          [fm2, stTopA, mid, top - 0.1, sr2]
        ].forEach(([a0, a1, ya, yb, sr]) => {
          const n = Math.ceil((yb - ya) / 0.42);
          for (let k = 0; k <= n; k++) {
            const t = k / n,
              a = lerp(a0, a1, t),
              rr = sr(a);
          }
          stairs(
            G,
            n,
            t => {
              const a = lerp(a0, a1, t),
                rr = sr(a);
              return [PX(a, rr), lerp(ya, yb, t), PZ(a, rr), BE(a)];
            },
            P,
            srg,
            sv,
            7
          );
        });
      if (!LOW) {
        const lr = rA(fm2) + 4.0,
          x = PX(fm2, lr),
          z = PZ(fm2, lr),
          tg = BE(fm2) + Math.PI / 2;
        G.box(x, mid - 0.2, z, 2.4, 0.2, 5.9, sv ? mix(P.rock[0], col('#d9d2c4'), 0.4) : P.wood, tg);
        if (!sv)
          for (const k of [-1, 1]) {
            const px = x + Math.cos(BE(fm2)) * 2.7 + Math.cos(tg) * k * 1.1,
              pz = z + Math.sin(BE(fm2)) * 2.7 + Math.sin(tg) * k * 1.1;
            limb(G, [px, mid - 7, pz], [px, mid, pz], 0.1, 0.1, mul(P.wood, 0.8), 4);
          }
      }
      if (!SP || !LOW) {
        const a = stTopA,
          x = PX(a, rA(a) + 0.4),
          z = PZ(a, rA(a) + 0.4);
        G.box(
          x,
          top - 0.22,
          z,
          2.0,
          0.24,
          5.0,
          sv ? mix(P.rock[0], col('#d9d2c4'), 0.4) : P.wood,
          BE(a) + Math.PI / 2
      );
      for (const k of [-1, 1]) {
          const px = PX(a, rA(a) - 1.8) + Math.cos(BE(a) + Math.PI / 2) * k * 1.4,
            pz = PZ(a, rA(a) - 1.8) + Math.sin(BE(a) + Math.PI / 2) * k * 1.4,
            py = topY(px, pz);
          limb(G, [px, py - 0.3, pz], [px, py + 1.9, pz], 0.09, 0.08, mul(P.wood, 0.8), 4);
          G.box(px, py + 1.6, pz, 0.32, 0.42, 0.32, LAMPC, 0);
          G.frustum(px, py + 2.02, pz, 0.28, 0.02, 0.22, 4, INK, { rot: Math.PI / 4 });
        }
      }
      // the jetty: out from the foot of the stair over the water, on piles, a boat moored alongside
      const ja0 = fa - 0.02,
        ja = BE(ja0),
        cj = Math.cos(ja),
        sj = Math.sin(ja),
        tg = ja + Math.PI / 2,
        tx = Math.cos(tg),
        tz = Math.sin(tg),
        r0j = cove > 0.08 || LOW ? Math.max(sr(ja0) - 0.5, waterR(ja0) - 2.5) : sr(ja0) - 0.6,
        jx = SH ? PX(ja0, r0j) - cj * r0j : 0, // (the jetty is a straight line, out from wherever it starts)
        jz = SH ? PZ(ja0, r0j) - sj * r0j : 0,
        jl = 15 + srg() * 6,
        dy = 1.25,
        JW = P.wood,
        DK = mul(P.wood, 0.6),
        at = (d, s) => [jx + cj * (r0j + d) + tx * s, jz + sj * (r0j + d) + tz * s];
      JET = { ja, r0j, jl, dy, jx, jz };
      {
        const [ex, ez] = at(jl - 1.6, 0);
        LMSL.push({ x: ex, z: ez, r: 4, name: 'the end of the jetty', id: 'jetty' });
      }
      // (from Blender: isle-parts.js. The old one is still walked through, for its dice and its people)
      const JN = typeof ISLE !== 'undefined' && !BAKE.off,
        JG = JN ? NUL : G;
      if (JN) ISLE.jetty({ col, mul, mix, now: () => ({ DECAY }) }, G, ...at(0, 0), ja, jl, dy, P);
      for (let d = 0; d < jl; d += 0.46) {
        const [x, z] = at(d, (srg() - 0.5) * 0.05);
        if (srg() < (DECAY ? 0.3 : 0.04)) continue;
        JG.box(x, dy - 0.12, z, 2.6, 0.12, 0.4, mul(JW, 0.82 + srg() * 0.2), tg);
      }
      for (const s of [-1, 1]) {
        const A0 = at(0, s * 1.15),
          A1 = at(jl, s * 1.15);
        limb(JG, [A0[0], dy - 0.22, A0[1]], [A1[0], dy - 0.22, A1[1]], 0.1, 0.1, DK, 4);
      }
      for (let d = 0.4, i = 0; d <= jl + 0.01; d += 2.4, i++)
        for (const s of [-1, 1]) {
          const [x, z] = at(Math.min(d, jl - 0.2), s * 1.25),
            tall = i % 3 === 0;
          limb(JG, [x, -4, z], [x, dy + (tall ? 0.9 : 0.05), z], 0.17, 0.15, DK, 6);
          if (tall) JG.frustum(x, dy + 0.9, z, 0.19, 0.12, 0.12, 6, mul(DK, 0.8));
          if (i > 0) {
            const [px, pz] = at(d - 2.4, s * 1.25);
            limb(JG, [px, dy - 0.3, pz], [x, -1.2, z], 0.06, 0.06, DK, 3);
          }
        }
      // the end: a wider landing with a bollard, a lantern post, a ladder down to the water and a fisher with a rod
      {
        const [ex, ez] = at(jl - 1.6, 0);
        JG.box(ex, dy - 0.13, ez, 5.2, 0.13, 3.2, mul(JW, 0.92), tg);
        const [bx, bz] = at(jl - 0.6, -2.1);
        JG.frustum(bx, dy, bz, 0.28, 0.22, 0.5, 8, INK);
        JG.frustum(bx, dy + 0.5, bz, 0.34, 0.34, 0.1, 8, INK);
        const [lx, lz] = at(jl - 0.4, 2.3);
        limb(JG, [lx, -3, lz], [lx, dy + 2.6, lz], 0.12, 0.1, DK, 5);
        limb(JG, [lx, dy + 2.5, lz], [lx - tx * 0.6, dy + 2.5, lz - tz * 0.6], 0.04, 0.04, INK, 3);
        JG.box(lx - tx * 0.6, dy + 1.95, lz - tz * 0.6, 0.34, 0.46, 0.34, LAMPC, 0);
        JG.frustum(lx - tx * 0.6, dy + 2.41, lz - tz * 0.6, 0.3, 0.02, 0.2, 4, INK, { rot: Math.PI / 4 });
        const [kx, kz] = at(jl + 0.15, 0.6);
        for (const s of [-0.3, 0.3])
          limb(JG, [kx + tx * s, -1.5, kz + tz * s], [kx + tx * s, dy + 0.9, kz + tz * s], 0.04, 0.04, INK, 3);
        for (let y = -1; y < dy; y += 0.4)
          limb(JG, [kx - tx * 0.3, y, kz - tz * 0.3], [kx + tx * 0.3, y, kz + tz * 0.3], 0.03, 0.03, INK, 3);
        const [fx, fz] = at(jl - 0.3, -0.9);
        person(G, fx, dy, fz, Math.atan2(cj, -sj) + Math.PI, col('#3f6f8a'), srg, 1, 2);
        limb(
          G,
          [fx + cj * 0.4, dy + 1.0, fz + sj * 0.4],
          [fx + cj * 4.2, dy + 3.4, fz + sj * 4.2],
          0.03,
          0.01,
          col('#8a6a48'),
          3
        );
        limb(
          G,
          [fx + cj * 4.2, dy + 3.4, fz + sj * 4.2],
          [fx + cj * 4.6, 0.1, fz + sj * 4.6],
          0.008,
          0.008,
          CLOTH,
          3
        );
        blob(
          JG,
          ...(() => {
            const [gx, gz] = at(jl - 0.2 + 0.2, 1.25);
            return [gx, dy + 1.12, gz];
          })(),
          0.18,
          0.14,
          0.26,
          CLOTH,
          4,
          0.05
        );
      }
      // a boat tied up alongside, crates and a barrel at the shore end, a stack of lobster pots
      {
        const [mx, mz] = at(jl - 5.5, -2.6);
        rowBoat(G, mx, -0.2, mz, ja, P, srg, srg() < 0.5 ? 1 : 2);
        const [bx, bz] = at(jl - 0.6, -2.1),
          [ox, oz] = at(jl - 3.6, -2.4);
        let prev = [bx, dy + 0.4, bz];
        for (let k = 1; k <= 4; k++) {
          const t = k / 4,
            p = [lerp(bx, ox, t), lerp(dy + 0.4, 0.9, t) - Math.sin(t * Math.PI) * 0.3, lerp(bz, oz, t)];
          limb(JG, prev, p, 0.03, 0.03, ROPEC(), 3);
          prev = p;
        }
        const [cx3, cz3] = at(1.6, 0.6);
        JG.box(cx3, dy, cz3, 0.8, 0.8, 0.8, mul(JW, 1.1), tg + 0.2);
        JG.box(cx3 + tx * 0.1, dy + 0.8, cz3 + tz * 0.1, 0.6, 0.6, 0.6, mul(JW, 1.0), tg - 0.3);
        const [rx, rz] = at(2.6, -0.6);
        JG.frustum(rx, dy, rz, 0.38, 0.38, 0.9, 10, mul(JW, 0.9));
        JG.frustum(rx, dy + 0.2, rz, 0.41, 0.41, 0.07, 10, INK);
        JG.frustum(rx, dy + 0.65, rz, 0.41, 0.41, 0.07, 10, INK);
        const [px, pz] = at(4.2, 0.7);
        for (let k = 0; k < 3; k++) {
          JG.box(
            px + tx * (k % 2) * 0.1,
            dy + k * 0.42,
            pz + tz * (k % 2) * 0.1 + 0,
            0.55,
            0.4,
            0.48,
            mul(JW, 0.85),
            tg + k * 0.3
          );
          for (const q of [-0.2, 0, 0.2])
            limb(
              JG,
              [px + cj * q, dy + k * 0.42 + 0.4, pz + sj * q],
              [px + cj * q + tx * 0.4, dy + k * 0.42 + 0.4, pz + sj * q + tz * 0.4],
              0.02,
              0.02,
              INK,
              3
            );
        }
      }
      if (wantMarket && marketV === 2) {
        const [fx, fz] = at(jl - 8.6, 3.9);
        floatingMarket(G, fx, fz, Math.atan2(-cj, sj), P, mr, ECON.sells.map(g => g[0]).concat(ECON.made));
        marketPlaced = true;
        {
          const [mx2, mz2] = at(jl - 3, 0);
          LMSL.push({ x: mx2, z: mz2, r: 6, name: 'the floating market', id: 'market' });
        }
      }
      // where the jetty meets a beach, a few steps down onto the sand
      if (cove > 0.08 || LOW) {
        const [sx, sz] = at(-0.3, 0);
        G.box(sx, 0.2, sz, 2.4, dy - 0.25, 0.9, mul(JW, 0.85), tg);
      } else {
        const [sx, sz] = at(-0.2, 0);
        G.box(sx, dy - 0.25, sz, 3.0, 0.25, 2.4, mul(JW, 0.9), tg);
      }
    }

    yield 'boulders round the foot of the c';
    // ---- boulders round the foot of the cliffs, wet where the sea reaches them ----
    {
      const br = rng(seed * 29 + 6);
      for (let i = 0; i < M; i += 2) {
        const a = A(i);
        if (notch(a) > 0.25 || br() > 0.5) continue;
        if (stZ(a) > 0.2 || SOFT || (SP && !SP.cliff(a))) continue;
        const rr = rA(a) + 1.8 + br() * 2.2 + baseOut(a),
          x = PX(a, rr),
          z = PZ(a, rr),
          s = 0.8 + br() * 1.6;
        boulder(G, x, -0.5 + br() * 0.4, z, s, P, br, br() < 0.7 ? 0 : 1, true);
      }
    }

    const BARK = col('#6b4a34'),
      STONE = mix(P.rock[0], col('#d9d2c4'), 0.4);
    yield 'the hero, on the far side from t';
    // ---- the hero, on the far side from the cove, set in from the edge ----
    const HS = ARCH === 'Sand cay' ? 1.05 : 1.5,
      HB = (() => {
        const p0 = PPL;
        PPL = null;
        const r = heroName === 'None' ? { HG: new THREE.Group(), heroR: 0.1, smoke: [], people: [] } : buildHero(heroName, P, tha, hr);
        r.HG.userData.hero = 1; // (tools/far-bake/export.js: on a large island it is not melted down)
        PPL = p0;
        return r;
      })(),
      HG = HB.HG;
    let HY = topY(HX, HZ);
    {
      const fr = HB.heroR * HS * 0.55;
      for (let k = 0; k < 12; k++) {
        const q = (k / 12) * TAU;
        HY = Math.min(HY, topY(HX + Math.cos(q) * fr, HZ + Math.sin(q) * fr) + 0.25 * (k % 2));
      }
      HY = Math.max(HY, topY(HX, HZ) - 2.2) - 0.3;
    }
    HG.position.set(HX, HY, HZ);
    for (const m of HB.HG.userData.mid || []) if (m) m.position.y = Math.max(0, topY(HX, HZ) - HY - 0.1);
    if (heroName !== 'Stone circle' && heroName !== 'Whale bones') HG.scale.setScalar(HS);
    root.add(HG);
    heroGlow(HG);
    let heroR = HB.heroR * HS;
    CUR.hero = heroName;
    CUR.pal = palName;
    if (heroName !== 'None') LMSL.push({ x: HX, z: HZ, r: heroR, name: 'the ' + heroName.toLowerCase(), id: 'hero' });
    if (DECAY) {
      anim.sails = null;
      if (anim.beam) anim.beam.visible = false;
      anim.beam = null;
    }
    for (const sp of HB.smoke)
      anim.smoke.push({ x: HX + sp[0] * HS, y: HY + sp[1] * HS, z: HZ + sp[2] * HS, p: [] });
    {
      $('arch').textContent =
        ARCH +
        ' · ' +
        CUR.outline +
        (LIFE !== 'Inhabited' ? ' · ' + LIFE : '') +
        ' · ' +
        heroName +
        ' · ' +
        cliffName +
        ' · ' +
        palName;
    }
    yield 'supporting pieces: the cottage b';
    // ---- supporting pieces: the cottage below the terrace, a path up to the hero, the terrace's own cliff and steps ----
    const cy = topY(cx, cz),
      cRy = Math.atan2(HZ - cz, HX - cx) + Math.PI / 2;
    window.__cot = [cx, cy, cz, cRy];
    if (!WILD && !S.sunk && !S.murk && !S.ember && !S.rime && !S.doze)
      LMSL.push({ x: cx, z: cz, r: 5, name: DECAY ? 'the empty cottage' : 'the cottage', id: 'cottage' });
    if (!WILD && !S.sunk && !S.murk && !S.ember && !S.rime && !S.doze) {
      const chim = house(G, cx, cy, cz, 5.4, 4.4, 3.0, cRy, P.wall, P.roof, P.wood, { accent: P.accent });
      anim.smoke.push({ x: chim[0], y: chim[1], z: chim[2], p: [] });
    }
    // the path, as planned; it stops at the hero's door
    const pS = planPath[0],
      pE = planPath[planPath.length - 1];
    const pathPts = planPath.filter(p => Math.hypot(p[0] - HX, p[1] - HZ) > heroR + 0.4 || heroR > 16);
    for (let i = 0; i < pathPts.length - 1; i++) {
      const [x0, z0] = pathPts[i],
        [x1, z1] = pathPts[i + 1],
        L = Math.hypot(x1 - x0, z1 - z0) || 1,
        nx = -(z1 - z0) / L,
        nz = (x1 - x0) / L,
        w0 = 1.0 + 0.25 * Math.sin(i * 0.7),
        w1 = 1.0 + 0.25 * Math.sin(i * 0.7 + 0.7);
      const Q = (x, z, w, s) => [x + nx * w * s, topY(x + nx * w * s, z + nz * w * s) + 0.08, z + nz * w * s];
      if (WILD) continue;
      G.quad(
        Q(x0, z0, w0, -1),
        Q(x0, z0, w0, 1),
        Q(x1, z1, w1, 1),
        Q(x1, z1, w1, -1),
        mul(P.path, 0.97 + 0.06 * Math.sin(i)),
        [x0, -99, z0]
      );
      if (i % 3 === 0) {
        const sd = (i % 6 === 0 ? 1 : -1) * (w0 + 0.35);
        blob(
          G,
          x0 + nx * sd,
          topY(x0 + nx * sd, z0 + nz * sd) + 0.05,
          z0 + nz * sd,
          0.35,
          0.16,
          0.3,
          mul(P.rock[0], 1.05),
          i + seed,
          0.2
        );
      }
      // where it is steep: real steps, each a slab with a pale edge, as many as the climb asks for
      const h0 = topY(x0, z0),
        h1 = topY(x1, z1),
        dh = h1 - h0;
      if (Math.abs(dh) / L > 0.4) {
        const n = Math.max(1, Math.round(Math.abs(dh) / 0.3)),
          st = mix(P.rock[0], col('#d9d2c4'), 0.35),
          ry = Math.atan2(z1 - z0, x1 - x0) + Math.PI / 2;
        for (let q = 0; q < n; q++) {
          const t = (q + 0.5) / n,
            y = h0 + dh * ((q + (dh > 0 ? 1 : 0)) / n);
          G.box(lerp(x0, x1, t), y - 0.85, lerp(z0, z1, t), 2.2, 0.98, L / n + 0.12, mul(st, 0.9 + 0.14 * hash2(i, q, seed)), ry);
        }
      }
    }
    const nearPath = (x, z, d) => pathPts.some(p => Math.hypot(p[0] - x, p[1] - z) < d);
    // the terrace cliff: big faceted faces from the lower field up to the upper one, a turf lip on top, a gap where the path climbs through
    TIERS.forEach((T, ti) => {
      const TCX = T.cx,
        TCZ = T.cz,
        rT = a => rTi(T, a);
      const tw = rng(seed * 61 + 14 + ti * 7),
        MT = Math.round(T.R0 * 1.3) + 20,
        AT = i => (i / MT) * TAU,
        TC0 = P.rock[0],
        TC1 = P.rock[1];
      let i = 0;
      while (i < MT) {
        const n = 2 + Math.floor(tw() * 3),
          i1 = Math.min(MT, i + n),
          a0 = AT(i),
          a1 = AT(i1),
          am = (a0 + a1) / 2;
        i = i1;
        const pt = (a, dr) => {
            const r = rT(a) + dr;
            return [TCX + Math.cos(a) * r, TCZ + Math.sin(a) * r];
          },
          [mx, mz] = pt(am, 0);
        if (nearPath(mx, mz, 3.4)) continue;
        const lo = a => {
            const [x, z] = pt(a, 2.6);
            return topY(x, z) - 0.9;
          },
          hi = a => {
            const [x, z] = pt(a, -1.8);
            return topY(x, z) - 0.35;
          };
        const o = 0.3 + tw() * 0.6,
          P0 = pt(a0, o),
          P1 = pt(a1, o),
          Ab = [P0[0], lo(a0), P0[1]],
          Bb = [P1[0], lo(a1), P1[1]],
          At = [P0[0], hi(a0), P0[1]],
          Bt = [P1[0], hi(a1), P1[1]],
          [qx, qz] = pt(lerp(a0, a1, 0.3 + tw() * 0.4), o + 0.6 + tw() * 0.9),
          Mid = [qx, lerp((Ab[1] + Bb[1]) / 2, (At[1] + Bt[1]) / 2, 0.35 + tw() * 0.3), qz],
          c = mul(tw() < 0.5 ? TC0 : TC1, 0.9 + tw() * 0.15),
          ref = [TCX, (At[1] + Ab[1]) / 2, TCZ];
        G.tri(Ab, Bb, Mid, mul(c, 0.95), ref);
        G.tri(Bb, Bt, Mid, c, ref);
        G.tri(Bt, At, Mid, mul(c, 1.05), ref);
        G.tri(At, Ab, Mid, c, ref);
        const I0 = pt(a0, -1.4),
          I1 = pt(a1, -1.4),
          O0 = pt(a0, o + 0.9),
          O1 = pt(a1, o + 0.9),
          D0 = pt(a0, o + 0.7),
          D1 = pt(a1, o + 0.7),
          hy0 = hi(a0) + 0.35,
          hy1 = hi(a1) + 0.35,
          dp = 0.6 + tw() * 0.6;
        G.quad(
          [I0[0], topY(I0[0], I0[1]) + 0.05, I0[1]],
          [I1[0], topY(I1[0], I1[1]) + 0.05, I1[1]],
          [O1[0], hy1 + 0.05, O1[1]],
          [O0[0], hy0 + 0.05, O0[1]],
          P.grass[0],
          [TCX, -99, TCZ]
        );
        G.quad(
          [O0[0], hy0 + 0.05, O0[1]],
          [O1[0], hy1 + 0.05, O1[1]],
          [D1[0], hy1 - dp, D1[1]],
          [D0[0], hy0 - dp, D0[1]],
          mul(P.grass[1], 0.85),
          [TCX, hy0, TCZ]
        );
      }
    });
    // a fence along the cliff edge nearest the hero
    if (!WILD && !S.sunk && !S.murk && !S.ember && !S.rime && !S.doze) {
      const n = 16,
        fp = [];
      for (let k = 0; k <= n; k++) {
        const a = tha - 0.32 + (0.64 * k) / n,
          rr = CUT(a) ? R * 0.8 : rA(a) * 0.95 - 0.8,
          x = PX(a, rr),
          z = PZ(a, rr);
        fp.push([x, topY(x, z), z]);
      }
      if (!SP) fenceRun(G, fp, P, rng(seed * 109 + 27));
    }
    const occupied = [
      [HX, HZ, heroR + 4],
      [cx, cz, 7]
    ];
    const inside = (x, z, m) => {
      if (SP) return SP.dc(x, z) > 6 + m && SH.d(x, z) > 0.6 + m * 0.5;
      if (SH) return SH.d(x, z) > Math.max(6, RS * 0.17) + m;
      const rr = rA(AN(x, z)),
        d = RD(x, z);
      return d < rr * 0.86 - m && !(ARCH === 'Volcano' && d < rr * 0.68 + m);
    };
    const free = (x, z, r) =>
      !occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r) &&
      !nearPath(x, z, r + 1.5) &&
      inside(x, z, r);
    if (S.sunk || S.murk || S.ember || S.rime || S.doze) occupied.push([0, 0, 1e3]); // (no fields, groves or flocks in a drowned city: islands/sunk-isles.js builds all of it)
    yield 'terraced hill: bands of crops fo';
    // ---- terraced hill: bands of crops following each terrace round, vines, tea, lavender, wheat ----
    if (ARCH === 'Terraced hill' && !WILD) {
      const cp = rng(seed * 139 + 32),
        CR = ['vines', 'tea', 'lavender', 'wheat'],
        SOIL = mix(P.path, col('#7a5a3a'), 0.45);
      TIERS.forEach((T, ti) => {
        const ns = 2 + Math.floor(cp() * 2);
        for (let sc = 0; sc < ns; sc++) {
          const a0 = cp() * TAU,
            span = 0.6 + cp() * 0.9,
            crop = CR[Math.floor(cp() * CR.length)],
            cc = {
              vines: col('#5f8f3a'),
              tea: mix(P.leaf[0], col('#3f7a3a'), 0.4),
              lavender: col('#9a7ac8'),
              wheat: col('#d9b84a')
            }[crop];
          const rr = (a, w) => rTi(T, a) + 3.6 + w,
            ptA = (a, w) => {
              const r = rr(a, w),
                x = T.cx + Math.cos(a) * r,
                z = T.cz + Math.sin(a) * r;
              return [x, topY(x, z), z];
            },
            ok = p => free(p[0], p[2], 0.6) && tierK(p[0], p[2]) < 0.15;
          const steps = Math.max(4, Math.round((span * rTi(T, a0)) / 1.2));
          for (let w = 0; w < 5; w += 1.25)
            for (let k = 0; k < steps; k++) {
              const aa = a0 + (span * k) / steps,
                ab = a0 + (span * (k + 1)) / steps,
                p0 = ptA(aa, w),
                p1 = ptA(ab, w);
              if (!ok(p0) || !ok(p1)) continue;
              const q0 = ptA(aa, w + 1.25),
                q1 = ptA(ab, w + 1.25);
              G.quad(
                [p0[0], p0[1] + 0.06, p0[2]],
                [p1[0], p1[1] + 0.06, p1[2]],
                [q1[0], q1[1] + 0.06, q1[2]],
                [q0[0], q0[1] + 0.06, q0[2]],
                mul(SOIL, 0.95 + ((k + w) % 2) * 0.08),
                [T.cx, -99, T.cz]
              );
              const m0 = ptA(aa, w + 0.62),
                m1 = ptA(ab, w + 0.62);
              if (crop === 'wheat') {
                G.quad(
                  [m0[0], m0[1] + 0.05, m0[2]],
                  [m1[0], m1[1] + 0.05, m1[2]],
                  [m1[0], m1[1] + 0.95, m1[2]],
                  [m0[0], m0[1] + 0.9, m0[2]],
                  mul(cc, 0.95 + (k % 3) * 0.04),
                  null
                );
              } else if (crop === 'vines') {
                limb(
                  G,
                  [m0[0], m0[1] + 0.85, m0[2]],
                  [m1[0], m1[1] + 0.85, m1[2]],
                  0.26,
                  0.26,
                  mul(cc, 0.95 + (k % 2) * 0.08),
                  5
                );
                if (k % 2 === 0)
                  limb(G, [m0[0], m0[1] - 0.2, m0[2]], [m0[0], m0[1] + 1.2, m0[2]], 0.04, 0.04, P.wood, 3);
                if (k % 3 === 1) blob(G, m0[0], m0[1] + 0.6, m0[2], 0.12, 0.16, 0.12, col('#6a3a6a'), k, 0);
              } else
                limb(
                  G,
                  [m0[0], m0[1] + 0.32, m0[2]],
                  [m1[0], m1[1] + 0.32, m1[2]],
                  crop === 'tea' ? 0.42 : 0.34,
                  crop === 'tea' ? 0.42 : 0.34,
                  mul(cc, 0.94 + (k % 2) * 0.08),
                  6
                );
              if (k % 4 === 0) occupied.push([m0[0], m0[2], 1.6]);
            }
          {
            const pm = ptA(a0 + span * 0.5, 2.5);
            if (ok(pm))
              person(
                G,
                pm[0],
                pm[1],
                pm[2],
                cp() * TAU,
                pick(cp, [P.accent, col('#e3c25a'), col('#5b86b0')]),
                cp,
                1,
                cp() < 0.5 ? 0 : 1
              );
          }
        }
      });
    }
    yield 'the market: on the open grass ne';
    // ---- the market: on the open grass near the top of the stair, where visitors arrive ----
    if (wantMarket && marketV < 2 && S.main !== 'Zoutmond') {
      for (let t = 0; t < 80; t++) {
        const a = stTopA + (mr() - 0.5) * (0.5 + t * 0.02),
          d = rA(a) * (0.62 - mr() * 0.3),
          x = PX(a, d),
          z = PZ(a, d),
          rad = marketV ? 7 : 8.5;
        if (!free(x, z, rad) || tierK(x, z) > 0.01) continue;
        const ry = Math.atan2(-(pS[0] - x), pS[1] - z);
        market(
          G,
          x,
          topY(x, z),
          z,
          ry,
          P,
          mr,
          marketV,
          ECON.sells.map(g => g[0]).concat(ECON.made),
          (qx, qz) => topY(qx, qz)
        );
        occupied.push([x, z, rad + 1]);
        marketPlaced = true;
        LMSL.push({ x, z, r: rad, name: 'the market', id: 'market' });
        break;
      }
    }
    yield "shape extras: the fang's eyrie, ";
    // ---- shape extras: the fang's eyrie, the harbour's quay village, the cay's beach life, the volcano's fire ----
    if (ARCH === 'Fang' && TIERS.length && !WILD) {
      const T = TIERS[TIERS.length - 1],
        tx = T.cx,
        tz = T.cz,
        ty = topY(tx, tz),
        fx = rng(seed * 173 + 38);
      pineTree(G, tx + 1.5, ty, tz - 1, 0.8, P.leaf, BARK, fx, 2);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        limb(
          G,
          [tx - 2 + Math.cos(a) * 1.2, ty + 0.3, tz + 1.5 + Math.sin(a) * 1.2],
          [tx - 2 + Math.cos(a + 0.7) * 1.25, ty + 0.45, tz + 1.5 + Math.sin(a + 0.7) * 1.25],
          0.12,
          0.12,
          col('#7a5a3a'),
          3
        );
      }
      for (let k = 0; k < 3; k++)
        blob(G, tx - 2 + (k - 1) * 0.3, ty + 0.35, tz + 1.5, 0.16, 0.2, 0.16, CLOTH, k, 0);
      limb(G, [tx + 0.5, ty - 0.3, tz + 2.5], [tx + 0.5, ty + 6, tz + 2.5], 0.07, 0.06, P.wood, 4);
      G.tri(
        [tx + 0.5, ty + 6, tz + 2.5],
        [tx + 0.5, ty + 5, tz + 2.5],
        [tx + 2.6, ty + 5.5, tz + 2.5],
        P.accent,
        null
      );
      for (let k = 0; k < 6; k++) {
        const a = fx() * TAU,
          r = TIERS[0].R0 * (0.6 + fx() * 0.4);
        blob(
          G,
          TIERS[0].cx + Math.cos(a) * r,
          topY(TIERS[0].cx + Math.cos(a) * r, TIERS[0].cz + Math.sin(a) * r) + 0.2,
          TIERS[0].cz + Math.sin(a) * r,
          0.18,
          0.15,
          0.28,
          CLOTH,
          k,
          0.05
        );
      }
    }
    yield 'Zoutmond: the capital of the Kin';
    // ---- Zoutmond: the capital of the Kingdoms. Tall gabled houses crowding the harbour in rows, a stone quay, the harbour master's clock tower, ships at anchor ----
    if (S.main === 'Zoutmond') {
      const zr = rng(9157),
        BR = [
          col('#b5523a'),
          col('#efe3c6'),
          col('#dfa93f'),
          col('#5f93b0'),
          col('#97382c'),
          col('#f3ead6'),
          col('#6a9a7c'),
          col('#d3846a')
        ],
        RFz = [col('#5a4a44'), col('#7a3a2e'), col('#3e4e5e')];
      const gable = (x, y, z, ry, w, d, h, wall, roof, stepped, shop) => {
        if (typeof ISLE !== 'undefined') ISLE.deep = Math.hypot(x - ZB.x, z - ZB.z) - ZB.r; // (how far back from the quay)
        const o = zHouse(G, x, y, z, ry, w, d, h, wall, roof, stepped, shop, P, zr);
        ZROOF.push(o.ridge);
        if (o.smoke) anim.smoke.push({ x: o.smoke[0], y: o.smoke[1], z: o.smoke[2], p: [] });
      };
      // ---- the town plan. The harbour is a round bay, so the town is laid out in rings round its middle:
      //      rows of houses shoulder to shoulder, cobbled lanes between the rows, a grand stair straight up from the quay,
      //      the market square with the Salt Moon fountain halfway up, alleys cutting across, the town wall at the top
      const shoreP = a => {
          const r = rA(a);
          return [Math.cos(a) * r, Math.sin(a) * r];
        },
        ZB = zCircle(shoreP(thc), shoreP(thc - 0.42), shoreP(thc + 0.42)),
        axA = Math.atan2(-Math.sin(thc), -Math.cos(thc));
      const ring = (dr, an) => [ZB.x + Math.cos(an) * (ZB.r + dr), ZB.z + Math.sin(an) * (ZB.r + dr)],
        perpTo = (x, z, an) => Math.abs(-(x - ZB.x) * Math.sin(an) + (z - ZB.z) * Math.cos(an)),
        along = (x, z, an) => (x - ZB.x) * Math.cos(an) + (z - ZB.z) * Math.sin(an);
      const ROWS = [6.5, 14.5, 22.5, 30.5, 38.5],
        LANES = [10.6, 18.6, 26.6, 34.6],
        WALLR = 45,
        SPAN = 1.75,
        ALLEYS = [-1.15, -0.55, 0.55, 1.15];
      const [SQx, SQz] = ring(22.5, axA),
        SQR = 10.5,
        gyT = (x, z) => topY(x, z);
      const nearAlley = (x, z, m) => ALLEYS.some(d => perpTo(x, z, axA + d) < m && along(x, z, axA + d) > 0);
      const townFree = (x, z, m) =>
        perpTo(x, z, axA) > 2.6 + m &&
        !nearAlley(x, z, 0.9 + m) &&
        Math.hypot(x - SQx, z - SQz) > SQR + m &&
        inside(x, z, 1.5);
      Z_TOWN = { ZB, axA, WALLR, SQx, SQz, SQR, ring, townFree };
      occupied.push([SQx, SQz, SQR + 1]);
      const GHa = axA + (zr() < 0.5 ? 1 : -1) * 0.62,
        GHx = SQx + Math.cos(GHa) * (SQR + 5.2),
        GHz = SQz + Math.sin(GHa) * (SQR + 5.2);
      occupied.push([GHx, GHz, 6.2]);
      yield 0;
      let nh = 0;
      for (let ri = 0; ri < ROWS.length; ri++) {
        const dr = ROWS[ri];
        const rr = ZB.r + dr;
        let an = axA - SPAN;
        while (an < axA + SPAN) {
          const w = 2.7 + zr() * 1.5,
            [x, z] = ring(dr, an),
            step = (w + 0.12) / rr;
          const ok =
            townFree(x, z, 1.9) &&
            (ri > 0 || stZ(Math.atan2(z, x)) < 0.05) &&
            tierK(x, z) < 0.05 &&
            !occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 1.2) &&
            Math.abs(topY(x, z) - topY(x + (ZB.x - x) * 0.05, z + (ZB.z - z) * 0.05)) < 1.6;
          if (ok) {
            const vx = ZB.x - x,
              vz = ZB.z - z,
              ry = Math.atan2(-vx, vz),
              h =
                (ri < 2 ? 6.2 : 4.8) +
                zr() * (ri < 2 ? 3.2 : 2.2) +
                (Math.hypot(x - SQx, z - SQz) < SQR + 9 ? 1.6 : 0),
              y = topY(x, z),
              wall = BR[[1, 0, 2, 5, 3, 7, 1, 4, 2, 6, 5, 0, 3, 1, 2, 7][(nh * 7 + Math.floor(zr() * 3)) % 16]]; // (cream and ochre between the reds and blues, never two the same side by side)
            gable(
              x,
              y,
              z,
              ry,
              w,
              5.2,
              h,
              wall,
              RFz[Math.floor(zr() * 3)],
              wall === BR[0] || wall === BR[4] || wall === BR[7] || zr() < 0.3,
              (ri === 0 && zr() < 0.55) || (Math.hypot(x - SQx, z - SQz) < SQR + 8 && zr() < 0.7)
            );
            nh++;
          }
          an += step;
        }
        yield 0;
      }
      yield 0;
      // cobbled lanes between the rows, the alleys across them, and the square
      LANES.forEach(dr => {
        const rr = ZB.r + dr;
        let run = [];
        const flush = () => {
          if (run.length > 1) cobbles(G, run, 2.6, gyT, P);
          run = [];
        };
        for (let an = axA - SPAN - 0.05; an <= axA + SPAN + 0.05; an += 1.5 / rr) {
          const [x, z] = ring(dr, an);
          if (inside(x, z, 0.5) && Math.hypot(x - SQx, z - SQz) > SQR - 0.5 && perpTo(x, z, axA) > 2.3)
            run.push([x, z]);
          else flush();
        }
        flush();
      });
      for (const d of ALLEYS) {
        let run = [];
        for (let dr = 2.5; dr <= WALLR - 2; dr += 1.5) {
          const [x, z] = ring(dr, axA + d);
          if (inside(x, z, 0.5)) run.push([x, z]);
          else if (run.length) {
            break;
          }
        }
        if (run.length > 1) cobbles(G, run, 1.9, gyT, P, 0.13);
      }
      const SQY = pavedDisc(G, SQx, SQz, SQR, gyT, P),
        gyS = (x, z) => (Math.hypot(x - SQx, z - SQz) < SQR + 0.3 ? SQY : topY(x, z));
      Z_TOWN.SQY = SQY;
      yield 0;
      // the grand stair, from the head of the quay up through the square to the town gate
      {
        const [x0, z0] = ring(0.8, axA),
          [xa, za] = ring(22.5 - SQR + 0.3, axA),
          [xb, zb] = ring(22.5 + SQR - 0.3, axA),
          [x1, z1] = ring(WALLR, axA);
        grandStair(G, x0, z0, xa, za, 4.4, gyT, P, anim.lamps || null);
        grandStair(G, xb, zb, x1, z1, 4.4, gyT, P, anim.lamps || null);
      }
      // the Salt Moon in the middle of the square, market stalls round her
      saltMoonFountain(G, SQx, SQY, SQz, axA, P);
      LMSL.push({ x: SQx, z: SQz, r: 4, name: 'the Salt Moon', id: 'saltmoon' });
      {
        const goods = ECON.sells.map(g => g[0]).concat(ECON.made),
          AW = [P.accent, col('#c8665a'), col('#3f6f8a'), col('#e3c25a'), col('#7fae8a')],
          ry0 = Math.atan2(-Math.cos(axA), Math.sin(axA)),
          L = loc(SQx, 0, SQz, ry0);
        [-2.2, -1.5, -0.8, 0.8, 1.5, 2.2].forEach((a, i) => {
          const p = L(Math.sin(a) * 7.6, 0, Math.cos(a) * 7.6),
            sy = SQY;
          marketStall(
            G,
            p[0],
            sy,
            p[2],
            ry0 + a + Math.PI,
            P,
            zr,
            [goods[i % goods.length], goods[(i + 1) % goods.length], goods[(i + 2) % goods.length]],
            AW[i % AW.length]
          );
        });
        for (let k = 0; k < 6; k++) {
          const a = zr() * TAU,
            r = 4.4 + zr() * 2,
            px = SQx + Math.cos(a) * r,
            pz = SQz + Math.sin(a) * r;
          person(G, px, SQY, pz, zr() * TAU, AW[k % AW.length], zr, 1, k % 2);
        }
        if (wantMarket) {
          marketPlaced = true;
          LMSL.push({ x: SQx, z: SQz, r: SQR, name: 'the market square', id: 'market' });
        }
      }
      // the harbour master's clock tower at the corner of the square, by the stair
      {
        const [x, z] = ring(22.5 - SQR - 1, axA + 0.16),
          y = topY(x, z),
          ry = Math.atan2(-(ZB.x - x), ZB.z - z),
          L = loc(x, y, z, ry),
          ST = mix(P.rock[0], col('#d9d2c4'), 0.45);
        const old = G => {
        G.box(...L(0, -2, 0), 4.2, 16, 4.2, ST, ry);
        G.box(...L(0, 14, 0), 4.6, 0.4, 4.6, mul(ST, 0.9), ry);
        G.frustum(...L(0, 14.4, 0), 3.4, 0.15, 5, 4, col('#3e4e5e'), { rot: ry + Math.PI / 4 });
        G.frustum(...L(0, 19.3, 0), 0.08, 0.02, 1.4, 4, col('#e0b84a'));
        for (let q = 0; q < 4; q++) {
          const L2 = loc(x, y, z, ry + (q * Math.PI) / 2);
          G.frustum(...L2(0, 11.2, 2.12), 1.05, 1.05, 0.1, 16, col('#f4f1ea'), { rx: Math.PI / 2 });
          limb(G, L2(0, 11.7, 2.2), L2(0, 12.5, 2.2), 0.05, 0.05, INK, 3);
          limb(G, L2(0, 11.7, 2.2), L2(0.5, 11.8, 2.2), 0.05, 0.05, INK, 3);
        }
        G.box(...L(0, 0, 2.12), 1.4, 2.4, 0.08, mul(P.wood, 0.8), ry);
        };
        if (!(typeof ISLE !== 'undefined' && ISLE.great && ISLE.great(G, WG, 'town clock', { P, mix, mul, col }, x, y, z, ry))) old(G);
        occupied.push([x, z, 3.5]);
        LMSL.push({ x, z, r: 3, name: 'the harbourmaster’s tower', id: 'harbourmaster' });
      }
      yield 0;
      // the town wall along the top of the town, round towers along it, and a gatehouse where the grand stair comes through
      {
        const WC = mix(P.rock[0], col('#cfc4ad'), 0.4),
          WD = mul(WC, 0.8),
          RFc = col('#3e4e62'),
          rr = ZB.r + WALLR,
          TN = typeof ISLE !== 'undefined' && ISLE.great && !BAKE.off ? (n, x, y, z, ry) => ISLE.great(GW, WG, n, { P, mix, mul, col, wall: WC }, x, y, z, ry) : null,
          GW = G;
        let lastT = -9,
          TGATE = null;
        {
        const G = TN ? NUL : GW;
        for (let an = axA - SPAN - 0.3; an <= axA + SPAN + 0.3; an += 1.8 / rr) {
          const [x, z] = ring(WALLR, an);
          if (
            !inside(x, z, 1.5) ||
            perpTo(x, z, axA) < 3.4 ||
            occupied.some(o => o[2] > 9 && Math.hypot(o[0] - x, o[1] - z) < o[2])
          )
            continue;
          const y = topY(x, z),
            ry = an;
          if (TN) TN('town wall', x, y, z, ry - Math.PI / 2);
          G.box(x, y - 2, z, 1.5, 6.3, 2.05, WC, ry);
          G.box(x, y - 2.2, z, 2.1, 2.4, 2.1, WD, ry);
          const L = loc(x, y, z, ry);
          for (const q of [-0.5, 0.5]) G.box(...L(0.45, 4.3, q), 0.6, 0.7, 0.55, mul(WC, 0.92), ry);
          if (an - lastT > 0.28 && perpTo(x, z, axA) > 7) {
            lastT = an;
            if (TN) TN('town tower', x, y, z, ry - Math.PI / 2 + Math.PI);
            G.frustum(x, y - 2.2, z, 2.3, 2.0, 9.2, 10, mul(WC, 1.04));
            G.frustum(x, y + 6.4, z, 2.35, 2.35, 0.4, 10, WD);
            G.frustum(x, y + 6.8, z, 2.5, 0.1, 3.2, 10, RFc);
            for (let q = 0; q < 3; q++) {
              const s2 = an + q * 2.1;
              G.box(x + Math.cos(s2) * 2.0, y + 3.6, z + Math.sin(s2) * 2.0, 0.12, 0.7, 0.35, INK, s2);
            }
          }
        }
        // the gatehouse: two towers, an arch and a portcullis, the city's banner over it
        const [gx, gz] = ring(WALLR, axA),
          gy0 = topY(gx, gz),
          gry = Math.atan2(-Math.cos(axA), Math.sin(axA)),
          GL = loc(gx, gy0, gz, gry);
        if (TN) TN('town gatehouse', gx, gy0, gz, gry);
        for (const sd of [-1, 1]) {
          const t = GL(sd * 3.6, 0, 0);
          G.frustum(t[0], gy0 - 2.2, t[2], 2.4, 2.1, 10.5, 12, mul(WC, 1.05));
          G.frustum(t[0], gy0 + 8.3, t[2], 2.5, 2.5, 0.4, 12, WD);
          G.frustum(t[0], gy0 + 8.7, t[2], 2.65, 0.1, 3.8, 12, RFc);
          limb(G, [t[0], gy0 + 12.4, t[2]], [t[0], gy0 + 14, t[2]], 0.04, 0.04, INK, 3);
          G.tri(
            [t[0], gy0 + 14, t[2]],
            [t[0], gy0 + 13.4, t[2]],
            [t[0] + 1.4, gy0 + 13.7, t[2]],
            P.accent,
            null
          );
        }
        G.box(...GL(0, 4.6, 0), 5.2, 3.4, 2.6, WC, gry);
        for (let q = 0; q < 4; q++) G.box(...GL(-1.8 + q * 1.2, 8.0, 0.9), 0.6, 0.7, 0.6, mul(WC, 0.92), gry);
        G.box(...GL(0, 4.4, 1.32), 3.6, 0.5, 0.06, WD, gry);
        for (let q = 0; q < 5; q++) G.box(...GL(-1.4 + q * 0.7, 4.0, 1.0), 0.08, 0.9, 0.08, INK, gry);
        {
          const b = GL(0, 7.9, 1.36);
          G.quad(
            GL(-0.9, 7.9, 1.36),
            GL(0.9, 7.9, 1.36),
            GL(0.9, 5.4, 1.36),
            GL(-0.9, 5.4, 1.36),
            col('#b5412f'),
            GL(0, 6.5, 0)
          );
          G.box(b[0], b[1] - 1.6, b[2], 0.6, 0.6, 0.04, col('#e2b84a'), gry);
        }
        LMSL.push({ x: gx, z: gz, r: 4, name: 'the town gate', id: 'towngate' });
        TGATE = [gx, gz];
        }
        // the road on from the gate, up the castle hill to the castle gate
        const [gx, gz] = TGATE,
          cg = [HX + Math.cos(tha + Math.PI) * 16.5, HZ + Math.sin(tha + Math.PI) * 16.5],
          [ox, oz] = ring(WALLR + 1.5, axA),
          mid = [
            (ox + cg[0]) / 2 + Math.cos(axA + Math.PI / 2) * 6,
            (oz + cg[1]) / 2 + Math.sin(axA + Math.PI / 2) * 6
          ],
          road = [];
        for (let t = 0; t <= 1.0001; t += 0.04) {
          const a1 = [ox + (mid[0] - ox) * t, oz + (mid[1] - oz) * t],
            b1 = [mid[0] + (cg[0] - mid[0]) * t, mid[1] + (cg[1] - mid[1]) * t];
          road.push([a1[0] + (b1[0] - a1[0]) * t, a1[1] + (b1[1] - a1[1]) * t]);
        }
        cobbles(G, road, 3.2, gyT, P, 0.14);
        for (let i = 2; i < road.length - 1; i += 3)
          for (const sd of [-1, 1]) {
            const p = road[i],
              q = road[i + 1],
              dx = q[0] - p[0],
              dz = q[1] - p[1],
              L2 = Math.hypot(dx, dz) || 1,
              px = p[0] - (dz / L2) * sd * 2.6,
              pz = p[1] + (dx / L2) * sd * 2.6;
            if (i % 6 === 2) roundTree(G, px, topY(px, pz), pz, 0.55, P.leaf, BARK, zr, 0);
          }
      }
      yield 0;
      // the guild hall on the square, its spire the second mark on the skyline after the castle
      guildHall(G, GHx, topY(GHx, GHz), GHz, Math.atan2(-(SQx - GHx), SQz - GHz), P);
      LMSL.push({ x: GHx, z: GHz, r: 5, name: 'the guild hall', id: 'guildhall' });
      // the windmill on the high ground outside the wall, grinding the islands' corn
      for (let t = 0; t < 16; t++) {
        const an = axA + (t % 2 ? 1 : -1) * (0.55 + (t >> 1) * 0.09),
          [x, z] = ring(WALLR + 15 + (t >> 2) * 3, an);
        if (!inside(x, z, 6) || occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 6)) continue;
        const wm = (() => {
          const p0 = PPL;
          PPL = null;
          const r = buildHero('Windmill', P, Math.atan2(z, x), zr);
          PPL = p0;
          return r;
        })();
        wm.HG.position.set(x, topY(x, z) - 0.3, z);
        wm.HG.scale.setScalar(1.15);
        root.add(wm.HG);
        heroGlow(wm.HG);
        occupied.push([x, z, 8]);
        LMSL.push({ x, z, r: 4, name: 'the windmill', id: 'windmill' });
        break;
      }
      // crags breaking out of the castle hill
      for (let k = 0; k < 14; k++) {
        const a = zr() * TAU,
          d = 21 + zr() * 9,
          x = HX + Math.cos(a) * d,
          z = HZ + Math.sin(a) * d;
        if (Math.abs(wrapA(a - (tha + Math.PI))) < 0.35 || !inside(x, z, 2)) continue;
        outcrop(G, x, topY(x, z) - 0.3, z, P, zr);
      }
      // the salt pans, out on the flat ground past the end of the town, where the sea wind dries them
      {
        const side = zr() < 0.5 ? 1 : -1;
        for (let t = 0; t < 14; t++) {
          const a = thc + side * (1.25 + (t >> 1) * 0.06),
            r = rA(a) * (t % 2 ? 0.72 : 0.8),
            x = Math.cos(a) * r,
            z = Math.sin(a) * r;
          if (
            !inside(x, z, 8) ||
            Math.hypot(x - ZB.x, z - ZB.z) < ZB.r + WALLR + 3 ||
            occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 7)
          )
            continue;
          saltPans(G, x, z, a + Math.PI / 2, gyT, P, zr, 4, 3);
          occupied.push([x, z, 11]);
          LMSL.push({ x, z, r: 9, name: 'the salt pans', id: 'saltpans' });
          for (let k = 0; k < 3; k++) {
            const px = x + (zr() - 0.5) * 10,
              pz = z + (zr() - 0.5) * 8;
            person(G, px, topY(px, pz), pz, zr() * TAU, col('#e8dcc0'), zr, 1, k % 2);
          }
          break;
        }
      }
      // the stone quay round the harbour, with bollards, cranes, barrels and boats tied up
      for (let a = thc - 1.0; a < thc + 1.0; a += 0.03) {
        if (stZ(a) > 0.05) continue;
        const r0 = rA(a) + 1.2,
          r1 = rA(a) + 5.5,
          ra = [Math.cos(a) * r0, Math.sin(a) * r0],
          rb = [Math.cos(a) * r1, Math.sin(a) * r1],
          a2 = a + 0.03,
          rc = [Math.cos(a2) * (rA(a2) + 5.5), Math.sin(a2) * (rA(a2) + 5.5)],
          rd = [Math.cos(a2) * (rA(a2) + 1.2), Math.sin(a2) * (rA(a2) + 1.2)];
        G.quad(
          [ra[0], 1.3, ra[1]],
          [rb[0], 1.3, rb[1]],
          [rc[0], 1.3, rc[1]],
          [rd[0], 1.3, rd[1]],
          mix(P.rock[0], col('#cfc8ba'), 0.4),
          [0, -50, 0]
        );
        G.quad(
          [rb[0], 1.3, rb[1]],
          [rb[0], -1.5, rb[1]],
          [rc[0], -1.5, rc[1]],
          [rc[0], 1.3, rc[1]],
          mul(P.rock[1], 0.85),
          [0, 0, 0]
        );
        {
          const o = 0.04,
            e1 = [rb[0] + Math.cos(a) * o, 0, rb[1] + Math.sin(a) * o],
            e2 = [rc[0] + Math.cos(a2) * o, 0, rc[1] + Math.sin(a2) * o];
          G.quad(
            [e1[0], 0.25, e1[2]],
            [e1[0], -0.5, e1[2]],
            [e2[0], -0.5, e2[2]],
            [e2[0], 0.25, e2[2]],
            col('#3d4a36'),
            [0, 0, 0]
          );
          G.box(
            (rb[0] + rc[0]) / 2,
            1.3,
            (rb[1] + rc[1]) / 2,
            0.6,
            0.16,
            Math.hypot(rc[0] - rb[0], rc[1] - rb[1]) + 0.04,
            mix(P.rock[0], col('#e4ddd0'), 0.6),
            a
          );
        }
        const k = Math.round((a - thc) / 0.03);
        if (k % 4 === 0) {
          G.frustum(rb[0] - Math.cos(a) * 0.5, 1.3, rb[1] - Math.sin(a) * 0.5, 0.22, 0.18, 0.55, 8, INK);
        }
        if (k % 9 === 3) barrel(G, ra[0] + Math.cos(a) * 2.7, 1.3, ra[1] + Math.sin(a) * 2.7, P, zr);
        if (k % 11 === 5) crateStack(G, ra[0] + Math.cos(a) * 2.9, 1.3, ra[1] + Math.sin(a) * 2.9, a, P, zr);
        if (k % 7 === 2)
          rowBoat(G, Math.cos(a) * (r1 + 2.2), -0.2, Math.sin(a) * (r1 + 2.2), a + Math.PI / 2, P, zr);
      }
      // ---- the embankment: one curved wall of pale stone behind the quay, up to the edge of the town, with a promenade along the top. Vaults with
      //      painted doors in it, buttresses, ivy hanging down, a parapet with flower tubs. (The bare terraces of the cliff used to show here)
      {
        const QN = typeof ISLE !== 'undefined' && ISLE.great && !BAKE.off,
          G0 = G,
          D0 = DGEO || G,
          WG0 = WG;
        const MG = QN ? isleMade(G0) : G0,
          MD = QN ? isleMade(D0) : D0;
        const D = QN ? NUL : D0,
          W0 = QN ? mix(P.rock[0], col('#f6ecd8'), 0.86) : mix(P.rock[0], col('#efdcb6'), 0.8),
          W1 = mul(W0, 0.93),
          CAP = mix(P.rock[0], col('#f2ebdc'), 0.8),
          PAVE = mix(P.rock[0], col('#d8cdb6'), 0.6),
          DOOR = [col('#2f6f7a'), col('#a03a2c'), col('#d09a3a'), col('#3f6f4a'), col('#4a5f8a')],
          IVY = [col('#4f7f3a'), col('#66934a'), col('#3f6a34')],
          da = 0.045,
          at = (a, dr) => [Math.cos(a) * (rA(a) + dr), Math.sin(a) * (rA(a) + dr)],
          ok = a => {
            const [x, z] = at(a, 3.2);
            return stZ(a) < 0.05 && perpTo(x, z, axA) > 3.1;
          },
          topAt = a => {
            const [x, z] = at(a, -4.4);
            return clamp(topY(x, z) + 0.12, 3.4, 8.5);
          };
        let k = 0;
        for (let a = thc - 0.98; a < thc + 0.98; a += da, k++) {
          if (!ok(a) || !ok(a + da)) {
            // the wall turns the corner where the stair or the beach cuts through it
            for (const [b, o] of [[a, a + da], [a + da, a]]) if (ok(b) && !ok(o)) {
              const f = at(b, 3.25), q = at(b, -3.0), t = topAt(b);
              MG.quad([f[0], 0.6, f[1]], [q[0], 0.6, q[1]], [q[0], t, q[1]], [f[0], t, f[1]], W1, null);
            }
            continue;
          }
          const b = a + da,
            am = a + da / 2,
            ta = topAt(a),
            tb = topAt(b),
            tm = (ta + tb) / 2,
            f0 = at(a, 3.25), f1 = at(b, 3.25), g0 = at(a, 3.0), g1 = at(b, 3.0), q0 = at(a, -5.2), q1 = at(b, -5.2),
            m = at(am, 3.25),
            wd = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]),
            n = Math.atan2(f1[0] - f0[0], -(f1[1] - f0[1])), // (how the wall faces)
            L = loc(m[0], 0, m[1], Math.atan2(f1[1] - f0[1], f1[0] - f0[0]) + Math.PI),
            out = Math.sign((L(0, 0, 1)[0] - m[0]) * Math.cos(am) + (L(0, 0, 1)[2] - m[1]) * Math.sin(am)) || 1,
            ryb = Math.atan2(f1[1] - f0[1], f1[0] - f0[0]);
          // a darker foot, the wall leaning back a little, a cornice, the promenade
          MG.quad([f0[0], 0.6, f0[1]], [f1[0], 0.6, f1[1]], [f1[0], 2.0, f1[1]], [f0[0], 2.0, f0[1]], mul(W0, 0.78), [0, 0, 0]);
          MG.quad([f0[0], 2.0, f0[1]], [f1[0], 2.0, f1[1]], [g1[0], tb, g1[1]], [g0[0], ta, g0[1]], k % 2 ? W0 : W1, [0, 0, 0]);
          MG.box(m[0], tm - 0.24, m[1], wd + 0.1, 0.3, 0.62, CAP, ryb);
          // courses of stone, a few blocks standing out or gone dark with the damp
          for (let y = 2.0, r = 0; y < tm - 0.9; y += 0.62, r++)
            for (let q = 0; q < 3; q++)
              if (zr() < 0.34) {
                const u = (q - 1 + (r % 2 ? 0.25 : -0.25)) * (wd / 3), bw = wd / 3 - 0.1, f = (y - 2.0) / Math.max(1, tm - 2.0), v = (xx, yy) => { const g = (yy - 2.0) / Math.max(1, tm - 2.0) * 0.25; return L(xx, yy, out * (0.05 - g)); };
                MD.quad(v(u - bw / 2, y), v(u + bw / 2, y), v(u + bw / 2, y + 0.52), v(u - bw / 2, y + 0.52), mul(W0, zr() < 0.5 ? 1.07 : 0.86), [0, 0, 0]);
              }
          MG.quad([g0[0], ta + 0.03, g0[1]], [g1[0], tb + 0.03, g1[1]], [q1[0], tb + 0.03, q1[1]], [q0[0], ta + 0.03, q0[1]], k % 2 ? PAVE : mul(PAVE, 0.95), [0, -50, 0]);
          {
            const w1 = at(am, 0.9);
            PROM.push([w1[0], tm + 0.03, w1[1]]);
          }
          // the parapet
          {
            const pp = at(am, 2.82);
            MG.box(pp[0], tm + 0.5, pp[1], wd + 0.06, 0.13, 0.26, CAP, ryb);
            for (const u of [-0.33, 0, 0.33]) MD.box(pp[0] + Math.cos(ryb) * u * wd, tm, pp[1] + Math.sin(ryb) * u * wd, 0.17, 0.52, 0.17, CAP, ryb);
          }
          const h = tm - 1.3,
            pane = (T, u, y0, ww, y1, c, o2) => {
              const v = (x, y) => L(x, y, out * o2);
              T.quad(v(u - ww / 2, y0), v(u + ww / 2, y0), v(u + ww / 2, y1), v(u - ww / 2, y1), c, [0, 0, 0]);
            };
          if (k % 4 === 1 && h > 2.4) {
            // a vault: a pale arch, a painted double door, a lamp over it
            const aw = Math.min(1.9, wd * 0.8), ah = Math.min(2.5, h * 0.72), dc = pick(zr, DOOR);
            if (QN) ISLE.quay(G0, WG0, 'quay vault', { CAP, W0, W1, dc }, L(0, 1.3, out * 0.03), ryb + (out > 0 ? Math.PI : 0), aw / 1.9, ah / 2.5);
            const G = QN ? NUL : G0,
              WG = QN ? null : WG0;
            pane(G, 0, 1.3, aw + 0.5, 1.3 + ah * 0.78, CAP, 0.1);
            pane(G, 0, 1.3 + ah * 0.78, aw * 0.72 + 0.4, 1.3 + ah + 0.16, CAP, 0.1);
            pane(G, 0, 1.3, aw, 1.3 + ah * 0.76, dc, 0.15);
            pane(G, 0, 1.3 + ah * 0.76, aw * 0.7, 1.3 + ah, mul(dc, 0.72), 0.15);
            pane(D, 0, 1.3, 0.07, 1.3 + ah * 0.76, mul(dc, 0.55), 0.18);
            for (const s2 of [-1, 1]) pane(D, s2 * aw * 0.25, 1.3 + ah * 0.42, aw * 0.3, 1.3 + ah * 0.66, mul(dc, 1.3), 0.18);
            if (WG) pane(WG, 0, 1.3 + ah * 0.8, aw * 0.4, 1.3 + ah * 0.95, CLOTH, 0.19);
          } else if (k % 4 === 3) {
            const c = L(0, 0, out * 0.3),
              G = QN ? NUL : G0;
            if (QN) ISLE.quay(G0, null, 'quay buttress', { CAP, W0, W1 }, L(0, 0.9, 0), ryb + (out > 0 ? Math.PI : 0), 1, (h * 0.86 + 0.2) / 3.1);
            G.box(c[0], 0.9, c[2], 0.75, h * 0.86, 0.9, W1, ryb);
            G.box(c[0], 0.9 + h * 0.86, c[2], 0.9, 0.2, 1.05, CAP, ryb);
          } else if (k % 2 === 0 && zr() < 0.62) {
            // ivy over the edge, longest in the middle
            if (QN) ISLE.quay(G0, null, 'quay ivy' + (1 + (k >> 1) % 2), { ivy: IVY[(k >> 1) % 3] }, L(0, tm + 0.1, out * 0.12), ryb + (out > 0 ? Math.PI : 0), 0.9, Math.min(1.5, h / 2.6));
            for (let q = 0; q < 7; q++) {
              const u = (q - 3) * 0.3 + (zr() - 0.5) * 0.2, len = (0.5 + zr() * 0.6) * h * 0.62 * (1 - Math.abs(q - 3) / 4.6);
              for (let y = 0; y < len; y += 0.42) {
                const v = L(u + (zr() - 0.5) * 0.25, tm - 0.1 - y, out * (0.12 + 0.12 * zr()));
                D.box(v[0], v[1], v[2], 0.42 - 0.2 * (y / len), 0.44, 0.24, IVY[(q + Math.round(y * 3)) % 3], ryb + (zr() - 0.5) * 0.7);
              }
            }
          }
          // tubs of flowers, a bench now and then
          if (k % 3 === 0) {
            const t = at(am, 1.7);
            D.frustum(t[0], tm, t[1], 0.36, 0.46, 0.5, 7, col('#a8593a'));
            const fl = pick(zr, FLW);
            if (QN) ISLE.quay(D0, null, 'quay tub', { fl }, [t[0], tm, t[1]], k, 1, 1);
            for (let q = 0; q < 6; q++) D.box(t[0] + (zr() - 0.5) * 0.6, tm + 0.48 + zr() * 0.25, t[1] + (zr() - 0.5) * 0.6, 0.27, 0.27, 0.27, q % 3 ? fl : IVY[1], q);
          }
        }
        // where the stair and the beach leave the rock bare, it is green: bushes and flowers in every crack
        for (let a = thc - 0.7; a < thc + 0.7; a += 0.021) {
          const [x, z] = at(a, 2.0);
          if (ok(a) || perpTo(x, z, axA) < 2.9) continue;
          for (let q = 0; q < 3; q++) {
            const dr = 1.6 - q * 1.5 + zr() * 0.8,
              [bx, bz] = at(a + (zr() - 0.5) * 0.03, dr),
              by = Math.max(1.5, topY(bx, bz));
            if (perpTo(bx, bz, axA) < 2.9 || zr() < 0.3) continue;
            const sz = 0.55 + zr() * 0.75;
            blob(G, bx, by + sz * 0.3, bz, sz * 1.15, sz * 0.85, sz, IVY[Math.floor(zr() * 3)], q, 0.2);
            if (zr() < 0.6) {
              const fl = pick(zr, FLW);
              for (let f = 0; f < 5; f++) D0.box(bx + Math.cos(a) * sz * 0.7 + (zr() - 0.5) * sz * 1.4, by + sz * (0.3 + 0.7 * zr()), bz + Math.sin(a) * sz * 0.7 + (zr() - 0.5) * sz * 1.4, 0.2, 0.2, 0.2, fl, f);
            }
          }
        }
      }
      yield 0;
      for (const sd of [-0.45, 0.4]) {
        const a = thc + sd,
          r = rA(a) + 4.5,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        limb(G, [x, 1.3, z], [x, 7.5, z], 0.18, 0.14, P.wood, 5);
        limb(G, [x, 7.2, z], [x + Math.cos(a) * 5, 8.2, z + Math.sin(a) * 5], 0.12, 0.1, P.wood, 4);
        limb(
          G,
          [x + Math.cos(a) * 5, 8.2, z + Math.sin(a) * 5],
          [x + Math.cos(a) * 5, 3.5, z + Math.sin(a) * 5],
          0.02,
          0.02,
          INK,
          3
        );
        G.box(x + Math.cos(a) * 5, 2.8, z + Math.sin(a) * 5, 0.8, 0.8, 0.8, mul(P.wood, 0.9), a);
      }
      QUAYR = [thc - 1.0, thc + 1.0];
      yield 0;
      // ---- the breakwater: two stone arms reaching out from the ends of the bay, a lighthouse on the long one, a red lantern on the short one ----
      {
        const ux = Math.cos(thc),
          uz = Math.sin(thc),
          vx = -uz,
          vz = ux,
          ST = mix(P.rock[0], col('#cfc8ba'), 0.35),
          TOP = mix(P.rock[0], col('#e4ddd0'), 0.55),
          RK = P.rock[1];
        for (const sd of [1, -1]) {
          const sa = thc + sd * 0.9,
            sr = rA(sa) + 1.5,
            S0 = [Math.cos(sa) * sr, Math.sin(sa) * sr],
            al = (S0[0] - ZB.x) * ux + (S0[1] - ZB.z) * uz,
            pp = (S0[0] - ZB.x) * vx + (S0[1] - ZB.z) * vz,
            long = sd > 0;
          const E = [
              ZB.x + ux * (al + (long ? 20 : 12)) + vx * Math.sign(pp) * (long ? 13 : 17),
              ZB.z + uz * (al + (long ? 20 : 12)) + vz * Math.sign(pp) * (long ? 13 : 17)
            ],
            C = [
              ZB.x + ux * (al + (long ? 16 : 9)) + vx * pp * 0.85,
              ZB.z + uz * (al + (long ? 16 : 9)) + vz * pp * 0.85
            ];
          const pts = [];
          for (let t = 0; t <= 1.0001; t += 0.02) {
            const a1 = [S0[0] + (C[0] - S0[0]) * t, S0[1] + (C[1] - S0[1]) * t],
              b1 = [C[0] + (E[0] - C[0]) * t, C[1] + (E[1] - C[1]) * t];
            pts.push([a1[0] + (b1[0] - a1[0]) * t, a1[1] + (b1[1] - a1[1]) * t]);
          }
          const keep = [pts[0]];
          for (const q of pts)
            if (Math.hypot(q[0] - keep[keep.length - 1][0], q[1] - keep[keep.length - 1][1]) > 1.5)
              keep.push(q);
          for (let i = 0; i < keep.length - 1; i++) {
            const p = keep[i],
              q = keep[i + 1],
              ry = Math.atan2(-(q[0] - p[0]), q[1] - p[1]),
              mx = (p[0] + q[0]) / 2,
              mz = (p[1] + q[1]) / 2,
              L = Math.hypot(q[0] - p[0], q[1] - p[1]);
            G.box(mx, -5, mz, 4.4, 6.6, L + 0.1, i % 2 ? ST : mul(ST, 0.95), ry);
            G.box(mx, 1.6, mz, 4.0, 0.18, L + 0.1, TOP, ry);
            for (const s2 of [-1, 1]) {
              const ox = Math.cos(ry) * s2 * 2.15,
                oz = Math.sin(ry) * s2 * 2.15;
              G.box(mx + ox, 1.6, mz + oz, 0.4, 0.55, L + 0.1, mul(ST, 0.9), ry);
              G.box(mx + ox * 1.02, -0.4, mz + oz * 1.02, 0.1, 0.6, L + 0.1, col('#3d4a36'), ry);
            }
            if (i % 2 === 0) {
              const side = Math.sign(pp) || 1,
                bx = mx - Math.cos(ry) * side * 3.4,
                bz = mz - Math.sin(ry) * side * 3.4;
              blob(
                G,
                bx,
                -0.4,
                bz,
                1.6 + zr() * 0.8,
                1.3 + zr() * 0.6,
                1.6,
                mul(RK, 0.9 + zr() * 0.2),
                i,
                0.18
              );
            }
          }
          MOLES.push(keep);
          const [ex, ez] = keep[keep.length - 1],
            eL = keep[keep.length - 2];
          G.frustum(ex, -5, ez, 3.4, 3.2, 6.6, 14, ST);
          G.frustum(ex, 1.6, ez, 3.3, 3.3, 0.2, 14, TOP);
          if (long) {
            const lh = (() => {
              const p0 = PPL;
              PPL = null;
              const r = buildHero('Lighthouse', P, Math.atan2(ez, ex), zr);
              PPL = p0;
              return r;
            })();
            lh.HG.position.set(ex, 1.4, ez);
            lh.HG.scale.setScalar(0.62);
            root.add(lh.HG);
            heroGlow(lh.HG);
            LMSL.push({ x: ex, z: ez, r: 4, name: 'the harbour light', id: 'harbourlight' });
          } else {
            G.frustum(ex, 1.7, ez, 1.0, 0.8, 4.2, 10, col('#c0392b'));
            for (const yy of [2.6, 4.0])
              G.frustum(ex, 1.7 + yy - 0.1, ez, 0.92, 0.92, 0.3, 10, col('#f4f1ea'));
            G.box(ex, 5.9, ez, 0.9, 0.9, 0.9, LAMPC, 0);
            G.frustum(ex, 6.8, ez, 0.8, 0.05, 0.8, 8, INK);
          }
          // a few people on the breakwater: a fisher, a couple walking
          const mid = keep[Math.floor(keep.length * 0.6)];
          person(G, mid[0], 1.7, mid[1], zr() * TAU, col('#3f6f8a'), zr, 1, 0);
        }
      }
      yield 0;
      // ---- a merchant ship tied up along the quay, a gangplank down, cargo being swung ashore; fishing boats with their nets ----
      {
        const sa = thc + 0.42,
          r = rA(sa) + 9.5,
          x = Math.cos(sa) * r,
          z = Math.sin(sa) * r;
        if (stZ(sa) < 0.01) {
          const sh = (() => {
            const r2 = buildHero('Stranded galleon', P, sa + Math.PI / 2, zr).HG;
            return r2;
          })();
          sh.position.set(x, -1.7, z);
          sh.scale.setScalar(1.05);
          root.add(sh);
          const q0 = [Math.cos(sa) * (rA(sa) + 4.6), Math.sin(sa) * (rA(sa) + 4.6)];
          limb(
            G,
            [q0[0], 1.4, q0[1]],
            [Math.cos(sa) * (rA(sa) + 7.4), 2.6, Math.sin(sa) * (rA(sa) + 7.4)],
            0.3,
            0.3,
            mul(P.wood, 0.85),
            4
          );
          for (let k = 0; k < 3; k++) {
            const qa = sa + (k - 1) * 0.05,
              qx = Math.cos(qa) * (rA(qa) + 4.2),
              qz = Math.sin(qa) * (rA(qa) + 4.2);
            crateStack(G, qx, 1.3, qz, qa, P, zr);
          }
          person(G, q0[0], 1.35, q0[1], sa, col('#8a3a2e'), zr, 1, 1);
        }
      }
      for (let k = 0; k < 5; k++) {
        const sa = thc - 0.55 - k * 0.07;
        if (stZ(sa) > 0.01) continue;
        const r = rA(sa) + 7.2,
          x = Math.cos(sa) * r,
          z = Math.sin(sa) * r;
        rowBoat(G, x, -0.2, z, sa + Math.PI / 2 + (zr() - 0.5) * 0.2, P, zr, k % 3);
        blob(G, x, 0.35, z, 0.7, 0.25, 0.9, mix(col('#5a6a4a'), col('#8a7a5a'), zr()), k, 0.2);
        const nx = Math.cos(sa) * (rA(sa) + 3.2),
          nz = Math.sin(sa) * (rA(sa) + 3.2);
        if (k % 2 === 0) netRack(G, nx, 1.3, nz, sa + Math.PI / 2, P, zr);
      }
      // two ships riding at anchor: in the harbour if they fit, else just outside. Never through a breakwater (one of them lay
      // right across the north one), nor through each other, the merchant ship or the jetty
      {
        const jet = JET ? [...Array(12)].map((_, i) => [Math.cos(JET.ja) * (JET.r0j + (JET.jl * i) / 11), Math.sin(JET.ja) * (JET.r0j + (JET.jl * i) / 11)]) : [],
          gap = (x, z) => Math.min(...[...MOLES, jet].flatMap(ml => ml.map(q => Math.hypot(q[0] - x, q[1] - z)))),
          sa0 = thc + 0.42,
          ships = [[Math.cos(sa0) * (rA(sa0) + 9.5), Math.sin(sa0) * (rA(sa0) + 9.5)]],
          at = [];
        for (const off of [17, 21, 25, 30, 36, 42, 48])
          for (const sd of [-0.3, 0.35, -0.6, 0.65, -0.15, 0.15, -0.8, 0.85, -1.0, 1.05]) {
            const a = thc + sd, r = rA(a) + off, x = Math.cos(a) * r, z = Math.sin(a) * r;
            if (at.length > 1 || gap(x, z) < 13 || ships.some(q => Math.hypot(q[0] - x, q[1] - z) < 20)) continue;
            // (room all round, and the way in left free)
            if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => { const X = x + Math.cos(k * 0.785) * 11, Z = z + Math.sin(k * 0.785) * 11; return Math.hypot(X, Z) < rA(Math.atan2(Z, X)) + 1.5; })) continue;
            if (Math.abs(wrapA(a - thc)) < 0.12) continue;
            ships.push([x, z]);
            at.push([x, z, a]);
          }
        for (const [x, z, a] of at) {
          const sh = buildHero('Stranded galleon', P, a + 1.3, zr).HG;
          sh.position.set(x, -1.6, z);
          sh.scale.setScalar(1.15);
          root.add(sh);
          HULKS.push([x, z]);
        }
      }
      yield 0;
      // ---- bunting: strings of flags across the lanes and up the grand stair ----
      {
        const FC = [P.accent, col('#c8665a'), col('#3f6f8a'), col('#e3c25a'), col('#f4f1ea'), col('#7fae8a')];
        const string = (A, B2, sag) => {
          const G = DGEO || G0;
          let prev = A;
          for (let k = 1; k <= 10; k++) {
            const t = k / 10,
              q = lp3(A, B2, t);
            q[1] -= Math.sin(t * Math.PI) * sag;
            limb(G, prev, q, 0.012, 0.012, INK, 3);
            G.tri(
              q,
              [q[0], q[1] - 0.38, q[2]],
              [(q[0] + prev[0]) / 2, (q[1] + prev[1]) / 2 - 0.04, (q[2] + prev[2]) / 2],
              FC[k % FC.length],
              null
            );
            prev = q;
          }
        };
        for (const dr of LANES)
          for (let k = 0; k < 7; k++) {
            const an = axA + (k - 3) * 0.42 + (zr() - 0.5) * 0.12,
              [x1, z1] = ring(dr - 2.2, an),
              [x2, z2] = ring(dr + 2.2, an + 0.03);
            if (!townFree(x1, z1, -2) || !townFree(x2, z2, -2) || !inside(x1, z1, 1) || !inside(x2, z2, 1))
              continue;
            string([x1, topY(x1, z1) + 4.6, z1], [x2, topY(x2, z2) + 4.6, z2], 0.6);
          }
        for (let k = 0; k < 6; k++) {
          const dr = 3 + k * 7;
          if (Math.abs(dr - 22.5) < SQR + 1) continue;
          const [cx, cz] = ring(dr, axA),
            [nx, nz] = ring(dr + 7, axA),
            sx = -Math.sin(axA) * 2.75,
            sz = Math.cos(axA) * 2.75;
          if (!inside(nx, nz, 1)) continue;
          string([cx + sx, topY(cx, cz) + 3.0, cz + sz], [nx - sx, topY(nx, nz) + 3.0, nz - sz], 0.4);
        }
      }
      // ---- lamps along the quay: their glass lights up at night with the windows ----
      for (let a = thc - 0.95; a < thc + 0.95; a += 0.09) {
        if (stZ(a) > 0.05) continue;
        const r = rA(a) + 4.7,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (SMALL && seaSet({ G, WG }, 'town lamp', [], x, 1.3, z, a, 1)) continue;
        limb(G, [x, 1.3, z], [x, 4.1, z], 0.07, 0.06, INK, 5);
        limb(G, [x, 4.0, z], [x + Math.cos(a) * 0.55, 4.0, z + Math.sin(a) * 0.55], 0.035, 0.035, INK, 3);
        const lx = x + Math.cos(a) * 0.55,
          lz = z + Math.sin(a) * 0.55;
        (WG || G).box(lx, 3.35, lz, 0.36, 0.5, 0.36, LAMPC, a);
        G.frustum(lx, 3.85, lz, 0.3, 0.03, 0.25, 4, INK, { rot: a + Math.PI / 4 });
      }
      yield 0;
      // ---- orchards and kitchen gardens on the slope between the town wall and the castle ----
      {
        const BK = col('#6b4a34'),
          SOIL = col('#7a5a3e'),
          ROWG = col('#6a9a4a');
        let placed = 0;
        for (let t = 0; t < 120 && placed < 5; t++) {
          const an = axA + (zr() - 0.5) * 2.6,
            dr = WALLR + 7 + zr() * 24,
            [x, z] = ring(dr, an);
          if (
            !inside(x, z, 8) ||
            occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 7) ||
            Math.hypot(x - HX, z - HZ) < 34 ||
            tierK(x, z) > 0.02
          )
            continue;
          const ry = an + Math.PI / 2,
            L = loc(x, 0, z, ry);
          placed++;
          occupied.push([x, z, 8]);
          if (placed % 2) {
            // an orchard: trees in rows inside a low stone wall, a ladder against one, baskets of fruit
            for (let i = 0; i < 4; i++)
              for (let j = 0; j < 3; j++) {
                const p = L(-5.4 + i * 3.6, 0, -3.6 + j * 3.6),
                  py = topY(p[0], p[2]);
                BLOBLO = true; // orchard trees: small and many, so fewer facets each
                roundTree(G, p[0], py, p[2], 0.42 + zr() * 0.08, P.leaf, BK, zr, 0);
                BLOBLO = false;
                for (let q = 0; q < 4; q++) {
                  const fa = zr() * TAU;
                  blob(
                    G,
                    p[0] + Math.cos(fa) * 1.0,
                    py + 2.3 + zr() * 0.7,
                    p[2] + Math.sin(fa) * 1.0,
                    0.11,
                    0.11,
                    0.11,
                    zr() < 0.5 ? col('#c0392b') : col('#e3c25a'),
                    q,
                    0
                  );
                }
              }
            const pts = [
              L(-7.5, 0, -5.6),
              L(7.5, 0, -5.6),
              L(7.5, 0, 5.6),
              L(-7.5, 0, 5.6),
              L(-7.5, 0, -5.6)
            ];
            for (let k = 0; k < 4; k++) {
              const A = pts[k],
                B2 = pts[k + 1];
              for (let q = 0; q < 8; q++) {
                if (k === 0 && (q === 3 || q === 4)) continue;
                const p = lp3(A, B2, (q + 0.5) / 8),
                  L2 = Math.hypot(B2[0] - A[0], B2[2] - A[2]) / 8;
                G.box(
                  p[0],
                  topY(p[0], p[2]) - 0.3,
                  p[2],
                  0.5,
                  0.85,
                  L2 + 0.05,
                  mix(P.rock[0], col('#cfc4ad'), 0.3),
                  Math.atan2(-(B2[0] - A[0]), B2[2] - A[2])
                );
              }
            }
            const b = L(-2, 0, 6.4);
            G.frustum(b[0], topY(b[0], b[2]), b[2], 0.35, 0.4, 0.4, 8, mul(P.wood, 1.1));
            blob(G, b[0], topY(b[0], b[2]) + 0.45, b[2], 0.3, 0.12, 0.3, col('#c0392b'), 2, 0.1);
            person(
              G,
              ...(() => {
                const q = L(0, 0, 6.8);
                return [q[0], topY(q[0], q[2]), q[2]];
              })(),
              ry,
              col('#7fae8a'),
              zr,
              1,
              1
            );
          } else {
            // a kitchen garden: beds of dark soil with green rows, a scarecrow, a water butt
            for (let i = 0; i < 5; i++) {
              const p = L(-5 + i * 2.5, 0, 0),
                py = topY(p[0], p[2]);
              G.box(p[0], py - 0.3, p[2], 1.8, 0.45, 9, SOIL, ry);
              for (let j = 0; j < 6; j++) {
                const q = L(-5 + i * 2.5, 0, -3.8 + j * 1.5);
                blob(
                  G,
                  q[0],
                  topY(q[0], q[2]) + 0.2,
                  q[2],
                  0.4,
                  0.22,
                  0.4,
                  mul(ROWG, 0.85 + zr() * 0.3),
                  j,
                  0.15
                );
              }
            }
            const sc = L(6.5, 0, 0),
              sy = topY(sc[0], sc[2]);
            limb(G, [sc[0], sy, sc[2]], [sc[0], sy + 2.3, sc[2]], 0.06, 0.06, P.wood, 4);
            limb(
              G,
              L(6.5, 1.7, -0.9).map((v, i) => (i === 1 ? sy + 1.7 : v)),
              L(6.5, 1.7, 0.9).map((v, i) => (i === 1 ? sy + 1.7 : v)),
              0.05,
              0.05,
              P.wood,
              4
            );
            blob(G, sc[0], sy + 1.6, sc[2], 0.35, 0.5, 0.25, col('#8a3a2e'), 1, 0.1);
            blob(G, sc[0], sy + 2.35, sc[2], 0.22, 0.22, 0.22, col('#d8c9a0'), 2, 0.05);
            G.frustum(sc[0], sy + 2.5, sc[2], 0.42, 0.05, 0.35, 8, col('#c8a85a'));
            const wb = L(-6.6, 0, 4),
              wy = topY(wb[0], wb[2]);
            G.frustum(wb[0], wy, wb[2], 0.45, 0.5, 0.95, 10, mul(P.wood, 0.9));
          }
        }
      }
      // ---- life: people in the lanes, a cart with its pony at the town gate, gulls on the rooftops ----
      {
        const AW = [P.accent, col('#c8665a'), col('#3f6f8a'), col('#e3c25a'), col('#7fae8a'), col('#8a3a2e')];
        for (let k = 0; k < 14; k++) {
          const dr = pick(zr, LANES),
            an = axA + (zr() - 0.5) * SPAN * 2,
            [x, z] = ring(dr + (zr() - 0.5) * 1.2, an);
          if (!inside(x, z, 1) || Math.hypot(x - SQx, z - SQz) < SQR) continue;
          person(
            G,
            x,
            topY(x, z),
            z,
            an + (zr() < 0.5 ? Math.PI / 2 : -Math.PI / 2),
            AW[k % AW.length],
            zr,
            1,
            k % 2
          );
        }
        for (let k = 0; k < 4; k++) {
          const [x, z] = ring(3 + zr() * 40, axA + (zr() < 0.5 ? 1 : -1) * (1.4 / (ZB.r + 20)));
          if (Math.hypot(x - SQx, z - SQz) < SQR) continue;
          person(
            G,
            x,
            topY(x, z) + 0.1,
            z,
            axA + (zr() < 0.5 ? 0 : Math.PI),
            AW[(k + 3) % AW.length],
            zr,
            1,
            k % 2
          );
        }
        {
          const [x, z] = ring(WALLR + 4, axA + 0.06),
            y = topY(x, z),
            ry = axA + Math.PI / 2;
          cart(G, x, y, z, ry, P, zr);
          const L = loc(x, y, z, ry),
            pc = col('#7a5a3a'),
            pm = col('#3a2a20');
          const hp = L(0, 0, 2.6);
          blob(G, hp[0], y + 1.0, hp[2], 0.45, 0.42, 0.75, pc, 3, 0.06);
          for (const [lx, lz] of [
            [-0.25, -0.45],
            [0.25, -0.45],
            [-0.25, 0.45],
            [0.25, 0.45]
          ]) {
            const q = L(lx, 0, 2.6 + lz);
            limb(G, [q[0], y, q[2]], [q[0], y + 0.85, q[2]], 0.07, 0.06, pc, 4);
          }
          const nk = L(0, 0, 3.35);
          limb(G, [nk[0], y + 1.2, nk[2]], [nk[0], y + 1.7, nk[2] + 0], 0.17, 0.13, pc, 5);
          const hd = L(0, 0, 3.6);
          blob(G, hd[0], y + 1.75, hd[2], 0.17, 0.2, 0.32, pc, 4, 0.04);
          blob(G, nk[0], y + 1.6, nk[2], 0.06, 0.25, 0.2, pm, 5, 0.05);
          person(G, ...L(-0.9, 0, 3.0), ry, col('#5f7f5a'), zr, 1, 1);
        }
        const GW = col('#f4f6f2'),
          GG = col('#9aa4ac');
        for (let k = 0; k < Math.min(16, ZROOF.length); k++) {
          const q = ZROOF[Math.floor(zr() * ZROOF.length)],
            L = loc(q[0], q[1], q[2], q[3] + zr() * TAU);
          blob(G, ...L(0, 0.18, 0), 0.16, 0.14, 0.26, GW, k, 0.03);
          blob(G, ...L(0, 0.32, 0.2), 0.1, 0.1, 0.11, GW, k + 1, 0.02);
          G.tri(L(0, 0.4, 0.3), L(0, 0.37, 0.42), L(0, 0.33, 0.3), col('#e3b84a'), null);
          G.tri(L(-0.15, 0.24, -0.05), L(-0.12, 0.22, -0.32), L(-0.02, 0.26, -0.1), GG, null);
          G.tri(L(0.15, 0.24, -0.05), L(0.12, 0.22, -0.32), L(0.02, 0.26, -0.1), GG, null);
        }
      }
      LMSL.push({
        x: Math.cos(thc) * (rA(thc) + 3),
        z: Math.sin(thc) * (rA(thc) + 3),
        r: 6,
        name: 'the quay of Zoutmond',
        id: 'quay'
      });
    }

    // the Witch Waters have a builder of their own: islands/witch-isles.js
    let LG = null;
    if (S.witch || S.sunk || S.murk || S.ember || S.rime || S.doze) {
      LG = new Geo();
      const K = { G, D: DGEO || G, GR, WG, LG, P, R, seed, thc, tha, HX, HZ, HY, rA, topY, tierK, limb, blob, loc, mix, occupied, free, wild: WILD, mg: [], smoke: [], lms: LMSL, JET: () => JET, solid: (x, z) => HULKS.push([x, z]), boat: (x, z, a) => rowBoat(G, x, -0.2, z, a, P, rng(seed * 7 + Math.round(x * 3))), gate: (x, z, a, w) => (anim.gate = [x, z, a, w]), big: (x, y, z, s) => (anim.great = [x, y, z, s]), anim };
      yield* S.doze ? sleepIsle(S.doze, K) : S.rime ? frostIsle(S.rime, K) : S.ember ? emberIsle(S.ember, K) : S.murk ? murkIsle(S.murk, K) : S.sunk ? sunkIsle(S.sunk, K) : witchIsle(S.witch, K);
      for (const q of K.smoke) anim.smoke.push({ x: q[0], y: q[1], z: q[2], p: [], big: q[3] });
    }
    if (ARCH === 'Hook harbour' && !WILD && S.main !== 'Zoutmond' && S.witch !== 'bight' && !S.sunk && !S.murk && !S.ember && !S.rime && !S.doze) {
      const hb = rng(seed * 179 + 39),
        bw = 1.0;
      let nh = 0;
      for (let t = 0; t < 40 && nh < 6; t++) {
        const a = thc + (hb() < 0.5 ? -1 : 1) * (0.35 + hb() * 0.75);
        if (stZ(a) > 0.05) continue;
        const r = rA(a) - 5.5,
          x = PX(a, r),
          z = PZ(a, r);
        if (!free(x, z, 3.2)) continue;
        const ry = Math.atan2(-Math.cos(BE(a)), Math.sin(BE(a)));
        const ch = house(
          G,
          x,
          topY(x, z),
          z,
          3.8 + hb(),
          3.4,
          2.6 + hb() * 0.8,
          ry,
          mix(P.wall, [P.accent, col('#e3c25a'), col('#7fae8a'), col('#5b86b0')][nh % 4], 0.25),
          nh % 2 ? P.roof : mul(P.roof, 0.8),
          P.wood,
          { accent: P.accent, rg: hb }
        );
        anim.smoke.push({ x: ch[0], y: ch[1], z: ch[2], p: [] });
        occupied.push([x, z, 4]);
        nh++;
        const lx = PX(a + 0.06, rA(a + 0.06) - 1.4),
          lz = PZ(a + 0.06, rA(a + 0.06) - 1.4),
          ly = topY(lx, lz);
        limb(G, [lx, ly - 0.3, lz], [lx, ly + 2.2, lz], 0.07, 0.06, INK, 4);
        G.box(lx, ly + 1.9, lz, 0.3, 0.4, 0.3, LAMPC, 0);
        G.frustum(lx, ly + 2.3, lz, 0.26, 0.02, 0.2, 4, INK, { rot: Math.PI / 4 });
      }
      // boats riding at anchor in the harbour, a beacon tower on each tip of the hook
      for (let k = 0; k < 5; k++)
        for (let t = 0; t < 20; t++) {
          const a = thc + (hb() - 0.5) * bw * 1.2,
            r = rA(thc) + 6 + hb() * R * 0.55,
            x = PX(a, r),
            z = PZ(a, r);
          if (RD(x, z) < rA(AN(x, z)) + 6) continue;
          rowBoat(G, x, -0.2, z, hb() * TAU, P, hb);
          break;
        }
      for (const sd of [-1, 1]) {
        let a = thc + sd * 0.4,
          best = a;
        for (let q = 0; q < 40; q++) {
          a += sd * 0.03;
          if (rA(a) > rA(best)) best = a;
        }
        a = best;
        const r = rA(a) - 3,
          x = PX(a, r),
          z = PZ(a, r),
          y = topY(x, z);
        for (let k = 0; k < 3; k++)
          G.frustum(
            x,
            y - 0.3 + k * 2.2,
            z,
            1.5 - k * 0.25,
            1.25 - k * 0.25,
            2.2,
            10,
            k % 2 ? P.accent : CLOTH
          );
        G.frustum(x, y + 6.3, z, 1.0, 1.0, 1.1, 8, LAMPC);
        G.frustum(x, y + 7.4, z, 1.3, 0.05, 1.2, 8, INK);
        occupied.push([x, z, 3]);
      }
    }
    if (ARCH === 'Sand cay' && !WILD) {
      const sc = rng(seed * 181 + 40);
      // a hammock slung between two posts, a campfire ring with smoke, shells and starfish along the sand
      for (let t = 0; t < 30; t++) {
        const a = sc() * TAU,
          d = rA(a) * 0.45,
          x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        if (!free(x, z, 3)) continue;
        const c = Math.cos(a + 1),
          s2 = Math.sin(a + 1),
          y = topY(x, z);
        for (const k of [-1, 1])
          limb(
            G,
            [x + c * k * 2, y - 0.2, z + s2 * k * 2],
            [x + c * k * 2, y + 1.8, z + s2 * k * 2],
            0.1,
            0.08,
            P.wood,
            4
          );
        let prev = [x - c * 2, y + 1.5, z - s2 * 2];
        for (let q = 1; q <= 6; q++) {
          const t2 = q / 6,
            p = [x - c * 2 + c * 4 * t2, y + 1.5 - Math.sin(t2 * Math.PI) * 0.8, z - s2 * 2 + s2 * 4 * t2];
          G.quad(
            [prev[0] - s2 * 0.45, prev[1], prev[2] + c * 0.45],
            [p[0] - s2 * 0.45, p[1], p[2] + c * 0.45],
            [p[0] + s2 * 0.45, p[1], p[2] - c * 0.45],
            [prev[0] + s2 * 0.45, prev[1], prev[2] - c * 0.45],
            q % 2 ? P.accent : CLOTH,
            null
          );
          prev = p;
        }
        occupied.push([x, z, 3]);
        break;
      }
      for (let t = 0; t < 30; t++) {
        const a = sc() * TAU,
          d = rA(a) * 0.3,
          x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        if (!free(x, z, 2)) continue;
        const y = topY(x, z);
        for (let k = 0; k < 8; k++) {
          const b = (k / 8) * TAU;
          rock(G, x + Math.cos(b) * 0.9, y, z + Math.sin(b) * 0.9, 0.25, 0.2, 0.25, P.rock[1], k, null, b);
        }
        for (let k = 0; k < 3; k++)
          limb(
            G,
            [x + Math.cos(k * 2.1) * 0.6, y, z + Math.sin(k * 2.1) * 0.6],
            [x - Math.cos(k * 2.1) * 0.3, y + 0.3, z - Math.sin(k * 2.1) * 0.3],
            0.08,
            0.08,
            col('#6a4a2a'),
            4
          );
        G.frustum(x, y, z, 0.35, 0, 0.8, 5, col('#e8792b'));
        anim.smoke.push({ x, y: y + 0.9, z, p: [] });
        occupied.push([x, z, 2]);
        break;
      }
      for (let k = 0; k < 26; k++) {
        const a = sc() * TAU,
          r = rA(a) * (0.9 + sc() * 0.12),
          x = Math.cos(a) * r,
          z = Math.sin(a) * r,
          y = Math.max(topY(x, z), 0) + 0.05;
        if (sc() < 0.5) {
          for (let q = 0; q < 5; q++) {
            const b = (q / 5) * TAU;
            limb(
              G,
              [x, y, z],
              [x + Math.cos(b) * 0.35, y, z + Math.sin(b) * 0.35],
              0.08,
              0.03,
              col('#e8792b'),
              3
            );
          }
        } else blob(G, x, y, z, 0.18, 0.1, 0.16, [CLOTH, col('#f0b8a8'), col('#e8d8b0')][k % 3], k, 0.1);
      }
    }
    if (ARCH === 'Volcano') {
      const vr = rng(seed * 191 + 41),
        ry0 = topY(0, 0),
        rimR = rA(0) * 0.13,
        la = tha + Math.PI + (vr() - 0.5) * 1.4;
      // the crater's lava, a plume of smoke, lava flows down the far side, black rocks strewn over the cone
      const lm = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
      anim.lava.push(lm);
      const lava = new THREE.Mesh(new THREE.CircleGeometry(rimR * 0.75, 20).rotateX(-Math.PI / 2), lm);
      lava.position.set(0, ry0 + 0.35, 0);
      root.add(lava);
      anim.smoke.push(
        { x: 0, y: ry0 + Hh * 0.25, z: 0, p: [], big: 3.2 },
        { x: 2, y: ry0 + Hh * 0.2, z: -1, p: [], big: 2.4 }
      );
      for (const off of [0, 0.5]) {
        const a0 = la + off * (vr() < 0.5 ? 1 : -1),
          pts = [];
        for (let t = 0; t <= 1.0001; t += 0.04) {
          const u = lerp(0.12, 0.68, t),
            a = a0 + 0.25 * Math.sin(t * 5 + off * 3),
            r = rA(a) * u,
            x = Math.cos(a) * r,
            z = Math.sin(a) * r;
          pts.push([x, topY(x, z) + 0.12, z, a]);
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0, z0] = pts[i],
            [x1, y1, z1] = pts[i + 1],
            L = Math.hypot(x1 - x0, z1 - z0) || 1,
            nx = -(z1 - z0) / L,
            nz = (x1 - x0) / L,
            w = 1.0 + 0.5 * Math.sin(i * 0.9),
            q = new THREE.BufferGeometry();
          q.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(
              [
                x0 + nx * w,
                y0,
                z0 + nz * w,
                x0 - nx * w,
                y0,
                z0 - nz * w,
                x1 + nx * w,
                y1,
                z1 + nz * w,
                x0 - nx * w,
                y0,
                z0 - nz * w,
                x1 - nx * w,
                y1,
                z1 - nz * w,
                x1 + nx * w,
                y1,
                z1 + nz * w
              ],
              3
            )
          );
          root.add(new THREE.Mesh(q, lm));
          for (const sd of [-1, 1])
            G.quad(
              [x0 + nx * w * sd, y0 - 0.05, z0 + nz * w * sd],
              [x1 + nx * w * sd, y1 - 0.05, z1 + nz * w * sd],
              [x1 + nx * (w + 0.9) * sd, y1 - 0.1, z1 + nz * (w + 0.9) * sd],
              [x0 + nx * (w + 0.9) * sd, y0 - 0.1, z0 + nz * (w + 0.9) * sd],
              col('#2a2422'),
              [x0, -99, z0]
            );
        }
      }
      for (let k = 0; k < 26; k++) {
        const a = vr() * TAU,
          u = 0.18 + vr() * 0.45,
          r = rA(a) * u,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        rock(
          G,
          x,
          topY(x, z) + 0.2,
          z,
          0.5 + vr() * 1.2,
          0.4 + vr() * 0.7,
          0.5 + vr() * 1.0,
          mul(col('#3a3634'), 0.9 + vr() * 0.3),
          k,
          null,
          vr() * TAU
        );
      }
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU,
          x = Math.cos(a) * rimR,
          z = Math.sin(a) * rimR;
        rock(
          G,
          x,
          topY(x, z) + 0.3,
          z,
          1.4,
          0.8,
          1.2,
          mul(col('#4a4440'), 0.9 + vr() * 0.2),
          k + 40,
          null,
          a
        );
      }
    }
    yield 'the farm: a patchwork of fields ';
    // ---- the farm: a patchwork of fields beyond the cottage, a barn, haystacks, a well, washing on the line ----
    const fm = rng(seed * 67 + 15),
      awx = cx - HX,
      awz = cz - HZ,
      awl = Math.hypot(awx, awz) || 1,
      ux = awx / awl,
      uz = awz / awl,
      vx = -uz,
      vz = ux,
      CROPS = [
        col('#d9b84a'),
        col('#7fae4c'),
        col('#9a6b45'),
        col('#b9a2d6'),
        col('#c9c25a'),
        col('#8fbf5a')
      ];
    const plots = [];
    for (let gi = 0; gi < 2; gi++)
      for (let gj = -1; gj <= 1; gj++) {
        const fx = cx + ux * (9 + gi * 9) + vx * gj * 10.5,
          fz = cz + uz * (9 + gi * 9) + vz * gj * 10.5;
        if (
          WILD ||
          ARCH === 'Sand cay' ||
          !inside(fx, fz, 5) ||
          tierK(fx, fz) > 0.02 ||
          nearPath(fx, fz, 6) ||
          Math.hypot(fx - HX, fz - HZ) < heroR + 8
        )
          continue;
        plots.push([fx, fz]);
        occupied.push([fx, fz, 5.5]);
      }
    plots.forEach(([fx, fz], pi) => {
      if (DECAY) {
        for (let k = 0; k < 26; k++)
          tallGrass(
            G,
            fx + (fm() - 0.5) * 8,
            topY(fx, fz),
            fz + (fm() - 0.5) * 8,
            mix(P.grass[k % 3], col('#b8a060'), 0.35),
            fm
          );
        for (let k = 0; k < 3; k++)
          bush(G, fx + (fm() - 0.5) * 7, topY(fx, fz), fz + (fm() - 0.5) * 7, 0.8, P, fm, k === 0 ? 2 : 0);
        return;
      }
      const crop = CROPS[Math.floor(fm() * CROPS.length)],
        along = fm() < 0.5,
        hw = 4,
        hl = 4.6,
        n = 7;
      for (let k = 0; k < n; k++) {
        const t0 = -hl + (2 * hl * k) / n,
          t1 = -hl + (2 * hl * (k + 1)) / n,
          cc = mul(crop, k % 2 ? 0.86 : 1.06);
        const Pp = (t, w) => {
          const x = fx + (along ? ux : vx) * t + (along ? vx : ux) * w,
            z = fz + (along ? uz : vz) * t + (along ? vz : uz) * w;
          return [x, topY(x, z) + 0.1, z];
        };
        for (let q = 0; q < 4; q++) {
          const w0 = -hw + (2 * hw * q) / 4,
            w1 = -hw + (2 * hw * (q + 1)) / 4;
          G.quad(Pp(t0, w0), Pp(t1, w0), Pp(t1, w1), Pp(t0, w1), cc, [fx, -99, fz]);
        }
      }
      if (fm() < 0.5)
        for (let k = 0; k < 5; k++) {
          const t = -hl + (2 * hl * k) / 4,
            x = fx + (along ? ux : vx) * t + (along ? vx : ux) * (hw + 0.8),
            z = fz + (along ? uz : vz) * t + (along ? vz : uz) * (hw + 0.8);
          blob(G, x, topY(x, z) + 0.35, z, 0.8, 0.6, 0.8, mul(P.leaf[1], 0.95), k + pi * 7, 0.2);
        }
    });
    if (plots.length) {
      const [fx, fz] = plots[0];
      person(G, fx, topY(fx, fz) + 0.1, fz, fm() * TAU, col('#5b86b0'), fm);
    }
    {
      const bx = cx + vx * 9.5,
        bz = cz + vz * 9.5;
      if (!WILD && ARCH !== 'Sand cay' && free(bx, bz, 4.5) && tierK(bx, bz) < 0.02) {
        barn(G, bx, topY(bx, bz), bz, cRy, P);
        occupied.push([bx, bz, 6]);
        for (let k = 0; k < (DECAY ? 0 : 2 + Math.floor(fm() * 2)); k++) {
          const hx2 = bx + ux * (6 + k * 4.4) + vx * (fm() - 0.5) * 3,
            hz2 = bz + uz * (6 + k * 4.4) + vz * (fm() - 0.5) * 3;
          haystack(G, hx2, topY(hx2, hz2), hz2, fm, undefined, P);
        }
      }
    }
    if (!WILD) {
      const [ox, oz] = fwd(cRy, 6.5);
      const wx = cx + ox - vx * 3,
        wz = cz + oz - vz * 3;
      well(G, wx, topY(wx, wz), wz, cRy, P, undefined, fm);
      occupied.push([wx, wz, 2]);
      LMSL.push({ x: wx, z: wz, r: 2, name: 'the well', id: 'well' });
      const lx = cx - ox * 0.6 - vx * 4,
        lz = cz - oz * 0.6 - vz * 4;
      if (!DECAY) washLine(G, lx, topY(lx, lz), lz, cRy, P, fm);
      occupied.push([lx, lz, 3]);
    }
    person(
      G,
      cx + Math.cos(cRy + Math.PI / 2) * 3.4,
      cy,
      cz + Math.sin(cRy + Math.PI / 2) * 3.4,
      cRy,
      P.accent,
      sr2
    );
    yield 'green dome: field walls and hedg';
    // ---- green dome: field walls and hedges winding over the hill, with gaps where the path crosses ----
    if (ARCH === 'Green dome' && !WILD) {
      const dw = rng(seed * 151 + 34);
      for (let w = 0; w < 3; w++) {
        const a0 = dw() * TAU,
          span = 0.8 + dw() * 0.9,
          rf = 0.35 + dw() * 0.4,
          v = dw() < 0.6 ? 2 : 0;
        let run = [];
        const flush = () => {
          if (run.length > 2) fenceRun(G, run, P, dw, v);
          run = [];
        };
        for (let k = 0; k <= 40; k++) {
          const a = a0 + (span * k) / 40,
            r = rA(a) * (rf + 0.06 * Math.sin(k * 0.4 + w)),
            x = PX(a, r),
            z = PZ(a, r);
          if (!free(x, z, 0.4)) {
            flush();
            continue;
          }
          run.push([x, topY(x, z), z]);
        }
        flush();
        yield 0; // (a wall at a time)
      }
    }
    yield "the hero's own people: the mille";
    // ---- the hero's own people: the miller, the keeper, the adventurers, the children by the tree ----
    for (const pp of HB.people) {
      const x = HX + pp[0] * HS,
        z = HZ + pp[1] * HS;
      person(
        G,
        x,
        topY(x, z),
        z,
        sr2() * TAU,
        [P.accent, col('#e3c25a'), col('#5b86b0')][Math.floor(sr2() * 3)],
        sr2,
        pp[2]
      );
    }
    yield 'a flock grazing in the open, wit';
    // ---- a flock grazing in the open, with its shepherd ----
    if (ARCH !== 'Sand cay' && !DECAY && !WILD) {
      for (let t = 0; t < 60; t++) {
        const a = fm() * TAU,
          d = Math.sqrt(fm()) * R * 0.7,
          fx = PX(a, d),
          fz = PZ(a, d);
        if (!free(fx, fz, 7) || tierK(fx, fz) > 0.02) continue;
        const n = 6 + Math.floor(fm() * 5);
        for (let k = 0; k < n; k++) {
          const a2 = fm() * TAU,
            d2 = Math.sqrt(fm()) * 5.5,
            x = fx + Math.cos(a2) * d2,
            z = fz + Math.sin(a2) * d2;
          sheep(G, x, topY(x, z), z, fm() * TAU, fm);
        }
        person(G, fx + 6, topY(fx + 6, fz), fz, fm() * TAU, col('#7a5a3a'), fm);
        occupied.push([fx, fz, 7]);
        break;
      }
    }
    yield 'greenery: a few groves with clea';
    // ---- greenery: a few groves with clear space between them, a big tree in each, lone bushes ----
    const gr = rng(seed * 41 + 9),
      groves = [],
      nG = Math.round((1 + GRN * 4) * (WILD ? 2 : DECAY ? 1.4 : 1));
    for (let t = 0; t < 200 && groves.length < nG; t++) {
      const a = gr() * TAU,
        d = Math.sqrt(gr()) * R * 0.8,
        x = PX(a, d),
        z = PZ(a, d),
        gR = 4 + gr() * 4;
      if (!free(x, z, gR) || groves.some(g2 => Math.hypot(g2[0] - x, g2[1] - z) < g2[2] + gR + 10)) continue;
      groves.push([x, z, gR]);
      occupied.push([x, z, gR]);
    }
    const pineW = itemW('tree:pine'),
      roundW = itemW('tree:round'),
      pinish = (palName === 'Highland' || palName === 'Emerald' || gr() < 0.25) && pineW > 0.1;
    for (const [gi, [gx, gz, gR]] of groves.entries()) {
      yield 'greenery: one grove at a time';
      LAB_T0 = performance.now();
      const n = Math.round((3 + gR) * (0.6 + GRN * 0.6));
      for (let k = 0; k < n; k++) {
        const a = gr() * TAU,
          d = k === 0 ? 0 : Math.sqrt(gr()) * gR,
          x = gx + Math.cos(a) * d,
          z = gz + Math.sin(a) * d,
          y = topY(x, z),
          s = k === 0 ? 1.5 + gr() * 0.4 : 0.7 + gr() * 0.5;
        if (S.witch) WITCHY.tree({ G, limb, blob, mix }, x, y, z, s, P.leaf, gr);
        else if (ARCH === 'Sand cay') palmTree(G, x, y, z, s * 0.9, P, gr);
        else if (pinish && gr() < (0.6 * pineW) / (pineW + roundW * 0.5))
          pineTree(G, x, y, z, s, P.leaf, BARK, gr);
        else roundTree(G, x, y, z, s, P.leaf, BARK, gr);
        if (performance.now() - (LAB_T0 || 0) > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
      }
      for (let k = 0; k < 4; k++) {
        const a = gr() * TAU,
          d = gR + 1 + gr() * 2,
          x = gx + Math.cos(a) * d,
          z = gz + Math.sin(a) * d;
        bush(G, x, topY(x, z), z, 1.0 + gr() * 0.4, P, gr);
      }
    }
    for (let k = 0; k < Math.round(4 + GRN * 8); k++) {
      for (let t = 0; t < 20; t++) {
        const a = gr() * TAU,
          d = Math.sqrt(gr()) * R * 0.85,
          x = PX(a, d),
          z = PZ(a, d);
        if (!free(x, z, 1.5)) continue;
        bush(G, x, topY(x, z), z, 0.9 + gr() * 0.5, P, gr);
        break;
      }
    }
    if (SH && (SP ? S.part.things || 1 : S.things)) {
      yield 'what this part of the island is made of';
      const pr2 = rng(seed * 97 + 5);
      yield* partThings({
        L: (SP ? S.part.things : S.things) || [], pal: SP ? k => (PALS_[k] = PALS_[k] || paletteOf(SP.big.S.parts[k].dials)) : null, SH, P, G, WG, topY, free, occupied, rg: pr2, lms: LMSL, STK, big: SP ? SP.big : { d: SH.d }, ox: SP ? SP.ox : 0, oz: SP ? SP.oz : 0, H: { col, mul, mix }, path: nearPath, sandy, lean: S.lean || 0.6, soft: SOFTA, sand: (a, t) => { const r = sbR(a, t); return [PX(a, r), sbY(a, t), PZ(a, r)]; },
        foot: SP ? (a, o) => { const r = rA(a) + 1.4 + Math.max(0, macro(a, 0)) + baseOut(a) + o; return [PX(a, r), PZ(a, r)]; } : null, cliff: SP ? a => SP.cliff(a) && SP.k(a) > 0.95 : null, edgeY, cool, dry: S.dry === undefined ? 0.2 : S.dry,
        house: (x, y, z, w, d, h, ry, wall, roof) => house(G, x, y, z, w, d, h, ry, wall, roof, P.wood, { accent: P.accent, rg: pr2 }),
        smoke: c => anim.smoke.push({ x: c[0], y: c[1], z: c[2], p: [] }),
        person: (x, y, z) => person(G, x, y, z, pr2() * TAU, [P.accent, col('#e3c25a'), col('#5b86b0'), col('#7a5a3a')][Math.floor(pr2() * 4)], pr2),
        mill: (x, y, z, t, c) => {
          const q = [mix(P.wall, col('#f4efe4'), 0.45), P.roof, P.wood, P.accent, mix(P.rock[0], col('#e4ddd0'), 0.55)];
          isleSet(G, 'hero mill', q, x, y, z, t, 1.4);
          isleSet(G, 'hero sails', q, x - Math.sin(t) * 6.6, y + 17.1, z + Math.cos(t) * 6.6, t, 1.4);
        },
        sheep: (x, y, z) => sheep(G, x, y, z, pr2() * TAU, pr2)
      });
    }
    yield 'texture: rock breaking through t';
    // ---- texture: rock breaking through the turf, crowns of rock on the knolls, meadows of one flower each, tall grass in drifts ----
    {
      const tx = rng(seed * 71 + 16);
      for (const k of KN) if (k[4]) outcrop(G, k[0], topY(k[0], k[1]), k[1], P, tx);
      for (let k = 0; k < 3 + Math.floor(tx() * 4); k++)
        for (let t = 0; t < 20; t++) {
          const a = tx() * TAU,
            d = Math.sqrt(tx()) * R * 0.85,
            x = PX(a, d),
            z = PZ(a, d);
          if (!free(x, z, 2.5)) continue;
          outcrop(G, x, topY(x, z), z, P, tx);
          occupied.push([x, z, 2.5]);
          break;
        }
      const FLC = [col('#f2d24a'), col('#f7f3ea'), col('#e88aa8'), col('#b79ae0'), P.accent];
      for (let m = 0; m < 3 + Math.floor(tx() * 3); m++)
        for (let t = 0; t < 20; t++) {
          const a = tx() * TAU,
            d = Math.sqrt(tx()) * R * 0.8,
            mx = PX(a, d),
            mz = PZ(a, d),
            mr = 3.5 + tx() * 3;
          if (!free(mx, mz, mr * 0.6)) continue;
          const fc = FLC[Math.floor(tx() * FLC.length)];
          for (let k = 0; k < 70; k++) {
            const b2 = tx() * TAU,
              r2 = Math.sqrt(tx()) * mr,
              x = mx + Math.cos(b2) * r2,
              z = mz + Math.sin(b2) * r2,
              y = topY(x, z) + 0.2,
              c = tx() < 0.15 ? col('#f7f3ea') : fc,
              e = tx() * TAU;
            if (typeof ISLE !== 'undefined' && !BAKE.off) {
              // (clumps with a handful of big flowers, where seventy loose petals floated)
              if (k % 5 === 0) ISLE.posy({ col, mul, mix }, G, x, y - 0.2, z, c, P.leaf[1]);
              continue;
            }
            G.tri(
              [x + Math.cos(e) * 0.2, y, z + Math.sin(e) * 0.2],
              [x + Math.cos(e + 2.1) * 0.2, y, z + Math.sin(e + 2.1) * 0.2],
              [x + Math.cos(e + 4.2) * 0.2, y + 0.06, z + Math.sin(e + 4.2) * 0.2],
              c,
              [x, -99, z]
            );
          }
          break;
        }
      const TG = [mul(P.grass[1], 0.85), mul(P.grass[0], 0.95), mul(P.grass[2], 0.9)];
      for (let k = 0; k < Math.round(R * 3.5); k++) {
        const a = tx() * TAU,
          d = Math.sqrt(tx()) * R * 0.9,
          x = PX(a, d),
          z = PZ(a, d);
        if (
          fbm(x * 0.05, z * 0.05, seed + 77) < 0.05 ||
          !inside(x, z, 0.5) ||
          nearPath(x, z, 1.6) ||
          occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] * 0.7)
        )
          continue;
        const tc = TG[Math.floor(tx() * 3)];
        if (!sandy(x, z)) tallGrass(G, x, topY(x, z), z, tc, tx);
      }
    }
    yield 'wildlife: deer (one may be the w';
    // ---- wildlife: deer (one may be the white stag), rabbits, a fox or two, seals on the shore, puffins on the cliff tops ----
    if (WILD) {
      const wl = rng(seed * 199 + 43);
      for (let h = 0; h < 2; h++)
        for (let t = 0; t < 60; t++) {
          const a = wl() * TAU,
            d = Math.sqrt(wl()) * R * 0.7,
            hx = PX(a, d),
            hz = PZ(a, d);
          if (!free(hx, hz, 5) || tierK(hx, hz) > 0.05) continue;
          const n = 3 + Math.floor(wl() * 4);
          for (let k = 0; k < n; k++) {
            const b = wl() * TAU,
              r = Math.sqrt(wl()) * 5,
              x = hx + Math.cos(b) * r,
              z = hz + Math.sin(b) * r;
            critter(
              root,
              'deer',
              x,
              topY(x, z),
              z,
              wl() * TAU,
              wl,
              { stag: k === 0, white: h === 0 && k === 0 && wl() < 0.5 },
              topY,
              [hx, hz, 6]
            );
          }
          occupied.push([hx, hz, 6]);
          break;
        }
      for (let k = 0; k < 10; k++)
        for (let t = 0; t < 20; t++) {
          const a = wl() * TAU,
            d = Math.sqrt(wl()) * R * 0.8,
            x = PX(a, d),
            z = PZ(a, d);
          if (!free(x, z, 0.6)) continue;
          critter(root, 'rabbit', x, topY(x, z), z, wl() * TAU, wl, {}, topY, [x, z, 4]);
          break;
        }
      for (let k = 0; k < 2; k++)
        for (let t = 0; t < 20; t++) {
          const a = wl() * TAU,
            d = Math.sqrt(wl()) * R * 0.75,
            x = PX(a, d),
            z = PZ(a, d);
          if (!free(x, z, 1)) continue;
          critter(root, 'fox', x, topY(x, z), z, wl() * TAU, wl, {}, topY, [x, z, 9]);
          break;
        }
      for (let k = 0; k < 5 + Math.floor(wl() * 4); k++) {
        const a = thc + (wl() - 0.5) * (cove > 0.08 || SOFT ? 1.4 : TAU),
          r = waterR(a) - 0.6 - wl() * 1.5,
          x = PX(a, r),
          z = PZ(a, r);
        const y = SOFT || (cove > 0.08 && notch(a) > 0.3) ? Math.max(0.1, SOFT ? shY(a, 0.55) : 0.2) : 0.2;
        if (!SOFT && !(cove > 0.08 && notch(a) > 0.3))
          rock(G, x, -0.3, z, 1.4, 0.7, 1.6, mul(P.rock[2], 0.7), k, null, BE(a));
        critter(
          root,
          'seal',
          x,
          y + (SOFT || (cove > 0.08 && notch(a) > 0.3) ? 0 : 0.25),
          z,
          BE(a) + Math.PI / 2 + (wl() - 0.5),
wl
        );
      }
      if (!SOFT)
        for (let k = 0; k < 18; k++) {
          const a = wl() * TAU;
          if (notch(a) > 0.3) continue;
          const r = rA(a) * 0.95,
            x = PX(a, r),
            z = PZ(a, r);
          critter(root, 'puffin', x, topY(x, z), z, BE(a) + Math.PI / 2 + (wl() - 0.5) * 2, wl);
        }
      // fallen logs, toadstools, a pond of wildflowers
      const G1 = G;
      for (let k = 0; k < 5; k++)
        for (let t = 0; t < 20; t++) {
          const a = wl() * TAU,
            d = Math.sqrt(wl()) * R * 0.75,
            x = PX(a, d),
            z = PZ(a, d);
          if (!free(x, z, 2)) continue;
          const b = wl() * TAU,
            y = topY(x, z),
            G = SMALL && ISLE.log(HP, G1, x, y, z, b, P) ? NUL : G1;
          limb(
            G,
            [x - Math.cos(b) * 1.6, y + 0.25, z - Math.sin(b) * 1.6],
            [x + Math.cos(b) * 1.6, y + 0.2, z + Math.sin(b) * 1.6],
            0.32,
            0.28,
            col('#6b4a34'),
            7
          );
          blob(G, x, y + 0.5, z, 0.6, 0.2, 0.4, P.grass[1], k, 0.2);
          for (let q = 0; q < 3; q++) {
            const tx = x + (wl() - 0.5) * 2,
              tz = z + (wl() - 0.5) * 2;
            G.frustum(tx, y, tz, 0.06, 0.05, 0.25, 6, CLOTH);
            G.frustum(tx, y + 0.25, tz, 0.2, 0.05, 0.14, 8, col('#c0392b'));
          }
          break;
        }
    }
    yield 'abandoned: crows on the rooftops';
    // ---- abandoned: crows on the rooftops and the stones, brambles creeping in ----
    if (DECAY) {
      const cw = rng(seed * 211 + 44);
      for (let k = 0; k < 10; k++) {
        const a = cw() * TAU,
          d = Math.sqrt(cw()) * R * 0.8,
          x = PX(a, d),
          z = PZ(a, d);
        critter(root, 'crow', x, topY(x, z), z, cw() * TAU, cw, {}, topY, [x, z, 3]);
      }
      {
        const [ox, oz] = fwd(cRy, 0);
        critter(root, 'crow', cx, cy + 5.2, cz, cRy, cw);
        critter(root, 'crow', cx + Math.cos(cRy) * 1.2, cy + 5.0, cz + Math.sin(cRy) * 1.2, cRy + 2, cw);
      }
      for (let k = 0; k < 10; k++)
        for (let t = 0; t < 20; t++) {
          const a = cw() * TAU,
            d = Math.sqrt(cw()) * R * 0.8,
            x = PX(a, d),
            z = PZ(a, d);
          if (!free(x, z, 1.2)) continue;
          bush(G, x, topY(x, z), z, 0.8 + cw() * 0.5, P, cw, 2);
          break;
        }
    }
    if (DECAY) {
      // ---- why they left: one reason per island, told by what was left behind ----
      {
        const lr = rng(seed * 223 + 45),
          Lc = loc(cx, cy, cz, cRy),
          WD = mul(P.wood, 0.8),
          REASONS = ['storm', 'well', 'lights', 'fish', 'deep'],
          why = REASONS[Math.floor(lr() * REASONS.length)];
        LORE = {
          storm:
            'A great storm took the roofs one winter, and the families sailed for the mainland and did not come back.',
          well: 'The well turned bitter. A warning still hangs over it, and the garden died of thirst.',
          lights: 'One autumn night they all followed lights out to sea. The table is still laid for supper.',
          fish: 'The fish stopped coming. The nets still hang where they were left, and the last boat rotted on the shore.',
          deep: 'Something came up out of the deep. Look at the cliff, and at the marks in the grass.'
        }[why];
        LORE_WHY = why;
        // things every empty island has: a note pinned to the door, days scratched in chalk, a child's toy, a cart packed and never taken
        G.box(...Lc(0.0, 1.25, 2.36), 0.36, 0.46, 0.02, CLOTH, cRy);
        G.box(...Lc(0.0, 1.62, 2.37), 0.06, 0.06, 0.03, INK, cRy);
        for (let k = 0; k < 7; k++)
          G.box(
            ...Lc(-1.9 + k * 0.13 + (k === 6 ? -0.45 : 0), 1.1 + (k === 6 ? 0.15 : 0), 2.24),
            k === 6 ? 0.75 : 0.04,
            k === 6 ? 0.04 : 0.5,
            0.02,
            CLOTH,
            cRy + (k === 6 ? 0.5 : 0)
          );
        {
          const t = Lc(2.6, 0, 3.3);
          blob(G, t[0], t[1] + 0.38, t[2], 0.22, 0.14, 0.32, mul(P.wood, 1.2), 3, 0.05);
          blob(G, t[0], t[1] + 0.55, t[2] + 0.28, 0.1, 0.13, 0.1, mul(P.wood, 1.2), 4, 0);
          for (const a of [-1, 1])
            for (const b of [-1, 1])
              limb(
                G,
                [t[0] + a * 0.12, t[1] + 0.3, t[2] + b * 0.2],
                [t[0] + a * 0.12, t[1], t[2] + b * 0.2],
                0.03,
                0.03,
                mul(P.wood, 1.2),
                3
              );
        }
        if (pathPts.length > 8) {
          const [px, pz] = pathPts[6],
            py = topY(px, pz),
            L2 = loc(px + 2.2, py, pz, cRy + 0.6);
          G.box(...L2(0, 0.55, 0), 1.6, 0.45, 1.0, WD, cRy + 0.6);
          for (const k of [-1, 1]) {
            let prev = null;
            for (let q = 0; q <= 10; q++) {
              const th = (q / 10) * TAU,
                p = L2(k * 0.6, 0.55 + Math.sin(th) * 0.5, Math.cos(th) * 0.5);
              if (prev) limb(G, prev, p, 0.04, 0.04, INK, 3);
              prev = p;
            }
          }
          for (let q = 0; q < 4; q++)
            blob(
              G,
              ...L2(-0.4 + q * 0.27, 1.15 + (q % 2) * 0.12, 0),
              0.25,
              0.22,
              0.28,
              [col('#b8a888'), col('#8a6a4a'), col('#c8b898'), col('#7a5a3a')][q],
              q,
              0.1
            );
          limb(G, L2(0, 0.7, 0.5), L2(0, 0.05, 1.8), 0.04, 0.04, WD, 3);
        }
        if (why === 'storm') {
          const a = tha + 0.7,
            r = rA(a) * 0.55,
            x = PX(a, r),
            z = PZ(a, r),
            y = topY(x, z);
          limb(G, [x, y + 0.4, z], [x + 4.5, y + 0.6, z + 1.2], 0.45, 0.3, col('#6b4a34'), 7);
          blob(G, x - 0.3, y + 0.8, z, 1.0, 1.1, 0.6, mix(col('#6b4a34'), P.path, 0.4), 2, 0.3);
          blob(G, x + 6, y + 1.0, z + 1.6, 2.2, 1.4, 2.0, mix(P.leaf[1], col('#8a7a4a'), 0.5), 3, 0.12);
          const b = Lc(-3.5, 0, -3);
          rowBoat(G, b[0], topY(b[0], b[2]) + 0.4, b[2], cRy + 0.9, P, lr, 0);
        }
        if (why === 'well') {
          const w = Lc(-2.5, 0, 7.2),
            y = topY(w[0], w[2]);
          for (const k of [-1, 0, 1]) G.box(w[0] + k * 0.3, y + 1.2, w[2], 0.25, 0.06, 2.4, WD, cRy + 0.4);
          limb(G, [w[0] + 1.4, y - 0.2, w[2]], [w[0] + 1.4, y + 1.9, w[2]], 0.05, 0.05, WD, 3);
          G.box(w[0] + 1.4, y + 1.55, w[2] + 0.05, 0.8, 0.5, 0.04, CLOTH, cRy);
          G.box(w[0] + 1.4, y + 1.55, w[2] + 0.08, 0.5, 0.06, 0.02, col('#b0302a'), cRy + 0.7);
          G.box(w[0] + 1.4, y + 1.55, w[2] + 0.08, 0.5, 0.06, 0.02, col('#b0302a'), cRy - 0.7);
          for (let k = 0; k < 8; k++) {
            const p = Lc(-1.5 + k * 0.45, 0, 3.6 + (k % 2) * 0.4);
            blob(G, p[0], topY(p[0], p[2]) + 0.2, p[2], 0.25, 0.2, 0.25, col('#7a6040'), k, 0.15);
          }
        }
        if (why === 'lights') {
          const t = Lc(4.5, 0, 1.5),
            y = topY(t[0], t[2]);
          G.box(t[0], y + 0.75, t[2], 1.8, 0.08, 1.1, P.wood, cRy);
          for (const a of [-0.8, 0.8])
            for (const b of [-0.45, 0.45])
              limb(
                G,
                Lc(4.5 + a, 0.75, 1.5 + b).map((v, i) => (i === 1 ? y + 0.75 : v)),
                Lc(4.5 + a, 0, 1.5 + b).map((v, i) => (i === 1 ? y : v)),
                0.04,
                0.04,
                P.wood,
                3
              );
          for (let k = 0; k < 4; k++) {
            const p = Lc(4.0 + (k % 2) * 1.0, 0, 1.2 + Math.floor(k / 2) * 0.6);
            G.frustum(p[0], y + 0.83, p[2], 0.18, 0.18, 0.02, 10, CLOTH);
            G.frustum(p[0] + 0.15, y + 0.83, p[2], 0.05, 0.05, 0.12, 6, P.accent);
          }
          for (let i = 8; i < pathPts.length - 4; i += 8) {
            const [px, pz] = pathPts[i],
              py = topY(px, pz);
            limb(G, [px + 1.4, py - 0.2, pz], [px + 1.4, py + 1.6, pz], 0.05, 0.05, INK, 3);
            G.box(px + 1.4, py + 1.35, pz, 0.3, 0.4, 0.3, LAMPC, 0);
          }
          {
            const a = tha + Math.PI * 0.5,
              r = rA(a) * 0.93,
              x = PX(a, r),
              z = PZ(a, r),
              y2 = topY(x, z),
              L3 = loc(x, y2, z, Math.atan2(-Math.cos(BE(a)), Math.sin(BE(a))));
            G.box(...L3(0, 0.45, 0), 0.6, 0.06, 0.6, P.wood, 0);
            G.box(...L3(0, 0.45, -0.3), 0.6, 0.7, 0.06, P.wood, Math.atan2(-Math.cos(BE(a)), Math.sin(BE(a))));
            for (const q of [-0.25, 0.25])
              for (const w of [-0.25, 0.25]) limb(G, L3(q, 0.45, w), L3(q, 0, w), 0.03, 0.03, P.wood, 3);
          }
        }
        if (why === 'fish') {
          for (let k = 0; k < 3; k++) {
            const p = Lc(-4 + k * 2.4, 0, 5.5),
              y = topY(p[0], p[2]);
            limb(G, [p[0], y - 0.2, p[2]], [p[0], y + 2.4, p[2]], 0.06, 0.06, WD, 3);
            if (k) {
              const q = Lc(-4 + (k - 1) * 2.4, 0, 5.5);
              for (let n = 0; n < 4; n++)
                G.quad(
                  [q[0], y + 2.3, q[2]],
                  [p[0], y + 2.3, p[2]],
                  [p[0], y + 0.6 + n * 0.3, p[2]],
                  [q[0], y + 0.9 + n * 0.2, q[2]],
                  mul(col('#5a5a44'), 0.8 + n * 0.08),
                  null
                );
            }
          }
          for (let k = 0; k < 5; k++) {
            const p = Lc(3 + (k % 3) * 0.8, 0, -3 + Math.floor(k / 3) * 0.9);
            G.frustum(p[0], topY(p[0], p[2]), p[2], 0.36, 0.36, 0.85, 9, mul(P.wood, 0.75));
          }
          for (let k = 0; k < 4; k++) {
            const p = Lc(1 + k * 0.6, 0, 6.5);
            const y = topY(p[0], p[2]) + 0.05;
            limb(G, [p[0] - 0.3, y, p[2]], [p[0] + 0.3, y, p[2]], 0.025, 0.025, CLOTH, 3);
            for (let q = 0; q < 4; q++)
              limb(
                G,
                [p[0] - 0.2 + q * 0.13, y, p[2]],
                [p[0] - 0.2 + q * 0.13, y, p[2] + 0.12],
                0.012,
                0.01,
                CLOTH,
                3
              );
          }
        }
        if (why === 'deep') {
          const a = thc + 0.9,
            r = rA(a) + 1.6,
            base = edgeY(a);
          for (let k = 0; k < 3; k++) {
            const b = a + (k - 1) * 0.03,
              x = PX(b, r),
              z = PZ(b, r);
            G.quad(
              [x, base - 2, z],
              [x + Math.cos(BE(b)) * 0.2, base - 2, z + Math.sin(BE(b)) * 0.2],
              [x + Math.cos(BE(b)) * 0.2, 2, z + Math.sin(BE(b)) * 0.2],
              [x, 2, z],
              col('#1e1a1e'),
              null
            );
          }
          {
            const a2 = tha + 1.4,
              r2 = rA(a2) * 0.6,
              x = PX(a2, r2),
              z = PZ(a2, r2),
              y = topY(x, z);
            for (let q = 0; q < 20; q++) {
              const t = (q / 20) * TAU,
                t2 = ((q + 1) / 20) * TAU;
              G.quad(
                [x + Math.cos(t) * 2.2, y + 0.07, z + Math.sin(t) * 2.2],
                [x + Math.cos(t2) * 2.2, y + 0.07, z + Math.sin(t2) * 2.2],
                [x + Math.cos(t2) * 1.6, y + 0.07, z + Math.sin(t2) * 1.6],
                [x + Math.cos(t) * 1.6, y + 0.07, z + Math.sin(t) * 1.6],
                col('#3a3a2a'),
                [x, -99, z]
              );
            }
            limb(G, [x + 3, y - 0.3, z + 1], [x + 3.6, y + 2.6, z + 0.6], 0.07, 0.05, P.wood, 4);
            limb(G, [x + 3.6, y + 2.6, z + 0.6], [x + 3.8, y + 3.3, z + 0.5], 0.12, 0.01, INK, 4);
          }
        }
      }
    }
    yield 'flowers by the cottage door ----';
    // ---- flowers by the cottage door ----
    if (!WILD && !DECAY && !S.sunk && !S.murk && !S.ember && !S.rime && !S.doze) {
      const FL = [col('#f2d24a'), col('#e88aa8'), P.accent];
      const [ox, oz] = fwd(cRy, 2.7);
      for (let k = 0; k < 26; k++) {
        const t = (k / 26 - 0.5) * 5,
          x = cx + ox + Math.cos(cRy) * t,
          z = cz + oz + Math.sin(cRy) * t,
          y = topY(x, z) + 0.25;
        blob(G, x, y, z, 0.16, 0.16, 0.16, FL[k % 3], k, 0);
      }
    }

    yield 'life along the paths and round t';
    // ---- life along the paths and round the cottage ----
    const PR = rng(seed * 211 + 55),
      propAt = (x, z, r) => {
        if (!inside(x, z, r) || tierK(x, z) > 0.05) return false;
        if (occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r)) return false;
        occupied.push([x, z, r]);
        return true;
      };
    if (!WILD && pathPts.length > 4) {
      const n = pathPts.length;
      // a signpost where the stair comes up, a bench looking out to sea, lanterns down the path
      {
        const [x, z] = pathPts[2],
          [x2, z2] = pathPts[3],
          L = Math.hypot(x2 - x, z2 - z) || 1,
          nx = -(z2 - z) / L,
          nz = (x2 - x) / L,
          sx = x + nx * 1.9,
          sz = z + nz * 1.9;
        if (propAt(sx, sz, 0.6))
          signpost(G, sx, topY(sx, sz), sz, Math.atan2(z2 - z, x2 - x), P, DECAY ? 1 : 3);
      }
      for (let i = 6; i < n - 4; i += DECAY ? 14 : 9) {
        const [x, z] = pathPts[i],
          [x2, z2] = pathPts[i + 1],
          L = Math.hypot(x2 - x, z2 - z) || 1,
          nx = -(z2 - z) / L,
          nz = (x2 - x) / L,
          sd = (i / 9) % 2 < 1 ? 1 : -1,
          px = x + nx * sd * 1.8,
          pz = z + nz * sd * 1.8;
        if (!propAt(px, pz, 0.7)) continue;
        const roll = PR();
        if (roll < 0.45 && !DECAY) lanternPost(G, px, topY(px, pz), pz, P);
        else if (roll < 0.7) {
          const a = SH ? BE(AN(px, pz)) : Math.atan2(pz, px);
bench(G, px, topY(px, pz), pz, a - Math.PI / 2 + Math.PI, P);
        } else if (roll < 0.85) barrel(G, px, topY(px, pz), pz, P, PR, DECAY || PR() < 0.3);
        else crateStack(G, px, topY(px, pz), pz, PR() * TAU, P, PR);
      }
      // by the stair top: nets drying, lobster pots, crates waiting for a boat
      {
        const a = stTopA + (PR() < 0.5 ? 0.12 : -0.12),
          r = rA(a) - 6.5,
          x = PX(a, r),
          z = PZ(a, r);
        if (propAt(x, z, 2)) netRack(G, x, topY(x, z), z, BE(a) + Math.PI / 2, P, PR);
        const a2 = stTopA - (a - stTopA) * 0.8,
          r2 = rA(a2) - 4.5,
          x2 = PX(a2, r2),
          z2 = PZ(a2, r2);
        if (propAt(x2, z2, 1.2)) {
          crateStack(G, x2, topY(x2, z2), z2, PR() * TAU, P, PR);
          barrel(G, x2 + 1.1, topY(x2 + 1.1, z2), z2 + 0.4, P, PR);
        }
      }
    }
    if (!WILD) {
      // round the cottage: a woodpile by the wall, pots by the door, a cart, chickens pecking (all gone to ruin on an abandoned island)
      const s = cRy,
        [fx, fz] = fwd(s, 1),
        rx = Math.cos(s),
        rz = Math.sin(s);
      {
        const x = cx - rx * 3.6 + fx * 0.6,
          z = cz - rz * 3.6 + fz * 0.6;
        if (propAt(x, z, 1.1)) woodpile(G, x, topY(x, z), z, s + Math.PI / 2, P);
      }
      if (!DECAY) {
        const x = cx + fx * 2.9 + rx * 1.6,
          z = cz + fz * 2.9 + rz * 1.6;
        potPlants(G, x, topY(x, z), z, P, PR);
      }
      {
        const a = PR() * TAU,
          x = cx + Math.cos(a) * 7.5,
          z = cz + Math.sin(a) * 7.5;
        if (propAt(x, z, 1.6)) cart(G, x, topY(x, z), z, PR() * TAU, P, PR);
      }
      if (!DECAY)
        for (let k = 0; k < 5; k++) {
          const a = PR() * TAU,
            d = 4 + PR() * 4,
            x = cx + fx * 3 + Math.cos(a) * d,
            z = cz + fz * 3 + Math.sin(a) * d;
          if (inside(x, z, 0.4) && !occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2]))
            chicken(G, x, topY(x, z), z, PR() * TAU, PR);
        }
    }
    yield 'variety: what the people here li';
    // ---- variety: what the people here live by, and one special feature of the island ----
    {
      const VR = rng(seed * 229 + 63),
        place = (rad, dmin, dmax, ox, oz) => {
          for (let t = 0; t < 260; t++) {
            if (t === 130) {
              dmax *= 1.6;
              rad *= 0.8;
            }
            const a = VR() * TAU,
              d = dmin + VR() * (dmax - dmin),
              x = SH && ox === undefined ? PX(a, d) : (ox || 0) + Math.cos(a) * d,
          z = SH && ox === undefined ? PZ(a, d) : (oz || 0) + Math.sin(a) * d;
            if (
              !inside(x, z, rad * 0.6) ||
              tierK(x, z) > 0.03 ||
              occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + rad) ||
              nearPath(x, z, rad * 0.7)
            )
              continue;
            const sl =
              Math.abs(topY(x + rad * 0.5, z) - topY(x - rad * 0.5, z)) +
              Math.abs(topY(x, z + rad * 0.5) - topY(x, z - rad * 0.5));
            if (sl > rad * 0.45) continue;
            occupied.push([x, z, rad]);
            return [x, z];
          }
          return null;
        };
      if (!WILD && ARCH !== 'Sand cay') {
        const sp = place(6.5, 12, 26, cx, cz) || place(5, 0, R * 0.75);
        yield 0; // (finding the spot is one step, building it the next)
        LAB_T0 = performance.now();
        CUR.settle = SETTLE;
        if (sp) {
          const [x, z] = sp,
            y = topY(x, z),
            ry = Math.atan2(cz - z, cx - x);
          if (SETTLE === 'Fishing') {
            netRack(G, x - 2, topY(x - 2, z), z, ry, P, VR);
            const L = loc(x, y, z, ry + 1.2);
            for (let k = 0; k < 2; k++)
              limb(G, L(-2 + k * 4, -0.3, 0), L(-2 + k * 4, 1.9, 0), 0.07, 0.06, mul(P.wood, 0.8), 4);
            limb(G, L(-2.1, 1.8, 0), L(2.1, 1.8, 0), 0.04, 0.04, P.wood, 4);
            for (let k = 0; k < 9; k++) {
              const fx = -1.7 + k * 0.42;
              limb(G, L(fx, 1.78, 0), L(fx, 1.45, 0), 0.01, 0.01, col('#8a7a5a'), 3);
              blob(
                G,
                ...L(fx, 1.25, 0),
                0.07,
                0.24,
                0.03,
                mix(col('#9aa6ae'), col('#c9b48a'), VR() * 0.5),
                k,
                0.05
              );
            }
            for (let k = 0; k < 4; k++) {
              const p = L(-1.5 + (k % 2) * 0.9, 0, 2 + Math.floor(k / 2) * 0.9 + (k > 1 ? 0 : 0));
              G.frustum(
                p[0],
                p[1] - 0.05 + (k > 1 ? 0 : 0),
                p[2],
                0.42,
                0.36,
                0.6,
                8,
                mix(P.wood, col('#4a5a52'), 0.3)
              );
              for (let q = 0; q < 3; q++)
                G.frustum(p[0], p[1] + 0.1 + q * 0.18, p[2], 0.43, 0.43, 0.04, 8, mul(P.wood, 0.6));
            }
            rowBoat(G, ...L(1.5, 0.9, 2.5), ry + 1.2 + Math.PI, P, VR, 0);
            for (const s of [-1, 1])
              G.box(...L(1.5 + s * 0.9, -0.2, 2.5), 0.25, 0.95, 1.2, mul(P.wood, 0.75), ry + 1.2);
            LMSL.push({ x, z, r: 5, name: 'the fish racks', id: 'settle' });
          } else if (SETTLE === 'Farm') {
            const W2 = 6,
              D2 = 5,
              L = loc(x, y, z, ry),
              CR = [col('#d9b84a'), col('#8aa64a'), col('#c9a040')],
              cc = CR[Math.floor(VR() * 3)];
            for (let r2 = 0; r2 < 6; r2++) {
              if (performance.now() - LAB_T0 > 2) { yield 0; LAB_T0 = performance.now(); }
              const zz = -D2 + r2 * ((2 * D2) / 6) + 0.4;
              for (let q = 0; q < 6; q++) {
                const x0 = -W2 + q * ((2 * W2) / 6),
                  x1 = x0 + (2 * W2) / 6,
                  A = L(x0, 0, zz),
                  B2 = L(x1, 0, zz),
                  C = L(x1, 0, zz + 0.9),
                  D3 = L(x0, 0, zz + 0.9);
                const yy = p => [p[0], topY(p[0], p[2]) + 0.12, p[2]];
                G.quad(yy(A), yy(B2), yy(C), yy(D3), mul(cc, 0.95 + 0.1 * ((r2 + q) % 2)), [x, -99, z]);
              }
              for (let q = 0; q < 7; q++) {
                const p = L(-W2 + 0.6 + q * 1.75, 0, zz + 0.45);
                blob(G, p[0], topY(p[0], p[2]) + 0.3, p[2], 0.35, 0.35, 0.3, mul(cc, 1.1), q + r2, 0.15);
              }
            }
            const fp = [];
            for (let k = 0; k <= 24; k++) {
              const t = k / 24,
                per = t * 4,
                side = Math.floor(per),
                u = per - side,
                c4 = [
                  [-W2 - 0.8, -D2 - 0.8],
                  [W2 + 0.8, -D2 - 0.8],
                  [W2 + 0.8, D2 + 1.4],
                  [-W2 - 0.8, D2 + 1.4],
                  [-W2 - 0.8, -D2 - 0.8]
                ],
                a = c4[Math.min(side, 3)],
                b = c4[Math.min(side, 3) + 1],
                p = L(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u);
              fp.push([p[0], topY(p[0], p[2]), p[2]]);
            }
            fenceRun(G, fp, P, VR, 0);
            {
              const p = L(0, 0, 0.4),
                py = topY(p[0], p[2]);
              limb(G, [p[0], py - 0.3, p[2]], [p[0], py + 2.2, p[2]], 0.06, 0.06, P.wood, 4);
              limb(
                G,
                [p[0] - Math.cos(ry) * 0.9, py + 1.6, p[2] - Math.sin(ry) * 0.9],
                [p[0] + Math.cos(ry) * 0.9, py + 1.6, p[2] + Math.sin(ry) * 0.9],
                0.05,
                0.05,
                P.wood,
                4
              );
              blob(G, p[0], py + 1.45, p[2], 0.32, 0.42, 0.25, P.accent, 1, 0.1);
              blob(G, p[0], py + 2.15, p[2], 0.22, 0.22, 0.22, STRAW, 2, 0.1);
              G.frustum(p[0], py + 2.3, p[2], 0.45, 0.05, 0.32, 8, mul(P.wood, 0.7));
            }
            haystack(
              G,
              ...L(W2 + 3, 0, -2).map((v, i) =>
                i === 1 ? topY(L(W2 + 3, 0, -2)[0], L(W2 + 3, 0, -2)[2]) : v
              ),
              VR,
              undefined,
              P
            );
            LMSL.push({ x, z, r: 7, name: 'the fields', id: 'settle' });
          } else if (SETTLE === 'Orchard') {
            const L = loc(x, y, z, ry),
              FR = [col('#c8322a'), col('#e8a83a'), col('#a8c83a')],
              fc = FR[Math.floor(VR() * 3)];
            for (let i = 0; i < 3; i++)
              for (let j = 0; j < 3; j++) {
                const p = L(-4.5 + i * 4.5 + (VR() - 0.5) * 0.6, 0, -4 + j * 4 + (VR() - 0.5) * 0.6),
                  py = topY(p[0], p[2]);
                if (!inside(p[0], p[2], 1)) continue;
                roundTree(G, p[0], py, p[2], 0.55 + VR() * 0.15, P.leaf, col('#6b4a34'), VR, 1);
                for (let k = 0; k < 7; k++) {
                  const a = VR() * TAU,
                    rr = 0.6 + VR() * 0.5;
                  blob(
                    G,
                    p[0] + Math.cos(a) * rr,
                    py + 2.4 + VR() * 1.2,
                    p[2] + Math.sin(a) * rr,
                    0.12,
                    0.12,
                    0.12,
                    fc,
                    k,
                    0
                  );
                }
                for (let k = 0; k < 3; k++)
                  blob(
                    G,
                    p[0] + (VR() - 0.5) * 2,
                    py + 0.08,
                    p[2] + (VR() - 0.5) * 2,
                    0.1,
                    0.08,
                    0.1,
                    fc,
                    k,
                    0
                  );
              }
            for (let k = 0; k < 3; k++) {
              const p = L(6.5, 0, -1.5 + k * 1.1);
              barrel(G, p[0], topY(p[0], p[2]), p[2], P, VR);
            }
            {
              const p = L(6.5, 0, 2.4);
              crateStack(G, p[0], topY(p[0], p[2]), p[2], ry, P, VR);
            }
            LMSL.push({ x, z, r: 7, name: 'the orchard', id: 'settle' });
          } else if (SETTLE === 'Watch post') {
            const L = loc(x, y, z, ry),
              W = P.wood,
              H = 6.5;
            for (const sx of [-1, 1])
              for (const sz of [-1, 1]) {
                const b = L(sx * 1.3, 0, sz * 1.3),
                  by = topY(b[0], b[2]);
                limb(
                  G,
                  [b[0], by - 0.4, b[2]],
                  [b[0] - sx * 0.25 * Math.cos(ry) + sz * 0.25 * Math.sin(ry), y + H, b[2]],
                  0.12,
                  0.1,
                  mul(W, 0.85),
                  5
                );
              }
            G.box(...L(0, H, 0), 3.0, 0.2, 3.0, W, ry);
            for (const s of [
              [1.45, 0, 0.08, 3],
              [-1.45, 0, 0.08, 3],
              [0, 1.45, 3, 0.08],
              [0, -1.45, 3, 0.08]
            ])
              G.box(...L(s[0], H + 0.2, s[1]), s[2], 0.9, s[3], mul(W, 0.9), ry);
            for (const sx of [-1, 1])
              for (const sz of [-1, 1])
                limb(
                  G,
                  L(sx * 1.4, H + 0.2, sz * 1.4),
                  L(sx * 1.4, H + 2.3, sz * 1.4),
                  0.06,
                  0.06,
                  mul(W, 0.8),
                  4
                );
            G.frustum(...L(0, H + 2.2, 0), 2.4, 0.1, 1.2, 4, P.roof, { rot: ry + Math.PI / 4 });
            limb(G, L(1.0, -0.3, 1.9), L(1.0, H, 1.45), 0.05, 0.05, mul(W, 0.8), 4);
            limb(G, L(0.4, -0.3, 1.9), L(0.4, H, 1.45), 0.05, 0.05, mul(W, 0.8), 4);
            for (let k = 1; k < 12; k++) {
              if (performance.now() - LAB_T0 > 2) { yield 0; LAB_T0 = performance.now(); }
              const t = k / 12;
              limb(
                G,
                L(1.0, -0.3 + t * (H + 0.3), 1.9 - t * 0.45),
                L(0.4, -0.3 + t * (H + 0.3), 1.9 - t * 0.45),
                0.03,
                0.03,
                W,
                3
              );
            }
            limb(G, L(-1.2, H + 2.5, -1.2), L(-1.2, H + 5, -1.2), 0.04, 0.04, W, 4);
            const fp = L(-1.2, H + 4.9, -1.2);
            G.tri(
              fp,
              [fp[0], fp[1] - 0.7, fp[2]],
              [fp[0] + Math.cos(ry) * 1.5, fp[1] - 0.35, fp[2] + Math.sin(ry) * 1.5],
              P.accent,
              null
            );
            {
              const p = L(0, H + 0.9, 0);
              G.frustum(p[0], p[1], p[2], 0.32, 0.36, 0.32, 8, col('#6a6a6a'));
              G.box(p[0], p[1] + 0.3, p[2], 0.3, 0.4, 0.3, LAMPC, 0);
            }
            for (let k = 0; k < 14; k++) {
              const a = ry + Math.PI + (k - 7) * 0.12,
                p = [x + Math.cos(a) * 6, 0, z + Math.sin(a) * 6],
                py = topY(p[0], p[2]);
              if (!inside(p[0], p[2], 0.5)) continue;
              limb(
                G,
                [p[0], py - 0.4, p[2]],
                [p[0], py + 1.6 + 0.2 * (k % 2), p[2]],
                0.13,
                0.1,
                mul(W, 0.8 + 0.1 * (k % 3)),
                5
              );
              G.frustum(p[0], py + 1.6 + 0.2 * (k % 2), p[2], 0.13, 0.01, 0.35, 5, mul(W, 0.75));
            }
            LMSL.push({ x, z, r: 4, name: 'the watch post', id: 'settle' });
          }
        }
      }
      yield 0; // (what they live by, then the feature: two steps, not one long one)
      // the feature
      CUR.feature = FEATURE;
      if (FEATURE === 'Hot spring') {
        const sp = place(4, R * 0.15, R * 0.6);
        if (sp) {
          const [x, z] = sp,
            y = topY(x, z);
          for (let k = 0; k < 18; k++) {
            const a = (k / 18) * TAU,
              nw = SMALL && !(k % 2 && k % 3) && ISLE.springStone(HP, G, x + Math.cos(a) * 2.7, y - 0.25, z + Math.sin(a) * 2.3, 0.5 + 0.25 * isleDie(x, k, 2), P);
            rock(
              SMALL ? NUL : G,
              x + Math.cos(a) * 2.6,
              y - 0.1,
              z + Math.sin(a) * 2.2,
              0.5 + VR() * 0.3,
              0.35 + VR() * 0.25,
              0.5,
              mul(P.rock[1], 0.95 + VR() * 0.1),
              k,
              null,
              a
            );
          }
          const pool = new THREE.Mesh(
            new THREE.CircleGeometry(2.4, 20).rotateX(-Math.PI / 2),
            new THREE.MeshToonMaterial({ color: 0x5fb8b0, gradientMap: GM })
          );
          pool.scale.z = 0.85;
          pool.position.set(x, y + 0.12, z);
          root.add(pool);
          blob(G, x, y - 0.1, z, 2.5, 0.1, 2.1, col('#2f6f74'), 1, 0);
          for (let k = 0; k < 3; k++)
            anim.smoke.push({
              x: x + (VR() - 0.5) * 2,
              y: y + 0.3,
              z: z + (VR() - 0.5) * 1.6,
              p: [],
              big: 0.7
            });
          if (!WILD && !DECAY && !S.sunk && !S.murk && !S.ember && !S.rime && !S.doze) {
            bench(G, x + 3.8, topY(x + 3.8, z), z, Math.PI / 2, P);
          }
          LMSL.push({ x, z, r: 3, name: 'the hot spring', id: 'feature' });
        }
      } else if (FEATURE === 'Wreck') {
        let a = thc + Math.PI * (0.6 + VR() * 0.8),
          best = null;
        for (let t = 0; t < 30 && !best; t++) {
          const aa = a + (t % 2 ? 1 : -1) * t * 0.07;
          if (stZ(aa) > 0.05) continue;
          best = aa;
        }
        a = best === null ? a : best;
        const r = SOFT ? shR(a, 0.75) : waterR(a) + 1.5,
          x = PX(a, r),
          z = PZ(a, r),
          y = SOFT ? shY(a, 0.75) - 0.3 : -0.4,
          ry = BE(a) + Math.PI / 2 + 0.4,
          L = loc(x, y, z, ry),
          WD = mul(P.wood, 0.7);
        limb(G, L(0, 0.2, -5), L(0, 0.5, 5), 0.3, 0.25, WD, 6);
        for (let k = 0; k < 8; k++) {
          const zz = -4.4 + k * 1.2,
            br = k === 3 || k === 5;
          for (const s of [-1, 1]) {
            if (br && s > 0) continue;
            const h = 2.6 - Math.abs(zz) * 0.15;
            limb(G, L(0, 0.3, zz), L(s * 1.6, 0.9, zz), 0.12, 0.1, WD, 4);
            limb(G, L(s * 1.6, 0.9, zz), L(s * 1.9, h, zz + 0.2 * s), 0.1, 0.08, WD, 4);
          }
        }
        for (let k = 0; k < 4; k++) {
          const yy = 0.7 + k * 0.45;
          G.quad(
            L(-1.62 - k * 0.07, yy, -4.6),
            L(-1.62 - k * 0.07, yy, 1.0 - k * 0.6),
            L(-1.62 - k * 0.07, yy + 0.38, 1.0 - k * 0.6),
            L(-1.62 - k * 0.07, yy + 0.38, -4.6),
            mul(P.wood, 0.85 - k * 0.05),
            [x, y + 1, z]
          );
        }
        limb(G, L(0, 0.5, 1.0), L(0.6, 6.5, 2.2), 0.18, 0.12, WD, 6);
        limb(G, L(0.4, 4.5, 1.8), L(-1.6, 4.6, 1.5), 0.07, 0.07, WD, 4);
        for (let k = 0; k < 3; k++)
          barrel(G, ...L(2.5 + k * 0.6, 0.1 + (SOFT ? 0.25 : 0), -1 + k * 0.9), P, VR, true);
        LMSL.push({ x, z, r: 5, name: 'the wreck', id: 'feature' });
      } else if (FEATURE === 'Bird colony' && !SOFT) {
        const a0 = thc + Math.PI + (VR() - 0.5) * 1.5;
        for (let k = 0; k < 26; k++) {
          const a = a0 + (VR() - 0.5) * 0.9;
          if (stZ(a) > 0.05) continue;
          const r = rA(a) * (0.92 + VR() * 0.06),
            x = PX(a, r),
            z = PZ(a, r);
          critter(root, 'puffin', x, topY(x, z), z, BE(a) + Math.PI / 2 + (VR() - 0.5) * 2, VR);
        }
        for (let k = 0; k < 60; k++) {
          const a = a0 + (VR() - 0.5) * 1.0,
            r = rA(a) + 0.6 + VR() * 0.8,
            h = edgeY(a) * (0.25 + VR() * 0.7),
            x = PX(a, r),
            z = PZ(a, r);
          blob(G, x, h, z, 0.14, 0.1, 0.14, k % 3 ? CLOTH : col('#2a2a2e'), k, 0);
          blob(G, x, h - 0.45, z, 0.08, 0.4, 0.08, mix(CLOTH, P.rock[0], 0.3), k + 1, 0);
        }
        for (let i = 0; i < 10; i++) {
          const m = propBird(i % 3 ? { s: 1.2 } : { s: 1.2, col: 0x2a2a2e });
          m.userData.keep = true;
          root.add(m);
          anim.birds.push({
            m,
            cx: PX(a0, rA(a0) + 4),
            cz: PZ(a0, rA(a0) + 4),
            r: 5 + VR() * 10,
            a: VR() * TAU,
            sp: (VR() < 0.5 ? -1 : 1) * (0.3 + VR() * 0.4),
            h: edgeY(a0) * 0.6 + VR() * 8
          });
        }
        LMSL.push({
          x: PX(a0, rA(a0), 0.9),
          z: PZ(a0, rA(a0), 0.9),
          r: 6,
          name: 'the bird cliffs',
          id: 'feature'
        });
      }
    }

    yield 'three finds on every island, for';
    // ---- three finds on every island, for the game: one by the hero, one out on the rim, one somewhere quiet ----
    const FINDS = [];
    {
      const FR = rng(seed * 223 + 61),
        spot = (x, z, where) => {
          FINDS.push({ x, y: topY(x, z), z, where });
        };
      {
        const a = FR() * TAU,
          d = heroR + 1.5 + FR() * 2.5,
          x = HX + Math.cos(a) * d,
          z = HZ + Math.sin(a) * d;
        spot(x, z, 'hero');
      }
      for (let t = 0; t < 30; t++) {
        const a = FR() * TAU,
          r = rA(a) * 0.9,
          x = PX(a, r),
          z = PZ(a, r);
        if (Math.abs(wrapA(a - stTopA)) < 0.5 || tierK(x, z) > 0.05) continue;
        spot(x, z, 'rim');
        break;
      }
      for (let t = 0; t < 40; t++) {
        const a = FR() * TAU,
          r = rA(a) * (0.25 + FR() * 0.45),
          x = PX(a, r),
          z = PZ(a, r);
        if (
          (!S.sunk && !S.murk && !S.ember && !S.rime && !S.doze && occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 1)) ||
          nearPath(x, z, 4) ||
          tierK(x, z) > 0.05
        )
          continue;
        spot(x, z, 'quiet');
        break;
      }
    }

    yield 'a waterfall off the plateau, fed';
    // ---- a waterfall off the plateau, fed by a spring pool ----
    const fr = rng(seed * 43 + 10),
      wantFalls = !SOFT && (S.falls === 'On' || (S.falls === 'Auto' && fr() < 0.6));
    if (wantFalls) {
      let aw = thc + (fr() < 0.5 ? 1 : -1) * (Math.PI / 2 + fr() * 0.4);
      if (Math.abs(wrapA(aw - tha)) < 0.7) aw = thc - (aw - thc);
      const rw = rA(aw),
        ey = edgeY(aw);
      const px = PX(aw, rw, 0.72),
        pz = PZ(aw, rw, 0.72),
        py = topY(px, pz);
      const WMAT = new THREE.ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uDk: { value: 0 },
          uA: { value: new THREE.Color('#79bfd6') },
          uB: { value: new THREE.Color('#ffffff') },
          fogColor: { value: new THREE.Color() },
          fogNear: { value: 1 },
          fogFar: { value: 2000 },
          fogDensity: { value: 0 }
        },
        fog: true,
        side: THREE.DoubleSide,
        // aF: how far the water has come (metres), how steeply it falls here (0 lies flat, 1 drops)
        vertexShader: `attribute vec2 aF; varying vec2 vF; varying vec2 vUv;
      #include <fog_pars_vertex>
      void main(){ vUv=uv; vF=aF;
      #include <begin_vertex>
      #include <project_vertex>
      #include <fog_vertex>
      }`,
        fragmentShader: `uniform float uT; uniform float uDk; uniform vec3 uA; uniform vec3 uB; varying vec2 vF; varying vec2 vUv;
      #include <fog_pars_fragment>
      void main(){ // strands of water side by side, each falling at its own pace, torn at the edges
        float x=vUv.x*7.0+0.35*sin(vF.x*0.8-uT*1.5), k=floor(x), f=x-k, st=0.0;
        for(int i=0;i<2;i++){ float q=k+float(i), h=fract(sin(q*12.9898)*43758.5453), s=fract(vF.x*(0.09+0.06*h)-uT*(0.7+0.5*h)*mix(0.35,1.0,vF.y)+h*7.0); st+=smoothstep(0.0,0.2,s)*smoothstep(0.75,0.3,s)*(i==0?1.0-smoothstep(0.25,0.75,f):smoothstep(0.25,0.75,f)); }
        float ed=abs(vUv.x-0.5)*2.0, rag=0.80+0.10*sin(vF.x*1.7-uT*6.0*vF.y)+0.07*sin(vF.x*4.1-uT*9.0*vF.y+2.0);
        if(ed>rag&&vF.y>0.3) discard;
        vec3 c=mix(uA,uB,clamp(st*(0.30+0.55*vF.y)+smoothstep(rag-0.22,rag,ed)*0.45*vF.y,0.0,1.0));
        gl_FragColor=vec4(c*mix(vec3(1.0),vec3(0.26,0.33,0.50),uDk),1.0);
      #include <colorspace_fragment>
      #include <fog_fragment>
      }`
      });
      anim.falls.push(WMAT);
      // stream from pool to edge, then the curtain over the lip and down to the sea
      const pts = [];
      for (let t = 0; t <= 1.0001; t += 0.1) {
        const r = lerp(rw * 0.72, rw * 0.985, t),
          x = PX(aw, r),
          z = PZ(aw, r);
        pts.push([x, topY(x, z) + 0.12, z]);
      }
      const ox = Math.cos(BE(aw)),
        oz = Math.sin(BE(aw)),
        fx0 = SH ? PX(aw, rw) - ox * rw : 0, // (it falls in a straight line, square to the coast)
        fz0 = SH ? PZ(aw, rw) - oz * rw : 0;
      const nx = -oz,
        nz = ox;
      // the rock under the water, as it really stands: how far out is it, at every height of this strip of cliff?
      const near = [],
        q = GR.p;
      for (let i = 0; i < q.length; i += 9) {
        const U = [0, 3, 6].map(d => (q[i + d] - fx0) * nx + (q[i + d + 2] - fz0) * nz),
          V = [0, 3, 6].map(d => (q[i + d] - fx0) * ox + (q[i + d + 2] - fz0) * oz);
        if (Math.min(...U) > 1.2 || Math.max(...U) < -1.2 || Math.max(...V) < rw * 0.6) continue;
        near.push([U, V, [q[i + 1], q[i + 4], q[i + 7]]]);
      }
      const face = y => {
        let m = 0;
        for (const u of [-1, 0, 1])
          for (const [U, V, Y] of near) {
            const d = (U[1] - U[0]) * (Y[2] - Y[0]) - (U[2] - U[0]) * (Y[1] - Y[0]);
            if (Math.abs(d) < 1e-6) continue;
            const b = ((u - U[0]) * (Y[2] - Y[0]) - (U[2] - U[0]) * (y - Y[0])) / d,
              c = ((U[1] - U[0]) * (y - Y[0]) - (u - U[0]) * (Y[1] - Y[0])) / d;
            if (b < 0 || c < 0 || b + c > 1) continue;
            m = Math.max(m, V[0] + b * (V[1] - V[0]) + c * (V[2] - V[0]));
          }
        return m || rw;
      };
      // over the lip, down the face, out over every ledge it meets and down again
      const spl = [];
      let rf = Math.max(rw + 1.5, face(ey - 1.2) + 0.3);
      pts.push([fx0 + ox * (rw + 0.9), ey + 0.02, fz0 + oz * (rw + 0.9)], [fx0 + ox * rf, ey - 0.45, fz0 + oz * rf]);
      for (let y = ey - 1; y > 0.1; y -= 0.4) {
        const f = face(y) + 0.28;
        if (f > rf + 0.45) {
          pts.push([fx0 + ox * (rf + 0.1), y + 0.34, fz0 + oz * (rf + 0.1)], [fx0 + ox * f, y + 0.26, fz0 + oz * f]);
          spl.push([rf + 0.3, y + 0.4]);
          rf = f + 0.05;
        } else rf = Math.max(rf, f);
        pts.push([fx0 + ox * rf, y, fz0 + oz * rf]);
      }
      pts.push([fx0 + ox * (rf + 0.1), 0.05, fz0 + oz * (rf + 0.1)]);
      const pos = [],
        uv = [],
        aF = [],
        idx = [];
      let run = 0;
      pts.forEach((p, i) => {
        const o = pts[Math.max(0, i - 1)],
          n = pts[Math.min(pts.length - 1, i + 1)],
          hr = Math.hypot(n[0] - o[0], n[2] - o[2]),
          st = clamp(Math.abs(n[1] - o[1]) / (hr + Math.abs(n[1] - o[1]) + 0.001), 0, 1),
          w = i < 11 ? 0.95 : lerp(1.75, 1.2, smooth(0.3, 0.9, st)) + 0.02 * (i - 11);
        run += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
        pos.push(p[0] + nx * w, p[1], p[2] + nz * w, p[0] - nx * w, p[1], p[2] - nz * w);
        uv.push(0, 0, 1, 0);
        aF.push(run, smooth(0.35, 0.8, st), run, smooth(0.35, 0.8, st));
        if (i) {
          const a = (i - 1) * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      });
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      fg.setAttribute('aF', new THREE.Float32BufferAttribute(aF, 2));
      fg.setIndex(idx);
      // white water where it lands on a ledge, wet stones on either side
      const FOAMC = col('#eef7f8');
      spl.forEach(([r, y], i) => {
        for (let k = 0; k < 5; k++) {
          const u = (k - 2) * 0.62 + 0.2 * Math.sin(k * 7 + i);
          blob(G, fx0 + ox * (r + 0.15) + nx * u, y + 0.02, fz0 + oz * (r + 0.15) + nz * u, 0.42, 0.26, 0.42, FOAMC, k + i * 7, 0.25);
        }
        for (const sd of [-1, 1]) blob(G, fx0 + ox * (r + 0.7) + nx * 2.3 * sd, y + 0.05, fz0 + oz * (r + 0.7) + nz * 2.3 * sd, 0.6, 0.45, 0.55, mul(P.rock[2], 0.85), i * 3 + sd, 0.2);
      });
      root.add(new THREE.Mesh(fg, WMAT));
      // the pool, ringed with stones; spray where it lands
      const pool = new THREE.Mesh(
        new THREE.CircleGeometry(2.6, 18).rotateX(-Math.PI / 2),
        new THREE.MeshToonMaterial({ color: 0x6cc3d2, gradientMap: GM })
      );
      pool.position.set(px, py + 0.1, pz);
      root.add(pool);
      LMSL.push({ x: px, z: pz, r: 3, name: 'the spring pool', id: 'pool' });
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        blob(
          G,
          px + Math.cos(a) * 2.8,
          py + 0.15,
          pz + Math.sin(a) * 2.8,
          0.6,
          0.4,
          0.6,
          mul(STONE, 0.9),
          k + seed,
          0.2
        );
      }
      const fx = fx0 + ox * (rf + 0.4),
        fz = fz0 + oz * (rf + 0.4);
      for (let k = 0; k < 7; k++) {
        const m = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1, 1),
          new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GM, transparent: true, opacity: 0.85 })
        );
        m.position.set(fx, 0.3, fz);
        root.add(m);
        anim.foam.push({ m, x: fx, z: fz, k: k / 7 });
      }
    }

    yield 'sea stacks: small mesas off the ';
    // ---- sea stacks: small mesas off the far shore, a cluster that frames the island ----
    {
      const sr3 = rng(seed * 47 + 11);
      for (let s = 0; s < (ARCH === 'Island cluster' ? 0 : S.stacks); s++) {
        const a = thc + Math.PI + (sr3() - 0.5) * 2.6,
          d = rA(a) + 10 + sr3() * 26,
          at2 = SP && S.part.stackAt && S.part.stackAt[s], // (a part of a large island may say where one stands: [x, z] from the middle of the island)
          cx2 = at2 ? at2[0] - SP.ox : PX(a, d),
          cz2 = at2 ? at2[1] - SP.oz : PZ(a, d),
          rr = 3 + sr3() * 5,
          hh = Hh * (SOFT ? 0.15 + sr3() * 0.2 : 0.35 + sr3() * 0.5),
          n = 10 + Math.round(rr * 2);
        if (SH && !at2 && !SH.open(cx2, cz2, rr)) continue;
        STK.push([cx2, cz2, rr * 1.1, hh]);
        seaStack(
          G,
          cx2,
          cz2,
          rr,
          hh,
          P,
          // (a stack that stands close to its cliff has the colours of the cliff: with a wet foot as dark as elsewhere it was a pale lump on a black post)
          SP && S.part.stackAt ? k => (k === 0 ? mul(P.rock[1], 0.8) : mix(P.rock[1], P.rock[2], 0.4)) : k => (k === 0 ? mul(P.rock[2], 0.5) : k === 1 ? P.rock[1] : P.rock[0]),
          sr3,
          (() => {
            const v = s === 0 && S.stacks > 1 && sr3() < 0.45 ? 2 : sr3() < 0.35 ? 1 : 0;
            if (v === 2) archN++;
            return v;
          })()
        );
      }
    }
    if (SH && SH.F.tail) {
      // (the tail of a ridge: stacks one behind the other, each lower than the last)
      const st = rng(seed * 241 + 71);
      for (const [x, z, rr, hh] of SH.F.tail) {
        STK.push([x, z, rr * 1.1, hh]);
        seaStack(G, x, z, rr, hh, P, k => (k === 0 ? mul(P.rock[2], 0.5) : k === 1 ? P.rock[1] : P.rock[0]), st, 0);
      }
    }
    yield 'island cluster: satellite islets';
    // ---- island cluster: satellite islets round the main island, each with something on it, joined by rope bridges ----
    if (ARCH === 'Island cluster') {
      const cl = rng(seed * 167 + 37),
        nS = 3 + Math.floor(cl() * 2),
        used = [];
      for (let s = 0; s < nS; s++) {
        let a = 0,
          ok = false;
        for (let t = 0; t < 60; t++) {
          a = cl() * TAU;
          if (Math.abs(wrapA(a - thc)) < 0.9) continue;
          if (used.some(u => Math.abs(wrapA(u - a)) < 1.05)) continue;
          ok = true;
          break;
        }
        if (!ok) continue;
        used.push(a);
        const rs = 7 + cl() * 6,
          d = rA(a) + rs + 9 + cl() * 9,
          cx = Math.cos(a) * d,
          cz = Math.sin(a) * d,
          h = Math.max(3, edgeY(a) * (0.55 + cl() * 0.3)),
          n = 16,
          pts = [];
        for (let i = 0; i < n; i++) {
          const b = (i / n) * TAU,
            w = rs * (0.85 + cl() * 0.3);
          pts.push([cx + Math.cos(b) * w, cz + Math.sin(b) * w]);
        }
        STK.push([cx, cz, rs, h]);
        const bands = [-6, 0.6, h * 0.3, h * 0.55, h * 0.8, h - 0.4],
          SCB = [1.16, 1.02, 0.8, 0.86, 0.98, 1.04],
          jt = pts.map(() => bands.map(() => (cl() - 0.5) * 0.1));
        for (let i = 0; i < n; i++) {
          const p0 = pts[i],
            p1 = pts[(i + 1) % n];
          for (let k = 0; k < 5; k++) {
            const c = mul(k === 0 ? mul(P.rock[2], 0.6) : P.rock[k < 3 ? 1 : 0], 0.9 + cl() * 0.15),
              Q = (p, j, i2) => [cx + (p[0] - cx) * (SCB[j] + jt[i2 % n][j]), bands[j], cz + (p[1] - cz) * (SCB[j] + jt[i2 % n][j])];
            GR.quad(Q(p0, k, i), Q(p1, k, i + 1), Q(p1, k + 1, i + 1), Q(p0, k + 1, i), c, [
              cx,
              (bands[k] + bands[k + 1]) / 2,
              cz
            ]);
          }
          const e0 = [cx + (p0[0] - cx) * 1.1, h, cz + (p0[1] - cz) * 1.1],
            e1 = [cx + (p1[0] - cx) * 1.1, h, cz + (p1[1] - cz) * 1.1];
          G.tri([cx, h + 0.3, cz], e0, e1, mul(P.grass[0], 0.97 + cl() * 0.05), [cx, -99, cz]);
          G.quad(
            e0,
            e1,
            [e1[0] - (e1[0] - cx) * 0.05, h - 0.9, e1[2] - (e1[2] - cz) * 0.05],
            [e0[0] - (e0[0] - cx) * 0.05, h - 0.9, e0[2] - (e0[2] - cz) * 0.05],
            mul(P.grass[1], 0.8),
            [cx, h, cz]
          );
          G.quad(
            [cx + (p0[0] - cx) * 1.18, 0.12, cz + (p0[1] - cz) * 1.18],
            [cx + (p1[0] - cx) * 1.18, 0.12, cz + (p1[1] - cz) * 1.18],
            [cx + (p1[0] - cx) * 1.3, 0.12, cz + (p1[1] - cz) * 1.3],
            [cx + (p0[0] - cx) * 1.3, 0.12, cz + (p0[1] - cz) * 1.3],
            col('#f4f6f4'),
            null
          );
        }
        const kind = WILD && (s % 4 === 0 || s % 4 === 2) ? 1 : DECAY && s % 4 === 3 ? 1 : s % 4,
          ry = Math.atan2(-(0 - cx), 0 - cz);
        if (kind === 0) {
          const ch = house(G, cx, h + 0.3, cz, 4.2, 3.6, 2.6, ry, P.wall, P.roof, P.wood, {
            accent: P.accent,
            rg: cl
          });
          anim.smoke.push({ x: ch[0], y: ch[1], z: ch[2], p: [] });
          roundTree(G, cx + rs * 0.5, h + 0.3, cz - rs * 0.3, 0.9, P.leaf, BARK, cl);
          washLine(G, cx - rs * 0.4, h + 0.3, cz + rs * 0.3, ry, P, cl);
        } else if (kind === 1) {
          for (let k = 0; k < 5; k++) {
            const b = cl() * TAU,
              r2 = cl() * rs * 0.6;
            (cl() < 0.5 ? pineTree : roundTree)(
              G,
              cx + Math.cos(b) * r2,
              h + 0.3,
              cz + Math.sin(b) * r2,
              0.8 + cl() * 0.5,
              P.leaf,
              BARK,
              cl
            );
          }
          bush(G, cx + rs * 0.5, h + 0.3, cz, 1, P, cl, 1);
        } else if (kind === 2) {
          for (let k = 0; k < 4; k++)
            G.frustum(
              cx,
              h + 0.2 + k * 2.4,
              cz,
              2.0 - k * 0.3,
              1.7 - k * 0.3,
              2.4,
              12,
              k % 2 ? P.accent : CLOTH
            );
          G.frustum(cx, h + 9.8, cz, 1.2, 1.2, 1.3, 10, LAMPC);
          G.frustum(cx, h + 11.1, cz, 1.6, 0.05, 1.4, 10, INK);
        } else {
          for (let k = 0; k < 5; k++) {
            const b = cl() * TAU,
              r2 = cl() * rs * 0.55;
            sheep(G, cx + Math.cos(b) * r2, h + 0.3, cz + Math.sin(b) * r2, cl() * TAU, cl);
          }
          person(G, cx + rs * 0.3, h + 0.3, cz, cl() * TAU, col('#7a5a3a'), cl);
          haystack(G, cx - rs * 0.4, h + 0.3, cz, cl, 0, P);
        }
        // the rope bridge: planks hanging in a curve, rope rails, posts at each end
        const A0 = [Math.cos(a) * rA(a) * 0.97, edgeY(a) - 0.1, Math.sin(a) * rA(a) * 0.97],
          B0 = [cx - Math.cos(a) * rs * 0.95, h + 0.25, cz - Math.sin(a) * rs * 0.95],
          L = Math.hypot(B0[0] - A0[0], B0[2] - A0[2]),
          nP = Math.ceil(L / 0.55),
          tg = a + Math.PI / 2,
          tcx = Math.cos(tg),
          tcz = Math.sin(tg),
          sag = Math.min(2.2, L * 0.08);
        for (let k = 0; k <= nP; k++) {
          const t = k / nP,
            p = lp3(A0, B0, t);
          p[1] -= Math.sin(t * Math.PI) * sag;
          G.box(p[0], p[1] - 0.08, p[2], 1.5, 0.08, 0.38, mul(P.wood, 0.85 + (k % 3) * 0.08), tg);
        }
        for (const sd of [-1, 1]) {
          let prev = null;
          for (let k = 0; k <= 12; k++) {
            const t = k / 12,
              p = lp3(A0, B0, t);
            p[1] += 1.0 - Math.sin(t * Math.PI) * sag * 0.85;
            p[0] += tcx * 0.8 * sd;
            p[2] += tcz * 0.8 * sd;
            if (prev) limb(G, prev, p, 0.03, 0.03, ROPEC(), 3);
            prev = p;
          }
          for (const E of [A0, B0])
            limb(
              G,
              [E[0] + tcx * 0.8 * sd, E[1] - 0.5, E[2] + tcz * 0.8 * sd],
              [E[0] + tcx * 0.8 * sd, E[1] + 1.3, E[2] + tcz * 0.8 * sd],
              0.09,
              0.08,
              P.wood,
              4
            );
        }
      }
    }
    // crags: teeth of rock breaking out of the hills, and a few standing in the surf under the cliffs
    if (RLF && ARCH !== 'Sand cay') {
      const cg = rng(seed * 211 + 47);
      for (let k = 0, n = 0; k < 90 && n < (SOFT ? 7 : ARCH === 'Volcano' ? 9 : 5); k++) {
        if (performance.now() - LAB_T0 > 2) {
          yield 0;
          LAB_T0 = performance.now();
        }
        const a = cg() * TAU,
          u = ARCH === 'Volcano' ? 0.3 + cg() * 0.38 : 0.3 + cg() * 0.52,
          r = rA(a) * u,
          x = PX(a, r),
          z = PZ(a, r);
        if (ARCH !== 'Volcano' && (occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 2.5) || nearPath(x, z, 3.5))) continue;
        const s = 1.3 + cg() * 1.5;
        crag(GR, x, topY(x, z), z, s, s * (1.1 + cg() * 1.3), cg);
        for (let q = 0; q < 2; q++) {
          const b = cg() * TAU,
            d = s * (1.1 + cg() * 0.5),
            sx = x + Math.cos(b) * d,
            sz = z + Math.sin(b) * d;
          crag(GR, sx, topY(sx, sz), sz, s * (0.4 + cg() * 0.25), s * (0.45 + cg() * 0.5), cg);
        }
        occupied.push([x, z, s + 1.5]);
        n++;
      }
      if (!SOFT)
        for (let k = 0; k < Math.round(R * 0.32); k++) {
          const a = cg() * TAU;
          if (bMask(a) < 0.9 || (SP && !SP.cliff(a))) continue;
          const s = 0.9 + cg() * 1.9,
            r = rA(a) + 1.2 + Math.max(0, macro(a, 0)) + baseOut(a) + s * (0.3 + cg());
          crag(GR, PX(a, r), -0.3, PZ(a, r), s, s * (0.7 + cg() * 1.2), cg);
        }
    }
    // ---- the small landmarks (landmark-parts.js): on what is left over, with none of the island's dice ----
    // ---- water inside the island (play/inside.js): the gate at the mouth of the gorge, and what waits at its end ----
    if (GOR && typeof insideOn === 'function') {
      yield 'inside the island';
      insideOn({ name: S.isle, R, rA, r0: a => r0(a) - cove * R * 0.4 * notch(a), topY, edgeY, seed, P, G, GR, thc, GOR, stacks: STK, lms: LMSL });
    }
    if (SMALL && typeof marksOn === 'function' && isleGeo('mark wreck')) {
      yield 'the small landmarks';
      yield* marksOn({
        name: S.isle, R, rA, topY, edgeY, seed, P, G, WG, thc, SH, PX, PZ, AN, RD, BE, like: S.marks, pin: SP && S.part.pin && Object.fromEntries(Object.entries(S.part.pin).map(([k, q]) => [k, [q[0] - SP.ox, q[1] - SP.oz]])), gorge: GOR && gorge, wrap: wrapA, LG: () => LG || (LG = new Geo()), lms: LMSL, stacks: STK, occupied,
        smoke: { push: q => anim.smoke.push({ x: q[0], y: q[1], z: q[2], p: [], big: true }) },
        all: [G, DGEO, FOLKG, GR].filter(q => q && q.p.length),
        path: nearPath,
        stone: wet => cool(mix(P.rock[1], P.rock[0], 0.45), wet ? 1.1 : 1.2),
        sand: (x, z) => {
          const a = AN(x, z), r = RD(x, z), ra = rA(a);
          if (SOFT) return r > shR(a, 0) && r < shR(a, 1) ? shY(a, clamp((r - shR(a, 0)) / (shR(a, 1) - shR(a, 0)), 0, 1)) : null;
          if (SOFTA(a) > 0.1) return r > sbR(a, 0) && r < sbR(a, 1) ? sbY(a, clamp((r - sbR(a, 0)) / (sbR(a, 1) - sbR(a, 0)), 0, 1)) : null;
            if (cove > 0.08 && notch(a) > 0.1 && r > ra - 0.6) return r < beachR(a) ? beachY(a, clamp((r - ra + 0.6) / (beachR(a) - ra + 0.6), 0, 1)) : null;
          return null;
        },
        // (how far out a hole in the cliff has to stand. Not at the stair, in the cove or behind the waterfall)
        wall: a => (SOFT || (SP && (!SP.cliff(a) || SP.k(a) < 0.9)) || stZ(a) > 0.01 || notch(a) > 0.05 || (aw0 !== null && Math.abs(wrapA(a - aw0)) * rA(a) < 9) ? 0 : Math.max(rA(a), rA(a - 2.4 / R), rA(a + 2.4 / R)) + Math.max(0, macro(a, 0.5)) + baseOut(a) + 0.9)
      });
    }
    yield 'the island in one piece';
    root.add(yield* G.meshGen());
    if (SP && SP.big.S.stains) { yield* bigStain(SP.big, GR, SP.ox, SP.oz); yield* bigStain(SP.big, G, SP.ox, SP.oz); }
    if (GR.p.length) root.add(yield* GR.meshGen(MATR));

    yield 'foam round the shore: a steady w';
    // ---- foam round the shore: a steady white line and rings that roll out from it ----
    const foamR = a =>
      SOFT || SOFTA(a) > 0.25 || (notch(a) > 0.12 && cove > 0.08)
        ? waterR(a) + 0.4
        : rA(a) + 1.4 + batter(a, 0) + 0.5 + baseOut(a) + Math.max(0, macro(a, 0));
    const FN = M,
      fpos = new Float32Array((FN + 1) * 2 * 3 * 3);
    for (let ring = 0; ring < 3; ring++) {
      const g = new THREE.BufferGeometry(),
        P2 = new Float32Array((FN + 1) * 2 * 3),
        idx = [];
      for (let i = 0; i < FN; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      g.setAttribute('position', new THREE.BufferAttribute(P2, 3));
      g.setIndex(idx);
      const m = new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })
      );
      m.renderOrder = 2;
      root.add(m);
      anim.foam.push({ ring, m, P2, fr: Array.from({ length: FN + 1 }, (_, i) => foamR(A(i))), sh: SH ? Array.from({ length: FN + 1 }, (_, i) => [PX(A(i), R), PZ(A(i), R), Math.cos(BE(A(i))), Math.sin(BE(A(i))), R, CUT(A(i))]) : null });
    }

    yield 'gulls over the hero ----';
    // ---- gulls over the hero ----
    for (let i = 0; i < 6; i++) {
      const m = propBird({ s: 1.2 });
      m.userData.keep = true;
      root.add(m);
      anim.birds.push({
        m,
        a: i * 1.1,
        r: 12 + i * 3,
        h: HY + 16 + i * 2.5,
        sp: (i % 2 ? 1 : -1) * (0.25 + i * 0.03),
        cx: HX,
        cz: HZ
      });
    }
    if (DECAY || WILD) anim.smoke = anim.smoke.filter(s => s.big);
    for (const s of anim.smoke) {
      for (let k = 0; k < 6; k++) {
        const m = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1, 1),
          new THREE.MeshToonMaterial({ color: 0xe8e4dc, gradientMap: GM, transparent: true, opacity: 0 })
        );
        root.add(m);
        s.p.push({ m, k: k / 6 });
      }
    }

    yield 'ground cover: grass tufts, wildf';
    // ---- ground cover: grass tufts, wildflower patches, pebbles and clover, so the top is a place to walk and not a green sheet ----
    {
      const cr = rng(seed * 61 + 7),
        up = new THREE.Vector3(0, 1, 0),
        Q = new THREE.Quaternion(),
        E = new THREE.Euler(),
        Mx = new THREE.Matrix4(),
        V = new THREE.Vector3(),
        Sc = new THREE.Vector3(),
        cc = new THREE.Color();
      const blades = (n, h, w) => {
        const p = [],
          c = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + Math.random() * 0.6,
            r = 0.08 + Math.random() * 0.1,
            bx = Math.cos(a) * r,
            bz = Math.sin(a) * r,
            hh = h * (0.6 + Math.random() * 0.6),
            lean = 0.25 + Math.random() * 0.3,
            tx = bx + Math.cos(a) * lean * hh,
            tz = bz + Math.sin(a) * lean * hh,
            px = -Math.sin(a) * w,
            pz = Math.cos(a) * w;
          p.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, tx, hh, tz);
          c.push(0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 1.15, 1.15, 1.15);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
        g.computeVertexNormals();
        return g;
      };
      const IM = (geo, n, vc) => {
        const m = new THREE.InstancedMesh(
          geo,
          new THREE.MeshToonMaterial({ gradientMap: GM, vertexColors: !!vc, side: THREE.DoubleSide }),
          n
        );
        m.count = 0;
        m.receiveShadow = true;
        root.add(m);
        return m;
      };
      const put = (m, x, y, z, s, ry, c, sx) => {
        if (m.count >= m.instanceMatrix.count) return;
        E.set(0, ry, 0);
        Q.setFromEuler(E);
        Mx.compose(V.set(x, y, z), Q, Sc.set(s * (sx || 1), s, s));
        m.setMatrixAt(m.count, Mx);
        m.setColorAt(m.count, cc.setRGB(c[0], c[1], c[2]));
        m.count++;
      };
      const area = SH ? SH.area : Math.PI * R * R,
        nT = Math.min(3200, Math.round(area * (WILD ? 0.5 : 0.32))),
        tuft = IM(blades(6, 0.62, 0.07), nT, true),
        tall = IM(blades(9, 1.25, 0.06), Math.round(nT * 0.25), true);
      // (flowers and pebbles are tiny: a handful of facets each is plenty)
      const fl = IM(new THREE.SphereGeometry(0.1, 5, 3).scale(1.2, 0.6, 1.2), 1400),
        peb = IM(new THREE.OctahedronGeometry(0.22, 0).scale(1, 0.7, 1), 500),
        clov = IM(new THREE.CircleGeometry(0.5, 7).rotateX(-Math.PI / 2), 700);
      const FLC =
          CHARACTER === 'Heath'
            ? [col('#9a6ab0'), col('#b88ac8'), col('#7a4a8a'), col('#c8a0d8')]
            : CHARACTER === 'Blossom'
              ? [col('#f2b8c8'), col('#f7d8e0'), col('#ffffff'), col('#e88aa8')]
              : CHARACTER === 'Autumn'
                ? [col('#e6b33a'), col('#d9822b'), col('#b84a26'), col('#f6f1e4')]
                : [
                    col('#f6f1e4'),
                    col('#f2d24a'),
                    col('#e88aa8'),
                    col('#9f8ee0'),
                    col('#f39a4a'),
                    col('#ffffff')
                  ],
        dry = col('#c9b46a');
      const slope = (x, z) =>
        Math.hypot(topY(x + 0.6, z) - topY(x - 0.6, z), topY(x, z + 0.6) - topY(x, z - 0.6)) / 1.2;
      const ok = (x, z, pad) => {
        const a = AN(x, z),
          r = RD(x, z);
        if (SP ? SP.dc(x, z) < 3.5 || SH.d(x, z) < 0 || sandy(x, z) : r > rA(a) * 0.95) return false;
        if (occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] * 0.8)) return false;
        if (pathPts.length && nearPath(x, z, pad)) return false;
        if (ARCH === 'Volcano' && r < rA(a) * 0.6) return false;
        return true;
      };
      const gc = (x, z) => {
        const n1 = fbm(x * 0.028, z * 0.028, seed + 11),
          n2 = fbm(x * 0.06 + 9, z * 0.06, seed + 12);
        let c = mix(P.grass[1], P.grass[0], smooth(-0.18, 0.06, n1));
        c = mix(c, P.grass[2], smooth(0.22, 0.38, n2) * 0.85);
        if (DECAY) c = mix(c, dry, 0.35);
        if (ARCH === 'Sand cay') c = mix(c, col('#b9b878'), 0.4);
        return c;
      };
      for (let k = 0; k < nT * 3 && tuft.count < nT; k++) {
        if ((k & 255) === 0) {
          yield 0;
        }
        const a = cr() * TAU,
          r = Math.sqrt(cr()) * R * 1.05,
          x = PX(a, r),
          z = PZ(a, r);
        if (!ok(x, z, 1.2)) continue;
        const sl = slope(x, z);
        if (sl > 1.2) continue;
        const clump = fbm(x * 0.09, z * 0.09, seed + 71);
        if (cr() > 0.35 + clump * 1.1) continue;
        const y = topY(x, z) - 0.06,
          c = mul(gc(x, z), 0.9 + cr() * 0.25),
          big = clump > 0.25 && cr() < 0.35;
        if (big) put(tall, x, y, z, 0.8 + cr() * 0.5, cr() * TAU, mix(c, col('#d8d08a'), 0.2 + cr() * 0.25));
        else put(tuft, x, y, z, 0.7 + cr() * 0.7, cr() * TAU, c);
      }
      // wildflowers in drifts, thicker on wild islands, by walls and under trees
      for (
        let p = 0;
        p < (WILD ? 14 : 8) * (CHARACTER === 'Heath' ? 3 : CHARACTER === 'Blossom' ? 2 : 1);
        p++
      ) {
        if ((p & 3) === 0) {
          yield 0;
        }
        const a = cr() * TAU,
          r = Math.sqrt(cr()) * R * 0.85,
          px = PX(a, r),
          pz = PZ(a, r),
          fc = FLC[Math.floor(cr() * FLC.length)],
          fc2 = FLC[Math.floor(cr() * FLC.length)],
          pr = 3 + cr() * 6;
        for (let k = 0; k < 70; k++) {
          const q = cr() * TAU,
            d = Math.pow(cr(), 0.7) * pr,
            x = px + Math.cos(q) * d,
            z = pz + Math.sin(q) * d;
          if (!ok(x, z, 0.8) || slope(x, z) > 1) continue;
          const y = topY(x, z),
            c = cr() < 0.75 ? fc : fc2;
          put(fl, x, y + 0.32 + cr() * 0.2, z, 0.8 + cr() * 0.6, 0, c);
          if (cr() < 0.6) put(tuft, x, y - 0.05, z, 0.5, cr() * TAU, mul(gc(x, z), 1.05));
        }
      }
      // clover and darker grass rings, where the turf is soft
      for (let k = 0; k < 1400 && clov.count < 700; k++) {
        if ((k & 255) === 0) {
          yield 0;
        }
        const a = cr() * TAU,
          r = Math.sqrt(cr()) * R,
          x = PX(a, r),
          z = PZ(a, r);
        if (!ok(x, z, 0.6) || slope(x, z) > 0.8) continue;
        if (fbm(x * 0.05, z * 0.05, seed + 81) < 0.1) continue;
        const nx = topY(x + 0.5, z) - topY(x - 0.5, z),
          nz = topY(x, z + 0.5) - topY(x, z - 0.5),
          y = topY(x, z) + 0.03;
        E.set(Math.atan(nz), 0, -Math.atan(nx));
        Q.setFromEuler(E);
        Mx.compose(V.set(x, y, z), Q, Sc.setScalar(0.5 + cr() * 0.8));
        clov.setMatrixAt(clov.count, Mx);
        clov.setColorAt(clov.count, cc.setRGB(...mul(gc(x, z), cr() < 0.6 ? 0.86 : 1.05)));
        clov.count++;
      }
      // pebbles: scattered near the rim and along the path edges
      for (let k = 0; k < 1600 && peb.count < 500; k++) {
        if ((k & 511) === 0) {
          yield 0;
        }
        const a = cr() * TAU,
          r = R * (0.55 + cr() * 0.45),
          q6 = SH ? (cr() < 0.3 ? 0.6 : 1) : 1,
          x = SH ? PX(a, r * q6) : Math.cos(a) * r * (cr() < 0.3 ? 0.6 : 1),
          z = SH ? PZ(a, r * q6) : Math.sin(a) * r * (cr() < 0.3 ? 0.6 : 1);
        if (
          RD(x, z) > rA(a) * 0.95 ||
          occupied.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] * 0.8)
        )
          continue;
        const y = topY(x, z),
          s = 0.4 + cr() * 0.9;
        E.set(cr() * 3, cr() * 3, cr() * 3);
        Q.setFromEuler(E);
        Mx.compose(V.set(x, y + 0.02, z), Q, Sc.set(s * 1.3, s * 0.55, s));
        peb.setMatrixAt(peb.count, Mx);
        peb.setColorAt(peb.count, cc.setRGB(...mul(P.rock[cr() < 0.5 ? 1 : 2], 0.95 + cr() * 0.2)));
        peb.count++;
      }
      for (const m of [tuft, tall, fl, peb, clov]) m.userData.cover = true;
      for (const m of [tuft, tall, fl, peb, clov]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
      }
    }

    yield 'for the game: where the ground i';
    // ---- for the game: where the ground is (to land and walk on), the landmarks, the stacks, the animations ----
    const groundAt = (x, z) => {
      const a = AN(x, z),
        r = RD(x, z),
        ra = rA(a);
      if (Z_TOWN && Z_TOWN.SQY && Math.hypot(x - Z_TOWN.SQx, z - Z_TOWN.SQz) < Z_TOWN.SQR + 0.3)
        return Z_TOWN.SQY;
      if (SP) {
        const d = SH.d(x, z);
        if (CUT(a)) { if (d > -0.4) return topY(x, z); if (d > -30 && !STK.length && !JET) return -99; }
        else if (r <= ra - 1.7) return topY(x, z);
      } else if (r <= ra * 0.985) return topY(x, z);
      for (const q of STK) if (Math.hypot(x - q[0], z - q[1]) < q[2]) return q[3];
      for (const q of HULKS) if (Math.hypot(x - q[0], z - q[1]) < 4.5) return 1.7; // (the ships at anchor: you don't sail through them)
      for (const ml of MOLES)
        for (let i = 0; i < ml.length - 1; i++) {
          const p = ml[i],
            q = ml[i + 1],
            dx = q[0] - p[0],
            dz = q[1] - p[1],
            L2 = dx * dx + dz * dz || 1,
            t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / L2, 0, 1);
          if (Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t) < (i === ml.length - 2 ? 3.3 : 2.2))
            return 1.7;
        }
      if (QUAYR) {
        const da = wrapA(a - thc);
        if (da > QUAYR[0] - thc && da < QUAYR[1] - thc && stZ(a) <= 0.05 && r > ra + 0.9 && r < ra + 5.7)
          return 1.3;
      }
      if (JET) {
        const al = (x - JET.jx) * Math.cos(JET.ja) + (z - JET.jz) * Math.sin(JET.ja),
          sd = -(x - JET.jx) * Math.sin(JET.ja) + (z - JET.jz) * Math.cos(JET.ja);
        if (al > JET.r0j - 0.5 && al < JET.r0j + JET.jl + 0.5 && Math.abs(sd) < 1.4) return JET.dy;
      }
      if (CUT(a)) return -99;
      if (SOFTA(a) > 0.1) {
        const q0 = sbR(a, 0), q1 = sbR(a, 1);
        if (SOFTA(a) > 0.93 || r > ra + 1.6) return r < q1 ? sbY(a, clamp((r - q0) / (q1 - q0), 0, 1)) : -99;
      }
      if (SOFT) {
        const r0s = shR(a, 0),
          r1s = shR(a, 1);
        return r < r1s ? shY(a, clamp((r - r0s) / (r1s - r0s), 0, 1)) : -99;
      }
      if (cove > 0.08 && notch(a) > 0.1) {
        const r0b = ra - 0.6,
          br = beachR(a);
        if (r < br) return beachY(a, clamp((r - r0b) / (br - r0b), 0, 1));
      }
      return r < ra + 1.6 + Math.max(0, macro(a, 0)) ? 2 : -99; // (the buttresses are solid too)
    };
    yield 'the paths in one piece';
    if (FOLKG && FOLKG.p.length) {
      const pm = folkMesh(FOLKG);
      // (the villagers. In squares: only those near enough to make out are drawn)
      const bits = typeof meshCells === 'function' ? yield* meshCells(pm, 24, 1) : null;
      if (bits)
        for (const b of bits) {
          b.userData.near = b.userData.mid;
          b.userData.nearR = 120;
          b.userData.keep = true;
          root.add(b);
        }
      else {
        pm.userData.cover = true;
        root.add(pm);
      }
    }
    PGEO = FOLKG = null;
    if (DGEO && DGEO.p.length) {
      const CELL = 30,
        cells = new Map(),
        P0 = DGEO.p,
        C0 = DGEO.c;
      let tq = performance.now();
      for (let i = 0; i < P0.length; i += 9) {
        if ((i & 2047) === 0 && performance.now() - tq > 2) {
          yield 0;
          tq = performance.now();
        }
        const cx = (P0[i] + P0[i + 3] + P0[i + 6]) / 3,
          cz = (P0[i + 2] + P0[i + 5] + P0[i + 8]) / 3,
          k = Math.floor(cx / CELL) + ',' + Math.floor(cz / CELL);
        let q = cells.get(k);
        if (!q) cells.set(k, (q = new Geo()));
        for (let j = 0; j < 9; j++) {
          q.p.push(P0[i + j]);
          q.c.push(C0[i + j]);
        }
      }
      for (const [k, q] of cells) {
        const dm = q.mesh(MAT),
          [ix, iz] = k.split(',').map(Number);
        dm.castShadow = false;
        dm.userData.near = [(ix + 0.5) * CELL, (iz + 0.5) * CELL];
        root.add(dm);
      }
    }
    DGEO = null;
    if (WG.p.length) {
      const wm = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0x2f3b46 });
      const m = WG.mesh(wm);
      m.castShadow = false;
      m.receiveShadow = false;
      root.add(m);
      anim.win = wm;
      root.add(winGlow(LG && !S.ember ? WG.p.concat(LG.p) : WG.p)); // (a warm bloom round every lit window: render/lowpoly.js)
    }
    if (LG && LG.p.length) {
      const m = LG.mesh(WITCH_LIT);
      m.castShadow = m.receiveShadow = false;
      m.userData.noPoly = true;
      root.add(m);
    }
    WG = null;
    PPL = null;
    root.userData.lab = {
      great: anim.great,
      gate: anim.gate,
      wheels: anim.wheels,
      eye: anim.eye,
      fire: anim.fire,
      hammer: anim.hammer,
      fount: anim.fount,
      clock: anim.clock,
      float: anim.float,
      answer: anim.answer,
      people: PEOPLE,
      finds: FINDS,
      ground: groundAt,
      lms: LMSL,
      prom: PROM,
      stacks: STK.map(q => ({ x: q[0], z: q[1], r: q[2] })),
      anim: {
        win: anim.win,
        critters: anim.critters,
        lava: anim.lava,
        smoke: anim.smoke,
        birds: anim.birds,
        sails: anim.sails,
        falls: anim.falls,
        foam: anim.foam,
        tree: anim.tree,
        beam: anim.beam,
        M: M
      },
      name: { arch: ARCH, life: LIFE, hero: heroName, lore: LORE },
      aim: [BE(thc), aw0 === null ? undefined : BE(aw0)], // (the bearings of the cove and of the waterfall)
      form: SH && { kind: SH.F.kind, discs: SH.discs, ext: SH.ext, len: SH.len, area: SH.area, coast: SH.O, d: SH.d },
      inside: GOR && Object.assign({ rin: rA(GOR.a), rout: r0(GOR.a) - cove * R * 0.4 * notch(GOR.a) }, GOR) // (the gorge: play/inside.js)
    };
    yield "the island's card: what its mark";
    // ---- the island's card: what its market trades and the one small quest it offers ----
    {
      const Qs = islandQuest(
        {
          life: LIFE,
          hero: heroName,
          cliff: cliffName,
          market: marketPlaced,
          caves: caveN > 0,
          ledges: cliffName === 'Green ledges',
          falls: wantFalls,
          arch: archN > 0
        },
        ECON,
        rng(seed * 131 + 30)
      );
      CUR.quest = Qs.title;
      CUR.market = marketPlaced;
      const li = a => a.map(([g, p]) => g + ' <i>' + p + 'c</i>').join(' \u00b7 ');
      $('card').innerHTML =
        '<div class="ch">\u2709 <b>' +
        Qs.title +
        '</b>' +
        (marketPlaced ? ' &nbsp;\u2696 Market' : '') +
        '</div><div class="cb"><p><b>' +
        Qs.giver +
        '</b>: ' +
        Qs.text +
        '</p><p class="rw">Reward: ' +
        Qs.reward +
        '</p>' +
        (marketPlaced
          ? '<p><b>Market sells</b> ' + li(ECON.sells) + '<br><b>Market buys</b> ' + li(ECON.buys) + '</p>'
          : DECAY
            ? '<p><b>What happened here.</b> ' +
              LORE +
              '</p><p class="rw">Abandoned. Nothing to buy; salvage: old coins, rope, timber.</p>'
            : WILD
              ? '<p class="rw">Wild. No one lives here; forage: berries, feathers, driftwood.</p>'
              : '<p class="rw">No market here. Makes: ' + ECON.made.join(', ') + '.</p>') +
        '</div>';
      if (root.userData.lab) {
        root.userData.lab.quest = Qs;
        root.userData.lab.econ = ECON;
        root.userData.lab.market = marketPlaced;
        root.userData.lab.life = LIFE;
      }
    }
    yield "frame the camera and the sun's s";
    // ---- frame the camera and the sun's shadow round this island ----
    controls.target.set(0, Hh * 0.55, 0);
    if (!build.done) {
      build.done = 1;
      camera.position.set(R * 2.4, Hh + R * 1.2, R * 2.6);
    }
    const sc = sun.shadow.camera,
      ext = R * 1.9;
    sc.left = -ext;
    sc.right = ext;
    sc.top = ext;
    sc.bottom = -ext;
    sc.near = 1;
    sc.far = 600;
    sc.updateProjectionMatrix();
    sun.target.position.set(0, 0, 0);
    SHG = null;
    return root;
  }

  function build() {
    const it = buildGen();
    let r;
    while (!(r = it.next()).done) {}
    return r.value;
  }
  // the game's island description, turned into the lab's dials
  function settingsFor0(o) {
    const r = rng((o.seed | 0) * 31 + 7),
      u = () => r();
    const arch =
      {
        round: u() < 0.5 ? 'Mesa' : 'Green dome',
        crescent: 'Hook harbour',
        atoll: 'Sand cay',
        ridge: u() < 0.5 ? 'Fang' : 'Terraced hill',
        twin: 'Island cluster',
        volcano: 'Volcano'
      }[o.shape] || 'Mesa';
    const feat = o.feat || 'none',
      hero =
        {
          lighthouse: 'Lighthouse',
          windmill: 'Windmill',
          ruin: 'Ruined tower',
          stones: 'Stone circle',
          hut: 'Boat house'
        }[feat] || 'Auto';
    const life =
      feat === 'ruin'
        ? 'Abandoned'
        : feat === 'none' && u() < 0.45
          ? 'Wild'
          : feat === 'village' || feat === 'lighthouse' || feat === 'windmill'
            ? 'Inhabited'
            : 'Auto';
    const palette =
      {
        green: u() < 0.6 ? 'Meadow' : 'Emerald',
        sand: 'Ochre & teal',
        rock: 'Highland',
        snow: 'Highland',
        dark: 'Rose & slate'
      }[o.pal] || 'Meadow';
    return {
      seed: o.seed | 0,
      size: clamp(Math.round(o.r * 0.62), 40, 95),
      height: clamp(Math.round((o.h || 24) * 0.75), 12, 48),
      cove: 0.55 + u() * 0.35,
      green: clamp(o.trees === undefined ? 0.6 : o.trees + 0.15, 0.25, 0.95),
      stacks: arch === 'Island cluster' ? 0 : 1 + Math.floor(u() * 3),
      falls: 'Auto',
      hero,
      palette,
      cliff: 'Auto',
      market: feat === 'village' ? 'On' : 'Auto',
      arch,
      outline: 'Auto',
      life,
      settle: 'Auto',
      character: 'Auto',
      feature: 'Auto'
    };
  }
  function settingsFor(o) {
    const s = Object.assign(settingsFor0(o), { isle: o.name }),
      R = o.reg,
      r = rng((o.seed | 0) * 53 + 11);
    if (R === 'witch') {
      s.character = 'Green';
      s.palette = 'Witch';
      s.witch = WITCH_KIND[o.name] || 'isle';
      if (r() < 0.5) s.life = 'Abandoned';
      s.settle = r() < 0.5 ? 'Fishing' : 'Orchard';
    } else if (R === 'murk') {
      s.character = 'Heath';
      // (black rock, thatch and lamps: islands/murk-isles.js)
      s.palette = 'Murk';
      s.murk = MURK_KIND[o.name];
      if (s.murk) Object.assign(s, { arch: 'Mesa', outline: 'Round', cliff: 'Basalt columns', falls: 'Off', feature: 'None', stacks: 0, cove: 0, green: 0.3, settle: 'Fishing', market: 'Off', hero: 'Murk', fix: true }, MURK_SET[s.murk]);
    } else if (R === 'sleep') {
      s.character = 'Blossom';
      s.cove = 0.85;
      // (round stone, moss, blossom and cloth: islands/sleep-isles.js)
      s.doze = SLEEP_KIND[o.name];
      if (s.doze) Object.assign(s, { palette: 'Doze', arch: 'Mesa', outline: 'Round', cliff: 'Cut stone', falls: 'Off', feature: 'None', stacks: 0, cove: 0, green: 0.3, settle: 'Fishing', market: 'Off', hero: 'Doze', fix: true }, SLEEP_SET[s.doze]);
    } else if (R === 'drown') {
      // (all of this sea is a drowned city: islands/sunk-isles.js)
      s.palette = 'Sunk';
      s.life = r() < 0.6 ? 'Abandoned' : 'Auto';
      s.sunk = SUNK_KIND[o.name];
      if (s.sunk) {
        const F = { capital: { aim: 0.12, arch: 'Hook harbour', size: 60, outline: 'Bay' }, campanile: { size: 40 }, bells: { size: 44 }, gate: { size: 42 }, dome: { size: 42 }, belfry: { life: 'Inhabited', size: 40 }, roof: { life: 'Inhabited', size: 44 } }[s.sunk];
        Object.assign(s, { height: 7, arch: 'Mesa', outline: 'Round', cliff: 'Cut stone', falls: 'Off', feature: 'None', stacks: 0, cove: 0, character: 'Green', settle: 'Fishing', market: 'Off', hero: 'Drowned city', fix: true }, F);
      }
    } else if (R === 'ember') {
      s.character = 'Autumn';
      s.feature = r() < 0.5 ? 'Hot spring' : 'Auto';
      s.settle = 'Watch post';
      // (black rock, white houses and fire: islands/ember-isles.js)
      s.ember = EMBER_KIND[o.name];
      if (s.ember) {
        s.palette = 'Ember';
        Object.assign(s, { arch: 'Mesa', outline: 'Round', cliff: 'Basalt columns', falls: 'Off', feature: 'None', stacks: 0, cove: 0, green: 0.3, character: 'Heath', settle: 'Fishing', market: 'Off', hero: 'Ember', fix: true }, EMBER_SET[s.ember]);
      }
    } else if (R === 'frost') {
      s.character = 'Green';
      s.palette = 'Frost';
      s.feature = r() < 0.6 ? 'Bird colony' : 'Auto';
      s.settle = 'Fishing';
      // (ice, black stone, dark timber and lamps: islands/frost-isles.js)
      s.rime = FROST_KIND[o.name];
      if (s.rime) Object.assign(s, { palette: 'Rime', arch: 'Mesa', outline: 'Round', cliff: 'Basalt columns', falls: 'Off', feature: 'None', stacks: 0, cove: 0, green: 0.25, character: 'Heath', settle: 'Fishing', market: 'Off', hero: 'Rime', fix: true }, FROST_SET[s.rime]);
    } else if (R === 'king') {
      s.character = r() < 0.5 ? 'Green' : 'Auto';
    }
    if (s.witch) {
      const F = { bight: { aim: 0.12, arch: 'Hook harbour', size: 58, height: 34, cove: 0.3, stacks: 1, outline: 'Bay', falls: 'Off', feature: 'None' }, root: { hero: 'Great root', height: 14, arch: 'Mesa', falls: 'Off' }, stone: { hero: 'Hagstone', height: 16 }, kettle: { hero: 'Kettle', life: 'Inhabited' }, toad: { arch: 'Green dome', height: 17, falls: 'Off' } }[s.witch];
      if (F) Object.assign(s, F, { fix: !!F.hero });
    }
    if (o.main && o.name === 'Zoutmond') s.main = 'Zoutmond';
    if (o.main) {
      s.life = 'Inhabited';
      if (!s.sunk && !s.murk) s.market = 'On';
      const H = {
        'Lantern Bight': 'Crooked house',
        'Inis Ceo': 'Lighthouse',
        Kaminos: 'Observatory',
        Hush: 'Sleeping giant',
        Frostgard: 'Whale bones'
      }[o.name];
      if (H && !s.fix) s.hero = H;
    }
    if (typeof INSIDE !== 'undefined' && INSIDE.gorge[o.name]) {
      // (water inside it: play/inside.js. It may ask for a bigger island, so that there is room for that water)
      s.gorge = INSIDE.gorge[o.name];
      if (s.gorge.size) s.size = s.gorge.size;
    }
    // (another shape than round, and what goes with it: island-shape.js)
    if (o.form) Object.assign(s, { form: o.form, outline: 'Round' }, o.dials);
return s;
  }
  function make(o) {
    S = settingsFor(o);
    const root = build(),
      L = Object.assign({ root }, root.userData.lab);
    for (const _ of islandShade(root, L, o));
    return L;
  }
  function* makeGen(o) {
    S = settingsFor(o);
    const root = yield* buildGen(),
      L = Object.assign({ root }, root.userData.lab);
    yield* islandShade(root, L, o);
    return L;
  }
  function animate(anim, dt, time, dark) {
    if (anim.sails) anim.sails.rotation.z = time * 0.6;
    if (anim.beam) {
      anim.beam.rotation.y = time * 0.7;
      {
        const k = smooth(0.45, 0.85, dark); // (a beam is for the night: in a pale fog by day it was a white wedge)
        anim.beam.visible = k > 0.02;
        anim.beam.children.forEach(m => (m.material.opacity = 0.3 * k));
      }
    }
    if (anim.win) {
      const dk = Math.max(smooth(0.25, 0.75, dark), typeof FRESH !== 'undefined' ? 0.8 * smooth(0.15, 0.8, FRESH.gold) : 0); // (lamps are lit before the sun is properly up, and before it is down)
      anim.win.color.setRGB(0.18 + 0.82 * dk, 0.23 + 0.62 * dk, 0.27 + 0.25 * dk);
    }
    if (anim.tree) anim.tree.rotation.z = 0.004 * Math.sin(time * 0.9);
    crittersUpdate(dt, anim.critters);
    for (const w of anim.falls) {
      w.uniforms.uT.value = time;
      w.uniforms.uDk.value = smooth(0.2, 0.9, dark);
    }
    for (const m of anim.lava)
      m.color.setRGB(1, 0.38 + 0.1 * Math.sin(time * 1.7), 0.08 + 0.05 * Math.sin(time * 2.9));
    for (const f of anim.foam) {
      if (f.ring === undefined) {
        const ph = (time * 0.6 + f.k) % 1;
        f.m.position.set(f.x + Math.sin(f.k * 20) * 1.2, 0.2 + ph * 2.2, f.z + Math.cos(f.k * 20) * 1.2);
        f.m.scale.setScalar(0.8 + ph * 1.8);
        f.m.material.opacity = 0.85 * (1 - ph);
        continue;
      }
      const ph = f.ring === 0 ? 0 : (time * 0.18 + f.ring * 0.5) % 1,
        out = f.ring === 0 ? 0 : ph * 6,
        wd = f.ring === 0 ? 0.9 : 0.7 * (1 - ph) + 0.15;
      f.m.material.opacity = f.ring === 0 ? 0.85 : 0.75 * (1 - ph);
      for (let i = 0; i <= anim.M; i++) {
        const a = (i / anim.M) * TAU,
          r = f.fr[Math.min(i, f.fr.length - 1)] + out + 0.25 * Math.sin(a * 9 + time * 1.3 + f.ring),
          c = Math.cos(a),
          s = Math.sin(a),
          q = i * 6;
        if (f.sh) {
          // (a coast of another shape: square to the shore, not away from the middle)
          const p = f.sh[Math.min(i, f.sh.length - 1)], d = p[5] ? 0 : r - p[4], w = p[5] ? 0 : wd;
          f.P2[q] = p[0] + p[2] * d;
          f.P2[q + 1] = f.P2[q + 4] = 0.12;
          f.P2[q + 2] = p[1] + p[3] * d;
          f.P2[q + 3] = p[0] + p[2] * (d + w);
          f.P2[q + 5] = p[1] + p[3] * (d + w);
          continue;
        }
        f.P2[q] = c * r;
        f.P2[q + 1] = 0.12;
        f.P2[q + 2] = s * r;
        f.P2[q + 3] = c * (r + wd);
        f.P2[q + 4] = 0.12;
        f.P2[q + 5] = s * (r + wd);
      }
      f.m.geometry.attributes.position.needsUpdate = true;
    }
    for (const b of anim.birds) {
      b.a += b.sp * dt;
      const x = b.cx + Math.cos(b.a) * b.r,
        z = b.cz + Math.sin(b.a) * b.r,
        y = b.h + Math.sin(time * 0.5 + b.r) * 1.5;
      b.m.position.set(x, y, z);
      b.m.rotation.y = -b.a + (b.sp > 0 ? Math.PI : 0);
      birdFlap(b.m, Math.sin(time * 6 + b.r) * 0.7 * smooth(-0.2, 0.5, Math.sin(time * 0.4 + b.r)) + 0.1); // (beats, then a glide)
    }
    for (const s of anim.smoke)
      for (const p of s.p) {
        const ph = (time * 0.12 + p.k) % 1;
        const bg = s.big || 1;
        p.m.position.set(s.x + ph * 5 * bg, s.y + ph * 9 * bg, s.z + ph * 2 * bg);
        p.m.scale.setScalar((0.4 + ph * 1.6) * bg);
        p.m.material.opacity = 0.7 * smooth(0, 0.1, ph) * (1 - ph);
      }
  }
  // who lives there, without building the island (the same dice the builder rolls)
  function lifeOf(o) {
    const s = settingsFor(o);
    return s.life === 'Auto' ? weighted(LIFES, lifeWeight, rng(s.seed * 197 + 42)()) : s.life;
  }
  return { make, makeGen, animate, settingsFor, lifeOf, MAT, critter: mkCritter };
})();
