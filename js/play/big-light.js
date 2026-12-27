// =====================================================================
//  THE OLD LIGHT AT ZOUTMOND: the one big thing to save up for.
//   A broken lighthouse on a rock just off the harbour, dark for twenty years. Bertel keeps the box for it: put in
//   what you can, whenever you're home. It is rebuilt in five steps, each one there to see from the water, and
//   each one gives something back. After the reset at the Ember Arch it is the one thing that stays.
//  Words: data/lines.txt [light.*]. Prices and what each step does: BL_STEPS.
// =====================================================================
saveDefaults({ light: { step: 0, paid: 0, at: null } });
const BL_STEPS = [
  { cost: 250, name: 'Clear the rubble', gives: 'the masons’ boat stays in port: repairs at Zoutmond cost nothing' },
  { cost: 600, name: 'Raise the tower', gives: 'ships find the harbour again: cargo runs out of Zoutmond pay a quarter more' },
  { cost: 1100, name: 'A lamp at the top', gives: 'the reefs show at night, everywhere in the Kingdoms' },
  { cost: 1800, name: 'The bell, and a keeper’s house', gives: 'the packet boat takes you home to Zoutmond for nothing' },
  { cost: 2800, name: 'Light it for good', gives: 'a light to steer home by: she sails a little faster, on every sea' }
];
const blStep = () => (LOG.light && LOG.light.step) | 0;
// every step is built in four pieces: something to pay for (and to see) every time you're home, not once in a sea
const BL_PIECES = [
  ['the gulls moved out', 'the first cartload', 'the second cartload', 'the last of the stones'],
  ['a ring of stone', 'a second ring', 'the stairs', 'the top course, and a flag on it'],
  ['the iron for the lamp room', 'the glass, packed in straw', 'the roof', 'the lamp itself'],
  ['the walls of the little house', 'its roof and its stove', 'the frame for the bell', 'the bell'],
  ['oil for a winter', 'oil for ten', 'a garden in the lee', 'a wren for the weathervane']
];
const blPart = () => (blStep() < BL_STEPS.length ? Math.min(3, Math.floor((4 * LOG.light.paid) / BL_STEPS[blStep()].cost)) : 0);
const blKey = () => blStep() + blPart() / 10 + (LOG.story.end ? 100 : 0) + (BAKE.off ? 1000 : 0);
const BL = { g: null, built: -1, lamp: null, beam: null };
const blZ = () => ISL.find(e => e.o.name === 'Zoutmond');
// a spot of open water a little way off the harbour, the same one every time
function blPlace() {
  if (LOG.light.at) return LOG.light.at;
  const z = blZ();
  if (!z) return null;
  for (const need of [-6, -4, -2.5])
    for (let d = z.o.r + 150; d < z.o.r + 420; d += 30)
      for (let k = 0; k < 24; k++) {
        const a = 0.9 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.262,
          x = z.o.x + Math.sin(a) * d,
          y = z.o.z + Math.cos(a) * d;
        let ok = seaAt(x, y) === 'king';
        for (let q = 0; q < 8 && ok; q++) for (const r of [0, 14, 34]) if (groundH(x + Math.cos(q * 0.785) * r, y + Math.sin(q * 0.785) * r) > need) ok = false;
        if (ok && !ISL.some(e => e !== z && Math.hypot(e.o.x - x, e.o.z - y) < e.o.r + 120)) return (LOG.light.at = { x: Math.round(x), z: Math.round(y) });
      }
  return null;
}
// is this point on (or close to) the rock? (the regatta keeps its course clear of it)
const blHit = (x, z, c) => {
  const p = LOG.light && LOG.light.at;
  return !!p && Math.hypot(p.x - x, p.z - z) < 14 + (c || 0);
};
// what stands there now, piece by piece (tools/blender/models/buildings.py): everything that has been paid for is there to see
function blPieces(n, part) {
  if (n < 1) return ['rock', 'ruin', part < 1 && 'gulls', part < 2 && 'stones a', part < 3 && 'stones b'];
  if (n === 1) return ['rock', 'foot', 'wall a', part > 0 && 'wall b', part > 1 && 'wall c', part < 3 && 'scaffold a', part === 2 && 'scaffold b', part > 2 && 'stair'];
  return [
    'rock', 'foot', 'tower',
    n === 2 && part < 1 && 'flag', (n > 2 || part > 0) && 'iron', n === 2 && part === 2 && 'crates', (n > 2 || part > 2) && 'cap',
    (n > 3 || (n === 3 && part > 0)) && 'house', (n > 3 || (n === 3 && part > 1)) && 'roof', (n > 3 || (n === 3 && part > 2)) && 'frame', n > 3 && 'bell',
    (n > 4 || (n === 4 && part > 0)) && 'oil a', n === 4 && part > 1 && 'oil b', (n > 4 || (n === 4 && part > 2)) && 'garden', n > 4 && 'wren'
  ];
}
function blNew(n, part) {
  if (!bakedGeo('old rock')) return null;
  const L = blPieces(n, part).filter(Boolean),
    make = far => prop(1, K => L.forEach(q => (far && q !== 'ruin' && !/^wall/.test(q) ? bakedInto(K, 'old ' + q, true) : bakedInto(K, 'old ' + q))));
  return propLOD(skirtOn(make(), 'old rock'), make(true), 300);
}
function blBuild() {
  const p = blPlace(),
    n = blStep(),
    part = blPart();
  if (!p || (BL.g && BL.built === blKey())) return;
  if (BL.g) scene.remove(BL.g);
  const g = new THREE.Group();
  g.add(
    blNew(n, part) || prop(120, (K, C) => {
      const old = '#b3ab9b';
      pRock(K, 0, 0, [[-5, 15.5], [0.4, 12.6], [1.8, 11], [2.8, 8.8], [3.0, 7.0]], 11, 0.17, (i, k) => (i === 0 ? C.wet : i === 3 ? C.moss : k % 3 === i % 3 ? C.stoneL : C.stone), { jy: 0.7 });
      pRock(K, 10.2, 4.8, [[-4, 4], [0.6, 3], [2.2, 1.7], [2.6, 0.5]], 7, 0.3, pStone());
      pRock(K, -9.6, -7, [[-4, 3.6], [0.8, 2.6], [1.9, 1.3], [2.1, 0.4]], 6, 0.3, pStone());
      const stones = (L, c) => L.forEach(([x, y, z, w, h, d, r], q) => K.block(w, h, d, x, y, z, q % 2 ? c : pShade(c, 1.12), r, Math.min(w, h, d) * 0.16));
      if (n < 1) {
        // what is left of it: a ring of wall, broken off in steps, and its stones in the grass
        for (let q = 0; q < 14; q++) {
          const a = (q / 14) * TAU, top = [4, 4, 3, 3, 2, 1, 1, 2, 2, 3, 3, 4, 5, 5][q];
          for (let v = 0; v < top; v++) placed(K, { ry: a + (v % 2) * 0.1 }, () => K.block(1.55, 0.92, 1.0, 0, 3.4 + v * 0.95, 3.3, (q + v) % 3 ? old : C.stone, 0, 0.12));
        }
        stones([[-5.4, 3.4, 2.8, 1.7, 1.0, 1.3, 0.8], [4.9, 3.3, -3.6, 1.6, 0.9, 1.7, 0.2], [-2.6, 3.3, -5.6, 1.3, 0.8, 1.2, 1.3], [5.6, 3.3, 1.6, 1.2, 0.8, 1.0, 0.5], [0.5, 3.3, 0.6, 1.3, 0.8, 1.2, 0.9]], old);
        for (const [x, z] of [[1.4, -0.8], [-1.6, 1.0], [6.6, -0.6]]) for (const o of [-1, 0, 1]) K.tri([x + o * 0.2 - 0.1, 3.0, z], [x + o * 0.2 + 0.1, 3.0, z], [x + o * 0.5, 4.3, z + 0.2], '#8fa05a');
        return;
      }
      // step 1: a jetty, a clean foot, scaffolding
      pJetty(K, 0, 0.9, 7.6, 9.6, 2.6);
      for (let i = 0; i < 6; i++) K.block(1.9, 0.4, 0.66, 0, 1.2 + i * 0.36, 8.6 - i * 0.66, C.stoneL, 0, 0.07);
      K.turned([[2.6, 4.3], [3.3, 4.2], [3.5, 3.7]], 14, 0, 0, 0, C.stone);
      if (n === 1) {
        pTower(K, 0, 0, 3.4, 6.8 + part * 4, 3.6, 3.4 - part * 0.27, 14, C.white); // (a ring higher with every piece paid for)
        for (let a = 0; a < 6; a++) placed(K, { ry: (a / 6) * TAU }, () => K.beam([[0, 2.7, 4.9], [0, 6, 4.8], [0, 10.4, 4.7]], [0.15, 0.15], 6, C.wood));
        for (const y of [5.6, 8.8]) for (let a = 0; a < 6; a++) placed(K, { ry: ((a + 0.5) / 6) * TAU }, () => {
          K.block(5.2, 0.16, 1.0, 0, y, 4.1, a % 2 ? C.woodL : C.wood, 0, 0.04);
          K.beam([[-2.4, y - 2.6, 4.25], [2.4, y - 0.2, 4.25]], [0.08, 0.08], 5, C.woodM);
        });
        stones([[5.6, 3.5, 3.6, 1.4, 0.8, 1.1, 0.3], [6.4, 3.5, 2.4, 1.4, 0.8, 1.1, 0.5], [6.0, 4.3, 3.0, 1.4, 0.8, 1.1, 0.1]], C.stoneL);
        pSailor(K, 1.6, 9.4, 4.2, { coat: C.ochre, hat: 'cap', hatC: '#6a5a4a', ry: Math.PI });
        return;
      }
      // step 2: the tower, white and blue
      pTower(K, 0, 0, 3.4, 23.6, 3.55, 2.35, 14, C.white, [[8.6, 11.6, C.blue], [15.6, 18.6, C.blue]]);
      K.block(1.6, 2.6, 0.6, 0, 4.7, 3.45, C.woodM, 0, 0.1);
      K.block(2.1, 0.4, 0.8, 0, 6.2, 3.45, C.stoneL, 0, 0.1);
      for (const [y, r] of [[13.4, 2.98], [20.8, 2.55]]) K.block(0.8, 1.2, 0.4, 0, y, r, C.slate, 0, 0.06);
      K.turned([[23.3, 2.4], [23.7, 3.1], [24.2, 3.3], [24.3, 1.8]], 14, 0, 0, 0, C.slate);
      if (n < 3) return;
      // step 3: the lantern room
      for (let a = 0; a < 12; a++) placed(K, { ry: (a / 12) * TAU }, () => K.block(0.12, 1.0, 0.12, 0, 24.8, 3.05, C.iron, 0, 0.02));
      K.turned([[25.2, 2.98], [25.2, 3.14], [25.34, 3.14], [25.34, 2.98]], 14, 0, 0, 0, C.iron);
      for (let a = 0; a < 7; a++) placed(K, { ry: (a / 7) * TAU }, () => K.block(0.16, 3.1, 0.16, 0, 25.9, 1.78, C.iron, 0, 0.03));
      K.turned([[27.3, 2.5], [27.6, 2.56], [28.8, 1.1], [29.3, 0.36], [29.6, 0.42], [30.0, 0.08]], 14, 0, 0, 0, C.blue);
      if (n < 4) return;
      // step 4: the keeper's house, and the bell in its frame
      pHouse(K, 6.1, 2.8, -2.4, 4.6, 2.9, 4.2, { roof: '#a3492f', ry: 0.12 });
      for (const x of [-7.1, -4.7]) K.beam([[x, 2.7, 2.8], [x + (x < -6 ? 0.25 : -0.25), 6.6, 2.8]], [0.18, 0.18], 6, C.wood);
      K.block(3.2, 0.36, 0.42, -5.9, 6.7, 2.8, C.woodM, 0, 0.08);
      placed(K, { x: -5.9, y: 6.4, z: 2.8, s: 0.8 }, () => K.turned([[-1.75, 1.02], [-1.65, 1.12], [-1.5, 0.98], [-0.9, 0.62], [-0.45, 0.5], [-0.2, 0.32], [0.1, 0.12]], 10, 0, 0, 0, C.gold));
      if (n < 5) return;
      // step 5: a garden in the lee, and a wren for a weathervane
      for (const [x, z, c] of [[3.6, 5.8, '#6b8f4e'], [5.0, 4.8, '#7fa35c'], [2.4, 6.9, C.red], [6.1, 3.5, C.gold], [4.3, 6.8, C.white], [7.0, 4.4, '#6b8f4e'], [3.0, 5.0, '#c56a8a']]) K.turned([[-0.2, 0.42], [0.25, 0.56], [0.62, 0.36], [0.8, 0.06]], 7, x, 3.0, z, c);
      placed(K, { y: 31.1, s: 1.1 }, () => shipWren((P, c, t) => K.plate(P, (a, b, q) => [(q * (0.05 + t)) / 1, b, a], C.gold), 1.0));
      K.beam([[0, 29.9, 0], [0, 30.8, 0]], [0.07, 0.07], 5, C.iron);
    })
  );
  if (n >= 3) {
    BL.lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.8, 12), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.6 }));
    BL.lamp.position.y = 25.9;
    BL.glow = gdGlow(0xffe6a0, 20);
    BL.glow.position.y = 25.9;
    BL.beam = new THREE.Mesh(
      new THREE.ConeGeometry(11, 170, 12, 1, true).rotateZ(Math.PI / 2).translate(85, 0, 0),
      new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    BL.beam.position.y = 25.9;
    g.add(BL.lamp, BL.glow, BL.beam);
  } else BL.lamp = null;
  g.position.set(p.x, 0, p.z);
  scene.add(g);
  // after the end somebody has hung a lantern on the rock, however far the tower got: it is not dark there any more
  BL.hang = null;
  if (n < 3 && LOG.story.end) {
    const y = n === 2 ? 25.2 : n === 1 ? (BAKE.off ? 10.6 + part * 4 : [7.7, 11.9, 15.9, 15.9][part]) : BAKE.off ? 5.4 : 4.9,
      m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.9, 6), new THREE.MeshBasicMaterial({ color: 0xffdf9a }));
    m.position.set(0, y, n ? 0 : 3.2);
    BL.hang = gdGlow(0xffc878, 12);
    BL.hang.position.copy(m.position);
    g.add(m, BL.hang);
  }
  BL.g = g;
  BL.built = blKey();
}
SEA_TICKS.push(dt => {
  if (!ISL.length) return;
  if (!BL.g || BL.built !== blKey()) blBuild();
  if (!BL.g) return;
  const x = BL.g.position.x,
    z = BL.g.position.z,
    d = Math.hypot(x - B.x, z - B.z);
  BL.g.visible = d < 4200;
  if (BL.hang) BL.hang.material.opacity = 0.4 + 0.5 * smooth(0.2, 0.6, DARK) + 0.06 * Math.sin(time * 5.3);
  if (BL.lamp && BL.g.visible) {
    const k = smooth(0.2, 0.6, DARK);
    BL.lamp.material.opacity = 0.35 + 0.65 * k;
    BL.glow.material.opacity = 0.15 + 0.75 * k;
    BL.beam.visible = k > 0.03;
    BL.beam.material.opacity = 0.17 * k;
    BL.beam.rotation.y -= dt * 0.55;
  }
  if (d < 14.5) {
    pushBoat(((B.x - x) / (d || 1)) * (14.5 - d), ((B.z - z) / (d || 1)) * (14.5 - d));
    bump();
  }
  // the first time you pass the ruin
  if (d < 130 && !LOG.light.told && (LOG.dist || 0) > 1500 && !dirBusy()) {
    LOG.light.told = 1;
    saveLogSoon();
    say('', lineFrom('light.first') || '');
  }
});
// ---------- what the steps give ----------
{
  const _co = cargoOffer;
  cargoOffer = function (e) {
    const o = _co.apply(this, arguments);
    if (o && e.o.name === 'Zoutmond' && blStep() >= 2) o.pay = Math.round(o.pay * 1.25);
    return o;
  };
  const _ln = lightNear;
  lightNear = function () {
    return (blStep() >= 3 && seaAt(B.x, B.z) === 'king') || _ln.apply(this, arguments);
  };
  const _bk = boatSpeedK;
  boatSpeedK = function () {
    return _bk.apply(this, arguments) * (blStep() >= 5 ? 1.05 : 1);
  };
}
// ---------- a fifth of everything you earn ----------
{
  const _c = coins;
  coins = function (n, why) {
    const was = LOG.coins,
      r = _c.apply(this, arguments),
      got = LOG.coins - was;
    if (got > 4 && LOG.light.fifth && blStep() < BL_STEPS.length && !/refund|wager|dice/i.test(why || '')) {
      const S = BL_STEPS[blStep()],
        t = Math.min(Math.round(got * (LOG.light.fifth === 2 ? 0.5 : 0.2)), S.cost - LOG.light.paid);
      LOG.coins -= t;
      LOG.light.paid += t;
      if (LOG.light.paid >= S.cost) {
        LOG.light.paid -= S.cost;
        LOG.light.step = blStep() + 1;
        musicLift(1.4);
        say('A letter from Zoutmond', (LINES.sec['light.done.' + blStep()] || []).join(' '));
      }
      coinUI();
      saveLogSoon();
    }
    return r;
  };
}
// a full purse and a dark rock: he writes to you about it, once in the Kingdoms' time and once more much later
SEA_TICKS.push(() => {
  if (LOG.light.fifth || LOG.coins < (LOG.light.wrote ? 1500 : 700) || (LOG.light.wrote | 0) > 1 || LOG.open < 2 || blStep() >= BL_STEPS.length) return;
  if (B.anchor || SEA3.choice || LQ.length || storyMoment() || dirBusy() || ENC.cur || SEV.cur) return;
  LOG.light.wrote = (LOG.light.wrote | 0) + 1;
  LOG.light.told = 1;
  saveLogSoon();
  const set = n => () => {
    LOG.light.fifth = n;
    saveLog();
    hint('it goes home with the mail ship · you can stop it at any big harbour');
  };
  seaChoice('A letter from Bertel', lineFrom('light.letter', {}, LOG.light.wrote - 1), [
    ['Send half of what I earn', set(2)],
    ['Send a fifth', set(1)],
    ['Not now', () => {}]
  ]);
});
// ---------- at the harbour ----------
hbAddRows(44, e => {
  // (in the other big harbours the mail ship takes money home for it: the story leads you away from Zoutmond, and nobody ever came back to pay)
  const away = e.o.name !== 'Zoutmond';
  if (away && (!e.o.main || !(LOG.light.told || blStep()) || blStep() >= BL_STEPS.length)) return null;
  const n = blStep(),
    S = BL_STEPS[n];
  if (away) return hbRow('&#128367;', 'Send money home for the old light', 'the mail ship sails tonight · ' + LOG.light.paid + ' of ' + S.cost + ' coins', () => blPanel(e));
  const b = hbRow('&#128367;', 'The old light', S ? (n ? n + ' of 5 built · ' : 'dark for twenty years · ') + LOG.light.paid + ' of ' + S.cost + ' coins' : 'burning, every night', () => blPanel(e));
  if (S && !LOG.light.fifth && LOG.coins > 600) b.classList.add('gold');
  return b;
});
function blPanel(e) {
  const box = $('pnlB'),
    n = blStep(),
    S = BL_STEPS[n];
  box.innerHTML = '';
  box.append(hbBack(e));
  const h = document.createElement('div');
  h.innerHTML =
    '<h3>The old light</h3><p class="sub">Purse <b>' + LOG.coins + '</b> coins</p><div class="hmSay"><b>' + hmName(ISL.find(i => i.o.name === 'Zoutmond') || e) + (e.o.name === 'Zoutmond' ? '' : ', in a letter') + '</b>“' + (lineFrom('light.' + n, {}, 0) || '') + '”</div>';
  box.append(h);
  if (S) {
    const need = S.cost - LOG.light.paid,
      piece = Math.ceil(((blPart() + 1) * S.cost) / 4) - LOG.light.paid,
      L = [...new Set([Math.min(25, need), piece, Math.min(Math.max(LOG.coins, piece), need)])].filter(q => q > 0);
    for (const q of L.sort((a, b) => a - b)) {
      const b = document.createElement('button');
      b.className = 'big';
      b.textContent = (q === need ? 'Pay the last ' + q : q === piece ? 'Pay ' + q : 'Put ' + q + ' coins in the box') + (q === piece ? ' · ' + BL_PIECES[n][blPart()] : q === need ? ' coins' : '');
      // (one dark button: the next quarter. The others are quieter; and a long label goes on a second line)
      if (q !== piece && L.includes(piece)) b.classList.add('sec');
      b.style.whiteSpace = 'normal';
      b.style.height = 'auto';
      b.disabled = LOG.coins < q;
      b.onclick = () => blGive(e, q);
      box.append(b);
    }
  }
  if (S) {
    // a standing order: a fifth of whatever you earn goes home by itself
    const t = document.createElement('button');
    t.className = 'big sec' + (LOG.light.fifth ? ' on' : '');
    t.style.whiteSpace = 'normal';
    t.style.height = 'auto';
    t.textContent = LOG.light.fifth ? (LOG.light.fifth === 2 ? 'Half' : 'A fifth') + ' of what you earn goes to the light · stop that' : 'Send a fifth of everything you earn';
    t.onclick = () => {
      LOG.light.fifth = LOG.light.fifth ? 0 : 1;
      saveLog();
      ping(700);
      blPanel(e);
    };
    box.append(t);
  }
  const list = document.createElement('div');
  list.innerHTML = BL_STEPS.map(
      (q, i) =>
        '<div class="tr"><span><b>' + (i < n ? '✓ ' : '') + q.name + '</b><br><span class="sub">' + q.gives + '</span></span><i>' + (i < n ? '' : q.cost + 'c') + '</i></div>' +
        (i === n ? '<div class="cbar"><i style="width:' + Math.round((100 * LOG.light.paid) / q.cost) + '%"></i></div>' : '')
    ).join('');
  box.append(list);
  $('pnl').style.display = 'flex';
}
function blGive(e, q) {
  coins(-q);
  LOG.light.paid += q;
  ping(700);
  const S = BL_STEPS[blStep()],
    was = Math.floor((4 * (LOG.light.paid - q)) / S.cost),
    now = Math.floor((4 * LOG.light.paid) / S.cost);
  if (LOG.light.paid < S.cost) {
    saveLog();
    blPanel(e);
    if (now > was) say('', again('lightpiece', 'Word goes round the quay:') + ' ' + BL_PIECES[blStep()][now - 1] + ', paid for.');
    return;
  }
  LOG.light.paid -= S.cost;
  LOG.light.step = blStep() + 1;
  saveLog();
  const n = blStep();
  blBuild();
  if (e.o.name !== 'Zoutmond') {
    // (far from home: a letter, and it stands there when you come back)
    musicLift(1.4);
    blPanel(e);
    say('A letter from Zoutmond', (LINES.sec['light.done.' + n] || []).join(' '));
    return;
  }
  $('pnl').style.display = 'none';
  // show it: once round the rock, and what he says
  const x = BL.g.position.x,
    z = BL.g.position.z,
    a = Math.atan2(B.x - x, B.z - z),
    last = n >= BL_STEPS.length,
    L = LINES.sec['light.done.' + n] || [];
  if (last) WX.tod = 0.83;
  cutPlay(
    [
      { cut: 'fade', grade: last ? 'dark' : 'gold', lens: [40, 30], shake: 0.08, hush: 0.4, min: 5.5, from: cutOrbit(x, z, 62, 7, a - 0.5, a + 0.2), look: () => [x, 13, z], lines: L.slice(0, 1), on: () => musicLift(1.6) },
      ...(L[1] ? [{ grade: last ? 'dark' : 'gold', lens: [30, 44], shake: 0.08, hush: last ? 0.8 : 0.4, min: 5.5, from: cutOrbit(x, z, last ? 48 : 40, last ? 30 : 4, a + 0.4, a + 1.0), look: () => [x, last ? 24 : 16, z], lines: L.slice(1), on: () => last && setTimeout(() => pipSong({ v: 0.05, phrases: 2, step: 0.34, pan: 0.3 }), 900) }] : [])
    ],
    () => openHarbour(e)
  );
}
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['The old light: next step', () => blStep() < 5 && LOG.light.step++]);

// ---------- its place in the ending: what they see when they come home (play/ending.js, credits) ----------
function blHome() {
  const p = blPlace(),
    n = blStep(),
    L = LINES.sec['light.home.' + (n >= 5 ? 3 : n >= 3 ? 2 : n ? 1 : 0)] || [];
  if (!p || !L.length) return [];
  const a = Math.atan2(B.x - p.x, B.z - p.z),
    top = n >= 3 ? 26 : n >= 2 ? 20 : n ? 9 : 4;
  const out = [
    { grade: 'gold', lens: [34, 26], shake: 0.08, hush: 0.5, min: 7, from: cutOrbit(p.x, p.z, 58, 5, a - 0.35, a + 0.15), look: () => [p.x, top * 0.62, p.z], lines: L.slice(0, 1) }
  ];
  if (L[1]) out.push({ grade: 'gold', lens: [40, 30], shake: 0.06, hush: 0.6, min: 7, from: cutOrbit(p.x, p.z, 34, top + 6, a + 0.4, a + 1.1), look: () => [p.x, top, p.z], lines: L.slice(1, 2), on: () => n >= 4 && toll(0.22, 0.1) });
  return out;
}
