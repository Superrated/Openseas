// =====================================================================
//  WHAT ISLANDS ARE MADE OF, from Blender (stage 7 of the asset pass): tools/blender/models/plants.py, stones.py, homes.py, yard.py.
//  lab-islands.js still says what stands where. Each of its helpers (roundTree, bush, boulder, barrel ...) that has a namesake in ISLE
//  is answered from here: the old one is run once without drawing anything, so that it throws the island's dice exactly as often as it
//  always did, and nothing else on the island moves. ?oldmodels in the address brings the old ones back.
//    isleSet(G, name, cols, x, y, z, ry, sx, sy, sz)   one part, standing somewhere: turned, and stretched if need be
//    isleSpan(G, name, cols, p, q, h, t, len)          one part of a metre long (or len; along x), laid from p to q. What has planed edges is made at its real length: stretching widens them
//  cols: the island's own colours ([r, g, b], as everywhere in lab-islands.js) for what was painted '@1', '@2' ... in Blender.
//  Where the front of a part is: +z, as loc() in lab-islands.js turns it.
// =====================================================================
const ISLE = {};
const ISLE_GEO = {};
// (each part once: its places, and its colours with the island's own colour still left out)
function isleGeo(name) {
  let q = ISLE_GEO[name];
  if (q !== undefined) return q;
  const g = bakedGeo(name);
  if (!g) return null;
  const P = g.attributes.position.array,
    D = BAKED[name].dye,
    K = new Uint8Array(P.length / 9);
  let t = 0;
  if (Array.isArray(D)) D.forEach((n, i) => { for (const e = t + n; t < e; t++) K[t] = i + 1; });
  // its edges (geo-kit.js): about one hundredth of the thing, as at sea. Stone has them already, from Blender. A tree turns less at each facet than a house
  let r = 0;
  for (let i = 0; i < P.length; i += 3) r = Math.max(r, Math.abs(P[i]), Math.abs(P[i + 1]), Math.abs(P[i + 2]));
  const leaf = /^leaf (?!tuft|posy)|tree|bloom|cypress|mangrove|thorn|toad/.test(name),
    E = / glow$|^stone|^great|^cliff (?!flute)|tuft|posy/.test(name) ? null : edgesOf(P, Math.max(0.012, Math.min(leaf ? 0.026 : 0.042, r * (leaf ? 0.008 : 0.012))), leaf ? 0.5 : 0.56);
  return (ISLE_GEO[name] = { P, C: g.attributes.color.array, K, E });
}
// the sea stacks were made without planed edges: for islands that follow the new rule (LAND.edge, render/land.js) they get theirs from the light, as wide as those planed into a cliff
function isleEdges(name) {
  const g = isleGeo(name);
  if (g.E2 === undefined) g.E2 = /^stone (stack|needle|gate)|^cliff back|^great (?!.*glow)/.test(name) ? edgesOf(g.P, 0.08, 0.42) : null;
  return g.E2;
}
// every mesh of an island that follows the new rule says so in the w of its aE
function edgeRule(root, o) {
  if (LAND.edge(o)) root.traverse(m => { const A = m.geometry && m.geometry.attributes.aE; if (A) for (let i = 3, a = A.array; i < a.length; i += 4) a[i] = 255; });
}
// a few rocks by themselves, in the light and with the lines of the rock of the island they lie at. list: [model, [colour, ..] or null, x, y, z, turn, size, over x, over z]
function rockMesh(list) {
  const G = { p: [], c: [], edges: true }, o = new THREE.Object3D(), e = o.matrix.elements, A = k => [e[k], e[k + 1], e[k + 2]], col = h => { const q = new THREE.Color(h); return [q.r, q.g, q.b]; };
  for (const [n, cols, x, y, z, ry = 0, s = 1, rx = 0, rz = 0] of list) {
    o.rotation.set(rx, ry, rz, 'YXZ');
    o.scale.set(...(Array.isArray(s) ? s : [s, s, s]));
    o.updateMatrix();
    isleAxes(G, n, (cols || []).map(col), x, y, z, A(0), A(4), A(8));
  }
  const g = new THREE.BufferGeometry(), C = new Float32Array(G.c), n = C.length / 3, sh = new Uint8Array(n * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3));
  g.computeVertexNormals();
  const E = geoMade(C, g.attributes.normal.array);
  for (let i = 0; i < n; i++) sh[i * 4 + 3] = E[i * 4 + 3] = 255;
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setAttribute('aSh', new THREE.BufferAttribute(sh, 4, true));
  g.setAttribute('aE', new THREE.BufferAttribute(E, 4));
  return new THREE.Mesh(g, LAND.near(false));
}
// places through x, y, z and three axes X, Y, Z ([x, y, z] each)
function isleAxes(G, name, cols, x, y, z, X, Y, Z) {
  if (G.nul) return true; // (an old showpiece that runs for its dice alone)
  const g = isleGeo(name);
  if (!g) return false;
  const { P, C, K } = g,
    E = g.E || (G.edges ? isleEdges(name) : null),
    p = G.p,
    c = G.c,
    made = name.endsWith(' glow') ? 0 : GEO_MADE; // (it gets the light of the things at sea: render/land.js)
  for (let i = 0, t = 0; i < P.length; i += 9, t++) {
    const k = K[t] ? cols[K[t] - 1] || cols[0] : null;
    for (let j = i; j < i + 9; j += 3) {
      const a = P[j], b = P[j + 1], d = P[j + 2];
      p.push(x + a * X[0] + b * Y[0] + d * Z[0], y + a * X[1] + b * Y[1] + d * Z[1], z + a * X[2] + b * Y[2] + d * Z[2]);
      const e = E ? 8 * E[j / 3] : 0;
      if (k) c.push(made + 2 * C[j] * k[0], e + 2 * C[j + 1] * k[1], 2 * C[j + 2] * k[2]);
      else c.push(made + C[j], e + C[j + 1], C[j + 2]);
    }
  }
  return true;
}
function isleSet(G, name, cols, x, y, z, ry, sx, sy, sz) {
  if (sx === undefined) sx = 1;
  if (sy === undefined) sy = sz = sx;
  const c = Math.cos(ry),
    n = Math.sin(ry);
  return isleAxes(G, name, cols, x, y, z, [c * sx, 0, n * sx], [0, sy, 0], [-n * sz, 0, c * sz]);
}
function isleSpan(G, name, cols, p, q, h, t, len) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(d[0], d[2]) || 1;
  return isleAxes(G, name, cols, p[0], p[1], p[2], len ? d.map(v => v / len) : d, [0, h || 1, 0], [(-d[2] / l) * (t || 1), 0, (d[0] / l) * (t || 1)]);
}
// a throw of its own for each spot, that costs the island none of its dice
const isleDie = (x, z, k) => { const s = Math.sin(x * 12.9898 + z * 78.233 + (k || 0) * 37.719) * 43758.5453; return s - Math.floor(s); };
const isleOf = (name, n, x, z, k) => name + (1 + Math.floor(isleDie(x, z, k) * n));
// H: the helpers of lab-islands.js (col, mul, mix), and now(): the island's mood while it is being built
{
  const T = (G, n, cols, x, y, z, s, k) => isleSet(G, n, cols, x, y, z, isleDie(x, z, 1) * TAU, s * (0.95 + 0.1 * isleDie(x, z, 2)), s * (0.92 + 0.16 * isleDie(x, z, 3)), s * (0.95 + 0.1 * isleDie(x, z, 4)));
  // (v: 0 broad, 1 on a tall trunk, 2 flat, with fruit)
  ISLE.roundTree = (H, G, x, y, z, s, leaf, bark, rg, v) => {
    if (v === undefined) { const q = isleDie(x, z, 7); v = q < 0.62 ? 0 : q < 0.83 ? 1 : 2; }
    const c = H.mul(leaf[Math.floor(isleDie(x, z, 8) * leaf.length)], 0.94 + 0.12 * isleDie(x, z, 9));
    T(G, v === 1 ? isleOf('leaf tall', 2, x, z) : v === 2 ? isleOf('leaf flat', 2, x, z) : isleOf('leaf round', 3, x, z), [c, bark, isleDie(x, z, 5) < 0.6 ? H.col('#d8453a') : H.col('#f0c0d0')], x, y, z, s);
  };
  ISLE.pineTree = (H, G, x, y, z, s, leaf, bark, rg, v) => {
    if (v === undefined) { const q = isleDie(x, z, 7); v = q < 0.55 ? 0 : q < 0.85 ? 1 : 2; }
    T(G, v === 1 ? 'leaf slim1' : v === 2 ? 'leaf wind1' : isleOf('leaf pine', 2, x, z), [H.mul(leaf[1], 0.92 + 0.2 * isleDie(x, z, 9)), bark], x, y, z, s);
  };
  ISLE.palmTree = (H, G, x, y, z, s, P) => T(G, isleOf('leaf palm', 2, x, z), [H.mix(P.leaf[0], H.col('#6aa03a'), 0.5), H.col('#9a7650')], x, y, z, s);
  ISLE.bush = (H, G, x, y, z, s, P, rg, v) => {
    if (v === undefined) { const q = isleDie(x, z, 7); v = q < 0.6 ? 0 : q < 0.82 ? 1 : 2; }
    const c = H.mul(P.leaf[Math.floor(isleDie(x, z, 8) * 3)], 0.94 + 0.12 * isleDie(x, z, 9)),
      f = v === 2 ? H.col('#efb92e') : H.col(['#c86ad0', '#8fa8e8', '#f0a0b8', '#f4f1ea'][Math.floor(isleDie(x, z, 5) * 4)]);
    T(G, v === 2 ? 'leaf gorse1' : v === 1 ? isleOf('leaf bloom', 2, x, z) : isleOf('leaf bush', 3, x, z), [v === 2 ? H.mix(c, H.col('#4e6a2a'), 0.4) : c, c, f], x, y, z, s);
  };
  // (one thick clump where there were three loose handfuls)
  ISLE.tallGrass = (H, G, x, y, z, c) => {
    if (isleDie(x, z, 6) > 0.5) return;
    T(G, isleOf('leaf tuft', 2, x, z), [c], x, y, z, 0.8 + 0.55 * isleDie(x, z, 5));
  };
  ISLE.posy = (H, G, x, y, z, c, leaf) => T(G, isleOf('leaf posy', 2, x, z), [leaf, leaf, c], x, y, z, 0.9 + 0.5 * isleDie(x, z, 5));
  // ---------- stone (stones.py) ----------
  const moss = (H, P) => H.mix(P.grass[0], P.rock[0], 0.3);
  ISLE.boulder = (H, G, x, y, z, s, P, rg, v, wet) => {
    if (v === undefined) { const q = isleDie(x, z, 7); v = q < 0.6 ? 0 : q < 0.88 ? 1 : 2; }
    const c = H.mul(H.mix(P.rock[2], P.rock[1], 0.35 * isleDie(x, z, 8)), wet ? 0.74 : 0.98);
    T(G, v === 2 ? 'stone cairn1' : v === 1 ? isleOf('stone split', 2, x, z) : isleOf('stone boulder', 3, x, z), [c, wet ? c : moss(H, P)], x, y, z, s);
  };
  ISLE.outcrop = (H, G, x, y, z, P, rg, v) => {
    if (v === undefined) { const q = isleDie(x, z, 7); v = q < 0.4 ? 0 : q < 0.7 ? 1 : 2; }
    const c = H.mul(H.mix(P.rock[1], P.rock[0], 0.5 * isleDie(x, z, 8)), 0.95 + 0.1 * isleDie(x, z, 9));
    T(G, v === 0 ? isleOf('stone strata', 2, x, z) : v === 1 ? isleOf('stone shards', 2, x, z) : 'stone tor1', [c, moss(H, P)], x, y, z, v === 2 ? 0.95 : 1.05);
    for (let k = 0; k < 4; k++) {
      const a = isleDie(x, z, 20 + k) * TAU, r = 1.5 + 0.9 * isleDie(x, z, 30 + k);
      T(G, isleOf('leaf tuft', 2, x, z, k), [H.mul(P.grass[k % 3], 0.9)], x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.8 + 0.5 * isleDie(x, z, 40 + k));
    }
  };
  // (crag: a foot r wide, h high)
  ISLE.crag = (H, G, x, y, z, r, h, P) => {
    const c = H.mul(P.rock[Math.floor(isleDie(x, z, 8) * 3)], 0.96 + 0.1 * isleDie(x, z, 9));
    isleSet(G, isleOf('stone crag', 3, x, z), [c, H.mix(P.rock[0], P.grass[0], 0.55)], x, y, z, isleDie(x, z, 1) * TAU, r, h / 1.7, r);
  };
  // (a stack: 4.5 wide and 10 high when it was made. RC(k): the colour of the rock from the sea up)
  ISLE.seaStack = (H, G, x, z, rr, hh, P, RC, rg, v) => {
    const c = [RC(0), H.mul(RC(2), 1.04), P.grass[0]],
      a = isleDie(x, z, 1) * TAU,
      n = v === 1 ? isleOf('stone needle', 2, x, z) : v === 2 ? 'stone gate1' : isleOf('stone stack', 3, x, z),
      s = (v === 2 ? rr / 4.4 : rr / 4.5);
    isleSet(G, n, c, x, 0, z, a, s, hh / 10, s);
    if (!v && rr > 4.2 && isleDie(x, z, 5) < 0.6 && n !== 'stone stack3') T(G, 'leaf wind1', [P.leaf[1], H.col('#7a5a40')], x, hh * 1.03, z, 0.62);
    else if (v !== 1) for (let k = 0; k < 3; k++) T(G, isleOf('leaf tuft', 2, x, z, k), [P.grass[1]], x + (isleDie(x, z, 20 + k) - 0.5) * rr * 0.9, hh * 1.03, z + (isleDie(x, z, 30 + k) - 0.5) * rr * 0.9, 1);
  };
  // ---------- houses (homes.py) ----------
  // where the smoke comes out: across, up, to the front, in a cottage of 5.4 x 3 x 4.4
  const HOME = { timber: [-1.55, 7.35, -0.75], thatch: [1.9, 7.6, -0.5], stone: [-2.45, 7.2, -0.1], gable: [1.85, 7.25, -0.5], ruin: [-1.4, 6.6, -0.75] };
  ISLE.house = (H, G, x, y, z, w, d, h, ry, wall, roof, wood, o) => {
    o = o || {};
    const N = H.now(),
      v = N.main === 'Zoutmond' ? 0 : o.v !== undefined ? o.v : (isleDie(x, z, 7) * 3) | 0,
      k = N.DECAY ? 'ruin' : v === 1 ? 'thatch' : v === 0 ? (isleDie(x, z, 6) < 0.6 ? 'timber' : 'gable') : isleDie(x, z, 6) < 0.6 ? 'stone' : 'gable',
      grey = c => (N.DECAY ? H.mix(c, H.col('#827c70'), 0.42) : c),
      st = H.mix(H.mul(wall, 0.72), H.col('#9a948a'), 0.55),
      a = [w / 5.4, h / 3, d / 4.4];
    isleSet(G, 'home ' + k, [grey(wall), grey(k === 'stone' ? H.mix(roof, H.col('#4a4f57'), 0.6) : roof), H.mul(wood, 0.62), o.accent || H.mul(roof, 1.1), st], x, y, z, ry, ...a);
    if (N.WG && !N.DECAY) isleSet(N.WG, 'home ' + k + ' glow', [], x, y, z, ry, ...a);
    const s = HOME[k];
    return H.loc(x, y, z, ry)(s[0] * a[0], s[1] * a[1], s[2] * a[2]);
  };
  // (ISLE.deep: how far it stands from the quay. From the third row back nobody on the water can see a window bar: those houses do without)
  // a house in Zoutmond: a ground floor, storeys and a roof, each picked for this spot; it leans a little on its neighbour
  const TOWN = ['#3f6f8a', '#5f7f5a', '#8a3a2e', '#2f5f6a', '#7a2f26', '#4a5a78'];
  ISLE.zHouse = (H, G, x, y, z, ry, w, d, h, wall, roof, stepped, shop, P) => {
    const N = H.now(),
      D = N.DG || G,
      L = H.loc(x, y, z, ry),
      nf = Math.max(2, Math.round(h / 2.5)),
      fh = (h - 0.5) / nf,
      sx = w / 3.4,
      die = k => isleDie(x, z, k),
      fl = 1 + Math.floor(die(11) * 5),
      beam = fl === 3,
      dark = wall[0] + wall[1] + wall[2] < 1.1,
      cols = [wall, roof, dark ? H.mix(H.col('#dccdb0'), wall, 0.42) : H.mul(wall, 0.74), H.col(TOWN[Math.floor(die(12) * 6)]), beam ? H.col('#54402f') : H.mul(P.wood, 0.85)],
      ln = (die(13) - 0.5) * 0.045,
      c = Math.cos(ry),
      n = Math.sin(ry),
      put = (name, up, sy, out, deep) => {
        const q = L(ln * up, up, out || 0),
          X = [c * sx, 0, n * sx],
          Y = [c * ln * sy, sy, n * ln * sy],
          sz = (d / 5.2) * (deep || 1),
          Z = [-n * sz, 0, c * sz];
        isleAxes(G, name, cols, ...q, X, Y, Z);
        if (BAKED[name + ' d'] && !(ISLE.deep > 19)) isleAxes(D, name + ' d', cols, ...q, X, Y, Z);
        if (N.WG && BAKED[name + ' glow'] && isleDie(x + up, z, 14) < 0.75) isleAxes(N.WG, name + ' glow', [], ...q, X, Y, Z);
      };
    put(shop ? isleOf('zout shop', 2, x, z) : isleOf('zout base', 3, x, z), 0, (0.42 + fh) / 2.92);
    let jut = 0;
    for (let f = 1; f < nf; f++) {
      const k = f > 1 && (fl === 4 || (!beam && die(15) < 0.4)) ? 5 : fl;
      put('zout floor' + k, 0.42 + f * fh, fh / 2.5);
      jut = k === 3 ? 0.24 : k === 2 ? 0.1 : 0;
    }
    const up = h - 0.08,
      rf = stepped ? (die(16) < 0.62 ? 1 : 2) : beam || die(16) < 0.45 ? 4 : 3;
    put('zout roof' + rf, up, sx, jut / 2, (5.2 + jut) / 5.2);
    const r = H.r;
    if (r && r.smoke) isleSet(G, 'zout chimney', [H.mix(wall, H.col('#8a4a38'), 0.6)], r.smoke[0], r.smoke[1] - 2.1, r.smoke[2], ry, 1);
    else if (die(17) < 0.45) isleSet(G, 'zout chimney', [H.mix(wall, H.col('#8a4a38'), 0.6)], ...L((die(18) < 0.5 ? -1 : 1) * (w / 2 - 0.75), up + w * 0.2, -d * 0.22), ry, 1);
    if (r) r.ridge[1] = y + up + 3.1 * sx;
    return r;
  };
  // ---------- streets, yards, quays (yard.py) ----------
  const Y = (G, n, cols, x, y, z, ry, s) => isleSet(G, 'yard ' + n, cols, x, y, z, ry, s === undefined ? 0.95 + 0.1 * isleDie(x, z, 2) : s),
    any = (x, z) => isleDie(x, z, 1) * TAU,
    W = (H, P, x, z) => H.mul(P.wood, 0.93 + 0.14 * isleDie(x, z, 9)),
    kind = (L, x, z, k) => L[Math.floor(isleDie(x, z, k || 0) * L.length)];
  ISLE.barrel = (H, G, x, y, z, P, rg, lie) => Y(G, lie ? 'barrel2' : 'barrel1', [W(H, P, x, z)], x, y, z, any(x, z));
  ISLE.crateStack = (H, G, x, y, z, ry, P) => Y(G, kind(['crates1', 'crates2', 'crates3'], x, z), [W(H, P, x, z), P.wood, H.col(kind(['#d8453a', '#e0a83a', '#8fb04a'], x, z, 3))], x, y, z, ry);
  ISLE.bench = (H, G, x, y, z, ry, P) => Y(G, 'bench1', [P.wood], x, y, z, ry + Math.PI);
  ISLE.lanternPost = (H, G, x, y, z, P) => Y(G, 'lamp1', [P.wood], x, y, z, 0, 1);
  ISLE.signpost = (H, G, x, y, z, ry, P, n) => {
    Y(G, 'sign1', [P.wood], x, y, z, ry, 1);
    for (let k = 0; k < (n || 2); k++) Y(G, 'board1', [k % 2 ? H.mix(P.wood, H.col('#e8dcc0'), 0.5) : P.wood], x, y + 2.1 - k * 0.42, z, ry + k * 2.1 + 0.3, 1);
  };
  ISLE.netRack = (H, G, x, y, z, ry, P) => Y(G, 'nets1', [P.wood], x, y, z, ry);
  ISLE.cart = (H, G, x, y, z, ry, P) => Y(G, 'cart1', [P.wood, P.wood, H.col('#c8702e')], x, y, z, ry);
  ISLE.woodpile = (H, G, x, y, z, ry, P) => Y(G, 'logs1', [P.wood], x, y, z, ry);
  ISLE.potPlants = (H, G, x, y, z, P) => Y(G, 'pots1', [P.wood, P.accent, P.leaf[0]], x, y, z, isleDie(x, z, 1) * 0.6 - 0.3);
  ISLE.washLine = (H, G, x, y, z, ry, P) => Y(G, kind(['wash1', 'wash2', 'wash3'], x, z), [P.wood, P.accent], x, y, z, ry, 1);
  ISLE.haystack = (H, G, x, y, z, rg, v, P) => Y(G, 'hay1', [P ? P.wood : H.col('#8a6a48')], x, y, z, any(x, z));
  ISLE.well = (H, G, x, y, z, ry, P) => Y(G, kind(['well1', 'well2', 'well3'], x, z), [P.wood, P.roof], x, y, z, ry, 1);
  ISLE.rowBoat = (H, G, x, y, z, ry, P, rg, v) => {
    const old = H.now().DECAY;
    if (v === undefined) v = Math.floor(isleDie(x, z, 7) * 3);
    if (old) v = 0;
    Y(G, 'skiff' + (v + 1), [P.wood, old ? H.mix(P.accent, H.col('#7a756a'), 0.5) : P.accent], x, y - (old ? 0.55 : 0), z, ry, 1);
  };
  const GOOD = { fish: 'fish1', apples: 'fruit1', eggs: 'fruit1', cheese: 'wheel1', honey: 'jars1', 'lamp oil': 'jars1', tea: 'jars1', spice: 'jars1', cloth: 'rolls1', timber: 'rolls1', wool: 'sacks1', flour: 'sacks1', 'sea salt': 'sacks1', hay: 'sacks1', rope: 'wheel1' };
  ISLE.goodsVis = (H, G, L, lx, ly, lz, good) => {
    const p = L(lx, ly, lz),
      q = L(lx + 1, ly, lz);
    Y(G, GOOD[good] || 'blocks1', [H.col('#9a7048'), H.col('#9a7048'), H.good(good)], ...p, Math.atan2(q[2] - p[2], q[0] - p[0]), 1);
  };
  ISLE.marketStall = (H, G, x, y, z, ry, P, rg, goods, awn) => {
    const L = H.loc(x, y, z, ry);
    Y(G, 'stall1', [P.wood, awn], x, y, z, ry, 1);
    goods.forEach((g, i) => ISLE.goodsVis(H, G, L, -0.8 + i * 0.8, 1.05, 0.52, g));
    ISLE.goodsVis(H, G, L, 0.6, 0.73, -0.65, goods[0]);
  };
  // (fences and walls: posts where the island wants them, and what hangs between them laid from one to the next)
  ISLE.fenceRun = (H, G, pts, P, rg, v) => {
    const [x0, , z0] = pts[0],
      old = H.now().DECAY;
    if (v === undefined) { const q = isleDie(x0, z0, 7); v = q < 0.45 ? 0 : q < 0.75 ? 1 : 2; }
    if (v === 2) {
      const st = H.mix(P.rock[0], H.col('#cfc8ba'), 0.35);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 2.4)), t = k => a.map((q, j) => q + ((b[j] - q) * k) / n);
        for (let k = 0; k < n; k++) isleSpan(G, isleOf('yard wall', 3, a[0] + k, a[2]), [H.mul(st, 0.92 + 0.14 * isleDie(a[0] + k, a[2], 9))], t(k), t(k + 1), 0.95 + 0.12 * isleDie(a[0], a[2] + k, 3), 1, 2.4);
      }
      return;
    }
    pts.forEach((p, i) => {
      Y(G, 'post1', [v ? H.col('#e2d8c2') : P.wood], ...p, any(p[0], p[2]));
      const q = pts[i + 1];
      if (!q) return;
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]), r = isleDie(p[0], p[2], 5);
      if (!v) { if (!old || r < 0.6) isleSpan(G, r < (old ? 0.3 : 0.07) ? 'yard rail2' : 'yard rail1', [P.wood], p, q); return; }
      const n = Math.max(1, Math.round(l / 1.25)), t = k => p.map((a, j) => a + ((q[j] - a) * k) / n);
      for (let k = 0; k < n; k++) if (!old || isleDie(p[0] + k, p[2], 6) < 0.65) isleSpan(G, 'yard picket1', [], t(k), t(k + 1));
    });
  };
  ISLE.stairs = (H, G, n, at, P, rg, v) => {
    const st = H.mix(P.rock[0], H.col('#d9d2c4'), 0.4), old = H.now().DECAY;
    let last = null;
    for (let s = 0; s <= n; s++) {
      const [x, y, z, a] = at(s / n);
      if (old && s % 3 && isleDie(x, z, 5) < 0.25) continue;
      if (v === 1) isleSet(G, 'yard step2', [H.mul(st, 0.92 + 0.12 * isleDie(x, z, 9))], x - Math.cos(a) * 0.15, y - 0.1, z - Math.sin(a) * 0.15, a + (isleDie(x, z, 6) - 0.5) * 0.08);
      else isleSet(G, 'yard step1', [H.mul(P.wood, 0.92 + 0.14 * isleDie(x, z, 9))], x, y - 0.08, z, a + (isleDie(x, z, 6) - 0.5) * 0.09);
      if (s % 3 && s !== n) continue;
      const p = [x + Math.cos(a) * 0.8, y, z + Math.sin(a) * 0.8];
      isleSet(G, v === 1 ? 'yard pole2' : 'yard pole1', [v === 1 ? H.mul(st, 0.85) : P.wood], ...p, a);
      if (s && s % 9 === 0) isleSet(G, 'yard lantern1', [], p[0], y + 1.0, p[2], a);
      const e = [p[0], y + 1.0, p[2]];
      if (last) isleSpan(G, 'yard rope1', [v === 1 ? H.col('#4a4640') : H.col('#cdb27c')], last, e);
      last = e;
    }
  };
  // the jetty: from (x, z) out along a, jl long, its deck dy above the sea
  ISLE.jetty = (H, G, x, z, a, jl, dy, P) => {
    const c = Math.cos(a), s = Math.sin(a), at = d => [x + c * d, dy, z + s * d], e = jl - 3.2, n = Math.max(2, Math.round(e / 2.4)), w = [H.mul(P.wood, 1.02)], old = H.now().DECAY;
    for (let k = 0; k < n; k++) {
      const q = isleDie(x + k, z, 4);
      if (!old || q > 0.12) isleSpan(G, 'yard bay' + (q < (old ? 0.5 : 0.1) ? 3 : q < 0.5 ? 2 : 1), w, at((e * k) / n), at((e * (k + 1)) / n), 1, 1, 2.4);
      isleSet(G, k % 3 ? 'yard pile2' : 'yard pile1', w, ...at((e * k) / n + 0.35), a);
    }
    isleSet(G, 'yard head1', w, ...at(jl - 1.6), a);
    const L = (d, o) => { const p = at(d); return [p[0] - s * o, dy, p[2] + c * o]; };
    isleSet(G, 'yard crates1', w, ...L(1.5, 0.55), a + 1.3);
    isleSet(G, 'yard barrel1', w, ...L(2.7, -0.65), a);
    isleSet(G, 'yard pots2', w, ...L(4.3, 0.75), a + 0.3);
  };
}
