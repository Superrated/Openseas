// =====================================================================
//  SMALL MOMENTS: what makes the story land without a word of explanation.
//   - the empty seat: in the first half hour he moves over on the bench, to make room. There is nobody to make room for.
//     Whatever you choose, from then on he sits a little to one side. (After the end it is Pip who has the helm.)
//   - her things: each keepsake he fishes out of the sea gets one look, close by, when it is quiet. Once each.
//   - the whistle can do more than one thing: he wonders aloud, once, where something would come of it (play/whistle.js)
//   - some of them open a memory you sail: MEMORY (the toy boat: play/toy-day.js)
//  Words: data/lines.txt [seat.*], [look.*], [whistle.wonder.*]
// =====================================================================
saveDefaults({ story: { seat: 0, looked: {} } });
const SMO = { seat: 0, off: 0, look: 30, won: 0 };
// quiet water, nothing going on, nobody talking: the only time for something small
// (clear of the land, but not a mile clear: in the Kingdoms there is always an island somewhere)
const smallClear = m => !ISL.some(e => e.o.land !== false && dist2(e.o.x, e.o.z) < e.o.r + m);
const smallOk = cross =>
  !dirBusy() && !SPG.on && !B.anchor && B.speed > 1.5 && smallClear(130) && !LQ.length && lineEl.style.opacity !== '1' && !(EVUI.t > 0) && !SEA3.choice && !DOCK.on && !DOCK.out &&
  !PASS.on && !KEEPS.m && !STORY.bottle && !STORY.ship && !(ECHO.wake || ECHO.ghost) && (cross || !LOG.cross) && (WX.stS || 0) < 0.4 && !(CAP.t > 0) && !LOG.story.end && RACE.state !== 'on' && RACE.state !== 'count' && !(REEL.on);
// a question that waits for you over a picture (a tap beside it changes nothing)
function askOver(shot, title, text, opts) {
  let pick = null;
  const go = () =>
    cutPlay([Object.assign({ cut: 'none', min: 600, hold: 600, lines: [''] }, shot)], () => {
      if (!pick) return go();
      pick();
    });
  go();
  seaChoice(title, text, opts.map(([l, f]) => [l, () => {
    pick = f;
    cutEnd();
  }]));
  if (SEA3.choice) SEA3.choice.classList.add('low'); // (under the picture, not over it)
}
{
  const st = document.createElement('style');
  st.textContent = 'html body.cutOn #seaChoice.low{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 14px)!important;transform:translateX(-50%)!important;left:50%!important;right:auto!important;width:min(92vw,400px)!important;z-index:80}html body.cutOn #seaChoice.low button{flex:1 1 40%}';
  document.head.append(st);
}
// ---------- the empty seat ----------
const seatFrom = () => cutBoat(2.6, 3.4, 2.6), seatLook = () => cutBoat(0.1, -1.0, 1.0);
function seatScene() {
  LOG.story.seat = 1;
  saveLogSoon();
  const L = LINES.sec['seat.open'] || [''];
  cutPlay([
    { cut: 'fade', grade: 'gold', lens: [46, 38], shake: 0.1, hush: 0.6, sail: true, min: 4.5, from: cutBoat(5, -7, 2.2), to: cutBoat(4, -5.4, 2.4), look: cutBoat(0, 0.4, 1.4), lines: L.slice(0, 1) },
    { grade: 'gold', lens: [38, 33], shake: 0.08, hush: 0.8, sail: true, min: 5, from: seatFrom(), look: seatLook(), lines: L.slice(1), at: [[0.12, () => (SMO.off = 1)]] }
  ], () =>
    askOver({ grade: 'gold', lens: [33, 28], shake: 0.06, hush: 0.9, sail: true, from: seatFrom(), look: seatLook() }, 'The empty seat', lineFrom('seat.ask') || '', [
      ['Stay where you are', () => seatEnd('stay')],
      ['Move back', () => seatEnd('back')]
    ])
  );
}
function seatEnd(k) {
  const L = LINES.sec['seat.' + k] || [''];
  if (k === 'back') SMO.off = 0;
  cutPlay([
    { cut: 'none', grade: 'gold', lens: [28, 24], shake: 0.06, hush: 1, sail: true, min: 6, from: seatFrom(), look: seatLook(), lines: L, on: () => setTimeout(() => pipSong({ v: 0.035, phrases: 1, step: 0.42, pan: 0.4 }), 1600), at: [[0.55, () => (SMO.off = 1)]] }
  ], () => {
    LOG.story.seat = k === 'stay' ? 2 : 3;
    saveLogSoon();
  });
}
// ---------- one look at each of her things ----------
// where the eye is, from the thing itself: right, up, aft (close enough that neither boom nor jib comes in between, on both tacks)
const LOOK_AT = { witch: [0.42, 0.42, -0.82], drown: [0.8, -0.1, -0.6], murk: [-0.95, 0.25, 1.0], ember: [-0.3, 1.1, -0.7], sleep: [-0.7, 0.9, 0.2], frost: [0.75, 0.3, 1.1] };
// MEMORY: the ones that open a memory you sail (docs/STORY-PLAN.md, part 2). again: he had his look before the memory existed, so only the picture
const MEMORY = { witch: () => toyPlay() }; // play/toy-day.js
function lookScene(s, again) {
  LOG.story.looked[s] = 1;
  saveLogSoon();
  const [x, y0, z] = HER[s],
    y = y0 === null ? (s === 'witch' ? 1.0 : 0.72) : y0,
    L = LINES.sec['look.' + s] || [''],
    // (a point aboard, as she lies now)
    P = (dx, dy, dz) => () => {
      const v = new THREE.Vector3(x + dx, y + dy, z + dz).applyMatrix4(boat.matrixWorld);
      return [v.x, v.y, v.z];
    },
    look = () => {
      const v = P(0, 0, 0)();
      HB.look = { x: v[0], z: v[2], p: y < 1.6 ? 0.45 : -0.25 };
      HB.lookT = 9;
    };
  // (from the first side where neither sail nor boom hangs in between)
  const E = LOOK_AT[s],
    ray = new THREE.Raycaster(),
    at = new THREE.Vector3(...P(0, 0.05, 0)()),
    clear = e => {
      const v = new THREE.Vector3(...P(...e)()),
        d = at.clone().sub(v);
      ray.set(v, d.clone().normalize());
      ray.far = d.length() - 0.25;
      ray.camera = camera;
      return ![B.main, B.jib, s === 'drown' && B.mastM].some(m => m && m.visible && ray.intersectObject(m, true).length);
    },
    [cx, cy, cz] = [E, [E[0] * 0.65, E[1], E[2] * 0.65], [-E[0], E[1], E[2]], [E[0], E[1], -E[2]], [-E[0], E[1], -E[2]], [E[0] * 1.3, E[1], 0], [-E[0] * 1.3, E[1], 0], [0.2, E[1] - 0.2, -0.75]].find(clear) || E;
  const first = { cut: 'fade', grade: 'gold', lens: [34, 26], shake: 0.06, hush: 0.6, sail: true, min: 4.5, from: P(cx, cy, cz), look: P(0, 0.05, 0), lines: again ? [''] : L.slice(0, 1), on: look };
  if (MEMORY[s]) return cutPlay([first], () => MEMORY[s]()); // (it opens a memory, and you sail that)
  cutPlay([
    first,
    { grade: 'gold', lens: [32, 25], shake: 0.08, hush: 0.8, sail: true, min: 4, from: cutFace(B.hero, { d: 2.7, a: 0.4, h: -0.3 }), look: cutEyes(B.hero, -0.06), lines: L.slice(1).length ? L.slice(1) : [''], on: look }
  ]);
}
// ---------- he wonders what the whistle would do here ----------
const WONDER = {
  glow: () => DARK > 0.5,
  bell: () => LOG.story.keep.drown,
  breeze: () => WIND.ws < 0.35
};
SEA_TICKS.push(dt => {
  // he keeps to his side of the bench
  if (B.hero && B.hero.g) {
    const want = (LOG.story.seat > 1 || SMO.off) && !(CUT.on && SMO.off === 0) && !NT.on ? -0.32 : 0;
    SMO.x = (SMO.x || 0) + (want - (SMO.x || 0)) * Math.min(1, dt * 2.2);
    B.hero.g.position.x = SMO.x;
  }
  if (LOG.story.end || !Object.keys(LOG.visited || {}).length || lessonAhead()) return;
  // the empty seat has to come inside the first half hour, so it does not wait for perfect quiet: on a crossing is fine too, and the longer
  // it takes, the shorter a silence will do. (A robot met it after 43 minutes, because it waited for the whistle first)
  {
    const S = LOG.story,
      c = LOG.clock || 0,
      gold = WX.tod > 0.66 && WX.tod < 0.84;
    if (!S.seat && !storyAfter() && (LOG.open || 1) < 4 && c > (gold ? 440 : 620)) {
      SMO.sq = smallOk(1) ? (SMO.sq || 0) + dt : 0;
      if (SMO.sq > (c > 1100 ? 1 : 4) && (SPG.last === undefined || time - SPG.last > (c > 1100 ? 15 : 45))) {
        SMO.last = time;
        return seatScene();
      }
    }
  }
  if (!smallOk()) return void (SMO.quiet = 0);
  SMO.quiet = (SMO.quiet || 0) + dt;
  if (SMO.quiet < 5 || (SPG.last !== undefined && time - SPG.last < 45) || (SMO.last !== undefined && time - SMO.last < 70)) return;
  const S = LOG.story;
  const s = Object.keys(KEEP).find(k => S.keep[k] && !S.looked[k]);
  if (s && HERT.m && HERT.k.includes(s) && !END.wren) {
    SMO.last = time;
    return lookScene(s);
  }
  const m = Object.keys(MEMORY).find(k => S.looked[k] && !S.mem[k]);
  if (m && HERT.m && HERT.k.includes(m) && !END.wren) {
    SMO.last = time;
    return lookScene(m, true);
  }
  const W = S.wh;
  if (W.met && W.n > 4 && (!storyAfter() || W.back) && time - (SMO.won || -999) > 240)
    for (const k in WONDER)
      if (!W.seen[k] && !W.hint[k] && WONDER[k]() && murmurOk()) {
        W.hint[k] = 1;
        SMO.won = SMO.last = time;
        WHI.nudge = k;
        setTimeout(() => (WHI.nudge = null), 90000);
        saveLogSoon();
        return murmur(lineFrom('whistle.wonder.' + k));
      }
});
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(
    ['The empty seat', () => { devStop(); seatScene(); }],
    ['A look at her things', () => {
      devStop();
      for (const s in KEEP) LOG.story.keep[s] = 1;
      herThings();
      const k = Object.keys(KEEP).find(q => !LOG.story.looked[q]);
      if (!k) LOG.story.looked = {};
      lookScene(k || 'witch');
    }]
  );
