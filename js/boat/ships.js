// =====================================================================
//  SHIPS AND SAILS: what the shipwright in the big harbours sells (once the second sea is open).
//   ships: a different hull colour and how she sails (speed, hold); the pirate sloop carries cannons
//   sails: new canvas in a new colour; the racing sail is also a touch faster
//  Bought ones stay yours: swap between them at any shipwright for free.
//  To add a ship or a sail: one line in SHIPS or SAILS.
// =====================================================================
saveDefaults({ ship: { owned: ['sloop'], boat: 'sloop', sails: ['plain'], sail: 'plain' } });
const SHIPS = [
  {
    id: 'sloop',
    name: 'Your old sloop',
    price: 0,
    rank: 0,
    speed: 1.0,
    hold: 0,
    hull: '#f1e6cc',
    stripe: '#b8402b',
    bottom: '#3f2a26',
    note: 'Honest and forgiving.'
  },
  {
    id: 'cutter',
    name: 'A fast cutter',
    price: 450,
    rank: 1,
    speed: 1.12,
    hold: 0,
    hull: '#e9eef0',
    stripe: '#2f5f8a',
    bottom: '#24303a',
    note: 'Points higher, runs faster.'
  },
  {
    id: 'trader',
    name: 'A broad trader',
    price: 400,
    rank: 1,
    speed: 0.95,
    hold: 8,
    hull: '#c9a070',
    stripe: '#5f7f5a',
    bottom: '#3a2a20',
    note: 'Slow, but her hold swallows cargo.'
  },
  {
    id: 'pirate',
    name: 'A pirate sloop',
    price: 700,
    rank: 2,
    speed: 1.06,
    hold: 4,
    hull: '#2a2628',
    stripe: '#8a2a22',
    bottom: '#141214',
    cannons: true,
    note: 'Black hull, four cannons. Pirates think twice.'
  }
];
const SAILS = [
  { id: 'plain', name: 'Cream canvas', price: 0, color: '#f6eedb' },
  { id: 'tan', name: 'Tanbark sails', price: 60, color: '#b8703a' },
  { id: 'red', name: 'Red sails', price: 70, color: '#c0392b' },
  { id: 'night', name: 'Night-blue sails', price: 120, color: '#2a3a5a' },
  { id: 'black', name: 'Black sails', price: 150, color: '#2a2628' },
  { id: 'racing', name: 'Racing sails (a little faster)', price: 220, color: '#fbfaf6', speed: 1.05 },
  {
    // the one late thing: what there is to want once everything else is bought
    id: 'moon',
    name: 'The Moonraker',
    note: 'Woven in the Sleeping Sea. At night she shines, and the wind likes her best of all.',
    price: 1400,
    rank: 4,
    color: '#dfe7f4',
    speed: 1.09,
    glow: true
  },
  {
    id: 'seaman',
    name: 'The Seaman\u2019s cut (earned, a little faster)',
    price: 0,
    color: '#e9dfc4',
    speed: 1.04,
    earned: true
  }
];
const shipNow = () => SHIPS.find(s => s.id === LOG.ship.boat) || SHIPS[0],
  sailNow = () => SAILS.find(s => s.id === LOG.ship.sail) || SAILS[0];
const shipSpeedK = () =>
  shipNow().speed * (sailNow().speed || 1) * (typeof boatSpeedK === 'function' ? boatSpeedK() : 1);
// ---------- dressing the boat ----------
const SHIPX = { guns: null };
// the jolly roger: a skull and crossbones on a black flag. Only the pirates fly it, never you (whatever you sail)
let _jolly = null;
function jollyRoger() {
  if (!_jolly) {
    const cv = document.createElement('canvas');
    cv.width = 96;
    cv.height = 64;
    const x = cv.getContext('2d');
    x.fillStyle = '#141214';
    x.fillRect(0, 0, 96, 64);
    x.fillStyle = '#f4f1ea';
    x.beginPath();
    x.arc(48, 26, 13, 0, Math.PI * 2);
    x.fill();
    x.fillRect(40, 34, 16, 8);
    x.fillStyle = '#141214';
    x.beginPath();
    x.arc(43, 25, 4, 0, Math.PI * 2);
    x.arc(53, 25, 4, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = '#f4f1ea';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(26, 46);
    x.lineTo(70, 58);
    x.moveTo(70, 46);
    x.lineTo(26, 58);
    x.stroke();
    _jolly = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide });
  }
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), _jolly);
  f.geometry.rotateY(Math.PI / 2).translate(0, 0, 0.78);
  f.userData.noPoly = true;
  return f;
}
function shipApply() {
  const S = shipNow(),
    C = sailNow();
  D.boat.hull = S.hull;
  D.boat.stripe = S.stripe;
  D.boat.bottom = S.bottom;
  D.boat.sail = C.color;
  if (B.paint) B.paint();
  if (!SHIPX.guns) {
    const g = new THREE.Group(),
      iron = toon(0x1c1a1c),
      wood = toon(0x5a3a24);
    for (const sd of [-1, 1])
      for (const zz of [-0.6, 0.5]) {
        const c = new THREE.Group();
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.75, 7), iron);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.x = sd * 0.25;
        c.add(barrel);
        const cart = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.3), wood);
        cart.position.y = -0.1;
        c.add(cart);
        c.position.set(sd * 0.72, 1.0, zz);
        g.add(c);
      }
    boat.add(g);
    SHIPX.guns = g;
  }
  SHIPX.guns.visible = !!S.cannons;
  if (typeof holdMaxSet === 'function') holdMaxSet();
}
{
  const _h = holdMaxSet;
  holdMaxSet = function () {
    _h();
    HOLD_MAX += shipNow().hold;
    coinUI();
  };
}
setTimeout(shipApply, 0);
// the Moonraker: moonlight in the cloth, and a few sparks that stay behind on the water
// (called every frame from boat/hull.js, which loads after the list of ticks exists)
function moonTick() {
  const on = !!sailNow().glow && DARK > 0.25 && !(typeof END !== 'undefined' && END.wren);
  if (on && !SHIPX.moon) {
    SHIPX.moon = [0, 1, 2, 3, 4].map(k => {
      const m = gdGlow(k ? 0xcfe0ff : 0xb9ceff, k ? 0.55 : 10);
      (k ? scene : boat).add(m);
      if (!k) m.position.set(0, 3.6, 0.3);
      return m;
    });
  }
  if (!SHIPX.moon) return;
  SHIPX.moon.forEach((m, k) => {
    m.visible = on && (!k || B.speed > 1.5);
    if (!m.visible) return;
    if (!k) m.material.opacity = 0.3 * smooth(0.25, 0.7, DARK);
    else {
      const u = (time * 0.35 + k * 0.25) % 1,
        d = 3 + 16 * u,
        x = B.x + Math.sin(B.h) * d + Math.cos(B.h) * Math.sin(k * 9 + time * 0.3) * 1.4,
        z = B.z + Math.cos(B.h) * d - Math.sin(B.h) * Math.sin(k * 9 + time * 0.3) * 1.4;
      m.position.set(x, seaY(x, z) + 0.25, z);
      m.material.opacity = 0.8 * (1 - u) * smooth(0.25, 0.7, DARK);
    }
  });
}
// ---------- at the shipwright ----------
SHOP_SECTIONS.push(function (e, box, redo) {
  if (!(shipwrightOpen() && e.o.main)) return;
  const rk = LOG.rank || 0;
  const head = t => {
    const d = document.createElement('div');
    d.className = 'th';
    d.textContent = t;
    box.append(d);
  };
  const row = (label, price, btn, fn, dis) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + label + '</span><i>' + price + '</i>';
    const b = document.createElement('button');
    b.textContent = btn;
    b.disabled = !!dis;
    b.onclick = () => {
      fn();
      ping(700);
      shipApply();
      saveLog();
      redo();
    };
    r.append(b);
    box.append(r);
  };
  head('Ships · swap between yours for free');
  for (const S of SHIPS) {
    const own = LOG.ship.owned.includes(S.id),
      on = LOG.ship.boat === S.id,
      locked = rk < S.rank;
    row(
      '<b>' +
        S.name +
        '</b><br><span class="sub">' +
        S.note +
        (locked ? ' · once ' + SEA_NAME[SEA_ORDER[S.rank]] + ' is on your chart' : '') +
        '</span>',
      own ? '' : S.price + 'c',
      on ? 'Sailing' : own ? 'Use' : 'Buy',
      () => {
        if (!own) {
          coins(-S.price);
          LOG.ship.owned.push(S.id);
          say('', lineFrom('shipwright.done') || 'She is yours.');
        }
        LOG.ship.boat = S.id;
      },
      on || (!own && (locked || LOG.coins < S.price))
    );
  }
  head('Sails');
  for (const S of SAILS) {
    const own = LOG.ship.sails.includes(S.id),
      on = LOG.ship.sail === S.id;
    if (S.earned && !own) continue;
    row(
      '<span style="display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #6a4a2a;vertical-align:middle;background:' +
        S.color +
        '"></span> ' +
        S.name +
        (S.note ? '<br><span class="sub">' + S.note + (LOG.open - 1 < (S.rank || 0) ? ' · once ' + SEA_NAME[SEA_ORDER[S.rank]] + ' is on your chart' : '') + '</span>' : ''),
      own ? '' : S.price + 'c',
      on ? 'Up' : own ? 'Use' : 'Buy',
      () => {
        if (!own) {
          coins(-S.price);
          LOG.ship.sails.push(S.id);
        }
        LOG.ship.sail = S.id;
      },
      on || (!own && (LOG.coins < S.price || LOG.open - 1 < (S.rank || 0)))
    );
  }
});
// ---------- cannons: fight the pirates back ----------
const GUN = { cd: 0, balls: [], m: null };
{
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bFire';
  b.innerHTML = 'Fire!';
  document.body.append(b);
  b.onclick = () => gunFire();
}
function gunTarget() {
  const E = ENC.cur;
  return E && E.k === 'pirates' && E.ship ? E : null;
}
function gunFire() {
  const E = gunTarget();
  if (!E || GUN.cd > 0 || !shipNow().cannons) return;
  GUN.cd = 2.6;
  const ang = Math.atan2(-(E.x - B.x), -(E.z - B.z)),
    rel = wrapA(ang - B.h),
    broad = Math.abs(Math.abs(rel) - Math.PI / 2) < 0.75,
    sd = rel > 0 ? 1 : -1,
    gap = Math.hypot(E.x - B.x, E.z - B.z);
  const sx = B.x + Math.cos(B.h) * sd * -1.2,
    sz = B.z - Math.sin(B.h) * sd * -1.2;
  thud(0.9);
  SHAKE = Math.max(SHAKE, 0.35);
  splash(sx, sz, 0.5);
  const hit = broad && gap < 130 && Math.random() < (gap < 70 ? 0.85 : 0.6),
    miss = hit ? 0 : 6 + Math.random() * 10,
    tx = E.x + (Math.random() - 0.5) * miss,
    tz = E.z + (Math.random() - 0.5) * miss;
  if (!GUN.m) GUN.m = new THREE.MeshBasicMaterial({ color: 0x1c1a1c });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), GUN.m);
  scene.add(m);
  GUN.balls.push({ m, sx, sz, tx, tz, t: 0, T: 0.5 + gap / 160, hit, E });
  if (!broad) hint('turn side-on to aim: cannons fire to the side');
}
function gunTick(dt) {
  GUN.cd -= dt;
  const E = gunTarget(),
    b = $('bFire'),
    can = !!E && shipNow().cannons && Math.hypot(E.x - B.x, E.z - B.z) < 160;
  b.style.display = can ? 'flex' : 'none';
  b.style.opacity = GUN.cd > 0 ? 0.5 : 1;
  for (let i = GUN.balls.length - 1; i >= 0; i--) {
    const q = GUN.balls[i];
    q.t += dt;
    const k = Math.min(1, q.t / q.T),
      x = q.sx + (q.tx - q.sx) * k,
      z = q.sz + (q.tz - q.sz) * k;
    q.m.position.set(x, seaY(x, z) + 1.5 + Math.sin(k * Math.PI) * (4 + q.T * 4), z);
    if (k >= 1) {
      scene.remove(q.m);
      q.m.geometry.dispose();
      GUN.balls.splice(i, 1);
      splash(q.tx, q.tz, q.hit ? 2.2 : 1);
      if (q.hit && ENC.cur === q.E) {
        q.E.phits = (q.E.phits || 0) + 1;
        thud(0.6);
        hint('a hit! ' + q.E.phits + ' of 3');
        if (q.E.phits >= 3) {
          const loot = ['spice', 'tea', 'cloth', 'old coins'],
            g = loot[Math.floor(Math.random() * loot.length)],
            n = Math.min(3, Math.max(0, HOLD_MAX - holdN()));
          if (n) holdAdd(g, n);
          LOG.stats.sunk = (LOG.stats.sunk || 0) + 1;
          encEnd(
            true,
            'Her mast comes down and she strikes her colours. You take what she carried' +
              (n ? ': ' + n + ' ' + g : '') +
              '.',
            [70, 'beat the pirates']
          );
        }
      }
    }
  }
}
// pirates are wary of a ship with guns: they stand off longer before closing in
