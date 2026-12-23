// =====================================================================
//  PLACES AT SEA: two new kinds of island, light enough to put anywhere
//
//  THE LIGHTHOUSE ROCK (two in every sea): a bare rock, a striped tower and a keeper who writes down every ship.
//   - Bring lamp oil: he keeps the light burning for three nights. A lit lighthouse shows the reefs around it
//     in the dark (as if you had the witch's lantern), out to 350 m. He pays for the oil.
//   - His logbook: a piece of the story, and an island he has seen that is not on your chart yet.
//   - Signal duty: once a day there's a boat in trouble nearby. He sends you (a tow, with a bonus).
//
//  THE FLOATING MARKET (one, and it moves): a raft-village of boats lashed together. Each day it's somewhere
//  else in the sea you're in: harbourmasters know where. It sells odd things (a sea chart, rare bait,
//  a pirate's token), you can haggle, it pays well for pearls and old coins, and there's a dice barge.
//
//  Come alongside slowly to tie up (both work like a small harbour: nothing happens to you while you're there).
// =====================================================================
saveDefaults({ lh: {}, fm: null, fmPerk: {} });
const PL = { list: [], built: false, cur: null, away: {} };
const plDay = () => (LOG.food && LOG.food.day) | 0;
const lhLit = P => LOG.lh[P.id] !== undefined && LOG.lh[P.id] >= plDay();

// ---------- where they go ----------
function plRand(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const plStr = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function plClear(x, z) {
  if (typeof seaAt !== 'function') return false;
  for (let a = 0; a < 8; a++)
    for (const r of [0, 25, 50]) if (groundH(x + Math.cos(a) * r, z + Math.sin(a) * r) > -10) return false;
  return !ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + 220);
}
function plBuild() {
  if (PL.built || !ISL.length) return;
  PL.built = true;
  for (const reg of SEA_ORDER) {
    const isl = ISL.filter(e => e.o.reg === reg && e.o.land !== false).sort((a, b) =>
      a.o.name < b.o.name ? -1 : 1
    );
    if (isl.length < 2) continue;
    const R = plRand(plStr(reg + 'lighthouse')),
      got = [];
    for (let t = 0; t < 80 && got.length < 2; t++) {
      const a = isl[Math.floor(R() * isl.length)],
        b = isl[Math.floor(R() * isl.length)];
      if (a === b) continue;
      const k = 0.35 + R() * 0.3,
        x = a.o.x + (b.o.x - a.o.x) * k + (R() - 0.5) * 300,
        z = a.o.z + (b.o.z - a.o.z) * k + (R() - 0.5) * 300;
      if (seaAt(x, z) !== reg || !plClear(x, z) || got.some(g => Math.hypot(g.x - x, g.z - z) < 900))
        continue;
      got.push({ x, z });
    }
    const N = LINES.sec['lighthouse.names'] || ['North Light', 'Gull Rock'];
    got.forEach((p, i) => {
      const id = reg + i,
        name = N[PL.list.length % N.length]; // every lighthouse its own name
      PL.list.push({ kind: 'lh', id, name, reg, x: p.x, z: p.z, r: 14, m: plLighthouse(id) });
    });
  }
  PL.list.push({
    kind: 'fm',
    id: 'fm',
    name: 'The Floating Market',
    reg: null,
    x: 0,
    z: 0,
    r: 26,
    m: plMarketMesh()
  });
}

// ---------- how they look ----------
function plLighthouse(id) {
  const g = new THREE.Group();
  const rock = seaMesh(G => {
    const C = hex('#7c7a74'),
      D = hex('#5f5d58');
    G.frustum(0, -3, 0, 13, 9, 4.2, 7, C);
    G.frustum(0, 1.2, 0, 9, 6.5, 1.6, 7, D);
    G.box(7, -0.4, 3, 4, 2.4, 3.5, C, 0.6);
    G.box(-6, -0.2, -5, 3.5, 2.2, 3, D, 1.1);
    // a little jetty and the keeper's hut
    G.box(0, 0.6, 9.5, 2.2, 0.25, 7, hex('#7a5a3a'), 0);
    G.box(4.2, 3.4, -1.5, 3.6, 2.6, 3.2, hex('#d8cfbf'), 0);
    G.box(4.2, 5.1, -1.5, 4.0, 0.6, 3.6, hex('#5a3a2a'), 0);
    // the tower: white, two red bands
    G.frustum(0, 2.4, 0, 2.6, 1.9, 13, 10, hex('#efeae0'));
    G.frustum(0, 6.2, 0, 2.47, 2.35, 2.2, 10, hex('#b8402a'));
    G.frustum(0, 11.2, 0, 2.2, 2.08, 2.2, 10, hex('#b8402a'));
    G.frustum(0, 15.4, 0, 2.5, 2.5, 0.4, 10, hex('#2b2b2b'));
    G.frustum(0, 18.4, 0, 2.2, 0.2, 1.6, 10, hex('#b8402a'));
  });
  g.add(rock);
  // the lantern room: glows at night (brighter when he has oil)
  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 2.6, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.6 })
  );
  lamp.position.y = 17;
  g.add(lamp);
  // the beam: a long pale cone that sweeps round
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(9, 120, 12, 1, true).rotateZ(Math.PI / 2).translate(60, 0, 0),
    new THREE.MeshBasicMaterial({
      color: 0xfff4c8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    })
  );
  beam.position.y = 17;
  beam.visible = false; // (until it is night and he has oil)
  g.add(beam);
  g.userData = { lamp, beam };
  g.visible = false;
  scene.add(g);
  return g;
}
function plMarketMesh() {
  const g = new THREE.Group();
  const cols = ['#c0392b', '#e0a83a', '#2f7a8a', '#7a4a8a', '#3f8a4c', '#d86a2a'];
  const m = seaMesh(G => {
    // boats and rafts lashed in a ring, awnings in every colour, a tall pole with flags in the middle
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        x = Math.cos(a) * 12,
        z = Math.sin(a) * 12,
        rot = -a;
      G.box(x, -0.3, z, 3.2, 1.0, 8, hex(i % 2 ? '#6a4a32' : '#7a5a3a'), rot);
      G.box(x, 2.0, z, 3.4, 0.15, 4, hex(cols[i % cols.length]), rot);
      G.box(x + Math.cos(a) * 1.4, 1.0, z + Math.sin(a) * 1.4, 0.12, 2, 0.12, hex('#3a2a20'), rot);
      G.box(x - Math.cos(a) * 1.4, 1.0, z - Math.sin(a) * 1.4, 0.12, 2, 0.12, hex('#3a2a20'), rot);
      G.box(x * 0.55, -0.15, z * 0.55, 3, 0.35, 3, hex('#8a6a48'), rot); // a raft between
      G.box(x * 0.55, 0.45, z * 0.55, 0.9, 0.9, 0.9, hex('#a8743e'), rot + 0.4); // crates
    }
    G.box(0, -0.1, 0, 9, 0.4, 9, hex('#8a6a48'), 0.3);
    G.frustum(0, 0, 0, 0.18, 0.12, 13, 6, hex('#3a2a20'));
    for (let k = 0; k < 6; k++) G.box(0.9, 11.6 - k * 1.1, 0, 1.8, 0.7, 0.04, hex(cols[k]), 0);
  });
  g.add(m);
  // lanterns strung round it, lit at night
  const lan = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU,
      q = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 6, 4),
        new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.3 })
      );
    q.position.set(Math.cos(a) * 9, 3.2 + 0.4 * Math.sin(i * 1.7), Math.sin(a) * 9);
    lan.add(q);
  }
  g.add(lan);
  g.userData = { lan };
  g.visible = false;
  scene.add(g);
  return g;
}

// ---------- the floating market's day: somewhere new, in the sea you're in ----------
function fmPlace() {
  const day = plDay(),
    reg = typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king';
  if (LOG.fm && LOG.fm.day === day && LOG.fm.reg === reg) return;
  const isl = ISL.filter(e => e.o.reg === reg && e.o.land !== false);
  if (!isl.length) return;
  const R = plRand(plStr(reg + day));
  for (let t = 0; t < 60; t++) {
    const e = isl[Math.floor(R() * isl.length)],
      a = R() * TAU,
      d = e.o.r + 280 + R() * 300,
      x = e.o.x + Math.cos(a) * d,
      z = e.o.z + Math.sin(a) * d;
    if (seaAt(x, z) !== reg || !plClear(x, z)) continue;
    LOG.fm = { day, reg, x, z, near: e.o.name, heard: LOG.fm && LOG.fm.day === day && LOG.fm.heard };
    saveLogSoon();
    return;
  }
}
const fmWhere = () => (LOG.fm ? dirWord(LOG.fm.x, LOG.fm.z) : '');

// ---------- every frame: show the near ones, light the lamps, tie up when you come alongside slowly ----------
SEA_TICKS.push(dt => {
  if (!PL.built) {
    plBuild();
    return;
  }
  PL.fmT = (PL.fmT || 0) - dt;
  if (PL.fmT < 0) {
    PL.fmT = 5;
    fmPlace();
  }
  const night = DARK > 0.3;
  for (const P of PL.list) {
    if (P.kind === 'fm') {
      if (!LOG.fm) {
        P.m.visible = false;
        continue;
      }
      // she drifts slowly round where she's moored today
      const a = time * 0.01;
      P.x = LOG.fm.x + Math.cos(a) * 30;
      P.z = LOG.fm.z + Math.sin(a) * 30;
      P.reg = LOG.fm.reg;
    }
    const d = Math.hypot(P.x - B.x, P.z - B.z);
    P.m.visible = d < 2600;
    if (!P.m.visible) continue;
    P.m.position.set(P.x, seaY(P.x, P.z) - (P.kind === 'fm' ? 0.2 : 0.4), P.z);
    if (P.kind === 'fm') {
      P.m.rotation.y = time * 0.01;
      for (const q of P.m.userData.lan.children) q.material.opacity = night ? 0.95 : 0.3;
    } else {
      const lit = lhLit(P),
        U = P.m.userData;
      U.lamp.material.opacity = night ? (lit ? 1 : 0.55) : 0.35;
      const bk = lit ? smooth(0.45, 0.85, DARK) : 0;
      U.beam.visible = bk > 0.02;
      U.beam.material.opacity = 0.16 * bk;
      U.beam.rotation.y = time * 0.6;
    }
    // collisions: the rock is solid (a stack the sailing already steers off)
    if (P.kind === 'lh' && typeof STACKS !== 'undefined' && !STACKS.some(s => s.o === P.col)) {
      P.col = P.col || { x: P.x, z: P.z, s: 8.5 };
      STACKS.push({ o: P.col });
    }
    // coming in
    if (
      d < 180 &&
      !HBR.e &&
      !PL.cur &&
      !(typeof ENC !== 'undefined' && ENC.cur) &&
      !(typeof SEV !== 'undefined' && SEV.cur)
    )
      seaPill(
        (P.kind === 'fm'
          ? '&#9973; <b>The Floating Market</b>'
          : '&#9873; <b>' + P.name + '</b> · a lighthouse') +
          ' · come alongside slowly to tie up · ' +
          Math.round(d) +
          ' m'
      );
    if (d > P.r + 70) PL.away[P.id] = true;
    if (
      d < P.r + 16 &&
      B.speed < 3 &&
      PL.away[P.id] !== false &&
      !HBR.e &&
      !PL.cur &&
      !(typeof ENC !== 'undefined' && ENC.cur)
    ) {
      PL.away[P.id] = false;
      plOpen(P);
    }
  }
  // the market's whereabouts, once a harbourmaster has told you
  const F = LOG.fm;
  if (
    F &&
    F.heard === F.day &&
    !PL.cur &&
    !HBR.e &&
    !(typeof SEV !== 'undefined' && SEV.cur) &&
    !(typeof ENC !== 'undefined' && ENC.cur)
  ) {
    const d = Math.hypot(F.x - B.x, F.z - B.z);
    if (d >= 180 && d < 4000 && F.reg === (typeof seaAt === 'function' ? seaAt(B.x, B.z) : F.reg))
      seaPill('&#9973; <b>The Floating Market</b> · ' + fmtM(d) + ' ' + fmWhere());
  }
});
// a lit lighthouse shows the reefs round it at night (the witch's lantern does the same, everywhere)
function lightNear() {
  const day = plDay();
  return PL.list.some(P => P.kind === 'lh' && lhLit(P) && Math.hypot(P.x - B.x, P.z - B.z) < 350);
}

// ---------- tied up: the card ----------
function plOpen(P) {
  PL.cur = P;
  HBR.e = {
    o: { name: P.name, reg: P.reg || 'king', x: P.x, z: P.z, r: P.r, seed: 0, land: false },
    place: P,
    lab: null
  };
  B.speed = 0;
  B.hv = 0;
  if (!B.anchor) toggleAnchor();
  if (typeof FSH !== 'undefined' && FSH.state !== 'off') fishReel();
  if (P.kind === 'fm' && LOG.fm) {
    LOG.fm.seen = LOG.fm.day;
    LOG.fm.heard = LOG.fm.day;
  }
  plDraw();
  const p = $('pnl');
  p.style.display = 'flex';
  p.classList.remove('cardOut');
  p.classList.add('cardIn');
  ping(660);
}
function plLeave() {
  const P = PL.cur;
  PL.cur = null;
  const p = $('pnl');
  p.classList.remove('cardIn');
  p.classList.add('cardOut');
  setTimeout(() => {
    p.style.display = 'none';
    p.classList.remove('cardOut');
  }, 260);
  HBR.e = null;
  if (B.anchor) toggleAnchor();
  // ease off: point away from it and give her a little way
  if (P) {
    B.h = Math.atan2(-(B.x - P.x), -(B.z - P.z)) + Math.PI;
    B.speed = 2;
  }
}
function plMsg(t) {
  PL.msg = t;
  plDraw();
}
function plDraw() {
  const P = PL.cur;
  if (!P) return;
  const box = $('pnlB');
  box.innerHTML = '';
  const h = document.createElement('div');
  h.innerHTML =
    '<h3>' +
    P.name +
    '</h3><p class="sub">' +
    (P.kind === 'fm'
      ? 'boats and rafts lashed together · ' + (SEA_NAME[P.reg] || '')
      : 'a lighthouse · ' + (SEA_NAME[P.reg] || '')) +
    ' · purse ' +
    LOG.coins +
    'c</p>';
  box.append(h);
  if (PL.msg) {
    const m = document.createElement('div');
    m.className = 'hmSay';
    m.innerHTML = PL.msg;
    box.append(m);
    PL.msg = '';
  }
  const list = document.createElement('div');
  list.className = 'hbList';
  box.append(list);
  for (const b of P.kind === 'fm' ? fmRows(P) : lhRows(P)) if (b) list.append(b);
  list.append(hbRow('&#9973;', 'Cast off', '', plLeave));
}

// ---------- the lighthouse's rows ----------
function lhRows(P) {
  const day = plDay(),
    lit = lhLit(P),
    oil = (LOG.hold && LOG.hold['lamp oil']) | 0,
    R = [];
  const K = 'lh_' + P.id;
  LOG.lhs = LOG.lhs || {};
  const S = (LOG.lhs[K] = LOG.lhs[K] || { story: 0, read: -1, duty: -1 });
  R.push(
    hbRow(
      '&#128367;',
      lit ? 'The light is burning' : 'Bring him lamp oil',
      lit
        ? 'he has oil until day ' + (LOG.lh[P.id] + 1) + ' · the reefs round here show at night'
        : oil
          ? 'you have ' + oil + ' · he keeps the light for three nights and pays 20c'
          : 'he needs lamp oil (markets sell it)',
      () => {
        if (!oil) return plMsg('<b>The keeper</b>“No oil, no light. Any market has it, skipper.”');
        holdAdd('lamp oil', -1);
        LOG.lh[P.id] = Math.max(LOG.lh[P.id] || 0, day) + 2;
        coins(20, 'oil for the lighthouse');
        saveLog();
        plMsg(
          '<b>The keeper</b>“Bless you. She’ll burn bright tonight, and the two after. Mind the reefs, they’ll show now.”'
        );
      },
      false
    )
  );
  R.push(
    hbRow(
      '&#128214;',
      'His logbook',
      S.read === day ? 'you have read today’s page' : 'news of the sea, and an old story',
      () => {
        if (S.read === day)
          return plMsg('<b>The keeper</b>“Nothing new since this morning. Come by tomorrow.”');
        S.read = day;
        let t = '';
        // a piece of the story first, then islands he has seen
        const L = LINES.sec['lighthouse.story'] || [];
        if (S.story < L.length) t = lineFrom('lighthouse.story', {}, S.story++);
        const un = ISL.filter(
          e => e.o.reg === P.reg && e.o.land !== false && !LOG.visited[e.o.name] && !LOG.seen[e.o.name]
        ).sort((a, b) => Math.hypot(a.o.x - P.x, a.o.z - P.z) - Math.hypot(b.o.x - P.x, b.o.z - P.z))[0];
        if (un) {
          LOG.seen[un.o.name] = 1;
          LOG.rumor[un.o.name] = 1;
          t +=
            (t ? '<br><br>' : '') +
            '“From the gallery I can see ' +
            un.o.name +
            ', ' +
            fmtM(Math.hypot(un.o.x - P.x, un.o.z - P.z)) +
            ' off. It’s on your chart now.”';
        } else if (!t) t = lineFrom('lighthouse.news') || '“A quiet sea today.”';
        saveLog();
        plMsg('<b>The keeper</b>' + t);
      }
    )
  );
  R.push(
    hbRow(
      '&#9873;',
      'Signal duty',
      S.duty === day ? 'done for today' : 'a boat in trouble nearby: tow her in for a bonus',
      () => {
        if (S.duty === day) return plMsg('<b>The keeper</b>“That’s all the trouble for one day.”');
        S.duty = day;
        saveLog();
        plLeave();
        setTimeout(() => {
          if (typeof sevForce !== 'function') return;
          const T = sevForce('tow');
          if (T) {
            T.bonus = 25;
            say(
              'The keeper',
              '“There: a sloop with a broken mast, off the rocks. Bring her in and I’ll add 25 to her skipper’s purse.”'
            );
          } else say('The keeper', '“Hm. She’s been picked up already. Another day.”');
        }, 600);
      },
      S.duty === day
    )
  );
  return R;
}
// the keeper's bonus on a tow he sent you on
{
  const _c = coins;
  coins = function (n, why) {
    const r = _c.apply(this, arguments);
    if (n > 0 && /^a tow to/.test(why || '') && SEV.cur && SEV.cur.bonus) {
      const b = SEV.cur.bonus;
      SEV.cur.bonus = 0;
      _c(b, 'the keeper’s bonus');
    }
    return r;
  };
}

// ---------- the floating market's rows ----------
const FM_ITEMS = [
  { id: 'chart', name: 'A sea chart', does: 'two islands of this sea on your chart', price: 40 },
  { id: 'bait', name: 'Exotic bait', does: 'fish bite twice as fast, today and tomorrow', price: 25 },
  { id: 'token', name: 'A pirate’s token', does: 'pirates leave you be for three days', price: 45 }
];
const FM_BUYS = ['pearl', 'old coins', 'salvage', 'spice', 'tea'];
function fmRows(P) {
  const R = [],
    day = plDay();
  LOG.fmPerk = LOG.fmPerk || {};
  const hag = (LOG.fm && LOG.fm.hag) || {};
  for (const I of FM_ITEMS) {
    const got = (LOG.fmPerk[I.id] || -1) >= day && I.id !== 'chart',
      refused = hag[I.id] === day;
    R.push(
      hbRow(
        '&#10022;',
        I.name + ' · ' + I.price + 'c',
        got ? 'you have it' : refused ? 'they won’t deal with you on this today' : I.does,
        () => fmBuy(I),
        got || refused || LOG.coins < Math.round(I.price * 0.7)
      )
    );
  }
  // they buy: well over what a harbour pays
  const sell = FM_BUYS.filter(g => (LOG.hold[g] | 0) > 0);
  if (sell.length)
    R.push(
      hbRow(
        '&#9878;',
        'Sell to them',
        sell.map(g => LOG.hold[g] + ' ' + g + ' at ' + fmPrice(g) + 'c').join(' · '),
        () => {
          let tot = 0;
          for (const g of sell) {
            tot += fmPrice(g) * LOG.hold[g];
            holdAdd(g, -LOG.hold[g]);
          }
          coins(tot, 'the floating market');
          plMsg('<b>The traders</b>“A pleasure, skipper.” ' + tot + ' coins.');
        }
      )
    );
  else
    R.push(
      hbRow('&#9878;', 'They buy', 'pearls, old coins, salvage, spice, tea: for more than any harbour', () =>
        plMsg('<b>The traders</b>“Bring us pearls, old coins, salvage, spice or tea. We pay well.”')
      )
    );
  // (the dice barge is gone: gambling didn't fit the voyage; fmDice is kept below, unused)
  return R;
}
const fmPrice = g => Math.round((BASEP[g] || 20) * 1.5);
function fmBuy(I) {
  const day = plDay();
  seaChoice(I.name, 'They ask ' + I.price + ' coins. “Fair price, for you.”', [
    ['Pay ' + I.price, () => fmGet(I, I.price), LOG.coins < I.price],
    [
      'Haggle (' + Math.round(I.price * 0.7) + ')',
      () => {
        // a fair chance they take it; if not, they're offended for the day
        if (Math.random() < 0.55) fmGet(I, Math.round(I.price * 0.7), true);
        else {
          LOG.fm.hag = LOG.fm.hag || {};
          LOG.fm.hag[I.id] = day;
          saveLog();
          plMsg(
            '<b>The traders</b>“' +
              Math.round(I.price * 0.7) +
              '? You insult my grandmother.” They turn away. (Not today.)'
          );
        }
      },
      LOG.coins < Math.round(I.price * 0.7)
    ],
    ['Leave it', () => {}]
  ]);
}
function fmGet(I, price, haggled) {
  const day = plDay();
  coins(-price, 'the floating market');
  if (I.id === 'chart') {
    const un = ISL.filter(
      e =>
        e.o.reg === (PL.cur && PL.cur.reg) &&
        e.o.land !== false &&
        !LOG.visited[e.o.name] &&
        !LOG.seen[e.o.name]
    ).slice(0, 2);
    for (const e of un) {
      LOG.seen[e.o.name] = 1;
      LOG.rumor[e.o.name] = 1;
    }
    plMsg(
      '<b>The traders</b>' +
        (haggled ? '“Fine, fine.” ' : '') +
        (un.length
          ? 'The chart shows ' + un.map(e => e.o.name).join(' and ') + '. On your chart now.'
          : 'You know every island on it already. They shrug.')
    );
  } else {
    LOG.fmPerk[I.id] = day + (I.id === 'token' ? 2 : 1);
    plMsg(
      '<b>The traders</b>' +
        (haggled ? '“Fine, fine.” ' : '') +
        (I.id === 'bait'
          ? 'A jar of something wriggling and bright. Fish will love it.'
          : 'A black coin with a skull on it. “Show it, and they sail on by.”')
    );
  }
  saveLog();
}
function fmDice() {
  const roll = () => 1 + Math.floor(Math.random() * 6),
    F = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  const play = bet => {
    const a = [roll(), roll()],
      b = [roll(), roll()],
      me = a[0] + a[1],
      them = b[0] + b[1];
    const res = me > them ? bet : me < them ? -bet : 0;
    if (res) coins(res, 'the dice barge');
    plMsg(
      '<b>The dice barge</b><span style="font-size:22px">' +
        F[a[0]] +
        F[a[1]] +
        '</span> you ' +
        me +
        ' · <span style="font-size:22px">' +
        F[b[0]] +
        F[b[1]] +
        '</span> house ' +
        them +
        '<br>' +
        (res > 0
          ? 'You win ' + bet + '!'
          : res < 0
            ? 'The house takes ' + bet + '.'
            : 'A draw: your coins back.')
    );
  };
  seaChoice('The dice barge', 'Two dice each, highest wins. A draw, you keep your stake.', [
    ['Bet 10', () => play(10), LOG.coins < 10],
    ['Bet 25', () => play(25), LOG.coins < 25],
    ['Not today', () => {}]
  ]);
}
// the perks at work
FISH_CAST.push(() => {
  if ((LOG.fmPerk && LOG.fmPerk.bait) >= plDay() && typeof FSH !== 'undefined' && FSH.bite) FSH.bite *= 0.5;
});
{
  const _ea = encAllowed;
  encAllowed = function (k) {
    if (k === 'pirates' && LOG.fmPerk && LOG.fmPerk.token >= plDay()) return false;
    return _ea.apply(this, arguments);
  };
}
// the harbourmasters know where the market is today
if (typeof HM_TIPS !== 'undefined')
  HM_TIPS.push(e => {
    const F = LOG.fm;
    if (!F || F.reg !== e.o.reg || F.seen === F.day || Math.random() < 0.5) return null;
    F.heard = F.day;
    const n = ISL.find(q => q.o.name === F.near);
    const dir = n
      ? COMPASS[Math.round(((Math.atan2(F.x - n.o.x, -(F.z - n.o.z)) / TAU + 1) % 1) * 8) % 8]
      : '';
    return (
      'The floating market’s moored ' +
      (dir ? dir + ' of ' : 'near ') +
      F.near +
      ' today. Odd things for sale, and they pay well for pearls.'
    );
  });
// the panel's own Close button casts off too: from a lighthouse or the market, that's ours to do
{
  const _co = castOff;
  castOff = function () {
    if (PL.cur) return plLeave();
    return _co.apply(this, arguments);
  };
}
