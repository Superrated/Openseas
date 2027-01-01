// =====================================================================
//  ONE JOB BOARD: the harbour master's list, the island's job, the bounty board and cargo runs used to
//  be four separate things that all meant "go there, bring that". Now every harbour has one board:
//   Your jobs       what you carry or have promised, with hand-in buttons where they can be handed in
//   Here            this island's job (the harbour master), its bounties, a cargo run
//  One job is pinned at the bottom of the screen: a cargo run first (it has a clock), then the
//  island job you took, then the next goal on the list.
//  Badges: "new" on the harbour card where something is waiting, and a gold star on the Dock button.
// =====================================================================
const JOBS = { board: false };
const jobDay = () => (LOG.food && LOG.food.day) || 0;
saveDefaults({ jobsSeen: {} });
// the bounty board now only shows on the job board (not in the market)
{
  const _bp = bountyPanel;
  bountyPanel = function () {
    if (!JOBS.board) return;
    return _bp.apply(this, arguments);
  };
}
// what is waiting on this island (for badges)
// one cargo at a time: one day against the clock, the next with a rule of its own
const cargoToday = e => { const odd = !!(((LOG.food && LOG.food.day) | 0) % 2); return cargoOffer(e, odd) || cargoOffer(e, !odd); };
function hbNews(e) {
  const L = e && e.lab && !e.lab.fail ? e.lab : null;
  if (!L) return { jobs: 0, search: false, map: false };
  let jobs = 0;
  const seen = LOG.jobsSeen[e.o.name] === jobDay();
  // (every job that hangs there counts as one: "3 waiting for you" used to be three kinds of them)
  if (L.quest && !LOG.qdone.includes(e.o.name) && !LOG.q && !seen) jobs++;
  if (L.market && !seen) {
    try {
      jobs += bountyPick(e).filter(q => !(LOG.bounty.taken || {})[q.id]).length;
      if (!LOG.cargo && cargoToday(e)) jobs++;
    } catch (err) {}
  }
  if (LOG.bounty.list.some(q => q.isl === e.o.name && bountyHave(q) >= q.n)) jobs++; // something ready to hand in
  if (LOG.cargo && LOG.cargo.to === e.o.name) jobs++;
  if (LOG.q) {
    const st = LOG.q.steps[LOG.q.i];
    if (st && (st.isl === e.o.name || (st.x !== undefined && islandAt(st.x, st.z) === e))) jobs++;
  }
  const F = foundOf(e),
    search = L.finds !== false && !F[0] && !HBR.searched[e.o.name];
  let map = false;
  if (e.o.main && LOG.open < SEA_ORDER.length) {
    const cur = SEA_ORDER[LOG.open - 1];
    map = e.o.reg === cur && typeof seaNeed === 'function' && seaNeed(cur) === 0 && !(typeof seaBossNote === 'function' && seaBossNote(cur));
  }
  return { jobs, search, map };
}
// ---------- what you have promised: one list, for the board and for the logbook ----------
//  [text, pay, button, what the button does, stay] (e: the harbour whose board it is, or nothing in the logbook)
function myJobs(e) {
  const L = [],
    C = LOG.cargo;
  if (C) {
    const left = Math.round(cargoLeft());
    L.push([
      C.n + ' ' + cargoNoun(C.kind) + ' to ' + C.to + (C.rule ? '' : ' · ' + (left >= 0 ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + ' left' : 'late')),
      cargoPays(C) + 'c',
      e && e.lab && e.lab.market ? 'Drop' : null,
      () => cargoDrop()
    ]);
  }
  if (LOG.q) {
    const st = LOG.q.steps[LOG.q.i],
      own = e && e.o.name === LOG.q.isl;
    L.push([
      '<b>' + LOG.q.title + '</b> · ' + LOG.q.isl + '<br><span class="sub">' + (st ? st.text : '') + '</span>',
      LOG.q.reward + 'c',
      own ? 'Read' : null,
      () => openQuest(e),
      true
    ]);
  }
  for (const q of LOG.bounty.list)
    if (!e || q.isl !== e.o.name)
      L.push(['<b>' + bountyWho(q).name + '</b> · ' + q.isl + '<br>' + bountyText(q) + ' · you have ' + bountyHave(q), bountyPays(q) + 'c', null, null]);
  return L;
}
// ---------- the board ----------
function openJobs(e) {
  const L = e.lab && !e.lab.fail ? e.lab : null,
    box = $('pnlB');
  box.innerHTML = '';
  LOG.jobsSeen[e.o.name] = jobDay();
  saveLogSoon();
  const h = document.createElement('div');
  h.innerHTML = '<h3>Jobs on ' + e.o.name + '</h3>';
  box.append(h);
  const head = t => {
    const d = document.createElement('div');
    d.className = 'th';
    d.textContent = t;
    box.append(d);
  };
  // (stay: the button opens a page of its own, so the board is not drawn again over it)
  const row = (txt, pay, btn, fn, dis, stay) => {
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + txt + '</span><i>' + (pay || '') + '</i>';
    if (btn) {
      const b = document.createElement('button');
      b.textContent = btn;
      b.disabled = !!dis;
      b.onclick = () => {
        fn();
        if (!stay) openJobs(e);
      };
      r.append(b);
    }
    box.append(r);
  };
  const mine = myJobs(e);
  if (mine.length) {
    head('Your jobs');
    for (const [txt, pay, btn, fn, stay] of mine) row(txt, pay, btn, fn, false, stay);
  }
  // here: the island's own job first, then everybody else who needs something (it was a list of its own, under "The harbourmaster", who hardly ever asked)
  const lives = hmLives(L), // (nobody lives on a wild island)
    own = L && L.quest && !(LOG.q && LOG.q.isl === e.o.name),
    asks = L && L.market && (unl('bounty') || LOG.bounty.list.length);
  if (own || asks) head(lives ? 'People who need something' : 'A job here');
  if (own) {
    const done = LOG.qdone.includes(e.o.name),
      q = LOG.qlog[e.o.name];
    if (done) row('<b>✓ Done' + (q ? ': ' + q.t : '') + '</b><br><span class="sub">' + (q ? '+' + q.c + ' coins' + (jobGift(q.g) ? ' and ' + jobGift(q.g) : '') : 'You helped here. They have not forgotten.') + '</span>');
    else
      row(
        '<b>' + L.quest.giver + '</b><br>' + L.quest.title + (LOG.q ? '<br><span class="sub">first finish “' + LOG.q.title + '”</span>' : ''),
        questPay(e) + 'c',
        LOG.q ? null : 'Read',
        () => openQuest(e),
        false,
        true
      );
  }
  if (L && L.market) {
    JOBS.board = true;
    try {
      bountyPanel(e, box, () => openJobs(e));
    } finally {
      JOBS.board = false;
    }
    if (!LOG.cargo) {
      const two = [cargoToday(e)].filter(Boolean);
      if (two.length) head('Cargo' + (cargoFull(e.o.reg) ? ' · the warehouses here are filling up' : ''));
      for (const o of two)
        row(
          '<b>' + o.n + ' ' + cargoNoun(o.kind) + ' to ' + o.to + '</b><br><span class="sub">' +
            (o.rule ? o.does : 'be there within ' + Math.floor(o.limit / 60) + ':' + String(o.limit % 60).padStart(2, '0') + (o.perish ? ', or it spoils' : '')) +
            '</span>',
          cargoPays(o) + 'c',
          'Take',
          // (you stay tied up until you cast off, and only then the clock starts: sea/cargo.js. It cast off by itself, also with a hold still to sell)
          () => (cargoTake(o) ? openHarbour(e) : openJobs(e)),
          false,
          true
        );
    }
  }
  // (the three goals that hung here as "the harbourmaster's list" are in the logbook, under Goals: they pay by themselves, wherever you are)
  $('pnl').style.display = 'flex';
}
// ---------- on the harbour card ----------
// on the harbour card: one row for all jobs (the harbour master, bounties, cargo), and a job step that hands goods over
hbAddRows(25, (e, L) => {
  if (!(L && (L.market || L.quest))) return null;
  const N = hbNews(e);
  const jb = hbRow(
    '&#9873;',
    hmLives(L) ? 'Jobs' : 'A job here',
    !hmLives(L) ? L.quest.title : N.jobs ? N.jobs + ' waiting for you' : '',
    () => openJobs(e)
  );
  return N.jobs ? hbBadge(jb, 'new') : jb;
});
hbAddRows(14, e => {
  if (!LOG.q) return null;
  const st = LOG.q.steps[LOG.q.i];
  if (!(st && st.kind === 'deliver' && (st.isl === e.o.name || islandAt(st.x, st.z) === e))) return null;
  const have = LOG.hold[st.good] || 0;
  return hbRow(
    '&#10148;',
    'Hand over ' + st.n + ' ' + st.good,
    have >= st.n ? 'your job: ' + LOG.q.title : 'you have ' + have + ' of ' + st.n,
    () => {
      holdAdd(st.good, -st.n);
      questStepDone();
      openHarbour(e);
    },
    have < st.n
  );
});
// the Dock button: a gold star when something is waiting here
setInterval(() => {
  try {
    const b = $('bShore');
    if (!landing || HBR.e || DOCK.on) return;
    const e = hbIsland();
    if (!e) return;
    const N = hbNews(e),
      any = N.jobs || N.search || N.map;
    const want =
      'Dock · ' + Math.round(landing.d) + ' m' + (any ? ' <span class="dockStar">' + ik('star') + '</span>' : '');
    if (b.innerHTML !== want) b.innerHTML = want;
  } catch (err) {}
}, 400);
// ---------- the pinned job ----------
SEA_TICKS.push(dt => {
  const C = LOG.cargo,
    q = $('qhud');
  $('cargoHud').style.display = 'none';
  if (!C || ENC.cur) return;
  const e = ISL.find(x => x.o.name === C.to);
  if (!e) return;
  const left = cargoLeft(),
    d = Math.hypot(e.o.x - B.x, e.o.z - B.z),
    mm = Math.floor(Math.abs(left) / 60),
    ss = Math.floor(Math.abs(left) % 60);
  q.innerHTML =
    '&#9744; <b>' +
    C.n +
    ' ' +
    cargoNoun(C.kind) +
    '</b> to ' +
    C.to +
    ' · ' +
    (cargoRule() && left > 60 ? _ruleTxt : (left >= 0 ? '' : 'late ') + mm + ':' + String(ss).padStart(2, '0')) +
    ' · ' +
    fmtM(d) +
    ' ' +
    dirWord(e.o.x, e.o.z);
  q.style.opacity = 0.95;
  q.classList.toggle('hurry', left >= 0 && left < 45);
  q.classList.toggle('late', left < 0);
});
