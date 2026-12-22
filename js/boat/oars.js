// =====================================================================
//  OARS: for calms, dead headwinds and the last metres into a harbour.
//  When she is barely moving an Oars button appears (bottom left). Tap it to row, tap again to stop.
//  Rowing is slow on purpose (about 1.5 knots): the wind is always the fast way.
//  The crew tire after about half a minute of rowing and need a short rest.
// =====================================================================
const ROW = { on: false, st: 1, tired: false, ph: 0, show: 0, oars: [], told: false };
{
  const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a34 });
  for (const s of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(s * 0.98, 0.95, 0.1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.06), wood);
    m.position.x = s * 0.95;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.2), wood);
    blade.position.x = s * 2.0;
    piv.add(m, blade);
    piv.visible = false;
    boat.add(piv);
    ROW.oars.push({ piv, s });
  }
}
const rowBtn = document.createElement('button');
rowBtn.className = 'rb';
rowBtn.id = 'bRow';
rowBtn.innerHTML = '<span>Oars</span><i></i>';
rowBtn.style.display = 'none';
document.body.append(rowBtn);
function rowToggle(on) {
  if (on === undefined) on = !ROW.on;
  if (on && (ROW.tired || B.anchor || CAP.t > 0)) return;
  ROW.on = on;
  rowBtn.classList.toggle('on', on);
  thud(0.15);
  if (on && !ROW.told) {
    ROW.told = true;
    hint('rowing · slow, but it gets you out of a calm · the crew tire after a while');
  }
}
rowBtn.onclick = () => rowToggle();
addEventListener('keydown', ev => {
  if (ev.code === 'KeyO' && !ev.repeat) rowToggle();
});
SEA_TICKS.push(dt => {
  const docked = typeof DOCK !== 'undefined' && DOCK.on,
    can = !B.anchor && CAP.t <= 0 && !docked;
  if (!can && ROW.on) rowToggle(false);
  // the button: shown when she is slow, or while you row or rest
  const want = can && (B.speed < 2.2 || ROW.on || ROW.tired);
  ROW.show = want ? 2.5 : ROW.show - dt;
  rowBtn.style.display = ROW.show > 0 && can ? '' : 'none';
  // the crew's strength
  if (ROW.on) {
    ROW.st -= dt / (30 * (1 + 0.4 * (typeof refitLv === 'function' ? refitLv('crew') : 0)));
    if (ROW.st <= 0) {
      ROW.st = 0;
      ROW.tired = true;
      rowToggle(false);
      say('', 'The crew ship the oars, blowing hard. A short rest, then they can row again.');
    }
  } else {
    ROW.st = Math.min(1, ROW.st + dt / 12);
    if (ROW.tired && ROW.st >= 0.6) {
      ROW.tired = false;
      ping(660);
    }
  }
  rowBtn.classList.toggle('tired', ROW.tired);
  rowBtn.style.setProperty('--st', Math.round(ROW.st * 100) + '%');
  // the stroke: pull hard, then the slow recovery
  const RS = 1.5;
  if (ROW.on) {
    ROW.ph += dt / 1.4;
    const pull = ROW.ph % 1 < 0.45;
    if (B.speed < RS) B.speed += (RS - B.speed) * Math.min(1, dt * (pull ? 2.2 : 0.6));
    if (Math.floor(ROW.ph) !== Math.floor(ROW.ph - dt / 1.4)) {
      thud(0.08);
      for (const s of [-1, 1]) {
        const x = B.x + Math.cos(B.h) * s * 2.6,
          z = B.z - Math.sin(B.h) * s * 2.6;
        splash(x, z, 0.18);
      }
    }
  }
  for (const O of ROW.oars) {
    O.piv.visible = ROW.on;
    if (!ROW.on) continue;
    const p = ROW.ph % 1,
      a = p < 0.45 ? -0.7 + (1.4 * p) / 0.45 : 0.7 - (1.4 * (p - 0.45)) / 0.55,
      lift = p < 0.45 ? -0.18 : 0.12;
    O.piv.rotation.set(0, O.s * a, O.s * lift);
  }
});
