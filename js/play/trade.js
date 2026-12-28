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
function mktWants(e) {
  const E = e.lab.econ;
  if (E.want) return E.want;
  let h = 7;
  for (const c of e.o.name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const L = TRADE_LOCAL.filter(g => !E.sells.some(q => q[0] === g)),
    a = L[h % L.length],
    far = E.buys.filter(q => q[0] !== 'lamp oil' && q[0] !== a),
    b = h % 3 === 0 || !far.length ? E.buys[0] : far[0];
  return (E.want = [[a, Math.round(BASEP[a] * 1.4)], b]);
}
// where you have been that is short of this (they told you when you were there)
saveDefaults({ short: {} });
function shortOf(g, not) {
  const L = Object.keys(LOG.short).filter(n => n !== not && LOG.short[n].includes(g));
  return L.length ? L.map(n => [n, ISL.find(e => e.o.name === n)]).filter(q => q[1]).sort((a, b) => dist2(a[1].o.x, a[1].o.z) - dist2(b[1].o.x, b[1].o.z)).map(q => q[0])[0] : '';
}
function priceList(e) {
  const E = e.lab.econ,
    want = mktWants(e),
    sells = E.sells.map(([g, p]) => [g, p]);
  // (chandlers' goods are for sale everywhere, but not where they are short of them)
  for (const g of ['lamp oil', 'rope', 'timber'])
    if (!sells.some(q => q[0] === g) && !want.some(q => q[0] === g)) sells.push([g, Math.round(BASEP[g] * 1.15)]);
  const buys = {};
  for (const [g, p] of want) buys[g] = isFish(g) || /fish/.test(g) ? p : Math.round(p * TUNE.wantPay);
  // (what this island is asking for in the news, food in a bad harvest say, it has none of to sell: play/world-news.js)
  const need = typeof newsAsks === 'function' && ISL.includes(e) ? newsAsks(e).map(q => q.Q) : [],
    short = g => need.some(Q => Q.good(g));
  return { sells: sells.filter(q => !short(q[0])).map(([g, p]) => [g, Math.round(p * mktBuyK(e, g))]), buys, need, short, none: sells.some(q => short(q[0])) };
}
function sellPrice(e, g) {
  const L = priceList(e),
    own = L.sells.find(q => q[0] === g);
  let p =
    preservedPrice(e, g) ||
    L.buys[g] ||
    (isFish(g) && L.buys.fish ? Math.round((L.buys.fish * (BASEP[g] || 6)) / (BASEP.fish || 6)) : 0) ||
    Math.max(1, Math.round((BASEP[g] || 8) * 0.6));
  if (typeof newsK === 'function') p *= newsK(e, g); // (dear for them is dear for you)
  if (own) p = Math.min(p, Math.floor(own[1] * 0.85));
  return Math.max(1, Math.round(p * mktSellK(e, g)));
} // never more than 85% of what this market asks for the same thing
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
  const row = (label, price, btn, fn, dis) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + label + '</span><i>' + price + 'c</i>';
    const b = document.createElement('button');
    b.textContent = btn;
    b.disabled = !!dis;
    b.onclick = () => {
      fn();
      ping(700);
      openTrade(e);
    };
    r.append(b);
    box.append(r);
  };
  const t1 = document.createElement('div');
  t1.className = 'th';
  t1.textContent = 'Buy here';
  box.append(t1);
  for (const [g, p] of L.sells)
    row(
      g + priceTag(p / (BASEP[g] || 8)) + (shortOf(g, e.o.name) ? '<em class="tag g">short in ' + shortOf(g, e.o.name) + '</em>' : ''),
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
  if (L.need.length) {
    // (they are short of it themselves: it is not for sale here, and it is the first thing they want)
    const p = document.createElement('p');
    p.className = 'sub';
    p.textContent = 'No ' + L.need.map(Q => Q.what).join(' or ') + ' for sale: they are short of it themselves.';
    box.append(p);
  }
  const t2 = document.createElement('div'),
    wants = [...new Set(L.need.map(Q => Q.what).concat(Object.keys(L.buys)))];
  t2.className = 'th';
  t2.textContent = 'Sell from your hold' + (wants.length ? ' · they want ' + (wants.length > 2 ? wants.slice(0, -1).join(', ') + ' and ' + wants[wants.length - 1] : wants.join(' and ')) : '');
  box.append(t2);
  const goods = Object.keys(LOG.hold).filter(g => BASEP[g]);
  if (!goods.length) {
    const p = document.createElement('p');
    p.className = 'sub';
    p.textContent = 'Your hold is empty.';
    box.append(p);
  }
  // the whole catch in one go
  const fish = goods.filter(isFish),
    nf = fish.reduce((a, g) => a + LOG.hold[g], 0);
  if (nf > 1) {
    let sum = 0;
    for (const g of fish) sum += sellPrice(e, g) * LOG.hold[g];
    row('<b>All your fish</b> ×' + nf, 'about ' + sum, 'Sell all', () => {
      for (const g of fish)
        while (LOG.hold[g]) {
          coins(sellPrice(e, g));
          holdAdd(g, -1);
          mktNote(e, g, 's');
          questCheckSale(g);
        }
    });
  }
  for (const g of goods)
    row(
      g +
        ' ×' +
        LOG.hold[g] +
        (L.buys[g] || (isFish(g) && L.buys.fish) || L.short(g) ? '<em class="tag g">wanted</em>' : mktSellK(e, g) < 0.9 ? '<em class="tag b">they have plenty</em>' : ''),
      sellPrice(e, g),
      'Sell',
      () => {
        coins(sellPrice(e, g));
        holdAdd(g, -1);
        mktNote(e, g, 's');
        questCheckSale(g);
        if (Math.random() < 0.35) {
          const t = lineFrom(isFish(g) ? 'market.fish' : 'market.sell');
          if (t) say('', t);
        }
      }
    );
  econPanel(e, box, () => openTrade(e));
  if (typeof bountyPanel === 'function') bountyPanel(e, box, () => openTrade(e));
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
