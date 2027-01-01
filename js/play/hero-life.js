// =====================================================================
//  THE MAIN CHARACTER'S LIFE IN THE BOAT: what he looks at, how he sits in weather, the logbook, the stars, his few words.
//  His lines are in data/lines.txt, sections [me.*].
// =====================================================================
// ---------- what he does in the boat ----------
const HB = { t: 0, look: null, lookT: 3, sayT: 40, calmT: 0, last: {} };
function heroSay(key, chance) {
  if (LOG.story.end || (typeof END !== 'undefined' && END.ph && END.ph !== 'go') || GD.on) return; // (nobody mutters to himself in the big moments, and after the end it is not him at the tiller)
  if (HB.sayT > 0 || Math.random() > (chance || 0.35)) return;
  const t = lineFrom('me.' + key);
  if (t) {
    murmur('“' + t + '”');
    HB.sayT = 50 + Math.random() * 40;
  }
}
function heroPickLook() {
  const c = [];
  const add = (x, z, w, key) => {
    const d = Math.hypot(x - B.x, z - B.z);
    if (d < 6 || d > 600) return;
    // (rather something the camera can turn to with him: render/camera-director.js)
    const a = Math.abs(camdOff({ x, z }));
    c.push({ x, z, w: w * (1 - d / 700) * (a < 0.7 ? 2.5 : 1), key });
  };
  if (ENC.cur && ENC.cur.k === 'kraken' && ENC.cur.up > 0) add(ENC.cur.hx, ENC.cur.hz, 9, 'kraken');
  if (typeof COG !== 'undefined' && COG.on) add(COG.x, COG.z, 2, 'cog');
  if (typeof SIGHT !== 'undefined' && SIGHT.cur) add(SIGHT.cur.x, SIGHT.cur.z, 2, SIGHT.cur.kind);
  if (typeof WH !== 'undefined' && WH.g && WH.g.visible) add(WH.g.position.x, WH.g.position.z, 4, 'whale');
  if (SEV.cur && isFinite(SEV.cur.x)) add(SEV.cur.x, SEV.cur.z, 3, SEV.cur.k); // (whatever has turned up between the islands)
  if (ENC.cur && ENC.cur.k === 'pirates') add(ENC.cur.x, ENC.cur.z, 6, 'pirates');
  for (const e of ISL) {
    const d = Math.hypot(e.o.x - B.x, e.o.z - B.z);
    if (d < e.o.r + 500) add(e.o.x, e.o.z, 1.2, 'island');
  }
  if (!c.length) return null;
  c.sort((a, b) => b.w - a.w);
  return c[Math.random() < 0.7 ? 0 : Math.min(c.length - 1, 1)];
}
// SOMEBODY TALKS TO HIM: then he sits up, and looks at whoever it is. (He lay back looking at the stars while Krijn stood beside him and spoke: "Why is the captain sleeping?")
// At a landing of Walland it is the one who stands there; in a harbour, and for a while after any line with a name to it, he only sits up.
HB.talk = 0;
for (const n of ['say', 'sayNow']) {
  const f = window[n];
  window[n] = function (who) {
    if (who) HB.talk = 9;
    return f.apply(this, arguments);
  };
}
function heroCompany(dt) {
  HB.talk -= dt;
  if (typeof LND !== 'undefined' && LND.st === 'lie' && LND.at && LND.at[LND.k]) { const p = LND.at[LND.k]; return lndW({ x: p.gx, z: p.gz }); } // (gx, gz: where that one stands; x, z is where she herself lies)
  return HB.talk > 0 || !!HBR.e;
}
function heroBoatTick(dt) {
  const H = B.hero;
  if (!H) return;
  HB.t += dt;
  HB.sayT -= dt;
  const P = H.p,
    ST = WX.stS,
    dk = typeof DREAD !== 'undefined' ? DREAD.kS : 0,
    ez = (v, t, k) => v + (t - v) * Math.min(1, dt * k);
  // what to look at: something interesting, now and then; otherwise ahead, or slowly round
  HB.lookT -= dt;
  if (HB.lookT < 0) {
    HB.lookT = 6 + Math.random() * 10;
    HB.look = Math.random() < 0.75 ? heroPickLook() : null;
    if (HB.look && HB.look.key && HB.last[HB.look.key] === undefined) {
      HB.last[HB.look.key] = 1;
      heroSay(HB.look.key, 0.6);
    }
  }
  if (typeof FL !== 'undefined' && FL > 0.9 && Math.random() < 0.5) {
    HB.lookT = 2;
    HB.look = { x: camera.position.x + (Math.random() - 0.5) * 300, z: camera.position.z - 300 };
    P.worry = 1;
  }
  let ly = 0.25 * Math.sin(HB.t * 0.23),
    lx = 0.04 * Math.sin(HB.t * 0.7);
  if (HB.look) {
    const a = Math.atan2(-(HB.look.x - B.x), -(HB.look.z - B.z));
    ly = clamp(wrapA(a - B.h), -1.7, 1.7);
  }
  const who = heroCompany(dt);
  if (who && who !== true) {
    ly = clamp(wrapA(Math.atan2(-(who.x - B.x), -(who.z - B.z)) - B.h), -1.7, 1.7);
    lx = 0.12;
  }
  // night and calm: he leans back and looks at the stars. Drifting or at anchor in fair weather: out comes the logbook
  const calm = ST < 0.2 && dk < 0.2,
    slow = B.speed < 0.6 || B.anchor;
  HB.calmT = calm && slow ? HB.calmT + dt : 0;
  const night = smooth(0.45, 0.75, DARK),
    writing = !CUT.on && !who && HB.calmT > 6 && !(night > 0.5),
    stars = calm && night > 0.5 && Math.sin(HB.t * 0.05) > -0.2 && !CUT.on && !who; // (in a cut scene he looks where the scene looks)
  if (writing && P.write < 0.05) heroSay('calm', 0.3);
  if (stars && P.stars < 0.05) heroSay('night', 0.3);
  P.write = ez(P.write, writing ? 1 : 0, 2);
  P.stars = ez(P.stars, stars ? 1 : 0, 1);
  P.hunch = ez(P.hunch, smooth(0.35, 0.8, Math.max(ST, dk)), 2);
  if (P.hunch > 0.6 && !HB.last.storm) {
    HB.last.storm = 1;
    heroSay('storm', 0.5);
  }
  if (P.hunch < 0.1) HB.last.storm = undefined;
  P.worry = ez(P.worry, Math.max(P.hunch, dk), 1.5);
  P.smile = Math.max(0, P.smile - dt * 0.4);
  P.duck = Math.max(0, P.duck - dt * 2.5);
  if (P.write > 0.5) {
    ly = 0;
    lx = 0.55;
  }
  if (P.stars > 0.5) {
    ly = 0.3 * Math.sin(HB.t * 0.1);
    lx = -0.5; // (further back he looked asleep)
  }
  P.lookY = ez(P.lookY, ly * (1 - 0.7 * P.hunch), 2.5);
  P.lookX = ez(P.lookX, lx + 0.25 * P.hunch + 0.5 * P.duck, 3);
  // blinking
  P.blinkT -= dt;
  if (P.blinkT < 0) {
    P.blinkT = 2 + Math.random() * 4;
    P.blink = 0.16;
  }
  P.blink = Math.max(0, P.blink - dt);
  const lid = P.blink > 0 ? 1 : 0.05 + 0.35 * P.write + 0.25 * P.stars * 0;
  H.lids.forEach(l => {
    castShow(l, !l.userData.shut || lid > 0.2);
    if (l.scale.x) l.scale.y = Math.max(0.05, lid);
  });
  H.brows.forEach((b, i) => {
    const s = i ? 1 : -1;
    b.rotation.z = s * 0.35 * P.worry;
    b.position.y = b.userData.y0 + 0.01 * P.worry;
  });
  castShow(H.smile, P.smile > 0.05);
  if (H.mouth) castShow(H.mouth, !(P.smile > 0.05));
  // the pose: head turns (and the body a little with it), hunched into the weather, leaning back for the stars
  H.head.rotation.y = P.lookY * 0.75;
  H.neck.rotation.y = P.lookY * 0.25;
  H.head.rotation.x = -P.lookX;
  H.torso.rotation.x = -0.25 * P.hunch - 0.3 * P.write + 0.16 * P.stars - 0.95 * P.duck; // (duck: spray, or the boom coming over)
  H.torso.rotation.y = P.lookY * 0.15;
  H.body.position.y = -0.05 * P.hunch;
  H.capTip.rotation.z = 0.35 + 0.15 * Math.sin(HB.t * 1.3) * WIND.ws;
  // right hand on the tiller; both hands on it when it blows; both hands on the book when writing
  const tl = B.till ? B.till.rotation.y : 0;
  H.arms[1].rotation.set(-0.75 + 1.45 * P.write, 0, -0.15 + 0.25 * tl + (H.burly ? 0.4 - 0.65 * P.write : 0)); // (thick arms on a broad chest: held wider)
  H.elbows[1].rotation.x = 0.25 + 0.7 * P.write;
  H.arms[0].rotation.set(0.2 - 0.95 * P.hunch + 0.5 * P.write - 0.7 * P.stars, 0, 0.12 + 0.2 * P.stars - (H.burly ? 0.4 - 0.65 * P.write : 0));
  H.elbows[0].rotation.x = 0.3 + 0.6 * P.write - 0.2 * P.stars;
  // the free hand: it holds the sheet, and hauls when the sail goes in or lets it run when it goes out. And it waves at anybody who comes close
  {
    const ds = (B.sheet || 0) - (P.sh0 === undefined ? B.sheet || 0 : P.sh0);
    P.sh0 = B.sheet || 0;
    P.haul = ez(P.haul || 0, Math.abs(ds) > dt * 0.03 ? 1 : 0, 5);
    P.haulT = (P.haulT || 0) + dt * (ds < 0 ? 9 : 6) * (P.haul > 0.05 ? 1 : 0);
    P.waveT = Math.max(0, (P.waveT || 0) - dt);
    P.wave = ez(P.wave || 0, P.waveT > 0 && P.hunch < 0.3 ? 1 : 0, 5);
    const w = P.wave,
      busy = Math.max(P.write, P.stars, P.hunch),
      h = (1 - busy) * (1 - w),
      s = Math.sin(P.haulT || 0) * (P.haul || 0);
    H.arms[0].rotation.x += h * (-0.85 - 0.35 * s) - w * 0.25;
    H.elbows[0].rotation.x += h * (0.75 + 0.55 * s);
    H.arms[0].rotation.z += w * (-2.35 + 0.38 * Math.sin(HB.t * 8.5)) * (HB.wz || 1);
    H.elbows[0].rotation.x *= 1 - 0.7 * w;
    H.torso.rotation.x += 0.10 * s - 0.06 * w;
    H.torso.rotation.z = 0.05 * Math.sin(HB.t * 0.9) * (1 - P.hunch) - 0.12 * (B.lean || 0);
    H.body.position.y += 0.02 * Math.sin(HB.t * 1.7) - clamp((B.vy || 0) * 0.03, -0.05, 0.05);
    if (w > 0.3) P.smile = Math.max(P.smile, 0.6);
  }
  heroHands(H, P, dt);
  H.book.visible = P.write > 0.4;
  if (H.book.visible) H.pencil.rotation.y = Math.sin(HB.t * 9) * 0.3;
  // the scarf streams downwind, flutters harder the more it blows
  const wrel = wrapA(WIND.wf - B.h),
    ws = Math.min(1.6, WIND.ws);
  H.scarf.forEach((s, k) => {
    s.rotation.y = wrel * 0.35 + 0.15 * Math.sin(HB.t * 6 * ws + k) * ws;
    s.rotation.x = -0.5 * (1 - Math.min(1, ws)) + 0.1 * Math.sin(HB.t * 5 + k * 0.8) * ws;
  });
}
// ---------- hands that hold ----------
// His right hand steers, the left one has the sheet. Where he can't reach, he steers with a stick that is hinged to the tiller, as anybody does in
// a small boat. The stick and the end of the sheet are two of her ropes (B.lines, boat/sail-cloth.js)
const HANDS = { v: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()), q: [0, 1, 2].map(() => new THREE.Quaternion()) };
// the arm on side i reaches for a place on the boat, as far as w says; gives back where his palm is
function heroReach(H, i, at, w, far) {
  const A = H.arms[i], E = H.elbows[i],
    [t, el, fo, d, p, x] = HANDS.v, [qa, qe, q] = HANDS.q;
  H.torso.updateWorldMatrix(true, false);
  H.torso.worldToLocal(boat.localToWorld(t.copy(at))).sub(A.position);
  el.copy(E.position);
  fo.copy(H.hands[i].position);
  fo.y -= 0.045; // (his palm)
  const a = el.length(), b = fo.length(),
    D = clamp(t.length(), 0.12, Math.min(far, 0.985) * (a + b));
  t.setLength(D);
  // the elbow: outward, a little down and back
  const u = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - u * u));
  d.copy(t).normalize();
  p.set(i ? 0.8 : -0.8, -0.55, 0.25);
  p.addScaledVector(d, -p.dot(d)).normalize();
  x.copy(d).multiplyScalar(u).addScaledVector(p, h);
  qa.setFromUnitVectors(el.normalize(), p.copy(x).normalize());
  qe.setFromUnitVectors(fo.normalize(), t.sub(x).normalize().applyQuaternion(q.copy(qa).invert()));
  A.quaternion.slerp(qa, w);
  E.quaternion.slerp(qe, w);
}
const heroPalm = (H, i, out) => boat.worldToLocal(H.hands[i].localToWorld(out.set(0, -0.05, -0.01)));
const HANDP = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3() };
function heroHands(H, P, dt) {
  const L = B.lines;
  if (!L || !H.cap) return; // (the old captain keeps his old habits)
  L.hold(null);
  if (!H.g.visible || !B.till.visible) return;
  const x = H.g.position.x,
    w = 1 - P.write,
    wave = P.wave || 0,
    grip = boat.worldToLocal(B.till.localToWorld(HANDP.a.set(0, 0.03, -1.02)));
  boat.updateWorldMatrix(true, false);
  if (w < 0.02) return;
  // his palm on the end of the tiller; aboard the Wren her tiller is too far off, and there he keeps his hand on his knee
  const near = Math.abs(grip.z - H.g.position.z) < 0.9;
  if (near) {
    heroReach(H, 1, HANDP.b.set(Math.min(grip.x, x + 0.48), grip.y + 0.02, grip.z), w, 0.97);
    H.arms[1].updateWorldMatrix(true, true);
  }
  // up goes the other one when somebody comes close
  if (wave > 0.02) {
    heroReach(H, 0, HANDP.c.set(x - 0.5 + 0.1 * Math.sin(HB.t * 8.5), 1.74, 0.9), wave, 0.985);
    H.arms[0].updateWorldMatrix(true, true);
  }
  // or it hauls on the sheet, and goes out and in with his pull
  const s = Math.sin(P.haulT || 0) * (P.haul || 0),
    ws = (1 - Math.max(P.write, P.stars, P.hunch * 0.6)) * (1 - wave);
  if (ws > 0.02) {
    heroReach(H, 0, HANDP.c.set(x - 0.31 - 0.05 * s, 1.17 + 0.09 * s, 0.76 + 0.14 * s), ws, 0.9);
    H.arms[0].updateWorldMatrix(true, true);
  }
  L.hold(near && w > 0.5 ? { grip, palm: heroPalm(H, 1, HANDP.b) } : null, ws > 0.5 && near ? heroPalm(H, 0, HANDP.c) : null, -1);
}
// somebody comes close: he looks, and up goes his hand
function heroWave(x, z, s) {
  if (!B.hero || time - (HB.waved || -99) < 14) return false;
  HB.waved = time;
  B.hero.p.waveT = s || 2.6;
  HB.look = { x, z };
  HB.lookT = 4;
  return true;
}
// hooks: a catch makes him smile and nod; spray over the bow makes him duck
FISH_CATCH.push(() => {
  if (!B.hero) return;
  B.hero.p.smile = 2.5;
  B.hero.p.lookX = 0.5;
  heroSay('fish', 0.4);
});
if (typeof dreadSheet === 'function') {
  const _ds = dreadSheet;
  dreadSheet = function (v) {
    if (B.hero) B.hero.p.duck = 1;
    return _ds(v);
  };
}
