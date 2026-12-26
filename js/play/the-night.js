// =====================================================================
//  THE NIGHT: the memory under the Ember Arch, played, not told.
//   You sail the Wren. Pip is at the bow: "Faster, Papa!" And it is lovely, and you go faster, because the game has always
//   liked it when you do. It gets dark, it starts to blow, Vane says reef. You can press Reef as often as you like:
//   his hand shakes it out again. Then the wave; then you hold on to her, with your own thumb, as long as you can.
//   nightPlay(done)      from the reveal (play/guardians2.js)
//   thumbHold(o)         a place to press and hold. Also used at the very end (play/ending.js), where it is you who lets go
// =====================================================================
const NT = { on: false };
// o: { text, white, tick(held seconds, is held now, seconds since it came up), up(held seconds) } -> { close, words(t) }
function thumbHold(o) {
  const d = document.createElement('div');
  d.id = 'thumb';
  d.className = o.white ? 'white' : '';
  d.innerHTML = '<p></p><div class="rg"><i></i></div><span>' + (o.text || '') + '</span>';
  document.body.append(d);
  void d.offsetWidth;
  d.classList.add('in');
  const S = { d, held: 0, on: false, t: 0, dead: false };
  const down = ev => {
    if (ev) ev.preventDefault();
    if (S.dead || S.on) return;
    S.on = true;
    S.held = 0;
    d.classList.add('hold');
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
  };
  const up = lost => {
    if (S.dead || !S.on) return;
    S.on = false;
    d.classList.remove('hold');
    // (a hand the phone took away, a call or a gesture, did not let go)
    if (!lost && o.up) o.up(S.held);
  };
  d.addEventListener('pointerdown', ev => {
    try { d.setPointerCapture(ev.pointerId); } catch (e) {}
    down(ev);
  });
  d.addEventListener('pointerup', () => up(false));
  d.addEventListener('pointercancel', () => up(true));
  d.addEventListener('contextmenu', ev => ev.preventDefault());
  const kd = ev => (ev.code === 'Space' || ev.code === 'Enter') && !ev.repeat && down(ev),
    ku = ev => (ev.code === 'Space' || ev.code === 'Enter') && up(false),
    bl = () => up(true);
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  addEventListener('blur', bl);
  S.words = t => {
    const p = d.querySelector('p');
    if (p._t === t) return;
    p._t = t;
    p.style.opacity = 0;
    setTimeout(() => {
      if (p._t !== t) return;
      p.innerHTML = t ? cutWords(t) : '';
      p.style.opacity = 1;
    }, 380);
  };
  S.close = () => {
    if (S.dead) return;
    S.dead = true;
    removeEventListener('keydown', kd);
    removeEventListener('keyup', ku);
    removeEventListener('blur', bl);
    d.classList.remove('in');
    setTimeout(() => d.remove(), 700);
    THUMB.s = null;
  };
  S.o = o;
  THUMB.s = S;
  return S;
}
const THUMB = { s: null };
// (on a clock of its own: slow motion, a page left open or a menu must never leave you standing here)
setInterval(() => {
  const S = THUMB.s,
    now = performance.now(),
    r = Math.min(0.2, (now - (THUMB.t || now)) / 1000);
  THUMB.t = now;
  if (!S || S.dead || document.hidden) return;
  S.t += r;
  if (S.on) S.held += r;
  S.d.style.setProperty('--h', Math.min(1, S.held / 3).toFixed(2));
  if (S.o.tick) S.o.tick(S.held, S.on, S.t);
}, 50);
// ---------- the Wren under you, for a while ----------
function nightWren(on) {
  if (on) {
    NT.till = B.till.position.clone();
    NT.had = END.boarded;
    if (!NT.had) wrenBoard();
    return;
  }
  if (NT.had || !END.wren) return;
  for (const c of END.hid || []) c.visible = c.userData.wrenVis !== false;
  END.wren.traverse(o => {
    const i = BLIGHT.list.indexOf(o);
    if (i >= 0) BLIGHT.list.splice(i, 1);
  });
  boat.remove(END.wren);
  END.wren = null;
  END.boarded = false;
  B.till.position.copy(NT.till);
}
{
  const _k = boatSpeedK;
  boatSpeedK = function () {
    return _k.apply(this, arguments) * (NT.on ? 1.3 : 1);
  };
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if (!NT.on) return;
    WIND.wf = NT.h + Math.PI * 0.66;
    WIND.ws = NT.ws;
  };
}
// a long clear run of water, somewhere not too far off
function nightWater() {
  let best = null;
  for (let k = 0; k < 260; k++) {
    const a = Math.random() * TAU,
      r = 200 + Math.random() * 1500,
      x = B.x + Math.cos(a) * r,
      z = B.z + Math.sin(a) * r;
    if (groundH(x, z) > -8 || gateDepth(x, z) > -200) continue;
    for (let q = 0; q < 4; q++) {
      const h = Math.random() * TAU;
      let ok = 0;
      for (let s = 60; s <= 1200; s += 60) {
        const px = x - Math.sin(h) * s,
          pz = z - Math.cos(h) * s;
        if (groundH(px, pz) > -8 || ISL.some(e => Math.hypot(e.o.x - px, e.o.z - pz) < e.o.r + 130) || gateDepth(px, pz) > -120) break;
        ok = s;
      }
      if (!best || ok > best.ok) best = { x, z, h, ok };
    }
    if (best && best.ok >= 1200) break;
  }
  return best || { x: B.x, z: B.z, h: B.h };
}
const ntLine = (k, i) => (LINES.sec['night.' + k] || [])[i] || '';
function nightPlay(done) {
  Object.assign(NT, { on: true, done, t: 0, ph: 'go', sc: 0, mark: 0, li: 0, st: 0, ws: 0.62, un: 0, tries: 0, say: 0, warn: 0, back: { x: B.x, z: B.z, h: B.h, tod: WX.tod, reef: B.reef } });
  const w = nightWater();
  B.x = w.x;
  B.z = w.z;
  B.h = NT.h = w.h;
  B.speed = 5;
  if (B.reef) $('bReef').click();
  if (B.anchor) toggleAnchor();
  B.anchor = false;
  GD.on = 'night';
  document.body.classList.add('ntOn');
  TRF.g.visible = false;
  nightWren(true);
  if (HERT.m) HERT.m.visible = false;
  WX.tod = 0.735;
  const P = (NT.pip = pipFigure()),
    V = (NT.vane = vaneFigure());
  P.position.set(0.32, 1.12, -1.75);
  P.rotation.y = Math.PI;
  V.position.set(-0.62, 0.62, 2.35);
  V.rotation.y = Math.PI - 0.5;
  P.userData.meshyKeep = V.userData.meshyKeep = true;
  castAct(P, 'joy');
  castAct(V, 'idle');
  boat.add(P, V);
  setTimeout(() => pipSong({ v: 0.05, step: 0.24, phrases: 2 }), 900);
  cutPlay(
    [
      {
        cut: 'white', grade: 'gold', lens: [50, 40], shake: 0.2, sail: true, hush: 0.3, min: 5,
        from: cutBoat(-8, 6, 1), to: cutBoat(-6, 8, 1.6), look: cutBoat(0, -1, 2), lines: [ntLine('open', 0), ntLine('open', 1)]
      },
      {
        grade: 'gold', lens: [34, 26], shake: 0.25, sail: true, hush: 0.3, min: 5,
        from: cutFace(P, { d: 2.8, a: 0.5, h: 0.05 }), look: cutEyes(P, -0.05), lines: [ntLine('open', 2), ntLine('open', 3), ntLine('open', 4)], on: () => castAct(P, 'joy')
      }
    ],
    () => {
      B.speed = Math.max(B.speed, 5);
      NT.mine = true;
      evBanner('That evening', 'Sail her as fast as she will go.', 'calm', 4.5);
      NT.mine = false;
    }
  );
}
const ntSpeak = (who, t) => {
  if (!t) return;
  NT.mine = true;
  sayNow(who, t);
  NT.mine = false;
};
// (nobody else talks tonight: no tips, no sightings, no logbook lines)
{
  const _s = say,
    _n = sayNow,
    _e = evShow;
  say = function () {
    if (!NT.on) return _s.apply(this, arguments);
  };
  sayNow = function () {
    if (!NT.on || NT.mine) return _n.apply(this, arguments);
  };
  evShow = function () {
    if (!NT.on || NT.mine) return _e.apply(this, arguments);
  };
}
function nightTick(dt) {
  if (!NT.on || CUT.on) return;
  NT.t += dt;
  NT.say -= dt;
  const P = NT.pip,
    V = NT.vane;
  // nothing knocks her down: she is a very good boat, and he is very sure of himself
  B.knock = 0;
  B.overT = 0;
  if (NT.ph === 'go') {
    WX.tod = 0.735 + Math.min(0.03, NT.t * 0.001);
    NT.ws = 0.62 + Math.min(0.28, NT.t * 0.012);
    NT.sc += Math.max(0, B.speed - 3) * dt;
    const k = Math.min(1, NT.sc / 190);
    gdHud('Faster', k, '#ffd98a');
    const m = Math.floor(k * 4.001);
    if (m > NT.mark && NT.say < 0) {
      NT.mark = m;
      NT.say = 3.6;
      castAct(P, 'joy');
      seaPop('Faster!', 'gold');
      whLaugh(-0.1);
      ping(620 + m * 110);
      const L = ntLine('fast', NT.li++).split('|');
      ntSpeak(L[0], L[1]);
      if (L[2]) setTimeout(() => NT.on && NT.ph === 'go' && ntSpeak('Vane', L[2]), 2100);
    }
    // (and if you dawdle, she lets you know)
    if (NT.say < -9) {
      NT.say = 2;
      ntSpeak('Pip', ntLine('slow', Math.floor(NT.t / 9) % 2));
    }
    if ((k >= 1 && NT.say < 0 && NT.t > 22) || NT.t > 48) {
      NT.ph = 'blow';
      NT.t = 0;
      NT.say = 2.5;
      NT.li = 0;
      gdHud(null);
      castAct(P, 'idle');
      castAct(V, 'hold');
      if (typeof foghorn === 'function') cineSfx('groan', 0.25);
    }
    return;
  }
  if (NT.ph === 'blow') {
    // it comes up fast
    const k = Math.min(1, NT.t / 26);
    WX.tod = 0.765 + 0.05 * k;
    NT.st = 0.75 * smooth(0, 1, k);
    CINE.storm = NT.st;
    NT.ws = 0.95 + 0.45 * k;
    if (NT.say < 0) {
      const L = LINES.sec['night.blow'] || [];
      if (NT.warn < L.length) {
        const [w, t] = L[NT.warn++].split('|');
        ntSpeak(w, t);
        castAct(w === 'Pip' ? P : V, w === 'Pip' ? 'idle' : 'point', 2.5);
        castLook(P, w === 'Pip' ? { x: B.x, y: B.y + 1.4, z: B.z } : null);
        NT.say = 5;
        if (NT.warn > 2) cineSfx('heart', 0.3, 0.5);
      }
    }
    // you can take the reef in. His hand shakes it out
    if (B.reef && !NT.un) NT.un = 2.1;
    if (NT.un) {
      NT.un -= dt;
      if (NT.un <= 0) {
        NT.un = 0;
        if (B.reef) $('bReef').click();
        ntSpeak('', ntLine('unreef', Math.min(NT.tries, 2)));
        NT.tries++;
        NT.say = Math.max(NT.say, 3.4);
      }
    }
    if (NT.t > 31) nightWave();
  }
}
function nightWave() {
  NT.ph = 'wave';
  LOG.story.reefTry = NT.tries;
  gdHud(null);
  const P = NT.pip,
    V = NT.vane,
    h = B.h;
  castLook(P, null);
  const wall = (H, D) => () => {
    TER.hold = 1;
    TER.at = { x: B.x, z: B.z };
    Object.assign(TER, { ph: 'memory', H, D, a: h, curl: 0.8, brk: 0.2 });
    terFlash(1.4);
  };
  const tick = dt => {
    TER.at = { x: B.x, z: B.z };
    if (TER.H > 0) TER.H = Math.min(84, TER.H + dt * 7);
    WX.tod = 0.775;
    if ((NT.fl = (NT.fl || 0) - dt) < 0) {
      NT.fl = 0.5 + Math.random() * 0.9; // (lightning, far off: it is what you see her by)
      terFlash(0.8);
    }
  };
  cutPlay(
    [
      {
        cut: 'white', grade: 'memory', lens: [70, 60], shake: 1, slow: 0.55, storm: 1, hush: 0.3, min: 4.4, roll: [-0.08, -0.2], tick,
        from: cutBoat(5, -11, 1.4), look: () => [B.x - Math.sin(h) * 22, 17, B.z - Math.cos(h) * 22],
        lines: [ntLine('wave', 0)], on: () => { wall(58, 66)(); cineSfx('boom', 0.6); cineSfx('braam', 0.5); }, at: [[0.5, () => terFlash(1.4)]]
      },
      {
        grade: 'memory', lens: [34, 26], shake: 0.9, slow: 0.5, storm: 1, hush: 0.5, tick, roll: [0.1, 0.02], min: 3.4,
        from: cutFace(V, { d: 2.9, a: 0.4, h: 0 }), look: cutEyes(V, -0.05), lines: [ntLine('wave', 1)], on: () => castAct(V, 'reach')
      },
      {
        grade: 'memory', lens: [32, 22], shake: 0.6, slow: 0.5, storm: 1, hush: 0.9, tick, roll: [0.02, -0.12], min: 3,
        from: cutFace(P, { d: 2.7, a: 0.15, h: 0.4 }), look: cutEyes(P, -0.1), lines: [ntLine('wave', 2)], on: () => { P.rotation.y = 0.2; castAct(P, 'reach'); cineSfx('heart', 0.5); }
      }
    ],
    () => nightHold(tick, wall)
  );
}
function nightHold(tick, wall) {
  const P = NT.pip;
  let over = false;
  const shot = () =>
    cutPlay(
      [{
        cut: 'none', grade: 'memory', lens: [22, 15], shake: 0.6, slow: 0.4, storm: 1, hush: 1, min: 60, hold: 60, tick, roll: [-0.1, -0.2],
        from: cutFace(P, { d: 2.6, a: 0.05, h: 0.5 }), look: cutEyes(P, -0.12), lines: ['']
      }],
      () => !over && shot() // (a tap on the black edge does not skip this)
    );
  shot();
  const end = () => {
    if (over) return;
    over = true;
    T.close();
    if (navigator.vibrate) try { navigator.vibrate(0); } catch (e) {}
    cutFade('#f4f4f0', 0, 0.2).style.opacity = 1;
    cineSfx('sub', 0.7);
    setTimeout(() => {
      cutEnd();
      nightEnd();
    }, 500);
  };
  let beat = 0;
  const T = thumbHold({
    text: 'hold on to her',
    tick: (held, on, t) => {
      if (over) return;
      if (on && held > beat) {
        beat = held + Math.max(0.28, 0.9 - held * 0.16);
        cineSfx('heart', 0.6);
        if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) {}
      }
      // you hold on as long as anyone could. It makes no difference
      if (held > 4.2 || t > 14) end();
    },
    up: () => (beat = 0)
  });
}
function nightEnd() {
  TER.hold = undefined;
  TER.at = null;
  TER.k = 0;
  TER.H = 0;
  TER.ph = '';
  CINE.storm = undefined;
  WX.stS = 0;
  storyScene([ntLine('after', 0), ntLine('after', 1), ntLine('after', 2)], () => {
    castDrop(NT.pip);
    castDrop(NT.vane);
    nightWren(false);
    TRF.g.visible = true;
    if (HERT.m) HERT.m.visible = true;
    NT.on = false;
    document.body.classList.remove('ntOn');
    GD.on = null;
    const b = NT.back;
    B.x = b.x;
    B.z = b.z;
    B.h = b.h;
    B.speed = 0;
    WX.tod = b.tod;
    if (B.reef) $('bReef').click();
    $('cutFade').style.opacity = 0;
    const f = NT.done;
    NT.done = null;
    f && f();
  });
}
GUARD_DEFS.night = { title: '', sub: '', note: '', tick: nightTick };
// ---------- the very end: your hand is on the tiller ----------
// nobody tells you to let go. It waits
function letGo(done) {
  const L = LINES.sec['letgo.hold'] || [''];
  let ok = false,
    asked = false,
    i = -1;
  const T = thumbHold({
    white: true,
    text: 'press and hold',
    tick: (held, on, t) => {
      if (ok) return;
      if (!on) {
        if (t < 0.5 || asked) return;
        asked = true;
        return T.words(ntLetgo('ask'));
      }
      const k = Math.min(L.length - 1, Math.floor(held / 4.2));
      if (k > i) {
        i = k;
        T.words(L[k]);
        cineSfx('heart', 0.35);
        if (/last note/.test(L[k])) setTimeout(() => whHer(3, { v: 0.08, step: 0.36 }), 900);
      }
      if (held > 2.4) T.d.querySelector('span').style.opacity = 0;
    },
    up: held => {
      if (ok) return;
      if (held < 2.4) {
        i = -1;
        return T.words(ntLetgo('early'));
      }
      ok = true;
      T.words(ntLetgo('done'));
      T.d.classList.add('gone');
      cineSfx('breath', 0.5);
      // one breath, and then nothing at all; and the first thing there is after that is the wind (audio/silence.js)
      setTimeout(() => {
        END.let = 1;
        dreadWhoosh();
      }, 1900);
      setTimeout(() => {
        done && done();
        setTimeout(() => T.close(), 500);
      }, 3400);
    }
  });
}
const ntLetgo = k => (LINES.sec['letgo.' + k] || [''])[0];
{
  const st = document.createElement('style');
  st.textContent =
    'body.ntOn :is(#seaPill,#markPin,#evPin,#qhud,#coin,#rankB,#hint,#place,#seaName,.seaPill,.rb:not(#bReef)){display:none!important}' +
    "#thumb{position:fixed;inset:0;z-index:75;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 34px 12vh;opacity:0;transition:opacity .7s;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;color:#efe6d0;text-align:center;font:italic 20px/1.5 'IM Fell English',Georgia,serif}" +
    '#thumb.in{opacity:1}#thumb.white{background:rgba(248,246,240,.985);color:#2b2118}#thumb p{min-height:7em;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;column-gap:.3em;margin:0 0 6vh;max-width:460px;transition:opacity .38s}' +
    '#thumb .rg{width:104px;height:104px;border-radius:50%;border:2px solid currentColor;opacity:.75;position:relative;transition:transform .4s,opacity 1.6s;animation:thP 2.2s ease-in-out infinite}#thumb .rg i{position:absolute;inset:14px;border-radius:50%;background:currentColor;opacity:calc(.12 + .5*var(--h,0));transform:scale(calc(.6 + .4*var(--h,0)))}' +
    '#thumb.hold .rg{transform:scale(.93);animation:none;opacity:1}#thumb span{margin-top:14px;font-size:15px;opacity:.7;transition:opacity 1s}#thumb.gone .rg{opacity:0;transform:scale(2.4)}#thumb.gone span{opacity:0!important}@keyframes thP{50%{transform:scale(1.06)}}';
  document.head.append(st);
}
