// =====================================================================
//  SPEED YOU CAN FEEL, AND A SEA THAT SHOWS THE WIND
//   - fast, she heels harder (the rail dips toward the water), and the view leans with her a little
//   - the sea shader gets the wind strength (uWs): light airs leave the water glassy and holding the sky,
//     a fresh breeze breaks out whitecaps and lays foam streaks down the wind (render/sea.js)
// =====================================================================
const SPF = { roll: 0 };
// harder heel at speed, on top of what the sailing gives
{
  const _su = sailUpdate;
  sailUpdate = function () {
    const r = _su.apply(this, arguments);
    const fast = smooth(5.5, 12, B.speed || 0) * (B.anchor ? 0 : 1);
    if (fast > 0.01) boat.rotation.z += -(B.side || 0) * 0.13 * fast * (1 + 0.5 * (B.gB || 0));
    return r;
  };
}
SEA_TICKS.push(dt => {
  if (SU.uWs) SU.uWs.value += ((WIND.ws || 0) - SU.uWs.value) * Math.min(1, dt * 0.5);
  // the view leans with her (a little, and smoothly)
  const want = clamp(boat.rotation.z * 0.22, -0.09, 0.09);
  SPF.roll += (want - SPF.roll) * Math.min(1, dt * 2);
});
// the lean goes on just for the draw, so nothing that aims the camera sees it
{
  const _r = renderer.render.bind(renderer);
  const q = new THREE.Quaternion();
  renderer.render = function (sc, cam) {
    if (cam === camera && Math.abs(SPF.roll) > 0.001 && !(typeof CUT !== 'undefined' && CUT.on) && !(typeof MENU !== 'undefined' && (MENU.title || MENU.paused))) {
      q.copy(camera.quaternion);
      camera.rotateZ(SPF.roll);
      const res = _r(sc, cam);
      camera.quaternion.copy(q);
      return res;
    }
    return _r(sc, cam);
  };
}
