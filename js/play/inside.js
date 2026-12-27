// =====================================================================
//  INSIDE AN ISLAND: water you can sail on between its cliffs, and what waits there (docs/STORY-PLAN.md, parts 1 and 3).
//  The first one is Oudezand in the Kingdoms: a gorge behind a stone arch, and at its end a standing stone with a count on it.
//    INSIDE.gorge[name]  where the gorge is cut: a = its bearing from the landing, w = half its width (radians),
//                        d = how deep (part of the island's radius), p = how blunt its end is, size = the island made bigger for it
//                        (Oudezand was 40). islands/lab-islands.js reads it (S.gorge)
//    insideOn(K)         asked for by lab-islands.js while it builds such an island: the arch at the mouth, the ledge, the stone, the post
//    insideWind(dt)      every frame, from sailUpdate (boat/sailing.js); it runs insideTick first: INSIDE.k goes from 0 (at sea) to 1 (inside). What follows from it:
//                          the wind drops to a breath and comes across the gorge, so she reaches in and reaches out
//                          the camera stays over the water, low and close (insideView, asked by core/main-loop.js)
//                          no docking from in there (findLanding, play/harbour.js): the quay stays the only place to dock, and nothing opens a card
//                          nothing of the open sea starts in there (encounters, events); drips; he looks at the stone; one line, once
//  Changed the gorge or what stands in it? Bake the island again (tools/far-bake, tools/seen). Test: tests/inside.js
// =====================================================================
const INSIDE = {
  gorge: { Oudezand: { a: 1.55, w: 0.42, d: 0.66, p: 8, size: 52 } },
  breath: 0.22, // (the wind in there; at sea 0.3 is the least the game ever gives)
  pace: 1.6, // (m/s: as fast as she goes in there, 3 knots)
  k: 0, // (0 at sea, 1 inside)
  raw: 0,
  e: null, // (the island she is inside of, or coming up to the mouth of)
  side: 0,
  drip: 3,
  seen: 0
};
saveDefaults({ inside: {} }); // (which places he has been into: { Oudezand: 1 })

// ---------- building it ----------
function insideOn(K) {
  const { G, P, GOR } = K,
    a = GOR.a,
    ca = Math.cos(a),
    sa = Math.sin(a),
    ry = a - Math.PI / 2, // (a part's front, +z, looks out of the gorge; its x runs across)
    at = (r, u) => [ca * r + sa * u, sa * r - ca * u],
    mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
    mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t],
    rock = [mul(P.rock[2], 0.74), mul(P.rock[0], 1.04), P.grass[0]]; // (as the sea stacks of this island; less dark at the foot, which is twice as high here)
  const rout = K.r0(a),
    rin = K.rA(a);
  // ---- the arch: its feet stand in the two headlands, she sails in under it ----
  {
    const half = rout * Math.sin(1.12 * GOR.w) + 4.5, // (from the middle of the mouth to where a headland is solid)
      sx = half / 10.7,
      sy = 1.75, // (the mast is 8.3 m; the stone hangs at 11)
      r = rout * Math.cos(1.12 * GOR.w) - 1.5,
      c = at(r, -0.1 * sx);
    isleSet(G, 'stone gate1', rock, c[0], 0, c[1], ry, sx, sy, 1.5);
    for (const [u0, u1] of [[-10.2, -3.0], [3.2, 11.3]]) {
      const rr = 4.4,
        A = u0 * sx + rr * 0.75,
        B = u1 * sx - rr * 0.75,
        n = Math.max(2, Math.ceil((B - A) / (rr * 1.3)) + 1);
      for (let i = 0; i < n; i++) {
        const q = at(r, -0.1 * sx + A + ((B - A) * i) / (n - 1));
        K.stacks.push([q[0], q[1], rr, 12]);
      }
    }
    GOR.gate = [c[0], c[1], 3.1 * sx]; // (where it stands, and half the way through)
  }
  // ---- the end: a ledge under the cliff, and on it the stone ----
  const m = at(rin + 3.3, 0),
    s = 1.75;
  isleSet(G, 'stone strata1', rock, m[0] - sa * 0.3, 0.12, m[1] + ca * 0.3, ry + 0.2, 2.3, 0.85, 2.0);
  K.stacks.push([m[0], m[1], 1.5, 7]); // (the stone itself: the camera keeps out of it. The ledge, below, it may hang over)
  for (const u of [-3.4, 0, 3.4]) {
    const q = at(rin + 3.2, u);
    K.stacks.push([q[0], q[1], u ? 2.6 : 3.4, 1.2]);
  }
  const stone = mix(P.rock[1], P.rock[0], 0.45),
    X = [Math.cos(ry) * s, 0, Math.sin(ry) * s],
    Z = [-Math.sin(ry) * s, 0, Math.cos(ry) * s],
    y0 = 0.95,
    W = (x, y, z) => [m[0] + X[0] * x + Z[0] * z, y0 + s * y, m[1] + X[2] * x + Z[2] * z];
  isleSet(G, 'mark menhir', [stone, mix(P.grass[0], P.grass[1], 0.4), mul(stone, 1.25)], m[0], y0, m[1], ry, s);
  // ---- the count: strokes in fives, scratched into its face. The oldest, at the top, have gone the colour of the stone ----
  const g = isleGeo('mark menhir');
  if (g && !G.nul) {
    const T = g.P,
      zAt = (x, y) => {
        let best = -99;
        for (let i = 0; i < T.length; i += 9) {
          const ax = T[i], ay = T[i + 1], bx = T[i + 3], by = T[i + 4], cx = T[i + 6], cy = T[i + 7],
            d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
          if (Math.abs(d) < 1e-9) continue;
          const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d,
            v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d,
            w = 1 - u - v;
          if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
          const z = u * T[i + 2] + v * T[i + 5] + w * T[i + 8];
          if (z > best) best = z;
        }
        return best;
      },
      line = (x0, y0, x1, y1, t, c) => {
        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * t, ny = (dx / l) * t,
          q = (x, y) => { const z = zAt(x, y); return z < -90 ? null : W(x, y, z + 0.012); },
          A = q(x0 - nx, y0 - ny), B = q(x0 + nx, y0 + ny), C = q(x1 + nx, y1 + ny), D = q(x1 - nx, y1 - ny);
        if (A && B && C && D) G.quad(A, B, C, D, c, W((x0 + x1) / 2, (y0 + y1) / 2, -1));
      },
      die = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); },
      ROWS = INSIDE.count.rows,
      COLS = INSIDE.count.cols;
    let n = 0;
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const last = j === ROWS - 1 && i === COLS - 1,
          x = INSIDE.count.x + i * 0.34 + (die(n, 1) - 0.5) * 0.03,
          y = INSIDE.count.y - j * 0.235 + (die(n, 2) - 0.5) * 0.02,
          c = mix(mul(stone, 0.6), [0.95, 0.93, 0.86], Math.pow(n / (ROWS * COLS - 1), 1.7)); // (old scratches weather dark; a new one is white)
        for (let k = 0; k < (last ? 3 : 4); k++) {
          const lx = x + k * 0.058, t = (die(n, 3 + k) - 0.5) * 0.02;
          line(lx + t, y, lx - t, y + 0.15 + (die(n, 8 + k) - 0.5) * 0.02, 0.0085, c);
        }
        if (!last) line(x - 0.035, y + 0.035, x + 0.21, y + 0.125, 0.0085, c);
        n++;
      }
  }
  GOR.mark = [m[0], m[1]];
  // ---- a mooring post in the still water beside it. Its cap is the yellow of his coat ----
  {
    const r = rin + 9.5,
      q = at(r, -(r * Math.sin(0.62 * GOR.w)));
    isleSet(G, 'mark mooring', [stone, stone, [0.86, 0.66, 0.18]], q[0], 0.15, q[1], ry + 0.6, 1.1);
    K.stacks.push([q[0], q[1], 1.1, 1.5]);
  }
}
INSIDE.count = { rows: 6, cols: 2, x: 0.02, y: 1.58 }; // (on the face of the stone, in its own measures: under the spiral)

// ---------- how far inside she is: 0 at sea, 1 once she is past the arch ----------
function insideAt(x, z) {
  for (let i = 0; i < ISL.length; i++) {
    const e = ISL[i],
      I = e.lab && e.lab.inside;
    if (!I) continue;
    const dx = x - e.o.x,
      dz = z - e.o.z,
      r = Math.hypot(dx, dz);
    if (r > I.rout + 30) continue;
    const g = Math.exp(-Math.pow(Math.abs(wrapA(Math.atan2(dz, dx) - I.a)) / I.w, I.p));
    if (g < 0.35) continue;
    INSIDE.e = e;
    return smooth(I.rout + 16, I.rout - 6, r);
  }
  return 0;
}
function insideTick(dt) {
  const N = INSIDE;
  N.raw = insideAt(B.x, B.z);
  N.k += (N.raw - N.k) * Math.min(1, dt * 1.6);
  if (N.k < 0.002) {
    N.k = 0;
    N.side = 0;
    INV.o = INV.to = INV.d = 0;
    return;
  }
  const e = N.e,
    I = e.lab && e.lab.inside;
  if (!I) return;
  // nothing of the open sea starts in there: no pirates, no kraken, no event
  if (N.k > 0.4) {
    if (typeof ENC !== 'undefined' && ENC.cool < 20) ENC.cool = 20;
    if (typeof SEV !== 'undefined' && SEV.cd < 20) SEV.cd = 20;
  }
  // drips off the rock: the only sound in there but her own water
  if (N.k > 0.6 && (N.drip -= dt) < 0) {
    N.drip = 1.6 + Math.random() * 3.6;
    insideDrip(0.5 + 0.5 * Math.random());
  }
  // the stone: he looks at it, and says what it is. Once
  if (I.mark && N.k > 0.7) {
    const mx = e.o.x + I.mark[0],
      mz = e.o.z + I.mark[1],
      d = Math.hypot(mx - B.x, mz - B.z);
    if (d < 24 && typeof HB !== 'undefined') {
      HB.look = { x: mx, z: mz, y: 4, key: 'count' };
      HB.lookT = Math.max(HB.lookT, 2.5);
    }
    if (d < 17 && !N.seen) {
      N.seen = 1;
      if (!LOG.inside[e.o.name]) {
        LOG.inside[e.o.name] = 1;
        saveLogSoon();
      }
      const t = onceLine('inside.' + e.o.name, LINES.sec['inside.' + e.o.name.toLowerCase()] || []);
      if (t) say('', t);
    }
  } else if (N.k < 0.2) N.seen = 0;
}
// the wind in there: a breath, and it comes across the gorge, so she can reach in and reach out again without a tack
function insideWind(dt) {
  insideTick(dt);
  const N = INSIDE,
    I = N.k > 0 && N.e && N.e.lab && N.e.lab.inside;
  if (!I) return;
  if (!N.side) {
    const t = Math.atan2(-Math.sin(I.a), Math.cos(I.a));
    N.side = Math.abs(wrapA(t - WIND.wf)) < Math.PI / 2 ? 1 : -1;
  }
  // (it has swung across before she is at the arch, whatever it did at sea: nobody lies in irons in the mouth.
  //  It only falls away once she is under the stone)
  const to = Math.atan2(-Math.sin(I.a) * N.side, Math.cos(I.a) * N.side),
    k = smooth(0.55, 1, N.k);
  WIND.wf += wrapA(to - WIND.wf) * smooth(0, 0.3, N.k);
  WIND.ws += (Math.min(WIND.ws, N.breath) - WIND.ws) * k;
  // (and she loses the way she came in with: it is a place to drift through)
  if (B.speed > N.pace) B.speed -= (B.speed - N.pace) * Math.min(1, dt * 1.5) * smooth(0.3, 0.9, N.k);
}
// the camera in there: it never hangs over the rock. Behind her if there is water behind her; if not, it swings round
// to where there is (along the gorge there always is), and comes in as close as that water allows
//   yaw: the bearing it wanted to hang on, from her; dist: how far off.  Gives [bearing, distance, height (1 = as it was)]
const INV = { o: 0, to: 0, d: 0, t: 0, out: [0, 0, 1] };
function insideClear(a, far) {
  const sx = Math.sin(a),
    sz = Math.cos(a);
  for (let s = 1.5; s <= far; s += 1) if (groundH(B.x + sx * s, B.z + sz * s) > 2) return s - 1.6; // (a ledge or a post it can hang over)
  return far;
}
function insideView(dt, yaw, dist) {
  const k = smooth(0, 0.5, INSIDE.k),
    far = dist + 1.5,
    need = Math.min(dist, 7.5); // (room enough to see all of her)
  if ((INV.t -= dt) < 0) {
    INV.t = 0.1;
    // (where it hangs now is good enough: stay. Dead astern is free again: go back. Otherwise the nearest bearing with room)
    if (insideClear(yaw, far) >= need + (INV.to ? 1.5 : 0)) INV.to = 0;
    else if (!(insideClear(yaw + INV.to, far) >= need - 2)) {
      let best = 0,
        bc = -1;
      for (const o of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5, 1.8, -1.8, 2.1, -2.1, 2.4, -2.4, 2.7, -2.7, Math.PI]) {
        const c = insideClear(yaw + o, far);
        if (c >= need) {
          best = o;
          bc = 99;
          break;
        }
        if (c > bc + 1.5) {
          bc = c;
          best = o;
        }
      }
      INV.to = bc > insideClear(yaw, far) + 1.5 || bc === 99 ? best : 0;
    }
  }
  INV.o += wrapA(INV.to * k - INV.o) * Math.min(1, dt * 2.2);
  const a = yaw + INV.o,
    c = Math.min(dist, Math.max(4, insideClear(a, far)));
  if (!(INV.d > 0)) INV.d = c;
  INV.d += (c - INV.d) * Math.min(1, dt * (c < INV.d ? 9 : 1.6));
  INV.out[0] = a;
  INV.out[1] = Math.min(dist * (1 - 0.2 * k), INV.d, c); // (low and close)
  INV.out[2] = 1 - 0.22 * k + 1.5 * k * smooth(7.5, 4, INV.out[1]); // (very close, it looks down on her instead of into her)
  return INV.out;
}
function insideDrip(v) {
  if (typeof AU === 'undefined' || !AU.C) return;
  try {
    const C = AU.C,
      t = C.currentTime,
      f = 1500 + Math.random() * 900;
    for (const [dl, gk] of [[0, 1], [0.21, 0.32], [0.43, 0.1]]) {
      const o = C.createOscillator(),
        g = C.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t + dl);
      o.frequency.exponentialRampToValueAtTime(f * 0.55, t + dl + 0.07);
      g.gain.setValueAtTime(0.0001, t + dl);
      g.gain.exponentialRampToValueAtTime(0.035 * v * gk, t + dl + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dl + 0.16);
      o.connect(g);
      g.connect(C.destination);
      o.start(t + dl);
      o.stop(t + dl + 0.2);
    }
  } catch (e) {}
}
