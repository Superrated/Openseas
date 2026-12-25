// =====================================================================
//  CLOUDS: great heaped towers of cloud, cut from big facets like everything else, standing out beyond the islands.
//  They are solid models (render/cloud-shapes.js, sculpted by tools/clouds/bake.py), all of them in one drawing command, and lit by the
//  sun where it really is: a warm side, a blue side, a bright edge when it stands behind them. Their flat feet melt into the air.
//  They drift with the wind, grow when they come and shrink when they go. A cloud covers sky that then need not be worked out,
//  so they cost less than the painted ones they replace. High above them the sky itself (render/sky.js) draws thin feathers of ice.
// =====================================================================
const CLD = { n: 15, L: [], wet: 0, t: 0 };
{
  const P = [],
    N = [],
    A = [],
    r = (s => () => ((s = (s * 16807) % 2147483647) / 2147483647))(4711),
    shapes = CLOUD_SHAPES.map(([nv, nt, b64]) => {
      const bs = atob(b64),
        U = new Uint8Array(bs.length);
      for (let i = 0; i < bs.length; i++) U[i] = bs.charCodeAt(i);
      return { nt, V: new Int16Array(U.buffer, 0, nv * 3), I: new Uint16Array(U.buffer, nv * 6, nt * 3), O: U.subarray(nv * 6 + nt * 6) };
    });
  // (a facet's own direction mixed with the round of the cloud: big planes, but soft, not a mountain)
  for (const S of shapes) {
    S.R = new Float32Array(S.V.length);
    for (let t = 0; t < S.nt; t++) {
      const [a, b, d] = [0, 1, 2].map(j => S.I[t * 3 + j] * 3),
        V = S.V,
        ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], wx = V[d] - V[a], wy = V[d + 1] - V[a + 1], wz = V[d + 2] - V[a + 2];
      for (const i of [a, b, d]) {
        S.R[i] += uy * wz - uz * wy;
        S.R[i + 1] += uz * wx - ux * wz;
        S.R[i + 2] += ux * wy - uy * wx;
      }
    }
    for (let i = 0; i < S.R.length; i += 3) {
      const l = Math.hypot(S.R[i], S.R[i + 1], S.R[i + 2]) || 1;
      for (let k = 0; k < 3; k++) S.R[i + k] /= l;
    }
  }
  for (let c = 0; c < CLD.n; c++) {
    const S = shapes[[2, 0, 1, 3, 0, 4, 1, 2, 3, 0, 1, 4, 3, 2, 0][c]];
    for (let t = 0; t < S.nt; t++) {
      const v = [0, 1, 2].map(j => {
        const i = S.I[t * 3 + j];
        return [S.V[i * 3] / 20000, S.V[i * 3 + 1] / 20000, S.V[i * 3 + 2] / 20000, S.O[i] / 255, S.R[i * 3], S.R[i * 3 + 1], S.R[i * 3 + 2]];
      });
      const [a, b, d] = v,
        ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      const l = Math.hypot(nx, ny, nz) || 1,
        sh = r();
      for (const q of v) {
        P.push(q[0], q[1], q[2]);
        N.push(0.42 * (nx / l) + 0.58 * q[4], 0.42 * (ny / l) + 0.58 * q[5], 0.42 * (nz / l) + 0.58 * q[6]);
        A.push(c, q[3], sh);
      }
    }
    CLD.L.push({ x: 0, z: 0, y: 0, s: 1, h: 1, yaw: r() * TAU, k: 0, on: false, r1: r(), r2: r() });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(A, 3));
  const v4 = () => ({ value: Array.from({ length: CLD.n }, () => new THREE.Vector4()) });
  CLD.u = Object.assign(Object.create(null), KU, { uA: v4(), uB: v4(), uGrey: { value: 0 }, uFade: { value: 0 } });
  CLD.m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: CLD.u,
      fog: false,
      side: THREE.DoubleSide,
      vertexShader: `uniform vec4 uA[${CLD.n}]; uniform vec4 uB[${CLD.n}]; attribute vec3 aC; varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec2 vS;
    void main(){ int i=int(aC.x+0.5); vec4 A=uA[i], B=uB[i]; float c=cos(B.y), s=sin(B.y); vec3 q=position*vec3(A.w,A.w*B.x,A.w); q=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s); vN=normalize(vec3(normal.x*c+normal.z*s,normal.y/B.x,normal.z*c-normal.x*s));
      vP=q+A.xyz-cameraPosition; vL=vec3(position.y,aC.y,B.z); vS=vec2(aC.z,length(vP.xz)); gl_Position=projectionMatrix*viewMatrix*vec4(q+A.xyz,1.0); }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform float uSunA; uniform vec3 uSunC; uniform float uGoldK; uniform float uStars; uniform vec4 uGlow; uniform vec4 uFlash; uniform float uGrey; uniform float uFade; varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec2 vS;
    void main(){ vec3 V=normalize(vP), N=normalize(vN); float h=max(0.0,V.y); vec3 S=mix(uHor,uTop,pow(smoothstep(0.0,0.7,h),0.75));
      float s=max(dot(V,uSun),0.0), day=1.0-uStars, dl=dot(N,normalize(uSun+vec3(0.0,0.25,0.0)));
      // three clean tones: the side in the sun, the side that turns away, the hollows and the foot
      float t=(0.5+0.5*dl)*(0.50+0.50*vL.y)+0.08*(vS.x-0.5)+0.12*smoothstep(0.0,0.6,vL.x);
      vec3 lit=mix(vec3(1.0,0.975,0.925),uSunC*vec3(1.05,1.0,0.98),0.85*uGoldK), mid=mix(mix(mix(uHor,vec3(1.0),0.55)*vec3(0.92,0.97,1.03),uTop,0.10),mix(uSunC,vec3(1.0,0.62,0.60),0.55),0.75*uGoldK), low=mix(mix(uTop,uHor,0.42),vec3(0.80,0.87,0.99),0.40)*mix(vec3(1.0),vec3(0.86,0.72,0.92),uGoldK);
      vec3 nl=uTop*1.5+vec3(0.17,0.20,0.29), nm=uTop*1.25+vec3(0.08,0.10,0.16), nd=uTop*1.05+vec3(0.025,0.03,0.055);
      lit=mix(lit,nl,uStars); mid=mix(mid,nm,uStars); low=mix(low,nd,uStars);
      vec3 c=mix(low,mid,smoothstep(0.30,0.47,t)); c=mix(c,lit,smoothstep(0.60,0.86,t));
      c=mix(c,mix(low,S,0.45)*(0.80+0.35*t)*(1.0-0.12*uGrey),uGrey*0.92);
      // the light comes through the thin edges when the sun is behind; a fire on the horizon lights their feet
      float ed=pow(1.0-abs(dot(N,V)),2.0); c+=mix(vec3(1.0,0.96,0.86),uSunC,uGoldK)*ed*pow(s,7.0)*0.75*uSunA*(1.0-uGrey); c+=uGlow.rgb*uGlow.a*(0.18+0.5*max(0.0,-N.y)+0.25*(1.0-vL.x));
      c+=vec3(0.72,0.78,1.0)*uFlash.w*pow(max(dot(V,uFlash.xyz),0.0),8.0)*0.8;
      // the foot melts into the air, and so does what is far
      float hz=1.0-(1.0-0.34*smoothstep(1500.0,2900.0,vS.y))*smoothstep(-0.03,0.20,vL.x+0.05*(vS.x-0.5)); c=mix(c,S,max(hz,max(uFade,1.0-vL.z)));
      gl_FragColor=vec4(c,1.0);
      #include <colorspace_fragment>
    }`
    })
  );
  CLD.m.frustumCulled = false;
  CLD.m.renderOrder = 6; // (after everything solid near by, before the sky)
  scene.add(CLD.m);
}
// a place for a cloud: somewhere out on the ring (all), or where the wind comes from
function cloudPlace(q, i, all) {
  const w = Math.atan2(WX.loc.wx || 0, WX.loc.wz || 1),
    a = all ? ((i + 0.7 * q.r1) / CLD.n) * TAU : w + Math.PI + (Math.random() - 0.5) * 2.4,
    d = all ? 1700 + 1000 * q.r2 : 2300 + Math.random() * 450;
  q.x = camera.position.x + Math.sin(a) * d;
  q.z = camera.position.z + Math.cos(a) * d;
  q.s = 430 + 420 * Math.random();
  q.h = 0.85 + 0.4 * Math.random();
  q.y = 70 + 150 * Math.random();
  q.yaw = Math.random() * TAU;
  q.k = all ? 1 : 0;
  // now and then one of them is a giant, and stands up into the high air
  q.big = all ? i % 5 === 2 : Math.random() < 0.18;
  if (q.big) {
    q.s *= 1.35;
    q.h *= 1.18;
    q.y = 60;
  }
}
// the first morning: a great tower behind the capital, where you see it all the way home, and one out at sea over the first buoy
function cloudFirst() {
  const z = ISL.find(e => e.o.name === 'Zoutmond');
  if (!z) return;
  const a = Math.atan2(B.x - z.o.x, B.z - z.o.z);
  [[a + Math.PI - 0.5, 2050, 1180, 1.25, 2], [a + Math.PI + 0.62, 2350, 900, 1.05, 0], [a - 0.62, 2500, 760, 0.95, 12]].forEach(([w, d, s, h, i]) => Object.assign(CLD.L[i], { x: z.o.x + Math.sin(w) * d, z: z.o.z + Math.cos(w) * d, y: 45, s, h, k: 1 }));
}
SEA_TICKS.push(dt => {
  const cov = KU.uCover.value + KU.uOver.value,
    st = Math.min(1, KU.uStorm.value * 1.35),
    U = CLD.u,
    cx = camera.position.x,
    cz = camera.position.z,
    v = 5 + 9 * (WIND.ws || 0),
    wl = Math.hypot(WX.loc.wx || 0, WX.loc.wz || 0) || 1,
    vx = ((WX.loc.wx || 0) / wl) * v,
    vz = ((WX.loc.wz || 1) / wl) * v,
    want = Math.round(CLD.n * clamp(0.93 + cov * 2.2, 0.6, 1));
  U.uGrey.value = clamp(cov * 2.0 + 1.6 * st, 0, 1);
  U.uFade.value = clamp(smooth(0.35, 0.95, st) + 0.8 * (WX.loc.fog || 0) + smooth(620, 330, MC.fogDist || 900) + (typeof MLT === 'undefined' ? 0 : 1.3 * MLT.k), 0, 1);
  CLD.m.visible = U.uFade.value < 0.985 && !CLD.off;
  const jump = CLD.px === undefined || Math.hypot(cx - CLD.px, cz - CLD.pz) > 500; // (a new place, a story picture: a new sky)
  CLD.px = cx;
  CLD.pz = cz;
  CLD.L.forEach((q, i) => {
    if (jump) cloudPlace(q, i, true);
    q.x += vx * dt;
    q.z += vz * dt;
    const d = Math.hypot(q.x - cx, q.z - cz),
      go = i >= want || d > 2850 || d < 1250;
    q.k = clamp(q.k + (go ? -dt / 9 : dt / 14), 0, 1);
    if (jump && i === CLD.n - 1 && LOG.course === 0 && LOG.zStart) cloudFirst();
    if (q.k <= 0 && i < want) cloudPlace(q, i, false);
    const e = q.k * q.k * (3 - 2 * q.k);
    U.uA.value[i].set(q.x, q.y - 60 * (1 - e), q.z, q.s * (0.55 + 0.45 * e));
    U.uB.value[i].set(q.h * (0.45 + 0.55 * e), q.yaw, smooth(0, 0.6, q.k), 0);
  });
});
