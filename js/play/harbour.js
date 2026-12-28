// =====================================================================
//  THE HARBOUR CARD: "Go ashore" is now "Dock". Docking opens a card for the island with everything
//  it offers, so a visit takes two taps instead of a walk: the market (with the bounty board and,
//  in big harbours, the shipwright), the harbour master's job, the locals' gossip, the mapmaker,
//  your room in Zoutmond, searching the island for its finds, and any job of yours that waits here.
//  Docking counts as a visit. Open Sea is played at sea: you never walk on the islands.
// =====================================================================
const HBR = { e: null, visit: null, searched: {} };
function hbIsland() {
  return landing ? islandAt(landing.x, landing.z) : null;
}
function hbRow(icon, title, sub, fn, dis) {
  const b = document.createElement('button');
  b.className = 'hb';
  b.disabled = !!dis;
  b.innerHTML =
    '<span class="hi">' +
    inkText(icon) +
    '</span><span class="ht"><b>' +
    title +
    '</b>' +
    (sub ? '<small>' + sub + '</small>' : '') +
    '</span>';
  b.onclick = fn;
  return b;
}
function hbBack(e) {
  const b = document.createElement('button');
  b.className = 'hbBack';
  b.textContent = '← ' + e.o.name + ' harbour';
  b.onclick = () => openHarbour(e);
  return b;
}
// ---------- what a harbour card offers: every feature adds to these lists, in its own file ----------
//  HB_ARRIVE: fn(e)            runs each time the card opens, before it is drawn (a delivery, a race won)
//  HB_ROWS:   {order, rows}    rows(e, L) returns a row (or a list of rows, or nothing); lowest order on top
//  HB_AFTER:  fn(e, box, list) last touches once every row is there (a different title, say)
//  "Cast off" is the button at the foot of the card (play/dock.js); on a page behind the card it says "Back".
const HB_ARRIVE = [],
  HB_ROWS = [],
  HB_AFTER = [];
function hbAddRows(order, rows) {
  HB_ROWS.push({ order, rows });
  HB_ROWS.sort((a, b) => a.order - b.order);
}
function openHarbour(e) {
  if (!e) return;
  if (typeof MENU !== 'undefined' && MENU.paused) return;
  hbtOpen(e); // (what is said from here on goes on the pile: play/harbour-talk.js)
  for (const f of HB_ARRIVE)
    try {
      f(e);
    } catch (err) {
      console.error(err);
    }
  HBR.e = e;
  const L = e.lab && !e.lab.fail ? e.lab : null,
    box = $('pnlB');
  box.innerHTML = '';
  B.speed = 0;
  B.hv = 0;
  if (!B.anchor) toggleAnchor();
  if (FSH.state !== 'off') fishReel();
  if (SPY.on) spyToggle(false);
  // the first time you tie up on this visit: it counts as visited, someone tells you something, the mapmaker looks up
  if (HBR.visit !== e.o.name) {
    HBR.visit = e.o.name;
    gossipOnLand(e);
  }
  // the mapmaker looks up every time (it only acts once): back from beating a guardian close by, the
  // page is handed over even if you never sailed far enough away to start a new visit
  seaProgress(e);
  const life = L && L.name ? L.name.life : '';
  const h = document.createElement('div');
  h.className = 'hbMain';
  h.innerHTML =
    '<h3>' +
    e.o.name +
    '</h3><p class="sub">' +
    (SEA_NAME[e.o.reg] || '') +
    (life ? ' · ' + life.toLowerCase() : '') +
    '</p>';
  box.append(h);
  if (!L) {
    const p = document.createElement('p');
    p.className = 'sub';
    p.textContent = 'The harbour is still coming out of the haze…';
    box.append(p);
    setTimeout(() => {
      if (HBR.e === e && $('pnl').style.display === 'flex') openHarbour(e);
    }, 700);
  }
  const list = document.createElement('div');
  list.className = 'hbList';
  box.append(list);
  const rows = [];
  for (const R of HB_ROWS) {
    let got = null;
    try {
      got = R.rows(e, L);
    } catch (err) {
      console.error(err);
    }
    for (const b of [].concat(got || [])) if (b) rows.push({ b, order: R.order });
  }
  for (const f of HB_AFTER)
    try {
      f(e, box, list);
    } catch (err) {
      console.error(err);
    }
  hbTidy(e, box, rows); // (what to do next on top, the rest folded: play/next-step.js)
  hbtCards(e, box);
  $('pnl').style.display = 'flex';
}
// a "new" or "ready" badge on a row
function hbBadge(b, word) {
  if (b && word) b.querySelector('.ht b').insertAdjacentHTML('beforeend', ' <em class="badge">' + word + '</em>');
  return b;
}
const hbNewsOf = e => (typeof hbNews === 'function' ? hbNews(e) : {});
// ---------- the harbour's own rows ----------
// a step of your job that used to need walking: done here
hbAddRows(14, e => {
  if (!LOG.q) return null;
  const st = LOG.q.steps[LOG.q.i];
  // (old saves call these steps 'foot': they were walked to, once)
  if (!(
    st &&
    (st.kind === 'dock' || st.kind === 'foot') &&
    (st.isl === e.o.name || islandAt(st.x, st.z) === e)
  ))
    return null;
  return hbRow(
    '&#10148;',
    st.text.replace(/^(Dock and |Dock: |Dock at [^:]+? and )/, '').replace(/^./, c => c.toUpperCase()),
    'your job: ' + LOG.q.title,
    () => {
      questStepDone();
      openHarbour(e);
    }
  );
});
hbAddRows(20, (e, L) =>
  L && L.market
    ? hbRow(
        '&#9878;',
        'The market',
        e.o.main && LOG.open >= 2 ? 'goods and the shipwright' : 'buy and sell goods',
        () => {
          openTrade(e);
          $('pnlB').prepend(hbBack(e));
          HBR.mk = (HBR.mk | 0) + 1;
          const t = HBR.mk % 2 ? lineFrom('market.hello', linesVars(e)) : null; // (every other visit)
          if (t) say('At the market', t);
        }
      )
    : null
);
hbAddRows(30, (e, L) =>
  L && L.name && L.name.life === 'Inhabited'
    ? hbRow('&#10077;', 'Talk to the locals', 'what they say about the other islands', () => {
        const t = gossipLine(e);
        const names = LINES.sec['names.' + e.o.reg] || ['Someone'];
        if (t) say(typeof localName === 'function' ? localName(e.o.reg, t) : names[Math.floor(Math.random() * names.length)], t);
        else say('', 'Nobody has much to say today.');
        openHarbour(e);
      })
    : null
);
hbAddRows(40, e => {
  if (!e.o.main) return null;
  const cur = SEA_ORDER[LOG.open - 1],
    left = typeof seaNeed === 'function' ? seaNeed(cur) : 0,
    here = e.o.reg === cur;
  if (!here || LOG.open >= SEA_ORDER.length) return null; // (no new pages here)
  const b = hbRow(
    '&#10022;',
    'The mapmaker',
    left > 0
      ? seaNeedText(cur).replace(/^./, c => c.toLowerCase())
      : (typeof seaBossNote === 'function' && seaBossNote(cur)) || 'a new page of the chart is ready',
    () => {
      seaProgress(e);
      openHarbour(e);
    }
  );
  return hbNewsOf(e).map ? hbBadge(b, 'ready') : b;
});
hbAddRows(45, e =>
  e.o.name === 'Zoutmond' && typeof homePanel === 'function'
    ? hbBadge(
        hbRow('&#8962;', 'Your room', roomN() ? roomN() + ' things in it have a story' : 'above the harbour', () => {
          openLogbook('home');
          $('pnlB').prepend(hbBack(e));
        }),
        roomN() > (LOG.home.seen | 0) ? 'new' : ''
      )
    : null
);
// the island's one find (it is on no other island), and the chest on its sandbar
hbAddRows(50, (e, L) => {
  if (!(L && L.finds !== false)) return null;
  const F = foundOf(e),
    left = F[0] ? [] : [0];
  const did = HBR.searched[e.o.name];
  if (!left.length && F[3]) return null; // (all found)
  const b = hbRow(
    '&#9906;',
    'Search the island',
    left.length
      ? did
        ? 'you have looked enough for one visit'
        : 'somebody left something here'
      : 'only the sandbar chest is left · sail over it at low tide',
    () => {
      HBR.searched[e.o.name] = 1;
      findCollect(e, left[0], 'searching ' + e.o.name);
      openHarbour(e);
    },
    !left.length || did
  );
  return hbNewsOf(e).search ? hbBadge(b, 'ready') : b;
});
$('bShore').onclick = () => {
  const e = hbIsland();
  if (e) openHarbour(e);
};
// the nearest shore in any direction, up to 80 m away: where you can dock
let landing = null;
function findLanding() {
  landing = null;
  if (typeof INSIDE !== 'undefined' && INSIDE.k > 0.25) return; // (no docking from inside an island: play/inside.js)
  let best = null;
  for (const e of ISL) {
    if (e.o.land === false) continue;
    if (Math.hypot(e.o.x - B.x, e.o.z - B.z) > e.o.r * 1.6 + 90) continue;
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (let s = 2; s < 80; s += 2) {
        const x = B.x + ca * s,
          z = B.z + sa * s;
        if (groundH(x, z) > 0.4) {
          if (!best || s < best.d) {
            let ix = x,
              iz = z;
            for (let q = 0; q < 10 && groundH(ix, iz) < 1.2; q++) {
              ix += ca * 1.5;
              iz += sa * 1.5;
            }
            if (
              !(e.lms || []).some(
                q => q.r && Math.hypot(ix - (e.o.x + q.x), iz - (e.o.z + q.z)) < q.r * 0.9 + 1.8
              )
            )
              best = { x: ix, z: iz, yaw: Math.atan2(-ca, -sa), d: s };
          }
          break;
        }
      }
    }
  }
  landing = best;
}
// the Dock button: shown when there is somewhere to dock
function uiShore() {
  const b = $('bShore');
  if (landing) b.textContent = 'Dock · ' + Math.round(landing.d) + ' m';
  b.style.display = landing ? 'flex' : 'none';
}
// a new visit starts when you sail away
setInterval(() => {
  if (HBR.visit) {
    const e = ISL.find(q => q.o.name === HBR.visit);
    if (e && Math.hypot(e.o.x - B.x, e.o.z - B.z) > e.o.r * 1.8 + 60) {
      HBR.visit = null;
      HBR.searched = {};
    }
  }
}, 2000);
// ---------- what is said while a card is open shows in the card (the story line is hidden behind it) ----------
function pnlMsg(who, text) {
  if (hbtSay(who, text)) return;
  let m = $('pnlM');
  if (!m) {
    m = document.createElement('div');
    m.id = 'pnlM';
    $('pnlB').before(m);
  }
  m.innerHTML = (who ? '<b>' + who + '</b> ' : '') + text;
  m.classList.remove('on');
  void m.offsetWidth;
  m.classList.add('on');
  clearTimeout(pnlMsg.t);
  pnlMsg.t = setTimeout(() => m.classList.remove('on'), 14000);
}
{
  const open = () => $('pnl').style.display === 'flex' || HBT.opening;
  const _say = say,
    _now = sayNow;
  say = function (who, text) {
    if (text && open()) return pnlMsg(who, text);
    return _say.apply(this, arguments);
  };
  sayNow = function (who, text) {
    if (text && open()) return pnlMsg(who, text);
    return _now.apply(this, arguments);
  };
  // a fresh card starts without the last island's words
  HB_ARRIVE.push(e => {
    if (HBR.e !== e && $('pnlM')) $('pnlM').classList.remove('on');
  });
}
