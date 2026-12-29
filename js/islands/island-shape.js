// =====================================================================
//  THE SHAPE OF AN ISLAND: long, hooked, a crescent, two hills with a neck, a deep inlet, a ridge with a tail of rocks.
//  An addition to the generator (lab-islands.js), not a second one. The generator thinks round: a bearing `a` and a distance `r` from
//  the middle, and everything on the shore is made at (a, r). Here those two get another meaning, and all of its parts stay as they are:
//    a   goes once round the coast, whatever its shape, as fast everywhere (a metre of coast is a metre of coast: no stone is stretched)
//    r   R on the shoreline; R + 3 is three metres out to sea, square to the shore; R - 3 three metres inland; 0 deep in the middle
//  Everything inland is placed in plain metres, as before. An island without `form` in its settings doesn't come here at all.
//    S.form = { kind: 'long' | 'hook' | 'crescent' | 'twin' | 'inlet' | 'ridge', ...a few numbers }   (SHAPE_KINDS below turns them into a plan)
//    a plan: spine [[x, z, half width] ...] the land lies round this line · bites [[x, z, half width] ...] water along this line ·
//      lows [[x, z, radius, height]] · hills [[x, z, height, radius]] · tiers [[x, z, radius, height]] · land [x, z] where the landing is ·
//      hero [x, z] · keep [[x, z, radius]] water that stays open · tail [[x, z, radius, height]] stacks of its own
//  Pages: docs in HANDOFF.md ("Shapes"). Test: tests/shapes.js
// =====================================================================
const SHAPE_KINDS = {
  // len, wide: metres; bend: how far its middle lies off the straight line
  long: q => {
    const L = q.len / 2, w = q.wide / 2, b = q.bend || 0, W = q.waist || 0.25, S = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 6 - 1; // (its width comes and goes, and it narrows to one end)
      S.push([t * (L - w * 0.7), b * Math.sin(t * 2.4) , w * (0.86 - 0.1 * t + W * 0.5 * Math.sin(t * 5.2 + 0.6)) * (Math.abs(t) > 0.95 ? 0.75 : 1)]);
    }
    return { spine: S };
  },
  // an arm that curls round a bay. turn: how far round (radians), reach: the radius of the curl
  hook: q => {
    const S = [], w = q.wide / 2, r = q.reach, n = 14;
    S.push([-q.len * 0.55, -r - 4, w * 0.95], [-q.len * 0.28, -r - 2, w * 1.15]);
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = -Math.PI / 2 + t * q.turn;
      S.push([Math.cos(a) * r, Math.sin(a) * r, w * lerp(1.1, 0.55, t)]);
    }
    return { spine: S };
  },
  crescent: q => {
    const S = [], n = 14;
    for (let i = 0; i <= n; i++) {
      const t = i / n - 0.5, a = Math.PI + t * q.turn;
      S.push([Math.cos(a) * q.reach + q.reach * 0.55, Math.sin(a) * q.reach, (q.wide / 2) * (1 - 1.15 * Math.abs(t) * Math.abs(t) * 1.6)]);
    }
    return { spine: S };
  },
  // two hills joined by a low neck
  twin: q => {
    const d = q.len / 2, S = [[-d + q.a, 0, q.a], [-d + q.a * 1.35, 4, q.a * 0.9], [-q.neck * 0.8, -3, q.neck], [q.neck * 0.8, 3, q.neck], [d - q.b * 1.3, -6, q.b * 0.9], [d - q.b, -10, q.b]];
    return { spine: S, lows: [[0, 0, q.lowR || 20, q.low || 4]] };
  },
  // a broad island with a long inlet cut into it from +x
  inlet: q => {
    const w = q.wide / 2, L = q.len / 2, m = q.mouth / 2;
    return {
      spine: [[-L + w, 0, w], [0, 4, w * 1.02], [L - w * 0.92, -3, w * 0.92]],
      bites: [[L + 25, -26, m * 1.6], [L - 8, -14, m * 1.1], [L * 0.45, 5, m], [L * 0.05, 3, m * 1.05], [-L * 0.2, -7, m * 1.12]]
    };
  },
  ridge: q => {
    const L = q.len / 2, w = q.wide / 2;
    // (bend: its tail swings aside, so that you see it from every side)
    const b = q.bend || 0;
    return { spine: [[-L + w, 0, w], [-L * 0.2, 5, w * 0.95], [L * 0.35, 2 - b * 0.35, w * 0.72], [L - w * 0.6, -6 - b, w * 0.5]] };
  }
};
// the coastline of a plan: points in even steps, and at each of them which way the sea is
function* shapeCoast(F, seed, G = 2.5) {
  const rough = F.rough === undefined ? 1 : F.rough;
  let t0 = performance.now();
  const late = () => (performance.now() - t0 > 2.5 ? ((t0 = performance.now()), false) || true : false);
  // ---- the land as a field: metres inside the coast, roughly ----
  const chain = (C, x, z) => {
      let m = -1e9;
      for (let i = 0; i < Math.max(1, C.length - 1); i++) {
        const p = C[i], q = C[Math.min(C.length - 1, i + 1)], dx = q[0] - p[0], dz = q[1] - p[1],
          t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1),
          s = t * t * (3 - 2 * t) * 0.5 + t * 0.5;
        m = Math.max(m, p[2] + (q[2] - p[2]) * s - Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t));
      }
      return m;
    },
    smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); },
    field = (x, z) => {
      let f = chain(F.spine, x, z);
      if (F.bites) f = smin(f, -chain(F.bites, x, z), 7);
      return f + (F.swell ? F.swell * (fbm(x * 0.0062 + 2, z * 0.0062, seed + 303) * 2.4 + fbm(x * 0.013, z * 0.013 + 8, seed + 304)) : 0) + rough * (5.5 * fbm(x * 0.021 + 7, z * 0.021, seed + 301) + 3 * fbm(x * 0.052, z * 0.052 + 3, seed + 302));
    };
  const mg = 12 + 1.6 * (F.swell || 0);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of F.spine) {
    x0 = Math.min(x0, p[0] - p[2] - mg); x1 = Math.max(x1, p[0] + p[2] + mg);
    z0 = Math.min(z0, p[1] - p[2] - mg); z1 = Math.max(z1, p[1] + p[2] + mg);
  }
  // ---- its coastline: the longest loop where the field is 0 (marching squares) ----
  const nx = Math.ceil((x1 - x0) / G) + 1, nz = Math.ceil((z1 - z0) / G) + 1, V = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) V[j * nx + i] = field(x0 + i * G, z0 + j * G);
    if (late()) yield 0;
  }
  const next = new Map(), key = (i, j, s) => (j * nx + i) * 2 + s, // (a crossing on the edge to the right (0) or down (1) of a corner)
    at = k => {
      const s = k & 1, c = k >> 1, i = c % nx, j = (c / nx) | 0, a = V[c], b = V[c + (s ? nx : 1)], t = a / (a - b);
      return s ? [x0 + i * G, z0 + (j + t) * G] : [x0 + (i + t) * G, z0 + j * G];
    };
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const c = j * nx + i, a = V[c] > 0, b = V[c + 1] > 0, d = V[c + nx + 1] > 0, e = V[c + nx] > 0,
        T = key(i, j, 0), Rr = key(i + 1, j, 1), Bb = key(i, j + 1, 0), Ll = key(i, j, 1), m = (a ? 1 : 0) | (b ? 2 : 0) | (d ? 4 : 0) | (e ? 8 : 0);
      // (from -> to, the land always on the same hand)
      const E = { 1: [[T, Ll]], 2: [[Rr, T]], 3: [[Rr, Ll]], 4: [[Bb, Rr]], 5: [[T, Ll], [Bb, Rr]], 6: [[Bb, T]], 7: [[Bb, Ll]], 8: [[Ll, Bb]], 9: [[T, Bb]], 10: [[Rr, T], [Ll, Bb]], 11: [[Rr, Bb]], 12: [[Ll, Rr]], 13: [[T, Rr]], 14: [[Ll, T]] }[m];
      if (E) for (const [p, q] of E) next.set(p, q);
    }
  let O = [];
  while (next.size) {
    const L = [];
    let k = next.keys().next().value;
    while (next.has(k)) { L.push(at(k)); const q = next.get(k); next.delete(k); k = q; }
    if (L.length > O.length) O = L;
  }
  const area2 = P => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; },
    even = (P, n) => { // (n points, as far apart everywhere)
      const D = [0];
      for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; D.push(D[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
      const Lg = D[P.length], out = [];
      for (let k = 0, i = 0; k < n; k++) {
        const d = (k / n) * Lg;
        while (D[i + 1] < d) i++;
        const t = (d - D[i]) / (D[i + 1] - D[i] || 1), p = P[i], q = P[(i + 1) % P.length];
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
      out.len = Lg;
      return out;
    },
    soft = (P, w) => P.map((p, i) => {
      let a = 0, b = 0, s = 0;
      for (let k = -w; k <= w; k++) { const q = P[(i + k + P.length) % P.length], g = Math.cos((k / (w + 1)) * 1.5708); a += q[0] * g; b += q[1] * g; s += g; }
      return [a / s, b / s];
    });
  if (area2(O) < 0) O.reverse(); // (the way the bearings run)
  let N = Math.max(300, Math.round(even(O, 64).len / 1.25));
  O = soft(even(O, N), 5);
  O = even(O, N);
  {
    // (bearing 0 on the side of +x, as on a round island)
    let b = 0;
    for (let i = 0; i < N; i++) if (O[i][0] - Math.abs(O[i][1]) * 0.3 > O[b][0] - Math.abs(O[b][1]) * 0.3) b = i;
    O = O.slice(b).concat(O.slice(0, b));
  }
  const NR = O.map((_, i) => { const p = O[(i - 4 + N) % N], q = O[(i + 4) % N], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; });
  return { O, NR, x0, x1, z0, z1, len: even(O, N).len, area: area2(O) };
}
// the nearest place on a coast: metres (inland +) and bearing round it
function shapeNear(O, NR) {
  const N = O.length, TA = Math.PI * 2;
  const CELL = 12, B = new Map();
  O.forEach((p, i) => { const k = Math.floor(p[0] / CELL) * 4096 + Math.floor(p[1] / CELL); (B.get(k) || B.set(k, []).get(k)).push(i); });
  return (x, z) => {
    let bi = -1, bd = 1e18;
    const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
    for (let q = 0; q < 24 && (bi < 0 || (q - 1) * CELL < Math.sqrt(bd)); q++)
      for (let i = -q; i <= q; i++)
        for (let j = -q; j <= q; j += Math.abs(i) === q ? 1 : 2 * q || 1) {
          const L = B.get((ci + i) * 4096 + cj + j);
          if (L) for (const k of L) { const d = (O[k][0] - x) ** 2 + (O[k][1] - z) ** 2; if (d < bd) { bd = d; bi = k; } }
        }
    let u = bi, best = bd, sg = 0;
    for (const s of [bi - 1, bi]) {
      const p = O[(s + N) % N], q = O[(s + 1 + N) % N], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1),
        ex = x - p[0] - dx * t, ez = z - p[1] - dz * t, d = ex * ex + ez * ez;
      if (d <= best + 1e-9) {
        // (nearest to a sharp corner: the side you are on is told by the edge you are furthest from the line of)
        const g = (dx * ez - dz * ex) / (Math.hypot(dx, dz) || 1);
        if (!(s === bi && Math.abs(d - best) < 1e-6 && Math.abs(sg) > Math.abs(g))) sg = g;
        best = d;
        u = s + t;
      }
    }
    if (!sg) sg = -(x - O[bi][0]) * NR[bi][0] - (z - O[bi][1]) * NR[bi][1];
    return [Math.sqrt(best) * (sg > 0 ? 1 : -1), (u / N) * TA];
  };
}
// form: what the settings ask for. Gives everything the generator wants to know about places on that island
function* islandShape(form, seed) {
  let F = Object.assign({}, SHAPE_KINDS[form.kind] ? SHAPE_KINDS[form.kind](form) : {}, form),
    C,
    PART = null;
  if (form.kind === 'part') {
    // (a part of a large island: its outline is there already, part coast, part cut: island-parts.js)
    const B2 = yield* bigMake(form.of), q = (PART = B2.parts[form.i]), w = Math.sqrt(Math.abs(q.O.reduce((a, p, i) => { const n = q.O[(i + 1) % q.O.length]; return a + p[0] * n[1] - n[0] * p[1]; }, 0) / 2) / Math.PI);
    F = Object.assign({ spine: [[0, 0, Math.min(w, 75)]] }, form);
    C = { O: q.O, NR: q.N, x0: Math.min(...q.O.map(p => p[0])) - 8, x1: Math.max(...q.O.map(p => p[0])) + 8, z0: Math.min(...q.O.map(p => p[1])) - 8, z1: Math.max(...q.O.map(p => p[1])) + 8, len: q.O.length * 1.25, area: w * w * Math.PI };
    PART.big = B2;
  } else C = yield* shapeCoast(F, seed);
  const { O, NR, x0, x1, z0, z1, len, area } = C,
    N = O.length,
    TA = Math.PI * 2,
    R = len / TA;
  let t0 = performance.now();
  const late = () => (performance.now() - t0 > 2.5 ? ((t0 = performance.now()), true) : false);
  const crd = (T, a, k) => { // (between two points of a table round the coast)
    const u = ((((a / TA) % 1) + 1) % 1) * N, i = Math.floor(u) % N, f = u - Math.floor(u), p = T[i], q = T[(i + 1) % N];
    return p[k] + (q[k] - p[k]) * f;
  };
  const crd1 = (T, a) => { const u = ((((a / TA) % 1) + 1) % 1) * N, i = Math.floor(u) % N, f = u - Math.floor(u); return T[i] * (1 - f) + T[(i + 1) % N] * f; };
  // ---- from a place to (a, r): a grid of vectors [r cos a, r sin a] and of metres inland, read by interpolation ----
  const D = Math.min(F.band || 9, (Math.max(...F.spine.map(p => p[2])) * 0.5)), H = 2.5, pad = 60,
    gx = x0 - pad, gz = z0 - pad, mx = Math.ceil((x1 - x0 + 2 * pad) / H) + 1, mz = Math.ceil((z1 - z0 + 2 * pad) / H) + 1,
    QX = new Float32Array(mx * mz), QZ = new Float32Array(mx * mz), DI = new Float32Array(mx * mz), IN = [];
  const near = shapeNear(O, NR);
  for (let j = 0; j < mz; j++)
    for (let i = 0; i < mx; i++) {
      const k = j * mx + i, [d, a] = near(gx + i * H, gz + j * H), r = R - Math.min(d, D);
      DI[k] = d;
      QX[k] = Math.cos(a) * r;
      QZ[k] = Math.sin(a) * r;
      if (d > D) IN.push(k);
      if ((k & 63) === 0 && late()) yield 0;
    }
  // (deeper than D metres inland: the smoothest filling in, as a film of soap would hang. It never folds, whatever the coast does)
  {
    let sx = 0, sz = 0;
    for (const k of IN) { QX[k] *= 0.5; QZ[k] *= 0.5; }
    for (let it = 0; it < 420; it++) {
      let ch = 0;
      for (const k of IN) {
        const a = (QX[k - 1] + QX[k + 1] + QX[k - mx] + QX[k + mx]) / 4 - QX[k], b = (QZ[k - 1] + QZ[k + 1] + QZ[k - mx] + QZ[k + mx]) / 4 - QZ[k];
        QX[k] += a * 1.88;
        QZ[k] += b * 1.88;
        ch = Math.max(ch, Math.abs(a), Math.abs(b));
      }
      if (late()) yield 0;
      if (ch < 0.004) break;
    }
  }
  const o = [0, 0, 0];
  const q3 = (x, z) => {
    const fx = clamp((x - gx) / H, 0, mx - 1.001), fz = clamp((z - gz) / H, 0, mz - 1.001), i = Math.floor(fx), j = Math.floor(fz), k = j * mx + i, a = fx - i, b = fz - j,
      w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, d = DI[k] * w0 + DI[k + 1] * w1 + DI[k + mx] * w2 + DI[k + mx + 1] * w3;
    let X = QX[k] * w0 + QX[k + 1] * w1 + QX[k + mx] * w2 + QX[k + mx + 1] * w3, Z = QZ[k] * w0 + QZ[k + 1] * w1 + QZ[k + mx] * w2 + QZ[k + mx + 1] * w3;
    if (d < D) {
      // (on the shore and at sea the distance is exact; halfway a bay, where the nearest coast jumps to the other side, take one side)
      let l = Math.hypot(X, Z);
      if (l < (R - d) * 0.97) {
        const n = b > 0.5 ? (a > 0.5 ? k + mx + 1 : k + mx) : a > 0.5 ? k + 1 : k;
        X = QX[n]; Z = QZ[n]; l = Math.hypot(X, Z);
      }
      X *= (R - d) / l; Z *= (R - d) / l;
    }
    o[0] = X; o[1] = Z; o[2] = d;
    return o;
  };
  // ---- and back, for the middle: the same grid drawn into a picture of the disc ----
  const T = 160, TX = new Float32Array(T * T).fill(1e9), TZ = new Float32Array(T * T), ts = (T / 2 - 2) / (R - D + 4), c = T / 2;
  for (let j = 0; j < mz - 1; j++)
    for (let i = 0; i < mx - 1; i++) {
      const k = j * mx + i;
      if (DI[k] < D - 5 || DI[k + 1] < D - 5 || DI[k + mx] < D - 5 || DI[k + mx + 1] < D - 5) continue;
      for (const [p, q, r] of [[k, k + 1, k + mx + 1], [k, k + mx + 1, k + mx]]) {
        const ax = QX[p] * ts + c, az = QZ[p] * ts + c, bx = QX[q] * ts + c, bz = QZ[q] * ts + c, cx = QX[r] * ts + c, cz = QZ[r] * ts + c, d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
        if (Math.abs(d) < 1e-9) continue;
        for (let z = Math.max(0, Math.ceil(Math.min(az, bz, cz))); z <= Math.min(T - 1, Math.max(az, bz, cz)); z++)
          for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= Math.min(T - 1, Math.max(ax, bx, cx)); x++) {
            const u = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / d, v = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / d;
            if (u < -0.001 || v < -0.001 || u + v > 1.001) continue;
            const P = s => [gx + (s % mx) * H, gz + ((s / mx) | 0) * H], A = P(p), Bq = P(q), C = P(r);
            TX[z * T + x] = A[0] + u * (Bq[0] - A[0]) + v * (C[0] - A[0]);
            TZ[z * T + x] = A[1] + u * (Bq[1] - A[1]) + v * (C[1] - A[1]);
          }
      }
    }
  // (holes: from their neighbours)
  for (let it = 0; it < 12; it++) {
    let n = 0;
    for (let k = T; k < T * T - T; k++) if (TX[k] > 1e8) for (const s of [1, -1, T, -T]) if (TX[k + s] < 1e8) { TX[k] = TX[k + s]; TZ[k] = TZ[k + s]; n++; break; }
    if (!n) break;
  }
  yield 0;
  const inn = (a, r, W) => {
    const fx = clamp(Math.cos(a) * r * ts + c, 0, T - 1.001), fz = clamp(Math.sin(a) * r * ts + c, 0, T - 1.001), i = Math.floor(fx), j = Math.floor(fz), k = j * T + i, u = fx - i, v = fz - j;
    return (W[k] * (1 - u) + W[k + 1] * u) * (1 - v) + (W[k + T] * (1 - u) + W[k + T + 1] * u) * v;
  };
  const place = (a, r, k) => {
    const s = R - D;
    if (r >= s) return crd(O, a, k) + crd(NR, a, k) * (r - R);
    const t = inn(a, r, k ? TZ : TX);
    if (r < s - 6) return t;
    const e = crd(O, a, k) - crd(NR, a, k) * D; // (the two agree on the seam)
    return t + (e - t) * smooth(s - 6, s, r);
  };
  // (a part of a large island: where its edge is a cut and no coast, and what it shares with the others)
  let part = null;
  if (PART) {
    const B2 = PART.big, FL = PART.F, sd = new Float32Array(N), ox = PART.ox, oz = PART.oz, ix = a => Math.round((((a / TA) % 1) + 1) % 1 * N) % N;
    let c = 1e4;
    for (let i = 0; i < 2 * N; i++) c = FL[i % N] ? 0 : c + 1.25, (sd[i % N] = i < N ? c : Math.min(sd[i % N], c));
    c = 1e4;
    for (let i = 2 * N; i--;) c = FL[i % N] ? 0 : c + 1.25, (sd[i % N] = Math.min(sd[i % N], c));
    const sf = O.map(p => B2.soft(p[0] + ox, p[1] + oz)), wd = O.map(p => B2.wide(p[0] + ox, p[1] + oz));
    part = {
      big: B2, ox, oz, i: form.i,
      cut: a => FL[ix(a)] === 1, // (no coast here: another part begins)
      k: a => smooth(1, 16, sd[ix(a)]), // (0 beside a cut: what the parts do on their own stops before it)
      end: O.map((p, i) => (FL[i] ? 9 : B2.end(p[0] + ox, p[1] + oz))), // (where the cliff ends: about 0.36)
      soft: a => crd1(sf, a), // (1: a beach, 0: a cliff)
      wide: a => crd1(wd, a),
      cliff: a => FL[ix(a)] !== 1 && crd1(sf, a) < 0.3,
      y: (x, z) => B2.y(x + ox, z + oz),
      dc: (x, z) => B2.d(x + ox, z + oz) // (metres from the real coast)
    };
  }
  const ext = Math.max(...O.map(p => Math.hypot(p[0], p[1])));
  // the island as a few discs, for what only knows discs: calm water, the wind shadow, the reflection
  const discs = [];
  {
    const S = F.spine, D2 = [0];
    for (let i = 1; i < S.length; i++) D2.push(D2[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    const L = D2[S.length - 1], wm = S.reduce((s, p) => s + p[2], 0) / S.length, n = clamp(Math.round(L / (wm * 1.7)) + 1, 1, 4);
    for (let q = 0; q < n; q++) {
      const d = n > 1 ? (q / (n - 1)) * L : L / 2;
      let i = 1;
      while (i < S.length - 1 && D2[i] < d) i++;
      const p = S[i - 1] || S[0], r = S[i] || S[0], t = S.length > 1 ? (d - D2[i - 1]) / (D2[i] - D2[i - 1] || 1) : 0;
      discs.push({ x: p[0] + (r[0] - p[0]) * t, z: p[1] + (r[1] - p[1]) * t, r: Math.max(wm * 1.35, lerp(p[2], r[2], t) * 1.35) });
    }
  }
  return {
    F, R, len, area, ext, O, part, N: NR, discs,
    RS: Math.max(...F.spine.map(p => p[2])) * 1.05, // (what the size of a hill or a terrace goes by)
    x: (a, r) => place(a, r, 0),
    z: (a, r) => place(a, r, 1),
    a: (x, z) => { const q = q3(x, z); return Math.atan2(q[1], q[0]); },
    r: (x, z) => { const q = q3(x, z); return Math.hypot(q[0], q[1]); },
    d: (x, z) => q3(x, z)[2], // (metres from the shoreline: + inland, - at sea)
    b: a => Math.atan2(crd(NR, a, 1), crd(NR, a, 0)), // (which way the sea is, square to the coast)
    lie: (x, z) => {
      let b = 1e9, a = 0;
      for (let i = 0; i < F.spine.length - 1; i++) {
        const p = F.spine[i], q = F.spine[i + 1], d = Math.hypot((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - z);
        if (d < b) b = d, a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      }
      return a;
    },
    of: p => near(p[0], p[1])[1],
    // (which side of a face is its outside: the middle of the island doesn't know, the land behind it does)
    ref: (m, r) => {
      if (Math.abs(r[1]) > 50) return [m[0], r[1], m[2]];
      const e = 3, dx = q3(m[0] + e, m[2])[2] - q3(m[0] - e, m[2])[2], dz = q3(m[0], m[2] + e)[2] - q3(m[0], m[2] - e)[2], l = Math.hypot(dx, dz) || 1;
      return [m[0] + (dx / l) * 12, r[1], m[2] + (dz / l) * 12];
    },
    low: F.lows ? (x, z, y) => {
      for (const q of F.lows) { const k = smooth(q[2] * 1.55, q[2] * 0.55, Math.hypot(x - q[0], z - q[1])); if (k > 0 && y > q[3]) y = lerp(y, q[3] + 0.5 * fbm(x * 0.09, z * 0.09, seed + 307), k); }
      return y;
    } : null,
    // (may something stand in the water here, r metres round? Not where a bay has to stay open, not against the coast)
    open: (x, z, r) => (part ? part.dc(x, z) : q3(x, z)[2]) < -(r + 6) && !(F.keep || []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + r)
  };
}
// the ground of such an island before it is built (the chart, a ship that asks for depth): its coast, worked out the first time somebody asks
function shapeGround(o) {
  let S = null;
  return (x, z) => {
    if (!S) {
      const it = islandShape(o.form, o.seed | 0);
      let r;
      while (!(r = it.next()).done);
      S = r.value;
    }
    const d = S.d(x, z);
    if (S.part) return d > -0.5 ? Math.min(12, S.part.y(x, z)) : S.part.cut(S.a(x, z)) || d < -5 ? -99 : -1;
    return d > 0 ? Math.min(3 + d * 0.5, o.h * 0.5) : d > -5 ? -1 : -99;
  };
}
