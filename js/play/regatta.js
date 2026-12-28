// =====================================================================
//  THE ROYAL REGATTA: the first sea's boss
//  Admiral Vane, the King's champion, holds the charter to the next sea. Race her and win it.
//   - It opens on the harbour card at Zoutmond once the mapmaker's islands are done (seaBoss below).
//   - The course is laid out against the wind when you accept: a start line off Zoutmond, then
//       leg 1 downwind to the first mark (her cutter is a little faster here: hang on),
//       leg 2 upwind to the second mark (the wind swings: tack when it heads you and you gain),
//       leg 3 a reach home, with a squall half way (reef in time; she reefs a little late).
//   - Her cutter sails by the same rules as yours (the same polar, the same wind, reefing, tacking),
//     on a sharp line, but she makes small mistakes: now and then a slow tack, and a late reef.
//   - Lose: a tip about the leg where you lost most, and you can race again straight away.
//   - Win: the charter, and the second sea opens. After that: a rematch any time, best time kept.
// =====================================================================
saveDefaults({ vane: { won: false, races: 0, best: 0, met: false } });
const REG = {
  on: false,
  st: 'off',
  g: new THREE.Group(),
  marks: [],
  t: 0,
  legs: [],
  i: 0,
  v: null,
  cd: 0,
  gapLeg: [],
  said: {}
};
scene.add(REG.g);
const REG_NAME = 'the Royal Regatta';
// ---------- the course ----------
function regWaterLine(a, b, clear) {
  for (let k = 0; k <= 12; k++) {
    const x = a.x + ((b.x - a.x) * k) / 12,
      z = a.z + ((b.z - a.z) * k) / 12;
    if (groundH(x, z) > -4 || (typeof blHit === 'function' && blHit(x, z, 40))) return false;
    if (ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + clear)) return false;
  }
  return true;
}
// a start off Zoutmond, a mark downwind, a mark upwind and to the side, all in open water
function regCourse() {
  const z = TEST_ISL('Zoutmond'),
    wf = WX.loc.wf,
    dx = Math.sin(wf),
    dz = Math.cos(wf), // the way the wind blows
    px = Math.cos(wf),
    pz = -Math.sin(wf); // across the wind
  // (on your side of the island if it can be: nobody wants to sail round Zoutmond to get to the start)
  const mine = Math.atan2(B.x - z.o.x, B.z - z.o.z);
  for (let t = 0; t < 160; t++) {
    const a = mine + (Math.random() - 0.5) * (t < 60 ? 2 : t < 100 ? 4 : TAU),
      r = z.o.r + 160 + Math.random() * 200,
      S = { x: z.o.x + Math.sin(a) * r, z: z.o.z + Math.cos(a) * r },
      side = Math.random() < 0.5 ? -1 : 1,
      A = { x: S.x + dx * 430, z: S.z + dz * 430 },
      Bm = { x: S.x - dx * 20 + px * side * 260, z: S.z - dz * 20 + pz * side * 260 };
    if (
      regWaterLine(S, A, 45) &&
      regWaterLine(A, Bm, 45) &&
      regWaterLine(Bm, S, 45) &&
      // (and room to zigzag up to the second mark, on both sides)
      (t > 119 || [-1, 1].every(k => { const c = { x: (A.x + Bm.x) / 2 + px * k * 110, z: (A.z + Bm.z) / 2 + pz * k * 110 }; return regWaterLine(A, c, 20) && regWaterLine(c, Bm, 20); })) &&
      regWaterLine({ x: S.x - dx * 75, z: S.z - dz * 75 }, S, 45)
    )
      return { S, A, B: Bm, dx, dz, px, pz, wf };
  }
  return null;
}
const TEST_ISL = n => ISL.find(e => e.o.name === n);
function regBuoy(col, big) {
  return bakedLOD(col === '#b8432f' ? 'royal red' : 'royal blue', 130) || prop(6, K => placed(K, { s: big ? 1.15 : 0.9 }, () => pBuoy(K, { col, top: 'flag', flag: PROP_C.gold, h: 3.7 })));
}
function regBuild(C) {
  REG.g.clear();
  REG.marks = [];
  // the start line: two royal buoys across the first leg; the finish is the same line
  const L = [
    { x: C.S.x + C.px * 32, z: C.S.z + C.pz * 32 },
    { x: C.S.x - C.px * 32, z: C.S.z - C.pz * 32 }
  ];
  for (const p of L) {
    const m = regBuoy('#2f5f8a', true);
    REG.g.add(m);
    REG.marks.push({ m, x: p.x, z: p.z, line: true });
  }
  for (const [p, n] of [
    [C.A, 'the first mark'],
    [C.B, 'the second mark']
  ]) {
    const m = regBuoy('#b8432f', true);
    REG.g.add(m);
    REG.marks.push({ m, x: p.x, z: p.z, name: n });
  }
  const ring = softRing(6.6, 9.3, { color: 0xffe08a, opacity: 0.6, torn: 0.25 });
  REG.g.add(ring);
  REG.ring = ring;
  // the legs: to A, to B, home through the line
  REG.legs = [
    { x: C.A.x, z: C.A.z, r: 22, name: 'the first mark', kind: 'run' },
    { x: C.B.x, z: C.B.z, r: 22, name: 'the second mark', kind: 'beat' },
    { x: C.S.x, z: C.S.z, r: 34, name: 'the finish line', kind: 'reach', line: true }
  ];
}
// ---------- Admiral Vane's cutter ----------
function regVaneMesh() {
  const { m, sail, pen, jib } = cutterShip(); // boat/ship-build.js
  const fig = castFigure('vane');
  fig.position.set(0.42, 0.75, 2.55);
  fig.rotation.y = Math.PI;
  castAct(fig, 'helm');
  m.add(fig);
  REG.g.add(m);
  return { m, sail, pen, jib, fig };
}
// what her cutter makes of this heading, with these sails (the same rules as the player's boat)
function regVaneSpeed(V, h) {
  const S = D.sail,
    NG = S.nogo,
    ar = Math.abs(wrapA(h - RCF.w.wf));
  const area = 1 - 0.42 * V.reefK,
    clean = RCF.w.ws * area,
    drive = clean > 1.02 ? clean : Math.min(1.02, rcfWs(V, RCF.w.ws) * area), // (a puff in her sails, or your sail in her wind: play/race-craft.js)
    eff =
      drive <= 1.02 ? drive : ar > 2.0 ? Math.min(drive, 1.7) : Math.max(0.55, 1.02 - 0.5 * (drive - 1.02));
  // a sharp crew: always trimmed, in the groove; her cutter is a touch quicker off the wind
  // (your boat earns the same with good trim, the groove and pointing well)
  const sharp = ar < NG + 0.4 ? 1.5 : ar > 2.2 ? 1.1 : 1.32;
  return S.speed * eff * polar(ar, NG) * sharp * (V.over > 0 ? 0.78 : 1);
}
const REG_PACE = 1.24; // how sharp the Admiral sails (1 = as she did when 19 of 20 robots beat her at the first try). Until you have won, every defeat takes a little off: she is the gate to the second sea
function regVaneTick(dt) {
  const V = REG.v,
    S = D.sail,
    NG = S.nogo;
  if (!V) return;
  // she looks at you a beat too long, when you are close
  if (V.M && V.M.fig) castLook(V.M.fig, Math.hypot(V.x - B.x, V.z - B.z) < 45 ? { x: B.x, y: B.y + 1, z: B.z } : null);
  const leg = REG.legs[V.i],
    wait = REG.st === 'toLine' || REG.st === 'count';
  let want,
    hold = 0;
  rcfShade(V, wait ? 0 : dt);
  if (wait) {
    // behind the line with her sails shaking, until it is time: then she comes down on it, to be there just after the gun.
    // (she used to be on her way to the first mark while you were still sailing to the line)
    const C = REG.C,
      px = C.S.x - C.dx * 38 + C.px * 15,
      pz = C.S.z - C.dz * 38 + C.pz * 15,
      d = Math.hypot(px - V.x, pz - V.z),
      q = -((V.x - C.S.x) * C.dx + (V.z - C.S.z) * C.dz),
      go = REG.st === 'count' && REG.cd + V.late < q / 8.2 + 1.6;
    want = go || d < 6 || q < 34 ? Math.atan2(-C.dx, -C.dz) : Math.atan2(-(px - V.x), -(pz - V.z));
    hold = go ? 0 : d < 6 || q < 34 ? 0.25 : Math.min(3, d * 0.3);
    V.away = go;
  } else if (!leg) want = V.h;
  else {
    const toM = Math.atan2(-(leg.x - V.x), -(leg.z - V.z)),
      rel = wrapA(toM - RCF.w.wf);
    if (Math.abs(rel) < NG + 0.12) {
      // to windward: sail close-hauled on a tack; change tack when the mark is past the layline, or when headed
      const cur = Math.sign(wrapA(V.h - RCF.w.wf)) || 1,
        onT = RCF.w.wf + cur * (NG + 0.12),
        other = RCF.w.wf - cur * (NG + 0.12),
        dM = Math.hypot(leg.x - V.x, leg.z - V.z);
      // made-good to the mark on each tack
      const vm = a => (-Math.sin(a) * (leg.x - V.x)) / dM - (Math.cos(a) * (leg.z - V.z)) / dM;
      if (!V.tackT && vm(other) > vm(onT) + 0.12 && V.since > 6) {
        V.tackT = V.slow ? 3.4 : 1.9; // every third tack is a slow one: the same mistakes every race, so skill decides
        V.nT = (V.nT || 0) + 1;
        V.slow = V.nT % 3 === 2;
        V.tackTo = other;
        V.since = 0;
      }
      want = V.tackT ? V.tackTo : onT;
      if (V.lee && !V.tackT && V.since > 6) V.tackT = V.slow ? 3.4 : 1.9, V.tackTo = other, V.since = 0; // (you sit on her wind: she goes the other way)
    } else want = toM;
    want = rcfHelm(V, want, leg, dt);
    // home, with you close behind: she keeps to windward, between you and the wind
    if (V.i === 2 && !V.tackT) {
      const w = -((V.x - B.x) * REG.C.dx + (V.z - B.z) * REG.C.dz),
        ld = regRemain(B.x, B.z, REG.i) - regRemain(V.x, V.z, V.i),
        s = Math.sign(wrapA(want - RCF.w.wf)) || 1;
      if (ld > -5 && ld < 45 && Math.hypot(leg.x - V.x, leg.z - V.z) > 60) want -= s * clamp((14 - w) / 60, 0, 0.22);
    }
    // keep off the land: if it is shoal ahead, go about
    const fx = V.x - Math.sin(V.h) * 30,
      fz = V.z - Math.cos(V.h) * 30;
    if (groundH(fx, fz) > -3 && !V.tackT && V.since > 5) {
      V.since = 0;
      V.tackT = 2.2;
      V.tackTo = RCF.w.wf - (Math.sign(wrapA(V.h - RCF.w.wf)) || 1) * (NG + 0.12);
    }
  }
  // turn toward the wanted heading
  const dh = wrapA(want - V.h),
    rate = V.tackT ? (V.slow ? 0.42 : 0.85) : 0.7;
  V.h += Math.sign(dh) * Math.min(Math.abs(dh), rate * dt);
  if (V.tackT) {
    V.tackT = Math.max(0, V.tackT - dt);
    if (V.tackT === 0) V.tackT = null;
  }
  V.since += dt;
  // reefing: a squall overpowers her until she reefs, and she is a little late
  const sq = typeof SQ !== 'undefined' ? SQ.k : 0;
  V.sqT = sq > 0.3 ? V.sqT + dt : 0;
  V.reef = sq > 0.3 ? V.sqT > 7 : sq < 0.1 ? false : V.reef;
  V.reefK += ((V.reef ? 1 : 0) - V.reefK) * Math.min(1, dt * 2);
  V.over = RCF.w.ws * (1 - 0.42 * V.reefK) > 1.05 ? 1 : 0;
  // she races you, not the clock: ahead of her, she finds more; far behind her, she looks round once too often
  const ld = REG.st === 'race' && leg ? regRemain(V.x, V.z, V.i) - regRemain(B.x, B.z, REG.i) : 0,
    tgt = hold ? hold : regVaneSpeed(V, V.h) * (LOG.vane.won ? REG_PACE : Math.max(0.9, REG_PACE - 0.11 * (LOG.vane.races || 0))) * (1 + (ld > 0 ? Math.min(0.62, Math.max(0, ld - 20) / 200) * (LOG.vane.won ? 1 : Math.max(0.25, 1 - 0.25 * (LOG.vane.races || 0))) : Math.max(-0.17, ld / 420)) + (V.surge > 0 ? 0.25 : 0));
  if (V.surge > 0 && (V.surge -= dt) > 0 && Math.random() < dt * 6) splash(V.x - Math.sin(V.h) * 3.4, V.z - Math.cos(V.h) * 3.4, 0.25);
  V.v += (tgt - V.v) * Math.min(1, dt * (tgt > V.v ? 0.6 : 0.9));
  V.x -= Math.sin(V.h) * V.v * dt;
  V.z -= Math.cos(V.h) * V.v * dt;
  // her cutter on the water: heel with the wind, the sail on the lee side
  const rel = wrapA(V.h - RCF.w.wf);
  V.M.m.position.set(V.x, seaY(V.x, V.z) - 0.15, V.z);
  V.M.m.rotation.set(
    0.04 * Math.sin(time * 1.3),
    V.h,
    -Math.sign(rel) * Math.min(0.3, 0.08 + 0.18 * V.over + 0.1 * RCF.w.ws)
  );
  // (the sails swing over in a tack, and belly out to lee)
  const ls = -Math.sign(rel) || 1;
  V.M.sail.rotation.y += (ls * Math.max(0.15, Math.min(1.25, Math.abs(rel) * 0.5)) - V.M.sail.rotation.y) * Math.min(1, dt * 4);
  V.M.ls = (V.M.ls === undefined ? ls : V.M.ls) + (ls - (V.M.ls === undefined ? ls : V.M.ls)) * Math.min(1, dt * 5);
  V.M.sail.scale.x = V.M.ls * (1 - 0.5 * Math.max(V.sh || 0, hold ? 0.8 : 0)) * (1 + (hold || V.sh > 0.2 ? 0.16 : 0.06) * Math.sin(time * (hold || V.sh > 0.2 ? 11 : 3))) || 0.01;
  V.M.jib.scale.x = V.M.ls * (1 - 0.5 * Math.max(V.sh || 0, hold ? 0.7 : 0)) || 0.01;
  V.M.pen.rotation.y = 0.4 * Math.sin(time * 6);
  if (V.v > 4 && Math.random() < dt * 1.5) splash(V.x - Math.sin(V.h) * 3.4, V.z - Math.cos(V.h) * 3.4, 0.05);
  // rounding her mark
  if (leg && REG.st === 'race' && Math.hypot(leg.x - V.x, leg.z - V.z) < leg.r) {
    V.i++;
    if (V.i < REG.legs.length)
      regCrew(
        [
          'Vane rounds ' + leg.name + '.',
          'The Admiral’s cutter swings round ' + leg.name + ', sails hissing.'
        ][Math.floor(Math.random() * 2)]
      );
    else V.done = REG.t;
  }
}
// ---------- the race ----------
function regRemain(x, z, i) {
  let d = 0,
    px = x,
    pz = z;
  for (let k = i; k < REG.legs.length; k++) {
    d += Math.hypot(REG.legs[k].x - px, REG.legs[k].z - pz);
    px = REG.legs[k].x;
    pz = REG.legs[k].z;
  }
  return d;
}
function regCrew(t) {
  say('Admiral Vane’s crew', t);
}
function regOffer() {
  const C = regCourse();
  if (!C) {
    say(
      '',
      'Old Bertel shakes his head round his pipe: “Not in this wind. The course can’t be laid. Ask again in a while.”'
    );
    return false;
  }
  regBuild(C);
  REG.C = C;
  seaClear(); // (whatever was going on out there makes way: a wreck once took the arrow away from the next mark)
  if (LOG.mark && !/start line|first mark|second mark|finish line/.test(LOG.mark.name || '')) REG.kept = LOG.mark; // (your own mark comes back afterwards)
  REG.ws = clamp(WX.loc.ws * MC.wind, 0.6, 0.8); // a good sailing breeze, whatever the weather was doing
  REG.on = true;
  REG.st = 'toLine';
  REG.t = 0;
  REG.i = 0;
  REG.said = {};
  REG.gapLeg = [];
  REG.v = {
    x: C.S.x - C.dx * 38 + C.px * 15,
    z: C.S.z - C.dz * 38 + C.pz * 15,
    h: WIND.wf + Math.PI,
    late: 0.5 + Math.random() * 1.2 + (LOG.vane.won ? 0 : 0.6 * Math.min(4, LOG.vane.races || 0)), // (how long after the gun she is over the line)
    v: 0,
    i: 0,
    reef: false,
    reefK: 0,
    over: 0,
    sqT: 0,
    since: 10,
    tackT: null,
    slow: false,
    M: regVaneMesh()
  };
  C.P = { x: C.S.x - C.dx * RCF.RUNUP, z: C.S.z - C.dz * RCF.RUNUP }; // (where you wait for the count: a run-up behind the line)
  REG.over = 0;
  markSet(C.P.x, C.P.z, 'The start line');
  LOG.vane.met = true;
  saveLogSoon();
  if (!REG.intro) {
    REG.intro = 1;
    setTimeout(regIntro, 900);
  }
  return true;
}
// the first time: who you are up against
function regIntro() {
  if (!REG.on || REG.st !== 'toLine' || !REG.v || CUT.on) return;
  const V = REG.v,
    M = V.M;
  cutPlay([
    { cut: 'fade', lens: [20, 14], shake: 0.2, hush: 0.5, min: 4, from: cutBoat(3, 9, 1.4), look: () => { const p = M.m.position; return [p.x, p.y + 3, p.z]; }, lines: ['She is already there.'], on: () => cineSfx('sub', 0.3) },
    { lens: [62, 52], shake: 0.4, hush: 0.4, slow: 0.6, min: 3.6, roll: [0.05, 0.13], from: cutOn(M.m, 3, 0.6, -7.5), to: cutOn(M.m, 2.4, 0.8, -6), look: cutOn(M.m, 0, 3, 1), lines: [''], on: () => cineSfx('braam', 0.35) },
    { lens: [30, 20], shake: 0.14, hush: 0.8, min: 4, from: cutFace(M.fig, { d: 2.9, a: 0.4, h: -0.2 }), look: cutEyes(M.fig, -0.04), lines: ['Admiral Vane has never lost this race.'], at: [[0.45, () => castLook(M.fig, { x: B.x, y: B.y + 1, z: B.z })]] }
  ]);
}
function regEnd(msg) {
  REG.on = false;
  REG.st = 'off';
  REG.g.clear();
  REG.v = null;
  if (LOG.mark && /start line|mark|finish/i.test(LOG.mark.name || '')) markClear();
  if (REG.kept && !LOG.mark) markSet(REG.kept.x, REG.kept.z, REG.kept.name);
  REG.kept = null;
  if (msg) say('', msg);
}
function regTick(dt) {
  if (!REG.on) return;
  const C = REG.C;
  REG.t += dt;
  // the marks ride the sea; the next one wears a gold ring
  for (const k of REG.marks) {
    k.m.position.set(k.x, seaY(k.x, k.z) - 0.2, k.z);
    k.m.rotation.z = 0.06 * Math.sin(time * 1.4 + k.x);
  }
  const leg = REG.legs[REG.i],
    tgt = REG.st === 'race' && leg && !REG.over ? leg : REG.st === 'toLine' ? C.P : { x: C.S.x, z: C.S.z };
  REG.ring.position.set(tgt.x, seaY(tgt.x, tgt.z) + 0.1, tgt.z);
  REG.ring.material.opacity = 0.35 + 0.25 * Math.sin(time * 3);
  REG.ring.scale.setScalar(tgt.r ? tgt.r / 9 : 3.5);
  // the arrow always points at the next mark, whatever anybody else wants from it
  {
    const nm = REG.st === 'race' && leg && !REG.over ? leg.name : 'The start line';
    if (!LOG.mark || LOG.mark.name !== nm || (nm === 'The start line' && Math.hypot(LOG.mark.x - tgt.x, LOG.mark.z - tgt.z) > 3)) markSet(tgt.x, tgt.z, nm);
  }
  // which side of the start line you are on (negative: behind it)
  const q = (B.x - C.S.x) * C.dx + (B.z - C.S.z) * C.dz,
    lat = Math.abs((B.x - C.S.x) * C.px + (B.z - C.S.z) * C.pz);
  // the line itself, while it matters
  if (REG.st === 'count' || REG.over || (REG.st === 'toLine' && Math.hypot(B.x - C.S.x, B.z - C.S.z) < 160)) rcfLine(REG.marks[0], REG.marks[1], 1, REG.st === 'race');
  if (REG.st === 'toLine') {
    const d = Math.hypot(B.x - C.P.x, B.z - C.P.z);
    seaPill('&#9872; <b>The Royal Regatta</b> · sail to the start line · ' + Math.round(d) + ' m');
    if (d < 24 || (q < -18 && q > -85 && lat < 45)) {
      REG.st = 'count';
      // (as long as it takes from here, the turn onto the line with it: go for it at once, sail well, and you are there at the gun)
      REG.cd = clamp(-q / 8.5 + Math.abs(wrapA(Math.atan2(-C.dx, -C.dz) - B.h)) * 1.2 + 1, 7, RCF.COUNT);
      rcfTell('start');
      ping(660);
    }
    if (d > 1500 || REG.t > 240) regEnd('Admiral Vane gives up waiting and sails back into Zoutmond.');
  } else if (REG.st === 'count') {
    REG.cd = rcfTick(REG.cd, dt);
    seaPill('&#9872; <b>Start in ' + Math.max(0, Math.ceil(REG.cd)) + '</b>' + (q > 0 ? ' · over the line: <b>go back</b>' : ''));
    if (REG.cd <= 0) {
      REG.st = 'race';
      REG.t0 = REG.t;
      REG.gone = 0;
      rcfGun();
      REG.over = q > 0 ? 1 : 0;
      if (REG.over) rcfTell('early');
      REG.gap0 = regRemain(B.x, B.z, 0) - regRemain(REG.v.x, REG.v.z, 0);
    }
  } else if (REG.st === 'race') {
    if (REG.over && q < 0) {
      REG.over = 0; // (back behind it: now the race is yours too)
      ping(880);
    }
    if (!REG.over && !REG.gone && q > 0) {
      REG.gone = 1;
      rcfAway(REG.t - REG.t0);
      if (!LOG.vane.won) say('', 'Downwind to the first mark: her cutter is quick off the wind. Hang on to her.');
    }
    // rounding your mark (and the finish: through the line)
    if (leg && !REG.over && Math.hypot(leg.x - B.x, leg.z - B.z) < leg.r) {
      const gap = regRemain(B.x, B.z, REG.i + 1) - regRemain(REG.v.x, REG.v.z, REG.v.i);
      REG.gapLeg.push(gap);
      REG.i++;
      ping(880);
      if (REG.legs[REG.i] && typeof markSet === 'function')
        markSet(REG.legs[REG.i].x, REG.legs[REG.i].z, REG.legs[REG.i].name);
      if (REG.i === 1)
        say(
          '',
          'Round the mark! Now upwind to the second. The wind is swinging: when it swings against you, turn, and you gain on her.'
        );
      if (REG.i === 2) say('', 'Round! Now a reach home. Watch the sky: weather is coming.');
    }
    // the wind: shifts you can play on the beat, a squall half way home
    if (REG.i === 1 && typeof WSH !== 'undefined' && WSH.t > 18) WSH.t = 14 + Math.random() * 6;
    // the squall comes when the leader is a third of the way home, upwind of both boats (the reach runs across the wind, so it reaches you both)
    const L3 = Math.hypot(C.B.x - C.S.x, C.B.z - C.S.z),
      lead =
        REG.v.i > REG.i ||
        (REG.v.i === REG.i && regRemain(REG.v.x, REG.v.z, REG.v.i) < regRemain(B.x, B.z, REG.i))
          ? REG.v
          : B,
      leadI = lead === B ? REG.i : REG.v.i;
    if (leadI === 2 && !REG.said.sq && regRemain(lead.x, lead.z, 2) < L3 * 0.7 && typeof SQ !== 'undefined') {
      REG.said.sq = 1;
      SQ.on = true;
      SQ.dx = Math.sin(WX.loc.wf);
      SQ.dz = Math.cos(WX.loc.wf);
      SQ.w = 80;
      SQ.x = (B.x + REG.v.x) / 2 - SQ.dx * 240;
      SQ.z = (B.z + REG.v.z) / 2 - SQ.dz * 240;
      SQ.shift = 0.25;
      SQ.cd = 999;
      regCrew('“Squall to windward!” The Admiral’s crew run to the halyards... but she waits.');
    }
    // the gap: how far the two of you still have to sail
    const mine = regRemain(B.x, B.z, REG.i),
      hers = REG.v.done ? 0 : regRemain(REG.v.x, REG.v.z, REG.v.i),
      gap = Math.round(mine - hers);
    const legN = Math.min(3, REG.i + 1);
    if (REG.over) seaPill('&#9872; <b>Over too soon</b> · back behind the line');
    else seaPill(
      '&#9872; <b>Leg ' +
        legN +
        ' of 3</b> · ' +
        (leg ? leg.name + ' ' + Math.round(Math.hypot(leg.x - B.x, leg.z - B.z)) + ' m' : '') +
        ' · ' +
        (gap > 3
          ? 'Vane <b>' + gap + ' m</b> ahead'
          : gap < -3
            ? 'you lead by <b>' + -gap + ' m</b>'
            : 'level!')
    );
    // half way down the last leg, behind you: she throws everything at it, once
    if (REG.i === 2 && gap < -12 && !REG.said.surge && mine < L3 * 0.62 && REG.v) {
      REG.said.surge = 1;
      REG.v.surge = 6;
      whoosh(0.3, true);
      regCrew('“Everything she has! NOW!” The Admiral’s sail cracks full. She is coming.');
    }
    // a word from her crew when you pass her
    if (gap < -3 && !REG.said['pass' + REG.i]) {
      REG.said['pass' + REG.i] = 1;
      regCrew(
        [
          '“She’s through to windward of us!”',
          '“Trim, you lubbers, she’s passing!”',
          'The Admiral says nothing. Her knuckles are white on the tiller.'
        ][REG.i] || '“She’s ahead!”'
      );
    }
    // the finish
    if (REG.i >= REG.legs.length)
      regFinish(REG.t - REG.t0, REG.v.done ? REG.v.done - REG.t0 : null);
    else if (REG.v.done && !REG.said.vaneIn) {
      REG.said.vaneIn = 1;
      regCrew('The gun goes for the Admiral: she is across the line.');
    }
    if (CAP.t > 0 && !REG.said.cap) {
      REG.said.cap = 1;
      say('', 'Over she goes. The race isn’t lost yet: get her up and sailing!');
    }
    if (Math.hypot(B.x - C.S.x, B.z - C.S.z) > 1600 || REG.t > 900)
      regEnd('You are too far off the course. The race is abandoned.');
  }
  regVaneTick(dt);
}
const regFmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function regFinish(mine, hers) {
  const won = !hers || mine < hers;
  LOG.vane.races++;
  if (won && (!LOG.vane.best || mine < LOG.vane.best)) LOG.vane.best = mine;
  const first = won && !LOG.vane.won;
  if (won) LOG.vane.won = true;
  saveLog();
  regEnd(null);
  if (won) {
    placeEl.textContent = first ? 'The Royal Regatta is yours' : 'Winner · ' + regFmt(mine);
    placeEl.style.opacity = 1;
    placeT = 4;
    if (typeof musicCue === 'function') musicCue('win');
    musicLift(1.6);
    if (typeof progMet === 'function') progMet('regatta');
    if (first) {
      say(
        'Admiral Vane',
        'She hands you a roll of parchment under the King’s seal without looking at you. Then, quietly, as if to herself: “Still the fastest. That was always the problem.” Louder: “The charter. The next sea is yours. We will meet again, out there. We always do.”'
      );
      setTimeout(() => seaProgress(TEST_ISL('Zoutmond')), 5200);
    } else say('Admiral Vane', '“Again you. ' + regFmt(mine) + '.” She almost smiles, and then she doesn’t. “Next time.”');
  } else {
    // a tip for the leg where you lost the most
    const g = [REG.gap0 || 0, ...REG.gapLeg],
      lost = [1, 2, 3].map(k => (g[k] === undefined ? -1e9 : g[k] - g[k - 1]));
    const worst = lost.indexOf(Math.max(...lost));
    const tip = [
      'On the run, keep the sail eased right out and the bar in the green: every boat length counts.',
      'Upwind, tack when the wind swings onto your bow. The other tack is better then: that is where she beat you.',
      'When the squall comes, take in sail before it hits: she is always late, so that is your chance.'
    ][Math.max(0, worst)];
    say('Admiral Vane', '“' + regFmt(hers) + '. Well sailed, but not well enough. It never is.”');
    const tired = LOG.hull < 60;
    setTimeout(
      () =>
        say(
          '',
          tired
            ? 'Tip: your hull is at ' +
                Math.round(LOG.hull) +
                '% and that makes her ' +
                Math.round((1 - hullK()) * 100) +
                '% slower. Repair her at the harbour before you race again.'
            : 'Tip: ' + tip + ' Race her again from the harbour card at Zoutmond.'
        ),
      3800
    );
  }
}
SEA_TICKS.push(regTick);
// the race wind: a steady breeze from where it blew when the course was laid, with the shifts and the squall on top
function raceWind() {
  if (!REG.on || !REG.C) return;
  const sh = (typeof WSH !== 'undefined' ? WSH.cur : 0) + (typeof SQ !== 'undefined' ? SQ.shift * SQ.k : 0);
  WIND.wf = REG.C.wf + sh;
  WIND.ws = REG.ws * (typeof squallK === 'function' ? squallK() : 1);
}
// while racing: no other events, no great wave, no stray squalls
{
  const _ea = encAllowed;
  encAllowed = function () {
    return REG.on ? false : _ea.apply(this, arguments);
  };
  const _wa = waveAllowed;
  waveAllowed = function () {
    return REG.on ? false : _wa.apply(this, arguments);
  };
}
SEA_TICKS.push(() => {
  if (!REG.on) return;
  if (typeof SEV !== 'undefined') SEV.cd = Math.max(SEV.cd, 20);
  if (typeof SQ !== 'undefined' && !REG.said.sq) SQ.cd = Math.max(SQ.cd, 60);
});
// ---------- the gate to the second sea, and the harbour card ----------
// seaBoss(sea): true while that sea's boss still stands between you and the next sea
function seaBoss(cur) {
  if (cur !== 'king' || LOG.vane.won) return false;
  if (LOG.toldBoss !== 'king') {
    LOG.toldBoss = 'king';
    setTimeout(
      () =>
        say(
          'The mapmaker',
          regMissions() >= VANE_NEED
            ? '“The next page is ready, but the charter is the King’s to give, and Admiral Vane guards it. Beat her in the Royal Regatta. You’ll find her on the harbour card.”'
            : '“The next page is ready, but the charter is the King’s to give, and Admiral Vane guards it. She only races sailors with a name: do some work in these waters first. A cargo run, an islander’s job. Then race her.”'
        ),
      2600
    );
  }
  return true;
}
function seaBossNote(cur) {
  return cur === 'king' && !LOG.vane.won ? 'Admiral Vane holds the charter · win the Royal Regatta' : null;
}
// Admiral Vane only races proven sailors: the mapmaker's islands, and some missions done in the Kingdoms
const VANE_NEED = 2;
const regMissions = () =>
  ((LOG.qdone && LOG.qdone.length) | 0) +
  ((LOG.stats && LOG.stats.bounties) | 0) +
  ((LOG.cargoStats && LOG.cargoStats.done + LOG.cargoStats.late) | 0);
hbAddRows(22, e => {
  if (e.o.name !== 'Zoutmond') return null;
  const isl = typeof seaNeed === 'function' ? Math.max(0, seaNeed('king')) : 0,
    mis = Math.max(0, VANE_NEED - regMissions());
  const ready = (SEA_ORDER[LOG.open - 1] === 'king' && isl <= 0 && mis <= 0) || LOG.vane.won || LOG.open >= 2;
  if (!ready) {
    // not yet: what she wants from you first
    const want = [];
    if (isl) want.push(isl === 1 ? 'visit 1 more island' : 'visit ' + isl + ' more islands');
    if (mis)
      want.push(VANE_NEED - mis + '/' + VANE_NEED + ' jobs done (cargo runs, island jobs)');
    return hbRow(
      '&#9872;',
      'The Royal Regatta',
      'Admiral Vane only races proven sailors: ' + want.join(' · '),
      () => {},
      true
    );
  }
  const b = hbRow(
    '&#9872;',
    LOG.vane.won ? 'Rematch: the Royal Regatta' : 'The Royal Regatta: race Admiral Vane',
    LOG.vane.won
      ? LOG.vane.best
        ? 'your best: ' + regFmt(LOG.vane.best)
        : 'race her again'
      : 'win, and the charter to the next sea is yours',
    () => {
      if (regOffer()) {
        if (typeof castOff === 'function') castOff();
        say(
          'Admiral Vane',
          LOG.vane.won
            ? '“Back for more? To the line, then.”'
            : 'She looks at you a beat too long. Her hand tightens on the rail. “So. You’re the one the mapmaker talks about.” Another beat. “To the start line, then. Try to keep up. You never could.”'
        );
      }
    },
    REG.on
  );
  if (!LOG.vane.won) b.classList.add('gold');
  return b;
});
// the logbook: your best time
LOGBOOK_SECTIONS.push({
  tab: 'goals',
  draw: box => {
    if (!LOG.vane.races) return;
    const d = document.createElement('div');
    d.innerHTML =
      '<div class="th">The Royal Regatta</div><div class="tr"><span>' +
      (LOG.vane.won ? 'Winner' : 'Not won yet') +
      ' · ' +
      LOG.vane.races +
      ' race' +
      (LOG.vane.races > 1 ? 's' : '') +
      '</span><i>' +
      (LOG.vane.best ? 'best ' + regFmt(LOG.vane.best) : '') +
      '</i></div>';
    box.append(d);
  }
});
