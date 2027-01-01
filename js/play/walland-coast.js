// =====================================================================
//  WHAT ONE SEES ALONG THE COAST OF WALLAND (TRYOUT, v2.302). His word: "Some areas look bland." Only there while Walland is (play/shapes-dev.js fetches this file with the island).
//  He sails 60 to 180 m off, with the camera far back: the land is then a strip across the picture and half of it is water. So all of this stands over every level of detail of the island
//  (islands/island-levels.js) and is the same from near and from far: nothing changes when a part comes in.
//    CST.SETS      what stands where: [a name, seen from how far (m), (K) => list of parts as lndMesh takes them]. Everything is the game's own (js/baked/*). Each set is one or two orders
//    CST.FALLS     falling water. It feels its way down the rock as that stands now, and again when the near level comes in
//    CST.FLOAT     what floats and nods: buoys of the lobster men, and the men. Not there during a race
//    cstPaint      the water round the island: weed, sand banks, the cliff in the calm under it, lines of foam (uWn, render/sea.js)
//    birds         over the two white places in the cliffs
//  What one can bump into (CST.HARD) is in WRC.STONES too, so the others in the race and the robots know it.
//  Look at it with tests/round.js. What a new island should have from the start: HANDOFF.md, v2.302
// =====================================================================
const CST = {
  S: BIG.Walland,
  g: new THREE.Group(), // (on the land: goes up and down with it, in WTD.g)
  w: new THREE.Group(), // (on the water)
  sets: [],
  falls: [],
  float: [],
  // x, z, radius
  HARD: [[30, -181, 8.5], [43, -183, 4], [236, -221, 6.4], [251, -229, 3.2], [418, -152, 5.5], [429, -158, 3.4], [409, -158, 2.6], [-648, 122, 9], [-425, -246, 7], [-409, -254, 4], [507, -166, 5.5], [520, -172, 3]]
};
WTD.g.add(CST.g);
scene.add(CST.w);
CST.w.visible = false;
WRC.STONES.push(...CST.HARD);
// the height of the land (metres over high water); on a beach and in the water: the bottom
const cstY = (x, z) => { const B2 = BIG_AT.Walland; return B2.d(x, z) > 1 ? B2.y(x, z) : Math.max(-3, wtdBed(x, z)); };
// which way out to sea
const cstOut = (x, z) => { const B2 = BIG_AT.Walland, gx = B2.d(x + 9, z) - B2.d(x - 9, z), gz = B2.d(x, z + 9) - B2.d(x, z - 9), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; };
const CST_BASALT = ['#565a60', '#6b6e73', '#4c5057', '#7a7a78'], CST_TURF = '#7d8f4a';
// ---------- what stands where ----------
CST.SETS = [
  // the dunes: marram on the crests, in clumps
  ['marram', 420, K => {
    const L = [], B2 = BIG_AT.Walland;
    for (let k = 0; k < 9000 && L.length < 330; k++) {
      const x = K.J(-596, -345), z = K.J(-110, 135), d = B2.d(x, z);
      if (d < 17 || B2.at(x, z) !== 0) continue;
      const [u, h] = B2.dune(x, z), y = B2.y(x, z);
      if (u < 0.42 || u > 0.735 || h < 0.34 || y < 4.4 || fbm(x * 0.07, z * 0.07, 61) < -0.1) continue;
      const s = K.J(1.5, 2.5);
      L.push(['leaf tuft' + (1 + (k & 1)), [K.pick(['#9c9a50', '#84893f', '#b5a862', '#748243'])], x, y - 0.15, z, K.J(0, TAU), [s, s * K.J(0.8, 1.15), s]]);
    }
    return L;
  }],
  // a few pines on them, bent by the west wind
  ['dune pines', 520, K => [[-446, -34, 1.9], [-437, -28, 1.5], [-452, -25, 1.35], [-512, 70, 1.7], [-503, 76, 1.3], [-392, -62, 1.6], [-384, -55, 1.25], [-420, 92, 1.5]].map(([x, z, s]) => ['leaf wind1', [K.pick(['#5d7a3c', '#527238', '#6b8440']), '#6b4a34'], x, cstY(x, z) - 0.3, z, K.J(-0.35, 0.25), s])],
  // the hut for the drowned, on legs on the beach at the very end: what the sailors of these coasts hope never to need
  ['rescue hut', 520, K => [['mark stilts', ['#7a5a40', '#b5412f', '#e8dcc0'], -607, -0.9, 34, -1.3, 1.25], ['yard pole1', ['#6b4a34'], -601.5, 0.4, 29, 0, [1.4, 1.35, 1.4]], ['old flag', null, -601.5, 9.6, 29, 0.5, 0.8]]],
  // on the north beach: a boat drawn up, her nets out to dry, a fence against the sand, seals
  ['north beach', 380, K => {
    const L = [['yard skiff2', ['#8a5a3a', '#3f6f8a'], -462, 0.75, -93, 0.5, 1.5], ['yard skiff1', ['#96754e', '#c0432f'], -447, 0.7, -92.5, -0.4, 1.3], ['mark nets', ['#8a6744', '#c9b48a', '#8a3a2e'], -455, 1.2, -85, 0.2, 1.25], ['yard crates1', ['#8a7352'], -450, 1.1, -86.5, 0.4, 1.1], ['mark beacon', ['#8d877a', '#a39c8c', '#5a5148'], -524, cstY(-524, -30) - 0.5, -30, 0.6, 2]];
    K.fence(L, [[-503, -63], [-486, -70], [-470, -75], [-440, -78], [-418, -84]]);
    for (const [x, z, a] of [[-402, -101, 0.4], [-399, -102.5, 1.1], [-395.5, -102, 2.6], [-391, -103.6, 0.1]]) L.push(['isle seal still', null, x, wtdBed(x, z) + 0.15, z, a, 1.35]);
    return L;
  }],
  // and on the south beach what is left of a whale
  ['south beach', 420, K => {
    const L = [['hero bones', null, -500, 0.9, 124, 0.15, 0.95], ['yard skiff3', ['#8a5a3a', '#e3c25a'], -404, 0.7, 143, 2.9, 1.4], ['mark nets', ['#8a6744', '#c9b48a', '#3f6f8a'], -394, 1.1, 137, 3.0, 1.2]];
    K.fence(L, [[-470, 116], [-448, 122], [-425, 126], [-398, 125], [-372, 118]]);
    return L;
  }],
  // the high wall: an old watch tower with a pine in it, on the edge
  ['watch tower', 620, K => [['old ruin', null, -98, cstY(-98, -166) - 5.5, -166, 2.4, 1.75]]],
  // the basalt wall: the Giant's Steps, columns broken off one below the other into the sea, and some that lie in it
  ['the steps', 420, K => {
    const L = [], a = 1.78;
    for (let i = -6; i <= 8; i++)
      for (let j = 0; j < 11; j++) {
        const x = 31 + (i + (j & 1) * 0.5) * a, z = -169.5 - j * a * 0.87, e = Math.hypot((x - 31) / 11.5, (j - 0) / 10.5), n = fbm(x * 0.17, z * 0.17, 71);
        if (e > 0.98 + 0.5 * n) continue;
        const h = 9.5 * Math.pow(1 - clamp(e, 0, 1), 1.25) + 1.1 + 2.2 * n + K.J(-0.5, 0.5), low = h < 1.3;
        L.push(['cliff column' + (1 + ((i + 20) % 3)), [K.pick(low ? ['#3f4642', '#45503f'] : CST_BASALT), low ? '#55642f' : h > 5 ? '#87935a' : '#85837c'], x, h, z, ((i * 7 + j) % 6) * 1.047, [0.96, 3.1, 0.96]]);
      }
    for (const [x, z, ry, t, y] of [[43, -182, 0.5, 1.45, -0.3], [45.5, -180.5, 0.8, 1.5, 0.2], [41.5, -184, 0.15, 1.4, -0.7], [44, -178.5, 1.1, 1.25, 0.9], [18, -182, -0.6, 1.5, -0.5]]) L.push(['cliff column' + (1 + (Math.round(x) % 3)), [K.pick(CST_BASALT), '#8d8a80'], x, y, z, ry, [1, 3.2, 1], t]);
    return L;
  }, 1],
  // columns bent in a fan, high in the wall beside the notch
  ['the fan', 420, K => {
    const L = [], [nx, nz] = cstOut(-22, -168), tx = -nz, tz = nx, at = [-25, -169.5];
    for (let k = -8; k <= 8; k++) { const t = k * 0.125 + K.J(-0.02, 0.02), o = 0.75 + K.J(-0.25, 0.35); L.push(['cliff column' + (1 + ((k + 9) % 3)), [K.pick(CST_BASALT.concat('#77685a')), '#85837c'], at[0] + nx * o + tx * k * 0.95, -3.2, at[1] + nz * o + tz * k * 0.95, Math.atan2(nx, nz), [0.95, 5.9 - 0.16 * Math.abs(k) + K.J(-0.5, 0.4), 0.9], 0, Math.PI + t]); }
    return L;
  }, 1],
  // on its third peak the crane of the basalt cutters, with a load on the rope, and their hut
  ['the crane', 620, K => {
    const y = cstY(107, -184);
    return [['great icecrane', null, 107, y - 0.4, -184, 1.5, 0.72], ['home stone', ['#8a8880', '#7a4a34', '#6a4a34'], 118, cstY(118, -176) - 0.4, -176, 2.9, 1.05], ['yard logs1', ['#7a5a40'], 101, cstY(101, -179), -179, 0.5, 1.3], ['yard crates1', ['#8a7352'], 111, cstY(111, -180), -180, 0.2, 1.3], ['yard blocks1', ['#7d8088'], 104, cstY(104, -182), -182, 0.9, 1.6]];
  }],
  // the wood: a dead tree with its crows on the head, what the cutters left, a hulk on the rocks below
  ['crow tree', 520, K => [['mark crowtree', ['#5a4a3e', '#2c2a2e'], 262, cstY(262, -174) - 0.4, -174, 0.4, 2.1]]],
  ['the hulk', 420, K => { const [x, z] = K.off(331, -146, 8); return [['hulk grey', null, x, -0.2, z, 0.9, 1.9, 0.12, 0.34]]; }],
  ['wood edge', 480, K => [[228, -172, 1.5], [236, -169, 1.9], [284, -164, 1.7], [291, -159, 1.35], [306, -158, 1.6], [352, -112, 1.5], [372, -108, 1.8], [380, -104, 1.35], [405, -98, 1.5]].map(([x, z, s]) => ['leaf pine' + (1 + (x & 1)), [K.pick(['#3f6b40', '#35603c', '#4a7a48']), '#5f4634'], x, cstY(x, z) - 0.2, z, K.J(0, TAU), [s, s * 1.15, s]])],
  // off the wood: what is left of a head the sea took, a needle and its stump, white with birds
  ['the needle', 560, K => [['stone needle1', ['#5c5f5c', '#8d8f88', '#c9c8bd'], 236, -0.5, -221, 1.2, [0.92, 1.05, 0.92]], ['stone stack3', ['#565955', '#83857c', '#7f9a58'], 251, -2, -229, 0.4, [0.42, 0.36, 0.42]], ...[[236, K.top('stone needle1', -0.5, 1.05) + 0.2, -221], ...[[251, -229], [250, -230.2], [252.4, -228]].map(q => [q[0], K.top('stone stack3', -2, 0.36) + 0.2, q[1]])].map(([x, y, z], i) => ['gull sit', null, x, y, z, i * 1.9, 2])], 1],
  // further east an islet with one pine, and rocks round it that the sea breaks on
  ['pine islet', 560, K => [['islet', null, 418, -0.3, -152, 2.2, [1.15, 1.5, 1.15]], ['leaf wind1', ['#4c6b38', '#6b4a34'], 420.5, K.top('islet', -0.3, 1.5) - 2.4, -151.5, -0.2, 1.25], ['reef 0', null, 429, -1.2, -158, 0.4, 1.15], ['reef 2', null, 409, -1.7, -158, 1.8, 0.95], ['reef 1', null, 432, -2, -154.5, 2.6, 0.8]], 1],
  // off the west point, on the bank: what a storm has left of a great ship
  ['the great wreck', 620, K => [['won wreck', null, -648, -0.9, 122, 0.9, 0.44, 0, 0, [3.0, 2.7, 2.3]]]],
  // and off the north side two more heads the sea took: one with a pine, one with birds
  ['the twins', 620, K => [['stone stack2', ['#5b5d58', '#8b8880', '#7f9a58'], -425, -0.5, -246, 0.7, [1, 0.95, 1]], ['leaf wind1', ['#55753c', '#6b4a34'], -425, K.top('stone stack2', -0.5, 0.95), -246, -0.1, 1.5], ['stone needle2', ['#55585a', '#85847c', '#cfcdbf'], -409, -1, -254, 2, [0.62, 0.62, 0.62]], ['reef 1', null, -416, -1.6, -240, 1, 1.2], ['gull sit', null, -409, K.top('stone needle2', -1, 0.62) + 0.2, -254, 1, 2]], 1],
  ['the sentinel', 620, K => [['stone stack1', ['#5a5d5a', '#8d8a80', '#7f9a58'], 507, -0.5, -166, 2.2, [0.85, 1, 0.85]], ['leaf gorse1', ['#4f6a32', '#4f6a32', '#efb92e'], 506.5, K.top('stone stack1', -0.5, 1), -165.5, 1, 1.5], ['leaf wind1', ['#55753c', '#6b4a34'], 508.5, K.top('stone stack1', -0.5, 1) - 0.1, -167, -0.2, 1.15], ['reef 2', null, 520, -1.3, -172, 0.4, 1.3], ['reef 0', null, 514, -2, -175, 2, 1]], 1],
  // the east end, north side
  ['north rocks', 420, K => {
    const L = [];
    for (const [x, z, a] of [[468, -95, 0.4], [471.5, -96.5, 1.1], [474, -94.6, 2.6]]) L.push(['isle seal still', null, x, 0.55, z, a, 1.3]);
    L.push(['stone strata1', ['#5a5d5c', '#6b6e6a'], 471, -0.9, -95.4, 0.3, [3, 0.75, 2]], ['mark weir', ['#7a5a40'], 430, -0.6, -106, 0.5, 1.2]);
    return L;
  }],
  // the low south shore
  ['south shore', 420, K => {
    const L = [['yard skiff2', ['#7b5a3e', '#3f6f8a'], -84, 0.8, 145, 2.7, 1.45], ['yard skiff1', ['#96754e', '#e3c25a'], -72, 0.75, 147, 0.4, 1.3], ['mark nets', ['#8a6744', '#c9b48a', '#8a3a2e'], -94, 1.3, 140, 3.1, 1.25], ['home thatch', ['#efe6d2', '#a88a52', '#6a4a34'], -64, cstY(-64, 128) - 0.3, 128, 0.2, 1.1],
      ['mark oldpier', ['#6b4a34', '#7a5a40'], 168, -0.4, 207, 1.5, 1.25], ['home timber', ['#e6d3ae', '#8a4a34', '#6a4a34'], 156, cstY(156, 180) - 0.3, 180, 0.1, 1.1], ['yard skiff3', ['#8a5a3a', '#c0432f'], 184, 0.7, 195, 0.7, 1.35]];
    K.fence(L, [[-330, 130], [-312, 138], [-296, 148]]);
    return L;
  }]
];
CST.FALLS = [
  { x: 6, z: -160, w: 3.6, run: 26 }, // (out of the notch in the basalt wall)
  { x: -272, z: -158, w: 1.9, run: 12 }, // (the thin one, off the high wall)
  { x: 352, z: -122, w: 1.7, run: 10 } // (and the brook of the wood)
];
// where the rain runs down the wall (only when it rains)
CST.RAIN = [[-250, -170], [-214, -188], [-118, -190], [-84, -180], [-62, -184], [-40, -182], [22, -165], [47, -170], [72, -165], [92, -188], [126, -194], [160, -207], [214, -197], [300, -168]];
CST.FLOATS = [
  // (flags on a stick: [x, z] of three or four together)
  { x: -430, z: -150, n: 3 }, { x: -250, z: -232, n: 3 }, { x: -78, z: -228, n: 3 }, { x: 128, z: -262, n: 3 }, { x: 240, z: -232, n: 2 }, { x: 400, z: -168, n: 3 }, { x: 500, z: -140, n: 2 }, { x: -240, z: 222, n: 3 }, { x: -430, z: 196, n: 3 }, { x: -60, z: 196, n: 2 },
  { bell: 1, x: -236, z: -290 }, { bell: 1, x: 158, z: -292 }, { bell: 1, x: 585, z: -138 }, { bell: 1, x: -655, z: -40 },
  { man: 1, x: -505, z: -128, a: 2.2 }, { man: 1, x: 82, z: -246, a: 0.7 }, { man: 1, x: 330, z: -205, a: 4 }, { man: 1, x: -345, z: 205, a: 1.2 }
];
function* cstMake() {
  const rg = rng(4417), J = (a, b) => a + (b - a) * rg(), K = {
    rg, J, pick: L => L[(rg() * L.length) | 0],
    // how high the top of a model comes that stands at y, s times its height
    top(n, y, s) { const g = bakedGeo(n); if (!g.boundingBox) g.computeBoundingBox(); return y + g.boundingBox.max.y * s - 0.25; },
    // a spot straight out of the coast, m metres
    off(x, z, m) { const B2 = BIG_AT.Walland; for (let k = 0; k < 60; k++) { const e = -B2.d(x, z) - m, o = cstOut(x, z); if (Math.abs(e) < 0.3) break; (x -= o[0] * e * 0.7), (z -= o[1] * e * 0.7); } return [x, z]; },
    // posts that lean, and what is left of the rail between them
    fence(L, P) {
      for (let i = 0; i + 1 < P.length; i++) {
        const [ax, az] = P[i], [bx, bz] = P[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 2.1), ry = Math.atan2(-(bz - az), bx - ax);
        for (let k = 0; k < n; k++) {
          const t = k / n, x = ax + (bx - ax) * t + J(-0.25, 0.25), z = az + (bz - az) * t + J(-0.25, 0.25), y = cstY(x, z);
          if (rg() < 0.1) continue;
          L.push((k % 9) < 4 ? ['yard picket1', ['#64543f'], x, y - 0.25, z, ry + J(-0.1, 0.1), [1.9, 1.2, 1.4], J(-0.12, 0.12), J(-0.1, 0.1)] : ['yard post1', ['#57493a'], x, y - 0.3, z, ry, [1.2, 1.05, 1.2], J(-0.2, 0.2), J(-0.2, 0.2)]);
        }
      }
    }
  };
  for (const [name, cut, f, stone] of CST.SETS) {
    const L = f(K);
    yield 0;
    // (in bits of a few, so that no frame waits for a whole set)
    const A = [], n = 24;
    for (let i = 0; i < L.length; i += n) { A.push(stone ? rockMesh(L.slice(i, i + n)) : lndMesh(L.slice(i, i + n))); yield 0; }
    const m = A.length === 1 ? A[0] : cstJoin(A);
    m.castShadow = false;
    m.geometry.computeBoundingSphere();
    m.visible = false;
    m.userData = { cut, name };
    CST.g.add(m);
    CST.sets.push(m);
    yield 0;
  }
  // ---- what floats ----
  for (const F of CST.FLOATS) {
    const m = lndMesh(F.man ? [['fisher', null, 0, 0, 0, 0, 1.15]] : F.bell ? [['bell buoy', null, 0, 0, 0, 0, 1.15]] : [].concat(...Array.from({ length: F.n }, (_, i) => {
      const a = i * 2.3 + F.x, r = i ? 5 + 3 * (i % 2) : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, c = ['#d8452e', '#e9a52e', '#f0e6d0'][(i + (F.x & 1)) % 3];
      return [['yard barrel2', [c], x, -0.15, z, a, [1.05, 1.05, 1.05]], ['yard pole2', ['#8a6a4a'], x, 0.3, z, a, [1, 1.7, 1], 0.06, 0.05], ['old flag', null, x + 0.1, 2.35, z, 0.6, 0.42]];
    })));
    m.castShadow = false;
    m.position.set(CST.S.x + F.x, 0, CST.S.z + F.z);
    m.userData = { F, cut: F.man ? 320 : F.bell ? 420 : 230 };
    CST.w.add(m);
    CST.float.push(m);
    yield 0;
  }
  // ---- birds over the white places, all in one order ----
  {
    const n = 26, m = (CST.birds = new THREE.InstancedMesh(bakedGeo('bird'), BLIGHT.mat(false, false, false, true), n));
    m.frustumCulled = false;
    m.castShadow = false;
    CST.bl = Array.from({ length: n }, (_, i) => { const [x, z] = [[-48, -196], [-232, -196], [-98, -184], [-418, -249]][i % 4]; return { x, z, r: J(8, 30), y: J(9, 34), v: J(0.16, 0.34) * (i % 5 ? 1 : -1), a: J(0, TAU), s: J(1, 1.5) }; });
    CST.go = new THREE.Object3D();
    CST.g.add(m);
  }
  yield 0;
  // ---- and those that sit in them ----
  {
    const L = [];
    for (const [x0, z0] of [[-48, -183], [-232, -181]]) {
      const o = cstOut(x0, z0), face = yield* cstStrip(x0, z0, 13, cstRock(x0, z0, 1));
      for (let k = 0; k < 17; k++) { const u = J(-12, 12), y = J(5, 19), d = face(y, [u]); if (d > -4) L.push(['gull sit', null, x0 - o[1] * u + o[0] * (d + 0.2), y, z0 + o[0] * u + o[1] * (d + 0.2), J(0, TAU), 1.9]); }
      yield 0;
    }
    if (L.length) { const m = lndMesh(L); m.castShadow = false; m.visible = false; m.geometry.computeBoundingSphere(); m.userData = { cut: 210, name: 'gulls' }; CST.g.add(m); CST.sets.push(m); }
  }
  for (const F of CST.FALLS) { const m = cstFall(F); yield* cstFit(m); CST.falls.push(m); }
  CST.rain = [];
  for (let i = 0; i < CST.RAIN.length; i++) { const m = cstFall({ x: CST.RAIN[i][0], z: CST.RAIN[i][1], w: 0.55 + 0.35 * (i % 3), run: 0, rain: 1 }); yield* cstFit(m); CST.rain.push(m); }
  CST.made = true;
}
function cstJoin(A) {
  const g = new THREE.BufferGeometry();
  for (const k in A[0].geometry.attributes) {
    const a0 = A[0].geometry.attributes[k], n = A.reduce((s, m) => s + m.geometry.attributes[k].array.length, 0), F = new a0.array.constructor(n);
    let o = 0;
    for (const m of A) F.set(m.geometry.attributes[k].array, o), (o += m.geometry.attributes[k].array.length);
    g.setAttribute(k, new THREE.BufferAttribute(F, a0.itemSize, a0.normalized));
  }
  for (const m of A) m.geometry.dispose();
  return new THREE.Mesh(g, A[0].material);
}
// ---------- falling water ----------
// the rock of the part at (x, z): the near level if that is what one sees, or the middle one
function cstRock(x, z, mid) {
  const e = ISL.find(q => q.o.big === 'Walland' && q.o.form.i === BIG_AT.Walland.at(x, z)), near = !mid && e && e.lvl === 2 && e.lab && e.lab.root;
  return e && { e, g: near || e.g.userData.mid, near: !!near };
}
// the strip of it that is w wide to either side, as a function: how far out the stone stands at a height y (-9: nowhere). The near level has a hundred thousand triangles: a few at a time
function* cstStrip(x, z, w, R) {
  const [nx, nz] = cstOut(x, z), L = [], v = new THREE.Vector3(), M = new THREE.Matrix4(), list = [];
  R.g.traverse(m => m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position && m.geometry.attributes.position.count > 90 && list.push(m));
  R.e.g.updateMatrixWorld(true);
  const up = R.e.g.position.y;
  let t0 = performance.now();
  for (const m of list) {
    M.copy(m.matrixWorld);
    const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count, q = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i += 3) {
      if (i % 1200 === 0 && performance.now() - t0 > 1.5) { yield 0; t0 = performance.now(); }
      let in0 = true;
      for (let k = 0; k < 3; k++) {
        v.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(M);
        const X = v.x - CST.S.x - x, Z = v.z - CST.S.z - z;
        if (!k && (Math.hypot(X, Z) > 14 + w * 0.7)) { in0 = false; break; }
        q[k * 3] = X * -nz + Z * nx;
        q[k * 3 + 1] = v.y - up;
        q[k * 3 + 2] = X * nx + Z * nz;
      }
      if (!in0 || Math.min(q[0], q[3], q[6]) > w || Math.max(q[0], q[3], q[6]) < -w || Math.max(q[2], q[5], q[8]) < -4) continue;
      L.push(q.slice());
    }
  }
  return (y, us) => {
    let m = -9;
    for (const u of us)
      for (const q of L) {
        const d = (q[3] - q[0]) * (q[7] - q[1]) - (q[6] - q[0]) * (q[4] - q[1]);
        if (Math.abs(d) < 1e-6) continue;
        const b = ((u - q[0]) * (q[7] - q[1]) - (q[6] - q[0]) * (y - q[1])) / d, c = ((q[3] - q[0]) * (y - q[1]) - (u - q[0]) * (q[4] - q[1])) / d;
        if (b >= 0 && c >= 0 && b + c <= 1) m = Math.max(m, q[2] + b * (q[5] - q[2]) + c * (q[8] - q[2]));
      }
    return m;
  };
}
const CST_W = { uT: { value: 0 }, uDk: { value: 0 }, uK: { value: 1 } };
function cstWater(rain) {
  const k = rain ? 'mr' : 'mf';
  if (CST[k]) return CST[k];
  return (CST[k] = new THREE.ShaderMaterial({
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: CST_W.uT, uDk: CST_W.uDk, uK: rain ? CST_W.uK : { value: 1 }, uA: { value: new THREE.Color(rain ? '#8fb3bd' : '#a3cbd6') }, uB: { value: new THREE.Color('#ffffff') } }),
    fog: true,
    side: THREE.DoubleSide,
    transparent: !!rain,
    // (the strands of the islands' own waterfall, lab-islands.js. aF: how far the water has come, how steeply it falls here)
    vertexShader: `attribute vec2 aF; varying vec2 vF; varying vec2 vUv;
#include <fog_pars_vertex>
void main(){ vUv=uv; vF=aF;
#include <begin_vertex>
#include <project_vertex>
#include <fog_vertex>
}`,
    fragmentShader: `uniform float uT, uDk, uK; uniform vec3 uA, uB; varying vec2 vF; varying vec2 vUv;
#include <fog_pars_fragment>
void main(){
  float x=vUv.x*${rain ? '3.0' : '7.0'}+0.35*sin(vF.x*0.8-uT*1.5), k=floor(x), f=x-k, st=0.0;
  for(int i=0;i<2;i++){ float q=k+float(i), h=fract(sin(q*12.9898)*43758.5453), s=fract(vF.x*(0.09+0.06*h)-uT*(0.7+0.5*h)*mix(0.35,1.0,vF.y)+h*7.0); st+=smoothstep(0.0,0.2,s)*smoothstep(0.75,0.3,s)*(i==0?1.0-smoothstep(0.25,0.75,f):smoothstep(0.25,0.75,f)); }
  float ed=abs(vUv.x-0.5)*2.0, rag=0.80+0.10*sin(vF.x*1.7-uT*6.0*vF.y)+0.07*sin(vF.x*4.1-uT*9.0*vF.y+2.0);
  if(ed>rag&&vF.y>0.3) discard;
  vec3 c=mix(uA,uB,clamp(st*(0.34+0.55*vF.y)+smoothstep(rag-0.22,rag,ed)*0.45*vF.y,0.0,1.0));
  gl_FragColor=vec4(c*mix(vec3(1.0),vec3(0.26,0.33,0.50),uDk),${rain ? 'uK*(0.35+0.6*st)' : '1.0'});
#include <colorspace_fragment>
#include <fog_fragment>
}`
  }));
}
function cstFall(F) {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), cstWater(F.rain));
  m.castShadow = false;
  m.userData = { F, near: null };
  m.visible = false;
  if (F.rain) m.renderOrder = 1;
  CST.g.add(m);
  // white water where it comes down
  if (!F.rain) {
    F.ring = [];
    for (let i = 0; i < 4; i++) {
      const r = softRing(0, F.w * (0.9 + 0.25 * i), { opacity: 0, torn: 0.9, lace: 1 });
      r.renderOrder = 2;
      F.ring.push(r);
      CST.w.add(r);
    }
  }
  return m;
}
// lay it on the rock as it stands now
function* cstFit(m) {
  const F = m.userData.F, B2 = BIG_AT.Walland, R = cstRock(F.x, F.z);
  if (!R || !R.g) return;
  m.userData.near = R.near;
  const face = yield* cstStrip(F.x, F.z, F.w * 0.5, R), n = cstOut(F.x, F.z), t = [-n[1], n[0]], P = [];
  // (the lip: as high as the land stands two metres back)
  let lip = B2.y(F.x - n[0] * 3, F.z - n[1] * 3);
  for (let s = F.run; s > 2; s -= 2) { const x = F.x - n[0] * s + t[0] * Math.sin(s * 0.35) * 0.7, z = F.z - n[1] * s + t[1] * Math.sin(s * 0.35) * 0.7; P.push([x, B2.y(x, z) + 0.25, z, 0, F.w * (0.45 + 0.45 * (1 - s / F.run))]); }
  // (it may only come forward on its way down, and it keeps a hand's breadth off the stone)
  let out = -3, lim = 9;
  const top = F.rain ? lip - 1.5 : lip;
  for (let y = top; y > -2.6; y -= 1.3) {
    const q = y > 0.2 ? face(y, [-0.45 * F.w, 0, 0.45 * F.w]) : -9;
    out = Math.max(out + (F.rain ? 0 : 0.02), Math.min(q + (F.rain ? 0.12 : 0.3), lim));
    if (y === top) lim = Math.max(out, 0) + (F.rain ? 9 : 2.2); // (what lies at the foot it falls behind)
    P.push([F.x + n[0] * out, y + (y === top && !F.rain ? 0.25 : 0), F.z + n[1] * out, 1, F.w * (1 + (F.rain ? 0 : 0.5 * (1 - y / lip)))]);
  }
  F.at = P[P.length - 1];
  const V = [], U = [], A = [], X = [];
  let s = 0;
  P.forEach((p, i) => {
    if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]);
    for (const k of [-0.5, 0, 0.5]) { const b = k ? 0 : 0.18 * F.w * p[3]; V.push(p[0] + t[0] * k * p[4] + n[0] * b, p[1], p[2] + t[1] * k * p[4] + n[1] * b); U.push(k + 0.5, s / 10); A.push(s, p[3]); }
    if (i) for (const k of [0, 1]) { const a = (i - 1) * 3 + k, b = i * 3 + k; X.push(a, b, a + 1, a + 1, b, b + 1); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('aF', new THREE.Float32BufferAttribute(A, 2));
  g.setIndex(X);
  g.computeBoundingSphere();
  m.geometry.dispose();
  m.geometry = g;
}
// ---------- the water: one more picture over the island, 4 m a dot. r weed and rock under water, g sand that comes near the surface, b the cliff that stands over calm water, a lines of foam ----------
function cstPaint() {
  if (CST.painted || !WRB.tex || !BIG_AT.Walland || !WTD.Y) return;
  CST.painted = true;
  const { x0, z0, H } = WRG, w = WRG.w * 2, h = WRG.h * 2, G = H / 2, U = new Uint8Array(w * h * 4), B2 = BIG_AT.Walland, Q = bigQuick('Walland'), sd = 611;
  CST.pj = (function* () {
    let t0 = performance.now();
    for (let j = 0, k = 0; j < h; j++)
      for (let i = 0; i < w; i++, k++) {
        if ((i & 15) === 0 && performance.now() - t0 > 1.5) { yield 0; t0 = performance.now(); }
        const x = x0 + i * G, z = z0 + j * G, d = -Q.d(x, z);
        if (d < -8 || d > 235) continue;
        const e = Math.max(0, d), n1 = fbm(x * 0.011, z * 0.011 + 3, sd), n2 = fbm(x * 0.03 + 5, z * 0.03, sd + 1), n3 = fbm(x * 0.08, z * 0.08 + 7, sd + 2);
        // (how much cliff stands here, and how high: looked up straight inland)
        const gx = Q.d(x + 8, z) - Q.d(x - 8, z), gz = Q.d(x, z + 8) - Q.d(x, z - 8), l = Math.hypot(gx, gz) || 1, X = x + (gx / l) * (e + 7), Z = z + (gz / l) * (e + 7), hi = Q.y(X, Z), so = B2.soft(X, Z), cl = (1 - so) * smooth(5, 16, hi);
        const weed = smooth(0.0, 0.36, 0.12 + 1.2 * n2 + 0.45 * n1 + 0.75 * n3) * smooth(225, 130, e + 90 * n1) * smooth(2, 9, e) * (0.45 + 0.55 * Math.max(cl, smooth(0.02, 0.2, n1)));
        // (banks lie along a beach, one behind the other, broken here and there)
        const bar = Math.max(smooth(11, 2, Math.abs(e - 34 - 34 * n1)), smooth(13, 3, Math.abs(e - 78 - 50 * n2 - 20 * n1)) * 0.9, smooth(16, 4, Math.abs(e - 128 - 60 * n1)) * 0.6) * smooth(-0.2, 0.06, n2 + 0.6 * n1) * (so * 0.9 + 0.1 * smooth(0.1, 0.25, n1)) * (wtdMud(x, z) > 0.02 ? 0 : 1);
        U[4 * k] = 255 * clamp(weed * (1 - 0.8 * bar), 0, 1);
        U[4 * k + 1] = 255 * clamp(bar, 0, 1);
        U[4 * k + 2] = 255 * clamp(cl * smooth(2.9 * hi + 20, 0.5 * hi, e), 0, 1);
        // (foam gathers in long lines along the land, and round what stands in the water)
        const li = Math.max(smooth(3.4, 0.6, Math.abs(e - 21 - 26 * n1 - 9 * n2)), smooth(3.2, 0.6, Math.abs(e - 58 - 60 * n1 - 14 * n2)) * 0.8, smooth(3.6, 0.6, Math.abs(e - 104 - 70 * n2)) * 0.7, smooth(3.6, 0.6, Math.abs(e - 158 - 90 * n2 - 30 * n1)) * 0.7, CST.HARD.concat(CST.FALLS.map(q => [q.x, q.z - 4, q.w + 2])).reduce((m, q) => Math.max(m, smooth(q[2] + 7, q[2] + 1, Math.hypot(q[0] - x, q[1] - z))), 0));
        U[4 * k + 3] = 255 * clamp(li * smooth(-0.26, 0.05, n3 + n2), 0, 1);
      }
    const t = new THREE.DataTexture(U, w, h);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    SU.uWn.value = t;
    CST.pk = 1;
  })();
}
// ---------- every frame ----------
function cstTick(dt) {
  if (!WTD.on || !WTD.done) {
    if (CST.w.visible) (CST.w.visible = false), (SU.uWnK.value = 0);
    return;
  }
  const X = B.x - CST.S.x, Z = B.z - CST.S.z;
  if (!CST.made) {
    if (!CST.it) CST.it = cstMake();
    if (!ISL.some(e => e.o.big === 'Walland' && e.g.userData.mid)) return;
    const t0 = performance.now();
    while (performance.now() - t0 < 2.5) if (CST.it.next().done) break;
    if (!CST.made) return;
  }
  cstPaint();
  if (CST.pj && CST.pj.next().done) CST.pj = null;
  if (CST.fj && CST.fj.next().done) CST.fj = null;
  SU.uWnK.value = CST.pk ? 1 : 0;
  CST.w.visible = WTD.g.visible;
  const race = wrcBusy(), far = (x, z) => Math.hypot(x - X, z - Z);
  if ((CST.t = (CST.t || 0) - dt) < 0) {
    CST.t = 0.3;
    for (const m of CST.sets) { const c = m.geometry.boundingSphere; m.visible = far(c.center.x, c.center.z) < m.userData.cut + Math.min(60, c.radius) && !(m.userData.cut < 600 && Math.abs(X) < 560 && Z * c.center.z < 0 && Math.abs(Z) > 90 && Math.abs(c.center.z) > 70); } // (nor what stands behind the whole island)
    for (const m of CST.float) m.visible = !race && far(m.userData.F.x, m.userData.F.z) < m.userData.cut && Z * m.userData.F.z > 0;
    const wet = smooth(0.12, 0.45, SU.uRain.value);
    CST_W.uK.value = 0.75 * wet;
    for (const m of CST.falls.concat(CST.rain)) {
      const F = m.userData.F;
      m.visible = far(F.x, F.z) < (F.rain ? 280 : 620) && (!F.rain || wet > 0.02);
      const R = m.visible && cstRock(F.x, F.z);
      if (R && R.near !== m.userData.near && !LEVEL.f && !CST.fj) CST.fj = cstFit(m);
    }
  }
  CST_W.uT.value = time;
  CST_W.uDk.value = smooth(0.2, 0.9, DARK);
  for (const m of CST.falls) {
    const F = m.userData.F, on = m.visible && far(F.x, F.z) < 260;
    F.ring.forEach((r, i) => {
      r.visible = on;
      if (!on || !F.at) return;
      const f = (time * 0.45 + i * 0.25) % 1, a = i * 2.1;
      r.position.set(CST.S.x + F.at[0] + Math.cos(a) * 0.8, 0.12 + 0.05 * i, CST.S.z + F.at[2] - 0.6 + Math.sin(a) * 0.8);
      r.scale.setScalar(0.7 + 0.9 * f);
      r.material.opacity = 0.9 * smooth(0, 0.12, f) * (1 - f);
    });
  }
  for (const m of CST.float) {
    if (!m.visible) continue;
    const q = m.position, y = seaY(q.x, q.z), F = m.userData.F;
    q.y = y;
    m.rotation.set((seaY(q.x, q.z + 2) - y) * 0.28, (F.a || 0) + 0.12 * Math.sin(time * 0.3 + F.x), (y - seaY(q.x + 2, q.z)) * 0.28);
  }
  const m = CST.birds, near = Math.min(far(-48, -196), far(-232, -196), far(-418, -249));
  m.visible = near < 420;
  if (m.visible) {
    CST.bl.forEach((b, i) => {
      b.a += b.v * dt;
      const o = CST.go, s = b.v < 0 ? -1 : 1;
      o.position.set(b.x + Math.cos(b.a) * b.r * 1.5, b.y + 2.5 * Math.sin(b.a * 1.7 + i), b.z + Math.sin(b.a) * b.r * 0.8 - 6);
      o.rotation.set(0, -b.a + (s > 0 ? Math.PI : 0), 0.35 * s, 'YXZ');
      o.scale.setScalar(b.s * 1.25);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }
}
SEA_TICKS.push(cstTick);
// (and one bumps into it)
{
  const H = CST.HARD.map(([x, z, r]) => ({ x: CST.S.x + x, z: CST.S.z + z, s: r / 1.35 }));
  SEA_TICKS.push(() => { if (WTD.on && !STACKS.some(q => q.o === H[0])) for (const o of H) STACKS.push({ o }); });
}
