// =====================================================================
//  THE ROPE, and the place to play with it (docs/PLAY-PLAN.md, step 1): three posts, a barrel, a raft and a bell, in open water.
//  Nothing to solve and nothing to win. It is there to find out whether the rope is fun by itself.
//    throw it       the round button, only there when something is in reach, or a tap on the thing itself. No aiming: it takes the nearest sensible thing
//    let go         tap again. Or keep your thumb on the button, and lift it when you want to go: the same gesture as in the night
//    a post         her speed becomes a swing round it: he hauls in, she goes faster and faster, and leaves the way her bow points when you let go
//    barrel, raft   she tows it. It keeps its own way when you let go: the barrel skips over the water, the raft glides on
//    the bell       rings for whatever hits it
//  She always comes free by herself: after RPE.turns times round, when nothing moves any more, when she is far off, when something else begins.
//  How it feels: the numbers in RPE, just below. One thing on the rope at a time.
//    rpePull(dt)    just before sailUpdate: the rope steers her and gives her speed      rpeTick(dt)  after it: the things, the rope you see, the button
//    rpeCam(...)    asked by core/main-loop.js: during a swing the camera hangs back and turns slowly, so you see where her bow points
//  Aboard once he has been in his first harbour (rpeHas; the coil: boat/her-things.js). On the chart: "Three posts".  Test: tests/rope.js
// =====================================================================
saveDefaults({ rope: { n: 0, best: 0, bell: 0 } }); // (good swings, the most speed out of one (m/s), times the bell was hit with something thrown)
const RPE = {
  at: [830, 560], // (the middle of it: south-east of Zoutmond, east of Lantaarnduin)
  near: 460, // (metres: closer than this it is there)
  post: 30, // (how far he throws: to a post)
  tow: 19, // (to something that floats)
  // the swing
  min: 5.2, // (metres: how close to the post he hauls her)
  tight: 4.3, // (thrown from close by he keeps the rope short: a hook turn. From far off it is a wide, fast swing)
  haul: 9, // (m/s: how fast)
  acc: 2.6, // (m/s2: what the hauling gives her)
  top: [10.5, 1.6, 15.5], // (how fast she can get: at least this, or so many times what she came with, and never more than that)
  whirl: 2.75, // (rad/s: no faster round than this, so on a short rope she goes less fast)
  turns: 2, // (times round: then the loop slips off)
  spin: 4, // (rad/s: how fast the rope can pull her bow round)
  // letting go
  out: 1.1, // (times the speed of the swing)
  fly: 2.3, // (seconds that she keeps it, whatever the wind says)
  // towing
  len: 6.8, // (metres of rope to what she tows)
  throw: 1.8, // (how much faster than she a barrel leaves)
  long: 60, // (seconds: then it slips)
  // now
  on: null, back: null, go: null, cd: 0, calm: 9, L: [], g: null, pick: null, pickT: 0, heel: 0, press: 0, hinted: 0, quiet: 0, cam: { k: 0, yaw: 0, v: 0, tow: 0, wait: 0 }
};
const rpeHas = () => LOG.course !== 0 && Object.keys(LOG.visited || {}).length > 0;
// nothing with words in it opens while she hangs on the rope, or in the breath after it (storyMoment, sea/director.js; storyPage)
const rpeBusy = () => !!(RPE.on || RPE.go || RPE.calm < 1.5);
const rpeOff = () => !!(grunOff() || TOY.on || SPG.on || RACE.state === 'on' || RACE.state === 'count' || DOCK.out || SPY.on || B.knock > 0);
// ---------- the place ----------
function rpeMake() {
  const G = (RPE.g = new THREE.Group()),
    [X, Z] = RPE.at;
  scene.add(G);
  const add = (k, x, z, m, o) => {
    const T = Object.assign({ k, x: X + x, z: Z + z, hx: X + x, hz: Z + z, vx: 0, vz: 0, y: 0, vy: 0, h: 0, r: 1, m, idle: 99, kick: 0, ph: x * 0.37 + z }, o);
    m.rotation.order = 'YXZ';
    G.add(m);
    RPE.L.push(T);
    return T;
  };
  // three mooring posts, each with a cap of its own
  [[0, -28, '#c9452f', 0.4], [25, 15, '#e6b23c', 2.3], [-25, 15, '#f0e8d6', 4.1]].forEach(([x, z, c, ry]) => {
    const m = new THREE.Mesh(bakedDye('mark mooring', ['#ffffff', '#ffffff', c]), BLIGHT.mat());
    m.castShadow = true;
    m.scale.setScalar(1.9);
    feetOn(m, [[0, 0]], 1.05);
    add('post', x, z, m, { r: 1.7, ry, top: 2.15, ring: 1.12, reach: RPE.post });
  });
  add('barrel', -20, -34, bakedMesh('barrel'), { r: 0.9, mass: 0.08, drag: 0.34, reach: RPE.tow, tie: 0.62, ring: 0.16, tall: 2 });
  {
    // somebody's chair. A gull has it now
    const m = bakedMesh('moverraft'),
      b = LILM.perch('gull');
    b.position.set(-0.05, 1.77, 0.67); // (on the back of the chair)
    b.rotation.y = 2.6;
    b.scale.setScalar(1.15);
    m.add(b);
    m.scale.setScalar(1.45);
    add('raft', 40, -22, m, { r: 2.3, mass: 0.42, drag: 0.42, reach: RPE.tow + 2, tie: 0.55, ring: 0.3, fore: 2.0, tall: 1.6, gull: b, lk: 0, lt: 0 });
  }
  add('bell', 0, 58, bakedMesh('bell buoy'), { r: 1.5, tall: 3 });
  const T = (RPE.glow = gdGlow(0xffd98a, 5));
  T.visible = false;
  G.add(T);
}
// ---------- the rope you see: laid rope, round, hanging or taut, with a loop at the far end ----------
const RPM = { N: 24, R: 12, S: 5, m: null, p: [] };
{
  const n = RPM.N + RPM.R + 1,
    s = RPM.S,
    g = new THREE.BufferGeometry(),
    I = [],
    C = new Float32Array(n * s * 3),
    a = new THREE.Color('#e3cfa0'),
    b = new THREE.Color('#a98650');
  for (let i = 0; i < n - 1; i++)
    for (let k = 0; k < s; k++) {
      const q = i * s + k,
        w = i * s + ((k + 1) % s);
      I.push(q, w, q + s, w, w + s, q + s);
    }
  // (the strands run round it: one dark one in three)
  for (let i = 0; i < n; i++) for (let k = 0; k < s; k++) ((i * 2 + k) % s < 2 ? b : a).toArray(C, (i * s + k) * 3);
  g.setIndex(I);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * s * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * s * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  RPM.m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  RPM.m.userData.noPoly = true;
  RPM.m.frustumCulled = false;
  RPM.m.visible = false;
  scene.add(RPM.m);
  for (let i = 0; i < n; i++) RPM.p.push([0, 0, 0]);
}
const _rv = new THREE.Vector3();
// from a to b: [x, y, z]; sag: metres it hangs in the middle; loop: how wide the loop at b is, 0..1 how far it is closed round it
function rpeDraw(a, b, sag, loop) {
  const { N, R, S, p } = RPM,
    dx = b[0] - a[0],
    dz = b[2] - a[2],
    l = Math.hypot(dx, dz) || 1,
    ux = dx / l,
    uz = dz / l,
    w = RPE.on ? RPE.on.vib || 0 : 0,
    e = [b[0] - ux * loop, b[1], b[2] - uz * loop];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      q = p[i],
      y = a[1] + (e[1] - a[1]) * u - sag * 4 * u * (1 - u);
    q[0] = a[0] + (e[0] - a[0]) * u - uz * w * Math.sin(u * TAU) * Math.sin(time * 46);
    q[2] = a[2] + (e[2] - a[2]) * u + ux * w * Math.sin(u * TAU) * Math.sin(time * 46);
    // (what hangs too deep lies on the water)
    q[1] = sag > 0.5 && i > 1 && i < N - 1 ? Math.max(y, seaY(q[0], q[2]) + 0.07) : y;
  }
  for (let i = 1; i <= R; i++) {
    const t = Math.atan2(-uz, -ux) + (i / R) * TAU * 0.98,
      q = p[N + i];
    q[0] = b[0] + Math.cos(t) * loop;
    q[1] = b[1] - 0.05 * Math.sin((i / R) * Math.PI);
    q[2] = b[2] + Math.sin(t) * loop;
  }
  const P = RPM.m.geometry.attributes.position.array,
    M = RPM.m.geometry.attributes.normal.array,
    n = N + R + 1,
    // (as thick as you see it from close by; far off never thinner than a line you can read)
    th = 0.07 + 0.0016 * Math.max(0, Math.hypot(camera.position.x - B.x, camera.position.z - B.z) - 10);
  for (let i = 0, o = 0; i < n; i++) {
    const s = p[Math.max(0, i - 1)],
      t = p[Math.min(n - 1, i + 1)],
      q = p[i];
    let tx = t[0] - s[0],
      ty = t[1] - s[1],
      tz = t[2] - s[2];
    const tl = Math.hypot(tx, ty, tz) || 1,
      hl = Math.hypot(tx, tz) || 1,
      rx = -tz / hl,
      rz = tx / hl;
    tx /= tl; ty /= tl; tz /= tl;
    // (across it, and up from it)
    const vx = -rz * ty,
      vy = rz * tx - rx * tz,
      vz = rx * ty;
    for (let k = 0; k < S; k++, o += 3) {
      const c = Math.cos((k / S) * TAU),
        d = Math.sin((k / S) * TAU);
      M[o] = rx * c + vx * d;
      M[o + 1] = vy * d;
      M[o + 2] = rz * c + vz * d;
      P[o] = q[0] + M[o] * th;
      P[o + 1] = q[1] + M[o + 1] * th;
      P[o + 2] = q[2] + M[o + 2] * th;
    }
  }
  RPM.m.geometry.attributes.position.needsUpdate = RPM.m.geometry.attributes.normal.needsUpdate = true;
  RPM.m.visible = true;
}
// where it is made fast: on her side for a post, at her stern for what she tows
function rpeFrom(T) {
  if (T.k === 'post') {
    const s = Math.sign((T.x - B.x) * Math.cos(B.h) - (T.z - B.z) * Math.sin(B.h)) || 1;
    RPE.sd = RPE.sd === undefined ? s : RPE.sd + (s - RPE.sd) * 0.15;
    _rv.set(RPE.sd * 0.86, 1.02, 1.0);
  } else _rv.set(0, 1.06, 2.35);
  _rv.applyMatrix4(boat.matrixWorld);
  return [_rv.x, _rv.y, _rv.z];
}
// where the loop lies
function rpeTo(T) {
  if (T.k === 'post') return [T.x, T.top + T.m.position.y, T.z];
  const f = T.fore || 0;
  return [T.x - Math.sin(T.h) * f, T.m.position.y + T.tie, T.z - Math.cos(T.h) * f];
}
// ---------- what is in reach: the nearest sensible thing ----------
function rpeFind() {
  let best = null,
    bs = 1e9;
  for (const T of RPE.L) {
    if (!T.reach || (T === RPE.last && RPE.cd > 0)) continue;
    const dx = T.x - B.x,
      dz = T.z - B.z,
      d = Math.hypot(dx, dz);
    if (d > T.reach || d < 3) continue;
    const a = Math.abs(wrapA(Math.atan2(-dx, -dz) - B.h));
    if (T.k === 'post' && a > 2.3) continue;
    const s = d * (1 + 0.3 * a) + (T.k === 'post' ? 0 : 3) - (T === RPE.pick ? 2.5 : 0);
    if (s < bs) (bs = s), (best = T);
  }
  return best;
}
function rpeThrow(T) {
  if (RPE.on || !T || rpeOff() || !rpeHas()) return false;
  if (B.anchor) return false;
  RPE.on = { T, ph: 'fly', t: 0, T0: 0.2 + 0.011 * Math.hypot(T.x - B.x, T.z - B.z), taut: 0, turn: 0, v0: B.speed, v: B.speed, L: 0, s: 0, vib: 0, stuck: 0, creak: 0.4 };
  RPE.back = RPE.go = null;
  RPE.on.min = RPE.tight + (RPE.min - RPE.tight) * smooth(13, 21, Math.hypot(T.x - B.x, T.z - B.z));
  RPE.sd = undefined;
  whoosh(0.13, false);
  buzz(12);
  return true;
}
// let go. how: 'you', or why it slipped by itself
function rpeGo(how) {
  const R = RPE.on;
  if (!R) return;
  RPE.why = how; // (tests/rope.js asks)
  const T = R.T;
  RPE.on = null;
  RPE.last = T;
  RPE.cd = 0.7;
  RPE.back = { T, t: 0, a: rpeTo(T) };
  if (R.ph === 'fly') return;
  if (T.k === 'post') {
    if (!R.taut) return;
    // out of the swing, the way her bow points
    const v = Math.min(17, R.v * RPE.out),
      good = how === 'you' && R.turn > 1.3 && v > Math.max(8.5, R.v0 * 1.12);
    B.speed = v;
    RPE.go = { t: RPE.fly, v, T: rpeAhead(T) };
    T.kick = 1;
    boostGo(good ? 1.3 : 0.6, 2, good ? 7 : 3);
    whoosh(good ? 0.36 : 0.2, true);
    feelCrack(good ? 0.2 : 0.1);
    bowSpray(good ? 4 : 2);
    if (good) {
      grunHop(0.95, 0.85);
      LOG.rope.n++;
      if (v > (LOG.rope.best || 0)) LOG.rope.best = +v.toFixed(1);
      saveLogSoon();
      grunMove('sling', 0.8 + 0.25 * Math.min(2, R.turn / Math.PI));
    }
  } else {
    // what she towed keeps its way, and more
    let sp = Math.hypot(T.vx, T.vz),
      h = sp > 0.5 ? Math.atan2(-T.vx, -T.vz) : B.h;
    T.idle = 0;
    if (T.k === 'barrel' && B.speed > 3) {
      sp = clamp(Math.max(sp, B.speed) * RPE.throw, 14, 21);
      // (thrown nearly at something? Then at it)
      let to = null, ba = 0.42;
      T.to = null;
      for (const Q of RPE.L) {
        if (Q === T) continue;
        const d = Math.hypot(Q.x - T.x, Q.z - T.z),
          e = wrapA(Math.atan2(-(Q.x - T.x), -(Q.z - T.z)) - h);
        if (d > 5 && d < 75 && Math.abs(e) < ba * (Q.k === 'bell' ? 1.3 : 1)) (ba = Math.abs(e)), (to = e), (T.to = Q);
      }
      if (to !== null) h += to;
      T.skip = 8;
      T.side = Math.sign((T.x - B.x) * Math.cos(B.h) - (T.z - B.z) * Math.sin(B.h)) || 1; // (it goes by her on the side it was on)
      T.vy = 2.8 + 0.12 * sp;
      T.y = Math.max(T.y, 0.05);
      splash(T.x, T.z, 0.4);
      whoosh(0.28, true);
      buzz([14, 30, 14]);
    } else sp *= 1.12;
    T.vx = -Math.sin(h) * sp;
    T.vz = -Math.cos(h) * sp;
    if (T.k === 'raft') whoosh(0.12, true);
  }
}
// a post more or less ahead when she flies off: she is helped to pass it at the right distance (never more than a little)
// h: seen from this course (hers, if it is left out)
function rpeAhead(not, h) {
  let to = null,
    ba = 0.36;
  for (const Q of RPE.L) {
    if (Q === not || Q.k !== 'post') continue;
    const d = Math.hypot(Q.x - B.x, Q.z - B.z),
      e = wrapA(Math.atan2(-(Q.x - B.x), -(Q.z - B.z)) - (h === undefined ? B.h : h)),
      off = Math.asin(Math.min(1, (RPE.min + 1) / d)),
      a = e - (Math.sign(e) || 1) * off; // (past its nearer side)
    if (d < 70 && Math.abs(a) < ba) (ba = Math.abs(a)), (to = { Q, s: Math.sign(e) || 1 });
  }
  return to;
}
// ---------- the rope pulls (just before she sails) ----------
function rpePull(dt) {
  const R = RPE.on;
  RPE.dh = 0;
  if (RPE.go) {
    const F = RPE.go;
    F.t -= dt;
    if (F.t <= 0 || B.hitCd > 0.6 || rpeOff()) RPE.go = null;
    else {
      const k = Math.min(1, F.t / 0.8);
      if (B.speed < F.v) B.speed += (F.v - B.speed) * Math.min(1, dt * 4 * k);
      B.overT = 0;
      if (F.T && Math.abs(B.lean) < 0.2) {
        const Q = F.T.Q,
          d = Math.hypot(Q.x - B.x, Q.z - B.z),
          a = wrapA(Math.atan2(-(Q.x - B.x), -(Q.z - B.z)) - F.T.s * Math.asin(Math.min(1, (RPE.min + 1) / d)) - B.h);
        if (d > 14) B.h += clamp(a, -0.55 * dt, 0.55 * dt);
      }
    }
  }
  if (!R || R.ph === 'fly' || R.T.k !== 'post') return;
  const T = R.T;
  let dx = B.x - T.x,
    dz = B.z - T.z,
    d = Math.hypot(dx, dz) || 1;
  const ux = dx / d,
    uz = dz / d,
    fx = -Math.sin(B.h),
    fz = -Math.cos(B.h),
    out = fx * ux + fz * uz,
    h0 = B.h;
  if (!R.s) R.s = Math.sign(-fx * uz + fz * ux) || 1; // (which way round: the way she was going)
  if (!R.taut) {
    // she comes up to it: he takes in the slack, and keeps her off the post
    R.L = Math.max(R.min, Math.min(R.L || 99, d));
    const need = Math.asin(Math.min(1, R.min / d)),
      a = Math.acos(clamp(-out, -1, 1));
    if (out < 0 && a < need) B.h += clamp(-R.s * (need - a), -2.2 * dt, 2.2 * dt);
    // he hauls, hand over hand: you feel it in her at once, not only when she is abeam of the post
    if (B.speed < Math.max(5, R.v0 * 1.3) && B.speed < 11.5) B.speed += dt * 2.6;
    if ((R.pullT = (R.pullT === undefined ? 0.1 : R.pullT) - dt) < 0) {
      R.pullT = 0.42;
      R.vib = 0.07;
      feelGroan(0.012);
      buzz(7);
      bowSpray(1);
    }
    if (out > -0.12 && d >= R.min - 0.4) {
      R.taut = 1;
      R.t = 0;
      R.v0 = Math.max(R.v0, B.speed);
      R.v = Math.max(6, B.speed);
      R.L = Math.max(R.min, d);
      R.th = Math.atan2(dz, dx);
      R.vib = 0.16;
      T.kick = 1;
      thud(0.32);
      feelGroan(0.05);
      buzz([22, 30, 12]);
      GRUN.carve = 0;
    }
  } else {
    R.L = Math.max(R.min, R.L - dt * Math.min(RPE.haul, R.v * 0.65));
    const top = Math.min(clamp(R.v0 * RPE.top[1], RPE.top[0], RPE.top[2]), RPE.whirl * Math.max(d, R.min));
    R.v += clamp(top - R.v, -3 * dt, RPE.acc * dt);
    // her bow comes round to the circle
    const ht = Math.atan2(R.s * uz, -R.s * ux),
      e = wrapA(ht - B.h);
    B.h += clamp(e, -RPE.spin * dt, RPE.spin * dt);
    if (d > R.L) {
      const q = Math.min(1, dt * 10) * (d - R.L);
      pushBoat(-ux * q, -uz * q);
    }
    const th = Math.atan2(dz, dx),
      dt1 = wrapA(th - R.th);
    R.th = th;
    R.turn += Math.abs(dt1);
    R.stuck = Math.abs(dt1) < 0.12 * dt ? R.stuck + dt : 0;
    B.speed = R.v;
    B.hv = 0;
    B.over = B.overT = B.knock = 0;
    B.pitch = Math.max(-0.05, B.pitch || 0);
    if (SEAM.tack) SEAM.tack = null; // (going round a post is no tack)
    // the sea she throws up, the rope that complains
    if (Math.random() < dt * (2 + R.v * 0.6)) splash(B.x - ux * -1.4 - fx * 1.2, B.z - uz * -1.4 - fz * 1.2, 0.2 + 0.012 * R.v);
    if ((R.creak -= dt) < 0) {
      R.creak = 0.55;
      feelGroan(0.018 + 0.0022 * R.v);
      buzz(8);
    }
    if (R.turn > RPE.turns * TAU) rpeGo('slip');
    else if (R.stuck > 0.8) rpeGo('stuck');
  }
  RPE.dh = wrapA(B.h - h0) / Math.max(dt, 1e-3);
}
{
  const _su = sailUpdate;
  sailUpdate = function (dt) {
    if (RPE.g && RPE.g.visible) rpePull(dt);
    const r = _su.apply(this, arguments);
    // (she lies over, out of the turn, and her side digs in)
    const to = RPE.on && RPE.on.taut ? -Math.sign(RPE.dh || 0) * 0.36 * smooth(5, 14, B.speed) : 0;
    RPE.heel += (to - RPE.heel) * Math.min(1, dt * (to ? 4 : 2.4));
    if (Math.abs(RPE.heel) > 0.002) boat.rotation.z += RPE.heel;
    return r;
  };
}
// ---------- what floats there ----------
function rpeRing(T, v) {
  if (T.rung > 0) return;
  T.rung = 0.5;
  T.kick = Math.min(1.6, 0.5 + v * 0.12);
  const n = v > 6 ? 5 : v > 2.5 ? 3 : 1;
  for (let i = 0; i < n; i++) setTimeout(() => ping(i % 2 ? 1175 : 1184), i * 330);
}
function rpeHit(a, b, v) {
  // (a ran into b)
  thud(Math.min(0.4, 0.08 + v * 0.03));
  splash((a.x + b.x) / 2, (a.z + b.z) / 2, Math.min(0.5, 0.15 + v * 0.03));
  for (const [p, q] of [[a, b], [b, a]]) {
    if (p.k === 'post') p.kick = Math.min(1, v * 0.12);
    if (p.k === 'bell') {
      rpeRing(p, v);
      if (q.k === 'barrel' && q.skip > 0) {
        LOG.rope.bell++;
        saveLogSoon();
        buzz([20, 40, 20, 40, 60]);
      }
    }
  }
}
function rpeThings(dt) {
  const R = RPE.on,
    E = { k: 'boat', x: B.x, z: B.z };
  for (const T of RPE.L) {
    T.kick = Math.max(0, T.kick - dt * (T.k === 'bell' ? 0.35 : 1.3));
    if (T.rung > 0) T.rung -= dt;
    const bx = T.x - B.x,
      bz = T.z - B.z,
      bd = Math.hypot(bx, bz) || 1,
      gap = T.r + 1.5;
    // she herself against it
    if (bd < gap && !(T.skip > 0)) {
      const nx = bx / bd,
        nz = bz / bd,
        v = Math.max(0, (-Math.sin(B.h) * nx - Math.cos(B.h) * nz) * B.speed);
      if (T.mass) {
        const q = v * (1.05 - 0.5 * T.mass);
        T.x += nx * (gap - bd);
        T.z += nz * (gap - bd);
        const w = T.vx * nx + T.vz * nz;
        if (w < q) (T.vx += nx * (q - w)), (T.vz += nz * (q - w));
        if (v > 2 && !(T.bt > time)) {
          T.bt = time + 0.8;
          thud(0.12 + 0.02 * v);
          B.speed *= 1 - 0.35 * T.mass;
        }
        T.idle = 0;
      } else {
        // (a post or the bell: she slides off it, and is never held)
        pushBoat(-nx * (gap - bd), -nz * (gap - bd));
        if (v > 1.5 && !(T.bt > time)) {
          T.bt = time + 0.8;
          rpeHit(E, T, v);
          B.speed *= 0.6;
          buzz(40);
        }
        if (v > 0.2) B.h += (Math.sign(-Math.sin(B.h) * -nz + -Math.cos(B.h) * nx) || 1) * -1 * dt * 1.4 * Math.min(1, v);
      }
    }
    if (!T.mass) continue;
    // on the rope
    if (R && R.T === T && R.ph === 'hold') {
      const A = rpeStern(),
        dx = A[0] - T.x,
        dz = A[1] - T.z,
        d = Math.hypot(dx, dz) || 1;
      R.L = R.L || Math.max(RPE.len, d);
      R.L = Math.max(RPE.len, R.L - dt * 4);
      R.taut = d > R.L - 0.4 ? 1 : 0;
      if (d > R.L) {
        const nx = dx / d,
          nz = dz / d,
          w = -Math.sin(B.h) * B.speed * nx - Math.cos(B.h) * B.speed * nz + (d - R.L) * 5,
          q = T.vx * nx + T.vz * nz;
        if (q < w) {
          if (w - q > 2.5) {
            R.vib = 0.12;
            thud(0.2);
            buzz(16);
            B.speed *= 1 - 0.4 * T.mass; // (she feels it when it comes tight)
          }
          T.vx += nx * (w - q);
          T.vz += nz * (w - q);
          B.speed *= Math.exp(-dt * 0.42 * T.mass); // (and it is a weight behind her)
        }
        if (d > R.L + 1.5) (T.x += nx * (d - R.L - 1.5)), (T.z += nz * (d - R.L - 1.5));
      }
      T.idle = 0;
    } else {
      // left alone it drifts home, slowly
      const v = Math.hypot(T.vx, T.vz),
        q = Math.hypot(T.hx - T.x, T.hz - T.z);
      T.idle += dt;
      if (T.idle > 25 && q > 12 && v < 0.9) (T.vx += ((T.hx - T.x) / q) * dt * 0.6), (T.vz += ((T.hz - T.z) / q) * dt * 0.6);
    }
    // against the others
    for (const Q of RPE.L) {
      if (Q === T) continue;
      const dx = T.x - Q.x,
        dz = T.z - Q.z,
        d = Math.hypot(dx, dz) || 1,
        g = T.r + Q.r;
      if (d >= g || T.y > 2.6) continue;
      const nx = dx / d,
        nz = dz / d,
        w = (T.vx - Q.vx) * nx + (T.vz - Q.vz) * nz;
      T.x += nx * (g - d);
      T.z += nz * (g - d);
      if (w < 0) {
        const k = Q.mass ? Q.mass / (T.mass + Q.mass) : 1;
        T.vx -= nx * w * 1.55 * k;
        T.vz -= nz * w * 1.55 * k;
        if (Q.mass) (Q.vx += nx * w * 1.55 * (1 - k)), (Q.vz += nz * w * 1.55 * (1 - k)), (Q.idle = 0);
        if (w < -1.2) rpeHit(T, Q, -w);
      }
    }
    if (T.skip > 0) {
      // thrown: round her, not through her, and then straight for what it was thrown at
      const al = -bx * Math.sin(B.h) - bz * Math.cos(B.h),
        ac = bx * Math.cos(B.h) - bz * Math.sin(B.h),
        v = Math.hypot(T.vx, T.vz);
      if (al > -9 && al < 4.5 && Math.abs(ac) < 3.4 && T.k === 'barrel') {
        const q = T.side * dt * 5 * smooth(3.4, 2.4, Math.abs(ac));
        T.x += Math.cos(B.h) * q;
        T.z -= Math.sin(B.h) * q;
      }
      if (T.to && v > 3) {
        const h = Math.atan2(-T.vx, -T.vz),
          q = h + clamp(wrapA(Math.atan2(-(T.to.x - T.x), -(T.to.z - T.z)) - h), -1.6 * dt, 1.6 * dt);
        T.vx = -Math.sin(q) * v;
        T.vz = -Math.cos(q) * v;
      }
    } else T.to = null;
    // the water holds it back; a barrel that was thrown skips over it
    const air = T.y > 0,
      v = Math.hypot(T.vx, T.vz),
      k = Math.exp(-dt * (air ? 0.05 : T.skip > 0 ? 0.2 : T.drag + 0.05 * v));
    T.vx *= k;
    T.vz *= k;
    T.x += T.vx * dt;
    T.z += T.vz * dt;
    if (groundH(T.x, T.z) > -1) (T.x = T.hx), (T.z = T.hz), (T.vx = T.vz = 0);
    if (air || T.vy > 0) {
      T.vy -= 9.8 * dt;
      T.y += T.vy * dt;
      if (T.y <= 0) {
        T.y = 0;
        splash(T.x, T.z, 0.2 + 0.05 * -T.vy);
        if (T.skip-- > 1 && v > 6) {
          T.vy = -T.vy * 0.9;
          T.vx *= 0.96;
          T.vz *= 0.96;
          thud(0.14);
          whoosh(0.05, true);
        } else (T.vy = 0), (T.skip = 0);
      }
    } else T.skip = 0;
    // which way it lies: along the rope, or the way it goes
    const hr = R && R.T === T && R.taut ? Math.atan2(-(B.x - T.x), -(B.z - T.z)) : v > 0.8 && T.k === 'raft' ? Math.atan2(-T.vx, -T.vz) : T.h;
    T.h += wrapA(hr - T.h) * Math.min(1, dt * (T.k === 'raft' ? 2.2 : 4));
  }
}
const rpeStern = () => [B.x + Math.sin(B.h) * 2.4, B.z + Math.cos(B.h) * 2.4];
// where everything is, on the waves
function rpePlace(dt) {
  for (const T of RPE.L) {
    const m = T.m,
      K = T.kick;
    if (T.k === 'post') {
      m.position.set(T.x, 0.1, T.z);
      const q = RPE.on && RPE.on.T === T && RPE.on.taut ? 0.05 : 0,
        a = Math.atan2(B.x - T.x, B.z - T.z);
      T.tx = (T.tx || 0) + (q * Math.sin(a) - (T.tx || 0)) * Math.min(1, dt * 8);
      T.tz = (T.tz || 0) + (q * Math.cos(a) - (T.tz || 0)) * Math.min(1, dt * 8);
      m.rotation.set(0, T.ry, 0);
      // (it leans to her while she hangs on it, and shivers when she lets go)
      m.rotation.x = T.tz * Math.cos(T.ry) + T.tx * Math.sin(T.ry) + 0.035 * K * Math.sin(time * 34);
      m.rotation.z = -T.tx * Math.cos(T.ry) + T.tz * Math.sin(T.ry);
      continue;
    }
    const y = seaY(T.x, T.z),
      v = Math.hypot(T.vx, T.vz),
      s = T.k === 'raft' ? 1.6 : 0.7,
      px = (seaY(T.x, T.z - s) - seaY(T.x, T.z + s)) / (2 * s),
      pz = (seaY(T.x + s, T.z) - seaY(T.x - s, T.z)) / (2 * s);
    m.position.set(T.x, y + T.y + (T.k === 'raft' ? 0.06 : 0), T.z);
    const c = Math.cos(T.h),
      n = Math.sin(T.h);
    m.rotation.y = T.h;
    m.rotation.x = Math.atan(px * c + pz * n) * 0.8;
    m.rotation.z = Math.atan(pz * c - px * n) * 0.8;
    if (T.k === 'barrel') {
      if (T.y > 0.02) T.roll = (T.roll || 0) - dt * v * 0.75;
      else T.roll = wrapA(T.roll || 0) * Math.exp(-dt * 5);
      m.rotation.x += T.roll - 0.05 * Math.min(6, v) + 0.1 * Math.sin(time * 1.7 + T.ph);
      m.rotation.z += 0.09 * Math.sin(time * 1.3 + T.ph);
      if (v > 4 && T.y < 0.05 && Math.random() < dt * v) splash(T.x, T.z, 0.16);
    } else if (T.k === 'raft') {
      m.rotation.x += 0.02 * Math.min(8, v);
      if (v > 3 && Math.random() < dt * v * 0.5) splash(T.x + (Math.random() - 0.5) * 3, T.z + (Math.random() - 0.5) * 3, 0.16);
      // the gull looks about; when it goes fast, only ahead
      if ((T.lt -= dt) < 0) (T.lt = 0.5 + Math.random() * 2), (T.lk = v > 3 ? 2.6 : (Math.random() - 0.5) * 2.6);
      const H = T.gull.head;
      if (H) H.rotation.y += (T.lk - H.rotation.y) * Math.min(1, dt * 14);
    } else {
      m.rotation.x += 0.05 * Math.sin(time * 1.1) + 0.24 * K * Math.sin(time * 6);
      m.rotation.z += 0.06 * Math.sin(time * 0.9 + 1) + 0.19 * K * Math.cos(time * 5.2);
      m.rotation.y = 0.4;
    }
  }
}
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  const [X, Z] = RPE.at,
    d = Math.hypot(B.x - X, B.z - Z),
    here = d < RPE.near && rpeHas() && !TOY.on && !firstSail();
  if (!here) {
    if (RPE.g && RPE.g.visible) {
      RPE.g.visible = RPM.m.visible = false;
      RPE.on = RPE.back = RPE.go = null;
      RPE.calm = 9;
      RPE.hinted = 0;
      for (const T of RPE.L) Object.assign(T, { x: T.hx, z: T.hz, vx: 0, vz: 0, y: 0, vy: 0, skip: 0 }); // (you were gone: everything is where it was)
      rpeButton(null, false);
    }
    return;
  }
  if (!RPE.g) rpeMake();
  RPE.g.visible = true;
  if (RPE.cd > 0) RPE.cd -= dt;
  RPE.calm = RPE.on || RPE.go ? 0 : RPE.calm + dt;
  const off = rpeOff(),
    R = RPE.on;
  // nobody comes to spoil it (the deck of events waits until it has been quiet for a while: sea/event-deck.js)
  if (d < 150) {
    if (DIR.quiet > 8) DIR.quiet = 8;
    if (DREAD.waveCd < 25) DREAD.waveCd = 25;
    SMO.quiet = 0;
    if (GFL.t < 25) GFL.t = 25;
    if (RACE.state === 'ready' && RACE.gates.some(g => Math.hypot(g.x - X, g.z - Z) < 220)) clearCourse(); // (no start gate between the posts)
    if (RACE.state === 'none' && RACE.cool < 25) RACE.cool = 25;
  }
  if (R) {
    R.t += dt;
    R.vib = (R.vib || 0) * Math.exp(-dt * 5);
    const T = R.T,
      q = Math.hypot(T.x - B.x, T.z - B.z);
    if (off || q > T.reach + 22) rpeGo(off ? 'off' : 'far');
    else if (R.ph === 'fly' && R.t >= R.T0) {
      R.ph = 'hold';
      R.t = 0;
      thud(0.16);
      buzz(10);
    } else if (R.ph === 'hold') {
      if (T.k === 'post' ? !R.taut && (R.t > 9 || q > T.reach + 8) : R.t > RPE.long || d > 230) rpeGo('slip');
      // (lying still: it slips)
      R.still = B.speed < 0.5 ? (R.still || 0) + dt : 0;
      if (R.still > 4) rpeGo('still');
    }
    if (RPE.on) (HB.look = { x: T.x, z: T.z, y: 1.5, key: 'rope' }), (HB.lookT = Math.max(HB.lookT, 0.8));
  }
  rpeThings(dt);
  rpePlace(dt);
  // the rope
  boat.updateMatrixWorld(true);
  if (RPE.on) {
    const R = RPE.on,
      T = R.T,
      a = rpeFrom(T),
      b = rpeTo(T);
    if (R.ph === 'fly') {
      const u = Math.min(1, R.t / R.T0),
        e = 1 - (1 - u) * (1 - u);
      rpeDraw(a, [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + 2.6 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * e], -0.5 * Math.sin(Math.PI * u), 0.5);
    } else {
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      R.sag = R.sag === undefined ? 0.8 : R.sag + ((R.taut ? 0.1 + 0.012 * l : Math.min(1.1, 0.12 + l * 0.04)) - R.sag) * Math.min(1, dt * (R.taut ? 14 : 4));
      rpeDraw(a, b, R.sag, T.ring);
    }
  } else if (RPE.back) {
    // aboard again, hand over hand
    const K = RPE.back,
      u = (K.t += dt * 2.4),
      a = rpeFrom(K.T),
      b = K.a;
    if (u >= 1) (RPE.back = null), (RPM.m.visible = false);
    else rpeDraw(a, [b[0] + (a[0] - b[0]) * u, Math.max(seaY(b[0], b[2]) + 0.1, b[1] + (a[1] - b[1]) * u - 2.4 * Math.sin(Math.PI * Math.min(1, u * 1.3))), b[2] + (a[2] - b[2]) * u], 0.7 * (1 - u), 0.35 * (1 - u) + 0.02);
  } else RPM.m.visible = false;
  // what he would take, and the button
  if ((RPE.pickT -= dt) < 0) {
    RPE.pickT = 0.1;
    RPE.pick = off || RPE.on ? null : rpeFind();
    rpeButton(RPE.pick, !!RPE.on);
    if (RPE.pick && !RPE.hinted && LOG.rope.n < 2) {
      RPE.hinted = 1;
      hint('throw the rope · tap again to let go');
    }
  }
  {
    const G = RPE.glow,
      R = RPE.on,
      // (in a swing: the post her bow comes round to lights up. Let go now, and that is where she flies)
      S = R && R.taut && R.T.k === 'post' && R.turn > 0.9,
      now = S && rpeAhead(R.T),
      A = now || (S && rpeAhead(R.T, B.h + 0.75 * Math.sign(RPE.dh || 1))) || null, // (a moment before as well: a thumb needs time)
      T = R ? A && A.Q : RPE.pick;
    if (A && RPE.lit !== A.Q) {
      ping(784);
      buzz(9);
    }
    RPE.lit = A ? A.Q : null;
    if (RPE.now !== !!A) rpeBtn.classList.toggle('now', (RPE.now = !!A)); // (the post itself is often outside the picture: the button goes gold as well)
    G.visible = !!T;
    G.scale.setScalar(now ? 10 : A ? 7 : 5);
    if (A) {
      G.position.set(T.x, T.m.position.y + 3, T.z);
      G.material.opacity = now ? 1 : 0.5;
    } else if (T) {
      G.position.set(T.x, T.m.position.y + (T.k === 'post' ? 3 : T.tall), T.z);
      G.material.opacity = 0.34 + 0.14 * Math.sin(time * 5);
    }
  }
});
// ---------- the button ----------
const rpeBtn = document.createElement('button');
rpeBtn.className = 'rb';
rpeBtn.id = 'bRope';
rpeBtn.title = 'The rope';
rpeBtn.innerHTML =
  '<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="9.500" cy="8" rx="6.500" ry="4"/><path d="M3 8v3.500c0 2.200 2.900 4 6.500 4s6.500-1.800 6.500-4V8M3 11.500V15c0 2.200 2.900 4 6.500 4 2.600 0 4.800-.9 5.900-2.300M16 11.500c1.500 3.500 3 5 5.500 5.500"/></svg><span></span>';
document.body.append(rpeBtn);
{
  const st = document.createElement('style');
  st.textContent =
    'html body #bRope{display:none;flex-direction:column;gap:0;right:14px;bottom:222px;width:76px;height:76px;min-width:76px;border-radius:38px;padding:0;z-index:6;touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;font-size:14px;line-height:1.1}' +
    'html body #bRope.on{display:flex;opacity:1!important;background:var(--paper);color:var(--ink);border-color:var(--ink);animation:grunIn .3s cubic-bezier(.2,1.7,.5,1)}html body #bRope .ik{width:34px;height:34px;pointer-events:none}html body #bRope span{pointer-events:none}' +
    'html body #bRope.on.hold{background:var(--ink);color:var(--paper);border-color:var(--paper)}html body #bRope.on.hold.now{background:#f2b530;color:var(--ink);border-color:var(--ink);box-shadow:0 0 18px 5px rgba(255,206,90,.75)}html body.ropeOn #bRun{bottom:310px}' +
    'html body.lefty #bRope{right:auto;left:14px}body:is(.titleOn,.cutOn,.spyOn,.docking) #bRope{display:none!important}@media (max-height:520px){html body #bRope{bottom:150px;right:84px}html body.ropeOn #bRun{bottom:222px}}';
  document.head.append(st);
}
function rpeButton(T, hold) {
  const k = hold ? 'hold' : T ? 'on' : '';
  if (k === RPE.css) return;
  RPE.css = k;
  rpeBtn.classList.toggle('on', !!k);
  rpeBtn.classList.toggle('hold', hold);
  rpeBtn.lastChild.textContent = hold ? 'Let go' : 'Rope';
  document.body.classList.toggle('ropeOn', !!k);
}
// tap to throw, tap to let go; or throw, keep your thumb there, and lift it to let go
function rpePress() {
  if (RPE.on) {
    RPE.press = 0;
    rpeGo('you');
  } else {
    RPE.press = rpeThrow(RPE.pick || rpeFind()) ? time : 0;
  }
  RPE.pickT = 0;
}
function rpeLift() {
  // (a slow tap is still a tap: only a thumb that stayed while she was swinging lets go by lifting)
  if (RPE.press && RPE.on && RPE.on.taut && time - RPE.press > 0.6 && RPE.on.t > 0.25) rpeGo('you');
  RPE.press = 0;
  RPE.pickT = 0;
}
rpeBtn.addEventListener('pointerdown', e => {
  e.preventDefault();
  try {
    rpeBtn.setPointerCapture(e.pointerId);
  } catch (_) {}
  rpePress();
});
rpeBtn.addEventListener('pointerup', rpeLift);
rpeBtn.addEventListener('pointercancel', rpeLift);
rpeBtn.addEventListener('contextmenu', e => e.preventDefault());
rpeBtn.addEventListener('click', e => {
  if (!e.detail) rpePress(); // (from the keyboard or the gamepad: no pointer came before it)
});
addEventListener('keydown', e => {
  if (e.code === 'KeyC' && !e.repeat && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && (RPE.on || RPE.pick)) rpePress();
});
addEventListener('keyup', e => {
  if (e.code === 'KeyC') rpeLift();
});
// a tap on the thing itself
{
  const at = { x: 0, y: 0, t: 0, id: -1 };
  canvas.addEventListener('pointerdown', e => Object.assign(at, { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }));
  canvas.addEventListener('pointerup', e => {
    if (!RPE.g || !RPE.g.visible || e.pointerId !== at.id || performance.now() - at.t > 300 || Math.hypot(e.clientX - at.x, e.clientY - at.y) > 14) return;
    let best = null,
      bd = 54;
    for (const T of RPE.L) {
      if (!T.reach || Math.hypot(T.x - B.x, T.z - B.z) > T.reach) continue;
      _rv.set(T.x, T.m.position.y + (T.k === 'post' ? 2 : 0.8), T.z).project(camera);
      if (_rv.z > 1) continue;
      const q = Math.hypot((_rv.x * 0.5 + 0.5) * innerWidth - e.clientX, (0.5 - _rv.y * 0.5) * innerHeight - e.clientY);
      if (q < bd) (bd = q), (best = T);
    }
    if (!best) return;
    if (RPE.on) {
      if (RPE.on.T === best) rpeGo('you');
    } else rpeThrow(best);
    RPE.pickT = 0;
  });
}
// ---------- the camera in a swing ----------
// it hangs further back and higher, between her and the post, and turns only a little with her: the world stands still and she goes round. When she lets go it comes round behind her.
// (x, y, z): where the usual one looks. A thumb that looks round ends it
function rpeCam(dt, x, y, z) {
  const C = RPE.cam,
    R = RPE.on,
    want = R && R.taut && R.T.k === 'post' && cam.idle > 0.3;
  // towing: further back and looking down a little, so that what she tows is in the picture. (It stays there to see a barrel go)
  if (R && R.ph === 'hold' && R.T.mass) C.wait = 2.6;
  else C.wait = R ? 0 : Math.max(0, (C.wait || 0) - dt);
  C.tow += ((C.wait > 0 ? 1 : 0) - C.tow) * Math.min(1, dt * 1.7);
  if (C.tow > 0.004 && C.k < 0.004) {
    const q = smooth(0, 1, C.tow),
      p = camera.position;
    p.set(B.x + (p.x - B.x) * (1 + 0.42 * q), p.y + 3.4 * q, B.z + (p.z - B.z) * (1 + 0.42 * q));
    camera.lookAt(x, y - 2.6 * q, z);
  }
  if (!want && C.k < 0.004) {
    C.k = 0;
    return;
  }
  const nx = camera.position.x - B.x,
    nz = camera.position.z - B.z,
    yn = Math.atan2(nx, nz),
    dn = Math.hypot(nx, nz);
  if (C.k === 0) (C.yaw = yn), (C.v = 0), (C.p = R.T);
  if (want) C.p = R.T;
  C.k += ((want ? 1 : Math.abs(wrapA(yn - C.yaw)) > 0.12 ? 0.16 : 0) - C.k) * Math.min(1, dt * (want ? 2.6 : 1.7));
  // (turning speed with a weight of its own: no jerk when the rope holds, none when it goes.
  // Coming back behind her it starts slowly and ends slowly, and never turns fast: she sails straight on, there is time)
  const gap = wrapA(yn - C.yaw),
    mx = SET.still ? 1.2 : 1.9,
    w = want ? (RPE.dh || 0) * 0.45 : clamp(gap * 2.2, -mx, mx);
  C.v += clamp((w - C.v) * Math.min(1, dt * (want ? 4 : 6)), want ? -9 : -5.5 * dt, want ? 9 : 5.5 * dt);
  C.yaw += C.v * dt;
  const k = smooth(0, 1, C.k),
    m = 0.42 * k * (Math.hypot(C.p.x - B.x, C.p.z - B.z) < 40 ? 1 : 0.4),
    ax = B.x + (C.p.x - B.x) * m,
    az = B.z + (C.p.z - B.z) * m,
    d = dn + (21 - dn) * k,
    h = camera.position.y + (9.5 - camera.position.y) * k,
    end = want ? 0 : smooth(0.12, 0, C.k), // (the last bit: into the usual picture)
    px = ax + Math.sin(C.yaw) * d,
    pz = az + Math.cos(C.yaw) * d,
    r = 4.5 * (1 - k); // (the usual one looks a little ahead of her)
  camera.position.set(px + (camera.position.x - px) * end, h, pz + (camera.position.z - pz) * end);
  const lx = ax - Math.sin(C.yaw) * r,
    lz = az - Math.cos(C.yaw) * r;
  camera.lookAt(lx + (x - lx) * end, y + (B.y + 1.6 - y) * k, lz + (z - lz) * end);
}
// ---------- on the chart, and the one word about it ----------
(window.WC_OVER = window.WC_OVER || []).push((c, S, dpr, s) => {
  if (!rpeHas()) return;
  const [x, y] = S(RPE.at[0], RPE.at[1]),
    q = dpr * clamp(s * 1.6, 0.7, 1.6);
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = '#3b2c1e';
  for (const [dx, dy] of [[0, -7], [8, 4], [-8, 4]]) {
    c.lineWidth = 3.4 * q;
    c.beginPath();
    c.moveTo(x + dx * q, y + dy * q);
    c.lineTo(x + dx * q, y + (dy - 9) * q);
    c.stroke();
    c.fillStyle = '#b5412f';
    c.beginPath();
    c.arc(x + dx * q, y + (dy - 10) * q, 2.4 * q, 0, TAU);
    c.fill();
  }
  if (s > 0.35) {
    c.font = `${14 * dpr}px "IM Fell English",Georgia,serif`;
    c.textAlign = 'center';
    c.lineWidth = 4 * dpr;
    c.strokeStyle = 'rgba(239,226,194,.9)';
    c.strokeText('Three posts', x, y + 20 * q);
    c.fillStyle = '#3b2c1e';
    c.fillText('Three posts', x, y + 20 * q);
  }
  c.restore();
});
let _rpeW = 20;
SEA_TICKS.push(dt => {
  if ((_rpeW -= dt) > 0) return;
  _rpeW = 3;
  // once, on quiet water in the Kingdoms, when he knows his way about a little
  if (LOG.rope.n || LOG.story.said['rope.word'] || !rpeHas() || Object.keys(LOG.visited).length < 3 || seaAt(B.x, B.z) !== 'king' || !smallOk() || time - SMO.last < 60) return;
  if (Math.hypot(B.x - RPE.at[0], B.z - RPE.at[1]) < RPE.near) return;
  const t = onceLine('rope.word', LINES.sec['rope.word'] || []);
  if (t) say('', t);
});
// from DEV, "Go to"
function rpeVisit() {
  if (!rpeHas()) (LOG.course = LOG.course || 1), (LOG.visited.Zoutmond = LOG.visited.Zoutmond || 1);
  $('pnl').style.display = 'none';
  devTo(RPE.at[0] - 12, RPE.at[1] - 78);
  B.h = Math.PI - 0.1;
  B.speed = 6;
}
