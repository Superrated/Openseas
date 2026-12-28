// =====================================================================
//  CINEMA: the camera leaves the boat for the big moments.
//   cutPlay(shots, done)   shots: [{ from, to, look, lines, ... }]
//     from / to / look  [x, y, z] or a function (k) => [x, y, z] (k: 0..1 through the shot, eased)
//     lines   what is said during the shot, one at a time, in the letterbox (tap to go on); '' is silence that lasts a breath
//     lens    how long the lens is, in degrees: 60 wide and near, 35 normal, 18 a telephoto. [a, b]: it zooms from a to b
//     roll    the horizon tilts, in radians. [a, b]: from a to b
//     shake   a hand-held camera: 0 locked off ... 1 fighting to hold it (default 0.18)
//     slow    the world's speed: 0.4 is slow motion
//     cut     how the shot opens: 'fade' (from black), 'white' (out of a flash), 'out' (from black, slowly); else a hard cut
//     grade   'dark', 'mono' (a memory), 'gold', 'cold': the colour of the shot
//     hush    0..1 the world goes quiet
//     storm   0..1 the weather for this shot (a memory of a storm, in fair weather)
//     tick    a function (dt), every frame of the shot
//     on      a function, run once as the shot opens. at: [[0.4, fn], ...] run at that point of the shot
//     hold    seconds more after the last line; min: the least it lasts
//   Helpers: cutOrbit, cutAt; cutFace(actor, { d, a, h, y, s }) a place d metres from somebody's face, a radians round from
//     straight in front, h above it; cutEyes(actor, up) their face, to look at.
//   Sound: cineSfx('braam' | 'sub' | 'riser' | 'boom' | 'breath' | 'heart' | 'groan', loudness)
//   The storms use the same tools (weather/terror.js).
// =====================================================================
const CUT = { on: false, shots: null, i: 0, li: 0, t: 0, lt: 0, done: null };
const CINE = { ts: 1, hush: 0, hushT: 0, wide: 0, noise: Math.random() * 99 };
const cutEase = k => k * k * (3 - 2 * k);
const cutV = (v, k) => (typeof v === 'function' ? v(k) : v);
const cutAt = (x, z, y) => [x, (typeof seaY === 'function' ? seaY(x, z) : 0) + (y || 0), z];
const cutOrbit = (cx, cz, r, y, a0, a1) => k => {
  const a = a0 + (a1 - a0) * k;
  return [cx + Math.sin(a) * r, (typeof seaY === 'function' ? seaY(cx, cz) : 0) + y, cz + Math.cos(a) * r];
};
// silence is part of the reading time too
const cutLineT = t => (t ? 2.9 + String(t).replace(/<[^>]+>/g, '').length * 0.056 : 2.2);
// ---------- pointing the camera at people ----------
const _cv = new THREE.Vector3(),
  _cq = new THREE.Quaternion();
const cutActor = a => (a && a.userData && a.userData.H) || (a && a.head ? a : null);
// (their face, a little smoothed: they sit in boats that never keep still)
function cutHead(a) {
  const H = cutActor(a);
  if (!H) return [0, 0, 0];
  H.g.updateWorldMatrix(true, true);
  H.head.getWorldPosition(_cv);
  const s = H.g.getWorldScale(new THREE.Vector3()).x,
    f = H.cutP || (H.cutP = { t: -9, p: [0, 0, 0] });
  const n = [_cv.x, _cv.y + 0.17 * s, _cv.z];
  if (Math.abs(time - f.t) > 0.5) f.p = n;
  else f.p = f.p.map((v, i) => v + (n[i] - v) * Math.min(1, Math.max(0, time - f.t) * 9));
  f.t = time;
  return f.p;
}
const _cr = new THREE.Raycaster();
// is there wood or cloth between this face and that place? (what is left out of a close-up does not count)
function cutClear(a, p, q) {
  const H = cutActor(a);
  if (!H) return true;
  const L = [],
    skip = [H.g, B.rig, B.jib, B.mastM, B.hero && B.hero.g, ...(B.ropes || [])];
  let root = H.g;
  while (root.parent && root.parent !== scene) root = root.parent;
  const walk = o => {
    if (!o.visible || skip.includes(o)) return;
    if (o.isMesh && !o.isSkinnedMesh) L.push(o);
    o.children.forEach(walk);
  };
  walk(root);
  const P = new THREE.Vector3(...p),
    D = new THREE.Vector3(...q).sub(P),
    d = D.length();
  D.normalize();
  _cr.near = 0.32; // (past his own cap and coat)
  _cr.far = d + 0.5;
  _cr.set(P, D);
  if (_cr.intersectObjects(L, false).length) return false;
  // and the other way, for walls that only have one side
  _cr.near = 0;
  _cr.far = d - 0.2;
  _cr.set(P.addScaledVector(D, d), D.clone().negate());
  return !_cr.intersectObjects(L, false).length;
}
const cutFace = (a, o) => {
  let A = o.a || 0,
    h = o.h || 0,
    seen = -9;
  const at = (A, h) => {
      // (in the tilt of the boat they are in)
      const p = cutHead(a);
      const H = cutActor(a);
      H ? H.g.getWorldQuaternion(_cq) : _cq.identity(); // (nobody there: never stop the scene for it)
      _cv.set(-Math.sin(A) * o.d, h, -Math.cos(A) * o.d).applyQuaternion(_cq);
      return [p[0] + _cv.x, p[1] + _cv.y, p[2] + _cv.z];
    },
    f = () => {
      // as the shot opens it looks for a place with a clear view of the face, starting from the one that was asked for
      if (time - seen > 0.6) {
        A = o.a || 0;
        h = o.h || 0;
        const p = cutHead(a),
          a0 = A;
        for (const [k, u] of [[1, 0], [-1, 0], [0.4, 0], [-0.4, 0], [1, 0.25], [-1, 0.25], [0.3, 0.3], [1.6, 0.3], [-1.6, 0.3], [0, 0.5], [1, 0.6], [-1, 0.6]])
          if (cutClear(a, p, at(a0 * k, (o.h || 0) + u))) {
            A = a0 * k;
            h = (o.h || 0) + u;
            break;
          }
      }
      seen = time;
      return at(A, h);
    };
  f.who = a;
  return f;
};
// a close-up of somebody aboard your boat: the sail and the boom would hang right in front of the lens, so they are left out of the picture
function cutAboard(S) {
  const w = S.from && S.from.who && cutActor(S.from.who);
  if (S.ab === undefined) {
    S.ab = false;
    for (let o = w && w.g; o; o = o.parent) if (o === boat) S.ab = true;
  }
  return S.ab;
}
const cutEyes = (a, up) => () => {
  const p = cutHead(a);
  return [p[0], p[1] + (up || 0), p[2]];
};
// a place on a boat or a ship, in her own measure (x to one side, y up, z toward her stern): it rides along with her
const cutOn = (o, x, y, z) => () => {
  const g = typeof o === 'function' ? o() : o;
  g.updateWorldMatrix(true, false);
  _cv.set(x, y, z).applyMatrix4(g.matrixWorld);
  return [_cv.x, _cv.y, _cv.z];
};
// a place beside your own boat that does not pitch with her: r to starboard, f ahead, u above the water
const cutBoat = (r, f, u) => () => {
  const s = Math.sin(B.h),
    c = Math.cos(B.h);
  const x = B.x + c * r - s * f,
    z = B.z - s * r - c * f;
  return [x, Math.max(seaY(x, z) + 0.5, B.y + u), z];
};
// ---------- sound ----------
function cineSfx(kind, v, delay) {
  if (!AU.C) return;
  v = v === undefined ? 0.3 : v;
  const C = AU.C,
    t = C.currentTime + (delay || 0) + 0.02,
    out = C.createGain();
  out.gain.value = v;
  out.connect(C.__front || C.destination); // (the world goes quiet round this, not this with it)
  const osc = (type, f0, f1, len, g, dst) => {
      const o = C.createOscillator(),
        a = C.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + len);
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(g, t + 0.05);
      a.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(a);
      a.connect(dst || out);
      o.start(t);
      o.stop(t + len + 0.05);
      return o;
    },
    noise = (type, f0, f1, q, len, att, g) => {
      const s = C.createBufferSource(),
        f = C.createBiquadFilter(),
        a = C.createGain();
      s.buffer = AU.buf;
      s.loop = true;
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.exponentialRampToValueAtTime(f1, t + len);
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(g, t + att);
      a.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(f);
      f.connect(a);
      a.connect(out);
      s.start(t, Math.random());
      s.stop(t + len + 0.05);
    };
  try {
    if (kind === 'braam') {
      // low brass, all at once: opens like a door and closes slowly
      const lp = C.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 3;
      lp.frequency.setValueAtTime(140, t);
      lp.frequency.exponentialRampToValueAtTime(1500, t + 0.28);
      lp.frequency.exponentialRampToValueAtTime(200, t + 3.8);
      lp.connect(out);
      for (const [f, d] of [[36.7, 0], [36.7, 9], [55, -7], [73.4, 5], [87.3, -4]]) osc('sawtooth', f, f * 0.985, 4.4, 0.24, lp).detune.value = d;
      osc('sine', 60, 30, 3.2, 0.8);
      noise('lowpass', 240, 60, 0.7, 2.2, 0.03, 0.7);
    } else if (kind === 'sub') osc('sine', 82, 24, 3.4, 1.1);
    else if (kind === 'boom') {
      osc('sine', 95, 26, 1.9, 1.3);
      noise('lowpass', 420, 50, 0.8, 2.6, 0.012, 1.3);
      noise('highpass', 1400, 2400, 0.5, 0.35, 0.01, 0.16);
    } else if (kind === 'riser') {
      noise('bandpass', 180, 3600, 2.2, 4, 3.7, 0.5);
      osc('sawtooth', 55, 164, 4, 0.05);
    } else if (kind === 'breath') noise('bandpass', 900, 260, 1.4, 2.6, 1.5, 0.5);
    else if (kind === 'heart')
      for (const d of [0, 0.19]) {
        const o = C.createOscillator(),
          a = C.createGain();
        o.frequency.setValueAtTime(d ? 50 : 60, t + d);
        o.frequency.exponentialRampToValueAtTime(32, t + d + 0.16);
        a.gain.setValueAtTime(0.0001, t + d);
        a.gain.exponentialRampToValueAtTime(d ? 0.8 : 1.2, t + d + 0.012);
        a.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.24);
        o.connect(a);
        a.connect(out);
        o.start(t + d);
        o.stop(t + d + 0.3);
      }
    else if (kind === 'groan') {
      // something very big, moving in its sleep
      const lp = C.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 170;
      lp.connect(out);
      for (const f of [31, 41.5, 46.8]) osc(f > 40 && f < 42 ? 'sawtooth' : 'sine', f * 1.1, f * 0.86, 5.6, 0.7, lp);
    }
  } catch (e) {}
}
// the world goes quiet (0..1), for this many seconds
function cineHush(k, secs) {
  CINE.hush = k;
  CINE.hushT = secs === undefined ? 2 : secs;
}
{
  const _at = audioTick;
  audioTick = function () {
    _at.apply(this, arguments);
    if (!AU.C) return;
    const h = CINE.hushK || 0,
      t = AU.C.currentTime;
    if (h > 0.01)
      for (const n of [AU.wind, AU.howl, AU.water, AU.rain])
        if (n && n.g) n.g.gain.setTargetAtTime(0.004 * (1 - h), t, 0.12);
    if (typeof SX !== 'undefined' && SX.out && SX.out.gain && Math.abs((CINE.hushS === undefined ? 0 : CINE.hushS) - h) > 0.01) {
      CINE.hushS = h;
      if (CINE.sx0 === undefined) CINE.sx0 = SX.out.gain.value;
      SX.out.gain.setTargetAtTime(CINE.sx0 * (1 - 0.94 * h), t, 0.15);
    }
  };
}
{
  const _wu = weatherUpdate;
  weatherUpdate = function () {
    const r = _wu.apply(this, arguments);
    if (CINE.storm !== undefined) {
      WX.stS = WX.loc.storm = CINE.storm;
      WX.loc.rain = 0.8 * CINE.storm;
    }
    return r;
  };
}
// ---------- the pictures ----------
function cutFade(col, a, secs) {
  const f = $('cutFade');
  f.style.transition = 'none';
  if (col) f.style.background = col;
  f.style.opacity = a;
  void f.offsetWidth;
  f.style.transition = 'opacity ' + (secs || 0.8) + 's ease';
  return f;
}
const CUT_GRADE = {
  dark: 'contrast(1.18) brightness(.78) saturate(.8)',
  mono: 'grayscale(1) contrast(1.55) brightness(.82)',
  memory: 'grayscale(1) contrast(1.3) brightness(1.9)', // (a night you have to be able to see her face in)
  gold: 'contrast(1.06) saturate(1.15) sepia(.12)',
  cold: 'contrast(1.1) saturate(.75) hue-rotate(6deg)'
};
function cutOpen(S) {
  // a shot opens
  CUT.ran = 0;
  if (S.storm !== undefined && CINE.storm === undefined) CINE.st0 = WX.stS;
  if (S.storm === undefined && CINE.storm !== undefined) WX.stS = CINE.st0 || 0;
  CINE.storm = S.storm;
  const cv = renderer.domElement;
  cv.style.filter = CUT_GRADE[S.grade] || 'contrast(1.05)';
  if (S.cut === 'fade' || S.cut === 'out') cutFade('#020305', 1, S.cut === 'out' ? 2.6 : 1.1).style.opacity = 0;
  else if (S.cut === 'white') cutFade('#f6f4ee', 1, 1.3).style.opacity = 0;
  if (S.on)
    try {
      S.on();
    } catch (e) {
      console.error(e);
    }
}
function cutPlay(shots, done) {
  shots = shots.filter(Boolean);
  if (!shots.length) return done && done();
  CUT.on = true;
  CUT.shots = shots.map(s => Object.assign({ lines: [''] }, s));
  for (const s of CUT.shots) {
    if (!s.lines.length) s.lines = [''];
    s.T = Math.max(s.min || 0, s.lines.reduce((a, t) => a + cutLineT(t), 0) + (s.hold || 0));
  }
  CUT.i = 0;
  CUT.li = 0;
  CUT.t = 0;
  CUT.lt = 0;
  CUT.done = done;
  CUT.fov0 = camera.fov;
  document.body.classList.add('cutOn');
  if (!CUT.shots[0].cut) CUT.shots[0].cut = 'fade';
  cutOpen(CUT.shots[0]);
  cutText();
  if (typeof EVUI !== 'undefined') {
    EVUI.t = 0;
    EVUI.el.classList.remove('on');
  }
  if (typeof ROW !== 'undefined') ROW.on = false;
}
// the words come one at a time, like somebody saying them
function cutWords(t) {
  let n = 0;
  return String(t)
    .split(/(<[^>]+>)/)
    .map(p => (p[0] === '<' ? p : p.replace(/\S+/g, w => '<i class="cw" style="animation-delay:' + (n++ * 0.085).toFixed(2) + 's">' + w + '</i>')))
    .join('');
}
function cutText() {
  const S = CUT.shots[CUT.i],
    t = S ? S.lines[CUT.li] || '' : '',
    el = $('cutTxt');
  el.style.opacity = 0;
  setTimeout(() => {
    if (!CUT.on) return; // (tapped through to the end already)
    el.innerHTML = cutWords(t);
    el.style.opacity = t ? 1 : 0;
  }, 300);
}
// next line; past the last line of a shot, the next shot (a cut)
function cutNext() {
  if (!CUT.on) return;
  const S = CUT.shots[CUT.i];
  CUT.li++;
  CUT.lt = 0;
  if (CUT.li >= S.lines.length) {
    cutCues(S, 1);
    CUT.i++;
    CUT.li = 0;
    CUT.t = 0;
    if (CUT.i >= CUT.shots.length) return cutEnd();
    cutOpen(CUT.shots[CUT.i]);
  } else {
    // a tap skips ahead in the camera move as well, to where this line starts
    let a = 0;
    for (let k = 0; k < CUT.li; k++) a += cutLineT(S.lines[k]);
    CUT.t = Math.max(CUT.t, a);
  }
  cutText();
}
// what is due to happen in this shot by now
function cutCues(S, k) {
  const L = S.at || [];
  while (CUT.ran < L.length && L[CUT.ran][0] <= k) {
    const f = L[CUT.ran++][1];
    try {
      f();
    } catch (e) {
      console.error(e);
    }
  }
}
function cutEnd() {
  CUT.on = false;
  if (CINE.storm !== undefined) WX.stS = CINE.st0 || 0;
  CINE.storm = undefined;
  CINE.ts = 1;
  document.body.classList.remove('cutOn');
  $('cutTxt').style.opacity = 0;
  renderer.domElement.style.filter = '';
  $('cutFade').style.opacity = 0;
  if (CUT.fov0) {
    camera.fov = CUT.fov0;
    camera.updateProjectionMatrix();
  }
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
  // the quiet comes and goes gently
  CINE.hushT -= dt;
  const S0 = CUT.on && CUT.shots && CUT.shots[CUT.i],
    hw = Math.max(CINE.hushT > 0 ? CINE.hush : 0, S0 ? (S0.hush === undefined ? 0.35 : S0.hush) : 0);
  CINE.hushK = (CINE.hushK || 0) + (hw - (CINE.hushK || 0)) * Math.min(1, dt * 3);
  if (!CUT.on) return;
  const S = CUT.shots[CUT.i];
  if (!S) return;
  const rdt = dt / Math.max(0.05, CINE.ts * DREAD.ts); // (the scene runs on the watch, not on the slowed sea)
  CINE.ts += ((S.slow || 1) - CINE.ts) * Math.min(1, rdt * 4);
  CUT.t += rdt;
  CUT.lt += rdt;
  cutCues(S, Math.min(1, CUT.t / Math.max(0.1, S.T)));
  if (S.tick) S.tick(dt);
  B.speed *= 1 - Math.min(1, dt * (S.sail ? 0 : 0.8)); // she drifts to a stop (unless the shot wants her sailing)
  const last = CUT.li === S.lines.length - 1;
  if (CUT.lt > cutLineT(S.lines[CUT.li]) + (last ? S.hold || 0 : 0) && (!last || CUT.t >= S.T)) cutNext();
});
// the camera: set just before every draw, so nothing else moves it
{
  const _r = renderer.render.bind(renderer);
  const P = new THREE.Vector3(),
    L = new THREE.Vector3();
  const two = (v, k, d) => (v === undefined ? d : Array.isArray(v) ? v[0] + (v[1] - v[0]) * k : v);
  renderer.render = function (sc, cam) {
    if (CUT.on && cam === camera && CUT.shots && CUT.shots[CUT.i]) {
      const S = CUT.shots[CUT.i],
        k = Math.min(1, CUT.t / Math.max(0.1, S.T)),
        e = S.ease === false ? k : cutEase(k);
      const a = cutV(S.from || S.to, e),
        b = cutV(S.to || S.from, e),
        l = cutV(S.look, e);
      P.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e);
      // a hand holds it: slow drift, and a tremble when the shot asks for it
      const sh = S.shake === undefined ? 0.18 : S.shake,
        n = CINE.noise + CUT.i * 13.7,
        t = performance.now() / 1000,
        D = Math.min(12, Math.hypot(P.x - l[0], P.y - l[1], P.z - l[2])),
        w = 0.012 * D * sh,
        j = sh > 0.4 ? (sh - 0.4) * 0.02 * D : 0;
      P.x += w * (Math.sin(t * 0.9 + n) + 0.5 * Math.sin(t * 2.1 + n * 2)) + j * Math.sin(t * 31);
      P.y += w * (Math.sin(t * 1.1 + n * 3) + 0.5 * Math.sin(t * 2.7 + n)) + j * Math.sin(t * 37 + 1);
      P.z += w * Math.sin(t * 0.8 + n * 5) + j * Math.sin(t * 29 + 2);
      // never under the water, never inside a hill
      if (S.dive === undefined) P.y = Math.max(P.y, seaY(P.x, P.z) + 0.45, groundH(P.x, P.z) > -1 ? groundH(P.x, P.z) + 0.8 : -99);
      camera.position.copy(P);
      camera.up.set(0, 1, 0);
      L.set(l[0], l[1], l[2]);
      camera.lookAt(L);
      camera.rotateZ(two(S.roll, e, 0) + 0.004 * sh * Math.sin(t * 1.3 + n) + j * 0.05 * Math.sin(t * 23));
      // the lens (on an upright phone a little wider, so the same things stay in the picture)
      const lens = two(S.lens, e, 40),
        up = camera.aspect < 1 ? 1.5 : 1,
        f = Math.min(110, (2 * Math.atan(Math.tan((lens * Math.PI) / 360) * up) * 180) / Math.PI);
      if (Math.abs(camera.fov - f) > 0.01) {
        camera.fov = f;
        camera.updateProjectionMatrix();
      }
      SU.uCamP.value.copy(P); // (and the sea: its fog and its waves are worked out from here)
      sea.position.set(P.x, 0, P.z);
      if (typeof sky !== 'undefined') sky.position.copy(P); // the sky goes with the camera, or its far side gets cut off
      if (S.from && S.from.who && cutAboard(S)) {
        const L = [B.rig, B.jib, B.mastM, ...B.ropes].filter(o => o && o.visible);
        for (const o of L) o.visible = false;
        const res = _r(sc, cam);
        for (const o of L) o.visible = true;
        return res;
      }
    }
    return _r(sc, cam);
  };
}
{
  const st = document.createElement('style');
  st.textContent =
    // (not quite solid: Chrome leaves out what lies behind a solid bar, and with a filter on the picture it leaves it out at the wrong end,
    // so the bottom bar, the higher one, showed as a dark strip under the top one)
    '#cutTop,#cutBot{position:fixed;left:0;right:0;height:0;background:rgba(2,3,5,.996);z-index:60;transition:height .9s cubic-bezier(.6,0,.2,1);pointer-events:none}#cutTop{top:0}#cutBot{bottom:0}' +
    '#cutFade{position:fixed;inset:0;z-index:58;background:#020305;opacity:0;pointer-events:none}' +
    // the picture darkens to its corners
    '#cutVig{position:fixed;inset:0;z-index:57;pointer-events:none;opacity:0;transition:opacity 1s;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 42%,rgba(2,4,8,.62) 100%)}body.cutOn #cutVig{opacity:1}' +
    'body.cutOn #gdWash{opacity:.3!important}body.cutOn #grade{opacity:0!important}body.cutOn{background:#020305!important}body.cutOn #cutTop{height:15vh}body.cutOn #cutBot{height:19vh;pointer-events:auto}' +
    '@media (orientation:landscape){body.cutOn #cutTop{height:11vh}body.cutOn #cutBot{height:16vh}}' +
    "#cutTxt{position:fixed;left:50%;bottom:2.2vh;transform:translateX(-50%);width:min(90vw,620px);max-height:17vh;display:block;z-index:61;color:#efe6d0;font:italic 18px/1.42 'IM Fell English',Georgia,serif;text-align:center;opacity:0;transition:opacity .45s;pointer-events:none;text-shadow:0 1px 6px #000;text-wrap:balance}" +
    '#cutTxt b{font-style:normal;letter-spacing:.25em;font-weight:normal}' +
    '.cw{font-style:inherit;display:inline-block;opacity:0;animation:cwIn .7s ease forwards}@keyframes cwIn{from{opacity:0;filter:blur(4px)}to{opacity:1;filter:none}}' +
    '@media (prefers-reduced-motion:reduce){.cw{animation:none;opacity:1}}' +
    '#cutTap{display:none}' +
    'body.cutOn .rb,body.cutOn #coin,body.cutOn #rankB,body.cutOn #qhud,body.cutOn #wind,body.cutOn #spd,body.cutOn #tideL,body.cutOn #trim,body.cutOn #place,body.cutOn #hint,body.cutOn #line,body.cutOn #enc,body.cutOn #markPin,body.cutOn #evPin,body.cutOn #evCard,body.cutOn #gdHud,body.cutOn .seaPop,body.cutOn #seaPill,body.cutOn #joy,body.cutOn #pnl,body.cutOn #dev,body.cutOn #devB,body.cutOn #comp,body.cutOn #obCard,body.cutOn .compass{opacity:0!important;pointer-events:none!important}';
  document.head.append(st);
  for (const id of ['cutVig', 'cutFade', 'cutTop', 'cutBot', 'cutTxt', 'cutTap']) {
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
