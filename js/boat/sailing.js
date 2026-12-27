// ---------- sailing (Act IV's model: wind polar, no-go zone, self-tending boom; plus gusts, currents, anchor) ----------
let time = 0;
function toggleAnchor() {
  B.anchor = !B.anchor;
  $('bAnchor').classList.toggle('on', B.anchor);
  thud(0.25);
}
$('bAnchor').onclick = toggleAnchor;
// the sail corners and a few small lists, made once (fresh ones every frame were garbage for the collector)
const SAILC = {
  mt: [0, 1.0, 0.12],
  mh: [0, 6.3, 0.1],
  mc: [0, 1.0, 2.5],
  jt: [0, 1.32, -3.35],
  jh: [0, 5.3, -0.05],
  jc: [0, 1.15, -0.12],
  fw: [0, 0],
  fl: [0, 0],
  ss: [2.2, 1.1, 0, -1, -2]
};
function sailUpdate(dt, held) {
  const S = D.sail;
  // the wind: where you set it, wandering a little; stronger or weaker with the mood of the water
  WIND.wf = WX.loc.wf + (typeof windShift === 'function' ? windShift(dt) : 0);
  WIND.ws = WX.loc.ws * MC.wind * (typeof squallK === 'function' ? squallK() : 1);
  // (always a breath left to steer by, except in the Sleeping Sea, where lying still is the point)
  WIND.ws = Math.max(WIND.ws, typeof SPEC !== 'undefined' && SPEC.sea === 'sleep' ? 0.08 : 0.3);
  if (typeof raceWind === 'function') raceWind(dt); // a race holds its own fair wind
  if (typeof insideWind === 'function') insideWind(dt); // between the cliffs of an island: a breath (play/inside.js)
  const wx = Math.sin(WIND.wf),
    wz = Math.cos(WIND.wf); // the way the wind blows
  // gusts roll down the wind; inside one, the boat lifts and speeds up
  gustT -= dt * S.gustFreq;
  if (gustT < 0) {
    gustT = 5 + Math.random() * 9;
    const g = GUST.find(q => !q.on);
    if (g) {
      const al = 140 + Math.random() * 120,
        la = (Math.random() - 0.5) * 160;
      g.on = 1;
      g.x = B.x - wx * al - wz * la;
      g.z = B.z - wz * al + wx * la;
      g.r = 32 + Math.random() * 26;
      g.T = 22 + Math.random() * 10;
      g.life = 0;
      // under way, they are aimed at where you will be, not at where you are (a fast boat had always just left): a dark patch
      // comes down across your course, a little to one side or the other. Steer for it. In a blow they fall where they like
      if (B.speed > 2.5 && !B.anchor && !held && WX.loc.ws < 0.95) {
        const tm = 8 + Math.random() * 6,
          off = (Math.random() - 0.5) * 95,
          fx = -Math.sin(B.h),
          fz = -Math.cos(B.h);
        g.x = B.x + fx * B.speed * tm - fz * off - wx * 7.5 * tm;
        g.z = B.z + fz * B.speed * tm + fx * off - wz * 7.5 * tm;
        g.T = 19 + Math.random() * 6;
      }
    }
  }
  let inG = 0;
  GUST.forEach((g, i) => {
    const u = SU.uGu.value[i];
    if (!g.on) {
      u.w = 0;
      return;
    }
    g.life += dt;
    g.x += wx * 7.5 * dt;
    g.z += wz * 7.5 * dt;
    const k = smooth(0, 3, g.life) * smooth(g.T, g.T - 4, g.life);
    if (g.life > g.T) g.on = 0;
    u.set(g.x, g.z, g.r, k);
    if (Math.hypot(B.x - g.x, B.z - g.z) < g.r * 0.85) inG = Math.max(inG, k);
  });
  const wasG = B.gB;
  B.gB += (inG - B.gB) * Math.min(1, dt * 1.6);
  if (inG > 0.5 && wasG < 0.15 && B.gB >= 0.15) thud(0.12);
  B.lean += ((held ? 0 : inX()) - B.lean) * Math.min(1, dt * 13);
  const NG = S.nogo,
    rel0 = wrapA(B.h - WIND.wf),
    wfE = WIND.wf - Math.sign(rel0 || 1) * 0.3 * B.gB * S.gustStr;
  const pol = a => polar(a, NG);
  // sail area: reefed she carries less. Too much sail for the wind and she heels hard, fights the helm and rounds up
  B.reefK += ((typeof DOCK !== 'undefined' && DOCK.furl ? 1.3 : B.reef ? 1 : 0) - B.reefK) * Math.min(1, dt * 2.5); // (at a harbour the sail comes down: play/dock.js)
  const area = 1 - 0.42 * B.reefK,
    drive = WIND.ws * (1 + 0.85 * S.gustStr * B.gB) * area * (1 - 0.85 * B.luffT) * (1 + 0.3 * B.stall),
    a0 = Math.abs(rel0);
  B.over += ((B.anchor || held ? 0 : Math.max(0, drive - 1.02)) - B.over) * Math.min(1, dt * 2);
  const roundUp = a0 > NG && a0 < 2.3 && B.knock <= 0 ? -Math.sign(rel0) * Math.min(1.1, B.over * 1.6) : 0;
  B.hv += (-B.lean * S.turn * (B.knock > 0 ? 0.2 : 1) + roundUp - B.hv) * Math.min(1, dt * 6);
  B.h += B.hv * dt;
  B.knockCd -= dt;
  if (B.knock > 0) {
    B.knock -= dt;
    if (B.knock <= 0) B.knockCd = 7;
  } else if (B.over > 0.5 && a0 > 0.9 && a0 < 2.2 && B.knockCd < 0 && !(typeof CRS !== 'undefined' && CRS.on)) {
    B.overT += dt;
    if (B.overT > 5) {
      B.overT = 0;
      B.knock = 3.4;
      thud(0.8);
      if (time - CAP.lastKnock < 45 || (WIND.ws > 1.3 && !B.reef))
        setTimeout(() => capsize('knocked flat'), 900);
      CAP.lastKnock = time;
      hint('knocked flat \u00b7 too much sail for this wind \u00b7 tap Reef');
      if (navigator.vibrate)
        try {
          navigator.vibrate(160);
        } catch (e) {}
    }
  } else B.overT = Math.max(0, B.overT - dt);
  // (the sail says it first: it shakes, she lies over and drinks at the lee rail. Words only if that goes on)
  B.overS = B.over > 0.2 && !B.reef ? (B.overS || 0) + dt : 0;
  if (B.overS > 4 && !B.told) {
    B.told = 1;
    hint('too much wind for all that canvas \u00b7 tap Less sail');
  }
  // the upwind groove: the best angle to climb against the wind sits just outside the no-go zone.
  // Let go of the helm near it and she settles onto it by herself, and follows the wind as it shifts
  const aS = NG + 0.1;
  {
    const r1 = wrapA(B.h - wfE),
      d1 = Math.abs(r1) - aS;
    if (!B.anchor && !held && B.knock <= 0 && Math.abs(d1) < 0.17 && Math.abs(B.lean) < 0.15 && B.speed > 1.2)
      B.h += wrapA(Math.sign(r1 || 1) * aS - r1) * Math.min(1, dt * 2.4);
  }
  const rel = wrapA(B.h - wfE),
    ar = Math.abs(rel),
    want = rel > 0.06 ? -1 : rel < -0.06 ? 1 : B.side;
  // held in the groove she charges up: a kick when she locks in, then a boost that builds while you keep her there
  // the sheet: how far the sail is let out. Every wind angle has one right setting. Too far out and the sail luffs and loses its pull
  // (which is also how you spill a gust); too far in and it stalls: she heels, slips sideways and slows. Push the stick up to ease, pull down to trim in
  const sOpt = smooth(NG, 2.7, ar),
    yIn = held || B.anchor ? 0 : inY();
  if (Math.abs(yIn) > 0.4) {
    B.sheet = clamp(B.sheet + ((Math.sign(yIn) * (Math.abs(yIn) - 0.4)) / 0.6) * dt * 0.85, 0, 1);
    if (!B.toldSheet) B.toldSheet = 2;
  } else {
    const e = sOpt - B.sheet,
      dead = 0.13 * (1 - S.trimHelp);
    if (Math.abs(e) > dead)
      B.sheet += Math.sign(e) * Math.min(Math.abs(e) - dead, dt * (0.1 + 2.2 * S.trimHelp * S.trimHelp));
  }
  const te = B.sheet - sOpt;
  B.sOpt = sOpt;
  B.luffT += (smooth(0.07, 0.36, te) - B.luffT) * Math.min(1, dt * 6);
  B.stall += (smooth(0.09, 0.5, -te) - B.stall) * Math.min(1, dt * 4);
  const perfect = Math.abs(te) < 0.06 && !B.anchor && !held && B.speed > 1.5 && ar > NG;
  B.trimK += ((perfect ? 1 : 0) - B.trimK) * Math.min(1, dt * (perfect ? 1.2 : 4));
  // set just right and kept there, she starts to sing: worth more the longer you hold it (boat/sweet-trim.js)
  B.sweet = clamp((B.sweet || 0) + (B.trimK > 0.8 ? dt / 7 : -dt / 2.5), 0, 1);
  if (!B.toldSheet && time > 25 && Math.abs(te) > 0.1 && !B.anchor && !held) {
    B.toldSheet = 1;
    hint('sail trim \u00b7 stick up eases the sail, down pulls it in \u00b7 put the marker on the gold line and hold it there');
  }
  const locked =
    !B.anchor && !held && B.knock <= 0 && Math.abs(ar - aS) < 0.075 && B.speed > 1.2 && te < 0.16;
  B.lockCd -= dt;
  if (locked && !B.lock) {
    if (B.lockCd < 0) {
      B.speed += 0.45;
      ping(740);
      if (navigator.vibrate)
        try {
          navigator.vibrate(20);
        } catch (e) {}
    }
    B.lockCd = 3;
  }
  B.lock = locked;
  {
    const pw = B.point;
    B.point = clamp(B.point + (locked ? dt / 1.6 : -dt / 0.45), 0, 1);
    if (pw < 1 && B.point >= 1) {
      ping(988);
      if (navigator.vibrate)
        try {
          navigator.vibrate([15, 40, 15]);
        } catch (e) {}
    }
  }
  if (!B.toldUp && ar < 1.15 && !B.anchor && !held && time > 12) {
    B.toldUp = 1;
    hint('upwind \u00b7 put the wind arrow on a green mark for a boost');
  }
  if (want !== B.side) {
    B.side = want;
    if (B.speed > 1.5) thud(0.18);
  }
  B.boom +=
    (B.side * Math.min(0.14 + 1.2 * B.sheet, Math.max(0.14, ar - 0.02)) - B.boom) * Math.min(1, dt * 5);
  // the sails: slack and flapping with no wind in them (head to wind, at anchor, becalmed); the moment they catch, they snap taut and hold a clean curve
  const down = B.anchor ? 1 : 0,
    calm = smooth(0.2, 0.06, WIND.ws),
    luff = Math.max(B.anchor ? 0.55 : smooth(NG + 0.06, NG - 0.1, ar), calm * 0.7, B.luffT),
    fill = (1 - 0.9 * luff) * (1 - 0.6 * down);
  if (fill > 0.8 && B.fillP <= 0.8 && !B.anchor) {
    B.pop = 1;
    if (B.speed > 0.5) thud(0.14);
  }
  B.fillP = fill;
  B.pop = Math.max(0, B.pop - dt * 3.5);
  B.belly +=
    (B.side * 0.62 * fill * (1 + 0.2 * B.grv + 0.3 * B.pop) - B.belly) *
    Math.min(1, dt * (fill > 0.5 ? 10 : 4));
  sailsMove(dt, fill, luff, smooth(0.05, 0.5, B.over)); // boat/sail-cloth.js
  // the groove: a full sail at a good angle. The sail brightens and she heels
  const good = !B.anchor && (locked || perfect || (pol(ar) > 0.93 && B.speed > 2.5 && Math.abs(te) < 0.12));
  B.grv += ((good ? 1 : 0) - B.grv) * Math.min(1, dt * (good ? 1.4 : 2.5));
  B.sailMat.color.copy(B.sailBase).multiplyScalar(0.93 + 0.07 * B.grv);
  B.sailMat.color.g *= 0.985 + 0.015 * B.grv;
  B.sailMat.color.b *= 0.95 + 0.05 * B.grv;
  // power: what the sail gives. Off the wind in a blow she flies; on the wind with too much sail she staggers
  const eff =
    drive <= 1.02 ? drive : ar > 2.0 ? Math.min(drive, 1.7) : Math.max(0.55, 1.02 - 0.5 * (drive - 1.02));
  // surfing: when her bow drops down the face of a wave she takes off
  // surfing: how steeply she is running downhill right now (the push itself comes from the slope, further down)
  const surf = smooth(0.035, 0.16, -B.pitch) * smooth(3.5, 6.5, B.speed);
  B.surf += (surf - B.surf) * Math.min(1, dt * (surf > B.surf ? 3 : 1.2));
  // flow: keep her fast (gusts caught, waves surfed, a steady groove) and she finds a little more
  {
    const hot = B.gB > 0.4 || B.surf > 0.18 || B.point > 0.95 || B.trimK > 0.9,
      ok = B.grv > 0.8 && B.speed > 4;
    B.flow = clamp(B.flow + dt * (hot ? 0.05 : ok ? 0.02 : -0.06), 0, 1);
  }
  const sp =
    B.anchor || held
      ? 0
      : B.knock > 0
        ? 0.6
        : S.speed *
          eff *
          pol(ar) *
          (1 + 0.06 * B.grv) *
          (1 + 0.12 * B.flow) *
          (1 + 0.15 * B.point) *
          (1 - 0.45 * B.stall) *
          (1 + 0.07 * B.trimK) *
          (1 + TUNE.sweetTrim * (B.sweet || 0));
  // the sail pulls her toward the speed it can give; the slope of the sea adds gravity: she labours up the face of a swell and runs away down the back
  B.speed +=
    (sp * hungerFactor() * (typeof shipSpeedK === 'function' ? shipSpeedK() : 1) - B.speed) *
    Math.min(1, dt * (sp > B.speed ? 1.05 : B.anchor ? 1.4 : B.pitch < -0.03 ? 0.16 : 0.55));
  if (!B.anchor && !held) B.speed = Math.max(0, B.speed - 9.81 * B.pitch * 0.85 * dt + 0.9 * B.surf * dt);
  // a surf ride: stay on the face of the wave and it keeps paying; the longest ride is kept in the log
  if (B.surf > 0.45) {
    B.ride += dt;
  } else {
    if (B.ride > 2.5) {
      if (B.ride > (LOG.surf || 0)) {
        LOG.surf = +B.ride.toFixed(1);
        if (SET.praise === true) say('', 'Longest surf yet: ' + LOG.surf + ' seconds on one wave.');
      }
      ping(700 + 60 * Math.min(8, B.ride));
    }
    B.ride = 0;
  }
  // deep in the trough of a big swell the crests steal her wind
  if (WV.big > 1.2) {
    const tr = smooth(-0.15, -0.75, B.y / WV.big) * smooth(1.2, 3, WV.big);
    WIND.ws *= 1 - 0.4 * tr;
  }
  let vx = -Math.sin(B.h) * B.speed,
    vz = -Math.cos(B.h) * B.speed;
  // currents carry her (hardly at all once the anchor is down)
  let ci = 0;
  for (const o of D.objs) {
    if (o.t !== 'current') continue;
    const a = (o.dir * Math.PI) / 180,
      k =
        smooth(o.r, o.r * 0.6, Math.hypot(B.x - o.x, B.z - o.z)) * o.str * S.current * (B.anchor ? 0.05 : 1);
    vx += Math.sin(a) * k;
    vz += -Math.cos(a) * k;
    if (ci < 4) {
      SU.uCu.value[ci].set(o.x, o.z, o.r, o.str * S.current);
      SU.uCuD.value[ci].set(Math.sin(a), -Math.cos(a));
      ci++;
    }
  }
  if (typeof insideFlow === 'function') {
    // (the stream of a river inside an island: play/inside.js)
    ci = insideFlow(SAILC.fl, SU.uCu.value, SU.uCuD.value, ci);
    vx += SAILC.fl[0] * (B.anchor ? 0.05 : 1);
    vz += SAILC.fl[1] * (B.anchor ? 0.05 : 1);
  }
  for (; ci < 4; ci++) SU.uCu.value[ci].z = 0;
  B.lx = B.x;
  B.lz = B.z; // where she was before this frame's move (thin walls: see below)
  if (!held) {
    seaFlow(B.x, B.z, _fl2);
    const fk = B.anchor ? 0.25 : 0.6;
    B.x += (vx + _fl2[0] * fk) * dt;
    B.z += (vz + _fl2[1] * fk) * dt;
  }
  // land and rocks are solid: she slides off and loses way
  B.hitCd -= dt;
  const fw = SAILC.fw;
  fw[0] = -Math.sin(B.h);
  fw[1] = -Math.cos(B.h);
  for (let si = 0; si < 5; si++) {
    const s = SAILC.ss[si];
    const x = B.x + fw[0] * s,
      z = B.z + fw[1] * s,
      g = groundH(x, z);
    if (g > -0.8) {
      const gx = (groundH(x + 1, z) - groundH(x - 1, z)) / 2,
        gz = (groundH(x, z + 1) - groundH(x, z - 1)) / 2,
        gl0 = Math.hypot(gx, gz);
      // on the flat top of a thin wall (a breakwater, a quay) there is no slope to slide off: step back to where she was
      if (gl0 < 0.35 && B.lx !== undefined) {
        B.x = B.lx;
        B.z = B.lz;
        bump();
        break;
      }
      const gl = gl0 || 1,
        pu = Math.min(1.5, (g + 0.8) / Math.max(0.15, gl));
      B.x -= (gx / gl) * pu;
      B.z -= (gz / gl) * pu;
      bump();
    }
    // (both lists walked in place: joining them made a fresh array five times a frame)
    for (let li = 0; li < 2; li++) {
      const LST = li ? STACKS : ROCKS;
      for (let ri = 0; ri < LST.length; ri++) {
        const e = LST[ri],
          dx = x - e.o.x,
          dz = z - e.o.z,
          rr = e.o.s * 1.35 + 0.9;
        if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
        const d = Math.hypot(dx, dz);
        if (d < rr) {
          B.x += (dx / (d || 1)) * (rr - d);
          B.z += (dz / (d || 1)) * (rr - d);
          bump();
        }
      }
    }
  }
  B.heel +=
    (B.lean * 0.15 -
      B.side *
        (0.1 * (B.speed / 9) * (1 + 0.7 * B.grv) +
          0.55 * Math.min(1, B.over) +
          0.22 * B.stall * Math.min(1.2, WIND.ws) +
          (B.knock > 0 ? 1.1 : 0)) -
      clamp(B.hv, -1.2, 1.2) * 0.2 -
      B.heel) *
    Math.min(1, dt * (B.knock > 0 ? 4 : 2));
  // she rides the water like a float on a spring: smooth up and down even in big seas (a speed limit made
  // her move at a fixed rate and then stop dead, which read as jerks), and a teleport snaps her straight there
  {
    const yw = seaY(B.x, B.z),
      h = Math.min(Math.max(dt, 0.001), 0.05);
    if (B.y === undefined || Math.abs(yw - B.y) > 30) {
      B.y = yw;
      B.vy = 0;
    } else {
      const K = 70,
        C = 2 * Math.sqrt(K) * 0.62; // (she comes up a little too far, and settles)
      B.vy = (B.vy || 0) + (K * (yw - B.y) - C * (B.vy || 0)) * h;
      B.y += B.vy * h;
    }
  }
  // (the pitch is smoothed the same way as the roll, so a sharp crest doesn't snap the bow up)
  const pitch0 =
      (seaY(B.x + fw[0] * 2.2, B.z + fw[1] * 2.2) - seaY(B.x - fw[0] * 2.2, B.z - fw[1] * 2.2)) / 4.4,
    pitch = (B.pitchS = B.pitchS === undefined ? pitch0 : B.pitchS + (pitch0 - B.pitchS) * Math.min(1, dt * 7)),
    roll = (seaY(B.x + fw[1] * -1.1, B.z + fw[0] * 1.1) - seaY(B.x - fw[1] * -1.1, B.z - fw[0] * 1.1)) / 2.2;
  B.rollW += (Math.atan(roll) * 0.8 - B.rollW) * Math.min(1, dt * 5);
  // slamming: in a big sea, when the bow comes down hard into the next wave she stops dead for a moment and throws water everywhere
  B.slam = Math.max(0, B.slam - dt * 2.5);
  B.slamCd -= dt;
  if (
    !held &&
    !B.anchor &&
    seaAmp > 2.4 &&
    B.speed > 3 &&
    B.slamCd < 0 &&
    B.pitch < -0.13 &&
    pitch - B.pitch > 0.01
  ) {
    B.slamCd = 1.6;
    B.slam = 1;
    B.speed *= 0.72;
    SP.acc += 34;
    thud(0.55);
    // (a lighter splash, and not every slam: in a big sea she slams every couple of seconds, and a white
    //  sheet each time kept the whole screen white)
    if (time - (B.sheetT || -99) > 5) {
      B.sheetT = time;
      const sh = $('sheet');
      sh.style.transition = 'none';
      sh.style.opacity = 0.4 * Math.min(1, WX.stS + 0.3);
      setTimeout(() => {
        sh.style.transition = 'opacity .9s';
        sh.style.opacity = 0;
      }, 60);
    }
    if (navigator.vibrate)
      try {
        navigator.vibrate(70);
      } catch (e) {}
  }
  B.pitch = pitch;
  if (!held) {
    const mv = Math.hypot(vx, vz) * dt;
    LOG.dist += mv;
    if (B.speed > LOG.top) LOG.top = B.speed;
  }
  capUpdate(dt);
  boat.position.set(B.x, B.y - 0.2 - TOW.low, B.z); // (an empty hull lies deep: boat/hull.js)
  // (she nods: the bow swings past the slope of the wave and comes back)
  {
    const h = Math.min(Math.max(dt, 0.001), 0.05),
      t = Math.atan(pitch) * 1.15;
    B.nodV = ((B.nodV || 0) + (34 * (t - (B.nod || 0)) - 6.2 * (B.nodV || 0)) * h) * (Math.abs(t - (B.nod || 0)) > 1 ? 0 : 1);
    B.nod = Math.abs(t - (B.nod || 0)) > 1 ? t : (B.nod || 0) + B.nodV * h;
  }
  boat.rotation.set(B.nod, B.h, B.heel + B.rollW * 1.12);
  B.pen.rotation.y = WIND.wf - B.h + (0.12 + 0.1 * WIND.ws + 0.4 * (B.gB || 0)) * Math.sin(time * (9 + 8 * (B.gB || 0))); // flicks harder in a gust
  if (!PIRG.on) penWave(B.pen.geometry, time, 0.6 + 0.4 * Math.min(1, WIND.ws) + 0.5 * (B.gB || 0));
  // the helmsman shifts up to windward, leans against the heel and looks where you steer
  {
    const c = B.crew;
    c.position.x += (-B.side * 0.34 - c.position.x) * Math.min(1, dt * 3);
    c.rotation.z = -B.heel * 0.85 - B.rollW * 0.7 - (B.lean || 0) * 0.16; // (he stays upright while she rolls, and leans into a turn)
    c.rotation.x = -(B.nod || 0) * 0.55;
    heroBoatTick(dt);
  }
  B.shadow.position.set(B.x + 0.9, B.y + 0.06, B.z + 0.7);
  B.shadow.rotation.set(-Math.PI / 2, B.h, 0);
  B.shadow.scale.set(1.5, 3.3, 1);
  B.shadow.visible = !CAPT.u.uBgK.value; // (she throws a real one: sea.js. The blob is for Low quality)
  B.shadow.material.opacity = 0.26 * (1 - 0.7 * DARK) * MC.sun + 0.06;
  {
    const k = smooth(1.2, 8.5, B.speed) * (B.anchor ? 0 : 1);
    B.bowMat.color.copy(SU.uP4.value);
    B.bowMat.opacity = 0.55 + 0.4 * k;
    B.bowW.forEach((m, i) => {
      m.visible = k > 0.05;
      m.scale.set(0.9 + 0.14 * k, (0.45 + 0.75 * k) * (1 + 0.1 * Math.sin(time * 5 + i * 2) + 1.6 * Math.max(-0.2, Math.min(0.35, -B.pitch))), 0.6 + 0.4 * k);
      m.rotation.x = -(B.nod || 0) + Math.atan(B.pitch || 0); // (it lies on the water, not on the boat)
      m.position.y = 0.17;
      m.position.z = -2.7 * (1 - m.scale.z); // (it always starts at her stem)
    });
  }
  // (his right hand has it: heroHands, play/hero-life.js. It lies beside him, and never swings into his ribs)
  {
    const x = B.crew.visible ? B.crew.position.x : -0.3;
    B.till.rotation.y = -Math.asin(clamp(x + 0.31 - B.lean * 0.3, x + 0.21, x + 0.66) / 1.02);
  }
  B.glow.scale.setScalar(0.9 + 4.5 * DARK);
  B.glow.material.opacity = 0.62 * smooth(0.2, 0.75, Math.max(DARK, typeof TER !== 'undefined' ? TER.k : 0)); // (a lamp by day has no halo)
  // spray
  {
    const hard = Math.max(0, B.speed - 4) / 5;
    SP.acc += dt * (hard * (26 + 30 * B.gB) + 90 * B.surf + 110 * smooth(0.05, 0.6, B.over) + 30 * B.point);
    const P = SP.m.geometry.attributes.position,
      rt = [Math.cos(B.h), -Math.sin(B.h)];
    for (const q of SP.q) {
      if (q.l <= 0 && SP.acc >= 1) {
        SP.acc -= 1;
        const sd = Math.random() < 0.5 ? -1 : 1;
        q.l = 0.5 + Math.random() * 0.5;
        q.x = B.x + fw[0] * 2.7 + rt[0] * sd * 0.3;
        q.z = B.z + fw[1] * 2.7 + rt[1] * sd * 0.3;
        q.y = B.y + 0.3;
        const out = 1.2 + Math.random() * 2.6;
        q.vx = rt[0] * sd * out + fw[0] * B.speed * 0.45;
        q.vz = rt[1] * sd * out + fw[1] * B.speed * 0.45;
        q.vy = 1.6 + Math.random() * 2.4;
      }
    }
    SP.q.forEach((q, i) => {
      if (q.l > 0) {
        q.l -= dt;
        q.vy -= 9 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        if (q.l <= 0) q.y = -50;
      }
      P.setXYZ(i, q.x, q.y, q.z);
    });
    P.needsUpdate = true;
  }
  SU.uWd.value.set(wx, wz);
  // groove lines: bright and gold on your tack when she is locked in, faint on the other tack
  {
    const show = B.anchor || held ? 0 : smooth(1.55, 1.05, ar);
    LAY.m.forEach((m, i) => {
      const sd = i ? 1 : -1,
        mine = Math.sign(rel || 1) === sd,
        op = show * (mine ? 0.3 + 0.55 * B.point : 0.14);
      m.visible = op > 0.01;
      if (!m.visible) return;
      m.material.opacity = op;
      m.material.color.setHex(mine && B.lock ? 0xffd98a : 0xf5eddc);
      const hh = wfE + sd * aS,
        dx = -Math.sin(hh),
        dz = -Math.cos(hh),
        px2 = Math.cos(hh) * (0.16 + 0.1 * B.point),
        pz2 = -Math.sin(hh) * (0.16 + 0.1 * B.point),
        P = m.geometry.attributes.position.array;
      let q = 0;
      for (let k = 0; k < LAY.n; k++) {
        const d0 = 4.5 + k * 3.6 + ((time * (1.5 + 4 * B.point)) % 3.6) * (mine ? 1 : 0),
          d1 = d0 + 2.2,
          y0 = seaY(B.x + dx * d0, B.z + dz * d0) + 0.14,
          y1 = seaY(B.x + dx * d1, B.z + dz * d1) + 0.14,
          c = LAY.c || (LAY.c = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]);
        // (one height per end of the dash, and the same four corner arrays every time)
        for (let v = 0; v < 4; v++) {
          const dd = v < 2 ? d0 : d1,
            s = (v % 2 ? 1 : -1) * (v < 2 ? 1 : 0.35) * smooth(4, 10, Math.hypot(B.x + dx * dd - camera.position.x, B.z + dz * dd - camera.position.z));
          c[v][0] = B.x + dx * dd + px2 * s;
          c[v][1] = v < 2 ? y0 : y1;
          c[v][2] = B.z + dz * dd + pz2 * s;
        }
        for (const j of LAY.ix || (LAY.ix = [0, 1, 2, 1, 3, 2])) {
          P[q++] = c[j][0];
          P[q++] = c[j][1];
          P[q++] = c[j][2];
        }
      }
      m.geometry.attributes.position.needsUpdate = true;
    });
  }
  // the wake: where she has been, twice under her and then every quarter of a second (drawn in boat-model.js)
  {
    const str = B.anchor ? 0 : Math.min(1.5, B.speed / 6),
      L = WK.last || (WK.last = [B.x, B.z]),
      mv = Math.hypot(B.x - L[0], B.z - L[1]);
    if (mv > 40) WK.pts.length = 0; // (she was put somewhere else)
    WK.s -= mv; // (metres sailed, counting down so that the pattern stays where it was made)
    L[0] = B.x;
    L[1] = B.z;
    WK.t -= dt;
    if (WK.t < 0) {
      WK.t = WK.dt;
      WK.pts.unshift([B.x - fw[0] * 1.5, B.z - fw[1] * 1.5, B.h, time, str, WK.s + 1.5]);
      if (WK.pts.length > WK.n) WK.pts.pop();
    }
    {
      // (which way the sun stands, seen from her: the foam throws its shadow away from it)
      const u = SU.uSun.value;
      WK.u.uWkS.value.set(Math.cos(B.h) * u.x - Math.sin(B.h) * u.z, Math.sin(B.h) * u.x + Math.cos(B.h) * u.z).normalize();
    }
    const G = WK.m.geometry.attributes,
      P = G.position.array,
      V = G.aWk.array,
      S = G.aWs.array,
      N = WK.n + 2;
    let last = null;
    for (let i = 0; i < N; i++) {
      const p = i > 1 && WK.pts[i - 2],
        al = i ? 0.2 : 2.5;
      const x = i < 2 ? B.x + fw[0] * al : p ? p[0] : last[0],
        z = i < 2 ? B.z + fw[1] * al : p ? p[1] : last[1],
        h = i < 2 ? B.h : p ? p[2] : last[2],
        age = i < 2 ? 0.02 * i : p ? 0.05 + time - p[3] : WK.life,
        k = i < 2 ? str : p ? p[4] : 0,
        s = i < 2 ? WK.s - al : p ? p[5] : last[5];
      if (p) last = p;
      else if (i < 2) last = [x, z, h, 0, 0, s];
      const w = i ? 1 : 0.12, // (it starts at a point, at her bow)
        cx = Math.cos(h) * w,
        cz = -Math.sin(h) * w;
      for (let q = 0; q < 5; q++) {
        const o = i * 5 + q;
        P[o * 3] = x;
        P[o * 3 + 2] = z;
        V[o * 4] = (q - 2) / 2;
        V[o * 4 + 1] = age;
        V[o * 4 + 2] = s;
        V[o * 4 + 3] = k;
        S[o * 2] = cx;
        S[o * 2 + 1] = cz;
      }
    }
    G.position.needsUpdate = G.aWk.needsUpdate = G.aWs.needsUpdate = true;
  }
}
// anything outside the sailing itself that shoves the boat (a moored ship, a whirlpool, a current) goes through here: never onto land
function pushBoat(dx, dz) {
  const nx = B.x + dx,
    nz = B.z + dz;
  if (groundH(nx, nz) > -0.8) return false;
  B.x = nx;
  B.z = nz;
  return true;
}
function bump() {
  if (B.hitCd < 0 && B.speed > 1.2) {
    B.hitCd = 0.9;
    B.speed *= 0.35;
    thud(0.5);
    if (navigator.vibrate)
      try {
        navigator.vibrate(60);
      } catch (e) {}
  }
}

let hintT = 0;
function hint(t) {
  const h = $('hint');
  h.textContent = t;
  h.style.opacity = 1;
  clearTimeout(hintT);
  hintT = setTimeout(() => (h.style.opacity = 0), 4500);
}
$('bReef').onclick = () => {
  B.reef = !B.reef;
  $('bReef').classList.toggle('on', B.reef);
  thud(0.2);
};
