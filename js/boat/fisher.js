// =====================================================================
//  THE FISHERMAN: the main character. A burly chibi in crisp facets: barrel chest, thick arms, hardly a neck, short legs
//  in big rubber boots; a square jaw, a broad nose, small sharp eyes under heavy brows.
//  FISHERS holds the looks to choose from. Same bones and the same parts as the figures before him (H.*), so every
//  animation moves him. Drawn facing +z, turned to -z (the way the game wants him) in tris().
// =====================================================================
const FISHERS = {
  // yellow bib overalls over a navy jumper, a wool hat, a short dark beard
  1: { top: '#34507c', topD: '#26406a', bib: '#f0b42c', bibD: '#cf9119', trou: '#f0b42c', boot: '#2f4a44', bootT: '#e9dfc8', hair: '#4a3020', hat: 'beanie', hatC: '#cf4a2e', beard: 'full' },
  // the oilskin man: long yellow coat, sou'wester, a grey beard
  2: { top: '#f0b42c', topD: '#cf9119', trou: '#34415a', boot: '#2f4a44', bootT: '#263c37', hair: '#b9b8b2', hat: 'souwester', hatC: '#f0b42c', beard: 'full', coat: 1, eye: '#4f86a8' },
  // no beard: stubble and a big moustache, a flat fisherman's cap, sleeves shoved up, orange bibs
  3: { top: '#efe6d2', topD: '#35558a', stripe: 1, bib: '#e2672b', bibD: '#bd4e1b', trou: '#e2672b', boot: '#26303f', bootT: '#e9dfc8', hair: '#2f2522', hat: 'cap', hatC: '#2b3a5c', beard: 'tache' }
};
function fisherBuild(cc) {
  const C = Object.assign({ skin: '#e8a67c', skinD: '#cf7f5b', red: '#d9785a', ink: '#1c1a20', white: '#fffaf0', gold: '#e6b94a', eye: '#3f7fa6', tat: '#35507c' }, cc || FISHERS[1]),
    mat = FK.mat(),
    J = { hip: 0.36, knee: 0.2, sh: 0.665, shX: 0.225, elbow: 0.5, neck: 0.735, head: 0.765 },
    H = { g: new THREE.Group(), flip: new THREE.Group(), mats: { jacket: { color: new THREE.Color(C.top) }, cap: { color: new THREE.Color(C.hatC) } }, tris: 0, eyes: [], compass: null, hipY: J.hip, chibi: true, burly: true };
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
  H.capTip = bone(H.head, 0, 0.45, 0);
  H.capTip2 = bone(H.capTip, 0, 0.05, 0);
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
    H.hands.push(bone(E, k * 0.015, -0.15, 0.01));
    const L = bone(H.hips, k * 0.1, 0, 0);
    H.legs.push(L);
    H.knees.push(bone(L, k * 0.008, J.knee - J.hip, 0));
  }
  // (he has no scarf: its bones are kept, with nothing on them, for the animations that move it)
  H.scarf = [];
  for (let k = 0; k < 5; k++) H.scarf.push(bone(k ? H.scarf[k - 1] : H.torso, 0, k ? -0.05 : 0.35, 0));
  // ---- the modelling kit ----
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    CC = new Map(),
    cl = h => CC.get(h) || (CC.set(h, new THREE.Color(h)), CC.get(h)),
    mk = () => ({ p: [], n: [], c: [], si: [], sw: [] }),
    A3 = new THREE.Vector3(),
    B3 = new THREE.Vector3(),
    C3 = new THREE.Vector3();
  // T: a list of triangles [[a,b,c],...] (each corner [x,y,z]); flat facets, each a touch lighter or darker than its neighbour
  const tris = (D, T, col, W, o) => {
    o = o || {};
    const off = o.off;
    for (const t of T) {
      A3.set(...t[0]);
      B3.set(...t[1]).sub(A3);
      C3.set(...t[2]).sub(A3);
      B3.cross(C3);
      if (B3.lengthSq() < 1e-14) continue;
      B3.normalize();
      const base = typeof col === 'function' ? col((t[0][0] + t[1][0] + t[2][0]) / 3, (Math.min(t[0][1], t[1][1], t[2][1]) + Math.max(t[0][1], t[1][1], t[2][1])) / 2, (t[0][2] + t[1][2] + t[2][2]) / 3) : cl(col),
        j = o.jit === undefined ? 0.96 + 0.08 * rnd() : 1 + o.jit * (rnd() - 0.5);
      for (const i of [0, 2, 1]) {
        const q = t[i],
          n = o.nrm ? o.nrm(q) : [B3.x, B3.y, B3.z];
        D.p.push(q[0] - (off ? off[0] : 0), q[1] - (off ? off[1] : 0), -q[2] + (off ? off[2] : 0));
        D.n.push(n[0], n[1], -n[2]);
        D.c.push(base.r * j, base.g * j, base.b * j);
        if (W) {
          const w = (typeof W === 'function' ? W(q[0], q[1], q[2]) : [[W, 1]]).filter(e => e[1] > 0.001),
            s = w.reduce((a, e) => a + e[1], 0);
          for (let e = 0; e < 4; e++) {
            D.si.push(w[e] ? bi(w[e][0]) : 0);
            D.sw.push(w[e] ? w[e][1] / s : 0);
          }
        }
      }
      H.tris++;
    }
  };
  // rings [y, rx, rz, z, x] to triangles; a0..a1 an open skin (0 = front); box squares it; tw turns every other ring for diamonds
  const loft = (R, n, o) => {
    o = o || {};
    const full = o.a0 === undefined,
      e = 1 - (o.box || 0),
      f = v => Math.sign(v) * Math.pow(Math.abs(v), e),
      m = full ? n : n + 1,
      P = R.map((r, i) =>
        [...Array(m)].map((_, k) => {
          const a = full ? ((k + (o.tw && i % 2 ? 0.5 : 0)) / n) * TAU : (r[5] === undefined ? o.a0 : r[5]) + (((r[5] === undefined ? o.a1 : TAU - r[5]) - (r[5] === undefined ? o.a0 : r[5])) * k) / n;
          return [(r[4] || 0) + f(Math.sin(a)) * r[1], r[0] + (o.wave ? o.wave(a, i) : 0), (r[3] || 0) + f(Math.cos(a)) * r[2]];
        })
      ),
      T = [],
      up = R[1][0] > R[0][0] || o.up;
    for (let i = 0; i < R.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const q = (k + 1) % m,
          a = P[i][k],
          b = P[i][q],
          c = P[i + 1][k],
          d = P[i + 1][q],
          two = o.tw && i % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]];
        for (const t of two) T.push(up ? t : [t[0], t[2], t[1]]);
      }
    if (full && !o.open)
      for (const i of [0, R.length - 1]) {
        const c = [R[i][4] || 0, R[i][0], R[i][3] || 0];
        for (let k = 0; k < n; k++) T.push((i > 0) === !!up ? [P[i][k], P[i][(k + 1) % n], c] : [P[i][(k + 1) % n], P[i][k], c]);
      }
    return T;
  };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    norm = v => {
      const l = Math.hypot(...v) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a spike: a four-sided blade along a curve through three points, ridge outward (away from cen)
  const spike = (p0, p1, p2, w, th, cen, o) => {
    o = o || {};
    const n = o.n || 5,
      T = [],
      rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - t,
        p = [0, 1, 2].map(q => u * u * p0[q] + 2 * u * t * p1[q] + t * t * p2[q]),
        d = norm([0, 1, 2].map(q => 2 * u * (p1[q] - p0[q]) + 2 * t * (p2[q] - p1[q]))),
        out = norm([p[0] - cen[0], p[1] - cen[1], p[2] - cen[2]]),
        s = norm(cross(d, out)),
        up = norm(cross(s, d)),
        k = i === n ? 0 : (o.fat || 0.75) + (1 - (o.fat || 0.75)) * Math.sin(Math.PI * Math.min(1, t * 1.6 + 0.1)) - Math.pow(t, 2.2) * 0.75;
      rings.push([add(p, s, w * k), add(p, up, th * k), add(p, s, -w * k), add(p, up, -th * 0.6 * k)]);
    }
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 4; k++) {
        const q = (k + 1) % 4,
          a = rings[i][k],
          b = rings[i][q],
          c = rings[i + 1][k],
          d = rings[i + 1][q];
        T.push([a, b, d], [a, d, c]);
      }
    return T;
  };
  const sm = (a, b, v) => {
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    },
    M = mk(),
    wT = (x, y) => {
      const h = 0.75 * sm(0.49, 0.41, y);
      return [[H.torso, 1 - h], [H.hips, h]];
    },
    wLeg = s => (x, y) => {
      const k = sm(J.knee + 0.035, J.knee - 0.03, y),
        h = 0.5 * sm(J.hip - 0.05, J.hip + 0.02, y);
      return [[H.legs[s], 1 - k - h], [H.knees[s], k], [H.hips, h]];
    },
    wArm = s => (x, y) => {
      const e = sm(J.elbow + 0.03, J.elbow - 0.03, y),
        t = 0.4 * sm(J.sh, J.sh + 0.045, y);
      return [[H.arms[s], 1 - e - t], [H.elbows[s], e], [H.torso, t]];
    },
    each = f => [-1, 1].forEach((k, s) => f(k, s));
  const BR = [[0.33, 0.195, 0.172], [0.4, 0.222, 0.2, 0.008], [0.48, 0.24, 0.222, 0.018], [0.56, 0.248, 0.216, 0.014], [0.63, 0.25, 0.194, 0.004], [0.69, 0.226, 0.165, 0], [0.735, 0.155, 0.13, -0.002], [0.765, 0.105, 0.1, 0]],
    girth = y => {
      let i = 0;
      while (i < BR.length - 2 && BR[i + 1][0] < y) i++;
      const a = BR[i],
        b = BR[i + 1],
        t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
      return [1, 2, 3].map(q => (a[q] || 0) + ((b[q] || 0) - (a[q] || 0)) * t);
    },
    round = (y, o) => {
      const g = girth(y);
      return [y, g[0] + o, g[1] + o, g[2]];
    },
    // a point on his front or back: x, y, how far off the cloth, side (1 front, -1 back)
    on = (x, y, o, sd) => {
      const g = girth(y);
      return [x, y, g[2] + sd * (g[1] * Math.sqrt(Math.max(0.03, 1 - (x / g[0]) ** 2)) + o)];
    },
    // a small slab lying on him: corners given as [x, y]
    slab = (P, o, th, col, W, sd) => {
      const f = P.map(p => on(p[0], p[1], o + th, sd || 1)),
        b = P.map(p => on(p[0], p[1], o - 0.01, sd || 1)),
        T = [],
        n = P.length,
        c = [0, 1, 2].map(q => f.reduce((a, p) => a + p[q], 0) / n);
      for (let i = 0; i < n; i++) {
        const q = (i + 1) % n;
        T.push([c, f[i], f[q]], [f[i], b[i], b[q]], [f[i], b[q], f[q]]);
      }
      tris(M, (sd || 1) > 0 ? T : T.map(t => [t[0], t[2], t[1]]), col, W);
    };
  // a panel that follows the curve of his belly: rows of [y, half width], standing o off the cloth, with an edge
  const panel = (R, o, col, W) => {
    const n = 8,
      P = R.map(q => [...Array(n + 1)].map((_, i) => on(q[1] * ((2 * i) / n - 1), q[0], o, 1))),
      T = [];
    for (let j = 0; j < R.length - 1; j++)
      for (let i = 0; i < n; i++) T.push([P[j][i], P[j][i + 1], P[j + 1][i + 1]], [P[j][i], P[j + 1][i + 1], P[j + 1][i]]);
    const back = p => [p[0], p[1], p[2] - o - 0.012],
      m = R.length - 1;
    for (let i = 0; i < n; i++) T.push([P[m][i], P[m][i + 1], back(P[m][i + 1])], [P[m][i], back(P[m][i + 1]), back(P[m][i])]);
    for (let j = 0; j < m; j++) {
      T.push([P[j][n], back(P[j][n]), back(P[j + 1][n])], [P[j][n], back(P[j + 1][n]), P[j + 1][n]]);
      T.push([back(P[j][0]), P[j][0], P[j + 1][0]], [back(P[j][0]), P[j + 1][0], back(P[j + 1][0])]);
    }
    tris(M, T, col, W);
  };
  // ---- legs: short and thick, big rubber boots with a pale rim and a heavy sole ----
  each((k, s) => {
    const x = k * 0.104;
    tris(M, loft([[0.17, 0.088, 0.092, 0, x * 1.06], [0.22, 0.096, 0.1, 0.003, x * 1.05], [0.3, 0.106, 0.118, 0.002, x], [0.385, 0.108, 0.14, 0.004, x * 0.88]], 9), C.trou, wLeg(s));
    tris(M, loft([[0.04, 0.088, 0.096, -0.012, x * 1.12], [0.1, 0.08, 0.086, -0.006, x * 1.1], [0.175, 0.097, 0.102, 0, x * 1.08]], 9), C.boot, H.knees[s]);
    tris(M, loft([[0.168, 0.104, 0.109, 0, x * 1.08], [0.176, 0.109, 0.114, 0, x * 1.08], [0.203, 0.109, 0.114, 0, x * 1.08], [0.21, 0.09, 0.095, 0, x * 1.08]], 9), C.bootT, H.knees[s]);
    tris(M, loft([[0.03, 0.093, 0.155, 0.05, x * 1.16], [0.07, 0.094, 0.152, 0.05, x * 1.16], [0.105, 0.077, 0.118, 0.036, x * 1.15], [0.128, 0.05, 0.07, 0.012, x * 1.13]], 11, { box: 0.14 }), C.boot, H.knees[s]);
    tris(M, loft([[0, 0.1, 0.163, 0.052, x * 1.16], [0.034, 0.102, 0.166, 0.052, x * 1.16]], 11, { box: 0.14 }), C.ink, H.knees[s]);
  });
  // ---- the body ----
  if (C.stripe) {
    const R = [];
    for (let i = 0; i <= 13; i++) R.push(round(0.33 + 0.033 * i, 0));
    tris(M, loft(R, 14, { box: 0.08 }), (x, y) => cl(Math.floor((y - 0.33) / 0.033) % 2 ? C.topD : C.top), wT);
  } else tris(M, loft(BR.map(r => r.slice()), 14, { box: 0.08 }), C.top, wT);
  // the roll neck
  if (!C.coat) tris(M, loft([[0.715, 0.15, 0.135, 0.004], [0.735, 0.172, 0.158, 0.006], [0.775, 0.168, 0.154, 0.006], [0.79, 0.135, 0.125, 0.004]], 13, { tw: 1 }), C.stripe ? C.topD : C.topD, H.torso);
  if (C.bib) {
    // the overalls: up to the waist all round, a bib in front, straps over the shoulders with brass clips, a pocket
    tris(M, loft([[0.315, 0.17, 0.158], [0.33, 0.21, 0.188], round(0.4, 0.014), round(0.455, 0.015), round(0.462, 0.002)], 14, { box: 0.08 }), C.bib, wT);
    tris(M, loft([round(0.436, 0.024), round(0.465, 0.024)], 14, { box: 0.08 }), C.bibD, wT);
    panel([[0.4635, 0.168], [0.495, 0.159], [0.54, 0.143], [0.59, 0.13], [0.636, 0.126]], 0.017, C.bib, wT);
    panel([[0.61, 0.129], [0.64, 0.128]], 0.023, C.bibD, H.torso);
    panel([[0.492, 0.072], [0.53, 0.074], [0.568, 0.074]], 0.026, C.bibD, H.torso);
    panel([[0.5, 0.062], [0.53, 0.063], [0.55, 0.063]], 0.031, C.bib, H.torso);
    each(k => {
      const P = [on(k * 0.106, 0.61, 0.028, 1), on(k * 0.12, 0.665, 0.018, 1), [k * 0.132, 0.727, 0.105], [k * 0.137, 0.75, 0.045], [k * 0.137, 0.752, -0.02], [k * 0.13, 0.727, -0.095], on(k * 0.112, 0.66, 0.016, -1), on(k * 0.08, 0.55, 0.014, -1), on(k * 0.05, 0.455, 0.014, -1)],
        T = [],
        w = 0.024,
        E = P.map(p => {
          const o = norm([0, p[1] - 0.6, p[2]]);
          return [[p[0] - w, p[1], p[2]], [p[0] + w, p[1], p[2]], [p[0] + w, p[1] - o[1] * 0.02, p[2] - o[2] * 0.02], [p[0] - w, p[1] - o[1] * 0.02, p[2] - o[2] * 0.02]];
        });
      for (let i = 0; i < P.length - 1; i++)
        for (let q = 0; q < 4; q++) {
          const r = (q + 1) % 4;
          T.push([E[i][q], E[i][r], E[i + 1][r]], [E[i][q], E[i + 1][r], E[i + 1][q]]);
        }
      tris(M, T, C.bibD, H.torso);
      slab([[k * 0.106 - 0.022, 0.596], [k * 0.106 + 0.022, 0.596], [k * 0.106 + 0.022, 0.634], [k * 0.106 - 0.022, 0.634]], 0.032, 0.008, C.gold, H.torso);
    });
  }
  if (C.coat) {
    // the oilskin: straight and heavy to the knee, a flap down the front with toggles, a collar, two pockets
    const wCoat = (x, y, z) => {
        if (y > 0.4) return wT(x, y);
        const d = sm(0.38, 0.24, y) * 0.6,
          r = sm(-0.06, 0.06, x),
          fr = 0.35 + 0.65 * sm(-0.1, 0.08, z);
        return [[H.hips, 1 - d * fr], [H.legs[1], d * fr * r], [H.legs[0], d * fr * (1 - r)]];
      },
      R = [[0.235, 0.268, 0.248, 0.004], [0.32, 0.252, 0.234, 0.01], round(0.42, 0.022), round(0.5, 0.02), round(0.58, 0.018), round(0.64, 0.016), round(0.69, 0.016), round(0.735, 0.014), round(0.765, 0.012)],
      hem = (a, i) => (i ? 0 : 0.016 * Math.sin(a * 5));
    tris(M, loft(R, 14, { box: 0.08, open: 1, wave: hem }), C.top, wCoat);
    tris(M, loft(R.slice(0, 4).map(r => [r[0], r[1] - 0.012, r[2] - 0.012, r[3]]), 14, { box: 0.08, open: 1, wave: hem }).map(t => [t[0], t[2], t[1]]), C.topD, wCoat);
    const F = R.slice(0, 8).map(r => [[0.0, r[0], r[3] + r[2] + 0.003], [0.055, r[0], r[3] + r[2] + 0.004], [-0.012, r[0], r[3] + r[2] + 0.016], [0.05, r[0], r[3] + r[2] + 0.012]]),
      T = [];
    for (let i = 0; i < F.length - 1; i++) T.push([F[i][2], F[i][3], F[i + 1][3]], [F[i][2], F[i + 1][3], F[i + 1][2]], [F[i][3], F[i][1], F[i + 1][1]], [F[i][3], F[i + 1][1], F[i + 1][3]], [F[i][0], F[i][2], F[i + 1][2]], [F[i][0], F[i + 1][2], F[i + 1][0]]);
    tris(M, T, C.topD, wCoat);
    for (const y of [0.42, 0.52, 0.62]) {
      const g = girth(y);
      tris(M, loft([[y - 0.012, 0.036, 0.013, g[2] + g[1] + 0.036, 0.018], [y + 0.012, 0.036, 0.013, g[2] + g[1] + 0.036, 0.018]], 6), '#5b3a26', wT);
    }
    each(k => {
      tris(M, loft([[0.33, 0.05, 0.018, 0.212, k * 0.135], [0.4, 0.052, 0.018, 0.2, k * 0.135]], 4), C.topD, wCoat);
      slab([[k * 0.13 - 0.05, 0.405], [k * 0.13 + 0.05, 0.405], [k * 0.13 + 0.05, 0.43], [k * 0.13 - 0.05, 0.43]], 0.02, 0.02, C.top, wT);
    });
    tris(M, loft([[0.725, 0.165, 0.142, 0, 0, 0.3], [0.76, 0.196, 0.175, -0.004, 0, 0.36], [0.8, 0.205, 0.185, -0.01, 0, 0.5]], 11, { a0: 0.3, a1: TAU - 0.3 }), C.top, H.torso);
    tris(M, loft([[0.725, 0.155, 0.132, 0, 0, 0.3], [0.76, 0.186, 0.165, -0.004, 0, 0.36], [0.8, 0.195, 0.175, -0.01, 0, 0.5]], 11, { a0: 0.3, a1: TAU - 0.3 }).map(t => [t[0], t[2], t[1]]), C.topD, H.torso);
    tris(M, loft([[0.72, 0.13, 0.12, 0.004], [0.745, 0.15, 0.14, 0.008], [0.785, 0.14, 0.13, 0.008]], 12, { tw: 1 }), '#34507c', H.torso);
  }
  // ---- arms: thick, the sleeves shoved up over the elbow (or an oilskin cuff), forearms like hams, big fists ----
  each((k, s) => {
    const X = y => k * (J.shX + 0.012 + (J.sh - y) * 0.2),
      up = [[0.47, 0.072, 0.076, 0, X(0.47)], [0.54, 0.083, 0.087, 0, X(0.54)], [0.61, 0.091, 0.096, 0, X(0.61)], [0.665, 0.088, 0.096, 0, X(0.665)], [0.71, 0.062, 0.078, 0, X(0.72)]];
    if (C.stripe) {
      const R = [];
      for (let i = 0; i <= 7; i++) {
        const y = 0.479 + 0.033 * i,
          q = up.findIndex(r => r[0] > y),
          a = up[Math.max(0, (q < 0 ? up.length - 1 : q) - 1)],
          b = up[q < 0 ? up.length - 1 : q],
          t = Math.min(1, (y - a[0]) / Math.max(1e-6, b[0] - a[0]));
        R.push([y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 0, X(y)]);
      }
      tris(M, loft(R, 9), (x, y) => cl(Math.floor((y - 0.479) / 0.033 + 1) % 2 ? C.topD : C.top), wArm(s));
    } else tris(M, loft(up, 9), C.top, wArm(s));
    if (C.coat) {
      tris(M, loft([[0.392, 0.078, 0.08, 0.008, X(0.392)], [0.43, 0.075, 0.078, 0.005, X(0.43)], [0.5, 0.076, 0.08, 0, X(0.5)]], 9), C.top, wArm(s));
      tris(M, loft([[0.376, 0.08, 0.083, 0.008, X(0.376)], [0.382, 0.088, 0.091, 0.008, X(0.382)], [0.428, 0.086, 0.089, 0.006, X(0.428)], [0.434, 0.07, 0.073, 0.006, X(0.434)]], 9), C.topD, H.elbows[s]);
    } else {
      tris(M, loft([[0.462, 0.078, 0.082, 0, X(0.462)], [0.47, 0.091, 0.095, 0, X(0.47)], [0.505, 0.093, 0.097, 0, X(0.505)], [0.518, 0.08, 0.084, 0, X(0.518)]], 10, { tw: 1 }), C.stripe ? C.top : C.topD, wArm(s));
      tris(M, loft([[0.352, 0.052, 0.056, 0.012, X(0.352)], [0.39, 0.066, 0.07, 0.01, X(0.39)], [0.435, 0.078, 0.082, 0.006, X(0.435)], [0.48, 0.072, 0.076, 0, X(0.48)]], 9), C.skin, wArm(s));
      if (k < 0) {
        // an anchor inked on the forearm
        const ax = X(0.425) - 0.079,
          A = (dy, dz, ry, rz) => tris(M, loft([[0.425 + dy - ry, 0.006, rz * 0.7, 0.008 + dz, ax], [0.425 + dy, 0.0075, rz, 0.008 + dz, ax], [0.425 + dy + ry, 0.006, rz * 0.7, 0.008 + dz, ax]], 6), C.tat, wArm(s), { jit: 0 });
        A(0, 0, 0.028, 0.006);
        A(0.03, 0, 0.009, 0.01);
        A(0.014, 0, 0.005, 0.018);
        A(-0.026, 0, 0.006, 0.016);
        A(-0.018, 0.02, 0.011, 0.006);
        A(-0.018, -0.02, 0.011, 0.006);
      }
    }
    // the fist: a palm, four fingers curled in, a thumb across
    const hx = X(0.33) - k * 0.002;
    tris(M, loft([[0.268, 0.034, 0.045, 0.012, hx], [0.285, 0.056, 0.064, 0.012, hx], [0.325, 0.064, 0.07, 0.012, hx], [0.358, 0.05, 0.056, 0.012, hx]], 8, { box: 0.12 }), C.skin, H.hands[s]);
    for (let q = 0; q < 4; q++) tris(M, loft([[0.287 + q * 0.0185 - 0.0085, 0.038, 0.02, 0.071, hx - k * 0.006], [0.287 + q * 0.0185 + 0.0075, 0.038, 0.02, 0.071, hx - k * 0.006]], 6, { box: 0.2 }), q % 2 ? C.skin : C.skinD, H.hands[s]);
    tris(M, spike([hx - k * 0.045, 0.345, 0.03], [hx - k * 0.066, 0.325, 0.07], [hx - k * 0.022, 0.313, 0.108], 0.02, 0.026, [hx, 0.32, 0], { n: 4 }), C.skin, H.hands[s]);
  });
  // ---- the head: broad, square in the jaw ----
  const cy = J.head,
    HP = [[0, 0.092, 0.062, 0.078], [0.022, 0.138, 0.108, 0.052], [0.06, 0.172, 0.148, 0.028], [0.11, 0.187, 0.172, 0.01], [0.17, 0.19, 0.182, 0.002], [0.23, 0.186, 0.182, -0.002], [0.285, 0.166, 0.166, -0.006], [0.33, 0.12, 0.124, -0.01], [0.355, 0.05, 0.054, -0.012]],
    prof = t => {
      let i = 0;
      while (i < HP.length - 2 && HP[i + 1][0] < t) i++;
      const a = HP[i],
        b = HP[i + 1],
        f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
      return [1, 2, 3].map(q => a[q] + (b[q] - a[q]) * f);
    },
    surf = (x, y) => {
      const [rx, rz, z] = prof(y - cy),
        u = Math.min(0.98, Math.abs(x) / rx);
      return z + rz * Math.sqrt(1 - u * u);
    },
    faceN = q => norm([q[0] * 0.95, (q[1] - cy - 0.17) * 0.6, Math.max(0.02, q[2])]);
  {
    const R = [];
    for (let i = 0; i <= 14; i++) {
      const t = (0.355 * i) / 14,
        [a, b, c] = prof(t);
      R.push([cy + t, a, b, c]);
    }
    tris(M, loft(R, 24), C.skin, H.head, { nrm: q => norm([q[0] / 0.036, (q[1] - cy - 0.175) / 0.036, q[2] / 0.034]), jit: 0 });
  }
  each(k => tris(M, loft([[cy + 0.125, 0.014, 0.022, -0.012, k * 0.19], [cy + 0.155, 0.028, 0.038, -0.012, k * 0.2], [cy + 0.2, 0.03, 0.04, -0.016, k * 0.206], [cy + 0.225, 0.014, 0.02, -0.018, k * 0.204]], 6), C.skin, H.head));
  // things drawn on the face: a star-shaped outline of points, laid on the skin in rings so it follows the curve
  const decal = (D, pts, c, col, off, o) => {
    const T = [],
      N = pts.length,
      at = (i, f) => {
        const p = pts[i % N],
          x = c[0] + (p[0] - c[0]) * f,
          y = c[1] + (p[1] - c[1]) * f;
        return [x, y, surf(x, y) + off];
      };
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < N; i++) {
        const f0 = r / 3,
          f1 = (r + 1) / 3,
          a = at(i, f0),
          b = at(i + 1, f0),
          e = at(i, f1),
          d = at(i + 1, f1);
        T.push([a, e, d]);
        if (r) T.push([a, d, b]);
      }
    // (make every one face forward)
    for (const t of T) if ((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) < 0) t.reverse();
    tris(D, T, col, o && o.W, Object.assign({ nrm: faceN, jit: 0 }, o || {}));
  };
  const ell = (x, y, rx, ry, n, f) =>
      [...Array(n || 16)].map((_, i) => {
        const a = (i / (n || 16)) * TAU,
          p = [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
        return f ? f(p) : p;
      }),
    // a brush stroke: a line that swells in the middle
    stroke = (D, P, w, col, off, o) => {
      // (the edge at each point is square to the whole stroke there, so the pieces join without steps)
      const N = P.map((_, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)];
        return norm([-(b[1] - a[1]), b[0] - a[0], 0]);
      });
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i],
          b = P[i + 1],
          n = N[i],
          m = N[i + 1],
          wa = w[i],
          wb = w[i + 1];
        const pts = [[a[0] + n[0] * wa, a[1] + n[1] * wa], [b[0] + m[0] * wb, b[1] + m[1] * wb], [b[0] - m[0] * wb, b[1] - m[1] * wb], [a[0] - n[0] * wa, a[1] - n[1] * wa]];
        decal(D, pts, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], col, off, o);
      }
    };
  // ---- the eyes: small and sharp, half shut against the glare ----
  const EX = 0.07,
    EY = cy + 0.192,
    W0 = { W: H.head },
    lidY = u => EY + 0.0175 + 0.007 * u - 0.006 * u * u; // u: -1 at the nose, 1 at the temple
  each(k => {
    const cx = k * EX,
      cut = p => [p[0], Math.min(p[1], lidY(((p[0] - cx) * k) / 0.036))],
      ix = cx - k * 0.003;
    decal(M, ell(cx, EY - 0.002, 0.036, 0.03, 20, cut), [cx, EY - 0.006], C.white, 0.003, W0);
    decal(M, ell(ix, EY - 0.002, 0.0215, 0.027, 18, cut), [ix, EY - 0.006], C.eye, 0.005, W0);
    decal(M, ell(ix, EY - 0.001, 0.0125, 0.016, 14, cut), [ix, EY - 0.003], C.ink, 0.007, W0);
    decal(M, ell(ix - 0.007, EY + 0.006, 0.0058, 0.0062, 10), [ix - 0.007, EY + 0.006], C.white, 0.009, W0);
    stroke(M, [-1.05, -0.5, 0, 0.5, 1.05].map(u => [cx + k * u * 0.036, lidY(u)]), [0.003, 0.0055, 0.0062, 0.006, 0.003], C.ink, 0.0095, W0);
    // a bag under the eye, and crow's feet from years of looking into the sun
    stroke(M, [[cx - k * 0.022, EY - 0.036], [cx + k * 0.006, EY - 0.041], [cx + k * 0.03, EY - 0.034]], [0.001, 0.0024, 0.001], C.skinD, 0.004, W0);
    stroke(M, [[cx + k * 0.048, EY - 0.002], [cx + k * 0.066, EY + 0.006]], [0.0022, 0.0008], C.skinD, 0.004, W0);
    stroke(M, [[cx + k * 0.047, EY - 0.012], [cx + k * 0.066, EY - 0.016]], [0.0022, 0.0008], C.skinD, 0.004, W0);
    // wind-burnt cheeks
    decal(M, ell(k * 0.108, cy + 0.133, 0.032, 0.02, 12), [k * 0.108, cy + 0.133], '#' + new THREE.Color(C.skin).lerp(new THREE.Color(C.red), 0.28).getHexString(), 0.0028, W0);
  });
  // a broad nose, broken once
  {
    const z = surf(0, cy + 0.15);
    tris(M, loft([[cy + 0.112, 0.022, 0.022, z + 0.006], [cy + 0.123, 0.044, 0.038, z + 0.012, 0.001], [cy + 0.145, 0.043, 0.045, z + 0.014, 0.002], [cy + 0.172, 0.026, 0.034, z + 0.004, 0.004], [cy + 0.208, 0.016, 0.02, z - 0.008, 0]], 7), '#' + new THREE.Color(C.skin).lerp(new THREE.Color(C.red), 0.45).getHexString(), H.head);
  }
  // ---- hair and beard: cut from the same block, in facets ----
  const dark = '#' + new THREE.Color(C.hair).multiplyScalar(0.75).getHexString(),
    // a skin of hair on the head between two lines, a (radians, 0 = front) from a0 to a1; thick(j) = how far it stands off
    pelt = (a0, a1, n, m, top, bot, thick, col, rag) => {
      const P = [];
      for (let j = 0; j <= m; j++)
        P.push([...Array(n + 1)].map((_, i) => {
          const a = a0 + ((a1 - a0) * i) / n,
            t0 = top(a),
            t1 = bot(a) - (j === m ? (i % 2 ? rag || 0 : 0) : 0),
            y = t0 + ((t1 - t0) * j) / m,
            [rx, rz, z] = prof(Math.max(0.012, y)),
            o = thick(j / m, a) + (j && j < m && i && i < n ? 0.008 * (rnd() - 0.5) : 0),
            sh = y < 0.012 ? 1 - Math.min(0.75, (0.012 - y) * 5.5) : 1;
          return [Math.sin(a) * (rx + o) * sh, cy + y, z + Math.cos(a) * (rz + o) * sh];
        }));
      const T = [];
      for (let j = 0; j < m; j++)
        for (let i = 0; i < n; i++) {
          const a = P[j][i],
            b = P[j][i + 1],
            c = P[j + 1][i],
            d = P[j + 1][i + 1];
          if ((i + j) % 2) T.push([c, d, b], [c, b, a]);
          else T.push([c, d, a], [d, b, a]);
        }
      tris(M, T, col, H.head, { jit: 0.2 });
      // close the underside, up to the chin
      const u = [0, cy + 0.03, 0.03];
      if (rag !== undefined) tris(M, P[m].slice(0, -1).map((p, i) => [P[m][i + 1], p, u]), dark, H.head);
    };
  pelt(1.35, TAU - 1.35, 14, 3, () => 0.3, a => 0.105 + 0.05 * Math.max(0, Math.cos((a - Math.PI) / 1)) * -1 + 0.03, () => 0.012, C.hair);
  each(k => pelt(k > 0 ? 1.12 : -1.42, k > 0 ? 1.42 : -1.12, 2, 3, () => 0.29, () => 0.12, () => 0.01, C.hair));
  const tache = big =>
    each(k => tris(M, spike([k * 0.002, cy + 0.107, surf(0, cy + 0.107) + 0.012], [k * 0.07, cy + (big ? 0.112 : 0.108), surf(0.07, cy + 0.1) + 0.05], [k * (big ? 0.152 : 0.118), cy + (big ? 0.052 : 0.058), surf(big ? 0.15 : 0.118, cy + 0.06) + 0.012], big ? 0.031 : 0.024, 0.024, [0, cy + 0.12, 0], { n: 6, fat: 0.9 }), big ? C.hair : dark, H.head));
  let mz = 0.004;
  if (C.beard === 'full') {
    // round the jaw from ear to ear, fullest at the chin
    pelt(-1.5, 1.5, 16, 5, a => 0.082 + 0.13 * Math.pow(Math.min(1, Math.abs(a) / 1.4), 1.9), a => -0.062 * Math.pow(Math.max(0, Math.cos(a * 0.95)), 0.8) + 0.03 * Math.abs(Math.sin(a)), (t, a) => 0.005 + 0.036 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.75)) * (0.45 + 0.55 * Math.max(0, Math.cos(a))), C.hair, 0.014);
    tache(false);
    mz = 0.034;
  } else {
    const sh = '#' + new THREE.Color(C.skin).lerp(new THREE.Color(C.hair), 0.3).getHexString();
    pelt(-1.45, 1.45, 20, 5, a => 0.088 + 0.1 * Math.pow(Math.min(1, Math.abs(a) / 1.4), 2), () => 0.004, () => 0.0025, sh);
    tache(true);
  }
  // ---- the hat ----
  const tilt = (o, rx, rz, dx, dy, dz) =>
    o.map(t =>
      t.map(q => {
        let x = q[0],
          y = q[1] - (cy + 0.3),
          z = q[2];
        [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
        [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
        return [x + (dx || 0), y + cy + 0.3 + (dy || 0), z + (dz || 0)];
      })
    );
  const hatD = '#' + new THREE.Color(C.hatC).multiplyScalar(0.72).getHexString();
  if (C.hat === 'beanie') {
    const T = o => tilt(o, -0.16, 0.04, 0, 0, -0.008);
    tris(M, T(loft([[cy + 0.29, 0.2, 0.198], [cy + 0.355, 0.198, 0.196], [cy + 0.405, 0.165, 0.163], [cy + 0.44, 0.1, 0.1], [cy + 0.452, 0.03, 0.03]], 13, { tw: 1 })), C.hatC, H.head);
    tris(M, T(loft([[cy + 0.247, 0.2, 0.198], [cy + 0.254, 0.218, 0.216], [cy + 0.315, 0.221, 0.219], [cy + 0.324, 0.2, 0.198]], 18)), hatD, H.head, { jit: 0.24 });
  } else if (C.hat === 'souwester') {
    const T = o => tilt(o, -0.1, 0, 0, 0, -0.006),
      br = a => 0.5 - 0.5 * Math.cos(a); // 0 in front, 1 behind: the brim runs long down his back
    const rim = (r, y, w) => [...Array(18)].map((_, i) => {
      const a = (i / 18) * TAU,
        l = r + w * (0.55 + 0.75 * br(a));
      return [Math.sin(a) * l, cy + y - w * (0.25 + 0.75 * br(a)) + (Math.cos(a) > 0.6 ? w * 0.22 : 0), Math.cos(a) * l];
    });
    const A = rim(0.196, 0.262, 0),
      B2 = rim(0.196, 0.262, 0.105),
      top = [],
      und = [];
    for (let i = 0; i < 18; i++) {
      const q = (i + 1) % 18,
        lo = p => [p[0], p[1] - 0.012, p[2]];
      top.push([B2[i], B2[q], A[q]], [B2[i], A[q], A[i]]);
      und.push([lo(B2[i]), lo(A[q]), lo(B2[q])], [lo(B2[i]), lo(A[i]), lo(A[q])], [lo(B2[i]), lo(B2[q]), B2[q]], [lo(B2[i]), B2[q], B2[i]]);
    }
    tris(M, T(top), C.hatC, H.head);
    tris(M, T(und), hatD, H.head);
    tris(M, T(loft([[cy + 0.258, 0.2, 0.198], [cy + 0.33, 0.198, 0.196], [cy + 0.39, 0.165, 0.165], [cy + 0.425, 0.1, 0.1], [cy + 0.435, 0.03, 0.03]], 12)), C.hatC, H.head);
    tris(M, T(loft([[cy + 0.262, 0.204, 0.202], [cy + 0.284, 0.2045, 0.2025]], 12)), hatD, H.head);
  } else {
    // a flat fisherman's cap: a soft crown, a cord, a short peak
    const T = o => tilt(o, -0.12, -0.07, 0, 0.004, -0.008);
    tris(M, T(loft([[cy + 0.262, 0.194, 0.192], [cy + 0.308, 0.2, 0.198]], 16)), hatD, H.head);
    tris(M, T(loft([[cy + 0.305, 0.202, 0.2], [cy + 0.335, 0.232, 0.228, 0.004], [cy + 0.368, 0.226, 0.222, 0], [cy + 0.392, 0.15, 0.148, -0.006], [cy + 0.398, 0.04, 0.04, -0.006]], 14, { tw: 1 })), C.hatC, H.head);
    tris(M, T(loft([[cy + 0.282, 0.192, 0.18], [cy + 0.268, 0.2, 0.272], [cy + 0.258, 0.195, 0.267], [cy + 0.27, 0.186, 0.178]], 10, { a0: -1.1, a1: 1.1 })), C.ink, H.head);
    tris(M, T(loft([[cy + 0.29, 0.205, 0.203], [cy + 0.302, 0.205, 0.203]], 12, { a0: -1.1, a1: 1.1 })), C.gold, H.head);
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
  // ---- the parts that act: brows, eyelids, the mouth; the logbook ----
  const piece = (par, base, o, fn) => {
    const D = mk();
    fn(D);
    const m = new THREE.Mesh(meshOf(D), mat);
    m.frustumCulled = false;
    m.position.set(o[0] - base[0], o[1] - base[1], -(o[2] - base[2]));
    par.add(m);
    return m;
  };
  const hb = [0, J.head, 0];
  H.brows = [];
  H.lids = [];
  each(k => {
    // heavy brows, standing off the face
    const o = [k * 0.072, cy + 0.232, surf(0.072, cy + 0.232)];
    const b = piece(H.head, hb, o, D => tris(D, spike([k * 0.018, cy + 0.216, surf(0.018, cy + 0.216) + 0.008], [k * 0.075, cy + 0.243, surf(0.07, cy + 0.235) + 0.028], [k * 0.132, cy + 0.226, surf(0.13, cy + 0.226) + 0.004], 0.0165, 0.016, [0, cy + 0.15, 0], { n: 5, fat: 1 }), dark, null, { off: o }));
    b.userData.y0 = b.position.y;
    H.brows.push(b);
    const lo = [k * EX, EY + 0.024, surf(EX, EY + 0.024)];
    const lid = piece(H.head, hb, lo, D => {
      decal(D, ell(k * EX, EY - 0.003, 0.045, 0.039, 18, p => [p[0], Math.min(p[1], EY + 0.026)]), [k * EX, EY - 0.006], C.skin, 0.011, { off: lo });
      stroke(D, [-1, -0.5, 0, 0.5, 1].map(u => [k * EX + u * 0.034, EY - 0.024 + 0.01 * u * u]), [0.0015, 0.0035, 0.004, 0.0035, 0.0015], C.ink, 0.013, { off: lo });
    });
    lid.userData.shut = true;
    H.lids.push(lid);
  });
  H.lids.forEach(l => (l.scale.y = 0.05));
  const my = C.beard === 'full' ? 0.062 : 0.05,
    mo = [0, cy + my, surf(0, cy + my)],
    lip = '#' + new THREE.Color(C.skin).lerp(new THREE.Color(C.red), 0.6).getHexString();
  H.mouth = piece(H.head, hb, mo, D => {
    decal(D, ell(0.002, cy + my - 0.004, 0.034, 0.0105, 14), [0.002, cy + my - 0.004], lip, mz + 0.006, { off: mo });
    stroke(D, [[-0.036, cy + my - 0.003], [-0.01, cy + my + 0.0015], [0.014, cy + my + 0.001], [0.038, cy + my + 0.004]], [0.0012, 0.0035, 0.0035, 0.0012], C.ink, mz + 0.008, { off: mo });
  });
  H.smile = piece(H.head, hb, mo, D => {
    decal(D, [[-0.052, cy + my + 0.012], [-0.02, cy + my + 0.006], [0.02, cy + my + 0.006], [0.054, cy + my + 0.014], [0.036, cy + my - 0.014], [0.002, cy + my - 0.026], [-0.034, cy + my - 0.015]], [0.002, cy + my - 0.004], C.ink, mz + 0.008, { off: mo });
    decal(D, [[-0.043, cy + my + 0.009], [-0.02, cy + my + 0.004], [0.02, cy + my + 0.004], [0.045, cy + my + 0.01], [0.034, cy + my - 0.004], [0.002, cy + my - 0.009], [-0.032, cy + my - 0.005]], [0.002, cy + my], C.white, mz + 0.01, { off: mo });
  });
  H.smile.visible = false;
  H.book = piece(H.torso, [0, J.hip, 0], [0, 0.5, 0.36], D => {
    tris(D, loft([[0.492, 0.1, 0.075, 0.36], [0.502, 0.1, 0.075, 0.36]], 4), '#5b3a26', null, { off: [0, 0.5, 0.36] });
    tris(D, loft([[0.502, 0.09, 0.066, 0.36], [0.512, 0.09, 0.066, 0.36]], 4), C.white, null, { off: [0, 0.5, 0.36] });
  });
  H.pencil = piece(H.book, [0, 0.5, 0.36], [0.04, 0.515, 0.36], D => tris(D, loft([[0.515, 0.003, 0.003, 0.36, 0.04], [0.59, 0.006, 0.006, 0.36, 0.04]], 5), C.gold, null, { off: [0.04, 0.515, 0.36] }));
  H.pencil.rotation.z = -0.6;
  H.book.visible = false;
  H.p = { lookY: 0, lookX: 0, hunch: 0, write: 0, stars: 0, smile: 0, worry: 0, duck: 0, blinkT: 2, blink: 0, tiller: 1 };
  return H;
}
