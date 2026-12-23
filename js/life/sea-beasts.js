// =====================================================================
//  DOLPHINS AND WHALES, cut from the same chunky facets as the captain and the boats.
//   dolphinMake()      about 2.7 m    whaleMake(size)   about 17 m at size 1
//  Both face -z like the boat, and their back halves really bend: beastSwim(g, phase, amount, lift) moves the wave
//  through the body and the flukes (lift raises the tail, for a dive). The bending is done on the graphics chip.
// =====================================================================
const BEAST_PAL = {
  dolphin: { back: '#3f6078', side: '#7f9fb2', belly: '#ecebdf', fin: '#36546a', eye: '#1d2329', line: '#5c7c90' },
  whale: { back: '#3d566c', side: '#5b7890', belly: '#d9dcd3', groove: '#9fb0b6', fin: '#34495c', eye: '#14191e', line: '#26384a', shell: '#c3c5b4' }
};
function beastBuild(rings, n, P, o) {
  const pos = [],
    col = [],
    C = h => new THREE.Color(h);
  // every facet a hair lighter or darker, like the captain's
  let sd = 7;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const tri = (a, b, c, k, o2) => {
    k = k.clone().multiplyScalar(o2 || 0.93 + 0.14 * rnd());
    for (const q of [a, b, c]) pos.push(q[0], q[1], q[2]);
    for (let i = 0; i < 3; i++) col.push(k.r, k.g, k.b);
  };
  const quad = (a, b, c, d, k) => {
    const v = 0.93 + 0.14 * rnd();
    tri(a, b, c, k, v);
    tri(a, c, d, k, v);
  };
  // the body: rings [z, y, half width, half height]
  const pt = (r, i) => {
    const a = (i / n) * TAU;
    return [Math.sin(a) * r[2], r[1] + Math.cos(a) * r[3] * (Math.cos(a) < 0 ? o.flat || 1 : 1), r[0]];
  };
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const u = Math.cos(((i + 0.5) / n) * TAU);
      quad(pt(rings[j], i), pt(rings[j + 1], i), pt(rings[j + 1], i + 1), pt(rings[j], i + 1), C(o.paint(u, (rings[j][0] + rings[j + 1][0]) / 2, i, j)));
    }
  for (const [r, s] of [[rings[0], 1], [rings[rings.length - 1], -1]])
    for (let i = 0; i < n; i++) tri([0, r[1], r[0]], pt(r, s > 0 ? i : i + 1), pt(r, s > 0 ? i + 1 : i), C(o.paint(Math.cos(((i + 0.5) / n) * TAU), r[0], i, 0)));
  // a fin: a flat outline [[x,y,z]...] given some thickness along t, darker underneath if asked
  const fin = (L, t, k, k2) => {
    const A = L.map(p => [p[0] + t[0], p[1] + t[1], p[2] + t[2]]),
      D = L.map(p => [p[0] - t[0], p[1] - t[1], p[2] - t[2]]),
      m = q => q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length, s[2] + p[2] / q.length], [0, 0, 0]);
    // (thick in the middle, sharp at the rim)
    const ca = m(A),
      cd = m(D);
    for (let i = 0; i < L.length; i++) {
      const e = L[i],
        f = L[(i + 1) % L.length];
      tri(ca, e, f, C(k));
      tri(cd, f, e, C(k2 || k));
    }
  };
  o.more({ tri, quad, fin, C });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
const BEASTG = {};
function beastMesh(kind, L) {
  const u = { uBPh: { value: 0 }, uBAm: { value: 0 }, uBLi: { value: 0 } };
  const m = new THREE.MeshToonMaterial({ vertexColors: true, flatShading: true, gradientMap: gm, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader =
      'uniform float uBPh; uniform float uBAm; uniform float uBLi;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  { // the back half bends along an arc, flukes and all; the head nods a little against it
    float z0=${(0.02 * L).toFixed(2)}, lt=${(0.5 * L).toFixed(2)}, l=position.z-z0;
    if(l>0.0){ float A=uBAm*0.55*sin(uBPh)+uBLi*1.25; A=abs(A)<0.01?0.01:A; float k=A/lt, a=k*l*min(1.0,0.35+0.65*l/lt)+uBAm*0.3*sin(uBPh-1.3)*smoothstep(0.7,1.1,l/lt), r=a/l; r=abs(r)<0.0005?0.0005:r;
      transformed.y=(1.0-cos(a))/r+position.y*cos(a); transformed.z=z0+sin(a)/r-position.y*sin(a); }
    else { float n=l/lt; transformed.y+=n*n*lt*uBAm*0.07*sin(uBPh+0.9); } }`
      );
  };
  m.customProgramCacheKey = () => 'beast-' + kind;
  const me = new THREE.Mesh(BEASTG[kind], m);
  const g = new THREE.Group();
  g.add(me);
  g.rotation.order = 'YXZ';
  g.beast = u;
  return g;
}
const beastSwim = (g, ph, am, li) => {
  if (!g.beast) return;
  g.beast.uBPh.value = ph;
  g.beast.uBAm.value = am;
  g.beast.uBLi.value = li || 0;
};
function dolphinMake() {
  const P = BEAST_PAL.dolphin;
  if (!BEASTG.dolphin)
    BEASTG.dolphin = beastBuild(
      [
        [-1.46, -0.09, 0.03, 0.025],
        [-1.4, -0.085, 0.06, 0.05],
        [-1.17, -0.06, 0.085, 0.075],
        [-1.1, 0.0, 0.15, 0.15],
        [-0.96, 0.05, 0.225, 0.235],
        [-0.62, 0.06, 0.3, 0.315],
        [-0.12, 0.05, 0.325, 0.345],
        [0.34, 0.04, 0.255, 0.275],
        [0.74, 0.03, 0.15, 0.185],
        [1.06, 0.02, 0.07, 0.11],
        [1.24, 0.02, 0.035, 0.045]
      ],
      10,
      P,
      {
        // a dark cape on the back, a grey flank, a pale belly that sweeps up behind the eye
        paint: (u, z) => (u > 0.55 - (z > -0.7 && z < 0.2 ? 0.25 : 0) ? P.back : u > (z < -1.0 ? -0.1 : z > 0.55 ? -0.75 : -0.35) ? P.side : P.belly),
        more: ({ fin, tri, C }) => {
          fin([[0, 0.34, -0.2], [0, 0.6, 0.12], [0, 0.72, 0.34], [0, 0.55, 0.3], [0, 0.33, 0.3]], [0.045, 0, 0], P.fin);
          for (const s of [-1, 1]) {
            fin([[s * 0.24, -0.12, -0.62], [s * 0.5, -0.3, -0.42], [s * 0.66, -0.4, -0.16], [s * 0.46, -0.31, -0.2], [s * 0.24, -0.16, -0.36]], [0, 0.035, 0], P.fin);
            fin([[0, 0.02, 1.06], [s * 0.26, 0.03, 1.2], [s * 0.5, 0.03, 1.46], [s * 0.24, 0.03, 1.4], [0, 0.02, 1.32]], [0, 0.03, 0], P.fin);
            // an eye, and the line of the smile
            const x = s * 0.226;
            tri([x, 0.05, -1.0], [x + s * 0.028, 0.105, -0.965], [x + s * 0.05, 0.05, -0.92], C(P.eye));
            tri([x, 0.05, -1.0], [x + s * 0.05, 0.05, -0.92], [x + s * 0.026, 0.0, -0.955], C(P.eye));
          }
        }
      }
    );
  return beastMesh('dolphin', 2.7);
}
function whaleMake(size) {
  const P = BEAST_PAL.whale;
  if (!BEASTG.whale) {
    const R = [
      [-8.7, -0.3, 0.85, 0.55],
      [-8.35, -0.25, 1.6, 1.1],
      [-7.3, -0.12, 2.15, 1.62],
      [-5.4, 0.0, 2.5, 2.05],
      [-3.0, 0.1, 2.55, 2.3],
      [-0.6, 0.1, 2.45, 2.25],
      [1.8, 0.1, 2.0, 1.9],
      [3.9, 0.12, 1.35, 1.4],
      [5.7, 0.16, 0.78, 0.92],
      [7.2, 0.2, 0.38, 0.55],
      [8.1, 0.2, 0.18, 0.22]
    ];
    BEASTG.whale = beastBuild(R, 20, P, {
      flat: 0.92,
      // the pleats of the throat run back to the middle of the belly
      paint: (u, z, i) => (u > 0.5 ? P.back : u > (z < -4.5 ? 0.0 : z < 1 ? -0.16 : z < 3 ? -0.6 : -0.85) ? P.side : z < 1 ? (i % 2 ? P.groove : P.belly) : P.belly),
      more: ({ fin, tri, quad, C }) => {
        // the low fin with its hump, and the knuckles behind it
        fin([[0, 2.0, 1.0], [0, 2.75, 1.9], [0, 2.85, 2.5], [0, 2.1, 2.6], [0, 1.7, 2.4]], [0.28, 0, 0], P.fin);
        for (const [z, y] of [[3.6, 1.55], [4.5, 1.32], [5.3, 1.12], [6.1, 0.95]]) fin([[0, y - 0.25, z - 0.4], [0, y + 0.14, z], [0, y - 0.25, z + 0.4]], [0.2, 0, 0], P.fin);
        for (const s of [-1, 1]) {
          // the long knobbly flippers, white below
          fin([[s * 2.1, -0.9, -4.1], [s * 3.5, -1.5, -3.6], [s * 4.9, -1.95, -2.5], [s * 5.7, -2.15, -1.2], [s * 4.7, -1.95, -1.3], [s * 3.3, -1.5, -2.2], [s * 2.1, -1.0, -2.7]], [0, 0.2, 0], P.fin, P.belly);
          // flukes, with the notch between them
          fin([[0, 0.2, 7.2], [s * 1.5, 0.24, 7.6], [s * 3.1, 0.3, 8.7], [s * 3.5, 0.32, 9.5], [s * 2.0, 0.26, 9.0], [s * 0.7, 0.22, 9.0], [0, 0.2, 8.5]], [0, 0.17, 0], P.fin, P.belly);
          // the eye, low behind the corner of the mouth, and the line of the mouth
          const on = (y, z) => {
            // the half width of the body at that height
            const k = Math.max(0, R.findIndex(r => r[0] > z) - 1),
              t = (z - R[k][0]) / (R[k + 1][0] - R[k][0]),
              m = q => R[k][q] + (R[k + 1][q] - R[k][q]) * t;
            return s * m(2) * Math.sqrt(Math.max(0, 1 - ((y - m(1)) / m(3)) ** 2)) * 0.985;
          };
          const eye = (dy, dz) => [on(-0.35 + dy, -5.0 + dz) + s * 0.06, -0.35 + dy, -5.0 + dz];
          tri(eye(0, -0.26), eye(0.22, 0), eye(0, 0.26), C(P.eye));
          tri(eye(0, -0.26), eye(0, 0.26), eye(-0.18, 0), C(P.eye));
          const M = [[-0.3, -8.5], [-0.24, -7.6], [-0.3, -6.7], [-0.55, -5.7]];
          for (let k = 0; k < 3; k++) {
            const q = (a, w) => [on(a[0] - w, a[1]) + s * 0.04, a[0] - w, a[1]];
            quad(q(M[k], 0), q(M[k + 1], 0), q(M[k + 1], 0.13), q(M[k], 0.13), C(P.line));
          }
          // knobs on the snout and a few barnacles
          for (const [bx, by, bz, r, c] of [[0.55, 0.85, -8.0, 0.17, 0], [0.7, 1.32, -7.2, 0.2, 0], [0.75, 1.65, -6.3, 0.2, 0], [0, 0.45, -7.9, 0.24, 1], [0, 0.95, -6.2, 0.28, 1], [0, 0.5, -5.7, 0.18, 1]]) {
            const X = c ? on(by, bz) : s * bx,
              T = [X * 1.06, by + r * 0.8, bz];
            for (let q = 0; q < 5; q++) {
              const a0 = (q / 5) * TAU,
                a1 = ((q + 1) / 5) * TAU;
              tri([X + Math.cos(a0) * r, by - 0.05 + Math.sin(a0) * r * 0.4, bz + Math.sin(a0) * r], [X + Math.cos(a1) * r, by - 0.05 + Math.sin(a1) * r * 0.4, bz + Math.sin(a1) * r], T, C(c ? P.shell : P.fin));
            }
          }
        }
      }
    });
  }
  const g = beastMesh('whale', 17);
  g.scale.setScalar(size || 1);
  return g;
}
