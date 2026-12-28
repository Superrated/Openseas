// =====================================================================
//  PROGRESS: what makes Open Sea a game before there is a story.
//   - a SAILOR RANK, earned from everything you do (worked out from your save, so it never goes wrong)
//   - the HARBOUR MASTER'S GOALS: three at a time, each with a reward; finishing them all is the end of the voyage
//   - the COLLECTION: every fish, every wonder of the sea, every island; complete a set for a prize
//   - BOUNTIES: three jobs on every market board, new each day (see the market panel)
//   - the LOGBOOK button (top right) shows all of it
//  To add a goal: one line in GOALS. To add a wonder: one line in WONDERS, and set LOG.met.<id>=1 where it happens.
// =====================================================================
saveDefaults({
  stats: { earned: 0, sold: 0, bought: 0, bounties: 0, enc: {}, cured: 0 },
  met: {},
  goals: { done: {} },
  rank: 0,
  sets: {},
  bounty: { list: [], day: -1, boards: {} }
});
// ---------- the rank ----------
const RANKS = [
  ['Deckhand', 0],
  ['Sailor', 150],
  ['Navigator', 420],
  ['Captain', 850],
  ['Sea Wolf', 1500],
  ['Harbour Legend', 2400],
  ['Legend of the Wide Water', 3600]
];
function progXP() {
  const L = LOG,
    F = (L.fishing && L.fishing.caught) || {},
    fish = Object.values(F).reduce((a, b) => a + b, 0),
    kinds = Object.keys(F).length,
    finds = Object.values(L.found || {}).reduce(
      (a, f) => a + (f[0] ? 1 : 0) + (f[1] ? 1 : 0) + (f[2] ? 1 : 0) + (f[3] ? 2 : 0),
      0
    ),
    enc = Object.values(L.stats.enc).reduce((a, b) => a + b, 0);
  return (
    Object.keys(L.seen || {}).length * 8 +
    Object.keys(L.visited || {}).length * 25 +
    fish * 4 +
    kinds * 20 +
    finds * 15 +
    (L.qdone || []).length * 35 +
    (L.wins || 0) * 45 +
    (L.races || 0) * 10 +
    enc * 30 +
    ((L.open || 1) - 1) * 120 +
    Math.floor(L.stats.earned / 10) +
    L.stats.bounties * 40 +
    Object.keys(L.met).length * 15 +
    Object.keys(L.goals.done).length * 20 +
    (L.photos ? Object.keys(L.photos).length * 12 : 0)
  );
}
const rankOf = xp => {
  let r = 0;
  for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i][1]) r = i;
  return r;
};
// ---------- the goals: three on the board at once, in this order ----------
const fishKinds = () => Object.keys((LOG.fishing && LOG.fishing.caught) || {}).length,
  visitedN = () => Object.keys(LOG.visited || {}).filter(n => n !== 'Zoutmond').length;
// (eleven, one for each thing worth doing once. There were twenty-two, and half of them happened by themselves)
const GOALS = [
  [
    'fish1',
    'Catch your first fish',
    'Slow down, tap the hook, and strike when the float dips.',
    () => fishKinds() > 0,
    20
  ],
  [
    'visit1',
    'Dock at another island',
    'The chart shows the islands you have seen.',
    () => visitedN() >= 1,
    25
  ],
  [
    'quest1',
    'Help an islander',
    'Most islands have someone with a problem.',
    () => (LOG.qdone || []).length >= 1,
    30
  ],
  ['race1', 'Finish a race', 'Sail through the start gate by the buoys.', () => (LOG.races || 0) >= 1, 25],
  [
    'sea2',
    'Open the Witch Waters',
    'Dock at two islands, do two jobs, and beat Admiral Vane at Zoutmond.',
    () => (LOG.open || 1) >= 2,
    60
  ],
  [
    'photo3',
    'Take three pictures for your album',
    'Use the spyglass on whales, lighthouses, strange lights.',
    () => Object.keys(LOG.photos || {}).length >= 3,
    35
  ],
  [
    'kraken',
    'Survive the kraken',
    'Turn away from the dark rings.',
    () => (LOG.stats.enc.kraken || 0) >= 1,
    60
  ],
  ['sea5', 'Open the Ember Sea', '', () => (LOG.open || 1) >= 5, 90],
  [
    'golden',
    'Catch a golden bream',
    'Rare, anywhere. Patience.',
    () => (LOG.fishing.caught['golden bream'] || 0) > 0,
    80
  ],
  ['allseas', 'Open every sea', '', () => (LOG.open || 1) >= SEA_ORDER.length, 120],
  [
    'heart',
    'Sail into the heart of the Maelstrom',
    'The centre of the Wide Water. Bring a strong boat.',
    () => !!LOG.met.maelheart,
    200
  ]
];
function goalsActive() {
  return GOALS.filter(g => !LOG.goals.done[g[0]]).slice(0, 3);
}
// ---------- the collection ----------
const WONDERS = [
  ['whale', 'A whale'],
  ['dolphins', 'Dolphins at the bow'],
  ['kraken', 'The kraken'],
  ['pirates', 'Pirates'],
  ['whirl', 'A whirlpool'],
  ['spout', 'A waterspout'],
  ['wave', 'A great wave'],
  ['lightning', 'Something in the lightning'],
  ['cog', 'A trading cog'],
  ['wisps', 'The wisp lights'],
  ['salvage', 'Salvage from the drowned spires'],
  ['ice', 'Ice closing in'],
  ['vent', 'A hot vent'],
  ['shoal', 'A boiling shoal'],
  ['fisher', 'A lone fisher'],
  ['crate', 'A drifting crate'],
  ['rainbow', 'A rainbow'],
  ['treasure', 'Buried treasure'],
  ['maelheart', 'The heart of the Maelstrom']
];
function collSets() {
  const F = LOG.fishing.caught,
    isl = ISL.filter(e => e.o.land !== false);
  return [
    {
      id: 'fish',
      name: 'Fish of the Wide Water',
      items: FISH.list.map(f => [f.id, f.id, !!F[f.id]]),
      reward: 150
    },
    {
      id: 'wonders',
      name: 'Wonders of the sea',
      items: WONDERS.map(w => [w[0], w[1], !!LOG.met[w[0]]]),
      reward: 200
    },
    ...SEA_ORDER.filter(s => s !== 'mael').map(s => ({
      id: 'isl_' + s,
      name: 'Islands of ' + SEA_NAME[s],
      items: isl.filter(e => e.o.reg === s).map(e => [e.o.name, e.o.name, !!(LOG.visited || {})[e.o.name]]),
      reward: 100
    }))
  ];
}
// where and when a fish bites, in a few words
function fishHint(id) {
  const f = FISH.list.find(q => q.id === id);
  if (!f) return '';
  const seas = f.seas === '*' ? 'anywhere' : f.seas.map(s => SEA_NAME[s].replace(/^The /, '')).join(', ');
  return seas + (f.when === 'any' ? '' : f.when === 'storm' ? ' · in a storm' : ' · by ' + f.when) + (f.w < 1 ? ' · very rare' : '');
}
// its shape: every kind a little different, drawn from its name
function fishShape(id) {
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
    r = k => ((h >>> k) % 100) / 100,
    ray = /ray|sole/.test(id),
    eel = /eel/.test(id),
    b = eel ? 3 : ray ? 10 : 5.5 + 4 * r(3),
    L = eel ? 27 : 21 + 5 * r(7),
    x0 = 24 - L / 2 - 2,
    x1 = x0 + L,
    fin = 3 + 4 * r(11);
  return (
    '<svg viewBox="0 0 48 24" aria-hidden="true"><path d="M' + x0 + ' 12Q' + (x0 + L * 0.35) + ' ' + (12 - b * 1.3).toFixed(1) + ' ' + x1 + ' 12L' + (x1 + 7) + ' ' + (12 - fin).toFixed(1) + 'L' + (x1 + 5) + ' 12L' + (x1 + 7) + ' ' + (12 + fin).toFixed(1) + 'L' + x1 + ' 12Q' + (x0 + L * 0.35) + ' ' + (12 + b * 1.3).toFixed(1) + ' ' + x0 + ' 12Z"/><circle cx="' + (x0 + 4.5) + '" cy="11" r="1"/></svg>'
  );
}
// ---------- noticing the wonders as they happen ----------
let _progT = 0,
  _rankShown = null;
function progMet(id) {
  if (LOG.met[id]) return;
  LOG.met[id] = 1;
  saveLogSoon();
  const w = WONDERS.find(q => q[0] === id);
  if (w) {
    ping(990); // (the collection has it: no words)
  }
}
function progNotice() {
  const near = (x, z, r) => Math.hypot(x - B.x, z - B.z) < r;
  if (typeof WH !== 'undefined' && WH.g && WH.g.visible && near(WH.g.position.x, WH.g.position.z, 180))
    progMet('whale');
  if (typeof DOL !== 'undefined' && DOL.k > 0.5) progMet('dolphins');
  if (ENC.cur && ['kraken', 'pirates', 'whirl'].includes(ENC.cur.k)) progMet(ENC.cur.k);
  if (typeof SPOUT !== 'undefined' && SPOUT.m && SPOUT.m.visible && near(SPOUT.x, SPOUT.z, 400))
    progMet('spout');
  if (DREAD.wave && DREAD.wave.d < 60) progMet('wave');
  if (DREAD.reveal) progMet('lightning');
  if (LOG.spec.hails > 0) progMet('cog');
  if (LOG.spec.wisps > 0) progMet('wisps');
  if (Object.keys(LOG.spec.salv).length) progMet('salvage');
  if (SPEC.ice > 0.4 && SPEC.sea === 'frost') progMet('ice');
  if (SPEC.hot > 0 && SPEC.sea === 'ember') progMet('vent');
  if (LOG.sights.shoals > 0) progMet('shoal');
  if (LOG.sights.chats > 0) progMet('fisher');
  if (LOG.sights.crates > 0) progMet('crate');
  if (typeof RBW !== 'undefined' && RBW.k > 0.4) progMet('rainbow');
  if (typeof MZ === 'function') {
    const m = MZ();
    if (Math.hypot(m.x - B.x, m.z - B.z) < m.r * 0.6) progMet('maelheart');
  }
}
// ---------- every half second: goals, sets, rank ----------
function progTick(dt) {
  _progT -= dt;
  if (_progT > 0) return;
  _progT = 0.5;
  if (time > 6 && !(typeof MENU !== 'undefined' && MENU.title)) progNotice();
  for (const g of goalsActive()) {
    let ok = false;
    try {
      ok = g[3]();
    } catch (e) {}
    if (ok) {
      LOG.goals.done[g[0]] = 1;
      coins(g[4]);
      placeEl.textContent = 'Goal: ' + g[1];
      placeEl.style.opacity = 1;
      placeT = 3.5;
      ping(784);
      setTimeout(() => ping(1047), 160);
      saveLog();
      const nx = goalsActive()[2];
      if (g[0] === 'heart') setTimeout(progEnding, 4500);
      break;
    }
  }
  for (const s of collSets()) {
    if (LOG.sets[s.id] || !s.items.length) continue;
    if (s.items.every(q => q[2])) {
      LOG.sets[s.id] = 1;
      coins(s.reward, 'a full page in the logbook: ' + s.name);
      musicLift(1.2);
    }
  }
  // (no ranks to earn any more: how far you've come is how many seas are open. LOG.rank follows that, so
  //  the boats you can buy and how dangerous the sea gets still grow with the story)
  LOG.rank = Math.max(0, Math.min(RANKS.length - 1, (LOG.open || 1) - 1));
  progBadge();
}
// the little badge under the purse: rank and the next goal
function progBadge() {
  const el = $('rankB');
  if (!el) return;
  if (el.style.display !== 'none') el.style.display = 'none'; // (the rank badge is gone)
  return;
  const xp = progXP(),
    r = rankOf(xp),
    nx = RANKS[r + 1],
    g = goalsActive()[0];
  el.innerHTML =
    '<b>' +
    RANKS[r][0] +
    '</b>' +
    (nx
      ? ' <i style="display:inline-block;width:44px;height:4px;border-radius:2px;background:rgba(246,239,224,.25);vertical-align:middle;margin-left:4px"><i style="display:block;height:4px;border-radius:2px;background:#f6d77a;width:' +
        Math.round((100 * (xp - RANKS[r][1])) / (nx[1] - RANKS[r][1])) +
        '%"></i></i>'
      : '');
}
// ---------- the logbook ----------
// the logbook: other features add to these lists instead of patching openLogbook
//  LOGBOOK_OPEN:     fn(tab)              whenever the logbook opens
//  LOGBOOK_TABS:     {id, name, draw(box)} a tab of its own
//  LOGBOOK_SECTIONS: {tab, draw(box)}      more on an existing tab, after what is there
const LOGBOOK_OPEN = [],
  LOGBOOK_TABS = [],
  LOGBOOK_SECTIONS = [];
function logSections(tab, box) {
  for (const S of LOGBOOK_SECTIONS)
    if (S.tab === tab)
      try {
        S.draw(box);
      } catch (err) {
        console.error(err);
      }
}
function openLogbook(tab) {
  tab = tab || 'story';
  for (const f of LOGBOOK_OPEN)
    try {
      f(tab);
    } catch (err) {
      console.error(err);
    }
  const box = $('pnlB');
  box.innerHTML = '';
  const xp = progXP(),
    r = rankOf(xp),
    nx = RANKS[r + 1];
  const head = document.createElement('div');
  head.innerHTML =
    '<h3>Logbook</h3><p class="sub">' +
    Math.min(7, LOG.open || 1) +
    ' of 7 seas on your chart' +
    ' · day ' +
    ((LOG.food && LOG.food.day) || 1) +
    '</p>';
  box.append(head);
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  for (const [k, n] of [
    ...LOGBOOK_TABS.filter(t => t.id === 'story').map(t => [t.id, t.name]), // (the story is what it is about)
    ['goals', 'Goals'],
    ['finds', 'Finds'],
    ['album', 'Album'],
    ['coll', 'Collection'],
    ...LOGBOOK_TABS.filter(t => t.id !== 'story').map(t => [t.id, t.name])
  ]) {
    const b = document.createElement('button');
    b.textContent = n;
    if (k === tab) b.className = 'on';
    b.onclick = () => openLogbook(k);
    tabs.append(b);
  }
  box.append(tabs);
  const p = (html, cls) => {
    const d = document.createElement('p');
    if (cls) d.className = cls;
    d.innerHTML = html;
    box.append(d);
    return d;
  };
  const extra = LOGBOOK_TABS.find(t => t.id === tab);
  if (extra) {
    extra.draw(box);
    logSections(tab, box);
    $('pnl').style.display = 'flex';
    return;
  }
  if (tab === 'goals') {
    for (const g of goalsActive())
      p(
        '<b>' +
          g[1] +
          '</b> <span class="sub">· ' +
          g[4] +
          ' coins</span>' +
          (g[2] ? '<br><span class="sub">' + g[2] + '</span>' : ''),
        'goal'
      );
    const done = GOALS.filter(g => LOG.goals.done[g[0]]);
    p(
      '<span class="sub">' +
        done.length +
        ' of ' +
        GOALS.length +
        ' goals done' +
        (done.length ? ': ' + done.map(g => g[1].toLowerCase()).join(' · ') : '') +
        '</span>'
    );
    const B2 = LOG.bounty.list;
    if (B2.length) {
      const h = document.createElement('div');
      h.className = 'th';
      h.textContent = 'Your bounties';
      box.append(h);
      for (const q of B2)
        p(
          '<b>' +
            bountyText(q) +
            '</b><br><span class="sub">hand in at ' +
            q.isl +
            ' · ' +
            bountyPays(q) +
            ' coins</span>'
        );
    }
  } else if (tab === 'coll') {
    for (const s of collSets()) {
      if (!s.items.length) continue;
      const n = s.items.filter(q => q[2]).length;
      const h = document.createElement('div');
      h.className = 'th';
      h.innerHTML =
        s.name +
        '<span class="cn">' +
        (LOG.sets[s.id] ? 'complete ✓' : n + ' / ' + s.items.length) +
        '</span>';
      box.append(h);
      const bar = document.createElement('div');
      bar.className = 'cbar';
      bar.innerHTML = '<i style="width:' + Math.round((100 * n) / s.items.length) + '%"></i>';
      box.append(bar);
      const c = document.createElement('div');
      c.className = 'chips';
      const left = s.items.filter(q => !q[2]).length;
      if (s.id === 'fish') {
        c.className = 'fishes';
        c.innerHTML = s.items.map(q => '<div class="' + (q[2] ? 'got1' : 'no1') + '">' + fishShape(q[0]) + '<b>' + (q[2] ? q[1] : '?') + '</b><small>' + fishHint(q[0]) + '</small></div>').join('');
      } else c.innerHTML = s.items.filter(q => q[2]).map(q => '<span class="chip">' + q[1] + '</span>').join('') + (left ? '<span class="rw">' + left + ' more out there</span>' : '');
      if (!LOG.sets[s.id]) c.insertAdjacentHTML('beforeend', '<span class="rw">' + s.reward + ' coins when full</span>');
      box.append(c);
    }
  } else if (tab === 'album') {
    const P = LOG.photos || {},
      ks = Object.keys(P);
    if (!ks.length)
      p(
        '<span class="sub">No pictures yet. Tap the spyglass when something is in view.</span>'
      );
    p('<span class="sub">A new picture of something at sea is worth 25 coins, an island 8. Look for whales, lighthouses, other ships, the wonders, and strange lights.</span>');
    const grid = document.createElement('div');
    grid.className = 'album';
    for (const k of ks) {
      const d = document.createElement('div');
      d.innerHTML = (P[k].img ? '<img src="' + P[k].img + '">' : '') + '<span>' + P[k].name + '</span>';
      grid.append(d);
    }
    box.append(grid);
  } else {
    openJournal();
    // (the finds page makes its own sheet: give it the logbook's title and tabs)
    const own = box.querySelector('h3');
    if (own) own.remove();
    box.prepend(head, tabs);
    logSections(tab, box);
    return;
  }
  logSections(tab, box);
  $('pnl').style.display = 'flex';
}
// ---------- the ending (no story yet): the heart of the Maelstrom ----------
function progEnding() {
  const box = $('pnlB');
  box.innerHTML =
    '<h3>The heart of the Wide Water</h3><p>The water goes still. Every sea you crossed turns slowly round you, and for a moment you can see all of them at once.</p><p class="sub">You have sailed the whole of the Wide Water. ' +
    'Day ' +
    ((LOG.food && LOG.food.day) || 1) +
    ' · ' +
    Object.keys(LOG.visited || {}).length +
    ' islands · ' +
    Object.keys(LOG.fishing.caught).length +
    ' kinds of fish · ' +
    Object.keys(LOG.met).length +
    ' wonders.</p><p class="sub">The voyage goes on. There is always one more island.</p><p class="sub" style="margin-top:14px">Open Sea · made by Wim</p>';
  $('pnl').style.display = 'flex';
  musicLift(2);
}
// ---------- hooks: what counts ----------
{
  const _c = coins;
  coins = function (n, why) {
    if (n > 0) LOG.stats.earned += n;
    return _c(n, why);
  };
}
{
  const _m = mktNote;
  mktNote = function (e, g, w) {
    if (w === 's') {
      LOG.stats.sold++;
      if (g === 'salted fish' || g === 'smoked fish') LOG.stats.cured++;
    } else LOG.stats.bought++;
    return _m(e, g, w);
  };
}
{
  const _s = saltFish;
  saltFish = function (m) {
    const n = _s(m);
    if (n) LOG.stats.cured += n;
    return n;
  };
}
{
  const _e = encEnd;
  encEnd = function (win, text, reward) {
    const E = ENC.cur;
    if (E && win) {
      LOG.stats.enc[E.k] = (LOG.stats.enc[E.k] || 0) + 1;
      if (E.k === 'bottle') progMet('treasure');
    }
    return _e(win, text, reward);
  };
}
// the HUD: a logbook button and the rank badge
{
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bLog';
  b.textContent = 'Log';
  document.body.append(b);
  b.onclick = () => openLogbook();
  const d = document.createElement('div');
  d.id = 'rankB';
  document.body.append(d);
}

// =====================================================================
//  BOUNTIES: every market has a board with three jobs; it is posted again each new day.
//   deliver: bring goods bought elsewhere · catch: bring a kind of fish · cured: bring salted or smoked fish
//  Take up to three at a time; hand them in at the island that posted them.
// =====================================================================
function bountyBoard(e) {
  const day = (LOG.food && LOG.food.day) || 1,
    key = e.o.name,
    B0 = LOG.bounty.boards;
  if (B0[key] && B0[key].day === day) return B0[key].jobs;
  const r = rng(((hashS ? hashS(key) : key.length * 977) + day * 7919) >>> 0),
    L = priceList(e),
    // (only what this island does not sell and another market that is open does: play/trade.js, goodsAt)
    had = g => !isFish(g) && !e.lab.econ.sells.some(q => q[0] === g) && !L.sells.some(q => q[0] === g) && goodsAt(g, e.o.reg, key).length > 0,
    wants = Object.keys(L.buys).filter(had),
    goods = Object.keys(BASEP).filter(had);
  const sea = e.o.reg || 'king',
    fishHere = FISH.list.filter(
      f => (f.seas === '*' || f.seas.includes(sea)) && f.when === 'any' && f.price < 20
    ),
    jobs = [];
  for (let k = 0, tries = 0; k < 3; k++) {
    const t = r();
    let j;
    if (t < 0.4 && goods.length) {
      const g =
          wants.length && r() < 0.6
            ? wants[Math.floor(r() * wants.length)]
            : goods[Math.floor(r() * goods.length)],
        n = 2 + Math.floor(r() * 3);
      j = { kind: 'deliver', good: g, n, pay: Math.round(BASEP[g] * n * 1.7 + 15) };
    } else if (t < 0.8 && fishHere.length) {
      const f = fishHere[Math.floor(r() * fishHere.length)],
        n = 1 + Math.floor(r() * 3);
      j = { kind: 'catch', good: f.id, n, pay: Math.round((BASEP[f.id] || f.price) * n * 1.7 + 14) };
    } else {
      const n = 2 + Math.floor(r() * 3);
      j = { kind: 'cured', good: 'salted fish', n, pay: Math.round(BASEP['smoked fish'] * n * 1.3 + 20) };
    }
    if (jobs.some(q => q.good === j.good) && tries++ < 8) {
      k--; // (not the same thing twice on one board)
      continue;
    }
    j.isl = key;
    j.id = key + ':' + day + ':' + k;
    jobs.push(j);
  }
  B0[key] = { day, jobs };
  saveLogSoon();
  return jobs;
}
// (an older save may have promised goods that nobody sells, dressed stone say: such a job goes, and the boards are written again)
saveDefaults({ btyV: 0 });
if (!LOG.btyV) {
  LOG.btyV = 1;
  LOG.bounty.boards = {};
  LOG.short = {};
  LOG.bounty.list = LOG.bounty.list.filter(q => q.kind !== 'deliver' || CHANDLER.includes(q.good) || Object.values(MKT_SELLS).some(L => L.includes(q.good)));
}
const bountyText = q =>
  q.kind === 'cured'
    ? 'Bring ' + q.n + ' salted or smoked fish'
    : q.kind === 'catch'
      ? 'Bring ' + q.n + ' ' + q.good
      : 'Bring ' + q.n + ' ' + q.good + ' from another market';
// who asks, and why: always the same person for the same job (made from its id, so old jobs have one too)
const BTY_WHY = {
  deliver: ['“The last boat had none, and the one before that sank.”', '“I promised it to somebody. Don’t ask.”', '“Before the week is out, or my sister does it her way.”', '“I’d fetch it myself, but I get sick on a jetty.”'],
  catch: ['“My father’s birthday. He only ever wants the one thing.”', '“For the cat. All right, for me and the cat.”', '“There’s a wedding on Sunday and nobody told the cook.”', '“I dreamt about it. Three nights now.”'],
  cured: ['“For the winter shelf. You can hear the wind through it.”', '“My boys go out for a month. They’ll need it.”']
};
function bountyWho(q) {
  const F = whoOn(ISL.find(i => i.o.name === q.isl)).folk.filter(p => p.job), // (people/residents.js: a trade of their own, always the same)
    [isl, day, k] = q.id.split(':'),
    p = F[((hashS(isl + ':' + day) >>> 3) + (k | 0)) % F.length] || // (three jobs on a board, three people)
      { n: 'Somebody', job: 'on the quay' },
    W = BTY_WHY[q.kind];
  return { name: p.n + ', ' + p.job, why: W[((hashS(isl + ':' + day) >>> 11) + (k | 0)) % W.length] }; // (nor the same reason twice)
}
// what it really pays: coins() puts the sea's own pay on top (play/sea-pay.js). Every screen that names the amount asks here
const bountyPays = q => {
  const e = ISL.find(i => i.o.name === q.isl);
  return Math.round(q.pay * ((e && SEA_PAY[e.o.reg]) || 1));
};
const bountyHave = q =>
  q.kind === 'cured'
    ? (LOG.hold['salted fish'] || 0) + (LOG.hold['smoked fish'] || 0)
    : LOG.hold[q.good] || 0;
function bountyHandIn(q) {
  let n = q.n;
  if (q.kind === 'cured') {
    for (const g of ['salted fish', 'smoked fish']) {
      const t = Math.min(n, LOG.hold[g] || 0);
      if (t) {
        holdAdd(g, -t);
        n -= t;
      }
    }
  } else holdAdd(q.good, -q.n);
  LOG.bounty.list = LOG.bounty.list.filter(x => x.id !== q.id);
  LOG.stats.bounties++;
  coins(q.pay, 'bounty done');
  ping(880);
  saveLog();
}
function bountyPanel(e, box, redo) {
  if (e.lab && e.lab.name && e.lab.name.life === 'Abandoned') return;
  const jobs = bountyBoard(e),
    mine = LOG.bounty.list;
  const h = document.createElement('div');
  h.className = 'th';
  h.textContent = 'People who need something';
  box.append(h);
  const row = (txt, pay, btn, fn, dis) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + txt + '</span><i>' + pay + 'c</i>';
    const b = document.createElement('button');
    b.textContent = btn;
    b.disabled = !!dis;
    b.onclick = () => {
      fn();
      redo();
    };
    r.append(b);
    box.append(r);
  };
  for (const q of mine.filter(x => x.isl === e.o.name))
    row(
      '<b>' + bountyWho(q).name + '</b><br>' + bountyText(q) + ' · you have ' + bountyHave(q),
      bountyPays(q),
      'Hand in',
      () => bountyHandIn(q),
      bountyHave(q) < q.n
    );
  for (const q of jobs) {
    if (mine.some(x => x.id === q.id) || (LOG.bounty.taken || {})[q.id]) continue;
    row(
      '<b>' + bountyWho(q).name + '</b><br>' + bountyText(q) + '<br><span class="sub">' + bountyWho(q).why + '</span>',
      bountyPays(q),
      'Take',
      () => {
        LOG.bounty.list.push(Object.assign({}, q));
        (LOG.bounty.taken = LOG.bounty.taken || {})[q.id] = 1;
        saveLog();
        hint(bountyWho(q).name + ' is counting on you · it’s in the logbook');
      },
      mine.length >= 3
    );
  }
}
