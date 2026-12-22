// =====================================================================
//  SAILING THAT FEELS GOOD: the moments a sailor lives for, made to land.
//   - catching a gust: the sail snaps full, a rush of wind, the view widens a touch, spray off the bow,
//     and a surge of speed that builds over a couple of seconds (more with the sail trimmed right)
//   - a clean tack: she comes through the wind and leaps out of it: a surge, spray, a whoosh
//  BOOST adds speed a little every frame for its duration (a single jump would be eased away at once).
// =====================================================================
const BOOST = { k: 0, t: 0, T: 0, fov: 0, applied: 0, wasG: 0 };
function boostGo(amount, secs, kick) {
  BOOST.k = Math.max(BOOST.k * (BOOST.t / Math.max(0.1, BOOST.T)), amount);
  BOOST.T = BOOST.t = secs;
  BOOST.fov = Math.max(BOOST.fov, kick || 0);
}
// a rush of air: noise through a sweeping band filter
function whoosh(v, up) {
  if (!AU.C || !AU.buf) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      s = C.createBufferSource(),
      f = C.createBiquadFilter(),
      g = C.createGain();
    s.buffer = AU.buf;
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(up ? 300 : 900, t);
    f.frequency.exponentialRampToValueAtTime(up ? 1400 : 380, t + 0.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v || 0.25, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    s.connect(f);
    f.connect(g);
    g.connect(C.destination);
    s.start(t, Math.random());
    s.stop(t + 1.2);
  } catch (e) {}
}
function bowSpray(n) {
  if (typeof splash !== 'function') return;
  for (let i = 0; i < (n || 2); i++) {
    const s = (i % 2 ? 1 : -1) * 0.9;
    splash(B.x - Math.sin(B.h) * 2.6 + Math.cos(B.h) * s, B.z - Math.cos(B.h) * 2.6 - Math.sin(B.h) * s, 0.22);
  }
}
SEA_TICKS.push(dt => {
  const sailing = !B.anchor && !(typeof CAP !== 'undefined' && CAP.t > 0) && !(typeof DOCK !== 'undefined' && DOCK.on);
  // into a gust
  if (sailing && B.gB > 0.5 && BOOST.wasG <= 0.5 && (B.luffT || 0) < 0.3 && B.speed > 1) {
    const good = (B.trimK || 0) > 0.75;
    boostGo(good ? 1.3 : 0.8, 2.4, good ? 4 : 2.5);
    whoosh(good ? 0.3 : 0.2, true);
    thud(0.25);
    bowSpray(1);
    if (good && typeof hum === 'function') setTimeout(() => hum(79, 0, 0.05, 0.5), 120);
  }
  BOOST.wasG = B.gB;
  // the surge
  if (BOOST.t > 0) {
    BOOST.t -= dt;
    const f = Math.max(0, BOOST.t / BOOST.T);
    B.speed += BOOST.k * dt * 1.6 * Math.sin(Math.PI * Math.min(1, (1 - f) * 1.4 + 0.15));
    if (Math.random() < dt * 1.2 * f) bowSpray(1);
  }
  // the view widens a touch, and springs back (added on top of whatever the field of view is, never replacing it)
  BOOST.fov *= Math.exp(-dt * 1.6);
  if (BOOST.fov < 0.02) BOOST.fov = 0;
  const d = BOOST.fov - (BOOST.applied || 0);
  if (Math.abs(d) > 0.005) {
    camera.fov += d;
    BOOST.applied = BOOST.fov;
    camera.updateProjectionMatrix();
  }
});
// the clean tack: hook the moment seamanship.js judges it
{
  const _sa = seamAdd;
  seamAdd = function (n, word) {
    if (word === 'Clean tack!') {
      boostGo(1.7, 2.6, 4.5);
      whoosh(0.3, true);
      bowSpray(1);
    } else if (word === 'Good tack') {
      boostGo(0.9, 2, 2.5);
      whoosh(0.18, true);
    }
    return _sa.apply(this, arguments);
  };
}
// (a resize sets the field of view afresh: nothing of ours is in it any more)
addEventListener('resize', () => {
  BOOST.applied = 0;
  BOOST.fov = 0;
});
