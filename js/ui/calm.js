// =====================================================================
//  A CALMER SCREEN: one thing at a time.
//   - cards (evShow) wait their turn: a new card queues behind the one showing (danger and results go first)
//   - the little sailing words (Clean tack! · Gust!) only when nothing else is on screen, one at a time,
//     and without points (the seamanship score is gone; the words stay)
//   - hints wait until the screen is quiet (at most a few seconds, then they are dropped)
//   - during a boss or a cut scene: none of the small stuff at all
// =====================================================================
const CALM = { q: [], gapT: 0, hint: null, hintT: 0 };
const PRAISE_RE = /^(Clean tack|Good tack|Slow tack|Gust|In the groove|Sweet trim|Surf|Fine sailing|Flying|Lifted|Headed)/i;
const calmBusy = () =>
  EVUI.t > 0 ||
  (typeof lineEl !== 'undefined' && lineEl.style.opacity === '1') ||
  (typeof GD !== 'undefined' && !!GD.on) ||
  (typeof CUT !== 'undefined' && CUT.on);
// ---------- cards: a queue ----------
{
  const _ev = evShow;
  evShow = function (cls, html, secs) {
    if ((typeof CRS !== 'undefined' && CRS.on && !/danger|lose|win/.test(cls || '')) || (typeof CUT !== 'undefined' && CUT.on && cls !== 'danger')) {
      CALM.q.push([cls, html, secs]);
      return;
    }
    // while you are the wind, nothing but the ending
    if (typeof END !== 'undefined' && END.ph === 'wind') return;
    const urgent = /danger|lose|win/.test(cls || '');
    // (a card waits for the line being spoken, too: one thing to read at a time)
    const lineUp = typeof lineEl !== 'undefined' && lineEl.style.opacity === '1';
    if ((EVUI.t > 0.4 || lineUp) && !urgent) {
      if (!CALM.q.some(q => q[1] === html)) CALM.q.push([cls, html, secs]);
      if (CALM.q.length > 4) CALM.q.splice(0, CALM.q.length - 4); // never a long backlog
      return;
    }
    // an urgent card pushes a story card back into the queue rather than losing it
    if (urgent && EVUI.t > 0.4 && /tale/.test(EVUI.el.className)) CALM.q.unshift([EVUI.el.className.replace(' on', ''), EVUI.el.innerHTML, Math.max(3, EVUI.t)]);
    return _ev.apply(this, arguments);
  };
}
SEA_TICKS.push(dt => {
  // the next card, after a short breath (and once the line being spoken has finished)
  if (EVUI.t <= 0 && CALM.q.length && !CRS.on && !(typeof CUT !== 'undefined' && CUT.on) && lineEl.style.opacity !== '1') {
    CALM.gapT += dt;
    if (CALM.gapT > 0.8) {
      CALM.gapT = 0;
      const [c, h, s] = CALM.q.shift();
      evShow(c, h, s);
    }
  } else CALM.gapT = 0;
  // a big title (a place, a ship) never sits under a card
  if (typeof placeEl !== 'undefined' && placeEl.style.opacity !== '0' && (EVUI.t > 0 || ($('obCard') && $('obCard').classList.contains('on') && $('obCard').style.opacity !== '0'))) placeEl.style.opacity = 0;
  // a waiting hint
  if (CALM.hint) {
    CALM.hintT += dt;
    if (CALM.hintT > (time < 14 ? 20 : 8)) CALM.hint = null;
    else if (!calmBusy() && time > 14) {
      const t = CALM.hint;
      CALM.hint = null;
      CALM.hintNow(t);
    }
  }
});
// ---------- the sailing words ----------
{
  const _sp = seaPop;
  seaPop = function (text, kind) {
    if (calmBusy() && kind !== 'bad') return;
    if (typeof POPS !== 'undefined' && POPS.live.some(d => d.isConnected)) return;
    text = String(text || '').replace(/\s*\+\s*\d+\s*$/, ''); // no points
    if (!text) return;
    // the praise words are quiet unless switched on (Settings · Sailing praise): only a clean tack, now
    // and then, since that's a skill worth hearing about. The practice course keeps them all: they're the lesson
    if (SET.praise !== true && !(typeof CRS !== 'undefined' && CRS.on) && PRAISE_RE.test(text)) {
      if (!/^Clean tack/.test(text) || time - (CALM.tackT || -99) < 30) return;
      CALM.tackT = time;
    }
    // (on a phone every word has the same place, at the top: nothing floats over the boat)
    if (innerWidth <= 600) {
      if (kind !== 'bad' && !SLOT.on && !CRS.on) CALM.hintNow(text.charAt(0).toLowerCase() + text.slice(1));
      return;
    }
    return _sp.call(this, text, kind);
  };
}
// ---------- hints wait for quiet ----------
{
  CALM.hintNow = hint;
  hint = function (t) {
    if (CRS.on) return; // (the lesson does the talking)
    // (the first seconds of a voyage are only the sea)
    if (!calmBusy() && time > 14) return CALM.hintNow(t);
    CALM.hint = t;
    CALM.hintT = 0;
  };
}
// ---------- the title screen is quiet: no knocks, no hull wear, no buzzing behind the menu ----------
{
  const still = () => typeof MENU !== 'undefined' && (MENU.title || MENU.paused);
  const _b = bump;
  bump = function () {
    if (still()) return;
    return _b.apply(this, arguments);
  };
  const _hw = hullWear;
  hullWear = function () {
    if (still()) return;
    return _hw.apply(this, arguments);
  };
  if (navigator.vibrate) {
    const _v = navigator.vibrate.bind(navigator);
    try {
      navigator.vibrate = p => (still() ? false : _v(p));
    } catch (e) {}
  }
}

// ---------- the story first: while a tale or a story line is on screen, the rest of the screen steps back ----------
CALM.focus = 0;
SEA_TICKS.push(dt => {
  const tale = EVUI.t > 0 && /tale|story/.test(EVUI.el.className || '');
  const line = lineEl.style.opacity === '1' && lineEl.textContent.length > 60; // (a long line is the story talking)
  const want = tale || line ? 1 : 0;
  CALM.focus += (want - CALM.focus) * Math.min(1, dt * 3);
  const o = CALM.focus > 0.02 ? String((1 - 0.85 * CALM.focus).toFixed(2)) : '';
  for (const id of ['enc', 'seaPill', 'cargoHud', 'qhud', 'evPin']) {
    const el = $(id);
    if (el && el.style.filter !== (o ? 'opacity(' + o + ')' : '')) el.style.filter = o ? 'opacity(' + o + ')' : '';
  }
});
