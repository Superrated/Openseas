// =====================================================================
//  LARGE ISLANDS (TRYOUT): each a coast and a list of parts. How to read and write one: islands/island-parts.js.
//  Metres from the middle of the island; x east, z south. Not in the game's world: this file is only fetched when DEV > "Shapes (tryout)" asks for it (play/shapes-dev.js).
// =====================================================================
BIG.Walland = {
  x: 0, z: -1000, seed: 733,
  title: 'Walland', from: [60, 260, 0.1],
  look: '1.2 km long, eight parts: dunes, a high wall, meadows, a rocky comb, a village in a bay, a dark wood, mud flats, a lighthouse cape. Two landings.',
  coast: { spine: [[-520, 30, 70], [-400, 10, 120], [-220, 0, 185], [0, -20, 165], [230, 0, 190], [430, 20, 120], [545, 50, 62]], bites: [[60, 290, 70], [50, 165, 62], [45, 118, 46]], rough: 1.6, swell: 16 },
  // (the last two: the knoll the church stands on, and the wooded back of the arm that closes the bay)
  hills: [[-30, -100, 30, 135], [85, -85, 20, 105], [-130, -50, 13, 110], [500, 45, 8, 70], [0, 36, 5.5, 52, 0], [128, 138, 7, 44, 0], [-150, 62, 7, 75], [-300, 62, 6, 70]],
  // (from the jetty through the village up to the church; along the front to the houses on the arm; over the meadow to the mill)
  ways: [[[42, 88], [40, 70], [31, 60], [16, 55], [4, 48]], [[40, 70], [64, 66], [90, 72], [108, 96], [114, 124]], [[4, 48], [-40, 62], [-100, 88], [-160, 84], [-208, 102]], [[214, 172], [230, 120], [262, 70], [330, 40], [430, 46], [505, 52]]],
  parts: [
    {
      name: 'De Duinen', at: [-470, 30], shore: 'beach', wide: 17, edge: 1.7, high: 6, rise: 45, kind: 'dunes', rough: 1.55,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#cfca7e', '#e6d9a4', '#a9b660'], sand: '#f0dfae' }, dry: 0.9, green: 0.05, marks: 'bones pyre canoe' },
      things: [['tuft', 210, 5, 200, 1.5, 0.75], ['gorse', 12, 10, 200, 1, 0.7], ['wind', 1.6, 25, 200, 0.9, 0.6]]
    },
    {
      name: 'De Hoge Wand', at: [-240, -130], shore: 'cliff', edge: 27, high: 31, rise: 60, rough: 1.1,
      dials: { palette: 'Highland', cliff: 'Cut stone', height: 27, green: 0.1, stacks: 3, marks: 'cairn cave' },
      things: [['heather', 55, 5, 300, 1.15, 0.85], ['tor', 1.6, 12, 300, 1.1, 0.3], ['wind', 1.6, 4, 300, 1, 0.6], ['rock', 4, 6, 300, 0.9, 0.3], ['sheep', 3, 10, 200, 1, 0.9], { homes: 1, at: [-214, -172] }]
    },
    {
      name: 'Zuidermeed', at: [-225, 125], shore: 'beach', wide: 11, edge: 1.7, high: 9, rise: 110, rough: 1.2, hero: [-212, 108], roll: 3.4, bank: 2.6,
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Windmill', settle: 'Farm', green: 0.3, market: 'Off', marks: 'fold rowboat orchard' },
      things: [
        { fields: 6, at: [-262, 92], across: 3, turn: 0.12 }, { fields: 4, at: [-152, 104], across: 2, turn: -0.2 }, { homes: 3, at: [-236, 128], per: 3, gap: [9, 10] },
        { row: 'bush', along: [[-330, 118], [-290, 130], [-262, 134]], step: 2.6, size: 1.5 }, { row: 'round', along: [[-198, 128], [-168, 134], [-130, 128]], step: 9, size: 1.05 }, { row: 'bush', along: [[-120, 124], [-104, 96], [-98, 60]], step: 2.8, size: 1.5 },
        { row: 'wall', along: [[-196, 140], [-160, 146], [-118, 138]], step: 2.3 }, { row: 'tall', along: [[-300, 40], [-250, 34], [-200, 40]], step: 8, size: 1.2 },
        ['round', 3, 12, 300, 1.1, 0.8], ['posy', 45, 8, 140, 1, 0.8], ['sheep', 6, 8, 150, 1, 0.9], ['flat', 2, 12, 300, 1, 0.6], ['hay', 1, 20, 200, 1, 0.2]
      ]
    },
    {
      name: 'De Kam', at: [15, -120], shore: 'cliff', edge: 22, high: 26, rise: 50, rough: 1.3,
      dials: { palette: 'Highland', cliff: 'Basalt columns', height: 22, green: 0, stacks: 2, marks: 'cairn', tint: { grass: ['#8fa256', '#6f8a4c', '#b0a066'] } },
      things: [['crag', 5, 12, 400, 2.4, 0.85], ['tor', 3, 12, 400, 1.4, 0.4], ['rock', 9, 8, 400, 1.2, 0.3], ['heather', 60, 6, 400, 1.15, 0.8], ['pine', 7, 60, 400, 1.2, 0.8], ['slim', 2, 10, 60, 0.7, 0.5]]
    },
    {
      name: 'Walhaven', at: [40, 70], shore: 'beach', wide: 7, edge: 2.1, high: 15, rise: 70, rough: 0.5, reach: 35, land: [40, 72], hero: [-2, 38], roll: 0.6, bank: 0.4,
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Chapel', settle: 'Fishing', green: 0.15, market: 'On', marks: 'boathouse nets' },
      things: [
        { homes: 17, at: [64, 74], per: 6, gap: [8.1, 9.6] }, { homes: 6, at: [17, 74], per: 3, gap: [8.4, 9.6] }, { homes: 5, at: [110, 112], per: 3, gap: [8.6, 10] },
        { row: 'lamp', along: [[16, 86], [36, 77.5], [62, 78], [84, 90]], step: 13 },
        { boats: [[70, 104, 0.5], [82, 112, 0.8], [24, 104, 2.2], [14, 97, 1.9], [92, 118, 1.2]] },
        { row: 'round', along: [[-16, 52], [-22, 36], [-14, 22]], step: 7, size: 1.05 }, { row: 'tall', along: [[124, 150], [130, 128], [128, 108]], step: 6, size: 1.15 }, { row: 'wall', along: [[-14, 56], [8, 60], [16, 48]], step: 2.3 },
        ['round', 7, 8, 200, 1, 0.7], ['bush', 14, 8, 200, 1.1, 0.6], ['posy', 25, 6, 200, 1, 0.6]
      ]
    },
    {
      name: 'Donkerwoud', at: [270, -110], shore: 'cliff', edge: 13, high: 20, rise: 90, rough: 1.2,
      dials: { palette: 'Emerald', cliff: 'Layered strata', height: 13, green: 0.2, stacks: 1, marks: 'menhir', tint: { grass: ['#5a9455', '#477f4c', '#86ad62'] } },
      things: [['pine', 46, 6, 400, 1.4, 0.6], ['slim', 4, 8, 400, 1.2, 0.4], ['bush', 12, 5, 400, 1, 0.3], ['log', 3, 10, 400, 1, 0.2]]
    },
    {
      name: 'De Slikken', at: [265, 135], shore: 'beach', wide: 21, edge: 1.0, high: 1.9, rise: 60, kind: 'marsh', reach: 49, land: [215, 175],
      dials: { palette: 'Highland', tint: { grass: ['#a9ad5a', '#8a9a4c', '#c8b86c'], sand: '#c9bd98' }, dry: 0.7, green: 0, life: 'Inhabited', market: 'Off', marks: 'oldpier weir' },
      things: [['reed', 120, 0, 200, 1.15, 0.8], ['tuft', 60, 4, 200, 1, 0.5], ['wind', 2, 8, 200, 1, 0.7], { stilts: 5, at: [310, 190], out: 13 }, { stakes: 14, at: [352, 170] }, { boats: [[330, 186, 0.6], [292, 200, 1.4]] }]
    },
    {
      name: 'Lichtkaap', at: [500, 45], shore: 'cliff', edge: 16, high: 21, rise: 40, rough: 0.8, hero: [535, 66], tiers: [[535, 66, 17, 3]],
      dials: { palette: 'Emerald', cliff: 'Green ledges', height: 16, life: 'Inhabited', hero: 'Lighthouse', green: 0.1, market: 'Off', stacks: 0, marks: 'flagpole', tint: { grass: ['#6aa850', '#549048', '#a3bd66'] } },
      things: [['posy', 60, 5, 200, 1, 0.7], ['gorse', 16, 6, 200, 1, 0.8], ['tuft', 40, 4, 200, 1, 0.4], ['wind', 2, 6, 200, 1, 0.7],
        // (the gate: a rock the sea has bored through, off the point under the lighthouse)
        { set: 'stone gate1', at: [622, 118], size: [1.5, 1.35, 1.7], turn: 0.5, y: -0.4, cols: ['#8f8d84', '#7fa05a'], legs: [[-11, 0, 5], [11, 0, 5]], name: 'the gate' }]
    }
  ]
};
BIG.DeBoog = {
  x: -700, z: -1100, seed: 2419,
  title: 'De Boog', from: [120, 0, 1.57],
  look: '900 m across, nine parts round a bay that is open to the east. Look at: the harbour at the back of the bay, the autumn wood, the castle, the wreck on the southern tip.',
  coast: { spine: [[215, -335, 34], [120, -350, 62], [-30, -335, 92], [-190, -270, 112], [-310, -140, 128], [-350, 10, 135], [-310, 160, 126], [-190, 280, 104], [-40, 335, 78], [110, 345, 56], [240, 305, 34]], rough: 1.8, swell: 13 },
  hills: [[-400, -20, 34, 125], [-395, -130, 24, 110], [-385, 95, 20, 110]],
  parts: [
    {
      name: 'De Hoorn', at: [160, -350], shore: 'cliff', edge: 15, high: 17, rise: 40, rough: 1.7,
      dials: { palette: 'Rose & slate', cliff: 'Basalt columns', height: 15, green: 0, stacks: 4, marks: 'cairn hand' },
      things: [['crag', 7, 9, 300, 2, 0.6], ['tor', 4, 8, 300, 1.2, 0.3], ['heather', 60, 4, 300, 1.1, 0.8], ['rock', 9, 5, 300, 1, 0.3]]
    },
    {
      name: 'Herfstbos', at: [-50, -345], shore: 'cliff', edge: 10, high: 19, rise: 80, rough: 1.2,
      dials: { palette: 'Autumn', cliff: 'Fluted', height: 10, green: 0.3, marks: 'menhir crowtree' },
      things: [['round', 40, 6, 300, 1.25, 0.5], ['bush', 16, 5, 300, 1, 0.3], ['log', 3, 9, 300, 1, 0.2], ['posy', 20, 5, 300, 1, 0.8]]
    },
    {
      name: 'De Kruin', at: [-265, -270], shore: 'cliff', edge: 17, high: 27, rise: 80, rough: 1.2,
      dials: { palette: 'Autumn', cliff: 'Cut stone', height: 17, green: 0.1, stacks: 1, marks: 'beacon' },
      things: [['heather', 60, 5, 300, 1.1, 0.75], ['round', 9, 10, 300, 1.1, 0.7], ['tor', 4, 10, 300, 1.4, 0.3], ['slim', 5, 8, 300, 1.05, 0.5]]
    },
    {
      name: 'De Rugwand', at: [-435, -45], shore: 'cliff', edge: 30, high: 34, rise: 50, rough: 1.2,
      dials: { palette: 'Rose & slate', cliff: 'Layered strata', height: 30, green: 0, stacks: 2, marks: 'cairn cave' },
      things: [['crag', 9, 10, 300, 3, 0.7], ['tor', 5, 10, 300, 1.5, 0.4], ['wind', 3, 8, 300, 0.9, 0.5], ['heather', 40, 5, 300, 1.1, 0.7]]
    },
    {
      name: 'Binnenhaven', at: [-245, -30], shore: 'beach', wide: 10, edge: 2.0, high: 22, rise: 120, rough: 0.5, reach: 38, land: [-215, -20], hero: [-282, -82],
      dials: { palette: 'Ochre & teal', life: 'Inhabited', hero: 'Observatory', settle: 'Fishing', green: 0.2, market: 'On', marks: 'boathouse nets' },
      things: [{ homes: 14, at: [-236, 14] }, { homes: 5, at: [-238, -72] }, ['flat', 10, 12, 300, 1, 0.5], ['posy', 25, 6, 200, 1, 0.6], ['bloom', 8, 8, 200, 1, 0.4]]
    },
    {
      name: 'De Terrassen', at: [-275, 135], shore: 'beach', wide: 9, edge: 2, high: 22, rise: 110, rough: 0.6, reach: 38, tiers: [[-300, 120, 38, 3], [-312, 122, 25, 3]],
      dials: { palette: 'Ochre & teal', life: 'Inhabited', hero: 'None', settle: 'Orchard', green: 0.1, market: 'Off', marks: 'hives orchard' },
      things: [{ fields: 8, at: [-252, 104], across: 4, turn: -0.5 }, { homes: 3, at: [-215, 165] }, ['flat', 26, 12, 300, 1, 0.55], ['posy', 30, 6, 200, 1, 0.6]]
    },
    {
      name: 'Oud Slot', at: [-205, 300], shore: 'cliff', edge: 13, high: 18, rise: 60, rough: 0.7,
      dials: { palette: 'Highland', cliff: 'Green ledges', height: 13, life: 'Wild', green: 0.2, stacks: 1, marks: 'graves' },
      things: [
        { set: 'castle keep', at: [-196, 330], size: 1.2, cols: ['#a8a49a', '#6a5a50', '#8a3a2e'], r: 12, name: 'the old keep', sink: 0.8 },
        { set: 'castle tower', at: [-168, 344], size: 1.15, cols: ['#a8a49a', '#6a5a50', '#8a3a2e'], r: 6, sink: 0.8 }, { set: 'castle tower', at: [-228, 340], size: 1, cols: ['#a09c92', '#6a5a50', '#8a3a2e'], r: 6, sink: 1 },
        { set: 'castle wall', at: [-182, 341], turn: 0.35, size: 0.9, cols: ['#a8a49a', '#6a5a50', '#8a3a2e'], r: 6, sink: 1.2 }, { set: 'castle wall', at: [-213, 339], turn: -0.1, size: 0.9, cols: ['#a09c92', '#6a5a50', '#8a3a2e'], r: 6, sink: 1.2 },
        ['tor', 2, 8, 200, 1, 0.3], ['wind', 3, 8, 200, 1, 0.4], ['bush', 14, 6, 200, 1, 0.5], ['sheep', 6, 10, 200, 1, 0.9]
      ]
    },
    {
      name: 'Zuiderweide', at: [-15, 335], shore: 'beach', wide: 14, edge: 1.7, high: 8, rise: 60, rough: 1.3,
      dials: { palette: 'Meadow', green: 0.2, marks: 'fold rowboat' },
      things: [['posy', 55, 5, 200, 1, 0.8], ['sheep', 9, 10, 200, 1, 0.9], ['gorse', 16, 6, 200, 1, 0.7], ['round', 4, 9, 200, 1, 0.6]]
    },
    {
      name: 'Palmstrand', at: [165, 335], shore: 'beach', wide: 22, edge: 1.7, high: 3.4, rise: 40, rough: 0.7,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#a8bf5a', '#8fae4e', '#d8cf8a'], sand: '#f6e4b4' }, dry: 0.5, green: 0.05, marks: 'canoe pyre' },
      things: [['palm', 24, 3, 200, 1.05, 0.6], ['tuft', 60, 3, 200, 1, 0.6], ['bloom', 6, 6, 200, 0.9, 0.5], { set: 'won wreck', at: [244, 350], size: 0.42, turn: 0.7, y: -0.4, cols: ['#8a6a4a', '#8a6a4a', '#8a3a2e'], solid: 11, lift: [3.4, 0.12] }]
    }
  ]
};
BIG.Zandrug = {
  x: 0, z: -1100, seed: 5108,
  title: 'Zandrug', from: [70, 300, 0.1],
  look: '1.5 km, long and low, nine parts; there is something to steer for on every stretch. Look at: the galleon on the north beach, the drowned church off the mud, the row of mills, the red cliff.',
  coast: { spine: [[-725, 40, 45], [-590, 10, 92], [-370, -20, 140], [-90, 0, 160], [180, 10, 168], [420, -10, 148], [610, -40, 108], [745, -65, 58]], bites: [[80, 290, 80], [70, 190, 62], [60, 140, 40]], rough: 1.6, swell: 19 },
  hills: [[650, -45, 11, 110], [-90, -70, 9, 100]],
  parts: [
    {
      name: 'De Punt', at: [-650, 25], shore: 'beach', wide: 24, edge: 1.3, high: 2, rise: 40, rough: 0.6,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#e6d9a8', '#eee2b8', '#c9c486'], sand: '#f3e4b8' }, dry: 1, green: 0, marks: 'bones anchor' },
      things: [['tuft', 80, 3, 200, 1.1, 0.85], { stilts: 7, at: [-640, 95], out: 13 }, { stakes: 12, at: [-735, 80] }]
    },
    {
      name: 'Wrakduin', at: [-385, -100], shore: 'beach', wide: 24, edge: 1.7, high: 6, rise: 50, kind: 'dunes', rough: 1.5,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#d8cf8a', '#e6d9a4', '#b9bf66'], sand: '#f0dfae' }, dry: 0.9, green: 0, marks: 'pyre rowboat' },
      things: [
        { set: 'galleon hull', at: [-392, -186], size: 1.35, turn: 1.9, y: -0.2, cols: ['#7a5a3a'], solid: 13, lift: [2.1, 0.07], name: 'the stranded galleon' }, { set: 'galleon rig', at: [-392, -186], size: 1.1, turn: 1.9, y: 1.5, cols: ['#7a5a3a'], r: 2, lift: [2.1, 0.07] },
        ['tuft', 150, 4, 300, 1.25, 0.7], ['gorse', 6, 14, 300, 0.9, 0.6]
      ]
    },
    {
      name: 'Kerkeslik', at: [-370, 90], shore: 'beach', wide: 20, edge: 0.95, high: 1.6, rise: 60, kind: 'marsh', reach: 50,
      dials: { palette: 'Highland', tint: { grass: ['#a9a85a', '#8f9a50', '#c4b872'], sand: '#c9bd98' }, dry: 0.7, green: 0, marks: 'weir oldpier' },
      things: [
        // (a village the sea took: its church tower and two roofs still stand out of the water)
        { set: 'sunk tfoot4', at: [-395, 222], turn: 0.3, y: -3.5, size: 1, cols: ['#b8a68c'], solid: 5.5, name: 'the drowned church' }, { set: 'sunk tfloor4a', at: [-395, 222], turn: 0.3, y: 5.6, size: 1, cols: ['#c4b296'], r: 1 }, { set: 'sunk tbelfry4', at: [-395, 222], turn: 0.3, y: 10.4, size: 1, cols: ['#c4b296'], r: 1 }, { set: 'sunk ttop slate', at: [-395, 222], turn: 0.3, y: 19.2, size: 1, cols: ['#4a6a78'], r: 1 },
        { set: 'sunk house1', at: [-350, 216], turn: 0.9, y: -3.6, size: 1, cols: ['#b8a68c', '#8a7f70', '#7a4a3a'], solid: 5 }, { set: 'sunk house1', at: [-430, 214], turn: -0.7, y: -4.2, size: 1, cols: ['#a89a84', '#8a7f70', '#4a6a78'], solid: 5 },
        ['reed', 100, 0, 300, 1.1, 0.75], ['tuft', 40, 4, 200, 1, 0.5], { stakes: 12, at: [-290, 176] }
      ]
    },
    {
      name: 'Dennenrand', at: [-95, -95], shore: 'beach', wide: 16, edge: 1.8, high: 11, rise: 70, rough: 1.5, hero: [-120, -112],
      dials: { palette: 'Highland', hero: 'Whale bones', green: 0.1, dry: 0.5, marks: 'camp' },
      things: [['pine', 36, 16, 300, 1.25, 0.45], ['wind', 7, 6, 24, 0.95, 0.4], ['tuft', 50, 4, 60, 1.1, 0.5], ['log', 2, 14, 300, 1, 0.2]]
    },
    {
      name: 'Zandrugdorp', at: [40, 70], shore: 'beach', wide: 8, edge: 2.2, high: 6, rise: 70, rough: 0.5, reach: 35, land: [58, 90], hero: [5, 58],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Chapel', settle: 'Fishing', green: 0.15, market: 'On', marks: 'boathouse nets' },
      things: [{ homes: 16, at: [82, 76] }, { homes: 5, at: [138, 112] }, ['round', 6, 8, 200, 0.95, 0.4], ['posy', 25, 6, 200, 1, 0.6]]
    },
    {
      name: 'De Hei', at: [205, -95], shore: 'beach', wide: 10, edge: 1.8, high: 9, rise: 80, rough: 1.4, hero: [195, -78],
      dials: { palette: 'Rose & slate', tint: { grass: ['#a88a9a', '#8f7a72', '#b0a070'] }, hero: 'Stone circle', green: 0.05, marks: 'menhir' },
      things: [['heather', 170, 5, 300, 1.25, 0.85], ['sheep', 9, 10, 300, 1, 0.9], ['rock', 5, 6, 300, 1, 0.4], ['slim', 3, 12, 300, 0.85, 0.4]]
    },
    {
      name: 'Molenmeed', at: [320, 90], shore: 'beach', wide: 12, edge: 1.7, high: 5, rise: 110, rough: 0.9, hero: [268, 108], land: [335, 165],
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Windmill', settle: 'Farm', green: 0.2, market: 'Off', marks: 'fold' },
      things: [{ mills: [[322, 112], [376, 104], [428, 90]] }, { fields: 9, at: [345, 30], across: 5, turn: -0.12 }, { homes: 3, at: [300, 135] }, ['sheep', 6, 12, 200, 1, 0.9], ['posy', 45, 8, 200, 1, 0.8]]
    },
    {
      name: 'Bakenduin', at: [455, -100], shore: 'beach', wide: 20, edge: 1.7, high: 8, rise: 50, kind: 'dunes', rough: 1.2, tiers: [[462, -96, 13, 5]],
      dials: { palette: 'Ochre & teal', tint: { grass: ['#a9bf66', '#93ab58', '#d8cf8a'], sand: '#f0dfae' }, dry: 0.5, green: 0.05, marks: 'pots' },
      things: [{ set: 'great lamphouse', at: [462, -96], size: 0.8, cols: ['#a49a8a', '#6a5a50', '#8a3a2e'], r: 7, sink: 0.4, name: 'the old beacon', lift: [1.35, 0.03] }, ['bloom', 30, 8, 300, 1, 0.7], ['tuft', 90, 4, 300, 1.15, 0.6], ['gorse', 12, 10, 300, 1, 0.6]]
    },
    {
      name: 'Rood Klif', at: [665, -45], shore: 'cliff', edge: 17, high: 23, rise: 50, rough: 1.1, hero: [650, -40],
      dials: { palette: 'Ochre & teal', tint: { rock: ['#c9704a', '#a8553a', '#7c3f2e'] }, cliff: 'Fluted', height: 17, life: 'Abandoned', hero: 'Ruined tower', green: 0.1, stacks: 3, market: 'Off', marks: 'cave' },
      things: [['wind', 4, 7, 300, 1, 0.5], ['tor', 3, 8, 300, 1.2, 0.3], ['gorse', 16, 5, 300, 1, 0.7], ['tuft', 40, 4, 300, 1, 0.5]]
    }
  ]
};
