// =====================================================================
//  THE DAY SHE LAUNCHED IT: a memory you sail, half a minute long (docs/STORY-PLAN.md, part 2). The first of six.
//   It opens out of the one look at the toy boat (lookScene, play/small-moments.js). An evening in the Kingdoms, home on the horizon,
//   and somebody small on the empty seat. She puts the boat in the water; it sails for the buoy, and you sail beside it.
//   THE ONE RULE: go gently. Too fast beside it (TOY.fast) and your bow wave lays it flat; she sets it up again, laughing, and he lets the
//   sheet out for her. Nothing fails: gently, it sails the whole way and rings the bell. Swamped a third time, it rides on in her lap.
//   Two dark patches of wind come down on you, as they always do (GUST): that is when you have to let the sail out.
//   Then he looks at her, and the same picture again without her: the seat, the toy boat on it, tonight.
//     toyPlay(done)   from lookScene, from the tick below (a save that had its look before this existed: once), and from DEV
//     toyBack()       puts back the place, the hour, the wind and the camera. Also when somebody taps through everything
//   While it runs GD.on is 'toy' (a guardian's place: no events, no pirates, nothing saved about where you are), and nobody else speaks.
//   Words: data/lines.txt [toy.*].  Test: tests/toy-day.js
// =====================================================================
saveDefaults({ story: { mem: {} } }); // (which of the memories he has had: { witch: 1 })
const TOY = {
  on: false,
  at: [120, 500, 0], // (where, and which way she heads: open water south of Zoutmond, home ahead and the low sun on the left)
  far: 60, // (metres to the buoy)
  fast: 3.3, // (m/s beside it: more than this swamps it. In the wind there is she would do 6)
  long: 40, // (seconds: then it is over, whatever you did)
  size: 0.74, // (in the water; in her hands it is as big as on the bench)
  big: 1.65 // (and so much bigger when it is well ahead, so that you still see on a phone how it does)
};
// ---------- the weather of that evening ----------
{
  const _w = windAt;
  windAt = function () {
    const o = _w.apply(this, arguments);
    if (TOY.on) {
      o.rain = o.fog = o.storm = o.lee = 0;
      o.clear = 1;
      o.ws = 0.3;
    }
    return o;
  };
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if (!TOY.on) return;
    WIND.wf = TOY.wf;
    WIND.ws = 0.3;
  };
  const _k = boatSpeedK;
  boatSpeedK = function () {
    return TOY.on ? 1 : _k.apply(this, arguments);
  };
  const _hf = hungerFactor;
  hungerFactor = function () {
    return TOY.on ? 1 : _hf.apply(this, arguments);
  };
  // nobody else talks
  const _s = say,
    _n = sayNow,
    _e = evShow,
    _h = hint;
  say = function () {
    if (!TOY.on) return _s.apply(this, arguments);
  };
  sayNow = function () {
    if (!TOY.on || TOY.mine) return _n.apply(this, arguments);
  };
  evShow = function () {
    if (!TOY.on) return _e.apply(this, arguments);
  };
  hint = function () {
    if (!TOY.on) return _h.apply(this, arguments);
  };
}
// ---------- into it, and out again ----------
// a place aboard, in the boat's own measure
const toyAt = (x, y, z) => () => {
  const v = new THREE.Vector3(x, y, z).applyMatrix4(boat.matrixWorld);
  return [v.x, v.y, v.z];
};
function toyPlay(done) {
  if (TOY.on) return;
  Object.assign(TOY, {
    on: true, done, ph: 'open', t: 0, tips: 0, spd: 2, hot: 0, gust: 0, said: 0, end: '',
    back: { x: B.x, z: B.z, h: B.h, speed: B.speed, sheet: B.sheet, tod: WX.tod, reef: B.reef, zw: cam.zw, fov: camera.fov, off: SMO.off, hert: HERT.m && HERT.m.visible }
  });
  GD.on = 'toy';
  document.body.classList.add('toyOn');
  LQ.length = 0;
  lineEl.style.opacity = 0;
  [B.x, B.z, B.h] = TOY.at;
  TOY.h = B.h;
  toyBoat();
  TOY.wf = B.h - 1.75; // (a beam wind from her side of the boat: the sail hangs over the other side, and she sees everything)
  B.speed = 2;
  B.sheet = TOY.sheet = 0.72;
  B.y = undefined;
  if (B.reef) $('bReef').click();
  for (const g of GUST) g.on = 0;
  gustT = 999;
  SMO.off = 1;
  SMO.x = -0.32;
  TRF.g.visible = false;
  if (HERT.m) HERT.m.visible = false;
  WX.tod = 0.735;
  WX.wsS = 0.25;
  WX.stS = 0;
  toyMood();
  const P = (TOY.pip = castFigure('pip'));
  P.position.set(TOY.seat[0], TOY.seat[1], TOY.seat[2]);
  P.rotation.y = Math.PI;
  P.userData.meshyKeep = true;
  boat.add(P);
  const m = (TOY.m = bakedMesh('keep witch') || prop(150, KEEP_MESH.witch));
  m.scale.setScalar(TOY.size);
  m.rotation.order = 'YXZ';
  scene.add(m);
  const f = [-Math.sin(TOY.h), -Math.cos(TOY.h)],
    r = [Math.cos(TOY.h), -Math.sin(TOY.h)];
  TOY.f = f;
  TOY.r = r;
  const b = (TOY.b = bakedMesh('bell buoy') || prop(8, K => pBuoy(K, { col: PROP_C.red, top: 'bell' })));
  TOY.bx = B.x + f[0] * TOY.far + r[0] * 4;
  TOY.bz = B.z + f[1] * TOY.far + r[1] * 4;
  scene.add(b);
  TOY.ring = 0;
  Object.assign(TOY, { x: 0, z: 0, v: 0, roll: 0, held: 1, lean: 0, hh: undefined, hd: undefined });
  castAct(P, 'lap');
  cutPlay(
    [
      {
        cut: 'white', grade: 'gold', lens: [44, 36], shake: 0.12, sail: true, hush: 0.4, min: 5.2, tick: toyLaunch,
        from: cutBoat(5.2, 2.6, 2.1), to: cutBoat(4.7, 1.9, 1.7), look: toyAt(0.7, 0.95, 0.75),
        on: () => setTimeout(() => pipSong({ v: 0.05, step: 0.26, phrases: 2, pan: 0.3 }), 500),
        at: [[0.3, () => castAct(P, 'lean')], [0.56, () => toyFree()]]
      }
    ],
    () => {
      toyFree();
      TOY.ph = 'go';
      TOY.t = 0;
      renderer.domElement.style.filter = CUT_GRADE.gold; // (it stays that evening while you sail)
      castAct(P, 'watch');
    }
  );
}
// the light goes with the place at once: this is a memory, not a voyage
function toyMood() {
  boat.position.set(B.x, 0, B.z);
  boat.rotation.set(0, B.h, 0);
  boat.updateMatrixWorld(true);
  windAt(B.x, B.z, WX.loc);
  targetMood(B.x, B.z);
  applyMood(1);
}
// his old sloop with her plain sails, whatever he has bought since (shipNow, boat/ships.js); and his own again
function toyBoat() {
  if (LOG.ship.boat !== 'sloop' || LOG.ship.sail !== 'plain') shipApply();
}
// out of her hands and into the water
function toyFree() {
  if (!TOY.held) return;
  TOY.held = 0;
  const p = toyAt(1.75, 0, TOY.seat[2] - 0.1)();
  TOY.x = p[0];
  TOY.z = p[2];
  TOY.v = B.speed;
  TOY.roll = 0.5;
  splash(TOY.x, TOY.z, 0.2);
}
function toyLaunch(dt) {
  B.sheet = TOY.sheet;
  B.speed += (2 - B.speed) * Math.min(1, dt * 2);
  toyMove(dt);
  toyLook(TOY.x || B.x, TOY.z || B.z);
  toyTurn(dt);
}
// he looks at it as well, and there is a smile in that beard
function toyLook(x, z) {
  HB.look = TOY.held ? { x: toyAt(3, 0, 0)()[0], z: toyAt(3, 0, 0)()[2] } : { x, z };
  HB.lookT = 3;
  B.hero.p.smile = 1;
}
// she sits facing ahead, half round to what is in the water, or on her knees to the side
function toyTurn(dt) {
  const P = TOY.pip,
    A = P.userData.H.p.act,
    k = Math.min(1, dt * 5);
  P.rotation.y += ((A === 'lean' ? 1.75 : A === 'watch' ? 2.5 : Math.PI) - P.rotation.y) * k;
  P.position.x += (TOY.seat[0] + (A === 'lean' ? 0.12 : 0) - P.position.x) * k;
  P.rotation.z += ((TOY.lean || 0) * 0.2 - P.rotation.z) * Math.min(1, dt * 1.6);
}
function toyBack() {
  if (!TOY.on) return;
  const b = TOY.back;
  LOG.story.mem.witch = 1; // (only now: put the phone away halfway, and it comes again)
  saveLogSoon();
  castDrop(TOY.pip);
  scene.remove(TOY.m, TOY.b);
  for (const m of [TOY.m, TOY.b]) {
    const i = BLIGHT.list.indexOf(m);
    if (i >= 0) BLIGHT.list.splice(i, 1);
  }
  TOY.pip = TOY.m = TOY.b = null;
  TOY.on = false;
  toyBoat();
  document.body.classList.remove('toyOn');
  GD.on = null;
  TRF.g.visible = true;
  if (HERT.m) HERT.m.visible = b.hert !== false;
  B.x = b.x;
  B.z = b.z;
  B.h = b.h;
  B.y = undefined;
  B.speed = 2; // (he comes out of it still going slowly)
  B.sheet = b.sheet;
  if (b.reef !== B.reef) $('bReef').click();
  for (const g of GUST) g.on = 0;
  gustT = 8;
  WX.tod = b.tod;
  SMO.off = b.off;
  SMO.last = SPG.last = time; // (nothing else with words in it for a while)
  cam.zw = cam.z = b.zw;
  if (CUT.on) CUT.fov0 = b.fov; // (the memory had a lens of its own)
  cam.yo = 0;
  raceWind(0);
  toyMood();
  WX.wsS = WX.loc.ws;
}
// ---------- the half minute ----------
function toyTick(dt) {
  if (!TOY.on || CUT.on) return;
  const P = TOY.pip,
    T = TOY;
  T.t += dt;
  WX.tod = 0.735;
  WX.wsS = 0.25;
  B.knock = B.overT = 0;
  if (B.anchor) toggleAnchor();
  if (B.reef) $('bReef').click();
  // the sheet stays where he puts it. (At sea it creeps back by itself)
  if (Math.abs(inY()) > 0.4) T.sheet = B.sheet;
  else B.sheet = T.sheet;
  // (a flapping sail holds her back at once: letting it out is what he has to do, so it has to work)
  B.speed -= Math.max(0, B.speed - 1.6) * B.luffT * Math.min(1, dt * 1.3);
  // the buoy is solid
  {
    const bx = B.x - T.bx,
      bz = B.z - T.bz,
      q = Math.hypot(bx, bz);
    if (q < 2.9) pushBoat((bx / (q || 1)) * (2.9 - q), (bz / (q || 1)) * (2.9 - q));
  }
  // near and low (toyCam, below): a thumb still turns it
  cam.zw = 0.62;
  if (cam.idle > 1.2 && look.id === null) cam.yo += wrapA(clamp(0.5 - 0.055 * toyAhead() - 0.4 * smooth(16, 5, Math.hypot(T.bx - T.x, T.bz - T.z)), -0.12, 0.5) - cam.yo) * Math.min(1, dt * 1.6); // (it keeps the little boat in the picture, and the buoy)
  const dx = B.x - T.x,
    dz = B.z - T.z,
    d = Math.hypot(dx, dz);
  toyLook(T.x, T.z);
  toyTurn(dt);
  castLook(P, T.ph === 'lap' ? null : { x: T.x, y: 0.4, z: T.z });
  T.spd += (B.speed - T.spd) * Math.min(1, dt * 3);
  if (!T.said && T.t > 1.6) {
    T.said = 1;
    T.mine = true;
    sayNow('', lineFrom('toy.slow') || '');
    T.mine = false;
  }
  // a dark patch comes down on you, twice
  if (T.ph === 'go' && T.gust < 2 && T.t > [6, 17][T.gust]) {
    T.gust++;
    toyGust();
  }
  toyMove(dt);
  if (T.ph === 'go') {
    // too fast beside it?
    T.hot = d < 11 && (T.spd > T.fast || d < 1.6) ? T.hot + dt : 0;
    if (T.hot > 0.5) return toyTip();
    if (Math.hypot(T.bx - T.x, T.bz - T.z) < 1.9) return toyBell();
    if (T.t > T.long) return toyEnd(d < 12 ? 'lap' : 'far');
  } else if (T.ph === 'tip') {
    // he lets it out for her, and she sets it up again
    T.tt += dt;
    T.sheet = B.sheet = Math.min(1, B.sheet + dt * 1.2);
    B.speed += (1.1 - B.speed) * Math.min(1, dt * 1.6);
    if (T.tt > 2.5 && T.roll2) {
      T.roll2 = 0;
      if (T.tips > 2) return toyEnd('lap');
      whLaugh(0.3);
      castAct(P, 'cheer');
    }
    if (T.tt > 3.9) {
      T.ph = 'go';
      T.hot = -1.5;
      T.spd = B.speed;
      T.sheet = B.sOpt + 0.21;
      castAct(P, 'watch');
    }
  } else if (T.ph === 'bell') {
    B.speed += (1.4 - B.speed) * Math.min(1, dt);
    if ((T.tt += dt) > 2.6) toyEnd('bell');
  }
}
// the camera: low, off her side of the boat, looking along the way to the buoy. It holds the two of them (left) and the little boat (right) in one
// picture, and comes as close as that allows: closer when it lies under her hand, and when it is at the bell
function toyCam(dt) {
  const T = TOY,
    C = (T.cm = T.cm || { k: 1, fov: 0, p: -0.05 });
  if (CUT.on) return void (C.fov = 0);
  C.k += ((look.id === null && cam.idle > 1.2 ? 1 : 0) - C.k) * Math.min(1, dt * 2);
  const e = Math.min(1, dt * 2.2);
  C.h = C.fov ? C.h + wrapA(B.h - C.h) * Math.min(1, dt * 1.6) : B.h;
  const f = [-Math.sin(C.h), -Math.cos(C.h)],
    r = [Math.cos(C.h), -Math.sin(C.h)],
    x = B.x + r[0] * 2.8 - f[0] * 8.6,
    z = B.z + r[1] * 2.8 - f[1] * 8.6,
    y = Math.max(seaY(x, z) + 1.2, 2.75),
    yaw = (px, pz) => wrapA(Math.atan2(-(px - x), -(pz - z)) - C.h),
    a = yaw(B.x - f[0] * (T.seat[2] - 0.2) - r[0] * 0.95, B.z - f[1] * (T.seat[2] - 0.2) - r[1] * 0.95), // (his far shoulder)
    b = yaw(T.x + r[0] * 0.7, T.z + r[1] * 0.7),
    lo = Math.min(a, b),
    hi = Math.max(a, b),
    mid = (lo + hi) / 2,
    half = (hi - lo) / 2 + 0.05,
    fov = clamp((Math.atan(Math.tan(half) / camera.aspect) * 360) / Math.PI, 44, 66);
  if (!C.fov) (C.fov = fov), (C.a = mid);
  C.fov += (fov - C.fov) * e;
  C.a += (mid - C.a) * e;
  const k = smooth(0, 1, C.k),
    p = camera.position,
    q = camera.quaternion.clone();
  p.set(p.x + (x - p.x) * k, p.y + (y - p.y) * k, p.z + (z - p.z) * k);
  // (the water below them, the sky above: they are in the lower half)
  const h = C.h + C.a,
    low = Math.atan2(0.2 - y, Math.hypot(T.x - x, T.z - z)) + ((C.fov * Math.PI) / 360) * 0.56; // (the little boat never at the very bottom)
  C.p += (Math.min(-0.03, low) - C.p) * e;
  camera.lookAt(p.x - Math.sin(h) * 10, p.y + 10 * Math.tan(C.p), p.z - Math.cos(h) * 10);
  camera.quaternion.slerp(q, 1 - k);
  camera.fov += (C.fov - camera.fov) * k;
  camera.updateProjectionMatrix();
}
const toyAhead = () => -(TOY.x - B.x) * Math.sin(B.h) - (TOY.z - B.z) * Math.cos(B.h);
function toyGust() {
  const g = GUST[0],
    wx = Math.sin(TOY.wf),
    wz = Math.cos(TOY.wf),
    s = 6;
  Object.assign(g, { on: 1, life: 0, T: 13, r: 30, x: B.x + TOY.f[0] * 2.4 * s - wx * 7.5 * s, z: B.z + TOY.f[1] * 2.4 * s - wz * 7.5 * s });
}
function toyTip() {
  const T = TOY;
  T.ph = 'tip';
  T.tt = 0;
  T.tips++;
  T.roll2 = 1;
  splash(T.x, T.z, 0.45);
  thud(0.12);
  castAct(T.pip, 'lean');
}
function toyBell() {
  TOY.ph = 'bell';
  TOY.tt = 0;
  TOY.ring = 1;
  castAct(TOY.pip, 'cheer');
  whLaugh(0.3);
  for (const [d, f] of [[0, 1180], [420, 1180], [900, 1175]]) setTimeout(() => ping(f), d);
}
// where the little boat is, and how it lies
function toyMove(dt) {
  const T = TOY,
    m = T.m;
  // the buoy nods, harder when it has been touched
  T.b.position.set(T.bx, seaY(T.bx, T.bz), T.bz);
  T.ring = Math.max(0, T.ring - dt * 0.35);
  T.b.rotation.set(0.06 * Math.sin(time * 1.1) + 0.2 * T.ring * Math.sin(time * 6), 0.4, 0.07 * Math.sin(time * 0.9 + 1) + 0.16 * T.ring * Math.cos(time * 5.2));
  if (T.held) {
    // in her lap, and then over the side with her hands
    const k = T.pip.userData.H.p.act === 'lean' ? smooth(0, 1, T.pip.userData.H.p.at / 1.2) : 0,
      s = T.seat,
      p = toyAt(s[0] + T.lap[2] + (1.62 - s[0] - T.lap[2]) * k, s[1] + T.lap[0] + (0.5 - s[1] - T.lap[0]) * k + 0.25 * Math.sin(k * Math.PI), s[2] - T.lap[1] * (1 - k) - 0.1 * k)();
    m.position.set(p[0], p[1], p[2]);
    m.rotation.set(0, B.h + 0.25 * (1 - k), 0.1);
    m.scale.setScalar(0.4 + (T.size - 0.4) * k);
    return;
  }
  m.scale.setScalar(T.size * (1 + (T.big - 1) * smooth(0, 5, toyAhead())));
  const ux = T.bx - T.x,
    uz = T.bz - T.z,
    D = Math.hypot(ux, uz) || 1;
  // how far she is ahead of it (metres along the way to the buoy): it waits a little, and hurries a little
  const lead = ((B.x - T.x) * ux + (B.z - T.z) * uz) / D;
  let v = clamp(2.1 + 0.45 * (lead + 1.2), 0.8, 3.0);
  if (T.ph === 'tip') {
    // flat on the water, it drifts in under her hand
    const p = toyAt(1.6, 0, T.seat[2] - 0.15)(),
      k = Math.min(1, dt * (T.roll2 ? 3 : 0.6));
    T.x += (p[0] - T.x) * k + T.f[0] * B.speed * dt * (1 - k);
    T.z += (p[2] - T.z) * k + T.f[1] * B.speed * dt * (1 - k);
    v = 0;
  } else if (T.ph === 'bell') v = 0;
  T.v += (v - T.v) * Math.min(1, dt * 1.5);
  if (T.v > 0.01) {
    // it keeps about three metres off her side, and wanders
    const a = Math.atan2(-ux, -uz),
      rx = Math.cos(a),
      rz = -Math.sin(a),
      side = (T.x - B.x) * rx + (T.z - B.z) * rz,
      near = Math.hypot(T.x - B.x, T.z - B.z) < 9 && D > 9 ? clamp((3.0 - side) * 0.35, -0.5, 0.7) : 0,
      w = near + (D > 9 ? 0.25 * Math.sin(time * 0.9) : 0);
    T.x += ((ux / D) * T.v + rx * w) * dt;
    T.z += ((uz / D) * T.v + rz * w) * dt;
    T.hd = Math.atan2(-((ux / D) * T.v + rx * w), -((uz / D) * T.v + rz * w));
  }
  const y = seaY(T.x, T.z);
  T.hh = T.hh === undefined ? T.h : T.hh + wrapA((T.hd === undefined ? T.h : T.hd) - T.hh) * Math.min(1, dt * 2);
  T.roll += ((T.ph === 'tip' && T.roll2 ? 1.5 : 0.16 + 0.1 * Math.sin(time * 2.3) + 0.35 * (B.gB || 0)) - T.roll) * Math.min(1, dt * (T.ph === 'tip' ? 6 : 3));
  m.position.set(T.x, y - 0.02 + 0.03 * Math.sin(time * 2.9), T.z);
  m.rotation.set(0.1 * Math.sin(time * 1.9), T.hh, T.roll);
  // a thread of foam behind it
  if (T.v > 0.8 && (T.wk = (T.wk || 0) - dt) < 0) {
    T.wk = 0.28;
    splash(T.x - (ux / D) * 0.5, T.z - (uz / D) * 0.5, 0.06);
  }
}
// ---------- the end of it ----------
function toyEnd(how) {
  const T = TOY,
    P = T.pip,
    s = T.seat;
  T.ph = 'end';
  T.end = how;
  T.dn = 0;
  lineEl.style.opacity = 0;
  castLook(P, null);
  if (how === 'lap') T.held = 1;
  castAct(P, how === 'lap' ? 'lap' : 'cheer');
  const two = toyAt(2.1, 1.95, -1.75),
    look = toyAt(0.05, 1.2, s[2]),
    slow = dt => {
      B.sheet = T.sheet;
      B.speed += (1.8 - B.speed) * Math.min(1, dt);
      if (T.on) toyMove(dt), toyTurn(dt);
      const p = toyAt(3, 0, 0.6)();
      HB.look = { x: p[0], z: p[2] };
      HB.lookT = 6;
      B.hero.head.rotation.x = -0.42 * (T.dn = Math.min(1, (T.dn || 0) + dt)); // (down, at whoever is there)
      B.hero.p.smile = T.on ? 1 : 0;
    };
  two.who = B.hero; // (the sail is left out of the picture: ui/cutscene.js, cutAboard)
  cutPlay(
    [
      {
        cut: 'none', grade: 'gold', lens: [30, 26], shake: 0.1, sail: true, hush: 0.5, min: 3, tick: slow,
        from: cutFace(P, { d: 2.5, a: 0.45, h: 0.05 }), look: cutEyes(P, -0.12)
      },
      {
        // she leans on him. He looks at her
        cut: 'none', grade: 'gold', lens: 34, shake: 0, sail: true, hush: 0.85, min: 4.2, tick: slow, from: two, look,
        on: () => {
          if (how !== 'lap') castAct(P, 'sit');
          T.lean = 1;
          pipSong({ v: 0.03, phrases: 1, step: 0.4, pan: 0.2 });
        }
      },
      {
        // the same picture, tonight
        cut: 'none', lens: [34, 31], shake: 0, sail: true, hush: 1, min: 6.5, tick: slow, from: two, look, lines: ['', (LINES.sec['toy.after'] || [''])[0]], on: () => (toyBack(), toyBare(true))
      }
    ],
    () => {
      toyBack(); // (tapped through? Then now)
      toyBare(false);
      const f = T.done;
      T.done = null;
      f && f();
    }
  );
}
// aboard the pirate sloop the last picture is his own cap, and the guns are left out of it (they stand in front of the seat)
function toyBare(on) {
  TOY.bare = on;
  if (!PIRG.on) return;
  for (const g of PIRG.guns) g.visible = !on;
  pirateHat();
}
GUARD_DEFS.toy = { title: '', sub: '', note: '', tick: toyTick };
{
  const st = document.createElement('style');
  // nothing on the screen but the sea (and the ring under your thumb)
  st.textContent =
    'body.toyOn :is(#seaPill,#markPin,#evPin,#qhud,#coin,#rankB,#hint,#place,#seaName,#wind,#spd,#tideL,#trim,#comp,#devB,.compass,.seaPill,.seaPop,.rb){display:none!important}';
  document.head.append(st);
}
TOY.seat = [0.46, 0.92, B.hero ? B.hero.g.position.z : 1.6]; // (beside him on the bench)
TOY.lap = [-0.1, 0.36, 0.17]; // (the toy on her knees: how high above the seat, how far forward, how far out: her face stays free)
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(['The toy boat (memory)', () => { devStop(); LOG.story.keep.witch = LOG.story.keep.witch || 1; herThings(); toyPlay(); }]);
