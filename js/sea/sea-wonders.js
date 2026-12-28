// =====================================================================
//  THE WONDERS: one huge thing in every sea, out in the widest open water, seen from kilometres off.
//  Something to steer for on a long crossing. Sail close (within 80 m) and you find what it hides:
//  coins, a piece of the story (lines.txt, wonder.<sea>) and the islands it lets you see from up there.
//  Once you've seen one from afar it's on your chart.
//   king  The Drowned King's Hand   witch The Leaning Spire        drown The Bell of Saint Brine
//   murk  The Black Galleon         ember The Ember Arch           sleep The Giant's Ribs
//   frost The Frozen Ship           mael  The Last Pillar
// =====================================================================
saveDefaults({ wonders: {}, wonderSeen: {} });
const WON = { list: [], built: false };
const WON_DEF = {
  king: { name: 'The Drowned King’s Hand', make: wonHand },
  witch: { name: 'The Leaning Spire', make: wonSpire },
  drown: { name: 'The Bell of Saint Brine', make: wonBell },
  murk: { name: 'The Black Galleon', make: wonGalleon },
  ember: { name: 'The Ember Arch', make: wonArch },
  sleep: { name: 'The Giant’s Ribs', make: wonRibs },
  frost: { name: 'The Frozen Ship', make: wonFrozen },
  mael: { name: 'The Last Pillar', make: wonPillar }
};
const wm = (c, o) => toon(c, o);
// from Blender (tools/blender/models/wonders.py): one mesh, with its far version from 420 m; what gives light by itself is a second one, and breathes with the night
// feet: [[x, z], ...], r: foam round each foot, for what does not stand in the sea as one round thing
function wonBaked(name, solid, feet, r) {
  const m = bakedLOD('won ' + name, 420);
  if (!m) return null;
  if (feet) feetOn(m.levels[0].object, feet, r);
  const g = new THREE.Group(),
    L = bakedGeo('won ' + name + ' glow'),
    W = { g, solid };
  g.add(m);
  if (L) {
    const l = new THREE.Mesh(L, new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, side: THREE.DoubleSide }));
    l.material.userData.noPoly = l.userData.noPoly = true;
    g.add(l);
    W.lit = l;
  }
  return W;
}
function wPart(g, geo, mat, x, y, z, rx, ry, rz) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = true;
  g.add(m);
  return m;
}
const wGlow = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op || 0.9 });
// each returns { g, solid: [[dx, dz, radius]...] }
// (stone, bone and ice from boat/prop-kit.js: one mesh each, what glows or swings apart from it)
function wonHand() {
  const nw = wonBaked('hand', [[-1.5, 0, 11]]);
  if (nw) return nw;
  const g = new THREE.Group();
  g.add(prop(101, (K, C) => {
    const S = '#a39a8a', D = '#857d70', L = '#bdb4a3';
    // the wrist and the palm, rising out of the sea; the fingers half closed, as if he had just let go of something
    K.beam([[0, -7, 8], [0, -2, 6.5], [0, 2.5, 3.5]], [6.2, 4.2], 9, D, [1, 0, 0]);
    K.skin([[1, 7.0, 4.4, 2.6], [4, 8.6, 4.6, 1.2], [8, 9.2, 4.2, -0.6], [11.5, 8.6, 3.4, -1.8]].map(q => [...Array(10)].map((_, k) => {
      const a = ((k + 0.5) / 10) * TAU, c = Math.cos(a), n = Math.sin(a);
      return [Math.sign(n) * Math.pow(Math.abs(n), 0.75) * q[1] * (0.97 + 0.06 * K.rnd()), q[0] + (K.rnd() - 0.5) * 0.4, q[3] + Math.sign(c) * Math.pow(Math.abs(c), 0.8) * q[2]];
    })), (r, k) => ((r + k) % 3 ? S : L));
    [[-6.6, 13, 0.2], [-2.3, 17, 0.06], [2.2, 16, -0.05], [6.4, 12.5, -0.2]].forEach(([x, l, sp], f) => {
      const b = 11, P = [[x, b - 1.5, -1.6], [x - sp * 3, b + l * 0.36, -2.6], [x - sp * 6, b + l * 0.68, -1.2], [x - sp * 7, b + l * 0.86, 1.8], [x - sp * 7, b + l * 0.84, 4.2]];
      if (f === 3) P.splice(3, 2); // (the little finger has broken off)
      for (let q = 0; q < P.length - 1; q++) {
        const r = 2.05 - 0.24 * q;
        K.beam([P[q], P[q + 1]], u => r * (1.04 - 0.1 * u), 8, q % 2 ? L : S);
        K.turned([[-0.5, r * 0.8], [0, r * 1.12], [0.5, r * 0.8]], 8, P[q + 1][0], P[q + 1][1], P[q + 1][2], D);
      }
      if (f !== 3) K.block(1.9, 1.5, 0.4, P[P.length - 1][0], P[P.length - 1][1] + 1.0, P[P.length - 1][2] - 0.3, L, 0, 0.3);
    });
    K.beam([[7.6, 5.5, 1.5], [11.4, 8.5, 2.4], [12.2, 12.4, 3.4]], u => 2.5 - 0.7 * u, 8, S);
    K.turned([[-0.7, 1.7], [0, 2.35], [0.7, 1.7]], 8, 11.4, 8.5, 2.4, D);
    // the king's ring, and the sea's own jewels
    placed(K, { x: -2.35, y: 15.2, z: -2.3, rx: -0.12 }, () => {
      K.turned([[-0.5, 2.2], [-0.45, 2.5], [0.45, 2.5], [0.5, 2.2]], 10, 0, 0, 0, C.gold);
      K.block(1.7, 1.7, 1.1, 0, 0, -2.7, C.redD, 0, 0.45);
    });
    for (const [x, y, z, r] of [[-7.5, 6, 3.4, 1.8], [4, 11.6, 0.6, 2.2], [8.2, 3.5, 3.6, 1.6], [-3, 11.8, -0.6, 1.7], [1, 6, 5.2, 1.9]]) K.turned([[-0.4, r], [0.3, r * 0.85], [0.7, r * 0.25]], 7, x, y, z, C.moss);
    for (let q = 0; q < 9; q++) {
      const a = (q / 9) * TAU, x = Math.sin(a) * 7.8, z = 2 + Math.cos(a) * 5.6;
      K.quad([x - 0.5, 4.6, z], [x + 0.5, 4.6, z], [x + 0.7, 1.2, z * 1.1], [x - 0.2, 0.2, z * 1.1], q % 2 ? '#4f5f2c' : '#667536');
    }
  }));
  return { g, solid: [[0, 0, 11]] };
}
function wonSpire() {
  const nw = wonBaked('spire', [[0, 0, 10]]);
  if (nw) return nw;
  const g = new THREE.Group(),
    T = new THREE.Group();
  T.add(prop(102, (K, C) => {
    const A = '#5d5270', D = '#473e58', L = '#766a8c', R = '#8a3f5a', R2 = '#a14e68';
    // the tower: courses of big stones, a waist, a crooked upper floor on brackets
    const cs = [[-6, 6.8], [2, 6.0], [9, 5.2], [17, 4.6], [26, 4.2], [32, 4.4]];
    for (let q = 0; q < cs.length - 1; q++) {
      const m = 2, P = [...Array(m + 1)].map((_, i) => [cs[q][0] + ((cs[q + 1][0] - cs[q][0]) * i) / m, cs[q][1] + ((cs[q + 1][1] - cs[q][1]) * i) / m]);
      K.skin(P.map((p, i) => [...Array(10)].map((_, k) => { const a = (k / 10) * TAU, r = p[1] * (1 + (K.rnd() - 0.5) * 0.05); return [Math.sin(a) * r, p[0], Math.cos(a) * r]; })), (i, k) => ((i + k + q) % 4 === 0 ? L : (i + k) % 2 ? A : D));
      K.turned([[cs[q + 1][0] - 0.4, cs[q + 1][1] + 0.1], [cs[q + 1][0] - 0.3, cs[q + 1][1] + 0.5], [cs[q + 1][0] + 0.3, cs[q + 1][1] + 0.5], [cs[q + 1][0] + 0.4, cs[q + 1][1]]], 10, 0, 0, 0, D);
    }
    for (let q = 0; q < 8; q++) placed(K, { ry: (q / 8) * TAU }, () => K.beam([[0, 30, 4.2], [0, 32.6, 6.4]], [0.35, 0.35], 4, C.dark, [1, 0, 0]));
    K.turned([[32.6, 6.5], [32.9, 6.8], [38.6, 6.3], [38.9, 6.6]], 8, 0, 0, 0, '#c9b795');
    for (let q = 0; q < 8; q++) placed(K, { ry: ((q + 0.5) / 8) * TAU }, () => K.block(0.5, 6.2, 0.4, 0, 35.7, 6.55, C.dark, 0, 0.1));
    // the hat of a roof, bent over at the top
    const roof = [[0, 38.4, 0, 8.4], [0.2, 41, 0, 6.2], [0.9, 45, 0.3, 4.1], [2.4, 49.5, 0.6, 2.4], [5.0, 53, 0.6, 1.2], [7.6, 53.6, 0.3, 0.2]];
    K.skin(roof.map(q => [...Array(8)].map((_, k) => [q[0] + Math.sin((k / 8) * TAU) * q[3], q[1] - (q[0] > 2 ? Math.sin((k / 8) * TAU) * q[3] * 0.5 : 0), q[2] + Math.cos((k / 8) * TAU) * q[3]])), (i, k) => ((i + k) % 2 ? R : R2));
    // a second, tiny tower grown out of its side, and stairs that go nowhere
    placed(K, { x: 6.2, y: 20 }, () => {
      K.turned([[-4, 0.3], [-1, 2.0], [4, 1.9], [4.2, 2.4]], 8, 0, 0, 0, L);
      K.turned([[4.1, 2.7], [6, 1.6], [9.4, 0.1]], 8, 0, 0, 0, R);
    });
    for (let q = 0; q < 16; q++) placed(K, { ry: -q * 0.3 }, () => K.block(1.3, 0.4, 2.0, 0, 1.2 + q * 0.75, 6.6 - q * 0.09, q % 2 ? L : A, 0, 0.1));
    for (let q = 0; q < 7; q++) placed(K, { ry: q * 0.95 + 0.3 }, () => K.beam([[0, -1, 6.6], [0.8, 7 + q, 5.9], [0, 12 + 1.6 * q, 5.2]], u => 0.3 * (1 - 0.7 * u), 5, '#4f6a3a'));
  }));
  // the lit windows
  for (let k = 0; k < 4; k++) wPart(T, new THREE.BoxGeometry(1.5, 2.8, 0.5), wGlow(0x8dff9a), Math.sin(k * 1.6) * (5.3 - k * 0.35), 11 + k * 6.2, Math.cos(k * 1.6) * (5.3 - k * 0.35), 0, k * 1.6, 0);
  for (let k = 0; k < 4; k++) wPart(T, new THREE.BoxGeometry(1.8, 2.4, 0.5), wGlow(0x8dff9a), Math.sin(k * 1.571 + 0.0) * 6.2, 35.7, Math.cos(k * 1.571) * 6.2, 0, k * 1.571, 0);
  T.rotation.z = 0.17;
  g.add(T);
  g.add(prop(112, (K, C) => {
    pRock(K, 0, 0, [[-5, 13], [0.6, 11.4], [2.4, 9.2], [3.2, 6]], 10, 0.24, (i, k) => (i === 0 ? '#2b2933' : i === 2 ? '#5d6e3c' : k % 2 ? '#4d4858' : '#5b5568'), { jy: 0.8 });
    // a dead tree with lanterns, on the shore
    K.beam([[8.6, 1, 3], [9, 4.6, 3.3], [10.4, 7.6, 3]], u => 0.6 - 0.35 * u, 6, C.dark);
    for (const [x, y, z] of [[11.8, 6.6, 4.6], [8.2, 8.4, 2], [11.6, 8.6, 1.6]]) {
      K.beam([[9.6, 6, 3.2], [x, y, z]], u => 0.24 - 0.16 * u, 5, C.dark);
      shipLamp(K, x, y - 0.75, z, 2.4, '#b6ffbe');
    }
  }));
  return { g, solid: [[0, 0, 10]], glow: T.children.filter(c => c.material.type === 'MeshBasicMaterial') };
}
function wonBell() {
  const nw = wonBaked('saint', [[0, 0, 10.5]]);
  if (nw) {
    // (she hangs from her beam, and swings with the swell)
    nw.bell = new THREE.Group();
    nw.bell.position.set(0.65, 21.7, 0);
    nw.bell.add(bakedMesh('won saintbell'));
    nw.g.add(nw.bell);
    return nw;
  }
  const g = new THREE.Group();
  g.add(prop(103, (K, C) => {
    const A = '#a0978a', D = '#7f776b', L = '#bab1a2';
    // a church tower up to its shoulders in the sea: big blocks at the corners, plain wall between, arches for the bell
    K.block(13, 24, 13, 0, 0, 0, A, 0, 0.3);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let q = 0; q < 11; q++) K.block(q % 2 ? 3.2 : 2.3, 2.1, q % 2 ? 2.3 : 3.2, sx * 6.1, -9 + q * 2.15, sz * 6.1, q < 5 ? D : q % 3 ? L : A, 0, 0.18);
    K.block(15.4, 1.1, 15.4, 0, 12.4, 0, L, 0, 0.25);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.block(3.4, 10, 3.4, sx * 5.1, 17.8, sz * 5.1, A, 0, 0.3);
    for (let q = 0; q < 4; q++) placed(K, { ry: (q * Math.PI) / 2 }, () => {
      for (const s of [-1, 1]) K.beam([[s * 3.4, 19.6, 5.3], [s * 2.3, 21.9, 5.3], [0, 23.0, 5.3]], [0.75, 1.3], 4, L, [0, 0, 1]);
      K.block(7, 1.4, 2.9, 0, 23.6, 5.2, A, 0, 0.2);
      K.block(2.4, 4.4, 0.5, 0, 6.6, 6.5, C.slate, 0, 0.2);
      for (const s of [-1, 1]) K.block(0.7, 5.2, 0.9, s * 1.5, 6.6, 6.6, L, 0, 0.15);
      K.block(1.4, 0.5, 1.1, 0, 14.0, 6.4, D, 0, 0.1);
    });
    K.block(15.8, 1.2, 15.8, 0, 24.7, 0, L, 0, 0.3);
    // the roof: slates gone at one corner, a crooked cross
    for (let q = 0; q < 4; q++) placed(K, { ry: (q * Math.PI) / 2 }, () => {
      for (let v = 0; v < 5; v++) {
        const w = u => 8.3 * (1 - u / 5.4), y0 = 25.2 + v * 2.5, y1 = y0 + 2.7;
        if (q === 1 && v === 1) continue;
        K.quad([-w(v), y0, w(v)], [w(v), y0, w(v)], [w(v + 1), y1, w(v + 1)], [-w(v + 1), y1, w(v + 1)], (v + q) % 2 ? '#5b7f7a' : '#4d6d6a');
        K.quad([-w(v), y0, w(v)], [w(v), y0, w(v)], [w(v), y0 - 0.45, w(v) - 0.2], [-w(v), y0 - 0.45, w(v) - 0.2], '#3f5a58');
      }
      if (q === 1) for (const x of [-4, -1.2, 1.8, 4.4]) K.beam([[x, 27.2, 6.9], [x * 0.78, 30.6, 5.2]], [0.24, 0.24], 4, C.dark);
    });
    placed(K, { y: 38, rz: 0.14 }, () => {
      K.block(0.5, 4.4, 0.5, 0, 1.6, 0, C.gold, 0, 0.1);
      K.block(2.4, 0.5, 0.5, 0, 2.5, 0, C.gold, 0, 0.1);
    });
    // weed to the tide line, and the top of the nave roof showing behind
    for (let q = 0; q < 16; q++) placed(K, { ry: Math.floor(q / 4) * 1.5708 }, () => {
      const x = -5 + (q % 4) * 3.3;
      K.quad([x - 0.8, 2.6 + K.rnd(), 6.75], [x + 0.8, 2.4 + K.rnd(), 6.75], [x + 0.6, -0.6, 7.3], [x - 0.6, -0.8, 7.3], q % 2 ? '#51612f' : '#6b7a3a');
    });
    for (let q = 0; q < 6; q++) for (const s of [-1, 1]) if (q !== 3 || s > 0) K.quad([0, 1.9, -7.4 - q * 2.5], [0, 1.9, -9.7 - q * 2.5], [s * 5, -2, -9.7 - q * 2.5], [s * 5, -2, -7.4 - q * 2.5], (q + s) % 2 ? '#5b7f7a' : '#48655f');
  }));
  const bell = new THREE.Group(),
    b = propBell();
  b.scale.setScalar(3.1);
  b.position.y = 3.2;
  bell.add(b);
  bell.position.set(0, 17.6, 0);
  g.add(bell);
  return { g, solid: [[0, 0, 10.5]], bell };
}
function wonGalleon() {
  const nw = wonBaked('wreck', [[0, 0, 13], [8, 17, 9], [-8, -17, 9]]);
  if (nw) return nw;
  const g = new THREE.Group(),
    W = galleonShip(); // (the same black ship you meet later, boat/ship-build.js: here she lies on the rocks, bigger, because you see her from far off)
  W.scale.setScalar(2.2);
  // (from far off a black outline is all there is to see of her)
  const F = prop(5, K => farBoat(K, { L: 20, b: 3.6, hull: '#2c282b', deckC: '#3a322e', masts: [[0, -5, 17, 0.3], [0, 1, 19, 0.32], [0, 6.5, 14, 0.26]], sails: [-5, 1, 6.5].flatMap((z, q) => [[[-3.4, 14 - q, z - 0.5], [3.4, 14 - q, z - 0.5], [4, 9, z - 1], [-3.2, 9.6, z - 1], '#38332f'], [[-4, 8.4, z - 0.5], [4, 8.4, z - 0.5], [4.2, 4.6, z - 1], [-3.8, 5.2, z - 1], '#332e2b']]) }));
  F.scale.setScalar(2.2);
  const Q = propLOD(W, F, 420);
  Q.rotation.set(0.12, 0.6, 0.32);
  Q.position.y = -2.5;
  g.add(Q);
  g.add(prop(104, K => {
    for (const [x, z, s] of [[10, 14, 5], [-9, -12, 4.4], [-12, 6, 3.6], [6, -16, 3.4]]) placed(K, { x, z }, () => propRockInto(K, s, true));
  }));
  const lamp = wPart(g, new THREE.CylinderGeometry(0.6, 0.8, 1.7, 6), wGlow(0x9fd3c7, 0.7), 0, 9, 24);
  return { g, solid: [[0, 0, 13], [8, 17, 9], [-8, -17, 9]], glow: [lamp] };
}
function wonArch() {
  const nw = wonBaked('arch', [[-14, 0, 7.5], [14, 0, 7.5]], [[-17, 0], [17, 0]], 6.6);
  if (nw) return nw;
  const g = new THREE.Group();
  g.add(prop(105, K => {
    const A = '#4a403c', D = '#352d2b', L = '#5f534d', H = '#7a4a38';
    const col = (i, k) => (i === 0 ? D : (i * 2 + k) % 5 === 0 ? H : (i + k) % 3 ? A : L);
    for (const s of [-1, 1]) {
      pRock(K, s * 15, 0, [[-6, 9], [1, 7.6], [6, 6.0, -s * 0.4], [12, 5.2, -s * 1.0], [18, 5.0, -s * 1.8], [24, 5.6, -s * 2.8], [29, 6.4, -s * 4.0]], 8, 0.24, col, { jy: 1.0 });
      pRock(K, s * 21, 4 * s, [[-5, 4.6], [1.5, 3.4], [6, 2.2], [8, 0.6]], 6, 0.35, col);
      pRock(K, s * 13, -8, [[-5, 4], [2, 2.8], [4.4, 0.9]], 6, 0.35, col);
    }
    // the span: great wedges leaning on each other, thinnest in the middle
    [[-13, 27.5, 4.4, 5.0, 0.3], [-8.2, 30.0, 4.0, 4.6, 0.2], [-3, 31.4, 3.4, 4.2, 0.07], [2.4, 31.5, 3.3, 4.2, -0.05], [7.6, 30.2, 3.9, 4.6, -0.18], [12.8, 27.6, 4.5, 5.0, -0.3]].forEach(([x, y, h, d, r], q) => placed(K, { x, y, rz: r }, () => K.block(5.9, h * 1.8, d * 2.1, 0, 0, 0, q % 2 ? A : L, 0, 1.0)));
    for (const [x, y, h] of [[-9, 34.4, 4.5], [-2, 35.0, 6.5], [5.6, 34.6, 3.6], [11, 32.4, 5]]) pRock(K, x, 0.6, [[y - 2, 1.7], [y + h * 0.5, 1.0, 0.3], [y + h, 0.12, 0.6]], 5, 0.3, col, { jy: 0.2 });
    for (const [x, l] of [[-6, 5], [-1.5, 3.4], [3.8, 6], [8, 3]]) K.beam([[x, 27.6, 0], [x + 0.2, 27.6 - l, 0.2]], u => 0.9 * (1 - u) + 0.05, 5, D);
  }));
  const cr = [];
  for (let k = 0; k < 6; k++) {
    const s = k < 3 ? -1 : 1, q = k % 3,
      m = prop(130 + k, K => K.beam([[0, -3.4, 0], [0.7, -1.2, 0.1], [-0.4, 0.8, 0], [0.5, 3.4, -0.1]], u => 0.12 + 0.3 * Math.sin(Math.PI * u), 4, '#ffffff'));
    cr.push(wPart(g, m.geometry, wGlow(0xff7a2a), s * (15 - q * 0.9) + (q - 1) * 2.6, 6 + q * 6.4, [6.4, 5.4, 5.2][q], 0, 0, s * 0.12));
  }
  return { g, solid: [[-14, 0, 7.5], [14, 0, 7.5]], glow: cr };
}
function wonRibs() {
  const nw = wonBaked('ribs', [[-1.5, 8, 9], [0, -9, 8], [2.6, 27, 7], [11, 17, 5], [-12, 19, 5]]);
  if (nw) return nw;
  const g = new THREE.Group();
  g.add(prop(106, (K, C) => {
    const spine = z => 11.6 - Math.pow((z + 6) / 26, 2) * 5;
    for (let k = 0; k < 9; k++) {
      const z = -30 + k * 6.4, r = 12.5 - Math.abs(k - 4) * 1.25, y = spine(z);
      for (const s of [-1, 1]) {
        const brk = (k === 2 && s > 0) || (k === 6 && s < 0);
        const P = [[s * 0.8, y, z], [s * r * 0.62, y + 0.6, z + 0.4], [s * r, y * 0.52, z + 0.9], [s * r * 0.98, 0, z + 1.2], [s * r * 0.7, -4, z + 1.2]];
        K.beam(brk ? P.slice(0, 3) : P, u => 1.15 - 0.42 * u, 6, k % 2 ? C.bone : '#d9cfb8', [0, 0, 1]);
      }
      // the backbone, one bone at a time
      K.block(2.7, 2.2, 3.6, 0, y + 0.2, z, k % 2 ? C.bone : C.boneD, 0, 0.55);
      K.beam([[0, y + 1, z], [0, y + 4.2 - Math.abs(k - 4) * 0.35, z + 1.4]], u => 0.8 - 0.55 * u, 5, C.bone);
      if (k < 8) K.block(1.9, 1.5, 2.6, 0, (y + spine(z + 6.4)) / 2 + 0.1, z + 3.2, C.boneD, 0, 0.4);
    }
    // the skull, chin in the water: a long face, deep eyes, a row of teeth
    placed(K, { y: 4.6, z: 31, rx: 0.12 }, () => {
      K.skin([[-6, 3.0, 2.6, 0.6], [-3, 5.4, 4.6, 0.8], [1, 5.6, 4.6, 0.4], [5, 4.0, 3.0, -0.6], [10, 2.7, 1.9, -1.8], [12.4, 1.3, 0.9, -2.4]].map(q => [...Array(9)].map((_, k) => { const a = ((k + 0.5) / 9) * TAU; return [Math.sin(a) * q[1], q[3] + Math.cos(a) * q[2], q[0]]; })), (i, k) => ((i + k) % 3 ? C.bone : '#d9cfb8'));
      for (const s of [-1, 1]) {
        K.block(1.5, 2.3, 2.7, s * 4.7, 1.0, 1.6, '#3b3732', s * 0.25, 0.6);
        K.beam([[s * 3.2, 3.6, -0.6], [s * 5.7, 2.9, 1.4], [s * 4.6, 1.2, 4.2]], [0.7, 0.7], 5, C.boneD);
        K.beam([[s * 4.2, -2.2, -2], [s * 4.0, -4.6, 3], [s * 1.6, -4.2, 11]], u => 1.0 - 0.4 * u, 6, C.boneD);
        for (let q = 0; q < 6; q++) K.beam([[s * (3.6 - q * 0.42), -2.2, 4 + q * 1.3], [s * (3.5 - q * 0.42), -3.7, 4.1 + q * 1.3]], u => 0.34 * (1 - u) + 0.04, 5, C.white);
      }
    });
    // sand drifted against it, and grass on the sand
    pRock(K, 0, 6, [[-3, 14], [0.2, 10.5], [1.2, 6], [1.6, 2]], 11, 0.2, '#e3d3a4', { jy: 0.3, sz: 1.7 });
    for (let q = 0; q < 14; q++) {
      const a = K.rnd() * TAU, r = K.rnd() * 6, x = Math.sin(a) * r, z = 6 + Math.cos(a) * r * 1.6;
      for (const o of [-1, 0, 1]) K.tri([x + o * 0.3 - 0.12, 1.0, z], [x + o * 0.3 + 0.12, 1.0, z], [x + o * 0.75, 2.5, z + 0.3], '#93a35a');
    }
  }));
  return { g, solid: [[0, -10, 7], [0, 10, 7]] };
}
function wonFrozen() {
  const nw = wonBaked('frozen', [[1, -1.5, 21.5]], [[-20.6, 5.6], [-6.6, 24.6], [18.6, 9.2], [8.4, 18.6]], 3.6);
  if (nw) {
    // (the clear ice over her stern: you look through it)
    const m = new THREE.Mesh(bakedGeo('won frozen glass'), Object.assign(BLIGHT.mat(true), { transparent: true, opacity: 0.45, depthWrite: false, side: THREE.FrontSide }));
    m.renderOrder = 1;
    nw.g.add(m);
    return nw;
  }
  const g = new THREE.Group();
  const ice = prop(107, (K, C) => {
    const col = (i, k) => (i === 0 ? C.iceDD : (i + k) % 4 === 0 ? C.iceD : (i * 3 + k) % 5 === 0 ? '#cfe6ee' : C.ice);
    pRock(K, -3, 0, [[-7, 17], [0.4, 19.5], [3, 17.4], [8, 14.6, -1], [13, 10.4, -2.4], [18, 6.0, -3], [23, 1.0, -2.6]], 10, 0.26, col, { jy: 1.4, sz: 0.86, tw: 0.2 });
    pRock(K, 9, -9, [[-6, 9.5], [0.4, 9], [7, 6.4], [12, 3.2, 0.8], [15, 0.6, 1.2]], 8, 0.3, col, { jy: 1.0 });
    pRock(K, 9, 15, [[-5, 6.5], [0.3, 6.2], [3.2, 4.4], [5, 1]], 8, 0.3, col, { jy: 0.6 });
    pRock(K, 18, -2, [[-5, 5.5], [0.3, 5.2], [2, 3.8], [3.4, 0.9]], 7, 0.3, col, { jy: 0.4 });
    pRock(K, 20, 10, [[-5, 5], [0.3, 4.6], [1.6, 3], [2.4, 0.8]], 7, 0.3, col, { jy: 0.4 });
    for (let q = 0; q < 12; q++) {
      const x = 2 + q * 1.05, l = 1.4 + K.rnd() * 2.6;
      K.beam([[x, 9.4 - q * 0.42, 11 - q * 0.2], [x, 9.4 - q * 0.42 - l, 11.1 - q * 0.2]], u => 0.36 * (1 - u) + 0.02, 5, q % 2 ? C.iceD : C.ice);
    }
  });
  g.add(ice);
  // the Wren herself (boat/ship-build.js), held in the side of it, bow up; big, because you see her from far off
  const W = wrenShip('ice');
  W.scale.setScalar(3);
  W.position.set(13, 5.5, 7);
  W.rotation.set(0.2, 0.45, -0.22);
  g.add(W);
  return { g, solid: [[0, 0, 20]] };
}
function wonPillar() {
  const g = new THREE.Group();
  g.add(prop(108, (K, C) => {
    const A = '#7f7b8a', D = '#5f5b6a', L = '#9c98a8';
    // a fluted drum on drum, each a little out of line with the last
    let y = -5;
    for (let q = 0; q < 8; q++) {
      const h = 6.6, r = 5.7 - q * 0.16, ox = (K.rnd() - 0.5) * 0.7, oz = (K.rnd() - 0.5) * 0.7, n = 16;
      placed(K, { x: ox, z: oz, ry: K.rnd() }, () => K.skin([[y, 0.96], [y + 0.4, 1], [y + h - 0.4, 0.98], [y + h, 0.94]].map(p => [...Array(n)].map((_, k) => { const a = (k / n) * TAU, rr = r * p[1] * (k % 2 ? 0.9 : 1.03); return [Math.sin(a) * rr, p[0], Math.cos(a) * rr]; })), (i, k) => (k % 4 === q % 4 ? L : k % 2 ? D : A)));
      y += h;
    }
    placed(K, { y, rz: 0.1 }, () => {
      K.turned([[0, 4.6], [1.6, 6.4], [2.2, 6.6]], 16, 0, 0, 0, L);
      K.block(14, 2.2, 14, 0, 3.2, 0, A, 0.3, 0.35);
      for (const [x, z] of [[-1, -1], [1, 1], [1, -1]]) placed(K, { ry: 0.3 }, () => K.turned([[1.0, 0.9], [1.9, 1.7], [2.8, 0.9]], 8, x * 5.9, 0, z * 5.9, D));
      K.block(6, 1.6, 9, -2.5, 5.0, 0.5, D, 0.5, 0.4);
    });
    pRock(K, 0, 0, [[-6, 10.5], [0.3, 9], [1.6, 7.6], [2.2, 6]], 10, 0.24, (i, k) => (i === 0 ? '#343140' : k % 2 ? D : A), { jy: 0.6 });
    for (const [x, z, r] of [[11, 4, 0.5], [-9, -8, 1.2], [-10, 6, 2.2]]) placed(K, { x, z, y: 0.4, ry: r, rz: 1.45 }, () => K.skin([[-3, 1], [3, 0.97]].map(p => [...Array(12)].map((_, k) => { const a = (k / 12) * TAU, rr = 3.4 * p[1] * (k % 2 ? 0.9 : 1.03); return [Math.sin(a) * rr, p[0], Math.cos(a) * rr]; })), (i, k) => (k % 2 ? D : A)));
  }));
  const rings = [];
  for (let k = 0; k < 3; k++) rings.push(wPart(g, new THREE.TorusGeometry(7.6 + k, 0.28, 4, 20), wGlow(0x9fc8ff, 0.6), 0, 12 + k * 13, 0, Math.PI / 2, 0, 0));
  return { g, solid: [[0, 0, 7]], glow: rings };
}

// ---------- where: the widest open water of each sea ----------
function wonBuild() {
  if (WON.built || !ISL.length || typeof seaAt !== 'function') return;
  WON.built = true;
  for (const reg of SEA_ORDER) {
    const D = WON_DEF[reg],
      isl = ISL.filter(e => e.o.reg === reg);
    if (!D || !isl.length) continue;
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const e of isl) {
      x0 = Math.min(x0, e.o.x);
      x1 = Math.max(x1, e.o.x);
      z0 = Math.min(z0, e.o.z);
      z1 = Math.max(z1, e.o.z);
    }
    let best = null;
    // (the widest water there is: if no spot is that clear, ask for a little less, until one is. The Arch
    //  and the Wren in the ice must always exist, or the story stops)
    for (const [gap, pg] of [
      [350, 500],
      [240, 350],
      [150, 220],
      [90, 120]
    ]) {
    if (best) break;
    for (let i = 0; i <= 14; i++)
      for (let j = 0; j <= 14; j++) {
        const x = x0 + ((x1 - x0) * i) / 14,
          z = z0 + ((z1 - z0) * j) / 14;
        if (seaAt(x, z) !== reg) continue;
        const near = Math.min(...ISL.map(e => Math.hypot(e.o.x - x, e.o.z - z) - e.o.r));
        if (
          near < gap ||
          groundH(x, z) > -12 ||
          (typeof PL !== 'undefined' && PL.list.some(p => Math.hypot(p.x - x, p.z - z) < pg))
        )
          continue;
        // the widest water, but not off at the edge of the sea
        const score = Math.min(near, 1400);
        if (!best || score > best.s) best = { x, z, s: score };
      }
    }
    if (!best) continue;
    const W = D.make();
    W.g.position.set(best.x, 0, best.z);
    W.g.rotation.y = (reg.length * 1.3) % TAU;
    // (the Wren in the ice: the wave has a back, and from behind you see only that. So she is turned to whoever comes from Frostgard)
    if (reg === 'frost') { const h = isl.find(e => e.o.main); if (h) W.g.rotation.y = Math.atan2(h.o.x - best.x, h.o.z - best.z) - 0.4; }
    W.g.visible = false;
    scene.add(W.g);
    const cs = Math.cos(W.g.rotation.y),
      sn = Math.sin(W.g.rotation.y);
    W.col = (W.solid || []).map(([dx, dz, s]) => ({
      x: best.x + dx * cs + dz * sn,
      z: best.z - dx * sn + dz * cs,
      s: s / 1.35
    }));
    WON.list.push(Object.assign(W, { reg, name: D.name, x: best.x, z: best.z }));
  }
}
SEA_TICKS.push(dt => {
  if (!WON.built) return wonBuild();
  for (const W of WON.list) {
    const d = Math.hypot(W.x - B.x, W.z - B.z);
    W.g.visible = d < 3900;
    if (!W.g.visible) continue;
    W.g.position.y = seaY(W.x, W.z) * 0.3;
    for (const q of W.glow || [])
      q.material.opacity = 0.45 + 0.4 * Math.max(DARK, 0.3) + 0.1 * Math.sin(time * 2 + q.id);
    if (W.lit) W.lit.material.color.setScalar(0.72 + 0.28 * Math.max(DARK, 0.3) + 0.05 * Math.sin(time * 1.7 + W.x));
    if (W.bell) W.bell.rotation.z = 0.1 * Math.sin(time * 0.8);
    // solid
    if (typeof STACKS !== 'undefined')
      for (const c of W.col) if (!STACKS.some(s => s.o === c)) STACKS.push({ o: c });
    // seen from afar: it goes on your chart
    if (d < 3000 && !LOG.wonderSeen[W.reg]) {
      LOG.wonderSeen[W.reg] = 1;
      saveLogSoon();
      if (typeof seaOpen !== 'function' || seaOpen(W.reg))
        hint(W.name + ' on the horizon · it’s on your chart');
    }
    if (
      d < 600 &&
      !LOG.wonders[W.reg] &&
      !(typeof SEV !== 'undefined' && SEV.cur) &&
      !(typeof ENC !== 'undefined' && ENC.cur)
    )
      seaPill('&#10022; <b>' + W.name + '</b> · sail close to see what it hides · ' + Math.round(d) + ' m');
    if (d < 80 && !LOG.wonders[W.reg]) wonFind(W);
  }
});
function wonFind(W) {
  LOG.wonders[W.reg] = 1;
  coins(40, W.name);
  // from up there you can see islands: the two nearest you haven't found go on the chart
  const un = ISL.filter(
    e => e.o.reg === W.reg && e.o.land !== false && !LOG.visited[e.o.name] && !LOG.seen[e.o.name]
  )
    .sort((a, b) => Math.hypot(a.o.x - W.x, a.o.z - W.z) - Math.hypot(b.o.x - W.x, b.o.z - W.z))
    .slice(0, 2);
  for (const e of un) {
    LOG.seen[e.o.name] = 1;
    LOG.rumor[e.o.name] = 1;
  }
  saveLog();
  const story = lineFrom('wonder.' + W.reg) || '';
  // (not over the last hundred metres of the Fire Under: it is found, the card stays away)
  if (typeof evShow === 'function' && !GD.on)
    evShow(
      'find',
      '<b>' +
        W.name +
        '</b>' +
        story +
        (un.length ? '<br><i>From here you can see ' + un.map(e => e.o.name).join(' and ') + '.</i>' : '') +
        '<div class="dl"><span class="p">+40 coins</span></div>',
      9
    );
  else say('', W.name + '. ' + story);
  if (typeof musicCue === 'function') musicCue('discover');
  if (typeof progMet === 'function') progMet('wonder:' + W.reg);
}
// on the chart: a small star and the name, once seen
(window.WC_OVER = window.WC_OVER || []).push((c, P, dpr) => {
  for (const W of WON.list) {
    if (!LOG.wonderSeen[W.reg]) continue;
    const [x, y] = P(W.x, W.z);
    c.save();
    c.fillStyle = LOG.wonders[W.reg] ? '#b8892c' : '#5a4632';
    c.font = 'bold ' + 15 * dpr + 'px "IM Fell English",Georgia,serif';
    c.textAlign = 'center';
    c.fillText('✦', x, y + 5 * dpr);
    c.font = 'italic ' + 11 * dpr + 'px "IM Fell English",Georgia,serif';
    c.fillText(W.name, x, y + 18 * dpr);
    c.restore();
  }
});
