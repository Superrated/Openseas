// =====================================================================
//  SMALL LIVES OF THE DROWNED SPIRES (visitors like those in little-things.js: they ask nothing, give nothing and are never on the chart)
//    the move     somebody moving house: a rowing boat, and behind it on a rope an armchair on a raft, with grandmother in it, knitting
//    the diver    a brass helmet comes up, looks round, holds up what it has found (a teapot), and goes down again
//    the street   at night: lit windows, down in the water, on both sides of a street. They go out where you come too near
//    cormorants   on the points of the towers, wings out to dry (placed by world/sea-ambience.js)
//  And three things the islands do: the Silent Gate takes the sound away for a moment, the bell of Campanile Reef rings by itself at low
//  water, and The Hundred Bells ring when the swell runs high.
// =====================================================================
function cormorant() {
  const nw = bakedRig([['corm body'], ['corm neck', 'h', [0, 0.6, -0.16]], ['corm wing', 'l', [0.1, 0.62, -0.05]], ['corm wing', 'r', [-0.1, 0.62, -0.05]]]);
  if (nw) {
    nw.r.scale.x = -1;
    nw.scale.setScalar(1.5);
    Object.assign(nw.userData, { h: nw.h, l: nw.l, r: nw.r });
    return nw;
  }
  const g = new THREE.Group(),
    k = '#23262b',
    d = '#2f343b',
    body = (cormorant.b = cormorant.b || prop(300, K => {
      lilBody(K, [[-0.2, 0.62, 0.05, 0.06], [-0.12, 0.5, 0.16, 0.18], [0.06, 0.36, 0.2, 0.2], [0.24, 0.2, 0.12, 0.12], [0.5, 0.06, 0.07, 0.03]], 7, (i, q) => ((i + q) % 4 ? k : d), k);
      for (const s of [-1, 1]) K.beam([[s * 0.08, 0.2, 0.02], [s * 0.09, 0, 0]], [0.03, 0.03], 3, '#5a5148', [1, 0, 0]);
    })).geometry,
    neck = (cormorant.n = cormorant.n || prop(301, K => {
      K.beam([[0, 0, 0], [0, 0.24, 0.05], [0, 0.42, -0.04], [0, 0.5, -0.12]], u => 0.085 - 0.03 * u, 6, k, [1, 0, 0]);
      K.beam([[0, 0.5, -0.1], [0, 0.51, -0.36], [0, 0.46, -0.4]], u => 0.045 - 0.03 * u, 4, '#d9a441', [0, 1, 0]);
    })).geometry,
    wing = (cormorant.w = cormorant.w || prop(302, K => {
      for (let i = 0; i < 5; i++) K.quad([i * 0.17, 0.02 * i, 0], [(i + 1) * 0.17, 0.02 * i + 0.02, 0], [(i + 1) * 0.17 - 0.02, -0.5 + 0.05 * i, 0.12], [i * 0.17, -0.42 + 0.02 * i, 0.12], i % 2 ? d : k);
    })).geometry,
    m = BLIGHT.mat(),
    h = new THREE.Mesh(neck, m),
    l = new THREE.Mesh(wing, m),
    r = new THREE.Mesh(wing, m);
  h.position.set(0, 0.6, -0.16);
  l.position.set(0.1, 0.62, -0.05);
  r.position.set(-0.1, 0.62, -0.05);
  r.scale.x = -1;
  g.add(new THREE.Mesh(body, m), h, l, r);
  g.scale.setScalar(1.5);
  Object.assign(g.userData, { h, l, r });
  return g;
}
function cormorantTick(g, it, t) {
  const d = Math.hypot(B.x - it.x, B.z - it.z);
  g.visible = d < 190;
  if (!g.visible) return;
  const u = g.userData,
    f = 0.12 * Math.sin(t * 1.1 + it.bob) + (Math.sin(t * 0.37 + it.bob) > 0.93 ? 0.35 * Math.sin(t * 13) : 0); // (now and then it shakes them)
  u.l.rotation.z = 0.25 + f;
  u.r.rotation.z = -0.25 - f;
  u.h.rotation.y = d < 45 ? clamp(wrapA(Math.atan2(-(B.x - it.x), -(B.z - it.z)) - g.rotation.y), -2, 2) : 0.8 * Math.sin(t * 0.3 + it.bob);
}

const drownPerson = (K, o) => {
  // a sitting or standing body: coat, head, hair or hat. y: where it sits
  K.skin([[0, 0.34, 0.3], [0.4, 0.3, 0.24], [0.82, 0.25, 0.19], [0.95, 0.12, 0.12]].map(q => [...Array(8)].map((_, k) => { const a = (k / 8) * TAU; return [Math.sin(a) * q[1], q[0], Math.cos(a) * q[2]]; })), (i, k) => (o.stripe && i % 2 ? o.stripe : o.coat), true);
  placed(K, { y: 1.18 }, () => {
    lilBody(K, [[-0.22, -0.02, 0.08, 0.09], [-0.14, 0, 0.19, 0.2], [0.08, 0.02, 0.21, 0.22], [0.2, 0, 0.1, 0.12]], 8, '#e0b08c', '#e0b08c');
    K.beam([[0, -0.02, -0.2], [0, -0.05, -0.3]], [0.05, 0.03], 5, '#d4a07c', [0, 1, 0]);
    lilEye(K, 0.09, 0.05, -0.2, 0.028);
  });
};
Object.assign(LILM, {
  mover() {
    const nw = bakedRig([['moverboat'], ['mover', 'man', [0, 0.32, 0.15]], ['oar', 'oL'], ['oar', 'oR'], ['towrope', 'rope', [0, 0.2, 2.5]]]);
    if (nw) {
      nw.chair = bakedRig([['moverraft'], ['gran', 'gran', [0, 0.84, 0.12]], ['pins', 'pins', [0, 0.84, 0.12]]]);
      nw.pins = nw.chair.pins;
      nw.gran = nw.chair.gran;
      scene.add(nw.chair);
      return nw;
    }
    const g = new THREE.Group(),
      boat = prop(310, (K, C) => {
        const q = (w, y, l) => [[0, y + 0.1, -l], [w, y, -l * 0.45], [w * 1.05, y, l * 0.35], [w * 0.75, y + 0.05, l], [-w * 0.75, y + 0.05, l], [-w * 1.05, y, l * 0.35], [-w, y, -l * 0.45]];
        K.skin([q(0.3, -0.35, 1.5), q(0.75, 0.05, 2.2), q(0.95, 0.5, 2.5)], (i, k) => (i ? '#c8553d' : '#2f6f7f'));
        K.skin([q(0.95, 0.5, 2.5), q(1.02, 0.58, 2.6), q(0.84, 0.58, 2.36), q(0.8, 0.18, 2.1)], '#e9dcbc', true);
        K.block(1.5, 0.08, 4, 0, 0.16, 0, C.wood, 0, 0.02);
        K.block(1.6, 0.1, 0.4, 0, 0.42, 0.1, C.woodL, 0, 0.03);
        // what goes along: a chest of drawers, a standing lamp, a rolled carpet
        K.block(0.85, 0.85, 0.5, 0.05, 0.62, -1.3, '#8a5a3a', 0.12, 0.04);
        for (const y of [0.42, 0.66, 0.9]) K.block(0.7, 0.18, 0.04, 0.02, y, -1.04, '#a8744c', 0.12, 0.01);
        K.beam([[0.3, 1.05, -1.4], [0.36, 2.0, -1.4]], [0.03, 0.03], 4, C.dark, [0, 0, 1]);
        K.turned([[1.95, 0.32], [2.35, 0.17]], 7, 0.36, 0, -1.4, '#f0c35a');
        K.beam([[-0.5, 0.7, -1.9], [-0.35, 0.75, 1.5]], [0.17, 0.17], 7, '#7d3f5a', [0, 1, 0]);
      }),
      man = prop(311, K => {
        drownPerson(K, { coat: '#f0e6cf', stripe: '#3f6f8f' });
        K.turned([[1.3, 0.3], [1.36, 0.3], [1.36, 0.19], [1.52, 0.17]], 8, 0, 0, 0, '#e3c25a');
      }),
      oar = prop(312, (K, C) => {
        K.beam([[0, 0, 0], [2.6, -0.62, 0]], [0.045, 0.045], 4, C.woodL, [0, 0, 1]);
        K.block(0.7, 0.05, 0.24, 2.8, -0.68, 0, C.woodL, 0, 0.02);
      }),
      raft = prop(313, (K, C) => {
        for (let i = 0; i < 6; i++) K.block(0.42, 0.24, 2.6 + 0.2 * (i % 2), -1.12 + i * 0.45, 0.05, 0, i % 2 ? C.wood : C.woodL, 0, 0.05);
        // the armchair
        K.block(1.15, 0.5, 1.0, 0, 0.45, 0.1, '#5a7f5a', 0, 0.12);
        K.block(1.15, 1.3, 0.3, 0, 1.05, 0.62, '#4f7350', 0, 0.13);
        for (const s of [-1, 1]) K.block(0.28, 0.75, 1.05, s * 0.62, 0.72, 0.1, '#5a7f5a', 0, 0.12);
        // a cat on a stool; a pot with a small tree
        K.block(0.5, 0.35, 0.5, -0.85, 0.35, -0.9, C.wood, 0, 0.05);
        K.turned([[0.17, 0.2], [0.55, 0.3]], 7, 0.85, 0, -0.85, '#b9573a');
        K.beam([[0.85, 0.5, -0.85], [0.88, 1.1, -0.85]], [0.05, 0.04], 4, C.dark, [0, 0, 1]);
        K.turned([[1.0, 0.2], [1.25, 0.45], [1.6, 0.34], [1.8, 0.05]], 7, 0.88, 0, -0.85, '#6a8a4a');
        placed(K, { x: -0.85 }, () => lilBody(K, [[-1.05, 0.66, 0.1, 0.09], [-0.92, 0.66, 0.17, 0.15], [-0.75, 0.64, 0.14, 0.13]], 7, '#d98a3e', '#e8b070'));
      }),
      gran = prop(314, K => {
        drownPerson(K, { coat: '#8a5a8a' });
        // white hair in a bun, a shawl, and something long and red that hangs over the edge
        placed(K, { y: 1.2, z: 0.03 }, () => { K.turned([[-0.05, 0.24], [0.12, 0.23], [0.24, 0.1]], 8, 0, 0, 0.03, '#eeeae2'); K.turned([[0.2, 0.05], [0.28, 0.13], [0.4, 0.05]], 7, 0, 0, 0.05, '#e2ddd4'); });
        K.skin([[1.0, 0.16, 0.15], [0.72, 0.36, 0.3], [0.5, 0.38, 0.33]].map(q => [...Array(8)].map((_, k) => { const a = (k / 8) * TAU; return [Math.sin(a) * q[1], q[0], Math.cos(a) * q[2]]; })), (i, k) => (k % 2 ? '#e3c25a' : '#d9b24a'), true);
        K.quad([-0.17, 0.52, -0.42], [0.17, 0.52, -0.42], [0.17, 0.3, -0.62], [-0.17, 0.3, -0.62], '#c0432f');
        for (let i = 0; i < 4; i++) K.quad([-0.17, 0.3 - i * 0.17, -0.62 - i * 0.02], [0.17, 0.3 - i * 0.17, -0.62 - i * 0.02], [0.17, 0.13 - i * 0.17, -0.64 - i * 0.02], [-0.17, 0.13 - i * 0.17, -0.64 - i * 0.02], i % 2 ? '#c0432f' : '#efe6d2');
      }),
      pins = prop(315, (K, C) => {
        for (const s of [-1, 1]) {
          K.beam([[s * 0.3, 0.72, -0.12], [s * 0.26, 0.56, -0.36], [s * 0.05, 0.56, -0.46]], [0.075, 0.06], 5, '#8a5a8a', [0, 1, 0]);
          K.beam([[s * 0.16, 0.5, -0.42], [-s * 0.12, 0.72, -0.5]], [0.013, 0.013], 3, C.iron, [0, 0, 1]);
        }
      }),
      rope = prop(316, (K, C) => K.beam([[0, 0.35, 0], [0, 0.08, 1.3], [0, 0.22, 2.6]], [0.03, 0.03], 3, C.straw, [1, 0, 0]));
    man.position.set(0, 0.32, 0.15);
    const oL = oar,
      oR = new THREE.Mesh(oar.geometry, oar.material);
    oR.rotation.y = Math.PI;
    const chair = new THREE.Group();
    gran.position.set(0, 0.62, 0.12);
    pins.position.copy(gran.position);
    chair.add(raft, gran, pins);
    rope.position.set(0, 0.2, 2.5);
    g.add(boat, man, oL, oR, rope);
    Object.assign(g, { man, oL, oR, chair, pins, gran });
    scene.add(chair);
    return g;
  },
  chair: () => LIL.kind.mover.chair,
  diver() {
    const nw = bakedRig([['diver'], ['diverarm', 'arm', [0.5, -0.1, 0]]]);
    if (nw) return nw;
    const g = new THREE.Group(),
      b = prop(320, (K, C) => {
        const BR = '#c98f3e', BL = '#e0ab55';
        K.turned([[-0.9, 0.55], [-0.3, 0.6], [-0.06, 0.5]], 9, 0, 0, 0, (i, k) => (k % 2 ? '#b9a67c' : '#a8946a'));
        K.turned([[-0.12, 0.62], [0.04, 0.62], [0.12, 0.42]], 10, 0, 0, 0, BR);
        K.turned([[0.12, 0.4], [0.3, 0.52], [0.62, 0.54], [0.9, 0.38], [1.02, 0.1]], 10, 0, 0, 0, (i, k) => (k % 2 ? BL : BR));
        K.beam([[0, 1.0, 0.12], [0, 1.2, 0.3], [0, 1.1, 0.7], [0, 0.3, 1.0], [0, -0.9, 1.1]], [0.07, 0.07], 5, '#5c4a3a', [1, 0, 0]);
        for (const a of [0, 1.35, -1.35]) placed(K, { ry: a }, () => {
          K.skin([[-0.5, 0.27], [-0.6, 0.27], [-0.6, 0.2]].map(q => [...Array(9)].map((_, k) => { const t = (k / 9) * TAU; return [Math.cos(t) * q[1], 0.52 + Math.sin(t) * q[1], q[0]]; })), BL, true);
          for (let k = 0; k < 9; k++) K.tri([0, 0.52, -0.58], [Math.cos((k / 9) * TAU) * 0.21, 0.52 + Math.sin((k / 9) * TAU) * 0.21, -0.58], [Math.cos(((k + 1) / 9) * TAU) * 0.21, 0.52 + Math.sin(((k + 1) / 9) * TAU) * 0.21, -0.58], k % 3 ? '#2f4f58' : '#4f7f86');
        });
        for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; K.block(0.1, 0.1, 0.1, Math.sin(a) * 0.55, 0.08, Math.cos(a) * 0.55, BL, a, 0.02); }
      }),
      arm = prop(321, K => {
        K.beam([[0, 0, 0], [0.12, 0.45, -0.1], [0.05, 0.95, -0.2]], [0.16, 0.12], 6, '#a8946a', [0, 0, 1]);
        K.block(0.24, 0.24, 0.24, 0.05, 1.05, -0.22, '#6b4a34', 0, 0.06);
        // the teapot
        K.turned([[1.18, 0.14], [1.28, 0.27], [1.45, 0.3], [1.6, 0.2], [1.64, 0.08], [1.72, 0.06]], 8, 0.05, 0, -0.22, (i, k) => (i === 2 ? '#3f7f8f' : '#f0e6cf'));
        K.beam([[0.3, 1.36, -0.22], [0.52, 1.44, -0.22], [0.6, 1.62, -0.22]], [0.06, 0.035], 5, '#f0e6cf', [0, 0, 1]);
        K.beam([[-0.2, 1.52, -0.22], [-0.42, 1.48, -0.22], [-0.4, 1.3, -0.22], [-0.2, 1.28, -0.22]], [0.035, 0.035], 4, '#f0e6cf', [0, 0, 1]);
      });
    arm.position.set(0.5, -0.1, 0);
    g.add(b, arm);
    g.arm = arm;
    return g;
  },
  street() {
    // pale windows under the water: one instanced mesh, soft at the edges
    const n = 34,
      m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: SOFT_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }), n);
    m.frustumCulled = false;
    m.renderOrder = 3;
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    return m;
  }
});
const drownDay = () => seaIs('drown') && (WX.loc.rain || 0) < 0.3 && (WX.stS || 0) < 0.2;
Object.assign(LILV, {
  mover: {
    own: 1,
    can: () => drownDay() && DARK < 0.7,
    go(V) {
      const s = Math.random() < 0.5 ? -1 : 1,
        a = lilSpot(58, s * 26);
      V.L = [lilMake('mover', LILM.mover)];
      V.L.push(V.L[0].chair);
      V.x = a[0];
      V.z = a[1];
      V.h = B.h + s * 1.9;
      V.P = [];
      for (let k = 0; k < 8; k++) V.P.push([V.x + Math.sin(V.h) * k * 0.6, V.z + Math.cos(V.h) * k * 0.6]);
      return lilFree(...a) && lilFree(a[0] - Math.sin(V.h) * 40, a[1] - Math.cos(V.h) * 40);
    },
    tick(V, dt) {
      const [m, c] = V.L,
        d = Math.hypot(V.x - B.x, V.z - B.z),
        ph = time * 2.1,
        v = 0.9 + 0.5 * Math.max(0, Math.sin(ph));
      V.x -= Math.sin(V.h) * v * dt;
      V.z -= Math.cos(V.h) * v * dt;
      if (!lilFree(V.x - Math.sin(V.h) * 9, V.z - Math.cos(V.h) * 9)) V.h += dt * 0.5;
      const L = V.P[0];
      if (Math.hypot(L[0] - V.x, L[1] - V.z) > 0.6) {
        V.P.unshift([V.x, V.z]);
        V.P.length = 9;
      }
      m.position.set(V.x, seaYq(V.x, V.z) + 0.12, V.z);
      m.rotation.set(0.04 * Math.sin(time * 1.4), V.h, 0.05 * Math.sin(time));
      m.scale.setScalar(1.2);
      m.oL.position.set(0.9, 0.75, 0.0);
      m.oR.position.set(-0.9, 0.75, 0.0);
      m.oL.rotation.set(0, 0.55 * Math.cos(ph), 0.24 * Math.sin(ph));
      m.oR.rotation.set(0, Math.PI - 0.55 * Math.cos(ph), 0.24 * Math.sin(ph));
      m.man.rotation.x = 0.16 * Math.cos(ph);
      const q = V.P[7] || L,
        tx = V.x + Math.sin(V.h) * 7.2 * 0.75 + (q[0] - V.x) * 0.25,
        tz = V.z + Math.cos(V.h) * 7.2 * 0.75 + (q[1] - V.z) * 0.25;
      c.position.set(tx, seaYq(tx, tz) + 0.1, tz);
      c.rotation.set(0.05 * Math.sin(time * 1.2 + 2), V.h, 0.06 * Math.sin(time * 0.9 + 1));
      c.scale.setScalar(1.2);
      // she knits, and looks up when you pass
      m.pins.rotation.x = 0.07 * Math.sin(time * 9);
      m.gran.rotation.y = d < 24 ? clamp(wrapA(Math.atan2(-(B.x - tx), -(B.z - tz)) - V.h), -0.9, 0.9) : 0;
      lilShow(m, true);
      lilShow(c, true);
      if (d < 21 && !V.told) {
        V.told = 1;
        lilLook(tx, tz, 6);
        lilSay('mover');
      }
      return d < 110 && V.t < 130;
    }
  },
  diver: {
    own: 1,
    can: () => drownDay() && DARK < 0.7,
    go(V) {
      const p = lilSpot(44, (Math.random() < 0.5 ? -1 : 1) * 9);
      V.L = [lilMake('diver', LILM.diver)];
      V.x = p[0];
      V.z = p[1];
      V.up = 0;
      V.n = 0;
      return lilFree(...p);
    },
    tick(V, dt) {
      const m = V.L[0],
        d = Math.hypot(V.x - B.x, V.z - B.z),
        a = Math.atan2(-(B.x - V.x), -(B.z - V.z));
      if (V.h === undefined) V.h = a + 2;
      if (d < 34 && V.go === undefined) V.go = V.t;
      const s = V.go === undefined ? -1 : V.t - V.go,
        want = s >= 0.8 && s < 13 && d > 5 ? 1 : 0;
      if (want && !V.sp) {
        V.sp = 1;
        splash(V.x, V.z, 0.4);
      }
      V.up += (want - V.up) * Math.min(1, dt * 2.2);
      // it looks the wrong way first
      if (s > 2.6) V.h += wrapA(a - V.h) * Math.min(1, dt * 1.6);
      m.position.set(V.x, seaYq(V.x, V.z) - 1.5 + 1.75 * V.up, V.z);
      m.rotation.set(0.05 * Math.sin(time * 1.6), V.h, 0.07 * Math.sin(time * 1.1));
      m.scale.setScalar(1.45);
      const k = smooth(4.2, 5.2, s);
      m.arm.rotation.set(0, 0, 1.9 * (1 - k) + 0.1 * Math.sin(time * 5) * k);
      rigShow(m.arm, k > 0.03);
      lilShow(m, V.up > 0.02);
      if (s > 4.6 && !V.told && d < 34) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('diver');
      }
      if (s > 13 && !V.dn) {
        V.dn = 1;
        splash(V.x, V.z, 0.28);
      }
      return d < 90 && s < 15.5 && V.t < 80;
    }
  },
  street: {
    own: 1,
    can: () => seaIs('drown') && DARK > 0.75 && (WX.stS || 0) < 0.15,
    go(V) {
      const p = lilSpot(75, 0);
      V.L = [lilMake('street', LILM.street)];
      V.x = p[0];
      V.z = p[1];
      V.h = B.h + (Math.random() - 0.5) * 0.7;
      // two rows of houses, now and then a gap where a side street goes off
      V.W = [];
      for (let k = 0; k < 17; k++) for (const s of [-1, 1]) V.W.push({ al: (k - 8) * 6.4 + (Math.random() - 0.5) * 2.2, ac: s * (7 + Math.random() * 6), s: 1.3 + Math.random() * 0.9, on: 0, k: k % 6 === 3 ? 0 : 0.5 + 0.5 * Math.random(), ph: Math.random() * 6, out: 0 });
      return lilFree(...p);
    },
    tick(V, dt) {
      const m = V.L[0],
        c = Math.cos(V.h),
        s = Math.sin(V.h),
        d = Math.hypot(V.x - B.x, V.z - B.z),
        end = smooth(75, 66, V.t);
      V.W.forEach((w, i) => {
        const x = V.x - s * w.al + c * w.ac,
          z = V.z - c * w.al - s * w.ac,
          q = Math.hypot(x - B.x, z - B.z);
        if (q < 7.5) w.out = 1; // (somebody has seen your shadow go over)
        w.on += ((w.out ? 0 : smooth(1 + i * 0.12, 3 + i * 0.12, V.t)) - w.on) * Math.min(1, dt * (w.out ? 4 : 1.5));
        const b = w.on * w.k * end * (0.95 + 0.12 * Math.sin(time * 1.3 + w.ph)) * smooth(150, 70, q);
        _amQ.setFromEuler(_amE.set(0, V.h + 0.05 * Math.sin(time * 0.8 + w.ph), 0));
        _amM.compose(_amV.set(x + 0.4 * Math.sin(time * 0.9 + w.ph), seaYq(x, z) + 0.16, z), _amQ, _amS.set(w.s * 1.5, 1, w.s * 4.6));
        m.setMatrixAt(i, _amM);
        m.instanceColor.setXYZ(i, 1.25 * b, 0.74 * b, 0.26 * b);
      });
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
      lilShow(m, true);
      // and from below, now and then, two notes of a song
      if (d < 70 && MU.nodes && AU.C && (V.sg = (V.sg === undefined ? 3 : V.sg) - dt) < 0) {
        V.sg = 4 + Math.random() * 4;
        const n = [57, 60, 64, 62][Math.floor(Math.random() * 4)];
        mNote('air', n, AU.C.currentTime + 0.05, 4, 0.05, MU.nodes.calm);
        mNote('air', n + 7, AU.C.currentTime + 1.6, 4, 0.04, MU.nodes.calm);
      }
      if (d < 42 && !V.told) {
        V.told = 1;
        lilSay('street');
      }
      return d < 160 && V.t < 76;
    }
  }
});

// ---------- what the islands do ----------
const DRL = { gate: -99, side: 0, hush: 0, toll: 3, peal: 2, e: {} };
const drlIsle = n => DRL.e[n] || (DRL.e[n] = ISL.find(q => q.o.name === n));
function drlHush(on) {
  // the sound goes, all of it but a breath; it comes back as slowly
  const N = MU.nodes,
    C = AU.C;
  if (N && N.out && C) N.out.gain.setTargetAtTime(on ? 0.0001 : MU.vol, C.currentTime, on ? 0.35 : 1.6);
  if (SX.C && SX.out) SX.out.gain.setTargetAtTime(on ? 0.05 : DRL.g0, SX.C.currentTime, on ? 0.35 : 1.6);
}
SEA_TICKS.push(dt => {
  if (DRL.hush > 0 && (DRL.hush -= dt) <= 0) drlHush(false);
  if (((SEACH.k || {}).drown || 0) < 0.4) return;
  const P = drlIsle('Porta Muta'),
    q = P && P.lab && P.lab.gate;
  if (q) {
    const x = B.x - P.o.x - q[0],
      z = B.z - P.o.z - q[1],
      u = x * Math.cos(q[2]) + z * Math.sin(q[2]),
      w = -x * Math.sin(q[2]) + z * Math.cos(q[2]),
      s = w > 0 ? 1 : -1;
    if (Math.abs(w) < 14 && Math.abs(u) < q[3] + 2 && DRL.side && s !== DRL.side && time - DRL.gate > 12) {
      DRL.gate = time;
      if (DRL.g0 === undefined && SX.out) DRL.g0 = SX.out.gain.value;
      DRL.hush = 6;
      drlHush(true);
      setTimeout(() => lilSay('gate'), 1500);
    }
    DRL.side = Math.hypot(u, w) < 60 ? s : 0;
  }
  if (!SX.C) return;
  const near = (n, r) => {
    const e = drlIsle(n),
      d = e ? Math.hypot(B.x - e.o.x, B.z - e.o.z) : 1e9;
    if (d > r) return null;
    const a = wrapA(Math.atan2(-(e.o.x - B.x), -(e.o.z - B.z)) - B.h);
    return { v: 1 - d / r, pan: clamp(-Math.sin(a), -0.8, 0.8) };
  };
  if ((DRL.toll -= dt) < 0) {
    DRL.toll = 1;
    const c = TIDE.v < 0.3 && near('Campanile Reef', 420);
    if (c) {
      DRL.toll = 7;
      sxBellAt(0.1 * c.v, c.pan, 165);
      if (c.v > 0.45) lilSay('campanile');
    }
  }
  if ((DRL.peal -= dt) < 0) {
    DRL.peal = 1.5;
    const c = near('The Hundred Bells', 380);
    if (c) {
      const hi = WV.big > 1.5 || (WX.stS || 0) > 0.2;
      DRL.peal = (hi ? 0.25 : 3) + Math.random() * (hi ? 0.5 : 5);
      sxBellAt((hi ? 0.05 : 0.035) * c.v, clamp(c.pan + (Math.random() - 0.5) * 0.7, -0.9, 0.9), [330, 392, 440, 523, 587, 659, 784][Math.floor(Math.random() * 7)]);
      if (hi && c.v > 0.45) lilSay('hundred');
    }
  }
});
