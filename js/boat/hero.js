// =====================================================================
//  THE MAIN CHARACTER: a lanky young sailor, quiet and dreamy, no name yet. Chunky smooth toy style,
//  the same kit as the islanders (boat/figure-kit.js, FK.toy) but taller and with his own things:
//  messy dark hair, dot eyes that blink, rosy cheeks, a cream-and-teal scarf whose tail streams in the wind,
//  a dark-teal oilskin with toggles, a satchel on a strap, a brass compass, grey trousers, brown boots.
//  ONE skinned mesh on a skeleton: it bends at the shoulders, elbows, hips, knees and neck.
//  The bones keep the names the animations use (H.hips, H.torso, H.arms, H.elbows, H.legs, H.knees, H.neck, H.head, H.scarf).
//  A better model can replace him later: see js/core/models.js.
// =====================================================================
const HERO_C = {
  jacket: '#2f5f62',
  toggle: '#e8dcc0',
  trousers: '#6f7276',
  boots: '#6b4a34',
  skin: '#efc4a2',
  hair: '#3a2a22',
  scarfA: '#f1e8d4',
  scarfB: '#3f8a8a',
  brass: '#d9a640',
  book: '#7a4a2a',
  page: '#f4efe2',
  cap: '#b5523a'
};
function heroBuild(cc) {
  const C0 = Object.assign({}, HERO_C, cc || {}),
    C = {};
  for (const k in C0) C[k] = FK.col(C0[k]);
  const mat = FK.mat(),
    H = {
      g: new THREE.Group(),
      mats: { jacket: { color: new THREE.Color(C0.jacket) }, cap: { color: new THREE.Color(C0.cap) } }
    };
  H.flip = new THREE.Group();
  H.flip.scale.z = -1;
  H.g.add(H.flip); // the kit builds facing +z; the game wants him facing -z
  const { G, J } = FK.toy(() => 0.5, {
    hero: true,
    style: 'messy',
    noBrows: true,
    noMouth: true,
    skin: C.skin,
    hair: C.hair,
    trou: C.trousers,
    shoe: C.boots,
    jacket: C.jacket,
    toggle: C.toggle,
    boots: C.boots,
    brass: C.brass,
    scarfA: C.scarfA,
    scarfB: C.scarfB
  });
  // the scarf's tail, down from the knot at his throat
  const SC = [];
  for (let k = 0; k < 6; k++) SC.push([0.05, J.neck - 0.02 - k * 0.07, 0.105 + k * 0.012]);
  G.tag = 'scarf';
  for (let k = 0; k < 5; k++)
    FK.tube(
      G,
      [SC[k], SC[k + 1]],
      [
        [0.045, 0.013],
        [0.043, 0.013]
      ],
      4,
      k % 2 ? C.scarfB : C.scarfA,
      { capB: k === 4 ? C.scarfA : null }
    );
  G.tag = null;
  // ---- the skeleton, from the kit's joints ----
  const bones = [],
    bone = (par, x, y, z) => {
      const b = new THREE.Bone();
      b.position.set(x, y, z);
      if (par) par.add(b);
      bones.push(b);
      return b;
    },
    bi = b => bones.indexOf(b);
  H.body = bone(null, 0, 0, 0);
  H.hips = bone(H.body, 0, J.hip, 0);
  H.torso = bone(H.hips, 0, 0, 0);
  H.neck = bone(H.torso, 0, J.neck - J.hip, 0);
  H.head = bone(H.neck, 0, 0.02, 0);
  H.capTip = bone(H.head, 0, 0.3, 0);
  H.capTip2 = bone(H.capTip, 0, 0.1, 0); // nothing hangs on these; kept so old animations still run
  H.arms = [];
  H.elbows = [];
  H.legs = [];
  H.knees = [];
  for (const k of [-1, 1]) {
    const A = bone(H.torso, k * J.shX, J.sh - J.hip, 0);
    H.arms.push(A);
    H.elbows.push(bone(A, k * 0.04, J.elbow - J.sh, 0.01));
    const L = bone(H.hips, k * J.legX, 0, 0);
    H.legs.push(L);
    H.knees.push(bone(L, 0, J.knee - J.hip, 0.012));
  }
  H.scarf = [];
  {
    let p = bone(H.torso, SC[0][0], SC[0][1] - J.hip, SC[0][2]);
    H.scarf.push(p);
    for (let k = 1; k < 5; k++) {
      p = bone(p, SC[k][0] - SC[k - 1][0], SC[k][1] - SC[k - 1][1], SC[k][2] - SC[k - 1][2]);
      H.scarf.push(p);
    }
  }
  // ---- skin weights: which bones move each point, from what it is (its tag) and where it is ----
  const sm = (a, b, v) => {
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    },
    P = G.p,
    SI = [],
    SW = [];
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i],
      y = P[i + 1],
      tg = G.t[i / 3] || 'body',
      side = tg.endsWith('L') ? 0 : 1;
    let W;
    if (tg.startsWith('leg')) {
      const kn = sm(J.knee + 0.04, J.knee - 0.03, y),
        hp = 0.45 * sm(J.hip - 0.03, J.hip + 0.03, y);
      W = [
        [bi(H.legs[side]), 1 - kn - hp],
        [bi(H.knees[side]), kn],
        [bi(H.hips), hp]
      ];
    } else if (tg.startsWith('foot')) W = [[bi(H.knees[side]), 1]];
    else if (tg.startsWith('arm')) {
      const el = sm(J.elbow + 0.05, J.elbow - 0.04, y),
        sh = 0.55 * sm(J.sh - 0.01, J.sh + 0.035, y);
      W = [
        [bi(H.arms[side]), 1 - el - sh],
        [bi(H.elbows[side]), el],
        [bi(H.torso), sh]
      ];
    } else if (tg.startsWith('hand')) W = [[bi(H.elbows[side]), 1]];
    else if (tg === 'neck') {
      const tr = 0.55 * sm(J.neck, J.neck - 0.035, y),
        hd = 0.5 * sm(J.neck + 0.02, J.neck + 0.05, y);
      W = [
        [bi(H.neck), 1 - tr - hd],
        [bi(H.torso), tr],
        [bi(H.head), hd]
      ];
    } else if (tg === 'head' || tg === 'hair' || tg === 'hat') W = [[bi(H.head), 1]];
    else if (tg === 'scarf') {
      const f = Math.max(0, Math.min(4.999, (SC[0][1] - y) / 0.07)),
        k = Math.floor(f),
        t = f - k;
      W = [
        [bi(H.scarf[k]), 1 - t],
        [bi(H.scarf[Math.min(4, k + 1)]), t]
      ];
    } else {
      const hp = 0.7 * sm(J.hip + 0.06, J.hip - 0.06, y),
        nk = 0.45 * sm(J.neck - 0.035, J.neck + 0.02, y);
      W = [
        [bi(H.torso), 1 - hp - nk],
        [bi(H.hips), hp],
        [bi(H.neck), nk]
      ];
    }
    W = W.map(q => [q[0], Math.max(0, q[1])]);
    const tot = W.reduce((a, q) => a + q[1], 0) || 1;
    while (W.length < 4) W.push([0, 0]);
    for (const q of W.slice(0, 4)) {
      SI.push(q[0]);
      SW.push(q[1] / tot);
    }
  }
  {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(FK.smoothN(P), 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
    const m = new THREE.SkinnedMesh(g, mat);
    m.castShadow = true;
    m.frustumCulled = false;
    m.add(H.body);
    H.flip.add(m);
    H.g.updateMatrixWorld(true);
    m.bind(new THREE.Skeleton(bones));
    H.mesh = m;
    H.tris = P.length / 9;
  }
  // ---- small things on the head bone: eyelids (blinking), brows (the acting), a smile; the logbook on the chest ----
  const hb = [0, J.head, 0],
    hr = J.hr,
    hk = hr[0] / 0.19,
    front = (x, y) =>
      0.005 + hr[2] * Math.sqrt(Math.max(0.02, 1 - (x / hr[0]) ** 2 - ((y - J.hcY) / hr[1]) ** 2)),
    ex = 0.068 * hk,
    ey = J.hcY - 0.01;
  const piece = (par, x, y, z, fn) => {
    const o = new THREE.Group();
    o.position.set(x, y, z);
    par.add(o);
    const T = new FGeo();
    fn(T);
    if (T.p.length) {
      o.add(FK.smoothMesh(T, mat));
      H.tris += T.tris;
    }
    return o;
  };
  H.lids = [];
  H.brows = [];
  for (const k of [-1, 1]) {
    const z = front(k * ex, ey);
    const lid = piece(H.head, k * ex, ey + 0.031 - hb[1], z - 0.002, T =>
      FK.ell(T, [0, -0.031, 0], [0.025 * hk, 0.033 * hk, 0.017], 7, 5, C.skin, {})
    );
    lid.scale.y = 0.05;
    H.lids.push(lid);
    const by = ey + 0.06;
    const b = piece(H.head, k * ex, by - hb[1], front(k * ex, by) - 0.002, T =>
      FK.ell(T, [0, 0, 0], [0.029, 0.0075, 0.009], 6, 2, FK.mul(C.hair, 0.75), { rot: [0, 0, k * -0.12] })
    );
    b.userData.y0 = by - hb[1];
    H.brows.push(b);
  }
  H.smile = piece(H.head, 0, J.hcY - 0.088 - hb[1], front(0, J.hcY - 0.088) - 0.004, T => {
    for (let q = 0; q < 5; q++) {
      const t = q / 4 - 0.5;
      FK.ell(
        T,
        [t * 0.04, Math.abs(t) * 0.018, 0],
        [0.008, 0.005, 0.005],
        4,
        2,
        FK.mix(C.skin, FK.col('#7a2a2a'), 0.6),
        {}
      );
    }
  });
  H.smile.visible = false;
  H.book = piece(H.torso, 0, 0.16, 0.26, T => {
    T.loft([FK.ringY(0, 0, 0, 0.11, 0.08, 4), FK.ringY(0, 0.02, 0, 0.11, 0.08, 4)], C.book, {
      capA: C.book,
      capB: C.page
    });
  });
  H.pencil = piece(H.book, 0.05, 0.03, 0, T =>
    FK.tube(
      T,
      [
        [0, 0, 0],
        [0.02, 0.08, 0]
      ],
      [0.006, 0.005],
      4,
      C.brass,
      { capB: FK.col('#1e1a1c') }
    )
  );
  H.pencil.rotation.z = -0.6;
  H.book.visible = false;
  H.eyes = [];
  H.compass = null;
  H.p = {
    lookY: 0,
    lookX: 0,
    hunch: 0,
    write: 0,
    stars: 0,
    smile: 0,
    worry: 0,
    duck: 0,
    blinkT: 2,
    blink: 0,
    tiller: 1
  };
  return H;
}
// sitting at the tiller: hips on the side deck, knees up
function heroSit(H) {
  H.hips.position.y = 0;
  H.legs.forEach(L => {
    L.rotation.x = 1.45;
  });
  H.knees.forEach(K => {
    K.rotation.x = -1.5;
  });
  H.legs[0].rotation.z = 0.1;
  H.legs[1].rotation.z = -0.1;
}
