// ---------- moments: little things happening when you step ashore ----------
const MOM = { g: null, t: 0, kind: null, parts: [] };
function momentStart(e) {
  momentEnd();
  if (!e || !e.lab || e.lab.fail) return;
  const life = e.lab.name.life,
    hero = e.lms.find(q => q.id === 'hero') || e.lms[0];
  if (!hero) return;
  const night = DARK > 0.45,
    r = Math.random();
  const opts =
    life === 'Inhabited'
      ? night
        ? ['lanterns', 'bonfire']
        : ['kites', 'kites', 'bonfire', 'gulls']
      : life === 'Abandoned'
        ? ['crows']
        : ['gulls'];
  if (r > 0.6) return;
  const kind = opts[Math.floor(Math.random() * opts.length)];
  const g = new THREE.Group();
  const hx = e.o.x + hero.x,
    hz = e.o.z + hero.z,
    a = Math.random() * TAU,
    px = hx + Math.cos(a) * (hero.r + 10),
    pz = hz + Math.sin(a) * (hero.r + 10),
    py = Math.max(0, groundH(px, pz));
  g.position.set(px, py, pz);
  scene.add(g);
  MOM.g = g;
  MOM.kind = kind;
  MOM.t = 0;
  MOM.parts = [];
  if (kind === 'kites') {
    for (let k = 0; k < 3; k++) {
      const kc = [0xc4523a, 0xf2d24a, 0x3f6f8a][k],
        kite = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0.9, 0),
          new THREE.Vector3(0.6, 0, 0),
          new THREE.Vector3(0, -1.1, 0),
          new THREE.Vector3(0, 0.9, 0),
          new THREE.Vector3(0, -1.1, 0),
          new THREE.Vector3(-0.6, 0, 0)
        ]),
        toon(kc)
      );
      kite.add(body);
      const tail = [];
      for (let q = 0; q < 5; q++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.02), toon(0xf6efe0));
        b.position.y = -1.3 - q * 0.45;
        kite.add(b);
        tail.push(b);
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineBasicMaterial({ color: 0x3a3530 })
      );
      g.add(line);
      g.add(kite);
      MOM.parts.push({ kite, line, tail, k, h: 9 + k * 3 });
    }
    say('', 'Children are flying kites off the hill.');
  } else if (kind === 'bonfire') {
    const L = new THREE.PointLight(0xffa040, 2.5, 26);
    L.position.y = 1.5;
    g.add(L);
    for (let k = 0; k < 7; k++) {
      const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 6), toon(0x5a3a22));
      lg.rotation.z = 1.2;
      lg.rotation.y = (k / 7) * TAU;
      lg.position.y = 0.4;
      g.add(lg);
    }
    const fl = [];
    for (let k = 0; k < 4; k++) {
      const f = new THREE.Mesh(
        new THREE.ConeGeometry(0.45 - k * 0.08, 1.4, 6),
        new THREE.MeshBasicMaterial({ color: k % 2 ? 0xffc040 : 0xff7a20, transparent: true, opacity: 0.9 })
      );
      f.position.y = 0.9;
      g.add(f);
      fl.push(f);
    }
    MOM.parts.push({ L, fl });
    say('', 'A fire on the green. Someone is singing, badly.');
  } else if (kind === 'lanterns') {
    for (let k = 0; k < 14; k++) {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.17, 0.45, 8),
        new THREE.MeshBasicMaterial({ color: 0xffc070 })
      );
      m.position.set((Math.random() - 0.5) * 14, 1 + Math.random() * 2, (Math.random() - 0.5) * 14);
      g.add(m);
      MOM.parts.push({ m, vy: 0.6 + Math.random() * 0.7, dl: Math.random() * 4, ph: Math.random() * 6 });
    }
    say('', 'They are letting paper lanterns go. One for everybody lost at sea.');
  } else {
    const n = kind === 'crows' ? 14 : 20,
      col = kind === 'crows' ? 0x26262a : 0xf2f0ea;
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(
        new THREE.BufferGeometry(),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
      );
      m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(18), 3));
      m.position.set((Math.random() - 0.5) * 6, 0.3, (Math.random() - 0.5) * 6);
      g.add(m);
      MOM.parts.push({
        m,
        v: new THREE.Vector3((Math.random() - 0.5) * 4, 3 + Math.random() * 3, (Math.random() - 0.5) * 4),
        dl: Math.random() * 1.5,
        ph: Math.random() * 6
      });
    }
    say(
      '',
      kind === 'crows'
        ? 'Crows burst out of the empty house all at once.'
        : 'The gulls go up together, screaming, then settle again.'
    );
  }
}
function momentEnd() {
  if (MOM.g) {
    scene.remove(MOM.g);
    MOM.g.traverse(m => {
      if (m.geometry) m.geometry.dispose();
    });
  }
  MOM.g = null;
  MOM.parts = [];
  MOM.kind = null;
}
function momentUpdate(dt) {
  if (!MOM.g) return;
  MOM.t += dt;
  const t = MOM.t,
    wx = WX.loc.wx || 0,
    wz = WX.loc.wz || 1,
    wl = Math.hypot(wx, wz) || 1;
  if (MOM.kind === 'kites')
    for (const p of MOM.parts) {
      const sway = Math.sin(t * 0.9 + p.k * 2) * 2.5,
        x = (wx / wl) * (10 + p.k * 4) + (-wz / wl) * ((p.k - 1) * 5 + sway),
        z = (wz / wl) * (10 + p.k * 4) + (wx / wl) * ((p.k - 1) * 5 + sway),
        y = p.h + Math.sin(t * 1.3 + p.k) * 1.2;
      p.kite.position.set(x, y, z);
      p.kite.lookAt(MOM.g.position.x, MOM.g.position.y, MOM.g.position.z);
      p.kite.rotateZ(Math.sin(t * 2 + p.k) * 0.3);
      p.tail.forEach((b, q) => {
        b.position.x = Math.sin(t * 5 + q * 0.8) * 0.25 * q;
      });
      const P2 = p.line.geometry.attributes.position;
      P2.setXYZ(0, (p.k - 1) * 1.5, 1, 0);
      P2.setXYZ(1, x, y, z);
      P2.needsUpdate = true;
    }
  else if (MOM.kind === 'bonfire')
    for (const p of MOM.parts) {
      p.L.intensity = 2.2 + Math.sin(t * 13) * 0.4 + Math.sin(t * 7.3) * 0.3;
      p.fl.forEach((f, k) => {
        f.scale.set(1, 0.8 + 0.35 * Math.sin(t * (9 + k * 2) + k), 1);
        f.rotation.y = t * (1 + k);
      });
    }
  else if (MOM.kind === 'lanterns')
    for (const p of MOM.parts) {
      if (t < p.dl) continue;
      p.m.position.y += p.vy * dt;
      p.m.position.x += wx * dt * 0.8 + Math.sin(t + p.ph) * dt * 0.3;
      p.m.position.z += wz * dt * 0.8;
      p.m.material.color.setHSL(0.09, 1, 0.6 + 0.1 * Math.sin(t * 3 + p.ph));
      if (p.m.position.y > 60) p.m.visible = false;
    }
  else
    for (const p of MOM.parts) {
      if (t < p.dl) continue;
      const u = t - p.dl;
      p.m.position.addScaledVector(p.v, dt);
      p.v.y -= dt * 0.6;
      p.v.x += Math.sin(u + p.ph) * dt * 2;
      const fl = Math.sin(u * 14 + p.ph) * 0.35,
        w = 0.5;
      p.m.geometry.attributes.position.array.set([
        0,
        0,
        -0.15,
        -w,
        fl,
        0.03,
        0,
        0,
        0.15,
        0,
        0,
        -0.15,
        w,
        fl,
        0.03,
        0,
        0,
        0.15
      ]);
      p.m.geometry.attributes.position.needsUpdate = true;
      p.m.lookAt(p.m.position.x + p.v.x, p.m.position.y + p.v.y, p.m.position.z + p.v.z);
    }
  if (MOM.t > 90) momentEnd();
}
