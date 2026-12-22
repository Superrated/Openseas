// =====================================================================
//  SEA AMBIENCE: small things on the water that tell you which sea you are in.
//  Witch Waters: lanterns floating on the water. Drowned Spires: church towers standing up out of the sea.
//  The Murk: low banks of fog. Ember Sea: steam vents and glowing patches. Frozen Reach: ice floes and bergs.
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
const AMBM = {
  stone: toon(0x8f8a80),
  stoneD: toon(0x6a6660),
  roof: toon(0x3e4e5e),
  ice: toon(0xeef6fa),
  iceS: toon(0xb8d4e2),
  lamp: new THREE.MeshBasicMaterial({ color: 0xffc870 }),
  lampOff: toon(0x3a2a1a),
  glow: new THREE.MeshBasicMaterial({
    color: 0xff8a3a,
    map: SOFT_TEX,
    transparent: true,
    opacity: 0.5,
    depthWrite: false
  }),
  steam: new THREE.MeshBasicMaterial({
    color: 0xf0ece4,
    transparent: true,
    opacity: 0.35,
    depthWrite: false
  }),
  fog: new THREE.MeshBasicMaterial({
    color: 0xd8dcdc,
    map: SOFT_TEX,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  }),
  ring: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false })
};
const AMBG = {
  lantern: new THREE.CylinderGeometry(0.28, 0.22, 0.5, 6).translate(0, 0.3, 0),
  lanternCap: new THREE.ConeGeometry(0.36, 0.28, 6).translate(0, 0.68, 0),
  blob: new THREE.IcosahedronGeometry(1, 1),
  disc: new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2),
  quad: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
  ring: new THREE.RingGeometry(0.92, 1, 48).rotateX(-Math.PI / 2),
  plane: new THREE.PlaneGeometry(1, 1)
};
function ambSpire(g, r) {
  const h = 12 + r() * 14,
    w = 3.4 + r() * 2;
  const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), AMBM.stone);
  t.position.y = h / 2 - 3;
  t.castShadow = true;
  g.add(t);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, w * 1.8, 4), AMBM.roof);
  roof.position.y = h - 3 + w * 0.9;
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  for (let k = 0; k < 4; k++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.1), AMBM.stoneD);
    const a = (k * Math.PI) / 2;
    win.position.set(Math.sin(a) * (w / 2 + 0.02), h - 4.2, Math.cos(a) * (w / 2 + 0.02));
    win.rotation.y = a;
    g.add(win);
  }
  if (r() < 0.6) {
    const bell = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.7, 10, 1, true),
      toon(0xc9a040, { side: THREE.DoubleSide })
    );
    bell.position.y = h - 4.1;
    g.add(bell);
    g.userData.bell = bell;
  }
  for (let k = 0; k < 3; k++) {
    const wd = new THREE.Mesh(AMBG.blob, toon(0x3e5a48));
    wd.scale.set(w * 0.6, 0.4, w * 0.6);
    wd.position.set((r() - 0.5) * w, 0.1 + r() * 0.6, (r() - 0.5) * w);
    g.add(wd);
  }
  return { r: w * 0.75 };
}
function ambFloe(g, r, big) {
  const n = big ? 1 : 2 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) {
    const s = big ? 7 + r() * 7 : 2.5 + r() * 4;
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(s, s * 0.9, big ? s * 1.4 : 0.6, 5 + Math.floor(r() * 3)),
      AMBM.ice
    );
    m.position.set((r() - 0.5) * 26, big ? s * 0.3 : 0.1, (r() - 0.5) * 26);
    m.rotation.y = r() * 6;
    if (big) {
      m.scale.y = 1.4;
      const top = new THREE.Mesh(new THREE.ConeGeometry(s * 0.8, s * 1.2, 5), AMBM.ice);
      top.position.set(m.position.x, s * 1.3, m.position.z);
      g.add(top);
    }
    g.add(m);
    const sh = new THREE.Mesh(AMBG.disc, AMBM.iceS);
    sh.scale.setScalar(s * 1.05);
    sh.position.set(m.position.x, 0.02, m.position.z);
    g.add(sh);
  }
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
      body = new THREE.InstancedMesh(AMBG.lantern, AMBM.lamp, n),
      cap = new THREE.InstancedMesh(AMBG.lanternCap, AMBM.lampOff, n);
    g.add(body, cap);
    it.inst = [body, cap];
    for (let k = 0; k < n; k++) {
      const a = r() * TAU,
        d = 4 + r() * 26;
      it.parts.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, ph: r() * 6, s: 1.2 + r() * 0.8 });
    }
  } else if (id === 'drown') {
    if (r() < 0.45) {
      it.kind = 'spire';
      const s = ambSpire(g, r);
      it.solid = s.r;
    } else return null;
  } else if (id === 'murk') {
    it.kind = 'fog';
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(AMBG.plane, AMBM.fog.clone());
      m.scale.set(90 + r() * 60, 18 + r() * 8, 1);
      m.position.set((r() - 0.5) * 40, 4, (r() - 0.5) * 40);
      g.add(m);
      it.parts.push({ m, ph: r() * 6 });
    }
  } else if (id === 'ember') {
    if (r() < 0.5) {
      it.kind = 'vent';
      const d = new THREE.Mesh(AMBG.quad, AMBM.glow);
      d.scale.setScalar(9 + r() * 6);
      d.position.y = 0.15;
      g.add(d);
      for (let k = 0; k < 5; k++) {
        const p = new THREE.Mesh(AMBG.blob, AMBM.steam);
        g.add(p);
        it.parts.push({ m: p, ph: k / 5 });
      }
      it.glow = d;
    } else return null;
  } else if (id === 'frost') {
    if (r() < 0.4) return null;
    const big = r() < 0.2;
    it.kind = big ? 'berg' : 'floe';
    const s = ambFloe(g, r, big);
    if (s) it.solid = s.r;
  } else if (id === 'sleep') {
    if (r() < 0.5) {
      it.kind = 'rings';
      for (let k = 0; k < 3; k++) {
        const m = new THREE.Mesh(AMBG.ring, AMBM.ring.clone());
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
        if (m.geometry && !Object.values(AMBG).includes(m.geometry)) m.geometry.dispose();
        if (m.material && !Object.values(AMBM).includes(m.material) && m.material.dispose)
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
    } else if (it.kind === 'floe' || it.kind === 'berg') {
      it.g.position.y = y * (it.kind === 'berg' ? 0.3 : 0.9);
      it.g.rotation.y = Math.sin(t * 0.05 + it.bob) * 0.1;
    } else if (it.kind === 'fog')
      for (const p of it.parts) {
        p.m.material.opacity = 0.5 + 0.15 * Math.sin(t * 0.2 + p.ph);
        p.m.lookAt(camera.position.x, p.m.position.y + it.g.position.y, camera.position.z);
        p.m.position.x += (WX.loc.wx || 0) * dt * 0.6;
      }
    else if (it.kind === 'vent') {
      it.glow.material.opacity = 0.15 + 0.5 * night + 0.08 * Math.sin(t * 2 + it.bob);
      for (const p of it.parts) {
        const ph = (t * 0.25 + p.ph) % 1;
        p.m.position.set(ph * 8 * (WX.loc.wx || 0), y + ph * 26, ph * 8 * (WX.loc.wz || 0));
        p.m.scale.setScalar(2 + ph * 9);
        p.m.material.opacity = 0.45 * (1 - ph);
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
      const dx = B.x - it.x,
        dz = B.z - it.z,
        d = Math.hypot(dx, dz),
        rr = it.solid + 1.2;
      if (d < rr) {
        pushBoat((dx / (d || 1)) * (rr - d), (dz / (d || 1)) * (rr - d));
        bump();
      }
    }
  }
}
