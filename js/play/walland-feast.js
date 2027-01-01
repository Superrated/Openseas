// =====================================================================
//  WALLAND CHANGES BECAUSE OF HIM, AND THE FEAST (TRYOUT, stage 5 of docs/WALLAND-PLAN.md). Only there while Walland is (play/shapes-dev.js fetches this file with the island).
//  What he did leaves a mark one sees from the water. Nobody explains it. Each comes while he is not looking (fstUnseen):
//    the lamp burns (LND.s.j 4)        ships dare to come: one lies off the meadows, there is a jetty, and the mill turns
//    the cradle is there (LND.s.n 3)   at Krijn's hut a line of very small washing, and a boat with a dark sail beside his own
//    a race sailed (LND.s.r)           a mast on the arm of the bay with a flag for every one; and the children of the village race round a cask
//  THE FEAST: once two of these are there, now and then (fstWant). Flags, lanterns, a raft to dance on in the bay. FST.st: '' none, 'up' dressed, 'go' he is fetching them, 'end' the night of it
//    who goes where    FST.G. Tetje from the raft to the lighthouse: she minds the lamp, and only then Ymke comes down. Krijn from the mud, Auke from the mill: any order. The wind (which side
//                      of the cape), the tide (straight over the flats, or by the creek) and the way round decide it. Where the tall flag flies somebody waits
//    the lamps         seventeen of them float round the island, dark. Whoever sits with him lights each one he passes close by. They ask for nothing
//    the boats         of each landing he has been at come after him, in his own track (FST.trail)
//    the tune          each guest brings a part of it (fstTune); the harder she sails the livelier
//    the light         falls with what he has done, not with the clock: he cannot be too late
//    the end           on the raft, at nightfall: three pictures. The last is seen from a boat without a light, just outside (only if the cradle is where it belongs)
//  Cheap: every flag of the island is one order, so is every lantern, every glow, every light on the water, every small boat. Nothing is kept but LND.s. Test: tests/walland-feast.js
// =====================================================================
const FST = {
  S: BIG.Walland,
  st: '',
  t: 0,
  tod: 0,
  up: {}, // which places are dressed
  mark: {}, // which marks are there
  lit: 0,
  trail: [],
  boats: [],
  NEED: 150, // seconds of sailing after the last change before the flags are out
  // the raft in the bay, and the jetty at the mill
  RAFT: [34, 133],
  // the lamps on the water, round the south side and the cape (x, z)
  LAMPS: [[-30, 188], [-84, 200], [-146, 214], [92, 216], [152, 260], [224, 262], [286, 306], [388, 328], [452, 232], [512, 178], [624, 140], [672, 26], [606, -70], [-12, 268], [176, 338], [478, 330], [572, 240]],
  // small boats: where they lie. The first four stay in the bay
  BOATS: [['raft', 16, 126], ['raft', 52, 142], ['raft', 20, 145], ['raft', 56, 124], ['mill', -182, 186], ['mill', -176, 193], ['mill', -212, 190], ['hut', 312, 222], ['hut', 331, 224], ['cape', 0, 0], ['cape', 0, 0]]
};
Object.assign(LND.at, {
  raft: { x: 34, z: 141.2, nx: 0, nz: 1, gx: 34, gz: 133, back: 12.5 },
  mill: { x: -196, z: 189.4, nx: 0, nz: 1, gx: -196, gz: 183.4 }
});
WTD.DEEP.push([-196, 191, 11], [-238, 200, 10]);
WRC.STONES.push([-196, 181, 5], [-238, 199, 7]);
Object.assign(LND_SAY, {
  tetje: 'I mind the lamp tonight. Get her off that rock.',
  noTetje: 'And who minds my lamp? Send me Tetje.',
  krijn: 'Eel, for the table. Nobody need talk to me.',
  krijn2: 'So she came down. Then I sit forward.',
  ymke2: 'Him? Then I sit aft.',
  auke: 'Bread, still warm. Hold her level.',
  // at the first lamp they light
  ymke: 'Light them all. I knew them all.'
});
// (one person, one face: the same dice as in the harbour of the village, harbour-talk.js)
for (const [n, she] of [['Tetje', true], ['Auke', false]]) SEA_FACES[n] = { seed: [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), she };
// who sits where in her (x, y, z in the boat; y: how deep), and which way they look
FST.G = {
  tetje: { who: 'Tetje', home: 'raft', to: 'cape', seat: [-0.5, 0.52, 0.15, 0.5] },
  ymke: { who: 'Ymke', home: 'cape', to: 'raft', seat: [-0.5, 0.52, 0.2, 0.6] },
  krijn: { who: 'Krijn', home: 'hut', to: 'raft', seat: [0.1, 0.62, -2.1, 2.6] },
  auke: { who: 'Auke', home: 'mill', to: 'raft', seat: [0.62, 0.52, -0.35, -0.5] }
};
const FSB = {}; // what is built
const fstOn = () => !!FST.st;
const fstDown = k => FST.st !== '' && FST.G[k].s > 0; // (he or she is not at home)
const fstHere = () => lndHere() && Math.hypot(B.x - FST.S.x, B.z - FST.S.z) < 1400; // (within sight of the island)
const fstAboard = () => Object.values(FST.G).filter(g => g.s === 1);
// not in the picture, or too far off to see it come
const _fsV = new THREE.Vector3();
function fstUnseen(x, z, far) {
  const d = Math.hypot(B.x - FST.S.x - x, B.z - FST.S.z - z);
  if (d > (far || 420)) return true;
  camera.getWorldDirection(_fsV);
  const a = Math.abs(wrapA(Math.atan2(x + FST.S.x - camera.position.x, z + FST.S.z - camera.position.z) - Math.atan2(_fsV.x, _fsV.z)));
  return d > 90 && a > 1.5;
}
// ---------- building: shared shapes ----------
// a pennant to hang on a line: the cloth of the game's own flag, cut to a point. Its line at y 0, along x
function fstFlagGeo() {
  const Q = bakedGeo('mark flagpole').attributes.position.array, L = [];
  for (let i = 0; i < Q.length; i += 9) if (Math.min(Q[i], Q[i + 3], Q[i + 6]) > 0.08 && Math.min(Q[i + 1], Q[i + 4], Q[i + 7]) > 3.2 && Math.max(Q[i], Q[i + 3], Q[i + 6]) - Math.min(Q[i], Q[i + 3], Q[i + 6]) > 0.2) for (let j = 0; j < 9; j++) L.push(Q[i + j]);
  const A = new Float32Array(L);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < A.length; i += 3) (x0 = Math.min(x0, A[i])), (x1 = Math.max(x1, A[i])), (y0 = Math.min(y0, A[i + 1])), (y1 = Math.max(y1, A[i + 1]));
  for (let i = 0; i < A.length; i += 3) {
    const u = (A[i] - x0) / (x1 - x0), v = (A[i + 1] - y0) / (y1 - y0) - 0.5;
    A[i] = v * 0.62 * (1 - 0.86 * u);
    A[i + 1] = -u * 0.86;
    A[i + 2] *= 0.5;
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(A, 3));
  o.setAttribute('color', new THREE.BufferAttribute(new Float32Array(A.length).fill(1), 3));
  o.computeVertexNormals();
  return o;
}
const FST_COL = ['#c0432f', '#efe7da', '#f0bd45', '#2f7a78', '#d9853f', '#33608a'].map(c => new THREE.Color(c));
// many of one thing in one order. What is added to L is drawn: { x, y, z, ry, s, c } in metres from the middle of the island; up: goes up and down with the land
function fstCrowd(geo, mat, n, o) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  for (let i = 0, c = new THREE.Color(1, 1, 1); i < n; i++) m.setColorAt(i, c);
  m.frustumCulled = false;
  m.castShadow = false;
  m.visible = false;
  Object.assign(m, o);
  scene.add(m);
  return m;
}
// a rope from A to B that hangs k metres, with what hangs on it. every: how far apart; lamp: each how many-th is a lantern (0 none, 1 all)
function fstLine(P, place, A, B2, sag, every, lamp, s = 1) {
  const l = Math.hypot(B2[0] - A[0], B2[1] - A[1], B2[2] - A[2]), n = Math.max(3, Math.round(l / every)), at = t => [lerp(A[0], B2[0], t), lerp(A[1], B2[1], t) - Math.sin(t * Math.PI) * sag, lerp(A[2], B2[2], t)], ry = Math.atan2(-(B2[2] - A[2]), B2[0] - A[0]), q = Math.max(3, Math.min(8, Math.round(l / 3)));
  for (let i = 0; i < q; i++) {
    const a = at(i / q), b = at((i + 1) / q), d = Math.hypot(b[0] - a[0], b[2] - a[2]), e = Math.hypot(d, b[1] - a[1]);
    // (the post it is made of begins 0.4 below its own zero)
    const k = 0.24;
    P.push(['yard post1', ['#5a4632'], lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), ry, [0.24, e / 1.66, 0.24], 0, -Math.PI / 2 + Math.atan2(b[1] - a[1], d)]);
  }
  for (let i = 1; i < n; i++) {
    const p = at(i / n), L = lamp && i % lamp === 0;
    FSB[L ? 'L' : 'F'].push({ place, x: p[0], y: p[1], z: p[2], ry, s: L ? s * 0.95 : s, c: FST_COL[(i * 7 + FSB.F.length) % FST_COL.length], ph: i * 1.7 + A[0] });
  }
}
const fstPole = (P, x, y, z, h, w) => P.push(['yard pole1', [w || '#6b4830'], x, y + h - 1.24 * 1.15, z, 0, [1.15, 1.15, 1.15]]);
function* fstMake() {
  const S = FST.S, W = LND_WOOD;
  FSB.F = [];
  FSB.L = [];
  FSB.P = {};
  const hut = LND.at.hut, place = (k, P) => { const m = lndMesh(P); m.castShadow = false; m.visible = false; m.geometry.computeBoundingSphere(); (FSB.P[k] = m), WTD.g.add(m); };
  const turn = (p, x, z) => { const a = Math.atan2(p.nx, p.nz), c = Math.cos(a), s = Math.sin(a); return [p.gx + x * c + z * s, p.gz - x * s + z * c]; };
  // ---- the village: from pole to pole along the water, up to the tower of the church, out to the arm ----
  {
    const P = [], Q = [[-6, 92], [14, 86], [36, 79], [60, 79], [82, 90], [100, 110], [106, 132]].map(([x, z]) => { const y = cstY(x, z); fstPole(P, x, y - 0.4, z, 5.8); return [x, y + 5.3, z]; }), top = [-2, cstY(-2, 38) + 24, 38];
    for (let i = 0; i + 1 < Q.length; i++) fstLine(P, 'village', Q[i], Q[i + 1], 1.5, 1.7, 4, 2.1);
    for (const i of [0, 2, 4]) fstLine(P, 'village', top, Q[i], 5, 5, 1, 1.7);
    place('village', P);
    yield 0;
  }
  // ---- the lighthouse: lanterns from the gallery down to the edge of the cliff; flags over both landings ----
  {
    const P = [], L = [535, 56.5, 66];
    for (const [x, z] of [[560, 106], [508, 104], [568, 12], [516, 8], [590, 60]]) { const y = cstY(x, z); fstPole(P, x, y - 0.4, z, 4); fstLine(P, 'cape', L, [x, y + 3.6, z], 4, 6, 1, 1.8); }
    place('cape', P);
    for (const k of ['south', 'north']) {
      const p = LND.at[k], A = [], h = (x, z) => turn(p, x, z), a = h(-4.6, 0.9), b = h(4.4, 0.9), c = h(0, 0.4);
      for (const q of [a, b]) fstPole(A, q[0], 1.6, q[1], 5);
      fstLine(A, k, [a[0], 6.3, a[1]], [b[0], 6.3, b[1]], 0.9, 0.9, 3, 1);
      place(k, A);
      void c;
    }
    yield 0;
  }
  // ---- the hut: his roof to the poles of his nets, and only lanterns: he does not hang flags ----
  {
    const P = [], a = turn(hut, 3.4, 5.4), b = turn(hut, -4.4, 4.6), r = turn(hut, 0, 0.4), c = turn(hut, 7.6, -1.4);
    for (const q of [a, b, c]) fstPole(P, q[0], 0.8, q[1], 4.2);
    fstLine(P, 'hut', [r[0], 6.2, r[1]], [a[0], 4.8, a[1]], 0.7, 1.5, 1, 1);
    fstLine(P, 'hut', [r[0], 6.2, r[1]], [b[0], 4.8, b[1]], 0.7, 1.5, 1, 1);
    fstLine(P, 'hut', [a[0], 4.8, a[1]], [c[0], 4.8, c[1]], 0.7, 1.5, 1, 1);
    // (and round the back, to the open sea)
    const e = turn(hut, 4.6, -6.6), f = turn(hut, -7.4, -6);
    for (const q of [e, f]) fstPole(P, q[0], 0.2, q[1], 4.8);
    for (const q of [e, f]) fstLine(P, 'hut', [r[0], 6.2, r[1]], [q[0], 4.8, q[1]], 0.7, 1.5, 1, 1);
    fstLine(P, 'hut', [e[0], 4.8, e[1]], [f[0], 4.8, f[1]], 0.9, 1.5, 1, 1);
    place('hut', P);
    yield 0;
  }
  // ---- at the mill: the jetty (a mark: it stays), and what hangs over it at the feast ----
  {
    const g = (FSB.jetty = lndGroup(LND.at.mill)), L = [], Y = 2.1;
    g.visible = false;
    for (let k = -1; k <= 1; k++) L.push(['yard bay' + (2 + k), [k ? W[1] : W[0]], k * 2.4 - 1.2, Y, 0.2]);
    for (const x of [-3.5, 0, 3.5]) L.push(['yard pile2', [W[2]], x, Y - 0.1, 0.2]);
    for (let k = 0; k < 9; k++) { L.push(['yard bay' + (1 + (k % 3)), [W[k % 2]], 0, Y - 0.02 * k, -1.2 - k * 2.4, Math.PI / 2, [1, 1, 0.72]]); if (k % 2) L.push(['yard pile2', [W[2]], 0, Y - 0.15, -1.6 - k * 2.4, 0, [1, 1, 0.68]]); }
    L.push(['yard sacks1', ['#e0d4b8'], -2.6, Y, -0.5, 0.3, 1.5], ['yard sacks1', ['#d2c29c'], -2.9, Y, 0.5, 1.4, 1.4], ['yard sacks1', ['#e0d4b8'], -2.7, Y + 0.55, 0, 2.2, 1.35], ['yard barrel1', [W[0]], 2.8, Y, -0.6, 1], ['keep rope', null, 1.7, Y, -0.7, 0.4, 1], ['mark lampwalk', [W[2], '#8f887b'], 3.3, Y - 0.35, 0.9, 2.4, 0.9]);
    L.push(['yard cart1', ['#8a5a3a', '#8a5a3a', '#4a4038'], 0.1, Y - 0.2, -14, 0.1, 1.1]);
    g.add(lndMesh(L));
    const P = [], p = LND.at.mill, A = [turn(p, -3.9, 1), turn(p, 3.9, 1), turn(p, -1.3, -12), turn(p, 1.3, -12)];
    for (const q of A) fstPole(P, q[0], 1.2, q[1], 5.6);
    const hi = q => [q[0], 6.5, q[1]];
    fstLine(P, 'mill', hi(A[0]), hi(A[1]), 1, 0.95, 3, 1.1);
    fstLine(P, 'mill', hi(A[0]), hi(A[2]), 1.2, 1.1, 3, 1.1);
    fstLine(P, 'mill', hi(A[1]), hi(A[3]), 1.2, 1.1, 3, 1.1);
    place('mill', P);
    yield 0;
    // the ship that brought the grain
    const ship = (FSB.ship = bakedShip('tradecog', ['#7a5a40', '#e9dcc0', '#d9a441', '#c0432f'], 260));
    ship.scale.setScalar(1.5);
    ship.visible = false;
    scene.add(ship);
  }
  // ---- the mill's own sails: one pair for near and far, so they turn (and stand still) at every distance; on the feast a lantern on every arm ----
  {
    const m = (FSB.sails = new THREE.Mesh(bakedGeo('hero sails'), BLIGHT.mat()));
    m.castShadow = false;
    const g = (FSB.cap = new THREE.Group());
    g.position.set(-212 + Math.sin(FST.YAW) * 7.1, 33.6, 108 + Math.cos(FST.YAW) * 7.1);
    g.rotation.y = FST.YAW;
    g.scale.setScalar(1.5);
    g.add(m);
    WTD.g.add(g);
    for (let k = 0; k < 4; k++) for (const r of [6.7, 4.7, 2.7]) FSB.L.push({ place: 'mill', arm: k, r, s: 2.9, c: FST_COL[k], ph: 0, x: -212, y: 30, z: 115 });
    yield 0;
  }
  // ---- at Krijn's: the small washing, and whose boat is that? ----
  {
    const g = (FSB.wash = new THREE.Group()), L = [], p = hut, a = Math.atan2(p.nx, p.nz);
    g.position.set(S.x + p.gx, 0, S.z + p.gz);
    g.rotation.y = a;
    // (in front of the hut, so that it is seen from the water: everything on it far too small)
    for (const [n, c, x, z, a] of [['yard wash1', '#efe7da', -6.8, 2.6, 0.25], ['yard wash3', '#d8b9a0', 1.6, -5.4, 0.06]]) {
      const C = Math.cos(a), N = Math.sin(a);
      L.push([n, ['#6b5a48', c], x, 2.05, z, a, [0.86, 1.05, 0.86]], ['yard bay2', [W[1]], x - 2.6 * C, 1.62, z + 2.6 * N, a, [2.1, 1, 0.55]]);
      for (const q of [-2.1, 2.1]) L.push(['yard pile2', [W[2]], x + q * C, 1.55, z - q * N, a, [1, 1, 0.52]]);
    }
    const m = lndMesh(L);
    m.castShadow = false;
    g.add(m);
    g.visible = false;
    LND.g.add(g);
    FSB.dark = fstDark(0);
    yield 0;
  }
  // ---- on the arm of the bay: the mast, a flag for every race ----
  {
    const x = 122, z = 152, y = cstY(x, z), P = [];
    for (let k = 0; k < 2; k++) P.push(['yard pole1', ['#efe7da'], x, y + 6.5 + k * 7.4, z, 0, [1.7, 1, 1.7]]);
    P.push(['yard crates1', ['#8a7352'], x + 1.4, y, z + 0.6, 0.4, 1.1], ['stone boulder1', ['#7d8088', '#7d8f4a'], x - 0.6, y - 0.2, z, 0.4, 0.8]);
    const m = (FSB.mast = lndMesh(P));
    m.visible = false;
    m.castShadow = false;
    m.userData = { x, z, top: y + 14.6 };
    WTD.g.add(m);
    FSB.kids = [0, 1, 2].map(i => { const b = bakedShip('dinghy', [['#3f86c0', '#5f9a4a', '#d8472f'][i]], 160) || bayDinghy(i); b.visible = false; b.scale.setScalar(1.25); scene.add(b); return b; });
    FSB.cask = lndMesh([['yard barrel2', ['#d8452e'], 0, -0.15, 0, 0, 1.3], ['yard pole2', ['#8a6a4a'], 0, 0.4, 0, 0, [1, 1.9, 1]], ['old flag', null, 0.1, 2.7, 0, 0.6, 0.45]]);
    FSB.cask.visible = false;
    FSB.cask.castShadow = false;
    scene.add(FSB.cask);
    yield 0;
  }
  // ---- the raft ----
  {
    const g = (FSB.raft = new THREE.Group()), L = [], Y = 0.85, w = ['#a9794c', '#96683f', '#b98a58'];
    g.position.set(S.x + FST.RAFT[0], 0, S.z + FST.RAFT[1]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) L.push(['yard bay' + (1 + ((i + j) % 3)), [w[(i * 2 + j) % 3]], i * 2.4 - 4.8, Y, (j - 1) * 2.84]);
    for (const x of [-4.2, -1.4, 1.4, 4.2]) for (const z of [-3.9, 3.9]) L.push(['yard barrel2', ['#7b5a3e'], x, -0.35, z, x, [1.5, 1.2, 1.2]]);
    const C = [[-4.6, 4], [4.6, 4], [-4.6, -4], [4.6, -4]];
    for (const [x, z] of C) L.push(['yard pole1', [W[2]], x, Y + 4.6, z, 0, [1.1, 0.7, 1.1]]);
    L.push(['yard pole1', [W[2]], 0, Y + 7.6, 0, 0, [1.3, 1.05, 1.3]]);
    L.push(['yard stall1', ['#8a5a3a', '#c0432f'], -2.9, Y + 0.85, -3.3, 0, 0.95], ['yard bench1', ['#8a5a3a'], 4.1, Y + 0.2, -1.6, -Math.PI / 2, 1.1], ['yard barrel1', [W[0]], 3.8, Y, -3.5, 1], ['yard barrel1', [W[1]], 2.9, Y, -3.7, 2], ['yard fruit1', null, -2.6, Y, -2.2, 0.4, 1]);
    g.add(lndMesh(L));
    const R = [], r0 = FST.RAFT, far = [[], []];
    for (const [i, j] of [[0, 1], [1, 3], [3, 2], [2, 0]]) fstLine(R, 'raft', [r0[0] + C[i][0], Y + 5.2, r0[1] + C[i][1]], [r0[0] + C[j][0], Y + 5.2, r0[1] + C[j][1]], 0.9, 0.95, 3, 1);
    for (const c of C) fstLine(R, 'raft', [r0[0], Y + 8.6, r0[1]], [r0[0] + c[0], Y + 5.2, r0[1] + c[1]], 0.5, 1.6, 1, 1.05);
    const rope = lndMesh(R);
    rope.position.set(-r0[0], 0, -r0[1]);
    g.add(rope);
    void far;
    // those who dance: two rings, one in the other
    const ring = (n, r, q) => { const F = { p: [], c: [], l: [] }, rg = rng(q); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; folkInto(F, Math.sin(a) * r, 0, Math.cos(a) * r, a + Math.PI * (q & 1), null, rg, i % 4 === 3 ? 0.8 : 1.05); } const m = folkMesh(F); m.position.set(0.4, Y, 0.5); g.add(m); return m; };
    FSB.ring = [ring(7, 2.7, 77)];
    // and those who watch, at the edge
    const F = { p: [], c: [], l: [] }, rg = rng(412);
    for (const [x, z, a] of [[-3.9, 1.2, 1.6], [-4, 0, 1.4], [3.9, 2.9, -2.4], [-2.2, -2.9, 0.4], [-3.3, -3, 0.2]]) folkInto(F, x, Y, z, a, null, rg, 1.05);
    g.add(folkMesh(F));
    g.visible = false;
    scene.add(g);
    // (by night the lanterns over them shine on all of this: play/walland-feast.js, fstWarm)
    FSB.warm = [];
    g.traverse(m => { if (m.isMesh) fstOwn(m); });
    const who = new THREE.Object3D();
    who.position.set(1.4, Y, 3.5);
    g.add(who);
    g.userData = { who };
    LNB.raft = g;
    yield 0;
  }
  // ---- the four he fetches ----
  for (const k in FST.G) {
    const q = FST.G[k], m = (q.m = lndWho(q.who));
    fstOwn(m, 1);
    m.visible = false;
    scene.add(m);
    q.s = 0;
    yield 0;
  }
  {
    const who = new THREE.Object3D();
    who.position.set(0.7, 2.1, 0.7);
    FSB.jetty.add(who);
    FSB.jetty.userData = { who };
    LNB.mill = FSB.jetty;
  }
  // ---- where somebody waits: a tall flag ----
  FSB.tall = {};
  for (const [k, x, z, y] of [['hut', ...turn(hut, -3.2, 4.6), 1.4], ['mill', ...turn(LND.at.mill, 3.4, -1), 1.9], ['south', ...turn(LND.at.south, 4.3, 0.2), 2], ['north', ...turn(LND.at.north, 4.3, 0.2), 2], ['raft', FST.RAFT[0] + 4.3, FST.RAFT[1] - 3.6, 0.8]]) {
    const m = lndMesh([['mark flagpole', ['#8f887b', '#c0432f', '#f0bd45'], 0, 0, 0, 0, [2.1, 2.4, 2.1]]]);
    m.position.set(S.x + x, y, S.z + z);
    m.castShadow = false;
    m.visible = false;
    scene.add(m);
    FSB.tall[k] = m;
  }
  yield 0;
  // ---- the crowds: flags, lanterns, rafts of the lamps, small boats, the light on the water, the glow ----
  const unlit = new THREE.MeshBasicMaterial({ vertexColors: true });
  unlit.userData.noPoly = true;
  FSB.flags = fstCrowd(fstFlagGeo(), BLIGHT.mat(false, false, false, true), FSB.F.length + 5);
  FSB.lamps = fstCrowd(bakedGeo('lantern paper'), unlit, FSB.L.length + FST.LAMPS.length + 30);
  FSB.rafts = fstCrowd(bakedGeo('lantern frame'), BLIGHT.mat(false, false, false, true), FST.LAMPS.length);
  {
    // a small boat with two in it, and a lantern on a stick
    const F = { p: [], c: [], l: [] }, rg = rng(905);
    folkInto(F, -0.9, -0.1, 0, Math.PI / 2, null, rg, 0.95);
    folkInto(F, 0.8, -0.1, 0, Math.PI / 2, null, rg, 1);
    const who = new THREE.BufferGeometry();
    who.setAttribute('position', new THREE.Float32BufferAttribute(F.p, 3));
    who.setAttribute('color', new THREE.Float32BufferAttribute(F.c, 3));
    who.computeVertexNormals();
    const hull = lndMesh([['yard skiff1', ['#d9cdb4', '#a8452f'], 0, 0, 0, 0, 1.15], ['yard pole2', ['#6b4830'], 2.1, 1.3, 0, 0, [0.9, 1.5, 0.9]]]).geometry, join = n => { const A = hull.attributes[n].array, C = who.attributes[n].array, O = new Float32Array(A.length + C.length); O.set(A); O.set(C, A.length); return new THREE.BufferAttribute(O, 3); }, g = new THREE.BufferGeometry();
    for (const n of ['position', 'normal', 'color']) g.setAttribute(n, join(n));
    FSB.fleet = fstCrowd(g, BLIGHT.mat(false, false, false, true), FST.BOATS.length);
    // (those that go with him have a sail: the dinghies of the game, in two colours)
    FSB.dink = ['#c0432f', '#e2a23a'].map(c => fstCrowd(bakedDye('dinghy', [c]), BLIGHT.mat(false, false, false, true), 4));
    FSB.wash2 = fstCrowd(BAY_WG, BAY_WASH, FST.BOATS.length, { renderOrder: 3 });
  }
  yield 0;
  {
    const q = new THREE.MeshBasicMaterial({ map: GD_GLOW, color: 0xff9a3c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false });
    FSB.pool = fstCrowd(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), q, 90, { renderOrder: 4 });
    const n = FSB.L.length + FST.LAMPS.length + 40, g = new THREE.BufferGeometry(), m = new THREE.PointsMaterial({ map: GD_GLOW, size: 1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
    // (each its own size; far off never less than a few dots: a light is seen from further than its lantern)
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float aS;\nvoid main() {').replace('#include <fog_vertex>', 'gl_PointSize=min(max(gl_PointSize*aS,step(0.01,aS)*4.0),220.0);\n#include <fog_vertex>');
    };
    FSB.glow = new THREE.Points(g, m);
    FSB.glow.frustumCulled = false;
    FSB.glow.visible = false;
    FSB.glow.renderOrder = 5;
    scene.add(FSB.glow);
  }
  FSB.o = new THREE.Object3D();
  FSB.o.rotation.order = 'YXZ';
  FSB.q = new THREE.Color();
  FSB.sea = FST.LAMPS.map(([x, z], i) => ({ x, z, i, on: 0, k: 0 }));
  FST.boats = FST.BOATS.map(([k, x, z], i) => ({ k, x, z, x0: x, z0: z, i, h: i * 1.7, sp: 0, go: false }));
  FSB.made = true;
}
// its own copy of a material, to be lit by the lanterns near it
function fstOwn(m, each) {
  const o = m.material, q = (fstOwn.M = fstOwn.M || new Map());
  if (each || !q.has(o)) { const c = o.clone(); c.onBeforeCompile = o.onBeforeCompile; c.customProgramCacheKey = () => o.uuid; c.userData = o.userData; if (each) return (m.material = c); q.set(o, c); FSB.warm.push(c); }
  m.material = q.get(o);
}
FST.YAW = -0.42; // (the way the mill looks: south, a little to the west)
// her boat: a skiff with a dark sail. 1: with herself in it, and what she carries
function fstDark(her) {
  const g = new THREE.Group(), cloth = new THREE.Mesh(rivalGeo(5), rivalCloth(0x3a2c33, 0x54434c, -1));
  g.add(lndMesh([['yard skiff1', ['#3f352e', '#4a3b3a'], 0, 0, 0, Math.PI / 2, 1.35], ['yard pole1', ['#4a3a2c'], 0, 5.4, -1.1, 0, [0.9, 0.78, 0.9]]]));
  sailSet(cloth.geometry, 5, [0, 1.5, -1.05], [0, 6.1, -1.1], [0, 1.4, her ? 1.1 : 2.2], 0.3, 0, 0);
  cloth.frustumCulled = false;
  g.add(cloth);
  g.visible = false;
  if (her) {
    const F = { p: [], c: [], l: [] }, cols = ['#c98f68', '#4a4f63', '#3a3d4a', '#2c2620', '#6b3f3a'], K = { p: [], c: [], soft: [] };
    for (const [n, hk] of [['legs s', 0], ['top shawl', 0], ['arm carry', 0], ['arm carry', 2], ['job baby', 0], ['head b', 1], ['hat scarf', 1]]) folkPart(K, n, cols, hk === 1 ? 1.6 : 1.06, 1, 0, hk === 2, 1, hk === 1 ? y => (FOLK_Y(1.13) - 0.012 + (y - 1.13) * 1.45) * 1.1 : y => FOLK_Y(y) * 1.1);
    for (let i = 0; i < K.p.length; i += 3) F.p.push(K.p[i], K.p[i + 1], K.p[i + 2]), F.c.push(K.c[i], K.c[i + 1], K.c[i + 2]), F.l.push(0, 0, 0, 10);
    const m = folkMesh(F);
    m.position.set(0, 0.72, 1.7);
    fstOwn(m, 1);
    m.material.color.setRGB(3, 2, 1.3);
    g.add(m);
    // (a lamp under a cloth, at her feet)
    const l = gdGlow(0xff9a48, 2.2);
    l.position.set(0.2, 0.95, 0.9);
    l.material.opacity = 0.75;
    g.add(l);
    g.userData.her = m;
  }
  scene.add(g);
  return g;
}
// ---------- the marks ----------
function fstMarks(now) {
  const S = LND.s, M = FST.mark, on = (k, w, x, z) => { if (w && !M[k] && (now || fstUnseen(x, z))) (M[k] = 1), (FST.since = 0); if (!w) M[k] = 0; };
  on('mill', S.j === 4 && !LND.dark, -205, 175);
  on('wash', S.n === 3, 320, 236);
  on('mast', (S.r || 0) > 0, 122, 152);
}
const fstCount = () => FST.mark.mill + FST.mark.wash + FST.mark.mast || 0;
function fstMarkTick(dt, X, Z) {
  const M = FST.mark, S = FST.S, d = (x, z) => Math.hypot(x - X, z - Z), over = Math.abs(X) < 480 && Z < -90;
  // the mill. (The island's own sails are taken off: these stand in for them at every distance)
  const e = ISL.find(q => q.o.big === 'Walland' && q.o.form.i === FSB.mi);
  if (e && e.lab && e.lab.anim && e.lab.anim.sails) e.lab.anim.sails.visible = false;
  FSB.cap.visible = d(-212, 108) < 900 && !over;
  FSB.ms = lerp(FSB.ms || 0, M.mill ? 0.55 + 0.35 * (WX.loc.ws || 0.6) : 0, Math.min(1, dt * 0.4));
  FSB.sails.rotation.z += FSB.ms * dt;
  FSB.jetty.visible = !!M.mill && d(-196, 180) < 620 && !over;
  const sh = FSB.ship;
  sh.visible = !!M.mill && d(-238, 199) < 700 && !over;
  if (sh.visible) {
    const x = S.x - 238, z = S.z + 200, y = seaY(x, z);
    sh.position.set(x, y - 0.1, z);
    sh.rotation.set(0.02 * Math.sin(time * 0.7), 1.9 + 0.06 * Math.sin(time * 0.13), 0.03 * Math.sin(time * 0.9), 'YXZ');
  }
  // the washing, and the boat beside his
  FSB.wash.visible = !!M.wash && d(320, 236) < 420 && !over;
  const D1 = FSB.dark;
  D1.visible = FSB.wash.visible && !(FST.st === 'end' || (FST.st === 'go' && DARK > 0.5)); // (at the feast she is somewhere else)
  if (D1.visible) {
    const x = S.x + 309, z = S.z + 226.5, b = wtdBed(309, 226.5) + WTD.vis + 0.1, w = seaY(x, z), dry = b > w - 0.1;
    D1.position.set(x, Math.max(b, w - 0.15), z);
    D1.rotation.set(0, 2.1, dry ? 0.16 : 0.05 * Math.sin(time), 'YXZ');
  }
  // the flags of the races, one above the other
  FSB.mast.visible = !!M.mast && d(122, 152) < 800 && !over;
  // and the children, round their cask
  const kids = !!M.mast && DARK < 0.5 && !wrcBusy() && FST.st !== 'go' && FST.st !== 'end' && d(72, 158) < 330 && !over;
  FSB.cask.visible = kids;
  if (kids) FSB.cask.position.set(S.x + 84, seaY(S.x + 84, S.z + 168), S.z + 168), (FSB.cask.rotation.z = 0.08 * Math.sin(time));
  FSB.kids.forEach((b, i) => {
    b.visible = kids;
    if (!kids) return;
    const a = time * (0.2 + 0.006 * Math.sin(time * 0.1 + i * 2)) + i * 0.5 + 0.25 * Math.sin(time * 0.09 + i * 2.1), at = q => [66 + Math.cos(q) * (26 + i * 1.5), 158 + Math.sin(q) * (15 + i)], p = at(a), q = at(a + 0.06), x = S.x + p[0], z = S.z + p[1];
    b.position.set(x, seaY(x, z), z);
    b.rotation.set(0, Math.atan2(-(q[0] - p[0]), -(q[1] - p[1])), 0.16 + 0.05 * Math.sin(time * 1.7 + i), 'YXZ');
  });
}
// ---------- the feast: dressed, begun, over ----------
const FST_PLACES = { village: [40, 90], cape: [535, 66], south: [548, 124], north: [562, -18], hut: [320, 234], mill: [-200, 178], raft: [34, 133] };
function fstDress(now) {
  FST.st = 'up';
  FST.over = 0;
  FST.up = {};
  if (now) for (const k in FST_PLACES) FST.up[k] = 1;
  FST.tod = 0;
  FST.lit = 0;
  FST.trail.length = 0;
  FST.said = {};
  for (const q of FSB.sea) (q.on = 0), (q.k = 0);
  for (const k in FST.G) Object.assign(FST.G[k], { s: 0, hop: 0 });
  for (const b of FST.boats) Object.assign(b, { x: b.x0, z: b.z0, go: false, sp: 0 });
}
function fstUndress() {
  FST.st = '';
  FST.over = 0;
  FST.up = {};
  FST.rest = 2400;
  for (const k in FST.G) FST.G[k].s = 0;
}
// now and then, by day, when he is under way and has nothing in hand
function fstWant(dt) {
  const S = LND.s;
  if (wrcBusy() && FST.st) return fstUndress(), (FST.rest = 300);
  // (not taken up before dark: then it is over, and the flags come down where he is not looking)
  if (FST.st === 'up' && DARK > 0.6 && (WX.tod > 0.8 || WX.tod < 0.2)) FST.over = 1;
  // (the night of it ends when he has sailed about in it for a while, or is gone)
  if (FST.st === 'end' && LND.st === 'sail' && ((FST.t += dt) > 240 || LND.far > 700)) FST.over = 1;
  if (FST.over) {
    for (const k in FST_PLACES) if (FST.up[k] && fstUnseen(...FST_PLACES[k], 260)) FST.up[k] = 0;
    if (!Object.values(FST.up).some(v => v)) fstUndress(), (FST.rest = LND.s.f ? 2400 : 900);
    return;
  }
  if (FST.st) return;
  if (FST.rest > 0) FST.rest -= dt;
  const free = fstCount() >= 2 && S.j === 4 && LND.st === 'sail' && !lndBusy() && !wntRun() && !(FST.rest > 0) && WX.tod > 0.28 && WX.tod < 0.66 && (WX.stS || 0) < 0.3;
  if (free && B.speed > 1) FST.since = (FST.since || 0) + dt;
  if (free && FST.since > FST.NEED) fstDress();
}
function fstBegin() {
  FST.st = 'go';
  FST.t = FST.over = 0;
  FST.tod = clamp(WX.tod, 0.6, 0.7);
  if (!LND.s.f) LND.s.f = 0;
}
const fstLast = () => ['ymke', 'krijn', 'auke'].every(k => FST.G[k].s > 0);
// how dark it should be by now
const fstHour = () => { const G = FST.G, n = ['ymke', 'krijn', 'auke'].filter(k => G[k].s > 0).length; return [0.69, 0.727, 0.758, 0.786][n]; };
function fstHop(k, to) {
  const g = FST.G[k];
  g.from = new THREE.Vector3();
  fstSpot(g, g.s, g.from);
  g.s = to;
  g.hop = 0.001;
  thud(0.15);
}
// where somebody is (world), in state s: 0 at home, 1 aboard, 2 where he wanted to be
function fstSpot(g, s, v) {
  if (s === 1) {
    boat.updateWorldMatrix(true, false);
    return v.set(g.seat[0], g.seat[1], g.seat[2]).applyMatrix4(boat.matrixWorld);
  }
  const k = s === 0 ? g.home : g.to, K = k === 'cape' ? LND.side || 'south' : k, o = LNB[K];
  o.updateWorldMatrix(true, false);
  if (k === 'hut') v.set(-0.3, 1.57, 4.1);
  else if (k === 'raft') v.set({ tetje: 1.4, ymke: 2.6, krijn: 3.7, auke: -2.6 }[g.k], 0.85, { tetje: 3.5, ymke: 3.5, krijn: 3.2, auke: 3.2 }[g.k]);
  else v.set(0.7, k === 'mill' ? 2.1 : 2.3, 0.7);
  return v.applyMatrix4(o.matrixWorld);
}
for (const k in FST.G) FST.G[k].k = k;
const fstSay = k => { const g = FST.G[k.replace(/\d/, '')]; FST.talks = g; sayNow(g.who, LND_SAY[k]); };
// with guests aboard the captain stays awake, and looks at the one who speaks (play/hero-life.js)
{
  const _h = heroCompany;
  heroCompany = function () {
    const r = _h.apply(this, arguments);
    if (!FST.st || !fstHere()) return r;
    if (HB.talk > 0 && FST.talks && FST.talks.s === 1 && FST.talks.m) return FST.talks.m.position;
    return r || fstAboard().length > 0;
  };
}
// alongside. Gives the bar, or nothing when there is no feast
function fstMeet() {
  if (FST.st !== 'up' && FST.st !== 'go' && FST.st !== 'end') return null;
  const G = FST.G, K = LND.k, off = [['Cast off', () => lndGo(), 1]];
  if (K !== 'raft' && K !== 'mill' && K !== 'hut' && K !== 'north' && K !== 'south') return null;
  if (FST.st === 'end') return K === 'raft' ? [['Stay till morning', fstMorning, 1], lndLeave] : off;
  if (FST.st === 'up') fstBegin();
  const join = k => { for (const b of FST.boats) if (b.k === k) b.go = true; };
  lndCheer();
  if (K === 'raft') {
    let n = 0;
    for (const k of ['ymke', 'krijn', 'auke']) if (G[k].s === 1) setTimeout(() => fstHop(k, 2), 300 + 450 * n++);
    if (G.tetje.s === 0) fstHop('tetje', 1), fstSay('tetje');
    if (['ymke', 'krijn', 'auke'].every(k => G[k].s === 2 || G[k].s === 1)) return fstEnd(), [];
    return n || ['ymke', 'krijn', 'auke'].some(k => G[k].s === 2) ? [lndLeave, ['Stay here', fstEnd]] : off;
  }
  if (K === 'mill') {
    if (G.auke.s === 0) fstSay('auke'), fstHop('auke', 1);
    join('mill');
  }
  if (K === 'hut') {
    if (G.krijn.s === 0) fstSay(G.ymke.s === 1 ? 'krijn2' : 'krijn'), fstHop('krijn', 1);
    join('hut');
  }
  if (K === 'north' || K === 'south') {
    if (G.tetje.s === 1) {
      fstHop('tetje', 2);
      if (G.ymke.s === 0) setTimeout(() => { if (G.krijn.s === 1) fstSay('ymke2'); fstHop('ymke', 1); }, 900);
      const p = LND.at[K];
      for (const b of FST.boats) if (b.k === 'cape') (b.go = true), (b.x = p.x + p.nx * 5 + 9 * (b.i % 2 ? 1 : -1)), (b.z = p.z + p.nz * 5);
    } else if (G.ymke.s === 0) sayNow('Ymke', LND_SAY.noTetje);
  }
  return off;
}
// nightfall, on the raft
function fstEnd() {
  const dk = $('lndDark'), S = FST.S, R = FST.RAFT, G = FST.G;
  lndBar([]);
  FST.st = 'end';
  FST.t = 0;
  LND.wait = 3.2;
  LND.then = () => {
    dk.classList.add('on');
    LND.wait = 0.9;
    LND.then = () => {
      FST.tod = WX.tod = 0.885;
      fstRound();
      const her = LND.s.n === 3, w = (x, y, z) => [S.x + x, y, S.z + z];
      if (her) {
        if (!FSB.her) FSB.her = fstDark(1);
        FSB.her.position.set(S.x + FST.HER[0], 0, S.z + FST.HER[1]);
        FSB.her.rotation.y = -Math.PI / 2 + 0.25; // (across the picture, her bow to the right)
        FSB.her.userData.her.rotation.y = 3.25; // (and her face to the lights)
      }
      FST.her = her ? 1 : 0;
      cutPlay([
        // from his own boat: who dances
        { cut: 'none', lens: [46, 40], shake: 0.1, hush: 0.6, min: 6.5, from: w(R[0] + 7, 3.4, R[1] + 17), to: w(R[0] - 5, 3, R[1] + 15.5), look: w(R[0], 2.9, R[1]), lines: [''], on: () => dk.classList.remove('on') },
        // and back, and up, until the whole bay is in it
        { cut: 'none', lens: [44, 50], shake: 0.05, hush: 0.6, min: 8.5, from: w(R[0] + 4, 5, R[1] + 26), to: w(R[0] + 16, 17, R[1] + 74), look: k => w(R[0] - 2 * k, 5 + 6 * k, R[1] - 20 * k), lines: [''], on: () => musicLift(1.2) },
        her && { cut: 'fade', lens: [40, 35], shake: 0.08, hush: 0.85, min: 8.5, from: w(FST.HER[0] + 0.8, 2.6, FST.HER[1] + 9.6), to: w(FST.HER[0] - 0.2, 2.4, FST.HER[1] + 7.6), look: w(R[0] + 1, 7.5, R[1]), lines: [''], on: () => setTimeout(() => SX.C && voxSay('baby', 0.35, -0.1), 3600) }
      ].filter(Boolean), () => {
        LND.s.f = (LND.s.f || 0) + 1;
        if (LND.st === 'lie') lndBar([['Stay till morning', fstMorning, 1], lndLeave]);
      });
    };
  };
  return null;
}
FST.HER = [58, 226];
// where those that go with him sail: metres ahead of him, metres to one side
FST.FORM = [[34, 6.5], [44, -8], [56, 10.5], [66, -12], [78, 4]];
// the boats in a wide ring round the raft
function fstRound() {
  FST.boats.forEach((b, i) => { const a = 2.15 + (i / (FST.boats.length - 1)) * 5.2; /* (not where he looks from) */ b.ring = a; b.go = true; if (i > 3) (b.x = FST.RAFT[0] + Math.cos(a) * 24), (b.z = FST.RAFT[1] + Math.sin(a) * 19 + 2); });
}
function fstMorning() {
  const dk = $('lndDark');
  lndBar([]);
  dk.classList.add('on');
  LND.wait = 1.3;
  LND.then = () => {
    fstUndress();
    FST.tod = 0;
    FST.her = 0;
    WX.tod = 0.262;
    LND.wait = 0.5;
    LND.then = () => { dk.classList.remove('on'); musicLift(1); if (LND.st === 'lie') lndGo(); };
  };
}
// ---------- where to: the pin is for whoever he steers for; he chooses ----------
function fstNext() {
  if (FST.st !== 'go' || LND.st === 'lie') return null;
  const G = FST.G, L = [], X = B.x - FST.S.x, Z = B.z - FST.S.z, all = fstLast();
  if (!all) {
    if (G.ymke.s === 0 && LND.side) L.push([G.tetje.s === 1 ? 'The lighthouse' : 'Ymke', LND.at[LND.side], 'c']);
    if (G.krijn.s === 0) L.push(['Krijn', LND.at.hut, 'h']);
    if (G.auke.s === 0) L.push(['Auke, at the mill', LND.at.mill, 'm']);
  }
  if (all || G.ymke.s === 1 || G.krijn.s === 1 || G.auke.s === 1 || G.tetje.s === 0) L.push(['The feast', LND.at.raft, 'r']);
  let b = null;
  for (const [name, p, k] of L) {
    const s = (k === 'r' && !all ? 0.7 : 0) + Math.abs(wrapA(Math.atan2(-(p.x - X), -(p.z - Z)) - B.h)) + Math.hypot(p.x - X, p.z - Z) / 900 - (FST.pin === k ? 0.45 : 0);
    if (!b || s < b.s) b = { s, name, p, k };
  }
  if (!b) return null;
  FST.pin = b.k;
  return Object.assign(lndW(b.p), { name: b.name, r: 20 });
}
// ---------- every frame ----------
function fstLampsOnWater(dt, X, Z) {
  const S = FST.S, on = FST.st === 'go' || FST.st === 'end', who = fstAboard();
  for (const q of FSB.sea) {
    const d = Math.hypot(q.x - X, q.z - Z);
    if (FST.st === 'go' && !q.on && d < 13 && who.length && LND.st === 'sail') {
      q.on = 1;
      FST.lit++;
      chime([[62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90][Math.min(12, FST.lit - 1)]], 0.1, 0.12); // (each a step higher)
      if (SX.C) marimba(mtof(50 + [0, 7, 4, 9][FST.lit % 4]), 0.08);
      buzz(12);
      FST.spark = { q, t: 0, from: _fsV.copy(who[0].m.position).clone() };
      if (FST.G.ymke.s === 1 && !FST.said.ymke) (FST.said.ymke = 1), fstSay('ymke');
    }
    q.k += ((q.on ? 1 : 0) - q.k) * Math.min(1, dt * 2.5);
    q.seen = on || (FST.st === 'up' && FST.up.raft);
    const x = S.x + q.x, z = S.z + q.z, g = wtdBed(q.x, q.z) + WTD.vis;
    q.y = Math.max(g, seaY(x, z));
  }
}
const fstFree = (x, z) => !!WRF.D && wrcRead(WRF.D, x, z) > 9 && wtdBed(x, z) + WTD.v < -0.9 && !WRC.STONES.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 4) && !ROCKS.some(e => Math.hypot(e.o.x - FST.S.x - x, e.o.z - FST.S.z - z) < e.o.s * 1.35 + 4) && Math.hypot(x - FST.RAFT[0], z - FST.RAFT[1]) > 13;
function fstFleet(dt) {
  const S = FST.S, T = FST.trail, X = B.x - S.x, Z = B.z - S.z;
  if (FST.st === 'go' && LND.st !== 'lie') {
    const l = T[0];
    if (!l || Math.hypot(l[0] - X, l[1] - Z) > 2) T.unshift([X, Z]), T.length > 130 && T.pop();
  }
  FST.gh = FST.gh === undefined ? B.h : FST.gh + wrapA(B.h - FST.gh) * Math.min(1, dt * 0.7); // (they do not follow every twitch of his helm)
  let n = 0, m = 0;
  for (const b of FST.boats) {
    b.vis = b.k === 'raft' ? !!FST.up.raft : b.k === 'cape' ? b.go : !!FST.up[b.k] && (b.k !== 'mill' || FST.mark.mill);
    if (!b.vis) continue;
    let tx = b.x0, tz = b.z0, want = 0;
    if (b.ring !== undefined && FST.st === 'end') {
      // slowly round the raft, not over the spot where he lies
      const a = b.ring + 0.1 * Math.sin(time * 0.1 + b.i), r = b.i % 2 ? 1 : 0.8;
      tx = FST.RAFT[0] + Math.cos(a) * 25 * r;
      tz = FST.RAFT[1] + 2 + Math.sin(a) * 20 * r;
      if (Math.abs(tx - 34) < 9 && tz > 135 && tz < 152) tz = 156;
      want = clamp(Math.hypot(tx - b.x, tz - b.z) * 0.3, 0, 2);
    } else if (b.go && b.k !== 'raft' && FST.st === 'go') {
      // in his track, each behind the one before
      // but where there is room most of them sail up, to both sides and a little ahead of him, in the picture (it is narrow); never in his way
      const k = Math.min(T.length - 1, 8 + n * 5), q = m++, [fw0, lat0] = FST.FORM[q % 5], lat = lat0 + 1.5 * Math.sin(time * 0.13 + q * 2), fw = fw0 + 4 * Math.sin(time * 0.17 + q), fx = -Math.sin(FST.gh), fz = -Math.cos(FST.gh), ax = X + fx * fw - fz * lat, az = Z + fz * fw + fx * lat,
        room = q < 5 && LND.st === 'sail' && B.speed > 2 && Math.abs(wrapA(B.h - FST.gh)) < 0.9 && [[0, 0], [14, 0], [0, 6]].every(([f, l]) => fstFree(ax + fx * f - fz * l, az + fz * f + fx * l)) && wntClear(X, Z, ax, az);
      b.room = clamp((b.room || 0) + (room ? dt : -2 * dt), 0, 2);
      const p = b.room > 1 ? [ax, az] : T[k];
      if (b.room <= 1) n++;
      if (p) {
        const side = Math.sin(time * 0.3 + b.i * 2) * 1.6;
        tx = p[0] + side;
        tz = p[1] - side;
        const d = Math.hypot(tx - b.x, tz - b.z);
        want = clamp(d * 0.5 + (b.room > 1 ? B.speed * 0.85 : 0), 0, Math.max(5, B.speed * 1.45 + 2));
        if (d > 160 && Math.hypot(b.x - X, b.z - Z) > 150) (b.x = tx), (b.z = tz); // (nobody is left behind: who cannot be seen is simply there)
      }
    }
    if (b.room > 1 && Math.hypot(tx - b.x, tz - b.z) < 9) {
      // (close to where she wants to be she sails as he sails)
      const e = Math.min(1, dt * 1.1);
      b.x += (tx - b.x) * e * 0.5;
      b.z += (tz - b.z) * e * 0.5;
      tx = b.x - Math.sin(FST.gh) * 20;
      tz = b.z - Math.cos(FST.gh) * 20;
      want = B.speed;
    }
    const d = Math.hypot(tx - b.x, tz - b.z);
    b.sp += (want - b.sp) * Math.min(1, dt * 1.2);
    if (d > 1.2 && b.sp > 0.05) {
      const h = Math.atan2(-(tx - b.x), -(tz - b.z));
      b.h += clamp(wrapA(h - b.h), -1, 1) * Math.min(1, dt * 2.2);
      b.x += ((tx - b.x) / d) * Math.min(d, b.sp * dt);
      b.z += ((tz - b.z) / d) * Math.min(d, b.sp * dt);
    }
    // (out of his way, if he comes back through them)
    const q = Math.hypot(b.x - X, b.z - Z);
    const keep = b.k === 'raft' ? 7 : 11;
    if (q < keep && q > 0.1 && LND.st === 'sail') (b.x += ((b.x - X) / q) * (keep - q) * Math.min(1, dt * 3)), (b.z += ((b.z - Z) / q) * (keep - q) * Math.min(1, dt * 3));
    b.y = Math.max(wtdBed(b.x, b.z) + WTD.vis + 0.05, seaY(S.x + b.x, S.z + b.z) - 0.15);
  }
}
// who is where, and who hops over
function fstPeople(dt) {
  const G = FST.G, on = FST.st === 'go' || FST.st === 'end' || FST.st === 'up';
  for (const k in G) {
    const g = G[k], m = g.m;
    // (at home Ymke and Krijn are the ones that always stand there)
    const own = k === 'ymke' || k === 'krijn';
    m.visible = on && !(g.s === 0 && own && !g.hop) && (g.s !== 0 || !!FST.up[g.home]) && !(LND.side === '' && (g.home === 'cape' || g.to === 'cape'));
    if (!m.visible) continue;
    fstSpot(g, g.s, _fsV);
    if (g.hop > 0) {
      g.hop += dt / 0.85;
      const t = smooth(0, 1, g.hop);
      m.position.lerpVectors(g.from, _fsV, t);
      m.position.y += Math.sin(Math.min(1, g.hop) * Math.PI) * 1.2;
      if (g.hop >= 1) g.hop = 0;
      m.quaternion.identity();
      m.rotation.set(0, B.h + Math.PI, 0);
      continue;
    }
    m.position.copy(_fsV);
    if (g.s === 1) {
      // aboard: they sit, lean against her heel, and move with the tune
      const b = FST.beat || 0;
      m.quaternion.setFromRotationMatrix(boat.matrixWorld);
      m.rotateY(g.seat[3] + 0.18 * Math.sin(time * 0.5 + k.length));
      m.rotateZ(0.05 * Math.sin(b * Math.PI + k.length) * (0.4 + FST.live));
      m.position.y += 0.05 * Math.abs(Math.sin(b * Math.PI)) * FST.live;
    } else {
      const p = k === 'tetje' && g.s === 2 ? LND.at[LND.side || 'south'] : g.s === 0 && g.home === 'mill' ? LND.at.mill : { nx: 0, nz: 1 };
      m.rotation.set(0, Math.atan2(p.nx, p.nz) + (g.s === 2 && g.to === 'raft' ? (k === 'krijn' ? -0.5 : k === 'ymke' ? 0.5 : 0.3) : 0), 0);
      if (FST.st === 'end' && g.to === 'raft') m.position.y += 0.07 * Math.abs(Math.sin((FST.beat || 0) * Math.PI));
    }
  }
  if (LNB.south) for (const q of ['south', 'north']) LNB[q].userData.who.visible = !on || (G.ymke.s === 0 && !G.ymke.hop);
  if (on && (G.krijn.s || G.krijn.hop)) LNB.hut.userData.who.visible = false;
}
function fstDraw(dt, X, Z) {
  const S = FST.S, o = FSB.o, q = FSB.q, up = WTD.vis, near = (k, far) => !!FST.up[k] && Math.hypot(FST_PLACES[k][0] - X, FST_PLACES[k][1] - Z) < far, over = Math.abs(X) < 480 && Z < -90, dk = smooth(0.18, 0.6, DARK), wf = WIND.wf, gust = 0.5 + 0.5 * clamp(WIND.ws, 0, 1), P = FSB.glow.geometry.attributes;
  let nf = 0, nl = 0, ng = 0, np = 0;
  const cx = camera.position.x - S.x, cz = camera.position.z - S.z;
  for (const k in FSB.P) FSB.P[k].visible = near(k, k === 'cape' || k === 'village' ? 700 : 420) && !(over && k !== 'cape' && k !== 'north');
  // the flags, each in the wind
  const flag = (x, y, z, ry, s, c, ph) => {
    const w = Math.sin(wf - ry) > 0 ? 1 : -1;
    o.position.set(S.x + x, y, S.z + z);
    o.rotation.set(w * (0.25 + 0.65 * gust * Math.abs(Math.sin(wf - ry))) + 0.22 * gust * Math.sin(time * 4.1 + ph) * (1 + 0.5 * Math.sin(time * 0.7 + ph)), ry, 0.12 * Math.sin(time * 3.3 + ph * 2));
    o.scale.setScalar(s);
    o.updateMatrix();
    FSB.flags.setMatrixAt(nf, o.matrix);
    FSB.flags.setColorAt(nf++, c);
  };
  for (const f of FSB.F) if (near(f.place, f.place === 'village' ? 420 : 300) && !(over && f.place !== 'north')) flag(f.x, f.y + (f.place === 'raft' ? FSB.raft.position.y : up), f.z, f.ry, f.s, f.c, f.ph);
  // (on the mast of the races: large ones, out from the pole, gold for a race he won)
  if (FSB.mast.visible) for (let i = 0; i < Math.min(5, LND.s.r || 1); i++) {
    const M = FSB.mast.userData, a = wf - Math.PI / 2 + 0.14 * Math.sin(time * 2.3 + i), l = 3.6;
    o.position.set(S.x + M.x, M.top - 0.6 - i * 2.15 + up, S.z + M.z);
    o.rotation.set(0.12 * Math.sin(time * 3.7 + i), a, Math.PI / 2 - 0.12 + 0.08 * Math.sin(time * 2.9 + i * 2));
    o.scale.set(3.1, l, 3.1);
    o.updateMatrix();
    FSB.flags.setMatrixAt(nf, o.matrix);
    FSB.flags.setColorAt(nf++, i < (LND.s.w || 0) ? FST_COL[2] : FST_COL[[0, 3, 1, 4, 5][i]]);
  }
  const glow = (x, y, z, s, r, g, b, k) => {
    P.position.setXYZ(ng, S.x + x, y, S.z + z);
    P.color.setXYZ(ng, r * k, g * k, b * k);
    P.aS.setX(ng++, s);
  };
  // the light it lays on the water, drawn out towards him
  const pool = (x, z, w, k) => {
    if (np >= 90) return;
    const a = Math.atan2(cx - x, cz - z), l = clamp(Math.hypot(cx - x, cz - z) * 0.09, 2, 11);
    o.position.set(S.x + x + Math.sin(a) * l * 0.7, 0.16 + seaY(S.x + x, S.z + z) * 0.5, S.z + z + Math.cos(a) * l * 0.7);
    o.rotation.set(0, a, 0);
    o.scale.set(w, 1, l);
    o.updateMatrix();
    FSB.pool.setMatrixAt(np, o.matrix);
    FSB.pool.setColorAt(np++, q.setRGB(k, k * 0.9, k * 0.8));
  };
  // (from further off a lantern is a dot of light, and that the glow draws)
  const lamp = (x, y, z, s, c, k, ph) => {
    if (Math.hypot(x - X, z - Z) > (s > 1.6 ? 430 : 260) && !CUT.on) return;
    o.position.set(S.x + x, y - 0.5 * s, S.z + z);
    o.rotation.set(0.1 * Math.sin(time * 1.9 + ph), ph, 0.14 * Math.sin(time * 1.6 + ph * 2));
    o.scale.setScalar(s);
    o.updateMatrix();
    FSB.lamps.setMatrixAt(nl, o.matrix);
    const day = 0.3 + 0.62 * (1 - DARK);
    FSB.lamps.setColorAt(nl++, q.copy(c).lerp(FST.WARM, 0.35 + 0.35 * k).multiplyScalar(lerp(day, 1.5, k)));
  };
  for (const l of FSB.L) {
    if (!near(l.place, l.place === 'hut' || l.place === 'south' || l.place === 'north' ? 480 : 950) || (over && l.place !== 'cape' && l.place !== 'north')) continue;
    let { x, y, z } = l;
    if (l.r) {
      const a = FSB.sails.rotation.z + (l.arm * Math.PI) / 2, r = l.r * 1.5;
      x = FSB.cap.position.x + Math.cos(FST.YAW) * Math.cos(a) * r + Math.sin(FST.YAW) * 1.2;
      z = FSB.cap.position.z - Math.sin(FST.YAW) * Math.cos(a) * r + Math.cos(FST.YAW) * 1.2;
      y = FSB.cap.position.y + Math.sin(a) * r;
    }
    y += l.place === 'raft' ? FSB.raft.position.y : up;
    const k = dk * (0.9 + 0.1 * Math.sin(time * 3 + l.ph * 5));
    lamp(x, y, z, l.s, l.c, k, l.ph);
    if (k > 0.03) glow(x, y - 0.3 * l.s, z, 2.9 * l.s, 1, 0.62, 0.28, 0.62 * k);
    if (k > 0.1 && l.place === 'raft' && np < 24) pool(x, z, 1.2, 0.3 * k);
  }
  // the lamps on the water
  let nr = 0;
  for (const l of FSB.sea) {
    if (!l.seen || Math.hypot(l.x - X, l.z - Z) > 620 || over) continue;
    const rf = Math.hypot(l.x - X, l.z - Z) < 300;
    o.position.set(S.x + l.x, l.y + 0.1, S.z + l.z);
    o.rotation.set(0.08 * Math.sin(time * 1.1 + l.i), l.i, 0.08 * Math.sin(time * 1.3 + l.i * 2));
    o.scale.setScalar(1.9);
    o.updateMatrix();
    if (rf) FSB.rafts.setMatrixAt(nr, o.matrix), FSB.rafts.setColorAt(nr++, FST.WHITE);
    const k = l.k * (0.85 + 0.15 * Math.sin(time * 7 + l.i) * Math.sin(time * 4.3));
    lamp(l.x, l.y + 1.32, l.z, 2.1, FST.CREAM, k, l.i);
    if (l.k > 0.02) glow(l.x, l.y + 1, l.z, 6 + 5 * smooth(1, 0, Math.abs(l.k - 0.5) * 2) + 2 * dk, 1, 0.66, 0.3, (0.45 + 0.45 * dk) * k), pool(l.x, l.z, 1.7, (0.25 + 0.6 * dk) * k);
  }
  // a spark from her hand to the lamp
  const sp = FST.spark;
  if (sp) {
    sp.t += dt / 0.5;
    const t = Math.min(1, sp.t);
    glow(lerp(sp.from.x - S.x, sp.q.x, t), lerp(sp.from.y + 1, sp.q.y + 1, t) + 2.4 * Math.sin(t * Math.PI), lerp(sp.from.z - S.z, sp.q.z, t), 2.2, 1, 0.8, 0.45, 1);
    if (t >= 1) FST.spark = null;
  }
  // the small boats
  let nb = 0, nw = 0;
  const nd = [0, 0];
  for (const b of FST.boats) {
    if (!b.vis || Math.hypot(b.x - X, b.z - Z) > 380) continue;
    const dink = b.k !== 'raft';
    if (dink && Z < 0 && nd[0] + nd[1] > 1) continue; // (round the north of the cape the island itself takes all there is: two of them there)
    o.position.set(S.x + b.x, b.y + (dink ? 0.25 : 0), S.z + b.z);
    if (dink) o.rotation.set(0.03 * Math.sin(time * 1.5 + b.i), b.h, 0.05 * Math.sin(time * 1.1 + b.i) + (b.sp > 2 ? 0.1 * Math.sign(Math.sin(wf - b.h)) : 0));
    else o.rotation.set(0.05 * Math.sin(time * 1.1 + b.i), b.h + Math.PI / 2, 0.04 * Math.sin(time * 1.5 + b.i * 2));
    o.scale.setScalar(dink ? 1.55 : 1.05);
    o.updateMatrix();
    if (dink) FSB.dink[b.i % 2].setMatrixAt(nd[b.i % 2]++, o.matrix);
    else FSB.fleet.setMatrixAt(nb, o.matrix), FSB.fleet.setColorAt(nb++, FST_TINT[b.i % FST_TINT.length]);
    if (b.sp > 1) {
      o.position.set(S.x + b.x, 0.14 + Math.max(0, seaY(S.x + b.x, S.z + b.z)), S.z + b.z);
      o.rotation.set(0, b.h, 0);
      o.scale.set(3.2, 1, 3 + b.sp);
      o.updateMatrix();
      FSB.wash2.setMatrixAt(nw, o.matrix);
      FSB.wash2.setColorAt(nw++, FST.WHITE);
    }
    const fx = -Math.sin(b.h), fz = -Math.cos(b.h), f = dink ? -0.2 : 2.3, x = b.x + fx * f, z = b.z + fz * f, k = dk, Y = dink ? 2 : 0;
    lamp(x, b.y + 3.1 + Y, z, 1, FST_COL[(b.i * 3) % 6], k, b.i);
    if (k > 0.03) glow(x, b.y + 2.9 + Y, z, 3.4, 1, 0.64, 0.3, 0.8 * k), pool(x, z, 1.5, 0.65 * k);
  }
  for (const [m, n] of [[FSB.flags, nf], [FSB.lamps, nl], [FSB.rafts, nr], [FSB.fleet, nb], [FSB.dink[0], nd[0]], [FSB.dink[1], nd[1]], [FSB.wash2, nw], [FSB.pool, np]]) {
    m.visible = n > 0;
    m.count = n;
    if (n) (m.instanceMatrix.needsUpdate = true), m.instanceColor && (m.instanceColor.needsUpdate = true);
  }
  // (and those he has aboard have only his own lantern)
  const warm = (m, k) => m.color.setRGB(1 + 2.7 * k, 1 + 1.7 * k, 1 + 0.6 * k), dn = smooth(0.45, 0.95, DARK);
  for (const m of FSB.warm) warm(m, dn);
  for (const k in FST.G) warm(FST.G[k].m.material, (FST.G[k].s === 2 && FST.G[k].to === 'raft' ? 1 : 0.3) * dn);
  FSB.glow.visible = ng > 0;
  FSB.glow.geometry.setDrawRange(0, ng);
  if (ng) P.position.needsUpdate = P.color.needsUpdate = P.aS.needsUpdate = true;
  // the raft and its dance
  FSB.raft.visible = near('raft', 440) && !over;
  if (FSB.raft.visible) {
    const y = seaY(FSB.raft.position.x, FSB.raft.position.z), b = FST.beat || 0;
    FSB.raft.position.y += (0.6 * y - FSB.raft.position.y) * Math.min(1, dt * 2);
    FSB.raft.rotation.z = 0.012 * Math.sin(time * 0.8);
    FSB.ring[0].rotation.y = 0.9 * Math.sin(b * 0.1963) * 2.6; // (eight beats one way, eight the other)
    FSB.ring[0].position.y = 0.85 + 0.13 * Math.abs(Math.sin(b * Math.PI));
  }
  const G = FST.G, W = { raft: FST.st === 'up', hut: G.krijn.s === 0, mill: G.auke.s === 0, south: LND.side === 'south' && G.ymke.s === 0, north: LND.side === 'north' && G.ymke.s === 0 };
  for (const k in FSB.tall) {
    const m = FSB.tall[k], on = (FST.st === 'up' || FST.st === 'go') && !!FST.up[k] && W[k];
    m.userData.k = lerp(m.userData.k || 0, on ? 1 : 0, Math.min(1, dt * 1.5));
    m.visible = m.userData.k > 0.03 && near(k, 900) && !(over && k !== 'north');
    if (!m.visible) continue;
    m.scale.set(1, m.userData.k, 1);
    if (m.userData.y0 === undefined) m.userData.y0 = m.position.y;
    m.position.y = m.userData.y0 + (k === 'raft' ? 0 : up);
    m.rotation.y = wf - Math.PI / 2 + 0.12 * Math.sin(time * 1.9);
  }
}
Object.assign(FST, { WARM: new THREE.Color('#ffc878'), WHITE: new THREE.Color(1, 1, 1), CREAM: new THREE.Color('#fff0d0'), live: 0 });
const FST_TINT = ['#ffffff', '#cfe0e6', '#f2d8b8', '#d8e6cc', '#f0cfc4'].map(c => new THREE.Color(c));
// ---------- the tune ----------
// in D, three to the half bar, quick. Tetje plucks it, Ymke sings it on a flute, Krijn's squeezebox holds the chords, Auke beats the time on a flour tub. On the raft they all play
const FST_TUNE = [
  [74, 0, 78, 81, 0, 78, 79, 0, 76, 73, 0, 69], [74, 0, 78, 81, 0, 83, 81, 78, 76, 78, 0, 0], [83, 0, 81, 78, 0, 81, 79, 0, 76, 73, 0, 76], [74, 76, 78, 76, 0, 73, 74, 0, 69, 74, 0, 0],
  [81, 0, 83, 86, 0, 83, 81, 0, 78, 74, 0, 78], [79, 0, 81, 83, 0, 79, 78, 0, 76, 73, 0, 0], [74, 0, 78, 81, 0, 78, 79, 78, 76, 78, 76, 73], [74, 76, 78, 76, 0, 73, 74, 0, 0, 74, 0, 0]
];
const FST_CH = [[50, 57, 66], [55, 59, 67], [57, 61, 64], [50, 57, 66], [50, 57, 62], [55, 59, 67], [50, 57, 66], [57, 61, 64]]; // (one a bar; the second half leans on the fifth)
const FST_BEAT = 0.44; // seconds, three notes each
// a short breath of the squeezebox: the reed tone of music-tones.js, quicker than padPlay can (and silent from the very first sample, or it ticks)
function fstReed(midi, t, len, vel) {
  let z = 0;
  for (let i = 1; i < 4; i++) if (Math.abs(midi - PADZ[i]) < Math.abs(midi - PADZ[z])) z = i;
  const B1 = TONE.pads['reed' + z];
  if (!B1) return;
  const C = AU.C, s = C.createBufferSource(), g = C.createGain();
  s.buffer = B1;
  s.loop = true;
  s.playbackRate.value = Math.pow(2, (midi - PADZ[z]) / 12);
  g.gain.value = 0;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.045);
  g.gain.setValueAtTime(vel, t + len);
  g.gain.linearRampToValueAtTime(0, t + len + 0.1);
  s.connect(g);
  g.connect(FSB.out);
  s.start(t, Math.random() * 5);
  s.stop(t + len + 0.15);
}
function fstTune(dt, X, Z) {
  const d = Math.hypot(FST.RAFT[0] - X, FST.RAFT[1] - Z), at = FST.up.raft && FST.st ? smooth(230, 25, d) : 0, G = FST.G, go = FST.st === 'go' || FST.st === 'end', on = go || at > 0.02, ab = k => (go && G[k].s === 1 ? 1 : 0);
  FST.live = lerp(FST.live, LND.st === 'sail' ? 0.25 + 0.75 * smooth(3, 8.5, B.speed) : 0.7, Math.min(1, dt));
  FST.beat = (FST.beat || 0) + dt / FST_BEAT;
  const C = SX.C;
  if (!C || !MU.nodes || !MU.on) return;
  if (!FSB.out) {
    FSB.out = C.createGain();
    FSB.out.gain.value = 0;
    FSB.out.connect(C.__mus || C.destination);
    FSB.out.connect(MU.nodes.rev);
    tonesWant(['reed'], ['kalimba', 'frame', 'framehi', 'shaker']);
  }
  const now = C.currentTime;
  FSB.out.gain.setTargetAtTime(on && !B.cap ? 1.15 * MU.vol : 0, now, 0.8);
  if (!on) return (FST.next = 0), undefined;
  if (!FST.next || FST.next < now - 0.3) (FST.next = now + 0.1), (FST.step = Math.floor((FST.step || 0) / 12) * 12);
  const v = { pluck: Math.max(ab('tetje'), 0.8 * at), flute: Math.max(ab('ymke'), FST.st === 'end' || G.ymke.s === 2 ? at : 0), box: Math.max(ab('krijn'), G.krijn.s === 2 ? at : 0), drum: Math.max(ab('auke'), 0.7 * at) }, lone = !v.pluck && !v.flute;
  while (FST.next < now + 0.5) {
    const t = FST.next, s = FST.step++, bar = Math.floor(s / 12) % 16, i = s % 12, b = bar % 8, n = FST_TUNE[b][i], L = FST.live, low = bar > 7 && v.flute;
    if (n && v.pluck) onePlay('kalimba', n - 12, t, 0.25 * v.pluck * (i % 3 ? 0.7 : 1), FSB.out, -0.2);
    if (n && v.flute && (i % 3 === 0 || bar % 4 > 1)) mNote('flute', low ? n : n - 12 + 12, t, FST_BEAT * (i % 3 ? 0.33 : 0.62), 0.14 * v.flute, FSB.out);
    if (n && lone && v.box) mNote('harp', n - 12, t, 0.4, 0.12 * v.box, FSB.out);
    if (v.box && i % 3 === 0) {
      const c = FST_CH[b], up = i % 6 === 3;
      if (up) for (const m of c.slice(1)) fstReed(m, t, FST_BEAT * 0.5, 0.11 * v.box);
      else mNote('harp', c[0] - (i ? 5 : 0), t, 0.5, 0.1 * v.box, FSB.out);
    }
    if (v.drum) {
      if (i % 6 === 0) onePlay('frame', 0, t, 0.3 * v.drum, FSB.out, 0.1);
      else if (i % 6 === 3) onePlay('framehi', 0, t, 0.2 * v.drum, FSB.out, 0.15);
      else if (L > 0.55) onePlay('shaker', 0, t, 0.09 * v.drum * L, FSB.out, -0.3);
    }
    FST.next += FST_BEAT / 3;
  }
}
// (the score of the sea makes room as long as they play)
{
  const _m = musicTick;
  musicTick = function () {
    const r = _m.apply(this, arguments);
    if (MU.nodes && AU.C && fstOn() && (FST.st === 'go' || FST.st === 'end') && fstHere()) MU.nodes.out.gain.setTargetAtTime(MU.vol * 0.16, AU.C.currentTime, 1.2);
    return r;
  };
}
// fair weather, and the light that falls with what he has done
{
  const _w = weatherUpdate;
  weatherUpdate = function () {
    _w.apply(this, arguments);
    if (!fstHere() || (FST.st !== 'go' && FST.st !== 'end')) return;
    const L = WX.loc, w = clamp(L.ws, 0.55, 0.85), f = w / (L.ws || 1);
    Object.assign(L, { storm: 0, rain: 0, fog: 0, ws: w, wx: L.wx * f, wz: L.wz * f });
    WX.stS *= 0.97;
    KU.uCover.value = Math.min(KU.uCover.value, 0.3);
    if (FST.st === 'go') WX.tod = FST.tod;
    else if (!FST.over && (WX.tod > 0.93 || WX.tod < 0.5)) WX.tod = 0.93; // (the night of it lasts until he stays, or goes)
  };
}
// (as long as he has guests nothing else begins: no small race, no tale, no remark. The whole game asks here: sea/director.js)
{
  const _l = storyMoment;
  storyMoment = function () { return ((FST.st === 'go' || FST.st === 'end') && fstHere()) || _l.apply(this, arguments); };
}
function fstTick(dt) {
  if (FST.st === 'end' && !fstHere()) fstUndress();
  if (!lndHere() || !LNB.hut || !WTD.done || !WTC.made || !LND.g.visible) {
    if (FSB.made && FSB.was) {
      FSB.was = false;
      for (const k of ['flags', 'lamps', 'rafts', 'fleet', 'wash2', 'pool', 'glow', 'raft', 'ship', 'dark', 'cask']) FSB[k].visible = false;
      for (const m of [...FSB.kids, ...FSB.dink, ...Object.values(FSB.tall), ...Object.values(FST.G).map(g => g.m), ...(FSB.her ? [FSB.her] : [])]) m.visible = false;
      if (FSB.out && SX.C) FSB.out.gain.setTargetAtTime(0, SX.C.currentTime, 0.5);
    }
    return;
  }
  if (!FSB.made) {
    if (!FSB.it) (FSB.mi = BIG.Walland.parts.findIndex(p => p.name === 'Zuidermeed')), (FSB.it = fstMake());
    const t0 = performance.now();
    while (performance.now() - t0 < 2.5) if (FSB.it.next().done) break;
    return;
  }
  FSB.was = true;
  // (another DEV button has begun the island anew: what was going on is over)
  if (FSB.s !== LND.s) { if (FSB.s && FST.st) fstUndress(); FSB.s = LND.s; }
  const X = B.x - FST.S.x, Z = B.z - FST.S.z;
  fstMarks();
  if (!CUT.on) fstWant(dt);
  // (the lobster men and the boats on the beaches are at the feast: theirs are the small boats one sees there. It also pays for them)
  if (FST.st === 'go' || FST.st === 'end') {
    for (const m of CST.float) if (m.userData.F.man || m.userData.F.n) m.visible = false;
    for (const b of WTB.boats) b.m.visible = false;
    if (Z < -60) for (const m of CST.sets) if (m.visible) { const c = m.geometry.boundingSphere.center; if (Math.hypot(c.x - X, c.z - Z) > 0.62 * m.userData.cut) m.visible = false; }
    for (const s of LNB.smoke) if (Math.hypot(s.x - B.x, s.z - B.z) > 420) for (const m of s.L) m.visible = false;
    for (const k of ['south', 'north']) LNB[k].userData.off.visible = LNB[k].userData.off.visible && Math.hypot(X - LND.at[k].x, Z - LND.at[k].z) < 120;
  }
  fstMarkTick(dt, X, Z);
  if (fstOn() && !FST.over) for (const k in FST_PLACES) if (!FST.up[k] && fstUnseen(...FST_PLACES[k], 380)) FST.up[k] = 1;
  if (FST.st === 'go') {
    FST.t += dt;
    WRC.nope = Math.max(WRC.nope || 0, 2);
    WNT.DAY.t = Math.max(WNT.DAY.t || 0, 60);
    const to = fstHour(), d = to - FST.tod;
    if (d > 0) FST.tod += Math.min(d, dt * (d > 0.02 ? 0.0011 : 0.0004)); // (never so fast that one sees it move)
  }
  // (on the raft nothing hangs before those who dance)
  if (FST.st === 'end' && LND.st === 'lie') (B.jib.visible = false), (FSB.jib = 1);
  else if (FSB.jib) (B.jib.visible = true), (FSB.jib = 0);
  if (FST.st === 'end') WRC.nope = Math.max(WRC.nope || 0, 2);
  fstPeople(dt);
  fstLampsOnWater(dt, X, Z);
  fstFleet(dt);
  fstDraw(dt, X, Z);
  fstTune(dt, X, Z);
  if (FSB.her) {
    FSB.her.visible = !!FST.her && FST.st === 'end' && CUT.on && CUT.i === 2;
    if (FSB.her.visible) {
      const h = FSB.her;
      h.position.y = seaY(h.position.x, h.position.z) - 0.05;
      h.rotation.z = 0.05 * Math.sin(time * 0.8);
      h.userData.her.rotation.z = 0.06 * Math.sin(time * 1.4); // (she rocks it)
    }
  }
}
SEA_TICKS.push(fstTick);
