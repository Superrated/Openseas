// =====================================================================
//  WHAT NOW? One answer, the same everywhere, and it is always the next step of the main story:
//    nextStep()      { t: what to do, s: how, x, z, at: where, r: how near counts as there } or null (nothing the story asks for)
//    out at sea      on the slip beside the compass (when you cast off, when it changes, when you lie still), with distance and direction;
//                    an arrow at the edge of the screen and on the compass points the way, unless you set a mark or have a job: that goes first
//    in harbour      in the gold frame on top of the menu, with the button itself when it can be done right here
//    in the logbook  on top of the Story tab
//  AND: IT IS DONE. jobDone() says so when a job is finished: what, for whom, what they say, what it paid. At sea on a card, in harbour on top of
//  the menu; the jobs board keeps it (LOG.qlog).
//  AND: A SHORT HARBOUR MENU, always the same: hbTidy(), below.
// =====================================================================
const NXT = { t: 0, S: null, key: '', show: 0, still: 0 };
const isleOf_ = n => ISL.find(e => e.o.name === n);
const NEXT_HOW = {
  witch: 'A cold lantern stands there. Its flame runs off when you come: follow its rings.',
  drown: 'The pieces only show at low tide.',
  murk: 'No arrow this time. Listen for a bell in the fog, and steer for the sound.',
  ember: 'Fetch fire from a burning pool, and reach a beacon before it dies.',
  sleep: 'Let her come to a stop in the rings, and wait.',
  frost: 'They must all burn at once: go straight from one to the next.'
};
// the nearest of a few islands
function nextNear(L) {
  let b = null,
    d = 1e9;
  for (const e of L) {
    const q = Math.hypot(e.o.x - B.x, e.o.z - B.z);
    if (q < d) (d = q), (b = e);
  }
  return b;
}
const nextAt = (t, s, e) => ({ t, s, x: e && e.o.x, z: e && e.o.z, at: e && e.o.name, r: e ? e.o.r + 45 : 0 });
function nextStep() {
  const S = LOG.story || {};
  if (S.end) {
    if (S.home) return null;
    const L = ROUND.filter(s => !S.round[s]).map(s => isleOf_(MAIN[s])).filter(Boolean);
    if (L.length) {
      const e = nextNear(L);
      return nextAt('Tell them about the Wren', ROUND.length - L.length + ' of ' + ROUND.length + ' harbours told. The nearest is ' + e.o.name + '.', e);
    }
    return Object.assign(nextAt('Sail past the old light', 'At Zoutmond. Once more, towards evening.', isleOf_('Zoutmond')), BL.g ? { x: BL.g.position.x, z: BL.g.position.z, r: 60 } : null);
  }
  if (S.wren) {
    const m = MZ();
    return { t: 'Sail into the eye of the Maelstrom', s: 'She is there. She was always there.', x: m.x, z: m.z, at: 'the Maelstrom', r: m.r * 0.5 };
  }
  const s = SEA_ORDER[Math.min(LOG.open || 1, 7) - 1],
    M = isleOf_(MAIN[s]),
    need = seaNeed(s);
  if (s === 'king') {
    if (need > 0) {
      const e = nextNear(isles().filter(q => q.o.reg === s && !q.o.main && q.o.land !== false && !LOG.visited[q.o.name]));
      // (one of each left, after the first job: one line, and what it is for. It was two slips, one after the other)
      if (need === 1 && VANE_NEED - regMissions() === 1 && !LOG.vane.won)
        return nextAt('One more island, one more job', 'Then Admiral Vane will race you for the next page of the chart.' + (e ? ' ' + e.o.name + ' is the nearest.' : ''), e);
      return nextAt('Dock at ' + need + ' more island' + (need > 1 ? 's' : ''), 'The mapmaker wants you to know these waters first.' + (e ? ' ' + e.o.name + ' is the nearest.' : ''), e);
    }
    const mis = VANE_NEED - regMissions();
    if (!LOG.vane.won && mis > 0) {
      if (LOG.q || LOG.cargo) return { t: 'Finish the job you took', s: VANE_NEED - mis + ' of ' + VANE_NEED + ' done. Then Admiral Vane will race you.' };
      const has = q => q.lab && !q.lab.fail && q.lab.quest && !LOG.qdone.includes(q.o.name),
        e = nextNear(isles().filter(q => q.o.reg === s && (q.o.main || has(q))));
      return nextAt(mis > 1 ? 'Do ' + mis + ' jobs for the islanders' : 'One more job', mis > 1 ? 'Take one from the jobs board in any harbour. Admiral Vane only races proven sailors.' : 'Any jobs board has one. Then Admiral Vane will race you.', e);
    }
    if (!LOG.vane.won) return nextAt('Race Admiral Vane', 'Win the Royal Regatta at Zoutmond, and the way to the next sea is yours.', M);
  } else {
    if (!M) return null;
    if (!LOG.visited[M.o.name] && need > 0) return nextAt('Sail to ' + SEA_NAME[s].replace(/^The/, 'the'), 'A new page of the chart. Tie up at ' + M.o.name + ', and ask what they want there.', M);
    if (need > 0) {
      const T = taskState(s),
        P = s === 'murk' ? null : (taskPlaces(s) || []).slice(0, SEA_TASKS[s].n).filter((p, i) => !T.d[i]),
        p = P && P.sort((a, b) => dist2(a.x, a.z) - dist2(b.x, b.z))[0];
      // (no place: no arrow and no distance. In the Murk it said "No arrow this time" and pointed at the middle of the world)
      return { t: seaNeedText(s), s: NEXT_HOW[s], x: p ? p.x : undefined, z: p ? p.z : undefined, at: '', r: 60 };
    }
    const G = GUARD_DEFS[s];
    if (G && !LOG.guard[s]) return nextAt(G.title, 'From ' + M.o.name + ': ' + G.sub.replace(/ · /g, ', ') + '.', M);
  }
  return nextAt('Fetch the next page of the chart', 'The mapmaker at ' + (M ? M.o.name : 'the harbour') + ' has it ready.', M);
}
// is this a moment to be told? (never in a lesson, a race, a cutscene, a fight or a guardian)
const nextQuiet = () =>
  LOG.course === 0 || CRS.on || firstSail() || REG.on || GD.on || CUT.on || END.ph || LOG.cross || SPG.on || ENC.cur || RACE.state === 'on' || RACE.state === 'count' || DOCK.on || storyMoment() || (MENU && MENU.title);
// where the arrow points: a cargo has a clock, then your job, then the story
function nextTarget() {
  if (nextQuiet() || HBR.e) return null;
  if (LOG.cargo) {
    const e = isleOf_(LOG.cargo.to);
    return e ? { x: e.o.x, z: e.o.z, name: e.o.name, r: e.o.r + 45 } : null;
  }
  const q = LOG.q && LOG.q.steps[LOG.q.i];
  if (q) return q.kind === 'sold' || q.x === undefined ? null : { x: q.x, z: q.z, name: '', r: Math.max(18, q.r || 0) };
  const S = NXT.S;
  return S && isFinite(S.x) ? { x: S.x, z: S.z, name: S.at, r: S.r } : null;
}
{
  const _m = markTgt;
  markTgt = () => _m() || nextTarget();
}
SEA_TICKS.push(dt => {
  if ((NXT.t -= dt) > 0) return;
  NXT.t = 0.5;
  try {
    NXT.S = nextStep();
  } catch (e) {
    NXT.S = null;
  }
  const S = NXT.S,
    k = S ? S.t : '';
  if (k !== NXT.key) {
    NXT.key = k;
    NXT.show = 16;
  }
  if (nextQuiet()) return;
  if (HBR.e) NXT.show = 16; // (it is there when you cast off)
  else {
    NXT.still = B.speed < 0.8 ? NXT.still + 0.5 : 0;
    if (NXT.still > 6) NXT.show = Math.max(NXT.show, 4); // (lying still: perhaps wondering where to go)
    NXT.show -= 0.5;
  }
});
goalHud = function () {
  const el = $('qhud'),
    S = NXT.S;
  if (!S || NXT.show <= 0 || nextQuiet() || (innerWidth <= 600 && lineEl.style.opacity === '1')) {
    el.style.opacity = 0;
    return;
  }
  const d = isFinite(S.x) ? Math.hypot(S.x - B.x, S.z - B.z) : 0,
    h = '&#9733; <b>' + S.t + '</b>' + (d > S.r ? ' · ' + fmtM(d) + ' ' + dirWord(S.x, S.z) : '') + '<br><span style="opacity:.75">' + S.s + '</span>';
  if (el.innerHTML !== h) el.innerHTML = h;
  el.style.top = '48px';
  el.style.opacity = 0.95;
};
// ---------- done! ----------
const JOBD = { L: [], card: null, at: '' };
// (some rewards were written down with coins in them; what was really paid stands beside it)
const jobGift = g => (g || '').replace(/^\d+ (gold )?coins?(,? and |, )?/i, '').replace(/,? and \d+ coins?$/i, '');
const jobHtml = J => {
  const w = J.say ? (J.plain ? J.say : (J.who ? J.who + (J.isl ? ' on ' + J.isl : '') + ': ' : '') + '“' + J.say.replace(/^[“"]|[”"]$/g, '') + '”') : '';
  return (
    '<b>✓ Done: ' + J.title + '</b>' + w +
    '<div class="dl">' + (J.pay ? '<span class="p">+' + J.pay + ' coins</span>' : '') + (jobGift(J.gift) ? '<span class="p gf">+ ' + jobGift(J.gift) + '</span>' : '') + '</div>' +
    (J.next ? '<span class="nx">' + J.next + '</span>' : '')
  );
};
function jobShow(cls, html, secs) {
  if (HBR.e || HBT.opening) {
    JOBD.card = { cls, html };
    JOBD.at = '';
  } else JOBD.L.push([cls, html, secs]);
}
const jobDone = J => jobShow('win', jobHtml(J), 8);
const jobStep = q => jobShow('find', '<b>✓ Step ' + q.i + ' of ' + q.steps.length + ' done</b>Next: ' + q.steps[q.i].text.replace(/^./, c => c.toLowerCase()) + '.', 6);
SEA_TICKS.push(() => {
  // (it waits for a fight, a scene or another card: this one must be read)
  if (!JOBD.L.length || EVUI.t > 0 || ENC.cur || CUT.on || HBR.e || SPG.on || storyMoment()) return;
  evShow(...JOBD.L.shift());
  if (typeof chime === 'function') chime([72, 76, 79, 84], 0.11, 0.08);
});
// ---------- the harbour's menu ----------
//  Always the same, in the same place, in every harbour:
//    (gold, only when there is something)   what waits for YOU here: a step of your job, goods they need and you have, a chest, a guardian
//    The market · Jobs · Your boat
//    Around the harbour                     everything else, on a page of its own (hbAround)
//  An island with no market and no jobs shows what there is, without that page.
function hbTidy(e, box, rows) {
  const list = box.querySelector('.hbList'),
    mine = [],
    main = [],
    more = [];
  let act = null;
  for (const { b, order } of rows) {
    const t = b.textContent,
      gold = b.classList.contains('gold');
    if (order === 22 && gold && !act) act = b; // (the race, the guardian: the story itself)
    else if (order === 40 || (order === 22 && b.disabled && !/notice/i.test(t))) b.remove(); // (the mapmaker, and what a race still wants: the gold frame says it)
    else if (order === 14 || (!b.disabled && ([10, 12, 13].includes(order) || (order === 25 && /passage/i.test(t))))) mine.push(b);
    else if (order === 13 && !(e.lab && e.lab.market)) main.push([-1, b]); // (what they are short of: with a market, the market says it)
    else if (order === 20 || order === 25 || order === 60) main.push([{ 20: 0, 25: 1, 60: 2 }[order], b]);
    else more.push(b);
  }
  main.sort((a, b) => a[0] - b[0]);
  for (const b of mine) b.classList.add('gold');
  for (const [, b] of main) b.classList.remove('gold');
  list.append(...mine, ...main.map(q => q[1]));
  // (the finished job stays on top until you leave)
  if (JOBD.card) {
    if (!JOBD.at) JOBD.at = e.o.name;
    if (JOBD.at !== e.o.name) JOBD.card = null;
    else {
      const d = document.createElement('div');
      d.className = 'hbDone ' + JOBD.card.cls;
      d.innerHTML = JOBD.card.html;
      list.before(d);
    }
  }
  let S = null;
  try {
    S = NXT.S = nextStep();
  } catch (err) {
    console.error(err);
  }
  if (S || act) {
    const d = document.createElement('div'),
      far = S && S.at !== e.o.name && isFinite(S.x);
    d.className = 'hbNext';
    // (somewhere else: one line, where. Right here: how)
    d.innerHTML = S ? '<small>Next</small><b>' + S.t + '</b><p>' + (far ? (S.at ? S.at + ', ' : '') + fmtM(Math.hypot(S.x - B.x, S.z - B.z)) + ' ' + dirWord(S.x, S.z) : S.s) + '</p>' : '<small>Next</small>';
    if (act) d.append(act);
    list.before(d);
  }
  if (!more.length) return;
  if (!main.length || more.length === 1) return void list.append(...more);
  const names = more.map(b => b.querySelector('.ht b').firstChild.textContent.trim().replace(/^(The|Ask the) /, '').replace(/^./, c => c.toLowerCase())),
    m = hbRow('&#8962;', 'Around the harbour', names.slice(0, 3).join(', ') + (names.length > 3 ? ' …' : ''), () => {
      // (a page behind the harbour: the button at the foot goes back)
      box.innerHTML = '<h3>Around the harbour</h3>';
      const f = document.createElement('div');
      f.className = 'hbList hbRest';
      f.append(...more);
      box.append(f);
    });
  m.classList.add('hbMore');
  if (more.some(b => !b.disabled && /new/.test((b.querySelector('.badge') || {}).textContent))) hbBadge(m, 'new');
  list.append(m);
}
{
  const _c = castOff;
  castOff = function () {
    JOBD.card = null;
    NXT.show = 16;
    return _c.apply(this, arguments);
  };
}
LOGBOOK_SECTIONS.push({
  tab: 'story',
  first: true,
  draw: box => {
    const S = nextStep();
    if (!S) return;
    const d = document.createElement('div');
    d.className = 'hbNext';
    d.innerHTML = '<small>What to do next</small><b>' + S.t + '</b><p>' + S.s + '</p>';
    box.querySelector('.tabs').after(d); // (above the title it pushed the tabs down, on this page only)
  }
});
{
  const st = document.createElement('style');
  st.textContent =
    '#pnlB .hbNext{margin:8px 0 10px;padding:7px 12px 8px;border:2px solid #b8892c;border-radius:10px;background:#fff3d2;color:#3b2c1e}' +
    '#pnlB .hbNext>small{display:block;font:400 13.5px/1.2 var(--fsc,Georgia);letter-spacing:.05em;color:#8a6420}' +
    '#pnlB .hbNext>b{display:block;font:400 19px/1.25 var(--fsc,Georgia);color:var(--red,#9a2e1f);margin:2px 0}' +
    '#pnlB .hbNext p{margin:0;font:15px/1.3 var(--fe,Georgia)}#pnlB .hbNext p i{color:#6b5434}#pnlB .hbNext button.hb{margin-top:9px}' +
    '#pnlB .hbDone{margin:10px 0;padding:9px 13px 10px;border:1.5px solid #3f8a4c;border-left-width:6px;border-radius:8px;background:#f1f3da;color:#2f2318;font:15.5px/1.4 var(--fe,Georgia);animation:cardIn .25s ease-out}' +
    '#pnlB .hbDone.find{border-color:#b8892c}#pnlB .hbDone>b{display:block;font:400 17px/1.25 var(--fsc,Georgia);color:#2f6a3a}#pnlB .hbDone.find>b{color:#8a6420}' +
    '#pnlB .hbDone .dl span{margin-right:12px;color:#2f6a3a;font-weight:700}.nx{display:block;margin-top:3px;font-style:italic}' +
    'html body #evCard .dl span.gf{white-space:normal}#pnlB .hbMain h3{margin-bottom:0}#pnlB .hbMain .sub{margin:5px 0 0}' +
    'html body #markPin.soft .a{color:var(--gold)}html body #markPin.soft .t{color:#6b4a12;border-color:#b8892c}';
  document.head.append(st);
}
