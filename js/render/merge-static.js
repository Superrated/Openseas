// =====================================================================
//  STILL ISLANDS ARE CHEAP ISLANDS
//  When an island is built, everything on it that never moves is
//   - merged: all still pieces that share a material become one mesh (hundreds of draw calls become a few)
//   - frozen: their positions are worked out once, instead of every frame
//  Anything that moves or changes is left alone: the island's animations (sails, beams, trees, falls,
//  critters, lava, foam), the parts that hide when you sail inside (cover), people and their bones.
// =====================================================================
// a big mesh in squares: they share its points, each square draws only its own triangles, so whatever is behind you or
// far off isn't drawn. In each square the big triangles come first and the tiny ones last, so from a distance the tail
// (window frames, lamp hooks: less than a dot on the screen) is left off: cellFar. Gives back the pieces (or nothing, when the mesh is too small to be worth it)
// (longest edge: half a metre and up, 0.35, 0.2, the rest)
function cellFar(c, d) {
  const b = c.userData.fine[d > 320 ? 0 : d > 190 ? 1 : d > 100 ? 2 : 3];
  if (c.geometry.drawRange.count !== b) c.geometry.drawRange.count = b;
}
function* meshCells(m, size, min) {
  const g = m.geometry,
    P = g.attributes.position.array,
    I = g.index && g.index.array,
    n = (I ? I.length : P.length / 3) / 3;
  if (n < (min || 9000)) return null;
  const ids = new Map(),
    of = new Uint16Array(n),
    fi = new Uint8Array(n),
    L = [];
  let tS = performance.now();
  const late = () => performance.now() - tS > 2;
  for (let t = 0; t < n; t++) {
    if ((t & 1023) === 0 && late()) {
      yield 'cells 1';
      tS = performance.now();
    }
    const a = (I ? I[t * 3] : t * 3) * 3,
      cx = Math.floor(P[a] / size),
      cz = Math.floor(P[a + 2] / size),
      k = (cx + 500) * 1000 + cz + 500;
    let c = ids.get(k);
    if (c === undefined) {
      ids.set(k, (c = L.length));
      L.push({ n: 0, b: [0, 0, 0, 0], x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9 });
    }
    of[t] = c;
    const q = L[c];
    q.n++;
    let e2 = 0;
    for (let j = 0; j < 3; j++) {
      const v = (I ? I[t * 3 + j] : t * 3 + j) * 3,
        w = (I ? I[t * 3 + ((j + 1) % 3)] : t * 3 + ((j + 1) % 3)) * 3,
        dx = P[v] - P[w],
        dy = P[v + 1] - P[w + 1],
        dz = P[v + 2] - P[w + 2];
      e2 = Math.max(e2, dx * dx + dy * dy + dz * dz);
    }
    q.b[(fi[t] = e2 >= 0.25 ? 0 : e2 >= 0.1225 ? 1 : e2 >= 0.04 ? 2 : 3)]++;
    for (let j = 0; j < 3; j++) {
      const v = (I ? I[t * 3 + j] : t * 3 + j) * 3,
        x = P[v],
        y = P[v + 1],
        z = P[v + 2];
      if (x < q.x0) q.x0 = x;
      if (x > q.x1) q.x1 = x;
      if (y < q.y0) q.y0 = y;
      if (y > q.y1) q.y1 = y;
      if (z < q.z0) q.z0 = z;
      if (z > q.z1) q.z1 = z;
    }
  }
  if (L.length < 2) return null;
  let s = 0;
  for (const q of L) {
    q.st = s;
    q.at = q.b.map(k => ((s += k * 3), s - k * 3));
    q.fine = q.at.map((a, k) => a + q.b[k] * 3 - q.st);
  }
  const J = new Uint32Array(n * 3);
  for (let t = 0; t < n; t++) {
    if ((t & 1023) === 0 && late()) {
      yield 'cells 2';
      tS = performance.now();
    }
    const q = L[of[t]];
    for (let j = 0; j < 3; j++) J[q.at[fi[t]]++] = I ? I[t * 3 + j] : t * 3 + j;
  }
  const ix = new THREE.BufferAttribute(J, 1);
  return L.map(q => {
    const h = new THREE.BufferGeometry();
    for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
    h.setIndex(ix);
    h.setDrawRange(q.st, q.n * 3);
    h.boundingBox = new THREE.Box3(new THREE.Vector3(q.x0, q.y0, q.z0), new THREE.Vector3(q.x1, q.y1, q.z1));
    h.boundingSphere = h.boundingBox.getBoundingSphere(new THREE.Sphere());
    const c = new THREE.Mesh(h, m.material);
    c.name = m.name;
    c.renderOrder = m.renderOrder;
    c.castShadow = m.castShadow;
    c.receiveShadow = m.receiveShadow;
    c.userData.fine = q.fine;
    c.userData.mid = [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2];
    return c;
  });
}
// done a piece at a time (one material group per step), so a big island never stops the boat for a frame
function labFreeze(L) {
  const g = labFreezeGen(L);
  let r;
  while (!(r = g.next()).done);
  return r.value;
}
function* labFreezeGen(L) {
  if (L.merged !== undefined) return L.merged; // (never twice: the squares share their points, merged again each would bring all of them)
  const root = L.root,
    keep = new Set();
  const keepAll = o => o && o.isObject3D && o.traverse(c => keep.add(c));
  const scan = (v, depth) => {
    if (!v || depth > 2) return;
    if (v.isObject3D) return keepAll(v);
    if (Array.isArray(v)) return v.forEach(x => scan(x, depth + 1));
    if (typeof v === 'object' && !v.isMaterial && !v.isBufferGeometry)
      Object.values(v).forEach(x => scan(x, depth + 1));
  };
  // whatever the island hands out a reference to may be moved by someone: keep it as it is
  for (const [k, v] of Object.entries(L)) if (k !== 'root') scan(v, 0);
  root.traverse(m => {
    if (m.userData && (m.userData.cover || m.userData.anim || m.userData.keep)) keepAll(m);
    if (m.isSkinnedMesh || m.isBone || m.isPoints || m.isLine || m.isSprite || m.isLight) keepAll(m);
  });
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(),
    rel = new THREE.Matrix4(),
    nrm = new THREE.Matrix3();
  // materials someone may change later (the island's animations hold them): never shared out
  const liveMat = new Set();
  const scanMat = (v, depth) => {
    if (!v || depth > 2) return;
    if (v.isMaterial) return liveMat.add(v);
    if (v.isObject3D)
      return v.traverse(o => o.material && [].concat(o.material).forEach(m => liveMat.add(m)));
    if (Array.isArray(v)) return v.forEach(x => scanMat(x, depth + 1));
    if (typeof v === 'object' && !v.isBufferGeometry) Object.values(v).forEach(x => scanMat(x, depth + 1));
  };
  scanMat(L.anim, 0);
  yield 'freeze 1';
  // two materials that look the same are the same: the builder makes a fresh one for every piece
  const look = M => {
    if (liveMat.has(M)) return M.uuid;
    const c = x => (x && x.isColor ? x.getHexString() : '');
    return [
      M.type,
      c(M.color),
      c(M.emissive),
      M.vertexColors,
      M.transparent,
      M.opacity,
      M.side,
      M.flatShading,
      M.fog,
      M.depthWrite,
      M.depthTest,
      M.blending,
      M.alphaTest,
      M.userData.cut ? 'land' : '',
      M.userData.rock ? 'rock' : '',
      M.map ? M.map.uuid : '',
      M.gradientMap ? M.gradientMap.uuid : '',
      M.polygonOffset,
      M.polygonOffsetFactor,
      M.wireframe
    ].join('|');
  };
  yield 'freeze 2';
  // gather still meshes by how their material looks and by the kind of data they carry
  const groups = new Map(),
    meshes = [];
  root.traverse(m => {
    if (m.isMesh) meshes.push(m);
  });
  yield 'freeze 3';
  let seen = 0;
  for (const m of meshes) {
    if (++seen % 400 === 0) yield 'freeze 4';
    if (keep.has(m) || Array.isArray(m.material) || m.morphTargetInfluences || m.isInstancedMesh) continue;
    let hid = false;
    for (let p = m; p && p !== root; p = p.parent) if (!p.visible) hid = true;
    if (hid) continue;
    const g = m.geometry;
    if (!g || !g.attributes.position || g.groups.length > 1) continue;
    const sig =
      look(m.material) +
      '|' +
      Object.keys(g.attributes).sort().join(',') +
      '|' +
      (g.index ? 'i' : 'n') +
      '|' +
      m.renderOrder;
    if (!groups.has(sig)) groups.set(sig, []);
    groups.get(sig).push(m);
  }
  yield 'freeze 5';
  let merged = 0;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const first = list[0],
      names = Object.keys(first.geometry.attributes),
      indexed = !!first.geometry.index;
    let nv = 0,
      ni = 0;
    for (const m of list) {
      nv += m.geometry.attributes.position.count;
      if (indexed) ni += m.geometry.index.count;
    }
    if (nv > 65000 * 8 || !(first.geometry.attributes.position.array instanceof Float32Array)) continue;
    if (
      names.some(
        n => n !== 'position' && n !== 'normal' && n !== 'uv' && n !== 'color' && n !== 'uv1' && n !== 'uv2' && n !== 'aSh' && n !== 'aE'
      )
    )
      continue; // (tangents and the like would need turning too)
    const out = new THREE.BufferGeometry(),
      arrs = {};
    for (const n of names) {
      const a = first.geometry.attributes[n];
      arrs[n] = { a: new a.array.constructor(nv * a.itemSize), size: a.itemSize, norm: a.normalized };
    }
    const idx = indexed ? new Uint32Array(ni) : null;
    let vo = 0,
      io = 0;
    // (by the clock, not by size: every couple of milliseconds it hands the frame back, even halfway through
    //  one huge piece like the ground, so merging never costs a long frame on a slow phone)
    let tS = performance.now();
    const late = () => performance.now() - tS > 2;
    const bmin = [1e9, 1e9, 1e9],
      bmax = [-1e9, -1e9, -1e9];
    for (const m of list) {
      if (late()) {
        yield 'freeze 6';
        tS = performance.now();
      }
      rel.multiplyMatrices(inv, m.matrixWorld);
      const g = m.geometry,
        c = g.attributes.position.count;
      for (const n of names) {
        const src = g.attributes[n];
        if (!src || src.isInterleavedBufferAttribute || src.itemSize !== arrs[n].size)
          throw new Error('mismatched attribute ' + n);
        arrs[n].a.set(src.array.subarray(0, c * src.itemSize), vo * src.itemSize);
      }
      const P = arrs.position.a,
        e = rel.elements;
      if (arrs.normal) nrm.getNormalMatrix(rel);
      const N = arrs.normal ? arrs.normal.a : null,
        f = nrm.elements;
      // moved into place a slice at a time
      for (let s0 = vo; s0 < vo + c; s0 += 3000) {
        const s1 = Math.min(vo + c, s0 + 3000);
        for (let k = s0 * 3, k1 = s1 * 3; k < k1; k += 3) {
          const x = P[k],
            y = P[k + 1],
            z = P[k + 2];
          const X = e[0] * x + e[4] * y + e[8] * z + e[12],
            Y = e[1] * x + e[5] * y + e[9] * z + e[13],
            Z = e[2] * x + e[6] * y + e[10] * z + e[14];
          P[k] = X;
          P[k + 1] = Y;
          P[k + 2] = Z;
          if (X < bmin[0]) bmin[0] = X;
          if (X > bmax[0]) bmax[0] = X;
          if (Y < bmin[1]) bmin[1] = Y;
          if (Y > bmax[1]) bmax[1] = Y;
          if (Z < bmin[2]) bmin[2] = Z;
          if (Z > bmax[2]) bmax[2] = Z;
        }
        if (N)
          for (let k = s0 * 3, k1 = s1 * 3; k < k1; k += 3) {
            const x = N[k],
              y = N[k + 1],
              z = N[k + 2];
            const a = f[0] * x + f[3] * y + f[6] * z,
              b = f[1] * x + f[4] * y + f[7] * z,
              d = f[2] * x + f[5] * y + f[8] * z;
            const q = x * x + y * y + z * z;
            const l = (Math.sqrt(a * a + b * b + d * d) || 1) * (q > 2.2 ? 0.5 : q < 0.5 ? 2 : 1); // (two long: made in Blender, half as long: soft ground. islands/geo-kit.js)
            N[k] = a / l;
            N[k + 1] = b / l;
            N[k + 2] = d / l;
          }
        if (late()) {
          yield 'freeze 6';
          tS = performance.now();
        }
      }
      if (indexed) {
        const I = g.index.array;
        for (let k0 = 0; k0 < I.length; k0 += 12000) {
          const k1 = Math.min(I.length, k0 + 12000);
          for (let k = k0; k < k1; k++) idx[io + k] = I[k] + vo;
          if (late()) {
            yield 'freeze 6';
            tS = performance.now();
          }
        }
        io += I.length;
      }
      vo += c;
    }
    for (const n of names)
      out.setAttribute(n, new THREE.BufferAttribute(arrs[n].a, arrs[n].size, arrs[n].norm));
    if (idx) out.setIndex(new THREE.BufferAttribute(idx, 1));
    // (the bounds were gathered while moving the points: no second pass over a huge mesh)
    out.boundingBox = new THREE.Box3(new THREE.Vector3(bmin[0], bmin[1], bmin[2]), new THREE.Vector3(bmax[0], bmax[1], bmax[2]));
    out.boundingSphere = out.boundingBox.getBoundingSphere(new THREE.Sphere());
    yield 'freeze 6b';
    const mm = new THREE.Mesh(out, first.material);
    mm.renderOrder = first.renderOrder;
    mm.name = 'merged';
    const bits = first.material.transparent ? null : yield* meshCells(mm, first.material.userData.rock ? 130 : 55); // (cliffs in big pieces: fewer drawing commands)
    for (const b of bits || [mm]) root.add(b);
    // take the pieces out in one go per parent (one by one is slow when a parent holds thousands)
    const byP = new Map();
    for (const m of list) {
      if (!byP.has(m.parent)) byP.set(m.parent, new Set());
      byP.get(m.parent).add(m);
    }
    for (const [par, S] of byP) {
      par.children = par.children.filter(c => !S.has(c));
      for (const c of S) {
        c.parent = null;
        c.dispatchEvent({ type: 'removed' });
      }
    }
    merged += list.length;
    yield 'freeze 7';
  }
  yield 'freeze 8';
  // freeze what is left that never moves
  root.traverse(o => {
    if (o === root || keep.has(o)) return;
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });
  L.merged = merged;
  return merged;
}
