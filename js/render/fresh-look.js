// =====================================================================
//  THE FRESH LOOK: colour and light on top of the moods.
//   - fair weather is clearer and more saturated; dawn and dusk really turn gold, rose and violet
//   - uSunC, the colour of the sunlight, is shared by the sky, the clouds and the glitter on the water
//   - the shaded side of things takes colour from the sky above and the water below, instead of plain grey
//  Loaded after looks.js. (The shader sides are in sea.js and sky.js; the textures in fresh-kit.js.)
// =====================================================================
const FRESH = { vivid: 0, gold: 0 };
const hemiL = new THREE.HemisphereLight(0xffffff, 0x88aabb, 0.75);
scene.add(hemiL);
ambL.intensity = 0.62;
{
  const C = h => new THREE.Color(h),
    dayTop = C('#1f7fd6'),
    dayHor = C('#c4ecf2'),
    gTop = C('#4a4f9c'),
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
    pale = C('#dbe8ff');
  const _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments);
    const L = WX.loc,
      K = (typeof SEACH !== 'undefined' && SEACH.k) || {},
      king = K.king === undefined ? 1 : K.king,
      clear = 1 - Math.min(1, (L.storm || 0) * 1.6 + (L.fog || 0) + 0.6 * (L.rain || 0)),
      night = clamp(MC.stars, 0, 1),
      gold = (typeof LOOK !== 'undefined' ? LOOK.gold : 0) * clear,
      v = clear * (1 - night) * Math.min(1, MC.sun) * (1 - gold);
    FRESH.vivid = v;
    FRESH.gold = gold;
    // fair weather: cleaner, deeper colour in every sea; the home sea gets its own summer blue
    if (v > 0.01) {
      const c = v * (1 - 0.95 * (K.ember || 0)); // (the Ember Sea's water is already red: more colour turns it pink)
      SU.uP1.value.offsetHSL(0, 0.1 * c, 0.005 * c);
      SU.uP2.value.offsetHSL(-0.012 * v * king, 0.14 * c, 0.02 * c);
      SU.uP3.value.offsetHSL(-0.015 * v * king, 0.14 * c, 0.03 * c);
      KU.uTop.value.lerp(dayTop, 0.55 * v * king);
      KU.uHor.value.lerp(dayHor, 0.45 * v * king);
    }
    // the golden hour
    if (gold > 0.01) {
      const g = gold * (0.55 + 0.45 * king);
      KU.uTop.value.lerp(gTop, 0.6 * g);
      KU.uHor.value.lerp(gHor, 0.72 * g);
      SU.uFogC.value.lerp(gFog, 0.6 * g);
      scene.fog.color.lerp(gFog, 0.6 * g);
      SU.uP1.value.lerp(gSea1, 0.45 * g);
      SU.uP2.value.lerp(gSea2, 0.4 * g);
      SU.uP3.value.lerp(gSea3, 0.5 * g);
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
    if (typeof GATE !== 'undefined' && GATE.mat) GATE.mat.uniforms.uC.value.copy(SU.uFogC.value).multiplyScalar(0.5);
    SU.uSunC.value.copy(white).lerp(amber, Math.min(1, gold * 1.1)).lerp(pale, night);
    // light from above and light off the water
    hemiL.color.copy(KU.uTop.value).lerp(MC.tint, 0.45);
    hemiL.groundColor.copy(SU.uP2.value).lerp(MC.tint, 0.3);
    return r;
  };
}
