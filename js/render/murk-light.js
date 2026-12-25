// =====================================================================
//  THE LIGHT OF THE MURK. Fog, and lamps in it. By day: mother-of-pearl. A cool blue-grey fog that is gold where the sun stands behind it,
//  water as dark as peat with a silver skin, and lamps that burn at noon. By night the fog is black-blue and every lamp has a halo.
//  The fog lies on the water: the foot of things is gone, their tops stand clear (uMrk in render/lowpoly.js). It opens and closes by itself
//  (SEACH.gap), and when the great horn of Inis Ceo blows it opens at once, for a few seconds (MLT.open).
//  The recipe: render/witch-light.js. Loaded after drown-light.js.
// =====================================================================
const MLT = { k: 0, day: 0, open: 0, blow: 0, e: null, halo: null, glow: false };
{
  const C = h => new THREE.Color(h),
    top = C('#5b7486'),
    fog = C('#9fb0b3'),
    s0 = C('#0c1b1d'),
    s1 = C('#152c2e'),
    s2 = C('#31504f'),
    s3 = C('#93aaa4'),
    sun = C('#ffe2ac'),
    gTop = C('#5d6080'),
    gHor = C('#eaa066'),
    gFog = C('#b58f86'),
    nTop = C('#0b151d'),
    nHor = C('#1a2a33'),
    nFog = C('#16252d'),
    _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      w = smooth(0.12, 0.45, (typeof SEACH !== 'undefined' && SEACH.k.murk) || 0),
      fair = 1 - Math.min(1, (L.storm || 0) * 1.6 + 0.5 * (L.rain || 0)), // (a bank of fog changes nothing here: it is this light)
      night = smooth(0.1, 0.75, WX.tod === undefined ? MC.stars : Math.max(MC.stars, murkNight())),
      gold = Math.min(1, FRESH.gold || 0) * (1 - night),
      d = w * fair * (1 - night) * (1 - gold),
      g = w * fair * gold,
      n = w * fair * night;
    MLT.k = w;
    MLT.day = d;
    MLT.night = night;
    KU.uFgUp.value = w * (1 - 0.35 * MLT.open) * (1 - Math.min(1, L.storm || 0));
    if (d > 0.01) {
      KU.uTop.value.lerp(top, 0.9 * d);
      KU.uHor.value.lerp(fog, 0.92 * d);
      SU.uFogC.value.lerp(fog, 0.9 * d);
      scene.fog.color.lerp(fog, 0.9 * d);
      SU.uP0.value.lerp(s0, 0.85 * d);
      SU.uP1.value.lerp(s1, 0.85 * d);
      SU.uP2.value.lerp(s2, 0.8 * d);
      SU.uP3.value.lerp(s3, 0.7 * d);
      SU.uSunC.value.lerp(sun, 0.8 * d);
      KU.uGoldK.value = Math.max(KU.uGoldK.value, 0.42 * d);
      KU.uSunA.value = Math.max(KU.uSunA.value, 0.75 * d);
      SU.uSunA.value = Math.max(SU.uSunA.value, 0.75 * d);
      POLYU.uDa.value = Math.max(POLYU.uDa.value, 0.62 * d); // (a lit side and a cool side, even in a bank)
    }
    if (g > 0.01) {
      KU.uTop.value.lerp(gTop, 0.6 * g);
      KU.uHor.value.lerp(gHor, 0.4 * g);
      SU.uFogC.value.lerp(gFog, 0.7 * g);
      scene.fog.color.lerp(gFog, 0.7 * g);
      SU.uP0.value.lerp(s0, 0.6 * g);
      SU.uP1.value.lerp(s1, 0.5 * g);
    }
    if (n > 0.01) {
      KU.uTop.value.lerp(nTop, 0.88 * n);
      KU.uHor.value.lerp(nHor, 0.88 * n);
      SU.uFogC.value.lerp(nFog, 0.92 * n);
      scene.fog.color.lerp(nFog, 0.92 * n);
      SU.uP0.value.lerp(s0, 0.7 * n).multiplyScalar(1 - 0.3 * n);
      SU.uP1.value.lerp(s1, 0.7 * n).multiplyScalar(1 - 0.35 * n);
      SU.uP2.value.lerp(s1, 0.7 * n);
      SU.uP3.value.lerp(s2, 0.6 * n);
      DARK = Math.max(DARK, n);
      KU.uStars.value = Math.max(KU.uStars.value, n); // (in a bank there were no stars, and so no night)
      KU.uSunA.value *= 1 - 0.4 * n;
    }
    if (w > 0.01) {
      KU.uMack.value *= 1 - w;
      renderer.setClearColor(scene.fog.color);
    }
    return r;
  };
}
// how far into the night it is by the clock: in a fog bank there are no stars to go by
function murkNight() {
  const t = WX.tod;
  return Math.max(smooth(0.8, 0.88, t), smooth(0.23, 0.16, t));
}
SEA_TICKS.push(dt => {
  const s = KU.uSun.value,
    w = MLT.k;
  if (w > 0.01 && s.y > 0 && !(KU.uMoon.value > 0.5)) {
    // the sun: a pale coin, not high
    const el = Math.asin(clamp(s.y, -1, 1)),
      el2 = lerp(el, Math.min(el, 0.42), w),
      h = Math.hypot(s.x, s.z) || 1,
      c = Math.cos(el2);
    s.set((s.x / h) * c, Math.sin(el2), (s.z / h) * c);
    SU.uSun.value.copy(s);
  }
  MLT.blow = Math.max(0, MLT.blow - dt);
  MLT.open += ((MLT.blow > 0 ? 1 : 0) - MLT.open) * Math.min(1, dt * (MLT.blow > 0 ? 1.1 : 0.18));
});
// the horn blows: you hear it as before (world/sea-specials.js), and round Inis Ceo you see what it does
{
  const _fh = foghorn;
  foghorn = function () {
    const e = MLT.e,
      d = e ? Math.hypot(B.x - e.o.x, B.z - e.o.z) : 1e9;
    if (d < 620 && MLT.k > 0.4 && time - (MLT.last === undefined ? -99 : MLT.last) > 38) {
      MLT.last = time; // (not at every call: the fog has to have time to come back)
      MLT.blow = 6;
      if (d < 420 && typeof lilSay === 'function') setTimeout(() => lilSay('horn'), 2200);
    }
    return _fh.apply(this, arguments);
  };
}
const _mlW = new THREE.Color(1, 0.86, 0.55);
// called at the end of the tick in render/wonders.js, as drownLate is
function murkLate() {
  const w = MLT.k,
    d = MLT.day,
    fg = scene.fog.color;
  POLYU.uMrk.value = w * 0.9 * (1 - 0.55 * MLT.open);
  if (w > 0.01) {
    POLYU.uSi.value.w *= 1 - w; // (no blue outlines here: what is far is gone)
    if (d > 0.01) POLYU.uGo.value = Math.max(POLYU.uGo.value, 0.3 * d);
    SU.uSnd.value.set(lerp(SU.uSnd.value.x, 0.3, w), lerp(SU.uSnd.value.y, 0.33, w), lerp(SU.uSnd.value.z, 0.3, w)); // (black shingle)
    // the windows burn by day as well, and in fog a light is a ball, not a point
    const o = lerp(0.5, 0.75, MLT.night || 0) * w;
    WINGLOW.opacity = Math.max(WINGLOW.opacity, o);
    WINGLOW.visible = true;
    KU.uMilk.value *= 1 - 0.85 * w;
    farWinMat.color.lerp(_mlW, w); // (and so do those of the islands further off)
  }
  const on = w > 0.5;
  if (on !== MLT.glow) {
    MLT.glow = on;
    WINGLOW.size = on ? 6.5 : 4.2;
    WINGLOW.blending = on ? THREE.NormalBlending : THREE.AdditiveBlending; // (light added to pale fog is nothing: here it is laid over it)
    WINGLOW.color.set(on ? 0xffae55 : 0xff9c48);
  }
  AMBM.halo.opacity = 0.42 + 0.2 * (MLT.night || 0);
  // the fire in the throat of the horn, the lamp-house of Lantern Hold, the window of the old woman: the one that is nearest
  const L = MLT.L || (MLT.L = ['Inis Ceo', 'Lantern Hold', "Cailleach's Rest"].map(n => ISL.find(q => q.o.name === n)).filter(Boolean));
  MLT.e = L[0];
  let e = null,
    bd = 1500;
  if (w > 0.05)
    for (const q of L) {
      const c = Math.hypot(camera.position.x - q.o.x, camera.position.z - q.o.z);
      if (c < bd) {
        bd = c;
        e = q;
      }
    }
  const g = e && (e.great || (e.lab && e.lab.great && (e.great = e.lab.great)));
  if (!g) {
    if (MLT.halo) MLT.halo.visible = false;
    if (MLT.core) MLT.core.visible = false;
    return;
  }
  if (!MLT.halo) {
    MLT.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xffb458, transparent: true, depthWrite: false, fog: false }));
    scene.add(MLT.halo);
  }
  const x = e.o.x + g[0],
    z = e.o.z + g[2],
    n = MLT.night || 0,
    b = e === MLT.e ? MLT.open : 0,
    dd = Math.hypot(camera.position.x - x, camera.position.z - z),
    st = (1 - 0.7 * (WX.stS || 0)) * w;
  MLT.halo.visible = true;
  MLT.halo.position.set(x, g[1], z);
  MLT.halo.scale.setScalar(g[3] * (3.6 + 1.2 * n + 2.2 * b + 0.07 * Math.sin(time * 2.1)));
  MLT.halo.material.opacity = (0.36 + 0.22 * n + 0.2 * b) * st * smooth(1500, 500, dd);
  // (from afar the island is a stand-in, and its lamp is only paint: a ball of light goes in front of it)
  if (!MLT.core) {
    MLT.core = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xffcf80, transparent: true, depthWrite: false, fog: false }));
    scene.add(MLT.core);
  }
  MLT.core.visible = !(e.lab && e.lab.root && e.lab.root.visible);
  MLT.core.position.set(x + ((camera.position.x - x) / dd) * 9, g[1], z + ((camera.position.z - z) / dd) * 9);
  MLT.core.scale.setScalar(g[3] * 1.7);
  MLT.core.material.opacity = 0.9 * st * smooth(1300, 350, dd);
  if (dd < 600) {
    SU.uTwn.value.set(x, z, 7 + g[3] * 0.4 + 4 * n, smooth(600, 300, dd) * 1.5 * st);
    const l = 0.55 + 0.8 * n + 0.4 * b;
    SU.uTwC.value.set(1.0 * l, 0.64 * l, 0.26 * l, 1);
  }
}
