// =====================================================================
//  THE TIN WHISTLE: the one thing you and Pip do together, long before you know who she is.
//   You find it aboard after your first harbour. One small button plays the start of a tune. At first: nothing. Then,
//   far out, something hums the next bit. From then on she always answers, and now and then she plays a trick on you.
//   After the reset you whistle and nobody answers, for a good while. (Then she does.)
//   It also works where you would not expect it: in the dream, in Vane's chase, in the eye, and after the end.
//   Words: data/lines.txt [whistle.*]. A new trick: one entry in WH_TRICKS, and its lines.
// =====================================================================
saveDefaults({ story: { wh: { has: 0, n: 0, met: 0, quiet: 0, back: 0, seen: {}, hint: {} } } });
const WHI = { busy: 0, tA: -1e9, wait: 0, glow: null, gT: 0, last: '' };
const WH_PART = [[0, 8], [8, 16], [16, 24], [24, 31]]; // the four phrases of PIP_TUNE
// tin: a clear thin note with a little breath in it
function whTone(m, len, v) {
  if (!AU.C) return;
  try {
    const C = AU.C, t = C.currentTime, o = C.createOscillator(), h = C.createOscillator(), vb = C.createOscillator(), vg = C.createGain(), g = C.createGain(), hg = C.createGain();
    o.type = 'sine';
    h.type = 'triangle';
    o.frequency.setValueAtTime(midiHz(m) * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(midiHz(m), t + 0.05);
    h.frequency.value = midiHz(m) * 2;
    hg.gain.value = 0.16;
    vb.frequency.value = 5.4;
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(midiHz(m) * 0.008, t + Math.min(0.4, len));
    vb.connect(vg);
    vg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.035);
    g.gain.setTargetAtTime(v * 0.7, t + 0.05, 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g);
    h.connect(hg);
    hg.connect(g);
    g.connect(C.__front || C.destination);
    for (const q of [o, h, vb]) {
      q.start(t);
      q.stop(t + len + 0.05);
    }
  } catch (e) {}
}
// one phrase: tone(note, length). wrong: the last note comes out a semitone off, on purpose. Returns its length
function whPhrase(k, step, tone, wrong) {
  const [a, b] = WH_PART[k % 4];
  let t = 0;
  for (let i = a; i < b; i++) {
    const [m, n] = PIP_TUNE[i],
      last = i === b - 1 || (i === b - 2 && !PIP_TUNE[b - 1][0]);
    if (m) setTimeout(() => tone(m + (wrong && last ? 1 : 0), n * step * 0.95), t * 1000);
    t += n * step;
  }
  return t;
}
const whHer = (k, o) => (typeof ringGo === 'function' && ringGo(1, 120, 3, 4.4, 0.9), whPhrase)(k, (o && o.step) || 0.24, (m, l) => hum(m + 12, (o && o.pan) || 0, (o && o.v) || 0.05, l + 0.15), o && o.wrong);
const whLaugh = pan => [79, 83, 81, 86].forEach((m, i) => setTimeout(() => hum(m, pan || 0, 0.045, 0.14), i * 95));
const whSay = (k, who) => {
  const t = lineFrom('whistle.' + k);
  if (t) say(who || '', t);
};
// ---------- the button ----------
const whBtn = document.createElement('button');
whBtn.className = 'rb';
whBtn.id = 'bWhis';
whBtn.title = 'Play the tin whistle';
whBtn.innerHTML = '<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.500 18.300L16.800 5l3 .200.200 3L6.700 21.500zM8.200 16.600h.01M10.700 14.100h.01M13.200 11.600h.01"/><path d="M4 9.500c1.500-1 1.500-2.500 0-4M8 7c1.200-.8 1.200-2.200 0-3.500"/></svg>';
whBtn.style.display = 'none';
document.body.append(whBtn);
whBtn.onclick = () => whPlay();
addEventListener('keydown', ev => {
  if (ev.code === 'KeyT' && !ev.repeat && LOG.story.wh.has && whBtn.style.display !== 'none') whPlay();
});
{
  const st = document.createElement('style');
  st.textContent = 'html body #bWhis{left:14px;right:auto;bottom:124px;height:44px;width:44px;min-width:44px;border-radius:22px;padding:0;z-index:5;align-items:center;justify-content:center}#bWhis.on{animation:whb .5s ease-in-out infinite alternate}@keyframes whb{to{transform:rotate(-7deg) scale(1.06)}}body.spyOn #bWhis{opacity:0!important;pointer-events:none!important}';
  document.head.append(st);
}
function whPlay() {
  if (WHI.busy > 0 || CUT.on) return;
  const L = whPhrase(0, 0.17, (m, l) => whTone(m + 12, l, 0.06));
  WHI.busy = L + 0.5;
  WHI.wait = L + 0.35;
  whBtn.classList.add('on');
  B.hero && B.hero.g && (B.hero.whistling = L);
}
// ---------- what comes back ----------
const WH_TRICKS = {
  // the next bit of the tune
  next: { w: 3, go: () => whHer(1 + Math.floor(Math.random() * 3), { pan: Math.random() - 0.5 }) },
  // she gets the last note wrong, on purpose, and is very pleased about it
  wrong: { w: 3, go: () => {
    const p = Math.random() - 0.5, L = whHer(1, { pan: p, wrong: true });
    setTimeout(() => whLaugh(p), L * 1000 + 250);
  } },
  // a small wave, from nowhere, in your face
  splash: { w: 3, go: () => {
    for (let k = 0; k < 3; k++) splash(B.x - Math.sin(B.h) * (2.4 - k), B.z - Math.cos(B.h) * (2.4 - k), 0.7);
    B.hv += (Math.random() - 0.5) * 0.3;
    thud(0.35);
    setTimeout(() => whLaugh(0), 700);
  } },
  // something to eat. More or less
  fish: { w: 2, ok: () => holdN() < HOLD_MAX && typeof fishPick === 'function', go: () => {
    splash(B.x + 1.6, B.z, 0.4);
    thud(0.2);
    holdAdd(fishPick().id, 1);
  } },
  breeze: { w: 2, ok: () => WIND.ws < 0.62, go: () => {
    STORY.gust = 9;
    whHer(3, { v: 0.035 });
  } },
  dolphins: { w: 1, ok: () => !dirBusy() && !dirNearHarbour(), go: () => {
    whHer(2, {});
    return !!sevForce('dolphins');
  } },
  // light in the water, all round the boat
  glow: { w: 4, ok: () => DARK > 0.4, go: () => {
    WHI.gT = 14;
    whHer(1, { v: 0.045 });
  } },
  // the little bell aboard rings by itself
  bell: { w: 2, ok: () => LOG.story.keep.drown, go: () => {
    for (const d of [0, 260, 420]) setTimeout(() => hum(91, 0.2, 0.05, 0.5), d);
  } }
};
function whAnswer() {
  const W = LOG.story.wh;
  if (LOG.story.end) {
    // (Pip is at the helm now. It is the wind that answers)
    STORY.gust = 9;
    if (typeof dreadWhoosh === 'function') dreadWhoosh();
    if (time - WHI.tA > 90) whSay('wind');
    WHI.tA = time;
    return;
  }
  if (END.ph === 'chase') {
    if (END.whis) return;
    END.whis = 1;
    if (END.vane) END.vane.v *= 0.15;
    chaseSay(lineFrom('whistle.vane') || 'Behind you, the flagship falters.', 1);
    return;
  }
  if (END.ph === 'mael') {
    if (END.met || Math.hypot(END.M.x - B.x, END.M.z - B.z) > END.eye * 1.3) return;
    whHer(1, { v: 0.09, step: 0.34 });
    if (!END.whis2) whSay('eye');
    END.whis2 = 1;
    return;
  }
  if (GD.on === 'sleep') {
    whHer(1, { v: 0.09, pan: DRM.pts && DRM.pts[DRM.i] ? gdPan(DRM.pts[DRM.i].x, DRM.pts[DRM.i].z) : 0 });
    if (!DRM.whis) whSay('dream');
    DRM.whis = 1;
    return;
  }
  if (storyMoment()) return;
  W.n++;
  saveLogSoon();
  if (storyAfter() && !W.back) {
    // after the reset: silence. You go on whistling
    W.quiet++;
    if (W.quiet < 4 || (W.quiet < 9 && seaAt(B.x, B.z) !== 'sleep')) {
      const t = onceLine('whQuiet', LINES.sec['whistle.quiet'] || []);
      if (t) say('', t);
      return;
    }
    W.back = 1;
    WHI.tA = time;
    whHer(1, { v: 0.06, step: 0.32 });
    setTimeout(() => whHer(3, { v: 0.05, step: 0.32 }), 5400);
    whSay('back');
    return;
  }
  if (!W.met) {
    const t = onceLine('whNone', LINES.sec['whistle.none'] || []);
    if (W.n < 3 || dirNearHarbour()) {
      if (t) say('', t);
      return;
    }
    W.met = 1;
    WHI.tA = time;
    whHer(1, { v: 0.05, pan: -0.5, step: 0.27 });
    whSay('first');
    if (typeof musicLift === 'function') musicLift(1.2);
    return;
  }
  // she always answers, if only with two notes; every so often there is a trick
  if (time - WHI.tA < 70 && !WHI.nudge) {
    const p = Math.random() - 0.5;
    setTimeout(() => hum(79, p, 0.035, 0.3), 100);
    setTimeout(() => hum(Math.random() < 0.5 ? 83 : 74, p, 0.035, 0.5), 380);
    return;
  }
  const ks = Object.keys(WH_TRICKS).filter(k => k !== WHI.last && (!WH_TRICKS[k].ok || WH_TRICKS[k].ok()));
  // (the captain has just wondered aloud what it would do here: then that is what it does)
  const wt = k => (k === WHI.nudge ? 99 : WH_TRICKS[k].w);
  let u = Math.random() * ks.reduce((a, k) => a + wt(k), 0),
    k = ks[0];
  for (const q of ks) if ((u -= wt(q)) <= 0) {
    k = q;
    break;
  }
  WHI.tA = time;
  WHI.last = k;
  if (WH_TRICKS[k].go() !== false) {
    whSay(k);
    W.seen[k] = 1;
    WHI.nudge = null;
  }
}
// ---------- finding it, and every frame ----------
let _whT = 0;
SEA_TICKS.push(dt => {
  const W = LOG.story.wh;
  if (WHI.busy > 0 && (WHI.busy -= dt) <= 0) whBtn.classList.remove('on');
  if (WHI.wait > 0 && (WHI.wait -= dt) <= 0) whAnswer();
  const show = !!W.has && !(typeof HBR !== 'undefined' && HBR.e) && !(typeof DOCK !== 'undefined' && DOCK.on) && GD.on !== 'night' && GD.on !== 'vane' && !(typeof REG !== 'undefined' && REG.on) && !(typeof CRS !== 'undefined' && CRS.on);
  const d = show ? 'flex' : 'none';
  if (whBtn.style.display !== d) whBtn.style.display = d;
  // light in the water
  if (WHI.gT > 0) {
    WHI.gT -= dt;
    if (!WHI.glow) {
      WHI.glow = gdGlow(0x7fe8dc, 13);
      scene.add(WHI.glow);
    }
    WHI.glow.visible = WHI.gT > 0;
    WHI.glow.position.set(B.x + Math.sin(time * 0.7) * 1.5, seaY(B.x, B.z) + 0.25, B.z + Math.cos(time * 0.9) * 1.5);
    WHI.glow.material.opacity = 0.55 * Math.min(1, WHI.gT / 3, (14 - WHI.gT) / 2);
  }
  if (W.has) return;
  // after your first harbour, out on open water, with nothing else going on
  const ok = Object.keys(LOG.visited).length && B.speed > 1.2 && !B.anchor && !dirBusy() && smallClear(160) && !SPG.on && !(typeof lessonAhead === 'function' && lessonAhead()) && !LOG.story.end;
  _whT = ok ? _whT + dt : Math.max(0, _whT - dt); // (it used to start again at every sail that came by: a robot found it after a quarter of an hour, in the second sea)
  if (_whT < 14) return;
  W.has = 1;
  saveLogSoon();
  const L = LINES.sec['whistle.find'] || ['A tin whistle.'];
  storyPage('<b>Under the seat</b><i>' + L[0] + '</i>');
  setTimeout(() => hint('the tin whistle · tap it whenever you like'), 5200);
});
