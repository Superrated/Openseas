// =====================================================================
//  THE WIDE WATER, in the game: the islands of the chart at their places, the seas opening one by one
// =====================================================================
const WS = 2,
  W0 = { x: 2000, y: 2560 }; // 1 chart unit = 2 m of sea (4 until v1.02, 3 until v2.01: the seas sat too far apart); Zoutmond's quay is the middle of the world
const SEA_ORDER = ['king', 'witch', 'drown', 'murk', 'ember', 'sleep', 'frost', 'mael'];
const SEA_NAME = {
  king: 'The Kingdoms',
  sleep: 'The Sleeping Sea',
  witch: 'The Witch Waters',
  drown: 'The Drowned Spires',
  murk: 'The Murk',
  ember: 'The Ember Sea',
  frost: 'The Frozen Reach',
  mael: 'The Maelstrom'
};
const MAIN = {
  king: 'Zoutmond',
  sleep: 'Hush',
  witch: 'Lantern Bight',
  drown: 'Aurelis Sunk',
  murk: 'Inis Ceo',
  ember: 'Kaminos',
  frost: 'Frostgard'
};
const toG = (x, y) => [Math.round((x - W0.x) * WS), Math.round((y - W0.y) * WS)];
function worldObjs() {
  const Wd = window.WIDE;
  if (!Wd) return null;
  const out = [];
  let id = 1;
  const r = rng(777);
  const K = {
    capital: { shape: 'round', feat: 'village', pal: 'green' },
    town: { shape: 'round', feat: 'village', pal: 'green' },
    mill: { shape: 'round', feat: 'windmill', pal: 'green' },
    light: { shape: 'round', feat: 'lighthouse', pal: 'green' },
    plain: { shape: 'round', feat: 'none', pal: 'green' },
    witch: { shape: 'round', feat: 'none', pal: 'green' },
    sunk: { shape: 'twin', feat: 'ruin', pal: 'rock' },
    spire: { shape: 'ridge', feat: 'ruin', pal: 'rock' },
    fog: { shape: 'round', feat: 'stones', pal: 'rock' },
    wander: { shape: 'round', feat: 'none', pal: 'green' },
    volcano: { shape: 'volcano', feat: 'none', pal: 'dark' },
    caldera: { shape: 'crescent', feat: 'none', pal: 'dark' },
    ice: { shape: 'ridge', feat: 'none', pal: 'snow' }
  };
  for (const i of Wd.islands) {
    const k = K[i.kind] || K.plain,
      [x, z] = toG(i.x, i.y),
      main = MAIN[i.region] === i.name;
    if (i.kind === 'river') {
      // (an island with a river to sail up: play/inside.js. Its own number and seed, and none of the dice, so that nothing else moves)
      out.push({ id: 960, t: 'island', x, z, name: i.name, seed: 31337, shape: 'round', r: 185, h: 40, rough: 0.7, cliff: 0.3, trees: 0.55, pal: 'green', feat: 'none', land: true, reg: i.region, main: false, lore: i.lore });
      continue;
    }
    let shape = k.shape;
    if (i.kind === 'plain') {
      const q = r();
      shape = q < 0.5 ? 'round' : q < 0.75 ? 'ridge' : 'atoll';
    }
    if (i.region === 'frost' && i.kind !== 'ice') shape = r() < 0.5 ? 'ridge' : 'round';
    out.push({
      id: id++,
      t: 'island',
      x,
      z,
      name: i.name,
      seed: Math.floor(r() * 99999),
      shape,
      r: clamp(Math.round(i.r * 1.05), 55, 150),
      h: Math.round(shape === 'volcano' ? 60 + r() * 30 : shape === 'atoll' ? 8 : 16 + r() * 26),
      rough: 0.7,
      cliff: 0.3,
      trees: i.region === 'frost' ? 0.15 : i.region === 'witch' ? 0.9 : 0.55,
      pal: i.region === 'frost' ? 'snow' : i.region === 'ember' ? 'dark' : k.pal,
      feat: k.feat,
      land: true,
      reg: i.region,
      main,
      lore: i.lore
    });
  }
  for (const q of Wd.islets) {
    const [x, z] = toG(q.x, q.y);
    if (out.some(o => o.t === 'island' && Math.hypot(o.x - x, o.z - z) < o.r + 40)) continue;
    out.push({ id: id++, t: 'rock', x, z, s: clamp(+(q.r * 0.2).toFixed(1), 2, 6) });
  }
  const mz = toG(Wd.maelstrom.x, Wd.maelstrom.y);
  out.push({ id: id++, t: 'mood', x: toG(640, 1330)[0], z: toG(640, 1330)[1], r: Math.round((2200 * WS) / 3), mood: 'mist' });
  out.push({
    id: id++,
    t: 'story',
    x: 0,
    z: 200,
    r: 60,
    who: '',
    text: 'Zoutmond. Every voyage in the Wide Water starts at this quay. Most of them come back.',
    once: true
  });
  return { objs: out, nid: id + 10, start: { x: 40, z: Math.round(150 * 1.05) + 170, h: 0 } };
}
function defaultData() {
  return {
    v: 1,
    dv: 7,
    nid: 100,
    sail: {
      speed: 11.5,
      turn: 1.1,
      nogo: 0.72,
      trimHelp: 0.25,
      races: true,
      windDir: 215,
      windStr: 0.62,
      windWander: 0.4,
      gustFreq: 0.5,
      gustStr: 0.6,
      wave: 0.9,
      current: 1,
      camDist: 12.6,
      camH: 3.9
    },
    look: { mood: 'day', lines: 0.55, style: 'toon', music: 0.55 },
    boat: {
      hull: '#f1e6cc',
      stripe: '#b8402b',
      bottom: '#3f2a26',
      sail: '#f6eedb',
      accent: '#c2452f',
      coat: '#2f5f62',
      crew: true
    },
    wx: {
      on: true,
      count: 4,
      storm: 0.5,
      wild: 1,
      fog: 0.35,
      speed: 1,
      rain: 1,
      lee: 1,
      dayLen: 16,
      start: 0.305
    },
    moods: JSON.parse(JSON.stringify(MOODS0)),
    start: { x: 0, z: 0, h: 0.5 },
    objs: [
      {
        id: 1,
        t: 'island',
        x: -150,
        z: -330,
        name: 'Harrow',
        seed: 4111,
        shape: 'round',
        r: 95,
        h: 26,
        rough: 0.7,
        cliff: 0.2,
        trees: 0.7,
        pal: 'green',
        feat: 'lighthouse',
        land: true
      },
      {
        id: 2,
        t: 'island',
        x: 330,
        z: -190,
        name: 'The Sickle',
        seed: 977,
        shape: 'crescent',
        r: 110,
        h: 14,
        rough: 0.6,
        cliff: 0,
        trees: 0.5,
        pal: 'sand',
        feat: 'village',
        land: true
      },
      {
        id: 3,
        t: 'island',
        x: 120,
        z: -640,
        name: 'Low Ring',
        seed: 2203,
        shape: 'atoll',
        r: 120,
        h: 9,
        rough: 0.5,
        cliff: 0,
        trees: 0.35,
        pal: 'sand',
        feat: 'none',
        land: false
      },
      {
        id: 4,
        t: 'island',
        x: -560,
        z: -640,
        name: 'Black Comb',
        seed: 6812,
        shape: 'ridge',
        r: 130,
        h: 38,
        rough: 0.9,
        cliff: 0.6,
        trees: 0.15,
        pal: 'dark',
        feat: 'stones',
        land: true
      },
      {
        id: 16,
        t: 'island',
        x: 640,
        z: -620,
        name: 'Cinder',
        seed: 5150,
        shape: 'volcano',
        r: 115,
        h: 78,
        rough: 0.8,
        cliff: 0.15,
        trees: 0.45,
        pal: 'green',
        feat: 'none',
        land: true
      },
      {
        id: 17,
        t: 'island',
        x: -470,
        z: -60,
        name: 'Mill Holm',
        seed: 3321,
        shape: 'round',
        r: 78,
        h: 17,
        rough: 0.6,
        cliff: 0.35,
        trees: 0.55,
        pal: 'green',
        feat: 'windmill',
        land: true
      },
      {
        id: 18,
        t: 'island',
        x: -110,
        z: 330,
        name: 'Tern Stacks',
        seed: 8102,
        shape: 'twin',
        r: 92,
        h: 30,
        rough: 1.0,
        cliff: 0.7,
        trees: 0.2,
        pal: 'rock',
        feat: 'ruin',
        land: true
      },
      { id: 5, t: 'rock', x: 60, z: -170, s: 3 },
      { id: 6, t: 'rock', x: 82, z: -186, s: 2 },
      { id: 7, t: 'rock', x: -330, z: -470, s: 4 },
      { id: 8, t: 'rock', x: -352, z: -452, s: 2.5 },
      { id: 9, t: 'buoy', x: -40, z: -120 },
      { id: 10, t: 'buoy', x: 210, z: -110 },
      { id: 11, t: 'current', x: 120, z: -400, r: 120, dir: 300, str: 1.6 },
      { id: 12, t: 'mood', x: -560, z: -640, r: 330, mood: 'mist' },
      {
        id: 13,
        t: 'story',
        x: 0,
        z: -60,
        r: 45,
        who: '',
        text: 'Open water. Nothing on the chart past the buoys but a pencil line and a question mark.',
        once: true
      },
      {
        id: 14,
        t: 'story',
        x: -150,
        z: -330,
        r: 170,
        who: '',
        text: 'A lighthouse, lit in daylight. Somebody is either careful or forgetful.',
        once: true
      },
      {
        id: 15,
        t: 'story',
        x: -430,
        z: -560,
        r: 90,
        who: '',
        text: 'The wind drops here. It does that when it would rather not be asked.',
        once: true
      }
    ]
  };
}
const KEY = 'opensea.v1';
function worldDefaults(d) {
  const w = worldObjs();
  if (w) {
    d.objs = w.objs;
    d.nid = w.nid;
    d.start = w.start;
  }
  return d;
}
let D = worldDefaults(defaultData());
try {
  const s = !window.OPEN_SEA_RELEASE && localStorage.getItem(KEY);
  if (s) {
    const j = JSON.parse(s);
    if (j && j.v === 1 && Array.isArray(j.objs)) D = fixData(j);
  }
} catch (e) {}
function fixData(j) {
  const d = worldDefaults(defaultData());
  if (!(j.dv >= 4)) {
    j.dv = 4;
    j.objs = d.objs;
    j.nid = d.nid;
    j.start = d.start;
  }
  // v1.59 added small islands to the later seas: put any that are missing into a saved world (keeping its edits)
  if (!(j.dv >= 5)) {
    j.dv = 5;
    for (const o of d.objs)
      if (o.t === 'island' && !j.objs.some(q => q.t === 'island' && q.name === o.name))
        j.objs.push(Object.assign({}, o, { id: (j.nid = (j.nid || 9000) + 1) }));
  }
  // v2.01: the seas were pulled closer together (WS 3 → 2): the saved world is laid out again
  if (!(j.dv >= 6)) {
    j.dv = 6;
    j.objs = d.objs;
    j.nid = d.nid;
    j.start = d.start;
  }
  // v2.274 added Krommekil, the river island: into a saved world it goes too (keeping its edits)
  if (!(j.dv >= 7)) {
    j.dv = 7;
    for (const o of d.objs) if (o.t === 'island' && o.id === 960 && !j.objs.some(q => q.t === 'island' && q.name === o.name)) j.objs.push(Object.assign({}, o));
  }
  if (!(j.dv >= 2)) {
    j.dv = 2;
    for (const o of d.objs)
      if (
        [16, 17, 18].includes(o.id) &&
        !j.objs.some(q => q.id === o.id) &&
        !j.objs.some(q => q.t === 'island' && Math.hypot(q.x - o.x, q.z - o.z) < q.r + o.r + 40)
      )
        j.objs.push(o);
    const sk = j.objs.find(q => q.id === 2 && q.feat === 'hut+jetty');
    if (sk) sk.feat = 'village';
  }
  {
    const ci = j.objs.find(q => q.id === 16 && q.pal === 'dark' && q.name === 'Cinder');
    if (ci) {
      ci.pal = 'green';
      ci.r = 115;
      ci.h = 78;
      ci.trees = 0.45;
    }
  }
  j.sail = Object.assign(d.sail, j.sail || {});
  j.look = Object.assign(d.look, j.look || {});
  j.wx = Object.assign(d.wx, j.wx || {});
  j.boat = Object.assign(d.boat, j.boat || {});
  if (j.boat.coat === '#f0b81f') j.boat.coat = '#2f5f62';
  /* the old yellow oilskin: the new main character wears teal */ j.moods = Object.assign(
    d.moods,
    j.moods || {}
  );
  j.start = Object.assign(d.start, j.start || {});
  j.nid = Math.max(j.nid || 100, ...j.objs.map(o => (o.id || 0) + 1));
  return j;
}
let saveT = 0;
function saveSoon() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(D));
    } catch (e) {}
  }, 400);
}
