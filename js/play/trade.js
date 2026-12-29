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
    return (w.length ? 'they want ' + andList(w) : 'buy and sell') + (e.o.main && shipwrightOpen() ? ' · shipwright' : '');
  } catch (err) {
    return '';
  }
}
function openTrade(e) {
  const L = priceList(e),
    box = $('pnlB');
  if (ISL.includes(e)) LOG.short[e.o.name] = Object.keys(L.buys); // (not the trading cog)
  box.innerHTML = '';
  const h = document.createElement('div');
  h.innerHTML =
    '<h3>' +
    (e.lab.name.life === 'Abandoned' ? '' : 'The market on ') +
    e.o.name +
    '</h3><p class="sub">Purse <b>' +
    LOG.coins +
    '</b> coins · hold ' +
    holdN() +
    '/' +
    HOLD_MAX +
    '</p>';
  box.append(h);
  // a row: what, what it costs, and one button or two: [word, what it does, grey]
  const row = (label, price, ...btns) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + label + '</span><i>' + price + 'c</i>';
    for (const [word, fn, dis] of btns) {
      const b = document.createElement('button');
      b.textContent = word;
      b.disabled = !!dis;
      b.onclick = () => {
        fn();
        ping(700);
        openTrade(e);
      };
      r.append(b);
    }
    box.append(r);
  };
  const head = t => {
      const d = document.createElement('div');
      d.className = 'th';
      d.textContent = t;
      box.append(d);
    },
    note = t => {
      const p = document.createElement('p');
      p.className = 'sub';
      p.textContent = t;
      box.append(p);
    };
  const goods = Object.keys(LOG.hold).filter(g => BASEP[g]),
    wants = mktWant(L);
  // sells n of a thing, or all of it (each next one fetches a little less, as it always did)
  const sell = (g, n) => {
    while (n-- > 0 && LOG.hold[g]) {
      coins(sellPrice(e, g));
      holdAdd(g, -1);
      mktNote(e, g, 's');
      questCheckSale(g);
    }
  };
  // what he came with first, then what he can take away
  const selling = () => {
    head('Sell' + (wants.length ? ' · they want ' + andList(wants) : ''));
    if (!goods.length) return note('Your hold is empty.');
    // the whole catch in one go
    const fish = goods.filter(isFish),
      nf = fish.reduce((a, g) => a + LOG.hold[g], 0);
    if (fish.length > 1) {
      let sum = 0;
      for (const g of fish) sum += sellPrice(e, g) * LOG.hold[g];
      row('<b>All your fish</b> ×' + nf, 'about ' + sum, ['Sell all', () => fish.forEach(g => sell(g, 99))]);
    }
    for (const g of goods) {
      const n = LOG.hold[g];
      row(
        g +
          ' ×' +
          n +
          (L.buys[g] || (isFish(g) && L.buys.fish) || L.wants(g) ? '<em class="tag g">wanted</em>' : mktSellK(e, g) < 0.9 ? '<em class="tag b">they have plenty</em>' : ''),
        sellPrice(e, g),
        [
          'Sell',
          () => {
            sell(g, 1);
            if (Math.random() < 0.35) {
              const t = lineFrom(isFish(g) ? 'market.fish' : 'market.sell');
              if (t) say('', t);
            }
          }
        ],
        ...(n > 1 ? [['All', () => sell(g, 99)]] : [])
      );
    }
  };
  const buying = () => {
    head('Buy');
    for (const [g, p] of L.sells) {
      const far = shortOf(g, e.o.name);
      row(g + priceTag(p / (BASEP[g] || 8)) + (far ? '<em class="tag g">short in ' + far + '</em>' : ''), p, [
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
      ]);
    }
    // (they are short of it themselves: it is not for sale here, and it is the first thing they want)
    if (L.all.length) note('No ' + L.all.map(Q => Q.what).join(' or ') + ' for sale: they ' + (L.need.length ? 'are short of it themselves.' : 'are keeping what they have.'));
    // (why every button is grey)
    if (holdN() >= HOLD_MAX) note('Your hold is full.');
  };
  // (with an empty hold there is nothing to sell: then what is for sale comes first)
  if (goods.length) selling(), catchPanel(e, box, () => openTrade(e)), buying();
  else buying(), selling();
  econPanel(e, box, () => openTrade(e));
  trdPages(e, box);
  $('pnl').style.display = 'flex';
}
// is it cheap here, or dear?
const priceTag = k => (k < 0.88 ? '<em class="tag g">cheap here</em>' : k > 1.3 ? '<em class="tag b">dear here</em>' : '');
// goods, the shipwright, ships and sails: everything after its heading goes on its own page
const TRD = { isl: '', page: 'goods' };
function trdPages(e, box) {
  if (TRD.isl !== e.o.name) Object.assign(TRD, { isl: e.o.name, page: 'goods' });
  const P = { goods: [], yard: [], ships: [] };
  let at = null;
  for (const c of [...box.children]) {
    if (c.classList.contains('th')) at = /^(Ships|Sails)/.test(c.textContent) ? 'ships' : /shipwright|refit|yard|relic|fitting/i.test(c.textContent) ? 'yard' : 'goods';
    if (at) P[at].push(c);
  }
  const N = [['goods', 'Goods'], ['yard', 'Shipwright'], ['ships', 'Ships & sails']].filter(q => P[q[0]].length);
  if (!P[TRD.page].length) TRD.page = 'goods';
  if (N.length < 2) return;
  const t = document.createElement('div');
  t.className = 'tabs';
  const show = () => {
    for (const k in P) for (const c of P[k]) c.style.display = k === TRD.page ? '' : 'none';
    [...t.children].forEach((b, i) => (b.className = N[i][0] === TRD.page ? 'on' : ''));
  };
  for (const [k, n] of N) {
    const b = document.createElement('button');
    b.textContent = n;
    b.onclick = () => {
      TRD.page = k;
      show();
    };
    t.append(b);
  }
  P.goods[0].before(t);
  show();
}
