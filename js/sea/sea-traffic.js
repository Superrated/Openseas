// =====================================================================
//  OTHER SHIPS: the sea has its own business going on
//   - MERCHANT CONVOYS: two cogs sailing between harbours. Now and then pirates go for them: drive the pirates
//     off (stay close to the black ship) and the convoy pays you. Or pick up the barrels they drop in the
//     panic... and the navy hears about it.
//   - FISHING FLEETS: three boats working a spot off an island. Fish bite twice as fast near them.
//   - THE NAVY PATROL: a white cutter. Pirates keep away from her. If you've been looting, she fines you.
//   - SMUGGLERS (only at night): no lights. Come alongside slowly: tea and spice, cheap. If the patrol sees...
//  Only in the sea you're in, and only a few at a time. LOG.rep: + for helping, − for looting and smuggling.
// =====================================================================
saveDefaults({ rep: 0 });
const TRF = { ships: [], routes: {}, cd: 8, g: new THREE.Group() };
scene.add(TRF.g);
function trfRoutes(reg) {
  if (TRF.routes[reg]) return TRF.routes[reg];
  const isl = isles().filter(e => e.o.reg === reg && e.o.land !== false),
    R = [];
  for (const a of isl)
    for (const b of isl) {
      if (a === b || a.o.name > b.o.name) continue;
      const d = Math.hypot(b.o.x - a.o.x, b.o.z - a.o.z);
      if (d < 700 || d > 4000) continue;
      const ux = (b.o.x - a.o.x) / d,
        uz = (b.o.z - a.o.z) / d,
        x0 = a.o.x + ux * (a.o.r + 120),
        z0 = a.o.z + uz * (a.o.r + 120),
        x1 = b.o.x - ux * (b.o.r + 120),
        z1 = b.o.z - uz * (b.o.r + 120);
      if (rtClearLine(x0, z0, x1, z1)) R.push({ a, b, x0, z0, x1, z1 });
    }
  return (TRF.routes[reg] = R);
}
const trfNear = (S, r) => Math.hypot(S.x - B.x, S.z - B.z) < r;
// ---------- making them ----------
function trfShip(hull, sail, scale) {
  const m = boatMesh(hull, sail);
  m.scale.setScalar(scale || 1);
  TRF.g.add(m);
  return m;
}
function trfSpawn() {
  const reg = typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king',
    R = trfRoutes(reg).filter(r => {
      const mx = (r.x0 + r.x1) / 2,
        mz = (r.z0 + r.z1) / 2;
      return Math.hypot(mx - B.x, mz - B.z) < 3000;
    });
  const has = k => TRF.ships.some(s => s.k === k);
  const night = DARK > 0.45;
  const pick = [];
  if (!has('convoy') && R.length) pick.push('convoy');
  if (!has('fleet')) pick.push('fleet');
  if (!has('patrol') && R.length && LOG.open >= 1) pick.push('patrol');
  if (night && !has('smuggler') && R.length) pick.push('smuggler');
  if (!pick.length) return;
  const k = pick[Math.floor(Math.random() * pick.length)];
  if (k === 'fleet') {
    const isl = isles().filter(
      e => e.o.reg === reg && e.o.land !== false && Math.hypot(e.o.x - B.x, e.o.z - B.z) < 2500
    );
    if (!isl.length) return;
    const e = isl[Math.floor(Math.random() * isl.length)];
    for (let t = 0; t < 20; t++) {
      const a = Math.random() * TAU,
        d = e.o.r + 250 + Math.random() * 200,
        x = e.o.x + Math.cos(a) * d,
        z = e.o.z + Math.sin(a) * d;
      if (groundH(x, z) > -8 || Math.hypot(x - B.x, z - B.z) < 400) continue;
      const S = { k, x, z, cx: x, cz: z, boats: [], life: 360, t: 0 };
      for (let i = 0; i < 3; i++)
        S.boats.push({
          m: trfShip(['#2f5a7a', '#8a3a2a', '#5a6a3a'][i], [0xe8dcc0, 0xd8a050, 0xc0d8e0][i], 0.75),
          a: (i / 3) * TAU
        });
      TRF.ships.push(S);
      return;
    }
    return;
  }
  const r = R[Math.floor(Math.random() * R.length)],
    fwd = Math.random() < 0.5,
    s = 0.1 + Math.random() * 0.8;
  const S = {
    k,
    r,
    fwd,
    s,
    t: 0,
    life: 900,
    sp: k === 'patrol' ? 6 : k === 'smuggler' ? 5.5 : 4.2,
    m: trfShip(
      k === 'patrol' ? '#e9eef0' : k === 'smuggler' ? '#1c1c20' : '#6a3a24',
      k === 'patrol' ? 0x2f5f8a : k === 'smuggler' ? 0x2a2a30 : 0xe9dcc0,
      k === 'convoy' ? 1.5 : 1.1
    )
  };
  if (k === 'convoy') S.m2 = trfShip('#5a3a28', 0xe0d0b0, 1.4);
  trfPos(S);
  if (Math.hypot(S.x - B.x, S.z - B.z) < 350) {
    trfGone(S);
    return;
  }
  TRF.ships.push(S);
}
function trfPos(S) {
  const r = S.r,
    k = S.fwd ? S.s : 1 - S.s;
  S.x = r.x0 + (r.x1 - r.x0) * k;
  S.z = r.z0 + (r.z1 - r.z0) * k;
  const dx = (r.x1 - r.x0) * (S.fwd ? 1 : -1),
    dz = (r.z1 - r.z0) * (S.fwd ? 1 : -1);
  S.h = Math.atan2(-dx, -dz);
}
function trfGone(S) {
  for (const m of [
    S.m,
    S.m2,
    S.pir && S.pir.m,
    ...(S.boats || []).map(b => b.m),
    ...(S.drops || []).map(d => d.m)
  ])
    if (m) TRF.g.remove(m);
  TRF.ships.splice(TRF.ships.indexOf(S), 1);
}
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  if (!ISL.length || typeof rtClearLine !== 'function') return;
  TRF.cd -= dt;
  if (TRF.cd < 0) {
    TRF.cd = 25 + Math.random() * 25;
    if (TRF.ships.length < 4 && !(typeof HBR !== 'undefined' && HBR.e)) trfSpawn();
  }
  for (const S of TRF.ships.slice()) {
    S.t += dt;
    if (S.k === 'fleet') trfFleet(S, dt);
    else trfSail(S, dt);
    const far = Math.hypot(S.x - B.x, S.z - B.z) > 3500;
    if (S.t > S.life || far || (S.k === 'smuggler' && DARK < 0.3 && S.t > 20)) trfGone(S);
  }
});
function trfSail(S, dt) {
  const len = Math.hypot(S.r.x1 - S.r.x0, S.r.z1 - S.r.z0);
  // a convoy under attack runs for it
  const fast = S.pir && !S.pir.off ? 1.25 : 1;
  S.s += (S.sp * fast * dt) / len;
  if (S.s > 1) return (S.t = S.life + 1);
  trfPos(S);
  const y = seaY(S.x, S.z) - 0.2;
  S.m.position.set(S.x, y, S.z);
  S.m.rotation.set(0, S.h, 0.06 * Math.sin(time * 0.8 + S.s * 9));
  if (S.m2) {
    const bx = S.x + Math.sin(S.h) * 26,
      bz = S.z + Math.cos(S.h) * 26;
    S.m2.position.set(bx, seaY(bx, bz) - 0.2, bz);
    S.m2.rotation.set(0, S.h, 0.06 * Math.sin(time * 0.8 + 2));
  }
  // too close: bump (they're solid)
  if (trfNear(S, 7)) bump();
  if (S.k === 'convoy') trfConvoy(S, dt);
  if (S.k === 'patrol') trfPatrol(S, dt);
  if (S.k === 'smuggler') trfSmuggler(S, dt);
}
function trfFleet(S, dt) {
  S.boats.forEach((b, i) => {
    b.a += dt * 0.08;
    const x = S.cx + Math.cos(b.a) * 40,
      z = S.cz + Math.sin(b.a) * 40;
    b.m.position.set(x, seaY(x, z) - 0.2, z);
    b.m.rotation.set(0, -b.a, 0.05 * Math.sin(time + i));
  });
  S.x = S.cx;
  S.z = S.cz;
  if (trfNear(S, 220) && !(typeof SEV !== 'undefined' && SEV.cur) && !(typeof ENC !== 'undefined' && ENC.cur))
    seaPill('&#127907; <b>A fishing fleet</b> · the fish are here: they bite twice as fast near them');
}
FISH_CAST.push(() => {
  if (typeof FSH !== 'undefined' && FSH.bite && TRF.ships.some(S => S.k === 'fleet' && trfNear(S, 220)))
    FSH.bite *= 0.5;
});
// ---------- the convoy: pirates go for it ----------
function trfConvoy(S, dt) {
  if (!S.pir && !S.tried && !storyMoment() && !(typeof RPE !== 'undefined' && RPE.g && RPE.g.visible) && trfNear(S, 1200) && S.t > 20 && !(typeof ENC !== 'undefined' && ENC.cur)) {
    S.tried = 1;
    if (Math.random() < 0.5) {
      const bx = S.x + Math.sin(S.h) * 160,
        bz = S.z + Math.cos(S.h) * 160;
      S.pir = { m: trfShip('#262428', 0x3a3436, 1.6), x: bx, z: bz, held: 0, off: false };
      S.drops = [];
      if (typeof evShow === 'function')
        evShow(
          'danger',
          '<b>A convoy under attack!</b>Pirates are chasing the merchants. Stay close to the black ship to drive her off, and they’ll pay you. (Or pick up what they drop…)',
          6
        );
      if (typeof musicCue === 'function') musicCue('danger');
    }
  }
  const P = S.pir;
  if (!P) return;
  if (!P.off) {
    // she closes on the convoy; your boat near her makes her think again
    const tx = S.x + Math.sin(S.h) * 40,
      tz = S.z + Math.cos(S.h) * 40,
      d = Math.hypot(tx - P.x, tz - P.z) || 1;
    P.x += ((tx - P.x) / d) * 5.6 * dt;
    P.z += ((tz - P.z) / d) * 5.6 * dt;
    P.h = Math.atan2(-(tx - P.x), -(tz - P.z));
    const near = Math.hypot(P.x - B.x, P.z - B.z) < 70;
    if (near) P.held += dt;
    // the merchants drop barrels to run lighter
    P.dropT = (P.dropT || 4) - dt;
    if (P.dropT < 0 && S.drops.length < 4) {
      P.dropT = 7;
      const m = propBarrel(1);
      TRF.g.add(m);
      S.drops.push({ m, x: S.x + Math.sin(S.h) * 40, z: S.z + Math.cos(S.h) * 40 });
    }
    if (!(typeof SEV !== 'undefined' && SEV.cur))
      seaPill(
        '&#9876; <b>Convoy under attack</b> · ' +
          (near
            ? 'hold her off: ' + Math.round((P.held / 12) * 100) + '%'
            : 'get within 70 m of the black ship · ' + Math.round(Math.hypot(P.x - B.x, P.z - B.z)) + ' m')
      );
    if (P.held > 12) {
      P.off = true;
      LOG.rep = (LOG.rep | 0) + 1;
      coins(BAL.convoy, 'the convoy’s thanks');
      if (typeof evShow === 'function')
        evShow(
          'win',
          '<b>Pirates driven off!</b>The merchants cheer and throw you a purse. Word gets round: the navy likes you.<div class="dl"><span class="p">+' +
            BAL.convoy +
            ' coins</span></div>',
          5
        );
    }
    if (S.s > 0.95 && !P.off) P.off = true;
  } else {
    P.x += -Math.sin(P.h) * -6 * dt;
    P.z += -Math.cos(P.h) * -6 * dt;
  }
  P.m.position.set(P.x, seaY(P.x, P.z) - 0.2, P.z);
  P.m.rotation.set(0, P.h + (P.off ? Math.PI : 0), 0.08 * Math.sin(time));
  // the dropped barrels: free for the taking. The navy will hear of it
  for (const D of S.drops.slice()) {
    D.m.position.set(D.x, seaY(D.x, D.z) - 0.2, D.z);
    if (Math.hypot(D.x - B.x, D.z - B.z) < 4.5) {
      TRF.g.remove(D.m);
      S.drops.splice(S.drops.indexOf(D), 1);
      const g = ['tea', 'spice', 'cloth', 'tools'][Math.floor(Math.random() * 4)];
      if (holdN() < HOLD_MAX) holdAdd(g, 1);
      LOG.rep = (LOG.rep | 0) - 1;
      saveLogSoon();
      hint('a barrel of ' + g + ' · finders keepers · (the merchants saw that)');
    }
  }
}
// ---------- the patrol: pirates keep clear; looters are fined ----------
function trfPatrol(S, dt) {
  meetOnce('patrol', S);
  const d = Math.hypot(S.x - B.x, S.z - B.z);
  // pirates won't come while she's about, and break off if she arrives
  const E = typeof ENC !== 'undefined' && ENC.cur;
  if (E && E.k === 'pirates' && d < 500)
    encEnd(true, 'The navy cutter comes about towards you. The black sail turns and runs.', [
      5,
      'the navy turned up'
    ]);
  if (d < 60 && (LOG.rep | 0) < 0 && !S.fined) {
    S.fined = 1;
    const f = Math.min(LOG.coins, 25 * -LOG.rep);
    coins(-f, 'a navy fine');
    LOG.rep = 0;
    if (typeof evShow === 'function')
      evShow(
        'lose',
        '<b>The navy</b>“Barrels that aren’t yours, skipper. That was the arrangement: 25 coins each.” And with that the slate is clean.<div class="dl"><span class="m">−' +
          f +
          ' coins</span></div>',
        5
      );
  }
}
{
  const _ea = encAllowed;
  encAllowed = function (k) {
    if (k === 'pirates' && TRF.ships.some(S => S.k === 'patrol' && trfNear(S, 700))) return false;
    return _ea.apply(this, arguments);
  };
}
// ---------- the smuggler: night trade ----------
function trfSmuggler(S, dt) {
  meetOnce('smuggler', S);
  if (S.asked || !trfNear(S, 30) || B.speed > 3.5 || typeof seaChoice !== 'function') return;
  S.asked = 1;
  const goods = [
    ['tea', Math.round(BASEP.tea * 0.55)],
    ['spice', Math.round(BASEP.spice * 0.55)]
  ];
  const buy = (g, p) => {
    if (holdN() >= HOLD_MAX) return hint('your hold is full');
    coins(-p, 'the smuggler');
    holdAdd(g, 1);
    LOG.rep = (LOG.rep | 0) - 1;
    saveLogSoon();
    say('', 'A barrel of ' + g + ' changes hands in the dark. Nobody saw. Probably.');
  };
  seaChoice('A boat with no lights', '“Tea and spice at half price, skipper. A barrel costs you 25 if the navy catches you, mind.”', [
    ['Tea ' + goods[0][1] + 'c', () => buy('tea', goods[0][1]), LOG.coins < goods[0][1]],
    ['Spice ' + goods[1][1] + 'c', () => buy('spice', goods[1][1]), LOG.coins < goods[1][1]],
    ['No thanks', () => {}]
  ]);
}
// ---------- seen from afar: a small pill so you know what they are ----------
SEA_TICKS.push(() => {
  if ((typeof SEV !== 'undefined' && SEV.cur) || (typeof ENC !== 'undefined' && ENC.cur)) return;
  for (const S of TRF.ships) {
    if (S.k === 'fleet' || (S.pir && !S.pir.off)) continue;
    const d = Math.hypot(S.x - B.x, S.z - B.z);
    if (d < 160)
      seaPill(
        S.k === 'patrol'
          ? '&#9875; <b>A navy patrol</b> · pirates keep away from her'
          : S.k === 'smuggler'
            ? '&#9790; <b>A boat with no lights</b> · come alongside slowly'
            : '&#9973; <b>A merchant convoy</b> · bound for ' + (S.fwd ? S.r.b : S.r.a).o.name
      );
  }
});
