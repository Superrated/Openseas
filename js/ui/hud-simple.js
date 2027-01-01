// =====================================================================
//  A SIMPLER SCREEN: ten things, no more.
//   1 compass and speed        2 coins and hold (tap: the logbook)     3 Chart      4 Menu (logbook, settings)
//   5 the trim gauge (it glows gold when you sail well: that is your seamanship)
//   6 one message at a time (the spoken line first, then the most important pill)
//   7 spyglass                 8 fishing rod     9 anchor
//   10 one button that changes: Dock near a harbour, Oars in a calm, Reef when the wind is strong
//  Gone from the screen: the rank (in the logbook), the tide words (on the chart), the separate Log button,
//  and Edit and DEV (Menu > Settings > Developer buttons).
// =====================================================================
if (SET.dev === undefined || RELEASE) SET.dev = false;
// the coins open the logbook
coinEl.onclick = () => {
  openLogbook();
};
// one pill at a time on a phone, two on a big screen
{
  const _hs = hudStack;
  hudStack = function () {
    const r = _hs.apply(this, arguments);
    if (document.body.classList.contains('slotOn')) return r; // (one slip at a time: hud-tidy.js sees to it)
    // the spoken line wins over the hint underneath it
    const line = $('line'),
      hint = $('hint');
    if (line && hint && parseFloat(line.style.opacity || 0) > 0.3) hint.style.visibility = 'hidden';
    else if (hint) hint.style.visibility = '';
    return r;
  };
}
// the button that changes, and the gauge that glows
// 10 times a second, and the page is only touched when something changed (reading offsetWidth forces a
// layout and every class or style write a restyle, which on a phone was a steady cost every frame)
// WHENEVER THE GAME SAYS "LESS SAIL", THE BUTTON IS THERE. Any line on the screen with those words in it brings it up, and keeps it until well after the line has gone:
// before the oars and a call across the water, and also if you never had that button before. (The warning for a squall came with the wind still light: no button.)
const LESS = { t: 0 };
const lessAsk = t => {
  if (!/less sail/i.test(t || '')) return;
  LESS.t = 12;
  if (typeof OB !== 'undefined' && !OB.reefTold) (OB.reefTold = true), obApply();
};
for (const n of ['hint', 'seaPill', 'say', 'sayNow', 'evShow', 'crsHint', 'chaseSay']) {
  const f = window[n];
  if (typeof f !== 'function') continue;
  window[n] = function () {
    for (const a of arguments) if (typeof a === 'string') lessAsk(a);
    // (already done, or the Dock button stands in that place: then he is not told to tap it)
    if (n === 'seaPill' && arguments[0] && (B.reef || document.body.classList.contains('ctxDock'))) arguments[0] = arguments[0].replace(' · tap Less sail', B.reef ? ' · you are ready' : '');
    return f.apply(this, arguments);
  };
}
const HUDS = { t: 0, k: '', sh: null, bc: null };
function hudSimpleTick(dt) {
  HUDS.t -= dt || 0.016;
  if (HUDS.t > 0) return;
  HUDS.t = 0.1;
  LESS.t = typeof SQ !== 'undefined' && SQ.on && SQ.k > 0.1 ? Math.max(LESS.t, 3) : LESS.t - 0.1;
  const less = LESS.t > 0;
  const dock = $('bShore'),
    row = $('bRow'),
    docked = typeof DOCK !== 'undefined' && DOCK.on;
  const dockOn = !!(dock && !docked && dock.offsetWidth > 0),
    // (somebody to hail: that comes before the oars and the sail)
    hailOn = !dockOn && !less && ($('bHail').style.display === 'flex' || $('bChat').style.display === 'flex'),
    rowOn = !dockOn && !hailOn && !less && !!row && row.style.display !== 'none';
  const reefOn = !dockOn && !rowOn && !hailOn && !!(less || (typeof CRS !== 'undefined' && CRS.on && CRS.i === 3) || B.reef || WIND.ws > 0.95 || B.over > 0.15 || (WX.stS || 0) > 0.4);
  const k = +dockOn + '' + +rowOn + +reefOn + +hailOn + +!!SET.dev;
  if (k !== HUDS.k) {
    HUDS.k = k;
    const cl = document.body.classList;
    cl.toggle('ctxDock', dockOn);
    cl.toggle('ctxRow', rowOn);
    cl.toggle('ctxReef', reefOn);
    cl.toggle('ctxHail', hailOn);
    cl.toggle('devOn', !!SET.dev);
  }
  const t = $('trim');
  if (t && typeof SEAM !== 'undefined') {
    const m = SEAM.m;
    const sh =
      m > 0.35 ? '0 0 ' + Math.round(4 + 12 * m) + 'px rgba(255,217,138,' + (0.25 + 0.6 * m).toFixed(1) + ')' : '';
    const bc = m > 0.8 ? '#ffd98a' : '';
    if (sh !== HUDS.sh) t.style.boxShadow = HUDS.sh = sh;
    if (bc !== HUDS.bc) t.style.borderColor = HUDS.bc = bc;
  }
}
SEA_TICKS.push(hudSimpleTick);
// Settings: the developer buttons
{
  const _ms = menuSettings;
  menuSettings = function () {
    const r = _ms.apply(this, arguments);
    try {
      const card = document.querySelector('#menu .card');
      if (card && !RELEASE && !card.querySelector('[data-s=dev]')) {
        const d = document.createElement('div');
        d.className = 'r';
        d.innerHTML =
          '<span>Developer buttons</span><span class="seg"><button data-s="dev" data-v="true"' +
          (SET.dev ? ' class="on"' : '') +
          '>On</button><button data-s="dev" data-v="false"' +
          (!SET.dev ? ' class="on"' : '') +
          '>Off</button></span>';
        const last = [...card.querySelectorAll('.r')].pop();
        if (last) last.after(d);
        else card.append(d);
        d.querySelectorAll('button').forEach(
          b =>
            (b.onclick = () => {
              SET.dev = b.dataset.v === 'true';
              setSave();
              menuSettings();
            })
        );
      }
    } catch (e) {
      console.error(e);
    }
    return r;
  };
}
// ---------- the guide, for the simpler screen ----------
OB_HIDE.length = 0;
OB_HIDE.push('#qhud', '#bSpy', '#bSnap'); // (the rod has its own unlock: play/unlocks.js)
OB_STEPS.splice(
  0,
  OB_STEPS.length,
  {
    id: 'sail',
    unlock: [],
    text: () =>
      '<b>Sail to the red buoy</b> straight ahead. ' +
      (typeof MOBILE !== 'undefined' && MOBILE ? 'Drag the left side of the screen to steer.' : 'A / D to steer.'),
    done: () => {
      const z = ISL.find(e => e.o.name === 'Zoutmond');
      // (you start a little way off the quay: this asks for a real sail, away from it)
      if (CRS.on && CRS.atHome) return CRS.i > 0 || (OB.doneT > 7 && Math.hypot(CRS.b[0].x - B.x, CRS.b[0].z - B.z) < 115);
      return OB.sailT > 25 || (z && Math.hypot(z.o.x - B.x, z.o.z - B.z) > z.o.r + 340);
    }
  },
  {
    id: 'dock',
    unlock: [],
    text: () =>
      LOG.mark && LOG.mark.name === 'Zoutmond harbour'
        ? '<b>Bring her in.</b> Sail to the quay of Zoutmond and tap <b>Dock</b>.'
        : '<b>Find an island.</b> Sail close, tap <b>Dock</b>.',
    done: () => Object.keys(LOG.visited || {}).length >= 1
  },
  {
    id: 'log',
    unlock: ['#qhud'],
    text: () =>
      '<b>Logbook:</b> tap your coins.',
    done: () => OB.logOpened
  },
  {
    id: 'job',
    unlock: [],
    text: () =>
      '<b>Take a job</b> from a harbour’s jobs board.',
    done: () => !!(LOG.cargo || LOG.q) || (LOG.cargoStats && LOG.cargoStats.done > 0) || ((LOG.qdone && LOG.qdone.length) | 0) > 0
  },
  {
    id: 'spy',
    unlock: ['#bSpy', '#bSnap'],
    text: () =>
      '<b>Spyglass:</b> take a picture of an island.',
    done: () => Object.keys(LOG.photos || {}).length > 0
  },
  {
    id: 'chart',
    unlock: [],
    text: () =>
      '<b>Chart:</b> tap it, top right.',
    done: () => OB.chartSeen || (typeof WC !== 'undefined' && WC.open)
  },
  {
    id: 'free',
    unlock: [],
    text: () =>
      '<b>The sea is yours.</b> Two islands, two jobs, then race Vane.',
    done: () => OB.doneT > 12
  }
);
if (LOG.ob > OB_STEPS.length) LOG.ob = OB_STEPS.length;
OB.shown = -1;

// the chart step: done once you've had a look
{
  const _sh = WC.show;
  WC.show = function () {
    OB.chartSeen = true;
    return _sh.apply(this, arguments);
  };
}
