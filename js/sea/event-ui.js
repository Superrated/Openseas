// =====================================================================
//  EVENTS AT SEA, MADE CLEAR: every event starts with a banner (what it is, what to do) and ends with a
//  result card (what you won or lost: coins, hull, cargo, a chart piece). Encounters, sea events and
//  sightings all use it.
//    evBanner(title, goal, tone)    tone: 'danger' | 'find' | 'calm'
//    evBegin(id, title, goal, tone) / evDone(id, win, text)  snapshot at the start, the difference at the end
//  The per-encounter refinements (choices, looks, balance) are in the second half.
// =====================================================================
const EVUI = { el: null, t: 0, snap: {} };
{
  const st = document.createElement('style');
  st.textContent =
    '#evCard{position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:30;min-width:220px;max-width:86vw;padding:9px 16px 10px;' +
    "border-radius:10px;background:rgba(251,246,234,.95);color:#2b2118;font:14px/1.35 'IM Fell English',Georgia,serif;text-align:center;" +
    'box-shadow:0 6px 18px rgba(0,0,0,.25);border-top:4px solid #2f3f66;opacity:0;transition:opacity .35s;pointer-events:none}' +
    '#evCard.on{opacity:1}#evCard b{display:block;font-variant:small-caps;letter-spacing:.06em;font-size:17px;margin-bottom:2px}' +
    '#evCard.danger{border-top-color:#b8402a}#evCard.find{border-top-color:#c9962c}#evCard.calm{border-top-color:#3f7f6a}' +
    '#evCard.win{border-top-color:#3f8a4c}#evCard.lose{border-top-color:#b8402a}' +
    '#evCard .dl{margin-top:5px;font:600 14px system-ui,sans-serif;letter-spacing:.01em}#evCard .dl span{margin:0 6px;white-space:nowrap}' +
    '#evCard .p{color:#2f7a3e}#evCard .m{color:#b8402a}';
  document.head.append(st);
  EVUI.el = document.createElement('div');
  EVUI.el.id = 'evCard';
  document.body.append(EVUI.el);
}
function evShow(cls, html, secs) {
  const el = EVUI.el;
  el.className = cls;
  el.innerHTML = html;
  void el.offsetWidth;
  el.classList.add('on');
  EVUI.t = secs || 3.6;
  // the big place-name title would say the same thing underneath
  if (typeof placeEl !== 'undefined') {
    placeEl.style.opacity = 0;
    if (typeof placeT !== 'undefined') placeT = 0;
  }
}
SEA_TICKS.push(dt => {
  if (EVUI.t > 0 && (EVUI.t -= dt) <= 0) EVUI.el.classList.remove('on');
  // while a card is up, the big place title stays out from under it
  if (EVUI.t > 0 && typeof placeEl !== 'undefined' && placeEl.style.opacity !== '0')
    placeEl.style.opacity = 0;
});
function evBanner(title, goal, tone, secs) {
  evShow(tone || 'calm', '<b>' + title + '</b>' + goal, secs || 4.2);
  if (typeof musicCue === 'function') musicCue(tone === 'danger' ? 'danger' : 'discover');
}
const evHoldN = () => Object.values(LOG.hold || {}).reduce((a, b) => a + (b | 0), 0);
function evBegin(id, title, goal, tone, quiet) {
  EVUI.snap[id] = {
    quiet,
    t0: time,
    coins: LOG.coins,
    hull: LOG.hull,
    hold: evHoldN(),
    map: (LOG.trove && LOG.trove.pieces) | 0,
    title
  };
  if (title && /^(enc|sev)$/.test(id) && (time - SAID.t < 1.5 || SEA3.choice)) {
    // (somebody just said it, or asks it: the same thing on a card as well is one text too many)
    if (typeof musicCue === 'function') musicCue(tone === 'danger' ? 'danger' : 'discover');
  } else if (title) {
    if (quiet)
      evShow(tone || 'calm', '<b>' + title + '</b>' + goal, 2.8); // the small sights: brief, no music
    else evBanner(title, goal, tone);
  }
}
// how it ended has just been said: it goes on the result card, so there is one text and not two
function lineFold() {
  if (time - SAID.t > 1) return '';
  const q = LQ[LQ.length - 1];
  if (q && !q[0] && !q[2] && time - q[3] < 1) return LQ.pop()[1];
  if (!q && lineEl.style.opacity === '1' && !lineEl.querySelector('small')) {
    lineEl.style.opacity = 0;
    lineT = 0.3;
    return lineEl.textContent;
  }
  return '';
}
// the result: what changed since the start (win true / false / null = it just ended)
function evDone(id, win, text, head0) {
  const S = EVUI.snap[id];
  delete EVUI.snap[id];
  if (!S) return;
  const f0 = /^(enc|sev)$/.test(id) && !text;
  setTimeout(() => {
    if (f0) text = lineFold();
    const dl = [],
      dc = LOG.coins - S.coins,
      dh = Math.round(LOG.hull - S.hull),
      dk = evHoldN() - S.hold,
      dm = ((LOG.trove && LOG.trove.pieces) | 0) - S.map;
    if (dc)
      dl.push(
        '<span class="' + (dc > 0 ? 'p' : 'm') + '">' + (dc > 0 ? '+' : '−') + Math.abs(dc) + ' coins</span>'
      );
    if (dh)
      dl.push(
        '<span class="' + (dh > 0 ? 'p' : 'm') + '">hull ' + (dh > 0 ? '+' : '−') + Math.abs(dh) + '%</span>'
      );
    if (dk)
      dl.push(
        '<span class="' +
          (dk > 0 ? 'p' : 'm') +
          '">' +
          (dk > 0 ? '+' : '−') +
          Math.abs(dk) +
          ' in the hold</span>'
      );
    if (dm > 0) dl.push('<span class="p">+ a piece of an old chart</span>');
    // (win undefined: judge by what changed)
    if (win === undefined)
      win = dc > 0 || dk > 0 || dm > 0 ? true : dc < 0 || dh < 0 || dk < 0 ? false : null;
    if (typeof labLog === 'function') labLog(S.title, win, dc, dh, dk, dm, time - S.t0);
    if (win === null && !text && !dl.length) return; // (nothing came of it: nothing to say)
    if (S.quiet && win !== true) return; // a small sight that gave nothing: no card
    const head = head0 || (win === true ? 'Well done' : win === false ? 'That cost you' : 'Over');
    evShow(
      win === true ? 'win' : win === false ? 'lose' : 'calm',
      '<b>' +
        S.title +
        ' · ' +
        head +
        '</b>' +
        (text ? text : '') +
        (dl.length ? '<div class="dl">' + dl.join('') + '</div>' : ''),
      4.5
    );
  }, 60);
}

// ---------- the five encounters ----------
const ENC_UI = {
  pirates: [
    'Pirates!',
    'Outrun her: get 380 m clear, or hold out until she gives up. Keep off her side, where her guns are.',
    'danger'
  ],
  cargo: [
    'Cargo adrift',
    'Sail through the crates before they sink. The one with the gold band is worth the most.',
    'find'
  ],
  whirl: [
    'A whirlpool',
    'Keep clear of it, or dare it: ride the current round and shoot out fast for a reward.',
    'danger'
  ],
  kraken: ['The kraken', 'Turn away from the dark rings before the arms come down. Last it out.', 'danger'],
  bottle: ['A stoneware jug', 'Sail over it to fish it out.', 'find']
};
{
  const _s = encStart;
  encStart = function (k) {
    const r = _s.apply(this, arguments);
    const E = ENC.cur;
    if (!E || E._ui) return r;
    E._ui = 1;
    const U = ENC_UI[E.k];
    if (U) evBegin('enc', U[0], U[1], U[2]);
    if (typeof placeEl !== 'undefined') placeEl.style.opacity = 0; // the banner says it now
    encChoices(E);
    return r;
  };
  const _e = encEnd;
  encEnd = function (win, text) {
    const had = !!ENC.cur,
      head = ENC.cur && ENC.cur._head;
    if (typeof seaChoiceClose === 'function' && had) seaChoiceClose();
    const r = _e.apply(this, arguments);
    if (had) evDone('enc', win, '', head);
    return r;
  };
}
// ---------- choices ----------
function evGoods() {
  return Object.keys(LOG.hold || {}).filter(g => LOG.hold[g] > 0 && !(LOG.cargo && LOG.cargo.good === g));
}
function encChoices(E) {
  if (typeof seaChoice !== 'function') return;
  if (E.k === 'pirates') {
    // run (the default: just sail), pay them off, or throw them a barrel to stop for
    const fee = Math.max(10, Math.round(LOG.coins * 0.1)),
      goods = evGoods();
    setTimeout(() => {
      if (ENC.cur !== E) return;
      seaChoice('The black ship hails you', '“Heave to and pay the sea’s tax, or we take it.”', [
        ['Run for it', () => hint('run · keep her astern, stay out of her broadside')],
        [
          'Pay ' + fee + ' coins',
          () =>
            ENC.cur === E &&
            ((E._head = 'Paid off'),
            encEnd(null, 'You pay. They laugh, dip their flag, and bear away.', [-fee, 'paid the pirates'])),
          LOG.coins < fee
        ],
        [
          'Throw them a barrel',
          () => {
            if (ENC.cur !== E) return;
            const g = goods[Math.floor(Math.random() * goods.length)];
            holdAdd(g, -1);
            E._head = 'Bought them off';
            encEnd(null, 'A barrel of ' + g + ' over the side. They heave to for it, and you are away.');
          },
          !goods.length
        ]
      ]);
    }, 1800);
  } else if (E.k === 'kraken') {
    // feed it (a barrel of fish, or any barrel) and it leaves; or hold your nerve for the reward
    const fish = evGoods().filter(g => typeof isFish === 'function' && isFish(g)),
      any = evGoods();
    setTimeout(() => {
      if (ENC.cur !== E) return;
      seaChoice('It is under the boat', 'You could feed it and hope it goes. Or hold your nerve and steer.', [
        ['Hold your nerve', () => hint('steer away from every dark ring')],
        [
          fish.length ? 'Feed it fish' : 'Feed it a barrel',
          () => {
            if (ENC.cur !== E) return;
            const g = (fish.length ? fish : any)[0];
            holdAdd(g, -1);
            E._head = 'Fed';
            encEnd(null, 'It takes the ' + g + ' with one wet slap and sinks away, content. For now.');
          },
          !any.length
        ]
      ]);
    }, 5200); // (first the shadow, then the eyes, then the question)
  }
}
// ---------- looks and sound ----------
// a puff of gun smoke: grey balls that swell and fade (a small pool, reused)
const PUFF = { L: [] };
function gunSmoke(x, z, dirX, dirZ) {
  let P = PUFF.L.find(p => p.t <= 0);
  if (!P) {
    if (PUFF.L.length > 5) return;
    const g = new THREE.Group(),
      m = new THREE.MeshBasicMaterial({
        color: 0xd9d4cc,
        transparent: true,
        opacity: 0.8,
        depthWrite: false
      });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), m);
      s.position.set(i * 0.9, 0.2 * i, (i % 2) * 0.6);
      g.add(s);
    }
    g.userData.m = m;
    scene.add(g);
    P = { g, t: 0 };
    PUFF.L.push(P);
  }
  P.t = 1.6;
  P.g.visible = true;
  P.g.position.set(x, seaY(x, z) + 2.4, z);
  P.g.rotation.y = Math.atan2(dirX, dirZ) - Math.PI / 2;
}
SEA_TICKS.push(dt => {
  for (const P of PUFF.L) {
    if (P.t <= 0) continue;
    P.t -= dt;
    const k = 1 - P.t / 1.6;
    P.g.scale.setScalar(1 + k * 2.6);
    P.g.position.y += dt * 0.8;
    P.g.userData.m.opacity = 0.8 * (1 - k);
    if (P.t <= 0) P.g.visible = false;
  }
});
// a choice card takes the banner's place (they would sit on top of each other)
{
  const _sc = seaChoice;
  seaChoice = function () {
    EVUI.el.classList.remove('on');
    EVUI.t = 0;
    return _sc.apply(this, arguments);
  };
}

// ---------- sea events (every sea, and each sea's own) and the small sights ----------
const SEV_UI = {
  wreck: ['A wreck', 'Sail close and slow right down, and salvage what is left.', 'find'],
  trader: [
    S => 'A race to ' + S.T.o.name,
    S => 'Dock at ' + S.T.o.name + ' before her: the harbour pays the first ship in.',
    'find'
  ],
  buoy: ['A bell buoy', 'Pass close to read its plate: it names an island you have not found yet.', 'calm'],
  whales: ['Whales', 'Keep them company (not too close) and they lead you to rich fishing.', 'calm'],
  tow: [
    'A sloop in trouble',
    'Come alongside slowly, then tow her to a harbour: slow going, well paid.',
    'find'
  ],
  lights: ['Lights on the water', 'Follow the pale lights. Usually they lead to something good.', 'find'],
  toll: ['The King’s toll', 'Pay the royal cutter, or outsail her.', 'danger'],
  cauldron: ['A witch’s cauldron', 'Pay the witch for a blessing. Or a curse.', 'find'],
  ferry: ['A ghost ferry', 'Lead her home through the spires: stay close and she follows.', 'find'],
  phantom: ['A phantom ship', 'Follow her wake: to a wreck, or onto the rocks.', 'danger'],
  erupt: ['An eruption!', 'Dodge the lava bombs (watch the rings), then gather the pumice.', 'danger'],
  mirage: ['A mirage island', 'Come at it fast, or it drifts away.', 'find'],
  calve: ['A calving iceberg', 'Meet its wave bow-on or stern-on, never side-on.', 'danger'],
  spouts: ['Waterspouts', 'Thread the three gates between them.', 'danger']
};
const SIGHT_UI = {
  // (shoals and lone fishers are scenes, not tasks: no card, only a line when you come by. play/sea-sights.js)
};
const evTxt = (v, S) => (typeof v === 'function' ? v(S) : v);
SEA_TICKS.push(() => {
  const S = SEV.cur;
  if (S && !S._ui) {
    S._ui = 1;
    const U = SEV_UI[S.k];
    if (U) {
      evBegin('sev', evTxt(U[0], S), evTxt(U[1], S), U[2]);
      if (SEA3.choice) {
        EVUI.el.classList.remove('on'); // its own choice card says it already
        EVUI.t = 0;
      }
    }
  }
  if (!S && EVUI.snap.sev) evDone('sev');
  const G = typeof SIGHT !== 'undefined' && SIGHT.cur;
  if (G && !G._ui) {
    G._ui = 1;
    const U = SIGHT_UI[G.kind];
    if (U) evBegin('sight', U[0], U[1], U[2], true);
  }
  if (!G && EVUI.snap.sight) evDone('sight');
});

// ---------- each sea, the first time you sail into it: what is special here ----------
const SEA_INTRO = {
  king: 'Trading cogs cross these waters: come alongside slowly and hail one to trade.',
  witch: 'After dusk a trail of wisps lights up: sail through them in order and they lead you to a chest.',
  drown: 'At low tide something glints at the foot of the drowned towers: sail close to salvage it.',
  murk: 'The compass lies here. Listen for the foghorn and steer by ear.',
  ember: 'Sail through a glowing vent for a rush of speed, but watch for the bubbles before it blows.',
  sleep: 'Slow rings on the glassy water are dreamfish rising: fish there.',
  frost: 'Keep moving: stop too long and the ice closes round your hull.',
  mael: 'The whole sea turns round its centre, and pulls you in.'
};
saveDefaults({ seaIntro: {} });
SEA_TICKS.push(dt => {
  EVUI.seaT = (EVUI.seaT || 0) - dt;
  if (EVUI.seaT > 0) return;
  EVUI.seaT = 1;
  if (typeof seaAt !== 'function' || ENC.cur || SEV.cur || (typeof HBR !== 'undefined' && HBR.e)) return;
  const s = seaAt(B.x, B.z);
  if (!s || LOG.seaIntro[s] || !SEA_INTRO[s] || (s === 'king' && !(LOG.dist > 300))) return;
  if (typeof seaOpen === 'function' && !seaOpen(s)) return; // a closed sea: the gate says so instead
  LOG.seaIntro[s] = 1;
  saveLogSoon();
  evShow('find', '<b>' + (SEA_NAME[s] || 'A new sea') + '</b>' + SEA_INTRO[s], 7);
  if (typeof musicCue === 'function') musicCue('discover');
});
// ---------- the weather: a squall coming, night falling ----------
SEA_TICKS.push(() => {
  if (typeof SQ !== 'undefined') {
    if (SQ.warned && !EVUI.sqW && !ENC.cur && !SEA3.choice)
      evShow(
        'danger',
        '<b>A squall</b>Tap Less sail before the dark water reaches you. It passes in a minute.',
        4
      );
    EVUI.sqW = !!SQ.warned;
  }
  const night = DARK > 0.55 && (WX.tod > 0.72 || WX.tod < 0.26); // (a thick fog is as dark, but it is not night)
  if (night && !EVUI.night && LOG.dist > 300 && !ENC.cur && !SEV.cur) {
    LOG.nights = (LOG.nights | 0) + 1;
    if (LOG.nights <= 3)
      evShow(
        'calm',
        '<b>Night falls</b>Reefs are hard to see in the dark, and logs drift. The fish bite better, though.',
        4.5
      );
  }
  EVUI.night = night;
});
