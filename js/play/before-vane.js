// =====================================================================
//  BEFORE THE REGATTA: minutes 15 to 30 of a new voyage (v2.312). After Bertel's crate and the King's cutter
//  (play/first-job.js) the old list went on: one more island, one more job, then Vane. Between the cutter and the next
//  thing a robot sailed four minutes with nothing (a person: eight), the first upgrade waited at Zoutmond until just
//  before the race, and the Admiral was a name on a card until the starting line. So:
//    - ADMIRAL VANE GOES BY, once, before you have raced her: her blue cutter comes up from astern, passes close by
//      as if you were moored, and eases her sheet a little way ahead. Hang on in her wake for 20 seconds and she looks
//      round, once. Then she is gone. (An event like the others, SEV_KINDS.vanePass, but never from the deck:
//      it is called here, on the first stretch of open water after the second island, or five minutes after the crate.)
//    - the planned moments of the first quarter of an hour (play/opening.js) do not start from nothing after the cutter
//    - (elsewhere: any carpenter in the Kingdoms sheathes in copper, boat/hull.js; one line for what is left to do, play/next-step.js)
//  For a new sailor only: a save from before v2.311 (LOG.firstOld) has met her, or will at the regatta.
//  LOG.firstVane: 0 not yet · 1 she went by · 2 you held her wake.   DEV, Your opinion, "Vane goes by".   Test: tests/before-vane.js
// =====================================================================
saveDefaults({ firstVane: 0 });
const VPS = { cd: 0, p: new THREE.Vector3() };
SEV_KINDS.vanePass = {
  w: 0,
  ok: () => false,
  pin: S => ({ x: S.x, z: S.z, name: 'Admiral Vane' }),
  spawn() {
    const h = B.h,
      fx = -Math.sin(h),
      fz = -Math.cos(h),
      wind = Math.sign(-fz * -Math.sin(WIND.wf) + fx * -Math.cos(WIND.wf)) || 1, // (windward: WIND.wf is the heading straight into the wind)
      // the side on which you will see her: under sail the camera leans, your boat stands to one side of the picture and the
      // other side is open water. She comes up on the open side (straight behind you: to windward)
      P = VPS.p,
      bx = P.set(B.x, 3.2, B.z).project(camera).x,
      rx0 = P.set(B.x - fz * 5, 3.2, B.z + fx * 5).project(camera).x - bx, // (which way your right-hand side lies in the picture)
      side = Math.abs(bx) > 0.08 && Math.abs(rx0) > 1e-4 ? Math.sign(rx0) * (bx < 0 ? 1 : -1) : wind,
      // (close: on a phone held upright the picture is narrow, and 24 m off she was past before she was seen)
      ox = -fz * side * 11,
      oz = fx * side * 11;
    // her whole way must be water
    for (let d = -160; d <= 420; d += 35) if (groundH(B.x + fx * d + ox, B.z + fz * d + oz) > -2.5) return null;
    const { m, sail, pen, jib } = cutterShip(), // (her cutter of the regatta: boat/ship-build.js)
      fig = castFigure('vane');
    fig.position.set(0.42, 0.75, 2.55);
    fig.rotation.y = Math.PI;
    castAct(fig, 'helm');
    m.add(fig);
    SEV.g.add(m);
    LOG.firstVane = LOG.firstVane || 1;
    saveLogSoon();
    return { M: { m, sail, pen, jib, fig }, x: B.x - fx * 150 + ox, z: B.z - fz * 150 + oz, h, fx, fz, side, ph: 0, hold: 0, life: 120, v: 0 };
  },
  tick(S, dt) {
    const along = (S.x - B.x) * S.fx + (S.z - B.z) * S.fz, // (how far she is ahead of you, on her course)
      d = dist2(S.x, S.z);
    // how fast you really go along her course, over the ground: a current or leeway carries you and not her, and she must not
    // run away from you because of it (in the King's Run she was 100 m ahead in fifteen seconds at the same speed through the water)
    if (S.bx !== undefined && dt > 0) {
      const g = Math.max(0, Math.min(30, ((B.x - S.bx) * S.fx + (B.z - S.bz) * S.fz) / dt));
      S.vg = S.vg === undefined ? g : S.vg + (g - S.vg) * Math.min(1, dt * 2);
    }
    S.bx = B.x;
    S.bz = B.z;
    const vB = Math.max(3, S.vg === undefined ? B.speed || 0 : S.vg);
    let v;
    if (S.ph === 0) {
      // coming up from astern, and past
      v = vB + 6.5;
      if (along > -12 && !S.told) {
        S.told = 1;
        say('', 'A blue cutter goes by as if you were moored. Admiral Vane. She does not look round.');
      }
      if (along > 14) {
        S.ph = 1;
        S.pace = vB;
        hint('she eases her sheet · hang on in her wake');
      }
    } else if (S.ph === 1) {
      // a little way ahead she eases her sheet: can you hang on?
      // (she sails what you were sailing, and a little more: keep her going as she went and you stay with her; let her fall off and she is gone)
      S.pace += (vB - S.pace) * Math.min(1, dt / 4);
      v = S.pace + 0.35;
      S.t1 = (S.t1 || 0) + dt;
      if (d < 80 && along > 0) S.hold += dt;
      if (along < 6) v = Math.max(v, vB + 0.6); // (she is not passed)
      if (S.hold > 20) {
        LOG.firstVane = 2;
        saveLogSoon();
        say('', 'You hang on in her wake. She looks round, once. Then her sheet comes in, and she is gone.');
        S.ph = 2;
      } else if (d > 120 || S.t1 > 45) S.ph = 2;
    } else v = vB + 8; // gone
    S.v += (v - S.v) * Math.min(1, dt * (!S.v ? 99 : S.ph === 1 ? 3 : 1.2));
    S.x += S.fx * S.v * dt;
    S.z += S.fz * S.v * dt;
    // she keeps station where you can see her. Coming up: 11 m off your side (a current or your leeway set you sideways, and she
    // was 24 m off when she came past). Once she is level: beside your boat IN THE PICTURE, not off its edge and not behind your
    // sail, wherever the camera happens to hang (it leans to one side under sail, and on a phone held upright the picture is narrow).
    // She only slides sideways for it, 2.5 m/s at the most, between 6 and 22 m off; with your thumb on the picture she leaves it be.
    if (S.ph < 2) {
      const rx = -S.fz,
        rz = S.fx,
        lat = (S.x - B.x) * rx + (S.z - B.z) * rz;
      let go = Math.max(-2.2, Math.min(2.2, (S.side * 11 - lat) * 0.8));
      if (along > -4 && cam.idle > 2) {
        const q = VPS.p.set(S.x, 3.2, S.z).project(camera),
          qx = q.x,
          bx = VPS.p.set(B.x, 3.2, B.z).project(camera).x,
          dx = VPS.p.set(S.x + rx, 3.2, S.z + rz).project(camera).x - qx, // (which way a metre to her right moves her in the picture)
          sg = Math.abs(bx) > 0.08 ? (bx < 0 ? 1 : -1) : Math.sign(qx - bx) || 1, // (the open side of the picture; she may cross ahead of your bow for it)
          want = Math.abs(qx) > 0.72 ? -Math.sign(qx) : Math.abs(qx - bx) < 0.38 || Math.sign(qx - bx) !== sg ? sg : 0;
        go = q.z < 1 && Math.abs(dx) > 1e-4 ? want * Math.sign(dx) * 2.5 : 0;
        // (never into you, never out of reach; well ahead of you she may cross your bow)
        const al = Math.abs(lat + go * dt);
        if ((al < 6 && along < 12 && al < Math.abs(lat)) || (al > 22 && al > Math.abs(lat))) go = 0;
      }
      S.x += rx * go * dt;
      S.z += rz * go * dt;
    }
    // her cutter on the water, as in the regatta: heel with the wind, the sails on the lee side
    const rel = wrapA(S.h - WIND.wf),
      ls = -Math.sign(rel) || 1,
      M = S.M;
    M.m.position.set(S.x, seaY(S.x, S.z) - 0.15, S.z);
    M.m.rotation.set(0.04 * Math.sin(time * 1.3), S.h, -Math.sign(rel) * Math.min(0.3, 0.1 + 0.1 * WIND.ws));
    M.sail.rotation.y += (ls * Math.max(0.15, Math.min(1.25, Math.abs(rel) * 0.5)) - M.sail.rotation.y) * Math.min(1, dt * 4);
    M.sail.scale.x = ls * (1 + 0.06 * Math.sin(time * 3)) || 0.01;
    M.jib.scale.x = ls;
    M.pen.rotation.y = 0.4 * Math.sin(time * 6);
    if (Math.random() < dt * 1.5) splash(S.x + S.fx * 3.4, S.z + S.fz * 3.4, 0.05);
    return (S.ph === 2 && d > 330) || S.t > S.life || groundH(S.x + S.fx * 30, S.z + S.fz * 30) > -1.5;
  },
  end() {}
};
// when she comes
const vpsDue = () =>
  !LOG.firstOld && !LOG.firstVane && LOG.open === 1 && !LOG.vane.won && (LOG.first >= 2 || (LOG.first === 0 && regMissions() >= 1)) && !fjToll() && (seaNeed('king') === 0 || (LOG.clock || 0) - (LOG.firstT || 0) > 300);
SEA_TICKS.push(dt => {
  if (LOG.firstOld || (LOG.open || 1) > 1) return;
  // (after the cutter the planned moments are not three minutes of sailing away: the first comes within one)
  if (LOG.first >= 2 && !fjToll() && LOG.story.beat === 0 && LOG.story.beatT < 100) LOG.story.beatT = 100;
  VPS.cd -= dt;
  if (VPS.cd > 0 || !vpsDue()) return;
  VPS.cd = 3;
  if (dirBusy() || SEV.cur || HBR.e || (B.speed || 0) < 3 || DIR.quiet < 20 || ISL.some(e => islNear(e, B.x, B.z, 180))) return;
  sevForce('vanePass');
});
// ---------- DEV: she goes by now (play/dev-opinion.js) ----------
// open water in the Kingdoms with 700 m of room ahead on heading h (for the one tap, and for the test)
function vpsRoom(h) {
  const fx = -Math.sin(h),
    fz = -Math.cos(h);
  for (const r of [650, 850, 500, 1050])
    for (let a = 0; a < 12; a++) {
      const x = Math.sin((a * TAU) / 12) * r,
        z = Math.cos((a * TAU) / 12) * r;
      let ok = true;
      for (let d = -200; d <= 700 && ok; d += 40) ok = groundH(x + fx * d, z + fz * d) < -4 && !ISL.some(e => islNear(e, x + fx * d, z + fz * d, 150));
      if (ok) return { x, z };
    }
  return { x: 0, z: -620 };
}
function vpsDev() {
  devShut();
  $('pnl').style.display = 'none';
  HBR.e = null;
  sevClear();
  B.h = WIND.wf + 1.9; // (a broad reach)
  const p = vpsRoom(B.h);
  B.x = p.x;
  B.z = p.z;
  B.speed = 5;
  setTimeout(() => {
    if (!sevForce('vanePass')) hint('no room for her here · sail on a little and try again');
  }, 2500); // (the camera has to come round first: she picks her side by it)
}
