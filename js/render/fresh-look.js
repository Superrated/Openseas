// =====================================================================
//  THE FRESH LOOK: colour and light on top of the moods.
//   - dawn and dusk really turn gold, rose and violet; storms go a deep blue-green
//   - uSunC, the colour of the sunlight, is shared by the sky and the clouds
//  Loaded after looks.js. (The shader sides are in sea.js and sky.js; the textures in fresh-kit.js.)
// =====================================================================
const FRESH = { gold: 0 };
{
  const C = h => new THREE.Color(h),
    gTop = C('#38409a'),
    gHor = C('#ffb066'),
    gFog = C('#f6b98c'),
    gSea1 = C('#2b4f86'),
    gSea2 = C('#6a6a9c'),
    gSea3 = C('#ffb27a'),
    sTop = C('#16242e'),
    sHor = C('#4d6a72'),
    sSea = C('#1f4c56'),
    white = C('#fff6e2'),
    amber = C('#ffb45e'),
    pale = C('#dbe8ff'),
    dTop = C('#1f6fce'),
    dHor = C('#e4f1ee'),
    dSea1 = C('#0f4f86'),
    dSea3 = C('#5fd0c4');
  const _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      K = (typeof SEACH !== 'undefined' && SEACH.k) || {},
      king = K.king === undefined ? 1 : K.king,
      clear = 1 - Math.min(1, (L.storm || 0) * 1.6 + (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = (typeof LOOK !== 'undefined' ? LOOK.gold : 0) * clear;
    FRESH.gold = gold;
    // a fair day in the Kingdoms is a picture too: a deep sky that comes down to a pale warm horizon, and water from navy to turquoise
    const day = clear * king * (1 - night) * (1 - Math.min(1, gold * 1.3));
    if (day > 0.01) {
      KU.uTop.value.lerp(dTop, 0.45 * day);
      KU.uHor.value.lerp(dHor, 0.42 * day);
      SU.uFogC.value.lerp(dHor, 0.26 * day);
      scene.fog.color.lerp(dHor, 0.26 * day);
      SU.uP1.value.lerp(dSea1, 0.3 * day);
      SU.uP3.value.lerp(dSea3, 0.35 * day);
    }
    POLYU.uDa.value = Math.max(0.85 * Math.min(1, gold), (1 - night) * MC.sun * 0.72 * (1 - Math.min(1, (L.storm || 0) * 1.5 + (L.fog || 0))));
    // the golden hour
    if (gold > 0.01) {
      const g = gold * (0.55 + 0.45 * king);
      KU.uTop.value.lerp(gTop, 0.72 * g);
      KU.uHor.value.lerp(gHor, 0.72 * g);
      SU.uFogC.value.lerp(gFog, 0.6 * g);
      scene.fog.color.lerp(gFog, 0.6 * g);
      SU.uP1.value.lerp(gSea1, 0.45 * g);
      SU.uP2.value.lerp(gSea2, 0.4 * g);
      SU.uP3.value.lerp(gSea3, 0.34 * g);
    }
    // a storm: a deep blue-green gloom, so the white crests and the lightning stand out (it was a flat pale grey)
    const st = Math.min(1, (L.storm || 0) * 1.2) * (1 - night) * (1 - Math.min(1, FL));
    if (st > 0.01) {
      KU.uTop.value.lerp(sTop, 0.75 * st);
      KU.uHor.value.lerp(sHor, 0.6 * st);
      SU.uFogC.value.lerp(sHor, 0.5 * st);
      scene.fog.color.lerp(sHor, 0.5 * st);
      SU.uP2.value.lerp(sSea, 0.4 * st);
    }
    // the weather walls round the closed seas take the colour of the air, not a fixed black
    if (typeof GATE !== 'undefined' && GATE.mat) GATE.mat.uniforms.uC.value.copy(SU.uFogC.value).lerp(KU.uTop.value, 0.55 * gold).multiplyScalar(0.5 + 0.28 * gold);
    SU.uSunC.value.copy(white).lerp(amber, Math.min(1, gold * 1.1)).lerp(pale, night);
    KU.uGoldK.value = gold;
    // (every sea day has its own sky: some have the small clouds, some don't; at the golden hour there are always some)
    KU.uMack.value = clear * Math.max(gold, 0.85 * smooth(0.1, 0.7, Math.sin(time * 0.0065 + 0.6))) * (1 - night * 0.6) * (0.5 + 0.5 * king);
    return r;
  };
}
