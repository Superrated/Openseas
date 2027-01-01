// =====================================================================
//  THE NIGHT RUN ROUND WALLAND, AND THE CHASE (TRYOUT, stage 4 of docs/WALLAND-PLAN.md). Only there while Walland is (play/shapes-dev.js fetches this file with the island).
//  Krijn has a cradle that must be in the high cliff before light. Nobody says for whom. Once Ymke's lamp burns (LND.s.j 4) he asks it of whoever ties up at his hut.
//    LND.s.n       0 it stands at Krijn's   1 aboard   2 afloat (thrown over)   3 it is where it belongs        LND.s.cloth   Ymke has hung a cloth in her lamp, on the cove's side
//    his lantern   is out as long as he has it aboard
//    the beam      the strip of light Ymke's lamp draws over the water. beamTable works out where the land and the rocks keep it off: the same table draws it (NIGHT_GLSL,
//                  render/sea.js) and says whether he is in it. It harms nobody: but whoever looks his way sees a white sail then
//    the patrol    WNH. She goes round the island with a lantern that looks about. What she can see: in the lantern, WNT.SEE.far metres; in the dark, WNT.SEE.near. Less far: a dark
//                  sail, lying still, close under a cliff. Nothing at all: behind land or a rock. Her lantern says it all: it swings (nothing), it stops and turns (something),
//                  it holds him (seen)
//    the chase     she comes after him, as fast as the wind lets her, never faster because he is ahead. She draws too much for the flats and gives rocks a wide berth. Out of her sight
//                  for a few seconds and she goes to where she saw him last, looks round, and goes back to her round
//    caught        two lines, the cradle goes over the side, and floats: he fishes it up and goes on. Nothing else is taken
//    the tide      full when he leaves (straight over the flats, if he goes now), low enough for the cove when he can be there. It never shuts him out: WTD.keep
//  By day, now and then, the same chase with a pirate who waits behind a cape (WNT.DAY): she throws her cargo over to go faster, and what she throws is his if he shakes her off.
//  Nothing is kept but LND.s. Test: tests/walland-night.js
// =====================================================================
const WNT = {
  S: BIG.Walland,
  BEAM: 330, // how far Ymke's lamp lights the water, metres
  SEE: { far: 104, near: 30, half: 0.23 }, // in her lantern; in the dark; half the angle of the lantern
  K: { dark: 0.62, still: 0.6, cliff: 0.72 }, // what makes him harder to see. (And how fast he goes: at night her wake shines)
  ROUND: 4.3, // m/s on her round
  CHASE: [4.8, 1.25, 10], // in a chase: at least (her oars), what she makes of the wind, at most
  // her round: outside the flats and the rocks
  LOOP: [[10, 305], [150, 290], [260, 345], [400, 352], [500, 262], [590, 215], [700, 182], [752, 90], [722, -25], [638, -100], [548, -205], [440, -218], [340, -228], [240, -285], [140, -262], [30, -262], [-70, -262], [-170, -282], [-290, -262], [-410, -305], [-520, -205], [-640, -95], [-735, 20], [-725, 160], [-600, 222], [-450, 222], [-300, 232], [-150, 236], [-80, 270]],
  DAY: { every: 540, chance: 0.5, last: 1 },
  t: 0, // seconds since he cast off with it
  seen: 0,
  caught: 0,
  close: 0
};
Object.assign(LND_SAY, {
  ask: 'You sail quietly. This must go tonight. Ask nothing.',
  take: 'Before light. North side, in the high cliff. Look for a lamp, low down. Yours stays out.',
  still: 'Still here? Before light, I said.',
  cloth: 'Whose is that? No. Do not say. That side stays dark tonight.',
  bowls3: 'Three bowls. One is for you.',
  // afterwards, once each
  aKrijn: 'Hear that? All night. I never slept better.',
  aYmke: 'I hear a small one up there. My lamp need not know.',
  aYmke2: 'The cloth stays. There is a draught on that side.',
  aQuay: 'The patrol found a coat and went home. Drowned, they wrote. We say nothing.',
  // the patrol; the pirate
  halt: 'No lantern? And a cradle. So where is she?',
  halt2: 'You again. Over the side with it.',
  astern: 'A black sail, astern.',
  rob: 'Nothing aboard? Then we take your coffee.'
});
// (the patrol has no face: a voice behind a lantern)
VOX.baby = { f: [[0, 430], [0.2, 560], [0.75, 510], [1, 380]], len: 0.7, mouth: [[950, 2.2, 1], [2100, 4, 0.55], [3300, 5, 0.25]], rasp: [0, 0], shake: [6, 0.03], air: 0.08, n: 3, gap: 0.24, up: 0.97, v: 0.1, at: 0.16 };
const WNH = { on: false }; // whoever hunts here: the patrol, or a pirate by day
const WNB = {};
const wntRun = () => LND.s.n === 1 || LND.s.n === 2;
const wntD = (x, z) => (WRF.D ? wrcRead(WRF.D, x, z) : 99);
// ---------- the beam: where it touches the water, for every direction ----------
const WNT_N = 1024;
function* beamTable() {
  const B2 = BIG_AT.Walland, [lx, , lz] = LND.LAMP, H = LND.LAMP[1], T = new Float32Array(WNT_N * 4), TALL = wntTall();
  let t0 = performance.now();
  for (let i = 0; i < WNT_N; i++) {
    const a = ((i + 0.5) / WNT_N - 0.5) * TAU, c = Math.cos(a), s = Math.sin(a), cut = [];
    let from = 30, first = true;
    for (let r = 14; r < WNT.BEAM + 20; r += 4) {
      const x = lx + c * r, z = lz + s * r;
      if (B2.d(x, z) < 0) continue;
      const h = Math.min(H - 6, B2.y(x, z) + 1), e = (H * r) / (H - h); // (the shadow of this bit of land ends there)
      if (r - 12 < from || first) from = Math.max(from, e);
      else cut.push([r, e]);
      if (e > r + 30) first = false;
    }
    for (const [x, z, r, h] of TALL) {
      const q = (x - lx) * c + (z - lz) * s, o = Math.abs((x - lx) * s - (z - lz) * c);
      if (q > 0 && o < r) cut.push([q - r * 0.5, (H * q) / (H - h) + r * 0.5]);
    }
    // (one dark stretch beyond the first is enough: the longest)
    const b = cut.filter(q => q[1] > from).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] || [900, 901];
    T.set([from, b[0], b[1], 0], i * 4);
    if (performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
  }
  WNB.T = T;
  const t = new THREE.DataTexture(T, WNT_N, 1, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  LAND.u.uBmT.value = t;
}
// what one can hide behind (x, z, radius, height)
function wntTall() {
  if (WNB.tall) return WNB.tall;
  const low = [[404, 283], [429, -158], [409, -158], [43, -183], [-409, -254]]; // (the wreck on the flats, and rocks that hardly stand out of the water)
  return (WNB.tall = WRC.STONES.filter(q => q[2] >= 4 && !low.some(l => l[0] === q[0] && l[1] === q[1])).map(q => [q[0], q[1], q[2] * 0.85, q[2] > 6.5 ? 11 : 8]));
}
// how brightly the beam falls on this spot right now (0 to 1), and how dark the lamp is kept on that side
const wntCloth = a => (LND.s.cloth ? (wntRun() ? smooth(0.12, -0.12, -Math.sin(a) - 0.05) : 1 - smooth(0.62, 0.48, Math.abs(wrapA(a + 2.78)))) : 1); // (a: east 0, south positive. During the run the whole north side is dark, later only the side of the cove)
function wntBeamAt(x, z) {
  if (!WNB.T || !(WNB.beam > 0.3)) return 0;
  const dx = x - LND.LAMP[0], dz = z - LND.LAMP[2], r = Math.hypot(dx, dz);
  if (r > WNT.BEAM * 0.94) return 0;
  const a = Math.atan2(dz, dx), off = Math.abs(wrapA(a - WNB.ba));
  if (off > 0.055) return 0;
  const i = 4 * clamp(Math.floor((a / TAU + 0.5) * WNT_N), 0, WNT_N - 1), T = WNB.T;
  return r > T[i] && !(r > T[i + 1] && r < T[i + 2]) ? wntCloth(a) : 0;
}
// how long until it comes past here again, and whether it can reach this spot at all (for the robots, and for her)
function wntBeamIn(x, z) {
  const dx = x - LND.LAMP[0], dz = z - LND.LAMP[2], r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), i = 4 * clamp(Math.floor((a / TAU + 0.5) * WNT_N), 0, WNT_N - 1), T = WNB.T;
  if (!T || r > WNT.BEAM * 0.94 || r < T[i] || (r > T[i + 1] && r < T[i + 2]) || wntCloth(a) < 0.3) return null;
  return ((((WNB.ba - a) % TAU) + TAU) % TAU) / 0.42;
}
// ---------- what stands between two spots: land, or a rock that is tall enough ----------
function wntClear(ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
  for (let s = 6; s < l - 4; s += 7) if (wntD(ax + (dx * s) / l, az + (dz * s) / l) < -2) return false;
  for (const [x, z, r] of wntTall()) {
    const t = ((x - ax) * dx + (z - az) * dz) / (l * l);
    if (t > 0.02 && t < 0.98 && Math.hypot(ax + dx * t - x, az + dz * t - z) < r) return false;
  }
  return true;
}
// ---------- where she can sail, and the way there ----------
const WNG = { x0: -904, z0: -472, H: 16, w: 118, h: 63 };
function* wntGrid() {
  const { x0, z0, H, w, h } = WNG, P = new Uint8Array(w * h), B2 = BIG_AT.Walland, R = [...WRC.STONES, ...ROCKS.map(e => [e.o.x - WNT.S.x, e.o.z - WNT.S.z, e.o.s * 1.35])];
  let t0 = performance.now();
  for (let k = 0; k < w * h; k++) {
    const x = x0 + (k % w) * H, z = z0 + ((k / w) | 0) * H;
    P[k] = -B2.d(x, z) > 21 && wtdBed(x, z) < -2.7 && ![[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].some(o => wtdMud(x + o[0], z + o[1]) > 0.05) && !R.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 10) ? 1 : 0;
    if (performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
  }
  WNG.T = new Uint16Array(w * h);
  WNG.P = P;
}
const wntCell = (x, z) => clamp(Math.round((z - WNG.z0) / WNG.H), 0, WNG.h - 1) * WNG.w + clamp(Math.round((x - WNG.x0) / WNG.H), 0, WNG.w - 1);
const wntPass = (x, z) => x < WNG.x0 || z < WNG.z0 || x > WNG.x0 + WNG.w * WNG.H || z > WNG.z0 + WNG.h * WNG.H || !!WNG.P[wntCell(x, z)];
// the nearest place she can float in from here
function wntFloat(x, z, far) {
  let b = null;
  for (let r = 0; r < (far || 110) && !b; r += 9)
    for (let q = 0; q < (r ? 14 : 1); q++) { const a = q * 0.449, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (wntPass(X, Z)) { b = { x: X, z: Z, r }; break; } }
  return b;
}
// (a ring that widens from where she wants to be: one small sum, and only when that place has moved)
function wntWay(x, z) {
  const { w, h, P, T } = WNG, g = wntCell(x, z);
  if (WNG.g === g) return;
  WNG.g = g;
  T.fill(65535);
  const Q = [[g]];
  T[g] = 0;
  for (let c = 0; c < Q.length; c++) {
    const L = Q[c];
    if (!L) continue;
    for (const k of L) {
      if (T[k] !== c) continue;
      const i = k % w, j = (k / w) | 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        if ((!a && !b) || i + a < 0 || j + b < 0 || i + a >= w || j + b >= h) continue;
        const m = k + b * w + a, t = c + (a && b ? 7 : 5);
        if (P[m] && t < T[m]) (T[m] = t), (Q[t] || (Q[t] = [])).push(m);
      }
    }
  }
}
const wntStraight = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 9); for (let i = 1; i <= n; i++) if (!wntPass(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)) return false; return true; };
// ---------- she herself ----------
function wntShip(kind) {
  if (WNB[kind]) return WNB[kind];
  const g = new THREE.Group(), pir = kind === 'pirate', m = pir ? propBoat('lugger', '#2b262c', '#3a2c34') : propBoat('cutter', '#d9d4c4', '#e6dcc4');
  m.scale.setScalar(1.45);
  g.add(m);
  if (pir) { const f = jollyRoger(); f.position.set(0, 10.6, -0.6); f.scale.setScalar(1.5); g.add(f); }
  else {
    // the lantern on her bow: the lamp, its haze, and the light in the air before it
    const L = (WNB.lan = new THREE.Group()), q = new THREE.Mesh(bakedGeo('yard lantern1'), WITCH_LIT);
    q.scale.setScalar(1.1);
    q.position.set(-0.55, 0.5, 0);
    WNB.glow = gdGlow(0xffb060, 5);
    WNB.cm = new THREE.MeshBasicMaterial({ color: 0xffa850, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    beamSoft(WNB.cm, 'y');
    const c = new THREE.Mesh(NAVL.cone, WNB.cm), s = WNT.SEE.far / 150;
    c.scale.set((WNT.SEE.far * Math.tan(WNT.SEE.half) * 0.8) / 14, s, (WNT.SEE.far * 0.06) / 14);
    c.rotation.set(-Math.PI / 2 - 0.02, 0, 0); // (it lies along -z: a flat fan, as her bow)
    c.rotation.x = Math.PI / 2 - 0.03;
    L.position.set(0, 3.5, -4.2);
    L.add(q, WNB.glow, c);
    WNB.cone = c;
    g.add(L);
  }
  g.visible = false;
  scene.add(g);
  return (WNB[kind] = g);
}
const wntLoopAt = i => WNT.LOOP[((i % WNT.LOOP.length) + WNT.LOOP.length) % WNT.LOOP.length];
function wntPut(kind, i, dir) {
  const p = wntLoopAt(i), q = wntLoopAt(i + dir);
  if (WNH.on && WNH.g) WNH.g.visible = false;
  if (SEV.cur) sevClear(); // (a boat on his line would give him away. It is kept, and comes back when this is over: sea-events2.js)
  Object.assign(WNH, { on: true, kind, g: wntShip(kind), x: p[0], z: p[1], h: Math.atan2(-(q[0] - p[0]), -(q[1] - p[1])), sp: WNT.ROUND, mode: 'round', i: i + dir, dir, t: 0, d: 0, clear: false, near: 0, lost: 0, done: 0, glim: 0, stall: 0, la: 0, lk: 1, see: 0, blind: 0, lostT: 0, far: 0, min: 1e9, last: null, held: 0, throws: 0, heel: 0 });
  WNH.g.visible = true;
  WNH.at = time;
}
function wntGone() {
  if (WNH.g) WNH.g.visible = false;
  WNH.on = false;
  LAND.u.uLaA.value.w = 0;
}
// her way at this heading: what the wind gives, and her oars when it gives little
function wntPace(h) {
  const C = WNT.CHASE, NG = D.sail.nogo, w = (WX.loc.ws || 0.7) * (LND.F ? wrcRead(LND.F.W, WNH.x, WNH.z) : 1);
  return clamp(D.sail.speed * C[1] * w * polar(Math.abs(wrapA(h - WIND.wf)), NG), C[0], C[2]);
}
function wntSail(tx, tz, want, dt, turn) {
  const H = WNH;
  let gx = tx, gz = tz;
  if (!wntStraight(H.x, H.z, tx, tz)) {
    const f = wntPass(tx, tz) ? { x: tx, z: tz } : wntFloat(tx, tz) || { x: H.x, z: H.z };
    wntWay(f.x, f.z);
    const { w, T, P } = WNG;
    let k = wntCell(H.x, H.z);
    for (let n = 0; n < 4; n++) { let b = k; for (const o of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) if (P[k + o] && T[k + o] < T[b]) b = k + o; if (b === k) break; k = b; const X = WNG.x0 + (k % w) * 16, Z = WNG.z0 + ((k / w) | 0) * 16; if (n && !wntStraight(H.x, H.z, X, Z)) break; gx = X; gz = Z; }
  }
  const d = Math.hypot(gx - H.x, gz - H.z), h = d > 2 ? Math.atan2(-(gx - H.x), -(gz - H.z)) : H.h, off = wrapA(h - H.h), rate = clamp(off * 1.5, -turn, turn);
  H.h += rate * dt;
  let sp = want * (1 - 0.45 * smooth(0.5, 1.9, Math.abs(off)));
  const fx = -Math.sin(H.h), fz = -Math.cos(H.h);
  if (!wntPass(H.x + fx * 13, H.z + fz * 13)) sp = Math.min(sp, 2.2);
  H.sp += (sp - H.sp) * Math.min(1, dt * (sp < H.sp ? 0.9 : 0.55));
  const nx = H.x + fx * H.sp * dt, nz = H.z + fz * H.sp * dt;
  if (wntPass(nx, nz) || !wntPass(H.x, H.z)) (H.x = nx), (H.z = nz);
  else H.sp *= 1 - Math.min(1, dt * 3);
  if (!wntPass(H.x, H.z)) { const f = wntFloat(H.x, H.z); if (f) { const l = Math.hypot(f.x - H.x, f.z - H.z) || 1; H.x += ((f.x - H.x) / l) * 2 * dt; H.z += ((f.z - H.z) / l) * 2 * dt; } }
  H.heel += (clamp(rate * 0.16 + 0.05, -0.16, 0.16) - H.heel) * Math.min(1, dt * 1.5);
  return d;
}
// how far he can be seen from, as a part of what there is to see (1: a white sail under way in open water)
function wntShow() {
  const X = B.x - WNT.S.x, Z = B.z - WNT.S.z, d = wntD(X, Z);
  return (WTC.sail ? WNT.K.dark : 1) * (B.speed < 1.3 ? WNT.K.still : lerp(0.72, 1.2, smooth(2, 11, B.speed))) * (d < 30 && wtdRead(WTD.R, X, Z, 0) > 0.45 ? WNT.K.cliff : 1);
}
const wntMode = m => { WNH.mode = m; WNH.t = 0; };
function wntHunt(dt) {
  const H = WNH, S = WNT.S, X = B.x - S.x, Z = B.z - S.z, dx = X - H.x, dz = Z - H.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(-dx, -dz), pir = H.kind === 'pirate', clear = d < 330 && !(WTC.in > 0.3) && wntClear(H.x, H.z, X, Z),
    v = pir ? 1 : wntShow(), G = WNT.SEE, off = Math.abs(wrapA(to - H.h - H.la)), prey = (pir ? !H.lost && !H.done : LND.s.n === 1) && LND.st === 'sail' && !(H.blind > 0);
  H.t += dt;
  H.d = d;
  H.clear = clear;
  if (H.blind > 0) H.blind -= dt;
  // ---- what she sees ----
  const inL = clear && off < G.half && d < G.far * v, inN = clear && d < G.near * v, beam = !pir && clear && d < 320 && WNB.lit > 0.4 && !B.anchor, day = pir && clear && d < 190;
  const sees = prey && H.mode !== 'halt' && H.mode !== 'away' && (inL || inN || day);
  if (H.mode === 'chase') {
    const keep = clear && (pir ? d < 260 : d < (G.far + 18) * (WTC.sail ? 0.8 : 1) * (B.speed < 1.3 ? 0.6 : 1) || beam);
    H.lostT = keep ? 0 : H.lostT + dt;
    if (keep) H.last = [X, Z];
    else if (H.lostT < 1.2) H.last = [X, Z]; // (she saw which way he went)
  } else {
    H.see = clamp(H.see + (sees ? dt / (inN || day ? 0.9 : 0.45 + 0.75 * (d / (G.far * v))) : -dt / 2.2), 0, 1);
    if (prey && beam && WNT.t > 24 && H.mode === 'round' && !(H.glim > 0)) (H.glim = 9), wntSpot([X, Z], 1);
    else if (sees && H.see > 0.3 && H.mode === 'round' && !(H.glim > 0)) (H.glim = 12), wntSpot([X, Z]);
    if (sees && H.last) H.last = [X, Z];
    if (H.see >= 1 && sees && wntFloat(X, Z, 30)) wntStart(); // (on the flats he may be seen, and that is all)
  }
  if (H.glim > 0) H.glim -= dt;
  // ---- what she does ----
  let sweep = Math.sin(H.t * 0.72) * 0.95, k = 1.6;
  if (H.mode === 'round') {
    const p = wntLoopAt(H.i);
    if (wntSail(p[0], p[1], pir ? 2.2 : WNT.ROUND, dt, 0.3) < 24) H.i += H.dir;
  } else if (H.mode === 'look') {
    // (she has seen something white: the lantern stops, turns, and she comes to see)
    const p = H.last, e = wntSail(p[0], p[1], H.t < 1.6 ? 1.5 : WNT.ROUND * 1.25, dt, 0.5);
    sweep = clamp(wrapA(Math.atan2(-(p[0] - H.x), -(p[1] - H.z)) - H.h), -2.6, 2.6) + 0.1 * Math.sin(H.t * 2.1);
    k = 3.2;
    if (e < 26 || H.t > 22 || (H.t > 5 && !wntPass(p[0], p[1]) && H.sp < 1)) wntMode('search');
  } else if (H.mode === 'search') {
    const p = H.last || [H.x, H.z];
    wntSail(p[0] + 26 * Math.sin(H.t * 0.4), p[1] + 26 * Math.cos(H.t * 0.4), 2.6, dt, 0.4);
    sweep = 1.9 * Math.sin(H.t * 0.95);
    if (H.t > (pir ? 5 : 11)) wntBack();
  } else if (H.mode === 'chase') {
    const lead = clamp(d / 14, 0, 4), fx = -Math.sin(B.h) * B.speed * lead, fz = -Math.cos(B.h) * B.speed * lead, p = H.lostT > 1.2 ? H.last : wntPass(X + fx, Z + fz) ? [X + fx, Z + fz] : [X, Z];
    wntSail(p[0], p[1], wntPace(H.h) * (1 + 0.035 * H.throws), dt, 0.62);
    sweep = H.lostT > 0.5 ? clamp(wrapA(Math.atan2(-(H.last[0] - H.x), -(H.last[1] - H.z)) - H.h), -2.6, 2.6) + 0.5 * Math.sin(H.t * 2.4) : clamp(wrapA(to - H.h), -2.9, 2.9);
    k = 4;
    if (pir) wntThrow();
    // (he lies where she cannot come: she stands off a moment, and turns away)
    H.stall = H.sp < 2.4 && d > 11 && !wntPass(X, Z) ? (H.stall || 0) + dt : 0;
    if (H.stall > 4.5) return (H.stall = 0), (H.blind = 16), wntLost();
    if (H.lostT > (pir ? 4.5 : 3.6) || (pir && H.t > 75)) wntLost();
    else if (d < 11.5 && clear) { if ((H.held += dt) > 0.5) wntCatch(); } else H.held = Math.max(0, H.held - dt);
  } else if (H.mode === 'halt') {
    // (she lays herself alongside, on the side where she is, and a little ahead)
    const sx = Math.cos(B.h), sz = -Math.sin(B.h), sd = H.side || (H.side = (H.x - X) * sx + (H.z - Z) * sz > 0 ? 1 : -1), e = Math.min(1, dt * 2.6);
    H.sp *= 1 - Math.min(1, dt * 2);
    H.x += (X + sx * sd * 7.4 - Math.sin(B.h) * 9 - H.x) * e;
    H.z += (Z + sz * sd * 7.4 - Math.cos(B.h) * 9 - H.z) * e;
    H.h += wrapA(B.h - H.h) * e;
    sweep = clamp(wrapA(to - H.h), -2.9, 2.9);
    k = 4;
  } else if (H.mode === 'away') {
    const p = wntLoopAt(H.i);
    if (wntSail(p[0], p[1], 6, dt, 0.5) < 26) H.i += H.dir;
    if (pir ? H.t > 12 && (!H.clear || H.d > 300) : H.t > 26 && (!H.clear || H.d > 240 || H.t > 60)) wntMode(pir ? 'gone' : 'round'); // (nobody vanishes before his eyes)
  }
  H.la += clamp(wrapA(sweep - H.la) * k, -2.4, 2.4) * dt;
  // a close thing: she came by, and saw nothing
  if (!pir && (H.mode === 'round' || H.mode === 'look' || H.mode === 'search') && prey) {
    if (clear && d < H.min) H.min = d;
    if (H.min < 74 && d > H.min + 34) wntClose();
  } else H.min = 1e9;
  H.near = clear && d < 130 && H.mode !== 'away' && prey ? (H.mode === 'chase' ? 1 : smooth(130, 40, d)) : H.mode === 'chase' ? 0.7 : 0;
}
// something white over there
function wntSpot(p, far) {
  const H = WNH;
  H.last = p;
  wntMode('look');
  WNT.spots = (WNT.spots || 0) + 1;
  wntBell(1, far ? 0.5 : 0.8);
}
function wntStart() {
  const H = WNH;
  wntMode('chase');
  Object.assign(H, { lostT: 0, held: 0, see: 0, min: 1e9, last: [B.x - WNT.S.x, B.z - WNT.S.z] });
  WNT.seen++;
  if (H.kind === 'pirate') sayNow('', LND_SAY.astern);
  wntBell(3, 1);
  buzz(30);
}
function wntLost() {
  const H = WNH;
  wntMode('search');
  H.see = 0;
  H.lost = 1;
  WNT.rest = 45;
  if (H.kind === 'pirate') WNT.caskT = 90;
  WNT.shook = (WNT.shook || 0) + 1;
  wntBreath(1);
}
function wntClose() {
  WNH.min = 1e9;
  WNT.close++;
  wntBreath(0);
}
// back to her round: to the nearest point of it, the way she was going
function wntBack() {
  const H = WNH;
  let b = 0, e = 1e9;
  WNT.LOOP.forEach((p, i) => { const q = Math.hypot(p[0] - H.x, p[1] - H.z); if (q < e) (e = q), (b = i); });
  H.i = b + H.dir;
  H.see = 0;
  H.glim = 30; // (she has looked there: for a while nothing white draws her back)
  // (whoever shook her off has earned it: she goes, and for a while nobody comes)
  H.blind = Math.max(H.blind, H.lost ? 30 + 15 * Math.min(4, WNT.seen) : 5);
  wntMode(H.kind === 'pirate' || H.lost ? 'away' : 'round');
  if (H.kind !== 'pirate') H.lost = 0;
}
// caught: alongside, a few words, the cradle over the side. Three and a half seconds, and she goes
function wntCatch() {
  const H = WNH;
  wntMode('halt');
  H.side = 0;
  WNT.caught++;
  WNT.rest = 50;
  WNT.halt = 3.6;
  WNT.tossed = false;
  thud(0.35);
  buzz(50);
  sayNow(H.kind === 'pirate' ? 'The black boat' : 'The patrol', H.kind === 'pirate' ? LND_SAY.rob : LND_SAY[WNT.caught > 1 ? 'halt2' : 'halt']);
}
function wntHalt(dt) {
  const H = WNH;
  WNT.halt -= dt;
  B.speed *= 1 - Math.min(1, dt * 2.6);
  if (H.kind === 'patrol' && !WNT.tossed && WNT.halt < 1.9) {
    WNT.tossed = true;
    const s = (H.x + WNT.S.x - B.x) * Math.cos(B.h) - (H.z + WNT.S.z - B.z) * Math.sin(B.h) > 0 ? -1 : 1; // (on the side where she is not)
    LND.s.n = 2;
    WNT.cr = { x: B.x + Math.cos(B.h) * s * 7.5, z: B.z - Math.sin(B.h) * s * 7.5, fx: B.x, fz: B.z, k: 0, t: 0, a: B.h };
    whoosh(0.2, true);
  }
  if (WNT.halt > 0) return;
  WNT.halt = 0;
  // (away from him, the way that leaves him alone longest)
  let b = null;
  for (const dir of [1, -1]) { let j = 0, e = 1e9; WNT.LOOP.forEach((p, i) => { const q = Math.hypot(p[0] - H.x, p[1] - H.z); if (q < e) (e = q), (j = i); }); const p = wntLoopAt(j + dir * 2), q = Math.hypot(p[0] - B.x + WNT.S.x, p[1] - B.z + WNT.S.z); if (!b || q > b.q) b = { q, i: j + dir, dir }; }
  Object.assign(H, { done: 1, i: b.i, dir: b.dir, blind: 46, see: 0, last: null, lostT: 0 });
  wntMode('away');
}
// ---------- the cradle ----------
function wntCradle() {
  if (WNB.cradle) return WNB.cradle;
  // (a fisherman's cradle: the bow of a small boat, a quilt, a pillow, two bent ribs to rock on)
  const m = lndMesh([['yard skiff1', ['#8a5a3a', '#c0432f'], 0, 0.14, 0, 0, 0.36], ['quilt', null, -0.1, 0.17, 0, 1.57, [0.23, 0.3, 0.38]], ['pillow', null, 0.52, 0.42, 0, 0, [0.085, 0.16, 0.13]], ['yard pole1', ['#6b4830'], -0.45, 0.1, -0.42, 0, [0.9, 0.055, 0.9], Math.PI / 2], ['yard pole1', ['#6b4830'], 0.5, 0.1, -0.42, 0, [0.9, 0.055, 0.9], Math.PI / 2]]);
  scene.add(m);
  m.visible = false;
  return (WNB.cradle = m);
}
const _wnV = new THREE.Vector3();
function wntCradleTick(dt) {
  const n = LND.s.n, m = wntCradle(), up = WNT.up || 0;
  const wait = n === 0 && LND.s.j === 4 && LND.s.said.includes('k') && LND.home && LNB.hut.visible && dist2(LNB.hut.position.x, LNB.hut.position.z) < 120;
  m.visible = n === 1 || n === 2 || up > 0 || wait;
  if (!m.visible) return;
  if (wait) {
    // (on the planks at Krijn's feet)
    m.position.copy(LNB.hut.localToWorld(_wnV.set(0.85, 1.62, 4.35)));
    m.rotation.set(0.05 * Math.sin(time * 1.3), LNB.hut.rotation.y + 0.35, 0);
    m.scale.setScalar(1);
    return;
  }
  if (n === 2) {
    const C = WNT.cr;
    C.k = Math.min(1, C.k + dt / 0.85);
    C.t += dt;
    const X = C.x - WNT.S.x, Z = C.z - WNT.S.z;
    if (C.k >= 1 && !C.wet) (C.wet = 1), splash(C.x, C.z, 1.3), thud(0.2);
    if (C.k >= 1) {
      // (downwind, but never onto the land: there the swell carries it out again)
      const off = smooth(50, 24, wntD(X, Z)), o = off > 0 ? cstOut(X, Z) : [0, 0];
      C.x += (Math.sin(WIND.wf) * 0.35 * (1 - off) + o[0] * 0.9 * off) * dt;
      C.z += (Math.cos(WIND.wf) * 0.35 * (1 - off) + o[1] * 0.9 * off) * dt;
    }
    const e = C.k, x = lerp(C.fx, C.x, e), z = lerp(C.fz, C.z, e);
    m.position.set(x, e < 1 ? 1.2 + 3.2 * e * (1 - e) * 2 - 1.1 * e : seaY(x, z) + 0.02, z);
    m.rotation.set(0.14 * Math.sin(time * 1.2), C.a + time * 0.05 + (1 - e) * 3, 0.12 * Math.sin(time * 0.9 + 1) + (1 - e) * 2, 'YXZ');
    m.scale.setScalar(1.25);
    if (C.k >= 1 && dist2(C.x, C.z) < 6.2 && LND.st === 'sail' && !(WNT.halt > 0)) {
      LND.s.n = 1;
      WNT.cr = null;
      splash(C.x, C.z, 0.5);
      lndCheer();
    } else if (C.t > 300 || dist2(C.x, C.z) > 620) (LND.s.n = 0), (WNT.cr = null), wntGone(); // (left behind: the tide brings it home to Krijn)
    return;
  }
  // aboard, before the mast, where the lamp's glass stood
  _wnV.set(-0.42, LND.deck + 0.1, 0.35);
  boat.updateWorldMatrix(true, false);
  _wnV.applyMatrix4(boat.matrixWorld);
  m.position.copy(_wnV);
  m.quaternion.setFromRotationMatrix(boat.matrixWorld);
  m.rotateY(1.45);
  m.rotateX(0.05 * Math.sin(time * 1.7));
  m.scale.setScalar(1);
  if (up > 0) {
    WNT.up = up + dt / 1.3;
    const k = smooth(0, 1, WNT.up), L = lndW({ x: LND.at.cove.gx, z: LND.at.cove.gz });
    m.position.set(lerp(_wnV.x, L.x, k), _wnV.y + 1.9 * k + Math.sin(k * 3.1) * 0.8 + landUp() * k, lerp(_wnV.z, L.z, k));
    if (WNT.up >= 1.9) WNT.up = 0;
  }
}
// (in the dark, in a light wind, blown onto a shore or between its rocks: after a few seconds the backwash takes her off and turns her bow out)
function wntShore(dt) {
  const X = B.x - WNT.S.x, Z = B.z - WNT.S.z, W = WNT, o = W.stood;
  if (W.off > 0) {
    const q = cstOut(X, Z), h = Math.atan2(-q[0], -q[1]), up = wrapA(h - WIND.wf), m = D.sail.nogo + 0.3, to = Math.abs(up) < m ? WIND.wf + (up < 0 ? -m : m) : h;
    W.off -= dt;
    B.x += q[0] * 4 * dt;
    B.z += q[1] * 4 * dt;
    B.h += clamp(wrapA(to - B.h), -1, 1) * 1.4 * dt;
    if (wntD(X, Z) > 42) W.off = 0;
    return;
  }
  if (B.anchor || LND.st !== 'sail' || WTC.in > 0 || W.halt > 0 || wntD(X, Z) > 30) return (W.stood = null), undefined;
  if (!o || Math.hypot(o[0] - X, o[1] - Z) > 6) return (W.stood = [X, Z]), (W.stoodT = 0), undefined;
  if ((W.stoodT += dt) > 5 && Math.hypot(X - WTC.arch.x, Z - WTC.arch.z) > 24 && wtdMud(X, Z) < 0.1) (W.stoodT = 0), (W.off = 7), splash(B.x, B.z, 0.8);
}
// ---------- what is heard ----------
function wntPan(x, z, range) { return SX.C ? sxWhere(x + WNT.S.x, z + WNT.S.z, range) : { v: 0, pan: 0 }; }
function wntBell(n, v) {
  if (WNH.kind === 'pirate') return;
  for (let i = 0; i < n; i++) setTimeout(() => { const q = wntPan(WNH.x, WNH.z, 420); if (q.v > 0) sxBellAt(0.06 * v * (0.35 + q.v), q.pan, 1180); }, i * 240);
}
// (it is over: let go of the breath)
function wntBreath(big) {
  WNT.ease = 3.5;
  if (SX.C) chime(big ? [62, 69, 74, 78] : [69, 74, 78], 0.17, big ? 0.085 : 0.06);
  if (big) whoosh(0.14, false);
}
const WNT_SONG = [[69, 0], [72, 0.9], [71, 1.5], [69, 2.1], [67, 3.0], [69, 3.6], [64, 4.5]];
function wntSounds(dt) {
  if (!SX.C) return;
  const H = WNH;
  // her oars and timbers when she is near, and somebody in her who coughs
  if (H.on && H.d < 120 && (WNT.oarT = (WNT.oarT || 0) - dt) < 0) { WNT.oarT = H.mode === 'chase' ? 0.95 : 1.7; const q = wntPan(H.x, H.z, 130); if (q.v > 0.05) sxCreak(0.05 * q.v), sxWash(0.03 * q.v, q.pan); }
  if (!(DARK > 0.5)) return;
  // the dogs of the village
  if ((WNT.dogT = (WNT.dogT === undefined ? 5 : WNT.dogT) - dt) < 0) { WNT.dogT = 11 + 16 * Math.random(); const q = wntPan(45, 90, 420); if (q.v > 0.05 && wntRun()) voxSay('dog', 0.55 * q.v, q.pan); }
  // in the cliff somebody sings, and afterwards there is one more voice
  const A = WTC.arch, q = wntPan(A.x, A.z + 8, 250);
  if (q.v > 0.03 && (LND.s.n === 1 || LND.s.n === 3) && (WNT.songT = (WNT.songT || 0) - dt) < 0) {
    const cry = LND.s.n === 3 && !WNT.up && Math.random() < 0.4;
    WNT.songT = cry ? 5 : 10 + 5 * Math.random();
    if (cry) voxSay('baby', 0.8 * q.v, q.pan);
    else for (const [m, t] of WNT_SONG) setTimeout(() => hum(m, q.pan, 0.05 * q.v, 0.75), t * 640);
  }
}
{
  const _l = dreadLevel;
  dreadLevel = function () {
    const k = _l.apply(this, arguments), H = WNH;
    if (!H.on || LND.st !== 'sail') return k;
    return Math.max(k, H.mode === 'chase' ? 0.44 : WNT.ease > 0 ? 0 : 0.3 * (H.near || 0) * (H.mode === 'look' ? 1.25 : 1));
  };
}
// ---------- who he meets where ----------
// one patrol, always somewhere on her round. But the island is long: if he has not had her in sight for a while she comes round the next headland, ahead of him, and far enough off
function wntKeep(dt) {
  const H = WNH, X = B.x - WNT.S.x, Z = B.z - WNT.S.z, L = WNT.LOOP, n = L.length;
  if (H.on && H.kind !== 'patrol') return;
  if (!H.on) {
    if (LND.s.n !== 1 || LND.st !== 'sail' || DARK < 0.4) return;
    return wntPut('patrol', 0, 1); // (off the village, coming this way: he sees her lantern from the hut)
  }
  const away = H.mode === 'round' && (H.d > 330 || !H.clear) && H.d > 210;
  H.far = away ? H.far + dt : 0;
  if (WNT.rest > 0) return (WNT.rest -= dt), undefined;
  if (H.far < 15 + 4 * (WNT.meets || 0) || LND.s.n !== 1) return;
  // which way he goes round
  let b = 0, e = 1e9;
  L.forEach((p, i) => { const q = Math.hypot(p[0] - X, p[1] - Z); if (q < e) (e = q), (b = i); });
  const p = wntLoopAt(b - 1), q = wntLoopAt(b + 1), way = -Math.sin(B.h) * (q[0] - p[0]) - Math.cos(B.h) * (q[1] - p[1]) > 0 ? 1 : -1;
  for (let k = 2; k < 8; k++) {
    const r = wntLoopAt(b + way * k), d = Math.hypot(r[0] - X, r[1] - Z);
    if (d < 250 || d > 460 || (d < 400 && wntClear(r[0], r[1], X, Z))) continue;
    wntPut('patrol', b + way * k, -way);
    WNT.meets = (WNT.meets || 0) + 1;
    return;
  }
  H.far = 20;
}
// ---------- by day: somebody waits behind the cape ----------
const WNT_CAPES = [0, 13, 19, 22, 25]; // (points of her round with land or rocks between them and whoever comes. Not the cape of the lighthouse: what is drawn there is all there may be)
function wntDay(dt) {
  const Y = WNT.DAY, H = WNH;
  if (H.on) {
    if (H.kind === 'pirate' && (H.mode === 'gone' || (H.mode !== 'chase' && H.mode !== 'halt' && (H.d > 420 || DARK > 0.5)))) wntGone();
    return;
  }
  const free = DARK < 0.3 && (WX.stS || 0) < 0.3 && LND.st === 'sail' && !lndBusy() && !B.anchor && !wntRun() && LND.s.j !== 1 && LND.s.j !== 3 && !LND.find && WTC.in <= 0 && LND.far < 300;
  Y.t = (Y.t === undefined ? Y.every * 0.6 : Y.t) - (free ? dt : 0);
  if (Y.t > 0 || !free) return;
  Y.t = 20;
  const X = B.x - WNT.S.x, Z = B.z - WNT.S.z;
  for (const i of WNT_CAPES) {
    const p = wntLoopAt(i), d = Math.hypot(p[0] - X, p[1] - Z), a = Math.abs(wrapA(Math.atan2(-(p[0] - X), -(p[1] - Z)) - B.h));
    if (d < 200 || d > 380 || a > 1 || wntClear(p[0], p[1], X, Z)) continue;
    // (never twice in a row: after a visit the next cape is empty)
    Y.t = Y.every;
    if ((Y.last = !Y.last) || Math.random() > Y.chance) return;
    return wntPut('pirate', i, 1);
  }
}
// what she throws over to go faster: casks, and they float
function wntThrow() {
  const H = WNH;
  if (H.t < 7 + 9 * H.throws || H.throws > 3 || H.lostT > 0.5) return;
  H.throws++;
  const g = new THREE.Group(), x = H.x + WNT.S.x + Math.sin(H.h) * 6, z = H.z + WNT.S.z + Math.cos(H.h) * 6;
  g.add(propBarrel(1));
  scene.add(g);
  const q = { g, x, z, t: 0, ph: Math.random() * 6 };
  LOOT.list.push(q);
  (WNT.casks = (WNT.casks || []).filter(c => LOOT.list.includes(c))).push(q);
  splash(x, z, 1.1);
}
// (shaken off: where they float. Nearest first, for a minute and a half)
function wntCask() {
  if (!(WNT.caskT > 0) || WNH.mode === 'chase') return null;
  let b = null;
  for (const q of WNT.casks || []) if (LOOT.list.includes(q)) { const d = dist2(q.x, q.z); if (!b || d < b.d) b = { d, x: q.x, z: q.z, name: 'Her casks', r: 6 }; }
  return b;
}
// ---------- the lights ----------
function wntLights(dt) {
  const U = LAND.u, N = LNB.nav.g, H = WNH;
  // the beam on the water
  WNB.beam = N.visible ? LND.lamp * smooth(0.5, 0.8, DARK) : 0;
  if (WNB.beam > 0.01 && !WNB.T) { if (!WNB.it) WNB.it = beamTable(); const t0 = performance.now(); while (performance.now() - t0 < 2.5) if (WNB.it.next().done) break; }
  WNB.ba = -N.rotation.y; // (the way the arm points, as an angle from east to south)
  const c = Math.cos(WNB.ba), s = Math.sin(WNB.ba), on = WNB.T && WNB.beam > 0.01, k = wntCloth(WNB.ba);
  U.uBmA.value.set(LND.LAMP[0] + WNT.S.x, LND.LAMP[2] + WNT.S.z, LND.LAMP[1], on ? WNT.BEAM : 0);
  U.uBmD.value.set(c, s, WNB.beam * k, 0);
  LNB.cone.opacity *= 0.25 + 0.75 * k;
  WNB.lit = on ? wntBeamAt(B.x - WNT.S.x, B.z - WNT.S.z) * WNB.beam : 0;
  if (WNB.lit > 0.4 && !(WNT.litT > 0) && LND.st === 'sail') (WNT.litT = 2), (WNT.lits = (WNT.lits || 0) + 1);
  if (WNT.litT > 0) WNT.litT -= dt;
  // her lantern
  const A = U.uLaA.value;
  if (!H.on || H.kind !== 'patrol') return (A.w = 0), undefined;
  H.lk += ((DARK > 0.35 ? 1 : 0) - H.lk) * Math.min(1, dt);
  const a = H.h + H.la, fx = -Math.sin(H.h), fz = -Math.cos(H.h), x = H.x + fx * 4.2, z = H.z + fz * 4.2, G = WNT.SEE, hot = H.mode === 'chase' || H.mode === 'halt' ? 1.35 : H.mode === 'look' ? 1.18 : 1;
  A.set(x + WNT.S.x, 3.6, z + WNT.S.z, H.lk * hot);
  U.uLaD.value.set(-Math.sin(a), -Math.cos(a), Math.sin(G.half));
  if ((WNB.rT = (WNB.rT || 0) - dt) < 0) {
    WNB.rT = 0.1;
    WNB.R = [1, 0, -1].map(q => { const b = a + q * G.half * 0.75; let r = 8; for (; r < 118; r += 5) { const X = x - Math.sin(b) * r, Z = z - Math.cos(b) * r; if (wntTall().some(t => Math.hypot(t[0] - X, t[1] - Z) < t[2])) break; } return r + 3; });
  }
  const R = U.uLaR.value, q = Math.min(1, dt * 12);
  R.set(lerp(R.x, WNB.R[0], q), lerp(R.y, WNB.R[1], q), lerp(R.z, WNB.R[2], q));
  WNB.lan.rotation.y = H.la;
  WNB.cm.opacity = 0.42 * H.lk * hot * smooth(14, 55, Math.hypot(H.x + WNT.S.x - camera.position.x, H.z + WNT.S.z - camera.position.z)); // (not when one sits in it)
  const dc = Math.hypot(H.x + WNT.S.x - camera.position.x, H.z + WNT.S.z - camera.position.z), face = Math.max(0, Math.cos(wrapA(Math.atan2(-(camera.position.x - WNT.S.x - x), -(camera.position.z - WNT.S.z - z)) - a)));
  WNB.glow.scale.setScalar((4 + 0.022 * dc) * (1 + 1.5 * Math.pow(face, 14)));
  WNB.glow.material.opacity = H.lk * (0.55 + 0.45 * Math.pow(face, 6));
}
// the lamp somebody uncovers and covers again in the mouth of the cove; afterwards, one more light in the rock
function wntLamps() {
  const S = LND.s, X = B.x - WNT.S.x, Z = B.z - WNT.S.z, d = Math.hypot(X - WTC.arch.x, Z - WTC.arch.z);
  if (!WNB.sign) {
    WNB.sign = gdGlow(0xffb45a, 5);
    WNB.home = gdGlow(0xff9c48, 3);
    WNB.sign.position.set(-163.6, 3.6, -210);
    WNB.home.position.set(-152.6, 12.5, -209);
    WTD.g.add(WNB.sign, WNB.home);
  }
  const f = (time % 3.4) / 3.4, k = smooth(0, 0.08, f) * smooth(0.62, 0.5, f);
  WNB.sign.visible = S.n === 1 && d < 620 && Z < -150 && k > 0.02;
  WNB.sign.material.opacity = 0.95 * k * (1 - 0.8 * WTC.in);
  WNB.sign.scale.setScalar(3.6 + 0.02 * d);
  WNB.home.visible = S.n === 3 && d < 520 && Z < -150 && DARK > 0.4;
  WNB.home.material.opacity = 0.7 + 0.1 * Math.sin(time * 5) * Math.sin(time * 3.1);
  WNB.home.scale.setScalar(2.4 + 0.012 * d);
}
// ---------- at the three landings ----------
// at Krijn's. Gives the bar, or nothing: then he says what he always says
function wntHut() {
  const S = LND.s;
  if (S.j !== 4 || wrcBusy()) return null;
  if (S.n === 3 && lndOnce('1')) return sayNow('Krijn', LND_SAY.aKrijn), null;
  if (S.n === 1) return sayNow('Krijn', LND_SAY.still), [['Cast off', () => lndGo(), 1]];
  if (S.n !== 0 || !S.said.includes('k')) return null;
  sayNow('Krijn', LND_SAY.ask);
  return [['Take the cradle', wntTake, 1], ['Not tonight', () => { S.not = 1; lndMeet(); S.not = 0; }]];
}
function wntTake() {
  const S = LND.s, dk = $('lndDark'), set = () => {
    wtdSet(0.1, true);
    WX.tod = 0.9;
    Object.assign(WNT, { t: 0, seen: 0, caught: 0, close: 0, spots: 0, shook: 0, rest: 0, lits: 0, meets: 0, cr: null });
    S.n = 1;
    S.cloth = 0;
    wntGone();
    wntShip('patrol'); // (unpacked now, while he lies still, and not when she comes round the corner)
  };
  lndBar([]);
  // (it is night already: no need to make him blink)
  const quick = WX.tod > 0.86 && WTD.v < 0.5 && wtdFalling();
  if (!quick) dk.classList.add('on');
  LND.wait = quick ? 0.1 : 0.9;
  LND.then = () => {
    set();
    LND.wait = quick ? 0.1 : 0.5;
    LND.then = () => {
      dk.classList.remove('on');
      lndCheer();
      sayNow('Krijn', LND_SAY.take);
      if (LND.st === 'lie') lndBar([['Cast off', () => lndGo(), 1]]);
    };
  };
}
// at the lighthouse
function wntCape() {
  const S = LND.s;
  if (S.n === 1 && !S.cloth) { S.cloth = 1; sayNow('Ymke', LND_SAY.cloth); return [['Cast off', () => lndGo(), 1]]; }
  if (S.n === 3 && lndOnce('2')) return sayNow('Ymke', S.cloth ? LND_SAY.aYmke2 : LND_SAY.aYmke), [['Look out', lndLook, 1], lndLeave];
  return null;
}
// in the cove
function wntCove() {
  const S = LND.s;
  if (S.n !== 1) return null;
  S.n = 3;
  S.said += 'b';
  WNT.up = 0.001;
  WNT.T = WNT.t;
  WTC.seen = 1;
  wntGone();
  sayNow('', LND_SAY.bowls3);
  lndCheer();
  setTimeout(() => SX.C && voxSay('baby', 0.55, 0.15), 2600);
  return [['Stay till morning', wntMorning, 1], ...(WTC.sail ? [] : [['Take the dark sail', () => { wtcSail(1); lndCheer(); lndBar([['Stay till morning', wntMorning, 1]]); }]])];
}
function wntMorning() {
  const dk = $('lndDark');
  lndBar([]);
  dk.classList.add('on');
  LND.wait = 1.3;
  LND.then = () => {
    WX.tod = 0.262;
    LND.wait = 0.5;
    LND.then = () => { dk.classList.remove('on'); musicLift(1.2); if (LND.st === 'lie') lndGo(); };
  };
}
HB_ARRIVE.push(e => {
  if (e.o.big === 'Walland' && HM.intro && !(HM.said && Object.values(LND_SAY).includes(HM.said.t)) && LND.s.n === 3 && lndOnce('3')) HM.said = { t: LND_SAY.aQuay };
});
// ---------- the night itself: clear, a steady breeze, and not over before he is there ----------
{
  const _w = weatherUpdate;
  weatherUpdate = function () {
    _w.apply(this, arguments);
    if (!wntHere() || !wntRun()) return;
    const L = WX.loc, w = clamp(L.ws, 0.5, 0.62), f = w / (L.ws || 1);
    Object.assign(L, { storm: 0, rain: 0, fog: 0, ws: w, wx: L.wx * f, wz: L.wz * f });
    WX.stS *= 0.97;
    KU.uCover.value = Math.min(KU.uCover.value, 0.2);
    if (WX.tod > 0.985 || WX.tod < 0.3) WX.tod = 0.985;
  };
}
// (and a good moon: without his lantern his eyes get used to the dark. Rock, shore and boat come out of it a good deal clearer, the water and the sky stay as they are)
{
  const _r = renderer.render;
  renderer.render = function (sc) {
    const on = sc === scene && wntRun() && wntHere() && !CUT.on, k = (WNT.moon = clamp((WNT.moon || 0) + (on ? 0.012 : sc === scene ? -0.02 : 0), 0, 1)) * smooth(0.5, 0.9, DARK);
    if (sc !== scene || k < 0.01) return _r.apply(this, arguments);
    const a = sunL.intensity, b = ambL.intensity, d = CAPT.u.uDim.value;
    sunL.intensity = a * (1 + 0.75 * k);
    ambL.intensity = b * (1 + 0.55 * k);
    CAPT.u.uDim.value = d * (1 - 0.12 * k);
    const o = _r.apply(this, arguments);
    sunL.intensity = a;
    ambL.intensity = b;
    CAPT.u.uDim.value = d;
    return o;
  };
}
const wntHere = () => lndHere() && LND.g.visible && LND.far < 900;
// (and while it lasts the sea has nothing else for him: no tow that comes back, no event)
{
  const _d = dirBusy;
  dirBusy = function () { return (WNH.on || wntRun()) && wntHere() ? true : _d.apply(this, arguments); };
}
// (as long as he has it aboard the water does not shut the cove again, once it has let go of it)
WTD.keep.push(() => (wntRun() && WTD.v > WTC.OPEN + 0.18 ? WTC.OPEN + 0.18 : null));
function wntTick(dt) {
  if (!lndHere() || !LNB.nav || !LND.F || !WTD.done || !WTC.made) {
    if (WNH.on) wntGone();
    LAND.u.uBmA.value.w = 0;
    return;
  }
  if (!WNG.P) { if (!WNG.it) WNG.it = wntGrid(); const t0 = performance.now(); while (performance.now() - t0 < 2) if (WNG.it.next().done) break; if (!WNG.P) return; }
  const S = LND.s, race = wrcBusy(), run = wntRun() && wntHere();
  if (LND.far > 900 || race) { if (WNH.on) wntGone(); }
  if (WNT.ease > 0) WNT.ease -= dt;
  if (run && !race) {
    if (LND.st === 'sail') WNT.t += dt;
    WRC.nope = Math.max(WRC.nope || 0, 2);
    TER.lamp = 0;
    if (!CUT.on) wntKeep(dt), wntShore(dt);
    DOCK.furl = LND.st !== 'sail' || B.anchor ? 1 : 0; // (at anchor her sail comes down: a mast is harder to see)
  } else if (WNH.on && WNH.kind === 'patrol') wntGone();
  if (!race && !run) wntDay(dt);
  if (WNH.on && !CUT.on) {
    if (WNT.halt > 0) wntHalt(dt);
    wntHunt(dt);
    const H = WNH, x = H.x + WNT.S.x, z = H.z + WNT.S.z, fx = -Math.sin(H.h), fz = -Math.cos(H.h), y = seaY(x, z);
    H.g.position.set(x, y - 0.15, z);
    H.g.rotation.set(Math.atan((seaY(x + fx * 3, z + fz * 3) - seaY(x - fx * 3, z - fz * 3)) / 6) * 0.8, H.h, H.heel + 0.03 * Math.sin(time * 1.1), 'YXZ');
    if (H.sp > 4 && H.d < 160 && (H.spl = (H.spl || 0) - dt) < 0) (H.spl = 0.24), splash(x + fx * 5, z + fz * 5, 0.28 + 0.05 * H.sp);
  }
  wntCradleTick(dt);
  wntLights(dt);
  wntLamps();
  wntSounds(dt);
  if (WNT.caskT > 0) WNT.caskT -= dt;
}
SEA_TICKS.push(wntTick);
