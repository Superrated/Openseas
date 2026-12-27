// =====================================================================
//  THE RIGGED: real cloth. Each sail is a small net of points held at the mast (or stay), the boom and the head;
//  the wind pushes, the net pulls back, and what you see comes out of that:
//   - full and taut in a good wind, deepest a third of the way back, the top of the back edge opening a little
//   - a gust runs through it from front to back; when she catches the wind she snaps full and rings for a moment
//   - eased too far or head to wind she flogs, wave after wave down to the back edge; in a calm she hangs and slats
//   - in a tack the boom swings over and bounces, the front sail is dragged across past the mast
//  Sewn from big flat panels with battens, leather edges, reef ties, one old patch. Reefing rolls cloth up on the boom.
//  clothSail(o) makes one. sailsMove(dt, fill, luff, over) is called by boat/sailing.js every frame.
//  Numbers to play with: CLOTH.
// =====================================================================
const CLOTH = {
  push: 34, // how hard the wind fills it
  flog: 62, // how hard it whips when the wind is not in it
  weight: 5, // how heavy the cloth hangs
  slack: 0.1, // spare cloth across: more = a deeper belly
  swing: 95, // how fast the boom follows
  bounce: 0.5, // how soon it stops bouncing (1 = at once)
  step: 1 / 75
};
function clothSail(o) {
  // o: nu, nv (cells up and across), shape(u, v) => [x, y, z] flat; mats [cloth, top]; top (rows of the second colour)
  const nu = o.nu,
    nv = o.nv,
    N = nv + 1,
    n = (nu + 1) * N,
    P = new Float32Array(n * 3), // where it is
    Q = new Float32Array(n * 3), // where it was
    fix = new Uint8Array(n),
    I = (i, j) => i * N + j,
    L = []; // [a, b, rest across?, stiffness, u of the row]
  const rest = [];
  const link = (a, b, k, sl) => {
    L.push(a, b);
    rest.push(0, k, sl);
  };
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const a = I(i, j),
        bat = o.battens && o.battens.includes(i);
      if (j < nv) link(a, I(i, j + 1), 1, i ? CLOTH.slack * (bat ? 0.8 : 1) : o.foot);
      if (i < nu) link(a, I(i + 1, j), 1, j === nv ? 0.012 : 0.02);
      if (i < nu && j < nv) {
        link(a, I(i + 1, j + 1), 0.35, 0.05);
        link(I(i, j + 1), I(i + 1, j), 0.35, 0.05);
      }
      // it does not fold sharply; along a batten hardly at all
      if (j < nv - 1) link(a, I(i, j + 2), bat ? 0.5 : 0.06, bat ? 0.05 : 0.07);
      if (i < nu - 1) link(a, I(i + 2, j), 0.05, 0.02);
    }
  const S = { P, Q, fix, I, nu, nv, o, full: 1, t: Math.random() * 9 };
  const setRest = () => {
    for (let k = 0, c = 0; k < L.length; k += 2, c += 3) {
      const a = S.flat[L[k]],
        b = S.flat[L[k + 1]];
      rest[c] = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * (1 + rest[c + 2] * (rest[c + 1] === 1 && rest[c + 2] > 0.05 ? S.full : 1));
    }
  };
  // the cut of the sail (again whenever the reef changes)
  S.cut = () => {
    S.flat = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) S.flat.push(o.shape(i / nu, j / nv));
    setRest();
  };
  S.cut();
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const a = I(i, j);
      fix[a] = j === 0 || i === nu || (i === 0 && (o.boom || j === nv)) ? 1 : 0;
      P.set(S.flat[a], a * 3);
      P[a * 3] += fix[a] ? 0 : 0.05;
    }
  Q.set(P);
  // held points go where they are put
  S.hold = (a, x, y, z) => {
    P[a * 3] = Q[a * 3] = x;
    P[a * 3 + 1] = Q[a * 3 + 1] = y;
    P[a * 3 + 2] = Q[a * 3 + 2] = z;
  };
  // one small step. w: { push (signed, across), flog, gust, damp }
  S.step = (h, w) => {
    S.t += h;
    const t = S.t,
      hh = h * h,
      dmp = 1 - w.damp;
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      for (let j = 0; j <= nv; j++) {
        const a = I(i, j);
        if (fix[a]) continue;
        const q = a * 3,
          v = j / nv,
          // waves that run from the front edge to the back, faster in more wind; a slower one climbs the sail
          wave = Math.sin(t * w.rate - v * 5.5 + u * 2.3) + 0.6 * Math.sin(t * w.rate * 1.73 - v * 8 - u * 4.1 + 1.3) + 0.4 * Math.sin(t * w.rate * 0.41 + u * 5),
          // the pull is strongest just behind the front edge; a gust comes through as a moving bulge
          press = w.push * (1.35 - 0.85 * v) * (1 + 0.1 * Math.sin(t * 2.3 - v * 4 + u * 3) + w.gust * 0.55 * Math.max(0, Math.sin(t * 5.2 - v * 4.2 - u * 1.5))),
          ax = press + w.flog * wave * (0.25 + 0.75 * v),
          az = w.trail * v; // the wind along the sail holds it out flat
        const x = P[q],
          y = P[q + 1],
          z = P[q + 2];
        P[q] += (x - Q[q]) * dmp + ax * hh;
        P[q + 1] += (y - Q[q + 1]) * dmp - CLOTH.weight * hh;
        P[q + 2] += (z - Q[q + 2]) * dmp + az * hh;
        Q[q] = x;
        Q[q + 1] = y;
        Q[q + 2] = z;
      }
    }
    for (let it = 0; it < 7; it++)
      for (let k = 0, c = 0; k < L.length; k += 2, c += 3) {
        const a = L[k],
          b = L[k + 1],
          fa = fix[a],
          fb = fix[b];
        if (fa && fb) continue;
        const p = a * 3,
          q = b * 3,
          dx = P[q] - P[p],
          dy = P[q + 1] - P[p + 1],
          dz = P[q + 2] - P[p + 2],
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        let e = (d - rest[c]) / d;
        // cloth pulls, it does not push (only the stiff links do, a little)
        if (e < 0) e *= rest[c + 1] >= 0.5 && rest[c + 1] < 1 ? 1 : 0.12;
        e *= rest[c + 1];
        const ka = fa ? 0 : fb ? e : e * 0.5,
          kb = fb ? 0 : fa ? e : e * 0.5;
        P[p] += dx * ka;
        P[p + 1] += dy * ka;
        P[p + 2] += dz * ka;
        P[q] -= dx * kb;
        P[q + 1] -= dy * kb;
        P[q + 2] -= dz * kb;
      }
  };
  // ---------- what you see: two big facets per cell, every cell its own shade; leather, battens and ties over it ----------
  const cells = nu * nv,
    g = new THREE.BufferGeometry(),
    vp = new Float32Array(cells * 18),
    vc = new Float32Array(cells * 18),
    vn = new Float32Array(cells * 18).fill(1),
    tr = [];
  let sd = 5;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = I(i, j),
        b = I(i + 1, j),
        c = I(i, j + 1),
        d = I(i + 1, j + 1);
      if ((i + j) % 2) tr.push(a, b, c, b, d, c);
      else tr.push(a, b, d, a, d, c);
      const patch = o.patch && o.patch[0] === i && o.patch[1] === j,
        // (sewn from upright cloths, new ones and older ones that went the colour of tea; darker at the foot, where the spray gets it)
        old = j % 2 ? 1 : 0,
        k = (i % 2 ? 0.965 : 1) * (0.975 + 0.035 * rnd()) * (old ? 0.93 : 1) * (i === 0 ? 0.93 : 1);
      for (let q = 0; q < 6; q++) vc.set(patch ? [0.80, 0.62, 0.42] : old ? [k, k * 0.945, k * 0.82] : [k, k * 0.99, k * 0.965], (i * nv + j) * 18 + q * 3);
    }
  g.setAttribute('position', new THREE.BufferAttribute(vp, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(vc, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(vn, 3));
  // where each corner is on the sail, for what is painted on it (render/wonders.js); a sail without signs looks at one blank spot
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tr.flatMap(a => (o.signs ? [(a % (nv + 1)) / nv, Math.floor(a / (nv + 1)) / nu] : [0.004, 0.004]))), 2));
  const top = (nu - (o.top || 0)) * nv * 6;
  g.addGroup(0, top, 0);
  if (o.top) g.addGroup(top, cells * 6 - top, 1);
  const m = new THREE.Mesh(g, o.mats);
  m.frustumCulled = false;
  // strips: [a, b, toward a, toward b, width, one width for the other end]
  const T = [],
    add = (a, b, c, d, w, w2, h) => T.push([a, b, c, d, w, w2 === undefined ? w : w2, h || 0.024]);
  for (let i = 0; i < nu; i++) {
    add(I(i, 0), I(i + 1, 0), I(i, 1), I(i + 1, 1), 0.11);
    add(I(i, nv), I(i + 1, nv), I(i, nv - 1), I(i + 1, nv - 1), 0.12);
  }
  for (let j = 0; j < nv; j++) add(I(0, j), I(0, j + 1), I(1, j), I(1, j + 1), 0.1);
  // corners, heavily patched
  add(I(0, 0), I(1, 0), I(0, 1), I(1, 0), 0.34, 0.01, 0.028);
  add(I(0, nv), I(1, nv), I(0, nv - 1), I(1, nv), 0.34, 0.01, 0.028);
  if (o.battens)
    for (const i of o.battens)
      for (let j = Math.floor(nv * 0.34); j < nv; j++) {
        add(I(i, j), I(i, j + 1), I(i + 1, j), I(i + 1, j + 1), 0.036, undefined, 0.03);
        add(I(i, j), I(i, j + 1), I(i - 1, j), I(i - 1, j + 1), 0.036, undefined, 0.03);
      }
  const ties = o.ties || [],
    lace = o.lace ? nu + 1 : 0,
    tg = new THREE.BufferGeometry(),
    tp = new Float32Array((T.length * 2 + ties.length * 2 + lace) * 18);
  tg.setAttribute('position', new THREE.BufferAttribute(tp, 3).setUsage(THREE.DynamicDrawUsage));
  tg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(tp.length).fill(1), 3));
  tg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(tp.length).fill(1), 3));
  const tm = new THREE.Mesh(tg, o.trim);
  tm.frustumCulled = false;
  m.add(tm);
  S.draw = () => {
    for (let k = 0; k < tr.length; k++) {
      const q = tr[k] * 3;
      vp[k * 3] = P[q];
      vp[k * 3 + 1] = P[q + 1];
      vp[k * 3 + 2] = P[q + 2];
    }
    g.attributes.position.needsUpdate = true;
    let q = 0;
    const put = (x, y, z) => {
        tp[q++] = x;
        tp[q++] = y;
        tp[q++] = z;
      },
      // toward c from a, w metres
      at = (a, c, w, off) => {
        a *= 3;
        c *= 3;
        const dx = P[c] - P[a],
          dy = P[c + 1] - P[a + 1],
          dz = P[c + 2] - P[a + 2],
          s = a === c ? 0 : Math.min(1, w / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1));
        put(P[a] + dx * s + off, P[a + 1] + dy * s, P[a + 2] + dz * s);
      };
    for (const [a, b, c, d, w, w2, h] of T)
      for (const off of [-h, h]) {
        at(a, a, 0, off);
        at(b, b, 0, off);
        at(a, c, w, off);
        at(b, b, 0, off);
        at(b, d, w2, off);
        at(a, c, w, off);
      }
    // reef ties: short cords through the cloth, hanging on both sides, swinging with it
    const hl = 0.3 * (1 - (B.reefK || 0)); // (tied round the roll when she is reefed)
    for (const [i, j] of ties)
      for (const s of [-1, 1]) {
        const a = I(i, j) * 3,
          x = P[a] + s * 0.03,
          y = P[a + 1],
          z = P[a + 2],
          sw = 0.05 * Math.sin(S.t * 5 + j + s) + (P[a] - Q[a]) * -4,
          x2 = x + s * 0.05 + sw,
          z2 = z + 0.03 + Math.abs(sw);
        put(x, y, z - 0.014);
        put(x, y, z + 0.014);
        put(x2, y - hl, z2);
        put(x2, y - hl, z2);
        put(x2, y - hl, z2 - 0.022);
        put(x, y, z - 0.014);
      }
    // lacing round the mast
    for (let i = 0; i < lace; i++) {
      const a = I(i, 0) * 3,
        x = P[a],
        y = P[a + 1],
        z = P[a + 2] + 0.05;
      put(x + 0.11, y - 0.03, -0.02);
      put(x + 0.11, y + 0.02, -0.02);
      put(x, y + 0.02, z);
      put(x - 0.11, y - 0.03, -0.02);
      put(x - 0.11, y + 0.02, -0.02);
      put(x, y + 0.02, z);
    }
    tg.attributes.position.needsUpdate = true;
  };
  // a place on the sail (u up, v across), for things pinned to it
  S.at = (u, v, out) => {
    const i = Math.min(nu - 1, Math.floor(u * nu)),
      j = Math.min(nv - 1, Math.floor(v * nv)),
      a = u * nu - i,
      b = v * nv - j;
    for (let k = 0; k < 3; k++) out.setComponent(k, (P[I(i, j) * 3 + k] * (1 - b) + P[I(i, j + 1) * 3 + k] * b) * (1 - a) + (P[I(i + 1, j) * 3 + k] * (1 - b) + P[I(i + 1, j + 1) * 3 + k] * b) * a);
    return out;
  };
  S.sane = () => {
    for (let k = 0; k < P.length; k += 7) if (!(Math.abs(P[k]) < 30)) return false;
    return true;
  };
  S.reset = () => {
    for (let a = 0; a < n; a++) S.P.set(S.flat[a], a * 3);
    Q.set(P);
  };
  m.userData.S = S;
  m.userData.noPoly = true;
  S.draw();
  return m;
}
// ---------- his two sails, and the ropes that hold them ----------
const RIGGED = { acc: 0, reef: 0, boom: 0.8, bv: 0, jx: 0.4, jv: 0, lift: 0, ring: 0 };
function sailsBuild() {
  B.sailMat = BLIGHT.mat(true);
  B.accMat = BLIGHT.mat(true);
  B.accMat.color.set(0xc2452f);
  const trim = BLIGHT.mat(true);
  trim.color.set(0x6b4830); // (leather, like the captain's straps)
  // the mainsail: a full, rounded back edge held out by three battens
  B.main = clothSail({
    nu: 9,
    nv: 6,
    foot: 0.035,
    boom: true,
    top: 2,
    battens: [3, 5, 7],
    patch: [2, 3],
    ties: [[2, 1], [2, 2], [2, 3], [2, 4], [2, 5]],
    lace: true,
    signs: true,
    mats: [B.sailMat, B.accMat],
    trim,
    shape: (u, v) => {
      const H = 6.3 - 2.4 * (B.reefK || 0) - 1.15,
        W = 2.42 * (1 - u) * (1 + 0.5 * u * (1 - 0.35 * u)) + 0.12 * u;
      return [0, 1.1 + H * u - 0.1 * v * u, 0.13 + W * v];
    }
  });
  B.rig.add(B.main);
  // the jib: from the bowsprit to near the mast, its corner pulled out to one side
  B.jib = clothSail({
    nu: 7,
    nv: 4,
    foot: 0.05,
    boom: false,
    patch: null,
    mats: [B.sailMat],
    trim,
    shape: (u, v) => {
      const lx = 0,
        ly = 1.36 + (5.35 - 1.36) * u,
        lz = -3.32 + 3.24 * u,
        w = (1 - u) * v;
      return [lx, ly - 0.02 * w - 0.12 * Math.sin(Math.PI * v) * (u === 0 ? 1 : 0), lz + 3.12 * w];
    }
  });
  B.jib.position.set(0, 0.3, -0.5);
  boat.add(B.jib);
  // cloth rolled up on the boom when she is reefed
  {
    const K = facetKit(12);
    K.beam([[0, 0, 0.16], [0, 0.015, 0.8], [0, 0, 1.5], [0, 0.01, 2.3]], v => 0.105 - 0.03 * Math.abs(v - 0.4), 7, '#f1e8d4');
    for (const z of [0.45, 0.95, 1.45, 1.95]) K.beam([[0, 0, z], [0, 0, z + 0.05]], 0.122, 7, '#6b4830');
    B.roll = bakedMesh('wren roll') || K.mesh(BLIGHT.mat());
    B.roll.position.y = 1.12;
    B.rig.add(B.roll);
  }
  // the ropes: the main sheet from the boom to the stern, the jib sheets from its corner to each side
  // and what he holds: the end of the main sheet, and the stick on his tiller (heroHands, play/hero-life.js). All in one drawing command
  {
    const K = facetKit(3);
    K.beam([[0, 0, 0], [0, 0, 1]], 0.019, 5, '#efe7da');
    const m = new THREE.InstancedMesh(K.mesh(null).geometry, BLIGHT.mat(false, false, false, true), 8);
    m.userData.noPoly = true;
    m.frustumCulled = false;
    ['#d9c08c', '#d9c08c', '#d9c08c', '#d9c08c', '#d9c08c', '#d09c61', '#d9c08c', '#d9c08c'].forEach((c, i) => {
      m.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
      m.setColorAt(i, new THREE.Color(c));
    });
    boat.add(m);
    B.ropes = [m];
    B.lines = {
      m,
      // h: { grip, palm }, where his stick goes; tail: the hand with the sheet, on side sd
      hold(h, tail, sd) {
        if (h && h.grip.distanceTo(h.palm) > 0.07) ropeSet(5, _sc.copy(h.palm).addScaledVector(_sd.copy(h.palm).sub(h.grip).normalize(), 0.09), h.grip, 1.5);
        else ropeOff(5);
        if (tail) {
          // (from the block on her stern board, along her side, through his fist, and a loose end that hangs from it)
          ropeSet(4, _sc.set(Math.max(-0.62, tail.x - 0.12), 1.06, 2.08), tail);
          ropeSet(6, tail, _sd.set(tail.x - sd * 0.05, tail.y - 0.3, tail.z - 0.05));
        } else ropeOff(4), ropeOff(6);
      }
    };
  }
  BLIGHT.add(B.main, B.jib, B.roll);
  for (let k = 0; k < 90; k++) sailsMove(1 / 30, 1, 0, 0);
}
const _sa = new THREE.Vector3(),
  _sb = new THREE.Vector3(),
  _sc = new THREE.Vector3(),
  _sd = new THREE.Vector3(),
  _so = new THREE.Object3D();
// rope i runs from a to b; k: how thick
function ropeSet(i, a, b, k) {
  const m = B.lines.m;
  _so.position.copy(a);
  // (lookAt works in the world; here everything is on the boat, so the turn is worked out by hand)
  _sb.copy(b).sub(a);
  const l = _sb.length() || 1;
  _so.scale.set(k || 1, k || 1, l);
  _so.rotation.set(-Math.asin(_sb.y / l), Math.atan2(_sb.x, _sb.z), 0, 'YXZ');
  _so.updateMatrix();
  m.setMatrixAt(i, _so.matrix);
  m.instanceMatrix.needsUpdate = true;
}
function ropeOff(i) {
  B.lines.m.setMatrixAt(i, _so.matrix.makeScale(0, 0, 0));
  B.lines.m.instanceMatrix.needsUpdate = true;
}
function sailsMove(dt, fill, luff, over) {
  const s = RIGGED,
    M = B.main.userData.S,
    J = B.jib.userData.S,
    ws = WINDK(),
    C = CLOTH;
  // reefing: the head comes down, the spare cloth goes on the roll
  // pulled in hard it is stretched flat, let out it goes full
  const fl = 0.4 + 0.65 * Math.min(1, B.sheet * 1.25);
  if (Math.abs(B.reefK - s.reef) > 0.004 || Math.abs(fl - M.full) > 0.03) {
    s.reef = B.reefK;
    M.full = J.full = fl;
    M.cut();
    J.cut();
  }
  const rk = Math.max(0.001, B.reefK);
  B.roll.visible = B.reefK > 0.03;
  B.roll.scale.set(rk, rk, 0.9 + 0.1 * rk);
  // she snaps full: a kick that rings through the cloth
  s.ring = Math.max(0, s.ring - dt * 1.6);
  if (B.pop > 0.95) s.ring = 1;
  s.acc = Math.min(s.acc + dt, 0.07);
  const h = C.step;
  while (s.acc >= h) {
    s.acc -= h;
    // the boom: thrown over, brought up short by the sheet, a bounce or two
    s.bv += (C.swing * (B.boom - s.boom) - 2 * C.bounce * Math.sqrt(C.swing) * s.bv) * h;
    s.boom += s.bv * h;
    // the jib's corner is let fly and hauled in on the other side
    // right before the wind the big sail would lie on top of it: then it is set on the other side
    if (Math.abs(B.boom) > 0.98) s.goose = true;
    else if (Math.abs(B.boom) < 0.86) s.goose = false;
    const jt = s.goose ? -Math.sign(B.boom) * 0.95 : B.side * (0.26 + 0.3 * Math.min(1, B.sheet * 1.3));
    s.jv += (46 * (jt - s.jx) - 8.5 * s.jv) * h;
    s.jx += s.jv * h;
    // what holds each point
    for (let i = 0; i <= M.nu; i++) {
      const f = M.flat[M.I(i, 0)];
      M.hold(M.I(i, 0), f[0], f[1], f[2]);
    }
    for (let j = 0; j <= M.nv; j++) {
      let f = M.flat[M.I(0, j)];
      M.hold(M.I(0, j), 0, f[1], f[2]);
      f = M.flat[M.I(M.nu, j)];
      M.hold(M.I(M.nu, j), 0, f[1], f[2]);
    }
    const sag = 0.1 * fill * Math.sign(s.jx);
    for (let i = 0; i <= J.nu; i++) {
      const f = J.flat[J.I(i, 0)],
        u = i / J.nu;
      J.hold(J.I(i, 0), sag * Math.sin(Math.PI * u), f[1], f[2]); // (the stay gives a little under load)
    }
    for (let j = 0; j <= J.nv; j++) {
      const f = J.flat[J.I(J.nu, j)];
      J.hold(J.I(J.nu, j), 0, f[1], f[2]);
    }
    const across = 1 - Math.min(1, Math.abs(s.jx) / 0.26), // 1 while it is passing the mast
      jl = Math.max(luff, 0.85 * across * Math.min(1, ws * 2)),
      jf = fill * (1 - 0.8 * across);
    J.hold(J.I(0, J.nv), s.jx, 1.2 + 0.2 * Math.abs(s.jx) + 0.09 * jl * Math.sin(J.t * 17), -0.16 - 0.25 * Math.abs(s.jx) - 0.14 * jl);
    const swing = -Math.max(-1, Math.min(1, s.bv * 0.35)), // the air it meets while the boom swings
      g = B.gB || 0,
      // battle flags: slack cloth whips harder the more it blows
      whip = C.flog * ws,
      rate = 9 + 7 * Math.min(1.5, ws),
      base = C.push * (0.35 + 0.65 * Math.min(1.3, ws));
    M.step(h, {
      push: base * (Math.sign(s.boom || 1) * fill * (1 + 0.35 * g + 0.5 * B.pop) + swing * 0.8),
      flog: whip * luff + 9 * over * ws + 7 * s.ring * ws,
      gust: g,
      rate,
      trail: 16 * luff * ws,
      damp: 0.012 + 0.05 * fill * (1 - 0.7 * s.ring) * (1 - luff)
    });
    J.step(h, {
      push: base * Math.sign(s.jx || 1) * jf * (1 + 0.35 * g + 0.5 * B.pop),
      flog: whip * 0.85 * jl + 6 * over * ws + 6 * s.ring * ws,
      gust: g,
      rate: rate * 1.15,
      trail: 18 * jl * ws,
      damp: 0.012 + 0.05 * jf * (1 - 0.7 * s.ring) * (1 - jl)
    });
  }
  if (!M.sane()) M.reset();
  if (!J.sane()) J.reset();
  if (!(Math.abs(s.boom) < 4)) s.boom = B.boom;
  // the boom comes over: he ducks
  if (Math.abs(s.bv) > 0.9 && Math.abs(s.boom) < 0.55 && B.hero) B.hero.p.duck = 1;
  // a flogging sail shakes the boom; a gust lifts it
  s.lift += ((B.gB || 0) * 0.02 + 0.012 * luff * ws * Math.sin(M.t * 15) - s.lift) * Math.min(1, dt * 9);
  B.rig.rotation.set(-s.lift, s.boom, 0);
  M.draw();
  J.draw();
  // the ropes
  const c = Math.cos(s.boom),
    n = Math.sin(s.boom),
    on = (z, y, out) => out.set(n * z, 0.3 + y + s.lift * z, -0.5 + c * z);
  ropeSet(0, on(2.25, 0.93, _sa).clone(), { x: 0.05, y: 1.06, z: 2.02 });
  ropeSet(1, on(2.12, 0.93, _sa).clone(), { x: -0.05, y: 1.06, z: 2.02 });
  const q = J.I(0, J.nv) * 3;
  _sa.set(J.P[q], J.P[q + 1] + 0.3, J.P[q + 2] - 0.5);
  const lee = s.jx > 0 ? 1 : -1;
  ropeSet(2, _sa.clone(), { x: 0.93 * lee, y: 1.0, z: 0.75 }); // hauled tight
  // the lazy one hangs round the front of the mast
  ropeSet(3, _sa.clone(), { x: -0.98 * lee, y: 0.98, z: 0.2 });
}
const WINDK = () => (typeof WIND !== 'undefined' ? WIND.ws : 0.6);
