// =====================================================================
//  THE LIGHT OF THE DROWNED SPIRES. By day: just after the rain. A heavy slate-green lid of cloud, open along the horizon, and under it a low
//  sun the colour of old gold that catches every tower on one side. Water like green glass, dark where it is deep.
//  Storm, fog, dusk and night take over as everywhere (weighed by how fair and how light it is). The recipe: render/witch-light.js.
//  And the lamp under the gold bell of Aurelis Sunk: its halo, and its light lying in the bay. (The tower: islands/sunk-isles.js)
//  Loaded after witch-light.js.
// =====================================================================
const DLT = { k: 0, day: 0, e: null, halo: null };
{
  const C = h => new THREE.Color(h),
    top = C('#1f424c'),
    hor = C('#e2bd6e'),
    fog = C('#bcc3a4'),
    s0 = C('#0a2b2f'),
    s1 = C('#0f4245'),
    s2 = C('#256a62'),
    s3 = C('#9cc29a'),
    sun = C('#ffdc98'),
    dusk = C('#3d5470'),
    duskH = C('#f0a068'),
    nTop = C('#0c2230'),
    nHor = C('#2f5f5c'),
    _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      w = (typeof SEACH !== 'undefined' && SEACH.k.drown) || 0,
      fair = 1 - Math.min(1, (L.storm || 0) * 1.6 + 0.85 * (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = Math.min(1, FRESH.gold || 0),
      d = w * fair * (1 - night) * (1 - 0.7 * gold),
      g = w * fair * gold,
      n = w * fair * night;
    DLT.k = w;
    DLT.day = d;
    if (d > 0.01) {
      KU.uTop.value.lerp(top, 0.88 * d);
      KU.uHor.value.lerp(hor, 0.84 * d);
      SU.uFogC.value.lerp(fog, 0.6 * d);
      scene.fog.color.lerp(fog, 0.6 * d);
      SU.uP0.value.lerp(s0, 0.75 * d);
      SU.uP1.value.lerp(s1, 0.8 * d);
      SU.uP2.value.lerp(s2, 0.7 * d);
      SU.uP3.value.lerp(s3, 0.6 * d);
      SU.uSunC.value.lerp(sun, 0.8 * d);
      KU.uGoldK.value = Math.max(KU.uGoldK.value, 0.5 * d);
      sunL.color.r *= 1 + 0.08 * d;
      sunL.color.b *= 1 - 0.2 * d;
    }
    if (g > 0.01) {
      KU.uTop.value.lerp(dusk, 0.5 * g);
      KU.uHor.value.lerp(duskH, 0.35 * g);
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
  // the sun looks in under the clouds: never high
  const s = KU.uSun.value,
    w = DLT.k;
  if (w > 0.01 && s.y > 0 && !(KU.uMoon.value > 0.5)) {
    const el = Math.asin(clamp(s.y, -1, 1)),
      el2 = lerp(el, Math.min(el, 0.46), w),
      h = Math.hypot(s.x, s.z) || 1,
      c = Math.cos(el2);
    s.set((s.x / h) * c, Math.sin(el2), (s.z / h) * c);
    SU.uSun.value.copy(s);
  }
});
// called at the end of the tick in render/wonders.js, as witchLate is
function drownLate() {
  const d = DLT.day;
  SU.uSnd.value.set(lerp(0.88, 0.36, DLT.k), lerp(0.69, 0.56, DLT.k), lerp(0.4, 0.43, DLT.k)); // (no sand here: paving stones under green weed)
  if (d > 0.01) POLYU.uGo.value = Math.max(POLYU.uGo.value, 0.5 * d);
  const e = DLT.e || (DLT.e = ISL.find(q => q.o.name === 'Aurelis Sunk')),
    g = e && (e.great || (e.lab && e.lab.great && (e.great = e.lab.great))),
    dist = g ? Math.hypot(camera.position.x - e.o.x, camera.position.z - e.o.z) : 1e9;
  if (!g || dist > 2600) {
    if (DLT.halo) DLT.halo.visible = false;
    return;
  }
  if (!DLT.halo) {
    DLT.halo = gdGlow(0xffc868, 1);
    scene.add(DLT.halo);
  }
  const x = e.o.x + g[0],
    z = e.o.z + g[2],
    dark = clamp(DARK, 0, 1),
    st = 1 - 0.7 * (WX.stS || 0);
  DLT.halo.visible = true;
  DLT.halo.position.set(x, g[1], z);
  DLT.halo.scale.setScalar(g[3] * (1.2 + 2.6 * dark + 0.06 * Math.sin(time * 2.1)));
  DLT.halo.material.opacity = (0.16 + 0.5 * dark) * st;
  const dd = Math.hypot(camera.position.x - x, camera.position.z - z);
  if (dd < 700 && dark > 0.05) {
    SU.uTwn.value.set(x, z, 8 + 5 * dark, smooth(700, 380, dd) * 1.6 * st * smooth(0.05, 0.5, dark));
    const l = 0.6 + 1.1 * dark;
    SU.uTwC.value.set(1.0 * l, 0.68 * l, 0.3 * l, 1);
  }
}
