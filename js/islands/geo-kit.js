// ---------- baked low-poly geometry builder (islands, rocks, buoys) ----------
class Geo {
  constructor() {
    this.p = [];
    this.c = [];
  }
  // a triangle with a flat toon tone. ref: a point "inside", so the face knows which way is out
  tri(A, B, C, col, ref) {
    let ux = B[0] - A[0],
      uy = B[1] - A[1],
      uz = B[2] - A[2],
      vx = C[0] - A[0],
      vy = C[1] - A[1],
      vz = C[2] - A[2];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const L = Math.hypot(nx, ny, nz) || 1;
    nx /= L;
    ny /= L;
    nz /= L;
    if (ref) {
      const mx = (A[0] + B[0] + C[0]) / 3 - ref[0],
        my = (A[1] + B[1] + C[1]) / 3 - ref[1],
        mz = (A[2] + B[2] + C[2]) / 3 - ref[2];
      if (nx * mx + ny * my + nz * mz < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
    }
    if (typeof col === 'function')
      col = col(ny, (A[1] + B[1] + C[1]) / 3, (A[0] + B[0] + C[0]) / 3, (A[2] + B[2] + C[2]) / 3);
    const d = nx * SUN.x + ny * SUN.y + nz * SUN.z;
    let l,
      cr = 1,
      cb = 1;
    if (STYLE === 1) {
      const q = clamp(d * 0.9 + 0.25, 0, 1);
      l = 0.52 + 0.55 * q;
      cr = 0.9 + 0.14 * q;
      cb = 1.12 - 0.16 * q;
    } else if (STYLE === 2) {
      l = d > 0.28 ? 1.04 : 0.52;
      cb = d > 0.28 ? 1 : 1.12;
    } else l = d > 0.5 ? 1 : d > 0.05 ? 0.8 : 0.6;
    this.p.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]);
    for (let i = 0; i < 3; i++) this.c.push(col[0] * l * cr, col[1] * l, col[2] * l * cb);
  }
  // tapered prism: cone (r1=0), cylinder, box (4 sides)
  frustum(x, y, z, r0, r1, hh, sides, col, o) {
    o = o || {};
    const sx = o.sx || 1,
      sz = o.sz || 1,
      ry = o.ry || 0,
      rot = o.rot || 0,
      cr = Math.cos(ry),
      sr = Math.sin(ry),
      ref = [x, y + hh * 0.5, z];
    const pt = (a, r, yy) => {
      const lx = Math.cos(a) * r * sx,
        lz = Math.sin(a) * r * sz;
      return [x + lx * cr - lz * sr, yy, z + lx * sr + lz * cr];
    };
    for (let k = 0; k < sides; k++) {
      const a0 = rot + (k / sides) * TAU,
        a1 = rot + ((k + 1) / sides) * TAU,
        p0 = pt(a0, r0, y),
        p1 = pt(a1, r0, y);
      if (r1 <= 0.001) this.tri(p0, p1, [x, y + hh, z], col, ref);
      else {
        const q0 = pt(a0, r1, y + hh),
          q1 = pt(a1, r1, y + hh);
        this.tri(p0, p1, q1, col, ref);
        this.tri(p0, q1, q0, col, ref);
        this.tri(q0, q1, [x, y + hh, z], col, [x, y, z]);
      }
    }
  }
  box(x, y, z, w, hh, dp, col, ry) {
    this.frustum(x, y, z, Math.SQRT1_2, Math.SQRT1_2, hh, 4, col, {
      sx: w,
      sz: dp,
      ry: ry || 0,
      rot: Math.PI / 4
    });
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, mat || landMat);
  }
  // the same, a slice at a time, for the island builder (yield* G.meshGen()): a huge mesh never costs one long frame
  *meshGen(mat) {
    const g = new THREE.BufferGeometry(),
      P = yield* geoF32(this.p, true),
      C = yield* geoF32(this.c);
    g.setAttribute('position', new THREE.BufferAttribute(P.a, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C.a, 3));
    g.boundingBox = P.box;
    g.boundingSphere = P.box.getBoundingSphere(new THREE.Sphere());
    return new THREE.Mesh(g, mat || landMat);
  }
}
// a plain array into a Float32Array, handing the frame back every ~2 ms; with bounds = true it also
// gathers the bounding box of the points on the way
function* geoF32(src, bounds) {
  const n = src.length,
    a = new Float32Array(n);
  let t0 = performance.now(),
    x0 = 1e9,
    y0 = 1e9,
    z0 = 1e9,
    x1 = -1e9,
    y1 = -1e9,
    z1 = -1e9;
  for (let s = 0; s < n; s += 6000) {
    const e = Math.min(n, s + 6000);
    for (let i = s; i < e; i++) a[i] = src[i];
    if (bounds)
      for (let i = s; i < e; i += 3) {
        const x = a[i],
          y = a[i + 1],
          z = a[i + 2];
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
    if (performance.now() - t0 > 2) {
      yield 0;
      t0 = performance.now();
    }
  }
  return { a, box: bounds ? new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)) : null };
}
const hex = h => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};

// soft round glow for lamps, drawn once
const glowMat = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,236,170,1)');
  g.addColorStop(0.25, 'rgba(255,210,120,.5)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(c),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    transparent: true
  });
})();

// A triangle that was made in Blender (isle-parts.js, bakedLand) carries a mark while its island is being built: 8 too much red. When the mesh is made that becomes
// a normal two long, and the land shader gives such a triangle the light of the things at sea (render/land.js). C: colours, N: normals, corner by corner
const GEO_MADE = 8;
// The green carries its edges in the same way (edgesOf, below): 8 times how many edge-widths this corner lies from the edge opposite it, 0: no edge there.
// E (what comes back) says for every corner how far it is from each of the three edges of its triangle; in between the graphics chip works it out, and
// render/land.js lights the strip along the edge. 255: no edge. All nothing: no edges at all
function geoMade(C, N) {
  const E = new Uint8Array((C.length / 3) * 4);
  for (let i = 0, v = 0; i < C.length; i += 9, v += 12) {
    if (C[i] >= 4) {
      C[i] -= GEO_MADE;
      C[i + 3] -= GEO_MADE;
      C[i + 6] -= GEO_MADE;
      for (let j = i; j < i + 9; j++) N[j] *= 2;
    }
    if (C[i + 1] < 8 && C[i + 4] < 8 && C[i + 7] < 8) continue;
    for (let j = 0; j < 3; j++) {
      const g = i + j * 3 + 1, k = Math.floor(C[g] / 8);
      C[g] -= 8 * k;
      if (k) E[v + j * 4 + j] = k;
      else E[v + j] = E[v + 4 + j] = E[v + 8 + j] = 255;
    }
  }
  return E;
}
// THE EDGES OF THINGS, as at sea: there every edge is planed off in Blender; for a tree that would cost five times its triangles. So here it is looked up once for each
// model which edges turn far enough outward (`turn`, radians), and the light on that edge is drawn by the shader. P: corners, nine numbers to a triangle.
// Gives a number for each corner: how many widths it lies from the edge opposite it (0: that is no edge). wide: how wide, in metres
// gap: leave alone what has a planed strip this narrow along it: that is its line
function edgesOf(P, wide, turn, gap = 0) {
  const n = P.length / 9,
    out = new Uint8Array(n * 3),
    ids = new Map(),
    I = new Uint32Array(n * 3),
    N = new Float32Array(n * 3),
    H = new Float32Array(n * 3),
    ed = new Map();
  for (let v = 0; v < n * 3; v++) {
    const k = Math.round(P[v * 3] * 500) + ',' + Math.round(P[v * 3 + 1] * 500) + ',' + Math.round(P[v * 3 + 2] * 500);
    let q = ids.get(k);
    if (q === undefined) ids.set(k, (q = ids.size));
    I[v] = q;
  }
  const len = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
  for (let t = 0; t < n; t++) {
    const i = t * 9,
      ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2],
      vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2],
      x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx,
      l = Math.sqrt(x * x + y * y + z * z);
    if (l < 1e-7) continue;
    N[t * 3] = x / l;
    N[t * 3 + 1] = y / l;
    N[t * 3 + 2] = z / l;
    for (let j = 0; j < 3; j++) {
      const a = t * 3 + ((j + 1) % 3), b = t * 3 + ((j + 2) % 3);
      H[t * 3 + j] = l / (len(a, b) || 1);
      const k = I[a] < I[b] ? I[a] * 1e6 + I[b] : I[b] * 1e6 + I[a], q = ed.get(k);
      if (q === undefined) ed.set(k, t * 3 + j);
      else if (typeof q === 'number') ed.set(k, [q, t * 3 + j]);
      else q.push(t * 3 + j);
    }
  }
  const T = [], strip = new Uint8Array(n);
  for (const q of ed.values()) {
    if (typeof q === 'number' || q.length !== 2) continue;
    const [e, f] = q;
    if (H[e] < gap || H[f] < gap) continue;
    const s = Math.floor(e / 3), t = Math.floor(f / 3),
      c = N[s * 3] * N[t * 3] + N[s * 3 + 1] * N[t * 3 + 1] + N[s * 3 + 2] * N[t * 3 + 2];
    if (c > 0.985) continue; // (flat)
    const a = s * 3 + (((e % 3) + 1) % 3), // (a corner on the edge; is the other face's far corner behind this face?)
      out_ = (P[f * 3] - P[a * 3]) * N[s * 3] + (P[f * 3 + 1] - P[a * 3 + 1]) * N[s * 3 + 1] + (P[f * 3 + 2] - P[a * 3 + 2]) * N[s * 3 + 2] < 0;
    if (!out_) continue;
    T.push([e, f, s, t, Math.acos(Math.max(-1, Math.min(1, c)))]);
    // (an edge that was planed in Blender, but thinner than we want it: a narrow strip that turns a little on both sides)
    for (const [x, u] of [[e, s], [f, t]]) if (H[x] < wide * 0.6) strip[u]++;
  }
  const put = (x, h) => (out[x] = Math.max(1, Math.min(255, Math.round(h / Math.min(wide, h * 0.13)))));
  for (const [e, f, s, t, a] of T) {
    const S = strip[s] && H[e] < wide * 0.6, U = strip[t] && H[f] < wide * 0.6;
    if (S && U) continue;
    if (a > turn || ((S || U) && a > 0.22)) {
      if (!S) put(e, H[e]);
      else out[s * 3] = out[s * 3 + 1] = out[s * 3 + 2] = 1; // (all of it is edge)
      if (!U) put(f, H[f]);
      else out[t * 3] = out[t * 3 + 1] = out[t * 3 + 2] = 1;
    }
  }
  return out;
}
// SOFT GROUND: turf, sand, snow and ash are one smooth surface, near and far; rock, ice and everything made keeps its facets. (The player, 1 January 2027: "Sometimes the land is flat
// polygons, sometimes not.") By what it is: the ground of an island is a net of its own (landLoose in shade.js, the count of ground in farBuild), and what stands steeper in it than
// turf can is rock. I: three corners to each triangle; P: places; n: triangles. Gives back which triangles are soft (1 level, 2 steep: its corners are counted from nv on), and for each corner of the net the normal and, if there
// are colours for each triangle (C, three each), the colour of the soft ones that meet there
const SOFT_NY = o => (o && o.big ? 0.6 : 0.35); // (how level it must lie. A large island: to 53 degrees, where its paint has turned to rock. An ordinary one is a fine net all over, whose steep earth never showed a facet: to 70)
function groundSoft(P, I, n, nv, ny, C, one) {
  const S = new Uint8Array(n), N = new Float32Array(nv * 6), K = C && new Float32Array(nv * 8);
  for (let t = 0; t < n; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3,
      ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = Math.sqrt(x * x + y * y + z * z);
    if (l < 1e-9 || Math.abs(y) < l * ny) continue;
    const g = !one && Math.abs(y) < l * 0.6 ? nv : 0; // (turf and the bare earth of a bank are each smooth, but the one does not run into the other. one: it does: in the coarse net of a large island a bank on a hill was a dark patch with straight sides)
    S[t] = g ? 2 : 1;
    if (y < 0) (x = -x), (y = -y), (z = -z);
    for (let v of [a, b, c]) {
      v += g * 3;
      N[v] += x; N[v + 1] += y; N[v + 2] += z;
      if (K) { const k = (v / 3) * 4; K[k] += C[t * 3] * l; K[k + 1] += C[t * 3 + 1] * l; K[k + 2] += C[t * 3 + 2] * l; K[k + 3] += l; }
    }
  }
  for (let v = 0; v < nv * 6; v += 3) { const l = Math.sqrt(N[v] * N[v] + N[v + 1] * N[v + 1] + N[v + 2] * N[v + 2]) || 1; N[v] /= l; N[v + 1] /= l; N[v + 2] /= l; }
  if (K) for (let k = 0; k < nv * 8; k += 4) { const w = K[k + 3] || 1; K[k] /= w; K[k + 1] /= w; K[k + 2] /= w; }
  return { S, N, K };
}
