// =====================================================================
//  THE SAILOR, second design: a chibi anime sea dog in crisp facets.
//  Big head with a narrow chin, large slanted eyes, chunky spikes of hair, a long coat with its collar up,
//  a wool jumper, a scarf, slim legs in heavy boots. Same bones as before, so every animation moves him.
//  SAILORS holds the looks to choose from. Drawn facing +z, turned to -z (the way the game wants him) in put().
// =====================================================================
const SAILORS = {
  1: { hair: '#2b3350', hairL: '#435078', eye: '#2f9fb0', coat: '#2b3f66', coatD: '#1f2e4d', lining: '#c8443a', knit: '#efe6d2', knitD: '#d8cbb0', scarf: '#d2392f', trou: '#4a4f5e', boot: '#6a4229', cut: 'spiky', mark: 'scar' },
  2: { hair: '#e9dcc3', hairL: '#fbf4e2', eye: '#d98324', coat: '#f0b52e', coatD: '#d1931b', lining: '#8a5a1c', knit: '#2f6f78', knitD: '#255a62', scarf: '#f4ecd8', trou: '#3b4252', boot: '#37302e', cut: 'spiky', mark: 'plaster', hat: 'beanie', hatC: '#c4402f' },
  3: { hair: '#5a3524', hairL: '#7b4a30', eye: '#5f9a46', coat: '#8e2f2b', coatD: '#6d2220', lining: '#e0b04a', knit: '#e9dfca', knitD: '#d2c4a6', scarf: '#2c3f63', trou: '#3a3a44', boot: '#2f2624', cut: 'spiky', mark: 'patch', hat: 'cap', hatC: '#26355a', stubble: 1 }
};
function sailorBuild(cc) {
  const C = Object.assign({ skin: '#f2bd94', skinD: '#d9946c', ink: '#1c1a24', white: '#fffdf6', gold: '#e9b740', leather: '#5b3a26', glove: '#4a3226' }, SAILORS[1], cc || {}),
    mat = FK.mat(),
    J = { hip: 0.4, knee: 0.225, sh: 0.655, shX: 0.142, elbow: 0.535, neck: 0.7, head: 0.735 },
    H = { g: new THREE.Group(), flip: new THREE.Group(), mats: { jacket: { color: new THREE.Color(C.coat) }, cap: { color: new THREE.Color(C.scarf) } }, tris: 0, eyes: [], compass: null, hipY: J.hip, chibi: true };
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
      E = bone(A, k * 0.03, J.elbow - J.sh, 0);
    H.arms.push(A);
    H.elbows.push(E);
    H.hands.push(bone(E, k * 0.022, -0.115, 0.006));
    const L = bone(H.hips, k * 0.062, 0, 0);
    H.legs.push(L);
    H.knees.push(bone(L, k * 0.008, J.knee - J.hip, 0));
  }
  const SC = [0, 1, 2, 3, 4].map(k => [-0.075 - k * 0.02, 0.7 - k * 0.055, -0.105 - k * 0.022]); // the scarf's tail, off the back of his shoulder
  H.scarf = [];
  SC.forEach((s, k) => {
    const p = k ? SC[k - 1] : [0, J.hip, 0];
    H.scarf.push(bone(k ? H.scarf[k - 1] : H.torso, s[0] - p[0], s[1] - p[1], s[2] - p[2]));
  });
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
  // ---- legs: slim trousers, heavy boots with a folded top and a thick sole ----
  each((k, s) => {
    const x = k * 0.066;
    tris(M, loft([[0.17, 0.045, 0.048, 0, x * 1.1], [0.225, 0.051, 0.055, 0.004, x * 1.08], [0.32, 0.058, 0.064, 0, x], [0.415, 0.066, 0.078, 0, x * 0.85]], 8), C.trou, wLeg(s));
    tris(M, loft([[0.045, 0.058, 0.064, -0.008, x * 1.16], [0.1, 0.053, 0.058, -0.004, x * 1.14], [0.165, 0.062, 0.066, 0, x * 1.12]], 8), C.boot, H.knees[s]);
    tris(M, loft([[0.15, 0.072, 0.076, 0, x * 1.12], [0.158, 0.079, 0.083, 0, x * 1.12], [0.198, 0.082, 0.086, 0, x * 1.12], [0.205, 0.06, 0.064, 0, x * 1.12]], 8), C.leather, H.knees[s]);
    // the foot: a big rounded toe
    tris(M, loft([[0.03, 0.068, 0.12, 0.045, x * 1.2], [0.062, 0.069, 0.118, 0.045, x * 1.2], [0.092, 0.055, 0.09, 0.032, x * 1.19], [0.112, 0.034, 0.05, 0.01, x * 1.17]], 10, { box: 0.12 }), C.boot, H.knees[s]);
    tris(M, loft([[0, 0.075, 0.128, 0.046, x * 1.2], [0.032, 0.076, 0.13, 0.046, x * 1.2]], 10, { box: 0.12 }), C.ink, H.knees[s]);
    tris(M, loft([[0.118, 0.0605, 0.066, -0.004, x * 1.14], [0.138, 0.0635, 0.068, -0.002, x * 1.13]], 8), C.gold, H.knees[s]);
  });
  // ---- a wool jumper, a belt ----
  tris(M, loft([[0.39, 0.108, 0.092], [0.45, 0.104, 0.086], [0.53, 0.115, 0.09], [0.61, 0.13, 0.092], [0.66, 0.115, 0.082], [0.7, 0.06, 0.058]], 12, { box: 0.1 }), C.knit, wT);
  for (let i = 0; i < 3; i++) tris(M, loft([[0.5 + i * 0.045, 0.116 + i * 0.006, 0.0945], [0.513 + i * 0.045, 0.118 + i * 0.006, 0.0955]], 12, { box: 0.1 }), C.knitD, wT);
  tris(M, loft([[0.415, 0.114, 0.098], [0.452, 0.111, 0.095]], 12, { box: 0.1 }), C.leather, H.hips);
  tris(M, loft([[0.41, 0.028, 0.012, 0.098], [0.458, 0.028, 0.012, 0.096]], 4), C.gold, H.hips);
  // ---- the coat: fitted to the waist, then flaring to the knee, open at the front, its hem uneven ----
  const wCoat = (x, y, z) => {
      if (y > 0.44) return wT(x, y);
      const d = sm(0.42, 0.24, y) * 0.62,
        r = sm(-0.05, 0.05, x),
        fr = 0.35 + 0.65 * sm(-0.1, 0.08, z);
      return [[H.hips, 1 - d * fr], [H.legs[1], d * fr * r], [H.legs[0], d * fr * (1 - r)]];
    },
    CR = [[0.235, 0.198, 0.178, -0.012, 0, 0.62], [0.32, 0.168, 0.15, -0.008, 0, 0.5], [0.4, 0.138, 0.122, -0.002, 0, 0.42], [0.455, 0.126, 0.108, 0, 0, 0.4], [0.54, 0.144, 0.112, 0, 0, 0.42], [0.62, 0.164, 0.116, 0, 0, 0.48], [0.668, 0.152, 0.104, 0, 0, 0.58], [0.695, 0.09, 0.08, -0.008, 0, 0.8]],
    hem = (a, i) => (i ? 0 : 0.022 * Math.abs(Math.sin(a * 3.5)) - 0.012);
  tris(M, loft(CR, 14, { a0: 0.5, a1: TAU - 0.5, box: 0.08, wave: hem }), C.coat, wCoat);
  tris(M, loft(CR.slice(0, 5).map(r => [r[0], r[1] - 0.007, r[2] - 0.007, r[3], 0, r[5]]), 14, { a0: 0.5, a1: TAU - 0.5, box: 0.08, wave: hem }).map(t => [t[0], t[2], t[1]]), C.lining, wCoat);
  // the front edges, buttons, pocket flaps
  each(k => {
    const E = CR.slice(0, 7).map((r, i) => {
      const f = v => Math.sign(v) * Math.pow(Math.abs(v), 0.92),
        at = (a, o) => [k * f(Math.sin(a)) * (r[1] + o), r[0] + hem(a, i), r[3] + f(Math.cos(a)) * (r[2] + o)];
      return [at(r[5] - 0.02, 0.003), at(r[5] + 0.2, 0.009)];
    });
    const T = [];
    for (let i = 0; i < E.length - 1; i++) {
      const [a, b] = E[i],
        [c, d] = E[i + 1];
      T.push(...(k > 0 ? [[a, b, c], [b, d, c]] : [[a, c, b], [b, c, d]]));
    }
    tris(M, T, C.coatD, wCoat);
    for (const y of [0.49, 0.555, 0.62]) {
      const q = 0.42 + 0.23;
      tris(M, loft([[y - 0.011, 0.011, 0.008, 0.1 * Math.cos(q) + 0.036, k * (0.138 * Math.sin(q) + 0.014)], [y + 0.011, 0.011, 0.008, 0.1 * Math.cos(q) + 0.036, k * (0.138 * Math.sin(q) + 0.014)]], 6), C.gold, H.torso);
    }
    tris(M, loft([[0.352, 0.012, 0.04, 0.03, k * 0.155], [0.385, 0.012, 0.042, 0.03, k * 0.146]], 4), C.coatD, wCoat);
  });
  // a belt at the back of the coat
  tris(M, loft([[0.448, 0.131, 0.113], [0.47, 0.133, 0.114]], 10, { a0: 1.5, a1: TAU - 1.5, box: 0.08 }), C.coatD, wT);
  // the collar, turned up against the wind
  {
    const R = [[0.672, 0.1, 0.084, -0.008, 0, 0.95], [0.72, 0.122, 0.104, -0.016, 0, 1.02], [0.775, 0.152, 0.134, -0.024, 0, 1.12]],
      W = a => (Math.abs(Math.cos(a / 2)) > 0.93 ? 0 : 0);
    tris(M, loft(R, 10, { a0: 1, a1: TAU - 1 }), C.coat, H.torso);
    tris(M, loft(R.map(r => [r[0], r[1] - 0.008, r[2] - 0.008, r[3], 0, r[5]]), 10, { a0: 1, a1: TAU - 1 }).map(t => [t[0], t[2], t[1]]), C.lining, H.torso);
  }
  // ---- arms: slim sleeves with a big turned-back cuff, gloves ----
  each((k, s) => {
    const X = y => k * (J.shX + (J.sh - y) * 0.24);
    tris(M, loft([[0.4, 0.043, 0.046, 0.006, X(0.42)], [0.47, 0.042, 0.045, 0.003, X(0.47)], [0.535, 0.044, 0.047, 0, X(0.535)], [0.6, 0.049, 0.052, 0, X(0.6)], [0.65, 0.052, 0.055, 0, X(0.65)], [0.682, 0.036, 0.045, 0, X(0.69)]], 8), C.coat, wArm(s));
    tris(M, loft([[0.425, 0.053, 0.056, 0.006, X(0.425)], [0.432, 0.059, 0.062, 0.006, X(0.432)], [0.482, 0.056, 0.059, 0.004, X(0.482)], [0.487, 0.044, 0.047, 0.003, X(0.487)]], 8), C.coatD, H.elbows[s]);
    tris(M, loft([[0.45, 0.012, 0.01, 0.062, X(0.45)], [0.466, 0.012, 0.01, 0.062, X(0.466)]], 6), C.gold, H.elbows[s]);
    const hx = X(0.39);
    tris(M, loft([[0.335, 0.02, 0.03, 0.012, hx], [0.35, 0.036, 0.045, 0.012, hx], [0.385, 0.041, 0.048, 0.01, hx], [0.412, 0.034, 0.038, 0.008, hx]], 8, { tw: 1 }), (x, y) => cl(y < 0.362 ? C.skin : C.glove), H.hands[s]);
    tris(M, spike([hx - k * 0.022, 0.398, 0.035], [hx - k * 0.036, 0.382, 0.062], [hx - k * 0.03, 0.352, 0.066], 0.014, 0.016, [hx, 0.38, 0], { n: 3 }), C.skin, H.hands[s]);
  });
  // ---- the scarf: a thick wrap, a tail behind for the wind ----
  tris(M, loft([[0.675, 0.092, 0.084, 0.004], [0.69, 0.116, 0.108, 0.008], [0.722, 0.12, 0.112, 0.01], [0.748, 0.1, 0.09, 0.006]], 11, { tw: 1 }), C.scarf, H.torso);
  tris(M, loft([[0.655, 0.03, 0.022, 0.112, 0.03], [0.69, 0.04, 0.028, 0.116, 0.02], [0.72, 0.028, 0.02, 0.112, 0.015]], 6), C.scarf, H.torso);
  {
    const T = [],
      R = SC.concat([[SC[4][0] - 0.02, SC[4][1] - 0.05, SC[4][2] - 0.02]]).map((q, i) => {
        const w = 0.026 + 0.007 * i;
        return [[q[0] - w, q[1], q[2] + 0.012], [q[0] + w, q[1], q[2] + 0.012], [q[0] + w, q[1], q[2] - 0.012], [q[0] - w, q[1], q[2] - 0.012]];
      });
    for (let i = 0; i < 5; i++)
      for (let k = 0; k < 4; k++) {
        const q = (k + 1) % 4;
        T.push([R[i + 1][k], R[i + 1][q], R[i][q]], [R[i + 1][k], R[i][q], R[i][k]]);
      }
    T.push([R[5][1], R[5][0], R[5][2]], [R[5][2], R[5][0], R[5][3]]);
    tris(M, T, (x, y) => cl(y < 0.475 && y > 0.455 ? C.knit : C.scarf), (x, y) => {
      const v = Math.max(0, Math.min(3.999, (SC[0][1] - y) / 0.055)),
        k = Math.floor(v);
      return [[H.scarf[k], 1 - (v - k)], [H.scarf[k + 1], v - k]];
    });
  }
  // ---- the head: round skull, full cheeks, a small firm chin ----
  const cy = J.head,
    HP = [[0, 0.045, 0.035, 0.115], [0.02, 0.098, 0.08, 0.084], [0.055, 0.163, 0.146, 0.044], [0.105, 0.205, 0.19, 0.016], [0.165, 0.225, 0.215, 0.003], [0.24, 0.232, 0.226, -0.004], [0.31, 0.226, 0.224, -0.008], [0.37, 0.198, 0.2, -0.012], [0.42, 0.145, 0.15, -0.016], [0.45, 0.07, 0.074, -0.018]],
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
    faceN = q => norm([q[0] * 0.9, (q[1] - cy - 0.2) * 0.75, Math.max(0.02, q[2])]);
  {
    // (the face is smooth, so nothing breaks up the eyes; the hair and clothes carry the facets)
    const R = [];
    for (let i = 0; i <= 18; i++) {
      const t = (0.45 * i) / 18,
        [a, b, c] = prof(t);
      R.push([cy + t, a, b, c]);
    }
    const nf = q => norm([q[0] / 0.054, (q[1] - cy - 0.23) / 0.054, (q[2] + 0.004) / 0.05]);
    tris(M, loft(R, 24), C.skin, H.head, { nrm: nf, jit: 0 });
  }
  each(k => {
    tris(M, loft([[cy + 0.12, 0.012, 0.02, -0.02, k * 0.222], [cy + 0.155, 0.026, 0.034, -0.02, k * 0.236], [cy + 0.2, 0.026, 0.034, -0.025, k * 0.243], [cy + 0.225, 0.012, 0.018, -0.028, k * 0.24]], 6), C.skin, H.head);
  });
  tris(M, spike([-0.236, cy + 0.125, -0.012], [-0.252, cy + 0.112, -0.008], [-0.246, cy + 0.09, -0.01], 0.008, 0.008, [0, cy + 0.1, 0], { n: 3 }), C.gold, H.head);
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
  // ---- the eyes ----
  const EX = 0.094,
    EY = cy + 0.168,
    W0 = { W: H.head };
  // the upper lid cuts across the eye, lower toward the nose: that is the hard look
  const lidY = u => EY + 0.034 + 0.019 * u - 0.008 * u * u; // u: -1 at the nose, 1 at the temple
  each(k => {
    if (C.mark === 'patch' && k < 0) return;
    const cut = p => [p[0], Math.min(p[1], lidY(((p[0] - k * EX) * k) / 0.054))],
      cx = k * EX;
    decal(M, ell(cx, EY, 0.052, 0.056, 24, cut), [cx, EY - 0.012], C.white, 0.003, W0);
    const ix = cx - k * 0.007,
      iy = EY - 0.003,
      dark = '#' + new THREE.Color(C.eye).multiplyScalar(0.3).getHexString(),
      lite = '#' + new THREE.Color(C.eye).lerp(new THREE.Color('#ffffff'), 0.38).getHexString();
    decal(M, ell(ix, iy, 0.0405, 0.052, 24, cut), [ix, iy - 0.012], dark, 0.0055, W0);
    decal(M, ell(ix, iy - 0.003, 0.0345, 0.045, 24, p => [p[0], Math.min(p[1], EY + 0.012)]), [ix, iy - 0.018], C.eye, 0.0075, W0);
    decal(M, ell(ix, iy - 0.029, 0.022, 0.0135, 16), [ix, iy - 0.029], lite, 0.0095, W0);
    decal(M, ell(ix, iy + 0.001, 0.0165, 0.022, 16), [ix, iy + 0.001], C.ink, 0.0115, W0);
    decal(M, ell(ix - 0.013, iy + 0.013, 0.0115, 0.013, 14), [ix - 0.013, iy + 0.013], C.white, 0.0135, W0);
    decal(M, ell(ix + 0.015, iy - 0.024, 0.006, 0.007, 10), [ix + 0.015, iy - 0.024], C.white, 0.0135, W0);
    // the lash line: thick, with a flick at the outer corner
    const L = [-1.02, -0.6, -0.2, 0.2, 0.6, 1, 1.14].map(u => [cx + k * u * 0.054, u > 1.1 ? lidY(1) - 0.012 : lidY(u) - (Math.abs(u) > 0.9 ? 0.006 : 0)]);
    stroke(M, L, [0.005, 0.0095, 0.0105, 0.011, 0.011, 0.009, 0.001], C.ink, 0.015, W0);
    stroke(M, [[cx + k * 0.022, EY - 0.056], [cx + k * 0.041, EY - 0.046], [cx + k * 0.051, EY - 0.028]], [0.0012, 0.0028, 0.0012], C.skinD, 0.004, W0);
  });
  // ---- nose, mouth, marks ----
  tris(M, [[[0, cy + 0.128, surf(0, cy + 0.128) + 0.001], [-0.011, cy + 0.103, surf(0.011, cy + 0.103)], [0, cy + 0.107, surf(0, cy + 0.107) + 0.017]], [[0, cy + 0.128, surf(0, cy + 0.128) + 0.001], [0, cy + 0.107, surf(0, cy + 0.107) + 0.017], [0.011, cy + 0.103, surf(0.011, cy + 0.103)]], [[-0.011, cy + 0.103, surf(0.011, cy + 0.103)], [0.011, cy + 0.103, surf(0.011, cy + 0.103)], [0, cy + 0.107, surf(0, cy + 0.107) + 0.017]]], C.skinD, H.head);
  if (C.stubble) {
    const sh = '#' + new THREE.Color(C.skin).lerp(new THREE.Color(C.hair), 0.27).getHexString(),
      P = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1 + i / 12);
      P.push([Math.cos(a) * 0.15, cy + 0.082 + Math.sin(a) * 0.078]);
    }
    for (let i = 0; i <= 12; i++) P.push([0.15 - 0.025 * i, cy + 0.084 + 0.012 * Math.sin((i / 12) * Math.PI)]);
    decal(M, P, [0, cy + 0.05], sh, 0.0025, W0);
  }
  // a crooked, sure of itself mouth
  H.mouth = null;
  const line = [[-0.042, cy + 0.057], [-0.014, cy + 0.0545], [0.018, cy + 0.0565], [0.052, cy + 0.071]];
  if (C.mark === 'scar') {
    
    stroke(M, [[0.118, cy + 0.108], [0.132, cy + 0.08], [0.15, cy + 0.055]], [0.0015, 0.007, 0.001], '#c4604a', 0.005, W0);
  }
  if (C.mark === 'scar') stroke(M, [[0.098, cy + 0.096], [0.124, cy + 0.1], [0.156, cy + 0.088]].map(p => [p[0] + 0.004, p[1] - 0.012]), [0.001, 0.0035, 0.001], '#c4604a', 0.0055, W0);
  if (C.mark === 'plaster') {
    decal(M, [[-0.034, cy + 0.118], [0.03, cy + 0.127], [0.034, cy + 0.146], [-0.03, cy + 0.137]], [0, cy + 0.132], '#f7e6cd', 0.02, W0);
    decal(M, [[-0.011, cy + 0.122], [0.011, cy + 0.125], [0.013, cy + 0.142], [-0.009, cy + 0.139]], [0.001, cy + 0.132], '#e3c49c', 0.0215, W0);
  }
  if (C.mark === 'patch') {
    const P = ell(-0.096, EY - 0.002, 0.064, 0.06, 14, p => [p[0], Math.min(p[1], EY + 0.042 - (p[0] + 0.096) * 0.25)]);
    decal(M, P, [-0.095, EY], C.ink, 0.013, W0);
    decal(M, P.map(p => [-0.096 + (p[0] + 0.096) * 0.8, EY - 0.002 + (p[1] - EY + 0.002) * 0.8]), [-0.095, EY], '#34303f', 0.0145, W0);
    // the cord, round the head
    const T = [];
    for (let i = 0; i < 26; i++) {
      const pt = (q, w) => {
        const a = (q / 26) * TAU,
          y = cy + 0.235 - 0.045 * Math.sin(a) + w,
          [rx, rz, z] = prof(y - cy);
        return [Math.sin(a) * (rx + 0.006), y, z + Math.cos(a) * (rz + 0.006)];
      };
      T.push([pt(i, -0.006), pt(i + 1, -0.006), pt(i + 1, 0.006)], [pt(i, -0.006), pt(i + 1, 0.006), pt(i, 0.006)]);
    }
    tris(M, T, C.ink, H.head);
  }
  // ---- the hair: a cap of it, then big blades, swept up and to one side ----
  const hc = [0, cy + 0.235, -0.008],
    at = (a, e, r) => [hc[0] + Math.sin(a) * Math.cos(e) * 0.232 * r, hc[1] + Math.sin(e) * 0.222 * r, hc[2] + Math.cos(a) * Math.cos(e) * 0.228 * r],
    D2 = Math.PI / 180,
    blade = (a0, e0, a1, e1, r1, a2, e2, r2, w, col) => tris(M, spike(at(a0 * D2, e0 * D2, 0.97), at(a1 * D2, e1 * D2, r1), at(a2 * D2, e2 * D2, r2), w * 1.0, w * 0.52, hc, { fat: 0.85 }), col || C.hair, H.head);
  {
    // the shell: low at the back, high over the forehead
    const T = [],
      N = 18,
      V = 6,
      low = a => -34 + 72 * Math.pow((1 + Math.cos(a)) / 2, 1.5),
      P = [];
    for (let j = 0; j <= V; j++) P.push([...Array(N)].map((_, i) => {
      const a = (i / N) * TAU,
        l = low(a);
      return at(a, (l + (90 - l) * (j / V)) * D2, 1.11);
    }));
    for (let j = 0; j < V; j++)
      for (let i = 0; i < N; i++) {
        const q = (i + 1) % N;
        T.push([P[j][i], P[j][q], P[j + 1][q]], [P[j][i], P[j + 1][q], P[j + 1][i]]);
      }
    tris(M, T, C.hair, H.head);
  }
  const hat = C.hat;
  // the fringe: a few big blades from the crown, swept to one side, low over the brows
  blade(28, 66, 14, 40, 1.27, -4, 3, 1.17, 0.088);
  blade(36, 62, 38, 34, 1.27, 24, 0, 1.15, 0.078, C.hairL);
  blade(8, 66, -22, 42, 1.3, -34, 4, 1.21, 0.094, C.hairL);
  blade(-14, 60, -52, 36, 1.3, -60, -8, 1.2, 0.088);
  blade(50, 56, 60, 32, 1.27, 54, -6, 1.17, 0.082);
  // in front of the ears, and behind them, growing longer toward the nape
  each(k => {
    blade(k * 74, 44, k * 82, 14, 1.22, k * 76, -32, 1.13, 0.07, k > 0 ? C.hairL : C.hair);
    blade(k * 100, 46, k * 108, 8, 1.27, k * 116, -30, 1.42, 0.095);
    blade(k * 130, 40, k * 136, 0, 1.28, k * 144, -42, 1.4, 0.1, C.hairL);
    blade(k * 160, 30, k * 162, -10, 1.27, k * 164, -56, 1.34, 0.095);
  });
  blade(180, 28, 180, -14, 1.3, 184, -62, 1.36, 0.095, C.hairL);
  if (!hat) {
    // the crown: fat spikes, swept up and back like a breaking wave
    blade(24, 62, 26, 64, 1.42, 58, 62, 1.62, 0.11, C.hairL);
    blade(-16, 64, -26, 66, 1.45, -62, 60, 1.66, 0.115);
    blade(8, 72, 60, 82, 1.5, 172, 72, 1.8, 0.12, C.hairL);
    blade(70, 54, 78, 46, 1.4, 98, 32, 1.62, 0.105);
    blade(-70, 54, -78, 46, 1.4, -98, 32, 1.62, 0.105, C.hairL);
    blade(120, 58, 132, 48, 1.44, 146, 36, 1.7, 0.11, C.hairL);
    blade(-120, 58, -132, 48, 1.44, -146, 36, 1.7, 0.11);
    blade(180, 66, 180, 52, 1.46, 180, 34, 1.78, 0.115);
    blade(152, 34, 156, 14, 1.4, 162, -6, 1.6, 0.095);
    blade(-152, 34, -156, 14, 1.4, -162, -6, 1.6, 0.095, C.hairL);
  } else if (hat === 'beanie') {
    // a wool cap pushed back on his head
    const T = o => o.map(t => t.map(q => {
      const y = q[1] - (cy + 0.33),
        z = q[2],
        c = Math.cos(-0.3),
        s = Math.sin(-0.3);
      return [q[0], cy + 0.33 + y * c - z * s, y * s + z * c - 0.02];
    }));
    tris(M, T(loft([[cy + 0.33, 0.268, 0.268], [cy + 0.41, 0.258, 0.258], [cy + 0.48, 0.21, 0.21], [cy + 0.515, 0.12, 0.118], [cy + 0.53, 0.04, 0.04]], 14, { tw: 1 })), C.hatC, H.head);
    tris(M, T(loft([[cy + 0.29, 0.262, 0.262], [cy + 0.297, 0.284, 0.284], [cy + 0.356, 0.286, 0.286], [cy + 0.364, 0.25, 0.25]], 20)), '#ab3527', H.head, { jit: 0.22 });
    tris(M, T(loft([[cy + 0.52, 0.026, 0.026], [cy + 0.54, 0.046, 0.046], [cy + 0.575, 0.046, 0.046], [cy + 0.595, 0.022, 0.022]], 7, { tw: 1 })), C.scarf, H.head);
  } else if (hat === 'cap') {
    // a captain's cap, tipped back and to one side
    const T = o => o.map(t => t.map(q => {
      let [x, y, z] = [q[0], q[1] - (cy + 0.37), q[2]];
      const c = Math.cos(-0.2), s = Math.sin(-0.2), c2 = Math.cos(-0.13), s2 = Math.sin(-0.13);
      [y, z] = [y * c - z * s, y * s + z * c];
      [x, y] = [x * c2 - y * s2, x * s2 + y * c2];
      return [x + 0.01, y + cy + 0.375, z - 0.022];
    }));
    tris(M, T(loft([[cy + 0.355, 0.248, 0.244], [cy + 0.4, 0.25, 0.246]], 16)), C.ink, H.head);
    tris(M, T(loft([[cy + 0.398, 0.252, 0.248], [cy + 0.445, 0.304, 0.298], [cy + 0.485, 0.3, 0.292, -0.01], [cy + 0.51, 0.2, 0.195, -0.014], [cy + 0.516, 0.05, 0.05, -0.014]], 16, { tw: 1 })), C.hatC, H.head);
    tris(M, T(loft([[cy + 0.376, 0.256, 0.252], [cy + 0.392, 0.256, 0.252]], 16)), C.gold, H.head);
    tris(M, T(loft([[cy + 0.372, 0.244, 0.23], [cy + 0.352, 0.25, 0.345], [cy + 0.342, 0.244, 0.338], [cy + 0.36, 0.236, 0.225]], 10, { a0: -1.15, a1: 1.15 })), C.ink, H.head);
    tris(M, T(loft([[cy + 0.404, 0.006, 0.01, 0.262], [cy + 0.424, 0.034, 0.013, 0.284], [cy + 0.455, 0.026, 0.013, 0.302], [cy + 0.474, 0.004, 0.008, 0.302]], 6)), C.gold, H.head);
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
    const o = [k * 0.092, cy + 0.232, surf(0.092, cy + 0.232)],
      dk = '#' + new THREE.Color(C.hair).multiplyScalar(0.8).getHexString();
    const b = piece(H.head, hb, o, D => stroke(D, [[k * 0.026, cy + 0.209], [k * 0.06, cy + 0.226], [k * 0.112, cy + 0.247], [k * 0.158, cy + 0.238]], [0.011, 0.0165, 0.0145, 0.002], dk, 0.017, { off: o }));
    b.userData.y0 = b.position.y;
    H.brows.push(b);
    const lo = [k * EX, EY + 0.052, surf(EX, EY + 0.052)];
    const lid = piece(H.head, hb, lo, D => {
      if (C.mark === 'patch' && k < 0) return;
      const cut = p => [p[0], Math.min(p[1], EY + 0.05)];
      decal(D, ell(k * EX, EY - 0.004, 0.058, 0.068, 20, cut), [k * EX, EY - 0.01], C.skin, 0.0165, { off: lo });
      stroke(D, [-1, -0.5, 0, 0.5, 1].map(u => [k * EX + u * 0.05, EY - 0.05 + 0.02 * u * u]), [0.002, 0.005, 0.006, 0.005, 0.002], C.ink, 0.0185, { off: lo });
    });
    lid.userData.shut = true;
    H.lids.push(lid);
  });
  H.lids.forEach(l => (l.scale.y = 0.05));
  const mo = [0, cy + 0.06, surf(0, cy + 0.06)];
  H.mouth = piece(H.head, hb, mo, D => stroke(D, line, [0.002, 0.0045, 0.0048, 0.0018], C.ink, 0.006, { off: mo }));
  H.smile = piece(H.head, hb, mo, D => {
    const P = [[-0.045, cy + 0.076], [-0.015, cy + 0.071], [0.02, cy + 0.073], [0.052, cy + 0.084], [0.036, cy + 0.05], [0.004, cy + 0.034], [-0.03, cy + 0.045]];
    decal(D, P, [0.002, cy + 0.06], C.ink, 0.007, { off: mo });
    decal(D, [[-0.038, cy + 0.0725], [-0.015, cy + 0.0685], [0.02, cy + 0.0705], [0.045, cy + 0.079], [0.038, cy + 0.064], [0.004, cy + 0.057], [-0.03, cy + 0.06]], [0.002, cy + 0.065], C.white, 0.009, { off: mo });
    decal(D, [[-0.02, cy + 0.045], [0.004, cy + 0.049], [0.026, cy + 0.047], [0.004, cy + 0.036]], [0.004, cy + 0.044], '#d85a4c', 0.009, { off: mo });
  });
  H.smile.visible = false;
  H.book = piece(H.torso, [0, J.hip, 0], [0, 0.53, 0.26], D => {
    tris(D, loft([[0.522, 0.1, 0.075, 0.26], [0.532, 0.1, 0.075, 0.26]], 4), C.leather, null, { off: [0, 0.53, 0.26] });
    tris(D, loft([[0.532, 0.09, 0.066, 0.26], [0.542, 0.09, 0.066, 0.26]], 4), C.white, null, { off: [0, 0.53, 0.26] });
  });
  H.pencil = piece(H.book, [0, 0.53, 0.26], [0.04, 0.545, 0.26], D => tris(D, loft([[0.545, 0.003, 0.003, 0.26, 0.04], [0.62, 0.006, 0.006, 0.26, 0.04]], 5), C.gold, null, { off: [0.04, 0.545, 0.26] }));
  H.pencil.rotation.z = -0.6;
  H.book.visible = false;
  H.p = { lookY: 0, lookX: 0, hunch: 0, write: 0, stars: 0, smile: 0, worry: 0, duck: 0, blinkT: 2, blink: 0, tiller: 1 };
  return H;
}
