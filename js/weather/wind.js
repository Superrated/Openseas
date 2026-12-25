// ---------- wind, gusts, mood ----------
const WIND = { wf: 0, ws: 0.6 },
  _fl2 = [0, 0];
const GUST = [0, 1, 2].map(() => ({ on: 0, x: 0, z: 0, r: 40, life: 0, T: 1 }));
let gustT = 6;
const hc = new Map(),
  HC = h => {
    let c = hc.get(h);
    if (!c) {
      c = new THREE.Color(h);
      hc.set(h, c);
    }
    return c;
  };
const newMood = () => {
  const m = {};
  MOOD_COL.forEach(k => (m[k] = new THREE.Color()));
  MOOD_NUM.forEach(k => (m[k] = 0));
  return m;
};
const _fl = new THREE.Color(0.82, 0.88, 1);
const MT = newMood(),
  MC = newMood();
let moodInit = false,
  DARK = 0;
function targetMood(x, z) {
  let b = D.moods[D.look.mood] || D.moods.day,
    b2 = null,
    bw = 0;
  if (D.wx.dayLen > 0) {
    let i = 0;
    while (i < CYC.length - 2 && WX.tod >= CYC[i + 1][0]) i++;
    b = D.moods[CYC[i][1]] || b;
    b2 = D.moods[CYC[i + 1][1]];
    bw = smooth(CYC[i][0], CYC[i + 1][0], WX.tod);
  }
  MOOD_COL.forEach(k => MT[k].copy(HC(b[k])));
  MOOD_NUM.forEach(k => (MT[k] = b[k]));
  if (b2 && bw > 0) {
    MOOD_COL.forEach(k => MT[k].lerp(HC(b2[k]), bw));
    MOOD_NUM.forEach(k => (MT[k] = lerp(MT[k], b2[k], bw)));
  }
  const nt = MT.stars; // (a place with a mood of its own keeps the night: round Inis Ceo it was day at midnight)
  for (const o of D.objs) {
    if (o.t !== 'mood') continue;
    const m = D.moods[o.mood];
    if (!m) continue;
    const w = smooth(o.r, o.r * 0.5, Math.hypot(x - o.x, z - o.z));
    if (w <= 0) continue;
    MOOD_COL.forEach(k => MT[k].lerp(nt > 0.05 && !(m.stars > 0.3) ? HC(m[k]).clone().multiplyScalar(lerp(1, 0.2, smooth(0.05, 0.8, nt))) : HC(m[k]), w));
    MOOD_NUM.forEach(k => (MT[k] = lerp(MT[k], k === 'stars' ? Math.max(m[k], nt * 0.75) : k === 'sun' ? Math.max(m[k], nt > 0.5 ? MT.sun : 0) : m[k], w)));
  }
  seaTint(x, z);
  // the weather overhead darkens or mists the scene (its wind and waves come from the wind field, not from the mood)
  const L = WX.loc,
    keepW = MT.wind,
    keepV = MT.wave,
    night = MT.stars;
  const wm = (m, w) => {
    if (!m || w <= 0.001) return;
    MOOD_COL.forEach(k => {
      const c = HC(m[k]);
      MT[k].lerp(night > 0.05 && (m === D.moods.mist || k !== 'fog') ? c.clone().multiplyScalar(lerp(1, m === D.moods.mist ? 0.2 : 0.45, smooth(0.05, 0.8, night))) : c, w); // (fog by night is dark: it was as bright as by day)
    });
    MT.fogDist = lerp(MT.fogDist, m.fogDist, w);
    MT.sun = lerp(MT.sun, m.sun, w);
    MT.stars = lerp(MT.stars, m.stars * 0, w);
  };
  wm(D.moods.storm, Math.min(1, smooth(0.05, 0.55, L.storm) * 0.97 + L.rain * 0.25));
  wm(D.moods.mist, L.fog * 0.95);
  MT.fogDist = lerp(MT.fogDist, Math.min(MT.fogDist, 300), L.rain * 0.6);
  MT.wind = keepW;
  MT.wave = keepV;
}
function applyMood(dt) {
  const k = moodInit ? Math.min(1, dt * 0.9) : 1;
  moodInit = true;
  MOOD_COL.forEach(c => MC[c].lerp(MT[c], k));
  MOOD_NUM.forEach(n => (MC[n] = lerp(MC[n], MT[n], k)));
  SU.uP0.value.copy(MC.dark);
  SU.uP1.value.copy(MC.sea1);
  SU.uP2.value.copy(MC.sea2);
  SU.uP3.value.copy(MC.sea3);
  SU.uP4.value.copy(MC.foam);
  SU.uFogC.value.copy(MC.fog);
  SU.uFogD.value = MC.fogDist;
  SU.uLines.value = D.look.lines;
  KU.uTop.value.copy(MC.skyTop);
  KU.uHor.value.copy(MC.skyHor).lerp(MC.fog, 0.5);
  KU.uSunA.value = MC.sun;
  KU.uStars.value = MC.stars;
  SU.uSunA.value = MC.sun;
  DARK = Math.max(MC.stars, 1 - MC.tint.g);
  if (STYLE === 2) {
    [SU.uP0.value, SU.uP1.value, SU.uP2.value, SU.uP3.value, KU.uTop.value].forEach(c =>
      c.offsetHSL(0, 0.14, 0)
    );
  } else if (STYLE === 1) {
    [SU.uP1.value, SU.uP2.value, SU.uP3.value].forEach(c => c.offsetHSL(0, -0.06, 0.01));
    SU.uFogD.value *= 0.85;
  }
  if (FL > 0.01) {
    const w = FL * 0.6;
    _fl.setRGB(0.82, 0.88, 1.0);
    [SU.uP1.value, SU.uP2.value, SU.uP3.value, KU.uTop.value, KU.uHor.value, SU.uFogC.value].forEach(c =>
      c.lerp(_fl, w)
    );
  }
  scene.fog.color.copy(MC.fog).lerp(_fl, FL * 0.5);
  scene.fog.near = MC.fogDist * 0.22;
  scene.fog.far = MC.fogDist;
  landMat.color.copy(MC.tint).multiplyScalar(1 + 1.6 * FL);
  treeMat.color.copy(landMat.color);
  groundMat.color.copy(landMat.color);
  GINK.uInk.value = STYLE === 0 ? 1 : 0.35;
  inkMat.color.setRGB(0.11, 0.1, 0.09).lerp(MC.fog, 0.15);
  cloudMat.color.copy(MC.tint).lerp(MC.fog, 0.2).multiplyScalar(0.85);
  SWAY.uT.value = time;
  SWAY.uW.value.set(WX.loc.wx, WX.loc.wz);
  // (by day the sun itself is a little warm and the shade a little cool: noon was white)
  sunL.color.copy(MC.tint);
  {
    const w = MC.sun * (1 - MC.stars);
    sunL.color.r *= 1 + 0.05 * w;
    sunL.color.b *= 1 - 0.13 * w;
  }
  ambL.color.copy(MC.tint);
  renderer.setClearColor(MC.fog);
  B.lamp.scale.setScalar(1 + 0.5 * Math.max(MC.stars, 1 - MC.tint.g));
}

// every sea has its own water and air: the colours of the mood are pulled toward the sea's own, keeping their brightness (so night stays night)
const SEA_TINT = {
  witch: {
    sea1: '#1c4640',
    sea2: '#2c6250',
    sea3: '#6c9a66',
    fog: '#b8a890',
    skyHor: '#c8b494',
    tint: '#e0d0a8'
  },
  drown: { sea1: '#13464e', sea2: '#1d6a70', sea3: '#4aa4a0', fog: '#9cc0bc', skyHor: '#a8ccc8' },
  murk: {
    sea1: '#3c4a4c',
    sea2: '#56686a',
    sea3: '#7d8e8c',
    fog: '#9aa4a2',
    skyHor: '#a8b0ae',
    skyTop: '#8a9698'
  },
  ember: {
    sea1: '#2a1c22',
    sea2: '#4a2a2a',
    sea3: '#8a4a3a',
    fog: '#b08a70',
    skyHor: '#d0a080',
    tint: '#ffb080',
    foam: '#ffc890'
  },
  sleep: { sea1: '#2a5a7a', sea2: '#5a8aaa', sea3: '#a8c8dc', fog: '#d8e4ea', skyHor: '#e4ecf0' },
  frost: {
    sea1: '#2a4a64',
    sea2: '#4a7a9a',
    sea3: '#9cc4d8',
    fog: '#dce8ee',
    skyHor: '#e8f0f4',
    tint: '#dce8ff',
    skyTop: '#9cc0dc',
    foam: '#ffffff'
  },
  mael: { sea1: '#1a1a2a', sea2: '#2a2a44', sea3: '#4a4a6a', fog: '#6a6a80', skyHor: '#7a7a90' }
};
const _tc = new THREE.Color(),
  lum = c => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
function seaTint(x, z) {
  if (typeof RCs !== 'function') return;
  const S0 = RCs();
  if (!S0.length) return;
  const md = {};
  for (const c of S0) {
    const d = Math.hypot(x - c.x, z - c.z);
    if (md[c.id] === undefined || d < md[c.id]) md[c.id] = d;
  }
  const C = Object.keys(md).map(id => ({ id }));
  let d0 = 1e18;
  const ds = C.map(c => {
    const d = md[c.id];
    if (d < d0) d0 = d;
    return d;
  });
  let tot = 0;
  const w = C.map((c, i) => {
    const v = Math.exp(-(ds[i] - d0) / 500);
    tot += v;
    return v;
  });
  const m = MZ(),
    dm = Math.hypot(x - m.x, z - m.z),
    wm = smooth(m.r * 1.8, m.r * 0.8, dm);
  for (const k of ['sea1', 'sea2', 'sea3', 'fog', 'skyHor', 'skyTop', 'tint', 'foam']) {
    let r = 0,
      g = 0,
      b = 0,
      sw = 0;
    C.forEach((c, i) => {
      const T = SEA_TINT[c.id];
      if (!T || !T[k]) return;
      _tc.set(T[k]);
      const f = w[i] / tot;
      r += _tc.r * f;
      g += _tc.g * f;
      b += _tc.b * f;
      sw += f;
    });
    if (wm > 0 && SEA_TINT.mael[k]) {
      _tc.set(SEA_TINT.mael[k]);
      r = r * (1 - wm) + _tc.r * wm;
      g = g * (1 - wm) + _tc.g * wm;
      b = b * (1 - wm) + _tc.b * wm;
      sw = sw * (1 - wm) + wm;
    }
    if (sw < 0.01) continue;
    _tc.setRGB(r / sw, g / sw, b / sw);
    const L0 = lum(MT[k]),
      L1 = lum(_tc) || 1e-3;
    _tc.multiplyScalar(Math.min(2.5, L0 / L1));
    MT[k].lerp(_tc, 0.72 * sw);
  }
}
