// =====================================================================
//  THE LANTERN WITCH, THE LAST PART: her own flame wants to play. After three right wisps it hops out of her lantern and is off over the water,
//  as the stolen flames were (play/flame-chase.js): it leaves rings of light, each ring carries you along, and each sings the next note of Pip's
//  tune. But this one does not wait for you, and her lantern burns down behind it: every ring lights it a little. That is the whole of it:
//  keep up, from ring to ring. Eight rings are the first line of the tune; then the flame sits down, rides on your bow for a moment and goes home.
//    the way      with the wind on the quarter, swinging from side to side; the fourth ring lies between two rocks that come up as it leaps;
//                 after the fourth it goes once right over your mast and waits there while you come about
//    lost         her lantern goes dark, someone sighs, the flame is home again. Three seconds later it is off again, right ahead of you
//    easier       every defeat (LOG.gtry.witch, play/guardians.js: guardEase) makes it slower, its swings smaller, its rings bigger and longer
//                 lit. After three it comes to you, so nobody is ever stuck
//  What it asks in numbers: WFL, below; how robots fare: tests/guards.js.
//  The rest of her (the two wisps, the raft, the words) is in play/guardians.js.
// =====================================================================
const WFL = {
  NEED: 8, // rings: the first line of the tune
  PACE: 1, // how fast the flame goes, against what a well-sailed boat does on that course (1 = just as fast)
  EASE: 0.14, // off the pace for every defeat
  BURN: 6.8, // seconds a full lantern lasts without a ring
  RING: 0.32, // what a ring puts back in it
  LIFE: 8, // seconds a ring stays lit
  REACH: 5.4, // how near counts (the flames of the task: 5.6)
  TURN: 0.8, // how far to either side the slalom goes (radians)
  GATES: [3] // after so many rings the next one lies between two rocks
};
const witchEase = () => guardEase('witch');
// what a boat like yours does on this course when she is sailed well
function witchPace(h) {
  const a = Math.abs(wrapA(h - WIND.wf)),
    ship = shipNow().speed * (sailNow().speed || 1);
  return D.sail.speed * clamp(WIND.ws, 0.55, 1) * Math.max(0.45, polar(a, D.sail.nogo)) * ship;
}
// out of the lantern
function witchFlameOut() {
  const m = flameModel(),
    A = new THREE.Vector3();
  if (FLM.home) flameHome(true);
  WITCH.fig.userData.lamp.getWorldPosition(A);
  WITCH.g.add(m);
  m.visible = true;
  WITCH.rings = WITCH.rings || [];
  for (const r of WITCH.rings) r.on = false;
  WITCH.L = 1;
  WITCH.out = 0;
  const F = (WITCH.fl = { m, x: A.x, z: A.z, y0: A.y, h: B.h, n: 0, got: 0, u: 0, sit: 0, side: Math.random() < 0.5 ? -1 : 1, over: 0, hold: 0, grace: 8, tired: false, t: 0, gate: null });
  F.side0 = F.side;
  witchLeap(F, true);
  WITCH.lit = false;
  hum(81, gdPan(A.x, A.z), 0.09, 0.6);
}
// how far there is open water on this course, clear of rocks and stacks (at most 200 m)
function witchRoom(x, z, h) {
  for (let q = 15; q <= 200; q += 15) if (!gflFree(x - Math.sin(h) * q, z - Math.cos(h) * q) || gateDepth(x - Math.sin(h) * q, z - Math.cos(h) * q) > -120) return q;
  return 200;
}
// the best course for the chase from here: with the wind on the quarter, the most room, and not too far round
function witchCourse(x, z, h0) {
  let top = -1e9,
    best = h0;
  for (const o of [-2.35, -2.1, -1.85, 1.85, 2.1, 2.35]) {
    const h = WIND.wf + o,
      v = Math.min(witchRoom(x, z, h), witchRoom(x, z, h + 0.35), witchRoom(x, z, h - 0.35)) - 45 * Math.abs(wrapA(h - h0));
    if (v > top) (top = v), (best = h);
  }
  return best;
}
function witchLeap(F, first, round) {
  const E = witchEase(),
    d = Math.hypot(F.x - B.x, F.z - B.z);
  F.x0 = F.x;
  F.z0 = F.z;
  F.u = 0;
  F.n++;
  F.T = 1.55;
  F.H = 3.6;
  let want,
    l,
    fx = F.x,
    fz = F.z;
  if (first || round || E >= 3) {
    // down on the water ahead of your bow
    F.T = first ? 1.7 : 1.3;
    if (round) F.hold = F.n;
    F.H = first ? 9 : 4;
    // the way the chase goes: with the wind on the quarter, so that every leap of the slalom is one a sail can follow
    if (first) F.base = witchCourse(B.x, B.z, B.h);
    want = round ? B.h + (B.hv || 0) * 0.6 : E >= 3 ? B.h : B.h + clamp(wrapA(F.base - B.h), -0.7, 0.7);
    l = round ? 2 + B.speed * 1.25 : first ? 20 + 1.9 * B.speed : Math.max(5, B.speed * 2.6);
    fx = B.x;
    fz = B.z;
  } else {
    // once, half way: right over your mast, and off the other way (you know that one)
    const back = 2 * WIND.wf - F.base; // (the same angle to the wind, on the other side)
    if (F.got >= 4 && !F.over && E < 2 && d < 50 && d > 9 && witchRoom(B.x, B.z, back) > 180) {
      F.over = 1;
      F.hold = F.n;
      F.T = 2;
      F.H = 12;
      F.base = back;
      want = F.base;
      fx = B.x - Math.sin(B.h) * Math.min(11, B.speed) * 2;
      fz = B.z - Math.cos(B.h) * Math.min(11, B.speed) * 2;
      l = 32;
      F.grace = 12; // (it waits for you to come about: her lantern only burns on when you have the next ring)
      F.wait = 1.2;
    } else {
      // it swings from side to side: ahead, left, ahead, right. (never slower than you: it plays just ahead of a fast boat too)
      const v = clamp(Math.max(witchPace(F.base) * Math.max(0.4, WFL.PACE - WFL.EASE * E), (B.speed || 0) * (0.95 - 0.1 * E)), 4, 12);
      if (witchRoom(F.x, F.z, F.base) < 80) F.base = witchCourse(F.x, F.z, F.base); // (land ahead)
      F.sw = (F.sw || 0) + 1;
      want = F.base + F.side * [0, 1, 0, -1][F.sw % 4] * Math.max(0.2, WFL.TURN - 0.17 * E);
      l = v * (F.T + 0.25) * (d < 20 ? 1.3 : d < 28 ? 1.1 : d > 70 ? 0.5 : d > 48 ? 0.75 : 1);
    }
  }
  for (const o of [0, 0.6, -0.6, 1.2, -1.2, 2, -2, 3.1]) {
    const h = want + o,
      x = fx - Math.sin(h) * l,
      z = fz - Math.cos(h) * l;
    if (witchRoom(fx, fz, h) > l && groundH(x, z) < -3 && groundH(x - Math.sin(h) * 14, z - Math.cos(h) * 14) < -2 && gateDepth(x, z) < -120) {
      F.h = h;
      F.x1 = x;
      F.z1 = z;
      return witchGate(F, h);
    }
  }
  F.x1 = fx;
  F.z1 = fz;
}
// some rings lie between two rocks: her light is the way through. The rocks come up as it leaps
function witchGate(F, h) {
  if (!WFL.GATES.includes(F.got) || F.gate === F.got || witchEase() >= 3 || F.H > 4) return;
  F.gate = F.got;
  for (const s of [-1, 1]) {
    const q = 10.5 + witchEase(),
      x = F.x1 + Math.cos(h) * s * q,
      z = F.z1 - Math.sin(h) * s * q;
    if (Math.hypot(x - B.x, z - B.z) < 12) continue;
    const r = gdRock(x, z, 1 + 0.25 * Math.random());
    r.userData.up = 0;
    r.userData.soft = 1;
    WITCH.g.add(r);
    WITCH.rocks.push(r);
    splash(x, z, 0.5);
  }
}
function witchRing(x, z) {
  let r = WITCH.rings.find(q => !q.on);
  if (!r) {
    r = { m: new THREE.Mesh(softRing(1.6, 3.4, {}).geometry, softMat(1.6, 3.4, { color: 0x7dffc4, opacity: 0, torn: 0.25 })) };
    r.m.renderOrder = 3;
    WITCH.rings.push(r);
  }
  WITCH.g.add(r.m);
  Object.assign(r, { x, z, t: 0, on: true, took: 0, n: WITCH.fl.n, big: WITCH.fl.hold === WITCH.fl.n ? 1.5 : 1 });
}
function witchRings(dt) {
  const F = WITCH.fl,
    E = witchEase(),
    life = WFL.LIFE + 2 * E,
    reach0 = WFL.REACH + 1.3 * E;
  FLM.k = Math.max(0, FLM.k - dt / 2.8);
  for (const r of WITCH.rings || []) {
    const reach = reach0 * r.big; // (the ring it waits in is a wide one)
    if (!r.on) {
      r.m.visible = false;
      continue;
    }
    r.t += dt;
    if (r.took) r.took += dt;
    if (r.t > life || r.took > 0.7) {
      r.on = r.m.visible = false;
      continue;
    }
    r.m.visible = true;
    r.m.position.set(r.x, seaY(r.x, r.z) + 0.22, r.z);
    r.m.scale.setScalar((reach / WFL.REACH) * (r.took ? 1.25 + 1.6 * r.took : Math.min(1.25, 0.5 + r.t * 1.6) + 0.06 * Math.sin(time * 3 + r.x)));
    // (it gutters before it goes out)
    const go = smooth(life - 2.6, life, r.t);
    r.m.material.opacity = (r.took ? 1 - r.took / 0.7 : Math.min(1, r.t * 5) * (1 - go) * (go > 0 ? 0.75 + 0.25 * Math.sin(time * 22) : 1)) * 0.95;
    if (!r.took && F && !F.tired && Math.hypot(r.x - B.x, r.z - B.z) < reach) {
      r.took = 0.01;
      // the next note of the tune
      const N = PIP_TUNE[F.got % PIP_TUNE.length];
      hum(N[0] + 12, 0, 0.12, 0.7);
      hum(N[0] + 24, 0, 0.03, 0.5);
      F.got++;
      if (!F.hold || r.n >= F.hold) F.grace = F.hold = 0; // (hold: the leap whose ring it waits for)
      WITCH.L = Math.min(1, WITCH.L + WFL.RING);
      // (it takes you along; not faster than you can still turn)
      FLM.k = clamp((13 - B.speed) / 3, 0, 1);
      B.speed += 0.9 * FLM.k;
      buzz(14);
      for (const s of [-1, 1]) splash(B.x + s * 1.6 * Math.cos(B.h), B.z - s * 1.6 * Math.sin(B.h), 0.12);
    }
  }
}
function witchFlameTick(dt) {
  witchRings(dt);
  const F = WITCH.fl,
    m = F.m,
    E = witchEase();
  F.t += dt;
  // home, and her lantern full: the end
  if (F.home) return witchFlameHome(F, dt);
  const d0 = Math.hypot(F.x - B.x, F.z - B.z);
  // the lantern burns down while the flame is out (not on its first leap, and not when it has sat down)
  if (F.grace > 0) F.grace -= dt;
  else if (!F.tired && F.n > 1) WITCH.L -= (dt / WFL.BURN) * (E >= 3 ? 0.25 : 1 - 0.16 * E);
  if (WITCH.L <= 0) return witchLost('flame');
  let y = 0,
    sq = 1;
  if (F.u < 1) {
    F.u = Math.min(1, F.u + dt / F.T);
    const u = F.u;
    F.x = lerp(F.x0, F.x1, u);
    F.z = lerp(F.z0, F.z1, u);
    y = 4 * u * (1 - u) * F.H + F.y0 * (1 - u);
    sq = 1 + 0.35 * Math.abs(1 - 2 * u);
    if (u >= 1) {
      F.y0 = 0;
      F.sit = 0.25 + (F.wait || 0);
      F.wait = 0;
      splash(F.x, F.z, 0.25);
      if (F.got >= WFL.NEED) {
        F.tired = true;
        F.tt = 0;
      } else witchRing(F.x, F.z);
    }
  } else {
    sq = 0.8 + 0.1 * Math.sin(time * 9);
    if (F.tired) F.tt += dt;
    else if ((F.sit -= dt) < 0) {
      // (after the leap over your mast it sits there while you come about; and if you can't get round to it, it comes round to you)
      if (F.hold !== F.n || F.grace <= 0) witchLeap(F);
      else if (F.sit < -2.5) witchLeap(F, false, true);
    }
  }
  m.position.set(F.x, seaY(F.x, F.z) + 0.15 + y, F.z);
  m.scale.set(1.6 / Math.sqrt(sq), 1.6 * sq * (1 + 0.05 * Math.sin(F.t * 13)), 1.6 / Math.sqrt(sq));
  m.rotation.set(0, Math.atan2(-(B.x - F.x), -(B.z - F.z)), 0); // (it never takes its eyes off you)
  m.eyes.visible = Math.sin(time * 0.9) < 0.97;
  // the flame is as bright as her lantern is full
  FLM.gl.scale.setScalar(3 + 3.6 * WITCH.L + 0.5 * Math.sin(F.t * 11));
  FLM.gl.material.opacity = 0.35 + 0.5 * WITCH.L;
  // sat down: sail up to it; leave it sitting and it comes to you
  if (F.tired && (d0 < 9 || F.tt > 4)) {
    splash(F.x, F.z, 0.3);
    F.home = 0.001;
    F.a = new THREE.Vector3(F.x, seaY(F.x, F.z) + 0.3, F.z);
    WITCH.L = 1;
    hum(88, 0, 0.09, 0.8);
    guardShine();
  }
}
// on to your bow, a moment there, and back into her lantern in one long arc
function witchFlameHome(F, dt) {
  const m = F.m,
    bow = witchFlameHome.v || (witchFlameHome.v = new THREE.Vector3()),
    lamp = witchFlameHome.w || (witchFlameHome.w = new THREE.Vector3());
  F.home += dt;
  boat.localToWorld(bow.set(0, 1.42 + 0.05 * Math.abs(Math.sin(time * 5)), -2.9));
  if (F.home < 2.6) {
    const e = smooth(0, 0.6, F.home);
    m.position.lerpVectors(F.a, bow, e);
    m.position.y += 5 * e * (1 - e);
    m.scale.setScalar(lerp(1.5, 0.7, e));
    m.rotation.set(0, B.h + Math.PI * smooth(1, 1.5, F.home), 0); // (first it looks ahead, then round at the captain)
    F.b = F.b || new THREE.Vector3();
    F.b.copy(m.position);
    return;
  }
  const u = Math.min(1, (F.home - 2.6) / 1.7),
    e = u * u * (3 - 2 * u);
  WITCH.fig.userData.lamp.getWorldPosition(lamp);
  m.position.lerpVectors(F.b, lamp, e);
  m.position.y += 12 * e * (1 - e) * 2;
  m.scale.setScalar(0.7 + 0.8 * Math.sin(u * Math.PI));
  if (u >= 1) {
    WITCH.g.remove(m);
    WITCH.fl = null;
    WITCH.lit = true;
    ping(1046);
    witchWin();
  }
}
// a fair wind for it, from one side (as the regatta has)
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    const F = GD.on === 'witch' && WITCH.fl;
    if (!F) return;
    if (F.wf === undefined) F.wf = WIND.wf;
    WIND.wf = F.wf;
    WIND.ws = clamp(WIND.ws, 0.62, 0.8);
  };
}
