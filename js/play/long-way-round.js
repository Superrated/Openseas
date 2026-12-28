// =====================================================================
//  AFTER THE END: THE LONG WAY ROUND. Pip has the helm, and a reason to sail on.
//   Six harbours kept a candle for the Wren. She goes and tells them. In each, the harbourmaster gives her one small thing about
//   her father that nobody else knew, and something for the old light at home: after the sixth it is built and burning,
//   however little of it he ever paid for. Then once more past the light, at dusk, and he plays.
//   Until it is finished, Bertel has hung a lantern on the rock: it is never dark again.
//   Words: data/lines.txt [round.*]
// =====================================================================
saveDefaults({ story: { round: {}, home: 0 } });
const ROUND = ['witch', 'drown', 'murk', 'ember', 'sleep', 'frost'];
const roundN = () => ROUND.filter(s => LOG.story.round[s]).length;
const roundLeft = () => BL_STEPS.reduce((a, S, i) => a + (i < blStep() ? 0 : S.cost), 0) - (blStep() < BL_STEPS.length ? LOG.light.paid : 0);
function roundBound() {
  const n = roundN(),
    L = LINES.sec['round.bound'] || ['', '', ''];
  if (LOG.story.home) return L[2];
  if (n >= ROUND.length) return L[1];
  return L[0] + ' <b>' + n + ' of 6</b>.' + (n < 6 ? ' Still to go: ' + ROUND.filter(s => !LOG.story.round[s]).map(s => MAIN[s]).join(', ') + '.' : '');
}
// their share goes into the box at Zoutmond; the last one closes it
function roundGive() {
  const left = roundLeft();
  let q = Math.ceil(left / Math.max(1, ROUND.length - roundN()));
  if (left <= 0) return false;
  while (q > 0 && blStep() < BL_STEPS.length) {
    const S = BL_STEPS[blStep()],
      t = Math.min(q, S.cost - LOG.light.paid);
    LOG.light.paid += t;
    q -= t;
    if (LOG.light.paid >= S.cost) {
      LOG.light.paid = 0;
      LOG.light.step = blStep() + 1;
    }
  }
  return true;
}
HB_ARRIVE.push(e => {
  const s = e.o.reg;
  if (!LOG.story.end || !e.o.main || !ROUND.includes(s) || LOG.story.round[s]) return;
  const more = roundGive();
  LOG.story.round[s] = (LOG.food && LOG.food.day) || 1;
  saveLog();
  const L = (LINES.sec['round.' + s] || ['']).slice(),
    n = roundN();
  L.push((LINES.sec[more ? 'round.gift' : 'round.gift.done'] || [])[ROUND.indexOf(s)] || ''); // (each harbour its own: Fergus’s lid came from whoever was third)
  if (n === ROUND.length) L.push(lineFrom('round.all') || '');
  setTimeout(() => storyScene(L.filter(Boolean)), 1100);
});
// Bertel asks her, the first time she is back on the water after the book
let _rdT = 0;
SEA_TICKS.push(dt => {
  const S = LOG.story;
  if (!S.end) return;
  if (S.book && !S.asked && !B.anchor && !HBR.e && !DOCK.on && !DOCK.out && !storyMoment() && !SPG.on && B.speed > 1) {
    if ((_rdT += dt) < 8) return;
    S.asked = 1;
    saveLogSoon();
    const L = LINES.sec['round.ask'] || ['', ''];
    storyPage('<b>In the logbook, under her line</b><i>' + L[0] + '</i>');
    setTimeout(() => say('', L[1]), 400);
    return;
  }
  // all six told: past the light once more, towards evening
  if (S.home || roundN() < ROUND.length || !BL.g || storyMoment() || SPG.on || HBR.e || DOCK.on || DOCK.out || SEA3.choice) return;
  if (dist2(BL.g.position.x, BL.g.position.z) < 260) roundHome();
});
function roundHome() {
  LOG.story.home = (LOG.food && LOG.food.day) || 1;
  saveLog();
  blBuild();
  const x = BL.g.position.x,
    z = BL.g.position.z,
    a = Math.atan2(B.x - x, B.z - z),
    L = LINES.sec['round.home'] || [''];
  WX.tod = 0.8;
  endHero();
  cutPlay([
    { cut: 'fade', grade: 'gold', lens: [42, 34], shake: 0.1, hush: 0.4, sail: true, min: 6, from: cutBoat(5, -15, 2.4), look: () => { const b = cutBoat(0, 0, 3)(); return [b[0] + (x - b[0]) * 0.06, 5, b[2] + (z - b[2]) * 0.06]; }, lines: L.slice(0, 1), on: () => { B.speed = Math.max(B.speed, 4); } },
    { grade: 'gold', lens: [36, 28], shake: 0.06, hush: 0.6, sail: true, min: 7, from: cutOrbit(x, z, 58, 6, a - 0.4, a + 0.15), look: () => [x, 17, z], lines: L.slice(1, 2), on: () => { WX.tod = 0.83; toll(0.22, 0.1); } },
    END.pip && { grade: 'gold', lens: [30, 21], shake: 0.08, hush: 0.9, sail: true, slow: 0.8, min: 7, from: cutFace(END.pip, { d: 3.4, a: 0.25, h: 0.05 }), look: cutEyes(END.pip, -0.12), lines: L.slice(2, 3), on: () => { castLook(END.pip, null); whPhrase(0, 0.3, (m, l) => whTone(m + 12, l, 0.05)); } },
    { grade: 'gold', lens: [52, 44], shake: 0.14, hush: 0.4, sail: true, min: 7, from: cutOn(boat, 1.4, 1.5, 3), look: cutOn(boat, 0, 5.2, -0.4), lines: L.slice(3, 4), on: () => { dreadWhoosh(); musicLift(2); STORY.gust = 9; whPhrase(1, 0.32, (m, l) => hum(m - 12, 0.2, 0.06, l + 0.2)); } },
    { grade: 'dark', lens: [40, 58], shake: 0.05, hush: 0.4, hold: 2, min: 10, from: cutOrbit(x, z, 70, 16, a + 0.3, a + 0.8), to: cutOrbit(x, z, 190, 90, a + 0.3, a + 1.4), look: () => [x, 16, z], lines: L.slice(4), on: () => (WX.tod = 0.87) }
  ]);
}
// in the logbook: what they told her
LOGBOOK_SECTIONS.push({
  tab: 'story',
  draw: box => {
    const ks = ROUND.filter(s => LOG.story.round[s]);
    if (!ks.length) return;
    const d = document.createElement('div');
    d.innerHTML = '<div class="th">The long way round<span class="cn">' + ks.length + ' / 6</span></div>' + ks.map(s => '<p><b>' + STORY_HM[s][0] + ', ' + MAIN[s] + '</b><br><span class="sub">' + ((LINES.sec['round.' + s] || [])[1] || '') + '</span></p>').join('');
    box.append(d);
  }
});
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['After the end: past the light', () => {
    devStop();
    LOG.story.end = LOG.story.book = LOG.story.wren = LOG.story.asked = 1;
    wrenBoard();
    for (const s of ROUND) if (!LOG.story.round[s]) { roundGive(); LOG.story.round[s] = 1; }
    LOG.story.home = 0;
    devToIsland('Zoutmond');
    B.x = BL.g.position.x + 120;
    B.z = BL.g.position.z + 120;
  }]);
