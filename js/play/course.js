// =====================================================================
//  THE PRACTICE COURSE, AND AN EASY FIRST QUARTER OF AN HOUR
//  A new voyage starts out at sea off Zoutmond with the bow to the first buoy and the wind from the side: she sails there
//  almost by herself. The course is a loop in empty water: out, up, down, and back across the wind, pointing home to the harbour,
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
const crsBody = () => bakedLOD('practice buoy', 110) || prop(4, K => pBuoy(K, { col: PROP_C.red, top: 'cone' }));
function crsBuoy(n) {
  const g = new THREE.Group();
  const body = crsBody();
  g.add(body);
  const glow = gdGlow(0xffd68a, 7);
  const lamp = BAKE.off ? 3.6 : 2.75; // (where its light sits)
  glow.position.y = lamp;
  g.add(glow);
  const ring = softRing(8.6, 10.6, { color: 0xffd68a, opacity: 0.5, torn: 0.25 });
  g.add(ring);
  g.userData = { body, glow, ring, n, lamp, top: BAKE.off ? 3.0 : 3.66 };
  CRS.g.add(g);
  return g;
}
// the first voyage begins well out at sea, a good quarter of a mile off Zoutmond, bow away from the land: the loop lies in open water with nothing
// else in it, and its last buoy points home. Of all the places off the harbour side it takes the emptiest. (The boat is put there by islands/lab-streaming.js)
function crsSpot(e) {
  if (CRS.spot) return CRS.spot;
  const o = e.o,
    q = (e.lms || []).find(l => l.id === 'quay') || { x: 1, z: 0 },
    f = Math.atan2(q.z, q.x),
    hz = { x: o.x + Math.cos(f) * 85, z: o.z + Math.sin(f) * 85 };
  // (the lighthouses and the wonders of this sea must know their places first)
  if (typeof plBuild === 'function') plBuild();
  if (typeof wonBuild === 'function') wonBuild();
  const X = [...PL.list.filter(p => p.kind === 'lh'), ...WON.list].filter(p => Math.hypot(p.x - o.x, p.z - o.z) < 1100);
  let best = null;
  for (const D of [440, 400, 360, 320])
    for (const da of [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.8, -0.8, 1, -1, 1.2, -1.2]) {
      const c = Math.cos(f + da),
        s = Math.sin(f + da),
        S = { x: o.x + c * D, z: o.z + s * D },
        h = Math.atan2(-c, -s);
      for (const w of [h + Math.PI / 2, h - Math.PI / 2]) {
        const b1 = crsAt(S.x, S.z, h, 130),
          b2 = crsAt(b1.x, b1.z, w, 170),
          b3 = crsAt(crsAt(b2.x, b2.z, w, -190).x, crsAt(b2.x, b2.z, w, -190).z, h, 60),
          b4 = crsAt(S.x, S.z, h, -30),
          L = [S, b1, b2, b3, b4, hz];
        let ok = true,
          room = 400;
        for (let i = 0; i < 5 && ok; i++) {
          ok = crsWater(L[i], L[i + 1]);
          for (let k = 0; k <= 6; k++) {
            const x = L[i].x + ((L[i + 1].x - L[i].x) * k) / 6,
              z = L[i].z + ((L[i + 1].z - L[i].z) * k) / 6;
            for (const A of [ROCKS, STACKS]) for (const r of A) room = Math.min(room, Math.hypot(r.o.x - x, r.o.z - z) - (r.o.s || 1) - (i === 4 ? -40 : 0));
            if (i < 4) for (const p of X) room = Math.min(room, Math.hypot(p.x - x, p.z - z) - 60);
            if (i < 4) for (const n of ISL) if (n !== e && n.o.land !== false) room = Math.min(room, Math.hypot(n.o.x - x, n.o.z - z) - n.o.r);
          }
        }
        if (!ok) continue;
        const sc = Math.min(room, 190) - 60 * Math.abs(da) + (D - 300) * 0.25 - 6 * Math.abs(wrapA(w - WX.loc.wf));
        if (!best || sc > best.sc) best = { sc, room, x: S.x, z: S.z, h, w, pts: [b1, b2, b3, b4] };
      }
    }
  return (CRS.spot = best);
}
// nothing else at sea until he has tied up for the first time (or gone his own way): no boats, no beasts, no birds on the bow
const firstSail = () => (LOG.course === 0 || CRS.on || (LOG.course === 1 && lessonAhead())) && !Object.keys(LOG.visited || {}).length && !(LOG.open > 1);
function crsHome() {
  const z = ISL.find(e => e.o.name === 'Zoutmond');
  if (!z || LOG.course !== 0 || !LOG.zStart) return null;
  if (!CRS.home) {
    if (Object.keys(LOG.visited || {}).length) return null;
    const P = crsSpot(z);
    if (!P || Math.hypot(P.x - B.x, P.z - B.z) > 60) return null;
    CRS.home = { wf: P.w, pts: P.pts, ok: true };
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
// the lesson's own short words; everybody else's tips and cards are kept back while it is out (ui/calm.js)
const crsHint = t => !calmBusy() && CALM.hintNow(t);
const crsN = () => CRS.b.length || 3;
const CRS_TXT = [
  () =>
    '<b>Buoy 1 of ' + crsN() + ':</b> straight ahead, with the wind on your cheek. Slide the sail bar slowly to the <b>gold line</b>. You’ll hear when you have it: she <b>sings</b>.',
  () =>
    '<b>Buoy 2 of ' + crsN() + ':</b> that’s where the wind comes from, and no boat sails straight at the wind. Go a bit to one side of it, then swing over and go a bit to the other. Like climbing stairs.',
  () =>
    '<b>Buoy 3 of ' + crsN() + ':</b> now the wind is at your back. Let the sail right out and sit easy. See a dark patch on the water? That’s wind. Go and get it.',
  () =>
    '<b>Last buoy' + (CRS.atHome ? ', on the way home' : '') + ':</b> here comes some weather. If she leans too hard for your liking, tap <b>Less sail</b>. Nobody is ever sorry they took in sail too early.'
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
  d.classList.toggle('ttl', /^\s*<b>/.test(d.innerHTML));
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
        ? 'And that’s all there is to it. The rest is only more sea. Zoutmond lies ahead. Bring her in.'
        : CRS.b.length > 3
        ? 'That’s the whole of it: across, up, down the wind, and through a squall. The rest is just more sea.'
        : 'That’s the whole of it: across, up, and down the wind. The rest is just more sea.'
    );
  }
  // home: the harbour is right there, so that is where the guide goes on
  const z = ISL.find(e => e.o.name === 'Zoutmond');
  if (CRS.atHome && z && LOG.ob <= obAt('dock') && !LOG.visited.Zoutmond) {
    const j = (z.lms || []).find(q => q.id === 'jetty') || { x: 40, z: 0 },
      l = Math.hypot(j.x, j.z) || 1;
    markSet(z.o.x + j.x * (1 + 16 / l), z.o.z + j.z * (1 + 16 / l), 'Zoutmond harbour');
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
    U.glow.position.y = U.lamp * tall;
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
    if (CRS.green > 2) once('green', () => crsHint('that’s it · hear her? hold it there'));
    if ((B.luffT || 0) > 0.6) once('luff', () => crsHint('the sail is flapping: slide down to pull it in'));
  }
  if (CRS.i === 1) {
    CRS.close = rel < NG && (B.speed || 0) < 2.5 ? (CRS.close || 0) + dt : 0;
    if (CRS.close > 3) once('nogo', () => sayNow('', 'You’re pointing right into the wind, and the sail has nothing to hold. Turn away from it, a bit more, a bit more, until she fills.'));
  }
  if (CRS.i === 2) {
    if ((B.gB || 0) > 0.5) once('gust', () => crsHint('a gust · feel that?'));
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
    if (B.reef) once('reefed', () => crsHint('there · see how she stands up again?'));
    else if ((B.over || 0) > 0.35) once('lean', () => crsHint('she’s leaning hard · tap Less sail'));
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
        // the squall: it rolls in from upwind over the last leg, a small one, and passes after the course
    if (CRS.i === 3 && typeof spawnCell === 'function') {
      spawnCell('squall', B.x - Math.sin(WIND.wf) * 140, B.z - Math.cos(WIND.wf) * 140, 0.55);
      sayNow('', 'Look, over where the wind comes from: dark water, and rain on it. That’s a squall. It’s loud, and it’s short. She’s been through worse.');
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
      setTimeout(() => CRS.on && CRS.i === 1 && say('', 'There, you went about. That’s called a tack. A few more of those and you’re up at the buoy.'), 1500);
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
  // (while the course is out, only the lesson talks)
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
