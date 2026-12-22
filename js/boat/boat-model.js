const boat = new THREE.Group();
boat.rotation.order = 'YXZ';
scene.add(boat);
{
  // ----- the hull: lofted from 22 cross-sections, bow to stern. Flat facets, painted strake by strake -----
  const NS = 22,
    M = 6,
    rows = [];
  const station = u => ({
    b:
      1.07 *
      (u <= 0.55 ? Math.pow(Math.sin(((Math.PI / 2) * u) / 0.55), 0.72) : 1 - 0.3 * smooth(0.55, 1, u)), // half width
    s: 0.8 + 0.62 * Math.pow(1 - u, 2.2) + 0.2 * u * u * u, // height of the top edge (it sweeps up to the bow)
    d: 0.86 * (1 - 0.8 * Math.pow(1 - u, 3.2)) * (1 - 0.22 * smooth(0.65, 1, u)),
    z: -2.75 + 4.85 * u
  }); // depth, and where along the boat
  for (let i = 0; i <= NS; i++) {
    const u = i / NS,
      S = station(u),
      row = [];
    for (let k = 0; k <= 2 * M; k++) {
      const sd = k < M ? -1 : 1,
        t = Math.abs(k - M) / M,
        th = (t * Math.PI) / 2;
      row.push([
        sd * S.b * Math.pow(Math.sin(th), 0.85),
        S.s - S.d * Math.pow(Math.cos(th), 1.25),
        S.z + 0.6 * Math.pow(1 - u, 4) * (1 - t)
      ]);
    }
    rows.push(row);
  }
  const pos = [],
    colr = [],
    bandOf = [];
  const tri = (A, B2, C, c) => {
    const ux = B2[0] - A[0],
      uy = B2[1] - A[1],
      uz = B2[2] - A[2],
      vx = C[0] - A[0],
      vy = C[1] - A[1],
      vz = C[2] - A[2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      mx = (A[0] + B2[0] + C[0]) / 3,
      my = (A[1] + B2[1] + C[1]) / 3 - 0.75;
    if (nx * mx + ny * my < 0) {
      const T = B2;
      B2 = C;
      C = T;
    }
    pos.push(...A, ...B2, ...C);
    for (let q = 0; q < 3; q++) {
      colr.push(1, 1, 1);
      bandOf.push(c);
    }
  };
  for (let i = 0; i < NS; i++)
    for (let k = 0; k < 2 * M; k++) {
      const band = k < M ? M - 1 - k : k - M,
        c = band === M - 1 ? 1 : band === M - 2 && 0 ? 3 : band <= 1 ? 2 : 0;
      const A = rows[i][k],
        B2 = rows[i][k + 1],
        C = rows[i + 1][k],
        Dd = rows[i + 1][k + 1];
      tri(A, C, B2, c);
      tri(B2, C, Dd, c);
    }
  const hg = new THREE.BufferGeometry();
  B.hullGeo = hg;
  hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  hg.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  hg.computeVertexNormals();
  boat.add(new THREE.Mesh(hg, toon(0xffffff, { vertexColors: true, side: THREE.FrontSide }))); // painted outside
  boat.add(new THREE.Mesh(hg, toon(0xa87848, { side: THREE.BackSide }))); // bare wood inside
  const ol = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: 0x17171b, side: THREE.BackSide }));
  ol.scale.set(1.06, 1.035, 1.02);
  ol.position.set(0, -0.03, 0);
  boat.add(ol); // hand-cut outline
  const WOOD = toon(0x8a5f38),
    WOOD2 = toon(0x5a3b22),
    flat = (p, m) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      const me = new THREE.Mesh(g, m);
      boat.add(me);
      return me;
    };
  {
    const p = [],
      R = rows[NS],
      c = [0, R[M][1] + 0.45, R[M][2]];
    for (let k = 0; k < 2 * M; k++) p.push(...c, ...R[k], ...R[k + 1]);
    flat(p, toon(0x7c5330));
  } // transom
  {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const A = rows[i][0],
        B2 = rows[i][2 * M],
        C = rows[i + 1][0],
        Dd = rows[i + 1][2 * M],
        y = -0.035;
      p.push(
        A[0],
        A[1] + y,
        A[2],
        C[0],
        C[1] + y,
        C[2],
        B2[0],
        B2[1] + y,
        B2[2],
        B2[0],
        B2[1] + y,
        B2[2],
        C[0],
        C[1] + y,
        C[2],
        Dd[0],
        Dd[1] + y,
        Dd[2]
      );
    }
    flat(p, toon(0xb08a58));
  } // foredeck
  const tube = (pts, r, m) => {
    const me = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], q[2]))),
        44,
        r,
        5,
        false
      ),
      m
    );
    boat.add(me);
    return me;
  };
  tube(
    rows.map(r => r[0]),
    0.05,
    WOOD2
  );
  tube(
    rows.map(r => r[2 * M]),
    0.05,
    WOOD2
  ); // gunwales
  tube(
    [[0, rows[0][0][1] + 0.14, rows[0][0][2] - 0.03]].concat(rows.map(r => [0, r[M][1] - 0.02, r[M][2]])),
    0.055,
    WOOD2
  ); // stem and keel
  const box = (w, h, d, x, y, z, m) => {
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || WOOD);
    me.position.set(x, y, z);
    boat.add(me);
    return me;
  };
  for (const u of [0.46, 0.74]) {
    const S = station(u);
    box(2 * S.b * 0.96, 0.06, 0.34, 0, S.s - 0.27, S.z);
  } // thwarts
  for (const x of [-0.36, 0, 0.36]) box(0.3, 0.04, 2.7, x, 0.2, 0.15, toon(0x9c7446)); // floorboards
  for (const sd of [-1, 1]) {
    const o = box(0.05, 0.05, 2.5, sd * 0.5, 0.44, 0.35, WOOD2);
    o.rotation.y = sd * 0.06;
    const bl = box(0.16, 0.03, 0.55, sd * 0.57, 0.44, -1.05, WOOD2);
    bl.rotation.y = sd * 0.06;
  } // oars, shipped
  box(0.3, 0.26, 0.3, 0.42, 0.36, 1.25, toon(0x6f7d86));
  B.paint = () => {
    const P = D.boat,
      cols = [hex(P.hull), hex(P.stripe), hex(P.bottom)],
      a = hg.attributes.color;
    for (let q = 0; q < bandOf.length; q++) {
      const c = cols[bandOf[q]];
      a.setXYZ(q, c[0], c[1], c[2]);
    }
    a.needsUpdate = true;
    B.sailBase.set(P.sail);
    B.accMat.color.set(P.accent);
    B.pen.material.color.set(P.accent);
    B.coat.set(P.coat);
    B.crew.visible = !!P.crew;
  };
  // bowsprit, with a bobstay under it
  const bw0 = rows[0][0],
    spr = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.5, 6), WOOD2);
  spr.rotation.x = Math.PI / 2 - 0.12;
  spr.position.set(0, bw0[1] + 0.13, bw0[2] - 0.45);
  boat.add(spr);
  // fenders over the side, a coil of rope, a name board on the transom
  for (const z of [-0.2, 1.1]) {
    const S2 = station((z + 2.75) / 4.85),
      f = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 7), toon(0xe9e2d0));
    f.position.set(S2.b + 0.07, S2.s - 0.26, z);
    boat.add(f);
    const fc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 7), toon(0x2f4a66));
    fc.position.set(S2.b + 0.07, S2.s - 0.12, z);
    boat.add(fc);
  }
  {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 5, 10), toon(0xd9c9a0));
    coil.rotation.x = Math.PI / 2;
    coil.position.set(-0.3, 0.26, -1.2);
    boat.add(coil);
    const coil2 = coil.clone();
    coil2.position.y = 0.33;
    coil2.scale.setScalar(0.85);
    boat.add(coil2);
  }
  {
    const R = rows[NS][M];
    box(0.62, 0.16, 0.03, 0, R[1] + 0.62, R[2] + 0.035, toon(0xf1e6cc));
  }
  // the helmsman: the main character (boat/hero.js), sitting up to windward with a hand on the tiller
  {
    const S3 = station(0.76),
      H = heroBuild();
    heroSit(H);
    H.g.scale.setScalar(1.1);
    H.g.position.set(0, S3.s - 0.12, S3.z + 0.05);
    boat.add(H.g);
    B.crew = H.g;
    B.hero = H;
    B.head = H.head;
    B.arm = H.arms[1];
    B.coat = H.mats.jacket.color;
  }
  // a soft shadow and a bow wave tie her to the water
  B.shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 20),
    new THREE.MeshBasicMaterial({ color: 0x06121e, transparent: true, opacity: 0.24, depthWrite: false })
  );
  B.shadow.rotation.order = 'YXZ';
  B.shadow.renderOrder = 1;
  scene.add(B.shadow);
  B.bowW = [-1, 1].map(sd => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          0,
          0.3,
          -2.55,
          sd * 0.42,
          0.5,
          -1.9,
          sd * 0.85,
          0.1,
          -1.35,
          0,
          0.3,
          -2.55,
          sd * 0.85,
          0.1,
          -1.35,
          sd * 0.4,
          0.08,
          -1.9
        ],
        3
      )
    );
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: 0xf7f1e3,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide
      })
    );
    boat.add(m);
    return m;
  }); // his tin box
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.085, 6.75, 6), WOOD2);
  mast.position.set(0, 3.5, -0.5);
  boat.add(mast);
  box(1.1, 0.045, 0.07, 0, 4.5, -0.5, WOOD2);
  {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 5), toon(0xe7b667));
    ball.position.set(0, 6.92, -0.5);
    boat.add(ball);
  }
  {
    const top = [0, 6.6, -0.5],
      SH = station(0.5),
      bow = rows[0][0],
      L = [
        ...top,
        -0.55,
        4.5,
        -0.5,
        -0.55,
        4.5,
        -0.5,
        -SH.b,
        SH.s,
        -0.25,
        ...top,
        0.55,
        4.5,
        -0.5,
        0.55,
        4.5,
        -0.5,
        SH.b,
        SH.s,
        -0.25,
        ...top,
        0,
        bow[1] + 0.22,
        bow[2] - 1.15,
        0,
        bow[1] + 0.22,
        bow[2] - 1.15,
        0,
        bow[1] - 0.55,
        bow[2] + 0.25
      ];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
    boat.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x2a2622 })));
  } // shrouds and forestay
  B.rig = new THREE.Group();
  B.rig.position.set(0, 0.3, -0.5);
  boat.add(B.rig);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.65, 5), WOOD2);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 1.0, 1.3);
  B.rig.add(boom);
  const gmS = new THREE.DataTexture(
    new Uint8Array([196, 196, 196, 255, 232, 232, 232, 255, 255, 255, 255, 255]),
    3,
    1,
    THREE.RGBAFormat
  );
  gmS.minFilter = gmS.magFilter = THREE.NearestFilter;
  gmS.needsUpdate = true;
  B.sailMat = new THREE.MeshToonMaterial({ color: 0xf2ead8, gradientMap: gmS, side: THREE.DoubleSide });
  B.accMat = new THREE.MeshToonMaterial({ color: 0xc2452f, gradientMap: gmS, side: THREE.DoubleSide });
  B.sailBase = new THREE.Color(0xf6eedb);
  B.main = new THREE.Mesh(sailGeo(7), [B.sailMat, B.accMat]);
  B.main.frustumCulled = false;
  B.rig.add(B.main);
  B.jib = new THREE.Mesh(sailGeo(5), [B.sailMat, B.sailMat]);
  B.jib.frustumCulled = false;
  B.jib.position.set(0, 0.3, -0.5);
  boat.add(B.jib);
  // sewn seams (they share the sail's own points) and dark tapes along luff, leech and foot (rebuilt as the sail moves)
  const dress = (sail, n, rowsI) => {
    const N = n + 1,
      idx = [];
    for (const i of rowsI) for (let j = 0; j < n - i * 0; j++) idx.push(i * N + j, i * N + j + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', sail.geometry.attributes.position);
    g.setIndex(idx);
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9c8a6c }));
    l.frustumCulled = false;
    sail.add(l);
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3 * 18), 3));
    const tm = new THREE.Mesh(
      tg,
      new THREE.MeshBasicMaterial({
        color: 0x3a2a1e,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      })
    );
    tm.frustumCulled = false;
    sail.add(tm);
    // (no new arrays: it reads the sail's own points and writes the tape strips straight into their buffer)
    sail.userData.tape = () => {
      const P = sail.geometry.attributes.position.array,
        T = tg.attributes.position.array;
      let q = 0;
      const put = (k, k2, w) => {
        // the point at sail index k, pulled toward index k2 by w (w = 0: exactly k)
        T[q++] = P[k] + (P[k2] - P[k]) * w;
        T[q++] = P[k + 1] + (P[k2 + 1] - P[k + 1]) * w;
        T[q++] = P[k + 2] + (P[k2 + 2] - P[k + 2]) * w;
      };
      const I = (i, j) => (i * N + j) * 3;
      // a strip along the edge a-b, its width taken toward ai-bi: triangles a,b,c and b,d,c
      const seg = (a, b2, ai, bi, w) => {
        put(a, a, 0);
        put(b2, b2, 0);
        put(a, ai, w);
        put(b2, b2, 0);
        put(b2, bi, w);
        put(a, ai, w);
      };
      for (let i = 0; i < n; i++) {
        seg(I(i, 0), I(i + 1, 0), I(i, 1), I(i + 1, 1), 0.3);
        seg(I(i, n), I(i + 1, n), I(i, n - 1), I(i + 1, n - 1), 0.3);
      }
      for (let j = 0; j < n; j++) seg(I(0, j), I(0, j + 1), I(1, j), I(1, j + 1), 0.16);
      tg.attributes.position.needsUpdate = true;
    };
  };
  dress(B.main, 7, [2, 4]);
  dress(B.jib, 5, [2]);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.16, 0, 0, -0.16, 0, 0, 0, 1.1], 3));
  B.pen = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0xc8432f, side: THREE.DoubleSide }));
  B.pen.position.set(0, 6.9, -0.5);
  boat.add(B.pen);
  const bw = rows[0][0];
  box(0.04, 0.55, 0.04, 0, bw[1] + 0.3, bw[2] + 0.12, toon(0x2c2c2c));
  B.lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffcf7a, fog: false })
  );
  B.lamp.position.set(0, bw[1] + 0.66, bw[2] + 0.12);
  boat.add(B.lamp);
  B.glow = new THREE.Sprite(glowMat.clone());
  B.glow.position.copy(B.lamp.position);
  B.glow.material.depthTest = false; // (the glow lies over the sail instead of being cut off by it)
  boat.add(B.glow);
  const st = rows[NS][M];
  const rud = flat(
    [
      0,
      st[1] + 0.75,
      st[2] + 0.02,
      0,
      st[1] - 0.55,
      st[2] + 0.06,
      0,
      st[1] - 0.5,
      st[2] + 0.5,
      0,
      st[1] + 0.75,
      st[2] + 0.02,
      0,
      st[1] - 0.5,
      st[2] + 0.5,
      0,
      st[1] + 0.7,
      st[2] + 0.16
    ],
    toon(0x7c5330)
  );
  B.till = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.15), WOOD2);
  B.till.geometry.translate(0, 0, -0.57);
  B.till.position.set(0, st[1] + 0.78, st[2] + 0.06);
  boat.add(B.till);
  boat.scale.setScalar(1.15);
}
// the groove shown on the water: a dashed line ahead for the best upwind heading on each tack
const LAY = { n: 8, m: [] };
for (let i = 0; i < 2; i++) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(LAY.n * 18), 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xf5eddc,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide
    })
  );
  m.frustumCulled = false;
  m.renderOrder = 2;
  scene.add(m);
  LAY.m.push(m);
}
// spray thrown off the bow when she is moving well
const SP = { n: 48, q: [], acc: 0 };
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SP.n * 3), 3));
  for (let i = 0; i < SP.n; i++) SP.q.push({ l: 0, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0 });
  SP.m = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: 0xffffff, map: DROP_TEX, transparent: true, depthWrite: false, size: 0.17, sizeAttenuation: true, fog: true })
  );
  SP.m.frustumCulled = false;
  scene.add(SP.m);
}
// gulls wheeling over the nearest island
const GULLS = [0, 1, 2, 3, 4].map(i => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(18), 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf4f1ea, side: THREE.DoubleSide }));
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return { m, a: i * 1.3, r: 0.6 + 0.25 * i, hh: 6 + i * 3.5, sp: (i % 2 ? 1 : -1) * (0.16 + 0.03 * i) };
});
let gullIsl = null;
function gullsUpdate(dt) {
  GULLS.forEach((u, i) => {
    u.m.visible = !!gullIsl && DARK < 0.6;
    if (!u.m.visible) return;
    const o = gullIsl.o;
    u.a += u.sp * dt;
    const R = o.r * u.r + 12,
      x = o.x + Math.cos(u.a) * R,
      z = o.z + Math.sin(u.a) * R,
      y = o.h * 0.7 + u.hh + 2 * Math.sin(time * 0.4 + i);
    u.m.position.set(x, y, z);
    u.m.rotation.y = -u.a + (u.sp > 0 ? Math.PI : 0);
    const f = Math.sin(time * (5 + i * 0.4)) * 0.55 * (0.4 + 0.6 * Math.max(0, Math.sin(time * 0.5 + i * 2))),
      P = u.m.geometry.attributes.position.array,
      w = 1.5;
    P.set([0, 0, -0.35, -w, f, 0.05, 0, 0, 0.3, 0, 0, -0.35, w, f, 0.05, 0, 0, 0.3]);
    u.m.geometry.attributes.position.needsUpdate = true;
  });
}
// wake: a few pale quads laid on the water behind her
const WK = { n: 46, pts: [], t: 0, life: 9.5, dt: 0.21 }; // (a longer wake: 46 pieces, one every 0.21 s)
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(WK.n * 36), 3));
  WK.m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xf5eddc,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  // each corner knows: how far across the wake it is (-1..1), its age (0..1), its place along the track, its strength.
  // The foam picture is worn away by age: solid churn at the stern, cells further back, then a few last threads
  g.setAttribute('aWk', new THREE.Float32BufferAttribute(new Float32Array(WK.n * 48), 4));
  WK.m.material.onBeforeCompile = sh => {
    sh.uniforms.uFoamT = { value: FOAM_TEX };
    sh.vertexShader = 'attribute vec4 aWk; varying vec4 vWk; varying vec2 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWk=aWk; vWp=position.xz;');
    sh.fragmentShader =
      'uniform sampler2D uFoamT; varying vec4 vWk; varying vec2 vWp;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  { vec3 T=texture2D(uFoamT,vWp*0.16).rgb, U=texture2D(uFoamT,vWp*0.31+0.4).rgb; float a=vWk.y, l=abs(vWk.x);
    float rag=l+0.36*(T.b-0.5)+0.2*(U.b-0.5);   // (a ragged edge, not a ruled one)
    float arm=smoothstep(0.42,0.7,rag)*smoothstep(0.98,0.8,rag)*(1.0-smoothstep(0.05,0.9,a)), mid=smoothstep(0.8,0.1,rag)*(1.0-smoothstep(0.02,0.26,a));
    float body=max(arm*0.8,mid); float cell=min(T.r*1.25,U.r*0.9+0.1);
    float k=smoothstep(cell-0.02,cell+0.04,body*(0.3+0.45*(1.0-smoothstep(0.0,0.1,a)))*(0.35+1.1*U.b));
    diffuseColor.a*=k*vWk.w*(1.0-0.5*smoothstep(0.1,0.8,a))*1.45; }`
      );
  };
  WK.m.frustumCulled = false;
  scene.add(WK.m);
}
