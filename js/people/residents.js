// =====================================================================
//  WHO LIVES WHERE: the one place that knows what an island is and who is on it. Everything that speaks, asks or names somebody asks
//  here (the harbour card and its talk, the harbourmaster, the locals, the market, the jobs board, the island jobs, the gossip of other
//  islands): one name is one person, with one face, one sex and one trade, on one island, for the whole game.
//   isleLife(e)     'Inhabited', 'Wild' or 'Abandoned', also of an island that is not built yet (the same dice the builder rolls)
//   isleLives(e)    somebody lives there
//   isleMarket(e)   it has a market (MKT_SELLS, play/trade.js)
//   whoOn(e)        { hm, market, quest, folk } : its people, each { n: name, she, job }
//   whoShe(name)    is it a woman?      whoTalks(e, line)  a local for this line ("my husband" is said by a woman, "my wife" by a man)
//   A name ends in * for a woman. The harbourmasters of the seven main harbours are in STORY_HM (play/story.js): they are characters.
//   Names that a story uses (Femke, Joost, Mag, Mother Ash, Old Tomas, Livia, the ferryman of Veerhaven) are nobody here.
//  A new island with people needs a line here; tests/agree.js says so.
// =====================================================================
const RESIDENTS = {
  // the Kingdoms
  Zoutmond: { market: 'Fien*', quest: 'Door', folk: ['Anke*, the innkeeper', 'Jef, the cooper', 'Rosalie*, the schoolteacher', 'Sander, the carpenter'] },
  Hollewiek: { hm: 'Gerrit', market: 'Cas', quest: 'Roos*', folk: ['Lotte*, the netmender', 'Dirk, the sailmaker', 'Huib, the baker'] },
  Kraaienhoek: { hm: 'Krelis', market: 'Staf', folk: ['Griet*, the midwife', 'Teun, the cooper', 'Hanne*, the baker'] },
  Veerhaven: { hm: 'Bram', market: 'Nele*', quest: 'Tuur', folk: ['Lieve*, the gravedigger', 'Joris, the carpenter', 'Mieke*, the netmender'] },
  Drieschouw: { hm: 'Wout', quest: 'Betje*', folk: ['Fons', 'Lien*'] },
  Lantaarnduin: { hm: 'Maarten', quest: 'Pier', folk: ['Saar*', 'Ties'] },
  // (a large island, a tryout: the village, and in `out` who lives by himself at a landing of his own, play/walland-landings.js)
  Walland: { hm: 'Sybren', market: 'Jitske*', folk: ['Auke, the miller', 'Tetje*, the netmender'], out: ['Ymke*, the lighthouse keeper', 'Krijn, the eel fisher'] },
  // the Witch Waters
  'Lantern Bight': { market: 'Silas', quest: 'Mabel*', folk: ['Old Bet*, the midwife', 'Jem, the carpenter', 'Morwen*, the schoolteacher'] },
  "Old Mag's Kettle": { hm: 'Corvin', folk: ['Tansy*', 'Ned'] },
  Nettlewick: { hm: 'Hazel*', market: 'Barnaby', folk: ['Agnes*, the ropemaker', 'Tobias, the cooper', 'Winnie*, the baker'] },
  // the Drowned Spires
  'Aurelis Sunk': { quest: 'Renzo', folk: ['Lucia*', 'Paolo'] },
  'The Hundred Bells': { hm: 'Serafina*', folk: ['Aldo', 'Bianca*'] },
  'Low Belfry': { hm: 'Matteo', folk: ['Giulia*', 'Enzo'] },
  Saltgate: { hm: 'Chiara*', folk: ['Dario', 'Flavia*'] },
  // the Murk
  'Inis Ceo': { quest: 'Colm', folk: ['Brenna*', 'Eoin'] },
  'Dubh Sgeir': { hm: 'Ciaran', quest: 'Mairead*', folk: ['Una*', 'Donal'] },
  'Lantern Hold': { hm: 'Old Fergal', folk: ['Saoirse*', 'Padraig'] },
  Corran: { hm: 'Ruairi', folk: ['Aoife*', 'Niall'] },
  // the Ember Sea
  Kaminos: { market: 'Eleni*', quest: 'Petros', folk: ['Stelios, the netmender', 'Ariadne*, the innkeeper', 'Kostas, the baker'] },
  Pyrgos: { hm: 'Stavros', quest: 'Kalliope*', folk: ['Leandros', 'Xanthe*'] },
  'Thera Minor': { hm: 'Daphne*', quest: 'Manolis', folk: ['Irini*', 'Andreas'] },
  Ashfall: { hm: 'Nikos', quest: 'Spyros', folk: ['Melina*', 'Yorgos'] },
  'Cinder Quay': { hm: 'Kyra*', folk: ['Vasilis', 'Despina*'] },
  'Sulphur Rest': { hm: 'Ilias', folk: ['Zoe*', 'Takis'] },
  // the Sleeping Sea
  Hush: { market: 'Osric', folk: ['Mira*, the schoolteacher', 'Hush-the-elder, the gravedigger', 'Posy*, the baker'] },
  'The Long Breath': { hm: 'Ada*', quest: 'Edmund', folk: ['Clover*', 'Tobit'] },
  'Stillwater Light': { hm: 'Edith*', quest: 'Jasper', folk: ['Fern*', 'Alban'] },
  Drowse: { hm: 'Ilse*', quest: 'Bertram', folk: ['Dilly*', 'Rowan'] },
  Slumber: { hm: 'Soren', folk: ['Luna*', 'Amos'] },
  // the Frozen Reach
  Grimholm: { hm: 'Tove*', folk: ['Halvard', 'Gunnhild*'] },
  Ravnsey: { hm: 'Ragna*', quest: 'Liv*', folk: ['Torsten', 'Signe*'] },
  Frostgard: { market: 'Leif', folk: ['Ivar, the cooper', 'Freya*, the netmender', 'Helga*, the midwife'] },
  Isvik: { hm: 'Eskil', folk: ['Inga*', 'Bjarne'] },
  Rimehold: { hm: 'Ingrid*', quest: 'Arne', folk: ['Runa*', 'Odd'] },
  Whitewater: { hm: 'Solveig*', folk: ['Sven', 'Hild*'] },
  'Last Kettle': { hm: 'Astrid*', quest: 'Knut', folk: ['Thora*', 'Gorm'] }
};
const whoRead = s => {
  const [n, job] = s.split(/, /);
  return { n: n.replace('*', ''), she: /\*$/.test(n), job: job || '' };
};
const _whoC = {};
function whoOn(e) {
  const k = e && e.o ? e.o.name : e;
  if (_whoC[k]) return _whoC[k];
  const R = RESIDENTS[k] || {},
    M = STORY_HM[Object.keys(MAIN).find(s => MAIN[s] === k)];
  return (_whoC[k] = {
    hm: M ? { n: M[0], she: M[2] === 'she', job: '' } : R.hm ? whoRead(R.hm) : null,
    market: R.market ? whoRead(R.market) : null,
    quest: R.quest ? whoRead(R.quest) : null,
    folk: (R.folk || []).map(whoRead),
    out: (R.out || []).map(whoRead)
  });
}
// a woman? (whoever has no line above: the people you meet at sea, and names in an older save)
const WHO_SHE = {};
function whoShe(name) {
  if (!WHO_SHE.on) {
    WHO_SHE.on = 1;
    for (const k in RESIDENTS) {
      const w = whoOn(k);
      for (const p of [w.hm, w.market, w.quest, ...w.folk, ...w.out]) if (p) WHO_SHE[p.n] = p.she;
    }
  }
  const n = (name || '').replace(/^Harbourmaster /, '').split(',')[0];
  return WHO_SHE[n] !== undefined ? !!WHO_SHE[n] : /\b(girl|woman|Marthe|Kaat|Mother|grandmother)\b/i.test(name || '');
}
function whoTalks(e, t) {
  const F = whoOn(e).folk,
    she = /\bmy husband\b/i.test(t || ''),
    he = /\bmy wife\b/i.test(t || ''),
    L = she || he ? F.filter(p => p.she === she) : F;
  return L.length ? L[Math.floor(Math.random() * L.length)].n : '';
}
// the one who stands in the market
const marketWho = e => {
  const m = whoOn(e).market;
  return m ? m.n + ', at the market' : 'At the market';
};
// ---------- what an island is ----------
const _lifeC = {};
function isleLife(e) {
  if (!e || !e.o) return '';
  if (e.lab && !e.lab.fail && e.lab.name && e.lab.name.life) return e.lab.name.life;
  const k = e.o.name;
  if (_lifeC[k] === undefined)
    try {
      _lifeC[k] = e.o.main ? 'Inhabited' : LAB.lifeOf(e.o);
    } catch (err) {
      _lifeC[k] = '';
    }
  return _lifeC[k];
}
const isleLives = e => isleLife(e) === 'Inhabited';
const isleMarket = e => (e && e.lab && !e.lab.fail && e.lab.econ ? !!e.lab.market : !!(e && e.o && MKT_SELLS[e.o.name]));
// is there a sandbar with a chest off it? (built: what stands there; not built yet: the same dice, discovery/finds.js)
const isleBar = e => (e.lab ? !!e.bar : (e.o.seed | 0) % 3 !== 1);
// ---------- the island jobs: who asks ----------
// (called when an island is built: the job itself is chosen in islands/lab-islands.js, or for its sea by regionQuest in play/quests.js)
function whoQuest(e) {
  const Q = e.lab && e.lab.quest,
    w = whoOn(e);
  if (!Q) return;
  const at = { 'A full hold': 'at the market', 'Oil for the lamp': 'the lighthouse keeper', 'Post run': 'at the cottage', 'The big one': 'fishing off the jetty', 'Sheep on the ledges': 'the shepherd' }[Q.title];
  if (Q.title === 'The lantern in the cave' && w.hm) Q.giver = hmName(e);
  else if (Q.title === 'A full hold' && w.market) Q.giver = marketWho(e);
  else if (w.quest && !/^(A |The )/.test(Q.giver)) Q.giver = w.quest.n + ', ' + (at || 'on the quay');
}
// (a logbook on a table, or whoever sails past an empty island, does not stand there to talk to you)
const giverTalks = g => !/logbook|who sail past/i.test(g || '');
