// =====================================================================
//  MODELS FROM BLENDER. tools/blender/build.py makes them and writes js/baked/*.js: BAKED['name'] = {v, t, lo, sp, d, far}.
//    bakedMesh(name)          a mesh with her light (BLIGHT), or null: then the caller builds the old model itself
//    bakedLOD(name, d)        the same, with its far version from d metres on
//    bakedGeo(name)           only the shape (made once, shared by everybody)
//    bakedDye(name, col)      the shape with its first part (what was made while M.dye = 1) in another colour
//                             or, for a ship: [hull, sail, stripe, pennant], what was painted '@1', '@2' ... in Blender
//    bakedInto(K, name)       puts its triangles into a facetKit: for what is merged by hand, and with placed()
//    bakedCrowd(name, col)    one of many: a bare object you move, show and throw away like a mesh; all of a kind are one drawing command
//    bakedSea(name, seed, far, o) what stands in the open sea: turned and sized by a dice, with the places that belong to it (o: r, sit, line, lamps)
//    bakedRig([[name, 'joint', [x, y, z], 'on which joint'], ...])   a creature of several parts that move, in ONE drawing command: each part hangs stiffly on a joint of its own
//                             (g.joint: turn, move or scale that; not there = scale 0, not visible = false: rigShow(joint, on))
//    seaPlace(name, seed, far)  the same for the spires and the Murk: their places are in SEA_PLACES. feetOn(mesh, L, r): foam round every foot
//  Each one near you gets a wet line and torn foam where it stands in the water (SKIRT, below).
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
  // a face has no facets (M.soft in Blender; b.sm = [from, how many, ...] in triangles): one light and one colour in every corner. Its normals are 2 long, so that a shader
  // that finds each facet's own normal (BLIGHT) knows that these are to be believed
  if (b.sm) {
    const n = g.attributes.normal.array,
      at = {},
      each = f => {
        for (let q = 0; q < b.sm.length; q += 2) for (let i = b.sm[q] * 3, e = i + b.sm[q + 1] * 3; i < e; i++) f(i * 3, at[I[i]] || (at[I[i]] = [0, 0, 0, 0, 0, 0, 0]));
      };
    each((i, a) => {
      for (let k = 0; k < 3; k++) (a[k] += n[i + k]), (a[3 + k] += c[i + k]);
      a[6]++;
    });
    each((i, a) => {
      const l = Math.hypot(a[0], a[1], a[2]) / 2 || 1;
      for (let k = 0; k < 3; k++) (n[i + k] = a[k] / l), (c[i + k] = a[3 + k] / a[6]);
    });
  }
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
  if (!far) skirtOn(m, name);
  return m;
}
function bakedLOD(name, d) {
  const near = bakedMesh(name),
    far = near && bakedMesh(name, true);
  return far ? propLOD(near, far, d) : near;
}
function bakedDye(name, col, far) {
  const D = BAKED[name] && (far ? BAKED[name].far : BAKED[name]).dye;
  if (Array.isArray(D) && col) {
    const g = bakedGeo(name, far);
    if (!g) return null;
    const cs = col.map(pHex),
      k = name + (far ? '|far|' : '|') + cs.join();
    if (BAKE.geo[k]) return BAKE.geo[k];
    // (the same shape, only its own colours)
    const h = new THREE.BufferGeometry(),
      C = g.attributes.color.array.slice(),
      q = new THREE.Color();
    let i = 0;
    D.forEach((n, p) => {
      q.set(cs[p] || cs[0]);
      for (const e = i + n * 9; i < e; i += 3) {
        C[i] *= 2 * q.r;
        C[i + 1] *= 2 * q.g;
        C[i + 2] *= 2 * q.b;
      }
    });
    h.setAttribute('position', g.attributes.position);
    h.setAttribute('normal', g.attributes.normal);
    h.setAttribute('color', new THREE.BufferAttribute(C, 3));
    h.userData.keep = true;
    return (BAKE.geo[k] = h);
  }
  const g = bakedGeo(name),
    n = g && BAKED[name].dye * 3;
  if (!n || !col) return g;
  const k = name + '|' + col;
  if (BAKE.geo[k]) return BAKE.geo[k];
  const h = g.clone(),
    C = h.attributes.color.array,
    q = new THREE.Color(pHex(col));
  for (let i = 0; i < n * 3; i += 3) {
    // (the glass is baked grey: 0.4 is the plain colour, what is lighter runs up to white)
    const w = Math.max(0, C[i + 1] - 0.55) / 0.45;
    ['r', 'g', 'b'].forEach((c, j) => (C[i + j] = Math.min(1, (C[i + j] / 0.42) * q[c] * (1 - w) + C[i + j] * w)));
  }
  h.userData.keep = true;
  return (BAKE.geo[k] = h);
}
// a ship in her own colours, with her far version from d metres on
function bakedShip(name, cols, d) {
  const make = far => {
    const g = bakedDye(name, cols, far);
    if (!g) return null;
    const m = new THREE.Mesh(g, BLIGHT.mat());
    m.castShadow = true;
    return far ? m : skirtOn(m, name);
  };
  const near = make();
  return near && BAKED[name].far ? propLOD(near, make(true), d || 200) : near;
}
function bakedInto(K, name, far) {
  const g = bakedGeo(name, far);
  if (!g) return false;
  const P = g.attributes.position.array,
    C = g.attributes.color.array,
    n = P.length / 3;
  for (let i = 0; i < P.length; i++) K.D.p.push(P[i]), K.D.c.push(C[i]);
  for (let i = 0; i < n; i++) K.D.tag.push(''), K.D.j.push(1);
  return true;
}
// a creature or a small scene of parts that move. Each part is drawn where its joint is; the joints are ordinary objects, so the code that moves them needn't know
function bakedRig(L) {
  if (!L.every(q => bakedGeo(q[0]))) return null;
  const key = 'rig|' + L.map(q => q[0] + (q[4] ? ':' + q[4].map(pHex).join() : '')).join('|'); // (q[4]: its own colours, as in bakedDye)
  let geo = BAKE.geo[key];
  if (!geo) {
    const G = L.map(q => bakedDye(q[0], q[4])),
      n = G.reduce((a, g) => a + g.attributes.position.count, 0),
      I = new Uint8Array(n * 4),
      W = new Float32Array(n * 4);
    geo = BAKE.geo[key] = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) {
      const A = new Float32Array(n * 3);
      let o = 0;
      for (const g of G) A.set(g.attributes[k].array, o), (o += g.attributes[k].array.length);
      geo.setAttribute(k, new THREE.BufferAttribute(A, 3));
    }
    let o = 0;
    G.forEach((g, i) => { for (const e = o + g.attributes.position.count; o < e; o++) (I[o * 4] = i), (W[o * 4] = 1); });
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
    geo.userData.keep = true;
  }
  const g = new THREE.Group(),
    m = new THREE.SkinnedMesh(geo, BLIGHT.mat(false, false, true)),
    S = new THREE.Box3(),
    J = L.map(([name, id, at, on]) => {
      const b = new THREE.Bone(),
        q = bakedGeo(name);
      if (at) b.position.set(...at);
      b.on = on;
      if (id) g[id] = b;
      if (!q.boundingBox) q.computeBoundingBox();
      const v = b.position.clone();
      for (let p = on && g[on]; p; p = p.on && g[p.on]) v.add(p.position);
      S.union(q.boundingBox.clone().translate(v));
      return b;
    });
  J.forEach(b => (b.on ? g[b.on] : m).add(b));
  m.bind(new THREE.Skeleton(J, J.map(() => new THREE.Matrix4())), new THREE.Matrix4());
  m.boundingSphere = S.getBoundingSphere(new THREE.Sphere());
  m.boundingSphere.radius *= 1.3; // (they move about)
  m.castShadow = true;
  skirtOn(m, L[0][0]);
  g.add(m);
  g.skin = m;
  return g;
}
// somebody in one skin on bones that are there already (people/cast.js, boat/captain.js; made with tools/blender/models/figure.py). What moves by itself on him
// (a brow, a lid, a cat, his cap) is a joint of its own; never set .visible on one: castShow(joint, on). weather: 1 = a little less colour
const castShow = (o, on) => (o.isBone ? (on ? o.scale.x || o.scale.setScalar(1) : o.scale.setScalar(0)) : (o.visible = on));
function skinBaked(H, name, bones, mat, weather) {
  const b = BAKED[name],
    g0 = b && bakedGeo(name);
  if (!g0) return null;
  const joints = b.J.map(([name, par, at]) => {
    const j = new THREE.Bone();
    j.name = name;
    j.position.set(...at);
    j.userData.par = par;
    return j;
  });
  const m = new THREE.SkinnedMesh(undefined, mat);
  m.frustumCulled = false;
  m.userData.noPoly = true;
  m.add(H.body);
  joints.forEach(j => (j.userData.par === 'root' ? m : H[j.userData.par]).add(j));
  H.flip.add(m);
  H.g.updateMatrixWorld(true);
  // where each of those bones is while they stand straight: their corners lie round it
  const back = m.matrixWorld.clone().invert(),
    home = joints.map(j => new THREE.Vector3().setFromMatrixPosition(j.matrixWorld).applyMatrix4(back));
  let g = b.geo;
  if (!g) {
    g = b.geo = new THREE.BufferGeometry();
    const P = g0.attributes.position.array.slice(),
      C = g0.attributes.color.array.slice(),
      n = P.length / 3,
      S = Uint8Array.from(atob(b.s), c => c.charCodeAt(0)),
      I = new Uint16Array(Uint8Array.from(atob(b.d), c => c.charCodeAt(0)).buffer, b.v * 6, n),
      si = new Uint8Array(n * 4),
      sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const o = I[i] * 6,
        w = S[o + 3] + S[o + 4] + S[o + 5] || 1;
      for (let k = 0; k < 3; k++) (si[i * 4 + k] = S[o + k]), (sw[i * 4 + k] = S[o + 3 + k] / w);
      const h = home[S[o] - bones.length];
      if (h) (P[i * 3] += h.x), (P[i * 3 + 1] += h.y), (P[i * 3 + 2] += h.z);
    }
    if (weather)
      for (let i = 0; i < C.length; i += 3) {
        const l = C[i] * 0.3 + C[i + 1] * 0.59 + C[i + 2] * 0.11;
        for (let q = 0; q < 3; q++) C[i + q] = (l + (C[i + q] - l) * 0.94) * 0.99;
      }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', g0.attributes.normal);
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    g.userData.keep = true; // (everybody who is this one shares it)
    delete BAKE.geo[name];
  }
  m.geometry = g;
  const inv = bones.map(q => q.matrixWorld.clone().invert());
  home.forEach(h => inv.push(back.clone().premultiply(new THREE.Matrix4().makeTranslation(-h.x, -h.y, -h.z))));
  m.bind(new THREE.Skeleton(bones.concat(joints), inv), m.matrixWorld);
  H.mesh = m;
  H.tris = b.t;
  const J = n => joints.find(j => j.name === n);
  return { m, J, two: n => [J(n + 0), J(n + 1)].filter(Boolean) };
}
// into the geometry of an island (islands/geo-kit.js, lab-islands.js), standing at x, y, z and turned by ry; s: how big
function bakedLand(G, name, cols, x, y, z, ry, s) {
  const g = bakedDye(name, cols);
  if (!g) return false;
  const P = g.attributes.position.array,
    C = g.attributes.color.array,
    c = Math.cos(ry) * s,
    n = Math.sin(ry) * s;
  for (let i = 0; i < P.length; i += 3) G.p.push(x + P[i] * c + P[i + 2] * n, y + P[i + 1] * s, z - P[i] * n + P[i + 2] * c), G.c.push(GEO_MADE + C[i], C[i + 1], C[i + 2]);
  return true;
}
const rigShow = (b, on) => (b.isBone ? b.scale.setScalar(on ? b.full || 1 : 1e-4) : (b.visible = !!on));
// o: how wide it is, where a bird can sit, what is hard about it (line: only its feet), where its lamps hang, where it burns (fire: x, y, z, how big; glow: a haze of light). All in the model's own places; they come back turned
function bakedSea(name, seed, far, o) {
  const m = bakedMesh(name, far);
  if (!m) return null;
  const rg = rng(seed * 31 + 5),
    a = rg() * TAU,
    s = 0.92 + 0.2 * rg(),
    c = Math.cos(a) * s,
    n = Math.sin(a) * s,
    T = p => [p[0] * c + p[2] * n, p[1] * s, -p[0] * n + p[2] * c];
  m.rotation.y = a;
  m.scale.setScalar(s);
  const lit = !far && bakedGeo(name + ' glow'); // (fire in a crack, a lamp behind a window: it needs no sun)
  if (lit) {
    const g = new THREE.Mesh(lit, (BAKE.glow = BAKE.glow || Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true }), { userData: { noPoly: true } })));
    g.userData.noPoly = true;
    m.add(g);
  }
  return { mesh: m, s, fire: (o.fire || []).map(q => [...T(q), q[3] * s]), glow: o.glow ? [...T(o.glow), o.glow[3] * s] : null, r: o.r * s, sit: o.sit ? T(o.sit) : null, line: o.line && o.line.map(p => T([p[0], 0, p[1]])).map(p => [p[0], p[2]]), lamps: (o.lamps || []).map(T), bell: o.bell ? T(o.bell) : null, bs: (o.bs || 1) * s };
}
// what stands in the open water: the Drowned Spires and the Murk (tools/blender/models/sunken.py), the Ember Sea, the Sleeping Sea and the Frozen Reach (far_seas.py). Places in the model's own metres: across, up, to the front
const SEA_PLACES = {
  'spire square': { r: 3.1, sit: [1.12, 19.9, -0.4], bell: [0.76, 13.9, -0.28], bs: 1.45 },
  'spire round': { r: 3.0, sit: [-2.3, 18.9, 0.57], bell: [-1.7, 14.3, 0.43], bs: 1.4 },
  'spire needle': { r: 2.4, sit: [1.42, 20.0, 1.0], bell: [0.37, 10.6, 0.53], bs: 1.1 },
  'spire dome': { r: 6.5, sit: [0.5, 14.5, -0.45] },
  'spire broken': { r: 3.7, sit: [-0.7, 13.2, -3.2] },
  'spire aqueduct': { r: 1.6, line: [[-9.75, 0], [-3.25, 0], [3.25, 0], [9.75, 0]], sit: [8.6, 10.1, 0.95], feet: 1.25 },
  'spire saint': { r: 2.7, sit: [3.46, 6.85, 2.5] },
  'spire roof': { r: 4.3, line: [[-4.6, 0], [0, 0], [4.6, 0]], sit: [4.8, 7.7, -1] },
  'murk stack': { r: 4.7, sit: [0.78, 15.6, -0.46] },
  'murk stool': { r: 5.6, sit: [3.46, 7.85, -2.14] },
  'murk lamp': { r: 1.1, sit: [0.8, 8.7, 0.3], lamps: [[2.34, 6.45, 0.2]] },
  'murk pair': { r: 1.1, line: [[-6.5, 0], [6.5, 0]], sit: [-6.05, 9.8, 0], lamps: [[-7.86, 7.88, 0], [7.83, 8.49, 0]], feet: 0.76 },
  'murk ribs': { r: 2.6, line: [[-5, 0], [0, 0], [5, 0]], sit: [10.0, 6.6, 0] },
  'murk bow': { r: 6, sit: [-4.7, 11.3, 0.35] },
  'murk sign': { r: 1.0, sit: [0.72, 9.65, -0.38] },
  'ember shard': { r: 4.5 },
  'ember islet': { r: 7.1, glow: [0, 8.2, 0, 4.6] },
  'ember pillar': { r: 3.0, fire: [[0, 8.75, 0, 1.55]] },
  'ember tripod': { r: 3.0, fire: [[0, 9.1, 0, 1.5]] },
  'ember hand': { r: 3.3 },
  'ember helm': { r: 6.9, sit: [1.40, 15.59, 1.60] },
  'ember pumice': { r: 0 },
  'doze pillows': { r: 6.4, sit: [-2.6, 10.78, -0.6] },
  'doze gate': { r: 2.2, line: [[-9, 0], [9, 0]], sit: [-1.40, 11.99, -0.00], feet: 1.95 },
  'doze isle': { r: 7.0 },
  'doze cradle': { r: 5.0, lamps: [[5.59, 8.89, -0.00]] },
  'doze sleeper': { r: 4.6, line: [[-3.4, 0], [0, 0], [3.4, 0]], sit: [0.04, 12.34, 3.11] },
  'doze lily': { r: 0 },
  'doze stack': { r: 4.7, line: [[0, 0], [2.3, 0.8]], sit: [0.00, 10.15, -0.10] },
  'frost post': { r: 2.7 },
  'frost skerry': { r: 3.6, line: [[2, -1], [-3.6, -1.8], [5, 1.2], [2.8, -4.2], [-0.6, 3.4], [-1.2, 6.4], [5.4, 4.6]], sit: [3.60, 8.72, -1.40] }
};
const seaPlace = (name, seed, far) => {
  const P = SEA_PLACES[name],
    o = P && bakedSea(name, seed, far, P);
  if (o && P.feet && !far) feetOn(o.mesh, P.line, P.feet);
  return o;
};
// foam round each foot of something that stands on more than one. L: [[x, z], ...] in its own metres, r: how thick a foot is
function feetOn(m, L, r) {
  const w = { h: [-1, 1], r: [0, 1].map(() => Array(SKIRT.n).fill(r)) },
    F = L.map(p => {
      const o = new THREE.Object3D();
      o.position.set(p[0], 0, p[1]);
      o._skirt = { w, k: 0.8 };
      m.add(o);
      return o;
    });
  m.onBeforeRender = () => F.forEach(o => SKIRT.seen.add(o));
  return m;
}
// ---------- many of a kind ----------
// The game keeps moving separate objects about; just before a picture is made the ones that are there are written into one instanced mesh.
const CROWD = { L: {}, one: false, far: { 'on nest': 260, 'on mark': 260, 'on ring': 260, 'on seal': 260, 'on oar': 260 } }; // (one: loose meshes after all, for the photo studio in tests/; far: to where a kind is drawn, 420 m unless it says otherwise)
function bakedCrowd(name, col) {
  const g = bakedDye(name, col);
  if (!g) return null;
  if (CROWD.one) return Object.assign(skirtOn(new THREE.Mesh(g, BLIGHT.mat()), name), { _name: name });
  const k = name + (col || ''),
    c = CROWD.L[k] || (CROWD.L[k] = { S: new Set(), m: null, n: 0, g, far: CROWD.far[name] || (/^(rock|berg) /.test(name) ? 1500 : 420) }),
    o = new THREE.Object3D();
  o._crowd = c;
  o._name = name;
  o._new = true;
  c.S.add(o);
  if (c.S.size > c.n) {
    // (room for more)
    if (c.m) scene.remove(c.m), c.m.dispose();
    c.n = Math.max(8, c.n * 2);
    c.m = new THREE.InstancedMesh(g, BLIGHT.mat(false, false, false, true), c.n);
    c.m.frustumCulled = false;
    c.m.count = 0;
    scene.add(c.m);
  }
  return BAKED[name].w ? skirtOn(o, name) : o;
}
scene.onBeforeRender = () => {
  for (const k in CROWD.L) {
    const { S, m, far } = CROWD.L[k];
    let n = 0;
    for (const o of S) {
      let p = o;
      while (p && p.visible && p !== scene) p = p.parent;
      if (p !== scene) {
        if (!o.parent && !o._new) S.delete(o); // (thrown away)
        continue;
      }
      o._new = false;
      const e = o.matrixWorld.elements,
        v = camera.matrixWorld.elements,
        dx = e[12] - v[12],
        dz = e[14] - v[14],
        d = Math.hypot(dx, dz);
      if (d > far || dx * v[8] + dz * v[10] > 12) continue; // (too far to see, or behind you)
      m.setMatrixAt(n++, o.matrixWorld);
      if (o._skirt && d < 110) SKIRT.seen.add(o);
    }
    m.count = n;
    m.visible = n > 0;
    m.instanceMatrix.needsUpdate = true;
  }
};
// =====================================================================
//  SKIRT: where a thing stands in the sea. A dark wet line close to it, and torn foam that comes and goes with every wave, following
//  the outline of the thing (measured by Blender at a few heights of the water) and the shape of the waves. The nearest ten things that
//  were in the last picture share one mesh: one drawing command for all of them.
//    skirtOn(mesh, name, k)    this mesh gets one (k: how wild the foam is, 1 = ordinary)
// =====================================================================
// (soft: what lies in the water without a care makes hardly a ripple)
const SKIRT = { soft: { otters: 0.3, turtle: 0.4, duck: 0.35, pillow: 0.45, bed: 0.55, hatboat: 0.5, 'kraken head': 2.2 }, seen: new Set(), N: 10, n: 36, m: null, col: { value: new THREE.Color(0.86, 0.91, 0.92) } };
function skirtOn(m, name, k) {
  const w = BAKED[name] && BAKED[name].w;
  if (!w) return m;
  m._skirt = { w, k: k || SKIRT.soft[name] || 1 };
  const old = m.onBeforeRender;
  m.onBeforeRender = function () {
    SKIRT.seen.add(m); // (drawn in this picture, so it is near and not behind you)
    return old.apply(this, arguments);
  };
  return m;
}
function skirtMake() {
  const { N, n } = SKIRT,
    V = N * n * 3,
    g = new THREE.BufferGeometry(),
    I = [];
  for (let q = 0; q < N; q++)
    for (let k = 0; k < n; k++)
      for (const r of [0, 1]) {
        const a = (q * n + k) * 3 + r,
          b = (q * n + ((k + 1) % n)) * 3 + r;
        I.push(a, b, a + 1, b, b + 1, a + 1);
      }
  g.setIndex(I);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(V * 3), 3).setUsage(THREE.DynamicDrawUsage)); // out (0 at the thing, 1 at the edge), how high the water stands, strength
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.userData.noPoly = true;
  m.onBeforeCompile = sh => {
    sh.uniforms.uWvT = SU.uWv;
    sh.uniforms.uTr = SU.uT;
    sh.uniforms.uSkC = SKIRT.col;
    sh.vertexShader = 'attribute vec3 aS; varying vec3 vS; varying vec2 vSw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS=aS; vSw=position.xz;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n { float d=max(1.0,-mvPosition.z); vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.0-min(0.4,0.12+d*0.006)/d),1.0); gl_Position.z=q.z/q.w*gl_Position.w; }') // a little nearer for the depth test only: the drawn sea is coarser than the waves;
    sh.fragmentShader =
      'uniform sampler2D uWvT; uniform float uTr; uniform vec3 uSkC; varying vec3 vS; varying vec2 vSw;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  { float g=0.6*texture2D(uWvT,vSw*0.16+uTr*vec2(0.012,0.017)).b+0.4*texture2D(uWvT,vSw.yx*0.37-uTr*0.02+0.3).b;
    float o=vS.x+(g-0.5)*0.55, reach=0.34+0.36*vS.y, e=fwidth(o)+0.02;                       // a wave that climbs throws the foam further out
    float g2=texture2D(uWvT,vSw*0.9+uTr*vec2(-0.03,0.02)).b;
    float foam=1.0-smoothstep(reach-e,reach+e,o); foam*=smoothstep(0.52,0.56,g+0.34*(1.0-vS.x)*(0.5+0.6*vS.y)-0.10*g2);
    float lip=(0.02+0.42*g2+0.06*vS.y);                             // and always a thin torn lip, also in a calm patch
    foam=max(foam,1.0-smoothstep(lip-fwidth(vS.x)-0.01,lip+fwidth(vS.x)+0.01,vS.x));
    float lace=(1.0-smoothstep(0.55,0.98,o))*smoothstep(0.60,0.63,g)*step(reach,o)*0.8;       // flakes that have come loose
    float wet=(1.0-smoothstep(0.0,0.85,vS.x))*0.46;
    float f=max(foam,lace); vec3 c=mix(vec3(0.02,0.07,0.12),uSkC,f);
    diffuseColor=vec4(c,max(f*(0.62+0.26*g2+0.1*max(0.0,vS.y)),wet)*vS.z); if(diffuseColor.a<0.01) discard; }`
      );
  };
  m.customProgramCacheKey = () => 'skirt';
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 2;
  o.visible = false;
  scene.add(o);
  return (SKIRT.m = o);
}
const _skV = new THREE.Vector3(),
  _skC = new THREE.Color(),
  _skW = new THREE.Color(1, 1, 1);
function skirtTick(dt) {
  const M = SKIRT.m || skirtMake(),
    { N, n } = SKIRT,
    L = [];
  for (const m of SKIRT.seen) {
    _skV.setFromMatrixPosition(m.matrixWorld);
    const d = Math.hypot(_skV.x - B.x, _skV.z - B.z);
    if (d < 95) L.push([d, m]);
  }
  SKIRT.seen.clear();
  L.sort((a, b) => a[0] - b[0]);
  const P = M.geometry.attributes.position.array,
    S = M.geometry.attributes.aS.array,
    c = Math.min(N, L.length);
  for (let q = 0; q < c; q++) {
    const m = L[q][1],
      e = m.matrixWorld.elements,
      { w, k } = m._skirt,
      s = Math.hypot(e[0], e[1], e[2]),
      yaw = Math.atan2(e[8], e[10]),
      str = Math.min(1, (95 - L[q][0]) / 25),
      hold = m._skirt,
      y0 = seaYq(e[12], e[14]);
    // is the water climbing up it, or falling away?
    const lv = (y0 - e[13]) / s;
    hold.v = (hold.v || 0) + (Math.max(-1, Math.min(1, ((lv - (hold.l === undefined ? lv : hold.l)) / Math.max(dt, 0.008)) * 1.6)) - (hold.v || 0)) * Math.min(1, dt * 4);
    hold.l = lv;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        x = Math.sin(a + yaw),
        z = Math.cos(a + yaw);
      let r = w.r[0][i] * s;
      // the outline at the height the water really has here
      const y1 = seaYq(e[12] + x * r, e[14] + z * r),
        h = (y1 - e[13]) / s,
        H = w.h;
      let j = 0;
      while (j < H.length - 2 && h > H[j + 1]) j++;
      const f = Math.max(0, Math.min(1, (h - H[j]) / (H[j + 1] - H[j])));
      r = (w.r[j][i] + (w.r[j + 1][i] - w.r[j][i]) * f) * s;
      const wide = (0.7 + 0.15 * Math.min(3, r)) * k;
      for (let t = 0; t < 3; t++) {
        const v = ((q * n + i) * 3 + t) * 3,
          R = t === 0 ? r * 0.86 : r + wide * (t === 1 ? 0.45 : 1.25),
          px = e[12] + x * R,
          pz = e[14] + z * R;
        P[v] = px;
        P[v + 1] = (t === 0 ? y1 : seaYq(px, pz)) + 0.05;
        P[v + 2] = pz;
        S[v] = t === 0 ? 0 : t === 1 ? 0.36 : 1;
        S[v + 1] = hold.v;
        S[v + 2] = str;
      }
    }
  }
  // (foam has the colour of the light that falls on it)
  const q = Math.min(1, 0.3 + 0.32 * sunL.intensity);
  SKIRT.col.value.setRGB(0.80, 0.88, 0.90).multiply(_skC.copy(sunL.color).lerp(_skW, 0.45)).multiplyScalar(q);
  M.visible = c > 0;
  M.geometry.setDrawRange(0, c * n * 12);
  M.geometry.attributes.position.needsUpdate = M.geometry.attributes.aS.needsUpdate = true;
}
SKIRT.tick = skirtTick;
// ---------- to judge them: old and new next to each other on the water, off the bow. Again: gone ----------
const BAKE_SHOW = { L: [] };
function bakedShow(stage) {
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
    // (a small thing, drawn bigger to look at)
    big = (f, s) => () => {
      const m = f(),
        g = new THREE.Group();
      m.scale.multiplyScalar(s);
      m.visible = true;
      g.add(m);
      return g;
    },
    keep = s => big(() => bakedMesh('keep ' + s) || prop(150, KEEP_MESH[s]), 1.7),
    kinds = {
      1: [
        [() => bakedLOD('bell buoy', 90) || prop(8, K => pBuoy(K, { col: PROP_C.red, top: 'bell' })), 1.1],
        ...[0.1, 0.5, 0.95].map(a => [() => propHulk(a), 1.1]), [() => propHulk(0.3, null, true), 1.1],
        ...[0, 1, 2].map(k => [() => ((BAKE.pick = k), gdRock(0, 0, 1.4)), 0]), [arm, 0]
      ],
      2: [
        [() => crsBody(), 0.6], [() => regBuoy('#2f5f8a', true), 0.6], [() => postMake(), 0.6], [() => markSpar(), 0.6],
        ...['murk', 'witch', 'drown', 'ember', 'frost'].map(s => [() => taskMesh(s).children[0], 0.5]), [() => taskMesh('ember', 1).children[0], 0.5],
        ...['crate', 'barrel', 'strong'].map((k, i) => [big(() => propCargo(i, k), 1), 0.7]),
        [big(() => propBottle(0.62), 1.6), 0.5], [big(propJug, 1), 0.5], [big(propLog, 1), 1.2], [big(propKelp, 1), 0.4], [big(() => propFloat(), 1.6), 0.5], [big(propBundle, 2), 0.5],
        [() => propSandbar(4), 0.5], [() => propDeck(), 0.5], [() => propReef([{ x: 0, z: 0 }]), 0.5],
        ...Object.keys(KEEP).map(s => [keep(s), 2.6])
      ],
      3: [
        ...[['sloop', '#2f5a8a', '#eadfc4'], ['smack', '#8a3a2a', '#c98a5a'], ['cutter', '#e9eef0', '#2f5f8a'], ['cog', '#7a4a2a', '#efe2c4'], ['lugger', '#3a3638', '#6a5048']].map(q => [() => propBoat(...q), 1.9]),
        ...[propFisher, propFerry, propBarge, propWreck].map(f => [f, 1.9]), [flagShip, 1.9], [galleonShip, 1.9]
      ],
      5: [
        ...['seal', 'otters', 'turtle', 'duck', 'cat', 'hatboat', 'broom', 'diver', 'blind', 'islet', 'tub', 'smith', 'lizard', 'fisher', 'penguin', 'bear', 'adrift', 'heron'].map(k => [big(() => LILM[k](), 1.4), 2.9]),
        [big(() => LILM.toad(0), 1.8), 2.9], ...['puffin', 'gull', 'crow'].map(k => [big(() => LILM.perch(k), 2.4), 2.9]), [big(cormorant, 1), 2.9], [() => dolphinMake(), 1.9], [() => whaleMake(0.6), 1.9]
      ],
      6: [
        ...Object.keys(CAST_DEF).map(k => [big(() => castFigure(k), 1.8), 0]),
        ...[3, 11, 19].map(k => [big(() => { const F = { p: [], c: [], l: [] }, q = rng(k); for (let i = 0; i < 3; i++) folkInto(F, (i - 1) * 1.3, 0, 0, Math.PI, null, q, i === 2 ? 0.7 : 1); return folkMesh(F); }, 1.8), 0])
      ]
    },
    L = kinds[stage || 2],
    off = BAKE.off,
    f = [-Math.sin(B.h), -Math.cos(B.h)],
    r = [Math.cos(B.h), -Math.sin(B.h)];
  L.forEach(([make, turn], i) => {
    for (const n of [0, 1]) {
      BAKE.off = !n;
      const g = make(),
        a = 26 + i * (stage === 1 ? 20 : stage === 3 ? 24 : 14),
        s = (n ? 1 : -1) * (stage === 1 ? 6 : stage === 3 ? (i > 8 ? 16 : 8) : 4);
      g.position.set(B.x + f[0] * a + r[0] * s, 0, B.z + f[1] * a + r[1] * s);
      g.rotation.y = B.h + turn;
      g.visible = true;
      scene.add(g);
      BAKE_SHOW.L.push({ g, y: g.userData.y || 0 });
    }
  });
  BAKE.off = off;
  BAKE.pick = null;
}
