// =====================================================================
//  THE WONDERS: one huge thing in every sea, out in the widest open water, seen from kilometres off.
//  Something to steer for on a long crossing. Sail close (within 80 m) and you find what it hides:
//  coins, a piece of the story (lines.txt, wonder.<sea>) and the islands it lets you see from up there.
//  Once you've seen one from afar it's on your chart.
//   king  The Drowned King's Hand   witch The Leaning Spire        drown The Bell of Saint Brine
//   murk  The Black Galleon         ember The Ember Arch           sleep The Giant's Ribs
//   frost The Frozen Ship           mael  The Last Pillar
// =====================================================================
saveDefaults({ wonders: {}, wonderSeen: {} });
const WON = { list: [], built: false };
const WON_DEF = {
  king: { name: 'The Drowned King’s Hand', make: wonHand },
  witch: { name: 'The Leaning Spire', make: wonSpire },
  drown: { name: 'The Bell of Saint Brine', make: wonBell },
  murk: { name: 'The Black Galleon', make: wonGalleon },
  ember: { name: 'The Ember Arch', make: wonArch },
  sleep: { name: 'The Giant’s Ribs', make: wonRibs },
  frost: { name: 'The Frozen Ship', make: wonFrozen },
  mael: { name: 'The Last Pillar', make: wonPillar }
};
const wm = (c, o) => toon(c, o);
function wPart(g, geo, mat, x, y, z, rx, ry, rz) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = true;
  g.add(m);
  return m;
}
const wGlow = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op || 0.9 });
// each returns { g, solid: [[dx, dz, radius]...] }
function wonHand() {
  const g = new THREE.Group(),
    S = wm(0x9a9284),
    M = wm(0x6f7d4f);
  wPart(g, new THREE.BoxGeometry(16, 6, 14), S, 0, 1, 0, 0.1, 0, 0.05);
  wPart(g, new THREE.BoxGeometry(16.5, 1.2, 14.5), M, 0, 3.6, 0, 0.1, 0, 0.05);
  [-6, -2, 2, 6].forEach((x, i) =>
    wPart(
      g,
      new THREE.CylinderGeometry(1.5, 1.9, 16 + (i === 1 || i === 2 ? 5 : 0), 7),
      S,
      x,
      11 + (i === 1 || i === 2 ? 2.5 : 0),
      -4,
      -0.12,
      0,
      x * 0.012
    )
  );
  wPart(g, new THREE.CylinderGeometry(1.7, 2.2, 12, 7), S, 9, 6, 4, 0, 0, -0.7);
  wPart(g, new THREE.CylinderGeometry(2.6, 3.4, 10, 8), S, 0, -2, 9, 0.5, 0, 0); // the wrist, going under
  return { g, solid: [[0, 0, 11]] };
}
function wonSpire() {
  const g = new THREE.Group(),
    S = wm(0x4a4256),
    T = new THREE.Group();
  wPart(T, new THREE.CylinderGeometry(4, 6.5, 44, 8), S, 0, 18, 0);
  wPart(T, new THREE.ConeGeometry(7.5, 14, 8), wm(0x2f2238), 0, 47, 0);
  for (let k = 0; k < 4; k++)
    wPart(
      T,
      new THREE.BoxGeometry(1.4, 2.6, 0.4),
      wGlow(0x8dff9a),
      Math.sin(k * 1.6) * 4.6,
      12 + k * 8,
      Math.cos(k * 1.6) * 4.6,
      0,
      k * 1.6,
      0
    );
  T.rotation.z = 0.22;
  g.add(T);
  wPart(g, new THREE.CylinderGeometry(10, 12, 5, 8), wm(0x3c3a40), 0, -1.5, 0);
  return { g, solid: [[0, 0, 10]], glow: T.children.filter(c => c.material.type === 'MeshBasicMaterial') };
}
function wonBell() {
  const g = new THREE.Group(),
    S = wm(0x8c8576);
  wPart(g, new THREE.BoxGeometry(14, 30, 14), S, 0, 8, 0);
  for (const [x, z, ry] of [
    [0, 7.1, 0],
    [0, -7.1, 0],
    [7.1, 0, Math.PI / 2],
    [-7.1, 0, Math.PI / 2]
  ])
    wPart(g, new THREE.BoxGeometry(6, 9, 0.4), wm(0x1d2230), x, 17, z, 0, ry, 0);
  wPart(g, new THREE.ConeGeometry(10.5, 10, 4), wm(0x4f6a66), 0, 28, 0, 0, Math.PI / 4, 0);
  const bell = wPart(g, new THREE.CylinderGeometry(1.6, 3.4, 5, 10), wm(0xb08a3a), 0, 16.5, 0);
  return { g, solid: [[0, 0, 10.5]], bell };
}
function wonGalleon() {
  const g = new THREE.Group(),
    H = wm(0x24201f),
    W = new THREE.Group();
  wPart(W, new THREE.BoxGeometry(14, 11, 54), H, 0, 0, 0);
  wPart(W, new THREE.BoxGeometry(14.5, 6, 12), H, 0, 7, 20);
  for (const z of [-14, 2, 16])
    wPart(
      W,
      new THREE.CylinderGeometry(0.6, 0.8, 30 - Math.abs(z) * 0.4, 6),
      wm(0x3a2e28),
      0,
      18,
      z,
      0.12,
      0,
      0
    );
  wPart(
    W,
    new THREE.PlaneGeometry(12, 9),
    new THREE.MeshToonMaterial({
      color: 0x4a4440,
      side: THREE.DoubleSide,
      gradientMap: FK.mat().gradientMap
    }),
    0.6,
    22,
    2,
    0,
    Math.PI / 2,
    0.3
  );
  W.rotation.set(0.12, 0.6, 0.32);
  W.position.y = -1.5;
  g.add(W);
  const lamp = wPart(g, new THREE.SphereGeometry(0.8, 8, 6), wGlow(0x9fd3c7, 0.7), 0, 9, 24);
  return {
    g,
    solid: [
      [0, 0, 13],
      [8, 17, 9],
      [-8, -17, 9]
    ],
    glow: [lamp]
  };
}
function wonArch() {
  const g = new THREE.Group(),
    S = wm(0x3a3330);
  wPart(g, new THREE.CylinderGeometry(5, 7, 30, 7), S, -14, 12, 0, 0, 0, 0.12);
  wPart(g, new THREE.CylinderGeometry(5, 7, 30, 7), S, 14, 12, 0, 0, 0, -0.12);
  wPart(g, new THREE.BoxGeometry(38, 7, 11), S, 0, 28, 0);
  const cr = [];
  for (let k = 0; k < 6; k++)
    cr.push(
      wPart(
        g,
        new THREE.BoxGeometry(0.5, 7, 0.3),
        wGlow(0xff7a2a),
        (k < 3 ? -14 : 14) + (k % 3) * 1.6 - 1.6,
        6 + k * 3,
        5.8,
        0,
        0,
        0.3
      )
    );
  return {
    g,
    solid: [
      [-14, 0, 7.5],
      [14, 0, 7.5]
    ],
    glow: cr
  };
}
function wonRibs() {
  const g = new THREE.Group(),
    Bo = wm(0xe6dfcf);
  for (let k = 0; k < 8; k++) {
    const r = 12 - Math.abs(k - 3.5) * 1.3;
    wPart(g, new THREE.TorusGeometry(r, 0.8, 5, 14, Math.PI), Bo, 0, -1, -28 + k * 7, 0, 0, 0);
  }
  wPart(g, new THREE.CylinderGeometry(1.2, 1.2, 56, 6), Bo, 0, 10, -4, Math.PI / 2, 0, 0);
  wPart(g, new THREE.BoxGeometry(7, 5, 10), Bo, 0, 3, 26, -0.3, 0, 0); // the skull
  return {
    g,
    solid: [
      [0, -10, 7],
      [0, 10, 7]
    ]
  };
}
function wonFrozen() {
  const g = new THREE.Group(),
    I = wm(0xd8ecf2),
    ice = wPart(g, new THREE.IcosahedronGeometry(1, 1), I, 0, 4, 0);
  ice.scale.set(22, 16, 16);
  // the Wren herself (boat/ship-build.js), held in the side of it, bow up; big, because you see her from far off
  const W = wrenShip('ice');
  W.scale.setScalar(3);
  W.position.set(13, 5.5, 7);
  W.rotation.set(0.2, 0.45, -0.22);
  g.add(W);
  for (const [x, y, z, r] of [[8, 3, 14, 6], [17, 1.5, -1, 5], [19, 0.5, 10, 4.5], [6, 6, -6, 9]]) wPart(g, new THREE.IcosahedronGeometry(r, 0), I, x, y, z, 0.3 * x, z, 0);
  return { g, solid: [[0, 0, 20]] };
}
function wonPillar() {
  const g = new THREE.Group(),
    S = wm(0x6d6a74);
  wPart(g, new THREE.CylinderGeometry(4.5, 5.5, 52, 10), S, 0, 22, 0);
  wPart(g, new THREE.BoxGeometry(12, 3, 12), S, 0, 49, 0, 0, 0.3, 0.12);
  const rings = [];
  for (let k = 0; k < 3; k++)
    rings.push(
      wPart(
        g,
        new THREE.TorusGeometry(6.5 + k, 0.25, 4, 24),
        wGlow(0x9fc8ff, 0.6),
        0,
        12 + k * 13,
        0,
        Math.PI / 2,
        0,
        0
      )
    );
  return { g, solid: [[0, 0, 7]], glow: rings };
}

// ---------- where: the widest open water of each sea ----------
function wonBuild() {
  if (WON.built || !ISL.length || typeof seaAt !== 'function') return;
  WON.built = true;
  for (const reg of SEA_ORDER) {
    const D = WON_DEF[reg],
      isl = ISL.filter(e => e.o.reg === reg);
    if (!D || !isl.length) continue;
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const e of isl) {
      x0 = Math.min(x0, e.o.x);
      x1 = Math.max(x1, e.o.x);
      z0 = Math.min(z0, e.o.z);
      z1 = Math.max(z1, e.o.z);
    }
    let best = null;
    // (the widest water there is: if no spot is that clear, ask for a little less, until one is. The Arch
    //  and the Wren in the ice must always exist, or the story stops)
    for (const [gap, pg] of [
      [350, 500],
      [240, 350],
      [150, 220],
      [90, 120]
    ]) {
    if (best) break;
    for (let i = 0; i <= 14; i++)
      for (let j = 0; j <= 14; j++) {
        const x = x0 + ((x1 - x0) * i) / 14,
          z = z0 + ((z1 - z0) * j) / 14;
        if (seaAt(x, z) !== reg) continue;
        const near = Math.min(...ISL.map(e => Math.hypot(e.o.x - x, e.o.z - z) - e.o.r));
        if (
          near < gap ||
          groundH(x, z) > -12 ||
          (typeof PL !== 'undefined' && PL.list.some(p => Math.hypot(p.x - x, p.z - z) < pg))
        )
          continue;
        // the widest water, but not off at the edge of the sea
        const score = Math.min(near, 1400);
        if (!best || score > best.s) best = { x, z, s: score };
      }
    }
    if (!best) continue;
    const W = D.make();
    W.g.position.set(best.x, 0, best.z);
    W.g.rotation.y = (reg.length * 1.3) % TAU;
    W.g.visible = false;
    scene.add(W.g);
    const cs = Math.cos(W.g.rotation.y),
      sn = Math.sin(W.g.rotation.y);
    W.col = (W.solid || []).map(([dx, dz, s]) => ({
      x: best.x + dx * cs + dz * sn,
      z: best.z - dx * sn + dz * cs,
      s: s / 1.35
    }));
    WON.list.push(Object.assign(W, { reg, name: D.name, x: best.x, z: best.z }));
  }
}
SEA_TICKS.push(dt => {
  if (!WON.built) return wonBuild();
  for (const W of WON.list) {
    const d = Math.hypot(W.x - B.x, W.z - B.z);
    W.g.visible = d < 3900;
    if (!W.g.visible) continue;
    W.g.position.y = seaY(W.x, W.z) * 0.3;
    for (const q of W.glow || [])
      q.material.opacity = 0.45 + 0.4 * Math.max(DARK, 0.3) + 0.1 * Math.sin(time * 2 + q.id);
    if (W.bell) W.bell.rotation.z = 0.1 * Math.sin(time * 0.8);
    // solid
    if (typeof STACKS !== 'undefined')
      for (const c of W.col) if (!STACKS.some(s => s.o === c)) STACKS.push({ o: c });
    // seen from afar: it goes on your chart
    if (d < 3000 && !LOG.wonderSeen[W.reg]) {
      LOG.wonderSeen[W.reg] = 1;
      saveLogSoon();
      if (typeof seaOpen !== 'function' || seaOpen(W.reg))
        hint(W.name + ' on the horizon · it’s on your chart');
    }
    if (
      d < 600 &&
      !LOG.wonders[W.reg] &&
      !(typeof SEV !== 'undefined' && SEV.cur) &&
      !(typeof ENC !== 'undefined' && ENC.cur)
    )
      seaPill('&#10022; <b>' + W.name + '</b> · sail close to see what it hides · ' + Math.round(d) + ' m');
    if (d < 80 && !LOG.wonders[W.reg]) wonFind(W);
  }
});
function wonFind(W) {
  LOG.wonders[W.reg] = 1;
  coins(40, W.name);
  // from up there you can see islands: the two nearest you haven't found go on the chart
  const un = ISL.filter(
    e => e.o.reg === W.reg && e.o.land !== false && !LOG.visited[e.o.name] && !LOG.seen[e.o.name]
  )
    .sort((a, b) => Math.hypot(a.o.x - W.x, a.o.z - W.z) - Math.hypot(b.o.x - W.x, b.o.z - W.z))
    .slice(0, 2);
  for (const e of un) {
    LOG.seen[e.o.name] = 1;
    LOG.rumor[e.o.name] = 1;
  }
  saveLog();
  const story = lineFrom('wonder.' + W.reg) || '';
  if (typeof evShow === 'function')
    evShow(
      'find',
      '<b>' +
        W.name +
        '</b>' +
        story +
        (un.length ? '<br><i>From here you can see ' + un.map(e => e.o.name).join(' and ') + '.</i>' : '') +
        '<div class="dl"><span class="p">+40 coins</span></div>',
      9
    );
  else say('', W.name + '. ' + story);
  if (typeof musicCue === 'function') musicCue('discover');
  if (typeof progMet === 'function') progMet('wonder:' + W.reg);
}
// on the chart: a small star and the name, once seen
(window.WC_OVER = window.WC_OVER || []).push((c, P, dpr) => {
  for (const W of WON.list) {
    if (!LOG.wonderSeen[W.reg]) continue;
    const [x, y] = P(W.x, W.z);
    c.save();
    c.fillStyle = LOG.wonders[W.reg] ? '#b8892c' : '#5a4632';
    c.font = 'bold ' + 15 * dpr + 'px "IM Fell English",Georgia,serif';
    c.textAlign = 'center';
    c.fillText('✦', x, y + 5 * dpr);
    c.font = 'italic ' + 11 * dpr + 'px "IM Fell English",Georgia,serif';
    c.fillText(W.name, x, y + 18 * dpr);
    c.restore();
  }
});
