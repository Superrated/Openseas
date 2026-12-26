// =====================================================================
//  LITTLE THINGS: small lives going about their own business next to yours. They ask nothing, give nothing and are never on the chart.
//    the pilot     a gull that sits on the practice buoy; when you come close it flies on to the next one, as if to show the way
//    a passenger   a puffin (or whatever flies here) lands on your bow, looks round, and sails along for a while
//    ducks         a mother and six ducklings in a row, crossing in front of you. In a hurry when you are
//    a seal        a round head, two eyes, looks at you go by, and is gone
//    otters        two of them asleep on their backs, holding hands so that they don't drift apart
//    a turtle      older than the harbour, with a crab on its back that waves at you
//    paper boats   a whole fleet, set out from a beach by somebody small; after dusk each carries a light
//    kites         over every island where children live, on a breezy day
//    a cat         at the end of the jetty, waiting for the fishing boats, watching the gulls
//  One visitor at a time, never during a fight, a story or a lesson (the pilot belongs to the lesson). Every model is one or two meshes
//  from the prop kit; what is not there is not drawn. The captain turns his head to look.
// =====================================================================
const LIL = { cd: 22, cur: null, last: '', kind: {}, pilot: null, rider: null, riderCd: 75, kites: null, cat: null };
const lilSay = k => {
  if (!murmurOk()) return; // (kept for another time)
  const t = onceLine('lil.' + k, LINES.sec['little.' + k] || []);
  if (t) murmur(t);
};
// (no sound yet: no cry)
const lilCry = v => {
  if (typeof SX !== 'undefined' && SX.C) sxGull(v, 0);
};
// a round little body along z: rings of [z, y, half width, half height]
function lilBody(K, R, n, col, bel) {
  K.skin(
    R.map(r => [...Array(n)].map((_, i) => {
      const a = (i / n) * TAU;
      return [Math.sin(a) * r[2], r[1] + Math.cos(a) * r[3], r[0]];
    })),
    (i, k) => (Math.cos(((k + 0.5) / n) * TAU) < (typeof bel === 'object' ? bel.at : -0.3) ? bel.c || bel : typeof col === 'function' ? col(i, k) : col)
  );
}
const lilEye = (K, x, y, z, s, c) => {
  for (const q of [-1, 1]) {
    K.tri([q * x, y - s, z], [q * (x + 0.012), y, z - s * 0.9], [q * (x + 0.006), y + s, z], c || '#1d1c22');
    K.tri([q * x, y - s, z], [q * (x + 0.006), y + s, z], [q * (x + 0.008), y, z + s * 0.9], c || '#1d1c22');
  }
};
const LILM = {
  // a bird sitting: the body, and the head apart so it can look round. kind: gull, puffin, crow
  perch(kind) {
    const nw = bakedRig([[kind + ' sit'], [kind + ' head', 'head', [0, 0.36, -0.12]]]);
    if (nw) return nw;
    const P = { gull: ['#f3efe6', '#a9b6be', '#e0a13a', '#f3efe6'], puffin: ['#f6f1e6', '#2c2b33', '#e8743b', '#f6f1e6'], crow: ['#34323a', '#26252c', '#5a5560', '#34323a'] }[kind];
    const g = new THREE.Group(),
      b = prop(21, K => {
        lilBody(K, [[-0.17, 0.26, 0.03, 0.03], [-0.13, 0.25, 0.12, 0.13], [0.0, 0.21, 0.15, 0.15], [0.16, 0.18, 0.1, 0.09], [0.32, 0.18, 0.03, 0.02]], 7, P[1], { at: 0.1, c: P[0] });
        for (const s of [-1, 1]) {
          K.quad([s * 0.13, 0.3, -0.08], [s * 0.17, 0.2, -0.04], [s * 0.1, 0.17, 0.3], [s * 0.05, 0.25, 0.26], P[1]);
          K.beam([[s * 0.06, 0.1, 0.02], [s * 0.06, 0, 0.0], [s * 0.07, 0.0, -0.1]], [0.016, 0.016], 3, P[2], [1, 0, 0]);
        }
      }),
      h = prop(22, K => {
        lilBody(K, [[-0.1, 0.05, 0.03, 0.04], [-0.07, 0.06, 0.085, 0.09], [0.02, 0.05, 0.1, 0.105], [0.09, 0.02, 0.05, 0.07]], 7, kind === 'gull' ? P[3] : P[1], { at: 0.25, c: P[3] });
        if (kind === 'puffin') {
          for (const s of [-1, 1]) {
            K.tri([s * 0.035, 0.12, -0.09], [s * 0.012, 0.03, -0.24], [s * 0.035, 0.05, -0.1], '#e8743b');
            K.tri([s * 0.035, 0.05, -0.1], [s * 0.012, 0.03, -0.24], [s * 0.035, -0.02, -0.09], '#c0432f');
          }
        } else K.beam([[0, 0.05, -0.08], [0, 0.04, -0.2], [0, 0.015, -0.23]], u => [0.028, 0.02, 0.006][Math.round(u * 2)], 4, P[2]);
        lilEye(K, 0.088, 0.075, -0.045, 0.021);
      });
    h.position.set(0, 0.36, -0.12);
    g.add(b, h);
    g.head = h;
    return g;
  },
  duck(small) {
    return bakedMesh(small ? 'duckling' : 'duck') || prop(small ? 24 : 23, K => {
      const c = small ? '#f0cf5a' : '#8a6a45', w = small ? '#e2b93e' : '#6d5236', hd = small ? '#f4d869' : '#7a5c3a';
      lilBody(K, [[-0.3, 0.12, 0.05, 0.05], [-0.22, 0.12, 0.17, 0.15], [0.05, 0.12, 0.2, 0.17], [0.26, 0.17, 0.1, 0.09], [0.38, 0.26, 0.02, 0.02]], 7, c, small ? '#f7e6a0' : '#a98a62');
      for (const s of [-1, 1]) K.quad([s * 0.18, 0.24, -0.14], [s * 0.22, 0.12, -0.02], [s * 0.12, 0.17, 0.28], [s * 0.08, 0.27, 0.2], w);
      K.beam([[0, 0.18, -0.2], [0, 0.38, -0.27]], [0.075, 0.07], 6, hd, [0, 0, 1]);
      placed(K, { y: 0.44, z: -0.3, s: small ? 1.25 : 1 }, () => {
        lilBody(K, [[-0.1, 0, 0.05, 0.05], [-0.05, 0.02, 0.09, 0.09], [0.05, 0.02, 0.085, 0.085], [0.1, 0, 0.03, 0.03]], 6, hd, hd);
        K.quad([-0.045, 0.0, -0.09], [0.045, 0.0, -0.09], [0.05, -0.015, -0.21], [-0.05, -0.015, -0.21], '#e09a3a');
        lilEye(K, 0.083, 0.045, -0.04, 0.018);
      });
    });
  },
  seal() {
    return bakedMesh('seal up') || prop(25, K => {
      const c = '#7d8790', b = '#a9b0b0';
      K.turned([[-0.9, 0.42], [-0.35, 0.4], [0.05, 0.31], [0.3, 0.27]], 9, 0, 0, 0.08, c);
      placed(K, { y: 0.42, z: -0.03 }, () => {
        lilBody(K, [[-0.42, -0.05, 0.07, 0.07], [-0.36, -0.04, 0.16, 0.13], [-0.18, 0.03, 0.25, 0.23], [0.06, 0.04, 0.27, 0.26], [0.26, -0.03, 0.18, 0.2]], 9, (i, k) => ((i + k) % 4 ? c : '#69737c'), { at: -0.35, c: b });
        K.tri([-0.05, 0.01, -0.425], [0.05, 0.01, -0.425], [0, -0.05, -0.44], '#22212a');
        lilEye(K, 0.19, 0.08, -0.245, 0.055);
        for (const s of [-1, 1]) for (const y of [-0.07, -0.1]) K.quad([s * 0.1, y, -0.4], [s * 0.1, y + 0.008, -0.4], [s * 0.34, y + 0.03, -0.42], [s * 0.34, y + 0.022, -0.42], '#e9e4d8');
      });
    });
  },
  // two otters on their backs, side by side, holding hands
  otters() {
    return bakedMesh('otters') || prop(26, K => {
      for (const s of [-1, 1])
        placed(K, { x: s * 0.36, ry: s * 0.09 }, () => {
          const c = s < 0 ? '#7a5638' : '#8b6644', f = '#d9bf98';
          lilBody(K, [[-0.5, 0.06, 0.12, 0.1], [-0.25, 0.05, 0.21, 0.16], [0.15, 0.03, 0.2, 0.15], [0.5, 0.02, 0.09, 0.07], [0.95, -0.02, 0.04, 0.03]], 8, '#a98058', { at: 0.15, c });
          placed(K, { y: 0.14, z: -0.62 }, () => {
            lilBody(K, [[-0.17, 0, 0.08, 0.08], [-0.08, 0.02, 0.16, 0.14], [0.08, 0.02, 0.15, 0.13], [0.16, 0, 0.07, 0.07]], 8, f, { at: 0.1, c });
            K.block(0.05, 0.035, 0.04, 0, 0.135, 0.0, '#2a2226', 0, 0.01);
            // (eyes shut: two little lines)
            for (const e of [-1, 1]) K.quad([e * 0.05, 0.155, -0.05], [e * 0.1, 0.145, -0.055], [e * 0.1, 0.142, -0.075], [e * 0.05, 0.152, -0.07], '#2a2226');
            for (const e of [-1, 1]) K.block(0.05, 0.05, 0.03, e * 0.15, 0.05, -0.08, c, 0, 0.01);
          });
          K.beam([[-s * 0.15, 0.13, -0.3], [-s * 0.27, 0.22, -0.26], [-s * 0.35, 0.2, -0.22]], [0.055, 0.045], 5, c, [0, 0, 1]);
          K.beam([[s * 0.15, 0.13, -0.28], [s * 0.05, 0.23, -0.12]], [0.055, 0.045], 5, c, [0, 0, 1]);
          for (const e of [-1, 1]) K.beam([[e * 0.08, 0.06, 0.42], [e * 0.12, 0.17, 0.6]], [0.06, 0.05], 5, c, [1, 0, 0]);
          if (s > 0) K.turned([[0, 0.09], [0.04, 0.08], [0.07, 0.02]], 6, 0, 0.19, -0.1, '#e8d8c4');
        });
    });
  },
  // the turtle's shell with the crab on it; the flippers are a second mesh that rows
  turtle() {
    const nw = bakedRig([['turtle'], ['flipper', 'fl0', [-0.75, 0, -0.62]], ['flipper', 'fl1', [0.75, 0, -0.62]], ['crab', 'crab', [0.05, 0.44, 0.1]], ['claw', 'claw', [0.12, 0.1, -0.08], 'crab']]);
    if (nw) {
      nw.fl0.scale.x = -1;
      nw.crab.rotation.y = 0.5;
      nw.crab.claw = nw.claw;
      nw.fl = [nw.fl0, nw.fl1];
      return nw;
    }
    const g = new THREE.Group(),
      b = prop(27, K => {
        K.turned([[-0.12, 0.86], [0.04, 1.0], [0.2, 0.86], [0.36, 0.55], [0.44, 0.16]], 8, 0, 0, 0, '#6d7a44');
        for (let k = 0; k < 8; k++) placed(K, { ry: (k * TAU) / 8 + 0.39 }, () => K.quad([-0.16, 0.23, 0.82], [0.16, 0.23, 0.82], [0.1, 0.37, 0.55], [-0.1, 0.37, 0.55], k % 2 ? '#8f9a5a' : '#54623a'));
        for (let i = 0; i < K.D.p.length; i += 3) K.D.p[i + 2] *= 1.18;
        K.beam([[0, 0.06, -1.0], [0, 0.12, -1.35]], [0.17, 0.15], 6, '#a2a873', [0, 1, 0]);
        placed(K, { y: 0.17, z: -1.48 }, () => {
          lilBody(K, [[-0.24, -0.04, 0.06, 0.06], [-0.14, 0, 0.16, 0.14], [0.08, 0.02, 0.19, 0.17], [0.22, 0, 0.12, 0.12]], 7, '#98a068', '#cfcb9c');
          lilEye(K, 0.165, 0.05, -0.06, 0.035);
        });
        K.tri([-0.08, 0.0, 1.12], [0.08, 0.0, 1.12], [0, -0.02, 1.4], '#8a915c');
      }),
      f = [-1, 1].map(s => {
        const m = prop(28, K => {
          K.quad([0, 0.02, -0.22], [s * 0.6, 0.05, -0.3], [s * 1.0, 0.0, 0.05], [0, 0.0, 0.2], '#98a068');
          K.quad([0, -0.05, -0.22], [s * 0.6, 0.0, -0.3], [s * 1.0, -0.02, 0.05], [0, -0.05, 0.2], '#7d8653');
        });
        m.position.set(s * 0.75, 0, -0.62);
        return m;
      });
    const c = LILM.crab();
    c.position.set(0.05, 0.44, 0.1);
    c.rotation.y = 0.5;
    g.add(b, ...f, c);
    g.fl = f;
    g.crab = c;
    return g;
  },
  crab() {
    const nw = bakedRig([['crab'], ['claw', 'claw', [0.12, 0.1, -0.08]]]);
    if (nw) return nw;
    const g = new THREE.Group(),
      b = prop(29, K => {
        K.turned([[0.03, 0.12], [0.09, 0.17], [0.15, 0.12], [0.17, 0.03]], 7, 0, 0, 0, '#d3522f');
        for (const s of [-1, 1]) {
          for (let k = 0; k < 3; k++) K.beam([[s * 0.13, 0.08, -0.06 + k * 0.07], [s * 0.22, 0.1, -0.08 + k * 0.09], [s * 0.27, 0.0, -0.09 + k * 0.1]], [0.015, 0.01], 3, '#b5421f', [0, 0, 1]);
          K.beam([[s * 0.05, 0.14, -0.12], [s * 0.06, 0.23, -0.14]], [0.012, 0.012], 3, '#d3522f', [0, 0, 1]);
          K.block(0.045, 0.045, 0.045, s * 0.06, 0.245, -0.14, '#1d1c22', 0, 0.01);
        }
        K.beam([[-0.12, 0.09, -0.1], [-0.2, 0.1, -0.2]], [0.022, 0.03], 4, '#d3522f', [0, 1, 0]);
        K.block(0.1, 0.06, 0.12, -0.21, 0.1, -0.25, '#e2683f', 0.3, 0.02);
      }),
      claw = prop(30, K => {
        K.beam([[0, 0, 0], [0.09, 0.1, -0.03]], [0.022, 0.028], 4, '#d3522f', [0, 0, 1]);
        K.block(0.09, 0.11, 0.055, 0.08, 0.17, -0.03, '#e2683f', 0, 0.02);
        K.block(0.045, 0.08, 0.05, 0.15, 0.19, -0.03, '#e2683f', 0, 0.015);
      });
    claw.position.set(0.12, 0.1, -0.08);
    g.add(b, claw);
    g.claw = claw;
    return g;
  },
  paper(k) {
    return bakedShip('paper boat', [['#f4efe2', '#e9d9b4', '#f2c6b0', '#cfe0e6'][k % 4]]) || prop(31 + k, K => {
      const c = ['#f4efe2', '#e9d9b4', '#f2c6b0', '#cfe0e6'][k % 4], d = pShade(c, 0.86);
      for (const s of [-1, 1]) {
        K.quad([0, 0, -0.34], [s * 0.2, 0.2, -0.16], [s * 0.2, 0.2, 0.16], [0, 0, 0.34], s < 0 ? c : d);
        K.tri([0, 0, -0.34], [s * 0.2, 0.2, -0.16], [0, 0.28, -0.5], s < 0 ? d : c);
        K.tri([0, 0, 0.34], [s * 0.2, 0.2, 0.16], [0, 0.28, 0.5], s < 0 ? d : c);
        K.tri([s * 0.03, 0.1, -0.2], [s * 0.03, 0.1, 0.2], [0, 0.52, 0], s < 0 ? c : d);
      }
    });
  },
  cat() {
    const nw = bakedRig([['cat body'], ['cat head', 'head', [0, 0.53, -0.04]], ['cat tail', 'tail']]);
    if (nw) return nw;
    const g = new THREE.Group(),
      c = '#d98a3f',
      b = prop(36, K => {
        K.turned([[0, 0.19], [0.12, 0.21], [0.3, 0.15], [0.44, 0.11]], 8, 0, 0, 0.04, c);
        K.turned([[0.06, 0.1], [0.3, 0.09], [0.42, 0.05]], 6, 0, 0, -0.07, '#f4e6cf');
        for (const s of [-1, 1]) K.beam([[s * 0.07, 0.26, -0.09], [s * 0.07, 0.02, -0.15]], [0.045, 0.04], 5, c, [0, 0, 1]);
      }),
      h = prop(37, K => {
        lilBody(K, [[-0.13, -0.02, 0.05, 0.05], [-0.09, 0, 0.12, 0.1], [0.04, 0.02, 0.14, 0.125], [0.12, 0.01, 0.07, 0.07]], 8, (i, k) => (k % 3 ? c : '#b96d2a'), { at: -0.3, c: '#f4e6cf' });
        for (const s of [-1, 1]) K.beam([[s * 0.085, 0.09, 0.0], [s * 0.1, 0.21, 0.0]], u => 0.05 * (1 - u) + 0.004, 4, c, [0, 0, 1]);
        lilEye(K, 0.1, 0.025, -0.075, 0.026, '#3f6b3a');
      }),
      t = prop(38, K => K.beam([[0, 0.03, 0.18], [0.12, 0.02, 0.32], [0.2, 0.03, 0.46], [0.16, 0.12, 0.56]], [0.045, 0.04, 0.035, 0.025], 5, c, [0, 1, 0]));
    h.position.set(0, 0.53, -0.04);
    g.add(b, h, t);
    g.head = h;
    g.tail = t;
    return g;
  }
};
const lilShow = (m, on) => {
  if (m.visible !== on) m.visible = on;
};
function lilMake(k, f) {
  if (LIL.kind[k]) return LIL.kind[k];
  const m = (LIL.kind[k] = f());
  m.rotation.order = 'YXZ';
  m.visible = false;
  scene.add(m);
  return m;
}
const lilFree = (x, z) => groundH(x, z) < -2.2;
// ahead of her and to one side
function lilSpot(ah, sd) {
  const f = [-Math.sin(B.h), -Math.cos(B.h)],
    r = [Math.cos(B.h), -Math.sin(B.h)];
  return [B.x + f[0] * ah + r[0] * sd, B.z + f[1] * ah + r[1] * sd];
}
// the captain looks at it (play/hero-life.js turns his head)
const lilLook = (x, z, s) => {
  if (typeof HB === 'undefined') return;
  HB.look = { x, z };
  HB.lookT = s || 3;
};
const lilNear = () => (LOOK.near || [])[0];
const seaIs = (...k) => k.includes(typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king');
// ---------- the visitors on the water ----------
// can: may it come now. go: put it in the world. tick(V, dt): returns false when it is over
const LILV = {
  ducks: {
    can: () => {
      const q = lilNear();
      return DARK < 0.5 && q && q.d < q.e.o.r + 210 && !seaIs('ember', 'frost');
    },
    go(V) {
      V.L = [0, 1, 2, 3, 4, 5, 6].map(i => {
        const m = lilMake('duck' + i, () => LILM.duck(i > 0));
        m.scale.setScalar(i ? 0.8 + 0.07 * (i % 3) : 1.5);
        return m;
      });
      const s = Math.random() < 0.5 ? -1 : 1,
        p = lilSpot(34, s * 11);
      V.x = p[0];
      V.z = p[1];
      V.h = B.h + s * 1.35; // (across her bow)
      V.tr = [];
      V.d = 0;
      return lilFree(...p) && lilFree(...lilSpot(34, -s * 20));
    },
    tick(V, dt) {
      const d = Math.hypot(V.x - B.x, V.z - B.z),
        hurry = smooth(20, 9, d) * (B.speed > 1 ? 1 : 0),
        v = 1.1 + 3.4 * hurry;
      if (hurry > 0.4 && !V.told) {
        V.told = 1;
        lilSay('ducks'); // (what they say about it: audio/small-voices.js)
      }
      // (she steers round you, and round the land)
      const away = Math.atan2(-(V.x - B.x), -(V.z - B.z));
      V.h += wrapA(away - V.h) * dt * 1.3 * hurry + 0.25 * Math.sin(time * 0.5) * dt;
      if (!lilFree(V.x - Math.sin(V.h) * 8, V.z - Math.cos(V.h) * 8)) V.h += dt * 1.5;
      V.x -= Math.sin(V.h) * v * dt;
      V.z -= Math.cos(V.h) * v * dt;
      V.d += v * dt;
      if (!V.tr.length || V.d - V.tr[0][3] > 0.25) {
        V.tr.unshift([V.x, V.z, V.h, V.d]);
        if (V.tr.length > 60) V.tr.pop();
      }
      V.L.forEach((m, i) => {
        // each follows in the track of the one before; the last one is always a little behind, and has to run
        const back = i ? 1.35 + i * 0.95 + (i === 6 ? 1.5 + 1.2 * Math.sin(time * 0.9) : 0) : 0;
        let q = V.tr[V.tr.length - 1];
        for (const t of V.tr) if (V.d - t[3] >= back) {
          q = t;
          break;
        }
        const x = i ? q[0] + 0.25 * Math.sin(time * 1.3 + i * 2) : V.x,
          z = i ? q[1] + 0.25 * Math.cos(time * 1.1 + i * 3) : V.z;
        m._x = m._x === undefined || V.t < 0.1 ? x : m._x + (x - m._x) * Math.min(1, dt * 5);
        m._z = m._z === undefined || V.t < 0.1 ? z : m._z + (z - m._z) * Math.min(1, dt * 5);
        m.position.set(m._x, seaYq(m._x, m._z) + 0.02 + 0.05 * hurry * Math.abs(Math.sin(time * 14 + i)), m._z);
        m.rotation.set(0.05 * Math.sin(time * 3 + i), i ? q[2] : V.h, (0.08 + 0.2 * hurry) * Math.sin(time * (5 + 9 * hurry) + i * 1.7));
        lilShow(m, i === 0 || V.d > back);
      });
      if (d < 26 && V.t % 6 < dt) lilLook(V.x, V.z);
      return d < 90 && V.t < 90;
    }
  },
  seal: {
    can: () => seaIs('king', 'frost', 'drown', 'murk') && DARK < 0.8,
    go(V) {
      V.L = [lilMake('seal', LILM.seal)];
      V.n = 0;
      return this.up(V);
    },
    up(V) {
      const s = V.n ? -V.s : Math.random() < 0.5 ? -1 : 1,
        p = lilSpot(20 + B.speed * 1.6, s * (6 + 3 * Math.random()));
      Object.assign(V, { s, x: p[0], z: p[1], u: 0 });
      return lilFree(...p);
    },
    tick(V, dt) {
      const m = V.L[0],
        d = Math.hypot(V.x - B.x, V.z - B.z);
      V.u += dt;
      const up = smooth(0, 0.9, V.u) * (1 - smooth(7.2, 8, V.u));
      if (V.u < 0.7 && V.u + dt >= 0.7) splash(V.x, V.z, 0.3);
      if (V.u < 7.7 && V.u + dt >= 7.7) splash(V.x, V.z, 0.35);
      const h = Math.atan2(-(B.x - V.x), -(B.z - V.z));
      m.position.set(V.x, seaYq(V.x, V.z) - 1.05 + 1.0 * up + 0.05 * Math.sin(time * 1.7), V.z);
      m.rotation.set(0.1 * Math.sin(time * 0.9), h, 0.22 * Math.sin(Math.max(0, V.u - 3) * 1.6) * smooth(3, 4, V.u)); // (it tilts its head at you)
      lilShow(m, up > 0.01);
      if (up > 0.9 && d < 24 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 4);
        lilSay('seal');
      }
      if (V.u > 12) {
        // once more, on the other side, just when you thought it had gone
        if (++V.n > 1 || !this.up(V)) return false;
      }
      return true;
    }
  },
  otters: {
    can: () => seaIs('king', 'sleep', 'witch') && WX.wsS < 1 && DARK < 0.7,
    go(V) {
      V.L = [lilMake('otters', LILM.otters)];
      const p = lilSpot(46, (Math.random() < 0.5 ? -1 : 1) * 6);
      V.x = p[0];
      V.z = p[1];
      V.h = Math.random() * TAU;
      return lilFree(...p);
    },
    tick(V, dt) {
      const m = V.L[0],
        d = Math.hypot(V.x - B.x, V.z - B.z);
      V.h += dt * 0.12;
      if (d < 7) {
        V.x += ((V.x - B.x) / d) * dt * 2.5;
        V.z += ((V.z - B.z) / d) * dt * 2.5;
      }
      m.position.set(V.x, seaYq(V.x, V.z) + 0.02, V.z);
      m.rotation.set(0.07 * Math.sin(time * 1.1), V.h, 0.06 * Math.sin(time * 0.8));
      m.scale.setScalar(1.35);
      lilShow(m, true);
      if (d < 17 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('otters');
      }
      return d < 85 && V.t < 120;
    }
  },
  turtle: {
    can: () => !seaIs('frost', 'ember') && DARK < 0.75,
    go(V) {
      V.L = [lilMake('turtle', LILM.turtle)];
      const s = Math.random() < 0.5 ? -1 : 1,
        p = lilSpot(40, s * 7);
      V.x = p[0];
      V.z = p[1];
      V.h = B.h + s * 0.1;
      return lilFree(...p) && lilFree(...lilSpot(80, s * 7));
    },
    tick(V, dt) {
      const m = V.L[0],
        d = Math.hypot(V.x - B.x, V.z - B.z),
        end = smooth(40, 44, V.t),
        v = Math.min(3.2, Math.max(0.9, B.speed * 0.6)) * (1 - 0.4 * end);
      if (!lilFree(V.x - Math.sin(V.h) * 12, V.z - Math.cos(V.h) * 12)) V.h += dt * 0.8;
      V.x -= Math.sin(V.h) * v * dt;
      V.z -= Math.cos(V.h) * v * dt;
      m.position.set(V.x, seaYq(V.x, V.z) - 0.08 - 2.4 * end + 0.05 * Math.sin(time * 1.4), V.z);
      m.rotation.set(0.05 * Math.sin(time * 1.4) - 0.25 * end, V.h, 0.05 * Math.sin(time * 0.9));
      m.scale.setScalar(1.15);
      m.fl.forEach((f, i) => f.rotation.set(0, (i ? -1 : 1) * (0.35 * Math.sin(time * 2.2) - 0.15), (i ? 1 : -1) * 0.35 * Math.sin(time * 2.2 + 1)));
      m.crab.claw.rotation.z = d < 20 ? 0.5 * Math.sin(time * 9) : 0.1;
      rigShow(m.crab, end < 0.3); // (it lets go before the dive)
      lilShow(m, end < 1);
      if (d < 16 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 5);
        lilSay('turtle');
      }
      return d < 85 && end < 1;
    }
  },
  paper: {
    can: () => {
      const q = lilNear();
      return q && q.d < q.e.o.r + 260 && wnLives(q.e) && !seaIs('ember', 'frost') && (WX.loc.rain || 0) < 0.1;
    },
    go(V) {
      V.L = [];
      V.G = [];
      for (let i = 0; i < 9; i++) {
        const m = lilMake('paper' + i, () => LILM.paper(i));
        if (!m.gl) {
          m.gl = gdGlow(0xffb45e, 1.5);
          m.gl.position.y = 0.3;
          m.add(m.gl);
        }
        V.L.push(m);
        V.G.push([(i % 3) * 2.2 - 2.2 + Math.random() * 1.6, Math.floor(i / 3) * 2.4 + Math.random() * 1.6, Math.random() * TAU]);
      }
      const p = lilSpot(42, (Math.random() < 0.5 ? -1 : 1) * 5);
      V.x = p[0];
      V.z = p[1];
      return lilFree(...p);
    },
    tick(V, dt) {
      const d = Math.hypot(V.x - B.x, V.z - B.z);
      V.x += (WX.loc.wx || 0) * 0.5 * dt;
      V.z += (WX.loc.wz || 0) * 0.5 * dt;
      V.L.forEach((m, i) => {
        const g = V.G[i];
        let x = V.x + g[0] + 0.4 * Math.sin(time * 0.4 + g[2]),
          z = V.z + g[1] + 0.4 * Math.cos(time * 0.35 + g[2]);
        // the bow wave pushes them aside; none of them ever sinks
        const q = Math.hypot(x - B.x, z - B.z);
        if (q < 4) {
          g[0] += ((x - B.x) / (q || 1)) * (4 - q) * Math.min(1, dt * 4);
          g[1] += ((z - B.z) / (q || 1)) * (4 - q) * Math.min(1, dt * 4);
        }
        m.position.set(x, seaYq(x, z) + 0.02, z);
        m.rotation.set(0.12 * Math.sin(time * 2 + g[2]), g[2] + 0.4 * Math.sin(time * 0.3 + g[2]), 0.14 * Math.sin(time * 1.7 + g[2] * 2));
        m.scale.setScalar(1.25);
        m.gl.visible = DARK > 0.35;
        if (m.gl.visible) m.gl.material.opacity = 0.75 * smooth(0.35, 0.7, DARK) * (0.9 + 0.1 * Math.sin(time * 7 + g[2]));
        lilShow(m, true);
      });
      if (d < 20 && !V.told) {
        V.told = 1;
        lilLook(V.x, V.z, 4);
        lilSay('paper');
      }
      return d < 95 && V.t < 120;
    }
  }
};
function lilEnd() {
  if (LIL.cur) LIL.cur.L.forEach(m => lilShow(m, false));
  LIL.cur = null;
}
function lilStart(k) {
  const V = { k, t: 0, L: [] };
  LIL.cur = V;
  if (!LILV[k].go(V)) {
    lilEnd();
    return false;
  }
  LIL.last = k;
  return true;
}
// ---------- birds that land ----------
// one bird in two shapes: flying (with wings that beat) and sitting. o: where it is; to: where it wants to be
function lilBird(kind) {
  const fly = propBird(kind === 'puffin' ? { col: '#f6f1e6', back: '#2c2b33', tip: '#2c2b33', s: 0.85 } : kind === 'crow' ? { col: '#34323a', s: 0.95 } : { s: 1.05 }),
    sit = LILM.perch(kind);
  fly.rotation.order = sit.rotation.order = 'YXZ';
  fly.visible = sit.visible = false;
  sit.scale.setScalar(kind === 'puffin' ? 1.55 : 1.5);
  scene.add(fly, sit);
  return { fly, sit, p: new THREE.Vector3(), v: 9, h: 0, on: false, lk: 0, lt: 0 };
}
const _lt = new THREE.Vector3();
// towards the point t; true when it has landed there
function birdTo(b, t, dt, spd) {
  _lt.copy(t).sub(b.p);
  const d = _lt.length(),
    near = smooth(9, 1, d),
    v = Math.min(spd * (1 - 0.55 * near) + (B.speed || 0) * near, d / Math.max(dt, 1e-3));
  if (d > 0.01) b.p.addScaledVector(_lt, (v * dt) / d);
  b.p.y += Math.sin(Math.min(1, d / 30) * Math.PI) * dt * 1.2;
  if (d > 0.4) b.h += wrapA(Math.atan2(-_lt.x, -_lt.z) - b.h) * Math.min(1, dt * 4);
  b.fly.position.copy(b.p);
  b.fly.rotation.set(0.35 * near, b.h, 0.25 * Math.sin(time * 0.9) * (1 - near));
  birdFlap(b.fly, Math.sin(time * (13 + 6 * near)) * (0.55 + 0.35 * near) + 0.1);
  lilShow(b.fly, true);
  lilShow(b.sit, false);
  return d < 0.25;
}
function birdSit(b, dt) {
  lilShow(b.fly, false);
  lilShow(b.sit, true);
  // (a bird does not turn its head, it has turned it)
  if ((b.lt -= dt) < 0) {
    b.lt = 0.5 + Math.random() * 2.4;
    b.lk = (Math.random() - 0.5) * 2.6;
  }
  b.sit.head.rotation.y += (b.lk - b.sit.head.rotation.y) * Math.min(1, dt * 16);
  b.sit.head.rotation.z = 0.25 * Math.sin(b.lk * 3);
}
const birdGone = b => {
  lilShow(b.fly, false);
  lilShow(b.sit, false);
  b.on = false;
};
const _t = new THREE.Vector3();
// the pilot: from buoy to buoy, one ahead of you, and at the end home, over the harbour
function pilotTick(dt) {
  const on = false; // (the pilot gull is off duty: the lesson has the sea to itself)
  let P = LIL.pilot;
  if (!on && !P) return;
  if (on && !P) {
    P = LIL.pilot = lilBird('gull');
    P.i = 0;
    P.sat = true;
    P.on = true;
  }
  if (!P.on) return;
  const last = CRS.b.length - 1;
  if (on) {
    const c = CRS.b[Math.min(P.i, last)],
      d = Math.hypot(c.x - B.x, c.z - B.z);
    if (P.i < CRS.i) {
      P.i = CRS.i;
      P.sat = false;
    }
    // (she is off before you are there, calls, and circles until you have rounded it)
    const lift = P.sat && P.i === CRS.i && d < 24;
    if (lift) {
      P.sat = false;
      P.up = 1;
      lilCry(0.09);
      lilSay('pilot');
    }
    const y = seaYq(c.x, c.z);
    if (P.up && P.i === CRS.i) {
      const a = time * 0.9;
      birdTo(P, _t.set(c.x + Math.cos(a) * 9, y + 8, c.z + Math.sin(a) * 9), dt, 11);
      return;
    }
    P.up = 0;
    const top = c.m ? c.m.userData.top : 3.0;
    _t.set(c.x, y + top + 0.02, c.z);
    if (!P.sat) {
      if (birdTo(P, _t, dt, 17)) P.sat = true;
      return;
    }
    P.p.copy(_t);
    if (c.m) _t.set(0, top, 0).applyQuaternion(c.m.quaternion).add(c.m.position);
    P.p.copy(_t);
    P.sit.position.copy(P.p);
    P.sit.rotation.set(0, P.h, 0);
    P.h += wrapA(Math.atan2(-(B.x - c.x), -(B.z - c.z)) - P.h) * Math.min(1, dt); // (she keeps an eye on you)
    birdSit(P, dt);
  } else {
    // the course is done: up, a last turn, and home
    P.end = (P.end || 0) + dt;
    birdTo(P, _t.set(P.p.x - Math.sin(P.h) * 20, 26, P.p.z - Math.cos(P.h) * 20), dt, 12);
    if (P.end > 12) birdGone(P);
  }
}
// the passenger, on the stem head
const RIDE_AT = [0, 1.5, -2.62];
function riderTick(dt) {
  const quiet = !DOCK.on && !HBR.e && (WX.stS || 0) < 0.35 && !dirBusy() && DARK < 0.7 && !(typeof GD !== 'undefined' && GD.on) && !(typeof END !== 'undefined' && END.ph);
  let R = LIL.rider;
  if (!R || !R.on) {
    if (firstSail() || !quiet || B.anchor || B.speed < 2) return;
    if ((LIL.riderCd -= dt) > 0) return;
    LIL.riderCd = 170 + Math.random() * 160;
    const kind = seaIs('king', 'frost', 'witch') ? 'puffin' : seaIs('murk', 'ember') ? 'crow' : 'gull';
    if (!R || R.kind !== kind) {
      R = LIL.rider = lilBird(kind);
      R.kind = kind;
    }
    const p = lilSpot(-30, 34);
    R.p.set(p[0], 16, p[1]);
    Object.assign(R, { on: true, st: 'in', t: 0, stay: 45 + Math.random() * 45, side: B.side });
    return;
  }
  R.t += dt;
  boat.updateWorldMatrix(true, false);
  _t.set(...RIDE_AT).applyMatrix4(boat.matrixWorld);
  if (R.st === 'in') {
    if (birdTo(R, _t, dt, 13)) {
      R.st = 'sit';
      R.t = 0;
      R.hop = 0.3;
      lilLook(_t.x, _t.z, 4);
      lilSay('rider');
    } else if (R.t > 30 || !quiet) R.st = 'out', (R.t = 0);
  } else if (R.st === 'sit') {
    if (B.side !== R.side) {
      // a tack: wings out, a hop, and it faces the new wind
      R.side = B.side;
      R.hop = 0.8;
    }
    R.hop = Math.max(0, R.hop - dt);
    birdSit(R, dt);
    const j = Math.abs(Math.sin(R.hop * 12)) * 0.12 * (R.hop > 0 ? 1 : 0);
    R.sit.position.copy(_t);
    R.sit.position.y += j;
    R.sit.rotation.set(-0.6 * (B.pitch || 0), B.h + 0.5 * R.side, -0.5 * (B.heel || 0));
    R.p.copy(R.sit.position);
    R.h = B.h;
    if (R.t > R.stay || !quiet || Math.abs(B.heel) > 0.62) {
      R.st = 'out';
      R.t = 0;
      if (R.kind === 'gull') lilCry(0.06);
    }
  } else {
    birdTo(R, _t.set(R.p.x - Math.sin(R.h + 0.4) * 30, 30, R.p.z - Math.cos(R.h + 0.4) * 30), dt, 12);
    if (R.t > 9) birdGone(R);
  }
}
// ---------- kites ----------
// four of them in one mesh: a diamond in two colours, a tail of bows, and the string down to somebody small on the green
const KTE = { n: 4, e: null, k: 0, L: [] };
{
  const g = new THREE.BufferGeometry(),
    V = 12 + 5 * 6 + 6;
  KTE.V = V;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(KTE.n * V * 3), 3));
  const c = [];
  for (const [a, b] of [['#d8472f', '#f3c94f'], ['#2f7fc0', '#f4efe2'], ['#e8843b', '#7a4fa0'], ['#4f9f5a', '#f3d25a']]) {
    const A = new THREE.Color(a),
      Q = new THREE.Color(b),
      S = new THREE.Color('#e9e2d0');
    for (const q of [A, Q, Q, A]) for (let k = 0; k < 3; k++) c.push(q.r, q.g, q.b);
    for (let t = 0; t < 5; t++) for (let k = 0; k < 6; k++) { const q = t % 2 ? A : Q; c.push(q.r, q.g, q.b); }
    for (let k = 0; k < 6; k++) c.push(S.r, S.g, S.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  KTE.mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  KTE.m = new THREE.Mesh(g, KTE.mat);
  KTE.m.frustumCulled = false;
  KTE.m.visible = false;
  KTE.m.userData.noPoly = true;
  scene.add(KTE.m);
}
function kiteTick(dt) {
  const q = (LOOK.near || []).find(q => q.d < q.e.o.r + 520 && wnLives(q.e)),
    want = q && DARK < 0.35 && (WX.loc.rain || 0) < 0.1 && (WX.stS || 0) < 0.35 && WX.wsS > 0.3 && !seaIs('ember', 'murk');
  if (!want || (KTE.e && KTE.e !== q.e)) KTE.k = Math.max(0, KTE.k - dt / 4);
  else {
    if (KTE.e !== q.e) {
      KTE.e = q.e;
      const o = q.e.o,
        a0 = (o.seed || o.r * 7) % TAU;
      // (somewhere on the grass: not in the water and not on a roof)
      KTE.L = [];
      for (let i = 0; i < 60 && KTE.L.length < KTE.n; i++) {
        const a = a0 + i * 2.4,
          r = o.r * (0.35 + 0.5 * ((i * 0.37) % 1)),
          x = o.x + Math.cos(a) * r,
          z = o.z + Math.sin(a) * r,
          y = groundH(x, z);
        if (y > 1.2 && y < 14) KTE.L.push([x, y, z, i * 1.7]);
      }
    }
    KTE.k = Math.min(1, KTE.k + dt / 5);
  }
  if (KTE.k <= 0 && !want) KTE.e = null;
  const on = KTE.k > 0 && !!KTE.L.length;
  lilShow(KTE.m, on);
  if (!on) return;
  KTE.mat.color.copy(sunL.color);
  const A = KTE.m.geometry.attributes.position.array,
    wl = Math.hypot(WX.loc.wx, WX.loc.wz) || 1,
    wx = WX.loc.wx / wl,
    wz = WX.loc.wz / wl,
    e = KTE.k * KTE.k * (3 - 2 * KTE.k);
  let o = 0;
  const put = (x, y, z) => {
    A[o++] = x;
    A[o++] = y;
    A[o++] = z;
  };
  for (let i = 0; i < KTE.n; i++) {
    const L = KTE.L[i];
    if (!L) {
      while (o < (i + 1) * KTE.V * 3) A[o++] = 0;
      continue;
    }
    const t = time + L[3],
      sw = 5 * Math.sin(t * 0.55) + 2 * Math.sin(t * 1.3),
      out = (18 + 5 * (i % 3)) * e,
      X = L[0] + wx * out - wz * sw * e,
      Y = L[1] + 1 + (25 + 7 * (i % 3) + 2.5 * Math.sin(t * 0.8)) * e,
      Z = L[2] + wz * out + wx * sw * e,
      s = 3.1, // (big: you see them from a long way off)
      ro = 0.35 * Math.cos(t * 0.55) + 0.12 * Math.sin(t * 5),
      ux = -wz * Math.cos(ro), uy = Math.sin(ro), uz = wx * Math.cos(ro), // across
      vx = wx * 0.45 + wz * Math.sin(ro) * 0.8, vy = 0.88 * Math.cos(ro), vz = wz * 0.45 - wx * Math.sin(ro) * 0.8, // up
      T = [X + vx * s, Y + vy * s, Z + vz * s],
      D = [X - vx * s * 1.7, Y - vy * s * 1.7, Z - vz * s * 1.7],
      R = [X + ux * s, Y + uy * s, Z + uz * s],
      Q = [X - ux * s, Y - uy * s, Z - uz * s],
      M = [X - wx * 0.35, Y, Z - wz * 0.35];
    for (const f of [[T, R, M], [R, D, M], [D, Q, M], [Q, T, M]]) for (const p of f) put(...p);
    let px = D[0], py = D[1], pz = D[2];
    for (let k = 1; k <= 5; k++) {
      const wv = Math.sin(t * 4 - k * 0.9) * 0.35 * k,
        nx = D[0] + wx * k * 0.7 - wz * wv, ny = D[1] - k * 1.15, nz = D[2] + wz * k * 0.7 + wx * wv,
        w = 0.34;
      put(px - ux * w, py, pz - uz * w), put(px + ux * w, py, pz + uz * w), put(nx, ny, nz);
      put(nx - ux * w, ny + 0.3, nz - uz * w), put(nx + ux * w, ny + 0.3, nz + uz * w), put(px, py, pz);
      px = nx, py = ny, pz = nz;
    }
    const c = 0.05;
    put(L[0], L[1] + 1, L[2]), put(M[0] - ux * c, M[1], M[2] - uz * c), put(M[0] + ux * c, M[1], M[2] + uz * c);
    put(L[0], L[1] + 1, L[2]), put(L[0] + c, L[1] + 1, L[2]), put(M[0], M[1] + c, M[2]);
  }
  KTE.m.geometry.attributes.position.needsUpdate = true;
}
// ---------- the cat at the end of the jetty ----------
const _ray = new THREE.Raycaster();
function catTick(dt) {
  const q = lilNear(),
    e = q && q.e,
    ok = e && e.lab && e.lab.root && !e.lab.lodFar && q.d < e.o.r + 130 && wnLives(e) && !seaIs('ember'),
    j = ok && (e.lms || []).find(l => l.id === 'jetty' || l.id === 'quay');
  let C = LIL.cat;
  if (!j) {
    if (C) lilShow(C, false);
    return;
  }
  if (!C) {
    C = LIL.cat = LILM.cat();
    C.rotation.order = 'YXZ';
    scene.add(C);
  }
  if (C.e !== e) {
    // (sat down on whatever is there: the planks, or the stones)
    C.e = e;
    C.ok = false;
    const l = Math.hypot(j.x, j.z) || 1,
      x = e.o.x + j.x - (j.x / l) * 2.4,
      z = e.o.z + j.z - (j.z / l) * 2.4;
    e.lab.root.updateMatrixWorld(true);
    _ray.set(_t.set(x, 30, z), new THREE.Vector3(0, -1, 0));
    const h = _ray.intersectObject(e.lab.root, true).filter(h => h.object.visible && h.point.y > 0.3 && h.point.y < 6)[0];
    if (h) {
      C.ok = true;
      C.position.copy(h.point);
      C.scale.setScalar(1.5);
    }
  }
  lilShow(C, C.ok);
  if (!C.ok) return;
  // it watches the nearest thing worth watching: you
  const a = Math.atan2(-(B.x - C.position.x), -(B.z - C.position.z)),
    r = wrapA(a - C.rotation.y);
  if (Math.abs(r) > 1.2) C.rotation.y += r * Math.min(1, dt * 0.8);
  C.head.rotation.y += (clamp(r, -1.2, 1.2) - C.head.rotation.y) * Math.min(1, dt * 3);
  C.head.rotation.x = 0.15 * Math.sin(time * 0.5);
  C.tail.rotation.y = 0.35 * Math.sin(time * 1.6) * smooth(-0.2, 0.5, Math.sin(time * 0.37));
  if (Math.hypot(B.x - C.position.x, B.z - C.position.z) < 26 && !DOCK.on && !firstSail() && !C.told) {
    C.told = 1;
    lilSay('cat');
  }
}
SEA_TICKS.push(dt => {
  if (typeof CUT !== 'undefined' && CUT.on) return;
  pilotTick(dt);
  riderTick(dt);
  kiteTick(dt);
  catTick(dt);
  const V = LIL.cur;
  if (V) {
    V.t += dt;
    if (!LILV[V.k].tick(V, dt) || (WX.stS || 0) > 0.55) {
      lilEnd();
      LIL.cd = 30 + Math.random() * 40;
    }
    return;
  }
  if (firstSail() || B.anchor || B.speed < 1.5 || DOCK.on || HBR.e || (WX.stS || 0) > 0.3 || dirBusy() || (typeof GD !== 'undefined' && GD.on) || (typeof END !== 'undefined' && END.ph)) return;
  if ((LIL.cd -= dt) > 0) return;
  let L = Object.keys(LILV).filter(k => k !== LIL.last && LILV[k].can());
  const own = L.filter(k => LILV[k].own); // (a sea's own small lives come first)
  if (own.length && Math.random() < 0.7) L = own;
  LIL.cd = L.length && lilStart(L[Math.floor(Math.random() * L.length)]) ? 1 : 6;
});
// the first lesson has the sea to itself: whales, dolphins, flying fish, flotsam and butterflies come after it
{
  const w = whaleUpdate, f = flyingFishUpdate, d = dolphinsUpdate, l = flotUpdate, b = butterflyTick;
  whaleUpdate = dt => firstSail() || w(dt);
  flyingFishUpdate = dt => firstSail() || f(dt);
  dolphinsUpdate = dt => {
    if (firstSail()) DOL.t = 0;
    return d(dt);
  };
  flotUpdate = dt => {
    if (firstSail()) return void FLOT.forEach(q => (q.live = q.m.visible = false));
    return l(dt);
  };
  butterflyTick = dt => firstSail() || b(dt);
}
