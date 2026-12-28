// =====================================================================
//  THE BELL-RINGER, THE LAST PART: now he rings, and you answer. Every pull on his rope lifts the whole sea: the arches go under, stand clear,
//  and go under again. One bell calls, and it only sounds and shines while its arch stands clear. Be under it then, not before: slow down, go
//  round once, or hurry; the sea taught that with its three pieces of bronze (play/sea-tasks.js: wait for low water).
//    the catch    the beat is set so that whoever sails straight at the bell as he was going gets there while it is under
//    under        the stones don't let you by: she bumps, and is set back. Do that too often (BTD.MISS) and the tide closes over everything
//    lost         a few seconds of high water, one bell back, and he rings again. The four bells of the first part stay rung (also when the
//                 tide beats you there). Too far off, or defeated three times: the arches come up again round you (bellsNear)
//    easier       every defeat (LOG.gtry.drown, play/guardians.js: guardEase): the arches stand clear for longer, then the beat suits you, and
//                 after three they stay clear and a current sets you to the bell, so nobody is ever stuck
//  How robots fare: tests/guards.js. The first part (four bells before the tide), the arches and the words: play/guardians.js.
// =====================================================================
const BTD = {
  OPEN: [0.42, 0.52, 0.62, 1], // the part of every beat that the arches stand clear, after 0, 1, 2, 3 defeats
  MISS: [2, 2, 3, 9], // bumps against a drowned arch, in the three calls together, before it is lost
  BEAT: [10.5, 17], // the shortest and the longest beat, in seconds
  EDGE: 0.09, // the part of a beat it takes the water to rise or fall
  CLEAR: 0.35, // under this there is room for a mast
  ROOM: 7.5, // how near the bell counts
  BACK: 7 // seconds of high water after a loss
};
// open water, clear of rocks and of the drowned towers of this sea
const bellsFree = (x, z) => gflFree(x, z) && ![...AMB.cells.values()].some(it => it && it.solid && Math.hypot(it.x - x, it.z - z) < it.solid + 11);
const bellEase = () => guardEase('drown');
// how high the water stands, t seconds from now (0 the arches stand clear, 1 they are under)
function bellsLevel(t) {
  const S = BELLS.beat;
  if (!S || S.open >= 1) return 0;
  const u = (((time + (t || 0) - S.t0) / S.P) % 1 + 1) % 1,
    c = 1 - S.open;
  return u < c ? smooth(0, BTD.EDGE, u) : 1 - smooth(c, c + BTD.EDGE, u);
}
// someone who gets there t seconds from now: how long before there is room under the arch (0 = there is)
function bellsOpenIn(t) {
  for (let q = 0; q < 20; q += 0.25) if (bellsLevel(t + q) < BTD.CLEAR && bellsLevel(t + q + 0.6) < BTD.CLEAR) return q;
  return 0;
}
// he pulls: the sea jumps, and the next bell calls
function bellsCall() {
  const L = BELLS.list.filter(b => b !== BELLS.call).sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z)),
    E = bellEase();
  for (const b of BELLS.list) b.rung = false;
  // (never the one you are under, and not the one closest by)
  if (BELLS.call) BELLS.call.cd = time + 12;
  BELLS.call = L[1 + Math.floor(Math.random() * (L.length - 1))];
  bellsBeat();
  BELLS.rs = 1.3;
  toll(0.3, 0, true);
  markSet(BELLS.call.x, BELLS.call.z, 'The bell that calls');
}
function bellsBeat() {
  const c = BELLS.call,
    E = bellEase(),
    open = BTD.OPEN[E],
    h = Math.atan2(-(c.x - B.x), -(c.z - B.z)),
    v = clamp(0.5 * B.speed + 0.5 * witchPace(h), 4.5, 11),
    eta = Math.max(4, (Math.hypot(c.x - B.x, c.z - B.z) - BTD.ROOM) / v),
    // where in a beat you would get there: in the middle of high water, and after two defeats in the middle of low water
    at = E < 2 ? (1 - open) / 2 : 1 - open / 2;
  let P = 0;
  for (let n = 3; n >= 0; n--) {
    P = eta / (n + at);
    if (P >= BTD.BEAT[0]) break;
  }
  BELLS.beat = { t0: time, P: clamp(P, BTD.BEAT[0], BTD.BEAT[1]), open };
  BELLS.up = true;
  // (the water comes up under you: the arch you are in lets you go)
  for (const b of BELLS.list) b.free = Math.hypot(b.x - B.x, b.z - B.z) < BTD.ROOM + 2;
}
// the second round: he rings, you answer. Three times
function bellsAgain() {
  BELLS.round = 2;
  BELLS.k = 0;
  BELLS.T = 0;
  BELLS.miss = 0;
  for (const b of BELLS.list) b.told = 0;
  toll(0.5, 0, true);
  sayNow('', lineFrom('drown.call') || '');
  bellsCall();
}
function bellsSecond(dt) {
  const w = bellsLevel(0),
    c = BELLS.call,
    clear = w < BTD.CLEAR;
  if (!c) return;
  bellsRing(dt, c, clear);
  // (under water, the arch that calls turns to face you: it comes up as a gate to sail through)
  if (w > 0.95) c.g.rotation.y += Math.asin(Math.sin(Math.atan2(B.x - c.x, B.z - c.z) - c.g.rotation.y)) * Math.min(1, dt * 2);
  // the water rises and falls round every arch; the bell that calls rings itself as it comes clear, and on as long as it is
  if (Math.random() < dt * 9 && w > 0.08 && w < 0.92) for (const b of BELLS.list) if (Math.hypot(b.x - B.x, b.z - B.z) < 150) for (const s of [-1, 1]) splash(b.x + Math.cos(b.g.rotation.y) * 3.7 * s, b.z - Math.sin(b.g.rotation.y) * 3.7 * s, 0.35);
  if (clear !== !BELLS.up) {
    BELLS.up = !clear;
    if (clear) BELLS.ct = 0;
    else {
      BELLS.rs = 1;
      toll(0.2, 0, true);
    }
  }
  if (clear && (BELLS.ct -= dt) < 0) {
    BELLS.ct = 1.7;
    c.sw = 1;
    toll(0.26, gdPan(c.x, c.z));
  }
  for (const b of BELLS.list) {
    const dx = B.x - b.x,
      dz = B.z - b.z,
      d = Math.hypot(dx, dz) || 1;
    if (d > BTD.ROOM + 3) b.free = false;
    if (d > BTD.ROOM) continue;
    if (!clear && !b.free) {
      // stones just under the surface: she can't go over them
      const hit = B.speed > 2.6 && B.hitCd < 0;
      pushBoat((dx / d) * (BTD.ROOM - d), (dz / d) * (BTD.ROOM - d));
      if (!hit) continue;
      bump();
      splash(b.x + (dx / d) * 4, b.z + (dz / d) * 4, 0.7);
      if (b !== c || b.hit > time) continue;
      b.hit = time + 3.5;
      BELLS.miss++;
      BELLS.rs = 1;
      if (BELLS.miss >= BTD.MISS[bellEase()]) return bellsLost();
      say('', again('bellunder', lineFrom('drown.under') || ''));
    } else if (clear && b === c) {
      BELLS.k++;
      b.sw = 1.4;
      toll(0.4, gdPan(b.x, b.z));
      if (BELLS.k >= 3) {
        BELLS.call = BELLS.beat = null;
        guardShine();
        return bellsWin();
      }
      ping(880);
      buzz([20, 40, 20]);
      say('', ['It falls silent, as if satisfied. Another one starts, across the water.', 'Once more. The rope is trembling.'][BELLS.k - 1]);
      return bellsCall();
    } else if (clear && !(b.cd > time)) {
      // the wrong one: he pulls again
      b.cd = time + 12;
      thud(0.5);
      say('', again('bellwrong', 'Not that one. The water comes up a hand.'));
      bellsBeat();
    }
  }
}
// when: a ring of light on the water round the bell that calls. While its arch is under it draws in, pale; as it touches the arch the water has
// dropped, and it goes gold and stays as long as there is room to go through
function bellsRing(dt, c, clear) {
  let r = BELLS.ring;
  if (!r) {
    r = BELLS.ring = softRing(8.6, 11.6, { color: 0xffffff, opacity: 0, torn: 0.3 });
    r.renderOrder = 2;
  }
  if (r.parent !== BELLS.g) BELLS.g.add(r);
  const S = BELLS.beat,
    left = clear || !S ? 0 : bellsOpenIn(0),
    T = S ? Math.max(3, S.P * (1 - S.open)) : 1,
    k = 1 + 2.1 * Math.min(1, left / T);
  BELLS.rg = (BELLS.rg || 0) + ((clear ? 1 : 0) - (BELLS.rg || 0)) * Math.min(1, dt * 6);
  BELLS.rk = clear || !BELLS.rk || k < BELLS.rk ? k : BELLS.rk + (k - BELLS.rk) * Math.min(1, dt * 3); // (out again softly when he pulls)
  r.visible = !(BELLS.down > 0) && !!BELLS.call;
  r.position.set(c.x, seaY(c.x, c.z) + 0.75, c.z);
  r.scale.setScalar(BELLS.rk);
  r.material.color.setRGB(0.8 + 0.2 * BELLS.rg, 0.95 - 0.27 * BELLS.rg, 0.95 - 0.83 * BELLS.rg);
  r.material.opacity = (0.4 + 0.3 * (1 - left / T)) * (1 - BELLS.rg) + BELLS.rg * (0.85 + 0.15 * Math.sin(time * 6));
}
// high water after a loss: nobody sails through the stones then either
function bellsStones() {
  for (const b of BELLS.list) {
    const dx = B.x - b.x,
      dz = B.z - b.z,
      d = Math.hypot(dx, dz) || 1;
    if (d < BTD.ROOM && !BELLS.lift) pushBoat((dx / d) * Math.min(0.4, BTD.ROOM - d), (dz / d) * Math.min(0.4, BTD.ROOM - d));
  }
}
// the tide has it: high water for a few seconds, and again
function bellsLost() {
  const first = !LOG.gtry.drown;
  guardLoss('drown');
  BELLS.down = BTD.BACK;
  BELLS.miss = 0;
  if (BELLS.round === 1) BELLS.T = 1;
  else {
    BELLS.k = Math.max(0, BELLS.k - 1);
    if (LOG.mark) markClear();
  }
  for (const b of BELLS.list) b.told = 0;
  if (bellEase() > 2 || Math.hypot(BELLS.c.x - B.x, BELLS.c.z - B.z) > 150) setTimeout(bellsNear, 1500);
  toll(0.4, 0, true);
  if (first) say('', 'The tide closes over the spires. The bells you rang fall silent, one by one.');
}
// after three defeats, or lost a long way off, while everything is under water: the arches come up again round you, with open water in between
function bellsNear() {
  if (GD.on !== 'drown' || BELLS.down <= 0) return;
  const put = [];
  // (aground? the high water lifts her off, to where there is room)
  const room = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].filter(k => witchRoom(x, z, (k * TAU) / 8) > 60).length;
  BELLS.lift = null;
  if (room(B.x, B.z) < 7)
    for (let t = 0; t < 120 && !BELLS.lift; t++) {
      const w = gdWater(B.x, B.z, 20, 60 + t, -5, 4);
      if (w && room(w.x, w.z) > 6) BELLS.lift = w;
    }
  const at = BELLS.lift || B;
  BELLS.c = { x: at.x, z: at.z };
  if (BELLS.round === 1) markSet(at.x, at.z, 'The bells');
  for (const b of BELLS.list)
    for (let t = 0; t < 80; t++) {
      const a = Math.random() * TAU,
        r = (bellEase() > 2 ? 32 : 65) + 30 * Math.random() + t * 0.4,
        x = at.x + Math.cos(a) * r,
        z = at.z + Math.sin(a) * r;
      if (put.some(q => Math.hypot(q.x - x, q.z - z) < 28) || ![0.3, 0.5, 0.7, 0.85, 1, 1.15].every(u => bellsFree(lerp(at.x, x, u), lerp(at.z, z, u)))) continue;
      b.x = x;
      b.z = z;
      put.push(b);
      break;
    }
}
function bellsLift(dt) {
  const w = BELLS.lift;
  if (!w || BELLS.down <= 0) return;
  const k = 1 - Math.exp(-dt * 1.2);
  B.x += (w.x - B.x) * k;
  B.z += (w.z - B.z) * k;
}
// after three defeats: a current to the bell, and with nobody at the helm she follows it
function bellsDrift(dt, b) {
  if (bellEase() < 3 || !b) return;
  const d = Math.hypot(b.x - B.x, b.z - B.z) || 1;
  pushBoat(((b.x - B.x) / d) * 2.6 * dt, ((b.z - B.z) / d) * 2.6 * dt);
  if (Math.abs(B.lean) > 0.08) return;
  let h = Math.atan2(-(b.x - B.x), -(b.z - B.z));
  const up = wrapA(h - WIND.wf),
    ng = D.sail.nogo + 0.2;
  if (Math.abs(up) < ng) h = WIND.wf + (wrapA(B.h - WIND.wf) < 0 ? -ng : ng);
  B.h += clamp(wrapA(h - B.h), -0.6, 0.6) * dt * 1.6;
}
// nothing else asks for you while a guardian does (a convoy, a wreck, a current, a place on the horizon). The bell in the fog may (play/black-shoal.js)
{
  const _sp = seaPill;
  seaPill = function () {
    if (GD.on === 'witch' || GD.on === 'drown' || GD.on === 'ember' || (GD.on === 'murk' && !/A bell in the fog/.test(arguments[0] || ''))) return;
    return _sp.apply(this, arguments);
  };
}
