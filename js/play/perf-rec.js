// =====================================================================
//  PERF RECORDER (DEV): play normally while it records every frame, then copy or share a short report.
//   - how long each frame really took (what you see), and how much of that was the game's own code
//   - in the slow frames: which parts of the game were busy, and what was going on (an island being
//     built, a new shader, the sea you were in, speed, the screen's sharpness)
//   - long tasks the browser saw outside the game's frames (timers, sound, the page itself)
//  DEV → Performance → Record. A small red REC badge shows; tap it to stop early.
// =====================================================================
const PREC = { on: false, rep: '', wrapped: null };
const PREC_NAMES = [
  'sailUpdate', 'applyMood', 'targetMood', 'weatherUpdate', 'gateUpdate', 'labStep', 'labSwap', 'islandsUpdate',
  'ambUpdate', 'flotUpdate', 'shipsUpdate', 'fogReveal', 'sxTick', 'encUpdate', 'audioTick', 'feelTick',
  'farUpdate', 'chartUpdate', 'sightsTick', 'specialsTick', 'momentUpdate', 'lineTick', 'triggers'
];
function precTickName(f, i) {
  const s = String(f);
  const m = s.match(/^function\s+([\w$]+)/);
  if (m) return m[1];
  // an arrow: the first function it calls is usually the best name
  const c = s.match(/([a-zA-Z_$][\w$]{3,})\s*\(/g);
  const skip = /^(if|for|while|return|typeof|Math|smooth|clamp|lerp|function|find|findIndex|filter|forEach|map|some|every|push|includes|set|get|max|min|abs|sin|cos|hypot|sqrt|floor|round|toggle|contains|String|Number|Object|Array)\s*\($/;
  if (c) for (const x of c) if (!skip.test(x.replace(/^.*\./, ''))) return '~' + x.replace(/\s*\($/, '') + '#' + i;
  return '~tick#' + i;
}
function precStart(secs) {
  if (PREC.on) return;
  const R = (PREC.R = { secs, hz: 0, finger: 0, t0: performance.now(), fr: [], cur: null, long: [], last: 0 });
  const W = (PREC.wrapped = { names: [], ticks: SEA_TICKS.slice(), render: renderer.render, frame });
  const time = (k, f) =>
    function () {
      const a = performance.now();
      try {
        return f.apply(this, arguments);
      } finally {
        if (R.cur) R.cur.p[k] = (R.cur.p[k] || 0) + performance.now() - a;
      }
    };
  for (const n of PREC_NAMES)
    if (typeof window[n] === 'function') {
      W.names.push([n, window[n]]);
      window[n] = time(n, window[n]);
    }
  for (let i = 0; i < SEA_TICKS.length; i++) SEA_TICKS[i] = time(precTickName(W.ticks[i], i), W.ticks[i]);
  R.gpu = precGpu();
  renderer.render = time('render', R.gpu ? R.gpu.wrap(W.render) : W.render);
  const lab = () => (typeof LABQ !== 'undefined' && LABQ.job ? LABQ.job.lab || 'island' : '');
  frame = function (now) {
    const a = performance.now(),
      t = now || a, // (the screen's own clock: when the browser got round to calling us doesn't matter)
      gap = R.last ? t - R.last : 16.7,
      tick = R.tk ? t - R.tk : 0,
      last0 = last; // (a refresh the 60 cap skips leaves 'last' alone: not a frame, not recorded)
    // is the screen itself running at 120 Hz just now? (phones switch by themselves, often while a finger is down)
    R.tk = t;
    if (tick > 3 && tick < 50) R.hz += ((tick < 11 ? 1 : 0) - R.hz) * 0.1;
    const inf = renderer.info,
      pr0 = inf.programs ? inf.programs.length : 0,
      g0 = inf.memory.geometries,
      t0 = inf.memory.textures,
      L = lab();
    R.cur = { p: {} };
    try {
      return W.frame(now);
    } finally {
      const js = performance.now() - a,
        c = R.cur;
      R.cur = null;
      if (last === last0) return;
      R.last = t;
      const f = { gap, js, p: c.p };
      if (R.hz > 0.4) f.fast = 1;
      if (R.finger) f.fing = 1;
      if (R.away) {
        f.away = 1; // (something lay over the game, or it was put away: not the game's own hitch)
        R.away = 0;
      }
      const np = (inf.programs ? inf.programs.length : 0) - pr0,
        ng = inf.memory.geometries - g0,
        nt = inf.memory.textures - t0;
      if (np) f.shader = np;
      if (ng > 0) f.geo = ng;
      if (nt > 0) f.tex = nt;
      if (L) f.lab = L;
      f.calls = inf.render.calls;
      f.tris = inf.render.triangles;
      if (typeof B !== 'undefined') f.v = B.speed || 0;
      f.at = ((a - R.t0) / 1000).toFixed(1);
      f.pr = typeof DYN !== 'undefined' ? DYN.pr : 0;
      if (gap > 25 || js > 8) {
        f.sea = typeof seaAt === 'function' && typeof B !== 'undefined' ? precSea() : '';
        f.menu = typeof MENU !== 'undefined' && (MENU.title || MENU.paused);
        f.dock = typeof DOCK !== 'undefined' && DOCK.on;
      }
      R.fr.push(f);
      const el = $('precB');
      if (el) el.firstChild.textContent = 'REC ' + Math.max(0, Math.ceil(R.secs - (a - R.t0) / 1000)) + 's';
      if (a - R.t0 > R.secs * 1000) setTimeout(precStop, 0);
    }
  };
  R.gone = () => (R.away = 1);
  document.addEventListener('visibilitychange', R.gone);
  addEventListener('blur', R.gone);
  R.touch = e => (R.finger = e.touches.length);
  for (const k of ['touchstart', 'touchend', 'touchcancel']) addEventListener(k, R.touch, { capture: true, passive: true });
  // long tasks outside the frames (the browser reports them when it can: Chrome on Android does)
  try {
    R.obs = new PerformanceObserver(l => {
      for (const e of l.getEntries()) R.long.push([((e.startTime - R.t0) / 1000).toFixed(1), Math.round(e.duration)]);
    });
    R.obs.observe({ type: 'longtask', buffered: false });
  } catch (e) {}
  PREC.on = true;
  if (typeof DEV !== 'undefined' && DEV.open) {
    DEV.open = false;
    const p = $('dev');
    if (p) p.classList.remove('open');
  }
  let b = $('precB');
  if (!b) {
    b = document.createElement('button');
    b.id = 'precB';
    b.style.cssText =
      'position:fixed;right:10px;top:calc(env(safe-area-inset-top) + 64px);z-index:60;font:bold 13px ui-monospace,monospace;color:#fff;background:#c0392b;border:0;border-radius:14px;padding:6px 11px;box-shadow:0 2px 6px #0006';
    b.append(document.createTextNode('REC'), Object.assign(document.createElement('span'), { textContent: ' · stop' }));
    b.onclick = () => precStop();
    document.body.append(b);
  }
  b.style.display = 'block';
  hint('Recording performance for ' + secs + ' s. Just play. Tap REC to stop early.');
}
// how long the graphics chip itself worked on each picture (Chrome tells, on many phones)
function precGpu() {
  const gl = renderer.getContext(),
    X = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!X) return null;
  const G = { t: [], q: [], busy: false };
  G.poll = () => {
    if (gl.getParameter(X.GPU_DISJOINT_EXT)) return void (G.q.forEach(q => gl.deleteQuery(q)), (G.q.length = 0));
    while (G.q.length && gl.getQueryParameter(G.q[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = G.q.shift();
      G.t.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(q);
    }
  };
  G.wrap = f =>
    function () {
      if (G.busy) return f.apply(this, arguments);
      G.poll();
      const q = G.q.length < 8 ? gl.createQuery() : null;
      G.busy = true;
      if (q) gl.beginQuery(X.TIME_ELAPSED_EXT, q);
      try {
        return f.apply(this, arguments);
      } finally {
        if (q) (gl.endQuery(X.TIME_ELAPSED_EXT), G.q.push(q));
        G.busy = false;
      }
    };
  G.med = p => {
    const a = G.t.slice().sort((x, y) => x - y);
    return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * (p || 0.5)))] : 0;
  };
  G.text = () => (G.t.length ? 'med ' + G.med().toFixed(1) + ' p90 ' + G.med(0.9).toFixed(1) + ' max ' + G.med(1).toFixed(0) + ' (' + G.t.length + ' measured)' : 'no answer');
  return G;
}
function precCtxs() {
  const s = new Set();
  for (const c of [typeof SX !== 'undefined' && SX.C, typeof AU !== 'undefined' && AU.C]) if (c) s.add(c);
  return [...s];
}
function precSea() {
  try {
    const s = seaAt(B.x, B.z);
    return typeof s === 'object' && s ? s.name || s.id || '' : String(s);
  } catch (e) {
    return '';
  }
}
function precStop() {
  if (!PREC.on) return;
  PREC.on = false;
  const W = PREC.wrapped,
    R = PREC.R;
  for (const [n, f] of W.names) window[n] = f;
  for (let i = 0; i < W.ticks.length && i < SEA_TICKS.length; i++) SEA_TICKS[i] = W.ticks[i];
  renderer.render = W.render;
  frame = W.frame;
  for (const k of ['touchstart', 'touchend', 'touchcancel']) removeEventListener(k, R.touch, { capture: true });
  document.removeEventListener('visibilitychange', R.gone);
  removeEventListener('blur', R.gone);
  try {
    R.obs && R.obs.disconnect();
  } catch (e) {}
  const b = $('precB');
  if (b) b.style.display = 'none';
  PREC.rep = precReport(R);
  try {
    localStorage.setItem('openseas.perfrep', PREC.rep);
  } catch (e) {}
  precShow();
}
function precReport(R) {
  const fr = R.fr.slice(5); // (the first few frames are the wrappers settling in)
  if (fr.length < 30) return 'Too short: play for a bit longer.';
  const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
  const gaps = fr.map(f => f.gap).sort((a, b) => a - b),
    js = fr.map(f => f.js).sort((a, b) => a - b);
  const dur = fr.reduce((s, f) => s + f.gap, 0) / 1000;
  const n = fr.length,
    fps = n / dur;
  // what the screen probably runs at (the shortest steady gap)
  const hz = Math.round(1000 / q(gaps, 0.1));
  const budget = typeof FCAP !== 'undefined' && FCAP.on && FCAP.hi ? 1000 / 60 : 1000 / Math.max(30, Math.min(144, hz));
  const missed = fr.filter(f => f.gap > budget * 1.35).length;
  const big = fr.filter(f => f.gap > 50).length;
  const L = [];
  L.push('OPEN SEAS PERF REPORT · ' + ($('ver') ? $('ver').textContent.replace(/.*·\s*/, '') : '') + ' · ' + new Date().toISOString().slice(0, 16));
  L.push(
    'device: ' + navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 110) +
      ' | dpr ' + devicePixelRatio + ' | screen ' + innerWidth + 'x' + innerHeight +
      ' | quality ' + ((typeof SET !== 'undefined' && SET.quality) || '?') +
      ' | sharpness ' + (typeof DYN !== 'undefined' ? DYN.pr : '?') + ' (lowest in this run ' + Math.min(...fr.map(f => f.pr || 9)) + ', most ' + Math.max(...fr.map(f => f.pr || 0)) + ')' +
      ' | cap ' + (typeof FCAP !== 'undefined' && FCAP.on ? (FCAP.hi ? '60 (active)' : '60 (screen too slow to need it)') : 'off') +
      PRF_BAT.t +
    ' | cores ' + (navigator.hardwareConcurrency || '?') + (navigator.deviceMemory ? ' | mem ' + navigator.deviceMemory + 'GB' : '')
  );
  L.push(
    'sound: ' +
      (precCtxs().map(c => c.state + ' ' + c.sampleRate + 'Hz lat ' + Math.round((c.baseLatency || 0) * 1000) + '/' + Math.round((c.outputLatency || 0) * 1000) + 'ms').join(', ') || 'none') +
      (PREC.soundOff ? ' (stopped by DEV)' : '')
  );
  L.push(
    'run: ' + dur.toFixed(1) + ' s, ' + n + ' frames, avg ' + fps.toFixed(1) + ' fps, screen ~' + hz + ' Hz'
  );
  L.push(
    'frame gap ms: med ' + q(gaps, 0.5).toFixed(1) + ' p90 ' + q(gaps, 0.9).toFixed(1) + ' p99 ' + q(gaps, 0.99).toFixed(1) +
      ' max ' + gaps[n - 1].toFixed(0) + ' | missed ' + missed + ' (' + ((100 * missed) / n).toFixed(1) + '%) | over 50ms: ' + big
  );
  L.push(
    'game code ms: med ' + q(js, 0.5).toFixed(2) + ' p90 ' + q(js, 0.9).toFixed(2) + ' p99 ' + q(js, 0.99).toFixed(2) + ' max ' + js[n - 1].toFixed(0)
  );
  // slow frames where the game's own code was short: the GPU or the browser was the hold-up
  const slow = fr.filter(f => f.gap > budget * 1.35);
  const gpuish = slow.filter(f => f.js < budget * 0.5).length;
  L.push('missed frames with little game code (GPU / browser / GC): ' + gpuish + ' of ' + slow.length);
  // do the misses go with the screen's own speed, or with a finger on the glass?
  const part = (nm, F) => {
    const a = fr.filter(F);
    return nm + ' ' + Math.round((100 * a.length) / n) + '% of the time, ' + (a.length ? ((100 * a.filter(f => f.gap > budget * 1.35).length) / a.length).toFixed(1) : '0') + '% missed';
  };
  L.push('screen at 120 Hz: ' + part('yes', f => f.fast) + ' | ' + part('no', f => !f.fast));
  L.push('finger on the screen: ' + part('yes', f => f.fing) + ' | ' + part('no', f => !f.fing));
  L.push('graphics chip ms per frame: ' + (R.gpu ? R.gpu.text() : 'this browser does not tell'));
  const avgCalls = fr.reduce((s, f) => s + f.calls, 0) / n,
    avgTris = fr.reduce((s, f) => s + f.tris, 0) / n;
  L.push('draw calls avg ' + avgCalls.toFixed(0) + ', triangles avg ' + (avgTris / 1000).toFixed(0) + 'k');
  // gap histogram
  const bins = [10, 18, 25, 34, 50, 100, 1e9],
    lab = ['<10', '10-18', '18-25', '25-34', '34-50', '50-100', '100+'],
    h = bins.map(() => 0);
  for (const g of gaps) h[bins.findIndex(b => g < b)]++;
  L.push('gap histogram: ' + lab.map((l, i) => l + ':' + h[i]).join(' '));
  // parts: average per frame, and the share in the slow frames
  const avg = {},
    inSlow = {};
  for (const f of fr) for (const k in f.p) avg[k] = (avg[k] || 0) + f.p[k] / n;
  for (const f of slow) for (const k in f.p) inSlow[k] = (inSlow[k] || 0) + f.p[k];
  L.push(
    'avg ms/frame: ' + Object.entries(avg).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + v.toFixed(2)).join(', ')
  );
  L.push(
    'busy in missed frames (ms total): ' + Object.entries(inSlow).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ')
  );
  const lb = fr.filter(f => f.lab),
    sh = fr.filter(f => f.shader);
  L.push(
    'island building: ' + lb.length + ' frames, of which missed ' + lb.filter(f => f.gap > budget * 1.35).length +
      ' | new shaders in ' + sh.length + ' frames (missed ' + sh.filter(f => f.gap > budget * 1.35).length + ')'
  );
  if (R.long.length)
    L.push('long tasks (s@ms): ' + R.long.slice(0, 30).map(([t, d]) => t + '@' + d).join(' '));
  else L.push('long tasks: none reported');
  // the worst frames, with what was going on
  L.push('worst frames (t s | gap | code | top parts | context):');
  for (const f of fr.slice().sort((a, b) => b.gap - a.gap).slice(0, 15)) {
    const parts = Object.entries(f.p).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ');
    const ctx = [
      f.sea,
      f.lab ? 'build "' + f.lab + '"' : '',
      f.shader ? f.shader + ' new shader' : '',
      f.geo ? '+' + f.geo + ' geo' : '',
      f.tex ? '+' + f.tex + ' tex' : '',
      f.menu ? 'menu' : '',
      f.dock ? 'docked' : '',
      f.away ? 'THE GAME WAS NOT IN FRONT' : '',
      'v ' + (f.v || 0).toFixed(1),
      'pr ' + f.pr,
      f.calls + ' calls'
    ].filter(Boolean).join(', ');
    L.push(' ' + (f.at || '?') + ' | ' + f.gap.toFixed(0) + ' | ' + f.js.toFixed(1) + ' | ' + parts + ' | ' + ctx);
  }
  // a timeline: fps per 5 seconds, so a bad patch shows where it was
  const tl = [];
  let acc = 0,
    k = 0,
    miss = 0;
  for (const f of fr) {
    acc += f.gap;
    k++;
    if (f.gap > budget * 1.35) miss++;
    if (acc >= 5000) {
      tl.push(Math.round((k * 1000) / acc) + (miss ? '/' + miss : ''));
      acc = k = miss = 0;
    }
  }
  L.push('fps per 5 s (/missed): ' + tl.join(' '));
  return L.join('\n');
}
function precShow() {
  let o = $('precO');
  if (!o) {
    o = document.createElement('div');
    o.id = 'precO';
    o.style.cssText =
      'position:fixed;inset:0;z-index:70;background:#0b141ccc;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 14px) 12px 14px;gap:8px;font:13px Georgia,serif;color:#e8eef2';
    o.innerHTML =
      '<b style="font-size:16px">Performance report</b><div style="opacity:.8">Copy it and paste it to Claude.</div>' +
      '<textarea readonly style="flex:1;width:100%;box-sizing:border-box;background:#14202b;color:#dfe8ee;border:1px solid #33475a;border-radius:8px;padding:8px;font:11px ui-monospace,monospace;white-space:pre"></textarea>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"></div>';
    const row = o.lastChild;
    const btn = (t, fn) => {
      const b = document.createElement('button');
      b.textContent = t;
      b.style.cssText = 'flex:1;font:15px Georgia,serif;color:#fff;background:#2a3a4a;border:1px solid #46607a;border-radius:10px;padding:11px 8px';
      b.onclick = fn;
      row.append(b);
      return b;
    };
    const cp = btn('Copy', async () => {
      const ta = o.querySelector('textarea');
      try {
        await navigator.clipboard.writeText(PREC.rep);
      } catch (e) {
        ta.focus();
        ta.select();
        document.execCommand('copy');
      }
      cp.textContent = 'Copied ✓';
      setTimeout(() => (cp.textContent = 'Copy'), 1500);
    });
    if (navigator.share)
      btn('Share', () => navigator.share({ title: 'Open Seas perf report', text: PREC.rep }).catch(() => {}));
    btn('Close', () => (o.style.display = 'none'));
    document.body.append(o);
  }
  o.querySelector('textarea').value = PREC.rep;
  o.style.display = 'flex';
}
// ---------- find the slow part: switch pieces of the picture off, a few seconds each, and see what that wins ----------
// (the 60 cap is lifted meanwhile, so the numbers show how much room there is. The boat sails on by herself)
const FSLOW = { on: false };
function findSlow() {
  if (FSLOW.on || PREC.on) return;
  FSLOW.on = true;
  if (typeof DEV !== 'undefined' && DEV.open) {
    DEV.open = false;
    const p = $('dev');
    if (p) p.classList.remove('open');
  }
  const realRender = renderer.render,
    G = precGpu(),
    cap = FCAP.on,
    pr0 = DYN.pr,
    prT = Math.min(devicePixelRatio || 1, Math.max(1.5, pr0)), // (measured at 1.5 at least: at 1 nothing is a strain, and nothing shows)
    hid = [];
  const hide = f => scene.children.forEach(c => c.visible && f(c) && ((c.visible = false), hid.push(c)));
  let mode = null;
  const st = document.createElement('style');
  document.head.append(st);
  const pill = document.createElement('div');
  pill.id = 'fslow';
  pill.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:60;font:bold 13px ui-monospace,monospace;color:#fff;background:#c0392b;border-radius:14px;padding:6px 12px;white-space:nowrap';
  document.body.append(pill);
  const drawn = G ? G.wrap(realRender) : realRender;
  renderer.render = function (s, c) {
    if (s !== scene || !mode) return drawn.apply(this, arguments);
    if (mode === 'none') return;
    if (typeof mode === 'function') hide(mode);
    drawn.apply(this, arguments);
    while (hid.length) hid.pop().visible = true;
  };
  const T = [
    ['everything'],
    ['no sea', { m: o => o === sea }],
    ['no sky', { m: o => o === sky }],
    ['everything again'],
    ['no clouds', { m: o => o === CLD.m }],
    ['water without fine work', { sea: 1 }],
    ['water and land without fine work', { sea: 1, land: 1 }],
    ['no islands', { m: o => o === worldG }],
    ['no buttons or text', { css: 'body>*:not(#gl):not(#fslow){visibility:hidden!important} body>*:not(#gl):not(#fslow) *{visibility:hidden!important}' }],
    ['everything again'],
    ['sharpness 1', { pr: 1 }],
    ['sharpness 1.5', { pr: 1.5 }],
    ['sharpness 2', { pr: 2 }],
    ['nothing drawn', { m: 'none' }],
    ['everything again']
  ];
  // (every piece twice, a minute apart: a slow spell of the phone's own then shows as two different numbers)
  T.push(...T.slice());
  const HALF = T.length / 2;
  const out = [];
  let i = -1,
    t0 = 0,
    lastN = 0,
    gaps = [],
    was = [];
  FCAP.on = false;
  DYN.lock = true;
  dynSet(prT);
  const undo = () => {
    mode = null;
    st.textContent = '';
    if (DYN.pr !== prT) dynSet(prT);
    was.forEach(c => c.resume().catch(() => {}));
    was = [];
  };
  const end = () => {
    undo();
    dynSet(pr0);
    setApply();
    FCAP.on = cap;
    DYN.lock = false;
    renderer.render = realRender;
    st.remove();
    pill.remove();
    FSLOW.on = false;
    const base = out.filter(r => r[0].startsWith('everything'));
    const L = [
      'OPEN SEAS · FIND THE SLOW PART · ' + ($('ver') ? $('ver').textContent.replace(/.*·\s*/, '') : '') + ' · ' + new Date().toISOString().slice(0, 16),
      navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 110) + ' | dpr ' + devicePixelRatio + ' | screen ' + innerWidth + 'x' + innerHeight + ' | quality ' + SET.quality + ', sharpness was ' + pr0 + ', measured at ' + prT + ' | smooth edges ' + (NOAA ? 'off' : 'on') + ' | cap lifted',
      'sea ' + precSea() + ', speed ' + (B.speed || 0).toFixed(1) + ', storm ' + (WX.stS || 0).toFixed(2) + ', everything avg ' + (base.reduce((s, r) => s + r[1], 0) / base.length).toFixed(1) + ' ms',
      'part | avg ms | p90 | frames over 21 ms | screen refreshes at 120 Hz | graphics chip ms   (first round / second round)'
    ];
    const two = (k, f) => f(out[k]) + ' / ' + f(out[k + HALF]),
      pct = x => Math.round(x * 100) + '%';
    for (let k = 0; k < HALF; k++)
      L.push([out[k][0], two(k, r => r[1].toFixed(1)), two(k, r => r[3].toFixed(1)), two(k, r => pct(r[4])), two(k, r => pct(r[6])), two(k, r => (r[5] ? r[5].toFixed(1) : '?'))].join(' | '));
    const bm = base.map(r => r[4]);
    if (Math.max(...bm) - Math.min(...bm) > 0.08)
      L.push('note: with everything on, ' + pct(Math.min(...bm)) + ' to ' + pct(Math.max(...bm)) + ' was slow from one moment to the next: the phone has slow spells of its own, so only believe a part that wins in both rounds');
    PREC.rep = L.join('\n');
    try {
      localStorage.setItem('openseas.perfrep', PREC.rep);
    } catch (e) {}
    precShow();
  };
  const step = now => {
    if (!FSLOW.on) return;
    if (i < 0 || now - t0 > 3400) {
      if (i >= 0) {
        gaps.sort((a, b) => a - b);
        const n = gaps.length || 1;
        out.push([T[i][0], gaps.reduce((s, g) => s + g, 0) / n, gaps[n >> 1] || 0, gaps[Math.floor(n * 0.9)] || 0, gaps.filter(g => g > 21).length / n, G ? G.med() : 0, gaps.filter(g => g < 11).length / n]);
        undo();
      }
      if (++i >= T.length) return end();
      const o = T[i][1] || {};
      mode = o.m || null;
      st.textContent = o.css || '';
      SU.uFine.value = o.sea ? 0 : 1;
      POLYU.uFine.value = o.land ? 0 : 1;
      if (o.pr) dynSet(Math.min(o.pr, devicePixelRatio || 1));
      if (o.snd) (was = precCtxs().filter(c => c.state === 'running')).forEach(c => c.suspend().catch(() => {}));
      pill.textContent = 'TEST ' + (i + 1) + '/' + T.length + ' · ' + T[i][0];
      t0 = now;
      gaps = [];
      if (G) G.t.length = 0;
    } else if (now - t0 > 900) {
      gaps.push(now - lastN);
    } else if (G) G.t.length = 0;
    lastN = now;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
if (typeof DEV !== 'undefined')
  DEV.sections.unshift([
    'Performance',
    [
      ['Find the slow part (100 s)', () => findSlow()],
      ['Record 30 s', () => precStart(30)],
      ['Record 2 min', () => precStart(120)],
      ['Record 5 min', () => precStart(300)],
      ['Sound engine on/off (test)', () => {
        const cs = precCtxs();
        if (!cs.length) return hint('No sound running yet.');
        const off = cs.some(c => c.state === 'running');
        PREC.soundOff = off;
        for (const c of cs) (off ? c.suspend() : c.resume()).catch(() => {});
        hint('Sound engine ' + (off ? 'stopped (silent, nothing running)' : 'running again'));
      }],
      ['60 fps cap on/off', () => {
        FCAP.on = !FCAP.on;
        hint('Frame cap: ' + (FCAP.on ? 'steady 60' : 'off (as fast as the screen)'));
      }],
      ['Smooth edges on/off (restarts the game)', () => {
        try { localStorage.setItem('openseas.noaa', NOAA ? '0' : '1'); } catch (e) {}
        if (typeof saveLog === 'function') saveLog();
        location.reload();
      }],
      ['Show last report', () => {
        if (!PREC.rep) try { PREC.rep = localStorage.getItem('openseas.perfrep') || ''; } catch (e) {}
        if (PREC.rep) precShow();
        else hint('No report yet: record one first.');
      }]
    ]
  ]);

// the battery: under a tenth, or with power saving on, the phone holds its chips back and the numbers say little about the game
const PRF_BAT = { t: '' };
if (navigator.getBattery)
  navigator.getBattery().then(b => {
    const f = () => (PRF_BAT.t = ' | battery ' + Math.round(b.level * 100) + '%' + (b.charging ? ' charging' : '') + (b.level < 0.15 && !b.charging ? ' (LOW: THE PHONE HOLDS ITSELF BACK)' : ''));
    f();
    for (const k of ['levelchange', 'chargingchange']) b.addEventListener(k, f);
  }, () => {});
