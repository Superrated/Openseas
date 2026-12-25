// =====================================================================
//  THE STOLEN FLAMES (the task of the Witch Waters: play/sea-tasks.js). A small green flame with two eyes sits on a cold lantern. It sees you,
//  and is off, over the water in great leaps. Wherever it comes down it leaves a ring of light: sail through that and it carries you
//  along, each next one harder and a note higher. So you don't catch it by being fast but by following well.
//    the first   wants to play tag
//    the second  half way it turns round and leaps right over your boat
//    the third   does that twice, and takes wider turns
//  Every ring you take tires it. When it can do no more it sits down on the water and lets you come. Then it rides along on your bow for a
//  moment, as if that had been the plan, and flies home in one long arc.
// =====================================================================
const FLM = { m: null, gl: null, rings: [], k: 0, chain: 0, home: null };
const FLAME_NEED = [5, 6, 7]; // rings before it is tired
function flameModel() {
  if (FLM.m) return FLM.m;
  const g = new THREE.Group(),
    body = prop(230, K => {
      K.turned([[-0.1, 0.1], [0.12, 0.5], [0.46, 0.62], [0.86, 0.46], [1.22, 0.24], [1.62, 0.02]], 7, 0, 0, 0, '#35d28c');
      for (const s of [-1, 1]) K.beam([[s * 0.4, 0.5, 0], [s * 0.6, 0.86, 0.04], [s * 0.52, 1.16, 0.08]], u => 0.17 * (1 - u) + 0.01, 5, '#2bb87c', [0, 0, 1]);
      K.turned([[0.06, 0.1], [0.22, 0.36], [0.5, 0.4], [0.82, 0.2], [0.98, 0.02]], 7, 0, 0, -0.27, '#d6ffe2');
    });
  body.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  body.material.userData.noPoly = body.userData.noPoly = true;
  const eyes = prop(231, K => {
    for (const s of [-1, 1]) K.block(0.12, 0.24, 0.06, s * 0.17, 0.5, -0.66, '#16302a', 0, 0.03);
  });
  eyes.material = new THREE.MeshBasicMaterial({ color: 0x16302a, fog: false });
  eyes.material.userData.noPoly = eyes.userData.noPoly = true;
  g.add(body, eyes);
  g.eyes = eyes;
  FLM.gl = gdGlow(0x6affc0, 6);
  FLM.gl.position.y = 0.7;
  g.add(FLM.gl);
  g.rotation.order = 'YXZ';
  FLM.m = g;
  return g;
}
function flameStart(i, p) {
  const m = flameModel();
  if (FLM.home) flameHome(true);
  TSK.g.add(m);
  m.visible = true;
  TSK.fl = { i, x: p.x, z: p.z, x0: p.x, z0: p.z, x1: p.x, z1: p.z, h: Math.atan2(-(p.x - B.x), -(p.z - B.z)), v: 5, t: 0, u: 1, T: 1, got: 0, need: FLAME_NEED[Math.min(2, i)], side: Math.random() < 0.5 ? -1 : 1, over: 0, sit: 0, y0: 3, m };
  FLM.chain = 0;
}
// a ring of light where it came down
function flameRing(x, z) {
  let r = FLM.rings.find(q => !q.on);
  if (!r) {
    if (FLM.rings.length > 7) r = FLM.rings.reduce((a, b) => (a.t > b.t ? a : b));
    else {
      r = { m: new THREE.Mesh(softRing(1.6, 3.4, {}).geometry, softMat(1.6, 3.4, { color: 0x7dffc4, opacity: 0, torn: 0.25 })) };
      r.m.renderOrder = 3;
      scene.add(r.m);
      FLM.rings.push(r);
    }
  }
  Object.assign(r, { x, z, t: 0, on: true, took: 0 });
}
function flameRings(dt) {
  FLM.k = Math.max(0, FLM.k - dt / 2.8);
  for (const r of FLM.rings) {
    if (!r.on) {
      if (r.m.visible) r.m.visible = false;
      continue;
    }
    r.t += dt;
    if (r.took) r.took += dt;
    const life = 16;
    if (r.t > life || r.took > 0.7) {
      r.on = false;
      continue;
    }
    r.m.visible = true;
    r.m.position.set(r.x, seaY(r.x, r.z) + 0.22, r.z);
    r.m.scale.setScalar(r.took ? 1.25 + 1.6 * r.took : Math.min(1.25, 0.5 + r.t * 1.6) + 0.06 * Math.sin(time * 3 + r.x));
    r.m.material.opacity = (r.took ? 1 - r.took / 0.7 : Math.min(1, r.t * 4) * (1 - smooth(life - 4, life, r.t))) * 0.95;
    if (!r.took && TSK.fl && Math.hypot(r.x - B.x, r.z - B.z) < 5.6) {
      r.took = 0.01;
      const F = TSK.fl;
      F.got++;
      FLM.chain++;
      FLM.k = 1;
      B.speed += 1.3; // (it takes you along)
      ping(523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, FLM.chain - 1)] / 12));
      for (let k = 0; k < 2; k++) splash(B.x + (k ? 1.6 : -1.6) * Math.cos(B.h), B.z - (k ? 1.6 : -1.6) * Math.sin(B.h), 0.12);
    }
  }
}
// nothing else asks for you while you are after it
{
  const _db = dirBusy;
  dirBusy = function () {
    return !!TSK.fl || _db.apply(this, arguments);
  };
}
{
  const _k = boatSpeedK;
  boatSpeedK = function () {
    return _k.apply(this, arguments) * (1 + 0.28 * Math.min(1, FLM.k * 1.6));
  };
}
// where the next leap goes
function flameLeap(F) {
  const p = taskPlaces('witch')[F.i],
    d = Math.hypot(F.x - B.x, F.z - B.z),
    home = Math.hypot(F.x - p.x, F.z - p.z);
  F.x0 = F.x;
  F.z0 = F.z;
  F.n = (F.n || 0) + 1;
  // right over the boat, and away behind her
  const jumps = Math.min(F.i, 2);
  if (F.over < jumps && F.got >= 2 + 2 * F.over && d < 34 && d > 8) {
    F.over++;
    const h = Math.atan2(-(B.x - F.x), -(B.z - F.z)),
      l = d + 24;
    F.x1 = F.x - Math.sin(h) * l;
    F.z1 = F.z - Math.cos(h) * l;
    if (groundH(F.x1, F.z1) < -3) {
      F.T = 1.9;
      F.H = 11;
      F.u = 0;
      F.h = h + 0.8 * F.side;
      lilLook((F.x + F.x1) / 2, (F.z + F.z1) / 2, 2);
      if (!F.said) {
        F.said = 1;
        say('', 'Right over the mast! It looks back to see what you thought of that.');
      }
      return;
    }
  }
  let want = Math.atan2(-(F.x - B.x), -(F.z - B.z)) + F.side * (0.3 + 0.16 * F.i);
  if (F.n % 3 === 0) F.side = -F.side;
  if (home > 330) want = Math.atan2(-(p.x - F.x), -(p.z - F.z)) + 0.8 * F.side;
  // (never where she can't follow: into the wind)
  const up = wrapA(want - WIND.wf);
  if (Math.abs(up) < 1.0) want = WIND.wf + (up < 0 ? -1.0 : 1.0);
  F.h += clamp(wrapA(want - F.h), -0.75, 0.75);
  const v = clamp((B.speed || 0) * 0.98 + 0.4, 3.4, 9.5) * (d > 75 ? 0.45 : d > 45 ? 0.75 : d < 16 ? 1.25 : 1) * clamp(1.2 - F.t / 200, 0.5, 1);
  F.T = 1.7;
  F.H = 3.2;
  F.u = 0;
  const l = v * (F.T + 0.35);
  for (const o of [0, 0.6, -0.6, 1.2, -1.2, 2, -2, 3.1]) {
    const x = F.x - Math.sin(F.h + o) * l,
      z = F.z - Math.cos(F.h + o) * l;
    if (groundH(x, z) < -3 && groundH(x - Math.sin(F.h + o) * 12, z - Math.cos(F.h + o) * 12) < -2) {
      F.h += o;
      F.x1 = x;
      F.z1 = z;
      return;
    }
  }
  F.x1 = F.x;
  F.z1 = F.z;
}
function flameTick(dt) {
  flameRings(dt);
  if (FLM.home) flameHome(false, dt);
  const F = TSK.fl;
  if (!F) return;
  F.t += dt;
  const m = F.m,
    tired = F.got >= F.need || F.t > 170;
  let y = 0,
    sq = 1;
  if (F.u < 1) {
    F.u = Math.min(1, F.u + dt / F.T);
    const u = F.u;
    F.x = lerp(F.x0, F.x1, u);
    F.z = lerp(F.z0, F.z1, u);
    y = 4 * u * (1 - u) * (F.H || 3) + F.y0 * (1 - u);
    sq = 1 + 0.35 * Math.abs(1 - 2 * u);
    if (u >= 1) {
      F.y0 = 0;
      F.sit = tired ? 1e9 : 0.35;
      splash(F.x, F.z, 0.25);
      hum(76 + (F.n % 4) * 2, 0, 0.05, 0.25);
      if (!tired) flameRing(F.x, F.z);
      else if (!F.told) {
        F.told = 1;
        say('', 'It has run out of breath, if it has any. It sits down on the water and waits.');
      }
    }
  } else {
    sq = 0.8 + 0.1 * Math.sin(time * 9);
    if ((F.sit -= dt) < 0) flameLeap(F);
  }
  const d = Math.hypot(F.x - B.x, F.z - B.z);
  m.position.set(F.x, seaY(F.x, F.z) + 0.15 + y, F.z);
  m.scale.set(1.5 / Math.sqrt(sq), 1.5 * sq * (1 + 0.05 * Math.sin(F.t * 13)), 1.5 / Math.sqrt(sq));
  m.rotation.y = Math.atan2(-(B.x - F.x), -(B.z - F.z)); // (it never takes its eyes off you)
  m.eyes.visible = Math.sin(time * 0.9 + F.i) < 0.97;
  FLM.gl.scale.setScalar(4.6 + 0.5 * Math.sin(F.t * 11));
  FLM.gl.material.opacity = 0.45 + 0.35 * clamp(DARK, 0, 1);
  seaPill('&#10022; <b>The flame</b> · ' + (F.sit > 100 ? 'it has sat down · ' : F.got ? '' : 'sail through its rings · ') + Math.round(d) + ' m ' + dirWord(F.x, F.z));
  if (d < (F.sit > 100 ? 9 : 5.5) && y < 3) flameCaught(F);
  else if (d > 320) {
    TSK.g.remove(m);
    TSK.fl = null;
    hint('the flame has slipped away · it will be back at its lantern');
  }
}
function flameCaught(F) {
  TSK.fl = null;
  splash(F.x, F.z, 0.3);
  hum(88, 0, 0.09, 0.8);
  TSK.g.remove(F.m);
  boat.add(F.m);
  F.m.scale.setScalar(0.62);
  F.m.eyes.visible = true;
  FLM.home = { i: F.i, t: 0, fly: 0, p: taskPlaces('witch')[F.i] };
  for (const r of FLM.rings) if (r.on && !r.took) r.t = Math.max(r.t, 13);
  taskGot('witch', F.i, 'Got it. It climbs on to your bow, cool as water, and sits there as if this had been the plan all along.');
}
// on the bow for a while; then home, in one long arc, and the lantern goes on
function flameHome(now, dt) {
  const H = FLM.home,
    m = FLM.m;
  if (!H) return;
  H.t += dt || 0;
  if (!H.fly) {
    m.position.set(0, 1.42 + 0.05 * Math.abs(Math.sin(time * 5)), -2.9);
    m.rotation.set(0, Math.PI * smooth(1.2, 1.8, H.t), 0); // (first it looks ahead, then round at the captain)
    if (H.t > 6 || now) {
      H.fly = 0.001;
      m.getWorldPosition((H.a = new THREE.Vector3()));
      boat.remove(m);
      scene.add(m);
      hum(93, 0, 0.07, 1.2);
    }
  }
  if (H.fly) {
    H.fly += (dt || 0) / 3.4;
    const u = Math.min(1, H.fly),
      e = u * u * (3 - 2 * u);
    m.position.set(lerp(H.a.x, H.p.x + 1, e), lerp(H.a.y, 4, e) + 34 * 4 * e * (1 - e) * 0.6, lerp(H.a.z, H.p.z, e));
    m.scale.setScalar(0.62 + 0.9 * Math.sin(u * Math.PI));
    if (u >= 1 || now) {
      scene.remove(m);
      FLM.home = null;
      ping(1046);
    }
  }
}
