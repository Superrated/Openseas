// =====================================================================
//  MODELS FROM BLENDER. tools/blender/build.py makes them and writes js/baked/*.js: BAKED['name'] = {v, t, lo, sp, d, far}.
//    bakedMesh(name)          a mesh with her light (BLIGHT), or null: then the caller builds the old model itself
//    bakedLOD(name, d)        the same, with its far version from d metres on
//    bakedGeo(name)           only the shape (made once, shared by everybody)
//  Everything is unpacked the first time it is asked for. The old models are one switch away: DEV > New models, or ?oldmodels.
// =====================================================================
const BAKED = {};
const BAKE = { geo: {}, off: /[?&]oldmodels/.test(location.search) };
function bakedUnpack(b) {
  const s = atob(b.d),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const V = b.v,
    N = b.t * 3,
    Q = new Uint16Array(u.buffer, 0, V * 3),
    I = new Uint16Array(u.buffer, V * 6, N),
    K = u.subarray(V * 6 + N * 2),
    p = new Float32Array(N * 3),
    c = new Float32Array(N * 3),
    lin = (BAKE.lin = BAKE.lin || Float32Array.from({ length: 256 }, (_, i) => ((i /= 255), i <= 0.04045 ? i / 12.92 : Math.pow((i + 0.055) / 1.055, 2.4))));
  for (let i = 0; i < N; i++)
    for (let k = 0; k < 3; k++) {
      p[i * 3 + k] = b.lo[k] + (Q[k * V + I[i]] / 65535) * b.sp[k];
      c[i * 3 + k] = lin[K[k * N + i]];
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  g.userData.keep = true; // (shared: whoever clears up after an event leaves it alone)
  return g;
}
function bakedGeo(name, far) {
  const b = BAKED[name];
  if (!b || BAKE.off || (far && !b.far)) return null;
  const k = name + (far ? '|far' : '');
  return BAKE.geo[k] || (BAKE.geo[k] = bakedUnpack(far ? b.far : b));
}
function bakedMesh(name, far) {
  const g = bakedGeo(name, far);
  if (!g) return null;
  const m = new THREE.Mesh(g, BLIGHT.mat());
  m.castShadow = true;
  return m;
}
function bakedLOD(name, d) {
  const near = bakedMesh(name),
    far = near && bakedMesh(name, true);
  return far ? propLOD(near, far, d) : near;
}
// ---------- to judge them: old and new next to each other on the water, off the bow. Again: gone ----------
const BAKE_SHOW = { L: [] };
function bakedShow() {
  if (BAKE_SHOW.L.length) {
    for (const o of BAKE_SHOW.L) scene.remove(o.g);
    BAKE_SHOW.L = [];
    return;
  }
  const arm = () => {
      const a = krakenArm(0, 0, 0);
      a.segs.forEach((s, i) => (s.rotation.x = 0.04 + 0.5 * Math.pow(i / 13, 1.6)));
      a.g.removeFromParent();
      a.g.userData.y = -1.2;
      return a.g;
    },
    L = [
      () => prop(8, K => pBuoy(K, { col: PROP_C.red, top: 'bell' })), () => bakedLOD('bell buoy', 90),
      () => propHulk(0.1), null, () => propHulk(0.5), null, () => propHulk(0.95), null, () => propHulk(0.3, null, true), null,
      () => gdRock(0, 0, 1.4), null, () => gdRock(0, 0, 1.4), null, () => gdRock(0, 0, 1.4), null, arm, null
    ],
    off = BAKE.off,
    f = [-Math.sin(B.h), -Math.cos(B.h)],
    r = [Math.cos(B.h), -Math.sin(B.h)];
  BAKE.pick = 0;
  for (let i = 0; i < L.length; i += 2)
    for (const n of [0, 1]) {
      BAKE.off = !n;
      const g = (L[i + n] || L[i])();
      const a = 26 + (i / 2) * 20,
        s = (n ? 1 : -1) * 6;
      g.position.set(B.x + f[0] * a + r[0] * s, 0, B.z + f[1] * a + r[1] * s);
      g.rotation.y = B.h + (i >= 10 ? 0 : 1.1);
      g.visible = true;
      scene.add(g);
      BAKE_SHOW.L.push({ g, y: g.userData.y || 0 });
    }
  BAKE.off = off;
  BAKE.pick = null;
}
