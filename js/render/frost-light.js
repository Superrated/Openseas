// =====================================================================
//  THE LIGHT OF THE FROZEN REACH. By day: very clear and very cold, a deep sky over a pale apricot horizon, a sun that never gets off the
//  water and lays a long road of gold on it; snow gold on one side and blue on the other; water dark as slate, green where it is shallow.
//  By night indigo, with the northern lights (sky.js, uAur), and no warmth but what people have lit.
//  And the three fires: the tower of Frostgard, the stove of Rimehold, the kettle: a road of light on the water (SU.uTwn).
//  The recipe: render/witch-light.js. Loaded after ember-light.js.
// =====================================================================
const FLT = { k: 0, day: 0, night: 0, halo: null };
{
  const C = h => new THREE.Color(h),
    top = C('#3f78ad'),
    hor = C('#ffdcae'),
    fog = C('#c6d3da'),
    s0 = C('#0e2c42'),
    s1 = C('#17425a'),
    s2 = C('#3a7288'),
    s3 = C('#a9cdd4'),
    sun = C('#ffca86'),
    gTop = C('#4a5aa0'),
    gHor = C('#ff9f7c'),
    gFog = C('#c3a4b4'),
    nTop = C('#080e26'),
    nHor = C('#1d4a5e'),
    nFog = C('#16344a'),
    n0 = C('#071322'),
    n1 = C('#0c2236'),
    n2 = C('#17415a'),
    n3 = C('#3f8a96'),
    _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      w = (typeof SEACH !== 'undefined' && SEACH.k.frost) || 0,
      fair = 1 - Math.min(1, (L.storm || 0) * 1.6 + 0.85 * (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = Math.min(1, FRESH.gold || 0) * (1 - night),
      d = w * fair * (1 - night) * (1 - 0.8 * gold),
      g = w * fair * gold,
      n = w * fair * night;
    FLT.k = w;
    FLT.day = d;
    FLT.night = night;
    if (d > 0.01) {
      KU.uTop.value.lerp(top, 0.8 * d);
      KU.uHor.value.lerp(hor, 0.82 * d);
      SU.uFogC.value.lerp(fog, 0.7 * d);
      scene.fog.color.lerp(fog, 0.7 * d);
      SU.uP0.value.lerp(s0, 0.85 * d);
      SU.uP1.value.lerp(s1, 0.85 * d);
      SU.uP2.value.lerp(s2, 0.75 * d);
      SU.uP3.value.lerp(s3, 0.6 * d);
      SU.uSunC.value.lerp(sun, 0.85 * d);
      KU.uGoldK.value = Math.max(KU.uGoldK.value, 0.55 * d);
      sunL.color.r *= 1 + 0.08 * d;
      sunL.color.b *= 1 - 0.16 * d;
    }
    if (g > 0.01) {
      KU.uTop.value.lerp(gTop, 0.5 * g);
      KU.uHor.value.lerp(gHor, 0.5 * g);
      SU.uFogC.value.lerp(gFog, 0.5 * g);
      scene.fog.color.lerp(gFog, 0.5 * g);
      SU.uP0.value.lerp(s0, 0.7 * g);
      SU.uP1.value.lerp(s1, 0.5 * g);
      SU.uP2.value.lerp(s2, 0.3 * g);
    }
    if (n > 0.01) {
      KU.uTop.value.lerp(nTop, 0.8 * n);
      KU.uHor.value.lerp(nHor, 0.85 * n);
      SU.uFogC.value.lerp(nFog, 0.8 * n);
      scene.fog.color.lerp(nFog, 0.8 * n);
      SU.uP0.value.lerp(n0, 0.8 * n);
      SU.uP1.value.lerp(n1, 0.8 * n);
      SU.uP2.value.lerp(n2, 0.8 * n);
      SU.uP3.value.lerp(n3, 0.6 * n);
    }
    if (w > 0.01) {
      KU.uMack.value *= 1 - 0.7 * w; // (a clean sky)
      renderer.setClearColor(scene.fog.color);
    }
    return r;
  };
}
const _flW = new THREE.Color(1, 0.9, 0.66);
// called at the end of the tick in render/wonders.js, after emberLate. (how low the sun stays: render/sea-character.js)
function frostLate() {
  const w = FLT.k,
    d = FLT.day;
  if (w > 0.01) {
    if (d > 0.01) POLYU.uGo.value = Math.max(POLYU.uGo.value, 0.4 * d);
    SU.uSnd.value.set(lerp(SU.uSnd.value.x, 0.42, w), lerp(SU.uSnd.value.y, 0.62, w), lerp(SU.uSnd.value.z, 0.66, w)); // (no sand: ice under water)
    farWinMat.color.lerp(_flW, w); // (lamps all day: the days are short)
  }
  const L = FLT.L || (FLT.L = ['Frostgard', 'Rimehold', 'Last Kettle'].map(n => ISL.find(q => q.o.name === n)).filter(Boolean));
  let e = null,
    bd = 1900;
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
    if (FLT.halo) FLT.halo.visible = false;
    return;
  }
  if (!FLT.halo) {
    FLT.halo = gdGlow(0xffa040, 1);
    scene.add(FLT.halo);
  }
  const x = e.o.x + g[0],
    z = e.o.z + g[2],
    dark = clamp(DARK, 0, 1),
    st = (1 - 0.7 * (WX.stS || 0)) * w,
    dx = camera.position.x - x,
    dz = camera.position.z - z,
    dd = Math.hypot(dx, dz) || 1,
    aim = (e.lab && e.lab.aim && e.lab.aim[0]) || 0,
    f = e.o.name === 'Rimehold' ? smooth(-0.1, 0.45, (dx * Math.cos(aim) + dz * Math.sin(aim)) / dd) : 1, // (a stove has one door)
    fl = 1 + 0.05 * Math.sin(time * 4.3) + 0.03 * Math.sin(time * 7.9);
  FLT.halo.visible = f > 0.01;
  FLT.halo.position.set(x + (dx / dd) * 4, g[1], z + (dz / dd) * 4);
  FLT.halo.scale.setScalar(g[3] * (2.2 + 2.6 * dark) * fl);
  FLT.halo.material.opacity = (0.24 + 0.42 * dark) * st * f * smooth(1900, 1100, dd);
  if (dd < 700) {
    SU.uTwn.value.set(x + (dx / dd) * 10, z + (dz / dd) * 10, 7 + g[3] * 0.4 + 5 * dark, smooth(700, 330, dd) * f * 1.4 * st);
    const l = (0.4 + 1.1 * dark) * fl;
    SU.uTwC.value.set(1.0 * l, 0.6 * l, 0.24 * l, 1);
  }
}
