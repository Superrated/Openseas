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
function blBuild() {
  const p = blPlace(),
    n = blStep();
  if (!p || (BL.g && BL.built === n)) return;
  if (BL.g) scene.remove(BL.g);
  const g = new THREE.Group(),
    white = hex('#efeae0'),
    blue = hex('#2f5f8a'),
    wood = hex('#7a5a3a'),
    dark = hex('#2b2b2b'),
    old = hex('#a59f92');
  g.add(
    seaMesh(G => {
      G.frustum(0, -5, 0, 15, 10.5, 6.6, 8, hex('#7c7a74'));
      G.frustum(0, 1.5, 0, 10.5, 8, 1.7, 8, hex('#69665f'));
      G.box(8.5, -0.4, 4, 5, 2.8, 4, hex('#5f5d58'), 0.6);
      G.box(-8, -0.2, -6, 4, 2.4, 3.4, hex('#5f5d58'), 1.1);
      if (n < 1) {
        // what is left of it
        G.frustum(0, 2.8, 0, 3.4, 3.1, 3.4, 10, old);
        G.box(1.6, 5.9, 0.6, 2.2, 2.6, 1.4, old, 0.4);
        G.box(-4.6, 3.1, 2.4, 2.2, 1.3, 1.6, old, 0.8);
        G.box(4.2, 3, -3.2, 1.8, 1.1, 2.2, old, 0.2);
        G.box(-2.2, 2.9, -5, 1.4, 0.9, 1.4, old, 1.3);
        return;
      }
      // step 1: a jetty, a clean foot, scaffolding
      G.box(0, 0.7, 11.5, 2.6, 0.3, 9, wood, 0);
      for (const x of [-1.1, 1.1]) for (const z of [9, 12.4, 15.4]) G.box(x, -2.8, z, 0.24, 3.6, 0.24, wood, 0);
      G.frustum(0, 2.8, 0, 3.7, 3.4, 4, 12, white);
      if (n === 1) {
        for (const a of [0, 1, 2, 3]) G.box(Math.cos(a * 1.571 + 0.78) * 4.8, 2.9, Math.sin(a * 1.571 + 0.78) * 4.8, 0.2, 7.4, 0.2, wood, 0);
        for (const y of [5.4, 8.6]) for (const a of [0, 1.571]) for (const s of [-1, 1]) G.box(a ? 0 : s * 3.4, y, a ? s * 3.4 : 0, a ? 7 : 0.2, 0.2, a ? 0.2 : 7, wood, 0);
        G.box(5, 3.2, 3.4, 2, 0.9, 1.4, old, 0.3);
        return;
      }
      // step 2: the tower, white and blue
      G.frustum(0, 6.8, 0, 3.4, 2.3, 17, 12, white);
      G.frustum(0, 10.4, 0, 3.2, 3.02, 2.6, 12, blue);
      G.frustum(0, 17, 0, 2.78, 2.62, 2.6, 12, blue);
      G.box(0, 3.1, 3.5, 1.3, 2.4, 0.5, wood, 0);
      for (const [y, r] of [[9, 3.35], [15.4, 2.9], [21, 2.6]]) G.box(0, y, r, 0.7, 1.1, 0.3, dark, 0);
      G.frustum(0, 23.8, 0, 3.1, 3.1, 0.5, 12, dark);
      if (n < 3) return;
      // step 3: the lantern room
      for (let a = 0; a < 12; a++) G.box(Math.cos(a * 0.5236) * 2.9, 24.8, Math.sin(a * 0.5236) * 2.9, 0.1, 1.1, 0.1, dark, 0);
      G.frustum(0, 27.4, 0, 2.5, 0.25, 2, 12, blue);
      G.frustum(0, 29.3, 0, 0.1, 0.06, 1.6, 5, dark);
      if (n < 4) return;
      // step 4: the keeper's house, and the bell in its frame
      G.box(5.8, 2.8, -2.4, 4.6, 3, 4, hex('#d8cfbf'), 0);
      G.box(5.8, 5.8, -2.4, 5.2, 0.9, 4.6, hex('#8a3a2a'), 0);
      G.box(5.8, 6.7, -2.4, 3.4, 0.7, 4.4, hex('#8a3a2a'), 0);
      G.box(7.3, 6.6, -3.4, 0.7, 1.8, 0.7, old, 0);
      for (const x of [-6.9, -4.7]) G.box(x, 2.9, 2.6, 0.22, 3.4, 0.22, wood, 0);
      G.box(-5.8, 6.1, 2.6, 2.6, 0.24, 0.3, wood, 0);
      G.frustum(-5.8, 4.7, 2.6, 0.75, 0.4, 1.1, 9, hex('#d9a640'));
      if (n < 5) return;
      // step 5: a garden in the lee, and a wren for a weathervane
      for (const [x, z, c] of [[3.4, 5.6, '#5f8a4a'], [4.8, 4.6, '#6f9a5a'], [2.2, 6.6, '#c0392b'], [5.8, 3.4, '#e3b840'], [4, 6.4, '#e9e1cc']]) G.box(x, 3.0, z, 0.9, 0.7, 0.9, hex(c), x);
      G.box(0, 31, 0, 0.12, 0.5, 1.5, hex('#d9a640'), 0);
      G.box(0, 31.35, 0.75, 0.16, 0.5, 0.42, hex('#d9a640'), 0);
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
  BL.g = g;
  BL.built = n;
}
SEA_TICKS.push(dt => {
  if (!ISL.length) return;
  if (!BL.g || BL.built !== blStep()) blBuild();
  if (!BL.g) return;
  const x = BL.g.position.x,
    z = BL.g.position.z,
    d = Math.hypot(x - B.x, z - B.z);
  BL.g.visible = d < 4200;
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
// ---------- at the harbour ----------
hbAddRows(44, e => {
  if (e.o.name !== 'Zoutmond') return null;
  const n = blStep(),
    S = BL_STEPS[n];
  return hbRow('&#128367;', 'The old light', S ? (n ? n + ' of 5 built · ' : 'dark for twenty years · ') + LOG.light.paid + ' of ' + S.cost + ' coins' : 'burning, every night', () => blPanel(e));
});
function blPanel(e) {
  const box = $('pnlB'),
    n = blStep(),
    S = BL_STEPS[n];
  box.innerHTML = '';
  box.append(hbBack(e));
  const h = document.createElement('div');
  h.innerHTML =
    '<h3>The old light</h3><p class="sub">Purse <b>' + LOG.coins + '</b> coins</p><div class="hmSay"><b>' + hmName(e) + '</b>“' + (lineFrom('light.' + n, {}, 0) || '') + '”</div>';
  box.append(h);
  if (S) {
    const need = S.cost - LOG.light.paid,
      L = [...new Set([Math.min(50, need), Math.min(250, need), Math.min(LOG.coins, need)])].filter(q => q > 0);
    for (const q of L.sort((a, b) => a - b)) {
      const b = document.createElement('button');
      b.className = 'big';
      b.textContent = q === need ? 'Put in the last ' + q + ' coins' : 'Put ' + q + ' coins in the box';
      b.disabled = LOG.coins < q;
      b.onclick = () => blGive(e, q);
      box.append(b);
    }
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
  const S = BL_STEPS[blStep()];
  if (LOG.light.paid < S.cost) {
    saveLog();
    return blPanel(e);
  }
  LOG.light.paid -= S.cost;
  LOG.light.step = blStep() + 1;
  saveLog();
  const n = blStep();
  blBuild();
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
