// ---------- capsizing: knocked flat once too often, hit by a waterspout, or buried in a big sea ----------
const CAP = { t: 0, lastKnock: -99 };
function capsize(why) {
  // (half a minute's grace after a capsize: a waterspout or a big sea still there when she comes up
  //  used to roll her again and again, a quarter of the purse each time)
  if (CAP.t > 0 || time - (CAP.last || -1e9) < 30) return;
  CAP.last = time;
  CAP.t = 6;
  CAP.why = why;
  thud(1);
  if (navigator.vibrate && (typeof SET === "undefined" || SET.buzz !== false))
    try {
      navigator.vibrate([200, 80, 300]);
    } catch (e) {}
  const soft = LOG.up && LOG.up.buoy ? 0.5 : 1,
    // (a tenth of the purse, never more than 80: it was a quarter, which hurt most just when you were saving up)
    lostC = Math.floor(Math.min(80, LOG.coins * 0.1) * soft);
  LOG.coins -= lostC;
  const lost = [];
  CAP.float = [];
  for (const g of Object.keys(LOG.hold || {})) {
    if (
      [
        'millstone',
        'kite',
        'fresh water',
        'parcel',
        'sealed cargo',
        'fresh catch',
        'medicine',
        'passenger',
        'barge',
        'pearl'
      ].includes(g)
    )
      continue;
    const n = Math.floor((LOG.hold[g] / 2) * soft + (soft < 1 ? 0 : 0.5));
    if (n > 0) {
      LOG.hold[g] -= n;
      lost.push(n + ' ' + g);
      if (BASEP[g]) for (let k = 0; k < n; k++) CAP.float.push(g);
      if (LOG.hold[g] <= 0) delete LOG.hold[g];
    }
  }
  saveLog();
  coinUI();
  CAP.msg =
    'Capsized. ' +
    (lostC ? lostC + ' coins' : '') +
    (lost.length ? (lostC ? ' and ' : '') + lost.join(', ') : '') +
    (lostC || lost.length ? (CAP.float.length ? ' over the side. Some of it floats!' : ' gone to the bottom.') : ' Nothing lost but your pride.');
}
function capUpdate(dt) {
  if (CAP.t <= 0) return false;
  CAP.t -= dt;
  const t = 6 - CAP.t;
  B.speed *= 0.9;
  B.hv *= 0.9;
  if (t < 1.2) B.heel = B.side * -1 * Math.min(2.9, t * 2.4);
  else if (t < 4.4) B.heel = -B.side * 2.9 + Math.sin(t * 2) * 0.05;
  else B.heel = -B.side * 2.9 * (1 - smooth(4.4, 6, t));
  const sh = $('sheet');
  sh.style.transition = 'none';
  sh.style.opacity = t < 1.4 ? (t / 1.4) * 0.9 : t < 4.4 ? 0.9 : 0.9 * (1 - smooth(4.4, 6, t));
  if (t > 1.4 && !CAP.said) {
    CAP.said = 1;
    placeEl.textContent = 'Capsized';
    placeEl.style.opacity = 1;
    placeT = 3.5;
    say('', CAP.msg);
  }
  if (CAP.t <= 0) {
    CAP.said = 0;
    B.heel = 0;
    B.knock = 0;
    B.knockCd = 8;
    sh.style.transition = 'opacity 1.2s';
    sh.style.opacity = 0;
    if (CAP.float && CAP.float.length) lootOwn(CAP.float.slice(0, 5));
    CAP.float = [];
    hint('up again · tap Less sail early when the wind gets up');
  }
  return true;
}
