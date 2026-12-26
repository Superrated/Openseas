// ---------- input ----------
const keys = {},
  joy = { id: null, x0: 0, y0: 0, x: 0, y: 0 },
  look = { id: null, lx: 0, ly: 0 },
  cam = { yo: 0, po: 0, idle: 9, zw: 1, z: 1 }, // (zw: how far away you want the camera, z: where it is on the way there; 1 is the usual distance)
  PINCH = { on: false, p: new Map(), d0: 1, z0: 1 };
const ZOOM = [0.5, 2.6];
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')
    return;
  keys[e.code] = 1;
  if (e.code === 'Space') {
    toggleAnchor();
    e.preventDefault();
  }
  if (e.code === 'KeyE' && e.shiftKey && SET.dev) toggleEd(); // (E by itself lets her run: play/good-run.js)
});
addEventListener('keyup', e => {
  keys[e.code] = 0;
});
// two fingers: nearer or further off. Steering with one thumb and looking round with the other are two fingers as well, so it is only a pinch when
// both came down together, or both on the looking side. Remembered for the next voyage; the mouse wheel does the same
function zoomSet(z, done) {
  cam.zw = clamp(z, ZOOM[0], ZOOM[1]);
  if (Math.abs(cam.zw - 1) < 0.07) cam.zw = 1; // (it clicks into the usual distance)
  if (done && typeof SET !== 'undefined') {
    SET.zoom = +cam.zw.toFixed(2);
    try {
      localStorage.setItem('opensea.settings', JSON.stringify(SET));
    } catch (e) {}
  }
}
// the half of the screen that steers (Settings · Steer with)
const steerSide = x => (typeof SET !== 'undefined' && SET.lefty ? x > innerWidth * 0.5 : x < innerWidth * 0.5);
function pinchStart(e) {
  const P = PINCH.p;
  if (e.isPrimary) P.clear(), (PINCH.on = false); // (the first finger: nothing can be left over)
  P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
  if (P.size !== 2 || e.pointerType === 'mouse') return PINCH.on;
  const [a, b] = [...P.values()],
    together = b.t - a.t < 320 && Math.hypot(a.x - a.x0, a.y - a.y0) < 26,
    looking = !steerSide(a.x0) && !steerSide(b.x0);
  if (!together && !looking) return false;
  PINCH.on = true;
  PINCH.d0 = Math.max(30, Math.hypot(a.x - b.x, a.y - b.y));
  PINCH.z0 = cam.zw;
  // (the first finger had begun to steer, or to look round: not any more)
  joy.id = look.id = null;
  joy.x = joy.y = 0;
  joyEl.style.display = 'none';
  return true;
}
function pinchMove(e) {
  const q = PINCH.p.get(e.pointerId);
  if (!q) return false;
  q.x = e.clientX;
  q.y = e.clientY;
  if (!PINCH.on) return false;
  const [a, b] = [...PINCH.p.values()];
  if (a && b) zoomSet((PINCH.z0 * PINCH.d0) / Math.max(30, Math.hypot(a.x - b.x, a.y - b.y)));
  return true;
}
function pinchEnd(e) {
  PINCH.p.delete(e.pointerId);
  if (PINCH.on && PINCH.p.size < 2) zoomSet(cam.zw, true);
  if (!PINCH.p.size) PINCH.on = false; // (the finger that stays behind does nothing until it is lifted too)
}
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  zoomSet(cam.zw * Math.exp(e.deltaY * 0.0011), true);
}, { passive: false });
const joyEl = $('joy'),
  knob = joyEl.firstElementChild;
canvas.addEventListener('pointerdown', e => {
  audioStart();
  $('hint').style.opacity = 0;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}
  if (pinchStart(e)) return;
  if (e.pointerType !== 'mouse' && steerSide(e.clientX) && joy.id === null) {
    joy.id = e.pointerId;
    joy.x0 = e.clientX;
    joy.y0 = e.clientY;
    joy.x = joy.y = 0;
    joyEl.style.display = 'block';
    joyEl.style.left = e.clientX + 'px';
    joyEl.style.top = e.clientY + 'px';
    knob.style.transform = '';
  } else if (look.id === null) {
    look.id = e.pointerId;
    look.lx = e.clientX;
    look.ly = e.clientY;
  }
});
canvas.addEventListener('pointermove', e => {
  if (pinchMove(e)) return;
  if (e.pointerId === joy.id) {
    joy.x = clamp((e.clientX - joy.x0) / 52, -1, 1);
    joy.y = clamp((e.clientY - joy.y0) / 52, -1, 1);
    knob.style.transform = `translate(${joy.x * 34}px,${joy.y * 34}px)`;
  } else if (e.pointerId === look.id) {
    const dx = e.clientX - look.lx,
      dy = e.clientY - look.ly;
    look.lx = e.clientX;
    look.ly = e.clientY;
    const k = SPY.on ? 0.4 : 1; // (through the spyglass everything is near: a small drag is a big one)
    cam.yo -= dx * 0.007 * k;
    cam.po = clamp(cam.po + dy * 0.005 * k, -0.35, 0.9);
    cam.idle = 0;
  }
});
const pUp = e => {
  pinchEnd(e);
  if (e.pointerId === joy.id) {
    joy.id = null;
    joy.x = joy.y = 0;
    joyEl.style.display = 'none';
  }
  if (e.pointerId === look.id) look.id = null;
};
canvas.addEventListener('pointerup', pUp);
canvas.addEventListener('pointercancel', pUp);
const inX = () =>
    clamp(joy.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), -1, 1),
  inY = () =>
    clamp(-joy.y + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), -1, 1);
