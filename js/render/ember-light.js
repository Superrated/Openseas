// =====================================================================
//  THE LIGHT OF THE EMBER SEA. By day: under the smoke of a mountain that never goes out. A plum-coloured lid that glows like a coal along
//  the horizon, a sun like a copper plate, water as black as ink with copper on its backs, and against all that the white houses.
//  By night the sky is lit from below and the water glows where it is stirred.
//  And the fire that lies in the bay of Kaminos: the furnace, and its road of light on the water (SU.uTwn).
//  The recipe: render/witch-light.js. Loaded after murk-light.js.
// =====================================================================
const ELT = { k: 0, day: 0, night: 0, e: null, halo: null, flare: 0 };
{
  const C = h => new THREE.Color(h),
    top = C('#43406e'),
    hor = C('#f7a468'),
    fog = C('#c98d74'),
    s0 = C('#0f1420'),
    s1 = C('#172034'),
    s2 = C('#3a3a50'),
    s3 = C('#7d9599'),
    sun = C('#ffb870'),
    gTop = C('#4a2a5e'),
    gHor = C('#ff8a4a'),
    gFog = C('#c4705a'),
    nTop = C('#150f22'),
    nHor = C('#7a2c1c'),
    nFog = C('#3a1a1c'),
    n1 = C('#150c18'),
    n2 = C('#331524'),
    n3 = C('#a33a1c'),
    _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      w = (typeof SEACH !== 'undefined' && SEACH.k.ember) || 0,
      fair = 1 - Math.min(1, (L.storm || 0) * 1.6 + 0.85 * (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = Math.min(1, FRESH.gold || 0) * (1 - night),
      d = w * fair * (1 - night) * (1 - 0.8 * gold),
      g = w * fair * gold,
      n = w * fair * night;
    ELT.k = w;
    ELT.day = d;
    ELT.night = night;
    if (d > 0.01) {
      KU.uTop.value.lerp(top, 0.86 * d);
      KU.uHor.value.lerp(hor, 0.86 * d);
      SU.uFogC.value.lerp(fog, 0.7 * d);
      scene.fog.color.lerp(fog, 0.7 * d);
      SU.uP0.value.lerp(s0, 0.85 * d);
      SU.uP1.value.lerp(s1, 0.85 * d);
      SU.uP2.value.lerp(s2, 0.78 * d);
      SU.uP3.value.lerp(s3, 0.62 * d);
      SU.uSunC.value.lerp(sun, 0.85 * d);
      KU.uGoldK.value = Math.max(KU.uGoldK.value, 0.62 * d);
      sunL.color.r *= 1 + 0.08 * d;
      sunL.color.b *= 1 - 0.2 * d;
    }
    if (g > 0.01) {
      KU.uTop.value.lerp(gTop, 0.55 * g);
      KU.uHor.value.lerp(gHor, 0.5 * g);
      SU.uFogC.value.lerp(gFog, 0.5 * g);
      scene.fog.color.lerp(gFog, 0.5 * g);
      SU.uP0.value.lerp(s0, 0.7 * g);
      SU.uP1.value.lerp(s1, 0.55 * g);
      SU.uP2.value.lerp(s2, 0.4 * g);
    }
    if (n > 0.01) {
      KU.uTop.value.lerp(nTop, 0.8 * n);
      KU.uHor.value.lerp(nHor, 0.7 * n);
      SU.uFogC.value.lerp(nFog, 0.7 * n);
      scene.fog.color.lerp(nFog, 0.7 * n);
      SU.uP0.value.lerp(n1, 0.7 * n).multiplyScalar(1 - 0.25 * n);
      SU.uP1.value.lerp(n1, 0.6 * n);
      SU.uP2.value.lerp(n2, 0.8 * n);
      SU.uP3.value.lerp(n3, 0.6 * n);
    }
    if (w > 0.01) {
      KU.uMack.value *= 1 - 0.8 * w; // (no fields of small white clouds: smoke)
      renderer.setClearColor(scene.fog.color);
    }
    return r;
  };
}
SEA_TICKS.push(() => {
  // the sun: seen through smoke, never high
  const s = KU.uSun.value,
    w = ELT.k;
  if (w > 0.01 && s.y > 0 && !(KU.uMoon.value > 0.5)) {
    const el = Math.asin(clamp(s.y, -1, 1)),
      el2 = lerp(el, Math.min(el, 0.52), w),
      h = Math.hypot(s.x, s.z) || 1,
      c = Math.cos(el2);
    s.set((s.x / h) * c, Math.sin(el2), (s.z / h) * c);
    SU.uSun.value.copy(s);
  }
});
const _elW = new THREE.Color(1, 0.92, 0.84);
// called at the end of the tick in render/wonders.js, as murkLate is
function emberLate() {
  const w = ELT.k,
    d = ELT.day;
  if (w > 0.01) {
    if (d > 0.01) POLYU.uGo.value = Math.max(POLYU.uGo.value, 0.46 * d);
    SU.uSnd.value.set(lerp(SU.uSnd.value.x, 0.035, w), lerp(SU.uSnd.value.y, 0.035, w), lerp(SU.uSnd.value.z, 0.05, w)); // (black sand)
    SU.uSeaK.value.y *= 1 - 0.9 * d - 0.45 * w * ELT.night; // (by day black water, not brown)
    farWinMat.color.lerp(_elW, w); // (lava and ovens of the islands further off burn by day as well)
    KU.uMilk.value *= 1 - 0.7 * w;
  }
  // the furnace of Kaminos and the great oven of Cinder Quay: the one that is nearest
  const L = ELT.L || (ELT.L = ['Kaminos', 'Cinder Quay'].map(n => ISL.find(q => q.o.name === n)).filter(Boolean));
  ELT.e = L[0];
  let e = null,
    bd = 1700;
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
    if (ELT.halo) ELT.halo.visible = false;
    return;
  }
  if (!ELT.halo) {
    ELT.halo = gdGlow(0xff7a2c, 1);
    scene.add(ELT.halo);
  }
  const x = e.o.x + g[0],
    z = e.o.z + g[2],
    dark = clamp(DARK, 0, 1),
    st = (1 - 0.7 * (WX.stS || 0)) * w,
    dx = camera.position.x - x,
    dz = camera.position.z - z,
    dd = Math.hypot(dx, dz) || 1,
    aim = (e.lab && e.lab.aim && e.lab.aim[0]) || 0,
    f = smooth(-0.1, 0.45, (dx * Math.cos(aim) + dz * Math.sin(aim)) / dd), // (only from where you can look in)
    fl = 1 + 0.05 * Math.sin(time * 5.1) + 0.04 * Math.sin(time * 8.7) + 0.5 * ELT.flare;
  ELT.halo.visible = f > 0.01;
  ELT.halo.position.set(x + (dx / dd) * 5, g[1], z + (dz / dd) * 5);
  ELT.halo.scale.setScalar(g[3] * (2.3 + 1.9 * dark) * fl);
  ELT.halo.material.opacity = (0.3 + 0.36 * dark) * st * f * smooth(1700, 900, dd);
  if (dd < 700) {
    SU.uTwn.value.set(x + (dx / dd) * 12, z + (dz / dd) * 12, 7 + g[3] * 0.5 + 6 * dark, smooth(700, 330, dd) * f * 1.6 * st);
    const l = (0.62 + 1.0 * dark) * fl;
    SU.uTwC.value.set(1.0 * l, 0.46 * l, 0.16 * l, 1);
  }
}
