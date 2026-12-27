// =====================================================================
//  HER THINGS ABOARD: every small thing you fish out of the sea (play/sea-company.js, KEEP) gets a place on the boat, where you
//  see it. The hat goes on a peg that was already there, low down. Vane's reefing line lies coiled by the mast.
//   One mesh for all of them, made again when something is added or when you change boats. HER: where each one goes:
//   [x, y or null (null: on whatever is under it), z, turn, tilt, size]
// =====================================================================
const HER = {
  witch: [0.5, null, 0, 0.35, 0, 0.36], // the toy boat, on the bench beside him, where there is room (z: his own, below)
  drown: [0.2, 2.35, -0.3, 0.3, 0, 0.34], // the bell, high on the mast, where it can swing
  murk: [-0.13, 1.72, -0.33, 0, 1.45, 0.42], // the mitten, pinned up to dry
  ember: [-0.44, null, -0.42, 0.5, -0.9, 0.42], // the slate, against the side
  sleep: [0.24, null, -0.98, 2.6, 0, 0.5], // the rag rabbit, on the crate, looking out ahead
  frost: [0.0, 1.3, -0.25, 3.14, 1.3, 0.3], // the yellow hat, on the low peg
  rope: [-0.5, null, 0.35, 0, 0, 0.5],
  coil: [0.42, null, 1.05, 2.2, 0, 0.62] // his own rope, the one he throws (play/rope.js)
};
const HERT = { m: null, k: '' };
if (B.hero && B.hero.g) HER.witch[2] = B.hero.g.position.z - 0.02;
function herThings() {
  const has = Object.keys(HER).filter(s => (s === 'rope' ? LOG.story.vane.night : s === 'coil' ? rpeHas() : LOG.story.keep[s])),
    wren = !!(typeof END !== 'undefined' && END.wren),
    k = has.join() + wren;
  if (k === HERT.k) return;
  HERT.k = k;
  if (HERT.m) {
    boat.remove(HERT.m);
    HERT.m.geometry.dispose();
    const i = BLIGHT.list.indexOf(HERT.m);
    if (i >= 0) BLIGHT.list.splice(i, 1);
    HERT.m = null;
  }
  if (!has.length) return;
  // how high the deck is at a place, in the boat's own measure
  const hull = wren ? END.wren : B.body,
    ray = new THREE.Raycaster(),
    inv = new THREE.Matrix4();
  boat.updateMatrixWorld(true);
  inv.copy(boat.matrixWorld).invert();
  const deck = (x, z) => {
    const a = new THREE.Vector3(x, 3, z).applyMatrix4(boat.matrixWorld),
      b = new THREE.Vector3(x, 0, z).applyMatrix4(boat.matrixWorld);
    ray.set(a, b.sub(a).normalize());
    const h = ray.intersectObject(hull, true)[0];
    return h ? h.point.applyMatrix4(inv).y : 0.7;
  };
  HERT.m = prop(150, (K, C) => {
    for (const s of has) {
      const [x, y, z, ry, rx, sc] = HER[s];
      placed(K, { x, y: y === null ? deck(x, z) + (s === 'ember' ? 0.14 : 0) : y, z, ry, rx, s: sc }, () => {
        const own = () => bakedInto(K, s === 'coil' ? 'keep rope' : 'keep ' + s) || (s !== 'rope' && s !== 'coil' && KEEP_MESH[s](K, C) !== 0);
        if (s === 'rope' && !BAKE.off) own();
        else if (s === 'rope') {
          for (let q = 0; q < 3; q++) K.beam([...Array(9)].map((_, i) => [Math.cos((i / 8) * TAU) * (0.42 - q * 0.05), 0.08 + q * 0.12, Math.sin((i / 8) * TAU) * (0.42 - q * 0.05)]), [0.07, 0.07], 5, q % 2 ? '#e6d9b8' : '#d3c39c', [0, 1, 0]);
          K.block(0.3, 0.14, 0.2, 0.42, 0.2, 0, C.navy, 0, 0.03);
        } else if (s === 'ember') placed(K, { ry: Math.PI }, own); // (the right way up for whoever looks from the bow)
        else own();
      });
      if (s === 'frost' || s === 'murk') K.beam([[x, (y || 1) + (s === 'frost' ? 0.06 : 0.12), -0.36], [x, (y || 1) + (s === 'frost' ? 0.1 : 0.15), z + 0.06]], [0.028, 0.028], 5, C.dark);
    }
  });
  boat.add(HERT.m);
  BLIGHT.add(HERT.m);
}
let _hrT = 0;
SEA_TICKS.push(dt => {
  if ((_hrT -= dt) > 0) return;
  _hrT = 1.5;
  if (GD.on !== 'night') herThings();
});
