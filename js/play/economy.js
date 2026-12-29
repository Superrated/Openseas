// =====================================================================
//  THE ECONOMY, a layer on top of the markets (play/trade.js) and fishing (play/fishing.js)
//
//  1. PRICES THAT REACT. Every market remembers what you sold and bought there.
//     Sell a lot of one thing and its price drops (▼); buy a lot and it goes up (▲).
//     Markets forget slowly: about one unit every 90 seconds. All fish count as one good here.
//  2. FRESH FISH GOES BAD after 3 days. Salted or smoked fish keeps for ever,
//     and fetches more the further out you sell it (the far seas pay best).
//      - salting: carry sea salt; at dawn, fish about to go bad is salted for you (1 salt does 4 fish)
//      - smoking: any market will smoke your fish for 3 coins each
//  3. THE SHIPWRIGHT (not in the early game): once the second sea is open, the big harbours
//     (the main islands) fit a bigger hold, a better rod, and a trailing net.
//
//  To add more later:
//   - a new upgrade:  UPG.push({id:'keel', name:'Deep keel', max:1, cost:l=>400, have:()=>LOG.up.keel|0, buy:()=>{...}})
//   - change the forgetting speed: MKT.forget (seconds per unit)
//   - change how long fish lasts: FRESH_DAYS
// =====================================================================
saveDefaults({ mkt: {}, clock: 0, up: { hold: 0, net: 0, told: 0 }, fresh: {} });
const MKT = { forget: 90, sellDrop: 0.05, buyRise: 0.06 };
const FRESH_DAYS = TUNE.spoilDays;
BASEP['salted fish'] = 11;
BASEP['smoked fish'] = 15;
FOODS.push('salted fish', 'smoked fish');

// ---------- 1. prices that react ----------
const mktKey = g => (isFish(g) ? 'fish' : g);
function mktGet(e, g) {
  const m = LOG.mkt[e.o.name] || (LOG.mkt[e.o.name] = {}),
    k = mktKey(g),
    q = m[k] || { s: 0, b: 0, t: LOG.clock },
    f = (LOG.clock - q.t) / MKT.forget;
  q.s = Math.max(0, q.s - f);
  q.b = Math.max(0, q.b - f);
  q.t = LOG.clock;
  m[k] = q;
  return q;
}
function mktNote(e, g, what) {
  const q = mktGet(e, g);
  q[what] += 1;
  saveLogSoon();
  if (!LOG.up.mktTold && (q.s >= 2 || q.b >= 2)) {
    LOG.up.mktTold = 1;
    say(
      '',
      lineFrom('market.prices') ||
        'Sell a lot of one thing and its price drops. Buy a lot and it rises. Markets forget slowly, so spread your trade.'
    );
  }
}
const mktSellK = (e, g) => Math.max(0.45, 1 - MKT.sellDrop * mktGet(e, g).s);
const mktBuyK = (e, g) => Math.min(1.6, 1 + MKT.buyRise * mktGet(e, g).b) * (typeof newsK === 'function' ? newsK(e, g) : 1); // (bad harvests and wars: play/world-news.js)

// ---------- 2. fresh, salted, smoked ----------
// LOG.fresh keeps, for each kind of fish in the hold, the day each one was caught (oldest first)
const _holdAdd0 = holdAdd;
const keeps = g => (BASEP[g] || 0) >= 50; // a trophy fish (the golden bream) is kept, not eaten, and never goes bad
holdAdd = function (g, n) {
  _holdAdd0(g, n);
  if (!isFish(g) || keeps(g)) return;
  const L = LOG.fresh[g] || (LOG.fresh[g] = []);
  if (n > 0) for (let i = 0; i < n; i++) L.push(LOG.food.day);
  else L.splice(0, -n);
  freshSync();
};
// keep the list in step with the hold, whatever else changed it (a capsize, an old save)
function freshSync() {
  for (const g of Object.keys(LOG.fresh)) if (!LOG.hold[g] || keeps(g)) delete LOG.fresh[g];
  for (const g of Object.keys(LOG.hold))
    if (isFish(g) && !keeps(g)) {
      const L = LOG.fresh[g] || (LOG.fresh[g] = []);
      while (L.length < LOG.hold[g]) L.push(LOG.food.day);
      if (L.length > LOG.hold[g]) L.splice(0, L.length - LOG.hold[g]);
    }
}
const fishAge = d => LOG.food.day - d;
function freshDaysLeft() {
  let m = 99;
  for (const g in LOG.fresh) for (const d of LOG.fresh[g]) m = Math.min(m, FRESH_DAYS - fishAge(d));
  return m;
}
// the far seas pay more for fish that keeps
function preservedPrice(e, g) {
  if (g !== 'salted fish' && g !== 'smoked fish') return 0;
  const i = Math.max(0, SEA_ORDER.indexOf(e.o.reg));
  return Math.round(BASEP[g] * (0.75 + 0.12 * i));
}
function saltFish(max) {
  // salts the cheaper fish (dear fish is worth more sold fresh), oldest first
  const cand = Object.keys(LOG.fresh)
    .filter(g => (BASEP[g] || 6) <= 21)
    .sort((a, b) => Math.min(...LOG.fresh[a]) - Math.min(...LOG.fresh[b]));
  let n = 0;
  for (const g of cand) {
    while (n < max && LOG.hold[g]) {
      holdAdd(g, -1);
      n++;
    }
  }
  if (n) _holdAdd0('salted fish', n);
  return n;
}
// at dawn, after eating: fish about to turn is salted if you carry salt, and fish past it goes over the side
const _eatOne0 = eatOne;
eatOne = function () {
  _eatOne0();
  freshSync();
  let near = 0;
  for (const g in LOG.fresh) near += LOG.fresh[g].filter(d => fishAge(d) >= FRESH_DAYS).length;
  let salted = 0;
  while (near > salted && LOG.hold['sea salt'] > 0) {
    const n = saltFish(4);
    if (!n) break;
    salted += n;
    holdAdd('sea salt', -1);
  }
  if (salted)
    say(
      '',
      lineFrom('fish.salted', { n: salted }) || 'You rub salt into ' + salted + ' fish. It will keep now.'
    );
  let gone = 0;
  for (const g of Object.keys(LOG.fresh)) {
    const bad = LOG.fresh[g].filter(d => fishAge(d) >= FRESH_DAYS).length;
    if (bad) {
      holdAdd(g, -bad);
      gone += bad;
    }
  }
  if (gone) say('', lineFrom('fish.spoiled', { n: gone }) || gone + ' fish went bad. Over the side they go.');
  else if (freshDaysLeft() === 1 && !LOG.hold['sea salt'])
    hint('your fresh fish will go bad tomorrow · sell, smoke or salt it');
  saveLog();
};

// ---------- 3. the shipwright ----------
const shipwrightOpen = () => LOG.open >= 2;
const UPG = [
  {
    id: 'hold',
    name: 'A bigger hold (room for five more)',
    max: 2,
    cost: l => [120, 260][l],
    have: () => LOG.up.hold | 0,
    buy: () => {
      LOG.up.hold++;
      holdMaxSet();
    }
  },
  {
    id: 'rod',
    name: 'A better rod (bites come sooner, longer to strike)',
    max: 3,
    cost: l => [80, 180, 320][l],
    have: () => LOG.fishing.gear | 0,
    buy: () => {
      LOG.fishing.gear++;
    }
  },
  {
    id: 'net',
    name: 'A trailing net (catches fish while you sail)',
    max: 1,
    cost: () => 300,
    have: () => LOG.up.net | 0,
    buy: () => {
      LOG.up.net = 1;
    }
  },
  {
    id: 'buoy',
    name: 'Buoyancy tanks (a capsize costs half as much)',
    max: 1,
    cost: () => 180,
    have: () => LOG.up.buoy | 0,
    buy: () => {
      LOG.up.buoy = 1;
    }
  }
];
function holdMaxSet() {
  HOLD_MAX = 10 + 5 * (LOG.up.hold | 0);
  coinUI();
}
holdMaxSet();

// ---------- the market panel: your catch, and the shipwright ----------
// the market panel: other features add their own sections after the market's (the shipwright's ships,
// relic fittings, refits) by pushing fn(e, box, redo) onto SHOP_SECTIONS
const SHOP_SECTIONS = [];
function econPanel(e, box, redo) {
  econPanelBase(e, box, redo);
  for (const f of SHOP_SECTIONS)
    try {
      f(e, box, redo);
    } catch (err) {
      console.error(err);
    }
}
// the fresh fish aboard: how long it keeps, and what can be done about it (under what he sells: play/trade.js)
function catchPanel(e, box, redo) {
  const head = t => {
    const d = document.createElement('div');
    d.className = 'th';
    d.textContent = t;
    box.append(d);
  };
  const row = (label, price, btn, fn, dis) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + label + '</span><i>' + price + '</i>';
    const b = document.createElement('button');
    b.textContent = btn;
    b.disabled = !!dis;
    b.onclick = () => {
      fn();
      ping(700);
      redo();
    };
    r.append(b);
    box.append(r);
  };
  freshSync();
  const fresh = Object.keys(LOG.fresh).reduce((a, g) => a + LOG.fresh[g].length, 0);
  if (fresh && e.lab.name.life !== 'Abandoned') {
    const left = freshDaysLeft();
    head(
      'Your fresh fish · ' +
        (left <= 1 ? 'goes bad tomorrow' : 'good for ' + left + ' more days')
    );
    const n = Object.keys(LOG.fresh)
      .filter(g => (BASEP[g] || 6) <= 21)
      .reduce((a, g) => a + LOG.fresh[g].length, 0);
    const can = Math.min(n, Math.floor(LOG.coins / 3)) || (n ? 1 : 0); // (all of it in one go, or as much as he can pay for)
    if (can)
      row(
        'Smoke ' + (can > 1 ? can + ' fish' : 'a fish') + ' to keep',
        3 * can + 'c',
        'Smoke',
        () => {
          for (let i = 0; i < can; i++) {
            const g = Object.keys(LOG.fresh)
              .filter(g => (BASEP[g] || 6) <= 21)
              .sort((a, b) => Math.min(...LOG.fresh[a]) - Math.min(...LOG.fresh[b]))[0];
            coins(-3);
            holdAdd(g, -1);
            _holdAdd0('smoked fish', 1);
          }
          const t = lineFrom('market.smoke');
          if (t && Math.random() < 0.5) say('', t);
        },
        LOG.coins < 3
      );
    if (LOG.hold['sea salt'] && n)
      row(
        'Salt ' + (n > 1 ? Math.min(n, 4) + ' fish' : 'a fish') + ' to keep · 1 sea salt',
        '',
        'Salt',
        () => {
          if (saltFish(4)) holdAdd('sea salt', -1);
        }
      );
    if (!n) {
      const p = document.createElement('p');
      p.className = 'sub';
      p.textContent = 'Your fish is too fine to salt or smoke. Sell it fresh.';
      box.append(p);
    }
  }
}
function econPanelBase(e, box, redo) {
  const head = t => {
    const d = document.createElement('div');
    d.className = 'th';
    d.textContent = t;
    box.append(d);
  };
  const row = (label, price, btn, fn, dis) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + label + '</span><i>' + price + '</i>';
    const b = document.createElement('button');
    b.textContent = btn;
    b.disabled = !!dis;
    b.onclick = () => {
      fn();
      ping(700);
      redo();
    };
    r.append(b);
    box.append(r);
  };
  if (shipwrightOpen() && e.o.main) {
    head('The shipwright');
    const t = lineFrom('shipwright.hello');
    if (t) {
      const p = document.createElement('p');
      p.className = 'sub';
      p.textContent = t;
      box.append(p);
    }
    for (const u of UPG) {
      const l = u.have(),
        [, name, does] = u.name.match(/^(.*?)(?: \((.*)\))?$/),
        label = '<b>' + name + '</b> ' + '●'.repeat(l) + '○'.repeat(u.max - l) + (does ? '<br><span class="sub">' + does + '</span>' : ''); // (as the refits below it)
      if (l >= u.max) {
        row(label, '', 'Fitted', () => {}, true);
        continue;
      }
      const c = u.cost(l);
      row(
        label,
        c + 'c',
        'Fit',
        () => {
          coins(-c);
          u.buy();
          saveLog();
          say('', lineFrom('shipwright.done') || 'Done. She sails the same, only better.');
        },
        LOG.coins < c
      );
    }
  }
}

// ---------- every frame: the clock, the net, and telling you when the shipwright opens ----------
let _netT = 80;
function econTick(dt) {
  LOG.clock += dt;
  if (shipwrightOpen() && !LOG.up.told) {
    LOG.up.told = 1;
    saveLog();
    say(
      '',
      lineFrom('shipwright.unlock') ||
        'Word comes that the shipwrights in the big harbours will fit upgrades now: a bigger hold, a better rod, a net.'
    );
  }
  if (LOG.up.net && CAP.t <= 0 && B.speed > 1.5 && B.speed < 6) {
    _netT -= dt;
    if (_netT < 0) {
      _netT = 70 + Math.random() * 40;
      if (holdN() < HOLD_MAX) {
        const f = fishPick();
        holdAdd(f.id, 1);
        LOG.fishing.caught[f.id] = (LOG.fishing.caught[f.id] || 0) + 1;
        hint('something in the net · a ' + f.id);
        ping(880);
      }
    }
  }
}
