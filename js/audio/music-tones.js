// =====================================================================
//  THE INSTRUMENTS OF THE SCORE. Every tone is made once, in small slices, and then simply played back: a pad note is one looping
//  recording and a volume, where it used to be three or four live tones and a filter. Richer, and lighter for a phone.
//  Pads: hundreds of slightly different voices spread round every overtone (the 'PADsynth' way), in stereo, with a seamless loop.
//  Plucks and drums: short recordings worked out from their own overtones (handpan, kalimba, clay pot, frame drum, seeds, bells...).
// =====================================================================
const TONE = { pads: {}, one: {}, queue: [], job: null, live: [] };
const PADSR = 24000,
  PADN = 1 << 17, // (5.5 seconds; every note plays it at another speed, so the loop is never heard)
  PADZ = [38, 50, 62, 74]; // (made at four heights; the notes between are the nearest one played a little faster or slower)
const toneHump = (f, c, w) => Math.exp(-((f - c) * (f - c)) / (2 * w * w));
// a: how strong overtone n (at f hertz) is; bw: how widely the voices of one note spread, in cents
const PADK = {
  warm: { bw: 26, a: (n, f) => (n === 1 ? 1.25 : 1 / Math.pow(n, 1.35)) / (1 + Math.pow(f / 1500, 2.4)) },
  amber: { bw: 20, a: (n, f) => (1 / Math.pow(n, 1.05)) / (1 + Math.pow(f / 1300, 2.6)) * (1 + 0.8 * toneHump(f, 480, 160)) },
  reed: { bw: 15, a: (n, f) => (n % 2 ? 1 : 0.35) / Math.pow(n, 0.95) / (1 + Math.pow(f / 1700, 2.4)) },
  choir: { bw: 44, a: (n, f) => (1 / Math.pow(n, 0.5)) * (0.18 * toneHump(f, 260, 160) + toneHump(f, 620, 130) + 0.5 * toneHump(f, 1080, 160) + 0.16 * toneHump(f, 2650, 300)) + (n === 1 ? 0.22 : 0) },
  glass: { bw: 9, a: (n, f) => ({ 1: 1, 2: 0.5, 3: 0.12, 4: 0.3, 6: 0.12, 8: 0.1, 12: 0.04 }[n] || 0) / (1 + Math.pow(f / 3600, 2)) },
  dark: { bw: 34, a: (n, f) => (1 / Math.pow(n, 1.5)) / (1 + Math.pow(f / 600, 2.4)) },
  strings: { bw: 24, a: (n, f) => (1 / Math.pow(n, 0.95)) / (1 + Math.pow(f / 1900, 2.2)) * (0.6 + 0.7 * toneHump(f, 460, 150) + 0.5 * toneHump(f, 1100, 260)) },
  air: { bw: 170, a: (n, f) => (n > 8 ? 0 : 1 / Math.pow(n, 0.75)) / (1 + Math.pow(f / 2600, 2)) }
};
// (the same four work tables every time: sixteen pads used to leave thirty megabytes for the clean-up, and that is a hitch)
const PADW = [];
const padBuf = (k, n) => (PADW[k] ? PADW[k].fill(0) : (PADW[k] = new Float32Array(n)));
// one pad at one height, in slices
function* padMake(kind, z) {
  const K = PADK[kind], N = PADN, f0 = mtof(PADZ[z]), re = padBuf(0, N), im = padBuf(1, N), hz = PADSR / N;
  let R = 1234 + z * 77 + kind.length * 991;
  const rnd = () => ((R = (R * 16807) % 2147483647) / 2147483647);
  for (let n = 1; n * f0 < PADSR * 0.42 && n < 60; n++) {
    const f = n * f0, A = K.a(n, f);
    if (A < 0.0008) continue;
    const w = Math.max(0.35, ((Math.pow(2, K.bw / 1200) - 1) * f * 0.5) * (n > 1 ? 1 : 0.8)), b0 = Math.max(1, Math.floor((f - 3 * w) / hz)), b1 = Math.min(N / 2 - 1, Math.ceil((f + 3 * w) / hz)),
      s = A / Math.sqrt(w); // (as loud however wide it is spread)
    for (let b = b0; b <= b1; b++) {
      const x = (b * hz - f) / w, m = s * Math.exp(-x * x * 0.5) * (0.4 + 0.9 * rnd()), p = rnd() * 6.2832, q = rnd() * 6.2832;
      // left is the real part of the sum and right the imaginary part: two recordings from one calculation
      const lr = m * Math.cos(p), li = m * Math.sin(p), rr = m * Math.cos(q), ri = m * Math.sin(q);
      re[b] += lr - ri; im[b] += li + rr;
      re[N - b] += lr + ri; im[N - b] += rr - li;
    }
    if (n % 6 === 0) yield;
  }
  yield;
  for (let i = 1, j = 0; i < N; i++) {
    let b = N >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    if ((i & 16383) === 0) yield;
  }
  let ops = 0;
  const co = padBuf(2, N / 2), si = padBuf(3, N / 2);
  for (let k = 0; k < N / 2; k++) { co[k] = Math.cos((6.283185307 * k) / N); si[k] = Math.sin((6.283185307 * k) / N); if ((k & 16383) === 0) yield; }
  for (let L = 2; L <= N; L <<= 1) {
    const h = L >> 1, st = N / L;
    for (let i = 0; i < N; i += L) {
      for (let k = 0, a = i, c = i + h, w = 0; k < h; k++, a++, c++, w += st) {
        const wr = co[w], wi = si[w], xr = re[c] * wr - im[c] * wi, xi = re[c] * wi + im[c] * wr;
        re[c] = re[a] - xr; im[c] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
      if ((ops += h) > 12000) { ops = 0; yield; }
    }
  }
  let e = 0;
  for (let i = 0; i < N; i += 7) e += re[i] * re[i] + im[i] * im[i];
  const g = 0.3 / Math.sqrt(e / (N / 7) / 2 + 1e-12);
  for (let i = 0; i < N; i++) { re[i] *= g; im[i] *= g; if ((i & 32767) === 0) yield; }
  const B = AU.C.createBuffer(2, N, PADSR);
  B.copyToChannel(re, 0);
  yield;
  B.copyToChannel(im, 1);
  TONE.pads[kind + z] = B;
}
// ---------- plucks and drums: [overtone, strength, seconds to die away] and a few extras ----------
const ONESR = 32000;
const ONEK = {
  // tuned ones, at A3 (57) and A4 (69)
  handpan: { len: 3.4, p: [[1, 1, 1.5], [1.003, 0.35, 1.7], [2, 0.55, 1.05], [2.996, 0.32, 0.8], [4.02, 0.07, 0.35], [5.1, 0.04, 0.2]], at: 0.004, tap: [0.05, 900, 0.018], tuned: 1 },
  kalimba: { len: 2.2, p: [[1, 1, 0.75], [2.01, 0.12, 0.4], [5.42, 0.09, 0.09], [6.3, 0.12, 0.06]], at: 0.002, tap: [0.08, 2400, 0.008], tuned: 1 },
  gong: { len: 5.5, p: [[1, 1, 2.4], [1.004, 0.5, 2.6], [1.505, 0.28, 1.6], [2.01, 0.4, 1.5], [2.74, 0.16, 0.8], [4.07, 0.08, 0.5]], at: 0.012, tap: [0.03, 700, 0.03], tuned: 1 },
  // clay, skin, wood, seeds: their own height
  udu: { len: 0.9, f: 92, glide: [1.0, 1.5, 0.07], p: [[1, 1, 0.26], [2.02, 0.12, 0.09]], at: 0.012, tap: [0.03, 500, 0.02] },
  uduhi: { len: 0.35, f: 318, p: [[1, 1, 0.06], [2.7, 0.3, 0.03]], at: 0.002, tap: [0.22, 1900, 0.014] },
  frame: { len: 1.3, f: 74, glide: [1.35, 1, 0.03], p: [[1, 1, 0.36], [1.59, 0.35, 0.2], [2.14, 0.2, 0.13]], at: 0.005, tap: [0.12, 420, 0.05] },
  framehi: { len: 0.4, f: 236, p: [[1, 0.8, 0.08], [1.59, 0.5, 0.06], [2.3, 0.3, 0.04]], at: 0.002, tap: [0.4, 1500, 0.03] },
  tabla: { len: 0.9, f: 294, p: [[1, 0.5, 0.18], [2, 1, 0.24], [3, 0.4, 0.14], [4.02, 0.15, 0.07]], at: 0.002, tap: [0.16, 2100, 0.012] },
  log: { len: 0.7, f: 165, p: [[1, 1, 0.16], [2.78, 0.3, 0.07], [5.2, 0.08, 0.03]], at: 0.003, tap: [0.08, 800, 0.012] },
  deep: { len: 2.2, f: 49, glide: [1.6, 1, 0.05], p: [[1, 1, 0.62], [1.62, 0.25, 0.3]], at: 0.008, tap: [0.1, 260, 0.09] },
  shaker: { len: 0.16, noise: [6200, 0.8, 0.03, 0.022] },
  seeds: { len: 0.3, noise: [3900, 1.4, 0.05, 0.05], grain: 26 },
  brush: { len: 0.5, noise: [1900, 0.6, 0.12, 0.09] },
  ankle: { len: 0.6, bells: [4100, 4790, 5630, 6120, 7350, 8240], d: 0.13 },
  rain: { len: 4.5, rain: 1 }
};
function* oneMake(kind, v) {
  const K = ONEK[kind], S = ONESR, N = Math.floor(K.len * S), d = new Float32Array(N);
  let R = 77 + v * 1313 + kind.length * 17;
  const rnd = () => ((R = (R * 16807) % 2147483647) / 2147483647), f0 = K.tuned ? mtof(v ? 69 : 57) : K.f || 0;
  if (K.p) {
    let c = 0;
    for (const [m, a, dec] of K.p) {
      let ph = 0;
      const n = Math.min(N, Math.floor(dec * 7 * S)), kd = Math.exp(-1 / (dec * S)), G = K.glide;
      let e = a, gl = 1;
      const kg = G ? Math.exp(-1 / (G[2] * S)) : 0;
      for (let i = 0; i < n; i++) {
        ph += (6.283185307 * f0 * m * (G ? G[1] + (G[0] - G[1]) * gl : 1)) / S;
        d[i] += Math.sin(ph) * e;
        e *= kd;
        gl *= kg;
        if (++c > 14000) { c = 0; yield; }
      }
    }
    const at = Math.floor(K.at * S);
    for (let i = 0; i < at; i++) d[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / at);
  }
  // noise through a simple ringing filter
  const hiss = (amp, fr, q, at, dec, grain) => {
    let lo = 0, bp = 0, g = 1;
    const F = 2 * Math.sin((Math.PI * Math.min(fr, S / 6.5)) / S), Q = 1 / Math.max(0.5, q), n = Math.min(N, Math.floor((at + dec * 8) * S));
    for (let i = 0; i < n; i++) {
      const t = i / S;
      if (grain && i % Math.floor(S / 260) === 0) g = rnd() < 0.55 ? rnd() * 1.6 : 0.1;
      const hp = (rnd() * 2 - 1) - lo - Q * bp;
      bp += F * hp;
      lo += F * bp;
      d[i] += bp * amp * g * (t < at ? t / at : Math.exp(-(t - at) / dec));
    }
  };
  if (K.tap) hiss(K.tap[0] * 2, K.tap[1], 0.9, 0.001, K.tap[2]);
  if (K.noise) hiss(1, K.noise[0], K.noise[1], K.noise[2], K.noise[3], K.grain);
  yield;
  if (K.bells) for (const f of K.bells) {
    const a = 0.5 + rnd() * 0.5, o = Math.floor(rnd() * 0.02 * S), dd = K.d * (0.6 + rnd() * 0.8);
    for (let i = o; i < N; i++) d[i] += Math.sin((6.283185307 * f * (1 + 0.01 * v) * (i - o)) / S) * a * Math.exp(-(i - o) / S / dd);
    yield;
  }
  // a rainstick: thousands of seeds trickling through thorns, thick at first and thinning out
  if (K.rain) for (let q = 0; q < 900; q++) {
    const t = Math.pow(rnd(), 1.5) * (K.len - 0.2), i0 = Math.floor(t * S), f = 2200 + rnd() * 4800, a = (0.15 + rnd() * 0.5) * Math.min(1, t / 0.5), n = 260;
    for (let i = 0; i < n && i0 + i < N; i++) d[i0 + i] += Math.sin((6.283185307 * f * i) / S) * a * Math.exp(-i / 60);
    if (q % 60 === 0) yield;
  }
  let pk = 0;
  for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(d[i]));
  const fade = Math.min(1200, N >> 2);
  for (let i = 0; i < N; i++) d[i] *= (0.9 / (pk || 1)) * (i > N - fade ? (N - i) / fade : 1);
  const B = AU.C.createBuffer(1, N, S);
  B.copyToChannel(d, 0);
  TONE.one[kind + v] = B;
}
// ask for tones; the ones the sea you are in needs go first
function tonesWant(pads, ones) {
  const add = (k, f) => { if (!TONE.queue.some(q => q.k === k)) TONE.queue.push({ k, f }); };
  const Q0 = TONE.queue;
  TONE.queue = [];
  for (const z of [1, 2, 0, 3]) for (const p of pads) if (PADK[p] && !TONE.pads[p + z]) add('P' + p + z, () => padMake(p, z));
  for (const o of ones) for (const v of [0, 1]) if (ONEK[o] && !TONE.one[o + v]) add('O' + o + v, () => oneMake(o, v));
  for (const q of Q0) add(q.k, q.f);
  // (the pads of seas left behind go, when there are many: a megabyte each)
  const keys = Object.keys(TONE.pads);
  if (keys.length > 22) for (const k of keys) if (!pads.includes(k.slice(0, -1))) delete TONE.pads[k];
}
// a few thousandths of a second of work at a time, between the frames
function tonesWork(ms) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    if (!TONE.job) {
      const q = TONE.queue.shift();
      if (!q) {
        PADW.length = 0;
        return false;
      }
      TONE.job = q.f();
    }
    if (TONE.job.next().done) TONE.job = null;
  }
  return true;
}
setInterval(() => {
  if (AU.C && MU.on && (TONE.job || TONE.queue.length)) try { tonesWork(3); } catch (e) { TONE.job = null; console.error('tones', e); }
}, 40);
// play a pad note: rises slowly, holds, and sinks away under the next one
function padPlay(kind, midi, t, dur, vel, dest, rise, fall) {
  let z = 0;
  for (let i = 1; i < 4; i++) if (Math.abs(midi - PADZ[i]) < Math.abs(midi - PADZ[z])) z = i;
  const B = TONE.pads[kind + z];
  if (!B) return false;
  const C = AU.C, s = C.createBufferSource(), g = C.createGain(), a = Math.min(rise || 3, dur * 0.6), r = fall || 3.5;
  s.buffer = B;
  s.loop = true;
  s.playbackRate.value = Math.pow(2, (midi - PADZ[z]) / 12) * (1 + (Math.random() - 0.5) * 0.002);
  s.connect(g);
  g.connect(dest);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 0.7, t + a * 0.55);
  g.gain.linearRampToValueAtTime(vel, t + a);
  g.gain.setValueAtTime(vel, t + Math.max(a, dur));
  g.gain.linearRampToValueAtTime(vel * 0.35, t + Math.max(a, dur) + r * 0.45);
  g.gain.linearRampToValueAtTime(0, t + Math.max(a, dur) + r);
  s.start(t, Math.random() * 5);
  TONE.live = TONE.live.filter(q => q.end > C.currentTime);
  TONE.live.push({ g, end: t + dur + r });
  s.stop(t + Math.max(a, dur) + r + 0.05);
  return true;
}
// play a pluck or a drum. midi only for the tuned ones; rate makes the others a little different every time
function onePlay(kind, midi, t, vel, dest, pan, rate) {
  const K = ONEK[kind], v = K.tuned ? (midi > 63 ? 1 : 0) : Math.random() < 0.5 ? 0 : 1, B = TONE.one[kind + v];
  if (!B) return false;
  const C = AU.C, s = C.createBufferSource(), g = C.createGain();
  s.buffer = B;
  s.playbackRate.value = K.tuned ? Math.pow(2, (midi - (v ? 69 : 57)) / 12) : (rate || 1) * (1 + (Math.random() - 0.5) * 0.05);
  g.gain.value = vel;
  s.connect(g);
  if (pan && C.createStereoPanner) {
    const p = C.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    g.connect(p);
    p.connect(dest);
  } else g.connect(dest);
  s.start(t);
  return true;
}
// every pad that sounds now sinks away (a new sea has another key)
function padsHush(t, k) {
  for (const q of TONE.live) {
    q.g.gain.cancelScheduledValues(t);
    q.g.gain.setTargetAtTime(0, t, k);
  }
  TONE.live = [];
}
