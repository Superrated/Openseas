// =====================================================================
//  A GRACEFUL START
//   - the boot screen stays until the first island is built, then fades into the title (no half-built world)
//   - "Set sail": the title fades, the HUD fades in, and the first seconds are quiet: the opening line,
//     then the guide. Anything else that wants to speak (a hint, a card) waits its turn
//   - cards never sit on top of the guide card: they go just below it
// =====================================================================
const BOOT = { t0: performance.now(), quietUntil: 0, q: [], hq: [] };
function bootDone() {
  const b = $('boot');
  if (!b) return;
  if (typeof TEST !== 'undefined' && TEST.on) return b.remove();
  const bar = $('bootBar'),
    say = $('bootSay');
  const ready = () => {
    const z = ISL.find(e => e.o.main && e.o.reg === 'king');
    return !z || (z.lab && !(typeof LABQ !== 'undefined' && LABQ.job && LABQ.job.e === z));
  };
  const wait = () => {
    const secs = (performance.now() - BOOT.t0) / 1000;
    if (bar) bar.style.width = Math.min(98, 70 + secs * 6) + '%';
    if (say && secs > 2.5) say.textContent = 'the harbour is coming out of the haze…';
    if (ready() || secs > 9) {
      if (bar) bar.style.width = '100%';
      setTimeout(() => {
        b.classList.add('gone');
        setTimeout(() => b.remove(), 1200);
      }, 250);
    } else setTimeout(wait, 150);
  };
  wait();
}
// ---------- from the title to the sea ----------
{
  const st = document.createElement('style');
  st.textContent =
    '#menu.leaving{opacity:0!important;transition:opacity .55s ease!important}' +
    '@keyframes hudIn{from{opacity:0}to{opacity:1}}' +
    'body.hudIn .rb,body.hudIn #coin,body.hudIn #wind,body.hudIn #spd,body.hudIn #trim,body.hudIn #qhud{animation:hudIn 1.1s ease both}' +
    'body.quiet #obCard{opacity:0!important;pointer-events:none}' +
    '#obCard{transition:opacity .6s ease}';
  document.head.append(st);
}
{
  const _ma = menuAct;
  menuAct = function (a) {
    const m = $('menu');
    if (
      a === 'play' &&
      MENU.title &&
      !(typeof TEST !== 'undefined' && TEST.on) &&
      !m.classList.contains('leaving')
    ) {
      m.classList.add('leaving');
      setTimeout(() => {
        _ma.call(this, a);
        m.classList.remove('leaving');
        document.body.classList.add('hudIn', 'quiet');
        BOOT.quietUntil = performance.now() + 7000;
        setTimeout(() => document.body.classList.remove('hudIn'), 1300);
        setTimeout(bootQuietEnd, 7000);
      }, 550);
      return;
    }
    return _ma.apply(this, arguments);
  };
}
const bootQuiet = () => performance.now() < BOOT.quietUntil;
function bootQuietEnd() {
  document.body.classList.remove('quiet');
  // then what was waiting, one at a time
  const next = () => {
    const c = BOOT.q.shift();
    if (c) {
      evShowRaw.apply(null, c);
      setTimeout(next, 4800);
    }
  };
  setTimeout(next, 1400);
  BOOT.hq.forEach((t, i) => setTimeout(() => hintRaw(t), 2500 + i * 4600));
  BOOT.hq.length = 0;
}
// cards and hints wait during the quiet start
const evShowRaw = evShow;
evShow = function (cls) {
  if (bootQuiet() && cls !== 'win' && cls !== 'lose') {
    BOOT.q.push([...arguments]);
    return;
  }
  const r = evShowRaw.apply(this, arguments);
  bootPlaceCard();
  return r;
};
const hintRaw = hint;
hint = function (t) {
  if (bootQuiet()) {
    if (!BOOT.hq.includes(t)) BOOT.hq.push(t);
    return;
  }
  return hintRaw.apply(this, arguments);
};
// a card goes just below the guide card when that is showing
function bootPlaceCard() {
  const ob = $('obCard'),
    ev = $('evCard');
  if (!ev) return;
  if (ob && ob.classList.contains('on') && ob.offsetHeight) {
    const r = ob.getBoundingClientRect();
    ev.style.top = Math.round(r.bottom + 8) + 'px';
  } else ev.style.top = '';
}

// the guide waits for the quiet start too (its own clock counts the time on the title screen)
{
  const _ot = obTick;
  obTick = function () {
    if (bootQuiet()) return;
    return _ot.apply(this, arguments);
  };
}
