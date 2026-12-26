// =====================================================================
//  WHAT MOVES IN THE SLEEPING SEA
//    the breath   of the sea turns the hand of the clock on The Long Breath: the float goes up with the water, the hand goes to IN
//    the answer   at Stillwater Light the keeper's lamp hangs over the water; every so often something far down puts on a light of its own
//  And small lives (visitors like those in little-things.js: they ask nothing, give nothing and are never on the chart)
//    the bed      goes by, with a man in it; the bobble of his night-cap goes up when he snores
//    the sheep    a raft with a fence across the middle. They jump over it, one after the other. Nobody has told them they can stop
//    the heron    asleep on one leg, on a pillow
// =====================================================================
const SLP = { hand: null, fl: null, gl: null, inK: 0 };
// how far the sea has breathed in, 0 to 1: the same slow wave as in core/main-loop.js
const seaBreath = () => Math.pow(0.5 + 0.5 * Math.sin((time * TAU) / 80), 3);
SEA_TICKS.push(dt => {
  const w = ZLT.k,
    E = SLP.E || (SLP.E = ISL.find(q => q.o.name === 'The Long Breath')),
    S = SLP.S || (SLP.S = ISL.find(q => q.o.name === 'Stillwater Light')),
    de = E ? Math.hypot(E.o.x - camera.position.x, E.o.z - camera.position.z) : 1e9,
    c = w > 0.05 && de < 480 && E.lab && E.lab.root && E.lab.root.visible && E.lab.clock;
  if (c && !SLP.hand) {
    SLP.hand = prop(411, K => {
      // an arrow with a heart in its tail
      const l = c[4];
      K.block(0.5, l * 1.25, 0.9, 0, l * 0.32, 0, '#4a4460', 0, 0.1);
      K.tri([0.1, l * 0.78, -2.0], [0.1, l * 0.78, 2.0], [0.1, l * 1.08, 0], '#4a4460');
      K.tri([-0.3, l * 0.78, -2.0], [-0.3, l * 0.78, 2.0], [-0.3, l * 1.08, 0], '#4a4460');
      K.block(0.6, 1.9, 1.9, 0, -l * 0.33, 0, '#dc8698', 0, 0.3);
      K.block(0.9, 2.2, 2.2, 0, 0, 0, '#e6b85c', 0, 0.4);
    });
    SLP.fl = prop(412, (K, C) => {
      // a ball of cork and canvas, as high as a house, in rings; a rope up to the wheel
      K.turned([[-3.4, 1.4], [-2.2, 3.2], [-0.6, 4.0]], 11, 0, 0, 0, '#8fadc6');
      K.turned([[-0.6, 4.0], [0.8, 4.05]], 11, 0, 0, 0, '#f8efdf');
      K.turned([[0.8, 4.05], [2.4, 3.2], [3.5, 1.5], [3.9, 0.3]], 11, 0, 0, 0, '#dc8698');
      K.turned([[3.7, 0.7], [4.4, 0.7], [4.6, 0.3]], 7, 0, 0, 0, C.gold);
    });
    SLP.rp = prop(413, K => K.beam([[0, 0, 0], [0, 1, 0]], [0.16, 0.16], 4, '#cdb78e', [1, 0, 0]));
    scene.add(SLP.hand, SLP.fl, SLP.rp);
  }
  if (SLP.hand) {
    SLP.hand.visible = SLP.fl.visible = SLP.rp.visible = !!c;
    if (c) {
      const F = E.lab.float,
        k = seaBreath();
      SLP.inK += (k - SLP.inK) * Math.min(1, dt * 1.2);
      SLP.hand.rotation.order = 'YXZ';
      SLP.hand.position.set(E.o.x + c[0], c[1], E.o.z + c[2]);
      SLP.hand.rotation.set(Math.PI * (1 - SLP.inK), -c[3], 0);
      const y = seaYq(E.o.x + F[0], E.o.z + F[2]) * 0.4 + 0.9 + 6.5 * SLP.inK;
      SLP.fl.position.set(E.o.x + F[0], y, E.o.z + F[2]);
      SLP.fl.rotation.set(0.03 * Math.sin(time * 0.7), time * 0.03, 0.03 * Math.sin(time * 0.9));
      SLP.rp.position.set(E.o.x + F[0], y + 4.3, E.o.z + F[2]);
      SLP.rp.scale.y = Math.max(0.1, F[3] - y - 4.3);
      if (k > 0.55 && k < 0.7 && Math.hypot(E.o.x - B.x, E.o.z - B.z) < E.o.r + 130) lilSay('sea');
    }
  }
  // the answer from below: three slow blinks, further out each time
  const A = w > 0.05 && S && S.lab && S.lab.answer,
    ds = A ? Math.hypot(S.o.x - camera.position.x, S.o.z - camera.position.z) : 1e9,
    nt = smooth(0.25, 0.7, DARK),
    T = (time % 13) / 13,
    b = Math.floor(T * 5),
    o = ds < 520 && b > 0 && b < 4 ? Math.pow(Math.sin(((T * 5) % 1) * Math.PI), 1.5) * (0.12 + 0.75 * nt) * w : 0;
  if (o > 0.004 && !SLP.gl) {
    SLP.gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: SOFT_TEX, color: 0xffe6b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    SLP.gl.renderOrder = 3;
    scene.add(SLP.gl);
  }
  if (SLP.gl) {
    SLP.gl.visible = o > 0.004;
    if (SLP.gl.visible) {
      const l = Math.hypot(A[0], A[1]) || 1,
        q = 1 + (b * 9) / l,
        x = S.o.x + A[0] * q,
        z = S.o.z + A[1] * q;
      SLP.gl.position.set(x, seaYq(x, z) + 0.35, z);
      SLP.gl.scale.setScalar(15 + 5 * b);
      SLP.gl.material.opacity = o;
      if (nt > 0.6 && o > 0.6 && Math.hypot(x - B.x, z - B.z) < 120) lilSay('answer');
    }
  }
});

// ---------- the small lives ----------
Object.assign(LILM, {
  adrift() {
    const nw = bakedRig([['bed'], ['quilt', 'q'], ['sleeper', 'head', [0, 1.02, 1.2]], ['nightcap', 'cap', [0, 1.02, 1.2]]]);
    if (nw) return nw;
    const g = new THREE.Group(),
      b = prop(414, (K, C) => {
        // brass and wood; his head is at the back (+z)
        for (const x of [-1, 1]) for (const [z, h] of [[-1.75, 1.35], [1.75, 1.95]]) { K.beam([[x, -0.5, z], [x, h, z]], [0.09, 0.08], 6, C.gold, [1, 0, 0]); K.turned([[h, 0.08], [h + 0.12, 0.17], [h + 0.26, 0.05]], 6, x, 0, z, C.gold); }
        for (const [z, h] of [[-1.75, 1.2], [1.75, 1.75]]) { K.beam([[-1, h, z], [1, h, z]], [0.06, 0.06], 5, C.gold, [0, 1, 0]); for (let k = -2; k <= 2; k++) K.beam([[k * 0.33, 0.3, z], [k * 0.33, h, z]], [0.035, 0.035], 4, C.gold, [1, 0, 0]); }
        K.block(2.0, 0.3, 3.5, 0, 0.12, 0, C.woodM, 0, 0.05);
        K.block(1.95, 0.42, 3.4, 0, 0.45, 0, '#f8efdf', 0, 0.14);
        K.block(1.4, 0.3, 0.7, 0, 0.78, 1.25, '#ffffff', 0, 0.13);
        // on a small table that floats along: a candle, a glass of water, a book
        K.block(0.7, 0.12, 0.7, 1.65, 0.75, 1.2, C.woodL, 0, 0.03);
        K.beam([[1.65, 0.7, 1.2], [1.65, -0.5, 1.2]], [0.1, 0.16], 5, C.woodM, [1, 0, 0]);
        K.turned([[0.81, 0.11], [1.1, 0.09]], 6, 1.5, 0, 1.3, '#f8efdf');
        K.turned([[1.1, 0.03], [1.2, 0.055], [1.34, 0.01]], 5, 1.5, 0, 1.3, '#ffc24d');
        K.block(0.34, 0.08, 0.26, 1.82, 0.86, 1.05, '#b23c2b', 0.4, 0.02);
      }),
      q = prop(415, K => {
        // the quilt with him under it, in patches
        const c = ['#e59aa8', '#f6ecdc', '#9dbfb0', '#b9a5d1', '#efcf8a', '#8fadc6'], X = [-1.12, -0.95, -0.45, 0, 0.45, 0.95, 1.12], P = (a, b) => { const x = X[a], z = -1.65 + (b * 2.55) / 6, h = 0.5 * Math.exp(-x * x * 4.5) * (b < 1 ? 0.6 : 0.8 + 0.25 * Math.sin(b)); return [x, a === 0 || a === 6 ? 0.2 : 0.7 + h, z]; };
        for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) K.quad(P(a, b), P(a, b + 1), P(a + 1, b + 1), P(a + 1, b), c[(a * 2 + b * 3) % 6]);
      }),
      h = prop(416, (K, C) => {
        lilBody(K, [[-0.3, 0, 0.12, 0.12], [-0.2, 0.02, 0.26, 0.24], [0.06, 0.03, 0.3, 0.28], [0.26, 0, 0.2, 0.2]], 8, C.skin, C.skin);
        for (const s of [-1, 1]) K.quad([s * 0.06, 0.26, -0.02], [s * 0.18, 0.23, -0.02], [s * 0.18, 0.22, -0.06], [s * 0.06, 0.25, -0.06], '#2a2226');
        K.block(0.13, 0.14, 0.12, 0, 0.32, -0.1, C.skin, 0, 0.04);
        K.block(0.4, 0.12, 0.13, 0, 0.27, -0.21, '#e8e2d6', 0, 0.04);
        K.turned([[0, 0]], 6, 0, 0, 0, C.skin);
      }),
      cap = prop(417, K => {
        K.beam([[0, 0.02, 0.1], [0, 0.1, 0.42], [0.18, 0.12, 0.72], [0.42, 0.02, 0.86]], u => 0.29 * (1 - 0.8 * u), 7, '#c9485a', [0, 1, 0]);
        K.beam([[0, 0.02, 0.06], [0, 0.04, 0.17]], [0.32, 0.32], 7, '#f8efdf', [0, 1, 0]);
        K.block(0.17, 0.17, 0.17, 0.46, 0.0, 0.88, '#f8efdf', 0.4, 0.06);
      });
    h.position.set(0, 1.12, 1.2);
    cap.position.set(0, 1.12, 1.2);
    g.add(b, q, h, cap);
    Object.assign(g, { q, head: h, cap });
    return g;
  },
  sheep() {
    const nw = bakedRig([['meadow'], ...[0, 1, 2, 3].map(i => [i === 2 ? 'dark lamb' : 'lamb', 's' + i])]);
    if (nw) return Object.assign(nw, { sh: [nw.s0, nw.s1, nw.s2, nw.s3] });
    const g = new THREE.Group(),
      b = prop(418, (K, C) => {
        // a raft with grass on it, a fence across the middle
        for (let q = 0; q < 6; q++) K.beam([[-1.5 + q * 0.6, 0, -3.3 + 0.2 * (q % 2)], [-1.5 + q * 0.6, 0, 3.3 - 0.25 * (q % 3)]], [0.32, 0.32], 6, q % 2 ? C.wood : C.woodM, [0, 1, 0]);
        K.block(3.3, 0.22, 6.0, 0, 0.36, 0, '#93a976', 0, 0.08);
        for (const [x, z] of [[-1.3, -2.4], [1.2, -1.6], [-1.1, 1.9], [1.3, 2.5]]) K.turned([[0.4, 0.3], [0.62, 0.24], [0.72, 0.05]], 6, x, 0, z, '#b8c68d');
        for (const x of [-1.35, 0, 1.35]) K.block(0.15, 1.05, 0.13, x, 0.95, 0, C.woodL, 0, 0.03);
        for (const y of [0.8, 1.2]) K.block(3.0, 0.14, 0.1, 0, y, 0.02, C.woodL, 0, 0.03);
      });
    g.add(b);
    const m = [0, 1, 2, 3].map(i => {
      const w = i === 2 ? '#5a4f58' : '#f6efe2', f = i === 2 ? '#e6d2c0' : '#4a4048';
      return prop(419 + (i === 2 ? 1 : 0), K => {
        lilBody(K, [[-0.46, 0.55, 0.12, 0.12], [-0.36, 0.55, 0.28, 0.27], [0, 0.57, 0.36, 0.33], [0.34, 0.55, 0.3, 0.28], [0.48, 0.55, 0.12, 0.12]], 8, (r, k) => ((r + k) % 2 ? w : pShade(w, 0.93)), pShade(w, 0.86));
        for (const x of [-1, 1]) for (const z of [-0.24, 0.24]) K.block(0.09, 0.34, 0.09, x * 0.17, 0.17, z, f, 0, 0.02);
        K.beam([[0, 0.72, -0.4], [0, 0.78, -0.62], [0, 0.66, -0.82]], [0.15, 0.08], 6, f, [1, 0, 0]);
        K.block(0.26, 0.15, 0.2, 0, 0.92, -0.5, w, 0, 0.06);
        for (const x of [-1, 1]) K.quad([x * 0.1, 0.84, -0.52], [x * 0.3, 0.78, -0.5], [x * 0.3, 0.72, -0.5], [x * 0.1, 0.76, -0.52], f);
      });
    });
    g.add(...m);
    g.sh = m;
    return g;
  },
  heron() {
    const nw = bakedRig([['pillow'], ['heronbody'], ['heronhead', 'hd', [0, 1.86, -0.24]], ['heronleg', 'l0', [-0.09, 1.36, 0.04]], ['heronleg', 'l1', [0.09, 1.36, 0.04]]]);
    if (nw) return Object.assign(nw, { L: [nw.l0, nw.l1] });
    const g = new THREE.Group(),
      b = prop(422, K => {
        // the pillow, a tassel at each corner
        const n = 6, P = (a, b, s) => { const u = (a / n) * 2 - 1, v = (b / n) * 2 - 1, t = Math.pow(Math.max(0, (1 - Math.pow(Math.abs(u), 3)) * (1 - Math.pow(Math.abs(v), 3))), 0.45); return [u * 1.5 * (1 - 0.1 * (1 - v * v)), 0.12 + s * 0.46 * t - (s > 0 ? 0.16 * Math.exp(-(u * u + v * v) * 9) : 0), v * 1.15 * (1 - 0.1 * (1 - u * u))]; };
        for (const s of [1, -1]) for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) { const q = [P(a, c, s), P(a, c + 1, s), P(a + 1, c + 1, s), P(a + 1, c, s)]; if (s < 0) q.reverse(); K.quad(...q, s < 0 ? '#b9adc2' : a % 2 ? '#f0bfc8' : '#faf4ec'); }
        for (const x of [-1, 1]) for (const z of [-1, 1]) K.beam([[x * 1.45, 0.12, z * 1.1], [x * 1.75, -0.02, z * 1.35]], [0.05, 0.12], 5, '#e6b85c', [0, 1, 0]);
      }),
      h = prop(423, K => {
        // grey-white, its bill under its wing
        lilBody(K, [[-0.34, 1.7, 0.1, 0.12], [-0.2, 1.62, 0.22, 0.26], [0.06, 1.5, 0.25, 0.28], [0.34, 1.34, 0.15, 0.15], [0.62, 1.2, 0.05, 0.04]], 8, (r, k) => ((r + k) % 3 ? '#e9e6ee' : '#c3bfd2'), '#f8f5f0');
        for (const s of [-1, 1]) K.quad([s * 0.22, 1.74, -0.12], [s * 0.27, 1.5, -0.08], [s * 0.14, 1.26, 0.52], [s * 0.1, 1.42, 0.5], '#9c98b4');
      }),
      hd = prop(424, K => {
        K.beam([[0, -0.2, 0.06], [0, 0.12, -0.1], [0, 0.3, 0.02], [0, 0.28, 0.12]], u => 0.1 - 0.025 * u, 6, '#f3f0f2', [1, 0, 0]);
        lilBody(K, [[-0.12, 0.3, 0.05, 0.05], [-0.04, 0.32, 0.1, 0.1], [0.08, 0.31, 0.09, 0.09], [0.16, 0.28, 0.03, 0.03]], 6, '#f6f3f2', '#f6f3f2');
        K.beam([[0, 0.29, -0.1], [0, 0.24, -0.5]], [0.04, 0.008], 4, '#e0a04a', [1, 0, 0]);
        K.beam([[0, 0.38, 0.06], [0, 0.32, 0.4]], [0.03, 0.008], 4, '#3c3a4c', [1, 0, 0]);
        lilEye(K, 0.095, 0.34, -0.05, 0.02);
      }),
      L = [-1, 1].map(s => { const m = prop(425, K => { K.beam([[0, 0, 0], [0, -0.42, 0.05], [0, -0.92, 0]], [0.035, 0.025], 5, '#c98a5a', [1, 0, 0]); for (const a of [-0.5, 0, 0.5]) K.beam([[0, -0.92, 0], [Math.sin(a) * 0.2, -0.93, -Math.cos(a) * 0.2]], [0.022, 0.012], 3, '#c98a5a', [0, 1, 0]); }); m.position.set(s * 0.09, 1.36, 0.04); return m; });
    hd.position.set(0, 1.86, -0.24);
    g.add(b, h, hd, ...L);
    Object.assign(g, { hd, L });
    return g;
  }
});
const sleepCalm = () => seaIs('sleep') && (WX.stS || 0) < 0.25;
Object.assign(LILV, {
  adrift: {
    own: 1,
    can: sleepCalm,
    go: emberIn('adrift', LILM.adrift),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.4, 1.45),
        s = Math.sin((time * TAU) / 5.2),
        up = Math.max(0, s);
      m.rotation.set(0.03 * Math.sin(time * 0.8), V.h, 0.035 * Math.sin(time * 0.7));
      // in: the quilt rises, and the bobble with it. Out: it lies down again
      m.q.scale.y = 1 + 0.09 * up;
      m.cap.rotation.set(-0.55 * up * up, 0.12 * Math.sin(time * 1.1), 0);
      m.head.rotation.z = 0.12 * Math.sin(time * 0.31);
      lilShow(m, true);
      if (d < 24 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('adrift');
      }
      return d < 125 && V.t < 130;
    }
  },
  sheep: {
    own: 1,
    can: sleepCalm,
    go: emberIn('sheep', LILM.sheep),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.3, 1.45);
      m.rotation.set(0.03 * Math.sin(time * 0.9), V.h, 0.035 * Math.sin(time * 0.8));
      V.a = (V.a || 0) + dt;
      // round and round: over the fence on the left, back along the right (there is a gap there. They have never used it for anything else)
      m.sh.forEach((q, i) => {
        const t = (V.a / 13 + i / 4) % 1;
        let x = -0.75, z, y = 0, h = 0;
        if (t < 0.42) {
          z = lerp(2.3, -2.3, t / 0.42);
          const j = clamp((1.15 - Math.abs(z)) / 1.15, 0, 1);
          y = 1.25 * Math.sin((j * Math.PI) / 2);
          q.rotation.x = z > -1.15 && z < 1.15 ? 0.45 * (z / 1.15) : 0;
          y += j > 0 ? 0 : 0.06 * Math.abs(Math.sin(V.a * 9 + i));
        } else if (t < 0.5) {
          const k = (t - 0.42) / 0.08;
          x = -0.75 * Math.cos(k * Math.PI);
          z = -2.3 - 0.35 * Math.sin(k * Math.PI);
          h = -Math.PI * k;
        } else if (t < 0.92) {
          x = 0.75;
          z = lerp(-2.3, 2.3, (t - 0.5) / 0.42);
          const j = clamp((1.15 - Math.abs(z)) / 1.15, 0, 1);
          y = 1.25 * Math.sin((j * Math.PI) / 2);
          q.rotation.x = z > -1.15 && z < 1.15 ? -0.45 * (z / 1.15) : 0;
          h = -Math.PI;
        } else {
          const k = (t - 0.92) / 0.08;
          x = 0.75 * Math.cos(k * Math.PI);
          z = 2.3 + 0.35 * Math.sin(k * Math.PI);
          h = -Math.PI * (1 + k);
        }
        q.rotation.order = 'YXZ';
        q.rotation.y = h;
        q.position.set(x, 0.47 + y, z);
      });
      lilShow(m, true);
      if (d < 32) V.lk = (V.lk || 0) + dt;
      if ((V.lk || 0) > 3 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 6);
        lilSay('sheep');
      }
      return d < 125 && V.t < 130;
    }
  },
  heron: {
    own: 1,
    can: sleepCalm,
    go: emberIn('heron', LILM.heron),
    tick(V, dt) {
      const m = V.L[0],
        d = emberDrift(V, m, dt, 0.3, 1.7);
      m.rotation.set(0.04 * Math.sin(time * 1.0), V.h, 0.04 * Math.sin(time * 0.85));
      if (d < 26) V.lk = (V.lk || 0) + dt;
      const L = V.lk || 0,
        a = clamp(wrapA(Math.atan2(-(B.x - V.x), -(B.z - V.z)) - V.h), -1.6, 1.6),
        up = smooth(0.4, 1.0, L) * smooth(3.8, 3.2, L),
        sw = smooth(1.6, 2.4, L); // (the other leg)
      m.hd.rotation.set(0.2 * (1 - up), a * up + 2.75 * (1 - up), 0);
      m.hd.position.y = 1.78 + 0.14 * up + 0.012 * Math.sin(time * 1.4);
      m.L[0].rotation.x = -1.5 * sw;
      m.L[1].rotation.x = -1.5 * (1 - sw);
      m.L[0].scale.y = 1 - 0.45 * sw;
      m.L[1].scale.y = 0.55 + 0.45 * sw;
      lilShow(m, true);
      if (L > 2.2 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 4);
        lilSay('heron');
      }
      return d < 120 && V.t < 120;
    }
  }
});
