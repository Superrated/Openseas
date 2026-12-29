// =====================================================================
//  THE SEA'S CHARACTER (the shader side is in render/sea.js)
//  1. Depth: turquoise shallows near islands, deeper blue far out. Each sea has its own shallows colour.
//  2. Night glow: foam, surf and the wake glow blue-green in the dark; sparks round the boat; jellyfish below.
//  3. Squalls: a dark band of rough water and a curtain of rain march down the wind. When it reaches you
//     the wind jumps and swings: reef before it hits.
//  4. Each sea's water: Frost has slush and little floes, Ember glows warm with steam, the Murk lies flat
//     and oily, the Maelstrom's water is streaked in long swirls.
//  5. A sea that reacts: a longer wake, spray off the bow at speed, green water over the deck in a big sea.
// =====================================================================
const SHAL = {
  king: [0.09, 0.62, 0.6],
  witch: [0.36, 0.62, 0.4],
  drown: [0.45, 0.7, 0.75],
  murk: [0.42, 0.56, 0.46],
  ember: [0.26, 0.64, 0.62],
  sleep: [0.62, 0.8, 0.92],
  frost: [0.72, 0.88, 0.93],
  mael: [0.3, 0.7, 0.76]
};
const SEAK = { frost: 'x', ember: 'y', murk: 'z', mael: 'w' };
const SL = {
  k: { x: 0, y: 0, z: 0, w: 0 },
  steamT: 0,
  sprayT: 0,
  washCd: 0,
  pPrev: 0,
  steam: [],
  g: new THREE.Group()
};
scene.add(SL.g);
// ---------- 3: squalls ----------
const SQ = {
  on: false,
  x: 0,
  z: 0,
  dx: 0,
  dz: 1,
  w: 70,
  k: 0,
  shift: 0,
  cd: 180,
  told: false,
  warned: false,
  curtain: null
};
function squallK() {
  return 1 + 0.75 * SQ.k;
}
function squallMake() {
  const g = new THREE.Group();
  // streaks of rain that fade out at the top and the sides, so the veil has no edge
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const x = c.getContext('2d'),
    im = x.createImageData(256, 64);
  for (let i = 0; i < 256; i++) {
    const n = 0.6 + 0.25 * Math.sin(i * 0.31) * Math.sin(i * 0.083 + 1) + 0.15 * Math.sin(i * 1.7),
      side = smooth(0, 60, i) * smooth(255, 195, i);
    for (let j = 0; j < 64; j++) im.data.set([255, 255, 255, 255 * n * side * smooth(0, 42, j)], (j * 256 + i) * 4);
  }
  x.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1400, 90),
      new THREE.MeshBasicMaterial({
        color: 0x8e9aa4,
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    m.position.set(0, 44, i * -30);
    g.add(m);
  }
  scene.add(g);
  return g;
}
function squallTick(dt) {
  SQ.cd -= dt;
  if (!SQ.on) {
    SQ.k = Math.max(0, SQ.k - dt * 0.3);
    if (SQ.cd < 0 && (WX.stS || 0) < 0.5 && WIND.ws > 0.35 && !B.anchor) {
      SQ.cd = 240 + Math.random() * 200;
      const wx = Math.sin(WX.loc.wf),
        wz = Math.cos(WX.loc.wf);
      SQ.on = true;
      SQ.dx = wx;
      SQ.dz = wz;
      SQ.x = B.x - wx * 800;
      SQ.z = B.z - wz * 800;
      SQ.w = 55 + Math.random() * 35;
      SQ.shift = (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 0.25);
      SQ.warned = false;
    }
  }
  if (SQ.on) {
    SQ.x += SQ.dx * 6.5 * dt;
    SQ.z += SQ.dz * 6.5 * dt;
    const q = (B.x - SQ.x) * SQ.dx + (B.z - SQ.z) * SQ.dz;
    const inside = Math.abs(q) < SQ.w;
    SQ.k += ((inside ? 1 : 0) - SQ.k) * Math.min(1, dt * (inside ? 0.8 : 0.4));
    if (q > SQ.w && q < SQ.w + 460) {
      seaPill('&#9928; <b>A squall is coming</b> · ' + Math.round(q - SQ.w) + ' m · tap Less sail');
      if (!SQ.warned) {
        SQ.warned = true;
        if (!SQ.told) {
          SQ.told = true;
          hint('a squall · the dark band of water is wind and rain · tap Less sail before it reaches you');
        }
      }
    }
    if (inside) seaPill('&#9928; <b>In the squall</b> · the wind is up and shifting');
    if (q < -SQ.w - 500) SQ.on = false;
  }
  // the band on the water and the rain curtain on its leading edge
  const vis = SQ.on
    ? Math.min(1, smooth(1400, 500, Math.abs((B.x - SQ.x) * SQ.dx + (B.z - SQ.z) * SQ.dz)))
    : 0;
  SU.uSq.value.set(SQ.x, SQ.z, SQ.w, vis);
  SU.uSqD.value.set(SQ.dx, SQ.dz);
  if (!SQ.curtain) SQ.curtain = squallMake();
  const C = SQ.curtain;
  C.visible = vis > 0.01;
  if (C.visible) {
    C.position.set(SQ.x + SQ.dx * SQ.w * 0.8, 0, SQ.z + SQ.dz * SQ.w * 0.8);
    C.rotation.y = Math.atan2(SQ.dx, SQ.dz);
    C.children.forEach((m, i) => (m.material.opacity = vis * (0.3 - 0.1 * i) * (1 - 0.6 * SQ.k)));
  }
  if (SQ.k > 0.05) {
    SU.uRain.value = Math.max(SU.uRain.value, SQ.k * 0.9);
    WX.loc.rain = Math.max(WX.loc.rain || 0, SQ.k * 0.9);
  }
}
// ---------- 1, 2 and 4: what the shader needs ----------
function seaLookTick(dt) {
  const sea = SPEC.sea || 'king',
    sh = SHAL[sea] || SHAL.king,
    k = Math.min(1, dt * 0.5),
    grey = clamp(1 - (MC.sun || 0), 0, 1) * (1 - (MC.stars || 0)),
    q = (typeof ELT === 'undefined' ? 1 : 1 - 0.75 * ELT.k * ELT.night) * (1 - 0.92 * (MC.stars || 0)) * (1 - 0.6 * grey); // (the pale bottom only shines when the sun is on it; over black sand there is nothing pale to see at night)
  SU.uShal.value.r += (sh[0] * q - SU.uShal.value.r) * k;
  SU.uShal.value.g += (sh[1] * q - SU.uShal.value.g) * k;
  SU.uShal.value.b += (sh[2] * q - SU.uShal.value.b) * k;
  for (const c of ['x', 'y', 'z', 'w']) SL.k[c] += ((SEAK[sea] === c ? 1 : 0) - SL.k[c]) * k;
  SU.uSeaK.value.set(SL.k.x, SL.k.y, SL.k.z, SL.k.w);
  if (typeof MZ === 'function') {
    const m = MZ();
    SU.uMz.value.set(m.x, m.z, m.r);
  }
  const night = smooth(0.35, 0.8, MC.stars || 0); // (real night only: a dark storm at noon must not glow)
  SU.uGlow.value = night;
  SU.uBoat.value.set(B.x, B.z, Math.min(1, B.speed / 6));
  // her reflection: the boom as you see it from here, and how smooth the water is
  {
    const a = B.h + (B.boom || 0), // (the way the boom points, from the mast aft)
      ex = camera.position.x - B.x,
      ez = camera.position.z - B.z,
      l = Math.hypot(ex, ez) || 1;
    SU.uRfl.value.set(3.6 * ((Math.sin(a) * ez) / l - (Math.cos(a) * ex) / l), 0, 0, SET.quality === 'low' ? 0 : 0.38 * (1 - 0.75 * smooth(0.3, 1.3, WV.state)) * (1 - 0.35 * night));
    SU.uRfC.value.copy(SU.uP4.value).lerp(SU.uSunC.value, 0.3).multiplyScalar(0.9 - 0.3 * night);
  }
  // Ember: steam curling off the water
  if (SL.k.y > 0.5) {
    SL.steamT -= dt;
    if (SL.steamT < 0 && SL.steam.length < 10) {
      SL.steamT = 0.5;
      const a = Math.random() * TAU,
        r = 12 + Math.random() * 50,
        x = B.x + Math.sin(a) * r,
        z = B.z + Math.cos(a) * r;
      if (groundH(x, z) < -1) {
        const m = new THREE.Mesh(
          SL.steamG || (SL.steamG = new THREE.PlaneGeometry(3.4, 3.4)),
          new THREE.MeshBasicMaterial({ map: SOFT_TEX, color: 0xffe6d2, transparent: true, opacity: 0, depthWrite: false })
        );
        SL.g.add(m);
        SL.steam.push({ m, x, z, t: 0 });
      }
    }
  }
  for (let i = SL.steam.length - 1; i >= 0; i--) {
    const s = SL.steam[i];
    s.t += dt;
    s.m.position.set(s.x + s.t * 0.4, seaY(s.x, s.z) + 0.5 + s.t * 1.1, s.z);
    s.m.scale.set(2.6 + s.t * 1.5, 1.2 + s.t * 0.8, 1);
    s.m.quaternion.copy(camera.quaternion);
    s.m.material.opacity = 0.32 * Math.sin(Math.min(1, s.t / 4) * Math.PI);
    if (s.t > 4) {
      SL.g.remove(s.m);
      s.m.material.dispose();
      SL.steam.splice(i, 1);
    }
  }
  // ---------- 5: spray and green water ----------
  const sailing = !B.anchor && CAP.t <= 0;
  SL.sprayT -= dt;
  if (sailing && B.speed > 4.5 && SL.sprayT < 0) {
    SL.sprayT = 3.2 / (B.speed - 3.5);
    const s = Math.random() < 0.5 ? -1 : 1,
      bx = B.x - Math.sin(B.h) * 3.6 + Math.cos(B.h) * s * 0.9,
      bz = B.z - Math.cos(B.h) * 3.6 - Math.sin(B.h) * s * 0.9;
    splash(bx, bz, 0.04 + 0.015 * Math.min(4, B.speed - 4.5)); // fine spray: small, quick droplets
  }
  const dp = (B.pitch - SL.pPrev) / Math.max(dt, 1e-3);
  SL.pPrev = B.pitch;
  SL.washCd -= dt;
  if (sailing && (WV.big || 0) > 1.6 && B.speed > 3 && dp < -0.4 && SL.washCd < 0 && Math.random() < 0.35) {
    SL.washCd = 6;
    splash(B.x - Math.sin(B.h) * 1.5, B.z - Math.cos(B.h) * 1.5, 0.8);
    thud(0.3);
    const w = $('deckWash');
    w.classList.remove('on');
    void w.offsetWidth;
    w.classList.add('on');
    if (!SL.toldWash) {
      SL.toldWash = 1;
      hint('green water over the bow · a big sea · reefing helps');
    }
  }
}
{
  const d = document.createElement('div');
  d.id = 'deckWash';
  document.body.append(d);
}
SEA_TICKS.push(seaLookTick, squallTick);
