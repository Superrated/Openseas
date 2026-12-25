// =====================================================================
//  YOUR ROOM above the harbour in Zoutmond. Nothing in it is for sale: it fills with what happened to you.
//   Tap a thing and it says what it is. A few things were always there, and mean something else later
//   (the short bed, the marks on the doorpost). After the end it is Pip's room.
//   It is a picture drawn in SVG, on the logbook's Home tab and behind "Your room" at the harbour.
//   To add a thing: one entry in ROOM (id, when, where to tap, the drawing) and its line in data/lines.txt [room.<id>].
// =====================================================================
saveDefaults({ home: { have: [], seen: 0 } });
// (the room used to have a shop: what somebody paid for furniture goes back in the purse, once)
{
  const P = { rug: 40, lamp: 35, plant: 25, shelf: 80, chart: 60, scope: 120, bottle: 150, chair: 90, clock: 110, bed: 140 };
  LOG.coins += LOG.home.have.reduce((a, k) => a + (P[k] || 0), 0);
  LOG.home.have = [];
}
const RM_DRAW = [[116, 92, -5], [146, 86, 3], [177, 91, -3], [208, 86, 5], [131, 120, 4], [162, 118, -4], [193, 121, 2]];
const RMV = k => LOG.story.vane[k];
const rmAfter = () => (LOG.story.act | 0) >= 1;
const rmCharts = () => Object.keys(LOG.story.chart || {}).length;
const rmBox = (x, y, w, h, f, o) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (o || '') + '/>';
// id, is it there, [x, y, w, h] where to tap, the drawing. In this order from back to front
const ROOM = [
  { id: 'window', on: () => 1, free: 1, at: [22, 22, 82, 76], draw: rmWindow },
  { id: 'post', on: () => 1, free: 1, at: [328, 60, 32, 180], draw: () => {
    let s = rmBox(334, 0, 26, 268, '#6b4830') + rmBox(334, 0, 5, 268, '#7d583c');
    if (!rmAfter()) return s + '<path d="M339 120h16v96h-16z" fill="#efe7da" opacity=".5"/>'; // (somebody has painted over it)
    [[214, '4'], [196, '5'], [181, '6'], [166, '7'], [152, '8']].forEach(([y, t]) => (s += '<path d="M339 ' + y + 'h12" stroke="#2b1c12" stroke-width="1.6"/><text x="352" y="' + (y + 3) + '" font-size="8" fill="#efe2c2">' + t + '</text>'));
    if (LOG.story.end) s += '<path d="M339 86h14" stroke="#c0432f" stroke-width="2.2"/><text x="341" y="81" font-size="8" fill="#efe2c2">28!</text>';
    return s;
  } },
  { id: 'drawings', on: () => Object.keys(LOG.story.draw).length > 0, n: () => Object.keys(LOG.story.draw).length + ' of 7', at: [104, 70, 124, 66], draw: () =>
    SEA_ORDER.filter(s => LOG.story.draw[s] && PIP_ART[s]).map((s, i) => {
      const [x, y, r] = RM_DRAW[SEA_ORDER.indexOf(s)] || RM_DRAW[i];
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><rect x="-14" y="-11" width="29" height="23" fill="#000" opacity=".18"/><rect x="-15" y="-12" width="29" height="23" fill="#fbf6e8"/><g transform="translate(-14 -10.500) scale(.225)" fill="none" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round">' + PIP_ART[s] + '</g><circle cx="0" cy="-11" r="1.600" fill="#c0432f"/></g>';
    }).join('') },
  { id: 'cup', on: () => LOG.vane && LOG.vane.won, at: [236, 34, 30, 34], draw: () => rmBox(232, 64, 92, 5, '#5a3a24') + '<path d="M242 38h18v9q-1 10-9 11q-8-1-9-11z" fill="#d99a3a"/><path d="M242 38h7v19q-6-2-7-10z" fill="#f0bd45"/><path d="M249 57h4v4h-4zM245 60h12v4h-12z" fill="#b8792c"/><path d="M242 41q-6 0-5 6q1 4 6 4M260 41q6 0 5 6q-1 4-6 4" fill="none" stroke="#d99a3a" stroke-width="2"/>' },
  { id: 'letter', on: () => RMV('drown'), at: [268, 38, 28, 28], draw: () => rmBox(232, 64, 92, 5, '#5a3a24') + '<g transform="rotate(-7 282 52)"><path d="M271 42h22v21h-22z" fill="#efe7da"/><path d="M274 48h15M274 52h13" stroke="#33456b" stroke-width="1.300"/><text x="284" y="61" font-size="7" fill="#33456b" font-style="italic">V.</text></g>' },
  { id: 'bread', on: () => RMV('murk') === 2, at: [296, 42, 30, 24], draw: () => rmBox(232, 64, 92, 5, '#5a3a24') + '<path d="M299 64l3-9l8-4l9 2l4 6l-1 5z" fill="#c9a877"/><path d="M302 55l8-4l9 2l-8 3z" fill="#dcc096"/><path d="M308 52l-3 12M313 57h9" stroke="#8a5a34" stroke-width="1.300"/>' },
  { id: 'hook', on: () => RMV('night'), at: [238, 72, 26, 44], draw: () => '<path d="M250 76v6" stroke="#3a3d45" stroke-width="3"/><g fill="none" stroke-width="3.200"><ellipse cx="250" cy="96" rx="9" ry="15" stroke="#d3c39c"/><ellipse cx="250" cy="97" rx="6" ry="12" stroke="#e6d9b8"/></g><path d="M241 94h18v5h-18z" fill="#33456b"/>' },
  { id: 'fish', on: () => !!rmFish(), at: [268, 76, 56, 34], n: () => rmFish() + ', ' + LOG.fishing.best[rmFish()] + ' kg', draw: () => '<path d="M270 84l6-5h42l5 5v14l-5 5h-42l-6-5z" fill="#6b4830"/><path d="M276 91l12-7h14l10 6l8-6v14l-8-6l-10 6h-14z" fill="' + (/gold/.test(rmFish()) ? '#e3b840' : '#8fa6b4') + '"/><path d="M276 91l12-7h14l10 6z" fill="#fff" opacity=".25"/><circle cx="283" cy="89.500" r="1.400" fill="#222"/>' },
  { id: 'bed', on: () => 1, free: 1, at: [206, 152, 122, 56], draw: () => {
    const e = LOG.story.end;
    return '<path d="M206 150h7v58h-7zM318 138h8v70h-8z" fill="#5a3a24"/>' + rmBox(212, 178, 108, 20, '#7d583c') + '<path d="M212 168h106v12h-106z" fill="#efe7da"/><path d="M212 165l72-3l6 20l-78 4z" fill="' + (e ? '#2f7a78' : '#33456b') + '"/><path d="M212 165l72-3l1 5l-73 3z" fill="#fff" opacity=".16"/><path d="M291 158l25-2l2 13l-26 1z" fill="#eadfc4"/>';
  } },
  { id: 'small', on: () => 1, free: 1, at: [118, 164, 84, 46], draw: () => {
    // a bed too short for anybody. First it has coats on it
    let s = '<path d="M122 168h6v42h-6zM190 160h6v50h-6z" fill="#8a5f3e"/>' + rmBox(127, 186, 64, 14, '#a5744c') + '<path d="M127 180h64v8h-64z" fill="#efe7da"/>';
    if (!rmAfter()) return s + '<path d="M126 186l5-14l16-7l14 5l12-6l14 8l4 14l-12 5h-42z" fill="#33456b"/><path d="M147 165l14 5l-8 18l-18-3z" fill="#4a3a2c"/><path d="M161 170l12-6l14 8l-10 16l-18 1z" fill="#8f887b"/>';
    s += '<path d="M127 178l44-2l4 13l-48 3z" fill="#c0432f"/>';
    for (let i = 0; i < 4; i++) s += '<path d="M' + (131 + i * 11) + ' 178l5 6l-5 6l-5-6z" fill="' + ['#d99a3a', '#efe7da', '#2f7a78', '#efe7da'][i] + '"/>';
    s += '<path d="M174 171l14-1l2 9l-15 1z" fill="#eadfc4"/>';
    if (LOG.story.end) s += '<g fill="#efe7da"><path d="M177 172l3-8l6 0l2 8z"/><path d="M178 160h9v7h-9z"/><path d="M179 160l-1-9h3l1 9zM184 160l5-6l2 2l-4 5z"/></g><path d="M178 167h9v2h-9z" fill="#c0432f"/>';
    return s;
  } },
  { id: 'book', on: () => LOG.story.bookCut || LOG.story.book, at: [18, 148, 34, 24], draw: () => '<path d="M20 166l14-4l15 4v5l-15-4l-14 4z" fill="#6b4830"/><path d="M21 164l13-4v5l-13 4zM34 160l14 4v5l-14-4z" fill="#fbf4e0"/><path d="M24 165l8-2.500M24 167l8-2.500M37 163l8 2.500" stroke="#2b3550" stroke-width=".9"/>' },
  { id: 'charts', on: () => rmCharts() > 0, n: () => rmCharts() + ' of 5', at: [50, 138, 58, 34], draw: () => {
    let s = '';
    for (let i = 0; i < rmCharts(); i++) s += '<g transform="translate(' + (58 + i * 9) + ' ' + (166 - (i % 2) * 5) + ') rotate(' + [-14, 8, -5, 16, -9][i] + ')"><path d="M-7-24h14v26h-14z" fill="' + ['#e0cda2', '#ead9b2'][i % 2] + '"/><path d="M-7-24h4v26h-4z" fill="#fff" opacity=".2"/><path d="M-7-11h14" stroke="#c0432f" stroke-width="1.600"/></g>';
    return s;
  } },
  { id: 'table', on: () => 1, free: 1, at: [14, 172, 96, 60], draw: () => '<path d="M12 170h100l4 8h-108z" fill="#b27a45"/><path d="M12 170h100l1 3h-102z" fill="#d09c61"/>' + rmBox(18, 178, 7, 52, '#8a5f3e') + rmBox(98, 178, 7, 52, '#8a5f3e') },
  { id: 'chair', on: () => LOG.story.seat > 0, at: [58, 192, 46, 56], draw: () => '<path d="M62 196h6v50h-6zM94 212h5v34h-5z" fill="#6b4830"/><path d="M62 214h37v7h-37z" fill="#99663b"/><path d="M61 194h8v8h-8zM61 204h8v4h-8z" fill="#7d583c"/>' },
  { id: 'pics', on: () => Object.values(LOG.photos || {}).some(p => p.img), n: () => Object.values(LOG.photos).filter(p => p.img).length + '', at: [204, 214, 122, 40], draw: () =>
    Object.values(LOG.photos).filter(p => p.img).slice(-3).map((p, i) => '<g transform="rotate(' + [-4, 3, -2][i] + ' ' + (226 + i * 38) + ' 234)">' + rmBox(208 + i * 38, 218, 35, 29, '#fbfaf6') + '<image href="' + p.img + '" x="' + (210 + i * 38) + '" y="220" width="31" height="22" preserveAspectRatio="xMidYMid slice"/></g>').join('') },
  { id: 'things', on: () => LOG.story.end && Object.keys(LOG.story.keep).length > 0, at: [116, 34, 104, 30], draw: () => {
    const K = LOG.story.keep;
    let s = rmBox(112, 60, 110, 5, '#5a3a24');
    if (K.witch) s += '<path d="M118 54h17l-3 6h-11z" fill="#2f5f8a"/><path d="M126 38l8 14h-8z" fill="#efe7da"/><path d="M126 38l3 4h-3z" fill="#c0432f"/>';
    if (K.drown) s += '<path d="M143 60l3-10q4-5 8 0l3 10z" fill="#f0bd45"/>';
    if (K.murk) s += '<path d="M164 60v-11q4-5 8 0l4 3l-2 3h-2v5z" fill="#c0432f"/>';
    if (K.ember) s += '<g transform="rotate(6 189 50)">' + rmBox(181, 42, 17, 18, '#99663b') + rmBox(183, 44, 13, 14, '#333942') + '<path d="M185 49h4M187 47v4M191 49h3" stroke="#fff" stroke-width="1"/></g>';
    if (K.frost) s += '<path d="M200 60l3-5q8-9 15 0l3 5z" fill="#f0bd45"/>';
    return s;
  } }
];
const rmFish = () => {
  const F = LOG.fishing.best || {};
  return Object.keys(F).sort((a, b) => (BASEP[b] || 0) - (BASEP[a] || 0))[0];
};
// the harbour outside: the old light as far as it got, by day and by night
function rmWindow() {
  const night = DARK > 0.5,
    n = blStep(),
    lit = n >= 3 || LOG.story.end;
  let s = rmBox(26, 26, 74, 68, night ? '#1f2c4a' : '#9fcbd8') + (night ? '<circle cx="42" cy="40" r="5" fill="#f4efd8"/><path d="M62 36h1M80 42h1M55 48h1M72 32h1" stroke="#fff" stroke-width="1.200"/>' : '<path d="M30 44l8-5l10 1l6 4zM66 38l7-4l9 1l5 4z" fill="#efe7da"/>');
  s += rmBox(26, 70, 74, 24, night ? '#16233c' : '#3f7f96') + '<path d="M26 76h30M50 84h36M34 90h22" stroke="#fff" stroke-width="1" opacity=".22"/>';
  s += '<path d="M66 76l4-7l10-2l9 4l3 5z" fill="#8f887b"/><path d="M66 76l4-7l10-2l-3 9z" fill="#a8a092"/>';
  const top = n >= 2 ? 40 : n === 1 ? 56 : 62;
  s += '<path d="M74 68l1.500-' + (68 - top) + 'h7l1.500 ' + (68 - top) + 'z" fill="' + (n ? '#efe7da' : '#b3ab9b') + '"/>';
  if (n >= 2) s += '<path d="M74.700 58h8.600l.4 5h-9.400zM75.100 47h7.800l.3 5h-8.400z" fill="#2f5f8a"/>';
  if (n >= 3) s += '<path d="M76 40v-5h6v5zM75 35l4-5l4 5z" fill="#2f5f8a"/>';
  if (lit) s += '<circle cx="79" cy="' + (n >= 3 ? 37.5 : top - 2) + '" r="2.600" fill="#ffe39a"/><circle cx="79" cy="' + (n >= 3 ? 37.5 : top - 2) + '" r="11" fill="#ffe39a" opacity="' + (night ? 0.35 : 0.16) + '"/>' + (night && n >= 3 ? '<path d="M79 37.500L26 28v15z" fill="#ffe39a" opacity=".2"/>' : '');
  return s + '<path d="M22 22h82v76h-82zM27 27v66h72v-66zM61 27h4v66h-4zM27 58h72v4h-72z" fill="#5a3a24" fill-rule="evenodd"/>' + rmBox(18, 97, 90, 6, '#6b4830');
}
const roomN = () => ROOM.filter(R => !R.free && R.on()).length;
function homeSVG() {
  const night = DARK > 0.5;
  let s = '<svg id="room" viewBox="0 0 360 268" width="100%" style="display:block;border-radius:7px;border:1.5px solid #3b2c1e;box-sizing:border-box"><defs><radialGradient id="rmL" gradientUnits="userSpaceOnUse" cx="182" cy="30" r="190"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>' + rmBox(0, 0, 360, 268, '#c39763');
  for (let i = 0; i < 9; i++) s += rmBox(i * 40, 0, 39, 206, i % 2 ? '#bd905d' : '#c89c68');
  s += rmBox(0, 0, 360, 12, '#6b4830') + rmBox(0, 204, 360, 64, '#8a6440');
  for (let i = 0; i < 5; i++) s += '<path d="M0 ' + (206 + i * 13) + 'h360" stroke="#6f4f32" stroke-width="1.200"/>';
  s += '<path d="M112 226l128-2l22 26l-172 2z" fill="#97321f"/><path d="M118 230l118-2l14 17l-150 2z" fill="#c0432f"/><path d="M126 234l104-1l8 8l-122 1z" fill="#d99a3a"/>';
  // light: from the window by day, from the lamp by night
  for (const R of ROOM) if (R.on()) s += '<g class="rmT" data-id="' + R.id + '">' + R.draw() + rmBox(R.at[0], R.at[1], R.at[2], R.at[3], '#000', ' opacity="0"') + '</g>';
  s += '<path d="M182 12v10" stroke="#3a3d45" stroke-width="1.500"/><path d="M176 22h12l3 9h-18z" fill="' + (night ? '#ffe39a' : '#d9c48c') + '"/>';
  s += night ? '<path d="M0 0h360v268h-360z" fill="#1a2138" opacity=".34" pointer-events="none"/><path d="M0 0h360v268h-360z" fill="url(#rmL)" pointer-events="none"/>' : '<path d="M27 96L100 96L206 268H62z" fill="#fff3cf" opacity=".16" pointer-events="none"/>';
  return s + '</svg>';
}
function homePanel(box) {
  const d = document.createElement('div'),
    n = roomN(),
    cap = document.createElement('p');
  d.innerHTML = homeSVG();
  cap.className = 'rmCap';
  const all = ROOM.filter(R => !R.free).length,
    who = LOG.story.end ? 'end' : rmAfter() ? 'after' : n ? 'some' : 'empty';
  cap.innerHTML = (lineFrom('room.' + who, {}, 0) || '') + (n ? ' <small>' + n + ' of ' + all + '</small>' : '');
  for (const g of d.querySelectorAll('.rmT'))
    g.onclick = () => {
      const R = ROOM.find(q => q.id === g.dataset.id),
        L = LINES.sec['room.' + R.id] || [''],
        i = LOG.story.end && L[2] ? 2 : rmAfter() && L[1] ? 1 : 0;
      for (const q of d.querySelectorAll('.rmT')) q.classList.toggle('on', q === g);
      cap.innerHTML = L[i].replace(/^-$/, L[0]) + (R.n && R.on() ? ' <small>' + R.n() + '</small>' : '');
      if (typeof ping === 'function') ping(620);
    };
  box.append(d, cap);
  LOG.home.seen = n;
  saveLogSoon();
}
{
  const st = document.createElement('style');
  st.textContent = "#room .rmT{cursor:pointer}#room .rmT.on{filter:drop-shadow(0 0 3px #fff3cf) brightness(1.12)}#pnl .rmCap{min-height:92px;margin:12px 2px;font:18px/1.45 'IM Fell English',Georgia,serif;color:#2f2318}#pnl .rmCap small{opacity:.65;font-size:14px;white-space:nowrap}";
  document.head.append(st);
}
// the logbook gets a Home tab
LOGBOOK_TABS.push({ id: 'home', name: 'Home', draw: box => homePanel(box) });
