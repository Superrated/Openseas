// =====================================================================
//  THE FIRST QUARTER OF AN HOUR: a few planned moments, so the first sea is never empty.
//   They count time under sail, not on the clock, and wait their turn (sea/director.js: never two at once).
//   After the last one the director is on its own.
//   Before the first one: the first job, and the King's cutter (play/first-job.js). These wait for both.
// =====================================================================
saveDefaults({ story: { beat: 0, beatT: 0 } });
const FIRST = [
  { at: 150, go: () => encStart('cargo') !== false && !!ENC.cur }, // crates adrift: your first coins
  { at: 330, go: () => sightNow(unl('fish') ? 'shoal' : 'fisher') }, // gulls over a shoal
  { at: 540, go: () => !!sevForce('trader') }, // a trader wants to race you to port
  { at: 730, go: () => sightNow('fisher') },
  { at: 900, go: () => !!sevForce('wreck') }
];
function sightNow(kind) {
  const k0 = SIGHT.kinds;
  SIGHT.kinds = [kind];
  SIGHT.cd = 0;
  sightsTick(0);
  SIGHT.kinds = k0;
  return !!SIGHT.cur;
}
if (LOG.story.beat === 0 && ((LOG.open || 1) > 1 || (LOG.dist || 0) > 9000)) LOG.story.beat = FIRST.length; // (a save already under way)
const OPN = { retry: 0 };
SEA_TICKS.push(dt => {
  const S = LOG.story;
  if (S.beat >= FIRST.length) return;
  if ((LOG.open || 1) > 1) {
    S.beat = FIRST.length;
    return;
  }
  if (B.anchor || (B.speed || 0) < 1.5 || dirBusy()) return;
  if (typeof fjWait === 'function' && fjWait()) return; // (the first job and the cutter after it come first: play/first-job.js)
  S.beatT += dt;
  OPN.retry -= dt;
  const F = FIRST[S.beat];
  if (S.beatT < F.at || OPN.retry > 0 || (typeof SPG !== 'undefined' && SPG.on)) return;
  if (DIR.quiet < 30 || ISL.some(e => islNear(e, B.x, B.z, 150))) return;
  OPN.retry = 6;
  let ok = false;
  try {
    ok = F.go();
  } catch (e) {
    ok = true; // (never get stuck on one)
    console.error(e);
  }
  if (ok) {
    S.beat++;
    S.beatT = F.at;
    saveLogSoon();
  }
});
