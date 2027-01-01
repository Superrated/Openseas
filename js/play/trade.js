// =====================================================================
//  PLAYABLE ISLANDS: trade at the markets, take each island's quest, walk up the stairs
// =====================================================================
saveDefaults({ hold: {}, qdone: [], q: null });
let HOLD_MAX = 10;
const BASEP = {
  fish: 6,
  wool: 9,
  hay: 4,
  flour: 8,
  apples: 5,
  cheese: 12,
  honey: 14,
  eggs: 5,
  'dressed stone': 16,
  'basalt slabs': 18,
  ochre: 20,
  'sea salt': 10,
  'lamp oil': 15,
  rope: 8,
  cloth: 13,
  timber: 9,
  tea: 22,
  spice: 26,
  tools: 19,
  'old coins': 30,
  salvage: 10
};
const holdN = () => Object.values(LOG.hold).reduce((a, b) => a + b, 0);
function holdAdd(g, n) {
  LOG.hold[g] = (LOG.hold[g] || 0) + n;
  if (LOG.hold[g] <= 0) delete LOG.hold[g];
  saveLog();
  coinUI();
}
const _cu = coinUI;
coinUI = function () {
  _cu();
  const n = holdN();
  if (n) coinEl.innerHTML += ' &nbsp;<span class="hold">hold ' + n + '/' + HOLD_MAX + '</span>';
};
// where you are: the island you stand on, and what is near you there
function islandAt(x, z) {
  let best = null,
    bd = 1e9;
  for (const e of ISL) {
    const d = Math.hypot(x - e.o.x, z - e.o.z);
    if (d < e.o.r * 1.5 && d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}
// ---------- the market ----------
// what a harbour is short of. Every island used to ask for lamp oil and for something no other island had, so no trip ever paid.
// Now: one thing its neighbours make, and one from the chandler or from far away (tea and spice come with the trading cog)
const TRADE_LOCAL = ['wool', 'cheese', 'sea salt', 'wool', 'dressed stone', 'cheese', 'basalt slabs', 'eggs'];
// What every market makes and sells, known before the island is built (tests/agree.js checks it against the islands). Whoever promises that
// something can be bought "at another market" asks goodsAt: no job, no want and no neighbour may ask for what nobody sells
const MKT_SELLS = {
  Zoutmond: ['wool', 'fish', 'eggs'],
  Hollewiek: ['apples', 'sea salt', 'fish'],
  Kraaienhoek: ['apples', 'sea salt', 'fish'],
  Veerhaven: ['apples', 'fish', 'sea salt'],
  'Lantern Bight': ['wool', 'fish', 'hay'],
  Nettlewick: ['fish', 'apples', 'sea salt'],
  Kaminos: ['basalt slabs', 'hay', 'fish'],
  Hush: ['hay', 'wool', 'fish'],
  Frostgard: ['apples', 'fish', 'basalt slabs']
};
const CHANDLER = ['lamp oil', 'rope', 'timber']; // (for sale everywhere, but not where they are short of them)
// the markets you can get to from this sea that sell a thing, not counting this island's own
const goodsAt = (g, reg, not) => Object.keys(MKT_SELLS).filter(n => {
  const q = n !== not && ISL.find(e => e.o.name === n);
  return q && SEA_ORDER.indexOf(q.o.reg) <= SEA_ORDER.indexOf(reg) && (MKT_SELLS[n].includes(g) || (CHANDLER.includes(g) && !(q.lab && q.lab.econ && mktWants(q).some(w => w[0] === g))));
});
// WHAT AN ISLAND IS SHORT OF, and why: the one answer for its market, its harbourmaster, its jobs and the tags in other markets.
//  [{ good: g => is it that, what: 'food', n, why: 'news' (play/world-news.js) or 'job' (its own island job), early }]
//  early: after the Arch he knows what is coming, but nobody there does: they keep what they have, and nobody says a word about it
function isleShort(e) {
  const L = [];
  if (!e || !ISL.includes(e)) return L; // (a trading cog is not short of anything)
  if (typeof newsAsks === 'function')
    for (const { A, Q, s } of newsAsks(e)) L.push({ good: Q.good, what: Q.what, n: Q.n - (s.got[Q.end] | 0), id: A.id, why: 'news', early: s.st < Q.from });
  const g = !(LOG.qdone || []).includes(e.o.name) && questGood(e);
  if (g && !L.some(q => q.good(g))) L.push({ good: q => q === g, what: g, n: QUEST_GOOD[e.lab.quest.title][0], why: 'job' });
  return L;
}
function mktWants(e) {
  const E = e.lab.econ;
  if (E.want) return E.want;
  let h = 7;
  for (const c of e.o.name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  let L = TRADE_LOCAL.filter(g => !E.sells.some(q => q[0] === g));
  const had = L.filter(g => !e.o.reg || goodsAt(g, e.o.reg, e.o.name).length); // (it wanted dressed stone, which nobody in the whole world sells)
  if (had.length && !had.includes(L[h % L.length])) {
    // (then something from as close by as can be: a job may ask for it too)
    const far = g => Math.min(...goodsAt(g, e.o.reg, e.o.name).map(n => ISL.find(q => q.o.name === n)).map(q => Math.hypot(q.o.x - e.o.x, q.o.z - e.o.z))),
      m = Math.min(...had.map(far));
    L = had.filter(g => far(g) < m + 1);
  }
  const a = L[h % L.length],
    far = E.buys.filter(q => q[0] !== 'lamp oil' && q[0] !== a),
    b = h % 3 === 0 || !far.length ? E.buys[0] : far[0];
  return (E.want = [[a, Math.round(BASEP[a] * 1.4)], b]);
}
// where you have been that is short of this (they told you when you were there)
saveDefaults({ short: {} });
function shortOf(g, not) {
  const news = isles().filter(e => LOG.visited[e.o.name] && isleShort(e).some(q => q.why === 'news' && !q.early && q.good(g))).map(e => e.o.name),
    L = [...new Set(news.concat(Object.keys(LOG.short).filter(n => LOG.short[n].includes(g))))].filter(n => n !== not);
  return L.length ? L.map(n => [n, ISL.find(e => e.o.name === n)]).filter(q => q[1]).sort((a, b) => dist2(a[1].o.x, a[1].o.z) - dist2(b[1].o.x, b[1].o.z)).map(q => q[0])[0] : '';
}
function priceList(e) {
  const E = e.lab.econ,
    want = mktWants(e),
    sells = E.sells.map(([g, p]) => [g, p]);
  for (const g of CHANDLER)
    if (!sells.some(q => q[0] === g) && !want.some(q => q[0] === g)) sells.push([g, Math.round(BASEP[g] * 1.15)]);
  const buys = {};
  for (const [g, p] of want) buys[g] = isFish(g) || /fish/.test(g) ? p : Math.round(p * TUNE.wantPay);
  // (what this island is asking for, in the news or in its own job, it has none of to sell)
  const all = isleShort(e),
    need = all.filter(q => !q.early),
    short = g => all.some(Q => Q.good(g)),
    wants = g => need.some(Q => Q.good(g));
  return { sells: sells.filter(q => !short(q[0])).map(([g, p]) => [g, Math.round(p * mktBuyK(e, g))]), buys, need, all, short, wants, none: sells.some(q => short(q[0])) };
}
function sellPrice(e, g) {
  const L = priceList(e),
    own = L.sells.find(q => q[0] === g);
  let p =
    preservedPrice(e, g) ||
    L.buys[g] ||
    (isFish(g) && L.buys.fish ? Math.round((L.buys.fish * (BASEP[g] || 6)) / (BASEP.fish || 6)) : 0) ||
    Math.max(1, Math.round((BASEP[g] || 8) * 0.6));
  if (L.wants(g)) p = Math.max(p, Math.round((BASEP[g] || 6) * 1.25)); // (what they are short of they pay for: "wanted" used to mean 60% of the usual price)
  if (typeof newsK === 'function') p *= newsK(e, g); // (dear for them is dear for you)
  if (own) p = Math.min(p, Math.floor(own[1] * 0.85));
  return Math.max(1, Math.round(p * mktSellK(e, g)));
} // never more than 85% of what this market asks for the same thing
const andList = L => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '');
// what they want here, the most pressing first: on the market's page and on its row in the harbour
const mktWant = L => [...new Set(L.need.map(Q => Q.what).concat(Object.keys(L.buys)))];
function mktSays(e) {
  try {
    const w = mktWant(priceList(e)).slice(0, 3);
    return (w.length ? 'they want ' + andList(w) : 'buy and sell');
  } catch (err) {
    return '';
  }
}
// what he promised somebody: that stays aboard when he sells the rest
function keptFor(g) {
  const st = LOG.q && LOG.q.steps[LOG.q.i];
  let n = st && st.kind === 'deliver' && st.good === g ? st.n : 0;
  for (const q of LOG.bounty.list) if (q.good === g || q.g === g) n += q.n;
  return n;
}
// THE MARKET: two short pages, Sell and Buy. One button for each thing: Sell sells all of it, but what you promised somebody stays aboard.
// page 'yard' (openYard, the row "Your boat" in the harbour): the hull, the shipwright, ships and sails
const TRD = { isl: '', page: '' };
const tradeRow = (box, label, price, word, fn, dis) => {
  const r = document.createElement('div');
  r.className = 'tr';
  r.innerHTML = '<span>' + label + '</span><i>' + price + '</i>';
  const b = document.createElement('button');
  b.textContent = word;
  b.disabled = !!dis;
  b.onclick = fn;
  r.append(b);
  box.append(r);
};
const tradeHead = (box, title) => {
  box.innerHTML = '';
  const h = document.createElement('div');
  h.innerHTML = '<h3>' + title + '</h3><p class="sub">Purse <b>' + LOG.coins + '</b> coins · hold ' + holdN() + '/' + HOLD_MAX + '</p>';
  box.append(h);
};
function openTrade(e, page) {
  const L = priceList(e),
    box = $('pnlB'),
    goods = Object.keys(LOG.hold).filter(g => BASEP[g]),
    wants = mktWant(L);
  if (ISL.includes(e)) LOG.short[e.o.name] = Object.keys(L.buys); // (not the trading cog)
  // (with something aboard you come to sell, with an empty hold to buy)
  if (page || TRD.isl !== e.o.name) Object.assign(TRD, { isl: e.o.name, page: page && page !== 'new' ? page : goods.length ? 'sell' : 'buy' });
  tradeHead(box, (e.lab.name.life === 'Abandoned' ? '' : 'The market on ') + e.o.name);
  const t = document.createElement('div');
  t.className = 'tabs';
  for (const [k, n] of [['sell', 'Sell'], ['buy', 'Buy']]) {
    const b = document.createElement('button');
    b.textContent = n;
    b.className = k === TRD.page ? 'on' : '';
    b.onclick = () => openTrade(e, k);
    t.append(b);
  }
  box.append(t);
  const row = (label, price, word, fn, dis) =>
      tradeRow(box, label, price + 'c', word, () => {
        fn();
        ping(700);
        openTrade(e);
      }, dis),
    note = t => {
      const p = document.createElement('p');
      p.className = 'sub';
      p.textContent = t;
      box.append(p);
    };
  // sells n of a thing (each next one fetches a little less, as it always did)
  const sell = (g, n) => {
    while (n-- > 0 && LOG.hold[g]) {
      coins(sellPrice(e, g));
      holdAdd(g, -1);
      mktNote(e, g, 's');
      questCheckSale(g);
    }
    if (Math.random() < 0.35) {
      const t = lineFrom(isFish(g) ? 'market.fish' : 'market.sell');
      if (t) say('', t);
    }
  };
  if (TRD.page === 'sell') {
    if (wants.length) note('They want ' + andList(wants) + '.');
    if (!goods.length && !Object.keys(LOG.trove.relics).some(s => !LOG.trove.fitted[s])) note('Your hold is empty.');
    // the whole catch in one go
    const spare = g => LOG.hold[g] - Math.min(LOG.hold[g], keptFor(g)),
      fish = goods.filter(g => isFish(g) && spare(g)),
      nf = fish.reduce((a, g) => a + spare(g), 0);
    if (fish.length > 1) row('<b>All your fish</b> ×' + nf, 'about ' + fish.reduce((a, g) => a + sellPrice(e, g) * spare(g), 0), 'Sell', () => fish.forEach(g => sell(g, spare(g))));
    for (const g of goods) {
      const n = spare(g),
        kept = LOG.hold[g] - n;
      row(
        g + ' ×' + (n || LOG.hold[g]) +
          (!n ? '<em class="tag g">promised</em>' : L.buys[g] || (isFish(g) && L.buys.fish) || L.wants(g) ? '<em class="tag g">wanted</em>' : mktSellK(e, g) < 0.9 ? '<em class="tag b">they have plenty</em>' : '') +
          (n && kept ? '<br><span class="sub">' + kept + ' more for your job</span>' : ''),
        n > 1 ? 'about ' + sellPrice(e, g) * n : sellPrice(e, g),
        'Sell',
        () => sell(g, n || 1)
      );
    }
    relicSell(box, () => openTrade(e));
    catchPanel(e, box, () => openTrade(e));
  } else {
    for (const [g, p] of L.sells) {
      const far = shortOf(g, e.o.name);
      row(
        g + priceTag(p / (BASEP[g] || 8)) + (far ? '<em class="tag g">short in ' + far + '</em>' : ''),
        p,
        'Buy',
        () => {
          coins(-p);
          holdAdd(g, 1);
          mktNote(e, g, 'b');
          if (Math.random() < 0.35) {
            const t = lineFrom('market.buy');
            if (t) say('', t);
          }
        },
        LOG.coins < p || holdN() >= HOLD_MAX
      );
    }
    // (they are short of it themselves: it is not for sale here, and it is the first thing they want)
    if (L.all.length) note('No ' + L.all.map(Q => Q.what).join(' or ') + ' for sale: they ' + (L.need.length ? 'are short of it themselves.' : 'are keeping what they have.'));
    // (why every button is grey)
    if (holdN() >= HOLD_MAX) note('Your hold is full.');
  }
  $('pnl').style.display = 'flex';
}
// ---------- your boat ----------
// (the shipwright from the second sea on; before that the yards of the Kingdoms have copper, and every harbour of the Frozen Reach has ice sheathing: boat/hull.js)
const yardHere = e => !!(e.lab && e.lab.market && ((e.o.main && (shipwrightOpen() || e.o.reg === 'king')) || e.o.reg === 'frost'));
function openYard(e) {
  const box = $('pnlB');
  tradeHead(box, 'Your boat');
  if (LOG.hull < 99.5) {
    const R = repairOffer();
    tradeRow(box, '<b>Repair the hull</b><br><span class="sub">' + R.say + '</span>', R.cost ? R.cost + 'c' : '', 'Repair', () => {
      repairDo();
      openYard(e);
    }, !R.can);
  }
  econPanel(e, box, () => openYard(e));
  $('pnl').style.display = 'flex';
}
// is it cheap here, or dear?
const priceTag = k => (k < 0.88 ? '<em class="tag g">cheap here</em>' : k > 1.3 ? '<em class="tag b">dear here</em>' : '');
