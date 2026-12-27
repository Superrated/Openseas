// =====================================================================
//  LOOKS: ten small things that make the world prettier, all cheap to draw.
//   1 golden hour        warm low light at dawn and dusk
//   2 a colour mood      per sea, in the corners of the screen
//   3 harbour lights     warm streaks on the water under a lit town at night
//   4 the wake           longer, and wider at speed (boat-model.js / sailing.js)
//   5 telltales          two ribbons on the sail: green and streaming when the trim is right
//   6 the moon           a pale disc, a glitter path on the sea, and now and then a shooting star
//   7 gulls              a few, wheeling over the nearest island, or round your mast near a harbour
//   8 haze               far things pale in two soft steps
//   9 the lens           drops on the glass in rain; drifting mist in the Murk and the Sleeping Sea
//  10 the pennant        flicks harder in a gust (sailing.js)
//  Everything here is a handful of draw calls; the island scans run twice a second, not every frame.
// =====================================================================
const LOOK = { t: 0, near: [], gold: 0, sea: '', shoot: 40, mistK: 0 };
const _lkC = new THREE.Color();
// ---------- 1. golden hour ----------
{
  const _am = applyMood;
  const warm = new THREE.Color(1.0, 0.66, 0.4),
    land = new THREE.Color(1.0, 0.84, 0.66),
    gold = new THREE.Color(1.0, 0.82, 0.55);
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const t = WX.tod,
      g = Math.max(smooth(0.2, 0.265, t) * smooth(0.37, 0.3, t), smooth(0.63, 0.7, t) * smooth(0.8, 0.745, t)) * (1 - Math.min(1, (WX.loc.storm || 0) * 1.5 + (WX.loc.fog || 0)));
    LOOK.gold = g;
    if (g > 0.01) {
      sunL.color.lerp(warm, 0.55 * g);
      landMat.color.lerp(land, 0.4 * g);
      treeMat.color.copy(landMat.color);
      groundMat.color.copy(landMat.color);
      SU.uP3.value.lerp(gold, 0.22 * g);
      KU.uHor.value.lerp(gold, 0.18 * g);
    }
    return r;
  };
}
// ---------- 2. each sea's colour mood (in the corners) ----------
const LOOK_GRADE = {
  king: '8,16,30,.0',
  witch: '6,40,22,.34',
  drown: '8,30,44,.30',
  murk: '30,34,38,.40',
  ember: '60,18,2,.34',
  sleep: '26,18,54,.32',
  frost: '20,40,60,.26',
  mael: '4,4,18,.48'
};
{
  const d = document.createElement('div');
  d.id = 'grade';
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity 2.5s';
  document.body.append(d);
  const l = document.createElement('div');
  l.id = 'lens';
  l.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity 1.5s;background-size:cover';
  // drops on the glass: drawn once
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const x = c.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const px = Math.random() * 256,
      py = Math.random() * 512,
      r = 5 + Math.random() * 13;
    const g = x.createRadialGradient(px - r * 0.3, py - r * 0.3, 0, px, py, r);
    g.addColorStop(0, 'rgba(255,255,255,.42)');
    g.addColorStop(0.55, 'rgba(210,225,235,.14)');
    g.addColorStop(0.9, 'rgba(20,30,40,.18)');
    g.addColorStop(1, 'rgba(20,30,40,0)');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(px, py, r * 0.85, r, 0, 0, TAU);
    x.fill();
    if (i % 3 === 0) {
      x.fillStyle = 'rgba(230,240,246,.10)';
      x.fillRect(px - 1.5, py + r * 0.6, 3, 30 + Math.random() * 60); // one that ran
    }
  }
  l.style.backgroundImage = 'url(' + c.toDataURL() + ')';
  document.body.append(l);
}
// ---------- 3. harbour lights on the water ----------
const LOOK_REF = [];
{
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: GD_GLOW, color: 0xffc070, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
    );
    m.rotation.order = 'YXZ';
    m.visible = false;
    scene.add(m);
    LOOK_REF.push(m);
  }
}
// ---------- 5. telltales ----------
const LOOK_TT = [];
if (B.rig) {
  const g = new THREE.PlaneGeometry(0.42, 0.05);
  g.rotateY(Math.PI / 2);
  g.translate(0, 0, 0.21);
  // (all four in one drawing command)
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0x3fae5a, side: THREE.DoubleSide }), 4);
  m.userData.noPoly = true;
  m.frustumCulled = false;
  B.rig.add(m);
  for (const y of [3.3, 2.2])
    for (const s of [-1, 1]) {
      const o = new THREE.Object3D();
      o.userData = { y, s, ph: Math.random() * 9, m, i: LOOK_TT.length };
      o.rotation.order = 'YXZ';
      LOOK_TT.push(o);
    }
}
// ---------- 6. a shooting star ----------
const LOOK_STAR = new THREE.Line(
  new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3)),
  new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false })
);
LOOK_STAR.frustumCulled = false;
LOOK_STAR.visible = false;
scene.add(LOOK_STAR);
// ---------- 7. gulls: one mesh for all of them ----------
const LGULL = { n: 5, list: [], c: null };
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(LGULL.n * 90), 3));
  // ten small facets a bird: a body with a tail, and two wings of two parts. Pale, with a grey back edge and dark tips
  const W = [1, 1, 0.9, 0.9, 1, 0.82, 0.82, 1, 0.6, 0.82, 0.5, 0.2],
    C = [];
  for (let i = 0; i < LGULL.n; i++) {
    for (const b of [1, 0.92, 0.92, 0.78, 0.78, 0.7]) C.push(b, b, b);
    for (let sd = 0; sd < 2; sd++) for (const b of W) C.push(b, b, b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  LGULL.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf4f4f0, vertexColors: true, side: THREE.DoubleSide }));
  LGULL.m.frustumCulled = false;
  LGULL.m.visible = false;
  scene.add(LGULL.m);
  for (let i = 0; i < LGULL.n; i++) LGULL.list.push({ a: Math.random() * TAU, r: 0.5 + Math.random() * 0.5, y: 16 + Math.random() * 18, v: (0.22 + Math.random() * 0.12) * (i % 2 ? 1 : -1), ph: Math.random() * 9, x: 0, z: 0, init: false });
}
// ---------- 8. haze: two soft rings round you ----------
const LOOK_HAZE = [];
{
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 64, 0, 0);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 64);
  const tex = new THREE.CanvasTexture(c);
  // (one layer on phones: each see-through band is drawn over every pixel it covers)
  for (const [k, op] of typeof MOBILE !== 'undefined' && MOBILE
    ? [[0.6, 0.42]]
    : [
        [0.4, 0.2],
        [0.64, 0.3]
      ]) {
    const geo = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true);
    geo.translate(0, 0.5, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, side: THREE.BackSide, fog: false }));
    m.userData = { k, op };
    m.renderOrder = 5;
    m.frustumCulled = false;
    scene.add(m);
    LOOK_HAZE.push(m);
  }
}
// ---------- 9. drifting mist ----------
const LOOK_MIST = [];
{
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    s.userData = { a: (i / 4) * TAU + Math.random(), r: 70 + Math.random() * 70, v: 0.02 + Math.random() * 0.03 };
    s.visible = false;
    scene.add(s);
    LOOK_MIST.push(s);
  }
}
// ---------- 10. harbour flags: a pole on the quay of the nearest harbours, the cloth streaming down the real wind ----------
const LOOK_FLAGS = [];
{
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group();
    g.add(seaMesh(G => G.frustum(0, 0, 0, 0.09, 0.05, 8, 5, hex('#5a4632'))));
    const geo = new THREE.PlaneGeometry(2.6, 1.3, 6, 1);
    geo.translate(1.3, 0, 0);
    const cloth = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xc8432a, side: THREE.DoubleSide }));
    cloth.position.y = 7.2;
    cloth.userData.x0 = Float32Array.from(geo.attributes.position.array);
    g.add(cloth);
    g.userData.cloth = cloth;
    g.visible = false;
    scene.add(g);
    LOOK_FLAGS.push(g);
  }
}
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  const dark = typeof DARK !== 'undefined' ? DARK : 0,
    night = MC.stars || 0,
    cut = typeof CUT !== 'undefined' && CUT.on;
  // twice a second: which islands are near, which sea this is
  LOOK.t -= dt;
  if (LOOK.t < 0) {
    LOOK.t = 0.5;
    LOOK.near = ISL.filter(e => e.o.land !== false)
      .map(e => ({ e, d: Math.hypot(e.o.x - B.x, e.o.z - B.z) - e.o.r }))
      .filter(q => q.d < 1300)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    const s = seaAt(B.x, B.z);
    if (s !== LOOK.sea) {
      LOOK.sea = s;
      const G = $('grade'),
        v = LOOK_GRADE[s] || LOOK_GRADE.king;
      G.style.opacity = 0;
      setTimeout(() => {
        G.style.background = 'radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 38%,rgba(' + v + ') 100%)';
        G.style.opacity = 1;
      }, LOOK.graded ? 2500 : 0);
      LOOK.graded = 1;
    }
    $('lens').style.opacity = cut ? 0 : Math.min(0.3, (WX.loc.rain || 0) * 0.4 + 0.15 * (WX.stS || 0)); // (lighter: at 0.6 the whole storm read as a milky wash)
  }
  // 3. the lit town on the water
  {
    let k = 0;
    if (dark > 0.3)
      for (const q of LOOK.near.slice(0, 2)) {
        const e = q.e,
          lives = e.o.main || (e.lab && e.lab.name && e.lab.name.life === 'Inhabited');
        if (!lives || q.d > 700) continue;
        const dx = B.x - e.o.x,
          dz = B.z - e.o.z,
          d = Math.hypot(dx, dz) || 1,
          ux = dx / d,
          uz = dz / d;
        for (let i = 0; i < 5 && k < LOOK_REF.length; i++) {
          const m = LOOK_REF[k],
            lat = (i - 2) * e.o.r * 0.2,
            bx = e.o.x - uz * lat,
            bz = e.o.z + ux * lat;
          // from just off the shore, running out toward you: seen so flat, a reflection has to be long
          const sh = e.o.r + 34,
            L = clamp((d - sh - 14) * (0.5 + 0.12 * ((i * 7) % 3)), 0, 150);
          if (L < 12) continue;
          const x = bx + ux * (sh + L / 2),
            z = bz + uz * (sh + L / 2);
          m.visible = true;
          m.position.set(x, seaY(x, z) + 0.3, z);
          m.rotation.set(-Math.PI / 2, Math.atan2(ux, uz), 0);
          m.scale.set(5, L, 1);
          m.material.opacity = 0.7 * smooth(0.3, 0.8, dark) * (0.65 + 0.35 * Math.sin(time * (2 + i * 0.7) + i * 2.1));
          k++;
        }
      }
    for (; k < LOOK_REF.length; k++) LOOK_REF[k].visible = false;
  }
  // 5. telltales: streaming and green in the groove; red and tumbling when the trim is off
  {
    const good = !B.anchor && (B.luffT || 0) < 0.3 && (B.stall || 0) < 0.3 && (B.speed || 0) > 1,
      wind = Math.min(1, WIND.ws * 1.6);
    for (const m of LOOK_TT) {
      const U = m.userData;
      B.main.userData.S.at(U.y > 3 ? 0.5 : 0.28, U.y > 3 ? 0.36 : 0.44, m.position);
      m.position.x += U.s * 0.04;
      U.ph += dt * (good ? 9 : 14);
      const fl = good ? 0.12 : 0.75;
      m.rotation.set((good ? 0.05 : 0.9 - 0.5 * wind) + fl * 0.6 * Math.sin(U.ph * 1.3), fl * Math.sin(U.ph) * U.s, 0);
      m.updateMatrix();
      U.m.setMatrixAt(U.i, m.matrix);
      U.m.instanceMatrix.needsUpdate = true;
      U.m.material.color.setHex(good ? 0x3fae5a : 0xc8432a);
    }
  }
  // 6. the moon rides the night sky, and lays a road of light on the sea
  if (night > 0.3 && (MC.sun || 0) < 0.06 && D.wx.dayLen > 0) {
    const nt = (((WX.tod - 0.8 + 1) % 1) / 0.42) % 1,
      el = Math.sin(clamp(nt, 0, 1) * Math.PI) * 0.2 + 0.16, // kept low, where you can see it over the bow
      az = lerp(-1.15, 1.15, clamp(nt, 0, 1)),
      k = smooth(0.3, 0.8, night) * (1 - (MC.sun || 0) * 16) * (1 - Math.min(1, KU.uCover.value * 1.8));
    KU.uSun.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
    SU.uSun.value.copy(KU.uSun.value);
    KU.uSunA.value = 0.5 * k;
    KU.uMoon.value = 1;
    SU.uSunA.value = 0.34 * k;
  }
  else KU.uMoon.value = 0;
  // ...and a shooting star now and then
  if (night > 0.6) {
    LOOK.shoot -= dt;
    if (LOOK.shoot < 0 && !LOOK_STAR.visible) {
      LOOK.shoot = 35 + Math.random() * 70;
      const a = B.h + (typeof cam !== 'undefined' ? cam.yo || 0 : 0) + Math.PI + (Math.random() - 0.5) * 1.4,
        e = 0.35 + Math.random() * 0.4,
        R = 2400;
      LOOK_STAR.userData = {
        t: 0,
        p: [Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R, Math.cos(a) * Math.cos(e) * R],
        v: [(Math.random() - 0.5) * 900, -350 - Math.random() * 250, (Math.random() - 0.5) * 900]
      };
      LOOK_STAR.visible = true;
    }
  }
  if (LOOK_STAR.visible) {
    const U = LOOK_STAR.userData,
      P = LOOK_STAR.geometry.attributes.position.array;
    U.t += dt;
    const h = U.t,
      t0 = Math.max(0, h - 0.22);
    for (let i = 0; i < 3; i++) {
      const c = i === 0 ? camera.position.x : i === 2 ? camera.position.z : 0;
      P[i] = c + U.p[i] + U.v[i] * h;
      P[3 + i] = c + U.p[i] + U.v[i] * t0;
    }
    LOOK_STAR.geometry.attributes.position.needsUpdate = true;
    LOOK_STAR.material.opacity = 0.9 * Math.sin(Math.min(1, U.t / 0.7) * Math.PI);
    if (U.t > 0.7) LOOK_STAR.visible = false;
  }
  // 7. gulls
  {
    const N = LOOK.near[0],
      day = dark < 0.6 && (WX.stS || 0) < 0.5;
    const S = LGULL.sk || {}; // (each sea's own birds: render/sea-character.js)
    const show = !!N && (S.night ? dark > 0.3 || day : day) && S.hide !== true;
    LGULL.m.visible = show;
    if (show) {
      const e = N.e,
        P = LGULL.m.geometry.attributes.position.array,
        harbour = N.d < 260;
      let q = 0;
      LGULL.list.forEach((G, i) => {
        // two of them come and wheel round the mast when you're close in
        const mine = harbour && i < 2,
          cx = mine ? B.x : e.o.x,
          cz = mine ? B.z : e.o.z,
          R = mine ? 9 + 5 * G.r : e.o.r * (0.5 + 0.7 * G.r),
          y = (mine ? 11 + 4 * G.r : G.y + e.o.r * 0.12) * (S.low || 1);
        G.a += G.v * dt * (mine ? 2.4 : 60 / Math.max(40, R)) * (S.speed || 1) * (S.jitter ? 1 + S.jitter * Math.sin(time * 7 + i * 3) : 1);
        const tx = cx + Math.cos(G.a) * R,
          tz = cz + Math.sin(G.a) * R;
        if (!G.init || Math.hypot(tx - G.x, tz - G.z) > 600) {
          G.x = tx;
          G.z = tz;
          G.init = true;
        }
        const ox = G.x,
          oz = G.z;
        G.x += (tx - G.x) * Math.min(1, dt * 1.5);
        G.z += (tz - G.z) * Math.min(1, dt * 1.5);
        const h = Math.atan2(G.x - ox, G.z - oz) || 0,
          fx = Math.sin(h),
          fz = Math.cos(h),
          rx = fz,
          rz = -fx;
        G.ph += dt * (4 + 2 * G.r) * (S.flap || 1);
        const gy = y + 1.2 * Math.sin(G.ph * 0.23),
          flap = 0.35 * Math.sin(G.ph) * (Math.sin(G.ph * 0.11) > 0.2 ? 1 : 0.15) + 0.12, // flap, then glide
          w = 0.8 * (S.size || 1);
        // (a place on the bird: r to the side, u up, f ahead)
        const pt = (r, u, f) => {
          P[q++] = G.x + rx * r + fx * f;
          P[q++] = gy + u;
          P[q++] = G.z + rz * r + fz * f;
        };
        // body and tail
        pt(0, 0.02, 0.42 * w); pt(0.085 * w, 0, 0); pt(-0.085 * w, 0, 0);
        pt(0.085 * w, 0, 0); pt(-0.085 * w, 0, 0); pt(0, 0.01, -0.46 * w);
        for (const s of [-1, 1]) {
          const u1 = flap * w * 0.75,
            u2 = flap * w * 0.3 - 0.03;
          // the arm
          pt(0.05 * w * s, 0, 0.2 * w); pt(0.55 * w * s, u1, 0.3 * w); pt(0.05 * w * s, 0, -0.14 * w);
          pt(0.05 * w * s, 0, -0.14 * w); pt(0.55 * w * s, u1, 0.3 * w); pt(0.55 * w * s, u1, 0.04 * w);
          // the hand, swept back to a point
          pt(0.55 * w * s, u1, 0.04 * w); pt(0.55 * w * s, u1, 0.3 * w); pt(0.95 * w * s, (u1 + u2) / 2, 0.1 * w);
          pt(0.55 * w * s, u1, 0.04 * w); pt(0.95 * w * s, (u1 + u2) / 2, 0.1 * w); pt(1.3 * w * s, u2, -0.24 * w);
        }
      });
      LGULL.m.geometry.attributes.position.needsUpdate = true;
      LGULL.m.material.color.copy(MC.tint).multiplyScalar(0.96);
      if (S.col) LGULL.m.material.color.lerp(S.col, S.colK || 0);
    }
  }
  // 10. harbour flags
  {
    let k = 0;
    for (const q of LOOK.near) {
      const e = q.e,
        Q = e.lms && e.lms.find(l => l.id === 'quay');
      if (!Q || k >= LOOK_FLAGS.length || q.d > 500) continue;
      const g = LOOK_FLAGS[k++],
        c = g.userData.cloth,
        P = c.geometry.attributes.position.array,
        X = c.userData.x0,
        gust = B.gB || 0,
        ws = Math.min(1.2, WIND.ws);
      g.visible = true;
      g.position.set(e.o.x + Q.x, -0.6, e.o.z + Q.z); // a post at the end of the quay
      // the cloth points down the wind (the wind blows from wf), droops in a calm, snaps in a gust
      c.rotation.y = Math.atan2(-WX.loc.wz, WX.loc.wx) + 0.1 * Math.sin(time * 0.7);
      c.material.color.copy(_lkC.setHex(0xc8432a)).multiply(MC.tint);
      for (let i = 0; i < P.length; i += 3) {
        const u = X[i] / 2.6;
        P[i + 2] = u * (0.1 + 0.22 * ws + 0.2 * gust) * Math.sin(time * (5 + 5 * ws + 6 * gust) - u * 5);
        P[i + 1] = X[i + 1] - u * u * 1.1 * (1 - smooth(0.1, 0.5, ws));
      }
      c.geometry.attributes.position.needsUpdate = true;
    }
    for (; k < LOOK_FLAGS.length; k++) LOOK_FLAGS[k].visible = false;
  }
  // 8. haze rings: only where the air is clear enough to have a far distance at all
  {
    const fd = MC.fogDist || 800,
      on = fd > 520 && !cut;
    for (const m of LOOK_HAZE) {
      m.visible = on;
      if (!on) continue;
      const r = fd * m.userData.k;
      m.position.set(camera.position.x, -2, camera.position.z);
      m.scale.set(r, r * 0.085 + Math.max(0, camera.position.y - 12) * 0.5, r);
      m.material.color.copy(MC.fog).lerp(KU.uHor.value, 0.35);
      m.material.opacity = m.userData.op * smooth(520, 800, fd);
    }
  }
  // 9. mist drifting low over the water in the Murk and the Sleeping Sea
  {
    const want = (LOOK.sea === 'murk' || LOOK.sea === 'sleep') && !cut ? 1 : 0;
    LOOK.mistK += (want - LOOK.mistK) * Math.min(1, dt * 0.3);
    for (const s of LOOK_MIST) {
      s.visible = LOOK.mistK > 0.02;
      if (!s.visible) continue;
      const U = s.userData;
      U.a += U.v * dt;
      const x = B.x + Math.cos(U.a) * U.r,
        z = B.z + Math.sin(U.a) * U.r;
      s.position.set(x, 5 + 2 * Math.sin(time * 0.2 + U.r), z);
      s.scale.set(150, 26, 1);
      s.material.color.copy(MC.fog);
      s.material.opacity = 0.16 * LOOK.mistK;
    }
  }
});
