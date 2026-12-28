// =====================================================================
//  FEWER THINGS AT ONCE: the side systems open one by one, each with a word from the harbourmaster.
//   from the start   sailing, harbours, the market, the jobs board (island jobs and cargo), the regatta, races,
//                    and fishing, from your first harbour on
//   Witch Waters     bounties on the jobs board
//   Drowned Spires   old chart pieces and treasure hunts
//  (one new thing a sea, so the first hour is the sea, the harbours and the story)
//  ...and each feeds the story a little: a bottle on the hook, a letter in the cargo, a logbook page in the
//  treasure. (The dice barge is gone, and so are the seamanship points: the words stay, see ui/calm.js.)
// =====================================================================
saveDefaults({ unl: {} });
const UNL = {
  fish: { sea: 'king', name: 'Fishing', line: 'Take this old rod, nobody’s using it. Slow down, tap the hook, and wait for the float to dip. Any market buys what you catch.' },
  bounty: { sea: 'witch', name: 'Bounties', line: 'There are bounties on the jobs board now. Folk pay well for a sailor who gets things done.' },
  trove: { sea: 'drown', name: 'Old charts', line: 'Keep an eye out for torn bits of old charts: in old jugs, wrecks, under buoys. Three make a map to something buried.' },
  races: { sea: 'king', name: 'Races', line: '' } // (open from the start)
};
const unlDue = k => k !== 'fish' || LOG.open > 1 || Object.keys(LOG.visited || {}).length > 0; // (the rod: from the first harbour you tie up in)
const unl = k => (LOG.unl && LOG.unl[k]) || (k === 'fish' ? LOG.open > 1 : typeof seaOpen === 'function' && seaOpen(UNL[k].sea));
// ---------- fishing, and eating ----------
{
  const _ft = fishTap;
  fishTap = function () {
    if (!unl('fish')) return;
    return _ft.apply(this, arguments);
  };
  const _fo = foodTick;
  foodTick = function () {
    if (!unl('fish')) {
      // no hunger before you can fish; the days still count
      const t = WX.tod;
      if (_unlFod !== null && _unlFod < 0.25 && t >= 0.25) LOG.food.day++;
      _unlFod = t;
      return;
    }
    return _fo.apply(this, arguments);
  };
}
let _unlFod = null;
// ---------- bounties ----------
{
  const _bb = bountyBoard;
  bountyBoard = function () {
    return unl('bounty') ? _bb.apply(this, arguments) : [];
  };
}
{
  // no empty bounty board on the jobs page before bounties open
  const _bpn = bountyPanel;
  bountyPanel = function () {
    if (!unl('bounty') && !(LOG.bounty && LOG.bounty.list && LOG.bounty.list.length)) return;
    return _bpn.apply(this, arguments);
  };
}
// ---------- old chart pieces ----------
{
  const _tp = trovePiece;
  trovePiece = function () {
    return unl('trove') ? _tp.apply(this, arguments) : null;
  };
}
// ---------- races and buoy runs ----------
{
  const _nc = newCourse;
  newCourse = function () {
    if (!unl('races')) {
      RACE.cool = 30;
      return;
    }
    return _nc.apply(this, arguments);
  };
  const _ru = runUpdate;
  runUpdate = function () {
    if (!unl('races')) return;
    return _ru.apply(this, arguments);
  };
}
// the rod button only shows once you can fish
{
  const st = document.createElement('style');
  st.textContent = 'body.noFish #bFish{display:none!important}';
  document.head.append(st);
}
SEA_TICKS.push(() => document.body.classList.toggle('noFish', !unl('fish')));
// ---------- the harbourmaster tells you what's new ----------
HB_AFTER.push((e, box) => {
  if (!hmLives(e.lab)) return;
  const k = Object.keys(UNL).find(k => UNL[k].sea && UNL[k].line && (unl(k) || (k === 'fish' && unlDue(k))) && !LOG.unl[k]);
  if (!k) return;
  LOG.unl[k] = (LOG.food && LOG.food.day) || 1;
  saveLogSoon();
  const d = document.createElement('div');
  d.className = 'hmSay';
  d.innerHTML = '<b>New · ' + UNL[k].name + '</b>“' + UNL[k].line + '”';
  const h = box.querySelector('h3');
  (h && h.nextElementSibling ? h.nextElementSibling : h || box.firstChild).after(d);
});
// old saves already past those seas: nothing to announce
let _unlOld = 0;
SEA_TICKS.push(() => {
  if (_unlOld) return;
  _unlOld = 1;
  if ((LOG.open || 1) >= 4) for (const k of Object.keys(UNL)) if (unl(k) && !LOG.unl[k]) LOG.unl[k] = -1;
});
// the harbour master's list skips what isn't open yet
const UNL_GOAL = { fish1: 'fish', kinds5: 'fish', golden: 'fish', bounty1: 'bounty', bounty5: 'bounty', race1: 'races', win: 'races' };
goalsActive = function () {
  return GOALS.filter(g => !LOG.goals.done[g[0]] && (!UNL_GOAL[g[0]] || unl(UNL_GOAL[g[0]]))).slice(0, 3);
};
{
  const g = GOALS.find(q => q[0] === 'sell1');
  if (g) g[2] = 'Any market buys what you carry: fish, cargo, finds.';
}

// ---------- each side system feeds the story ----------
// a bottle on the hook, with a note in your own hand
const UNL_NOTES = [
  'A bottle on the hook. Inside, in your own hand: “If you find this, you are further than last time. Keep going.”',
  'A bottle on the hook. Inside, in your hand, very small: “Day 40 of 100. Or 4,000. I have stopped counting.”',
  'A bottle on the hook. A child’s crayon boat, and under it, in your hand: “she drew this the morning we left.”',
  'A bottle on the hook. In your hand: “The harbourmasters know. They don’t know they know.”',
  'A bottle on the hook. In your hand: “Don’t trust the calm. Trust the humming.”'
];
FISH_CATCH.push(() => {
  if (storyIdx(seaAt(B.x, B.z)) < 3 && !storyAfter()) return; // (these give the game away: only from the Murk on)
  if (Math.random() > 0.07) return;
  LOG.unl.notes = (LOG.unl.notes | 0) + 1;
  const t = UNL_NOTES[(LOG.unl.notes - 1) % UNL_NOTES.length];
  setTimeout(() => say('', t), 2500);
  (LOG.story.found = LOG.story.found || []).push(t);
  saveLogSoon();
});
// a letter in the cargo, from one harbourmaster to another
const UNL_LETTERS = [
  '“Bertel. He’s come round again. Same boat, same face, same tired eyes. I didn’t say anything. — Maud”',
  '“Maud. Then it’s the hundredth. Write it in the book like always. Don’t tell him. — B.”',
  '“Fergus. The Admiral was in again, asking after him. I think she’s been asking for twenty years. — Ottilie”',
  '“To whoever reads the crate: if a tired man with a little boat asks about the Wren, be kind. He’s paid enough. — Sigrun”'
];
{
  const _cd = cargoDeliver;
  cargoDeliver = function (e) {
    const had = LOG.cargo && LOG.cargo.to === e.o.name;
    const r = _cd.apply(this, arguments);
    if (r && had && (storyIdx(e.o.reg) >= 3 || storyAfter()) && Math.random() < 0.35) {
      LOG.unl.letters = (LOG.unl.letters | 0) + 1;
      const t = UNL_LETTERS[(LOG.unl.letters - 1) % UNL_LETTERS.length];
      setTimeout(() => say('', 'Tucked between the crates, a letter you were never meant to see. ' + t), 4000);
      (LOG.story.found = LOG.story.found || []).push(t);
      saveLogSoon();
    }
    return r;
  };
}
// a logbook page under the treasure, from a wreck of an old loop
const UNL_PAGES = [
  'Under the chest: a page torn from a logbook. Your hand. “Found the chest again. Same coins. Same crab. I think the crab remembers me.”',
  'Under the chest: a logbook page, salt-stiff. Your hand. “Pip would have loved this. She’d have dug with her hands.”',
  'Under the chest: a page from a ship’s log, the boat’s name torn off. Your hand. “Vane was here first. She left the gold. She took nothing. She never takes anything.”'
];
{
  const _td = troveDig;
  troveDig = function (e) {
    const n0 = LOG.trove.done.length;
    const r = _td.apply(this, arguments);
    if (LOG.trove.done.length > n0) {
      LOG.unl.pages = (LOG.unl.pages | 0) + 1;
      const P = UNL_PAGES.filter(t => storyAfter() || !/Pip/.test(t)), // (she has no name before the Arch)
        t = P[(LOG.unl.pages - 1) % P.length];
      setTimeout(() => say('', t), 5000);
      (LOG.story.found = LOG.story.found || []).push(t);
      saveLogSoon();
    }
    return r;
  };
}
// the Story tab: the notes, letters and pages you found
LOGBOOK_SECTIONS.push({
  tab: 'story',
  draw: box => {
    const F = LOG.story.found || [];
    if (!F.length) return;
    const d = document.createElement('div');
    d.innerHTML = '<div class="th">Notes, letters and pages</div>' + F.map(t => '<p class="sub">' + t + '</p>').join('');
    box.append(d);
  }
});
// DEV: open everything
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['Unlock all side systems', () => Object.keys(UNL).forEach(k => (LOG.unl[k] = LOG.unl[k] || 1))]);
