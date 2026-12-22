// =====================================================================
//  FISHING, DEEPER
//   - more fish, tied to a sea and to day or night, so each sea has its own catch
//   - when you cast, a line tells you what bites here and now
//   - the strike is a short fight: hold the rod button (or F / gamepad X) to reel, let go to give
//     line. Keep the marker inside the green band to bring the fish in; too much tension snaps the
//     line, too little and it swims off. Valuable fish fight harder (a narrower band, more pull).
//   - shoals (the boiling water with diving gulls, see play/sea-sights.js) still bite three times faster
// =====================================================================
FISH.add({ id: 'silver hake', w: 5, price: 10, seas: ['king', 'witch'], when: 'night' });
FISH.add({ id: 'gurnard', w: 6, price: 7, seas: ['king', 'drown'], when: 'day', deep: -1 });
FISH.add({ id: 'witch sole', w: 5, price: 11, seas: ['witch'] });
FISH.add({ id: 'ghost carp', w: 3, price: 18, seas: ['drown', 'murk'], when: 'night' });
FISH.add({ id: 'cinder bass', w: 4, price: 13, seas: ['ember'], deep: 1 });
FISH.add({ id: 'glass trout', w: 4, price: 14, seas: ['frost'], when: 'day' });
FISH.add({ id: 'moon ray', w: 2, price: 24, seas: ['sleep', 'mael'], when: 'night', deep: 1 });
const REEL = { on: false, hold: false, f: null, p: 0, tens: 0.45, zone: 0.5, zv: 0, w: 0.26, el: null };
{
  const d = document.createElement('div');
  d.id = 'reel';
  d.innerHTML =
    '<div class="rt">Reel it in</div><div class="bar"><b class="zone"></b><i class="mark"></i></div><div class="prog"><i></i></div><div class="rs">hold to reel · let go to give line</div>';
  document.body.append(d);
  REEL.el = d;
}
// what bites here: the same rules fishPick uses
function fishHere() {
  const w = fishWhere();
  return FISH.list
    .filter(
      f =>
        f.w >= 1 &&
        (f.seas === '*' || f.seas.includes(w.sea)) &&
        (f.when === 'any' ||
          (f.when === 'night' && w.night) ||
          (f.when === 'day' && !w.night) ||
          (f.when === 'storm' && w.storm)) &&
        (f.deep === 0 || f.deep > 0 === w.deep)
    )
    .map(f => f.id);
}
function reelStart() {
  const f = fishPick();
  const hard = Math.min(1, f.price / 30);
  Object.assign(REEL, {
    on: true,
    f,
    p: 0.25,
    tens: 0.45,
    zone: 0.5,
    zv: 0,
    w: (0.3 - 0.14 * hard) * (1 + 0.12 * FISH.gear()),
    dur: 2.6 + 3 * hard,
    pull: 0.5 + 0.9 * hard
  });
  FSH.state = 'reel';
  $('bFish').innerHTML = 'Hold';
  REEL.el.classList.add('on');
  REEL.el.querySelector('.rt').textContent = f.price >= 18 ? 'Something big!' : 'Reel it in';
}
function reelEnd(ok, why) {
  REEL.on = false;
  REEL.el.classList.remove('on');
  REEL.hold = false;
  if (ok) {
    const f = REEL.f,
      _fp = fishPick;
    fishPick = () => f;
    FSH.state = 'bite';
    try {
      _tapRaw();
    } finally {
      fishPick = _fp;
    }
  } else {
    fishReel();
    say('', why);
    thud(0.3);
  }
}
// the rod button: the strike starts the fight; during it, tapping does nothing (holding does)
const _tapRaw = fishTap;
fishTap = function () {
  if (FSH.state === 'reel') return;
  if (FSH.state === 'bite') {
    reelStart();
    return;
  }
  _tapRaw();
};
FISH_CAST.push(() => {
  const L = fishHere();
  if (L.length) hint('biting here now: ' + L.slice(0, 5).join(', '));
});
{
  const b = $('bFish');
  const on = e => {
      if (REEL.on) {
        REEL.hold = true;
        e.preventDefault();
      }
    },
    off = () => {
      REEL.hold = false;
    };
  b.addEventListener('pointerdown', on);
  b.addEventListener('pointerup', off);
  b.addEventListener('pointerleave', off);
  b.addEventListener('pointercancel', off);
  addEventListener('keydown', e => {
    if (REEL.on && (e.code === 'KeyF' || e.code === 'Space')) {
      REEL.hold = true;
      e.preventDefault();
    }
  });
  addEventListener('keyup', e => {
    if (e.code === 'KeyF' || e.code === 'Space') REEL.hold = false;
  });
}
SEA_TICKS.push(dt => {
  if (!REEL.on) return;
  if (FSH.state !== 'reel') {
    REEL.on = false;
    REEL.el.classList.remove('on');
    return;
  } // reeled in some other way (too fast, docking)
  // a gamepad's X held counts as holding the rod
  let pad = false;
  try {
    const g = GP.any && navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
    pad = !!(g && g.buttons[2] && g.buttons[2].pressed);
  } catch (e) {}
  const R = REEL,
    hold = R.hold || pad;
  // the fish swims: the green band wanders, harder the bigger the fish
  R.zv += (Math.random() - 0.5) * R.pull * 6 * dt;
  R.zv *= 1 - Math.min(1, dt * 1.5);
  R.zone = clamp(R.zone + R.zv * dt, R.w / 2 + 0.04, 1 - R.w / 2 - 0.04);
  if (R.zone <= R.w / 2 + 0.05 || R.zone >= 1 - R.w / 2 - 0.05) R.zv *= -0.6;
  R.tens = clamp(R.tens + (hold ? 0.75 : -0.6) * dt + (Math.random() - 0.5) * R.pull * 0.2 * dt, 0, 1);
  const inZ = Math.abs(R.tens - R.zone) < R.w / 2;
  R.p = clamp(R.p + (inZ ? dt / R.dur : -dt / (R.dur * 1.6)), 0, 1);
  const el = R.el;
  el.querySelector('.zone').style.cssText = 'left:' + (R.zone - R.w / 2) * 100 + '%;width:' + R.w * 100 + '%';
  el.querySelector('.mark').style.left = R.tens * 100 + '%';
  el.querySelector('.prog i').style.width = R.p * 100 + '%';
  el.classList.toggle('in', inZ);
  if (R.tens >= 0.995) reelEnd(false, 'Too much tension: the line snaps.');
  else if (R.p <= 0) reelEnd(false, 'It shakes the hook and is gone.');
  else if (R.p >= 1) reelEnd(true);
});
