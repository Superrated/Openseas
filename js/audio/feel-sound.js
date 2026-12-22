// =====================================================================
//  FSND IT WITH YOUR EYES CLOSED: sound and buzz for good (and bad) sailing
//   - the water hisses higher and louder as she gets going, and roars on a surf
//   - loaded right up (heeled hard in a gust) the rigging groans
//   - when a luffing sail fills again it cracks full
//   - the phone buzzes softly: a gust caught, a clean tack, a wave slam, a hard hit (Settings: Phone buzz)
// =====================================================================
const FSND = { hiss: null, groanT: 3, wasLuff: 0, wasSlam: 0 };
function buzz(p) {
  try {
    if (SET.buzz !== false && navigator.vibrate && !(typeof MENU !== 'undefined' && (MENU.title || MENU.paused))) navigator.vibrate(p);
  } catch (e) {}
}
function feelHiss() {
  if (FSND.hiss || !AU.C || !AU.buf) return;
  try {
    const C = AU.C,
      s = C.createBufferSource(),
      f = C.createBiquadFilter(),
      g = C.createGain();
    s.buffer = AU.buf;
    s.loop = true;
    f.type = 'highpass';
    f.frequency.value = 2200;
    g.gain.value = 0;
    s.connect(f);
    f.connect(g);
    g.connect(C.destination);
    s.start();
    FSND.hiss = { f, g };
  } catch (e) {}
}
function feelGroan(v) {
  if (!AU.C) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      o = C.createOscillator(),
      f = C.createBiquadFilter(),
      g = C.createGain();
    o.type = 'sawtooth';
    const f0 = 70 + Math.random() * 40;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f0 * (1.25 + Math.random() * 0.3), t + 0.7);
    f.type = 'lowpass';
    f.frequency.value = 380;
    f.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(f);
    f.connect(g);
    g.connect(C.destination);
    o.start(t);
    o.stop(t + 1);
  } catch (e) {}
}
function feelCrack(v) {
  if (!AU.C || !AU.buf) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      s = C.createBufferSource(),
      f = C.createBiquadFilter(),
      g = C.createGain();
    s.buffer = AU.buf;
    f.type = 'bandpass';
    f.frequency.value = 1600;
    f.Q.value = 0.8;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    s.connect(f);
    f.connect(g);
    g.connect(C.destination);
    s.start(t, Math.random());
    s.stop(t + 0.15);
  } catch (e) {}
}
SEA_TICKS.push(dt => {
  if (!AU.C) return;
  // (ten times a second is plenty for sound levels; every frame only piles up work for the audio thread)
  FSND.at = (FSND.at || 0) - dt;
  if (FSND.at > 0) return;
  dt = 0.1 - FSND.at;
  FSND.at = 0.1;
  feelHiss();
  const t = AU.C.currentTime,
    sp = B.anchor ? 0 : B.speed || 0;
  if (FSND.hiss) {
    FSND.hiss.g.gain.setTargetAtTime(0.05 * smooth(4, 12, sp) + 0.07 * (B.surf || 0), t, 0.25);
    FSND.hiss.f.frequency.setTargetAtTime(1800 + 160 * sp, t, 0.4);
  }
  // the rigging, loaded right up
  const heel = Math.abs(boat.rotation.z),
    load = smooth(0.3, 0.6, heel) * (0.5 + (B.gB || 0));
  FSND.groanT -= dt * (0.3 + load * 1.5);
  if (FSND.groanT < 0) {
    FSND.groanT = 2.5 + Math.random() * 3;
    if (load > 0.35) feelGroan(0.025 + 0.04 * Math.min(1, load));
  }
  // a luffing sail filling again: crack
  const lu = B.luffT || 0;
  if (FSND.wasLuff > 0.5 && lu < 0.15 && sp > 1) {
    feelCrack(0.2);
    thud(0.15);
  }
  FSND.wasLuff = lu;
  // a wave slam
  if ((B.slam || 0) > 0.9 && FSND.wasSlam <= 0.9) buzz(45);
  FSND.wasSlam = B.slam || 0;
});
// buzz on the good moments, and on hard knocks
{
  const _bg = boostGo;
  boostGo = function (amount) {
    buzz(amount > 1.5 ? [18, 40, 18] : 14);
    return _bg.apply(this, arguments);
  };
  const _hw = hullWear;
  hullWear = function (n) {
    if (n >= 6) buzz(Math.min(120, 30 + n * 4));
    return _hw.apply(this, arguments);
  };
}
