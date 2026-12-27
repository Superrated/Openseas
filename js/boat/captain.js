// =====================================================================
//  THE CAPTAIN: the main character, after Wim's own reference picture. A quiet, blocky, low-poly skipper: a navy cap with
//  a gold anchor, a big grey beard and moustache, plain dark eyes, an open yellow coat over a striped shirt, navy trousers
//  with the legs rolled, brown boots. Everything is in flat facets.
//  Same bones and the same parts as the figures before him (H.*), so every animation moves him.
//  Drawn facing +z, turned to -z (the way the game wants him) in tris().
// =====================================================================
// ---- his light: worked out live, in the shader, every frame ----
//  - each facet takes one tone from how it faces the sun, on a steep curve: bright, or properly dark
//  - he throws real shadows on himself (cap on face, beard on shirt, arms on coat): he alone is drawn once more, small,
//    from the sun's side, as a depth picture, and the shader looks up what the sun can see
//  - shade goes deep and cool, with light off the water on the far side; the edge that faces the sky catches a rim of light
//  CAPT.u.uHard: 0 soft ... 1 hard.
const CAPT = {
  H: null,
  size: 512,
  u: {
    uHard: { value: 1 },
    uSunK: { value: 1 }, // how strong the sun is (cloud and storm soften him)
    uSunW: { value: new THREE.Vector3(0.5, 0.62, 0.6).normalize() },
    uShM: { value: new THREE.Matrix4() },
    uShT: { value: null },
    uBgM: { value: new THREE.Matrix4() }, // the big picture: the whole boat from the sun (boat/boat-build.js)
    uBgT: { value: null },
    uBgK: { value: 0 },
    uLmpP: { value: new THREE.Vector3() }, // the lantern at the stern: where it is, how strong
    uLmpK: { value: 0 },
    uMood: LAND.u.uMood, // what the hour and the weather leave of the colours (moodLight in render/land.js)
    uDim: { value: 1 } // how much daylight is left (a great storm takes it: weather/terror.js)
  },
  // shared by him, the boat and the sea
  head: `uniform float uHard; uniform float uSunK; uniform vec3 uSunW; uniform mat4 uBgM; uniform sampler2D uBgT; uniform float uBgK;
float shEdge(sampler2D T,vec3 s,float n){ vec2 g=s.xy*n-0.5, i=floor(g), f=g-i; i=(i+0.5)/n; float e=1.0/n;   // four looks, blended: a clean edge
  vec4 k=step(vec4(s.z),vec4(unpackRGBAToDepth(texture2D(T,i)),unpackRGBAToDepth(texture2D(T,i+vec2(e,0.0))),unpackRGBAToDepth(texture2D(T,i+vec2(0.0,e))),unpackRGBAToDepth(texture2D(T,i+vec2(e,e)))));
  return smoothstep(0.2,0.8,mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y)); }
float bigShadow(vec3 w){ if(uBgK<0.5) return 1.0; vec3 s=(uBgM*vec4(w,1.0)).xyz*0.5+0.5; if(s.x<0.0||s.x>1.0||s.y<0.0||s.y>1.0||s.z>1.0) return 1.0;
  return shEdge(uBgT,s,1024.0); }
uniform vec3 uLmpP; uniform float uLmpK; uniform float uDim; uniform vec4 uMood;
vec3 moodOf(vec3 a){ return mix(a,dot(a,vec3(0.3,0.59,0.11))*uMood.rgb,uMood.w); }
vec3 capLamp(vec3 w,vec3 N){ vec3 q=uLmpP-w; float d=length(q); return vec3(1.0,0.6,0.27)*uLmpK*(0.3+0.7*max(dot(N,q/max(d,0.01)),0.0))/(1.0+0.45*d*d)*1.9; }   // warm, and it does not reach far
vec3 capShade(vec3 N){ float sky=0.5+0.5*N.y;                  // the open sky fills from above, the sea a little from below
  float back=max(dot(N,normalize(vec3(-uSunW.x,0.25,-uSunW.z))),0.0);   // light thrown back off the water, on the side away from the sun
  return (mix(vec3(0.13,0.14,0.20),vec3(0.31,0.34,0.45),sky)+vec3(0.21,0.18,0.13)*back)*mix(1.5,1.0,uHard)*mix(1.45,1.0,uSunK); }
vec3 capTone(vec3 a,float lit){ float g=dot(a,vec3(0.3,0.59,0.11)); return mix(a*mix(vec3(1.0),a/max(g,0.05),0.22),a,smoothstep(0.0,0.5,lit)); }   // shade keeps its colour, a little deeper
`,
  // the same light for somebody else (people/cast.js): the sun is shared, the small shadow picture is their own
  make(H, ext, cy) {
    return Object.assign(Object.create(CAPT), { H, ext, cy, _m: null, rt: null, u: Object.assign({}, CAPT.u, { uShM: { value: new THREE.Matrix4() }, uShT: { value: null } }) });
  },
  ext: 0.95, // how far round him the small picture reaches, and how high above the hips its middle lies
  cy: 0.32,
  mat() {
    if (this._m) return this._m;
    const m = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.userData.noPoly = true; // (he has facets and tones of his own)
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader
        .replace('void main() {', 'varying vec3 vCapW; varying vec3 vCapN;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vCapW=(modelMatrix*vec4(transformed,1.0)).xyz; vCapN=inverseTransformDirection(transformedNormal,viewMatrix);');
      sh.fragmentShader = sh.fragmentShader
        .replace(
          'void main() {',
          CAPT.head +
            `uniform mat4 uShM; uniform sampler2D uShT; varying vec3 vCapW; varying vec3 vCapN;
float capShadow(vec3 w){ vec4 q=uShM*vec4(w,1.0); vec3 s=q.xyz*0.5+0.5; if(s.x<0.0||s.x>1.0||s.y<0.0||s.y>1.0||s.z>1.0) return 1.0;
  return shEdge(uShT,s,${this.size}.0); }
void main() {`
        )
        .replace(
          '#include <opaque_fragment>',
          `{ vec3 N=normalize(vCapN); vec3 V=normalize(cameraPosition-vCapW); if(dot(N,V)<0.0) N=-N;
    float nl=dot(N,uSunW);
    float sun=smoothstep(-0.05,mix(0.95,0.72,uHard),nl);
    float thrown=nl>0.0?min(capShadow(vCapW+N*0.014+uSunW*0.016),bigShadow(vCapW+N*0.03+uSunW*0.14)):0.0;   // (himself, and the sail and mast)
    float lit=sun*mix(1.0,thrown,0.92)*uSunK;
    vec3 shade=capShade(N), a=capTone(diffuseColor.rgb,lit);
    vec3 c=a*(shade+vec3(1.18,1.05,0.84)*lit*mix(0.9,1.1,uHard));
    float rim=pow(1.0-max(dot(N,V),0.0),3.0)*smoothstep(-0.1,0.7,N.y+0.5*nl);
    c+=(a*0.6+0.12)*rim*0.55*uHard;
    #if NUM_DIR_LIGHTS > 0
      c*=directionalLights[0].color/2.2;                       // the colour of the hour: gold, storm, night
    #endif
    c=mix(c,moodOf(c),0.6); c*=uDim; c+=a*capLamp(vCapW,N);
    outgoingLight=c+totalEmissiveRadiance; }
#include <opaque_fragment>`
        );
    };
    m.customProgramCacheKey = () => 'captain-light';
    return (this._m = m);
  },
  // before the picture is drawn: see him from the sun
  tick(R, sunDir, sunK) {
    const H = this.H;
    if (!H || !H.mesh) return;
    const u = this.u;
    if (sunDir) {
      u.uSunW.value.copy(sunDir);
      if (u.uSunW.value.y < 0.3) u.uSunW.value.y = 0.3; // (never quite level: he would be all shadow)
      u.uSunW.value.normalize();
    }
    if (sunK !== undefined) u.uSunK.value = sunK * (1 - 0.6 * (typeof CLSH !== 'undefined' ? CLSH.k : 0));
    if (!this.rt) {
      this.rt = new THREE.WebGLRenderTarget(this.size, this.size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
      this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 6);
      this.dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
      this.c = new THREE.Vector3();
      this.cc = new THREE.Color();
      u.uShT.value = this.rt.texture;
    }
    if (this === CAPT && SHALT.skip(0, u.uShM.value)) return;
    const cam = this.cam,
      c = this.c;
    H.g.updateWorldMatrix(true, true);
    H.torso.getWorldPosition(c);
    const s = H.g.getWorldScale(cam.position).x;
    c.y += this.cy * s;
    cam.left = cam.bottom = -this.ext * s;
    cam.right = cam.top = this.ext * s;
    cam.position.copy(c).addScaledVector(u.uSunW.value, 3);
    cam.lookAt(c);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    u.uShM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const L = [];
    H.flip.traverse(o => o.isMesh && !o.material.transparent && L.push(o));
    this.depth(R, H.flip, cam, this.rt, L);
    if (this === CAPT) SHALT.keep(0, u.uShM.value);
  },
  // a depth picture of the meshes in L, seen by cam
  depth(R, root, cam, rt, L) {
    const keep = L.map(o => o.material),
      rt0 = R.getRenderTarget(),
      a0 = R.getClearAlpha(),
      ac = R.autoClear;
    for (const o of L) o.material = this.dm;
    R.getClearColor(this.cc);
    R.setRenderTarget(rt);
    R.setClearColor(0xffffff, 1);
    R.autoClear = true;
    (this.raw || R.render).call(R, root, cam);
    R.autoClear = ac;
    R.setClearColor(this.cc, a0);
    R.setRenderTarget(rt0);
    L.forEach((o, i) => (o.material = keep[i]));
  }
};
if (typeof renderer !== 'undefined') CAPT.raw = renderer.render; // (as it is now, before other files hang things on it)
// called just before each picture (core/main-loop.js): the sun or moon in the sky, dimmed by the weather
// The two shadow pictures (his own, and the whole boat's) take turns: one is drawn, the other is the last
// one carried along with the boat. That halves their cost, and nothing swims, because the boat takes it with her.
const SHALT = {
  n: 0,
  M: [new THREE.Matrix4(), new THREE.Matrix4()], // how each picture was looked up when it was drawn
  W: [new THREE.Matrix4(), new THREE.Matrix4()], // and where the boat was then
  has: [false, false],
  inv: new THREE.Matrix4(),
  keep(k, m) {
    boat.updateWorldMatrix(true, false);
    this.M[k].copy(m);
    this.W[k].copy(boat.matrixWorld);
    this.has[k] = true;
  },
  skip(k, m) {
    if (!this.has[k] || this.n % 2 === k || SET.quality === 'low' || (typeof CUT !== 'undefined' && CUT.on)) return false;
    boat.updateWorldMatrix(true, false);
    const a = boat.matrixWorld.elements,
      b = this.W[k].elements;
    if (Math.abs(a[12] - b[12]) + Math.abs(a[14] - b[14]) > 2) return false; // (she was put somewhere else)
    m.copy(this.M[k]).multiply(this.W[k]).multiply(this.inv.copy(boat.matrixWorld).invert());
    return true;
  }
};
function captainLight() {
  if (!CAPT.H) return;
  SHALT.n++;
  CAPT.tick(renderer, KU.uSun.value, 0.45 + 0.55 * Math.min(1, MC.sun));
  BLIGHT.tick(renderer);
  if (typeof castLight === 'function') castLight(renderer);
}
const CAPTAIN_C = {
  skin: '#e8b48c', skinD: '#cf9570', coat: '#efbd4b', coatD: '#d3a03a', coatL: '#f4c95f', lining: '#b98a2f', white: '#efe7da', stripe: '#3b4f7a',
  navy: '#33456b', navyD: '#283756', cap: '#2f436c', capD: '#212d49', strap: '#7a6655', gold: '#f0bd45', beard: '#776b62', tache: '#988879', hair: '#54473f',
  ink: '#2b2624', boot: '#5f504a', bootD: '#493c38', button: '#4b4240'
};
// ---- the modelling kit: his, and the story people's (people/cast.js). bi(bone) gives a bone's number ----
function capKit(H, bi, mat, seed0) {
  let seed = seed0;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    CC = new Map(),
    cl = h => CC.get(h) || (CC.set(h, new THREE.Color(h)), CC.get(h)),
    mk = () => ({ p: [], n: [], c: [], si: [], sw: [] }),
    A3 = new THREE.Vector3(),
    B3 = new THREE.Vector3(),
    C3 = new THREE.Vector3();
  // T: a list of triangles [[a,b,c],...] (each corner [x,y,z]); flat facets, each a touch lighter or darker than its neighbour
  const tris = (D, T, col, W, o) => {
    o = o || {};
    const off = o.off;
    for (const t0 of T) {
      const t = o.warp ? t0.map(o.warp) : t0; // (warp: the same part on a body of another build)
      A3.set(...t[0]);
      B3.set(...t[1]).sub(A3);
      C3.set(...t[2]).sub(A3);
      B3.cross(C3);
      if (B3.lengthSq() < 1e-14) continue;
      B3.normalize();
      const base = typeof col === 'function' ? col((t0[0][0] + t0[1][0] + t0[2][0]) / 3, (Math.min(t0[0][1], t0[1][1], t0[2][1]) + Math.max(t0[0][1], t0[1][1], t0[2][1])) / 2, (t0[0][2] + t0[1][2] + t0[2][2]) / 3) : cl(col),
        j = o.jit === undefined ? 0.965 + 0.07 * rnd() : 1 + o.jit * (rnd() - 0.5);
      for (const i of [0, 2, 1]) {
        const q = t[i],
          n = o.nrm ? o.nrm(q) : [B3.x, B3.y, B3.z];
        D.p.push(q[0] - (off ? off[0] : 0), q[1] - (off ? off[1] : 0), -q[2] + (off ? off[2] : 0));
        D.n.push(n[0], n[1], -n[2]);
        D.c.push(base.r * j, base.g * j, base.b * j);
        if (W) {
          const w = (typeof W === 'function' ? W(...t0[i]) : [[W, 1]]).filter(e => e[1] > 0.001),
            s = w.reduce((a, e) => a + e[1], 0);
          for (let e = 0; e < 4; e++) {
            D.si.push(w[e] ? bi(w[e][0]) : 0);
            D.sw.push(w[e] ? w[e][1] / s : 0);
          }
        }
      }
      H.tris++;
    }
  };
  // rings [y, rx, rz, z, x] to triangles; a0..a1 an open skin (0 = front); box squares it; tw turns every other ring for diamonds
  const loft = (R, n, o) => {
    o = o || {};
    const full = o.a0 === undefined,
      e = 1 - (o.box || 0),
      f = v => Math.sign(v) * Math.pow(Math.abs(v), e),
      m = full ? n : n + 1,
      P = R.map((r, i) =>
        [...Array(m)].map((_, k) => {
          const a = full ? ((k + (o.tw && i % 2 ? 0.5 : 0)) / n) * TAU : (r[5] === undefined ? o.a0 : r[5]) + (((r[5] === undefined ? o.a1 : TAU - r[5]) - (r[5] === undefined ? o.a0 : r[5])) * k) / n;
          return [(r[4] || 0) + f(Math.sin(a)) * r[1], r[0] + (o.wave ? o.wave(a, i) : 0), (r[3] || 0) + f(Math.cos(a)) * r[2]];
        })
      ),
      T = [],
      up = R[1][0] > R[0][0] || o.up;
    for (let i = 0; i < R.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const q = (k + 1) % m,
          a = P[i][k],
          b = P[i][q],
          c = P[i + 1][k],
          d = P[i + 1][q],
          two = o.tw && i % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]];
        for (const t of two) T.push(up ? t : [t[0], t[2], t[1]]);
      }
    if (full && !o.open)
      for (const i of [0, R.length - 1]) {
        const c = [R[i][4] || 0, R[i][0], R[i][3] || 0];
        for (let k = 0; k < n; k++) T.push((i > 0) === !!up ? [P[i][k], P[i][(k + 1) % n], c] : [P[i][(k + 1) % n], P[i][k], c]);
      }
    return T;
  };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    norm = v => {
      const l = Math.hypot(...v) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a spike: a four-sided blade along a curve through three points, ridge outward (away from cen)
  const spike = (p0, p1, p2, w, th, cen, o) => {
    o = o || {};
    const n = o.n || 5,
      T = [],
      rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - t,
        p = [0, 1, 2].map(q => u * u * p0[q] + 2 * u * t * p1[q] + t * t * p2[q]),
        d = norm([0, 1, 2].map(q => 2 * u * (p1[q] - p0[q]) + 2 * t * (p2[q] - p1[q]))),
        out = norm([p[0] - cen[0], p[1] - cen[1], p[2] - cen[2]]),
        s = norm(cross(d, out)),
        up = norm(cross(s, d)),
        k = i === n ? 0 : (o.fat || 0.75) + (1 - (o.fat || 0.75)) * Math.sin(Math.PI * Math.min(1, t * 1.6 + 0.1)) - Math.pow(t, 2.2) * 0.75;
      rings.push([add(p, s, w * k), add(p, up, th * k), add(p, s, -w * k), add(p, up, -th * 0.6 * k)]);
    }
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 4; k++) {
        const q = (k + 1) % 4,
          a = rings[i][k],
          b = rings[i][q],
          c = rings[i + 1][k],
          d = rings[i + 1][q];
        T.push([a, b, d], [a, d, c]);
      }
    return T;
  };
  // a flat shape [x, y] with thickness: z(x, y) is where its back lies
  const plate = (P, z, th, o) => {
    const area = P.reduce((a, p, i) => a + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0),
      Q = area < 0 ? P.slice().reverse() : P,
      n = Q.length,
      cx = Q.reduce((a, p) => a + p[0], 0) / n,
      cy0 = Q.reduce((a, p) => a + p[1], 0) / n,
      bev = (o && o.bev) || 0,
      f = Q.map(p => [p[0] + (cx - p[0]) * bev, p[1] + (cy0 - p[1]) * bev, z(p[0], p[1]) + th]),
      b = Q.map(p => [p[0], p[1], z(p[0], p[1]) - ((o && o.deep) || 0.004)]),
      c = [cx, cy0, z(cx, cy0) + th * ((o && o.dome) || 1)],
      T = [];
    for (let i = 0; i < n; i++) {
      const q = (i + 1) % n;
      T.push([c, f[i], f[q]], [f[i], b[i], b[q]], [f[i], b[q], f[q]]);
    }
    return T;
  };
  const rect = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  const meshOf = D => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3));
    return g;
  };
  const piece = (par, base, o, fn) => {
    const D = mk();
    fn(D);
    const m = new THREE.Mesh(meshOf(D), mat);
    m.frustumCulled = false;
    m.position.set(o[0] - base[0], o[1] - base[1], -(o[2] - base[2]));
    par.add(m);
    return m;
  };
  return { rnd, cl, mk, tris, loft, spike, plate, rect, meshOf, piece, norm, cross };
}
// he as he is since v2.269, from Blender (tools/blender/models/captain.py): the same bones, in one skin. False: there is no such model, and the old one is built below
// (three to choose from, until he has chosen: DEV > New models, or ?captain=b)
let CAPTAIN_LOOK = 'a';
try {
  CAPTAIN_LOOK = localStorage.getItem('captainLook') || 'a';
} catch (e) {}
CAPTAIN_LOOK = (/[?&]captain=(\w+)/.exec(location.search) || [])[1] || CAPTAIN_LOOK;
function captainNext() {
  const L = ['a', 'b', 'c'],
    H = B.hero;
  if (!H.cap) return CAPTAIN_LOOK;
  CAPTAIN_LOOK = L[(L.indexOf(CAPTAIN_LOOK) + 1) % L.length];
  try {
    localStorage.setItem('captainLook', CAPTAIN_LOOK);
  } catch (e) {}
  // (the new skin is measured on him while he stands straight)
  const bones = H.mesh.skeleton.bones.slice(0, CAPTAIN_BONES),
    pose = bones.map(b => [b, b.quaternion.clone(), b.position.clone()]),
    old = H.mesh,
    par = H.g.parent,
    hat = H.head.children.filter(o => o.isMesh);
  pose.forEach(([b]) => b.quaternion.identity());
  for (const b of old.skeleton.bones.slice(CAPTAIN_BONES)) b.removeFromParent();
  H.hips.position.y = 0.4;
  H.body.position.y = 0;
  H.head.scale.setScalar(1);
  H.head.position.y += 0.02;
  H.flip.remove(old);
  par.remove(H.g);
  const at = [H.g.position.clone(), H.g.quaternion.clone(), H.g.scale.x];
  H.g.position.set(0, 0, 0);
  H.g.quaternion.identity();
  H.g.scale.setScalar(1);
  captainSkin(H);
  par.add(H.g);
  H.g.position.copy(at[0]);
  H.g.quaternion.copy(at[1]);
  H.g.scale.setScalar(at[2]);
  pose.forEach(([b, q, p]) => (b.quaternion.copy(q), b.position.copy(p)));
  hat.forEach(o => H.head.add(o));
  H.torso.add(H.book);
  if (typeof PIRG !== 'undefined' && PIRG.hatOn) castShow(H.cap, false);
  const i = BLIGHT.list.indexOf(old);
  if (i >= 0) BLIGHT.list.splice(i, 1), BLIGHT.add(H.mesh);
  return CAPTAIN_LOOK;
}
const CAPTAIN_BONES = 19;
function captainBaked(H, bones, mat, J, { tris, loft, piece, C }) {
  const name = 'captain ' + CAPTAIN_LOOK;
  if (!BAKED[name] || BAKE.off) return false;
  captainSkin(H);
  captainBook(H, J, tris, loft, piece, C);
  return true;
}
function captainSkin(H) {
  H.head.scale.setScalar(1.34);
  H.head.position.y -= 0.02;
  // (in the order of BONES in tools/blender/models/figure.py; he has no hem or plait of his own)
  const { J: j, two } = skinBaked(H, 'captain ' + CAPTAIN_LOOK, [H.body, H.hips, H.torso, H.neck, H.head, H.hips, H.head, H.head, H.head, H.arms[0], H.elbows[0], H.hands[0], H.legs[0], H.knees[0], H.arms[1], H.elbows[1], H.hands[1], H.legs[1], H.knees[1]], CAPT.mat());
  H.mesh.castShadow = true;
  H.brows = two('brow');
  H.brows.forEach(q => (q.userData.y0 = q.position.y));
  H.lids = two('lid');
  H.lids.forEach(q => (q.userData.shut = true));
  H.mouth = j('mouth');
  H.smile = j('smile');
  H.open = j('open');
  H.cap = j('cap');
  [...H.lids, H.smile, H.open].forEach(q => q && castShow(q, false));
}
function captainBook(H, J, tris, loft, piece, C) {
  H.book = piece(H.torso, [0, J.hip, 0], [0, 0.56, 0.31], D => {
    tris(D, loft([[0.552, 0.1, 0.075, 0.31], [0.562, 0.1, 0.075, 0.31]], 4), '#5b3a26', null, { off: [0, 0.56, 0.31] });
    tris(D, loft([[0.562, 0.09, 0.066, 0.31], [0.572, 0.09, 0.066, 0.31]], 4), '#fffaf0', null, { off: [0, 0.56, 0.31] });
  });
  H.pencil = piece(H.book, [0, 0.56, 0.31], [0.04, 0.575, 0.31], D => tris(D, loft([[0.575, 0.003, 0.003, 0.31, 0.04], [0.65, 0.006, 0.006, 0.31, 0.04]], 5), C.gold, null, { off: [0.04, 0.575, 0.31] }));
  H.pencil.rotation.z = -0.6;
  H.book.visible = false;
  CAPT.H = H;
  H.p = { lookY: 0, lookX: 0, hunch: 0, write: 0, stars: 0, smile: 0, worry: 0, duck: 0, blinkT: 2, blink: 0, tiller: 1 };
}
function captainBuild(cc) {
  const C = Object.assign({}, CAPTAIN_C, cc || {}),
    mat = CAPT.mat(),
    J = { hip: 0.4, knee: 0.215, sh: 0.752, shX: 0.165, elbow: 0.57, neck: 0.775, head: 0.81 },
    H = { g: new THREE.Group(), flip: new THREE.Group(), mats: { jacket: { color: new THREE.Color(C.coat) }, cap: { color: new THREE.Color(C.cap) } }, tris: 0, eyes: [], compass: null, hipY: J.hip, chibi: true, burly: true };
  H.g.add(H.flip);
  // ---- the skeleton ----
  const bones = [],
    bone = (par, x, y, z) => {
      const b = new THREE.Bone();
      b.position.set(x, y, -z);
      if (par) par.add(b);
      bones.push(b);
      return b;
    },
    bi = b => bones.indexOf(b);
  H.body = bone(null, 0, 0, 0);
  H.hips = bone(H.body, 0, J.hip, 0);
  H.torso = bone(H.hips, 0, 0, 0);
  H.neck = bone(H.torso, 0, J.neck - J.hip, 0);
  H.head = bone(H.neck, 0, J.head - J.neck, 0);
  H.capTip = bone(H.head, 0, 0.45, 0);
  H.capTip2 = bone(H.capTip, 0, 0.05, 0);
  H.arms = [];
  H.elbows = [];
  H.hands = [];
  H.legs = [];
  H.knees = [];
  for (const k of [-1, 1]) {
    const A = bone(H.torso, k * J.shX, J.sh - J.hip, 0),
      E = bone(A, k * 0.024, J.elbow - J.sh, 0);
    H.arms.push(A);
    H.elbows.push(E);
    H.hands.push(bone(E, k * 0.018, -0.15, 0.004));
    const L = bone(H.hips, k * 0.086, 0, 0);
    H.legs.push(L);
    H.knees.push(bone(L, k * 0.008, J.knee - J.hip, 0));
  }
  // (he has no scarf: its bones are kept, with nothing on them, for the animations that move it)
  H.scarf = [];
  for (let k = 0; k < 5; k++) H.scarf.push(bone(k ? H.scarf[k - 1] : H.torso, 0, k ? -0.05 : 0.35, 0));
  const { rnd, cl, mk, tris, loft, spike, plate, rect, meshOf, piece } = capKit(H, bi, mat, 7);
  if (typeof skinBaked === 'function' && captainBaked(H, bones, mat, J, { tris, loft, piece, C })) return H;
  const sm = (a, b, v) => {
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    },
    M = mk(),
    wT = (x, y) => {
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
    each = f => [-1, 1].forEach((k, s) => f(k, s));
  // ---- legs: straight trousers, rolled at the bottom; blocky boots ----
  each((k, s) => {
    tris(M, loft([[0.2, 0.069, 0.07, 0, k * 0.1], [0.28, 0.074, 0.078, 0, k * 0.094], [0.36, 0.079, 0.092, 0, k * 0.088], [0.43, 0.082, 0.102, 0, k * 0.074]], 8, { box: 0.3 }), C.navy, wLeg(s));
    tris(M, loft([[0.17, 0.076, 0.079, 0, k * 0.102], [0.178, 0.083, 0.085, 0, k * 0.102], [0.222, 0.082, 0.084, 0, k * 0.102], [0.231, 0.069, 0.071, 0, k * 0.102]], 8, { box: 0.3 }), '#40557f', H.knees[s]);
    tris(M, loft([[0.095, 0.064, 0.067, -0.006, k * 0.106], [0.178, 0.063, 0.066, 0, k * 0.104]], 8, { box: 0.3 }), C.boot, H.knees[s]);
    tris(M, loft([[0.03, 0.086, 0.136, 0.036, k * 0.12], [0.08, 0.083, 0.124, 0.034, k * 0.119], [0.123, 0.064, 0.07, 0.002, k * 0.108]], 8, { box: 0.36 }), C.boot, H.knees[s]);
    tris(M, loft([[0, 0.088, 0.139, 0.037, k * 0.12], [0.031, 0.089, 0.141, 0.037, k * 0.12]], 8, { box: 0.36 }), C.bootD, H.knees[s]);
  });
  // ---- the striped shirt, the seat of the trousers, the neck ----
  {
    const pr = [[0.385, 0.135, 0.115], [0.47, 0.148, 0.126], [0.6, 0.152, 0.127], [0.72, 0.142, 0.116], [0.775, 0.1, 0.092]],
      at = y => {
        let i = 0;
        while (i < pr.length - 2 && pr[i + 1][0] < y) i++;
        const a = pr[i],
          b = pr[i + 1],
          t = Math.min(1, (y - a[0]) / (b[0] - a[0]));
        return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      },
      R = [[0.4, 0.1, 0.09], at(0.415), at(0.445)];
    for (let i = 0; i <= 9; i++) R.push(at(0.479 + 0.0322 * i));
    tris(M, loft(R, 10, { box: 0.18 }), (x, y) => cl(y < 0.479 ? C.navy : Math.floor((y - 0.479) / 0.0322) % 2 ? C.stripe : C.white), wT);
    tris(M, loft([[0.745, 0.096, 0.09, 0.006], [0.775, 0.088, 0.084, 0.008], [0.86, 0.082, 0.078, 0.006]], 8), C.skinD, H.neck);
  }
  // ---- the coat: open, straight, a little flared ----
  const CR = [[0.343, 0.236, 0.184, 0], [0.43, 0.222, 0.174, 0], [0.55, 0.2, 0.159, 0], [0.66, 0.187, 0.147, 0], [0.752, 0.167, 0.13, 0], [0.8, 0.112, 0.1, -0.004]],
    BX = 0.2,
    P5 = 2 / (1 - BX),
    ring = y => {
      let i = 0;
      while (i < CR.length - 2 && CR[i + 1][0] < y) i++;
      const a = CR[i],
        b = CR[i + 1],
        t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
      return [1, 2, 3].map(q => a[q] + (b[q] - a[q]) * t);
    },
    zc = (x, y) => {
      const [rx, rz, z] = ring(y);
      return z + rz * Math.pow(Math.max(0.001, 1 - Math.pow(Math.min(0.999, Math.abs(x) / rx), P5)), 1 / P5);
    },
    wCoat = (x, y, z) => {
      if (y > 0.44) return wT(x, y);
      const d = sm(0.42, 0.3, y) * 0.55,
        r = sm(-0.06, 0.06, x),
        fr = 0.35 + 0.65 * sm(-0.1, 0.08, z);
      return [[H.hips, 1 - d * fr], [H.legs[1], d * fr * r], [H.legs[0], d * fr * (1 - r)]];
    };
  {
    // (the opening is as wide at the hem as at the chest: its angle for each ring gives x = 0.062)
    const op = r => Math.asin(Math.pow(0.062 / r[1], 1 / (1 - BX))),
      R = CR.map(r => [r[0], r[1], r[2], r[3], 0, op(r)]),
      hem = (a, i) => (i ? 0 : -0.014 * Math.cos(a)); // (lower in front than behind)
    tris(M, loft(R, 11, { a0: 0.3, a1: TAU - 0.3, box: BX, wave: hem }), C.coat, wCoat);
    tris(M, loft(R.map(r => [r[0], r[1] - 0.014, r[2] - 0.014, r[3], 0, r[5]]), 11, { a0: 0.3, a1: TAU - 0.3, box: BX, wave: hem }).map(t => [t[0], t[2], t[1]]), C.lining, wCoat);
    // the hem: closes the gap between cloth and lining
    const f = v => Math.sign(v) * Math.pow(Math.abs(v), 1 - BX),
      T = [];
    for (let i = 0; i < 11; i++) {
      const pt = (q, o) => {
        const a = R[0][5] + ((TAU - 2 * R[0][5]) * q) / 11;
        return [f(Math.sin(a)) * (R[0][1] - o), R[0][0] + hem(a, 0), f(Math.cos(a)) * (R[0][2] - o)];
      };
      T.push([pt(i, 0.014), pt(i + 1, 0.014), pt(i + 1, 0)], [pt(i, 0.014), pt(i + 1, 0), pt(i, 0)]);
    }
    tris(M, T, C.coatD, wCoat);
    each(k => {
      // the front edge: a flat band down each side
      const Y = [0.329, 0.43, 0.55, 0.66, 0.752],
        E = [];
      for (let i = 0; i < Y.length - 1; i++) E.push(...plate([[k * 0.058, Y[i]], [k * 0.094, Y[i]], [k * 0.094, Y[i + 1]], [k * 0.058, Y[i + 1]]], (x, y) => zc(x, y) - 0.004, 0.012));
      tris(M, E, C.coatL, wCoat, { jit: 0.03 });
      // dark square buttons
      for (const y of [0.692, 0.583]) tris(M, plate(rect(k * 0.085, y, 0.029, 0.036), (x, yy) => zc(x, yy) + 0.006, 0.014, { bev: 0.12 }), C.button, wT);
      // big pockets with a flap: flat boxes set across the corner of the coat
      const zk = (x, y) => {
        const a = zc(0.125, y),
          b = zc(0.195, y);
        return a + ((b - a) * (Math.abs(x) - 0.125)) / 0.07 + 0.012;
      };
      tris(M, plate([[k * 0.128, 0.37], [k * 0.213, 0.384], [k * 0.203, 0.5], [k * 0.128, 0.492]], zk, 0.012, { bev: 0.05, deep: 0.04 }), '#e6b346', wCoat);
      tris(M, plate([[k * 0.12, 0.476], [k * 0.212, 0.49], [k * 0.2, 0.536], [k * 0.122, 0.526]], zk, 0.03, { bev: 0.08, deep: 0.04 }), C.coatL, wT);
    });
    // the collar: stands up behind, folds over, and lies open on the chest in two wide lapels
    const K = [[0.77, 0.118, 0.1, -0.004, 0, 0.8], [0.852, 0.172, 0.134, -0.014, 0, 0.86], [0.832, 0.195, 0.156, -0.014, 0, 0.84], [0.765, 0.182, 0.154, -0.008, 0, 0.7]],
      Kt = loft(K, 9, { a0: 0.7, a1: TAU - 0.7, box: 0.1, up: 1 });
    tris(M, Kt, C.coatL, H.torso);
    tris(M, Kt.map(t => [t[0], t[2], t[1]]), C.coatD, H.torso);
    each(k => tris(M, plate([[k * 0.06, 0.728], [k * 0.092, 0.734], [k * 0.15, 0.782], [k * 0.187, 0.828], [k * 0.17, 0.853], [k * 0.122, 0.84], [k * 0.088, 0.79]], (x, y) => 0.138 - Math.max(0, y - 0.74) * 0.35 - Math.max(0, Math.abs(x) - 0.09) * 0.55, 0.022, { bev: 0.08, dome: 1.25 }), C.coatL, H.torso));
  }
  // ---- arms: straight thick sleeves, a square cuff, mitten hands with a thumb ----
  each((k, s) => {
    const X = y => k * (J.shX - 0.004 + (J.sh - y) * 0.12);
    tris(M, loft([[0.44, 0.05, 0.053, 0.004, X(0.44)], [0.565, 0.055, 0.059, 0, X(0.565)], [0.67, 0.074, 0.074, 0, X(0.675)], [0.752, 0.062, 0.07, 0, X(0.752)], [0.795, 0.036, 0.05, 0, X(0.8)]], 8, { box: 0.12 }), C.coat, wArm(s));
    tris(M, loft([[0.408, 0.054, 0.057, 0.004, X(0.408)], [0.413, 0.067, 0.07, 0.004, X(0.413)], [0.474, 0.066, 0.069, 0.003, X(0.474)], [0.482, 0.05, 0.053, 0.003, X(0.482)]], 8, { box: 0.2 }), C.coatL, H.elbows[s]);
    const hx = X(0.37);
    tris(M, loft([[0.292, 0.024, 0.033, 0.012, hx - k * 0.004], [0.322, 0.042, 0.05, 0.01, hx - k * 0.002], [0.368, 0.046, 0.053, 0.006, hx], [0.415, 0.039, 0.042, 0.004, hx]], 7, { box: 0.15 }), C.skin, H.hands[s]);
    tris(M, spike([hx - k * 0.012, 0.392, 0.032], [hx - k * 0.022, 0.375, 0.066], [hx - k * 0.02, 0.33, 0.066], 0.016, 0.02, [hx, 0.38, 0], { n: 3 }), C.skin, H.hands[s]);
  });
  // ---- the head: a soft block ----
  const cy = J.head,
    HB2 = 0.24,
    PH = 2 / (1 - HB2),
    HR = [[0.825, 0.1, 0.095, 0.012], [0.87, 0.14, 0.132, 0.004], [0.95, 0.151, 0.145, 0], [1.04, 0.153, 0.147, 0], [1.11, 0.148, 0.142, 0]],
    zf = (x, y) => {
      let i = 0;
      while (i < HR.length - 2 && HR[i + 1][0] < y) i++;
      const a = HR[i],
        b = HR[i + 1],
        t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))),
        L = q => a[q] + (b[q] - a[q]) * t;
      return L(3) + L(2) * Math.pow(Math.max(0.001, 1 - Math.pow(Math.min(0.999, Math.abs(x) / L(1)), PH)), 1 / PH);
    };
  // (chibi, like everybody since v2.256: a big head, big eyes low and wide apart, a button of a nose. ?oldmodels: as he was)
  const chibi = typeof BAKE === 'undefined' || !BAKE.off,
    oval = (x, y, w, h) => [[-0.28, -0.5], [0.28, -0.5], [0.5, -0.25], [0.5, 0.25], [0.28, 0.5], [-0.28, 0.5], [-0.5, 0.25], [-0.5, -0.25]].map(q => [x + q[0] * w, y + q[1] * h]);
  // (no facets on a face, like everybody: each corner looks straight out of the shape it lies on)
  tris(M, loft(HR, 20, { box: HB2 }), C.skin, H.head, !chibi ? { jit: 0.05 } : { jit: 0, nrm: q => {
    const a = HR.reduce((m, r) => (Math.abs(r[0] - q[1]) < Math.abs(m[0] - q[1]) ? r : m)),
      f = (v, r) => (Math.sign(v) * Math.pow(Math.min(1, Math.abs(v) / r), PH - 1)) / r,
      x = f(q[0], a[1]), z = f(q[2] - a[3], a[2]), y = q[1] < 0.9 ? (q[1] - 0.9) * 60 : 0,
      l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  } });
  each(k => tris(M, loft([[0.92, 0.016, 0.022, -0.004, k * 0.16], [0.944, 0.027, 0.034, -0.004, k * 0.163], [0.99, 0.028, 0.036, -0.004, k * 0.163], [1.01, 0.018, 0.024, -0.004, k * 0.16]], 6), C.skin, H.head));
  // hair: round the back and down in front of the ears
  tris(M, loft([[0.915, 0.128, 0.108, -0.045], [0.95, 0.156, 0.122, -0.038], [1.07, 0.166, 0.13, -0.034]], 12, { box: HB2 }), C.hair, H.head);
  each(k => tris(M, loft([[0.95, 0.012, 0.024, 0.05, k * 0.148], [1.06, 0.016, 0.04, 0.05, k * 0.152]], 5), C.hair, H.head));
  // the beard: a big faceted block round the jaw, higher at the sides than under the cheeks
  {
    const R = [[0.805, 0.062, 0.056, 0.058], [0.818, 0.098, 0.088, 0.048], [0.868, 0.148, 0.126, 0.036], [0.908, 0.158, 0.13, 0.03], [0.944, 0.156, 0.121, 0.024]],
      T = loft(R, 12, { box: 0.14, wave: (a, i) => (i === 4 ? 0.03 * Math.pow(Math.abs(Math.sin(a)), 1.6) - 0.016 : i === 3 ? 0.012 * Math.abs(Math.sin(a)) : 0) });
    tris(M, T, C.beard, H.head, { jit: 0.12 });
  }
  // the moustache: two heavy wedges from under the nose
  each(k => {
    const a = [0, 0.96, 0.18],
      b = [k * 0.068, 0.956, 0.172],
      c = [k * 0.112, 0.896, 0.148],
      d = [k * 0.054, 0.912, 0.184],
      e = [0, 0.92, 0.19],
      m = [k * 0.034, 0.94, 0.203],
      g = [0, 0.942, 0.205],
      bk = p => [p[0], p[1], 0.13],
      T = [[g, m, a], [m, b, a], [m, c, b], [m, d, c], [m, e, d], [m, g, e], [a, b, bk(b)], [a, bk(b), bk(a)], [b, c, bk(b)], [e, bk(e), d], [d, bk(d), c], [d, bk(e), bk(d)]];
    tris(M, k > 0 ? T.map(t => [t[0], t[1], t[2]]) : T.map(t => [t[0], t[2], t[1]]), C.tache, H.head, { jit: 0.1 });
  });
  // the nose: a plain wedge
  {
    const w = chibi ? 0.02 : 0.027,
      t = [0, chibi ? 0.986 : 1.002, zf(0, 1.002) + 0.002],
      l = [-w, 0.954, zf(w, 0.954)],
      r = [w, 0.954, zf(w, 0.954)],
      n = [0, 0.96, zf(0, 0.96) + (chibi ? 0.036 : 0.048)];
    tris(M, [[t, l, n], [t, n, r], [l, r, n]], '#f0bf98', H.head, { jit: 0.04 });
  }
  // the eyes: two dark upright blocks
  const EX = chibi ? 0.077 : 0.0715,
    EY = chibi ? 0.991 : 0.994;
  each(k => {
    if (!chibi) return tris(M, plate(rect(k * EX, EY, 0.027, 0.052), zf, 0.007), C.ink, H.head, { jit: 0 });
    tris(M, plate(oval(k * EX, EY, 0.048, 0.074), zf, 0.006), C.ink, H.head, { jit: 0 });
    tris(M, plate(oval(k * EX, EY - 0.005, 0.037, 0.054), zf, 0.0074), '#7a5636', H.head, { jit: 0 }); // (brown, a dark middle)
    tris(M, plate(oval(k * EX, EY, 0.019, 0.032), zf, 0.0086), C.ink, H.head, { jit: 0 });
    tris(M, plate(oval(k * EX - 0.008, EY + 0.015, 0.018, 0.021), zf, 0.0102), '#f6efe2', H.head, { jit: 0 });
    tris(M, plate(oval(k * EX + 0.009, EY - 0.018, 0.01, 0.011), zf, 0.0102), '#efe6d6', H.head, { jit: 0 });
  });
  H.capFrom = M.p.length / 3; // (the cap is the last thing in his mesh: draw up to here and it is off. boat/pirate-gear.js)
  // ---- the cap: a wide crown in big facets, a strap with brass buttons, a short peak, a gold anchor ----
  {
    const CB = [[1.036, 0.172, 0.166], [1.043, 0.18, 0.174], [1.068, 0.187, 0.18], [1.1, 0.22, 0.211], [1.152, 0.224, 0.215], [1.224, 0.152, 0.148], [1.275, 0.006, 0.006]],
      N = 10,
      // a point on the cap: angle, height, how far off the cloth (on the flat of the facet, so nothing sinks into it)
      on = (a, y, o) => {
        let i = 0;
        while (i < CB.length - 2 && CB[i + 1][0] < y) i++;
        const t = (y - CB[i][0]) / (CB[i + 1][0] - CB[i][0]),
          rx = CB[i][1] + (CB[i + 1][1] - CB[i][1]) * t + o,
          rz = CB[i][2] + (CB[i + 1][2] - CB[i][2]) * t + o,
          q = (a / TAU) * N,
          k = Math.floor(q + 1e-6),
          V = m => [Math.sin((m / N) * TAU) * rx, y, Math.cos((m / N) * TAU) * rz],
          A = V(k),
          B4 = V(k + 1);
        return A.map((v, m) => v + (B4[m] - v) * (q - k));
      };
    tris(M, loft(CB.slice(0, 4), N), C.capD, H.head);
    tris(M, loft(CB.slice(3), N), C.cap, H.head, { jit: 0.12 });
    // the strap rises over the front, from button to button
    {
      const D3 = Math.PI / 180,
        S2 = [[-52, 1.07, 1.092], [-36, 1.076, 1.101], [0, 1.081, 1.115], [36, 1.076, 1.101], [52, 1.07, 1.092]],
        T = [],
        // (each facet in two bands, because the cap bends at 1.1)
        rows = S2.map(q => [q[1], (q[1] + q[2]) / 2, q[2]].map(y => on(q[0] * D3, y, 0.007)));
      for (let i = 0; i < 4; i++)
        for (let m = 0; m < 2; m++) T.push([rows[i][m], rows[i + 1][m], rows[i + 1][m + 1]], [rows[i][m], rows[i + 1][m + 1], rows[i][m + 1]]);
      tris(M, T, C.strap, H.head, { jit: 0.1 });
      each(k => {
        const p = on(k * 52 * D3, 1.082, 0.006);
        tris(M, loft([[1.066, 0.009, 0.009, p[2], p[0]], [1.075, 0.015, 0.015, p[2], p[0]], [1.09, 0.015, 0.015, p[2], p[0]], [1.099, 0.009, 0.009, p[2], p[0]]], 7), C.gold, H.head);
      });
    }
    // a short dark peak, high enough to leave his brows free
    tris(M, loft([[1.07, 0.18, 0.172], [1.057, 0.182, 0.202], [1.049, 0.179, 0.199], [1.056, 0.17, 0.164]], 9, { a0: -1.1, a1: 1.1, box: 0.06 }), C.ink, H.head);
    // the anchor leans back with the crown
    const za = (x, y) => (y > 1.152 ? 0.2155 - (y - 1.152) * 0.93 : 0.2115 + (y - 1.1) * 0.077) - Math.abs(x) * 0.31,
      A = [],
      put = p => A.push(...plate(p, za, 0.012));
    put(rect(0, 1.176, 0.0125, 0.068));
    put(rect(0, 1.199, 0.04, 0.01));
    for (let i = 0; i < 10; i++) {
      const p = (q, r) => [Math.cos((q / 10) * TAU) * r, 1.221 + Math.sin((q / 10) * TAU) * r];
      put([p(i, 0.0068), p(i + 1, 0.0068), p(i + 1, 0.0152), p(i, 0.0152)]);
    }
    each(k => {
      // the arm sweeps up from a point at the foot, and ends in a broad fluke
      const L = [[0, 1.137, 1.156], [0.013, 1.142, 1.157], [0.025, 1.151, 1.164], [0.034, 1.164, 1.174]];
      for (let i = 0; i < 3; i++) put([[k * L[i][0], L[i][1]], [k * L[i + 1][0], L[i + 1][1]], [k * (L[i + 1][0] - 0.006), L[i + 1][2]], [k * Math.max(0, L[i][0] - 0.006), L[i][2]]]);
      put([[k * 0.02, 1.173], [k * 0.043, 1.163], [k * 0.041, 1.192]]);
    });
    tris(M, A, C.gold, H.head, { jit: 0.05 });
  }
  {
    const g = meshOf(M);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(M.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(M.sw, 4));
    const m = new THREE.SkinnedMesh(g, mat);
    m.castShadow = true;
    m.frustumCulled = false;
    m.add(H.body);
    H.flip.add(m);
    H.g.updateMatrixWorld(true);
    m.bind(new THREE.Skeleton(bones));
    H.mesh = m;
  }
  // ---- the parts that act: brows, eyelids, the mouth; the logbook ----
  const hb = [0, J.head, 0];
  H.brows = [];
  H.lids = [];
  each(k => {
    const o = [k * 0.074, 1.041, 0.15],
      off = { off: o, jit: 0.05 };
    const b = piece(H.head, hb, o, D => tris(D, plate([[k * 0.038, 1.027], [k * 0.109, 1.024], [k * 0.093, 1.052], [k * 0.044, 1.054]], zf, 0.016, { bev: 0.08 }), C.hair, null, off));
    if (chibi) b.position.y += 0.014;
    b.userData.y0 = b.position.y;
    H.brows.push(b);
    const lo = [k * EX, EY + (chibi ? 0.04 : 0.028), 0.15];
    const lid = piece(H.head, hb, lo, D => {
      tris(D, plate(chibi ? oval(k * EX, EY, 0.057, 0.083) : rect(k * EX, EY, 0.034, 0.058), zf, chibi ? 0.0115 : 0.01), C.skin, null, { off: lo, jit: 0 });
      tris(D, plate(rect(k * EX, EY - 0.01, chibi ? 0.052 : 0.034, 0.008), zf, chibi ? 0.0135 : 0.012), C.ink, null, { off: lo, jit: 0 });
    });
    lid.userData.shut = true;
    H.lids.push(lid);
  });
  H.lids.forEach(l => (l.scale.y = 0.05));
  const mo = [0, 0.9, 0.17],
    mz = (x, y) => 0.176 - Math.abs(x) * 0.32 - Math.max(0, 0.89 - y) * 0.3;
  // the line of his mouth, turned down under the moustache; and a grin for a good catch
  H.mouth = piece(H.head, hb, mo, D => each(k => tris(D, plate([[0, 0.905], [0, 0.919], [k * 0.102, 0.894], [k * 0.106, 0.883]], mz, 0.012), C.ink, null, { off: mo, jit: 0 })));
  H.smile = piece(H.head, hb, mo, D => {
    tris(D, plate([[-0.066, 0.912], [0.066, 0.912], [0.048, 0.880], [0.02, 0.868], [-0.02, 0.868], [-0.048, 0.880]], mz, 0.012), C.ink, null, { off: mo, jit: 0 });
    tris(D, plate([[-0.055, 0.911], [0.055, 0.911], [0.046, 0.892], [-0.046, 0.892]], mz, 0.016), '#fffaf0', null, { off: mo, jit: 0 });
  });
  H.smile.visible = false;
  if (chibi) {
    H.head.scale.setScalar(1.34);
    H.head.position.y -= 0.02;
  }
  H.kit = { tris, loft, spike, plate, piece, zf, hb, C }; // (for what he puts on later)
  captainBook(H, J, tris, loft, piece, C);
  return H;
}
