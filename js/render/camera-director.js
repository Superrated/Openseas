// =====================================================================
//  THE CAMERA THAT LOOKS ABOUT. It picks one thing at a time to look at, and otherwise hangs behind the boat as always.
//    the broadside   pirates in range and guns aboard: it swings to your far side and holds both ships in the picture. A shot pulls it in
//                    a little and it watches the ball land
//    his eyes        he turns his head to something (HB.look, play/hero-life.js); a moment later the camera drifts after him, and back
//  Rules: a thumb on the picture always wins, without a jump. The boat stays in the picture, steering never changes. Never near rocks,
//  in a race, a lesson, a harbour, a guardian or a cut scene. Off with Settings, Camera (SET.camSmart) or Movement: Less.
//  main-loop.js asks camDirect() once a frame. Another shot: work out wq, wm and wf below, and say when it may.
//    q: how far round the boat it hangs (added to the yaw)   m: how much it aims between the boat and T   f: how much of a fight it is
// =====================================================================
const CAMD = { q: 0, v: 0, m: 0, f: 0, z: 0, d: 1, mode: '', T: null, sd: 1, t: 0, rest: 12, hit: 0, chk: 0, clear: true, seen: [], ev: null, aim: { x: 0, z: 0 }, dir: new THREE.Vector3(), s: { m: 0, f: 0, z: 0, d: 1 } };
const CAMD_MAX = 0.44; // (a glance: 25 degrees at the most)
const CAMD_GUN = 135; // (metres: just outside where a shot can land)
function camdRel(T) {
  return wrapA(Math.atan2(-(T.x - B.x), -(T.z - B.z)) - B.h);
}
// how far T is from the middle of the picture, had the camera not turned by itself (it already hangs a little to windward: CAMA, camSail)
function camdOff(T) {
  const d = camera.getWorldDirection(CAMD.dir);
  return wrapA(Math.atan2(T.x - camera.position.x, T.z - camera.position.z) - Math.atan2(d.x, d.z) + CAMD.q);
}
// may it do anything at all?
function camdMay() {
  return (
    SET.camSmart !== false && !SET.still && look.id === null && !DOCK.on && !DOCK.out && !HBR.e && !CUT.on && !SPY.on && !(SPY.k > 0.01) &&
    !MENU.title && !GD.on && !CRS.on && !REG.on && RACE.state !== 'on' && RACE.state !== 'count' && !B.anchor && !(CAP.t > 0) && !(END.ph && END.ph !== 'go') && !window.__aer
  );
}
// open water where she is heading? (looked at four times a second)
function camdClear() {
  for (const s of [12, 28, 48, 70]) for (const a of [-0.25, 0, 0.25]) if (groundH(B.x - Math.sin(B.h + a) * s, B.z - Math.cos(B.h + a) * s) > -1.2) return false;
  return true;
}
function camDirect(dt) {
  const C = CAMD,
    was = C.mode;
  C.t += dt;
  C.rest -= dt;
  C.hit -= dt;
  // your thumb: what it had turned becomes your own turn, so nothing jumps, and it stays away for a while
  if (cam.idle < 0.05 && (C.q || C.mode)) {
    cam.yo = wrapA(cam.yo + C.q);
    C.q = C.v = 0;
    C.mode = '';
    C.rest = Math.max(C.rest, 20);
  }
  if ((C.chk -= dt) < 0) {
    C.chk = 0.25;
    C.clear = camdClear();
  }
  // something new has turned up: he looks round for it soon
  const ev = SEV.cur || null;
  if (ev !== C.ev) {
    C.ev = ev;
    if (ev) HB.lookT = Math.min(HB.lookT, 1);
  }
  const may = camdMay() && C.clear;
  let wq = 0, wm = 0, wf = 0, wz = 0, wd = 1;
  // ---------- the broadside ----------
  const E = typeof gunTarget === 'function' && shipNow().cannons ? gunTarget() : null;
  let fight = false;
  if (E && may && cam.idle > 5) {
    const gap = Math.hypot(E.x - B.x, E.z - B.z),
      rel = camdRel(E),
      on = was === 'gun',
      a = Math.abs(rel);
    // (in when she is well to the side, out only when she really isn't any more: no dithering at the edge)
    if (gap < CAMD_GUN + (on ? 20 : 0) && a > (on ? 0.4 : 0.6) && a < (on ? 2.75 : 2.5)) {
      fight = true;
      if (!on) C.sd = Math.sign(rel);
      else if (Math.sign(rel) !== C.sd && a < 2.2) C.sd = Math.sign(rel);
      // not quite straight behind you: a little toward the stern, so she shows past your sail and you still see some of the way ahead
      wq = rel - C.sd * 0.34;
      C.T = E;
      wm = GUN.balls.length || C.hit > 0 ? 0.6 : 0.5;
      wz = GUN.balls.length || C.hit > 0 ? 0.08 : 0;
      wd = 1.12;
      wf = 1;
      if (GUN.balls.length) C.hit = 0.9; // (and a breath to see where it fell)
    }
  }
  if (fight) C.mode = 'gun';
  else if (was === 'gun') {
    C.mode = '';
    C.rest = Math.max(C.rest, 12);
  }
  // ---------- his eyes ----------
  if (!fight) {
    const L = HB.look,
      half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); // (how far aside the picture reaches)
    const need = T => {
      const rel = camdOff(T),
        a = Math.abs(rel) - half * 0.5;
      // (already in the picture: nothing to do. Too far round to get it well inside the edge: leave it)
      return a < 0.07 || a > CAMD_MAX + half * 0.35 ? 0 : Math.sign(rel) * clamp(a, 0.16, CAMD_MAX);
    };
    const calm = may && cam.idle > 6 && Math.abs(cam.yo) < 0.1 && (WX.stS || 0) < 0.45 && (!ENC.cur || ENC.cur.k === 'bottle') && LOG.ob >= obAt('dock') + 1;
    if (was === 'eye') {
      const T = C.T;
      if (calm && C.t < 4.2) {
        wq = need(T) || (Math.abs(camdOff(T)) < half + CAMD_MAX ? C.wq : 0);
        C.wq = wq;
        wz = 0.05;
      } else {
        C.mode = '';
        C.rest = 24 + Math.random() * 14;
      }
    } else if (calm && C.rest < 0 && L && L.key) {
      // he looks first: the camera waits until his head has been turned that way for a moment
      if (C.L !== L) {
        C.L = L;
        C.lt = 0;
      }
      C.lt += dt;
      C.seen = C.seen.filter(s => time - s.t < 200);
      const D = Math.hypot(L.x - B.x, L.z - B.z);
      if (C.lt > 0.8 && D < (L.key === 'island' ? 420 : 320) && need(L) && !C.seen.some(s => s.k === L.key && Math.hypot(s.x - L.x, s.z - L.z) < 150)) {
        C.mode = 'eye';
        C.t = 0;
        C.T = L;
        C.wq = need(L);
        C.seen.push({ k: L.key, x: L.x, z: L.z, t: time });
        HB.lookT = Math.max(HB.lookT, 4.5);
      }
    }
  }
  // ---------- and there, softly: it speeds up and slows down like something with weight ----------
  if (SET.still || !camdMay()) wq = wm = wf = wz = 0;
  const w = fight || C.f > 0.3 ? 2.3 : 2.1,
    err = fight ? wrapA(wq - C.q) : wq - C.q;
  C.v += (err * w * w - 2 * w * C.v) * dt;
  C.v = clamp(C.v, -1.3, 1.3);
  C.q += C.v * dt;
  if (Math.abs(C.q) > Math.PI) C.q = wrapA(C.q);
  const k = Math.min(1, dt * 3.6);
  // (twice over, so it starts gently as well as ends gently: also under your thumb)
  const to = (p, v) => {
    C.s[p] += (v - C.s[p]) * k;
    C[p] += (C.s[p] - C[p]) * k;
  };
  to('m', wm);
  to('f', wf);
  to('z', wz);
  to('d', wd);
  return C.q;
}
// where to aim: from the usual point (x, z) toward the middle between the boat and her, as seen from the camera (cx, cz)
function camdAim(cx, cz, x, z) {
  const C = CAMD,
    A = C.aim;
  A.x = x;
  A.z = z;
  if (C.m < 0.005 || !C.T) return A;
  const at = (px, pz) => Math.atan2(px - cx, pz - cz),
    b = at(B.x, B.z),
    a = b + wrapA(at(C.T.x, C.T.z) - b) * C.m,
    u = at(x, z),
    g = u + wrapA(a - u) * Math.min(1, C.f),
    r = Math.hypot(x - cx, z - cz);
  A.x = cx + Math.sin(g) * r;
  A.z = cz + Math.cos(g) * r;
  return A;
}
