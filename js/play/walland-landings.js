// =====================================================================
//  THE LANDINGS OF WALLAND (TRYOUT, stage 2 of docs/WALLAND-PLAN.md). Only there while Walland is (play/shapes-dev.js fetches this file with the island).
//  A large island is a place with several doors. The village has its harbour; these are the two others, each with one person and one thing you can only do there:
//   the lighthouse   Ymke. You lie on the side where the land takes the wind, and only there: a landing on each side of the cape, a flag and Ymke on the good
//                    one, surf over the other (lndSide). What she does: she lets you look out from her gallery, and what you see there really floats on the
//                    sea, for a few minutes (LND_FINDS)
//   the hut          Krijn, on the mud flats. In by the creek, and slowly: come fast and he is inside with the door shut. What he does: eel fat on the keel,
//                    and mud is water (S.fat)
//   the job          the lighthouse is dark. The glass stands on the quay of the village, the oil is Krijn's (S.j, below). Afterwards it burns every night
//  What is kept (LND.s, small): { j, said, look, fat }. In the tryout it goes with the visit. To keep it for good: saveDefaults({ wall: LND_NEW() }) and read LOG.wall there.
//  The race goes first: while it is on, nothing here says or does a thing. Test: tests/walland-landings.js
// =====================================================================
const LND_NEW = () => ({
  j: 0, // 0 the glass is on the quay   1 aboard   2 up in the tower, no oil yet   3 the oil is aboard   4 it burns
  said: '', // which lines have been said for good
  look: 0, // how often he looked out from the gallery
  fat: 0, // seconds of eel fat left on the keel
  n: 0, // the cradle: 0 at Krijn's   1 aboard   2 afloat   3 where it belongs (play/walland-night.js)
  cloth: 0, // Ymke has hung a cloth in her lamp
  r: 0, // races he finished here, and how many of them he won
  w: 0,
  f: 0 // feasts (play/walland-feast.js)
});
const LND = {
  s: LND_NEW(),
  S: BIG.Walland,
  FAT: 600, // how long it lasts
  SLOW: 5.2, // faster than this near the hut, and he shuts his door
  // where the boat lies (x, z), the way from the land to the sea (nx, nz), and where the landing begins (0: the foot of the cliff)
  at: {
    south: { x: 548, z: 126, nx: 0, nz: 1, gx: 548, gz: 119.4 },
    north: { x: 561.9, z: -19, nx: 0.42, nz: -0.908, gx: 559, gz: -12.8 },
    hut: { x: 319.6, z: 227.6, nx: -0.1, nz: -0.995, gx: 320.4, gz: 236.2 }
  },
  deck: 0.95,
  LAMP: [535, 60.5, 66], // the lamp of the lighthouse
  st: 'sail', // in (coming alongside), lie, out
  side: '', // where one can lie at the cape: 'north' or 'south'
  g: new THREE.Group(),
  t: 0
};
LND.g.visible = false;
scene.add(LND.g);
const LND_SAY = {
  // Ymke, the keeper
  round: 'Not here! Come round the point!',
  noGlass: 'Dark, yes. My glass is on the quay. Since spring.',
  glass: 'Whole! Now oil. Krijn has it, out on the mud.',
  noOil: 'No oil yet? He is home. He is always home.',
  oil: 'It stinks. It will burn.',
  lit: 'There. Nobody else on those rocks.',
  hello: ['Come up and look.', 'You again. Good.', 'One boat less than yesterday.'],
  // Krijn, in the hut
  slow: 'Slow! You will have my house down.',
  fat: 'Eel fat. Now mud is water.',
  give: 'For her lamp? Take it. Straight over the mud, you are greased.',
  dark: 'So. She has her light. I slept better without.',
  // Sybren, harbourmaster of the village
  quay: 'That glass is for the lighthouse. Nobody here sails there.',
  heard: 'The light is back. We smell whose oil it is. We say nothing.'
};
SEA_FACES.Ymke = { seed: 7, she: true };
SEA_FACES.Krijn = { seed: 1012, she: false };
const lndOnce = k => (LND.s.said.includes(k) ? false : ((LND.s.said += k), true));
const lndW = p => ({ x: p.x + LND.S.x, z: p.z + LND.S.z });
const lndHere = () => ISL.some(e => e.o.big === 'Walland');
// something else has the word: the race, a fight, a picture, a harbour
const lndBusy = () => wrcBusy() || WNT.halt > 0 || RACE.state === 'on' || RACE.state === 'count' || REG.on || GD.on || CUT.on || DOCK.on || !!DOCK.out || !!HBR.e || !!ENC.cur || (MENU.title || MENU.paused);
// near the island its own people and jobs have the word: no pins, tips, sights or cards of the ordinary game (he asked for that quiet at the lit lamp)
const lndQuiet = () => lndHere() && LND.g.visible && LND.far < 900 && !HBR.e && !CUT.on;
{
  // (the deck of events of the open sea is not dealt here: sea/event-deck.js)
  const _h = deckHeld;
  deckHeld = function () {
    return lndHere() && LND.far < 900 ? 'isle' : _h.apply(this, arguments);
  };
}
function lndHush() {
  if (LOG.mark && LND.far < 900) LOG.mark = null; // (nothing is kept here: his own mark stands where it stood when the page is loaded again)
  for (const S of TRF.ships) if (S.k === 'convoy') S.tried = 1; // (sails by, and nobody chases her here)
  for (const q of [SEV, SIGHT, COG]) q.cd = Math.max(q.cd, 15);
  ENC.cool = Math.max(ENC.cool, 15);
  if (!LND.hushed) (LND.hushed = true), !HBR.e && seaClear(), (LQ.length = 0), (lineEl.style.opacity = 0), (LOG.seaIntro.king = 1), (EVUI.t = Math.min(EVUI.t || 0, 0.01));
}
// ---------- what stands there: parts from Blender, in one mesh each ----------
const LND_WOOD = ['#7d5a3c', '#99663b', '#6b4830'], LND_RED = '#b8402c';
function lndMesh(list) {
  const P = [], C = [], N = [], o = new THREE.Object3D(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const [name, cols, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, k = [1, 1, 1]] of list) {
    const g = cols ? bakedDye(name, cols) : bakedGeo(name);
    if (!g) continue;
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz, 'YXZ');
    o.scale.set(...(Array.isArray(s) ? s : [s, s, s]));
    o.updateMatrix();
    n3.getNormalMatrix(o.matrix);
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrix);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize();
      N.push(v.x, v.y, v.z);
      C.push(c.getX(i) * k[0], c.getY(i) * k[1], c.getZ(i) * k[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.Mesh(g, BLIGHT.mat());
  m.castShadow = true;
  return m;
}
// one of the two, as their portrait shows them (harbour-talk.js makes it from the same dice)
function lndWho(who) {
  const q = SEA_FACES[who], F = { p: [], c: [], l: [] };
  folkInto(F, 0, 0, 0, 0, null, rng(q.seed * 7 + 3), 1.12, q.she ? 1 : 0, true);
  return folkMesh(F);
}
function lndGroup(p) {
  const g = new THREE.Group();
  g.position.set(LND.S.x + p.gx, 0, LND.S.z + p.gz);
  g.rotation.y = Math.atan2(p.nx, p.nz); // (its z points out to sea)
  LND.g.add(g);
  return g;
}
const lndLamp = () => new THREE.Mesh(bakedGeo('mark lampwalk glow'), WITCH_LIT);
// a landing at the foot of the cliff: planks on piles, a ladder up the rock
function lndCape(p) {
  const g = lndGroup(p), L = [], w = LND_WOOD, Y = 2.3;
  for (let k = -1; k <= 1; k++) L.push(['yard bay' + (2 + k), [k ? w[1] : w[0]], k * 2.4 - 1.2, Y, 0.2]);
  for (const x of [-3.5, 0, 3.5]) L.push(['yard pile2', [w[2]], x, Y - 0.2, 0.2]);
  for (const x of [-3.4, 3.4]) L.push(['yard pile1', [w[2]], x, Y - 0.1, 0.35]);
  L.push(['yard step1', [w[1]], 0, 1.4, 2, 0, [1.4, 1, 1]], ['yard step1', [w[1]], 0, 0.6, 2.4, 0, [1.4, 1, 1]]);
  // the ladder: two poles, one on the other, and rungs
  const a = 0.1, len = 15.4;
  for (const s of [-1, 1]) for (const q of [0, 1]) L.push(['yard pole1', [w[0]], -2.6 + s * 0.42, Y + (7 + q * 7.6) * Math.cos(a), -1.9 - (7 + q * 7.6) * Math.sin(a) * 2, 0, [1.3, 1, 1.3], -a * 2]);
  for (let q = 0.5; q < len; q += 0.62) L.push(['yard rail1', [w[1]], -3.05, Y + q - 0.5, -1.95 - q * Math.sin(a) * 2, 0, [0.95, 0.55, 0.8]]);
  L.push(['yard barrel1', [w[0]], 2.7, Y, -0.8, 1], ['keep rope', null, 1.6, Y, -0.9, 0.4, 1], ['mark lampwalk', [w[2], '#8f887b'], 3.2, Y - 0.35, 0.9, 2.4, 0.9]);
  g.add(lndMesh(L));
  const lamp = lndLamp();
  lamp.position.set(3.2, Y - 0.35, 0.9);
  lamp.rotation.y = 2.4;
  lamp.scale.setScalar(0.9);
  // what is only there on the good side: the flag, and herself
  const on = new THREE.Group();
  on.add(lndMesh([['mark flagpole', ['#8f887b', LND_RED, LND_RED], -4.6, 1.6, -0.9, 0.5, 1.5]]), lamp);
  const who = lndWho('Ymke');
  who.position.set(0.7, Y, 0.7);
  on.add(who);
  g.add(on);
  // and what is only there on the bad side: white water over the stones, the whole width of the cape
  const off = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const m = softRing(0, 3.4, { opacity: 0, torn: 0.9, lace: 1 });
    m.position.set((i - 4) * 4.6, 0.2, 1.4 + (i % 3) * 1.3);
    m.rotation.y = i * 2;
    m.renderOrder = 2;
    off.add(m);
  }
  g.add(off);
  g.userData = { on, off, who, lamp };
  return g;
}
function lndHut(p) {
  const g = lndGroup(p), L = [], w = ['#5f5348', '#7b6a58', '#463a32'];
  // (the island's own stilt hut, bleached and black with smoke; a shed for the smoking beside it, nets, casks, his boat)
  L.push(['mark stilts', [w[1], '#6d7a72', '#4b4438'], 0, -0.6, 0, 0, 1.12, 0, 0, [0.42, 0.42, 0.5]]);
  L.push(['mark stilts', [w[0], '#54483e', '#3f382f'], -5.4, -1.2, -3.4, 0.5, 0.78, 0, 0, [0.34, 0.33, 0.38]]);
  L.push(['yard bay1', [w[1]], -1.2, 1.55, 3.6], ['yard pile2', [w[2]], -1.1, 1.4, 4.4], ['yard pile2', [w[2]], 1.1, 1.4, 4.4]);
  L.push(['yard bay2', [w[0]], -4.4, 1.5, -1.6, 0.6, [1.1, 1, 0.6]]);
  L.push(['yard nets1', [w[1]], 5.6, 1.1, -1.2, 0.5, 1.25], ['yard pile2', [w[2]], 4, 0.9, -0.4, 0.5], ['yard pile2', [w[2]], 7.2, 0.9, -2.1, 0.5]);
  L.push(['yard barrel2', [w[0]], -2, 1.75, 1.75, 0.3, 0.9], ['yard barrel1', [w[1]], 2.05, 1.75, 1.7, 0, 0.85], ['yard fish1', [w[1], w[1], '#5d6a5c'], 1, 1.6, 4.3, 0.2, 1]);
  L.push(['yard skiff1', ['#4b4a40', '#6d7a72'], 6.4, -0.12, 3.4, 0.25, 1.05]);
  g.add(lndMesh(L));
  const glow = new THREE.Mesh(bakedGeo('mark stilts glow'), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), who = lndWho('Krijn');
  glow.position.y = -0.6;
  glow.scale.setScalar(1.12);
  who.position.set(-0.3, 1.57, 4.1);
  g.add(glow, who);
  g.userData = { who, glow };
  return g;
}
// smoke from a chimney, in the island's own way (lab-islands.js: a few round puffs that rise and thin)
function lndSmoke(x, y, z, col, k) {
  const L = [], geo = lndSmoke.g || (lndSmoke.g = new THREE.IcosahedronGeometry(1, 1));
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: col, gradientMap: POLY.gm, transparent: true, opacity: 0 }));
    m.userData.k = i / 6;
    m.castShadow = false;
    LND.g.add(m);
    L.push(m);
  }
  return { L, x: LND.S.x + x, y, z: LND.S.z + z, k, on: true };
}
function lndSmokeTick(s) {
  // (after sunset no smoke: against a lit cloud it stood there as hard dark balls)
  const dim = 1 - smooth(0.12, 0.5, DARK);
  for (const m of s.L) {
    m.visible = s.on && dim > 0.02;
    if (!m.visible) continue;
    const f = (time * 0.1 + m.userData.k) % 1;
    m.position.set(s.x + Math.sin(WIND.wf) * f * 9 * s.k, s.y + f * 8 * s.k, s.z + Math.cos(WIND.wf) * f * 9 * s.k);
    m.scale.setScalar((0.35 + f * 1.7) * s.k);
    m.rotation.set(f * 2, m.userData.k * 9, 0);
    m.material.opacity = 0.42 * smooth(0, 0.25, f) * (1 - f) * dim; // (thin and pale: darker they were a row of balls)
  }
}
const LNB = {};
function lndBuild() {
  if (LNB.south) return;
  LNB.south = lndCape(LND.at.south);
  LNB.north = lndCape(LND.at.north);
  LNB.hut = lndHut(LND.at.hut);
  LNB.hard = [[320.4, 236.5, 3.2], [326.2, 239.2, 2.2], [314.8, 238, 1.6]].map(([x, z, r]) => ({ x: LND.S.x + x, z: LND.S.z + z, s: r / 1.35 }));
  // the panes with the light behind them: at every distance, by day a glint of brass
  {
    const q = bakedGeo('hero light lamp');
    q.computeBoundingBox();
    const b = q.boundingBox, w = 4.68 / (b.max.x - b.min.x), m = new THREE.Mesh(q, WITCH_LIT);
    m.scale.setScalar(w);
    m.position.set(LND.S.x + LND.LAMP[0] - (w * (b.max.x + b.min.x)) / 2, 61.15 - (w * (b.max.y + b.min.y)) / 2, LND.S.z + LND.LAMP[2] - (w * (b.max.z + b.min.z)) / 2);
    LND.g.add((LNB.pane = m));
  }
  LNB.up = new THREE.Vector3(0, 1, 0);
  LNB.smoke = [lndSmoke(320, 6, 237, 0x9a948c, 0.8), lndSmoke(535, 63.5, 66, 0x8d8780, 2.3)];
  // the beam: long, slow, and a little green of the eel oil. Once round in fifteen seconds
  navLight((LNB.nav = { x: LND.S.x + LND.LAMP[0], z: LND.S.z + LND.LAMP[2], q: { name: '', id: 'light' }, e: { o: { name: '' } } }));
  const g = LNB.nav.g;
  LND.g.add(g);
  g.position.y = LND.LAMP[1];
  g.children[0].visible = g.children[1].visible = false; // (the lighthouse has a lamp room of its own)
  LNB.cone = new THREE.MeshBasicMaterial({ color: 0xf2f0ae, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  if (typeof beamSoft === 'function') beamSoft(LNB.cone, 'y');
  g.traverse(m => { if (m.isMesh && m.material === NAVL.cm) (m.material = LNB.cone), m.scale.set(1, 2.6, 1); });
  g.children.filter(c => c.children.length)[1].visible = false; // (both arms of navLight point the same way: one is enough, twice as strong)
  // the glass on the quay, and what he has aboard
  LNB.quay = lndMesh([['yard crates1', ['#d0b184'], 0, 0, 0, 0.4, 1.15]]);
  LNB.quay.position.set(LND.S.x + 45.6, 1.62, LND.S.z + 107.4);
  LND.g.add(LNB.quay);
  LNB.glass = lndMesh([['yard crates1', ['#d8bb8c'], -0.24, 0, 0, 0.1, 0.62]]);
  LNB.oil = lndMesh([['yard barrel1', ['#5f5348'], 0, 0, 0, 0, 0.8]]);
  for (const m of [LNB.glass, LNB.oil]) {
    m.position.set(-0.5, LND.deck, 0.3);
    m.visible = false;
    boat.add(m);
  }
}
// ---------- the wind round the cape ----------
const LNJ = { it: null, wf: 9 };
function lndWind() {
  if (wrcBusy()) return;
  const wf = wrapA(Math.round(WX.loc.wf / (Math.PI / 8)) * (Math.PI / 8));
  if ((LNJ.wf !== wf && (!LND.F || Math.abs(wrapA(WX.loc.wf - LND.F.wf)) > 0.28)) || (LND.F && !LNJ.it && LND.F.c !== wtdClass() && Math.abs(WTD.RACE[LND.F.c] - WTD.v) > 0.6)) (LNJ.wf = wf), (LNJ.it = wrcField(wf));
  const t0 = performance.now();
  while (LNJ.it && performance.now() - t0 < 2) {
    const r = LNJ.it.next();
    if (r.done) (LND.F = r.value), (LNJ.it = null);
  }
}
// the wind he sails in: what blows over the open sea, times what the land leaves of it here
function lndBlow() {
  const w = wrcRead(LND.F.W, B.x - LND.S.x, B.z - LND.S.z);
  WIND.ws = Math.max(0.3, (WIND.ws / (1 - 0.52 * (WX.loc.lee || 0))) * w);
}
const lndAir = k => { const p = LND.at[k], W = (x, z) => wrcRead(LND.F.W, x, z), q = p.nx ? [-p.nz, p.nx] : [1, 0]; return (W(p.x + p.nx * 6, p.z + p.nz * 6) * 2 + W(p.x + q[0] * 20, p.z + q[1] * 20) + W(p.x - q[0] * 20, p.z - q[1] * 20)) / 4; };
// the calmer side is where you lie. It does not change under his nose: only when he is not near, or when the wind has really gone round
function lndSide() {
  const n = lndAir('north'), s = lndAir('south'), to = n < s ? 'north' : 'south', near = Math.hypot(B.x - LND.S.x - 550, B.z - LND.S.z - 50) < 190 || FST.st === 'go'; // (with guests aboard she does not change sides for a breath of wind either)
  if (!LND.side || (to !== LND.side && LND.st === 'sail' && Math.abs(n - s) > (near ? 0.25 : 0.08))) LND.side = to;
}
// surf over the landing where the wind stands: seen from far, and it pushes her off
function lndSurf(dt) {
  const k = LND.side === 'north' ? 'south' : 'north', p = LND.at[k], w = lndW(p), d = dist2(w.x, w.z), a = clamp(lndAir(k) * (WX.loc.ws || 0.6) * 1.5, 0.35, 1);
  if (d < 260 && (LND.surfT = (LND.surfT || 0) - dt) < 0) {
    LND.surfT = 0.32 + 0.4 * Math.random();
    const u = (Math.random() - 0.5) * 34, v = -4.5 + Math.random() * 2;
    splash(w.x + p.nx * v - p.nz * u, w.z + p.nz * v + p.nx * u, (1.1 + 2.6 * Math.random()) * a);
  }
  if (d < 24 && LND.st === 'sail' && !B.anchor) {
    const f = 2.4 * smooth(24, 9, d) * dt;
    B.x += p.nx * f;
    B.z += p.nz * f;
  }
  // (only to somebody who makes for it, not to whoever sails by)
  LND.aim = d < 60 && B.speed < 8 && Math.abs(wrapA(Math.atan2(-(w.x - B.x), -(w.z - B.z)) - B.h)) < 0.6 && LND.st === 'sail' && !lndBusy() ? (LND.aim || 0) + dt : 0;
  if (LND.aim > 1.2 && !LND.told && !fstDown('ymke')) (LND.told = 1), sayNow('Ymke', LND_SAY.round);
  if (d > 320) LND.told = 0;
}
// ---------- coming alongside, lying there, leaving ----------
function lndCome(k) {
  const p = LND.at[k], J = lndW(p), d = Math.hypot(J.x - B.x, J.z - B.z), v0 = Math.max(1, B.speed), fx = -Math.sin(B.h), fz = -Math.cos(B.h);
  // (she lies along the landing, whichever way she comes in)
  let tx = -p.nz, tz = p.nx;
  if (tx * fx + tz * fz + 0.6 * ((J.x - B.x) * tx + (J.z - B.z) * tz) / (d || 1) < 0) (tx = -tx), (tz = -tz);
  const m = clamp(d * 0.9, 4, 26), Z = [J.x, J.z, tx * m * 0.8, tz * m * 0.8];
  let P = null, bs = 1e9;
  // (from behind the end of it, or straight: whatever keeps off the land)
  for (const [o, w] of [[0, 0], [12, 4], [18, 8], [10, 10], [26, 12]]) {
    const W = [J.x - tx * o + p.nx * w, J.z - tz * o + p.nz * w],
      T = o ? [[B.x, B.z, fx * m * 0.6, fz * m * 0.6], [W[0], W[1], (W[0] - B.x) * 0.4 + tx * 5, (W[1] - B.z) * 0.4 + tz * 5], [Z[0], Z[1], tx * 9, tz * 9]] : [[B.x, B.z, fx * m, fz * m], Z],
      q = dockPath(T), [top, len] = dockProbe(q, 0.05), s = Math.max(-0.6, top) * 60 + len;
    if (s < bs) (bs = s), (P = q), (LND.len = len);
  }
  Object.assign(LND, { st: 'in', k, t: 0, P: dockEven(P), h1: Math.atan2(-tx, -tz), v0, T: clamp((1.7 * LND.len) / Math.max(v0, 3.4), 1.8, 9), hurry: 0 });
  LND.a = clamp((v0 * LND.T) / Math.max(LND.len, 0.5), 0.6, 2.4);
  DOCK.px = B.x;
  DOCK.pz = B.z;
  document.body.classList.add('docking');
  lndBar(null);
}
// (in a hurry? A tap, as at a jetty)
addEventListener('pointerdown', () => { if (LND.st === 'in' && LND.t > 0.5) LND.hurry = 1; });
function lndGo() {
  if (LND.st !== 'lie') return;
  LND.st = 'out';
  LND.t = 0;
  lndBar(null);
  if (B.anchor) toggleAnchor();
  const p = LND.at[LND.k];
  // off the landing, and away on the tack that has wind in it. (From the hut: along the creek, or straight over the mud with fat on the keel)
  let h = Math.atan2(-p.nx, -p.nz), b = null;
  for (let q = -1.45; q <= 1.46; q += 0.145) {
    const a = h + q, r = Math.abs(wrapA(a - WIND.wf)), x = p.x - Math.sin(a) * 40, z = p.z - Math.cos(a) * 40, tg = lndNext(),
      s = (r < D.sail.nogo + 0.1 ? 3 : 0) + 0.5 * Math.abs(q) + (LND.s.fat > 0 ? 0 : 2 * wrcMud(x, z)) + (wrcRead(WRF.D, x, z) < 14 ? 6 : 0) + (tg ? 0.7 * Math.abs(wrapA(a - Math.atan2(-(tg.x - B.x), -(tg.z - B.z)))) : 0);
    if (!b || s < b.s) b = { s, a };
  }
  LND.h1 = b.a;
  LND.h0 = B.h;
  DOCK.px = B.x;
  DOCK.pz = B.z;
  if (p.out) {
    // (out of the pool, bow to the mouth)
    const [q, r] = p.out.map(o => [o[0] + LND.S.x, o[1] + LND.S.z]), l = Math.hypot(r[0] - q[0], r[1] - q[1]), ux = (r[0] - q[0]) / l, uz = (r[1] - q[1]) / l;
    LND.h1 = Math.atan2(-ux, -uz);
    LND.P = dockEven(dockPath([[B.x, B.z, p.nx * 8, p.nz * 8], [q[0], q[1], ux * 10, uz * 10]]));
    return;
  }
  const fx = -Math.sin(b.a), fz = -Math.cos(b.a);
  LND.P = dockEven(dockPath([[B.x, B.z, p.nx * 10, p.nz * 10], [B.x + p.nx * 6 + fx * 14, B.z + p.nz * 6 + fz * 14, fx * 16, fz * 16]]));
  LND.h0 = B.h;
  DOCK.px = B.x;
  DOCK.pz = B.z;
}
// the bar with what you can do here: one thing, and leave
const lndEl = document.createElement('div');
lndEl.id = 'lndBar';
{
  const st = document.createElement('style');
  st.textContent =
    '#lndBar{position:fixed;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);display:none;gap:10px;z-index:7;justify-content:center}#lndBar.on{display:flex;animation:cardIn .25s ease-out}' +
    '#lndBar button{font:400 19px/1.1 var(--fsc);letter-spacing:.03em;min-height:58px;padding:0 18px;border-radius:29px;border:1.5px solid var(--ink);background:var(--paper);color:var(--ink);box-shadow:var(--lift)}#lndBar button.go{background:#f0b93a;flex:0 1 210px}' +
    'body.lndLie :is(.rb,#trim,#spd,#wind,#markPin,#evPin){display:none!important}body.titleOn #lndBar,body.cutOn #lndBar{display:none}' +
    'html body #bLand{display:none;right:14px;left:auto;bottom:154px;min-width:104px;height:58px;border-radius:29px;font-size:17px;z-index:6}html body #bLand.on{display:flex;opacity:1!important}body:is(.titleOn,.cutOn,.spyOn,.docking,.lndLie) #bLand{display:none!important}html body.lefty #bLand{right:auto;left:14px}' +
    '#lndDark{position:fixed;inset:0;background:#0d1219;opacity:0;pointer-events:none;transition:opacity .7s;z-index:56}#lndDark.on{opacity:1}';
  document.head.append(st);
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bLand';
  b.textContent = 'Tie up';
  b.onclick = () => { if (LND.near && LND.st === 'sail') lndCome(LND.near); };
  const d = document.createElement('div');
  d.id = 'lndDark';
  document.body.append(lndEl, b, d);
}
function lndBar(L) {
  document.body.classList.toggle('lndLie', !!L);
  lndEl.classList.toggle('on', !!L);
  lndEl.innerHTML = '';
  for (const [t, f, go] of L || []) {
    const b = document.createElement('button');
    b.textContent = t;
    if (go) b.className = 'go';
    b.onclick = f;
    lndEl.append(b);
  }
}
const lndLeave = ['Cast off', () => lndGo()];
// alongside: what is brought goes over by itself, she or he says one thing, and there is one thing to do
function lndMeet() {
  const S = LND.s;
  let bar;
  if (LND.k === 'cove') return lndBar(wntCove() || wtcMeet());
  const feast = fstMeet(); // (play/walland-feast.js)
  if (feast) return lndBar(feast);
  // (the cradle, play/walland-night.js: who has something to say about it says that)
  const night = LND.k === 'hut' ? !S.not && wntHut() : wntCape();
  if (night) return lndBar(night);
  const dark = wtcSeen(LND.k === 'hut' ? 'Krijn' : 'Ymke'); // (he comes with the dark sail: play/walland-cove.js)
  if (LND.k === 'hut') {
    if (S.j === 2) {
      S.j = 3;
      S.fat = LND.FAT;
      lndCheer(LNB.oil);
      sayNow('Krijn', LND_SAY.give);
      bar = [['Cast off', () => lndGo(), 1]];
    } else {
      if (dark) sayNow('Krijn', dark);
      else if (S.j === 4 && lndOnce('k')) sayNow('Krijn', LND_SAY.dark);
      bar = [['Grease the keel', () => {
        S.fat = LND.FAT;
        lndCheer();
        sayNow('Krijn', LND_SAY.fat);
        lndBar([['Cast off', () => lndGo(), 1]]);
      }, 1], lndLeave];
    }
  } else {
    if (S.j === 1) {
      S.j = 2;
      lndCheer(LNB.glass);
      sayNow('Ymke', LND_SAY.glass);
    } else if (S.j === 3) return lndLight();
    else sayNow('Ymke', dark ? dark : S.j === 0 ? LND_SAY.noGlass : S.j === 2 ? LND_SAY.noOil : LND_SAY.hello[S.look % 3]);
    bar = [['Look out', lndLook, 1], lndLeave];
  }
  lndBar(bar);
}
function lndCheer(m) {
  thud(0.3);
  chime([67, 72, 76], 0.1, 0.09);
  if (m) m.userData.up = 0.001;
}
// ---------- what she shows him: something that really floats out there, and not for long ----------
const LND_FINDS = [
  { k: 'chest', say: 'A chest. It will not float long.', pin: 'A chest' },
  { k: 'gulls', say: 'Gulls. That is fish.', pin: 'Gulls' },
  { k: 'boat', say: 'A boat. Nobody in it.', pin: 'An empty boat' }
];
function lndPlace() {
  const S = LND.S, L = LND.LAMP;
  let b = null;
  for (let q = 0; q < 60; q++) {
    // (from the north side north or east, from the south side south or east: never behind the hill)
    const a = (LND.k === 'south' ? 1 : -1) * (0.15 + 1.25 * Math.random()), d = 300 + 170 * Math.random(), x = L[0] + Math.cos(a) * d, z = L[2] + Math.sin(a) * d;
    if (wrcRead(WRF.D, x, z) < 70 || wrcMud(x, z) > 0 || [...WRC.STONES, ...ROCKS.map(e => [e.o.x - S.x, e.o.z - S.z, e.o.s])].some(r => Math.hypot(r[0] - x, r[1] - z) < r[2] + 30)) continue;
    // (not dead against the wind, if there is another)
    const w = Math.abs(wrapA(Math.atan2(-(x + S.x - B.x), -(z + S.z - B.z)) - WIND.wf)), s = w < D.sail.nogo + 0.2 ? 1 : 0;
    if (!b || s < b.s) b = { s, x: x + S.x, z: z + S.z };
    if (!s) break;
  }
  return b;
}
function lndFind(k, x, z) {
  lndLose();
  const F = (LND.find = { k, x, z, t: 0, T: 35 + dist2(x, z) / 5, pin: LND_FINDS.find(q => q.k === k).pin });
  if (k === 'gulls') {
    if (SIGHT.cur) SIGHT.cur.t = 1e9;
    if (!SHOAL.g) SHOAL.g = shoalMake();
  } else {
    F.g = k === 'chest' ? lndMesh([['crate strong', null, 0, 0, 0, 0, 1.7]]) : lndMesh([['yard skiff1', ['#8a4a34', '#d8cbb4'], 0, 0, 0, 0, 1.15], ['yard sacks1', ['#7d8a86'], -0.9, 0.35, 0, 0.6, 0.8]]);
    F.a = Math.random() * TAU;
    scene.add(F.g);
  }
  return F;
}
function lndLose() {
  const F = LND.find;
  if (F && F.g) scene.remove(F.g), F.g.geometry.dispose();
  LND.find = null;
}
function lndLook() {
  const S = LND.s, q = LND_FINDS[S.look % LND_FINDS.length], have = LND.find && !LND.find.met && LND.find.t < LND.find.T - 40, p = have ? LND.find : lndPlace(), L = LND.LAMP;
  if (!p) return;
  const F = have ? LND.find : (S.look++, lndFind(q.k, p.x, p.z)), W = LND_FINDS.find(o => o.k === F.k);
  lndBar(null);
  document.body.classList.add('lndLie');
  // from the gallery: out over the point and her stones, and round to where it lies; then through her glass
  const X = LND.S.x + L[0], Z = LND.S.z + L[2], a1 = Math.atan2(F.z - Z, F.x - X), a0 = a1 + (LND.k === 'south' ? -0.95 : 0.95), far = Math.hypot(F.x - X, F.z - Z),
    at = (a, r, y) => [X + Math.cos(a) * r, y, Z + Math.sin(a) * r], y = L[1] - 1.2 + landUp();
  cutPlay([
    { cut: 'fade', lens: [52, 46], shake: 0.12, hush: 0.2, min: 4.4, from: at(a0, 6.4, y), to: at(a1, 6.4, y), look: k => at(a0 + (a1 - a0) * smooth(0.1, 0.95, k), far, 4 * (1 - k)), lines: [''] },
    { cut: 'none', lens: [40, 8], shake: 0.12, hush: 0.4, min: 4.2, from: at(a1, 6.4, y), look: () => [F.x, 0.8, F.z], lines: ['<b>Ymke</b> “' + W.say + '”'] }
  ], () => { if (LND.st === 'lie') lndGo(); });
}
function lndFindTick(dt) {
  const F = LND.find;
  if (!F) return;
  if (!CUT.on && LND.st !== 'lie') F.t += dt;
  const d = dist2(F.x, F.z), y = seaY(F.x, F.z), left = F.T - F.t;
  if (F.g) {
    // (she floats lower and lower: that is the clock)
    const s = smooth(0.35, 1, F.t / F.T);
    F.g.position.set(F.x, y - (F.k === 'chest' ? 0.3 + 1.5 * s : 0.1 + 0.75 * s), F.z);
    F.g.rotation.set(0.09 * Math.sin(time * 1.1) + 0.2 * s, F.a + time * 0.02, 0.1 * Math.sin(time * 0.9 + 1) + 0.22 * s, 'YXZ');
  } else {
    // (the game's own shoal: whoever fishes there gets bite after bite, sea-sights.js)
    const C = SIGHT.cur;
    if (!C || C.x !== F.x) {
      if (C && C.kind !== 'shoal' && FISHER.g) FISHER.g.visible = false;
      SIGHT.cur = { kind: 'shoal', x: F.x, z: F.z, t: 0, life: 9999 };
      SHOAL.g.visible = true;
    }
    if (left < 0 && !F.met) SIGHT.cur.life = 0;
    if (F.met) F.T = F.t + 60; // (whoever fishes there has them as long as he likes)
  }
  if (d < 26 && F.k === 'gulls') F.met = 1;
  if (d < 6.5 && F.g && !CUT.on) {
    if (F.k === 'chest') coins(18, 'the chest off the cape');
    else {
      sayNow('', 'A coat over the seat, still dry.');
      coins(12, 'in the pocket of a coat');
    }
    splash(F.x, F.z, 0.8);
    lndCheer();
    return lndLose();
  }
  if (left < 0) {
    if (F.g && d < 300) splash(F.x, F.z, 1.4);
    lndLose();
  }
}
// ---------- the lamp ----------
function lndLight() {
  const S = LND.s, D1 = $('lndDark'), X = LND.S.x + LND.LAMP[0], Y = LND.LAMP[1] + landUp(), Z = LND.S.z + LND.LAMP[2], p = LND.at[LND.k];
  LNB.oil.userData.up = 0.001;
  lndBar([]);
  sayNow('Ymke', LND_SAY.oil);
  LND.wait = 3.4;
  LND.then = () => {
    D1.classList.add('on');
    LND.wait = 0.9;
    LND.then = () => {
      // (it takes her till dark to fill it)
      if (WX.tod > 0.2 && WX.tod < 0.85) WX.tod = 0.85;
      S.j = 4;
      LND.lamp = 0;
      LND.dark = 1;
      const out = Math.atan2(p.nx, p.nz), f = (r, y, a) => [X + Math.sin(out + a) * r, y, Z + Math.cos(out + a) * r];
      cutPlay([
        { cut: 'none', lens: [24, 20], shake: 0.1, hush: 0.7, min: 6.5, from: f(250, 9, 0.3), to: f(236, 10, 0.24), look: [X, Y - 9, Z], lines: [''], on: () => D1.classList.remove('on'), at: [[0.42, () => { LND.dark = 0; chime([60, 67, 72, 79], 0.22, 0.12); musicLift(1); }]] },
        { cut: 'none', lens: [46, 42], shake: 0.1, hush: 0.5, min: 5.5, from: f(-30, Y + 6, 0.5), to: f(-34, Y + 7, 0.2), look: [X, Y - 3, Z], lines: ['<b>Ymke</b> “' + LND_SAY.lit + '”'] }
      ], () => {
        coins(40, 'the light burns');
        if (LND.st === 'lie') lndBar([['Look out', lndLook, 1], lndLeave]);
      });
    };
  };
}
function lndLampTick(dt) {
  const lit = LND.s.j === 4 && !LND.dark, e = ISL.find(q => q.o.big === 'Walland' && q.o.form.i === 7), N = LNB.nav.g;
  LND.lamp = clamp((LND.lamp === undefined ? (lit ? 1 : 0) : LND.lamp) + (lit ? dt / 2.2 : -dt), 0, 1);
  // (the lamp in the tower itself, and the short beam the island makes: out as long as it is out)
  if (e && e.lab && e.lab.root) {
    if (LNB.lab !== e.lab) {
      LNB.lab = e.lab;
      LNB.room = [];
      e.lab.root.traverse(m => { if (m.isMesh && m.material === WITCH_LIT) LNB.room.push(m); });
    }
    for (const m of LNB.room) m.visible = false;
    if (e.lab.anim && e.lab.anim.beam) e.lab.anim.beam.scale.setScalar(1e-4);
  }
  const k = LND.lamp * smooth(0.4, 0.8, DARK), d = dist2(N.position.x, N.position.z);
  N.visible = k > 0.01;
  if (N.visible) {
    N.rotation.y = time * 0.42;
    LNB.cone.opacity = 0.6 * k;
    const dx = camera.position.x - N.position.x, dz = camera.position.z - N.position.z, l = Math.hypot(dx, dz) || 1, th = N.rotation.y, al = Math.max(0, (dx * Math.cos(th) - dz * Math.sin(th)) / l), f = Math.pow(al, 60) * smooth(2600, 500, d);
    if (CUT.on) LNB.nav.fl.position.set(0, 0, 0);
    else LNB.nav.fl.position.set(dx, camera.position.y - N.position.y, dz).normalize().multiplyScalar(5).applyAxisAngle(LNB.up, -th); // (in front of the panes, wherever you look from)
    LNB.nav.fl.material.depthTest = !CUT.on;
    LNB.nav.fl.material.color.setHex(0xf3efa0);
    LNB.nav.fl.material.opacity = k * Math.min(1, 0.8 + 0.4 * f);
    LNB.nav.fl.scale.setScalar((11 + 0.014 * d) * (1 + 3 * f));
  }
  LNB.pane.visible = lit;
  LNB.smoke[1].on = lit && DARK < 0.75; // (nobody sees smoke in the dark, and six puffs are six orders)
  // (by day you see it too: eel oil smokes)
}
// ---------- where to go next: while there is a job, or something she showed him ----------
function lndNext() {
  if (FST.st === 'go') return fstNext();
  const j = LND.s.j, F = LND.find;
  if (F && F.t < F.T && !F.met) return { x: F.x, z: F.z, name: F.pin, r: 8 };
  if (j === 1 || j === 3) return LND.side ? Object.assign(lndW(LND.at[LND.side]), { name: 'The lighthouse', r: 20 }) : null;
  if (j === 2) return Object.assign(lndW(LND.at.hut), { name: 'Krijn', r: 20 });
  if (LND.s.n === 2 && WNT.cr && WNT.cr.wet) return { x: WNT.cr.x, z: WNT.cr.z, name: 'The cradle', r: 8 };
  if (typeof wntCask === 'function' && wntCask()) return wntCask();
  return null;
}
{
  const _q = goalHud;
  goalHud = function () {
    if (lndQuiet()) $('qhud').style.opacity = 0;
    else _q();
  };
  // (the arrow on the compass and the pin on the screen both ask here what comes next: next-step.js)
  const _n = nextTarget;
  nextTarget = function () {
    if (!lndHere()) return _n();
    if (wrcBusy() || LND.st === 'lie' || HBR.e) return null;
    return lndNext() || (LND.far < 900 ? null : _n()); // (near the island nothing points away from it)
  };
  // (the old jetty at the flats is no second harbour: who lands there lands at Krijn's)
  const _f = findLanding;
  findLanding = function () {
    _f.apply(this, arguments);
    if (landing && lndHere() && (landing.x - LND.S.x > 150 || LND.st !== 'sail' || FST.st === 'go' || FST.st === 'end' || LND.near === 'raft')) landing = null;
  };
}
// ---------- the village: the glass on its quay, and what it has heard ----------
hbAddRows(10, e => {
  if (e.o.big !== 'Walland' || LND.s.j !== 0) return null;
  return hbRow('&#10148;', 'Take the glass', 'to the lighthouse', () => {
    LND.s.j = 1;
    lndCheer();
    openHarbour(e);
  });
});
HB_ARRIVE.push(e => {
  if (e.o.big !== 'Walland' || !HM.intro) return;
  if (LND.s.j === 0 && lndOnce('q')) HM.said = { t: LND_SAY.quay };
  if (LND.s.j === 4 && lndOnce('h')) HM.said = { t: LND_SAY.heard };
});
// ---------- every frame ----------
function lndTick(dt) {
  if (!lndHere()) {
    if (LND.g.visible) (LND.g.visible = false), lndLose(), lndBar(null), (LND.st = 'sail');
    return;
  }
  const S = LND.s, X = B.x - LND.S.x, Z = B.z - LND.S.z, far = Math.max(0, Math.hypot(Math.max(0, Math.abs(X) - 520), Z) - 200);
  LND.g.visible = far < 1500;
  if (!LND.g.visible) return;
  lndBuild();
  lndWind();
  if (!LND.F) return;
  lndSide();
  const race = wrcBusy();
  if (WRC.k <= 0.01) wrcPaint(LND.F), SU.uWmK.value.set(smooth(900, 500, far), 1); // (pale: calm; dark: wind)
  // what one bumps into (that list is made afresh whenever an island comes or goes)
  if (!STACKS.some(q => q.o === LNB.hard[0])) for (const o of LNB.hard) STACKS.push({ o });
  // who is where
  for (const k of ['north', 'south']) {
    const U = LNB[k].userData, on = LND.side === k;
    U.on.visible = on;
    U.off.visible = !on && Math.hypot(X - LND.at[k].x, Z - LND.at[k].z) < 330; // (nine orders; from further off it is less than a dot)
    if (U.off.visible) U.off.children.forEach((m, i) => {
      const f = (time * 0.32 + i * 0.37) % 1;
      m.scale.setScalar(0.7 + 0.8 * f);
      m.material.opacity = 0.95 * smooth(0, 0.15, f) * (1 - f * f);
      m.position.y = seaY(LNB[k].position.x + m.position.x, LNB[k].position.z + m.position.z) + 0.12 - landUp();
    });
    U.lamp.visible = on && DARK > 0.3;
    LNB[k].visible = Math.hypot(X - LND.at[k].x, Z - LND.at[k].z) < 700;
  }
  const hut = LND.at.hut, dh = Math.hypot(X - hut.x, Z - hut.z), H = LNB.hut.userData;
  if (dh < 75 && LND.st === 'sail' && !race) {
    LND.calm = B.speed < LND.SLOW ? (LND.calm || 0) + dt : 0;
    if (B.speed > LND.SLOW + 1.5 && dh < 55 && !LND.shout && !(S.fat > 0) && !fstOn() && S.n !== 1 && !WNH.on && !lndBusy()) time - (LND.shoutT || -999) > 100 && ((LND.shoutT = time), (LND.shout = 1), sayNow('Krijn', LND_SAY.slow));
  } else if (dh > 110) (LND.calm = 1), (LND.shout = 0);
  LND.home = LND.calm > 0.7 || FST.st === 'go' || S.fat > 0 || LND.st !== 'sail'; // (outside on his planks; or in, and the door shut)
  H.who.visible = LND.home;
  H.glow.material.color.setScalar(DARK > 0.3 && LND.home ? 1 : 0.16);
  const over = Math.abs(X) < 480 && Z < -90; // (north of the high land: nothing on the south side can be seen from there)
  LNB.hut.visible = dh < 900 && !over;
  LNB.smoke[0].on = !over && (DARK < 0.75 || dh < 320);
  for (const s of LNB.smoke) lndSmokeTick(s);
  lndSurf(dt);
  lndLampTick(dt);
  const V = ISL.find(e => e.o.big === 'Walland' && e.o.form.i === 4);
  LNB.quay.visible = S.j === 0 && !!V && V.lvl === 2; // (it stands on the jetty, and that is only drawn close by)
  // what he has aboard; handed over it goes up and away
  for (const [m, on] of [[LNB.glass, S.j === 1], [LNB.oil, S.j === 3]]) {
    const u = m.userData;
    if (u.up > 0) {
      u.up += dt / 1.1;
      if (u.up >= 1) (u.up = 0);
    }
    m.visible = on || (u.up > 0 && m === LNB.glass) || (u.up > 0 && m === LNB.oil && S.j !== 2);
    m.position.y = LND.deck + (u.up > 0 && !on ? 3 * u.up * u.up : 0);
  }
  // the fat on the keel wears off with sailing
  if (S.fat > 0 && B.speed > 1 && !race && LND.st === 'sail') {
    S.fat = Math.max(0, S.fat - dt);
    const m = wrcMud(X, Z);
    B.speed += B.speed * (0.03 + 0.1 * m) * dt; // (and she runs a little easier everywhere: four or five per cent. Over the mud she flies)
    if (m > 0.2 && B.speed > 3 && Math.random() < dt * 16) splash(B.x + (Math.random() - 0.5) * 2.6 + Math.sin(B.h) * 2, B.z + (Math.random() - 0.5) * 2.6 + Math.cos(B.h) * 2, 0.35 + 0.5 * Math.random());
    if (m > 0.5 !== !!LND.fly) (LND.fly = m > 0.5), LND.fly && (whoosh(0.2, true), buzz(20));
  }
  // (nobody starts a race under his nose while he has something aboard)
  if (!race && (S.j === 1 || S.j === 3 || LND.st !== 'sail')) WRC.nope = Math.max(WRC.nope || 0, 2);
  // (and the sea leaves him to it: no convoy in trouble, no trader, no pirates, no dolphins to look at)
  LND.far = far;
  if (far < 900) lndHush();
  else LND.hushed = false;
  lndFindTick(dt);
  if (LND.wait > 0 && !CUT.on && (LND.wait -= dt) <= 0) {
    const f = LND.then;
    LND.then = null;
    f();
  }
  // ---- is there a place to lie right here? ----
  LND.near = null;
  if (LND.st === 'sail' && !lndBusy() && !B.anchor && !(LND.off > 0)) {
    const c = LND.at[LND.side], dc = Math.hypot(X - c.x, Z - c.z);
    if (dc < 48) LND.near = LND.side;
    else if (dh < 34 && LND.home) LND.near = 'hut';
    else if (fstOn() && FST.up.raft && Math.hypot(X - LND.at.raft.x, Z - LND.at.raft.z) < 30 && Z > 136) LND.near = 'raft';
    else if (fstOn() && FST.up.mill && FST.mark.mill && Math.hypot(X - LND.at.mill.x, Z - LND.at.mill.z) < 34) LND.near = 'mill';
    else if (WTC.made && WTC.in > 0.95 && Math.hypot(X - LND.at.cove.x, Z - LND.at.cove.z) < 24) LND.near = 'cove';
  }
  if (LND.off > 0) LND.off -= dt;
  if (LND.st === 'sail' && LNV.k > 0) LNV.k = LNV.k < 0.01 ? 0 : LNV.k * (1 - Math.min(1, dt * 2.6));
  $('bLand').classList.toggle('on', !!LND.near);
  // ---- alongside ----
  if (LND.st === 'in' || LND.st === 'out') {
    if (LND.hurry) dt *= 1.6;
    LND.t += dt;
    const go = LND.st === 'in', T = go ? LND.T : 3.6, k = Math.min(1, LND.t / T), a = go ? LND.a : 0.5, s = go ? Math.min(1, a * k + (3 - 2 * a) * k * k + (a - 2) * k * k * k) : k * k * (2 - k) * 1, q0 = LND.P(s), q1 = LND.P(Math.min(1, s + 0.03)), dx = q1[0] - q0[0], dz = q1[1] - q0[1],
      al = Math.hypot(dx, dz) > 0.02 && s < 0.97 ? Math.atan2(-dx, -dz) : LND.h1;
    DOCK.furl = go ? (k > 0.4 ? 1 : 0) : k < 0.35 ? 1 : 0;
    dockPut(q0, go ? al + wrapA(LND.h1 - al) * smooth(0.6, 0.95, s) : LND.h0 + wrapA(LND.h1 - LND.h0) * smooth(0.1, 0.8, k), dt);
    lndView(dt, go ? smooth(0.1, 0.8, k) : 1 - smooth(0, 0.8, k));
    if (!go && (k >= 1 || (k > 0.5 && Math.abs(inX()) > 0.3))) {
      LND.st = 'sail';
      LND.off = 6; // (and not at once the button again)
      B.speed = Math.max(B.speed, 3);
      B.sheet = B.sOpt;
      whoosh(0.16, true);
      document.body.classList.remove('docking');
    } else if (go && k >= 1) {
      LND.st = 'lie';
      LND.hurry = 0;
      B.speed = 0;
      thud(0.16);
      if (!B.anchor) toggleAnchor();
      document.body.classList.remove('docking');
      lndMeet();
    }
  } else if (LND.st === 'lie') {
    DOCK.furl = 1;
    B.speed = 0;
    if (!CUT.on) lndView(dt, 1);
    if (!B.anchor) lndGo();
  }
}
SEA_TICKS.push(lndTick);
// the camera swings round over her stern, low: him from behind, and the face of whoever stands there
const LNV = { k: 0, p: new THREE.Vector3(), l: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler() };
function lndView(dt, k) {
  LNV.k += (k - LNV.k) * Math.min(1, dt * 2.6);
  cam.idle = 0;
}
{
  const _r = renderer.render;
  renderer.render = function (sc, c) {
    if (LNV.k > 0.004 && c === camera && !CUT.on && LND.k) {
      // (from the water, over her side: his boat across the picture, whoever stands there above it. So both are always whole, however low the water is)
      const p = LND.at[LND.k], who = LNB[LND.k].userData.who, f = (-Math.sin(B.h) * -p.nz + -Math.cos(B.h) * p.nx) > 0 ? 1 : -1, tx = p.nz * f, tz = -p.nx * f, e = smooth(0, 1, LNV.k), W = LND.S, bx = W.x + p.x, bz = W.z + p.z;
      who.getWorldPosition(LNV.l);
      const top = LNV.l.y + 1.7, D1 = p.back || 10.8;
      LNV.p.set(bx + p.nx * D1 + tx * 3.4, 2.6 + 0.42 * top, bz + p.nz * D1 + tz * 3.4);
      LNV.q.copy(camera.quaternion);
      camera.position.lerp(LNV.p, e);
      LNV.p.copy(camera.position);
      camera.lookAt(lerp(bx, LNV.l.x, 0.45), 0.35 + 0.52 * top, lerp(bz, LNV.l.z, 0.45));
      camera.quaternion.slerp(LNV.q, 1 - e);
      who.rotation.y = 0.75 * e * wrapA(Math.atan2(camera.position.x - LNV.l.x, camera.position.z - LNV.l.z) - Math.atan2(p.nx, p.nz)); // (and turns to him)
      SU.uCamP.value.copy(camera.position);
      sea.position.set(camera.position.x, 0, camera.position.z);
      sky.position.copy(camera.position);
    }
    return _r.apply(this, arguments);
  };
}
