// =====================================================================
//  THE PIRATE SLOOP HE CAN BUY: everything that makes her one, laid over his own boat (boat-build.js) and only there while he sails her.
//    aboard   a jagged bulwark with gun ports, a stern board with gilt cutlasses, a kraken's arm carved round the bowsprit, a chest that
//             won't close, shot in a ring of rope, a parrot on the corner post
//    guns     four, one mesh a side: they kick back when they fire (pirateKick, from gunFire in ships.js)
//    him      a three-cornered hat and a patch over one eye (pirateHat); his own cap is only not drawn
//    nest     a barrel for a lookout at the top of the mast (a child of the mast, so it goes where the mast goes)
//    cloth    black, shot through, patched in red, his own sign on it: the anchor from his cap over two cutlasses (pirateCloth, from signsPaint)
//  The skull is the real pirates' own (jollyRoger): not on her, or you can't tell who is who.
//  Models: tools/blender/models/pirate.py.
// =====================================================================
const PIRG = { made: false, aboard: null, guns: [], nest: null, kick: [0, 0], pen: null };
const pirateOn = () => shipNow().id === 'pirate' && !(typeof END !== 'undefined' && END.wren);
const PIRC = { black: '#34303a', blackL: '#423d49', red: '#97321f', redL: '#b03c28', gold: '#e2ac40', bone: '#d8cba8' };
// a cutlass, flat: from the pommel (0, 0) up to its point. f: flips the curve
const PIR_BLADE = [[-0.05, 0.2], [0.05, 0.2], [0.1, 0.55], [0.09, 0.85], [-0.02, 1.12], [-0.03, 0.85], [-0.035, 0.5]],
  PIR_HILT = [[-0.035, 0], [0.035, 0], [0.035, 0.2], [-0.035, 0.2]],
  PIR_GUARD = [[-0.13, 0.17], [0.13, 0.17], [0.13, 0.235], [-0.13, 0.235]],
  PIR_ANCHOR = [
    [[-0.04, -0.5], [0.04, -0.5], [0.04, 0.4], [-0.04, 0.4]],
    [[-0.24, 0.2], [0.24, 0.2], [0.24, 0.29], [-0.24, 0.29]],
    [[-0.11, 0.5], [0, 0.39], [0.11, 0.5], [0, 0.61]],
    [[0, -0.58], [0.3, -0.42], [0.42, -0.14], [0.3, -0.18], [0.22, -0.32], [0, -0.45]],
    [[0, -0.58], [-0.3, -0.42], [-0.42, -0.14], [-0.3, -0.18], [-0.22, -0.32], [0, -0.45]]
  ];
function pirateMake() {
  PIRG.made = true;
  const own = n => bakedMesh('pirate ' + n); // (from Blender since v2.269: tools/blender/models/pirate.py. Below, after ||, the ones built in code: ?oldmodels)
  const st = B.station,
    zAt = z => clamp((z + 2.75) / 4.85, 0, 1),
    PORTS = [-0.52, 0.56];
  // ---------- aboard ----------
  PIRG.aboard = own('aboard') || prop(41, (K, C) => {
    // the bulwark: short boards of uneven height, dark, with a red one here and there; open where the guns look out
    for (const sd of [-1, 1]) {
      const B0 = [-1.5, -1.18, -0.86, -0.72, -0.32, 0.02, 0.36, 0.76, 1.06, 1.38, 1.7, 2.02],
        H = [0.2, 0.3, 0.24, 0, 0.27, 0.32, 0, 0.25, 0.33, 0.26, 0.36];
      for (let i = 0; i < B0.length - 1; i++) {
        const h = H[i];
        if (!h) continue;
        const a = B0[i] + 0.012,
          b = B0[i + 1] - 0.012,
          A = st(zAt(a)),
          D2 = st(zAt(b)),
          t = sd > 0 ? 0.02 : -0.02, // (never two the same)
          ring = (S, z, hh) => [[sd * (S.b + 0.07), S.s + 0.05], [sd * (S.b + 0.12), S.s + hh], [sd * (S.b + 0.09), S.s + hh + 0.025], [sd * (S.b + 0.045), S.s + hh], [sd * (S.b - 0.005), S.s + 0.05]].map(q => [q[0], q[1], z]);
        const c = i === 1 || i === 8 ? PIRC.red : i % 2 ? PIRC.black : PIRC.blackL;
        K.skin([ring(A, a, h + t), ring(D2, b, h - t * 1.6)], (q, k) => (k === 1 || k === 2 ? pShade(c, 1.22) : c));
      }
      // a red sill and two posts at every port
      for (const z of PORTS) for (const q of [-1, 1]) {
        const zz = z + q * 0.2,
          S = st(zAt(zz));
        K.block(0.13, 0.36, 0.09, sd * (S.b + 0.05), S.s + 0.19, zz, PIRC.red, 0, 0.03);
      }
      // iron on her side: a chain plate with a ring, so she looks as if she has held on to others
      const S = st(zAt(-1.7));
      K.block(0.05, 0.2, 0.16, sd * (S.b + 0.09), S.s - 0.14, -1.7, C.iron, sd * 0.42, 0.02);
    }
    // ---------- the stern ----------
    const T = st(1).s,
      z = 2.3,
      put = (P, cx, cy, s, a, col, d, zz) => K.plate(P, (x, y, t) => [cx + s * (x * Math.cos(a) - y * Math.sin(a)), cy + s * (x * Math.sin(a) + y * Math.cos(a)), (zz || z) + d * t], col);
    const board = [[-0.7, -0.2], [0.7, -0.2], [0.76, 0.2], [0.62, 0.36], [0.4, 0.38], [0.22, 0.54], [0, 0.6], [-0.22, 0.54], [-0.4, 0.38], [-0.62, 0.36], [-0.76, 0.2]];
    K.plate(board, (x, y, t) => [x, T + y, z + 0.035 * t], PIRC.black, PIRC.gold);
    K.plate(board, (x, y, t) => [x * 0.9, T + 0.17 + (y - 0.17) * 0.84, z + 0.045 * t], PIRC.red);
    // (his anchor, and two cutlasses behind it, in gilt. On both faces: he looks at it all day)
    for (const f of [-1, 1]) {
      for (const s of [-1, 1]) {
        const R = P => P.map(q => [q[0] * s, q[1]]);
        for (const [P, c] of [[PIR_BLADE, C.bone], [PIR_HILT, C.dark], [PIR_GUARD, PIRC.gold]]) put(R(P), s * 0.37, T - 0.05, 0.76, s * 1.0, c, 0.012, z + f * (0.056 + s * 0.008));
      }
      for (const P of PIR_ANCHOR) put(P, 0, T + 0.2, 0.36, 0, PIRC.gold, 0.014, z + f * 0.082);
    }
    for (const s of [-1, 1]) {
      K.beam([[s * 0.76, T - 0.28, z], [s * 0.78, T + (s < 0 ? 0.2 : 0.5), z]], [0.06, 0.06], 6, PIRC.black, [0, 0, 1]);
      // (no gold on the lantern's side: the lamp is gold enough)
      if (s < 0) K.turned([[0, 0.04], [0.03, 0.09], [0.1, 0.1], [0.15, 0.05]], 7, s * 0.78, T + 0.2, z, PIRC.gold);
    }
    // ---------- the parrot who came with her ----------
    // (low: from behind he must not sit in front of the captain's hat)
    placed(K, { x: -0.8, y: T + 0.34, z, ry: 0.5, s: 0.8 }, () => {
      K.turned([[0, 0.05], [0.07, 0.1], [0.18, 0.115], [0.28, 0.09], [0.33, 0.07]], 7, 0, 0, 0, '#c0432f');
      K.block(0.17, 0.15, 0.18, 0, 0.4, -0.02, '#c0432f', 0, 0.06);
      K.beam([[0, 0.42, -0.1], [0, 0.4, -0.17], [0, 0.34, -0.19]], u => 0.045 - 0.025 * u, 5, C.ink);
      for (const s of [-1, 1]) {
        K.block(0.02, 0.07, 0.07, s * 0.085, 0.42, -0.05, C.cream, 0, 0.015);
        K.block(0.025, 0.03, 0.03, s * 0.092, 0.42, -0.055, C.ink, 0, 0.005);
        K.beam([[s * 0.1, 0.27, -0.01], [s * 0.125, 0.14, 0.04], [s * 0.07, -0.03, 0.13]], u => [0.035, 0.075 - 0.045 * u], 5, C.blue);
        K.beam([[s * 0.108, 0.27, -0.01], [s * 0.132, 0.2, 0.02]], [0.036, 0.07], 5, C.gold);
      }
      K.beam([[0, 0.06, 0.07], [0, -0.12, 0.16], [0, -0.3, 0.2]], u => [0.055 - 0.02 * u, 0.025], 5, '#97321f', [1, 0, 0]);
    });
    // ---------- the kraken's arm round the bowsprit ----------
    {
      const by = 1.54, bz = -2.75, // (where the bowsprit leaves the stem, and how it rises: boat-build.js)
        spr = z2 => by + 0.02 + (0.22 * (bz - z2)) / 1.2,
        L = [[0, 0.3, -2.3], [0, 0.55, -2.56], [0.03, 0.82, -2.72], [0.12, 1.1, -2.84], [0.2, 1.36, -2.92]],
        n = 16;
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          a = 0.15 + u * TAU * 1.3,
          r = 0.2 - 0.05 * u,
          zz = -2.98 - 0.72 * u;
        L.push([Math.cos(a) * r, spr(zz) - 0.02 - Math.cos(a * 1 + 1.57) * -r, zz]);
      }
      const e = L[L.length - 1];
      L.push([e[0] - 0.1, e[1] + 0.13, e[2] - 0.06], [e[0] - 0.12, e[1] + 0.3, e[2] - 0.03], [e[0] - 0.03, e[1] + 0.4, e[2] + 0.02], [e[0] + 0.07, e[1] + 0.34, e[2] + 0.02], [e[0] + 0.05, e[1] + 0.25, e[2]]);
      const thick = u => 0.125 - 0.092 * u;
      K.beam(L, thick, 7, PIRC.redL);
      // suckers, on the side that grips
      for (let i = 5; i < L.length - 4; i += 2) {
        const p = L[i], c = [0, spr(p[2]), p[2]],
          d = K.nrm([p[0] - c[0], p[1] - c[1], 0]), r = thick(i / (L.length - 1));
        const q = [p[0] + d[0] * r * 0.62, p[1] + d[1] * r * 0.62, p[2] - r * 0.72];
        K.block(r * 0.72, r * 0.72, r * 0.5, q[0], q[1], q[2], PIRC.bone, 0, r * 0.3);
      }
    }
    // ---------- what she took ----------
    placed(K, { x: 0.02, y: 0.44, z: -0.06, ry: 0.16, s: 0.62 }, () => {
      K.block(1.15, 0.5, 0.74, 0, 0.26, 0, C.woodM, 0, 0.04);
      for (const q of [-0.46, 0.46]) K.block(0.12, 0.54, 0.8, q, 0.27, 0, PIRC.gold, 0, 0.03);
      K.block(0.22, 0.2, 0.08, 0, 0.4, 0.39, C.iron, 0, 0.03);
      // too full to shut
      K.skin([[0.5, 0.5, 0.32], [0.66, 0.4, 0.25], [0.79, 0.16, 0.1]].map(([y, a, b]) => [...Array(8)].map((_, k) => [Math.sin((k / 8) * TAU) * a * (0.9 + 0.2 * K.rnd()), y, Math.cos((k / 8) * TAU) * b])), PIRC.gold);
      for (const [x, y, z, c] of [[0.25, 0.68, 0.14, '#c0432f'], [-0.2, 0.7, 0.12, '#4f8f66'], [0.02, 0.8, 0.02, C.bone || '#e6dcc6']]) K.turned([[-0.06, 0.02], [0, 0.075], [0.06, 0.02]], 6, x, y, z, c);
      // the lid, thrown back
      placed(K, { y: 0.53, z: -0.38, rx: -1.15 }, () => {
        K.skin([-0.58, 0.58].map(x => [[0, 0], [0.2, 0.05], [0.26, 0.38], [0.2, 0.7], [0, 0.76], [-0.02, 0.38]].map(q => [x, q[0], q[1]])), C.wood);
        for (const q of [-0.46, 0.46]) K.skin([q - 0.06, q + 0.06].map(x => [[-0.01, -0.02], [0.22, 0.03], [0.29, 0.38], [0.22, 0.73], [-0.01, 0.79]].map(p => [x, p[0], p[1]])), PIRC.gold);
      });
    });
    for (let i = 0; i < 9; i++) K.block(0.055, 0.02, 0.055, 0.02 + 0.42 * Math.sin(i * 2.4), 0.445, 0.1 + 0.3 * Math.cos(i * 1.7), PIRC.gold, i, 0.01);
    // shot, in a ring of rope
    K.beam([...Array(9)].map((_, i) => [0.52 + Math.sin((i / 8) * TAU) * 0.15, 0.47, 0.32 + Math.cos((i / 8) * TAU) * 0.15]), 0.035, 5, C.rope);
    for (const [x, y, zz] of [[0.46, 0.5, 0.27], [0.59, 0.5, 0.29], [0.52, 0.5, 0.4], [0.525, 0.6, 0.32]]) K.turned([[-0.07, 0.03], [-0.03, 0.07], [0.03, 0.07], [0.07, 0.03]], 7, x, y, zz, C.iron);
  });
  PIRG.aboard.userData.low = true; // (stays with the hull when he changes to the Wren: core/meshy.js)
  boat.add(PIRG.aboard);
  // ---------- the guns ----------
  PIRG.guns = [-1, 1].map(sd => {
    const m = own('guns' + (sd > 0 ? 1 : 0)) || prop(43 + sd, (K, C) => {
      for (const z of PORTS) {
        const S = st(zAt(z)),
          y = S.s + 0.17,
          x = S.b,
          bar = [[x - 0.5, 0.05], [x - 0.47, 0.115], [x - 0.38, 0.135], [x + 0.05, 0.12], [x + 0.3, 0.098], [x + 0.34, 0.132], [x + 0.42, 0.125]];
        K.skin(bar.map(q => [...Array(9)].map((_, k) => [sd * q[0], y + Math.cos((k / 9) * TAU) * q[1] + (q[0] - x) * 0.08, z + Math.sin((k / 9) * TAU) * q[1]])), C.iron);
        // (brass at the breech and the muzzle, and a dark mouth)
        for (const [a, r] of [[x - 0.3, 0.147], [x + 0.18, 0.123]]) K.beam([[sd * a, y + (a - x) * 0.08, z], [sd * (a + 0.055), y + (a - x) * 0.08, z]], r, 9, PIRC.gold);
        K.beam([[sd * (x + 0.415), y + 0.034, z], [sd * (x + 0.427), y + 0.034, z]], 0.075, 8, C.ink);
        K.block(0.46, 0.12, 0.26, sd * (x - 0.28), y - 0.17, z, PIRC.red, 0, 0.03);
        for (const q of [-1, 1]) for (const w of [-0.42, -0.14]) K.beam([[sd * (x + w), y - 0.23, z + q * 0.13], [sd * (x + w), y - 0.23, z + q * 0.18]], 0.075, 7, C.woodM);
      }
    });
    m.userData.low = true;
    boat.add(m);
    return m;
  });
  // ---------- the crow's nest ----------
  PIRG.nest = own('nest') || prop(47, (K, C) => {
    const y = 6.62, z = -0.5, n = 10,
      R = [[0, 0.27], [0.06, 0.3], [0.26, 0.355], [0.48, 0.345]];
    K.skin(R.map(q => [...Array(n)].map((_, k) => [Math.sin((k / n) * TAU) * q[1], y + q[0], z + Math.cos((k / n) * TAU) * q[1]])), (i, k) => (k % 4 === 1 ? PIRC.red : k % 2 ? C.dark : C.darkL), true);
    K.turned([[0.02, 0.28], [0.05, 0.28]], n, 0, y, z, C.wood);
    for (const [q, r] of [[0.08, 0.318], [0.38, 0.362]]) K.turned([[q, r], [q + 0.055, r + 0.006]], n, 0, y, z, C.iron);
    // (a rim you can lean on, and three struts under it)
    K.beam([...Array(n + 1)].map((_, k) => [Math.sin((k / n) * TAU) * 0.345, y + 0.5, z + Math.cos((k / n) * TAU) * 0.345]), 0.036, 5, C.woodM);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + Math.PI; K.beam([[Math.sin(a) * 0.06, y - 0.28, z + Math.cos(a) * 0.06], [Math.sin(a) * 0.24, y + 0.03, z + Math.cos(a) * 0.24]], 0.03, 4, C.dark); }
    // the pole goes on, for the red flag; and somebody left a spyglass up there
    K.beam([[0, y + 0.2, z], [0.03, 8.12, z]], u => 0.055 - 0.02 * u, 6, C.dark, [0, 0, 1]);
    K.turned([[0, 0.03], [0.03, 0.07], [0.09, 0.07], [0.13, 0.02]], 7, 0.03, 8.1, z, PIRC.gold);
    K.beam([[0.2, y + 0.42, z - 0.2], [0.33, y + 0.6, z - 0.34]], 0.045, 6, PIRC.gold);
  });
  B.mastM.add(PIRG.nest);
  // the red flag: long, with a torn tail ("no quarter")
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0.3, 0, 0, -0.3, 0, 0, 0.27, 0.85, 0, -0.3, 0, 0, -0.27, 0.8, 0, 0.27, 0.85,
    0, 0.27, 0.85, 0, 0.02, 0.83, 0, 0.21, 1.6, 0, 0.02, 0.83, 0, -0.27, 0.8, 0, -0.16, 1.32], 3));
  PIRG.pen = { mine: g, his: B.pen.geometry, y: B.pen.position.y };
  BLIGHT.add(PIRG.aboard, ...PIRG.guns, PIRG.nest);
}
function pirateDress() {
  const on = pirateOn();
  if (on && !PIRG.made) pirateMake();
  if (!PIRG.made) return;
  PIRG.on = on;
  for (const m of [PIRG.aboard, ...PIRG.guns, PIRG.nest]) m.visible = on;
  B.pen.geometry = on ? PIRG.pen.mine : PIRG.pen.his;
  B.pen.position.y = on ? 7.72 : PIRG.pen.y;
  pirateHat();
}
// ---------- his hat and his patch ----------
// (only while he sails her, and never in the sad nights: there he is himself, in his own cap)
const pirateHatOn = () => !!PIRG.on && GD.on !== 'night' && GD.on !== 'vane' && !(typeof TOY !== 'undefined' && TOY.bare);
function pirateHat() {
  const H = B.hero,
    on = pirateHatOn();
  if (!H || !(H.kit || H.cap) || !!PIRG.hatOn === on) return;
  PIRG.hatOn = on;
  if (!PIRG.hat) hatMake(H);
  PIRG.hat.visible = PIRG.patch.visible = on;
  if (H.cap) castShow(H.cap, !on);
  else H.mesh.geometry.setDrawRange(0, on ? H.capFrom : Infinity);
}
function hatMake(H) {
  if (H.cap) {
    for (const k of ['hat', 'patch']) {
      PIRG[k] = new THREE.Mesh(bakedGeo('pirate ' + k), CAPT.mat());
      PIRG[k].frustumCulled = false;
      H.head.add(PIRG[k]);
    }
    PIRG.hat.rotation.z = 0.07; // (a little askew)
    BLIGHT.add(PIRG.hat, PIRG.patch);
    return;
  }
  const { tris, loft, spike, plate, piece, zf, hb, C } = H.kit,
    ink = '#322d38', inkL = '#3e3845', red = '#8e3224', gold = '#dfa93e',
    // four corners, turned so that its face looks away from c
    quad = (T, a, b, d, e, c) => {
      for (const t of [[a, b, d], [a, d, e]]) {
        const u = [0, 1, 2].map(i => t[1][i] - t[0][i]), v = [0, 1, 2].map(i => t[2][i] - t[0][i]),
          n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        T.push(n[0] * (t[0][0] - c[0]) + n[1] * (t[0][1] - c[1]) + n[2] * (t[0][2] - c[2]) < 0 ? [t[0], t[2], t[1]] : t);
      }
    },
    mid = L => [0, 1, 2].map(i => L.reduce((s, p) => s + p[i], 0) / L.length),
    // a ring of cross-sections all the way round
    hoop = R => {
      const T = [], n = R[0].length;
      R.forEach((A, i) => {
        const Q = R[(i + 1) % R.length], c = mid([...A, ...Q]);
        for (let k = 0; k < n; k++) quad(T, A[k], A[(k + 1) % n], Q[(k + 1) % n], Q[k], c);
      });
      return T;
    };
  const o = [0, 1.06, 0],
    off = { off: o, jit: 0.07 },
    N = 24,
    // the brim: three corners, one straight ahead; between them it is folded up against the crown
    at = i => {
      const a = (i / N) * TAU, t = Math.pow((1 + Math.cos(3 * a)) / 2, 1.35);
      return { a, t, p: (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r - 0.006] };
    },
    edge = i => { const q = at(i); return [0.236 + 0.135 * q.t, 1.218 - 0.095 * q.t]; };
  PIRG.hat = piece(H.head, hb, o, D => {
    tris(D, loft([[1.045, 0.176, 0.17], [1.1, 0.184, 0.178], [1.2, 0.168, 0.163], [1.262, 0.128, 0.124], [1.284, 0.05, 0.05]], 10), inkL, null, off);
    tris(D, loft([[1.088, 0.188, 0.182], [1.128, 0.186, 0.18]], 10), red, null, off);
    tris(D, hoop([...Array(N)].map((_, i) => {
      const q = at(i), [r, y] = edge(i);
      return [q.p(0.17, 1.048), q.p(0.222 + 0.055 * q.t, 1.046), q.p(r + 0.008, y), q.p(r - 0.012, y + 0.004), q.p(0.2 + 0.055 * q.t, 1.074), q.p(0.17, 1.074)];
    })), ink, null, off);
    // a narrow gold braid along its edge
    tris(D, hoop([...Array(N)].map((_, i) => {
      const q = at(i), [r, y] = edge(i);
      return [q.p(r + 0.015, y - 0.012), q.p(r + 0.013, y + 0.008), q.p(r - 0.015, y + 0.012), q.p(r - 0.017, y - 0.008)];
    })), gold, null, { off: o, jit: 0.04 });
    // the anchor from his cap, pinned to the fold on his left, and a feather the parrot could spare
    const f = (P, th, col) => tris(D, plate(P.map(p => [p[0] * 0.105, 1.142 + p[1] * 0.105]), (x, y) => 0.236 + (y - 1.142) * 0.12, th).map(t => t.map(v => { const s = Math.sin(-TAU / 6), c = Math.cos(TAU / 6); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; })), col, null, { off: o, jit: 0.03 });
    for (const P of PIR_ANCHOR) f(P, 0.012, gold);
    tris(D, spike([0.2, 1.15, -0.06], [0.3, 1.44, -0.1], [0.19, 1.37, -0.44], 0.05, 0.02, [0, 1.1, -0.1], { n: 7 }), '#c0432f', null, off);
    tris(D, spike([0.21, 1.15, -0.03], [0.32, 1.34, -0.06], [0.27, 1.31, -0.3], 0.034, 0.016, [0, 1.1, -0.1], { n: 6 }), '#2f5f8a', null, off);
  });
  PIRG.hat.rotation.z = 0.07; // (a little askew)
  // the patch, on its cord: under the hat on one side, past the ear on the other
  const po = [0.0715, 0.994, 0.15],
    X = 0.077,
    big = v => 0.99 + (v - 0.99) * 1.3; // (over a bigger eye)
  PIRG.patch = piece(H.head, hb, po, D => {
    tris(D, plate([[X - 0.045, big(1.02)], [X + 0.04, big(1.02)], [X + 0.047, big(0.992)], [X + 0.024, big(0.957)], [X - 0.014, big(0.955)], [X - 0.043, big(0.985)]], zf, 0.02, { bev: 0.1 }), C.ink, null, { off: po, jit: 0 });
    const n = 22;
    tris(D, hoop([...Array(n)].map((_, i) => {
      const a = (i / n) * TAU, e = v => Math.sign(v) * Math.pow(Math.abs(v), 0.76),
        x = e(Math.sin(a)), z = e(Math.cos(a)),
        p = (g, dy) => { const xx = x * (0.166 + g); return [xx, 1.01 + 0.6 * (X - xx) + dy, z > 0 ? z * (0.15 + g) : z * (0.168 + g)]; };
      return [p(-0.004, -0.007), p(0.008, -0.007), p(0.008, 0.007), p(-0.004, 0.007)];
    })), C.ink, null, { off: po, jit: 0 });
  });
  BLIGHT.add(PIRG.hat, PIRG.patch);
}
// a shot: that side jumps back and rolls out again
function pirateKick(sd) {
  PIRG.kick[sd > 0 ? 1 : 0] = 1;
}
SEA_TICKS.push(dt => {
  pirateHat();
  if (!PIRG.on) return;
  for (const i of [0, 1]) {
    const k = PIRG.kick[i];
    if (k <= 0 && !PIRG.guns[i].position.x) continue;
    PIRG.kick[i] = Math.max(0, k - dt / 0.9);
    PIRG.guns[i].position.x = (i ? -1 : 1) * 0.3 * Math.min(1, (1 - k) * 12) * PIRG.kick[i] * PIRG.kick[i];
  }
});
// ---------- the cloth ----------
// x: the canvas of the sail's picture (512, foot at the bottom); the cloth's own colour is in it. true: her sail is this one
function pirateCloth(x, has) {
  const own = sailNow().id === 'plain',
    col = own ? '#38333e' : sailNow().color,
    dark = new THREE.Color(col).getHSL({}).l < 0.42,
    ink = dark ? '#dccfae' : '#33282a',
    W = u => 2.42 * (1 - u) * (1 + 0.5 * u * (1 - 0.35 * u)) + 0.12 * u;
  let sd = 77;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = col;
  x.fillRect(0, 0, 512, 512);
  // the seams and their stitches
  for (let j = 1; j < 6; j++) {
    const X = (j / 6) * 512;
    x.fillStyle = dark ? 'rgba(12,8,16,.45)' : 'rgba(80,50,30,.35)';
    x.fillRect(X - 2.5, 0, 5, 512);
    x.fillStyle = dark ? 'rgba(190,172,140,.5)' : 'rgba(80,50,30,.6)';
    for (let y = 4; y < 512; y += 11) x.fillRect(X - 1.6, y, 3.4, 4);
  }
  // in metres from here on, round a place on the sail
  const at = (v, u, f) => {
    x.save();
    x.translate(v * 512, (1 - u) * 512);
    x.scale(512 / W(u), -512 / 5.15);
    f();
    x.restore();
  };
  const poly = (P, c) => {
    x.fillStyle = c;
    x.beginPath();
    for (const q of P) x.lineTo(q[0], q[1]);
    x.closePath();
    x.fill();
  };
  // two patches, sewn on by somebody in a hurry
  for (const [v, u, w, h, a] of [[0.17, 0.56, 0.17, 0.2, 0.2], [0.84, 0.2, 0.17, 0.22, -0.15]]) at(v, u, () => {
    x.rotate(a);
    poly([[-w, -h], [w, -h * 0.9], [w * 0.95, h], [-w * 0.9, h * 0.94]], '#8e3224');
    x.strokeStyle = '#dccfae';
    x.lineWidth = 0.022;
    x.setLineDash([0.06, 0.05]);
    x.strokeRect(-w * 0.86, -h * 0.82, w * 1.72, h * 1.66);
    x.setLineDash([]);
  });
  // his sign: the anchor from his cap, over two cutlasses
  at(0.45, 0.34, () => {
    x.globalAlpha = 0.93;
    x.scale(1.12, 1.12);
    for (const s of [-1, 1]) {
      x.save();
      x.translate(s * 0.64, -0.55);
      x.rotate(s * 0.8);
      x.scale(s * 1.5, 1.4);
      for (const P of [PIR_BLADE, PIR_HILT, PIR_GUARD]) poly(P, P === PIR_BLADE ? ink : '#a8432c');
      x.restore();
    }
    for (const w of [1, 0]) for (const P of PIR_ANCHOR) {
      // (a rim of cloth round it, so it lies in front)
      x.lineJoin = 'round';
      x.lineWidth = 0.1;
      x.strokeStyle = col;
      const Q = P.map(q => [q[0] * 0.86, q[1] * 0.86 + 0.06]);
      if (w) {
        x.beginPath();
        for (const q of Q) x.lineTo(q[0], q[1]);
        x.closePath();
        x.stroke();
      } else poly(Q, ink);
    }
  });
  // every sea he finished: a small mark in a row along the foot, as others cut notches
  has.forEach((s, i) => at(0.1 + i * 0.115, 0.055, () => {
    x.scale(0.105, -0.105);
    x.beginPath();
    SIGNS[s][3](x);
    x.globalAlpha = 0.9;
    x.strokeStyle = ink;
    x.lineWidth = 0.24;
    x.lineJoin = x.lineCap = 'round';
    x.stroke();
  }));
  // years of weather, then what went through it: holes with a torn edge, sky behind them
  x.globalAlpha = 0.3;
  x.fillStyle = col;
  for (let q = 0; q < 90; q++) x.fillRect(rnd() * 512, rnd() * 512, 3 + rnd() * 7, 3 + rnd() * 5);
  x.globalAlpha = 1;
  // (across, up, how big, how long, which way: round ones are shot, long ones are rips)
  const holes = [[0.8, 0.5, 0.1, 1, 0], [0.13, 0.2, 0.085, 1, 0], [0.63, 0.63, 0.07, 1, 0], [0.88, 0.36, 0.05, 3.4, 0.5], [0.3, 0.69, 0.045, 3, -0.7], [0.62, 0.13, 0.04, 3.6, 0.25]];
  for (const go of [0, 1]) for (const [v, u, r, l, t] of holes) at(v, u, () => {
    sd = 1000 + Math.round(v * 997);
    const P = [...Array(11)].map((_, k) => {
      const a = (k / 11) * TAU,
        q = r * (0.8 + 0.5 * rnd());
      return [Math.cos(a) * q * l + (go ? 0 : 0.03 * Math.cos(a)), Math.sin(a) * q + (go ? 0 : 0.03 * Math.sin(a))];
    });
    x.rotate(t);
    x.globalCompositeOperation = go ? 'destination-out' : 'source-over';
    poly(P, go ? '#000' : dark ? '#1d191f' : '#6b5038');
  });
  x.globalCompositeOperation = 'source-over';
}
