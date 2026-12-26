// =====================================================================
//  DISCOVERY: one find on every island (its picture: discovery/find-pics.js), a chest on the sandbar at low tide, a chart that fills in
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
  ['a fishbone comb', 'Combs out salt, they say.'],
  ['a thimble full of sand', 'It never quite empties.'],
  ['a wooden shoe, very small', 'The left one. The right one is on another island, they say.'],
  ['a cork with teeth marks', 'Somebody was thirsty, or very bored.'],
  ['a ship’s biscuit', 'Older than you. Still not mouldy.'],
  ['a glass marble', 'There is a storm inside it, no bigger than a pea.'],
  ['a button eye', 'Off a rabbit, by the look of it.'],
  ['a candle shaped like a bell', 'Never lit. The wick is wet.'],
  ['a coil of red wool', 'The end has been cut clean.'],
  ['half a map of nowhere', 'The coast on it is very well drawn.'],
  ['a wax seal, unbroken', 'No letter. Only the seal.'],
  ['a flute with no holes', 'It hums when the wind is north.'],
  ['a brass compass, stopped', 'It points at you.'],
  ['a feather as long as your arm', 'Nobody can say from what.'],
  ['a chalk drawing on a slate', 'A sun, a boat, two people. Rubbed out and drawn again, many times.'],
  ['a fishing float, painted blue', 'Twelve notches cut into it. A good year.'],
  ['a lady’s glove', 'Grey. Good leather. Salt to the elbow.'],
  ['a clay pipe', 'Still warm, but that will be the sun.'],
  ['a tooth in a matchbox', 'A milk tooth. The box says: do not lose.'],
  ['a horseshoe', 'There has never been a horse on this island.'],
  ['a church key', 'The church went under a long time ago.'],
  ['a lump of green glass', 'Smooth as a sweet. You nearly try it.'],
  ['a spyglass with no glass', 'Everything looks closer anyway.'],
  ['a paper boat', 'Dry, after all that way.'],
  ['a bent spoon', 'Used to dig, not to eat.'],
  ['a string of eleven beads', 'There is a gap where the twelfth was.'],
  ['a snuffbox', 'Full of birdseed.'],
  ['a very old onion', 'It has started to grow.'],
  ['a ribbon tied to a stone', 'So it would not blow away. It worked.'],
  ['a sundial, pocket size', 'It is a few minutes ahead.'],
  ['a cracked blue cup', 'Mended once already, with great care.'],
  ['a captain’s whistle', 'It only makes the sound of breath.'],
  ['a jar of buttons', 'Every one from a different coat.'],
  ['a sailmaker’s needle', 'Threaded, and waiting.'],
  ['a page of sums', 'Someone was working out how many days. The answer is crossed out.'],
  ['a wooden gull', 'One wing has been held so often it shines.'],
  ['a ring of rope', 'Too small for a boat, too big for a finger.']
];
const FD = { on: [], bars: [] };
// each island has four. The first of them is on no other island, so a voyage does not turn up the same trinket twice.
// (a save from before there were sixty keeps the things it had already found: LOG.curOld)
saveDefaults({ curOld: null });
const CUR_N0 = 24;
if (!LOG.curOld) LOG.curOld = Object.keys(LOG.found || {}).filter(n => LOG.found[n].some(q => q));
function curiosFor(e) {
  const old = LOG.curOld.includes(e.o.name),
    r = rng((e.o.seed | 0) * 31 + 7),
    n = old ? CUR_N0 : CURIOS.length,
    out = old ? [] : [(Math.max(0, ISL.indexOf(e)) * 7 + 5) % n];
  while (out.length < 4) {
    const i = Math.floor(r() * n);
    if (!out.includes(i)) out.push(i);
  }
  return out;
}
function foundOf(e) {
  return LOG.found[e.o.name] || (LOG.found[e.o.name] = [0, 0, 0, 0]);
}
// the look of a find: a little wrapped bundle and a sparkle that turns over it
const GLM = new THREE.MeshBasicMaterial({
    color: 0xfff2b0,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
function findMesh() {
  const g = new THREE.Group();
  g.add(propBundle());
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
      const sand = propSandbar(1 + ((e.o.seed | 0) % 997));
      sand.rotation.y = -sp.a + (e.o.seed & 1 ? Math.PI : 0);
      g.add(sand);
      const ch = new THREE.Group();
      if (BAKE.off) ch.add(propChestAlone());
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
  if (i === 3) {
    placeEl.textContent = 'A chest on the sandbar';
    placeEl.style.opacity = 1;
    placeT = 4;
    say('', 'Dry sand where there was sea an hour ago, and a chest, and one set of footprints. They stop halfway.');
    return coins(40, how);
  }
  // in the harbour: a page with its picture; at sea a line
  if (HBR.e && typeof storyPage === 'function') storyPage(findPic(curiosFor(e)[i], 116) + '<b>' + c[0].replace(/^./, q => q.toUpperCase()) + '</b><i>' + c[1] + '</i>');
  else say('', 'Found: ' + c[0] + '. ' + c[1]);
  coins(15, how || 'a find on ' + e.o.name);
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
