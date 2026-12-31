// =====================================================================
//  THE TIDE ROUND WALLAND (TRYOUT, stage 3 of docs/WALLAND-PLAN.md). Only there while Walland is (play/shapes-dev.js fetches this file with the island).
//  The water falls 2.2 m and rises again, seven minutes each way. Nothing says so: you see it (wet rock with a belt of weed, the flats that come up, boats on their side).
//    How it is done      the sea stays where it is, at 0: everything that floats, every wave and every splash of the game counts on that. The land comes up instead: all parts of
//                        the island, at every distance, by WTD.v metres (so near, middle and far cannot disagree about the waterline). High water is the island as it always was
//    WTD.v               how far the water has gone down now: 0 high, WTD.H low. landUp() gives it to groundH (world/world-meshes.js) and to the lines of a docked boat
//    the bottom          wtdBed(x, z): how high the bottom lies round the island (metres over high water, so -1 is a metre deep then). Beaches run on, a cliff has a foot of
//                        rock, the flats are a bank with a creek, gullies and pools. It is drawn (wtdMesh), it colours the water over it (the b of uWm, render/sea.js), and it
//                        holds a keel (wtdHold)
//    aground             on mud: she heels over, and after a breath she slides off to the nearest water. With eel fat on the keel (LND.s.fat) mud is water, dry or not.
//                        On sand and rock: the ordinary bump
//    the tide waits      for a race (as it stood at the start, on one of three heights: WTD.RACE), for a scene, and for him while he is in the cove (play/walland-cove.js)
//  Test: tests/walland-tide.js
// =====================================================================
const WTD = {
  S: BIG.Walland,
  H: 2.2, // from high water to low, metres
  P: 840, // from high water to high water, seconds
  t: 0, // where in that it is (0: high)
  v: 0,
  vis: 0, // (what is on the screen: it glides after v if somebody moved the clock)
  RACE: [0.1, 0.85, 2.1], // the heights a race may be sailed at: high, half, low
  hold: -1, // kept at this height for now (-1: it runs)
  g: new THREE.Group(),
  // water that never falls dry: x, z, radius (the berth in the village, the two landings of the cape, the hut's)
  DEEP: [[548, 126, 11], [561.9, -19, 11], [319.6, 227.6, 9]],
  T: { x0: -704, z0: -328, h: 4, w: 353, d: 173 } // the grid of the bottom
};
WTD.g.visible = false;
scene.add(WTD.g);
const wtdAt = t => WTD.H * (0.5 - 0.5 * Math.cos((t / WTD.P) * TAU));
const wtdFalling = () => WTD.t % WTD.P < WTD.P / 2;
// set the water: how far down (0 to 1), and which way it goes from there
function wtdSet(k, falling) {
  const u = Math.acos(1 - 2 * clamp(k, 0, 1)) / TAU;
  WTD.t = WTD.P * (falling === false ? 1 - u : u);
  WTD.v = wtdAt(WTD.t);
  WTD.vis = WTD.v;
}
landUp = e => (!e || e.o.big === 'Walland' ? WTD.vis : 0);
// ---------- the bottom ----------
const wtdFlat = (x, z) => {
  // how far a spot belongs to the flats (0 to 1), and how high the mud lies there
  const [cx, rx, z0, rz] = WRC.SHOAL, u = Math.abs(x - cx) / (rx + 6);
  if (u >= 1 || z > z0 + rz + 20 || z < 138) return null;
  const edge = z0 + rz * Math.sqrt(1 - u * u) + 7 * Math.sin(x * 0.07) + 5 * Math.sin(x * 0.19 + 1) - z;
  if (edge <= -6) return null;
  const sd = 77, c = wrcCreek(x, z), n1 = fbm(x * 0.017, z * 0.017 + 4, sd), n2 = fbm(x * 0.05 + 2, z * 0.05, sd + 1), n3 = fbm(x * 0.021 + 7, z * 0.026, sd + 2), pool = fbm(x * 0.036 + 11, z * 0.036, sd + 3);
  let h = -1.18 + 0.6 * n1 + 0.4 * n2;
  h -= 1.15 * smooth(0.055, 0.012, Math.abs(n3)) * smooth(60, 14, c); // (gullies that run to the creek)
  h -= 1.7 * smooth(0.16, 0.26, pool); // (and pools)
  const k = smooth(-6, 17, edge) * smooth(1, 0.86, u) * smooth(9, 21, c);
  return { k: smooth(0.02, 0.3, k), h: Math.min(-0.72, lerp(-4.2, h, Math.pow(k, 0.7))) };
};
function* wtdMake() {
  const { x0, z0, h, w, d } = WTD.T, C = (yield* bigMake('Walland')).C, B2 = BIG_AT.Walland, n = w * d, N = C.O.length, Y = new Float32Array(n).fill(-9), M = new Float32Array(n), R = new Float32Array(n), near = shapeNear(C.O, C.NR), s0 = WTD.S.seed;
  let t0 = performance.now();
  // the coast's own beach, as the generator makes it (sbW, sbR and sbY in islands/lab-islands.js: change it there, change it here)
  const wide = new Float32Array(N), soft = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const [x, z] = C.O[i];
    wide[i] = B2.wide(x, z) * clamp(0.98 + 1.7 * fbm(x * 0.013, z * 0.013 + 6, s0 + 420) + 0.5 * fbm(x * 0.055 + 2, z * 0.055, s0 + 421), 0.42, 1.24);
    soft[i] = B2.soft(x, z);
    if ((i & 31) === 0 && performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
  }
  for (let j = 0; j < d; j++)
    for (let i = 0; i < w; i++) {
      if ((i & 7) === 0 && performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
      const k = j * w + i, x = x0 + i * h, z = z0 + j * h, q = B2.d(x, z);
      if (q > 14 || q < -64) { const F = q < 0 && wtdFlat(x, z); if (F) (Y[k] = F.h), (M[k] = F.k); continue; }
      const [s1, a] = near(x, z), s = -s1, c = Math.round((a / TAU) * N) % N, S = soft[c], W = wide[c], out = 1 + W * S, n2 = fbm(x * 0.045, z * 0.045 + 3, s0 + 91), n3 = fbm(x * 0.12 + 5, z * 0.12, s0 + 92);
      const a0 = S > 0.9 ? -2.6 : -0.8,
        beach = s < out ? lerp(0.25 + 1.6 * S, -1.3, Math.pow(clamp((s - a0) / (out - a0), 0, 1), 0.8)) - 0.16 : -1.46 - ((s - out) * 1.5) / (0.7 * W + 8) + 0.3 * n2,
        // (at the foot of a cliff: a ledge the sea has cut, in some places broad, in others hardly there)
        cl = -0.75 - 0.5 * n3 - s * lerp(0.62, 0.24, smooth(-0.12, 0.2, n2));
      let y = lerp(cl, beach, smooth(0.15, 0.75, S));
      if (s < -3) y = Math.min(y, 0.3);
      R[k] = 1 - smooth(0.15, 0.75, S);
      const F = wtdFlat(x, z);
      if (F && s > 0) { y = Math.max(y, F.h); M[k] = Math.max(F.k, smooth(1.2, 1.9, -y) * F.k); if (F.h >= y - 0.01) R[k] = 0; }
      Y[k] = y;
    }
  // the water that stays
  for (const [x, z, r, r2] of [...WTD.DEEP, ...(WTD.S.deep || [])])
    for (let j = Math.floor((z - r - 9 - z0) / h); j <= (z + r + 9 - z0) / h; j++)
      for (let i = Math.floor((x - r - 9 - x0) / h); i <= (x + r + 9 - x0) / h; i++) {
        const k = j * w + i, e = Math.hypot(x0 + i * h - x, z0 + j * h - z);
        Y[k] = Math.min(Y[k], lerp(-3.9, Y[k] < -8 ? -3.9 : Y[k], smooth(r, r + (r2 || 6), e)));
      }
  // (and the creek runs out through the beach at both its ends)
  for (let j = 0; j < d; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i, x = x0 + i * h, z = z0 + j * h;
      if (Y[k] < -4 || x < 190 || x > 510 || z < 130 || z > 260) continue;
      const c = wrcCreek(x, z);
      if (c < 18) Y[k] = Math.min(Y[k], lerp(-4.1, Y[k], smooth(8, 18, c)));
    }
  WTD.Y = Y;
  WTD.M = M;
  WTD.R = R;
  WRB.painted = null;
  yield* wtdMesh(B2);
  yield* wtdMesh(B2, true);
}
const wtdRead = (A, x, z, no) => {
  const { x0, z0, h, w, d } = WTD.T, fx = (x - x0) / h, fz = (z - z0) / h;
  if (!A || !(fx > 0) || !(fz > 0) || fx >= w - 1.001 || fz >= d - 1.001) return no;
  const i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * w + i;
  return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + w] * (1 - a) + A[k + w + 1] * a) * b;
};
// how high the bottom lies (metres over high water), and whether it is mud
const wtdBed = (x, z) => wtdRead(WTD.Y, x, z, -9);
const wtdMud = (x, z) => wtdRead(WTD.M, x, z, 0);
// how firmly the mud holds a keel, with the water v down (0 not at all, 1: as good as dry)
const wtdHold = (x, z, v) => { const m = wtdMud(x, z); return m < 0.03 ? 0 : smooth(0.03, 0.4, m) * smooth(0.75, 0.3, -(wtdBed(x, z) + (v === undefined ? WTD.v : v))); };
{
  const _g = groundH;
  groundH = function (x, z) {
    const y = _g(x, z), S = WTD.S;
    if (!WTD.on || Math.abs(x - S.x) > 700 || Math.abs(z - S.z) > 340) return y;
    const X = x - S.x, Z = z - S.z, b = wtdBed(X, Z);
    if (b < -8) return y;
    const h = b + WTD.vis;
    return Math.max(y, wtdMud(X, Z) > 0.03 ? Math.min(h, -0.9) : h); // (mud holds her in its own way: wtdKeel)
  };
  // nothing swims through mud: what floats lies on it
  const _s = seaY;
  seaY = function (x, z) {
    const y = _s(x, z), S = WTD.S;
    if (!WTD.on || WTD.vis < 0.5 || Math.abs(x - S.x - 365) > 140 || Math.abs(z - S.z - 230) > 100) return y;
    return Math.max(y, wtdBed(x - S.x, z - S.z) + WTD.vis + 0.34);
  };
}
// ---------- what you see of the bottom: flat facets of sand, mud and rock, wet where the water has just been ----------
WTD.mat = () => {
  if (WTD.m) return WTD.m;
  const m = landMake(false, false);
  Object.assign(m.uniforms, { uFogW: SU.uFogC, uSkW: SU.uSkT, uWv: { value: WAVE_TEX }, uSuW: SU.uSun, uScW: SU.uSunC, uSaW: SU.uSunA });
  m.fragmentShader = m.fragmentShader
    .replace('void main() {', 'uniform vec3 uFogW, uSkW, uSuW, uScW; uniform float uSaW; uniform sampler2D uWv;\nvoid main() {')
    // (wet ground holds the sky: a film of water in the hollows, a glint towards the sun, dark ripples between)
    .replace('gl_FragColor=vec4(outgoingLight,1.0);', `{ float hb=vPolyW.y+max(vTi,0.0); vec3 V=normalize(cameraPosition-(vPolyW+uOrg)); float r1=texture2D(uWv,vPolyW.xz*0.052).b, r2=texture2D(uWv,vPolyW.zx*vec2(0.19,0.11)+0.3).b, r3=texture2D(uWv,vPolyW.xz*0.0117+0.6).b;
    float r4=texture2D(uWv,vPolyW.zx*vec2(0.41,0.23)+0.1).b, nk=smoothstep(95.0,20.0,vFogDepth), wet=smoothstep(1.7,0.1,hb), flat1=smoothstep(0.80,0.95,vN.y), pf=r1+0.40*(r3-0.42)+0.10*(r2-0.4)+0.10*wet, film=smoothstep(0.600,0.620,pf)*flat1*smoothstep(0.02,0.35,wet), fr=pow(1.0-clamp(V.y,0.0,1.0),3.0);
    float g=dot(outgoingLight,vec3(0.3,0.59,0.11)); outgoingLight=mix(outgoingLight,vec3(g)*vec3(1.03,1.0,0.93),0.30*flat1);
    // (the ripples the ebb leaves, casts and shells; a dark rim round every puddle)
    outgoingLight*=1.0+nk*(0.20*smoothstep(0.40,0.52,r2)-0.20*smoothstep(0.34,0.26,r2)-0.16*smoothstep(0.33,0.27,r4)+0.12*smoothstep(0.62,0.66,r4)); outgoingLight*=1.0-0.20*smoothstep(0.53,0.595,pf)*flat1*wet-0.10*wet;
    vec3 sk=mix(uFogW,uSkW,0.60-0.40*fr); outgoingLight=mix(outgoingLight,mix(outgoingLight*0.75,sk,0.40+0.42*fr)*(0.94+0.12*step(0.42,r4)),film*0.95); outgoingLight=mix(outgoingLight,sk,wet*flat1*fr*0.20);
    vec3 sn=normalize(vec3((r2-0.4)*0.10,1.0,(r4-0.4)*0.10)); float sp=dot(reflect(-V,sn),uSuW); outgoingLight+=uScW*uSaW*(0.22*smoothstep(0.970,0.995,sp)*film+0.06*smoothstep(0.90,0.99,sp)*wet*flat1); }
  gl_FragColor=vec4(outgoingLight,1.0);`)
    .replace('uniform vec3 uFogW,', 'uniform vec3 uOrg, uFogW,');
  m.uniforms.uOrg = { value: new THREE.Vector3(WTD.S.x, 0, WTD.S.z) };
  return (WTD.m = m);
};
function* wtdMesh(B2, fine) {
  // (fine: the mud once more in facets half as wide, for close by)
  const Y = WTD.Y, q0 = WTD.T, n = fine ? 2 : 1, { x0, z0 } = q0, h = q0.h / n, w = (q0.w - 1) * n + 1, d = (q0.d - 1) * n + 1, CELL = 12 * n, WIDE = 2 * CELL, isFlat = (I, J, C) => Math.abs(x0 + (I + C / 2) * h - WRC.SHOAL[0]) < WRC.SHOAL[1] + C * h * 0.5 + 4 && z0 + (J + C) * h > 150 && z0 + J * h < 325, yAt = fine ? k => wtdBed(x0 + (k % w) * h, z0 + ((k / w) | 0) * h) : k => Y[k], die = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); }, col = c => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    SAND = col('#cdb98c'), WET = col('#a8946c'), MUD = [col('#85806f'), col('#948d78'), col('#716f62')], ROCK = [col('#4d5254'), col('#5f625f'), col('#454c4a')], WEED = [col('#4f5f2e'), col('#5f6a34'), col('#3d5230')];
  let t0 = performance.now();
  // (each corner a little off its place, so that no row of them shows)
  const at = (i, j) => {
    const k = j * w + i, x = x0 + (i + 0.62 * (die(i, j, 1) - 0.5)) * h, z = z0 + (j + 0.62 * (die(i, j, 2) - 0.5)) * h;
    return [x, yAt(k) < -8 ? -4.4 : wtdBed(x, z) + (die(i, j, 3) - 0.5) * (fine ? 0.2 : 0.12), z];
  };
  // (tiles of 48 m on the flats, where the fine ones take their place close by; of 96 m along the rest of the coast)
  const TL = [];
  for (let J = 0; J < d - 1; J += WIDE)
    for (let I = 0; I < w - 1; I += WIDE)
      if (!isFlat(I, J, WIDE)) fine || TL.push([I, J, WIDE]);
      else for (const [a, b] of [[0, 0], [CELL, 0], [0, CELL], [CELL, CELL]]) if (I + a < w - 1 && J + b < d - 1 && (!fine || isFlat(I + a, J + b, CELL))) TL.push([I + a, J + b, CELL]);
  for (const [I, J, C] of TL) {
    let top = -9;
    const P = [], Cc = [], Nn = [];
    for (let j = J; j < Math.min(d - 1, J + C); j++)
      for (let i = I; i < Math.min(w - 1, I + C); i++) {
        if ((i & 7) === 0 && performance.now() - t0 > 2) { yield 0; t0 = performance.now(); }
        const k = j * w + i;
        if (Math.max(yAt(k), yAt(k + 1), yAt(k + w), yAt(k + w + 1)) < -2.75) continue;
        const gx = x0 + (i + 0.5) * h, gz = z0 + (j + 0.5) * h;
        if (B2.d(gx, gz) > 7) continue; // (under the land itself)
        const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], T = (i + j) & 1 ? [[0, 2, 1], [1, 2, 3]] : [[0, 2, 3], [0, 3, 1]];
        T.forEach((t, m) => {
          const [a, b, c] = t.map(v => q[v]), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          const l = Math.hypot(nx, ny, nz) || 1, y = (a[1] + b[1] + c[1]) / 3;
          if (y < -2.85) return;
          const x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3;
          if (B2.d(x, z) < -0.5) top = Math.max(top, a[1], b[1], c[1]);
          const r = wtdRead(WTD.R, x, z, 0), mu = wtdMud(x, z), n1 = fbm(x * 0.06, z * 0.06, 501), e = die(i, j, 4 + m);
          // (sand that gets darker and greyer the lower it lies, mud with a green bloom on its backs, rock under weed)
          let C1 = mix(SAND, WET, smooth(-0.5, -1.7, y + 0.5 * n1));
          const G1 = mix(MUD[clamp(Math.floor(1.5 + 5 * n1 + (e - 0.5)), 0, 2)], WEED[1], 0.42 * smooth(0.02, 0.2, n1) * smooth(-1.5, -1, y)), G2 = mix(ROCK[(e * 3) | 0], WEED[(e * 7) % 3 | 0], 0.75 * smooth(-0.12, 0.08, n1 + 0.25 * (e - 0.5)));
          C1 = mix(mix(C1, G1, smooth(0.15, 0.6, mu)), G2, smooth(0.3, 0.7, r));
          const f = 1.0 + (fine ? 0.07 : 0.11) * (die(i, j, 7 + m) - 0.5);
          for (const p of [a, b, c]) P.push(p[0], p[1], p[2]), Cc.push(C1[0] * f, C1[1] * f, C1[2] * f), Nn.push(nx / l, ny / l, nz / l);
        });
      }
    if (!P.length) continue;
    const g = new THREE.BufferGeometry(), n = P.length / 3, sh = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) sh[i * 4 + 3] = 1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3));
    g.setAttribute('aSh', new THREE.BufferAttribute(sh, 4));
    g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, WTD.mat());
    m.userData.top = top;
    m.castShadow = false;
    m.receiveShadow = false;
    WTD.g.add(m);
    m.userData.at = [x0 + (I + C / 2) * h, z0 + (J + C / 2) * h];
    m.userData.far = C === CELL ? 760 : 380; // (from where on nobody can make it out)
    if (fine) { const o = WTD.tiles.find(q => q.userData.at[0] === m.userData.at[0] && q.userData.at[1] === m.userData.at[1]); if (o) (o.userData.fine = m), (m.visible = false); }
    else (WTD.tiles = WTD.tiles || []).push(m);
    yield 0;
  }
}
// ---------- aground on the mud ----------
const WKL = { k: 0, t: 0, go: null, side: 1 };
// the nearest water she floats in from here
function wtdWater(x, z) {
  let b = null;
  for (let r = 6; r < 130 && (!b || r * 0.5 < b.s); r += 5)
    for (let q = 0; q < 24; q++) {
      const a = B.h + Math.PI + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 0.262, X = x - Math.sin(a) * r, Z = z - Math.cos(a) * r, s = r * (wrcCreek(X, Z) < 10 ? 0.5 : 1); // (rather into the creek: from there she can go on)
      if ((!b || s < b.s) && wtdBed(X, Z) + WTD.v < -1.15 && wtdBed(X - Math.sin(a) * 7, Z - Math.cos(a) * 7) + WTD.v < -1.1 && groundH(X + WTD.S.x, Z + WTD.S.z) < -1) b = { x: X, z: Z, s };
    }
  return b;
}
function wtdKeel(dt, fat) {
  const S = WTD.S, x = B.x - S.x, z = B.z - S.z, K = WKL, hold = wtdHold(x, z), h = wtdMud(x, z) > 0.1 ? wtdBed(x, z) + WTD.v : -9, dry = smooth(-0.35, 0.05, h);
  WRC.mud = hold;
  // (she lies over on whichever side she was heeling to)
  const over = dry * (B.speed < 2 ? 1 : 0.25);
  if (over < 0.05 && K.k < 0.02) K.side = B.heel < 0 ? -1 : 1;
  K.k += (over - K.k) * Math.min(1, dt * 1.6);
  if (K.k > 0.01) B.heel += (0.3 * K.side * K.k - B.heel * K.k) * Math.min(1, dt * 7);
  // (on a beach or a ledge that slopes this gently nothing pushes her back, she would lie with her nose in it: the swell takes her off, and her bow comes round)
  if (!B.anchor && LND.st === 'sail' && !DOCK.on && !DOCK.out && !HBR.e) {
    const fx = -Math.sin(B.h), fz = -Math.cos(B.h);
    let q = null;
    for (const s of [2.4, 0, -2.4]) { const X = x + fx * s, Z = z + fz * s, g = wtdMud(X, Z) > 0.03 ? -9 : wtdBed(X, Z) + WTD.v; if (g > -1.02 && (!q || g > q.g)) q = { X, Z, g }; }
    if (q) {
      const gx = wtdBed(q.X - 3, q.Z) - wtdBed(q.X + 3, q.Z), gz = wtdBed(q.X, q.Z - 3) - wtdBed(q.X, q.Z + 3), l = Math.hypot(gx, gz);
      if (l > 0.02) {
        const k = 1.2 + 2.6 * smooth(-1.02, -0.7, q.g), turn = wrapA(Math.atan2(-gx, -gz) - B.h);
        if (pushBoat((gx / l) * k * dt, (gz / l) * k * dt) === false) (B.x += (gx / l) * k * dt), (B.z += (gz / l) * k * dt);
        if (Math.abs(turn) > 1.2) B.h += Math.sign(turn) * 0.55 * dt;
      }
    }
  }
  if (B.anchor || fat || (typeof LND !== 'undefined' && LND.st !== 'sail')) { K.t = 0; K.go = null; return; }
  if (K.go) {
    // off again: she slides down to the water, and her bow goes with her
    const dx = K.go.x - x, dz = K.go.z - z, d = Math.hypot(dx, dz) || 1, v = clamp(K.go.d / 3.2, 4, 14);
    K.go.t += dt;
    if ((h < -0.95 && d < K.go.d * 0.6) || d < 2 || K.go.t > 9) {
      B.speed = Math.max(B.speed, 3.5);
      K.go = null;
      K.t = -2.5;
      splash(B.x, B.z, 0.9);
      return;
    }
    B.x += (dx / d) * v * dt;
    B.z += (dz / d) * v * dt;
    B.h += clamp(wrapA(Math.atan2(-dx, -dz) - B.h), -1, 1) * 2.6 * dt;
    B.speed = Math.min(B.speed, 2);
    if (Math.random() < dt * 26) splash(B.x + (Math.random() - 0.5) * 3, B.z + (Math.random() - 0.5) * 3, 0.3 + 0.4 * Math.random());
    return;
  }
  if (hold < 0.03) { K.t = Math.min(0, K.t + dt); K.bump = 0; return; }
  // thin water over mud: slow, with a keel that writes in it
  B.speed += (Math.min(B.speed, 11 * (1 - WRC.K.mud)) - B.speed) * Math.min(1, dt * 1.6 * hold);
  if (Math.random() < dt * 7 * hold) splash(B.x + (Math.random() - 0.5) * 2.4, B.z + (Math.random() - 0.5) * 2.4, 0.16);
  if ((WRC.mudT = (WRC.mudT || 0) - dt) < 0) (WRC.mudT = 0.9), thud(0.16 * hold), buzz(14);
  if (dry > 0.3) {
    B.speed *= Math.exp(-dt * 2.6 * dry);
    if (!K.bump && B.speed > 1) (K.bump = 1), thud(0.4), buzz(40);
  }
  // no way on her any more: a breath, and off
  if (B.speed < 1.3 || dry > 0.8) K.t += dt;
  if (K.t > (wrcBusy() ? 0.7 : 1.7)) {
    const w = wtdWater(x, z);
    K.t = 0;
    if (w) (K.go = Object.assign(w, { t: 0, d: Math.hypot(w.x - x, w.z - z) })), whoosh(0.2, true);
  }
}
// ---------- every frame ----------
const wtdHere = () => ISL.some(e => e.o.big === 'Walland');
function wtdLift(v) {
  const o = POLYU.uTi.value;
  o.set(WTD.S.x, WTD.S.z, WTD.on ? 1 : 0, v);
  for (const e of ISL) if (e.o.big === 'Walland') e.g.position.y = v;
  for (const e of ROCKS) if (Math.abs(e.o.x - WTD.S.x) < 700 && Math.abs(e.o.z - WTD.S.z) < 400) e.g.position.y = v;
  WTD.g.position.set(WTD.S.x, v, WTD.S.z);
  if (typeof LND !== 'undefined') LND.g.position.y = v;
  if (WRB.withy) WRB.withy.position.y = v;
  SU.uWmK.value.z = v;
}
WTD.keep = []; // (whoever wants the water to stay for now: () => how far down it must at least be, or null)
function wtdTick(dt) {
  if (!wtdHere()) {
    if (WTD.on) (WTD.on = false), (WTD.g.visible = false), (WTD.vis = 0), wtdLift(0), (WKL.go = null);
    return;
  }
  WTD.on = true;
  if (!WTD.Y || !WTD.done) {
    if (!WTD.it) WTD.it = wtdMake();
    const t0 = performance.now();
    while (performance.now() - t0 < 2.5 && !WTD.done) if (WTD.it.next().done) { WTD.done = true; break; }
  }
  // it runs, unless somebody holds it
  const race = typeof wrcBusy === 'function' && wrcBusy();
  let stop = CUT.on, least = null;
  for (const f of WTD.keep) { const q = f(); if (q !== null) least = Math.max(least || 0, q); }
  if (race) {
    if (WTD.hold < 0) WTD.hold = wtdRace();
    WTD.v += clamp(WTD.hold - WTD.v, -0.12 * dt, 0.12 * dt);
    if (Math.abs(WTD.hold - WTD.v) < 0.005) WTD.v = WTD.hold;
    WTD.t = WTD.P * (wtdFalling() ? 1 : -1) * (Math.acos(1 - (2 * WTD.v) / WTD.H) / TAU) + (wtdFalling() ? 0 : WTD.P);
  } else {
    WTD.hold = -1;
    if (!stop) {
      const t = (WTD.t + dt) % WTD.P, v = wtdAt(t);
      if (least === null || v >= least || v >= WTD.v) (WTD.t = t), (WTD.v = v);
    }
  }
  WTD.vis = Math.abs(WTD.v - WTD.vis) > 0.4 ? WTD.v : WTD.vis + (WTD.v - WTD.vis) * Math.min(1, dt * 3);
  wtdLift(WTD.vis);
  const X = B.x - WTD.S.x, Z = B.z - WTD.S.z;
  WTD.g.visible = !!WTD.tiles && Math.hypot(Math.max(0, Math.abs(X) - 600), Math.max(0, Math.abs(Z) - 230)) < 700;
  if (WTD.g.visible) for (const m of WTD.tiles) {
    const u = m.userData, on = u.top + WTD.vis > -0.35 && Math.hypot(u.at[0] - X, u.at[1] - Z) < u.far && !(Math.abs(X) < 520 && (Z < -90 ? u.at[1] > 20 : Z > 90 && u.at[1] < -20)), // (nor across the whole island)
      near = !!u.fine && Math.hypot(u.at[0] - X, u.at[1] - Z) < 85;
    m.visible = on && !near;
    if (u.fine) u.fine.visible = on && near;
  }
  if (WTD.Y) wtdKeel(dt, typeof LND !== 'undefined' && LND.s.fat > 0 && !race);
}
// the height a race is sailed at: the one its ways were worked out for (the nearest of the three: 0 high, 1 half, 2 low)
const wtdClass = () => WTD.RACE.reduce((b, q, i) => (Math.abs(q - WTD.v) < Math.abs(WTD.RACE[b] - WTD.v) ? i : b), 0);
const wtdRace = () => WTD.RACE[WRC.F ? WRC.F.c : wtdClass()];
// (for whoever cannot do without the bottom: the ways of the race)
function* wtdReady() {
  if (!WTD.it) WTD.it = wtdMake();
  while (!WTD.done) { if (WTD.it.next().done) WTD.done = true; yield 0; }
}
SEA_TICKS.push(wtdTick);
