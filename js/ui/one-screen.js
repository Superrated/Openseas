// =====================================================================
//  ONE CALM SCREEN: the last things that did not follow the one look, or said the same thing twice.
//   - a question at sea is the same slip of paper at the top as everything else, with its answers under it (only the ones you can give)
//   - the great wave speaks from that slip too: no capitals across the sky
//   - a hint you have read three times is not said again (the ones that save your skin always are)
//   - the logbook, the market and the lessons on fewer, shorter pages: play/progress.js, play/trade.js, ui/menus.js
//  Who may use the slip, and in which order: ui/hud-tidy.js (hudSlot). When a line is too late to be said: ui/text.js (lineStale).
// =====================================================================
{
  const st = document.createElement('style'),
    slip =
      'position:fixed;top:calc(env(safe-area-inset-top,0px) + 64px);left:86px;right:12px;margin:0;width:auto;max-width:400px;box-sizing:border-box;padding:8px 13px 11px;' +
      'background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);border-radius:7px;box-shadow:var(--lift);text-align:left;font:15px/1.3 var(--fe);text-shadow:none';
  st.textContent =
    `html body:not(.cutOn) #seaChoice{${slip};z-index:7}html body.barOn:not(.cutOn) #seaChoice{top:calc(env(safe-area-inset-top,0px) + 112px)}` +
    'html body #seaChoice>b{display:block;font:400 14px/1.2 var(--fsc);letter-spacing:.05em;color:var(--red);margin:0 0 2px}html body #seaChoice p{margin:0 0 9px;font:15px/1.3 var(--fe)}' +
    'html body #seaChoice div{display:flex;flex-wrap:wrap;gap:7px;justify-content:flex-start}html body #seaChoice button{flex:1 1 40%;min-height:42px;padding:6px 10px;border:1.5px solid var(--ink);border-radius:21px;background:var(--paper);color:var(--ink);font:400 15px/1.15 var(--fsc);letter-spacing:.02em}' +
    'html body #seaChoice button:first-child{background:var(--ink);color:var(--paper)}' +
    `html body #waveWarn .ww-lab{${slip};z-index:7}html body #waveWarn .ww-lab b{display:block;font:400 14px/1.2 var(--fsc);letter-spacing:.05em;color:var(--red);animation:none}` +
    'html body #waveWarn .ww-lab span,html body #waveWarn[data-st] .ww-lab span{font:15px/1.3 var(--fe);color:var(--ink)}' +
    '@media (min-width:601px){html body:not(.cutOn) #seaChoice,html body #waveWarn .ww-lab{left:50%;right:auto;width:400px;transform:translateX(-50%)}}' +
    // the logbook and the market: every tab in sight
    'html body #pnl .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;overflow:visible}html body #pnl .tabs button{padding:6px 4px;text-align:center;white-space:nowrap}' +
    // small words behind a price
    '#pnl .tag{font-style:italic;font-size:12.5px;margin-left:7px;opacity:.95}#pnl .tag.g{color:#3d6b34}#pnl .tag.b{color:var(--red)}' +
    // the fish: a shadow until you have caught it
    '#pnl .fishes{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;margin:8px 0}#pnl .fishes div{display:grid;grid-template-columns:48px 1fr;column-gap:7px;align-items:center;line-height:1.15}#pnl .fishes svg{width:48px;height:24px;grid-row:1/3}#pnl .fishes b{font-weight:400;align-self:end}#pnl .fishes small{font:italic 12px/1.15 var(--fe);opacity:.8;align-self:start}' +
    '#pnl .fishes path{fill:#3f6f86}#pnl .fishes circle{fill:var(--paper)}#pnl .fishes .no1 path{fill:rgba(59,44,30,.24)}#pnl .fishes .no1 circle{fill:none}#pnl .fishes .rw,#pnl .chips .rw{grid-column:1/3}' +
    // how to play: a picture and a few words
    '#menu .how .hw{display:flex;gap:12px;align-items:center;margin:0 0 9px}#menu .how .hw p{margin:0;line-height:1.28}#menu .how svg{flex:0 0 42px;height:40px;fill:none;stroke:var(--ink);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#menu .how svg .a{stroke:var(--red)}#menu .how svg .g{fill:#e2a93b;stroke:none}' +
    // the chart: two fingers do what plus and minus did, and the finds are in the logbook
    '@media (pointer:coarse){#wc #w_zin,#wc #w_zout{display:none!important}}#wc #w_jour{display:none!important}' +
    // steering with the right thumb: the buttons change sides
    'html body.lefty :is(#bAnchor,#bFish,#bReef,#bRow,#bShore,#bHail,#bChat,#bFire){right:auto!important;left:14px!important}html body.lefty :is(#bSpy,#bWhis){left:auto!important;right:14px!important}' +
    'html body.lefty #bDev{left:auto;right:8px}html body.lefty.devOn #bEdit{left:auto!important;right:70px!important}@media (max-height:520px){html body.lefty #bWhis{right:66px!important}html body.lefty #trim{left:auto;right:30px;top:64px}}' +
    // a found piece of the old chart: small, at the side, not across your sail
    'html body #trovePop{left:auto;right:12px;top:calc(env(safe-area-inset-top,0px) + 150px);bottom:auto;transform:none;width:auto;padding:6px 8px 4px;font:13px/1.2 var(--fe)}';
  document.head.append(st);
}
// ---------- a question: only the answers you can give ----------
{
  const _sc = seaChoice;
  seaChoice = function (title, text, opts) {
    const can = opts.filter(o => !o[2]);
    return _sc.call(this, title, text, can.length ? can : opts);
  };
}
// ---------- hints: three times is enough ----------
saveDefaults({ hintN: {} });
{
  const ALWAYS = /waterspout|williwaw|squall|too much wind|strong wind|gold|tap |strike|bite|slow down|hold is full|shallows|saved|bet is on|keep her astern/i,
    _h = hint;
  let lastHint = -99;
  hint = function (t) {
    if (t && !CRS.on && !ALWAYS.test(t)) {
      const k = String(t).split(/ · |, | to the /)[0].replace(/\d+/g, '#').slice(0, 40),
        n = (LOG.hintN[k] = (LOG.hintN[k] | 0) + 1);
      if (n > 3 || time - lastHint < 25) return; // (and a breath between two pieces of advice)
      lastHint = time;
    }
    return _h.apply(this, arguments);
  };
}
// ---------- less movement: the picture stays level ----------
{
  const _rz = camera.rotateZ;
  camera.rotateZ = function (a) {
    return SET.still ? this : _rz.call(this, a);
  };
}
