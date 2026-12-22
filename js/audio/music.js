// =====================================================================
//  THE SOUNDTRACK: an ambient, cinematic score made live, one voice per sea.
//  Calm is pads, a slow harp and a single line of melody; as the weather turns, danger comes or night falls
//  the score darkens and thickens: low strings, a tremolo, drums like distant thunder. Finding things lifts it.
// =====================================================================
const MU = {
  on: true,
  I: 0,
  It: 0,
  dark: 0,
  lift: 0,
  next: 0,
  step: 0,
  chord: 0,
  sea: 'king',
  seaW: {},
  nodes: null,
  get vol() {
    return D.look.music === undefined ? 0.55 : D.look.music;
  }
};
// each sea: a root note (MIDI), a scale, a chord walk, its tempo, and how its instruments sound
const SEAMUS = {
  king: {
    root: 50,
    scale: [0, 2, 4, 7, 9, 11, 14],
    chords: [
      [0, 4, 7, 11],
      [5, 9, 12, 16],
      [9, 12, 16, 19],
      [7, 11, 14, 17]
    ],
    bpm: 66,
    pad: 'warm',
    lead: 'flute',
    bell: 0.25,
    choir: 0
  },
  witch: {
    root: 50,
    scale: [0, 2, 3, 7, 9, 10, 14],
    chords: [
      [0, 3, 7, 10],
      [-2, 2, 5, 9],
      [3, 7, 10, 14],
      [5, 9, 12, 15]
    ],
    bpm: 58,
    pad: 'reed',
    lead: 'whistle',
    bell: 0.1,
    choir: 0.2
  },
  drown: {
    root: 45,
    scale: [0, 2, 3, 5, 7, 8, 10],
    chords: [
      [0, 3, 7, 12],
      [-4, 0, 3, 8],
      [5, 8, 12, 15],
      [-2, 2, 5, 10]
    ],
    bpm: 52,
    pad: 'choir',
    lead: 'bell',
    bell: 0.6,
    choir: 0.8
  },
  murk: {
    root: 43,
    scale: [0, 1, 3, 5, 7, 8, 10],
    chords: [
      [0, 3, 7],
      [1, 5, 8],
      [-2, 1, 5],
      [0, 3, 8]
    ],
    bpm: 46,
    pad: 'dark',
    lead: 'horn',
    bell: 0.05,
    choir: 0.3
  },
  ember: {
    root: 41,
    scale: [0, 1, 4, 5, 7, 8, 10],
    chords: [
      [0, 4, 7, 10],
      [1, 5, 8, 13],
      [-2, 1, 5, 8],
      [0, 4, 7, 13]
    ],
    bpm: 74,
    pad: 'brass',
    lead: 'horn',
    bell: 0.15,
    choir: 0
  },
  sleep: {
    root: 53,
    scale: [0, 2, 4, 7, 9, 11, 14],
    chords: [
      [0, 4, 7, 11, 14],
      [5, 9, 12, 16],
      [-3, 0, 4, 7, 11],
      [2, 5, 9, 12]
    ],
    bpm: 44,
    pad: 'glass',
    lead: 'bell',
    bell: 0.7,
    choir: 0.15
  },
  frost: {
    root: 55,
    scale: [0, 2, 4, 6, 7, 9, 11],
    chords: [
      [0, 4, 7, 11],
      [2, 6, 9, 14],
      [-1, 2, 6, 9],
      [4, 7, 11, 14]
    ],
    bpm: 50,
    pad: 'glass',
    lead: 'bell',
    bell: 0.8,
    choir: 0.1
  },
  mael: {
    root: 40,
    scale: [0, 1, 3, 6, 7, 8, 11],
    chords: [
      [0, 1, 6, 7],
      [1, 3, 8, 11],
      [-1, 3, 6, 8]
    ],
    bpm: 80,
    pad: 'dark',
    lead: 'horn',
    bell: 0.2,
    choir: 0.6
  }
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function musicInit() {
  const C = AU.C;
  if (!C || MU.nodes) return;
  const N = {};
  N.out = C.createGain();
  N.out.gain.value = MU.vol;
  N.out.connect(C.destination);
  // a long soft hall, made from noise
  N.rev = C.createConvolver();
  {
    const len = C.sampleRate * (MOBILE ? 2.2 : 4.2), // (a shorter hall on phones: a long echo is heavy work for their sound thread)
      ir = C.createBuffer(2, len, C.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] =
          (Math.random() * 2 - 1) *
          Math.pow(1 - t, 3.2) *
          (i < C.sampleRate * 0.02 ? i / (C.sampleRate * 0.02) : 1);
      }
    }
    N.rev.buffer = ir;
  }
  N.wet = C.createGain();
  N.wet.gain.value = 0.55;
  N.rev.connect(N.wet);
  N.wet.connect(N.out);
  N.bus = C.createGain();
  N.bus.gain.value = 1;
  N.bus.connect(N.out);
  N.bus.connect(N.rev);
  // a gentle darkening filter over everything: night and fog close it down
  N.tone = C.createBiquadFilter();
  N.tone.type = 'lowpass';
  N.tone.frequency.value = 6000;
  N.tone.Q.value = 0.3;
  N.tone.connect(N.bus);
  N.calm = C.createGain();
  N.calm.gain.value = 1;
  N.calm.connect(N.tone);
  N.heavy = C.createGain();
  N.heavy.gain.value = 0;
  N.heavy.connect(N.tone);
  // a sustained low drone under the heavy layer, with a slow tremolo
  N.drone = [];
  for (let k = 0; k < 2; k++) {
    const o = C.createOscillator();
    o.type = 'sawtooth';
    const f = C.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 220;
    f.Q.value = 1.2;
    const g = C.createGain();
    g.gain.value = 0;
    o.connect(f);
    f.connect(g);
    g.connect(N.tone);
    o.start();
    N.drone.push({ o, f, g });
  }
  N.trem = C.createOscillator();
  N.trem.frequency.value = 7;
  N.tremG = C.createGain();
  N.tremG.gain.value = 0;
  N.trem.connect(N.tremG);
  N.trem.start();
  MU.nodes = N;
}
// one note: a soft synth voice with its own envelope, sent to the calm or the heavy layer
function mNote(kind, midi, t, dur, vel, dest) {
  const C = AU.C,
    N = MU.nodes;
  const f = mtof(midi),
    g = C.createGain();
  g.gain.value = 0;
  g.connect(dest || N.calm);
  const nodes = [];
  // (a plucked or struck note stops when its sound has died away, not at the end of its written length:
  //  long harp and bell notes used to leave silent tones running for seconds, a load on a phone)
  const end = kind === 'harp' ? t + 2.8 : kind === 'bell' ? t + 4.7 : t + dur + 3;
  const osc = (type, fr, det) => {
    const o = C.createOscillator();
    o.type = type;
    o.frequency.value = fr;
    if (det) o.detune.value = det;
    o.start(t);
    o.stop(end);
    nodes.push(o);
    return o;
  };
  if (
    kind === 'pad' ||
    kind === 'warm' ||
    kind === 'reed' ||
    kind === 'dark' ||
    kind === 'brass' ||
    kind === 'glass' ||
    kind === 'choir'
  ) {
    const lp = C.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value =
      { warm: 1400, reed: 1100, dark: 600, brass: 1700, glass: 3200, choir: 900, pad: 1200 }[kind] || 1200;
    lp.Q.value = kind === 'choir' ? 6 : 0.7;
    lp.connect(g);
    const ty = {
      warm: 'sawtooth',
      reed: 'square',
      dark: 'sawtooth',
      brass: 'sawtooth',
      glass: 'sine',
      choir: 'sawtooth',
      pad: 'sawtooth'
    }[kind];
    // (two detuned voices on a phone, three elsewhere: almost the same warmth, a third fewer tones)
    for (const d of MOBILE ? [-8, 8] : [-9, 0, 8]) {
      const o = osc(ty, f, d);
      o.connect(lp);
    }
    if (kind === 'choir') {
      const bp = C.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 700;
      bp.Q.value = 4;
      const o = osc('sawtooth', f, 4);
      o.connect(bp);
      bp.connect(g);
    }
    const a = Math.min(dur * 0.4, kind === 'brass' ? 0.9 : 2.2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + a);
    g.gain.setValueAtTime(vel, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 2.4);
  } else if (kind === 'harp') {
    const o = osc('triangle', f);
    const o2 = osc('sine', f * 2, 3);
    const g2 = C.createGain();
    g2.gain.value = 0.3;
    o.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.gain.setValueAtTime(vel, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 2.6);
  } else if (kind === 'bell') {
    for (const [m, a] of [
      [1, 1],
      [2.76, 0.45],
      [5.4, 0.22],
      [0.5, 0.3]
    ]) {
      const o = osc('sine', f * m);
      const gg = C.createGain();
      gg.gain.value = a;
      o.connect(gg);
      gg.connect(g);
    }
    g.gain.setValueAtTime(vel, t);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 4.5);
  } else if (kind === 'flute' || kind === 'whistle') {
    const o = osc('sine', f);
    const v = C.createOscillator();
    v.frequency.value = 5.2;
    const vg = C.createGain();
    vg.gain.value = f * 0.012;
    v.connect(vg);
    vg.connect(o.frequency);
    v.start(t);
    v.stop(t + dur + 2);
    nodes.push(v);
    const n = C.createBufferSource();
    n.buffer = AU.buf;
    const bp = C.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 2;
    bp.Q.value = 8;
    const ng = C.createGain();
    ng.gain.value = kind === 'whistle' ? 0.5 : 0.25;
    n.connect(bp);
    bp.connect(ng);
    ng.connect(g);
    n.start(t);
    n.stop(t + dur + 1);
    o.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.25);
    g.gain.setValueAtTime(vel * 0.85, t + dur * 0.8);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.4);
  } else if (kind === 'horn') {
    const lp = C.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(300, t);
    lp.frequency.linearRampToValueAtTime(1100, t + dur * 0.5);
    lp.frequency.linearRampToValueAtTime(400, t + dur);
    lp.connect(g);
    for (const d of [-6, 6]) osc('sawtooth', f, d).connect(lp);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + dur * 0.4);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.8);
  } else if (kind === 'strings') {
    const lp = C.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    lp.connect(g);
    for (const d of [-12, -4, 5, 11]) osc('sawtooth', f, d).connect(lp);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 1.4);
    g.gain.setValueAtTime(vel, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 1.5);
  } else if (kind === 'drum') {
    const o = osc('sine', f);
    o.frequency.setValueAtTime(f * 2.2, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    o.connect(g);
    const n = C.createBufferSource();
    n.buffer = AU.buf;
    const lp = C.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 300;
    const ng = C.createGain();
    ng.gain.setValueAtTime(0.6, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    n.connect(lp);
    lp.connect(ng);
    ng.connect(g);
    n.start(t);
    n.stop(t + 0.6);
    g.gain.setValueAtTime(vel, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
  }
  return nodes;
}
// how heavy the moment is: weather, the wall of a closed sea, an encounter, a capsize, and how dark or foggy it is
function musicMood() {
  const L = WX.loc || {};
  let I = Math.max(WX.stS || 0, (L.rain || 0) * 0.6, (L.storm || 0) * 0.9);
  const gd = typeof gateDepth === 'function' ? gateDepth(B.x, B.z) : -1e9;
  I = Math.max(I, smooth(-500, 0, gd) * 0.95);
  if (ENC && ENC.cur) I = Math.max(I, 0.75);
  if (CAP.t > 0) I = 1;
  if (B.knock > 0) I = Math.max(I, 0.8);
  if (B.over > 0.4) I = Math.max(I, 0.45);
  MU.It = clamp(I, 0, 1);
  MU.dark = clamp(Math.max(DARK * 0.9, (L.fog || 0) * 0.8), 0, 1);
}
setInterval(() => {
  try {
    musicTick();
  } catch (e) {
    console.error('music', e);
  }
}, 180);
// each sea's theme: a short tune you learn to recognise (scale degree, length in beats)
const THEMES = {
  king: [[2, 1], [4, 1], [5, 2], [4, 1], [2, 1], [1, 3]],
  witch: [[0, 2], [2, 1], [3, 1], [1, 2], [0, 3]],
  drown: [[4, 3], [3, 1], [2, 2], [0, 3]],
  murk: [[0, 3], [1, 1], [0, 2], [5, 3]],
  ember: [[0, 1], [2, 1], [3, 1], [4, 2], [3, 1], [2, 3]],
  sleep: [[4, 2], [5, 2], [4, 1], [2, 1], [1, 4]],
  frost: [[6, 2], [4, 2], [2, 2], [0, 4]],
  mael: [[0, 1], [1, 1], [0, 1], [4, 3], [3, 3]]
};
// a discovery, a capsize, a found thing: brighten for a while (and a little rising figure)
function musicLift(k) {
  const was = MU.lift;
  MU.lift = Math.max(MU.lift, k || 1);
  if ((k || 1) >= 1 && was < 0.5) musicCue('discover');
}
// voices: how many notes are sounding; the busy moments leave out the optional ones
MU.voices = [];
MU.mode = 'calm';
MU.modeT = 0;
MU.playT = 0;
MU.restT = 0;
MU.heard = {};
function mPlay(kind, midi, t, dur, vel, dest, must) {
  const now = AU.C.currentTime;
  MU.voices = MU.voices.filter(e => e > now);
  if (!must && MU.voices.length > 22) return;
  MU.voices.push(t + dur + 2);
  mNote(kind, midi, t, dur, vel, dest);
}
// short moments of music on top of whatever is playing
function musicCue(kind) {
  if (!AU.C || !MU.nodes || !MU.on) return;
  const N = MU.nodes,
    t = AU.C.currentTime + 0.05,
    M = SEAMUS[MU.sea] || SEAMUS.king,
    R = M.root;
  MU.restT = 0; // anything happening ends a quiet spell
  if (kind === 'discover') [0, 2, 4, 6].forEach((d, k) => mPlay('bell', R + 24 + M.scale[d % M.scale.length], t + k * 0.16, 1.2, 0.035, N.calm, true));
  if (kind === 'arrive') {
    const c = M.chords[0];
    for (const iv of c) mPlay('warm', R + iv, t, 3.5, 0.022, N.calm, true);
    [0, 2, 4].forEach((d, k) => mPlay('harp', R + 12 + M.scale[d], t + 0.3 + k * 0.28, 1.5, 0.06, N.calm, true));
  }
  if (kind === 'danger') {
    mPlay('drum', R - 24, t, 0.6, 0.4, N.heavy, true);
    mPlay('horn', R - 12, t + 0.05, 2.6, 0.05, N.heavy, true);
  }
  if (kind === 'win') {
    const up = [0, 4, 7, 12, 16];
    up.forEach((iv, k) => mPlay('horn', R + iv, t + k * 0.22, 1.4 + (k === 4 ? 1.8 : 0), 0.05, N.calm, true));
    for (const iv of [0, 4, 7, 12]) mPlay('warm', R + iv, t + 1.1, 4, 0.025, N.calm, true);
    mPlay('drum', R - 24, t + 1.1, 0.6, 0.35, N.calm, true);
  }
}
// what the moment is, for the music
function musicModeNow(I) {
  if (typeof REG !== 'undefined' && REG.on && (REG.st === 'race' || REG.st === 'count')) return 'race';
  if ((typeof DOCK !== 'undefined' && DOCK.on) || (typeof HBR !== 'undefined' && HBR.e)) return 'harbour';
  if (I > 0.65) return 'storm';
  if (I > 0.3) return 'tension';
  if (!B.anchor && B.speed > 4.2 && B.grv > 0.4) return 'sail';
  return 'calm';
}
function musicTick() {
  if (!AU.C || !MU.on) return;
  musicInit();
  const C = AU.C,
    N = MU.nodes,
    now = C.currentTime,
    dt = 0.18;
  musicMood();
  MU.I += (MU.It - MU.I) * 0.08;
  MU.lift *= 0.985;
  const I = MU.I;
  // the moment, held for a few seconds before it changes (no flickering between moods)
  const want = musicModeNow(I);
  MU.modeT = want === MU.want ? MU.modeT + dt : 0;
  MU.want = want;
  if (want !== MU.mode && (MU.modeT > (want === 'race' || want === 'storm' ? 0.5 : 3) || want === 'harbour')) {
    const was = MU.mode;
    MU.mode = want;
    if ((want === 'tension' || want === 'storm') && was !== 'storm' && was !== 'tension') musicCue('danger');
    if (want === 'harbour') musicCue('arrive');
  }
  const mode = MU.mode,
    race = mode === 'race',
    harb = mode === 'harbour';
  // quiet spells: after a few minutes of music in easy sailing, a minute or so of just the sea
  if (mode === 'calm' || mode === 'sail') {
    if (MU.restT > 0) MU.restT -= dt;
    else {
      MU.playT += dt;
      if (MU.playT > 150 + Math.random() * 60 && MU.lift < 0.3) {
        MU.playT = 0;
        MU.restT = 40 + Math.random() * 30;
      }
    }
  } else MU.restT = 0;
  const rest = MU.restT > 0 ? 1 : 0;
  N.out.gain.setTargetAtTime(MU.vol * (rest ? 0.25 : 1), now, rest ? 4 : 1.2);
  N.calm.gain.setTargetAtTime((1 - 0.65 * I) * (race ? 0.75 : 1), now, 1.5);
  N.heavy.gain.setTargetAtTime(race ? 0.85 : Math.min(1, I * 1.4), now, 1.5);
  N.tone.frequency.setTargetAtTime(lerp(6500, 1200, MU.dark) * (1 + MU.lift * 0.4) * (harb ? 0.8 : 1), now, 2);
  N.tremG.gain.setTargetAtTime(I * 0.6, now, 1);
  // which sea we are in, and its voice; a new sea plays its theme once, in full
  const sea = typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king';
  if (sea !== MU.sea) {
    MU.sea = sea;
    MU.chord = 0;
    MU.themeDue = !MU.heard[sea];
    MU.heard[sea] = 1;
    MU.restT = 0;
  }
  const M = SEAMUS[MU.sea] || SEAMUS.king,
    TH = THEMES[MU.sea] || THEMES.king,
    energy = race ? 1 : clamp(smooth(3.5, 8, B.speed) * (0.5 + 0.5 * B.grv) * (B.anchor ? 0 : 1), 0, 1),
    beat = 60 / (M.bpm * (1 + 0.35 * I + (race ? 0.45 : 0.12 * energy)) * (harb ? 0.85 : 1));
  N.drone.forEach((d, k) => {
    d.o.frequency.setTargetAtTime(mtof(M.root - 12 + (k ? 7 : 0)), now, 1);
    d.g.gain.setTargetAtTime(0.035 * I + 0.012 * MU.dark + (race ? 0.015 : 0), now, 2);
    d.f.frequency.setTargetAtTime(160 + 500 * I, now, 1.5);
  });
  if (MU.next < now) MU.next = now + 0.1;
  while (MU.next < now + 0.7) {
    const t = MU.next,
      s = MU.step++,
      bar = Math.floor(s / 8),
      inBar = s % 8,
      ch = M.chords[MU.chord % M.chords.length],
      R = M.root + (MU.dark > 0.6 && MU.sea === 'king' ? -2 : 0);
    // every two bars the chord moves on; pads hold it (lower at night, softer in harbour, gone in a quiet spell)
    if (s % 16 === 0) {
      if (s > 0) MU.chord = (MU.chord + 1 + (Math.random() < 0.25 ? 1 : 0)) % M.chords.length;
      const c2 = M.chords[MU.chord % M.chords.length];
      if (!rest) {
        for (const iv of c2)
          mPlay(M.pad, R + iv - (MU.dark > 0.5 ? 12 : 0), t, beat * 15.5, 0.028 * (1 - 0.3 * I) * (harb ? 0.8 : 1), N.calm, true);
        mPlay('pad', R - 12 + c2[0], t, beat * 15.5, 0.03, N.calm, true);
      }
      if (I > 0.25 || race)
        for (const iv of [c2[0], c2[1], c2[0] + 12]) mPlay('strings', R - 12 + iv, t, beat * 15.5, 0.018 + 0.035 * Math.max(I, race ? 0.5 : 0), N.heavy, true);
      if (MU.lift > 0.3) for (const iv of c2) mPlay('glass', R + 12 + iv, t, beat * 12, 0.02 * MU.lift, N.calm);
    }
    // the theme: in full when you sail into a sea for the first time; otherwise now and then, in calm and good sailing
    const themeTime = inBar === 0 && bar % 8 === 4 && (mode === 'calm' || mode === 'sail' || harb) && !rest && Math.random() < 0.6;
    if ((MU.themeDue && inBar === 0) || themeTime) {
      const full = MU.themeDue;
      MU.themeDue = false;
      let q = 0;
      const notes = full ? TH : TH.slice(0, 3 + Math.floor(Math.random() * 2)),
        shift = full ? 0 : Math.random() < 0.3 ? 1 : 0; // now and then a step higher: a variation
      for (const [deg, len] of notes) {
        const d = Math.min(M.scale.length - 1, deg + shift);
        mPlay(M.lead, R + 12 + M.scale[d], t + q * beat, beat * len * 0.95, (M.lead === 'bell' ? 0.05 : 0.045) * (full ? 1.15 : 1), N.calm, true);
        q += len;
      }
    } else if (inBar === 0 && bar % 2 === 1 && !rest && mode !== 'race' && Math.random() < 0.35 - 0.25 * I) {
      // a few free notes from the sea's instrument, in its scale
      let deg = Math.floor(Math.random() * 5);
      for (let q = 0; q < 2 + Math.floor(Math.random() * 3); q++) {
        deg = clamp(deg + (Math.random() < 0.5 ? -1 : 1), 0, M.scale.length - 1);
        mPlay(M.lead, R + 12 + M.scale[deg], t + q * beat * 1.5, beat * (q === 0 ? 2 : 1), M.lead === 'bell' ? 0.04 : 0.035, N.calm);
      }
    }
    // the harp: slow and free in calm; in good sailing it settles into a rhythm that follows your speed
    if (!rest) {
      if (energy > 0.35 || race) {
        const pat = [0, 1, 2, 1, 3, 1, 2, 1],
          iv = ch[pat[inBar] % ch.length] + (inBar === 4 ? 12 : 0);
        if (inBar % 2 === 0 || energy > 0.7 || race)
          mPlay('harp', R + 12 + iv, t, beat * 1.2, (0.035 + 0.04 * energy) * (inBar % 2 ? 0.6 : 1), N.calm);
      } else {
        const arpOn = (1 - I) * (1 - 0.6 * MU.dark) * (harb ? 0.6 : 1);
        if (Math.random() < arpOn * (inBar % 2 === 0 ? 0.7 : 0.3)) {
          const iv = ch[Math.floor(Math.random() * ch.length)] + (Math.random() < 0.4 ? 12 : 0);
          mPlay(M.pad === 'glass' || M.lead === 'bell' ? 'bell' : 'harp', R + 12 + iv, t, beat * 2, (M.lead === 'bell' ? 0.045 : 0.07) * (0.6 + 0.4 * Math.random()), N.calm);
        }
      }
    }
    if (M.bell > 0 && Math.random() < M.bell * (rest ? 0.03 : 0.05))
      mPlay('bell', R + 24 + M.scale[Math.floor(Math.random() * M.scale.length)], t, beat * 4, 0.03, N.calm);
    // the race: a driving drum; the weather: drums like far thunder, building with it
    if (race) {
      if (inBar === 0 || inBar === 4) mPlay('drum', R - 24, t, 0.5, 0.32, N.heavy, true);
      if (inBar === 2 || inBar === 6) mPlay('drum', R - 17, t, 0.4, 0.16, N.heavy);
      if (inBar % 2 === 1) mPlay('drum', R - 12, t, 0.25, 0.07, N.heavy);
      if (inBar === 0 && bar % 4 === 0) mPlay('horn', R - 12 + ch[0], t, beat * 6, 0.05, N.heavy, true);
    } else if (I > 0.35) {
      if (inBar === 0 || (inBar === 4 && I > 0.6)) mPlay('drum', R - 24, t, 0.5, 0.18 + 0.3 * I, N.heavy, true);
      if (I > 0.7 && (inBar === 3 || inBar === 7) && Math.random() < 0.6) mPlay('drum', R - 17, t, 0.4, 0.12 * I, N.heavy);
      if (I > 0.55 && inBar % 2 === 1 && Math.random() < 0.5) mPlay('drum', R - 12, t + beat * 0.5, 0.3, 0.06 * I, N.heavy);
      if (I > 0.5 && inBar === 0 && bar % 4 === 0) mPlay('horn', R - 12 + ch[0], t, beat * 6, 0.03 + 0.04 * I, N.heavy, true);
    }
    MU.next += beat;
  }
}
