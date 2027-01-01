const LANIM = { f: 0, d: '', z: '', m: '', ok: null }; // (island animation turns, and the trim gauge's last values)
let SLW = 0; // how far into the Sleeping Sea we are
// ---------- main loop ----------
B.paint();
setSeaState(0.45, D.sail.wave);
syncWorld();
weatherSeed();
windAt(B.x, B.z, WX.loc);
WX.wsS = WX.loc.ws;
let MOODT = 0;
targetMood(B.x, B.z);
applyMood(1);
uiShore();
let lastLm = null;
const trZ = $('trZ'),
  trM = $('trM'),
  spdEl = $('spd'),
  tgtG = $('tgtG'),
  gm1 = $('gm1'),
  gm2 = $('gm2');
let logT = 0;
// compass and trim marks move in whole degrees and half percents: finer than that can't be seen, but costs a repaint
const hudDeg = r => Math.round((r * 180) / Math.PI);
const windArrow = $('windArrow'),
  windTip = $('windTip');
let last = performance.now(),
  slow = 0,
  started = false;
// keep the frame rate up on slower phones: drop the render resolution a step when frames run long, raise it again when there is room
const DYN = {
  ema: 0.016,
  t: 0,
  max: Math.min(devicePixelRatio || 1, MOBILE ? 1.75 : 2),
  pr: Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2)
};
// (setPixelRatio resizes the picture by itself: calling resize() as well would build the screen's buffers twice)
function dynSet(pr, keep) {
  if (pr === DYN.pr) return;
  DYN.pr = pr;
  renderer.setPixelRatio(pr);
  if (keep)
    try {
      localStorage.setItem('openseas.sharp.' + keep, pr);
    } catch (e) {}
}
function dynMem(k) {
  try {
    return +localStorage.getItem('openseas.sharp.' + k) || 0;
  } catch (e) {
    return 0;
  }
}
const HI_LO = 1.5; // the least sharp High ever gets on a phone
const MED_LO = 1.25; // and Medium: at 1 the picture was a blur, and on the A56 it won no frames
function dynRes(raw) {
  if (DYN.lock) return; // (the self-test in DEV holds it still)
  DYN.ema += (Math.min(0.1, raw) - DYN.ema) * 0.03;
  DYN.t += raw;
  // missed frames: over 21 ms is a lost 60 Hz frame (one long hitch counts once, so loading never sinks the picture)
  DYN.n = (DYN.n || 0) + 1;
  if (raw > 0.021 && raw < 0.2) DYN.miss = (DYN.miss || 0) + 1;
  if (DYN.t < 3) return;
  DYN.t = 0;
  const missK = (DYN.miss || 0) / DYN.n;
  DYN.n = DYN.miss = 0;
  let pr = DYN.pr;
  // High: starts at HI_LO on a phone, sharper when there is room. Low: always 1. Medium: lowered when frames are missed, back up when they aren't.
  const q = (typeof SET !== 'undefined' && SET.quality) || 'medium';
  // (High too, now: when one frame in sixteen is missed for six seconds on end it gives up some sharpness, down to HI_LO.
  //  Not lower: on the A56 the slow spells come and go by themselves, and 1.25 won nothing over 1.5 but a blurry picture.
  //  A sharp picture that stutters is worse than a slightly softer one that doesn't)
  if (q === 'high' && MOBILE) {
    // (it starts at HI_LO: measured on the A56, sharpness 2 misses one frame in ten, 1.5 one in thirty)
    // (what this phone could hold is remembered, so the next voyage starts there instead of stumbling down to it again;
    //  after a good minute without missed frames it may try one step up, once per voyage)
    if (!DYN.hi0) {
      DYN.hi0 = true;
      dynSet(Math.min(DYN.max, Math.max(HI_LO, dynMem('high'))));
    }
    DYN.hot = missK > 0.06 ? (DYN.hot || 0) + 1 : 0;
    DYN.cool = missK < 0.02 ? (DYN.cool || 0) + 1 : 0;
    if (DYN.hot >= 2 && DYN.pr > HI_LO) {
      DYN.hot = 0;
      dynSet(Math.max(HI_LO, DYN.pr - 0.25), 'high');
    } else if (DYN.cool >= 20 && DYN.pr < DYN.max && !DYN.tried) {
      DYN.tried = true;
      DYN.cool = 0;
      dynSet(Math.min(DYN.max, DYN.pr + 0.25), 'high');
    } else if (DYN.pr < HI_LO) dynSet(Math.min(DYN.max, HI_LO));
    return;
  }
  if (q !== 'medium') {
    dynSet(DYN.max);
    return;
  }
  // On a phone every step down is a test: if the missed frames don't get clearly fewer, it was not the picture that was too heavy
  // (the phone was hot, or on its last percent of battery), and the sharpness comes back and stays. On the A56 it used to slide
  // down to 1 and stay there for good, with just as many frames missed as before.
  if (MOBILE) {
    const T = DYN.try;
    if (T) {
      // (the first window after a change has the hitch of the change itself in it)
      if (++T.n > 1) T.sum += missK;
      if (T.n < 5) return;
      DYN.try = null;
      if (T.sum / (T.n - 1) > T.was * 0.6) {
        DYN.floor = T.from;
        dynSet(T.from);
      }
      return;
    }
    DYN.ring = (DYN.ring || []).concat(missK).slice(-4);
    const av = DYN.ring.reduce((a, b) => a + b, 0) / DYN.ring.length;
    if (DYN.ring.length === 4 && av > 0.09 && pr > Math.max(MED_LO, DYN.floor || 0)) {
      DYN.try = { from: pr, was: av, n: 0, sum: 0 };
      DYN.ring = [];
      dynSet(Math.max(MED_LO, pr - 0.25));
    } else if (DYN.ring.length === 4 && av < 0.04 && pr < DYN.max && (DYN.ups || 0) < 3 && (DYN.up = (DYN.up || 0) + 1) >= 10) {
      DYN.up = 0;
      DYN.ups = (DYN.ups || 0) + 1;
      DYN.ring = [];
      dynSet(Math.min(DYN.max, pr + 0.25));
    }
    return;
  }
  const lo = 1;
  // every change of resolution rebuilds the screen's buffers (a hitch, and a visible jump in sharpness), so it
  // changes seldom: down when clearly slow (frames start being missed), up only after half a minute of clearly fast, and
  // never back up more than twice
  // (the aim is a steady 60: down a step as soon as frames start being missed, ~55 fps on average)
  if ((missK > 0.12 || DYN.ema > 0.025) && pr > lo) pr = Math.max(lo, pr - 0.25);
  // (back up after 15 s with hardly a missed frame: at a 60 fps cap the average frame is always ~16 ms, so that's the test)
  else if (missK < 0.03 && pr < DYN.max && (DYN.ups || 0) < 4 && (DYN.up = (DYN.up || 0) + 1) >= 5) {
    DYN.up = 0;
    DYN.ups = (DYN.ups || 0) + 1;
    pr = Math.min(DYN.max, pr + 0.25);
  } else if (missK >= 0.03) DYN.up = 0;
  dynSet(pr);
}
// a steady 60: on a 90/120 Hz screen the game would swing between 8 ms and 16 ms frames, and that uneven
// rhythm reads as stutter. Every other screen refresh is skipped instead (DEV can lift the cap to test)
// (only on screens of about 105 Hz and up, where every other refresh is exactly 60 or more; a 90 Hz screen
// can't show an even 60, so there it runs free)
// (phones like Samsung's switch the screen between 60 and 120 Hz by themselves, so an average lands in
//  between: the cap goes on for good once the screen has shown it can refresh faster than ~95 Hz)
const FCAP = { on: true, p: 0, iv: 16.7, fast: 0, hi: false };
// something solid where the camera wants to hang (a lighthouse, its cottage, a mole)? Then it comes in closer, instead of filling the screen with a roof
const CAMN = { k: 1, t: 0, to: 1 };
function camNear(dt) {
  if ((CAMN.t -= dt) < 0) {
    CAMN.t = 0.12;
    CAMN.to = 1;
    const a = B.h + cam.yo + CAMD.q,
      e = ISL.find(q => q.o.land !== false && Math.hypot(q.o.x - B.x, q.o.z - B.z) < q.o.r * 1.4 + 70);
    if (e)
      for (const r of [16, 13, 10]) {
        const x = B.x + Math.sin(a) * r,
          z = B.z + Math.cos(a) * r;
        if (groundH(x, z) > 0.7 || (e.lms || []).some(q => q.r && Math.hypot(e.o.x + q.x - x, e.o.z + q.z - z) < q.r + 3)) CAMN.to = Math.max(0.5, (r - 4) / 16);
      }
  }
  if (typeof INSIDE !== 'undefined' && INSIDE.k > 0.3) CAMN.to = 1; // (inside an island the camera has a rule of its own: insideView, play/inside.js)
  CAMN.k += (CAMN.to - CAMN.k) * Math.min(1, dt * 2.2);
  return CAMN.k;
}
// where you are going is behind the sail? Then the camera leans aside, slowly, until you see it past the mast or past the leech.
// (never while you look round yourself, through the spyglass, in a picture, or in harbour)
const CAMS = { q: 0, to: 0, t: 0, v: new THREE.Vector3(), w: new THREE.Vector3() };
function camSail(dt, dist, yaw) {
  if ((CAMS.t -= dt) < 0) {
    CAMS.t = 0.25;
    const T = RACE.state === 'on' || RACE.state === 'count' ? RACE.gates[RACE.i] : LOG.mark || (ENC.tgt && isFinite(ENC.tgt.x) ? ENC.tgt : null),
      d = T ? Math.hypot(T.x - B.x, T.z - B.z) : 0;
    let to = 0;
    if (d > 26 && d < 900 && cam.idle > 3 && Math.abs(cam.yo) < 0.1 && !CAMD.mode && B.rig && !DOCK.on && !CUT.on && !(SPY.k > 0.01) && !B.anchor && !SET.still) {
      // the mast and the end of the boom, and the target, as seen from where the camera would hang
      const m = B.rig.localToWorld(CAMS.v.set(0, 1.4, 0)),
        b = B.rig.localToWorld(CAMS.w.set(0, 1.4, 3.0)),
        hid = q => {
          const cx = B.x + Math.sin(yaw + q) * dist,
            cz = B.z + Math.cos(yaw + q) * dist,
            aim = Math.atan2(-(B.x - cx), -(B.z - cz)),
            an = (x, z) => wrapA(Math.atan2(-(x - cx), -(z - cz)) - aim),
            am = an(m.x, m.z),
            ab = an(b.x, b.z),
            t = an(T.x, T.z);
          return t > Math.min(am, ab) - 0.03 && t < Math.max(am, ab) + 0.03;
        };
      // the smallest lean that clears it; the way it already leans goes first
      if (hid(0)) {
        const sd = Math.sign(CAMS.to || CAMS.q || 1);
        for (let k = 1; k <= 8 && !to; k++) for (const g of [sd, -sd]) if (!to && !hid(g * k * 0.055)) to = g * (k * 0.055 + 0.02);
      }
    }
    CAMS.to = to;
  }
  CAMS.q += (CAMS.to - CAMS.q) * Math.min(1, dt * 0.8);
  return CAMS.q;
}
function frame(now) {
  if (!TESTING) requestAnimationFrame(frame);
  if (!TESTING) {
    const d = now - FCAP.p;
    FCAP.p = now;
    if (d > 0 && d < 50) FCAP.iv += (d - FCAP.iv) * 0.05;
    if (!FCAP.hi && d > 3 && d < 10.5 && ++FCAP.fast >= 20) FCAP.hi = true;
    if (FCAP.on && FCAP.hi && now - last < 12.5) return;
  }
  const raw = (now - last) / 1000,
    dt = Math.min(0.05, raw) * DREAD.ts * (typeof CINE !== 'undefined' ? CINE.ts : 1);
  if (raw > 0 && raw < 1) dynRes(raw);
  last = now;
  time += dt;
  seaT += dt;
  if (!started) {
    started = true;
    if (typeof bootDone === 'function') bootDone();
    else $('boot').remove();
  }
  gpTick(); // (also while the world waits: a page, the chart, the menu)
  if (chartOpen || WC.open || MENU.paused || (typeof SPG !== 'undefined' && SPG.on)) {
    time -= dt;
    seaT -= dt;
    DYN.skip = ((DYN.skip || 0) + 1) % 6;
    if (!TEST.noRender && DYN.skip === 0) {
      captainLight();
      renderer.render(scene, camera);
    }
    return;
  } // the world waits while you read the chart (and the sea behind it is only redrawn now and then)
  const held = edOpen && edTab !== 'sail' && edTab !== 'look' && edTab !== 'wx';
  const px = B.x,
    pz = B.z;
  weatherUpdate(dt);
  // (the mood it fades toward only needs working out four times a second: the fade itself is smooth)
  if ((MOODT -= dt) < 0 || TEST.on) {
    MOODT = 0.25;
    targetMood(px, pz);
  }
  applyMood(dt);
  SLW += ((typeof seaAt === 'function' && seaAt(px, pz) === 'sleep' ? 1 : 0) - SLW) * Math.min(1, dt * 0.2);
  setSeaState(
    clamp(0.1 + 0.52 * Math.min(1.6, WX.wsS) + 1.15 * WX.stS + 0.1 * WX.stS * Math.sin(time * 0.13), 0, 1.95),
    D.sail.wave *
      MC.wave *
      (1 - 0.6 * SLW + SLW * 0.55 * Math.pow(0.5 + 0.5 * Math.sin((time * TAU) / 80), 3))
  );
  /* the Sleeping Sea lies glass-flat, then breathes */ seaAmp = WV.sum;
  SU.uT.value = seaT;
  KU.uT.value = time;
  sea.position.set(px, 0, pz);
  sailUpdate(dt, held);
  {
    // chase camera: behind the boat, turn it by dragging; it drifts back behind her when left alone
    cam.idle += dt;
    if (cam.idle > 4 && look.id === null && !SPY.on) cam.yo += wrapA(0 - cam.yo) * Math.min(1, dt * 0.8);
    if (cam.first === undefined) {
      cam.first = 1;
      if (typeof SET !== 'undefined' && SET.zoom) cam.z = cam.zw = clamp(SET.zoom, ZOOM[0], ZOOM[1]);
    }
    cam.z += (cam.zw - cam.z) * Math.min(1, dt * 9);
    camDirect(dt); // (what it turns to by itself: render/camera-director.js)
    const port = innerWidth < innerHeight,
      zo = typeof DOCK !== 'undefined' && DOCK.on ? Math.min(cam.z, 1.3) : cam.z, // (the pinch: core/input.js)
      dist = (cam.near = camNear(dt)) * zo * D.sail.camDist * (port ? 1.2 : 1) * (1 + DREAD.pull) * CAMA.d * CAMD.d, // (CAMA: render/wonders.js)
      yaw0 = B.h + cam.yo + CAMD.q + CAMA.q * (1 - CAMD.f) * (1 - (typeof SPY !== 'undefined' ? Math.min(1, SPY.k) : 0)),
      yaw = yaw0 + camSail(dt, dist, yaw0),
      stK = Math.max(WX.stS || 0, typeof ROG !== 'undefined' && ROG.on ? Math.min(1, ROG.h / 8) : 0),
      hh = (0.45 + 0.55 * cam.near) * (D.sail.camH * (1 + cam.po * 1.6) + 1) * (1 - 0.3 * stK) * CAMA.h * Math.pow(zo, zo > 1 ? 1.12 : 0.75);
    let cx = B.x + Math.sin(yaw) * dist,
      cz = B.z + Math.cos(yaw) * dist,
      cy = Math.max(B.y * (0.4 + 0.45 * stK) + hh, seaY(cx, cz) + 0.9, groundH(cx, cz) + 1.2);
    if (typeof insideView === 'function' && INSIDE.k > 0.02) {
      // (between the cliffs of an island it hangs where there is water to hang over: play/inside.js)
      const v = insideView(dt, yaw, dist);
      cx = B.x + Math.sin(v[0]) * v[1];
      cz = B.z + Math.cos(v[0]) * v[1];
      cy = Math.max(B.y * (0.4 + 0.45 * stK) + hh * v[2], seaY(cx, cz) + 0.9, Math.min(3, groundH(cx, cz) + 1.2));
    }
    {
      const f0 =
        (1 - 0.74 * (typeof SPY !== 'undefined' ? SPY.k : 0)) *
        ((port ? 68 : 56) + 9 * B.surf + 4 * B.flow + 3 * Math.min(1, B.over) + 5 * B.point) *
        (1 - CAMD.z);
      if (Math.abs(camera.fov - f0) > 0.05) {
        camera.fov += (f0 - camera.fov) * Math.min(1, dt * 3);
        camera.updateProjectionMatrix();
      }
    }
    camera.rotation.order = 'XYZ';
    camera.position.set(cx, cy, cz);
    const la = (4 + CAMA.a) * Math.min(1, zo * zo * 1.1) * Math.max(0.15, Math.cos(cam.yo + CAMD.q)); // (looking round, she stays in the picture)
    const aim = camdAim(cx, cz, B.x - Math.sin(B.h) * la, B.z - Math.cos(B.h) * la);
    camera.lookAt(aim.x, B.y + 3.1 + CAMA.y + (zo > 1 ? 0.8 * (zo - 1) : 2.0 * (zo - 1)), aim.z);
    if (typeof rpeCam === 'function') rpeCam(dt, aim.x, B.y + 3.1 + CAMA.y, aim.z); // (swinging round a post: play/rope.js)
    if (typeof toyCam === 'function' && TOY.on) toyCam(dt); // (the two of them and the little boat in one picture: play/toy-day.js)
    if (stK > 0.05) camera.rotateZ(B.rollW * 0.55 * stK);
    if (typeof SPY !== 'undefined' && SPY.k > 0.01) {
      const k = SPY.k,
        fx = -Math.sin(yaw),
        fz = -Math.cos(yaw),
        ex = B.x + fx * 0.6,
        ey = B.y + 2.3,
        ez = B.z + fz * 0.6,
        tilt = -0.05 - cam.po * 0.6; // through the spyglass: from his eye, the way you are looking
      camera.position.set(cx + (ex - cx) * k, cy + (ey - cy) * k, cz + (ez - cz) * k);
      camera.lookAt(ex + fx * 200, ey + tilt * 200, ez + fz * 200);
    }
    {
      const sh = SHAKE + 0.1 * WX.stS + 0.5 * B.slam + DREAD.shake;
      camera.position.x += sh * 0.5 * Math.sin(time * 31);
      camera.position.y += sh * 0.4 * Math.sin(time * 37 + 1);
      camera.rotateZ(
        -B.heel * 0.3 * smooth(0.1, 0.6, WX.stS + Math.abs(B.heel)) +
          sh * 0.03 * Math.sin(time * 23) +
          DREAD.tilt
      );
    }
  }
  if (window.__aer) {
    const q = window.__aer;
    camera.rotation.order = 'XYZ';
    camera.position.set(q[0], q[1], q[2]);
    camera.lookAt(q[3], q[4], q[5]);
  }
  SU.uCamP.value.copy(camera.position);
  sky.position.copy(camera.position);
  // floating things ride the waves; lamps blink
  for (const e of BUOYS) {
    e.g.position.y = seaY(e.o.x, e.o.z);
    e.g.rotation.z = 0.12 * Math.sin(time * 1.1 + e.o.x);
    e.g.rotation.x = 0.1 * Math.sin(time * 0.9 + e.o.z);
    e.l.visible = (time + e.o.x * 0.01) % 3 < 0.5;
  }
  {
    const nightK = smooth(0.22, 0.6, DARK),
      wxv = WX.loc.wx,
      wzv = WX.loc.wz;
    for (const e of ISL) {
      const eD = islGap(e, px, pz);
      if (eD > 1500 || !e.g.visible) continue;
      const farI = !!(e.lab && e.lab.root && !e.lab.fail && !e.lab.lodFar); // (the close-up island is showing: these belong to the far one)
      e.g.children.forEach(m => {
        const u = m.userData;
        const k = (time * 0.5 + e.o.seed * 0.1) % 1,
          fl = k < 0.25 ? Math.sin(k * 4 * Math.PI) : 0;
        // smoke and lamplight too small or too pale to see are not drawn (each one is a drawing order of its own)
        if (!farI && (u.puff || u.glow || u.night || u.lamp)) {
          const on = u.puff ? eD < 420 : u.night ? nightK > 0.02 : eD < 900 || DARK > 0.25;
          if (m.visible !== on) m.visible = on;
          if (!on) return;
        }
        if (u.lamp) m.scale.setScalar(1 + 0.8 * fl * (u.lamp === 1 ? 1 : 0));
        else if (u.glow) {
          if (u.glow === 1) {
            m.scale.setScalar(5 + 10 * DARK + (8 + 26 * DARK) * fl);
            m.material.opacity = 0.2 + 0.8 * DARK;
          } else if (u.glow < 1) {
            m.scale.setScalar(2.2 + 3 * DARK);
            m.material.opacity = 0.15 + 0.85 * DARK;
          } else {
            m.scale.setScalar(u.glow * (4 + 3 * DARK + 0.6 * Math.sin(time * 2.3)));
            m.material.opacity = 0.35 + 0.65 * DARK;
          }
        } else if (u.night) m.material.opacity = nightK;
        else if (u.beam) {
          // (not drawn at all by day or far off: a see-through cone at opacity 0 is still drawn)
          m.visible = nightK > 0.02 && Math.hypot(e.o.x - B.x, e.o.z - B.z) < 1300;
          if (m.visible) {
            m.rotation.y = time * 0.7 + e.o.seed;
            m.material.opacity = 0.16 * nightK;
            if (m.children[0]) m.children[0].material.opacity = 0.16 * nightK;
          }
        } else if (u.spin) m.rotation.z = time * (0.35 + 0.9 * Math.min(1.5, WX.loc.ws));
        else if (u.lava)
          m.material.color.setRGB(1, 0.36 + 0.12 * Math.sin(time * 1.7), 0.12 + 0.06 * Math.sin(time * 2.9));
        else if (u.cloud) {
          const q = u.cloud;
          m.position.set(
            q.x + Math.sin(time * 0.05 + q.ph) * 6 + wxv * 3,
            q.y + Math.sin(time * 0.11 + q.ph) * 0.8,
            q.z + Math.cos(time * 0.04 + q.ph) * 6 + wzv * 3
          );
        } else if (u.puff) {
          const p = u.puff,
            ph = (time * p.r + p.k) % 1;
          m.position.set(p.x + wxv * ph * p.h * 0.45, p.y + ph * p.h, p.z + wzv * ph * p.h * 0.45);
          m.scale.setScalar(p.s * (0.7 + 2.6 * ph));
          m.rotation.y = ph * 3 + p.k * 9;
          m.material.opacity = 0.6 * smooth(0, 0.12, ph) * (1 - ph);
        } else if (u.fboat) {
          const fb = u.fboat,
            a = fb.a + time * 0.011 * fb.d,
            x = Math.cos(a) * fb.r,
            z = Math.sin(a) * fb.r;
          m.position.set(x, seaY(e.o.x + x, e.o.z + z) - 0.1, z);
          m.rotation.y = -a + (fb.d > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.PI / 2;
          m.rotation.z = 0.08 * Math.sin(time * 1.3 + fb.a);
          if (m.children[0]) {
            m.children[0].scale.setScalar(1 + 4 * DARK);
            m.children[0].material.opacity = 0.2 + 0.8 * DARK;
          }
        }
      });
    }
  }
  slow -= dt;
  if (slow < 0) {
    slow = 0.4; // slow jobs: nearest islands for the shallows, landing spot, HUD, sound
    const near = ISL.slice().sort(
      (a, b) => Math.hypot(a.o.x - px, a.o.z - pz) - Math.hypot(b.o.x - px, b.o.z - pz)
    );
    NEAR = near.slice(0, 8);
    if (NEAR.some(e => e.o.form)) NEAR = NEAR.flatMap(islDiscs).slice(0, 8);
    for (let i = 0; i < 8; i++) {
      const e = NEAR[i];
      if (e) SU.uIsl.value[i].set(e.o.x, e.o.z, e.o.r, e.topY || 0); // (the last one: how high it stands, for its reflection)
      else SU.uIsl.value[i].z = SU.uIsl.value[i].w = 0;
    }
    gullIsl = near[0] && Math.hypot(near[0].o.x - px, near[0].o.z - pz) < 900 ? near[0] : null;
    labTick(px, pz);
    questTick();
    findLanding();
    uiShore();
    audioTick();
    if (edOpen && edTab === 'map' && !mDrag) drawMap();
  }
  gullsUpdate(dt);
  dolphinsUpdate(dt);
  whaleUpdate(dt);
  flyingFishUpdate(dt); // (was named fishUpdate, the same as the fishing rod's, which silently replaced it)
  flockUpdate(dt);
  flotUpdate(dt);
  rainbowUpdate(dt);
  raceUpdate(dt);
  labStep(MOBILE ? 5 : 7);
  upTick();
  ambUpdate(dt);
  if (typeof obTick === 'function') obTick(dt);
  if (typeof seaTicks === 'function') seaTicks(dt);
  if (typeof sxTick === 'function') {
    try {
      sxTick(dt);
      sxMoments();
    } catch (e) {
      console.error('sx', e);
    }
  }
  encUpdate(dt);
  fishUpdate(dt);
  foodTick();
  markTick(dt);
  econTick(dt);
  dreadTick(dt);
  polyTick(dt);
  modelsTick(dt);
  progTick(dt);
  gunTick(dt);
  spyTick(dt);
  glassTick(dt); // (how near things count as, seen through it: render/renderer.js)
  menuTick(dt);
  specialsTick(dt);
  sightsTick(dt);
  gateUpdate(dt);
  qpropUpdate(dt);
  findsUpdate(dt);
  devTick(dt, raw);
  momentUpdate(dt);
  fogTick(dt);
  if (LEVEL.f) levelFade(raw || dt);
  // near islands move every frame; far ones (foam, birds and smoke you can barely see) every third, in turn
  LANIM.f++;
  for (let i = 0; i < ISL.length; i++) {
    const e = ISL[i];
    if (!e.lab || !e.lab.anim || (e.o.big && e.lvl !== 2)) continue;
    const d = islGap(e, px, pz);
    if (d < 260) LAB.animate(e.lab.anim, dt, time, DARK);
    else if (d < 800 && (LANIM.f + i) % 3 === 0) LAB.animate(e.lab.anim, dt * 3, time, DARK);
  }
  B.px = B.x;
  B.pz = B.z;
  triggers(px, pz, dt);
  lineTick(dt);
  {
    // (only written when they change: a style write every frame keeps the page restyling)
    const tr = $('trim'),
      dsp = B.anchor ? 'none' : 'block',
      zt = Math.round((1 - B.sOpt) * 152) / 2 + '%',
      mt = Math.round((1 - B.sheet) * 152) / 2 + 12 + '%',
      ok = B.trimK > 0.5;
    if (LANIM.d !== dsp) tr.style.display = LANIM.d = dsp;
    if (LANIM.z !== zt) trZ.style.top = LANIM.z = zt;
    if (LANIM.m !== mt) trM.style.top = LANIM.m = mt;
    if (LANIM.ok !== ok) tr.classList.toggle('ok', (LANIM.ok = ok));
  }
  logT -= dt;
  if (logT < 0) {
    logT = 0.25; // the little readout under the wind dial
    let t2 =
      typeof RPE !== 'undefined' && RPE.on && RPE.on.taut && RPE.on.T.k === 'post'
        ? '' // (the rope has her: nobody trims a sail now)
        : B.knock > 0
        ? 'knocked flat'
        : B.over > 0.25
          ? 'too much wind'
          : B.luffT > 0.5
            ? 'sail flapping \u00b7 pull in'
            : B.stall > 0.5
              ? 'too tight \u00b7 let out'
              : B.ride > 1
                ? 'surfing ' + B.ride.toFixed(1) + ' s'
                : B.point >= 1
                  ? 'just right'
                  : B.lock
                    ? 'close to the wind'
                    : B.surf > 0.2
                      ? 'surfing'
                      : WX.loc.lee > 0.4
                        ? 'in the lee'
                        : B.reef
                          ? 'less sail'
                          : ''; // ('flying' stood here nearly all the time, and said nothing)
    const spdH =
      '<b>' +
      (B.speed * 1.25).toFixed(1) +
      '</b> kn' +
      (t2 && !(typeof WRC !== 'undefined' && wrcOn()) && RACE.state !== 'on' && RACE.state !== 'count' && !(REG.on && REG.st === 'count') ? '<br>' + t2 : '') + // (in a race of gates the place and the count stand here)
      (typeof WRC !== 'undefined' && wrcOn()
          ? wrcHud()
          : REG.on && REG.st === 'count'
          ? '<br><b class="rcd">' + Math.max(1, Math.ceil(REG.cd)) + '</b>'
        : RACE.state === 'count'
          ? '<br><b class="rcd">' + Math.max(1, Math.ceil(RACE.cd)) + '</b>'
          : RACE.state === 'on' && !RACE.i
          ? '<br>' + (RACE.over ? 'too soon \u00b7 go back' : 'go!')
          : RACE.state === 'on'
          ? '<br>gate ' +
            RACE.i +
            '/' +
            (RACE.gates.length - 1) +
            ' \u00b7 ' +
            fmtT(RACE.t) +
            ' \u00b7 ' +
            ['1st', '2nd', '3rd'][
              RACE.rivals.filter(
                r =>
                  r.i > RACE.i ||
                  (r.i === RACE.i &&
                    Math.hypot(
                      RACE.gates[Math.min(r.i, RACE.gates.length - 1)].x - r.x,
                      RACE.gates[Math.min(r.i, RACE.gates.length - 1)].z - r.z
                    ) < Math.hypot(RACE.gates[RACE.i].x - B.x, RACE.gates[RACE.i].z - B.z))
              ).length
            ]
          : '');
    if (spdH !== spdEl._h) {
      spdEl._h = spdH;
      spdEl.innerHTML = spdH;
    }
    if (Math.random() < 0.03) saveLog();
  }
  {
    const dg = ((D.sail.nogo + 0.1) * 180) / Math.PI,
      col = B.lock ? '#d9962a' : '#6b9a4e',
      w = B.lock ? 6.5 : 4.5;
    gm1.setAttribute('transform', `rotate(${dg.toFixed(1)})`);
    gm2.setAttribute('transform', `rotate(${(-dg).toFixed(1)})`);
    gm1.setAttribute('stroke', col);
    gm2.setAttribute('stroke', col);
    gm1.setAttribute('stroke-width', w);
    gm2.setAttribute('stroke-width', w);
  }
  {
    // (your own mark, or the practice buoy, goes before a race that only waits)
    const tg = RACE.state === 'on' || RACE.state === 'count' ? RACE.gates[RACE.i] : REG.on && LOG.mark ? LOG.mark : ENC.tgt || markTgt() || (raceWaiting() ? RACE.gates[0] : null);
    if (tg) {
      tgtG.style.display = '';
      tgtG.setAttribute(
        'transform',
        `rotate(${hudDeg(-(Math.atan2(-(tg.x - B.x), -(tg.z - B.z)) - B.h) + SPEC.lie)})`
      );
    } else tgtG.style.display = 'none';
  }
  windArrow.setAttribute(
    'transform',
    `rotate(${hudDeg(-(WIND.wf - B.h) + SPEC.lie * 0.6)})`
  );
  windTip.setAttribute(
    'fill',
    B.grv > 0.5 ? '#d9962a' : Math.abs(wrapA(B.h - WIND.wf)) < D.sail.nogo ? '#9a2e1f' : '#7a5c34'
  );
  if (!TEST.noRender) {
    captainLight();
    renderer.render(scene, camera);
  }
}
if (!TESTING) requestAnimationFrame(frame);
else TEST.now = last;
window.__sync = syncWorld;
window.__flash = flashNow;
window.__spout = () => ({ x: SPOUT.x, z: SPOUT.z, on: SPOUT.m.visible });
window.__cam = (a, b) => {
  cam.yo = a;
  cam.po = b;
  cam.idle = -99;
};
window.__isl = () =>
  ISL.map(e => ({
    name: e.o.name,
    pal: e.o.pal,
    shape: e.o.shape,
    bay: e.o.bay,
    lake: e.o.lake,
    peaks: e.o.peaks,
    hasLake: !!e.f.lake,
    lms: (e.lms || []).map(q => q.id)
  }));
window.__enc = k => encStart(k);
window.__T = {
  questAccept,
  questSteps,
  questTick,
  LOG: () => LOG,
  ISL: () => ISL,
  islandAt,
  openTrade,
  openQuest,
  findsSpawn,
  openJournal,
  gossipOnLand,
  momentStart,
  seaProgress,
  holdAdd,
  encStart,
  ENC,
  B,
  labSwap,
  CAP
};
window.__KU = KU;
window.__AMB = AMB;
window.__fogR = fogReveal;
window.__drawChart = drawChart;
window.__FOGS = FOGS;
window.__R = renderer;
window.__g = {
  musicTick: () => musicTick(),
  AUC: () => !!AU.C,
  MU,
  musicNodes: () => MU.nodes,
  audioStart: () => audioStart(),
  capsize: w => capsize(w),
  gateDepth: (x, z) => gateDepth(x, z),
  seaAt: (x, z) => seaAt(x, z),
  addTime: s => {
    time += s;
  },
  LOGF: () => LOG.found,
  ISL: () => ISL,
  LAB,
  ENC,
  WH,
  FLOT,
  RBW,
  FF,
  RACE,
  newCourse,
  B,
  D: () => D,
  WIND,
  toggleEd,
  showTab,
  groundH,
  WX,
  spawnCell,
  chartToggle,
  step: (n, dt) => {
    for (let i = 0; i < n; i++) {
      time += dt;
      seaT += dt;
      weatherUpdate(dt);
      sailUpdate(dt, false);
      raceUpdate(dt);
      B.px = B.x;
      B.pz = B.z;
    }
  }
};
