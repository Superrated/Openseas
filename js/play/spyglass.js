// =====================================================================
//  THE SPYGLASS: tap it to look through (the view closes in), drag to aim as usual, tap Snap.
//  The first picture of each thing goes into the logbook's album, with a few coins for it.
//  What can be pictured: SPY_SUBJECTS below (islands, whales, the kraken, pirates, cogs, wisps, spouts, rainbows ...).
//  To add one: a line in spySubjects() returning [id, name, position, how far away it can be].
// =====================================================================
saveDefaults({ photos: {} });
const SPY = { on: false, k: 0, flashT: 0 };
{
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bSpy';
  b.innerHTML = ik('spy');
  b.title = 'Spyglass';
  document.body.append(b);
  b.onclick = () => spyToggle();
  const s = document.createElement('button');
  s.className = 'rb';
  s.id = 'bSnap';
  s.textContent = 'Snap';
  document.body.append(s);
  s.onclick = () => spySnap();
  const o = document.createElement('div');
  o.id = 'spyO';
  document.body.append(o);
  const f = document.createElement('div');
  f.id = 'spyF';
  document.body.append(f);
}
function spyToggle(on) {
  SPY.on = on === undefined ? !SPY.on : on;
  $('spyO').classList.toggle('on', SPY.on);
  $('bSnap').style.display = SPY.on ? 'flex' : 'none';
  $('bSpy').classList.toggle('on', SPY.on);
  document.body.classList.toggle('spyOn', SPY.on);
  if (SPY.on) hint('drag to aim · Snap when something is in the circle');
}
const _spV = new THREE.Vector3();
function spySubjects() {
  const L = [],
    add = (id, name, x, y, z, maxD) => L.push([id, name, x, y, z, maxD]);
  if (typeof WH !== 'undefined' && WH.g && WH.g.visible)
    add('whale', 'A whale', WH.g.position.x, WH.g.position.y + 1, WH.g.position.z, 450);
  if (typeof DOL !== 'undefined' && DOL.k > 0.4 && DOL.list && DOL.list[0] && DOL.list[0].g)
    add(
      'dolphins',
      'Dolphins at the bow',
      DOL.list[0].g.position.x,
      DOL.list[0].g.position.y,
      DOL.list[0].g.position.z,
      120
    );
  const E = ENC.cur;
  if (E) {
    if (E.k === 'kraken' && E.head && E.head.visible)
      add('kraken', 'The kraken', E.head.position.x, E.head.position.y + 3, E.head.position.z, 300);
    if (E.k === 'pirates' && E.ship) add('pirates', 'A pirate ship', E.x, 4, E.z, 500);
    if (E.k === 'whirl' && E.x !== undefined) add('whirl', 'A whirlpool', E.x, 0, E.z, 400);
  }
  if (typeof COG !== 'undefined' && COG.on) add('cog', 'A trading cog, ' + COG.name, COG.x, 5, COG.z, 500);
  if (typeof WISP !== 'undefined' && WISP.on && WISP.list[WISP.i])
    add('wisps', 'The wisp lights', WISP.list[WISP.i].x, 2, WISP.list[WISP.i].z, 220);
  if (typeof SPOUT !== 'undefined' && SPOUT.m && SPOUT.m.visible)
    add('spout', 'A waterspout', SPOUT.x, 50, SPOUT.z, 1400);
  if (typeof RBW !== 'undefined' && RBW.k > 0.4)
    add('rainbow', 'A rainbow', RBW.m.position.x, RBW.m.position.y + 400, RBW.m.position.z, 5000);
  if (typeof SIGHT !== 'undefined' && SIGHT.cur)
    add(
      SIGHT.cur.kind,
      SIGHT.cur.kind === 'shoal' ? 'A boiling shoal' : 'A lone fisher',
      SIGHT.cur.x,
      1,
      SIGHT.cur.z,
      300
    );
  if (DREAD.wave) add('wave', 'The great wave', DREAD.wave.m.position.x, 8, DREAD.wave.m.position.z, 300);
  if (DREAD.reveal)
    add('ghost', 'Something in the lightning', DREAD.reveal.g.position.x, 10, DREAD.reveal.g.position.z, 400);
  for (const it of AMB.cells.values()) {
    if (!it) continue;
    if (it.kind === 'spire') add('spire', 'A drowned spire', it.x, 8, it.z, 350);
    else if (it.kind === 'berg') add('berg', 'An iceberg', it.x, 4, it.z, 400);
    else if (it.kind === 'vent') add('vent', 'A glowing vent', it.x, 1, it.z, 200);
  }
  for (const e of isles()) {
    if (e.o.land === false || !e.o.name) continue;
    add('isl:' + e.o.name, e.o.name, e.o.x, 3, e.o.z, e.o.r + 900);
  }
  return L;
}
function spyFind() {
  let best = null,
    bs = 1e9;
  for (const q of spySubjects()) {
    const d = Math.hypot(q[2] - camera.position.x, q[4] - camera.position.z);
    if (d > q[5]) continue;
    _spV.set(q[2], q[3], q[4]).project(camera);
    if (_spV.z > 1 || Math.abs(_spV.x) > 0.6 || Math.abs(_spV.y) > 0.75) continue;
    const sc = Math.hypot(_spV.x, _spV.y) + (q[0].startsWith('isl:') ? 0.35 : 0);
    if (sc < bs) {
      bs = sc;
      best = q;
    }
  }
  return best;
}
function spySnap() {
  if (!SPY.on) return;
  const q = spyFind();
  renderer.render(scene, camera);
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 120;
  const x = c.getContext('2d'),
    src = renderer.domElement,
    s = Math.min(src.width, src.height) * 0.62;
  x.drawImage(src, (src.width - (s * 4) / 3) / 2, (src.height - s) / 2, (s * 4) / 3, s, 0, 0, 160, 120);
  SPY.flashT = 0.25;
  $('spyF').style.opacity = 0.85;
  ping(1500);
  setTimeout(() => ping(1200), 60);
  if (!q) {
    hint('nothing in the circle worth a picture');
    return;
  }
  const P = LOG.photos;
  if (P[q[0]]) {
    hint('you already have ' + q[1].toLowerCase() + ' in the album');
    return;
  }
  P[q[0]] = { name: q[1], img: c.toDataURL('image/jpeg', 0.6), day: (LOG.food && LOG.food.day) || 0 };
  saveLog();
  const pay = q[0].startsWith('isl:') ? 8 : 25;
  coins(pay, 'a picture for the album: ' + q[1]);
  if (B.hero) B.hero.p.smile = 2;
}
function spyTick(dt) {
  SPY.k += ((SPY.on ? 1 : 0) - SPY.k) * Math.min(1, dt * 5);
  if (SPY.flashT > 0) {
    SPY.flashT -= dt;
    if (SPY.flashT <= 0) $('spyF').style.opacity = 0;
  }
  if (SPY.on && chartOpen) spyToggle(false);
  boat.visible = SPY.k < 0.5; // through the glass you see past your own canvas
  $('bSpy').style.display = 'flex';
}
