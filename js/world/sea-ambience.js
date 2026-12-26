// =====================================================================
//  SEA AMBIENCE: small things on the water that tell you which sea you are in.
//  Witch Waters: lanterns floating on the water. Drowned Spires: church towers standing up out of the sea.
//  The Murk: black columns, lamps on posts, wrecks, banks of fog. Ember Sea: hot vents; splinters of black glass, smoking rocks, bowls of fire,
//  pieces of a bronze giant, rafts of pumice. Frozen Reach: broken sheets of ice, tables and arches of it, a boat that froze in,
//  black rocks with seals, posts that point the way.
//  Sleeping Sea: slow rings spreading on glassy water. Placed on a grid, so each thing stays where it is.
// =====================================================================
const AMB = { cell: 150, R: 480, cells: new Map(), solid: [], t: 0 };
const SOFT_TEX = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return t;
})();
const AMB_ONE = [[0, 0]];
const AMBM = {
  lamp: new THREE.MeshBasicMaterial({ color: 0xffc870 }),
  glow: new THREE.MeshBasicMaterial({
    color: 0xff8a3a,
    map: SOFT_TEX,
    transparent: true,
    opacity: 0.5,
    depthWrite: false
  }),
  hot: new THREE.MeshBasicMaterial({ color: 0xffd08a, map: SOFT_TEX, transparent: true, opacity: 0.6, depthWrite: false }),
  fire: new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xff7a2c, transparent: true, opacity: 0.4, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }),
  steam: new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xffe9d6, transparent: true, opacity: 0.35, depthWrite: false }),
  fog: new THREE.MeshBasicMaterial({
    color: 0xd8dcdc,
    map: SOFT_TEX,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  }),
  halo: new THREE.SpriteMaterial({ map: SOFT_TEX, color: 0xffb050, transparent: true, opacity: 0.4, depthWrite: false, fog: false }), // (round a lamp in the fog: render/murk-light.js)
  ring: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false })
};
const AMBG = {
  lantern: new THREE.BoxGeometry(0.44, 0.46, 0.44).translate(0, 0.32, 0),
  lanternCap: geoLantern(),
  paper: bakedGeo('lantern paper') || new THREE.BoxGeometry(0.44, 0.46, 0.44).translate(0, 0.32, 0),
  blob: new THREE.IcosahedronGeometry(1, 1),
  disc: new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2),
  quad: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
  ring: new THREE.RingGeometry(0.7, 1.1, 32).rotateX(-Math.PI / 2),
  plane: new THREE.PlaneGeometry(1, 1)
};
// (the models are in boat/prop-kit.js: propFloes, geoLantern; the spires: islands/sunk-isles.js)
// what stands up out of the water of the Drowned Spires: eight kinds, no two alike. kind: when it has to be a certain one
function ambSpire(g, r, kind) {
  const seed = 1 + ((r() * 1000) | 0),
    u = r(),
    k = kind || (u < 0.2 ? 'square' : u < 0.37 ? 'needle' : u < 0.52 ? 'round' : u < 0.64 ? 'broken' : u < 0.75 ? 'dome' : u < 0.87 ? 'aqueduct' : u < 0.94 ? 'roof' : 'saint'),
    o = SUNKY.sea(k, seed);
  g.add(propLOD(o.mesh, SUNKY.sea(k, seed, true).mesh, 170));
  if (o.bell) {
    const bell = propSmallBell();
    bell.position.set(...o.bell);
    bell.scale.setScalar(o.bs);
    g.add(bell);
    g.userData.bell = bell;
  }
  // a cormorant with its wings out to dry
  if (o.sit && r() < 0.4 && typeof cormorant === 'function') {
    const c = cormorant();
    c.position.set(...o.sit);
    c.rotation.y = r() * TAU;
    g.add(c);
    g.userData.corm = c;
  }
  return { r: o.r, line: o.line };
}
function ambFloe(g, r, big) {
  g.add(propFloes(1 + ((r() * 1000) | 0), big, r));
  return big ? { r: 9 } : null;
}
function ambBuild(id, key, x, z, r) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const it = { g, id, key, x, z, kind: '', bob: r() * 6, parts: [] };
  if (id === 'witch') {
    if (r() < 0.45) return null;
    it.kind = 'lanterns';
    const n = 6 + Math.floor(r() * 8),
      body = new THREE.InstancedMesh(AMBG.paper, AMBM.lamp, n),
      cap = new THREE.InstancedMesh(AMBG.lanternCap, BLIGHT.mat(false, false, false, true), n);
    g.add(body, cap);
    it.inst = [body, cap];
    for (let k = 0; k < n; k++) {
      const a = r() * TAU,
        d = 4 + r() * 26;
      it.parts.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, ph: r() * 6, s: 1.2 + r() * 0.8 });
    }
  } else if (id === 'drown') {
    if (r() < 0.55) {
      it.kind = 'spire';
      const s = ambSpire(g, r);
      it.solid = s.r;
      it.line = s.line; // (an aqueduct: the feet of its arches. You sail through between them)
    } else return null;
  } else if (id === 'murk') {
    // things that stand up out of the fog: black columns, lamps on posts, wrecks (the models: islands/murk-isles.js); between them a bank of it
    const u = r();
    if (u < 0.3) {
      it.kind = 'fog';
      const m = new THREE.Mesh(AMBG.plane, AMBM.fog.clone());
      m.scale.set(100 + r() * 60, 16 + r() * 8, 1);
      m.position.set(0, 4, 0);
      g.add(m);
      it.parts.push({ m, ph: r() * 6 });
    } else if (u < 0.92) {
      it.kind = 'murk';
      const v = r(),
        seed = 1 + ((r() * 1000) | 0),
        k = v < 0.32 ? 'stack' : v < 0.6 ? 'lamp' : v < 0.72 ? 'pair' : v < 0.84 ? 'ribs' : v < 0.92 ? 'bow' : 'sign',
        o = MURKY.sea(k, seed);
      g.add(propLOD(o.mesh, MURKY.sea(k, seed, true).mesh, 150));
      for (const q of o.lamps) {
        const l = new THREE.Mesh(AMBG.lantern, AMBM.lamp),
          h = new THREE.Sprite(AMBM.halo);
        l.position.set(q[0], q[1] - 0.95, q[2]);
        l.scale.setScalar(2.2);
        h.position.set(...q);
        h.scale.setScalar(15);
        g.add(l, h);
      }
      it.solid = o.r;
      it.line = o.line;
      // a crow, sometimes
      if (o.sit && r() < 0.35 && typeof LILM !== 'undefined') {
        const c = LILM.perch('crow');
        c.position.set(...o.sit);
        c.scale.setScalar(1.7);
        c.rotation.y = r() * TAU;
        g.add(c);
        it.crow = c;
      }
    } else return null;
  } else if (id === 'ember') {
    const u = r();
    if (u < 0.44) {
      it.kind = 'vent';
      const d = new THREE.Mesh(AMBG.quad, AMBM.glow.clone()),
        h = new THREE.Mesh(AMBG.quad, AMBM.hot);
      d.scale.setScalar(9 + r() * 6);
      d.position.y = 0.15;
      h.scale.setScalar(d.scale.x * 0.42);
      h.position.y = 0.2;
      g.add(d, h);
      for (let k = 0; k < 3; k++) {
        const p = new THREE.Sprite(AMBM.steam.clone());
        g.add(p);
        it.parts.push({ m: p, ph: k / 3 });
      }
      it.glow = d;
    } else if (u < 0.94) {
      // (the models: islands/ember-isles.js; the flames: life/ember-life.js)
      it.kind = 'ember';
      const v = r(),
        seed = 1 + ((r() * 1000) | 0),
        k = v < 0.24 ? 'shard' : v < 0.46 ? 'islet' : v < 0.68 ? 'bowl' : v < 0.8 ? 'pumice' : v < 0.9 ? 'hand' : 'helm',
        o = EMBERY.sea(k, seed);
      g.add(propLOD(o.mesh, EMBERY.sea(k, seed, true).mesh, 160));
      if (o.fire.length) it.fire = o.fire;
      const gl = o.glow || (o.fire[0] && [o.fire[0][0], o.fire[0][1] + 1.5, o.fire[0][2], 3.4]);
      if (gl) {
        const h = new THREE.Sprite(AMBM.fire);
        h.position.set(gl[0], gl[1], gl[2]);
        h.scale.setScalar(gl[3] * 3);
        g.add(h);
      }
      if (o.r) it.solid = o.r;
      else it.flat = 1; // (pumice: light as cork, you sail through it)
      if (o.sit && r() < 0.6 && typeof LILM !== 'undefined') {
        const c = LILM.perch('crow');
        c.position.set(...o.sit);
        c.scale.setScalar(1.7);
        c.rotation.y = r() * TAU;
        g.add(c);
        it.crow = c;
      }
    } else return null;
  } else if (id === 'frost') {
    // (the models: islands/frost-isles.js; the broken sheets: propFloes in boat/prop-kit.js)
    const u = r();
    if (u < 0.3) {
      it.kind = 'floe';
      ambFloe(g, r, false);
    } else if (u < 0.86) {
      it.kind = 'ice';
      const v = r(),
        seed = 1 + ((r() * 1000) | 0),
        k = v < 0.24 ? 'table' : v < 0.38 ? 'arch' : v < 0.56 ? 'peaks' : v < 0.68 ? 'blue' : v < 0.76 ? 'ghost' : v < 0.87 ? 'post' : 'skerry',
        o = FROSTY.sea(k, seed);
      g.add(propLOD(o.mesh, FROSTY.sea(k, seed, true).mesh, 170));
      it.solid = o.r;
      it.line = o.line; // (an arch: only its feet are hard)
      if (o.sit && k !== 'post' && r() < 0.4 && typeof LILM !== 'undefined') {
        const c = LILM.perch(k === 'ghost' ? 'crow' : 'gull');
        c.position.set(...o.sit);
        c.scale.setScalar(1.7);
        c.rotation.y = r() * TAU;
        g.add(c);
        it.crow = c;
      }
    } else return null;
  } else if (id === 'sleep') {
    // (round stone, blossom, boats that stayed: islands/sleep-isles.js; between them the slow rings, where dreamfish rise)
    const u = r();
    if (u < 0.52) {
      it.kind = 'doze';
      const v = r(),
        seed = 1 + ((r() * 1000) | 0),
        k = v < 0.2 ? 'pillows' : v < 0.34 ? 'gate' : v < 0.52 ? 'isle' : v < 0.64 ? 'cradle' : v < 0.75 ? 'sleeper' : v < 0.88 ? 'lily' : 'stack',
        o = DROWSY.sea(k, seed);
      g.add(propLOD(o.mesh, DROWSY.sea(k, seed, true).mesh, 170));
      if (o.r) it.solid = o.r;
      else it.flat = 1; // (leaves: you sail through them)
      it.line = o.line; // (the gate: only its feet are hard)
      if (o.lamp) {
        const h = new THREE.Sprite(AMBM.fire);
        h.position.set(...o.lamp);
        h.scale.setScalar(9);
        const l = new THREE.Mesh(AMBG.lantern, AMBM.lamp);
        l.position.set(...o.lamp);
        l.scale.setScalar(2.2);
        g.add(l, h);
      }
      if (o.sit && r() < 0.4 && typeof LILM !== 'undefined') {
        const c = LILM.perch('gull');
        c.position.set(...o.sit);
        c.scale.setScalar(1.7);
        c.rotation.y = r() * TAU;
        g.add(c);
        it.crow = c;
      }
    } else if (u < 0.84) {
      it.kind = 'rings';
      for (let k = 0; k < 3; k++) {
        const m = new THREE.Mesh(AMBG.ring, softMat(0.84, 1, { opacity: 0, torn: 0.25 }));
        m.position.y = 0.12;
        g.add(m);
        it.parts.push({ m, ph: k / 3 });
      }
    } else return null;
  } else return null;
  scene.add(g);
  return it;
}
const _amM = new THREE.Matrix4(),
  _amQ = new THREE.Quaternion(),
  _amE = new THREE.Euler(),
  _amV = new THREE.Vector3(),
  _amS = new THREE.Vector3();
function ambUpdate(dt) {
  AMB.t += dt;
  const px = B.x,
    pz = B.z,
    C = AMB.cell,
    n = Math.ceil(AMB.R / C),
    i0 = Math.floor(px / C),
    j0 = Math.floor(pz / C),
    live = new Set();
  // add the cells that came into range, drop the ones that left
  for (let i = i0 - n; i <= i0 + n; i++)
    for (let j = j0 - n; j <= j0 + n; j++) {
      const cx = (i + 0.5) * C,
        cz = (j + 0.5) * C;
      if (Math.hypot(cx - px, cz - pz) > AMB.R) continue;
      const key = i + ',' + j;
      live.add(key);
      if (AMB.cells.has(key)) continue;
      const r = rng(((i * 73856093) ^ (j * 19349663)) >>> 0);
      const x = cx + (r() - 0.5) * C * 0.6,
        z = cz + (r() - 0.5) * C * 0.6;
      let it = null;
      if (
        r() < 0.55 &&
        groundH(x, z) < -4 &&
        !ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r * 1.4 + 30)
      ) {
        const sea = seaAt(x, z);
        if (sea !== 'king') it = ambBuild(sea, key, x, z, r);
      }
      AMB.cells.set(key, it);
    }
  for (const [key, it] of AMB.cells) {
    if (live.has(key)) continue;
    if (it) {
      scene.remove(it.g);
      it.g.traverse(m => {
        if (m.geometry && !m.geometry.userData.keep && !Object.values(AMBG).includes(m.geometry)) m.geometry.dispose();
        if (m.material && m.material !== BLIGHT.mat() && m.material !== BLIGHT.mats.crowd && !Object.values(AMBM).includes(m.material) && m.material.dispose)
          m.material.dispose();
      });
    }
    AMB.cells.delete(key);
  }
  // animate what is near
  const t = AMB.t,
    night = smooth(0.2, 0.7, DARK);
  for (const it of AMB.cells.values()) {
    if (!it) continue;
    const y = seaY(it.x, it.z);
    if (it.kind === 'lanterns') {
      it.parts.forEach((p, k) => {
        p.x += Math.sin(t * 0.1 + p.ph) * dt * 0.3;
        _amQ.setFromEuler(_amE.set(Math.cos(t * 1.1 + p.ph) * 0.15, p.ph, Math.sin(t * 1.3 + p.ph) * 0.15));
        _amM.compose(_amV.set(p.x, seaY(it.x + p.x, it.z + p.z) - 0.1, p.z), _amQ, _amS.setScalar(p.s));
        it.inst[0].setMatrixAt(k, _amM);
        it.inst[1].setMatrixAt(k, _amM);
      });
      it.inst[0].instanceMatrix.needsUpdate = true;
      it.inst[1].instanceMatrix.needsUpdate = true;
    } else if (it.kind === 'spire') {
      it.g.position.y = typeof SEACH !== 'undefined' ? SEACH.tide : 0; // (the tide: render/sea-character.js)
      if (it.g.userData.corm) cormorantTick(it.g.userData.corm, it, t);
      if (it.g.userData.bell) {
        it.g.userData.bell.rotation.z = Math.sin(t * 1.6 + it.bob) * 0.35;
        // the drowned bells toll now and then; you hear the near ones
        it.toll = (it.toll === undefined ? Math.random() * 10 : it.toll) - dt;
        const d = Math.hypot(B.x - it.x, B.z - it.z);
        if (it.toll < 0) {
          it.toll = 9 + Math.random() * 9;
          if (d < 260 && MU.nodes && AU.C) {
            const v = 0.09 * (1 - d / 260);
            mNote(
              'bell',
              57 + [0, -5, 3][Math.floor(Math.random() * 3)],
              AU.C.currentTime + 0.05,
              3,
              v,
              MU.nodes.calm
            );
          }
        }
      }
    } else if (it.kind === 'murk' || it.kind === 'ember' || it.kind === 'ice' || it.kind === 'doze') {
      if (it.flat) {
        it.g.position.y = y * 0.9;
        it.g.rotation.y = 0.2 * Math.sin(t * 0.06 + it.bob);
      }
      if (it.crow) it.crow.head.rotation.y = 1.1 * Math.sin(t * 0.4 + it.bob) * (Math.sin(t * 1.3 + it.bob) > 0 ? 1 : 0.4);
    } else if (it.kind === 'floe' || it.kind === 'berg') {
      it.g.position.y = y * (it.kind === 'berg' ? 0.3 : 0.9);
      it.g.rotation.y = Math.sin(t * 0.05 + it.bob) * 0.1;
    } else if (it.kind === 'fog')
      for (const p of it.parts) {
        p.m.material.opacity = 0.5 + 0.15 * Math.sin(t * 0.2 + p.ph);
        p.m.material.color.copy(scene.fog.color); // (it was white at night)
        p.m.lookAt(camera.position.x, p.m.position.y + it.g.position.y, camera.position.z);
        p.m.position.x += (WX.loc.wx || 0) * dt * 0.6;
      }
    else if (it.kind === 'vent') {
      it.glow.material.opacity = 0.34 + 0.4 * night + 0.08 * Math.sin(t * 2 + it.bob);
      for (const p of it.parts) {
        const ph = (t * 0.25 + p.ph) % 1;
        p.m.position.set(ph * 8 * (WX.loc.wx || 0), y + ph * 26, ph * 8 * (WX.loc.wz || 0));
        p.m.scale.setScalar(5 + ph * 17);
        p.m.material.opacity = 0.5 * (1 - ph) * smooth(0, 0.12, ph);
      }
    } else if (it.kind === 'rings')
      for (const p of it.parts) {
        const ph = (t * 0.06 + p.ph + it.bob) % 1;
        p.m.scale.setScalar(3 + ph * 40);
        p.m.material.opacity = 0.35 * (1 - ph) * (1 - night * 0.5);
        p.m.position.y = y + 0.1;
      }
    // spires and bergs are hard: bump off them like rocks
    if (it.solid) {
      for (const q of it.line || AMB_ONE) {
        const dx = B.x - it.x - q[0],
          dz = B.z - it.z - q[1],
          d = Math.hypot(dx, dz),
          rr = it.solid + 1.2;
        if (d < rr) {
          pushBoat((dx / (d || 1)) * (rr - d), (dz / (d || 1)) * (rr - d));
          bump();
        }
      }
    }
  }
}
