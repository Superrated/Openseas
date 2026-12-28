// =====================================================================
//  THE GUARDIANS: the bosses of seas 2-7 (docs/story.md, "The bosses")
//  Pip put them there to slow her father down, to keep him safe. Not evil. Beaten, each lets you by with
//  one sad line and fades. Each starts from a row on the harbour card of its sea's main harbour, once the
//  mapmaker's islands are done, and the next page of the chart waits until it is beaten.
//    GUARD_DEFS[sea] = { title, sub, start(e), active(), note }   (seas 5-7 add theirs in their own files)
//  Here: the Lantern Witch (Witch Waters), the Bell-Ringer (Drowned Spires), the Black Galleon (the Murk).
// =====================================================================
saveDefaults({ guard: {}, gtry: {} });
// how often you have lost to a guardian. Every defeat takes something off (as REG_PACE does for the Admiral), so nobody is ever stuck
const guardEase = sea => Math.min(3, (LOG.gtry && LOG.gtry[sea]) || 0);
function guardLoss(sea) {
  LOG.gtry[sea] = (LOG.gtry[sea] || 0) + 1;
  saveLogSoon();
}
const GUARD_DEFS = {};
const GD = { on: null, hud: null };
// Pip's song: the little tune she hummed, used wherever she is near (wisps, islanders, the end)
// One melody everywhere: a small lullaby in G, four short phrases. [note, length in eighths] (0 = a breath)
const PIP_TUNE = [
  [62, 2], [67, 2], [71, 2], [69, 1], [67, 1], [69, 2], [71, 2], [67, 4],
  [64, 2], [67, 2], [72, 2], [71, 1], [69, 1], [71, 2], [69, 2], [67, 4],
  [74, 2], [71, 2], [67, 2], [69, 1], [71, 1], [69, 4], [62, 2], [0, 2],
  [64, 2], [67, 2], [71, 2], [69, 1], [67, 1], [67, 6], [0, 2]
];
// the same tune on a grid of eighths, for things that hum it a step at a time (the wisp, the dream)
const PIP_GRID = [];
for (const [m, n] of PIP_TUNE) {
  PIP_GRID.push(m ? [m, n] : null);
  for (let i = 1; i < n; i++) PIP_GRID.push(null);
}
function pipStep(i, pan, v, step) {
  const N = PIP_GRID[i % PIP_GRID.length];
  if (N) hum(N[0], pan, v, N[1] * step * 0.92 + 0.12);
}
// hum the tune (or its first `phrases` phrases): o = { v, pan, step (seconds per eighth), oct, low (a soft octave under it), phrases }
// returns how long it takes, in seconds
function pipSong(o) {
  o = o || {};
  const step = o.step || 0.3,
    stop = o.phrases ? [8, 16, 24, 31][o.phrases - 1] : PIP_TUNE.length,
    id = (pipSong.id = (pipSong.id || 0) + 1);
  let t = 0;
  PIP_TUNE.slice(0, stop).forEach(([m, n]) => {
    const at = t;
    if (m)
      setTimeout(() => {
        if (pipSong.id !== id) return; // a newer song took over
        hum(m + 12 * (o.oct || 0), o.pan || 0, o.v || 0.07, n * step * 0.92 + 0.15);
        if (o.low) hum(m - 12 + 12 * (o.oct || 0), o.pan || 0, (o.v || 0.07) * 0.45, n * step + 0.3);
      }, at * 1000);
    t += n * step;
  });
  return t;
}
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function hum(m, pan, v, len) {
  if (!AU.C || !m) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      o = C.createOscillator(),
      o2 = C.createOscillator(),
      g = C.createGain(),
      p = C.createStereoPanner ? C.createStereoPanner() : null;
    o.type = 'sine';
    o2.type = 'triangle';
    o.frequency.value = midiHz(m);
    o2.frequency.value = midiHz(m) * 2.001;
    const L = len || 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v || 0.08, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + L);
    const g2 = C.createGain();
    g2.gain.value = 0.18;
    o.connect(g);
    o2.connect(g2);
    g2.connect(g);
    if (p) {
      p.pan.value = clamp(pan || 0, -1, 1);
      g.connect(p);
      p.connect(C.__front || C.destination);
    } else g.connect(C.__front || C.destination);
    o.start(t);
    o2.start(t);
    o.stop(t + L + 0.05);
    o2.stop(t + L + 0.05);
  } catch (e) {}
}
// a big bell: a few inharmonic partials, a long ring
function toll(v, pan, low) {
  if (!AU.C) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      base = low ? 70 : 110,
      p = C.createStereoPanner ? C.createStereoPanner() : null,
      out = C.createGain();
    out.gain.value = v || 0.25;
    if (p) {
      p.pan.value = clamp(pan || 0, -1, 1);
      out.connect(p);
      p.connect(C.destination);
    } else out.connect(C.destination);
    for (const [r, a, d] of [
      [1, 1, 6],
      [2.0, 0.5, 4],
      [2.4, 0.35, 3],
      [3.0, 0.25, 2.4],
      [4.2, 0.15, 1.6]
    ]) {
      const o = C.createOscillator(),
        g = C.createGain();
      o.frequency.value = base * r;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(a, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + d + 0.1);
    }
  } catch (e) {}
}
// pan of a point in the world, from where the camera looks
function gdPan(x, z) {
  const a = Math.atan2(-(x - B.x), -(z - B.z)),
    rel = wrapA(a - (B.h + (typeof cam !== 'undefined' ? cam.yo || 0 : 0)));
  return clamp(-Math.sin(rel), -1, 1);
}
// open water near a point, between two distances
function gdWater(x, z, r0, r1, deep, tries) {
  for (let k = 0; k < (tries || 40); k++) {
    const a = Math.random() * TAU,
      r = r0 + Math.random() * (r1 - r0),
      px = x + Math.cos(a) * r,
      pz = z + Math.sin(a) * r;
    // open water, and well clear of the weather wall round a sea that is still closed
    if (groundH(px, pz) < (deep || -4) && gateDepth(px, pz) < -260) return { x: px, z: pz };
  }
  return null;
}
// the screen goes dark with a line, something happens, it comes back
function gdFade(text, fn, hold) {
  let f = $('gdFade');
  if (!f) {
    f = document.createElement('div');
    f.id = 'gdFade';
    f.style.cssText =
      "position:fixed;inset:0;z-index:70;background:#05080c;opacity:0;transition:opacity 1.1s;pointer-events:none;display:flex;align-items:center;justify-content:center;color:#efe6d0;font:italic 20px/1.5 'IM Fell English',Georgia,serif;text-align:center;padding:34px";
    document.body.append(f);
  }
  f.textContent = text || '';
  f.style.pointerEvents = 'auto';
  f.style.opacity = 1;
  // (a guardian won or stopped while this fade was dark cancels what it was about to start)
  const tok = GD.tok || 0;
  setTimeout(() => {
    try {
      if ((GD.tok || 0) === tok) fn && fn();
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => {
      f.style.opacity = 0;
      f.style.pointerEvents = 'none';
    }, hold || 1400);
  }, 1200);
}
// back at a harbour (a lost fight): just off its shore
function gdToHarbour(name) {
  const q = ISL.find(i => i.o.name === name);
  if (!q) return;
  const w = gdWater(q.o.x, q.o.z, q.o.r + 25, q.o.r + 160, -4, 80);
  if (w) {
    B.x = w.x;
    B.z = w.z;
    B.h = Math.atan2(-(q.o.x - B.x), -(q.o.z - B.z));
  }
  B.speed = 0;
  if (typeof CAP !== 'undefined') CAP.t = 0;
}
// a small gauge under the top of the screen: what this fight is about
function gdHud(label, k, col) {
  let h = GD.hud;
  if (!h) {
    h = GD.hud = document.createElement('div');
    h.id = 'gdHud';
    h.innerHTML = '<span></span><div><i></i></div>';
    document.body.append(h);
  }
  if (label === null) {
    h.style.opacity = 0;
    return;
  }
  h.style.opacity = 1;
  h.firstChild.textContent = label;
  const i = h.querySelector('i');
  i.style.width = Math.round(clamp(k, 0, 1) * 100) + '%';
  i.style.background = col || '#7fe08c';
}
{
  const st = document.createElement('style');
  st.textContent =
    "#gdHud{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:25;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center;color:#f3ead6;font:600 13px system-ui,sans-serif;text-shadow:0 1px 3px #000}" +
    '#gdHud div{width:180px;height:8px;margin:3px auto 0;border-radius:5px;background:rgba(0,0,0,.45);overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.25)}#gdHud i{display:block;height:100%;transition:width .3s}';
  document.head.append(st);
}
// while a guardian is out: no other events, no great wave
{
  const _ea = encAllowed;
  encAllowed = function () {
    return GD.on ? false : _ea.apply(this, arguments);
  };
  const _wa = waveAllowed;
  waveAllowed = function () {
    return GD.on ? false : _wa.apply(this, arguments);
  };
}
SEA_TICKS.push(dt => {
  STORY.busy = !!GD.on;
  if (!GD.on) return;
  if (typeof SEV !== 'undefined') SEV.cd = Math.max(SEV.cd, 20);
  if (typeof SQ !== 'undefined') SQ.cd = Math.max(SQ.cd, 30);
  const D0 = GUARD_DEFS[GD.on];
  if (D0 && D0.tick) D0.tick(dt);
});
// beaten: one sad line, the next page of the chart
function gdWin(sea, line, who) {
  GD.tok = (GD.tok || 0) + 1;
  const open0 = LOG.open;
  LOG.guard[sea] = (LOG.food && LOG.food.day) || 1;
  saveLog();
  GD.on = null;
  gdHud(null);
  if (typeof markClear === 'function' && LOG.mark) markClear();
  placeEl.textContent = GUARD_DEFS[sea].title + ' lets you pass';
  placeEl.style.opacity = 1;
  placeT = 5;
  if (typeof musicCue === 'function') musicCue('win');
  musicLift(1.8);
  say(who || GUARD_DEFS[sea].title, line);
  coins(80, GUARD_DEFS[sea].title);
  // (unless you've already been handed it in the meantime)
  setTimeout(() => LOG.open === open0 && say('', 'The mapmaker at ' + MAIN[sea] + ' will have the next page ready.'), 6500);
}
// won by sailing well: the sea holds its breath for a beat, and the notes of a full ring. The ring round the compass itself turns gold once she lets you by (guardGold)
function guardShine() {
  DREAD.slowT = 0.9;
  for (const s of [-1, 1]) for (const q of [-1, 2.4]) splash(B.x - Math.sin(B.h) * q + Math.cos(B.h) * s * 1.5, B.z - Math.cos(B.h) * q - Math.sin(B.h) * s * 1.5, 0.45);
  [62, 67, 71, 74, 79, 83].forEach((m, i) => setTimeout(() => hum(m, 0, 0.07, 1.1), i * 95));
  buzz([20, 60, 30, 60, 60]);
}
function guardGold() {
  if (grunOff()) return;
  GRUN.m = Math.max(GRUN.m, 0.95);
  grunMove('guard', 1);
}
// ---------- the gate: the next page waits for the guardian ----------
{
  const _sb = seaBoss;
  seaBoss = function (cur, e) {
    const G = GUARD_DEFS[cur];
    if (G && !LOG.guard[cur]) {
      if (LOG.toldBoss !== cur) {
        LOG.toldBoss = cur;
        setTimeout(() => say('The mapmaker', G.mapmaker), 2600);
      }
      return true;
    }
    return _sb.apply(this, arguments);
  };
  const _sn = seaBossNote;
  seaBossNote = function (cur) {
    const G = GUARD_DEFS[cur];
    if (G && !LOG.guard[cur]) return G.note;
    return _sn.apply(this, arguments);
  };
}
hbAddRows(22, e => {
  const sea = Object.keys(GUARD_DEFS).find(s => MAIN[s] === e.o.name);
  if (!sea) return null;
  const G = GUARD_DEFS[sea];
  if (LOG.guard[sea]) return null; // (it let you pass)
  const ready = (SEA_ORDER[LOG.open - 1] === sea || (sea === 'frost' && seaOpen('frost'))) && seaNeed(sea) <= 0;
  if (!ready) // (what it wants first, once this is the sea you are working on)
    return seaNeed(sea) > 0 && SEA_ORDER[LOG.open - 1] === sea ? hbRow(G.icon || '&#10022;', G.title, 'first: ' + seaNeedText(sea).replace(/^./, c => c.toLowerCase()), () => {}, true) : null;
  const b = hbRow(G.icon || '&#10022;', G.title, G.sub, () => {
    if (GD.on) return;
    if (typeof castOff === 'function') castOff();
    if (ENC.cur) encEnd(null); // (whatever else was going on out there makes way: the kraken used to join the Bell-Ringer)
    setTimeout(() => G.start(e), 1600);
  }, !!GD.on);
  b.classList.add('gold');
  return b;
});
// a glow for wisps, lanterns and fires
const GD_GLOW = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
// the solid parts of something (a ray can't be tried against the glows)
function meshesOf(g) {
  const L = [];
  g.traverse(o => o.isMesh && L.push(o));
  return L;
}
function gdGlow(col, s) {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: GD_GLOW, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  m.scale.setScalar(s || 4);
  return m;
}
function gdRock(x, z, s) {
  // three rocks with a face in them, for who looks twice; it is half turned to you
  const nw = bakedMesh(['rock king', 'rock giant', 'rock hood'][BAKE.pick != null ? BAKE.pick++ % 3 : (Math.random() * 3) | 0]),
    m = nw || propRock(1 + ((Math.random() * 1e6) | 0), 1.75 * s, true);
  if (nw) m.scale.setScalar(s);
  m.rotation.y = nw ? Math.atan2(B.x - x, B.z - z) + (Math.random() - 0.5) * 1.3 : Math.random() * TAU;
  m.position.set(x, 0, z);
  m.userData = { x, z, r: 2.2 * s };
  return m;
}

// =====================================================================
//  THE LANTERN WITCH (the Witch Waters)
//  At night two wisps shine over the dark reefs: one hers, one a trick. Hers hums Pip's song and
//  drifts smoothly; the false one flickers and darts. Sail through hers. A wrong pick dims her lantern a
//  step and drags a reef up in front of you. Hers leaves a soft trail of sparks on the water, so it can be told with the sound off.
//  Three of hers (they were seven), and then the fight itself: her flame hops out of the lantern and you follow it from ring to ring,
//  as you did the stolen ones (play/witch-flame.js). Lost, there or here (three wrong picks, or the lantern burnt down): it goes dark for
//  three seconds and you go on from the same place, a little easier every time (guardEase): the false light poorer, hers more ahead of you.
// =====================================================================
const WITCH = { g: new THREE.Group(), N: 3 };
scene.add(WITCH.g);
function witchFigure() {
  const g = new THREE.Group(),
    K = facetKit(31),
    w = ['#4a4036', '#574a3c', '#3f3830'];
  // her raft: seven black logs, lashed, with reeds and three small lights along the edge
  for (let i = -3; i <= 3; i++) K.beam([[i * 0.38, 0, -1.8 + 0.2 * Math.abs(i) + 0.1 * (i % 2)], [i * 0.38, 0.03, 0], [i * 0.38, 0, 1.85 - 0.15 * Math.abs(i)]], 0.2, 7, w[(i + 3) % 3]);
  for (const z of [-1.1, 1.15]) K.beam([[-1.35, 0.2, z], [1.35, 0.2, z]], [0.07, 0.05], 4, '#6a5a44');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      x = Math.sin(a) * 1.35,
      z = Math.cos(a) * 1.75,
      h = 0.5 + 0.5 * K.rnd();
    K.beam([[x, 0.05, z], [x * 1.06, 0.05 + h * 0.6, z * 1.05], [x * 1.16, 0.05 + h, z * 1.13]], v => 0.028 * (1 - v) + 0.004, 4, i % 3 ? '#6f8a52' : '#8a7a50');
  }
  g.add(K.mesh(BLIGHT.mat()));
  const f = castFigure('witch');
  f.position.y = 0.2;
  g.add(f);
  g.userData.fig = f;
  const L = gdGlow(0x7fffa0, 3.2);
  g.add(L);
  g.userData.lamp = L;
  WITCH.g.add(g);
  if (typeof meshyTrack === 'function') meshyTrack('witch', g);
  return g;
}
function witchClear() {
  WITCH.g.clear();
  WITCH.rocks = [];
  WITCH.pair = WITCH.fl = null;
  WITCH.out = 0;
  for (const r of WITCH.rings || []) r.on = false;
}
function witchPair() {
  // two wisps ahead, one each side of the bow; open water for both
  const E = guardEase('witch'),
    ti = Math.random() < 0.5 ? 0 : 1,
    // (every defeat brings hers a little more ahead of you, and the trick further off)
    off = i => (i ? -1 : 1) * (i === ti ? 0.42 - 0.14 * E : 0.42 + 0.12 * E);
  let a0 = B.h,
    pts = null;
  for (let k = 0; k < 14 && !pts; k++) {
    const a = a0 + (k ? (Math.random() - 0.5) * 2.6 : 0),
      r = 80;
    const L = { x: B.x - Math.sin(a + off(0)) * r, z: B.z - Math.cos(a + off(0)) * r },
      R = { x: B.x - Math.sin(a + off(1)) * r, z: B.z - Math.cos(a + off(1)) * r };
    if (groundH(L.x, L.z) < -3 && groundH(R.x, R.z) < -3 && gateDepth(L.x, L.z) < -200 && gateDepth(R.x, R.z) < -200) pts = [L, R];
  }
  if (!pts) pts = [0.42, -0.42].map(o => ({ x: B.x - Math.sin(B.h + o) * 80, z: B.z - Math.cos(B.h + o) * 80 }));
  WITCH.pair = pts.map((p, i) => {
    const m = gdGlow(0x8dffb0, 7);
    const tail = i === ti ? [0, 1, 2, 3, 4].map(k => { const q = gdGlow(0xc8ffd8, 1.5 - k * 0.2); WITCH.g.add(q); return q; }) : [];
    const core = gdGlow(0xffffff, 0.32);
    m.add(core);
    WITCH.g.add(m);
    return { ...p, ox: p.x, oz: p.z, m, tail, real: i === ti, ph: Math.random() * TAU };
  });
  // the witch drifts on ahead of the pair
  if (E >= 3) {
    // (and no trick any more)
    const q = WITCH.pair.find(w => !w.real);
    WITCH.g.remove(q.m);
    WITCH.pair = WITCH.pair.filter(w => w.real);
  }
  const c = { x: (pts[0].x + pts[1].x) / 2, z: (pts[0].z + pts[1].z) / 2 };
  WITCH.to = { x: c.x - Math.sin(B.h) * 50, z: c.z - Math.cos(B.h) * 50 };
  // dark reefs about the trail
  const offLine = w =>
    pts.every(p => {
      // keep the reefs off the straight way from you to each wisp
      const ax = p.x - B.x,
        az = p.z - B.z,
        L2 = ax * ax + az * az || 1,
        u = clamp(((w.x - B.x) * ax + (w.z - B.z) * az) / L2, 0, 1);
      return Math.hypot(B.x + ax * u - w.x, B.z + az * u - w.z) > 16;
    });
  for (let k = 0; k < 3; k++) {
    const w = gdWater(c.x, c.z, 25, 60, -3, 10);
    if (w && offLine(w)) {
      const r = gdRock(w.x, w.z, 0.7 + Math.random() * 0.6);
      WITCH.g.add(r);
      WITCH.rocks.push(r);
    }
  }
}
function witchStart(e) {
  gdFade('You wait for dark. The lights come out on the reefs one by one, like someone lighting candles.', () => {
    WX.tod = 0.9;
    witchClear();
    WITCH.i = 0;
    WITCH.L = 1;
    WITCH.bad = 0;
    WITCH.lit = true;
    WITCH.note = 0;
    WITCH.nt = 0;
    WITCH.hitCd = 0;
    WITCH.fig = witchFigure();
    const p = { x: B.x - Math.sin(B.h) * 120, z: B.z - Math.cos(B.h) * 120 };
    WITCH.fx = p.x;
    WITCH.fz = p.z;
    GD.on = 'witch';
    witchPair();
    const begin = () => evBegin('witch', 'The Lantern Witch', 'Two lights. One is hers: it hums, and trails sparks. Sail through hers.', 'danger');
    if (WITCH.seen) return begin();
    WITCH.seen = 1;
    const F = WITCH.fig,
      f = F.userData.fig,
      put = () => {
        F.position.set(WITCH.fx, seaY(WITCH.fx, WITCH.fz) - 0.1, WITCH.fz);
        F.rotation.set(0.04 * Math.sin(time), Math.atan2(-(B.x - WITCH.fx), -(B.z - WITCH.fz)) + Math.PI, 0);
        const lp = F.userData.lamp;
        if (lp && f.userData.H.flame) {
          F.updateWorldMatrix(true, true);
          f.userData.H.flame.getWorldPosition(lp.position);
          F.worldToLocal(lp.position);
        }
      };
    put();
    setTimeout(
      () =>
        cutPlay(
          [
            {
              cut: 'fade', grade: 'dark', lens: [44, 20], shake: 0.12, hush: 0.95, slow: 0.7, min: 5.5, tick: put,
              from: cutBoat(1.2, -5, 2), look: () => [WITCH.fx, 1.6, WITCH.fz], lines: ['A green light, low on the water, where there is no boat.'], on: () => cineSfx('groan', 0.3)
            },
            {
              // up from the raft to the lamp
              grade: 'dark', lens: 32, shake: 0.12, hush: 0.9, slow: 0.7, min: 5, tick: put, roll: [0.08, 0],
              from: cutOn(F, 2.6, 0.7, 5.2), to: cutOn(F, 1.8, 1.7, 4.2), look: k => cutOn(F, 0, 0.3 + 1.3 * k, 0)(), lines: ['She has been walking here a long time.'], on: () => cineSfx('breath', 0.3)
            },
            {
              grade: 'dark', lens: [26, 17], shake: 0.1, hush: 1, slow: 0.6, min: 3.6, tick: put,
              from: cutFace(f, { d: 3, a: 0.3, h: -0.15 }), look: cutEyes(f, -0.02), lines: [''],
              on: () => cineSfx('heart', 0.4, 0.4), at: [[0.45, () => { castLook(f, { x: B.x, y: B.y + 1.5, z: B.z }); cineSfx('sub', 0.4); }]]
            }
          ],
          begin
        ),
      1500
    );
  });
}
// lost: her lantern goes dark, someone sighs, and three seconds later it flares again and you go on where you were
function witchLost(how) {
  const first = !LOG.gtry.witch;
  guardLoss('witch');
  WITCH.out = 3.2;
  WITCH.L = 0;
  WITCH.bad = 0;
  if (WITCH.pair) for (const q of WITCH.pair) for (const m of [q.m, ...q.tail]) WITCH.g.remove(m);
  WITCH.pair = null;
  if (WITCH.fl) {
    WITCH.g.remove(WITCH.fl.m);
    splash(WITCH.fl.x, WITCH.fl.z, 0.2);
    WITCH.fl = null;
  }
  for (const r of WITCH.rings || []) if (r.on && !r.took) r.t = Math.max(r.t, 6);
  WITCH.to = { x: B.x - Math.sin(B.h) * 55, z: B.z - Math.cos(B.h) * 55 };
  thud(0.4);
  cineSfx('breath', 0.4);
  if (first) say('', 'The lantern goes out. In the dark, very close, someone sighs.');
}
function witchAgain() {
  WITCH.L = 1;
  WITCH.lit = true;
  hum(74, gdPan(WITCH.fx, WITCH.fz), 0.08, 0.7);
  if (WITCH.i >= WITCH.N) witchFlameOut();
  else witchPair();
}
function witchTick(dt) {
  if (WITCH.pair) WITCH.L -= dt / 60;
  WX.tod = Math.max(WX.tod, 0.86); // she only walks in the dark
  gdHud('Her lantern', WITCH.L, WITCH.L > 0.35 ? '#7fe08c' : '#e0b04a');
  // her raft drifts ahead; the lamp is as bright as the lantern is full
  if (WITCH.fig) {
    WITCH.fx += ((WITCH.to ? WITCH.to.x : WITCH.fx) - WITCH.fx) * Math.min(1, dt * 0.4);
    WITCH.fz += ((WITCH.to ? WITCH.to.z : WITCH.fz) - WITCH.fz) * Math.min(1, dt * 0.4);
    WITCH.fig.position.set(WITCH.fx, seaY(WITCH.fx, WITCH.fz) - 0.1, WITCH.fz);
    WITCH.fig.rotation.set(0.04 * Math.sin(time), Math.atan2(-(B.x - WITCH.fx), -(B.z - WITCH.fz)) + Math.PI, 0);
    const lp = WITCH.fig.userData.lamp;
    // the glow hangs where her lantern hangs
    {
      const H = WITCH.fig.userData.fig.userData.H;
      H.flame.getWorldPosition(lp.position);
      WITCH.fig.worldToLocal(lp.position);
      castLook(WITCH.fig.userData.fig, { x: B.x, y: B.y + 1.5, z: B.z });
      H.flame.visible = WITCH.lit && !(WITCH.out > 0); // (it is out there, or it is out)
    }
    lp.material.opacity = WITCH.out > 0 ? 0 : WITCH.lit ? 0.25 + 0.75 * WITCH.L : 0.12 + 0.2 * WITCH.L;
    lp.scale.setScalar(2 + 2.5 * WITCH.L + 0.3 * Math.sin(time * 5));
  }
  if (WITCH.out > 0) {
    witchRings(dt);
    if ((WITCH.out -= dt) <= 0) witchAgain();
  } else if (WITCH.fl) {
    // she drifts along beside the chase
    const F = WITCH.fl;
    if (!F.home) WITCH.to = { x: F.x - Math.sin(B.h - 0.5 * F.side0) * 34, z: F.z - Math.cos(B.h - 0.5 * F.side0) * 34 };
    witchFlameTick(dt);
    if (GD.on !== 'witch') return;
  }
  // the wisps: hers drifts in a slow figure of eight and hums; the other flickers and darts
  if (WITCH.pair)
    for (const w of WITCH.pair) {
      w.ph += dt;
      if (w.real) {
        if (guardEase('witch') >= 3) {
          // (after three defeats she sends it to you)
          const d = Math.hypot(B.x - w.ox, B.z - w.oz) || 1;
          w.ox += ((B.x - w.ox) / d) * 4 * dt;
          w.oz += ((B.z - w.oz) / d) * 4 * dt;
        }
        w.x = w.ox + Math.sin(w.ph * 0.7) * 3;
        w.z = w.oz + Math.sin(w.ph * 1.4) * 1.5;
        w.m.material.opacity = 0.85;
        w.m.scale.setScalar(7 + 0.8 * Math.sin(w.ph * 2));
        // (sparks drifting off behind it, where it has just been)
        w.tail.forEach((q, k) => {
          const u = w.ph - (k + 1) * 0.55,
            x = w.ox + Math.sin(u * 0.7) * 3 + (k + 1) * 0.9,
            z = w.oz + Math.sin(u * 1.4) * 1.5;
          q.position.set(x, seaY(x, z) + 1.6 - k * 0.22, z);
          q.material.opacity = 0.75 - k * 0.12;
        });
      } else {
        if (Math.random() < dt * 3) {
          w.x = w.ox + (Math.random() - 0.5) * 8;
          w.z = w.oz + (Math.random() - 0.5) * 8;
        }
        w.m.material.opacity = Math.random() < 0.15 ? 0.2 : 0.9;
        w.m.scale.setScalar((6.6 + Math.random() * 2) * Math.max(0.4, 1 - 0.2 * guardEase('witch')));
      }
      w.m.position.set(w.x, seaY(w.x, w.z) + 2.4 + 0.4 * Math.sin(w.ph * 1.3), w.z);
    }
  // her song from her wisp: one note every half second, from its side
  WITCH.nt -= dt;
  if (WITCH.nt < 0 && WITCH.pair) {
    WITCH.nt = 0.3;
    const r = WITCH.pair.find(w => w.real),
      d = Math.hypot(r.x - B.x, r.z - B.z);
    pipStep(WITCH.note++, gdPan(r.x, r.z), 0.11 * clamp(1.4 - d / 140, 0.25, 1), 0.48);
  }
  // through a wisp
  if (WITCH.pair)
    for (const w of WITCH.pair)
      if (Math.hypot(w.x - B.x, w.z - B.z) < 8) {
        for (const q of WITCH.pair) for (const m of [q.m, ...q.tail]) WITCH.g.remove(m);
        WITCH.pair = null;
        if (w.real) {
          WITCH.i++;
          WITCH.L = Math.min(1, WITCH.L + 0.28);
          ping(880);
          if (WITCH.i >= WITCH.N) {
            WITCH.i = WITCH.N;
            if (!WITCH.told) say('', lineFrom('witch.flame') || '');
            WITCH.told = 1;
            WITCH.pair = null;
            return witchFlameOut();
          }
        } else {
          WITCH.bad++;
          WITCH.L -= 0.3;
          thud(0.5);
          say('', WITCH.bad >= 3 ? 'Wrong again.' : 'It gutters out as you touch it. A trick. And the reef is close now. Very close.');
          // the reef comes up ahead
          for (let k = 0; k < 3; k++) {
            const a = B.h + (k - 1) * 0.35,
              x = B.x - Math.sin(a) * 26,
              z = B.z - Math.cos(a) * 26;
            const r = gdRock(x, z, 0.9);
            WITCH.g.add(r);
            WITCH.rocks.push(r);
          }
          if (WITCH.bad >= 3) return witchLost();
        }
        witchPair();
        break;
      }
  // the reefs: rise and fall with the swell, and they bite
  WITCH.hitCd -= dt;
  for (const r of WITCH.rocks) {
    r.position.y = seaY(r.userData.x, r.userData.z) * 0.6;
    if (r.userData.up < 1) {
      r.userData.up = Math.min(1, r.userData.up + dt / 1.1);
      r.position.y -= 5 * (1 - smooth(0, 1, r.userData.up));
    }
    if (WITCH.hitCd < 0 && Math.hypot(r.userData.x - B.x, r.userData.z - B.z) < r.userData.r + 1.2) {
      WITCH.hitCd = 2;
      hullWear(r.userData.soft ? 1 : 2, 'reef');
      B.speed *= r.userData.soft ? 0.65 : 0.3;
      thud(0.8);
      if (!WITCH.bit) say('', 'The reef bites into the hull.');
      WITCH.bit = 1;
    }
  }
  if (WITCH.L <= 0 && WITCH.pair) witchLost();
  // far off the trail: give up
  if (Math.hypot(WITCH.fx - B.x, WITCH.fz - B.z) > 900) {
    GD.on = null;
    gdHud(null);
    witchClear();
    evDone('witch', false, 'You lost her lights.');
    say('', 'The lights go out behind you. Try her again from the harbour at Lantern Bight.');
  }
}
function witchWin() {
  WITCH.to = { x: B.x - Math.sin(B.h) * 22, z: B.z - Math.cos(B.h) * 22 };
  evDone('witch', true, 'Her lantern lets you through.');
  gdWin('witch', 'From under the veil, very gently: “Further than last time. She asked me to turn you round, you know. I never could say no to a child.” Then the lantern goes out, and the raft is gone.', 'The Lantern Witch');
  guardGold();
  setTimeout(witchClear, 5000);
}
GUARD_DEFS.witch = {
  title: 'The Lantern Witch',
  icon: '&#10022;',
  sub: 'after dark, follow her wisps through the reefs',
  note: 'The Lantern Witch keeps the way · follow her wisps',
  mapmaker: '“The next page? The Lantern Witch has it, in a manner of speaking. Nobody passes the reefs at night without her say-so. Go out after dark. Follow her lights. The right ones.”',
  start: witchStart,
  tick: witchTick
};

// =====================================================================
//  THE BELL-RINGER (the Drowned Spires)
//  Never seen: only a rope out of the sky, and the tolls. Four bells hang in arches; sail under one to ring
//  it. The tide rises the whole time (and a little with every toll), and as it rises the arches go under,
//  the low ones first. Pick a route. If the tide wins, the spires go under and the bells fall silent; the
//  water drains back after a while and you can try again.
// =====================================================================
const BELLS = { g: new THREE.Group(), list: [], T: 0 };
scene.add(BELLS.g);
function bellArch(x, z, close) {
  const g = new THREE.Group();
  g.add(propArch());
  const bell = propBell();
  bell.position.set(0, 8.7, 0);
  g.add(bell);
  const glow = gdGlow(0xffd68a, 6);
  glow.position.set(0, 7.6, 0);
  glow.material.opacity = 0;
  g.add(glow);
  g.rotation.y = Math.random() * TAU;
  BELLS.g.add(g);
  return { x, z, close, g, bell, glow, rung: false, sw: 0 };
}
function bellsStart(e) {
  BELLS.g.clear();
  BELLS.list = [];
  const c = gdWater(B.x - Math.sin(B.h) * 160, B.z - Math.cos(B.h) * 160, 0, 60, -6, 60) || {
    x: B.x - Math.sin(B.h) * 160,
    z: B.z - Math.cos(B.h) * 160
  };
  BELLS.c = c;
  const closes = [0.5, 0.68, 0.85, 1.01].sort(() => Math.random() - 0.5);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.random() * 0.6;
    let p = { x: c.x + Math.cos(a) * 95, z: c.z + Math.sin(a) * 95 };
    if (groundH(p.x, p.z) > -4) p = gdWater(c.x, c.z, 60, 140, -4, 40) || p;
    BELLS.list.push(bellArch(p.x, p.z, closes[k]));
  }
  // the rope: out of the sky, into the water, at the heart of it
  BELLS.rope = seaMesh(G => G.frustum(0, 0, 0, 0.12, 0.12, 160, 5, hex('#6b5a3e')));
  BELLS.g.add(BELLS.rope);
  BELLS.T = 0;
  BELLS.down = 0;
  BELLS.rs = 0;
  BELLS.round = 1;
  BELLS.call = null;
  GD.on = 'drown';
  if (typeof markSet === 'function') markSet(c.x, c.z, 'The bells');
  toll(0.3, 0, true);
  evBegin('drown', 'The Bell-Ringer', 'Sail under all four bells before the tide drowns the arches. Low arches go under first. Then he rings, and you answer.', 'danger');
  say('', 'A toll, from nowhere and everywhere. Far above the spires, a rope you can’t see the top of starts to move.');
}
function bellsTick(dt) {
  const L = BELLS.list;
  if (BELLS.down > 0) {
    // drowned: the water drains back, then again
    BELLS.down -= dt;
    BELLS.T = Math.max(0, BELLS.T - dt / 18);
    gdHud('The tide drains back…', BELLS.T, '#6aa0d8');
    if (BELLS.down <= 0) {
      BELLS.T = 0;
      if (BELLS.round === 1) for (const b of L) b.rung = false;
      say('', 'The water has drained back. The arches stand clear again. The rope sways, waiting.');
      toll(0.25, 0, true);
    }
  } else {
    BELLS.T += dt / 200;
    gdHud(BELLS.round === 2 ? 'The tide · follow the bell that calls · ' + BELLS.k + ' of 3' : 'The tide · ' + L.filter(b => b.rung).length + ' of 4 bells', BELLS.T, BELLS.T > 0.75 ? '#d86a4a' : '#6aa0d8');
  }
  // the rope swings with every toll
  BELLS.rs *= Math.exp(-dt * 0.6);
  BELLS.rope.position.set(BELLS.c.x, seaY(BELLS.c.x, BELLS.c.z) - 2, BELLS.c.z);
  BELLS.rope.rotation.set(0.05 * BELLS.rs * Math.sin(time * 1.3), 0, 0.05 * BELLS.rs * Math.cos(time * 1.1) + 0.01 * Math.sin(time * 0.4));
  for (const b of L) {
    // the arch sinks as the tide comes up: clear room under it shrinks to nothing at its level
    const sink = clamp(BELLS.T / b.close, 0, 1.15),
      y = seaY(b.x, b.z) - 7.6 * sink;
    b.g.position.set(b.x, y, b.z);
    b.sw *= Math.exp(-dt * 0.8);
    b.bell.rotation.z = 0.5 * b.sw * Math.sin(time * 3.2);
    b.glow.material.opacity = b === BELLS.call ? 0.8 + 0.2 * Math.sin(time * 5) : b.rung ? 0.55 + 0.2 * Math.sin(time * 2) : 0;
    const open = sink < 0.8 && BELLS.down <= 0;
    if (BELLS.round === 2) {
      if (open && bellsSecond(b, dt)) return;
    } else if (!b.rung && open && Math.hypot(b.x - B.x, b.z - B.z) < 7.5) {
      b.rung = true;
      b.sw = 1;
      BELLS.rs = 1;
      BELLS.T += 0.05;
      toll(0.38, gdPan(b.x, b.z));
      const n = L.filter(q => q.rung).length;
      say('', n === 4 ? '' : ['One.', 'Two. The water climbs a hand higher.', 'Three. One left.'][n - 1]);
      if (n === 4) return bellsAgain();
    }
    // an arch going under, with its bell unrung
    if (BELLS.round === 1 && !b.rung && sink >= 0.8 && !b.told && BELLS.down <= 0) {
      b.told = 1;
      say('', 'An arch goes under, its bell still silent.');
    }
  }
  if (BELLS.T >= 1 && BELLS.down <= 0) {
    BELLS.down = 22;
    for (const b of L) b.told = 0;
    toll(0.4, 0, true);
    say('', 'The tide closes over the spires. The bells you rang fall silent, one by one.');
  }
  if (Math.hypot(BELLS.c.x - B.x, BELLS.c.z - B.z) > 700) {
    GD.on = null;
    gdHud(null);
    BELLS.g.clear();
    evDone('drown', false, 'You left the spires.');
    say('', 'Behind you the rope goes still. Try again from the harbour at ' + MAIN.drown + '.');
  }
}
// the second round: now he rings. One bell calls (it swings, it shines, you hear where it is); answer it, three times
function bellsAgain() {
  const L = BELLS.list;
  BELLS.round = 2;
  BELLS.k = 0;
  BELLS.T = 0;
  for (const b of L) {
    b.close = 1.01; // (the water drops: every arch stands clear)
    b.told = 0;
  }
  BELLS.rs = 1.5;
  toll(0.5, 0, true);
  sayNow('', 'The rope is pulled, hard, from above. The water falls. Now he is the one who rings: go to the bell that calls.');
  bellsCall();
}
function bellsCall() {
  // the next one is never the one you are under, and not the one closest by
  const L = BELLS.list.filter(b => b !== BELLS.call).sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z));
  for (const b of BELLS.list) b.rung = false;
  BELLS.call = L[1 + Math.floor(Math.random() * (L.length - 1))];
  BELLS.ct = 0.8;
  markSet(BELLS.call.x, BELLS.call.z, 'The bell that calls');
}
function bellsSecond(b, dt) {
  const near = Math.hypot(b.x - B.x, b.z - B.z) < 7.5;
  if (b === BELLS.call) {
    BELLS.ct -= dt;
    if (BELLS.ct < 0) {
      BELLS.ct = 2.6;
      b.sw = 1;
      toll(0.24, gdPan(b.x, b.z));
    }
    if (!near) return false;
    BELLS.k++;
    BELLS.T = Math.max(0, BELLS.T - 0.05);
    BELLS.rs = 1;
    toll(0.4, gdPan(b.x, b.z));
    ping(880);
    if (BELLS.k >= 3) {
      BELLS.call = null;
      bellsWin();
      return true;
    }
    bellsCall();
    say('', ['It falls silent, as if satisfied. Another one starts, across the water.', 'Once more. The rope is trembling.'][BELLS.k - 1]);
  } else if (near && !(b.cd > time)) {
    b.cd = time + 12;
    BELLS.T += 0.05;
    thud(0.5);
    say('', again('bellwrong', 'Not that one. The water comes up a hand.'));
  }
  return false;
}
function bellsWin() {
  setTimeout(() => {
    toll(0.5, 0, true);
    setTimeout(() => toll(0.35, 0.4), 700);
  }, 600);
  evDone('drown', true, 'You rang his bells, and answered them.');
  gdWin(
    'drown',
    'Far above, the rope goes slack and falls, and keeps falling, and never lands. A voice like a bell, very far off: “She rang them too, once. Laughing. She asked me to keep this door shut. Go on, then. Don’t tell her I let you.”',
    'The Bell-Ringer'
  );
  setTimeout(() => {
    BELLS.g.clear();
    if (LOG.mark) markClear();
  }, 9000);
}
GUARD_DEFS.drown = {
  title: 'The Bell-Ringer',
  icon: '&#128276;',
  sub: 'ring the four bells before the tide drowns them',
  note: 'The Bell-Ringer holds the channels · ring his four bells',
  mapmaker: '“Can’t draw the next page while the bells are silent. The Bell-Ringer won’t let the channels open till someone rings all four. Before the tide does.”',
  start: bellsStart,
  tick: bellsTick
};

// =====================================================================
//  THE BLACK GALLEON (the Murk)
//  It hunts you through the fog. It is faster than you downwind and slow upwind; its bow gun fires when you
//  are dead ahead of it, and if it catches you it rams. It doesn't know the shallows: lead it onto them and
//  it runs aground. The first time it tears itself loose again, and then it comes for you: one long charge, straight
//  ahead, that you can step out of. The second time it stays. Nobody aboard, ever. On the stern, under the black paint: WREN.
//  Sunk (hull worn right down): you wake at the harbour.
// =====================================================================
const GAL = { g: new THREE.Group(), balls: [] };
scene.add(GAL.g);
function galMesh() {
  const g = galleonShip(); // boat/ship-build.js
  g.userData.glow = [];
  for (const p of g.userData.eyes) {
    const eye = gdGlow(0xff4a2a, 2.6);
    eye.material.blending = THREE.NormalBlending;
    eye.material.fog = false; // (they are what you see first, through any fog)
    eye.position.set(...p);
    g.add(eye);
    g.userData.glow.push(eye);
  }
  const gl = gdGlow(0x7fffa0, 4);
  gl.position.set(0, 7.2, 9.5);
  g.add(gl);
  // under the black paint, faint letters: WREN (shown when she lists over)
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#d8cfb8';
  x.font = 'bold 46px "IM Fell English",Georgia,serif';
  x.textAlign = 'center';
  x.fillText('W R E N', 128, 48);
  const name = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false })
  );
  // (just clear of the timbers, wherever they stick out)
  g.updateMatrixWorld(true);
  let nz = 9.3;
  for (const nx of [-1.8, -0.9, 0, 0.9, 1.8])
    for (const ny of [3.4, 3.72, 4]) {
      const h = new THREE.Raycaster(new THREE.Vector3(nx, ny, 16), new THREE.Vector3(0, 0, -1), 0, 10).intersectObjects(meshesOf(g), false)[0];
      if (h) nz = Math.max(nz, h.point.z + 0.06);
    }
  name.position.set(0, 3.72, nz);
  g.add(name);
  g.userData.name = name;
  g.rotation.order = 'YXZ';
  GAL.g.add(g);
  if (typeof meshyTrack === 'function') meshyTrack('galleon', g);
  return g;
}
function galStart(e) {
  GAL.g.clear();
  GAL.balls = [];
  const a = B.h + Math.PI + (Math.random() - 0.5) * 0.6;
  GAL.x = B.x - Math.sin(a) * 280;
  GAL.z = B.z - Math.cos(a) * 280;
  if (groundH(GAL.x, GAL.z) > -6) {
    const w = gdWater(B.x, B.z, 220, 340, -8, 80);
    if (w) {
      GAL.x = w.x;
      GAL.z = w.z;
    }
  }
  GAL.age = 0;
  GAL.h = Math.atan2(-(B.x - GAL.x), -(B.z - GAL.z));
  GAL.v = 2;
  GAL.m = galMesh();
  GAL.cd = 8;
  GAL.tackT = 0;
  GAL.side = 1;
  GAL.ram = 0;
  GAL.stage = 0; // 1: it has been aground once
  GAL.stuck = 0;
  GAL.off = null;
  GAL.chg = 0; // the charge: 0 not yet, 1 taking aim, 2 coming, 3 done
  GAL.aground = 0;
  GAL.lost = 0;
  GAL.told = {};
  GD.on = 'murk';
  if (typeof foghorn === 'function') foghorn(gdPan(GAL.x, GAL.z), 0.4);
  evBegin('murk', 'The Black Galleon', 'It hunts you. It’s faster downwind, slow upwind. Lead it onto the shallows.', 'danger');
  GAL.nameUp = GAL.nameT = GAL.deep = 0;
  if (GAL.seen) return say('', 'Out of the fog behind you: two red lights, high up, where a ship’s eyes would be. Then the bow.');
  GAL.seen = 1; // (the first time, you see it come)
  const place = dt => {
    GAL.x -= Math.sin(GAL.h) * 7 * dt;
    GAL.z -= Math.cos(GAL.h) * 7 * dt;
    GAL.m.position.set(GAL.x, seaY(GAL.x, GAL.z) - 0.4, GAL.z);
    GAL.m.rotation.set(0.05 * Math.sin(time * 0.9), GAL.h, 0.06 * Math.sin(time * 0.6));
  };
  place(0);
  const far = { x: GAL.x, z: GAL.z };
  cutPlay(
    [
      CAP.t > 0 ? null : {
        cut: 'fade', grade: 'dark', lens: [32, 24], shake: 0.2, hush: 1, sail: true, min: 5,
        from: cutFace(B.hero, { d: 2.8, a: 0.4, h: -0.3 }), look: cutEyes(B.hero, -0.04), lines: ['', 'Out of the fog behind you…'],
        on: () => { cineSfx('sub', 0.3); foghorn(0, 0.25); }, at: [[0.5, () => { HB.look = { x: GAL.x, z: GAL.z }; HB.lookT = 6; cineSfx('groan', 0.4); }]]
      },
      {
        // two lights. They blink out of the grey, and they are too high up.
        grade: 'dark', lens: [16, 10], shake: 0.25, hush: 0.95, slow: 0.8, min: 5, tick: dt => { place(dt); GAL.m.userData.glow.forEach(q => q.scale.setScalar(5 + 1.5 * Math.sin(time * 7))); },
        from: cutBoat(1, -11, 1.8), look: () => [GAL.x, 6, GAL.z], lines: ['Two red lights, high up, where a ship’s eyes would be.'], on: () => { cineSfx('heart', 0.4, 0.5); cineSfx('heart', 0.45, 1.8); cineSfx('heart', 0.5, 2.8); cineSfx('riser', 0.3, 0.6); }
      },
      {
        // then the bow
        grade: 'dark', lens: [70, 60], shake: 0.9, slow: 0.4, hush: 0.3, min: 5, roll: [-0.06, -0.18], tick: place,
        from: cutOn(() => GAL.m, 4.6, 0.7, -21), to: cutOn(() => GAL.m, 3.4, 0.9, -16), look: cutOn(() => GAL.m, 0, 6.5, -6),
        lines: ['Then the bow.'], on: () => { cineSfx('braam', 0.6); foghorn(0, 0.5); SHAKE = 1; }, at: [[0.5, () => flashNow()]]
      }
    ],
    () => {
      GAL.x = far.x;
      GAL.z = far.z;
      say('', 'It is hunting you. Head for the shallows.');
    }
  );
}
function galTick(dt) {
  const dx = B.x - GAL.x,
    dz = B.z - GAL.z,
    d = Math.hypot(dx, dz),
    toB = Math.atan2(-dx, -dz);
  if (GAL.aground) return galGround(dt);
  if (GAL.stuck > 0 || GAL.off) return galStuck(dt);
  GAL.age += dt;
  // sail toward you as well as the wind lets it: square-rigged, it can't point high
  const NG = 1.1;
  let want = toB;
  const rel = wrapA(toB - WIND.wf);
  if (Math.abs(rel) < NG) {
    GAL.tackT -= dt;
    if (GAL.tackT < 0) {
      GAL.tackT = 22;
      GAL.side = Math.sign(rel) || -GAL.side;
    }
    want = WIND.wf + GAL.side * NG;
  }
  // the charge: it takes aim (horn, eyes), then comes straight at where you were. It can't turn. Once only
  if (GAL.stage && !GAL.chg && GAL.age > 6 && d < 230 && d > 60) {
    GAL.chg = 1;
    GAL.ct = 3.2;
    foghorn(gdPan(GAL.x, GAL.z), 0.6);
    sayNow('', 'The red eyes open wide. It’s going to ram. Wait for it, then turn out of its way!');
  }
  if (GAL.chg === 1 || GAL.chg === 2) {
    GAL.ct -= dt;
    if (GAL.chg === 1) {
      GAL.h += clamp(wrapA(toB - GAL.h), -0.9 * dt, 0.9 * dt);
      GAL.v += (1.5 - GAL.v) * Math.min(1, dt);
      if (GAL.ct <= 0) {
        GAL.chg = 2;
        GAL.ct = clamp(d / 14 + 3, 5, 14);
        thud(1);
        SHAKE = 0.6;
      }
    } else {
      GAL.v += (14 - GAL.v) * Math.min(1, dt * 0.9);
      if (GAL.ct <= 0) {
        GAL.chg = 3;
        GAL.age = 9;
        if (GAL.ram < 0) say('', 'It thunders past, and it takes a long time to turn. The shallows, now!');
      }
    }
  } else GAL.h += clamp(wrapA(want - GAL.h), -0.35 * dt, 0.35 * dt);
  const ar = Math.abs(wrapA(GAL.h - WIND.wf)),
    top = (D.sail.speed || 8) * Math.max(0.35, WIND.ws),
    k = ar < NG ? 0.3 : ar < 1.6 ? 0.55 : ar < 2.3 ? 0.9 : 1.2;
  const tgt = top * k * (d > 600 ? 1.15 : 1);
  if (GAL.chg !== 1 && GAL.chg !== 2) GAL.v += (tgt - GAL.v) * Math.min(1, dt * 0.35);
  GAL.x -= Math.sin(GAL.h) * GAL.v * dt;
  GAL.z -= Math.cos(GAL.h) * GAL.v * dt;
  GAL.m.position.set(GAL.x, seaY(GAL.x, GAL.z) - 0.4, GAL.z);
  // (her eyes: they narrow and flare as she closes in)
  GAL.m.userData.glow.forEach((q, i) => q.scale.setScalar((2.2 + 2.2 * clamp(1 - d / 160, 0, 1)) * (0.85 + 0.15 * Math.sin(time * 9 + i * 2)) * (GAL.chg === 1 || GAL.chg === 2 ? 2 : 1)));
  GAL.m.rotation.set(0.04 * Math.sin(time * 0.9), GAL.h, -0.05 * Math.sign(wrapA(GAL.h - WIND.wf)));
  gdHud((GAL.chg === 1 || GAL.chg === 2 ? 'It is ramming · ' : GAL.stage ? 'The Black Galleon, holed · ' : 'The Black Galleon · ') + Math.round(d) + ' m', clamp(1 - d / 400, 0, 1), '#d8503a');
  if (!GAL.told.up && d < 200) {
    GAL.told.up = 1;
    say('', 'Too fast to run from downwind. Head up into the wind: it can’t follow you there. And find the shallows.');
  }
  // the bow gun: when you are dead ahead
  GAL.cd -= dt;
  const off = Math.abs(wrapA(toB - GAL.h));
  if (GAL.chg !== 1 && GAL.chg !== 2 && GAL.cd < 0 && off < 0.22 && d < 170 && d > 25) {
    GAL.cd = 8;
    const t = 1.8;
    GAL.balls.push({ x: GAL.x, z: GAL.z, tx: B.x - Math.sin(B.h) * (B.speed || 0) * 0.3, tz: B.z - Math.cos(B.h) * (B.speed || 0) * 0.3, t: 0, T: t, m: gdGlow(0xffa060, 1.6) });
    {
      const b = GAL.balls[GAL.balls.length - 1];
      GAL.g.add(b.m);
      // a red ring where it will land: steer out of it
      b.ring = softRing(5.2, 7.3, { color: 0xff3a1a, opacity: 0.8, torn: 0.2 });
      b.ring.position.set(b.tx, seaY(b.tx, b.tz) + 0.15, b.tz);
      GAL.g.add(b.ring);
    }
    thud(0.6);
    if (!GAL.told.gun) {
      GAL.told.gun = 1;
      sayNow('', 'Its bow gun! Steer out of the red ring. Never sail dead ahead of it.');
    }
  }
  for (const b of GAL.balls.slice()) {
    b.t += dt;
    const f = b.t / b.T,
      x = b.x + (b.tx - b.x) * f,
      z = b.z + (b.tz - b.z) * f;
    b.m.position.set(x, 3 + 10 * Math.sin(f * Math.PI), z);
    if (f >= 1) {
      GAL.g.remove(b.m);
      if (b.ring) GAL.g.remove(b.ring);
      GAL.balls.splice(GAL.balls.indexOf(b), 1);
      splash(b.tx, b.tz, 0.4);
      if (Math.hypot(B.x - b.tx, B.z - b.tz) < 7) {
        hullWear(8, 'cannon');
        thud(0.9);
        say('', again('hit', 'A hit. Splinters fly.'));
      }
    }
  }
  // the ram
  GAL.ram -= dt;
  if (d < 12 && GAL.ram < 0) {
    GAL.ram = 25; // (after that it only scrapes past: one ram is what you remember)
    hullWear(GAL.chg === 2 ? 16 : 8, 'ram');
    if (GAL.chg === 2) GAL.ct = Math.min(GAL.ct, 1.5);
    thud(1);
    B.speed = Math.max(B.speed, 4);
    B.h = toB + Math.PI + (Math.random() - 0.5);
    GAL.v = 0.5;
    sayNow('', 'It rams you. Wood screams. Get away from it!');
  }
  // onto the shallows: it never learned them
  const fx = GAL.x - Math.sin(GAL.h) * 9,
    fz = GAL.z - Math.cos(GAL.h) * 9;
  // (a deep keel: shallow water anywhere along her length or beside her)
  let shoal = groundH(fx, fz) > -3.5;
  for (let k = 0; k < 4 && !shoal; k++) {
    const a = GAL.h + (k * Math.PI) / 2;
    shoal = groundH(GAL.x - Math.sin(a) * 14, GAL.z - Math.cos(a) * 14) > -3;
  }
  if (GAL.age > 8 && shoal && !GAL.stage) {
    GAL.stage = 1;
    GAL.stuck = 9;
    GAL.v = 0;
    thud(1);
    SHAKE = 0.6;
    cineSfx('groan', 0.6);
    say('', 'It runs onto the shallows with a groan you feel in your teeth. But the black sails keep pulling.');
    return;
  }
  if (GAL.age > 8 && shoal) {
    GAL.aground = 0.01;
    thud(1);
    say('', 'A long grinding groan in the fog. The black ship has run onto the shallows.');
    return;
  }
  // sunk
  if (LOG.hull < 10) {
    GD.on = null;
    gdHud(null);
    evDone('murk', false, 'The black ship caught you.');
    gdFade('The black hull closes over you, and the fog, and then nothing.', () => {
      GAL.g.clear();
      gdToHarbour(MAIN.murk);
      LOG.hull = Math.max(LOG.hull, 70);
      say('', 'You wake on the quay at ' + MAIN.murk + '. Somebody has pulled your boat in, and mended what they could. Nobody will say who.');
    }, 2200);
    return;
  }
  // lost in the fog: it finds you again
  if (d > 1100) {
    GAL.lost += dt;
    if (GAL.lost > 15) {
      GAL.lost = 0;
      const a = B.h + Math.PI;
      const w = gdWater(B.x - Math.sin(a) * 320, B.z - Math.cos(a) * 320, 0, 120, -8, 40);
      GAL.x = w ? w.x : B.x - Math.sin(a) * 320;
      GAL.z = w ? w.z : B.z - Math.cos(a) * 320;
      GAL.age = 0;
      say('', 'You thought you’d lost it. The red lights come out of the fog behind you again.');
    }
  } else GAL.lost = 0;
}
// hung up on the shallows for a moment, and then off again, stern first, with a hole in her
function galStuck(dt) {
  if (GAL.stuck > 0) {
    GAL.stuck -= dt;
    GAL.m.rotation.set(0.1 + 0.02 * Math.sin(time * 7), GAL.h, 0.1 + 0.03 * Math.sin(time * 5));
    GAL.m.position.y = seaY(GAL.x, GAL.z) - 0.2;
    gdHud('It hangs on the shallows', 1 - GAL.stuck / 9, '#d8503a');
    if (GAL.stuck <= 0) {
      const w = gdWater(GAL.x, GAL.z, 45, 90, -8, 60) || { x: GAL.x + Math.sin(GAL.h) * 60, z: GAL.z + Math.cos(GAL.h) * 60 };
      GAL.off = w;
      thud(1);
      splash(GAL.x, GAL.z, 1);
      say('', 'Something tears. It drags itself loose, and turns. Lower in the water now. Angrier.');
    }
    return;
  }
  const dx = GAL.off.x - GAL.x,
    dz = GAL.off.z - GAL.z,
    r = Math.hypot(dx, dz);
  if (r < 4) {
    GAL.off = null;
    GAL.age = 0;
    GAL.v = 1;
    return;
  }
  GAL.x += (dx / r) * 7 * dt;
  GAL.z += (dz / r) * 7 * dt;
  GAL.h += clamp(wrapA(Math.atan2(-(B.x - GAL.x), -(B.z - GAL.z)) - GAL.h), -0.5 * dt, 0.5 * dt);
  GAL.m.position.set(GAL.x, seaY(GAL.x, GAL.z) - 0.7, GAL.z);
  GAL.m.rotation.set(0.05, GAL.h, 0.08);
}
function galGround(dt) {
  GAL.aground += dt;
  const t = GAL.aground;
  GAL.deep = (GAL.deep || 0) + (CUT.on ? 0 : dt); // (she waits with sinking until you have read her name)
  GAL.m.position.set(GAL.x, seaY(GAL.x, GAL.z) - 0.4 - Math.min(2.5, GAL.deep * 0.15), GAL.z);
  GAL.m.rotation.set(0.12 * Math.min(1, t / 4), GAL.h, Math.min(0.3, t * 0.12) + 0.25 * Math.min(1, GAL.deep / 12));
  GAL.m.userData.name.material.opacity = Math.max(smooth(9, 15, t), GAL.nameUp ? (GAL.nameT = Math.min(1, (GAL.nameT || 0) + dt * 0.7)) : 0) * 0.9;
  gdHud(null);
  if (t > 2.5 && !GAL.told.name) {
    GAL.told.name = 1;
    evDone('murk', true, 'It ran aground.');
    const sx = GAL.x + Math.sin(GAL.h) * 9,
      sz = GAL.z + Math.cos(GAL.h) * 9;
    if (typeof cutPlay === 'function')
      cutPlay([
        {
          cut: 'none', grade: 'dark', lens: [66, 56], shake: 1, slow: 0.45, hush: 0.2, min: 4.4, roll: [0.05, 0.18],
          from: cutAt(GAL.x - Math.sin(GAL.h) * 21 + Math.cos(GAL.h) * 7, GAL.z - Math.cos(GAL.h) * 21 - Math.sin(GAL.h) * 7, 1), look: cutOn(GAL.m, 0, 6, 0),
          lines: ['It lists over, slowly.'], on: () => { cineSfx('groan', 0.7); cineSfx('boom', 0.5); cineSfx('braam', 0.4, 0.5); SHAKE = 1; }, at: [[0.5, () => thud(1)]]
        },
        {
          grade: 'dark', lens: [44, 30], shake: 0.25, hush: 0.9, slow: 0.7,
          from: cutOn(GAL.m, 2.6, 9, 14), to: cutOn(GAL.m, 1.6, 8, 11.5), look: cutOn(GAL.m, 0, 4.5, 0),
          lines: ['Nobody comes on deck. There is nobody aboard. There never was.'], on: () => cineSfx('breath', 0.3)
        },
        {
          // the stern, very slowly
          grade: 'dark', lens: [34, 17], shake: 0.12, hush: 1, slow: 0.7, min: 7,
          from: cutAt(sx + Math.sin(GAL.h) * 26, sz + Math.cos(GAL.h) * 26, 5), to: cutAt(sx + Math.sin(GAL.h) * 16, sz + Math.cos(GAL.h) * 16, 3), look: () => cutOn(GAL.m, 0, 3.72, 9.3)(),
          lines: ['On the stern, under the black paint, faint letters show through:', '<b>W R E N</b>'],
          at: [[0.55, () => { GAL.nameUp = 1; cineSfx('sub', 0.5); cineSfx('heart', 0.4, 0.9); cineSfx('heart', 0.45, 2); }]]
        },
        CAP.t > 0 ? null : {
          grade: 'dark', lens: [28, 20], shake: 0.15, hush: 1, min: 3.6,
          from: cutFace(B.hero, { d: 2.7, a: 0.35, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: ['']
        }
      ]);
  }
  if (t > 14 && !GAL.told.win) {
    GAL.told.win = 1;
    gdWin('murk', 'The fog takes it, a piece at a time. From somewhere in the grey, a creak like a word: “Home.” It doesn’t sound like a threat. It sounds like somebody pleading.', 'The Black Galleon');
  }
  if (t > 30) GAL.g.clear();
}
// (after the win GD.on is cleared, so keep its last moments going here)
SEA_TICKS.push(dt => {
  if (!GD.on && GAL.aground && GAL.aground < 31 && GAL.m && GAL.m.parent) galGround(dt);
});
GUARD_DEFS.murk = {
  title: 'The Black Galleon',
  icon: '&#9760;',
  sub: 'it hunts you in the fog · lead it onto the shallows',
  note: 'The Black Galleon hunts these waters · run it aground',
  mapmaker: '“No page till that black ship’s gone. It hunts anything with a sail. It’s faster than you with the wind behind it, mind. Not into it. And it doesn’t know the shallows.”',
  start: galStart,
  tick: galTick
};
// old saves already past a guardian's sea: count it as beaten
function gdOld() {
  for (const s of Object.keys(GUARD_DEFS)) if (s !== 'frost' && SEA_ORDER.indexOf(s) < (LOG.open || 1) - 1 && !LOG.guard[s]) LOG.guard[s] = -1;
}
gdOld();
SEA_TICKS.push(() => {
  if (!GD.old) {
    GD.old = 1;
    gdOld();
  }
});
