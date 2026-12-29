const WC = { open: false };
(function () {
  // =====================================================================
  //  THE WIDE WATER: a sea chart of the world of Open Sea.
  //  All coordinates are in "chart units": the chart is 4000 wide, 3000 tall.
  //  South (the Kingdoms, where you start) is at the bottom.
  // =====================================================================
  const W = 4000,
    H = 3000,
    TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------- the seven seas ----------------
  const REGIONS = [
    {
      id: 'king',
      name: 'The Kingdoms',
      spirit: 'Moeder Mild',
      tint: '#c9a15a',
      cx: 2000,
      cy: 2520,
      lab: [2000, 2915],
      arc: -0.0004,
      size: 64,
      temper: 'Warm, generous, and easily offended by waste.',
      lore: 'The warm southern sea of island kingdoms, markets and harbours. Fishers leave the first fish of every catch on the quay for Moeder Mild, and she keeps the weather kind. Every voyage in the Wide Water starts here.'
    },
    {
      id: 'witch',
      name: 'The Witch Waters',
      spirit: 'The Bargainer',
      tint: '#6f8a4a',
      cx: 700,
      cy: 2450,
      lab: [690, 2080],
      arc: 0.0005,
      size: 46,
      temper: 'Will give you anything, at a price you only learn later.',
      lore: 'Mangrove islands where lanterns hang in the roots and nobody admits to lighting them. The Bargainer trades in winds, names and lost hours. Most sailors who come here get exactly what they asked for.'
    },
    {
      id: 'drown',
      name: 'The Drowned Spires',
      spirit: 'The Choir Below',
      tint: '#4f8a86',
      cx: 3330,
      cy: 2400,
      lab: [3330, 2010],
      arc: 0.0005,
      size: 46,
      temper: 'Sings in the drowned halls; sailors who join in are never seen again.',
      lore: 'A great city lies a fathom under the water. Its towers are the reefs, its bells still ring at low tide, and on still nights you can hear singing from the streets below.'
    },
    {
      id: 'murk',
      name: 'The Murk',
      spirit: 'The Forgetter',
      tint: '#7e8584',
      cx: 640,
      cy: 1330,
      lab: [640, 820],
      arc: 0.0006,
      size: 50,
      temper: 'Takes what you are sure of: your heading, then your name.',
      lore: 'A sea of fog in the west. Islands here move when they are not watched, and no two charts of it agree. Compasses drift. Keep a written log, and read it often.'
    },
    {
      id: 'sleep',
      name: 'The Sleeping Sea',
      spirit: 'The Sleeper',
      tint: '#8aa0b4',
      cx: 2000,
      cy: 830,
      lab: [2000, 520],
      arc: 0.00035,
      size: 52,
      temper: 'Vast beneath the glass. Do not wake it.',
      lore: 'Dead calm, flat as a mirror. Every few hours the whole sea rises a fathom and slowly sinks again, as if something enormous were breathing underneath. The islanders speak in whispers.'
    },
    {
      id: 'ember',
      name: 'The Ember Sea',
      spirit: 'The Forge-Father',
      tint: '#b5552f',
      cx: 3320,
      cy: 1180,
      lab: [3340, 640],
      arc: 0.0005,
      size: 50,
      temper: 'Short-tempered and honest; respects anyone who works.',
      lore: 'Volcanic islands and warm black water that glows at night. The Forge-Father keeps his fire in Kaminos and has not let it go out in a thousand years. Smiths come from every sea to work at his flame.'
    },
    {
      id: 'frost',
      name: 'The Frozen Reach',
      spirit: 'Old Rime',
      tint: '#9bb9c9',
      cx: 2000,
      cy: 250,
      lab: [2000, 105],
      arc: 0.00018,
      size: 56,
      temper: 'Slow and patient; the ice follows those who leave without saying goodbye.',
      lore: 'The far north, where the sea freezes behind you if you linger. Somewhere under the ice sleeps a giant whose brow forms an island. Old Rime is not cruel, only very, very patient.'
    }
  ];
  const RID = {};
  REGIONS.forEach(r => (RID[r.id] = r));

  // ---------------- named islands ----------------
  //  [name, region, x, y, radius, kind, lore]
  const ISL = [
    // The Kingdoms (Low Countries names)
    [
      'Zoutmond',
      'king',
      2000,
      2560,
      98,
      'capital',
      'Salt-Mouth, capital of the Kingdoms. Every voyage in the Wide Water begins at its quay, and the harbourmaster writes every boat in a book that is older than the town.'
    ],
    [
      'Hollewiek',
      'king',
      1660,
      2360,
      58,
      'town',
      'Fishers and boatwrights. The best hulls in the Wide Water are laid down here, and every one is named before its keel is wet.'
    ],
    [
      'Kraaienhoek',
      'king',
      2350,
      2380,
      62,
      'town',
      "Crow's Corner. Rooks nest on its cliffs and in its chimneys, and are said to carry messages for anyone who feeds them."
    ],
    [
      'Veerhaven',
      'king',
      1430,
      2660,
      46,
      'town',
      'Ferry Harbour. The ferryman has carried folk between the islands for longer than anyone remembers, and has never once been paid.'
    ],
    [
      'Drieschouw',
      'king',
      2620,
      2630,
      52,
      'mill',
      'Three windmills that turn even on windless days. Nobody asks what they are grinding.'
    ],
    [
      'Lantaarnduin',
      'king',
      2230,
      2790,
      40,
      'light',
      'A dune with a lighthouse. The keeper is a girl of nine, and the light has never once gone out.'
    ],
    ['Oudezand', 'king', 1790, 2780, 36, 'plain', 'Old Sand. Shell middens and a chapel built of whalebone.'],
    [
      'Mosselbank',
      'king',
      2470,
      2190,
      30,
      'plain',
      'A mussel bank that rises at low tide. The Kingdoms keep it as a kind of border with the stranger seas.'
    ],
    // The Witch Waters (English folk)
    [
      'Lantern Bight',
      'witch',
      700,
      2360,
      72,
      'witch',
      'A hundred lanterns hang in the mangroves. Nobody admits to lighting them, and none of them ever burns down.'
    ],
    [
      'Crook-Root',
      'witch',
      440,
      2620,
      54,
      'witch',
      'A tangle of roots so thick you can walk on it. The roots move, slowly, toward whoever is sleeping.'
    ],
    [
      "Old Mag's Kettle",
      'witch',
      930,
      2660,
      46,
      'witch',
      'Home of Mag, the sea witch. She trades in winds, names and lost hours, and her kettle is always on.'
    ],
    [
      'Ninefold',
      'witch',
      360,
      2170,
      50,
      'witch',
      'Nine islands that are sometimes eight. Nobody can say which one goes missing, or where.'
    ],
    [
      'Toadstool Key',
      'witch',
      1080,
      2310,
      30,
      'plain',
      'A low key covered in mushrooms the size of tables. Do not sleep on it.'
    ],
    [
      'Hagstone',
      'witch',
      640,
      2860,
      34,
      'plain',
      'A rock with a hole worn clean through it. Look through it at the moon and you see what the sea wants from you.'
    ],
    // The Drowned Spires (old Latin)
    [
      'Aurelis Sunk',
      'drown',
      3320,
      2420,
      92,
      'sunk',
      'The drowned city. Only the tops of its towers break the surface, in a great ring around a square of still green water.'
    ],
    [
      'Campanile Reef',
      'drown',
      3040,
      2160,
      40,
      'spire',
      'A bell tower standing in the sea. At low tide its bell rings by itself.'
    ],
    [
      'The Hundred Bells',
      'drown',
      3640,
      2660,
      52,
      'spire',
      'A shoal of steeples. When the swell runs high, every bell rings at once.'
    ],
    [
      'Porta Muta',
      'drown',
      3720,
      2120,
      44,
      'spire',
      'The Silent Gate: an arch rising from the sea. Boats that sail through come out quieter than they went in.'
    ],
    [
      'Basilica Shoal',
      'drown',
      2990,
      2720,
      36,
      'spire',
      'A dome just under the water, green with weed. Fish swim in and out of its windows.'
    ],
    // The Murk (Gaelic flavour)
    [
      'Inis Ceo',
      'murk',
      600,
      1300,
      74,
      'fog',
      'The Isle of Mist. It was here yesterday. Fishers from Inis Ceo can find their way home blindfold, and they often have to.'
    ],
    [
      'Dubh Sgeir',
      'murk',
      330,
      1000,
      42,
      'plain',
      'Black Skerry. A rock that every chart puts in a different place, and every boat finds anyway.'
    ],
    [
      'The Wandering Holm',
      'murk',
      920,
      1620,
      52,
      'wander',
      'It moves when nobody is looking. This is the only chart that has ever shown it twice in the same place, and that was luck.'
    ],
    [
      "Cailleach's Rest",
      'murk',
      400,
      1760,
      46,
      'fog',
      'The old woman of the fog is said to sleep here. Her cottage has a light in the window, and no door.'
    ],
    [
      'Sruthan',
      'murk',
      1030,
      1090,
      34,
      'plain',
      'The Streams. Currents run between its rocks in every direction at once.'
    ],
    // The Sleeping Sea (quiet English)
    [
      'Hush',
      'sleep',
      1690,
      800,
      58,
      'town',
      'No one on Hush speaks above a whisper. The children learn to sing without a sound.'
    ],
    [
      'The Long Breath',
      'sleep',
      2320,
      700,
      62,
      'plain',
      'Here you can watch the whole sea rise a fathom and sink again. The islanders time their lives by it.'
    ],
    [
      'Lull',
      'sleep',
      2060,
      1060,
      34,
      'plain',
      'A round green island, perfectly calm. Sailors who anchor here wake up a day later than they meant to.'
    ],
    [
      'Pillow Rocks',
      'sleep',
      1480,
      1060,
      30,
      'plain',
      'Smooth white rocks in heaps, like pillows. Something has been resting its head on them.'
    ],
    [
      'Stillwater Light',
      'sleep',
      2540,
      1010,
      36,
      'light',
      'A lighthouse on a glass-flat sea. Its keeper swears the beam is sometimes answered from below.'
    ],
    // The Ember Sea (Greek flavour)
    [
      'Kaminos',
      'ember',
      3320,
      1120,
      96,
      'volcano',
      'The Forge. A volcano whose fire has not gone out in a thousand years. The Forge-Father keeps it lit, and smiths from every sea come to work at it.'
    ],
    [
      'Pyrgos',
      'ember',
      3660,
      840,
      50,
      'town',
      'A town of towers built from black glass. Its people trade in blades, bells and bad tempers.'
    ],
    [
      'Thera Minor',
      'ember',
      3000,
      1460,
      58,
      'caldera',
      'A broken ring of cliffs around a flooded crater. The water inside is warm enough to bathe in, and sometimes too warm.'
    ],
    [
      'Ashfall',
      'ember',
      3620,
      1520,
      40,
      'plain',
      'Grey with ash, and surprisingly fertile. The best figs in the Wide Water.'
    ],
    [
      'Kalderos',
      'ember',
      2950,
      840,
      36,
      'volcano',
      'A young volcano, still growing. It was not on any chart forty years ago.'
    ],
    // The Frozen Reach (Norse)
    [
      'Grimholm',
      'frost',
      900,
      330,
      62,
      'town',
      'A walled town of black stone. The walls are not against raiders; they are against the ice.'
    ],
    [
      'Ravnsey',
      'frost',
      1480,
      250,
      46,
      'plain',
      'Raven Isle. Ravens here are said to know the way through the floes, if you can understand them.'
    ],
    [
      "Jotun's Brow",
      'frost',
      2020,
      215,
      84,
      'ice',
      'An island of ice shaped like a forehead. Under it, the giant sleeps. Do not light fires.'
    ],
    [
      'Frostgard',
      'frost',
      2620,
      300,
      70,
      'town',
      'A town built inside the ribs of a frozen whale. Its people have never seen a tree.'
    ],
    [
      'Isvik',
      'frost',
      3320,
      360,
      52,
      'ice',
      'Ice Bay. A harbour that freezes shut behind you if you stay too long.'
    ]
  ];
  const MAEL = {
    x: 2000,
    y: 1460,
    r: 150,
    name: 'The Maelstrom',
    lore: 'The Throat of the Wide Water. Every current in every sea runs here in the end. Nobody has sailed into it and come back to say what is at the bottom, though several have come back saying nothing at all.'
  };

  // ---------------- islands as shapes ----------------
  // each island is a wobbly outline (a radius for every direction), so the coastal lines around it are easy to draw
  const SHAPES = [];
  function mkShape(x, y, R, seed, kind) {
    const r = rng(seed),
      N = 90,
      harm = [];
    for (let k = 2; k <= 9; k++) harm.push([k, ((r() * 2 - 1) * 0.38) / Math.pow(k, 0.9), r() * TAU]);
    const rad = a => {
      let v = 1;
      for (const h of harm) v += h[1] * Math.sin(h[0] * a + h[2]);
      if (kind === 'caldera' || kind === 'sunk') v *= 1;
      return Math.max(0.35, v);
    };
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      pts.push([x + Math.cos(a) * R * rad(a), y + Math.sin(a) * R * rad(a) * 0.82]);
    }
    return { x, y, R, rad, pts, seed, kind };
  }
  function pathOf(sh, off) {
    const p = new Path2D(),
      N = sh.pts.length;
    if (sh.nrm) {
      // (a coast as it really is: islands/island-shape.js)
      sh.pts.forEach((q, i) => (i ? p.lineTo(q[0] + sh.nrm[i][0] * off, q[1] + sh.nrm[i][1] * off) : p.moveTo(q[0] + sh.nrm[i][0] * off, q[1] + sh.nrm[i][1] * off)));
      p.closePath();
      return p;
    }
    for (let i = 0; i <= N; i++) {
      const a = ((i % N) / N) * TAU,
        rr = sh.R * sh.rad(a) + off;
      const x = sh.x + Math.cos(a) * rr,
        y = sh.y + Math.sin(a) * rr * 0.82;
      i ? p.lineTo(x, y) : p.moveTo(x, y);
    }
    p.closePath();
    return p;
  }
  // v1.59: small harbour islands in the widest gaps of the later seas (the crossings were long)
  ISL.push(
    [
      'Toad Haven',
      'witch',
      342,
      2895,
      30,
      'town',
      'A crooked jetty and a crooked inn. The innkeeper read fortunes in the beer foam, until one morning he read his own.'
    ],
    [
      'Nettlewick',
      'witch',
      882,
      2136,
      30,
      'town',
      'They grow nettles for rope here, and charms against everything else.'
    ],
    [
      'Low Belfry',
      'drown',
      2954,
      2435,
      30,
      'town',
      'One bell tower stands clear of the water. The town lives in its upper floors.'
    ],
    [
      'Saltgate',
      'drown',
      3355,
      2735,
      30,
      'town',
      'Salvagers and their families, on a hill that used to be a rooftop.'
    ],
    [
      'Lantern Hold',
      'murk',
      750,
      1038,
      30,
      'town',
      'A lamp in every window, all night, every night. Ships find it by the glow.'
    ],
    ['Corran', 'murk', 295, 1285, 30, 'town', 'Fog-fishers. They hear a boat long before they see it.'],
    ['Cinder Quay', 'ember', 3234, 823, 30, 'town', 'Warm stone and warm bread: they bake in the vents.'],
    [
      'Sulphur Rest',
      'ember',
      3341,
      1435,
      30,
      'town',
      'It smells, and the rent is cheap. Sailors stop for the hot springs.'
    ],
    ['Drowse', 'sleep', 1984, 781, 30, 'town', 'A harbour of hammocks. Business is done slowly, and kindly.'],
    ['Slumber', 'sleep', 1772, 1078, 30, 'town', 'The water is so still the islanders fish by looking.'],
    ['Rimehold', 'frost', 1747, 360, 30, 'town', "A sealers' station with a stove that never goes out."],
    [
      'Whitewater',
      'frost',
      1203,
      331,
      30,
      'town',
      'They cut ice for the southern markets, and sell it to anyone who will sail it.'
    ],
    [
      'Last Kettle',
      'frost',
      2292,
      356,
      30,
      'town',
      'Hot tea, dry socks, and the last stove before the long cold.'
    ]
  );
  const NAMED = ISL.map((d, i) => {
    const [name, reg, x, y, R0, kind, lore] = d;
    const R = Math.round(R0 * 1.3);
    const sh = mkShape(x, y, R, i * 7919 + 31, kind);
    sh.name = name;
    sh.reg = reg;
    sh.lore = lore;
    return sh;
  });
  // unnamed islets scattered through each sea, kept clear of the named ones and of the Maelstrom
  const ISLETS = [];
  {
    const r = rng(4242);
    for (const R of REGIONS) {
      const n = R.id === 'frost' ? 22 : 16;
      let tries = 0,
        made = 0;
      while (made < n && tries++ < 600) {
        const a = r() * TAU,
          d = Math.sqrt(r()) * (R.id === 'frost' ? 520 : 430);
        let x = R.cx + Math.cos(a) * d * (R.id === 'frost' ? 3.4 : 1.25),
          y = R.cy + Math.sin(a) * d * (R.id === 'frost' ? 0.38 : 0.95);
        if (x < 90 || x > W - 90 || y < 120 || y > H - 90) continue;
        const rr = 8 + r() * 20;
        if (Math.hypot(x - MAEL.x, y - MAEL.y) < MAEL.r * 2.3) continue;
        if (NAMED.concat(ISLETS).some(s => Math.hypot(s.x - x, s.y - y) < s.R + rr + 40)) continue;
        if (x < 840 && y < 300) continue;
        const sh = mkShape(x, y, rr, (r() * 1e9) | 0, 'islet');
        sh.reg = R.id;
        ISLETS.push(sh);
        made++;
      }
    }
  }
  const ALL = NAMED.concat(ISLETS);
  ALL.forEach(s => {
    s.path = pathOf(s, 0);
    s.rings = [7, 15, 24, 34].map(o => pathOf(s, o * Math.min(1, 0.45 + s.R / 120)));
  });
  // an island drawn with its true coast. pts: places in the game, nrm: which way the sea is there; marks: [glyph or 'tree' or 'hill', x, z, name]
  WC.coast = o => {
    const c = q => [q[0] / WS + W0.x, q[1] / WS + W0.y],
      pts = o.pts.map(c),
      xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys),
      sh = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, R: Math.max(x1 - x0, y1 - y0) / 2, low: y1, pts, nrm: o.nrm, name: o.name, reg: o.reg, kind: 'coast', lore: o.lore || '', marks: o.marks.map(m => [m[0], ...c([m[1], m[2]]), m[3]]) };
    sh.path = pathOf(sh, 0);
    sh.rings = [7, 15, 24, 34].map(q => pathOf(sh, q * 0.8));
    WC.coastOff();
    ALL.push(sh);
    NAMED.push(sh);
    dirty = true;
  };
  WC.coastOff = () => {
    for (const L of [ALL, NAMED]) for (let i = L.length; i--; ) if (L[i].kind === 'coast') L.splice(i, 1);
    dirty = true;
  };
  // which sea a point belongs to (for washes and for the world data)
  const regionAt = (x, y) => {
    if (Math.hypot(x - MAEL.x, y - MAEL.y) < MAEL.r * 1.4) return 'mael';
    let b = null,
      bd = 1e9;
    for (const R of REGIONS) {
      const d = Math.hypot(
        (x - R.cx) * (R.id === 'frost' ? 0.25 : 1),
        (y - R.cy) * (R.id === 'frost' ? 1.6 : 1)
      );
      if (d < bd) {
        bd = d;
        b = R.id;
      }
    }
    return b;
  };

  // ---------------- the parchment ----------------
  const paper = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d'),
      im = x.createImageData(512, 512),
      r = rng(7);
    const n = new Float32Array(64 * 64);
    for (let i = 0; i < n.length; i++) n[i] = r();
    const sm = (u, v) => {
      const i = Math.floor(u) & 63,
        j = Math.floor(v) & 63,
        fu = u - Math.floor(u),
        fv = v - Math.floor(v),
        a = n[j * 64 + i],
        b = n[j * 64 + ((i + 1) & 63)],
        c2 = n[((j + 1) & 63) * 64 + i],
        d = n[((j + 1) & 63) * 64 + ((i + 1) & 63)],
        su = fu * fu * (3 - 2 * fu),
        sv = fv * fv * (3 - 2 * fv);
      return (a * (1 - su) + b * su) * (1 - sv) + (c2 * (1 - su) + d * su) * sv;
    };
    for (let j = 0; j < 512; j++)
      for (let i = 0; i < 512; i++) {
        const v = sm(i / 32, j / 32) * 0.5 + sm(i / 12, j / 12) * 0.3 + sm(i / 4, j / 4) * 0.2,
          g = r() * 0.06,
          fib = 0.03 * Math.sin(i * 0.9 + sm(i / 40, j / 9) * 6),
          k = (j * 512 + i) * 4,
          t = v * 0.12 + g + fib;
        im.data[k] = 236 - t * 120;
        im.data[k + 1] = 222 - t * 125;
        im.data[k + 2] = 187 - t * 125;
        im.data[k + 3] = 255;
      }
    x.putImageData(im, 0, 0);
    return c;
  })();
  // foxing and stains: the chart has been at sea a while
  const STAINS = (() => {
    const r = rng(99),
      a = [];
    for (let i = 0; i < 70; i++) a.push([r() * W, r() * H, 8 + r() * r() * 130, 0.04 + r() * 0.1]);
    for (let i = 0; i < 4; i++) a.push([r() * W, r() * H, 240 + r() * 260, 0.05]);
    return a;
  })();

  // ---------------- drawing ----------------
  const cv = document.getElementById('w_c'),
    ctx = cv.getContext('2d');
  let dpr = 1,
    VW = 0,
    VH = 0;
  const view = { x: W / 2, y: H / 2, s: 0.2 };
  let dirty = true,
    pat = null;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    VW = innerWidth;
    VH = innerHeight;
    cv.width = VW * dpr;
    cv.height = VH * dpr;
    dirty = true;
  }
  addEventListener('resize', () => {
    if (!WC.open) return;
    const f = fitScale();
    resize();
    if (view.s < f) view.s = f;
    dirty = true;
  });
  const fitScale = () => Math.min(VW / (W + 60), VH / (H + 60));
  const INK = '#33261a',
    INK2 = 'rgba(51,38,26,',
    RED = '#8e2f20';
  const F_SC = "'IM Fell English SC', Georgia, serif",
    F_IT = "italic 'IM Fell English', Georgia, serif",
    F_RM = "'IM Fell English', Georgia, serif";

  function wavyLine(x0, y0, x1, amp, wl) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let x = x0; x <= x1; x += wl / 4) {
      ctx.lineTo(x, y0 + Math.sin(((x - x0) / wl) * TAU) * amp);
    }
    ctx.stroke();
  }
  function textArc(str, cx, cy, font, size, spacing, bend, color, alpha) {
    ctx.save();
    ctx.font = size + 'px ' + font;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha || 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = [...str],
      ws = chars.map(c => ctx.measureText(c).width + spacing * size),
      tot = ws.reduce((a, b) => a + b, 0) - spacing * size;
    let x = -tot / 2;
    chars.forEach((c, i) => {
      const mx = x + ws[i] / 2 - (spacing * size) / 2,
        y = bend * mx * mx,
        ang = Math.atan(2 * bend * mx);
      ctx.save();
      ctx.translate(cx + mx, cy + y);
      ctx.rotate(ang);
      ctx.fillText(c, 0, 0);
      ctx.restore();
      x += ws[i];
    });
    ctx.restore();
  }

  function drawCompass(x, y, R, full) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = R * 0.012;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.02, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.94, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU,
        l = i % 8 === 0 ? 0.14 : i % 4 === 0 ? 0.1 : 0.06;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94);
      ctx.lineTo(Math.cos(a) * R * (0.94 - l), Math.sin(a) * R * (0.94 - l));
      ctx.stroke();
    }
    const star = (n, r0, r1, rot, c1, c2) => {
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU,
          b = TAU / n / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a + b) * r0, Math.sin(a + b) * r0);
        ctx.closePath();
        ctx.fillStyle = c1;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a - b) * r0, Math.sin(a - b) * r0);
        ctx.closePath();
        ctx.fillStyle = c2;
        ctx.fill();
        ctx.stroke();
      }
    };
    ctx.lineWidth = R * 0.008;
    star(16, R * 0.16, R * 0.58, -Math.PI / 2 + TAU / 32, '#ede0bd', '#cdb78a');
    star(8, R * 0.2, R * 0.74, -Math.PI / 2 + TAU / 16, '#e9d9b0', '#8e2f20');
    star(4, R * 0.2, R * 0.9, -Math.PI / 2, '#efe2c2', INK);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.06, 0, TAU);
    ctx.fillStyle = '#efe2c2';
    ctx.fill();
    ctx.stroke();
    if (full) {
      // the fleur-de-lis at north, and the cardinal letters
      ctx.save();
      ctx.translate(0, -R * 1.12);
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.16);
      ctx.bezierCurveTo(R * 0.08, -R * 0.08, R * 0.06, 0, 0, R * 0.06);
      ctx.bezierCurveTo(-R * 0.06, 0, -R * 0.08, -R * 0.08, 0, -R * 0.16);
      ctx.fill();
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, R * 0.04);
        ctx.bezierCurveTo(s * R * 0.04, -R * 0.1, s * R * 0.16, -R * 0.08, s * R * 0.12, R * 0.02);
        ctx.bezierCurveTo(s * R * 0.09, -R * 0.02, s * R * 0.04, 0, 0, R * 0.06);
        ctx.fill();
      }
      ctx.restore();
      ctx.font = R * 0.16 + 'px ' + F_SC;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('S', 0, R * 1.16);
      ctx.fillText('E', R * 1.16, 0);
      ctx.fillText('W', -R * 1.16, 0);
    }
    ctx.restore();
  }

  function drawShip(x, y, s, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -s : s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillStyle = '#ead9b2';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.quadraticCurveTo(0, 14, 28, -2);
    ctx.lineTo(20, -2);
    ctx.lineTo(-20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -44);
    ctx.quadraticCurveTo(16, -26, -2, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -40);
    ctx.quadraticCurveTo(22, -22, 24, -4);
    ctx.lineTo(2, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.lineTo(12, -49);
    ctx.lineTo(0, -52);
    ctx.fill();
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-30 + i * 4, 6 + i * 3);
      ctx.quadraticCurveTo(-40 + i * 4, 4 + i * 3, -48 + i * 6, 7 + i * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSerpent(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#d9c69b';
    for (let k = 0; k < 3; k++) {
      const ox = k * 70;
      ctx.beginPath();
      ctx.moveTo(ox, 0);
      ctx.bezierCurveTo(ox + 8, -48, ox + 52, -48, ox + 60, 0);
      ctx.lineTo(ox + 48, 0);
      ctx.bezierCurveTo(ox + 44, -30, ox + 16, -30, ox + 12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let q = 0; q < 4; q++) {
        ctx.beginPath();
        ctx.moveTo(ox + 16 + q * 9, -30 - Math.sin((q / 3) * Math.PI) * 8);
        ctx.lineTo(ox + 20 + q * 9, -42 - Math.sin((q / 3) * Math.PI) * 8);
        ctx.stroke();
      }
    }
    // head
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.bezierCurveTo(-10, -40, -24, -58, -48, -54);
    ctx.quadraticCurveTo(-60, -50, -58, -42);
    ctx.lineTo(-40, -40);
    ctx.quadraticCurveTo(-22, -36, -18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-46, -49, 2.2, 0, TAU);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-58, -44);
    ctx.lineTo(-70, -40);
    ctx.moveTo(-58, -44);
    ctx.lineTo(-68, -48);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(208, 0);
    ctx.quadraticCurveTo(226, -24, 242, -10);
    ctx.moveTo(214, 0);
    ctx.quadraticCurveTo(232, -6, 246, 8);
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = -1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-20 + i * 62, 4);
      ctx.quadraticCurveTo(-4 + i * 62, 9, 14 + i * 62, 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWhale(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#d9c69b';
    ctx.beginPath();
    ctx.moveTo(-90, 0);
    ctx.bezierCurveTo(-88, -44, 30, -50, 70, -16);
    ctx.quadraticCurveTo(84, -4, 100, -20);
    ctx.quadraticCurveTo(110, -28, 118, -18);
    ctx.quadraticCurveTo(108, -14, 104, -4);
    ctx.quadraticCurveTo(112, 4, 118, 12);
    ctx.quadraticCurveTo(102, 10, 94, 2);
    ctx.quadraticCurveTo(60, 10, -60, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-74 + i * 10, 2);
      ctx.lineTo(-64 + i * 10, 6);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(-62, -14, 2.4, 0, TAU);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.lineWidth = 1.2;
    for (const [dx, dy] of [
      [0, 0],
      [-8, -6],
      [8, -6],
      [-14, -16],
      [14, -16],
      [0, -12]
    ]) {
      ctx.beginPath();
      ctx.moveTo(-50, -38);
      ctx.quadraticCurveTo(-50 + dx * 1.4, -60 + dy, -50 + dx * 3, -70 + dy * 1.6);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-110 + i * 50, 10);
      ctx.quadraticCurveTo(-90 + i * 50, 15, -70 + i * 50, 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawKraken(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#d9c69b';
    const arm = (x0, dir, h) => {
      ctx.beginPath();
      ctx.moveTo(x0 - 10, 0);
      ctx.bezierCurveTo(x0 - 12, -h * 0.5, x0 + dir * 30, -h, x0 + dir * 14, -h * 1.1);
      ctx.quadraticCurveTo(x0 + dir * 2, -h * 1.08, x0 + dir * 8, -h * 0.92);
      ctx.bezierCurveTo(x0 + dir * 18, -h * 0.8, x0 + 2, -h * 0.4, x0 + 10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let q = 1; q < 6; q++) {
        ctx.beginPath();
        ctx.arc(x0 + dir * (2 + q * 1.5) - dir * 4, -q * h * 0.15, 2, 0, TAU);
        ctx.stroke();
      }
    };
    arm(-70, 1, 90);
    arm(-20, -1, 120);
    arm(30, 1, 104);
    arm(80, -1, 76);
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-110 + i * 50, 4);
      ctx.quadraticCurveTo(-90 + i * 50, 9, -70 + i * 50, 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // little landmarks drawn on islands, in the chart's own shorthand
  function glyph(kind, x, y, s, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#efe2c2';
    ctx.lineWidth = 1.3;
    if (kind === 'town' || kind === 'capital') {
      const n = kind === 'capital' ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const ox = (i - (n - 1) / 2) * 11,
          h = 8 + (i % 2) * 4;
        ctx.beginPath();
        ctx.rect(ox - 4, -h, 8, h);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ox - 5, -h);
        ctx.lineTo(ox, -h - 6);
        ctx.lineTo(ox + 5, -h);
        ctx.closePath();
        ctx.fillStyle = RED;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#efe2c2';
      }
      if (kind === 'capital') {
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(0, -40);
        ctx.stroke();
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.lineTo(12, -36);
        ctx.lineTo(0, -32);
        ctx.fill();
      }
    } else if (kind === 'light') {
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(-2.5, -20);
      ctx.lineTo(2.5, -20);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3.2, -10);
      ctx.lineTo(3.2, -10);
      ctx.stroke();
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.moveTo(-4, -20);
      ctx.lineTo(0, -26);
      ctx.lineTo(4, -20);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = RED;
      for (const a of [-0.5, -0.2, 0.2, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(Math.sin(a) * 7, -22 - Math.cos(a) * 7);
        ctx.lineTo(Math.sin(a) * 15, -22 - Math.cos(a) * 15);
        ctx.stroke();
      }
    } else if (kind === 'mill') {
      for (const ox of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(ox - 3, 0);
        ctx.lineTo(ox - 2, -10);
        ctx.lineTo(ox + 2, -10);
        ctx.lineTo(ox + 3, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + 0.4;
          ctx.beginPath();
          ctx.moveTo(ox, -10);
          ctx.lineTo(ox + Math.cos(a) * 8, -10 + Math.sin(a) * 8);
          ctx.stroke();
        }
      }
    } else if (kind === 'volcano') {
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-5, -24);
      ctx.lineTo(5, -24);
      ctx.lineTo(22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(-18 + i * 3.6, -1);
        ctx.lineTo(-4 + i * 1.2, -22);
        ctx.stroke();
      }
      ctx.strokeStyle = RED;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.bezierCurveTo(-8, -34, 8, -40, 0, -48);
      ctx.bezierCurveTo(-8, -56, 10, -60, 4, -70);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -26);
      ctx.bezierCurveTo(14, -34, 6, -44, 16, -52);
      ctx.stroke();
    } else if (kind === 'ice') {
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-10, -14);
      ctx.lineTo(-4, -8);
      ctx.lineTo(4, -22);
      ctx.lineTo(12, -10);
      ctx.lineTo(18, 0);
      ctx.closePath();
      ctx.fillStyle = '#f4efe2';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -22);
      ctx.lineTo(2, -6);
      ctx.moveTo(-10, -14);
      ctx.lineTo(-8, -4);
      ctx.stroke();
    } else if (kind === 'spire' || kind === 'sunk') {
      const n = kind === 'sunk' ? 1 : 1;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-5, -16);
        ctx.lineTo(0, -30);
        ctx.lineTo(5, -16);
        ctx.lineTo(5, 0);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -10, 2.4, Math.PI, 0);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.moveTo(-14, 2 + k * 4);
        ctx.quadraticCurveTo(-7, -1 + k * 4, 0, 2 + k * 4);
        ctx.quadraticCurveTo(7, 5 + k * 4, 14, 2 + k * 4);
        ctx.stroke();
      }
    } else if (kind === 'witch') {
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 4; i++) {
        const ox = -12 + i * 8;
        ctx.beginPath();
        ctx.moveTo(ox, 0);
        ctx.quadraticCurveTo(ox - 3, -8, ox, -14);
        ctx.moveTo(ox, -6);
        ctx.quadraticCurveTo(ox + 4, -3, ox + 5, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ox, -18, 4.5, 0, TAU);
        ctx.fillStyle = '#cdbf8e';
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#d99b2b';
      for (const [lx, ly] of [
        [-8, -12],
        [6, -20]
      ]) {
        ctx.beginPath();
        ctx.arc(lx, ly, 2, 0, TAU);
        ctx.fill();
      }
    } else if (kind === 'fog' || kind === 'wander') {
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(-18, -4 - k * 6);
        ctx.bezierCurveTo(-8, -10 - k * 6, 0, 2 - k * 6, 10, -4 - k * 6);
        ctx.quadraticCurveTo(14, -7 - k * 6, 18, -5 - k * 6);
        ctx.stroke();
      }
      if (kind === 'wander') {
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(0, -8, 20, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (kind === 'caldera') {
      ctx.beginPath();
      ctx.ellipse(0, -4, 14, 7, 0, 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
      ctx.strokeStyle = RED;
      ctx.beginPath();
      ctx.moveTo(-2, -8);
      ctx.quadraticCurveTo(-6, -16, 0, -22);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    dirty = false;
    const s = view.s;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (VW / 2 - view.x * s), dpr * (VH / 2 - view.y * s));
    // the sheet, with a shadow under it
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = 60 * s * dpr;
    ctx.shadowOffsetY = 12 * s * dpr;
    ctx.fillStyle = '#e3cfa3';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    if (!pat) pat = ctx.createPattern(paper, 'repeat');
    ctx.save();
    ctx.fillStyle = pat;
    ctx.translate(0, 0);
    ctx.scale(1.4, 1.4);
    ctx.fillRect(0, 0, W / 1.4, H / 1.4);
    ctx.restore();
    // each sea washed faintly in its own colour
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    for (const R of REGIONS) {
      const g = ctx.createRadialGradient(R.cx, R.cy, 0, R.cx, R.cy, R.id === 'frost' ? 1500 : 720);
      g.addColorStop(0, R.tint + '55');
      g.addColorStop(0.6, R.tint + '22');
      g.addColorStop(1, R.tint + '00');
      ctx.fillStyle = g;
      if (R.id === 'frost') {
        ctx.save();
        ctx.translate(R.cx, R.cy);
        ctx.scale(1, 0.25);
        ctx.translate(-R.cx, -R.cy);
        ctx.fillRect(0, -1200, W, 4000);
        ctx.restore();
      } else ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    // stains, foxing, and the darker edges of an old sheet
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    for (const [x, y, r, a] of STAINS) {
      const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
      g.addColorStop(0, 'rgba(150,110,60,0)');
      g.addColorStop(0.85, 'rgba(150,105,55,' + a + ')');
      g.addColorStop(1, 'rgba(150,105,55,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
    const eg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.66);
    eg.addColorStop(0, 'rgba(120,80,40,0)');
    eg.addColorStop(1, 'rgba(110,70,35,.42)');
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // rhumb lines: the web of bearings radiating from the compass roses
    ctx.save();
    ctx.lineWidth = 1.2;
    const roses = [
      [MAEL.x, MAEL.y],
      [860, 1460],
      [3140, 1460],
      [2000, 2280],
      [2000, 640]
    ];
    roses.forEach(([rx, ry], ri) => {
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * TAU,
          main = i % 4 === 0;
        ctx.strokeStyle = main
          ? i % 8 === 0
            ? 'rgba(142,47,32,.34)'
            : 'rgba(51,38,26,.26)'
          : 'rgba(51,38,26,.13)';
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.cos(a) * 5000, ry + Math.sin(a) * 5000);
        ctx.stroke();
      }
    });
    ctx.restore();

    // sea decoration for each region, drawn before the islands so the land sits on top
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    const r = rng(11);
    // Frozen Reach: floes and pack ice
    for (let i = 0; i < 110; i++) {
      const x = 80 + r() * (W - 160),
        y = 60 + r() * 360 + r() * r() * 120;
      if (Math.hypot(x - 2020, y - 215) < 130 || (x < 840 && y < 300)) {
        continue;
      }
      const n = 5 + Math.floor(r() * 3),
        rr = 6 + r() * 16;
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + r() * 0.5,
          d = rr * (0.6 + r() * 0.5);
        k
          ? ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6)
          : ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(246,241,228,.85)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    // Ember Sea: warm water marked with a fine stipple and rising smoke
    ctx.fillStyle = 'rgba(142,47,32,.35)';
    for (let i = 0; i < 1600; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 620,
        x = 3320 + Math.cos(a) * d * 1.05,
        y = 1170 + Math.sin(a) * d * 0.95;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    // The Murk: bands of fog drawn as long wavy strokes
    ctx.strokeStyle = 'rgba(51,38,26,.42)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 46; i++) {
      const x = 110 + r() * 1000,
        y = 840 + r() * 1060,
        L = 80 + r() * 200;
      wavyLine(x, y, x + L, 4 + r() * 4, 40 + r() * 30);
    }
    // The Sleeping Sea: the slow breathing rings
    ctx.strokeStyle = 'rgba(51,38,26,.3)';
    ctx.lineWidth = 1.1;
    for (const [cx, cy] of [
      [1880, 880],
      [2200, 860],
      [1600, 960]
    ])
      for (let k = 1; k < 8; k++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, k * 38, k * 20, 0, 0, TAU);
        ctx.stroke();
      }
    // The Drowned Spires: towers just under the water, drawn dotted
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 34; i++) {
      const a = r() * TAU,
        d = 140 + r() * 440,
        x = 3330 + Math.cos(a) * d,
        y = 2400 + Math.sin(a) * d * 0.75;
      if (x > W - 60 || y > H - 60) continue;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(51,38,26,.55)';
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x - 5, y - 14);
      ctx.lineTo(x, y - 26);
      ctx.lineTo(x + 5, y - 14);
      ctx.lineTo(x + 5, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x - 12, y + 2);
      ctx.quadraticCurveTo(x, y - 2, x + 12, y + 2);
      ctx.stroke();
    }
    // The Witch Waters: lanterns floating, and the tangle of roots
    for (let i = 0; i < 60; i++) {
      const x = 160 + r() * 1060,
        y = 2040 + r() * 880;
      if (y > H - 50) continue;
      ctx.fillStyle = 'rgba(217,155,43,.8)';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(51,38,26,.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y - 3);
      ctx.lineTo(x, y - 9);
      ctx.stroke();
    }
    // The Kingdoms: ordinary sea, ordinary waves: the comfortable little marks of a well-travelled chart
    ctx.strokeStyle = 'rgba(51,38,26,.35)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 90; i++) {
      const x = 1200 + r() * 1600,
        y = 2100 + r() * 820;
      if (y > H - 50) continue;
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.quadraticCurveTo(x - 4, y - 5, x, y);
      ctx.quadraticCurveTo(x + 4, y - 5, x + 9, y);
      ctx.stroke();
    }
    ctx.restore();

    // the Maelstrom: a great ink spiral, with currents drawn into it from every side
    ctx.save();
    ctx.translate(MAEL.x, MAEL.y);
    ctx.strokeStyle = INK;
    for (let arm = 0; arm < 5; arm++) {
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let t = 0; t < 1; t += 0.004) {
        const a = (arm / 5) * TAU + t * TAU * 3.2,
          rr = MAEL.r * 1.5 * (1 - t) + 4;
        const x = Math.cos(a) * rr,
          y = Math.sin(a) * rr * 0.78;
        t ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(51,38,26,.85)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 10, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(51,38,26,.5)';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      ctx.beginPath();
      for (let t = 0; t <= 1; t += 0.05) {
        const rr = MAEL.r * (4.4 - 2.8 * t),
          aa = a + t * 0.9;
        const x = Math.cos(aa) * rr,
          y = Math.sin(aa) * rr * 0.8;
        t ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      const ex = Math.cos(a + 0.9) * MAEL.r * 1.6,
        ey = Math.sin(a + 0.9) * MAEL.r * 1.6 * 0.8,
        da = a + 0.9 + Math.PI * 0.5 + 0.3;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + Math.cos(da + 2.6) * 10, ey + Math.sin(da + 2.6) * 10);
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + Math.cos(da - 2.6) * 10, ey + Math.sin(da - 2.6) * 10);
      ctx.stroke();
    }
    ctx.restore();

    // islands: the coastal lines first (the classic engraved ripples), then the land
    ctx.save();
    ctx.strokeStyle = INK;
    for (const sh of ALL) {
      for (let k = 0; k < sh.rings.length; k++) {
        ctx.globalAlpha = 0.5 - k * 0.11;
        ctx.lineWidth = 1.1;
        ctx.stroke(sh.rings[k]);
      }
    }
    ctx.globalAlpha = 1;
    for (const sh of ALL) {
      const reg = sh.reg;
      let land =
        reg === 'frost'
          ? '#f1ebdc'
          : reg === 'ember'
            ? '#d8c3a0'
            : reg === 'murk'
              ? '#ddd2b9'
              : reg === 'witch'
                ? '#d8d3a2'
                : '#eadcb5';
      if (sh.kind === 'sunk') {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.5;
        ctx.stroke(sh.path);
        ctx.restore();
        continue;
      }
      ctx.fillStyle = land;
      ctx.fill(sh.path);
      // shading: hatching along the south-east shore, the way an engraver gives an island its weight
      ctx.save();
      ctx.clip(sh.path);
      ctx.strokeStyle = 'rgba(51,38,26,.4)';
      ctx.lineWidth = 0.9;
      const R = sh.R * 1.4;
      for (let d = -R; d < R; d += Math.max(4, R / 14)) {
        ctx.beginPath();
        ctx.moveTo(sh.x + d - R, sh.y + R * 0.5);
        ctx.lineTo(sh.x + d + R, sh.y - R * 0.5 + R);
        ctx.stroke();
      }
      ctx.fillStyle = land;
      ctx.translate(-sh.R * 0.16, -sh.R * 0.14);
      ctx.fill(sh.path);
      ctx.restore();
      ctx.lineWidth = sh.kind === 'islet' ? 1.4 : 2.2;
      ctx.stroke(sh.path);
      if (sh.kind === 'wander') {
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.globalAlpha = 0.5;
        for (const [dx, dy] of [
          [-60, -40],
          [50, 30]
        ]) {
          ctx.translate(dx, dy);
          ctx.stroke(sh.path);
          ctx.translate(-dx, -dy);
        }
        ctx.restore();
      }
    }
    // mountains, trees and marks on the bigger islands
    const r2 = rng(77);
    for (const sh of NAMED) {
      if (sh.kind === 'sunk') continue;
      if (sh.kind === 'coast') {
        for (const [k, x, y] of sh.marks) {
          if (k !== 'hill' && k !== 'tree') { glyph(k, x, y, 1.1); continue; }
          ctx.lineWidth = k === 'hill' ? 1.3 : 0.9;
          ctx.beginPath();
          if (k === 'hill') { ctx.moveTo(x - 11, y + 4); ctx.lineTo(x, y - 10); ctx.lineTo(x + 11, y + 4); ctx.moveTo(x + 3, y - 6); ctx.lineTo(x + 1, y + 4); ctx.moveTo(x + 6, y - 2); ctx.lineTo(x + 5, y + 4); }
          else { ctx.arc(x, y - 4, 3.4, 0, TAU); ctx.fillStyle = '#d7c79a'; ctx.fill(); ctx.moveTo(x, y - 0.6); ctx.lineTo(x, y + 2.5); }
          ctx.stroke();
        }
        continue;
      }
      const big = sh.R > 45;
      if (big && sh.kind !== 'volcano' && sh.kind !== 'ice') {
        const n = Math.round(sh.R / 20);
        for (let i = 0; i < n; i++) {
          const a = r2() * TAU,
            d = r2() * sh.R * 0.42,
            x = sh.x + Math.cos(a) * d - sh.R * 0.15,
            y = sh.y + Math.sin(a) * d * 0.7 - sh.R * 0.15,
            h = 8 + r2() * 10;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x - h, y);
          ctx.lineTo(x, y - h * 1.2);
          ctx.lineTo(x + h, y);
          ctx.stroke();
          ctx.lineWidth = 0.8;
          for (let q = 1; q < 4; q++) {
            ctx.beginPath();
            ctx.moveTo(x + (q * h) / 4, y - h * 1.2 + q * h * 0.3);
            ctx.lineTo(x + (q * h) / 4 - 2, y);
            ctx.stroke();
          }
        }
      }
      if (sh.reg !== 'frost' && sh.reg !== 'ember' && sh.reg !== 'drown') {
        const n = Math.round(sh.R / 7);
        for (let i = 0; i < n; i++) {
          const a = r2() * TAU,
            d = (0.35 + r2() * 0.45) * sh.R,
            x = sh.x + Math.cos(a) * d * 0.85,
            y = sh.y + Math.sin(a) * d * 0.6;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(x, y - 4, 3.4, 0, TAU);
          ctx.fillStyle = '#d7c79a';
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y - 0.6);
          ctx.lineTo(x, y + 2.5);
          ctx.stroke();
        }
      }
    }
    for (const sh of NAMED) {
      const gs = sh.kind === 'capital' ? 2.1 : sh.kind === 'volcano' ? (sh.R > 60 ? 2.6 : 1.5) : 1.5;
      if (sh.kind !== 'coast') glyph(sh.kind, sh.x + sh.R * 0.15, sh.y + sh.R * 0.15, gs);
    }
    ctx.restore();

    // the voyages: the usual routes out of Zoutmond, dotted
    ctx.save();
    ctx.strokeStyle = 'rgba(142,47,32,.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 9]);
    ctx.lineCap = 'round';
    const Z = NAMED[0];
    for (const [tx, ty, bend] of [
      [700, 2360, -0.25],
      [3320, 2420, 0.25],
      [600, 1300, 0.18],
      [3320, 1120, -0.18],
      [1690, 800, 0.12],
      [2620, 300, -0.12]
    ]) {
      const mx = (Z.x + tx) / 2,
        my = (Z.y + ty) / 2,
        dx = tx - Z.x,
        dy = ty - Z.y;
      ctx.beginPath();
      ctx.moveTo(Z.x, Z.y - Z.R * 0.6);
      ctx.quadraticCurveTo(mx - dy * bend, my + dx * bend, tx, ty);
      ctx.stroke();
    }
    ctx.restore();

    // creatures and ships, in the open water
    drawSerpent(1160, 1240, 1.3);
    drawWhale(2650, 1180, 1.15);
    drawKraken(2780, 2050, 1.05);
    drawShip(1260, 2470, 1.4, false);
    drawShip(2900, 620, 1.1, true);
    drawShip(1150, 560, 1.0, false);
    drawWhale(3700, 300, 0.8);

    // compass roses: a great one by the Maelstrom, smaller ones out at sea
    drawCompass(1200, 1880, 150, true);
    for (const [x, y] of [
      [3140, 1460],
      [2000, 2280],
      [2000, 640],
      [860, 1460]
    ])
      drawCompass(x, y, 44, false);

    // the names: seas big and spaced, islands in italic, the Maelstrom in red
    for (const R of REGIONS) {
      textArc(R.name.toUpperCase(), R.lab[0], R.lab[1], F_SC, R.size, 0.22, R.arc, INK, 0.85);
      textArc(
        'ruled by ' + R.spirit,
        R.lab[0],
        R.lab[1] + R.size * 0.82,
        F_IT,
        R.size * 0.42,
        0.04,
        R.arc * 0.6,
        INK,
        0.75
      );
    }
    textArc('THE MAELSTROM', MAEL.x, MAEL.y + MAEL.r * 1.55, F_SC, 40, 0.22, 0, RED, 0.95);
    const lbl = s > 0.11;
    for (const sh of NAMED) {
      const fs = sh.kind === 'capital' ? 30 : sh.R > 55 ? 22 : 17;
      if (!lbl && sh.kind !== 'capital') continue;
      ctx.save();
      ctx.font =
        (sh.kind === 'capital' ? '' : 'italic ') +
        fs +
        'px ' +
        (sh.kind === 'capital' ? F_SC : "'IM Fell English', Georgia, serif");
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(236,222,189,.75)';
      ctx.lineJoin = 'round';
      const ty = sh.low ? sh.low + 12 : sh.y + sh.R * 0.82 + 12;
      ctx.strokeText(sh.name, sh.x, ty);
      ctx.fillText(sh.name, sh.x, ty);
      if (sh.marks && s > 0.4) {
        ctx.font = "italic 15px 'IM Fell English', Georgia, serif";
        ctx.lineWidth = 4;
        for (const m of sh.marks) if (m[3]) ctx.strokeText(m[3], m[1], m[2] + 5), ctx.fillText(m[3], m[1], m[2] + 5);
      }
      ctx.restore();
    }

    // the title cartouche, scale and the chart-maker's notes
    ctx.save();
    const cx0 = 70,
      cy0 = 70,
      cw = 720,
      ch = 230;
    ctx.fillStyle = 'rgba(239,226,194,.94)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(cx0, cy0, cw, ch);
    ctx.strokeRect(cx0, cy0, cw, ch);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cx0 + 10, cy0 + 10, cw - 20, ch - 20);
    for (const [x, y] of [
      [cx0, cy0],
      [cx0 + cw, cy0],
      [cx0, cy0 + ch],
      [cx0 + cw, cy0 + ch]
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, TAU);
      ctx.fillStyle = '#efe2c2';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, TAU);
      ctx.fillStyle = RED;
      ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '76px ' + F_SC;
    ctx.fillText('The Wide Water', cx0 + cw / 2, cy0 + 86);
    ctx.font = 'italic 24px ' + F_RM;
    ctx.fillText('A true chart of the Seven Tempers, as sailed & set down', cx0 + cw / 2, cy0 + 148);
    ctx.font = '19px ' + F_RM;
    ctx.globalAlpha = 0.8;
    ctx.fillText('~ every sea alive, every spirit to be minded ~', cx0 + cw / 2, cy0 + 186);
    ctx.restore();
    // scale of leagues
    ctx.save();
    const sx0 = 3080,
      sy0 = 2905;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#efe2c2' : INK;
      ctx.fillRect(sx0 + i * 100, sy0, 100, 12);
      ctx.strokeRect(sx0 + i * 100, sy0, 100, 12);
    }
    ctx.fillStyle = INK;
    ctx.font = 'italic 22px ' + F_RM;
    ctx.textAlign = 'center';
    ctx.fillText('A scale of sea leagues', sx0 + 300, sy0 - 18);
    ctx.font = '18px ' + F_RM;
    for (let i = 0; i <= 6; i += 2) ctx.fillText('' + i * 10, sx0 + i * 100, sy0 + 36);
    ctx.restore();
    // marginal notes, in the chart-maker's hand
    ctx.save();
    ctx.fillStyle = INK;
    ctx.globalAlpha = 0.75;
    ctx.font = 'italic 22px ' + F_RM;
    ctx.textAlign = 'center';
    for (const [t, x, y, rot] of [
      ['Here the water sleeps. Pass quietly.', 2000, 1180, 0],
      ['Fog. Compass not to be trusted.', 640, 1990, 0],
      ['Warm water. Glows at night.', 3360, 1680, 0],
      ['Bells heard at low tide', 3120, 2880, 0],
      ['Ice closes behind the boat', 3360, 520, 0],
      ['No soundings. No bottom.', MAEL.x, MAEL.y - MAEL.r * 1.35, 0]
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillText(t, 0, 0);
      ctx.restore();
    }
    ctx.restore();
    // the frame
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.font = '15px ' + F_RM;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 1; i < 20; i++) {
      const x = (i * W) / 20;
      ctx.beginPath();
      ctx.moveTo(x, 22);
      ctx.lineTo(x, 34);
      ctx.moveTo(x, H - 22);
      ctx.lineTo(x, H - 34);
      ctx.stroke();
    }
    for (let i = 1; i < 15; i++) {
      const y = (i * H) / 15;
      ctx.beginPath();
      ctx.moveTo(22, y);
      ctx.lineTo(34, y);
      ctx.moveTo(W - 22, y);
      ctx.lineTo(W - 34, y);
      ctx.stroke();
    }
    ctx.restore();
    // a ring round whatever was tapped
    if (sel) {
      ctx.save();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3 / Math.max(0.3, s * 2);
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(sel.x, sel.y, (sel.R || sel.r || 100) * 1.35 + 20, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---------------- moving about ----------------
  let sel = null;
  const pts = new Map();
  let drag = null,
    pinch = 0,
    moved = 0;
  const toW = (px, py) => [(px - VW / 2) / view.s + view.x, (py - VH / 2) / view.s + view.y];
  function clampView() {
    const f = fitScale();
    view.s = clamp(view.s, f * 0.95, 2.2);
    const hw = VW / 2 / view.s,
      hh = VH / 2 / view.s;
    view.x = W / 2 + clamp(view.x - W / 2, -(Math.max(0, W / 2 - hw) + 60), Math.max(0, W / 2 - hw) + 60);
    view.y = H / 2 + clamp(view.y - H / 2, -(Math.max(0, H / 2 - hh) + 60), Math.max(0, H / 2 - hh) + 60);
    dirty = true;
  }
  function zoomAt(px, py, k) {
    const [wx, wy] = toW(px, py);
    view.s *= k;
    clampView();
    const [wx2, wy2] = toW(px, py);
    view.x += wx - wx2;
    view.y += wy - wy2;
    clampView();
  }
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
    } else {
      drag = [e.clientX, e.clientY];
      moved = 0;
    }
    document.getElementById('w_hint').style.opacity = 0;
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const old = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
      pinch = d;
      moved = 99;
      return;
    }
    const dx = e.clientX - old[0],
      dy = e.clientY - old[1];
    moved += Math.abs(dx) + Math.abs(dy);
    view.x -= dx / view.s;
    view.y -= dy / view.s;
    clampView();
  });
  const up = e => {
    pts.delete(e.pointerId);
    pinch = 0;
    if (pts.size === 0 && moved < 8 && drag) tap(e.clientX, e.clientY);
    if (pts.size === 0) drag = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.15 : 0.87);
    },
    { passive: false }
  );
  // for the gamepad: the chart moves under the cross in the middle, and a press is a tap there (ui/pad.js)
  WC.pan = (dx, dy) => {
    view.x += dx / view.s;
    view.y += dy / view.s;
    clampView();
    dirty = true;
  };
  WC.press = () => tap(innerWidth / 2, innerHeight / 2);
  let lastTap = 0;
  function tap(px, py) {
    const [x, y] = toW(px, py),
      now = performance.now();
    if (now - lastTap < 300) {
      zoomAt(px, py, 1.8);
      lastTap = 0;
      return;
    }
    lastTap = now;
    let hit = null,
      hd = 1e9;
    for (const sh of NAMED) {
      const d = Math.hypot(x - sh.x, (y - sh.y) / 0.82) - sh.R;
      const ld = Math.hypot(x - sh.x, y - (sh.y + sh.R * 0.82 + 22));
      const dd = Math.min(d, ld - 40);
      if (dd < 20 / view.s && dd < hd) {
        hd = dd;
        hit = sh;
      }
    }
    if (!hit && Math.hypot(x - MAEL.x, y - MAEL.y) < MAEL.r * 1.6) {
      showCard(MAEL.name, 'The centre of the Wide Water', MAEL.lore);
      sel = MAEL;
      dirty = true;
      return;
    }
    if (hit) {
      const R = RID[hit.reg];
      showCard(hit.name, R.name + ' · ' + R.spirit, hit.lore);
      sel = hit;
      dirty = true;
      return;
    }
    for (const R of REGIONS) {
      if (
        Math.abs(x - R.lab[0]) < R.name.length * R.size * 0.42 &&
        Math.abs(y - R.lab[1] - R.size * 0.3) < R.size
      ) {
        showCard(R.name, 'Spirit: ' + R.spirit + '. ' + R.temper, R.lore);
        sel = { x: R.cx, y: R.cy, R: 380 };
        dirty = true;
        return;
      }
    }
    // open sea: the first tap closes a card, the next one sets your mark
    if (document.getElementById('w_card').style.display === 'block') {
      hideCard();
      return;
    }
    const M = LOG.mark;
    if (M) {
      const mx = M.x / WS + W0.x,
        my = M.z / WS + W0.y;
      if (Math.hypot(x - mx, y - my) < 28 / view.s) {
        markClear();
        return;
      }
    }
    if (x < 30 || y < 30 || x > W - 30 || y > H - 30) return;
    const [gx, gz] = toG(x, y);
    markSet(gx, gz, '');
  }
  function showCard(t, s2, p) {
    document.getElementById('w_ct').textContent = t;
    document.getElementById('w_cs').textContent = s2;
    document.getElementById('w_cp').textContent = p;
    document.getElementById('w_card').style.display = 'block';
  }
  document.getElementById('w_mk').onclick = () => {
    if (!sel) return;
    const [gx, gz] = toG(sel.x, sel.y);
    markSet(gx, gz, sel.name || '');
    hideCard();
    WC.hide(); // (that is what he looked it up for)
  };
  // ---- the overlay: you, your mark, and the line between, redrawn every frame so the boat can pulse ----
  const ov = document.getElementById('w_ov'),
    oc = ov.getContext('2d');
  function drawOver() {
    if (ov.width !== cv.width || ov.height !== cv.height) {
      ov.width = cv.width;
      ov.height = cv.height;
    }
    oc.setTransform(1, 0, 0, 1, 0, 0);
    oc.clearRect(0, 0, ov.width, ov.height);
    const S = (x, y) => [dpr * ((x - view.x) * view.s + VW / 2), dpr * ((y - view.y) * view.s + VH / 2)],
      px = B.x,
      pz = B.z,
      [bx, by] = S(px / WS + W0.x, pz / WS + W0.y),
      t = performance.now() / 1000;
    // other files draw on the chart too (landmarks, streams, ships): WC_OVER.push((ctx, toScreen, dpr) => ...)
    for (const f of window.WC_OVER || [])
      try {
        f(oc, (x, z) => S(x / WS + W0.x, z / WS + W0.y), dpr, view.s);
      } catch (e) {}
    const M = LOG.mark;
    if (M) {
      const [mx, my] = S(M.x / WS + W0.x, M.z / WS + W0.y);
      oc.save();
      oc.strokeStyle = 'rgba(181,65,47,.85)';
      oc.lineWidth = 2.5 * dpr;
      oc.setLineDash([8 * dpr, 7 * dpr]);
      oc.lineDashOffset = -t * 20 * dpr;
      oc.beginPath();
      oc.moveTo(bx, by);
      oc.lineTo(mx, my);
      oc.stroke();
      oc.setLineDash([]);
      oc.fillStyle = '#b5412f';
      oc.strokeStyle = '#fff';
      oc.lineWidth = 2 * dpr;
      oc.beginPath();
      oc.moveTo(mx, my);
      oc.lineTo(mx - 9 * dpr, my - 22 * dpr);
      oc.arc(mx, my - 26 * dpr, 10 * dpr, Math.PI * 0.8, Math.PI * 0.2);
      oc.closePath();
      oc.fill();
      oc.stroke();
      oc.fillStyle = '#fff';
      oc.beginPath();
      oc.arc(mx, my - 26 * dpr, 3.5 * dpr, 0, TAU);
      oc.fill();
      const d = Math.hypot(M.x - px, M.z - pz);
      oc.font = `${15 * dpr}px "IM Fell English",Georgia,serif`;
      oc.textAlign = 'center';
      oc.lineWidth = 4 * dpr;
      oc.strokeStyle = 'rgba(239,226,194,.9)';
      const lb =
        (M.name ? M.name + ' · ' : '') + (d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m');
      oc.strokeText(lb, mx, my + 18 * dpr);
      oc.fillStyle = '#7a2a1c';
      oc.fillText(lb, mx, my + 18 * dpr);
      oc.restore();
    }
    // you: a pulsing red ring, a boat that points your way, and the word
    const p = (t % 1.6) / 1.6;
    oc.save();
    oc.strokeStyle = `rgba(226,87,63,${(1 - p).toFixed(2)})`;
    oc.lineWidth = 3 * dpr;
    oc.beginPath();
    oc.arc(bx, by, (14 + 40 * p) * dpr, 0, TAU);
    oc.stroke();
    oc.fillStyle = 'rgba(226,87,63,.22)';
    oc.beginPath();
    oc.arc(bx, by, 16 * dpr, 0, TAU);
    oc.fill();
    oc.translate(bx, by);
    oc.rotate(-B.h);
    oc.fillStyle = '#c0392b';
    oc.strokeStyle = '#fff';
    oc.lineWidth = 2 * dpr;
    oc.beginPath();
    oc.moveTo(0, -15 * dpr);
    oc.lineTo(9 * dpr, 11 * dpr);
    oc.lineTo(0, 6 * dpr);
    oc.lineTo(-9 * dpr, 11 * dpr);
    oc.closePath();
    oc.fill();
    oc.stroke();
    oc.restore();
    if (WC.n > 5 || LOG.mark) return; // (the first few times; after that the red boat says it, and the word lay over the names)
    oc.save();
    oc.font = `${17 * dpr}px "IM Fell English",Georgia,serif`;
    oc.textAlign = 'center';
    oc.lineWidth = 4 * dpr;
    oc.strokeStyle = 'rgba(239,226,194,.95)';
    oc.strokeText('You are here', bx, by - 26 * dpr);
    oc.fillStyle = '#7a2a1c';
    oc.fillText('You are here', bx, by - 26 * dpr);
    oc.restore();
  }
  function hideCard() {
    document.getElementById('w_card').style.display = 'none';
    if (sel) {
      sel = null;
      dirty = true;
    }
  }
  document.getElementById('w_cx').onclick = hideCard;
  document.getElementById('w_zin').onclick = () => zoomAt(VW / 2, VH / 2, 1.4);
  document.getElementById('w_zout').onclick = () => zoomAt(VW / 2, VH / 2, 1 / 1.4);
  // (it said "to my boat" and always showed the whole world: now your boat, and the whole world if you were there already)
  document.getElementById('w_fit').onclick = () => {
    if (Math.hypot((B.x / WS + W0.x - view.x) * view.s, (B.z / WS + W0.y - view.y) * view.s) > 60 || view.s < fitScale() * 1.6) return WC.home();
    view.x = W / 2;
    view.y = H / 2;
    view.s = fitScale();
    clampView();
  };
  // the legend: every sea and its spirit, and the world data
  const lg = document.getElementById('w_legend');
  document.getElementById('w_leg').onclick = () => {
    lg.style.display = 'flex';
  };
  document.getElementById('w_lgX').onclick = () => {
    lg.style.display = 'none';
  };
  lg.addEventListener('pointerdown', e => {
    if (e.target === lg) lg.style.display = 'none';
  });
  {
    const L = document.getElementById('w_lgList');
    REGIONS.slice()
      .reverse()
      .forEach(R => {
        const d = document.createElement('div');
        d.className = 'r';
        const b = document.createElement('b');
        b.textContent = R.name;
        const i = document.createElement('i');
        i.textContent = 'Spirit: ' + R.spirit + '. ' + R.temper;
        const sp = document.createElement('span');
        sp.textContent = R.lore;
        d.append(b, i, sp);
        L.append(d);
      });
    const d = document.createElement('div');
    d.className = 'r';
    const b = document.createElement('b');
    b.textContent = 'The Maelstrom';
    const sp = document.createElement('span');
    sp.textContent = MAEL.lore;
    d.append(b, sp);
    L.append(d);
  }
  // world data, so the game can build its sea from this chart: 1 chart unit = 10 m of game sea
  {
    const data = {
      world: 'The Wide Water',
      unit: '1 chart unit = 10 m',
      size: [W, H],
      maelstrom: { x: MAEL.x, y: MAEL.y, r: MAEL.r },
      regions: REGIONS.map(R => ({
        id: R.id,
        name: R.name,
        spirit: R.spirit,
        temper: R.temper,
        centre: [R.cx, R.cy]
      })),
      islands: NAMED.map(sh => ({
        name: sh.name,
        region: sh.reg,
        kind: sh.kind,
        x: sh.x,
        y: sh.y,
        r: sh.R,
        lore: sh.lore
      })),
      islets: ISLETS.map(sh => ({
        region: sh.reg,
        x: Math.round(sh.x),
        y: Math.round(sh.y),
        r: Math.round(sh.R)
      }))
    };
    window.WIDE = data;
  }

  function frame() {
    if (WC.open) {
      if (dirty) draw();
      try {
        drawOver();
      } catch (e) {}
    }
    requestAnimationFrame(frame);
  }
  resize();
  if (VH > VW * 1.2) {
    view.s = VH / (H + 60);
    view.x = 2000;
    view.y = H / 2;
  } else view.s = fitScale();
  clampView();
  (document.fonts && document.fonts.load
    ? Promise.all([
        document.fonts.load('40px "IM Fell English SC"'),
        document.fonts.load('italic 20px "IM Fell English"'),
        document.fonts.load('20px "IM Fell English"')
      ]).catch(() => {})
    : Promise.resolve()
  ).then(() => {
    dirty = true;
  });
  setTimeout(() => {
    dirty = true;
  }, 1500);
  requestAnimationFrame(frame);
  setTimeout(() => (document.getElementById('w_hint').style.opacity = 0), 6000);
  WC.show = () => {
    WC.open = true;
    document.getElementById('wc').classList.add('open');
    resize();
    hideCard(); // opens close in, on you
    WC.n = (LOG.hintN && (LOG.hintN.chart = (LOG.hintN.chart | 0) + 1)) || 9;
    WC.home();
  };
  WC.home = () => {
    const px = B.x,
      pz = B.z;
    view.s = Math.max(fitScale() * 2.6, Math.min(VW, VH) / 650);
    view.x = px / WS + W0.x;
    view.y = pz / WS + W0.y;
    clampView();
    dirty = true;
  };
  WC.hide = () => {
    WC.open = false;
    document.getElementById('wc').classList.remove('open');
  };
})();
