// =====================================================================
//  A LARGE ISLAND, NEAR AND FAR (islands/island-parts.js makes it). Each of its parts goes by the distance to its own land:
//    near    under 90 m (50 for any but the nearest part, or what the island's recipe says: next)    the part itself, as the generator builds it. Built from 210 m on (a phone needs half a minute for it), thrown away beyond 265 (each is 20 MB and more): only what is near by lies in memory
//    middle  to 430 m      cliffs, woods, houses as one mesh, on the same ground in a coarser net (islands/shapes-baked.js); landmarks (lighthouse, mill, church) whole, as they were made
//    far     beyond        its outline and its colours
//  One level takes over from the next in half a second, in a pattern of dots: each shows a share of them, together always all (LAND.fade, render/land.js).
//  A border is crossed 20 m later than it was crossed back, so nothing flickers.
//  BIG_BAKED[name] (big-baked.js, made by tools/far-bake/shapes.sh): what the game wants to know about an island nobody has built yet, on a grid of 8 m:
//    how far the coast is, how high the land stands; and its coastline, for the chart. So nothing has to be worked out when it appears.
// =====================================================================
const LEVEL = { near: 90, next: 50, far: 430, back: 20, build: 210, drop: 265, T: 0.5, f: null };
const BIG_Q = {};
function bigQuick(name) {
  if (BIG_Q[name]) return BIG_Q[name];
  const K = typeof BIG_BAKED !== 'undefined' && BIG_BAKED[name],
    S = BIG[name];
  if (!K) return null;
  const un = b => { const s = atob(b), U = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) U[i] = s.charCodeAt(i); return U; },
    D = new Int8Array(un(K.d).buffer), Y = un(K.y), { x0, z0, w, h, H } = K,
    at = (T, x, z) => {
      const fx = clamp((x - x0) / H, 0, w - 1.001), fz = clamp((z - z0) / H, 0, h - 1.001), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * w + i;
      return (T[k] * (1 - a) + T[k + 1] * a) * (1 - b) + (T[k + w] * (1 - a) + T[k + w + 1] * a) * b;
    },
    O16 = new Int16Array(un(K.o).buffer), O = [];
  for (let i = 0; i < O16.length; i += 2) O.push([O16[i] / 10, O16[i + 1] / 10]);
  return (BIG_Q[name] = {
    S, K, O, parts: K.parts,
    // metres inland (+) or out at sea (-)
    d: (x, z) => {
      const ex = Math.max(x0 - x, x - x0 - (w - 1) * H, 0), ez = Math.max(z0 - z, z - z0 - (h - 1) * H, 0);
      return at(D, x, z) - Math.hypot(ex, ez);
    },
    y: (x, z) => at(Y, x, z) / 4,
    // whose land, or whose shore
    at: (x, z) => {
      let b = 0, m = 1e18;
      for (let k = 0; k < S.parts.length; k++) { const p = S.parts[k].at, q = (x - p[0]) ** 2 + (z - p[1]) ** 2; if (q < m) m = q, (b = k); }
      return b;
    }
  });
}
const bigGap = (e, x, z) => { const Q = bigQuick(e.o.big); return Q ? -Q.d(x - Q.S.x, z - Q.S.z) : Math.hypot(e.o.x - x, e.o.z - z) - e.o.r; };
// the ground of a part before it is built
function bigGround(o) {
  const Q = bigQuick(o.big);
  if (!Q) return () => -99;
  const ox = o.x - Q.S.x, oz = o.z - Q.S.z, i = o.form.i;
  return (x, z) => {
    x += ox;
    z += oz;
    const d = Q.d(x, z);
    if (d < -5 || Q.at(x, z) !== i) return -99;
    return d > 0 ? Math.max(0.5, Q.y(x, z)) : -1;
  };
}
// how much of the wind it takes away at a place: what stands to windward, how high, and how near. A cliff of 25 m gives shelter for 250 m, a beach none
function bigLee(name, x, z, ux, uz) {
  const Q = bigQuick(name);
  if (!Q) return 0;
  x -= Q.S.x;
  z -= Q.S.z;
  const d0 = -Q.d(x, z);
  if (d0 > 420) return 0;
  let k = 0;
  for (let s = 6; s < 420; s += 14 + s * 0.06) {
    const X = x - ux * s, Z = z - uz * s, d = Q.d(X, Z);
    if (d < 0) { if (-d > 40) s += -d * 0.6; continue; }
    const h = Q.y(X, Z);
    k = Math.max(k, smooth(12, 3.5, s / Math.max(h, 0.1)) * smooth(3, 16, h));
  }
  return k;
}
// ---------- which level ----------
// how far a point is from the land of one part
function partFar(e, x, z) {
  const L = e.edge || (e.edge = e.o.edge);
  let m = 1e9;
  for (let i = 0; i < L.length; i += 2) m = Math.min(m, (L[i] + e.o.x - x) ** 2 + (L[i + 1] + e.o.z - z) ** 2);
  return Math.sqrt(m);
}
function partFace(e, k) {
  return k === 2 ? e.lab && e.lab.root : k === 1 ? e.g.userData.mid : e.g.userData.far;
}
const LAND_KIND = m => (m === LAND.near(false) ? 'near' : m === LAND.near(true) ? 'rock' : m === LAND.big() ? 'big' : null);
function fadeOn(g, on) {
  if (!g) return;
  g.traverse(m => {
    const k = m.isMesh && LAND_KIND(m.material);
    if (k) { m.userData.fadeM = m.material; m.material = LAND.fade(k, on); }
  });
}
function fadeOff(g) {
  if (g) g.traverse(m => { if (m.userData.fadeM) { m.material = m.userData.fadeM; delete m.userData.fadeM; } });
}
function fadeEnd() {
  const F = LEVEL.f;
  if (!F) return;
  LEVEL.f = null;
  fadeOff(F.a);
  fadeOff(F.b);
  if (F.a) F.a.visible = false;
  if (F.b) F.b.visible = true;
}
// every frame (core/main-loop.js)
function levelFade(dt) {
  const F = LEVEL.f;
  if (!F) return;
  F.t += dt / LEVEL.T;
  if (F.t >= 1) return fadeEnd();
  LAND.uIn.value = F.t;
  LAND.uOut.value = -Math.max(F.t, 1e-4);
}
// a few times a second (labTick)
function partTick(e, px, pz) {
  const raw = partFar(e, px, pz), d = raw * e.zk, L = LEVEL, U = e.g.userData, built = e.lab && !e.lab.fail && e.lab.root;
  e.gap = d;
  e.raw = raw;
  if (!U.mid) return;
  if (!U.edged && d < 300 && Math.abs(time - (partTick.at || -9)) > 0.15) (U.edged = true), (partTick.at = time), farEdges(U.mid); // (one part at a time)
  if (built && d < L.drop) upStart(e);
  let k = e.lvl === undefined ? -1 : e.lvl, to;
  const first = !ISL.some(q => q !== e && q.o.big && q.gap < d - 1),
    nb = (first ? L.near : BIG[e.o.big].next || L.next) + (k === 2 ? L.back : 0), fb = L.far + (k >= 1 ? L.back : 0);
  to = built && d < nb && (e.lab.up === 0 || d / e.zk < 40) ? 2 : (d < fb && (e.zk === 1 || raw < fb || !ISL.some(q => q.o.big === e.o.big && q.raw < raw - 150))) ? 1 : 0; // (through the glass not the far side of the island: one would look at the backs of its rocks, and those were never made)
  if (to === k) return;
  if (L.f) { if (k >= 0) return; fadeEnd(); } // (one at a time)
  const a = k < 0 ? null : partFace(e, k), b = partFace(e, to);
  for (const c of e.g.children) if (c !== a) c.visible = c === b;
  e.lvl = to;
  if (built) e.lab.lodFar = to !== 2;
  if (!a || !a.visible || labInit) { if (a) a.visible = false; b.visible = true; return; }
  L.f = { a, b, t: 0 };
  LAND.uIn.value = 0;
  LAND.uOut.value = -1e-4;
  fadeOn(a, 0);
  fadeOn(b, 1);
}
// its two far levels, in one group each (farBuild made the first)
function partFaces(e) {
  const mid = new THREE.Group(), U = e.g.userData, F = farBuild(e.o, FAR_SIG(e.o) + '|far');
  for (const c of e.g.children.slice()) mid.add(c);
  e.g.add(mid);
  U.mid = mid;
  U.far = F ? F.g : mid;
  if (F) { e.g.add(F.g); F.g.visible = false; }
}
