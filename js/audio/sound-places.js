// =====================================================================
//  SOUNDS FOR THE NEW THINGS AT SEA (all made live, like the rest)
//   lighthouses: a bell on the rock, a low horn at night when he has oil · the floating market: a little
//   marimba tune from the barges · a convoy under attack: cannon · fishing fleets: gulls · the navy: two
//   strokes of the ship's bell · the landmarks: a deep hum (the Bell of Saint Brine tolls) · kelp and the
//   stream: a wash of water as you go in · results: a small happy (or sorry) phrase
// =====================================================================
const SXP = { t: {}, in: {}, q: [] };
function sxBellAt(v, pan, f) {
  const C = SX.C,
    t = C.currentTime,
    g = C.createGain();
  g.gain.value = 0;
  for (const [m, a] of [
    [0.5, 0.5],
    [1, 1],
    [1.19, 0.45],
    [1.56, 0.35],
    [2, 0.3],
    [2.74, 0.2]
  ]) {
    const o = C.createOscillator(),
      gg = C.createGain();
    o.frequency.value = f * m;
    gg.gain.value = a;
    o.connect(gg);
    gg.connect(g);
    o.start(t);
    o.stop(t + 6);
  }
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0004, t + 5.8);
  sxSend(g, pan, 0.7);
}
// a low horn (a foghorn, a far ship): two detuned saws through a lowpass, slow in and out
function sxHorn(v, pan, f, len) {
  const C = SX.C,
    t = C.currentTime,
    g = C.createGain(),
    lp = C.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  for (const d of [0, 1.8]) {
    const o = C.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f + d;
    o.connect(lp);
    o.start(t);
    o.stop(t + len + 0.6);
  }
  lp.connect(g);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.35);
  g.gain.setValueAtTime(v, t + len - 0.4);
  g.gain.linearRampToValueAtTime(0, t + len + 0.5);
  sxSend(g, pan, 0.8);
}
// a deep hum that swells and fades: the landmarks
function sxHum(v, pan, f) {
  const C = SX.C,
    t = C.currentTime,
    g = C.createGain();
  for (const m of [1, 1.5, 2.01]) {
    const o = C.createOscillator();
    o.frequency.value = f * m;
    const gg = C.createGain();
    gg.gain.value = 1 / m;
    o.connect(gg);
    gg.connect(g);
    o.start(t);
    o.stop(t + 7);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 2.5);
  g.gain.linearRampToValueAtTime(0, t + 6.8);
  sxSend(g, pan, 0.9);
}
// every now and then, if it's near enough to hear
function sxEvery(key, dt, every, fn) {
  SXP.t[key] = (SXP.t[key] === undefined ? Math.random() * every : SXP.t[key]) - dt;
  if (SXP.t[key] < 0) {
    SXP.t[key] = every * (0.8 + Math.random() * 0.5);
    // (queued: building a bell's tones costs a few ms on a phone, so at most one is made per frame)
    if (SXP.q.length < 6) SXP.q.push(fn);
  }
}
SEA_TICKS.push(dt => {
  if (!SX.C || (typeof MENU !== 'undefined' && MENU.paused)) return;
  if (SXP.q.length)
    try {
      SXP.q.shift()();
    } catch (e) {}
  // lighthouses and the market
  if (typeof PL !== 'undefined')
    for (const P of PL.list) {
      const w = sxWhere(P.x, P.z, P.kind === 'fm' ? 380 : 480);
      if (w.v <= 0) continue;
      if (P.kind === 'lh') {
        sxEvery('lhb' + P.id, dt, 9, () => sxBellAt(0.05 * w.v, w.pan, 690));
        if (DARK > 0.45 && typeof lhLit === 'function' && lhLit(P))
          sxEvery('lhh' + P.id, dt, 22, () => sxHorn(0.05 * w.v, w.pan, 82, 2.2));
      } else {
        // a little tune from the barges, never the same twice
        sxEvery('fm', dt, 7, () => {
          const sc = [60, 62, 64, 67, 69, 72],
            n = [];
          for (let i = 0; i < 4; i++) n.push(sc[Math.floor(Math.random() * sc.length)]);
          chime(n, 0.16, 0.05 * w.v);
        });
      }
    }
  // ships
  if (typeof TRF !== 'undefined')
    for (const S of TRF.ships) {
      if (S.k === 'fleet') {
        const w = sxWhere(S.cx, S.cz, 300);
        if (w.v > 0) sxEvery('fleet', dt, 3.5, () => sxGull(0.05 * w.v, w.pan));
      } else if (S.k === 'patrol') {
        const w = sxWhere(S.x, S.z, 350);
        if (w.v > 0)
          sxEvery('patrol', dt, 14, () => {
            sxBellAt(0.04 * w.v, w.pan, 880);
            setTimeout(() => SX.C && sxBellAt(0.04 * w.v, w.pan, 880), 450);
          });
      } else if (S.k === 'convoy' && S.pir && !S.pir.off) {
        const w = sxWhere(S.pir.x, S.pir.z, 900);
        if (w.v > 0)
          sxEvery('convoyFire', dt, 4.5, () => {
            sxCannon(0.3 * (0.3 + w.v), w.pan);
            if (typeof gunSmoke === 'function') gunSmoke(S.pir.x, S.pir.z, S.x - S.pir.x, S.z - S.pir.z);
          });
      }
    }
  // the landmarks
  if (typeof WON !== 'undefined')
    for (const W of WON.list) {
      const w = sxWhere(W.x, W.z, 800);
      if (w.v <= 0) continue;
      if (W.bell) sxEvery('won' + W.reg, dt, 11, () => sxBellAt(0.09 * w.v, w.pan, 196));
      else sxEvery('won' + W.reg, dt, 12, () => sxHum(0.05 * w.v, w.pan, W.reg === 'ember' ? 49 : 55));
    }
  // going into kelp or the stream: a wash of water
  const inK = typeof inKelp === 'function' && !!inKelp(B.x, B.z),
    inS =
      typeof RT !== 'undefined' &&
      RT.streams.some(S => S.pts.some(p => Math.hypot(p.x - B.x, p.z - B.z) < p.r * 0.7));
  if (inK && !SXP.in.k) sxWash(0.12, 0, false);
  if (inS && !SXP.in.s) sxWash(0.2, 0, true);
  SXP.in.k = inK;
  SXP.in.s = inS;
});
// the result card: a small phrase to go with it
{
  const _es = evShow;
  evShow = function (cls) {
    const r = _es.apply(this, arguments);
    if (SX.C) {
      if (cls === 'win') chime([67, 71, 74, 79], 0.1, 0.09);
      else if (cls === 'lose') chime([64, 60, 55], 0.14, 0.08);
    }
    return r;
  };
}

// ---------- the mix: a few sounds were buried under the sea and the music (measured: tests/sound-audit.mjs) ----------
//  the sail's flap is how you hear you've lost your trim, so it has to come through; the small knocks
//  (a gust caught, the oars, a light bump) follow a gentler curve so a light one is still heard
{
  const up = (name, k) => {
    const f = window[name];
    if (typeof f !== 'function') return;
    window[name] = function (v, ...r) {
      return f.call(this, (v || 0) * k, ...r);
    };
  };
  up('sxFlap', 4); // -40 dB → -28
  up('sxCreak', 3); // -43 → -33
  up('sxSlap', 2); // -33 → -27
  up('sxGull', 1.6); // -32 → -28
  const _th = thud;
  thud = function (v) {
    return _th.call(this, Math.pow(Math.max(0, v || 0), 0.6)); // 0.15 → as 0.32, 0.5 → 0.66, 1 stays 1
  };
}
