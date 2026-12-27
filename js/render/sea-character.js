// =====================================================================
//  SEA CHARACTER: each sea looks, moves and sounds like itself, not just a different colour.
//    The Kingdoms        clear and friendly: tidy regular waves, a steady wind, far bells ringing the hours
//    The Witch Waters    a long green-purple dusk even at noon, a big pale moon in the day sky, the wind that
//                        whispers round without warning, bats at dusk, fireflies, frogs and crickets
//    The Drowned Spires  flat grey overcast, a long slow swell from one side, the tide rising and falling on
//                        the spires, cormorants low over the water
//    The Murk            fog that opens and closes, the sun a pale coin, dead calms and sudden puffs, every
//                        sound close and muffled, no birds to see (only to hear)
//    The Ember Sea       an orange glow on the cloud bellies and the horizon, ash drifting down, short hot
//                        chop, a fitful wind, a rumble underfoot, crows
//    The Sleeping Sea    pastel dawn colours all day, light slow wind, slow white herons, motes drifting up,
//                        soft chimes
//    The Frozen Reach    a low sun all day and crisp clear air, the northern lights at night, a strong gusting
//                        cold wind and steeper seas, terns, diamond dust, ice cracking, wind in the rigging
//  Crossing into a sea: its name, softly, and a breath of its air.
//  Everything is blended by how far into each sea you are, so the borders change gradually.
// =====================================================================
const SEACH = { w: {}, k: {}, t: 0, dom: 'king', domT: 0, shown: null, tide: 0, gap: 1, whisper: null, sndT: {} };
const SEACH_IDS = ['king', 'witch', 'drown', 'murk', 'ember', 'sleep', 'frost'];
// how much of each sea is here (the same falloff the sea colours use)
function seaWeights(x, z, out) {
  for (const id of SEACH_IDS) out[id] = 0;
  if (typeof RCs !== 'function') {
    out.king = 1;
    return out;
  }
  const S0 = RCs();
  if (!S0.length) {
    out.king = 1;
    return out;
  }
  const md = {};
  for (const c of S0) {
    const d = Math.hypot(x - c.x, z - c.z);
    if (md[c.id] === undefined || d < md[c.id]) md[c.id] = d;
  }
  let d0 = 1e18;
  for (const id in md) d0 = Math.min(d0, md[id]);
  let tot = 0;
  for (const id in md) {
    if (!(id in out)) continue;
    const v = Math.exp(-(md[id] - d0) / 500);
    out[id] = v;
    tot += v;
  }
  for (const id of SEACH_IDS) out[id] = tot ? out[id] / tot : 0;
  return out;
}
const _scw = {};
const _scC = new THREE.Color();
const HX = s => _scC.set(s);

// ---------- 1. the light: the mood each sea fades toward ----------
{
  const _st = seaTint;
  seaTint = function (x, z) {
    _st.apply(this, arguments);
    const w = seaWeights(x, z, _scw),
      night = clamp(MT.stars, 0, 1),
      day = 1 - night;
    // the Kingdoms: clear air, a bright sun
    MT.fogDist *= 1 + 0.15 * w.king;
    MT.sun *= 1 + 0.1 * w.king;
    // the Witch Waters: the noon sky stays a dusk, green below and purple above
    if (w.witch > 0.01) {
      MT.skyTop.lerp(HX('#4a3860').multiplyScalar(0.6 + 0.4 * day), 0.75 * w.witch * day);
      MT.skyHor.lerp(HX('#b0a0a8'), 0.5 * w.witch * day);
      MT.fog.lerp(HX('#8a9a80'), 0.25 * w.witch * day);
      MT.sun *= 1 - 0.3 * w.witch;
    }
    // the Drowned Spires: a grey lid of cloud (what comes in under it: render/drown-light.js)
    if (w.drown > 0.01) {
      const g = HX('#7f8a92');
      MT.skyTop.lerp(g, 0.6 * w.drown * day);
      MT.skyHor.lerp(HX('#9aa3a8'), 0.4 * w.drown * day);
      MT.sun *= 1 - 0.1 * w.drown;
    }
    // the Murk: the fog breathes, opening and closing over a minute or so
    if (w.murk > 0.01) {
      MT.fogDist = lerp(MT.fogDist, lerp(typeof GD !== 'undefined' && GD.on ? 380 : 185, 400, SEACH.gap) + 330 * (typeof MLT === 'undefined' ? 0 : MLT.open), smooth(0.12, 0.45, w.murk)); // (it was clear weather with clouds; a horn that blows opens it: render/murk-light.js)
      MT.sun *= 1 - 0.5 * w.murk;
    }
    // the Ember Sea: a smoky orange air
    if (w.ember > 0.01) {
      MT.skyHor.lerp(HX('#c07050').multiplyScalar(0.55 + 0.45 * day), 0.35 * w.ember);
      MT.fog.lerp(HX('#9a6a58').multiplyScalar(0.5 + 0.5 * day), 0.3 * w.ember);
      MT.fogDist *= 1 - 0.2 * w.ember;
    }
    // the Sleeping Sea: a pastel dawn all day
    if (w.sleep > 0.01) {
      MT.skyTop.lerp(HX('#a898d4'), 0.7 * w.sleep * day);
      MT.skyHor.lerp(HX('#f4cfc0'), 0.65 * w.sleep * day);
      MT.fog.lerp(HX('#e6d8e4'), 0.35 * w.sleep * day);
      MT.tint.lerp(HX('#fff0e8'), 0.25 * w.sleep * day);
      MT.sun *= 1 - 0.15 * w.sleep;
    }
    // the Frozen Reach: crisp clear air, a low gold sun
    if (w.frost > 0.01) {
      MT.skyTop.lerp(HX('#6c9ccc'), 0.35 * w.frost * day);
      MT.tint.lerp(HX('#ffe6cc'), 0.22 * w.frost * day);
      MT.fogDist *= 1 + 0.25 * w.frost;
    }
  };
}

// ---------- 2. the waves: each sea's own mix of long swell and short chop (6 layers, longest first) ----------
const SEACH_WAVES = {
  king: [0.85, 0.9, 0.95, 0.95, 1, 1],
  witch: [0.9, 1, 1, 1.05, 1.1, 1.1],
  drown: [1.7, 1.25, 0.8, 0.7, 0.75, 0.85],
  murk: [0.6, 0.7, 0.8, 0.85, 0.9, 1],
  ember: [0.55, 0.8, 1.2, 1.45, 1.55, 1.35],
  sleep: [1.05, 0.9, 0.62, 0.42, 0.3, 0.25], // (glass, with a long slow breath in it)
  frost: [1.3, 1.25, 1.1, 1.05, 1, 1]
};
const SEACH_STEEP = { frost: 1.18, ember: 1.1, drown: 0.9 };
{
  const _ss = setSeaState;
  setSeaState = function (st, scale) {
    _ss.apply(this, arguments);
    const K = SEACH.k;
    if (!K.king && !K.witch && !K.drown && !K.murk && !K.ember && !K.sleep && !K.frost) return;
    let sum = 0,
      steep = 0;
    for (const id of SEACH_IDS) steep += (K[id] || 0) * (SEACH_STEEP[id] || 1);
    for (let i = 0; i < NW; i++) {
      let f = 0;
      for (const id of SEACH_IDS) f += (K[id] || 0) * SEACH_WAVES[id][i];
      const a = WV.a[i] * f;
      WV.a[i] = a;
      WV.d[i] = Math.min(a, ((0.9 + 0.35 * WV.sf) / (WV.k[i] * NW)) * steep);
      SU.uWa.value[i].set(a, WV.d[i]);
      sum += a;
    }
    WV.sum = sum;
    WV.big = WV.a[0] + WV.a[1];
    SU.uAmp.value = sum;
  };
}

// ---------- 3. the wind: steady at home, whispering in the Witch Waters, puffs in the Murk, gusts in the Frost ----------
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if ((typeof CRS !== 'undefined' && CRS.on) || LOG.cross || (typeof storyMoment === 'function' && storyMoment())) return;
    const K = SEACH.k,
      t = time;
    // the Witch Waters: now and then the wind swings round, as if something breathed on it, and swings back
    const W = SEACH.whisper;
    if (W) WIND.wf += W.a * smooth(0, 1.5, W.t) * (1 - smooth(4.5, 9.5, W.t)) * (K.witch || 0);
    // the Murk: dead calms and sudden puffs
    if (K.murk > 0.01) {
      const n = 0.5 + 0.5 * Math.sin(t * 0.071 + 1.3) * Math.sin(t * 0.029 + 0.4);
      WIND.ws *= 1 + K.murk * (0.35 + 0.9 * Math.pow(n, 1.6) - 0.65);
    }
    // the Ember Sea: hot and fitful
    if (K.ember > 0.01) {
      WIND.wf += K.ember * 0.22 * Math.sin(t * 0.21) * Math.sin(t * 0.057);
      WIND.ws *= 1 + K.ember * 0.12 * Math.sin(t * 0.9 + Math.sin(t * 0.3));
    }
    // the Sleeping Sea: a light, slow air
    if (K.sleep > 0.01) WIND.ws *= 1 - 0.25 * K.sleep;
    // the Frozen Reach: strong and cold, in hard gusts
    if (K.frost > 0.01) WIND.ws *= 1 + K.frost * (0.1 + 0.32 * Math.pow(Math.max(0, Math.sin(t * 0.4 + Math.sin(t * 0.13) * 2)), 6));
    // every sea: a calm never lasts. After 25 s without wind a light air comes back, and goes when the real wind returns
    // (a robot lay becalmed for 7.6 minutes of a voyage, 6.4 of them in the Sleeping Sea. What a scene asks for comes after this and still wins)
    {
      const C = SEACH.calm || (SEACH.calm = { t: 0, k: 0, at: t }),
        dt = Math.min(0.1, Math.max(0, t - C.at));
      C.at = t;
      C.t = WIND.ws < 0.3 && !B.anchor ? C.t + dt : Math.max(0, C.t - dt * 2);
      C.k += ((C.t > 25 ? 1 : 0) - C.k) * Math.min(1, dt * 0.25);
      WIND.ws = Math.max(WIND.ws, 0.36 * C.k);
    }
  };
}

// ---------- 4. the creatures: each sea's own birds ----------
const SEACH_BIRDS = {
  king: null,
  witch: { col: new THREE.Color('#1a1422'), colK: 0.92, night: true, speed: 1.6, jitter: 0.6, flap: 2.2, size: 0.7 }, // bats
  drown: { col: new THREE.Color('#1c2024'), colK: 0.85, low: 0.35, flap: 0.8, size: 1.05 }, // cormorants
  murk: { hide: true }, // (heard, never seen)
  ember: { col: new THREE.Color('#141010'), colK: 0.9, flap: 0.9, size: 1.1, speed: 0.8 }, // crows
  sleep: { col: new THREE.Color('#fbfaf6'), colK: 0.6, flap: 0.45, size: 1.35, speed: 0.55 }, // herons
  frost: { col: new THREE.Color('#ffffff'), colK: 0.7, flap: 1.6, size: 0.65, speed: 1.4 } // terns
};

// ---------- 5. things in the air: ash, fireflies, diamond dust, drifting motes ----------
const SEACH_P = (() => {
  const N = MOBILE ? 140 : 260;
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3),
    col = new Float32Array(N * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(
    g,
    dotCap(new THREE.PointsMaterial({ map: DROP_TEX, size: 0.35, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, fog: true }))
  );
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = 4;
  scene.add(m);
  const P = [];
  for (let i = 0; i < N; i++) P.push({ x: 0, y: -99, z: 0, ph: Math.random() * TAU, s: Math.random() });
  return { N, m, pos, col, P, kind: null };
})();
function seachParticles(dt) {
  const K = SEACH.k,
    dark = typeof DARK !== 'undefined' ? DARK : 0;
  // which: the strongest that wants to show here, now
  const want = [
    ['ember', K.ember || 0],
    ['witch', (K.witch || 0) * smooth(0.25, 0.55, dark)],
    ['frost', (K.frost || 0) * (1 - smooth(0.3, 0.6, dark))],
    ['sleep', K.sleep || 0],
    // (seed fluff on the wind, by day, when a shore of the Kingdoms is near)
    ['king', (K.king || 0) * (1 - smooth(0.2, 0.4, dark)) * (1 - Math.min(1, (WX.stS || 0) * 4 + (WX.loc.rain || 0) * 4)) * (typeof LOOK !== 'undefined' && LOOK.near && LOOK.near[0] ? smooth(420, 200, LOOK.near[0].d - LOOK.near[0].e.o.r) : 0) * 0.45]
  ].sort((a, b) => b[1] - a[1])[0];
  const S = SEACH_P,
    k = want[1];
  const kind = k > 0.25 ? want[0] : null;
  S.m.visible = !!kind && !(typeof CUT !== 'undefined' && CUT.on);
  if (!S.m.visible) return;
  if (kind !== S.kind) {
    S.kind = kind;
    for (const p of S.P) p.y = -99; // (respawn as the new kind)
    S.m.material.size = kind === 'witch' ? 0.45 : kind === 'frost' ? 0.18 : kind === 'sleep' ? 0.3 : kind === 'king' ? 0.2 : 0.3;
    S.m.material.blending = kind === 'witch' || kind === 'frost' ? THREE.AdditiveBlending : THREE.NormalBlending;
    S.m.material.needsUpdate = true;
  }
  const cx = camera.position.x,
    cz = camera.position.z,
    R = 46,
    wx = WX.loc ? WX.loc.wx || 0 : 0,
    wz = WX.loc ? WX.loc.wz || 0 : 0,
    t = time,
    dens = clamp((k - 0.25) / 0.5, 0, 1);
  // near the islands for fireflies
  let isl = null;
  if (kind === 'witch' && typeof LOOK !== 'undefined' && LOOK.near && LOOK.near[0] && LOOK.near[0].d < 400) isl = LOOK.near[0].e;
  for (let i = 0; i < S.N; i++) {
    const p = S.P[i],
      on = i < S.N * dens;
    let x = p.x,
      y = p.y,
      z = p.z;
    const out = Math.abs(x - cx) > R || Math.abs(z - cz) > R || y < -1 || y > 40;
    if (!on) {
      y = -99;
    } else if (out) {
      // respawn round the camera (upwind for things the wind carries)
      x = cx + (Math.random() * 2 - 1) * R;
      z = cz + (Math.random() * 2 - 1) * R;
      y = kind === 'ember' ? 6 + Math.random() * 26 : kind === 'witch' ? 0.8 + Math.random() * 5 : kind === 'frost' ? 0.5 + Math.random() * 12 : Math.random() * 6;
      if (kind === 'witch' && isl) {
        const a = Math.random() * TAU,
          d = isl.o.r * (0.8 + Math.random() * 0.5);
        x = isl.o.x + Math.cos(a) * d;
        z = isl.o.z + Math.sin(a) * d;
      }
    } else if (kind === 'ember') {
      // ash: drifting down with the wind, turning over
      x += (wx * 1.6 + Math.sin(t * 0.7 + p.ph) * 0.4) * dt;
      z += (wz * 1.6 + Math.cos(t * 0.6 + p.ph) * 0.4) * dt;
      y -= (0.6 + p.s * 0.6) * dt;
    } else if (kind === 'witch') {
      // fireflies: slow wandering loops
      x += Math.sin(t * 0.5 + p.ph) * 0.6 * dt;
      z += Math.cos(t * 0.43 + p.ph * 1.3) * 0.6 * dt;
      y += Math.sin(t * 0.8 + p.ph) * 0.25 * dt;
    } else if (kind === 'frost') {
      // diamond dust: fine ice glittering, blown along
      x += wx * 2.6 * dt;
      z += wz * 2.6 * dt;
      y += Math.sin(t * 2 + p.ph) * 0.2 * dt;
    } else if (kind === 'king') {
      // seeds under their little parachutes: they sail on the wind, sink, and are lifted again
      x += (wx * 2.2 + Math.sin(t * 0.8 + p.ph) * 0.5) * dt;
      z += (wz * 2.2 + Math.cos(t * 0.7 + p.ph) * 0.5) * dt;
      y += (0.45 * Math.sin(t * 0.6 + p.ph * 2) - 0.05) * dt;
    } else if (p.s > 0.55) {
      // the Sleeping Sea: petals, coming down as if they had all night
      x += (wx * 0.9 + Math.sin(t * 0.9 + p.ph) * 0.7) * dt;
      z += (wz * 0.9 + Math.cos(t * 0.75 + p.ph) * 0.7) * dt;
      y -= (0.22 + 0.16 * Math.sin(t * 1.3 + p.ph)) * dt;
    } else {
      // and motes rising very slowly
      y += (0.12 + p.s * 0.15) * dt;
      x += Math.sin(t * 0.2 + p.ph) * 0.15 * dt;
    }
    p.x = x;
    p.y = y;
    p.z = z;
    S.pos[i * 3] = x;
    S.pos[i * 3 + 1] = y;
    S.pos[i * 3 + 2] = z;
    let r, g, b;
    if (kind === 'ember') {
      const glow = p.s > 0.9 ? 0.6 + 0.4 * Math.sin(t * 3 + p.ph) : 0;
      r = 0.36 + glow * 0.64;
      g = 0.33 + glow * 0.22;
      b = 0.32 - glow * 0.2;
    } else if (kind === 'witch') {
      const bl = Math.max(0, Math.sin(t * (1.2 + p.s) + p.ph * 5)) ** 6;
      r = 0.75 * bl;
      g = 1.0 * bl;
      b = 0.3 * bl;
    } else if (kind === 'frost') {
      const sp = Math.max(0, Math.sin(t * 5 + p.ph * 9)) ** 12;
      r = g = b = 0.25 + 0.75 * sp;
    } else {
      const pet = kind === 'sleep' && p.s > 0.55;
      r = 1.0;
      g = pet ? 0.62 + 0.14 * Math.sin(t * 2.2 + p.ph) : kind === 'king' ? 0.99 : 0.92;
      b = pet ? 0.74 : 0.96;
    }
    S.col[i * 3] = r;
    S.col[i * 3 + 1] = g;
    S.col[i * 3 + 2] = b;
  }
  S.m.geometry.attributes.position.needsUpdate = true;
  S.m.geometry.attributes.color.needsUpdate = true;
}

// ---------- 6. sounds: each sea's own air ----------
function seachSounds(dt) {
  if (!AU.C || !SX.C || !SX.out) return;
  const K = SEACH.k,
    C = AU.C,
    now = C.currentTime,
    dark = typeof DARK !== 'undefined' ? DARK : 0,
    T = SEACH.sndT;
  const every = (key, min, max, fn) => {
    T[key] = (T[key] === undefined ? Math.random() * min : T[key]) - dt;
    if (T[key] < 0) {
      T[key] = min + Math.random() * (max - min);
      fn();
    }
  };
  // the Murk: the air closes in (everything muffled, a little more room on it)
  if (C.__air) C.__air.frequency.setTargetAtTime(lerp(20000, 1900, smooth(0.15, 0.85, K.murk || 0)), now, 1.5);
  if (typeof storyMoment === 'function' && storyMoment()) return;
  const near = typeof LOOK !== 'undefined' && LOOK.near && LOOK.near[0];
  // the Kingdoms: a church bell rings the hours on a lived-in island nearby
  if ((K.king || 0) > 0.5 && near && near.d < 900 && near.e.lab && near.e.lab.name && near.e.lab.name.life === 'Inhabited') {
    const hr = Math.floor(WX.tod * 24);
    if (SEACH.hr !== undefined && hr !== SEACH.hr && !SEACH.bells) {
      SEACH.bells = { n: ((hr + 11) % 12) + 1, t: 0, e: near.e };
    }
    SEACH.hr = hr;
  } else SEACH.hr = undefined;
  if (SEACH.bells) {
    const Bl = SEACH.bells;
    Bl.t -= dt;
    if (Bl.t < 0) {
      Bl.t = 2.2;
      const w = sxWhere(Bl.e.o.x, Bl.e.o.z, 1100);
      if (w.v > 0.02 && typeof sxBellAt === 'function') sxBellAt(0.035 * w.v, w.pan, 392);
      if (--Bl.n <= 0) SEACH.bells = null;
    }
  }
  // the Witch Waters at dusk and night, near land: crickets and frogs
  if ((K.witch || 0) > 0.5 && dark > 0.3 && near && near.d < 450) {
    const v = (1 - near.d / 450) * (K.witch || 0);
    every('cricket', 0.7, 2.2, () => seachChirp(v));
    every('frog', 3, 9, () => seachFrog(v));
  }
  // the Ember Sea: a rumble underfoot now and then
  if ((K.ember || 0) > 0.5) every('rumble', 14, 30, () => seachRumble(0.12 * K.ember));
  // the Sleeping Sea: soft chimes, far off
  if ((K.sleep || 0) > 0.5) every('chime', 9, 20, () => seachChime(0.035 * K.sleep));
  // the Frozen Reach: the ice cracking somewhere, and the wind singing in the rigging
  if ((K.frost || 0) > 0.5) every('crack', 10, 26, () => typeof feelCrack === 'function' && feelCrack(0.12 + Math.random() * 0.12));
  seachRigging(K.frost || 0, now);
  // the Murk: gulls you never see
  if ((K.murk || 0) > 0.5 && typeof sxGull === 'function') every('mgull', 12, 30, () => sxGull(0.03, Math.random() * 2 - 1));
}
// a cricket: three quick high chirps
function seachChirp(v) {
  const C = SX.C,
    t = C.currentTime,
    f = 4200 + Math.random() * 900,
    g = C.createGain(),
    o = C.createOscillator(),
    am = C.createOscillator(),
    amg = C.createGain();
  o.frequency.value = f;
  am.frequency.value = 55;
  amg.gain.value = 0.5;
  am.connect(amg);
  amg.connect(g.gain);
  g.gain.value = 0;
  for (let k = 0; k < 3; k++) {
    g.gain.setValueAtTime(0, t + k * 0.11);
    g.gain.linearRampToValueAtTime(0.012 * v, t + k * 0.11 + 0.01);
    g.gain.linearRampToValueAtTime(0, t + k * 0.11 + 0.06);
  }
  o.connect(g);
  o.start(t);
  am.start(t);
  o.stop(t + 0.4);
  am.stop(t + 0.4);
  sxSend(g, Math.random() * 1.6 - 0.8, 0.25);
}
// a frog: a low double croak
function seachFrog(v) {
  const C = SX.C,
    t = C.currentTime,
    g = C.createGain(),
    o = C.createOscillator(),
    f = C.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.value = 130 + Math.random() * 60;
  f.type = 'bandpass';
  f.frequency.value = 420;
  f.Q.value = 3;
  g.gain.value = 0;
  for (let k = 0; k < 2; k++) {
    const s = t + k * 0.16;
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(0.09 * v, s + 0.015); // (it was ten decibels under everything else)
    g.gain.exponentialRampToValueAtTime(0.0005, s + 0.11);
    o.frequency.setValueAtTime(o.frequency.value * (k ? 0.92 : 1), s);
  }
  o.connect(f);
  f.connect(g);
  o.start(t);
  o.stop(t + 0.4);
  sxSend(g, Math.random() * 1.6 - 0.8, 0.4);
}
// the Ember Sea: deep rumble (filtered noise, slow swell)
function seachRumble(v) {
  if (!SX.C) return; // (no sound yet)
  const C = SX.C,
    t = C.currentTime,
    src = C.createBufferSource(),
    f = C.createBiquadFilter(),
    g = C.createGain();
  src.buffer = sxNoise();
  src.loop = true;
  f.type = 'lowpass';
  f.frequency.value = 70;
  f.Q.value = 0.8;
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(v, t + 1.6);
  g.gain.linearRampToValueAtTime(v * 0.6, t + 3);
  g.gain.linearRampToValueAtTime(0, t + 5.5);
  src.connect(f);
  f.connect(g);
  src.start(t, Math.random() * 2);
  src.stop(t + 5.6);
  sxSend(g, 0, 0.2);
}
// the Sleeping Sea: a few soft high notes, far off
function seachChime(v) {
  if (typeof marimba !== 'function') return;
  const C = SX.C,
    t = C.currentTime,
    sc = [0, 2, 4, 7, 9],
    base = 84;
  const n = 2 + Math.floor(Math.random() * 3);
  for (let k = 0; k < n; k++) marimba(mtof(base + sc[Math.floor(Math.random() * sc.length)]), v, t + k * (0.35 + Math.random() * 0.3), Math.random() * 1.4 - 0.7, 0.6);
}
// the Frozen Reach: the wind singing in the rigging (a held whistle that rises with the wind)
function seachRigging(k, now) {
  const C = SX.C;
  if (!SEACH.rig) {
    if (k < 0.3) return;
    const o = C.createOscillator(),
      o2 = C.createOscillator(),
      g = C.createGain(),
      f = C.createBiquadFilter(),
      v = C.createOscillator(),
      vg = C.createGain();
    o.frequency.value = 880;
    o2.frequency.value = 1320;
    o2.detune.value = 8;
    v.frequency.value = 5;
    vg.gain.value = 14;
    v.connect(vg);
    vg.connect(o.frequency);
    vg.connect(o2.frequency);
    f.type = 'bandpass';
    f.frequency.value = 1100;
    f.Q.value = 2;
    g.gain.value = 0;
    o.connect(f);
    o2.connect(f);
    f.connect(g);
    o.start();
    o2.start();
    v.start();
    sxSend(g, 0, 0.3);
    SEACH.rig = { o, o2, g, v };
  }
  const R = SEACH.rig,
    ws = (WX.loc && WX.loc.ws) || WIND.ws || 0,
    on = smooth(0.3, 0.7, k) * smooth(0.75, 1.25, ws);
  R.g.gain.setTargetAtTime(0.006 * on, now, 0.8);
  R.o.frequency.setTargetAtTime(700 + 420 * ws, now, 0.6);
  R.o2.frequency.setTargetAtTime((700 + 420 * ws) * 1.5, now, 0.6);
  if (k < 0.05) {
    // gone from the Frost: let it die away, then stop
    R.g.gain.setTargetAtTime(0, now, 0.4);
    for (const n of [R.o, R.o2, R.v]) n.stop(now + 2);
    SEACH.rig = null;
  }
}
// the Witch Waters: the wind's whisper (a breath of filtered noise as the wind swings)
function seachWhisper(v) {
  if (!SX.C || !SX.out) return;
  const C = SX.C,
    t = C.currentTime,
    src = C.createBufferSource(),
    f = C.createBiquadFilter(),
    g = C.createGain();
  src.buffer = sxNoise();
  f.type = 'bandpass';
  f.Q.value = 6;
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(2400, t + 1.2);
  f.frequency.linearRampToValueAtTime(1300, t + 2.6);
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(v, t + 0.8);
  g.gain.linearRampToValueAtTime(0, t + 2.8);
  src.connect(f);
  f.connect(g);
  src.start(t, Math.random() * 2);
  src.stop(t + 3);
  sxSend(g, Math.random() * 1.6 - 0.8, 0.6);
}

// ---------- 7. crossing a border: the sea's name, softly, and a breath of its air ----------
function seachBorder(dt) {
  const K = SEACH.k;
  let dom = 'king',
    best = 0;
  for (const id of SEACH_IDS)
    if ((K[id] || 0) > best) {
      best = K[id];
      dom = id;
    }
  if (best < 0.7) return;
  if (dom !== SEACH.dom) {
    SEACH.dom = dom;
    SEACH.domT = 0;
  }
  SEACH.domT += dt;
  if (SEACH.shown === null) {
    SEACH.shown = dom; // (the sea you start in isn't announced)
    return;
  }
  if (SEACH.domT > 3 && SEACH.shown !== dom && seaOpen(dom) && !(typeof storyMoment === 'function' && storyMoment()) && !HBR.e) {
    SEACH.shown = dom;
    const el = $('seaName') || seachNameEl();
    el.textContent = SEA_NAME[dom] || '';
    el.style.transition = 'none';
    el.style.opacity = 0;
    el.style.letterSpacing = '0.32em';
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.style.transition = 'opacity 1.6s ease, letter-spacing 5s ease';
        el.style.opacity = 0.85;
        el.style.letterSpacing = '0.42em';
        setTimeout(() => {
          el.style.transition = 'opacity 2.2s ease';
          el.style.opacity = 0;
        }, 3600);
      })
    );
    // a soft swell of air as you come in
    if (SX.C && SX.out) {
      const C = SX.C,
        t = C.currentTime,
        src = C.createBufferSource(),
        f = C.createBiquadFilter(),
        g = C.createGain();
      src.buffer = sxNoise();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(300, t);
      f.frequency.linearRampToValueAtTime(2200, t + 2);
      f.frequency.linearRampToValueAtTime(500, t + 4.5);
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.05, t + 1.8);
      g.gain.linearRampToValueAtTime(0, t + 4.6);
      src.connect(f);
      f.connect(g);
      src.start(t);
      src.stop(t + 4.7);
      sxSend(g, 0, 0.8);
    }
  }
}
function seachNameEl() {
  const el = document.createElement('div');
  el.id = 'seaName';
  el.style.cssText =
    "position:fixed;left:0;right:0;top:30%;text-align:center;pointer-events:none;z-index:6;opacity:0;color:#f4ecd8;font:22px 'IM Fell English',Georgia,serif;font-variant:small-caps;text-shadow:0 1px 12px rgba(0,0,0,.55)";
  document.body.append(el);
  return el;
}

// ---------- every frame ----------
SEA_TICKS.push(dt => {
  // where we are: worked out four times a second, eased so borders blend over ten seconds or so
  SEACH.t -= dt;
  if (SEACH.t < 0) {
    SEACH.t = 0.25;
    seaWeights(B.x, B.z, SEACH.w);
  }
  const ease = Math.min(1, dt * 0.25);
  for (const id of SEACH_IDS) SEACH.k[id] = (SEACH.k[id] === undefined ? SEACH.w[id] : SEACH.k[id]) + ((SEACH.w[id] || 0) - (SEACH.k[id] || 0)) * ease;
  const K = SEACH.k,
    night = clamp(MC.stars || 0, 0, 1),
    day = 1 - night;
  // the Murk's fog breathing open and closed
  SEACH.gap = 0.5 + 0.5 * Math.sin(time * 0.09 + Math.sin(time * 0.031) * 2);
  // the Drowned Spires' tide (a two-and-a-half-minute tide, for a game)
  SEACH.tide = -1.4 + 1.4 * Math.sin((time * TAU) / 150);
  // the sky
  KU.uAur.value = (K.frost || 0) * (1 - smooth(0.05, 0.5, K.sleep || 0)) * smooth(0.35, 0.75, night) * (1 - Math.min(1, KU.uCover.value * 2.2));
  KU.uDayMoon.value = smooth(0.25, 0.75, K.witch || 0) * smooth(0.3, 0.7, day) * (1 - Math.min(1, KU.uCover.value * 1.6));
  KU.uGlow.value.set(1, 0.42, 0.2, (K.ember || 0) * (0.45 + 0.55 * night));
  KU.uPale.value = (K.murk || 0) * day;
  KU.uOver.value = 0.3 * (K.drown || 0) * (typeof DLT === 'undefined' ? 1 : 1 - 0.9 * DLT.day) + 0.15 * (K.murk || 0) - 0.06 * (K.king || 0); // (a heavy grey lid over the Spires; fair-weather puffs at home)
  // the Frozen Reach: the sun never climbs high
  if ((K.frost || 0) > 0.01 && KU.uSun.value.y > 0) {
    const s = KU.uSun.value,
      el = Math.asin(clamp(s.y, -1, 1)),
      el2 = lerp(el, Math.min(el, 0.13), K.frost),
      h = Math.hypot(s.x, s.z) || 1,
      c = Math.cos(el2);
    s.set((s.x / h) * c, Math.sin(el2), (s.z / h) * c);
    SU.uSun.value.copy(s);
  }
  // the Sleeping Sea: it is always early; the sun has only just come up
  if ((K.sleep || 0) > 0.01 && KU.uSun.value.y > 0) {
    const s = KU.uSun.value,
      el = Math.asin(clamp(s.y, -1, 1)),
      el2 = lerp(el, Math.min(el, 0.3), K.sleep),
      h = Math.hypot(s.x, s.z) || 1,
      c = Math.cos(el2);
    s.set((s.x / h) * c, Math.sin(el2), (s.z / h) * c);
    SU.uSun.value.copy(s);
  }
  // the Witch Waters: the wind whispers round
  if ((K.witch || 0) > 0.5) {
    if (!SEACH.whisper) {
      SEACH.wT = (SEACH.wT === undefined ? 20 + Math.random() * 20 : SEACH.wT) - dt;
      if (SEACH.wT < 0) {
        SEACH.whisper = { a: (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.25), t: 0 };
        seachWhisper(0.05);
        if (!LOG.hintWhisper) {
          LOG.hintWhisper = 1;
          hint('the wind whispers round here · it swings, and swings back');
        }
      }
    }
  }
  if (SEACH.whisper) {
    SEACH.whisper.t += dt;
    if (SEACH.whisper.t > 10) {
      SEACH.whisper = null;
      SEACH.wT = 25 + Math.random() * 30;
    }
  }
  // the birds
  let bk = null,
    bw = 0;
  for (const id of SEACH_IDS)
    if ((K[id] || 0) > bw) {
      bw = K[id];
      bk = id;
    }
  LGULL.sk = bw > 0.6 ? SEACH_BIRDS[bk] : null;
  seachParticles(dt);
  seachSounds(dt);
  seachBorder(dt);
});
