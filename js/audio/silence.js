// =====================================================================
//  SILENCE. Two places in the story have it, and it is real: not soft, off.
//   - the eye of the Maelstrom, from the moment you are in it. What is left is what is close to you: her song, your heart
//   - the ending, up to and including the moment you let go. One breath, nothing, and then the wind
//  SIL.k 0..1 is how silent it is. The sea and the score go through it (C.__sea, C.__mus: audio/soundscape.js); C.__front does not.
//  The "Sea and wind" slider lives here too, because it turns the same knob.
// =====================================================================
const SIL = { k: 0, was: -1, hw: -1, solo: null };
const silWant = () => {
  if (typeof END === 'undefined' || END.ph !== 'mael' || !END.M || END.let) return 0;
  return END.met >= 1 || Math.hypot(END.M.x - B.x, END.M.z - B.z) < END.eye ? 1 : 0;
};
function silTick() {
  const C = AU.C;
  if (!C || !C.__sea) return;
  const k = (SIL.k = silWant()),
    h = CINE.hushK || 0,
    S = SIL.solo; // (the listening round plays the sea or the score on its own: audio/listen.js)
  if (k === SIL.was && Math.abs(h - SIL.hw) < 0.01) return;
  // (in: as if a door shuts behind you. Out: at once, the wind is already there)
  const t = C.currentTime,
    tau = k ? 0.35 : 0.12;
  SIL.was = k;
  SIL.hw = h;
  C.__sea.gain.setTargetAtTime((SET.sea === undefined ? 1 : +SET.sea) * (1 - k) * (S === 'music' || S === 'front' ? 0 : 1), t, tau);
  C.__mus.gain.setTargetAtTime((1 - 0.94 * h) * (1 - k) * (S === 'sea' || S === 'front' ? 0 : 1), t, tau);
  C.__front.gain.setTargetAtTime(1 - 0.35 * h, t, 0.15); // (close by, in a hush, needs less)
}
{
  const _at = audioTick;
  audioTick = function () {
    _at.apply(this, arguments);
    silTick();
  };
}
