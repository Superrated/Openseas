// =====================================================================
//  THE EVENT DECK: which thing turns up next at sea, chosen by one hand.
//   Encounters, sea events and sights used to run three clocks of their own, each with its own dice, so the same seven
//   kinds came round and round and the rare, lovely ones never did. Now the director says WHEN (sea/director.js) and
//   the deck says WHAT:
//    - every sea's own event comes once for sure, a couple of minutes after you sail in (OWN)
//    - what the news is about comes while it is news (people leaving, two sailors on a hatch, the wedding, the Halcyon)
//    - what you have met lately waits; what you have never met goes first
//    - near a harbour only gentle things
//   The deck remembers the last 40 things you met (LOG.deck.last), so a long voyage keeps changing.
//   A new kind: give it a weight in DECK_W (left out: 1).
// =====================================================================
saveDefaults({ deck: { last: [], own: {}, n: {} } });
const DECK_OWN = { king: 'toll', witch: 'cauldron', drown: 'ferry', murk: 'phantom', ember: 'erupt', sleep: 'mirage', frost: 'calve', mael: 'spouts' },
  DECK_W = {
    pirates: 1, cargo: 0.7, whirl: 0.6, kraken: 0.9, bottle: 0.8,
    wreck: 1.1, trader: 0.9, dolphins: 1.1, buoy: 0.6, whales: 1.2, tow: 1, lights: 2.2, spouts: 0.8,
    toll: 0.5, cauldron: 0.7, ferry: 0.7, phantom: 0.7, erupt: 0.7, mirage: 0.8, calve: 0.8,
    shoal: 0.7, fisher: 0.8,
    leaving: 7, hatch: 7, wedding: 20, halcyon: 60
  },
  DECK_SOFT = ['dolphins', 'buoy', 'shoal', 'fisher'],
  DECK = { wait: 0, gap: 0, sea: '', t: 0, cur: null };
// everything that could turn up here and now, and how much it is wanted
function deckHand() {
  const near = ISL.some(e => e.o.land !== false && Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 200),
    L = LOG.deck.last,
    s = seaAt(B.x, B.z),
    own = DECK_OWN[s],
    H = [],
    add = (type, k) => {
      let c = 0;
      for (const q of L) if (q === k) c++;
      let w = (DECK_W[k] || 1) / ((1 + c) * (1 + c));
      if (L.slice(-3).includes(k)) return;
      if (c >= 4) return; // (four times is plenty)
      if (c >= 3) w *= 0.3;
      if (!LOG.deck.n[k]) w *= 2;
      if (k === own) w = LOG.deck.own[s] ? w * 0.6 : DECK.t > 60 ? 60 : 0;
      if (w > 0) H.push({ type, k, w });
    };
  if (!near) for (const k of ENC.order) if (encAllowed(k) && !(k === 'bottle' && LOG.tmap)) add('enc', k);
  for (const k in SEV_KINDS) if ((!near || DECK_SOFT.includes(k)) && (!SEV_KINDS[k].ok || SEV_KINDS[k].ok())) add('sev', k);
  add('sight', 'shoal');
  add('sight', 'fisher');
  return H;
}
function deckStart(c) {
  if (c.type === 'enc') return encStart(c.k), !!ENC.cur;
  if (c.type === 'sight') return sightNow(c.k);
  return !!sevForce(c.k);
}
// the next thing: a draw by weight. Some need room (an island to race to, water to swim in): if one can't start, another may
function deckNext() {
  const H = deckHand();
  for (let n = 0; n < 4 && H.length; n++) {
    let u = Math.random() * H.reduce((a, c) => a + c.w, 0),
      i = 0;
    while (i < H.length - 1 && (u -= H[i].w) > 0) i++;
    const c = H.splice(i, 1)[0];
    try {
      if (deckStart(c)) return c.k;
    } catch (err) {
      console.error(err);
    }
  }
  return null;
}
// why nothing may turn up just now ('' = something may)
function deckHeld() {
  if (SIGHT.cur || dirBusy()) return 'busy';
  if (B.speed < 1.5 || B.anchor || CAP.t > 0) return 'still';
  if (RACE.state === 'on' || RACE.state === 'count' || CRS.on) return 'race';
  if ((LOG.open || 1) === 1 && (LOG.clock || 0) < 120) return 'early';
  // (in the first sea it starts even quieter: play/course.js sets the gaps)
  const s = seaAt(B.x, B.z),
    own = (LOG.open || 1) > 1 && !LOG.deck.own[s] && DECK.t > 60; // (a sea's own event need not wait so long)
  if (DIR.quiet < (own ? 28 : DIR.minGap + 4 + DECK.gap * Math.min(40, DIR.maxGap - DIR.minGap))) return 'quiet';
  if (typeof STORY !== 'undefined' && ((STORY.bottle && dist2(STORY.bottle.x, STORY.bottle.z) < 130) || STORY.ship || storyBusy())) return 'story';
  if (typeof SPG !== 'undefined' && SPG.on) return 'page';
  if (ISL.some(e => Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 110)) return 'land'; // only out in open water
  return '';
}
SEA_TICKS.push(dt => {
  // the old clocks stand still (below zero: somebody asks for one on purpose, the Event Lab)
  if (ENC.cool < 99) ENC.cool = 99;
  if (SEV.cd < 99) SEV.cd = 99;
  if (SIGHT.cd >= 0 && SIGHT.cd < 99) SIGHT.cd = 99;
  // whatever turned up, and whoever started it, is remembered
  const c = ENC.cur || SEV.cur || SIGHT.cur;
  if (c && c !== DECK.cur) {
    const k = c.k || c.kind,
      D3 = LOG.deck;
    D3.n[k] = (D3.n[k] | 0) + 1;
    D3.last.push(k);
    if (D3.last.length > 40) D3.last.shift();
    const s = seaAt(B.x, B.z);
    if (DECK_OWN[s] === k) D3.own[s] = 1;
    DECK.gap = Math.random();
    saveLogSoon();
  }
  if (c !== DECK.cur) DECK.min = 1e9;
  DECK.cur = c;
  // you saw it and sailed on: it lets you go, and something else may come (the ones that ask for a chase or a tow keep their own time)
  if (c && isFinite(c.x) && isFinite(c.z) && /^(wreck|tow|leaving|hatch|bottle)$/.test(c.k) && c.state !== 'tow' && !SEA3.choice) {
    const d = dist2(c.x, c.z);
    DECK.min = Math.min(DECK.min, d);
    if (d > DECK.min + 130 && d > 190) c.k === 'bottle' ? encEnd(null, again('lost', 'You lose sight of the jug in the swell.')) : sevClear();
  }
  const s = seaAt(B.x, B.z);
  if (s !== DECK.sea) {
    DECK.sea = s;
    DECK.t = 0;
  }
  if (B.speed > 1.5 && !B.anchor) DECK.t += dt;
  if ((DECK.wait -= dt) > 0) return;
  DECK.wait = 2;
  if (!deckHeld()) deckNext();
});
