// =====================================================================
//  THE PRACTICE COURSE, AND AN EASY FIRST QUARTER OF AN HOUR
//  A new voyage starts at the quay of Zoutmond with the bow to the first buoy and the wind from the side: she sails there
//  almost by herself. The course is a loop: out, up, down, and home across the wind, so it ends in front of the harbour,
//  where the guide has you tie up. (Started anywhere else, by an old save, the buoys are laid round the boat instead.)
//    1  across the wind (a reach): the fastest way; keep the sail marker in the green
//    2  into the wind: you can't sail straight at it; zig-zag, and tack through it
//    3  with the wind behind you: ease right out, and sail into a gust (a dark, ruffled patch)
//    4  back across the wind while a squall rolls over: rain and a hard breeze; reef, or ease out
//  The wind holds steady while you do it (until the squall). It talks you through it as you go.
//  Easing in: for the first 15 minutes of a new voyage the sea is quieter: fewer sightings, events and
//  ships, and nothing at all in the first two minutes or while you sail the course.
// =====================================================================
saveDefaults({ course: 0 });
const CRS = { on: false, g: new THREE.Group(), b: [], i: 0, wf: 0, t: 0, fb: {} };
scene.add(CRS.g);
// a new sailor who has yet to do the practice course (not one who skipped the guide or switched the hints off)
// and until he has tied up for the first time: one thing at a time
const lessonAhead = () => SET.hints !== false && LOG.ob <= OB_STEPS.findIndex(s => s.id === 'dock');
const obAt = id => OB_STEPS.findIndex(s => s.id === id);
const crsAt = (x, z, h, d) => ({ x: x - Math.sin(h) * d, z: z - Math.cos(h) * d });
const crsWater = (a, b) => {
  for (let k = 0; k <= 10; k++) {
    const x = a.x + ((b.x - a.x) * k) / 10,
      z = a.z + ((b.z - a.z) * k) / 10;
    if (groundH(x, z) > -3 || gateDepth(x, z) > -200) return false;
  }
  return true;
};
function crsBuoy(n) {
  const g = new THREE.Group();
  const body = seaMesh(G => {
    G.frustum(0, -0.4, 0, 1.0, 0.8, 1.6, 8, hex('#d8432a'));
    G.frustum(0, 1.2, 0, 0.8, 0.55, 1.2, 8, hex('#f2ede2'));
    G.frustum(0, 2.4, 0, 0.55, 0.15, 1.1, 8, hex('#d8432a'));
  });
  g.add(body);
  const glow = gdGlow(0xffd68a, 7);
  glow.position.y = 3.6;
  g.add(glow);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(9, 10.2, 40),
    new THREE.MeshBasicMaterial({ color: 0xffd68a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  g.add(ring);
  g.userData = { body, glow, ring, n };
  CRS.g.add(g);
  return g;
}
// the first voyage: at the quay of Zoutmond, bow out. The loop, and the wind that makes it one
function crsHome() {
  const z = ISL.find(e => e.o.name === 'Zoutmond');
  if (!z || LOG.course !== 0 || !LOG.zStart) return null;
  const x = B.x - z.o.x,
    zz = B.z - z.o.z,
    l = Math.hypot(x, zz);
  if (!CRS.home) {
    if (l > z.o.r + 60 || Object.keys(LOG.visited || {}).length) return null;
    const h = Math.atan2(-x, -zz), // (out to sea)
      w = [h + Math.PI / 2, h - Math.PI / 2].sort((a, b) => Math.abs(wrapA(a - WX.loc.wf)) - Math.abs(wrapA(b - WX.loc.wf)))[0],
      S = { x: B.x, z: B.z },
      b1 = crsAt(S.x, S.z, h, 150),
      b2 = crsAt(b1.x, b1.z, w, 180),
      b3 = crsAt(crsAt(b2.x, b2.z, w, -200).x, crsAt(b2.x, b2.z, w, -200).z, h, 70),
      b4 = crsAt(S.x, S.z, h, 42);
    CRS.home = { wf: w, pts: [b1, b2, b3, b4], ok: crsWater(S, b1) && crsWater(b1, b2) && crsWater(b2, b3) && crsWater(b3, b4) };
  }
  return CRS.home.ok ? CRS.home : null;
}
// lay the course round the boat, by the wind; null if there's no room here
function crsLay() {
  const home = crsHome();
  if (home) return home;
  const wf = WIND.wf;
  for (const turn of [0, 0.35, -0.35, 0.7, -0.7])
    for (const side of [1, -1]) {
      const w = wf + turn,
        S = { x: B.x, z: B.z },
        b1 = crsAt(S.x, S.z, w + (side * Math.PI) / 2, 190),
        b2 = crsAt(b1.x, b1.z, w, 210),
        b3 = crsAt(b2.x, b2.z, w + Math.PI + side * 0.35, 330),
        b4 = crsAt(b3.x, b3.z, w - (side * Math.PI) / 2, 150);
      if (crsWater(S, b1) && crsWater(b1, b2) && crsWater(b2, b3))
        return { wf: w, pts: crsWater(b3, b4) ? [b1, b2, b3, b4] : [b1, b2, b3] }; // (the squall leg when there's room)
    }
  return null;
}
function courseStart() {
  const L = crsLay();
  if (!L) return false;
  CRS.g.clear();
  CRS.wf = L.wf;
  CRS.atHome = L === CRS.home;
  CRS.b = L.pts.map((p, k) => Object.assign({ m: crsBuoy(k + 1) }, p));
  CRS.i = 0;
  CRS.on = true;
  CRS.t = 0;
  CRS.legT = 0;
  CRS.fb = {};
  courseMark();
  courseText();
  return true;
}
function courseMark() {
  const P = CRS.b[CRS.i];
  if (P && typeof markSet === 'function') markSet(P.x, P.z, 'Practice buoy ' + (CRS.i + 1));
  CRS.peek = CRS.i ? 1.8 : 0; // (the camera glances at the next one)
}
const crsN = () => CRS.b.length || 3;
const CRS_TXT = [
  () =>
    '<b>Buoy 1 of ' + crsN() + ':</b> straight ahead, wind from the side. Slide the sail bar until the marker sits on the <b>gold line</b>: she speeds up, and <b>sings</b>.',
  () =>
    '<b>Buoy 2 of ' + crsN() + ':</b> into the wind. You can’t sail straight at it: aim beside it, then turn through the wind. That’s a <b>tack</b>.',
  () =>
    '<b>Buoy 3 of ' + crsN() + ':</b> wind behind, so ease the sail out. Dark patches are <b>gusts</b>: sail into one.',
  () =>
    '<b>Last buoy' + (CRS.atHome ? ', at the harbour' : '') + ':</b> a <b>squall</b>! Rain and hard wind. Tap <b>Reef</b> to make the sail smaller, or ease out when she leans hard.'
];
function courseText() {
  const el = $('obCard');
  const t = CRS_TXT[CRS.i] ? CRS_TXT[CRS.i]() : '';
  if (el && el.classList.contains('on')) {
    el.querySelector('.obT').innerHTML = t;
    el.classList.remove('fold');
    el._open = time;
  }
  else if (t && (LOG.ob >= OB_STEPS.length || SET.hints === false)) crsTip(t); // (while the guide runs, its card says it)
}
// a sailor who has finished the guide sees the lesson as the same small strip at the top, for a while; tap it away
let _crsTipT = 0;
function crsTip(t) {
  let d = $('crsTip');
  if (!d) {
    d = document.createElement('div');
    d.id = 'crsTip';
    d.onclick = () => d.classList.remove('on');
    document.body.append(d);
  }
  if (t) d.innerHTML = t;
  d.classList.toggle('on', !!t);
  clearTimeout(_crsTipT);
  if (t) _crsTipT = setTimeout(() => d.classList.remove('on'), 11000);
}
function courseEnd(done) {
  CRS.on = false;
  CRS.hold = 60; // (the wind stays as it is until you're in, then turns back slowly)
  crsTip('');
  CRS.g.clear();
  if (LOG.mark && /Practice buoy/.test(LOG.mark.name || '')) markClear();
  if (done) {
    if (LOG.course !== 1) coins(20, 'the practice course');
    LOG.course = 1;
    saveLogSoon();
    placeEl.textContent = 'Course sailed';
    placeEl.style.opacity = 1;
    placeT = 3;
    ping(784);
    setTimeout(() => ping(1047), 140);
    say(
      '',
      CRS.atHome
        ? 'That’s the whole of it: across, up, down the wind, and through a squall. Now bring her in.'
        : CRS.b.length > 3
        ? 'That’s the whole of it: across, up, down the wind, and through a squall. The rest is just more sea.'
        : 'That’s the whole of it: across, up, and down the wind. The rest is just more sea.'
    );
  }
  // home: the harbour is right there, so that is where the guide goes on
  const z = ISL.find(e => e.o.name === 'Zoutmond');
  if (CRS.atHome && z && LOG.ob <= obAt('dock') && !LOG.visited.Zoutmond) {
    const l = Math.hypot(CRS.home.pts[3].x - z.o.x, CRS.home.pts[3].z - z.o.z);
    markSet(z.o.x + ((CRS.home.pts[3].x - z.o.x) * (l - 62)) / l, z.o.z + ((CRS.home.pts[3].z - z.o.z) * (l - 62)) / l, 'Zoutmond harbour');
  }
}
// the wind holds steady (and fair) while you sail it
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    // (already on the title screen, so it never jumps when the voyage starts; and let go slowly at the end)
    if (!CRS.on && CRS.hold > 0) {
      const k = smooth(0, 20, CRS.hold);
      WIND.wf += wrapA(CRS.wf - WIND.wf) * k;
      WIND.ws += (clamp(WIND.ws, 0.5, 0.75) - WIND.ws) * k;
    } else if (!CRS.on && LOG.course === 0 && LOG.ob === 0 && crsHome()) {
      WIND.wf = CRS.home.wf;
      WIND.ws = clamp(WIND.ws, 0.55, 0.7);
    }
    if (CRS.on) {
      WIND.wf = CRS.wf;
      // (the squall leg blows harder, building up over a few seconds as it arrives)
      if (CRS.i === 3) {
        const k = smooth(0, 6, CRS.t - (CRS.legT || 0));
        WIND.ws = clamp(WIND.ws, 0.5 + 0.45 * k, 0.7 + 0.45 * k); // (no knock-downs while the course is out: see sailing.js)
      } else WIND.ws = clamp(WIND.ws, 0.5, 0.7);
    }
  };
}
SEA_TICKS.push(dt => {
  if (CRS.hold > 0 && !CRS.on) CRS.hold -= B.anchor && CRS.hold > 20 ? 99 : dt;
  if (!CRS.on) return;
  // a glance at the next buoy when you've rounded one (not while you look around yourself)
  if (CRS.peek > 0 && look.id === null) {
    const Q = CRS.b[CRS.i];
    CRS.peek -= dt;
    if (Q) cam.yo += (clamp(wrapA(Math.atan2(-(Q.x - B.x), -(Q.z - B.z)) - B.h), -1.1, 1.1) - cam.yo) * Math.min(1, dt * 3);
    cam.idle = CRS.peek > 0 ? 0 : 9;
  }
  CRS.t += dt;
  // (the guide's own card shows the lesson: never the small strip on top of it as well)
  if (_crsTipT && $('obCard') && $('obCard').classList.contains('on')) {
    crsTip('');
    _crsTipT = 0;
  }
  for (const P of CRS.b) {
    const U = P.m.userData,
      cur = CRS.b[CRS.i] === P;
    P.m.position.set(P.x, seaY(P.x, P.z) - 0.3, P.z);
    P.m.rotation.z = 0.06 * Math.sin(time * 1.3 + P.x);
    // (the one you are heading for stands taller from far off)
    const tall = cur ? flagTall(Math.hypot(P.x - B.x, P.z - B.z)) : 1;
    U.body.scale.setScalar(tall);
    U.glow.position.y = 3.6 * tall;
    U.glow.visible = cur;
    U.ring.visible = cur;
    U.ring.material.opacity = 0.3 + 0.25 * Math.sin(time * 3);
  }
  const P = CRS.b[CRS.i];
  if (!P) return;
  const rel = Math.abs(wrapA(B.h - WIND.wf)),
    NG = D.sail.nogo;
  // talk them through it, once each
  const once = (k, f) => {
    if (!CRS.fb[k]) {
      CRS.fb[k] = 1;
      f();
    }
  };
  if (CRS.i === 0) {
    CRS.green = (B.trimK || 0) > 0.8 ? (CRS.green || 0) + dt : 0;
    if (CRS.green > 2) once('green', () => seaPop('That’s it. Hold it there!', 'gold'));
    if ((B.luffT || 0) > 0.6) once('luff', () => hint('the sail is flapping: slide down to pull it in'));
  }
  if (CRS.i === 1) {
    CRS.close = rel < NG && (B.speed || 0) < 2.5 ? (CRS.close || 0) + dt : 0;
    if (CRS.close > 3) once('nogo', () => sayNow('', 'Too close to the wind: the sail can’t fill. Turn away a little, about half a right angle, until it does.'));
  }
  if (CRS.i === 2) {
    if ((B.gB || 0) > 0.5) once('gust', () => seaPop('Gust! Feel that?', 'gold'));
    // make sure there's a gust to find
    if (!CRS.gustAt && CRS.t - (CRS.legT || 0) > 3 && typeof GUST !== 'undefined') {
      CRS.gustAt = 1;
      const g = GUST.find(q => !q.on) || GUST[0];
      const wx = Math.sin(WIND.wf),
        wz = Math.cos(WIND.wf);
      g.on = 1;
      g.life = 3;
      g.T = 40;
      g.r = 46;
      g.x = B.x - wx * 30 - Math.sin(B.h) * 70;
      g.z = B.z - wz * 30 - Math.cos(B.h) * 70;
    }
  }
  if (CRS.i === 3) {
    if (B.reef) once('reefed', () => seaPop('Reefed: she stands up straighter', 'gold'));
    else if ((B.over || 0) > 0.35) once('lean', () => hint('she’s leaning hard · tap Reef, or ease the sail out'));
  }
  // at the buoy
  // (the squall leg: rain hides things, so after two and a half minutes the buoy counts as found)
  const lastLong = CRS.i === 3 && CRS.t - (CRS.legT || 0) > 150;
  if (Math.hypot(P.x - B.x, P.z - B.z) < (CRS.i === 3 ? 24 : 17) || lastLong) {
    P.m.visible = false;
    ping(880);
    CRS.i++;
    CRS.legT = CRS.t;
    if (CRS.i >= CRS.b.length) return courseEnd(true);
    if (CRS.i === 1 && !CRS.fb.tackOK) seaPop('Buoy 1!', 'gold');
    // the squall: it rolls in from upwind over the last leg, a small one, and passes after the course
    if (CRS.i === 3 && typeof spawnCell === 'function') {
      spawnCell('squall', B.x - Math.sin(WIND.wf) * 140, B.z - Math.cos(WIND.wf) * 140, 0.55);
      sayNow('', 'Look upwind: dark water and rain coming. A squall. Nothing to fear, but she’ll feel it.');
      // (and the Reef button is out for it, pulsing)
      if (typeof OB !== 'undefined') {
        OB.reefTold = true;
        if (typeof obApply === 'function') obApply();
        if (typeof obPulse === 'function') setTimeout(() => obPulse(['#bReef']), 400);
      }
    }
    courseMark();
    courseText();
  }
  // wandered far off: put the course away (it can be sailed again from Zoutmond)
  // (while it is out nothing else happens at sea, so a sailor who has gone his own way is let go soon)
  if (Math.hypot(P.x - B.x, P.z - B.z) > 480 || CRS.t - (CRS.legT || 0) > 240) {
    courseEnd(false);
    if (LOG.course === 0) LOG.course = -1;
    say('', 'You leave the practice buoys behind. The rest you’ll learn at sea.');
  }
});
// a word when a tack comes off during the upwind leg
{
  const _sa = seamAdd;
  seamAdd = function (n, word) {
    if (CRS.on && CRS.i === 1 && /tack/i.test(word || '') && !CRS.fb.tacked) {
      CRS.fb.tacked = 1;
      setTimeout(() => CRS.on && CRS.i === 1 && say('', 'That’s a tack. Keep zig-zagging, tack by tack, up to the buoy.'), 1500);
    }
    return _sa.apply(this, arguments);
  };
}
// the guide: the course is its second step
if (typeof OB_STEPS !== 'undefined') {
  OB_STEPS.splice(1, 0, {
    id: 'course',
    unlock: [],
    // (the first step is only: steer. The buoy is already there)
    text: () => (CRS.on ? CRS_TXT[CRS.i] ? CRS_TXT[CRS.i]() : '' : '<b>Practice:</b> follow the glowing buoys.'),
    done: () => LOG.course !== 0
  });
  if (LOG.ob > OB_STEPS.length) LOG.ob = OB_STEPS.length;
}
SEA_TICKS.push(() => {
  // lay it out when the guide gets to it
  const k = obAt('course');
  if (MENU.title || SET.hints === false) return;
  if (k >= 0 && (LOG.ob === k || (LOG.ob < k && crsHome())) && LOG.course === 0 && !CRS.on && !(typeof CUT !== 'undefined' && CUT.on)) {
    if (!courseStart()) {
      CRS.tries = (CRS.tries || 0) + 1;
      if (CRS.tries > 300) LOG.course = -1; // nowhere to lay it: skip it
    } else setTimeout(courseText, 100);
  }
});
// (no harbour row to sail it again: the course is only the first lesson)

// ---------- easing in: a quieter sea for the first quarter of an hour ----------
SEA_TICKS.push(dt => {
  if (typeof DIR === 'undefined') return;
  const clock = LOG.clock || 0,
    early = (LOG.open || 1) === 1 && clock < 900;
  DIR.minGap = early ? 40 + 90 * (1 - clock / 900) : 40;
  DIR.maxGap = early ? 260 : 110;
  // nothing at all in the first two minutes, or while the course is out
  if ((early && clock < 120) || CRS.on) {
    if (typeof ENC !== 'undefined' && ENC.cool < 6) ENC.cool = 6;
    if (typeof SIGHT !== 'undefined' && SIGHT.cd < 6) SIGHT.cd = 6;
    if (typeof SEV !== 'undefined' && SEV.cd < 6) SEV.cd = 6;
    if (typeof COG !== 'undefined' && !COG.on && COG.cd < 6) COG.cd = 6;
  }
  if (typeof TRF !== 'undefined' && early && TRF.cd < 0.5 && (TRF.ships.length >= 1 || clock < 120 || CRS.on)) TRF.cd = 40;
});
