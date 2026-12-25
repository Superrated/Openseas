// =====================================================================
//  THE LAST OLD CHART. The others were left on a counter, one per sea, in your own hand. This one lies in your own boat,
//   and it gets the screen to itself: the same two words, over and over, and there is room for one more line at the bottom.
//   Words: data/lines.txt [chart.last.*]
// =====================================================================
saveDefaults({ story: { chartEnd: 0 } });
const LCH = { on: false, w: 0 };
const LCH_PAPER = (o, body) =>
  '<svg viewBox="0 0 300 400" style="' + o + '"><path d="M6 9L70 4L150 8L236 3L295 8L297 120L293 262L296 391L210 396L120 392L40 397L5 392L8 250L3 130Z" fill="#ead9b2"/><path d="M6 9L70 4L150 8L236 3L295 8L297 120L293 262L296 391L210 396L120 392L40 397L5 392L8 250L3 130Z" fill="none" stroke="#a98a55" stroke-width="2"/><path d="M100 5L101 393M200 6L198 394M4 135L297 137M6 262L295 260" stroke="#c9b283" stroke-width="1.2"/>' + body + '</svg>';
const LCH_COAST =
  '<g fill="none" stroke="#8a6f45" stroke-width="1.6" opacity=".75"><path d="M28 62l9-12l14-3l8-8l12 6l13 1l4 12l9 8l-7 12l-12 3l-8 9l-14-5l-12 1l-5-11z"/><path d="M214 40l15-9l10 4l14-6l12 11l1 13l-9 7l-2 14l-16 3l-9-6l-12 2l-3-14l5-8z"/><path d="M34 322l12-8l4-12l15-3l9 9l13 5l-3 14l4 10l-14 8l-11-4l-13 6l-10-9z"/><path d="M228 304l13-3l8-12l13 5l5 11l9 8l-6 12l2 11l-15 4l-9-5l-14 2l-1-14z"/><path d="M150 214m-26 0a26 26 0 1 0 52 0a26 26 0 1 0 -52 0M150 214m-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0" stroke-dasharray="5 4"/></g>';
// both hands are drawn, stroke by stroke (a phone may not have a font that looks written): capitals 10 high, small letters 6
const LCH_PEN = {
  T: ['M0-9.500L7.500-10', 'M3.800-9.800L3.400 0'], U: ['M0-10Q-.6-1 2.600-.2T6.400-3.500L6.600-10', 'M6.500-4L7 0'], R: ['M.4 0L.8-10', 'M-.4-9.600Q7-11 6-7T1-4.600L6.500.2'], N: ['M0 0L.6-10L6 0L6.600-10.200'],
  B: ['M.4 0L.8-10', 'M-.4-9.800Q6-11 5.400-7.500T1-5.400Q7.400-5.600 6.400-2T0 0'], A: ['M-.4 0L3.600-10.200L6.800.2', 'M1-3.600L5.800-4'], C: ['M6-8.600Q3.800-11 1.400-8T1-1.400T6.200-1.200'], K: ['M.4 0L.8-10', 'M6.200-10L1-4.800L6.600.2'], '.': ['M.4-.5L1 0'],
  y: ['M0-6Q0-2 2-2T4.600-6', 'M4.600-6L3.400 2Q2 4 .2 2.600'], o: ['M2.600-6Q-.4-5.600.2-2.600T4-.8T4.400-5T2.200-6'], u: ['M0-6Q-.4-.4 2.200-.4T4.400-3.400L4.600-6L5 0'], n: ['M.2-6L.4 0', 'M.4-3.600Q2.400-7 4-5.400L4.400 0'], e: ['M.4-3.200L4.200-3.800Q3.800-6.600 1.800-6T.6-1.600T4.400-1'], v: ['M0-6L2.200 0L4.600-6.200'], r: ['M.2-6L.5 0', 'M.4-3.600Q1.800-6.400 3.600-5.600'], d: ['M4-4.600Q2-7 .6-4T1.600-.2T4-2', 'M4.200-10L4.400 0']
};
function lchWrite(t, x, y, k, rot, o) {
  let s = '<g ' + (o || '') + ' transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + k + ')">',
    q = 0,
    n = 0;
  for (const c of t) {
    for (const d of LCH_PEN[c] || []) s += '<path pathLength="1" style="transition-delay:' + (0.045 * n++).toFixed(2) + 's" d="' + d + '" transform="translate(' + q.toFixed(1) + ' ' + (0.7 * Math.sin(q * 1.7 + y)).toFixed(1) + ') rotate(' + (3 * Math.sin(q + y)).toFixed(1) + ')"/>';
    q += c === ' ' ? 5 : c === '.' ? 3 : c < 'a' ? 9 : 6.4;
  }
  return s + '</g>';
}
function lastChart() {
  LCH.on = true;
  LOG.story.chart.frost = 1;
  LOG.story.chartEnd = 1;
  saveLogSoon();
  SPG.on = true; // (the world waits, as behind any page)
  SPG.last = time;
  const L = LINES.sec['chart.last'] || ['', ''],
    d = document.createElement('div');
  d.id = 'lastChart';
  const old = Object.keys(ECHO_CHART).filter(s => s !== 'frost' && LOG.story.chart[s]);
  // each line of it is a little smaller, a little darker, a little less straight
  const T = [[34, 50, 30, -2], [22, 94, 28, 1.5], [58, 134, 27, -1], [18, 172, 25, 2.5], [92, 206, 24, -3], [30, 238, 22, 1], [70, 266, 20, -2], [24, 292, 18, 3], [118, 314, 16, -1.5]];
  d.innerHTML =
    '<div class="pile">' + old.map((s, i) => LCH_PAPER('transform:rotate(' + [-9, 7, -5, 11][i] + 'deg) translate(' + [-14, 16, -8, 10][i] + 'px,' + [-12, -6, 10, 14][i] + 'px)', LCH_COAST)).join('') +
    '<div class="top">' + LCH_PAPER('', LCH_COAST +
      '<g id="lcW">' + T.map(([x, y, z, r], i) => lchWrite('TURN BACK.', x, y + 4, z / 11.5, r, 'class="lc" stroke-width="' + (0.95 + i * 0.1).toFixed(2) + '"')).join('') + lchWrite('TURN BACK.', 60, 352, 2.1, -1, 'class="lc" id="lcMe" stroke-width="1.700"') + '</g>' +
      lchWrite('you never do', 128, 382, 1.5, -4, 'class="lc kid" id="lcP" stroke-width="1.700"') + '<path id="lcB" d="M276 366q-9-11-17-1q3 9 14 7l12-9l-7 0z" fill="#c8503a" style="opacity:0;transition:opacity 1.2s 1.8s"/>') +
    '</div></div><p></p><div class="bt"></div>';
  document.body.append(d);
  void d.offsetWidth;
  d.classList.add('show');
  const p = d.querySelector('p'),
    W = [...d.querySelectorAll('#lcW .lc:not(#lcMe)')],
    bt = d.querySelector('.bt'),
    tell = t => {
      p.innerHTML = cutWords(t || '');
    };
  tell(L[0]);
  cineHush(1, 30);
  cineSfx('sub', 0.3);
  let i = 0;
  const line = () => {
    if (!d.isConnected) return;
    if (i < W.length) {
      W[i].classList.add('on');
      thud(0.12 + 0.03 * i);
      i++;
      return setTimeout(line, 900 - i * 62);
    }
    tell(L[1]);
    cineSfx('heart', 0.35, 0.4);
    setTimeout(() => {
      d.querySelector('#lcP').classList.add('on');
      d.querySelector('#lcB').style.opacity = 1;
      whLaugh(0.2);
      tell(L[2]);
      setTimeout(() => {
        for (const [t, k] of [['Write it once more', 'write'], ['Fold it away', 'fold']]) {
          const b = document.createElement('button');
          b.textContent = t;
          b.onclick = () => end(k);
          bt.append(b);
        }
      }, 2600);
    }, 3600);
  };
  setTimeout(line, 2600);
  const end = k => {
    bt.innerHTML = '';
    LOG.story.chartEnd = k === 'write' ? 2 : 3;
    saveLogSoon();
    if (k === 'write') d.querySelector('#lcMe').classList.add('on');
    else d.querySelector('.pile').classList.add('gone');
    thud(0.3);
    tell(lineFrom('chart.last.' + k));
    setTimeout(() => {
      d.classList.remove('show');
      SPG.on = false;
      LCH.on = false;
      setTimeout(() => d.remove(), 900);
    }, 5200);
  };
}
// out on the water again, the first quiet minute after a harbour in the ice (or a good while in that sea without one)
SEA_TICKS.push(dt => {
  const S = LOG.story;
  if (S.chartEnd || S.chart.frost || S.wren || S.end || LCH.on || STORY.sea !== 'frost' || !storyAfter()) return;
  const been = ISL.some(e => e.o.reg === 'frost' && LOG.visited[e.o.name]);
  if (!been && STORY.inSea < 300) return;
  if (GD.on || END.ph || dirBusy() || SPG.on || B.anchor || DOCK.on || DOCK.out || SEA3.choice || lineEl.style.opacity === '1' || B.speed < 1.2) return;
  if ((LCH.w += dt) > 7) lastChart();
});
{
  const st = document.createElement('style');
  st.textContent =
    '#lastChart{position:fixed;inset:0;z-index:72;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(6,9,14,.86);opacity:0;transition:opacity .9s;padding:18px}#lastChart.show{opacity:1}' +
    '#lastChart .pile{position:relative;width:min(74vw,42vh,340px);aspect-ratio:3/4;transition:transform 1.6s ease,opacity 1.6s}#lastChart .pile.gone{transform:scale(.35,.12) rotate(-6deg);opacity:0}' +
    '#lastChart svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 4px 9px rgba(0,0,0,.5))}#lastChart .pile>svg{filter:brightness(.62) drop-shadow(0 3px 6px rgba(0,0,0,.5))}#lastChart .lc path{fill:none;stroke:#2b3550;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0;transition:stroke-dashoffset .16s linear,opacity .01s}#lastChart .kid path{stroke:#c8503a;transition-duration:.3s,.01s}#lastChart .lc.on path{stroke-dashoffset:0;opacity:1}' +
    "#lastChart p{margin:0;max-width:420px;min-height:78px;color:#efe6d0;text-align:center;font:italic 18px/1.45 'IM Fell English',Georgia,serif}" +
    "#lastChart .bt{display:flex;gap:10px;min-height:46px}#lastChart button{padding:11px 18px;border:1.5px solid #ead9b2;border-radius:23px;background:transparent;color:#efe6d0;font:17px 'IM Fell English SC',Georgia,serif}#lastChart button:first-child{background:#ead9b2;color:#3b2c1e}" +
    'body:has(#lastChart) :is(.rb,#coin,#wind,#spd,#trim,#line,#hint,#seaPill,#evCard,#evPin,#markPin,#place,#qhud){opacity:0!important}@media (max-height:480px){#lastChart{flex-direction:row}#lastChart .pile{width:auto;height:84vh}}';
  document.head.append(st);
}
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['The last old chart', () => { devStop(); lastChart(); }]);
