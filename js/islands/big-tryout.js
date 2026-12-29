// =====================================================================
//  LARGE ISLANDS (TRYOUT): each a coast and a list of parts. How to read and write one: islands/island-parts.js.
//  Metres from the middle of the island; x east, z south. Not in the game's world: only there when DEV > "Shapes (tryout)" or a test asks (bigAdd).
// =====================================================================
BIG.Walland = {
  x: 0, z: 2000, seed: 733,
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
      name: 'Walhaven', at: [40, 70], shore: 'beach', wide: 9, edge: 2.2, high: 12, rise: 80, rough: 0.5, reach: 24, land: [40, 72], hero: [-6, 40],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Chapel', settle: 'Fishing', green: 0.15, market: 'On', marks: 'boathouse nets' },
      things: [{ homes: 15, at: [62, 60] }, { homes: 5, at: [118, 90] }, ['round', 5, 8, 200, 0.95, 0.4], ['posy', 25, 6, 200, 1, 0.6]]
    },
    {
      name: 'Donkerwoud', at: [270, -110], shore: 'cliff', edge: 13, high: 20, rise: 90, rough: 1.2,
      dials: { palette: 'Emerald', cliff: 'Layered strata', height: 13, green: 0.2, stacks: 1, marks: 'menhir', tint: { grass: ['#4f8f5a', '#3f7a50', '#6fa566'] } },
      things: [['pine', 58, 6, 400, 1.2, 0.5], ['slim', 12, 8, 400, 1.2, 0.4], ['bush', 12, 5, 400, 1, 0.3], ['log', 3, 10, 400, 1, 0.2]]
    },
    {
      name: 'De Slikken', at: [265, 135], shore: 'beach', wide: 24, edge: 1.0, high: 1.7, rise: 60, kind: 'marsh', reach: 34, land: [215, 175],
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
function bigAdd(name) {
  if (ISL.some(e => e.o.big === name)) return;
  shapesBaked();
  let id = 1 + Math.max(...D.objs.map(o => o.id || 0));
  for (const q of bigObjs(name)) D.objs.push(Object.assign({ id: id++, t: 'island', rough: 0.7, cliff: 0.3, trees: 0.55, pal: 'green', land: true, reg: 'king', main: false, lore: '' }, q));
  syncWorld();
}
