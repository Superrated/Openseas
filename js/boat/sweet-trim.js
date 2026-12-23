// =====================================================================
//  THE SWEET SPOT: a sail set just right is worth holding on to.
//   - boat/sailing.js fills B.sweet (0 to 1) while the marker sits on the gold line, and gives her speed for it
//   - here is what you hear, feel and see: a note as she comes into it, two more as it builds, then the
//     rigging sings, spray comes off the bow and she surges. Lose it and the song stops.
//  TUNE.sweetTrim (core/tuning.js) says how much it is worth.
// =====================================================================
const SWEET = { step: 0, a: null, sprayT: 0, css: '', was: 0 };
const SWEET_NOTES = [62, 66, 69, 74]; // D, F#, A, D
function sweetSong() {
  if (SWEET.a || !AU.C) return SWEET.a;
  try {
    const C = AU.C,
      g = C.createGain(),
      f = C.createBiquadFilter();
    g.gain.value = 0;
    f.type = 'lowpass';
    f.frequency.value = 900;
    for (const [n, v] of [
      [50, 0.5],
      [57, 0.35],
      [62.04, 0.22]
    ]) {
      const o = C.createOscillator(),
        og = C.createGain();
      o.type = 'triangle';
      o.frequency.value = 440 * Math.pow(2, (n - 69) / 12);
      og.gain.value = v;
      o.connect(og);
      og.connect(f);
      o.start();
    }
    f.connect(g);
    g.connect(C.destination);
    SWEET.a = { g, f };
  } catch (e) {}
  return SWEET.a;
}
const sweetOff = () =>
  B.anchor || CAP.t > 0 || (typeof DOCK !== 'undefined' && DOCK.on) || (typeof CUT !== 'undefined' && CUT.on) || (typeof MENU !== 'undefined' && (MENU.title || MENU.paused));
SEA_TICKS.push(dt => {
  if (sweetOff()) B.sweet = Math.min(B.sweet || 0, 0.2);
  const s = B.sweet || 0,
    step = s >= 0.999 ? 4 : s > 0.66 ? 3 : s > 0.33 ? 2 : s > 0.04 ? 1 : 0;
  // each step up: the next note of the chord, a little louder, and a tap on the phone
  if (step > SWEET.step) {
    hum(SWEET_NOTES[step - 1], 0, 0.05 + 0.015 * step, 0.7);
    buzz(step === 4 ? [16, 50, 16, 50, 26] : 9 + 2 * step);
    if (step === 4) {
      setTimeout(() => hum(78, 0, 0.05, 0.9), 110);
      boostGo(0.9, 2.2, 3);
      whoosh(0.24, true);
      bowSpray(2);
      if (!(typeof calmBusy === 'function' && calmBusy())) seaPop('She sings!', 'gold');
      LOG.feel.sings = (LOG.feel.sings | 0) + 1;
    }
    SWEET.step = step;
  } else if (step < SWEET.step && s < 0.02) {
    if (SWEET.step === 4 && !sweetOff()) hum(57, 0, 0.04, 0.5); // (the song stops: one low note)
    SWEET.step = 0;
  }
  const A = sweetSong();
  if (A) {
    A.g.gain.setTargetAtTime(sweetOff() ? 0 : 0.022 * s * s * (0.8 + 0.2 * Math.sin(time * 2.1)), AU.C.currentTime, 0.35);
    A.f.frequency.setTargetAtTime(500 + 90 * (B.speed || 0), AU.C.currentTime, 0.4);
  }
  if (s > 0.95 && !sweetOff()) {
    SWEET.sprayT -= dt;
    if (SWEET.sprayT < 0) {
      SWEET.sprayT = 1.1 + Math.random() * 1.2;
      bowSpray(1);
    }
  }
  const c = s.toFixed(1);
  if (c !== SWEET.css) $('trim').style.setProperty('--sw', (SWEET.css = c));
});
