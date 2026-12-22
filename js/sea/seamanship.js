// =====================================================================
//  SAILING FEEL + SEAMANSHIP
//  The boat already rewards good sailing under the hood (gusts, the upwind groove, a perfect trim,
//  surfing). This makes it visible and worth something:
//   - a word pops up for each good move: Clean tack! · Gust! · In the groove · Sweet trim · Surf 4.2 s
//   - a clean tack (speed kept through the turn) gives a little push out of it
//   - the trim marker glows gold while the sail is set just right
//   - a seamanship meter under your speed fills with good sailing and drains with sloppy sailing;
//     every time it fills: "Fine sailing!" and a bonus. All points count towards your rank.
// =====================================================================
saveDefaults({ seaman: { pts: 0, tacks: 0, gusts: 0, surfs: 0, fills: 0, best: 0 } });
const SEAM = {
  m: 0.2,
  side: 0,
  ar: 0,
  tack: null,
  trimT: 0,
  luffT: 0,
  wasPoint: 0,
  wasG: 0,
  wasKnock: 0,
  wasHit: 0,
  wasRide: 0
};
{
  const d = document.createElement('div');
  d.id = 'seam';
  d.innerHTML = '<i></i><span>seamanship</span>';
  document.body.append(d);
}
// (no seamanship score any more: a good move still shows its word, if praise is switched on in Settings,
//  and the gold trim glow still tells you the sail is set just right)
function seamAdd(n, word) {
  SEAM.m = Math.min(1, SEAM.m + n / 120); // (the trim glow uses this)
  if (word) seaPop(word, 'gold');
}
function seamLose(k, word) {
  SEAM.m = Math.max(0, SEAM.m - k);
  if (word) seaPop(word, 'bad');
}
SEA_TICKS.push(dt => {
  const sailing =
    !B.anchor &&
    CAP.t <= 0 &&
    !(typeof HBR !== 'undefined' && HBR.e) &&
    !(typeof DOCK !== 'undefined' && DOCK.on);
  const rel = wrapA(B.h - WIND.wf),
    ar = Math.abs(rel),
    NG = D.sail.nogo,
    side = Math.sign(rel) || 1;
  // ---- tacks: the bow goes through the wind. Clean = she keeps most of her speed ----
  if (sailing && ar < NG + 0.35 && !SEAM.tack && B.speed > 2.2) SEAM.tack = { v0: B.speed, side, t: 0 };
  if (SEAM.tack) {
    const T = SEAM.tack;
    T.t += dt;
    if (ar > NG + 0.6 && side === T.side)
      SEAM.tack = null; // bore away again: no tack
    else if (side !== T.side && ar > NG + 0.05) {
      if (!T.done) {
        T.done = 1;
        T.t1 = T.t;
      }
      if (T.t - T.t1 > 1.2 || ar > NG + 0.3) {
        const keep = B.speed / T.v0;
        SEAM.tack = null;
        LOG.seaman.tacks++;
        if (keep > (seamLevel() >= 1 ? 0.55 : 0.62) && T.t < 9) {
          B.speed += seamLevel() >= 1 ? 0.9 : 0.7;
          seamAdd(keep > 0.8 ? 14 : 9, keep > 0.8 ? 'Clean tack!' : 'Good tack');
        } else seamLose(0.05, 'Slow tack');
      }
    } else if (T.t > 12) SEAM.tack = null;
  }
  // ---- catching a gust with the sail working ----
  if (sailing && B.gB > 0.5 && SEAM.wasG <= 0.5 && B.luffT < 0.3) {
    LOG.seaman.gusts++;
    if (seamLevel() >= 3) B.speed += 0.5;
    seamAdd(5, 'Gust!');
  }
  SEAM.wasG = B.gB;
  // ---- locked in the upwind groove ----
  if (sailing && B.speed > 2 && B.point >= 1 && SEAM.wasPoint < 1) seamAdd(8, 'In the groove');
  SEAM.wasPoint = B.point;
  // ---- a perfect trim, held ----
  if (sailing && B.trimK > 0.9) {
    SEAM.trimT += dt;
    if (SEAM.trimT > 8) {
      SEAM.trimT = 0;
      // (the points every 8 s, the word at most once a minute: on a long crossing it was a pop every few seconds)
      const say = !SEAM.stW || time - SEAM.stW > 60;
      if (say) SEAM.stW = time;
      seamAdd(6, say ? 'Sweet trim' : null);
    }
  } else SEAM.trimT = Math.max(0, SEAM.trimT - dt * 2);
  // ---- surf rides (sailing.js keeps B.ride while she runs down a wave) ----
  if (SEAM.wasRide > 2.5 && B.ride === 0) {
    LOG.seaman.surfs++;
    seamAdd(
      Math.round(SEAM.wasRide * 3 * (seamLevel() >= 4 ? 2 : 1)),
      'Surf ' + SEAM.wasRide.toFixed(1) + ' s'
    );
  }
  SEAM.wasRide = B.ride;
  // ---- sloppy sailing drains the meter ----
  if (sailing && B.luffT > 0.6) {
    SEAM.luffT += dt;
    if (SEAM.luffT > 4) {
      SEAM.luffT = 0;
      seamLose(0.08, 'Luffing');
    }
  } else SEAM.luffT = 0;
  if (B.knock > 0 && SEAM.wasKnock <= 0) seamLose(0.4, 'Knocked flat');
  SEAM.wasKnock = B.knock;
  if (B.hitCd > 0.85 && SEAM.wasHit <= 0.85 && B.hitCd <= 0.9) seamLose(0.12, 'Bump!');
  SEAM.wasHit = B.hitCd;
  // a slow drift down, so it means "lately"
  SEAM.m = Math.max(0, SEAM.m - dt * 0.004);
  // ---- the meter and the golden trim marker ----
  const el = $('seam');
  if (el.style.display !== 'none') el.style.display = 'none'; // (the seamanship meter is gone)
  const tr = $('trim');
  if (tr) tr.classList.toggle('sweet', sailing && B.trimK > 0.8);
});

// ---------- what good sailing earns: five levels, each with something you can feel ----------
const SEAM_LV = [
  [60, 'A sailor\u2019s knack', 'your tacks keep more of their speed, and push you out of them harder'],
  [150, 'The Seaman\u2019s cut', 'a new sail, yours to fit at any shipwright: a little faster'],
  [300, 'Able Seaman', 'catching a gust gives you an extra push'],
  [600, 'Wave rider', 'surf rides count double'],
  [1000, 'Master\u2019s pennant', 'a gold pennant at your masthead, for everyone to see']
];
// what your hands remember comes back with the story: one more each time a new sea is on your chart
function seamLevel() {
  return Math.max(0, Math.min(SEAM_LV.length, (LOG.open || 1) - 1));
}
SEAM.lv = null;
SEA_TICKS.push(() => {
  const l = seamLevel();
  if (SEAM.lv === null) {
    SEAM.lv = l;
    seamApply(l);
    return;
  }
  if (l > SEAM.lv) {
    SEAM.lv = l;
    const L = SEAM_LV[l - 1];
    seamApply(l);
    setTimeout(() => say('', 'Your hands know this boat better than you do. ' + L[2].charAt(0).toUpperCase() + L[2].slice(1) + '.'), 9000);
  }
});
function seamApply(l) {
  if (l >= 2 && !LOG.ship.sails.includes('seaman')) {
    LOG.ship.sails.push('seaman');
    saveLogSoon();
  }
  if (l >= 5 && B.pen && B.pen.material && B.pen.material.color) B.pen.material.color.set(0xe7c27a);
}
