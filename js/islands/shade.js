// =====================================================================
//  ISLAND SHADE: light that knows where things stand. Worked out once, while an island is being built, a slice at a time:
//    the soft shade   under trees and eaves, at the foot of walls, in gullies: mixed into the colours for good
//    the sun's shadow of every house, tree and cliff, for four times of day; the shader fades from one to the next (attribute aSh)
//  Both are read from a height map of the island: looking out from each corner, what stands up there?
//  So a phone draws real, moving shadows on the land for the price of one multiplication.
// =====================================================================
const SHADE_TOD = [0.29, 0.415, 0.585, 0.71];
// where the sun stands at a time of day (as weather.js has it)
function sunAt(tod) {
  const el = Math.max(0.27, Math.sin((tod - 0.25) * TAU) * 0.8),
    az = lerp(1.25, -1.25, clamp((tod - 0.2) / 0.6, 0, 1));
  return [Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)];
}
function* islandShade(root, L, o) {
  const skip = new Set(),
    A = (L && L.anim) || {};
  for (const b of A.birds || []) skip.add(b.m);
  for (const o of [A.sails, A.beam]) o && skip.add(o);
  root.updateMatrixWorld(true);
  const list = [],
    inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  (function walk(m) {
    if (skip.has(m) || !m.visible || (m.userData && m.userData.critter)) return;
    if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.material.userData.cut && m.geometry.attributes.color) list.push(m);
    m.children.forEach(walk);
  })(root);
  let tS = performance.now();
  const late = () => performance.now() - tS > 2.5;
  // ---- the height map ----
  let R = 20;
  const V = [];
  for (const m of list) {
    const M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld).elements,
      P = m.geometry.attributes.position.array,
      W = new Float32Array(P.length);
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2];
      W[i] = M[0] * x + M[4] * y + M[8] * z + M[12];
      W[i + 1] = M[1] * x + M[5] * y + M[9] * z + M[13];
      W[i + 2] = M[2] * x + M[6] * y + M[10] * z + M[14];
      const r = Math.max(Math.abs(W[i]), Math.abs(W[i + 2]));
      if (r > R && r < (o && o.form ? 230 : 150)) R = r;
      if ((i & 16383) === 0 && late()) {
        yield 'shade 1';
        tS = performance.now();
      }
    }
    V.push([m, W, M]);
  }
  R += 4;
  const N = Math.min(o && o.form ? 460 : 320, Math.ceil((2 * R) / 0.8)),
    q = N / (2 * R),
    H = new Float32Array(N * N).fill(-3);
  for (const [m, W] of V) {
    const I = m.geometry.index && m.geometry.index.array,
      n = I ? I.length : W.length / 3;
    for (let t = 0; t < n; t += 3) {
      if ((t & 1023) < 3 && late()) {
        yield 'shade 2';
        tS = performance.now();
      }
      const a = (I ? I[t] : t) * 3, b = (I ? I[t + 1] : t + 1) * 3, c = (I ? I[t + 2] : t + 2) * 3,
        ax = (W[a] + R) * q, az = (W[a + 2] + R) * q, bx = (W[b] + R) * q, bz = (W[b + 2] + R) * q, cx = (W[c] + R) * q, cz = (W[c + 2] + R) * q,
        x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 1, Math.floor(Math.max(ax, bx, cx))),
        z0 = Math.max(0, Math.floor(Math.min(az, bz, cz))), z1 = Math.min(N - 1, Math.floor(Math.max(az, bz, cz)));
      if (x1 - x0 < 1 && z1 - z0 < 1) {
        const y = (W[a + 1] + W[b + 1] + W[c + 1]) / 3,
          k = z0 * N + x0;
        if (k >= 0 && k < H.length && y > H[k]) H[k] = y;
        continue;
      }
      const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
      if (Math.abs(d) < 0.02) continue;
      for (let z = z0; z <= z1; z++)
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5 - ax, pz = z + 0.5 - az,
            u = (px * (cz - az) - (cx - ax) * pz) / d,
            v = ((bx - ax) * pz - px * (bz - az)) / d;
          if (u < -0.02 || v < -0.02 || u + v > 1.02) continue;
          const y = W[a + 1] + u * (W[b + 1] - W[a + 1]) + v * (W[c + 1] - W[a + 1]),
            k = z * N + x;
          if (y > H[k]) H[k] = y;
        }
    }
  }
  const at = (x, z) => {
    const i = Math.floor((x + R) * q),
      j = Math.floor((z + R) * q);
    return i < 0 || j < 0 || i >= N || j >= N ? -3 : H[j * N + i];
  };
  // ---- from every corner: how much sky, and is the sun behind something? (corners close together share the answer) ----
  const suns = SHADE_TOD.map(sunAt),
    dirs = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.cos((k / 8) * TAU + 0.2), Math.sin((k / 8) * TAU + 0.2)]),
    memo = new Map();
  const look = (x, y, z, nx, ny, nz) => {
    let sky = 0;
    const ox = x + nx * 0.7, oz = z + nz * 0.7, oy = y + ny * 0.25;
    for (const [dx, dz] of dirs) {
      let g = 0;
      for (const d of [1.1, 2.6, 6, 13]) {
        const h = (at(ox + dx * d, oz + dz * d) - oy) / d;
        if (h > g) g = h;
      }
      sky += g / Math.sqrt(1 + g * g);
    }
    let ao = 1 - (sky / 8) * 0.92;
    if (ny > 0.3 && at(x, z) > y + 1.3) ao *= 0.74; // (something hangs over it)
    let s = 0;
    for (let k = 0; k < 4; k++) {
      const [sx, sy, sz] = suns[k];
      let o = 0;
      if (nx * sx + ny * sy + nz * sz > -0.1)
        for (let t = 1.1; t < 60 && o < 1; t *= 1.33) {
          const e = (at(ox + sx * t, oz + sz * t) - oy - sy * t) / (0.25 + 0.07 * t);
          if (e > o) o = e;
        }
      s = s * 256 + Math.round(Math.min(1, o) * 125) * 2; // (even: the last bit is for islands/seen.js)
    }
    return Math.round(ao * 500) * 4294967296 + s; // (one number: no rubbish to clear away later)
  };
  for (const [m, W, M] of V) {
    const g = m.geometry,
      n = W.length / 3,
      C = g.attributes.color.array,
      Nn = g.attributes.normal.array,
      S = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0 && late()) {
        yield 'shade 3';
        tS = performance.now();
      }
      const p = i * 3, x = W[p], y = W[p + 1], z = W[p + 2];
      if (y < -1.5) continue;
      const h = Nn[p] * Nn[p] + Nn[p + 1] * Nn[p + 1] + Nn[p + 2] * Nn[p + 2] > 2.2 ? 0.5 : 1, // (made in Blender: geoMade)
        ax = Nn[p] * h, ay = Nn[p + 1] * h, az = Nn[p + 2] * h,
        nx = M[0] * ax + M[4] * ay + M[8] * az, ny = M[1] * ax + M[5] * ay + M[9] * az, nz = M[2] * ax + M[6] * ay + M[10] * az,
        key = ((Math.round(x * 1.5) + 400) * 800 + Math.round(z * 1.5) + 400) * 400 * 27 + (Math.round(y * 1.5) + 20) * 27 + (Math.round(nx) + 1) * 9 + (Math.round(ny) + 1) * 3 + Math.round(nz) + 1;
      let r = memo.get(key);
      if (r === undefined) memo.set(key, (r = look(x, y, z, nx, ny, nz)));
      // (shade is cool: the blue of the sky reaches where the sun does not)
      const a = Math.floor(r / 4294967296) / 500,
        s = r % 4294967296 >>> 0;
      C[p] *= 0.40 + 0.63 * a;
      C[p + 1] *= 0.45 + 0.58 * a;
      C[p + 2] *= 0.55 + 0.47 * a;
      S[i * 4] = s >>> 24;
      S[i * 4 + 1] = (s >>> 16) & 255;
      S[i * 4 + 2] = (s >>> 8) & 255;
      S[i * 4 + 3] = s & 255;
    }
    g.setAttribute('aSh', new THREE.BufferAttribute(S, 4, true));
    if (!g.attributes.aE) g.setAttribute('aE', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); // (no edges)
    if (g.index) yield* landLoose(m, SOFT_NY(o)); // (the ground is a net with shared corners)
  }
  yield* landSeen(root, L, list, o);
  // the grass and flowers that stand about: a little darker where it is dark
  const T = new THREE.Matrix4(),
    c = new THREE.Color();
  root.traverse(m => {
    if (!m.isInstancedMesh || !m.instanceColor || !m.userData.cover) return;
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, T);
      const e = T.elements;
      if (at(e[12], e[14]) > e[13] + 1.6) {
        m.getColorAt(i, c);
        m.setColorAt(i, c.multiplyScalar(0.68));
      }
    }
    m.instanceColor.needsUpdate = true;
  });
}
// every triangle its own three corners, with the triangle's own normal (rock) or that of its corners (soft ground): the land shader works per corner (render/land.js)
function* landLoose(m, ny) {
  const g = m.geometry,
    I = g.index.array,
    n = I.length,
    h = new THREE.BufferGeometry();
  let tS = performance.now();
  for (const k in g.attributes) {
    if (k === 'normal') continue;
    const a = g.attributes[k],
      s = a.itemSize,
      A = a.array,
      O = new A.constructor(n * s);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < s; j++) O[i * s + j] = A[I[i] * s + j];
      if ((i & 2047) === 0 && performance.now() - tS > 2) {
        yield 'loose 1';
        tS = performance.now();
      }
    }
    h.setAttribute(k, new THREE.BufferAttribute(O, s, a.normalized));
  }
  // (every net is ground. What is soft in it is lit over its shared corners, with a normal half as long: render/land.js)
  const p = h.attributes.position.array,
    N = new Float32Array(p.length),
    Q = groundSoft(g.attributes.position.array, I, n / 3, g.attributes.position.count, ny);
  for (let i = 0; i < p.length; i += 9) {
    if (Q.S[i / 9]) {
      for (let j = 0; j < 3; j++) { const v = (I[i / 3 + j] + (Q.S[i / 9] - 1) * g.attributes.position.count) * 3; for (let k = 0; k < 3; k++) N[i + j * 3 + k] = Q.N[v + k] * 0.5; }
      continue;
    }
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2],
      vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2],
      nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx,
      l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    for (let k = 0; k < 9; k += 3) {
      N[i + k] = nx / l;
      N[i + k + 1] = ny / l;
      N[i + k + 2] = nz / l;
    }
    if (i % 4608 === 0 && performance.now() - tS > 2) {
      yield 'loose 2';
      tS = performance.now();
    }
  }
  h.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  h.boundingBox = g.boundingBox;
  h.boundingSphere = g.boundingSphere;
  g.dispose();
  m.geometry = h;
  m.userData.ground = true; // (tools/far-bake marks it in the far models)
}
// how much each of the four counts, now
function shadeWeights(tod, out) {
  const T = SHADE_TOD,
    w = [0, 0, 0, 0];
  if (tod <= T[0]) w[0] = 1;
  else if (tod >= T[3]) w[3] = 1;
  else
    for (let k = 0; k < 3; k++)
      if (tod >= T[k] && tod < T[k + 1]) {
        const f = smooth(0.15, 0.85, (tod - T[k]) / (T[k + 1] - T[k]));
        w[k] = 1 - f;
        w[k + 1] = f;
      }
  out.set(w[0], w[1], w[2], w[3]);
}
