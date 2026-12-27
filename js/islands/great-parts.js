// =====================================================================
//  WHAT IS AS BIG AS A HILL, from Blender (tools/blender/models/capitals.py, capitals2.py): the great pieces of the capitals, and what hangs in the air in the Sleeping Sea.
//  The island's own code (ember-isles.js, sleep-isles.js ...) still says where; it asks great(...) first and builds the old one only when that says no.
//    great(name)                        is there a new one?
//    greatSet(K, name, x, y, z, ry, s, cols)     put down at its real size, its front to +z turned by ry. What burns in it goes to the mesh that is always lit
//    greatSpan(K, name, L, p, q, s, cols)        something L metres long (along x) hung from p to q; s: how much wider and deeper
//    greatNul(K)                        the same tools, on land that keeps nothing: for an old piece that must still say where things are
// =====================================================================
const great = name => !BAKE.off && !!BAKED[name];
function greatSet(K, name, x, y, z, ry, s, cols) {
  return seaSet(K, name, cols || [], x, y, z, ry, s === undefined ? 1 : s);
}
function greatSpan(K, name, L, p, q, s, cols) {
  if (!great(name)) return false;
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(d[0], d[2]) || 1;
  return isleAxes(K.G, name, cols || [], p[0], p[1], p[2], d.map(v => v / L), [0, s || 1, 0], [(-d[2] / l) * (s || 1), 0, (d[0] / l) * (s || 1)]);
}
const greatNul = K => Object.assign({}, K, { G: SEAP.nul, D: SEAP.nul, LG: K.LG && SEAP.nul, WG: K.WG && SEAP.nul, limb() {}, blob() {} });
