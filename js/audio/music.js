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
// each sea: a root note (MIDI), a scale, two walks of four chords (A and B, taken in turns), its tempo, and its instruments:
//  pads: the bed, the colour that comes and goes over it, and what drifts high above; pluck: what plays the slow broken chords;
//  kit: its light hand percussion, sixteen steps to the four beats (X full, x soft, o a ghost that only sometimes sounds).
//  A chord is written from its bass note up; the notes are then laid out so that every voice moves as little as it can.
const SEAMUS = {
  king: {
    root: 50, scale: [0, 2, 4, 7, 9, 11, 14], bpm: 66, pad: 'warm', pads: ['warm', 'choir', 'air'], lead: 'flute', pluck: ['handpan', 'kalimba'], bell: 0.2, choir: 0,
    chords: [[0, 4, 7, 14], [5, 9, 12, 16], [9, 12, 16, 23], [7, 12, 14, 21]],
    chordsB: [[2, 5, 9, 16], [4, 7, 12, 14], [5, 9, 12, 19], [10, 14, 17, 21]],
    kit: { udu: 'X.....x...o.....', uduhi: '....o......x..o.', shaker: 'o.x.o.x.o.x.o.xo', tabla: '...o......x....o' }
  },
  witch: {
    root: 50, scale: [0, 2, 3, 7, 9, 10, 14], bpm: 58, pad: 'reed', pads: ['reed', 'warm', 'air'], lead: 'whistle', pluck: ['kalimba', 'handpan'], bell: 0.1, choir: 0.2,
    chords: [[0, 7, 10, 15], [5, 9, 12, 19], [10, 14, 17, 21], [3, 7, 10, 14]],
    chordsB: [[8, 12, 15, 19], [10, 14, 17, 24], [0, 7, 14, 15], [7, 10, 14, 17]],
    kit: { frame: 'X.......x.....o.', framehi: '......x.....o...', seeds: 'x...o...x...o.o.', log: '...o.....x......' }
  },
  drown: {
    root: 45, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 52, pad: 'choir', pads: ['choir', 'glass', 'air'], lead: 'bell', pluck: ['gong', 'handpan'], bell: 0.4, choir: 0.8,
    chords: [[0, 7, 14, 15], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 19]],
    chordsB: [[5, 8, 12, 19], [8, 12, 15, 22], [0, 3, 7, 14], [7, 10, 14, 17]],
    kit: { udu: 'x.........o.....', deep: 'X...............', brush: '....x.......x...', uduhi: '.......o......o.' }
  },
  murk: {
    root: 43, scale: [0, 1, 3, 5, 7, 8, 10], bpm: 46, pad: 'dark', pads: ['dark', 'warm', 'air'], lead: 'horn', pluck: ['handpan', 'gong'], bell: 0.05, choir: 0.3,
    chords: [[0, 7, 10, 15], [8, 12, 15, 19], [1, 5, 8, 12], [0, 3, 7, 14]],
    chordsB: [[5, 8, 12, 15], [3, 7, 10, 14], [1, 5, 8, 15], [0, 7, 12, 15]],
    kit: { log: 'x.....o...x.....', frame: 'X...............', seeds: '........x.......' }
  },
  ember: {
    root: 41, scale: [0, 1, 4, 5, 7, 8, 10], bpm: 74, pad: 'amber', pads: ['amber', 'reed', 'air'], lead: 'horn', pluck: ['kalimba', 'handpan'], bell: 0.12, choir: 0,
    chords: [[0, 4, 7, 12], [1, 5, 8, 12], [10, 13, 17, 20], [0, 4, 7, 14]],
    chordsB: [[5, 8, 12, 15], [1, 5, 8, 15], [3, 7, 10, 13], [0, 4, 7, 10]],
    kit: { frame: 'X.....x...X.....', framehi: '...x....o..x..o.', tabla: '..o..x..x....x.o', ankle: 'x...x...x...x...' }
  },
  sleep: {
    root: 53, scale: [0, 2, 4, 7, 9, 11, 14], bpm: 44, pad: 'glass', pads: ['glass', 'warm', 'choir'], lead: 'bell', pluck: ['kalimba', 'gong'], bell: 0.5, choir: 0.15,
    chords: [[0, 7, 11, 16], [5, 9, 12, 16], [9, 12, 16, 19], [2, 5, 9, 16]],
    chordsB: [[4, 7, 11, 14], [5, 9, 14, 16], [0, 4, 7, 14], [7, 12, 14, 21]],
    kit: { udu: 'x...............', uduhi: '......o.....x...', brush: '....o.......o...' }
  },
  frost: {
    root: 55, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 50, pad: 'glass', pads: ['glass', 'choir', 'air'], lead: 'bell', pluck: ['gong', 'kalimba'], bell: 0.55, choir: 0.1,
    chords: [[0, 7, 11, 14], [2, 6, 9, 16], [-3, 4, 7, 12], [4, 7, 11, 18]],
    chordsB: [[-7, 0, 4, 9], [0, 4, 7, 14], [2, 6, 9, 14], [-5, 2, 7, 11]],
    kit: { deep: 'X...............', ankle: '....x.......o...', brush: '..o...x...o...x.', log: '..........o.....' }
  },
  mael: {
    root: 40, scale: [0, 1, 3, 6, 7, 8, 11], bpm: 80, pad: 'dark', pads: ['dark', 'choir', 'strings'], lead: 'horn', pluck: ['gong', 'handpan'], bell: 0.2, choir: 0.6,
    chords: [[0, 1, 6, 7], [1, 3, 8, 11], [-1, 3, 6, 8]],
    chordsB: [[0, 3, 7, 11], [8, 12, 15, 18], [-1, 3, 6, 8]],
    kit: { deep: 'X.....x...X.....', frame: '...x..x....x..o.', log: 'o.o.o.o.o.o.o.o.' }
  }
};
// how the score breathes: each part lasts four chords (about a minute), and what it lets sound grows and thins out again
const PARTS = {
  drift: { perc: 0, pluck: 0.12, tune: 0.2, colour: 0.75, next: ['glow', 'glow', 'sway'] }, // pads and air
  glow: { perc: 0.18, pluck: 0.55, tune: 0.45, colour: 0.5, next: ['sway', 'sway', 'bloom'] }, // the plucks join, a drum now and then
  sway: { perc: 0.62, pluck: 0.7, tune: 0.4, colour: 0.45, next: ['bloom', 'glow', 'drift'] }, // the hands find a rhythm
  bloom: { perc: 0.8, pluck: 0.8, tune: 0.95, colour: 1, next: ['glow', 'drift', 'drift'] } // everything open, and the tune
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function musicInit() {
  const C = AU.C;
  if (!C || MU.nodes) return;
  const N = {};
  N.out = C.createGain();
  N.out.gain.value = MU.vol;
  N.out.connect(C.__mus || C.destination);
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
  // three beds of pads, each behind its own slowly opening and closing filter, and an echo for what is plucked
  N.lay = [0, 1, 2].map(k => {
    const f = C.createBiquadFilter(),
      g = C.createGain();
    f.type = 'lowpass';
    f.frequency.value = 1500;
    f.Q.value = 0.4;
    g.gain.value = k ? 0.4 : 1;
    f.connect(g);
    g.connect(N.calm);
    return { f, g };
  });
  N.pluck = C.createGain();
  N.pluck.connect(N.calm);
  N.perc = C.createGain();
  N.perc.connect(N.calm);
  {
    const a = C.createDelay(1.5),
      b = C.createDelay(1.5),
      f = C.createBiquadFilter(),
      fb = C.createGain(),
      pa = C.createStereoPanner(),
      pb = C.createStereoPanner(),
      send = C.createGain();
    a.delayTime.value = b.delayTime.value = 0.6;
    f.type = 'lowpass';
    f.frequency.value = 1900;
    fb.gain.value = 0.42;
    pa.pan.value = -0.6;
    pb.pan.value = 0.6;
    send.gain.value = 0.34;
    send.connect(f);
    f.connect(a);
    a.connect(pa);
    a.connect(b);
    b.connect(pb);
    b.connect(fb);
    fb.connect(f);
    pa.connect(N.calm);
    pb.connect(N.calm);
    N.pluck.connect(send);
    N.echo = { a, b, send };
  }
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
  // (the made instruments of music-tones.js; the live tones below are only for the first seconds, until those are ready)
  const wk = kind === 'pad' ? 'warm' : kind === 'brass' ? 'amber' : kind;
  if (PADK[wk]) {
    if (padPlay(wk, midi, t, dur, vel * 2.1, dest || N.calm, Math.min(dur * 0.4, 3.2), 3.4)) return [];
    if (kind === 'amber') kind = 'brass';
    if (kind === 'air') return [];
  }
  if (ONEK[kind]) return onePlay(kind, midi, t, vel, dest || N.pluck, (Math.random() - 0.5) * 0.8), [];
  if (kind === 'drum' && onePlay(midi < 24 ? 'deep' : 'frame', 0, t, vel * 0.9, dest || N.heavy, 0, midi < 24 ? 1 : 1 + (midi - 24) * 0.05)) return [];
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
    ng.gain.value = kind === 'whistle' ? 0.4 : 0.22;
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
// (how loud and where each drum sits)
const KITV = { udu: 0.2, uduhi: 0.055, frame: 0.17, framehi: 0.05, tabla: 0.055, log: 0.075, deep: 0.17, shaker: 0.042, seeds: 0.045, brush: 0.055, ankle: 0.022 },
  KITP = { udu: -0.1, uduhi: 0.3, frame: 0.05, framehi: -0.35, tabla: 0.4, log: -0.4, deep: 0, shaker: 0.5, seeds: -0.5, brush: 0.35, ankle: -0.45 };
const jit = () => Math.random() * 0.016,
  pickOne = a => a[Math.floor(Math.random() * a.length)];
MU.part = 'glow';
// lay a chord out for the pads: the bass low, and four voices between about C3 and G4 that each go to the nearest free note
function voiceLead(c, R, low) {
  const lo = 53 + (low || 0), hi = lo + 21, old = MU.up || [57, 62, 66, 69];
  let bass = R + c[0];
  while (bass > 47) bass -= 12;
  while (bass < 36) bass += 12;
  const up = [], pcs = c.slice(1).concat(c[0]).map(x => (((R + x) % 12) + 12) % 12);
  pcs.forEach((pc, i) => {
    let best = null, bd = 1e9;
    for (let m = lo; m <= hi; m++) {
      if (m % 12 !== pc || up.includes(m)) continue;
      const near = Math.min(...old.map(o => Math.abs(o - m))), rub = up.some(u => Math.abs(u - m) === 1) ? 6 : up.some(u => Math.abs(u - m) === 2) ? 2 : 0, d = near + rub + Math.abs(m - (lo + 10)) * 0.12;
      if (d < bd) { bd = d; best = m; }
    }
    if (best !== null) up.push(best);
  });
  up.sort((a, b) => a - b);
  MU.up = up;
  return { bass, up };
}
// a pad from the made recordings, or (in the first seconds) from the live tones
function padOr(kind, midi, t, dur, vel, dest) {
  if (!padPlay(kind, midi, t, dur, vel, dest, 4.2, 4.2)) mNote(kind === 'air' ? 'glass' : kind, midi, t, dur, vel * 0.4, dest);
}
function musicTick() {
  if (!AU.C || !MU.on) return;
  musicInit();
  const C = AU.C,
    N = MU.nodes,
    now = C.currentTime,
    dt = 0.18;
  musicMood();
  const O = MU.only; // (the listening round asks for one sea, one mood, one speed: audio/listen.js)
  if (O) (MU.It = O.I || 0), (MU.dark = O.dark || 0);
  MU.I += (MU.It - MU.I) * 0.08;
  MU.lift *= 0.985;
  const I = MU.I;
  // the moment, held for a few seconds before it changes (no flickering between moods)
  const want = O ? (I > 0.65 ? 'storm' : I > 0.3 ? 'tension' : O.sp > 0.3 ? 'sail' : 'calm') : musicModeNow(I);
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
  // quiet spells: after some minutes of music in easy sailing, a while of almost only the sea, with one far, soft chord under it
  if (mode === 'calm' || mode === 'sail') {
    if (MU.restT > 0) MU.restT -= dt;
    else {
      MU.playT += dt;
      if (MU.playT > 260 + Math.random() * 60 && MU.lift < 0.3 && MU.part === 'drift') {
        MU.playT = 0;
        MU.restT = 30 + Math.random() * 25;
      }
    }
  } else MU.restT = 0;
  const rest = MU.restT > 0 && !O ? 1 : 0;
  N.out.gain.setTargetAtTime(MU.vol * (rest ? 0.5 : 1), now, rest ? 5 : 2);
  N.calm.gain.setTargetAtTime((1 - 0.6 * I) * (race ? 0.75 : 1), now, 1.5);
  N.heavy.gain.setTargetAtTime(race ? 0.85 : Math.min(1, I * 1.4), now, 1.5);
  N.tone.frequency.setTargetAtTime(lerp(7500, 2100, MU.dark) * (1 + MU.lift * 0.4) * (harb ? 0.8 : 1), now, 2);
  N.tremG.gain.setTargetAtTime(I * 0.6, now, 1);
  // the beds breathe, each at its own pace: brighter and darker, nearer and further, never twice the same
  {
    const P = PARTS[MU.part] || PARTS.glow,
      w = (a, b, p) => 0.5 + 0.5 * Math.sin(now / a + p) * Math.cos(now / b + p * 2),
      open = (1 - 0.45 * MU.dark) * (1 - 0.35 * I) * (1 + 0.35 * MU.lift);
    N.lay[0].f.frequency.setTargetAtTime((1100 + 2300 * w(17, 29, 0)) * open, now, 1.5);
    N.lay[1].f.frequency.setTargetAtTime((900 + 3300 * w(23, 13, 1.7)) * open, now, 1.5);
    N.lay[2].f.frequency.setTargetAtTime((1800 + 5200 * w(31, 19, 3.1)) * open, now, 1.5);
    N.lay[0].g.gain.setTargetAtTime(0.8 + 0.2 * w(37, 21, 0.6), now, 2);
    N.lay[1].g.gain.setTargetAtTime(P.colour * (0.25 + 0.75 * w(27, 43, 2.2)), now, 3);
    N.lay[2].g.gain.setTargetAtTime((rest ? 0.8 : 0.3 + 0.5 * w(41, 33, 4)) * (1 - 0.5 * I), now, 3);
  }
  // which sea we are in, and its voice; a new sea plays its theme once, in full
  const sea = O ? O.sea : typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king';
  if (sea !== MU.sea) {
    MU.sea = sea;
    MU.chord = 0;
    MU.themeDue = !MU.heard[sea];
    MU.heard[sea] = 1;
    MU.restT = 0;
    MU.kitFor = null;
    MU.step = 0; // (its first chord comes at once, and the chord of the sea behind you sinks away)
    MU.walkB = false;
    padsHush(now, 1.6);
  }
  const M = SEAMUS[MU.sea] || SEAMUS.king,
    TH = THEMES[MU.sea] || THEMES.king,
    energy = race ? 1 : O ? O.sp || 0 : clamp(smooth(3.5, 8, B.speed) * (0.5 + 0.5 * B.grv) * (B.anchor ? 0 : 1), 0, 1),
    beat = 60 / (M.bpm * (1 + 0.35 * I + (race ? 0.45 : 0.12 * energy)) * (harb ? 0.85 : 1));
  if (MU.kitFor !== MU.sea) {
    MU.kitFor = MU.sea;
    tonesWant([...M.pads, 'warm', 'strings'], [...M.pluck, ...Object.keys(M.kit), 'rain', 'deep', 'frame']);
    N.echo.a.delayTime.setTargetAtTime(Math.min(1.4, (60 / M.bpm) * 0.75), now, 0.5);
    N.echo.b.delayTime.setTargetAtTime(Math.min(1.4, 60 / M.bpm), now, 0.5);
  }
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
      R = M.root;
    let ch = MU.chNow || M.chords[0];
    // every two bars the chord moves on; after four chords the score moves to its next part, and to the other walk
    if (s % 16 === 0) {
      if (s > 0) MU.chord++;
      const walk = MU.walkB ? M.chordsB : M.chords;
      if (s === 0 || MU.chord >= walk.length) {
        if (s > 0) {
          MU.chord = 0;
          MU.part = pickOne((PARTS[MU.part] || PARTS.glow).next);
          MU.walkB = !MU.walkB && Math.random() < 0.75;
        }
        if (MU.part === 'bloom' || MU.part === 'drift') onePlay('rain', 0, t + beat * (2 + Math.random() * 6), 0.075 * (1 - I), N.perc, Math.random() - 0.5);
      }
      const c2 = (MU.walkB ? M.chordsB : M.chords)[MU.chord % (MU.walkB ? M.chordsB : M.chords).length],
        V = voiceLead(c2, R, MU.dark > 0.6 ? -5 : 0),
        len = beat * 15,
        k = (1 - 0.3 * I) * (harb ? 0.85 : 1);
      ch = MU.chNow = c2;
      if (!rest) {
        // the bed: the low note and four voices above; then the colour, thinner; then two notes floating high up
        padOr(M.pads[0], V.bass, t, len, 0.074 * k, N.lay[0].f);
        V.up.forEach((m, q) => padOr(M.pads[0], m, t + q * 0.35, len, (0.066 - q * 0.004) * k, N.lay[0].f));
        for (const q of [1, 3]) if (V.up[q]) padOr(M.pads[1], V.up[q] + (q === 3 && Math.random() < 0.4 ? 12 : 0), t + 1.5 + q * 0.8, len - 1, 0.062 * k, N.lay[1].f);
        padOr(M.pads[2], V.up[V.up.length - 1] + 12, t + 3, len - 2, 0.05 * k, N.lay[2].f);
        if (Math.random() < 0.6) padOr(M.pads[2], V.up[1] + 12, t + beat * 8, beat * 9, 0.042 * k, N.lay[2].f);
      } else {
        padOr(M.pads[0], V.bass, t, len, 0.07, N.lay[0].f);
        padOr(M.pads[2], V.up[2] + 12, t + 2, len, 0.075, N.lay[2].f);
      }
      if (I > 0.25 || race)
        for (const m of [V.bass + 12, V.up[0], V.bass + 19]) mPlay('strings', m, t, beat * 15.5, 0.018 + 0.035 * Math.max(I, race ? 0.5 : 0), N.heavy, true);
      if (MU.lift > 0.3) for (const m of V.up) mPlay('glass', m + 12, t, beat * 12, 0.02 * MU.lift, N.calm);
    }
    // the theme: in full when you sail into a sea for the first time; otherwise now and then, in calm and good sailing
    const themeTime = inBar === 0 && bar % 8 === 4 && (mode === 'calm' || mode === 'sail' || harb) && !rest && Math.random() < (PARTS[MU.part] || PARTS.glow).tune;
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
    // the plucks: slow and free in calm, with an echo; in good sailing they settle into a rolling figure that follows your speed
    const P = PARTS[MU.part] || PARTS.glow,
      U = MU.up && MU.up.length ? MU.up : [R + 12, R + 16, R + 19],
      pk = M.pluck[bar % 4 === 3 ? 1 : 0];
    if (!rest) {
      if (energy > 0.35 || race) {
        const fig = [0, 2, 1, 3, 2, 1, 3, 2];
        for (const h of [0, 2]) {
          const q = inBar * 2 + h / 2;
          if (h && energy < 0.6 && !race && Math.random() < 0.6) continue;
          onePlay(pk, U[fig[q % 8] % U.length] + (q % 8 === 3 ? 12 : 0), t + (h * beat) / 4 + jit(), (0.1 + 0.07 * energy) * (h ? 0.55 : q % 4 ? 0.8 : 1), N.pluck, 0.5 * Math.sin(s * 0.9 + h));
        }
      } else if (Math.random() < P.pluck * (1 - 0.7 * I) * (1 - 0.35 * MU.dark) * (inBar % 2 ? 0.55 : 1)) {
        const m = U[Math.floor(Math.random() * U.length)] + (Math.random() < 0.3 ? 12 : 0),
          late = Math.random() < 0.4 ? beat * 0.5 : 0;
        onePlay(pk, m, t + late + jit(), 0.13 * (0.55 + 0.45 * Math.random()), N.pluck, Math.random() * 1.2 - 0.6);
        // (sometimes a second note answers it, a step or two away)
        if (Math.random() < 0.35) onePlay(pk, U[Math.floor(Math.random() * U.length)], t + late + beat * 0.75 + jit(), 0.075, N.pluck, Math.random() * 1.2 - 0.6);
      }
    }
    if (M.bell > 0 && Math.random() < M.bell * (rest ? 0.03 : 0.05))
      mPlay('bell', R + 24 + M.scale[Math.floor(Math.random() * M.scale.length)], t, beat * 4, 0.022, N.calm);
    // the hands: clay, skin, wood and seeds, quiet and a little loose. They come and go with the part, wake up when the boat runs,
    // hush at night and in harbour, and leave the big moments to the big drums
    MU.pk = (MU.pk || 0) + ((rest || race ? 0 : clamp(P.perc + 0.45 * energy, 0, 1) * (1 - I) * (1 - 0.45 * MU.dark) * (harb ? 0.6 : 1)) - (MU.pk || 0)) * 0.12;
    if (MU.pk > 0.06)
      for (const d in M.kit) {
        const L = M.kit[d], hi = d === 'shaker' || d === 'seeds' || d === 'ankle' || d === 'brush';
        for (let q = 0; q < 4; q++) {
          const c = L[(inBar % 4) * 4 + q];
          if (c === '.') continue;
          // (the first drum is always the low one; the others wait until there is room for them)
          if (Math.random() > (c === 'X' ? 0.35 + MU.pk : c === 'x' ? MU.pk * 1.15 : MU.pk * 0.55)) continue;
          onePlay(d, 0, t + (q * beat) / 4 + (q % 2 ? beat * 0.03 : 0) + jit(), KITV[d] * (0.45 + 0.55 * MU.pk) * (c === 'X' ? 1 : c === 'x' ? 0.72 : 0.42) * (0.8 + 0.4 * Math.random()), N.perc, KITP[d] + (hi ? 0.2 * Math.sin(s) : 0));
        }
      }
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
