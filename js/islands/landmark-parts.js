// =====================================================================
//  THE SMALL LANDMARKS (tools/blender/models/landmarks.py): the wreck, the well, the stone head, the hut on stilts. Every island has a few.
//  They stand on what is left over when the island is finished, and use none of its dice, so nothing else moves for them.
//    place: shore (on the sand), flat (on the grass), high (where you see it against the sky), foot (in the cliff, at the water), off (in the shallows)
//    seas: king witch sunk murk ember frost sleep      r: how much room it takes
//    parts: [model, across, to the front, turned, size], the front looks out to sea. col: what differs from place to place
// =====================================================================
const MARKS = (() => {
  const T = (id, name, place, r, seas, col, parts, o) => Object.assign({ id, name, place, r, seas, col, parts: parts || [['mark ' + id, 0, 0, 0, 1]] }, o),
    ALL = 'king witch sunk murk ember frost sleep',
    BOAT = ['#2f5f7a', '#b5412f', '#3d6b4a', '#d99a3a'],
    ring = (n, r, f) => Array.from({ length: n }, (_, k) => f(Math.cos((k / n) * TAU) * r, Math.sin((k / n) * TAU) * r, k));
  return [
    T('wreck', 'the wrecked fishing boat', 'shore', 4, ALL, BOAT),
    T('rowboat', 'the boat pulled up on the sand', 'shore', 2, 'king sunk murk sleep', BOAT, [['yard skiff1', 0, 0, 1.3, 1], ['yard pots1', 2.4, 0.6, 0.4, 1]], { orElse: true }),
    T('nets', 'the drying nets', 'shore', 3.2, 'king murk frost witch', BOAT, null, { orElse: true }),
    T('boathouse', 'the boathouse', 'shore', 4.5, 'king frost murk', ['#a8543c', '#4f7488', '#8a9a6a']),
    T('bones', 'the bones of a whale', 'shore', 5.5, ALL, BOAT, null, { orElse: true }),
    T('anchor', 'the great rusted anchor', 'shore', 2.4, ALL, BOAT, null, { orElse: true }),
    T('pots', 'the lobster pots', 'shore', 2.2, 'king frost murk', BOAT, [['yard pots1', 0, 0, 0, 1.05], ['yard pots2', 1.7, 0.5, 0.7, 1.05], ['yard pots1', -1.5, 0.7, 2.2, 0.95]], { orElse: true }),
    T('pyre', 'the pile of driftwood', 'shore', 2, 'king sunk murk', BOAT, null, { orElse: true }),
    T('pools', 'the rock pools', 'shore', 3, 'king sunk ember sleep witch', BOAT),
    T('stilts', 'the hut on stilts', 'off', 3.2, 'king sunk ember murk', ['#3f8a86', '#c8693a', '#7a8fb0'], null, { solid: 2.2 }),
    T('canoe', 'the outrigger canoe', 'shore', 2.6, 'king sunk ember sleep', BOAT, null, { orElse: true }),
    T('fold', 'the sheepfold', 'flat', 3.9, 'king murk frost', BOAT),
    T('well', 'the old well', 'flat', 2, 'king sunk murk witch', BOAT, [['yard well1', 0, 0, 0, 1]]),
    T('menhir', 'the standing stone', 'flat', 2.4, ALL, BOAT),
    T('hives', 'the beehives', 'flat', 2.6, 'king witch sleep', BOAT),
    T('scarecrow', 'the scarecrow', 'flat', 3.2, 'king witch murk', ['#4f6f9a', '#a8483a', '#6d7a3a']),
    T('graves', 'the old graveyard', 'flat', 3.2, 'king witch murk sunk', BOAT),
    T('camp', 'the camp', 'flat', 3.2, ALL, ['#b5412f', '#3f7f8a', '#d99a3a']),
    T('head', 'the stone head', 'flat', 2.2, 'sunk ember sleep murk', BOAT),
    T('crowtree', 'the crow tree', 'flat', 2, 'murk witch frost ember', BOAT),
    T('toadstools', 'the giant toadstools', 'flat', 3, 'witch sleep', ['#b8405a', '#c8743a', '#7a5aa8'], [['witch toad1', 0, 0, 0, 1.5], ['witch toad2', 1.7, 0.7, 1, 1.15], ['witch toad3', -1.5, 0.9, 2, 1], ['witch toad1', 0.6, 1.9, 3, 0.6]]),
    T('shards', 'the ice shards', 'flat', 2.6, 'frost', BOAT, [['frost peak1', 0, 0, 0.4, 0.42], ['frost peak2', 1.5, 0.6, 1.4, 0.26], ['frost peak3', -1.4, 0.7, 2.4, 0.3]]),
    T('snowhouse', 'the snow house', 'flat', 2.8, 'frost', BOAT),
    T('vent', 'the smoking vent', 'flat', 2.5, 'ember', BOAT, null, { smoke: 2 }),
    T('gate', 'the spirit gate', 'flat', 2.6, 'sleep witch ember frost', ['#b8432f', '#a8385a', '#c8693a']),
    T('orchard', 'the small orchard', 'flat', 4.6, 'king sunk', ['#d8453a', '#e9a33a'], [...ring(6, 3.3, (x, z, k) => ['leaf flat' + (1 + (k % 2)), x, z * 0.8, k, 0.62]), ['yard crates2', 0.4, 0.3, 0.4, 1], ['yard cart1', -1.6, 0.2, 2.2, 0.9]]),
    T('hay', 'the hay', 'flat', 3, 'king', BOAT, [['yard hay1', 0, 0, 0, 1.1], ['yard hay1', 2.1, 0.8, 1, 0.9], ['yard hay1', -1.7, 1.2, 2.4, 0.8]]),
    T('lampwalk', 'the row of lamps', 'flat', 3.8, ALL, BOAT, [-1.5, -0.5, 0.5, 1.5].map((k, i) => ['mark lampwalk', k * 2.3, 0.35 * k * k - 0.4, i % 2 ? Math.PI : 0.1, 0.95])),
    T('cairn', 'the cairn', 'high', 1.8, ALL, BOAT, [['stone cairn1', 0, 0, 0, 1.7], ['stone boulder1', 1.5, 0.3, 1, 0.5]]),
    T('flagpole', 'the flagpole', 'high', 1.4, 'king sunk ember frost', ['#b5412f', '#2f5f8a', '#2f7a55', '#d99a3a']),
    T('beacon', 'the fire beacon', 'high', 2, 'king ember frost murk', BOAT),
    T('observatory', 'the observatory', 'high', 2.8, 'king sleep sunk frost', ['#2f5f7a', '#8a3a4a', '#3d6b4a']),
    T('spyglass', 'the spyglass', 'high', 1.5, 'king sunk ember sleep', ['#7a3a2e', '#2f5f6a']),
    T('sword', 'the sword in the stone', 'high', 1.9, 'king witch frost ember', ['#7a2f3a', '#2f4f7a']),
    T('bell', 'the bell on its frame', 'high', 2.2, 'king murk sunk frost', ['#5a6a78', '#8a4a3a']),
    T('obelisk', 'the black obelisk', 'high', 2.2, 'ember sunk witch sleep', BOAT),
    T('cave', 'the cave mouth', 'foot', 3.4, ALL, BOAT),
    T('weir', 'the fish weir', 'off', 5, 'king murk sleep', BOAT),
    T('hand', 'the stone hand', 'off', 2.4, 'sunk ember witch frost', BOAT, null, { solid: 1.8 }),
    T('mooring', 'the mooring post', 'off', 1.4, ALL, ['#efe6d2', '#b5412f'], null, { solid: 0.9 }),
    T('oldpier', 'the old pier', 'off', 5, ALL, BOAT, null, { solid: 1.5 })
  ];
})();
// (the 42nd, the waterfall, the islands had already: `falls` in lab-islands.js)
// which ones an island would like, the best first: those that the islands before it did not take
const MARKS_FOR = {},
  // (a wish comes first. The beaches are few, so what needs one is given out by hand)
  MARKS_WISH = { Zoutmond: 'oldpier mooring', Kraaienhoek: 'bones rowboat', Veerhaven: 'canoe wreck', Drieschouw: 'rowboat cave', Lantaarnduin: 'boathouse', Mosselbank: 'stilts canoe', Hollewiek: 'beacon hay',
    "Old Mag's Kettle": 'anchor', 'Toadstool Key': 'nets', Hagstone: 'pools', Nettlewick: 'wreck', 'Toad Haven': 'toadstools', Ashfall: 'stilts', 'Campanile Reef': 'stilts', 'The Wandering Holm': 'bones pots', "Cailleach's Rest": 'pyre menhir', Frostgard: 'snowhouse', Kaminos: 'vent', Hush: 'gate' };
function marksFor(name) {
  if (!MARKS_FOR.done) {
    MARKS_FOR.done = true;
    const used = {}, sea = e => MARK_SEA(e);
    let i = 0;
    for (const e of ISL) {
      if (e.o.land === false) continue;
      const s = sea(e), n = marksMany(e.o.r, e.o.name) + 1,
        L = MARKS.filter(m => m.seas.includes(s)).map(m => [m, (used[s + m.id] || 0) + 0.15 * (used[m.id] || 0) + 0.9 * isleDie(i * 7.3, m.id.length * 3.1 + m.r, m.name.length)]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
      MARKS_FOR[e.o.name] = L;
      L.slice(0, n).forEach(m => { used[m.id] = (used[m.id] || 0) + 1; used[s + m.id] = (used[s + m.id] || 0) + 1; });
      for (const w of (MARKS_WISH[e.o.name] || '').split(' ').reverse()) { const k = L.findIndex(m => m.id === w); if (k > 0) L.unshift(L.splice(k, 1)[0]); }
      i++;
    }
  }
  return MARKS_FOR[name] || [];
}
const MARK_SEA = e => { const s = LAB.settingsFor(e.o); return s.witch ? 'witch' : s.sunk ? 'sunk' : s.murk ? 'murk' : s.ember ? 'ember' : s.rime ? 'frost' : s.doze ? 'sleep' : 'king'; };
const marksMany = (r, name) => (name === 'Zoutmond' ? 1 : Math.max(2, Math.min(6, Math.round(1.2 + r / 26))));
// K: the island while it is being built (lab-islands.js, "the small landmarks")
function* marksOn(K) {
  const { name, R, rA, topY, edgeY, sand, seed, P, SH, PX, PZ, AN, RD, BE } = K, // (PX, PZ, AN, RD, BE: a place on the coast and back, whatever its shape)
    N = Math.ceil(SH ? SH.ext + 30 : R * 1.35) * 2 + 40,
    H = N / 2,
    busy = new Uint8Array(N * N),
    put = [],
    n = marksMany(R, name);
  // where something stands: every square metre with a corner of a triangle well above the ground
  const mark = (x, y, z) => {
    const a = Math.round(x + H), b = Math.round(z + H);
    if (a < 0 || b < 0 || a >= N || b >= N || busy[b * N + a]) return;
    const r = RD(x, z), g = r < rA(AN(x, z)) ? topY(x, z) : sand(x, z);
    if (g === null || g === undefined ? y > -1 : y > g + 0.75) busy[b * N + a] = 1;
  };
  let t0 = performance.now();
  for (const G of K.all)
    for (let i = 0; i < G.p.length; i += 3) {
      if (i % 9000 === 0 && performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
      mark(G.p[i], G.p[i + 1], G.p[i + 2]);
      if (i % 9) continue;
      // (a wall or a roof can be larger than a square metre: also all over the face)
      const p = G.p, d = Math.max(Math.abs(p[i] - p[i + 3]), Math.abs(p[i] - p[i + 6]), Math.abs(p[i + 2] - p[i + 5]), Math.abs(p[i + 2] - p[i + 8]), Math.abs(p[i + 3] - p[i + 6]), Math.abs(p[i + 5] - p[i + 8]));
      if (d < 1.4 || d > 60) continue;
      const m = Math.ceil(d / 0.8);
      for (let u = 0; u <= m; u++)
        for (let v = 0; v <= m - u; v++) {
          const w = 1 - (u + v) / m, a = u / m, b = v / m;
          mark(p[i] * w + p[i + 3] * a + p[i + 6] * b, p[i + 1] * w + p[i + 4] * a + p[i + 7] * b, p[i + 2] * w + p[i + 5] * a + p[i + 8] * b);
        }
    }
  const clear = (x, z, r) => {
      if (put.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + 7)) return false;
      const m = Math.ceil(r);
      for (let i = -m; i <= m; i++)
        for (let j = -m; j <= m; j++) {
          if (i * i + j * j > (r + 0.4) * (r + 0.4)) continue;
          const a = Math.round(x + i + H), b = Math.round(z + j + H);
          if (a < 0 || b < 0 || a >= N || b >= N || busy[b * N + a]) return false;
        }
      return !K.path(x, z, r + 1.2);
    },
    rg = rng(seed * 211 + 77),
    level = (f, x, z, r, most) => {
      let lo = 1e9, hi = -1e9;
      for (let k = 0; k < 8; k++) {
        const y = f(x + Math.cos((k / 8) * TAU) * r * 0.8, z + Math.sin((k / 8) * TAU) * r * 0.8);
        if (y === null || y === undefined) return null;
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
      }
      return hi - lo > most ? null : lo;
    };
  // (the beach first: it is small, and what belongs there fits nowhere else. What finds no sand may stand on the grass near it: `else`)
  const like = K.like ? K.like.split(' ').map(id => MARKS.find(m => m.id === id)).filter(Boolean) : marksFor(name),
    list = [...like.filter(m => m.place === 'shore').slice(0, 9), ...like.filter(m => m.place !== 'shore'), ...like.filter(m => m.orElse).map(m => Object.assign({}, m, { place: 'flat' }))];
  const cap = { shore: R > 60 ? 2 : 1, flat: 2, high: 1, foot: 1, off: 1 };
  for (const m of list) {
    if (put.length >= n) break;
    if (put.some(q => q[4] === m.id)) continue;
    if (put.filter(q => q[3] === m.place).length >= cap[m.place]) continue;
    let best = null;
    for (let t = 0; t < 260; t++) {
      if ((t & 15) === 0 && performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
      const a = rg() * TAU, ra = rA(a), away = Math.abs(K.wrap(a - K.thc));
      if (K.gorge && K.gorge(a) > 0.004 && (m.place === 'off' || m.place === 'foot')) continue; // (nothing of ours in the gorge: play/inside.js has its own)
      let r, y, s = rg() * 0.3;
      if (m.place === 'shore') {
        r = ra * 0.94 + rg() * 26;
        y = sand(PX(a, r), PZ(a, r));
        if (y === null || y < 0.25 || y > 2.2) continue;
        // (it lies along the beach: sand to its left and right, and one step up and down)
        const w = (m.r * 0.75) / r, L = [sand(PX(a + w, r), PZ(a + w, r)), sand(PX(a - w, r), PZ(a - w, r)), sand(PX(a, r + 1), PZ(a, r + 1))];
        if (L.some(q => q === null || Math.abs(q - y) > 0.7)) continue;
        y = Math.min(y, ...L) + 0.1;
        s += 1 - Math.min(1, Math.abs(y - 0.8));
      } else if (m.place === 'off') {
        r = ra + 9 + m.r + rg() * 14;
        if (away < 0.7) continue;
        if (sand(PX(a, r), PZ(a, r)) !== null) continue;
        y = 0;
        s += Math.max(0, 1 - Math.abs(away - 1.1)); // (just round the corner of the harbour: you pass it on your way in)
      } else if (m.place === 'foot') {
        if (away < 0.45 || !K.wall(a) || edgeY(a) < 6.2) continue;
        r = K.wall(a);
        y = 0;
        s += Math.max(0, 1 - Math.abs(away - 0.9));
      } else {
        r = ra * (m.place === 'high' ? Math.sqrt(rg()) * 0.88 : 0.45 + 0.45 * rg());
        if (r > ra - m.r - 1.6 || (SH && SH.d(PX(a, r), PZ(a, r)) < m.r + 1.6)) continue;
        y = level(topY, PX(a, r), PZ(a, r), m.r, m.place === 'high' ? 1.8 : 1.3);
        if (y === null) continue;
        s += m.place === 'high' ? y * 0.12 + r / ra : Math.max(0, 1 - away * 0.4) + (r / ra) * 0.6; // (to be seen from the water)
      }
      const x = PX(a, r), z = PZ(a, r);
      if (SH && m.place === 'off' && !SH.open(x, z, m.r)) continue;
      if (best && s <= best[0]) continue;
      if (m.place === 'foot' ? put.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 10) || K.stacks.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 6) : !clear(x, z, m.place === 'shore' ? m.r * 0.72 : m.r)) continue;
      best = [s, x, y, z, a];
    }
    // (a part of a large island: where its recipe wants it)
    const pin = K.pin && K.pin[m.id];
    if (pin) {
      const [x, z] = pin, L = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].map(q => sand(x + q[0], z + q[1])).filter(q => q !== null);
      best = [0, x, L.length ? Math.min(...L) + 0.1 : topY(x, z), z, AN(x, z)];
    }
    if (!best) continue;
    const [, x, y, z, a] = best,
      ry = BE(a) - Math.PI / 2 + (m.place === 'foot' ? 0 : (rg() - 0.5) * 0.5),
      c = Math.cos(ry), s = Math.sin(ry),
      cols = [K.stone(m.place === 'foot'), mix3(P.grass[0], P.grass[1], 0.4), hex(m.col[(isleDie(x, z, 3) * m.col.length) | 0])];
    for (const [model, u, v, t, k] of m.parts) {
      const px = x + u * c - v * s, pz = z + u * s + v * c,
        py = m.parts.length > 1 ? (m.place === 'shore' ? sand(px, pz) : topY(px, pz)) : y;
      const own = /^(leaf|witch|frost|yard)/.test(model) ? markCols(model, cols, P) : cols;
      isleSet(K.G, model, own, px, (py === null ? y : py) - 0.05, pz, ry + t, k);
      if (BAKED[model + ' glow']) isleSet(/camp|beacon|vent|obelisk|cave/.test(model) ? K.LG() : K.WG, model + ' glow', own, px, (py === null ? y : py) - 0.05, pz, ry + t, k);
    }
    if (m.smoke) K.smoke.push([x, y + m.smoke, z]);
    if (m.solid) K.stacks.push([x, z, m.solid, 1.5]);
    if (m.place !== 'off' && m.place !== 'foot') K.occupied.push([x, z, m.r + 0.4]);
    put.push([x, z, m.r, m.place, m.id]);
    K.lms.push({ x, z, r: m.r, name: m.name, id: 'mark-' + m.id });
  }
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// (models of the other files: what they call '@1', '@2', '@3')
function markCols(model, c, P) {
  const wood = hex('#9a7650');
  if (model.startsWith('leaf')) return [P.leaf[1], wood, c[2]];
  if (model.startsWith('witch toad')) return [c[2], c[2], c[2]];
  if (model.startsWith('frost peak')) return [hex('#cfe6f2'), hex('#f1f7fb'), hex('#9cc4dc')];
  if (model.startsWith('yard hay')) return [hex('#d9b45a'), hex('#c79f49'), wood];
  if (model.startsWith('yard well')) return [c[0], c[2], wood];
  return [wood, c[2], hex('#d8453a')];
}
