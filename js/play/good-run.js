// =====================================================================
//  A GOOD RUN: the loop under the sailing. Good moves fill a gold ring round the compass; a full ring is yours to spend.
//    good moves     a gust caught, a tack, the sail singing, a surf, a carve, a close shave, a leap off a crest, a line of glass floats, a swing on the rope (play/rope.js), a clean start (play/race-craft.js)
//    the chain      one good move after another, within CHAIN seconds: each a note higher and worth more (the little number on the compass).
//                   The same trick twice in a row counts for less. When the chain ends it pays a few coins
//    let her run    the gold sail button, only there when the ring is full (key G): she leaps, and flies for RUN seconds
//    a carve        hold the helm hard over at speed, let it go: she shoots out of the turn
//    glass floats   a winding line of them on open water, now and then: something to steer for between places
//  Nothing here talks (one hint, the first time). It keeps out of lessons, guardians, the ending and harbours.
// =====================================================================
saveDefaults({ run: { told: 0, n: 0, best: 0, floats: 0, lines: 0 } });
const GRUN = { CHAIN: 16, RUN: 4.6, m: 0, n: 0, t: 0, last: '', run: 0, v0: 0, hop: null, hopCd: 0, carve: 0, carveCd: 0, near: null, nearT: 0, shaved: new Map(), css: '', was: {}, crest: 0 };
const GRUN_NOTES = [62, 66, 69, 71, 74, 78, 81, 83, 86, 90, 93];
// what each move puts in the ring (a full ring is 1)
const GRUN_PAY = { gust: 0.12, tack: 0.16, sing: 0.14, surf: 0.16, carve: 0.1, shave: 0.16, leap: 0.12, floats: 0.2, buoy: 0.1, sling: 0.2, start: 0.2 };
const grunOff = () =>
  !!(B.anchor || CAP.t > 0 || DOCK.on || CUT.on || GD.on || END.ph || CRS.on || (typeof HBR !== 'undefined' && HBR.e) || (typeof MENU !== 'undefined' && (MENU.title || MENU.paused)));
// ---------- the ring, the number, the button ----------
const grunRing = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
for (const [k, v] of Object.entries({ r: 29, fill: 'none', stroke: '#f0b93a', 'stroke-width': 4.2, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': '0 200', transform: 'rotate(-90)', id: 'grunRing' })) grunRing.setAttribute(k, v);
$('wind').insertBefore(grunRing, $('windArrow'));
const grunNum = document.createElement('div');
grunNum.id = 'grunN';
const grunBtn = document.createElement('button');
grunBtn.className = 'rb';
grunBtn.id = 'bRun';
grunBtn.title = 'Let her run';
grunBtn.innerHTML = '<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 3v13M11 4c5 2.500 8 6.500 8.500 11H11M8.500 8L5 15h3.500zM4 18.500h15l-2 2.500H6.500zM1.500 7h4M1 11h3"/></svg>';
document.body.append(grunNum, grunBtn);
{
  const st = document.createElement('style');
  st.textContent =
    '#grunRing{transition:stroke-dasharray .35s ease-out}#wind.full{filter:drop-shadow(0 0 7px #ffcf5e)}' +
    '#grunN{position:fixed;left:55px;top:54px;min-width:15px;height:24px;padding:0 5px;border-radius:13px;border:1.5px solid var(--ink);background:#f0b93a;color:var(--ink);font:15px/23px var(--fsc);text-align:center;opacity:0;transition:opacity .5s;pointer-events:none;z-index:4}#grunN.on{opacity:1}#grunN.hit{animation:grunHit .32s ease-out}@keyframes grunHit{0%{transform:scale(1.75)}100%{transform:scale(1)}}' +
    'html body #bRun{display:none;right:14px;bottom:222px;width:64px;height:64px;min-width:64px;border-radius:32px;padding:0;align-items:center;justify-content:center;background:#f0b93a;z-index:5}html body #bRun.on{display:flex;opacity:1!important;color:var(--ink);background:#f0b93a;border-color:var(--ink);animation:grunIn .45s cubic-bezier(.2,1.7,.5,1),grunBeat 1.5s .5s ease-in-out infinite}html body #bRun .ik{width:34px;height:34px}@keyframes grunIn{from{transform:scale(0)}}@keyframes grunBeat{50%{transform:scale(1.07);box-shadow:0 0 20px #ffcf5e}}' +
    'body:is(.titleOn,.cutOn,.spyOn) :is(#grunN,#bRun){display:none!important}';
  document.head.append(st);
}
function grunDraw() {
  const full = GRUN.m >= 1 && !GRUN.run,
    v = GRUN.run ? GRUN.run / GRUN.RUN : GRUN.m,
    on = !grunOff(),
    k = (on ? Math.round(v * 60) : 0) + (full && on ? 'f' : '') + (on && GRUN.n > 1 ? GRUN.n : '');
  if (k === GRUN.css) return;
  GRUN.css = k;
  grunRing.setAttribute('stroke-dasharray', on && v > 0.01 ? (Math.min(1, v) * 100).toFixed(1) + ' 200' : '0 200');
  grunRing.style.opacity = on && v > 0.01 ? 1 : 0;
  $('wind').classList.toggle('full', full && on);
  grunBtn.classList.toggle('on', full && on);
  grunNum.classList.toggle('on', on && GRUN.n > 1);
  if (GRUN.n > 1) grunNum.textContent = '×' + GRUN.n;
}
// ---------- a good move ----------
function grunMove(kind, k) {
  if (grunOff()) return;
  const again = kind === GRUN.last && GRUN.t > 0;
  GRUN.n = GRUN.t > 0 ? GRUN.n + (again ? 0 : 1) : 1;
  GRUN.t = GRUN.CHAIN;
  GRUN.last = kind;
  const full = GRUN.m >= 1;
  if (!GRUN.run) GRUN.m = Math.min(1, GRUN.m + (GRUN_PAY[kind] || 0.1) * (k || 1) * (again ? 0.4 : 1) * (1 + 0.1 * Math.min(6, GRUN.n - 1)));
  B.flow = Math.min(1, (B.flow || 0) + 0.08);
  const i = Math.min(GRUN_NOTES.length - 1, GRUN.n - 1);
  hum(GRUN_NOTES[i], 0, 0.06, 0.45);
  if (i > 1) setTimeout(() => hum(GRUN_NOTES[i] + 12, 0, 0.022, 0.4), 70);
  buzz(12 + 2 * Math.min(8, GRUN.n));
  grunNum.classList.remove('hit');
  void grunNum.offsetWidth;
  grunNum.classList.add('hit');
  if (!full && GRUN.m >= 1) {
    [74, 78, 81, 86].forEach((m, q) => setTimeout(() => hum(m, 0, 0.055, 0.7), 160 + q * 85));
    setTimeout(() => buzz([20, 60, 30]), 200);
    if (!LOG.run.told) {
      LOG.run.told = 1;
      saveLogSoon();
      hint('the ring is gold · tap the sail and let her run');
    }
  }
}
// the chain is over: a few coins, and a word when it was your best
function grunEnd() {
  const n = GRUN.n;
  GRUN.n = 0;
  if (n < 3) return;
  const pay = Math.min(12, n);
  coins(pay);
  LOG.ledger.market = Math.max(0, (LOG.ledger.market || 0) - pay); // (the purse files a payment without a reason under the market)
  LOG.ledger.seam = (LOG.ledger.seam || 0) + pay;
  hum(74, 0.2, 0.04, 0.3);
  setTimeout(() => hum(81, 0.2, 0.045, 0.5), 110);
  if (n > (LOG.run.best || 0)) {
    LOG.run.best = n;
    if (n >= 5 && !dirBusy()) say('', n + ' good moves in a row. Your best yet.');
  }
}
// ---------- let her run ----------
function grunGo() {
  if (GRUN.m < 1 || GRUN.run || grunOff()) return false;
  GRUN.m = 0;
  GRUN.run = GRUN.RUN;
  GRUN.v0 = Math.min(18.5, Math.max(11.5, B.speed * 1.45));
  B.speed += Math.max(1, (GRUN.v0 - B.speed) * 0.45); // (you feel it under your thumb at once)
  LOG.run.n++;
  boostGo(1.2, GRUN.RUN, 9);
  whoosh(0.42, true);
  feelCrack(0.3);
  thud(0.4);
  buzz([30, 40, 60]);
  GRUN.hop = null;
  GRUN.hopCd = 0;
  grunHop(1.5, 1.05);
  [62, 69, 74, 78, 81].forEach((m, i) => setTimeout(() => hum(m, 0, 0.06, 0.9), i * 60));
  B.hero && B.hero.g && (B.hero.whistling = 0);
  return true;
}
grunBtn.onclick = grunGo;
addEventListener('keydown', e => {
  if (e.code === 'KeyE' && !e.shiftKey && !e.repeat && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) grunGo();
});
// off the water for a moment, and down again with a splash
function grunHop(h, T) {
  if (GRUN.hop || GRUN.hopCd > 0) return;
  GRUN.hop = { h, T, t: 0 };
  GRUN.hopCd = 7;
  for (const s of [-1, 1]) splash(B.x + Math.cos(B.h) * s, B.z - Math.sin(B.h) * s, 0.35);
}
{
  const _su = sailUpdate;
  sailUpdate = function (dt) {
    const r = _su.apply(this, arguments),
      H = GRUN.hop;
    if (H) {
      const u = H.t / H.T;
      boat.position.y += H.h * 4 * u * (1 - u);
      boat.rotation.x += 0.13 * H.h * Math.cos(Math.PI * Math.min(1, u)) * Math.min(1, u * 5) * Math.min(1, (1 - u) * 6);
    }
    return r;
  };
}
function grunLand(h) {
  const fx = -Math.sin(B.h),
    fz = -Math.cos(B.h);
  for (const s of [-1, 1]) for (const q of [0.6, 2.4]) splash(B.x + fx * q + fz * s * -1.1, B.z + fz * q + fx * s * 1.1, 0.3 + 0.25 * h);
  thud(0.25 + 0.2 * h);
  buzz(h > 1 ? 55 : 30);
  B.vy = (B.vy || 0) - 2.2 * h; // (she sinks in, and comes up)
}
// ---------- glass floats ----------
const GFL = { t: 26, L: null, m: null, geo: null };
const GFL_COL = { king: '#4fa88f', witch: '#8a7bd0', drown: '#4c9fc4', murk: '#9ab86a', ember: '#e08a4a', sleep: '#c9a8dc', frost: '#8fd0e0' };
function gflMesh(c) {
  return prop(31, K => {
    lilBody(K, [[-0.62, 0.3, 0.02, 0.02], [-0.5, 0.3, 0.36, 0.36], [-0.18, 0.3, 0.6, 0.6], [0.18, 0.3, 0.6, 0.6], [0.5, 0.3, 0.36, 0.36], [0.62, 0.3, 0.02, 0.02]], 8, (i, k) => (i === 1 && k < 2 ? pShade(c, 1.5) : pShade(c, 0.9 + 0.12 * ((i + k) % 3))), pShade(c, 0.7));
    // the net round it, and the eye it hung from
    const ring = f => K.beam([...Array(9)].map((_, i) => f((i / 8) * TAU)), [0.045, 0.045], 3, '#b08a55', [0.3, 1, 0.2]);
    ring(a => [Math.cos(a) * 0.64, 0.3 + Math.sin(a) * 0.64, 0]);
    ring(a => [0, 0.3 + Math.sin(a) * 0.66, Math.cos(a) * 0.66]);
    K.beam([[0, 0.92, 0], [0.05, 1.12, 0.03]], [0.07, 0.03], 3, '#b08a55', [1, 0, 0]);
  });
}
const gflFree = (x, z) => groundH(x, z) < -2.4 && ![...ROCKS, ...STACKS, ...BUOYS].some(e => Math.hypot(x - e.o.x, z - e.o.z) < (e.o.s || 1) * 1.35 + 9);
// a winding line ahead, the way you are going; false when there is no room for it here
function gflLay() {
  const h0 = B.h + (Math.random() - 0.5) * 0.3,
    fx = -Math.sin(h0),
    fz = -Math.cos(h0),
    w = (Math.random() < 0.5 ? -1 : 1) * (9 + 5 * Math.random()),
    P = [];
  for (let i = 0; i < 7; i++) {
    const d = 75 + i * 21,
      s = Math.sin(i * 1.05) * w,
      x = B.x + fx * d - fz * s,
      z = B.z + fz * d + fx * s;
    if (!gflFree(x, z)) return false;
    P.push({ x, z, ph: Math.random() * 6 });
  }
  const c = GFL_COL[seaAt(B.x, B.z)] || GFL_COL.king;
  GFL.geo = GFL.geo || {};
  const src = BAKE.off && (GFL.geo[c] = GFL.geo[c] || gflMesh(c));
  for (const p of P) {
    p.m = bakedCrowd('glass float', c) || new THREE.Mesh(src.geometry, src.material);
    p.g = gdGlow(0xffd98a, 3.6);
    p.g.material.opacity = 0.3;
    p.m.add(p.g);
    p.g.position.y = 0.4;
    p.m.visible = false;
    scene.add(p.m);
  }
  GFL.L = { P, n: 0, i: 0, t: 0, fx, fz };
  return true;
}
function gflClear() {
  if (GFL.L) for (const p of GFL.L.P) if (p.m) { scene.remove(p.m); p.g.material.dispose(); }
  GFL.L = null;
}
function gflTick(dt) {
  const L = GFL.L;
  if (!L) {
    if (grunOff() || dirBusy() || B.speed < 2.5 || !Object.keys(LOG.visited).length) return;
    if ((GFL.t -= dt) > 0) return;
    // (not straight into the wind: nobody can sail that line)
    GFL.t = Math.abs(wrapA(B.h - WIND.wf)) > D.sail.nogo && gflLay() ? 1 : 6;
    return;
  }
  L.t += dt;
  let left = 0;
  for (const p of L.P) {
    if (!p.m) continue;
    const dx = p.x - B.x,
      dz = p.z - B.z,
      d = Math.hypot(dx, dz);
    if (p.got !== undefined) {
      // aboard: a small arc into the boat
      p.got += dt * 2.6;
      const u = Math.min(1, p.got);
      p.m.position.set(p.x + (B.x - p.x) * u, p.y + 3.4 * u * (1 - u) * 2 + 1 * u, p.z + (B.z - p.z) * u);
      p.m.scale.setScalar(1.65 - 1.3 * u);
      p.g.material.opacity = 0.9 * (1 - u);
      if (u >= 1) {
        scene.remove(p.m);
        p.g.material.dispose();
        p.m = null;
      }
      continue;
    }
    left++;
    p.y = seaY(p.x, p.z) - 0.05;
    p.m.visible = d < 210;
    p.m.scale.setScalar(1.65 * Math.min(1, L.t * 1.5));
    p.m.position.set(p.x, p.y, p.z);
    p.m.rotation.set(0.28 * Math.sin(time * 1.3 + p.ph), p.ph, 0.28 * Math.cos(time * 1.1 + p.ph));
    p.g.material.opacity = (0.24 + 0.14 * Math.sin(time * 2.4 + p.ph)) * (0.6 + 0.8 * DARK);
    if (d < 6.5 && !grunOff()) {
      p.got = 0;
      L.n++;
      LOG.run.floats++;
      splash(p.x, p.z, 0.16);
      ping(mtof(GRUN_NOTES[Math.min(L.n + 1, 10)]));
      buzz(14);
      B.speed += 0.35;
      if (!GRUN.run) GRUN.m = Math.min(0.99, GRUN.m + 0.035);
      if (GRUN.t > 0) GRUN.t = GRUN.CHAIN;
      if (L.n === L.P.length) {
        LOG.run.lines++;
        coins(8);
        LOG.ledger.market = Math.max(0, (LOG.ledger.market || 0) - 8);
        LOG.ledger.sea = (LOG.ledger.sea || 0) + 8;
        boostGo(1.3, 2.4, 4);
        whoosh(0.25, true);
        grunMove('floats', 1.4);
      } else if (L.n === 4) grunMove('floats', 0.6);
    }
  }
  const e = L.P[L.P.length - 1],
    past = (B.x - e.x) * L.fx + (B.z - e.z) * L.fz;
  if (!L.P.some(p => p.m) || past > 45 || L.t > 110 || Math.hypot(B.x - e.x, B.z - e.z) > 330 || END.ph || GD.on) {
    gflClear();
    GFL.t = 38 + Math.random() * 34;
  }
}
// ---------- every frame: spot the good moves ----------
SEA_TICKS.push(dt => {
  const off = grunOff(),
    W = GRUN.was;
  if (GRUN.hopCd > 0) GRUN.hopCd -= dt;
  if (GRUN.hop && (GRUN.hop.t += dt) >= GRUN.hop.T) {
    const h = GRUN.hop.h;
    GRUN.hop = null;
    grunLand(h);
  }
  if (GRUN.run > 0) {
    GRUN.run = Math.max(0, GRUN.run - dt);
    const k = Math.min(1, GRUN.run / 1.2);
    if (B.speed < GRUN.v0 && !off) B.speed += (GRUN.v0 - B.speed) * Math.min(1, dt * 3.2 * k);
    if (Math.random() < dt * 5) bowSpray(1);
    B.trimK = Math.max(B.trimK, 0.85);
  }
  gflTick(dt);
  if (off) {
    GRUN.t = GRUN.n = GRUN.carve = 0;
    GRUN.near = null;
    grunDraw();
    return;
  }
  // (while the sail sings, or a line of floats lies ahead, the chain hangs on)
  if (GRUN.t > 0 && (GRUN.t -= dt * ((B.sweet || 0) > 0.95 || (GFL.L && GFL.L.n) ? 0.35 : 1)) <= 0) grunEnd();
  // a gust with the sail working; the sail singing; a wave ridden
  if (B.gB > 0.5 && !W.g && (B.luffT || 0) < 0.3 && B.speed > 2) grunMove('gust');
  W.g = B.gB > 0.5 || (W.g && B.gB > 0.25);
  if ((B.sweet || 0) >= 0.999 && !W.s) grunMove('sing');
  W.s = (B.sweet || 0) > 0.6 && (W.s || B.sweet >= 0.999);
  if (B.ride > 1.6 && !W.r) grunMove('surf');
  W.r = B.ride > 1.6;
  // a carve: hard over at speed, then let go
  if (GRUN.carveCd > 0) GRUN.carveCd -= dt;
  const hard = Math.abs(B.hv) > 0.6 && B.speed > 4.5 && Math.abs(B.lean) > 0.6 && B.knock <= 0;
  if (hard && GRUN.carveCd <= 0) {
    if ((GRUN.carve += dt) > 0.35 && Math.random() < dt * 9) splash(B.x + Math.sin(B.h) * 1.6 + Math.cos(B.h) * Math.sign(B.hv) * 1.3, B.z + Math.cos(B.h) * 1.6 - Math.sin(B.h) * Math.sign(B.hv) * 1.3, 0.2);
  } else if (GRUN.carve > 0) {
    if (GRUN.carve > 0.75 && Math.abs(B.lean) < 0.45) {
      const c = Math.min(1.8, GRUN.carve);
      boostGo(0.7 + 0.6 * c, 1.9, 2 + 1.5 * c);
      whoosh(0.16 + 0.07 * c, true);
      GRUN.carveCd = 5;
      grunMove('carve', 0.7 + 0.4 * c);
      GRUN.carve = 0;
    } else GRUN.carve = Math.max(0, GRUN.carve - dt * 3);
  }
  // a leap off a crest: fast, over the top of a real wave
  const up = B.pitch || 0;
  if (up > 0.07) GRUN.crest = 0.9;
  else if (GRUN.crest > 0) {
    GRUN.crest -= dt;
    if (up < -0.015 && B.speed > 8.2 && (WV.big || 0) > 0.9 && GRUN.hopCd <= 0) {
      GRUN.crest = 0;
      grunHop(Math.min(1.1, 0.35 + 0.05 * (B.speed - 8) + 0.12 * WV.big), 0.8);
      grunMove('leap');
    }
  }
  // a close shave: past a rock with room for a cat
  if (B.hitCd > 0.8) GRUN.near = null;
  if (GRUN.near) {
    const e = GRUN.near,
      d = Math.hypot(B.x - e.o.x, B.z - e.o.z) - (e.o.s * 1.35 + 0.9);
    if (d > 7) {
      GRUN.near = null;
      GRUN.shaved.set(e.o, time);
      whoosh(0.2, false);
      grunMove('shave');
    }
  } else if (B.speed > 5 && B.hitCd <= 0 && (GRUN.nearT -= dt) < 0) {
    GRUN.nearT = 0.1;
    for (const A of [ROCKS, STACKS])
      for (const e of A) {
        const r = e.o.s * 1.35 + 0.9 + 4.2,
          dx = B.x - e.o.x,
          dz = B.z - e.o.z;
        if (dx < r && dx > -r && dz < r && dz > -r && dx * dx + dz * dz < r * r && time - (GRUN.shaved.has(e.o) ? GRUN.shaved.get(e.o) : -99) > 60) GRUN.near = e;
      }
  }
  // (an empty ring stays empty; a part-full one keeps for the day)
  grunDraw();
});
// a tack, as seamanship.js judges it
{
  const _sa = seamAdd;
  seamAdd = function (n, word) {
    if (word === 'Clean tack!') grunMove('tack', 1.2);
    else if (word === 'Good tack') grunMove('tack', 0.8);
    return _sa.apply(this, arguments);
  };
}
