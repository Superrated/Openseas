// =====================================================================
//  SOUNDSCAPE: everything you hear, still made live in code (no sound files),
//  but built the way Orbitron 9000 builds its sound:
//   - one master chain: glue compressor -> soft knee clipper -> limiter (Orbitron engine 0150 / 1330 / 2168)
//   - a damped stereo room with early reflections instead of plain noise reverb (Orbitron ir2)
//   - a shimmer (octave-up reverb) for the cold and sleeping seas (Orbitron 0340)
//   - the reverb ducks a little under each melody note and blooms back (Orbitron 1330)
//   - harp, bell and melody drift slowly left and right (Orbitron "Space", 1020)
//   - a marimba voice (Orbitron 0980) for chimes, coins and the Kingdoms' arpeggio
//   - safe ramps: a bad value can never stop a sound (Orbitron 0070)
//  plus a stereo sea: wave washes, hull slaps, wood creaks, rigging whistle, gulls and bell buoys.
// =====================================================================

// ---- safe ramps (Orbitron 0070): zero or NaN in a ramp would throw and kill the rest of that sound ----
{
  const P = AudioParam.prototype,
    E = P.exponentialRampToValueAtTime,
    S = P.setValueAtTime,
    L = P.linearRampToValueAtTime,
    T = P.setTargetAtTime;
  P.exponentialRampToValueAtTime = function (v, t) {
    this._lt = undefined;
    if (!isFinite(v) || !isFinite(t)) return this;
    return E.call(this, v > 0 ? Math.max(v, 1e-5) : v < 0 ? Math.min(v, -1e-5) : 1e-5, t);
  };
  P.setValueAtTime = function (v, t) {
    this._lt = undefined;
    if (!isFinite(v) || !isFinite(t)) return this;
    return S.call(this, v, t);
  };
  P.linearRampToValueAtTime = function (v, t) {
    this._lt = undefined;
    if (!isFinite(v) || !isFinite(t)) return this;
    return L.call(this, v, t);
  };
  // many sounds re-aim their levels every frame; each call queues an event on the audio thread, so a
  // near-identical aim within 50 ms is dropped (a real change, or a later one, always goes through)
  {
    const CS = P.cancelScheduledValues;
    P.cancelScheduledValues = function (t) {
      this._lt = undefined;
      return CS.call(this, t);
    };
    if (P.cancelAndHoldAtTime) {
      const CH = P.cancelAndHoldAtTime;
      P.cancelAndHoldAtTime = function (t) {
        this._lt = undefined;
        return CH.call(this, t);
      };
    }
  }
  P.setTargetAtTime = function (v, t, c) {
    if (!isFinite(v) || !isFinite(t) || !(c > 0)) return this;
    const lt = this._lt,
      lv = this._lv;
    if (lt !== undefined && t >= lt && t - lt < 0.05 && Math.abs(v - lv) <= 0.15 * Math.max(Math.abs(lv), 1e-3))
      return this;
    this._lt = t;
    this._lv = v;
    return T.call(this, v, t, c);
  };
}

const SX = { C: null };
// a soft knee: clean up to t, then rounds off towards ceil (Orbitron kneeCurve)
function sxKnee(t, ceil, range) {
  const n = 4096,
    c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = ((i / (n - 1)) * 2 - 1) * (range || 1),
      a = Math.abs(x);
    c[i] = Math.sign(x) * (a <= t ? a : t + (ceil - t) * Math.tanh((a - t) / (ceil - t)));
  }
  return c;
}
// damped stereo room: pre-delay, a few early reflections, a tail whose highs die faster (Orbitron ir2)
function sxRoom(C, sec, pre, bright) {
  const sr = C.sampleRate,
    n = Math.floor(sr * sec),
    b = C.createBuffer(2, n, sr),
    P = Math.floor(sr * pre);
  let en = 0;
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let y = 0;
    for (let i = P; i < n; i++) {
      const t = (i - P) / (n - P),
        a = (bright || 0.85) - 0.7 * t;
      y += (Math.random() * 2 - 1 - y) * a;
      d[i] = y * Math.exp(-6.2 * t);
    }
    for (let j = 0; j < 7; j++) {
      const at = P + Math.floor(sr * (0.004 + Math.random() * 0.045)),
        gg = (0.55 - j * 0.06) * (Math.random() < 0.5 ? -1 : 1);
      if (at < n) d[at] += gg;
    }
    for (let i = 0; i < n; i++) en += d[i] * d[i];
  }
  const s = Math.sqrt((sr * 0.9) / en);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] *= s;
  }
  return b;
}

// ---- the master chain, built into every AudioContext the game makes (called from the menus.js wrapper) ----
window.__mkMaster = function (C, outGain) {
  const inp = C.createGain(),
    glue = C.createDynamicsCompressor(),
    drive = C.createGain(),
    knee = C.createWaveShaper(),
    lim = C.createDynamicsCompressor();
  glue.threshold.value = -16;
  glue.ratio.value = 2.2;
  glue.knee.value = 8;
  glue.attack.value = 0.025;
  glue.release.value = 0.28; // holds the mix together, gently
  drive.gain.value = 0.85;
  knee.curve = sxKnee(0.72, 0.97, 1.4);
  knee.oversample = 'none'; // rounds off only the peaks (thunder, cannons)
  lim.threshold.value = -2;
  lim.ratio.value = 20;
  lim.knee.value = 0;
  lim.attack.value = 0.002;
  lim.release.value = 0.12; // a ceiling so nothing ever clips
  // the air: open everywhere, close and muffled in the Murk's fog (render/sea-character.js)
  const air = C.createBiquadFilter();
  air.type = 'lowpass';
  air.frequency.value = 20000;
  air.Q.value = 0.5;
  C.__air = air;
  // three ways in: the sea and everything at sea (a slider, and it can go truly silent: audio/silence.js), the score, and what is close to you
  // (a heartbeat, Pip's song, the whistle, a voice). Those last stay when the world goes quiet
  const sea = C.createGain(),
    mus = C.createGain(),
    front = C.createGain();
  sea.gain.value = SET.sea === undefined ? 1 : SET.sea;
  inp.connect(sea);
  for (const q of [sea, mus, front]) q.connect(air);
  C.__sea = sea;
  C.__mus = mus;
  C.__front = front;
  air.connect(glue);
  glue.connect(drive);
  drive.connect(knee);
  knee.connect(lim);
  lim.connect(outGain);
  // shared effects for sound effects (not the music, which has its own)
  const rev = C.createConvolver();
  rev.buffer = sxRoom(C, MOBILE ? 0.9 : 1.4, 0.02, 0.8);
  const revIn = C.createGain();
  revIn.gain.value = 1;
  const revOut = C.createGain();
  revOut.gain.value = 0.5;
  revIn.connect(rev);
  rev.connect(revOut);
  revOut.connect(inp);
  SX.C = C;
  SX.out = inp;
  SX.rev = revIn;
  SX.glue = glue;
  return inp;
};

// small helpers for sound effects
function sxNoise() {
  return AU.buf;
}
function sxPan(x) {
  const C = SX.C;
  const p = C.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, x || 0));
  return p;
}
// connect a node to the master with an amount of room
function sxSend(node, pan, room) {
  const p = sxPan(pan);
  node.connect(p);
  p.connect(SX.out);
  if (room > 0) {
    const g = SX.C.createGain();
    g.gain.value = room;
    p.connect(g);
    g.connect(SX.rev);
  }
  return p;
}
// pan and loudness of a point in the world, as heard from the boat (or the walker)
const _sxV = new THREE.Vector3();
function sxWhere(x, z, range) {
  _sxV.set(x, 1, z).applyMatrix4(camera.matrixWorldInverse);
  const d = Math.hypot(x - camera.position.x, z - camera.position.z);
  return {
    pan: Math.max(-0.9, Math.min(0.9, _sxV.x / (Math.abs(_sxV.z) + Math.abs(_sxV.x) + 6))),
    v: Math.max(0, 1 - d / (range || 200)),
    d
  };
}

// ---- the marimba (Orbitron 0980/wood): a struck bar, fundamental + the 4x and 10x partials, a soft mallet tick ----
function marimba(freq, vel, t, pan, room) {
  const C = SX.C;
  if (!C) return;
  t = t || C.currentTime;
  const g = C.createGain();
  g.gain.value = 0;
  for (const [m, a, dec] of [
    [1, 1, 1.1],
    [3.93, 0.32, 0.35],
    [9.9, 0.12, 0.12]
  ]) {
    const o = C.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * m;
    const gg = C.createGain();
    gg.gain.setValueAtTime(a, t);
    gg.gain.exponentialRampToValueAtTime(0.0005, t + dec);
    o.connect(gg);
    gg.connect(g);
    o.start(t);
    o.stop(t + dec + 0.05);
  }
  const n = C.createBufferSource();
  n.buffer = sxNoise();
  const bp = C.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = Math.min(9000, freq * 6);
  bp.Q.value = 2;
  const ng = C.createGain();
  ng.gain.setValueAtTime(0.35, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(g);
  n.start(t, Math.random());
  n.stop(t + 0.05);
  g.gain.setValueAtTime(vel, t);
  sxSend(g, pan || 0, room === undefined ? 0.35 : room);
}
// the old ping(): now a marimba note (it is used everywhere for small events)
ping = function (fr) {
  if (!AU.C || !SX.C) return;
  try {
    marimba(fr * 0.5, 0.12, 0, (Math.random() - 0.5) * 0.3, 0.3);
  } catch (e) {}
};
// a little tune: an arpeggio of marimba notes (coins, goals, rank)
function chime(notes, step, vel) {
  if (!SX.C) return;
  const t = SX.C.currentTime;
  notes.forEach((m, i) =>
    marimba(mtof(m), vel || 0.1, t + i * (step || 0.09), (i / (notes.length - 1 || 1) - 0.5) * 0.5, 0.45)
  );
}

// ---- the sea, in stereo ----
SX.next = { wash: 0, slap: 0, creak: 0, gull: 0, bell: 0 };
SX.t = 0;
// a wave washing past: noise through a lowpass that opens and closes, on one side
function sxWash(v, pan, big) {
  const C = SX.C,
    t = C.currentTime,
    len = (big ? 2.6 : 1.4) + Math.random() * 1.4;
  const s = C.createBufferSource();
  s.buffer = sxNoise();
  s.loop = true;
  const lp = C.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.4;
  lp.frequency.setValueAtTime(240, t);
  lp.frequency.linearRampToValueAtTime(big ? 1200 : 800 + Math.random() * 350, t + len * 0.35);
  lp.frequency.linearRampToValueAtTime(300, t + len);
  const g = C.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + len * 0.32);
  g.gain.linearRampToValueAtTime(v * 0.45, t + len * 0.6);
  g.gain.linearRampToValueAtTime(0.0001, t + len);
  s.connect(lp);
  lp.connect(g);
  sxSend(g, pan, 0.15);
  s.start(t, Math.random() * 1.8);
  s.stop(t + len + 0.1);
  if (big && false) {
    const h = C.createBufferSource();
    h.buffer = sxNoise();
    h.loop = true;
    const hp = C.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3500;
    const hg = C.createGain();
    hg.gain.value = 0;
    hg.gain.setValueAtTime(0.0001, t + len * 0.3);
    hg.gain.linearRampToValueAtTime(v * 0.35, t + len * 0.42);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.95);
    h.connect(hp);
    hp.connect(hg);
    sxSend(hg, pan * 0.7, 0.1);
    h.start(t, Math.random());
    h.stop(t + len);
  }
}
// the hull meeting a wave: a short, wet, low slap
function sxSlap(v) {
  const C = SX.C,
    t = C.currentTime;
  const s = C.createBufferSource();
  s.buffer = sxNoise();
  const bp = C.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 180 + Math.random() * 160;
  bp.Q.value = 1.2;
  const g = C.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  s.connect(bp);
  bp.connect(g);
  sxSend(g, (Math.random() - 0.5) * 0.4, 0.08);
  s.start(t, Math.random());
  s.stop(t + 0.22);
  const sp = C.createBufferSource();
  sp.buffer = sxNoise();
  const hp = C.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.value = 1100;
  hp.Q.value = 0.7;
  const sg = C.createGain();
  sg.gain.value = 0;
  sg.gain.setValueAtTime(0.0001, t + 0.03);
  sg.gain.linearRampToValueAtTime(v * 0.18, t + 0.07);
  sg.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  sp.connect(hp);
  hp.connect(sg);
  sxSend(sg, (Math.random() - 0.5) * 0.8, 0.1);
  sp.start(t, Math.random());
  sp.stop(t + 0.5);
}
// old wood under strain: a slow sawtooth buzz through a narrow resonance that glides (rope on a block, a plank flexing)
function sxCreak(v) {
  const C = SX.C,
    t = C.currentTime,
    len = 0.35 + Math.random() * 0.6;
  const o = C.createOscillator();
  o.type = 'sawtooth';
  const f0 = 28 + Math.random() * 30;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.linearRampToValueAtTime(f0 * (0.6 + Math.random() * 0.9), t + len);
  const bp = C.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 9;
  bp.frequency.setValueAtTime(500 + Math.random() * 500, t);
  bp.frequency.linearRampToValueAtTime(700 + Math.random() * 700, t + len);
  const g = C.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + len * 0.2);
  g.gain.setValueAtTime(v * 0.8, t + len * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t + len);
  o.connect(bp);
  bp.connect(g);
  sxSend(g, (Math.random() - 0.5) * 0.6, 0.2);
  o.start(t);
  o.stop(t + len + 0.05);
}
// a gull: a falling, wobbling cry, two or three times
function sxGull(v, pan) {
  const C = SX.C;
  let t = C.currentTime;
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const len = 0.22 + Math.random() * 0.18,
      f = 1500 + Math.random() * 500;
    const o = C.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f * 0.8, t);
    o.frequency.linearRampToValueAtTime(f, t + len * 0.25);
    o.frequency.exponentialRampToValueAtTime(f * 0.55, t + len);
    const fm = C.createOscillator();
    fm.frequency.value = 38 + Math.random() * 14;
    const fg = C.createGain();
    fg.gain.value = f * 0.06;
    fm.connect(fg);
    fg.connect(o.frequency);
    const bp = C.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 1.1;
    bp.Q.value = 1.5;
    const g = C.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(bp);
    bp.connect(g);
    sxSend(g, pan, 0.5);
    o.start(t);
    fm.start(t);
    o.stop(t + len + 0.05);
    fm.stop(t + len + 0.05);
    t += len + 0.05 + Math.random() * 0.12;
  }
}
// a bell buoy rocking: an iron bell (inharmonic partials), heard across the water
function sxBell(v, pan) {
  const C = SX.C,
    t = C.currentTime,
    f = 520 + Math.random() * 60;
  const g = C.createGain();
  g.gain.value = 0;
  for (const [m, a] of [
    [0.5, 0.5],
    [1, 1],
    [1.19, 0.45],
    [1.56, 0.35],
    [2, 0.3],
    [2.74, 0.22],
    [3.76, 0.1]
  ]) {
    const o = C.createOscillator();
    o.frequency.value = f * m;
    const gg = C.createGain();
    gg.gain.value = a;
    o.connect(gg);
    gg.connect(g);
    o.start(t);
    o.stop(t + 5);
  }
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0004, t + 4.8);
  sxSend(g, pan, 0.6);
}

// constant layers: a wide sea bed in two channels, and the rigging whistle in strong wind
function sxBeds() {
  const C = SX.C;
  if (SX.bed) return;
  const mk = (type, f, q, pan, off) => {
    const s = C.createBufferSource();
    s.buffer = sxNoise();
    s.loop = true;
    s.playbackRate.value = off;
    const fl = C.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    const g = C.createGain();
    g.gain.value = 0;
    s.connect(fl);
    fl.connect(g);
    sxSend(g, pan, 0);
    s.start(0, Math.random() * 1.9);
    return { g, fl };
  };
  SX.bed = [mk('lowpass', 500, 0.3, -0.7, 0.97), mk('lowpass', 540, 0.3, 0.7, 1.03)];
}

function sxTick(dt) {
  const C = SX.C;
  if (!C || !AU.C) return;
  sxBeds();
  const t = C.currentTime;
  SX.t += dt;
  const ws = WIND.ws || 0,
    storm = WX.stS || 0,
    sp = B.speed || 0,
    sea = 1;
  // nearest island: shore sounds and gulls come from there
  let near = null,
    nd = 1e9;
  for (const e of ISL) {
    const d = Math.hypot(e.o.x - B.x, e.o.z - B.z) - e.o.r;
    if (d < nd) {
      nd = d;
      near = e;
    }
  }
  const shore = near ? Math.max(0, 1 - Math.max(0, nd) / 90) : 0;
  // the bed: open sea hiss in stereo, a little wider and brighter with wind
  SX.bed.forEach((b, k) => {
    b.g.gain.setTargetAtTime((0.018 + 0.03 * ws + 0.05 * storm) * sea, t, 0.8);
    b.fl.frequency.setTargetAtTime(330 + 220 * ws + 180 * storm + 50 * Math.sin(SX.t * 0.21 + k * 2), t, 1.2);
  });
  // wave washes, more and bigger with wind and near the shore
  if (SX.t > SX.next.wash) {
    SX.next.wash =
      SX.t + lerp(3.8, 1.2, Math.min(1, ws * 0.8 + storm + shore * 0.5)) * (0.6 + Math.random() * 0.8);
    const big = shore > 0.4 && Math.random() < 0.6;
    let pan = (Math.random() - 0.5) * 1.6;
    if (big && near) {
      pan = sxWhere(near.o.x, near.o.z, 400).pan;
    }
    sxWash((0.03 + 0.05 * ws + 0.06 * storm + 0.06 * shore) * (1), pan, big);
  }
  // hull slaps, faster when sailing fast through chop
  if (!B.anchor && sp > 1.2 && SX.t > SX.next.slap) {
    SX.next.slap = SX.t + (0.9 + Math.random() * 1.6) / Math.min(2.5, 0.5 + sp * 0.12 + ws);
    sxSlap(Math.min(0.22, 0.04 + sp * 0.012 + 0.08 * ws));
  }
  // wood and rope creaking: heel, gusts and rolling
  if (SX.t > SX.next.creak) {
    SX.next.creak = SX.t + 3 + (Math.random() * 7) / (0.4 + ws + (B.gB || 0));
    if (Math.random() < 0.4 + ws * 0.5 + storm * 0.4) sxCreak(0.02 + 0.03 * ws + 0.03 * storm);
  }
  // gulls near land, in the day, in the friendly seas
  const sea0 = typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king';
  if (SX.t > SX.next.gull) {
    SX.next.gull = SX.t + 5 + Math.random() * 12;
    if (
      near &&
      shore > 0.15 &&
      DARK < 0.5 &&
      storm < 0.3 &&
      ['king', 'witch', 'ember', 'frost'].includes(sea0) &&
      Math.random() < 0.7
    ) {
      const w = sxWhere(
        near.o.x + (Math.random() - 0.5) * near.o.r,
        near.o.z + (Math.random() - 0.5) * near.o.r,
        300
      );
      sxGull(0.025 * (0.4 + shore), w.pan);
    }
  }
  // bell buoys near the main harbours
  if (SX.t > SX.next.bell) {
    SX.next.bell = SX.t + 6 + Math.random() * 9;
    if (
      near &&
      typeof MAIN !== 'undefined' &&
      Object.values(MAIN).includes(near.o.name) &&
      nd < 160 &&
      Math.random() < 0.6
    ) {
      const w = sxWhere(near.o.x, near.o.z, 400);
      sxBell(0.03 * (0.3 + w.v) * (0.5 + 0.5 * ws), w.pan);
    }
  }
}

// ---- music upgrades ----
{
  const _mi = musicInit;
  musicInit = function () {
    const had = !!MU.nodes;
    _mi.apply(this, arguments);
    const N = MU.nodes,
      C = AU.C;
    if (had || !N || N.__sx) return;
    N.__sx = 1;
    // a real stereo hall in place of the plain noise one
    try {
      N.rev.buffer = sxRoom(C, MOBILE ? 2.4 : 3.6, 0.035, 0.85);
    } catch (e) {}
    // ducked reverb: a gain between the hall and the mix that dips under each melody note
    N.duck = C.createGain();
    N.duck.gain.value = 1;
    try {
      N.rev.disconnect();
    } catch (e) {}
    N.rev.connect(N.duck);
    N.duck.connect(N.wet);
    // tape warmth on the bus: a soft saturation, barely there
  };
}
// shimmer: octave-up feedback through a long reverb (Orbitron 0340), for the cold and sleeping seas. Heavy, so: desktop only, built on first need
function sxShimmer() {
  const N = MU.nodes,
    C = AU.C;
  if (!N || N.shim || MOBILE) return;
  {
    const g = v => {
      const n = C.createGain();
      n.gain.value = v;
      return n;
    };
    const S = {
      inp: g(0),
      cv: C.createConvolver(),
      out: g(0.7),
      fb: g(0.5),
      sum: g(1),
      hp: C.createBiquadFilter(),
      lp: C.createBiquadFilter(),
      mix: g(1)
    };
    S.cv.buffer = sxRoom(C, 3, 0.04, 0.9);
    S.hp.type = 'highpass';
    S.hp.frequency.value = 400;
    S.lp.type = 'lowpass';
    S.lp.frequency.value = 6500;
    S.inp.connect(S.sum);
    S.sum.connect(S.cv);
    S.cv.connect(S.out);
    S.out.connect(N.out);
    const f = 16.67,
      w = 0.06,
      T = C.currentTime + 0.05;
    for (const off of [0, 0.5 / f]) {
      const d = C.createDelay(0.2),
        saw = C.createOscillator(),
        sg = g(-w / 2),
        cs = C.createConstantSource(),
        tri = C.createOscillator(),
        tg = g(0.5),
        wn = g(0),
        c5 = C.createConstantSource();
      saw.type = 'sawtooth';
      saw.frequency.value = f;
      tri.type = 'triangle';
      tri.frequency.value = f;
      cs.offset.value = w / 2 + 0.006;
      c5.offset.value = 0.5;
      saw.connect(sg);
      sg.connect(d.delayTime);
      cs.connect(d.delayTime);
      d.delayTime.value = 0;
      tri.connect(tg);
      tg.connect(wn.gain);
      c5.connect(wn.gain);
      S.cv.connect(d);
      d.connect(wn);
      wn.connect(S.mix);
      tri.start(T + off);
      saw.start(T + off + 0.25 / f);
      cs.start(T);
      c5.start(T);
    }
    S.mix.connect(S.hp);
    S.hp.connect(S.lp);
    S.lp.connect(S.fb);
    S.fb.connect(S.sum);
    N.bus.connect(S.inp);
    N.shim = S;
  }
}

const SHIMSEA = { sleep: 0.5, frost: 0.45, drown: 0.3, witch: 0.12, mael: 0.2 };
{
  const _mt = musicTick;
  musicTick = function () {
    _mt.apply(this, arguments);
    const N = MU.nodes;
    if (!N) return;
    if (!N.shim && SHIMSEA[MU.sea]) sxShimmer();
    if (!N.shim) return;
    const t = AU.C.currentTime;
    N.shim.inp.gain.setTargetAtTime((SHIMSEA[MU.sea] || 0) * (0.6 + 0.4 * MU.dark), t, 2);
  };
}
// every melody note: a slow left-right drift by instrument, and the hall ducks a little under melody
{
  const PANK = {
    harp: [0.5, 23],
    bell: [0.65, 31],
    flute: [0.3, 17],
    whistle: [0.3, 17],
    horn: [0.2, 41],
    glass: [0.6, 29],
    marimba: [0.45, 19]
  };
  const _mn = mNote;
  mNote = function (kind, midi, t, dur, vel, dest) {
    const N = MU.nodes,
      C = AU.C;
    if (!N || !C) return _mn.apply(this, arguments);
    if (kind === 'marimba') {
      const g = C.createGain();
      g.connect(dest || N.calm);
      const f = mtof(midi);
      for (const [m, a, dec] of [
        [1, 1, 1.6],
        [3.93, 0.3, 0.5],
        [9.9, 0.1, 0.15]
      ]) {
        const o = C.createOscillator();
        o.frequency.value = f * m;
        const gg = C.createGain();
        gg.gain.setValueAtTime(a * vel, t);
        gg.gain.exponentialRampToValueAtTime(0.0004, t + dec);
        o.connect(gg);
        gg.connect(g);
        o.start(t);
        o.stop(t + dec + 0.05);
      }
      return [];
    }
    const pk = PANK[kind];
    let d = dest;
    if (pk) {
      const p = C.createStereoPanner();
      p.pan.value = pk[0] * Math.sin((t / pk[1]) * Math.PI * 2 + midi);
      p.connect(dest || N.calm);
      d = p;
    }
    if (N.duck && kind === (SEAMUS[MU.sea] || {}).lead) {
      N.duck.gain.cancelScheduledValues(t);
      N.duck.gain.setTargetAtTime(0.7, t, 0.02);
      N.duck.gain.setTargetAtTime(1, t + Math.min(dur, 1.2), 0.4);
    }
    return _mn.call(this, kind, midi, t, dur, vel, d);
  };
}
// the Kingdoms and the Ember Sea play their arpeggio on marimba half the time: warm wood instead of only harp
{
  const _mn2 = mNote;
  mNote = function (kind, midi, t, dur, vel, dest) {
    if (kind === 'harp' && (MU.sea === 'king' || MU.sea === 'ember') && Math.random() < 0.5)
      return _mn2('marimba', midi, t, dur, vel * 1.4, dest);
    return _mn2.apply(this, arguments);
  };
}

// ---- sounds for the game's moments ----
{
  const _c = coins;
  coins = function (n, why) {
    const r = _c.apply(this, arguments);
    try {
      if (n > 0 && SX.C) chime(n >= 100 ? [72, 76, 79, 84] : n >= 30 ? [76, 79, 84] : [79, 84], 0.07, 0.09);
    } catch (e) {}
    return r;
  };
}
if (typeof spySnap === 'function') {
  const _s = spySnap;
  spySnap = function () {
    const had = SPY.on;
    const r = _s.apply(this, arguments);
    try {
      if (had && SX.C) {
        const C = SX.C,
          t = C.currentTime;
        for (const [dt, f] of [
          [0, 3000],
          [0.07, 1800]
        ]) {
          const s = C.createBufferSource();
          s.buffer = sxNoise();
          const bp = C.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = f;
          bp.Q.value = 3;
          const g = C.createGain();
          g.gain.value = 0;
          g.gain.setValueAtTime(0.18, t + dt);
          g.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.05);
          s.connect(bp);
          bp.connect(g);
          sxSend(g, 0, 0.1);
          s.start(t + dt, Math.random());
          s.stop(t + dt + 0.08);
        }
      }
    } catch (e) {}
    return r;
  };
}
// a cannon: a deep thump, a crack and a rolling echo off the water
function sxCannon(v, pan) {
  const C = SX.C;
  if (!C) return;
  const t = C.currentTime;
  const o = C.createOscillator();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  const og = C.createGain();
  og.gain.setValueAtTime(v, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
  o.connect(og);
  sxSend(og, pan, 0.2);
  o.start(t);
  o.stop(t + 1);
  const s = C.createBufferSource();
  s.buffer = sxNoise();
  s.loop = true;
  const lp = C.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(5000, t);
  lp.frequency.exponentialRampToValueAtTime(200, t + 1.6);
  const g = C.createGain();
  g.gain.setValueAtTime(v * 0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
  s.connect(lp);
  lp.connect(g);
  sxSend(g, pan, 0.7);
  s.start(t, Math.random());
  s.stop(t + 2.3);
}
if (typeof gunFire === 'function') {
  const _g = gunFire;
  gunFire = function () {
    const cd = GUN.cd;
    const r = _g.apply(this, arguments);
    try {
      if (cd <= 0 && GUN.cd > 0) sxCannon(0.5, (Math.random() - 0.5) * 0.4);
    } catch (e) {}
    return r;
  };
}
// goals, rank-ups and finds get their own little tunes (progress.js shows the banner through progBanner if present)
SX.lastDone = null;
SX.lastRank = null;
function sxMoments() {
  if (!SX.C || typeof LOG === 'undefined') return;
  const done = Object.keys((LOG.goals && LOG.goals.done) || {}).length,
    rank = LOG.rank || 0;
  if (SX.lastDone !== null && done > SX.lastDone) chime([67, 71, 74, 79, 83], 0.1, 0.1);
  if (SX.lastRank !== null && rank > SX.lastRank) {
    chime([60, 64, 67, 72, 76, 79, 84], 0.12, 0.11);
    musicLift(1);
  }
  SX.lastDone = done;
  SX.lastRank = rank;
}
// a soft wooden tick for every interface button
document.addEventListener(
  'pointerdown',
  e => {
    try {
      if (!SX.C || !e.target.closest) return;
      const b = e.target.closest('button,.rb,.tabs b,#menu .mb');
      if (b) marimba(1200, 0.035, 0, 0, 0.05);
    } catch (err) {}
  },
  true
);

// ---- more of the boat: the sail shaking when it luffs, the anchor chain ----
function sxFlap(v) {
  const C = SX.C,
    t = C.currentTime;
  const s = C.createBufferSource();
  s.buffer = sxNoise();
  const bp = C.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 260 + Math.random() * 200;
  bp.Q.value = 1.4;
  const g = C.createGain();
  g.gain.value = 0;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.07 + Math.random() * 0.05);
  s.connect(bp);
  bp.connect(g);
  sxSend(g, (Math.random() - 0.5) * 0.3, 0.1);
  s.start(t, Math.random());
  s.stop(t + 0.15);
}
function sxChain(down) {
  const C = SX.C;
  if (!C) return;
  const t0 = C.currentTime,
    n = down ? 16 : 9;
  for (let i = 0; i < n; i++) {
    const t = t0 + (down ? i * 0.06 * (1 + i * 0.03) : i * 0.14),
      o = C.createOscillator();
    o.type = 'square';
    o.frequency.value = 1900 + Math.random() * 900;
    const bp = C.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3200;
    bp.Q.value = 6;
    const g = C.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
    o.connect(bp);
    bp.connect(g);
    sxSend(g, 0.15, 0.2);
    o.start(t);
    o.stop(t + 0.07);
  }
  if (down) {
    const t = t0 + 1.1,
      s = C.createBufferSource();
    s.buffer = sxNoise();
    const lp = C.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, t);
    lp.frequency.exponentialRampToValueAtTime(300, t + 0.6);
    const g = C.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    s.connect(lp);
    lp.connect(g);
    sxSend(g, 0.1, 0.25);
    s.start(t, Math.random());
    s.stop(t + 0.8);
  }
}
{
  const _ta = toggleAnchor;
  toggleAnchor = function () {
    const was = B.anchor;
    const r = _ta.apply(this, arguments);
    try {
      if (B.anchor !== was) sxChain(B.anchor);
    } catch (e) {}
    return r;
  };
  $('bAnchor').onclick = toggleAnchor;
}
SX.flapT = 0;
{
  const _st = sxTick;
  sxTick = function (dt) {
    _st(dt);
    if (!SX.C) return;
    if (!B.anchor && (B.luffT || 0) > 0.35 && WIND.ws > 0.15) {
      SX.flapT -= dt;
      if (SX.flapT < 0) {
        SX.flapT = 0.12 + Math.random() * 0.2;
        sxFlap(0.05 * B.luffT * (0.5 + WIND.ws));
      }
    }
  };
}
