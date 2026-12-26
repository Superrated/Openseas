// =====================================================================
//  SMALL VOICES: the gulls, and all the small animals that used to go by without a sound.
//  Each is made live from one little recipe: how high it calls and how that bends, what the mouth lets through, how rough it is.
//   f: [[when 0..1, hertz], ...]   len: seconds   mouth: [[hertz, narrowness, level], ...]   rasp: [times a second, how deep]
//   air: how much breath is in it   n, gap: how often it says it   up: how much each next one is higher or lower
//  They call softly, seldom, and from where they are. To add one: a recipe in VOX, and in SVO_LIL which visitor says it.
// =====================================================================
const VOX = {
  puffin: { f: [[0, 175], [0.3, 205], [0.7, 150], [1, 168]], len: 0.75, mouth: [[520, 3, 1], [1150, 5, 0.5]], rasp: [23, 0.45], air: 0.08, n: 2, gap: 0.12, up: 0.9, v: 0.144 },
  crow: { f: [[0, 430], [0.25, 520], [1, 400]], len: 0.3, mouth: [[1150, 3, 1], [2300, 4, 0.7]], rasp: [74, 0.6], air: 0.35, n: 3, gap: 0.2, up: 0.98, v: 0.131 },
  raven: { f: [[0, 250], [0.3, 285], [1, 225]], len: 0.27, mouth: [[850, 3, 1], [1700, 4, 0.6]], rasp: [44, 0.65], air: 0.25, n: 2, gap: 0.16, up: 1, v: 0.126 },
  seal: { f: [[0, 270], [0.35, 410], [1, 250]], len: 0.36, mouth: [[560, 2.5, 1], [1300, 5, 0.35]], rasp: [31, 0.25], air: 0.2, n: 2, gap: 0.22, up: 0.94, v: 0.192 },
  otter: { wave: 'sine', f: [[0, 2300], [0.4, 3050], [1, 2150]], len: 0.11, mouth: null, air: 0.02, n: 4, gap: 0.09, up: 1.04, v: 0.044 },
  duck: { f: [[0, 215], [0.2, 250], [1, 205]], len: 0.16, mouth: [[950, 4, 1], [2150, 5, 0.8]], rasp: [0, 0], air: 0.1, n: 4, gap: 0.09, up: 0.95, fade: 0.8, v: 0.164 },
  duckling: { wave: 'sine', f: [[0, 3300], [0.5, 4200], [1, 3500]], len: 0.065, mouth: null, air: 0, n: 5, gap: 0.15, up: 1.01, v: 0.032 },
  turtle: { f: [[0, 90], [1, 70]], tone: 0, len: 1.3, mouth: [[620, 1.2, 1], [280, 1, 0.6]], air: 1, n: 1, v: 0.080, at: 0.4 },
  cat: { f: [[0, 430], [0.35, 690], [0.7, 640], [1, 430]], len: 0.62, mouth: [[820, 2.2, 1], [1750, 4, 0.7], [3000, 5, 0.2]], air: 0.05, n: 1, v: 0.102, at: 0.18 },
  mrrp: { f: [[0, 330], [0.6, 520], [1, 610]], len: 0.27, mouth: [[700, 2, 1], [1500, 4, 0.4]], rasp: [27, 0.7], air: 0.05, n: 1, v: 0.106 },
  purr: { f: [[0, 52], [1, 48]], tone: 0.5, len: 2.4, mouth: [[190, 1.2, 1], [420, 1.4, 0.5]], rasp: [25, 0.85], air: 0.7, n: 1, v: 0.093, at: 0.3 },
  dog: { f: [[0, 300], [0.15, 390], [1, 190]], len: 0.15, mouth: [[640, 2, 1], [1250, 3, 0.6]], rasp: [0, 0], air: 0.35, n: 2, gap: 0.17, up: 1.05, v: 0.158 },
  sheep: { f: [[0, 300], [0.15, 345], [0.8, 315], [1, 270]], len: 0.85, mouth: [[640, 3, 1], [1650, 5, 0.6], [2600, 6, 0.3]], rasp: [8.5, 0.55], shake: [8.5, 0.03], air: 0.06, n: 1, v: 0.154, at: 0.08 },
  penguin: { f: [[0, 235], [0.4, 330], [1, 260]], len: 0.3, mouth: [[720, 3, 1], [1700, 5, 0.6]], rasp: [38, 0.6], air: 0.15, n: 4, gap: 0.07, up: 1.06, v: 0.152 },
  bear: { f: [[0, 82], [0.4, 96], [1, 62]], len: 0.95, mouth: [[260, 1.5, 1], [620, 2.5, 0.6]], rasp: [19, 0.5], air: 0.8, n: 1, v: 0.150, at: 0.25 },
  snore: { f: [[0, 60], [1, 75]], tone: 0.3, len: 1.1, mouth: [[420, 2.5, 1], [900, 4, 0.35]], rasp: [21, 0.6], air: 0.8, n: 1, v: 0.229, at: 0.5 },
  whistlebreath: { wave: 'sine', f: [[0, 900], [1, 620]], len: 1.0, mouth: null, air: 0.05, n: 1, v: 0.016, at: 0.3 },
  lizard: { f: [[0, 1250], [1, 900]], len: 0.045, mouth: [[2100, 3, 1], [3600, 5, 0.5]], air: 0.4, n: 6, gap: 0.075, up: 0.98, v: 0.088 }
};
// say it. v 0..1 how loud, pan -1..1. Returns how long it takes
function voxSay(name, v, pan, at) {
  const C = SX.C,
    R = VOX[name];
  if (!C || !R || !(v > 0.01)) return 0;
  let t = C.currentTime + 0.02 + (at || 0);
  const t0 = t,
    tune = 0.94 + Math.random() * 0.12, // (no two of them are the same animal)
    out = C.createGain();
  out.gain.value = R.v * v;
  sxSend(out, pan || 0, 0.35);
  const n = R.n > 2 ? R.n - (Math.random() < 0.4 ? 1 : 0) : R.n;
  for (let k = 0; k < n; k++) {
    const len = R.len * (0.92 + 0.16 * Math.random()),
      q = tune * Math.pow(R.up || 1, k),
      env = C.createGain(),
      loud = Math.pow(R.fade || 0.95, k),
      a = Math.max(0.008, (R.at || 0.12) * len);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(loud, t + a);
    env.gain.setValueAtTime(loud, t + Math.max(a, len * 0.62));
    env.gain.exponentialRampToValueAtTime(0.0005, t + len);
    env.connect(out);
    // what comes out of the throat
    const pre = C.createGain(),
      stop = t + len + 0.03,
      run = o => (o.start(t), o.stop(stop));
    pre.gain.value = 1;
    if (R.tone !== 0) {
      const o = C.createOscillator(),
        g = C.createGain();
      o.type = R.wave || 'sawtooth';
      g.gain.value = R.tone || 1;
      R.f.forEach(([u, h], i) => (i ? o.frequency.linearRampToValueAtTime(h * q, t + u * len) : o.frequency.setValueAtTime(h * q, t)));
      if (R.shake) {
        const s = C.createOscillator(),
          sg = C.createGain();
        s.frequency.value = R.shake[0];
        sg.gain.value = R.f[0][1] * R.shake[1];
        s.connect(sg);
        sg.connect(o.frequency);
        run(s);
      }
      o.connect(g);
      g.connect(pre);
      run(o);
    }
    if (R.air && AU.buf) {
      const s = C.createBufferSource(),
        g = C.createGain();
      s.buffer = AU.buf;
      s.loop = true;
      g.gain.value = R.air;
      s.connect(g);
      g.connect(pre);
      s.start(t, Math.random());
      s.stop(stop);
    }
    // rough: it stutters many times a second
    let src = pre;
    if (R.rasp && R.rasp[0]) {
      const m = C.createGain(),
        s = C.createOscillator(),
        sg = C.createGain();
      m.gain.value = 1 - R.rasp[1] / 2;
      sg.gain.value = R.rasp[1] / 2;
      s.frequency.value = R.rasp[0] * (0.9 + 0.2 * Math.random());
      s.connect(sg);
      sg.connect(m.gain);
      run(s);
      pre.connect(m);
      src = m;
    }
    if (!R.mouth) src.connect(env);
    else
      for (const [h, Q, g] of R.mouth) {
        const f = C.createBiquadFilter(),
          fg = C.createGain();
        f.type = 'bandpass';
        f.Q.value = Q;
        // (the mouth opens and closes again: that is what makes it a word)
        f.frequency.setValueAtTime(h * 0.8, t);
        f.frequency.linearRampToValueAtTime(h * 1.08, t + len * 0.4);
        f.frequency.linearRampToValueAtTime(h * 0.75, t + len);
        fg.gain.value = g;
        src.connect(f);
        f.connect(fg);
        fg.connect(env);
      }
    t += len + (R.gap || 0) * (0.8 + 0.5 * Math.random());
  }
  return t - t0;
}
// ---------- who says what, and when ----------
// which: the voices, first is the one it opens with. near: how far off you hear it. every: seconds between
const SVO_LIL = {
  ducks: { say: ['duck', 'duckling', 'duckling'], near: 45, every: [2.5, 5] },
  seal: { say: ['seal'], near: 40, every: [5, 9] },
  otters: { say: ['otter'], near: 26, every: [7, 14] },
  turtle: { say: ['turtle'], near: 24, every: [8, 14] },
  sheep: { say: ['sheep'], near: 60, every: [3.5, 8] },
  heron: { say: ['snore', 'whistlebreath'], near: 24, every: [2.6, 3.4] },
  penguin: { say: ['penguin'], near: 45, every: [6, 12] },
  bear: { say: ['bear'], near: 60, every: [7, 13] },
  lizard: { say: ['lizard'], near: 26, every: [5, 10] },
  hatboat: { say: ['mrrp', 'purr'], near: 22, every: [5, 9] },
  broom: { say: ['cat'], near: 110, every: [6, 12] },
  // (the sheep that is only nearer every time you look: you hear it when you don't)
  islet: { say: ['sheep'], near: 75, every: [6, 12], if: V => voxBehind(V.x, V.z) }
};
const SVO = { k: null, t: 0, i: 0, ride: '', cat: 6, flock: 0, rav: 8 };
const _svD = new THREE.Vector3();
// (off to the side counts too: you are not looking at it)
const voxBehind = (x, z) => {
  camera.getWorldDirection(_svD);
  const dx = x - camera.position.x,
    dz = z - camera.position.z;
  return dx * _svD.x + dz * _svD.z < 0.5 * Math.hypot(dx, dz) * Math.hypot(_svD.x, _svD.z);
};
const rnd2 = ([a, b]) => a + Math.random() * (b - a);
function voxAt(name, x, z, range, k) {
  // (the side from the camera, how near from the boat: the camera hangs a good way behind)
  const d = Math.hypot(x - B.x, z - B.z);
  return voxSay(name, (k || 1) * clamp(1.15 - d / range, 0, 1), sxWhere(x, z, range).pan);
}
SEA_TICKS.push(dt => {
  if (!SX.C || (typeof CUT !== 'undefined' && CUT.on) || SIL.k) return;
  // the visitor of the moment
  const V = LIL.cur,
    Q = V && SVO_LIL[V.k];
  if (Q && V.L[0]) {
    const P = V.x === undefined ? V.L[0].position : V;
    if (SVO.k !== V) {
      SVO.k = V;
      SVO.t = 0.4;
      SVO.i = 0;
    }
    if (Math.hypot(P.x - B.x, P.z - B.z) < Q.near && (!Q.if || Q.if(V)) && (SVO.t -= dt) < 0) {
      SVO.t = rnd2(Q.every);
      voxAt(Q.say[SVO.i++ % Q.say.length], P.x, P.z, Q.near);
    }
  }
  // the passenger on your bow says something when it lands, and when it leaves
  const R = LIL.rider,
    st = R && R.on ? R.st : '';
  if (st !== SVO.ride) {
    if (st === 'sit' || (st === 'out' && SVO.ride === 'sit')) R.kind === 'gull' ? sxGull(0.03, 0) : voxAt(R.kind, R.p.x, R.p.z, 40, 0.8);
    SVO.ride = st;
  }
  // the cat at the end of the jetty
  const c = LIL.cat;
  if (c && c.visible && c.ok) {
    const d = Math.hypot(B.x - c.position.x, B.z - c.position.z);
    if (d < 34 && (SVO.cat -= dt) < 0) {
      SVO.cat = 12 + Math.random() * 16;
      voxAt(d < 12 && Math.random() < 0.5 ? 'purr' : Math.random() < 0.5 ? 'cat' : 'mrrp', c.position.x, c.position.z, 36);
    }
  }
  // the ravens round Ravnsey
  if (FRL.rv && FRL.rv.visible && (SVO.rav -= dt) < 0) {
    SVO.rav = 5 + Math.random() * 9;
    if (FRL.R) voxAt('raven', FRL.R.o.x + Math.random() * 40 - 20, FRL.R.o.z + Math.random() * 40 - 20, 330, 0.8);
  }
  // the gulls that dive on a shoal: you hear where the fish are
  if (SHOAL.g && SHOAL.g.visible && SHOAL.g.parent && (SVO.flock -= dt) < 0) {
    SVO.flock = 1.6 + Math.random() * 2.6;
    const w = sxWhere(SHOAL.g.position.x, SHOAL.g.position.z, 260);
    if (w.v > 0) sxGull(0.034 * w.v, w.pan);
  }
});
// a whole flock going up at once: gulls, or crows out of an empty house
{
  const _mu = momentUpdate;
  momentUpdate = function (dt) {
    const k = MOM.kind;
    if (MOM.g && SX.C && (k === 'gulls' || k === 'crows') && MOM.t < 5 && (MOM.cry = (MOM.t < 0.05 ? 0 : MOM.cry || 0) - dt) < 0) {
      MOM.cry = 0.35 + MOM.t * 0.3;
      const w = sxWhere(MOM.g.position.x, MOM.g.position.z, 260);
      if (w.v > 0) k === 'gulls' ? sxGull(0.03 * w.v, w.pan + Math.random() * 0.4 - 0.2) : voxSay('crow', 0.7 * w.v, w.pan + Math.random() * 0.4 - 0.2);
    }
    return _mu.apply(this, arguments);
  };
}
// Sigrun's dog says hello (the other harbours have their own ways), and Maud's cat does not get up for it
HB_ARRIVE.push(e => {
  const n = e.o.name;
  if (n === MAIN.frost) setTimeout(() => voxSay('dog', 0.8, -0.2), 500), setTimeout(() => voxSay('dog', 0.6, -0.2), 1500);
  if (n === MAIN.witch) setTimeout(() => voxSay('mrrp', 0.7, 0.2), 700);
});
