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
  // (hg is the plain hull: the racing rivals wear it, play/races.js. His own boat is built in boat/boat-build.js)
  const W = boatBuild(station);
  boat.add(W.body, W.mast, W.oars);
  B.body = W.body;
  B.oarsIn = W.oars;
  B.oarsOut = W.row;
  // an unseen lid at the rail: it keeps the sea from showing inside her when a crest comes up
  {
    const p = [];
    for (let i = 0; i < NS; i++) {
      const A = rows[i],
        C = rows[i + 1],
        e = 2 * M,
        y = 0.02;
      p.push(A[0][0], A[0][1] - y, A[0][2], C[0][0], C[0][1] - y, C[0][2], A[e][0], A[e][1] - y, A[e][2], A[e][0], A[e][1] - y, A[e][2], C[0][0], C[0][1] - y, C[0][2], C[e][0], C[e][1] - y, C[e][2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const lid = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
    lid.userData.noPoly = true;
    lid.renderOrder = 5; // (after everything solid, before the sea: see sea.renderOrder below)
    boat.add(lid);
    B.lid = lid;
    sea.renderOrder = 6;
  }
  B.paint = () => {
    const P = D.boat,
      cols = [hex(P.hull), hex(P.stripe), hex(P.bottom)],
      a = hg.attributes.color;
    for (let q = 0; q < bandOf.length; q++) {
      const c = cols[bandOf[q]];
      a.setXYZ(q, c[0], c[1], c[2]);
    }
    a.needsUpdate = true;
    // the painted planks of his own boat
    const T = W.body.userData.D,
      bc = W.body.geometry.attributes.color,
      by = { hull: cols[0], stripe: cols[1], bottom: cols[2], accent: hex(P.accent) };
    T.tag.forEach((t, q) => t && bc.setXYZ(q, by[t][0] * T.j[q], by[t][1] * T.j[q], by[t][2] * T.j[q]));
    bc.needsUpdate = true;
    B.sailBase.set(P.sail);
    B.accMat.color.set(P.accent);
    B.pen.material.color.set(P.accent);
    B.coat.set(P.coat);
    B.crew.visible = !!P.crew;
  };
  // the helmsman: the main character (boat/captain.js), sitting up to windward with a hand on the tiller
  {
    const S3 = station(0.76),
      H = captainBuild();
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
  });
  B.rig = new THREE.Group();
  B.rig.position.set(0, 0.3, -0.5);
  boat.add(B.rig);
  B.rig.add(W.boom);
  B.sailMat = BLIGHT.mat(true);
  B.accMat = BLIGHT.mat(true);
  B.accMat.color.set(0xc2452f);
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
    tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3 * 36), 3));
    const tm = new THREE.Mesh(
      tg,
      BLIGHT.mat(true)
    );
    tm.material.color.set(0x6b4830); // (leather, like the captain's straps)
    tm.frustumCulled = false;
    sail.add(tm);
    // (no new arrays: it reads the sail's own points and writes the tape strips straight into their buffer)
    sail.userData.tape = () => {
      const P = sail.geometry.attributes.position.array,
        T = tg.attributes.position.array;
      let q = 0,
        off = 0; // (one strip on each side of the cloth)
      const put = (k, k2, w) => {
        // the point at sail index k, pulled toward index k2 by w (w = 0: exactly k)
        T[q++] = P[k] + (P[k2] - P[k]) * w + off;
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
      for (off of [-0.022, 0.022]) {
        for (let i = 0; i < n; i++) {
          seg(I(i, 0), I(i + 1, 0), I(i, 1), I(i + 1, 1), 0.3);
          seg(I(i, n), I(i + 1, n), I(i, n - 1), I(i + 1, n - 1), 0.3);
        }
        for (let j = 0; j < n; j++) seg(I(0, j), I(0, j + 1), I(1, j), I(1, j + 1), 0.16);
      }
      tg.attributes.position.needsUpdate = true;
    };
  };
  dress(B.main, 7, [2, 4]);
  dress(B.jib, 5, [2]);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.2, 0, 0, -0.2, 0, 0, 0, 1.15], 3));
  B.pen = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0xc8432f, side: THREE.DoubleSide }));
  B.pen.position.set(0, 6.72, -0.5);
  boat.add(B.pen);
  B.lamp = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.1, 0),
    new THREE.MeshBasicMaterial({ color: 0xffcf7a, fog: false })
  );
  B.lamp.position.set(...W.lamp);
  boat.add(B.lamp);
  B.glow = new THREE.Sprite(glowMat.clone());
  B.glow.position.copy(B.lamp.position);
  B.glow.material.depthTest = false; // (the glow lies over the sail instead of being cut off by it)
  boat.add(B.glow);
  B.till = W.till;
  B.till.position.set(...W.till0);
  boat.add(B.till);
  BLIGHT.add(W.body, W.mast, W.boom, W.till, W.oars, ...W.row, B.main, B.jib, B.pen);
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
    float rag=l+0.13*(T.b-0.5)+0.08*(U.b-0.5);   // (a slightly ragged edge)
    // two clean arms of foam, a little froth between them close behind her; with age they break into dashes and go
    float arm=smoothstep(0.66,0.7,rag)*smoothstep(0.97,0.93,rag), mid=smoothstep(0.62,0.56,rag)*smoothstep(0.2+1.9*a,0.27+1.9*a,U.b*0.75+T.b*0.25-0.12)*(1.0-smoothstep(0.06,0.17,a));
    float gone=smoothstep(0.12+0.95*a,0.18+0.95*a,0.55*T.b+0.45*U.b);
    diffuseColor.a*=max(arm*gone,mid*0.75)*vWk.w*(1.0-0.45*a)*1.25; }`
      );
  };
  WK.m.frustumCulled = false;
  scene.add(WK.m);
}
