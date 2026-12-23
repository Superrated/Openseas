// =====================================================================
//  THE CAPTAIN: the main character, after Wim's own reference picture. A quiet, blocky, low-poly skipper: a navy cap with
//  a gold anchor, a big grey beard and moustache, plain dark eyes, an open yellow coat over a striped shirt, navy trousers
//  with the legs rolled, brown boots. Everything is in flat facets.
//  Same bones and the same parts as the figures before him (H.*), so every animation moves him.
//  Drawn facing +z, turned to -z (the way the game wants him) in tris().
// =====================================================================
const CAPTAIN_C = {
  skin: '#e8b48c', skinD: '#cf9570', coat: '#efbd4b', coatD: '#d3a03a', coatL: '#f4c95f', lining: '#b98a2f', white: '#efe7da', stripe: '#3b4f7a',
  navy: '#33456b', navyD: '#283756', cap: '#32466f', capD: '#25324f', strap: '#7a6655', gold: '#f0bd45', beard: '#776b62', tache: '#988879', hair: '#54473f',
  ink: '#2b2624', boot: '#5f504a', bootD: '#493c38', button: '#4b4240'
};
function captainBuild(cc) {
  const C = Object.assign({}, CAPTAIN_C, cc || {}),
    mat = FK.mat(),
    J = { hip: 0.4, knee: 0.215, sh: 0.735, shX: 0.165, elbow: 0.565, neck: 0.765, head: 0.79 },
    H = { g: new THREE.Group(), flip: new THREE.Group(), mats: { jacket: { color: new THREE.Color(C.coat) }, cap: { color: new THREE.Color(C.cap) } }, tris: 0, eyes: [], compass: null, hipY: J.hip, chibi: true, burly: true };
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
      E = bone(A, k * 0.024, J.elbow - J.sh, 0);
    H.arms.push(A);
    H.elbows.push(E);
    H.hands.push(bone(E, k * 0.018, -0.15, 0.004));
    const L = bone(H.hips, k * 0.09, 0, 0);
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
  // a flat shape [x, y] with thickness: z(x, y) is where its back lies
  const plate = (P, z, th, o) => {
    const area = P.reduce((a, p, i) => a + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0),
      Q = area < 0 ? P.slice().reverse() : P,
      n = Q.length,
      cx = Q.reduce((a, p) => a + p[0], 0) / n,
      cy0 = Q.reduce((a, p) => a + p[1], 0) / n,
      bev = (o && o.bev) || 0,
      f = Q.map(p => [p[0] + (cx - p[0]) * bev, p[1] + (cy0 - p[1]) * bev, z(p[0], p[1]) + th]),
      b = Q.map(p => [p[0], p[1], z(p[0], p[1]) - 0.004]),
      c = [cx, cy0, z(cx, cy0) + th * ((o && o.dome) || 1)],
      T = [];
    for (let i = 0; i < n; i++) {
      const q = (i + 1) % n;
      T.push([c, f[i], f[q]], [f[i], b[i], b[q]], [f[i], b[q], f[q]]);
    }
    return T;
  };
  const rect = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  // ---- legs: straight trousers, rolled at the bottom; blocky boots ----
  each((k, s) => {
    const x = k * 0.092;
    tris(M, loft([[0.2, 0.066, 0.068, 0, x], [0.28, 0.068, 0.074, 0, x], [0.36, 0.076, 0.09, 0, x * 0.9], [0.43, 0.078, 0.1, 0, x * 0.72]], 8, { box: 0.3 }), C.navy, wLeg(s));
    tris(M, loft([[0.163, 0.075, 0.077, 0, x], [0.172, 0.08, 0.082, 0, x], [0.215, 0.079, 0.081, 0, x], [0.224, 0.066, 0.068, 0, x]], 8, { box: 0.3 }), '#40557f', H.knees[s]);
    tris(M, loft([[0.09, 0.061, 0.064, -0.006, x], [0.17, 0.062, 0.064, 0, x]], 8, { box: 0.3 }), C.boot, H.knees[s]);
    tris(M, loft([[0.026, 0.088, 0.134, 0.036, x * 1.06], [0.075, 0.083, 0.122, 0.034, x * 1.06], [0.118, 0.063, 0.07, 0.002, x * 1.02]], 8, { box: 0.34 }), C.boot, H.knees[s]);
    tris(M, loft([[0, 0.09, 0.137, 0.037, x * 1.06], [0.027, 0.091, 0.139, 0.037, x * 1.06]], 8, { box: 0.34 }), C.bootD, H.knees[s]);
  });
  // ---- the striped shirt, the seat of the trousers, the neck ----
  {
    const pr = [[0.385, 0.135, 0.115], [0.47, 0.145, 0.124], [0.6, 0.152, 0.125], [0.71, 0.142, 0.112], [0.77, 0.085, 0.08]],
      at = y => {
        let i = 0;
        while (i < pr.length - 2 && pr[i + 1][0] < y) i++;
        const a = pr[i],
          b = pr[i + 1],
          t = Math.min(1, (y - a[0]) / (b[0] - a[0]));
        return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      },
      R = [[0.37, 0.09, 0.085], at(0.4), at(0.435)];
    for (let i = 0; i <= 9; i++) R.push(at(0.468 + 0.0325 * i));
    tris(M, loft(R, 10, { box: 0.18 }), (x, y) => cl(y < 0.468 ? C.navy : Math.floor((y - 0.468) / 0.0325) % 2 ? C.stripe : C.white), wT);
    tris(M, loft([[0.735, 0.072, 0.068, 0.012], [0.82, 0.07, 0.066, 0.01]], 8), C.skinD, H.neck);
  }
  // ---- the coat: open, straight, a little flared ----
  const CR = [[0.322, 0.25, 0.186, 0], [0.42, 0.228, 0.173, 0], [0.55, 0.202, 0.157, 0], [0.66, 0.184, 0.145, 0], [0.735, 0.168, 0.128, 0], [0.785, 0.108, 0.098, -0.004]],
    BX = 0.2,
    P5 = 2 / (1 - BX),
    ring = y => {
      let i = 0;
      while (i < CR.length - 2 && CR[i + 1][0] < y) i++;
      const a = CR[i],
        b = CR[i + 1],
        t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
      return [1, 2, 3].map(q => a[q] + (b[q] - a[q]) * t);
    },
    zc = (x, y) => {
      const [rx, rz, z] = ring(y);
      return z + rz * Math.pow(Math.max(0.001, 1 - Math.pow(Math.min(0.999, Math.abs(x) / rx), P5)), 1 / P5);
    },
    wCoat = (x, y, z) => {
      if (y > 0.44) return wT(x, y);
      const d = sm(0.42, 0.3, y) * 0.55,
        r = sm(-0.06, 0.06, x),
        fr = 0.35 + 0.65 * sm(-0.1, 0.08, z);
      return [[H.hips, 1 - d * fr], [H.legs[1], d * fr * r], [H.legs[0], d * fr * (1 - r)]];
    };
  {
    // (the opening is as wide at the hem as at the chest: its angle for each ring gives x = 0.062)
    const op = r => Math.asin(Math.pow(0.062 / r[1], 1 / (1 - BX))),
      R = CR.map(r => [r[0], r[1], r[2], r[3], 0, op(r)]);
    tris(M, loft(R, 11, { a0: 0.3, a1: TAU - 0.3, box: BX }), C.coat, wCoat);
    tris(M, loft(R.map(r => [r[0], r[1] - 0.014, r[2] - 0.014, r[3], 0, r[5]]), 11, { a0: 0.3, a1: TAU - 0.3, box: BX }).map(t => [t[0], t[2], t[1]]), C.lining, wCoat);
    // the hem: closes the gap between cloth and lining
    const f = v => Math.sign(v) * Math.pow(Math.abs(v), 1 - BX),
      T = [];
    for (let i = 0; i < 11; i++) {
      const pt = (q, o) => {
        const a = R[0][5] + ((TAU - 2 * R[0][5]) * q) / 11;
        return [f(Math.sin(a)) * (R[0][1] - o), R[0][0], f(Math.cos(a)) * (R[0][2] - o)];
      };
      T.push([pt(i, 0.014), pt(i + 1, 0.014), pt(i + 1, 0)], [pt(i, 0.014), pt(i + 1, 0), pt(i, 0)]);
    }
    tris(M, T, C.coatD, wCoat);
    each(k => {
      // the front edge: a flat band down each side
      const Y = [0.32, 0.42, 0.55, 0.66, 0.735],
        E = [];
      for (let i = 0; i < Y.length - 1; i++) E.push(...plate([[k * 0.058, Y[i]], [k * 0.094, Y[i]], [k * 0.094, Y[i + 1]], [k * 0.058, Y[i + 1]]], (x, y) => zc(x, y) - 0.004, 0.012));
      tris(M, E, C.coatL, wCoat, { jit: 0.03 });
      // dark square buttons
      for (const y of [0.682, 0.576]) tris(M, plate(rect(k * 0.086, y, 0.028, 0.034), (x, yy) => zc(x, yy) + 0.006, 0.014, { bev: 0.12 }), C.button, wT);
      // big pockets with a flap
      tris(M, plate([[k * 0.132, 0.35], [k * 0.22, 0.362], [k * 0.208, 0.47], [k * 0.134, 0.465]], (x, y) => zc(x, y) - 0.002, 0.016, { bev: 0.06 }), C.coatD, wCoat);
      tris(M, plate([[k * 0.122, 0.45], [k * 0.217, 0.466], [k * 0.206, 0.513], [k * 0.127, 0.505]], (x, y) => zc(x, y) + 0.004, 0.024, { bev: 0.1 }), C.coatL, wT);
    });
    // the collar: stands up behind, folds over, and lies open on the chest in two wide lapels
    const K = [[0.755, 0.112, 0.098, -0.004, 0, 0.75], [0.822, 0.128, 0.112, -0.012, 0, 0.72], [0.818, 0.146, 0.13, -0.016, 0, 0.72], [0.758, 0.186, 0.156, -0.012, 0, 0.62]],
      Kt = loft(K, 9, { a0: 0.7, a1: TAU - 0.7, box: 0.1, up: 1 });
    tris(M, Kt, C.coatL, H.torso);
    tris(M, Kt.map(t => [t[0], t[2], t[1]]), C.coatD, H.torso);
    each(k => tris(M, plate([[k * 0.05, 0.688], [k * 0.098, 0.7], [k * 0.15, 0.752], [k * 0.142, 0.797], [k * 0.098, 0.822], [k * 0.07, 0.79]], (x, y) => 0.128 - Math.max(0, y - 0.7) * 0.42 - Math.max(0, Math.abs(x) - 0.08) * 0.45, 0.026, { bev: 0.08, dome: 1.25 }), C.coatL, H.torso));
  }
  // ---- arms: straight thick sleeves, a square cuff, mitten hands with a thumb ----
  each((k, s) => {
    const X = y => k * (J.shX - 0.004 + (J.sh - y) * 0.14);
    tris(M, loft([[0.44, 0.05, 0.053, 0.004, X(0.44)], [0.565, 0.055, 0.059, 0, X(0.565)], [0.67, 0.066, 0.072, 0, X(0.67)], [0.735, 0.06, 0.07, 0, X(0.735)], [0.775, 0.034, 0.05, 0, X(0.78)]], 8, { box: 0.12 }), C.coat, wArm(s));
    tris(M, loft([[0.408, 0.054, 0.057, 0.004, X(0.408)], [0.413, 0.067, 0.07, 0.004, X(0.413)], [0.474, 0.066, 0.069, 0.003, X(0.474)], [0.482, 0.05, 0.053, 0.003, X(0.482)]], 8, { box: 0.2 }), C.coatL, H.elbows[s]);
    const hx = X(0.37);
    tris(M, loft([[0.292, 0.024, 0.033, 0.012, hx - k * 0.004], [0.322, 0.039, 0.05, 0.01, hx - k * 0.002], [0.368, 0.042, 0.053, 0.006, hx], [0.415, 0.036, 0.042, 0.004, hx]], 7, { box: 0.15 }), C.skin, H.hands[s]);
    tris(M, spike([hx - k * 0.012, 0.392, 0.032], [hx - k * 0.022, 0.375, 0.066], [hx - k * 0.02, 0.33, 0.066], 0.016, 0.02, [hx, 0.38, 0], { n: 3 }), C.skin, H.hands[s]);
  });
  // ---- the head: a soft block ----
  const cy = J.head,
    HB2 = 0.24,
    PH = 2 / (1 - HB2),
    HR = [[0.8, 0.105, 0.1, 0.012], [0.85, 0.142, 0.134, 0.004], [0.93, 0.153, 0.146, 0], [1.02, 0.155, 0.148, 0], [1.1, 0.148, 0.142, 0]],
    zf = (x, y) => {
      let i = 0;
      while (i < HR.length - 2 && HR[i + 1][0] < y) i++;
      const a = HR[i],
        b = HR[i + 1],
        t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))),
        L = q => a[q] + (b[q] - a[q]) * t;
      return L(3) + L(2) * Math.pow(Math.max(0.001, 1 - Math.pow(Math.min(0.999, Math.abs(x) / L(1)), PH)), 1 / PH);
    };
  tris(M, loft(HR, 16, { box: HB2 }), C.skin, H.head, { jit: 0.05 });
  each(k => tris(M, loft([[0.918, 0.016, 0.022, -0.004, k * 0.162], [0.94, 0.027, 0.034, -0.004, k * 0.166], [0.985, 0.028, 0.036, -0.004, k * 0.168], [1.002, 0.018, 0.024, -0.004, k * 0.164]], 6), C.skin, H.head));
  // hair: round the back and down in front of the ears
  tris(M, loft([[0.895, 0.128, 0.108, -0.045], [0.93, 0.157, 0.122, -0.038], [1.04, 0.162, 0.128, -0.034]], 12, { box: HB2 }), C.hair, H.head);
  each(k => tris(M, loft([[0.94, 0.012, 0.024, 0.05, k * 0.15], [1.04, 0.013, 0.036, 0.05, k * 0.152]], 5), C.hair, H.head));
  // the beard: a big faceted block round the jaw, higher at the sides than under the cheeks
  {
    const R = [[0.752, 0.052, 0.045, 0.062], [0.775, 0.1, 0.085, 0.05], [0.835, 0.153, 0.126, 0.036], [0.89, 0.163, 0.13, 0.03], [0.93, 0.16, 0.121, 0.024]],
      T = loft(R, 12, { box: 0.14, wave: (a, i) => (i === 4 ? 0.034 * Math.pow(Math.abs(Math.sin(a)), 1.6) - 0.014 : i === 3 ? 0.012 * Math.abs(Math.sin(a)) : 0) });
    tris(M, T, C.beard, H.head, { jit: 0.13 });
  }
  // the moustache: two heavy wedges from under the nose
  each(k => {
    const a = [0, 0.945, 0.183],
      b = [k * 0.052, 0.945, 0.179],
      c = [k * 0.108, 0.872, 0.148],
      d = [k * 0.052, 0.893, 0.184],
      e = [0, 0.903, 0.19],
      m = [k * 0.03, 0.924, 0.203],
      g = [0, 0.926, 0.205],
      bk = p => [p[0], p[1], 0.13],
      T = [[g, m, a], [m, b, a], [m, c, b], [m, d, c], [m, e, d], [m, g, e], [a, b, bk(b)], [a, bk(b), bk(a)], [b, c, bk(b)], [e, bk(e), d], [d, bk(d), c], [d, bk(e), bk(d)]];
    tris(M, k > 0 ? T.map(t => [t[0], t[1], t[2]]) : T.map(t => [t[0], t[2], t[1]]), C.tache, H.head, { jit: 0.1 });
  });
  // the nose: a plain wedge
  {
    const t = [0, 0.985, zf(0, 0.985) + 0.002],
      l = [-0.025, 0.937, zf(0.025, 0.937)],
      r = [0.025, 0.937, zf(0.025, 0.937)],
      n = [0, 0.942, zf(0, 0.942) + 0.052];
    tris(M, [[t, l, n], [t, n, r], [l, r, n]], '#f0bf98', H.head, { jit: 0.04 });
  }
  // the eyes: two dark upright blocks
  const EX = 0.069,
    EY = 0.976;
  each(k => tris(M, plate(rect(k * EX, EY, 0.026, 0.05), zf, 0.007), C.ink, H.head, { jit: 0 }));
  // ---- the cap: a wide crown in big facets, a strap with brass buttons, a short peak, a gold anchor ----
  {
    const tl = o =>
      o.map(t =>
        t.map(q => {
          const y = q[1] - 1.05,
            a = -0.07;
          return [q[0] * 1.05, 1.074 + 1.05 * (y * Math.cos(a) - q[2] * Math.sin(a)), 1.05 * (y * Math.sin(a) + q[2] * Math.cos(a))];
        })
      );
    tris(M, tl(loft([[1.022, 0.166, 0.16], [1.03, 0.174, 0.168], [1.076, 0.176, 0.17]], 12, { box: 0.12 })), C.capD, H.head);
    tris(M, tl(loft([[1.072, 0.176, 0.17], [1.088, 0.198, 0.192], [1.132, 0.214, 0.208], [1.196, 0.15, 0.146, -0.004], [1.242, 0.008, 0.008, -0.004]], 10, { box: 0.06 })), C.cap, H.head, { jit: 0.13 });
    tris(M, tl(loft([[1.044, 0.18, 0.174, 0, 0], [1.064, 0.181, 0.175, 0, 0]], 12, { a0: -1.32, a1: 1.32, box: 0.12 })), C.strap, H.head);
    each(k => tris(M, tl(loft([[1.036, 0.008, 0.012, 0.048, k * 0.176], [1.054, 0.013, 0.02, 0.048, k * 0.178], [1.072, 0.008, 0.012, 0.048, k * 0.176]], 6)), C.gold, H.head));
    tris(M, tl(loft([[1.036, 0.17, 0.164], [1.022, 0.177, 0.2], [1.012, 0.174, 0.197], [1.022, 0.166, 0.16]], 9, { a0: -1.15, a1: 1.15, box: 0.12 })), C.ink, H.head);
    // the anchor leans back with the crown
    const za = (x, y) => 0.203 - Math.max(0, y - 1.13) * 0.97 - Math.max(0, 1.126 - y) * 0.3 - Math.abs(x) * 0.31,
      A = [],
      put = p => A.push(...plate(p, za, 0.012));
    put(rect(0, 1.143, 0.0135, 0.07));
    put(rect(0, 1.166, 0.044, 0.0105));
    for (let i = 0; i < 10; i++) {
      const p = (q, r) => [Math.cos((q / 10) * TAU) * r, 1.191 + Math.sin((q / 10) * TAU) * r];
      put([p(i, 0.0075), p(i + 1, 0.0075), p(i + 1, 0.0165), p(i, 0.0165)]);
    }
    each(k => {
      const n = 6,
        q = (t, w) => {
          const an = -Math.PI / 2 + t * 1.15;
          return [k * Math.cos(an) * (0.043 + w), 1.147 + Math.sin(an) * (0.041 + w)];
        };
      for (let i = 0; i < n; i++) {
        const w0 = 0.0085 - 0.0035 * (i / n),
          w1 = 0.0085 - 0.0035 * ((i + 1) / n);
        put([q(i / n, -w0), q(i / n, w0), q((i + 1) / n, w1), q((i + 1) / n, -w1)]);
      }
      put([[k * 0.022, 1.133], [k * 0.05, 1.124], [k * 0.047, 1.156]]);
    });
    tris(M, tl(A), C.gold, H.head, { jit: 0.05 });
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
    const o = [k * 0.074, 1.022, 0.15],
      off = { off: o, jit: 0.05 };
    const b = piece(H.head, hb, o, D => tris(D, plate([[k * 0.036, 1.009], [k * 0.112, 1.006], [k * 0.098, 1.033], [k * 0.042, 1.036]], zf, 0.016, { bev: 0.08 }), C.hair, null, off));
    b.userData.y0 = b.position.y;
    H.brows.push(b);
    const lo = [k * EX, EY + 0.028, 0.15];
    const lid = piece(H.head, hb, lo, D => {
      tris(D, plate(rect(k * EX, EY, 0.034, 0.058), zf, 0.01), C.skin, null, { off: lo, jit: 0 });
      tris(D, plate(rect(k * EX, EY - 0.01, 0.034, 0.008), zf, 0.012), C.ink, null, { off: lo, jit: 0 });
    });
    lid.userData.shut = true;
    H.lids.push(lid);
  });
  H.lids.forEach(l => (l.scale.y = 0.05));
  const mo = [0, 0.88, 0.17],
    mz = (x, y) => 0.176 - Math.abs(x) * 0.32 - Math.max(0, 0.87 - y) * 0.3;
  // the line of his mouth, turned down under the moustache; and a grin for a good catch
  H.mouth = piece(H.head, hb, mo, D => each(k => tris(D, plate([[0, 0.892], [0, 0.904], [k * 0.094, 0.876], [k * 0.098, 0.864]], mz, 0.012), C.ink, null, { off: mo, jit: 0 })));
  H.smile = piece(H.head, hb, mo, D => {
    tris(D, plate([[-0.066, 0.894], [0.066, 0.894], [0.048, 0.862], [0.02, 0.85], [-0.02, 0.85], [-0.048, 0.862]], mz, 0.012), C.ink, null, { off: mo, jit: 0 });
    tris(D, plate([[-0.055, 0.893], [0.055, 0.893], [0.046, 0.874], [-0.046, 0.874]], mz, 0.016), '#fffaf0', null, { off: mo, jit: 0 });
  });
  H.smile.visible = false;
  H.book = piece(H.torso, [0, J.hip, 0], [0, 0.56, 0.31], D => {
    tris(D, loft([[0.552, 0.1, 0.075, 0.31], [0.562, 0.1, 0.075, 0.31]], 4), '#5b3a26', null, { off: [0, 0.56, 0.31] });
    tris(D, loft([[0.562, 0.09, 0.066, 0.31], [0.572, 0.09, 0.066, 0.31]], 4), '#fffaf0', null, { off: [0, 0.56, 0.31] });
  });
  H.pencil = piece(H.book, [0, 0.56, 0.31], [0.04, 0.575, 0.31], D => tris(D, loft([[0.575, 0.003, 0.003, 0.31, 0.04], [0.65, 0.006, 0.006, 0.31, 0.04]], 5), C.gold, null, { off: [0.04, 0.575, 0.31] }));
  H.pencil.rotation.z = -0.6;
  H.book.visible = false;
  H.p = { lookY: 0, lookX: 0, hunch: 0, write: 0, stars: 0, smile: 0, worry: 0, duck: 0, blinkT: 2, blink: 0, tiller: 1 };
  return H;
}
