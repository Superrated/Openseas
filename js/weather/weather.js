// ---------- weather: a wind field made of drifting systems, a clock, rain and lightning ----------
// Each system is a circle that drifts down the prevailing wind:
//   low    = a storm: wind circles round it and blows hard in a ring, rain, big seas
//   squall = small, fast, violent: a wall of wind and rain that passes in a minute or two
//   high   = calm clear weather, very little wind in the middle
//   fog    = a bank of mist with light airs
const WX = {
  stS: 0,
  cells: [],
  spawnT: 2,
  tod: D.wx.start,
  loc: { wx: 0, wz: 1, ws: 0.6, wf: 0, rain: 0, fog: 0, storm: 0, clear: 0, lee: 0 },
  flashT: 6,
  nid: 1,
  wsS: 0.6
};
const baseWf = () =>
  (-D.sail.windDir * Math.PI) / 180 +
  D.sail.windWander * (0.55 * Math.sin(time * 0.021) + 0.25 * Math.sin(time * 0.067 + 2));
// the wind (and weather) at any point of the sea, now or tOff seconds from now
function windAt(x, z, o, tOff) {
  o = o || {};
  tOff = tOff || 0;
  const S = D.sail,
    bw = baseWf(),
    bs = S.windStr * (1 + 0.15 * S.windWander * Math.sin(time * 0.11));
  let mul = 1,
    ax = 0,
    az = 0,
    rain = 0,
    fog = 0,
    storm = 0,
    clear = 0;
  if (D.wx.on)
    for (const c of WX.cells) {
      const dx = x - (c.x + c.vx * tOff),
        dz = z - (c.z + c.vz * tOff),
        d = Math.hypot(dx, dz) || 1,
        u = d / c.r;
      if (u > 1.5) continue;
      const k = c.k;
      if (c.t === 'low') {
        const p = (u < 0.22 ? (u / 0.22) * 0.45 : Math.exp(-Math.pow(u - 0.55, 2) / 0.11)) * c.str * k;
        ax += (-dz / d - (dx / d) * 0.35) * p;
        az += (dx / d - (dz / d) * 0.35) * p;
        const st = smooth(1.15, 0.45, u) * k;
        storm = Math.max(storm, st * Math.min(1, c.str));
        rain = Math.max(rain, smooth(1.0, 0.4, u) * k);
        mul *= 1 - 0.4 * st;
      } else if (c.t === 'squall') {
        const p = smooth(1.1, 0.25, u) * k,
          L = Math.hypot(c.vx, c.vz) || 1;
        ax += (c.vx / L) * c.str * p;
        az += (c.vz / L) * c.str * p;
        storm = Math.max(storm, p * 0.75);
        rain = Math.max(rain, p);
      } else if (c.t === 'high') {
        const p = smooth(1.2, 0.3, u) * k;
        mul *= 1 - 0.62 * p;
        clear = Math.max(clear, p);
      } else {
        const p = smooth(1.1, 0.45, u) * k;
        fog = Math.max(fog, p);
        mul *= 1 - 0.55 * p;
      }
    }
  let vx = Math.sin(bw) * bs * mul + ax,
    vz = Math.cos(bw) * bs * mul + az,
    lee = 0;
  // wind shadow: downwind of a tall island the wind falls away
  if (D.wx.lee > 0) {
    const L = Math.hypot(vx, vz) || 1,
      ux = vx / L,
      uz = vz / L;
    for (const e of ISL) {
      if (e.o.big) {
        // (a large island shelters by how high it stands where the wind comes from, not as one block)
        if (!e.o.part2) lee = Math.max(lee, bigLee(e.o.big, x, z, ux, uz));
        continue;
      }
      for (const q of e.o.form ? islDiscs(e) : [e]) {
        const dx = x - q.o.x,
          dz = z - q.o.z,
          al = dx * ux + dz * uz,
          R = q.o.r;
        if (al < 0 || al > R * 4.5) continue;
        const la = Math.abs(-dx * uz + dz * ux),
          sh = smooth(R * 1.05, R * 0.45, la) * smooth(R * 4.5, R * 1.2, al) * Math.min(1, q.o.h / 22);
        if (sh > lee) lee = sh;
      }
    }
    lee *= Math.min(1, D.wx.lee);
    // (half the wind is left, not a fifth: behind a tall island twenty voyages lay still for a quarter of an hour each)
    vx *= 1 - 0.52 * lee;
    vz *= 1 - 0.52 * lee;
  }
  o.wx = vx;
  o.wz = vz;
  o.ws = Math.hypot(vx, vz);
  o.wf = Math.atan2(vx, vz);
  o.rain = rain * D.wx.rain;
  o.fog = fog;
  o.storm = storm;
  o.clear = clear;
  o.lee = lee;
  gateWx(x, z, o);
  return o;
}
const WXS = WS / 4; // weather scale: matches the world (0.75 at WS 3, 0.5 at WS 2)
function spawnCell(type, x, z, k) {
  const bw = baseWf(),
    ux = Math.sin(bw),
    uz = Math.cos(bw),
    sp = 7 * D.wx.speed * WXS;
  let c;
  if (type === 'low')
    c = {
      t: 'low',
      r: 480 + Math.random() * 320,
      str: 0.85 + Math.random() * 0.35 + 0.35 * D.wx.storm,
      sp: 1
    };
  else if (type === 'squall')
    c = { t: 'squall', r: 170 + Math.random() * 110, str: 0.7 + Math.random() * 0.4, sp: 1.9 };
  else if (type === 'high') c = { t: 'high', r: 520 + Math.random() * 380, str: 1, sp: 0.7 };
  else c = { t: 'fog', r: 260 + Math.random() * 260, str: 1, sp: 0.5 };
  c.r *= WXS;
  const a = (Math.random() - 0.5) * 0.5;
  c.vx = (ux * Math.cos(a) - uz * Math.sin(a)) * sp * c.sp;
  c.vz = (uz * Math.cos(a) + ux * Math.sin(a)) * sp * c.sp;
  if (x === undefined) {
    const al = (1400 + Math.random() * 700) * WXS,
      la = (Math.random() - 0.5) * 2400 * WXS;
    x = B.x - ux * al - uz * la;
    z = B.z - uz * al + ux * la;
  }
  c.x = x;
  c.z = z;
  c.k = k || 0;
  c.age = 0;
  c.id = WX.nid++;
  WX.cells.push(c);
  return c;
}
const pickType = () => {
  const W = D.wx,
    r = Math.random(),
    ps = 0.2 + 0.3 * W.storm,
    pq = ps + 0.1 + 0.2 * W.storm,
    pf = pq + 0.3 * W.fog;
  if (wxEarly()) return r < 0.25 ? 'fog' : 'high';
  return r < ps ? 'low' : r < pq ? 'squall' : r < pf ? 'fog' : 'high';
};
// the first quarter of an hour in the first sea (and the practice course): no storms or squalls yet
const wxEarly = () =>
  (typeof CRS !== 'undefined' && CRS.on) ||
  (typeof LOG !== 'undefined' && (LOG.open || 1) === 1 && (LOG.clock || 0) < 900);
function weatherSeed() {
  WX.cells.length = 0;
  if (!D.wx.on) return;
  const bw = baseWf(),
    ux = Math.sin(bw),
    uz = Math.cos(bw);
  for (let i = 0; i < D.wx.count; i++) {
    const al = 500 + Math.random() * 1500,
      la = (Math.random() - 0.5) * 2600;
    spawnCell(i === 0 && !wxEarly() ? 'low' : pickType(), B.x - ux * al - uz * la, B.z - uz * al + ux * la, 1);
  }
}
// lightning: a jagged bolt somewhere ahead, the whole scene lit for a blink, thunder after a delay that tells you how near it was
const BOLT = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(20 * 18), 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xf2f5ff,
      fog: false,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
      depthWrite: false
    })
  );
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return { m, t: 0 };
})();
let FL = 0,
  SHAKE = 0;
function flashNow() {
  const cd = new THREE.Vector3();
  camera.getWorldDirection(cd);
  const a = Math.atan2(cd.x, cd.z) + (Math.random() - 0.5) * 2.2,
    dist = 140 + Math.random() * 620,
    x = camera.position.x + Math.sin(a) * dist,
    z = camera.position.z + Math.cos(a) * dist;
  const P = BOLT.m.geometry.attributes.position.array,
    px = Math.cos(a),
    pz = -Math.sin(a);
  let q = 0,
    cx = x + (Math.random() - 0.5) * 90,
    cz = z + (Math.random() - 0.5) * 90,
    y = 300;
  const quad = (x0, y0, z0, x1, y1, z1, w) => {
    const v = [
      [x0 - px * w, y0, z0 - pz * w],
      [x0 + px * w, y0, z0 + pz * w],
      [x1 - px * w, y1, z1 - pz * w],
      [x1 + px * w, y1, z1 + pz * w]
    ];
    for (const j of [0, 1, 2, 1, 3, 2]) {
      P[q++] = v[j][0];
      P[q++] = v[j][1];
      P[q++] = v[j][2];
    }
  };
  let bx = 0,
    bz = 0,
    by = 0;
  for (let i = 0; i < 13; i++) {
    const ny = y - 300 / 13,
      nx = cx + (Math.random() - 0.5) * 34 + (x - cx) / (13 - i),
      nz = cz + (Math.random() - 0.5) * 34 + (z - cz) / (13 - i);
    quad(cx, y, cz, nx, ny, nz, (1.2 + dist * 0.004) * (1 - i * 0.03));
    if (i === 5) {
      bx = nx;
      by = ny;
      bz = nz;
    }
    cx = nx;
    cz = nz;
    y = ny;
  }
  for (let i = 0; i < 7; i++) {
    const nx = bx + px * (14 + Math.random() * 16) + (Math.random() - 0.5) * 12,
      nz = bz + pz * (14 + Math.random() * 16) + (Math.random() - 0.5) * 12,
      ny = by - 18 - Math.random() * 14;
    quad(bx, by, bz, nx, ny, nz, 0.6 + dist * 0.002);
    bx = nx;
    by = ny;
    bz = nz;
  }
  BOLT.m.geometry.attributes.position.needsUpdate = true;
  BOLT.t = 0.26;
  FL = 1;
  KU.uFlash.value.set(x - camera.position.x, 160, z - camera.position.z, 1);
  {
    const v = KU.uFlash.value,
      l = Math.hypot(v.x, v.y, v.z) || 1;
    v.x /= l;
    v.y /= l;
    v.z /= l;
  }
  const near = 1 - clamp((dist - 140) / 620, 0, 1);
  const f = $('flash');
  f.style.transition = 'none';
  f.style.opacity = 0.1 + 0.3 * near; // (the clouds round the bolt light up too now, so the screen flash can be softer)
  setTimeout(() => {
    f.style.transition = 'opacity .45s';
    f.style.opacity = 0;
  }, 90);
  setTimeout(
    () => {
      thunder(0.3 + 0.6 * near, near);
      if (near > 0.6) {
        SHAKE = Math.max(SHAKE, 0.6 * near);
        if (navigator.vibrate)
          try {
            navigator.vibrate([40, 60, 120]);
          } catch (e) {}
      }
    },
    (dist / 340) * 1000 * 1.6
  );
}
function weatherUpdate(dt) {
  const W = D.wx;
  if (!W.on) WX.cells.length = 0;
  else {
    WX.spawnT -= dt;
    if (WX.spawnT < 0 && WX.cells.length < W.count) {
      WX.spawnT = 8 + Math.random() * 16;
      spawnCell(pickType());
    }
    for (let i = WX.cells.length - 1; i >= 0; i--) {
      const c = WX.cells[i];
      c.age += dt;
      c.x += c.vx * dt;
      c.z += c.vz * dt;
      const d = Math.hypot(c.x - B.x, c.z - B.z),
        away = (c.x - B.x) * c.vx + (c.z - B.z) * c.vz > 0,
        dying = c.dead || (d > 2300 + c.r && away);
      c.k = clamp(c.k + ((dying ? -1 : 1) * dt) / 16, 0, 1);
      if (dying && (c.k <= 0 || d > 3200)) WX.cells.splice(i, 1);
    }
  }
  if (W.dayLen > 0) WX.tod = (WX.tod + (dt * dayPace(WX.tod)) / (W.dayLen * 60)) % 1;
  windAt(B.x, B.z, WX.loc);
  WX.wsS += (WX.loc.ws - WX.wsS) * Math.min(1, dt * 0.5);
  // how wild it is right here (0 = fair, 1 = the heart of a storm), eased so it builds and fades
  WX.stS += (WX.loc.storm * W.wild - WX.stS) * Math.min(1, dt * 0.5);
  const ST = WX.stS;
  // storm wind comes in savage pulses and swings about
  if (ST > 0.02) {
    const L = WX.loc,
      g =
        1 +
        ST * (0.26 * Math.sin(time * 0.9) + 0.18 * Math.sin(time * 2.3 + 1) + 0.12 * Math.sin(time * 5.1));
    L.wf += ST * 0.22 * Math.sin(time * 0.37) + ST * 0.08 * Math.sin(time * 1.9);
    L.ws *= g;
    L.wx = Math.sin(L.wf) * L.ws;
    L.wz = Math.cos(L.wf) * L.ws;
  }
  if (WX.loc.storm > 0.35) {
    WX.flashT -= dt * (0.4 + ST);
    if (WX.flashT < 0) {
      WX.flashT = 2.2 + Math.random() * 6;
      flashNow();
      if (Math.random() < 0.35) setTimeout(flashNow, 180 + Math.random() * 250);
    }
  }
  if (BOLT.t > 0) {
    BOLT.t -= dt;
    BOLT.m.visible = BOLT.t > 0 && (BOLT.t > 0.16 || Math.sin(BOLT.t * 120) > 0);
    BOLT.m.material.opacity = Math.min(1, BOLT.t * 8);
  } else BOLT.m.visible = false;
  FL = Math.max(0, FL - dt * 4.5);
  // the storm sky follows the storm (slowly), and a flash lights the clouds round the bolt
  KU.uStorm.value += (smooth(0.08, 0.75, Math.max(WX.stS || 0, (WX.loc.storm || 0) * 0.8)) - KU.uStorm.value) * Math.min(1, dt * 0.4);
  KU.uFlash.value.w = FL * FL;
  SHAKE = Math.max(0, SHAKE - dt * 1.6);
  SU.uStorm.value = ST;
  SU.uRain.value = Math.min(1, (WX.loc.rain || 0) + 0.6 * ST);
  spoutUpdate(dt);
  // spindrift: spray torn off the crests and flung flat across the water
  {
    SD.m.visible = ST > 0.25;
    if (SD.m.visible) {
      const P = SD.m.geometry.attributes.position,
        c = camera.position,
        vx = WX.loc.wx * 22,
        vz = WX.loc.wz * 22;
      SD.m.material.opacity = Math.min(1, ST * 1.2);
      SD.q.forEach((p, i) => {
        p.x += vx * dt;
        p.z += vz * dt;
        p.y += p.vy * dt;
        p.l -= dt;
        if (p.l < 0 || Math.abs(p.x) > 45 || Math.abs(p.z) > 45) {
          p.x = (Math.random() - 0.5) * 80;
          p.z = (Math.random() - 0.5) * 80;
          p.l = 0.6 + Math.random() * 1.2;
          p.vy = (Math.random() - 0.3) * 2;
          p.y = seaY(c.x + p.x, c.z + p.z) + 0.2 + Math.random() * 1.4;
        }
        P.setXYZ(i, c.x + p.x, p.y, c.z + p.z);
      });
      P.needsUpdate = true;
    }
  }
  // the sun crosses the sky with the clock
  if (W.dayLen > 0) {
    const el = Math.sin((WX.tod - 0.25) * TAU) * 0.8,
      az = lerp(1.25, -1.25, clamp((WX.tod - 0.2) / 0.6, 0, 1));
    KU.uSun.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
    SU.uSun.value.copy(KU.uSun.value);
    if (SU.uSun.value.y < 0.05) {
      SU.uSun.value.y = 0.05;
      SU.uSun.value.normalize();
    }
  }
  KU.uCover.value +=
    (smooth(0, 0.6, WX.loc.storm) * 0.48 +
      WX.loc.rain * 0.08 +
      WX.loc.fog * 0.1 -
      WX.loc.clear * 0.07 -
      KU.uCover.value) *
    Math.min(1, dt * 0.5);
  // rain: slanting strokes around the camera
  rainCurtains(dt, WX.loc.rain);
  {
    const r = WX.loc.rain;
    RN.m.visible = r > 0.03;
    if (RN.m.visible) {
      RN.m.material.opacity = Math.min(0.85, 0.45 * r + 0.4 * WX.stS);
      const P = RN.m.geometry.attributes.position.array,
        c = camera.position,
        ter = 1 + 1.7 * (typeof TER !== 'undefined' ? TER.k : 0), // (in a great storm it comes sideways)
        vx = WX.loc.wx * (9 + 9 * WX.stS) * ter,
        vz = WX.loc.wz * (9 + 9 * WX.stS) * ter,
        vy = -26 - 8 * WX.stS,
        sl = 0.022 + 0.014 * WX.stS;
      let q = 0;
      for (const p of RN.q) {
        p.x += vx * dt;
        p.y += vy * dt;
        p.z += vz * dt;
        if (p.y < -2) {
          p.y += 28;
          p.x = (Math.random() - 0.5) * 56;
          p.z = (Math.random() - 0.5) * 56;
        }
        if (p.x > 28) p.x -= 56;
        if (p.x < -28) p.x += 56;
        if (p.z > 28) p.z -= 56;
        if (p.z < -28) p.z += 56;
        const L2 = sl * p.l;
        P[q++] = c.x + p.x - vx * L2;
        P[q++] = c.y - 6 + p.y - vy * L2;
        P[q++] = c.z + p.z - vz * L2;
        P[q++] = c.x + p.x;
        P[q++] = c.y - 6 + p.y;
        P[q++] = c.z + p.z;
      }
      RN.m.geometry.attributes.position.needsUpdate = true;
    }
  }
}
const SD = { n: MOBILE ? 90 : 160, q: [] };
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SD.n * 3), 3));
  for (let i = 0; i < SD.n; i++)
    SD.q.push({
      x: (Math.random() - 0.5) * 80,
      y: 1,
      z: (Math.random() - 0.5) * 80,
      l: Math.random(),
      vy: 0
    });
  SD.m = new THREE.Points(
    g,
    new THREE.PointsMaterial({
      map: DROP_TEX,
      color: 0xe9eef0,
      size: 0.22,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
  );
  dotCap(SD.m.material);
  SD.m.frustumCulled = false;
  SD.m.visible = false;
  scene.add(SD.m);
}
// the waterspout: every proper storm carries one, wandering round its heart. Keep clear
const SPOUT = (() => {
  const g = new THREE.CylinderGeometry(30, 4.5, 250, 14, 14, true),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i),
      t = (y + 125) / 250,
      a = t * 5.5,
      x = P.getX(i),
      z = P.getZ(i),
      k = 1 + 0.9 * t * t,
      c = Math.cos(a),
      s2 = Math.sin(a);
    P.setXYZ(
      i,
      (x * c - z * s2) * k + 16 * Math.sin(t * 4.2) * t,
      y,
      (x * s2 + z * c) * k + 12 * Math.cos(t * 3.1) * t
    );
  }
  g.translate(0, 125, 0);
  g.computeVertexNormals();
  const col = [];
  for (let i = 0; i < P.count; i++) {
    const band =
      Math.floor((((P.getY(i) / 250) * 9 + (Math.atan2(P.getZ(i), P.getX(i)) / TAU) * 3) % 2) + 2) % 2;
    col.push(band ? 0.34 : 0.5, band ? 0.4 : 0.56, band ? 0.47 : 0.62);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    })
  );
  m.visible = false;
  scene.add(m);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(11, 3.2, 5, 16),
    new THREE.MeshBasicMaterial({ color: 0xe9eef0, transparent: true, opacity: 0.8 })
  );
  ring.rotation.x = Math.PI / 2;
  m.add(ring);
  // the creepy side: thin twisted arms that grow out of the funnel near the cloud and curl down
  const arms = [],
    ag = g.clone().translate(0, -250, 0); // (wide end at the funnel, the thin end reaching out)
  for (let i = 0; i < 4; i++) {
    const a = new THREE.Mesh(ag, m.material);
    const piv = new THREE.Group();
    piv.position.y = 120 + i * 24;
    piv.rotation.y = (i / 4) * TAU + 0.6;
    a.rotation.z = 1.15 + 0.14 * i; // (out from the funnel and curling down)
    piv.add(a);
    piv.userData.s = [0.16 + 0.05 * (i % 2), 0.42 + 0.1 * i, 0.16 + 0.05 * (i % 2)];
    piv.visible = false;
    m.add(piv);
    arms.push(piv);
  }
  return { m, ring, arms, ck: 0, c: null, x: 0, z: 0, cd: 0 };
})();
const _spPale = new THREE.Color(0xc7d2d8),
  _spDark = new THREE.Color(0x07090d);
const spoutPos = (c, tOff) => {
  const a = (time + (tOff || 0)) * 0.035 + c.id * 1.7,
    r = c.r * 0.3;
  return [c.x + c.vx * (tOff || 0) + Math.cos(a) * r, c.z + c.vz * (tOff || 0) + Math.sin(a) * r];
};
function spoutUpdate(dt) {
  let best = null;
  if (D.wx.wild > 0.3)
    for (const c of WX.cells)
      if (
        c.t === 'low' &&
        c.k > 0.4 &&
        (!best || Math.hypot(c.x - B.x, c.z - B.z) < Math.hypot(best.x - B.x, best.z - B.z))
      )
        best = c;
  SPOUT.c = best;
  SPOUT.m.visible = !!best;
  SPOUT.cd -= dt;
  if (!best) return;
  const [x, z] = spoutPos(best);
  SPOUT.x = x;
  SPOUT.z = z;
  SPOUT.m.position.set(x, seaY(x, z) - 2, z);
  SPOUT.m.rotation.y -= dt * 2.6;
  SPOUT.m.rotation.z = 0.06 * Math.sin(time * 0.5);
  SPOUT.m.rotation.x = 0.05 * Math.sin(time * 0.37 + 1);
  // two faces: far off in the early seas, a thin pale rope of spray hanging from the cloud; when it has
  // you, at night, or in the later seas, it thickens and goes black, and arms grow out of it
  const dB = Math.hypot(B.x - x, B.z - z),
    late = SEA_ORDER.indexOf(typeof seaAt === 'function' ? seaAt(x, z) : '') >= 3,
    want = Math.max(smooth(150, 70, dB), smooth(0.4, 0.7, DARK), late ? 1 : 0);
  SPOUT.ck += (want - SPOUT.ck) * Math.min(1, dt * 0.8);
  const ck = SPOUT.ck,
    thin = 0.38 + 0.62 * ck;
  SPOUT.m.scale.set(thin, 1, thin);
  SPOUT.m.material.opacity = (0.6 + 0.35 * ck) * smooth(0.4, 0.9, best.k);
  SPOUT.m.material.color.copy(_spPale).lerp(MC.tint, 0.25).lerp(_spDark, ck).multiplyScalar(1 + FL);
  for (let i = 0; i < SPOUT.arms.length; i++) {
    const A = SPOUT.arms[i],
      g = smooth(0.25 + i * 0.12, 0.6 + i * 0.12, ck),
      s = A.userData.s;
    A.visible = g > 0.02;
    if (A.visible) {
      // (the funnel is thinned by its scale, so the arms undo that to keep their own shape)
      A.scale.set((s[0] * g) / thin, s[1] * g, (s[2] * g) / thin);
      A.children[0].rotation.x = 0.25 * Math.sin(time * (0.7 + i * 0.23) + i * 2);
    }
  }
  // the spray skirt where it touches the water: wide and white, the most violent part up close
  SPOUT.ring.material.opacity = 0.85;
  SPOUT.ring.scale.setScalar((1.5 - 0.3 * ck + 0.12 * Math.sin(time * 7)) / thin);
  SPOUT.ring.rotation.z += dt * 3;
  // near it the air drags you in and round; touch it and it throws the boat
  const dx = B.x - x,
    dz = B.z - z,
    d = Math.hypot(dx, dz) || 1;
  // a warning before it has you: once as it comes near, again if you're still drifting in
  SPOUT.warnT = (SPOUT.warnT || 0) - dt;
  if (d < 170 && SPOUT.warnT < 0 && CAP.t <= 0) {
    SPOUT.warnT = 25;
    if (!GD.on) hint('a waterspout, close · it pulls you in · steer away from it');
    if (navigator.vibrate)
      try {
        navigator.vibrate([90, 60, 90]);
      } catch (e) {}
  }
  if (d < 110) {
    // (much weaker pull while it has just thrown her: time to get clear)
    const k = smooth(110, 25, d) * (SPOUT.cd > 0 ? 0.25 : 1),
      L = WX.loc;
    L.wx += ((-dz / d) * 1.3 - (dx / d) * 0.7) * k;
    L.wz += ((dx / d) * 1.3 - (dz / d) * 0.7) * k;
    L.ws = Math.hypot(L.wx, L.wz);
    L.wf = Math.atan2(L.wx, L.wz);
    SHAKE = Math.max(SHAKE, 0.35 * k);
    pushBoat((-dx / d) * k * 3.2 * dt, (-dz / d) * k * 3.2 * dt);
    if (d < 24 && SPOUT.cd < 0) {
      SPOUT.cd = 30; // (it lets her go for half a minute after it throws her)
      B.knock = 4;
      setTimeout(() => capsize('waterspout'), 700);
      B.hv = (Math.random() < 0.5 ? -1 : 1) * 5.5;
      B.speed = 1;
      B.x += (dx / d) * 30;
      B.z += (dz / d) * 30;
      SHAKE = 1;
      thud(0.9);
      thunder(0.5, 1);
      $('sheet').style.transition = 'none';
      $('sheet').style.opacity = 1;
      setTimeout(() => {
        $('sheet').style.transition = 'opacity 1.6s';
        $('sheet').style.opacity = 0;
      }, 120);
      hint('the waterspout threw her clear');
      if (navigator.vibrate)
        try {
          navigator.vibrate([200, 80, 200]);
        } catch (e) {}
    }
  }
}
const RN = { n: MOBILE ? 900 : 1400, q: [] };
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(RN.n * 6), 3));
  const cl = new Float32Array(RN.n * 8);
  for (let i = 0; i < RN.n; i++) {
    const a = 0.25 + Math.random() * 0.75,
      b = 0.78 + Math.random() * 0.22;
    cl.set([0.75 * b, 0.8 * b, 0.86 * b, 0, 0.82 * b, 0.87 * b, 0.92 * b, a], i * 8);
    RN.q.push({
      x: (Math.random() - 0.5) * 56,
      y: Math.random() * 28,
      z: (Math.random() - 0.5) * 56,
      l: 0.55 + Math.random() * 0.9
    });
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 4));
  RN.m = new THREE.LineSegments(
    g,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    })
  );
  RN.m.frustumCulled = false;
  RN.m.visible = false;
  scene.add(RN.m);
}
// rain curtains: grey veils hanging from the cloud base out on the horizon, drifting with the wind
const RC = (() => {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    side: THREE.DoubleSide,
    uniforms: { uO: { value: 0 }, uC: { value: new THREE.Color(0x56606c) }, uT: { value: 0 } },
    vertexShader:
      'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:
      'uniform float uO; uniform vec3 uC; uniform float uT; varying vec2 vU; void main(){ float x=vU.x; float edge=smoothstep(0.0,0.25,x)*smoothstep(1.0,0.75,x); float sx=x+vU.y*0.10; float streak=0.84+0.10*sin(sx*37.0+uT*0.7+sin(sx*11.0)*2.0)+0.06*sin(sx*83.0-uT); float top=0.72+0.16*sin(x*7.0+2.0)+0.08*sin(x*17.0); gl_FragColor=vec4(uC,uO*edge*streak*smoothstep(top,top*0.35,vU.y)*0.85);\n#include <colorspace_fragment>\n}'
  });
  const list = [];
  const NC = typeof MOBILE !== 'undefined' && MOBILE ? 4 : 7; // (fewer on phones: each veil is drawn over every pixel it covers)
  for (let i = 0; i < NC; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.visible = false;
    m.renderOrder = -1;
    scene.add(m);
    list.push({
      m,
      a: (i / NC) * TAU + Math.random(),
      d: 170 + Math.random() * 220,
      w: 90 + Math.random() * 120,
      h: 70 + Math.random() * 30
    });
  }
  return { mat, list };
})();
function rainCurtains(dt, r) {
  const k = Math.max(r * 0.6, smooth(0.1, 0.7, WX.loc.storm)),
    c = camera.position;
  RC.mat.uniforms.uO.value = 0.55 * k;
  RC.mat.uniforms.uT.value = time;
  RC.mat.uniforms.uC.value.copy(MC.fog).multiplyScalar(0.8);
  for (const q of RC.list) {
    q.m.visible = k > 0.03;
    if (!q.m.visible) continue;
    q.a += dt * 0.004;
    const x = c.x + Math.cos(q.a) * q.d,
      z = c.z + Math.sin(q.a) * q.d;
    q.m.position.set(x, q.h / 2 - 4, z);
    q.m.scale.set(q.w, q.h, 1);
    q.m.lookAt(c.x, q.h / 2 - 4, c.z);
  }
}
// the clock picks the base mood: night, dawn, day, dusk, night
const CYC = [
  [0, 'night'],
  [0.19, 'night'],
  [0.245, 'dusk'],
  [0.31, 'day'],
  [0.69, 'day'],
  [0.765, 'dusk'],
  [0.84, 'night'],
  [1, 'night']
];
const todName = () => {
  const h = WX.tod * 24,
    hh = Math.floor(h),
    mm = Math.floor((h - hh) * 60);
  return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
};
const BFT = ws => {
  const k = ws * 17;
  return k < 1
    ? 'calm'
    : k < 4
      ? 'light airs'
      : k < 7
        ? 'light breeze'
        : k < 11
          ? 'gentle breeze'
          : k < 16
            ? 'moderate breeze'
            : k < 21
              ? 'fresh breeze'
              : k < 27
                ? 'strong breeze'
                : k < 33
                  ? 'near gale'
                  : 'gale';
};
// the clock lingers where the light is best: slow through the golden hours, brisk over midday and the dead of night (a whole day takes as long as it did).
// And while a new sailor does his first course, the morning waits for him
function dayPace(t) {
  if (typeof CRS !== 'undefined' && CRS.on && CRS.atHome) return 0.3;
  const g = Math.max(smooth(0.235, 0.27, t) * smooth(0.36, 0.32, t), smooth(0.64, 0.68, t) * smooth(0.80, 0.76, t));
  return 1.38 - 0.86 * g;
}
