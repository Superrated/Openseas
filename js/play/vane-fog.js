// =====================================================================
//  VANE, IN THE FOG: halfway the story she comes alongside, once, in the Murk. You don't know who she is yet. She does.
//   It used to be one line of text about a grey hull. Now there is a grey hull.
//   Words: data/lines.txt [vf.*]; "me|..." is shot on his face, anything else on hers.
// =====================================================================
const VF = { m: null, fig: null, f: -70, w: 0, to: 0 };
const VF_L = 5.6; // how far off her side lies
function vfPlace() {
  const c = Math.cos(B.h), s = Math.sin(B.h),
    x = B.x - c * VF_L - s * VF.f,
    z = B.z + s * VF_L - c * VF.f;
  VF.m.position.set(x, seaY(x, z) - 0.3, z);
  VF.m.rotation.set(0.02 * Math.sin(time * 0.8), B.h, 0.03 * Math.sin(time * 0.6));
}
const vfWet = () => {
  for (let f = -80; f <= 110; f += 19) {
    const c = Math.cos(B.h), s = Math.sin(B.h);
    for (const l of [-14, -6, 4]) if (groundH(B.x + c * l - s * f, B.z - s * l - c * f) > -4) return false;
  }
  return true;
};
function vfGone() {
  if (VF.m) scene.remove(VF.m);
  if (VF.fig) castDrop(VF.fig);
  VF.m = VF.fig = null;
}
function vfBegin() {
  LOG.story.vane.murk = 2;
  saveLogSoon();
  VF.m = storyFlagship();
  VF.fig = vaneFigure();
  VF.fig.position.set(1.25, 2.77, 3.5);
  VF.fig.rotation.y = Math.PI / 2;
  castAct(VF.fig, 'idle');
  VF.m.add(VF.fig);
  const gl = gdGlow(0xffc070, 3.4);
  gl.position.set(-1.2, 5.4, 6.2); // (behind her: at noon in the fog it would wash her face out)
  gl.material.opacity = 0.6;
  VF.m.add(gl);
  VF.f = -58;
  VF.to = -2;
  // (she slides up from astern, slower and slower, and lies still beside you)
  const tick = dt => {
    VF.f += (VF.to - VF.f) * Math.min(1, dt * 0.55);
    vfPlace();
    castLook(VF.fig, { x: B.x, y: B.y + 1, z: B.z });
  };
  VF.tick = tick;
  tick(0);
  const O = LINES.sec['vf.open'] || ['', ''];
  cutPlay([
    { cut: 'fade', grade: 'cold', lens: [40, 34], shake: 0.14, hush: 0.9, min: 4.5, tick, from: cutBoat(2.6, 6, 1.7), look: cutBoat(-1.4, -9, 2.4), lines: O.slice(0, 1), on: () => { foghorn(-0.5, 0.6); cineSfx('sub', 0.35); } },
    { grade: 'cold', lens: [58, 50], shake: 0.3, hush: 0.7, min: 5, tick, from: cutBoat(-0.8, 13, 1.3), to: cutBoat(-0.4, 10, 1.6), look: cutBoat(-3.2, -2, 4.6), lines: O.slice(1, 2), on: () => cineSfx('groan', 0.5) }
  ], () => vfTalk('meet', () => (LOG.story.keep.drown ? vfTalk('bell', vfAsk) : vfAsk())));
}
function vfTalk(sec, then) {
  const L = (LINES.sec['vf.' + sec] || []).map(t => (t.startsWith('me|') ? [1, t.slice(3)] : [0, t]));
  let k = 0;
  cutPlay(L.map(([me, t]) => {
    k++;
    return me
      ? { cut: 'none', grade: 'cold', lens: [31, 26], shake: 0.1, hush: 0.8, tick: VF.tick, from: cutFace(B.hero, { d: 2.7, a: k % 2 ? 0.4 : -0.4, h: -0.3 }), look: cutEyes(B.hero, -0.04), lines: [t] }
      : { cut: 'none', grade: 'cold', lens: [k % 2 ? 31 : 25, k % 2 ? 27 : 20], shake: 0.1, hush: 0.8, tick: VF.tick, from: cutFace(VF.fig, { d: 2.9, a: [0.4, -0.3, 0.15][k % 3], h: -0.1 }), look: cutEyes(VF.fig, -0.05), lines: [t], on: () => /^“/.test(t) && castAct(VF.fig, 'talk', 2.6),
        ...(sec === 'bell' && k === 1 ? { at: [[0.1, () => { for (const d of [0, 260, 420]) setTimeout(() => hum(91, 0.2, 0.05, 0.5), d); }]] } : {}) };
  }), then);
}
function vfAsk() {
  askOver({ grade: 'cold', lens: [46, 40], shake: 0.08, hush: 0.8, tick: VF.tick, from: cutBoat(-0.6, 11, 2.4), look: cutBoat(-3, -2, 3.4) }, 'Admiral Vane', lineFrom('vf.ask') || '', [
    ['“What do you want of me?”', () => vfTalk('want', vfLast)],
    ['“What is out there?”', () => vfTalk('there', vfLast)],
    ['“Are you all right?”', () => vfTalk('well', vfLast)]
  ]);
}
function vfLast() {
  vfTalk('last', () => {
    const L = LINES.sec['vf.gone'] || [''];
    VF.to = 190;
    cutPlay([
      { cut: 'none', grade: 'cold', lens: [44, 36], shake: 0.12, hush: 0.7, min: 6, tick: dt => { VF.f += (6 + VF.f * 0.06) * dt; vfPlace(); }, from: cutBoat(3, 7, 2.2), look: cutBoat(-1.2, -14, 3), lines: L.slice(0, 1), on: () => foghorn(-0.4, 0.3) },
      { grade: 'cold', lens: [32, 24], shake: 0.1, hush: 0.9, min: 5, from: cutFace(B.hero, { d: 2.7, a: 0.4, h: -0.3 }), look: cutEyes(B.hero, -0.04), lines: L.slice(1) }
    ], vfGone);
  });
}
SEA_TICKS.push(dt => {
  const V = LOG.story.vane;
  if (VF.m && !CUT.on) vfGone();
  if (V.murk || VF.m || LOG.story.end || storyAfter() || LOG.guard.murk || STORY.sea !== 'murk' || STORY.inSea < 50) return;
  if (dirBusy() || storyBusy() || SPG.on || !smallClear(150) || B.anchor || B.speed < 1.5 || SEA3.choice || lineEl.style.opacity === '1') return;
  if ((VF.w += dt) < 6) return;
  VF.w = 3;
  if (vfWet()) vfBegin();
});
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['Vane in the fog', () => { devStop(); vfGone(); vfBegin(); }]);
