// =====================================================================
//  SMALL LIVES OF THE MURK (visitors like those in little-things.js: they ask nothing, give nothing and are never on the chart)
//    the rower      somebody rowing home with a cloth over his eyes. He nods in your direction all the same
//    the islet      a very small island with a sheep on it. It never moves. It is only nearer every time you look
//    the lamplighter a boat beside a dark post; a long pole goes up, a lamp comes on, a hat is lifted
//  And two things the islands do: the wheels of Sruthan turn, and the eye of the Wandering Holm is open until you come near.
// =====================================================================
const murkBoat = (K, C) => {
  // a currach: tarred skin over laths, a high nose
  const q = (w, y, l, n) => [[0, y + n, -l], [w * 0.7, y + n * 0.4, -l * 0.7], [w, y, 0], [w * 0.85, y + 0.04, l * 0.7], [w * 0.55, y + 0.1, l], [-w * 0.55, y + 0.1, l], [-w * 0.85, y + 0.04, l * 0.7], [-w, y, 0], [-w * 0.7, y + n * 0.4, -l * 0.7]];
  K.skin([q(0.25, -0.35, 1.5, 0.2), q(0.7, 0.05, 2.1, 0.4), q(0.88, 0.46, 2.5, 0.7)], (i, k) => (k % 2 ? '#2e3034' : '#383a3e'));
  K.skin([q(0.88, 0.46, 2.5, 0.7), q(0.95, 0.54, 2.6, 0.74), q(0.8, 0.54, 2.35, 0.66), q(0.74, 0.16, 2.0, 0.3)], '#8a7258', true);
  K.block(1.4, 0.08, 3.4, 0, 0.14, 0.1, C.wood, 0, 0.02);
  K.block(1.5, 0.1, 0.36, 0, 0.42, 0.2, C.woodL, 0, 0.03);
};
const murkLamp = (g, x, y, z, s) => {
  const l = new THREE.Mesh(AMBG.lantern, AMBM.lamp),
    h = new THREE.Sprite(AMBM.halo);
  l.position.set(x, y, z);
  l.scale.setScalar(s || 0.8);
  h.position.set(x, y + 0.3 * (s || 0.8), z);
  h.scale.setScalar(6 * (s || 0.8));
  g.add(l, h);
  return [l, h];
};
const lighterPost = () => {
  const M = MURKY.sea('lamp', 4),
    pst = new THREE.Group(),
    q = M.lamps[0];
  pst.add(M.mesh);
  pst.lit = murkLamp(pst, q[0], q[1] - 0.95, q[2], 2.2);
  pst.q = q;
  scene.add(pst);
  return pst;
};
Object.assign(LILM, {
  blind() {
    const nw = bakedRig([['blindboat'], ['blindman', 'man', [0, 0.3, 0.2]], ['oar', 'oL'], ['oar', 'oR']]);
    if (nw) {
      murkLamp(nw, 0, 1.75, 1.8, 0.7);
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(330, (K, C) => {
        murkBoat(K, C);
        K.beam([[0, 0.5, 2.1], [0.05, 2.3, 2.3], [0, 2.5, 1.8]], [0.05, 0.04], 5, C.dark, [1, 0, 0]);
        // a basket of cod
        K.turned([[0.18, 0.34], [0.55, 0.42]], 8, 0.05, 0, -1.1, '#a08450');
        for (let k = 0; k < 4; k++) K.beam([[-0.2 + 0.13 * k, 0.5, -1.25], [-0.15 + 0.13 * k, 0.72, -0.95]], [0.09, 0.05], 5, k % 2 ? '#9fb0b3' : '#c3cfcd', [0, 1, 0]);
      }),
      man = prop(331, K => {
        drownPerson(K, { coat: '#2f4a5c', stripe: '#3a5a6c' });
        // the cloth over his eyes, its ends in the wind; a red cap
        K.turned([[1.2, 0.225], [1.31, 0.232]], 10, 0, 0, 0.02, '#e8dfc8');
        K.quad([-0.05, 1.3, 0.24], [0.06, 1.3, 0.24], [0.16, 1.12, 0.52], [0.02, 1.08, 0.52], '#e8dfc8');
        K.turned([[1.33, 0.23], [1.42, 0.22], [1.52, 0.1], [1.56, 0.05]], 8, 0, 0, 0.02, '#b8402e');
        // a big white moustache
        for (const s of [-1, 1]) K.beam([[0, 1.1, -0.22], [s * 0.15, 1.07, -0.21], [s * 0.24, 1.12, -0.15]], [0.045, 0.035, 0.012], 4, '#eeeae2', [0, 1, 0]);
      }),
      oar = prop(332, (K, C) => {
        K.beam([[0, 0, 0], [2.7, -0.62, 0]], [0.045, 0.045], 4, C.woodL, [0, 0, 1]);
        K.block(0.8, 0.05, 0.15, 2.9, -0.68, 0, C.woodL, 0, 0.02);
      }),
      oR = new THREE.Mesh(oar.geometry, oar.material);
    man.position.set(0, 0.3, 0.2);
    murkLamp(g, 0, 1.95, 1.8, 0.7);
    g.add(b, man, oar, oR);
    Object.assign(g, { man, oL: oar, oR });
    return g;
  },
  islet() {
    const nw = bakedRig([['islet'], ['wool', 'sheep', [0.7, 1.36, -0.5]], ['sheephead', 'head', [0, 1.12, -0.52], 'sheep']]);
    if (nw) {
      nw.sheep.scale.setScalar(1.35);
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(333, K => {
        const n = 11, r = (R, y, w) => [...Array(n)].map((_, i) => { const a = (i / n) * TAU, k = 1 + 0.13 * Math.sin(i * 2.3 + 1) + 0.06 * Math.sin(i * 4.1); return [Math.cos(a) * R * k * 1.25, y + 0.16 * Math.sin(i * 1.7) * w, Math.sin(a) * R * k]; });
        K.skin([r(2.6, -1.6, 0), r(3.3, 0.1, 1), r(3.0, 0.75, 1)], (i, k) => ['#3a4046', '#454c52', '#525a60'][(i + k) % 3]);
        K.skin([r(3.05, 0.72, 1), r(2.6, 1.15, 1), r(1.5, 1.5, 0.6), r(0.3, 1.62, 0)], (i, k) => ['#7f8450', '#6f7a48', '#8a8a54'][(i * 2 + k) % 3], true);
        // one thorn tree, blown over; a stone; a small sign that says PRIVATE, if you could read it
        K.beam([[-1.7, 1.1, 0.3], [-1.6, 2.2, 0.2], [-1.0, 3.0, 0.1]], [0.17, 0.1], 5, '#574a40', [0, 0, 1]);
        for (const [x, y, s] of [[-0.9, 3.1, 0.9], [-0.1, 3.3, 0.75], [0.6, 3.4, 0.5]]) K.turned([[y - 0.3 * s, 0.6 * s], [y, 1.0 * s], [y + 0.35 * s, 0.6 * s], [y + 0.5 * s, 0.1]], 7, x, 0, 0.1, '#5a6644');
        K.beam([[2.5, 0.8, 1.0], [2.5, 2.0, 1.0]], [0.07, 0.07], 4, '#66564a', [1, 0, 0]);
        K.block(1.0, 0.5, 0.08, 2.5, 1.9, 0.98, '#dcd4c0', 0.4, 0.02);
      }),
      s = prop(334, K => {
        lilBody(K, [[-0.55, 0.78, 0.18, 0.2], [-0.4, 0.8, 0.4, 0.38], [0.05, 0.8, 0.48, 0.44], [0.42, 0.8, 0.38, 0.37], [0.58, 0.8, 0.12, 0.14]], 9, (i, k) => ((i + k) % 2 ? '#e9e4d6' : '#dbd5c4'), '#cfc8b6');
        for (const x of [-1, 1]) for (const z of [-0.3, 0.32]) K.beam([[x * 0.2, 0.5, z], [x * 0.2, 0, z]], [0.06, 0.05], 4, '#33313a', [1, 0, 0]);
      }),
      h = prop(335, K => {
        lilBody(K, [[-0.36, -0.1, 0.07, 0.08], [-0.26, -0.06, 0.13, 0.13], [-0.02, 0.03, 0.17, 0.17], [0.1, 0.05, 0.1, 0.1]], 8, '#33313a', '#33313a');
        K.turned([[0.1, 0.19], [0.22, 0.2], [0.32, 0.08]], 7, 0, 0, 0.02, '#e9e4d6');
        for (const x of [-1, 1]) { K.beam([[x * 0.14, 0.09, 0.02], [x * 0.34, 0.03, 0.04]], [0.05, 0.02], 4, '#33313a', [0, 1, 0]); }
        lilEye(K, 0.14, 0.05, -0.16, 0.045, '#f2e6b8');
        for (const x of [-1, 1]) K.block(0.02, 0.02, 0.05, x * 0.155, 0.05, -0.16, '#1d1c22', 0, 0.004);
      });
    const sh = new THREE.Group();
    h.position.set(0, 1.12, -0.52);
    sh.add(s, h);
    sh.position.set(0.7, 1.36, -0.5);
    sh.scale.setScalar(1.35);
    g.add(b, sh);
    Object.assign(g, { sheep: sh, head: h });
    return g;
  },
  lighter() {
    const nw = bakedRig([['lightboat'], ['lighter', 'man', [0, 0.1, 0]], ['tophat', 'hat', [0, 2.08, 0.02]], ['pole', 'pole', [0.34, 1.5, -0.15]]]);
    if (nw) {
      nw.post = lighterPost();
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(336, (K, C) => {
        murkBoat(K, C);
        for (let k = 0; k < 3; k++) K.turned([[0.18, 0.17], [0.55, 0.19], [0.62, 0.06], [0.72, 0.05]], 7, -0.3 + 0.3 * k, 0, 1.5, k % 2 ? '#b8402e' : '#c08a3a'); // (cans of oil)
      }),
      man = prop(337, K => {
        K.skin([[0, 0.3, 0.26], [0.75, 0.3, 0.24], [1.35, 0.26, 0.2], [1.5, 0.12, 0.12]].map(q => [...Array(8)].map((_, k) => { const a = (k / 8) * TAU; return [Math.sin(a) * q[1], q[0], Math.cos(a) * q[2]]; })), (i, k) => ((i + k) % 3 ? '#3a3440' : '#463e4c'), true);
        placed(K, { y: 1.72 }, () => { lilBody(K, [[-0.22, -0.02, 0.08, 0.09], [-0.14, 0, 0.18, 0.2], [0.08, 0.02, 0.2, 0.21], [0.2, 0, 0.1, 0.12]], 8, '#e0b08c', '#eeeae2'); K.beam([[0, -0.02, -0.2], [0, -0.06, -0.33]], [0.055, 0.03], 5, '#d49a7c', [0, 1, 0]); lilEye(K, 0.09, 0.05, -0.2, 0.028); });
      }),
      hat = prop(338, K => K.turned([[0, 0.3], [0.05, 0.3], [0.05, 0.19], [0.42, 0.21], [0.44, 0.02]], 9, 0, 0, 0, (i, k) => (i === 2 && k % 2 ? '#2b2730' : '#33303a'))),
      pole = prop(339, (K, C) => { K.beam([[0, -0.9, 0], [0, 4.4, 0]], [0.045, 0.03], 5, C.woodL, [1, 0, 0]); K.beam([[0, 4.3, 0], [0.12, 4.55, 0], [0, 4.7, 0]], [0.03, 0.02], 4, C.iron, [0, 0, 1]); }),
      pst = lighterPost();
    man.position.set(0, 0.18, 0);
    hat.position.set(0, 2.08, 0.02);
    pole.position.set(0.34, 1.5, -0.15);
    g.add(b, man, hat, pole);
    Object.assign(g, { hat, pole, man, post: pst });
    return g;
  }
});
const murkCalm = () => seaIs('murk') && (WX.stS || 0) < 0.25;
const _mkD = new THREE.Vector3();
Object.assign(LILV, {
  blind: {
    own: 1,
    can: murkCalm,
    go(V) {
      const s = Math.random() < 0.5 ? -1 : 1,
        a = lilSpot(60, s * 24);
      V.L = [lilMake('blind', LILM.blind)];
      V.x = a[0];
      V.z = a[1];
      V.h = B.h + s * 1.75;
      return lilFree(...a) && lilFree(a[0] - Math.sin(V.h) * 45, a[1] - Math.cos(V.h) * 45);
    },
    tick(V, dt) {
      const m = V.L[0],
        d = Math.hypot(V.x - B.x, V.z - B.z),
        ph = time * 1.9,
        v = 1.1 + 0.6 * Math.max(0, Math.sin(ph));
      // (he goes round anything in his way without a look: he knows)
      if (!lilFree(V.x - Math.sin(V.h) * 12, V.z - Math.cos(V.h) * 12)) V.h += dt * 0.6;
      if (d < 9) V.h += wrapA(Math.atan2(V.x - B.x, V.z - B.z) + Math.PI - V.h) * dt * 0.8;
      V.x -= Math.sin(V.h) * v * dt;
      V.z -= Math.cos(V.h) * v * dt;
      m.position.set(V.x, seaYq(V.x, V.z) + 0.1, V.z);
      m.rotation.set(0.04 * Math.sin(time * 1.3), V.h, 0.05 * Math.sin(time * 0.9));
      m.scale.setScalar(1.25);
      m.oL.position.set(0.86, 0.7, 0.05);
      m.oR.position.set(-0.86, 0.7, 0.05);
      m.oL.rotation.set(0, 0.55 * Math.cos(ph), 0.24 * Math.sin(ph));
      m.oR.rotation.set(0, Math.PI - 0.55 * Math.cos(ph), 0.24 * Math.sin(ph));
      const nod = d < 24 ? smooth(24, 18, d) : 0;
      m.man.rotation.set(0.15 * Math.cos(ph) - 0.12 * nod * Math.max(0, Math.sin(time * 3)), nod * clamp(wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - V.h), -0.9, 0.9), 0);
      lilShow(m, true);
      if (d < 20 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('blind');
      }
      return d < 120 && V.t < 130;
    }
  },
  islet: {
    own: 1,
    can: murkCalm,
    go(V) {
      const p = lilSpot(70, (Math.random() < 0.5 ? -1 : 1) * 30);
      V.L = [lilMake('islet', LILM.islet)];
      V.x = p[0];
      V.z = p[1];
      V.h = Math.random() * TAU;
      V.far = 0;
      return lilFree(...p);
    },
    tick(V, dt) {
      const m = V.L[0],
        dx = B.x - V.x,
        dz = B.z - V.z,
        d = Math.hypot(dx, dz);
      camera.getWorldDirection(_mkD);
      const cx = V.x - camera.position.x,
        cz = V.z - camera.position.z,
        seen = (cx * _mkD.x + cz * _mkD.z) / ((Math.hypot(cx, cz) || 1) * (Math.hypot(_mkD.x, _mkD.z) || 1)) > 0.72;
      // out of sight it comes after you, to a boat's length or three off your quarter; in sight it is an island
      if (!seen && d > 21) {
        const v = Math.min(14, 3 + (d - 20) * 0.35) * dt,
          x = V.x + (dx / d) * v,
          z = V.z + (dz / d) * v;
        if (lilFree(x, z)) {
          V.x = x;
          V.z = z;
          V.far += v;
        }
      }
      if (seen && V.far > 14 && d < 60) {
        V.sn = (V.sn || 0) + dt;
        if (V.sn > 0.7 && !V.told) {
          V.told = 1;
          lilLook(V.x, V.z, 4);
          lilSay('islet');
        }
      }
      // (you can't run onto it: it gives way)
      if (d < 7.5) {
        V.x -= (dx / (d || 1)) * (7.5 - d);
        V.z -= (dz / (d || 1)) * (7.5 - d);
      }
      m.position.set(V.x, 0.1, V.z);
      m.rotation.set(0, V.h, 0);
      m.scale.setScalar(1.15);
      const a = wrapA(Math.atan2(-dx, -dz) - V.h);
      m.sheep.rotation.y = clamp(a, -3.1, 3.1);
      m.head.rotation.set(0, 0, d < 30 ? 0.35 * smooth(0, 1, Math.sin(time * 0.6)) : 0);
      lilShow(m, true);
      return d < 170 && V.t < 170;
    }
  },
  lighter: {
    own: 1,
    can: murkCalm,
    go(V) {
      const p = lilSpot(52, (Math.random() < 0.5 ? -1 : 1) * 13);
      V.L = [lilMake('lighter', LILM.lighter)];
      V.L.push(V.L[0].post);
      V.x = p[0];
      V.z = p[1];
      V.up = 0;
      V.on = 0;
      V.L[1].rotation.y = B.h + 1.2;
      return lilFree(...p);
    },
    tick(V, dt) {
      const [m, p] = V.L,
        d = Math.hypot(V.x - B.x, V.z - B.z);
      p.position.set(V.x, 0, V.z);
      const c = Math.cos(p.rotation.y),
        s = Math.sin(p.rotation.y),
        lx = V.x + p.q[0] * c + p.q[2] * s,
        lz = V.z - p.q[0] * s + p.q[2] * c;
      if (V.bx === undefined) {
        V.bx = lx + (lx - V.x) * 0.5;
        V.bz = lz + (lz - V.z) * 0.5;
        V.h = Math.atan2(-(V.x - V.bx), -(V.z - V.bz)) + 1.2;
      }
      if (d < 40 && V.go === undefined) V.go = V.t;
      const t = V.go === undefined ? -1 : V.t - V.go;
      V.up += ((t > 0.5 && t < 4.2 ? 1 : 0) - V.up) * Math.min(1, dt * 2);
      if (t > 3 && !V.on) {
        V.on = 1;
        if (typeof ping === 'function') ping(660);
      }
      p.lit.forEach((q, i) => {
        q.visible = !!V.on;
        if (i) q.scale.setScalar(13 * smooth(3, 4.4, t) + 1.5 * Math.exp(-Math.pow((t - 3.6) * 2, 2)) * 4);
      });
      if (t > 7.5) {
        // on to the next
        V.bx -= Math.sin(V.h) * 1.5 * dt;
        V.bz -= Math.cos(V.h) * 1.5 * dt;
      }
      m.position.set(V.bx, seaYq(V.bx, V.bz) + 0.1, V.bz);
      m.rotation.set(0.03 * Math.sin(time * 1.2), V.h, 0.05 * Math.sin(time));
      m.scale.setScalar(1.25);
      const a = wrapA(Math.atan2(-(B.x - V.bx), -(B.z - V.bz)) - V.h),
        tip = smooth(4.8, 5.3, t) * smooth(7.2, 6.7, t);
      m.man.rotation.y = a * smooth(4.2, 5, t);
      m.pole.rotation.set(0.5 * (1 - V.up), 0, -0.12 * V.up);
      m.hat.position.set(-0.32 * tip, 2.08 + 0.42 * tip, 0.02);
      m.hat.rotation.z = 0.5 * tip;
      lilShow(m, true);
      lilShow(p, true);
      if (t > 4.6 && !V.told && d < 48) {
        V.told = 1;
        lilLook(V.bx, V.bz, 4);
        lilSay('lighter');
      }
      return d < 130 && V.t < 100;
    }
  }
});

// ---------- what the islands do ----------
const MKL = { wh: null, eye: null, e: {} };
const mklIsle = n => MKL.e[n] || (MKL.e[n] = ISL.find(q => q.o.name === n));
SEA_TICKS.push(() => {
  // Sruthan: the wheels, all one drawing command
  const S = mklIsle('Sruthan'),
    W = S && S.lab && S.lab.wheels,
    near = W && MLT.k > 0.05 && Math.hypot(B.x - S.o.x, B.z - S.o.z) < 420;
  if (near) {
    if (!MKL.wh) {
      const m = prop(341, P => {
        const h = c => '#' + new THREE.Color(...c).getHexString();
        MURKY.wheel({ limb: (a, b, r0, r1, c, n) => P.beam([a, b], [r0, r1], n || 4, h(c)), quad: (a, b, c, d, k) => P.quad(a, b, c, d, h(k)) }, 1 * 5, 2.2);
      });
      MKL.wh = new THREE.InstancedMesh(m.geometry, m.material, W.length);
      MKL.wh.frustumCulled = false;
      scene.add(MKL.wh);
    }
    W.forEach((w, i) => {
      _amQ.setFromEuler(_amE.set(0, -w[3], w[5] * time * (0.7 + 0.13 * i), 'YXZ'));
      _amM.compose(_amV.set(S.o.x + w[0], w[1], S.o.z + w[2]), _amQ, _amS.set(w[4] / 5, w[4] / 5, 1));
      MKL.wh.setMatrixAt(i, _amM);
    });
    MKL.wh.instanceMatrix.needsUpdate = true;
  }
  if (MKL.wh) MKL.wh.visible = !!near;
  // the Wandering Holm: an eye on either side, open from afar, shut by the time you are there
  const H = mklIsle('The Wandering Holm'),
    E = H && H.lab && H.lab.eye,
    d = E ? Math.hypot(B.x - H.o.x, B.z - H.o.z) : 1e9;
  if (E && d < 420 && MLT.k > 0.05) {
    if (!MKL.eye) {
      MKL.eye = new THREE.Group();
      const g = new THREE.SphereGeometry(1.7, 10, 8),
        a = new THREE.MeshBasicMaterial({ color: 0xf0b84a }),
        b = new THREE.MeshBasicMaterial({ color: 0x16130f });
      MKL.eyes = [0, 1].map(i => {
        const o = new THREE.Group(),
          p = new THREE.Mesh(g, b);
        p.scale.set(0.28, 0.72, 0.5);
        p.position.z = (i ? -1 : 1) * 1.05;
        o.add(new THREE.Mesh(g, a), p);
        MKL.eye.add(o);
        return o;
      });
      scene.add(MKL.eye);
    }
    const want = d > 165 ? 1 : 0;
    MKL.lid = (MKL.lid === undefined ? want : MKL.lid) + clamp(want - (MKL.lid === undefined ? want : MKL.lid), -0.05, 0.02);
    MKL.eyes.forEach((o, i) => {
      o.position.set(H.o.x + E[i * 3], E[i * 3 + 1], H.o.z + E[i * 3 + 2]);
      o.rotation.y = -E[6];
      o.scale.set(1, Math.max(0.01, MKL.lid), 1);
      o.visible = MKL.lid > 0.02;
    });
    if (MKL.lid < 0.5 && MKL.was > 0.5) lilSay('holm');
    MKL.was = MKL.lid;
    MKL.eye.visible = true;
  } else if (MKL.eye) MKL.eye.visible = false;
});
