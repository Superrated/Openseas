// =====================================================================
//  THE LIGHT OF THE WITCH WATERS. By day it is not the Kingdoms with green in it but an hour of its own: a deep violet sky that comes
//  down to amber along the horizon, a low sun the colour of lamplight, violet shade, water from ink to old bottle glass.
//  Storm, fog, dusk and night take over as everywhere (all of it is weighed by how fair and how light it is).
//  And the great lantern of Lantern Bight: its halo, and its light lying in the bay. (The lantern: islands/witch-isles.js)
//  Loaded after fresh-look.js.
// =====================================================================
const WLT = { k: 0, day: 0, e: null, halo: null };
{
  const C = h => new THREE.Color(h),
    top = C('#3a2590'),
    hor = C('#f0bd6a'),
    fog = C('#c99f84'),
    s0 = C('#0c2a2c'),
    s1 = C('#12403f'),
    s2 = C('#23594f'),
    s3 = C('#7ea865'),
    sun = C('#ffce8a'),
    dusk = C('#5a3a86'),
    duskH = C('#e08a5a'),
    nTop = C('#1c1440'),
    nHor = C('#2c4a4c'),
    _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      w = (typeof SEACH !== 'undefined' && SEACH.k.witch) || 0,
      fair = 1 - Math.min(1, (L.storm || 0) * 1.6 + 0.85 * (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = FRESH.gold || 0,
      d = w * fair * (1 - night) * (1 - 0.75 * Math.min(1, gold)),
      g = w * fair * Math.min(1, gold),
      n = w * fair * night;
    WLT.k = w;
    WLT.day = d;
    if (d > 0.01) {
      KU.uTop.value.lerp(top, 0.88 * d);
      KU.uHor.value.lerp(hor, 0.86 * d);
      SU.uFogC.value.lerp(fog, 0.62 * d);
      scene.fog.color.lerp(fog, 0.62 * d);
      SU.uP0.value.lerp(s0, 0.7 * d);
      SU.uP1.value.lerp(s1, 0.78 * d);
      SU.uP2.value.lerp(s2, 0.66 * d);
      SU.uP3.value.lerp(s3, 0.6 * d);
      SU.uSunC.value.lerp(sun, 0.8 * d);
      KU.uGoldK.value = Math.max(KU.uGoldK.value, 0.55 * d);
      sunL.color.r *= 1 + 0.08 * d;
      sunL.color.b *= 1 - 0.2 * d;
    }
    if (g > 0.01) {
      KU.uTop.value.lerp(dusk, 0.5 * g);
      KU.uHor.value.lerp(duskH, 0.4 * g);
      SU.uP1.value.lerp(s1, 0.4 * g);
      SU.uP2.value.lerp(s2, 0.4 * g);
    }
    if (n > 0.01) {
      KU.uTop.value.lerp(nTop, 0.6 * n);
      KU.uHor.value.lerp(nHor, 0.6 * n);
    }
    return r;
  };
}
SEA_TICKS.push(() => {
  // the sun stays low here, so everything has a long violet shadow and a lit side
  const s = KU.uSun.value,
    w = WLT.k;
  if (w > 0.01 && s.y > 0 && !(KU.uMoon.value > 0.5)) {
    const el = Math.asin(clamp(s.y, -1, 1)),
      el2 = lerp(el, Math.min(el, 0.5), w),
      h = Math.hypot(s.x, s.z) || 1,
      c = Math.cos(el2);
    s.set((s.x / h) * c, Math.sin(el2), (s.z / h) * c);
    SU.uSun.value.copy(s);
  }
});
// after render/wonders.js has set the light on solid things: called at the end of its own tick
function witchLate() {
  const d = WLT.day;
  if (d > 0.01) POLYU.uGo.value = Math.max(POLYU.uGo.value, 0.48 * d);
  // the great lantern
  const e = WLT.e || (WLT.e = ISL.find(q => q.o.name === 'Lantern Bight'));
  const g = e && (e.great || (e.lab && e.lab.great && (e.great = e.lab.great))),
    dist = g ? Math.hypot(camera.position.x - e.o.x, camera.position.z - e.o.z) : 1e9;
  if (!g || dist > 2600) {
    if (WLT.halo) WLT.halo.visible = false;
    return;
  }
  if (!WLT.halo) {
    WLT.halo = gdGlow(0xffb04a, 1);
    scene.add(WLT.halo);
  }
  const x = e.o.x + g[0],
    z = e.o.z + g[2],
    dark = clamp(DARK, 0, 1),
    st = 1 - 0.7 * (WX.stS || 0);
  WLT.halo.visible = true;
  WLT.halo.position.set(x, g[1], z);
  WLT.halo.scale.setScalar(g[3] * (2.6 + 2.6 * dark + 0.08 * Math.sin(time * 2.3) + 0.05 * Math.sin(time * 7.1)));
  WLT.halo.material.opacity = (0.34 + 0.4 * dark) * st;
  const dx = camera.position.x - x,
    dz = camera.position.z - z;
  if (Math.hypot(dx, dz) < 700) {
    // (only from where you can see it: the hill stands behind it)
    const f = (dx * g[0] + dz * g[2]) / (Math.hypot(dx, dz) * Math.hypot(g[0], g[2]) || 1);
    SU.uTwn.value.set(x, z, 13 + 6 * dark, smooth(700, 380, Math.hypot(dx, dz)) * smooth(-0.35, 0.2, f) * 1.7 * st);
    const l = 0.8 + 1.1 * dark;
    SU.uTwC.value.set(1.0 * l, 0.6 * l, 0.22 * l, 1);
  }
}
