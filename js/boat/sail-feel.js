// =====================================================================
//  SAILING YOU CAN FEEL
//  1. The sail tells you how it is set: a flutter when it is eased too far (it luffs), a low creak when
//     it is pulled in too hard (it stalls), a soft knock and a tap on the phone when it is just right.
//     Once you have sailed well for a while, the trim bar fades back when the sail is right.
//  2. The wind shifts: every half minute or so it swings ten degrees or so, and swings back.
//     Upwind that means headers (the wind swings onto your bow: try the other tack) and lifts.
//  4. Waves you steer through: upwind in a big sea she slams off the crests (bear away a little and she
//     goes faster); with the sea on her back quarter the waves push her stern around.
//  5. The crew hike out to windward as she heels.
// =====================================================================
saveDefaults({ feel: { trimT: 0, heads: 0 } });
const FEEL = { a: null, vibT: 0, luffBuzz: 0, wasPerfect: false, pPrev: 0, slamCd: 0, told: {}, hk: 0 };
// ---------- 2: the wind shifts ----------
const WSH = { cur: 0, tgt: 0, t: 12, sign: 1, rel0: null, checkT: -1 };
function windShift(dt) {
  if (!dt) return WSH.cur;
  const storm = (WX.stS || 0) > 0.5;
  WSH.t -= dt;
  if (WSH.t < 0) {
    WSH.t = 30 + Math.random() * 30;
    WSH.sign = Math.random() < 0.75 ? -WSH.sign : WSH.sign;
    WSH.tgt = storm ? 0 : WSH.sign * (0.08 + Math.random() * 0.12);
    WSH.rel0 = Math.abs(wrapA(B.h - WX.loc.wf - WSH.cur));
    WSH.checkT = 7;
  }
  WSH.cur += (WSH.tgt - WSH.cur) * Math.min(1, dt * 0.16);
  return WSH.cur + (typeof SQ !== 'undefined' ? SQ.shift * SQ.k : 0);
}
function shiftCheck(dt) {
  if (WSH.checkT < 0) return;
  WSH.checkT -= dt;
  if (WSH.checkT >= 0) return;
  const ar = Math.abs(wrapA(B.h - WIND.wf));
  if (B.anchor || B.speed < 2 || ar > 1.3 || WSH.rel0 === null || WSH.rel0 > 1.3) return;
  const d = ar - WSH.rel0;
  if (d < -0.07) {
    LOG.feel.heads++;
    if (LOG.feel.heads <= 3) hint('headed · the wind swung onto your bow · try the other tack');
    else seaPill('&#8634; <b>Headed</b> · the other tack is better now');
  } else if (d > 0.07 && !FEEL.told.lift) {
    FEEL.told.lift = 1;
    hint('lifted · the wind swung your way · you can point higher');
  }
}
// ---------- 1: the sound of the sail ----------
function feelAudio() {
  if (FEEL.a || !SX.C || !SX.out) return FEEL.a;
  const C = SX.C,
    n = C.sampleRate,
    buf = C.createBuffer(1, n, n),
    d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = C.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  // the flutter: bright noise, chopped quickly
  const bp = C.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1100;
  bp.Q.value = 0.7;
  const am = C.createGain();
  am.gain.value = 0.5;
  const lfo = C.createOscillator();
  lfo.type = 'square';
  lfo.frequency.value = 11;
  const lg = C.createGain();
  lg.gain.value = 0.5;
  lfo.connect(lg);
  lg.connect(am.gain);
  const gF = C.createGain();
  gF.gain.value = 0;
  src.connect(bp);
  bp.connect(am);
  am.connect(gF);
  sxSend(gF, 0.1, 0.15);
  // the creak: a narrow low band, slowly wobbling
  const lp = C.createBiquadFilter();
  lp.type = 'bandpass';
  lp.frequency.value = 160;
  lp.Q.value = 9;
  const gC = C.createGain();
  gC.gain.value = 0;
  src.connect(lp);
  lp.connect(gC);
  sxSend(gC, -0.1, 0.2);
  src.start();
  lfo.start();
  FEEL.a = { gF, gC, lfo, lp };
  return FEEL.a;
}
function feelTick(dt) {
  const sailing = !B.anchor && CAP.t <= 0 && !(typeof DOCK !== 'undefined' && DOCK.on);
  const A = feelAudio();
  if (A) {
    const t = SX.C.currentTime,
      wsK = Math.min(1.4, 0.4 + WIND.ws);
    const luff = sailing && B.speed > 0.8 ? smooth(0.25, 0.8, B.luffT) * wsK : 0,
      stall = sailing && B.speed > 0.8 ? smooth(0.3, 0.8, B.stall) * wsK : 0;
    A.gF.gain.setTargetAtTime(0.09 * luff, t, 0.08);
    A.lfo.frequency.setTargetAtTime(8 + 6 * Math.min(1.4, WIND.ws), t, 0.3);
    A.gC.gain.setTargetAtTime(0.22 * stall * (0.6 + 0.4 * Math.sin(time * 2.3)), t, 0.12);
    A.lp.frequency.setTargetAtTime(140 + 40 * Math.sin(time * 0.9), t, 0.3);
  }
  // a tap on the phone: a buzz while it luffs (only for a few seconds), one soft knock when it comes right
  FEEL.vibT -= dt;
  const luffing = sailing && B.luffT > 0.5 && B.speed > 1;
  FEEL.luffBuzz = luffing ? FEEL.luffBuzz + dt : 0;
  if (luffing && FEEL.luffBuzz < 4 && FEEL.vibT < 0 && navigator.vibrate && SET.buzz !== false) {
    FEEL.vibT = 0.45;
    try {
      navigator.vibrate(7);
    } catch (e) {}
  }
  const perfect = sailing && B.trimK > 0.8;
  if (perfect && !FEEL.wasPerfect) {
    if (typeof marimba === 'function' && SX.C)
      try {
        marimba(mtof(50), 0.05, SX.C.currentTime, 0, 0.3);
      } catch (e) {}
    if (navigator.vibrate && SET.buzz !== false)
      try {
        navigator.vibrate(12);
      } catch (e) {}
  }
  FEEL.wasPerfect = perfect;
  if (perfect) LOG.feel.trimT += dt;
  // once you know it, the trim bar steps back while the sail is right
  const tb = $('trim');
  if (tb) tb.style.opacity = LOG.feel.trimT > 300 && B.trimK > 0.8 ? 0.3 : '';
  shiftCheck(dt);
  // ---------- 4: the waves ----------
  const ar = Math.abs(wrapA(B.h - WIND.wf)),
    big = WV.big || 0,
    dp = (B.pitch - FEEL.pPrev) / Math.max(dt, 1e-3);
  FEEL.pPrev = B.pitch;
  FEEL.slamCd -= dt;
  if (sailing && big > 1 && ar < 1.15 && B.speed > 3 && dp < -0.25 && FEEL.slamCd < 0) {
    const s = smooth(1.15, 0.8, ar) * smooth(1, 2.6, big);
    if (Math.random() < s) {
      FEEL.slamCd = 1.2;
      B.speed *= 1 - 0.1 * s;
      const bx = B.x - Math.sin(B.h) * 4,
        bz = B.z - Math.cos(B.h) * 4;
      splash(bx, bz, 0.35 + 0.3 * s);
      thud(0.15 + 0.25 * s);
      SHAKE = Math.max(SHAKE, 0.15 * s);
      if (!FEEL.told.slam) {
        FEEL.told.slam = 1;
        hint('slamming into the waves · bear away a little: she goes faster');
      }
    }
  }
  if (sailing && big > 1 && ar > 2.0 && ar < 2.85 && B.speed > 2) {
    const k = smooth(1, 2.6, big) * smooth(2.0, 2.3, ar) * smooth(2.85, 2.6, ar);
    B.h += dt * 0.24 * k * Math.sin(time * 0.7) * Math.sin(time * 0.31 + 1);
    if (k > 0.4 && !FEEL.told.yaw) {
      FEEL.told.yaw = 1;
      hint('the sea is on her quarter · the waves push her stern around · steer to hold her');
    }
  }
  // ---------- 5: the crew hike out ----------
  const c = B.crew;
  if (c && c.visible) {
    FEEL.hk += ((sailing ? smooth(0.12, 0.45, Math.abs(B.heel)) : 0) - FEEL.hk) * Math.min(1, dt * 2.5);
    c.position.x = -B.side * (0.34 + 0.42 * FEEL.hk);
  }
}
SEA_TICKS.push(feelTick);
