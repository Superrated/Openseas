// =====================================================================
//  LARGE ISLANDS (TRYOUT): each a coast and a list of parts. How to read and write one: islands/island-parts.js.
//  Metres from the middle of the island; x east, z south. Not in the game's world: only there when DEV > "Shapes (tryout)" or a test asks (bigAdd).
// =====================================================================
BIG.Walland = {
  x: 0, z: -1000, seed: 733,
  title: 'Walland', from: [60, 260, 0.1],
  look: '1.2 km long, eight parts: dunes, a high wall, meadows, a rocky comb, a village in a bay, a dark wood, mud flats, a lighthouse cape. Two landings.',
  coast: { spine: [[-520, 30, 70], [-400, 10, 120], [-220, 0, 185], [0, -20, 165], [230, 0, 190], [430, 20, 120], [545, 50, 62]], bites: [[60, 290, 70], [50, 165, 62], [45, 118, 46]], rough: 1.6, swell: 16 },
  hills: [[-20, -95, 26, 130], [70, -80, 20, 110], [-120, -60, 12, 120], [500, 45, 8, 70]],
  parts: [
    {
      name: 'De Duinen', at: [-470, 30], shore: 'beach', wide: 20, edge: 1.6, high: 4, rise: 40, kind: 'dunes',
      dials: { palette: 'Ochre & teal', tint: { grass: ['#d8cf8a', '#e6d9a4', '#b9bf66'], sand: '#f0dfae' }, dry: 0.9, green: 0.05, marks: 'bones pyre canoe' },
      things: [['tuft', 150, 5, 200, 1.25, 0.7], ['gorse', 9, 10, 200, 0.9, 0.6], ['wind', 1.2, 25, 200, 0.8, 0.5]]
    },
    {
      name: 'De Hoge Wand', at: [-240, -130], shore: 'cliff', edge: 27, high: 31, rise: 60, rough: 1.1,
      dials: { palette: 'Highland', cliff: 'Cut stone', height: 27, green: 0.1, stacks: 3, marks: 'cairn cave' },
      things: [['heather', 45, 5, 300, 1.1, 0.8], ['tor', 1.6, 12, 300, 1.1, 0.3], ['wind', 1.2, 10, 300, 0.9, 0.4], ['rock', 4, 6, 300, 0.9, 0.3], ['sheep', 3, 10, 200, 1, 0.9]]
    },
    {
      name: 'Zuidermeed', at: [-225, 125], shore: 'beach', wide: 13, edge: 1.7, high: 9, rise: 130, rough: 1.2, hero: [-215, 95],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Windmill', settle: 'Farm', green: 0.3, market: 'Off', marks: 'fold rowboat orchard' },
      things: [{ fields: 9, at: [-300, 75], across: 3, turn: 0.15 }, ['posy', 45, 8, 140, 1, 0.8], ['sheep', 5, 12, 150, 1, 0.9], ['flat', 3, 12, 300, 1, 0.6], ['hay', 1, 20, 200, 1, 0.2]]
    },
    {
      name: 'De Kam', at: [15, -120], shore: 'cliff', edge: 22, high: 26, rise: 50, rough: 1.3,
      dials: { palette: 'Highland', cliff: 'Basalt columns', height: 22, green: 0, stacks: 2, marks: 'cairn', tint: { grass: ['#8f9a62', '#77805a', '#a8a878'] } },
      things: [['crag', 9, 12, 400, 2.6, 0.75], ['tor', 5, 12, 400, 1.4, 0.4], ['rock', 14, 8, 400, 1.3, 0.3], ['heather', 25, 6, 400, 1, 0.7], ['slim', 2, 10, 60, 0.7, 0.5]]
    },
    {
      name: 'Walhaven', at: [40, 70], shore: 'beach', wide: 9, edge: 2.2, high: 12, rise: 80, rough: 0.5, reach: 35, land: [40, 72], hero: [-6, 40],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Chapel', settle: 'Fishing', green: 0.15, market: 'On', marks: 'boathouse nets' },
      things: [{ homes: 15, at: [62, 60] }, { homes: 5, at: [118, 90] }, ['round', 5, 8, 200, 0.95, 0.4], ['posy', 25, 6, 200, 1, 0.6]]
    },
    {
      name: 'Donkerwoud', at: [270, -110], shore: 'cliff', edge: 13, high: 20, rise: 90, rough: 1.2,
      dials: { palette: 'Emerald', cliff: 'Layered strata', height: 13, green: 0.2, stacks: 1, marks: 'menhir', tint: { grass: ['#4f8f5a', '#3f7a50', '#6fa566'] } },
      things: [['pine', 44, 6, 400, 1.35, 0.5], ['slim', 4, 8, 400, 1.2, 0.4], ['bush', 12, 5, 400, 1, 0.3], ['log', 3, 10, 400, 1, 0.2]]
    },
    {
      name: 'De Slikken', at: [265, 135], shore: 'beach', wide: 24, edge: 1.0, high: 1.7, rise: 60, kind: 'marsh', reach: 49, land: [215, 175],
      dials: { palette: 'Highland', tint: { grass: ['#a9a85a', '#8f9a50', '#c4b872'], sand: '#c9bd98' }, dry: 0.7, green: 0, life: 'Inhabited', market: 'Off', marks: 'oldpier weir' },
      things: [['reed', 110, 0, 200, 1.1, 0.75], ['tuft', 60, 4, 200, 1, 0.5], { stilts: 5, at: [310, 190], out: 13 }, { stakes: 14, at: [352, 170] }]
    },
    {
      name: 'Lichtkaap', at: [500, 45], shore: 'cliff', edge: 16, high: 21, rise: 40, rough: 0.8, hero: [525, 48], tiers: [[525, 48, 22, 4]],
      dials: { palette: 'Emerald', cliff: 'Green ledges', height: 16, life: 'Inhabited', hero: 'Lighthouse', green: 0.1, market: 'Off', stacks: 2, marks: 'flagpole' },
      things: [['posy', 60, 5, 200, 1, 0.7], ['gorse', 14, 6, 200, 1, 0.7], ['tuft', 40, 4, 200, 1, 0.4]]
    }
  ]
};
BIG.DeBoog = {
  x: -700, z: -1100, seed: 2419,
  title: 'De Boog', from: [120, 0, 1.57],
  look: 'A half moon of 900 m round a bay that is open to the east: bare horn, autumn wood, a high back, terraces above a harbour, castle ruins, a palm beach with a wreck.',
  coast: { spine: [[215, -335, 34], [120, -350, 62], [-30, -335, 92], [-190, -270, 112], [-310, -140, 128], [-350, 10, 135], [-310, 160, 126], [-190, 280, 104], [-40, 335, 78], [110, 345, 56], [240, 305, 34]], rough: 1.8, swell: 13 },
  hills: [[-400, -20, 34, 125], [-395, -130, 24, 110], [-385, 95, 20, 110]],
  parts: [
    {
      name: 'De Hoorn', at: [130, -350], shore: 'cliff', edge: 15, high: 17, rise: 40, rough: 1.7,
      dials: { palette: 'Rose & slate', cliff: 'Basalt columns', height: 15, green: 0, stacks: 4, marks: 'cairn hand' },
      things: [['crag', 7, 9, 300, 2, 0.6], ['tor', 4, 8, 300, 1.2, 0.3], ['heather', 60, 4, 300, 1.1, 0.8], ['rock', 9, 5, 300, 1, 0.3]]
    },
    {
      name: 'Herfstbos', at: [-130, -315], shore: 'cliff', edge: 10, high: 19, rise: 80, rough: 1.2,
      dials: { palette: 'Autumn', cliff: 'Fluted', height: 10, green: 0.3, marks: 'menhir crowtree' },
      things: [['round', 42, 6, 300, 1.25, 0.5], ['bush', 16, 5, 300, 1, 0.3], ['log', 3, 9, 300, 1, 0.2], ['posy', 20, 5, 300, 1, 0.8]]
    },
    {
      name: 'De Rugwand', at: [-425, -30], shore: 'cliff', edge: 30, high: 34, rise: 50, rough: 1.2,
      dials: { palette: 'Rose & slate', cliff: 'Layered strata', height: 30, green: 0, stacks: 2, marks: 'cairn cave' },
      things: [['crag', 9, 10, 300, 3, 0.7], ['tor', 5, 10, 300, 1.5, 0.4], ['wind', 3, 8, 300, 0.9, 0.5], ['heather', 40, 5, 300, 1.1, 0.7]]
    },
    {
      name: 'Binnenhaven', at: [-252, 10], shore: 'beach', wide: 10, edge: 2.0, high: 22, rise: 120, rough: 0.5, reach: 38, land: [-215, 10], hero: [-282, -62],
      tiers: [[-318, 42, 32, 3], [-330, 46, 20, 3]],
      dials: { palette: 'Ochre & teal', life: 'Inhabited', hero: 'Observatory', settle: 'Fishing', green: 0.2, market: 'On', marks: 'boathouse nets' },
      things: [{ homes: 14, at: [-236, 48] }, { homes: 5, at: [-238, -50] }, ['flat', 12, 12, 300, 1, 0.5], ['posy', 25, 6, 200, 1, 0.6], ['bloom', 8, 8, 200, 1, 0.4]]
    },
    {
      name: 'Oud Slot', at: [-205, 285], shore: 'cliff', edge: 13, high: 18, rise: 60, rough: 0.7,
      dials: { palette: 'Highland', cliff: 'Green ledges', height: 13, life: 'Wild', green: 0.2, stacks: 1, marks: 'graves' },
      things: [
        { set: 'castle keep', at: [-196, 318], size: 1.1, cols: ['#a8a49a', '#6a5a50', '#8a3a2e'], r: 12, name: 'the old keep', sink: 0.8 },
        { set: 'castle tower', at: [-168, 334], size: 1.05, cols: ['#a8a49a', '#6a5a50', '#8a3a2e'], r: 6, sink: 0.8 }, { set: 'castle tower', at: [-228, 330], size: 0.9, cols: ['#a09c92', '#6a5a50', '#8a3a2e'], r: 6, sink: 1 },
        { set: 'castle wall', at: [-182, 330], turn: 0.35, size: 0.9, cols: ['#a8a49a', '#6a5a50', '#8a3a2e'], r: 6, sink: 1.2 }, { set: 'castle wall', at: [-213, 328], turn: -0.1, size: 0.9, cols: ['#a09c92', '#6a5a50', '#8a3a2e'], r: 6, sink: 1.2 },
        ['tor', 2, 8, 200, 1, 0.3], ['wind', 3, 8, 200, 1, 0.4], ['bush', 14, 6, 200, 1, 0.5], ['sheep', 6, 10, 200, 1, 0.9]
      ]
    },
    {
      name: 'Palmstrand', at: [95, 345], shore: 'beach', wide: 24, edge: 1.7, high: 3.4, rise: 40, rough: 0.7, reach: 49,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#a8bf5a', '#8fae4e', '#d8cf8a'], sand: '#f6e4b4' }, dry: 0.5, green: 0.05, marks: 'canoe pyre rowboat' },
      things: [['palm', 22, 3, 200, 1.05, 0.6], ['tuft', 60, 3, 200, 1, 0.6], ['bloom', 6, 6, 200, 0.9, 0.5], { set: 'won wreck', at: [238, 352], size: 0.42, turn: 0.7, y: -0.4, cols: ['#5a4634', '#6a5a50', '#8a3a2e'], solid: 11 }]
    }
  ]
};
BIG.Zandrug = {
  x: 0, z: -1100, seed: 5108,
  title: 'Zandrug', from: [90, 300, 0.1],
  look: 'Two kilometres, long and low: dunes and surf on the north side, mud and reeds on the south side, a pine wood, a village behind the dunes, a red cliff at one end and huts on stilts at the other.',
  coast: { spine: [[-960, 40, 45], [-800, 10, 95], [-560, -20, 150], [-300, -10, 170], [0, 10, 165], [300, 20, 170], [560, 0, 150], [800, -30, 110], [960, -60, 60]], bites: [[90, 290, 80], [80, 190, 62], [70, 140, 40]], rough: 1.5, swell: 18 },
  hills: [[850, -40, 9, 110]],
  parts: [
    {
      name: 'De Punt', at: [-880, 25], shore: 'beach', wide: 26, edge: 1.3, high: 2, rise: 40, rough: 0.6,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#e6d9a8', '#eee2b8', '#c9c486'], sand: '#f3e4b8' }, dry: 1, green: 0, marks: 'bones anchor' },
      things: [['tuft', 70, 3, 200, 1.1, 0.85], { stilts: 6, at: [-860, 95], out: 13 }, { stakes: 12, at: [-960, 80] }]
    },
    {
      name: 'Hoge Duinen', at: [-580, -95], shore: 'beach', wide: 24, edge: 1.7, high: 6, rise: 50, kind: 'dunes', rough: 1.5,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#d8cf8a', '#e6d9a4', '#b9bf66'], sand: '#f0dfae' }, dry: 0.9, green: 0, marks: 'pyre rowboat' },
      things: [['tuft', 150, 4, 300, 1.25, 0.7], ['gorse', 6, 14, 300, 0.9, 0.6]]
    },
    {
      name: 'Westslik', at: [-560, 85], shore: 'beach', wide: 20, edge: 0.95, high: 1.6, rise: 60, kind: 'marsh', reach: 49,
      dials: { palette: 'Highland', tint: { grass: ['#a9a85a', '#8f9a50', '#c4b872'], sand: '#c9bd98' }, dry: 0.7, green: 0, marks: 'weir oldpier' },
      things: [['reed', 100, 0, 300, 1.1, 0.75], ['tuft', 40, 4, 200, 1, 0.5], { stakes: 16, at: [-600, 180] }]
    },
    {
      name: 'Dennenrand', at: [-265, -85], shore: 'beach', wide: 18, edge: 1.8, high: 11, rise: 70, rough: 1.5,
      dials: { palette: 'Highland', green: 0.1, dry: 0.5, marks: 'camp' },
      things: [['pine', 34, 16, 300, 1.2, 0.45], ['wind', 7, 6, 24, 0.95, 0.4], ['tuft', 50, 4, 60, 1.1, 0.5], ['log', 2, 14, 300, 1, 0.2]]
    },
    {
      name: 'De Hei', at: [-250, 90], shore: 'beach', wide: 10, edge: 1.8, high: 8, rise: 90, rough: 1.3,
      dials: { palette: 'Rose & slate', tint: { grass: ['#a88a9a', '#8f7a72', '#b0a070'] }, green: 0.05, marks: 'menhir fold' },
      things: [['heather', 170, 5, 300, 1.25, 0.85], ['sheep', 9, 10, 300, 1, 0.9], ['rock', 5, 6, 300, 1, 0.4], ['slim', 2, 12, 300, 0.8, 0.4]]
    },
    {
      name: 'Zandrugdorp', at: [75, 60], shore: 'beach', wide: 8, edge: 2.2, high: 6, rise: 70, rough: 0.5, reach: 35, land: [70, 85], hero: [25, 52],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Windmill', settle: 'Fishing', green: 0.15, market: 'On', marks: 'boathouse nets' },
      things: [{ homes: 16, at: [92, 76] }, { homes: 5, at: [150, 112] }, { fields: 6, at: [-20, 40], across: 2, turn: 0.1 }, ['round', 6, 8, 200, 0.95, 0.4], ['posy', 25, 6, 200, 1, 0.6]]
    },
    {
      name: 'Zeereep', at: [60, -100], shore: 'beach', wide: 24, edge: 1.7, high: 7, rise: 45, kind: 'dunes', rough: 1.2,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#cdca80', '#e6d9a4', '#a9b85e'], sand: '#f0dfae' }, dry: 0.8, green: 0, marks: 'wreck canoe' },
      things: [['tuft', 150, 4, 300, 1.25, 0.7], ['gorse', 9, 20, 300, 0.9, 0.6], ['wind', 1.5, 30, 300, 0.8, 0.5]]
    },
    {
      name: 'Oostmeed', at: [385, 100], shore: 'beach', wide: 12, edge: 1.7, high: 5, rise: 110, rough: 0.9, hero: [375, 70], land: [365, 165],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'None', settle: 'Farm', green: 0.3, market: 'Off', marks: 'orchard fold' },
      things: [{ fields: 9, at: [440, 50], across: 3, turn: -0.12 }, { homes: 3, at: [340, 120] }, ['sheep', 7, 12, 200, 1, 0.9], ['posy', 45, 8, 200, 1, 0.8], ['flat', 3, 12, 300, 1, 0.6]]
    },
    {
      name: 'Rozenduin', at: [385, -80], shore: 'beach', wide: 20, edge: 1.7, high: 7, rise: 50, kind: 'dunes', rough: 1,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#a9bf66', '#93ab58', '#d8cf8a'], sand: '#f0dfae' }, dry: 0.5, green: 0.05, marks: 'pots rowboat' },
      things: [['bloom', 34, 8, 300, 1, 0.7], ['tuft', 90, 4, 300, 1.15, 0.6], ['gorse', 12, 10, 300, 1, 0.6]]
    },
    {
      name: 'Kwelder', at: [660, 40], shore: 'beach', wide: 18, edge: 0.95, high: 1.7, rise: 60, kind: 'marsh', reach: 44,
      dials: { palette: 'Emerald', tint: { grass: ['#7fae6a', '#6a9a62', '#a9b06a'], sand: '#c9bd98' }, dry: 0.4, green: 0, marks: 'oldpier' },
      things: [['reed', 60, 0, 300, 1, 0.7], ['heather', 60, 6, 300, 0.9, 0.85], { stakes: 12, at: [650, 150] }]
    },
    {
      name: 'Rood Klif', at: [870, -45], shore: 'cliff', edge: 17, high: 23, rise: 50, rough: 1.1, hero: [858, -40],
      dials: { palette: 'Ochre & teal', tint: { rock: ['#c9704a', '#a8553a', '#7c3f2e'] }, cliff: 'Fluted', height: 17, life: 'Abandoned', hero: 'Ruined tower', green: 0.1, stacks: 3, market: 'Off', marks: 'cave' },
      things: [['wind', 4, 7, 300, 1, 0.5], ['tor', 3, 8, 300, 1.2, 0.3], ['gorse', 16, 5, 300, 1, 0.7], ['tuft', 40, 4, 300, 1, 0.5]]
    }
  ]
};
// (one at a time: they lie in the same water)
function bigAdd(name) {
  if (ISL.some(e => e.o.big === name)) return;
  shapesBaked();
  D.objs = D.objs.filter(o => !o.big);
  let id = 1 + Math.max(...D.objs.map(o => o.id || 0));
  for (const q of bigObjs(name)) D.objs.push(Object.assign({ id: id++, t: 'island', rough: 0.7, cliff: 0.3, trees: 0.55, pal: 'green', land: true, reg: 'king', main: false, lore: '' }, q));
  syncWorld();
  // the paper chart, with its true coast
  const Q = BIG_AT[name], S = Q.S, g = (p, x, z, n) => [p, S.x + x, S.z + z, n], rg = rng(S.seed + 5), M = [];
  for (const h of S.hills || []) M.push(g('hill', h[0], h[1]));
  for (const p of S.parts) {
    const T = (p.things || []).filter(q => Array.isArray(q)), n = T.filter(q => /pine|round|palm/.test(q[0])).reduce((s, q) => s + q[1], 0);
    for (let k = 0; k < Math.min(9, n / 5); k++) { const x = p.at[0] + (rg() - 0.5) * 170, z = p.at[1] + (rg() - 0.5) * 120; if (Q.d(x, z) > 14) M.push(g('tree', x, z)); }
    const h = p.dials.hero, i = (p.things || []).some(q => q.homes > 8);
    M.push(g(i ? 'town' : h === 'Lighthouse' ? 'light' : 'none', ...(i ? p.land : p.hero || p.at), p.name));
  }
  WC.coast({ name: S.title || name, reg: 'king', pts: Q.C.O.filter((_, i) => i % 5 === 0).map(p => [p[0] + S.x, p[1] + S.z]), nrm: Q.C.NR.filter((_, i) => i % 5 === 0), marks: M });
}
// DEV > "Shapes (tryout)": off its harbour, or where the description says
function bigGo(name) {
  bigAdd(name);
  if (typeof devShut === 'function') devShut();
  const S = BIG[name], q = S.from;
  devTo(S.x + q[0], S.z + q[1]);
  B.h = q[2];
}
DEV.sections[1][1].unshift(...Object.keys(BIG).map(n => [BIG[n].title + ' (large)', () => bigGo(n), BIG[n].look]));
