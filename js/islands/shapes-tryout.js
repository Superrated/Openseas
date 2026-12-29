// =====================================================================
//  SHAPES (TRYOUT, branch long-islands): six islands that are no blobs, to look at and to sail round. Not part of the game's world:
//  they only come into being when DEV > "Shapes (tryout)" or a test asks for them (shapesAdd), in the empty water south of the Kingdoms,
//  and nothing else in the world moves for them. How a shape works: islands/island-shape.js. Test: tests/shapes.js
//    form   the shape and its numbers;  dials: what lab-islands.js should make of it (as in settingsFor);  look: what it is, for the DEV menu
// =====================================================================
const SHAPES_TRY = [
  {
    name: 'Langeveer', x: -1050, z: 1150, seed: 4127, r: 178, h: 24, feat: 'village', shape: 'round',
    look: 'Long: 340 m of coast to sail along, lived on, with a quay.',
    form: { kind: 'long', len: 340, wide: 92, bend: 20, land: [10, 60], hero: [14, -14], hills: [[-108, -14, 5, 26], [92, 16, 7, 24]], tiers: [[-96, -14, 21, 5], [14, -14, 24, 4.5], [96, 16, 19, 6.5], [98, 17, 11, 5]] },
    dials: { height: 12, arch: 'Mesa', cliff: 'Cut stone', life: 'Inhabited', settle: 'Farm', hero: 'Windmill', market: 'On', cove: 0.45, green: 0.75, stacks: 2, falls: 'Off', character: 'Green', feature: 'None', marks: 'fold orchard mooring cairn rowboat' }
  },
  {
    name: 'De Haak', x: -350, z: 1150, seed: 911, r: 128, h: 26, feat: 'none', shape: 'round',
    look: 'A hook: an arm of rock round a bay you can lie in.',
    form: { kind: 'hook', len: 170, wide: 50, reach: 62, turn: 3.5, land: [4, -40], hero: [-58, -64], hills: [[-60, -64, 6, 22]], tiers: [[-60, -64, 19, 6], [-62, -65, 10, 5]], keep: [[0, 0, 46]] },
    dials: { height: 13, arch: 'Mesa', cliff: 'Layered strata', life: 'Wild', bare: true, hero: 'Stone circle', fix: true, cove: 0.4, green: 0.6, stacks: 2, falls: 'Off', character: 'Green', feature: 'None', marks: 'bones menhir cave cairn' }
  },
  {
    name: 'Sikkel', x: 300, z: 1150, seed: 2231, r: 88, h: 14, feat: 'none', shape: 'round',
    look: 'A small crescent: green, with sand all round and a bay on its inside.',
    form: { kind: 'crescent', reach: 56, turn: 3.0, wide: 52, land: [2, 0], hero: [-24, 0], keep: [[34, 0, 34]] },
    dials: { height: 12, arch: 'Green dome', life: 'Wild', bare: true, hero: 'Giant tree', fix: true, cove: 0.2, green: 0.8, stacks: 1, falls: 'Off', character: 'Lush', feature: 'None', marks: 'canoe menhir pools' }
  },
  {
    name: 'Tweeling', x: -1050, z: 1800, seed: 6034, r: 118, h: 30, feat: 'none', shape: 'round',
    look: 'Two hills, one high and one low, joined by a neck you can look over.',
    form: { kind: 'twin', len: 216, a: 47, b: 34, neck: 17, low: 3.6, lowR: 24, land: [0, 22], hero: [-60, 2], hills: [[-60, 2, 5, 24], [74, -10, 4, 18]], tiers: [[-60, 2, 30, 6], [-61, 1, 20, 6], [-62, 0, 11, 5], [74, -10, 18, 5]] },
    dials: { height: 14, arch: 'Mesa', cliff: 'Green ledges', life: 'Wild', bare: true, hero: 'Stone circle', fix: true, cove: 0.35, green: 0.7, stacks: 2, falls: 'Off', character: 'Green', feature: 'None', marks: 'camp cairn canoe' }
  },
  {
    name: 'De Kloof', x: -350, z: 1800, seed: 1377, r: 112, h: 32, feat: 'none', shape: 'round',
    look: 'A broad, high island with a deep inlet: you sail into the middle of it.',
    form: { kind: 'inlet', len: 196, wide: 128, mouth: 34, land: [-26, -6], hero: [-50, 30], hills: [[-50, 34, 5, 26], [34, -44, 5, 20]], tiers: [[-54, 34, 20, 7], [-55, 35, 11, 6]], keep: [[10, 0, 26], [50, 0, 26], [90, -10, 30]] },
    dials: { height: 17, arch: 'Mesa', cliff: 'Basalt columns', life: 'Wild', bare: true, hero: 'Stone circle', fix: true, cove: 0.3, green: 0.75, stacks: 1, falls: 'Off', character: 'Heath', feature: 'None', marks: 'cave menhir beacon' }
  },
  {
    name: 'De Rug', x: 300, z: 1800, seed: 5519, r: 112, h: 28, feat: 'none', shape: 'round',
    look: 'Small: a ridge that runs out into the sea in a tail of rocks.',
    form: { kind: 'ridge', len: 128, wide: 56, land: [-30, 34], hero: [-34, 0], hills: [[-32, 2, 6, 20]], tiers: [[-34, 1, 17, 6], [-35, 1, 10, 6]], tail: [[73, -12, 6.5, 9], [89, -17, 4.6, 6.5], [101, -23, 3.4, 4.2]] },
    dials: { height: 12, arch: 'Mesa', cliff: 'Fluted', life: 'Wild', bare: true, hero: 'Whale bones', fix: true, cove: 0.35, green: 0.6, stacks: 0, falls: 'Off', character: 'Green', feature: 'None', marks: 'rowboat cairn' }
  }
];
function shapesBaked() {
  if (shapesBaked.done || typeof SHAPES_BAKED === 'undefined') return;
  shapesBaked.done = true;
  FAR_BAKED.push(...SHAPES_BAKED);
  farByS = null;
}
function shapesAdd() {
  if (ISL.some(e => e.o.name === SHAPES_TRY[0].name)) return;
  shapesBaked();
  let id = 1 + Math.max(...D.objs.map(o => o.id || 0));
  for (const q of SHAPES_TRY)
    D.objs.push(Object.assign({ id: id++, t: 'island', rough: 0.7, cliff: 0.3, trees: 0.55, pal: 'green', land: true, reg: 'king', main: false, lore: '' }, q));
  syncWorld();
}
// DEV > "Shapes (tryout)": puts you off the coast of one, looking at it
function shapesGo(name) {
  shapesAdd();
  if (typeof devShut === 'function') devShut();
  const e = ISL.find(q => q.o.name === name),
    F = e.o.form,
    l = F.keep && F.keep.length ? F.keep[F.keep.length - 1] : F.land || [0, 1], // (in front of the bay, if there is one)
    a = F.kind === 'hook' ? Math.PI * 0.93 : F.kind === 'long' ? 1.45 : F.keep ? 0 : Math.atan2(l[1], l[0]);
  let d = F.kind === 'long' ? 40 : e.o.r * 0.6;
  const free = d => { for (let q = 0; q < 16; q++) if (groundH(e.o.x + Math.cos(a) * d + Math.cos(q * 0.393) * 45, e.o.z + Math.sin(a) * d + Math.sin(q * 0.393) * 45) > -2) return false; return true; };
  while (!free(d) && d < 500) d += 5;
  devTo(e.o.x + Math.cos(a) * d, e.o.z + Math.sin(a) * d);
  B.h = Math.atan2(-(e.o.x - B.x), -(e.o.z - B.z));
}
DEV.sections.splice(1, 0, ['Shapes (tryout)', SHAPES_TRY.map(q => [q.name, () => shapesGo(q.name), q.look]), 'Islands that are no blobs, made by the same generator. They stand in empty water south of the Kingdoms and are only there once you tap one.']);
