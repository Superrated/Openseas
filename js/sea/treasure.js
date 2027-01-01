// =====================================================================
//  THE TREASURE HUNT
//  1. Map pieces: three torn pieces of an old chart. They come from bottles (always), wrecks, bell buoys,
//     gossip in harbours and searching empty islands. If none has turned up for ten minutes of sailing,
//     the next of those always gives one, so it never drags.
//  2. Three pieces fit together: they show an empty island (a ruin, or one you found deserted) and a sketch.
//     The island goes on your chart with an X; the hunt becomes your pinned job.
//  3. Sail close and the sketch becomes a clue: "the tower that once held a light". Find that landmark
//     through the spyglass and you know where to dig.
//  4. Make landfall (the harbour card of an empty island): dig by the landmark. Not sighted yet? Then you
//     must guess between three places, and you only get one dig per visit.
//     The landfall card also has: climb to the lookout (puts the islands around on your chart), and
//     make camp (wait for low tide, nightfall or dawn).
//  5. The chest: coins, valuable goods, and the relic of that sea: a part for a special fitting at the
//     shipwright (see RELICS), or a collector in any market pays well for it.
// =====================================================================
saveDefaults({
  trove: { pieces: 0, since: 0, hunt: null, done: [], lookout: {}, relics: {}, fitted: {}, sold: {} },
  lives: {}
});
const RELICS = {
  king: {
    relic: 'a brass astrolabe',
    fit: 'Steady compass',
    does: 'the compass never lies, even in the Murk',
    cost: 120,
    sell: 55
  },
  witch: {
    relic: 'a witch-glass lantern',
    fit: 'Witch lantern',
    does: 'at night reefs and fog banks show up clearly',
    cost: 140,
    sell: 65
  },
  drown: {
    relic: 'a drowned bell',
    fit: 'Diving bell',
    does: 'wrecks are salvaged twice as fast, and give more',
    cost: 160,
    sell: 70
  },
  murk: {
    relic: 'a murk-pearl sounding lead',
    fit: 'Sounding line',
    does: 'reefs never cost you cargo, and hardly slow you',
    cost: 160,
    sell: 70
  },
  ember: {
    relic: 'an obsidian keel stone',
    fit: 'Obsidian keel',
    does: 'she is a little faster in every wind',
    cost: 200,
    sell: 90
  },
  sleep: {
    relic: 'a pane of dream-glass',
    fit: 'Dream sail',
    does: 'in a calm she keeps half her wind',
    cost: 200,
    sell: 90
  },
  frost: {
    relic: 'a frozen heartwood plank',
    fit: 'Ice-strong bow',
    does: 'bumps and ice hardly slow her',
    cost: 220,
    sell: 100
  },
  mael: {
    relic: 'the eye of the storm',
    fit: 'Storm-eye figurehead',
    does: 'the great wave can never capsize her',
    cost: 260,
    sell: 115
  }
};
const hasFit = sea => !!(LOG.trove && LOG.trove.fitted[sea]);
const TROVE = { pop: null, glint: null, spyT: 0 };
// ---------- the pieces ----------
function trovePiece(src, chance) {
  const T = LOG.trove;
  if (T.hunt) return null;
  const force = T.since > 600;
  if (!force && Math.random() > (chance === undefined ? 1 : chance)) return null;
  T.pieces = Math.min(3, T.pieces + 1);
  T.since = 0;
  saveLogSoon();
  trovePieceShow(T.pieces);
  const from =
    {
      lights: 'In the chest',
      bottle: 'Inside the jug',
      wreck: 'Among the wreck’s things',
      buoy: 'Tucked under the buoy’s plate',
      gossip: 'They press something into your hand',
      search: 'Under a stone'
    }[src] || 'You find';
  const msg = from + ': a torn piece of an old chart (' + T.pieces + ' of 3).';
  setTimeout(() => say('', msg), 600);
  if (T.pieces >= 3) troveStart();
  return msg;
}
function trovePieceShow(n) {
  if (TROVE.pop) TROVE.pop.remove();
  const d = document.createElement('div');
  d.id = 'trovePop';
  d.innerHTML = troveSVG(n, true) + '<div>' + n + ' of 3</div>';
  document.body.append(d);
  TROVE.pop = d;
  setTimeout(() => {
    d.classList.add('out');
    setTimeout(() => d.remove(), 600);
  }, 2600);
  if (typeof chime === 'function') chime([69, 74, 78], 0.11, 0.09);
}
// three torn parchment pieces; the ones you have are filled in
function troveSVG(n, big) {
  const P = [
    'M4 6 L46 2 L52 30 L40 36 L44 62 L6 58 Z',
    'M52 30 L96 4 L100 48 L70 54 L60 40 L40 36 Z',
    'M44 62 L40 36 L60 40 L70 54 L100 48 L98 92 L8 96 L6 58 Z'
  ];
  return (
    '<svg viewBox="0 0 104 100" width="' +
    84 +
    '" height="' +
    81 +
    '">' +
    P.map(
      (d, i) =>
        '<path d="' +
        d +
        '" fill="' +
        (i < n ? '#e9d6a8' : 'none') +
        '" stroke="#3b2c1e" stroke-width="2" stroke-dasharray="' +
        (i < n ? '0' : '4 3') +
        '"/>'
    ).join('') +
    (n >= 3 ? '<path d="M60 64 L72 76 M72 64 L60 76" stroke="#9a2e1f" stroke-width="4"/>' : '') +
    '</svg>'
  );
}
// ---------- starting a hunt ----------
function troveLife(e) {
  if (e.lab && e.lab.name && e.lab.name.life) return e.lab.name.life;
  if (LOG.lives[e.o.name]) return LOG.lives[e.o.name];
  try {
    return LAB.lifeOf(e.o);
  } catch (err) {
    return '';
  }
}
function troveEmpty(e) {
  const life = troveLife(e);
  return e.o.feat === 'ruin' || (!!life && life !== 'Inhabited');
}
function troveStart() {
  const T = LOG.trove;
  if (T.hunt) return;
  const open = e =>
    e.o.land !== false &&
    !e.o.main &&
    !T.done.includes(e.o.name) &&
    (typeof seaOpen !== 'function' || seaOpen(e.o.reg));
  const byD = L =>
    L.map(e => ({ e, d: Math.hypot(e.o.x - B.x, e.o.z - B.z) }))
      .filter(q => q.d > 400 && q.d < 3200)
      .sort((a, b) => a.d - b.d);
  let C = byD(isles().filter(e => open(e) && troveEmpty(e)));
  // every empty island dug: a small cache on any island not yet dug
  let cache = false;
  if (!C.length) {
    cache = true;
    C = byD(isles().filter(open));
  }
  if (!C.length) {
    T.done = [];
    C = byD(
      isles().filter(e => e.o.land !== false && !e.o.main && (typeof seaOpen !== 'function' || seaOpen(e.o.reg)))
    );
  }
  if (!C.length) {
    T.pieces = 2;
    return;
  }
  const e = C[Math.floor(Math.random() * Math.min(3, C.length))].e;
  T.pieces = 0;
  T.hunt = { isl: e.o.name, sea: e.o.reg, clue: null, sighted: false, cache };
  LOG.seen[e.o.name] = 1;
  LOG.rumor[e.o.name] = 1;
  saveLog();
  if (typeof markSet === 'function') markSet(e.o.x, e.o.z, '✕ ' + e.o.name);
  if (typeof announce === 'function')
    announce(
      'A treasure map',
      'the three pieces fit: ' +
        e.o.name +
        ', ' +
        fmtM(Math.hypot(e.o.x - B.x, e.o.z - B.z)) +
        ' ' +
        dirWord(e.o.x, e.o.z)
    );
  say(
    '',
    'The three pieces fit. An island: ' +
      e.o.name +
      '. On the back, a sketch of something on the shore, and a cross. Sail close and you will see what the sketch means.'
  );
}
// ---------- the clue, once the island is close enough to make out ----------
function troveRiddle(q) {
  const t = ((q.id || '') + ' ' + (q.name || '')).toLowerCase(),
    n = (q.name || '').replace(/^(a|an|the)\s+/i, '');
  const R = [
    [/light|beacon/, 'the tower that once held a light'],
    [/mill/, 'the sails that grind no grain'],
    [/well|spring|pool/, 'the water that comes up from below'],
    [/cottage|house|hut/, 'the roof with no smoke'],
    [/tower|ruin|keep/, 'the stones that were once a tower'],
    [/tree|oak/, 'the oldest tree on the island'],
    [/galleon|wreck|ship/, 'the ship that will never sail again'],
    [/circle|stone|cairn/, 'the stones that stand in a ring'],
    [/chapel|church/, 'the bell that nobody rings'],
    [/bone|whale/, 'the ribs of something huge'],
    [/jetty|quay|pier/, 'where the boats used to tie up'],
    [/giant/, 'the sleeper who never wakes']
  ];
  for (const [re, s] of R) if (re.test(t)) return s;
  return 'the ' + n.toLowerCase();
}
function troveClue(e) {
  const L = (e.lms || []).filter(q => q.name && q.r);
  if (!L.length) return null;
  const pick = L.find(q => q.id === 'hero') || L[Math.floor(Math.random() * L.length)];
  return {
    id: pick.id,
    name: pick.name,
    riddle: troveRiddle(pick),
    x: e.o.x + pick.x,
    z: e.o.z + pick.z,
    decoys: L.filter(q => q !== pick)
      .slice(0, 2)
      .map(q => q.name)
  };
}
// ---------- ticking ----------
SEA_TICKS.push(dt => {
  const T = LOG.trove;
  if (!B.anchor && B.speed > 1) T.since += dt;
  const H = T.hunt;
  if (!H) {
    if (TROVE.glint) TROVE.glint.visible = false;
    return;
  }
  const e = ISL.find(q => q.o.name === H.isl);
  if (!e) {
    T.hunt = null;
    return;
  }
  const d = Math.hypot(e.o.x - B.x, e.o.z - B.z);
  if (!H.clue && e.lab && !e.lab.fail && d < e.o.r + 400) {
    H.clue = troveClue(e);
    saveLogSoon();
    if (H.clue) {
      say(
        '',
        'The sketch makes sense now: ' +
          H.isl +
          '. Dig by ' +
          H.clue.riddle +
          '. Find it through the spyglass.'
      );
      hint('treasure · find ' + H.clue.riddle + ' with the spyglass');
    }
  }
  // a glint where the clue is, once you know it (it helps the spyglass)
  if (H.clue && d < e.o.r + 600) {
    if (!TROVE.glint) {
      TROVE.glint = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.85, fog: false })
      );
      scene.add(TROVE.glint);
    }
    TROVE.glint.visible = true;
    TROVE.glint.position.set(
      H.clue.x,
      Math.max(0, groundH(H.clue.x, H.clue.z)) + 3.5 + 0.4 * Math.sin(time * 2),
      H.clue.z
    );
    TROVE.glint.rotation.y = time * 1.5;
    TROVE.glint.scale.setScalar(1 + 0.25 * Math.sin(time * 4));
  } else if (TROVE.glint) TROVE.glint.visible = false;
  // looking at it through the spyglass
  TROVE.spyT -= dt;
  if (H.clue && !H.sighted && SPY.on && TROVE.spyT < 0) {
    TROVE.spyT = 0.25;
    const q = spyFind();
    if (q && q[0] === 'clue') {
      H.sighted = true;
      saveLogSoon();
      seaPop('That’s the spot!', 'big');
      say(
        '',
        'Through the glass: ' +
          H.clue.name.replace(/^(a|an|the)\s+/i, 'the ') +
          '. That is ' +
          H.clue.riddle +
          '. Make landfall and dig there.'
      );
      if (typeof chime === 'function') chime([72, 79, 84], 0.1, 0.1);
    }
  }
  // the pinned job (after a cargo run and an island job), and the compass
  if (!LOG.cargo && !LOG.q && !ENC.cur) {
    const q = $('qhud');
    q.innerHTML =
      '&#10005; <b>Treasure</b> · ' +
      H.isl +
      (H.clue
        ? H.sighted
          ? ' · dig by the ' + H.clue.name.replace(/^(a|an|the)\s+/i, '')
          : ' · find ' + H.clue.riddle
        : ' · sail close') +
      ' · ' +
      fmtM(d) +
      ' ' +
      dirWord(e.o.x, e.o.z);
    q.style.opacity = 0.95;
    if (!LOG.tmap) ENC.tgt = { x: e.o.x, z: e.o.z, trove: 1 };
  }
});
// the spyglass can see the clue's landmark
{
  const _ss = spySubjects;
  spySubjects = function () {
    const L = _ss.apply(this, arguments);
    const H = LOG.trove && LOG.trove.hunt;
    if (H && H.clue && !H.sighted)
      L.push([
        'clue',
        'The spot from the map',
        H.clue.x,
        Math.max(0, groundH(H.clue.x, H.clue.z)) + 3,
        H.clue.z,
        750
      ]);
    return L;
  };
}
// ---------- the chest ----------
function troveDig(e, name) {
  const H = LOG.trove.hunt;
  if (!H || H.isl !== e.o.name) return;
  if (name !== H.clue.name) {
    HBR.searched['dug:' + e.o.name] = 1;
    say(
      '',
      'You dig by the ' +
        name.replace(/^(a|an|the)\s+/i, '') +
        ' until your arms ache. Sand, crabs, an old boot. Not here. (Find ' +
        H.clue.riddle +
        ' through the spyglass.)'
    );
    thud(0.3);
    return;
  }
  const T = LOG.trove,
    sea = H.sea,
    R = RELICS[sea] || RELICS.king,
    n = H.cache ? 35 + Math.floor(Math.random() * 30) : 90 + Math.floor(Math.random() * 70);
  T.done.push(e.o.name);
  T.hunt = null;
  if (LOG.mark && /✕/.test(LOG.mark.name || '')) markClear();
  coins(n, 'treasure on ' + e.o.name);
  const goods = ['old coins', 'spice', 'old coins'],
    k = Math.min(H.cache ? 1 : 2, HOLD_MAX - holdN());
  let got = [];
  for (let i = 0; i < k; i++) {
    const g = goods[Math.floor(Math.random() * goods.length)];
    holdAdd(g, 1);
    got.push(g);
  }
  const newRelic = !H.cache && !T.relics[sea] && !T.sold[sea] && !T.fitted[sea];
  if (newRelic) T.relics[sea] = 1;
  else if (!H.cache) coins(60, 'a second relic, sold on the spot');
  saveLog();
  if (typeof progMet === 'function') progMet('treasure');
  placeEl.textContent = 'Treasure!';
  placeEl.style.opacity = 1;
  placeT = 3.5;
  if (typeof chime === 'function') chime([67, 72, 76, 79, 84, 88], 0.1, 0.11);
  musicLift(1.4);
  say(
    '',
    'The spade hits wood. A chest: ' +
      n +
      ' coins' +
      (got.length ? ', ' + got.join(' and ') : '') +
      (newRelic ? ', and ' + R.relic + '. A shipwright could make something of it: ' + R.fit + '.' : '.')
  );
}
// ---------- the landfall card: what an empty island offers ----------
// the harbour card of an empty island: a landfall, with the treasure, the lookout and the camp
HB_ARRIVE.push(e => {
  const L = e.lab && !e.lab.fail ? e.lab : null;
  if (L && L.name) LOG.lives[e.o.name] = L.name.life;
});
const hbEmpty = L => !!(L && L.name && L.name.life !== 'Inhabited');
HB_AFTER.push((e, box) => {
  const L = e.lab && !e.lab.fail ? e.lab : null;
  const h3 = box.querySelector('h3');
  if (hbEmpty(L) && h3) h3.textContent = 'Landfall on ' + e.o.name;
});
hbAddRows(10, e => {
  const H = LOG.trove.hunt;
  if (!H || H.isl !== e.o.name) return null;
  if (!H.clue)
    return hbRow(
      '&#10005;',
      'The treasure',
      'the island is still coming out of the haze…',
      () => openHarbour(e),
      true
    );
  if (H.sighted) {
    const b = hbRow(
      '&#10005;',
      'Dig by the ' + H.clue.name.replace(/^(a|an|the)\s+/i, ''),
      'the spot you saw through the spyglass',
      () => {
        troveDig(e, H.clue.name);
        openHarbour(e);
      }
    );
    b.classList.add('gold');
    return b;
  }
  const dug = HBR.searched['dug:' + e.o.name];
  return [H.clue.name, ...H.clue.decoys].sort().map(nm =>
    hbRow(
      '&#10005;',
      'Dig by the ' + nm.replace(/^(a|an|the)\s+/i, ''),
      dug
        ? 'you have dug enough for one landfall'
        : 'a guess: you have not found the spot through the spyglass',
      () => {
        troveDig(e, nm);
        openHarbour(e);
      },
      dug
    )
  );
});
hbAddRows(70, (e, L) => {
  if (!hbEmpty(L)) return null;
  const been = LOG.trove.lookout[e.o.name];
  const lo = hbRow(
    '&#9650;',
    'Climb to the lookout',
    been ? 'you have looked from here' : 'see the islands around and put them on your chart',
    () => {
      LOG.trove.lookout[e.o.name] = 1;
      const seen = isles().filter(
        q =>
          q !== e &&
          !(e.o.big && q.o.big) &&
          q.o.land !== false &&
          Math.hypot(q.o.x - e.o.x, q.o.z - e.o.z) < 1800 &&
          !LOG.seen[q.o.name]
      );
      for (const q of seen) LOG.seen[q.o.name] = 1;
      saveLog();
      say(
        '',
        seen.length
          ? 'From the top you can see ' +
              seen
                .slice(0, 4)
                .map(q => q.o.name)
                .join(', ') +
              (seen.length > 4 ? ' and more' : '') +
              '. They are on your chart now.'
          : 'From the top: sea, and the islands you already know.'
      );
      if (seen.length) coins(3 * seen.length, 'islands seen from a lookout');
      openHarbour(e);
    },
    been
  );
  const camp = hbRow('&#9978;', 'Make camp', 'wait for low tide, nightfall or dawn', () => troveCamp(e));
  return [lo, camp];
});
function troveCamp(e) {
  const box = $('pnlB');
  box.innerHTML = '';
  const h = document.createElement('div');
  h.innerHTML =
    '<h3>Make camp</h3><p class="sub">A fire on the beach, the boat pulled up. How long do you wait?</p>';
  box.append(h);
  const list = document.createElement('div');
  list.className = 'hbList';
  box.append(list);
  const lowT = () => {
    return tideLowAt();
  };
  list.append(
    hbRow('&#9660;', 'Until low tide', 'the sandbars and sea caves show at low tide', () => {
      time = lowT();
      say('', 'You wait by the fire while the sea draws back. Low tide.');
      openHarbour(e);
    })
  );
  list.append(
    hbRow('&#9790;', 'Until nightfall', 'lights, lighthouses and night fish', () => {
      WX.tod = 0.86;
      say('', 'The fire burns down; the stars come out.');
      openHarbour(e);
    })
  );
  list.append(
    hbRow('&#9788;', 'Until dawn', 'a fresh day: new jobs on the boards', () => {
      WX.tod = 0.24;
      say('', 'You wake stiff and cold to a pale sky. A new day.');
      openHarbour(e);
    })
  );
  $('pnl').style.display = 'flex';
}
// ---------- pieces from the other sources ----------
// searching an empty island
{
  const _fc = findCollect;
  findCollect = function (e, i, how) {
    const r = _fc.apply(this, arguments);
    try {
      if (/searching/.test(how || '') && troveEmpty(e)) trovePiece('search', 0.35);
    } catch (err) {}
    return r;
  };
}
// gossip in a harbour
{
  const _gl = gossipLine;
  gossipLine = function (e) {
    const t = _gl.apply(this, arguments);
    try {
      if (t && HBR.e) trovePiece('gossip', 0.12);
    } catch (err) {}
    return t;
  };
}
// wrecks and bell buoys (sea-events.js)
{
  const W = SEV_KINDS.wreck,
    _wt = W.tick;
  W.tick = function (S, dt) {
    const p0 = S.prog || 0;
    const done = _wt.call(this, S, dt);
    if (!done && hasFit('drown') && S.prog > p0) S.prog = Math.min(0.999, S.prog + (S.prog - p0));
    if (done && S.prog >= 1) {
      trovePiece('wreck', 0.4);
      if (hasFit('drown') && holdN() < HOLD_MAX) holdAdd('salvage', 1);
    }
    return done;
  };
  const U = SEV_KINDS.buoy,
    _bt = U.tick;
  U.tick = function (S, dt) {
    const near = dist2(S.x, S.z) < 9;
    const done = _bt.call(this, S, dt);
    if (done && near) trovePiece('buoy', 0.35);
    return done;
  };
}
// ---------- a collector buys relics: on the market's Sell page (play/trade.js) ----------
function relicSell(box, redo) {
  const T = LOG.trove;
  for (const s of Object.keys(T.relics).filter(s => !T.fitted[s])) {
    const R = RELICS[s];
    tradeRow(box, R.relic.replace(/^(a|an|the)\s+/i, '').replace(/^./, c => c.toUpperCase()) + '<br><span class="sub">for a collector</span>', R.sell + 'c', 'Sell', () => {
      delete T.relics[s];
      T.sold[s] = 1;
      coins(R.sell, 'a relic sold to a collector');
      saveLog();
      ping(700);
      redo();
    });
  }
}
// ---------- the relics: fitted at the shipwright ----------
SHOP_SECTIONS.push(function (e, box, redo) {
  try {
    const T = LOG.trove,
      mine = Object.keys(T.relics).filter(s => !T.fitted[s]);
    if (!mine.length) return;
    const head = t => {
      const d = document.createElement('div');
      d.className = 'th';
      d.textContent = t;
      box.append(d);
    };
    const row = (label, price, btn, fn, dis) => {
      const d = document.createElement('div');
      d.className = 'tr';
      d.innerHTML = '<span>' + label + '</span><i>' + price + '</i>';
      const b = document.createElement('button');
      b.textContent = btn;
      b.disabled = !!dis;
      b.onclick = () => {
        fn();
        ping(700);
        redo();
      };
      d.append(b);
      box.append(d);
    };
    if (shipwrightOpen() && e.o.main) {
      head('Special fittings · from your relics');
      for (const s of mine) {
        const R = RELICS[s];
        row(
          '<b>' + R.fit + '</b><br><span class="sub">made from ' + R.relic + ': ' + R.does + '</span>',
          R.cost + 'c',
          'Fit',
          () => {
            coins(-R.cost);
            T.fitted[s] = 1;
            delete T.relics[s];
            saveLog();
            say('The shipwright', R.fit + '. She will not know herself.');
          },
          LOG.coins < R.cost
        );
      }
    }
  } catch (err) {
    console.error(err);
  }
  return;
});
// what the fittings do
{
  const _st = specialsTick;
  specialsTick = function () {
    const r = _st.apply(this, arguments);
    if (hasFit('king') && typeof SPEC !== 'undefined') SPEC.lie = 0;
    return r;
  };
}
{
  const _cz = capsize;
  capsize = function (why) {
    if (why === 'a great wave' && hasFit('mael')) {
      B.knock = 2.5;
      B.speed *= 0.4;
      say('', 'The storm-eye figurehead bites into the wave. She heels, staggers, and stays up.');
      return;
    }
    return _cz.apply(this, arguments);
  };
}
{
  const _bp = bump;
  bump = function () {
    const v = B.speed;
    const r = _bp.apply(this, arguments);
    if (hasFit('frost')) B.speed = Math.max(B.speed, v * 0.75);
    return r;
  };
}
{
  const _ck = calmK;
  calmK = function (x, z) {
    const k = _ck(x, z);
    return hasFit('sleep') ? Math.max(k, 0.5) : k;
  };
}
// which islands are empty, remembered as soon as they are built
{
  const _ls = labSwap;
  labSwap = function (e, on) {
    const r = _ls.apply(this, arguments);
    try {
      if (on && e.lab && e.lab.name && e.lab.name.life) LOG.lives[e.o.name] = e.lab.name.life;
    } catch (err) {}
    return r;
  };
}
// ---------- the logbook: the Finds page starts with the hunt ----------
LOGBOOK_SECTIONS.push({ tab: 'finds', draw: () => troveSection() });
function troveSection() {
  const box = $('pnlB'),
    T = LOG.trove,
    H = T.hunt;
  const tabs = box.querySelector('.tabs');
  const d = document.createElement('div');
  d.className = 'trove';
  let h =
    '<div class="th">Treasure<span class="cn">' +
    T.done.length +
    ' found</span></div><div class="tv">' +
    troveSVG(H ? 3 : T.pieces) +
    '<div>';
  if (H) {
    const e = ISL.find(q => q.o.name === H.isl);
    h +=
      '<b>' +
      H.isl +
      '</b><br>' +
      (e ? fmtM(Math.hypot(e.o.x - B.x, e.o.z - B.z)) + ' ' + dirWord(e.o.x, e.o.z) + '<br>' : '') +
      (H.clue
        ? H.sighted
          ? 'Dig by the ' + H.clue.name.replace(/^(a|an|the)\s+/i, '') + '.'
          : 'Find ' + H.clue.riddle + ' through the spyglass.'
        : 'Sail close: the sketch will make sense.');
  } else
    h +=
      T.pieces +
      ' of 3 pieces of an old chart.<br><span class="sub">Old jugs, wrecks, bell buoys, gossip and empty islands hide them.</span>';
  h += '</div></div>';
  const rel = Object.keys(RELICS).filter(s => T.relics[s] || T.fitted[s]);
  if (rel.length)
    h +=
      '<div class="th">Relics</div>' +
      rel
        .map(
          s =>
            '<div class="tr"><span><b>' +
            (T.fitted[s] ? RELICS[s].fit : RELICS[s].relic) +
            '</b><br><span class="sub">' +
            (T.fitted[s]
              ? 'fitted: ' + RELICS[s].does
              : 'a shipwright can make it into ' + RELICS[s].fit + ' (' + RELICS[s].does + ')') +
            '</span></span></div>'
        )
        .join('');
  d.innerHTML = h;
  if (tabs && tabs.nextSibling) box.insertBefore(d, tabs.nextSibling);
  else box.append(d);
}
