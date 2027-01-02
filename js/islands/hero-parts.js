// =====================================================================
//  THE SHOWPIECES OF THE ISLANDS (tools/blender/models/heroes.py): lighthouse, chapel, crooked house, windmill, whale bones, giant tree, stone circle.
//  ISLE.hero(name, o) gives what buildHero0 in lab-islands.js puts in the place of the old one, or nothing when there is no new one:
//    body   the mesh of everything that stands still         crown, sails   what moves (the island's animations turn them)
//    lamp   what always burns                                 glow           its windows: [model, x, y, z, turned, size] ...      smoke   where it comes out
//  Measures are those of the old ones, before the island makes them larger (HS). o.da: the angle to the middle of the island, o.tha: to the sea.
// =====================================================================
ISLE.hero = (name, o) => {
  const { P, tha, da, col, mul, mix, WILD } = o,
    f = {
      Lighthouse: 'light', Chapel: 'chapel', 'Crooked house': 'crooked', Windmill: 'mill', 'Whale bones': 'bones', 'Giant tree': 'tree', 'Stone circle': 'altar'
    }[name];
  if (!f || !isleGeo('hero ' + f)) return null;
  const R = new o.Geo(),
    Q = {},
    glow = [],
    lamps = new o.Geo(),
    white = c => mix(c, col('#f4efe4'), 0.45), // (Blender's walls go brown in the shade: a paler wall than the old one)
    stone = mix(P.rock[0], col('#e4ddd0'), 0.55),
    C = [white(P.wall), P.roof, mul(P.wood, 1.05), P.accent, stone],
    in_ = da - Math.PI / 2, // (front to the island)
    set = (n, x, y, z, ry, s, c) => {
      isleSet(R, n, c || C, x, y, z, ry, s || 1);
      if (BAKED[n + ' glow']) glow.push([n + ' glow', x, y, z, ry, s || 1]);
      if (BAKED[n + ' lamp']) isleSet(lamps, n + ' lamp', [], x, y, z, ry, s || 1);
    },
    // beside it: r from the middle, a round from its front
    by = (n, a, r, ry, s, c, y) => set(n, Math.cos(da + a) * r, y || 0, Math.sin(da + a) * r, da + ry, s, c),
    part = (g, mat) => { const m = g.mesh(mat); return m; },
    wood = [P.wood, P.accent, P.leaf[0], P.roof, stone],
    seed = isleDie(tha * 7.3, P.wall[0] * 31, (o.name || '').length);
  if (name === 'Lighthouse') {
    set('hero light', 0, 0, 0, in_);
    // the keeper's cottage, his washing, the fog bell towards the sea, lamps down the path (not on a large island: there the hill falls away under them)
    const ka = 1.15, a = da + ka, x = Math.cos(a) * 7.7, z = Math.sin(a) * 7.7;
    set('home gable', x, 0, z, a + Math.PI / 2, 0.92, [white(P.wall), P.roof, mul(P.wood, 0.62), P.accent, stone]);
    by('yard wash1', ka + 0.75, 8.2, 0.4, 1, wood);
    by('mark bell', Math.PI, 5.6, Math.PI / 2, 0.8, C.map((c, i) => (i === 0 ? stone : i === 1 ? P.grass[1] : P.roof)));
    for (let k = 1; k < 4 && !o.part; k++) by('yard lamp1', 0.22 / k, 5.5 + k * 3.4, k * 1.3, 0.9, wood);
    by('yard barrel1', -0.6, 4.4, 0, 1, wood);
    by('yard crates1', -0.85, 4.9, 0.6, 1, wood);
    Q.smoke = [[x + Math.cos(a) * 0.4, 7.2, z + Math.sin(a) * 0.4]];
  } else if (name === 'Chapel') {
    set('hero chapel', 0, 0, 0, in_);
    // its garden: hives, a yew, flowers, a bench in the sun
    by('mark hives', -1.45, 6.3, 0.1, 0.72, [stone, P.grass[0], P.accent]);
    by('leaf pine2', 2.45, 7.6, 0, 1.05, [mul(P.leaf[1], 0.9), col('#6b4a34')]);
    by('yard bench1', 1.0, 6.2, 1.2, 1, wood);
    for (let k = 0; k < 9; k++) by('leaf posy' + (1 + (k % 2)), -1.05 - k * 0.17, 4.6 + 0.35 * (k % 3), k, 1.15, [P.leaf[k % 3], P.leaf[0], col(['#e04a5a', '#f2d24a', '#b79ae0', '#f4efe2'][k % 4])]);
    for (const s of [-1, 1]) by('leaf bush' + (s > 0 ? 1 : 2), s * 0.42, 8.6, s, 0.7, [P.leaf[0], P.leaf[0], P.leaf[1]]);
  } else if (name === 'Crooked house') {
    set('hero crooked', 0, 0, 0, in_);
    for (let k = 0; k < 4; k++) by(['yard barrel1', 'yard crates2', 'yard barrel2', 'yard logs1'][k], [0.75, -0.7, 1.9, -2.2][k], 5.4 + 0.4 * (k % 2), k * 1.7, 1, wood);
    by('yard cart1', -1.15, 6.6, 0.5, 1, wood);
    const c = Math.cos(in_), s = Math.sin(in_), X = -1.88, Z = -0.9;
    Q.smoke = [[X * c - Z * s, 17.8, X * s + Z * c]];
  } else if (name === 'Windmill') {
    set('hero mill', 0, 0, 0, in_); // (its sails to the harbour: that is where you see it from)
    by('yard cart1', Math.PI + 0.62, 6.2, 0.3, 1.05, wood);
    by('yard sacks1', Math.PI - 0.45, 5.4, 0.2, 1.2, wood);
    const g = new o.Geo();
    isleSet(g, 'hero sails', C, 0, 0, 0, 0, 1);
    Q.sails = part(g);
  } else if (name === 'Whale bones') {
    set('hero bones', 0, 0, 0, da, 1, [C[0], mix(P.grass[1], P.rock[0], 0.3), wood[0]]);
    for (let k = 0; k < 12; k++) by('leaf tuft' + (1 + (k % 2)), Math.PI + (isleDie(k, 3, 1) - 0.5) * 1.1, 1 + 9 * isleDie(k, 5, 2), k, 0.9, [mul(P.grass[k % 3], 0.95)]);
    if (!WILD) by('yard bench1', -1.9, 4.6, -0.3, 1, wood);
  } else if (name === 'Giant tree') {
    set(WILD ? 'hero wildtree' : 'hero tree', 0, 0, 0, in_, 1, [white(P.wall), col('#7a5740'), mul(P.wood, 1.05), P.accent, P.roof]);
    const g = new o.Geo();
    isleSet(g, 'hero leaves', [P.leaf[0], P.leaf[1], P.leaf[2]], 0, 0, 0, in_, 1);
    Q.crown = part(g);
    if (!WILD) by('yard bench1', -0.75, 4.6, -0.5, 1, wood);
  } else {
    // nine stones, two that carry a third, a gap where one has fallen
    const s = mix(mix(P.rock[1], col('#a5a29a'), 0.45), col('#efe9dc'), 0.25), moss = mix(P.grass[0], P.rock[0], 0.3), c = [s, moss, s], n = 11, gap = 3 + ((seed * 3) | 0);
    const g = new o.Geo();
    isleSet(g, 'hero altar', c, 0, 0, 0, in_, 1);
    isleSet(lamps, 'hero altar lamp', [], 0, 0, 0, in_, 1);
    Q.mid = part(g); // (apart: on a round hilltop the middle lies higher than the ring)
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + 0.06 * (isleDie(k, 7, 1) - 0.5), face = da + a + Math.PI / 2; // (the inside of the ring)
      if (k === gap) { by('hero fallen', a + 0.18, 10.4, a + 0.9, 1, c); continue; }
      if (k === (gap + 4) % n) { set('hero trilithon', Math.cos(da + a) * 8.2, 0, Math.sin(da + a) * 8.2, face, 1, c); continue; }
      set('hero stone' + (1 + ((k * 3 + ((seed * 4) | 0)) % 4)), Math.cos(da + a) * 8, 0, Math.sin(da + a) * 8, face, 0.92 + 0.18 * isleDie(k, 3, 2), c.map(q => mul(q, 0.94 + 0.12 * isleDie(k, 9, 3))));
    }
    for (let k = 0; k < 14; k++) by('leaf tuft' + (1 + (k % 2)), isleDie(k, 1, 4) * TAU, 7.2 + 2 * isleDie(k, 2, 5), k, 1, [mul(P.grass[k % 3], 0.92)]);
  }
  Q.body = part(R);
  Q.glow = glow;
  if (lamps.p.length) {
    Q.lamp = lamps.mesh(WITCH_LIT);
    Q.lamp.castShadow = Q.lamp.receiveShadow = false;
  }
  return Q;
};
