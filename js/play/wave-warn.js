// =====================================================================
//  THE GREAT WAVE, ANNOUNCED: you must never be surprised by it, and it must feel huge.
//  - it rises further off and builds longer before it charges (about 25 s of warning)
//  - a big warning, a dark pulsing edge to the screen, and a pointer to where it is coming from:
//    red while she is side-on, amber when nearly there, green when her bow points into it
//  - a rumble that grows, the camera and the phone shaking more as it comes
// =====================================================================
const WWARN = { el: null, arrow: null, lab: null, rumT: 0, vibT: 0, flash: null };
{
  const d = document.createElement('div');
  d.id = 'waveWarn';
  d.innerHTML =
    '<div class="ww-edge"></div><div class="ww-arrow">&#10148;</div><div class="ww-lab"><b>A great wave</b><span></span></div>';
  document.body.append(d);
  WWARN.el = d;
  WWARN.arrow = d.querySelector('.ww-arrow');
  WWARN.lab = d.querySelector('.ww-lab span');
  WWARN.edge = d.querySelector('.ww-edge');
  const f = document.createElement('div');
  f.id = 'waveFlash';
  document.body.append(f);
  WWARN.flash = f;
}
{
  const _ws = dreadWaveStart;
  dreadWaveStart = function () {
    const r = _ws.apply(this, arguments);
    const W = DREAD.wave;
    if (!W) return r;
    // further off, and a longer build-up before it charges
    W.ox = B.x - W.ux * 230;
    W.oz = B.z - W.uz * 230;
    W.d = 240;
    W.lead = 8;
    ROG.ox = W.ox;
    ROG.oz = W.oz;
    rogSync();
    WWARN.flash.classList.remove('on');
    void WWARN.flash.offsetWidth;
    WWARN.flash.classList.add('on');
    thunder(1, 0.2);
    SHAKE = Math.max(SHAKE, 0.5);
    if (navigator.vibrate)
      try {
        navigator.vibrate([120, 60, 120, 60, 300]);
      } catch (e) {}
    WWARN.rumT = 0;
    return r;
  };
}
const _wwV = new THREE.Vector3();
function waveWarnTick(dt) {
  const W = DREAD.wave,
    on = !!W && !W.done && CAP.t <= 0;
  WWARN.el.classList.toggle('on', on);
  if (!on) return;
  const k = smooth(240, 10, W.d),
    fx = -Math.sin(B.h),
    fz = -Math.cos(B.h),
    into = fx * -W.ux + fz * -W.uz;
  // where it comes from, on screen
  _wwV
    .set(B.x - W.ux * Math.max(30, W.d), seaY(B.x, B.z) + 4, B.z - W.uz * Math.max(30, W.d))
    .project(camera);
  let ax = _wwV.x,
    ay = _wwV.y;
  if (_wwV.z > 1) {
    ax = -ax;
    ay = -ay;
  }
  const ang = Math.atan2(ax, ay),
    rx = Math.min(innerWidth * 0.38, 170),
    ry = innerHeight * 0.3,
    onScr = _wwV.z < 1 && Math.abs(_wwV.x) < 0.8 && Math.abs(_wwV.y) < 0.8;
  const x = innerWidth / 2 + (onScr ? (_wwV.x * innerWidth) / 2 : Math.sin(ang) * rx),
    y = innerHeight * 0.45 - (onScr ? (_wwV.y * innerHeight) / 2 - 40 : Math.cos(ang) * ry);
  WWARN.arrow.style.transform =
    'translate(' +
    (x - 22) +
    'px,' +
    (y - 22) +
    'px) rotate(' +
    (ang + Math.PI / 2) +
    'rad) scale(' +
    (1 + 0.25 * Math.sin(time * 8)) +
    ')';
  const st = into > 0.55 ? 'ok' : into > 0.15 ? 'near' : 'bad';
  WWARN.el.dataset.st = st;
  const t = (st === 'ok' ? 'Good. Hold her like this.' : st === 'near' ? 'Nearly. Turn a little more.' : 'Turn your bow into it!') + ' ' + Math.max(0, Math.round(W.d)) + ' m';
  if (WWARN.lab.textContent !== t) WWARN.lab.textContent = t;
  WWARN.edge.style.opacity = (0.35 + 0.55 * k) * (0.75 + 0.25 * Math.sin(time * (3 + 6 * k)));
  // the rumble and the shaking grow as it comes
  WWARN.rumT -= dt;
  if (WWARN.rumT < 0) {
    WWARN.rumT = 3.2 - 2.2 * k;
    thunder(0.25 + 0.6 * k, 0.15 + 0.4 * k);
  }
  SHAKE = Math.max(SHAKE, 0.08 + 0.3 * k * k);
  WWARN.vibT -= dt;
  if (navigator.vibrate && k > 0.5 && WWARN.vibT < 0) {
    WWARN.vibT = 1.2 - 0.8 * k;
    try {
      navigator.vibrate(30 + 60 * k);
    } catch (e) {}
  }
}
SEA_TICKS.push(waveWarnTick);
