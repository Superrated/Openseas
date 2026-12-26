// =====================================================================
//  THE ISLANDERS, put together from parts made in Blender (tools/blender/models/folk.py -> js/baked/folk.js):
//  three builds, legs or a skirt, seven tops, eleven ways to hold two arms, three faces, seven heads of hair, seven hats, three beards, and a job in their hands.
//  folkMake (boat/prop-kit.js) asks here first; how they were before is one switch away (DEV > New models, ?oldmodels).
//  The island throws its dice for them in the same order as always (folkDice), so nothing else on it moves; who they are comes from a dice of their own.
// =====================================================================
const FOLK_LOOK = {
  build: [[0.9, 1.1], [1, 1], [1, 1], [1.2, 0.92]], // how wide, how tall
  coat: ['#a8452f', '#33608a', '#4f7a4a', '#c08a3c', '#6a4f7e', '#2f7a78', '#8a5a3c', '#b86464', '#5f7f94', '#7d8a4e', '#d8cbb4', '#4a5568'],
  skirt: ['#7a5468', '#5d86ac', '#6d6047', '#4d6f5c', '#8a4a3a', '#4f5a78', '#a07a48', '#5a4a42'],
  leg: ['#4a4238', '#3a4656', '#5d4a38', '#3f4048', '#6a5f4c'],
  trim: ['#33456b', '#8a3a2c', '#4a5a40', '#5a4632', '#2f5f6a', '#c9b98e', '#8a6a86', '#b8863c'],
  hold: ['basket', 'fish', 'crate', 'bread', 'sack', 'net', 'rope', 'cat', 'baby', 'book'],
  side: ['bucket', 'catch', 'hammer', 'lantern']
};
// exactly as many throws as the old islander took
function folkDice(rg, o) {
  const at = n => Math.floor(rg() * n) % n,
    seed = 1 + Math.floor(rg() * 1e6),
    v = o.v === undefined ? (rg() < 0.4 ? 1 : 0) : o.v,
    kid = (o.s || 1) < 0.85,
    old = !kid && rg() < 0.3,
    skin = FOLK.skin[at(5)],
    hair = at(5);
  if (!o.coat) rg();
  rg();
  if (v !== 2) rg();
  const pose = v === 2 ? 1 : at(5);
  if (v === 0) rg();
  if (rg() < 0.4) rg();
  if (pose === 2) rg();
  if (v !== 1 && !kid) rg();
  const h = v === 2 ? 5 : at(5);
  rg();
  if (h > 2 && h < 5 && v !== 1) rg();
  return { seed, v, kid, old, skin, hair };
}
// a head and a half too much head: what lies below the chin is pressed down, legs most (two and a half heads tall, all of them)
const FOLK_Y = y => (y < 0.62 ? y * 0.56 : 0.347 + (y - 0.62) * 0.8),
  FOLK_HELD = { bucket: 0.6, catch: 0.6, hammer: 0.6, lantern: 0.6, broom: 0.93, oar: 0.93 }; // (what is held keeps its shape: it hangs from the height of the hand)
function folkPart(D, name, cols, w, hy, dy, flip, k, map) {
  const g = bakedGeo('folk ' + name),
    P = g.attributes.position.array,
    C = g.attributes.color.array,
    N = g.attributes.normal.array,
    dye = BAKED['folk ' + name].dye || [],
    q = folkPart.q || (folkPart.q = new THREE.Color());
  let end = 0,
    c = -1;
  k = k || 1;
  for (let i = 0; i < P.length; i += 9) {
    while (c < 5 && i >= end) {
      c++;
      if (c < 5) end += (dye[c] || 0) * 9;
      if (c < 5 && dye[c]) q.set(cols[c]);
    }
    const on = c < 5;
    for (const j of flip ? [0, 6, 3] : [0, 3, 6]) {
      const a = i + j;
      if (D.soft && N[a] * N[a] + N[a + 1] * N[a + 1] + N[a + 2] * N[a + 2] > 2) D.soft.push([D.p.length / 3, flip ? -N[a] : N[a], N[a + 1], N[a + 2]]);
      D.p.push(P[a] * w * k * (flip ? -1 : 1), dy + (map ? map(P[a + 1]) : k === 1 ? P[a + 1] * hy : 1.13 + (P[a + 1] - 1.13) * k), P[a + 2] * w * k);
      if (on) D.c.push(C[a] * 2 * q.r, C[a + 1] * 2 * q.g, C[a + 2] * 2 * q.b);
      else D.c.push(C[a], C[a + 1], C[a + 2]);
      if (D.tag) D.tag.push(''), D.j.push(1);
    }
  }
}
function folkNew(rg, o) {
  const d = folkDice(rg, o),
    { v, kid } = d,
    r = rng(d.seed * 13 + 5),
    L = FOLK_LOOK,
    pick = a => a[Math.floor(r() * a.length) % a.length],
    last = o.last || [];
  let t;
  // (no two alike in one view: whoever was drawn just before has another top, another hat, other hands)
  for (let tries = 0; tries < 7; tries++) {
    t = {};
    t.top = v === 2 ? 'oil' : v === 1 ? pick(['bodice', 'bodice', 'shawl', 'smock']) : pick(['shirt', 'shirt', 'jersey', 'jersey', 'jacket', 'jacket', 'smock']);
    t.hat = v === 2 ? pick(['hat oil', 'hat oil', 'hat knit']) : v === 1 ? pick(['hat scarf', 'hat scarf', 'hat straw', 'hair bun', 'hair plaits', 'hair long', 'hair curls']) : pick(['hat cap', 'hat straw', 'hat knit', 'hat bandana', 'hair crop', 'hair tuft', 'hair curls', 'hair long', d.old ? 'hair bald' : 'hat cap']);
    if (kid) t.hat = pick(v === 1 ? ['hair plaits', 'hair plaits', 'hair bun', 'hair tuft'] : ['hair tuft', 'hair tuft', 'hair crop', 'hat cap', 'hair curls']);
    const q = r();
    t.job = '';
    if (kid) t.arms = pick([['wave', 'down'], ['down', 'down'], ['hip', 'hip']]), q < 0.25 && ((t.arms = ['carry', 'carry']), (t.job = 'cat'));
    else if (q < 0.4) (t.arms = ['carry', 'carry']), (t.job = pick(v === 1 ? L.hold : L.hold.filter(j => j !== 'baby')));
    else if (q < 0.6) (t.arms = ['down', pick(['down', 'hip', 'down'])]), (t.job = pick(L.side));
    else if (q < 0.7) (t.arms = ['hold', pick(['hip', 'down'])]), (t.job = pick(v === 1 ? ['broom'] : ['oar', 'broom']));
    else t.arms = pick([['hip', 'hip'], ['fold', 'fold'], ['wave', 'down'], ['wave', 'hip'], ['down', 'down'], ['down', 'hip']]);
    t.coat = o.coat || (v === 2 ? pick(['#d9a63a', '#c98a34', '#5f7f78']) : pick(L.coat));
    if (o.std) (t.arms = pick([['hip', 'hip'], ['down', 'hip'], ['down', 'down']])), (t.job = ''); // (a portrait: nothing before the face)
    if (!last.some(e => e.hat === t.hat || (e.job && e.job === t.job) || (e.top === t.top && e.coat === t.coat))) break;
  }
  last.push(t);
  if (last.length > 4) last.shift();
  const face = o.std ? 1 : 0,
    [w, hy] = face ? [1, 1] : pick(L.build),
    trim = pick(d.old ? L.trim.filter(c => c !== '#8a3a2c') : L.trim), // (a red cap and a white beard: no)
    hair = d.old ? pick(['#d8d3ca', '#a9a49c']) : FOLK.hair[d.hair],
    legs = v === 1 ? (t.top === 'smock' ? 'legs s' : pick(['legs s', 'legs w'])) : kid || r() < 0.25 ? 'legs r' : 'legs t',
    cols = [d.skin, t.coat, v === 1 ? (t.top === 'smock' ? t.coat : pick(L.skirt)) : v === 2 ? pShade(t.coat, 0.8) : pick(L.leg), hair, v === 2 ? t.coat : trim],
    bare = v !== 2 && (kid || t.top === 'shirt' || t.top === 'bodice' || r() < 0.35),
    K = { D: { p: [], c: [], soft: [] } },
    parts = [],
    part = (n, f) => {
      const a = K.D.p.length;
      f();
      parts.push([a, K.D.p.length, n]);
    },
    G = 1.1, // (as tall as they were)
    hk = (kid ? 1.62 : 1.45) * (w > 1.1 ? 1.03 : 1),
    chin = FOLK_Y(1.13) * hy - 0.012,
    put = (n, flip) => folkPart(K.D, n, cols, w * G * 0.96, 1, 0, flip, 1, y => FOLK_Y(y) * hy * G),
    hold = n => {
      const h = FOLK_HELD[n] || 0.8;
      folkPart(K.D, 'job ' + n, cols, G, 1, 0, false, 1, y => Math.max(n === 'broom' || n === 'oar' ? -1 : 0.01, (FOLK_Y(h) * hy + (y - h)) * G));
    },
    top = n => folkPart(K.D, n, cols, hk * G, 1, 0, false, 1, y => (chin + (y - 1.13) * hk) * G);
  part(0, () => put(legs));
  part(1, () => {
    put('top ' + t.top);
    if (v === 0 && t.top !== 'jersey' && r() < 0.3) put('on kerchief');
    else if (v !== 2 && !kid && r() < 0.14) put('on satchel');
    else if (v === 0 && (t.top === 'shirt' || t.top === 'jersey') && r() < 0.3) put('on apron');
    if (t.arms[0] !== 'wave') put((bare ? 'bare ' : 'arm ') + t.arms[0]);
    put((bare ? 'bare ' : 'arm ') + t.arms[1], true);
    if (t.job) hold(t.job);
  });
  if (t.arms[0] === 'wave') part(3, () => put((bare ? 'bare ' : 'arm ') + 'wave'));
  part(2, () => {
    top('head ' + (kid ? 'b' : v === 1 ? pick(['b', 'b', 'a', 'd']) : pick(['a', 'c', 'c', 'b', 'd'])));
    top(t.hat);
    if (v !== 1 && !kid && !/bun|plaits|long/.test(t.hat) && r() < 0.6) top('beard ' + pick(d.old ? ['long', 'short', 'tache'] : ['short', 'tache', 'short']));
  });
  return { K, parts };
}
// the upper half of somebody who sits (pSailor, boat/prop-kit.js): the seat is at 0, his arms are his own business
function folkSit(K, o) {
  if (!bakedGeo('folk head a')) return false;
  const cols = [o.skin, o.coat, o.trousers, o.beard || o.hair || '#5a3a24', o.hat === 'hood' ? o.coat : o.hatC],
    put = n => folkPart(K.D, n, cols, 1.02, 1, 0, false, 1, y => (y - 0.58) * 0.86),
    top = n => folkPart(K.D, n, cols, 1.4, 1, 0, false, 1, y => 0.46 + (y - 1.13) * 1.4);
  put(o.coat === '#e0ac34' ? 'top oil' : o.hat === 'hood' ? 'top smock' : 'top jersey');
  if (o.scarf) (cols[4] = o.scarf), put('on kerchief'), (cols[4] = o.hatC);
  top('head a');
  top({ straw: 'hat straw', hood: 'hat hood', scarf: 'hat bandana', cap: 'hat cap' }[o.hat] || 'hair crop');
  if (o.beard) top('beard short');
  return true;
}
