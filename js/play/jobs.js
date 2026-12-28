// =====================================================================
//  ONE JOB BOARD: the harbour master's list, the island's job, the bounty board and cargo runs used to
//  be four separate things that all meant "go there, bring that". Now every harbour has one board:
//   Your jobs       what you carry or have promised, with hand-in buttons where they can be handed in
//   Here            this island's job (the harbour master), its bounties, a cargo run
//   The list        the harbour master's three standing goals, with what they pay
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
function hbNews(e) {
  const L = e && e.lab && !e.lab.fail ? e.lab : null;
  if (!L) return { jobs: 0, search: false, map: false };
  let jobs = 0;
  const seen = LOG.jobsSeen[e.o.name] === jobDay();
  // (every job that hangs there counts as one: "3 waiting for you" used to be three kinds of them)
  if (L.quest && !LOG.qdone.includes(e.o.name) && !LOG.q && !seen) jobs++;
  if (L.market && !seen) {
    try {
      jobs += bountyBoard(e).filter(q => !(LOG.bounty.taken || {})[q.id]).length;
      if (!LOG.cargo) jobs += [cargoOffer(e), cargoOffer(e, true)].filter(Boolean).length;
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
// ---------- the board ----------
function openJobs(e) {
  const L = e.lab && !e.lab.fail ? e.lab : null,
    box = $('pnlB');
  box.innerHTML = '';
  LOG.jobsSeen[e.o.name] = jobDay();
  saveLogSoon();
  box.append(hbBack(e));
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
  // your jobs
  const mine = [];
  if (LOG.cargo) {
    const C = LOG.cargo,
      left = Math.round(cargoLeft());
    mine.push([
      'Cargo: ' +
        C.n +
        ' ' +
        cargoNoun(C.kind) +
        ' to ' +
        C.to +
        ' · ' +
        (left >= 0 ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + ' left' : 'late'),
      cargoPays(C) + 'c',
      L && L.market ? 'Drop' : null,
      () => cargoDrop()
    ]);
  }
  if (LOG.q) {
    const st = LOG.q.steps[LOG.q.i];
    mine.push(['Job for ' + LOG.q.isl + ': ' + (st ? st.text : LOG.q.title), '', null, null]);
  }
  for (const q of LOG.bounty.list)
    if (q.isl !== e.o.name)
      mine.push([
        'For ' + bountyWho(q).name + ' on ' + q.isl + ': ' + bountyText(q) + ' · you have ' + bountyHave(q),
        bountyPays(q) + 'c',
        null,
        null
      ]);
  if (mine.length) {
    head('Your jobs');
    for (const m of mine) row(...m);
  }
  // here
  if (L && L.quest) {
    const done = LOG.qdone.includes(e.o.name),
      busy = LOG.q && LOG.q.isl !== e.o.name,
      here = LOG.q && LOG.q.isl === e.o.name;
    const lives = hmLives(L); // (nobody lives on a wild island: no harbourmaster, and no list of his)
    head(lives ? 'The harbourmaster' : 'A job here');
    row(
      done
        ? (q => '<b>✓ Done' + (q ? ': ' + q.t : '') + '</b><br><span class="sub">' + (q ? '+' + q.c + ' coins' + (jobGift(q.g) ? ' and ' + jobGift(q.g) : '') : 'You helped here. They have not forgotten.') + '</span>')(LOG.qlog[e.o.name])
        : here
          ? 'Your job here: ' + LOG.q.title
          : busy
            ? 'There is a job, but you are busy with one for ' + LOG.q.isl + '.'
            : (lives ? 'Has a job: ' : '') + L.quest.title,
      '',
      done ? null : 'Read',
      () => {
        openQuest(e);
        $('pnlB').prepend(hbBack(e));
      },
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
      const two = [cargoOffer(e), cargoOffer(e, true)].filter(Boolean);
      if (two.length) head('Cargo runs · ' + (cargoFull(e.o.reg) ? 'the warehouses here are filling up' : 'one at a time'));
      for (const o of two) {
        row(
          o.n +
            ' ' +
            cargoNoun(o.kind) +
            ' to ' +
            o.to +
            (o.rule
              ? '<br><span class="sub">' + o.does + '</span>'
              : ' · ' + Math.floor(o.limit / 60) + ':' + String(o.limit % 60).padStart(2, '0') + (o.perish ? ' · spoils if late' : '')),
          cargoPays(o) + 'c',
          'Take',
          () => {
            if (cargoTake(o)) {
              $('pnl').style.display = 'none';
              castOff();
            }
          }
        );
      }
    }
  }
  // the harbour master's standing list
  const G = hmLives(L) ? goalsActive() : [];
  if (G.length) {
    head('The harbourmaster’s list');
    for (const g of G) row('<b>' + g[1] + '</b><br><span class="sub">' + g[2] + '</span>', g[4] + 'c');
  }
  $('pnl').style.display = 'flex';
}
// ---------- on the harbour card ----------
// on the harbour card: one row for all jobs (the harbour master, bounties, cargo), and a job step that hands goods over
hbAddRows(25, (e, L) => {
  if (!(L && (L.market || L.quest))) return null;
  const N = hbNews(e);
  const jb = hbRow(
    '&#9873;',
    hmLives(L) ? 'Jobs board' : 'A job here',
    !hmLives(L) ? L.quest.title : N.jobs ? N.jobs + ' waiting for you' : 'the harbourmaster’s list' + (L.market ? (unl('bounty') ? ', bounties' : '') + ', cargo' : ''),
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
