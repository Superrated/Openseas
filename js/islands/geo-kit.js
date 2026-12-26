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
function geoMade(C, N) {
  for (let i = 0; i < C.length; i += 9)
    if (C[i] >= 4) {
      C[i] -= GEO_MADE;
      C[i + 3] -= GEO_MADE;
      C[i + 6] -= GEO_MADE;
      for (let j = i; j < i + 9; j++) N[j] *= 2;
    }
}
