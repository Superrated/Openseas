// =====================================================================
//  THE BLACK GALLEON, THE HUNT: a bell rings somewhere in the fog. It stands on the shallows, and the black ship never learned them. So go
//  where it is louder, as with the three lost bells of the Murk, and get it between you and the red eyes.
//    red light    from its eyes a red light lies over the water, right to your boat: there it is, and it sees you. With the bell in between the
//                 light stops at the bell, whose lamp goes gold: there you want to be. A lane of gold on the water shows it (galLane)
//    the hunt     it works its way round to windward (it is fast with the wind behind it). Then the horn, the eyes wide open, and it comes
//                 straight at you, and it is much too fast to run from. Into the shallows, or into you
//    the catch    the lee of the bell is never on the side you come from: whoever just sails up to the bell is still in the light
//    twice        the first time it tears itself loose, and another bell starts. The second time it stays (play/guardians.js: galGround)
//    lost         it runs you down: a knock, a little hull, and it is gone in the fog. Four seconds later the horn, and it comes again, where you are
//    easier       every defeat (LOG.gtry.murk, play/guardians.js: guardEase): wider shallows, more time, and it comes more from beyond the bell.
//                 After three it comes from right behind the bell, wherever you lie, so nobody is ever stuck
//  How robots fare: tests/guards.js. The ship, how you first see it and how it ends: play/guardians.js.
// =====================================================================
const BSH = {
  LEE: [11, 14, 17, 30], // how wide the shallows are to a deep keel, after 0, 1, 2, 3 defeats (metres from the bell)
  TIME: [0, 3, 6, 3], // seconds more before it comes
  AIM: [2.8, 3.4, 4, 4], // seconds between the horn and the charge
  FAST: 21, // how fast it comes
  TURN: 0.5, // how fast it can turn while it comes (radians a second)
  STONES: 10.5, // the stones round the bell keep you out as well
  FAR: 118, // how far off it goes about
  BACK: 4, // seconds from being run down to the horn
  HULL: 3 // what it costs
};
const galEase = () => Math.min(3, guardEase('murk') + Math.floor((GAL.slips || 0) / 2)); // (slipped past it a few times without the bell? that eases it too)
// the shallows: one of the fog bells, stones just awash round it, and the sea breaking on them
function galBellMesh() {
  const g = new THREE.Group(),
    m = taskMesh('murk');
  g.add(m);
  g.userData.bell = m;
  g.userData.glow = m.userData.glow;
  g.userData.stones = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.4 * Math.random(),
      r = 5.6 + 2.4 * Math.random(),
      s = 0.42 + 0.3 * Math.random(),
      q = gdRock(Math.cos(a) * r, Math.sin(a) * r, s);
    q.rotation.y = Math.random() * TAU;
    q.position.y = -0.7 * s;
    g.add(q);
    g.userData.stones.push([q.position.x, q.position.z]);
  }
  const foam = softRing(6.5, 10, { color: 0xeaf0ea, opacity: 0.55, torn: 0.75 });
  foam.position.y = 0.25;
  g.add(foam);
  g.userData.foam = foam;
  return g;
}
// is there open water all the way from here, on this course?
const galClear = (x, z, h, l) => {
  for (let q = 14; q <= l; q += 12) if (groundH(x - Math.sin(h) * q, z - Math.cos(h) * q) > -4.5) return q;
  return l;
};
// a bell starts, across the wind from you, in open water with room to windward for the ship
function galBellPut() {
  const E = galEase(),
    near = E >= 3 ? 48 : 88,
    was = GAL.bell;
  let best = null;
  for (let k = 0; k < 90; k++) {
    const slack = k / 90,
      o = (k % 2 ? -1 : 1) * (1.72 + (Math.random() - 0.5) * (0.5 + 2.2 * slack)),
      h = WIND.wf + o,
      r = near + Math.random() * 22,
      x = B.x - Math.sin(h) * r,
      z = B.z - Math.cos(h) * r;
    if (!bellsFree(x, z) || [0, 1, 2, 3, 4, 5, 6, 7].some(q => groundH(x + Math.cos(q * 0.785) * 26, z + Math.sin(q * 0.785) * 26) > -3.5)) continue;
    if (was && Math.hypot(was.x - x, was.z - z) < 60) continue;
    const room = Math.min(witchRoom(B.x, B.z, h), r) / r,
      d = [0.5, -0.5, 0.2, -0.2, 0.85, -0.85].map(q => [q, galClear(x, z, WIND.wf + q, BSH.FAR + 20) / (BSH.FAR + 20)]).sort((a, b) => b[1] - a[1] || Math.sign(a[0] * o) - Math.sign(b[0] * o))[0], // (the lee well round the other side)
      v = 2 * room + 2 * d[1] - 0.25 * Math.abs(wrapA(h - B.h)) - slack * 0.3 - (ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + 75) ? 0.8 : 0);
    if (!best || v > best.v) best = { x, z, v, dl: d[0] };
    if (k > 24 && best.v > 3.3) break;
  }
  if (!best) {
    const w = gdWater(B.x, B.z, 70, 130, -5, 60) || { x: B.x - Math.sin(B.h) * 90, z: B.z - Math.cos(B.h) * 90 };
    best = { x: w.x, z: w.z, dl: 0.5 };
  }
  if (was) was.done = 1;
  const m = galBellMesh();
  m.position.set(best.x, 0, best.z);
  GAL.g.add(m);
  GAL.bell = { x: best.x, z: best.z, m, ct: 0.6, lit: 0, sw: 0 };
  GAL.bells.push(GAL.bell);
  GAL.dl = best.dl;
}
// it goes about in the fog. How long: as long as a boat needs to get to the bell and round to the lee of it
function galProwl(again) {
  const E = galEase();
  if (!GAL.bell || GAL.bell.done || Math.hypot(GAL.bell.x - B.x, GAL.bell.z - B.z) > 125) galBellPut();
  else if (again) GAL.dl = -GAL.dl;
  const d = Math.hypot(GAL.bell.x - B.x, GAL.bell.z - B.z),
    v = clamp(witchPace(WIND.wf + 1.7), 5, 9.5);
  GAL.ph = 'prowl';
  GAL.t = 0;
  GAL.T = clamp((d + 22) / v + 2.5, 8, 21) + BSH.TIME[E];
  GAL.lee = 0;
}
// does the bell stand between you and those eyes?
function galLee(R) {
  const b = GAL.bell,
    dx = B.x - GAL.x,
    dz = B.z - GAL.z,
    L = Math.hypot(dx, dz) || 1,
    u = ((b.x - GAL.x) * dx + (b.z - GAL.z) * dz) / L;
  if (u < 0 || u > L) return 0;
  return Math.abs((b.x - GAL.x) * dz - (b.z - GAL.z) * dx) / L < (R || BSH.LEE[galEase()]) - 1 ? u : 0;
}
// the red light over the water
function galLight(dt) {
  let m = GAL.light;
  if (!m) {
    const n = 44,
      c = document.createElement('canvas');
    c.width = 64;
    c.height = 4;
    const x = c.getContext('2d'),
      g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.32, 'rgba(255,255,255,.5)');
    g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(0.68, 'rgba(255,255,255,.5)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 4);
    m = GAL.light = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 2, n), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0xff2a14, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.material.userData.noPoly = m.userData.noPoly = true;
    m.frustumCulled = false;
    m.renderOrder = 2;
  }
  if (m.parent !== GAL.g) GAL.g.add(m);
  const on = GAL.ph === 'aim' || GAL.ph === 'come' ? 0.85 + 0.15 * Math.sin(time * 14) : GAL.ph === 'prowl' ? 0.3 + 0.35 * clamp(GAL.t / GAL.T, 0, 1) : 0;
  GAL.lk = (GAL.lk || 0) + (on - (GAL.lk || 0)) * Math.min(1, dt * 4);
  m.material.opacity = GAL.lk * 0.8;
  m.visible = GAL.lk > 0.02;
  if (!m.visible) return;
  const dx = B.x - GAL.x,
    dz = B.z - GAL.z,
    L = Math.hypot(dx, dz) || 1,
    ux = dx / L,
    uz = dz / L,
    stop = galLee(),
    end = stop ? stop - 4 : L + 5,
    from = 11,
    p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const c = (i % 3) - 1,
      u = Math.floor(i / 3) / 44,
      q = from + (Math.max(end, from + 1) - from) * u,
      w = (1.4 + 3 * u) * c,
      x = GAL.x + ux * q - uz * w,
      z = GAL.z + uz * q + ux * w;
    p.setXYZ(i, x, seaY(x, z) + 0.35, z);
  }
  p.needsUpdate = true;
}
// where you want to be: beyond the bell, as its red eyes see it, the lamp of the bell lies on the water. A lane of gold, as wide as the shallows are,
// that swings round with the ship. So the two lights together say it: out of the red, into the gold
function galLane(dt) {
  let m = GAL.lane;
  const n = 14;
  if (!m) {
    const g = new THREE.PlaneGeometry(1, 1, 4, n),
      c = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < c.length / 3; i++) {
      const u = Math.floor(i / 5) / n,
        k = [0, 0.75, 1, 0.75, 0][i % 5] * smooth(0, 0.12, u) * (1 - u) * (1 - 0.3 * u);
      c.set([0.95 * k, 0.56 * k, 0.1 * k], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    m = GAL.lane = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending }));
    m.material.userData.noPoly = m.userData.noPoly = true;
    m.frustumCulled = false;
    m.renderOrder = 2;
  }
  if (m.parent !== GAL.g) GAL.g.add(m);
  const b = GAL.bell,
    hunt = GAL.ph === 'prowl' || GAL.ph === 'aim' || GAL.ph === 'come',
    on = !b || b.done || !hunt ? 0 : GAL.ph === 'prowl' ? 0.45 + 0.35 * clamp(GAL.t / GAL.T, 0, 1) : 0.85;
  GAL.nk = (GAL.nk || 0) + (on * (1 + 0.12 * Math.sin(time * 3)) - (GAL.nk || 0)) * Math.min(1, dt * 2);
  m.material.opacity = GAL.nk;
  m.visible = GAL.nk > 0.02 && !!b;
  if (!m.visible) return;
  const dx = b.x - GAL.x,
    dz = b.z - GAL.z,
    D = Math.hypot(dx, dz) || 1,
    ux = dx / D,
    uz = dz / D,
    p = m.geometry.attributes.position,
    W = BSH.LEE[galEase()] - 1;
  for (let i = 0; i < p.count; i++) {
    const q = 5 + 46 * (Math.floor(i / 5) / n),
      w = W * (1 + q / D) * ((i % 5) - 2) * 0.55,
      x = b.x + ux * q - uz * w,
      z = b.z + uz * q + ux * w;
    p.setXYZ(i, x, seaY(x, z) + 0.32, z);
  }
  p.needsUpdate = true;
}
// the bells: they swing, ring and shine; the stones keep you off
function galBells(dt) {
  _hornT = 6; // (the sea's own horn keeps quiet: one voice to follow)
  const lee = GAL.ph === 'prowl' || GAL.ph === 'aim' || GAL.ph === 'come' ? galLee() : 0;
  for (const b of GAL.bells) {
    const g = b.m.userData,
      d = Math.hypot(b.x - B.x, b.z - B.z) || 1,
      now = b === GAL.bell && !b.done;
    b.sw *= Math.exp(-dt * 0.8);
    g.bell.position.y = seaY(b.x, b.z) * 0.6;
    g.bell.rotation.z = (0.08 + 0.2 * b.sw) * Math.sin(time * 3.1);
    g.foam.position.y = seaY(b.x, b.z) * 0.5 + 0.3;
    g.foam.material.opacity = 0.42 + 0.16 * Math.sin(time * 1.3 + b.x);
    if (d < 170 && Math.random() < dt * 4) {
      const q = g.stones[(Math.random() * g.stones.length) | 0];
      splash(b.x + q[0], b.z + q[1], 0.4);
    }
    b.lit += ((now && lee ? 1 : b.done ? 0.35 : 0) - b.lit) * Math.min(1, dt * 5);
    g.glow.material.fog = false;
    g.glow.material.color.set(0xffb65a).lerp(_galGold, b.lit);
    g.glow.material.opacity = Math.min(0.8, 0.45 + 0.4 * b.sw + 0.25 * b.lit); // (more than this and it is a white disc against the pale sky)
    g.glow.scale.setScalar(7 + 3 * b.sw + 3.5 * b.lit);
    if (d < BSH.STONES) {
      const k = BSH.STONES - d;
      pushBoat(((B.x - b.x) / d) * k, ((B.z - b.z) / d) * k);
      if (!(b.hit > time) && B.speed > 2) {
        b.hit = time + 3;
        bump();
      }
    }
    if (!now) continue;
    if (lee && !GAL.lee) {
      ping(1046);
      buzz(18);
    }
    if ((b.ct -= dt) < 0) {
      b.ct = lee ? 1.6 : 3.2;
      b.sw = 1;
      toll(0.1 + 0.2 * smooth(160, 20, d), gdPan(b.x, b.z));
      const rel = wrapA(Math.atan2(b.x - B.x, b.z - B.z) - (Math.atan2(camera.position.x - B.x, camera.position.z - B.z) + Math.PI)),
        side = -Math.sin(rel);
      b.say = [d < 45 ? 'very close' : d < 90 ? 'close' : 'clear', Math.cos(rel) < -0.35 ? 'behind you' : Math.abs(side) < 0.3 ? 'ahead' : side < 0 ? 'to the left' : 'to the right'];
    }
    if (b.say && !lee && GAL.ph !== 'over') seaPill('&#128276; <b>A bell in the fog</b> · ' + b.say[0] + ' · ' + b.say[1]);
  }
  GAL.lee = lee;
}
const _galGold = new THREE.Color(1, 0.62, 0.14);
// ---------- the hunt ----------
function galHunt(dt) {
  const E = galEase(),
    b = GAL.bell,
    dx = B.x - GAL.x,
    dz = B.z - GAL.z,
    d = Math.hypot(dx, dz) || 1,
    toB = Math.atan2(-dx, -dz);
  GAL.t += dt;
  let turn = 0.9,
    want = GAL.h,
    v = 0;
  if (GAL.ph === 'prowl') {
    // to windward of you; and the more often you have lost, the more to beyond the bell
    const bb = Math.atan2(-(b.x - B.x), -(b.z - B.z)),
      bd = Math.hypot(b.x - B.x, b.z - B.z),
      up = WIND.wf + GAL.dl,
      a = E >= 3 ? bb : up + (E === 2 ? 0.5 : 0) * wrapA(bb - up);
    let r = E >= 3 ? bd + 70 : BSH.FAR;
    const free = galClear(B.x, B.z, a, r);
    if (free < r) r = Math.max(70, free - 14);
    const now = Math.atan2(-(GAL.x - B.x), -(GAL.z - B.z)), // (round you, not through you)
      s = now + clamp(wrapA(a - now), -0.45, 0.45),
      px = B.x - Math.sin(s) * r,
      pz = B.z - Math.cos(s) * r,
      pd = Math.hypot(px - GAL.x, pz - GAL.z),
      there = Math.abs(wrapA(a - now)) < 0.14 && Math.abs(d - r) < 26;
    want = pd > 9 ? Math.atan2(-(px - GAL.x), -(pz - GAL.z)) : toB;
    v = clamp(pd * 0.8, 1, 20);
    turn = 1.6;
    // (there, and you lie in the light with your time up; or you have your place in the lee: then it comes at once)
    if (there && GAL.t > 4 && (GAL.t > GAL.T || (GAL.leeT = GAL.lee ? (GAL.leeT || 0) + dt : 0) > 0.8)) {
      GAL.ph = 'aim';
      GAL.t = 0;
      GAL.leeT = 0;
      foghorn(gdPan(GAL.x, GAL.z), 0.6);
      cineSfx('riser', 0.3);
      buzz([40, 60, 40]);
    } else if (GAL.t > GAL.T + 14) GAL.dl = -GAL.dl * 0.6 + 0.1, (GAL.t = GAL.T); // (cannot get there: land)
  } else if (GAL.ph === 'aim') {
    want = toB;
    v = 1.5;
    turn = 1.5;
    if (GAL.t > BSH.AIM[E]) {
      GAL.ph = 'come';
      GAL.t = 0;
      GAL.h = toB;
      GAL.near = 1e9;
      thud(1);
      SHAKE = 0.5;
      cineSfx('groan', 0.4);
    }
  } else if (GAL.ph === 'come') {
    v = BSH.FAST;
    turn = d > 26 ? BSH.TURN : 0.1;
    want = toB;
    GAL.near = Math.min(GAL.near, d);
    if (GAL.t > 3 && d > GAL.near + 16) {
      GAL.ph = 'past';
      GAL.t = 0;
      GAL.slips = (GAL.slips || 0) + 1;
    }
  } else {
    // past you, and away into the fog
    v = 15;
    turn = 0.15;
    want = WIND.wf + Math.PI;
    if (GAL.t > BSH.BACK && !(GAL.back > 0)) {
      foghorn(gdPan(GAL.x, GAL.z), 0.35);
      galProwl(true);
    }
  }
  GAL.h += clamp(wrapA(want - GAL.h), -turn * dt, turn * dt);
  GAL.v += (v - GAL.v) * Math.min(1, dt * (GAL.ph === 'come' ? 1.1 : 1.6));
  GAL.x -= Math.sin(GAL.h) * GAL.v * dt;
  GAL.z -= Math.cos(GAL.h) * GAL.v * dt;
  const wide = GAL.ph === 'aim' || GAL.ph === 'come';
  GAL.m.position.set(GAL.x, seaY(GAL.x, GAL.z) - 0.4, GAL.z);
  GAL.m.rotation.set(0.04 * Math.sin(time * 0.9), GAL.h, -0.05 * Math.sign(wrapA(GAL.h - WIND.wf)));
  GAL.m.userData.glow.forEach((q, i) => q.scale.setScalar((wide ? 6.5 : 3.2) * (0.85 + 0.15 * Math.sin(time * 9 + i * 2))));
  gdHud('The Black Galleon', GAL.ph === 'prowl' ? 0.9 * clamp(GAL.t / GAL.T, 0, 1) : wide ? 1 : 0, wide ? '#ff4a2a' : '#a8503f');
  if (GAL.ph !== 'come') return;
  const fx = GAL.x - Math.sin(GAL.h) * 9,
    fz = GAL.z - Math.cos(GAL.h) * 9;
  // on to the shallows round the bell, or any others: it never learned them
  if (Math.hypot(fx - b.x, fz - b.z) < BSH.LEE[E] || (GAL.t > 1 && groundH(fx, fz) > -3)) return galStrand();
  if (d < 9.5 || Math.hypot(B.x - fx, B.z - fz) < 6.5) galLost();
}
// it runs you down
function galLost() {
  const first = !LOG.gtry.murk;
  guardLoss('murk');
  GAL.slips = 0;
  GAL.ph = 'past';
  GAL.t = 0;
  GAL.back = BSH.BACK - 0.1;
  if (LOG.hull > 35) hullWear(BSH.HULL, 'ram');
  thud(1);
  SHAKE = 1.1;
  cineSfx('groan', 0.6);
  buzz([120, 40, 160]);
  // (shouldered aside, to whichever side of its bow she was)
  const s = Math.sin(wrapA(Math.atan2(-(B.x - GAL.x), -(B.z - GAL.z)) - GAL.h)) >= 0 ? 1 : -1;
  GAL.kick = { x: -Math.cos(GAL.h) * s, z: Math.sin(GAL.h) * s, t: 1.1 };
  DREAD.tiltK = 0.3 * s;
  B.speed *= 0.4;
  for (let k = 0; k < 4; k++) splash(B.x + (Math.random() - 0.5) * 6, B.z + (Math.random() - 0.5) * 6, 0.8);
  if (first) say('', lineFrom('murk.ram') || '');
}
// on the shallows. Once it tears itself loose; the second time it stays
function galStrand() {
  GAL.slips = 0;
  GAL.v = 0;
  thud(1);
  SHAKE = 0.8;
  cineSfx('groan', 0.6);
  for (let k = 0; k < 6; k++) splash(GAL.x - Math.sin(GAL.h) * 9 + (Math.random() - 0.5) * 9, GAL.z - Math.cos(GAL.h) * 9 + (Math.random() - 0.5) * 9, 1);
  GAL.bell.sw = 1.4;
  GAL.bell.done = 1;
  toll(0.4, gdPan(GAL.bell.x, GAL.bell.z));
  buzz([20, 60, 30, 60, 60]);
  if (!GAL.stage) {
    GAL.stage = 1;
    GAL.stuck = 3.6;
    GAL.ph = 'over';
    ping(880);
    say('', 'It runs onto the shallows with a groan you feel in your teeth. But the black sails keep pulling.');
    return;
  }
  GAL.ph = 'over';
  GAL.aground = 0.01;
  guardShine();
  say('', 'A long grinding groan in the fog. The black ship has run onto the shallows.');
}
// you have your place in the lee: then you want to see it come, and strand. (a thumb wins, and in the light of its eyes the camera stays where it was)
function galWatch(dt) {
  const see = GAL.stuck > 0 || (GAL.aground && GAL.aground < 5) || (GAL.lee && (GAL.ph === 'aim' || GAL.ph === 'come'));
  if (!see || CUT.on || SET.still || SET.camSmart === false || cam.idle < 1.2 || look.id !== null) return (GAL.yo = null);
  if (GAL.yo === null || GAL.yo === undefined) GAL.yo = cam.yo;
  GAL.yo += wrapA(Math.atan2(-(GAL.x - B.x), -(GAL.z - B.z)) - B.h - GAL.yo) * Math.min(1, dt * 2.8);
  cam.yo = GAL.yo = wrapA(GAL.yo);
}
// a steady wind for it, across the way to the bell (as the regatta has)
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if (GD.on !== 'murk' || GAL.aground) return;
    if (GAL.wf === undefined) GAL.wf = WIND.wf;
    WIND.wf = GAL.wf;
    WIND.ws = clamp(WIND.ws, 0.62, 0.8);
  };
}
