var mapIslCache = new Map(); // (island pictures for the charts: islThumb below)
// ---------- the world: meshes kept in step with the data ----------
// far islands are drawn at the size their storybook version will be, so they do not jump when they swap
const worldG = new THREE.Group();
scene.add(worldG);
const cache = new Map();
let ISL = [],
  ROCKS = [],
  BUOYS = [],
  STACKS = [];
function ensureIsl(o) {
  const dr = rng((o.seed | 0) + 4321),
    v = [dr(), dr(), dr(), dr(), dr(), dr()];
  if (o.bay === undefined) o.bay = v[0] < 0.45 ? +(0.3 + v[1] * 0.6).toFixed(2) : 0;
  if (o.lake === undefined)
    o.lake =
      v[2] < 0.35 && o.shape !== 'atoll' && o.shape !== 'volcano' && o.h > 12
        ? +(0.5 + v[3] * 0.5).toFixed(2)
        : 0;
  if (o.peaks === undefined)
    o.peaks = o.shape === 'volcano' || o.shape === 'atoll' ? 0 : Math.floor(v[4] * 3);
  if (o.hue === undefined) o.hue = +((v[5] - 0.5) * 0.08).toFixed(3);
  if (o.lm === undefined) o.lm = 10;
  if (o.lmSeed === undefined) o.lmSeed = 0;
}
const keyOf = o =>
  o.t === 'island'
    ? [
        STYLE,
        o.seed,
        o.shape,
        o.r,
        o.h,
        o.rough,
        o.cliff,
        o.trees,
        o.pal,
        o.feat,
        o.bay,
        o.lake,
        o.peaks,
        o.hue,
        o.lm,
        o.lmSeed
      ].join('|')
    : o.t === 'rock'
      ? 'r' + STYLE + o.s
      : 'b' + STYLE;
function syncWorld() {
  STYLE = ['toon', 'paint', 'poster'].indexOf(D.look.style);
  if (STYLE < 0) STYLE = 0;
  SU.uStyle.value = STYLE;
  $('vig').style.opacity = STYLE === 1 ? 1 : STYLE === 2 ? 0 : 0.7;
  const seen = new Set();
  ISL = [];
  ROCKS = [];
  BUOYS = [];
  for (const o of D.objs) {
    if (o.t !== 'island' && o.t !== 'rock' && o.t !== 'buoy') continue;
    seen.add(o.id);
    if (o.t === 'island') ensureIsl(o);
    const k = keyOf(o);
    let e = cache.get(o.id);
    if (!e || e.k !== k) {
      if (e) dispose(e);
      e = o.t === 'island' ? (D.look.lab !== false && farBuild(o)) || buildIsland(o) : o.t === 'rock' ? buildRock(o) : buildBuoy(o);
      e.k = k;
      if (o.big && e.baked) partFaces(Object.assign(e, { o }));
      if (o.t === 'island' && D.look.lab !== false) {
        const kk = (clamp(Math.round(o.r * 0.62), 40, 95) / o.r) * 1.08;
        if (!e.baked) for (const ch of e.g.children) ch.scale.setScalar(kk);
        const f0 = e.f;
        e.f = (x, z) => f0(x / kk, z / kk) * kk;
        if (o.form) e.f = o.big ? bigGround(o) : shapeGround(o); // (another shape than round: islands/island-shape.js)
        if (!e.baked) e.lms = (e.lms || []).map(q => Object.assign({}, q, { x: q.x * kk, z: q.z * kk, r: q.r * kk }));
        if (!e.baked) e.stacks = (e.stacks || []).map(q => Object.assign({}, q, { x: q.x * kk, z: q.z * kk, r: q.r * kk }));
      }
      cache.set(o.id, e);
      worldG.add(e.g);
    }
    e.o = o;
    e.g.position.set(o.x, 0, o.z);
    (o.t === 'island' ? ISL : o.t === 'rock' ? ROCKS : BUOYS).push(e);
  }
  for (const [id, e] of cache)
    if (!seen.has(id)) {
      dispose(e);
      cache.delete(id);
    }
  STACKS = [];
  for (const e of ISL)
    for (const q of e.stacks || []) STACKS.push({ o: { x: e.o.x + q.x, z: e.o.z + q.z, s: q.r / 1.35 } });
  mapIslCache.clear();
}
function dispose(e) {
  worldG.remove(e.g);
  e.g.traverse(m => {
    if (m.geometry && !m.isSprite) m.geometry.dispose();
  });
}
// Large islands (islands/island-parts.js) stand in ISL as a row of parts, each with its own ground. Whoever keeps a list of islands (jobs, visits, gossip,
// treasure) asks isles(): there such an island is one. Whoever wants to know how far the land is asks islGap: metres from its edge
// (for an ordinary island the edge of its circle, as ever; for a part of a large one the real coast)
const isles = () => (ISL.some(e => e.o.part2) ? ISL.filter(e => !e.o.part2) : ISL);
const islGap = (e, x, z) => (e.o.big ? bigGap(e, x, z) : Math.hypot(e.o.x - x, e.o.z - z) - e.o.r);
const islNear = (e, x, z, m) => (e.o.big ? bigGap(e, x, z) < m : Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + m);
// how far the sea has gone down round a large island: its land stands that much higher (play/walland-tide.js, a tryout; everywhere else there is no such tide)
let landUp = () => 0;
// height of the land at a world point (below 0 = under water, -99 = open sea)
function groundH(x, z) {
  let h = -99;
  for (const e of ISL) {
    const dx = x - e.o.x,
      dz = z - e.o.z;
    if (dx * dx + dz * dz < e.o.r * e.o.r * 2.6) {
      const y = e.o.big ? e.f(dx, dz) + landUp(e) : e.f(dx, dz);
      if (y > h) h = y;
    }
  }
  return h;
}
// the small picture of an island on the charts (kept until the world changes)
function islThumb(e) {
  let c = mapIslCache.get(e.o.id);
  if (c) return c;
  const n = e.o.form ? 88 : 44;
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
