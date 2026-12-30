// =====================================================================
//  RACING CRAFT: what makes a race more than sailing round marks. One piece, used by both kinds of race:
//  the Royal Regatta (play/regatta.js) and the races of gates that appear by themselves (play/races.js).
//   1. wind shadow   a sail takes the wind from whoever is downwind of it. Yours goes soft and the wind goes quiet;
//                    theirs too, when you sit to windward of them. The water in the lee of a sail lies flat and pale.
//   2. puffs         the game's own gusts (GUST, boat/sailing.js), but during a race they are laid on the course:
//                    there is always dark water ahead to steer for, and more of it on one side of each leg.
//   3. the start     a countdown, a line on the water, and a gun. Over it at the gun and moving: she leaps.
//                    Over it too soon: back behind the line first.
//  The others know all three, a little: rcfHelm. They act only while a race is on; outside it nothing is changed.
// =====================================================================
saveDefaults({ craft: { lee: 0, puff: 0, start: 0, early: 0, good: 0 } }); // (what has been told once)
const RCF = {
  // 1: the shadow
  LEN: 46, // how far it reaches, in metres
  TAKE: 0.4, // how much of the wind it takes, right behind the sail
  TURN: 0.1, // how far the wind is turned in it (radians), against you
  // 2: the puffs
  EVERY: [2.5, 5.5], // seconds between one and the next
  DRIFT: 5.5, // how fast they come down the wind (an ordinary gust: 7.5)
  FAV: 0.75, // the share of them on the better side of a leg
  // 3: the start
  COUNT: 12, // seconds in the regatta, at most
  RUNUP: 58, // metres behind the line where it begins
  GOOD: 0.9, // over the line within this many seconds of the gun, and
  FAST: 4.6, // going at least this fast: a clean start
  k: 0, // a race is on (0 to 1, slowly)
  me: 0, // how much of your wind is taken right now (0 to 1)
  w: { wf: 0, ws: 0.6 }, // the wind of the race, before anybody takes it
  t: 0,
  fav: 1,
  leg: -1,
  line: null,
  own: null // a race that lives elsewhere (play/walland-race.js): { on, sail, fleet, leg, mark, wind }
};
{
  // the count, under the speed: a little bigger than the rest of that slip
  const st = document.createElement('style');
  st.textContent = '#spd .rcd{display:inline-block;font-size:34px;line-height:36px;color:#ffdc94}';
  document.head.append(st);
}
const rcfOn = () => (REG.on && REG.st !== 'off' && REG.st !== 'toLine') || RACE.state === 'on' || RACE.state === 'count' || rcfOwn();
const rcfOwn = () => !!RCF.own && RCF.own.on();
// ---------- 1: the wind shadow ----------
// the sails that are racing, each with how much of its own wind is taken (sh)
function rcfFleet() {
  const L = [];
  if (REG.on && REG.v) L.push(REG.v);
  if (rcfOwn()) L.push(...RCF.own.fleet());
  for (const r of RACE.rivals) if (!r.done && !r.quit) L.push(r);
  return L;
}
// how much wind is taken here by the sail at o (0 to 1)
function rcfLee(x, z, o) {
  const wx = Math.sin(RCF.w.wf),
    wz = Math.cos(RCF.w.wf),
    al = (x - o.x) * wx + (z - o.z) * wz,
    ac = Math.abs((x - o.x) * wz - (z - o.z) * wx);
  if (al < 1.5 || al > RCF.LEN) return 0;
  const w = 3 + 0.17 * al;
  return smooth(w * 1.25, w * 0.5, ac) * smooth(RCF.LEN, RCF.LEN * 0.3, al);
}
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if (RCF.own) RCF.own.wind();
    RCF.w.wf = WIND.wf;
    RCF.w.ws = WIND.ws;
    if (RCF.me < 0.01) return;
    WIND.ws *= 1 - RCF.TAKE * RCF.me;
    const rel = wrapA(B.h - WIND.wf);
    WIND.wf += Math.sign(rel || 1) * RCF.TURN * RCF.me * smooth(2.2, 1.6, Math.abs(rel));
  };
  // his sail goes soft in it
  const _sm = sailsMove;
  sailsMove = function (dt, fill, luff, over) {
    const k = RCF.me;
    return k > 0.03 ? _sm(dt, fill * (1 - 0.6 * k), Math.max(luff, 0.5 * k), over) : _sm(dt, fill, luff, over);
  };
}
// ---------- 2: the puffs ----------
const rcfPuff = (x, z) => {
  let k = 0;
  for (const g of GUST) if (g.on && Math.hypot(x - g.x, z - g.z) < g.r * 0.85) k = Math.max(k, smooth(0, 3, g.life) * smooth(g.T, g.T - 4, g.life));
  return k;
};
// where a puff will be in t seconds
const rcfPuffAt = (g, t) => ({ x: g.x + Math.sin(RCF.w.wf) * (g.v || 7.5) * t, z: g.z + Math.cos(RCF.w.wf) * (g.v || 7.5) * t });
const rcfMark = () => (rcfOwn() ? RCF.own.mark() : REG.on ? (REG.st === 'race' ? REG.legs[REG.i] : REG.legs[0]) : RACE.gates[RACE.i]);
function rcfPuffs(dt) {
  gustT = Math.max(gustT, 4); // (the ones that come by themselves wait until the race is over)
  const T = rcfMark(),
    leg = rcfOwn() ? RCF.own.leg() : REG.on ? REG.i : 10 + RACE.i;
  if (!T || (rcfOwn() ? !RCF.own.sail() : REG.on ? REG.st !== 'race' : RACE.state === 'count')) return; // (none during the count: a sudden puff would throw him over the line)
  if (leg !== RCF.leg) {
    RCF.leg = leg;
    RCF.fav = Math.random() < 0.5 ? -1 : 1;
  }
  if ((RCF.t -= dt) > 0) return;
  RCF.t = tuneR(RCF.EVERY);
  const g = GUST.find(q => !q.on),
    dx = T.x - B.x,
    dz = T.z - B.z,
    far = Math.hypot(dx, dz) || 1;
  if (!g || far < 50) return;
  const ux = dx / far,
    uz = dz / far,
    up = Math.abs(wrapA(Math.atan2(-dx, -dz) - RCF.w.wf)) < D.sail.nogo + 0.12, // (a leg against the wind)
    v = Math.max(5, B.speed) * (up ? 0.65 : 0.9),
    tm = 6 + Math.random() * 9,
    al = Math.min(far - 15, v * tm),
    sd = Math.random() < RCF.FAV ? RCF.fav : -RCF.fav,
    la = sd * (up ? 26 + Math.random() * 44 : 10 + Math.random() * 26),
    x = B.x + ux * al - uz * la,
    z = B.z + uz * al + ux * la;
  if (groundH(x, z) > -2) return;
  g.on = 1;
  g.life = 0;
  g.v = RCF.DRIFT;
  g.r = 32 + Math.random() * 14;
  g.T = tm + 9;
  g.x = x - Math.sin(RCF.w.wf) * g.v * tm;
  g.z = z - Math.cos(RCF.w.wf) * g.v * tm;
}
// ---------- what the others make of it ----------
// want: the heading she would sail anyway; tg: her mark. Gives a heading back, and r.lee when she ought to tack
function rcfHelm(r, want, tg, dt) {
  const h0 = want,
    dM = Math.hypot(tg.x - r.x, tg.z - r.z),
    ar = Math.abs(wrapA(want - RCF.w.wf)),
    free = ar > D.sail.nogo + 0.3; // (off the wind she can steer as she likes)
  r.lee = false;
  // (not right up his stern: she goes past him on one side)
  {
    const fx = -Math.sin(r.h),
      fz = -Math.cos(r.h),
      ah = (B.x - r.x) * fx + (B.z - r.z) * fz,
      sd = (B.x - r.x) * -fz + (B.z - r.z) * fx;
    if (free && ah > 0 && ah < 30 && Math.abs(sd) < 6) return h0 + (sd >= 0 ? 0.25 : -0.25);
  }
  // in somebody's shadow: it takes her a moment to see it, then she gets out
  r.shT = r.sh > 0.25 ? (r.shT || 0) + dt : Math.max(0, (r.shT || 0) - dt);
  if (r.shT > 2 && dM > 50) {
    r.shT = 0;
    if (free) r.out = { t: 3.5, a: (r.shS || 1) * 0.3 };
    else r.lee = true;
  }
  if (r.out && (r.out.t -= dt) > 0) return h0 + r.out.a;
  r.out = null;
  // dark water: she looks up now and then, and goes for it if it does not lie far off
  if ((r.pfT = (r.pfT || 0) - dt) < 0) {
    r.pfT = 3 + Math.random() * 3;
    r.pf = null;
    if (free && dM > 60 && Math.random() < 0.55)
      for (const g of GUST) {
        if (!g.on || g.life > g.T - 6) continue;
        const p = rcfPuffAt(g, clamp(Math.hypot(g.x - r.x, g.z - r.z) / 12, 0, 6)),
          d = Math.hypot(p.x - r.x, p.z - r.z);
        if (d < Math.min(90, dM - 20) && Math.abs(wrapA(Math.atan2(-(p.x - r.x), -(p.z - r.z)) - want)) < 0.42) r.pf = g;
      }
  }
  if (r.pf && r.pf.on && free) {
    const p = rcfPuffAt(r.pf, 2),
      d = Math.hypot(p.x - r.x, p.z - r.z);
    if (d > r.pf.r * 0.5) return h0 + clamp(wrapA(Math.atan2(-(p.x - r.x), -(p.z - r.z)) - h0), -0.4, 0.4);
  }
  return h0;
}
// how much of her wind is taken, and on which side the way out lies
function rcfShade(r, dt) {
  const L = rcfFleet();
  let k = 0,
    by = null;
  for (const o of [B, ...L]) {
    if (o === r || (o === B && (B.anchor || CAP.t > 0))) continue;
    const q = rcfLee(r.x, r.z, o);
    if (q > k) (k = q), (by = o);
  }
  r.sh = (r.sh || 0) + (k - (r.sh || 0)) * Math.min(1, dt * 2.5);
  if (by && r !== B) {
    // (a heading a little to this side takes her away from the middle of it)
    const wx = Math.sin(RCF.w.wf),
      wz = Math.cos(RCF.w.wf),
      ac = Math.sign((r.x - by.x) * wz - (r.z - by.z) * wx) || 1,
      c = -Math.sin(r.h + 0.3) * wz + Math.cos(r.h + 0.3) * wx;
    r.shS = Math.sign(c * ac - (-Math.sin(r.h - 0.3) * wz + Math.cos(r.h - 0.3) * wx) * ac) || 1;
  }
  return r.sh;
}
// the wind in her sails: what is taken from it, and what a puff puts into it
const rcfWs = (r, ws) => ws * (1 - RCF.TAKE * (r.sh || 0)) * (1 + 0.85 * D.sail.gustStr * rcfPuff(r.x, r.z));
// ---------- 3: the start ----------
// the line on the water, from buoy to buoy: a row of dashes, cream while you wait, gold after the gun
const RCL = { n: 40, m: null, k: 0, c: new THREE.Color() };
function rcfLine(a, b, k, gold) {
  RCL.want = k;
  if (!k) return;
  if (!RCL.m) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(RCL.n * 18), 3));
    RCL.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf5eddc, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    RCL.m.frustumCulled = false;
    RCL.m.renderOrder = 2;
    scene.add(RCL.m);
  }
  RCL.gold = gold;
  RCL.a = a;
  RCL.b = b;
}
function rcfLineDraw(dt) {
  const m = RCL.m;
  if (!m) return;
  RCL.k += (RCL.want - RCL.k) * Math.min(1, dt * (RCL.want ? 3 : 1.2));
  RCL.want = 0; // (whoever wants it says so every frame)
  m.visible = RCL.k > 0.02;
  if (!m.visible) return;
  m.material.opacity = 0.8 * RCL.k;
  m.material.color.lerp(RCL.c.setHex(RCL.gold ? 0xffd98a : 0xf5eddc), Math.min(1, dt * 6));
  const { a, b } = RCL,
    L = Math.hypot(b.x - a.x, b.z - a.z) || 1,
    ux = (b.x - a.x) / L,
    uz = (b.z - a.z) / L,
    P = m.geometry.attributes.position.array,
    st = L / RCL.n;
  let q = 0;
  for (let i = 0; i < RCL.n; i++) {
    const d0 = (i + 0.2) * st,
      d1 = (i + 0.8) * st,
      x0 = a.x + ux * d0,
      z0 = a.z + uz * d0,
      x1 = a.x + ux * d1,
      z1 = a.z + uz * d1,
      w = 0.13,
      y0 = seaY(x0, z0) + 0.16,
      y1 = seaY(x1, z1) + 0.16;
    for (const [x, y, z, s] of [[x0, y0, z0, 1], [x0, y0, z0, -1], [x1, y1, z1, 1], [x0, y0, z0, -1], [x1, y1, z1, -1], [x1, y1, z1, 1]]) {
      P[q++] = x - uz * w * s;
      P[q++] = y;
      P[q++] = z + ux * w * s;
    }
  }
  m.geometry.attributes.position.needsUpdate = true;
}
// the last three seconds tick, and then the gun
function rcfTick(cd, dt) {
  const s0 = Math.ceil(cd),
    s1 = Math.ceil(cd - dt);
  if (s1 !== s0 && s1 > 0 && s1 <= 3) {
    ping(520);
    buzz(12);
  }
  return cd - dt;
}
function rcfGun() {
  thunder(0.5, 0.1);
  ping(1040);
  setTimeout(() => ping(1320), 120);
  buzz([30, 30, 30]);
}
// over the line, t seconds after the gun
function rcfAway(t) {
  if (t > RCF.GOOD || B.speed < RCF.FAST) return false;
  LOG.craft.good++;
  boostGo(1.9, 2.8, 5);
  whoosh(0.34, true);
  bowSpray(2);
  [69, 74, 78].forEach((m, i) => setTimeout(() => hum(m, 0, 0.055, 0.6), i * 80));
  grunMove('start', 1);
  return true;
}
// ---------- said once, and never again ----------
function rcfTell(k) {
  if (LOG.craft[k]) return;
  LOG.craft[k] = 1;
  saveLogSoon();
  const L = LINES.sec['race.' + k];
  if (L && L.length) sayNow('', L[0]);
}
// ---------- every frame ----------
SEA_TICKS.push(dt => {
  const on = rcfOn();
  RCF.k = clamp(RCF.k + (on ? dt / 4 : -dt / 6), 0, 1);
  if (on) {
    rcfPuffs(dt);
    let k = 0;
    if (!B.anchor && CAP.t <= 0) for (const o of rcfFleet()) k = Math.max(k, rcfLee(B.x, B.z, o));
    RCF.me += (k - RCF.me) * Math.min(1, dt * 2.5);
    RCF.leeT = RCF.me > 0.35 ? (RCF.leeT || 0) + dt : 0;
    if (RCF.leeT > 1.2 && !LOG.craft.lee && (rcfOwn() ? RCF.own.sail() : REG.on ? REG.gone && REG.t - REG.t0 > 6 : RACE.i && RACE.t > 12)) rcfTell('lee');
    if (!LOG.craft.puff && (REG.on ? REG.st === 'race' && REG.t - REG.t0 > 14 : RACE.state === 'on' && RACE.t > 14))
      for (const g of GUST) {
        const d = Math.hypot(g.x - B.x, g.z - B.z);
        if (g.on && g.life > 3 && d > 45 && d < 110 && Math.abs(wrapA(Math.atan2(-(g.x - B.x), -(g.z - B.z)) - B.h)) < 0.6) rcfTell('puff');
      }
  } else if (RCF.me) RCF.me = RCF.me < 0.02 ? 0 : RCF.me * (1 - Math.min(1, dt * 3));
  // the flat water in the lee of each sail (the nearest three; render/sea.js)
  const L = on ? rcfFleet() : [];
  for (const r of L) {
    // (never a sail right in the lens)
    const m = r.M ? r.M.m : r.g;
    m.visible = Math.hypot(r.x - camera.position.x, r.z - camera.position.z) > 6;
  }
  if (on && !B.anchor && L.some(r => Math.hypot(r.x - B.x, r.z - B.z) < 60)) L.push(B);
  if (L.length > 3) L.sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z));
  SU.uLee.value.forEach((u, i) => (L[i] ? u.set(L[i].x, L[i].z, 1, RCF.LEN) : (u.z = 0)));
  rcfLineDraw(dt);
});
