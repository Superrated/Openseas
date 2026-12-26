// =====================================================================
//  THE CAST: the people of the story, in the captain's style (boat/captain.js): big flat facets, block eyes, thick clothes.
//  castFigure(id) gives a group that stands on y = 0 and faces +z; group.userData.H is the figure itself.
//    pip, pipsea, pipgrown, mother, vane, witch · bertel, maud, ottilie, fergus, yiannis, nell, sigrun · mapmaker
//  Everybody is one skinned mesh on the captain's bones, plus a tail of hair and a hem that swing.
//  castAct(g, act) sets what they do: idle (their own habit), wave, talk, point, reach, joy, sad, helm, sit.
//  They move by themselves while they can be seen (castTick), each with the captain's live light and shadows.
//  To add somebody: a line in CAST_DEF (body, colours, parts) and, if they have a habit, a case in castHabit.
// =====================================================================
const CAST_DEF = {
  // hl leg length, tl body length, ws / wh shoulders and hips (1 = the captain), d depth, hs head size, k overall size, nk how deep the head sits
  pip: { hl: 0.235, tl: 0.225, ws: 0.78, wh: 0.82, d: 0.84, hs: 1.56, k: 0.9, nk: 0.03, skin: '#e8b48c', hair: '#6d4630' },
  pipgrown: { hl: 0.27, tl: 0.29, ws: 0.86, wh: 0.9, d: 0.92, hs: 1.45, k: 1.15, nk: 0.025, skin: '#e3ad86', hair: '#6d4630' },
  mother: { hl: 0.27, tl: 0.29, ws: 0.84, wh: 0.92, d: 0.92, hs: 1.45, k: 1.15, nk: 0.03, skin: '#e6b792', hair: '#54402f' },
  vane: { hl: 0.31, tl: 0.31, ws: 0.82, wh: 0.92, d: 0.92, hs: 1.42, k: 1.18, nk: 0.03, skin: '#e2b592', hair: '#b9b4ab' },
  witch: { hl: 0.42, tl: 0.38, ws: 0.96, wh: 1.1, d: 1.04, hs: 1.5, k: 1.45, nk: 0.05, skin: '#8fa39a', hair: '#2a2f33' },
  bertel: { hl: 0.2, tl: 0.31, ws: 1.1, wh: 1.2, d: 1.2, hs: 1.5, k: 1.18, nk: 0.06, skin: '#d99d7a', hair: '#d9d3c6' },
  maud: { hl: 0.2, tl: 0.28, ws: 1.0, wh: 1.14, d: 1.12, hs: 1.5, k: 1.1, nk: 0.045, skin: '#ddab86', hair: '#98928a' },
  ottilie: { hl: 0.28, tl: 0.29, ws: 0.86, wh: 0.88, d: 0.92, hs: 1.45, k: 1.17, nk: 0.03, skin: '#cf976f', hair: '#8f4c31' },
  fergus: { hl: 0.24, tl: 0.31, ws: 1.06, wh: 1.02, d: 1.06, hs: 1.48, k: 1.2, nk: 0.06, skin: '#dca280', hair: '#a5583a' },
  yiannis: { hl: 0.24, tl: 0.31, ws: 1.1, wh: 1.02, d: 1.06, hs: 1.46, k: 1.18, nk: 0.06, skin: '#a87150', hair: '#332c29' },
  nell: { hl: 0.19, tl: 0.27, ws: 0.98, wh: 1.06, d: 1.06, hs: 1.5, k: 1.02, nk: 0.04, skin: '#ddb594', hair: '#d8d3ca' },
  sigrun: { hl: 0.25, tl: 0.31, ws: 1.08, wh: 1.08, d: 1.1, hs: 1.45, k: 1.18, nk: 0.035, skin: '#e2b595', hair: '#c9a659' },
  mapmaker: { hl: 0.22, tl: 0.29, ws: 0.96, wh: 1, d: 1.02, hs: 1.5, k: 1.13, nk: 0.035, skin: '#cf9672', hair: '#cfcabf' }
};
// (as they were built before stage 6: three heads tall; ?oldmodels)
const CAST_OLD = {
  // hl leg length, tl body length, ws / wh shoulders and hips (1 = the captain), d depth, hs head size, k overall size, nk how deep the head sits
  pip: { hl: 0.31, tl: 0.3, ws: 0.84, wh: 0.86, d: 0.9, hs: 1.04, k: 0.86, nk: 0.03, skin: '#e8b48c', hair: '#6d4630' },
  pipgrown: { hl: 0.42, tl: 0.37, ws: 0.95, wh: 0.96, d: 0.96, hs: 1.0, k: 1.12, nk: 0.03, skin: '#e3ad86', hair: '#6d4630' },
  mother: { hl: 0.43, tl: 0.37, ws: 0.92, wh: 0.98, d: 0.95, hs: 1.0, k: 1.12, nk: 0.025, skin: '#e6b792', hair: '#54402f' },
  vane: { hl: 0.46, tl: 0.39, ws: 0.88, wh: 0.94, d: 0.94, hs: 1.0, k: 1.18, nk: 0.03, skin: '#e2b592', hair: '#b9b4ab' },
  witch: { hl: 0.62, tl: 0.5, ws: 1.0, wh: 1.12, d: 1.06, hs: 1.12, k: 1.5, nk: 0.03, skin: '#8fa39a', hair: '#2a2f33' },
  bertel: { hl: 0.34, tl: 0.38, ws: 1.16, wh: 1.22, d: 1.24, hs: 1.06, k: 1.16, nk: 0.045, skin: '#d99d7a', hair: '#d9d3c6' },
  maud: { hl: 0.34, tl: 0.36, ws: 1.06, wh: 1.16, d: 1.16, hs: 1.04, k: 1.06, nk: 0.04, skin: '#ddab86', hair: '#98928a' },
  ottilie: { hl: 0.44, tl: 0.38, ws: 0.92, wh: 0.92, d: 0.94, hs: 1.0, k: 1.16, nk: 0.03, skin: '#cf976f', hair: '#8f4c31' },
  fergus: { hl: 0.4, tl: 0.39, ws: 1.14, wh: 1.06, d: 1.1, hs: 1.04, k: 1.2, nk: 0.045, skin: '#dca280', hair: '#a5583a' },
  yiannis: { hl: 0.4, tl: 0.385, ws: 1.16, wh: 1.08, d: 1.1, hs: 1.02, k: 1.18, nk: 0.045, skin: '#a87150', hair: '#332c29' },
  nell: { hl: 0.3, tl: 0.33, ws: 1.02, wh: 1.08, d: 1.08, hs: 1.08, k: 0.98, nk: 0.04, skin: '#ddb594', hair: '#d8d3ca' },
  sigrun: { hl: 0.41, tl: 0.39, ws: 1.16, wh: 1.12, d: 1.14, hs: 1.02, k: 1.18, nk: 0.035, skin: '#e2b595', hair: '#c9a659' },
  mapmaker: { hl: 0.37, tl: 0.37, ws: 1.0, wh: 1.04, d: 1.04, hs: 1.04, k: 1.12, nk: 0.035, skin: '#cf9672', hair: '#cfcabf' }
};
// The people as they were made in Blender (tools/blender/models/cast.py): everybody on the same bones, and what moves by itself on them
// (brows, lids, mouths, a cat, a book) on a bone of its own: one drawing command each. What is below in castBuild is how they were before (?oldmodels)
const castShow = (o, on) => (o.isBone ? (on ? o.scale.x || o.scale.setScalar(1) : o.scale.setScalar(0)) : (o.visible = on));
function castBaked(H, id, bones, mat, Q, yy) {
  const b = BAKED['cast ' + id],
    g0 = b && bakedGeo('cast ' + id);
  if (!g0) return false;
  const joints = b.J.map(([name, par, at]) => {
    const j = new THREE.Bone();
    j.name = name;
    j.position.set(...at);
    j.userData.par = par;
    return j;
  });
  const m = new THREE.SkinnedMesh(undefined, mat);
  m.frustumCulled = false;
  m.userData.noPoly = true;
  m.add(H.body);
  joints.forEach(j => (j.userData.par === 'root' ? m : H[j.userData.par]).add(j));
  H.flip.add(m);
  H.g.updateMatrixWorld(true);
  // where each of those bones is while they stand straight: their corners lie round it
  const back = m.matrixWorld.clone().invert(),
    home = joints.map(j => new THREE.Vector3().setFromMatrixPosition(j.matrixWorld).applyMatrix4(back));
  let g = b.geo;
  if (!g) {
    g = b.geo = new THREE.BufferGeometry();
    const P = g0.attributes.position.array.slice(),
      C = g0.attributes.color.array.slice(),
      n = P.length / 3,
      S = Uint8Array.from(atob(b.s), c => c.charCodeAt(0)),
      I = new Uint16Array(Uint8Array.from(atob(b.d), c => c.charCodeAt(0)).buffer, b.v * 6, n),
      si = new Uint8Array(n * 4),
      sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const o = I[i] * 6,
        w = S[o + 3] + S[o + 4] + S[o + 5] || 1;
      for (let k = 0; k < 3; k++) (si[i * 4 + k] = S[o + k]), (sw[i * 4 + k] = S[o + 3 + k] / w);
      const h = home[S[o] - bones.length];
      if (h) (P[i * 3] += h.x), (P[i * 3 + 1] += h.y), (P[i * 3 + 2] += h.z);
    }
    // (their colours are weathered: nothing here is brighter than his coat)
    if (id !== 'pipsea')
      for (let i = 0; i < C.length; i += 3) {
        const l = C[i] * 0.3 + C[i + 1] * 0.59 + C[i + 2] * 0.11;
        for (let q = 0; q < 3; q++) C[i + q] = (l + (C[i + q] - l) * 0.94) * 0.99;
      }
    const Nn = g0.attributes.normal.array.slice();
    // (a face has no facets: what comes last, b.sm triangles, is smoothed over: light and colour)
    if (b.sm) {
      const at = {};
      for (let i = n - b.sm * 3; i < n; i++) {
        const a = (at[I[i]] = at[I[i]] || [0, 0, 0, 0, 0, 0, 0]);
        for (let k = 0; k < 3; k++) (a[k] += Nn[i * 3 + k]), (a[3 + k] += C[i * 3 + k]);
        a[6]++;
      }
      for (let i = n - b.sm * 3; i < n; i++) {
        const a = at[I[i]],
          l = Math.hypot(a[0], a[1], a[2]) || 1;
        for (let k = 0; k < 3; k++) (Nn[i * 3 + k] = a[k] / l), (C[i * 3 + k] = a[3 + k] / a[6]);
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    g.userData.keep = true; // (everybody who is this one shares it)
    delete BAKE.geo['cast ' + id];
  }
  m.geometry = g;
  const inv = bones.map(q => q.matrixWorld.clone().invert());
  home.forEach(h => inv.push(back.clone().premultiply(new THREE.Matrix4().makeTranslation(-h.x, -h.y, -h.z))));
  m.bind(new THREE.Skeleton(bones.concat(joints), inv), m.matrixWorld);
  H.mesh = m;
  H.tris = b.t;
  const J = n => joints.find(j => j.name === n),
    two = n => [J(n + 0), J(n + 1)].filter(Boolean);
  H.brows = two('brow');
  H.brows.forEach(q => (q.userData.y0 = q.position.y));
  H.lids = two('lid');
  H.mouth = J('mouth');
  H.smile = J('smile');
  H.open = J('open');
  [...H.lids, H.smile, H.open].forEach(q => q && castShow(q, false));
  if (J('catb')) H.cat = { body: J('catb'), head: J('cath'), tail: J('catt') };
  if (J('dogb')) H.dog = { body: J('dogb'), head: J('dogh'), tail: J('dogt') };
  if ((H.log = J('log'))) H.log.position.set(-0.225 * Q.ws, yy[1], -0.05);
  if ((H.chart = J('chart'))) H.chart.position.set(0, yy[2], -0.36), (H.chart.rotation.x = -0.75);
  if (id === 'bertel') castSmoke(H);
  if (id === 'witch') {
    castEyes(H);
    castFlame(H, [0, -0.31, -0.685]);
  }
  H.p = castPose();
  H.pose = {};
  return true;
}
const castPose = () => ({ act: 'idle', t: Math.random() * 20, blinkT: 2, blink: 0, smile: 0, talk: 0, lookY: 0, lookX: 0, look: null, wind: 0.4, worry: 0 });
// what shines or blows away is no part of the skin
function castSmoke(H) {
  H.smoke = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03, 0), new THREE.MeshBasicMaterial({ color: 0xe8e4da, transparent: true, opacity: 0.5, depthWrite: false }));
    m.userData = { ph: i / 3, noPoly: true };
    H.head.add(m);
    return m;
  });
}
function castEyes(H) {
  H.eyesGlow = [-1, 1].map(k => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.072, 0.012), new THREE.MeshBasicMaterial({ color: 0xa8ffc0, fog: false }));
    e.userData.noPoly = e.material.userData.noPoly = true;
    e.position.set(k * 0.06, 0.155, -0.128);
    H.head.add(e);
    return e;
  });
}
function castFlame(H, at) {
  H.flame = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshBasicMaterial({ color: 0xb8ffc8, fog: false }));
  H.flame.userData.noPoly = H.flame.material.userData.noPoly = true;
  H.flame.position.set(...at);
  H.hands[1].add(H.flame);
}
function castBuild(id) {
  const Q = (BAKE.off && CAST_OLD[id === 'pipsea' ? 'pip' : id]) || CAST_DEF[id],
    H = { g: new THREE.Group(), flip: new THREE.Group(), id, tris: 0, Q };
  H.light = CAPT.make(H, id === 'witch' ? 1.6 : 1.12, id === 'witch' ? 0.5 : 0.34);
  const mat = id === 'pipsea' ? castSeaMat(H.light) : H.light.mat();
  H.g.add(H.flip);
  H.g.scale.setScalar(Q.k);
  // ---- the build: every part is drawn for the captain's body, then moved to this one ----
  const Y = y => (y < 0.4 ? (y * Q.hl) / 0.4 : y < 0.775 ? Q.hl + ((y - 0.4) * Q.tl) / 0.375 : Q.hl + Q.tl + (y - 0.775)),
    WX = y => Q.wh + (Q.ws - Q.wh) * Math.max(0, Math.min(1, (y - 0.4) / 0.35)),
    hy = Y(0.81) - (Q.nk || 0),
    body = q => [q[0] * WX(q[1]), Y(q[1]), q[2] * Q.d],
    headW = q => [q[0] * Q.hs, hy + (q[1] - 0.81) * Q.hs, q[2] * Q.hs],
    J = { hip: 0.4, knee: 0.215, sh: 0.752, shX: 0.165, elbow: 0.57, neck: 0.775, head: 0.81 };
  // ---- bones ----
  const bones = [],
    bone = (par, at, pat) => {
      const b = new THREE.Bone();
      b.position.set(at[0] - (pat ? pat[0] : 0), at[1] - (pat ? pat[1] : 0), -(at[2] - (pat ? pat[2] : 0)));
      if (par) par.add(b);
      bones.push(b);
      return b;
    },
    O0 = [0, 0, 0],
    hipP = body([0, J.hip, 0]),
    neckP = body([0, J.neck, 0]),
    headP = [0, hy, 0];
  H.body = bone(null, O0);
  H.hips = bone(H.body, hipP);
  H.torso = bone(H.hips, hipP, hipP);
  H.neck = bone(H.torso, neckP, hipP);
  H.head = bone(H.neck, headP, neckP);
  H.head.scale.setScalar(Q.hs);
  H.hem = bone(H.hips, hipP, hipP);
  H.tail = [];
  const tailP = [[0, 1.0, -0.15], [0, 0.88, -0.17], [0, 0.74, -0.18]];
  tailP.forEach((p, i) => H.tail.push(bone(i ? H.tail[i - 1] : H.head, i ? p : [p[0], p[1] - 0.81, p[2]], i ? tailP[i - 1] : O0)));
  H.arms = [];
  H.elbows = [];
  H.hands = [];
  H.legs = [];
  H.knees = [];
  const handP = [];
  for (const k of [-1, 1]) {
    const a = body([k * J.shX, J.sh, 0]),
      e = body([k * (J.shX + 0.024), J.elbow, 0]),
      h = body([k * (J.shX + 0.042), 0.42, 0.004]),
      A = bone(H.torso, a, hipP),
      E = bone(A, e, a);
    H.arms.push(A);
    H.elbows.push(E);
    H.hands.push(bone(E, h, e));
    handP.push(h);
    const l = body([k * 0.086, J.hip, 0]),
      n = body([k * 0.094, J.knee, 0]);
    H.legs.push(bone(H.hips, l, hipP));
    H.knees.push(bone(H.legs[H.legs.length - 1], n, l));
  }
  H.hipY = hipP[1];
  if (castBaked(H, id, bones, mat, Q, [0, Y(0.56) - hipP[1], Y(0.55) - hipP[1]])) return H;
  const bi = b => bones.indexOf(b),
    seed = 11 + id.length * 97 + id.charCodeAt(0) * 13,
    kit = capKit(H, bi, mat, seed),
    { cl, mk, tris, loft, spike, plate, rect, meshOf, piece, rnd } = kit,
    M = mk(),
    sea = id === 'pipsea',
    sm = (a, b, v) => {
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    },
    each = f => [-1, 1].forEach((k, s) => f(k, s)),
    // Bd: something on the body; Hd: something on the head
    Bd = (T, col, W, o) => tris(M, T, col, W, Object.assign({ warp: body }, o)),
    Hd = (T, col, o) => tris(M, T, col, (o && o.W) || H.head, Object.assign({ warp: headW }, o)),
    inside = T => T.map(t => [t[0], t[2], t[1]]);
  // ---- weights ----
  const wT = (x, y) => {
      const h = 0.75 * sm(0.49, 0.41, y);
      return [[H.torso, 1 - h], [H.hips, h]];
    },
    wLeg = s => (x, y) => {
      const k = sm(J.knee + 0.035, J.knee - 0.03, y),
        h = 0.5 * sm(J.hip - 0.05, J.hip + 0.02, y);
      return [[H.legs[s], 1 - k - h], [H.knees[s], k], [H.hips, h]];
    },
    wArm = s => (x, y) => {
      const e = sm(J.elbow + 0.03, J.elbow - 0.03, y),
        t = 0.4 * sm(J.sh, J.sh + 0.045, y);
      return [[H.arms[s], 1 - e - t], [H.elbows[s], e], [H.torso, t]];
    },
    // cloth that hangs below the belt: a little with the legs, the rest swings on the hem
    wCloth = (x, y, z) => {
      if (y > 0.44) return wT(x, y);
      const d = sm(0.42, 0.12, y),
        r = sm(-0.07, 0.07, x),
        lg = 0.45 * d * (0.4 + 0.6 * sm(-0.1, 0.08, z));
      return [[H.hips, 1 - d], [H.hem, d - lg], [H.legs[1], lg * r], [H.legs[0], lg * (1 - r)]];
    };
  // ---- clothes ----
  const legs = o =>
    each((k, s) => {
      if (o.trousers) Bd(loft([[0.2, 0.069, 0.07, 0, k * 0.1], [0.28, 0.074, 0.078, 0, k * 0.094], [0.36, 0.079, 0.092, 0, k * 0.088], [0.43, 0.082, 0.102, 0, k * 0.074]], 8, { box: 0.3 }), o.trousers, wLeg(s));
      if (o.roll) Bd(loft([[0.17, 0.076, 0.079, 0, k * 0.102], [0.178, 0.083, 0.085, 0, k * 0.102], [0.222, 0.082, 0.084, 0, k * 0.102], [0.231, 0.069, 0.071, 0, k * 0.102]], 8, { box: 0.3 }), o.roll, H.knees[s]);
      if (o.bare) {
        Bd(loft([[0.055, 0.036, 0.04, -0.004, k * 0.1], [0.14, 0.046, 0.05, -0.004, k * 0.098], [0.215, 0.044, 0.046, 0.002, k * 0.094], [0.36, 0.06, 0.066, 0, k * 0.086]], 7, { box: 0.1 }), Q.skin, wLeg(s));
        Bd(loft([[0, 0.05, 0.088, 0.03, k * 0.106], [0.022, 0.053, 0.092, 0.03, k * 0.106], [0.05, 0.044, 0.062, 0.008, k * 0.103], [0.085, 0.034, 0.038, -0.004, k * 0.1]], 8, { box: 0.25 }), Q.skin, H.knees[s]);
        return;
      }
      const T = o.bootTop || 0.178,
        b = o.boot;
      if (T > 0.2) {
        Bd(loft([[0.095, 0.064, 0.067, -0.006, k * 0.106], [T - 0.03, 0.078, 0.082, 0, k * 0.1]], 8, { box: 0.3 }), b, H.knees[s]);
        Bd(loft([[T - 0.032, 0.084, 0.088, 0, k * 0.1], [T, 0.088, 0.093, 0, k * 0.1], [T + 0.002, 0.066, 0.07, 0, k * 0.1]], 8, { box: 0.3 }), o.bootCuff || b, H.knees[s]);
      } else Bd(loft([[0.095, 0.064, 0.067, -0.006, k * 0.106], [T, 0.063, 0.066, 0, k * 0.104]], 8, { box: 0.3 }), b, H.knees[s]);
      Bd(loft([[0.03, 0.082, 0.128, 0.034, k * 0.116], [0.08, 0.079, 0.116, 0.032, k * 0.115], [0.123, 0.064, 0.07, 0.002, k * 0.108]], 8, { box: 0.36 }), b, H.knees[s]);
      Bd(loft([[0, 0.084, 0.131, 0.035, k * 0.116], [0.031, 0.085, 0.133, 0.035, k * 0.116]], 8, { box: 0.36 }), o.sole || '#3a302b', H.knees[s]);
    });
  const TR = [[0.385, 0.135, 0.115], [0.47, 0.148, 0.126], [0.6, 0.152, 0.127], [0.72, 0.142, 0.116], [0.775, 0.1, 0.092]],
    ringAt = (R, y) => {
      let i = 0;
      while (i < R.length - 2 && R[i + 1][0] < y) i++;
      const a = R[i],
        b = R[i + 1],
        t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
      return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * t];
    },
    // the front of a lofted shape at x, y
    front = (R, bx) => (x, y) => {
      const r = ringAt(R, y),
        p = 2 / (1 - bx);
      return r[3] + r[2] * Math.pow(Math.max(0.001, 1 - Math.pow(Math.min(0.999, Math.abs(x) / r[1]), p)), 1 / p);
    };
  const shirt = (a, b, belt) => {
    const R = [[0.4, 0.1, 0.09], ringAt(TR, 0.415), ringAt(TR, 0.445)];
    for (let i = 0; i <= 9; i++) R.push(ringAt(TR, 0.479 + 0.0322 * i));
    Bd(loft(R, 10, { box: 0.18 }), (x, y) => cl(y < 0.479 ? belt || a : b && Math.floor((y - 0.479) / 0.0322) % 2 ? b : a), wT);
    Bd(loft([[0.745, 0.096, 0.09, 0.006], [0.775, 0.084, 0.08, 0.008], [0.845, 0.07, 0.068, 0.006]], 8), Q.skin, H.neck);
  };
  // a coat, open or shut in front. R: rings [y, rx, rz, z]; o: open (half width of the gap, 0 = shut), light, dark, lining
  const coat = (R, col, o) => {
    o = o || {};
    const bx = o.box === undefined ? 0.2 : o.box,
      f = v => Math.sign(v) * Math.pow(Math.abs(v), 1 - bx),
      hem = o.hem || 0.012,
      wave = (a, i) => (i ? 0 : -hem * Math.cos(a) + (o.rag ? o.rag * Math.sin(a * 7) : 0)),
      n = o.n || 11,
      W = o.W || wCloth;
    if (o.open) {
      const op = r => Math.asin(Math.pow(Math.min(0.95, (typeof o.open === 'function' ? o.open(r[0]) : o.open) / r[1]), 1 / (1 - bx))),
        S = R.map(r => [r[0], r[1], r[2], r[3] || 0, 0, op(r)]);
      Bd(loft(S, n, { a0: 0.3, a1: TAU - 0.3, box: bx, wave }), col, W);
      Bd(inside(loft(S.map(r => [r[0], r[1] - 0.014, r[2] - 0.014, r[3], 0, r[5]]), n, { a0: 0.3, a1: TAU - 0.3, box: bx, wave })), o.lining || o.dark || col, W);
      const T = [];
      for (let i = 0; i < n; i++) {
        const pt = (q, e) => {
          const a = S[0][5] + ((TAU - 2 * S[0][5]) * q) / n;
          return [f(Math.sin(a)) * (S[0][1] - e), S[0][0] + wave(a, 0), f(Math.cos(a)) * (S[0][2] - e)];
        };
        T.push([pt(i, 0.014), pt(i + 1, 0.014), pt(i + 1, 0)], [pt(i, 0.014), pt(i + 1, 0), pt(i, 0)]);
      }
      Bd(T, o.dark || col, W);
    } else {
      Bd(loft(R, n + 1, { box: bx, wave, open: true }), col, W);
      // (its inside, for when it swings)
      Bd(inside(loft(R.filter(r => r[0] < 0.5).map(r => [r[0], r[1] - 0.014, r[2] - 0.014, r[3] || 0]), n + 1, { box: bx, wave, open: true })), o.lining || o.dark || col, W);
    }
    // a band along the hem
    if (o.band) Bd(loft([[R[0][0] + 0.004, R[0][1] + 0.004, R[0][2] + 0.004, R[0][3]], ringAt(R, R[0][0] + (o.bandH || 0.035)).map((v, i) => (i === 1 || i === 2 ? v + 0.005 : v))], o.open ? n : n + 1, Object.assign({ box: bx, wave: a => -hem * Math.cos(a), open: true }, {})), o.band, W);
    return front(R, bx);
  };
  const strips = (z, xs, ys, w, col, th) => {
    // the front edges of an open coat
    each(k => {
      const E = [];
      for (let i = 0; i < ys.length - 1; i++) E.push(...plate([[k * xs, ys[i]], [k * (xs + w), ys[i]], [k * (xs + w), ys[i + 1]], [k * xs, ys[i + 1]]], (x, y) => z(x, y) - 0.004, th || 0.012));
      Bd(E, col, wCloth, { jit: 0.03 });
    });
  };
  const buttons = (z, L, col, w, h) => L.forEach(([x, y]) => Bd(plate(rect(x, y, w || 0.026, h || 0.028), (a, b) => z(a, b) + 0.004, 0.013, { bev: 0.14 }), col, wT));
  const belt = (R, y, h, col, buckle, bx) => {
    const a = ringAt(R, y - h / 2),
      b = ringAt(R, y + h / 2),
      e = 0.009;
    Bd(loft([[a[0], a[1] + e, a[2] + e, a[3]], [b[0], b[1] + e, b[2] + e, b[3]]], 12, { box: bx === undefined ? 0.2 : bx }), col, wT);
    if (buckle) Bd(plate(rect(0, y, 0.05, h * 1.15), () => front(R, 0.2)(0, y) + 0.006, 0.014, { bev: 0.1 }), buckle, wT);
  };
  const X = (k, y) => k * (J.shX - 0.004 + (J.sh - y) * 0.12);
  const arms = o =>
    each((k, s) => {
      const w = Math.max(1.02, (o.w || 1) * 1.06),
        x = y => X(k, y);
      if (o.stripe) {
        // a striped sleeve
        const R = [];
        for (let i = 0; i <= 8; i++) {
          const y = 0.44 + i * 0.039,
            t = i / 8;
          R.push([y, (0.046 + 0.022 * Math.sin(t * 2.2)) * w, (0.05 + 0.02 * Math.sin(t * 2.2)) * w, 0, x(y)]);
        }
        R.push([0.795, 0.036 * w, 0.05 * w, 0, x(0.8)]);
        Bd(loft(R, 8, { box: 0.12 }), (a, y) => cl(Math.floor((y - 0.44) / 0.039) % 2 ? o.stripe : o.sleeve), wArm(s));
      } else {
        const lo = o.short || 0.44;
        Bd(loft([[lo, 0.052 * w, 0.055 * w, 0.004, x(lo)], ...(lo < 0.55 ? [[0.565, 0.055 * w, 0.059 * w, 0, x(0.565)]] : []), [0.67, 0.074 * w, 0.074 * w, 0, x(0.675)], [0.752, 0.062 * w, 0.07 * w, 0, x(0.752)], [0.795, 0.036 * w, 0.05 * w, 0, x(0.8)]], 8, { box: 0.12 }), o.sleeve, wArm(s));
        if (o.short) Bd(loft([[0.4, 0.034, 0.038, 0.004, x(0.4)], [0.5, 0.045, 0.048, 0.004, x(0.5)], [0.6, 0.046, 0.05, 0, x(0.6)], [lo + 0.02, 0.048, 0.052, 0, x(lo + 0.02)]], 7, { box: 0.1 }), Q.skin, wArm(s));
      }
      if (o.cuff) Bd(loft([[0.408, 0.054 * w, 0.057 * w, 0.004, x(0.408)], [0.413, 0.067 * w, 0.07 * w, 0.004, x(0.413)], [o.cuffTop || 0.474, 0.066 * w, 0.069 * w, 0.003, x(0.474)], [(o.cuffTop || 0.474) + 0.008, 0.05 * w, 0.053 * w, 0.003, x(0.482)]], 8, { box: 0.2 }), o.cuff, H.elbows[s]);
      const hx = x(0.37),
        hc = o.hand || Q.skin,
        hw = Math.max(1, (o.hw || 1) * 1.06);
      Bd(loft([[0.292, 0.024 * hw, 0.033 * hw, 0.012, hx - k * 0.004], [0.322, 0.042 * hw, 0.05 * hw, 0.01, hx - k * 0.002], [0.368, 0.046 * hw, 0.053 * hw, 0.006, hx], [0.44, 0.037 * hw, 0.04 * hw, 0.004, hx]], 7, { box: 0.15 }), hc, H.hands[s]);
      Bd(spike([hx - k * 0.012, 0.392, 0.032], [hx - k * 0.022, 0.375, 0.066], [hx - k * 0.02, 0.33, 0.066], 0.016 * hw, 0.02, [hx, 0.38, 0], { n: 3 }), hc, H.hands[s]);
    });
  // a collar that stands up and folds over; o.a: how wide it opens in front
  const collar = (col, dark, o) => {
    o = o || {};
    const a = o.a || 0.7,
      h = o.h || 0.852,
      w = o.w || 1,
      T = loft([[0.77, 0.118, 0.1, -0.004, 0, a + 0.1], [h, 0.165 * w, 0.13 * w, -0.012, 0, a + 0.14], [h - 0.02, 0.188 * w, 0.152 * w, -0.012, 0, a + 0.12], [0.768, 0.178 * w, 0.15 * w, -0.008, 0, a]], 9, { a0: a, a1: TAU - a, box: 0.1, up: 1 });
    Bd(T, col, H.torso);
    Bd(inside(T), dark, H.torso);
  };
  // the captain's own: two wide lapels lying open on the chest
  const lapels = col => each(k => Bd(plate([[k * 0.056, 0.722], [k * 0.092, 0.73], [k * 0.152, 0.78], [k * 0.19, 0.828], [k * 0.172, 0.856], [k * 0.122, 0.842], [k * 0.086, 0.79]], (x, y) => 0.14 - Math.max(0, y - 0.74) * 0.35 - Math.max(0, Math.abs(x) - 0.09) * 0.55, 0.024, { bev: 0.08, dome: 1.25 }), col, H.torso));
  // big boxes with a flap, set across the corner of the coat; y: the bottom edge
  const pockets = (z, y, col, flap, o) =>
    each(k => {
      const h = (o && o.h) || 0.11,
        zk = (x, yy) => z(0.125, yy) + ((z(0.19, yy) - z(0.125, yy)) * (Math.abs(x) - 0.125)) / 0.065 + 0.012;
      Bd(plate([[k * 0.124, y], [k * 0.21, y + 0.013], [k * 0.2, y + h], [k * 0.124, y + h - 0.008]], zk, 0.013, { bev: 0.05, deep: 0.04 }), col, wCloth);
      Bd(plate([[k * 0.116, y + h - 0.022], [k * 0.21, y + h - 0.008], [k * 0.198, y + h + 0.036], [k * 0.118, y + h + 0.026]], zk, 0.03, { bev: 0.08, deep: 0.04 }), flap, wCloth);
    });
  // ---- the head ----
  const HBX = 0.24,
    face = o => {
      o = o || {};
      const j = o.jaw || 1,
        HR = [[0.825, 0.1 * j * (o.chin || 1), 0.095, 0.014], [0.87, 0.14 * j, 0.132, 0.004], [0.95, 0.151 * (0.4 + 0.6 * j), 0.145, 0], [1.04, 0.153, 0.147, 0], [1.11, 0.148, 0.142, 0]],
        zf = front(HR, HBX);
      Hd(loft(HR, 16, { box: HBX }), Q.skin, { jit: 0.05 });
      if (o.ears !== false) each(k => Hd(loft([[0.92, 0.016, 0.022, -0.004, k * 0.156], [0.944, 0.027, 0.034, -0.004, k * 0.16], [0.99, 0.028, 0.036, -0.004, k * 0.16], [1.01, 0.018, 0.024, -0.004, k * 0.157]], 6), Q.skin));
      const n = o.nose === undefined ? 1 : o.nose;
      if (n) {
        // his plain wedge, a shade lighter than the face
        const w = 0.021 + 0.006 * n,
          t = [0, 1.0, zf(0, 1.0) + 0.002],
          l = [-w, 0.952, zf(w, 0.952)],
          r = [w, 0.952, zf(w, 0.952)],
          p = [0, 0.957, zf(0, 0.957) + 0.026 + 0.022 * n],
          c = o.noseCol || '#' + new THREE.Color(Q.skin).lerp(new THREE.Color('#ffe2c4'), 0.35).getHexString();
        Hd([[t, l, p], [t, p, r], [l, r, p]], c, { jit: 0.03 });
      }
      const EX = o.ex || 0.0715,
        EY = o.ey || 0.988,
        ew = o.ew || 0.025,
        eh = o.eh || 0.049,
        ink = o.eye || '#2b2624';
      each((k, s) => {
        if (o.shut === s || o.shut === 2) Hd(plate([[k * (EX - 0.022), EY - 0.004], [k * (EX + 0.024), EY + 0.004], [k * (EX + 0.024), EY - 0.006], [k * (EX - 0.022), EY - 0.014]], zf, 0.008), ink, { jit: 0 });
        else Hd(plate(rect(k * EX, EY, ew, eh), zf, 0.007), ink, { jit: 0 });
        if (o.lash) Hd(plate([[k * (EX - ew * 0.6), EY + eh * 0.5 - 0.002], [k * (EX + ew * 1.0), EY + eh * 0.5 + 0.002], [k * (EX + ew * 1.0), EY + eh * 0.5 - 0.009], [k * (EX - ew * 0.6), EY + eh * 0.5 - 0.009]], zf, 0.009), ink, { jit: 0 });
        if (o.blush) Hd(plate(rect(k * (EX + 0.018), 0.938, 0.04, 0.02), zf, 0.004, { bev: 0.2 }), o.blush, { jit: 0 });
        if (o.freckles)
          for (const [x, y] of [[0.045, 0.953], [0.063, 0.944], [0.079, 0.955]]) Hd(plate(rect(k * x, y, 0.009, 0.009), zf, 0.005), o.freckles, { jit: 0 });
      });
      // the parts that act: brows, lids, three mouths
      const hb = [0, 0.81, 0];
      H.brows = [];
      H.lids = [];
      const bc = o.brow || Q.hair;
      each((k, s) => {
        const c = [k * (EX + 0.002), EY + 0.05, 0.15],
          y = EY + 0.034,
          hh = o.browT || 0.027,
          b = piece(H.head, hb, c, D => tris(D, plate([[k * (EX - 0.036), y + (o.browIn || 0)], [k * (EX + 0.037), y - 0.002 + (o.browOut || 0)], [k * (EX + 0.02), y + hh + (o.browOut || 0)], [k * (EX - 0.03), y + hh * 1.06 + (o.browIn || 0)]], zf, 0.016, { bev: 0.08 }), bc, null, { off: c, jit: 0.05 }));
        b.userData.y0 = b.position.y;
        H.brows.push(b);
        if (o.shut === s || o.shut === 2) return;
        const lo = [k * EX, EY + eh * 0.5 + 0.002, 0.15],
          l = piece(H.head, hb, lo, D => {
            tris(D, plate(rect(k * EX, EY, ew + 0.008, eh + 0.006), zf, 0.0095), sea ? '#7fd0e0' : Q.skin, null, { off: lo, jit: 0 });
            tris(D, plate(rect(k * EX, EY - 0.01, ew + 0.008, 0.008), zf, 0.0115), ink, null, { off: lo, jit: 0 });
          });
        l.scale.y = 0.05;
        l.visible = false;
        H.lids.push(l);
      });
      const MY = o.my || 0.9,
        mz = o.mz || zf,
        mo = [0, MY, 0.14],
        mw = (o.mw || 0.034) * 1.25,
        mc = o.lip || '#4a3029',
        M3 = (fn, v) => {
          const m = piece(H.head, hb, mo, fn);
          m.visible = v;
          return m;
        };
      H.mouth = M3(D => tris(D, plate([[-mw, MY + (o.mouthEnd || 0)], [0, MY - 0.005], [mw, MY + (o.mouthEnd || 0)], [mw, MY + 0.01 + (o.mouthEnd || 0)], [0, MY + 0.008], [-mw, MY + 0.012 + (o.mouthEnd || 0)]], mz, 0.009), mc, null, { off: mo, jit: 0 }), true);
      H.smile = M3(D => {
        tris(D, plate([[-mw * 1.35, MY + 0.014], [mw * 1.35, MY + 0.014], [mw * 0.95, MY - 0.012], [mw * 0.4, MY - 0.022], [-mw * 0.4, MY - 0.022], [-mw * 0.95, MY - 0.012]], mz, 0.007), '#5a2f2a', null, { off: mo, jit: 0 });
        tris(D, plate([[-mw * 1.1, MY + 0.013], [mw * 1.1, MY + 0.013], [mw * 0.95, MY + 0.002], [-mw * 0.95, MY + 0.002]], mz, 0.01), '#fffaf0', null, { off: mo, jit: 0 });
      }, false);
      H.open = M3(D => tris(D, plate([[-mw * 0.7, MY + 0.012], [mw * 0.7, MY + 0.012], [mw * 0.8, MY - 0.01], [mw * 0.35, MY - 0.024], [-mw * 0.35, MY - 0.024], [-mw * 0.8, MY - 0.01]], mz, 0.008), '#4a2622', null, { off: mo, jit: 0 }), false);
      return zf;
    };
  const CEN = [0, 1.02, 0],
    lock = (a, b, c, w, th, col, o) => Hd(spike(a, b, c, w, th, CEN, Object.assign({ n: 4 }, o)), col || Q.hair, Object.assign({ jit: 0.12 }, o)),
    // hair that hugs the head: a dome, and a skirt of it round the back down to y = lo
    hair = o => {
      o = o || {};
      const col = o.col || Q.hair,
        g = (o.g || 1) * 1.07;
      if (o.dome !== false) Hd(loft([[1.055, 0.163 * g, 0.156 * g, -0.006], [1.1, 0.17 * g, 0.163 * g, -0.008], [1.165, 0.156 * g, 0.15 * g, -0.01], [1.215, 0.11 * g, 0.106 * g, -0.012], [1.238, 0.03, 0.03, -0.012]], 11, { box: 0.12, wave: (a, i) => (i === 0 ? 0.03 * Math.max(0, Math.cos(a)) : 0) }), col, { jit: 0.12 });
      const lo = o.lo || 0.93,
        a = o.a || 1.05,
        fl = o.flare || 0,
        S = [[lo, (0.15 + fl) * g, (0.14 + fl) * g, -0.03, 0, a + 0.25], [lo + (1.08 - lo) * 0.4, (0.164 + fl * 0.6) * g, (0.156 + fl * 0.6) * g, -0.022, 0, a + 0.1], [1.09, 0.168 * g, 0.161 * g, -0.01, 0, a]],
        T = loft(S, 10, { a0: a, a1: TAU - a, box: 0.12, wave: (q, i) => (i ? 0 : 0.014 * Math.sin(q * 5)) });
      Hd(T, col, { jit: 0.12 });
      Hd(inside(T), col, { jit: 0.12 });
    },
    fringe = (L, col) => L.forEach(([x0, x1, y1, w]) => lock([x0, 1.155, 0.13], [x0 + (x1 - x0) * 0.5, 1.12, 0.185], [x1, y1, 0.165], (w || 0.034) * 1.35, 0.034, col)),
    wTail = (x, y) => {
      const a = sm(1.0, 0.88, y),
        b = sm(0.88, 0.74, y);
      return [[H.tail[0], 1 - a], [H.tail[1], a - b], [H.tail[2], b]];
    },
    beardBlock = (col, o) => {
      o = o || {};
      const lo = o.lo || 0.805,
        w = o.w || 1;
      Hd(loft([[lo, 0.062 * w, 0.056, 0.058], [lo + 0.02, 0.098 * w, 0.088, 0.048], [0.868, 0.148 * w, 0.126, 0.036], [0.908, 0.158, 0.13, 0.03], [0.944, 0.156, 0.121, 0.024]], 12, { box: 0.14, wave: (a, i) => (i === 4 ? 0.03 * Math.pow(Math.abs(Math.sin(a)), 1.6) - 0.016 : i === 3 ? 0.012 * Math.abs(Math.sin(a)) : 0) }), col, { jit: 0.12 });
    },
    tache = (col, o) => {
      o = o || {};
      const w = o.w || 1,
        z0 = o.z || 0.16,
        up = o.up || 0;
      each(k => {
        const a = [0, 0.952, z0],
          b = [k * 0.064 * w, 0.948 + up * 0.4, z0 - 0.008],
          c = [k * 0.108 * w, 0.898 + up, z0 - 0.034],
          d = [k * 0.052 * w, 0.91 + up * 0.3, z0 + 0.004],
          e = [0, 0.918, z0 + 0.01],
          m = [k * 0.034 * w, 0.934 + up * 0.2, z0 + 0.022],
          g = [0, 0.936, z0 + 0.024],
          bk = p => [p[0], p[1], z0 - 0.05],
          T = [[g, m, a], [m, b, a], [m, c, b], [m, d, c], [m, e, d], [m, g, e], [a, b, bk(b)], [a, bk(b), bk(a)], [b, c, bk(b)], [e, bk(e), d], [d, bk(d), c], [d, bk(e), bk(d)]];
        Hd(k > 0 ? T : inside(T), col, { jit: 0.1 });
      });
    },
    // the captain's own cap shape, in other colours and other heights
    cap = (band, crown, o) => {
      o = o || {};
      const w = o.w || 1,
        h = o.h || 1,
        CB = [[1.036, 0.172, 0.166], [1.043, 0.18, 0.174], [1.068, 0.187, 0.18], [1.1, 0.2 * w, 0.192 * w, 0.006], [1.1 + 0.05 * h, 0.205 * w, 0.2 * w, 0.01], [1.1 + 0.1 * h, 0.15 * w, 0.148 * w, 0.012], [1.1 + 0.135 * h, 0.006, 0.006, 0.012]];
      Hd(loft(CB.slice(0, 4), 10), band);
      Hd(loft(CB.slice(3), 10), crown, { jit: 0.12 });
      if (o.peak) Hd(loft([[1.07, 0.18, 0.172], [1.057, 0.184, 0.214], [1.049, 0.181, 0.21], [1.056, 0.17, 0.164]], 9, { a0: -1.1, a1: 1.1, box: 0.06 }), o.peak);
    },
    // round spectacles
    specs = (zf, col, r, ex) => {
      const EX = ex || 0.0715,
        T = [];
      each(k => {
        for (let i = 0; i < 8; i++) {
          const p = (q, R) => [k * EX + Math.cos((q / 8) * TAU) * R, 0.988 + Math.sin((q / 8) * TAU) * R];
          T.push(...plate([p(i, r), p(i + 1, r), p(i + 1, r + 0.009), p(i, r + 0.009)], (x, y) => zf(k * EX, 0.988) + 0.012, 0.007));
        }
        T.push(...loft([[0.996, 0.004, 0.075, 0.075, k * 0.158], [1.004, 0.004, 0.075, 0.075, k * 0.158]], 4));
      });
      T.push(...plate(rect(0, 0.994, (EX - r) * 2, 0.008), () => zf(0, 0.99) + 0.012, 0.007));
      Hd(T, col, { jit: 0 });
    };
  // a thing held in a hand: drawn round the hand of a hanging arm; "up" in the fist is +z there
  const held = (s, T, col, o) => tris(M, T, col, H.hands[s], o);
  const rod = (s, r, z0, z1, col, dx, dy) => {
    const h = handP[s],
      T = loft([[z0, r, r], [z1, r * 0.86, r * 0.86]], 6);
    held(s, T.map(t => t.map(q => [h[0] + q[0] + (dx || 0), h[1] - 0.06 - q[2] + (dy || 0), h[2] + 0.02 + q[1]])), col);
  };
  // small animals and things that live beside them: loose pieces in the same light. at: [x, y, z]
  const prop = (at, fn, par, base) => {
    const m = piece(par || H.flip, base || O0, at, D => fn((T, col, o) => tris(D, T, col, null, Object.assign({ off: at }, o))));
    return m;
  };
  const C = CAPTAIN_C;

  // =================== the people ===================
  if (id === 'pip' || sea) {
    legs({ bare: true });
    // a smock with papa's stripes at the sleeves, cut from an old sail, with a wren on the front
    const R = [[0.2, 0.24, 0.225, 0.004], [0.3, 0.215, 0.198, 0.004], [0.45, 0.176, 0.156], [0.6, 0.165, 0.14], [0.72, 0.15, 0.124], [0.782, 0.098, 0.09]];
    shirt(C.white, C.stripe);
    const z = coat(R, '#efe6d2', { dark: '#d9ccb2', lining: '#d2c4a8', band: C.stripe, bandH: 0.034, hem: 0.006 });
    arms({ sleeve: C.white, stripe: C.stripe, w: 0.92, hw: 0.92 });
    Bd(plate(rect(0, 0.4, 0.13, 0.085), (x, y) => z(x, y) + 0.002, 0.014, { bev: 0.05 }), '#e2d6bd', wCloth);
    Bd(plate(rect(0, 0.44, 0.145, 0.03), (x, y) => z(x, y) + 0.002, 0.026, { bev: 0.06 }), '#d5c7ab', wCloth);
    // the wren: round body, cocked tail, beak
    const W0 = (P, col, th) => Bd(plate(P, (x, y) => z(x, y) + 0.001, th || 0.01, { bev: 0.06 }), col, wT);
    W0([[-0.05, 0.6], [-0.03, 0.568], [0.012, 0.558], [0.05, 0.576], [0.06, 0.612], [0.04, 0.638], [0, 0.632]], '#c8643a');
    W0([[-0.03, 0.604], [-0.05, 0.584], [-0.092, 0.65], [-0.074, 0.664]], '#a44c2a', 0.012);
    W0([[0.03, 0.628], [0.05, 0.652], [0.08, 0.65], [0.086, 0.622], [0.062, 0.602]], '#c8643a', 0.012);
    W0([[0.082, 0.642], [0.112, 0.632], [0.084, 0.624]], C.gold, 0.012);
    W0(rect(0.066, 0.637, 0.009, 0.009), C.ink, 0.018);
    // a red neckerchief, too big for her
    Bd(loft([[0.735, 0.158, 0.138, 0.002], [0.775, 0.176, 0.156, 0.004], [0.83, 0.15, 0.136, 0.004], [0.845, 0.1, 0.095, 0.004]], 9, { box: 0.12 }), '#b5452f', H.torso);
    Bd(plate([[-0.07, 0.775], [0.07, 0.775], [0.012, 0.69], [-0.012, 0.69]], (x, y) => 0.152 + (0.775 - y) * 0.02 - Math.abs(x) * 0.2, 0.022, { bev: 0.06 }), '#a23c29', H.torso);
    const zf = face({ jaw: 0.94, nose: 0.62, my: 0.895, mw: 0.03, freckles: '#c98a62', mouthEnd: 0.005, lash: 0 });
    hair({ lo: 0.9, a: 1.0, g: 1.03 });
    fringe([[-0.09, -0.108, 1.04, 0.044], [-0.02, -0.036, 1.05, 0.044], [0.05, 0.04, 1.046, 0.044], [0.1, 0.11, 1.038, 0.04]]);
    // two bunches that will not lie down, and a cowlick
    each(k => {
      Hd(loft([[0.995, 0.034, 0.036, -0.05, k * 0.196], [1.035, 0.036, 0.038, -0.05, k * 0.196]], 7), '#b5452f');
      Hd(loft([[0.85, 0.022, 0.024, -0.05, k * 0.25], [0.9, 0.052, 0.056, -0.05, k * 0.248], [0.965, 0.058, 0.06, -0.05, k * 0.236], [1.02, 0.036, 0.04, -0.05, k * 0.2]], 7, { box: 0.1 }), Q.hair, { jit: 0.14 });
    });
    lock([0, 1.22, -0.02], [0.02, 1.3, -0.03], [0.07, 1.27, -0.05], 0.026, 0.018);
    // her pencil, behind the ear
    Hd(loft([[0.93, 0.008, 0.008, 0.075, 0.168], [1.05, 0.008, 0.008, 0.075, 0.168], [1.07, 0.001, 0.001, 0.075, 0.168]], 5).map(t => t.map(q => [q[0], q[1] + (q[2] - 0.075) * 0.4, q[2] + (q[1] - 1.0) * 0.5])), C.gold);
    void zf;
  }
  if (id === 'pipgrown') {
    // papa's coat, papa's stripes, and the red neckerchief from when she was eight
    legs({ trousers: C.navy, roll: '#40557f', boot: C.boot, bootTop: 0.178, sole: C.bootD });
    shirt(C.white, C.stripe, C.navy);
    const R = [[0.27, 0.225, 0.185, 0], [0.43, 0.205, 0.168, 0], [0.55, 0.188, 0.154, 0], [0.66, 0.182, 0.145, 0], [0.752, 0.165, 0.13, 0], [0.8, 0.112, 0.1, -0.004]],
      z = coat(R, C.coat, { open: 0.064, dark: C.coatD, lining: C.lining });
    strips(z, 0.06, [0.256, 0.43, 0.55, 0.66, 0.752], 0.034, C.coatL);
    buttons((x, y) => z(x, y) + 0.004, [[-0.083, 0.692], [0.083, 0.692], [-0.083, 0.583], [0.083, 0.583]], C.button, 0.03, 0.036);
    pockets(z, 0.345, '#e6b346', C.coatL);
    lapels(C.coatL);
    collar(C.coatL, C.coatD);
    arms({ sleeve: C.coat, cuff: C.coatL, w: 0.94, hw: 0.92 });
    Bd(loft([[0.752, 0.13, 0.12, 0.006], [0.79, 0.146, 0.136, 0.008], [0.84, 0.13, 0.122, 0.006], [0.85, 0.08, 0.08, 0.006]], 9, { box: 0.12 }), '#b5452f', H.torso);
    Bd(plate([[-0.05, 0.785], [0.05, 0.785], [0.03, 0.69], [-0.012, 0.67]], (x, y) => 0.142 + (0.785 - y) * 0.04 - Math.abs(x) * 0.2, 0.018, { bev: 0.06 }), '#a23c29', H.torso);
    face({ jaw: 0.96, chin: 0.94, nose: 0.75, lash: 1, lip: '#a4493c', freckles: '#c98a62', mw: 0.034, mouthEnd: 0.006 });
    hair({ lo: 0.9, a: 0.92, flare: 0.012, g: 1.03 });
    fringe([[0.03, -0.125, 1.02, 0.046], [0.04, -0.06, 1.07, 0.04], [0.05, 0.03, 1.085, 0.036], [0.06, 0.125, 1.02, 0.044]]);
    each(k => lock([k * 0.13, 1.08, 0.1], [k * 0.2, 0.97, 0.09], [k * 0.15, 0.85, 0.085], 0.046, 0.034, null, { n: 4 }));
    lock([0, 1.22, -0.02], [0.02, 1.3, -0.03], [0.07, 1.27, -0.05], 0.026, 0.018); // (the cowlick never gave up)
    // one thick braid, forward over her shoulder
    const wB = (x, y) => [[H.head, sm(0.8, 0.94, y)], [H.torso, 1 - sm(0.8, 0.94, y)]];
    for (let i = 0; i < 7; i++) {
      const y = 0.93 - i * 0.046,
        w = 0.058 - i * 0.0034,
        o = i % 2 ? 0.009 : -0.009,
        x = -0.13 - 0.012 * Math.min(3, i) + 0.006 * Math.max(0, i - 3) + o,
        zz = -0.04 + Math.min(4, i) * 0.047;
      Hd(loft([[y - 0.046, w * 0.6, w * 0.6, zz + 0.012, x], [y - 0.02, w, w * 0.9, zz, x], [y + 0.01, w * 0.62, w * 0.6, zz - 0.012, x]], 6), Q.hair, { W: wB, jit: 0.16 });
    }
    Hd(loft([[0.578, 0.026, 0.026, 0.152, -0.14], [0.602, 0.026, 0.026, 0.15, -0.14]], 6), '#c8432f', { W: wB });
    Hd(spike([-0.14, 0.585, 0.15], [-0.14, 0.55, 0.165], [-0.135, 0.505, 0.15], 0.028, 0.024, CEN, { n: 3 }), Q.hair, { W: wB });
  }
  if (id === 'vane') {
    // grey, tall, buttoned to the chin; gold where the rules ask for gold
    const G = '#7f8791',
      GD2 = '#5f6771',
      GL = '#9aa2ab',
      NV = '#2b3444';
    legs({ trousers: '#e6e0d4', boot: '#262a31', bootTop: 0.29, bootCuff: '#3a3f49', sole: '#1b1d22' });
    shirt('#efe9de');
    const R = [[0.13, 0.305, 0.27, -0.012], [0.27, 0.258, 0.222, -0.008], [0.42, 0.204, 0.17, -0.002], [0.5, 0.16, 0.136, 0], [0.62, 0.184, 0.157, 0.006], [0.69, 0.184, 0.154, 0.006], [0.755, 0.158, 0.126, 0], [0.8, 0.108, 0.098, 0]],
      z = coat(R, G, { open: y => (y < 0.44 ? 0.02 + (0.44 - y) * 0.4 : 0.006), dark: GD2, lining: NV, hem: 0.03, n: 13 });
    // the front crosses over: two rows of gold
    Bd(plate([[-0.016, 0.45], [0.082, 0.45], [0.112, 0.62], [0.116, 0.738], [-0.016, 0.76]], (x, y) => z(x, y) + 0.001, 0.02, { bev: 0.02 }), GL, wT, { jit: 0.03 });
    const L = [];
    for (const y of [0.555, 0.665]) L.push([-0.07, y], [0.062, y]);
    buttons((x, y) => z(x, y) + (x > 0 ? 0.018 : 0.002), L, C.gold, 0.034, 0.038);
    belt(R, 0.49, 0.048, NV);
    Bd(plate(rect(0.02, 0.49, 0.052, 0.056), (x, y) => z(x, y) + 0.02, 0.016, { bev: 0.1 }), C.gold, wT);
    // a high collar with a gold edge, a white stock under it
    Bd(loft([[0.755, 0.135, 0.118, 0.002], [0.79, 0.128, 0.116, 0.004], [0.866, 0.146, 0.134, 0.0]], 10, { box: 0.14 }), NV, H.torso);
    Bd(loft([[0.86, 0.152, 0.14, 0.0], [0.882, 0.152, 0.14, 0.0]], 10, { box: 0.14 }), C.gold, H.torso);
    Bd(plate([[-0.05, 0.795], [0.05, 0.795], [0.062, 0.75], [0, 0.715], [-0.062, 0.75]], (x, y) => 0.15, 0.022, { bev: 0.1 }), '#f4efe6', H.torso);
    arms({ sleeve: G, cuff: NV, cuffTop: 0.49, hand: '#f1ede4', w: 0.8, hw: 0.8 });
    each((k, s) => {
      Bd(loft([[0.486, 0.063, 0.066, 0.003, X(k, 0.486)], [0.5, 0.062, 0.065, 0.003, X(k, 0.5)]], 8, { box: 0.2 }), C.gold, H.elbows[s]);
      // epaulettes: a square board, five heavy cords
      Bd(loft([[0.774, 0.066, 0.074, 0, k * 0.166], [0.786, 0.074, 0.082, 0, k * 0.17], [0.804, 0.072, 0.08, 0, k * 0.167], [0.815, 0.046, 0.054, 0, k * 0.15]], 8, { box: 0.3 }), C.gold, (x, y) => [[H.torso, 0.6], [H.arms[s], 0.4]]);
      for (let i = 0; i < 5; i++) {
        const a = ((i - 2) / 2) * 1.25,
          x = k * (0.172 + Math.cos(a) * 0.06),
          zz = Math.sin(a) * 0.072;
        Bd(loft([[0.728, 0.015, 0.017, zz * 1.05, x + k * 0.004], [0.782, 0.018, 0.02, zz, x]], 5, { box: 0.2 }), '#d9a53a', (q, y) => [[H.torso, 0.6], [H.arms[s], 0.4]]);
      }
    });
    face({ jaw: 0.9, chin: 0.84, nose: 0.55, lash: 1, ew: 0.029, eh: 0.056, ey: 0.984, eye: '#22384a', my: 0.888, mw: 0.026, lip: '#b23a3e', brow: '#6d6763', browT: 0.013, browIn: 0.001, browOut: 0.01, mouthEnd: -0.002 });
    // long lashes that turn up at the outer corner, and a fuller lower lip
    each(k => Hd(spike([k * 0.084, 1.012, 0.142], [k * 0.104, 1.018, 0.14], [k * 0.122, 1.032, 0.12], 0.007, 0.007, CEN, { n: 3 }), '#2b2624', { jit: 0 }));
    // silver hair, a great deal of it: parted under the hat, down past her jaw on both sides
    hair({ dome: false, lo: 0.88, a: 0.86, g: 1.03, flare: 0.014 });
    each(k => {
      const c = k > 0 ? '#f6f3ee' : null; // (one side has gone white)
      lock([k * 0.015, 1.13, 0.14], [k * 0.1, 1.11, 0.165], [k * 0.165, 0.98, 0.1], 0.062, 0.034, c, { n: 5 });
      lock([k * 0.135, 1.09, 0.1], [k * 0.196, 0.97, 0.105], [k * 0.146, 0.82, 0.105], 0.056, 0.042, c, { n: 5 });
      lock([k * 0.16, 1.05, 0.03], [k * 0.212, 0.93, 0.04], [k * 0.17, 0.79, 0.05], 0.052, 0.046, null, { n: 4 });
      Hd(loft([[0.868, 0.004, 0.004, 0.05, k * 0.186], [0.884, 0.014, 0.014, 0.05, k * 0.188], [0.906, 0.004, 0.004, 0.05, k * 0.186]], 6), C.gold);
    });
    // one thick braid over her shoulder. Pip wears hers the same way
    const wB = (x, y) => [[H.head, sm(0.8, 0.94, y)], [H.torso, 1 - sm(0.8, 0.94, y)]];
    for (let i = 0; i < 8; i++) {
      const y = 0.93 - i * 0.046,
        w = 0.062 - i * 0.0034,
        o = i % 2 ? 0.01 : -0.01,
        x = -0.125 - 0.008 * Math.min(3, i) + 0.008 * Math.max(0, i - 3) + o,
        zz = -0.05 + Math.min(4, i) * 0.054;
      Hd(loft([[y - 0.046, w * 0.6, w * 0.6, zz + 0.012, x], [y - 0.02, w, w * 0.9, zz, x], [y + 0.01, w * 0.62, w * 0.6, zz - 0.012, x]], 6), i % 3 === 1 ? '#e4e0d8' : Q.hair, { W: wB, jit: 0.16 });
    }
    Hd(loft([[0.53, 0.027, 0.027, 0.17, -0.112], [0.556, 0.027, 0.027, 0.168, -0.112]], 6), NV, { W: wB });
    Hd(spike([-0.112, 0.54, 0.168], [-0.112, 0.5, 0.182], [-0.106, 0.45, 0.168], 0.03, 0.026, CEN, { n: 3 }), Q.hair, { W: wB });
    // the admiral's hat, worn side to side
    const HT = [[1.07, 0.178, 0.172, -0.004], [1.1, 0.236, 0.188, 0], [1.165, 0.228, 0.156, 0], [1.235, 0.16, 0.106, 0], [1.285, 0.078, 0.052, 0], [1.298, 0.01, 0.008, 0]],
      wv = (a, i) => (i >= 1 && i <= 3 ? [0, 0.045, 0.02, 0][i] * Math.pow(Math.abs(Math.sin(a)), 4) - (i === 1 ? 0.012 * Math.abs(Math.cos(a)) : 0) : 0),
      HC = loft(HT, 14, { wave: wv });
    Hd(HC, NV, { jit: 0.12 });
    const zh = (x, y) => {
      const r = ringAt(HT, y);
      return r[2] * Math.sqrt(Math.max(0.001, 1 - Math.pow(Math.min(0.99, Math.abs(x) / r[1]), 2)));
    };
    // gold braid along the front brim, and a cockade
    {
      const E = [],
        P = [-0.216, -0.155, -0.08, 0, 0.08, 0.155, 0.216],
        yb = x => 1.102 + 0.045 * Math.pow(Math.abs(x) / 0.27, 3.2) - 0.008 * (1 - Math.abs(x) / 0.27);
      for (let i = 0; i < P.length - 1; i++) E.push(...plate([[P[i], yb(P[i]) - 0.004], [P[i + 1], yb(P[i + 1]) - 0.004], [P[i + 1], yb(P[i + 1]) + 0.026], [P[i], yb(P[i]) + 0.026]], (x, y) => zh(x, Math.max(1.105, y)) + 0.006, 0.01, { deep: 0.02 }));
      Hd(E, C.gold, { jit: 0.05 });
      const c = [0.0, 1.175],
        R2 = (r, n) => [...Array(n)].map((_, i) => [c[0] + Math.cos((i / n) * TAU) * r, c[1] + Math.sin((i / n) * TAU) * r]);
      Hd(plate(R2(0.036, 8), (x, y) => zh(c[0], c[1]) + 0.004 - (x - c[0]) * 0.35 - (y - c[1]) * 0.42, 0.014, { bev: 0.1 }), '#f1ede4');
      Hd(plate(R2(0.02, 8), (x, y) => zh(c[0], c[1]) + 0.014 - (x - c[0]) * 0.35 - (y - c[1]) * 0.42, 0.014, { bev: 0.1 }), '#c8432f');
    }
  }
  if (id === 'mother') {
    // Vane before the grey coat: a blue dress, her hair down, a real smile
    legs({ boot: '#6a4a38', trousers: '#4d6f92' });
    shirt('#efe7da');
    const R = [[0.13, 0.27, 0.25], [0.28, 0.225, 0.205], [0.42, 0.184, 0.162], [0.49, 0.168, 0.146], [0.6, 0.176, 0.148], [0.72, 0.16, 0.128], [0.775, 0.112, 0.098]],
      z = coat(R, '#5d86ac', { dark: '#486c8e', lining: '#486c8e', band: '#efe7da', bandH: 0.03 });
    belt(R, 0.476, 0.05, '#b5452f', C.gold);
    collar('#efe7da', '#d8ccb6', { a: 0.6, h: 0.836, w: 0.95 });
    lapels('#efe7da');
    pockets(z, 0.27, '#54799c', '#6d93b6', { h: 0.09 });
    arms({ sleeve: '#efe7da', short: 0.58, w: 0.94, hw: 0.9 });
    face({ jaw: 0.96, chin: 0.95, nose: 0.8, lash: 1, mw: 0.036, mouthEnd: 0.007, lip: '#a04a3c' });
    hair({ lo: 0.86, a: 0.92, flare: 0.012 });
    fringe([[0.03, -0.12, 1.03, 0.046], [0.04, 0.125, 1.03, 0.042], [0.03, -0.05, 1.08, 0.036]]);
    for (const x of [-0.09, -0.03, 0.03, 0.09]) Hd(spike([x, 0.98, -0.14], [x * 1.4, 0.82, -0.23], [x * 1.1, 0.64, -0.18], 0.05, 0.036, CEN, { n: 5, fat: 0.8 }), Q.hair, { W: wTail, jit: 0.14 });
  }
  if (id === 'witch') {
    // veiled, very tall, the hem in rags and reeds; two green lights where a face should be
    const V1 = '#6f8a83',
      V2 = '#50686a',
      V3 = '#93aaa0';
    const wR = (x, y) => (y > 0.44 ? wT(x, y) : [[H.hips, 1 - sm(0.42, 0.05, y)], [H.hem, sm(0.42, 0.05, y)]]);
    coat([[0.0, 0.33, 0.31], [0.12, 0.27, 0.255], [0.3, 0.215, 0.2], [0.5, 0.17, 0.155], [0.72, 0.165, 0.135], [0.8, 0.1, 0.09]], V2, { W: wR, rag: 0.022, dark: V2, lining: '#2b393b', n: 14 });
    coat([[0.24, 0.262, 0.24], [0.42, 0.212, 0.192], [0.6, 0.19, 0.166], [0.752, 0.18, 0.148], [0.81, 0.11, 0.1]], V1, { W: wR, rag: 0.028, dark: V1, lining: V2, n: 13 });
    Bd(loft([[0.745, 0.096, 0.09, 0.006], [0.85, 0.07, 0.068, 0.006]], 8), '#1c2325', H.neck);
    // a girdle of rope, hung with shells and little bells
    Bd(loft([[0.47, 0.194, 0.174], [0.49, 0.2, 0.18], [0.51, 0.194, 0.174]], 12), '#b9a273', wT);
    for (const [x, y, c] of [[-0.09, 0.43, '#e9e0cc'], [-0.02, 0.41, C.gold], [0.06, 0.425, '#e9e0cc'], [0.12, 0.44, C.gold]]) Bd(loft([[y - 0.022, 0.018, 0.018, 0.2 - Math.abs(x) * 0.5, x], [y, 0.02, 0.02, 0.196 - Math.abs(x) * 0.5, x], [y + 0.05, 0.005, 0.005, 0.18 - Math.abs(x) * 0.5, x]], 5), c, wR);
    // wide sleeves that hang open, long grey hands
    each((k, s) => {
      Bd(loft([[0.4, 0.104, 0.112, 0, X(k, 0.4) + k * 0.012], [0.5, 0.078, 0.084, 0, X(k, 0.5)], [0.62, 0.066, 0.07, 0, X(k, 0.62)], [0.752, 0.06, 0.068, 0, X(k, 0.752)], [0.795, 0.036, 0.05, 0, X(k, 0.8)]], 9, { box: 0.05, open: true, wave: (a, i) => (i ? 0 : 0.02 * Math.cos(a * 3)) }), V1, wArm(s));
      Bd(inside(loft([[0.405, 0.094, 0.102, 0, X(k, 0.4) + k * 0.012], [0.5, 0.068, 0.074, 0, X(k, 0.5)], [0.62, 0.05, 0.052, 0, X(k, 0.62)]], 9, { open: true })), '#2b393b', wArm(s));
      Bd(loft([[0.33, 0.024, 0.03, 0.01, X(k, 0.36)], [0.36, 0.034, 0.04, 0.008, X(k, 0.36)], [0.42, 0.026, 0.03, 0.004, X(k, 0.42)], [0.56, 0.026, 0.028, 0, X(k, 0.56)]], 6), Q.skin, wArm(s));
      for (const f of [-1, 0, 1]) Bd(spike([X(k, 0.36) + f * 0.014, 0.345, 0.016], [X(k, 0.36) + f * 0.02, 0.29, 0.03], [X(k, 0.36) + f * 0.018, 0.24, 0.05], 0.01, 0.01, [X(k, 0.36), 0.33, -0.1], { n: 3 }), Q.skin, H.hands[s]);
    });
    // the dark under the veil, and her eyes
    Hd(loft([[0.83, 0.09, 0.08, 0.004], [0.95, 0.13, 0.12, 0], [1.1, 0.12, 0.11, 0]], 10), '#12181a');
    H.brows = [];
    H.lids = [];
    castEyes(H);
    // the veil: open in front, falling to the elbows
    const vr = [[0.52, 0.245, 0.225, -0.03, 0, 1.15], [0.7, 0.23, 0.21, -0.024, 0, 0.98], [0.86, 0.196, 0.18, -0.014, 0, 0.78], [1.0, 0.184, 0.176, -0.004, 0, 0.62], [1.12, 0.17, 0.168, 0, 0, 0.5]],
      wV = (x, y) => [[H.head, sm(0.72, 0.95, y)], [H.torso, 1 - sm(0.72, 0.95, y)]],
      VT = loft(vr, 12, { a0: 0.6, a1: TAU - 0.6, box: 0.05, wave: (a, i) => (i ? 0 : 0.022 * Math.sin(a * 6)) });
    Hd(VT, V3, { W: wV, jit: 0.12 });
    Hd(inside(VT), V2, { W: wV });
    Hd(loft([[1.1, 0.178, 0.178, 0], [1.13, 0.176, 0.176, 0], [1.24, 0.12, 0.12, -0.01], [1.42, 0.05, 0.05, -0.03], [1.52, 0.004, 0.004, -0.05]], 10), V3, { jit: 0.12 });
    // a crown of driftwood and reed over it
    Hd(loft([[1.108, 0.188, 0.188], [1.128, 0.194, 0.194], [1.148, 0.184, 0.184]], 10), '#7a6248');
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.2,
        h = 0.09 + 0.07 * ((i * 5) % 4) / 3;
      Hd(spike([Math.sin(a) * 0.186, 1.13, Math.cos(a) * 0.186], [Math.sin(a) * 0.215, 1.15 + h * 0.5, Math.cos(a) * 0.215], [Math.sin(a) * 0.235, 1.15 + h, Math.cos(a) * 0.235], 0.012, 0.012, CEN, { n: 3 }), i % 3 ? '#8a7050' : '#6f8a52');
    }
    // her staff, with the lantern hung from its crook
    rod(1, 0.019, -0.72, 0.86, '#6b5138');
    const hh = handP[1],
      sp = (x, y, z) => [hh[0] + x, hh[1] - 0.06 + y, hh[2] + 0.02 + z];
    held(1, spike(sp(0, 0, 0.84), sp(0, -0.14, 1.06), sp(0, -0.26, 0.86), 0.02, 0.018, sp(0.4, 0, 0.8), { n: 6, fat: 1 }), '#6b5138');
    const lz = z0 => T => T.map(t => t.map(q => sp(q[0], -0.25 - q[2], q[1] + z0)));
    held(1, lz(0.56)(loft([[0, 0.05, 0.05], [0.02, 0.064, 0.064], [0.035, 0.064, 0.064]], 6)), C.gold);
    held(1, lz(0.56)(loft([[0.18, 0.07, 0.07], [0.2, 0.066, 0.066], [0.25, 0.024, 0.024], [0.28, 0.008, 0.008]], 6)), C.gold);
    for (let i = 0; i < 3; i++) held(1, lz(0.56)(loft([[0.03, 0.006, 0.006, Math.cos((i / 3) * TAU) * 0.056, Math.sin((i / 3) * TAU) * 0.056], [0.18, 0.006, 0.006, Math.cos((i / 3) * TAU) * 0.056, Math.sin((i / 3) * TAU) * 0.056]], 4)), C.ink);
    {
      const p = sp(0, -0.25, 0.665);
      castFlame(H, [p[0] - hh[0], p[1] - hh[1], -(p[2] - hh[2])]);
    }
  }
  if (id === 'bertel') {
    legs({ trousers: '#4a4f58', boot: '#4a3a30' });
    shirt('#d9cdb6', '#b9ab90', '#4a4f58');
    const R = [[0.33, 0.232, 0.2, 0.004], [0.43, 0.232, 0.205, 0.012], [0.54, 0.222, 0.196, 0.012], [0.66, 0.198, 0.158, 0.002], [0.752, 0.168, 0.13, 0], [0.8, 0.112, 0.1, -0.004]],
      z = coat(R, C.navy, { dark: C.navyD, lining: C.navyD });
    const L = [];
    for (const y of [0.47, 0.56, 0.65]) L.push([-0.055, y], [0.055, y]);
    buttons(z, L, C.gold, 0.03, 0.03);
    collar('#40557f', C.navyD, { a: 0.62 });
    lapels('#40557f');
    pockets(z, 0.352, '#2f4061', '#40557f', { h: 0.09 });
    arms({ sleeve: C.navy, cuff: '#40557f' });
    face({ jaw: 1.04, nose: 1.35, noseCol: '#d98468', my: 0.898, mz: () => 0.176 });
    beardBlock(Q.hair, { lo: 0.79 });
    tache('#f3efe6', { z: 0.172, w: 1.05 });
    hair({ dome: false, lo: 0.92, a: 1.25 });
    cap('#2a3346', C.navy, { w: 1.06, h: 0.9, peak: C.ink });
    // the pipe
    const pi = [0.075, 0.905, 0.19];
    Hd(loft([[0.9, 0.006, 0.006, 0.18, 0.05], [0.906, 0.006, 0.006, 0.18, 0.05]], 4).concat(spike([0.04, 0.905, 0.17], [0.07, 0.895, 0.235], [0.078, 0.9, 0.26], 0.008, 0.008, [0, 2, 0], { n: 3, fat: 1 })), C.ink);
    Hd(loft([[0.885, 0.018, 0.018, 0.268, 0.08], [0.905, 0.026, 0.026, 0.268, 0.08], [0.945, 0.024, 0.024, 0.268, 0.08]], 7), '#6b4630');
    void pi;
    castSmoke(H);
  }
  if (id === 'maud') {
    legs({ boot: '#54423a', trousers: '#6a4d5c' });
    shirt('#d8cbb4');
    const R = [[0.1, 0.262, 0.25], [0.28, 0.232, 0.215], [0.45, 0.19, 0.17], [0.6, 0.18, 0.155], [0.74, 0.16, 0.13], [0.79, 0.105, 0.095]];
    const z = coat(R, '#7a5468', { dark: '#5f4052', lining: '#5f4052' });
    Bd(plate([[-0.1, 0.17], [0.1, 0.17], [0.092, 0.45], [-0.092, 0.45]], (x, y) => z(x, y) + 0.002, 0.01, { bev: 0.04 }), '#e4d8c0', wCloth);
    // a green shawl, crossed and knotted
    Bd(loft([[0.5, 0.245, 0.198, -0.01], [0.62, 0.23, 0.182, -0.006], [0.75, 0.182, 0.15, -0.002], [0.815, 0.112, 0.104, 0]], 11, { box: 0.12, wave: (a, i) => (i ? 0 : -0.07 * Math.max(0, Math.cos(a)) + 0.012 * Math.sin(a * 9)) }), '#5b7f63', (x, y) => [[H.torso, 1]]);
    Bd(plate([[-0.03, 0.55], [0.03, 0.55], [0.06, 0.44], [0.01, 0.47], [-0.05, 0.43]], (x, y) => 0.21, 0.026, { bev: 0.1 }), '#4c6d54', H.torso);
    arms({ sleeve: '#d8cbb4', cuff: '#7a5468', w: 0.95, hw: 0.95 });
    face({ jaw: 1, chin: 1.05, ears: false, nose: 0.95, my: 0.893, mw: 0.036, mouthEnd: 0.004 });
    // grey hair parted in the middle under a red headscarf
    each(k => lock([k * 0.004, 1.12, 0.145], [k * 0.09, 1.11, 0.165], [k * 0.155, 0.99, 0.07], 0.034, 0.02, null, { n: 5 }));
    Hd(loft([[0.87, 0.14, 0.13, -0.034, 0, 0.92], [0.98, 0.178, 0.168, -0.02, 0, 0.72], [1.08, 0.18, 0.174, -0.008, 0, 0.42], [1.1, 0.18, 0.174, -0.006, 0, 0.05]], 11, { a0: 0.8, a1: TAU - 0.8, box: 0.12 }), '#9c4334', { jit: 0.1 });
    Hd(loft([[1.085, 0.181, 0.175, -0.006], [1.15, 0.166, 0.16, -0.012], [1.21, 0.112, 0.108, -0.018], [1.235, 0.01, 0.01, -0.018]], 11, { box: 0.12 }), '#9c4334', { jit: 0.12 });
    each(k => lock([k * 0.012, 0.822, 0.13], [k * 0.05, 0.8, 0.165], [k * 0.075, 0.74, 0.155], 0.026, 0.014, '#86382b', { n: 3 }));
    Hd(loft([[0.808, 0.024, 0.02, 0.142], [0.836, 0.024, 0.02, 0.142]], 6), '#86382b');
    // the cat, black, not impressed
    const ct = [0.36, 0, 0.1],
      cb = '#3b3736',
      cw = '#e9e0cc';
    H.cat = {
      body: prop(ct, t => {
        t(loft([[0, 0.085, 0.1, 0.1, 0.36], [0.05, 0.095, 0.112, 0.095, 0.36], [0.14, 0.075, 0.085, 0.105, 0.36], [0.235, 0.05, 0.052, 0.13, 0.36]], 8, { box: 0.1 }), cb, { jit: 0.14 });
        t(loft([[0.06, 0.04, 0.02, 0.19, 0.36], [0.2, 0.034, 0.018, 0.176, 0.36]], 5), cw);
        for (const x of [0.32, 0.4]) t(loft([[0, 0.026, 0.034, 0.2, x], [0.025, 0.024, 0.03, 0.198, x], [0.11, 0.022, 0.022, 0.18, x]], 6), cb);
      }),
      head: prop([0.36, 0.25, 0.14], t => {
        t(loft([[0.225, 0.045, 0.042, 0.155, 0.36], [0.255, 0.074, 0.066, 0.15, 0.36], [0.31, 0.074, 0.064, 0.145, 0.36], [0.345, 0.05, 0.044, 0.14, 0.36]], 8, { box: 0.2 }), cb, { jit: 0.14 });
        for (const k of [-1, 1]) {
          t(spike([0.36 + k * 0.045, 0.325, 0.14], [0.36 + k * 0.056, 0.36, 0.14], [0.36 + k * 0.062, 0.392, 0.142], 0.026, 0.014, [0.36, 0.3, 0], { n: 3 }), cb);
          t(plate(rect(0.36 + k * 0.03, 0.293, 0.017, 0.022), () => 0.208, 0.008), '#d9c24a', { jit: 0 });
          t(plate(rect(0.36 + k * 0.03, 0.293, 0.006, 0.022), () => 0.212, 0.008), C.ink, { jit: 0 });
        }
        t(plate([[0.349, 0.272], [0.371, 0.272], [0.36, 0.262]], () => 0.213, 0.008), '#c98a80', { jit: 0 });
      }),
      tail: prop([0.36, 0.03, 0.0], t => t(spike([0.36, 0.03, 0.01], [0.36, 0.04, -0.2], [0.4, 0.26, -0.17], 0.022, 0.022, [0.36, 0, 0.3], { n: 6, fat: 1 }), cb, { jit: 0.14 }))
    };
  }
  if (id === 'ottilie') {
    legs({ trousers: '#5d5147', boot: '#4f3d32', bootTop: 0.25, bootCuff: '#6a5344' });
    shirt('#ece3d1', null, '#5d5147');
    const R = [[0.33, 0.214, 0.178], [0.46, 0.194, 0.162], [0.6, 0.186, 0.152], [0.72, 0.164, 0.134], [0.79, 0.115, 0.1]],
      z = coat(R, '#2f7d7a', { open: 0.034, dark: '#22605e', lining: '#22605e', hem: 0.03 });
    buttons((x, y) => z(0.05, y), [[0.05, 0.47], [0.05, 0.56], [0.05, 0.65]], C.gold, 0.022, 0.022);
    strips(z, 0.034, [0.32, 0.46, 0.6, 0.72], 0.03, '#3a8f8b');
    pockets(z, 0.35, '#2a716e', '#3a8f8b', { h: 0.085 });
    collar('#ece3d1', '#d2c6ae', { a: 0.6, h: 0.846, w: 0.98 });
    lapels('#ece3d1');
    Bd(plate([[-0.022, 0.775], [0.022, 0.775], [0.03, 0.62], [0, 0.59], [-0.03, 0.62]], (x, y) => 0.132 + 0.01 * Math.sin(y * 20), 0.014, { bev: 0.08 }), '#a8482f', H.torso);
    arms({ sleeve: '#ece3d1', cuff: '#ece3d1', w: 0.94, hw: 0.92 });
    const zf = face({ jaw: 0.97, chin: 0.96, nose: 1.1, shut: 0, lash: 0, my: 0.892, mw: 0.03, mouthEnd: -0.003 });
    // one lens, for the eye that still works
    {
      const T = [];
      for (let i = 0; i < 8; i++) {
        const p = (q, r) => [0.0715 + Math.cos((q / 8) * TAU) * r, 0.988 + Math.sin((q / 8) * TAU) * r];
        T.push(...plate([p(i, 0.038), p(i + 1, 0.038), p(i + 1, 0.049), p(i, 0.049)], () => zf(0.0715, 0.988) + 0.008, 0.01));
      }
      Hd(T, C.gold, { jit: 0 });
      Hd(spike([0.118, 0.97, 0.12], [0.15, 0.9, 0.12], [0.13, 0.8, 0.12], 0.004, 0.004, [0, 0.9, 0], { n: 5, fat: 1 }), C.gold);
    }
    hair({ lo: 0.96, a: 0.98 });
    fringe([[0.02, -0.12, 1.05, 0.04], [0.04, -0.05, 1.075, 0.036], [0.05, 0.12, 1.05, 0.042]]);
    // piled up on top, with two pens through it
    Hd(loft([[1.19, 0.07, 0.07, -0.03], [1.225, 0.112, 0.106, -0.034], [1.285, 0.108, 0.102, -0.036], [1.33, 0.05, 0.05, -0.034]], 8), Q.hair, { jit: 0.16 });
    Hd(loft([[-0.14, 0.007, 0.007], [0.14, 0.007, 0.007]], 5).map(t => t.map(q => [q[1], 1.27 + q[1] * 0.35 + q[0], -0.035 + q[2]])), '#efe7da');
    Hd(loft([[-0.14, 0.007, 0.007], [0.14, 0.007, 0.007]], 5).map(t => t.map(q => [q[1], 1.27 - q[1] * 0.4 + q[0], -0.03 + q[2]])), '#4a6a8a');
    // the Wren's old logbook, under her arm
    H.log = prop([-0.19, 0.6, 0.05], t => {
      t(loft([[0.5, 0.026, 0.1, 0.05, -0.2], [0.73, 0.026, 0.1, 0.05, -0.2]], 4, { box: 0.55 }), '#6b3f2a');
      t(loft([[0.505, 0.018, 0.106, 0.052, -0.2], [0.725, 0.018, 0.106, 0.052, -0.2]], 4, { box: 0.55 }), '#efe7d2');
    }, H.torso, hipP);
    H.log.position.set(-0.225 * Q.ws, Y(0.56) - hipP[1], -0.05);
  }
  if (id === 'fergus') {
    legs({ trousers: '#54503f', boot: '#453a30', bootTop: 0.24, bootCuff: '#5a4c3e' });
    shirt('#4f7355', null, '#54503f');
    // a thick green jumper, ribbed at the hem, and an oilskin over one shoulder of the wrong size
    const R = [[0.385, 0.176, 0.152], [0.42, 0.186, 0.16], [0.56, 0.19, 0.16], [0.7, 0.182, 0.146], [0.76, 0.16, 0.128], [0.8, 0.11, 0.1]],
      z = coat(R, '#4f7355', { band: '#3f5e45', bandH: 0.04, dark: '#3f5e45' });
    for (const y of [0.53, 0.6]) {
      const L = [];
      for (let i = -3; i < 3; i++) L.push(...plate([[i * 0.05, y], [i * 0.05 + 0.025, y + 0.03], [i * 0.05 + 0.05, y], [i * 0.05 + 0.025, y - 0.012]], (x, yy) => z(x, yy) + 0.001, 0.006));
      Bd(L, '#d9cfb4', wT);
    }
    Bd(loft([[0.765, 0.128, 0.115, 0.004], [0.8, 0.134, 0.12, 0.004], [0.85, 0.116, 0.108, 0.004]], 9), '#3f5e45', H.torso);
    arms({ sleeve: '#6d6047', cuff: '#82735a' });
    face({ jaw: 1.02, nose: 1.2, noseCol: '#dd8f72', my: 0.898, mz: () => 0.174 });
    beardBlock(Q.hair, { lo: 0.75, w: 0.98 });
    each(k => lock([k * 0.05, 0.83, 0.12], [k * 0.05, 0.75, 0.16], [k * 0.02, 0.66, 0.12], 0.05, 0.04, '#97502f', { n: 4, fat: 0.9 }));
    tache('#b9683f', { z: 0.17, w: 1.12 });
    hair({ dome: false, lo: 0.9, a: 1.2, flare: 0.006 });
    {
      const J2 = [[0.35, 0.226, 0.186], [0.43, 0.218, 0.178], [0.56, 0.208, 0.17], [0.67, 0.196, 0.154], [0.752, 0.172, 0.134], [0.8, 0.116, 0.103]],
        zj = coat(J2, '#6d6047', { open: 0.09, dark: '#574c38', lining: '#574c38' });
      strips(zj, 0.086, [0.337, 0.43, 0.56, 0.67, 0.752], 0.034, '#82735a');
      pockets(zj, 0.36, '#645840', '#82735a', { h: 0.1 });
      collar('#82735a', '#574c38');
      lapels('#82735a');
    }
    // a flat cap of tweed
    Hd(loft([[1.05, 0.172, 0.166, -0.004], [1.075, 0.19, 0.196, 0.012], [1.115, 0.2, 0.212, 0.014], [1.16, 0.15, 0.156, 0.0], [1.185, 0.01, 0.01, -0.01]], 11, { box: 0.08 }), '#8a7a58', { jit: 0.16 });
    Hd(loft([[1.085, 0.13, 0.03, 0.2], [1.062, 0.13, 0.055, 0.205], [1.054, 0.12, 0.04, 0.2]], 8), '#6d6047');
    // the stick
    rod(1, 0.017, -0.66, 0.05, '#6b4a30');
    held(1, loft([[-0.03, 0.022, 0.022], [0.03, 0.026, 0.024]], 6).map(t => t.map(q => [handP[1][0] + q[0], handP[1][1] - 0.06 + q[2], handP[1][2] + 0.075 + q[1]])), '#855c3b');
  }
  if (id === 'yiannis') {
    legs({ trousers: '#3f4a55', boot: '#3b302a' });
    shirt('#e4dac6', null, '#3f4a55');
    const R = [[0.385, 0.17, 0.145], [0.47, 0.182, 0.152], [0.62, 0.186, 0.152], [0.73, 0.168, 0.134], [0.785, 0.112, 0.1]],
      z = coat(R, '#e4dac6', { open: y => (y > 0.7 ? 0.05 : 0.008), dark: '#cabfa8', lining: '#cabfa8' });
    // a smith's leather apron
    Bd(plate([[-0.115, 0.23], [0.115, 0.23], [0.13, 0.46], [0.096, 0.64], [-0.096, 0.64], [-0.13, 0.46]], (x, y) => (y < 0.4 ? 0.155 + (0.4 - y) * 0.1 - Math.abs(x) * 0.12 : z(x, y) + 0.004), 0.014, { bev: 0.02 }), '#7d4f31', wCloth, { jit: 0.05 });
    Bd(plate(rect(0, 0.37, 0.12, 0.07), (x, y) => 0.172 + (0.4 - y) * 0.1, 0.012, { bev: 0.06 }), '#69401f', wCloth);
    each(k => Bd(spike([k * 0.085, 0.635, 0.152], [k * 0.105, 0.76, 0.18], [k * 0.07, 0.81, -0.02], 0.013, 0.008, [0, 0.6, 0], { n: 5, fat: 1 }), '#5a3820', H.torso));
    belt(R, 0.474, 0.05, '#5a3820', C.gold);
    collar('#e4dac6', '#cabfa8', { a: 0.66, h: 0.84 });
    lapels('#e4dac6');
    arms({ sleeve: '#e4dac6', short: 0.6, w: 1.05, hw: 1.06, hand: '#e8dcc2' });
    // the hands in bandages, scorched at the edges
    each((k, s) => {
      for (const [y, c] of [[0.405, '#cdbb98'], [0.435, '#e8dcc2'], [0.462, '#cdbb98']]) Bd(loft([[y - 0.015, 0.046, 0.05, 0.004, X(k, y)], [y, 0.05, 0.054, 0.004, X(k, y)], [y + 0.013, 0.046, 0.05, 0.004, X(k, y)]], 7), c, H.elbows[s]);
      Bd(plate([[X(k, 0.34) - 0.018, 0.325], [X(k, 0.34) + 0.02, 0.33], [X(k, 0.34) + 0.012, 0.356], [X(k, 0.34) - 0.012, 0.35]], () => 0.058, 0.01), '#8a4a34', H.hands[s]);
    });
    face({ jaw: 1.04, chin: 1.12, nose: 1.3, my: 0.888, mz: () => 0.152 });
    tache(Q.hair, { w: 1.18, up: 0.028, z: 0.158 });
    // stubble
    Hd(loft([[0.822, 0.1, 0.094, 0.016], [0.87, 0.143, 0.135, 0.005], [0.912, 0.146, 0.139, 0.003]], 14, { box: HBX }), '#99643f', { jit: 0.05 });
    hair({ dome: false, lo: 0.95, a: 1.15 });
    // a red cloth tied round his head
    Hd(loft([[1.05, 0.17, 0.164, -0.004], [1.09, 0.174, 0.168, -0.006], [1.15, 0.158, 0.152, -0.012], [1.2, 0.1, 0.096, -0.016], [1.215, 0.01, 0.01, -0.016]], 11, { box: 0.14 }), '#a5482f', { jit: 0.14 });
    each(k => lock([k * 0.01, 1.06, -0.17], [k * 0.05, 1.04, -0.24], [k * 0.07, 0.96, -0.24], 0.028, 0.014, '#8c3a28', { n: 3 }));
  }
  if (id === 'nell') {
    legs({ boot: '#c98f8a', trousers: '#dcd3c2', sole: '#a87270' });
    shirt('#efe7da');
    // a nightgown, and the whole blanket with it
    coat([[0.09, 0.25, 0.235], [0.3, 0.215, 0.2], [0.5, 0.17, 0.155], [0.76, 0.14, 0.12]], '#e6ddcc', { dark: '#cfc4af', band: '#9db6c9' });
    const R = [[0.2, 0.28, 0.255, -0.02], [0.4, 0.26, 0.225, -0.015], [0.6, 0.24, 0.195, -0.008], [0.752, 0.19, 0.155, -0.004], [0.835, 0.125, 0.115, -0.004]];
    const z = coat(R, '#6f86a8', { open: y => 0.03 + Math.max(0, 0.6 - y) * 0.28, dark: '#566c8c', lining: '#8ea3c0', W: (x, y) => (y > 0.44 ? [[H.torso, 1]] : wCloth(x, y, -0.1)) });
    // patches
    for (const [x, y, c] of [[-0.15, 0.5, '#c98f5a'], [0.16, 0.36, '#b4604f'], [0.13, 0.62, '#d8c48a']]) Bd(plate(rect(x, y, 0.062, 0.062), (a, b) => z(a, b) + 0.002, 0.008, { bev: 0.06 }), c, wCloth);
    arms({ sleeve: '#6f86a8', w: 0.92, hw: 0.9 });
    const zf = face({ jaw: 1, chin: 1.02, nose: 0.8, shut: 2, my: 0.892, mw: 0.028, mouthEnd: 0.004, browIn: 0.006 });
    void zf;
    hair({ lo: 0.9, a: 1.0, flare: 0.014 });
    fringe([[-0.03, -0.11, 1.03, 0.044], [0.0, -0.03, 1.05, 0.04], [0.03, 0.06, 1.04, 0.042], [0.05, 0.13, 1.02, 0.04]]);
    // a nightcap that falls to one side
    Hd(loft([[1.08, 0.196, 0.19, -0.004], [1.115, 0.208, 0.202, -0.004], [1.15, 0.194, 0.188, -0.004]], 11), '#efe7da');
    Hd(loft([[1.135, 0.192, 0.186, -0.004], [1.24, 0.15, 0.146, -0.01, -0.01], [1.27, 0.12, 0.118, -0.012, -0.016]], 11), (x, y) => cl('#9db6c9'), { jit: 0.1 });
    Hd(spike([0, 1.23, -0.01], [-0.06, 1.47, -0.03], [-0.27, 1.16, -0.04], 0.15, 0.14, [0, 0.4, 0], { n: 6, fat: 1 }), (x, y) => cl(Math.floor((x + 1) * 14) % 2 ? '#9db6c9' : '#7f9cb4'), { jit: 0.08 });
    Hd(loft([[1.06, 0.01, 0.01, -0.04, -0.255], [1.085, 0.036, 0.036, -0.04, -0.255], [1.12, 0.036, 0.036, -0.04, -0.255], [1.145, 0.01, 0.01, -0.04, -0.255]], 7), '#efe7da');
  }
  if (id === 'sigrun') {
    legs({ trousers: '#5a4a3c', boot: '#6b5440', bootTop: 0.28, bootCuff: '#e6dcc8' });
    shirt('#7a3f36', null, '#5a4a3c');
    const FUR = '#e2d7c1',
      R = [[0.28, 0.236, 0.206], [0.43, 0.21, 0.18], [0.56, 0.206, 0.176], [0.68, 0.198, 0.158], [0.76, 0.17, 0.132], [0.8, 0.112, 0.1]],
      z = coat(R, '#8a5a3c', { dark: '#6d4530', lining: FUR });
    // fur along the hem and down the front, toggles of bone
    Bd(loft([[0.262, 0.238, 0.208], [0.285, 0.254, 0.224], [0.318, 0.25, 0.22], [0.332, 0.226, 0.198]], 12, { box: 0.2 }), FUR, wCloth, { jit: 0.14 });
    Bd(plate([[-0.03, 0.33], [0.03, 0.33], [0.034, 0.56], [0.03, 0.77], [-0.03, 0.77], [-0.034, 0.56]], (x, y) => z(x, y) + 0.002, 0.018, { bev: 0.05 }), FUR, wCloth, { jit: 0.1 });
    for (const y of [0.44, 0.55, 0.66]) Bd(plate(rect(0, y, 0.09, 0.018), (a, b) => z(a, b) + 0.02, 0.014, { bev: 0.1 }), '#f4efe2', wT);
    arms({ sleeve: '#8a5a3c', cuff: FUR, w: 1.08, hand: '#6d4530' });
    pockets(z, 0.35, '#7d5136', FUR, { h: 0.09 });
    // a hood of thick fur thrown back
    Bd(loft([[0.755, 0.18, 0.15, -0.01], [0.8, 0.215, 0.185, -0.03], [0.86, 0.2, 0.17, -0.036], [0.875, 0.14, 0.12, -0.02]], 12, { box: 0.05, wave: a => -0.03 * Math.max(0, Math.cos(a)) }), FUR, H.torso, { jit: 0.16 });
    face({ jaw: 0.96, chin: 1.04, nose: 0.95, lash: 1, eye: '#2f4256', freckles: '#d08e6c', my: 0.892, mw: 0.038, mouthEnd: 0.004 });
    hair({ dome: false, lo: 0.95, a: 0.95 });
each(k => lock([k * 0.1, 1.06, 0.15], [k * 0.15, 1.03, 0.16], [k * 0.155, 0.95, 0.12], 0.036, 0.026, null, { n: 3 }));
    // two braids over the shoulders
    each(k => {
      for (let i = 0; i < 6; i++) {
        const y = 0.94 - i * 0.05,
          w = 0.046 - i * 0.003,
          x = k * (0.15 + 0.01 * i) + (i % 2 ? 0.006 : -0.006),
          zz = 0.06 + Math.min(3, i) * 0.03;
        Hd(loft([[y - 0.046, w * 0.6, w * 0.6, zz + 0.004, x], [y - 0.02, w, w * 0.9, zz, x], [y + 0.006, w * 0.62, w * 0.6, zz - 0.004, x]], 6), Q.hair, { W: (a, b) => [[H.head, sm(0.78, 0.92, b)], [H.torso, 1 - sm(0.78, 0.92, b)]], jit: 0.14 });
      }
    });
    // a round fur hat
    Hd(loft([[1.05, 0.176, 0.17, -0.004], [1.075, 0.222, 0.216, -0.004], [1.125, 0.224, 0.218, -0.004], [1.16, 0.196, 0.19, -0.006]], 12), FUR, { jit: 0.18 });
    Hd(loft([[1.14, 0.192, 0.186, -0.006], [1.215, 0.168, 0.164, -0.008], [1.268, 0.09, 0.088, -0.01], [1.28, 0.01, 0.01, -0.01]], 10), '#8a5a3c', { jit: 0.12 });
    // the dog: big, grey and white, and glad to see you
    const dx = -0.46,
      dg = '#8f8b86',
      dw = '#efe9dd';
    H.dog = {
      body: prop([dx, 0.26, 0], t => {
        const L = (z0, rx, ry, y) => [z0, rx, ry, y];
        // (lofted along z: rings turned on their side)
        const lay = (R2, n, col, o) => t(loft(R2.map(r => [r[0], r[1], r[2], 0]), n, o).map(q => q.map(p => [dx + p[0], (r => r)(0.3) + p[2], p[1]])).map(q => [q[0], q[2], q[1]]), col, { jit: 0.14 });
        lay([L(-0.22, 0.07, 0.08), L(-0.16, 0.105, 0.105), L(0.02, 0.112, 0.112), L(0.16, 0.12, 0.13), L(0.23, 0.07, 0.08)], 8, dg);
        t(loft([[0.17, 0.05, 0.04, 0.2, dx], [0.3, 0.085, 0.05, 0.215, dx], [0.4, 0.06, 0.05, 0.2, dx]], 7), dw, { jit: 0.1 });
        for (const [x, z0, h] of [[-0.065, 0.15], [0.065, 0.15], [-0.065, -0.15], [0.065, -0.15]]) {
          void h;
          t(loft([[0, 0.036, 0.05, z0 + 0.012, dx + x], [0.035, 0.034, 0.046, z0 + 0.01, dx + x], [0.06, 0.028, 0.03, z0, dx + x], [0.26, 0.042, 0.048, z0, dx + x]], 7, { box: 0.1 }), (a, y) => cl(y < 0.09 ? dw : dg));
        }
      }),
      head: prop([dx, 0.42, 0.2], t => {
        t(loft([[0.36, 0.06, 0.07, 0.24, dx], [0.42, 0.095, 0.09, 0.24, dx], [0.51, 0.094, 0.085, 0.235, dx], [0.555, 0.06, 0.056, 0.225, dx]], 9, { box: 0.18 }), dg, { jit: 0.12 });
        t(loft([[0.395, 0.034, 0.07, 0.32, dx], [0.42, 0.048, 0.08, 0.32, dx], [0.462, 0.04, 0.066, 0.31, dx]], 8, { box: 0.25 }), dw);
        t(plate(rect(dx, 0.456, 0.036, 0.026), () => 0.385, 0.016), C.ink, { jit: 0 });
        for (const k of [-1, 1]) {
          t(plate(rect(dx + k * 0.042, 0.488, 0.018, 0.026), () => 0.316, 0.008), C.ink, { jit: 0 });
          t(plate(rect(dx + k * 0.044, 0.516, 0.024, 0.012), () => 0.312, 0.008), dw, { jit: 0 });
          t(spike([dx + k * 0.06, 0.535, 0.22], [dx + k * 0.08, 0.59, 0.22], [dx + k * 0.082, 0.625, 0.23], 0.032, 0.018, [dx, 0.5, 0.1], { n: 3 }), '#75716c');
        }
        t(plate([[dx - 0.014, 0.4], [dx + 0.014, 0.4], [dx + 0.012, 0.355], [dx - 0.012, 0.355]], () => 0.385, 0.01), '#d98078', { jit: 0 });
      }),
      tail: prop([dx, 0.36, -0.2], t => t(spike([dx, 0.35, -0.2], [dx, 0.48, -0.36], [dx, 0.6, -0.18], 0.045, 0.045, [dx, 0.3, 0.2], { n: 6, fat: 0.8 }), (x, y) => cl(y > 0.5 ? dw : dg), { jit: 0.14 }))
    };
  }
  if (id === 'mapmaker') {
    legs({ trousers: '#6a5a48', boot: '#4f3e33' });
    shirt('#efe7da', null, '#6a5a48');
    const R = [[0.17, 0.236, 0.21], [0.3, 0.212, 0.186], [0.45, 0.19, 0.166], [0.6, 0.182, 0.152], [0.74, 0.166, 0.13], [0.8, 0.112, 0.1]],
      z = coat(R, '#9c6f4a', { open: 0.055, dark: '#7f5839', lining: '#d8c49a' });
    strips(z, 0.05, [0.16, 0.3, 0.45, 0.6, 0.74], 0.03, '#b08258');
    // a plum waistcoat with a watch chain
    Bd(plate([[-0.07, 0.44], [0.07, 0.44], [0.07, 0.68], [0, 0.6], [-0.07, 0.68]], (x, y) => front(TR, 0.18)(x, y) + 0.004, 0.012), '#74495a', wT);
    Bd(spike([-0.055, 0.54, 0.146], [0, 0.49, 0.17], [0.055, 0.54, 0.146], 0.006, 0.006, [0, 0.5, 0], { n: 5, fat: 1 }), C.gold, wT);
    collar('#b08258', '#7f5839', { a: 0.72 });
    lapels('#b08258');
    pockets(z, 0.3, '#90643f', '#b08258');
    arms({ sleeve: '#9c6f4a', cuff: '#b08258', w: 0.95 });
    // ink on his fingers
    each((k, s) => Bd(plate(rect(X(k, 0.32), 0.318, 0.03, 0.026), () => 0.052, 0.012), '#33456b', H.hands[s]));
    const zf = face({ jaw: 0.96, nose: 1.1, noseCol: '#d8906c', brow: '#f1ede4', browIn: 0.006, my: 0.893, mw: 0.03, mz: (x, y) => 0.15, mouthEnd: 0.006 });
    specs(zf, C.gold, 0.036);
    tache('#f1ede4', { z: 0.156, w: 0.9 });
    // bald on top, white wool round the sides
    Hd(loft([[1.1, 0.149, 0.143, 0], [1.15, 0.135, 0.13, -0.004], [1.195, 0.09, 0.088, -0.006], [1.212, 0.01, 0.01, -0.006]], 14, { box: 0.16 }), Q.skin, { jit: 0.05 });
    each(k => {
      for (const [x, y, zz, r] of [[0.158, 1.03, -0.03, 0.044], [0.17, 0.985, -0.06, 0.044], [0.15, 1.06, -0.09, 0.044], [0.12, 1.0, -0.14, 0.05], [0.045, 1.02, -0.155, 0.05]]) Hd(loft([[y - r, r * 0.4, r * 0.4, zz, k * x], [y - r * 0.4, r, r, zz, k * x], [y + r * 0.4, r, r, zz, k * x], [y + r, r * 0.4, r * 0.4, zz, k * x]], 6), Q.hair, { jit: 0.14 });
    });
    // rolled charts in a case on his back, and one in the hand
    for (const [x, h, c] of [[-0.05, 0.98, '#efe0bd'], [0.0, 1.05, '#e6d3a8'], [0.05, 0.94, '#f2e6c8']]) Bd(loft([[0.45, 0.024, 0.024, -0.215, x], [h, 0.024, 0.024, -0.2, x * 1.5]], 7), c, H.torso);
    Bd(loft([[0.42, 0.08, 0.05, -0.212], [0.44, 0.092, 0.058, -0.212], [0.66, 0.096, 0.062, -0.206], [0.68, 0.088, 0.054, -0.206]], 9), '#6b4630', H.torso);
    H.chart = prop([0, 0, 0], t => {
      t(plate([[-0.15, -0.095], [0.15, -0.095], [0.15, 0.095], [-0.15, 0.095]], (x, y) => 0.012 * Math.cos(x * 16), 0.004, { deep: 0.004 }), '#f0e2bf', { jit: 0.04 });
      for (const k of [-1, 1]) t(loft([[-0.105, 0.014, 0.014, 0.006, k * 0.152], [0.105, 0.014, 0.014, 0.006, k * 0.152]], 6), '#e2cf9f');
      t(plate([[-0.08, -0.02], [-0.03, -0.05], [0.0, -0.01], [-0.04, 0.04], [-0.09, 0.03]], () => 0.014, 0.003), '#8fae7a', { jit: 0 });
      t(plate([[0.05, 0.02], [0.1, 0.01], [0.09, 0.06], [0.05, 0.06]], () => 0.012, 0.003), '#8fae7a', { jit: 0 });
      t(plate([[0.02, -0.06], [0.034, -0.05], [0.1, -0.04], [0.09, -0.052]], () => 0.012, 0.003), '#c8432f', { jit: 0 });
    }, H.torso, O0);
    H.chart.position.set(0, Y(0.55) - hipP[1], -0.36);
    H.chart.rotation.x = -0.75;
  }
  // (his colours are weathered: nothing here is brighter than his coat)
  if (!sea)
    for (let i = 0; i < M.c.length; i += 3) {
      const l = M.c[i] * 0.3 + M.c[i + 1] * 0.59 + M.c[i + 2] * 0.11;
      for (let q = 0; q < 3; q++) M.c[i + q] = (l + (M.c[i + q] - l) * 0.88) * 0.97;
    }
  // ---- one mesh, one skeleton ----
  const g = meshOf(M);
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(M.si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(M.sw, 4));
  const m = new THREE.SkinnedMesh(g, mat);
  m.frustumCulled = false;
  m.userData.noPoly = true;
  m.add(H.body);
  H.flip.add(m);
  H.g.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(bones));
  H.mesh = m;
  H.p = castPose();
  // the pose now and the pose wanted, bone by bone
  H.pose = {};
  return H;
}
CAST_DEF.pipsea = Object.assign({}, CAST_DEF.pip);
// Pip, made of the sea: deep water in the shade, light moving inside her like the sun under the waves
function castSeaMat(L) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.userData.noPoly = true;
  L.seaT = { value: 0 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, L.u, { uCastT: L.seaT });
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying vec3 vCapW; varying vec3 vCapN; varying vec3 vCapP;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  vCapP=position; vCapW=(modelMatrix*vec4(transformed,1.0)).xyz; vCapN=inverseTransformDirection(transformedNormal,viewMatrix);');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uCastT; uniform vec3 uSunW; varying vec3 vCapW; varying vec3 vCapN; varying vec3 vCapP;\nvoid main() {').replace(
      '#include <opaque_fragment>',
      `{ vec3 N=normalize(vCapN), V=normalize(cameraPosition-vCapW); if(dot(N,V)<0.0) N=-N;
    float a=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11)), nl=0.5+0.5*dot(N,uSunW), up=0.5+0.5*N.y;
    vec3 c=mix(vec3(0.01,0.07,0.16),vec3(0.07,0.42,0.52),0.15+0.85*sqrt(a))*(0.4+0.75*nl)+vec3(0.02,0.07,0.09)*up;
    // the light inside: nets of it, drifting up through her
    vec3 p=vCapP*vec3(15.0,11.0,15.0); p.y-=uCastT*1.1; float w=sin(p.x+sin(p.y*1.3+uCastT))+sin(p.y*1.7+sin(p.z*1.2-uCastT*0.7))+sin(p.z*1.1+p.x*0.6+uCastT*0.5);
    float net=1.0-smoothstep(0.0,0.42,abs(w-0.4)); c+=vec3(0.35,0.85,0.8)*net*(0.3+0.2*sin(uCastT*0.8));
    float rim=pow(1.0-max(dot(N,V),0.0),2.2); c+=vec3(0.45,0.9,0.95)*rim*0.7;
    c=mix(c,vec3(0.8,1.0,0.98),0.75*(1.0-smoothstep(0.0,0.09,vCapP.y)));   // foam where she stands
    if(a<0.06) c=vec3(0.86,1.0,0.98);                                         // her eyes shine
    outgoingLight=c; }
#include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => 'cast-sea';
  return m;
}
// ---------- in the game ----------
const CAST = { live: [], t: null, v: null };
function castFigure(id) {
  const H = castBuild(id),
    g = new THREE.Group();
  H.g.rotation.y = Math.PI;
  g.add(H.g);
  g.rotation.order = 'YXZ';
  g.userData.H = H;
  CAST.live.push(g);
  return g;
}
// act: idle, wave, talk, point, reach, joy, sad, helm, sit, hold. secs: how long, then back to idle (leave out: until told otherwise)
function castAct(g, act, secs) {
  const H = g && g.userData.H;
  if (!H) return;
  if (H.p.act !== act) H.p.at = 0;
  H.p.act = act;
  H.p.left = secs || Infinity;
}
// look at a place in the world ({x, y, z}), or null: at nothing special
function castLook(g, p) {
  if (g && g.userData.H) g.userData.H.p.look = p;
}
const castSeen = g => {
  let o = g;
  for (; o.parent; o = o.parent) if (!o.visible) return false;
  return o.visible && (typeof scene === 'undefined' || o === scene);
};
// one step of somebody's life
function castTick(H, dt) {
  const p = H.p,
    P = {},
    s = Math.sin;
  p.t += dt;
  p.at = (p.at || 0) + dt;
  p.left -= dt;
  if (p.left < 0) {
    p.act = p.back || 'idle'; // (back to the rail or the helm, if that is where they were)
    p.back = null;
    p.left = Infinity;
    p.at = 0;
  }
  const t = p.t,
    A = p.act,
    set = (b, x, y, z) => (P[b] = [x || 0, y || 0, z || 0]),
    // an arm: how far forward, how far out to the side, how bent
    arm = (i, f, o, e, tw) => {
      set('arms' + i, f, tw || 0, (i ? 1 : -1) * o);
      set('elbows' + i, e, 0, 0);
    };
  let lift = 0,
    look = p.look,
    ly = 0.2 * s(t * 0.31),
    lx = 0.03 * s(t * 0.8),
    smile = 0,
    worry = 0,
    lid = 0,
    mouth = 0;
  const br = s(t * 1.7);
  // standing: weight on one leg, breathing
  set('torso', -0.015 * br, 0.03 * s(t * 0.5), 0.012 * s(t * 0.9));
  set('hips', 0, 0.02 * s(t * 0.4), 0);
  set('legs0', 0, 0, -0.03);
  set('legs1', 0, 0, 0.03);
  set('knees0');
  set('knees1');
  arm(0, 0.05 + 0.03 * br, 0.12, 0.18);
  arm(1, 0.05 - 0.03 * br, 0.12, 0.18);
  const ctx = { t, s, P, set, arm, br, p, dt };
  const hb = castHabit[H.id];
  if (hb) {
    const r = hb(H, ctx, A) || {};
    if (r.ly !== undefined) ly = r.ly;
    if (r.lx !== undefined) lx = r.lx;
    if (r.noLook) look = null;
    lift += r.lift || 0;
    smile = r.smile || 0;
    worry = r.worry || 0;
    lid = r.lid || 0;
    mouth = r.mouth || 0;
  }
  // which arm is free (the other holds something)
  const f = H.id === 'fergus' || H.id === 'witch' ? 0 : 1,
    sg = f ? 1 : -1;
  if (A === 'wave') {
    set('arms' + f, 0.35, 0, sg * (2.45 + 0.12 * s(t * 9)));
    set('elbows' + f, 0.2, 0, sg * (0.35 + 0.35 * s(t * 9)));
    smile = Math.max(smile, 1);
    lift += 0.006 * Math.abs(s(t * 4.5));
  } else if (A === 'talk') {
    const q = s(t * 2.3) * s(t * 1.1 + 1);
    set('arms' + f, 0.5 + 0.25 * q, 0, sg * (0.25 + 0.1 * s(t * 1.9)));
    set('elbows' + f, 1.0 + 0.35 * s(t * 2.9), 0, 0);
    P.torso[1] += 0.06 * q;
    lx += 0.07 * s(t * 3.1);
    mouth = s(t * 11) + s(t * 7.3) > 0.1 ? 1 : 0;
  } else if (A === 'point') {
    set('arms' + f, 1.5 + 0.03 * s(t * 5), 0, sg * 0.05);
    set('elbows' + f, 0.05, 0, 0);
    P.torso[0] = -0.12;
    worry = 1;
    mouth = p.at < 1.2 ? 1 : 0;
  } else if (A === 'reach') {
    arm(0, 1.25 + 0.05 * s(t * 1.3), 0.12, 0.2);
    arm(1, 1.25 + 0.05 * s(t * 1.3 + 0.4), 0.12, 0.2);
    P.torso[0] = -0.1;
    smile = 0.6;
  } else if (A === 'joy') {
    // jumping up and down, arms in the air
    const j = Math.abs(s(t * 5.5));
    lift += 0.11 * j;
    arm(0, 0.4, 2.3 + 0.3 * s(t * 11), 0.3);
    arm(1, 0.4, 2.3 - 0.3 * s(t * 11), 0.3);
    for (const i of [0, 1]) {
      set('legs' + i, 0.55 * (1 - j), 0, (i ? 1 : -1) * 0.06);
      set('knees' + i, -1.0 * (1 - j), 0, 0);
    }
    lift -= 0.035 * (1 - j);
    smile = 1;
    lx = -0.2;
  } else if (A === 'sad') {
    // it all goes out of them
    arm(0, 0.02, 0.06, 0.08);
    arm(1, 0.55, 0.0, 1.5);
    P.torso[0] = -0.16;
    lx = 0.3;
    lid = 0.4;
    worry = 1;
  } else if (A === 'helm') {
    // on her feet at the tiller, looking ahead, riding the swell
    arm(1, 0.15, 0.55 + 0.06 * s(t * 0.9), 0.25);
    arm(0, 0.35, 0.3, 0.9);
    set('legs0', 0.12, 0, -0.12);
    set('legs1', -0.1, 0, 0.12);
    set('knees0', -0.16);
    P.torso[2] = 0.05 * s(t * 0.9);
    smile = Math.max(smile, 0.4);
  } else if (A === 'sit') {
    for (const i of [0, 1]) {
      set('legs' + i, 1.45, 0, (i ? 1 : -1) * -0.1);
      set('knees' + i, -1.5);
    }
    lift = -H.hipY + 0.06;
  }
  // the head follows what they look at; the shoulders come along a little
  if (look) {
    const v = CAST.v || (CAST.v = new THREE.Vector3());
    H.head.getWorldPosition(v);
    const dx = look.x - v.x,
      dz = look.z - v.z,
      dy = (look.y === undefined ? v.y : look.y) - v.y,
      q = CAST.q || (CAST.q = new THREE.Quaternion());
    H.g.getWorldQuaternion(q);
    v.set(dx, 0, dz).applyQuaternion(q.invert());
    const a = Math.atan2(-v.x, -v.z);
    if (Math.abs(a) < 2.2) {
      ly = Math.max(-1.05, Math.min(1.05, a)) + 0.04 * s(t * 0.6);
      lx += Math.max(-0.5, Math.min(0.5, -Math.atan2(dy, Math.hypot(dx, dz))));
    }
  }
  const e6 = 1 - Math.exp(-dt * 5);
  p.lookY += (ly - p.lookY) * e6;
  p.lookX += (lx - p.lookX) * e6;
  set('head', -p.lookX, p.lookY * 0.7, (P.head ? P.head[2] : 0) + 0.05 * p.lookY);
  set('neck', 0, p.lookY * 0.3, 0);
  P.torso[1] += p.lookY * 0.12;
  // glide to the pose
  const e = 1 - Math.exp(-dt * (A === 'joy' || A === 'wave' ? 16 : 7));
  for (const k in P) {
    const b = /\d$/.test(k) ? H[k.slice(0, -1)][+k.slice(-1)] : H[k];
    b.rotation.x += (P[k][0] - b.rotation.x) * e;
    b.rotation.y += (P[k][1] - b.rotation.y) * e;
    b.rotation.z += (P[k][2] - b.rotation.z) * e;
  }
  H.body.position.y += (lift - H.body.position.y) * (1 - Math.exp(-dt * 18));
  // hem and hair in the wind (0 calm ... 1.5 a gale), and with every turn
  const w = p.wind,
    ty = Math.max(-1, Math.min(1, (p.lookY - (p.ly0 || 0)) / Math.max(dt, 0.008) / 4));
  p.ly0 = p.lookY;
  p.sw = (p.sw || 0) + (ty - (p.sw || 0)) * Math.min(1, dt * 4);
  const cloth = H.id === 'witch' ? 0.45 : 0.6;
  H.hem.rotation.x = cloth * w * (0.1 * s(t * 2.1) + 0.05 * s(t * 5.3)) - 0.05 * w;
  H.hem.rotation.z = cloth * w * (0.09 * s(t * 1.6 + 1) + 0.04 * s(t * 4.7)) + 0.1 * p.sw;
  H.tail.forEach((b, i) => {
    b.rotation.x = -0.12 * w + (0.05 + 0.09 * w) * s(t * (1.5 + w) - i * 0.9) + 0.25 * p.lookX * (i ? 0 : 1);
    b.rotation.z = (0.04 + 0.12 * w) * s(t * (1.2 + w * 0.8) - i * 0.8 + 1) - 0.3 * p.sw;
  });
  // the face
  p.blinkT -= dt;
  if (p.blinkT < 0) {
    p.blinkT = 1.8 + Math.random() * 4;
    p.blink = 0.15;
  }
  p.blink = Math.max(0, p.blink - dt);
  const L = p.blink > 0 ? 1 : lid;
  H.lids.forEach(l => {
    castShow(l, L > 0.2);
    if (L > 0.2 || !l.isBone) l.scale.y = Math.max(0.05, L);
  });
  p.worry += (worry - p.worry) * e6;
  H.brows.forEach((b, i) => {
    b.rotation.z = (i ? 1 : -1) * 0.3 * p.worry * (H.id === 'vane' && A !== 'sad' ? -0.7 : 1);
    b.position.y = b.userData.y0 + 0.008 * (smile - p.worry * 0.4) + (mouth ? 0.004 : 0);
  });
  if (H.mouth) {
    const grin = !mouth && smile > 0.7;
    castShow(H.open, !!mouth);
    castShow(H.smile, grin);
    castShow(H.mouth, !mouth && !grin);
  }
  if (H.light.seaT) H.light.seaT.value = t;
}
// ---------- everybody's habit (what they do when nobody asks anything of them) ----------
const castHabit = {
  // she hums, rocks on her toes, and swings her arms behind her
  pip(H, { t, s, arm, P }, A) {
    if (A === 'sit') return { smile: 0.5 };
    const h = s(t * 2.2);
    P.torso[2] = 0.06 * h;
    P.hips[2] = -0.03 * h;
    arm(0, -0.28 + 0.12 * h, 0.1, 0.3);
    arm(1, -0.28 - 0.12 * h, 0.1, 0.3);
    return { lift: 0.012 * Math.abs(h), smile: (t * 0.13) % 1 > 0.6 ? 0.8 : 0.3, lx: 0.06 * s(t * 2.2) - 0.05 };
  },
  pipsea(H, c, A) {
    // slower, as if under water; her arms float
    const { t, s, arm } = c;
    if (A === 'idle') {
      arm(0, 0.12 + 0.1 * s(t * 0.9), 0.42 + 0.12 * s(t * 0.7), 0.25);
      arm(1, 0.12 + 0.1 * s(t * 0.9 + 1), 0.42 + 0.12 * s(t * 0.7 + 0.8), 0.25);
    }
    return { lift: 0.02 + 0.015 * s(t * 0.8), smile: 0.3, ly: 0 };
  },
  pipgrown(H, { t, s, arm }, A) {
    if (A === 'idle') {
      arm(0, -0.1, 0.42, 1.1); // a hand on the hip
      arm(1, 0.1 + 0.04 * s(t), 0.14, 0.25);
    }
    return { smile: (t * 0.1) % 1 > 0.75 ? 0.8 : 0.35 };
  },
  mother(H, { t, s, arm }, A) {
    if (A === 'idle') {
      arm(0, 0.55, -0.1, 1.35);
      arm(1, 0.55, -0.1, 1.35 + 0.1 * s(t * 3));
    }
    return { smile: 0.8, lift: 0.004 * s(t * 5) };
  },
  // straight as a mast, a hand on the hilt; and the one hand that shakes
  vane(H, { t, s, arm, P }, A) {
    P.torso[0] = 0.05 - 0.01 * s(t * 1.7);
    P.torso[2] = 0;
    if (A === 'idle') {
      // one hand behind her back; the other lies on the hilt, and does not like it there
      arm(0, -0.16 + 0.01 * s(t * 1.7), 0.2, 1.6);
      arm(1, -0.42, 0.1, 0.85);
    } else if (A === 'hold') {
      // at the rail
      const sh = 0.03 * s(t * 31) * (0.5 + 0.5 * s(t * 0.7));
      arm(0, 0.75, 0.12, 0.35);
      arm(1, 0.75 + sh, 0.12, 0.35 + sh * 2);
      P.torso[0] = -0.08;
    } else if (A === 'helm') return { worry: 0, smile: 0.3 };
    return { worry: A === 'talk' ? 0.8 : 0.5, ly: 0.12 * s(t * 0.2), lid: 0 };
  },
  // she does not stand, she hangs there; the lantern comes up slowly
  witch(H, { t, s, set, arm, P }, A) {
    P.torso[2] = 0.05 * s(t * 0.6);
    P.torso[0] = 0.04 + 0.05 * s(t * 0.45);
    set('arms1', 0.95 + 0.12 * s(t * 0.5), 0, 0.28);
    set('elbows1', 0.62 - 0.12 * s(t * 0.5), 0, 0);
    if (A === 'idle') {
      // beckoning
      const b = Math.max(0, s(t * 0.4));
      arm(0, 0.35 + 0.95 * b, 0.25, 0.4 + 0.5 * b * (0.5 + 0.5 * s(t * 2.4)));
    }
    const k = 0.85 + 0.15 * s(t * 7) * s(t * 3.1);
    if (H.flame) H.flame.scale.setScalar(k);
    const bl = (t % 6.3) > 6.1 ? 0.1 : 1;
    H.eyesGlow.forEach(e => (e.scale.y = bl));
    return { lift: 0.03 + 0.03 * s(t * 0.7), lx: 0.12 };
  },
  // a hand to the pipe, a slow puff, a grumble
  bertel(H, { t, s, arm }, A) {
    const c = t % 9,
      q = c > 5.5 ? Math.min(1, (c - 5.5) * 1.5) * Math.min(1, (9 - c) * 1.5) : 0;
    if (A === 'idle' || A === 'talk') {
      arm(1, 0.1 + 1.25 * q, 0.12 - 0.42 * q, 0.25 + 1.75 * q);
      arm(0, 0.35, 0.02, 1.15); // resting on the belly
    }
    H.smoke.forEach(m => {
      const k = (t * 0.28 + m.userData.ph) % 1;
      m.position.set(0.08 + 0.1 * k + 0.03 * s(t + k * 6), 0.15 + 0.4 * k, -0.268 - 0.05 * k);
      m.scale.setScalar(0.5 + 2.2 * k);
      m.material.opacity = 0.5 * (1 - k) * Math.min(1, k * 6);
      m.rotation.set(k * 2, k * 3, 0);
    });
    return { worry: 0.25, lx: 0.05 - 0.1 * q };
  },
  maud(H, { t, s, arm }, A) {
    if (A === 'idle' || A === 'talk') {
      arm(0, 0.5, -0.12, 1.45);
      arm(1, 0.52, -0.12, 1.4);
    }
    const k = H.cat;
    k.tail.rotation.z = 0.5 * s(t * 1.3) + 0.2 * s(t * 3.7);
    k.head.rotation.y = 0.7 * Math.max(-1, Math.min(1, 2.5 * s(t * 0.27))) + 0.1 * s(t);
    k.head.rotation.z = 0.08 * s(t * 0.6);
    k.body.scale.y = 1 + 0.02 * s(t * 2);
    // now and then she looks down at it
    return s(t * 0.4) > 0.75 && A === 'idle' ? { ly: -0.6, lx: 0.45, noLook: 1, smile: 0.8 } : { smile: 0.4 };
  },
  // a hand up against the glare
  ottilie(H, { t, s, set, arm, P }, A) {
    arm(0, 0.12, 0.2, 1.25);
    if (A === 'idle') {
      set('arms1', 1.75, 0, -0.1 + 0.02 * s(t));
      set('elbows1', 1.75, 0, -0.35);
      P.torso[0] = -0.07;
      return { ly: 0.55 * s(t * 0.22), lx: -0.03, worry: 0.6 };
    }
    return { worry: 0.3 };
  },
  // all his weight on the good leg and the stick
  fergus(H, { t, s, set, P }, A) {
    set('arms1', 0.62, 0, 0.2 + 0.02 * s(t));
    set('elbows1', 0.92, 0, 0);
    set('hands1', 0.02, 0, 0);
    P.torso[2] = -0.07 + 0.02 * s(t * 0.7);
    P.hips[2] = 0.05;
    set('legs0', 0.14, 0, -0.1);
    set('knees0', -0.26);
    if (A === 'idle' && t % 11 > 8.5) set('legs0', 0.3 + 0.12 * s(t * 6), 0, -0.1); // easing the bad one
    return { worry: 0.2, lift: -0.004 };
  },
  // holds his hands a little away from everything, and blows on them
  yiannis(H, { t, s, arm }, A) {
    if (A === 'idle' || A === 'talk') {
      const c = t % 8,
        q = c > 5 ? Math.min(1, (c - 5) * 2) * Math.min(1, (8 - c) * 2) : 0;
      arm(0, 0.45 + 0.35 * q, 0.22 - 0.35 * q, 1.15 + 0.75 * q);
      arm(1, 0.45 + 0.35 * q, 0.22 - 0.35 * q, 1.15 + 0.75 * q);
      if (q > 0.5) return { lx: 0.28, noLook: 1, ly: 0, mouth: 1, worry: 0.7 };
    }
    return { worry: 0.2, smile: 0.4 };
  },
  // asleep on her feet, humming; her head sinks, and comes up with a start
  nell(H, { t, s, arm, P }, A) {
    const c = (t % 7) / 7,
      nod = c < 0.86 ? c * 0.6 : (1 - c) * 3.4;
    P.torso[2] = 0.07 * s(t * 0.9);
    if (A === 'idle' || A === 'talk') {
      arm(0, 0.5, -0.12, 1.5);
      arm(1, 0.55, -0.12, 1.5);
    }
    return A === 'idle' ? { lx: nod, noLook: 1, ly: 0.12 * s(t * 0.9), mouth: s(t * 1.8) > 0.75 ? 1 : 0 } : { smile: 0.3 };
  },
  // a hand down for the dog
  sigrun(H, { t, s, set, arm, P }, A) {
    if (A === 'idle' || A === 'talk') {
      set('arms0', 0.2 + 0.08 * s(t * 2.4), 0, -0.42);
      set('elbows0', 0.25 + 0.12 * s(t * 2.4 + 1), 0, 0);
      P.torso[2] = 0.03;
    }
    if (A === 'idle') arm(1, -0.1, 0.42, 1.1);
    const D = H.dog;
    D.tail.rotation.z = 0.55 * s(t * 9) * (0.6 + 0.4 * s(t * 0.7));
    D.head.rotation.y = -0.35 + 0.35 * s(t * 0.5);
    D.head.rotation.z = 0.14 * s(t * 0.33);
    D.head.position.y = 0.42 + 0.006 * s(t * 8);
    D.body.scale.x = 1 + 0.015 * s(t * 8);
    return { smile: s(t * 0.3) > 0 ? 0.8 : 0.4 };
  },
  // reads his own chart, turns it a little, finds a mistake
  mapmaker(H, { t, s, set }, A) {
    const read = A === 'idle' || A === 'talk';
    castShow(H.chart, read);
    if (!read) return { smile: 0.5 };
    set('arms0', 0.72, 0.32, 0.02);
    set('arms1', 0.72, -0.32, -0.02);
    set('elbows0', 0.72, 0, 0);
    set('elbows1', 0.72, 0, 0);
    H.chart.rotation.z = 0.05 * s(t * 0.7);
    return A === 'talk' || s(t * 0.35) > 0.8 ? { smile: 0.5 } : { lx: 0.42, ly: 0.16 * s(t * 0.8), noLook: 1 };
  }
};
// everybody who can be seen: a step of life, then their light. Called just before each picture (boat/captain.js, captainLight)
function castLight(R) {
  const dt = CAST.t === null ? 0.016 : Math.max(0, Math.min(0.1, time - CAST.t)),
    wd = Math.min(1.5, (typeof WIND !== 'undefined' ? WIND.ws : 0.4) * 1.1);
  CAST.t = time;
  let lit = 0;
  for (let i = CAST.live.length - 1; i >= 0; i--) {
    const g = CAST.live[i];
    const H = g.userData.H;
    if (!castSeen(g)) {
      // (scenes throw their things away without telling: forget whoever has been out of the world for a while)
      let o = g;
      while (o.parent) o = o.parent;
      H.p.out = o === scene ? 0 : (H.p.out || 0) + 1;
      if (H.p.out > 900) castDrop(g);
      continue;
    }
    const e = g.matrixWorld.elements,
      d = Math.hypot(e[12] - camera.position.x, e[13] - camera.position.y, e[14] - camera.position.z);
    if (d > 160) continue;
    H.p.wind += (wd - H.p.wind) * Math.min(1, dt);
    if (dt > 0) castTick(H, dt);
    // (their own shadow picture only close by, and for three at most)
    if (d < 60 && lit < 3) {
      H.light.tick(R);
      lit++;
    }
  }
}
// done with somebody
function castDrop(g) {
  const i = CAST.live.indexOf(g);
  if (i >= 0) CAST.live.splice(i, 1);
  if (g.parent) g.parent.remove(g);
  g.traverse(o => o.geometry && o.geometry.dispose());
  const H = g.userData.H;
  if (H && H.light.rt) H.light.rt.dispose();
}
// a line on screen with a name in front of it: if they are there, they are seen to say it
const CAST_SAYS = [[/Bertel/, 'bertel'], [/Maud/, 'maud'], [/Ottilie/, 'ottilie'], [/Fergus/, 'fergus'], [/Yiannis/, 'yiannis'], [/Nell/, 'nell'], [/Sigrun/, 'sigrun'], [/mapmaker/i, 'mapmaker'], [/^Admiral Vane$/, 'vane'], [/Witch/, 'witch']];
function castSpeaks(who, text) {
  const q = who && CAST_SAYS.find(r => r[0].test(who));
  if (!q) return;
  for (const g of CAST.live)
    if (g.userData.H.id === q[1] && castSeen(g)) {
      const was = g.userData.H.p.act;
      if (was === 'sad') return;
      castAct(g, 'talk', Math.min(7, 1.5 + text.length * 0.045));
      g.userData.H.p.back = was === 'hold' || was === 'helm' ? was : null;
    }
}
