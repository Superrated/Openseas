// =====================================================================
//  THE PROP KIT: everything you meet at sea, cut from the same timber as the captain's boat.
//  House rules (HANDOFF.md has them in words):
//    - built with facetKit (boat-build.js): big flat facets, planed edges, everything a little too thick; no plain boxes, no smooth balls
//    - colours only from PROP_C; every facet a hair lighter or darker by itself
//    - ONE mesh per thing (what moves by itself is the only exception), drawn with BLIGHT.mat(): live sun, lantern light, night
//    - one small detail that tells a story: a patch, a net, a lamp, a bird
//  prop(seed, (K, C) => { ... })   makes the mesh          placed(K, {x, y, z, ry, rx, rz, s}, () => { ... })   the same, moved
//  parts:  pBarrel pCrate pSailor pBuoy pRock pHull pPost pRag pChest
// =====================================================================
const PROP_C = Object.assign({}, BOAT_C, {
  red: '#c0432f', redD: '#97321f', white: '#efe7da', whiteD: '#d3c8b4', blue: '#2f5f8a', blueD: '#264a6c', teal: '#2f7a78', green: '#5d7a45', ochre: '#d99a3a',
  stone: '#8f887b', stoneD: '#6c665c', stoneL: '#b0a898', wet: '#4a4742', moss: '#74883f', slate: '#4f5866',
  ice: '#e4f1f6', iceD: '#a9cfdd', iceDD: '#7fb2c6', bone: '#e6dcc6', boneD: '#c3b596',
  black: '#2c2a2e', blackD: '#1f1d21', sail: '#eadfc4', sailD: '#d3c39c', skin: '#e0aa82', straw: '#e3c25a', glass: '#4f8f66', paper: '#f1e6c6'
});
const pHex = c => (typeof c === 'number' ? '#' + new THREE.Color(c).getHexString() : c);
const pShade = (c, k) => '#' + new THREE.Color(pHex(c)).multiplyScalar(k).getHexString();
function prop(seed, f) {
  const K = facetKit(seed);
  f(K, PROP_C);
  return K.mesh(BLIGHT.mat());
}
// whatever f builds is moved as one piece
function placed(K, o, f) {
  const i0 = K.D.p.length;
  f();
  const m = new THREE.Matrix4().compose(new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(1, 1, 1).multiplyScalar(o.s || 1)),
    v = new THREE.Vector3(),
    P = K.D.p;
  for (let i = i0; i < P.length; i += 3) {
    v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
    P[i] = v.x;
    P[i + 1] = v.y;
    P[i + 2] = v.z;
  }
  for (const q of K.D.soft || [])
    if (q[0] * 3 >= i0) v.set(q[1], q[2], q[3]).transformDirection(m), (q[1] = v.x * 2), (q[2] = v.y * 2), (q[3] = v.z * 2);
}
// a carved thing up close, a plain one from d metres on (three swaps them by itself)
function propLOD(near, far, d) {
  const L = new THREE.LOD();
  L.addLevel(near, 0);
  L.addLevel(far, d, 0.08);
  return L;
}
// the plain ones: a boat of some eighty facets, with the same colours and the same outline
function farBoat(K, o) {
  const L = o.L || 6.4, b = o.b || 1.1, h = pHex(o.hull), r = [];
  for (const [u, w, y] of [[0, 0.06, 1.25], [0.18, 0.62, 1.0], [0.5, 1, 0.78], [1, 0.76, 0.86]]) r.push([[-w * b, y], [-w * b * 0.75, 0.1], [0, -0.4], [w * b * 0.75, 0.1], [w * b, y]].map(q => [q[0], q[1], -L / 2 + L * u]));
  K.skin(r, (i, k) => (k === 4 ? o.deckC || PROP_C.wood : k === 0 || k === 3 ? h : pShade(h, 0.8)));
  for (const S of o.sails) K.quad(S[0], S[1], S[2], S[3], pHex(S[4]));
  for (const m of o.masts) K.beam([[m[0], 0.6, m[1]], [m[0], m[2], m[1]]], [m[3] || 0.1, m[3] || 0.1], 4, PROP_C.dark, [0, 0, 1]);
}
// ---------- parts ----------
// lighter ways to build, for what is seen from a deck away: rings with a lid only on top, a plain box, a chunk with its upright corners planed
function kitForm(K, R, col, lid) {
  K.skin(R, col, true);
  if (lid === false) return;
  const T = R[R.length - 1], c = typeof col === 'function' ? col(R.length - 2, 0) : col;
  for (let k = 1; k < T.length - 1; k++) K.tri(T[0], T[k], T[k + 1], c);
}
const kitTurn = (K, P, n, x, y, z, c, lid) => kitForm(K, P.map(q => [...Array(n)].map((_, k) => [x + Math.sin((k / n) * TAU) * q[1], y + q[0], z + Math.cos((k / n) * TAU) * q[1]])), c, lid);
const kitBox = (K, w, h, d, x, y, z, c) => kitForm(K, [-1, 1].map(b => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => [x + (q[0] * w) / 2, y + (b * h) / 2, z + (q[1] * d) / 2])), c);
function kitChunk(K, w, h, d, x, y, z, c, t) {
  const q = 0.24 * Math.min(w, d), P = [[-w / 2 + q, -d / 2], [w / 2 - q, -d / 2], [w / 2, -d / 2 + q], [w / 2, d / 2 - q], [w / 2 - q, d / 2], [-w / 2 + q, d / 2], [-w / 2, d / 2 - q], [-w / 2, -d / 2 + q]];
  kitForm(K, [[-1, 1], [1, t || 0.86]].map(b => P.map(p => [x + p[0] * b[1], y + (b[0] * h) / 2, z + p[1] * b[1]])), c);
}
// an arm: three-sided, open at both ends (the shoulder and the hand close it)
const kitArm = (K, P, c) => K.skin(P.map((p, i) => [...Array(3)].map((_, k) => { const a = (k / 3) * TAU + 0.5, r = i === 0 ? 0.13 : 0.105; return [p[0] + Math.cos(a) * r, p[1] + (i === 1 ? 0 : Math.sin(a) * r * 0.4), p[2] + Math.sin(a) * r]; })), c, true);
function pBarrel(K, x, y, z, s, o) {
  o = o || {};
  placed(K, { x, y, z, s: s || 1, ry: o.ry, rx: o.lie ? Math.PI / 2 : 0 }, () => {
    const c = pHex(o.col || PROP_C.wood),
      c2 = pShade(c, 0.86);
    K.skin([[-0.6, 0.41], [0, 0.57], [0.6, 0.41]].map(q => [...Array(8)].map((_, k) => [Math.sin((k / 8) * TAU) * q[1], q[0], Math.cos((k / 8) * TAU) * q[1]])), (i, k) => (k % 2 ? c : c2));
    for (const [h, r] of [[-0.42, 0.51], [0.36, 0.53]]) kitTurn(K, [[-0.07, r + 0.03], [0.07, r + 0.03]], 8, 0, h, 0, PROP_C.iron, false);
    kitTurn(K, [[0.5, 0.36], [0.63, 0.35]], 8, 0, 0, 0, PROP_C.woodL);
  });
}
function pCrate(K, x, y, z, w, o) {
  o = o || {};
  placed(K, { x, y, z, ry: o.ry, rx: o.rx, rz: o.rz, s: w }, () => {
    const a = pHex(o.col || PROP_C.woodL),
      b = pShade(a, 0.78),
      h = o.h || 0.9;
    for (let k = 0; k < 3; k++) kitForm(K, [-1, 1].map(q => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * 0.45, -h / 2 + (h / 3) * (k + 0.5 + q * 0.5), p[1] * 0.45])), k % 2 ? a : pShade(a, 0.9), k === 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kitBox(K, 0.17, h + 0.06, 0.17, sx * 0.43, 0, sz * 0.43, b);
    for (const sy of [-1, 1]) for (const s of [-1, 1]) {
      kitBox(K, 0.8, 0.13, 0.12, 0, sy * (h / 2 - 0.05), s * 0.45, b);
      kitBox(K, 0.12, 0.13, 0.8, s * 0.45, sy * (h / 2 - 0.05), 0, b);
    }
    if (o.strong) {
      for (const s of [-0.24, 0.24]) {
        K.block(0.1, h + 0.12, 1.06, s, 0, 0, PROP_C.gold, 0, 0.02);
      }
      K.block(0.24, 0.26, 0.1, 0, 0.1, 0.52, PROP_C.gold, 0, 0.04);
    }
  });
}
function pChest(K, x, y, z, s, ry) {
  placed(K, { x, y, z, ry, s }, () => {
    K.block(1.3, 0.55, 0.82, 0, 0, 0, PROP_C.woodM, 0, 0.04);
    K.beam([[-0.66, 0.3, 0], [0.66, 0.3, 0]], [0.42, 0.3], 8, PROP_C.wood, [0, 1, 0]);
    for (const q of [-0.5, 0, 0.5]) {
      K.block(0.13, 0.62, 0.9, q, 0, 0, PROP_C.gold, 0, 0.03);
      K.beam([[q - 0.065, 0.3, 0], [q + 0.065, 0.3, 0]], [0.46, 0.34], 8, PROP_C.gold, [0, 1, 0]);
    }
    K.block(0.24, 0.26, 0.1, 0, 0.22, 0.48, PROP_C.iron, 0, 0.04);
  });
}
// a small blocky sailor, sitting (y: the seat), facing -z. A cousin of the captain
function pSailor(K, x, y, z, o) {
  o = Object.assign({ coat: '#3a5a7a', hat: 'cap', hatC: PROP_C.navy, skin: PROP_C.skin, beard: null, trousers: '#4a4238' }, o);
  placed(K, { x, y, z, ry: o.ry, s: o.s || 1 }, () => {
    const c = pHex(o.coat);
    for (const s of [-1, 1]) {
      kitBox(K, 0.19, 0.18, 0.46, s * 0.14, 0.06, -0.2, o.trousers);
      kitBox(K, 0.18, 0.34, 0.18, s * 0.14, -0.14, -0.38, o.trousers);
      kitBox(K, 0.21, 0.14, 0.29, s * 0.14, -0.3, -0.42, PROP_C.dark);
      const a = o.arm ? o.arm(s) : [s * 0.42, 0.3, -0.34];
      kitArm(K, [[s * 0.29, bakedGeo('folk head a') ? 0.4 : 0.55, 0], [s * 0.4, 0.34, -0.08], a], c);
      kitBox(K, 0.14, 0.14, 0.14, a[0], a[1], a[2] - 0.03, o.skin);
    }
    if (o.hat !== 'tricorn' && folkSit(K, o)) return;
    kitForm(K, [[0, 0.24, 0.2], [0.48, 0.29, 0.22], [0.67, 0.15, 0.13]].map(q => [[-1, -0.55], [-0.55, -1], [0.55, -1], [1, -0.55], [1, 0.55], [0.55, 1], [-0.55, 1], [-1, 0.55]].map(p => [p[0] * q[1], q[0], p[1] * q[2]])), c);
    if (o.scarf) kitTurn(K, [[0.6, 0.21], [0.72, 0.17]], 6, 0, 0, 0, o.scarf);
    kitChunk(K, 0.39, 0.38, 0.37, 0, 0.88, -0.01, o.skin, 0.92);
    kitBox(K, 0.09, 0.09, 0.09, 0, 0.86, -0.21, pShade(o.skin, 0.92));
    for (const s of [-1, 1]) K.quad([s * 0.09 - 0.025, 0.955, -0.198], [s * 0.09 + 0.025, 0.955, -0.198], [s * 0.09 + 0.025, 0.88, -0.198], [s * 0.09 - 0.025, 0.88, -0.198], PROP_C.ink);
    if (o.beard) kitChunk(K, 0.38, 0.21, 0.21, 0, 0.75, -0.12, o.beard, 1);
    else kitBox(K, 0.41, 0.22, 0.2, 0, 0.93, 0.11, o.hair || '#5a3a24');
    if (o.hat === 'straw') {
      kitTurn(K, [[1.02, 0.45], [1.08, 0.26], [1.25, 0.16]], 7, 0, 0, 0, PROP_C.straw);
      kitTurn(K, [[1.075, 0.275], [1.13, 0.255]], 7, 0, 0, 0, PROP_C.red, false);
    } else if (o.hat === 'hood') K.skin([[0.62, 0.27], [0.86, 0.3], [1.06, 0.24], [1.2, 0.08]].map(q => [...Array(7)].map((_, k) => [Math.sin((k / 7) * TAU) * q[1], q[0], 0.05 + Math.cos((k / 7) * TAU) * q[1]])), c);
    else if (o.hat === 'scarf') {
      kitTurn(K, [[0.98, 0.26], [1.07, 0.26], [1.18, 0.1]], 6, 0, 0, 0, o.hatC);
      kitBox(K, 0.12, 0.2, 0.06, 0.16, 0.94, 0.23, o.hatC);
    } else if (o.hat === 'cap') {
      kitTurn(K, [[1.0, 0.25], [1.08, 0.3], [1.19, 0.2]], 6, 0, 0, 0, o.hatC);
      kitBox(K, 0.34, 0.05, 0.16, 0, 1.02, -0.26, pShade(o.hatC, 0.7));
    } else if (o.hat === 'tricorn') {
      kitTurn(K, [[1.0, 0.24], [1.19, 0.2]], 8, 0, 0, 0, o.hatC);
      for (const q of [0, 1, 2]) placed(K, { ry: (q * TAU) / 3 + Math.PI }, () => kitBox(K, 0.5, 0.17, 0.05, 0, 1.08, 0.22, pShade(o.hatC, 1.2)));
    }
  });
}
// a hull: bow at -z. o: {L, b, d, free, z0, hull, bottom, stripe, wood, deck, NS, sheer}; returns shipHull's tools
function pHull(K, o) {
  const L = o.L,
    h = pHex(o.hull),
    bt = pHex(o.bottom || '#7a3a2c'),
    up = o.sheer === undefined ? 0.5 : o.sheer,
    st = u => {
      const w = u < 0.52 ? Math.pow(Math.sin(((Math.PI / 2) * (u + 0.015)) / 0.535), o.full || 0.66) : 1 - (o.taper === undefined ? 0.24 : o.taper) * Math.pow((u - 0.52) / 0.48, 1.7);
      return { b: o.b * w, s: o.free + up * Math.pow(1 - u, 2.2) + up * 0.35 * Math.pow(u, 3), d: (o.d + o.free) * (0.82 + 0.18 * Math.sin(Math.PI * Math.min(1, u + 0.2))), z: (o.z0 === undefined ? -L / 2 : o.z0) + L * u };
    };
  const w = pHex(o.wood || PROP_C.wood);
  const H = shipHull(K, {
    st, M: 5, NS: o.NS || 8, rake: o.rake || 0.5,
    cols: [bt, bt, h, pShade(h, 1.08), pHex(o.stripe || h)],
    decks: [[0.07, 0.98, o.deck, o.boards || 5]],
    rail: pShade(o.rail || w, 0.72), railTop: pHex(o.rail || w), railW: o.railW || 0.085, wood: w, woodL: pShade(w, 1.13), inner: pShade(w, 0.7),
    stern: [h, bt], keel: 0.085, thick: 0.1, lap: 0.05
  });
  H.st = st;
  return H;
}
const pPost = (K, x, y0, y1, z, r, col) => K.beam([[x, y0, z], [x, (y0 + y1) / 2, z], [x, y1, z]], [r, r], 6, col, [0, 0, 1]);
// a pennant or a rag flying toward +z
function pRag(K, x, y, z, l, h, col, tails) {
  const c = pHex(col),
    a = [x, y + h / 2, z], b = [x, y - h / 2, z],
    m = [x + 0.12 * l, y + h * 0.42, z + l * 0.5], n = [x + 0.12 * l, y - h * 0.36, z + l * 0.5];
  K.quad(a, m, n, b, c);
  if (tails) {
    const q = [x, y + 0.03, z + l * 0.78];
    K.tri(m, [x - 0.08 * l, y + h * 0.4, z + l], q, c, 0.9);
    K.tri(n, [x - 0.08 * l, y - h * 0.36, z + l], q, c, 0.9);
    K.tri(m, n, q, c, 0.9);
  } else K.tri(m, n, [x - 0.05 * l, y, z + l], c, 0.9);
}
// rock, ice, ruins: rings of [y, radius], every corner pushed about; col: '#..' or (i, k, y) => '#..'
function pRock(K, x, z, prof, n, jit, col, o) {
  o = o || {};
  const off = [...Array(n)].map(() => K.rnd() * 0.5),
    R = prof.map((q, i) =>
      [...Array(n)].map((_, k) => {
        const a = ((k + off[k] * 0.6 + (o.tw || 0) * i) / n) * TAU,
          r = q[1] * (1 + (K.rnd() - 0.5) * jit) * (1 + (off[k] - 0.25) * jit);
        return [x + (q[2] || 0) + Math.sin(a) * r * (o.sx || 1), q[0] + (i && i < prof.length - 1 ? (K.rnd() - 0.5) * jit * (o.jy === undefined ? 1.2 : o.jy) : 0), z + (q[3] || 0) + Math.cos(a) * r * (o.sz || 1)];
      })
    );
  K.skin(R, typeof col === 'function' ? (i, k) => col(i, k, (prof[i][0] + (prof[i + 1] || prof[i])[0]) / 2) : col);
}
// the stone of the sea: dark and wet at the foot, pale on the shoulders
const pStone = (a, b, c) => (i, k) => (i === 0 ? a || PROP_C.wet : k % 3 === i % 3 ? c || PROP_C.stoneL : b || PROP_C.stone);
// a buoy. o: {col, band, top: 'cone' | 'flag' | 'bell' | 'cage' | 'post', flag, h}
function pBuoy(K, o) {
  const c = pHex(o.col), w = pHex(o.band || PROP_C.white);
  K.turned([[-0.95, 0.22], [-0.6, 0.72], [-0.1, 1.02], [0.12, 1.05]], 9, 0, 0, 0, pShade(c, 0.85));
  K.turned([[0.12, 1.05], [0.17, 1.14], [0.4, 1.12], [0.46, 1.0]], 9, 0, 0, 0, w);
  K.turned([[0.46, 0.98], [0.82, 0.62], [0.9, 0.3]], 9, 0, 0, 0, c);
  for (let k = 0; k < 3; k++) placed(K, { ry: (k * TAU) / 3 + 0.5 }, () => K.block(0.2, 0.22, 0.14, 0, 0.3, 1.16, PROP_C.iron, 0, 0.04)); // (lifting eyes)
  if (o.top === 'cone') {
    K.turned([[0.8, 0.66], [1.5, 0.5], [1.55, 0.5]], 9, 0, 0, 0, w);
    K.turned([[1.55, 0.52], [2.5, 0.24], [2.6, 0.1]], 9, 0, 0, 0, c);
    K.turned([[2.55, 0.1], [2.68, 0.2], [2.88, 0.2], [3.0, 0.06]], 7, 0, 0, 0, PROP_C.gold);
  } else {
    const H = o.h || 3.2;
    if (o.top === 'cage' || o.top === 'bell') {
      for (let k = 0; k < 4; k++) placed(K, { ry: (k * TAU) / 4 + 0.4 }, () => K.beam([[0, 0.72, 0.62], [0, 1.6, 0.5], [0, 2.3, 0.3]], [0.07, 0.07], 4, PROP_C.iron, [1, 0, 0]));
      K.turned([[2.22, 0.42], [2.3, 0.46], [2.42, 0.3], [2.56, 0.06]], 8, 0, 0, 0, o.top === 'bell' ? pShade(c, 0.9) : PROP_C.iron);
      K.turned([[1.22, 0.36], [1.27, 0.37], [1.42, 0.25], [1.72, 0.2], [1.84, 0.05]], 8, 0, 0, 0, PROP_C.gold);
      K.turned([[1.1, 0.07], [1.22, 0.07]], 5, 0, 0, 0, PROP_C.iron);
    } else {
      pPost(K, 0, 0.7, H, 0, 0.085, PROP_C.dark);
      K.turned([[-0.04, 0.09], [0.05, 0.16], [0.18, 0.13], [0.24, 0.02]], 7, 0, H, 0, PROP_C.gold);
      if (o.flag) pRag(K, 0, H - 0.45, 0.06, 1.15, 0.7, o.flag, 1);
    }
  }
}
// a round tower. bands: [[y0, y1, colour]]; r0 at y0, r1 at y1
function pTower(K, x, z, y0, y1, r0, r1, n, col, bands, o) {
  const at = y => r0 + ((r1 - r0) * (y - y0)) / (y1 - y0),
    ys = [y0];
  for (const b of bands || []) ys.push(b[0], b[1]);
  ys.push(y1);
  for (let i = 0; i < ys.length - 1; i++) {
    const b = (bands || []).find(q => q[0] === ys[i]);
    if (ys[i + 1] - ys[i] < 0.01) continue;
    const m = Math.max(1, Math.round((ys[i + 1] - ys[i]) / 2.4)),
      P = [...Array(m + 1)].map((_, j) => {
        const y = ys[i] + ((ys[i + 1] - ys[i]) * j) / m;
        return [y, at(y) + (b ? 0.06 : 0)];
      });
    K.turned(P, n, x, 0, z, b ? b[2] : col);
  }
  void o;
}
// a little house: walls, a proud roof with thick edges, a door, windows, a chimney
function pHouse(K, x, y, z, w, h, d, o) {
  o = Object.assign({ wall: PROP_C.white, roof: PROP_C.red, ry: 0, rh: h * 0.7 }, o);
  placed(K, { x, y, z, ry: o.ry }, () => {
    K.block(w + 0.3, 0.4, d + 0.3, 0, 0.1, 0, PROP_C.stoneD, 0, 0.08);
    K.block(w, h, d, 0, h / 2 + 0.2, 0, o.wall, 0, 0.06);
    const t = h + 0.2, e = 0.35, R = (s, c, k) => {
      for (let i = 0; i < 3; i++) {
        const a = i / 3, b = (i + 1) / 3, X = q => s * (w / 2 + e) * (1 - q), Y = q => t - 0.18 + (o.rh + 0.18) * q;
        K.skin([-d / 2 - e, d / 2 + e].map(zz => [[X(a), Y(a), zz], [X(b), Y(b), zz], [X(b), Y(b) + 0.24, zz], [X(a) + s * 0.05, Y(a) + 0.26, zz]]), pShade(c, i % 2 ? 0.92 : k));
      }
    };
    R(-1, o.roof, 1); R(1, o.roof, 1.05);
    for (const s of [-1, 1]) K.tri([-w / 2, t - 0.05, s * d / 2], [w / 2, t - 0.05, s * d / 2], [0, t + o.rh - 0.1, s * d / 2], o.wall);
    K.block(0.9, 1.7, 0.14, 0, 1.05, d / 2 + 0.02, PROP_C.woodM, 0, 0.05);
    for (const s of [-1, 1]) {
      K.block(0.66, 0.72, 0.12, s * w * 0.32, h * 0.62, d / 2 + 0.02, PROP_C.slate, 0, 0.03);
      K.block(0.12, 0.72, 0.66, s * (w / 2 + 0.01), h * 0.62, 0, PROP_C.slate, 0, 0.03);
    }
    K.block(0.6, 1.5, 0.6, w * 0.26, t + o.rh * 0.75, -d * 0.2, PROP_C.stone, 0, 0.08);
  });
}
// a jetty from (x0, z0) along +z, planks on fat piles
function pJetty(K, x, y, z0, len, w) {
  const n = Math.round(len / 0.62);
  for (let i = 0; i < n; i++) K.block(w + (K.rnd() - 0.5) * 0.3, 0.2, 0.55, x, y, z0 + (i + 0.5) * (len / n), i % 2 ? PROP_C.wood : PROP_C.woodM, (K.rnd() - 0.5) * 0.05, 0.04);
  for (let q = 0; q <= Math.round(len / 3); q++) for (const s of [-1, 1]) K.beam([[x + s * w * 0.46, y - 3.6, z0 + 0.3 + q * 2.9], [x + s * w * 0.46, y + 0.55, z0 + 0.3 + q * 2.9]], [0.17, 0.17], 6, PROP_C.dark);
}

// =================== boats ===================
//  propBoat(kind, hull, sail): bow -z, about 6 m, mast about 7 m.   kinds: sloop cog smack cutter lugger
function propBoat(kind, hull, sail, o) {
  o = o || {};
  const nw = bakedShip(kind, [hull, sail, kind === 'cog' ? o.stripe || PROP_C.red : PROP_C.cream, kind === 'cutter' ? PROP_C.blue : o.pen || (kind === 'lugger' ? '#2a282c' : PROP_C.red)], 230);
  if (nw) return nw;
  const sq = kind === 'cog' || kind === 'lugger';
  return propLOD(
    propBoatNear(kind, hull, sail, o),
    prop(5, K => farBoat(K, { hull, b: kind === 'cog' ? 1.45 : 1.12, masts: [[0, -0.45, 7]], sails: sq ? [[[-1.95, 6, -0.7], [1.95, 6, -0.7], [2, 2, -1.1], [-2, 2, -1.1], sail]] : [[[0.06, 4.7, -0.33], [0.42, 6.1, 1.5], [0.7, 1.55, 2.7], [0.06, 1.5, -0.33], sail], [[0.02, 5.5, -0.5], [0.1, 5.4, -0.5], [0.4, 1.3, -0.8], [0, 1.26, -4.2], sail]] })),
    230
  );
}
function propBoatNear(kind, hull, sail, o) {
  o = o || {};
  const h = pHex(hull), s = pHex(sail), sd = pShade(s, 0.86);
  return prop(o.seed || 31 + kind.length, (K, C) => {
    const cog = kind === 'cog', cut = kind === 'cutter', smack = kind === 'smack', lug = kind === 'lugger',
      L = cog ? 6.8 : 6.4,
      H = pHull(K, { L, b: cog ? 1.45 : 1.12, d: 0.55, free: cog ? 0.92 : 0.74, sheer: cog ? 0.75 : 0.55, full: cog ? 0.5 : 0.66, taper: cog ? 0.1 : 0.26, hull: h, bottom: cut ? '#3f6a4c' : lug ? '#3a2a26' : '#8a3f2e', stripe: cut ? C.gold : lug ? pShade(h, 0.8) : C.cream, wood: cut ? C.woodL : lug ? '#6f5138' : C.wood, deck: cog ? 0.55 : 0.42 }),
      dk = cog ? 0.55 : 0.42, mz = -0.45, top = cog ? 6.7 : 7;
    void H;
    shipMast(K, 0, mz, dk, top, 0.13, lug ? '#4a3426' : C.wood, C.gold);
    if (cog || lug) {
      // one square sail on a fat yard, striped, blown out ahead
      const w = cog ? 2.0 : 1.75, y1 = top - 0.7, y0 = 2.0;
      K.beam([[-w - 0.15, y1 + 0.05, mz - 0.16], [w + 0.15, y1 + 0.05, mz - 0.16]], u => 0.05 + 0.05 * Math.sin(Math.PI * u), 6, C.dark);
      shipSail(K, [-w, y1, mz - 0.2], [w, y1, mz - 0.2], [w * 1.05, y0, mz - 0.25], [-w * 1.05, y0, mz - 0.25], 5, 6, [0, 0, -0.85], (i, j) => (lug ? ((i === 1 && j === 4) || (i === 3 && j === 1) ? pShade(s, 1.35) : i % 2 ? s : sd) : j % 2 ? s : o.stripe || C.red));
    } else {
      // gaff main and a jib
      K.beam([[0.04, 1.35, mz], [0.3, 1.45, 2.75]], [0.075, 0.075], 6, C.woodM);
      K.beam([[0.04, 4.7, mz], [0.42, 6.2, 1.55]], [0.06, 0.06], 6, C.woodM);
      shipSail(K, [0.06, 4.7, mz + 0.12], [0.42, 6.12, 1.5], [0.32, 1.55, 2.7], [0.06, 1.5, mz + 0.12], 5, 4, [0.6, 0, 0], (i, j) => (smack && i === 3 && j === 2 ? pShade(s, 1.25) : i === 0 && cut ? C.gold : (i + j) % 5 === 0 ? sd : s));
      K.beam([[0, 0.98, -L / 2 + 0.2], [0, 1.22, -L / 2 - 1.15]], [0.07, 0.07], 6, C.woodM);
      shipSail(K, [0.02, 5.5, mz - 0.1], [0.02, 5.48, mz - 0.06], [0.12, 1.3, mz - 0.35], [0, 1.26, -L / 2 - 1.05], 5, 3, [0.45, 0, 0], (i, j) => (cut ? C.white : j === 1 ? s : sd));
    }
    if (cog) {
      // the castle aft, with a rail like a small fort, and her cargo amidships
      K.block(2.3, 0.85, 1.5, 0, 0.95, 2.35, pShade(h, 1.12), 0, 0.08);
      K.block(2.6, 0.14, 1.75, 0, 1.45, 2.35, C.woodL, 0, 0.04);
      for (const x of [-1.1, -0.37, 0.37, 1.1]) for (const z of [1.62, 3.1]) K.block(0.3, 0.36, 0.18, x, 1.68, z, C.woodM, 0, 0.04);
      for (const x of [-1.18, 1.18]) for (const z of [2.1, 2.62]) K.block(0.18, 0.36, 0.3, x, 1.68, z, C.woodM, 0, 0.04);
      pSailor(K, 0, 1.75, 2.45, { coat: '#7a4a2f', hat: 'cap', hatC: '#8a2f24', beard: '#b9a58a' });
      pCrate(K, -0.45, 1.0, 0.75, 0.85, { ry: 0.2 });
      pBarrel(K, 0.55, 1.05, 0.8, 0.75);
      pBarrel(K, 0.2, 0.9, -1.65, 0.6, { ry: 0.6 });
      shipLamp(K, 0, 2.15, 3.3, 1.5);
      pPost(K, 0, 1.4, 1.95, 3.3, 0.05, C.dark);
    } else if (smack) {
      // nets, a basket of fish, a float or two
      K.skin([[0.42, 0.62], [0.72, 0.55], [0.92, 0.28], [0.98, 0.05]].map((q, i) => [...Array(8)].map((_, k) => [0.1 + Math.sin((k / 8) * TAU) * q[1] * (1 + 0.2 * ((k + i) % 2)), q[0], 1.05 + Math.cos((k / 8) * TAU) * q[1]])), (i, k) => (k % 2 ? '#7d8a6a' : '#66745a'));
      for (const [x, z] of [[-0.35, 0.75], [0.5, 1.25], [0.15, 1.6]]) K.turned([[-0.1, 0.03], [-0.05, 0.12], [0.05, 0.12], [0.1, 0.03]], 6, x, 0.9, z, C.ochre);
      K.turned([[0, 0.24], [0.3, 0.32], [0.34, 0.27]], 8, -0.45, 0.42, -1.4, C.straw);
      for (const a of [0, 1, 2]) K.beam([[-0.55 + a * 0.1, 0.72, -1.55], [-0.42 + a * 0.07, 0.86, -1.3]], u => 0.02 + 0.07 * Math.sin(Math.PI * u), 5, '#a9bcc6');
      pSailor(K, 0, 0.72, 2.2, { coat: C.ochre, hat: 'cap', hatC: '#4a5a4a', beard: '#8f8578' });
      pSailor(K, -0.4, 0.7, 0.15, { coat: '#5a7a86', hat: 'scarf', hatC: C.red, ry: 1.2 });
    } else if (cut) {
      pSailor(K, 0.1, 0.72, 2.25, { coat: '#2f4a72', hat: 'tricorn', hatC: '#22304a' });
      pSailor(K, -0.4, 0.7, 0.4, { coat: '#2f4a72', hat: 'scarf', hatC: C.white, ry: -0.8 });
      for (const sx of [-1, 1]) {
        K.block(0.42, 0.2, 0.4, sx * 0.6, 0.55, 0.9, C.woodM, 0, 0.05);
        K.beam([[sx * 0.35, 0.74, 0.9], [sx * 1.25, 0.76, 0.9]], u => 0.13 - 0.05 * u, 7, C.iron);
      }
      pRag(K, 0, top - 0.05, mz + 0.05, 1.5, 0.42, C.blue, 1);
    } else if (lug) {
      pSailor(K, 0.1, 0.72, 2.3, { coat: '#3a3f46', hat: 'hood' });
      pBarrel(K, -0.35, 0.95, 1.0, 0.7);
      pBarrel(K, 0.4, 0.9, 1.15, 0.62);
      pCrate(K, 0.1, 0.85, -1.6, 0.7, { ry: 0.4, col: '#7a5a3a' });
    } else {
      pSailor(K, 0.1, 0.72, 2.25, { coat: '#7a3a2e', hat: 'cap', hatC: '#3a4a3a', beard: '#6a4a30' });
      pCrate(K, -0.3, 0.8, 0.85, 0.75, { ry: 0.3 });
      pBarrel(K, 0.45, 0.88, 0.7, 0.66);
      K.block(0.7, 0.3, 0.5, 0, 0.57, -1.6, '#c9b98a', 0.2, 0.12); // (a sack)
    }
    if (!cut) pRag(K, 0, top - 0.02, mz + 0.05, 0.95, 0.4, o.pen || (lug ? '#2a282c' : C.red));
  });
}
// the hull, deck and crew of a boat whose sails and rig are worked elsewhere (the racers, pirates, the trading cog)
function propRacer(kind, col, sailCol) {
  const nw = kind === 'pirate' ? bakedMesh('pirate') : bakedShip(kind === 'cog' ? 'tradecog' : 'racer', [col, sailCol]);
  if (nw) return nw;
  const h = pHex(col), s = pHex(sailCol), pir = kind === 'pirate', cog = kind === 'cog';
  return prop(pir ? 77 : cog ? 78 : 79, (K, C) => {
    pHull(K, { L: 5.1, z0: -2.95, b: cog ? 1.16 : 1.0, d: 0.5, free: 0.98, sheer: 0.4, full: cog ? 0.52 : 0.64, taper: cog ? 0.12 : 0.26, hull: h, bottom: pir ? '#6a2620' : '#8a3f2e', stripe: pir ? C.redD : cog ? C.gold : s, wood: pir ? '#7a5a3e' : C.wood, deck: 0.74 });
    shipMast(K, 0, -0.5, 0.7, 6.75, 0.1, pir ? '#3d2c22' : C.wood, C.gold);
    K.beam([[0, 1.2, -2.7], [0, 1.45, -3.6]], [0.06, 0.06], 6, pir ? '#3d2c22' : C.woodM);
    if (pir) {
      pSailor(K, 0.25, 1.02, 1.35, { coat: '#5a2430', hat: 'tricorn', hatC: '#242226', beard: '#2f2622', s: 0.92 });
      pSailor(K, -0.35, 1.0, -0.05, { coat: '#d8ccb0', hat: 'scarf', hatC: C.red, ry: 0.7, s: 0.86 });
      pSailor(K, 0.32, 1.0, -1.3, { coat: '#3f5a52', hat: 'scarf', hatC: '#2c2a2e', ry: -0.5, s: 0.86 });
      for (const sx of [-1, 1]) for (const z of [-0.75, 0.55]) {
        K.block(0.34, 0.16, 0.32, sx * 0.62, 0.86, z, C.woodM, 0, 0.04);
        K.beam([[sx * 0.4, 1.02, z], [sx * 1.22, 1.04, z]], u => 0.115 - 0.035 * u, 7, C.iron);
      }
      // a skull for a figurehead
      placed(K, { y: 1.18, z: -3.05, rx: -0.25 }, () => {
        K.block(0.34, 0.3, 0.32, 0, 0.08, 0, C.bone, 0, 0.09);
        K.block(0.22, 0.14, 0.2, 0, -0.13, -0.05, C.bone, 0, 0.04);
        for (const e of [-1, 1]) K.block(0.09, 0.1, 0.05, e * 0.08, 0.07, -0.16, C.blackD, 0, 0.02);
      });
      shipLamp(K, 0, 1.75, 2.1, 1.3, '#ff9a5a');
    } else if (cog) {
      K.block(1.75, 0.5, 1.0, 0, 1.12, 1.55, pShade(h, 1.12), 0, 0.06);
      K.block(1.95, 0.1, 1.2, 0, 1.42, 1.55, C.woodL, 0, 0.03);
      for (const x of [-0.85, -0.3, 0.3, 0.85]) K.block(0.2, 0.24, 0.12, x, 1.57, 2.08, C.woodM, 0, 0.03);
      pSailor(K, 0, 1.68, 1.6, { coat: C.teal, hat: 'cap', hatC: '#7a2f24', beard: '#c9c0b0', s: 0.85 });
      // goods for sale, under an awning
      pCrate(K, -0.42, 1.0, 0.35, 0.55, { ry: 0.2 });
      pBarrel(K, 0.42, 1.08, 0.3, 0.52);
      pCrate(K, 0.35, 0.98, -1.25, 0.5, { ry: 0.5, col: '#b8935a' });
      for (const [x, z, c] of [[-0.3, -1.2, C.ochre], [-0.05, -1.45, C.green], [-0.45, -1.5, C.red]]) K.turned([[-0.12, 0.05], [0, 0.16], [0.1, 0.12], [0.14, 0.02]], 6, x, 0.92, z, c);
      shipLamp(K, 0.8, 1.9, 2.05, 1.1);
    } else {
      pSailor(K, 0.2, 1.02, 1.3, { coat: h, hat: 'cap', hatC: s, scarf: s, hair: K.rnd() < 0.5 ? '#6a4326' : '#2f2622', s: 0.9 });
      K.turned([[0.0, 0.2], [0.05, 0.26], [0.1, 0.2], [0.16, 0.22], [0.2, 0.1]], 8, -0.35, 0.74, 0.5, C.rope); // (a coil of rope)
    }
  });
}
// a small open boat with somebody fishing
function propFisher() {
  return bakedMesh('fisher') || prop(51, (K, C) => {
    pHull(K, { L: 3.6, b: 0.78, d: 0.3, free: 0.42, sheer: 0.3, hull: C.teal, bottom: '#8a3f2e', stripe: C.cream, wood: C.wood, deck: 0.12, NS: 7, railW: 0.07, boards: 4 });
    for (const z of [-0.7, 0.5]) K.block(1.36, 0.09, 0.34, 0, 0.32, z, C.woodL, 0, 0.03);
    pSailor(K, 0, 0.42, 0.5, { coat: C.red, hat: 'straw', beard: '#d8d0c0', arm: s => [s * 0.16, 0.36, -0.42] });
    K.turned([[0, 0.17], [0.3, 0.22], [0.32, 0.17]], 8, 0.25, 0.14, -0.35, '#8a98a0'); // (a bucket, and what is in it)
    K.beam([[0.2, 0.4, -0.42], [0.3, 0.62, -0.3]], u => 0.02 + 0.06 * Math.sin(Math.PI * u), 5, '#a9bcc6');
    for (const s of [-1, 1]) K.beam([[s * 0.5, 0.5, -0.9], [s * 0.72, 0.42, 1.5]], [0.035, 0.035], 5, C.woodL);
  });
}
// what is left of a sloop: the bow half still floats, ribs where the rest was
function propWreck() {
  return bakedMesh('wreck') || prop(63, (K, C) => {
    const g = '#6f5a48', g2 = '#574536';
    const H = pHull(K, { L: 4.6, z0: -3.6, b: 1.35, d: 0.7, free: 0.85, sheer: 0.7, taper: 0.02, hull: g, bottom: '#4b4a3c', stripe: '#8a4a36', wood: '#8a7258', deck: 0.42 });
    void H;
    K.beam([[0, -1.3, -1], [0, -1.35, 1], [0, -1.2, 3.6]], [0.14, 0.17], 4, g2);
    [1.35, 2.0, 2.65, 3.3].forEach((z, i) => {
      for (const s of [-1, 1]) {
        const k = 1.32 - i * 0.12, up = [1.05, 0.55, 0.9, 0.2][(i + (s > 0 ? 1 : 0)) % 4];
        K.beam([[0, -1.25, z], [s * k * 0.62, -0.95, z], [s * k * 0.98, -0.2, z], [s * k, up, z + 0.05]], u => 0.12 - 0.04 * u, 5, i % 2 ? g : g2, [0, 0, 1]);
      }
    });
    for (const [x, y, z, l] of [[1.28, 0.1, 1.9, 1.7], [-1.24, -0.35, 1.7, 1.3], [1.2, -0.45, 2.3, 2.2]]) K.block(0.09, 0.26, l, x, y, z, g, 0.03, 0.02);
    // the mast, snapped, with a rag of sail and the top hanging by its rope
    K.beam([[0, 0.4, -1.1], [0.05, 2.0, -1.05], [0.02, 3.3, -0.95]], u => 0.17 - 0.03 * u, 7, C.wood);
    for (const a of [0, 1, 2]) K.beam([[-0.06 + a * 0.06, 3.25, -0.95], [-0.12 + a * 0.12, 3.6 + 0.12 * a, -0.95 + 0.05 * a]], u => 0.05 * (1 - u) + 0.005, 4, C.woodL);
    K.beam([[0.1, 3.1, -0.9], [1.3, 1.3, 0.4], [1.9, 0.4, 1.0]], [0.09, 0.09], 6, C.wood);
    shipSail(K, [0.2, 3.0, -0.8], [1.3, 1.4, 0.35], [1.0, 0.45, 0.7], [0.15, 0.7, -0.5], 4, 4, [-0.2, 0, 0.3], (i, j) => ((i === 3 && j % 2) || (i === 1 && j === 2) ? null : i % 2 ? C.sail : C.sailD));
    pBarrel(K, -0.5, 0.75, -0.2, 0.7, { lie: 1, ry: 0.5 });
    pChest(K, 0.35, 0.7, 0.35, 0.75, 0.5);
    for (const [x, y, z] of [[1.36, 0.0, -1], [-1.3, -0.1, 0.3], [-1.1, 0, -2.2]]) K.turned([[-0.12, 0.2], [0, 0.26], [0.1, 0.12]], 6, x, y, z, C.moss);
  });
}
const propPlank = k => bakedCrowd('plank ' + (k % 2)) || prop(5 + k, (K, C) => {
  const l = 2.2 + K.rnd() * 1.2;
  K.block(0.55, 0.16, l, 0, 0, 0, k % 2 ? '#7a624c' : '#8f7458', 0, 0.05);
  K.block(0.6, 0.1, 0.2, 0, 0.1, l * 0.28, '#5d4a3a', 0.1, 0.03);
});
const propBarrel = (lie, col) => (lie && !col && bakedCrowd('barrel lying')) || prop(9, K => pBarrel(K, 0, 0, 0, 1, { lie, col }));

// =================== things that float ===================
function propCargo(i, kind) {
  return bakedCrowd(kind === 'barrel' ? 'barrel' : kind === 'strong' ? 'crate strong' : i % 2 ? 'crate b' : 'crate a') || prop(12 + (i % 9), (K, C) => {
    if (kind === 'barrel') pBarrel(K, 0, 0.28, 0, 1.05);
    else pCrate(K, 0, 0.26, 0, 1.2, { ry: 0, strong: kind === 'strong', col: ['#c99a5e', '#b98650', '#d4a56a'][i % 3] });
    // a stick with a flag on it, so you find it between the waves
    K.beam([[0.2, 0.7, 0.2], [0.24, 1.5, 0.22], [0.2, 2.4, 0.2]], [0.045, 0.045], 5, C.dark);
    pRag(K, 0.2, 2.16, 0.24, 0.8, 0.44, kind === 'strong' ? C.gold : '#e8792b');
  });
}
function propBottle(s) {
  return (s === 0.62 && bakedMesh('bottle')) || prop(15, (K, C) => placed(K, { s, rz: 0.16 }, () => {
    K.turned([[-0.55, 0.2], [-0.5, 0.33], [0.2, 0.35], [0.42, 0.26], [0.56, 0.14], [0.8, 0.12]], 8, 0, 0, 0, C.glass);
    K.turned([[0.78, 0.12], [0.8, 0.17], [0.88, 0.17], [0.9, 0.12]], 8, 0, 0, 0, pShade(C.glass, 1.25));
    K.turned([[0.88, 0.09], [1.02, 0.12], [1.1, 0.1]], 7, 0, 0, 0, C.woodL);
    // the letter shows through the glass
    K.block(0.36, 0.44, 0.1, 0, -0.12, -0.29, C.paper, 0, 0.02);
    K.block(0.38, 0.09, 0.12, 0, -0.12, -0.3, C.red, 0, 0.02);
    K.turned([[0.5, 0.17], [0.56, 0.19], [0.62, 0.15]], 7, 0, 0, 0, C.rope);
  }));
}
// a squat jug of brown stoneware with a pale glazed shoulder, one ear, and red wax on the stopper
function propJug() {
  return bakedMesh('jug') || prop(16, (K, C) => placed(K, { s: 1.15, rz: 0.16 }, () => {
    K.turned([[-0.5, 0.26], [-0.44, 0.42], [-0.05, 0.5], [0.22, 0.44]], 9, 0, 0, 0, '#8a5630');
    K.turned([[0.22, 0.44], [0.42, 0.3], [0.52, 0.15], [0.66, 0.13]], 9, 0, 0, 0, '#dcc498');
    K.turned([[0.64, 0.13], [0.67, 0.19], [0.75, 0.19], [0.77, 0.12]], 8, 0, 0, 0, '#c9ab78');
    K.turned([[0.74, 0.12], [0.86, 0.13], [0.92, 0.06]], 7, 0, 0, 0, C.red);
    K.turned([[0.66, 0.21], [0.7, 0.23], [0.72, 0.19]], 7, 0, 0, 0, C.rope);
    K.beam([[0.14, 0.62, 0], [0.42, 0.6, 0], [0.5, 0.36, 0], [0.4, 0.2, 0]], [0.06, 0.06], 5, '#c9ab78');
  }));
}
function propCauldron() {
  return bakedMesh('cauldron raft') || prop(18, (K, C) => {
    // a raft of logs, lashed
    for (let i = -3; i <= 3; i++) K.beam([[i * 0.62, 0, -2.1 - 0.25 * K.rnd()], [i * 0.62, 0.02, 0], [i * 0.62, 0, 2.1 + 0.25 * K.rnd()]], [0.31, 0.29], 7, i % 2 ? '#7a5c3e' : '#6a4e34');
    for (const z of [-1.5, 1.5]) K.block(4.5, 0.13, 0.24, 0, 0.32, z, C.dark, 0, 0.04);
    for (const z of [-1.5, 1.5]) for (const x of [-1.6, 0, 1.6]) K.block(0.2, 0.34, 0.34, x, 0.28, z, C.rope, 0, 0.06);
    for (let k = 0; k < 3; k++) placed(K, { ry: (k * TAU) / 3 }, () => K.beam([[0, 0.2, 0.75], [0, 0.65, 0.7]], [0.11, 0.11], 5, C.iron));
    K.turned([[0.42, 0.45], [0.55, 0.85], [0.95, 1.12], [1.2, 1.0], [1.26, 1.1], [1.38, 1.1], [1.4, 0.92]], 10, 0, 0, 0, '#34373d');
    for (const s of [-1, 1]) K.block(0.14, 0.34, 0.34, s * 1.14, 1.05, 0, C.iron, 0, 0.05);
    for (const [x, z, h2] of [[1.6, 1.3, 0.55], [1.9, 0.9, 0.35], [-1.7, -1.4, 0.45]]) {
      K.turned([[0.3, 0.16], [0.3 + h2, 0.13], [0.34 + h2, 0.06]], 7, x, 0, z, C.bone);
      K.turned([[0.36 + h2, 0.05], [0.46 + h2, 0.08], [0.62 + h2, 0.01]], 5, x, 0, z, '#ffd27a');
    }
    // she sits by it, stirring
    pSailor(K, -1.55, 0.72, 0.2, { coat: '#5a3a6a', hat: 'hood', skin: '#b9c49a', ry: -Math.PI / 2, arm: s => [s * 0.12, 0.5, -0.5] });
    K.block(0.6, 0.35, 0.5, -1.55, 0.48, 0.25, C.woodM, 0, 0.06);
    K.beam([[-1.0, 1.35, 0.2], [0.2, 1.75, 0.1], [0.45, 1.2, 0]], [0.05, 0.05], 5, C.woodL);
  });
}
function propFerry() {
  return bakedMesh('ferry') || prop(21, (K, C) => {
    pHull(K, { L: 8, b: 1.6, d: 0.6, free: 0.75, sheer: 0.55, full: 0.4, taper: 0.1, hull: '#5b6a72', bottom: '#38434a', stripe: '#9aa8a6', wood: '#77736a', deck: 0.4 });
    K.block(2.2, 1.3, 2.7, 0, 1.05, 0.2, '#6b7a80', 0, 0.08);
    for (const s of [-1, 1]) for (const z of [-0.6, 0.2, 1.0]) K.block(0.1, 0.55, 0.5, s * 1.1, 1.2, z, '#ffe6a6', 0, 0.02);
    placed(K, { y: 1.72, z: 0.2 }, () => {
      for (const s of [-1, 1]) K.quad([0, 0.55, -1.6], [0, 0.55, 1.6], [s * 1.45, 0, 1.6], [s * 1.45, 0, -1.6], '#434d56');
      for (const z of [-1.5, 1.5]) K.tri([0, 0.5, z], [1.2, 0.02, z], [-1.2, 0.02, z], '#59666d');
    });
    // the faces at the rail
    const pale = { coat: '#8796a0', hat: 'hood', skin: '#dfe8e4', trousers: '#6b7a80' };
    for (const [x, z, r] of [[-1.05, -2.0, 1.3], [1.05, -1.7, -1.4], [-0.1, -2.7, 0], [1.0, 2.3, -1.7], [-1.0, 2.0, 1.6]]) pSailor(K, x, 0.75, z, Object.assign({ ry: r, s: 0.95 }, pale));
    K.beam([[0, 0.4, 2.6], [0, 1.4, 2.65], [0, 2.4, 2.6]], [0.07, 0.07], 5, '#38434a');
  });
}
function propBarge() {
  return bakedMesh('barge') || prop(24, (K, C) => {
    pHull(K, { L: 9, b: 1.85, d: 0.7, free: 0.5, sheer: 0.3, full: 0.34, taper: 0.06, hull: '#7a5a3e', bottom: '#4f3b2a', stripe: '#a07a50', wood: C.woodM, deck: 0.3 });
    // cut stone for the harbour wall
    [[-0.7, -2.4, 1.3, 0.1], [0.75, -1.9, 1.2, -0.12], [-0.65, -0.7, 1.35, -0.05], [0.7, -0.3, 1.25, 0.1], [-0.6, 1.0, 1.3, 0.08], [0.7, 1.3, 1.35, -0.06], [0, 2.7, 1.2, 0.3]].forEach(([x, z, s, r], i) => K.block(s, 0.95, s * 0.95, x, 0.8, z, i % 2 ? C.stoneL : C.stone, r, 0.09));
    for (const [x, z] of [[0, -1.3], [0.05, 0.4]]) K.block(1.2, 0.8, 1.1, x, 1.65, z, C.stoneL, 0.3, 0.09);
    K.beam([[-1.7, 1.15, -1], [0, 2.12, -1], [1.7, 1.15, -1]], [0.05, 0.05], 5, C.rope);
    K.beam([[-1.7, 1.15, 0.8], [0, 2.12, 0.6], [1.7, 1.15, 0.8]], [0.05, 0.05], 5, C.rope);
  });
}
// ice: a proper berg, blue below, snow on its back. r about the radius at the water, h its height
function propBerg(seed, r, h, spike) {
  return prop(seed, (K, C) => {
    pRock(K, 0, 0, [[-0.22 * h, r * 0.9], [0.02 * h, r * 1.06], [0.1 * h, r * 0.9], [0.45 * h, r * 0.68, r * 0.06], [0.8 * h, r * 0.4, r * 0.12], [h, r * 0.14, r * 0.16]], 8, 0.36, (i, k) => (i < 1 ? C.iceDD : i === 1 ? C.iceD : k % 4 === 1 && i < 4 ? C.iceD : C.ice), { jy: r * 0.12, tw: 0.2 });
    if (spike) {
      pRock(K, r * 0.55, r * 0.25, [[0, r * 0.42], [h * 0.4, r * 0.3], [h * 0.72, r * 0.05]], 6, 0.3, (i, k) => (k % 3 ? C.ice : C.iceD), { jy: 0.2 });
      pRock(K, -r * 0.6, r * 0.4, [[0, r * 0.35], [h * 0.22, r * 0.26], [h * 0.36, r * 0.06]], 5, 0.3, (i, k) => (k % 2 ? C.ice : C.iceD), { jy: 0.2 });
    }
  });
}
function propFloe() {
  // (one of a crowd, in a group: whoever asks for it sizes and turns the group)
  const f = bakedCrowd('floe ' + 'abcde'[(Math.random() * 5) | 0]);
  if (f) {
    f.scale.set(2, 1.35, 2);
    f.position.y = 0.1;
    return new THREE.Group().add(f);
  }
  return prop(1 + ((Math.random() * 1000) | 0), (K, C) => pRock(K, 0, 0, [[-0.45, 1.5], [-0.05, 2.1], [0.2, 1.95], [0.34, 1.5]], 7, 0.3, i => (i < 1 ? C.iceDD : i === 1 ? C.iceD : C.ice), { jy: 0.05, sx: 1.1 }));
}
function propLog() {
  return bakedCrowd('driftwood') || prop(1 + ((Math.random() * 1000) | 0), (K, C) => {
    const l = 2.4 + K.rnd();
    K.beam([[0.1, 0, -l], [-0.08, 0.05, -l * 0.3], [0.1, 0.02, l * 0.4], [0, 0, l]], u => 0.36 - 0.1 * u, 8, C.dark);
    K.block(0.42, 0.42, 0.05, 0.1, 0, -l - 0.02, C.woodL, 0, 0.14);
    K.beam([[0.1, 0.1, 0.4], [0.5, 0.6, 0.7], [0.62, 1.0, 0.75]], u => 0.13 - 0.07 * u, 5, C.darkL);
    K.beam([[-0.1, 0.05, -0.9], [-0.75, 0.35, -1.2]], u => 0.12 - 0.06 * u, 5, C.darkL);
    K.turned([[0.2, 0.3], [0.34, 0.24], [0.4, 0.06]], 6, 0, 0, -0.2, C.moss);
  });
}
// =================== rocks ===================
// (stone: its own finish, see BLIGHT.mat in boat/boat-build.js)
const stoned = m => ((m.material = BLIGHT.mat(false, true)), m);
const propRock = (seed, s, dark) => (dark ? m => m : stoned)(prop(seed, K => propRockInto(K, s, dark)));
const propRockFar = (seed, s) => stoned(prop(seed, K => pRock(K, 0, 0, [[-2.6, s * 1.75], [0.35, s * 1.4], [s * 0.75, s * 0.95], [s * 1.35, s * 0.25, s * 0.1]], 7, 0.34, pStone(), { jy: s * 0.1 })));
// (returns where its flat top is)
function propRockInto(K, s, dark) {
  const C = PROP_C;
    const col = dark ? (i, k) => (i === 0 ? '#242228' : k % 3 === i % 3 ? '#4b4853' : '#38353d') : pStone();
    pRock(K, 0, 0, [[-2.6, s * 1.5], [0.35, s * 1.12], [s * 0.6, s * 0.92], [s * 1.15, s * 0.55, s * 0.08], [s * 1.35, s * 0.2, s * 0.1]], 8, 0.34, col, { jy: s * 0.12, tw: 0.15 });
    for (let k = 0; k < 3; k++) {
      const a = K.rnd() * TAU, d = s * (0.95 + K.rnd() * 0.35), r = s * (0.42 + K.rnd() * 0.25), h = s * (0.3 + K.rnd() * 0.55);
      pRock(K, Math.cos(a) * d, Math.sin(a) * d, [[-2.6, r * 1.35], [0.3, r], [h, r * 0.72], [h * 1.25, r * 0.2]], 6, 0.34, col, { jy: s * 0.08 });
    }
    if (!dark) {
      // gulls have been here; and weed at the waterline
      pRock(K, s * 0.08, 0, [[s * 1.3, s * 0.3], [s * 1.38, s * 0.24], [s * 1.42, s * 0.06]], 6, 0.3, '#e4dfd0', { jy: 0 });
      for (let k = 0; k < 5; k++) {
        const a = K.rnd() * TAU;
        K.turned([[-0.2, 0.3], [0.08, 0.36], [0.24, 0.12]].map(q => [q[0], q[1] * s * 0.3]), 6, Math.cos(a) * s * 1.15, 0.45, Math.sin(a) * s * 1.15, C.moss);
      }
    }
  return [s * 0.08, s * 1.4, 0];
}
// a seal, asleep on the rock
const pSeal = (K, x, y, z, ry) =>
  placed(K, { x, y, z, ry }, () => {
    K.beam([[0, 0.12, -1.0], [0, 0.26, -0.5], [0, 0.32, 0.1], [0, 0.42, 0.65], [0, 0.72, 0.98], [0, 0.74, 1.25]], u => [0.08 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.05)), 0.07 + 0.24 * Math.sin(Math.PI * Math.min(1, u * 0.82 + 0.06))], 7, '#7d7a78');
    for (const s of [-1, 1]) {
      K.tri([s * 0.25, 0.22, 0.3], [s * 0.7, 0.04, 0.45], [s * 0.3, 0.08, 0.0], '#66635f');
      K.tri([0, 0.12, -0.9], [s * 0.34, 0.06, -1.35], [s * 0.05, 0.1, -1.25], '#66635f');
      K.block(0.05, 0.06, 0.05, s * 0.12, 0.84, 1.16, PROP_C.ink, 0, 0.01);
    }
  });
// =================== lights, markets, arches ===================
function propLighthouse() {
  return bakedLOD('lighthouse', 260) || stoned(prop(33, (K, C) => {
    pRock(K, 0, 0, [[-3.2, 13.5], [0.3, 10.8], [1.6, 9.6], [2.7, 7.4], [2.9, 6.0]], 11, 0.18, (i, k) => (i === 0 ? C.wet : i === 3 ? C.moss : k % 3 === i % 3 ? C.stoneL : C.stone), { jy: 0.7 });
    pRock(K, 8.6, 4.4, [[-3, 3.4], [0.6, 2.6], [1.9, 1.5], [2.3, 0.5]], 7, 0.3, pStone());
    pRock(K, -7.8, -5.6, [[-3, 3.1], [0.8, 2.3], [1.7, 1.2], [1.9, 0.4]], 6, 0.3, pStone());
    pJetty(K, 0, 0.75, 6.6, 7.6, 2.2);
    for (let i = 0; i < 5; i++) K.block(1.7, 0.4, 0.62, 0, 1.05 + i * 0.4, 7.4 - i * 0.62, C.stoneL, 0, 0.07);
    pHouse(K, 4.5, 2.6, -1.2, 3.6, 2.5, 3.4, { roof: '#8a4a34', ry: 0.1 });
    // the tower
    K.turned([[2.5, 3.3], [3.1, 3.2], [3.3, 2.8]], 12, 0, 0, 0, C.stone);
    pTower(K, 0, 0, 3.2, 15.2, 2.65, 1.85, 12, C.white, [[5.8, 8.2, C.red], [10.8, 13.2, C.red]]);
    K.block(1.2, 1.9, 0.5, 0, 3.9, 2.5, C.woodM, 0, 0.08);
    for (const [y, r] of [[9.4, 2.24], [14.1, 1.94]]) K.block(0.62, 0.9, 0.34, 0, y, r, C.slate, 0, 0.05);
    K.turned([[15.0, 1.9], [15.3, 2.5], [15.65, 2.6], [15.7, 1.5]], 12, 0, 0, 0, C.slate);
    for (let k = 0; k < 10; k++) placed(K, { ry: (k * TAU) / 10 }, () => K.block(0.1, 0.8, 0.1, 0, 16.05, 2.42, C.iron, 0, 0.02));
    K.turned([[16.4, 2.36], [16.4, 2.5], [16.52, 2.5], [16.52, 2.36]], 12, 0, 0, 0, C.iron);
    for (let k = 0; k < 6; k++) placed(K, { ry: (k * TAU) / 6 }, () => K.block(0.14, 2.6, 0.14, 0, 17.0, 1.56, C.iron, 0, 0.03));
    K.turned([[18.2, 2.15], [18.45, 2.2], [19.5, 0.9], [19.9, 0.3], [20.2, 0.34], [20.5, 0.05]], 12, 0, 0, 0, C.red);
  }));
}
// seven boats with seven trades, in a ring round a deck with a mast on it (tools/blender/models/buildings.py): all of it one mesh
const MARKET = ['fish', 'fruit', 'cloth', 'baker', 'pots', 'birds', 'lamps'];
function marketNew() {
  if (!bakedGeo('market fish')) return null;
  const at = (i, r) => ({ x: Math.cos((i / 7) * TAU) * r, z: Math.sin((i / 7) * TAU) * r, ry: (-i / 7) * TAU }),
    near = prop(1, K => {
      MARKET.forEach((n, i) => {
        placed(K, at(i, 12), () => bakedInto(K, 'market ' + n));
        placed(K, at(i, 6.7), () => bakedInto(K, 'market raft ' + 'ab'[i % 2]));
      });
      bakedInto(K, 'market middle');
    }),
    feet = MARKET.map((n, i) => {
      const o = new THREE.Object3D(), p = at(i, 12);
      o.position.set(p.x, 0, p.z);
      o.rotation.y = p.ry;
      near.add(o);
      return skirtOn(o, 'market ' + n, 0.7);
    });
  near.onBeforeRender = () => feet.forEach(o => SKIRT.seen.add(o)); // (foam round every boat)
  return propLOD(near, bakedMesh('market far'), 170);
}
function propMarket() {
  return marketNew() || propLOD(
    propMarketNear(),
    prop(5, (K, C) => {
      const cols = [C.red, C.ochre, C.teal, '#7a4f86', C.green, '#d06a34', C.blue];
      for (let i = 0; i < 7; i++) placed(K, { x: Math.cos((i / 7) * TAU) * 12, z: Math.sin((i / 7) * TAU) * 12, ry: (-i / 7) * TAU }, () => farBoat(K, { L: 8, b: 1.7, hull: i % 2 ? '#8a5f3c' : pShade(cols[i], 0.8), masts: [], sails: [[[-1.6, 3.4, -2.1], [-1.6, 3.4, 2.2], [1.7, 2.9, 2.2], [1.7, 2.9, -2.1], cols[i]]] }));
      K.turned([[-0.1, 5.2], [0.25, 5.0]], 8, 0, 0, 0, C.wood);
      K.beam([[0, 0, 0], [0, 13.4, 0]], [0.2, 0.2], 4, C.dark);
      for (let k = 0; k < 6; k++) K.quad([0, 12.9 - k * 1.15, 0.1], [0, 12.1 - k * 1.15, 0.1], [0.1, 12.2 - k * 1.15, 2.1], [0.1, 12.8 - k * 1.15, 2.1], cols[k]);
    }),
    170
  );
}
function propMarketNear() {
  return prop(36, (K, C) => {
    const cols = [C.red, C.ochre, C.teal, '#7a4f86', C.green, '#d06a34', C.blue];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU, c = cols[i];
      placed(K, { x: Math.cos(a) * 12, z: Math.sin(a) * 12, ry: -a }, () => {
        pHull(K, { L: 8, b: 1.7, d: 0.6, free: 0.75, sheer: 0.45, full: 0.45, taper: 0.12, hull: i % 2 ? '#8a5f3c' : pShade(c, 0.8), stripe: C.cream, bottom: '#6a3a2c', wood: C.wood, deck: 0.45, NS: 6 });
        for (const x of [-1.3, 1.3]) for (const z of [-1.8, 1.9]) pPost(K, x, 0.45, 2.9 + (x > 0 ? 0 : 0.5), z, 0.08, C.dark);
        // the awning, striped, sagging, with a scalloped edge
        shipSail(K, [-1.6, 3.45, -2.1], [-1.6, 3.45, 2.2], [1.7, 2.9, 2.2], [1.7, 2.9, -2.1], 3, 7, [0, -0.35, 0], (u, v) => (v % 2 ? c : C.cream));
        for (let v = 0; v < 7; v++) K.tri([1.7, 2.9, -2.1 + v * 0.614], [1.7, 2.9, -2.1 + (v + 1) * 0.614], [1.74, 2.5, -2.1 + (v + 0.5) * 0.614], v % 2 ? c : C.cream);
        // the stall
        kitBox(K, 0.8, 0.75, 3.4, 0.75, 0.85, 0.05, C.woodL);
        for (let q = 0; q < 6; q++) kitTurn(K, [[1.22, 0.14], [1.38, 0.22], [1.54, 0.06]], 5, 0.75 + (q % 2) * 0.2 - 0.1, 0, -1.3 + q * 0.52, [C.red, C.ochre, C.green, '#d9d0b8', '#7a4f86', '#e08a3a'][(q + i) % 6]);
        pSailor(K, -0.35, 0.95, 0.1, { coat: cols[(i + 3) % 7], hat: ['straw', 'cap', 'scarf'][i % 3], hatC: cols[(i + 2) % 7], beard: i % 3 === 1 ? '#c9c0b0' : null, ry: -Math.PI / 2 });
        pBarrel(K, -0.6, 1.05, -2.5, 0.8);
        pCrate(K, 0.2, 0.9, 2.7, 0.8, { ry: 0.3 });
      });
      // the raft between, and a plank across to the middle
      placed(K, { x: Math.cos(a) * 6.7, z: Math.sin(a) * 6.7, ry: -a }, () => {
        for (let q = -2; q <= 2; q++) K.beam([[-1.7, 0.02, q * 0.56], [1.7, 0.02, q * 0.56]], [0.27, 0.25], 5, q % 2 ? C.wood : C.woodM);
        if (i % 2) pCrate(K, 0.3, 0.7, 0.2, 0.85, { ry: 0.4 });
        else pBarrel(K, -0.2, 0.8, -0.3, 0.8);
      });
      placed(K, { x: Math.cos(a) * 9.4, z: Math.sin(a) * 9.4, ry: -a }, () => K.block(3.4, 0.12, 0.7, 0, 0.55, 0, C.woodL, 0, 0.03));
    }
    // the middle: a round deck and the tall pole with its flags
    for (let q = -5; q <= 5; q++) {
      const l = Math.sqrt(Math.max(0, 27 - q * q * 0.9));
      K.block(l * 2, 0.35, 0.86, 0, 0.05, q * 0.9, q % 2 ? C.wood : C.woodL, 0, 0.05);
    }
    K.beam([[0, 0, 0], [0.05, 6, 0], [0, 13.2, 0]], u => 0.26 - 0.12 * u, 8, C.dark);
    K.turned([[13.1, 0.14], [13.3, 0.32], [13.6, 0.28], [13.8, 0.03]], 8, 0, 0, 0, C.gold);
    for (let k = 0; k < 6; k++) pRag(K, 0, 12.5 - k * 1.15, 0.14, 2.1, 0.8, cols[k], k % 2);
    for (let i = 0; i < 7; i++) {
      const a = ((i + 0.5) / 7) * TAU;
      K.beam([[0, 11, 0], [Math.cos(a) * 5, 5.2, Math.sin(a) * 5], [Math.cos(a) * 10.6, 3.5, Math.sin(a) * 10.6]], [0.035, 0.035], 4, C.rope);
    }
    pSailor(K, 1.2, 0.6, 1.6, { coat: C.redD, hat: 'cap', hatC: C.gold, ry: 0.7, s: 1.1 });
    K.block(0.8, 0.5, 0.6, 1.2, 0.42, 1.65, C.woodM, 0.7, 0.06);
  });
}
// an old gate of stones with room for a bell
function propArch() {
  const nw = bakedMesh('bell arch');
  if (nw) return feetOn(nw, [[-3.75, 0], [3.75, 0]], 1.2);
  return prop(39, (K, C) => {
    for (const s of [-1, 1]) {
      let y = -3;
      for (let i = 0; i < 8; i++) {
        const h = 1.35 + K.rnd() * 0.35;
        K.block(1.75 + K.rnd() * 0.3, h - 0.03, 1.8 + K.rnd() * 0.3, s * 3.6 + (K.rnd() - 0.5) * 0.16, y + h / 2, 0, y < 0.4 ? C.wet : i % 3 === (s > 0 ? 1 : 0) ? C.stoneL : C.stone, (K.rnd() - 0.5) * 0.14, 0.13);
        y += h;
      }
      K.turned([[y, 0.95], [y + 0.5, 0.8], [y + 2.1, 0.06]], 5, s * 3.6, 0, 0, C.slate);
    }
    // the lintel: three stones and a keystone, sagging a little
    K.block(3.1, 1.2, 1.9, -2.3, 9.35, 0, C.stone, 0.03, 0.12);
    K.block(3.1, 1.2, 1.9, 2.3, 9.35, 0, C.stoneL, -0.03, 0.12);
    K.block(1.6, 1.5, 2.1, 0, 9.4, 0, C.stoneD, 0, 0.14);
    for (const [x, y, z] of [[-3.1, 10.0, 0.5], [2.6, 9.98, -0.4], [-4.1, 1.0, 0.8]]) K.turned([[0, 0.5], [0.16, 0.42], [0.26, 0.1]], 6, x, y, z, C.moss);
    K.block(0.2, 0.4, 0.2, 0, 8.6, 0, C.iron, 0, 0.04);
  });
}
const propBell = () => bakedMesh('big bell') || prop(40, (K, C) => {
  K.turned([[-1.75, 1.02], [-1.65, 1.12], [-1.5, 0.98], [-0.9, 0.62], [-0.45, 0.5], [-0.2, 0.32], [-0.05, 0.12], [0.1, 0.12]], 10, 0, 0, 0, '#d0983a');
  K.turned([[-1.32, 0.9], [-1.28, 0.95], [-1.18, 0.86]], 10, 0, 0, 0, '#a8742a');
  K.turned([[-2.0, 0.05], [-1.9, 0.18], [-1.75, 0.18], [-1.6, 0.05]], 6, 0, 0, 0, C.iron);
});
// =================== the kraken ===================
const KRK = { skin: '#6a3350', skinD: '#4c2440', spot: '#8a4a5e', belly: '#d98f86', cup: '#f0c9b4', eye: '#f4c63f' };
// one joint of an arm: a wedge-ringed piece of hide with two pairs of suckers on the inside (+z)
function propKrakenJoint(i, r0, r1, len) {
  return prop(80 + i, K => {
    const n = 8,
      R = [[0, r0], [len * 0.45, r0 * 0.985], [len * 1.04, r1]].map((q, j) => [...Array(n)].map((_, k) => {
        const a = ((k + 0.5) / n) * TAU, r = q[1] * (1 + (j === 1 ? 0.03 : 0));
        return [Math.sin(a) * r, q[0], Math.cos(a) * r * (Math.cos(a) > 0 ? 0.86 : 1)];
      }));
    K.skin(R, (j, k) => (k === 0 || k === 7 ? KRK.belly : (k + i) % 4 === 1 && j === 0 ? KRK.spot : (i + j) % 2 ? KRK.skin : KRK.skinD));
    if (r0 > 0.18) for (const y of [0.28, 0.78]) for (const s of r0 > 0.55 ? [-1, 1] : [0]) {
      const q = r0 * (s ? 0.24 : 0.34), zz = (r0 + (r1 - r0) * y) * 0.8;
      placed(K, { x: s * r0 * 0.34, y: len * y, z: zz, rx: Math.PI / 2 }, () => K.turned([[0, q * 0.85], [q * 0.4, q], [q * 0.22, q * 0.4]], 6, 0, 0, 0, KRK.cup));
    }
  });
}
function propKrakenTip(r0, len) {
  return prop(99, K => K.beam([[0, 0, 0], [0, len * 0.6, -0.04], [0, len * 1.3, 0.1]], u => r0 * (1 - 0.92 * u), 7, KRK.skin));
}
// the head: the same animal as the shadow under your boat (render/sea.js). A narrow face at the water, the eyes on it, and above it a
// great soft bag of a mantle leaning back; long arms lie curled on the water all round. Dark above, warm below; faces +z
function propKrakenHead() {
  return bakedMesh('kraken head') || prop(88, K => {
    const n = 12,
      prof = [[-2.5, 8.4, 7.4, 0], [0, 7.4, 6.6, 0], [2.3, 6.3, 5.7, 0], [4.5, 6.3, 5.6, -0.5], [7.0, 7.5, 6.7, -2.2], [9.8, 7.3, 6.7, -4.0], [12.2, 5.3, 5.2, -5.8], [13.7, 2.2, 2.4, -7.2]],
      tone = ['#8a4a5e', '#8a4a5e', '#7c3f57', '#6a3350', '#5f2e4b', '#552846', '#4c2440'];
    const R = prof.map((q, i) => [...Array(n)].map((_, k) => {
      const a = ((k + 0.5) / n) * TAU, w = 1 + (K.rnd() - 0.5) * 0.06;
      return [Math.sin(a) * q[1] * w, q[0] + (K.rnd() - 0.5) * 0.25, q[3] + Math.cos(a) * q[2] * w];
    }));
    K.skin(R, (i, k) => pShade(tone[i], 0.95 + ((k * 7 + i * 3) % 5) * 0.025));
    for (const s of [-1, 1]) {
      // a heavy lid of a brow over each eye, and the soft fin along the mantle
      K.beam([[s * 0.7, 4.0, 5.2], [s * 3.1, 4.9, 5.7], [s * 5.9, 3.7, 3.4]], u => 0.35 + 0.65 * Math.sin(Math.PI * u), 6, '#4c2440');
      K.skin([[[s * 6.6, 11.0, -3.4], [s * 7.0, 6.6, -1.8], [s * 6.2, 9.0, -6.6]], [[s * 9.6, 9.6, -5.2], [s * 9.5, 8.6, -4.8], [s * 9.0, 9.0, -6.2]]], '#7c3f57');
    }
    // pale rings scattered over the mantle, as big as plates
    for (const [a, i, r] of [[0.35, 4, 0.95], [-0.5, 5, 0.75], [1.1, 5, 0.9], [-1.15, 4, 0.7], [0.1, 6, 0.55], [2.3, 5, 0.8], [-2.2, 4, 0.9], [3.1, 5, 0.7]]) {
      const p = prof[i], x = Math.sin(a) * p[1], z = p[3] + Math.cos(a) * p[2];
      placed(K, { x: x * 0.985, y: p[0], z, ry: a }, () => placed(K, { rx: Math.PI / 2 - 0.15 }, () => kitTurn(K, [[-0.3, r], [0.16, r * 0.8]], 6, 0, 0, 0, '#d98f86')));
    }
    // the arms, lying on the water: out, a slow bend, and the tip rolled up like a fern
    for (const s of [-1, 1]) for (const [a, L, c, h] of [[0.72, 13, 1.5, 1.1], [1.3, 15, -1.7, 1.5], [1.95, 14, 1.6, 1.0], [2.65, 12, -1.5, 0.9]]) {
      const P = [];
      let x = Math.sin(a) * 5, z = Math.cos(a) * 5, t = a;
      for (let k = 0; k <= 9; k++) {
        const u = k / 9;
        P.push([s * x, -0.7 + h * Math.sin(Math.PI * Math.min(1, u * 1.5)) + Math.max(0, u - 0.62) * 4.2, z]);
        t += c * u * u * 0.85;
        const l = (L / 9) * (1.25 - 0.6 * u);
        x += Math.sin(t) * l;
        z += Math.cos(t) * l;
      }
      K.beam(P, u => 1.75 * Math.pow(1 - u, 0.75) + 0.2, 6, (i, k) => (i % 2 ? '#7c3f57' : '#6a3350'));
    }
  });
}
const propKrakenEye = () => prop(89, K => {
  K.skin([[-0.2, 1.5], [0.7, 1.35], [1.15, 0.85], [1.3, 0.3]].map(q => [...Array(9)].map((_, k) => [Math.sin((k / 9) * TAU) * q[1], Math.cos((k / 9) * TAU) * q[1], q[0]])), (i, k) => (k % 2 ? KRK.eye : '#e0a52c'));
  K.block(0.42, 1.9, 0.3, 0, 0, 1.2, '#171018', 0, 0.12);
  K.block(0.26, 0.3, 0.1, 0.45, 0.55, 1.18, '#fff6dc', 0, 0.05);
});
const propKrakenLid = () => prop(90, K => K.skin([[0.02, 1.66], [0.7, 1.42], [1.2, 0.95], [1.62, 0.1]].map(q => [...Array(10)].map((_, k) => [Math.sin((k / 10) * TAU) * q[1], q[0], Math.cos((k / 10) * TAU) * q[1]])), KRK.skinD));
// =================== the people of the islands ===================
//  Blocky cousins of the captain, standing about. They all go into one mesh per island (islands/lab-islands.js: person), and the
//  graphics chip keeps them alive: they breathe, shift their weight, look round, and some wave (folkMat).
//  v: 0 a worker, 1 a dress and an apron, 2 oilskins. Everything else comes from the dice rg.
const FOLK = {
  skin: ['#e8b88f', '#d79c70', '#b97a4e', '#8a5636', '#f0c8a4'],
  hair: ['#3a2a22', '#6a4326', '#a8672e', '#d9a650', '#2a2628', '#b9b2a8'],
  coat: ['#b8452f', '#33608a', '#4f7a4a', '#d0943a', '#6a4f7e', '#2f7a78', '#8a5a3c', '#c56a6a'],
  leg: ['#4a4238', '#3a4656', '#5d4a38', '#33343c'],
  hats: ['#33456b', '#8a2f24', '#4a5a40', '#5a4632', '#2f5f6a']
};
function folkMake(rg, o) {
  if (bakedGeo('folk head a')) return folkNew(rg, o); // (from Blender: boat/folk.js)
  const pick = a => a[Math.floor(rg() * a.length) % a.length],
    K = facetKit(1 + Math.floor(rg() * 1e6)),
    C = PROP_C,
    parts = [],
    // rings with a lid only on top (nobody looks up a skirt or under a boot), and a lid without a middle point
    form = (R, col, lid) => {
      K.skin(R, col, true);
      if (lid === false) return;
      const T = R[R.length - 1], c = typeof col === 'function' ? col(R.length - 2, 0) : col;
      for (let k = 1; k < T.length - 1; k++) K.tri(T[0], T[k], T[k + 1], c);
    },
    turn = (P, n, x, y, z, c) => form(P.map(q => [...Array(n)].map((_, k) => [x + Math.sin((k / n) * TAU) * q[1], y + q[0], z + Math.cos((k / n) * TAU) * q[1]])), c),
    // a plain box, for what is too small to need its edges planed
    box = (w, h, d, x, y, z, c) => form([-1, 1].map(b => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => [x + (q[0] * w) / 2, y + (b * h) / 2, z + (q[1] * d) / 2])), c),
    // an arm: three-sided, open at both ends (the shoulder and the hand close it)
    limb3 = (P, c) => K.skin(P.map((p, i) => [...Array(3)].map((_, k) => { const a = (k / 3) * TAU + 0.5, r = i === 0 ? 0.13 : 0.105; return [p[0] + Math.cos(a) * r, p[1] + (i === 1 ? 0 : Math.sin(a) * r * 0.4), p[2] + Math.sin(a) * r]; })), c, true),
    // a chunk with its upright corners planed: enough to look carved at the size they are seen, for half the facets of a real block
    chunk = (w, h, d, x, y, z, c, t) => {
      const q = 0.24 * Math.min(w, d), P = [[-w / 2 + q, -d / 2], [w / 2 - q, -d / 2], [w / 2, -d / 2 + q], [w / 2, d / 2 - q], [w / 2 - q, d / 2], [-w / 2 + q, d / 2], [-w / 2, d / 2 - q], [-w / 2, -d / 2 + q]];
      form([[-1, 1], [1, t || 0.86]].map(b => P.map(p => [x + p[0] * b[1], y + (b[0] * h) / 2, z + p[1] * b[1]])), c);
    },
    // (from a boat a person is some forty pixels tall: about 220 facets each. They used to have 700 and were three quarters of Zoutmond)
    part = (n, f) => {
      const a = K.D.p.length;
      f();
      parts.push([a, K.D.p.length, n]);
    },
    v = o.v === undefined ? (rg() < 0.4 ? 1 : 0) : o.v,
    kid = (o.s || 1) < 0.85,
    old = !kid && rg() < 0.3,
    skin = pick(FOLK.skin), hair = old ? pick(['#d8d3ca', '#a9a49c']) : pick(FOLK.hair.slice(0, 5)),
    coat = o.coat || pick(FOLK.coat), leg = pick(FOLK.leg), oil = '#e0ac34',
    body = v === 2 ? oil : coat, w = v === 2 || rg() < 0.3 ? 1.14 : 1,
    pose = v === 2 ? 1 : Math.floor(rg() * 5); // 0 arms down, 1 hands on hips, 2 carrying, 3 waving, 4 arms folded
  part(0, () => {
    if (v === 1) {
      // a skirt down to the boots, an apron over it
      form([[0.12, 0.35, 0.31], [0.68, 0.23, 0.19]].map(q => [...Array(6)].map((_, k) => { const a = ((k + 0.5) / 6) * TAU; return [Math.sin(a) * q[1] * w, q[0], Math.cos(a) * q[2] * w]; })), (i, k) => (k % 2 ? coat : pShade(coat, 0.9)), false);
      K.quad([-0.16, 0.68, -0.2 * w], [0.16, 0.68, -0.2 * w], [0.2, 0.22, -0.3 * w], [-0.2, 0.22, -0.3 * w], C.cream);
      for (const s of [-1, 1]) box(0.15, 0.14, 0.26, s * 0.12, 0.07, -0.05, C.dark);
    } else for (const s of [-1, 1]) {
      box(0.2 * w, 0.44, 0.22, s * 0.125, 0.42, 0, v === 2 ? pShade(oil, 0.9) : leg);
      box(0.23 * w, 0.22, 0.33, s * 0.13, 0.11, -0.04, C.dark);
    }
  });
  part(1, () => {
    form([[0.58, 0.25, 0.19], [0.98, 0.29, 0.21], [1.13, 0.16, 0.13]].map(q => [[-1, -0.3], [-0.5, -1], [0.5, -1], [1, -0.3], [0.8, 1], [-0.8, 1]].map(p => [p[0] * q[1] * w, q[0], p[1] * q[2] * w])), body);
    if (v !== 1) box(0.56 * w, 0.07, 0.42 * w, 0, 0.64, 0, v === 2 ? pShade(oil, 0.7) : C.dark);
    if (v === 0 && rg() < 0.5) K.quad([-0.13, 1.08, -0.205 * w], [0.13, 1.08, -0.205 * w], [0.05, 0.72, -0.225 * w], [-0.05, 0.72, -0.225 * w], C.cream);
    if (rg() < 0.4) turn([[1.05, 0.21], [1.16, 0.17]], 6, 0, 0, 0, pick(FOLK.coat));
  });
  const sh = s => [s * 0.29 * w, 1.02, 0],
    arm = (s, e, h) => {
      limb3([sh(s), e, h], v === 1 ? C.cream : body);
      box(0.13, 0.13, 0.13, h[0], h[1], h[2], skin);
    };
  if (pose === 3) {
    part(1, () => arm(-1, [-0.4, 0.82, 0.02], [-0.38, 0.6, -0.06]));
    part(3, () => arm(1, [0.5, 1.14, -0.02], [0.56, 1.46, -0.05]));
  } else part(1, () => {
    for (const s of [-1, 1])
      if (pose === 1) arm(s, [s * 0.5, 0.84, 0.05], [s * 0.3, 0.68, -0.1]);
      else if (pose === 2) arm(s, [s * 0.38, 0.82, -0.1], [s * 0.2, 0.8, -0.34]);
      else if (pose === 4) arm(s, [s * 0.36, 0.84, -0.14], [-s * 0.08, 0.88 + s * 0.03, -0.27]);
      else arm(s, [s * 0.38, 0.82, 0.02], [s * 0.37, 0.6, -0.05]);
    if (pose === 2) {
      const g = Math.floor(rg() * 3);
      if (g === 0) {
        turn([[-0.12, 0.17], [0.07, 0.24]], 6, 0, 0.84, -0.42, C.straw);
        for (const [x, z, c] of [[-0.08, -0.4, C.red], [0.08, -0.38, C.ochre], [0, -0.5, C.green]]) turn([[-0.05, 0.08], [0.09, 0.02]], 4, x, 0.95, z, c);
      } else if (g === 1) chunk(0.42, 0.36, 0.42, 0, 0.88, -0.44, C.wood || '#a9713f', 1);
      else {
        chunk(0.5, 0.2, 0.26, 0, 0.88, -0.42, '#a39a8a');
        K.beam([[-0.3, 0.98, -0.42], [0, 1.02, -0.42], [0.32, 0.97, -0.42]], u => 0.03 + 0.06 * Math.sin(Math.PI * u), 4, '#a9bcc6');
      }
    }
  });
  part(2, () => {
    const y = 1.33;
    chunk(0.41, 0.4, 0.38, 0, y, 0, skin, 0.92);
    box(0.09, 0.09, 0.09, 0, y - 0.03, -0.21, pShade(skin, 0.92));
    for (const s of [-0.09, 0.09]) K.quad([s - 0.027, y + 0.07, -0.192], [s + 0.027, y + 0.07, -0.192], [s + 0.027, y - 0.01, -0.192], [s - 0.027, y - 0.01, -0.192], C.ink);
    if (v !== 1 && !kid && rg() < 0.55) {
      chunk(0.39, 0.2, 0.2, 0, y - 0.13, -0.13, hair, 1);
      if (old) box(0.24, 0.16, 0.12, 0, y - 0.26, -0.15, hair);
    }
    // hair at the back and sides, then a hat, a scarf or a bun
    box(0.44, v === 1 ? 0.34 : 0.22, 0.2, 0, y + (v === 1 ? 0.0 : 0.05), 0.12, hair);
    const h = v === 2 ? 5 : Math.floor(rg() * 5), hc = pick(FOLK.hats);
    if (h === 5) {
      form([[y + 0.12, 0.31, 0.39, 0.09], [y + 0.18, 0.23, 0.23, 0], [y + 0.36, 0.14, 0.14, 0]].map(q => [...Array(6)].map((_, k) => [Math.sin((k / 6) * TAU) * q[1], q[0], q[3] + Math.cos((k / 6) * TAU) * q[2]])), oil);
    } else if (h === 0) {
      turn([[y + 0.13, 0.27], [y + 0.2, 0.32], [y + 0.31, 0.2]], 6, 0, 0, 0, hc);
      box(0.34, 0.05, 0.15, 0, y + 0.15, -0.26, pShade(hc, 0.7));
    } else if (h === 1) {
      turn([[y + 0.13, 0.45], [y + 0.18, 0.27], [y + 0.36, 0.17]], 7, 0, 0, 0, C.straw);
    } else if (h === 2) {
      turn([[y + 0.08, 0.27], [y + 0.18, 0.27], [y + 0.29, 0.1]], 6, 0, 0, 0.01, v === 1 ? C.cream : hc);
      if (v === 1) box(0.4, 0.3, 0.08, 0, y - 0.02, 0.22, C.cream);
    } else {
      chunk(0.45, 0.17, 0.42, 0, y + 0.2, 0.015, hair, 0.8);
      if (v === 1) chunk(0.21, 0.2, 0.21, 0, y + 0.26, 0.2, hair);
      else if (rg() < 0.5) box(0.24, 0.1, 0.12, 0.06, y + 0.22, -0.18, hair);
    }
  });
  return { K, parts };
}
// into the island's own lists: F = { p, c, l } (places, colours, and what the graphics chip needs to know), or a plain Geo (p, c) for a still figure
function folkInto(F, x, y, z, ry, coat, rg, s, v, std) {
  const k = (s || 1) * 1.02,
    { K, parts } = folkMake(rg, { v, s, std, last: F.last || (F.last = []), coat: coat ? '#' + new THREE.Color().setRGB(coat[0], coat[1], coat[2]).getHexString() : null }),
    P = K.D.p, a = Math.PI - ry, c = Math.cos(a), n = Math.sin(a), ph = ((a % TAU) + TAU) % TAU; // (which way they face is also what sets each one's own time)
  if (F.l) {
    const b = F.p.length / 3; // (their faces have no facets: baked.js)
    F.soft = F.soft || [];
    for (const q of K.D.soft || []) F.soft.push([b + q[0], q[1] * c + q[3] * n, q[2], -q[1] * n + q[3] * c]);
  }
  for (const [i0, i1, q] of parts)
    for (let i = i0; i < i1; i += 3) {
      F.p.push(x + (P[i] * c + P[i + 2] * n) * k, y + P[i + 1] * k, z + (-P[i] * n + P[i + 2] * c) * k);
      F.c.push(K.D.c[i], K.D.c[i + 1], K.D.c[i + 2]);
      if (F.l) F.l.push(x, y, z, q * 10 + ph);
    }
}
let _folkMat = null;
const FOLK_U = { uEcho: { value: 0 }, uBoat: { value: new THREE.Vector3() } }; // (after the reset: play/echoes.js)
// (the light turns with the head, and after the reset with all of them)
const FOLK_TURN = `#include <beginnormal_vertex>
  { float part=floor(aLive.w/10.0), ph=aLive.w-part*10.0, t=0.0; if(part>1.5&&part<2.5) t=0.55*sin(uT*0.37+ph*2.0)*smoothstep(-0.3,0.4,sin(uT*0.21+ph));
    if(uEcho>0.5){ vec3 D=(inverse(modelMatrix)*vec4(uBoat,1.0)).xyz-aLive.xyz; t+=atan(-D.x,-D.z)-ph; }
    float c=cos(t), s=sin(t); objectNormal.xz=vec2(objectNormal.x*c+objectNormal.z*s,-objectNormal.x*s+objectNormal.z*c); }`;
function folkMat() {
  if (_folkMat) return _folkMat;
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: POLY.gm, side: THREE.DoubleSide }); // (every facet has its own normals, a face shared ones)
  m.userData.noPoly = true;
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = SU.uT;
    Object.assign(sh.uniforms, FOLK_U);
    sh.vertexShader =
      'attribute vec4 aLive; uniform float uT, uEcho; uniform vec3 uBoat;\n' +
      sh.vertexShader.replace('#include <beginnormal_vertex>', FOLK_TURN).replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  { float part=floor(aLive.w/10.0), ph=aLive.w-part*10.0; vec3 q=transformed-aLive.xyz; float h=q.y;
    if(part>0.5){ float b=1.0+0.025*sin(uT*1.9+ph)*step(0.5,h)*step(h,1.12); q.xz*=b; }
    if(part>1.5&&part<2.5){ float t=0.55*sin(uT*0.37+ph*2.0)*smoothstep(-0.3,0.4,sin(uT*0.21+ph)), c=cos(t), s=sin(t); q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c); }
    if(part>2.5){ float w=smoothstep(0.1,0.4,sin(uT*0.5+ph)); q.y+=(length(q.xz)-0.3)*0.55*sin(uT*7.0+ph)*w; }
    float l=0.045*sin(uT*0.8+ph)*h; q.x+=l*cos(ph); q.z+=l*sin(ph); q.y+=0.012*sin(uT*1.9+ph)*step(0.5,h);
    if(uEcho>0.5){ if(fract(ph*7.31)>0.5) q=vec3(0.0); else { vec3 D=(inverse(modelMatrix)*vec4(uBoat,1.0)).xyz-aLive.xyz; float t=atan(-D.x,-D.z)-ph, c=cos(t), s=sin(t); q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c); } }
    transformed=aLive.xyz+q; }`
      );
  };
  m.customProgramCacheKey = () => 'folk';
  return (_folkMat = m);
}
function folkMesh(F) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(F.p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(F.c, 3));
  g.setAttribute('aLive', new THREE.Float32BufferAttribute(F.l, 4));
  g.computeVertexNormals();
  for (const q of F.soft || []) g.attributes.normal.setXYZ(...q);
  return new THREE.Mesh(g, folkMat());
}
// =================== birds, flying fish and the small finds ===================
// a gull (or a crow) with real wings; -z is where it is going. birdFlap(m, f) beats them: f = how far the tips are up
function propBird(o) {
  o = o || {};
  const cc = pHex(o.col || PROP_C.white),
    nw = bakedDye('bird', [cc, o.back || (o.col ? pShade(cc, 1.3) : '#aab6bd'), o.tip || (o.col ? pShade(cc, 0.7) : '#3a3d42')]);
  if (nw) {
    // (the same bird in her own colours; every bird her own points, because the wings are bent here)
    const g = new THREE.BufferGeometry(),
      A = nw.attributes.position.array.slice(),
      W = [];
    g.setAttribute('position', new THREE.BufferAttribute(A, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', nw.attributes.normal);
    g.setAttribute('color', nw.attributes.color);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.3);
    for (let i = 0; i < A.length; i += 3) if (Math.abs(A[i]) > 0.16 || (Math.abs(A[i]) > 0.044 && Math.abs(A[i + 1] - 0.05) < 0.0125 && A[i + 2] < 0.15)) W.push(i, Math.abs(A[i]), A[i + 1]);
    const m = new THREE.Mesh(g, BLIGHT.mat());
    m.userData.wing = W;
    m.userData.step = 3;
    if (o.s) m.scale.setScalar(o.s);
    return m;
  }
  const m = prop(3 + ((Math.random() * 1e4) | 0), (K, C) => {
    const c = pHex(o.col || C.white), b = pHex(o.back || (o.col ? pShade(c, 1.3) : '#aab6bd')), t = pHex(o.tip || (o.col ? pShade(c, 0.7) : '#3a3d42'));
    K.beam([[0, 0, 0.3], [0, 0.0, 0.02], [0, 0.04, -0.24], [0, 0.03, -0.36]], u => [0.03, 0.09, 0.07, 0.03][Math.round(u * 3)] || 0.06, 5, c);
    K.tri([0, 0.03, -0.35], [0.025, 0.0, -0.35], [0, -0.01, -0.47], C.ochre);
    K.tri([0, 0.03, -0.35], [-0.025, 0.0, -0.35], [0, -0.01, -0.47], C.ochre);
    K.tri([0, 0.02, 0.22], [-0.11, 0.02, 0.44], [0.11, 0.02, 0.44], c);
    for (const s of [-1, 1]) {
      K.quad([s * 0.05, 0.05, -0.15], [s * 0.5, 0.05, -0.2], [s * 0.5, 0.05, 0.02], [s * 0.05, 0.05, 0.13], b);
      K.quad([s * 0.5, 0.05, -0.2], [s * 0.84, 0.05, -0.08], [s * 0.84, 0.05, 0.03], [s * 0.5, 0.05, 0.02], c);
      K.tri([s * 0.84, 0.05, -0.08], [s * 1.02, 0.05, 0.06], [s * 0.84, 0.05, 0.03], t);
    }
  });
  const P = m.geometry.attributes.position.array, W = [];
  for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - 0.05) < 1e-4 && (Math.abs(P[i]) > 0.3 || Math.abs(Math.abs(P[i]) - 0.05) < 1e-4)) W.push(i, Math.abs(P[i]));
  m.userData.wing = W;
  m.castShadow = false;
  if (o.s) m.scale.setScalar(o.s);
  return m;
}
function birdFlap(m, f) {
  const a = m.geometry.attributes.position, P = a.array, W = m.userData.wing;
  if (m.userData.step === 3) {
    // the arm goes up first, the hand hangs behind; between beats the wing is an open M
    for (let k = 0; k < W.length; k += 3) {
      const x = W[k + 1], h = Math.max(0, x - 0.52);
      P[W[k] + 1] = W[k + 2] + f * 1.05 * Math.min(x, 0.52) + 0.22 * Math.min(x, 0.52) + (0.62 * f - 0.3) * h;
    }
    a.needsUpdate = true;
    return;
  }
  // the inner wing leads, the tip follows
  for (let k = 0; k < W.length; k += 2) {
    const x = W[k + 1];
    P[W[k] + 1] = 0.05 + f * (x < 0.5 ? x : 0.5 + (x - 0.5) * 0.5) * 1.1 + 0.1 * Math.min(x, 0.5) - 0.12 * Math.max(0, x - 0.5);
  }
  a.needsUpdate = true;
}
const propFlyFish = () => bakedMesh('flyfish') || prop(77, (K, C) => {
  K.beam([[0, 0, -0.42], [0, 0.01, -0.2], [0, 0, 0.1], [0, 0, 0.34]], u => [0.03, 0.1, 0.08, 0.025][Math.round(u * 3)] || 0.06, 5, '#5f93ae');
  for (const s of [-1, 1]) {
    K.quad([s * 0.06, 0.03, -0.2], [s * 0.6, 0.12, 0.0], [s * 0.5, 0.1, 0.12], [s * 0.05, 0.03, 0.0], '#cfe3ea');
    K.tri([0, 0, 0.32], [0, s * 0.16, 0.5], [0, 0, 0.42], '#9fc3d2');
  }
});
// a wrapped bundle with a cord round it; a chest on its sandbar
const propBundle = () => bakedMesh('lucky bag') || prop(61, (K, C) => {
  K.skin([[0, 0.24], [0.1, 0.33], [0.26, 0.28], [0.36, 0.1], [0.42, 0.06], [0.5, 0.13]].map(q => [...Array(7)].map((_, k) => [Math.sin((k / 7) * TAU) * q[1], q[0], Math.cos((k / 7) * TAU) * q[1]])), (i, k) => (k % 3 ? C.woodL : C.ochre));
  K.turned([[0.35, 0.09], [0.38, 0.12], [0.42, 0.09]], 7, 0, 0, 0, C.red);
});
// (from Blender: with the chest already on it)
const propSandbar = seed => bakedMesh('sandbar') || prop(seed, (K, C) => {
  pRock(K, 0, 0, [[-1.2, 12], [0.2, 10.4], [1.0, 7.4], [1.5, 3.4]], 12, 0.12, i => ['#c9b27c', '#d6bf88', '#e6d3a0', '#ecdcae'][Math.min(3, i)], { jy: 0.12, sx: 1 });
  for (let i = 0; i < K.D.p.length; i += 3) K.D.p[i + 2] *= 0.46;
  for (let k = 0; k < 6; k++) placed(K, { x: (K.rnd() - 0.5) * 13, y: 0.55, z: (K.rnd() - 0.5) * 5 }, () => pRock(K, 0, 0, [[0, 0.7], [0.3, 0.55], [0.5, 0.15]], 5, 0.4, C.moss, { jy: 0.05 }));
});
const propChestAlone = () => prop(62, K => pChest(K, 0, 0.3, 0, 1.1, 0));
// a raft of weed with its little floats; a glass float in its net (col: every sea has its own)
const propKelp = () => bakedCrowd('kelp') || prop(4, (K, C) => {
  for (let k = 0; k < 7; k++) placed(K, { ry: (k * TAU) / 7 + K.rnd() * 0.5 }, () => {
    const l = 1.4 + K.rnd() * 1.1;
    K.quad([0, 0.08, 0], [0.32, 0.12, l * 0.5], [0.05, 0.04, l], [-0.28, 0.1, l * 0.55], k % 2 ? '#5f6a2e' : '#7d8638');
    K.turned([[-0.1, 0.04], [0, 0.12], [0.1, 0.04]], 5, 0.16, 0.14, l * 0.6, '#a39a4a');
  });
  K.turned([[-0.1, 0.4], [0.12, 0.34], [0.24, 0.08]], 7, 0, 0.05, 0, '#6d7434');
});
const propFloat = col => bakedCrowd('glass float', col || '#6fb5a8') || prop(5, (K, C) => {
  K.turned([[-0.58, 0.12], [-0.38, 0.44], [0, 0.6], [0.38, 0.44], [0.58, 0.12]], 9, 0, 0.1, 0, '#6fb5a8');
  for (let k = 0; k < 3; k++) placed(K, { y: 0.1, ry: (k * Math.PI) / 3 }, () => K.beam([...Array(9)].map((_, q) => [Math.sin((q / 8) * TAU) * 0.62, Math.cos((q / 8) * TAU) * 0.62, 0]), [0.035, 0.035], 4, C.rope, [0, 0, 1]));
  K.turned([[-0.04, 0.6], [0.04, 0.64], [0.08, 0.6]], 9, 0, 0.1, 0, C.rope);
});
// ---------- what floats or stands in each sea (world/sea-ambience.js) ----------
// (the spires of the Drowned Spires: islands/sunk-isles.js)
const propSmallBell = () => { const g = bakedGeo('big bell'); if (g) { const m = bakedMesh('big bell'), o = new THREE.Group(); m.scale.setScalar(0.52); o.add(m); return o; } return prop(63, (K, C) => { K.turned([[-0.75, 0.62], [-0.62, 0.52], [-0.2, 0.38], [0.05, 0.3], [0.12, 0.05]], 8, 0, 0, 0, C.gold); K.block(0.12, 0.3, 0.12, 0, -0.75, 0, C.iron, 0, 0.03); }); };
// a sheet of drifting ice, some pieces with a ridge pushed up; or one berg
function propFloes(seed, big, r) {
  if (big) return propBerg(seed, 8 + r() * 5, 13 + r() * 9, true);
  // (a sheet that has broken up: plates that still fit each other, dark water in the cracks, a few crumbs round the edge)
  const L = [],
    a0 = r() * 6;
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const x = (i + 0.5 * (j & 1)) * 6.6 + (r() - 0.5) * 1.5,
        z = j * 5.7 + (r() - 0.5) * 1.5,
        d = Math.hypot(x, z) / 14;
      if (d < 1.05 && r() > 0.18 + 0.45 * d) L.push([x * (1 + 0.18 * d), z * (1 + 0.18 * d), (3.5 + r() * 0.5) * (1 - 0.25 * d), 0]);
    }
  for (let k = 0; k < 7; k++) {
    const a = r() * 6.3, d = 11 + r() * 8;
    L.push([Math.cos(a) * d, Math.sin(a) * d, 0.7 + r() * 0.9, r() * 6]);
  }
  if (bakedGeo('floe a')) {
    // (five plates from Blender, laid out as one mesh)
    return prop(seed, K => {
      L.forEach(([x, z, s, ry], i) => placed(K, { x: x * Math.cos(a0) - z * Math.sin(a0), z: x * Math.sin(a0) + z * Math.cos(a0), ry: ry || r() * 6 }, () => {
        const q0 = K.D.p.length, h = 0.9 + 0.32 * s;
        bakedInto(K, 'floe ' + 'abcde'[(i * 3 + seed) % 5]);
        for (let q = q0; q < K.D.p.length; q += 3) (K.D.p[q] *= s), (K.D.p[q + 1] *= h), (K.D.p[q + 2] *= s);
      }));
    });
  }
  return prop(seed, (K, C) => {
    for (const [x, z, s, ry] of L) {
      const hi = 0.5 + 0.07 * s + r() * 0.25;
      placed(K, { x: x * Math.cos(a0) - z * Math.sin(a0), z: x * Math.sin(a0) + z * Math.cos(a0), ry: ry || -a0 + (r() - 0.5) * 0.3 }, () => {
        pRock(K, 0, 0, [[-0.8, s * 0.82], [-0.02, s * 1.0], [hi * 0.62, s * 0.99], [hi, s * 0.9]], s > 2 ? 6 : 5, 0.2, i => (i < 1 ? C.iceDD : i === 1 ? C.iceD : C.ice), { jy: 0.05 });
        if (s > 2 && r() < 0.3) placed(K, { x: s * 0.2, y: hi - 0.12, z: -s * 0.15 }, () => pRock(K, 0, 0, [[0, s * 0.34], [s * 0.16, s * 0.22], [s * 0.3, s * 0.05]], 5, 0.35, (i, q) => (q % 2 ? C.ice : C.iceD), { jy: 0.06 }));
      });
    }
  });
}
// the wooden float and roof of a drifting lantern (the light in it is its own mesh)
const geoLantern = () => bakedGeo('lantern frame') || prop(64, (K, C) => {
  K.block(0.85, 0.13, 0.85, 0, 0.02, 0, C.wood, 0, 0.04);
  for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.24]) K.block(0.06, 0.5, 0.06, x, 0.32, z, C.dark, 0, 0.012);
  K.skin([[0.56, 0.42], [0.62, 0.42], [0.82, 0.1]].map(q => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * q[1], q[0], p[1] * q[1]])), C.red);
}).geometry;
// =================== the last of it: hulks, dream islands, reefs, and the black shapes in the lightning ===================
// a boat of an old loop (play/ending.js) or a burning one (guardians2.js). age 0 fresh .. 1 grown over: planks gone, mast shorter, weed
function propHulk(age, hull, burnt) {
  const nw = bakedLOD(burnt ? 'hulk burnt' : age < 0.3 ? 'hulk new' : age < 0.7 ? 'hulk grey' : 'hulk green', 80);
  if (nw) return nw;
  return prop(1 + ((Math.random() * 1000) | 0), (K, C) => {
    const h = burnt ? '#33241c' : hull || (age < 0.5 ? C.woodM : age < 0.8 ? '#5e5a44' : '#46564a'), d = pShade(h, 0.6), mh = burnt ? 4.6 : 5.4 * (1 - 0.6 * age);
    farBoat(K, { hull: h, deckC: d, sails: [], masts: [] });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) if (K.rnd() > 0.25 + age * 0.4) K.beam([[s * (0.72 + 0.1 * (k % 3)), 0.55, -1.7 + k * 1.15], [s * (0.95 + 0.08 * (k % 3)), 1.12 + K.rnd() * 0.3, -1.7 + k * 1.15]], [0.07, 0.07], 4, d, [0, 0, 1]);
    K.beam([[0, 0.4, -0.5], [0.06, mh * 0.6, -0.5], [0.2 * K.rnd(), mh, -0.45]], u => 0.13 - 0.05 * u, 5, burnt ? '#1f1714' : C.dark, [0, 0, 1]);
    K.beam([[-1.5 + age, mh * 0.72, -0.5], [1.2, mh * 0.62, -0.4]], [0.06, 0.06], 4, burnt ? '#1f1714' : C.dark);
    if (age < 0.85) K.quad([-1.2 + age, mh * 0.7, -0.5], [0.3, mh * 0.66, -0.47], [0.1, mh * 0.34, -0.35], [-0.9 + age, mh * 0.42, -0.25], burnt ? '#5a3a26' : pShade(C.sailD, 1 - age * 0.4));
    if (age > 0.4) for (let k = 0; k < 4; k++) placed(K, { x: (K.rnd() - 0.5) * 1.5, y: 0.75, z: (K.rnd() - 0.5) * 4 }, () => pRock(K, 0, 0, [[0, 0.5], [0.2, 0.4], [0.34, 0.1]], 5, 0.4, C.moss, { jy: 0.05 }));
  });
}
// (from Blender: islands as a child draws them, three of them)
const propDreamIsle = seed => bakedMesh('dream ' + 'abc'[((seed - 3) / 7) % 3 | 0]) || prop(seed, (K, C) => {
  const r = 10 + K.rnd() * 5;
  pRock(K, 0, 0, [[-3, r * 1.05], [0.3, r], [1.6, r * 0.86], [3.2, r * 0.45], [4, r * 0.1]], 9, 0.24, i => [C.wet, C.stoneL, '#6d8a6a', '#7d9a72'][Math.min(3, i)], { jy: 0.3 });
  for (const [x, z, s] of [[0, 0, 1.2], [-r * 0.35, r * 0.2, 0.8], [r * 0.3, r * 0.3, 0.7]]) {
    K.beam([[x, 1.6, z], [x + 0.1, 3 + s * 1.6, z]], [0.22 * s, 0.22 * s], 5, C.dark, [0, 0, 1]);
    for (let k = 0; k < 3; k++) K.turned([[3 + s * (0.6 + k * 1.5), (1.9 - k * 0.5) * s], [3 + s * (2.7 + k * 1.5), 0.05]], 6, x, 0, z, k % 2 ? '#4e6a4c' : '#5b7a56');
  }
});
// a piece of a quay, remembered
const propDeck = () => bakedMesh('deck') || prop(81, (K, C) => {
  for (let k = 0; k < 8; k++) K.block(0.6, 0.16, 3.5 + 0.3 * (K.rnd() - 0.5), -2.2 + k * 0.63, 0.06, 0, k % 3 ? C.wood : C.woodL, 0, 0.03);
  for (const z of [-1.3, 1.3]) K.block(5, 0.2, 0.22, 0, -0.12, z, C.dark, 0, 0.04);
  for (const x of [-2.2, 2.2]) for (const z of [-1.5, 1.5]) K.beam([[x, -2, z], [x, 0.7, z]], [0.15, 0.15], 6, C.woodM, [0, 0, 1]);
});
// the heads of a reef, all in one: L = [{x, z}, ...] in world places
// (ice: in the Frozen Reach no coral, but ice that lies just under)
const propReef = (L, ice) => prop(82, (K, C) => { for (const h of L) placed(K, { x: h.x, y: BAKE.off ? -0.7 : -0.5, z: h.z, ry: K.rnd() * 6 }, () => bakedInto(K, ice ? 'reef ice ' + ((K.rnd() * 2) | 0) : 'reef ' + ((K.rnd() * 3) | 0)) || pRock(K, 0, 0, [[-1.5, 2.6], [0.2, 2.1], [0.8, 1.5], [1.15, 0.5]], 6, 0.35, ice ? i => (i < 1 ? C.iceDD : i === 1 ? C.iceD : C.ice) : i => (i < 1 ? C.wet : i === 1 ? '#5d6b5e' : C.moss), { jy: 0.15 })); });
// ---------- black against the lightning (play/dread.js): one mesh each, every edge hard ----------
const DARKM = new THREE.MeshBasicMaterial({ color: 0x06080c, fog: false, side: THREE.DoubleSide });
function propDark(kind) {
  const nw = bakedGeo('dark ' + kind);
  if (nw) return new THREE.Mesh(nw, DARKM);
  const K = facetKit(kind.length * 7), k = '#000000';
  if (kind === 'arms') {
    for (let a = 0; a < 4; a++) {
      const x = (a - 1.5) * 9 + K.rnd() * 3, z = K.rnd() * 6, s = a % 2 ? 1 : -1, P = [];
      let px = x, py = -3, an = 0;
      for (let i = 0; i <= 16; i++) {
        P.push([px, py, z + Math.sin(i * 0.5 + a) * 0.8]);
        an += (0.02 + 0.3 * Math.pow(i / 16, 1.7)) * s;
        const st = 2.7 - i * 0.07;
        px += Math.sin(an) * st;
        py += Math.cos(an) * st;
      }
      K.beam(P, u => 2.3 * Math.pow(1 - u, 0.8) + 0.12, 6, k, [0, 0, 1]);
      // the suckers, along the inside of the curl
      for (let i = 3; i < 14; i++) K.block(1.1 - i * 0.06, 1.1 - i * 0.06, 0.8, P[i][0] + s * (2 - i * 0.12), P[i][1], P[i][2], k, 0, 0.2);
    }
  } else if (kind === 'ship') {
    // a three-master with her stern up, torn sails, somebody at the rail
    const r = [];
    for (const [x, w, y0, y1] of [[-17, 2.6, 1.5, 11], [-10, 3.8, -1, 8.6], [-9.6, 3.8, -1, 5.6], [2, 4, -1.4, 4.6], [11, 3, -0.6, 6], [16, 0.3, 2.6, 8]]) r.push([[x, y1, -w], [x, y0 + 2, -w * 0.8], [x, y0, 0], [x, y0 + 2, w * 0.8], [x, y1, w]]);
    K.skin(r, k);
    K.beam([[14, 7, 0], [24, 11.5, 0]], u => 0.45 - 0.25 * u, 4, k);
    for (const [x, h] of [[-7, 25], [3, 32], [11, 23]]) {
      K.beam([[x, 2, 0], [x - 0.6, h, 0]], u => 0.55 - 0.3 * u, 5, k, [0, 0, 1]);
      for (let s = 0; s < 3; s++) {
        const y = h - 2 - s * 7, w = 3.4 + s * 1.3;
        if (y < 9) break;
        K.beam([[x - w, y, 0.6], [x + w, y + 0.5, 0.6]], [0.22, 0.22], 4, k);
        const e = [-5.5, -3.1, -5.9, -2.4, -4.8, -5.7, -1.8].map(q => q * (0.75 + K.rnd() * 0.35));
        for (let q = 0; q < 6; q++) if (K.rnd() > 0.13) K.quad([x - w + (q * w) / 3, y, 0.7], [x - w + ((q + 1) * w) / 3, y, 0.7], [x - w * 0.92 + ((q + 1) * w * 0.92) / 3, y + e[q + 1], 1.3], [x - w * 0.92 + (q * w * 0.92) / 3, y + e[q], 1.3], k);
      }
      for (const s of [-4.5, 4.5]) K.beam([[x - 0.5, h - 1, 0], [x + s, 5.5, 3]], [0.07, 0.07], 3, k);
    }
    for (const x of [-13, -5, 6]) {
      K.block(0.8, 1.8, 0.7, x, x < -10 ? 11.3 : 6.2, 1, k, 0, 0.12);
      K.block(0.7, 0.7, 0.7, x, x < -10 ? 12.5 : 7.4, 1, k, 0, 0.12);
    }
  } else {
    // a back like a reef, ridged, and the fin
    const r = [];
    for (const [x, h, w] of [[-34, -0.5, 0.5], [-24, 1.8, 4], [-10, 3.4, 6.5], [6, 3.7, 7], [20, 2.2, 5], [33, -0.3, 0.6]]) r.push([[x, -2, -w], [x, h * 0.6, -w * 0.7], [x, h, 0], [x, h * 0.6, w * 0.7], [x, -2, w]]);
    K.skin(r, k);
    const F = [[-13, 2], [-7, 4], [-3, 8.5], [1.5, 15], [2.6, 14.2], [2.2, 11], [3.4, 9.4], [3, 6.6], [5.4, 4.6], [9, 2.5]];
    K.plate(F, (a, b, t) => [a, b, t * 0.5 * (1 - b / 18)], k);
    for (const [x, h] of [[-22, 1.9], [-17, 2.6], [13, 2.4], [18, 1.8], [23, 1.2]]) K.beam([[x - 1.6, h - 0.8, 0], [x + 1.4, h + 1.7, 0]], u => [0.3, 1.3 * (1 - u) + 0.05], 4, k);
  }
  return K.mesh(DARKM);
}
