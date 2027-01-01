// =====================================================================
//  THE RACE ROUND WALLAND (TRYOUT, stage 1 of docs/WALLAND-PLAN.md). Only there while Walland is (play/shapes-dev.js fetches this file with the island).
//  One line lies off the village. Over it to the east: the short race, round the buoy behind the lighthouse and back. To the west: the whole lap.
//  The island is the mark: a buoy only says where next, and it counts from the shore to far out. The way between is yours.
//   1. the wind of the race   steady, but the land bends it (wrcField): behind high land it is taken, along the foot of a cliff that it blows past it is
//                             squeezed and stronger, right in front of a high wall it stands still. You see it: flat and pale, or dark and ruffled (uWm, render/sea.js)
//   2. the flats              a shoal off De Slikken with a creek through it, between withies. High water: straight over. Half: the mud holds her, seconds, never the race.
//                             Low: dry land, with only the creek through it. The tide stands still for a race, at one of these three (play/walland-tide.js)
//   3. ways                   for each wind the quickest way from everywhere to the finish (wrcRoute): three others sail by it, one in love with the shore, one
//                             afraid of it, one who weighs it up. The same sum says who is ahead
//   4. the ghost              your own best round in this wind, from the second try on. As long as the visit lasts (WRC.best: small whole numbers, ready to be saved)
//  Start, wind shadow and dark water: play/race-craft.js, as in the other races. Test: tests/walland-race.js
// =====================================================================
const WRC = {
  S: BIG.Walland,
  LINE: { x: -5, z: 226, W: 20 }, // the start and the finish (metres from the middle of the island)
  // where next: the buoy, and the point on the land it belongs to. Between that point and far out, anywhere
  // (the point: off the three brothers, passed on the way out and on the way back, on either side of them)
  WAY: (T => ({
    lap: [{ x: -648, z: 78, in: [-500, 20] }, { x: -372, z: -188, in: [-330, -60] }, { x: 318, z: -222, in: [300, -60] }, T[0], T[1]],
    short: [T[1], { x: T[0].x, z: T[0].z, round: true }, T[1]]
  }))([{ x: 632, z: -62, in: [470, 20] }, { x: 654, z: 152, in: [540, 40] }]),
  get TURN() { return this.WAY.lap[3]; },
  WS: 0.72, // the wind of the race, before the land touches it
  K: { lee: 0.6, land: 0.57, squeeze: 0.3, run: 0.22, wall: 0.3, shore: 0.2, mud: 0.7 }, // how much each can take or give
  PACE: 1.46, // how fast the others are: 1 is bare sailing without a good trim, a gust, a groove
  EVEN: 0.7, // the longer her way takes in this wind, the faster her boat (1: they would all three be in at the same moment). So each of them is somewhere near
  BAND: [150, 0.03, 0.04], // seconds behind or ahead / this, at most so much slower or faster (nothing within three seconds). Kept light: he asked
  // what stands in the water and is not in ROCKS: x, z, radius (from the parts' own lists; the test checks it)
  STONES: [[404, 283, 6], [24, 106, 2], [12, 99, 2], [-56, -203, 6], [61, -172, 5.8], [298, 178, 5], [289, 190, 5], [268, 190, 5], [259, 197, 5], [244, 194, 5], [244, 208, 4], [330, 186, 3], [338, 174, 3], [353, 173, 3], [353, 180, 3], [353.5, 188, 3], [354, 196, 3], [354.8, 204, 3], [292, 200, 3], [320.4, 236.5, 3.4], [326.2, 239.2, 2.2], [314.8, 238, 1.8], [664, 88, 7], [688, 100, 5], [708, 108, 4.5], [49, 259, 11]],
  // where the beach runs out further than the plain coastline of the island says: x, z, metres
  SAND: [[416, 138, 7], [332, 144, 10], [259, 180, 20], [176, 198, 15], [-5, 107, 8], [-57, 144, 10], [-139, 159, 8], [-221, 166, 9], [-300, 152, 12], [-383, 141, 16], [-467, 139, 9], [-537, 115, 16], [-578, 112, 17], [-606, 54, 17], [-592, 56, 14], [-572, -22, 12], [-502, -71, 12], [-421, -93, 15]],
  // the creek through the flats, and the shoal it runs through: middle, half its length and how far south
  CREEK: [[214, 236], [252, 226], [286, 232], [318, 222], [352, 228], [386, 211], [420, 196], [452, 172], [486, 158]],
  SHOAL: [362, 116, 178, 132],
  st: 'off', // ready, count, race, done
  len: 'short',
  wf: 0,
  k: 0, // how far the race's own wind has taken over
  best: {},
  rivals: [],
  g: new THREE.Group()
};
scene.add(WRC.g);
const wrcOn = () => WRC.st === 'count' || WRC.st === 'race';
const wrcBusy = () => wrcOn() || WRC.st === 'done'; // (and while the card is up: nothing else begins)
const wrcKey = () => WRC.len + (WRC.F ? 'hml'[WRC.F.c] : '') + Math.round((-WRC.wf * 180) / Math.PI + 720) % 360;
// ---------- 1 and 2: the wind and the flats, on a grid ----------
const WRG = { x0: -904, z0: -472, H: 8, w: 236, h: 126 };
const wrcCreek = (x, z) => {
  let m = 1e9;
  const C = WRC.CREEK;
  for (let i = 1; i < C.length; i++) {
    const [ax, az] = C[i - 1], dx = C[i][0] - ax, dz = C[i][1] - az,
      t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return m;
};
// how firmly the mud holds her here, with the water as it stands (0 to 1; the bottom and the tide: play/walland-tide.js)
const wrcMud = (x, z) => wtdHold(x, z);
// how much of the wind there is at a place: ux, uz is the way it blows
function wrcWindAt(Q, x, z, ux, uz) {
  let lee = 0, sq = 0, wall = 0, s0 = 0, land = 0;
  for (let s = 5; s < 320; s += 9 + s * 0.05) {
    const X = x - ux * s, Z = z - uz * s, d = Q.d(X, Z);
    if (d < 0) { if (-d > 30) s += -d * 0.6; continue; }
    if (!s0) s0 = s;
    land += 9;
    const h = Q.y(X, Z);
    lee = Math.max(lee, smooth(6.5, 1.8, s / Math.max(h, 0.1)) * smooth(3, 15, h));
  }
  for (const a of [-1, 1])
    for (const c of [0.5, 0, -0.5]) {
      const vx = -uz * a * Math.cos(c) + ux * Math.sin(c), vz = ux * a * Math.cos(c) + uz * Math.sin(c);
      for (let s = 10; s < 90; s += 12) {
        const X = x + vx * s, Z = z + vz * s;
        if (Q.d(X, Z) < 0) continue;
        sq = Math.max(sq, smooth(88, 24, s) * smooth(5, 19, Q.y(X, Z)));
      }
    }
  for (let s = 6; s < 60; s += 9) {
    const X = x + ux * s, Z = z + uz * s;
    if (Q.d(X, Z) > 0) wall = Math.max(wall, smooth(58, 18, s) * smooth(8, 22, Q.y(X, Z)));
  }
  // (and wind that comes over land, however low, comes tired: it takes the open water to find its strength again)
  if (s0) lee = Math.max(lee, WRC.K.land * smooth(150, 25, s0) * smooth(10, 70, land));
  // (and right under the shore there is always less of it: the first boat's length or three)
  const off = -Q.d(x, z), by = 1 - WRC.K.shore * smooth(34, 14, off);
  // (and a wind that blows along a coast, however low, gathers there: a strip of dark water beside the land, where there is none for whoever stays out)
  let run = 0;
  if (off > 12 && off < 100) {
    const gx = Q.d(x + 24, z) - Q.d(x - 24, z), gz = Q.d(x, z + 24) - Q.d(x, z - 24), l = Math.hypot(gx, gz) || 1;
    run = smooth(0.7, 0.93, Math.abs(ux * gz - uz * gx) / l) * smooth(14, 32, off) * smooth(98, 66, off);
  }
  return by * (1 - WRC.K.lee * lee) * (1 - WRC.K.wall * wall) * (1 + Math.max(WRC.K.squeeze * sq, WRC.K.run * run) * (1 - lee) * (1 - wall));
}
const WRF = {}; // for each wind and each of the three heights of the water (WTD.RACE): { W, D, M, ways, c }
const wrcFKey = (wf, c) => wf.toFixed(3) + '_' + c;
function* wrcField(wf, c = wtdClass()) {
  const key = wrcFKey(wf, c), T = WTD.RACE[c];
  if (WRF[key]) return WRF[key];
  yield* wtdReady();
  const G = WRF['at' + c] || {};
  const Q = bigQuick('Walland'), { x0, z0, H, w, h } = WRG, n = w * h, ux = Math.sin(wf), uz = Math.cos(wf),
    F = { wf, c, W: new Float32Array(n).fill(1), D: G.D || new Float32Array(n), M: G.M || new Float32Array(n), M2: G.M2 || new Float32Array(n), O: new Uint8Array(n), ways: {} };
  const first = !G.D, hold = (x, z) => wtdHold(x, z, T), rocks = [...WRC.STONES, ...ROCKS.map(e => [e.o.x - WRC.S.x, e.o.z - WRC.S.z, e.o.s * 1.35])].filter(q => Math.abs(q[0]) < 980 && Math.abs(q[1]) < 560);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i, x = x0 + i * H, z = z0 + j * H;
      if (first) {
        F.D[k] = -Q.d(x, z);
        if (F.D[k] < 150) F.D[k] -= WRC.SAND.reduce((m, q) => Math.max(m, q[2] * smooth(120, 50, Math.hypot(x - q[0], z - q[1]))), 0);
        // (as the water falls the beach runs further out)
        const b = wtdBed(x, z);
        if (b > -5 && wtdMud(x, z) < 0.05 && F.D[k] < 90) F.D[k] = Math.min(F.D[k], 9 - (b + T + 1) * 12);
        F.M[k] = hold(x, z);
        F.M2[k] = Math.max(F.M[k], hold(x + 8, z), hold(x - 8, z), hold(x, z + 8), hold(x, z - 8)); // (whoever goes round it keeps a boat's length off)
      }
      const d = F.D[k];
      if (d > -9 && d < 330) F.W[k] = wrcWindAt(Q, x, z, ux, uz);
      // (no room to zigzag: the creek, the gap between the point and the first of the three brothers)
      F.O[k] = (z > 150 && z < 330 && wrcCreek(x, z) < 17 && hold(x, z + 20) + hold(x, z - 20) > 0.3) ? 2 : Math.abs(x - 632) < 24 && z > 40 && z < 120 ? 3 : 0;
      if (d < 12 || rocks.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + (q[2] > 4 ? 11 : 8)) || (wtdMud(x, z) > 0.1 && wtdBed(x, z) + T > -0.4)) F.O[k] = 1; // (the last one: mud that lies dry)
    }
    if (j % 4 === 3) yield 0;
  }
  WRF['at' + c] = { D: F.D, M: F.M, M2: F.M2 };
  WRF.D = F.D;
  return (WRF[key] = F);
}
const wrcRead = (A, x, z) => {
  const { x0, z0, H, w, h } = WRG, fx = clamp((x - x0) / H, 0, w - 1.001), fz = clamp((z - z0) / H, 0, h - 1.001), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * w + i;
  return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + w] * (1 - a) + A[k + w + 1] * a) * b;
};
const wrcCell = (x, z) => clamp(Math.round((z - WRG.z0) / WRG.H), 0, WRG.h - 1) * WRG.w + clamp(Math.round((x - WRG.x0) / WRG.H), 0, WRG.w - 1);
// ---------- 3: the quickest way from everywhere ----------
const WRD = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [-1, 2], [-1, 1], [-2, 1], [-1, 0], [-2, -1], [-1, -1], [-1, -2], [0, -1], [1, -2], [1, -1], [2, -1]];
const WRC_LIKE = {
  best: () => 1,
  // in love with the shore, afraid of it: the same sum, but every metre out, or in, costs her more than it does
  hug: d => 1 + 1.0 * smooth(24, 80, d),
  wide: d => 1 + 0.7 * smooth(105, 45, d)
};
// how fast at this angle, against the wind too: the zigzag is in it
const wrcPolar = (() => {
  let v = 0, NG = 0;
  return a => {
    if (NG !== D.sail.nogo) {
      NG = D.sail.nogo;
      v = polar(NG + 0.13, NG) * Math.cos(NG + 0.13) * 0.87; // (and what each tack costs)
    }
    return a < NG + 0.13 ? v / Math.cos(a) : polar(a, NG);
  };
})();
function* wrcRoute(F, like, goals, wall) {
  const { x0, z0, H, w, h } = WRG, n = w * h, T = new Float32Array(n).fill(1e9), N = new Int32Array(n).fill(-1), C = new Float32Array(n),
    E = WRD.map(([a, b]) => (Math.hypot(a, b) * H) / (D.sail.speed * wrcPolar(Math.abs(wrapA(Math.atan2(-a, -b) - F.wf)))) / 2),
    up = WRD.map(([a, b]) => Math.abs(wrapA(Math.atan2(-a, -b) - F.wf)) < (Math.abs(Math.sin(F.wf)) > 0.7 ? 1.2 : 1)), // (against the wind: each leg of the zigzag counts)
    gap = WRD.map(([a, b]) => Math.abs(wrapA(Math.atan2(-a, -b) - F.wf)) < 1.3), // (through the gap at the cape: with the wind, or not at all)
    // (at low water nobody beats up the creek between two dry banks: with the wind along it, only downwind)
    beat = WRD.map(([a, b]) => F.c === 2 && ((a * 0.96 - b * 0.27) / Math.hypot(a, b)) * (Math.sin(F.wf) * 0.96 - Math.cos(F.wf) * 0.27) < -0.3),
    hk = [], hv = [];
  for (let k = 0; k < n; k++) C[k] = F.O[k] === 1 ? 0 : (like(F.D[k]) / (WRC.WS * F.W[k])) / (1 - WRC.K.mud * F.M2[k]);
  const push = (k, v) => {
      let i = hk.length;
      hk.push(k), hv.push(v);
      while (i) {
        const p = (i - 1) >> 1;
        if (hv[p] <= v) break;
        hk[i] = hk[p], hv[i] = hv[p], (i = p);
      }
      hk[i] = k, hv[i] = v;
    },
    pop = () => {
      const r = hk[0], k = hk.pop(), v = hv.pop(), m = hk.length;
      if (m) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= m) break;
          if (c + 1 < m && hv[c + 1] < hv[c]) c++;
          if (hv[c] >= v) break;
          hk[i] = hk[c], hv[i] = hv[c], (i = c);
        }
        hk[i] = k, hv[i] = v;
      }
      return r;
    };
  for (const [x, z] of goals) { const k = wrcCell(x, z); T[k] = 0; push(k, 0); }
  const done = new Uint8Array(n);
  let c = 0;
  while (hk.length) {
    const k = pop();
    if (done[k]) continue;
    done[k] = 1;
    if (++c % 3000 === 0) yield 0;
    const i = k % w, j = (k / w) | 0;
    for (let q = 0; q < 16; q++) {
      const a = i - WRD[q][0], b = j - WRD[q][1];
      if (a < 0 || b < 0 || a >= w || b >= h) continue;
      const m = b * w + a;
      if (done[m] || !C[m]) continue;
      if (wall && wall(x0 + a * H, z0 + b * H) * wall(x0 + i * H, z0 + j * H) === 2) continue;
      const t = T[k] + E[q] * (C[k] + C[m]) * (gap[q] && (F.O[k] === 3 || F.O[m] === 3) ? 14 : up[q] && (F.O[k] || F.O[m]) ? 5 : 1) * (beat[q] && F.O[k] === 2 ? 9 : 1);
      if (t < T[m]) { T[m] = t; N[m] = k; push(m, t); }
    }
  }
  return { T, N };
}
// which way the line lies: square to the course if the wind lets her cross it that way, and with room before and behind it
function wrcLay(F, wf) {
  const L = WRC.LINE, free = (x, z) => wrcRead(F.D, x, z) > 20 && F.O[wrcCell(x, z)] !== 1;
  let b = null;
  for (let a = -1.4; a <= 1.4; a += 0.1) {
    const h = -Math.PI / 2 + a, r = Math.abs(wrapA(h - wf)), nx = -Math.sin(h), nz = -Math.cos(h);
    if (r < 1.12 || r > Math.PI - 1.12) continue;
    let ok = true;
    for (const s of [-80, -55, -30, 30, 48]) for (const q of [-14, 14]) if (!free(L.x + nx * s - nz * q, L.z + nz * s + nx * q)) ok = false;
    const v = Math.abs(a) + 0.5 * Math.abs(r - Math.PI / 2) + (ok ? 0 : 5);
    if (!b || v < b.v) b = { v, h, nx, nz };
  }
  return b; // (nx, nz: eastward over the line)
}
// everything a wind needs, a little at a time: first what is asked for
function* wrcMake(wf, len, c) {
  const F = yield* wrcField(wf, c), L = WRC.LINE;
  if (!F.line) F.line = wrcLay(F, wf);
  const G = F.line, goals = [], turn = [[WRC.TURN.x, WRC.TURN.z]];
  for (let q = -14; q <= 14; q += 7) goals.push([L.x + G.nx * 6 - G.nz * q, L.z + G.nz * 6 + G.nx * q]);
  // (once round: the line stands as a wall from the village to far out)
  // (between its posts as it lies, beyond them straight north and south)
  const wall = (x, z) => {
    if (z < 60) return 0;
    const dx = x - L.x, dz = z - L.z, la = -dx * G.nz + dz * G.nx, q = clamp(la, -L.W, L.W);
    return (Math.abs(la) <= L.W ? dx * G.nx + dz * G.nz : dx + q * G.nz) > 0 ? 1 : 2;
  };
  for (const l of len === 'short' ? ['short', 'lap'] : ['lap', 'short'])
    for (const [n, f] of Object.entries(WRC_LIKE)) {
      if (!F.ways[l + n]) F.ways[l + n] = l === 'lap' ? [yield* wrcRoute(F, f, goals, wall)] : [yield* wrcRoute(F, f, turn), yield* wrcRoute(F, f, goals)];
      if (n === 'wide') F[l] = 1;
    }
  return F;
}
const WRJ = { it: null, key: '' };
function wrcWant(wf, len, now, c = WRJ.c === undefined || now ? wtdClass() : WRJ.c) {
  const key = wrcFKey(wf, c) + len;
  if (WRJ.key !== key) {
    WRJ.key = key;
    WRJ.c = c;
    WRJ.it = wrcMake(wf, len, c);
  }
  const t0 = performance.now(), F = () => WRF[wrcFKey(wf, c)];
  while (WRJ.it && (now ? !(F() && F()[len]) : performance.now() - t0 < 3)) if (WRJ.it.next().done) WRJ.it = null;
  return F() && F()[len] ? F() : null;
}
// the short race is two ways: out to the turn, and home
const wrcLeg = i => (WRC.len === 'short' && i > 2 ? 1 : 0);
// the last fifty metres, or already past it: straight for the line
const wrcHome = p => {
  if (p.i <= wrcMarks().length) return false;
  const d = Math.hypot(p.x - WRC.S.x - WRC.LINE.x, p.z - WRC.S.z - WRC.LINE.z);
  return d < 48 || (d < 170 && wrcGate(p, -1).a < 0);
};
// how many seconds of good sailing are left from here (p: a boat; i: her next mark)
function wrcLeft(p) {
  const R = WRC.F.ways[WRC.len + 'best'], x = p.x - WRC.S.x, z = p.z - WRC.S.z,
    read = T => {
      let b = 1e9;
      const k = wrcCell(x, z);
      for (const q of [0, 1, -1, WRG.w, -WRG.w]) {
        const m = clamp(k + q, 0, T.length - 1), X = WRG.x0 + (m % WRG.w) * WRG.H, Z = WRG.z0 + ((m / WRG.w) | 0) * WRG.H;
        if (WRC.len === 'lap' && p.i < 2 && T[m] < WRC.full * 0.5) continue; // (just over the line: not what lies behind it)
        b = Math.min(b, T[m] + Math.hypot(X - x, Z - z) / 9);
      }
      return b < 1e8 ? (p.left0 = b) : p.left0 || 1; // (squeezed between the rocks: as it was a moment ago)
    };
  if (p.i < 1) return WRC.full;
  if (wrcHome(p)) return Math.hypot(x - WRC.LINE.x, z - WRC.LINE.z) / 9;
  return R[1] && !wrcLeg(p.i) ? read(R[0].T) + R[1].T[wrcCell(WRC.TURN.x, WRC.TURN.z)] : read(R[wrcLeg(p.i)].T);
}
// ---------- the marks ----------
const WRB = {};
function wrcBuild() {
  if (WRB.line) return;
  const mk = () => {
    const m = bakedLOD('royal red', 170), g = new THREE.Group();
    g.add(m);
    g.userData.b = m;
    g.visible = false;
    WRC.g.add(g);
    return g;
  };
  wrcBuoys(mk);
  WRB.line = [-1, 1].map(() => {
    const m = postMake(), f = new THREE.Mesh(FLAGG, new THREE.MeshBasicMaterial({ color: 0xff8a2b, side: THREE.DoubleSide }));
    m.add(f);
    m.userData.f = f;
    WRC.g.add(m);
    return m;
  });
}
// the reefs and currents of the open sea that happen to lie here make way
function wrcClean() {
  const n = NAV.reefs.length * 1e4 + SWX.cur.length * 100 + SWX.calm.length;
  if (n === WRB.n0) return;
  const near = (x, z) => Math.abs(x - WRC.S.x) < 950 && Math.abs(z - WRC.S.z) < 480;
  NAV.reefs = NAV.reefs.filter(R => !R.heads.some(h => near(h.x, h.z)) || void (R.g.parent && R.g.parent.remove(R.g)));
  SWX.cur = SWX.cur.filter(c => !near(c.x, c.z));
  SWX.calm = SWX.calm.filter(c => !near(c.x, c.z) || void (c.m && c.m.parent && c.m.parent.remove(c.m)));
  WRB.n0 = NAV.reefs.length * 1e4 + SWX.cur.length * 100 + SWX.calm.length;
}
function wrcBuoys(mk) {
  WRB.lap = WRC.WAY.lap.map(mk);
  WRB.ring = softRing(6.6, 9.3, { color: 0xffe08a, opacity: 0.6, torn: 0.25 });
  WRB.glow = gdGlow(0xffd68a, 9);
  WRC.g.add(WRB.ring, WRB.glow);
  // the withies: poles on both sides of the creek
  const P = [], C = WRC.CREEK;
  for (let i = 1, r = 0; i < C.length; i++) {
    const dx = C[i][0] - C[i - 1][0], dz = C[i][1] - C[i - 1][1], l = Math.hypot(dx, dz);
    for (; r < l; r += 15) for (const s of [-1, 1]) {
      const x = C[i - 1][0] + (dx * r) / l - (dz / l) * 10.5 * s, z = C[i - 1][1] + (dz * r) / l + (dx / l) * 10.5 * s;
      if (wtdMud(x - (dz / l) * 4 * s, z + (dx / l) * 4 * s) > 0.3) P.push([x, z]);
    }
    r -= l;
  }
  const geo = bakedGeo('yard pile2');
  if (geo) {
    const m = new THREE.InstancedMesh(geo, BLIGHT.mat(), P.length), o = new THREE.Object3D();
    P.forEach(([x, z], i) => {
      o.position.set(x + WRC.S.x, 1.7, z + WRC.S.z);
      o.rotation.set(0.1 * Math.sin(i * 7), i, 0.1 * Math.cos(i * 5));
      o.scale.set(0.75, 3, 0.75);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.frustumCulled = false;
    WRC.g.add((WRB.withy = m));
  }
}
// the line where it lies now
function wrcLine() {
  const L = WRC.LINE, G = WRC.F.line;
  WRB.line.forEach((m, i) => m.position.set(WRC.S.x + L.x - G.nz * L.W * (i ? 1 : -1), 0, WRC.S.z + L.z + G.nx * L.W * (i ? 1 : -1)));
}
const wrcMarks = () => WRC.WAY[WRC.len];
// the next thing to sail for (world): a mark, or the line
function wrcNext(i) {
  const M = wrcMarks()[i - 1], q = i < 1 || !M ? WRC.LINE : M;
  return { x: q.x + WRC.S.x, z: q.z + WRC.S.z, line: q === WRC.LINE };
}
// where she is against the line: a: metres still to go to it, la: metres off its middle; way 1 eastward, -1 westward
function wrcGate(p, way) {
  const L = WRC.LINE, G = WRC.F.line, dx = p.x - WRC.S.x - L.x, dz = p.z - WRC.S.z - L.z;
  return { a: -(dx * G.nx + dz * G.nz) * way, la: -dx * G.nz + dz * G.nx, h: Math.atan2(-G.nx * way, -G.nz * way) };
}
// did her last step (from px, pz) take her past her next mark?
function wrcPast(p, px, pz) {
  const M = wrcMarks()[p.i - 1], S = WRC.S;
  if (!M) {
    // the finish: over the line, whichever way (whoever sailed past it comes back over it)
    const a0 = wrcGate({ x: px, z: pz }, -1), a1 = wrcGate(p, -1);
    return a0.a > 0 !== a1.a > 0 && Math.abs(a1.la) < WRC.LINE.W + 3;
  }
  const x = p.x - S.x, z = p.z - S.z, x0 = px - S.x, z0 = pz - S.z;
  if (Math.hypot(x - M.x, z - M.z) < 26) return true;
  if (M.round) {
    // (round it: past the buoy on its far side counts too)
    const s = q => (q[0] - M.x) * 0.2 + (q[1] - M.z) * -0.98;
    return s([x0, z0]) < 0 !== s([x, z]) < 0 && Math.hypot(x - M.x, z - M.z) < 90;
  }
  const [ix, iz] = M.in, ex = M.x - ix, ez = M.z - iz, c = (a, b) => ex * (b - iz) - ez * (a - ix), t = ((x - ix) * ex + (z - iz) * ez) / (ex * ex + ez * ez);
  return t > 0 && t < 4 && c(x0, z0) < 0 !== c(x, z) < 0;
}
// ---------- the race ----------
const wrcWay = () => (WRC.len === 'lap' ? -1 : 1);
function wrcField3() {
  wrcClear();
  const G = WRC.F.line, L = WRC.LINE, w = wrcWay(), me = wrcGate(B, w);
  // the shore in green, the sea in red, and the blue one who weighs it up
  WRC.rivals = [['hug', 0x3d6b4a, -0.72, 0.9], ['wide', 0xa8322a, 0.72, 1.2], ['best', 0x2f5f8a, 0.24, 0.5]].map(([like, col, la, late], k) => {
    const r = mkRival(col, 0xf6eedb), side = la * L.W * (WRC.len === 'lap' ? 1 : -1);
    late += Math.random() * 0.9;
    let d = Math.max(me.a + 10 + 4 * k, 8 * (WRC.cd + late));
    const at = s => [L.x - G.nx * w * s - G.nz * side, L.z - G.nz * w * s + G.nx * side];
    while (d > me.a + 4 && WRC.F.O[wrcCell(...at(d))] === 1) d -= 4;
    const [x, z] = at(d);
    return Object.assign(r, { like, x: x + WRC.S.x, z: z + WRC.S.z, h: me.h, sp: Math.min(10, d / (WRC.cd + late)), late, side, i: 0, tack: k % 2 ? 1 : -1, tackT: 0, skill: WRC.PACE * (WRC.len === 'short' ? 1 + 0.07 * Math.abs(Math.sin(WRC.wf)) - 0.05 * Math.max(0, -Math.cos(WRC.wf)) : 1 + 0.09 * Math.max(0, Math.sin(WRC.wf))) * // (out and back along the wind: more tacks, and they lose more in them than he does; with the wind onto the village they are the better reachers)
       Math.pow(wrcLong(like) / wrcLong('best'), WRC.EVEN), done: 0, wT: 0, wf: WRC.wf, ws: WRC.WS, heel: 0, k, t: 0 });
  });
}
// how long that way takes, bare, from the line to the line
function wrcLong(like) {
  const F = WRC.F, key = WRC.len + like + 'T', G = F.line, w = wrcWay(), L = WRC.LINE;
  if (F[key]) return F[key];
  let k = wrcCell(L.x + G.nx * w * 14, L.z + G.nz * w * 14), T = 0;
  for (const R of F.ways[WRC.len + like])
    for (let s = 0; s < 3000 && R.N[k] >= 0; s++) {
      const m = R.N[k], a = (m % WRG.w) - (k % WRG.w), b = ((m / WRG.w) | 0) - ((k / WRG.w) | 0);
      T += (Math.hypot(a, b) * WRG.H * ((F.O[k] || F.O[m]) && Math.abs(wrapA(Math.atan2(-a, -b) - F.wf)) < D.sail.nogo + 0.13 ? 2 : 1)) / (D.sail.speed * WRC.WS * 0.5 * (F.W[k] + F.W[m]) * (1 - WRC.K.mud * 0.5 * (F.M[k] + F.M[m])) * wrcPolar(Math.abs(wrapA(Math.atan2(-a, -b) - F.wf))));
      k = m;
    }
  return (F[key] = Math.max(1, T));
}
function wrcClear() {
  for (const r of WRC.rivals) scene.remove(r.g);
  WRC.rivals = [];
}
function wrcCount(cd) {
  if (typeof seaClear === 'function') seaClear();
  WRC.st = 'count';
  WRC.want = undefined;
  WRC.cd = cd;
  WRC.i = WRC.over = WRC.t = WRC.place = WRC.lost = 0;
  WRC.rec = [];
  WRC.full = wrcFull();
  LQ.length = 0;
  lineEl.style.opacity = 0;
  $('hint').style.opacity = 0;
  B.i = undefined;
  wrcCard(null);
  wrcField3();
  ping(660);
}
function wrcFull() {
  const R = WRC.F.ways[WRC.len + 'best'], L = WRC.LINE, G = WRC.F.line, w = wrcWay(), k = wrcCell(L.x + G.nx * w * 14, L.z + G.nz * w * 14);
  return R[0].T[k] + (WRC.len === 'lap' ? 0 : R[1].T[wrcCell(WRC.TURN.x, WRC.TURN.z)]);
}
// he turned away, or lies still, or went home: not a word
function wrcOff() {
  WRC.st = 'ready';
  WRC.lined = 0;
  WRC.nope = 20;
  for (const r of WRC.rivals) r.quit = 20;
  wrcGhostShow(false);
}
// put him before the line, the race about to begin
function wrcGo(len, deg) {
  const S = WRC.S;
  if (deg !== undefined) WRC.wf = wrapA((-deg * Math.PI) / 180);
  wrcSetWind();
  WRC.len = len;
  WRC.F = wrcWant(WRC.wf, len, true);
  wrcBuild();
  wrcLine();
  if (B.anchor) toggleAnchor();
  const w = wrcWay(), G = WRC.F.line, L = WRC.LINE, d = 64;
  B.x = B.px = B.lx = S.x + L.x - G.nx * w * d;
  B.z = B.pz = B.lz = S.z + L.z - G.nz * w * d;
  B.h = wrcGate(B, w).h;
  B.hv = 0;
  B.speed = 5.5;
  WK.pts.length = 0;
  GRUN.m = GRUN.n = 0; // (every try begins alike)
  B.sheet = B.sOpt = smooth(D.sail.nogo, 2.7, Math.abs(wrapA(B.h - WRC.wf)));
  cam.yo = 0;
  GUST.forEach(g => (g.on = 0));
  WRC.k = 1;
  wrcCount(8);
}
// the wind of the world turns to that of the race (nothing is kept while the tryout islands are there)
function wrcSetWind() {
  D.sail.windDir = (((-WRC.wf * 180) / Math.PI) % 360 + 360) % 360;
  D.sail.windWander = 0;
}
function wrcGun() {
  WRC.st = 'race';
  WRC.t = 0;
  WRC.over = wrcGate(B, wrcWay()).a < 0 ? 1 : 0;
  rcfGun();
}
function wrcFinish() {
  WRC.st = 'done';
  WRC.doneT = 0;
  WRC.place = 1 + WRC.rivals.filter(r => r.done).length;
  LND.s.r = (LND.s.r || 0) + 1; // (a flag on the mast of the village: play/walland-feast.js)
  if (WRC.place === 1) LND.s.w = (LND.s.w || 0) + 1;
  const k = wrcKey(), b = WRC.best[k], T = WRC.t;
  WRC.was = b && b.T;
  if (!b || T < b.T) WRC.best[k] = { T: +T.toFixed(1), P: WRC.rec };
  ping(WRC.place === 1 ? 1320 : 990);
  if (WRC.place === 1 && typeof musicCue === 'function') musicCue('win');
  wrcCard(k);
}
// ---------- the card: one, small, at the bottom; one button ----------
const WRE = document.createElement('div');
WRE.id = 'wrcCard';
{
  const st = document.createElement('style');
  st.textContent =
    '#wrcCard{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 128px);transform:translate(-50%,24px);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;z-index:7;background:var(--paper);color:var(--ink);border:1.5px solid var(--ink);border-radius:9px;box-shadow:var(--lift);padding:10px 12px 12px 16px;display:flex;align-items:center;gap:16px;font:15px/1.3 var(--fe);white-space:nowrap}' +
    '#wrcCard.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#wrcCard b{display:block;font:400 21px/1.15 var(--fsc);color:var(--red)}#wrcCard button{font:400 18px/1 var(--fsc);min-width:92px;min-height:52px;border-radius:8px;border:1.5px solid var(--ink);background:#f0b93a;color:var(--ink)}' +
    '#wrcDark{position:fixed;inset:0;background:#0d1a22;opacity:0;pointer-events:none;transition:opacity .16s;z-index:6}#wrcDark.on{opacity:1}#wrcPl{font-size:26px!important;line-height:30px}';
  document.head.append(st);
  const dk = document.createElement('div');
  dk.id = 'wrcDark';
  document.body.append(WRE, dk);
}
function wrcCard(k) {
  WRE.classList.toggle('on', !!k);
  if (!k) return;
  const T = WRC.t, w = WRC.was, d = w ? T - w : 0;
  WRE.innerHTML = '<div><b>' + ['First', 'Second', 'Third', 'Fourth'][WRC.place - 1] + '</b>' + fmtT(T) + (w ? ' · ' + (d < 0 ? Math.abs(d).toFixed(1) + ' s faster' : '+' + d.toFixed(1) + ' s') : '') + '</div>';
  const b = document.createElement('button');
  b.textContent = 'Again';
  b.onclick = () => {
    const D1 = $('wrcDark');
    D1.classList.add('on');
    wrcCard(null);
    setTimeout(() => {
      wrcGo(WRC.len);
      setTimeout(() => D1.classList.remove('on'), 120);
    }, 170);
  };
  WRE.append(b);
}
// under his speed: the count, or his place
const wrcHud = () =>
  WRC.st === 'count' ? '<br><b class="rcd">' + Math.max(1, Math.ceil(WRC.cd)) + '</b>'
  : WRC.st !== 'race' ? ''
  : WRC.over ? '<br>too soon · go back'
  : WRC.i ? '<br><b id="wrcPl">' + ['1st', '2nd', '3rd', '4th'][wrcPlace() - 1] + '</b>' : '<br>go!';
function wrcPlace() {
  const m = wrcLeft(WRC.me);
  return 1 + WRC.rivals.filter(r => r.done || wrcLeft(r) < m).length;
}
// (nobody else says a word while it lasts, unless it is about her sail or her keel)
for (const n of ['say', 'hint']) {
  const f = n === 'say' ? say : hint,
    w = function (a, b) {
      return (typeof lndQuiet === 'function' && lndQuiet() ? !/canvas|upright|over she|knocked/i.test(n === 'say' ? b : a) : wrcBusy() && !/sail|canvas|upright|over she|knocked/i.test(n === 'say' ? b : a)) ? undefined : f.apply(this, arguments);
    };
  if (n === 'say') say = w;
  else hint = w;
}
{
  const _f = findLanding;
  findLanding = function () {
    _f.apply(this, arguments);
    if (wrcOn()) landing = null; // (no Dock button over the water he looks at)
  };
  const _p = seaPill, _e = evShow, _s = seaPop;
  // (nor the words of praise: "She sings!" lay over the water he was reading)
  const hush = () => wrcBusy() || (typeof lndQuiet === 'function' && lndQuiet()); // (round Walland the ordinary game keeps its words to itself: walland-landings.js)
  seaPop = function () {
    return hush() ? undefined : _s.apply(this, arguments);
  };
  seaPill = function (h) {
    return h && hush() ? undefined : _p.apply(this, arguments);
  };
  evShow = function (cls) {
    return hush() && !/danger/.test(cls || '') ? undefined : _e.apply(this, arguments);
  };
}
// ---------- the ghost ----------
function wrcGhostShow(on) {
  let g = WRB.ghost;
  if (on && !g) {
    const r = mkRival(0xdfeef2, 0xf4fbff);
    g = WRB.ghost = r.g;
    g.userData.rig = r.rig;
    const m = new THREE.MeshBasicMaterial({ color: 0xe9fbff, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
    g.traverse(q => { if (q.isMesh) (q.material = m), (q.castShadow = false); });
    WRB.gm = m;
  }
  if (g) g.visible = !!on;
}
function wrcGhostTick() {
  const b = WRC.best[wrcKey()], P = b && b.P, on = wrcOn() && P && P.length > 2;
  if (!on) return wrcGhostShow(false);
  const f = clamp((WRC.st === 'race' ? WRC.t : 0) * 2, 0, P.length - 1.001), i = Math.floor(f), u = f - i, p = P[i], q = P[i + 1] || p;
  wrcGhostShow(true);
  const g = WRB.ghost, x = WRC.S.x + lerp(p[0], q[0], u) / 10, z = WRC.S.z + lerp(p[1], q[1], u) / 10, h = p[2] / 100 + wrapA((q[2] - p[2]) / 100) * u, rel = wrapA(h - WRC.wf), sd = rel > 0 ? -1 : 1;
  g.position.set(x, seaY(x, z) - 0.2, z);
  g.rotation.set(0, h, -sd * 0.12);
  g.userData.rig.rotation.y = sd * (0.14 + 1.2 * smooth(D.sail.nogo, 2.7, Math.abs(rel)));
  sailSet(g.userData.main.geometry, 5, [0, 1.0, 0.12], [0, 6.3, 0.1], [0, 1.0, 2.5], sd * 0.5, 0.02, time);
  sailSet(g.userData.jib.geometry, 4, [0, 1.32, -3.35], [0, 5.3, -0.05], [0, 1.15, -0.12], sd * 0.4, 0.02, time);
  const near = Math.min(Math.hypot(x - camera.position.x, z - camera.position.z) / 14, Math.hypot(x - B.x, z - B.z) / 7);
  WRB.gm.opacity = 0.26 * smooth(0.35, 1, near) * (WRC.st === 'count' ? 0.6 : 1);
  g.visible = WRB.gm.opacity > 0.01;
}
// ---------- the others ----------
const wrcFree = (x, z) => WRC.F.O[wrcCell(x, z)] !== 1;
function wrcRival(r, dt) {
  const S = WRC.S, F = WRC.F, NG = D.sail.nogo, w = wrcWay(), x = r.x - S.x, z = r.z - S.z, start = !r.i && !r.quit;
  rcfShade(r, dt);
  r.t += dt;
  r.tackT += dt;
  let want, tg;
  if (r.done || r.quit) {
    want = r.h;
    if (!wrcFree(x - Math.sin(r.h) * 30, z - Math.cos(r.h) * 30)) want = r.h + 1;
    tg = { x: r.x - Math.sin(r.h) * 200, z: r.z - Math.cos(r.h) * 200 };
  } else if (start) {
    const L = WRC.LINE, G = F.line, tx = L.x - G.nz * r.side + G.nx * w * 12, tz = L.z + G.nx * r.side + G.nz * w * 12;
    want = Math.atan2(-(tx - x), -(tz - z));
    tg = { x: tx + S.x, z: tz + S.z };
  } else {
    // some way ahead on her own way from here
    const R = F.ways[WRC.len + r.like][wrcLeg(r.i)];
    let k = wrcCell(x, z);
    if (R.N[k] < 0) for (const q of [1, -1, WRG.w, -WRG.w, 2, -2, 2 * WRG.w, -2 * WRG.w]) if (R.N[k + q] >= 0) { k += q; break; }
    for (let q = 0; q < 4 && R.N[k] >= 0; q++) k = R.N[k];
    tg = { x: S.x + WRG.x0 + (k % WRG.w) * WRG.H, z: S.z + WRG.z0 + ((k / WRG.w) | 0) * WRG.H };
    if (wrcHome(r)) {
      const w1 = wrcGate(r, -1).a > 0 ? -18 : 18; // (a little beyond it)
      tg = { x: S.x + WRC.LINE.x + F.line.nx * w1, z: S.z + WRC.LINE.z + F.line.nz * w1 };
    } else if (Math.hypot(tg.x - r.x, tg.z - r.z) < 9) {
      // (at the end of it: on through the line, or round)
      const n = wrcNext(r.i);
      tg = n.line ? { x: n.x - F.line.nx * 30, z: n.z - F.line.nz * 30 } : n;
    }
    want = Math.atan2(-(tg.x - r.x), -(tg.z - r.z));
    const clear = h => [16, 30, 46].every(s => wrcFree(x - Math.sin(h) * s, z - Math.cos(h) * s));
    const rel = wrapA(want - r.wf);
    // (twelve seconds and no nearer: for a moment the wind lets her straight through, wherever it was that held her)
    const l = wrcLeft(r) + (r.i < 2 && WRC.len === 'lap' ? 1e4 : 0);
    if (r.free > 0) r.free -= dt;
    else if (r.least === undefined || l < r.least - 1) (r.least = l), (r.leastT = 0);
    else if ((r.leastT += dt) > 12) (r.free = 7), (r.least = undefined), (r.slips = (r.slips || 0) + 1);
    if (r.free > 0) r.tack = Math.sign(rel || 1);
    else if (Math.abs(rel) < NG + 0.1) {
      // against the wind: a zigzag round her way, as far as the water goes
      if ((Math.sign(rel || 1) !== r.tack && Math.abs(rel) > 0.3 && r.tackT > 6) || (!clear(r.wf + r.tack * (NG + 0.13)) && r.tackT > 2.5) || (r.lee && r.tackT > 6)) {
        if (clear(r.wf - r.tack * (NG + 0.13)) || r.tackT > 14) (r.tack = -r.tack), (r.tackT = 0);
      }
      want = r.wf + r.tack * (NG + 0.13);
    } else r.tack = Math.sign(rel);
    const w1 = rcfHelm(r, want, { x: want === want ? r.x - Math.sin(want) * 120 : tg.x, z: r.z - Math.cos(want) * 120 }, dt);
    if (clear(w1)) want = w1;
    if (!clear(want))
      for (const a of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.3, -1.3]) if (Math.abs(wrapA(want + a - r.wf)) > NG + 0.05 && clear(want + a)) { want += a; break; }
  }
  r.h += clamp(wrapA(want - r.h) * 2, -1, 1) * 1.0 * dt;
  const ar = Math.abs(wrapA(r.h - r.wf)), B0 = WRC.BAND, ld = WRC.i && r.i && !r.done ? wrcLeft(r) - wrcLeft(WRC.me) : 0,
    band = 1 + clamp((ld - Math.sign(ld) * Math.min(3, Math.abs(ld))) / B0[0], -B0[1], B0[2]);
  r.ws = WRC.WS * wrcRead(F.W, x, z);
  r.mud = wrcMud(x, z);
  let sp = r.done ? 3 : D.sail.speed * Math.min(1.25, rcfWs(r, r.ws)) * polar(ar, NG) * r.skill * band * shipSpeedK() * (1 - WRC.K.mud * r.mud);
  if (start && WRC.st === 'count') sp = Math.min(10, Math.max(1, wrcGate(r, w).a) / Math.max(0.5, WRC.cd + r.late));
  if (r.free > 0) sp = Math.max(sp, 4.5);
  r.sp += (sp - r.sp) * Math.min(1, dt * 0.7);
  const ox = r.x, oz = r.z;
  r.x -= Math.sin(r.h) * r.sp * dt;
  r.z -= Math.cos(r.h) * r.sp * dt;
  // (never ashore: the shore pushes her off long before)
  {
    const X = r.x - S.x, Z = r.z - S.z, d = wrcRead(F.D, X, Z);
    if (d < 9) {
      const gx = wrcRead(F.D, X + 4, Z) - wrcRead(F.D, X - 4, Z), gz = wrcRead(F.D, X, Z + 4) - wrcRead(F.D, X, Z - 4), l = Math.hypot(gx, gz) || 1;
      r.x += (gx / l) * (9 - d) * Math.min(1, dt * 3);
      r.z += (gz / l) * (9 - d) * Math.min(1, dt * 3);
    }
    // (and never through another boat: she gives way sideways)
    for (const o of [B, ...WRC.rivals]) {
      if (o === r) continue;
      const dx = r.x - o.x, dz = r.z - o.z, e = Math.hypot(dx, dz) || 1, near = 6.5 - e;
      if (near <= 0) continue;
      const sx = Math.cos(r.h), sz = -Math.sin(r.h), k = (dx * sx + dz * sz >= 0 ? 1 : -1) * near * Math.min(1, dt * 2.2);
      if (wrcRead(F.D, X + sx * k * 3, Z + sz * k * 3) > 9) (r.x += sx * k), (r.z += sz * k);
    }
    for (const q of WRC.STONES) {
      const dx = X - q[0], dz = Z - q[1], e = Math.hypot(dx, dz) || 1, o = q[2] + 5 - e;
      if (o > 0) (r.x += (dx / e) * o * Math.min(1, dt * 4)), (r.z += (dz / e) * o * Math.min(1, dt * 4));
    }
  }
  if (start ? WRC.st === 'race' && wrcGate(r, w).a < 0 : !r.done && !r.quit && wrcPast(r, ox, oz)) {
    r.i++;
    if (r.i > wrcMarks().length + 1) (r.done = 1), (r.T = WRC.t);
  }
  // how she looks (as in play/races.js)
  const sd = wrapA(r.h - r.wf) > 0 ? -1 : 1, soft = Math.max(r.sh || 0, smooth(0.8, 0.45, r.ws / WRC.WS) * 0.8), bl = sd * 0.55 * (1 - 0.7 * soft), fl = 0.03 + 0.12 * soft;
  r.rig.rotation.y += (sd * (0.14 + 1.2 * smooth(NG, 2.7, ar)) - r.rig.rotation.y) * Math.min(1, dt * 4);
  sailSet(r.g.userData.main.geometry, 5, [0, 1.0, 0.12], [0, 6.3, 0.1], [0, 1.0, 2.5], bl, fl, time + r.k * 9);
  sailSet(r.g.userData.jib.geometry, 4, [0, 1.32, -3.35], [0, 5.3, -0.05], [0, 1.15, -0.12], bl * 0.8, fl, time + 1);
  r.g.userData.pen.rotation.y = r.wf - r.h;
  r.heel += ((-sd * 0.14 * r.sp) / 8 - r.heel) * Math.min(1, dt * 2);
  const y = seaY(r.x, r.z), fx = -Math.sin(r.h), fz = -Math.cos(r.h), pt = (seaY(r.x + fx * 2, r.z + fz * 2) - seaY(r.x - fx * 2, r.z - fz * 2)) / 4;
  r.g.position.set(r.x, y - 0.2, r.z);
  r.g.rotation.set(Math.atan(pt) * 0.9, r.h, r.heel);
}
// ---------- what the shared racing code and the compass ask (play/race-craft.js) ----------
RCF.own = {
  on: wrcOn,
  sail: () => WRC.st === 'race' && !!WRC.i, // (puffs only after the start)
  fleet: () => WRC.rivals.filter(r => !r.done && !r.quit),
  leg: () => 100 + WRC.i,
  mark: () => WRC.ahead,
  wind: () => {
    if (WRC.k < 0.005 || !WRC.F) return typeof LND !== 'undefined' && LND.F ? lndBlow() : undefined; // (sailing about: the same land bends the wind that happens to blow)
    WIND.wf += wrapA(WRC.wf - WIND.wf) * WRC.k;
    WIND.ws += (WRC.WS * wrcRead(WRC.F.W, B.x - WRC.S.x, B.z - WRC.S.z) - WIND.ws) * WRC.k;
  }
};
{
  const _m = markTgt;
  markTgt = () => (wrcOn() && WRC.ahead ? WRC.ahead : _m());
}
// some way ahead on a middling way round, for the compass (it does not say which line is the quick one)
function wrcAhead() {
  const i = Math.max(1, WRC.i), n = wrcNext(i), S = WRC.S, R = WRC.F.ways[WRC.len + 'wide'][wrcLeg(i)];
  if (!WRC.i || WRC.over) return wrcNext(0);
  const d = Math.hypot(n.x - B.x, n.z - B.z);
  let sea = true;
  for (let s = 20; s < d - 20 && sea; s += 20) if (wrcRead(WRC.F.D, B.x - S.x + ((n.x - B.x) * s) / d, B.z - S.z + ((n.z - B.z) * s) / d) < 8) sea = false;
  if (sea) return n;
  let k = wrcCell(B.x - S.x, B.z - S.z);
  for (let q = 0; q < 18 && R.N[k] >= 0; q++) k = R.N[k];
  return { x: S.x + WRG.x0 + (k % WRG.w) * WRG.H, z: S.z + WRG.z0 + ((k / WRG.w) | 0) * WRG.H };
}
// ---------- what you see of it: the wind and the mud on the water (one picture over the island; render/sea.js) ----------
function wrcPaint(F) {
  if (WRB.painted === F) return;
  WRB.painted = F;
  // (twice as fine as the field: r wind, g mud, b how high the bottom lies, a light)
  const { x0, z0, H } = WRG, w = WRG.w * 2, h = WRG.h * 2, U = new Uint8Array(w * h * 4), G = H / 2;
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      const x = x0 + i * G, z = z0 + j * G;
      U[4 * k] = clamp(wrcRead(F.W, x, z) * 128, 0, 255);
      U[4 * k + 1] = clamp(wtdMud(x, z) * 255, 0, 255);
      U[4 * k + 2] = clamp(((wtdBed(x, z) + 5) / 5.5) * 255, 0, 255);
      U[4 * k + 3] = 255 * (WTD.shade ? WTD.shade(x, z) : 1);
    }
  const t = new THREE.DataTexture(U, w, h);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  if (WRB.tex) WRB.tex.dispose();
  WRB.tex = SU.uWm.value = t;
  SU.uWmB.value.set(WRC.S.x + x0 - G / 2, WRC.S.z + z0 - G / 2, 1 / (w * G), 1 / (h * G));
}
// ---------- every frame ----------
WRC.me = { x: 0, z: 0, i: 0 };
WRC.tick = dt => {
  const S = WRC.S, L = WRC.LINE;
  if (!ISL.some(e => e.o.big === 'Walland')) {
    if (WRC.st !== 'off') {
      wrcClear();
      wrcCard(null);
      WRC.st = 'off';
      WRC.g.visible = false;
      SU.uWmK.value.set(0, 0);
    }
    WRC.k = 0;
    return;
  }
  const far = Math.hypot(B.x - S.x - L.x, B.z - S.z - L.z);
  WRC.g.visible = true;
  WRC.k = clamp(WRC.k + (wrcOn() || WRC.st === 'done' ? dt / 3 : -dt / 12), 0, 1);
  // before the race: the ways for the wind as it blows now are worked out while he comes nearer
  if (WRC.st === 'off' || (WRC.st === 'ready' && !WRC.F) || (WRC.st === 'ready' && far > 260 && WRC.k <= 0)) {
    const wf = wrapA(Math.round(WX.loc.wf / (Math.PI / 8)) * (Math.PI / 8));
    WRC.st = 'ready';
    if (!WRC.F || Math.abs(wrapA(WX.loc.wf - WRC.F.wf)) > 0.3 || (WRC.F.c !== wtdClass() && Math.abs(WTD.RACE[WRC.F.c] - WTD.v) > 0.65)) (WRC.want = wf), (WRJ.c = wtdClass());
  }
  if (WRC.want !== undefined && far < 1500) {
    const F = wrcWant(WRC.want, 'short');
    if (F && F.lap) {
      WRC.F = F;
      WRC.wf = WRC.want;
      WRC.want = undefined;
      wrcBuild();
      wrcLine();
    }
  } else if (WRJ.it) wrcWant(WRC.wf, WRC.len);
  const F = WRC.F;
  if (!F) return;
  wrcPaint(WRC.k > 0.01 || typeof LND === 'undefined' || !LND.F ? F : LND.F); // (outside the race: the wind as it blows now, walland-landings.js)
  wrcClean();
  SU.uWmK.value.set(WRC.k, 1);
  if (RACE.state === 'ready' || RACE.state === 'done') clearCourse(); // (one set of buoys at a time)
  if (RACE.state === 'none') RACE.cool = Math.max(RACE.cool, 9);
  // (the mud, and whether it holds her at this height of the water: play/walland-tide.js, wtdKeel)
  // (aground, with the wind holding her there: two seconds, and the next wave lifts her off and turns her bow out to sea)
  if (WRC.st === 'race' && !B.anchor) {
    const x = B.x - S.x, z = B.z - S.z, d = wrcRead(F.D, x, z), o = WRC.stood;
    if (!o || Math.hypot(o[0] - x, o[1] - z) > 5) (WRC.stood = [x, z]), (WRC.held = 0);
    else if (d < 16) WRC.held += dt;
    if (WRC.held > 2.2 && !(WRC.lift > 0)) WRC.lift = 1;
    if (d > 26 || !(WRC.lift > 0)) WRC.lift = 0;
    else {
      const Q = bigQuick('Walland'), gx = Q.d(x - 20, z) - Q.d(x + 20, z), gz = Q.d(x, z - 20) - Q.d(x, z + 20), l = Math.hypot(gx, gz) || 1;
      let h = Math.atan2(-gx, -gz);
      const m = D.sail.nogo + 0.3, up = wrapA(h - WIND.wf);
      if (Math.abs(up) < m) h = WIND.wf + ((Math.abs(up) > 0.2 ? up : wrapA(B.h - WIND.wf)) < 0 ? -m : m);
      B.x += (gx / l) * 3.5 * dt;
      B.z += (gz / l) * 3.5 * dt;
      B.h += clamp(wrapA(h - B.h), -1, 1) * 1.4 * dt;
      WRC.lift -= dt / 9; // (at most nine seconds)
    }
  } else WRC.lift = 0;
  Object.assign(WRC.me, { x: B.x, z: B.z, i: WRC.i || 0 });
  // the line, the buoys
  WRB.line.forEach((m, q) => {
    m.position.y = seaY(m.position.x, m.position.z);
    m.rotation.z = 0.1 * Math.sin(time * 1.3 + q);
    m.userData.f.rotation.y = WIND.wf + Math.PI / 2 + 0.3 * Math.sin(time * 7 + q);
    m.scale.setScalar(!wrcOn() || !WRC.i || WRC.i > wrcMarks().length ? flagTall(Math.hypot(m.position.x - B.x, m.position.z - B.z)) : 1);
  });
  const nx = wrcOn() ? wrcNext(WRC.st === 'race' && !WRC.over ? Math.max(1, WRC.i) : 0) : null;
  WRB.lap.forEach((g, i) => {
    const M = WRC.WAY.lap[i], x = S.x + M.x, z = S.z + M.z, cur = nx && nx.x === x && nx.z === z;
    g.visible = wrcOn() && wrcMarks().some((q, j) => q.x === M.x && Math.abs(j + 1 - WRC.i) < 2); // (this one, the last and the next)
    if (!g.visible) return;
    g.position.set(x, seaY(x, z) - 0.2, z);
    g.rotation.z = 0.06 * Math.sin(time * 1.4 + x);
    g.scale.setScalar(cur ? 1.5 * flagTall(Math.hypot(x - B.x, z - B.z)) : 1.5);
  });
  WRB.ring.visible = WRB.glow.visible = !!nx;
  if (nx) {
    const d = Math.hypot(nx.x - B.x, nx.z - B.z), y = seaY(nx.x, nx.z);
    WRB.ring.position.set(nx.x, y + 0.1, nx.z);
    WRB.ring.scale.setScalar(nx.line ? 2.4 : 2.2);
    WRB.ring.material.opacity = 0.35 + 0.25 * Math.sin(time * 3);
    WRB.glow.position.set(nx.x, y + (nx.line ? 6.4 : 5.6 * 1.5) * flagTall(d), nx.z);
    WRB.glow.scale.setScalar(5 + d * 0.028);
    WRB.glow.visible = !nx.line || WRC.i > 0;
  }
  // he lines up for it, from either side
  if (WRC.nope > 0) WRC.nope -= dt;
  if (WRC.st === 'ready') {
    if (WRC.nope > 0 || far > 130 || B.speed < 2.5 || B.anchor || storyMoment() || WRC.want !== undefined) WRC.lined = 0;
    else
      for (const w of [1, -1]) {
        const G = wrcGate(B, w), eta = G.a / Math.max(1, B.speed);
        if (G.a > 6 && Math.abs(wrapA(G.h - B.h)) < 0.5 && Math.abs(G.la) < L.W + 3 && eta > 3 && eta < 10) {
          WRC.lined = WRC.way === w ? (WRC.lined || 0) + dt : 0;
          WRC.way = w;
          if (WRC.lined > 0.9) {
            WRC.lined = 0;
            WRC.len = w > 0 ? 'short' : 'lap';
            wrcSetWind();
            wrcCount(clamp(eta * 0.82 - 0.5, 3, 9));
          }
          break;
        }
      }
  }
  if (far < 170 && WRC.st === 'ready') rcfLine(WRB.line[0].position, WRB.line[1].position, 0.6, false);
  if (wrcOn()) {
    FEEL.told.lift = 1;
    placeT = 0;
    placeEl.style.opacity = 0;
    WSH.checkT = -1; // (this wind holds: no word about shifts)
    const w = wrcWay(), G = wrcGate(B, w), px = WRC.px === undefined ? B.x : WRC.px, pz = WRC.pz === undefined ? B.z : WRC.pz;
    if (WRC.st === 'count') {
      rcfLine(WRB.line[0].position, WRB.line[1].position, 1, false);
      WRC.turn = Math.abs(wrapA(G.h - B.h)) > 1.4 && G.a > 0 ? (WRC.turn || 0) + dt : 0;
      if (G.a > 110 || G.a < -45 || Math.abs(G.la) > 50 || WRC.turn > 2.5 || B.anchor) return wrcOff();
      if ((WRC.cd = rcfTick(WRC.cd, dt)) <= 0) wrcGun();
    } else {
      WRC.t += dt;
      if (WRC.t * 2 >= WRC.rec.length) WRC.rec.push([Math.round((B.x - S.x) * 10), Math.round((B.z - S.z) * 10), Math.round(wrapA(B.h) * 100)]);
      if (!WRC.i) {
        rcfLine(WRB.line[0].position, WRB.line[1].position, 1, true);
        if (WRC.over ? G.a > 0 : G.a < 0 && Math.abs(G.la) < L.W + 6) {
          if (WRC.over) (WRC.over = 0), ping(880);
          else {
            WRC.i = 1;
            if (!rcfAway(WRC.t)) ping(880);
          }
        } else if (WRC.t > 25 || G.a > 110 || Math.abs(G.la) > 60 || G.a < -110) return wrcOff();
      } else {
        if (WRC.i > wrcMarks().length && far < 260) rcfLine(WRB.line[0].position, WRB.line[1].position, 1, true);
        if (Math.hypot(B.x - px, B.z - pz) < 30 && wrcPast(WRC.me, px, pz)) {
          WRC.i++;
          WRC.me.i = WRC.i;
          ping(880);
          WRC.least = 1e9;
          if (WRC.i > wrcMarks().length + 1) wrcFinish();
        }
        // (sailing home, or away, or lying at anchor: it is over, and nobody says a word)
        if (WRC.st === 'race') {
          const l = wrcLeft(WRC.me);
          if (l < (WRC.least || 1e9) - 0.5) (WRC.least = l), (WRC.lost = 0);
          else WRC.lost += dt;
          if (l > WRC.least + 40 || WRC.lost > 75 || wrcRead(F.D, B.x - S.x, B.z - S.z) > 330 || B.anchor || (typeof DOCK !== 'undefined' && DOCK.on)) wrcOff();
        }
      }
    }
    WRC.ahead = wrcOn() ? wrcAhead() : null;
  }
  WRC.px = B.x;
  WRC.pz = B.z;
  if (WRC.st === 'done') {
    WRC.doneT += dt;
    if ((WRC.doneT > 1 && far > 330) || WRC.doneT > 30) {
      wrcCard(null);
      wrcOff();
    }
  }
  if (WRC.rivals.length && WRC.rivals[0].quit && ((WRC.rivals[0].quit -= dt) <= 0 || WRC.rivals.every(r => Math.hypot(r.x - B.x, r.z - B.z) > 200))) wrcClear();
  for (const r of WRC.rivals) wrcRival(r, dt);
  wrcGhostTick();
};
SEA_TICKS.push(WRC.tick);
