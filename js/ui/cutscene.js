// =====================================================================
//  CUT SCENES: the camera leaves the boat for the big moments.
//   cutPlay(shots, done)   shots: [{ from, to, look, lines, ease }]
//     from / to / look: [x, y, z] or a function (k) => [x, y, z] (k: 0..1 through the shot)
//     lines: what is said during the shot, one at a time at the bottom, in the letterbox (tap to go on)
//     each shot's camera move lasts as long as its lines take to read
//   Everything else on screen is hidden while it plays; the world keeps moving (the sea, the weather).
//  Helpers: cutOrbit(cx, cz, r, y, a0, a1) a camera path round a point; cutAt(x, z, y) a point on the water.
// =====================================================================
const CUT = { on: false, shots: null, i: 0, li: 0, t: 0, lt: 0, done: null };
const cutEase = k => k * k * (3 - 2 * k);
const cutV = (v, k) => (typeof v === 'function' ? v(k) : v);
const cutAt = (x, z, y) => [x, (typeof seaY === 'function' ? seaY(x, z) : 0) + (y || 0), z];
const cutOrbit = (cx, cz, r, y, a0, a1) => k => {
  const a = a0 + (a1 - a0) * k;
  return [cx + Math.sin(a) * r, (typeof seaY === 'function' ? seaY(cx, cz) : 0) + y, cz + Math.cos(a) * r];
};
const cutLineT = t => 3.2 + String(t).replace(/<[^>]+>/g, '').length * 0.05;
function cutPlay(shots, done) {
  shots = shots.filter(Boolean);
  if (!shots.length) return done && done();
  CUT.on = true;
  CUT.shots = shots.map(s => Object.assign({ lines: [''] }, s));
  for (const s of CUT.shots) s.T = s.lines.reduce((a, t) => a + cutLineT(t), 0) + (s.hold || 0);
  CUT.i = 0;
  CUT.li = 0;
  CUT.t = 0;
  CUT.lt = 0;
  CUT.done = done;
  document.body.classList.add('cutOn');
  cutText();
  if (typeof EVUI !== 'undefined') {
    EVUI.t = 0;
    EVUI.el.classList.remove('on');
  }
  if (typeof ROW !== 'undefined') ROW.on = false;
}
function cutText() {
  const S = CUT.shots[CUT.i],
    t = S ? S.lines[CUT.li] || '' : '',
    el = $('cutTxt');
  el.style.opacity = 0;
  setTimeout(() => {
    if (!CUT.on) return; // (tapped through to the end already)
    el.innerHTML = t;
    el.style.opacity = t ? 1 : 0;
  }, 250);
}
// next line; past the last line of a shot, the next shot (a cut)
function cutNext() {
  if (!CUT.on) return;
  const S = CUT.shots[CUT.i];
  CUT.li++;
  CUT.lt = 0;
  if (CUT.li >= S.lines.length) {
    CUT.i++;
    CUT.li = 0;
    CUT.t = 0;
    if (CUT.i >= CUT.shots.length) return cutEnd();
  } else {
    // a tap skips ahead in the camera move as well, to where this line starts
    let a = 0;
    for (let k = 0; k < CUT.li; k++) a += cutLineT(S.lines[k]);
    CUT.t = Math.max(CUT.t, a);
  }
  cutText();
}
function cutEnd() {
  CUT.on = false;
  document.body.classList.remove('cutOn');
  $('cutTxt').style.opacity = 0;
  const d = CUT.done;
  CUT.done = null;
  CUT.shots = null;
  if (d)
    try {
      d();
    } catch (e) {
      console.error(e);
    }
}
SEA_TICKS.push(dt => {
  if (!CUT.on) return;
  const S = CUT.shots[CUT.i];
  if (!S) return;
  CUT.t += dt;
  CUT.lt += dt;
  B.speed *= 1 - Math.min(1, dt * 0.8); // she drifts to a stop
  if (CUT.lt > cutLineT(S.lines[CUT.li]) + (CUT.li === S.lines.length - 1 ? S.hold || 0 : 0)) cutNext();
});
// the camera: set just before every draw, so nothing else moves it
{
  const _r = renderer.render.bind(renderer);
  const P = new THREE.Vector3(),
    L = new THREE.Vector3();
  renderer.render = function (sc, cam) {
    if (CUT.on && cam === camera && CUT.shots && CUT.shots[CUT.i]) {
      const S = CUT.shots[CUT.i],
        k = Math.min(1, CUT.t / Math.max(0.1, S.T)),
        e = S.ease === false ? k : cutEase(k);
      const a = cutV(S.from || S.to, e),
        b = cutV(S.to || S.from, e),
        l = cutV(S.look, e);
      P.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e);
      camera.position.copy(P);
      L.set(l[0], l[1], l[2]);
      camera.lookAt(L);
      if (typeof sky !== 'undefined') sky.position.copy(P); // the sky goes with the camera, or its far side gets cut off
    }
    return _r(sc, cam);
  };
}
{
  const st = document.createElement('style');
  st.textContent =
    '#cutTop,#cutBot{position:fixed;left:0;right:0;height:0;background:#05070b;z-index:60;transition:height .9s ease;pointer-events:none}#cutTop{top:0}#cutBot{bottom:0}' +
    'body.cutOn #gdWash{opacity:.3!important}body.cutOn #grade{opacity:0!important}body.cutOn{background:#05070b!important}body.cutOn #cutTop{height:14vh}body.cutOn #cutBot{height:14vh;pointer-events:auto}' +
    "#cutTxt{position:fixed;left:50%;bottom:2.5vh;transform:translateX(-50%);width:min(88vw,520px);z-index:61;color:#efe6d0;font:italic 18px/1.5 'IM Fell English',Georgia,serif;text-align:center;opacity:0;transition:opacity .5s;pointer-events:none;text-shadow:0 1px 4px #000}" +
    '#cutTxt b{font-style:normal;letter-spacing:.25em;font-weight:normal}' +
    '#cutTap{display:none}' +
    'body.cutOn .rb,body.cutOn #coin,body.cutOn #rankB,body.cutOn #qhud,body.cutOn #wind,body.cutOn #spd,body.cutOn #tideL,body.cutOn #trim,body.cutOn #place,body.cutOn #hint,body.cutOn #line,body.cutOn #enc,body.cutOn #markPin,body.cutOn #evPin,body.cutOn #evCard,body.cutOn #gdHud,body.cutOn .seaPop,body.cutOn #seaPill,body.cutOn #joy,body.cutOn #pnl,body.cutOn #dev,body.cutOn #devB,body.cutOn #comp,body.cutOn .compass{opacity:0!important;pointer-events:none!important}';
  document.head.append(st);
  for (const id of ['cutTop', 'cutBot', 'cutTxt', 'cutTap']) {
    const d = document.createElement('div');
    d.id = id;
    document.body.append(d);
  }
  // (a tap anywhere goes on; listened for on the page, not through a full-screen layer)
  addEventListener('pointerdown', e => {
    if (CUT.on && !e.target.closest('#cutBot')) cutNext();
  }, true);
  $('cutBot').onclick = cutNext;
}
