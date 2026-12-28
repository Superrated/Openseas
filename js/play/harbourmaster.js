// ---------- the harbourmaster: he meets every boat that ties up, and always has something to say ----------
// Story first, in the main harbour of each sea: its lines (data/lines.txt, harbour.story.<sea>), told in order: one when you tie up, the next whenever you ask.
// (Only there: they are written for one person, with a pipe, a cat or burnt hands, and the logbook keeps them under that name. They used to be told
// by whoever kept the next small harbour.)
// (One line of each sea made way for a letter that the harbourmaster of its main harbour hands over: play/vane-letters.js.)
// After that: a useful word about your boat, the sea, the mapmaker, the old chart, the night (harbour.tip.*),
// or what he's heard of the islands nearby (that marks them on your chart).
// What he said stays on the card until you sail; "Ask the harbourmaster" gets the next thing.
const HM = { said: null, at: null, tipI: 0 };
function hmName(e) {
  const w = whoOn(e).hm; // (who lives where: people/residents.js)
  return 'Harbourmaster ' + (w ? w.n : 'of ' + e.o.name);
}
function hmStory(e) {
  if (LOG.story.end || !e.o.main) return null; // (after the end it is Pip who ties up: play/long-way-round.js)
  // after the reset at the Ember Arch, the ones you met before have something else to say
  if (typeof storyAfter === 'function' && storyAfter()) {
    const A = LINES.sec['harbour.after.' + e.o.reg];
    LOG.hm = LOG.hm || {};
    const k = 'a_' + e.o.reg,
      j = LOG.hm[k] | 0;
    if (A && A.length && j < A.length) {
      LOG.hm[k] = j + 1;
      saveLog();
      return lineFrom('harbour.after.' + e.o.reg, linesVars(e), j);
    }
  }
  const L = LINES.sec['harbour.story.' + e.o.reg];
  if (!L || !L.length || /not written/.test(L[0])) return null;
  LOG.hm = LOG.hm || {};
  const i = LOG.hm[e.o.reg] | 0;
  if (i >= L.length) return null;
  LOG.hm[e.o.reg] = i + 1;
  saveLog();
  return lineFrom('harbour.story.' + e.o.reg, linesVars(e), i);
}
// useful things, most urgent first; each returns a line or nothing
const HM_TIPS = [
  e => (LOG.hull < 50 ? lineFrom('harbour.hull', { hull: Math.round(LOG.hull) }) : null),
  e => (byNight() ? lineFrom('harbour.night') : null), // (by the clock: fog is dark too)
  e => {
    const cur = SEA_ORDER[LOG.open - 1];
    if (e.o.reg !== cur) return null; // (what waits in another sea is not his to talk about)
    if (!(typeof seaBossNote === 'function' && seaBossNote(cur) && seaNeed(cur) <= 0)) return null;
    // (the Admiral wants missions done first)
    if (cur === 'king' && typeof regMissions === 'function' && regMissions() < VANE_NEED && !LOG.vane.won)
      return lineFrom('harbour.boss.king.wait', { n: VANE_NEED - regMissions() === 1 ? 'one more job' : VANE_NEED - regMissions() + ' more jobs' });
    return lineFrom('harbour.boss.' + cur);
  },
  e => {
    const cur = SEA_ORDER[LOG.open - 1],
      n = typeof seaNeed === 'function' ? seaNeed(cur) : 0;
    if (n > 0 && e.o.reg === cur && SEA_TASKS[cur]) return taskLine(cur, 0);
    return n > 0 && e.o.reg === cur
      ? lineFrom('harbour.mapmaker', { n: n === 1 ? 'one more island' : n + ' more islands' })
      : null;
  },
  e => (LOG.trove && LOG.trove.hunt ? lineFrom('harbour.hunt') : null),
  e => (LOG.trove && LOG.trove.pieces > 0 && LOG.trove.pieces < 3 ? lineFrom('harbour.pieces') : null)
];
function hmNext(e, fresh) {
  // (his story comes first, whether he starts it or you ask him for more)
  {
    const s = hmStory(e);
    if (s) return { t: s, story: true };
  }
  // urgent tips first, then the sea's own lore and rumours of nearby islands, taking turns
  for (const f of HM_TIPS) {
    let t = null;
    try {
      t = f(e);
    } catch (err) {}
    if (t && (fresh || Math.random() < 0.5)) return { t };
  }
  HM.tipI++;
  const t =
    HM.tipI % 2
      ? lineFrom('harbour.tip.' + e.o.reg, linesVars(e)) || lineFrom('harbour.tip.any', linesVars(e))
      : (typeof gossipLine === 'function' && gossipLine(e, true)) || lineFrom('harbour.tip.any', linesVars(e)); // (true: his own words, not what the people say about the news)
  return t ? { t } : null;
}
const hmLives = L => !L || !L.name || L.name.life === 'Inhabited';
const byNight = () => WX.tod < 0.22 || WX.tod > 0.82; // (dawn is .24, nightfall .86: "Make camp", sea/treasure.js)
// a new visit: he speaks first
HB_ARRIVE.push(e => {
  if (HM.at !== e.o.name || HBR.visit !== e.o.name) {
    HM.at = e.o.name;
    HM.need = null; // (what the island is short of he says once a visit: play/world-news.js)
    HM.said = hmLives(e.lab) ? hmNext(e, true) : null;
    HM.intro = !!HM.said; // (he speaks first, on his own; the harbour's menu comes after)
  }
});
// his words, under the harbour's name
HB_AFTER.push((e, box) => {
  // (only on his own screen: once you are ashore the menu is just the menu)
  if (!HM.said || !hmLives(e.lab) || !HM.intro) return;
  const d = document.createElement('div');
  d.className = 'hmSay' + (HM.said.story ? ' story' : '') + (HM.said.paper ? ' paper' : '');
  // (a sheet of paper he hands over, play/vane-letters.js: its own heading, and nobody's voice)
  d.innerHTML = HM.said.paper ? '<b>' + HM.said.paper + '</b>' + HM.said.html : '<b>' + hmName(e) + '</b>“' + HM.said.t.replace(/^[“"]|[”"]$/g, '') + '”';
  const h = box.querySelector('h3');
  (h && h.nextElementSibling ? h.nextElementSibling : h || box.firstChild).after(d);
  // what he says comes first, on its own: tap on to the harbour's menu
  if (HM.intro) {
    for (const c of [...box.children]) if (!c.contains(d)) c.style.display = 'none';
    d.classList.add('big');
    const b = document.createElement('button');
    b.className = 'hmOn';
    b.textContent = 'Go ashore';
    b.onclick = () => {
      HM.intro = false;
      openHarbour(e);
    };
    box.append(b);
  }
});
hbAddRows(12, (e, L) =>
  hmLives(L)
    ? hbRow('&#9875;', 'Ask the harbourmaster', 'news, hints and old stories', () => {
        // never the same line twice in a row
        let n = null;
        for (let k = 0; k < 6 && (!n || (HM.said && n.t === HM.said.t)); k++) n = hmNext(e, false);
        HM.said =
          n && (!HM.said || n.t !== HM.said.t)
            ? n
            : { t: 'Nothing new since you asked. Go on, the tide won’t wait.' };
        HM.intro = true; // (his answer on its own too, then back to the menu)
        openHarbour(e);
      })
    : null
);
// he replaces the locals' row: one person to talk to
{
  const i = HB_ROWS.findIndex(R => R.order === 30);
  if (i >= 0) HB_ROWS.splice(i, 1);
}
{
  const st = document.createElement('style');
  st.textContent =
    ".hmSay{margin:2px 0 10px;padding:9px 11px;border-left:3px solid #2f3f66;background:rgba(255,248,230,.92);font:15px/1.4 'IM Fell English',Georgia,serif;color:#3b2c1e;border-radius:3px;animation:cardIn .25s ease-out}" +
    '.hmSay b{display:block;font-variant:small-caps;font-size:13px;color:#2f3f66;margin-bottom:2px}' +
    '.hmSay.story{border-left-color:#b8892c;background:rgba(255,243,210,.95)}' +
    '.hmSay.big{font-size:18px;line-height:1.5;padding:14px 15px;margin:10px 0 16px}' +
    "#pnlB .hmOn{display:block;width:100%;margin:4px 0 2px;padding:13px;font:17px 'IM Fell English',Georgia,serif;font-variant:small-caps;letter-spacing:.04em;color:#f6ecd6;background:#3b2c1e;border:0;border-radius:10px}" +
    '.hmSay.story b::after{content:" · a story";color:#b8892c;font-variant:normal;font-style:italic}';
  document.head.append(st);
}
