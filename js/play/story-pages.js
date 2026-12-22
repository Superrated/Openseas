// =====================================================================
//  MAKING THE STORY HARD TO MISS
//   - story pages: the big beats (the old tales, Pip's drawings) get a page of their own. The world waits
//     while you read it; tap to go on.
//   - "added to your logbook": something new for the Story tab makes the coins glow, and the logbook
//     opens on the Story tab until you've looked.
//   - every first crossing into a new sea has one planned moment, halfway (lines: [cross.<sea>]):
//       witch  Admiral Vane's grey sail (a short cut scene)     drown  a wake with no boat (a cut scene)
//       murk   a bottle with Pip's drawing                      ember  a little boat just like yours
//       sleep  someone humming                                  frost  a grey sail against the ice
//   - Bertel's book: back at Zoutmond once a second sea is open, a cut scene on the quay, then the book.
//   - the harbourmasters stand on the quay when you tie up, each with their habit (pipe, cat, stick...).
// =====================================================================
saveDefaults({ story: { xc: {}, seen: 0, bookCut: 0 } });

// ---------- story pages ----------
const SPG = { on: false, q: [] };
{
  const d = document.createElement('div');
  d.id = 'spg';
  d.innerHTML = '<div class="pg"></div><div class="go">tap to go on</div>';
  document.body.append(d);
  const st = document.createElement('style');
  st.textContent =
    '#spg{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(6,10,16,.62);opacity:0;transition:opacity .5s}' +
    '#spg.on{display:flex}#spg.show{opacity:1}' +
    '#spg .pg{max-width:min(84vw,420px);background:#f6efe0;color:#2a2620;border-radius:6px;padding:22px 22px 18px;box-shadow:0 8px 30px rgba(0,0,0,.5);font-size:17px;line-height:1.5;text-align:center}' +
    '#spg .pg b{display:block;font-family:var(--fsc,serif);letter-spacing:.1em;font-size:12px;text-transform:uppercase;opacity:.6;margin-bottom:10px}' +
    '#spg .pg i{font-family:Georgia,serif}#spg .pg svg{display:block;margin:6px auto 10px}' +
    '#spg .go{margin-top:14px;color:rgba(246,239,224,.75);font-size:12px;letter-spacing:.14em;text-transform:uppercase}' +
    '#coin.storyNew{animation:storyGlow 1.6s ease-in-out infinite}' +
    '@keyframes storyGlow{0%,100%{filter:drop-shadow(0 0 0 rgba(255,217,138,0))}50%{filter:drop-shadow(0 0 9px rgba(255,217,138,1))}}';
  document.head.append(st);
  d.onclick = () => spgNext();
}
function storyPage(html) {
  SPG.q.push(html);
  if (!SPG.on) spgNext();
}
function spgNext() {
  const el = $('spg');
  const h = SPG.q.shift();
  if (!h) {
    el.classList.remove('show');
    setTimeout(() => {
      if (!SPG.on) el.classList.remove('on');
    }, 500);
    SPG.on = false;
    return;
  }
  SPG.on = true;
  el.querySelector('.pg').innerHTML = h;
  el.classList.add('on');
  void el.offsetWidth;
  el.classList.add('show');
  SPG.t0 = performance.now();
  if (typeof ping === 'function') ping(620);
}
// (a page that comes while you're busy steering through a cut scene waits for it to end)
// the old tales: a page each, not a card that slips away
storyTale = function (key) {
  if (LOG.story.end && key !== 'wind') return;
  const t = lineFrom('tale.' + key, {}, 0);
  if (!t) return;
  storyPage('<b>The teller’s tale</b><i>' + t + '</i>');
};

// ---------- "added to your logbook" ----------
const storyCount = () =>
  ((LOG.story.found && LOG.story.found.length) | 0) +
  Object.keys(LOG.story.draw || {}).length +
  Object.keys(LOG.story.chart || {}).length;
let _stSeen = null;
SEA_TICKS.push(() => {
  const n = storyCount();
  if (_stSeen === null) {
    _stSeen = n;
    if (!LOG.story.seen) LOG.story.seen = n; // (old saves: everything so far counts as read)
  }
  if (n > _stSeen) {
    _stSeen = n;
    setTimeout(() => seaPop('Added to your logbook · Story', 'gold'), 1500);
  }
  const glow = n > (LOG.story.seen | 0);
  if (coinEl.classList.contains('storyNew') !== glow) coinEl.classList.toggle('storyNew', glow);
});
{
  const _ol = openLogbook;
  openLogbook = function (tab) {
    if (!tab && storyCount() > (LOG.story.seen | 0)) tab = 'story';
    if (tab === 'story') {
      LOG.story.seen = storyCount();
      saveLogSoon();
    }
    return _ol.call(this, tab);
  };
}

// ---------- one planned moment on each first crossing ----------
const XC_LINES = s => {
  const L = (LINES.sec['cross.' + s] || []).slice();
  return L.length ? L : null;
};
function xcVane(C) {
  // Vane's flagship comes up abeam; the Witch Waters' own dusk sighting is then already done
  const V = LOG.story.vane;
  V.witch = 1;
  const a = B.h + Math.PI / 2;
  const sx = B.x - Math.sin(a) * 360,
    sz = B.z - Math.cos(a) * 360;
  STORY.ship = { m: storyFlagship(), x: sx, z: sz, h: B.h, t: 0 };
  const L = XC_LINES('witch');
  const bx = B.x,
    bz = B.z;
  cutPlay([
    { from: cutAt(bx + Math.sin(B.h) * 14, bz + Math.cos(B.h) * 14, 4), to: cutAt(bx + Math.sin(B.h) * 10, bz + Math.cos(B.h) * 10, 3), look: () => [STORY.ship.x, 6, STORY.ship.z], lines: L.slice(0, 2) },
    { from: () => [STORY.ship.x + Math.sin(a) * 60, 5, STORY.ship.z + Math.cos(a) * 60], to: () => [STORY.ship.x + Math.sin(a) * 40, 4, STORY.ship.z + Math.cos(a) * 40], look: () => [STORY.ship.x, 7, STORY.ship.z], lines: L.slice(2) }
  ]);
}
function xcWake() {
  const _s = say;
  say = () => {};
  let ok = false;
  try {
    ok = echoWake();
  } finally {
    say = _s;
  }
  if (!ok) return say('', XC_LINES('drown').join(' '));
  ECHO.cd = Math.max(ECHO.cd, 200);
  const W = ECHO.wake;
  W.t = 0;
  cutPlay([
    { from: cutAt(B.x, B.z, 9), to: cutAt(B.x + Math.sin(B.h) * 8, B.z + Math.cos(B.h) * 8, 12), look: () => [W.x, 0, W.z], lines: XC_LINES('drown') }
  ]);
}
function xcBottle(s) {
  for (let k = 0; k < 8; k++) {
    const a = B.h + (Math.random() - 0.5) * 0.8,
      r = 55 + Math.random() * 20,
      x = B.x - Math.sin(a) * r,
      z = B.z - Math.cos(a) * r;
    if (groundH(x, z) < -2.5) {
      if (STORY.bottle) scene.remove(STORY.bottle.m);
      STORY.bottle = { s, x, z, m: bottleMake(), cross: 1 };
      say('', XC_LINES(s)[0]);
      return;
    }
  }
}
SEA_TICKS.push(() => {
  const C = LOG.cross;
  if (!C || LOG.story.xc[C.sea]) return;
  const d = Math.hypot(C.x - B.x, C.z - B.z);
  if (!C.d0) C.d0 = Math.max(d, 1);
  if (d > C.d0 * 0.55 || C.d0 < 500) {
    if (C.d0 < 500) LOG.story.xc[C.sea] = 1; // (too short a crossing for a moment of its own)
    return;
  }
  if (storyMoment() || SPG.on || (typeof HBR !== 'undefined' && HBR.e) || (typeof ENC !== 'undefined' && ENC.cur) || B.anchor) return;
  LOG.story.xc[C.sea] = (LOG.food && LOG.food.day) || 1;
  saveLogSoon();
  const s = C.sea,
    L = XC_LINES(s) || [];
  if (s === 'witch') xcVane(C);
  else if (s === 'drown') xcWake();
  else if (s === 'murk') {
    if (!LOG.story.draw.murk) xcBottle('murk');
    else say('', 'Something glints on the water ahead, then it is gone.');
  }
  else if (s === 'ember') {
    if (!echoGhost()) say('', L.join(' '));
    ECHO.cd = Math.max(ECHO.cd, 200);
  } else if (s === 'sleep') {
    say('', L.join(' '));
    if (typeof pipSong === 'function') setTimeout(() => pipSong({ v: 0.05, pan: -0.3, phrases: 2, step: 0.3 }), 1500);
  } else if (L.length) say('', L.join(' '));
});

// ---------- Bertel's book ----------
SEA_TICKS.push(() => {
  if (LOG.story.bookCut || (LOG.open || 1) < 2 || storyMoment() || SPG.on) return;
  if ((typeof HBR !== 'undefined' && HBR.e) || LOG.cross) return;
  const e = ISL.find(q => q.o.name === 'Zoutmond');
  if (!e) return;
  const d = Math.hypot(e.o.x - B.x, e.o.z - B.z);
  if (d > 260) return;
  LOG.story.bookCut = 1;
  LOG.story.bookDue = 1;
  saveLogSoon();
  const L = LINES.sec['book.king'] || [];
  const ax = Math.atan2(B.x - e.o.x, B.z - e.o.z);
  cutPlay([
    { from: cutOrbit(e.o.x, e.o.z, d + 40, 26, ax - 0.3, ax + 0.1), to: cutOrbit(e.o.x, e.o.z, d + 40, 26, ax - 0.3, ax + 0.1), look: () => [e.o.x, 4, e.o.z], lines: L.slice(0, 2) },
    { from: cutOrbit(e.o.x, e.o.z, d * 0.6, 10, ax + 0.1, ax + 0.3), to: cutOrbit(e.o.x, e.o.z, d * 0.6, 10, ax + 0.1, ax + 0.3), look: () => [e.o.x, 3, e.o.z], lines: L.slice(2) }
  ]);
});
// when you tie up there, the book is open for you
HB_ARRIVE.push(e => {
  if (!LOG.story.bookDue || e.o.name !== 'Zoutmond') return;
  LOG.story.bookDue = 0;
  saveLogSoon();
  setTimeout(() => {
    if (typeof HBR !== 'undefined' && HBR.e === e) storyBook(e);
  }, 400);
});

// ---------- the harbourmasters on the quay ----------
const HMF = { m: null, e: null, prop: null, t: 0 };
function hmfMake(habit, seed) {
  let s = seed;
  const rg = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = new THREE.Group();
  const old = habit === 'pipe' || habit === 'humming' || habit === 'stick';
  // (FK.person takes the age from its first random number: old for some, grown-up for the rest)
  let first = true;
  const p = FK.person(() => (first ? ((first = false), old ? 0.92 : 0.5) : rg()), { v: 0 });
  g.add(FK.smoothMesh(p));
  const dark = new THREE.MeshToonMaterial({ color: 0x2d2620 });
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  if (habit === 'pipe') {
    add(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 6), dark, 0.06, 1.5, 0.2);
    add(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 4), dark, 0.03, 1.47, 0.14).rotation.x = Math.PI / 2;
    HMF.smoke = [0, 1, 2].map(i => {
      const m = add(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xdedad2, transparent: true, opacity: 0.5, depthWrite: false }), 0.06, 1.6, 0.2);
      m.userData.ph = i / 3;
      return m;
    });
  } else if (habit === 'cat') {
    const c = new THREE.MeshToonMaterial({ color: 0x3a3532 });
    add(new THREE.BoxGeometry(0.16, 0.16, 0.36), c, 0.45, 0.12, 0.15);
    add(new THREE.BoxGeometry(0.14, 0.13, 0.12), c, 0.45, 0.24, 0.36);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 4), c, 0.45, 0.32, -0.06).rotation.x = -0.6;
  } else if (habit === 'stick') {
    add(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6), new THREE.MeshToonMaterial({ color: 0x6b4a30 }), 0.32, 0.62, 0.12).rotation.z = 0.08;
  } else if (habit === 'dog') {
    const c = new THREE.MeshToonMaterial({ color: 0xc9b8a0 });
    add(new THREE.BoxGeometry(0.24, 0.26, 0.6), c, -0.55, 0.3, 0.1);
    add(new THREE.BoxGeometry(0.2, 0.2, 0.24), c, -0.55, 0.5, 0.45);
    for (const [x, z] of [[-0.64, 0.3], [-0.46, 0.3], [-0.64, -0.1], [-0.46, -0.1]]) add(new THREE.BoxGeometry(0.06, 0.2, 0.06), c, x, 0.1, z);
  } else if (habit === 'burnt hands') {
    const c = new THREE.MeshToonMaterial({ color: 0x8a3a2a });
    add(new THREE.SphereGeometry(0.06, 6, 4), c, 0.25, 0.9, 0.1);
    add(new THREE.SphereGeometry(0.06, 6, 4), c, -0.25, 0.9, 0.1);
  } else if (habit === 'squint') {
    // a hand up against the glare, looking out to sea
    add(new THREE.BoxGeometry(0.06, 0.06, 0.16), new THREE.MeshToonMaterial({ color: 0xd9a57f }), 0.02, 1.68, 0.12);
  }
  g.rotation.order = 'YXZ';
  return g;
}
function hmfClear() {
  if (HMF.m) scene.remove(HMF.m);
  HMF.m = HMF.e = null;
  HMF.smoke = null;
}
HB_ARRIVE.push(e => {
  hmfClear();
  const H = e.o.main && STORY_HM[e.o.reg];
  if (!H || !hmLives(e.lab) || typeof landing === 'undefined' || !landing) return;
  const L = landing;
  // a step up the shore from the landing, facing the boat
  const dx = B.x - L.x,
    dz = B.z - L.z,
    dl = Math.hypot(dx, dz) || 1;
  // a little way up from the landing, to one side of where you step ashore (if there's ground there)
  let x = L.x - (dx / dl) * 1.5,
    z = L.z - (dz / dl) * 1.5;
  for (const sd of [2.2, -2.2, 1.2, -1.2]) {
    const sx = x + (-dz / dl) * sd,
      sz = z + (dx / dl) * sd;
    if (groundH(sx, sz) > 0.4) {
      x = sx;
      z = sz;
      break;
    }
  }
  if (groundH(x, z) < 0.4) {
    x = L.x;
    z = L.z;
  }
  const m = hmfMake(H[1], 1000 + e.o.name.length * 37 + e.o.name.charCodeAt(0));
  m.position.set(x, groundH(x, z) - 0.05, z);
  m.rotation.y = Math.atan2(B.x - x, B.z - z);
  scene.add(m);
  HMF.m = m;
  HMF.e = e;
});
SEA_TICKS.push(dt => {
  if (!HMF.m) return;
  if (typeof HBR !== 'undefined' && !HBR.e && Math.hypot(HMF.m.position.x - B.x, HMF.m.position.z - B.z) > 120) return hmfClear();
  HMF.t += dt;
  if (HMF.smoke)
    for (const m of HMF.smoke) {
      const k = (HMF.t * 0.35 + m.userData.ph) % 1;
      m.position.set(0.06 + k * 0.15, 1.6 + k * 0.6, 0.2 + k * 0.1);
      m.scale.setScalar(0.6 + k * 1.6);
      m.material.opacity = 0.45 * (1 - k);
    }
});
