// =====================================================================
//  DISCOVERY: three finds on every island, a chest on the sandbar at low tide, a chart that fills in
//  as you sail, islanders who gossip about other islands, and small moments when you step ashore
// =====================================================================
saveDefaults({ found: {}, fogc: [], seen: {}, rumor: {}, visited: {} });
const CURIOS = [
  ['a compass that points at you', 'Whoever owned it never needed north.'],
  ['a jar of sea glass', 'Green, blue, one red. Someone sorted them by colour.'],
  ['a carved wooden fish', 'The tail is worn smooth by a thumb.'],
  ['a gull feather quill', 'Ink still dry in the split.'],
  ['a brass button with an anchor', 'Off a captain’s coat. The thread is cut, not torn.'],
  ['a whale’s tooth, scratched with a ship', 'The ship on it has your sails.'],
  ['a tin soldier', 'His paint has gone, except the smile.'],
  ['a key with no lock', 'The bow is shaped like a little boat.'],
  ['a pressed sea pink', 'Kept in a page torn from a logbook.'],
  ['a pebble with a hole', 'Look through it and the horizon is closer.'],
  ['an old coin from the Kingdoms', 'A queen on one side, a wave on the other.'],
  ['a weathervane cockerel', 'It still turns to face the wind, even in your hand.'],
  ['a child’s drawing of a boat', 'Somebody has written your name under it.'],
  ['a bottle with a candle stub', 'Wax runs up, not down.'],
  ['a sailor’s knot, tied tight', 'Nobody on the island can undo it.'],
  ['a lighthouse lens shard', 'It throws a small rainbow on your palm.'],
  ['a bone dice', 'Every face shows a six.'],
  ['a spoon carved from driftwood', 'The handle is a little mermaid.'],
  ['a page of a tide table', 'Next year’s. The handwriting is your own.'],
  ['a painted shell', 'A tiny island painted inside, with a tiny boat.'],
  ['a rope bracelet', 'Woven with blue thread and one hair.'],
  ['a ship in a bottle', 'Empty. The ship has sailed.'],
  ['a lantern hook', 'Bent as if something heavy hung there a long time.'],
  ['a fishbone comb', 'Combs out salt, they say.']
];
const FD = { on: [], bars: [] };
function curiosFor(e) {
  const r = rng((e.o.seed | 0) * 31 + 7),
    out = [];
  while (out.length < 4) {
    const i = Math.floor(r() * CURIOS.length);
    if (!out.includes(i)) out.push(i);
  }
  return out;
}
function foundOf(e) {
  return LOG.found[e.o.name] || (LOG.found[e.o.name] = [0, 0, 0, 0]);
}
// the look of a find: a little wrapped bundle and a sparkle that turns over it
const FMAT = toon(0x8a5a32),
  FMAT2 = toon(0xe0c070),
  GLM = new THREE.MeshBasicMaterial({
    color: 0xfff2b0,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
function findMesh() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), FMAT);
  b.scale.set(1, 0.75, 1);
  b.position.y = 0.2;
  b.castShadow = true;
  g.add(b);
  const k = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 5, 10), FMAT2);
  k.position.y = 0.42;
  k.rotation.x = Math.PI / 2;
  g.add(k);
  const sp = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.1), GLM);
    p.rotation.z = (i * Math.PI) / 2;
    sp.add(p);
  }
  sp.position.y = 1.1;
  g.add(sp);
  g.userData.sp = sp;
  return g;
}
function findsSpawn(e) {
  findsClear(e);
  const L = e.lab;
  if (!L || L.fail || !L.finds) return;
  const F = foundOf(e);
  e.fm = [];
  // (the island's three finds are found by searching, from the harbour card)
  // the low-tide secret: a sandbar off the island, with a chest on it when the water is out
  if ((e.o.seed | 0) % 3 !== 1 && !F[3]) {
    const r = rng((e.o.seed | 0) * 17 + 3);
    let sp = null;
    for (let t = 0; t < 60 && !sp; t++) {
      const a = r() * TAU;
      let d = 5;
      while (d < e.o.r * 2 && groundH(e.o.x + Math.cos(a) * d, e.o.z + Math.sin(a) * d) > -1) d += 2;
      d += 16 + r() * 14;
      const x = e.o.x + Math.cos(a) * d,
        z = e.o.z + Math.sin(a) * d;
      if (
        groundH(x, z) < -3 &&
        !STACKS.some(q => Math.hypot(x - q.o.x, z - q.o.z) < q.o.s * 2 + 14) &&
        !(e.stacks || []).some(q => Math.hypot(x - e.o.x - q.x, z - e.o.z - q.z) < q.r + 14)
      )
        sp = { x, z, a };
    }
    if (sp) {
      const g = new THREE.Group();
      const sand = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 8), toon(0xe2cf9a));
      sand.scale.set(11, 1.6, 5);
      sand.rotation.y = -sp.a;
      g.add(sand);
      for (let k = 0; k < 6; k++) {
        const w = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + Math.random() * 0.4, 0), toon(0x3e5a48));
        w.position.set((Math.random() - 0.5) * 14, 1.3, (Math.random() - 0.5) * 5);
        w.rotation.y = -sp.a;
        g.add(w);
      }
      const ch = new THREE.Group();
      const bx = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.9), toon(0x6a4428));
      bx.position.y = 0.4;
      ch.add(bx);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 1.4, 10, 1, false, 0, Math.PI),
        toon(0x7a5030)
      );
      lid.rotation.z = Math.PI / 2;
      lid.position.y = 0.8;
      ch.add(lid);
      for (const s of [-0.5, 0.5]) {
        const bd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.95), toon(0xc9a040));
        bd.position.set(s, 0.42, 0);
        ch.add(bd);
      }
      ch.position.y = 1.35;
      ch.rotation.y = -sp.a + 0.4;
      ch.rotation.z = 0.12;
      g.add(ch);
      const gl = findMesh().userData.sp;
      gl.scale.setScalar(2.2);
      gl.position.y = 3.6;
      g.add(gl);
      g.userData.sp = gl;
      g.position.set(sp.x, -2, sp.z);
      scene.add(g);
      e.bar = { g, x: sp.x, z: sp.z };
    }
  }
}
function findsClear(e) {
  if (e.fm) for (const q of e.fm) scene.remove(q.m);
  e.fm = null;
  if (e.bar) {
    scene.remove(e.bar.g);
    e.bar = null;
  }
}
// the tide: a slow breath of the sea, about five minutes from low to low
const TIDE = { v: 0.5 };
function tideName() {
  const v = TIDE.v,
    rising = Math.cos((time * TAU) / 300) > 0;
  return v < 0.28 ? 'low tide' : v > 0.75 ? 'high tide' : rising ? 'tide rising' : 'tide falling';
}
function findCollect(e, i, how) {
  const F = foundOf(e),
    c = CURIOS[curiosFor(e)[i]];
  F[i] = 1;
  saveLog();
  ping(990);
  setTimeout(() => ping(1320), 140);
  musicLift(1);
  placeEl.textContent = 'Found ' + c[0];
  placeEl.style.opacity = 1;
  placeT = 4;
  say('', c[1]);
  coins(i === 3 ? 25 : 6, how || 'a find on ' + e.o.name);
}
function findsUpdate(dt) {
  TIDE.v = 0.5 + 0.5 * Math.sin((time * TAU) / 300);
  for (const e of ISL) {
    if (e.fm)
      for (const q of e.fm) {
        const sp = q.m.userData.sp;
        sp.rotation.y += dt * 1.6;
        const s = 0.8 + 0.25 * Math.sin(time * 4 + q.i);
        sp.scale.setScalar(s);
        q.m.children[0].position.y = 0.2 + 0.05 * Math.sin(time * 2 + q.i);
      }
    if (e.bar) {
      const b = e.bar,
        y = lerp(0.35, -2.6, smooth(0.12, 0.6, TIDE.v));
      b.g.position.y += (y - b.g.position.y) * Math.min(1, dt * 2);
      b.g.userData.sp.visible = TIDE.v < 0.3;
      b.g.userData.sp.rotation.y += dt * 1.2;
      if (TIDE.v < 0.3 && Math.hypot(B.x - b.x, B.z - b.z) < 12) {
        scene.remove(b.g);
        e.bar = null;
        findCollect(e, 3, 'the chest on the sandbar off ' + e.o.name);
      }
    }
  }
  const tl = $('tideL');
  if (tl) tl.textContent = (TIDE.v < 0.28 ? '▼ ' : TIDE.v > 0.75 ? '▲ ' : '• ') + tideName();
}
