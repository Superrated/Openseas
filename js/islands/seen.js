// =====================================================================
//  WHAT IS NEVER SEEN IS NOT DRAWN: the foot of a house inside the hill, the inside of a tower, the back of a wall.
//  tools/seen looked at every island from thousands of places where a boat or a camera can be, and wrote down for each triangle
//  what of it ever shows (seen-baked.js): nothing, its front, its back, both. While an island is built this takes out the first kind,
//  and marks the fronts, so that the land shader (render/land.js) can leave out their backs. The picture stays the same.
//  An island that has changed since no longer matches its list: then it is simply drawn whole, as before. (node tests/seen.js tells
//  which ones; tools/seen/bake.sh makes the lists again, a few minutes.)
// =====================================================================
const SEEN = { off: /[?&]allland\b/.test(location.search), probe: null, miss: [] };
// the big still pieces of land, in the order they were made (nothing that moves, or that only shows close by)
function seenList(root, L, list) {
  const no = new Set();
  const scan = (v, d) => {
    if (!v || d > 2) return;
    if (v.isObject3D) return v.traverse(c => no.add(c));
    if (Array.isArray(v)) return v.forEach(x => scan(x, d + 1));
    if (typeof v === 'object' && !v.isMaterial && !v.isBufferGeometry) Object.values(v).forEach(x => scan(x, d + 1));
  };
  for (const k in L) if (k !== 'root') scan(L[k], 0);
  root.traverse(m => {
    const u = m.userData || {};
    if (u.cover || u.anim || u.keep || u.near || u.critter) m.traverse(c => no.add(c));
  });
  return list.filter(m => !no.has(m) && !m.geometry.index && m.geometry.attributes.position.count >= 3000);
}
// one in a thousand of its numbers, in quarters of a metre (two letters each): enough to know that everything still stands where it stood
const seenMark = P => {
  let s = '';
  for (let i = 0; i < P.length; i += 997) {
    const v = Math.max(0, Math.min(4095, Math.round(P[i] * 4) + 2048));
    s += String.fromCharCode(48 + (v >> 6), 48 + (v & 63));
  }
  return s;
};
// the same pieces in the same places? (an edge made a little thinner is no reason to look again; a house that moved is)
function seenSame(g, n, mark) {
  const P = g.attributes.position.array;
  if (P.length !== n * 9) return false;
  let off = 0,
    k = 0;
  for (let i = 0; i < P.length; i += 997, k += 2) {
    const d = Math.abs(P[i] * 4 + 2048 - (((mark.charCodeAt(k) - 48) << 6) | (mark.charCodeAt(k + 1) - 48)));
    if (d > 8) return false; // (two metres)
    if (d > 2.6) off++;
  }
  return off <= k * 0.01;
}
// the list: runs of the same answer. Each run is one or more bytes: 2 bits the answer, 5 bits of the length, 1 bit "more follows"
function* seenRead(b64, n) {
  const s = atob(b64),
    A = new Uint8Array(n);
  let t = 0,
    i = 0,
    t0 = performance.now();
  while (i < s.length) {
    let b = s.charCodeAt(i++),
      len = (b >> 2) & 31,
      sh = 5;
    const v = b & 3;
    while (b & 128) {
      b = s.charCodeAt(i++);
      len += (b & 127) << sh;
      sh += 7;
    }
    A.fill(v, t, (t += len + 1));
    if ((i & 1023) < 3 && performance.now() - t0 > 2) {
      yield 'seen 1';
      t0 = performance.now();
    }
  }
  return A;
}
function* landSeen(root, L, list, o) {
  if (!o || SEEN.off) return;
  const Q = seenList(root, L, list);
  if (SEEN.probe) return void SEEN.probe(o, Q);
  const D = typeof SEEN_BAKED === 'undefined' ? null : SEEN_BAKED[o.name];
  if (!D || D.n.length !== Q.length || Q.some((m, k) => !seenSame(m.geometry, D.n[k], D.m[k]))) {
    SEEN.miss.push(o.name);
    return;
  }
  const A = yield* seenRead(D.d, D.n.reduce((a, b) => a + b, 0));
  let at = 0,
    t0 = performance.now();
  for (const m of Q) {
    const g = m.geometry,
      n = g.attributes.position.count / 3;
    let k = 0;
    for (let t = 0; t < n; t++) if (A[at + t]) k++;
    const h = new THREE.BufferGeometry(),
      names = Object.keys(g.attributes);
    for (const nm of names) {
      const a = g.attributes[nm],
        s = a.itemSize,
        w = s * 3,
        S = a.array,
        O = new S.constructor(k * w),
        sh = nm === 'aSh',
        nr = nm === 'normal';
      let p = 0;
      for (let t = 0; t < n; t++) {
        const v = A[at + t];
        if (!v) continue;
        const q = t * w;
        for (let j = 0; j < w; j++) O[p + j] = S[q + j];
        if (v === 2) {
          // (wound the wrong way round: only its back shows, so that becomes the front)
          for (let j = 0; j < s; j++) {
            const x = O[p + s + j];
            O[p + s + j] = O[p + 2 * s + j];
            O[p + 2 * s + j] = x;
          }
          if (nr) for (let j = 0; j < 9; j++) O[p + j] = -O[p + j];
        }
        // (the last bit of the shade says: its back is never seen)
        if (sh) for (let j = 3; j < 12; j += 4) O[p + j] = (O[p + j] & 254) | (v === 3 ? 0 : 1);
        p += w;
        if ((t & 2047) === 0 && performance.now() - t0 > 2) {
          yield 'seen 2';
          t0 = performance.now();
        }
      }
      h.setAttribute(nm, new THREE.BufferAttribute(O, s, a.normalized));
    }
    h.boundingBox = g.boundingBox;
    h.boundingSphere = g.boundingSphere;
    g.dispose();
    m.geometry = h;
    at += n;
  }
}
