// =====================================================================
//  WAKING THE SOUND
//   Phones only let a page make sound from within a tap, and an iPhone also stops it for a call, a locked screen or another app,
//   and does not start it again by itself. So: made in the tap itself (not half a second later, when the title has faded), and
//   every tap after that wakes it if it sleeps. Out of sight there is no sound: no sea in your pocket.
// =====================================================================
function audioWake() {
  if (!AU.C) return;
  if (AU.C.state !== 'running' && AU.C.state !== 'closed' && AU.C.resume && !document.hidden) {
    const p = AU.C.resume();
    if (p && p.catch) p.catch(() => {});
  }
}
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => {
  if (!AU.C && !TESTING) audioStart();
  audioWake();
}, true);
document.addEventListener('visibilitychange', () => {
  if (!AU.C) return;
  if (document.hidden) {
    if (AU.C.state === 'running') AU.C.suspend().catch(() => {});
  } else audioWake();
});
