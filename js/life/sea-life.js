// ---------- dolphins: sail fast for a while in fair weather and they come to play ----------
// ---------- more life on the water: a whale, flying fish, birds far off, things afloat, a rainbow after rain ----------
const WH = (() => {
  const g = new THREE.Group(),
    m = toon(0x3e4a58),
    m2 = toon(0xbfc8cc);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), m);
  body.scale.set(2.4, 2.0, 8);
  g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), m2);
  belly.scale.set(2.0, 1.2, 6.5);
  belly.position.y = -0.9;
  g.add(belly);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 4), m);
  fin.position.set(0, 2.0, 2.5);
  fin.rotation.x = -0.6;
  g.add(fin);
  const fl = new THREE.Group();
  fl.position.z = 8.8;
  g.add(fl);
  for (const sd of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 1.6), m);
    t.position.x = sd * 1.6;
    t.rotation.y = -sd * 0.4;
    fl.add(t);
  }
  g.rotation.order = 'YXZ';
  g.visible = false;
  scene.add(g);
  const sp = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(new Float32Array(30 * 3), 3)
    ),
    new THREE.PointsMaterial({
      color: 0xf3f6f7,
      size: 0.7,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    })
  );
  sp.frustumCulled = false;
  scene.add(sp);
  return {
    g,
    fl,
    sp,
    t: 25,
    ph: -1,
    x: 0,
    z: 0,
    h: 0,
    q: [...Array(30)].map(() => ({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, l: 0 }))
  };
})();
function whaleUpdate(dt) {
  const W = WH;
  W.t -= dt;
  if (W.ph < 0) {
    W.g.visible = false;
    if (W.t < 0 && WX.stS < 0.4 && groundH(B.x, B.z) < -10) {
      const a = B.h + (Math.random() - 0.5) * 1.6 + (Math.random() < 0.5 ? 0.9 : -0.9),
        d = 60 + Math.random() * 50;
      W.x = B.x - Math.sin(a) * d;
      W.z = B.z - Math.cos(a) * d;
      W.h = a + (Math.PI / 2) * (Math.random() < 0.5 ? 1 : -1);
      if (groundH(W.x, W.z) < -6) {
        W.ph = 0;
      } else W.t = 5;
    }
  } else {
    W.ph += dt / 16;
    const f = [-Math.sin(W.h), -Math.cos(W.h)];
    W.x += f[0] * 2.2 * dt;
    W.z += f[1] * 2.2 * dt;
    const sy = seaY(W.x, W.z),
      k = W.ph;
    // three slow breaths at the surface, then the tail lifts and she sounds
    const up = k < 0.72 ? 0.5 + 0.5 * Math.sin((k / 0.72) * TAU * 3 - Math.PI / 2) : 1 - smooth(0.72, 1, k);
    const dive = smooth(0.74, 0.95, k);
    W.g.visible = true;
    W.g.position.set(W.x, sy - 2.4 + up * 1.6 - dive * 9, W.z);
    W.g.rotation.set(-0.1 * Math.cos((k / 0.72) * TAU * 3) * (k < 0.72 ? 1 : 0) + dive * 0.9, W.h, 0);
    W.fl.rotation.x = -0.3 * Math.sin(time * 0.8) - dive * 1.3;
    if (k < 0.72 && Math.sin((k / 0.72) * TAU * 3 - Math.PI / 2) > 0.96 && !W.blown) {
      W.blown = 1;
      W.q.forEach(p => {
        p.x = W.x + f[0] * -3;
        p.z = W.z + f[1] * -3;
        p.y = sy + 1.5;
        p.vx = (Math.random() - 0.5) * 1.4 + WX.loc.wx * 2;
        p.vz = (Math.random() - 0.5) * 1.4 + WX.loc.wz * 2;
        p.vy = 6 + Math.random() * 4;
        p.l = 1.4 + Math.random() * 0.6;
      });
      thud(0.12);
    }
    if (Math.sin((k / 0.72) * TAU * 3 - Math.PI / 2) < 0.5) W.blown = 0;
    if (W.ph >= 1) {
      W.ph = -1;
      W.t = 70 + Math.random() * 90;
    }
  }
  const P = W.sp.geometry.attributes.position;
  W.q.forEach((p, i) => {
    if (p.l > 0) {
      p.l -= dt;
      p.vy -= 6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.l <= 0) p.y = -50;
    }
    P.setXYZ(i, p.x, p.y, p.z);
  });
  P.needsUpdate = true;
}
// flying fish: a little shoal skips out ahead of the bow now and then
const FF = { q: [], t: 8 };
{
  const m = new THREE.MeshBasicMaterial({ color: 0xc8d6e0, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          0, 0, -0.35, 0, 0, 0.35, -0.5, 0, 0.05, 0, 0, -0.35, 0, 0, 0.35, 0.5, 0, 0.05, 0, 0.04, -0.4, 0,
          -0.08, 0.4, 0, 0.12, 0.42
        ],
        3
      )
    );
    const me = new THREE.Mesh(g, m);
    me.visible = false;
    me.rotation.order = 'YXZ';
    scene.add(me);
    FF.q.push({ m: me, l: 0 });
  }
}
function flyingFishUpdate(dt) {
  FF.t -= dt;
  if (FF.t < 0 && B.speed > 4 && WX.stS < 0.5) {
    FF.t = 14 + Math.random() * 20;
    const fw = [-Math.sin(B.h), -Math.cos(B.h)],
      side = Math.random() < 0.5 ? -1 : 1,
      a = B.h + side * (0.5 + Math.random() * 0.6);
    FF.q.forEach((f, i) => {
      f.l = 1.1 + Math.random() * 0.9;
      f.L = f.l;
      f.x = B.x + fw[0] * (8 + i * 1.5) + (Math.random() - 0.5) * 4;
      f.z = B.z + fw[1] * (8 + i * 1.5) + (Math.random() - 0.5) * 4;
      f.h = a + (Math.random() - 0.5) * 0.4;
      f.v = 11 + Math.random() * 4;
      f.d = Math.random() * 0.35;
    });
  }
  FF.q.forEach(f => {
    if (f.d > 0) {
      f.d -= dt;
      f.m.visible = false;
      return;
    }
    if (f.l <= 0) {
      f.m.visible = false;
      return;
    }
    f.l -= dt;
    const k = 1 - f.l / f.L;
    f.x += -Math.sin(f.h) * f.v * dt;
    f.z += -Math.cos(f.h) * f.v * dt;
    f.m.visible = true;
    f.m.position.set(f.x, seaY(f.x, f.z) + 0.2 + 1.3 * Math.sin(Math.PI * k), f.z);
    f.m.rotation.set(-0.5 * Math.cos(Math.PI * k), f.h, 0.25 * Math.sin(time * 30));
    f.m.scale.setScalar(1.2);
  });
}
// birds far off: a few V shapes crossing the sky, and the odd one going home at dusk
const FLOCK = (() => {
  const g = new THREE.BufferGeometry(),
    n = 9;
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 12), 3));
  const m = new THREE.LineSegments(
    g,
    new THREE.LineBasicMaterial({ color: 0x2c3138, transparent: true, opacity: 0.7, fog: false })
  );
  m.frustumCulled = false;
  scene.add(m);
  return { m, n, x: 0, z: 0, y: 60, h: 0, t: 0 };
})();
function flockUpdate(dt) {
  const F = FLOCK;
  F.t -= dt;
  if (F.t < 0) {
    F.t = 60 + Math.random() * 50;
    const a = Math.random() * TAU;
    F.x = B.x + Math.cos(a) * 420;
    F.z = B.z + Math.sin(a) * 420;
    F.h = Math.atan2(F.x - B.x, F.z - B.z) + (Math.random() - 0.5) * 0.8;
    F.y = 55 + Math.random() * 50;
  }
  F.x -= Math.sin(F.h) * 9 * dt;
  F.z -= Math.cos(F.h) * 9 * dt;
  F.m.visible = WX.stS < 0.5 && DARK < 0.85;
  F.m.material.color.copy(MC.tint).multiplyScalar(0.22);
  const P = F.m.geometry.attributes.position.array,
    fx = -Math.sin(F.h),
    fz = -Math.cos(F.h),
    rx = Math.cos(F.h),
    rz = -Math.sin(F.h);
  let q = 0;
  for (let i = 0; i < F.n; i++) {
    const row = Math.ceil(i / 2),
      sd = i === 0 ? 0 : i % 2 ? 1 : -1,
      bx = F.x - fx * row * 4.5 + rx * sd * row * 4,
      bz = F.z - fz * row * 4.5 + rz * sd * row * 4,
      by = F.y + Math.sin(time * 0.6 + i) * 0.8,
      w = 1.1,
      fl = Math.sin(time * 7 + i * 1.3) * 0.5;
    P[q++] = bx - rx * w;
    P[q++] = by + fl;
    P[q++] = bz - rz * w;
    P[q++] = bx;
    P[q++] = by;
    P[q++] = bz;
    P[q++] = bx;
    P[q++] = by;
    P[q++] = bz;
    P[q++] = bx + rx * w;
    P[q++] = by + fl;
    P[q++] = bz + rz * w;
  }
  F.m.geometry.attributes.position.needsUpdate = true;
}
// things afloat: driftwood, an old crate, kelp, a glass float. They ride the waves and drift in the current
const FLOT = (() => {
  const list = [],
    mk = G => {
      const m = G.mesh();
      m.rotation.order = 'YXZ';
      scene.add(m);
      return m;
    };
  for (let i = 0; i < 16; i++) {
    const G = new Geo(),
      t = i % 4;
    if (t === 0) {
      G.frustum(0, 0, 0, 0.22, 0.18, 3.2, 6, hex('#8d7356'), { rot: 0 });
      G.frustum(0.2, 1.1, 0, 0.1, 0.06, 0.9, 4, hex('#7a6248'));
    } else if (t === 1) {
      G.box(0, -0.3, 0, 1.1, 0.9, 1.1, hex('#a07d4f'), 0.3);
      G.box(0, 0.62, 0, 1.15, 0.06, 1.15, hex('#7f6040'), 0.3);
    } else if (t === 2) {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.3;
        G.tri(
          [0, 0.05, 0],
          [Math.cos(a) * 2.2, 0.05, Math.sin(a) * 2.2],
          [Math.cos(a + 0.25) * 1.6, 0.05, Math.sin(a + 0.25) * 1.6],
          hex('#5f6a2e'),
          [0, -9, 0]
        );
      }
      G.frustum(0, -0.05, 0, 0.3, 0.2, 0.25, 6, hex('#7a7a3a'));
    } else {
      G.frustum(0, -0.2, 0, 0.55, 0.0, 0.75, 8, hex('#5fa39a'));
      G.frustum(0, -0.2, 0, 0.55, 0.0, -0.55, 8, hex('#4b8a82'));
    }
    const m = mk(G);
    if (t !== 0) m.rotation.x = 0;
    list.push({ m, t, x: 0, z: 0, s: 0, live: false });
  }
  return list;
})();
function flotUpdate(dt) {
  for (const f of FLOT) {
    const d = Math.hypot(f.x - B.x, f.z - B.z);
    if (!f.live || d > 520) {
      const a = Math.random() * TAU,
        r = 150 + Math.random() * 350;
      f.x = B.x + Math.cos(a) * r;
      f.z = B.z + Math.sin(a) * r;
      f.r = Math.random() * TAU;
      f.live = groundH(f.x, f.z) < -4;
      f.m.visible = f.live;
      if (!f.live) continue;
    }
    for (const o of D.objs) {
      if (o.t !== 'current') continue;
      const a = (o.dir * Math.PI) / 180,
        k = smooth(o.r, o.r * 0.6, Math.hypot(f.x - o.x, f.z - o.z)) * o.str * D.sail.current;
      f.x += Math.sin(a) * k * dt;
      f.z -= Math.cos(a) * k * dt;
    }
    f.x += WX.loc.wx * 0.35 * dt;
    f.z += WX.loc.wz * 0.35 * dt;
    const y = seaYq(f.x, f.z);
    f.m.position.set(f.x, y + (f.t === 2 ? 0.02 : -0.05), f.z);
    f.m.rotation.set(
      (f.t === 0 ? Math.PI / 2 : 0) + 0.2 * Math.sin(time * 1.1 + f.r),
      f.r,
      0.2 * Math.cos(time * 0.9 + f.r * 2)
    );
    // bump: the boat shoves them aside
    if (d < 3.2) {
      f.x += ((f.x - B.x) / (d || 1)) * (3.2 - d);
      f.z += ((f.z - B.z) / (d || 1)) * (3.2 - d);
    }
  }
}
// a rainbow in the sky when the rain has just passed and the sun is out
const RBW = (() => {
  const g = new THREE.RingGeometry(850, 925, 72, 1, 0, Math.PI);
  // seven soft bands, red outside, with nothing hard at either edge (and it melts into the air near the water)
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
      uniforms: { uO: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:
        'uniform float uO; varying vec3 vP; void main(){ float t=clamp((length(vP.xy)-850.0)/75.0,0.0,1.0); vec3 c=clamp(abs(fract((1.0-t)*0.78+vec3(0.0,0.6667,0.3333))*6.0-3.0)-1.0,0.0,1.0); c=mix(vec3(1.0),c,0.62); float a=smoothstep(0.0,0.3,t)*smoothstep(1.0,0.7,t)*smoothstep(150.0,420.0,vP.y); gl_FragColor=vec4(c,a*uO); }'
    })
  );
  m.frustumCulled = false;
  m.renderOrder = -5;
  scene.add(m);
  return { m, k: 0, was: 0 };
})();
function rainbowUpdate(dt) {
  const R = RBW,
    wet = WX.loc.rain;
  R.was = Math.max(R.was - dt / 40, wet > 0.3 ? 1 : 0);
  const want = R.was > 0 && wet < 0.1 && MC.sun > 0.5 && DARK < 0.4 ? 1 : 0;
  R.k += (want - R.k) * Math.min(1, dt * 0.3);
  R.m.visible = R.k > 0.01;
  if (!R.m.visible) return;
  const sun = KU.uSun.value,
    a = Math.atan2(-sun.x, -sun.z);
  R.m.position.set(camera.position.x + Math.sin(a) * 1400, -180, camera.position.z + Math.cos(a) * 1400);
  R.m.rotation.set(0, a, 0);
  R.m.material.uniforms.uO.value = 0.42 * R.k;
}
const DOL = { k: 0, t: 0, list: [] };
{
  const mat = toon(0x5f7688),
    mat2 = toon(0xc9d3d6);
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7), mat);
    body.scale.set(0.3, 0.33, 1.25);
    g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 5), mat2);
    belly.scale.set(0.26, 0.2, 1.05);
    belly.position.y = -0.14;
    g.add(belly);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 6), mat);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -1.35;
    g.add(nose);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), mat);
    fin.position.set(0, 0.42, 0.1);
    fin.rotation.x = 0.5;
    g.add(fin);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.3), mat);
    tail.position.z = 1.3;
    g.add(tail);
    g.rotation.order = 'YXZ';
    g.visible = false;
    scene.add(g);
    DOL.list.push({ g, ph: i * 2.1, lat: (i % 2 ? -1 : 1) * (4.5 + i * 1.6), al: 3 - i * 2.5 });
  }
}
function dolphinsUpdate(dt) {
  const want = B.speed > 6.3 && WX.loc.storm < 0.35 && DARK < 0.7;
  DOL.t = want ? DOL.t + dt : Math.max(0, DOL.t - dt * 3);
  DOL.k += ((DOL.t > 6 ? 1 : 0) - DOL.k) * Math.min(1, dt * 0.6);
  const fw = [-Math.sin(B.h), -Math.cos(B.h)],
    rt = [Math.cos(B.h), -Math.sin(B.h)];
  DOL.list.forEach((d, i) => {
    d.g.visible = DOL.k > 0.03;
    if (!d.g.visible) return;
    d.ph += dt * (1.7 + 0.25 * i);
    const al = d.al + 2.2 * Math.sin(d.ph * 0.31 + i),
      x = B.x + fw[0] * al + rt[0] * d.lat,
      z = B.z + fw[1] * al + rt[1] * d.lat,
      s = Math.sin(d.ph);
    d.g.position.set(x, seaY(x, z) - 1.0 + 1.75 * s * DOL.k - (1 - DOL.k) * 2.5, z);
    d.g.rotation.set(0.75 * Math.cos(d.ph), B.h, 0);
  });
}
