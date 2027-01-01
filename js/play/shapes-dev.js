// =====================================================================
//  DEV > "Shapes (tryout)": islands of another shape and large ones made of parts, to sail round and judge. They are not in the game:
//  - their files (SHAPES_FILES) are fetched at the first tap, not before
//  - they exist from that tap until the page is loaded again; that is what "Back to the game" does
//  - from the moment they are there nothing is saved any more (SAVE.off, core/save.js): the voyage goes on where it was before the tap
//  How they are made: islands/island-shape.js, island-parts.js, island-levels.js. Tests: tests/shapes.js, big.js, big-robot.js, tryout.js
// =====================================================================
const SHAPES_FILES = ['islands/shapes-tryout.js', 'islands/big-tryout.js', 'islands/big-baked.js', 'islands/shapes-baked.js', 'play/walland-race.js', 'play/walland-tide.js', 'play/walland-landings.js', 'play/walland-cove.js', 'play/walland-coast.js', 'play/walland-night.js', 'play/walland-feast.js'];
let shapesGot = null;
const shapesLoad = () =>
  shapesGot ||
  (shapesGot = SHAPES_FILES.reduce(
    (p, f) => p.then(() => new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'js/' + f;
      s.onload = ok;
      s.onerror = () => no(new Error('could not load ' + f));
      document.body.append(s);
    })),
    Promise.resolve()
  ).then(() => {
    FAR_BAKED.push(...SHAPES_BAKED);
    farByS = null;
  }, e => {
    shapesGot = null;
    throw e;
  }));
// from here on nothing is kept
function shapesEnter() {
  if (SAVE.off) return;
  saveNow();
  SAVE.off = true;
}
const shapeObj = q => Object.assign({ t: 'island', rough: 0.7, cliff: 0.3, trees: 0.55, pal: 'green', land: true, reg: 'king', main: false, lore: '' }, q);
function shapesPut(L) {
  shapesEnter();
  let id = 1 + Math.max(...D.objs.map(o => o.id || 0));
  for (const q of L) D.objs.push(Object.assign({ id: id++ }, shapeObj(q)));
  fadeEnd();
  LABQ.job = null;
  syncWorld();
  if (typeof TRF !== 'undefined') TRF.routes = {}; // (ships look for a clear way again)
  if (LAND.warm !== true) {
    // (the materials for the change from one level to another, made ready before they are needed)
    LAND.warm = true;
    const g = new THREE.Group(), geo = new THREE.BufferGeometry();
    for (const n of ['position', 'normal', 'color']) geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(9), 3));
    for (const n of ['aSh', 'aE']) geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(12), 4));
    for (const k of ['near', 'rock', 'big']) for (const on of [0, 1]) g.add(new THREE.Mesh(geo, LAND.fade(k, on)));
    g.add(new THREE.Mesh(geo, LAND.big()));
    if (typeof compileSafe === 'function') compileSafe(g, camera, scene).catch(() => {});
  }
}
// the six small ones, all together, south of the Kingdoms
function shapesAdd() {
  if (!ISL.some(e => e.o.form && !e.o.big)) shapesPut(SHAPES_TRY);
}
// a large one (one at a time: they lie in the same water)
function bigAdd(name) {
  if (ISL.some(e => e.o.big === name)) return;
  D.objs = D.objs.filter(o => !o.big);
  shapesPut(bigObjs(name));
  const S = BIG[name], Q = bigQuick(name);
  if (!Q) return;
  // the paper chart, with its true coast
  const g = (p, x, z, n) => [p, S.x + x, S.z + z, n], rg = rng(S.seed + 5), M = [], O = Q.O, N = O.length;
  for (const h of S.hills || []) M.push(g('hill', h[0], h[1]));
  for (const p of S.parts) {
    const n = (p.things || []).filter(q => Array.isArray(q) && /pine|round|palm/.test(q[0])).reduce((s, q) => s + q[1], 0);
    for (let k = 0; k < Math.min(9, n / 5); k++) { const x = p.at[0] + (rg() - 0.5) * 170, z = p.at[1] + (rg() - 0.5) * 120; if (Q.d(x, z) > 14) M.push(g('tree', x, z)); }
    const h = p.dials.hero, i = (p.things || []).some(q => q.homes > 8);
    M.push(g(i ? 'town' : h === 'Lighthouse' ? 'light' : 'none', ...(i ? p.land : p.hero || p.at), p.name));
  }
  WC.coast({
    name: S.title, reg: 'king', marks: M, pts: O.map(p => [p[0] + S.x, p[1] + S.z]),
    nrm: O.map((_, i) => { const a = O[(i + N - 1) % N], b = O[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; })
  });
}
// ---------- the buttons ----------
const SHAPES_SAY = {
  Walland: '1.2 km, eight parts. Look at: the high cliff on the north side against the meadows on the south side; the village in its bay; whether you can tell where you are.',
  DeBoog: '900 m across, a half moon round a bay open to the east. Look at: the harbour at the back of the bay, the autumn wood outside, the castle, the wreck on the southern tip.',
  Zandrug: '1.5 km, long and low. Look at: the galleon on the north beach, the drowned church off the mud, the row of mills, the red cliff. Is it worth sailing along?',
  Langeveer: 'A small long one, 340 m, lived on, with a quay.',
  'De Haak': 'A hook: an arm of rock round a bay you can lie in.',
  Sikkel: 'A small crescent with sand all round.',
  Tweeling: 'Two hills, one high and one low, joined by a neck you can look over.',
  'De Kloof': 'A high island with a deep inlet: sail into the middle of it.',
  'De Rug': 'A small ridge that runs out into the sea in a tail of rocks.'
};
function shapesGo(name) {
  if (typeof devShut === 'function') devShut();
  hint('fetching the island');
  return shapesLoad().then(
    () => {
      if (BIG[name]) {
        bigAdd(name);
        const S = BIG[name], q = S.from;
        devTo(S.x + q[0], S.z + q[1]);
        B.h = q[2];
      } else {
        shapesAdd();
        const e = ISL.find(q => q.o.name === name), F = e.o.form, l = F.land || [0, 1],
          a = F.kind === 'hook' ? Math.PI * 0.93 : F.kind === 'long' ? 1.45 : F.keep ? 0 : Math.atan2(l[1], l[0]),
          free = d => { for (let q = 0; q < 16; q++) if (groundH(e.o.x + Math.cos(a) * d + Math.cos(q * 0.393) * 45, e.o.z + Math.sin(a) * d + Math.sin(q * 0.393) * 45) > -2) return false; return true; };
        let d = F.kind === 'long' ? 40 : e.o.r * 0.6;
        while (!free(d) && d < 500) d += 5;
        devTo(e.o.x + Math.cos(a) * d, e.o.z + Math.sin(a) * d);
        B.h = Math.atan2(-(e.o.x - B.x), -(e.o.z - B.z));
      }
      hint('Tryout: from now on nothing is saved. DEV, "Back to the game" takes you back.');
    },
    () => hint('the island did not arrive: check the connection')
  );
}
// the race round Walland (play/walland-race.js): straight to its start line. Each time from here the wind comes from another side (deg: from where)
const RACE_WINDS = [180, 0, 90, 270];
let raceWindN = 0;
function wallandRace(len, deg) {
  if (typeof devShut === 'function') devShut();
  return shapesLoad().then(
    () => {
      if (!ISL.some(e => e.o.big === 'Walland')) bigAdd('Walland'), wtdSet(0.5, true); // (the first one at half water, as the race was made; after that as the tide stands. It stands still while you race)
      // (the clock of the day is kept where you can see the water: the race is about reading it)
      if (WX.tod < 0.3 || WX.tod > 0.72) WX.tod = 0.42;
      wrcGo(len, deg === undefined ? RACE_WINDS[raceWindN++ % 4] : deg);
    },
    () => hint('the island did not arrive: check the connection')
  );
}
// the landings of Walland (play/walland-landings.js). what: 'job' tied up at the village, the glass still on its quay; 'cape', 'hut': just off them; 'night': the lamp burns
const LAMP_WINDS = [225, 0, 135];
let lampWindN = 0;
function wallandLand(what) {
  if (typeof devShut === 'function') devShut();
  hint('fetching the island');
  return shapesLoad().then(
    () => {
      bigAdd('Walland');
      if (wrcBusy()) wrcOff();
      wrcCard(null);
      if (LND.st !== 'sail') lndBar(null), (LND.st = 'sail'), document.body.classList.remove('docking');
      if (B.anchor) toggleAnchor();
      lndLose();
      LND.s = LND_NEW();
      LND.wait = 0;
      LND.dark = 0;
      D.sail.windWander = 0;
      if (what === 'job' || Math.abs(wrapA(WX.loc.wf)) > 9) D.sail.windDir = LAMP_WINDS[lampWindN++ % LAMP_WINDS.length];
      WX.tod = what === 'night' ? 0.92 : what === 'job' ? 0.6 : 0.42;
      const S = LND.S, at = { job: [52, 118, 0.6], cape: LND.side === 'north' ? [640, -80, 1.2] : [610, 170, 0.8], hut: [240, 226, -1.5], night: [330, 330, -0.9] }[what];
      if (what === 'night') LND.s.j = 4;
      devTo(S.x + at[0], S.z + at[1]);
      B.h = at[2];
      B.speed = what === 'job' ? 0 : 4;
      if (what !== 'job') return;
      // (tied up: the harbourmaster speaks first, then the glass is the first row)
      const V = ISL.find(e => e.o.big === 'Walland' && e.o.form.i === 4), t0 = performance.now(),
        go = () => {
          if (V.lvl !== 2 && performance.now() - t0 < 9000) return setTimeout(go, 200);
          const J = V.lvl === 2 && dockBerth(V);
          if (J) Object.assign(B, { x: J.x, z: J.z, lx: J.x, lz: J.z, h: Math.atan2(-J.ix, -J.iz) }), (DOCK.tied = J);
          HBR.visit = null;
          openHarbour(V);
        };
      B.anchor || toggleAnchor();
      setTimeout(go, 300);
    },
    () => hint('the island did not arrive: check the connection')
  );
}
// the tide of Walland (play/walland-tide.js, walland-cove.js). what: 'ebb' off the flats, the water falling; 'high', 'low' where he is (or off the flats); 'cove' in front of the high cliff
function wallandTide(what) {
  if (typeof devShut === 'function') devShut();
  hint('fetching the island');
  return shapesLoad().then(
    () => {
      const S = BIG.Walland, near = ISL.some(e => e.o.big === 'Walland') && Math.hypot(B.x - S.x, B.z - S.z) < 900 && !(WTC.in > 0) && !wrcBusy();
      bigAdd('Walland');
      if (wrcBusy()) wrcOff();
      wrcCard(null);
      if (LND.st !== 'sail') lndBar(null), (LND.st = 'sail'), document.body.classList.remove('docking');
      if (WX.tod < 0.3 || WX.tod > 0.72) WX.tod = 0.42;
      WTC.in = 0;
      WKL.go = null;
      wtdSet({ ebb: 0.24, high: 0, low: 0.97, cove: 0.6 }[what], true);
      if (near && /high|low/.test(what)) return;
      if (B.anchor) toggleAnchor();
      if (what === 'ebb') (D.sail.windDir = 225), (D.sail.windWander = 0);
      const at = what === 'cove' ? [-176, -268, 3.1] : [222, 312, -0.75];
      devTo(S.x + at[0], S.z + at[1]);
      B.h = at[2];
      B.speed = 4;
      WRC.nope = 20;
    },
    () => hint('the island did not arrive: check the connection')
  );
}
// the night run (play/walland-night.js). what: 'hut' coming alongside at Krijn's at nightfall; 'cape' the cradle aboard, just before the lighthouse; 'patrol' her lantern coming towards him;
// 'cove' in front of the high cliff with it; 'after' the night after; 'pirate' by day, a black sail behind the cape
function wallandNight(what) {
  if (typeof devShut === 'function') devShut();
  hint('fetching the island');
  return shapesLoad().then(
    () => {
      bigAdd('Walland');
      if (wrcBusy()) wrcOff();
      wrcCard(null);
      if (LND.st !== 'sail') lndBar(null), (LND.st = 'sail'), document.body.classList.remove('docking');
      if (B.anchor) toggleAnchor();
      lndLose();
      if (WNH.on) wntGone();
      LND.s = LND_NEW();
      LND.s.j = 4;
      LND.s.said = 'qhk';
      LND.wait = LND.dark = WTC.in = 0;
      WNT.cr = null;
      WNT.t = WNT.seen = WNT.caught = WNT.halt = 0;
      WKL.go = null;
      WRC.nope = 20;
      D.sail.windWander = 0;
      D.sail.windDir = { hut: 225, pirate: 225 }[what] === undefined ? 200 : 225;
      const day = what === 'pirate', S = LND.S, at = { hut: [296, 214, -1.9], cape: [470, 190, -1.2], patrol: [330, -190, 1.5], cove: [-60, -240, 1.35], after: [-60, -240, 1.35], pirate: [215, 335, 1.35] }[what];
      WX.tod = day ? 0.45 : what === 'hut' ? 0.84 : 0.91;
      wtdSet(what === 'cove' || what === 'after' ? 0.7 : 0.1, true);
      LND.s.n = what === 'hut' || day ? 0 : what === 'after' ? 3 : 1;
      if (what === 'after') LND.s.cloth = 1;
      devTo(S.x + at[0], S.z + at[1]);
      B.h = at[2];
      B.speed = 4;
      const t0 = performance.now(), ready = f => { if (LND.F && WTC.made && WNG.P && LND.g.visible) return f(); if (performance.now() - t0 < 15000) setTimeout(() => ready(f), 120); };
      ready(() => {
        if (what === 'hut') lndCome('hut');
        if (what === 'patrol') wntPut('patrol', 13, -1);
        if (what === 'pirate') WNT.DAY.t = 1e9, wntPut('pirate', 0, 1);
      });
    },
    () => hint('the island did not arrive: check the connection')
  );
}
// what has changed on Walland because of him, and the feast (play/walland-feast.js). what: 'changed' off the meadows, everything he can have done is done; 'raft' tied up in the bay, the feast begins;
// 'last' all of them aboard, the light going, off the bay
const FEAST_WINDS = [225, 20, 110, 290];
let feastWindN = 0;
function wallandFeast(what) {
  if (typeof devShut === 'function') devShut();
  hint('fetching the island');
  return shapesLoad().then(
    () => {
      bigAdd('Walland');
      if (wrcBusy()) wrcOff();
      wrcCard(null);
      if (LND.st !== 'sail') lndBar(null), (LND.st = 'sail'), document.body.classList.remove('docking');
      if (B.anchor) toggleAnchor();
      lndLose();
      if (WNH.on) wntGone();
      LND.s = Object.assign(LND_NEW(), { j: 4, n: 3, r: 3, w: 1, said: 'qhkKYQ123b' });
      LND.wait = LND.dark = WTC.in = 0;
      WKL.go = null;
      WRC.nope = 20;
      FSB.s = LND.s;
      FST.mark = { mill: 1, wash: 1, mast: 1 };
      fstUndress();
      FST.rest = FST.since = 0;
      D.sail.windWander = 0;
      D.sail.windDir = what === 'changed' ? 225 : FEAST_WINDS[feastWindN++ % 4];
      const S = LND.S, at = { changed: [-120, 262, 0.7], raft: [52, 160, 0.6], last: [66, 300, 0.1] }[what];
      WX.tod = { changed: 0.45, raft: 0.66, last: 0.76 }[what];
      wtdSet(what === 'last' ? 0.85 : 0.1, true);
      devTo(S.x + at[0], S.z + at[1]);
      B.h = at[2];
      B.speed = 4;
      if (what === 'changed') return;
      const t0 = performance.now(), ready = f => { if (LND.F && WTC.made && FSB.made && LND.g.visible) return f(); if (performance.now() - t0 < 15000) setTimeout(() => ready(f), 120); };
      ready(() => {
        fstDress(true);
        if (what === 'raft') return lndCome('raft');
        fstBegin();
        FST.tod = 0.775;
        FST.G.tetje.s = 2;
        for (const k of ['ymke', 'krijn', 'auke']) FST.G[k].s = 1;
        for (const b of FST.boats) if (b.k !== 'raft') Object.assign(b, { go: true, x: 66 + 5 * (b.i % 3), z: 318 + 7 * b.i });
        for (let i = 0; i < 40; i++) FST.trail.push([66, 300 + 2 * i]);
        for (const q of FSB.sea) if (q.i % 3) q.on = 1;
      });
    },
    () => hint('the island did not arrive: check the connection')
  );
}
DEV.sections.splice(1, 0, [
  'Shapes (tryout)',
  [
    ...Object.keys(SHAPES_SAY).map(n => [{ DeBoog: 'De Boog' }[n] || n, () => shapesGo(n), SHAPES_SAY[n]]),
    ['Race: the lighthouse and back', () => wallandRace('short'), 'About three minutes, three others. Only the buoys with the light count, and they count from the shore to far out: the line is yours. Pale flat water has no wind, dark water has. Each time you tap here the wind blows from another side; Again keeps it. At high water you can cut across the flats, at low water they are dry land. From the second time in the same wind your own best round sails with you, as a pale boat.'],
    ['Race: once round Walland', () => wallandRace('lap'), 'The whole island, five to six minutes. The same line is there without this button too: off the village, over it to the east is the short race, to the west the lap.'],
    ['The lamp: a job from landing to landing', () => wallandLand('job'), 'Three to five minutes. The lighthouse is dark. Take the glass from the quay of the village; the rest you will hear. You can lie at the cape only on the side the wind does not reach: the flag stands there, and the water is pale. Each time from here the wind blows from another side.'],
    ['The lighthouse', () => wallandLand('cape'), 'Off the cape. Tie up under the flag, then Look out: what Ymke shows you is really out there, and not for long.'],
    ['The hut on the mud', () => wallandLand('hut'), 'In by the creek between the poles, slowly, or Krijn shuts his door. Grease the keel, and sail straight over the mud.'],
    ['The lamp burns (night)', () => wallandLand('night'), 'How it looks afterwards, from the south.'],
    ['The tide: high water', () => wallandTide('high'), 'Right where you are, if you are at Walland: straight over the flats, up to the hut from any side. It takes seven minutes to fall and seven to rise, by itself.'],
    ['The tide: low water', () => wallandTide('low'), 'Right where you are. Only the creek is left; a wreck stands on the edge of the mud. Run aground and she slides off by herself.'],
    ['A secret of the tide (gives it away)', () => wallandTide('cove'), 'Try to find it yourself first: somewhere round the island, near low water. This puts you in front of it, with the water low enough.'],
    ['By night: a thing for Krijn', () => wallandNight('hut'), 'At the hut, at nightfall. Take what he gives you and bring it where he says. Your lantern is out. The lamp you lit yourself sweeps over the water, and a patrol boat goes round with a lantern: what it shines on, they see. Behind a rock, close under a cliff or lying still they see you less. Seen is not lost: big boats cannot go where you can.'],
    ['By night: the lighthouse, with it aboard', () => wallandNight('cape'), 'The cape, full in the beam. There is more than one way past it.'],
    ['By night: the patrol comes towards you', () => wallandNight('patrol'), 'On the north side. To try how near she may come.'],
    ['By night: afterwards (gives it away)', () => wallandNight('after'), 'The night after it has gone well.'],
    ['By day: a black sail behind the cape', () => wallandNight('pirate'), 'Otherwise only now and then, never in a job or a race. Lose her behind rocks or over the flats, or outsail her. What she throws over to go faster is yours.'],
    ['Walland, changed by you', () => wallandFeast('changed'), 'By day, off the meadows, with everything done that leaves a mark: the lamp, the thing for Krijn, a few races. Sail east past the bay to the hut. Otherwise each comes by itself, a while after what it follows from.'],
    ['The feast', () => wallandFeast('raft'), 'You tie up at the raft in the bay and somebody comes aboard. Fetch who is waiting: where a tall flag flies. Each time from here the wind blows from another side. By itself it comes now and then, once two things on the island have changed.'],
    ['The feast: everyone aboard', () => wallandFeast('last'), 'The last stretch, into the bay at dusk.'],
    ['Back to the game', () => location.reload(), 'Loads the page again: your voyage stands where it was before you came here.']
  ],
  'Islands that are not in the game, to look at. The first three are large. While you are among them nothing is saved.'
]);
