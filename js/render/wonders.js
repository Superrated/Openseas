// =====================================================================
//  WONDERS: the big pictures. Each is a few numbers a frame; the work is done in shaders that were already running.
//    the land       golden on one side and violet on the other at sunset; blue outlines far away; surf at its foot  (render/lowpoly.js)
//    towns          a warm glow over every harbour with people in it, after dark
//    lighthouses    a soft lamp that flares when the beam comes round to you; the beam no longer shows its round end
//    the camera     low and close when she flies, high and wide in a calm, up at a big wave when it comes
//    the sail       every sea you finish paints its sign on it
//    rings of light the whistle, out over the water; and the answer, coming in                                       (render/sea.js uRing)
//    a sea of stars the Sleeping Sea by night: the sky lies in the water                                             (uMir, uMilk)
//    something big  goes by underneath, now and then, far from land. The kraken is under you before it strikes        (uGia, uKr)
//    first light    a wave of light over an island the first time you come near its harbour                           (lowpoly.js uFl)
//  The round world is in renderer.js (CURVE).
// =====================================================================
saveDefaults({ lit: {} });
const CLSH = { k: 0 }; // how much of a cloud's shadow the boat is in
const WNDR = { halo: [], t: 0, ring: [{ t: 9, T: 1 }, { t: 9, T: 1 }], gia: null, giaCd: 260, fl: null, life: {} };
// ---------- the camera ----------
const CAMA = { d: 1, h: 1, y: 0, a: 0, still: 0, q: 0, sd: 1 };
function camActs(dt) {
  const sp = B.speed || 0,
    dock = typeof DOCK !== 'undefined' && DOCK.on;
  CAMA.still = sp < 1.3 && !dock ? CAMA.still + dt : 0;
  const fast = smooth(6, 12.5, sp) * (dock ? 0 : 1) * (1 - 0.9 * Math.min(1, WX.stS || 0)),
    calm = smooth(4, 11, CAMA.still) * (1 - Math.min(1, (WX.stS || 0) * 2)) * (typeof FSH !== 'undefined' && FSH.state !== 'off' ? 0.3 : 1);
  let up = 0;
  if (ROG.on && ROG.h > 1) {
    const q = (B.x - ROG.ox) * ROG.ux + (B.z - ROG.oz) * ROG.uz - ROG.s; // (how far off the ridge is)
    up = smooth(190, 40, Math.abs(q)) * Math.min(1, ROG.h / 9);
  }
  const k = Math.min(1, dt * 0.55),
    go = (p, v, s) => (CAMA[p] += (v - CAMA[p]) * Math.min(1, k * (s || 1)));
  const gi = WNDR.gia ? SU.uGia.value.w : KRU.on ? KRU.k * (KRU.t < 6.5 ? 1 : 0.6) : 0; // (up, to see what goes by underneath)
  go('d', 1 - 0.08 * fast * (1 - gi) + Math.max(0.32 * calm, 0.45 * gi));
  go('h', 1 - 0.24 * fast * (1 - gi) + Math.max(0.6 * calm, 1.5 * gi) - 0.25 * up);
  go('y', 0.75 * fast + 5.5 * up, up > 0.1 ? 3 : 1);
  go('a', 3 * fast);
  // never dead astern: she is seen a little from her windward quarter, so the sail shows its whole shape. Through a tack it swings
  // over to the other side by itself, without hurry
  if (Math.abs(B.boom || 0) > 0.12) CAMA.sd = B.boom > 0 ? -1 : 1;
  const side = dock || (typeof GD !== 'undefined' && GD.on) ? 0 : 0.25 * CAMA.sd * (1 - 0.7 * Math.min(1, WX.stS || 0));
  CAMA.q += (side - CAMA.q) * Math.min(1, dt * 0.8);
}
// ---------- towns after dark ----------
const wnLives = e => (WNDR.life[e.o.name] === undefined ? (WNDR.life[e.o.name] = e.o.main || LAB.lifeOf(e.o) === 'Inhabited') : WNDR.life[e.o.name]);
for (let i = 0; i < 3; i++) {
  const g = gdGlow(0xff9a48, 1);
  g.material.fog = false;
  g.visible = false;
  g.renderOrder = 6;
  scene.add(g);
  WNDR.halo.push(g);
}
// ---------- the lamps of the lighthouses ----------
{
  const _nl = navLight;
  navLight = function (L) {
    const had = !!L.g;
    _nl.apply(this, arguments);
    if (had || !L.g) return;
    // seen along its length a beam is a round disc: the closer you look down it, the less of it there is
    if (!NAVL.cm.userData.soft) beamSoft(NAVL.cm, 'y');
    const s = gdGlow(0xffe2a0, 10);
    s.material.fog = false;
    L.g.add(s);
    L.fl = s;
  };
}
function lampFlares() {
  if (DARK < 0.35) return;
  for (const L of NAV.lights) {
    if (!L.fl || !L.g.visible) continue;
    const dx = camera.position.x - L.x,
      dz = camera.position.z - L.z,
      d = Math.hypot(dx, dz) || 1,
      th = L.g.rotation.y,
      al = Math.abs((dx * Math.cos(th) - dz * Math.sin(th)) / d),
      f = Math.pow(al, 90) * smooth(1800, 500, d);
    L.fl.material.opacity = Math.min(1, 0.5 + 0.7 * f);
    L.fl.scale.setScalar((9 + 0.012 * d) * (1 + 3.2 * f));
  }
}
// ---------- the signs on the sail ----------
const SIGN = { c: document.createElement('canvas'), k: '-' };
SIGN.c.width = SIGN.c.height = 512;
SIGN.tex = new THREE.CanvasTexture(SIGN.c);
SIGN.tex.colorSpace = THREE.SRGBColorSpace;
SIGN.tex.anisotropy = 4;
// each drawn in a box from -1 to 1, y down, with a fat brush. [across the sail, up the sail, colour, drawing]
const SIGNS = {
  king: [0.24, 0.17, '#8e3a28', x => { x.moveTo(-0.8, 0.55); x.lineTo(-0.9, -0.45); x.lineTo(-0.4, 0.05); x.lineTo(0, -0.7); x.lineTo(0.4, 0.05); x.lineTo(0.9, -0.45); x.lineTo(0.8, 0.55); x.closePath(); }],
  witch: [0.52, 0.15, '#3f6b4a', x => { x.moveTo(-0.45, -0.35); x.lineTo(-0.55, 0.6); x.lineTo(0.55, 0.6); x.lineTo(0.45, -0.35); x.closePath(); x.moveTo(-0.3, -0.4); x.quadraticCurveTo(0, -1.15, 0.3, -0.4); x.moveTo(0, 0.4); x.quadraticCurveTo(-0.32, 0.15, 0, -0.22); x.quadraticCurveTo(0.32, 0.15, 0, 0.4); }],
  drown: [0.79, 0.18, '#8a6a24', x => { x.moveTo(-0.75, 0.45); x.quadraticCurveTo(-0.45, 0.2, -0.45, -0.2); x.quadraticCurveTo(-0.4, -0.75, 0, -0.75); x.quadraticCurveTo(0.4, -0.75, 0.45, -0.2); x.quadraticCurveTo(0.45, 0.2, 0.75, 0.45); x.closePath(); x.moveTo(0.16, 0.66); x.arc(0, 0.66, 0.16, 0, TAU); }],
  murk: [0.27, 0.34, '#37424e', x => { x.moveTo(-0.9, 0.3); x.quadraticCurveTo(0, 0.95, 0.9, 0.3); x.closePath(); x.moveTo(0, 0.25); x.lineTo(0, -0.85); x.moveTo(0.05, -0.8); x.quadraticCurveTo(0.7, -0.4, 0.55, 0.12); x.lineTo(0.05, 0.12); x.moveTo(-0.08, -0.6); x.lineTo(-0.6, 0.12); x.lineTo(-0.08, 0.12); }],
  ember: [0.64, 0.33, '#b04a22', x => { x.moveTo(0, 0.8); x.quadraticCurveTo(-0.85, 0.5, -0.5, -0.1); x.quadraticCurveTo(-0.3, 0.1, -0.22, 0.0); x.quadraticCurveTo(-0.35, -0.6, 0.12, -0.95); x.quadraticCurveTo(0.05, -0.4, 0.42, -0.2); x.quadraticCurveTo(0.9, 0.35, 0, 0.8); }],
  sleep: [0.3, 0.5, '#4a4f86', x => { x.arc(0, 0, 0.75, 0.55, 5.1); x.quadraticCurveTo(-0.35, 0.02, 0.64, 0.4); }],
  frost: [0.66, 0.49, '#3f6f8a', x => { for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, c = Math.cos(a), s = Math.sin(a); x.moveTo(0, 0); x.lineTo(c * 0.85, s * 0.85); x.moveTo(c * 0.5 - s * 0.22, s * 0.5 + c * 0.22); x.lineTo(c * 0.62, s * 0.62); x.lineTo(c * 0.5 + s * 0.22, s * 0.5 - c * 0.22); } }],
  wren: [0.42, 0.68, '#8e3a28', x => { x.moveTo(-0.95, -0.1); x.quadraticCurveTo(-0.5, -0.6, -0.1, -0.25); x.quadraticCurveTo(0.4, -0.2, 0.55, 0.15); x.lineTo(0.95, -0.5); x.lineTo(0.8, 0.25); x.quadraticCurveTo(0.35, 0.75, -0.25, 0.5); x.quadraticCurveTo(-0.65, 0.3, -0.6, 0.02); x.closePath(); }]
};
function signsPaint() {
  const has = Object.keys(SIGNS).filter(s => (s === 'king' ? LOG.vane && LOG.vane.won : s === 'wren' ? LOG.story.wren : LOG.guard[s])),
    pir = pirateOn(),
    k = has.join() + (pir ? '|' + LOG.ship.sail : '');
  if (k === SIGN.k) return;
  SIGN.k = k;
  const x = SIGN.c.getContext('2d');
  // (the pirate sloop has a cloth of her own, with holes in it: boat/pirate-gear.js)
  if (B.sailMat.alphaTest !== (pir ? 0.5 : 0)) {
    B.sailMat.alphaTest = pir ? 0.5 : 0;
    B.sailMat.needsUpdate = true;
  }
  if (pir) {
    pirateCloth(x, has);
    SIGN.tex.needsUpdate = true;
    return;
  }
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 512, 512);
  // the seams between the cloths, with their stitches, and the marks of years: a tide line of salt over the foot, a rust run or two under the battens
  for (let j = 1; j < 6; j++) {
    const X = (j / 6) * 512;
    x.fillStyle = 'rgba(120,84,48,.34)';
    x.fillRect(X - 3.2, 0, 1.6, 512);
    x.fillRect(X + 2.2, 0, 1.6, 512);
    x.fillStyle = 'rgba(96,62,34,.60)';
    for (let y = 4; y < 512; y += 8) x.fillRect(X - 1.6, y, 3.6, 1.7);
  }
  x.fillStyle = 'rgba(150,120,80,.16)';
  x.beginPath();
  x.moveTo(0, 512);
  for (let q = 0; q <= 16; q++) x.lineTo(q * 32, 472 + 9 * Math.sin(q * 1.7) + 6 * Math.sin(q * 3.1));
  x.lineTo(512, 512);
  x.fill();
  let sd = 11;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (const s of has) {
    const [v, u, col, f] = SIGNS[s],
      W = 2.42 * (1 - u) * (1 + 0.5 * u * (1 - 0.35 * u)) + 0.12 * u, // (how wide the sail is up there, in metres: play/sail-cloth.js)
      m = s === 'wren' ? 0.34 : 0.3;
    x.save();
    x.translate(v * 512, (1 - u) * 512);
    x.scale((m / W) * 512, (m / 5.15) * 512);
    x.rotate((rnd() - 0.5) * 0.24);
    x.beginPath();
    f(x);
    x.globalAlpha = 0.82;
    x.strokeStyle = x.fillStyle = col;
    x.lineWidth = 0.17;
    x.lineJoin = x.lineCap = 'round';
    x.stroke();
    if (s !== 'frost') {
      x.globalAlpha = 0.42;
      x.fill('evenodd');
    }
    // years of weather
    x.globalAlpha = 0.55;
    x.fillStyle = '#fff';
    for (let q = 0; q < 34; q++) {
      x.beginPath();
      x.arc(rnd() * 2.4 - 1.2, rnd() * 2.4 - 1.2, 0.02 + rnd() * 0.055, 0, TAU);
      x.fill();
    }
    x.restore();
  }
  SIGN.tex.needsUpdate = true;
}
signsPaint();
// (the sail was sewn before this file was read: its cloth takes the picture now)
B.sailMat.map = SIGN.tex;
B.sailMat.needsUpdate = true;
// ---------- rings of light ----------
// i 0: yours, going out. 1: hers, coming in
function ringGo(i, r0, r1, T, k) {
  Object.assign(WNDR.ring[i], { t: 0, T, r0, r1, k: k || 1 });
}
{
  const _p = whPlay;
  whPlay = function () {
    const b = WHI.busy;
    _p.apply(this, arguments);
    if (!(b > 0) && WHI.busy > 0) ringGo(0, 2, 135, 5.2, 0.85);
  };
}
function ringsTick(dt) {
  WNDR.ring.forEach((R, i) => {
    const U = SU.uRing.value[i];
    if (R.t >= R.T) {
      U.w = 0;
      return;
    }
    R.t += dt;
    const f = Math.min(1, R.t / R.T);
    U.set(B.x, B.z, R.r0 + (R.r1 - R.r0) * (i ? 1 - Math.pow(1 - f, 1.4) : Math.pow(f, 0.8)), R.k * (i ? Math.min(1, f * 5) * smooth(1, 0.9, f) : smooth(1, 0.45, f)));
  });
}
// ---------- something very big ----------
function giantTick(dt) {
  const U = SU.uGia.value;
  if (krakenUnder(dt, U)) return;
  const G = WNDR.gia;
  if (!G) {
    U.w = 0;
    WNDR.giaCd -= dt;
    if (WNDR.giaCd > 0) return;
    if (LOG.open < 2 || dirBusy() || B.speed < 2 || LOG.story.end || ISL.some(e => Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 380)) return (WNDR.giaCd = 20);
    giantGo();
    return;
  }
  G.t += dt;
  const v = G.v;
  G.x -= Math.sin(G.h) * v * dt;
  G.z -= Math.cos(G.h) * v * dt;
  const a = (G.x - B.x) * -Math.sin(G.h) + (G.z - B.z) * -Math.cos(G.h); // (how far past you it is)
  U.set(G.x, G.z, G.h, Math.min(1, G.t / 5) * smooth(150, 70, a));
  if (!G.said && a > -35) {
    G.said = 1;
    const t = onceLine('giant', LINES.sec['meet.giant'] || []);
    if (t) say('', t);
    cineSfx('groan', 0.16);
    cineHush(0.6, 5);
  }
  if (a > 170 || G.t > 70) {
    WNDR.gia = null;
    WNDR.giaCd = 520 + Math.random() * 420;
  }
}
// the kraken is there before you see it: a shadow comes up from behind, right under the boat, and opens its eyes. All through the fight
// it goes round under you, and the arm that will strike reaches out first. When it is over it sinks: smaller, fainter, gone
const KRU = { x: 0, z: 0, h: 0, k: 0, eye: 0, reach: 0, ra: 0, on: null };
function krakenUnder(dt, U) {
  const E = ENC.cur && ENC.cur.k === 'kraken' ? ENC.cur : null,
    V = SU.uKr.value,
    ease = (a, b, r) => a + (b - a) * Math.min(1, dt * r);
  if (E && KRU.on !== E) {
    KRU.on = E;
    WNDR.gia = null;
    Object.assign(KRU, { x: B.x + Math.sin(B.h) * 62, z: B.z + Math.cos(B.h) * 62, h: B.h, k: 0, eye: 0, reach: 0, t: 0, saw: 0 });
    cineSfx('groan', 0.2);
    cineHush(0.7, 6);
  }
  if (!E && KRU.k <= 0.01) {
    V.x = 0;
    KRU.on = null;
    return false;
  }
  if (E) {
    KRU.t += dt;
    KRU.k = Math.min(1, KRU.k + dt / 3);
    const near = KRU.t < 6.5,
      tx = near ? B.x : E.up > 0 ? E.hx : B.x + Math.cos(E.ang) * 15,
      tz = near ? B.z : E.up > 0 ? E.hz : B.z + Math.sin(E.ang) * 15;
    KRU.x = ease(KRU.x - Math.sin(B.h) * B.speed * dt, tx, near ? 0.75 : 0.9);
    KRU.z = ease(KRU.z - Math.cos(B.h) * B.speed * dt, tz, near ? 0.75 : 0.9);
    KRU.h += Math.atan2(Math.sin(B.h - KRU.h), Math.cos(B.h - KRU.h)) * Math.min(1, dt * 0.4) + 0.05 * dt;
    // the eyes: shut until it is under you; a slow blink now and then
    const open = KRU.t > 3.4 ? (Math.sin(time * 0.8) > 0.97 ? 0.05 : 1) : 0;
    if (open && !KRU.saw) {
      KRU.saw = 1;
      thud(0.8);
    }
    KRU.eye = ease(KRU.eye, open, open > 0.5 ? 2.2 : 9);
    // an arm reaches for the ring that is about to be struck
    let R = null;
    for (const r of RINGS) if (r.on && (!R || r.t / r.fuse > R.t / R.fuse)) R = r;
    if (R) {
      const dx = R.x - KRU.x,
        dz = R.z - KRU.z,
        s = Math.sin(KRU.h),
        c = Math.cos(KRU.h);
      KRU.ra = Math.atan2(dx * s + dz * c, dx * c - dz * s); // (as the shader turns it)
    }
    KRU.reach = ease(KRU.reach, R ? 1 : 0, 2.5);
  } else {
    KRU.k = Math.max(0, KRU.k - dt / 4.5);
    KRU.eye = ease(KRU.eye, 0, 1.5);
    KRU.reach = ease(KRU.reach, 0, 2);
  }
  U.set(KRU.x, KRU.z, KRU.h, KRU.k);
  V.set(E ? 0.75 + 0.25 * KRU.k : 0.45 + 0.55 * KRU.k, KRU.ra, KRU.reach, KRU.eye);
  return true;
}
function giantGo() {
  const h = B.h + (Math.random() - 0.5) * 0.9;
  // (it comes from behind and goes right under you)
  WNDR.gia = { h, x: B.x + Math.sin(h) * 105 - Math.sin(B.h) * B.speed * 14, z: B.z + Math.cos(h) * 105 - Math.cos(B.h) * B.speed * 14, v: 7.5 + B.speed * Math.max(0, Math.cos(h - B.h)) * 0.2, t: 0 };
}
// ---------- the first light on an island ----------
function firstLight(e) {
  const q = (e.lms || []).find(q => q.id === 'jetty' || q.id === 'quay') || { x: 0, z: 0 };
  POLYU.uFq.value.set(q.x, q.z);
  WNDR.fl = { e, t: 0 };
  [67, 71, 74, 79].forEach((m, i) => setTimeout(() => hum(m + 12, 0, 0.03, 1.4), i * 210));
}
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  const night = MC.stars || 0,
    clear = 1 - Math.min(1, (WX.stS || 0) * 1.4 + (WX.loc.fog || 0)),
    K = (typeof SEACH !== 'undefined' && SEACH.k) || {},
    P = POLYU;
  P.uGo.value = (FRESH.gold || 0) * 0.85;
  P.uLow.value = typeof TIDE === 'undefined' ? 0 : smooth(0.72, 0.22, TIDE.v);
  // the light on solid things comes from where the sun (or the moon) is; never from so low that the land goes flat
  {
    const s = KU.uSun.value;
    sunL.position.set(s.x, Math.max(0.42, s.y), s.z);
    shadeWeights(WX.tod, P.uShW.value);
    P.uShK.value = clamp((MC.sun || 0) * 1.2, 0, 1) * clear * (1 - night) * smooth(0.0, 0.1, s.y);
  }
  P.uSuD.value.copy(sunL.position).normalize();
  P.uPt.value = time;
  {
    const l = Math.hypot(WX.loc.wx || 0, WX.loc.wz || 0) || 1;
    P.uPw.value.set((WX.loc.wx || 0) / l, (WX.loc.wz || 1) / l, clamp(0.35 + 0.8 * (WIND.ws || 0), 0, 1), (MC.sun || 0) * (1 - night) * clear);
  }
  // far land: the colour of the air, a step deeper
  const c = P.uSi.value,
    f = scene.fog.color,
    t = KU.uTop.value;
  c.set(f.r + (t.r - f.r) * 0.5, f.g + (t.g - f.g) * 0.5, f.b + (t.b - f.b) * 0.5, clear * (1 - 0.35 * night) * (1 - 0.7 * (K.murk || 0)));
  KU.uMilk.value = night * (0.4 + 0.6 * smooth(0.12, 0.6, K.sleep || 0)) * clear;
  SU.uMir.value = Math.min(1, night * 1.1) * smooth(0.12, 0.6, K.sleep || 0) * clear * 0.92;
  WINGLOW.opacity = Math.max(0.62 * smooth(0.3, 0.8, DARK), 0.30 * smooth(0.2, 0.8, FRESH.gold || 0));
  WINGLOW.visible = WINGLOW.opacity > 0.01;
  // the capital mirrors its painted fronts in the bay, seen from the water in front of it
  {
    const e = WNDR.zo || (WNDR.zo = ISL.find(q => q.o.name === 'Zoutmond')),
      q = e && (e.lms || []).find(l => l.id === 'jetty' || l.id === 'quay');
    if (q) {
      const l = Math.hypot(q.x, q.z) || 1,
        cx = camera.position.x - e.o.x,
        cz = camera.position.z - e.o.z,
        d = Math.hypot(cx, cz) || 1,
        f = (cx * q.x + cz * q.z) / d / l; // (1: straight out from the quay)
      SU.uTwn.value.set(e.o.x + q.x * 0.55, e.o.z + q.z * 0.55, 50, smooth(0.25, 0.75, f) * smooth(620, 300, d) * (1 - 0.8 * (WX.stS || 0)) * (1 - 0.55 * night) * clear);
    } else SU.uTwn.value.w = 0;
  }
  if (SU.uTwn.value.w > 0) SU.uTwC.value.set(0.72, 0.5, 0.34, 0);
  if (typeof witchLate === 'function') witchLate();
  if (typeof drownLate === 'function') drownLate();
  if (typeof murkLate === 'function') murkLate();
  if (typeof emberLate === 'function') emberLate();
  if (typeof frostLate === 'function') frostLate();
  if (typeof sleepLate === 'function') sleepLate();
  // the shadows of the clouds: patches of shade that go over sea, land and boat together
  {
    const k = clear * (1 - night) * (1 - smooth(0.25, 0.6, KU.uCover.value)) * (typeof RCF !== 'undefined' ? 1 - 0.85 * RCF.k : 1), // (in a race the only dark water is wind: play/race-craft.js)
      T = SU.uT.value,
      D2 = SU.uTd.value,
      qx = (B.x - D2.x * T * 6) * 0.0068,
      qz = (B.z - D2.y * T * 6) * 0.0068,
      v = Math.sin(qx * 3.1 + Math.sin(qz * 2.3) * 1.7) * Math.sin(qz * 2.7 + Math.sin(qx * 1.9) * 1.5);
    SU.uCsK.value = k;
    P.uCsV.value = 0.8 * k * (MC.sun || 0);
    CLSH.k = smooth(0.2, 0.46, v) * k;
  }
  camActs(dt);
  ringsTick(dt);
  giantTick(dt);
  lampFlares();
  // towns
  const dk = smooth(0.35, 0.8, DARK) * (1 - 0.5 * (WX.stS || 0));
  WNDR.t -= dt;
  if (WNDR.t < 0) {
    WNDR.t = 0.5;
    signsPaint();
    WNDR.town = dk > 0.02 ? (LOOK.near || []).filter(q => q.d < 1200 && wnLives(q.e)) : [];
    for (const q of LOOK.near || [])
      if (q.d < 150 && !LOG.lit[q.e.o.name] && q.e.lab && q.e.lab.root && !WNDR.fl && !dirBusy()) {
        LOG.lit[q.e.o.name] = 1;
        saveLogSoon();
        firstLight(q.e);
        break;
      }
  }
  WNDR.halo.forEach((g, i) => {
    const q = WNDR.town && WNDR.town[i];
    g.visible = !!q && dk > 0.02;
    if (!g.visible) return;
    const o = q.e.o;
    g.position.set(o.x, 14, o.z);
    g.scale.set(o.r * 3.2, o.r * 1.7, 1);
    g.material.opacity = (o.name === 'Kaminos' ? 0.16 : 0.62) * dk * smooth(0, 120, q.d) * smooth(1200, 800, q.d) * (0.96 + 0.04 * Math.sin(time * 1.7 + i));
  });
  // first light
  const F = WNDR.fl,
    U = P.uFl.value;
  if (F) {
    F.t += dt;
    const o = F.e.o,
      k = F.t / 5;
    U.set(o.x, o.z, Math.pow(k, 1.15) * o.r * 2.6, smooth(1, 0.55, k) * (1 - 0.35 * night));
    if (k > 1) {
      WNDR.fl = null;
      U.w = 0;
    }
  }
});
