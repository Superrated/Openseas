// =====================================================================
//  SEVEN LETTERS, UNSIGNED: one per sea, left with the harbourmaster of its main harbour (roadmap stage 4, STORY-PLAN part 4).
//   They are Vane's. Nothing says so. Each is about a small thing in its own sea, and each took the place of one of that
//   harbourmaster's story lines, so there is no more to read than before. Words and the rule for them: data/lines.txt [vane.letter.*].
//   - handed over where the line it replaced was said: at the main harbour, once that many of the sea's lines have been told
//     (VL.at), or as soon as he is done with that sea; it takes the place of the story line of that visit (hmNext)
//   - it is a sheet of paper on the pile, not somebody talking (play/harbour-talk.js shows `paper` at once, with no face and no voice)
//   - kept in the logbook: Story, "Left for you, unsigned", a page of its own with all of them in order (vlPage)
//   - the morning after the Ember Arch, Bertel hands over the first one once more: the same words, and one line under them
//   - an older save: the letter of every sea he has left, or whose replaced line he was told, is in the logbook at once;
//     the others are handed over at the next docking there. The count of lines told moves down one where a line went (vlOld)
//   LOG.story.vl[sea]  the day it was handed over (king: 2 once it has been handed over again);  LOG.vlv  older saves were looked at
// =====================================================================
saveDefaults({ story: { vl: {} } });
const VL = { seas: ['king', 'witch', 'drown', 'murk', 'ember', 'sleep', 'frost'], at: { king: 3, witch: 1, drown: 1, murk: 1, ember: 1, sleep: 1, frost: 2 } };
const vlGot = () => (LOG.story.vl = LOG.story.vl || {});
const vlText = s => (LINES.sec['vane.letter.' + s] || [''])[0];
const vlName = () => (LINES.sec['vane.letter.name'] || ['Left for you, unsigned'])[0];
const vlCount = () => VL.seas.filter(s => vlGot()[s]).length + (vlGot().king === 2 ? 1 : 0);
// he is done with that sea: its guardian is behind him, or the next sea is on his chart
const vlPast = s => !!((LOG.guard && LOG.guard[s]) || (LOG.open || 1) > SEA_ORDER.indexOf(s) + 1 || LOG.story.wren || LOG.story.end);
// the sheet itself; more: the line that was not there the first time
function vlSheet(s, more) {
  const m = more && s === 'king' ? vlText('again') : '';
  return '<div class="nws vl' + (m ? ' old' : '') + '"><span>' + vlText(s) + '</span>' + (m ? '<span class="more">' + m + '</span>' : '') + '</div>';
}
// which letter waits here, if any
function vlDue(e) {
  if (!e || !e.o.main || LOG.story.end || !STORY_HM[e.o.reg] || !hmLives(e.lab)) return null;
  const s = e.o.reg;
  if (!vlText(s) || vlGot()[s]) return null;
  return ((LOG.hm && LOG.hm[s]) | 0) >= VL.at[s] || vlPast(s) ? s : null;
}
function vlGive(s, again) {
  vlGot()[s] = again ? 2 : (LOG.food && LOG.food.day) || 1;
  saveLog();
}
// it takes the place of his story line of this visit
{
  const _n = hmNext;
  hmNext = function (e, fresh) {
    const s = vlDue(e);
    if (!s) return _n.apply(this, arguments);
    const again = s === 'king' && storyAfter(); // (never had it, and the Arch is behind him: then it has the line under it at once)
    vlGive(s, again);
    return { t: vlText(s), story: true, paper: vlName(), html: vlSheet(s, again) };
  };
}
// the morning after the Arch: Bertel has it for him again, as if for the first time. One line more
HB_AFTER.push((e, box) => {
  if (e.o.name !== MAIN.king || !storyAfter() || LOG.story.end || vlGot().king !== 1 || !hmLives(e.lab)) return;
  vlGive('king', true);
  const d = document.createElement('div');
  d.className = 'hmSay story paper';
  d.innerHTML = '<b>' + vlName() + '</b>' + vlSheet('king', true);
  const h = box.querySelector('h3');
  (h && h.nextElementSibling ? h.nextElementSibling : h || box.firstChild).after(d);
});
// ---------- the logbook ----------
// Story: a heading of their own, and one tap to the page with all of them
LOGBOOK_SECTIONS.unshift({
  tab: 'story',
  draw: box => {
    const n = VL.seas.filter(s => vlGot()[s]).length;
    if (!n) return;
    const d = document.createElement('div');
    d.innerHTML = '<div class="th">' + vlName() + '<span class="cn">' + n + ' / 7</span></div>';
    const b = document.createElement('button');
    b.className = 'big sec vlOpen';
    b.textContent = n > 1 ? 'Read all ' + n : 'Read it';
    b.onclick = vlPage;
    d.append(b);
    // (under "Where you are bound", above the drawings: it is what he will come back for)
    const first = box.querySelector('.tabs');
    const bound = first && first.nextElementSibling;
    if (bound) bound.after(d);
    else box.append(d);
  }
});
// all of them, in the order of the seas, on one sheet that fits a phone; "← Story" is the way back
function vlPage() {
  openLogbook('story');
  const box = $('pnlB'),
    G = vlGot();
  box.innerHTML = '';
  const back = document.createElement('button');
  back.className = 'vlBack';
  back.textContent = '← Story';
  back.onclick = () => openLogbook('story');
  const d = document.createElement('div');
  d.className = 'vlAll';
  d.innerHTML =
    '<div class="th">' + vlName() + '<span class="cn">' + VL.seas.filter(s => G[s]).length + ' / 7</span></div><div class="nws vl">' +
    VL.seas
      .map(s => {
        if (!G[s]) return '';
        const m = G[s] === 2 ? vlText('again') : '';
        return '<div class="e' + (m ? ' old' : '') + '"><small>' + MAIN[s] + '</small><span>' + vlText(s) + '</span>' + (m ? '<span class="more">' + m + '</span>' : '') + '</div>';
      })
      .join('') +
    '</div>';
  box.append(back, d);
  box.scrollTop = 0;
}
// ---------- older saves, once ----------
function vlOld() {
  if (LOG.vlv) return;
  LOG.vlv = 1;
  const H = LOG.hm || {},
    G = vlGot();
  for (const s of VL.seas) {
    const told = (H[s] | 0) > VL.at[s]; // (the line that made way was said: one fewer has been told now)
    if (told) H[s]--;
    if ((told || vlPast(s)) && !G[s]) G[s] = 1;
  }
}
vlOld();
// ---------- looks: the paper of the notice board (.nws), written by hand ----------
{
  const st = document.createElement('style');
  st.textContent =
    '.nws.vl{margin:6px 0 2px;padding:11px 14px 12px;font-style:italic;font-size:17px;line-height:1.42;color:#33271a;box-shadow:0 1px 3px rgba(59,44,30,.22)}' +
    '.nws.vl span{display:block}.nws.vl.old>span:first-child{color:#8a7558}.nws.vl .more{margin-top:9px;color:#1f2a44}.nws.vl small{margin:0}' +
    '#pnlB .hbTalk.paper{min-height:0}#pnlB .hbTalk.paper .tx{font-size:17px}' +
    ".vlAll .nws.vl{padding:2px 13px 6px;margin:4px 0 0;font-size:15px;line-height:1.3}.vlAll .e{padding:5px 0 5px;border-top:1px dotted #cdbd98}.vlAll .e:first-child{border-top:0}" +
    ".vlAll small{display:block;margin:0 0 1px;font:400 12px var(--fsc);font-style:normal;letter-spacing:.06em;color:var(--red,#7a2a1c);opacity:1}.vlAll .e.old>span:not(.more){color:#8a7558}.vlAll .more{margin-top:4px}" +
    "#pnl .vlAll .th{padding-top:2px}#pnl button.vlBack{display:block;border:none;background:none;box-shadow:none;color:var(--red,#7a2a1c);font:15px var(--fe);padding:0 0 4px;margin:0;min-height:0}" +
    '#pnl button.vlOpen{display:block;margin:6px 0 4px}';
  document.head.append(st);
}
// DEV: all seven, to read
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push([
    'Vane’s seven letters (read)',
    () => {
      for (const s of VL.seas) vlGot()[s] = vlGot()[s] || 1;
      if (storyAfter()) vlGot().king = 2;
      saveLog();
      DEV.open = false;
      if ($('dev')) $('dev').classList.remove('open');
      vlPage();
      $('pnl').style.display = 'flex';
    }
  ]);
