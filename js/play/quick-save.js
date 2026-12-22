// =====================================================================
//  SAVE WHERE YOU ARE
//  The game keeps your spot on the water (every few seconds, and whenever it saves), so Continue puts you
//  back where you left off instead of at the quay. "Save now" in the pause menu saves on the spot.
//  (not during a guardian, the ending, a dream or a cut scene: then the last calm spot is kept)
// =====================================================================
saveDefaults({ here: null });
const hereOK = () =>
  !(typeof GD !== 'undefined' && GD.on) &&
  !(typeof END !== 'undefined' && END.ph) &&
  !(typeof CUT !== 'undefined' && CUT.on) &&
  !(typeof MENU !== 'undefined' && MENU.title) &&
  groundH(B.x, B.z) < -1.5;
function hereKeep() {
  if (!hereOK()) return false;
  LOG.here = { x: Math.round(B.x * 10) / 10, z: Math.round(B.z * 10) / 10, h: Math.round(B.h * 1000) / 1000 };
  return true;
}
function quickSave() {
  hereKeep();
  saveLog();
  if (typeof seaPop === 'function') seaPop('Saved', 'gold');
}
let _hereT = 0;
SEA_TICKS.push(dt => {
  if ((_hereT += dt) < 5) return;
  _hereT = 0;
  hereKeep();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hereKeep();
});
// back to where you were, as the voyage loads (the title screen already shows you there)
if (LOG.here && LOG.zStart && groundH(LOG.here.x, LOG.here.z) < -1.5) {
  B.x = LOG.here.x;
  B.z = LOG.here.z;
  B.h = LOG.here.h || 0;
  B.speed = 0;
}
