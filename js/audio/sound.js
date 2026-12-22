// ---------- sound: wind and water from one loop of noise ----------
const AU = {};
function audioStart() {
  if (AU.C) return;
  try {
    // (on phones a bigger sound buffer: the smallest one, made for instant response, runs dry when the phone
    //  is busy, and that is heard as crackles and gaps. ~0.1 s later is not noticeable for sea and wind)
    const AC = window.AudioContext || window.webkitAudioContext;
    let C0;
    try {
      C0 = new AC({ latencyHint: typeof MOBILE !== 'undefined' && MOBILE ? 'playback' : 'interactive' });
    } catch (e) {
      C0 = new AC();
    }
    const C = (AU.C = C0);
    const buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const mk = (type, f, q) => {
      const s = C.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      const fl = C.createBiquadFilter();
      fl.type = type;
      fl.frequency.value = f;
      fl.Q.value = q;
      const g = C.createGain();
      g.gain.value = 0;
      s.connect(fl);
      fl.connect(g);
      g.connect(C.destination);
      s.start();
      return { g, fl };
    };
    AU.wind = mk('bandpass', 420, 0.5);
    AU.water = mk('lowpass', 700, 0.3);
    AU.rain = mk('bandpass', 1500, 0.6);
    AU.howl = mk('bandpass', 640, 7);
    AU.buf = buf;
  } catch (e) {}
}
function thunder(v, near) {
  if (!AU.C) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      mk2 = (type, fr, peak, len) => {
        const src = C.createBufferSource();
        src.buffer = AU.buf;
        src.loop = true;
        const f = C.createBiquadFilter();
        f.type = type;
        f.frequency.value = fr;
        const g = C.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.05);
        g.gain.exponentialRampToValueAtTime(peak * 0.35, t + len * 0.3);
        g.gain.exponentialRampToValueAtTime(0.001, t + len);
        src.connect(f);
        f.connect(g);
        g.connect(C.destination);
        src.start(t, Math.random());
        src.stop(t + len + 0.1);
      };
    mk2('lowpass', 130, v * 2.6, 3.8 + 2 * (near || 0));
    mk2('lowpass', 60, v * 2.2, 5.5);
    if ((near || 0) > 0.5) mk2('highpass', 1800, v * 0.9 * (near - 0.3), 0.35);
  } catch (e) {}
}
function ping(fr) {
  if (!AU.C) return;
  try {
    const C = AU.C,
      o = C.createOscillator(),
      g = C.createGain(),
      t = C.currentTime;
    o.frequency.value = fr;
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    o.connect(g);
    g.connect(C.destination);
    o.start();
    o.stop(t + 1);
  } catch (e) {}
}
function thud(v) {
  if (!AU.C) return;
  try {
    const C = AU.C,
      s = C.createBufferSource();
    s.buffer = AU.buf;
    const f = C.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 160;
    const g = C.createGain();
    g.gain.setValueAtTime(v, C.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, C.currentTime + 0.35);
    s.connect(f);
    f.connect(g);
    g.connect(C.destination);
    s.start();
    s.stop(C.currentTime + 0.4);
  } catch (e) {}
}
function audioTick() {
  if (!AU.C) return;
  const t = AU.C.currentTime;
  AU.wind.g.gain.setTargetAtTime(0.02 + 0.06 * WIND.ws * (1 + 0.9 * B.gB) + 0.1 * WX.stS, t, 0.4);
  AU.howl.g.gain.setTargetAtTime(0.5 * WX.stS * (0.5 + 0.5 * Math.random()), t, 0.5);
  AU.howl.fl.frequency.setTargetAtTime(430 + 520 * Math.random() * WX.stS + 160 * WIND.ws, t, 0.7);
  AU.wind.fl.frequency.setTargetAtTime(260 + 200 * WIND.ws + 180 * B.gB, t, 0.5);
  AU.water.g.gain.setTargetAtTime(0.04 + 0.022 * B.speed + 0.1 * B.surf, t, 0.3);
  AU.rain.g.gain.setTargetAtTime(0.04 * WX.loc.rain + 0.04 * WX.stS, t, 0.6);
}
