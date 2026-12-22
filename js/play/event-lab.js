// =====================================================================
//  THE EVENT LAB (Developer buttons on → DEV → Event Lab): try any event, anywhere, and tune the balance
//   - Where & when: jump to any sea, day or night, calm or storm. "All seas open" for testing.
//   - Start: every encounter, sea event, sighting, the weather, the ships, the places, the regatta.
//   - Balance: sliders for the numbers that matter (BAL in core/tuning.js). Kept on this phone.
//     "Copy settings" gives you the numbers to send me, to make them the game's own.
//   - Log: every event's result (coins, hull, hold, how long), with an average per kind.
// =====================================================================
const EVL = { log: [], open0: null };
function labLog(title, win, dc, dh, dk, dm, secs) {
  EVL.log.unshift({
    title,
    win,
    dc,
    dh: Math.round(dh),
    dk,
    dm,
    secs: Math.round(secs),
    sea: typeof seaAt === 'function' ? seaAt(B.x, B.z) : ''
  });
  if (EVL.log.length > 80) EVL.log.pop();
  if ($('labP') && $('labP').style.display === 'block') labDraw();
}
// all coins you earn / pay, through the balance sliders
{
  const _c = coins;
  coins = function (n, why) {
    if (typeof n === 'number' && n) n = Math.round(n * (n > 0 ? BAL.income : BAL.costs));
    return _c.call(this, n, why);
  };
}
// ---------- moving about ----------
function labTo(x, z, h) {
  if (typeof HBR !== 'undefined' && HBR.e) typeof plLeave === 'function' && PL.cur ? plLeave() : castOff();
  if (typeof ENC !== 'undefined' && ENC.cur) encEnd(null);
  if (typeof SEV !== 'undefined' && SEV.cur) sevClear();
  // never onto land: step out until there's water
  for (let r = 0; r < 400 && groundH(x, z) > -4; r += 10) x += 10;
  B.x = x;
  B.z = z;
  B.speed = 0;
  if (h !== undefined) B.h = h;
  if (B.anchor) toggleAnchor();
}
function labSea(reg) {
  // open water that is really in that sea: round its landmark, else round its islands
  const W = typeof WON !== 'undefined' && WON.list.find(w => w.reg === reg);
  const C = (W ? [{ x: W.x, z: W.z, r: 0 }] : []).concat(
    ISL.filter(q => q.o.reg === reg && q.o.land !== false).map(e => ({ x: e.o.x, z: e.o.z, r: e.o.r }))
  );
  for (const c of C)
    for (const d of [400, 700, 1000])
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU,
          x = c.x + Math.cos(a) * (c.r + d),
          z = c.z + Math.sin(a) * (c.r + d);
        if (seaAt(x, z) === reg && groundH(x, z) < -8) return labTo(x, z);
      }
  hint('no open water found in that sea');
}
// before starting something: end whatever is going on
function labClear() {
  if (typeof ENC !== 'undefined' && ENC.cur) encEnd(null);
  if (typeof SEV !== 'undefined' && SEV.cur) sevClear();
  if (typeof seaChoiceClose === 'function') seaChoiceClose();
}
const labNearest = (L, f) =>
  L.slice().sort(
    (a, b) => Math.hypot(f(a)[0] - B.x, f(a)[1] - B.z) - Math.hypot(f(b)[0] - B.x, f(b)[1] - B.z)
  )[0];
// ---------- forcing things to happen ----------
function labSight(kind) {
  if (typeof SIGHT === 'undefined') return;
  const k0 = SIGHT.kinds;
  SIGHT.kinds = [kind];
  SIGHT.cur = null;
  SIGHT.cd = -1;
  setTimeout(() => (SIGHT.kinds = k0), 1500);
}
function labSquall() {
  const wx = Math.sin(WX.loc.wf),
    wz = Math.cos(WX.loc.wf);
  Object.assign(SQ, {
    on: true,
    dx: wx,
    dz: wz,
    x: B.x - wx * 700,
    z: B.z - wz * 700,
    w: 70,
    shift: 0.4,
    warned: false,
    cd: 300
  });
}
function labStorm(spout) {
  if (spout && D.wx.wild < 0.35) D.wx.wild = 0.6;
  spawnCell('low', B.x + Math.sin(B.h) * 200, B.z + Math.cos(B.h) * 200, 1);
}
function labShip(k) {
  const reg = seaAt(B.x, B.z),
    R = trfRoutes(reg);
  if (k === 'fleet') {
    TRF.ships.filter(s => s.k === 'fleet').forEach(trfGone);
    const S = {
      k,
      x: 0,
      z: 0,
      cx: B.x - Math.sin(B.h) * 260,
      cz: B.z - Math.cos(B.h) * 260,
      boats: [],
      life: 360,
      t: 0
    };
    for (let i = 0; i < 3; i++)
      S.boats.push({
        m: trfShip(['#2f5a7a', '#8a3a2a', '#5a6a3a'][i], [0xe8dcc0, 0xd8a050, 0xc0d8e0][i], 0.75),
        a: (i / 3) * TAU
      });
    TRF.ships.push(S);
    return;
  }
  if (!R.length) return hint('no shipping routes in this sea');
  const r = labNearest(R, q => [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2]);
  TRF.ships.filter(s => s.k === k).forEach(trfGone);
  const S = {
    k,
    r,
    fwd: true,
    s: 0.3,
    t: 30,
    life: 900,
    sp: k === 'patrol' ? 6 : k === 'smuggler' ? 5.5 : 4.2
  };
  S.m = trfShip(
    k === 'patrol' ? '#e9eef0' : k === 'smuggler' ? '#1c1c20' : '#6a3a24',
    k === 'patrol' ? 0x2f5f8a : k === 'smuggler' ? 0x2a2a30 : 0xe9dcc0,
    k === 'convoy' ? 1.5 : 1.1
  );
  if (k === 'convoy') S.m2 = trfShip('#5a3a28', 0xe0d0b0, 1.4);
  trfPos(S);
  TRF.ships.push(S);
  // put yourself 250 m off its beam
  labTo(S.x + Math.cos(S.h) * 250, S.z - Math.sin(S.h) * 250, S.h);
  if (k === 'convoy') {
    const rr = Math.random;
    Math.random = () => 0.1;
    try {
      trfConvoy(S, 0.05);
    } finally {
      Math.random = rr;
    }
  }
  if (k === 'smuggler') WX.tod = 0.92;
}
function labPlace(kind) {
  if (kind === 'lh') {
    const P = labNearest(
      PL.list.filter(p => p.kind === 'lh'),
      p => [p.x, p.z]
    );
    if (P) labTo(P.x + 140, P.z, Math.atan2(140, 0));
  } else if (kind === 'fm') {
    fmPlace();
    if (LOG.fm) labTo(LOG.fm.x + 160, LOG.fm.z);
  } else if (kind === 'wonder') {
    const W = labNearest(WON.list, w => [w.x, w.z]);
    if (W) labTo(W.x + 300, W.z);
  } else if (kind === 'stream') {
    const S = labNearest(RT.streams, s => [s.x0, s.z0]);
    if (S) labTo(S.pts[1].x, S.pts[1].z, Math.atan2(-S.ux, -S.uz));
  } else if (kind === 'kelp') {
    const K = labNearest(RT.kelp, k => [k.x, k.z]);
    if (K) labTo(K.x + K.r + 120, K.z);
  }
}
function labRegatta() {
  for (const e of ISL.filter(q => q.o.reg === 'king' && !q.o.main)) LOG.visited[e.o.name] = 1;
  const z = ISL.find(q => q.o.name === 'Zoutmond');
  if (!z) return;
  labTo(z.o.x + z.o.r + 260, z.o.z);
  setTimeout(() => typeof regOffer === 'function' && regOffer(), 400);
}
// ---------- the panel ----------
const LAB_BAL = [
  ['income', 'Coins earned ×', 0.3, 3, 0.05],
  ['costs', 'Coins paid ×', 0.3, 3, 0.05],
  ['sevEvery', 'Time between sea events ×', 0.2, 3, 0.05],
  ['pirSpeed', 'Pirate speed ×', 0.7, 1.3, 0.01],
  ['pirTime', 'Pirates chase for ×', 0.5, 2, 0.05],
  ['pirReward', 'Reward for escaping ×', 0, 3, 0.1],
  ['board', 'Boarded: share of purse taken', 0, 0.5, 0.01],
  ['krakenHits', 'Kraken hits before its toll', 1, 6, 1],
  ['cargo', 'Drifting cargo value ×', 0.3, 3, 0.05],
  ['dive', 'Wreck dive: chance it goes well', 0, 1, 0.05],
  ['bump', 'Hull wear from bumps ×', 0, 3, 0.05],
  ['stream', 'Stream strength ×', 0, 2.5, 0.05],
  ['convoy', 'Coins for saving a convoy', 0, 150, 5]
];
function labPanel() {
  let p = $('labP');
  if (!p) {
    p = document.createElement('div');
    p.id = 'labP';
    document.body.append(p);
    const st = document.createElement('style');
    st.textContent =
      '#labP{position:fixed;inset:4% 3% auto 3%;max-height:90%;overflow:auto;z-index:60;background:rgba(250,244,230,.97);color:#2b2118;border-radius:10px;padding:10px 12px 16px;font:13px/1.35 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
      '#labP h3{margin:0 0 2px;font:600 17px Georgia,serif}#labP h4{margin:12px 0 4px;font:600 13px system-ui;text-transform:uppercase;letter-spacing:.06em;color:#6d5a44;border-top:1px solid #d9ccb0;padding-top:8px}' +
      '#labP button{font:12.5px system-ui;margin:3px 4px 0 0;padding:6px 9px;border-radius:6px;border:1px solid #8a7356;background:#fff8ea;color:#2b2118}#labP button.sea{background:#eef3f6}' +
      '#labP .x{position:absolute;right:8px;top:4px;border:0;background:none;font-size:22px}#labP .bal{display:grid;grid-template-columns:1fr 92px 42px;gap:2px 6px;align-items:center}' +
      '#labP .bal input{width:100%}#labP .bal .chg{color:#a3402a;font-weight:600}#labP .lg{font:12px ui-monospace,monospace;white-space:pre-wrap;background:#fffdf6;border:1px solid #e3d8bf;border-radius:6px;padding:6px;max-height:220px;overflow:auto}' +
      '#labP small{color:#6d5a44}';
    document.head.append(st);
  }
  p.style.display = 'block';
  labDraw();
}
function labDraw() {
  const p = $('labP');
  p.innerHTML =
    '<button class="x">×</button><h3>Event Lab</h3><small>Start any event, tune the numbers, read the results. Close this panel to play the event.</small>';
  p.querySelector('.x').onclick = () => (p.style.display = 'none');
  const sec = (title, list, cls) => {
    const h = document.createElement('h4');
    h.textContent = title;
    p.append(h);
    const d = document.createElement('div');
    for (const [lab, fn] of list) {
      const b = document.createElement('button');
      b.textContent = lab;
      if (cls) b.className = cls;
      b.onclick = () => {
        try {
          if (cls !== 'keep') labClear();
          fn();
        } catch (e) {
          hint('lab: ' + e.message);
          console.error(e);
        }
        if (!/^\+|^Fix|^Fill|^All seas|^Day|^Night|^Calm|^Copy|^Reset|^Clear/.test(lab))
          p.style.display = 'none';
        else labDraw();
      };
      d.append(b);
    }
    p.append(d);
  };
  const here = typeof seaAt === 'function' ? seaAt(B.x, B.z) : '';
  sec(
    'Where · you are in ' + (SEA_NAME[here] || here),
    SEA_ORDER.filter(s => s !== 'mael').map(s => [SEA_NAME[s].replace('The ', ''), () => labSea(s)]),
    'sea'
  );
  sec(
    'When and weather',
    [
      ['Day', () => (WX.tod = 0.45)],
      ['Night', () => (WX.tod = 0.92)],
      [
        'Calm',
        () => {
          WX.cells.length = 0;
          SQ.on = false;
        }
      ],
      ['Storm here', () => labStorm(false)],
      ['Waterspout', () => labStorm(true)],
      ['Squall', labSquall],
      ['Great wave', () => typeof dreadWaveStart === 'function' && dreadWaveStart()],
      [
        EVL.open0 === null ? 'All seas open' : 'All seas open: ON (tap to undo)',
        () => {
          if (EVL.open0 === null) {
            EVL.open0 = LOG.open;
            LOG.open = SEA_ORDER.length;
          } else {
            LOG.open = EVL.open0;
            EVL.open0 = null;
          }
        }
      ]
    ],
    'keep'
  );
  sec(
    'Encounters',
    ['pirates', 'cargo', 'whirl', 'kraken', 'bottle'].map(k => [ENC_UI[k][0], () => encStart(k)])
  );
  const per = {
    toll: 'king',
    cauldron: 'witch',
    ferry: 'drown',
    phantom: 'murk',
    erupt: 'ember',
    mirage: 'sleep',
    calve: 'frost',
    spouts: 'mael'
  };
  sec(
    'Sea events',
    Object.keys(SEV_KINDS)
      .filter(k => !per[k])
      .map(k => [
        evTxt(SEV_UI[k] ? SEV_UI[k][0] : k, { T: { o: { name: 'market' } } }),
        () => sevForce(k) || hint('could not start it here (try open water)')
      ])
  );
  sec(
    'Each sea’s own event (jumps there first if needed)',
    Object.keys(per)
      .filter(k => SEV_KINDS[k])
      .map(k => [
        (SEV_UI[k] ? SEV_UI[k][0] : k) + ' · ' + (SEA_NAME[per[k]] || '').replace('The ', ''),
        () => {
          if (seaAt(B.x, B.z) !== per[k]) labSea(per[k]);
          setTimeout(() => sevForce(k) || hint('could not start it here'), 300);
        }
      ])
  );
  sec('Sightings', [
    ['A shoal', () => labSight('shoal')],
    ['A fisher', () => labSight('fisher')]
  ]);
  sec('Ships', [
    ['Convoy under attack', () => labShip('convoy')],
    ['Navy patrol', () => labShip('patrol')],
    ['Smuggler (night)', () => labShip('smuggler')],
    ['Fishing fleet', () => labShip('fleet')]
  ]);
  sec('Places (nearest)', [
    ['Lighthouse', () => labPlace('lh')],
    ['Floating market', () => labPlace('fm')],
    ['Landmark', () => labPlace('wonder')],
    ['Stream', () => labPlace('stream')],
    ['Kelp', () => labPlace('kelp')],
    ['The regatta', labRegatta],
    [
      'The Long Run',
      () => {
        LOG.open = Math.max(LOG.open, 7);
        const E = frEnds();
        if (E) labTo(E[0].o.x + E[0].o.r + 60, E[0].o.z, -Math.PI / 2);
        FR.lastAt = 0;
      }
    ]
  ]);
  sec(
    'Your boat',
    [
      ['+100 coins', () => ((LOG.coins += 100), coinUI())],
      ['Fix hull', () => (LOG.hull = 100)],
      [
        'Fill hold',
        () => {
          for (const g of ['tea', 'lamp oil', 'herring', 'pearl']) holdAdd(g, 1);
        }
      ]
    ],
    'keep'
  );
  // the balance sliders
  const h = document.createElement('h4');
  h.textContent = 'Balance (kept on this phone)';
  p.append(h);
  const g = document.createElement('div');
  g.className = 'bal';
  for (const [k, name, lo, hi, step] of LAB_BAL) {
    const l = document.createElement('span');
    l.textContent = name;
    if (BAL[k] !== BAL0[k]) l.className = 'chg';
    const r = document.createElement('input');
    Object.assign(r, { type: 'range', min: lo, max: hi, step, value: BAL[k] });
    const v = document.createElement('span');
    v.textContent = +(+BAL[k]).toFixed(2);
    r.oninput = () => {
      BAL[k] = +r.value;
      v.textContent = +(+r.value).toFixed(2);
      l.className = BAL[k] !== BAL0[k] ? 'chg' : '';
      balSave();
    };
    g.append(l, r, v);
  }
  p.append(g);
  sec(
    '',
    [
      [
        'Copy settings',
        () => {
          const ch = {};
          for (const k in BAL) if (BAL[k] !== BAL0[k]) ch[k] = BAL[k];
          const t = 'BAL ' + JSON.stringify(ch);
          try {
            navigator.clipboard.writeText(t);
            hint('copied: send it to me to make these the game’s own');
          } catch (e) {
            hint(t);
          }
        }
      ],
      [
        'Reset balance',
        () => {
          Object.assign(BAL, BAL0);
          balSave();
        }
      ]
    ],
    'keep'
  );
  // the log: a line per event, and the average per kind
  const h2 = document.createElement('h4');
  h2.textContent = 'Results (' + EVL.log.length + ')';
  p.append(h2);
  const by = {};
  for (const L of EVL.log) {
    const q = (by[L.title] = by[L.title] || { n: 0, c: 0, h: 0, w: 0, s: 0 });
    q.n++;
    q.c += L.dc;
    q.h += L.dh;
    q.s += L.secs;
    if (L.win === true) q.w++;
  }
  const lg = document.createElement('div');
  lg.className = 'lg';
  const f = (n, u) => (n > 0 ? '+' : '') + n + u;
  lg.textContent = EVL.log.length
    ? Object.entries(by)
        .map(
          ([t, q]) =>
            t +
            ' ×' +
            q.n +
            ': avg ' +
            f(Math.round(q.c / q.n), 'c') +
            ' ' +
            f(Math.round(q.h / q.n), '% hull') +
            ' · won ' +
            q.w +
            '/' +
            q.n +
            ' · ' +
            Math.round(q.s / q.n) +
            's'
        )
        .join('\n') +
      '\n\n' +
      EVL.log
        .map(
          L =>
            (L.win === true ? '✓ ' : L.win === false ? '✗ ' : '· ') +
            L.title +
            ' (' +
            L.sea +
            ') ' +
            f(L.dc, 'c') +
            (L.dh ? ' ' + f(L.dh, '% hull') : '') +
            (L.dk ? ' ' + f(L.dk, ' hold') : '') +
            (L.dm ? ' +map' : '') +
            ' · ' +
            L.secs +
            's'
        )
        .join('\n')
    : 'Nothing yet: start an event, play it out, come back here.';
  p.append(lg);
  sec(
    '',
    [
      [
        'Copy log',
        () => {
          try {
            navigator.clipboard.writeText(lg.textContent);
            hint('log copied');
          } catch (e) {}
        }
      ],
      ['Clear log', () => (EVL.log.length = 0)]
    ],
    'keep'
  );
}
DEV.sections.unshift(['Event Lab', [['Open the Event Lab…', () => labPanel()]]]);
