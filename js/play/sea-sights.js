// =====================================================================
//  SEA SIGHTS: small things between the islands, so the open water is never empty for long.
//   - a shoal: the water boils and gulls dive. Fish there and they bite three times as fast
//   - a lone fisher in a rowboat: come close and chat; they tell you about an island, sometimes hand you a fish
//   - drifting crates (life/sea-life.js floats them): sail through one to haul it aboard
//  One sight at a time, every minute or so, only out in open water.
//  To add one: write it like SHOAL or FISHER (spawn, tick, gone) and add it to SIGHT.kinds.
// =====================================================================
saveDefaults({ sights: { shoals: 0, chats: 0, crates: 0 } });
const SIGHT = { cd: 35, cur: null, kinds: ['shoal', 'fisher', 'shoal', 'fisher'] };
{
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bChat';
  b.textContent = 'Hail'; // (one word for calling across the water, to a cog or a rowing boat)
  document.body.append(b);
  b.onclick = () => fisherChat();
}

// ---------- the shoal ----------
const SHOAL = { g: null, birds: [] };
function shoalMake() {
  const g = new THREE.Group(),
    foam = new THREE.MeshBasicMaterial({
      color: 0xf2f6f4,
      transparent: true,
      opacity: 0.7,
      depthWrite: false
    });
  for (let k = 0; k < 14; k++) {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(0.6 + Math.random() * 0.9, 10).rotateX(-Math.PI / 2),
      foam
    );
    m.position.set((Math.random() - 0.5) * 14, 0.15, (Math.random() - 0.5) * 14);
    m.userData.ph = Math.random() * 6;
    g.add(m);
  }
  for (let k = 0; k < 7; k++) {
    const b = propBird({ s: 0.75 });
    Object.assign(b.userData, {
      a: Math.random() * TAU,
      r: 5 + Math.random() * 7,
      h: 6 + Math.random() * 5,
      ph: Math.random() * 6
    });
    g.add(b);
    SHOAL.birds.push(b);
  }
  scene.add(g);
  return g;
}
function shoalTick(S, dt) {
  const g = SHOAL.g;
  g.position.set(S.x, seaY(S.x, S.z), S.z);
  g.children.forEach(m => {
    if (SHOAL.birds.includes(m)) {
      const u = m.userData;
      u.a += dt * 0.8;
      const dive = Math.sin(time * 0.9 + u.ph) > 0.8;
      u.y =
        (u.y === undefined ? u.h : u.y) +
        ((dive ? 0.3 : u.h) - (u.y === undefined ? u.h : u.y)) * Math.min(1, dt * (dive ? 4 : 1));
      m.position.set(Math.cos(u.a) * u.r, u.y, Math.sin(u.a) * u.r);
      m.rotation.y = Math.PI - u.a;
      birdFlap(m, dive ? 0.6 : 0.6 * Math.sin(time * 9 + u.ph));
    } else {
      const ph = (time * 1.4 + m.userData.ph) % 1;
      m.scale.setScalar(0.4 + ph * 1.6);
      m.material.opacity = 0.7;
    }
  });
}
const nearShoal = () =>
  SIGHT.cur && SIGHT.cur.kind === 'shoal' && Math.hypot(B.x - SIGHT.cur.x, B.z - SIGHT.cur.z) < 24;
FISH_CAST.push(() => {
  if (!nearShoal()) return;
  FSH.bite *= 0.33;
  if (!SIGHT.cur.told) {
    SIGHT.cur.told = 1;
    LOG.sights.shoals++;
    hint('the shoal is under you · they bite fast here');
  }
});

// ---------- the lone fisher ----------
const FISHER = { g: null };
function fisherMake() {
  const g = new THREE.Group();
  g.add(propFisher());
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.03, 3.4, 4),
    new THREE.MeshBasicMaterial({ color: 0x6a4a2a })
  );
  rod.position.set(0.5, 1.6, -0.8);
  rod.rotation.x = -0.9;
  g.add(rod);
  scene.add(g);
  return g;
}
function fisherChat() {
  const S = SIGHT.cur;
  if (!S || S.kind !== 'fisher') return;
  LOG.sights.chats++;
  S.chats = (S.chats || 0) + 1;
  let near = null,
    bd = 1e9;
  for (const e of ISL) {
    const d = Math.hypot(e.o.x - B.x, e.o.z - B.z);
    if (d < bd) {
      bd = d;
      near = e;
    }
  }
  const line = S.chats === 1 && near && typeof gossipLine === 'function' ? gossipLine(near) : null;
  say('A fisher', line || lineFrom('sights.fisher') || 'Quiet out here. Just how I like it.');
  if (S.chats === 1 && Math.random() < 0.4 && holdN() < HOLD_MAX) {
    const f = fishPick();
    holdAdd(f.id, 1);
    setTimeout(() => say('A fisher', 'Here, take a ' + f.id + '. I have more than I can eat.'), 1800);
  }
  saveLog();
}

// ---------- spawn, tick, gone ----------
function sightsTick(dt) {
  const S = SIGHT.cur,
    bc = $('bChat');
  if (!S) {
    bc.style.display = 'none';
    SIGHT.cd -= dt;
    if (SIGHT.cd > 0 || ENC.cur) return;
    SIGHT.cd = tuneR(TUNE.sightEvery);
    const a = B.h + Math.PI + (Math.random() - 0.5) * 1.4,
      d = 170 + Math.random() * 90,
      x = B.x + Math.sin(a) * d,
      z = B.z + Math.cos(a) * d;
    if (groundH(x, z) > -4 || ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + 220)) return;
    const kind = SIGHT.kinds[Math.floor(Math.random() * SIGHT.kinds.length)];
    SIGHT.cur = { kind, x, z, t: 0, life: 75 };
    if (kind === 'shoal') {
      if (!SHOAL.g) SHOAL.g = shoalMake();
      SHOAL.g.visible = true;
    } else {
      if (!FISHER.g) FISHER.g = fisherMake();
      FISHER.g.visible = true;
      FISHER.g.rotation.y = Math.random() * TAU;
    }
    return;
  }
  S.t += dt;
  const d = Math.hypot(B.x - S.x, B.z - S.z);
  if (S.kind === 'shoal') shoalTick(S, dt);
  else {
    FISHER.g.position.set(S.x, seaY(S.x, S.z) - 0.1, S.z);
    FISHER.g.rotation.z = 0.06 * Math.sin(time * 1.2);
    FISHER.g.rotation.x = 0.05 * Math.sin(time * 0.9);
    bc.style.display = d < 16 && B.speed < 4 ? 'flex' : 'none';
    if (d < 3.5) {
      B.x += ((B.x - S.x) / (d || 1)) * (3.5 - d);
      B.z += ((B.z - S.z) / (d || 1)) * (3.5 - d);
      bump();
    }
  }
  // one line as you come by, and that is all it asks of you
  if (!S.said && d < (S.kind === 'shoal' ? 120 : 60)) {
    S.said = 1;
    if (S.kind === 'shoal') say('', lineFrom('sights.shoal') || 'Gulls, diving. Where they dive, there are fish.');
    else say('A fisher', lineFrom('sights.hail') || 'Morning! Or is it evening? I’ve been out a while.');
  }
  // (it stays as long as you are near)
  if ((S.t > S.life && d > 90) || S.t > 260 || d > 600) {
    if (S.kind === 'shoal') SHOAL.g.visible = false;
    else {
      FISHER.g.visible = false;
      bc.style.display = 'none';
    }
    SIGHT.cur = null;
  }
  // crates drifting on the sea: sail through one to haul it aboard
  for (const f of FLOT) {
    if (f.t !== 1 || !f.live) continue;
    if (Math.hypot(f.x - B.x, f.z - B.z) < 3.6) {
      if (holdN() >= HOLD_MAX) {
        hint('a crate drifts by · your hold is full');
        continue;
      }
      const goods = ['salvage', 'rope', 'timber', 'lamp oil', 'cloth', 'tea'],
        g = goods[Math.floor(Math.random() * goods.length)];
      holdAdd(g, 1);
      LOG.sights.crates++;
      f.live = false;
      f.m.visible = false;
      ping(880);
      hint('you haul a drifting crate aboard · ' + g);
    }
  }
}
