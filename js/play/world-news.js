// =====================================================================
//  THE NEWS OF THE WIDE WATER: the world has troubles of its own, and they go on whether you help or not.
//   Every sea has one story (a bad harvest, a fever, two villages that can't stand each other ...) and over all
//   of them hangs a war. A story moves through its stages by itself; each stage changes what people say, what
//   things cost, and who you meet at sea. Somewhere in it somebody needs something: bring it and it ends well.
//   The words are in data/lines.txt:
//     [news.<id>.<stage>]  first line the headline, second what the notice says      [talk.<id>.<stage>]  what people say
//     [news.<id>.<end>]    how it ended (good, bad ...)      [news.<id>.again]   the first notice after the reset
//   THE RESET (LOG.story.act 1) starts it all over: the war that broke out is only a rumour again. You know how
//   it goes, so you can help before it is asked, and there is a ship to be saved (SEV_KINDS.halcyon).
//   To add a story: one entry in NEWS, and its lines. Time is counted in minutes of sailing in that sea
//   (elsewhere it runs at a third of the speed, so nothing is lost behind your back).
// =====================================================================
saveDefaults({ news: { a: {}, old: {}, again: 0, wed: 0, hal: 0 } });
const isFood = g => (isFish(g) && (BASEP[g] || 6) < 50) || FOODS.includes(g) || ['apples', 'eggs', 'cheese', 'flour', 'honey'].includes(g);
const NEWS = [
  {
    id: 'harvest', sea: 'king', icon: '&#10047;',
    on: () => Object.keys(LOG.visited).length >= 2,
    st: [{ min: 5 }, { min: 14, k: g => (isFood(g) ? 1.5 : 1) }, { min: 14, k: g => (isFood(g) ? 1.8 : 1) }],
    ask: [{ at: 'Veerhaven', from: 1, to: 2, good: isFood, what: 'food', n: 6, end: 'good' }],
    after: { good: g => (isFood(g) ? 0.9 : 1), bad: g => (isFood(g) ? 1.25 : 1) }
  },
  {
    id: 'feud', sea: 'king', icon: '&#9876;',
    on: () => !!(LOG.visited.Hollewiek || LOG.visited.Kraaienhoek) && Object.keys(LOG.visited).length >= 3,
    st: [{ min: 6 }, { min: 18 }],
    ask: [
      { at: 'Hollewiek', from: 0, to: 1, good: g => g === 'timber', what: 'timber', n: 3, end: 'holle' },
      { at: 'Kraaienhoek', from: 0, to: 1, good: g => g === 'rope', what: 'rope', n: 3, end: 'kraai' }
    ]
  },
  {
    id: 'wind', sea: 'witch', icon: '&#8776;',
    st: [{ min: 5 }, { min: 16, k: g => (g === 'rope' ? 1.6 : 1) }],
    ask: [{ at: 'Lantern Bight', from: 1, to: 1, good: g => g === 'rope', what: 'rope', n: 4, end: 'good' }]
  },
  {
    id: 'fever', sea: 'drown', icon: '&#9681;',
    st: [{ min: 5 }, { min: 16, k: g => (g === 'apples' || g === 'lamp oil' ? 1.6 : 1) }],
    ask: [{ at: 'Saltgate', from: 1, to: 1, good: g => g === 'apples', what: 'apples', n: 6, end: 'good' }]
  },
  {
    id: 'lights', sea: 'murk', icon: '&#128367;',
    st: [{ min: 5 }, { min: 16, k: g => (g === 'lamp oil' ? 1.5 : 1) }],
    ask: [{ at: 'Lantern Hold', from: 1, to: 1, good: g => g === 'lamp oil', what: 'lamp oil', n: 4, end: 'good' }]
  },
  {
    id: 'hammers', sea: 'ember', icon: '&#9874;',
    st: [{ min: 5, k: g => (g === 'tools' ? 1.4 : 1) }, { min: 16, k: g => (g === 'tools' ? 1.8 : 1) }],
    ask: [{ at: 'Pyrgos', from: 0, to: 1, good: isFood, what: 'food', n: 6, end: 'good' }]
  },
  {
    id: 'loud', sea: 'sleep', icon: '&#128276;',
    st: [{ min: 4 }, { min: 16, k: g => (g === 'wool' ? 1.5 : 1) }],
    ask: [{ at: 'Hush', from: 0, to: 1, good: g => g === 'wool', what: 'wool', n: 4, end: 'good' }]
  },
  {
    id: 'ice', sea: 'frost', icon: '&#10052;',
    st: [{ min: 4 }, { min: 16, k: g => (isFood(g) ? 1.6 : g === 'timber' ? 1.4 : 1) }],
    ask: [{ at: 'Last Kettle', from: 0, to: 1, good: g => g === 'timber', what: 'timber', n: 5, end: 'good' }]
  },
  {
    // the war: not by the clock but by how far you have come
    id: 'war', sea: null, icon: '&#9873;',
    on: () => Object.keys(LOG.visited).length >= 3,
    stage: () => (LOG.news.again ? 0 : LOG.open >= 6 ? 3 : LOG.open >= 4 ? 2 : LOG.open >= 2 ? 1 : 0),
    st: [
      {},
      { k: g => (g === 'timber' || g === 'rope' ? 1.4 : 1) },
      { k: g => (g === 'timber' || g === 'rope' || g === 'tools' ? 1.4 : 1) },
      { k: g => (['timber', 'rope', 'tools', 'lamp oil', 'salted fish', 'smoked fish'].includes(g) ? 1.6 : 1) }
    ],
    ask: [],
    after: { bad: g => (['timber', 'rope', 'tools', 'lamp oil', 'salted fish', 'smoked fish'].includes(g) ? 1.6 : 1) }
  }
];
const newsOf = id => LOG.news.a[id];
const newsArc = id => NEWS.find(A => A.id === id);
const newsStage = id => {
  const s = newsOf(id);
  return s && !s.end ? s.st : -1;
};
const warOn = () => newsStage('war') >= 3 || (newsOf('war') && newsOf('war').end === 'bad');
const newsText = (id, k) => LINES.sec['news.' + id + '.' + k] || [];
// ---------- what it does to prices (play/economy.js asks) ----------
function newsK(e, g) {
  let k = 1;
  for (const A of NEWS) {
    const s = newsOf(A.id);
    if (!s || (A.sea && e.o.reg !== A.sea)) continue;
    const f = s.end ? A.after && A.after[s.end] : A.st[s.st] && A.st[s.st].k;
    if (f) k *= f(g);
  }
  return Math.min(2.2, k);
}
// ---------- the clock ----------
function newsGo(A, st) {
  const s = newsOf(A.id);
  s.st = st;
  s.t = 0;
  s.seen = 0;
  saveLogSoon();
}
function newsEnd(id, end) {
  const s = newsOf(id);
  if (!s || s.end) return;
  s.end = end;
  s.seen = 0;
  s.day = (LOG.food && LOG.food.day) || 1;
  saveLogSoon();
}
let _nwT = 0;
SEA_TICKS.push(dt => {
  if ((_nwT += dt) < 1) return;
  const d = _nwT;
  _nwT = 0;
  if (typeof storyMoment === 'function' && storyMoment()) return;
  const N = LOG.news,
    sea = seaAt(B.x, B.z);
  // after the reset everything starts over
  if (storyAfter() && !N.again) {
    N.old = {};
    for (const id in N.a) N.old[id] = N.a[id].end || 's' + N.a[id].st;
    N.a = {};
    N.again = 1;
    N.wed = 0;
    saveLogSoon();
  }
  for (const A of NEWS) {
    let s = N.a[A.id];
    if (!s) {
      // it starts when you first tie up in that sea
      const go = A.on ? A.on() : ISL.some(e => e.o.reg === A.sea && LOG.visited[e.o.name]);
      if (go) {
        s = N.a[A.id] = { st: 0, t: 0, got: {}, seen: 0 };
        saveLogSoon();
      }
      continue;
    }
    if (LOG.story.end && A.id === 'war' && s.end !== 'wind' && s.end !== 'peace') {
      s.end = null;
      newsEnd('war', 'wind'); // (nobody can fight a war in a wind that has made up its mind)
    }
    if (s.end) continue;
    if (A.stage) {
      const w = A.stage();
      if (w > s.st) newsGo(A, w);
      if (N.again && LOG.open >= 8 && !N.hal) newsEnd('war', 'bad'); // (the ship was never warned)
      continue;
    }
    s.t += d * (sea === A.sea ? 1 : 0.33);
    if (s.t > A.st[s.st].min * 60) {
      if (s.st + 1 < A.st.length) newsGo(A, s.st + 1);
      else newsEnd(A.id, 'bad');
    }
  }
});
// ---------- somebody needs something ----------
// what can be handed over here now: [{A, Q, s}]
function newsAsks(e) {
  const out = [];
  for (const A of NEWS) {
    const s = newsOf(A.id);
    if (!s || s.end) continue;
    for (const Q of A.ask) if (Q.at === e.o.name && s.st <= Q.to && (s.st >= Q.from || LOG.news.again)) out.push({ A, Q, s });
  }
  return out;
}
const newsHave = Q => Object.keys(LOG.hold).filter(Q.good).sort((a, b) => (BASEP[a] || 6) - (BASEP[b] || 6)); // (the cheapest first)
function newsGive(e, A, Q, s) {
  const k = Q.end;
  let n = 0,
    worth = s.worth || 0;
  while ((s.got[k] | 0) < Q.n) {
    const g = newsHave(Q)[0];
    if (!g) break;
    worth += (BASEP[g] || 6) * newsK(e, g);
    holdAdd(g, -1);
    s.got[k] = (s.got[k] | 0) + 1;
    n++;
  }
  s.worth = worth;
  if (!n) return;
  ping(740);
  if (s.got[k] < Q.n) {
    saveLog();
    say('', n + ' ' + Q.what + ' carried ashore. ' + (Q.n - s.got[k]) + ' more and it will do.');
    return;
  }
  newsEnd(A.id, k);
  s.seen = 1;
  LOG.rep = (LOG.rep | 0) + 1;
  const pay = Math.min(150, Math.round(worth * 1.3 + 25));
  coins(pay, 'from the people of ' + e.o.name);
  saveLog();
  const T = newsText(A.id, k);
  if (typeof storyPage === 'function') storyPage('<b>' + (T[0] || '') + '</b><i>' + (T[1] || '') + '</i><div class="sub" style="font-size:13px;opacity:.75;margin-top:8px">+' + pay + ' coins, all they could put together</div>');
}
// ---------- in the harbour ----------
const newsLives = e => e.lab && !e.lab.fail && e.lab.name && e.lab.name.life === 'Inhabited';
// what this harbour talks about: its own sea's stories, and the war
const newsHere = e => NEWS.filter(A => newsOf(A.id) && (!A.sea || A.sea === e.o.reg));
hbAddRows(13, e =>
  newsAsks(e).map(({ A, Q, s }) => {
    const have = newsHave(Q).reduce((a, g) => a + LOG.hold[g], 0),
      need = Q.n - (s.got[Q.end] | 0),
      T = newsText(A.id, 'ask' + (A.ask.length > 1 ? '.' + Q.end : ''));
    return hbRow(
      A.icon,
      T[0] || 'They need ' + Q.what,
      (T[1] ? T[1] + ' · ' : '') + need + ' ' + Q.what + (have ? ' · you have ' + have : ''),
      () => {
        newsGive(e, A, Q, s);
        openHarbour(e);
      },
      !have
    );
  })
);
hbAddRows(22, e => {
  if (!newsLives(e)) return null;
  const L = newsHere(e);
  if (!L.length) return hbRow('&#9998;', 'The notice board', noticeLocal(e)[0][0], () => openNews(e));
  const fresh = L.filter(A => !newsOf(A.id).seen),
    top = newsNow(fresh[0] || L[0]);
  const b = hbRow('&#9998;', 'The notice board', top[0] || 'news of the Wide Water', () => openNews(e));
  return fresh.length ? hbBadge(b, 'new') : b;
});
function newsNow(A) {
  const s = newsOf(A.id);
  if (s.end) return newsText(A.id, s.end);
  if (LOG.news.again && s.st === 0) {
    const T = newsText(A.id, 'again');
    if (T.length) return T;
  }
  return newsText(A.id, s.st);
}
function openNews(e) {
  const box = $('pnlB');
  box.innerHTML = '';
  box.append(hbBack(e));
  const h = document.createElement('div');
  let H = '<h3>The notice board</h3><p class="sub">' + e.o.name + ' · day ' + ((LOG.food && LOG.food.day) || 1) + '</p>';
  for (const A of newsHere(e)) {
    const s = newsOf(A.id),
      T = newsNow(A);
    if (!T.length) continue;
    H += '<div class="nws' + (s.seen ? '' : ' new') + '"><b>' + T[0] + '</b><span>' + (T[1] || '') + '</span>';
    const dear = !e.lab.market ? [] : ['timber', 'rope', 'tools', 'lamp oil', 'apples', 'wool'].filter(g => {
      const f = s.end ? A.after && A.after[s.end] : A.st[s.st] && A.st[s.st].k;
      return f && f(g) > 1.1 && !isFood(g);
    });
    const f = s.end ? A.after && A.after[s.end] : A.st[s.st] && A.st[s.st].k;
    if (e.lab.market && f && f('eggs') > 1.1) dear.unshift('food');
    else if (e.lab.market && f && f('apples') > 1.1) dear.unshift('apples');
    if (dear.length) H += '<small>Dear now: ' + dear.join(', ') + '</small>';
    if (!s.end)
      for (const Q of A.ask)
        if (s.st <= Q.to && (s.st >= Q.from || LOG.news.again))
          H += '<small>&#10148; ' + (Q.n - (s.got[Q.end] | 0)) + ' ' + Q.what + ' wanted at ' + Q.at + '</small>';
    H += '</div>';
    s.seen = 1;
  }
  for (const [t, x, now] of noticeLocal(e)) {
    H += '<div class="nws"><b>' + t + '</b><span>' + x + '</span></div>';
    if (now) now();
  }
  h.innerHTML = H;
  box.append(h);
  saveLogSoon();
  $('pnl').style.display = 'flex';
}
// the harbourmaster says first what his island is short of, in his own words (and why there is none of it in the market)
if (typeof HM_TIPS !== 'undefined')
  HM_TIPS.unshift(e => {
    const q = newsAsks(e)[0];
    if (!q || HM.need === e.o.name + q.A.id) return null; // (once a visit)
    HM.need = e.o.name + q.A.id;
    return lineFrom('harbour.need', { what: q.Q.what, n: q.Q.n - (q.s.got[q.Q.end] | 0) });
  });
// who of the locals says a line: a woman if it speaks of "my husband", a man if of "my wife"
function localName(reg, t) {
  let N = LINES.sec['names.' + reg] || ['Someone'];
  const she = typeof FACE_SHE !== 'undefined' ? n => FACE_SHE.test(n) : () => false,
    pick = /\bmy husband\b/i.test(t || '') ? N.filter(she) : /\bmy wife\b/i.test(t || '') ? N.filter(n => !she(n)) : N;
  if (pick.length) N = pick;
  return N[Math.floor(Math.random() * N.length)];
}
// the locals talk about it (the harbourmaster does not: he has his own words, above)
{
  const _g = gossipLine;
  gossipLine = function (e, hm) {
    if (e && e.o && !hm && Math.random() < 0.5) {
      const t = newsTalk(e.o.reg);
      if (t) return t;
    }
    return _g.apply(this, arguments);
  };
}
function newsTalk(reg) {
  const L = [];
  for (const A of NEWS) {
    const s = newsOf(A.id);
    if (!s || (A.sea && A.sea !== reg)) continue;
    const k = 'talk.' + A.id + '.' + (s.end || (LOG.news.again && s.st === 0 && LINES.sec['talk.' + A.id + '.again'] ? 'again' : s.st));
    if (LINES.sec[k] && LINES.sec[k].length) L.push(k);
  }
  return L.length ? lineFrom(L[Math.floor(Math.random() * L.length)]) : null;
}
// ---------- at sea: ships that call the news across, and the King's squadron ----------
{
  const _sp = trfSpawn;
  trfSpawn = function () {
    const w = newsStage('war'),
      p = warOn() ? 0.45 : w >= 1 ? 0.2 : 0;
    if (Math.random() < p && !TRF.ships.some(s => s.k === 'war')) {
      const reg = seaAt(B.x, B.z),
        R = trfRoutes(reg).filter(r => Math.hypot((r.x0 + r.x1) / 2 - B.x, (r.z0 + r.z1) / 2 - B.z) < 3000);
      if (R.length) {
        const forge = reg === 'ember' || (reg === 'drown' && Math.random() < 0.4),
          mk = () => {
            const m = propBoat('cutter', forge ? '#2b2628' : '#5d6670', forge ? 0xa8402c : 0xc9cdd0, { pen: forge ? '#e0ac34' : '#33456b' });
            m.scale.setScalar(1.7);
            TRF.g.add(m);
            return m;
          };
        const S = { k: 'war', forge, r: R[Math.floor(Math.random() * R.length)], fwd: Math.random() < 0.5, s: 0.1 + Math.random() * 0.8, t: 0, life: 700, sp: 5.2, m: mk(), m2: mk() };
        trfPos(S);
        if (Math.hypot(S.x - B.x, S.z - B.z) < 350) {
          TRF.g.remove(S.m, S.m2);
          return;
        }
        TRF.ships.push(S);
        return;
      }
    }
    return _sp.apply(this, arguments);
  };
}
let _nwHail = 0;
SEA_TICKS.push(dt => {
  _nwHail -= dt;
  if (_nwHail > 0 || (typeof HBR !== 'undefined' && HBR.e) || dirBusy()) return;
  for (const S of TRF.ships) {
    if (S.hailed || !(S.k === 'convoy' || S.k === 'war' || S.k === 'patrol') || (S.pir && !S.pir.off) || !trfNear(S, 95)) continue;
    S.hailed = 1;
    const t = S.k === 'war' ? lineFrom(S.forge ? 'hail.forge' : warOn() ? 'hail.war' : 'hail.fleet') : newsTalk(seaAt(B.x, B.z));
    if (!t) continue;
    _nwHail = 120;
    say(S.k === 'war' ? (S.forge ? 'A Pyrgos raider' : 'The King’s squadron') : S.k === 'patrol' ? 'The navy cutter' : 'A merchant, across the water', t);
    return;
  }
});
// ---------- what you meet ----------
// alongside: slow and close. Returns true once
function newsAlong(S, dt, name, r) {
  const d = dist2(S.x, S.z);
  if (!S.asked) seaPill('&#9875; <b>' + name + '</b> · ' + (d < r ? 'slow down' : 'come alongside') + ' · ' + Math.round(d) + ' m');
  if (!S.asked && d < r && B.speed < 4.5) {
    S.asked = 1;
    return true;
  }
  return false;
}
function newsFloat(m, x, z, h, lift) {
  m.position.set(x, seaY(x, z) - 0.2 + (lift || 0), z);
  m.rotation.set(0.05 * Math.sin(time * 1.1 + x), h, 0.07 * Math.sin(time * 0.9 + z));
}
// a family with everything they own in one boat: the hungry winter, or the war
SEV_KINDS.leaving = {
  w: 1.6,
  ok: () => (seaAt(B.x, B.z) === 'king' && (newsStage('harvest') === 2 || (newsOf('harvest') && newsOf('harvest').end === 'bad' && !LOG.news.left))) || (warOn() && !LOG.news.left),
  spawn() {
    const p = openWater(150, 240, B.h + Math.PI, 1.2);
    if (!p) return null;
    const m = propFerry();
    SEV.g.add(m);
    return { m, x: p.x, z: p.z, h: Math.random() * TAU, life: 260, war: !(newsStage('harvest') === 2) && warOn() };
  },
  tick(S, dt) {
    S.x -= Math.sin(S.h) * 0.5 * dt;
    S.z -= Math.cos(S.h) * 0.5 * dt;
    newsFloat(S.m, S.x, S.z, S.h);
    if (newsAlong(S, dt, 'A crowded little boat', 20)) {
      const food = Object.keys(LOG.hold).filter(isFood).sort((a, b) => (BASEP[a] || 6) - (BASEP[b] || 6)),
        n = food.reduce((a, g) => a + LOG.hold[g], 0),
        go = (t, r) => {
          if (SEV.cur !== S) return;
          LOG.rep = (LOG.rep | 0) + r;
          LOG.news.left = 1;
          saveLogSoon();
          say('', t);
          S.done = 1;
        };
      seaChoice('A crowded little boat', lineFrom(S.war ? 'meet.leaving.war' : 'meet.leaving') || 'They have everything they own aboard.', [
        ['Give them food (2)', () => {
          for (let k = 0; k < 2; k++) holdAdd(food.find(g => LOG.hold[g]), -1);
          coins(12, 'a button, a spoon and some small change');
          go(lineFrom('meet.leaving.fed') || 'They wave until you can’t see them.', 1);
        }, n < 2],
        ['Give them 15 coins', () => {
          coins(-15, 'for the boat with the children');
          go(lineFrom('meet.leaving.paid') || 'The woman holds the purse in both hands.', 1);
        }, LOG.coins < 15],
        ['Wish them luck', () => go(lineFrom('meet.leaving.passed') || 'They nod. They have heard it before.', 0)]
      ]);
    }
    return S.done || S.t > S.life || dist2(S.x, S.z) > 650;
  }
};
// after a sea fight: two sailors on one hatch, one from each side
SEV_KINDS.hatch = {
  w: 1.6,
  ok: () => warOn() && !LOG.news.hatch,
  spawn() {
    const p = openWater(150, 240, B.h + Math.PI, 1.2);
    if (!p) return null;
    const m = prop(91, (K, C) => {
      for (let k = 0; k < 5; k++) K.block(0.62, 0.16, 2.6, -1.3 + k * 0.65, 0, 0, k % 2 ? C.wood : C.woodM, 0, 0.03);
      for (const z of [-0.9, 0.9]) K.block(3.3, 0.14, 0.24, 0, 0.13, z, C.dark, 0, 0.03);
      pSailor(K, -0.8, 0.25, 0.1, { coat: '#33456b', hat: 'cap', ry: 0.4 });
      pSailor(K, 0.8, 0.25, -0.1, { coat: '#a8402c', hat: 'scarf', ry: -0.4 });
    });
    SEV.g.add(m);
    const deb = [0, 1, 2].map(k => {
      const q = propPlank(k);
      SEV.g.add(q);
      return { m: q, x: p.x + (Math.random() - 0.5) * 26, z: p.z + (Math.random() - 0.5) * 26 };
    });
    return { m, deb, x: p.x, z: p.z, h: Math.random() * TAU, life: 280 };
  },
  tick(S, dt) {
    newsFloat(S.m, S.x, S.z, S.h, 0.25);
    for (const q of S.deb) newsFloat(q.m, q.x, q.z, q.x, 0.15);
    if (newsAlong(S, dt, 'Two sailors on a hatch', 17))
      seaChoice('Two sailors on a hatch', lineFrom('meet.hatch') || 'One in blue, one in red.', [
        ['Take them both aboard', () => {
          if (SEV.cur !== S) return;
          LOG.news.hatch = 1;
          LOG.rep = (LOG.rep | 0) + 1;
          saveLog();
          say('', lineFrom('meet.hatch.aboard') || 'They share a blanket.');
          S.done = 1;
        }],
        ['Throw them a line and a loaf', () => {
          if (SEV.cur !== S) return;
          LOG.news.hatch = 2;
          saveLog();
          say('', lineFrom('meet.hatch.left') || 'They will be picked up.');
          S.done = 1;
        }]
      ]);
    return S.done || S.t > S.life || dist2(S.x, S.z) > 650;
  }
};
HB_ARRIVE.push(e => {
  if (LOG.news.hatch !== 1 || !newsLives(e)) return;
  LOG.news.hatch = 3;
  coins(35, 'two sailors, set ashore');
  setTimeout(() => say('', lineFrom('meet.hatch.ashore') || 'They shake hands on the quay.'), 900);
});
// the wedding that ends the feud: a string of dressed boats
SEV_KINDS.wedding = {
  w: 9,
  ok: () => newsOf('feud') && newsOf('feud').end && !LOG.news.wed && seaAt(B.x, B.z) === 'king',
  spawn() {
    const p = openWater(170, 260, B.h + Math.PI, 1.0);
    if (!p) return null;
    const L = [['cutter', '#efe7da', 0xf4ecd8, '#c0432f'], ['sloop', '#2f5f8a', 0xe8dcc0, '#d99a3a'], ['sloop', '#c0432f', 0xe8dcc0, '#2f7a78'], ['lugger', '#5d7a45', 0xf0d890, '#c0432f']].map((q, i) => {
      const m = propBoat(q[0], q[1], q[2], { pen: q[3] });
      SEV.g.add(m);
      return { m, i };
    });
    return { L, x: p.x, z: p.z, h: B.h + (Math.random() - 0.5), life: 240, with: 0 };
  },
  tick(S, dt) {
    S.h += 0.02 * dt;
    S.x -= Math.sin(S.h) * 3 * dt;
    S.z -= Math.cos(S.h) * 3 * dt;
    if (groundH(S.x - Math.sin(S.h) * 60, S.z - Math.cos(S.h) * 60) > -5) S.h += 0.5 * dt;
    for (const q of S.L) {
      const b = q.i * 15,
        o = (q.i % 2 ? 1 : -1) * 6 * (q.i ? 1 : 0);
      newsFloat(q.m, S.x + Math.sin(S.h) * b + Math.cos(S.h) * o, S.z + Math.cos(S.h) * b - Math.sin(S.h) * o, S.h);
    }
    const d = dist2(S.x + Math.sin(S.h) * 20, S.z + Math.cos(S.h) * 20);
    if (d < 45) S.with += dt;
    seaPill('&#10022; <b>A wedding, under sail</b> · ' + (d < 45 ? 'sail along with them' : 'come and join them') + ' · ' + Math.round(d) + ' m');
    if (S.with > 7) {
      LOG.news.wed = 1;
      coins(20, 'a wedding purse, thrown across');
      say('', lineFrom('meet.wedding') || 'They throw bread and ribbons across.');
      if (typeof musicLift === 'function') musicLift(1.4);
      return true;
    }
    return S.t > S.life || d > 700;
  }
};
// THE HALCYON. In the loop you remember she was lost, each side blamed the other, and that was the war. This time
// you know. Stay beside her long enough to turn her head and she sails on, and there is nothing to fight about
SEV_KINDS.halcyon = {
  w: 60,
  ok: () => LOG.news.again && !LOG.news.hal && !LOG.story.end && newsOf('war') && !newsOf('war').end,
  spawn() {
    const p = openWater(190, 300, B.h + Math.PI, 0.9);
    if (!p) return null;
    const m = propBoat('cog', '#8a5a34', 0xefe2c4, { pen: '#d99a3a' });
    m.scale.setScalar(1.6);
    SEV.g.add(m);
    evBanner('The Halcyon', lineFrom('meet.halcyon') || 'You know that ship. You know what happens to her.', 'danger', 7);
    return { m, x: p.x, z: p.z, h: B.h + (Math.random() - 0.5) * 0.8, life: 300, turn: 0 };
  },
  tick(S, dt) {
    if (groundH(S.x - Math.sin(S.h) * 80, S.z - Math.cos(S.h) * 80) > -6) S.h += 0.4 * dt;
    S.x -= Math.sin(S.h) * 3.4 * dt;
    S.z -= Math.cos(S.h) * 3.4 * dt;
    newsFloat(S.m, S.x, S.z, S.h);
    const d = dist2(S.x, S.z);
    if (d < 40) S.turn += dt;
    if (d < 40 && !S.hail) {
      S.hail = 1;
      say('The mate of the Halcyon', lineFrom('meet.halcyon.hail') || '“What do you want, little boat?”');
    }
    seaPill('&#9873; <b>The Halcyon</b> · ' + (d < 40 ? 'stay beside her, make them listen: ' + Math.min(100, Math.round((S.turn / 14) * 100)) + '%' : 'get within 40 m of her · ' + Math.round(d) + ' m'));
    if (S.turn > 14) {
      LOG.news.hal = 1;
      newsEnd('war', 'peace');
      saveLog();
      const T = newsText('war', 'peace');
      storyPage('<b>' + (T[0] || 'The Halcyon') + '</b><i>' + (LINES.sec['meet.halcyon.saved'] || ['She turns.'])[0] + '</i>');
      return true;
    }
    return S.t > S.life || d > 800; // (missed: she comes by again another day, as long as you are still on your way)
  }
};
// ---------- in the logbook: under the story ----------
LOGBOOK_SECTIONS.push({
  tab: 'story',
  draw: box => {
    const L = NEWS.filter(A => newsOf(A.id));
    if (!L.length) return;
    const d = document.createElement('div');
    d.innerHTML =
      '<div class="th">News of the Wide Water</div>' +
      L.map(A => {
        const T = newsNow(A);
        return T.length ? '<p><b>' + T[0] + '</b><br><span class="sub">' + (T[1] || '') + '</span></p>' : '';
      }).join('');
    box.append(d);
  }
});
{
  const st = document.createElement('style');
  st.textContent =
    ".nws{background:#f6efdc;border:1px solid #d8c9a4;border-radius:4px;padding:9px 12px 10px;margin:8px 0;font:15px/1.45 'IM Fell English',Georgia,serif;color:#3b2c1e}" +
    '.nws.new{border-left:4px solid #b8402b}.nws b{display:block;font-size:17px;margin-bottom:2px}.nws span{display:block}.nws small{display:block;margin-top:5px;opacity:.75;font-size:13px}';
  document.head.append(st);
}
