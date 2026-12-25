// =====================================================================
//  THE DIRECTOR: one hand on the pacing of everything that happens at sea.
//  Encounters, sea events, sightings, the trading cog and the great wave each still have their own
//  clock, but the director decides when one may start:
//   - never two at once; after something ends, a quiet spell (longer after something big)
//   - when nothing has happened for a while, it nudges the next thing along
//   - near a harbour it prefers gentle things (a fisher, a buoy, the cog); out at sea, the bigger ones
//  DANGER grows with you (a little is kept early, so the sea never feels tame):
//   - the Kingdoms: never the kraken; early on pirates only rarely and once you have sailed a while;
//     the great wave only in a real storm, and smaller
//   - from rank Sailor, or the second sea: everything, at full size
// =====================================================================
const DIR = { quiet: 0, minGap: 70, maxGap: 150, last: '', big: false }; // (more open sea between things: it was every 40-110 s)
// how dangerous the sea may be here, now: 0 = first steps, 1 = full
function dangerK() {
  const seaI = SEA_ORDER.indexOf(typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king'),
    rank = LOG.rank || 0,
    sailed = LOG.dist || 0;
  if (seaI > 0 || rank >= 1) return 1;
  return Math.min(0.6, sailed / 12000);
} // in the Kingdoms before Sailor: grows slowly up to 0.6
function encAllowed(k) {
  const dk = dangerK();
  // never the kraken in the Kingdoms, whatever your rank: it waits for you further out
  if (k === 'kraken' && (typeof seaAt !== 'function' || seaAt(B.x, B.z) === 'king')) return false;
  // and seldom: a thing you talk about, not the weather. (Twenty voyages met it four or five times each)
  if (k === 'kraken' && (dk < 1 || time - (ENC.krakAt === undefined ? -1e9 : ENC.krakAt) < 2400 || Math.random() < 0.4)) return false;
  if (k === 'pirates' && time - (ENC.pirAt === undefined ? -1e9 : ENC.pirAt) < 1100) return false;
  if (dk >= 1) return true;
  if (k === 'pirates') return dk > 0.3 && Math.random() < 0.35; // after ~4 km sailed, and only now and then
  if (k === 'whirl') return dk > 0.15;
  return true;
}
function waveAllowed() {
  const dk = dangerK();
  return dk >= 1 || (dk > 0.25 && (WX.stS || 0) > 0.8);
}
function waveScale() {
  const dk = dangerK();
  return dk >= 1 ? 1 : 0.55 + 0.3 * dk;
}
// a story moment (a guardian, the ending, a cut scene, the regatta, the practice course): nothing else
// turns up while it runs, no pirates, sightings or sea events
function storyMoment() {
  return !!(
    (typeof GD !== 'undefined' && GD.on) ||
    (typeof END !== 'undefined' && END.ph) ||
    (typeof CUT !== 'undefined' && CUT.on) ||
    (typeof REG !== 'undefined' && REG.on) ||
    (typeof CRS !== 'undefined' && CRS.on) ||
    (typeof EMB !== 'undefined' && EMB.armed)
  );
}
// clear the sea: everything that is going on out there ends, without a word (a race begins)
function seaClear() {
  if (ENC.cur) encEnd(null);
  if (typeof SEV !== 'undefined' && SEV.cur) sevClear();
  if (typeof SIGHT !== 'undefined' && SIGHT.cur) SIGHT.cur.t = 1e9; // (its own tick puts it away)
  if (typeof COG !== 'undefined' && COG.on) {
    COG.on = false;
    COG.g.visible = false;
  }
  if (typeof RUN !== 'undefined') RUN.to = RUN.from = null;
  if (typeof GFL !== 'undefined') gflClear();
  if (typeof CALM !== 'undefined') CALM.q.length = 0;
  seaPill('');
}
function dirBusy() {
  return !!(
    storyMoment() ||
    ENC.cur ||
    (typeof SEV !== 'undefined' && SEV.cur) ||
    (typeof SIGHT !== 'undefined' && SIGHT.cur) ||
    (typeof COG !== 'undefined' && COG.on) ||
    (typeof DREAD !== 'undefined' && DREAD.wave) ||
    (typeof HBR !== 'undefined' && HBR.e)
  );
}
function dirNearHarbour() {
  return ISL.some(e => e.o.land !== false && Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 420);
}
SEA_TICKS.push(dt => {
  const busy = dirBusy();
  if (busy) {
    if (ENC.cur || (typeof DREAD !== 'undefined' && DREAD.wave)) DIR.big = true;
    DIR.quiet = 0;
  } else {
    if (DIR.quiet === 0 && DIR.big) {
      DIR.quiet = -25;
      DIR.big = false;
    }
    DIR.quiet += dt;
  } // after something big: a longer breather
  const hold = busy || DIR.quiet < DIR.minGap;
  // while held, every clock waits a few seconds short of firing
  if (hold) {
    if (ENC.cool < 6) ENC.cool = 6;
    if (typeof SIGHT !== 'undefined' && SIGHT.cd < 6) SIGHT.cd = 6;
    if (typeof SEV !== 'undefined' && SEV.cd < 6) SEV.cd = 6;
    if (typeof COG !== 'undefined' && !COG.on && COG.cd < 6) COG.cd = 6;
    if (typeof DREAD !== 'undefined' && DREAD.waveCd < 6) DREAD.waveCd = 6;
    return;
  }
  // a long empty stretch: bring the next thing forward (gentle near harbours, anything out at sea)
  if (DIR.quiet > DIR.maxGap && B.speed > 1.5 && !B.anchor) {
    DIR.quiet = DIR.minGap;
    const near = dirNearHarbour(),
      r = Math.random();
    if (near) {
      if (r < 0.45 && typeof SIGHT !== 'undefined') SIGHT.cd = 0;
      else if (r < 0.8 && typeof SEV !== 'undefined') SEV.cd = 0;
      else if (typeof COG !== 'undefined') COG.cd = 0;
    } else {
      if (r < 0.35) ENC.cool = 0;
      else if (r < 0.7 && typeof SEV !== 'undefined') SEV.cd = 0;
      else if (typeof SIGHT !== 'undefined') SIGHT.cd = 0;
    }
  }
});
