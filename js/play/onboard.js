// =====================================================================
//  THE FIRST TEN MINUTES: the game hands you one thing at a time.
//  You start with only the boat. Each small "try it now" card asks for one action;
//  doing it unlocks the next button (it pulses once so you see where it appeared).
//    0 sail out   1 fishing   2 logbook + goals   3 sell at the market   4 spyglass   5 the rest
//  Saves from before this existed skip straight to the end. "Skip" in the card does the same.
// =====================================================================
const OB = { el: null, shown: -1, doneT: 0, sailT: 0, logOpened: false };
const OB_HIDE = ['#bLog', '#rankB', '#qhud', '#bSpy', '#bSnap', '#bReef']; // hidden until their step
const OB_STEPS = [
  {
    id: 'sail',
    unlock: [],
    text: () =>
      '<b>Take her out.</b> ' +
      (typeof MOBILE !== 'undefined' && MOBILE
        ? 'Drag the left side of the screen to steer, the right side to look around.'
        : 'Steer with A and D (or the left stick). Drag with the mouse to look around.') +
      ' Sail out past the harbour wall.',
    done: () => {
      const z = ISL.find(e => e.o.name === 'Zoutmond');
      return OB.sailT > 25 || (z && Math.hypot(z.o.x - B.x, z.o.z - B.z) > z.o.r + 70);
    }
  },
  {
    id: 'dock',
    unlock: [],
    text: () =>
      '<b>Find an island.</b> Any island with a harbour. Sail close and tap <b>Dock</b>. The harbourmaster keeps a book of every boat that ties up.',
    done: () => Object.keys(LOG.visited || {}).length >= 1
  },
  {
    id: 'log',
    unlock: ['#bLog', '#rankB', '#qhud'],
    text: () =>
      '<b>New: the logbook.</b> Your goals, your rank, and the Story tab, where everything you learn is kept. Tap <b>Log</b>.',
    done: () => OB.logOpened
  },
  {
    id: 'job',
    unlock: [],
    text: () =>
      '<b>Earn a name.</b> At a harbour, open the <b>Jobs board</b> and take a cargo run or an islander’s errand. Admiral Vane only races sailors who’ve done some work.',
    done: () => !!(LOG.cargo || LOG.q) || (LOG.cargoStats && LOG.cargoStats.done > 0) || ((LOG.qdone && LOG.qdone.length) | 0) > 0
  },
  {
    id: 'spy',
    unlock: ['#bSpy', '#bSnap'],
    text: () =>
      '<b>New: the spyglass.</b> Tap it, point it at the lighthouse or an island, and take a picture.',
    done: () => Object.keys(LOG.photos || {}).length > 0
  },
  {
    id: 'free',
    unlock: ['#bReef'],
    text: () =>
      '<b>The sea is yours.</b> Dock at two islands of the Kingdoms and do a couple of jobs: then the mapmaker at Zoutmond has the next page, and Admiral Vane will race you for it. A gold star on Dock means something is waiting.',
    done: () => OB.doneT > 9
  }
];
// old saves (made before this guide) start finished
if (LOG.ob === undefined)
  LOG.ob =
    (LOG.stats && (LOG.stats.earned > 0 || LOG.stats.sold > 0)) ||
    Object.keys((LOG.goals && LOG.goals.done) || {}).length > 0 ||
    Object.keys(LOG.visited || {}).length > 1 ||
    (LOG.coins || 0) > 25
      ? OB_STEPS.length
      : 0;
function obHidden() {
  const h = new Set();
  if (LOG.ob >= OB_STEPS.length || (typeof SET !== 'undefined' && SET.hints === false)) return h;
  for (const s of OB_HIDE) h.add(s);
  for (let i = 0; i <= Math.min(LOG.ob, OB_STEPS.length - 1); i++)
    for (const u of OB_STEPS[i].unlock) h.delete(u);
  if (OB.reefTold) h.delete('#bReef');
  return h;
}
function obApply() {
  let st = $('obStyle');
  if (!st) {
    st = document.createElement('style');
    st.id = 'obStyle';
    document.head.append(st);
  }
  const h = [...obHidden()];
  st.textContent = h.length ? h.join(',') + '{display:none!important}' : '';
}
function obPulse(sel) {
  for (const s of sel) {
    const el = document.querySelector(s);
    if (!el) continue;
    el.classList.remove('obNew');
    void el.offsetWidth;
    el.classList.add('obNew');
    setTimeout(() => el.classList.remove('obNew'), 4200);
  }
}
function obCard() {
  if (!OB.el) {
    const d = document.createElement('div');
    d.id = 'obCard';
    d.innerHTML = '<div class="obT"></div><button class="obSkip">skip guide</button>';
    document.body.append(d);
    OB.el = d;
    d.querySelector('.obSkip').onclick = e => {
      e.stopPropagation();
      LOG.ob = OB_STEPS.length;
      saveLogSoon();
      obApply();
      d.classList.remove('on');
    };
  }
  return OB.el;
}
function obShow(i) {
  const d = obCard();
  d.querySelector('.obT').innerHTML = OB_STEPS[i].text();
  d.classList.remove('ok');
  d.classList.add('on');
  d.querySelector('.obSkip').style.display = i >= OB_STEPS.length - 1 ? 'none' : '';
  obPulse(OB_STEPS[i].unlock);
  if (i > 0) ping(990);
}
function obTick(dt) {
  document.body.classList.toggle('obOn', !!(OB.el && OB.el.classList.contains('on')));
  if (typeof MENU !== 'undefined' && (MENU.title || MENU.paused)) return;
  const n = OB_STEPS.length;
  if (LOG.ob >= n || (typeof SET !== 'undefined' && SET.hints === false)) {
    if (OB.el) OB.el.classList.remove('on');
    if (OB.shown !== -2) {
      OB.shown = -2;
      obApply();
    }
    return;
  }
  if (time < 9) return; // a few seconds of nothing but the sea first
  if (OB.shown !== LOG.ob) {
    OB.shown = LOG.ob;
    OB.doneT = 0;
    obApply();
    obShow(LOG.ob);
  }
  if (B.speed > 2) OB.sailT += dt;
  OB.doneT += dt;
  // hide the card while something else needs the screen
  const busy =
    (typeof SPY !== 'undefined' && SPY.on) ||
    (typeof ENC !== 'undefined' && ENC.cur) ||
    (typeof EVUI !== 'undefined' && EVUI.t > 0) ||
    (typeof CUT !== 'undefined' && CUT.on) ||
    ($('pnl') && $('pnl').style.display === 'flex');
  OB.el.style.opacity = busy ? 0 : '';
  OB.el.style.pointerEvents = busy ? 'none' : '';
  let ok = false;
  try {
    ok = OB_STEPS[LOG.ob].done();
  } catch (e) {}
  if (ok) {
    OB.el.classList.add('ok');
    LOG.ob++;
    saveLogSoon();
    OB.sailT = 0;
    if (LOG.ob >= n) {
      setTimeout(() => OB.el && OB.el.classList.remove('on'), 600);
      obApply();
    }
  }
  // the reef button turns up early if the wind gets strong before you reach that step
  if (LOG.ob < n - 1 && WIND.ws > 0.8 && !OB.reefTold) {
    OB.reefTold = true;
    obApply();
    obPulse(['#bReef']);
    hint('strong wind · tap Reef to shorten the sail');
  }
}
// the logbook step needs to know it was opened
LOGBOOK_OPEN.push(() => {
  OB.logOpened = true;
});
// the bounty board waits until you have sold something once
{
  const _bp = bountyPanel;
  bountyPanel = function () {
    return _bp.apply(this, arguments);
  };
}
// the opening hint says the same as the first card, so it waits
if (LOG.ob < OB_STEPS.length) $('hint').textContent = '';
if (!MOBILE)
  $('hint').innerHTML =
    LOG.ob < OB_STEPS.length
      ? ''
      : 'A / D to steer &middot; drag the mouse to look around &middot; Esc for the menu';
obApply();
