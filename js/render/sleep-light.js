// =====================================================================
//  THE LIGHT OF THE SLEEPING SEA. By day it is always just after sunrise: a lilac sky over a shell-pink horizon, a low peach sun, water like
//  the inside of a shell. By night deep violet, and the stars lie in the water (sea.js, uMir). Nothing hard, nothing black.
//  And three lamps: the moon over the bed of Hush, the one on the mast of Drowse, the lighthouse: a road of light on the water (SU.uTwn).
//  The recipe: render/witch-light.js. Loaded after frost-light.js.
// =====================================================================
const ZLT = { k: 0, day: 0, night: 0, halo: null };
{
  const C = h => new THREE.Color(h),
    top = C('#8c93cc'),
    hor = C('#ffd2c2'),
    fog = C('#ebd2dc'),
    s0 = C('#6b7fb3'),
    s1 = C('#8696c6'),
    s2 = C('#abb3da'),
    s3 = C('#efcbd2'),
    sun = C('#ffcfa8'),
    gTop = C('#7a72b8'),
    gHor = C('#ffab98'),
    gFog = C('#dfa9b8'),
    nTop = C('#120f34'),
    nHor = C('#4b3d78'),
    nFog = C('#332c5e'),
    n0 = C('#110f30'),
    n1 = C('#1c1a48'),
    n2 = C('#383a7a'),
    n3 = C('#8f88c9'),
    _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      w = (typeof SEACH !== 'undefined' && SEACH.k.sleep) || 0,
      fair = 1 - Math.min(1, (L.storm || 0) * 1.6 + 0.85 * (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = Math.min(1, FRESH.gold || 0) * (1 - night),
      d = w * fair * (1 - night) * (1 - 0.7 * gold),
      g = w * fair * gold,
      n = w * fair * night;
    ZLT.k = w;
    ZLT.day = d;
    ZLT.night = night;
    if (d > 0.01) {
      KU.uTop.value.lerp(top, 0.85 * d);
      KU.uHor.value.lerp(hor, 0.88 * d);
      SU.uFogC.value.lerp(fog, 0.8 * d);
      scene.fog.color.lerp(fog, 0.8 * d);
      SU.uP0.value.lerp(s0, 0.88 * d);
      SU.uP1.value.lerp(s1, 0.88 * d);
      SU.uP2.value.lerp(s2, 0.85 * d);
      SU.uP3.value.lerp(s3, 0.8 * d);
      SU.uSunC.value.lerp(sun, 0.8 * d);
      KU.uGoldK.value = Math.max(KU.uGoldK.value, 0.4 * d);
      sunL.color.r *= 1 + 0.06 * d;
      sunL.color.b *= 1 - 0.1 * d;
    }
    if (g > 0.01) {
      KU.uTop.value.lerp(gTop, 0.6 * g);
      KU.uHor.value.lerp(gHor, 0.6 * g);
      SU.uFogC.value.lerp(gFog, 0.6 * g);
      scene.fog.color.lerp(gFog, 0.6 * g);
      SU.uP0.value.lerp(s0, 0.6 * g);
      SU.uP1.value.lerp(s1, 0.55 * g);
      SU.uP2.value.lerp(s2, 0.4 * g);
    }
    if (n > 0.01) {
      KU.uTop.value.lerp(nTop, 0.85 * n);
      KU.uHor.value.lerp(nHor, 0.88 * n);
      SU.uFogC.value.lerp(nFog, 0.88 * n);
      scene.fog.color.lerp(nFog, 0.88 * n);
      SU.uP0.value.lerp(n0, 0.85 * n);
      SU.uP1.value.lerp(n1, 0.85 * n);
      SU.uP2.value.lerp(n2, 0.85 * n);
      SU.uP3.value.lerp(n3, 0.7 * n);
    }
    if (w > 0.01) {
      KU.uMack.value *= 1 - 0.35 * w;
      renderer.setClearColor(scene.fog.color);
    }
    return r;
  };
}
const _zlW = new THREE.Color(1, 0.88, 0.7);
// called at the end of the tick in render/wonders.js, after frostLate. (how low the sun stays: render/sea-character.js)
function sleepLate() {
  const w = ZLT.k,
    d = ZLT.day;
  if (w > 0.01) {
    if (d > 0.01) POLYU.uGo.value = Math.max(POLYU.uGo.value, 0.3 * d);
    SU.uSnd.value.set(lerp(SU.uSnd.value.x, 0.86, w), lerp(SU.uSnd.value.y, 0.74, w), lerp(SU.uSnd.value.z, 0.78, w)); // (pink sand)
    SU.uLmpK.value *= 1 - 0.7 * w * ZLT.night; // (over violet water her lantern made a brown pool)
    farWinMat.color.lerp(_zlW, w); // (lamps with a cloth over them, all day)
  }
  const L = ZLT.L || (ZLT.L = ['Hush', 'Drowse', 'Stillwater Light'].map(n => ISL.find(q => q.o.name === n)).filter(Boolean));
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
    if (ZLT.halo) ZLT.halo.visible = false;
    return;
  }
  if (!ZLT.halo) {
    ZLT.halo = gdGlow(0xffd9a0, 1);
    scene.add(ZLT.halo);
  }
  const x = e.o.x + g[0],
    z = e.o.z + g[2],
    dark = clamp(DARK, 0, 1),
    st = (1 - 0.7 * (WX.stS || 0)) * w,
    dx = camera.position.x - x,
    dz = camera.position.z - z,
    dd = Math.hypot(dx, dz) || 1,
    br = 1 + 0.1 * Math.sin((time * TAU) / 7); // (it breathes)
  ZLT.halo.visible = true;
  ZLT.halo.position.set(x + (dx / dd) * 2, g[1], z + (dz / dd) * 2);
  ZLT.halo.scale.setScalar(g[3] * (2.2 + 2.4 * dark) * br);
  ZLT.halo.material.opacity = (0.12 + 0.42 * dark) * st * smooth(1900, 1100, dd);
  if (dd < 700) {
    SU.uTwn.value.set(x + (dx / dd) * 10, z + (dz / dd) * 10, 6 + g[3] * 0.5 + 5 * dark, smooth(700, 330, dd) * 1.3 * st);
    const l = (0.3 + 0.95 * dark) * br;
    SU.uTwC.value.set(1.0 * l, 0.8 * l, 0.56 * l, 1);
  }
}
