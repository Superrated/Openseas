// =====================================================================
//  PIRATES, part two (the chase itself is in play/encounters.js):
//   - they only fire a broadside, so stay off their side (ahead or astern of them is safe)
//   - they draw too much water to follow you into the shallows near islands
//   - sink one with your own cannons and her cargo floats free: barrels to sail through
// =====================================================================
const LOOT = { list: [], m: null };
// after a capsize: what washed out of your own hold, bobbing round you
function lootOwn(goods) {
  lootSpawn(B.x, B.z, goods);
}
function lootSpawn(x, z, own) {
  if (!LOOT.m) LOOT.m = toon(0x7a5232);
  for (let k = 0; k < (own ? own.length : 4); k++) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.2, 10), LOOT.m);
    b.rotation.z = Math.PI / 2;
    g.add(b);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.06, 4, 14), toon(0x2a2a2a));
    hoop.rotation.y = Math.PI / 2;
    g.add(hoop);
    const a = (k / (own ? own.length : 4)) * TAU + Math.random();
    const rr = (own ? 13 : 5) + k * 3,
      lx = x + Math.cos(a) * rr,
      lz = z + Math.sin(a) * rr;
    scene.add(g);
    LOOT.list.push({ g, x: lx, z: lz, t: 0, ph: Math.random() * 6, own: own && own[k] });
  }
  hint(own ? 'your cargo is floating round you · sail through the barrels' : 'her cargo floats free · sail through the barrels');
}
{
  const _ee = encEnd;
  encEnd = function (win, text, reward) {
    const E = ENC.cur;
    const r = _ee.apply(this, arguments);
    try {
      if (E && E.k === 'pirates' && win === true && (E.phits || 0) >= 3) lootSpawn(E.x, E.z);
    } catch (e) {}
    return r;
  };
}
SEA_TICKS.push(dt => {
  for (let i = LOOT.list.length - 1; i >= 0; i--) {
    const q = LOOT.list[i];
    q.t += dt;
    q.x += Math.sin(WIND.wf) * 0.3 * dt;
    q.z += Math.cos(WIND.wf) * 0.3 * dt;
    q.g.position.set(q.x, seaY(q.x, q.z) - 0.15, q.z);
    q.g.rotation.set(0.2 * Math.sin(time + q.ph), q.ph, 0.15 * Math.cos(time * 1.3 + q.ph));
    const gone = q.t > 150;
    if (dist2(q.x, q.z) < 3.8 || gone) {
      scene.remove(q.g);
      q.g.traverse(o => {
        if (o.geometry) o.geometry.dispose();
      });
      LOOT.list.splice(i, 1);
      if (gone) continue;
      if (q.own) {
        if (holdN() < HOLD_MAX) holdAdd(q.own, 1);
        ping(880);
        seaPop('+1 ' + q.own, 'gold');
        continue;
      }
      if (Math.random() < 0.5 && holdN() < HOLD_MAX) {
        const goods = ['spice', 'tea', 'cloth', 'rope', 'lamp oil'],
          g = goods[Math.floor(Math.random() * goods.length)];
        holdAdd(g, 1);
        seaPop('+1 ' + g, 'gold');
      } else {
        const c = 8 + Math.floor(Math.random() * 10);
        coins(c, 'a pirate barrel');
        seaPop('+' + c + 'c', 'gold');
      }
    }
  }
});
