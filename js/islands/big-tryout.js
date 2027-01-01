// =====================================================================
//  LARGE ISLANDS (TRYOUT): each a coast and a list of parts. How to read and write one: islands/island-parts.js.
//  Metres from the middle of the island; x east, z south. Not in the game's world: this file is only fetched when DEV > "Shapes (tryout)" asks for it (play/shapes-dev.js).
// =====================================================================
BIG.Walland = {
  x: 0, z: -1000, seed: 733,
  title: 'Walland', from: [60, 260, 0.1],
  next: 80, // (its capes and hills are seen across the bays: a part stays in full to 80 m, also when another is nearer)
  look: '1.2 km long, eight parts: dunes, a high wall, meadows, a rocky comb, a village in a bay, a dark wood, mud flats, a lighthouse cape. Two landings.',
  edges: 1, // (the same thin line along the edges of every rock, near and far: LAND.edge, render/land.js)
  coast: { spine: [[-520, 30, 70], [-400, 10, 120], [-220, 0, 185], [0, -20, 165], [230, 0, 190], [430, 20, 120], [545, 50, 62]], bites: [[60, 290, 70], [50, 165, 62], [45, 118, 46]], rough: 1.6, swell: 16 },
  // (it has a tide: play/walland-tide.js. And a nook in the high cliff, open to the sea at low water: play/walland-cove.js)
  tide: 1,
  nook: [[-178.5, -204.6], [-178, -198], [-174.5, -188], [-168.5, -178], [-163.5, -169], [-163.5, -160], [-160, -150], [-152, -144], [-143, -143.5], [-134, -147], [-128.5, -155], [-128.5, -165], [-133, -173.5], [-138, -179], [-144, -183.5], [-150.5, -190], [-156.5, -197], [-160, -204.4]],
  deep: [[-169.5, -208, 7, 3], [-169, -198, 6, 3], [-164.5, -186, 6, 3], [-157, -176, 8, 3], [-146, -161, 13.5, 3], [-149.5, -147.5, 6, 3], [45, 113, 12], [47, 126, 12]],
  // (the last two: the knoll the church stands on, and the wooded back of the arm that closes the bay)
  hills: [[-30, -100, 30, 135], [85, -85, 20, 105], [-130, -50, 13, 110], [500, 45, 8, 70], [0, 36, 5.5, 52, 0], [128, 138, 7, 44, 0], [-150, 62, 7, 75], [-300, 62, 6, 70], [-268, 122, 7, 52, 0.1], [-128, 118, 6, 48, 0.1], [-440, 96, 5, 60, 0.2]],
  // (the long basalt wall is broken: two peaks with a notch between them where a stream comes down, a third peak at its east end; and the low cliff of the wood has a head of its own)
  rims: [[-34, -184, 46, 10], [6, -160, 24, -13, 0.3], [50, -172, 34, 7], [102, -192, 40, 11], [134, -202, 22, -6], [262, -184, 50, 8], [330, -136, 34, -4]],
  stains: [[-48, -183, 15, 'white', 2, 17], [84, -178, 11, 'white', 2, 14], [-22, -168, 7, 'rust', 3, 22], [34, -169, 9, 'rust', 1, 16], [112, -192, 12, 'rust', 4, 24], [6, -160, 9, 'wet', 0, 40], [60, -171, 10, 'moss', 1, 14], [140, -203, 14, 'moss', 1, 15], [180, -209, 12, 'rust', 1, 12], [-100, -181, 14, 'white', 2, 15], [-76, -182, 7, 'rust', 2, 20], [-232, -181, 17, 'white', 2, 19], [-272, -158, 10, 'wet', 0, 40], [-300, -139, 12, 'rust', 1, 16], [-340, -119, 12, 'moss', 1, 14], [262, -182, 12, 'white', 2, 10], [300, -168, 12, 'rust', 1, 12], [400, -112, 12, 'moss', 1, 12], [352, -122, 7, 'wet', 0, 40]],
  // (from the jetty through the village up to the church; along the front to the houses on the arm; over the meadow to the mill)
  ways: [[[42, 88], [40, 70], [31, 60], [16, 55], [4, 48]], [[40, 70], [64, 66], [90, 72], [108, 96], [114, 124]], [[4, 48], [-40, 62], [-100, 88], [-160, 84], [-208, 102]], [[214, 172], [230, 120], [262, 70], [330, 40], [430, 46], [505, 52]]],
  parts: [
    {
      name: 'De Duinen', pin: { canoe: [-521, 32] }, at: [-470, 30], shore: 'beach', wide: 17, edge: 1.7, high: 4.6, rise: 45, kind: 'dunes', rough: 1.3, crest: 13.5, net: 4.6,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#cfca7e', '#e6d9a4', '#a9b660'], sand: '#f0dfae' }, dry: 0.9, green: 0.05, marks: 'bones pyre canoe' },
      things: [['tuft', 110, 5, 200, 1.5, 0.9], ['gorse', 12, 10, 200, 1, 0.7], ['wind', 1.6, 25, 200, 0.9, 0.6]]
    },
    {
      name: 'De Hoge Wand', at: [-240, -130], shore: 'cliff', edge: 27, high: 31, rise: 60, rough: 1.1,
      dials: { palette: 'Highland', cliff: 'Cut stone', height: 27, green: 0.1, stacks: 3, marks: 'cairn' },
      things: [['heather', 55, 5, 300, 1.15, 0.85], ['tor', 1.6, 12, 300, 1.1, 0.3], ['wind', 1.6, 4, 300, 1, 0.6], ['rock', 4, 6, 300, 0.9, 0.3], ['sheep', 3, 10, 200, 1, 0.9], { homes: 1, at: [-214, -172] },
        // (the mouth of the nook: an arch too low for a mast at high water, and the cliff closed over it. Its back is the same wall seen from inside)
        { set: 'stone gate1', at: [-169.3, -199.5], y: 0, turn: -3.19, size: [1.55, 1.2, 1.35], cols: ['#4c4f55', '#7d8088', '#6f8a4c'], r: 0 },
        { set: 'cliff block1', at: [-159.8, -202.3], y: 10.3, turn: -3.25, size: [0.99, 1.01, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-165.4, -202.3], y: 10.6, turn: -3.14, size: [1.01, 1.11, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-171.0, -202.2], y: 10.2, turn: -3.26, size: [1.01, 1.03, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-176.6, -202.4], y: 10.6, turn: -3.14, size: [1.00, 1.10, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-162.6, -202.3], y: 14.5, turn: -3.13, size: [1.09, 1.08, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-168.2, -201.8], y: 14.5, turn: -3.19, size: [1.00, 1.07, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-173.8, -202.0], y: 14.7, turn: -3.12, size: [1.05, 1.01, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-179.4, -201.5], y: 14.4, turn: -3.12, size: [1.08, 1.11, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-159.8, -202.7], y: 18.5, turn: -3.20, size: [1.00, 1.05, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-165.4, -202.2], y: 18.1, turn: -3.27, size: [1.06, 1.10, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-171.0, -201.9], y: 18.4, turn: -3.22, size: [1.10, 1.06, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-176.6, -201.5], y: 18.2, turn: -3.17, size: [1.01, 1.05, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-162.6, -202.4], y: 22.3, turn: -3.18, size: [1.09, 1.09, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-168.2, -201.8], y: 22.2, turn: -3.14, size: [1.05, 1.01, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-173.8, -201.7], y: 22.2, turn: -3.20, size: [0.99, 1.04, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-179.4, -201.9], y: 22.7, turn: -3.15, size: [1.10, 1.11, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-159.6, -197.2], y: 10.7, turn: 0.00, size: [1.03, 1.03, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-165.1, -195.9], y: 10.6, turn: -0.09, size: [1.00, 1.07, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-170.7, -196.2], y: 10.3, turn: 0.03, size: [1.02, 1.02, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-176.4, -196.4], y: 10.2, turn: 0.00, size: [1.02, 1.01, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-162.4, -196.8], y: 14.7, turn: -0.06, size: [1.00, 1.01, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-168.0, -196.8], y: 14.2, turn: -0.02, size: [1.00, 1.01, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-173.6, -196.5], y: 14.2, turn: 0.04, size: [0.99, 1.06, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-179.1, -195.7], y: 14.3, turn: 0.04, size: [1.04, 1.09, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-159.6, -197.0], y: 18.1, turn: -0.06, size: [1.01, 1.05, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-165.1, -195.9], y: 18.4, turn: -0.13, size: [1.01, 1.10, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-170.8, -196.4], y: 18.2, turn: 0.02, size: [1.00, 1.02, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-176.4, -196.4], y: 18.4, turn: 0.04, size: [1.03, 1.11, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block1', at: [-162.3, -196.1], y: 22.6, turn: -0.00, size: [1.04, 1.08, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block2', at: [-168.0, -196.7], y: 22.6, turn: 0.02, size: [1.09, 1.03, 1.7], cols: ['rock', 'grass'], r: 0 },
        { set: 'cliff block3', at: [-173.5, -196.2], y: 22.6, turn: -0.02, size: [1.08, 1.08, 1.7], cols: ['rock', 'grass'], r: 0 }, { set: 'cliff block4', at: [-179.1, -195.7], y: 22.5, turn: -0.09, size: [1.09, 1.08, 1.7], cols: ['rock', 'grass'], r: 0 }]
    },
    {
      name: 'Zuidermeed', at: [-225, 125], shore: 'beach', wide: 11, edge: 1.7, high: 9, rise: 110, rough: 1.2, hero: [-212, 108], roll: 3.4, bank: 4,
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Windmill', settle: 'Farm', green: 0.3, market: 'Off', marks: 'fold rowboat orchard' },
      things: [
        { fields: 6, at: [-262, 92], across: 3, turn: 0.12 }, { fields: 4, at: [-152, 104], across: 2, turn: -0.2 }, { homes: 3, at: [-236, 128], per: 3, gap: [9, 10] },
        { row: 'bush', along: [[-330, 118], [-290, 130], [-262, 134]], step: 2.6, size: 1.5 }, { row: 'round', along: [[-198, 128], [-168, 134], [-130, 128]], step: 9, size: 1.05 }, { row: 'bush', along: [[-120, 124], [-104, 96], [-98, 60]], step: 2.8, size: 1.5 },
        // (at the water: a boathouse with its nets and boats, an old group of trees, a cottage by itself)
        { set: 'mark boathouse', at: [-168, 157], y: 0.5, size: 1, cols: ['#4f7f92', '#6a4a34', '#8a6744'], r: 5 }, { set: 'mark nets', at: [-184, 152], y: 1.6, size: 1.1, cols: ['#8a6744', '#c9b48a', '#8a3a2e'], r: 3 }, { boats: [[-156, 160, 0.4], [-196, 158, 2.6]] }, { homes: 1, at: [-292, 142] }, { row: 'round', along: [[-258, 154], [-240, 156]], step: 6, size: 1.35 }, { row: 'tall', along: [[-110, 144], [-98, 142]], step: 6, size: 1.3 },
        { row: 'wall', along: [[-196, 140], [-160, 146], [-118, 138]], step: 2.3 }, { row: 'tall', along: [[-300, 40], [-250, 34], [-200, 40]], step: 8, size: 1.2 },
        ['round', 3, 12, 300, 1.1, 0.8], ['posy', 45, 8, 140, 1, 0.8], ['sheep', 6, 8, 150, 1, 0.9], ['flat', 2, 12, 300, 1, 0.6], ['hay', 1, 20, 200, 1, 0.2]
      ]
    },
    {
      // (its second sea stack leans against the cliff: free of it, twenty metres out, it was a trap for whoever sails close under the land)
      name: 'De Kam', stackAt: { 1: [61, -172] }, at: [15, -120], shore: 'cliff', edge: 22, high: 26, rise: 50, rough: 1.3,
      dials: { palette: 'Highland', cliff: 'Basalt columns', height: 22, green: 0, stacks: 2, marks: 'cairn', tint: { grass: ['#8fa256', '#6f8a4c', '#b0a066'] } },
      things: [['crag', 5, 12, 400, 2.4, 0.85], ['tor', 3, 12, 400, 1.4, 0.4], ['rock', 9, 8, 400, 1.2, 0.3], ['heather', 60, 6, 400, 1.15, 0.8], ['pine', 7, 60, 400, 1.2, 0.8], ['slim', 2, 10, 60, 0.7, 0.5]]
    },
    {
      name: 'Walhaven', pin: { boathouse: [53, 89] }, at: [40, 70], shore: 'beach', wide: 7, edge: 2.1, high: 15, rise: 70, rough: 0.5, reach: 35, land: [40, 72], hero: [-2, 38], roll: 0.6, bank: 0.4,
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
      things: [['pine', 35, 6, 400, 1.5, 0.65], ['slim', 3, 8, 400, 1.2, 0.4], ['bush', 12, 5, 400, 1, 0.3], ['log', 3, 10, 400, 1, 0.2]]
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
        // (what the sea has left of the point: three stacks, each lower than the last. Between the first and the point there is room to sail through)
        { set: 'stone stack1', at: [664, 88], size: [1, 1.05, 1], turn: 0.5, y: -0.4, cols: ['#5c5a55', '#8f8d84', '#6aa850'], solid: 7, name: 'the three brothers' }, { set: 'stone needle1', at: [688, 100], size: [0.72, 0.72, 0.72], turn: 2, y: -0.3, cols: ['#5c5a55', '#95928a', '#6aa850'], solid: 5 }, { set: 'stone stack2', at: [708, 108], size: [0.6, 0.45, 0.6], turn: 1, y: -0.3, cols: ['#565450', '#86847c', '#7f9a58'], solid: 4.5 }]
    }
  ]
};
BIG.DeBoog = {
  x: -700, z: -1100, seed: 2419,
  title: 'De Boog', from: [120, 0, 1.57],
  look: '900 m across, nine parts round a bay that is open to the east. Look at: the harbour at the back of the bay, the autumn wood, the castle, the wreck on the southern tip.',
  edges: 1, // (the same thin line along the edges of every rock, near and far: LAND.edge, render/land.js)
  coast: { spine: [[215, -335, 34], [120, -350, 62], [-30, -335, 92], [-190, -270, 112], [-310, -140, 128], [-350, 10, 135], [-310, 160, 126], [-190, 280, 104], [-40, 335, 78], [110, 345, 56], [240, 305, 34]], rough: 1.8, swell: 13 },
  // (the last three: the knoll of the observatory, the castle's own height, the stones on the pasture)
  hills: [[-400, -20, 36, 125], [-395, -130, 26, 110], [-385, 95, 22, 110], [-262, -56, 7, 44, 0], [-196, 322, 4, 60, 0], [-22, 356, 7, 62, 0.2]],
  ways: [[[-198, -18], [-214, -20], [-228, -34], [-244, -44], [-256, -50]], [[-214, -20], [-216, 14], [-224, 60], [-210, 118], [-190, 160], [-190, 230], [-196, 312]], [[-190, 240], [-110, 292], [-40, 330]]],
  parts: [
    {
      name: 'De Hoorn', at: [160, -350], shore: 'cliff', edge: 15, high: 18, rise: 40, rough: 1.25,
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
      name: 'Binnenhaven', pin: { nets: [-157, -137] }, at: [-245, -30], shore: 'beach', wide: 8, edge: 2.0, high: 22, rise: 90, rough: 0.5, reach: 38, land: [-215, -20], hero: [-262, -56], roll: 0.8, bank: 0.4,
      dials: { palette: 'Ochre & teal', life: 'Inhabited', hero: 'Observatory', settle: 'Fishing', green: 0.2, market: 'On', marks: 'boathouse nets' },
      things: [
        { homes: 17, at: [-211, 22], per: 6, gap: [8.2, 9.6] }, { homes: 6, at: [-205, -56], per: 3, gap: [8.4, 9.6] }, { row: 'lamp', along: [[-199, -52], [-203, -20], [-202, 14], [-203, 46]], step: 14 },
        { boats: [[-184, -32, 0.4], [-182, 4, 1.4], [-186, 20, 0.2], [-180, -58, 2.4]] }, { row: 'tall', along: [[-268, -34], [-280, -46], [-282, -62]], step: 6, size: 1.1 }, { row: 'wall', along: [[-236, 66], [-262, 60], [-284, 44]], step: 2.3 },
        ['flat', 7, 14, 300, 1.05, 0.7], ['posy', 25, 6, 200, 1, 0.6], ['bloom', 9, 8, 200, 1, 0.6]
      ]
    },
    {
      name: 'De Terrassen', at: [-275, 135], shore: 'beach', wide: 9, edge: 2, high: 25, rise: 95, rough: 0.6, reach: 38, steps: 3.4, roll: 1.4,
      dials: { palette: 'Ochre & teal', life: 'Inhabited', hero: 'None', settle: 'Orchard', green: 0.1, market: 'Off', marks: 'hives orchard' },
      things: [{ homes: 5, at: [-196, 132], per: 3, gap: [9, 10] }, { homes: 1, at: [-262, 108] }, { row: 'tall', along: [[-206, 96], [-226, 92], [-250, 88]], step: 6, size: 1.1 }, ['flat', 24, 12, 300, 1, 0.45], ['posy', 30, 6, 200, 1, 0.6], ['bush', 10, 8, 300, 1, 0.5]]
    },
    {
      name: 'Oud Slot', at: [-205, 300], shore: 'cliff', edge: 13, high: 18, rise: 60, rough: 0.7,
      dials: { palette: 'Highland', cliff: 'Green ledges', height: 13, life: 'Wild', green: 0.2, stacks: 1, marks: 'graves' },
      things: [
        // (one castle: the keep in the middle, its curtain wall round the edge of the height, a tower at each end, the gate to the land)
        { set: 'castle keep', at: [-196, 326], size: 1.3, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 10, name: 'the old keep', sink: 0.8, turn: 0 },
        { set: 'castle wall', at: [-206, 343], turn: 0.06, size: 1, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1.2 }, { set: 'castle wall', at: [-186, 343], turn: -0.06, size: 1, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1.2 }, { set: 'castle wall', at: [-196, 344], turn: 0, size: 1, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1.2 },
        { set: 'castle tower', at: [-213, 341], size: 1.1, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1, turn: 0 }, { set: 'castle tower', at: [-179, 341], size: 1.25, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1, turn: 0 },
        { set: 'castle wall', at: [-214, 332], turn: 1.57, size: 1, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1.2 }, { set: 'castle wall', at: [-178, 332], turn: -1.57, size: 1, cols: ['#b0aa9e', '#6a5a50', '#8a3a2e'], r: 5, sink: 1.2 }, { set: 'castle hall', at: [-183, 322], turn: 0, size: 1.1, cols: ['#b0aa9e', '#6a4a40', '#8a3a2e'], r: 6, sink: 0.6 },
        ['tor', 2, 8, 200, 1, 0.3], ['wind', 3, 8, 200, 1, 0.4], ['bush', 14, 6, 200, 1, 0.5], ['sheep', 6, 10, 200, 1, 0.9]
      ]
    },
    {
      name: 'Zuiderweide', at: [-15, 335], shore: 'beach', wide: 12, edge: 1.7, high: 8, rise: 60, rough: 1.3, roll: 3.4, bank: 2.6, hero: [-22, 356],
      dials: { palette: 'Meadow', hero: 'Stone circle', green: 0.2, marks: 'fold rowboat' },
      things: [
        { row: 'bush', along: [[-104, 352], [-70, 344], [-58, 372], [-52, 394]], step: 2.8, size: 1.5 }, { row: 'round', along: [[24, 384], [52, 372], [84, 368]], step: 9, size: 1.1 }, { row: 'wall', along: [[10, 398], [16, 370], [40, 352], [80, 344]], step: 2.3 },
        ['posy', 55, 5, 200, 1, 0.8], ['sheep', 10, 8, 200, 1, 0.9], ['gorse', 18, 6, 200, 1.05, 0.8], ['round', 4, 9, 200, 1.1, 0.8]
      ]
    },
    {
      name: 'Palmstrand', at: [165, 335], shore: 'beach', wide: 20, edge: 1.7, high: 3.4, rise: 40, rough: 0.7,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#a8bf5a', '#8fae4e', '#d8cf8a'], sand: '#f6e4b4' }, dry: 0.5, green: 0.05, marks: 'canoe pyre' },
      things: [['palm', 24, 3, 200, 1.05, 0.6], ['tuft', 60, 3, 200, 1, 0.6], ['bloom', 6, 6, 200, 0.9, 0.5], { set: 'won wreck', at: [244, 350], size: 0.42, turn: 0.7, y: -0.4, cols: ['#8a6a4a', '#8a6a4a', '#8a3a2e'], solid: 11, lift: [3.4, 0.12] }]
    }
  ]
};
BIG.Zandrug = {
  x: 0, z: -1100, seed: 5108,
  title: 'Zandrug', from: [70, 300, 0.1],
  look: '1.5 km, long and low, nine parts; there is something to steer for on every stretch. Look at: the galleon on the north beach, the drowned church off the mud, the row of mills, the red cliff.',
  edges: 1, // (the same thin line along the edges of every rock, near and far: LAND.edge, render/land.js)
  coast: { spine: [[-725, 40, 45], [-590, 10, 92], [-370, -20, 140], [-90, 0, 160], [180, 10, 168], [420, -10, 148], [610, -40, 108], [745, -65, 58]], bites: [[80, 290, 80], [70, 190, 62], [60, 140, 40]], rough: 1.6, swell: 19 },
  hills: [[650, -45, 14, 110], [-110, -60, 19, 125], [-395, -40, 13, 120], [200, -55, 13, 120], [450, -55, 14, 110], [345, 122, 3.5, 80, 0], [196, -78, 5, 50, 0]],
  ways: [[[60, 108], [58, 92], [52, 84]], [[58, 92], [96, 88], [124, 112], [180, 124], [262, 116], [345, 118], [440, 112]], [[58, 92], [20, 96], [2, 118]], [[345, 118], [420, 40], [520, 0], [640, -34]]],
  parts: [
    {
      name: 'De Punt', at: [-650, 25], shore: 'beach', wide: 20, edge: 1.3, high: 2, rise: 40, rough: 0.6,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#e6d9a8', '#eee2b8', '#c9c486'], sand: '#f3e4b8' }, dry: 1, green: 0, marks: 'bones anchor' },
      things: [['tuft', 80, 3, 200, 1.1, 0.85], { stilts: 7, at: [-640, 95], out: 13 }, { stakes: 12, at: [-735, 80] }]
    },
    {
      name: 'Wrakduin', at: [-385, -100], shore: 'beach', wide: 20, edge: 1.7, high: 6, rise: 50, kind: 'dunes', rough: 1.5,
      dials: { palette: 'Ochre & teal', tint: { grass: ['#d8cf8a', '#e6d9a4', '#b9bf66'], sand: '#f0dfae' }, dry: 0.9, green: 0, marks: 'pyre rowboat' },
      things: [
        // (hull and rig are one model in two pieces: the same place, size and turn for both, and one list to the sand. Her sails, with the skull, stay with the Black Galleon of the Murk)
        { set: 'galleon hull', at: [-392, -183], size: 1.35, turn: 1.9, y: -0.5, lean: [0.13, 1.25], cols: ['#7a5a3a'], solid: 14, lift: [2.1, 0.07], name: 'the stranded galleon' }, { set: 'galleon rig', at: [-392, -183], size: 1.35, turn: 1.9, y: -0.5, lean: [0.13, 1.25], cols: ['#7a5a3a'], r: 2, lift: [2.1, 0.07] },
        ['tuft', 200, 4, 300, 1.45, 0.75], ['gorse', 9, 14, 300, 1, 0.7], ['wind', 1.6, 20, 300, 0.95, 0.7]
      ]
    },
    {
      name: 'Kerkeslik', at: [-370, 90], shore: 'beach', wide: 20, edge: 0.95, high: 1.6, rise: 60, kind: 'marsh', reach: 50,
      dials: { palette: 'Highland', tint: { grass: ['#a9a85a', '#8f9a50', '#c4b872'], sand: '#c9bd98' }, dry: 0.7, green: 0, marks: 'weir oldpier' },
      things: [
        // (a village the sea took: its church tower and two roofs still stand out of the water)
        { set: 'sunk tfoot4', at: [-395, 214], turn: 0.3, y: -0.6, lean: [0.085, 2.6], size: 1.15, cols: ['#b0a086'], solid: 5.5, name: 'the drowned church' }, { set: 'sunk tfloor4a', at: [-395, 214], turn: 0.3, y: 1.4, lean: [0.085, 2.6], size: 1.15, cols: ['#c4b296'], r: 1 }, { set: 'sunk tfloor4b', at: [-395, 214], turn: 0.3, y: 5.7, lean: [0.085, 2.6], size: 1.15, cols: ['#cbbb9e'], r: 1 },
        { set: 'sunk tbelfry4', at: [-395, 214], turn: 0.3, y: 10, lean: [0.085, 2.6], size: 1.15, cols: ['#c4b296'], r: 1 }, { set: 'sunk ttop slate', at: [-395, 214], turn: 0.3, y: 18.1, lean: [0.085, 2.6], size: 1.15, cols: ['#50707e'], r: 1 },
        // (what is left of the nave behind it, and the roofs of the houses round the church)
        { set: 'sunk arcade', at: [-388.5, 208], turn: 0.3, y: -3.2, size: 1.1, cols: ['#bfae92'], solid: 4 }, { set: 'sunk arcade', at: [-383, 206.3], turn: 0.3, y: -5.4, size: 1.1, cols: ['#b3a288'], solid: 4 },
        { set: 'sunk house1', at: [-362, 204], turn: 0.9, y: -3.3, size: 1.1, lean: [0.1, 0.6], cols: ['#b8a68c', '#8a7f70', '#8f4a38'], solid: 5 }, { set: 'sunk house3', at: [-424, 206], turn: -0.7, y: -4.6, size: 1.1, lean: [0.07, 3], cols: ['#a89a84', '#8a7f70', '#4a6a78'], solid: 5 }, { set: 'sunk house1', at: [-346, 220], turn: 2.1, y: -5, size: 1.1, cols: ['#b8a68c', '#8a7f70', '#a8623e'], solid: 5 },
        { set: 'sunk fallen2', at: [-404, 224], y: -0.2, turn: 0.4, size: 1.8, cols: ['#a89a84'], solid: 2.5 }, { set: 'sunk fallen3', at: [-376, 219], y: -0.3, turn: 2, size: 1.5, cols: ['#a89a84'], solid: 2.5 },
        ['reed', 100, 0, 300, 1.1, 0.75], ['tuft', 40, 4, 200, 1, 0.5], { stakes: 12, at: [-290, 176] }
      ]
    },
    {
      name: 'Dennenrand', at: [-95, -95], shore: 'beach', wide: 16, edge: 1.8, high: 11, rise: 70, rough: 1.5, hero: [-120, -112],
      dials: { palette: 'Highland', hero: 'Whale bones', green: 0.1, dry: 0.5, marks: 'camp' },
      things: [['pine', 30, 12, 300, 1.45, 0.6], ['wind', 7, 6, 24, 0.95, 0.4], ['tuft', 50, 4, 60, 1.1, 0.5], ['log', 2, 14, 300, 1, 0.2]]
    },
    {
      name: 'Zandrugdorp', pin: { boathouse: [-106, 143], nets: [-85, 151] }, at: [40, 70], shore: 'beach', wide: 7, edge: 2.2, high: 9, rise: 70, rough: 0.5, reach: 35, land: [58, 92], hero: [38, 78], roll: 0.8, bank: 0.4,
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Chapel', settle: 'Fishing', green: 0.15, market: 'On', marks: 'boathouse nets', tint: { roof: '#4a6f8c', accent: '#d9a441' } },
      things: [
        // (the church at the head of the bay, right above the quay; the houses along both arms of it, so that you sail in between them)
        { homes: 13, at: [98, 104], per: 5, gap: [8.2, 9.6] }, { homes: 9, at: [18, 124], per: 5, gap: [8.2, 9.6] }, { row: 'lamp', along: [[30, 132], [30, 112], [42, 102], [74, 100], [90, 112]], step: 13 },
        { boats: [[48, 124, 0.3], [80, 122, 1.1], [42, 138, 2.0], [92, 134, 0.6], [88, 146, 1.9]] }, { row: 'tall', along: [[18, 74], [22, 62], [36, 56], [54, 58]], step: 6, size: 1.15 },
        ['round', 7, 8, 200, 1.05, 0.7], ['posy', 25, 6, 200, 1, 0.6]
      ]
    },
    {
      name: 'De Hei', at: [205, -95], shore: 'beach', roll: 3.6, bank: 3, wide: 9, edge: 1.8, high: 9, rise: 80, rough: 1.4, hero: [195, -78],
      dials: { palette: 'Rose & slate', tint: { grass: ['#a88a9a', '#8f7a72', '#b0a070'] }, hero: 'Stone circle', green: 0.05, marks: 'menhir' },
      things: [['heather', 200, 4, 300, 1.4, 0.8], ['pine', 3, 12, 300, 1.2, 0.85], ['sheep', 9, 10, 300, 1, 0.9], ['rock', 5, 6, 300, 1, 0.4], ['slim', 3, 12, 300, 0.85, 0.4]]
    },
    {
      name: 'Molenmeed', at: [320, 90], shore: 'beach', wide: 10, edge: 1.7, high: 5, rise: 110, rough: 0.9, hero: [296, 134], land: [335, 165], bank: 2.6,
      dials: { palette: 'Meadow', life: 'Inhabited', hero: 'Windmill', settle: 'Farm', green: 0.2, market: 'Off', marks: 'fold' },
      things: [{ mills: [[348, 138], [398, 138], [446, 132]] }, { fields: 8, at: [360, 84], across: 4, turn: -0.05 }, { homes: 4, at: [322, 136], per: 2, gap: [9, 10] }, { row: 'tall', along: [[290, 84], [316, 78], [340, 76]], step: 7, size: 1.1 }, { row: 'bush', along: [[414, 150], [430, 128], [436, 100]], step: 2.8, size: 1.5 }, ['sheep', 6, 12, 200, 1, 0.9], ['posy', 45, 8, 200, 1, 0.8]]
    },
    {
      name: 'Bakenduin', at: [455, -100], shore: 'beach', wide: 20, edge: 1.7, high: 8, rise: 50, kind: 'dunes', rough: 1.2, tiers: [[462, -112, 13, 4]],
      dials: { palette: 'Ochre & teal', tint: { grass: ['#a9bf66', '#93ab58', '#d8cf8a'], sand: '#f0dfae' }, dry: 0.5, green: 0.05, marks: 'pots' },
      things: [{ set: 'great lamphouse', at: [462, -112], size: 1, cols: ['#a49a8a', '#6a5a50', '#8a3a2e'], r: 7, sink: 0.4, name: 'the old beacon', lift: [1.35, 0.03] }, ['bloom', 30, 8, 300, 1, 0.7], ['tuft', 90, 4, 300, 1.15, 0.6], ['gorse', 12, 10, 300, 1, 0.6]]
    },
    {
      name: 'Rood Klif', at: [665, -45], shore: 'cliff', edge: 17, high: 23, rise: 50, rough: 1.1, hero: [650, -40],
      dials: { palette: 'Ochre & teal', tint: { rock: ['#c9704a', '#a8553a', '#7c3f2e'] }, cliff: 'Fluted', height: 17, life: 'Abandoned', hero: 'Ruined tower', green: 0.1, stacks: 3, market: 'Off', marks: 'cave' },
      things: [['wind', 4, 7, 300, 1, 0.5], ['tor', 3, 8, 300, 1.2, 0.3], ['gorse', 16, 5, 300, 1, 0.7], ['tuft', 40, 4, 300, 1, 0.5]]
    }
  ]
};
