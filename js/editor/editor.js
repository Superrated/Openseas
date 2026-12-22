// ---------- the editor ----------
const ed = $('ed');
let edOpen = false,
  edTab = 'map',
  sel = null;
function toggleEd() {
  edOpen = !edOpen;
  ed.classList.toggle('open', edOpen);
  $('bEdit').style.display = edOpen ? 'none' : 'flex';
  $('bChart').style.display = edOpen ? 'none' : 'flex';
  resize();
  if (edOpen) {
    if (!view.fit) fitView();
    showTab(edTab);
  }
}
$('bEdit').onclick = toggleEd;
$('edX').onclick = toggleEd;
document.querySelectorAll('#tabs button[data-t]').forEach(b => (b.onclick = () => showTab(b.dataset.t)));
function showTab(t) {
  edTab = t;
  document.querySelectorAll('#tabs button[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t));
  if (t === 'map') {
    sizeMap();
    drawProps();
    drawMap();
  }
  if (t === 'sail') paneSail();
  if (t === 'wx') paneWx();
  if (t === 'look') paneLook();
  if (t === 'story') paneStory();
  if (t === 'data') paneData();
  if (t === 'lines') paneLines();
}
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  Object.assign(e, props || {});
  kids.forEach(k => k != null && e.append(k));
  return e;
}
const fmt = v => (Math.abs(v) >= 100 ? Math.round(v) : +(+v).toFixed(2));
function changed(cb) {
  if (cb) cb();
  syncWorld();
  saveSoon();
  if (edTab === 'map') drawMap();
}
function fSlider(o, k, label, min, max, step, cb) {
  const v = el('span', { className: 'val', textContent: fmt(o[k]) }),
    i = el('input', { type: 'range', min, max, step, value: o[k] });
  i.oninput = () => {
    o[k] = +i.value;
    v.textContent = fmt(o[k]);
    changed(cb);
  };
  return el('label', { className: 'row' }, el('span', { className: 'lab', textContent: label }), i, v);
}
function fSelect(o, k, label, opts, cb) {
  const s = el('select');
  opts.forEach(x => s.append(el('option', { value: x, textContent: x, selected: o[k] === x })));
  s.onchange = () => {
    o[k] = s.value;
    changed(cb);
  };
  return el('label', { className: 'row' }, el('span', { className: 'lab', textContent: label }), s);
}
function fText(o, k, label, cb) {
  const i = el('input', { type: 'text', value: o[k] || '' });
  i.oninput = () => {
    o[k] = i.value;
    changed(cb);
  };
  return el('label', { className: 'row' }, el('span', { className: 'lab', textContent: label }), i);
}
function fNum(o, k, label, cb) {
  const i = el('input', { type: 'number', value: o[k] });
  i.onchange = () => {
    o[k] = +i.value || 0;
    changed(cb);
  };
  return el('label', { className: 'row' }, el('span', { className: 'lab', textContent: label }), i);
}
function fColor(o, k, label, cb) {
  const i = el('input', { type: 'color', value: o[k] });
  i.oninput = () => {
    o[k] = i.value;
    changed(cb);
  };
  return el('label', { className: 'row' }, el('span', { className: 'lab', textContent: label }), i);
}
function fCheck(o, k, label, cb) {
  const i = el('input', { type: 'checkbox', checked: !!o[k] });
  i.onchange = () => {
    o[k] = i.checked;
    changed(cb);
  };
  return el('label', { className: 'row' }, el('span', { className: 'lab', textContent: label }), i);
}
function fArea(o, k, cb) {
  const t = el('textarea', { value: o[k] || '' });
  t.oninput = () => {
    o[k] = t.value;
    changed(cb);
  };
  return t;
}
function btn(label, fn, cls) {
  const b = el('button', { textContent: label, className: cls || '' });
  b.onclick = fn;
  return b;
}
// a button that asks to be tapped twice before doing something you can't undo
function btn2(label, fn) {
  const b = el('button', { textContent: label, className: 'warn' });
  let armed = 0;
  b.onclick = () => {
    if (armed) {
      armed = 0;
      b.textContent = label;
      fn();
    } else {
      armed = 1;
      b.textContent = 'Tap again to confirm';
      setTimeout(() => {
        armed = 0;
        b.textContent = label;
      }, 2500);
    }
  };
  return b;
}

// --- map ---
const map = $('map'),
  mx2 = map.getContext('2d'),
  view = { cx: -60, cz: -330, s: 0.32 },
  mapIslCache = new Map();
let mapDpr = 1;
function sizeMap() {
  mapDpr = Math.min(devicePixelRatio || 1, 2);
  const r = map.getBoundingClientRect();
  if (r.width < 2) return;
  map.width = Math.round(r.width * mapDpr);
  map.height = Math.round(r.height * mapDpr);
}
addEventListener('resize', () => {
  if (edOpen && edTab === 'map') {
    sizeMap();
    drawMap();
  }
});
const w2s = (x, z) => [
  (x - view.cx) * view.s * mapDpr + map.width / 2,
  (z - view.cz) * view.s * mapDpr + map.height / 2
];
const s2w = (px, py) => [
  (px * mapDpr - map.width / 2) / (view.s * mapDpr) + view.cx,
  (py * mapDpr - map.height / 2) / (view.s * mapDpr) + view.cz
];
const TCOL = { rock: '#8d8d86', buoy: '#e2573f', current: '#9be0e6', story: '#ffd27a', mood: '#c9a7ff' };
function islThumb(e) {
  let c = mapIslCache.get(e.o.id);
  if (c) return c;
  const n = 44;
  c = document.createElement('canvas');
  c.width = c.height = n;
  const x2 = c.getContext('2d'),
    im = x2.createImageData(n, n),
    R = e.o.r * 1.35,
    P = PALS[e.o.pal] || PALS.green;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const y = e.f(-R + (2 * R * (i + 0.5)) / n, -R + (2 * R * (j + 0.5)) / n),
        q = (j * n + i) * 4;
      if (y <= 0) {
        im.data[q + 3] = y > -2 ? 70 : 0;
        im.data[q] = im.data[q + 1] = im.data[q + 2] = 230;
        continue;
      }
      const col = y < 1 ? P.sand : y > e.o.h * 0.55 ? P.top : P.low;
      im.data[q] = col[0] * 255;
      im.data[q + 1] = col[1] * 255;
      im.data[q + 2] = col[2] * 255;
      im.data[q + 3] = 255;
    }
  x2.putImageData(im, 0, 0);
  mapIslCache.set(e.o.id, c);
  return c;
}
function drawMap() {
  if (!edOpen || edTab !== 'map' || map.width < 4) return;
  const c = mx2,
    W = map.width,
    H = map.height,
    k = view.s * mapDpr;
  c.fillStyle = '#1f4f6e';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,.07)';
  c.lineWidth = 1;
  const step = view.s < 0.12 ? 500 : 100,
    [x0, z0] = s2w(0, 0),
    [x1, z1] = s2w(W / mapDpr, H / mapDpr);
  for (let x = Math.ceil(x0 / step) * step; x < x1; x += step) {
    const sx = w2s(x, 0)[0];
    c.beginPath();
    c.moveTo(sx, 0);
    c.lineTo(sx, H);
    c.stroke();
  }
  for (let z = Math.ceil(z0 / step) * step; z < z1; z += step) {
    const sy = w2s(0, z)[1];
    c.beginPath();
    c.moveTo(0, sy);
    c.lineTo(W, sy);
    c.stroke();
  }
  c.font = `${11 * mapDpr}px system-ui,sans-serif`;
  c.textAlign = 'center';
  const ring = (o, col, dash) => {
    const [sx, sy] = w2s(o.x, o.z);
    c.strokeStyle = col;
    c.lineWidth = (sel === o ? 2.5 : 1.2) * mapDpr;
    c.setLineDash(dash ? [5 * mapDpr, 4 * mapDpr] : []);
    c.beginPath();
    c.arc(sx, sy, Math.max(4 * mapDpr, o.r * k), 0, TAU);
    c.stroke();
    c.setLineDash([]);
    return [sx, sy];
  };
  for (const o of D.objs)
    if (o.t === 'mood') {
      const [sx, sy] = ring(o, TCOL.mood, true);
      c.fillStyle = TCOL.mood;
      c.fillText(o.mood, sx, sy - o.r * k + 13 * mapDpr);
    }
  for (const o of D.objs)
    if (o.t === 'current') {
      const [sx, sy] = ring(o, TCOL.current, true),
        a = (o.dir * Math.PI) / 180,
        L = Math.max(14 * mapDpr, o.r * k * 0.6);
      c.save();
      c.translate(sx, sy);
      c.rotate(a);
      c.strokeStyle = c.fillStyle = TCOL.current;
      c.lineWidth = 2 * mapDpr;
      c.beginPath();
      c.moveTo(0, L * 0.5);
      c.lineTo(0, -L * 0.5);
      c.stroke();
      c.beginPath();
      c.moveTo(0, -L * 0.5 - 6 * mapDpr);
      c.lineTo(-5 * mapDpr, -L * 0.5 + 3 * mapDpr);
      c.lineTo(5 * mapDpr, -L * 0.5 + 3 * mapDpr);
      c.fill();
      c.restore();
    }
  for (const cl of WX.cells) {
    const [sx, sy] = w2s(cl.x, cl.z);
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = mapDpr;
    c.beginPath();
    c.arc(sx, sy, cl.r * k, 0, TAU);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.fillText(cl.t === 'low' ? 'L (storm)' : cl.t === 'high' ? 'H (calm)' : cl.t, sx, sy);
  }
  c.imageSmoothingEnabled = false;
  for (const e of ISL) {
    const o = e.o,
      [sx, sy] = w2s(o.x, o.z),
      sz = o.r * 1.35 * k;
    c.drawImage(islThumb(e), sx - sz, sy - sz, sz * 2, sz * 2);
    if (sel === o) {
      c.strokeStyle = '#fff';
      c.lineWidth = 2 * mapDpr;
      c.beginPath();
      c.arc(sx, sy, o.r * k * 1.1, 0, TAU);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.fillText((o.name || 'island') + (o.land ? ' ⚓' : ''), sx, sy + o.r * k + 14 * mapDpr);
  }
  for (const o of D.objs) {
    if (o.t === 'rock' || o.t === 'buoy') {
      const [sx, sy] = w2s(o.x, o.z);
      c.fillStyle = TCOL[o.t];
      c.beginPath();
      c.arc(sx, sy, (o.t === 'rock' ? Math.max(3, ((o.s * k) / mapDpr) * 1.4) : 3.5) * mapDpr, 0, TAU);
      c.fill();
      if (sel === o) {
        c.strokeStyle = '#fff';
        c.lineWidth = 2 * mapDpr;
        c.beginPath();
        c.arc(sx, sy, 9 * mapDpr, 0, TAU);
        c.stroke();
      }
    }
    if (o.t === 'story') {
      const [sx, sy] = ring(o, TCOL.story, true);
      c.fillStyle = TCOL.story;
      c.fillText('“”', sx, sy + 4 * mapDpr);
    }
  }
  {
    const [sx, sy] = w2s(D.start.x, D.start.z);
    c.strokeStyle = '#fff';
    c.lineWidth = 1.5 * mapDpr;
    c.beginPath();
    c.moveTo(sx - 6 * mapDpr, sy);
    c.lineTo(sx + 6 * mapDpr, sy);
    c.moveTo(sx, sy - 6 * mapDpr);
    c.lineTo(sx, sy + 6 * mapDpr);
    c.stroke();
    c.fillStyle = '#fff';
    c.fillText('start', sx, sy - 9 * mapDpr);
  }
  {
    const [sx, sy] = w2s(B.x, B.z);
    c.save();
    c.translate(sx, sy);
    c.rotate(-B.h);
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(0, -9 * mapDpr);
    c.lineTo(5 * mapDpr, 7 * mapDpr);
    c.lineTo(-5 * mapDpr, 7 * mapDpr);
    c.fill();
    c.restore();
  }
  {
    c.save();
    c.translate(26 * mapDpr, 26 * mapDpr);
    c.rotate((D.sail.windDir * Math.PI) / 180);
    c.strokeStyle = c.fillStyle = '#e7b667';
    c.lineWidth = 2 * mapDpr;
    c.beginPath();
    c.moveTo(0, -15 * mapDpr);
    c.lineTo(0, 12 * mapDpr);
    c.stroke();
    c.beginPath();
    c.moveTo(0, 15 * mapDpr);
    c.lineTo(-5 * mapDpr, 6 * mapDpr);
    c.lineTo(5 * mapDpr, 6 * mapDpr);
    c.fill();
    c.restore();
    c.fillStyle = '#e7b667';
    c.fillText('wind', 26 * mapDpr, 52 * mapDpr);
  }
}
function fitView() {
  view.fit = 1;
  const P = D.objs.filter(o => o.t === 'island');
  let x0 = D.start.x,
    x1 = D.start.x,
    z0 = D.start.z,
    z1 = D.start.z;
  P.forEach(o => {
    x0 = Math.min(x0, o.x - o.r);
    x1 = Math.max(x1, o.x + o.r);
    z0 = Math.min(z0, o.z - o.r);
    z1 = Math.max(z1, o.z + o.r);
  });
  const r = map.getBoundingClientRect(),
    w = r.width || 360,
    h = r.height || 220;
  view.cx = (x0 + x1) / 2;
  view.cz = (z0 + z1) / 2;
  view.s = clamp(Math.min(w / (x1 - x0 + 120), h / (z1 - z0 + 120)), 0.03, 3);
}
function pick(px, py) {
  const [x, z] = s2w(px, py),
    slop = 16 / view.s;
  let best = null,
    bd = 1e9;
  const order = { rock: 0, buoy: 0, story: 1, island: 2, current: 3, mood: 4 };
  for (const o of D.objs) {
    const d = Math.hypot(x - o.x, z - o.z),
      r =
        o.t === 'rock' || o.t === 'buoy' ? slop : Math.max(slop, (o.r || 10) * (o.t === 'island' ? 1.05 : 1));
    if (d > r) continue;
    const sc = order[o.t] * 1e6 + d;
    if (sc < bd) {
      bd = sc;
      best = o;
    }
  }
  return best;
}
const mp = new Map();
let mDrag = null,
  pinch = 0;
map.addEventListener('pointerdown', e => {
  map.setPointerCapture(e.pointerId);
  const r = map.getBoundingClientRect(),
    px = e.clientX - r.left,
    py = e.clientY - r.top;
  mp.set(e.pointerId, [px, py]);
  if (mp.size === 2) {
    const [a, b] = [...mp.values()];
    pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
    mDrag = null;
    return;
  }
  const o = pick(px, py);
  mDrag = { px, py, moved: 0, o: o && o === sel ? o : null, hit: o };
});
map.addEventListener('pointermove', e => {
  if (!mp.has(e.pointerId)) return;
  const r = map.getBoundingClientRect(),
    px = e.clientX - r.left,
    py = e.clientY - r.top,
    old = mp.get(e.pointerId);
  mp.set(e.pointerId, [px, py]);
  if (mp.size === 2) {
    const [a, b] = [...mp.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch > 0) view.s = clamp((view.s * d) / pinch, 0.03, 3);
    pinch = d;
    drawMap();
    return;
  }
  if (!mDrag) return;
  const dx = px - old[0],
    dy = py - old[1];
  mDrag.moved += Math.abs(dx) + Math.abs(dy);
  if (mDrag.moved < 6) return;
  if (mDrag.o) {
    mDrag.o.x = Math.round(mDrag.o.x + dx / view.s);
    mDrag.o.z = Math.round(mDrag.o.z + dy / view.s);
    syncWorld();
    saveSoon();
  } else {
    view.cx -= dx / view.s;
    view.cz -= dy / view.s;
  }
  drawMap();
});
const mUp = e => {
  mp.delete(e.pointerId);
  pinch = 0;
  if (mDrag && mDrag.moved < 6) {
    sel = mDrag.hit || null;
    drawProps();
    drawMap();
  } else if (mDrag && mDrag.o) drawProps();
  if (mp.size === 0) mDrag = null;
};
map.addEventListener('pointerup', mUp);
map.addEventListener('pointercancel', mUp);
map.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    view.s = clamp(view.s * (e.deltaY < 0 ? 1.15 : 0.87), 0.03, 3);
    drawMap();
  },
  { passive: false }
);
const NAMES_A = [
    'Har',
    'Ské',
    'Low',
    'Mar',
    'Tor',
    'Ash',
    'Wen',
    'Brí',
    'Oss',
    'Kel',
    'Dun',
    'Fal',
    'Grey',
    'Salt',
    'Gull',
    'Thorn',
    'Mor',
    'Ves',
    'Black',
    'Long'
  ],
  NAMES_B = [
    'row',
    'ness',
    'holm',
    'wick',
    'mere',
    'a',
    'ey',
    'stack',
    'skerry',
    'hythe',
    'combe',
    'reach',
    ' Rock',
    ' Tooth',
    ' Sister',
    ' Ring',
    ' Comb',
    ' Hand'
  ];
const nameFor = rg => NAMES_A[Math.floor(rg() * NAMES_A.length)] + NAMES_B[Math.floor(rg() * NAMES_B.length)];
function randIsland(rg, x, z) {
  const r = Math.round(55 + rg() * 85),
    shape = SHAPES[Math.floor(Math.pow(rg(), 1.25) * SHAPES.length)],
    pals = ['green', 'green', 'sand', 'rock', 'snow', 'dark'],
    feats = [
      'none',
      'none',
      'lighthouse',
      'village',
      'village',
      'windmill',
      'ruin',
      'hut+jetty',
      'stones',
      'jetty'
    ];
  return {
    id: D.nid++,
    t: 'island',
    x: Math.round(x),
    z: Math.round(z),
    name: nameFor(rg),
    seed: Math.floor(rg() * 99999),
    shape,
    r,
    h: Math.round(
      shape === 'atoll' ? 6 + rg() * 6 : shape === 'volcano' ? 42 + rg() * 40 : 10 + rg() * rg() * 45
    ),
    rough: +(0.4 + rg() * 0.6).toFixed(2),
    cliff: +(rg() < 0.4 ? rg() * 0.8 : 0).toFixed(2),
    trees: +(rg() * 0.9).toFixed(2),
    pal: shape === 'volcano' ? (rg() < 0.6 ? 'green' : 'rock') : pals[Math.floor(rg() * pals.length)],
    feat: shape === 'volcano' ? 'none' : feats[Math.floor(rg() * feats.length)],
    land: r > 65 && shape !== 'atoll',
    bay: rg() < 0.45 ? +(0.3 + rg() * 0.6).toFixed(2) : 0,
    lake: rg() < 0.35 ? +(0.5 + rg() * 0.5).toFixed(2) : 0,
    peaks: Math.floor(rg() * 3),
    hue: +((rg() - 0.5) * 0.08).toFixed(3),
    lm: 10,
    lmSeed: 0
  };
}
function addObj(t) {
  const x = Math.round(view.cx),
    z = Math.round(view.cz);
  let o;
  if (t === 'island') o = randIsland(rng(Date.now()), x, z);
  else if (t === 'rock') o = { t, x, z, s: 3 };
  else if (t === 'buoy') o = { t, x, z };
  else if (t === 'current') o = { t, x, z, r: 110, dir: 90, str: 1.5 };
  else if (t === 'story') o = { t, x, z, r: 50, who: '', text: '', once: true };
  else o = { t: 'mood', x, z, r: 260, mood: 'mist' };
  if (!o.id) o.id = D.nid++;
  D.objs.push(o);
  sel = o;
  changed();
  drawProps();
}
{
  const bar = $('addBar');
  ['island', 'rock', 'buoy', 'current', 'story', 'mood'].forEach(t =>
    bar.append(btn('+ ' + t, () => addObj(t)))
  );
  bar.append(
    btn('⊕', () => {
      view.s = clamp(view.s * 1.3, 0.03, 3);
      drawMap();
    }),
    btn('⊖', () => {
      view.s = clamp(view.s / 1.3, 0.03, 3);
      drawMap();
    })
  );
}
function drawProps() {
  const p = $('props');
  p.textContent = '';
  const o = sel;
  const common = el(
    'div',
    { className: 'bar' },
    btn('Boat here', () => {
      const t = o || { x: view.cx, z: view.cz };
      let x = t.x,
        z = t.z;
      if (o && o.t === 'island') {
        x = o.x;
        z = o.z + o.r * 1.5 + 15;
      }
      B.x = x;
      B.z = z;
      B.speed = 0;
      drawMap();
    }),
    btn('Start here', () => {
      D.start.x = Math.round(B.x);
      D.start.z = Math.round(B.z);
      D.start.h = +B.h.toFixed(2);
      changed();
    })
  );
  if (!o) {
    p.append(
      el('div', {
        className: 'note',
        textContent:
          'Tap something on the map to select it, then drag it to move it. Drag the water to pan, pinch to zoom.'
      }),
      common
    );
    return;
  }
  common.append(
    btn('Copy', () => {
      const c = JSON.parse(JSON.stringify(o));
      c.id = D.nid++;
      c.x += Math.round((o.r || 20) * 1.2 + 30);
      if (c.name) c.name += ' II';
      D.objs.push(c);
      sel = c;
      changed();
      drawProps();
    }),
    btn2('Delete', () => {
      D.objs = D.objs.filter(q => q !== o);
      sel = null;
      changed();
      drawProps();
    })
  );
  p.append(el('h4', { textContent: o.t + (o.name ? ' · ' + o.name : '') }), common);
  if (o.t === 'island') {
    p.append(
      fText(o, 'name', 'Name'),
      el(
        'div',
        { className: 'bar' },
        btn('🎲 New shape (reroll seed)', () => {
          o.seed = Math.floor(Math.random() * 99999);
          changed();
          drawProps();
        }),
        btn('🎲 Everything', () => {
          const n = randIsland(rng(Date.now()), o.x, o.z);
          n.id = o.id;
          n.name = o.name;
          Object.assign(o, n);
          changed();
          drawProps();
        })
      ),
      fNum(o, 'seed', 'Seed'),
      fSelect(o, 'shape', 'Shape', SHAPES),
      fSlider(o, 'r', 'Size', 30, 220, 1),
      fSlider(o, 'h', 'Height', 3, 80, 1),
      fSlider(o, 'rough', 'Roughness', 0, 1.5, 0.05),
      fSlider(o, 'cliff', 'Cliffs', 0, 1, 0.05),
      fSlider(o, 'trees', 'Trees', 0, 1.5, 0.05),
      fSelect(o, 'pal', 'Colours', Object.keys(PALS)),
      fSelect(o, 'feat', 'Built on it', FEATS),
      fCheck(o, 'land', 'Can dock here'),
      fSlider(o, 'bay', 'Cove', 0, 1, 0.05),
      fSlider(o, 'lake', 'Lake', 0, 1, 0.05),
      fSlider(o, 'peaks', 'Extra peaks', 0, 4, 1),
      fSlider(o, 'hue', 'Colour shift', -0.1, 0.1, 0.005),
      el('h4', { textContent: 'Landmarks' }),
      fSlider(o, 'lm', 'How many', 0, 20, 1),
      el(
        'div',
        { className: 'bar' },
        btn('\ud83c\udfb2 New landmarks', () => {
          o.lmSeed = (o.lmSeed | 0) + 1;
          changed();
          drawProps();
        })
      ),
      el('div', {
        className: 'note',
        textContent: (() => {
          const e = cache.get(o.id);
          return e && e.lms && e.lms.length
            ? 'On it: ' + e.lms.map(q => q.name.toLowerCase()).join(', ') + '.'
            : 'None placed yet.';
        })()
      })
    );
  }
  if (o.t === 'rock') p.append(fSlider(o, 's', 'Size', 1, 9, 0.5));
  if (o.t === 'current')
    p.append(
      fSlider(o, 'r', 'Radius', 30, 400, 5),
      fSlider(o, 'dir', 'Flows toward (°)', 0, 359, 1),
      fSlider(o, 'str', 'Strength', 0, 5, 0.1)
    );
  if (o.t === 'mood')
    p.append(
      fSlider(o, 'r', 'Radius', 60, 900, 10),
      fSelect(o, 'mood', 'Mood', Object.keys(D.moods)),
      el('div', {
        className: 'note',
        textContent:
          'Inside this circle the sea, sky, fog, waves and wind blend into the chosen mood. Edit the moods themselves in the Look tab.'
      })
    );
  if (o.t === 'story')
    p.append(
      fSlider(o, 'r', 'Radius', 15, 300, 5),
      fText(o, 'who', 'Speaker (optional)'),
      fArea(o, 'text'),
      fCheck(o, 'once', 'Only once'),
      el(
        'div',
        { className: 'bar' },
        btn('Play now', () => say(o.who, o.text))
      )
    );
}
// --- the archipelago generator ---
const GEN = { seed: 7, count: 6, spread: 900 };
function genWorld() {
  const rg = rng(GEN.seed * 7919 + 13),
    keep = D.objs.filter(o => o.t === 'story' || o.t === 'mood' || o.t === 'current'),
    out = [];
  let tries = 0;
  while (out.filter(o => o.t === 'island').length < GEN.count && tries++ < 600) {
    const a = rg() * TAU,
      d = 140 + Math.sqrt(rg()) * GEN.spread,
      x = D.start.x + Math.cos(a) * d,
      z = D.start.z + Math.sin(a) * d,
      o = randIsland(rg, x, z);
    if (
      out.some(q => q.t === 'island' && Math.hypot(q.x - x, q.z - z) < (q.r + o.r) * 1.7 + 60) ||
      Math.hypot(x - D.start.x, z - D.start.z) < o.r * 1.5 + 60
    ) {
      D.nid--;
      continue;
    }
    out.push(o);
    const nr = Math.floor(rg() * 4);
    for (let k = 0; k < nr; k++) {
      const ra = rg() * TAU,
        rd = o.r * (1.25 + rg() * 0.6);
      out.push({
        id: D.nid++,
        t: 'rock',
        x: Math.round(x + Math.cos(ra) * rd),
        z: Math.round(z + Math.sin(ra) * rd),
        s: +(1.5 + rg() * 3.5).toFixed(1)
      });
    }
  }
  for (let k = 0; k < 3; k++) {
    const a = rg() * TAU,
      d = 60 + rg() * GEN.spread * 0.5;
    out.push({
      id: D.nid++,
      t: 'buoy',
      x: Math.round(D.start.x + Math.cos(a) * d),
      z: Math.round(D.start.z + Math.sin(a) * d)
    });
  }
  D.objs = out.concat(keep);
  sel = null;
  named.clear();
  B.x = D.start.x;
  B.z = D.start.z;
  B.h = D.start.h;
  B.speed = 0;
  fitView();
  changed();
  drawProps();
  map.scrollIntoView({ block: 'nearest' });
}
{
  const g = $('gen');
  g.append(
    el('div', {
      className: 'note',
      textContent:
        'Makes a whole new sea of islands from one number. Same seed, same sea. Your story lines, mood regions and currents are kept.'
    }),
    fNum(GEN, 'seed', 'World seed'),
    fSlider(GEN, 'count', 'Islands', 1, 16, 1),
    fSlider(GEN, 'spread', 'Spread (m)', 300, 2500, 50),
    el(
      'div',
      { className: 'bar' },
      btn('🎲 Random seed', () => {
        GEN.seed = Math.floor(Math.random() * 9999);
        g.querySelector('input[type=number]').value = GEN.seed;
      }),
      btn2('Generate new archipelago', genWorld)
    )
  );
}
// --- other tabs ---
function paneSail() {
  const p = $('p-sail'),
    S = D.sail;
  p.textContent = '';
  p.append(
    el('div', {
      className: 'note',
      textContent: 'Changes apply while you sail. The boat keeps moving with this tab open.'
    }),
    el('h4', { textContent: 'Boat' }),
    fSlider(S, 'speed', 'Top speed', 4, 25, 0.5),
    fSlider(S, 'turn', 'Turning', 0.4, 2.5, 0.05),
    fSlider(S, 'trimHelp', 'Sail trim help (0 = all by hand, 1 = automatic)', 0, 1, 0.05),
    fCheck(S, 'races', 'Races on the water'),
    fSlider(S, 'nogo', 'No-go zone (how close to the wind)', 0.4, 1.2, 0.02),
    el('h4', { textContent: 'Prevailing wind' }),
    fSlider(S, 'windDir', 'Wind from (°, 0 = north)', 0, 359, 1),
    fSlider(S, 'windStr', 'Wind strength', 0.1, 1.5, 0.02),
    fSlider(S, 'windWander', 'Wind wander', 0, 1.5, 0.05),
    fSlider(S, 'gustFreq', 'Gusts: how often', 0, 2, 0.05),
    fSlider(S, 'gustStr', 'Gusts: how strong', 0, 1.5, 0.05),
    el('h4', { textContent: 'Water' }),
    fSlider(S, 'wave', 'Wave height (grows with the wind)', 0, 2.5, 0.05),
    fSlider(S, 'current', 'Currents (all)', 0, 3, 0.1),
    el('h4', { textContent: 'Camera' }),
    fSlider(S, 'camDist', 'Distance', 6, 40, 0.5),
    fSlider(S, 'camH', 'Height', 1.5, 20, 0.5)
  );
}
function paneWx() {
  const p = $('p-wx'),
    W = D.wx;
  p.textContent = '';
  const tod = { t: WX.tod };
  p.append(
    el('div', {
      className: 'note',
      textContent:
        'Weather systems drift across the sea on the prevailing wind (set its direction and strength in the Sail tab). Open CHART in the game to see them and their forecast.'
    }),
    fCheck(W, 'on', 'Weather on', () => {
      if (W.on && !WX.cells.length) weatherSeed();
    }),
    fSlider(W, 'count', 'How many systems', 0, 10, 1),
    fSlider(W, 'storm', 'Storminess (how many, how strong)', 0, 1, 0.05),
    fSlider(W, 'wild', 'Storm wildness (seas, lightning, waterspout)', 0, 1.5, 0.05),
    fSlider(W, 'fog', 'Fog banks', 0, 1, 0.05),
    fSlider(W, 'speed', 'How fast they travel', 0.2, 3, 0.1),
    fSlider(W, 'rain', 'Rain', 0, 1, 0.05),
    fSlider(W, 'lee', 'Wind shadow behind islands', 0, 1, 0.05),
    el('h4', { textContent: 'Clock' }),
    fSlider(W, 'dayLen', 'Length of a day (minutes, 0 = no clock)', 0, 60, 1),
    fSlider(tod, 't', 'Time of day now', 0, 0.99, 0.01, () => {
      WX.tod = tod.t;
      W.start = tod.t;
    }),
    el('div', {
      className: 'note',
      textContent: 'With the clock off, the base mood in the Look tab is used all the time.'
    }),
    el('h4', { textContent: 'Make weather here (for testing)' }),
    el(
      'div',
      { className: 'bar' },
      btn('Storm', () => spawnCell('low', B.x + 200, B.z, 0.7)),
      btn('Squall', () => spawnCell('squall', B.x, B.z, 0.7)),
      btn('Fog', () => spawnCell('fog', B.x, B.z, 0.7)),
      btn('Calm high', () => spawnCell('high', B.x, B.z, 0.7)),
      btn('Clear the sky', () => {
        WX.cells.forEach(c => (c.dead = 1));
      }),
      btn('New weather', weatherSeed)
    )
  );
}
let moodEdit = null;
function paneLook() {
  const p = $('p-look');
  p.textContent = '';
  moodEdit = moodEdit && D.moods[moodEdit] ? moodEdit : D.look.mood;
  const m = D.moods[moodEdit],
    pick = { k: moodEdit };
  p.append(
    el('h4', { textContent: 'Whole sea' }),
    fSelect(D.look, 'style', 'Art style', ['toon', 'paint', 'poster']),
    fSelect(D.look, 'mood', 'Base mood', Object.keys(D.moods)),
    fSlider(D.look, 'lines', 'Inked edges on the water (toon)', 0, 1, 0.05),
    fSlider(D.look, 'music', 'Music volume', 0, 1, 0.05),
    el('h4', { textContent: 'The boat' }),
    fColor(D.boat, 'hull', 'Hull', B.paint),
    fColor(D.boat, 'stripe', 'Top strake', B.paint),
    fColor(D.boat, 'bottom', 'Below the waterline', B.paint),
    fColor(D.boat, 'sail', 'Sails', B.paint),
    fColor(D.boat, 'accent', 'Sail head and pennant', B.paint),
    fColor(D.boat, 'coat', 'Oilskin', B.paint),
    fCheck(D.boat, 'crew', 'Helmsman aboard', () => {
      B.paint();
      uiShore();
    }),
    el('h4', { textContent: 'Edit a mood' }),
    fSelect(pick, 'k', 'Mood to edit', Object.keys(D.moods), () => {
      moodEdit = pick.k;
      paneLook();
    }),
    el('div', {
      className: 'note',
      textContent: 'Sail into a mood region (or set it as base mood) to see it change live.'
    }),
    fColor(m, 'sea1', 'Sea: dark band'),
    fColor(m, 'sea2', 'Sea: middle band'),
    fColor(m, 'sea3', 'Sea: light band'),
    fColor(m, 'foam', 'Foam and crest lines'),
    fColor(m, 'dark', 'Gust patches'),
    fColor(m, 'skyTop', 'Sky: top'),
    fColor(m, 'skyHor', 'Sky: horizon'),
    fColor(m, 'fog', 'Haze'),
    fColor(m, 'tint', 'Light on land and boat'),
    fSlider(m, 'fogDist', 'How far you see (m)', 80, 1200, 10),
    fSlider(m, 'wave', 'Waves ×', 0, 3, 0.05),
    fSlider(m, 'wind', 'Wind ×', 0, 2.5, 0.05),
    fSlider(m, 'stars', 'Stars', 0, 1, 0.05),
    fSlider(m, 'sun', 'Sun', 0, 1, 0.05),
    el(
      'div',
      { className: 'bar' },
      btn2('Reset this mood', () => {
        if (MOODS0[moodEdit]) D.moods[moodEdit] = JSON.parse(JSON.stringify(MOODS0[moodEdit]));
        changed();
        paneLook();
      })
    )
  );
}
function paneStory() {
  const p = $('p-story');
  p.textContent = '';
  p.append(
    el('div', {
      className: 'note',
      textContent: 'Each line plays when the boat sails into its circle. Move the circles on the Map tab.'
    }),
    el(
      'div',
      { className: 'bar' },
      btn('+ New line at the boat', () => {
        D.objs.push({
          id: D.nid++,
          t: 'story',
          x: Math.round(B.x),
          z: Math.round(B.z),
          r: 50,
          who: '',
          text: '',
          once: true
        });
        changed();
        paneStory();
      })
    )
  );
  D.objs
    .filter(o => o.t === 'story')
    .forEach((o, i) => {
      p.append(
        el(
          'div',
          { className: 'card' },
          el('h4', { textContent: 'Line ' + (i + 1) + '  ·  at ' + o.x + ', ' + o.z }),
          fText(o, 'who', 'Speaker (optional)'),
          fArea(o, 'text'),
          fSlider(o, 'r', 'Radius', 15, 300, 5),
          fCheck(o, 'once', 'Only once'),
          el(
            'div',
            { className: 'bar' },
            btn('Play now', () => say(o.who, o.text)),
            btn('Show on map', () => {
              sel = o;
              view.cx = o.x;
              view.cz = o.z;
              showTab('map');
            }),
            btn2('Delete', () => {
              D.objs = D.objs.filter(q => q !== o);
              changed();
              paneStory();
            })
          )
        )
      );
    });
}
function paneData() {
  const p = $('p-data');
  p.textContent = '';
  const ta = el('textarea', {
      value: JSON.stringify(D),
      style: 'min-height:120px;font:11px ui-monospace,monospace'
    }),
    msg = el('div', { className: 'note' });
  p.append(
    el('div', {
      className: 'note',
      textContent:
        "Everything you change is saved on this device automatically. To make your version the game's built-in default, copy this text and send it to Claude."
    }),
    ta,
    el(
      'div',
      { className: 'bar' },
      btn('Copy', () => {
        ta.select();
        (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(
          () => (msg.textContent = 'Copied.'),
          () => {
            msg.textContent = 'Select the text and copy it by hand.';
          }
        );
      }),
      btn('Load what is in the box', () => {
        try {
          const j = JSON.parse(ta.value);
          if (!j || !Array.isArray(j.objs)) throw 0;
          D = fixData(j);
          sel = null;
          fired.clear();
          changed();
          msg.textContent = 'Loaded.';
        } catch (e) {
          msg.textContent = 'That text is not valid game data.';
        }
      }),
      btn2('Reset everything to default', () => {
        D = defaultData();
        sel = null;
        fired.clear();
        named.clear();
        B.x = D.start.x;
        B.z = D.start.z;
        B.h = D.start.h;
        changed();
        paneData();
      })
    ),
    msg
  );
}

// ---------- the lines document: everything people say, editable here ----------
function paneLines() {
  const p = $('p-lines');
  p.textContent = '';
  const ta = el('textarea', {
      value: LINES.src,
      spellcheck: false,
      style: 'min-height:58vh;font:12px/1.45 ui-monospace,monospace;white-space:pre'
    }),
    msg = el('div', { className: 'note' });
  p.append(
    el('div', {
      className: 'note',
      textContent:
        'Everything islanders, markets and quest givers say. A [section] starts a list, one line each. Words in {brackets} are filled in by the game. Your changes are kept on this device; send the text to Claude to make it the built-in version.'
    }),
    ta,
    el(
      'div',
      { className: 'bar' },
      btn('Save', () => {
        try {
          localStorage.setItem('opensea.lines', ta.value);
        } catch (e) {}
        linesUse(ta.value);
        msg.textContent = 'Saved. ' + Object.keys(LINES.sec).length + ' sections.';
      }),
      btn('Back to built-in', () => {
        try {
          localStorage.removeItem('opensea.lines');
        } catch (e) {}
        linesUse(LINES.def);
        ta.value = LINES.src;
        msg.textContent = 'Using the built-in lines again.';
      }),
      btn('Copy', () => {
        ta.select();
        (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(
          () => (msg.textContent = 'Copied.'),
          () => {
            msg.textContent = 'Select the text and copy it by hand.';
          }
        );
      })
    ),
    msg
  );
}
