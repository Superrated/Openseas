const PEN = { n: 6, L: 1.25 };
function penWave(g, t, k) {
  const A = g.attributes.position, n = PEN.n,
    // (z along it, half its height; it swings more towards the end)
    at = (z, y) => { const u = z / PEN.L; return [0.13 * k * u * Math.sin(u * 7 - t * 9) + 0.05 * u * Math.sin(u * 3 - t * 4), y - 0.06 * u * u, z]; },
    h = u => 0.2 * (1 - 0.62 * u);
  let i = 0;
  const tri = (...P) => P.forEach(p => A.setXYZ(i++, ...p));
  for (let q = 0; q < n; q++) {
    const a = q / n, b = (q + 1) / n, z = u => u * PEN.L * 0.8;
    tri(at(z(a), h(a)), at(z(a), -h(a)), at(z(b), h(b)));
    tri(at(z(a), -h(a)), at(z(b), -h(b)), at(z(b), h(b)));
  }
  // (the two tips)
  const z = PEN.L * 0.8;
  tri(at(z, h(1)), at(z, 0), at(PEN.L, h(1) * 1.05));
  tri(at(z, 0), at(z, -h(1)), at(PEN.L, -h(1) * 1.05));
  A.needsUpdate = true;
}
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
  B.mastM = W.mast;
  B.body = W.body;
  B.station = station; // (how wide and how high she is along her length: boat/pirate-gear.js)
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
    if (W.body.userData.paint) W.body.userData.paint([P.hull, P.stripe, P.bottom]);
    else {
    const T = W.body.userData.D,
      bc = W.body.geometry.attributes.color,
      by = { hull: cols[0], stripe: cols[1], bottom: cols[2], accent: hex(P.accent) };
    T.tag.forEach((t, q) => t && bc.setXYZ(q, by[t][0] * T.j[q], by[t][1] * T.j[q], by[t][2] * T.j[q]));
    bc.needsUpdate = true;
    }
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
    H.g.scale.setScalar(1.2);
    H.g.position.set(0, S3.s + 0.03, S3.z + 0.05); // (up on a cushion: you should see him work)
    boat.add(H.g);
    B.crew = H.g;
    B.hero = H;
    B.head = H.head;
    B.arm = H.arms[1];
    B.coat = H.mats.jacket.color;
  }
  // a soft shadow and a bow wave tie her to the water
  B.shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.14, 20),
    softMat(0, 1.14, { color: 0x06121e, opacity: 0.24, torn: 0.2 })
  );
  B.shadow.rotation.order = 'YXZ';
  B.shadow.renderOrder = 1;
  scene.add(B.shadow);
  // her bow wave: on either side a curl of water that rises at the stem, folds over in white and dies along her side
  B.bowMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  B.bowMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uWvT: SU.uWv, uP3: SU.uP3, uShal: SU.uShal, uT: SU.uT });
    sh.vertexShader = 'attribute vec3 aBw; varying vec3 vBw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBw=aBw;');
    // (t: from the stem aft, v: from her planks up over the crest and down the outside. The water runs along her, and the edge is torn)
    sh.fragmentShader = 'uniform sampler2D uWvT; uniform vec3 uP3,uShal; uniform float uT; varying vec3 vBw;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float t=vBw.x, v=vBw.y, g=0.6*texture2D(uWvT,vec2(t*0.55-uT*0.62,v*0.16+vBw.z*0.3)).b+0.4*texture2D(uWvT,vec2(t*1.35-uT*1.15,v*0.42+0.4)).b;
    float crest=exp(-pow((v-0.50)/0.26,2.0)), body=crest*smoothstep(0.0,0.10,t)*(1.0-smoothstep(0.42,1.0,t)), th=0.92-0.66*body, e=fwidth(g)+0.015, fo=smoothstep(th-e,th+e,g);
    float gl=smoothstep(0.0,0.12,t)*(1.0-smoothstep(0.35,0.85,t))*(1.0-smoothstep(0.55,0.98,v))*0.55; vec3 wc=mix(uShal,uP3,0.5)*1.05;
    diffuseColor.rgb=mix(wc,diffuseColor.rgb*mix(0.80,1.04,smoothstep(0.02,0.22,g-th)),fo); diffuseColor.a*=max(fo,gl); }`);
  };
  const bp = [],
    ba = [];
  for (const sd of [-1, 1]) {
    const N = 14,
      M = 5,
      R = [],
      p = bp,
      a = ba;
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        inn = 0.0 + 0.74 * Math.sin((Math.min(1, t * 1.15) * Math.PI) / 2),
        up = Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t + 0.02, 0.55))), 0.8),
        out = 0.16 + 0.62 * Math.sin(Math.PI * Math.pow(t, 0.75));
      R.push([[-0.10, -0.25], [0.02 + out * 0.10, 0.20 * up], [0.03 + out * 0.42, 0.10 + 0.40 * up], [0.05 + out * 0.85, 0.04 + 0.24 * up], [0.10 + out * 1.25, -0.16]].map(q => [(inn + q[0]) * sd, q[1], -2.74 + 3.5 * t]));
    }
    for (let i = 0; i < N; i++)
      for (let k = 0; k < M - 1; k++)
        for (const [q, w] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) p.push(...R[i + q][k + w]), a.push((i + q) / N, (k + w) / (M - 1), sd);
  }
  {
    // (both sides in one)
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
    g.setAttribute('aBw', new THREE.Float32BufferAttribute(ba, 3));
    const m = new THREE.Mesh(g, B.bowMat);
    m.renderOrder = 2;
    boat.add(m);
    B.bowW = [m];
  }
  B.rig = new THREE.Group();
  B.rig.position.set(0, 0.3, -0.5);
  boat.add(B.rig);
  B.rig.add(W.boom);
  B.sailBase = new THREE.Color(0xf6eedb);
  // the pennant: a strip with a swallow tail that ripples from the mast to its tips (penWave, called by boat/sailing.js)
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(PEN.n * 18 + 18), 3));
  penWave(pg, 0, 0.5);
  B.pen = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0xc8432f, side: THREE.DoubleSide }));
  if (typeof clothLit === 'function') clothLit(B.pen.material);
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
  BLIGHT.add(W.body, W.mast, W.boom, W.till, W.oars, ...W.row, B.pen);
  sailsBuild(); // boat/sail-cloth.js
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
    dotCap(new THREE.PointsMaterial({ color: 0xffffff, map: DROP_TEX, transparent: true, depthWrite: false, size: 0.17, sizeAttenuation: true, fog: true }))
  );
  SP.m.frustumCulled = false;
  scene.add(SP.m);
}
// gulls wheeling over the nearest island
const GULLS = [0, 1, 2, 3, 4].map(i => {
  const m = propBird({ s: 1.4 });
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
    // (a few beats, then a long glide)
    birdFlap(u.m, Math.sin(time * (5 + i * 0.4)) * 0.7 * Math.max(0, Math.sin(time * 0.5 + i * 2)) + 0.12);
  });
}
// THE WAKE: one strip laid on the water, from her bow back along the way she came. The heights are worked out by the graphics chip
// from the same waves as the sea, so it lies on the swell and costs the processor nothing.
//   the churn    milky green water, stirred up by the hull, that slowly clears
//   the foam     thick along her sides and at the stern, then it comes apart: cracks, flakes, flecks. Every edge is the edge of a foam cell
//   the arms     two trains of small slanting waves running out to either side, light on one face and dark on the other. Shape, not foam
const WK = { n: 46, pts: [], t: 0, life: 10.5, dt: 0.23, s: 0, u: { uWkL: { value: 10.5 }, uWkS: { value: new THREE.Vector2(1, 0) } } };
{
  const g = new THREE.BufferGeometry(),
    N = WK.n + 2, // (rows: her bow, amidships, and the track)
    ix = [];
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 15), 3));
  // each corner knows: how far across the wake it is (-1..1), its age in seconds, metres along the track, its strength
  g.setAttribute('aWk', new THREE.Float32BufferAttribute(new Float32Array(N * 20), 4));
  g.setAttribute('aWs', new THREE.Float32BufferAttribute(new Float32Array(N * 10), 2)); // (which way is sideways here)
  for (let i = 0; i < N - 1; i++) for (let k = 0; k < 4; k++) ix.push(i * 5 + k, i * 5 + k + 1, i * 5 + k + 5, i * 5 + k + 1, i * 5 + k + 6, i * 5 + k + 5);
  g.setIndex(ix);
  WK.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  WK.m.renderOrder = 1;
  WK.m.material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, WK.u, { uFoamT: SU.uFm, uWvT: SU.uWv, uIsl: SU.uIsl, uP1: SU.uP1, uP3: SU.uP3, uP4: SU.uP4, uShal: SU.uShal, uDeep: SU.uDeep, uGlow: SU.uGlow, uStorm: SU.uStorm });
    for (const k of ['uWk', 'uWa', 'uT', 'uCamP', 'uRog', 'uRogD', 'uSet']) sh.uniforms[k] = SU[k];
    sh.vertexShader =
      GLW +
      'uniform vec4 uIsl[8]; attribute vec4 aWk; attribute vec2 aWs; varying vec4 vWk; varying vec2 vWp; varying float vHw;\n' +
      sh.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
  { float hw=(1.05+6.2*(1.0-exp(-aWk.y*0.30)))*(0.45+0.55*min(aWk.w,1.25)); vHw=hw; vWk=aWk; transformed.xz+=aWs*hw*aWk.x; vWp=transformed.xz;
    float sl=0.0; for(int i=0;i<8;i++){ vec4 I=uIsl[i]; if(I.z>0.0) sl=max(sl,smoothstep(1.55,0.98,length(vWp-I.xy)/I.z)); } float cal=1.0-0.66*sl;
    vec2 q=vWp; vec3 o=vec3(0.0); for(int j=0;j<2;j++){ o=vec3(0.0); for(int i=0;i<6;i++){ vec4 K=uWk[i]; vec2 A=uWa[i]; float ph=K.z*dot(K.xy,q)-K.w*uT, g=setMod(i,ph); o.xz-=K.xy*(A.y*g*sin(ph)); o.y+=A.x*g*cos(ph); } q=vWp-o.xz*cal; }
    o+=rogOff(q); transformed.y=o.y*cal+0.05; }`
        )
        // (a hand's breadth nearer than it is, so the flat facets of the sea never cut through it)
        .replace('#include <project_vertex>', '#include <project_vertex>\n  { vec4 b=projectionMatrix*vec4(mvPosition.xyz*(1.0-0.30/max(length(mvPosition.xyz),1.0)),1.0); gl_Position.z=b.z/b.w*gl_Position.w; }');
    sh.fragmentShader =
      'uniform sampler2D uFoamT, uWvT; uniform vec3 uP1,uP3,uP4,uShal,uDeep; uniform float uGlow,uStorm,uWkL; uniform vec2 uWkS; varying vec4 vWk; varying vec2 vWp; varying float vHw;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  { vec2 tk=vec2(vWk.x*vHw,vWk.z);   // (metres across, metres along)
    // the grain of the foam: long torn streaks from the picture of the wind waves, laid along the track, with a finer one over it. No cells, no chips
    vec4 W1=texture2D(uWvT,vec2(tk.y*0.050,tk.x*0.145+0.3)), W2=texture2D(uWvT,vec2(tk.y*0.127+0.2,tk.x*0.310)); vec3 T=texture2D(uFoamT,tk*vec2(0.10,0.045)).rgb;
    float gr=0.50*W1.b+0.30*W2.b+0.30*W2.a, a=vWk.y/uWkL, l=abs(vWk.x), m=l*vHw, nb=T.b-0.5, st=min(1.0,vWk.w); float out1=1.0-smoothstep(0.80,1.0,l), old=1.0-smoothstep(0.35,0.80,a);
    // the churn: water full of air, bright and milky, brightest where the foam has just left it
    float cw=1.0+1.7*smoothstep(0.0,0.5,a), ch=(1.0-smoothstep(cw*0.50,cw*1.05,m+1.2*nb))*(1.0-smoothstep(0.08,0.62,a));
    vec3 cc=mix(mix(uShal,uP3,0.45),uP4,0.22*(1.0-smoothstep(0.02,0.25,a))); float ca=ch*0.48*st;
    // the arms: the water itself lifted in long low folds that run out to either side, light on the face, dark behind
    float bell=exp(-pow((l-0.76)/0.17,2.0))*smoothstep(0.03,0.12,a)*old*out1, q=vWk.z*0.20+m*0.16+0.22*nb, f=fract(q), up=smoothstep(0.0,0.30,f)*(1.0-smoothstep(0.30,0.55,f)), dn=smoothstep(0.50,0.72,f)*(1.0-smoothstep(0.72,0.98,f));
    float ha=smoothstep(0.35,0.75,up*(0.6+0.9*bell))*bell*0.36*st, la=smoothstep(0.35,0.75,dn*(0.6+0.9*bell))*bell*0.30*st;
    cc=mix(cc,mix(uP3,uP4,0.18),ha/(ca+ha+0.001)); ca=max(ca,ha); cc=mix(cc,uDeep,la/(ca+la+0.001)); ca=max(ca,la);
    // the foam: it stands a finger above the water. A lit top, a cool side, and its own shadow on the churn next to it
    float side=exp(-pow((m-(0.92+1.8*a*(1.0+1.6*a))+0.5*nb)/(0.32+0.85*a),2.0))*(1.0-0.55*smoothstep(0.0,0.10,a)-0.43*smoothstep(0.10,0.42,a)), mid=(1.0-smoothstep(0.5,1.4,m))*(1.0-smoothstep(0.0,0.10,a))*0.95;
    float body=max(side,mid)*(0.62+0.38*st), th=0.98-0.70*body+0.30*nb, e1=fwidth(gr)*0.8+0.010;
    float gate=smoothstep(0.03,0.16,body), fo=smoothstep(th-e1,th+e1,gr)*gate*(0.97-0.45*smoothstep(0.04,0.5,a))*min(1.0,st*1.6);
    vec2 ts=tk+uWkS*0.20; float gs=0.50*texture2D(uWvT,vec2(ts.y*0.050,ts.x*0.145+0.3)).b+0.60*W2.b*0.5+0.30*W2.a; float sh=smoothstep(th-e1,th+e1,gs)*gate;
    cc=mix(cc,mix(uDeep,uP3,0.30),sh*(1.0-fo)*0.50); ca=max(ca,sh*0.5*st);
    float hgt=smoothstep(0.02,0.20,gr-th); vec3 fc=mix(mix(uP3,uP4,0.52),uP4*1.04,smoothstep(0.25,0.62,hgt+0.55*(W1.b-0.5)+0.9*(W1.b*0.5-gs*0.5+0.25*W2.b)));
    cc=mix(cc,fc,fo/(fo+ca*(1.0-fo)+0.001)); ca=fo+ca*(1.0-fo);
    cc+=vec3(0.10,0.62,0.50)*uGlow*(0.38*fo+0.22*ch+0.25*ha);   // (stirred water glows by night)
    diffuseColor=vec4(cc,ca*out1*(1.0-smoothstep(0.86,1.0,a))*(1.0-0.5*uStorm)); }`
      );
  };
  WK.m.frustumCulled = false;
  scene.add(WK.m);
}
