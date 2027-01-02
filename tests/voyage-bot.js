// the sailor inside the page (see voyage.js). Plays the whole story by the game's own buttons, marks and cards.
// styles: how this one sails. trim: 'good' | 'hands' (never touches the sail) ; reef: at what wind (99 = never); fix: repairs below this hull;
//  jobs: takes cargo wherever it can; wander: extra islands per sea; wrong: chance of the wrong wisp; pay: pays pirates and tolls; buy: spends at the shipwright; slow: reads everything
window.STYLES = {
  steady: { trim: 'good', reef: 1.05, fix: 60, jobs: .4, wander: 0, wrong: .05, pay: 0, buy: 1 },
  careful: { trim: 'good', reef: .85, fix: 85, jobs: .3, wander: 0, wrong: 0, pay: 1, buy: 1 },
  reckless: { trim: 'good', reef: 99, fix: 20, jobs: .2, wander: 0, wrong: .3, pay: 0, buy: 0 },
  hands: { trim: 'hands', reef: 99, fix: 50, jobs: .2, wander: 0, wrong: .15, pay: 0, buy: 0 },
  trader: { trim: 'good', reef: 1.0, fix: 65, jobs: 1, wander: 1, wrong: .1, pay: 1, buy: 1 },
  explorer: { trim: 'good', reef: 1.0, fix: 60, jobs: .3, wander: 3, wrong: .1, pay: 0, buy: 1 },
  rusher: { trim: 'good', reef: 1.15, fix: 35, jobs: 0, wander: 0, wrong: .02, pay: 0, buy: 0 }
};
window.V = { S: null, log: [], ph: [], t: 0, stuck: [], n: {}, wrongs: 0, caps: 0, hullLow: 100, quiet: 0, quietMax: 0, becalm: 0, slowT: 0, up: 0, rescue: 0, hold: 0, dn: {}, money: [], hist: [], errs: [], done: false, objs: [], hb: {} };
const vlog = (k, t) => V.log.push([Math.round(time), k, String(t).slice(0, 170), typeof seaAt === 'function' ? seaAt(B.x, B.z) : '']);
{
  const ev = () => (V.quiet = 0);
  const _s = say; say = function (w, t) { if (t) { vlog('say', (w ? w + ': ' : '') + t); ev(); } return _s.apply(this, arguments); };
  const _n = sayNow; sayNow = function (w, t) { if (t) { vlog('now', (w ? w + ': ' : '') + t); ev(); } return _n.apply(this, arguments); };
  const _h = hint; hint = function (t) { if (t) vlog('hint', t); return _h.apply(this, arguments); };
  const _b = evBegin; evBegin = function (id, t) { if (t) { vlog('EV', id + ': ' + (typeof t === 'function' ? '?' : t)); ev(); } return _b.apply(this, arguments); };
  const _d = evDone; evDone = function (id, win) { const S = EVUI.snap[id]; if (S) vlog('END', id + ' ' + (S.title || '') + ' ' + win + ' coins ' + (LOG.coins - S.coins) + ' hull ' + Math.round(LOG.hull - S.hull) + ' in ' + Math.round(time - S.t0) + 's'); return _d.apply(this, arguments); };
  const _c = capsize; capsize = function (w) { const a = CAP.t; const r = _c.apply(this, arguments); if (CAP.t > 0 && !(a > 0)) { V.caps++; vlog('CAP', w + ' ws ' + WIND.ws.toFixed(2) + ' reef ' + !!B.reef); } return r; };
  const _g = coins; coins = function (n, why) { vlog('coin', n + ' ' + (why || '')); return _g.apply(this, arguments); };
  const _hw = hullWear; hullWear = function (n, why) { const h = LOG.hull; const r = _hw.apply(this, arguments); V.n['wear ' + why] = (V.n['wear ' + why] || 0) + (h - LOG.hull); return r; };
}
window.TG = null; // where the bot steers: {x, z, dock?, slow?, name}
let tack = 1, tackT = 0;
// a way round the land: the shortest path over a grid of 10 m squares, looked up again every few seconds
const WAY = { t: 0, p: null };
const wet = (x, z) => groundH(x, z) < -1.7;
function clearLine(x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 5); for (let i = 1; i < n; i++) if (!wet(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n)) return false; return true; }
function wayTo(T) {
  const d = Math.hypot(T.x - B.x, T.z - B.z), L = Math.min(d - (T.dock ? T.r * .8 : 0), 420), ux = (T.x - B.x) / (d || 1), uz = (T.z - B.z) / (d || 1), ex = B.x + ux * L, ez = B.z + uz * L;
  if (L < 25 || clearLine(B.x, B.z, ex, ez)) return null;
  const C = 10, N = 50, W = N * 2 + 1, id = (i, j) => (i + N) * W + (j + N), G = new Float32Array(W * W).fill(1e9), P = new Int32Array(W * W).fill(-1), done = new Uint8Array(W * W), w = new Int8Array(W * W);
  const ok = (i, j) => { const k = id(i, j); if (!w[k]) { const x = B.x + i * C, z = B.z + j * C; w[k] = wet(x, z) && wet(x + 7, z) && wet(x - 7, z) && wet(x, z + 7) && wet(x, z - 7) ? (wet(x + 24, z) && wet(x - 24, z) && wet(x, z + 24) && wet(x, z - 24) ? 1 : 4) : -1; } return w[k] > 0; };
  const H = [[0, 0, 0]]; G[id(0, 0)] = 0; let best = null, bh = 1e9;
  const h = (i, j) => Math.hypot(ex - B.x - i * C, ez - B.z - j * C) / C;
  for (let n = 0; H.length && n < 9000; n++) {
    let bi = 0; for (let q = 1; q < H.length; q++) if (H[q][0] < H[bi][0]) bi = q;
    const [, i, j] = H.splice(bi, 1)[0], k = id(i, j); if (done[k]) continue; done[k] = 1;
    const hh = h(i, j); if (hh < bh) { bh = hh; best = [i, j]; } if (hh < 2.5) break;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const x = i + a, y = j + b; if (Math.abs(x) > N || Math.abs(y) > N) continue; const q = id(x, y); if (done[q] || (!ok(x, y) && n > 6)) continue; const g = G[k] + Math.hypot(a, b) * Math.max(1, w[q]); if (g < G[q]) { G[q] = g; P[q] = k; H.push([g + h(x, y), x, y]); } }
  }
  const pts = []; for (let k = id(best[0], best[1]); k >= 0; k = P[k]) pts.push({ x: B.x + (((k / W) | 0) - N) * C, z: B.z + ((k % W) - N) * C });
  pts.reverse(); let c = pts[Math.min(2, pts.length - 1)]; for (const q of pts) if (Math.hypot(q.x - B.x, q.z - B.z) < 150 && clearLine(B.x, B.z, q.x, q.z)) c = q; return c;
}
const dTo = p => Math.hypot(p.x - B.x, p.z - B.z);
inX = function () {
  const S = V.S;
  if (V.hdg !== undefined && V.hdg !== null) { const e = wrapA(V.hdg - B.h); return Math.abs(e) < .04 ? 0 : clamp(-e * 2, -1, 1); }
  if (!TG) return 0;
  const g = WAY.p || TG;
  let h = Math.atan2(-(g.x - B.x), -(g.z - B.z));
  const d = dTo(g), row = typeof ROW !== 'undefined' && ROW.on;
  const NG = D.sail.nogo + .1, rel = wrapA(h - WIND.wf);
  tackT -= .05;
  if (!row && Math.abs(rel) < NG && WIND.ws > .12) {
    V.up += .05;
    const leg = clamp((d * .5) / Math.max(2, B.speed), 7, 60);
    if (tackT < 0) { tackT = leg; tack = Math.abs(rel) > .3 ? (rel >= 0 ? 1 : -1) : -tack; if (tack === window.lastTack) tack = -tack; window.lastTack = tack; }
    h = WIND.wf + tack * NG;
    // (not onto the beach: go about in time)
    const land = q => [14, 26, 38].some(r => !wet(B.x - Math.sin(q) * r, B.z - Math.cos(q) * r));
    if (land(h)) { const o = WIND.wf - tack * NG; if (!land(o)) { tack = -tack; tackT = 5; h = o; } else h = WIND.wf + Math.PI; }
  }
  // keep off the land and the shut weather
  const bad = (q, near) => { for (const r of [12, 28, 50, 80]) { if (r > d + 8 && !near) break; const x = B.x - Math.sin(q) * r, z = B.z - Math.cos(q) * r; if (groundH(x, z) > -1.6) return true; if (!GD.on && gateDepth(x, z) > -25 && gateDepth(x, z) > gateDepth(B.x, B.z)) return true; } return false; };
  if (!WAY.p && bad(h)) { let ok = null; for (const a of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5]) { const q = h + (V.side || 1) * a; if (!bad(q, true) && (row || Math.abs(wrapA(q - WIND.wf)) > NG - .15)) { ok = q; if (Math.sign(a) < 0) V.side = -(V.side || 1); break; } } if (ok !== null) h = ok; }
  const e = wrapA(h - B.h);
  return Math.abs(e) < .04 ? 0 : clamp(-e * 2.2, -1, 1);
};
const btns = (sel, re) => [...document.querySelectorAll(sel)].filter(b => !b.disabled && re.test(b.textContent));
const nearest = L => L.slice().sort((a, b) => dTo(a) - dTo(b))[0];
const isl = n => ISL.find(e => e.o.name === n);
const dockT = e => ({ x: e.o.x, z: e.o.z, dock: e.o.name, r: e.o.r, name: 'dock ' + e.o.name });
// ---------- in harbour ----------
function harbour() {
  const e = HBR.e, S = V.S, first = !V.hb[e.o.name];
  V.hb[e.o.name] = (V.hb[e.o.name] || 0) + 1;
  vlog('DOCK', e.o.name + ' coins ' + LOG.coins + ' hull ' + Math.round(LOG.hull) + ' :: ' + [...document.querySelectorAll('#pnlB .hb b')].map(b => b.textContent).join(', '));
  const re = r => { let b = btns('#pnlB .hb', r)[0]; const m = $('pnlB').querySelector('.hbMore'); if (!b && m) { m.click(); b = btns('#pnlB .hb', r)[0]; if (!b) openHarbour(e); } if (b) b.click(); return !!b; }; // (the rest is a page further: "Around the harbour")
  for (let k = 0, b; k < 30 && (b = $('pnlB').querySelector('.hmOn')); k++) b.click(); // (through everything he has to say)
  if (LOG.hull < S.fix) re(/^.{0,3}Repair/);
  if (first) { re(/Search the island/); re(/Talk to the locals/); }
  re(/^.{0,3}Hand over/);
  // spend: refits, a better ship, sails
  if (S.buy && re(/Your boat/)) {
    for (let k = 0; k < 6; k++) {
      const L = [...document.querySelectorAll('#pnlB .tr')].map(r => ({ r, b: r.querySelector('button'), p: +(r.textContent.match(/(\d+)c/) || [0, 0])[1] })).filter(q => q.b && !q.b.disabled && /^(buy|fit|refit)/i.test(q.b.textContent) && q.p >= 50 && q.p < LOG.coins * .8 && !/spice|tea|silk|pearl/i.test(q.r.textContent));
      if (!L.length) break;
      const q = L[L.length - 1];
      vlog('BUY', q.r.textContent.slice(0, 80));
      q.b.click();
    }
    openHarbour(e);
  }
  if (S.buy && LOG.open >= 3 && LOG.coins > 700 && re(/The old light/)) { const b = btns('#pnlB button', /give|pay|build/i)[0]; if (b) { if (!LOG.light.fifth) { const t = btns('#pnlB button', /Send a fifth/)[0]; if (t) t.click(); } vlog('LIGHT', b.textContent); b.click(); } if (!CUT.on) openHarbour(e); }
  if (re(/Take the crate/)) vlog('JOB', 'Bertel’s crate'); // (the first job: play/first-job.js)
  // the story's own rows
  if (re(/^.{0,4}A passage to/)) return;
  if (/^(Zoutmond)$/.test(e.o.name) && !LOG.vane.won && re(/Royal Regatta: race/)) { vlog('REG', 'race ' + (LOG.vane.races + 1)); V.races = (V.races || 0) + 1; return; }
  const sea = SEA_ORDER[LOG.open - 1], G = GUARD_DEFS[sea];
  if (G && !LOG.guard[sea] && MAIN[sea] === e.o.name && LOG.hull >= Math.min(45, S.fix) && !V.wanderLeft()) {
    const b = [...document.querySelectorAll('#pnlB .hb')].find(q => !q.disabled && q.textContent.includes(G.title));
    if (b) { V.n['try ' + sea] = (V.n['try ' + sea] || 0) + 1; vlog('BOSS', sea + ' try ' + V.n['try ' + sea] + ' hull ' + Math.round(LOG.hull)); b.click(); V.wait = 9; return; }
  }
  // work: a cargo run (two are needed before Vane will race)
  const need = LOG.open === 1 && !LOG.vane.won && regMissions() < VANE_NEED;
  if (!LOG.cargo && (need || Math.random() < S.jobs) && re(/^.{0,3}Jobs/)) {
    const L = [...document.querySelectorAll('#pnlB .tr')].map(r => ({ r, b: r.querySelector('button'), p: +(r.textContent.match(/(\d+)c/) || [0, 0])[1] })).filter(q => q.b && !q.b.disabled && q.b.textContent === 'Take').sort((a, b) => b.p - a.p);
    if (L.length) { vlog('JOB', L[0].r.textContent.slice(0, 110)); L[0].b.click(); if (!HBR.e) return; }
    else V.n.nojob = (V.n.nojob || 0) + 1;
  }
  castOff();
}
V.wanderLeft = () => { const s = SEA_ORDER[LOG.open - 1]; return !V.S.wander || LOG.open > 7 ? 0 : Math.max(0, V.S.wander - ISL.filter(e => e.o.reg === s && !e.o.main && LOG.visited[e.o.name]).length + (s === 'king' ? 2 : 0)); };
// ---------- where to ----------
function goal() {
  const S = V.S, sea = SEA_ORDER[LOG.open - 1], here = seaAt(B.x, B.z);
  V.hdg = null; V.slow = 0; V.anch = false;
  if (END.ph === 'wind') return dockT(isl('Zoutmond'));
  if (NT.on) { V.hdg = NT.h; return null; }
  if (END.ph === 'mael') return END.met === 2 ? { x: END.M.x, z: END.M.z, name: 'the dark' } : { x: END.pipAt.x, z: END.pipAt.z, name: 'Pip' };
  if (END.ph === 'chase') { // round the floes
    const T = { x: END.M.x, z: END.M.z, name: 'Maelstrom' }; const h = Math.atan2(-(T.x - B.x), -(T.z - B.z));
    const hit = q => END.floes.some(F => { const ux = -Math.sin(q), uz = -Math.cos(q), rx = F.x - B.x, rz = F.z - B.z, al = rx * ux + rz * uz; return al > 0 && al < 60 && Math.abs(rx * uz - rz * ux) < F.s + 3; });
    if (hit(h)) for (const a of [.25, -.25, .5, -.5, .8, -.8]) if (!hit(h + a)) return { x: B.x - Math.sin(h + a) * 80, z: B.z - Math.cos(h + a) * 80, name: 'round a floe' };
    return T;
  }
  if (END.ph === 'ice') { const C = END.cracks.find(c => !c.done); if (!C) return null; const W = frozenShip(); if (V.back) { const o = { x: W.x + (C.x - W.x) * 3.4, z: W.z + (C.z - W.z) * 3.4, name: 'back off' }; if (dTo(o) < 14) V.back = 0; else return o; } if (dTo(C) < 11 && B.speed < 2.7) V.back = 1; return { x: C.x, z: C.z, name: 'crack' }; }
  if (END.ph === 'go') { const W = frozenShip(); return { x: W.x, z: W.z, name: 'the Wren' }; }
  if (GD.on === 'witch' && WITCH.pair) { if (WITCH.pair !== V.pair) { V.pair = WITCH.pair; V.pick = Math.random() < S.wrong ? false : true; } return Object.assign({ name: 'wisp' }, (({ x, z }) => ({ x, z }))(WITCH.pair.find(w => w.real === V.pick))); }
  if (GD.on === 'witch' && WITCH.fl) { const F = WITCH.fl, r = !F.tired && WITCH.rings.filter(r => r.on && !r.took && (dTo(r) > 16 || -Math.sin(B.h) * (r.x - B.x) - Math.cos(B.h) * (r.z - B.z) > -2)).sort((a, b) => b.t - a.t)[0]; return { x: (r || F).x, z: (r || F).z, name: 'her flame' }; }
  if (GD.on === 'drown') { if (BELLS.down > 0) return { x: BELLS.c.x, z: BELLS.c.z, name: 'wait for the tide' }; if (BELLS.call) { const c = BELLS.call, d = dTo(c), a = Math.atan2(B.x - c.x, B.z - c.z) + .8; if (d < 70 && d > 14 && S.wrong < .25 && typeof bellsOpenIn === 'function' && bellsOpenIn((d - 6) / Math.max(1.5, B.speed)) > 0) return { x: c.x + Math.sin(a) * 34, z: c.z + Math.cos(a) * 34, name: 'round the calling bell' }; return { x: c.x, z: c.z, name: 'calling bell' }; } const L = BELLS.list.filter(b => !b.rung && BELLS.T / b.close < .78).sort((a, b) => (a.close - b.close) * 300 + (dTo(a) - dTo(b))); return L[0] ? { x: L[0].x, z: L[0].z, name: 'bell' } : { x: BELLS.c.x, z: BELLS.c.z, name: 'bells' }; }
  if (GD.on === 'murk') { const b = GAL.bell; if (!b || GAL.aground || GAL.stuck > 0) return { x: B.x + (B.x - GAL.x), z: B.z + (B.z - GAL.z), name: 'away' }; const bx = B.x - b.x, bz = B.z - b.z, bd = Math.hypot(bx, bz), sa = Math.atan2(b.x - GAL.x, b.z - GAL.z), me = Math.atan2(bx, bz), off = wrapA(sa - me); if (GAL.lee && bd > 14 && GAL.ph !== 'prowl') return { x: B.x + (B.x - GAL.x), z: B.z + (B.z - GAL.z), name: 'down the lee' }; if (Math.abs(off) > .9 && bd < 60) { const a = me + Math.sign(off) * .85; return { x: b.x + Math.sin(a) * 22, z: b.z + Math.cos(a) * 22, name: 'round the bell' }; } return { x: b.x + Math.sin(sa) * 24, z: b.z + Math.cos(sa) * 24, name: 'the lee of the bell' }; }
  if (GD.on === 'ember') { const A = EMB.A, Q = EMB.rows.find(q => !q.by); if (Q !== V.row) { V.row = Q; V.miss = Math.random() < S.wrong; } const o = Q && !V.miss && nearest(Q.v.filter(v => v.open)); return o ? { x: o.x, z: o.z, name: 'the steam (Arch run)' } : { x: A.x, z: A.z, name: 'Arch run' }; }
  if (GD.on === 'sleep') { const P = DRM.pts[DRM.i]; if (typeof ROW !== 'undefined' && !ROW.on && V.S.trim === 'good') rowToggle(true); if (DRM.mem && P && dTo(P) < 14) V.slow = 1; return P ? { x: P.x, z: P.z, name: 'the humming ' + DRM.i } : null; }
  if (GD.on) return null;
  if (REG.on) { const L = REG.st === 'race' ? REG.legs[REG.i] : { x: REG.C.S.x - REG.C.dx * 14, z: REG.C.S.z - REG.C.dz * 14 }; if (!L) return null; if (REG.st === 'count' && dTo(L) < 12) { V.hdg = B.h; return null; } return { x: L.x, z: L.z, name: 'race' }; }
  if (CRS.on) { const P = CRS.b[CRS.i]; return P ? { x: P.x, z: P.z, name: 'practice buoy' } : null; }
  if (EMB.armed) { const A = emberArch(); return { x: A.x, z: A.z, name: 'the Arch' }; }
  // a wreck or crates close by are worth a look for some
  if (ENC.cur && ENC.cur.k === 'cargo' && ENC.cur.items && S.jobs >= .3) { const I = nearest(ENC.cur.items.filter(i => i.m && i.m.visible !== false && !i.got).map(i => ({ x: i.m.position.x, z: i.m.position.z }))); if (I && dTo(I) < 260) return Object.assign(I, { name: 'crates' }); }
  if (ENC.cur && ENC.cur.k === 'pirates' && ENC.cur.m) { const P = ENC.cur.m.position; if (dTo(P) < 200 && !LOG.cross) return { x: B.x + (B.x - P.x) * 3, z: B.z + (B.z - P.z) * 3, name: 'run from pirates' }; }
  if (!LOG.visited.Zoutmond) return dockT(isl('Zoutmond'));
  // a job with a place to be (the only one he takes is the first: play/first-job.js)
  { const s = LOG.q && LOG.q.steps[LOG.q.i]; if (s && s.kind === 'dock' && s.isl && isl(s.isl)) return dockT(isl(s.isl)); if (s && s.kind === 'sea' && isFinite(s.x)) { if (s.slow && dTo(s) < 50) V.slow = Math.max(1.2, s.slow - .8); return { x: s.x, z: s.z, name: 'job', r: s.r }; } if (typeof fjCan === 'function' && fjCan()) return dockT(isl('Zoutmond')); }
  if (LOG.story.end) return LOG.story.book ? null : dockT(isl('Zoutmond'));
  if (LOG.hull < 25) { const e = ISL.filter(e => e.o.land !== false && seaOpen(e.o.reg) && e.lab && e.lab.name && e.lab.name.life === 'Inhabited').sort((a, b) => dTo(a.o) - dTo(b.o))[0]; if (e && LOG.coins > 15) return dockT(e); }
  if (LOG.passage && LOG.passage.from) return dockT(isl(LOG.passage.from));
  if (LOG.cargo) { const e = isl(LOG.cargo.to); if (e && (dTo(e.o) < 2600)) return dockT(e); }
  const unv = L => L.filter(e => e.o.land !== false && !LOG.visited[e.o.name]);
  if (LOG.cross) { const e = isl(LOG.cross.name); if (e) return dockT(e); }
  if (sea === 'king') {
    if (seaNeed('king') > 0 || V.wanderLeft()) { const L = unv(ISL.filter(e => e.o.reg === 'king' && !e.o.main)); if (L.length) return dockT(L.sort((a, b) => dTo(a.o) - dTo(b.o))[0]); }
    if (regMissions() < VANE_NEED && !LOG.cargo) { const L = ISL.filter(e => e.o.reg === 'king' && e.o.land !== false && e.o.name !== V.lastDock).sort((a, b) => dTo(a.o) - dTo(b.o)); return dockT(L[0]); }
    return dockT(isl('Zoutmond'));
  }
  const M = isl(MAIN[sea]);
  if (sea === 'mael') return null;
  if (!M) return null;
  if (!LOG.visited[M.o.name]) return dockT(M);
  if (V.wanderLeft()) { const L = unv(ISL.filter(e => e.o.reg === sea && !e.o.main)); if (L.length) return dockT(L.sort((a, b) => dTo(a.o) - dTo(b.o))[0]); }
  if (taskCur() === sea && taskLeft(sea) > 0) {
    if (TSK.sea !== sea) return here === sea ? dockT(M) : dockT(M);
    const P = taskPlaces(sea), Q = taskState(sea), n = SEA_TASKS[sea].n, near = L => nearest(L);
    if (TSK.fl) {
      const r = FLM.rings.filter(r => r.on && !r.took && r.t < 13 && Math.hypot(r.x - B.x, r.z - B.z) < 55).sort((a, b) => b.t - a.t)[0] || TSK.fl;
      return { x: r.x, z: r.z, name: 'the flame' };
    }
    let T = sea === 'ember' ? (TSK.fire > 0 ? near(P.slice(0, n).filter((p, i) => !Q.d[i])) : near(P.slice(n))) : sea === 'frost' ? near(P.filter((p, i) => !(Q.b && Q.b[i] > 0))) : near(P.filter((p, i) => !Q.d[i]));
    if (!T) return null;
    const d = dTo(T);
    if (sea === 'sleep') V.anch = d < 18; else if (sea === 'drown') { if (d < 9) { V.slow = 3; V.anch = TIDE.v > .36; } else if (d < 30) V.slow = 3.5; }
    return { x: T.x, z: T.z, name: 'task ' + sea };
  }
  return dockT(M);
}
// ---------- one quarter of a second ----------
let uiT = 0, thT = 0;
function click(o) { if (o) o.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); }
function think(dt) {
  const S = V.S;
  uiT -= dt;
  if (MENU.title) { menuAct('play'); return; }
  if (THUMB.s) { const T = THUMB.s; thT += dt; if (!T.on && thT > 2) { T.d.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); thT = 0; } else if (T.on && T.held > (T.o.white ? 13 : 99)) { T.d.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 })); vlog('THUMB', 'let go'); } return; }
  const sc = $('storyScene');
  if (sc && sc.style.pointerEvents === 'auto') { if (uiT < 0) { uiT = 3; V.n.scene = (V.n.scene || 0) + 1; sc.onclick(); } return; }
  if (SEA3.choice) { V.chT = (V.chT || 0) + dt; if (V.chT > 2) { V.chT = 0; const L = [...SEA3.choice.querySelectorAll('button')].filter(b => !b.disabled); vlog('ASK', SEA3.choice.textContent.slice(0, 140)); const p = L.find(b => /pay/i.test(b.textContent)); const b = (S.pay && p) || L.find(b => /run|nerve|outsail|sail on|yes|tow|help/i.test(b.textContent)) || L[0]; if (b) { vlog('PICK', b.textContent); b.click(); } } } else V.chT = 0;
  if (SEA3.choice && CUT.on) return; // (a question over a picture waits for its answer)
  { const b = document.querySelector('#lastChart button'); if (b) { vlog('PICK', b.textContent); b.click(); } if (LCH.on) return; }
  if (CUT.on) { const t = CUT.shots && CUT.shots[CUT.i] && CUT.shots[CUT.i].lines[CUT.li]; if (t && t !== V.ct) { V.ct = t; vlog('CUT', t); } V.cutT = (V.cutT || 0) + dt; if (uiT < 0) { uiT = 3.2; cutNext(); V.n.cut = (V.n.cut || 0) + 1; } return; }
  if (SPG.on) { if (uiT < 0) { uiT = 3; V.n.page = (V.n.page || 0) + 1; vlog('PAGE', (document.querySelector('#spg .pg') || {}).textContent || ''); spgNext(); } return; }
  if (chartOpen && typeof chartToggle === 'function') chartToggle(false);
  if (WC.open && uiT < 0) { uiT = 2; const x = document.querySelector('#w_cx'); vlog('CHART', 'open by itself?'); if (x) x.click(); if (WC.open && typeof wcClose === 'function') wcClose(); }
  if (HBR.e && $('pnl').style.display === 'flex') { V.hbT = (V.hbT || 0) + dt; if (V.hbT > 4) { V.hbT = 0; if (!HBR.e.lab && !(V.labT > 6)) { V.labT = (V.labT || 0) + 1; openHarbour(HBR.e); return; } V.labT = 0; V.lastDock = HBR.e.o.name; harbour(); V.left = time; } return; }
  if ($('pnl').style.display === 'flex') { V.pT = (V.pT || 0) + dt; if (V.pT > 5) { V.pT = 0; vlog('PANEL', $('pnl').textContent.slice(0, 140)); const c = btns('#pnl button', /cast off|close|sail on|×|✕/i)[0]; if (c) c.click(); if ($('pnl').style.display === 'flex') $('pnl').style.display = 'none'; } return; }
  if (CAP.t > 0) return;
  if (V.wait > 0) { V.wait -= dt; TG = null; if (!GD.on && !END.ph) return; }
  TG = goal();
  WAY.t -= dt;
  if (TG && WAY.t < 0) { WAY.t = 2.5; const e = ISL.some(e => e.o.land !== false && dTo(e.o) < e.o.r + 480); WAY.p = e ? wayTo(TG) : null; } else if (!TG) WAY.p = null;
  // a full ring: let her run, most of the time, when there is room for it
  if (typeof GRUN !== 'undefined' && GRUN.m >= 1 && !GRUN.run && TG && dTo(TG) > 120 && Math.random() < dt * .4) { if (grunGo()) V.n.run = (V.n.run || 0) + 1; }
  // no wind: take the oars, as anybody would
  if (GD.on !== 'sleep' && !REG.on && typeof ROW !== 'undefined') { V.nw = B.speed < 1.2 && !B.anchor && TG ? (V.nw || 0) + dt : 0; if (!ROW.on && V.nw > 10) { rowToggle(true); V.n.oars = (V.n.oars || 0) + 1; V.nw = 0; V.rt = 0; } if (ROW.on) { V.rowT = (V.rowT || 0) + dt; V.rt = (V.rt || 0) + dt; if (V.rt > 25) rowToggle(false); } }
  if (V.anch !== !!B.anchor && (V.anch || B.anchor)) toggleAnchor();
  if (S.trim === 'good') B.sheet = B.sOpt;
  B.reef = (GD.on === 'frost' && END.st === 2) ? !!(END.wcd && S.reef < 90) || WIND.ws > S.reef : NT.on ? B.reef : WIND.ws > S.reef;
  if (V.slow && B.speed > V.slow) B.speed = Math.max(V.slow, B.speed - 4 * dt);
  // dock
  if (TG && TG.dock && landing && !GD.on && !REG.on) { const e = hbIsland(); if (e && e.o.name === TG.dock && landing.d < 45 && !(V.lastDock === TG.dock && time - (V.left || -99) < 20)) { V.dockT = 0; if (!DOCK.on) $('bShore').onclick(); return; } }
  if (TG && TG.dock && dTo(TG) < TG.r + 70) { V.dockT = (V.dockT || 0) + dt; if (V.dockT > 90) { V.dockT = 0; vlog('NODOCK', TG.dock + ' landing ' + (landing ? landing.d + ' ' + (hbIsland() || { o: {} }).o.name : 'none')); V.stuck.push([Math.round(time), 'no landing at ' + TG.dock]); openHarbour(isl(TG.dock)); } } else V.dockT = 0;
}
// ---------- stuck, quiet, slow ----------
function watch(dt) {
  V.hullLow = Math.min(V.hullLow, LOG.hull);
  const busy = CUT.on || SPG.on || HBR.e || THUMB.s || CAP.t > 0 || NT.on;
  if (!busy) { V.quiet += dt; if (V.quiet > V.quietMax) { V.quietMax = V.quiet; V.quietAt = [Math.round(time), seaAt(B.x, B.z)]; } if (V.quiet > 240 && !V.q4) { V.q4 = 1; V.n.quiet4 = (V.n.quiet4 || 0) + 1; } if (V.quiet < 2) V.q4 = 0;
    if (WIND.ws < .25) { V.becalm += dt; const q = 'calm ' + seaAt(B.x, B.z) + (ISL.some(e => e.o.land !== false && dTo(e.o) < e.o.r + 60) ? ' by an island' : ''); V.n[q] = (V.n[q] || 0) + dt; } if (B.speed < 1.5 && !B.anchor) V.slowT += dt; }
  if (!isFinite(B.x + B.z + B.speed + LOG.hull + LOG.coins)) { V.errs.push('NaN at ' + time); B.x = B.x || 0; }
  const st = [LOG.open, seaAt(B.x, B.z), LOG.coins, Math.round(LOG.hull)];
  for (const [k, on] of [['intro done', LOG.course], ['first dock', LOG.visited && LOG.visited.Zoutmond], ['vane beaten', LOG.vane.won], ...SEA_ORDER.slice(1, 7).flatMap(s => [['arrive ' + s, LOG.visited[MAIN[s]] || seaAt(B.x, B.z) === s && LOG.open >= SEA_ORDER.indexOf(s) + 1], ['task ' + s, LOG.task[s] && LOG.task[s].ok], ['guard ' + s, LOG.guard[s]]]), ['wren', LOG.story.wren], ['maelstrom', END.ph === 'mael'], ['wind', END.ph === 'wind'], ['end', LOG.story.end], ['book', LOG.story.book]])
    if (on && !V.dn[k]) { V.dn[k] = Math.round(time); V.ph.push([k, Math.round(time), LOG.coins, Math.round(LOG.hull), V.caps, Math.round(LOG.dist || 0)]); vlog('STEP', k); }
  if (Math.round(time / 60) !== V.mm) { V.mm = Math.round(time / 60); V.money.push([V.mm, LOG.coins, Math.round(LOG.hull), LOG.open]); if (V.mm % 15 === 0) { let n = 0; scene.traverse(() => n++); V.objs.push([V.mm, n]); } }
  // no closer to where it is going for a long time?
  if (TG && !busy && !(V.anch)) {
    const key = TG.name + (TG.dock || /task|bell|crack|race/.test(TG.name) ? ' ' + Math.round(TG.x) + ',' + Math.round(TG.z) : ''), d = dTo(TG);
    if (!V.pg || V.pg.key !== key) V.pg = { key, best: d, t: 0, all: 0 };
    V.pg.t += dt; V.pg.all += dt;
    if (d < V.pg.best - 8) { V.pg.best = d; V.pg.t = 0; }
    if (V.pg.t > (/shallows|flame|wait|dodge|race|bell|wisp/.test(key) ? 420 : 200)) {
      const g = { key, d: Math.round(d), at: [Math.round(B.x), Math.round(B.z)], sp: +B.speed.toFixed(1), ws: +WIND.ws.toFixed(2), sea: seaAt(B.x, B.z), gate: Math.round(gateDepth(B.x, B.z)), gd: GD.on, enc: ENC.cur && ENC.cur.k };
      V.stuck.push([Math.round(time), JSON.stringify(g)]); vlog('STUCK', JSON.stringify(g)); V.rescue++;
      const a = Math.random() * TAU, w = gdWater(TG.x, TG.z, (TG.r || 10) + 25, (TG.r || 10) + 90, -4, 80); if (w && !REG.on) { B.x = w.x; B.z = w.z; }
      V.pg = null;
    }
  } else if (!TG && !busy && V.hdg == null) { V.noT = (V.noT || 0) + dt; if (V.noT > 120) { V.noT = 0; V.stuck.push([Math.round(time), 'nowhere to go: open ' + LOG.open + ' gd ' + GD.on + ' end ' + END.ph]); vlog('STUCK', 'nowhere to go'); } } else V.noT = 0;
}
window.voyageRun = async (style, wall, maxT) => {
  V.S = V.S || STYLES[style]; LOG.dist = LOG.dist || 0;
  const w0 = RealNow();
  let k = 0;
  while (RealNow() - w0 < wall) {
    for (let i = 0; i < 5; i++) { TEST.noRender = true; TEST.now += 50; VT.run(50); frame(TEST.now); }
    think(.25); watch(.25);
    if (++k % 40 === 0) await new Promise(r => RealTimeout(r, 0));
    if (LOG.story.book || time > maxT) { V.done = true; break; }
  }
  return { t: Math.round(time), done: V.done, end: !!LOG.story.end, open: LOG.open, tg: TG && TG.name, sea: seaAt(B.x, B.z), stuck: V.stuck.length, coins: LOG.coins, hull: Math.round(LOG.hull), err: TEST.errors.length, frames: k * 5, ph: V.ph.length ? V.ph[V.ph.length - 1][0] : '' };
};
// (nobody looks: the buttons' layout is only worked out five times a second, and the cloth of the sail not at all)
for (const f of ['hudStack', 'evPinTick', 'hudSimpleTick']) { let n = 0; const o = window.eval('typeof ' + f + "==='function'?" + f + ':null'); if (o) { window['_' + f] = function (dt) { if (++n % 5 === 0) return o.apply(this, arguments); }; try { window.eval(f + '=window._' + f); } catch (e) {} } }
try { window.eval('sailsMove=()=>{}'); } catch (e) {}
// why the event deck waits, in seconds of sailing (V.why)
if (typeof deckHeld === 'function') SEA_TICKS.push(dt => { V.why = V.why || {}; const w = (seaAt(B.x, B.z) + ' ' + (deckHeld() || 'free').replace('busy', () => 'busy ' + (GD.on ? 'boss' : END.ph ? 'end' : CUT.on ? 'cut' : REG.on ? 'race' : EMB.armed ? 'ember' : ENC.cur ? ENC.cur.k : SEV.cur ? SEV.cur.k : SIGHT.cur ? 'sight' : COG.on ? 'cog' : HBR.e ? 'harbour' : 'wave'))); V.why[w] = (V.why[w] || 0) + dt; });
// how many texts really came on screen (V.shown)
{ const T = { line: '', hint: '', card: '' }; V.shown = { line: 0, hint: 0, card: 0, harbour: 0 };
  SEA_TICKS.push(() => { const a = [['line', lineEl, +lineEl.style.opacity > .3], ['hint', $('hint'), +($('hint').style.opacity || 0) > .3], ['card', EVUI.el, EVUI.t > 0]];
    for (const [k, e, on] of a) { const t = on ? e.textContent : ''; if (t && t !== T[k]) V.shown[k]++; if (t || k === 'hint') T[k] = t; } });
  const _s = window.hbtShow || (typeof hbtShow === 'function' && hbtShow); if (_s) hbtShow = function () { if (!HBR.e || !HBR.e.place) V.shown.harbour++; /* (the robot opens a harbour card on a lighthouse, which a player can't) */ return _s.apply(this, arguments); }; }
