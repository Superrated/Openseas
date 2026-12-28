// =====================================================================
//  DEV: the story and the bosses, one tap each (DEV menu → "Story & bosses").
//  Each jump opens the seas up to that point, takes you there and starts it. "Stop the boss" ends whatever
//  is running; "Reset the story" forgets every story step (your boat, coins and seas stay).
// =====================================================================
function devStop() {
  GD.tok = (GD.tok || 0) + 1;
  GD.on = null;
  gdHud(null);
  gdWash(null, 0);
  for (const g of [WITCH.g, BELLS.g, GAL.g, EMB.g, DRM.g, END.g]) g.clear();
  if (STORY.ship) {
    scene.remove(STORY.ship.m);
    STORY.ship = null;
  }
  if (END.vane) {
    scene.remove(END.vane.m);
    END.vane = null;
  }
  EMB.armed = false;
  if (EMB.music !== undefined) D.look.music = EMB.music;
  if (END.music !== undefined) D.look.music = END.music;
  END.ph = null;
  GAL.aground = 0;
  const s = $('storyScene');
  if (s) {
    s.style.opacity = 0;
    s.style.pointerEvents = 'none';
  }
}
// open the seas up to this one, go to its main harbour, a little way out
function devAt(sea) {
  devStop();
  $('pnl').style.display = 'none';
  LOG.open = Math.max(LOG.open, SEA_ORDER.indexOf(sea) + 1);
  const e = ISL.find(q => q.o.name === MAIN[sea]);
  const w = gdWater(e.o.x, e.o.z, e.o.r + 120, e.o.r + 320, -8, 120);
  if (w) devTo(w.x, w.z);
  B.h = Math.atan2(e.o.x - B.x, e.o.z - B.z); // facing out, away from the harbour
  return e;
}
function devBoss(sea) {
  const e = devAt(sea);
  delete LOG.guard[sea];
  setTimeout(() => GUARD_DEFS[sea].start(e), 300);
}
DEV.sections.unshift([
  'Story & bosses',
  [
    ['Stop the boss', devStop],
    [
      'Regatta (Vane)',
      () => {
        devStop();
        LOG.open = Math.max(LOG.open, 1);
        devToIsland('Zoutmond');
        if (regOffer()) say('Admiral Vane', '“To the start line, then. Try to keep up. You never could.”');
      }
    ],
    ['Lantern Witch', () => devBoss('witch')],
    ['Bell-Ringer', () => devBoss('drown')],
    ['Black Galleon', () => devBoss('murk')],
    [
      'Fire Under',
      () => {
        devStop();
        LOG.open = Math.max(LOG.open, 5);
        delete LOG.guard.ember;
        const A = emberArch();
        if (!A) return hint('no Ember Arch');
        let w = null;
        for (let k = 0; k < 90 && !(w && emberClear(w.x, w.z)); k++) w = gdWater(A.x, A.z, 850, 930, -6, 60) || w;
        if (!w) return hint('no open water');
        devTo(w.x, w.z);
        B.h = Math.atan2(-(A.x - B.x), -(A.z - B.z));
        emberStart(ISL.find(q => q.o.name === MAIN.ember));
      }
    ],
    [
      'Ember Arch reveal',
      () => {
        devStop();
        LOG.open = Math.max(LOG.open, 5);
        const A = emberArch();
        if (!A) return hint('no Ember Arch');
        const w = gdWater(A.x, A.z, 40, 70, -5, 100);
        if (w) devTo(w.x, w.z);
        B.h = Math.atan2(-(A.x - B.x), -(A.z - B.z));
        emberGo();
        emberReveal();
      }
    ],
    ['The night (memory)', () => { devStop(); nightPlay(() => say('', 'And back.')); }],
    ['Quiet night with Vane', () => { devStop(); LOG.story.act = 1; LOG.guard.sleep = 1; LOG.open = Math.max(LOG.open, 6); LOG.story.vane.night = 0; LOG.story.wh.has = 1; vnPlace(); }],
    ['Let go (the end)', () => letGo(() => say('', 'Let go.'))],
    ['Her things aboard', () => { for (const s in KEEP) LOG.story.keep[s] = 1; LOG.story.vane.night = 1; LOG.story.wh.has = 1; herThings(); }],
    ['Dream of Pip', () => devBoss('sleep')],
    [
      'Free the Wren',
      () => {
        devStop();
        LOG.open = Math.max(LOG.open, 7);
        delete LOG.guard.frost;
        const W = frozenShip();
        if (!W) return hint('no Frozen Ship');
        W.freed = false;
        LOG.story.wren = 0;
        const w = gdWater(W.x, W.z, 110, 200, -6, 100);
        devTo(w.x, w.z);
        B.h = Math.atan2(-(W.x - B.x), -(W.z - B.z));
        frostStart();
      }
    ],
    [
      'Vane chase',
      () => {
        devStop();
        const W = frozenShip();
        if (W) devTo(W.x + 40, W.z + 40);
        LOG.story.wren = 1;
        wrenBoard();
        chaseBegin();
      }
    ],
    [
      'Chase: williwaws',
      () => {
        devStop();
        const W = frozenShip();
        if (W) devTo(W.x + 40, W.z + 40);
        LOG.story.wren = 1;
        wrenBoard();
        chaseBegin();
        const S = END.S,
          M = END.M;
        devTo(S.x + (M.x - S.x) * 0.72, S.z + (M.z - S.z) * 0.72);
        vaneBehind(350);
      }
    ],
    [
      'The eye (Pip)',
      () => {
        devStop();
        const m = MZ();
        END.S = { x: m.x + m.r * 3, z: m.z };
        END.M = { x: m.x, z: m.z, r: m.r };
        END.D0 = m.r * 3;
        LOG.open = SEA_ORDER.length;
        LOG.story.wren = 1;
        wrenBoard();
        devTo(m.x + m.r * 0.9, m.z);
        B.h = Math.atan2(-(m.x - B.x), -(m.z - B.z));
        GD.on = 'frost';
        vaneBehind(300);
        maelBegin();
      }
    ],
    [
      'Become the wind',
      () => {
        devStop();
        LOG.story.wren = 1;
        wrenBoard();
        GD.on = 'frost';
        windBegin();
      }
    ],
    [
      'Pip’s book (after the end)',
      () => {
        devStop();
        LOG.story.end = LOG.story.end || 1;
        LOG.story.book = 0;
        LOG.story.wren = 1;
        wrenBoard();
        devToIsland('Zoutmond');
        say('', 'Dock at Zoutmond to see the book.');
      }
    ],
    [
      'Drop a drawing bottle',
      () => {
        const s = seaAt(B.x, B.z);
        delete LOG.story.draw[s];
        STORY.inSea = 999;
      }
    ],
    [
      'Reset the story',
      () => {
        devStop();
        LOG.story = { draw: {}, vane: {}, tale: {}, note: {}, act: 0, gust: 0, wren: 0, end: 0, book: 0 };
        LOG.guard = {};
        LOG.hm = {};
        saveLog();
        hint('story reset (reload to see the little boat again)');
      }
    ]
  ]
]);
// a guardian that's already been beaten never starts again (a start can be delayed: you wait for dark, a
// fade, a cut scene; if the fight was won or settled in the meantime, it stays won). DEV jumps clear
// LOG.guard first, so they still work.
for (const s of Object.keys(GUARD_DEFS)) {
  const G = GUARD_DEFS[s],
    st = G.start;
  if (typeof st !== 'function') continue;
  G.start = function () {
    if (LOG.guard[s] > 0) return;
    return st.apply(this, arguments);
  };
}
