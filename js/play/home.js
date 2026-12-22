// =====================================================================
//  HOME: your room above the harbour in Zoutmond. Buy things for it, and it fills up on its own with what you
//  earn out there: the biggest fish on the wall, cups for races won, pages of the logbook completed, your pictures.
//  It is a picture drawn in SVG (see homeSVG), opened from the logbook's Home tab.
//  To add furniture: one line in FURNITURE, and a few SVG shapes in homeSVG keyed on its id.
// =====================================================================
saveDefaults({ home: { have: [] } });
const FURNITURE = [
  ['rug', 'A woven rug', 40],
  ['lamp', 'An oil lamp', 35],
  ['plant', 'A potted plant', 25],
  ['shelf', 'A bookshelf', 80],
  ['chart', 'A framed chart', 60],
  ['scope', 'A brass telescope', 120],
  ['bottle', 'A ship in a bottle', 150],
  ['chair', 'A reading chair', 90],
  ['clock', 'A ship’s clock', 110],
  ['bed', 'A proper bed', 140]
];
function homeSVG() {
  const H = LOG.home.have,
    has = k => H.includes(k),
    F = LOG.fishing.best || {},
    bigF = Object.keys(F).sort((a, b) => (BASEP[b] || 0) - (BASEP[a] || 0))[0],
    cups = Math.min(5, LOG.wins || 0),
    sets = Object.keys(LOG.sets || {}).length,
    P = Object.values(LOG.photos || {})
      .filter(p => p.img)
      .slice(0, 4),
    night = DARK > 0.5;
  let s = '<svg viewBox="0 0 360 240" width="100%" style="display:block;border-radius:6px">';
  // the room: plank walls, a window onto the harbour, the floor
  s += '<rect width="360" height="240" fill="#c79a66"/>';
  for (let i = 0; i < 12; i++)
    s +=
      '<rect x="' +
      i * 30 +
      '" y="0" width="29" height="170" fill="' +
      (i % 2 ? '#bf9260' : '#c99d69') +
      '"/>';
  s += '<rect y="170" width="360" height="70" fill="#8a6440"/>';
  for (let i = 0; i < 6; i++) s += '<rect y="' + (172 + i * 12) + '" width="360" height="1" fill="#6f4f32"/>';
  s +=
    '<rect x="140" y="26" width="84" height="70" fill="' +
    (night ? '#1e2a44' : '#9fd0e6') +
    '" stroke="#5a3a24" stroke-width="5"/>' +
    (night
      ? '<circle cx="200" cy="44" r="7" fill="#f4efd8"/>'
      : '<path d="M144 80 Q180 70 220 80 L220 92 L144 92Z" fill="#3f7fa0"/><path d="M160 80 l10 -14 l4 14Z" fill="#f6eedb"/>') +
    '<rect x="180" y="26" width="4" height="70" fill="#5a3a24"/><rect x="140" y="59" width="84" height="4" fill="#5a3a24"/>';
  if (has('rug'))
    s +=
      '<ellipse cx="180" cy="206" rx="110" ry="22" fill="#b5412f"/><ellipse cx="180" cy="206" rx="92" ry="16" fill="#e3c25a"/><ellipse cx="180" cy="206" rx="70" ry="11" fill="#3f6f8a"/>';
  if (has('bed'))
    s +=
      '<rect x="250" y="150" width="100" height="40" rx="6" fill="#6b4a34"/><rect x="254" y="140" width="92" height="22" rx="8" fill="#f1e8d4"/><rect x="300" y="140" width="46" height="22" rx="8" fill="#3f8a8a"/><rect x="330" y="120" width="16" height="70" fill="#5a3a24"/>';
  if (has('shelf')) {
    s += '<rect x="20" y="60" width="80" height="110" fill="#6b4a34"/>';
    for (let r = 0; r < 3; r++) {
      s += '<rect x="24" y="' + (70 + r * 34) + '" width="72" height="3" fill="#4a3020"/>';
      for (let b = 0; b < 6; b++)
        s +=
          '<rect x="' +
          (27 + b * 11) +
          '" y="' +
          (46 + r * 34 + (b % 2) * 3) +
          '" width="9" height="' +
          (24 - (b % 2) * 3) +
          '" fill="' +
          ['#b5412f', '#3f6f8a', '#e3c25a', '#5f7f5a', '#7a4a6a', '#c9785a'][(b + r) % 6] +
          '"/>';
    }
  }
  if (has('chair'))
    s +=
      '<rect x="96" y="150" width="40" height="34" rx="8" fill="#5f7f5a"/><rect x="96" y="128" width="12" height="40" rx="5" fill="#4f6f4a"/>';
  if (has('lamp'))
    s +=
      '<rect x="122" y="140" width="4" height="12" fill="#5a3a24"/><path d="M116 140 L132 140 L128 126 L120 126Z" fill="' +
      (night ? '#ffe39a' : '#e8d8a0') +
      '"/>' +
      (night ? '<circle cx="124" cy="133" r="26" fill="#ffe39a" opacity=".22"/>' : '');
  if (has('plant'))
    s +=
      '<rect x="226" y="160" width="20" height="18" fill="#b5523a"/><circle cx="230" cy="152" r="9" fill="#5f8a4a"/><circle cx="242" cy="148" r="10" fill="#6f9a5a"/><circle cx="236" cy="140" r="8" fill="#5f8a4a"/>';
  if (has('chart'))
    s +=
      '<rect x="236" y="34" width="70" height="50" fill="#e8d6b0" stroke="#5a3a24" stroke-width="4"/><path d="M246 70 q10 -20 22 -6 q10 -18 26 -4" stroke="#7a5a3a" fill="none" stroke-width="2"/><circle cx="270" cy="56" r="5" fill="none" stroke="#b5412f" stroke-width="2"/>';
  if (has('clock'))
    s +=
      '<circle cx="118" cy="40" r="14" fill="#d9a640" stroke="#7a5a2a" stroke-width="3"/><path d="M118 40 L118 31 M118 40 L125 43" stroke="#2a2226" stroke-width="2"/>';
  if (has('scope'))
    s +=
      '<path d="M210 168 L222 120 M222 120 L234 168 M222 120 L222 168" stroke="#5a3a24" stroke-width="3"/><rect x="206" y="104" width="40" height="8" rx="3" fill="#d9a640" transform="rotate(-25 226 108)"/>';
  if (has('bottle'))
    s +=
      '<ellipse cx="60" cy="182" rx="22" ry="9" fill="#bfe0d8" opacity=".8"/><path d="M46 182 L74 182 L68 176 L52 176Z" fill="#6b4a34"/><path d="M60 176 L60 166 L68 174Z" fill="#f6eedb"/>';
  // what you earned: the biggest fish on a plaque, race cups, logbook medals, your pictures pinned up
  if (bigF)
    s +=
      '<rect x="236" y="96" width="70" height="26" rx="4" fill="#6b4a34"/><path d="M246 109 q20 -12 40 0 q-20 12 -40 0Z M286 109 l10 -7 l0 14Z" fill="' +
      (bigF === 'golden bream' ? '#e3b840' : '#8fa6b4') +
      '"/><text x="271" y="130" font-size="7" text-anchor="middle" fill="#3a2a18">' +
      bigF +
      ' ' +
      (F[bigF] || '') +
      ' kg</text>';
  for (let i = 0; i < cups; i++)
    s +=
      '<path d="M' +
      (30 + i * 16) +
      ' 30 h12 v6 q0 8 -6 8 q-6 0 -6 -8z M' +
      (35 + i * 16) +
      ' 44 h2 v6 h-2z M' +
      (31 + i * 16) +
      ' 50 h10 v3 h-10z" fill="#e3b840"/>';
  for (let i = 0; i < Math.min(6, sets); i++)
    s +=
      '<circle cx="' +
      (150 + i * 14) +
      '" cy="112" r="5" fill="#b5412f"/><circle cx="' +
      (150 + i * 14) +
      '" cy="112" r="2.5" fill="#e3b840"/>';
  P.forEach((p, i) => {
    s +=
      '<g transform="rotate(' +
      (i % 2 ? 4 : -3) +
      ' ' +
      (30 + i * 44) +
      ' 210)"><rect x="' +
      (12 + i * 44) +
      '" y="196" width="40" height="32" fill="#fbfaf6"/><image href="' +
      p.img +
      '" x="' +
      (15 + i * 44) +
      '" y="199" width="34" height="25" preserveAspectRatio="xMidYMid slice"/></g>';
  });
  if (!H.length && !bigF && !cups)
    s +=
      '<text x="180" y="150" font-size="11" text-anchor="middle" fill="#3a2a18" font-style="italic">An empty room above the harbour. It is yours.</text>';
  return s + '</svg>';
}
function homePanel(box) {
  const d = document.createElement('div');
  d.innerHTML = homeSVG();
  box.append(d);
  const h = document.createElement('div');
  h.className = 'th';
  h.textContent = 'For the room · sent up from the Zoutmond market';
  box.append(h);
  for (const [id, name, price] of FURNITURE) {
    if (LOG.home.have.includes(id)) continue;
    const r = document.createElement('div');
    r.className = 'tr';
    r.innerHTML = '<span>' + name + '</span><i>' + price + 'c</i>';
    const b = document.createElement('button');
    b.textContent = 'Buy';
    b.disabled = LOG.coins < price;
    b.onclick = () => {
      coins(-price);
      LOG.home.have.push(id);
      saveLog();
      ping(700);
      openLogbook('home');
    };
    r.append(b);
    box.append(r);
  }
  const p = document.createElement('p');
  p.className = 'sub';
  p.textContent =
    'The room fills on its own too: your biggest fish, cups for races won, a medal for every full logbook page, your pictures.';
  box.append(p);
}
// the logbook gets a Home tab
LOGBOOK_TABS.push({ id: 'home', name: 'Home', draw: box => homePanel(box) });
GOALS.splice(6, 0, [
  'home1',
  'Buy something for your room',
  'Your room above the harbour: logbook, Home tab.',
  () => LOG.home.have.length > 0,
  15
]);
