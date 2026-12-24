// =====================================================================
//  OCEAN SWELL: out in open water, far from any island, long slow swells roll in, even on a fair day.
//  Bear away down the face of one and she surfs (sailing.js already rewards the ride; here the ride is
//  made to feel like one: more push down the face, the rush of water, spray, and the word "Surfing!").
//  Near islands the swell dies away: harbours and channels stay calm.
// =====================================================================
const SWL = { open: 0, k: 0, t: 0, riding: 0, ride: 0 };
// how far the nearest land is (checked twice a second)
function swellOpen() {
  let best = 1e9;
  for (const e of ISL) {
    if (e.o.land === false) continue;
    const d = Math.hypot(e.o.x - B.x, e.o.z - B.z) - e.o.r;
    if (d < best) best = d;
  }
  return best;
}
{
  const _ss = setSeaState;
  setSeaState = function (st, scale) {
    const r = _ss.apply(this, arguments);
    // the long swell: the longest wave and the next one up, grown by how open the water is
    const k = SWL.k;
    if (k > 0.01 && WV.a.length > 1) {
      const add0 = 1.25 * k * (1 - 0.5 * smooth(1, 1.7, st)),
        add1 = 0.35 * k;
      WV.a[0] += add0;
      WV.a[1] += add1;
      for (const i of [0, 1]) {
        WV.d[i] = Math.min(WV.a[i], (0.9 + 0.35 * WV.sf) / (WV.k[i] * WV.a.length));
        SU.uWa.value[i].set(WV.a[i], WV.d[i]);
      }
      WV.sum += add0 + add1;
      WV.big = WV.a[0] + WV.a[1];
      SU.uAmp.value = WV.sum;
    }
    return r;
  };
}
SEA_TICKS.push(dt => {
  SWL.t -= dt;
  if (SWL.t < 0) {
    SWL.t = 0.5;
    SWL.open = swellOpen();
  }
  // grows over a few hundred metres of open water; none in the dream, the eye or a harbour
  const calmHere = (typeof GD !== 'undefined' && GD.on === 'sleep') || (typeof END !== 'undefined' && END.ph === 'mael');
  const want = calmHere ? 0 : smooth(140, 700, SWL.open);
  SWL.k += (want - SWL.k) * Math.min(1, dt * 0.08);
  // the ride
  const on = B.surf > 0.3 && !B.anchor;
  if (on) {
    B.speed += 1.1 * B.surf * dt; // more push down the face
    SWL.ride += dt;
    if (Math.random() < dt * 0.8 * B.surf && typeof bowSpray === 'function') bowSpray(1);
  }
  if (on && !SWL.riding && SWL.k > 0.3) {
    SWL.riding = 1;
    if (typeof whoosh === 'function') whoosh(0.22, false);
    if (typeof seaPop === 'function') seaPop('Surfing!', 'gold');
  }
  if (!on && B.surf < 0.15) {
    SWL.riding = 0;
    SWL.ride = 0;
  }
  // the first time out in the swell: a word on how to ride it
  if (SWL.k > 0.6 && !(LOG.swellTold) && !(typeof calmBusy === 'function' && calmBusy())) {
    LOG.swellTold = 1;
    saveLogSoon();
    say('', 'Out here the ocean swell rolls in, long and slow. Turn downwind as one lifts you, and ride it down the face.');
  }
});
