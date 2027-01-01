// =====================================================================
//  MORE BETWEEN THE ISLANDS
//   - whales:      a pod passes. Keep them company (not too close!) and they lead you to rich fishing water
//   - a tow:       a sloop with a broken mast. Tow her to a harbour: slow, heavy, and well paid
//   - night lights: pale lights over the water, only at night. Follow them... usually to something good
//  Events can say when they may happen (ok) and how likely they are (w).
// =====================================================================
saveDefaults({ sev2: { whales: 0, tows: 0, lights: 0 } });
// encounters wait while you are busy with one of these
{
  const _ea = encAllowed;
  encAllowed = function (k) {
    const S = SEV.cur;
    if (S && (S.k === 'tow' || S.k === 'whales' || S.k === 'lights' || S.busy)) return false;
    return _ea.apply(this, arguments);
  };
}
// a point of open water some way off from (x,z), with water all along the way
function waterAhead(x, z, d0, d1, a, spread) {
  for (let t = 0; t < 30; t++) {
    const aa = a + (Math.random() - 0.5) * (spread || 2),
      d = d0 + Math.random() * (d1 - d0),
      X = x + Math.sin(aa) * d,
      Z = z + Math.cos(aa) * d;
    let ok = true;
    for (let k = 1; k <= 8 && ok; k++) {
      const f = k / 8;
      if (groundH(x + (X - x) * f, z + (Z - z) * f) > -5) ok = false;
    }
    if (ok && !ISL.some(e => islNear(e, X, Z, 80))) return { x: X, z: Z };
  }
  return null;
}
const fwdA = () => B.h + Math.PI;
// ---------- whales ----------
SEV_KINDS.whales = {
  w: 1.2,
  pin: S =>
    S.phase === 'gone'
      ? null
      : S.phase === 'feed'
        ? { x: S.gx, z: S.gz, name: 'Feeding ground' }
        : { x: S.x, z: S.z, name: 'Whales' },
  spawn() {
    const p = openWater(220, 340, fwdA(), 1.6, 160);
    if (!p) return null;
    const g = waterAhead(p.x, p.z, 380, 520, Math.atan2(p.x - B.x, p.z - B.z), 1.6);
    if (!g) return null;
    const W = [];
    for (let k = 0; k < 3; k++) {
      const s = k ? 0.75 : 1;
      const m = whaleMake(s * 0.72);
      m.rotation.order = 'YXZ';
      SEV.g.add(m);
      W.push({
        m,
        ox: k === 0 ? 0 : k === 1 ? -7 : 8,
        oz: k === 0 ? 0 : -9 - k * 3,
        ph: k * 2.3,
        s,
        spout: 0
      });
    }
    const ring = softRing(12, 32, { color: 0xbfeee6, opacity: 0, torn: 0.8 });
    SEV.g.add(ring);
    if (typeof chime === 'function') chime([45, 52, 48], 0.5, 0.07);
    hint('whales · keep them company, but not too close');
    say(
      '',
      'Whales. A whole pod of them, rolling slowly through the swell. Keep them company, but give them room.'
    );
    return { W, ring, x: p.x, z: p.z, gx: g.x, gz: g.z, prog: 0, phase: 'swim', life: 420, feedT: 0 };
  },
  tick(S, dt) {
    const dG = Math.hypot(S.gx - S.x, S.gz - S.z),
      h = Math.atan2(S.gx - S.x, S.gz - S.z);
    let dMin = 1e9;
    if (S.phase === 'swim' && dG > 4) {
      S.x += Math.sin(h) * 3.1 * dt;
      S.z += Math.cos(h) * 3.1 * dt;
    }
    if (S.phase === 'gone') {
      S.goneT -= dt;
    }
    S.W.forEach((q, i) => {
      const ca = Math.cos(h),
        sa = Math.sin(h),
        fe = S.phase === 'feed',
        a = fe ? time * 0.25 + i * 2.1 : 0,
        ox = fe ? Math.sin(a) * 16 : q.ox,
        oz = fe ? Math.cos(a) * 16 : q.oz;
      const x = S.x + ox * ca + oz * sa,
        z = S.z - ox * sa + oz * ca;
      q.ph += dt * 0.55;
      const up = Math.max(0, Math.sin(q.ph)),
        sink = S.phase === 'gone' ? (3 - S.goneT) * 2 : 0;
      q.m.position.set(x, seaY(x, z) - 1.5 * q.s + 1.2 * up * q.s - sink, z);
      q.m.rotation.set(0.12 * Math.cos(q.ph), (fe ? a + Math.PI / 2 : h) + Math.PI, 0);
      beastSwim(q.m, time * 1.3 + i * 2, 0.7, S.phase === 'gone' ? 0.9 * Math.min(1, 3 - S.goneT) : 0);
      if (up > 0.85 && !q.spout && S.phase !== 'gone') {
        q.spout = 1;
        splash(x + Math.sin(h) * 3.4 * q.s, z + Math.cos(h) * 3.4 * q.s, 0.7);
        if (i === 0 && Math.random() < 0.4 && typeof chime === 'function') chime([43, 47], 0.6, 0.05);
      }
      if (up < 0.2) q.spout = 0;
      dMin = Math.min(dMin, dist2(x, z));
      q.x = x;
      q.y = q.m.position.y;
      q.z = z;
    });
    if (S.phase === 'gone') return S.goneT < 0;
    if (dMin < 8 && B.speed > 1.8) {
      S.phase = 'gone';
      S.goneT = 3;
      say('', 'Too close. The whales sound with a slap of their flukes and are gone.');
      thud(0.4);
      return false;
    }
    const d = dist2(S.x, S.z);
    if (S.phase === 'swim') {
      const near = d > 14 && d < 95;
      if (near) S.prog += dt;
      seaPill(
        '&#10044; <b>Whales</b> · ' +
          (near ? 'keeping them company' : d <= 14 ? 'too close!' : 'catch them up') +
          ' · ' +
          Math.round(Math.min(100, (S.prog / 60) * 100)) +
          '%'
      );
      if (dG < 6) {
        if (S.prog >= 45) {
          S.phase = 'feed';
          S.feedT = 150;
          LOG.sev2.whales++;
          saveLog();
          coins(15, 'whales');
          if (typeof progMet === 'function') progMet('whales');
          say(
            '',
            'The whales slow and circle. The water boils with small fish: they have brought you to their feeding ground. Cast a line!'
          );
        } else {
          S.phase = 'gone';
          S.goneT = 3;
          say('', 'The whales dive and do not come up near you again. Stay with them longer next time.');
        }
      }
      return S.t > S.life || d > 320;
    }
    // feeding: rich water
    S.feedT -= dt;
    S.ring.position.set(S.gx, seaY(S.gx, S.gz) + 0.1, S.gz);
    S.ring.material.opacity = 0.22 + 0.1 * Math.sin(time * 2);
    const inR = Math.hypot(B.x - S.gx, B.z - S.gz) < 34;
    if (inR) seaPill('&#10044; <b>The whales’ feeding ground</b> · fish bite fast here');
    return S.feedT < 0 || Math.hypot(B.x - S.gx, B.z - S.gz) > 300;
  }
};
const nearWhaleFeed = () => {
  const S = SEV.cur;
  return S && S.k === 'whales' && S.phase === 'feed' && Math.hypot(B.x - S.gx, B.z - S.gz) < 34;
};
FISH_CAST.push(() => {
  if (nearWhaleFeed()) FSH.bite *= 0.3;
});
{
  const _ss = spySubjects;
  spySubjects = function () {
    const L = _ss.apply(this, arguments);
    const S = SEV.cur;
    if (S && S.k === 'whales' && S.W[0].x !== undefined && S.phase !== 'gone')
      L.push(['whales', 'A pod of whales', S.W[0].x, S.W[0].y + 1.5, S.W[0].z, 420]);
    return L;
  };
}
// ---------- a tow ----------
//  She stays on your line until you tie up: no clock, nothing that turns up at sea and no reload takes her away (LOG.sev2.tow). In the harbour she is made
//  fast a little way off and is still there when you leave. Another harbour than she asked for will have her too, for half the money.
const TOWED = { L: [], t: 0 };
// what is left of her rig, got aboard: the spar lengthwise over the deck, the sail rolled round it and hanging a little to the inside
function towGear() {
  return prop(27, (K, C) => {
    const A = [1.12, 1.3, 2.1], Z = [0.12, 2.05, -4.35], at = (k, dx, dy) => [A[0] + (Z[0] - A[0]) * k + (dx || 0), A[1] + (Z[1] - A[1]) * k + (dy || 0), A[2] + (Z[2] - A[2]) * k];
    K.beam([at(-0.06), at(0.5), at(1)], u => 0.1 - 0.035 * u, 7, C.wood);
    for (const a of [0, 1, 2]) K.beam([at(-0.05, 0.04 * (a - 1), 0.03 * a), at(-0.13, 0.09 * (a - 1), 0.05 * a - 0.03)], u => 0.05 * (1 - u) + 0.008, 4, C.woodL);
    const B = [0.1, 0.17, 0.26, 0.35, 0.44, 0.53, 0.62, 0.7, 0.77].map((k, i) => at(k, -0.05 + 0.03 * Math.sin(i * 2.1), -0.1 - 0.03 * (i % 2)));
    K.beam(B, u => 0.09 + 0.19 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + 0.86 * u)), 0.6) * (1 + 0.12 * Math.sin(u * 23)), 8, (i, k) => ((i + k) % 3 ? C.sail : C.sailD));
    for (const k of [0.2, 0.36, 0.52, 0.67]) K.beam([at(k - 0.006, -0.05, -0.1), at(k + 0.006, -0.05, -0.1)], 0.3, 8, C.wood);
  });
}
function towBoat() {
  const m = bakedMesh('tow') || prop(27, (K, C) => {
    pHull(K, { L: 6.4, b: 1.12, d: 0.55, free: 0.74, sheer: 0.55, hull: '#5d7a5a', bottom: '#8a3f2e', stripe: C.cream, deck: 0.42 });
    // the stump of her mast, splintered
    K.beam([[0, 0.4, 0.6], [0.03, 1.7, 0.6]], [0.13, 0.12], 7, C.wood);
    pSailor(K, -0.35, 0.72, -0.7, { coat: C.ochre, hat: 'cap', hatC: C.navy, beard: '#7a5a3a', arm: s => [s * 0.5, 1.35, -0.05] }); // (waving both arms)
    pSailor(K, 0.1, 0.72, 2.2, { coat: '#6a7a86', hat: 'scarf', hatC: C.red });
  });
  m.rotation.order = 'YXZ';
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), toon(0xc0392b, { side: THREE.DoubleSide }));
  flag.position.set(0.48, 2.35, 0.6);
  const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x3b2c1e }));
  rope.visible = rope.frustumCulled = false;
  m.add(towGear(), flag);
  SEV.g.add(m, rope);
  return { m, flag, rope };
}
const towPay = S => Math.round(35 + S.d0 / 9);
function towSave(S) {
  LOG.sev2.tow = { to: S.T.o.name, d0: Math.round(S.d0), bonus: S.bonus | 0 };
  saveLog();
}
// on the line (from the start, or back again after a reload or a race)
function towOn(S) {
  S.state = 'tow';
  S.busy = 1;
  S.rope.visible = true;
  markSet(S.T.o.x, S.T.o.z, 'Tow to ' + S.T.o.name);
  towSave(S);
}
SEV_KINDS.tow = {
  w: 1,
  pin: S => (S.state === 'wait' ? { x: S.x, z: S.z, name: 'A sloop in trouble', red: 1 } : null),
  spawn() {
    const mk = isles().filter(
      e =>
        e.o.land !== false &&
        (typeof seaOpen !== 'function' || seaOpen(e.o.reg)) &&
        (e.o.main || troveLife(e) === 'Inhabited')
    )
      .map(e => ({ e, d: Math.hypot(e.o.x - B.x, e.o.z - B.z) }))
      .filter(q => q.d > 600 && q.d < 1700)
      .sort((a, b) => a.d - b.d);
    if (!mk.length) return null;
    const T = mk[Math.floor(Math.random() * Math.min(3, mk.length))].e,
      p = openWater(150, 240, fwdA(), 1.8, 120);
    if (!p) return null;
    say(
      '',
      'A sloop wallows ahead with her mast snapped off and a red flag flying. Her skipper waves both arms: can you tow them to ' +
        T.o.name +
        '?'
    );
    return Object.assign(towBoat(), { x: p.x, z: p.z, h: Math.random() * TAU, T, d0: Math.hypot(T.o.x - p.x, T.o.z - p.z), state: 'wait', life: 240 });
  },
  tick(S, dt) {
    const T = S.T,
      d = dist2(S.x, S.z);
    S.flag.rotation.y = 0.4 * Math.sin(time * 5);
    if (S.state === 'wait') {
      S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
      S.m.rotation.set(0.08 * Math.sin(time * 0.9), S.h, 0.12 * Math.sin(time * 0.7));
      seaPill('&#9875; <b>A sloop in trouble</b> · come alongside slowly · ' + Math.round(d) + ' m');
      if (d < 14 && B.speed < 3.5) {
        towOn(S);
        thud(0.3);
        say('', 'A line goes across and is made fast. She is heavy: pick your wind, and do not capsize. To ' + T.o.name + '.');
      }
      return S.t > S.life || d > 500;
    }
    // towing: she follows on the line, and drags
    const fx = -Math.sin(B.h),
      fz = -Math.cos(B.h),
      dx = B.x - fx * 3 - S.x,
      dz = B.z - fz * 3 - S.z,
      L = Math.hypot(dx, dz) || 1,
      free = (x, z) => groundH(x, z) < -0.5;
    if (L > 90) {
      S.x = B.x - fx * 16;
      S.z = B.z - fz * 16;
      S.h = B.h;
    } else if (L > 13) {
      const x = S.x + (dx / L) * (L - 13),
        z = S.z + (dz / L) * (L - 13);
      if (free(x, z) || !free(S.x, S.z) || L > 40) (S.x = x), (S.z = z);
      S.h += wrapA(Math.atan2(-dx, -dz) - S.h) * Math.min(1, dt * 1.6);
    }
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
    S.m.rotation.set(0.06 * Math.sin(time), S.h, 0.08 * Math.sin(time * 0.8));
    const P = S.rope.geometry.attributes.position;
    P.setXYZ(0, B.x - fx * 3, seaY(B.x, B.z) + 1.1, B.z - fz * 3);
    P.setXYZ(1, S.x - Math.sin(S.h) * 3.1, seaY(S.x, S.z) + 1.5, S.z - Math.cos(S.h) * 3.1);
    P.needsUpdate = true;
    B.speed -= B.speed * dt * 0.5;
    B.hv *= Math.max(0, 1 - dt * 1.2);
    const dT = Math.hypot(T.o.x - B.x, T.o.z - B.z);
    seaPill('&#9875; <b>Towing</b> ' + (landing && islandAt(landing.x, landing.z) === T ? 'her in · tap Dock' : 'to ' + T.o.name + ' · ' + fmtM(dT) + ' ' + dirWord(T.o.x, T.o.z)));
    if (CAP.t > 0) {
      say('', 'The tow line parts with a bang as you go over. The sloop drifts off; they will have to wait for someone else.');
      towLeave(S, true);
      towEnd(S);
      return true;
    }
    return false;
  },
  // tied up: the harbour takes her over
  dock(S, e) {
    if (S.state !== 'tow' || (e !== S.T && !(e.o.main || troveLife(e) === 'Inhabited'))) return false;
    const full = e === S.T,
      c0 = LOG.coins;
    coins(Math.round(towPay(S) * (full ? 1 : 0.5)), 'a tow to ' + e.o.name);
    LOG.sev2.tows++;
    if (typeof progMet === 'function') progMet('tow');
    jobDone({
      title: 'The sloop is safe',
      isl: '',
      say: full ? 'Her skipper pays every coin he has.' : 'It is not ' + S.T.o.name + ', but it is a harbour. Her skipper pays half.',
      plain: 1,
      pay: LOG.coins - c0
    });
    musicLift(1);
    towLeave(S, false, e);
    towEnd(S);
    return true;
  }
};
// let go of her: she stays where she is for as long as you are near, moored off the harbour or adrift
function towLeave(S, adrift, e) {
  SEV.g.remove(S.m);
  scene.add(S.m);
  if (!adrift) {
    // (a little way off along the shore, in deep water, clear of the way out)
    let best = null;
    for (let k = 0; k < 24; k++)
      for (const r of [22, 30, 40]) {
        const a = (k / 24) * TAU, x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r;
        if (![[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(q => groundH(x + q[0], z + q[1]) < -0.7)) continue;
        const s = Math.abs(Math.hypot(x - e.o.x, z - e.o.z) - Math.hypot(B.x - e.o.x, B.z - e.o.z)) + r * 0.3;
        if (!best || s < best.s) best = { s, x, z };
      }
    if (best) (S.x = best.x), (S.z = best.z);
    S.flag.visible = false;
  }
  TOWED.L.push({ m: S.m, x: S.x, z: S.z, h: S.h, v: adrift ? 0.35 : 0 });
}
SEA_TICKS.push(dt => {
  for (let i = TOWED.L.length - 1; i >= 0; i--) {
    const q = TOWED.L[i];
    q.x += Math.sin(WIND.wf || 0) * q.v * dt;
    q.z += Math.cos(WIND.wf || 0) * q.v * dt;
    q.m.position.set(q.x, seaY(q.x, q.z) - 0.2, q.z);
    q.m.rotation.set(0.05 * Math.sin(time * 0.9), q.h, 0.07 * Math.sin(time * 0.7));
    if (dist2(q.x, q.z) > 320) scene.remove(q.m), TOWED.L.splice(i, 1);
  }
  // back on the line after a reload, or when a race that swept the sea clean is over
  if ((TOWED.t -= dt) > 0) return;
  TOWED.t = 1;
  const W = LOG.sev2.tow;
  if (!W || SEV.cur || HBR.e || DOCK.on || REG.on || GD.on || END.ph || LOG.cross || MENU.title || RACE.state === 'on' || RACE.state === 'count' || (typeof wrcBusy === 'function' && wrcBusy()) || dirBusy()) return;
  const T = ISL.find(e => e.o.name === W.to);
  if (!T) return void delete LOG.sev2.tow;
  const S = Object.assign(towBoat(), { k: 'tow', t: 0, x: B.x + Math.sin(B.h) * 16, z: B.z + Math.cos(B.h) * 16, h: B.h, T, d0: W.d0, bonus: W.bonus });
  SEV.cur = S;
  towOn(S);
});
function towEnd(S) {
  if (LOG.mark && /^Tow to/.test(LOG.mark.name || '')) markClear();
  delete LOG.sev2.tow;
  saveLog();
  S.busy = 0;
}
// ---------- night lights ----------
SEV_KINDS.lights = {
  w: 2.5,
  pin: S => ({ x: S.x, z: S.z, name: 'Lights' }),
  ok: () => DARK > 0.45 && SPEC.sea !== 'witch',
  spawn() {
    const C = isles().filter(e => e.o.land !== false && !e.o.main)
      .map(e => ({ e, d: Math.hypot(e.o.x - B.x, e.o.z - B.z) }))
      .filter(q => q.d > 350 && q.d < 1400)
      .sort(() => Math.random() - 0.5);
    let cove = null,
      e = null;
    for (const c of C.slice(0, 6)) {
      for (let t = 0; t < 40 && !cove; t++) {
        const a = Math.random() * TAU,
          rr = c.e.o.r * (0.8 + Math.random() * 0.7) + 10,
          x = c.e.o.x + Math.sin(a) * rr,
          z = c.e.o.z + Math.cos(a) * rr;
        const g = groundH(x, z);
        if (g < -1.5 && g > -16) cove = { x, z };
      }
      if (cove) {
        e = c.e;
        break;
      }
    }
    if (!cove) return null;
    const p = openWater(60, 110, fwdA(), 1.2, 60) || openWater(50, 140, undefined, 0, 30);
    if (!p) return null;
    const O = [];
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 8, 6),
        new THREE.MeshBasicMaterial({
          color: 0xa8ffe4,
          transparent: true,
          opacity: 0.9,
          fog: false,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      const halo = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), m.material.clone());
      halo.material.opacity = 0.25;
      m.add(halo);
      SEV.g.add(m);
      O.push({ m, ph: k * 1.7, o: k * 5 });
    }
    const chest = prop(28, K => pChest(K, 0, 0.1, 0, 1, 0));
    chest.visible = false;
    SEV.g.add(chest);
    if (typeof chime === 'function') chime([57, 60, 64, 63], 0.35, 0.05);
    say(
      '',
      'Pale lights hang over the water, just ahead. They drift away as you come close... and wait for you.'
    );
    return {
      O,
      chest,
      x: p.x,
      z: p.z,
      gx: cove.x,
      gz: cove.z,
      isl: e.o.name,
      fals: Math.random() < 0.2,
      life: 400
    };
  },
  tick(S, dt) {
    const dG = Math.hypot(S.gx - S.x, S.gz - S.z),
      dB = dist2(S.x, S.z),
      hx = (S.gx - S.x) / (dG || 1),
      hz = (S.gz - S.z) / (dG || 1);
    const want = dB < 55 ? Math.min(8, B.speed + 2) : dB > 110 ? 0 : 1.5;
    if (dG > 3) {
      S.x += hx * want * dt;
      S.z += hz * want * dt;
    }
    S.O.forEach((q, i) => {
      q.ph += dt;
      const x = S.x + Math.sin(q.ph * 0.7 + i) * 3 - hx * q.o,
        z = S.z + Math.cos(q.ph * 0.6 + i) * 3 - hz * q.o;
      q.m.position.set(x, seaY(x, z) + 2 + 0.6 * Math.sin(q.ph * 1.3), z);
      q.m.material.opacity = 0.55 + 0.4 * Math.abs(Math.sin(q.ph * 2.3 + i));
    });
    seaPill('&#10022; <b>Lights on the water</b> · follow them · ' + Math.round(dB) + ' m');
    if (DARK < 0.3) {
      say('', 'The sky pales and the lights are simply gone, as if they were never there.');
      return true;
    }
    // the end: they close round the chest, climb, and go out one by one
    if (S.fin !== undefined) {
      S.fin += dt;
      S.chest.visible = true;
      S.chest.position.set(S.gx, seaY(S.gx, S.gz) + 0.1 + 0.8 * Math.min(1, S.fin), S.gz);
      S.O.forEach((q, i) => {
        const u = Math.max(0, S.fin - i * 0.5),
          a = q.ph * 1.6 + (i * TAU) / 4,
          r = 2.6 * Math.max(0.2, 1 - u * 0.12);
        q.m.position.set(S.gx + Math.sin(a) * r, seaY(S.gx, S.gz) + 1.6 + u * u * 0.9, S.gz + Math.cos(a) * r);
        q.m.scale.setScalar(1.6);
        q.m.material.opacity = Math.max(0, 1 - u / 4.4);
        q.m.children[0].material.opacity = 0.35 * q.m.material.opacity;
      });
      if (S.fin <= 5) return false;
      trovePiece('lights', 0.5); // (its card comes when they are gone, not in front of them)
      return true;
    }
    if (dG < 4) {
      S.chest.visible = !S.fals;
      S.chest.position.set(S.gx, seaY(S.gx, S.gz) + 0.1, S.gz);
      if (dist2(S.gx, S.gz) < 9) {
        LOG.sev2.lights++;
        saveLog();
        if (S.fals) {
          S.O.forEach(q => (q.m.visible = false));
          SHAKE = Math.max(SHAKE, 0.4);
          thud(0.6);
          say(
            '',
            'The lights go out, all at once. Nothing here. Only cold water off ' +
              S.isl +
              ', and the feeling of being watched.'
          );
          return true;
        }
        const n = 40 + Math.floor(Math.random() * 35);
        coins(n, 'what the lights showed you');
        if (typeof progMet === 'function') progMet('lights');
        say(
          '',
          'Where the lights stop, something bobs against the rocks of ' +
            S.isl +
            ': a little chest, sealed with wax. ' +
            n +
            ' coins inside.'
        );
        if (typeof chime === 'function') chime([69, 72, 76, 81], 0.3, 0.06);
        S.fin = 0;
        return false;
      }
    }
    return S.t > S.life || dB > 230;
  }
};
// tests and the dev menu can start one directly
function sevForce(k) {
  if (SEV.cur) sevClear();
  const S = SEV_KINDS[k].spawn();
  if (!S) return null;
  S.k = k;
  S.t = 0;
  SEV.cur = S;
  return S;
}
