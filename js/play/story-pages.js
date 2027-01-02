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
const SPG = { on: false, q: [], tales: [], last: undefined };
{
  const d = document.createElement('div');
  d.id = 'spg';
  d.innerHTML = '<div class="pg"></div><div class="go">tap to go on</div>';
  document.body.append(d);
  const st = document.createElement('style');
  st.textContent =
    '#spg{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(6,10,16,.62);opacity:0;transition:opacity .5s}' +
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
  if (!SPG.on && !(typeof rpeBusy === 'function' && rpeBusy())) spgNext();
}
// (one that came while she hung on the rope opens when the swing is over)
SEA_TICKS.push(() => {
  if (SPG.q.length && !SPG.on && !CUT.on && !rpeBusy()) spgNext();
});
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
  SPG.last = time;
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
  SPG.tales.push('<b>The teller’s tale</b><i>' + t + '</i>');
};
// (never two pages close together: a tale waits until the last page is a good while behind you)
const PAGE_GAP = 150;
SEA_TICKS.push(() => {
  if (!SPG.tales.length || SPG.on || storyMoment() || lessonAhead() || // (not while the guide brings you in: the first tale is for when you sail out again)
     (typeof HBR !== 'undefined' && HBR.e) || DOCK.on || DOCK.out || landing || LQ.length || lineEl.style.opacity === '1') return; // (well clear of the harbour, and when nobody is talking)
  // (and not across something that is happening out there: a page over the whole picture came up while Admiral Vane was going by.
  //  v2.312: it waits for the event, the encounter, and the sheep of the first job)
  if ((typeof SEV !== 'undefined' && SEV.cur) || (typeof ENC !== 'undefined' && ENC.cur) || (typeof fjOn === 'function' && fjOn() && LOG.q.i < 2)) return;
  if (SPG.last !== undefined && time - SPG.last < PAGE_GAP) return;
  storyPage(SPG.tales.shift());
});

// ---------- "added to your logbook" ----------
const storyCount = () =>
  ((LOG.story.found && LOG.story.found.length) | 0) +
  Object.keys(LOG.story.draw || {}).length +
  Object.keys(LOG.story.chart || {}).length +
  (typeof vlCount === 'function' ? vlCount() : 0); // (the letters: play/vane-letters.js)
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
  const S = STORY.ship,
    go = dt => {
      S.x -= Math.sin(S.h) * 4 * dt;
      S.z -= Math.cos(S.h) * 4 * dt;
      S.m.position.set(S.x, seaY(S.x, S.z) - 0.3, S.z);
      S.m.rotation.set(0.03 * Math.sin(time), S.h, 0.05);
    };
  go(0);
  cutPlay([
    {
      cut: 'fade', lens: [34, 24], shake: 0.16, hush: 0.6, sail: true, tick: go,
      from: cutBoat(-7, -7, 0.8), look: () => { const b = cutBoat(0, 1, 2.6)(); return [b[0] + (S.x - b[0]) * 0.02, b[1], b[2] + (S.z - b[2]) * 0.02]; }, lines: L.slice(0, 1)
    },
    {
      grade: 'cold', lens: [15, 10], shake: 0.25, hush: 0.9, slow: 0.7, tick: go,
      from: () => cutAt(bx + (S.x - bx) * 0.05, bz + (S.z - bz) * 0.05, 2), look: () => [S.x, 6.5, S.z], lines: L.slice(1, 2), on: () => foghorn(0.6, 0.4)
    },
    {
      grade: 'cold', lens: [60, 50], shake: 0.5, slow: 0.5, hush: 0.6, min: 4.5, roll: [0.04, 0.12], tick: go,
      from: cutOn(S.m, 7, 0.7, -18), to: cutOn(S.m, 6, 1, -14), look: cutOn(S.m, 0, 7, -2), lines: L.slice(2, 3), on: () => cineSfx('braam', 0.45)
    },
    {
      lens: [28, 20], shake: 0.12, hush: 0.9, sail: true, min: 3.4,
      from: cutFace(B.hero, { d: 2.7, a: 0.35, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: [L[3] || ''], on: () => cineSfx('heart', 0.35, 0.8)
    }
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
  if (!ok) return false;
  LOG.story.echo1 = 1;
  saveLogSoon();
  ECHO.cd = Math.max(ECHO.cd, 200);
  const W = ECHO.wake;
  W.t = 0;
  W.T = 70; // (long enough to sail over and look)
  const X = XC_LINES('drown'),
    at = u => () => [W.x + (B.x - W.x) * 0.2, seaY(W.x, W.z) + u, W.z + (B.z - W.z) * 0.2];
  cutPlay([
    { cut: 'fade', lens: [46, 38], shake: 0.12, hush: 0.85, sail: true, from: cutBoat(1.6, -8, 1.2), to: cutBoat(0.8, -5, 2.6), look: () => { const b = cutBoat(0, 30, 1)(); return b; }, lines: X.slice(0, 1), on: () => cineSfx('sub', 0.25) },
    { grade: 'cold', lens: [48, 34], shake: 0.12, hush: 0.95, slow: 0.7, from: at(8), to: at(4.5), look: () => [W.x + Math.sin(W.h) * 9, 0, W.z + Math.cos(W.h) * 9], lines: X.slice(1, 2), on: () => cineSfx('groan', 0.3) },
    { lens: [30, 19], shake: 0.12, hush: 1, min: 4.4, from: cutFace(B.hero, { d: 2.7, a: 0.35, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: [X.slice(2).join(' ')], on: () => cineSfx('heart', 0.35, 1) }
  ]);
  return true;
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
  else if (s === 'drown') LOG.story.echo1 || xcWake(); // (no water for it here? then it comes once you are among the spires: play/echoes.js)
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
    { cut: 'fade', grade: 'gold', lens: [52, 34], shake: 0.1, hush: 0.4, sail: true, from: cutBoat(6, -16, 7), to: cutBoat(3, -9, 2.6), look: () => [B.x + (e.o.x - B.x) * 0.5, 5, B.z + (e.o.z - B.z) * 0.5], lines: L.slice(0, 1) },
    { grade: 'gold', lens: [38, 26], shake: 0.08, hush: 0.5, from: cutOrbit(e.o.x, e.o.z, Math.max(e.o.r + 22, d * 0.6), 7, ax - 0.25, ax + 0.15), look: () => [e.o.x, 5, e.o.z], lines: L.slice(1, 2) },
    { lens: [30, 19], shake: 0.12, hush: 0.95, sail: true, from: cutFace(B.hero, { d: 2.7, a: -0.35, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: L.slice(2), on: () => cineSfx('sub', 0.3), at: [[0.6, () => { cineSfx('heart', 0.35); cineSfx('heart', 0.4, 1.4); }]] }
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
// (who they are and what they do is in people/cast.js; the mapmaker stands a little way off, reading his own chart)
const HMF = { m: null, map: null, e: null, t: 0, was: false };
const HMF_WHO = { king: 'bertel', witch: 'maud', drown: 'ottilie', murk: 'fergus', ember: 'yiannis', sleep: 'nell', frost: 'sigrun' };
function hmfClear() {
  for (const k of ['m', 'map']) {
    if (HMF[k]) castDrop(HMF[k]);
    HMF[k] = null;
  }
  HMF.e = null;
}
HB_ARRIVE.push(e => {
  if (HMF.m && HMF.e === e && HBR.e === e) return; // (the card opening again: they are already standing there)
  hmfClear();
  const H = e.o.main && STORY_HM[e.o.reg];
  if (!H || !hmLives(e.lab) || typeof landing === 'undefined' || !landing) return;
  const L = landing,
    dx = B.x - L.x,
    dz = B.z - L.z,
    dl = Math.hypot(dx, dz) || 1,
    ux = -dx / dl,
    uz = -dz / dl, // up the shore, away from the boat
    R = e.lab && e.lab.root,
    ray = new THREE.Raycaster(),
    top = new THREE.Vector3(),
    dn = new THREE.Vector3(0, -1, 0),
    eye = new THREE.Vector3(B.x, B.y + 3, B.z);
  // the ground as you see it (quays and rocks included), if it is level enough to stand on and the boat can see it
  const spot = (x, z) => {
    let y = groundH(x, z);
    if (R) {
      ray.far = 60;
      ray.set(top.set(x, 45, z), dn);
      const h = ray.intersectObject(R, true).find(q => q.object.visible && !q.object.isSprite && !q.object.isLine);
      if (h) {
        if (h.face && h.object.matrixWorld && h.face.normal.clone().transformDirection(h.object.matrixWorld).y < 0.75) return null;
        y = h.point.y;
      }
    }
    if (y < 0.4 || y > 7) return null;
    if (R) {
      const d = new THREE.Vector3(x, y + 0.45, z).sub(eye);
      ray.far = d.length() - 0.7;
      ray.set(eye, d.normalize());
      if (ray.intersectObject(R, true).length) return null;
    }
    return { x, y, z };
  };
  if (R) R.updateMatrixWorld(true);
  // a few places round the landing, the nearest first
  const P = [];
  for (const [up, sd] of [[1.5, 2.2], [1.5, -2.2], [0, 1.4], [0, -1.4], [3.5, 0.8], [3.5, -2.6], [0.5, 4.5], [0.5, -4.5], [5.5, 2], [5.5, -2], [2.5, 7], [2.5, -7]]) {
    if (P.length > 3) break;
    const q = spot(L.x + ux * up - uz * sd, L.z + uz * up + ux * sd);
    if (q && !P.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 1.9)) P.push(q);
  }
  P.sort((a, b) => Math.max(a.y, 1.5) - Math.max(b.y, 1.5)); // (down by the water rather than up on the bank)
  if (!P.length) P.push({ x: L.x, y: Math.max(0.4, groundH(L.x, L.z)), z: L.z });
  const stand = (id, q) => {
    const m = castFigure(id);
    m.position.set(q.x, q.y - 0.02, q.z);
    m.rotation.y = Math.atan2(B.x - q.x, B.z - q.z);
    m.scale.setScalar(1.12);
    scene.add(m);
    return m;
  };
  const m = stand(HMF_WHO[e.o.reg], P[0]);
  castAct(m, 'wave', 3.5);
  const p1 = P.slice(1).find(q => Math.abs(q.y - P[0].y) < 0.45);
  if (p1) HMF.map = stand('mapmaker', p1); // a few steps further along
  HMF.t = 0;
  HMF.m = m;
  HMF.e = e;
});
SEA_TICKS.push(dt => {
  if (!HMF.m) return;
  if (typeof HBR !== 'undefined' && !HBR.e && Math.hypot(HMF.m.position.x - B.x, HMF.m.position.z - B.z) > 120) return hmfClear();
  HMF.t += dt;
  const me = { x: B.x, y: B.y + 1.2, z: B.z },
    H = HMF.m.userData.H.p;
  castLook(HMF.m, me);
  // a word or two while you stand at the counter; a wave when you go
  const here = typeof HBR !== 'undefined' && !!HBR.e;
  if (here && H.act === 'idle' && HMF.t > 5) {
    HMF.t = -4 - Math.random() * 5;
    castAct(HMF.m, 'talk', 3 + Math.random() * 2);
  }
  if (HMF.was && !here) castAct(HMF.m, 'wave', 5);
  HMF.was = here;
});
