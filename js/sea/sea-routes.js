// =====================================================================
//  ROUTES: ways across a sea that are better (or worse) than the straight line
//   - THE STREAM: every sea has one strong current running one way between two far islands. Ride it and you
//     go nearly twice as fast. It's made of the same current patches as the small ones (sea-weather.js), in a
//     long chain. The first time you find it (or a harbourmaster tells you) it goes on your chart, with arrows.
//   - KELP FIELDS: two per sea. Thick weed: it slows you right down. But pirates lose you in it.
// =====================================================================
saveDefaults({ streams: {}, kelpTold: 0 });
const RT = { built: false, streams: [], kelp: [] };
function rtClearLine(x0, z0, x1, z1) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 40);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      z = z0 + ((z1 - z0) * i) / n;
    if (groundH(x, z) > -6 || ISL.some(e => e.o.big && islNear(e, x, z, 45))) return false; // (a large island has spits narrower than these steps)
  }
  return true;
}
function rtBuild() {
  if (RT.built || typeof SWX === 'undefined' || !SWX.made || !ISL.length) return;
  RT.built = true;
  for (const reg of SEA_ORDER) {
    const isl = isles().filter(e => e.o.reg === reg && e.o.land !== false);
    // the stream: the longest clear run between two islands of this sea
    let best = null;
    for (const a of isl)
      for (const b of isl) {
        if (a === b || a.o.name > b.o.name) continue;
        const d = Math.hypot(b.o.x - a.o.x, b.o.z - a.o.z);
        if (d < 1400 || (best && d <= best.d)) continue;
        const ux = (b.o.x - a.o.x) / d,
          uz = (b.o.z - a.o.z) / d,
          x0 = a.o.x + ux * (a.o.r + 140),
          z0 = a.o.z + uz * (a.o.r + 140),
          x1 = b.o.x - ux * (b.o.r + 140),
          z1 = b.o.z - uz * (b.o.r + 140);
        if (seaAt((x0 + x1) / 2, (z0 + z1) / 2) !== reg || !rtClearLine(x0, z0, x1, z1)) continue;
        // never past the start, or right outside a sea's main harbour (you'd be swept off as you leave)
        const mains = isles().filter(m => m.o.main),
          st = (typeof D !== 'undefined' && D.start) || { x: 0, z: 0 };
        let bad = false;
        for (let k = 0; k <= 20 && !bad; k++) {
          const px = x0 + ((x1 - x0) * k) / 20,
            pz = z0 + ((z1 - z0) * k) / 20;
          if (
            Math.hypot(px - st.x, pz - st.z) < 700 ||
            mains.some(m => Math.hypot(px - m.o.x, pz - m.o.z) < m.o.r + 320)
          )
            bad = true;
        }
        if (bad) continue;
        best = { d, a, b, x0, z0, x1, z1, ux, uz };
      }
    if (best) {
      // which way it runs: decided by the sea (so it's always the same in every game)
      const flip = reg.charCodeAt(0) % 2 === 1;
      const S = flip
        ? {
            from: best.b,
            to: best.a,
            x0: best.x1,
            z0: best.z1,
            x1: best.x0,
            z1: best.z0,
            ux: -best.ux,
            uz: -best.uz
          }
        : {
            from: best.a,
            to: best.b,
            x0: best.x0,
            z0: best.z0,
            x1: best.x1,
            z1: best.z1,
            ux: best.ux,
            uz: best.uz
          };
      S.reg = reg;
      S.name =
        'The ' +
        (LINES.sec['stream.names'] || ['Long Stream'])[
          SEA_ORDER.indexOf(reg) % (LINES.sec['stream.names'] || [1]).length
        ];
      const len = Math.hypot(S.x1 - S.x0, S.z1 - S.z0),
        n = Math.ceil(len / 80),
        dir = (Math.atan2(S.ux, -S.uz) * 180) / Math.PI;
      S.pts = [];
      for (let i = 0; i <= n; i++) {
        const k = i / n,
          // a gentle bend, so it reads as a river in the sea and not a ruler line
          w = Math.sin(k * Math.PI * 2) * 60,
          x = S.x0 + (S.x1 - S.x0) * k - S.uz * w,
          z = S.z0 + (S.z1 - S.z0) * k + S.ux * w;
        const c = { x, z, r: 72, dir, str: 3.2, stream: S };
        SWX.cur.push(c);
        S.pts.push(c);
      }
      RT.streams.push(S);
    }
    // two kelp fields: in open water, not on the stream
    let got = 0;
    for (let t = 0; t < 120 && got < 2 && isl.length > 1; t++) {
      const a = isl[(t * 7 + reg.length) % isl.length],
        b = isl[(t * 3 + 1) % isl.length];
      if (a === b) continue;
      const k = 0.3 + ((t * 0.137) % 0.4),
        x = a.o.x + (b.o.x - a.o.x) * k + Math.sin(t) * 120,
        z = a.o.z + (b.o.z - a.o.z) * k + Math.cos(t) * 120;
      if (
        seaAt(x, z) !== reg ||
        groundH(x, z) > -8 ||
        ISL.some(e => islNear(e, x, z, 160))
      )
        continue;
      if (
        RT.streams.some(S => S.pts.some(p => Math.hypot(p.x - x, p.z - z) < 260)) ||
        RT.kelp.some(K => Math.hypot(K.x - x, K.z - z) < 600)
      )
        continue;
      // not at the start, nor outside a sea's main harbour
      const st0 = (typeof D !== 'undefined' && D.start) || { x: 0, z: 0 };
      if (
        Math.hypot(x - st0.x, z - st0.z) < 800 ||
        ISL.some(m => m.o.main && islNear(m, x, z, 450))
      )
        continue;
      RT.kelp.push({ x, z, r: 110, reg, m: null });
      got++;
    }
  }
}
// ---------- kelp: a carpet of dark blades on the water (built only when you're near) ----------
const KELP_MAT = new THREE.MeshToonMaterial({
  vertexColors: true,
  side: THREE.DoubleSide,
  gradientMap: FK.mat().gradientMap
});
// every blade rides the same waves as the water it lies on (worked out on the graphics chip)
const kelpRide = pad => sh => {
  Object.assign(sh.uniforms, { uWk: SU.uWk, uWa: SU.uWa, uT: SU.uT });
  sh.vertexShader =
    'uniform vec4 uWk[6]; uniform vec2 uWa[6]; uniform float uT;\n' +
    sh.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 kw=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        kw=instanceMatrix*kw;
      #endif
      kw=modelMatrix*kw; float kh=0.0; for(int i=0;i<5;i++) kh+=uWa[i].x*cos(uWk[i].z*dot(uWk[i].xy,kw.xz)-uWk[i].w*uT);
      kw.y+=kh+${pad ? '0.02' : '0.14'}; mvPosition=viewMatrix*kw; gl_Position=projectionMatrix*mvPosition;`
    );
};
KELP_MAT.onBeforeCompile = kelpRide(false);
KELP_MAT.customProgramCacheKey = () => 'kelp';
// one long wavy blade, broad in the middle, pale at the tip
const KELP_GEO = bakedGeo('kelp blade') ? bakedGeo('kelp blade').clone() : (() => {
  const P = [],
    C = [],
    dark = new THREE.Color('#2f3d1c'),
    tip = new THREE.Color('#8a8f3a'),
    n = 4,
    at = (k, sd) => {
      const t = k / n,
        w = 0.34 * Math.sin(Math.PI * (0.12 + 0.88 * t)) + 0.02,
        c = dark.clone().lerp(tip, t * t);
      P.push(0.35 * Math.sin(t * 5) + sd * w, 0, (t - 0.5) * 5);
      C.push(c.r, c.g, c.b);
    };
  for (let k = 0; k < n; k++) {
    at(k, -1), at(k + 1, -1), at(k, 1);
    at(k, 1), at(k + 1, -1), at(k + 1, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
})();
// (they lie flat: lit as the water is)
if (!BAKE.off) KELP_GEO.attributes.normal.array.forEach((_, i, A) => (A[i] = i % 3 === 1 ? 1 : 0));
function kelpMesh(K) {
  const n = BAKE.off ? 700 : 480,
    m = new THREE.InstancedMesh(KELP_GEO, KELP_MAT, n),
    o = new THREE.Object3D();
  let s = (K.x * 13 + K.z * 7) | 0;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  // in clumps, all combed roughly the same way by the current
  const lay = r() * TAU,
    clumps = [...Array(46)].map(() => {
      const a = r() * TAU,
        d = Math.sqrt(r()) * K.r * 0.94;
      return [Math.cos(a) * d, Math.sin(a) * d, 3 + r() * 6, lay + (r() - 0.5) * 0.9];
    });
  for (let i = 0; i < n; i++) {
    const c = clumps[i % clumps.length],
      a = r() * TAU,
      d = Math.sqrt(r()) * c[2];
    o.position.set(c[0] + Math.cos(a) * d, r() * 0.06, c[1] + Math.sin(a) * d);
    o.rotation.set(0, c[3] + (r() - 0.5) * 0.8, 0);
    o.scale.setScalar(0.8 + r() * 1.1);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
  m.computeBoundingSphere(); // (a field behind you is not drawn)
  // the dark patch of weed under the blades, so the field reads from afar
  const pad = new THREE.Mesh(
    new THREE.RingGeometry(0.1, K.r, 36, 12).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x20351c, transparent: true, opacity: 0.34, depthWrite: false })
  );
  pad.material.onBeforeCompile = kelpRide(true);
  pad.material.customProgramCacheKey = () => 'kelppad';
  pad.position.y = -0.05;
  pad.renderOrder = 2;
  m.add(pad);
  scene.add(m);
  return m;
}
const inKelp = (x, z) => RT.kelp.find(K => Math.hypot(K.x - x, K.z - z) < K.r);
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  if (!RT.built) return rtBuild();
  // (the Event Lab can make the streams stronger or weaker)
  if (RT.k !== BAL.stream) {
    RT.k = BAL.stream;
    for (const S of RT.streams) for (const p of S.pts) p.str = 3.2 * BAL.stream;
  }
  // the stream: found when you're in it
  for (const S of RT.streams) {
    if (LOG.streams[S.reg] === 2) continue;
    if (S.pts.some(p => Math.hypot(p.x - B.x, p.z - B.z) < p.r * 0.7)) {
      LOG.streams[S.reg] = 2;
      saveLogSoon();
      if (typeof evShow === 'function')
        evShow(
          'find',
          '<b>' +
            S.name +
            '</b>A strong current, running towards ' +
            S.to.o.name +
            '. Ride it and you go a good deal faster. It’s on your chart now.',
          6
        );
    }
  }
  // kelp: show the near ones, slow the boat in them, and pirates lose you there
  for (const K of RT.kelp) {
    const d = Math.hypot(K.x - B.x, K.z - B.z);
    if (d < 900 && !K.m) K.m = kelpMesh(K);
    if (K.m) {
      K.m.visible = d < 900;
      K.m.position.set(K.x, 0, K.z);
    }
  }
  const K = inKelp(B.x, B.z);
  if (K && CAP.t <= 0) {
    if (B.speed > 1.6) B.speed *= 1 - Math.min(0.9, 1.1 * dt);
    if (!(typeof SEV !== 'undefined' && SEV.cur))
      seaPill('&#127807; <b>Kelp</b> · it holds you back · but pirates can’t follow you in here');
    if (!LOG.kelpTold) {
      LOG.kelpTold = 1;
      hint('kelp · slow going · but a good place to lose pirates');
    }
    const E = typeof ENC !== 'undefined' && ENC.cur;
    if (E && E.k === 'pirates') {
      E.kelpT = (E.kelpT || 0) + dt;
      if (E.kelpT > 6)
        encEnd(true, 'They lose sight of you among the weed, curse, and bear away.', [
          LOG.open <= 1 ? 10 : 25,
          'lost them in the kelp'
        ]);
    }
  } else if (typeof ENC !== 'undefined' && ENC.cur) ENC.cur.kelpT = 0;
});
// ---------- the harbourmasters tell you about their sea's stream ----------
if (typeof HM_TIPS !== 'undefined')
  HM_TIPS.push(e => {
    const S = RT.streams.find(q => q.reg === e.o.reg);
    if (!S || LOG.streams[S.reg] || Math.random() < 0.6) return null;
    LOG.streams[S.reg] = 1;
    saveLogSoon();
    return (
      S.name +
      ' runs from off ' +
      S.from.o.name +
      ' to ' +
      S.to.o.name +
      '. Ride it that way and you’ll fly. Fight it the other way and you’ll wish you hadn’t. I’ve marked it for you.'
    );
  });
// ---------- on the chart: the stream (once you know it) as a line of arrows; kelp as green patches ----------
(window.WC_OVER = window.WC_OVER || []).push((c, P, dpr) => {
  const t = performance.now() / 1000;
  for (const S of RT.streams) {
    if (!LOG.streams[S.reg]) continue;
    c.save();
    c.strokeStyle = 'rgba(47,110,140,.75)';
    c.lineWidth = 3 * dpr;
    c.setLineDash([10 * dpr, 8 * dpr]);
    c.lineDashOffset = -t * 18 * dpr;
    c.beginPath();
    S.pts.forEach((p, i) => {
      const [x, y] = P(p.x, p.z);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    });
    c.stroke();
    c.setLineDash([]);
    // arrowheads along it
    c.fillStyle = 'rgba(47,110,140,.9)';
    for (let i = 3; i < S.pts.length - 1; i += 6) {
      const [x, y] = P(S.pts[i].x, S.pts[i].z),
        [x2, y2] = P(S.pts[i + 1].x, S.pts[i + 1].z),
        a = Math.atan2(y2 - y, x2 - x);
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.beginPath();
      c.moveTo(7 * dpr, 0);
      c.lineTo(-5 * dpr, 5 * dpr);
      c.lineTo(-5 * dpr, -5 * dpr);
      c.fill();
      c.restore();
    }
    const m = S.pts[Math.floor(S.pts.length / 2)],
      [mx, my] = P(m.x, m.z);
    c.font = 'italic ' + 11 * dpr + 'px "IM Fell English",Georgia,serif';
    c.textAlign = 'center';
    c.fillText(S.name, mx, my - 9 * dpr);
    c.restore();
  }
  for (const K of RT.kelp) {
    if (!K.seen) continue;
    const [x, y] = P(K.x, K.z),
      [x2] = P(K.x + K.r, K.z);
    c.save();
    c.fillStyle = 'rgba(70,110,50,.35)';
    c.beginPath();
    c.arc(x, y, Math.max(4 * dpr, x2 - x), 0, TAU);
    c.fill();
    c.restore();
  }
});
SEA_TICKS.push(() => {
  for (const K of RT.kelp) if (!K.seen && Math.hypot(K.x - B.x, K.z - B.z) < 700) K.seen = true;
});
