// =====================================================================
//  THE HULL, REFITS AND THE DANGERS OF THE NIGHT
//  - The hull wears: bumps (the faster the worse), too much sail for the wind, reefs, drifting logs and ice, capsizes, and a little every minute at sea.
//    Above 60% you do not notice. Below that she gets slower, and under 25% she leaks.
//    Any harbour with a market repairs her (coins per percent).
//  - Refits at a shipwright, three levels each: copper bottom (speed), a bigger rudder (turning),
//    a bigger crew (row longer), a reinforced bow (the hull wears less).
//  - At night the reefs are hard to see (unless you have the Witch lantern) and logs drift in the dark.
//    In the Frost sea, ice floes do the same by day. Night fish pay much better.
// =====================================================================
saveDefaults({ hull: 100, refit: { copper: 0, rudder: 0, crew: 0, bow: 0 }, hullStats: { repaired: 0 } });
const REFITS = [
  { id: 'copper', name: 'Copper bottom', does: '+5% speed, then +2% a level' },
  { id: 'rudder', name: 'A bigger rudder', does: 'she turns quicker' },
  { id: 'crew', name: 'Longer oars', does: 'you row 40% longer a level' },
  { id: 'bow', name: 'A reinforced bow', does: 'the hull wears 20% less a level' },
  {
    id: 'ice',
    name: 'Ice sheathing',
    does: 'ice, logs and frozen seas wear the hull 30% less a level · the ice closes in slower'
  }
];
const REFIT_COST = [140, 320, 600];
const refitLv = id => (LOG.refit && LOG.refit[id]) | 0;
const HULL = { told: {}, deb: [], debT: 20, scrape0: 0, g: new THREE.Group() };
scene.add(HULL.g);
function hullWear(n, why) {
  if (!(n > 0)) return;
  const k = 1 - 0.2 * refitLv('bow');
  const was = LOG.hull;
  LOG.hull = Math.max(0, LOG.hull - n * k);
  saveLogSoon();
  // the boat gets slower below 60%: say so plainly, every time it crosses a step down
  for (const [s, txt] of [
    [60, 'The hull is tired: she is slower now. Have her repaired at a harbour.'],
    [40, 'The hull is worn: she is a good deal slower. Repair her at the next harbour.']
  ])
    if (was >= s && LOG.hull < s && (LOG.told['hull' + s] = (LOG.told['hull' + s] | 0) + 1) <= 2) say('', txt + ' (hull ' + Math.round(LOG.hull) + '%)'); // (twice is enough: after that the speed and the harbour card tell it)
  if (was >= 25 && LOG.hull < 25) {
    say('', 'She is taking water. Get her to a harbour and have the hull seen to.');
  }
}
const hullEmpty = () => LOG.hull < 0.5;
// how fast she can be: the relic keel, the copper bottom, and a tired hull
function hullK() {
  const h = LOG.hull;
  // (empty: she is full of water and only crawls, except in the middle of a fight, which would be lost for nothing)
  if (hullEmpty() && !GD.on && !END.ph) return 0.45;
  return h >= 60 ? 1 : 0.72 + (0.28 * Math.max(0, h - 5)) / 55;
}
// the copper bottom: the first sheet is the one you feel (it was 2.5% a level: nobody noticed the first)
const COPPER = [0, 0.05, 0.07, 0.09];
function boatSpeedK() {
  return (hasFit('ember') ? 1.04 : 1) * (1 + COPPER[refitLv('copper')]) * hullK();
}
// ---------- what wears her ----------
{
  const _bp = bump;
  bump = function () {
    // a real knock (at speed) wears the hull; slow touches at a quay, and grinding along the same one, cost nothing
    const v = B.speed,
      hit = B.hitCd < 0 && v > 1.2;
    const r = _bp.apply(this, arguments);
    if (hit) {
      // (the same rock or jetty again within a minute is one accident, not ten: pinned against a quay by the wind she used to lose most of her hull)
      const same = HULL.bx !== undefined && time - HULL.bt < 60 && Math.hypot(B.x - HULL.bx, B.z - HULL.bz) < 25,
        real = v > 3.5 && !same && (HULL.lastBump || -9) < time - 4;
      if (real) Object.assign(HULL, { bx: B.x, bz: B.z, bt: time });
      HULL.lastBump = time;
      hullWear((hasFit('frost') ? 0.5 : 1) * (real ? Math.min(5, 1.2 + 1.2 * (v - 3.5)) : same || v < 3 ? 0 : 0.3) * BAL.bump, 'bump');
    }
    return r;
  };
}
{
  const _cz = capsize;
  capsize = function (why) {
    const was = CAP.t;
    const r = _cz.apply(this, arguments);
    if (was <= 0 && CAP.t > 0) hullWear(15, 'capsize');
    return r;
  };
}
SEA_TICKS.push(dt => {
  moonTick();
  if (!B.anchor && B.speed > 1) hullWear((dt * 0.3) / 60, 'sea');
  // driving her under too much sail opens her seams: a slow leak you can stop with one tap
  if (!B.anchor && B.over > 0.25 && !B.reef && !GD.on && !END.ph && !REG.on) hullWear(dt * 0.45 * B.over, 'strain');
  // a reef scrape (navigation.js sets its cooldown when she hits)
  if (typeof NAV !== 'undefined') {
    if (NAV.scrapeCd > HULL.scrape0 + 1) hullWear(hasFit('murk') ? 2 : 6, 'reef');
    HULL.scrape0 = NAV.scrapeCd;
  }
  if (LOG.hull < 25 && !B.anchor)
    seaPill(hullEmpty() ? '&#9888; <b>Full of water</b> · she can only crawl' : '&#9888; <b>Taking water</b> · hull ' + Math.round(LOG.hull) + '% · repair at a harbour');
  towTick(dt);
  // the rudder refit: she answers the helm quicker
  const rl = refitLv('rudder');
  if (rl && CAP.t <= 0) B.h += B.hv * dt * 0.1 * rl;
});
// ---------- an empty hull: she lies low and crawls, until a passing cog offers you a rope ----------
const TOW = { t: 0, m: null, low: 0 };
function towTo() {
  // the nearest harbour with people in it (one you know, or a big one)
  const L = isles().filter(e => e.o.land !== false && seaOpen(e.o.reg) && (e.o.main || LOG.lives[e.o.name] === 'Inhabited'));
  return L.sort((a, b) => Math.hypot(a.o.x - B.x, a.o.z - B.z) - Math.hypot(b.o.x - B.x, b.o.z - B.z))[0];
}
const towFee = () => (LOG.coins < 15 ? 0 : Math.round(Math.min(150, Math.max(15, LOG.coins * 0.2))));
function towGone() {
  if (TOW.m) scene.remove(TOW.m);
  TOW.m = null;
}
function towTick(dt) {
  // (she lies deeper the emptier the hull)
  TOW.low += ((LOG.hull < 25 && !B.anchor ? 0.1 + 0.16 * (1 - LOG.hull / 25) : 0) - TOW.low) * Math.min(1, dt);
  if (TOW.m) TOW.m.position.y = seaY(TOW.m.position.x, TOW.m.position.z) - 0.2;
  if (!hullEmpty() || B.anchor || (typeof HBR !== 'undefined' && HBR.e)) {
    TOW.t = 0;
    if (!SEA3.choice) towGone();
    return;
  }
  if (storyMoment() || GD.on || END.ph || ENC.cur || SEA3.choice) return;
  TOW.t += dt;
  if (TOW.t < 8) return;
  const e = towTo();
  if (!e) return;
  TOW.t = -110; // (said no: she comes by again after a good while)
  const fee = towFee();
  towGone();
  TOW.m = boatMesh('#6a3a24', 0xe9dcc0);
  TOW.m.scale.setScalar(1.5);
  TOW.m.position.set(B.x - Math.sin(B.h + 1.1) * 19, 0, B.z - Math.cos(B.h + 1.1) * 19);
  TOW.m.rotation.y = B.h + 0.15;
  scene.add(TOW.m);
  seaChoice('A cog comes alongside', '“You’re more water than boat, skipper. We can tow you to ' + e.o.name + (fee ? ' for ' + fee + ' coins.”' : '. Keep your purse, there’s nothing in it.”'), [
    [
      'Take the tow',
      () => {
        if (fee) coins(-fee, 'the tow');
        gdFade('A rope across, a nod, and a long slow way home.', () => {
          towGone();
          gdToHarbour(e.o.name);
          LOG.hull = Math.max(LOG.hull, 30);
          saveLog();
          say('', 'They pump her out and nail a board over the worst of it. Enough to float. The rest is for a carpenter.');
        });
      }
    ],
    ['Limp on', towGone]
  ]);
}
// ---------- the night: reefs you cannot see, and logs in the dark ----------
const isNight = () => DARK > 0.45;
SEA_TICKS.push(() => {
  if (typeof NAV === 'undefined') return;
  const n = isNight(),
    lamp = hasFit('witch') || (typeof lightNear === 'function' && lightNear());
  for (const R of NAV.reefs) {
    if (!R.g.visible) continue;
    for (const h of R.heads) {
      const m = h.p.material;
      if (m.op0 === undefined) m.op0 = m.opacity;
      m.opacity = n ? (lamp ? Math.max(0.85, m.op0) : m.op0 * 0.22) : m.op0;
      if (n && !lamp) h.f.material.opacity *= 0.3;
    }
  }
});
function debMake(ice) {
  const m = ice ? propFloe() : propLog();
  // a log is dark wood on dark water: a pale ring of foam round it (unlit, so the night can't hide it)
  if (!ice) {
    const S = DEB_RING.r || (DEB_RING.r = softRing(0.9, 2.9, { color: 0xeaf2f4, opacity: 0.85, torn: 0.8, lace: 1 })),
      ring = new THREE.Mesh(S.geometry, S.material);
    ring.position.y = 0.22;
    ring.scale.z = 1.9;
    m.add(ring);
  }
  HULL.g.add(m);
  return m;
}
const DEB_RING = {};
SEA_TICKS.push(dt => {
  const ice = SPEC && SPEC.sea === 'frost',
    on = (isNight() || ice) && !B.anchor && B.speed > 2 && !ENC.cur;
  HULL.debT -= dt;
  if (on && HULL.debT < 0 && HULL.deb.length < 3) {
    HULL.debT = (ice ? 22 : 45) + Math.random() * (ice ? 25 : 35); // (logs a little less often than they were)
    const p = openWater(70, 120, B.h + Math.PI, 0.35, 30);
    if (p) {
      const m = debMake(ice);
      m.rotation.y = Math.random() * TAU;
      HULL.deb.push({ m, x: p.x, z: p.z, t: 0, ice });
      if (!HULL.told[ice ? 'ice' : 'log']) {
        HULL.told[ice ? 'ice' : 'log'] = 1;
        hint(
          ice ? 'ice floes drift here · they hurt the hull' : 'logs drift in the dark · watch the water ahead'
        );
      }
    }
  }
  for (let i = HULL.deb.length - 1; i >= 0; i--) {
    const D = HULL.deb[i];
    D.t += dt;
    const y = seaY(D.x, D.z);
    D.m.position.set(D.x, y - (D.ice ? 0.15 : 0.25), D.z);
    D.m.rotation.z = 0.08 * Math.sin(time * 0.9 + i);
    const d = dist2(D.x, D.z);
    if (d < (D.ice ? 3.6 : 3) && B.speed > 1.5 && CAP.t <= 0) {
      const v = B.speed;
      bump();
      if (hasFit('frost') && D.ice) B.speed = Math.max(B.speed, v * 0.75);
      hullWear(D.ice ? (hasFit('frost') ? 1 : 5) : 3, 'debris');
      // (said twice; after that the thump tells you)
      if ((LOG.told[D.ice ? 'ice' : 'log'] | 0) < 2) say(
        '',
        D.ice ? again('ice', 'Ice grinds along the hull.') : again('log', 'A heavy thump under the bow: a drifting log in the dark.')
      );
      D.t = 999;
    }
    if (D.t > 70 || d > 260) {
      HULL.g.remove(D.m);
      if (D.m.geometry) D.m.geometry.dispose(); // (a log is one of a crowd: boat/baked.js)
      HULL.deb.splice(i, 1);
    }
  }
});
// night fish are worth the risk
for (const f of FISH.list)
  if (f.when === 'night') {
    f.price = Math.round(f.price * 1.8);
    BASEP[f.id] = f.price;
  }
// ---------- repairs on the harbour card ----------
const repairFree = () => HBR.e && HBR.e.o.name === 'Zoutmond' && blStep() >= 1; // (the old light's masons: play/big-light.js)
const repairCost = () => (repairFree() ? 0 : Math.ceil((100 - LOG.hull) * 1.6));
// what it costs here, and what he can pay for: { say, cost, can }
function repairOffer() {
  const need = 100 - LOG.hull,
    n = repairFree() ? need : Math.min(need, Math.floor(LOG.coins / 1.6)),
    can = n >= 1;
  return { n, can, cost: repairFree() ? 0 : Math.ceil((can ? n : need) * 1.6), say: 'hull ' + Math.round(LOG.hull) + '%' + (repairFree() ? ' · the masons do it for nothing' : !can ? ' · you cannot pay for it' : n < need ? ' · you can pay for ' + Math.floor(n) + '%' : '') };
}
function repairDo() {
  const R = repairOffer();
  if (!R.can) return;
  if (R.cost) coins(-R.cost, 'repairs');
  LOG.hull = Math.min(100, LOG.hull + R.n);
  LOG.hullStats.repaired += R.cost;
  saveLog();
  ping(620);
  say('', again('repair', 'The carpenters go over her seams.') + ' Hull ' + Math.round(LOG.hull) + '%.');
}
// in the first sea any carpenter of the Kingdoms sheathes a hull in copper, not only the yard of Zoutmond (v2.312): the first
// money is earned two islands from Zoutmond, and the first thing to buy with it waited until just before the race
const copperHere = e => LOG.open === 1 && e.o.reg === 'king' && !e.o.main && !!(e.lab && e.lab.name && e.lab.name.life === 'Inhabited');
// "Your boat" in the harbour: where there is a shipwright a page with everything about her (openYard, play/trade.js), elsewhere the repair itself
hbAddRows(60, (e, L) => {
  if (!(L && L.name && L.name.life === 'Inhabited')) return null;
  const R = repairOffer(),
    hurt = LOG.hull < 99.5;
  // (in the first sea, as long as she has none: the one thing the yard of Zoutmond has to want)
  const small = copperHere(e) && refitLv('copper') < 3,
    want = !hurt && !refitLv('copper') && LOG.open === 1 && (e.o.main || small) ? 'a copper bottom: she sails faster · ' + REFIT_COST[0] + ' coins' : '';
  if (yardHere(e) || small) return hbRow('&#9874;', 'Your boat', hurt ? R.say : want || 'repairs and fittings', () => openYard(e));
  return hurt
    ? hbRow('&#9874;', 'Repair your boat', R.say + (R.can && R.cost ? ' · ' + R.cost + ' coins' : ''), () => {
        repairDo();
        openHarbour(e);
      }, !R.can)
    : null;
});
// ---------- refits at the shipwright ----------
// (straight under what else the shipwright does, as one list: there were two, with two kinds of row and two words for the button)
SHOP_SECTIONS.unshift(function (e, box, redo) {
  try {
    // before the shipwright opens (the first sea), the yard at Zoutmond already sheathes hulls in copper:
    // something worth saving for in the Kingdoms. The other refits wait for the shipwright in the next sea.
    const early = !shipwrightOpen() && e.o.reg === 'king' && (e.o.main || copperHere(e));
    // the Frozen Reach's harbours all fit ice sheathing (it's what they know best)
    const icy = e.o.reg === 'frost' && !e.o.main;
    if (!(shipwrightOpen() && e.o.main) && !early && !icy) return;
    if (early || icy) {
      const d = document.createElement('div');
      d.className = 'th';
      d.textContent = 'The yard';
      box.append(d);
    }
    for (const F of early
      ? REFITS.filter(f => f.id === 'copper')
      : icy
        ? REFITS.filter(f => f.id === 'ice')
        : REFITS) {
      const l = refitLv(F.id),
        c = REFIT_COST[l],
        row = document.createElement('div');
      row.className = 'tr';
      row.innerHTML =
        '<span><b>' +
        F.name +
        '</b> ' +
        '●'.repeat(l) +
        '○'.repeat(3 - l) +
        '<br><span class="sub">' +
        F.does +
        '</span></span><i>' +
        (l < 3 ? c + 'c' : '') +
        '</i>';
      const b = document.createElement('button');
      b.textContent = l < 3 ? 'Fit' : 'Fitted';
      b.disabled = l >= 3 || LOG.coins < c;
      b.onclick = () => {
        coins(-c, 'a refit');
        LOG.refit[F.id] = l + 1;
        saveLog();
        ping(700);
        say(e.o.main ? 'The shipwright' : 'The carpenter', F.name + (l ? ' (better still)' : '') + '. ' + again('refit', 'She will feel it.'));
        redo();
      };
      row.append(b);
      box.append(row);
    }
    if (early) {
      const n = document.createElement('div');
      n.className = 'sub';
      n.style.margin = '2px 0 8px';
      n.textContent =
        'For more than copper: the shipwright, in the next sea.';
      box.append(n);
    }
  } catch (err) {
    console.error(err);
  }
  return;
});

// ---------- ice sheathing: copper and oak over the bow, against ice and drift ----------
{
  const _hw = hullWear;
  hullWear = function (n, why) {
    const lv = refitLv('ice');
    if (lv && /debris|ice|calv|frost/i.test(why || '')) n *= 1 - 0.3 * lv;
    return _hw.call(this, n, why);
  };
}
