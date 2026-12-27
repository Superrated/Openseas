// =====================================================================
//  THE CLIFFS (tools/blender/models/cliffs.py). A cliff follows the rim of its island, so its stones can't be set down like a house:
//  they are bent along it. cliffTile() asks for every corner of a tile where that corner has to go.
//  lab-islands.js ("the cliff walls") still says how high, how far out and which stone where; its old code runs on NUL, for its dice.
// =====================================================================
// put(a, b, d): along the shore (to the right for who stands on the water), up, out to sea
function cliffTile(G, name, cols, put, made = GEO_MADE) {
  const g = isleGeo(name);
  if (!g) return false;
  const { P, C, K, E } = g,
    p = G.p,
    c = G.c;
  for (let i = 0, t = 0; i < P.length; i += 9, t++) {
    const k = K[t] ? cols[K[t] - 1] || cols[0] : null;
    for (let j = i; j < i + 9; j += 3) {
      const q = put(P[j], P[j + 1], P[j + 2]);
      p.push(q[0], q[1], q[2]);
      const e = E ? 8 * E[j / 3] : 0;
      if (k) c.push(made + 2 * C[j] * k[0], e + 2 * C[j + 1] * k[1], 2 * C[j + 2] * k[2]);
      else c.push(made + C[j], e + C[j + 1], C[j + 2]);
    }
  }
  return true;
}
// from 0..n (as it was made) to 0..1 of a length of L metres: within k metres of either end nothing is stretched
function cliffKeep(v, n, L, k) {
  const e = Math.min(k, L * 0.4);
  if (v < k) return (v * e) / k / L;
  if (v > n - k) return 1 - ((n - v) * e) / k / L;
  return (e + ((v - k) / (n - 2 * k)) * (L - 2 * e)) / L;
}
