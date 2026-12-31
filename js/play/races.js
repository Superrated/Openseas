// ---------- races: a course of gates is always waiting somewhere near; sail through the start gate and two other boats race you round it ----------
const RACE = {
  gates: [],
  i: 0,
  t: 0,
  state: 'none',
  cool: 4,
  rivals: [],
  place: 0,
  cd: 0, // the countdown at the start gate
  over: 0, // over the line before the gun: back behind it first
  BAND: [400, -0.05, 0.1], // the others wait for him and chase him, lightly (he asked: "not too much rubber banding"): (metres / this) faster or slower, and at most how much of each
  nope: 0, // seconds without a countdown, after he turned away from one
  lined: 0,
  g: new THREE.Group(),
};
scene.add(RACE.g);
const postMake = () =>
  bakedLOD('race post', 120) || prop(3, (K, C) => {
    placed(K, { s: 0.82, y: -0.05 }, () => pBuoy(K, { col: '#e8792b', top: 'post', h: 7.1 }));
  });
const FLAGG = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 5.9, 0, 0, 4.5, 0, 2.1, 5.2, 0], 3));
  return g;
})();
const waterOK = (x, z) => {
  if (groundH(x, z) > -5) return false;
  for (const e of ISL) if (e.o.big ? islNear(e, x, z, 60) : Math.hypot(x - e.o.x, z - e.o.z) < e.o.r * 1.25 + 25) return false;
  for (const e of ROCKS.concat(STACKS)) if (Math.hypot(x - e.o.x, z - e.o.z) < e.o.s * 2 + 22) return false;
  return true;
};
function clearRivals() {
  RACE.rivals.forEach(r => scene.remove(r.g));
  RACE.rivals = [];
}
function clearCourse() {
  while (RACE.g.children.length) RACE.g.remove(RACE.g.children[0]);
  clearRivals();
  RACE.gates = [];
  RACE.i = RACE.over = RACE.side = RACE.lined = 0;
  RACE.state = 'none';
}
function newCourse() {
  clearCourse();
  const up = WX.loc.wf,
    PAT = [
      [1.75, 0.55, -0.6, 3.05, -1.9, 0.4],
      [-1.7, -0.5, 0.65, -3.0, 1.85],
      [0.5, -0.55, 2.6, -2.7, 0.45, -1.6],
      [2.2, -2.4, 0.5, -0.5, 3.1]
    ];
  for (let tryN = 0; tryN < 30; tryN++) {
    const pat = PAT[Math.floor(Math.random() * PAT.length)],
      rot = (Math.random() - 0.5) * 0.5,
      a0 = Math.random() * TAU,
      d0 = 130 + Math.random() * 190;
    let x = B.x + Math.cos(a0) * d0,
      z = B.z + Math.sin(a0) * d0,
      ok = waterOK(x, z);
    const gs = [];
    // the start gate lies more or less square to the first leg
    for (let k = 0; k <= pat.length && ok; k++) {
      let hd = up + rot + pat[Math.min(k, pat.length - 1)];
      // (the start line is one you can come down on from either side with the wind abeam: never a zigzag to the start)
      if (!k) hd = up + Math.sign(wrapA(hd - up) || 1) * clamp(Math.abs(wrapA(hd - up)), 1.15, 1.95);
      const fx = -Math.sin(hd),
        fz = -Math.cos(hd);
      if (k > 0) {
        const L = 150 + Math.random() * 110;
        x += -Math.sin(up + rot + pat[k - 1]) * L;
        z += -Math.cos(up + rot + pat[k - 1]) * L;
      }
      const px = Math.cos(k > 0 ? up + rot + pat[k - 1] : hd),
        pz = -Math.sin(k > 0 ? up + rot + pat[k - 1] : hd),
        W = k === 0 ? 13 : 10;
      if (!waterOK(x, z) || !waterOK(x + px * W, z + pz * W) || !waterOK(x - px * W, z - pz * W)) {
        ok = false;
        break;
      }
      gs.push({ x, z, px, pz, W });
    }
    if (!ok) continue;
    gs.forEach((g, k) => {
      g.posts = [-1, 1].map(sd => {
        const m = postMake();
        m.position.set(g.x + g.px * g.W * sd, 0, g.z + g.pz * g.W * sd);
        RACE.g.add(m);
        const f = new THREE.Mesh(
          FLAGG,
          new THREE.MeshBasicMaterial({ color: 0xefe8d8, side: THREE.DoubleSide })
        );
        m.add(f);
        m.userData.f = f;
        return m;
      });
    });
    RACE.gates = gs;
    RACE.i = 0;
    RACE.t = 0;
    RACE.state = 'ready';
    RACE.place = 0;
    return true;
  }
  RACE.cool = 6;
  return false;
}
// kind: 'racer' (left out), 'pirate' (the black hull), 'cog' (a trader): hull, deck and crew from boat/prop-kit.js; the sails are live
function mkRival(col, sailCol, kind) {
  kind = kind || (col === 0x262428 ? 'pirate' : 'racer');
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  g.add(propRacer(kind, col, sailCol));
  const rig = new THREE.Group();
  rig.position.set(0, 0.3, -0.5);
  g.add(rig);
  const n = kind === 'cog' ? 9 : kind === 'pirate' ? 8 : _rivalNo++ % 4;
  const sm = new THREE.Mesh(rivalGeo(5), rivalCloth(col, sailCol, n));
  sm.frustumCulled = false;
  rig.add(sm);
  const jb = new THREE.Mesh(rivalGeo(4), rivalCloth(col, sailCol, -1));
  jb.frustumCulled = false;
  jb.position.set(0, 0.3, -0.5);
  g.add(jb);
  g.userData.jib = jb;
  g.userData.main = sm;
  const pen = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0.2, 0, 0, -0.2, 0, 0, 0, 1.2], 3)
    ),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
  );
  pen.position.set(0, 6.55, -0.5);
  g.add(pen);
  g.userData.pen = pen;
  // (a little lower and fuller, to go with the hulls)
  rig.scale.set(1.2, 0.93, 0.98);
  jb.scale.set(1.15, 0.9, 0.93);
  jb.position.y = 0.75;
  rivalDress(g, rig, col, sailCol, kind);
  g.scale.setScalar(1.15);
  scene.add(g);
  return { g, rig };
}
// what hangs in the rig: the boom and the gold knob's worth of rope
let _rivalNo = 0;
function rivalDress(g, rig, col, sailCol, kind) {
  rig.add(prop(2, (K, C) => K.beam([[0, 0.86, -0.02], [0, 0.94, 2.62]], [0.1, 0.1], 6, kind === 'pirate' ? '#3d2c22' : C.woodM)));
}
// the cloth itself is a picture that moves with the sail: rope round the edge, a head in her own colour, one big sign to know her by.
// (all signs are the same left and right: you see the sail from both sides)
function rivalGeo(n) {
  const g = sailGeo(n), uv = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) uv.push((j / n) * (1 - i / n), i / n);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
const RCLOTH = {};
const RSIGN = {
  0: [[0, 0.55, 0.14, 0.17, 0.52, 0.17, 0.22, -0.08, 0.33, -0.46, 0, -0.23, -0.33, -0.46, -0.22, -0.08, -0.52, 0.17, -0.14, 0.17]], // a star
  1: [[0, 0.6, 0.4, 0, 0, -0.6, -0.4, 0]], // a diamond
  2: [[-0.55, 0.05, 0, 0.5, 0.55, 0.05, 0.55, -0.22, 0, 0.23, -0.55, -0.22], [-0.55, -0.32, 0, 0.13, 0.55, -0.32, 0.55, -0.59, 0, -0.14, -0.55, -0.59]], // two chevrons
  3: [[0, -0.55, 0.5, 0.05, 0.5, 0.32, 0.3, 0.48, 0.12, 0.45, 0, 0.28, -0.12, 0.45, -0.3, 0.48, -0.5, 0.32, -0.5, 0.05]], // a heart
  8: [[-0.46, 0.22, -0.3, 0.55, 0.3, 0.55, 0.46, 0.22, 0.4, -0.02, 0.25, -0.1, 0.25, -0.3, -0.25, -0.3, -0.25, -0.1, -0.4, -0.02], [-0.6, -0.3, -0.52, -0.42, 0.6, -0.66, 0.6, -0.5], [0.6, -0.3, 0.52, -0.42, -0.6, -0.66, -0.6, -0.5]],
  9: [[-0.05, 0.6, 0.05, 0.6, 0.05, -0.5, 0.28, -0.6, -0.28, -0.6, -0.05, -0.5], [-0.6, 0.42, 0.6, 0.42, 0.6, 0.31, -0.6, 0.31], [-0.72, -0.05, -0.28, -0.05, -0.36, -0.24, -0.64, -0.24], [0.72, -0.05, 0.28, -0.05, 0.36, -0.24, 0.64, -0.24], [-0.52, 0.35, -0.48, 0.35, -0.3, -0.05, -0.36, -0.05, -0.5, 0.25, -0.64, -0.05, -0.7, -0.05], [0.52, 0.35, 0.48, 0.35, 0.3, -0.05, 0.36, -0.05, 0.5, 0.25, 0.64, -0.05, 0.7, -0.05]] // scales
};
function rivalCloth(col, sailCol, n) {
  const key = [col, sailCol, n].join();
  if (RCLOTH[key]) return RCLOTH[key];
  const hex = c => '#' + new THREE.Color(c).getHexString(),
    cv = document.createElement('canvas'),
    x = cv.getContext('2d'),
    pir = n === 8 || col === 0x262428,
    own = pir ? '#7a2620' : hex(col),
    poly = (q, c) => {
      x.fillStyle = c;
      x.beginPath();
      for (let i = 0; i < q.length; i += 2) x.lineTo(q[i], q[i + 1]);
      x.closePath();
      x.fill();
    };
  cv.width = 256;
  cv.height = 512;
  // from here in metres: along the foot, and up
  x.setTransform(256 / 2.5, 0, 0, -512 / 5.3, 0, 512);
  poly([0, 0, 2.5, 0, 2.5, 5.3, 0, 5.3], hex(sailCol));
  // sewn from strips, as his own sail is: a row of stitches at each seam, two reef bands, a patch
  x.strokeStyle = pir ? 'rgba(0,0,0,.4)' : 'rgba(120,90,50,.5)';
  x.lineWidth = 0.03;
  x.setLineDash([0.09, 0.06]);
  for (let i = 1; i < 7; i++) x.beginPath(), x.moveTo(i * 0.36, 0), x.lineTo(i * 0.36 * 0.55, 5.3), x.stroke();
  x.setLineDash([]);
  if (n >= 0) {
    poly([0.95, 0.5, 1.4, 0.55, 1.36, 0.95, 0.93, 0.9], pir ? '#4a4048' : '#dcc49a');
    x.strokeStyle = pir ? '#1c181a' : '#7a5636';
    x.lineWidth = 0.075;
    for (const y of [1.0, 2.75]) x.beginPath(), x.moveTo(0, y), x.lineTo(2.5, y + 0.12), x.stroke();
  }
  if (n >= 0) {
    poly([0, 3.55, 2.5, 3.55, 2.5, 5.3, 0, 5.3], own);
    x.save();
    x.translate(0.8, 1.88);
    x.scale(1.0, 1.0);
    x.globalAlpha = 0.86; // (paint on canvas, not a sticker)
    for (const q of RSIGN[n]) poly(q, pir ? '#e6dcc6' : own);
    if (n === 8) poly([-0.29, 0.24, -0.1, 0.3, -0.08, 0.06, -0.27, 0.06], hex(sailCol)), poly([0.29, 0.24, 0.1, 0.3, 0.08, 0.06, 0.27, 0.06], hex(sailCol)), poly([-0.07, -0.12, 0.07, -0.12, 0, 0.02], hex(sailCol));
    x.restore();
  }
  x.strokeStyle = pir ? '#1c181a' : '#6b4830';
  x.lineWidth = 0.17;
  x.beginPath();
  x.moveTo(0, 0), x.lineTo(2.5, 0), x.lineTo(0, 5.3), x.closePath(), x.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return (RCLOTH[key] = new THREE.MeshToonMaterial({ map: t, gradientMap: gm, side: THREE.DoubleSide }));
}
// the start gate: which side he comes from. a: metres still to go to the line, la: metres off the middle of it, off: how far his bow points past it
function raceGate() {
  const g = RACE.gates[0],
    sd = RACE.side || Math.sign((B.x - g.x) * -g.pz + (B.z - g.z) * g.px) || 1,
    nx = g.pz * sd, // (the way over the line)
    nz = -g.px * sd,
    a = -((B.x - g.x) * nx + (B.z - g.z) * nz);
  return { g, sd, nx, nz, a, la: (B.x - g.x) * g.px + (B.z - g.z) * g.pz, off: Math.abs(wrapA(Math.atan2(-nx, -nz) - B.h)) };
}
// he lines up for it: in the lane before the gate, bow on, under way, for a second or so, with three to nine seconds to go.
// Then the count starts, and the two others come up from astern. Whoever only passes, or crosses the lane, hears and sees nothing
function raceLineUp(dt) {
  if (RACE.nope > 0) RACE.nope -= dt;
  const G = raceGate(),
    eta = G.a / Math.max(1, B.speed),
    ok = RACE.nope <= 0 && G.a > 6 && G.off < 0.5 && Math.abs(G.la) < G.g.W + 3 && B.speed > 2.5 && eta > 3 && eta < 9.5 && !B.anchor && !storyMoment();
  RACE.lined = ok ? RACE.lined + dt : 0;
  if (RACE.lined < 0.9) return;
  RACE.lined = 0;
  RACE.side = G.sd;
  RACE.state = 'count';
  RACE.over = 0;
  RACE.i = 0;
  RACE.cd = clamp(eta * 0.82 - 0.5, 3, 9); // (hold your course and you are a second late; a little more speed and you hit it)
  raceField(G);
  rcfTell('start');
  ping(660);
}
// the two others: so far behind the line that they reach it just after the gun
function raceField(G) {
  clearRivals();
  const g0 = G.g,
    cols = [
      [0xa8322a, 0xf6eedb], // Kaat, in the red boat
      [0x3d6b4a, 0xf6eedb]
    ];
  RACE.rivals = cols.map((c, k) => {
    const r = mkRival(c[0], c[1]),
      sd = k ? 1 : -1,
      late = k ? 0.9 + Math.random() * 1.6 : 0.4 + Math.random() * 1.2,
      la = g0.W * 0.62 * sd;
    let d = Math.max(G.a + 14 + 5 * k, 7.5 * (RACE.cd + late));
    while (d > G.a + 4 && !waterOK(g0.x - G.nx * d + g0.px * la, g0.z - G.nz * d + g0.pz * la)) d -= 4;
    return Object.assign(r, {
      x: g0.x - G.nx * d + g0.px * la,
      z: g0.z - G.nz * d + g0.pz * la,
      h: Math.atan2(-G.nx, -G.nz),
      sp: Math.min(10, d / (RACE.cd + late)),
      late,
      la,
      i: 0,
      tack: sd,
      tackT: 0,
      skill: k ? 0.9 + Math.random() * 0.04 : rivalSkill(),
      done: 0,
      wT: 0,
      wf: WX.loc.wf,
      ws: WX.loc.ws,
      heel: 0
    });
  });
}
// the gun: from now on the race runs
function raceGun() {
  const G = raceGate();
  RACE.state = 'on';
  RACE.t = 0;
  RACE.i = 0;
  RACE.place = 0;
  RACE.over = G.a < 0 ? 1 : 0;
  if (RACE.over) rcfTell('early');
  rcfGun();
}
// over the line: now it is his race too
function raceAway() {
  RACE.i = 1;
  RACE.over = 0;
  if (!rcfAway(RACE.t)) ping(880);
  rivalStart(); // (who she is and why it matters: play/rival.js)
}
// he turned away from it: the others sail on, and nobody says a word
function raceOff() {
  RACE.state = 'ready';
  RACE.i = RACE.over = RACE.side = 0;
  RACE.nope = 25;
  for (const r of RACE.rivals) r.quit = 25;
  if (storyMoment()) clearRivals();
}
// DEV: a new course somewhere off Zoutmond, and he lies before its start gate (play/dev-opinion.js)
function raceDev() {
  if (REG.on) regEnd(null); // (one race at a time)
  const z = ISL.find(e => e.o.name === 'Zoutmond');
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * TAU,
      d = z.o.r + 350 + Math.random() * 500;
    if (!waterOK(z.o.x + Math.sin(a) * d, z.o.z + Math.cos(a) * d)) continue;
    devTo(z.o.x + Math.sin(a) * d, z.o.z + Math.cos(a) * d);
    if (!newCourse()) continue;
    const g = RACE.gates[0],
      n = RACE.gates[1],
      s = Math.sign(-(n.x - g.x) * g.pz + (n.z - g.z) * g.px) || 1,
      x = g.x + g.pz * s * 100,
      z1 = g.z - g.px * s * 100;
    if (!waterOK(x, z1) || !waterOK((x + g.x) / 2, (z1 + g.z) / 2)) continue;
    B.x = B.px = x;
    B.z = B.pz = z1;
    B.h = Math.atan2(-(g.x - x), -(g.z - z1));
    B.speed = 4;
    return true;
  }
  return false;
}
// straight through the gate without a countdown (he came round a corner to it): the race starts there and then
function startRace() {
  const g = RACE.gates[0];
  RACE.side = Math.sign(-Math.sin(B.h) * g.pz + Math.cos(B.h) * g.px) || 1; // (the way he is going)
  const G = raceGate();
  RACE.cd = 0;
  raceField(Object.assign(G, { a: 2 }));
  RACE.state = 'on';
  RACE.t = 0;
  RACE.place = 0;
  raceAway();
}
const _w3 = {},
  G0N = [0, 0];
// what is still to sail from here, gate by gate
function raceLeft(p, i) {
  let d = 0,
    x = p.x,
    z = p.z;
  for (let k = i; k < RACE.gates.length; k++) {
    d += Math.hypot(RACE.gates[k].x - x, RACE.gates[k].z - z);
    x = RACE.gates[k].x;
    z = RACE.gates[k].z;
  }
  return d;
}
// a start gate you could sail to now (it is put away during the practice course, the regatta and the other story moments)
const raceWaiting = () => RACE.state === 'ready' && RACE.g.visible;
function raceUpdate(dt) {
  if (!D.sail.races) {
    if (RACE.state !== 'none') clearCourse();
    return;
  }
  // one set of buoys at a time: no start gate while a lesson or a guardian has buoys of its own out
  if (RACE.state === 'count' && (storyMoment() || lessonAhead())) raceOff();
  if (RACE.state === 'ready' || RACE.state === 'none') {
    RACE.g.visible = !(storyMoment() || lessonAhead());
    if (!RACE.g.visible) return;
  }
  if (RACE.state === 'none' || RACE.state === 'done') {
    RACE.cool -= dt;
    if (RACE.cool < 0) newCourse();
    if (RACE.state === 'none') return;
  }
  const G = RACE.gates,
    nx = RACE.state === 'done' ? null : G[RACE.i];
  // posts ride the sea; the flag colours tell you which gate is next
  // only the buoys that matter show: the start gate while it waits; in the race the gate you are heading for and the one after it
  G.forEach((g, k) => {
    const show =
      RACE.state === 'ready' || RACE.state === 'count' ? k === 0 : RACE.state === 'on' ? k === RACE.i || k === RACE.i + 1 : false;
    g.posts.forEach(m => {
      m.visible = show;
    });
  });
  G.forEach((g, k) =>
    g.posts.forEach((m, q) => {
      if (!m.visible) return;
      m.position.y = seaY(m.position.x, m.position.z);
      m.rotation.z = 0.1 * Math.sin(time * 1.3 + k + q);
      m.userData.f.material.color.setHex(
        k < RACE.i || RACE.state === 'done' ? 0x7d8790 : k === RACE.i ? 0xff8a2b : 0xefe8d8
      );
      m.userData.f.rotation.y = WIND.wf + Math.PI / 2 + 0.3 * Math.sin(time * 7 + k);
    })
  );
  // the next gate stands tall from far off (no pillars of light any more)
  G.forEach((g, k) =>
    g.posts.forEach(m => m.visible && m.scale.setScalar(g === nx ? flagTall(Math.hypot(m.position.x - B.x, m.position.z - B.z)) : 1))
  );
  const dxB = B.x - B.px,
    dzB = B.z - B.pz;
  if (RACE.state === 'ready') raceLineUp(dt);
  if (RACE.state === 'count' || (RACE.state === 'on' && !RACE.i)) {
    // the start: the count, the gun, over the line
    const Q = raceGate();
    rcfLine(Q.g.posts[0].position, Q.g.posts[1].position, 1, RACE.state === 'on');
    if (RACE.state === 'count') {
      RACE.turn = Q.off > 1.4 && Q.a > 0 ? (RACE.turn || 0) + dt : 0;
      if (Q.a > 95 || Q.a < -45 || Math.abs(Q.la) > 45 || RACE.turn > 2.5 || B.anchor) return raceOff();
      if ((RACE.cd = rcfTick(RACE.cd, dt)) <= 0) raceGun();
    } else if (RACE.over) {
      if (Q.a > 0) raceAway();
      else if (Q.a < -110 || RACE.t > 60) return raceOff();
    } else if (Q.a < 0 && Math.abs(Q.la) < Q.g.W + 4) raceAway();
    else if (RACE.t > 14 || Q.a > 95 || Math.abs(Q.la) > 45) return raceOff();
  } else if (nx) {
    // did the boat's last step cross the line between the two posts?
    const a0 = (B.px - nx.x) * -nx.pz + (B.pz - nx.z) * nx.px,
      a1 = (B.x - nx.x) * -nx.pz + (B.z - nx.z) * nx.px,
      la = (B.x - nx.x) * nx.px + (B.z - nx.z) * nx.pz;
    if (a0 * a1 <= 0 && Math.abs(la) < nx.W + 1.5 && (dxB || dzB)) {
      if (RACE.state === 'ready') {
        if (!storyMoment() && Math.abs(Math.sin(B.h) * nx.px + Math.cos(B.h) * nx.pz) < 0.5) startRace(); // (at a slant he only passes)
      } else {
        RACE.i++;
        ping(880);
        if (RACE.i >= G.length) {
          const pl = 1 + RACE.rivals.filter(r => r.done).length;
          RACE.place = pl;
          RACE.state = 'done';
          RACE.cool = 16;
          LOG.races = (LOG.races || 0) + 1;
          if (pl === 1) LOG.wins = (LOG.wins || 0) + 1;
          rivalEnd(pl, RACE.rivals[0] && RACE.rivals[0].done);
          say(
            '',
            (pl === 1 ? 'First across the line' : pl === 2 ? 'Second' : 'Third and last') +
              ' in ' +
              fmtT(RACE.t) +
              '. ' +
              (LOG.wins || 0) +
              ' won of ' +
              LOG.races +
              ' sailed.'
          );
          setTimeout(() => ping(pl === 1 ? 1320 : 990), 200);
        }
      }
    }
  }
  if (nx && RACE.state !== 'count') {
    const far = Math.hypot(B.x - nx.x, B.z - nx.z);
    if (RACE.state === 'ready' && far > 950) {
      RACE.state = 'none';
      clearCourse();
      RACE.cool = 1;
      return;
    }
    if (RACE.state === 'on' && far > 900) {
      say('', 'Race abandoned.');
      clearCourse();
      RACE.cool = 8;
      return;
    }
  }
  if (RACE.state === 'on') RACE.t += dt;
  // (the way over the start line)
  if (RACE.side && G[0]) (G0N[0] = G[0].pz * RACE.side), (G0N[1] = -G[0].px * RACE.side);
  // the other boats: they sail the same wind you do, tack when they must, and are a little slower than a well-sailed boat
  const NG = D.sail.nogo;
  if (RACE.rivals.length && RACE.rivals[0].quit && !((RACE.rivals[0].quit -= dt) > 0 && Math.hypot(RACE.rivals[0].x - B.x, RACE.rivals[0].z - B.z) < 180)) clearRivals();
  for (const r of RACE.rivals) {
    r.wT -= dt;
    if (r.wT < 0) {
      r.wT = 0.4;
      windAt(r.x, r.z, _w3);
      r.wf = _w3.wf;
      r.ws = _w3.ws * MC.wind;
      // (how far she is ahead of him or behind, along the course)
      r.ld = RACE.i ? raceLeft(r, r.i) - raceLeft(B, RACE.i) : 0;
    }
    rcfShade(r, dt);
    const tg = G[Math.min(r.i, G.length - 1)],
      start = !r.i && !r.quit, // (still before the line)
      hb = start ? Math.atan2(-(tg.x + tg.px * r.la - r.x), -(tg.z + tg.pz * r.la - r.z)) : Math.atan2(-(tg.x - r.x), -(tg.z - r.z)),
      rel = wrapA(hb - r.wf);
    let want = hb;
    r.tackT += dt;
    if (r.done || r.quit) {
      want = r.h;
    } else if (start) {
      want = Math.hypot(tg.x + tg.px * r.la - r.x, tg.z + tg.pz * r.la - r.z) < 6 ? r.h : hb;
    } else if (Math.abs(rel) < NG + 0.14) {
      if (
        (Math.sign(rel || 1) !== r.tack && Math.abs(rel) > 0.3 && r.tackT > 7) ||
        r.tackT > 30 + 10 * r.skill ||
        (r.lee && r.tackT > 6) // (somebody sits on her wind)
      ) {
        r.tack = -r.tack;
        r.tackT = 0;
      }
      want = r.wf + r.tack * (NG + 0.13);
    } else r.tack = Math.sign(rel);
    if (!r.done && !r.quit && !start) want = rcfHelm(r, want, tg, dt);
    r.h += clamp(wrapA(want - r.h) * 2, -1, 1) * 0.9 * dt;
    const ar = Math.abs(wrapA(r.h - r.wf)),
      band = 1 + clamp(((r.ld || 0) - Math.sign(r.ld || 0) * 30) / RACE.BAND[0], RACE.BAND[1], RACE.BAND[2]) * (Math.abs(r.ld || 0) > 30);
    let sp = r.done ? 2 : D.sail.speed * Math.min(1.25, rcfWs(r, r.ws)) * polar(ar, NG) * r.skill * band * 1.18;
    if (start && RACE.state === 'count') sp = Math.min(10, Math.max(1, -((r.x - tg.x) * G0N[0] + (r.z - tg.z) * G0N[1])) / Math.max(0.5, RACE.cd + r.late));
    r.sp += (sp - r.sp) * Math.min(1, dt * 0.7);
    r.x += -Math.sin(r.h) * r.sp * dt;
    r.z += -Math.cos(r.h) * r.sp * dt;
    if (start ? RACE.state === 'on' && (r.x - tg.x) * G0N[0] + (r.z - tg.z) * G0N[1] > 0 : !r.done && !r.quit && Math.hypot(tg.x - r.x, tg.z - r.z) < tg.W + 2) {
      r.i++;
      if (r.i >= G.length) {
        r.done = 1;
      }
    }
    const sd = wrapA(r.h - r.wf) > 0 ? -1 : 1;
    r.rig.rotation.y += (sd * (0.14 + 1.2 * smooth(NG, 2.7, ar)) - r.rig.rotation.y) * Math.min(1, dt * 4);
    {
      const bl = sd * 0.55 * (1 - 0.7 * (r.sh || 0)), // (soft, when somebody sits on her wind)
        fl = 0.03 + 0.12 * (r.sh || 0);
      sailSet(
        r.g.userData.main.geometry,
        5,
        [0, 1.0, 0.12],
        [0, 6.3, 0.1],
        [0, 1.0, 2.5],
        bl,
        fl,
        time + r.skill * 9
      );
      sailSet(
        r.g.userData.jib.geometry,
        4,
        [0, 1.32, -3.35],
        [0, 5.3, -0.05],
        [0, 1.15, -0.12],
        bl * 0.8,
        fl,
        time + 1
      );
      r.g.userData.pen.rotation.y = r.wf - r.h;
    }
    r.heel += ((-sd * 0.12 * r.sp) / 8 - r.heel) * Math.min(1, dt * 2);
    const y = seaY(r.x, r.z),
      fx = -Math.sin(r.h),
      fz = -Math.cos(r.h),
      pt = (seaY(r.x + fx * 2, r.z + fz * 2) - seaY(r.x - fx * 2, r.z - fz * 2)) / 4;
    r.g.position.set(r.x, y - 0.2, r.z);
    r.g.rotation.set(Math.atan(pt) * 0.9, r.h, r.heel);
  }
}
