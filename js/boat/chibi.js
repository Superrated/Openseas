// =====================================================================
//  THE MAIN CHARACTER: a chibi old sea dog. Big head, small body, big fists: heavy brows, a scar,
//  a battered captain's cap, a striped shirt with rolled sleeves, a leather waistcoat, a red neckerchief, sea boots.
//  One skinned mesh on a skeleton (25 bones); the small parts of the face are separate, so he can blink, frown and grin.
//  The bones have the same names as the figure in hero.js, so everything in play/hero-life.js moves him.
//  He is drawn facing +z below, and turned to face -z (the way the game wants him) as each piece is added.
//  chibiPose(H, name, t) gives a few ready poses.
// =====================================================================
const CHIBI_C = {
  skin: '#e3a377',
  skinD: '#c97f58',
  beard: '#4a2f22',
  face: 'short',
  hair: 'crop',
  cap: '#26365c',
  capD: '#18233f',
  peak: '#14161c',
  gold: '#e8b43c',
  shirt: '#f2ead8',
  stripe: '#2e4a7c',
  vest: '#6e4326',
  vestD: '#523019',
  scarf: '#c8322a',
  trousers: '#394257',
  belt: '#3a2417',
  boot: '#2b2422',
  bootT: '#7c5636',
  white: '#fffaf0',
  ink: '#1d1512',
  scar: '#f3c6a8'
};
// the looks to choose from
const CHIBI_STYLES = {
  A: { face: 'short', hair: 'crop', beard: '#4a2f22' },
  B: { face: 'stubble', hair: 'messy', beard: '#3b2a24' },
  C: { face: 'handlebar', hair: 'crop', beard: '#2a2322' },
  D: { face: 'chops', hair: 'tail', beard: '#a34a1e' },
  E: { face: 'point', hair: 'long', beard: '#c99a4e' },
  F: { face: 'short', hair: 'swept', beard: '#a9aaa8' }
};
function chibiSailor(cc) {
  const C = Object.assign({}, CHIBI_C, cc || {}),
    mat = FK.mat(),
    V = new THREE.Vector3(),
    J = { hip: 0.3, knee: 0.17, sh: 0.575, shX: 0.2, elbow: 0.43, neck: 0.665, head: 0.7 },
    H = {
      g: new THREE.Group(),
      flip: new THREE.Group(),
      mats: { jacket: { color: new THREE.Color(C.vest) }, cap: { color: new THREE.Color(C.cap) } },
      tris: 0,
      eyes: [],
      compass: null
    };
  H.g.add(H.flip);
  // ---- the skeleton ----
  const bones = [],
    bone = (par, x, y, z) => {
      const b = new THREE.Bone();
      b.position.set(x, y, -z);
      if (par) par.add(b);
      bones.push(b);
      return b;
    },
    bi = b => bones.indexOf(b);
  H.body = bone(null, 0, 0, 0);
  H.hips = bone(H.body, 0, J.hip, 0);
  H.torso = bone(H.hips, 0, 0, 0);
  H.neck = bone(H.torso, 0, J.neck - J.hip, 0);
  H.head = bone(H.neck, 0, J.head - J.neck, 0);
  H.capTip = bone(H.head, 0, 0.4, 0);
  H.capTip2 = bone(H.capTip, 0, 0.1, 0);
  H.arms = [];
  H.elbows = [];
  H.hands = [];
  H.legs = [];
  H.knees = [];
  for (const k of [-1, 1]) {
    const A = bone(H.torso, k * J.shX, J.sh - J.hip, 0),
      E = bone(A, k * 0.035, J.elbow - J.sh, 0);
    H.arms.push(A);
    H.elbows.push(E);
    H.hands.push(bone(E, k * 0.01, -0.13, 0.01));
    const L = bone(H.hips, k * 0.095, 0, 0);
    H.legs.push(L);
    H.knees.push(bone(L, 0, J.knee - J.hip, 0));
  }
  const SC = [0, 1, 2, 3, 4].map(k => [0.075 + k * 0.012, 0.635 - k * 0.045, 0.165 + k * 0.004]);
  H.scarf = SC.map((s, k) => null);
  SC.forEach((s, k) => {
    const p = k ? SC[k - 1] : [0, J.hip, 0];
    H.scarf[k] = bone(k ? H.scarf[k - 1] : H.torso, s[0] - p[0], s[1] - p[1], s[2] - p[2]);
  });
  // ---- a little modelling kit: every piece goes into one list of triangles, with its colour and its bones ----
  const mk = () => ({ p: [], n: [], c: [], si: [], sw: [] });
  const put = (D, geo, col, W, off) => {
    const g = geo.index ? geo.toNonIndexed() : geo,
      P = g.attributes.position,
      N = g.attributes.normal,
      cA = typeof col === 'string' ? new THREE.Color(col) : null;
    for (let t = 0; t < P.count; t += 3)
      for (const j of [0, 2, 1]) {
        const i = t + j,
          x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i),
          k = cA || col(x, y, z, (Math.min(P.getY(t), P.getY(t + 1), P.getY(t + 2)) + Math.max(P.getY(t), P.getY(t + 1), P.getY(t + 2))) / 2);
        D.p.push(x - (off ? off[0] : 0), y - (off ? off[1] : 0), -z + (off ? off[2] : 0));
        D.n.push(N.getX(i), N.getY(i), -N.getZ(i));
        D.c.push(k.r, k.g, k.b);
        if (W) {
          let w = typeof W === 'function' ? W(x, y, z) : [[W, 1]];
          w = w.filter(q => q[1] > 0.001);
          const s = w.reduce((a, q) => a + q[1], 0);
          for (let q = 0; q < 4; q++) {
            D.si.push(w[q] ? bi(w[q][0]) : 0);
            D.sw.push(w[q] ? w[q][1] / s : 0);
          }
        }
      }
    H.tris += P.count / 3;
  };
  // an egg; box > 0 makes it squarer
  const egg = (c, r, o) => {
    o = o || {};
    const g = new THREE.SphereGeometry(1, o.n || 16, o.m || 12),
      P = g.attributes.position,
      e = 1 - (o.box || 0),
      f = v => Math.sign(v) * Math.pow(Math.abs(v), e);
    if (o.box) {
      for (let i = 0; i < P.count; i++) P.setXYZ(i, f(P.getX(i)), f(P.getY(i)), f(P.getZ(i)));
    }
    g.scale(r[0], r[1], r[2]);
    if (o.box) {
      // (smooth across the sphere's seam: normals from the shape itself)
      const N = g.attributes.normal;
      for (let i = 0; i < P.count; i++) {
        V.set(P.getX(i) / (r[0] * r[0]), P.getY(i) / (r[1] * r[1]), P.getZ(i) / (r[2] * r[2])).normalize();
        N.setXYZ(i, V.x, V.y, V.z);
      }
    }
    if (o.rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rot[0], o.rot[1], o.rot[2])));
    g.translate(c[0], c[1], c[2]);
    return g;
  };
  // a skin over rings [y, half width, half depth, forward, sideways]; a0..a1: only part of the way round (0 = his front)
  const loft = (R, n, o) => {
    o = o || {};
    n = n || 16;
    const g = new THREE.BufferGeometry(),
      p = [],
      ix = [],
      full = o.a0 === undefined,
      cols = full ? n : n + 1,
      e = 1 - (o.box || 0),
      f = v => Math.sign(v) * Math.pow(Math.abs(v), e);
    for (const r of R)
      for (let k = 0; k < cols; k++) {
        const a = full ? (k / n) * TAU : o.a0 + ((o.a1 - o.a0) * k) / n;
        p.push((r[4] || 0) + f(Math.sin(a)) * r[1], r[0], (r[3] || 0) + f(Math.cos(a)) * r[2]);
      }
    for (let i = 0; i < R.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = i * cols + k,
          b = i * cols + ((k + 1) % cols),
          c = a + cols,
          d = b + cols;
        if (R[1][0] > R[0][0]) ix.push(a, b, d, a, d, c);
        else ix.push(a, d, b, a, c, d);
      }
    if (full)
      for (const [i, s] of [[0, -1], [R.length - 1, 1]]) {
        const c = p.length / 3,
          up = R[1][0] > R[0][0] ? s : -s;
        p.push(R[i][4] || 0, R[i][0], R[i][3] || 0);
        for (let k = 0; k < n; k++) {
          const a = i * cols + k,
            b = i * cols + ((k + 1) % n);
          if (up > 0) ix.push(a, b, c);
          else ix.push(b, a, c);
        }
      }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  const sm = (a, b, v) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const M = mk(),
    wTorso = (x, y) => {
      const h = 0.75 * sm(0.38, 0.29, y);
      return [[H.torso, 1 - h], [H.hips, h]];
    },
    wLeg = s => (x, y) => {
      const k = sm(J.knee + 0.035, J.knee - 0.03, y),
        h = 0.45 * sm(J.hip - 0.05, J.hip + 0.03, y);
      return [[H.legs[s], 1 - k - h], [H.knees[s], k], [H.hips, h]];
    },
    wArm = s => (x, y) => {
      const e = sm(J.elbow + 0.035, J.elbow - 0.03, y),
        t = 0.4 * sm(J.sh + 0.01, J.sh + 0.06, y);
      return [[H.arms[s], 1 - e - t], [H.elbows[s], e], [H.torso, t]];
    };
  const col = {};
  for (const k in C) col[k] = new THREE.Color(C[k]);
  // ---- legs and sea boots ----
  [-1, 1].forEach((k, s) => {
    const x = k * 0.095;
    put(M, loft([[0.14, 0.078, 0.082, 0, x], [0.2, 0.086, 0.09, 0, x], [0.27, 0.098, 0.105, 0, x], [0.335, 0.1, 0.115, 0, x * 0.9]], 14), C.trousers, wLeg(s));
    put(M, loft([[0.02, 0.07, 0.078, -0.005, x], [0.09, 0.07, 0.076, 0, x], [0.15, 0.083, 0.088, 0, x]], 14), C.boot, H.knees[s]);
    put(M, loft([[0.135, 0.093, 0.098, 0, x], [0.145, 0.099, 0.104, 0, x], [0.18, 0.099, 0.104, 0, x], [0.19, 0.09, 0.096, 0, x]], 14), C.bootT, H.knees[s]);
    put(M, egg([x * 1.08, 0.058, 0.055], [0.082, 0.058, 0.125], { box: 0.18 }), C.boot, H.knees[s]);
    put(M, loft([[0, 0.084, 0.125, 0.05, x * 1.08], [0.022, 0.086, 0.129, 0.05, x * 1.08]], 16, { box: 0.12 }), C.bootT, H.knees[s]);
  });
  // ---- the barrel of a body: a striped shirt ----
  const stripes = (y0, w) => (x, y, z, my) => (my < 0.325 ? col.trousers : Math.floor((my - y0) / w) % 2 ? col.stripe : col.shirt);
  {
    const prof = [[0.27, 0.15, 0.135], [0.33, 0.172, 0.152], [0.4, 0.192, 0.168], [0.47, 0.205, 0.172], [0.54, 0.205, 0.163], [0.6, 0.175, 0.138], [0.645, 0.115, 0.1], [0.69, 0.09, 0.085]],
      at = y => {
        let i = 0;
        while (i < prof.length - 2 && prof[i + 1][0] < y) i++;
        const a = prof[i],
          b = prof[i + 1],
          t = (y - a[0]) / (b[0] - a[0]);
        return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      },
      R = [];
    for (let y = 0.27; y < 0.69; y += 0.0295) R.push(at(y));
    put(M, loft(R, 20, { box: 0.08 }), stripes(0.27, 0.0295), wTorso);
    // the waistcoat: open at the front, with an edge, and two brass buttons
    const VR = [];
    for (let y = 0.3; y <= 0.631; y += 0.055) {
      const q = at(y);
      VR.push([y, q[1] + 0.017, q[2] + 0.017]);
    }
    put(M, loft(VR, 22, { a0: 0.55, a1: TAU - 0.55, box: 0.08 }), C.vest, wTorso);
    for (const k of [-1, 1]) {
      const g = loft(VR.map(r => [r[0], r[1] + 0.006, r[2] + 0.007]), 2, { a0: k > 0 ? 0.46 : TAU - 0.68, a1: k > 0 ? 0.68 : TAU - 0.46, box: 0.08 });
      put(M, g, C.vestD, wTorso);
      for (const y of [0.42, 0.5]) {
        const q = at(y),
          a = k * 0.62;
        put(M, egg([Math.sin(a) * (q[1] + 0.03), y, Math.cos(a) * (q[2] + 0.034)], [0.014, 0.014, 0.01], { n: 8, m: 6 }), C.gold, H.torso);
      }
    }
    // the belt and its buckle
    const b0 = at(0.325),
      b1 = at(0.37);
    put(M, loft([[0.322, b0[1] + 0.024, b0[2] + 0.024], [0.37, b1[1] + 0.024, b1[2] + 0.024]], 20, { box: 0.08 }), C.belt, H.hips);
    put(M, egg([0, 0.346, 0.183], [0.044, 0.036, 0.014], { box: 0.6 }), C.gold, H.hips);
    put(M, egg([0, 0.346, 0.19], [0.026, 0.019, 0.012], { box: 0.6 }), C.belt, H.hips);
  }
  // ---- arms: rolled sleeves, thick forearms, fists; an anchor inked on his left arm ----
  [-1, 1].forEach((k, s) => {
    const x = k * J.shX,
      f = t => x + k * 0.05 * t; // (they stand off his sides a little)
    const up = [[0.635, 0.035, 0.05, 0, f(-0.1)], [0.615, 0.068, 0.075, 0, f(0)], [0.58, 0.08, 0.083, 0, f(0.2)]];
    for (let y = 0.55; y > 0.45; y -= 0.0295) up.push([y, 0.079 - (0.55 - y) * 0.08, 0.081 - (0.55 - y) * 0.08, 0, f(0.2 + (0.55 - y) * 5)]);
    put(M, loft(up, 14), stripes(0.27, 0.0295), wArm(s));
    put(M, loft([[0.478, 0.079, 0.081, 0, f(0.62)], [0.468, 0.085, 0.087, 0, f(0.65)], [0.442, 0.084, 0.086, 0, f(0.72)], [0.434, 0.07, 0.072, 0, f(0.75)]], 14), C.shirt, wArm(s));
    put(M, loft([[0.46, 0.06, 0.062, 0, f(0.68)], [0.42, 0.069, 0.071, 0.002, f(0.8)], [0.38, 0.076, 0.077, 0.005, f(0.9)], [0.34, 0.068, 0.068, 0.008, f(0.96)], [0.31, 0.055, 0.056, 0.01, f(1)]], 14), C.skin, wArm(s));
    const hx = f(1.04);
    put(M, egg([hx, 0.268, 0.015], [0.066, 0.064, 0.072], { box: 0.14 }), C.skin, H.hands[s]);
    put(M, egg([hx - k * 0.045, 0.28, 0.058], [0.026, 0.042, 0.03], { n: 10, m: 8, rot: [0.5, 0, k * 0.5] }), C.skin, H.hands[s]);
    for (let q = 0; q < 4; q++) put(M, egg([hx - k * 0.01, 0.302 - q * 0.0215 - 0.012, 0.074 - Math.abs(q - 1.5) * 0.003], [0.036, 0.0125, 0.024], { n: 8, m: 6 }), q % 2 ? C.skin : C.skinD, H.hands[s]);
    if (k < 0) {
      // the tattoo: shank, ring, stock, arms
      const T = (dy, dz, ry, rz) => put(M, egg([f(0.9) - 0.0745, 0.382 + dy, 0.006 + dz], [0.006, ry, rz], { n: 8, m: 6 }), C.stripe, wArm(s));
      T(0, 0, 0.026, 0.005);
      T(0.028, 0, 0.009, 0.009);
      T(0.014, 0, 0.005, 0.016);
      T(-0.022, 0.011, 0.006, 0.011);
      T(-0.022, -0.011, 0.006, 0.011);
      T(-0.014, 0.021, 0.009, 0.005);
      T(-0.014, -0.021, 0.009, 0.005);
    }
  });
  // ---- the neckerchief: a roll round the neck, a knot, a tail for the wind ----
  put(M, loft([[0.6, 0.15, 0.14, 0.01], [0.62, 0.168, 0.16, 0.014], [0.655, 0.165, 0.158, 0.014], [0.69, 0.125, 0.12, 0.005]], 18), C.scarf, H.torso);
  put(M, egg([0.07, 0.632, 0.165], [0.036, 0.032, 0.03], { n: 10, m: 8 }), C.scarf, H.torso);
  {
    const R = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10,
        k = Math.min(3.999, u * 4),
        a = SC[Math.floor(k)],
        b = SC[Math.floor(k) + 1],
        t = k % 1,
        L = (q, w) => q + (w - q) * t;
      R.push([L(a[1], b[1]) - (i === 10 ? 0.03 : 0), i === 10 ? 0.004 : 0.02 + 0.026 * u, 0.009, L(a[2], b[2]) + 0.012, L(a[0], b[0])]);
    }
    put(M, loft(R, 10), C.scarf, (x, y) => {
      const v = Math.max(0, Math.min(3.999, (SC[0][1] - y) / 0.045)),
        k = Math.floor(v);
      return [[H.scarf[k], 1 - (v - k)], [H.scarf[k + 1], v - k]];
    });
  }
  // ---- the head: broad, square in the jaw ----
  const hy = 0.94,
    HR = [0.245, 0.225, 0.225];
  put(M, egg([0, hy, 0], HR, { n: 22, m: 16, box: 0.12 }), C.skin, H.head);
  put(M, egg([0, 0.82, 0.01], [0.215, 0.13, 0.2], { n: 20, m: 12, box: 0.12 }), C.skin, H.head);
  for (const k of [-1, 1]) {
    put(M, egg([k * 0.252, 0.915, -0.005], [0.032, 0.05, 0.036], { n: 10, m: 8 }), C.skin, H.head);
    put(M, egg([k * 0.27, 0.915, 0.006], [0.016, 0.03, 0.022], { n: 8, m: 6 }), C.skinD, H.head);
  }
  {
    const g = new THREE.TorusGeometry(0.021, 0.0065, 6, 12);
    g.rotateY(Math.PI / 2);
    g.translate(-0.275, 0.85, 0.005);
    put(M, g, C.gold, H.head);
  }
  // hair and beard: C.hair and C.face pick the style (see CHIBI_STYLES)
  const dark = '#' + new THREE.Color(C.beard).multiplyScalar(0.72).getHexString(),
    shade = '#' + new THREE.Color(C.skin).lerp(new THREE.Color(C.beard), 0.42).getHexString(),
    // a lock: a tapering tube along a curve
    lock = (pts, r, o) => {
      o = o || {};
      const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))),
        n = o.n || 9,
        m = 9,
        g = new THREE.TubeGeometry(cv, n, r, m, false),
        P = g.attributes.position;
      for (let i = 0; i <= n; i++) {
        const c = cv.getPointAt(i / n),
          u = i / n,
          k = o.ends ? Math.max(0.03, Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * u)), 0.6)) : Math.max(0.03, Math.pow(1 - u, o.p || 0.55));
        for (let j = 0; j <= m; j++) {
          const q = i * (m + 1) + j;
          V.fromBufferAttribute(P, q).sub(c).multiplyScalar(k).add(c);
          P.setXYZ(q, V.x, V.y, V.z);
        }
      }
      g.computeVertexNormals();
      return g;
    },
    both = f => [-1, 1].forEach(f);
  // a close crop: back and sides, cut in clean above the ears
  if (C.hair !== 'none') {
    put(M, egg([0, 0.985, -0.038], [0.251, 0.135, 0.206], { n: 20, m: 12, box: 0.12 }), C.hair === 'crop' ? shade : dark, H.head);
    both(k => put(M, egg([k * 0.232, 0.985, 0.05], [0.022, 0.07, 0.036], { n: 10, m: 8, box: 0.2 }), C.beard, H.head));
  }
  if (C.hair === 'messy' || C.hair === 'swept') {
    // tufts pushing out from under the cap, flicked up at the tips
    const N = 9;
    for (let q = 0; q < N; q++) {
      const a = Math.PI * (0.42 + (1.16 * q) / (N - 1)),
        x = Math.sin(a),
        z = Math.cos(a),
        d = C.hair === 'swept' ? 0.11 : 0.07 + 0.025 * (q % 2),
        low = C.hair === 'swept' ? 0.9 : 0.915 - 0.025 * (q % 2);
      put(M, lock([[x * 0.225, 1.04, z * 0.215 - 0.01], [x * 0.262, 0.965, z * 0.25 - 0.012], [x * (0.27 + d * 0.35), low, z * (0.255 + d * 0.35) - 0.015], [x * (0.27 + d), low - 0.005, z * (0.255 + d) - 0.015]], 0.052), q % 2 ? dark : C.beard, H.head);
    }
  }
  if (C.hair === 'long') {
    const N = 11;
    for (let q = 0; q < N; q++) {
      const a = Math.PI * (0.45 + (1.1 * q) / (N - 1)),
        x = Math.sin(a),
        z = Math.cos(a),
        e = q % 2;
      put(M, lock([[x * 0.22, 1.04, z * 0.21], [x * 0.262, 0.93, z * 0.25 - 0.01], [x * 0.265, 0.8, z * 0.255 - 0.02], [x * 0.285, 0.69 + 0.02 * e, z * 0.275 - 0.03]], 0.062, { p: 0.42 }), e ? dark : C.beard, H.head);
    }
  }
  if (C.hair === 'tail') {
    put(M, egg([0, 0.915, -0.13], [0.19, 0.085, 0.105], { n: 14, m: 10 }), dark, H.head);
    put(M, egg([0, 0.872, -0.245], [0.042, 0.032, 0.032], { n: 10, m: 8 }), C.scarf, H.head);
    put(M, lock([[0, 0.865, -0.25], [0, 0.82, -0.31], [0.015, 0.74, -0.325], [0.03, 0.67, -0.3]], 0.05, { ends: 1 }), C.beard, H.head);
  }
  const f = C.face,
    mouth = (y, w) => put(M, lock([[-w, y - 0.008, 0.2], [-w * 0.3, y + 0.002, 0.214], [w * 0.5, y, 0.212], [w * 1.1, y + 0.012, 0.196]], 0.0085, { ends: 1 }), C.ink, H.head),
    chin = c => put(M, egg([0, 0.745, 0.145], [0.075, 0.042, 0.06], { n: 14, m: 10 }), c, H.head);
  if (f === 'stubble') {
    // a few days without a razor
    put(M, egg([0, 0.808, 0.056], [0.2185, 0.12, 0.158], { n: 20, m: 12, box: 0.12 }), shade, H.head);
    chin(shade);
    put(M, egg([0, 0.822, 0.196], [0.072, 0.024, 0.02], { n: 12, m: 8 }), C.skinD, H.head);
    mouth(0.823, 0.055);
  }
  if (f === 'short' || f === 'point') {
    // trimmed close along the jaw, the mouth showing under a neat moustache
    put(M, egg([0, 0.8, 0.06], [0.2235, 0.118, 0.162], { n: 22, m: 14, box: 0.12 }), C.beard, H.head);
    both(k => put(M, lock([[k * 0.235, 0.98, 0.05], [k * 0.236, 0.9, 0.055], [k * 0.222, 0.82, 0.07]], 0.03, { ends: 1 }), C.beard, H.head));
    put(M, egg([0, 0.83, 0.204], [0.06, 0.021, 0.02], { n: 12, m: 8 }), C.skinD, H.head);
    mouth(0.831, 0.045);
    both(k => put(M, lock([[0, 0.868, 0.222], [k * 0.05, 0.868, 0.222], [k * 0.095, 0.84, 0.2], [k * 0.115, 0.8, 0.178]], 0.026, { p: 0.4 }), dark, H.head));
    if (f === 'short') put(M, egg([0, 0.735, 0.14], [0.09, 0.05, 0.075], { n: 14, m: 10 }), C.beard, H.head);
    else {
      // drawn to a point and bound with a brass ring
      put(M, lock([[0, 0.76, 0.12], [0, 0.7, 0.19], [0, 0.62, 0.225], [0, 0.53, 0.235], [0, 0.47, 0.225]], 0.095, { p: 0.75, n: 12 }), C.beard, H.head);
      const g = new THREE.TorusGeometry(0.047, 0.014, 8, 16);
      g.rotateX(Math.PI / 2 - 0.12);
      g.translate(0, 0.585, 0.231);
      put(M, g, C.gold, H.head);
    }
  }
  if (f === 'handlebar' || f === 'chops') {
    chin(C.skin);
    mouth(0.812, 0.05);
    // a moustache to be proud of
    both(k => put(M, lock(f === 'handlebar' ? [[k * 0.004, 0.862, 0.235], [k * 0.07, 0.85, 0.235], [k * 0.14, 0.83, 0.205], [k * 0.195, 0.855, 0.175], [k * 0.2, 0.905, 0.17]] : [[k * 0.004, 0.862, 0.232], [k * 0.07, 0.852, 0.23], [k * 0.135, 0.83, 0.2], [k * 0.2, 0.825, 0.13]], f === 'handlebar' ? 0.036 : 0.034, f === 'handlebar' ? { p: 0.6, n: 14 } : { p: 0.15 }), C.beard, H.head));
    if (f === 'chops') both(k => put(M, lock([[k * 0.23, 0.99, 0.05], [k * 0.245, 0.91, 0.055], [k * 0.238, 0.83, 0.075], [k * 0.2, 0.79, 0.12]], 0.05, { ends: 1 }), C.beard, H.head));
  }
  // a nose that has met a boom or two
  put(M, egg([0.004, 0.908, 0.242], [0.048, 0.042, 0.046], { n: 12, m: 10 }), C.skinD, H.head);
  // the scar, down through his left brow
  put(M, egg([-0.142, 1.0, 0.2], [0.007, 0.03, 0.012], { n: 8, m: 8, rot: [0, -0.4, 0.2] }), C.scar, H.head);
  put(M, egg([-0.155, 0.878, 0.2], [0.007, 0.028, 0.014], { n: 8, m: 8, rot: [0, -0.4, 0.15] }), C.scar, H.head);
  // the eyes: big, dark, a spark in each
  const ex = 0.09,
    ey = 0.955,
    ez = 0.207;
  for (const k of [-1, 1]) {
    put(M, egg([k * ex, ey, ez], [0.05, 0.053, 0.024], { n: 14, m: 10, rot: [0, k * 0.28, 0] }), C.white, H.head);
    put(M, egg([k * (ex - 0.006), ey - 0.004, ez + 0.013], [0.031, 0.04, 0.016], { n: 12, m: 10, rot: [0, k * 0.22, 0] }), C.ink, H.head);
    put(M, egg([k * (ex - 0.006) - 0.011, ey + 0.014, ez + 0.028], [0.0105, 0.012, 0.005], { n: 8, m: 6 }), C.white, H.head);
  }
  // ---- the cap: a band, a crown that sags to one side, a peak, an anchor ----
  put(M, loft([[1.05, 0.247, 0.235], [1.063, 0.257, 0.245], [1.1, 0.256, 0.244]], 20, { box: 0.06 }), C.capD, H.head);
  put(M, loft([[1.098, 0.258, 0.246], [1.125, 0.294, 0.282, 0, 0.006], [1.155, 0.31, 0.296, -0.004, 0.014], [1.185, 0.306, 0.29, -0.01, 0.022], [1.207, 0.27, 0.255, -0.014, 0.026], [1.217, 0.17, 0.16, -0.016, 0.028], [1.22, 0.05, 0.045, -0.016, 0.028]], 32), C.cap, H.head);
  {
    // the peak: half a dish, tipped down over his eyes
    const g = loft([[0.018, 0.232, 0.2], [0.012, 0.25, 0.27], [0, 0.246, 0.335], [-0.01, 0.238, 0.33], [0, 0.22, 0.2]], 14, { a0: -1.25, a1: 1.25 });
    g.rotateX(0.1);
    g.translate(0, 1.07, 0);
    put(M, g, C.peak, H.head);
    put(M, loft([[1.068, 0.263, 0.251], [1.083, 0.263, 0.251]], 14, { a0: -1.2, a1: 1.2 }), C.gold, H.head);
  }
  {
    const z = 0.289,
      y = 1.142,
      A = (dx, dy, rx, ry, rz) => put(M, egg([dx, y + dy, z - Math.abs(dx) * 0.12 + dy * 0.28], [rx, ry, 0.009], { n: 8, m: 6, rot: [0.27, 0, rz || 0] }), C.gold, H.head);
    A(0, 0, 0.007, 0.036);
    A(0, 0.034, 0.013, 0.012);
    A(0, 0.016, 0.023, 0.006);
    A(0.018, -0.026, 0.02, 0.008, 0.5);
    A(-0.018, -0.026, 0.02, 0.008, -0.5);
  }
  // ---- one mesh, one skeleton ----
  const meshOf = D => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3));
    return g;
  };
  {
    const g = meshOf(M);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(M.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(M.sw, 4));
    const m = new THREE.SkinnedMesh(g, mat);
    m.castShadow = true;
    m.frustumCulled = false;
    m.add(H.body);
    H.flip.add(m);
    H.g.updateMatrixWorld(true);
    m.bind(new THREE.Skeleton(bones));
    H.mesh = m;
  }
  // ---- the parts that act: brows, eyelids, a grin; the logbook ----
  const piece = (par, base, at, fn) => {
    const D = mk();
    fn((geo, c) => put(D, geo, c, null, at));
    const o = new THREE.Mesh(meshOf(D), mat);
    o.frustumCulled = false;
    o.position.set(at[0] - base[0], at[1] - base[1], -(at[2] - base[2]));
    par.add(o);
    return o;
  };
  const hb = [0, J.head, 0];
  H.brows = [];
  H.lids = [];
  for (const k of [-1, 1]) {
    const b = piece(H.head, hb, [k * 0.098, 1.004, 0.226], a => {
      a(egg([k * 0.098, 1.004, 0.226], [0.07, 0.024, 0.028], { n: 12, m: 8, box: 0.15, rot: [0, k * 0.3, k * 0.24] }), dark);
    });
    b.userData.y0 = b.position.y;
    H.brows.push(b);
    // (hinged at the top of the eye)
    H.lids.push(
      piece(H.head, hb, [k * ex, ey + 0.05, ez + 0.008], a => {
        a(egg([k * ex, ey - 0.002, ez + 0.011], [0.053, 0.055, 0.026], { n: 12, m: 8, rot: [0, k * 0.28, 0] }), C.skin);
      })
    );
  }
  H.lids.forEach(l => (l.scale.y = 0.05));
  H.smile = piece(H.head, hb, [0, 0.818, 0.243], a => {
    a(egg([0, 0.818, 0.236], [0.062, 0.03, 0.02], { n: 14, m: 8 }), C.ink);
    a(egg([0, 0.827, 0.243], [0.05, 0.013, 0.018], { n: 12, m: 6, box: 0.3 }), C.white);
  });
  H.smile.visible = false;
  H.book = piece(H.torso, [0, J.hip, 0], [0, 0.44, 0.33], a => {
    a(egg([0, 0.44, 0.33], [0.12, 0.012, 0.085], { box: 0.7 }), C.vestD);
    a(egg([0, 0.45, 0.33], [0.11, 0.012, 0.076], { box: 0.7 }), C.white);
  });
  H.pencil = piece(H.book, [0, 0.44, 0.33], [0.05, 0.46, 0.33], a => a(egg([0.05, 0.5, 0.33], [0.007, 0.05, 0.007], { n: 6, m: 6 }), C.gold));
  H.pencil.rotation.z = -0.6;
  H.book.visible = false;
  H.p = { lookY: 0, lookX: 0, hunch: 0, write: 0, stars: 0, smile: 0, worry: 0, duck: 0, blinkT: 2, blink: 0, tiller: 1 };
  H.chibi = true;
  return H;
}
// ---- ready poses (t = seconds): stand, walk, wave, fists on hips, haul a rope, cheer, sit at the tiller ----
function chibiPose(H, name, t) {
  const S = Math.sin,
    A = H.arms,
    E = H.elbows,
    L = H.legs,
    K = H.knees,
    each = (l, f) => l.forEach((b, i) => f(b, i, i ? 1 : -1)),
    br = S(t * 1.9);
  for (const b of [H.body, H.hips, H.torso, H.neck, H.head, ...A, ...E, ...H.hands, ...L, ...K]) b.rotation.set(0, 0, 0);
  H.body.position.set(0, 0, 0);
  H.hips.position.y = H.hipY || 0.3;
  H.torso.scale.set(1 + 0.012 * br, 1, 1 + 0.018 * br);
  H.smile.visible = false;
  let frown = 0.12;
  each(A, (b, i, k) => b.rotation.set(0.12, 0, k * (0.2 + 0.02 * br)));
  each(E, (b, i, k) => b.rotation.set(0.35, 0, 0));
  H.head.rotation.y = 0.18 * S(t * 0.6);
  if (name === 'walk') {
    const w = t * 6.5;
    each(L, (b, i, k) => (b.rotation.x = 0.62 * k * S(w)));
    each(K, (b, i, k) => (b.rotation.x = -0.75 * Math.max(0, S(w * 1 + (i ? -1.2 : -1.2 + Math.PI)))));
    each(A, (b, i, k) => b.rotation.set(-0.6 * k * S(w), 0, k * 0.3));
    each(E, b => (b.rotation.x = 0.7));
    H.body.position.y = 0.022 * Math.abs(S(w));
    H.body.rotation.z = 0.07 * S(w);
    H.torso.rotation.x = -0.08;
    H.head.rotation.set(0.05, 0, -0.05 * S(w));
  } else if (name === 'wave') {
    A[1].rotation.set(0.35, 0, (H.burly ? 1.7 : H.mouth ? 1.42 : 1.75) + 0.08 * S(t * 7));
    E[1].rotation.set(0, 0, (H.mouth ? 0.7 : 0.95) + 0.4 * S(t * 7));
    H.head.rotation.z = -0.08;
    H.smile.visible = true;
    frown = -0.1;
  } else if (name === 'tough') {
    // fists on his hips, weight back, a slow look round
    each(A, (b, i, k) => b.rotation.set(-0.12, 0, k * (0.95 + 0.02 * br)));
    each(E, (b, i, k) => b.rotation.set(0.25, 0, -k * 1.75));
    H.torso.rotation.x = 0.08;
    H.head.rotation.x = -0.06;
    frown = 0.3;
  } else if (name === 'haul') {
    const h = t * 2.6,
      p = 0.5 + 0.5 * S(h);
    each(A, (b, i, k) => b.rotation.set(1.55 - 0.5 * (i ? p : 1 - p), 0, -k * 0.16));
    each(E, (b, i) => (b.rotation.x = 0.15 + 1.15 * (i ? p : 1 - p)));
    H.torso.rotation.set(0.24 + 0.1 * S(h * 2), 0.28 * S(h), 0);
    H.hips.position.y = (H.hipY || 0.3) - 0.03;
    each(L, (b, i) => (b.rotation.x = i ? 0.5 : -0.3));
    each(K, (b, i) => (b.rotation.x = i ? -0.55 : -0.25));
    H.head.rotation.set(-0.1, -0.2 * S(h), 0);
    frown = 0.4;
  } else if (name === 'cheer') {
    const j = Math.abs(S(t * 5));
    H.body.position.y = 0.09 * j;
    each(A, (b, i, k) => b.rotation.set(0.1, 0, k * (1.95 + 0.15 * S(t * 10))));
    each(E, (b, i, k) => b.rotation.set(0, 0, k * 0.75));
    each(L, (b, i, k) => (b.rotation.z = k * 0.12 * j));
    H.head.rotation.set(0.18, 0, 0);
    H.smile.visible = true;
    frown = -0.15;
  } else if (name === 'sit') {
    H.hips.position.y = 0;
    each(L, (b, i, k) => b.rotation.set(1.45, 0, k * 0.1));
    each(K, b => (b.rotation.x = -1.5));
    A[1].rotation.set(-0.7, 0, 0.35 + 0.08 * S(t * 0.9));
    E[1].rotation.x = 0.25;
    A[0].rotation.set(0.45, 0, -0.1);
    E[0].rotation.x = 0.5;
  }
  each(H.brows, (b, i, k) => {
    b.rotation.z = k * (H.mouth ? frown * 0.6 : frown);
    b.position.y = b.userData.y0 - 0.014 * Math.max(0, frown) + 0.05 * Math.max(0, -frown);
  });
  const bl = t % 3.7;
  each(H.lids, l => {
    l.scale.y = bl < 0.14 ? 1 : l.userData.shut ? 0.05 : 0.22;
    if (l.userData.shut) l.visible = bl < 0.14; // (the second sailor's lids are only there while they are shut)
  });
  if (H.mouth) H.mouth.visible = !H.smile.visible;
  each(H.scarf, (b, i) => b.rotation.set(0.1 + 0.12 * S(t * 3 - i * 0.7), 0, 0.12 * S(t * 2.3 - i * 0.6)));
}
