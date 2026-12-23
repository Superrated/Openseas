// =====================================================================
//  ONE QUIET NIGHT WITH VANE: after the dream, before the ice. A grey ship at anchor, one lamp, no guns run out.
//   Tie up beside her and she talks: about Pip, about the forty times she stopped you, about why she will do it again. You
//   can answer or say nothing. If you have the whistle, you can play it. In the morning she is gone, and there is a coil
//   of reefing line on your deck. The chase is another thing after that.
//   Words: data/lines.txt [vn.*]: one line per shot; "me|..." is shot on your face, anything else on hers.
// =====================================================================
saveDefaults({ story: { vane: { night: 0 } } });
const VN = { m: null, fig: null, w: 0, on: false };
function vnPlace() {
  for (let k = 0; k < 40; k++) {
    const a = B.h + (Math.random() - 0.5) * (0.8 + k * 0.2),
      r = 300 + Math.random() * 120,
      x = B.x - Math.sin(a) * r,
      z = B.z - Math.cos(a) * r;
    if (groundH(x, z) > -5 || gateDepth(x, z) > -150 || ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + 120)) continue;
    VN.m = storyFlagship();
    VN.fig = vaneFigure();
    VN.fig.position.set(1.25, 2.77, 3.5);
    VN.fig.rotation.y = Math.PI / 2;
    castAct(VN.fig, 'idle');
    VN.m.add(VN.fig);
    const gl = gdGlow(0xffc070, 7);
    gl.position.set(1.3, 4.6, 5.1);
    VN.m.add(gl);
    Object.assign(VN, { x, z, h: Math.random() * TAU });
    say('', lineFrom('vn.see') || 'A grey ship, at anchor.');
    return true;
  }
  return false;
}
function vnGone() {
  if (VN.m) scene.remove(VN.m);
  if (VN.fig) castDrop(VN.fig);
  VN.m = VN.fig = null;
}
SEA_TICKS.push(dt => {
  const V = LOG.story.vane;
  if (V.night || LOG.story.wren || LOG.story.end || !storyAfter()) return;
  if (VN.m) {
    VN.m.position.set(VN.x, seaY(VN.x, VN.z) - 0.3, VN.z);
    VN.m.rotation.set(0.02 * Math.sin(time * 0.8), VN.h, 0.03 * Math.sin(time * 0.6));
    if (VN.on) return;
    const d = dist2(VN.x, VN.z);
    castLook(VN.fig, { x: B.x, y: B.y + 1, z: B.z });
    if (d < 420) seaPill('&#9875; <b>A grey ship, at anchor</b> · ' + (d < 34 ? 'slow down beside her' : 'one lamp lit') + ' · ' + Math.round(d) + ' m');
    if (d < 34 && B.speed < 4.5) vnBegin();
    else if (d > 900) {
      vnGone();
      VN.w = 40;
    }
    return;
  }
  const s = seaAt(B.x, B.z);
  if (!LOG.guard.sleep || (s !== 'sleep' && s !== 'frost') || dirBusy() || SPG.on || dirNearHarbour() || B.anchor || B.speed < 1.5) return;
  VN.w += dt;
  if (VN.w > (DARK > 0.4 ? 45 : 130)) vnPlace() || (VN.w -= 10);
});
GUARD_DEFS.vane = { title: '', sub: '', note: '', tick: () => {
  WX.tod = 0.93;
  WX.stS = 0;
  B.speed = 0;
} };
// a stretch of talk: every line its own shot, his face or hers
function vnTalk(sec, then) {
  const L = (LINES.sec['vn.' + sec] || []).map(t => (t.startsWith('me|') ? [1, t.slice(3)] : [0, t]));
  let k = 0;
  cutPlay(
    L.map(([me, t]) => {
      k++;
      return me
        ? { cut: 'none', grade: 'dark', lens: [30, 25], shake: 0.08, hush: 0.7, from: cutFace(B.hero, { d: 2.7, a: k % 2 ? 0.4 : -0.4, h: -0.3 }), look: cutEyes(B.hero, -0.04), lines: [t] }
        : { cut: 'none', grade: 'dark', lens: [k % 3 ? 30 : 24, k % 3 ? 26 : 19], shake: 0.08, hush: 0.7, from: cutFace(VN.fig, { d: 2.9, a: [0.45, -0.35, 0.15][k % 3], h: -0.08 }), look: cutEyes(VN.fig, -0.05), lines: [t], on: () => castAct(VN.fig, 'talk', 3) };
    }),
    then
  );
}
// a question that waits for you, over the same picture
function vnAsk(text, opts) {
  let pick = null;
  const shot = () =>
    cutPlay([{ cut: 'none', grade: 'dark', lens: [44, 38], shake: 0.06, hush: 0.7, min: 600, hold: 600, from: cutOn(VN.m, 11, 3.2, 9), look: cutOn(VN.m, 2.6, 2.6, 3), lines: [''] }], () => {
      if (!pick) return shot(); // (a tap beside it changes nothing)
      pick();
    });
  shot();
  seaChoice('Admiral Vane', text, opts.map(([l, f]) => [l, () => {
    pick = f;
    cutEnd();
  }]));
}
function vnBegin() {
  VN.on = true;
  gdFade(lineFrom('vn.dark') || 'It gets dark.', () => {
    GD.on = 'vane';
    WX.tod = 0.93;
    // side by side, her rail above yours
    B.h = VN.h;
    B.x = VN.x + Math.cos(VN.h) * 5.4 - Math.sin(VN.h) * -1.5;
    B.z = VN.z - Math.sin(VN.h) * 5.4 - Math.cos(VN.h) * -1.5;
    B.speed = 0;
    if (!B.anchor) toggleAnchor();
    vnTalk('open', () =>
      vnAsk('She looks down at you. She seems to be waiting for something.', [
        ['“Tell me about her”', () => vnTalk('her', vnTwo)],
        ['“I’m sorry”', () => vnTalk('sorry', vnTwo)],
        ['Say nothing', () => vnTalk('nothing', vnTwo)]
      ])
    );
  }, 3200);
}
function vnTwo() {
  vnTalk('why', () =>
    vnAsk('The lamp swings a little. It is very quiet.', [
      ['“Come with me”', () => vnTalk('come', vnThree)],
      ['“Then I’ll see you up there”', () => vnTalk('there', vnThree)]
    ])
  );
}
function vnThree() {
  if (!LOG.story.wh.has) return vnTalk('last', vnMorning);
  vnAsk('The tin whistle is in your pocket.', [
    ['Play it', () => {
      const L = whPhrase(0, 0.24, (m, l) => whTone(m + 12, l, 0.05));
      setTimeout(() => whPhrase(1, 0.27, (m, l) => hum(m, 0.2, 0.05, l + 0.15), true), L * 1000 + 1900); // (she knows how the last note goes)
      vnTalk('tune', vnMorning);
    }],
    ['Leave it there', () => vnTalk('last', vnMorning)]
  ]);
}
function vnMorning() {
  gdFade(lineFrom('vn.sleep') || 'You sleep.', () => {
    vnGone();
    GD.on = null;
    VN.on = false;
    LOG.story.vane.night = (LOG.food && LOG.food.day) || 1;
    saveLog();
    WX.tod = 0.27;
    herThings();
    const L = LINES.sec['vn.morning'] || [''];
    storyPage('<b>In the morning</b><i>' + L[0] + '</i>');
  }, 3400);
}
