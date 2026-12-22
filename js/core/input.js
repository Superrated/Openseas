// ---------- input ----------
const keys = {},
  joy = { id: null, x0: 0, y0: 0, x: 0, y: 0 },
  look = { id: null, lx: 0, ly: 0 },
  cam = { yo: 0, po: 0, idle: 9 };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')
    return;
  keys[e.code] = 1;
  if (e.code === 'Space') {
    toggleAnchor();
    e.preventDefault();
  }
  if (e.code === 'KeyE') toggleEd();
});
addEventListener('keyup', e => {
  keys[e.code] = 0;
});
const joyEl = $('joy'),
  knob = joyEl.firstElementChild;
canvas.addEventListener('pointerdown', e => {
  audioStart();
  $('hint').style.opacity = 0;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.5 && joy.id === null) {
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
  if (e.pointerId === joy.id) {
    joy.x = clamp((e.clientX - joy.x0) / 52, -1, 1);
    joy.y = clamp((e.clientY - joy.y0) / 52, -1, 1);
    knob.style.transform = `translate(${joy.x * 34}px,${joy.y * 34}px)`;
  } else if (e.pointerId === look.id) {
    const dx = e.clientX - look.lx,
      dy = e.clientY - look.ly;
    look.lx = e.clientX;
    look.ly = e.clientY;
    cam.yo -= dx * 0.007;
    cam.po = clamp(cam.po + dy * 0.005, -0.35, 0.9);
    cam.idle = 0;
  }
});
const pUp = e => {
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
