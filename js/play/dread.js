// =====================================================================
//  DREAD: what makes the sea frightening, borrowed from Thin Veil's Act IV.
//  One number, DREAD.k (0 = calm, 1 = terror), is worked out every frame from what is happening
//  (a storm, the kraken, a whirlpool, a waterspout, a great wave) and everything here follows it:
//   1. lightning that shows something, for a blink: arms out of the sea, a ship that isn't there, a fin
//   2. the negative-plate flash: one frame of the picture inverted; the thunder comes late (weather.js)
//   3. a heartbeat under everything, faster as it gets worse, gone the moment it is over
//   4. the music drops away and leaves a tightening drone, wind and the boat creaking; cut dead at the end
//   5. the great wave: in a heavy storm one builds astern; turn into it or go over
//   6. spray torn off the sea in streaks, and now and then a sheet of water over the bow
//   7. the camera: a shake that grows, a tilted horizon, a step back at the big moments, slow motion on a near miss
//
//  To add more: give a new threat a line in dreadLevel(), and reveal shapes go in DREAD.shapes.
// =====================================================================
const DREAD = {
  k: 0,
  kS: 0,
  ts: 1,
  slowT: 0,
  tilt: 0,
  tiltK: 0,
  shake: 0,
  pull: 0,
  pullT: 0,
  beatT: 0,
  droneG: null,
  cutT: 0,
  peak: 0,
  wave: null,
  waveCd: 120,
  sheetCd: 0,
  shapes: {},
  reveal: null
};

// ---------- what is frightening right now ----------
function dreadLevel() {
  let k = Math.max(0, (WX.stS - 0.25) * 1.1);
  const E = ENC.cur;
  if (E) {
    if (E.k === 'kraken') {
      k = Math.max(k, 0.55);
      for (const R of RINGS)
        if (R.on && Math.hypot(B.x - R.x, B.z - R.z) < R.r + 10)
          k = Math.max(k, 0.75 + 0.25 * Math.min(1, R.t / R.fuse));
      if (E.up > 0) k = Math.max(k, 0.85);
    } else if (E.k === 'whirl') k = Math.max(k, E.inside ? 0.8 : 0.45);
    else if (E.k === 'pirates') k = Math.max(k, 0.35);
  }
  if (typeof SPOUT !== 'undefined' && SPOUT.m && SPOUT.m.visible) {
    const d = Math.hypot(SPOUT.x - B.x, SPOUT.z - B.z);
    k = Math.max(k, smooth(160, 30, d) * 0.85);
  }
  if (typeof TER !== 'undefined' && TER.ph) k = Math.max(k, TER.ph === 'drink' ? 0.75 : 1); // the wall of water
  if (DREAD.wave) k = Math.max(k, 0.6 + 0.4 * smooth(90, 10, DREAD.wave.d));
  if (CAP.t > 0) k *= 0.3;
  return clamp(k, 0, 1);
}

// ---------- sound: the heartbeat, the drone, the creak ----------
function dreadThump(t, f0, v) {
  const C = AU.C,
    o = C.createOscillator(),
    g = C.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.16);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g);
  g.connect(C.destination);
  o.start(t);
  o.stop(t + 0.25);
}
function dreadCreak(v) {
  const C = AU.C,
    t = C.currentTime,
    o = C.createOscillator(),
    f = C.createBiquadFilter(),
    g = C.createGain();
  o.type = 'sawtooth';
  const f0 = 70 + Math.random() * 60;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.linearRampToValueAtTime(f0 * (0.7 + Math.random() * 0.5), t + 0.5);
  f.type = 'bandpass';
  f.frequency.value = 600 + Math.random() * 500;
  f.Q.value = 9;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.08);
  g.gain.setValueAtTime(v * 0.6, t + 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(f);
  f.connect(g);
  g.connect(C.destination);
  o.start(t);
  o.stop(t + 0.65);
}
function dreadAudio(dt) {
  if (!AU.C) return;
  const C = AU.C,
    now = C.currentTime,
    k = DREAD.kS;
  if (!DREAD.droneG) {
    const g = C.createGain();
    g.gain.value = 0;
    const f = C.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 150;
    f.Q.value = 4;
    f.connect(g);
    g.connect(C.destination);
    for (const det of [0, 7, -12]) {
      const o = C.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 43.65 * Math.pow(2, ((det / 1200) * 100) / 100);
      o.detune.value = det * 3;
      o.connect(f);
      o.start();
    }
    DREAD.droneG = g;
    DREAD.droneF = f;
  }
  // the drone tightens as it gets worse; when the danger ends it is cut dead, not faded
  if (DREAD.cutT > 0) {
    DREAD.cutT -= dt;
    DREAD.droneG.gain.setTargetAtTime(0, now, 0.01);
  } else {
    DREAD.droneG.gain.setTargetAtTime(0.11 * smooth(0.25, 0.9, k), now, 0.4);
    DREAD.droneF.frequency.setTargetAtTime(110 + 900 * k * k, now, 0.6);
  }
  // the music steps back and leaves the drone, the wind and the boat
  if (MU.nodes)
    MU.nodes.out.gain.setTargetAtTime(
      MU.vol * (1 - 0.9 * smooth(0.35, 0.75, k)) * (DREAD.cutT > 0 ? 0.2 : 1) * (1 - 0.55 * (typeof CINE !== 'undefined' ? CINE.hushK || 0 : 0)),
      now,
      DREAD.cutT > 0 ? 0.05 : 0.6
    );
  // the heartbeat: from 55 a minute up to 170
  if (k > 0.2 && DREAD.cutT <= 0) {
    DREAD.beatT -= dt;
    if (DREAD.beatT < 0) {
      const bpm = 55 + 115 * k + (typeof TER !== 'undefined' && TER.ph === 'rush' ? 15 : 0);
      DREAD.beatT = 60 / bpm;
      const v = (0.25 + 0.45 * k) * TUNE.heartVol;
      if (v > 0) {
        dreadThump(now + 0.02, 62, v);
        dreadThump(now + 0.2, 52, v * 0.7);
      }
      if (k > 0.7 && navigator.vibrate && Math.random() < 0.3)
        try {
          navigator.vibrate(25);
        } catch (e) {}
    }
  } else DREAD.beatT = 0.3;
  // the boat groans in a storm or when something has her
  if ((WX.stS > 0.4 || k > 0.5) && Math.random() < dt * (0.25 + 0.6 * k)) dreadCreak(0.05 + 0.12 * k);
}

// ---------- 1 + 2: what the lightning shows, and the inverted flash ----------
function dreadShape(kind) {
  if (DREAD.shapes[kind]) return DREAD.shapes[kind];
  const g = new THREE.Group(),
    M = new THREE.MeshBasicMaterial({ color: 0x06080c, fog: false });
  if (kind === 'arms') {
    for (let a = 0; a < 4; a++) {
      let parent = new THREE.Group();
      parent.position.set((a - 1.5) * 9 + Math.random() * 3, -2, Math.random() * 6);
      g.add(parent);
      const n = 12;
      for (let i = 0; i < n; i++) {
        const r = 2.2 * (1 - i / n) + 0.25,
          s = new THREE.Group();
        s.position.y = i ? 3 : 0;
        parent.add(s);
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 3.1, 6), M);
        c.position.y = 1.5;
        s.add(c);
        s.rotation.x = (0.05 + 0.32 * Math.pow(i / n, 1.5)) * (a % 2 ? 1 : -1);
        s.rotation.z = 0.08 * Math.sin(i + a);
        parent = s;
      }
    }
  } else if (kind === 'ship') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(30, 6, 8), M);
    hull.position.y = 1;
    g.add(hull);
    const st = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), M);
    st.position.set(-11, 6, 0);
    g.add(st);
    for (const [x, h] of [
      [-6, 26],
      [3, 30],
      [11, 20]
    ]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, h, 5), M);
      m.position.set(x, h / 2 + 3, 0);
      g.add(m);
      for (let s = 0; s < 3; s++) {
        const w = 10 - s * 2.5,
          sh = new THREE.Shape();
        sh.moveTo(-w / 2, 0);
        sh.lineTo(w / 2, 0);
        sh.lineTo((w / 2) * 0.7, -5);
        sh.lineTo(w * 0.1, -3.2);
        sh.lineTo((-w / 2) * 0.5, -5.6);
        sh.lineTo(-w / 2, -2);
        const sg = new THREE.Mesh(
          new THREE.ShapeGeometry(sh),
          new THREE.MeshBasicMaterial({ color: 0x06080c, fog: false, side: THREE.DoubleSide })
        );
        sg.position.set(x, h + 2 - s * 7, 0.8);
        g.add(sg);
      }
    }
  } else {
    const sh = new THREE.Shape();
    sh.moveTo(-14, 0);
    sh.quadraticCurveTo(-6, 2.5, 0, 14);
    sh.quadraticCurveTo(2, 6, 9, 0);
    sh.lineTo(-14, 0);
    const fin = new THREE.Mesh(
      new THREE.ShapeGeometry(sh),
      new THREE.MeshBasicMaterial({ color: 0x06080c, fog: false, side: THREE.DoubleSide })
    );
    g.add(fin);
    const back = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M);
    back.scale.set(34, 3.2, 7);
    back.rotation.y = Math.PI / 2;
    g.add(back);
    back.rotation.y = 0;
  }
  g.visible = false;
  g.traverse(o => {
    o.frustumCulled = false;
  });
  scene.add(g);
  DREAD.shapes[kind] = g;
  return g;
}
const _flash0 = flashNow;
flashNow = function () {
  _flash0();
  const near = FL;
  // the negative plate: one frame where everything is inverted, the bolt cut in white
  if (Math.random() < TUNE.negFlash) {
    const cv = renderer.domElement;
    const f0 = /invert/.test(cv.style.filter) ? '' : cv.style.filter;
    cv.style.filter = 'invert(1) grayscale(0.7) contrast(1.8)';
    setTimeout(() => {
      if (/invert/.test(cv.style.filter)) cv.style.filter = f0;
    }, 70);
  }
  // and sometimes the light shows you something that is not there when it goes
  const kr = ENC.cur && ENC.cur.k === 'kraken',
    ch = kr ? 0.8 : DREAD.kS > 0.4 ? 0.35 : TUNE.revealChance;
  if (Math.random() < ch) {
    const kinds = kr ? ['arms', 'arms', 'fin'] : ['ship', 'arms', 'fin', 'ship'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)],
      g = dreadShape(kind);
    const cd = new THREE.Vector3();
    camera.getWorldDirection(cd);
    const a = Math.atan2(cd.x, cd.z) + (Math.random() - 0.5) * 1.1,
      d = kind === 'ship' ? 150 + Math.random() * 80 : 70 + Math.random() * 60,
      x = camera.position.x + Math.sin(a) * d,
      z = camera.position.z + Math.cos(a) * d;
    g.position.set(x, seaY(x, z) - 0.5, z);
    g.rotation.y = a + Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    g.scale.setScalar(kind === 'ship' ? 1 : 0.9 + Math.random() * 0.4);
    g.visible = true;
    DREAD.reveal = { g, t: 0.22 };
  }
};

// ---------- 5: the great wave ----------
function dreadWaveMake() {
  const W = 210,
    NX = 42,
    PR = [
      [-22, -1],
      [-14, 1.2],
      [-8, 4.2],
      [-4, 8],
      [-1.5, 11.5],
      [0.5, 14],
      [2.5, 15.4],
      [4.6, 15.2],
      [6, 13.8],
      [6.4, 12.2],
      [5.6, 11.2]
    ],
    pos = [],
    colr = [],
    idx = [];
  const cDeep = new THREE.Color(0x173a52),
    cMid = new THREE.Color(0x2f7490),
    cHi = new THREE.Color(0x8fd0dc),
    cFoam = new THREE.Color(0xf4f6f2);
  for (let i = 0; i <= NX; i++) {
    const x = -W / 2 + (i * W) / NX,
      bend = -Math.pow(x / (W / 2), 2) * 24;
    for (let j = 0; j < PR.length; j++) {
      const [z, y] = PR[j],
        wob = 0.6 * Math.sin(x * 0.3 + j);
      pos.push(x, y * (1 - (0.12 * Math.abs(x)) / (W / 2)), z + bend + wob);
      const t = j / (PR.length - 1),
        c =
          t < 0.5
            ? cDeep.clone().lerp(cMid, t * 2)
            : t < 0.82
              ? cMid.clone().lerp(cHi, (t - 0.5) / 0.32)
              : cHi.clone().lerp(cFoam, (t - 0.82) / 0.18);
      colr.push(c.r, c.g, c.b);
    }
  }
  const N = PR.length;
  for (let i = 0; i < NX; i++)
    for (let j = 0; j < N - 1; j++) {
      const a = i * N + j,
        b = (i + 1) * N + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.frustumCulled = false;
  scene.add(m);
  return m;
}
function dreadWaveTick(dt) {
  const ST = WX.stS;
  DREAD.waveCd -= dt;
  if (!DREAD.wave && ST > 0.62 && DREAD.waveCd < 0 && CAP.t <= 0 && !ENC.cur) {
    if (typeof waveAllowed !== 'function' || waveAllowed()) dreadWaveStart();
    else DREAD.waveCd = 40;
  }
  dreadWaveMove(dt);
}
function dreadWaveStart() {
  {
    DREAD.waveCd = tuneR(TUNE.waveEvery);
    const a = B.h + Math.PI + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.4),
      dx = Math.sin(a),
      dz = Math.cos(a); // it rises off the bow, a little to one side, where you can see it coming
    const m = DREAD.waveM || (DREAD.waveM = dreadWaveMake());
    m.visible = false;
    DREAD.wave = {
      m,
      ox: B.x + dx * 140,
      oz: B.z + dz * 140,
      ux: -dx,
      uz: -dz,
      s: 0,
      d: 150,
      t: 0,
      done: false,
      roar: false
    };
    Object.assign(ROG, {
      on: true,
      ox: B.x + dx * 140,
      oz: B.z + dz * 140,
      ux: -dx,
      uz: -dz,
      s: 0,
      h: 0,
      w: 24,
      lw: 150
    });
    DREAD.waveK = typeof waveScale === 'function' ? waveScale() : 1;
    rogSync();
    sayNow('', 'A great wave is rising off the bow. Turn and meet it head on!');
    thunder(0.5, 0.3);
  }
}
function dreadWaveMove(dt) {
  const Wv = DREAD.wave;
  if (!Wv) return;
  Wv.t += dt;
  const sp = Wv.t < (Wv.lead || 5) ? 3 : 11;
  Wv.s += sp * dt;
  const x = Wv.ox + Wv.ux * Wv.s,
    z = Wv.oz + Wv.uz * Wv.s;
  Wv.d = (B.x - x) * Wv.ux + (B.z - z) * Wv.uz;
  Wv.m.visible = false;
  // the great wave is part of the sea now: it grows as it comes, the boat climbs it, it fades once it has passed
  ROG.s = Wv.s;
  ROG.h =
    (2 + 9.5 * Math.min(1, Wv.t / 7)) *
    (DREAD.waveK || 1) *
    (Wv.done ? Math.max(0, 1 - (Wv.t - Wv.tDone) / 3.5) : 1);
  rogSync();
  if (!Wv.roar && Wv.d < 70) {
    Wv.roar = true;
    thunder(0.9, 0.55);
    SHAKE = Math.max(SHAKE, 0.35);
  } // you hear it before it arrives
  if (Wv.d < 10 && Wv.d > 4 && !Wv.slow) {
    Wv.slow = true;
    DREAD.slowT = 1.3;
  } // a breath of slow motion as she meets it
  WSPR.emit = Wv.done ? 0 : smooth(120, 20, Wv.d);
  if (Wv.d < 26 && !Wv.done) DREAD.pullT = 0.45;
  if (Wv.d < 3 && !Wv.done) {
    Wv.done = true;
    Wv.tDone = Wv.t;
    const fx = -Math.sin(B.h),
      fz = -Math.cos(B.h),
      into = fx * -Wv.ux + fz * -Wv.uz;
    if (into > 0.55) {
      B.slam = 1;
      SHAKE = 1;
      B.speed *= 0.35;
      DREAD.tiltK = 0.25;
      dreadSheet(1);
      thud(1);
      say('', 'She climbs, and climbs, and drops off the back of it. Still afloat.');
      musicLift(1);
      DREAD.cutT = 4;
      setTimeout(() => {
        ping(523);
        setTimeout(() => ping(659), 160);
        setTimeout(() => ping(784), 320);
      }, 900);
    } else if (into > 0.15) {
      dreadSheet(1);
      B.knock = 3;
      B.speed *= 0.3;
      SHAKE = 1;
      thud(0.9);
      say(
        '',
        'She takes it on the shoulder, goes over on her side, and comes back up. Meet the next one bow-on.'
      );
    } else {
      dreadSheet(1);
      capsize('a great wave');
    }
  }
  if (Wv.done && Wv.t - Wv.tDone > 3.5) {
    Wv.m.visible = false;
    DREAD.wave = null;
    ROG.on = false;
    ROG.h = 0;
    rogSync();
    WSPR.emit = 0;
  }
}
window.__dread = DREAD;
window.__dreadWave = () => dreadWaveStart();

// ---------- 6: spray in streaks, and the sheet over the bow ----------
const DSPR = { n: MOBILE ? 60 : 110, q: [], m: null };
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(DSPR.n * 6), 3));
  DSPR.m = new THREE.LineSegments(
    g,
    new THREE.LineBasicMaterial({ color: 0xeef6f8, transparent: true, opacity: 0.8, fog: false })
  );
  DSPR.m.frustumCulled = false;
  DSPR.m.visible = false;
  scene.add(DSPR.m);
  for (let i = 0; i < DSPR.n; i++) DSPR.q.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, l: 0 });
}
function dreadSpray(dt) {
  const on = WX.stS > 0.3;
  DSPR.m.visible = on;
  if (!on) return;
  const P = DSPR.m.geometry.attributes.position,
    wx = WX.loc.wx,
    wz = WX.loc.wz,
    rate = WX.stS;
  DSPR.q.forEach((p, i) => {
    p.l -= dt;
    if (p.l <= 0) {
      if (Math.random() < rate * 0.5) {
        const a = Math.random() * TAU,
          r = 4 + Math.random() * 30;
        p.x = B.x + Math.cos(a) * r;
        p.z = B.z + Math.sin(a) * r;
        p.y = seaY(p.x, p.z) + 0.3;
        p.vx = wx * (10 + Math.random() * 10);
        p.vz = wz * (10 + Math.random() * 10);
        p.vy = 2 + Math.random() * 4;
        p.l = 0.5 + Math.random() * 0.7;
      } else {
        p.y = -99;
        p.l = 0.1;
      }
    } else {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.y += p.vy * dt;
      p.vy -= 9 * dt;
    }
    P.setXYZ(i * 2, p.x, p.y, p.z);
    P.setXYZ(i * 2 + 1, p.x - p.vx * 0.05, p.y - p.vy * 0.05, p.z - p.vz * 0.05);
  });
  P.needsUpdate = true;
}
const _sheet = (() => {
  const d = document.createElement('div');
  d.id = 'dreadSheet';
  document.body.appendChild(d);
  return d;
})();
function dreadSheet(v) {
  if (DREAD.sheetCd > 0 && v < 1) return;
  DREAD.sheetCd = 6; // (a whole sea over the bow now and then, not every few seconds)
  const d = _sheet;
  d.style.transition = 'none';
  d.style.opacity = String(0.35 + 0.3 * v);
  d.style.transform = 'translateY(-12%) scale(1.1)';
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      d.style.transition = 'opacity 1.1s ease-in, transform 1.1s ease-in';
      d.style.opacity = '0';
      d.style.transform = 'translateY(28%) scale(1.25)';
    })
  );
}

// ---------- 7: the camera, and the near miss ----------
const _warn0 = warnRing;
warnRing = function (x, z, r, fuse, col, cb) {
  return _warn0(x, z, r, fuse, col, hit => {
    if (!hit) {
      const d = Math.hypot(B.x - x, B.z - z) - r;
      if (d < 4.5) {
        DREAD.slowT = 0.9;
        DREAD.tiltK = 0.18 * (Math.random() < 0.5 ? -1 : 1);
        dreadWhoosh();
      }
    }
    if (hit) {
      DREAD.tiltK = 0.3 * (Math.random() < 0.5 ? -1 : 1);
      dreadSheet(0.8);
    }
    if (cb) cb(hit);
  });
};

function dreadWhoosh() {
  if (!AU.C) return;
  const C = AU.C,
    t = C.currentTime,
    s = C.createBufferSource();
  s.buffer = AU.buf;
  const f = C.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 2.5;
  f.frequency.setValueAtTime(300, t);
  f.frequency.exponentialRampToValueAtTime(2400, t + 0.35);
  f.frequency.exponentialRampToValueAtTime(200, t + 0.9);
  const g = C.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
  s.connect(f);
  f.connect(g);
  g.connect(C.destination);
  s.start(t);
  s.stop(t + 1);
}
// ---------- every frame ----------
let _slamPrev = 0,
  _kPrev = 0;
function dreadTick(dt) {
  const k = dreadLevel();
  DREAD.k = k;
  DREAD.kS += (k - DREAD.kS) * Math.min(1, dt * (k > DREAD.kS ? 1.5 : 0.8));
  // when the danger is over, cut it: the drone and the heart stop on the same beat
  if (_kPrev > 0.5 && k < 0.15) {
    DREAD.cutT = 2.5;
    DREAD.kS = 0;
  }
  _kPrev = k;
  if (DREAD.reveal) {
    DREAD.reveal.t -= dt;
    if (DREAD.reveal.t <= 0) {
      DREAD.reveal.g.visible = false;
      DREAD.reveal = null;
    }
  }
  DREAD.slowT -= dt / Math.max(DREAD.ts, 0.05);
  DREAD.ts += ((DREAD.slowT > 0 ? 0.35 : 1) - DREAD.ts) * Math.min(1, (dt * 10) / Math.max(DREAD.ts, 0.2));
  DREAD.tiltK *= Math.exp(-dt * 1.2);
  DREAD.tilt = DREAD.tiltK + smooth(0.45, 1, DREAD.kS) * 0.07 * Math.sin(time * 0.37);
  DREAD.shake = 0.3 * smooth(0.4, 1, DREAD.kS);
  const E = ENC.cur;
  if (E && E.k === 'kraken' && E.up > 0) DREAD.pullT = 0.5;
  DREAD.pull += (DREAD.pullT - DREAD.pull) * Math.min(1, dt * 1.5);
  DREAD.pullT = Math.max(0, DREAD.pullT - dt * 0.6);
  DREAD.sheetCd -= dt;
  if (B.slam > 0.95 && _slamPrev < 0.9 && (WX.stS > 0.3 || seaAmp > 2.6)) dreadSheet(0.6);
  _slamPrev = B.slam;
  dreadWaveTick(dt);
  dreadSpray(dt);
  dreadAudio(dt);
}
