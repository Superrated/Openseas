// =====================================================================
//  SMALL LIVES OF THE WITCH WATERS (visitors like those in little-things.js: they ask nothing, give nothing and are never on the chart)
//    the hat    a witch's hat adrift, brim up, with a black cat asleep in it. It opens one eye for you
//    the broom  somebody going home over the water, on a broom, with a lantern on the front and a cat behind that looks round
//    the toads  five of them on their own lily pads, holding a meeting. The biggest wears a crown. They all dive when you come too near
// =====================================================================
Object.assign(LILM, {
  hatboat() {
    const nw = bakedRig([['hatboat'], ['curled', 'body'], ['black head', 'head', [0.3, 0.56, -0.42]], ['slits', 'eyes', null, 'head']]);
    if (nw) {
      nw.head.scale.setScalar(1.3);
      return nw;
    }
    const g = new THREE.Group(),
      F = '#4a3560',
      b = prop(240, K => {
        // the brim floats, the point hangs down in the water: what you see is a wide dish with a band
        K.turned([[-0.5, 0.75], [-0.05, 1.0], [0.34, 1.2], [0.42, 1.22], [0.36, 1.08], [0.1, 0.9]], 10, 0, 0, 0, (i, k) => (i === 1 ? '#e09a3a' : (i + k) % 3 ? F : '#3f2c54'));
        K.skin([[0.36, 1.2, 0], [0.44, 1.7, 0.09], [0.4, 2.02, 0.16]].map(q => [...Array(12)].map((_, k) => { const a = (k / 12) * TAU; return [Math.sin(a) * q[1], q[0] + q[2] * Math.sin(a * 2 + 1), Math.cos(a) * q[1]]; })), (i, k) => (k % 2 ? '#543d6c' : F));
        // a cushion of straw
        K.turned([[0.12, 0.88], [0.26, 0.7], [0.3, 0.1]], 8, 0, 0, 0, '#c9a65a');
      }),
      c = '#26232c',
      cat = prop(241, K => {
        // curled up: a ring of cat
        K.beam([...Array(9)].map((_, i) => { const a = 0.4 + (i / 8) * 4.7; return [Math.cos(a) * 0.4, 0.42 - 0.012 * i, Math.sin(a) * 0.4]; }), u => 0.2 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.72 * u)) + 0.045, 7, (i, k) => ((i + k) % 5 ? c : '#322e3a'), [0, 1, 0]);
      }),
      h = prop(242, K => {
        lilBody(K, [[-0.17, -0.02, 0.06, 0.06], [-0.11, 0, 0.15, 0.125], [0.05, 0.02, 0.18, 0.16], [0.15, 0.01, 0.09, 0.09]], 8, c, c);
        for (const s of [-1, 1]) K.beam([[s * 0.1, 0.11, 0.0], [s * 0.125, 0.28, 0.0]], u => 0.065 * (1 - u) + 0.004, 4, c, [0, 0, 1]);
      }),
      e = prop(243, K => lilEye(K, 0.115, 0.035, -0.11, 0.045, '#e8d24a'));
    h.position.set(0.3, 0.56, -0.42);
    h.add(e);
    g.add(b, cat, h);
    Object.assign(g, { head: h, eyes: e, body: cat });
    return g;
  },
  broom() {
    const nw = bakedRig([['broom'], ['broomcat', 'cat', [0, 0.06, 0.85]], ['black head', 'head', [0, 0.5, -0.05], 'cat'], ['slits', 'eyes', null, 'head']]);
    if (nw) {
      const l = gdGlow(0xffc060, 1.7);
      l.position.set(0, -0.42, -2.08);
      nw.add(l);
      nw.scale.setScalar(1.5);
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(244, (K, C) => {
        K.beam([[0, 0, -2.1], [0.05, 0.05, -0.8], [0, 0, 0.6], [0, 0.03, 1.5]], [0.07, 0.07], 5, C.woodL, [0, 1, 0]);
        for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; K.beam([[Math.cos(a) * 0.08, 0.03 + Math.sin(a) * 0.08, 1.35], [Math.cos(a) * 0.3, 0.02 + Math.sin(a) * 0.26, 2.1], [Math.cos(a) * 0.24, Math.sin(a) * 0.2, 2.75 + 0.2 * (i % 3)]], [0.07, 0.05], 4, i % 2 ? '#c9a65a' : '#a8843f', [0, 1, 0]); }
        K.turned([[-0.12, 0.15], [0.12, 0.15]], 6, 0, 0, 1.42, '#a8432e');
        K.turned([[-0.45, 0.06], [-0.4, 0.15], [-0.14, 0.15], [-0.05, 0.04]], 6, 0, 0, -2.12, '#ffd27a');
        // her: sitting sideways would be proper; she leans into it
        K.skin([[0.0, 0.42, 0.5, 0.25], [0.45, 0.34, 0.36, 0.05], [0.95, 0.27, 0.25, -0.22], [1.2, 0.12, 0.13, -0.34]].map(q => [...Array(8)].map((_, k) => { const a = (k / 8) * TAU; return [Math.sin(a) * q[1], q[0], q[3] + Math.cos(a) * q[2]]; })), (i, k) => (k % 3 ? '#5a3a6a' : '#6b4a7c'), true);
        for (const s of [-1, 1]) {
          K.beam([[s * 0.24, 0.98, -0.26], [s * 0.3, 0.62, -0.72], [s * 0.05, 0.1, -1.05]], [0.1, 0.07], 5, '#5a3a6a', [0, 0, 1]);
          K.beam([[s * 0.25, 0.15, 0.1], [s * 0.34, -0.35, 0.3], [s * 0.3, -0.5, 0.7]], [0.11, 0.08], 5, s < 0 ? '#a8432e' : '#8a3626', [0, 0, 1]);
        }
        placed(K, { y: 1.36, z: -0.42 }, () => {
          lilBody(K, [[-0.24, -0.02, 0.09, 0.1], [-0.14, 0, 0.2, 0.2], [0.08, 0.02, 0.22, 0.23], [0.2, 0, 0.1, 0.12]], 8, '#e0b896', '#e0b896');
          K.beam([[0, -0.02, -0.2], [0, -0.07, -0.42]], u => 0.055 * (1 - u) + 0.012, 5, '#d49f7c', [0, 1, 0]);
          K.skin([[0.02, 0.2, 0.18], [-0.35, 0.26, 0.42], [-0.5, 0.05, 0.75]].map(q => [...Array(6)].map((_, k) => { const a = (k / 6) * TAU; return [Math.cos(a) * q[1], q[0] + Math.sin(a) * 0.12, q[2] + Math.sin(a) * 0.08]; })), '#cfc6c0', true);
          K.skin([[0.14, 0.62, 0], [0.2, 0.6, 0], [0.26, 0.27, 0.02], [0.62, 0.16, 0.12], [0.9, 0.05, 0.4], [0.86, 0.01, 0.62]].map(q => [...Array(8)].map((_, k) => { const a = (k / 8) * TAU; return [Math.sin(a) * q[1], q[0], q[2] + Math.cos(a) * q[1]]; })), (i, k) => (i === 2 ? '#d98a2e' : k % 2 ? '#3a2a4c' : '#46325c'), true);
        });
      }),
      // the cat behind her
      c = '#26232c',
      cat = prop(245, K => {
        K.turned([[0, 0.17], [0.14, 0.19], [0.32, 0.14], [0.42, 0.1]], 7, 0, 0, 0, c);
        K.beam([[0, 0.05, 0.14], [0.05, 0.3, 0.42], [0, 0.6, 0.4]], [0.045, 0.035], 5, c, [1, 0, 0]);
      }),
      h = prop(246, K => {
        lilBody(K, [[-0.13, -0.02, 0.05, 0.05], [-0.09, 0, 0.12, 0.1], [0.04, 0.02, 0.14, 0.125], [0.12, 0.01, 0.07, 0.07]], 8, c, c);
        for (const s of [-1, 1]) K.beam([[s * 0.085, 0.09, 0], [s * 0.1, 0.22, 0]], u => 0.05 * (1 - u) + 0.004, 4, c, [0, 0, 1]);
        lilEye(K, 0.1, 0.03, -0.08, 0.035, '#e8d24a');
      }),
      lamp = gdGlow(0xffc060, 1.7);
    cat.position.set(0, 0.06, 0.85);
    h.position.set(0, 0.5, -0.03);
    cat.add(h);
    lamp.position.set(0, -0.25, -2.15);
    g.add(b, cat, lamp);
    g.head = h;
    g.scale.setScalar(1.5);
    return g;
  },
  pad(i) {
    return bakedMesh('pad ' + i) || prop(250 + i, K => {
      const n = 11, cut = 0.35, R = 1.25 + 0.2 * (i % 3), c = ['#5f8a48', '#6f9a4e', '#527c4a'][i % 3];
      for (let k = 0; k < n; k++) {
        const a = cut + (k / n) * (TAU - 2 * cut), b = cut + ((k + 1) / n) * (TAU - 2 * cut), p = (w, r, y) => [Math.sin(w) * r, y, Math.cos(w) * r];
        K.tri([0, 0.03, 0], p(a, R, 0.06), p(b, R, 0.06), pShade(c, k % 2 ? 1 : 0.9));
        K.quad(p(a, R, 0.06), p(a, R * 1.04, 0.16), p(b, R * 1.04, 0.16), p(b, R, 0.06), pShade(c, 0.75));
      }
      if (i % 2) placed(K, { x: 0.65, y: 0.08, z: -0.5 }, () => { for (let q = 0; q < 7; q++) placed(K, { ry: (q / 7) * TAU }, () => K.tri([-0.09, 0, 0.05], [0.09, 0, 0.05], [0, 0.3, 0.26], q % 2 ? '#e6a8c0' : '#f0c6d4')); K.turned([[0.02, 0.08], [0.14, 0.05]], 5, 0, 0, 0, '#e8c04a'); });
    });
  },
  toad(i) {
    return bakedMesh('toad ' + i) || prop(256 + i, K => {
      const c = ['#7a8a3e', '#8a6a42', '#5f7f52', '#94863e', '#6f6a4a'][i], b = '#d8cf9a', d = pShade(c, 0.75);
      lilBody(K, [[-0.44, 0.26, 0.2, 0.1], [-0.3, 0.3, 0.36, 0.22], [0.0, 0.32, 0.46, 0.32], [0.3, 0.22, 0.36, 0.24], [0.46, 0.14, 0.12, 0.1]], 9, (q, k) => ((q * 5 + k * 3) % 7 ? c : d), { at: -0.25, c: b });
      for (const s of [-1, 1]) {
        K.turned([[0, 0.13], [0.1, 0.13], [0.17, 0.04]], 7, s * 0.24, 0.5, -0.24, c);
        K.block(0.13, 0.12, 0.07, s * 0.25, 0.5 + 0.1, -0.345, '#e8d24a', 0, 0.03);
        K.block(0.09, 0.035, 0.04, s * 0.25, 0.6, -0.375, '#1d1c22', 0, 0.01);
        K.beam([[s * 0.36, 0.24, 0.22], [s * 0.6, 0.18, 0.02], [s * 0.46, 0.06, 0.3]], [0.13, 0.08], 5, d, [0, 1, 0]);
        K.beam([[s * 0.28, 0.22, -0.26], [s * 0.36, 0.05, -0.4]], [0.085, 0.07], 5, c, [0, 0, 1]);
      }
      K.quad([-0.26, 0.29, -0.445], [0.26, 0.29, -0.445], [0.26, 0.262, -0.45], [-0.26, 0.262, -0.45], pShade(c, 0.45));
      if (i === 0) for (let k = 0; k < 6; k++) placed(K, { y: 0.62, z: -0.05, ry: (k / 6) * TAU }, () => { K.quad([-0.115, 0, 0.19], [0.115, 0, 0.19], [0.115, 0.11, 0.2], [-0.115, 0.11, 0.2], '#e2b84a'); K.tri([-0.115, 0.11, 0.2], [0.115, 0.11, 0.2], [0, 0.26, 0.22], '#f0cc62'); });
    });
  }
});
const witchDay = () => seaIs('witch') && (WX.loc.rain || 0) < 0.3;
Object.assign(LILV, {
  hatboat: {
    own: 1,
    can: witchDay,
    go(V) {
      V.L = [lilMake('hatboat', LILM.hatboat)];
      const p = lilSpot(46, (Math.random() < 0.5 ? -1 : 1) * 8);
      V.x = p[0];
      V.z = p[1];
      V.h = Math.random() * TAU;
      V.w = 0;
      return lilFree(...p);
    },
    tick(V, dt) {
      const m = V.L[0],
        d = Math.hypot(V.x - B.x, V.z - B.z);
      V.x += (WX.loc.wx || 0) * 0.35 * dt;
      V.z += (WX.loc.wz || 0) * 0.35 * dt;
      if (d < 6) {
        V.x += ((V.x - B.x) / (d || 1)) * dt * 4;
        V.z += ((V.z - B.z) / (d || 1)) * dt * 4;
      }
      V.h += dt * 0.1;
      m.position.set(V.x, seaYq(V.x, V.z) + 0.28, V.z);
      m.rotation.set(0.08 * Math.sin(time * 1.3), V.h, 0.09 * Math.sin(time));
      m.scale.setScalar(1.6);
      // awake: the head comes up and follows you, one eye first
      V.w += ((d < 22 ? 1 : 0) - V.w) * Math.min(1, dt * 1.4);
      const a = wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - V.h);
      m.head.position.y = 0.52 + 0.2 * V.w;
      m.head.rotation.set(0.35 * (1 - V.w), clamp(a, -2.2, 2.2) * V.w, 0.3 * (1 - V.w));
      rigShow(m.eyes, V.w > 0.35 && Math.sin(time * 0.7) < 0.96);
      m.body.scale.y = 1 + 0.05 * Math.sin(time * 1.7);
      lilShow(m, true);
      if (d < 19 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('hat');
      }
      return d < 90 && V.t < 120;
    }
  },
  broom: {
    own: 1,
    can: () => witchDay() && (WX.stS || 0) < 0.2,
    go(V) {
      const s = Math.random() < 0.5 ? -1 : 1,
        a = lilSpot(150, s * 120),
        b = lilSpot(62, -s * 150);
      V.L = [lilMake('broom', LILM.broom)];
      V.a = a;
      V.b = b;
      V.T = 24;
      return true;
    },
    tick(V) {
      const m = V.L[0],
        u = V.t / V.T,
        at = q => {
          const w = Math.sin(q * Math.PI);
          return [lerp(V.a[0], V.b[0], q) + 14 * Math.sin(q * 9), 26 - 15 * w + 2.5 * Math.sin(q * 14), lerp(V.a[1], V.b[1], q) + 14 * Math.cos(q * 8)];
        },
        p = at(u),
        n = at(u + 0.012);
      m.position.set(...p);
      const h = Math.atan2(-(n[0] - p[0]), -(n[2] - p[2]));
      if (V.h === undefined) V.h = h;
      const turn = wrapA(h - V.h);
      V.h = h;
      V.rl = (V.rl || 0) * 0.96 + clamp(turn * 26, -0.5, 0.5) * 0.04;
      m.rotation.set(clamp((n[1] - p[1]) * 0.08, -0.35, 0.35), h, V.rl * 1.4);
      m.head.rotation.y = clamp(wrapA(Math.atan2(-(B.x - p[0]), -(B.z - p[2])) - h), -2.9, 2.9);
      lilShow(m, true);
      if (u > 0.3 && !V.told) {
        V.told = 1;
        lilLook(p[0], p[2], 6);
        lilSay('broom');
        if (typeof seachWhisper === 'function') seachWhisper(0.03);
      }
      return u < 1;
    }
  },
  toads: {
    own: 1,
    can: witchDay,
    go(V) {
      const p = lilSpot(50, (Math.random() < 0.5 ? -1 : 1) * 8);
      V.x = p[0];
      V.z = p[1];
      V.P = [0, 1, 2, 3, 4].map(i => lilMake('pad' + i, () => LILM.pad(i)));
      V.O = [0, 1, 2, 3, 4].map(i => lilMake('toad' + i, () => LILM.toad(i)));
      V.L = [...V.P, ...V.O];
      V.G = V.O.map((_, i) => ({ x: i ? Math.cos(i * 1.57 + 0.4) * 3.3 : 0, z: i ? Math.sin(i * 1.57 + 0.4) * 3.0 : 0, h: Math.random() * TAU, j: 0, w: 0.15 + i * 0.22 }));
      return lilFree(...p);
    },
    tick(V, dt) {
      const d = Math.hypot(V.x - B.x, V.z - B.z);
      V.go = V.go || d < 8.5;
      if (V.go && V.g0 === undefined) V.g0 = V.t;
      V.G.forEach((g, i) => {
        const x = V.x + g.x + 0.3 * Math.sin(time * 0.3 + i),
          z = V.z + g.z + 0.3 * Math.cos(time * 0.27 + i * 2),
          y = seaYq(x, z),
          big = i ? 0.95 : 1.5,
          m = V.O[i],
          p = V.P[i],
          a = Math.atan2(-(B.x - x), -(B.z - z));
        p.position.set(x, y + 0.02, z);
        p.rotation.set(0.05 * Math.sin(time * 1.2 + i), g.h, 0.05 * Math.sin(time + i));
        p.scale.setScalar(i ? 1 : 1.45);
        // (round the crown they sit and look inwards, until you are more interesting)
        const want = d < 26 || !i ? a : Math.atan2(g.x, g.z);
        m.rotation.y += wrapA(want - m.rotation.y) * Math.min(1, dt * 3);
        const pf = 1 + 0.13 * Math.max(0, Math.sin(time * 1.9 + i * 1.3)) ** 3;
        if (V.go && V.t - V.g0 > g.w) g.j += dt / 0.75;
        const u = Math.min(1, g.j);
        m.position.set(x - Math.sin(a + Math.PI) * 2.4 * u, y + 0.1 + 1.5 * 4 * u * (1 - u) - 1.4 * u * u, z - Math.cos(a + Math.PI) * 2.4 * u);
        m.rotation.x = u ? 0.7 - 1.9 * u : 0;
        if (u) m.rotation.y = a + Math.PI;
        m.scale.set(big, big * pf, big);
        if (u > 0.92 && !g.s) {
          g.s = 1;
          splash(m.position.x, m.position.z, 0.22);
        }
        lilShow(m, u < 1);
        lilShow(p, true);
      });
      if (d < 60 && !V.go && SX.C && (V.fr = (V.fr || 0.5) - dt) < 0) {
        V.fr = 0.8 + Math.random() * 1.6;
        seachFrog(0.9 * smooth(70, 12, d));
      }
      if (d < 24 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('toads');
      }
      return d < 90 && V.t < 130;
    }
  }
});
