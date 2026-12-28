// =====================================================================
//  SEA ENCOUNTERS: pirates, a cargo rush, a whirlpool, the kraken, a bottle with a treasure map
//  One comes along every few minutes of open-water sailing. Tap the coin purse to call the next one.
// =====================================================================
// how long they keep after you before giving up (longer in the first sea: there, running away is the lesson)
const pirLast = () => (LOG.open <= 1 ? 85 : 65) * BAL.pirTime;
const coinEl = $('coin'),
  encEl = $('enc');

function coinUI() {
  coinEl.innerHTML = ik('coin') + ' <b>' + LOG.coins + '</b>';
}
function coins(n, why) {
  LOG.coins = Math.max(0, LOG.coins + n);
  coinUI();
  saveLog();
  coinEl.classList.remove('pop');
  void coinEl.offsetWidth;
  coinEl.classList.add('pop');
  coinEl.classList.toggle('neg', n < 0);
  // (during an event its result card counts the coins, and in a harbour the purse does)
  if (why && !(EVUI.snap.enc || EVUI.snap.sev) && !(HBR.e && n < 20)) say('', (n >= 0 ? '+' : '') + n + ' coins · ' + why);
}
coinUI();
const ENC = {
  cool: 110,
  cur: null,
  order: ['pirates', 'cargo', 'whirl', 'kraken', 'bottle'],
  last: null,
  tgt: null,
  g: new THREE.Group()
};
scene.add(ENC.g);
const ENC_NAME = {
  pirates: 'Pirates!',
  cargo: 'Cargo adrift',
  whirl: 'Whirlpool',
  kraken: 'The kraken',
  bottle: 'A jug'
};
// warning rings on the water: a ring that fills in as the strike comes; then a splash
const RINGS = [];
function warnRing(x, z, r, fuse, col, cb) {
  let R = RINGS.find(q => !q.on);
  if (!R) {
    const g = new THREE.Group();
    const ring = softRing(0.78, 1.04, { opacity: 0.9, torn: 0.22 }),
      fill = softRing(0, 1, { opacity: 0.3, torn: 0.3 });
    g.add(ring);
    g.add(fill);
    ring.renderOrder = fill.renderOrder = 3;
    ENC.g.add(g);
    R = { g, ring, fill };
    RINGS.push(R);
  }
  Object.assign(R, { on: true, x, z, r, t: 0, fuse, cb });
  R.ring.material.color.setHex(col);
  R.fill.material.color.setHex(col);
  R.g.visible = true;
  return R;
}
function ringsUpdate(dt) {
  for (const R of RINGS) {
    if (!R.on) continue;
    R.t += dt;
    const k = R.t / R.fuse;
    R.g.position.set(R.x, seaY(R.x, R.z) + 0.2, R.z);
    R.ring.scale.setScalar(R.r);
    R.fill.scale.setScalar(R.r * Math.min(1, k));
    R.ring.material.opacity = 0.55 + 0.45 * Math.sin(time * (8 + k * 14));
    R.fill.material.opacity = 0.18 + 0.25 * k;
    if (k >= 1) {
      R.on = false;
      R.g.visible = false;
      splash(R.x, R.z, R.r);
      if (R.cb) R.cb(Math.hypot(B.x - R.x, B.z - R.z) < R.r + 1.2);
    }
  }
}
// splashes: a crown of water that jumps up, leans out, breaks into fingers and falls back (torn by the same brush as her bow wave), a few
//  small drops thrown out of it, and foam that spreads where it came down. Every crown is one copy of the same sleeve, every drop one
//  copy of the same chip: two drawing commands for all the splashes there are
const SPLC = { n: 16, L: [], m: null };
{
  // the sleeve: round (a) and from the water up (v)
  const p = [],
    N = 16,
    M = 4;
  for (let i = 0; i < N; i++)
    for (let k = 0; k < M; k++)
      for (const [q, w] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) p.push((i + q) / N, (k + w) / M, 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('aSp', new THREE.InstancedBufferAttribute(new Float32Array(SPLC.n * 4), 4)); // how far on (0..1), how high, how wide it opens, its own number
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.userData.noPoly = true;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uWvT: SU.uWv, uP3: SU.uP3, uShal: SU.uShal });
    sh.vertexShader =
      'attribute vec4 aSp; varying vec3 vSp; varying vec2 vSq;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `float an=position.x*6.28318, v=position.y, t=aSp.x, fi=0.66+0.22*sin(an*3.0+aSp.w)+0.13*sin(an*5.0-aSp.w*2.3);
  float up=4.0*t*(1.0-t)*(1.0-0.25*t), rr=(0.40+0.30*t)+aSp.z*v*v*(0.25+1.15*t);
  vec3 transformed=vec3(sin(an)*rr,aSp.y*fi*v*up*(1.0-0.30*v*v*t)-0.12,cos(an)*rr); vSp=vec3(position.xy,t); vSq=vec2(aSp.w,sin(an-0.7));`
      );
    sh.fragmentShader =
      'uniform sampler2D uWvT; uniform vec3 uP3,uShal; varying vec3 vSp; varying vec2 vSq;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  { float v=vSp.y, t=vSp.z, g=0.62*texture2D(uWvT,vec2(vSp.x*2.0+vSq.x,v*0.30-t*0.55+vSq.x)).b+0.38*texture2D(uWvT,vec2(vSp.x*5.0,v*0.75-t*1.1+vSq.x*0.7)).b;
    float th=0.20+0.44*v*v+0.42*t*t, e=fwidth(g)+0.02, fo=smoothstep(th-e,th+e,g); if(fo<0.02) discard;
    vec3 wc=mix(uShal,uP3,0.55); diffuseColor.rgb*=mix(vec3(0.74,0.86,0.93),vec3(1.0),smoothstep(-0.25,0.15,vSq.y+0.9*(g-0.5))); diffuseColor.rgb=mix(mix(diffuseColor.rgb,wc,0.55),diffuseColor.rgb,smoothstep(0.02,0.16,g-th)); diffuseColor.a*=fo*(1.0-smoothstep(0.82,1.0,t)); }`
      );
  };
  SPLC.m = new THREE.InstancedMesh(g, m, SPLC.n);
  SPLC.m.frustumCulled = false;
  SPLC.m.visible = false;
  SPLC.m.renderOrder = 3;
  scene.add(SPLC.m);
}
function splashCrown(x, z, r, h, open, T) {
  let c = SPLC.L.find(q => !q.on);
  if (!c) {
    if (SPLC.L.length >= SPLC.n) return;
    SPLC.L.push((c = {}));
  }
  Object.assign(c, { on: true, t: 0, x, z, r, h, open, T, id: Math.random() * 6 });
}
const SPL = [],
  SPL_MAX = 200,
  SPLI = (() => {
    // a drop: a long uneven crystal, its faces in white, pale and shade
    const p = [],
      c = [],
      mid = [0, 1, 2, 3].map(k => [Math.sin(k * 1.571 + 0.3) * (0.42 + 0.1 * (k % 2)), -0.12 + 0.1 * (k % 3), Math.cos(k * 1.571 + 0.3) * (0.46 - 0.08 * (k % 2))]),
      sh = [[1, 1, 1], [0.8, 0.9, 0.97], [0.93, 0.97, 1], [0.66, 0.8, 0.92]];
    for (let k = 0; k < 4; k++)
      for (const [t, q] of [[[0, 1, 0], 0], [[0, -0.7, 0], 1]]) {
        const a = mid[k],
          b = mid[(k + 1) % 4];
        p.push(...(q ? [...b, ...a] : [...a, ...b]), ...t);
        for (let i = 0; i < 3; i++) c.push(...sh[(k + q) % 4]);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), SPL_MAX);
    m.userData.noPoly = true;
    return m;
  })(),
  SPLF = [], // the foam it leaves
  _splM = new THREE.Matrix4(),
  _splP = new THREE.Vector3(),
  _splS = new THREE.Vector3(),
  _splV = new THREE.Vector3(),
  _splU = new THREE.Vector3(0, 1, 0),
  _splQ = new THREE.Quaternion();
SPLI.count = 0;
SPLI.frustumCulled = false;
scene.add(SPLI);
function splash(x, z, r) {
  const big = Math.min(1, r / 5),
    n = r < 0.12 ? 3 : r < 0.5 ? 6 : Math.round(9 + 12 * big);
  if (r >= 0.25) {
    // the crown, and out of the middle of a big one a column
    const q = Math.min(3.4, 0.45 + 0.62 * r);
    splashCrown(x, z, q, 1.15 + 0.35 * big, 1, 0.75 + 0.5 * big);
    if (r >= 1.5) splashCrown(x, z, q * 0.62, 2.5 + 0.7 * big, 0.5, 1.05 + 0.5 * big);
  }
  for (let k = 0; k < n; k++) {
    let s = SPL.find(q => !q.on);
    if (!s) {
      if (SPL.length >= SPL_MAX) return;
      s = {};
      SPL.push(s);
    }
    const a = (k / n) * TAU + Math.random() * 0.7,
      u = Math.random(),
      w = Math.min(3.4, 0.7 + 0.55 * r);
    Object.assign(s, {
      on: true,
      t: 0,
      x: x + Math.cos(a) * r * 0.3,
      z: z + Math.sin(a) * r * 0.3,
      vx: Math.cos(a) * (0.5 + 0.8 * u) * w,
      vz: Math.sin(a) * (0.5 + 0.8 * u) * w,
      vy: r < 0.5 ? 1.6 + 1.9 * u : (3.2 + 3.6 * Math.random()) * (0.7 + 0.5 * big),
      s: r < 0.5 ? 0.035 + 0.1 * r * (0.6 + u) : (0.05 + 0.09 * u * u) * (1 + 1.1 * big)
    });
  }
  if (r >= 0.6) {
    let F = SPLF.find(q => !q.on);
    if (!F) {
      if (SPLF.length >= 10) return;
      F = { m: softRing(0.25, 1, { opacity: 0, torn: 0.9, lace: 1 }) };
      F.m.renderOrder = 2;
      scene.add(F.m);
      SPLF.push(F);
    }
    Object.assign(F, { on: true, t: 0, x, z, r: 0.7 + r * 0.9 });
  }
}
function splashUpdate(dt) {
  let n = 0;
  for (const s of SPL) {
    if (!s.on) continue;
    s.t += dt;
    const vy = s.vy - 9.8 * s.t,
      x = s.x + s.vx * s.t,
      z = s.z + s.vz * s.t,
      h = s.vy * s.t - 4.9 * s.t * s.t;
    if (h < -0.25 || s.t > 3) {
      s.on = false;
      continue;
    }
    // stretched along its way: long on the rise and in the fall, round at the top
    const v = Math.hypot(s.vx, vy, s.vz) || 1,
      k = s.s * Math.min(1, 0.5 + s.t * 5) * (1 - 0.35 * Math.min(1, s.t / 2));
    _splP.set(x, seaYq(s.x, s.z) + h, z);
    _splS.set(k, k * (1.0 + 0.11 * Math.min(9, v)), k);
    _splQ.setFromUnitVectors(_splU, _splV.set(s.vx / v, vy / v, s.vz / v));
    SPLI.setMatrixAt(n++, _splM.compose(_splP, _splQ, _splS));
  }
  // the crowns
  {
    let q = 0;
    const A = SPLC.m.geometry.attributes.aSp;
    for (const c of SPLC.L) {
      if (!c.on) continue;
      c.t += dt / c.T;
      if (c.t >= 1) {
        c.on = false;
        continue;
      }
      _splP.set(c.x, seaYq(c.x, c.z), c.z);
      SPLC.m.setMatrixAt(q, _splM.compose(_splP, _splQ.identity(), _splS.setScalar(c.r)));
      A.setXYZW(q++, c.t, c.h, c.open, c.id);
    }
    SPLC.m.count = q;
    SPLC.m.visible = q > 0;
    if (q) {
      SPLC.m.instanceMatrix.needsUpdate = A.needsUpdate = true;
      SPLC.m.material.color.copy(MC.tint);
    }
  }
  SPLI.material.color.copy(MC.tint);
  SPLI.count = n;
  SPLI.visible = n > 0;
  if (n) SPLI.instanceMatrix.needsUpdate = true;
  for (const F of SPLF) {
    if (!F.on) continue;
    F.t += dt;
    const u = F.t / 2.4;
    if (u >= 1) {
      F.on = F.m.visible = false;
      continue;
    }
    F.m.visible = true;
    F.m.position.set(F.x, seaYq(F.x, F.z) + 0.12, F.z);
    F.m.scale.setScalar(F.r * (0.45 + 0.75 * Math.sqrt(u)));
    F.m.material.color.copy(MC.tint);
    F.m.material.opacity = 0.95 * (1 - u) * Math.min(1, F.t * 8);
  }
}
function hitBoat(n, why, grab, soft) {
  B.speed *= grab ? 0.05 : soft ? 0.72 : 0.3;
  if (soft && typeof hullWear === 'function') hullWear(3, why);
  SHAKE = Math.max(SHAKE, grab ? 1 : 0.7);
  thud(0.8);
  if (navigator.vibrate)
    try {
      navigator.vibrate(grab ? [80, 60, 160] : [60]);
    } catch (e) {}
  coins(-n, why);
}
const spotFrom = (dist, spread, base) => {
  for (let t = 0; t < 30; t++) {
    const a = base === undefined ? Math.random() * TAU : base + (Math.random() - 0.5) * spread,
      x = B.x - Math.sin(a) * dist,
      z = B.z - Math.cos(a) * dist;
    if (waterOK(x, z)) return { x, z, a };
  }
  return null;
};
function encHUD(t) {
  if (encEl._h !== t) encEl.innerHTML = inkText((encEl._h = t)); // (only when it changes)
  encEl.style.opacity = t ? 1 : 0;
}
function encStart(k) {
  // never while you are tied up in a harbour (or gliding in or out)
  if ((typeof HBR !== 'undefined' && HBR.e) || (typeof DOCK !== 'undefined' && (DOCK.on || DOCK.out)))
    return false;
  if (ENC.cur) encEnd(null);
  LQ.length = 0;
  lineT = Math.min(lineT, 0.3);
  if (k === 'bottle' && LOG.tmap) k = 'cargo';
  if (k === 'kraken') ENC.krakAt = time;
  if (k === 'pirates') ENC.pirAt = time;
  const E = { k, t: 0, hits: 0 };
  let ok = true;
  if (k === 'pirates') {
    // from astern, on a quarter, well off: you see the black sail before she can fire
    const p = spotFrom(270, 0.6, B.h + Math.PI + (Math.random() < 0.5 ? 0.6 : -0.6));
    if (!p) ok = false;
    else {
      const r = mkRival(0x262428, 0x3a3436);
      r.g.scale.setScalar(1.9);
      // (the skull at the masthead, instead of a pennant: you know her from afar)
      const jr = jollyRoger();
      jr.position.copy(r.g.userData.pen.position);
      r.g.userData.pen.visible = false;
      r.g.add(jr);
      Object.assign(E, {
        ship: r,
        x: p.x,
        z: p.z,
        h: Math.atan2(-(B.x - p.x), -(B.z - p.z)),
        sp: 4,
        tack: 1,
        tackT: 0,
        fire: 3,
        wT: 0,
        wf: WX.loc.wf,
        ws: WX.loc.ws
      });
      say('', again('pirates', 'A black sail astern, and she is coming about. Outrun her, and watch for the splash rings.'));
      E.shots = 0;
    }
  } else if (k === 'cargo') {
    const p = spotFrom(110, 1.2, B.h);
    if (!p) ok = false;
    else {
      E.items = [];
      E.T = 70;
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * TAU,
          d = 10 + Math.random() * 75;
        const x = p.x + Math.cos(a) * d,
          z = p.z + Math.sin(a) * d;
        if (!waterOK(x, z)) continue;
        const bar = Math.random() < 0.4,
          // one strongbox among them: gold bands round it, worth the most
          box = !E.items.some(q => q.box) && !bar,
          m = propCargo(i, bar ? 'barrel' : box ? 'strong' : 'crate');
        ENC.g.add(m);
        E.items.push({ m, x, z, r: Math.random() * TAU, live: true, box });
      }
      // a crate is worth a little more each sea out (things cost more there too)
      E.val =
        BAL.cargo * 3 +
        Math.max(0, SEA_ORDER.indexOf(typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king'));
      say('', again('cargo', 'A ship has lost her deck cargo. Scoop up what you can before it sinks!'));
    }
  } else if (k === 'whirl') {
    const p = spotFrom(70, 0.5, B.h);
    if (!p) ok = false;
    else {
      // one long spiral of torn foam, winding down into the dark. The water itself rides the same waves as the sea around it
      const R = 58,
        mat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
          uniforms: { uT: { value: 0 }, uTs: SU.uT, uWk: SU.uWk, uWa: SU.uWa, uWvT: SU.uWv, uP0: SU.uP0, uP1: SU.uP1, uP3: SU.uP3, uP4: SU.uP4, uIn: { value: 0 } },
          vertexShader:
            'uniform vec4 uWk[6]; uniform vec2 uWa[6]; uniform float uTs; varying vec2 vU; void main(){ vU=position.xz/58.0; vec4 w=modelMatrix*vec4(position,1.0); float h=0.0; for(int i=0;i<5;i++) h+=uWa[i].x*cos(uWk[i].z*dot(uWk[i].xy,w.xz)-uWk[i].w*uTs); w.y=h+0.16; gl_Position=projectionMatrix*viewMatrix*w; }',
          fragmentShader: `uniform float uT; uniform float uIn; uniform sampler2D uWvT; uniform vec3 uP0; uniform vec3 uP1; uniform vec3 uP3; uniform vec3 uP4; varying vec2 vU;
            void main(){ float r=length(vU); if(r>1.0) discard; float a=atan(vU.y,vU.x)/6.28318, lr=log(r+0.035);
              float g=0.62*texture2D(uWvT,vec2(a*3.0+lr*2.7+uT*0.50,lr*1.15+uT*0.10)).b+0.38*texture2D(uWvT,vec2(a*7.0+lr*6.3+uT*1.10,lr*2.60+uT*0.16+0.4)).b;
              float ph=a+1.25*lr+uT*0.17, f=abs(fract(ph)-0.5+0.16*(g-0.5)), wd=0.12+0.10*smoothstep(0.2,0.9,r), arm=exp(-(f*f)/(wd*wd));   // (the arm: one, and never the same width twice)
              float rim=smoothstep(1.0,0.62,r+0.35*(g-0.5)), th=0.97-0.60*arm*smoothstep(0.04,0.16,r)*mix(0.55,1.0,rim), foam=smoothstep(th-0.05,th+0.05,g)*rim;
              float eye=exp(-pow((r-0.085)/0.035,2.0)); foam=max(foam,smoothstep(0.62,0.74,g+0.45*eye-0.10)*eye);
              vec3 c=mix(uP1,uP0*0.42,smoothstep(0.75,0.06,r)); c*=1.0-0.30*smoothstep(0.10,0.42,f)*smoothstep(0.95,0.3,r); c=mix(c,uP3,0.16*smoothstep(0.55,0.75,g)*(1.0-arm)*rim);   // (the hollow between two turns lies in shade)
              c*=smoothstep(0.0,0.075,r)*0.85+0.15; c=mix(c,mix(uP3,uP4,smoothstep(0.02,0.16,g-th)),foam);
              gl_FragColor=vec4(c,max(foam*0.95,smoothstep(1.0,0.50,r+0.30*(g-0.5))*0.93)*uIn);
              #include <colorspace_fragment>
            }`
        });
      const disc = new THREE.Mesh(new THREE.RingGeometry(0.01, R, 56, 16).rotateX(-Math.PI / 2), mat);
      disc.frustumCulled = false;
      disc.renderOrder = 2;
      ENC.g.add(disc);
      Object.assign(E, { x: p.x, z: p.z, R, disc, mat, inside: false, life: 45 });
      say('', again('whirl', 'The sea is turning in a great slow circle. Keep your speed up, and sling yourself out of it.'));
    }
  } else if (k === 'kraken') {
    Object.assign(E, { T: 52, ang: Math.random() * TAU, next: 9.5, arms: [] });
    // (its shadow, coming up from under you, is drawn in the water itself: krakenUnder in render/wonders.js)
    E.head = krakenHead();
    E.head.visible = false;
    ENC.g.add(E.head);
    E.headT = 14;
    E.up = 0;
    document.body.classList.add('kraken');
    sayNow(
      '',
      again('kraken', 'The water goes dark under the boat. It has eyes. Turn away from where an arm reaches.')
    );
  } else if (k === 'bottle') {
    const p = spotFrom(55, 0.6, B.h);
    if (!p) ok = false;
    else {
      const m = propJug(); // (brown stoneware: Pip's bottles are the green ones)
      ENC.g.add(m);
      const gl = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2, 24).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0.5, depthWrite: false })
      );
      ENC.g.add(gl);
      Object.assign(E, { m, gl, x: p.x, z: p.z });
      say('', again('jug', 'Something brown is bobbing ahead. A stoneware jug, stopped with wax.'));
    }
  }
  if (!ok) {
    ENC.cool = 8;
    return;
  }
  ENC.cur = E;
  ENC.last = k;
  placeEl.textContent = ENC_NAME[k];
  placeEl.style.opacity = 1;
  placeT = 3;
  ping(523);
  setTimeout(() => ping(392), 180);
}
// free the GPU memory of everything an encounter built (shared materials are left alone: three rebuilds them if needed)
function encFree(E) {
  const objs = [
    E.ship && E.ship.g,
    E.disc,
    E.shadow,
    E.head,
    E.m,
    E.gl,
    ...(E.items || []).map(i => i.m),
    ...(E.arms || []).map(a => a.g)
  ].filter(Boolean);
  setTimeout(() => {
    for (const o of objs) {
      if (o.parent) continue;
      o.traverse(m => {
        if (m.geometry && m.geometry !== SHARED_GEO && !m.geometry.userData.keep) m.geometry.dispose();
      });
    }
  }, 0);
}
const SHARED_GEO = null;
function encEnd(win, text, reward) {
  const E = ENC.cur;
  if (!E) return;
  encFree(E);
  ENC.cur = null;
  ENC.tgt = null;
  ENC.cool = tuneR(TUNE.encounterEvery);
  encHUD('');
  if (E.ship) scene.remove(E.ship.g);
  for (const it of E.items || []) ENC.g.remove(it.m);
  if (E.disc) {
    ENC.g.remove(E.disc);
    E.disc.geometry.dispose();
  }
  if (E.head) ENC.g.remove(E.head);
  document.body.classList.remove('kraken');
  for (const a of E.arms || []) krakenArmOff(a);
  if (E.m) ENC.g.remove(E.m);
  if (E.gl) ENC.g.remove(E.gl);
  for (const R of RINGS) {
    R.on = false;
    R.g.visible = false;
  }
  if (text) say('', text);
  if (reward) coins(reward[0], reward[1]);
  if (win !== null) setTimeout(() => ping(win ? 988 : 330), 250);
}
const fmtS = t => Math.max(0, Math.ceil(t)) + ' s';
// a kraken arm: a curling chain of segments with pale suckers, rising out of the sea and slamming down
const KRA = []; // (arms that are down, for the next strike)
function krakenArmNew(geo) {
  // one skin on thirteen bones. How much each corner follows which bone: between the middles of two of them
  if (!geo.attributes.skinIndex) {
    const P = geo.attributes.position, I = new Uint8Array(P.count * 4), W = new Float32Array(P.count * 4);
    for (let i = 0; i < P.count; i++) {
      const u = Math.min(12, Math.max(0, P.getY(i) / 1.15 - 0.5)), k = Math.min(11, Math.floor(u));
      I[i * 4] = k;
      I[i * 4 + 1] = k + 1;
      W[i * 4 + 1] = u - k;
      W[i * 4] = 1 - W[i * 4 + 1];
    }
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
  }
  const g = new THREE.Group(), segs = [], m = new THREE.SkinnedMesh(geo, BLIGHT.mat(false, false, true));
  for (let i = 0; i < 13; i++) {
    const b = new THREE.Bone();
    b.position.y = i ? 1.15 : 0;
    (i ? segs[i - 1] : m).add(b);
    segs.push(b);
  }
  g.add(m);
  g.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(segs));
  m.frustumCulled = false; // (it bends far outside its own box, and is only there for a moment)
  m.castShadow = true;
  skirtOn(m, 'kraken arm', 1.5);
  return { g, segs, baked: true };
}
function krakenArmOff(a) {
  if (!a.baked) return ENC.g.remove(a.g);
  a.g.visible = false;
  KRA.push({ g: a.g, segs: a.segs, baked: true });
}
const KRJ = []; // (the joints are cut once; every arm shares them)
function krakenArm(x, z, face) {
  const geo = bakedGeo('kraken arm');
  if (geo) {
    const a = KRA.pop() || krakenArmNew(geo);
    a.g.position.set(x, 0, z);
    a.g.rotation.y = face;
    a.g.visible = true;
    ENC.g.add(a.g);
    return Object.assign(a, { t: 0, x, z });
  }
  const g = new THREE.Group(),
    segs = [];
  let parent = g;
  for (let i = 0; i < 13; i++) {
    const len = 1.15,
      R = k => 1.3 * (1 - k / 13) + 0.1,
      sg = new THREE.Group();
    sg.position.y = i ? len : 0;
    parent.add(sg);
    if (!KRJ[i]) (KRJ[i] = i === 12 ? propKrakenTip(R(12), len) : propKrakenJoint(i, R(i), R(i + 1), len)).geometry.userData.keep = true;
    sg.add(new THREE.Mesh(KRJ[i].geometry, KRJ[i].material));
    sg.children[0].userData.noPoly = true;
    segs.push(sg);
    parent = sg;
  }
  g.position.set(x, 0, z);
  g.rotation.y = face;
  ENC.g.add(g);
  return { g, segs, t: 0, x, z };
}
// the head: two eyes under a heavy brow; the lids close together
function krakenHead() {
  const g = new THREE.Group(),
    eye = new THREE.Group(),
    lid = new THREE.Group();
  g.add(propKrakenHead());
  for (const s of [-1, 1]) {
    const e = propKrakenEye(),
      l = propKrakenLid();
    e.position.x = l.position.x = s * 3.1;
    e.rotation.y = l.rotation.y = s * 0.24;
    e.scale.setScalar(1.25);
    l.scale.setScalar(1.25);
    eye.add(e);
    lid.add(l);
  }
  eye.add(lid);
  eye.position.set(0, 2.5, 5.5);
  g.add(eye);
  g.userData.eye = eye;
  g.userData.lid = lid;
  return g;
}
function encUpdate(dt) {
  ringsUpdate(dt);
  splashUpdate(dt);
  // the treasure map stays with you until you dig it up, whatever else happens
  if (LOG.tmap) {
    const T = LOG.tmap,
      e = ISL[T.i];
    if (e) {
      if (!ENC.xm) {
        const G = new Geo();
        G.box(0, 0, 0, 3.2, 0.12, 0.5, hex('#c0392b'), Math.PI / 4);
        G.box(0, 0, 0, 3.2, 0.12, 0.5, hex('#c0392b'), -Math.PI / 4);
        ENC.xm = G.mesh();
        scene.add(ENC.xm);
      }
      ENC.xm.position.set(T.x, groundH(T.x, T.z) + 0.08, T.z);
      ENC.xm.visible = true;
      if (!ENC.cur) ENC.tgt = { x: e.o.x, z: e.o.z };
      if (!ENC.cur) encHUD('&#10005; <b>Treasure</b> · dock at ' + T.isl + ' and dig');
    } else LOG.tmap = null;
  } else if (ENC.xm) ENC.xm.visible = false; // the sea waits while you are ashore
  if (!ENC.cur) {
    if (RACE.state !== 'on' && RACE.state !== 'count' && B.speed > 1.5) ENC.cool -= dt;
    if (ENC.cool < 0) {
      const pool = ENC.order.filter(
        k =>
          k !== ENC.last &&
          !(k === 'bottle' && LOG.tmap) &&
          (typeof encAllowed !== 'function' || encAllowed(k))
      );
      if (pool.length) encStart(pool[Math.floor(Math.random() * pool.length)]);
      else ENC.cool = 30;
    }
    return;
  }
  const E = ENC.cur;
  E.t += dt;
  const d = (x, z) => Math.hypot(B.x - x, B.z - z);
  if (E.k === 'pirates') {
    const r = E.ship;
    E.wT -= dt;
    if (E.wT < 0) {
      E.wT = 0.4;
      windAt(E.x, E.z, _w3);
      E.wf = _w3.wf;
      E.ws = _w3.ws * MC.wind;
    }
    const NG = D.sail.nogo + 0.22, // square-rigged: she cannot point as high as your fore-and-aft rig
      lead = 1.0,
      tx = B.x - Math.sin(B.h) * B.speed * lead,
      tz = B.z - Math.cos(B.h) * B.speed * lead,
      hb = Math.atan2(-(tx - E.x), -(tz - E.z)),
      rel = wrapA(hb - E.wf);
    let want = hb;
    E.tackT += dt;
    if (Math.abs(rel) < NG + 0.14) {
      if (E.tackT > 8) {
        E.tack = -E.tack;
        E.tackT = 0;
      }
      want = E.wf + E.tack * (NG + 0.13);
    } else E.tack = Math.sign(rel) || 1;
    {
      const gp = d(E.x, E.z);
      if (gp < 95) {
        const bb = Math.atan2(-(B.x - E.x), -(B.z - E.z)),
          sdd = wrapA(E.h - bb) > 0 ? 1 : -1,
          side = bb + sdd * 1.25;
        if (Math.abs(wrapA(side - E.wf)) > NG + 0.1) want = side;
      }
      // a deep-keeled ship: she will not follow you into shallow water
      const ax = E.x - Math.sin(E.h) * 16,
        az = E.z - Math.cos(E.h) * 16;
      E.shoal = groundH(ax, az) > -7;
      if (E.shoal) {
        want = E.h + 1.6 * (E.tack || 1);
        E.sp *= 1 - Math.min(1, 0.8 * dt);
      }
      if (groundH(B.x, B.z) > -7 && gp < 140 && !E.toldShoal) {
        E.toldShoal = 1;
        hint('the shallows · she draws too much water to follow you here');
      }
    }
    // in range with her guns loaded, she swings side-on for a broadside (and loses ground doing it)
    if (d(E.x, E.z) < 170 && E.fire < 1.2 && !E.shoal) {
      const bb = Math.atan2(-(B.x - E.x), -(B.z - E.z));
      want = bb + (wrapA(E.h - bb) > 0 ? 1 : -1) * 1.45;
    }
    E.h += clamp(wrapA(want - E.h) * 2, -1, 1) * 0.8 * dt;
    const ar = Math.abs(wrapA(E.h - E.wf)),
      sp = D.sail.speed * Math.min(1.25, E.ws) * polar(ar, NG) * (LOG.open <= 1 ? 0.89 : 0.92) * BAL.pirSpeed; // a heavy ship, a touch gentler in the first sea
    E.sp += (sp - E.sp) * Math.min(1, dt * 0.6);
    {
      const ox = E.x,
        oz = E.z;
      E.x += -Math.sin(E.h) * E.sp * dt;
      E.z += -Math.cos(E.h) * E.sp * dt;
      if (groundH(E.x, E.z) > -5) {
        E.x = ox;
        E.z = oz;
        E.sp *= 0.5;
      }
    }
    const sd = wrapA(E.h - E.wf) > 0 ? -1 : 1;
    r.rig.rotation.y += (sd * (0.14 + 1.2 * smooth(NG, 2.7, ar)) - r.rig.rotation.y) * Math.min(1, dt * 4);
    sailSet(
      r.g.userData.main.geometry,
      5,
      [0, 1.0, 0.12],
      [0, 6.3, 0.1],
      [0, 1.0, 2.5],
      sd * 0.55,
      0.03,
      time
    );
    sailSet(
      r.g.userData.jib.geometry,
      4,
      [0, 1.32, -3.35],
      [0, 5.3, -0.05],
      [0, 1.15, -0.12],
      sd * 0.44,
      0.03,
      time + 1
    );
    r.g.position.set(E.x, seaY(E.x, E.z) - 0.2, E.z);
    r.g.rotation.set(0, E.h, 0.12 * Math.sin(time * 0.7));
    const gap = d(E.x, E.z),
      brel = wrapA(Math.atan2(-(B.x - E.x), -(B.z - E.z)) - E.h),
      broad = Math.abs(Math.abs(brel) - Math.PI / 2) < 0.7;
    E.fire -= dt;
    if (gap < 170 && E.fire < 0 && broad) {
      E.fire = 3.2 + Math.random() * 1.6;
      E.shots = (E.shots || 0) + 1;
      {
        const sd = brel > 0 ? 1 : -1,
          sx = E.x - Math.cos(E.h) * sd * 1.6,
          sz = E.z + Math.sin(E.h) * sd * 1.6;
        splash(sx, sz, 0.9);
        if (typeof gunSmoke === 'function') gunSmoke(sx, sz, B.x - E.x, B.z - E.z);
      }
      const warn = E.shots === 1, // the first one goes across your bow: now you know what the rings mean
        px = B.x - Math.sin(B.h) * (B.speed * 2.2 + (warn ? 16 : 0)) + (Math.random() - 0.5) * 8,
        pz = B.z - Math.cos(B.h) * (B.speed * 2.2 + (warn ? 16 : 0)) + (Math.random() - 0.5) * 8;
      thud(0.35);
      if (typeof sxCannon === 'function' && SX.C) {
        const w = sxWhere(E.x, E.z, 400);
        sxCannon(0.35 * (0.3 + w.v), w.pan);
      }
      warnRing(px, pz, 5.5, 2.6, 0xe2573f, hit => {
        if (hit) {
          E.hits++;
          hitBoat(4, 'a cannonball close aboard', false, true);
        }
      });
    }
    encHUD(
      '<b>Pirates</b> · gap ' +
        Math.round(gap) +
        ' m · lose them: ' +
        Math.round(Math.max(0, 380 - gap)) +
        ' m more · ' +
        fmtS(pirLast() - E.t) +
        (broad && gap < 170 ? ' · <b>her guns bear!</b>' : ' · keep off her side')
    );
    if (gap < 11) {
      const n = Math.max(5, Math.round(LOG.coins * BAL.board));
      // they take a purse and one barrel of whatever you carry (never a delivery: they leave that)
      const goods = Object.keys(LOG.hold || {}).filter(
        g => LOG.hold[g] > 0 && !(LOG.cargo && LOG.cargo.good === g)
      );
      const took = goods.length ? goods[Math.floor(Math.random() * goods.length)] : null;
      if (took) holdAdd(took, -1);
      encEnd(
        false,
        'Boarded! They take ' +
          n +
          ' coins' +
          (took ? ' and a barrel of ' + took : '') +
          ', laugh, and let you go.',
        [-n, 'pirates']
      );
    } else if (gap > 380 || E.t > pirLast())
      // getting away pays: little in the gentle first sea, where they are only a nuisance; more out there
      encEnd(true, 'The black sail falls away astern. They have given up on you.', [
        Math.round((LOG.open <= 1 ? 10 : 25) * BAL.pirReward),
        'escaped the pirates'
      ]);
  } else if (E.k === 'cargo') {
    let left = 0;
    for (const it of E.items) {
      if (!it.live) continue;
      left++;
      it.x += WX.loc.wx * 0.3 * dt;
      it.z += WX.loc.wz * 0.3 * dt;
      const sink = smooth(E.T * 0.7, E.T, E.t) * 1.4;
      it.m.position.set(it.x, seaY(it.x, it.z) - 0.1 - sink, it.z);
      it.m.rotation.set(0.2 * Math.sin(time * 1.2 + it.r), it.r, 0.2 * Math.cos(time + it.r));
      if (d(it.x, it.z) < 4.6) {
        it.live = false;
        ENC.g.remove(it.m);
        E.got = (E.got || 0) + 1;
        ping(600 + E.got * 60);
        splash(it.x, it.z, 0.6);
        if (it.box) {
          coins(E.val * 4, 'the strongbox');
          hint('the strongbox!');
          setTimeout(() => ping(1180), 140);
        } else coins(E.val, 'cargo adrift');
      }
    }
    let nb = null,
      nd = 1e9;
    for (const it of E.items)
      if (it.live) {
        const q = d(it.x, it.z);
        if (q < nd) {
          nd = q;
          nb = it;
        }
      }
    ENC.tgt = nb ? { x: nb.x, z: nb.z } : null;
    encHUD('<b>Cargo adrift</b> · ' + (E.got || 0) + ' saved · ' + left + ' left · ' + fmtS(E.T - E.t));
    if (!left) encEnd(true, 'Every last crate! The owner will hear of this.', [10, 'the whole cargo']);
    else if (E.t > E.T)
      encEnd(
        (E.got || 0) > 0 ? true : null,
        again('sunk', 'The last of it slips under.') + ' You saved ' + (E.got || 0) + ' of ' + E.items.length + '.'
      );
  } else if (E.k === 'whirl') {
    E.mat.uniforms.uT.value = time;
    E.mat.uniforms.uIn.value = Math.min(1, E.t / 3, Math.max(0.15, E.life / 3)); // (it opens, and it closes)
    E.disc.position.set(E.x, 0, E.z);
    const dist = d(E.x, E.z);
    if (dist < E.R) {
      E.inside = true;
      const ux = (B.x - E.x) / dist,
        uz = (B.z - E.z) / dist,
        k = 1 - dist / E.R,
        pull = 2.2 + 9 * k * k,
        sw = 3 + 9 * k;
      pushBoat((-ux * pull + -uz * sw) * dt, (-uz * pull + ux * sw) * dt);
      B.h += 0.25 * k * dt;
      SHAKE = Math.max(SHAKE, 0.15 * k);
      // the roar of it, louder towards the eye
      E.rT = (E.rT || 0) - dt;
      if (E.rT < 0) {
        E.rT = 1.1 - 0.6 * k;
        thud(0.1 + 0.35 * k);
      }
      if (dist < 5) {
        B.h += Math.PI;
        B.x = E.x + ux * (E.R + 18);
        B.z = E.z + uz * (E.R + 18);
        B.speed = 1;
        encEnd(false, again('spun', 'Round and round and down... and spat out, dizzy and lighter in the purse.'), [
          -10,
          'the whirlpool'
        ]);
        return;
      }
    } else if (E.inside && dist > E.R + 6) {
      const fast = B.speed > 5;
      if (fast) B.speed += 2.5;
      encEnd(
        true,
        fast ? 'Slingshot! You fly out of the whirlpool at a gallop.' : 'You claw your way out of the pull.',
        [fast ? 20 : 8, fast ? 'a perfect slingshot' : 'escaped the whirlpool']
      );
      return;
    }
    E.life -= dt;
    encHUD(
      '<b>Whirlpool</b> · ' +
        (E.inside ? 'sail out with speed to slingshot!' : 'it is pulling at the sea ahead') +
        ' · ' +
        Math.round(dist) +
        ' m from the eye'
    );
    if (E.life < 0 && !E.inside) encEnd(null, 'The whirlpool smooths away into ordinary sea.');
  } else if (E.k === 'kraken') {
    E.ang += dt * 0.5;
    E.next -= dt;
    if (E.next < 0 && E.t < E.T - 2) {
      E.next = 2.8 + Math.random() * 1.4;
      const lead = 0.9,
        px = B.x - Math.sin(B.h) * B.speed * lead,
        pz = B.z - Math.cos(B.h) * B.speed * lead,
        pattern = Math.random();
      const strike = (x, z) =>
        warnRing(x, z, 4.2, TUNE.krakenWarn, 0x6a1a3a, hit => {
          const a = krakenArm(x, z, Math.atan2(B.x - x, B.z - z));
          E.arms.push(a);
          splash(x, z, 5);
          thud(0.6);
          if (hit) {
            E.hits++;
            a.grab = true;
            hitBoat(6, 'the kraken has you', true);
          }
        });
      if (pattern < 0.6) strike(px, pz);
      else {
        const rx = Math.cos(B.h),
          rz = -Math.sin(B.h),
          skip = Math.floor(Math.random() * 3);
        [-11, 0, 11].forEach((o, k) => {
          if (k !== skip) strike(px + rx * o, pz + rz * o);
        });
      }
    }
    // now and then the head comes up beside you and the eye turns to watch
    E.headT -= dt;
    if (E.headT < 0) {
      E.headT = 8 + Math.random() * 5;
      E.up = 3.2;
      const a = B.h + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.75); // (off the bow, where you see its face; never between you and the camera)
      E.hx = B.x - Math.sin(a) * 38;
      E.hz = B.z - Math.cos(a) * 38;
      E.head.visible = true;
      splash(E.hx, E.hz, 9);
      thud(0.9);
    }
    if (E.up > 0) {
      E.up -= dt;
      const k = E.up > 2.6 ? (3.2 - E.up) / 0.6 : E.up < 0.8 ? E.up / 0.8 : 1;
      E.head.position.set(E.hx, seaY(E.hx, E.hz) - 15 + k * 14.2, E.hz);
      E.head.rotation.y = Math.atan2(B.x - E.hx, B.z - E.hz);
      const bl = Math.sin(time * 0.7) > 0.96 ? 0.15 : 1;
      E.head.userData.lid.rotation.x = -0.5 - (1 - bl) * 1.6;
    } else if (E.head) E.head.visible = false;
    for (const a of E.arms) {
      a.t += dt;
      const up = a.t < 0.5 ? a.t / 0.5 : a.t < 1.6 ? 1 : Math.max(0, 1 - (a.t - 1.6) / 0.9);
      if (a.grab && a.t < 1.6) {
        a.x += (B.x - a.x) * Math.min(1, dt * 6);
        a.z += (B.z - a.z) * Math.min(1, dt * 6);
        B.speed *= 0.9;
      }
      a.g.position.set(a.x, seaY(a.x, a.z) - 1.2 - (1 - up) * 15, a.z);
      a.segs.forEach((s, i) => {
        s.rotation.x =
          (a.grab ? 0.36 : (0.04 + 0.55 * Math.pow(i / 13, 1.6)) * up) + 0.12 * Math.sin(time * 5 - i * 0.6);
        s.rotation.z = 0.06 * Math.sin(time * 3 + i);
      });
    }
    for (let i = E.arms.length - 1; i >= 0; i--)
      if (E.arms[i].t > 2.6) {
        krakenArmOff(E.arms[i]);
        E.arms.splice(i, 1);
      }
    encHUD(
      '<b>The kraken</b> · turn away from the dark rings · hits ' +
        E.hits +
        '/' +
        BAL.krakenHits +
        ' · ' +
        fmtS(E.T - E.t)
    );
    if (E.hits >= BAL.krakenHits)
      encEnd(false, 'It shakes the boat like a toy, takes its toll, and slides back into the deep.', [
        -20,
        'the kraken'
      ]);
    else if (E.t > E.T)
      encEnd(true, again('krakgone', 'The shadow sinks away into the deep. You are still afloat.'), [25, 'survived the kraken']);
  } else if (E.k === 'bottle') {
    E.m.position.set(E.x, seaY(E.x, E.z) - 0.3, E.z);
    E.m.rotation.set(1.2 + 0.2 * Math.sin(time * 1.3), time * 0.2, 0.2 * Math.cos(time));
    E.gl.position.set(E.x, seaY(E.x, E.z) + 0.1, E.z);
    E.gl.scale.setScalar(1 + 0.25 * Math.sin(time * 3));
    ENC.tgt = { x: E.x, z: E.z };
    encHUD('<b>A stoneware jug</b> · sail over it · ' + Math.round(d(E.x, E.z)) + ' m');
    // (if you leave it, the swell takes it: otherwise no other encounter could ever come)
    if (d(E.x, E.z) > 450 || E.t > 150) encEnd(null, again('lost', 'You lose sight of the jug in the swell.'));
    if (d(E.x, E.z) < 4.5 && typeof trovePiece === 'function' && !LOG.tmap) {
      const m = trovePiece('bottle', 1);
      encEnd(
        true,
        m
          ? 'You fish the jug out and crack the wax. A rolled-up scrap inside.'
          : 'A note inside: ' + (lineFrom('bottle.note') || '“Wish you were here.”'),
        m ? null : [5, 'an old jug']
      );
      return;
    }
    if (d(E.x, E.z) < 4.5) {
      const cand = ISL.filter(
        e => e.o.land !== false && e.lms && e.lms.length && Math.hypot(e.o.x - B.x, e.o.z - B.z) > e.o.r * 1.8
      )
        .sort((a, b) => Math.hypot(a.o.x - B.x, a.o.z - B.z) - Math.hypot(b.o.x - B.x, b.o.z - B.z))
        .slice(0, 4);
      const e = cand[Math.floor(Math.random() * cand.length)];
      if (!e) {
        encEnd(true, 'A note inside: ' + (lineFrom('bottle.note') || '“Wish you were here.”'), [
          5,
          'an old jug'
        ]);
        return;
      }
      for (let t = 0; t < 40; t++) {
        const q = e.lms[Math.floor(Math.random() * e.lms.length)],
          a = Math.random() * TAU,
          dd = 8 + Math.random() * 7,
          x = e.o.x + q.x + Math.cos(a) * dd,
          z = e.o.z + q.z + Math.sin(a) * dd;
        if (groundH(x, z) < 0.6) continue;
        const dirs = [
            'east',
            'south-east',
            'south',
            'south-west',
            'west',
            'north-west',
            'north',
            'north-east'
          ],
          dn = dirs[((Math.round(a / (TAU / 8)) % 8) + 8) % 8],
          hint =
            Math.round(dd) +
            ' paces ' +
            dn +
            ' of the ' +
            q.name.replace(/^(a|an|the)\s+/i, '').toLowerCase();
        LOG.tmap = { i: ISL.indexOf(e), x, z, isl: e.o.name, hint };
        saveLog();
        showMap(e, q, x, z, hint);
        encEnd(true, 'A treasure map! It points to ' + e.o.name + '.');
        return;
      }
      encEnd(true, 'The map inside has run in the wet. Pity.');
    }
  }
}
// the treasure map, drawn on parchment: the island, the landmark, the X, a compass
function showMap(e, q, x, z, hint) {
  const C = $('tmapC'),
    c = C.getContext('2d'),
    W = C.width,
    H = C.height,
    s = (Math.min(W, H) * 0.36) / (e.o.r * 1.15);
  c.fillStyle = '#efe0bd';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,80,40,.35)';
  c.lineWidth = 6;
  c.strokeRect(6, 6, W - 12, H - 12);
  const cx = W / 2,
    cy = H / 2 + 10;
  c.beginPath();
  for (let k = 0; k <= 64; k++) {
    const a = (k / 64) * TAU;
    let r = e.o.r * 1.25;
    for (let t = e.o.r * 1.6; t > 0; t -= 2) {
      if (groundH(e.o.x + Math.cos(a) * t, e.o.z + Math.sin(a) * t) > 0.2) {
        r = t;
        break;
      }
    }
    const px = cx + Math.cos(a) * r * s,
      py = cy + Math.sin(a) * r * s;
    k ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  c.fillStyle = '#d9c48e';
  c.fill();
  c.strokeStyle = '#6a4a2a';
  c.lineWidth = 2.5;
  c.stroke();
  c.setLineDash([4, 5]);
  c.beginPath();
  c.moveTo(cx + q.x * s, cy + q.z * s);
  c.lineTo(cx + (x - e.o.x) * s, cy + (z - e.o.z) * s);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#6a4a2a';
  c.beginPath();
  c.arc(cx + q.x * s, cy + q.z * s, 5, 0, TAU);
  c.fill();
  c.font = 'italic 15px "IM Fell English",Georgia,serif';
  c.fillText(q.name.replace(/^(a|an|the)\s+/i, ''), cx + q.x * s + 8, cy + q.z * s - 6);
  const X = cx + (x - e.o.x) * s,
    Y = cy + (z - e.o.z) * s;
  c.strokeStyle = '#b0302a';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(X - 8, Y - 8);
  c.lineTo(X + 8, Y + 8);
  c.moveTo(X + 8, Y - 8);
  c.lineTo(X - 8, Y + 8);
  c.stroke();
  c.fillStyle = '#4a3420';
  c.font = '20px "IM Fell English",Georgia,serif';
  c.textAlign = 'center';
  c.fillText(e.o.name, W / 2, 34);
  c.font = 'italic 14px "IM Fell English",Georgia,serif';
  c.fillText(hint, W / 2, H - 20);
  c.textAlign = 'left';
  c.save();
  c.translate(W - 40, 58);
  c.strokeStyle = '#4a3420';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, -18);
  c.lineTo(0, 18);
  c.moveTo(-18, 0);
  c.lineTo(18, 0);
  c.stroke();
  c.font = 'bold 12px "IM Fell English",Georgia,serif';
  c.fillText('N', -4, -21);
  c.restore();
  $('tmap').style.display = 'flex';
}
$('tmapX').onclick = () => {
  $('tmap').style.display = 'none';
};
coinEl.onclick = () => {
  const k = ENC.order[(ENC.order.indexOf(ENC.last) + 1) % ENC.order.length];
  encStart(k);
};

// where the pirates are, when you can't see them: a red mark at the edge of the screen pointing their way, with the distance
const THR = (() => {
  const el = document.createElement('div');
  el.id = 'threat';
  el.innerHTML = '<b>&#9650;</b><span></span>';
  document.body.append(el);
  return { el, v: new THREE.Vector3() };
})();
function threatTick() {
  const E = ENC.cur,
    el = THR.el;
  if (!E || E.k !== 'pirates') {
    el.style.opacity = 0;
    return;
  }
  THR.v.set(E.x, 2, E.z).project(camera);
  let x = THR.v.x,
    y = -THR.v.y;
  const behind = THR.v.z > 1;
  if (behind) {
    x = -x;
    y = -y;
  }
  const on = !behind && Math.abs(x) < 0.92 && Math.abs(y) < 0.85;
  if (on) {
    el.style.opacity = 0;
    return;
  }
  const m = Math.max(Math.abs(x) / 0.9, Math.abs(y) / 0.8, 1e-3);
  x /= m;
  y /= m;
  const W = innerWidth,
    H = innerHeight;
  el.style.left = (x * 0.5 + 0.5) * W - 18 + 'px';
  el.style.top = (y * 0.5 + 0.5) * H - 18 + 'px';
  el.querySelector('b').style.transform = 'rotate(' + Math.atan2(x, -y) + 'rad)';
  el.querySelector('span').textContent = Math.round(Math.hypot(E.x - B.x, E.z - B.z)) + ' m';
  el.style.opacity = 1;
}
