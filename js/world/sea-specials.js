// =====================================================================
//  ONE SPECIAL THING PER SEA: something each sea lets you *do*, on top of how it looks (world/sea-ambience.js)
//   The Kingdoms       trading cogs cross the sea; come alongside slowly and hail them to trade
//   The Witch Waters   after dusk a trail of wisps lights up; sail through them in order and they lead to a chest
//   The Drowned Spires at low tide something glints at the foot of the drowned towers: sail close to salvage it
//   The Murk           the compass lies here; a foghorn sounds from your mark (or the nearest big harbour): steer by ear
//   The Ember Sea      sail through a glowing vent for a hot rush of speed; but watch for the bubbles before it blows
//   The Sleeping Sea   the slow rings on the glassy water are dreamfish rising: fish there
//   The Frozen Reach   stop too long and the ice closes round the hull; keep moving
//   The Maelstrom      the whole sea turns round its centre and pulls you in
//
//  Each is a small block with its own update below; SPEC_TICK lists them. To add one: write specX(dt) and add it there.
// =====================================================================
saveDefaults({ spec: { salv: {}, wisps: 0, hails: 0 } });
const SPEC = { sea: 'king', lie: 0, ice: 0, iceT: 0, hot: 0 };
const specNear = (x, z, r) => Math.hypot(B.x - x, B.z - z) < r;

// ---------- the Kingdoms: trading cogs ----------
const COG = { g: null, on: false, x: 0, z: 0, h: 0, sp: 6, t: 0, cd: 40, e: null, name: '' };
const COG_NAMES = [
  'the Margriet',
  'the Zeemeeuw',
  'the Goede Hoop',
  'the Drie Gebroeders',
  'the Salt Annie',
  'the Witte Swaen'
];
{
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bHail';
  b.textContent = 'Hail';
  document.body.append(b);
  b.onclick = () => {
    if (!COG.e) return;
    LOG.spec.hails++;
    openTrade(COG.e);
    say(COG.name, lineFrom('cog.hail') || 'Come aboard, quick, we have a tide to catch.');
  };
}
function cogEcon() {
  const pool = [
      ['cheese', 14],
      ['rope', 9],
      ['sea salt', 11],
      ['flour', 9],
      ['lamp oil', 16],
      ['tea', 24],
      ['spice', 28],
      ['timber', 10],
      ['honey', 15]
    ],
    sells = [];
  for (let k = 0; k < 4; k++) {
    const q = pool[Math.floor(Math.random() * pool.length)];
    if (!sells.some(s => s[0] === q[0])) sells.push([q[0], q[1]]);
  }
  return {
    sells,
    buys: [
      ['fish', 8],
      ['salted fish', 16],
      ['smoked fish', 21]
    ],
    made: []
  };
}
function specCog(dt) {
  const sea = SPEC.sea,
    want = sea === 'king' ? 1 : sea === 'mael' ? 0 : 0.35;
  if (!COG.on) {
    COG.cd -= dt * want;
    if (COG.cd < 0 && !ENC.cur) cogStart();
  }
  specCogMove(dt);
}
function cogStart() {
  {
    COG.cd = tuneR(TUNE.cogEvery);
    const sea = SPEC.sea,
      side = Math.random() < 0.5 ? -1 : 1,
      ahead = B.h + Math.PI,
      a = ahead + side * (0.5 + Math.random() * 0.4),
      d = 160 + Math.random() * 60;
    const x = B.x + Math.sin(a) * d,
      z = B.z + Math.cos(a) * d;
    if (groundH(x, z) > -4) return;
    if (!COG.g) {
      const r = mkRival(0x6a3a24, 0xe9dcc0, 'cog');
      COG.g = r.g;
      COG.rig = r.rig;
      COG.g.scale.setScalar(1.9);
    }
    COG.g.visible = true;
    COG.on = true;
    COG.x = x;
    COG.z = z;
    COG.h = ahead - (side * Math.PI) / 2 + (Math.random() - 0.5) * 0.4;
    COG.t = 0;
    COG.name = COG_NAMES[Math.floor(Math.random() * COG_NAMES.length)];
    COG.e = {
      o: { name: COG.name, reg: sea, main: false },
      lab: { econ: cogEcon(), name: { life: 'Inhabited' } }
    };
    hint('a trading cog, ' + COG.name + ' · come alongside slowly and hail her');
  }
}
function specCogMove(dt) {
  const b = $('bHail');
  if (!COG.on) {
    b.style.display = 'none';
    return;
  }
  COG.t += dt;
  const fx = -Math.sin(COG.h),
    fz = -Math.cos(COG.h);
  let sp = COG.sp;
  if (groundH(COG.x + fx * 30, COG.z + fz * 30) > -3) COG.h += dt * 0.6;
  COG.x += fx * sp * dt;
  COG.z += fz * sp * dt;
  COG.g.position.set(COG.x, seaY(COG.x, COG.z) - 0.3, COG.z);
  COG.g.rotation.set(0.03 * Math.sin(time * 0.8), COG.h, 0.05 * Math.sin(time * 0.6));
  COG.rig.rotation.y = 0.4;
  sailSet(COG.g.userData.main.geometry, 5, [0, 1.0, 0.12], [0, 6.0, 0.1], [0, 1.0, 2.5], 0.5, 0.02, time);
  sailSet(
    COG.g.userData.jib.geometry,
    4,
    [0, 1.32, -3.35],
    [0, 5.3, -0.05],
    [0, 1.15, -0.12],
    0.4,
    0.02,
    time + 1
  );
  const d = Math.hypot(B.x - COG.x, B.z - COG.z),
    close = d < 20 && B.speed < 4.5;
  b.style.display = close ? 'flex' : 'none';
  if (d < 7.5) {
    const k = (7.5 - d) / (d || 1);
    pushBoat((B.x - COG.x) * k, (B.z - COG.z) * k);
    bump();
  }
  if (close) ((COG.x -= fx * sp * dt * 0.85), (COG.z -= fz * sp * dt * 0.85)); // she heaves to while you're alongside
  if (d > 700 || COG.t > 260) {
    COG.on = false;
    COG.g.visible = false;
  }
}

// ---------- the Witch Waters: a trail of wisps ----------
const WISP = { list: [], i: 0, lost: 0, on: false, cd: 30, m: null, glow: null };
function specWisp(dt) {
  const night = smooth(0.25, 0.6, DARK);
  if (!WISP.on) {
    WISP.cd -= dt;
    if (SPEC.sea === 'witch' && night > 0.3 && WISP.cd < 0 && !ENC.cur && !GD.on && !(typeof END !== 'undefined' && END.ph)) wispStart();
  }
  wispMove(dt);
}
function wispStart() {
  {
    WISP.cd = tuneR(TUNE.wispEvery);
    let a = B.h + Math.PI + (Math.random() - 0.5) * 0.8,
      x = B.x + Math.sin(a) * 55,
      z = B.z + Math.cos(a) * 55;
    WISP.list.length = 0;
    for (let k = 0; k < 7; k++) {
      if (groundH(x, z) > -3) break;
      WISP.list.push({ x, z, on: false, ph: Math.random() * 6 });
      a += (Math.random() - 0.5) * 1.1;
      x += Math.sin(a) * 38;
      z += Math.cos(a) * 38;
    }
    if (WISP.list.length < 4) return;
    if (!WISP.m) {
      WISP.m = WISP.list.map(() => {
        const g = new THREE.Group();
        g.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.45, 10, 8),
            new THREE.MeshBasicMaterial({ color: 0xc8ffe8, fog: false })
          )
        );
        const s = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: SOFT_TEX,
            color: 0x6affc8,
            transparent: true,
            opacity: 0.7,
            depthWrite: false,
            fog: false
          })
        );
        s.scale.setScalar(5);
        g.add(s);
        scene.add(g);
        return g;
      });
    }
    WISP.list.forEach((w, k) => {
      w.on = k === 0;
    });
    WISP.i = 0;
    WISP.lost = 0;
    WISP.on = true;
    WISP.n = (WISP.n || 0) + 1;
    if (WISP.n < 5) say('', lineFrom('witch.wisp') || 'A cold green light bobs on the water ahead. Then another beyond it.');
  }
}
function wispMove(dt) {
  const night = smooth(0.25, 0.6, DARK);
  if (WISP.m)
    WISP.m.forEach((g, k) => {
      const w = WISP.list[k];
      g.visible = WISP.on && !!w && k >= WISP.i && k <= WISP.i + 1;
      if (!g.visible) return;
      g.position.set(
        w.x + Math.sin(time * 0.7 + w.ph) * 1.2,
        seaY(w.x, w.z) + 1.6 + 0.5 * Math.sin(time * 1.9 + w.ph),
        w.z + Math.cos(time * 0.6 + w.ph) * 1.2
      );
      g.children[1].material.opacity = k === WISP.i ? 0.55 + 0.3 * Math.sin(time * 5) : 0.18;
    });
  if (!WISP.on) return;
  const w = WISP.list[WISP.i],
    d = Math.hypot(B.x - w.x, B.z - w.z);
  if (d < 7) {
    ping(1320 + WISP.i * 110);
    WISP.i++;
    WISP.lost = 0;
    if (WISP.i >= WISP.list.length) {
      WISP.on = false;
      LOG.spec.wisps++;
      const c = 30 + Math.floor(Math.random() * 40);
      coins(c);
      musicLift(1);
      say(
        '',
        (lineFrom('witch.chest') ||
          'The last light sinks, and something knocks against the hull: a little chest on a rope.') +
          ' +' +
          c +
          ' coins.'
      );
      saveLog();
    }
  } else if (d > 160) {
    WISP.lost += dt;
    if (WISP.lost > 18) {
      WISP.on = false;
      hint('the lights have gone out');
    }
  }
}

// ---------- the Drowned Spires: salvage at low tide ----------
const GLINT = (() => {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: SOFT_TEX,
      color: 0xfff0b0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    })
  );
  s.scale.setScalar(3.5);
  scene.add(s);
  return s;
})();
function specSalvage(dt) {
  GLINT.material.opacity = 0;
  if (SPEC.sea !== 'drown' || TIDE.v > 0.32) return;
  let best = null,
    bd = 1e9;
  for (const it of AMB.cells.values()) {
    if (!it || it.kind !== 'spire') continue;
    const day = LOG.spec.salv[it.key];
    if (day !== undefined && LOG.food.day - day < 2) continue;
    const d = Math.hypot(B.x - it.x, B.z - it.z);
    if (d < bd) {
      bd = d;
      best = it;
    }
  }
  if (!best || bd > 300) return;
  const gx = best.x + (best.solid || 3) + 1.5,
    gz = best.z;
  GLINT.position.set(gx, seaY(gx, gz) + 0.4, gz);
  GLINT.material.opacity = 0.5 + 0.45 * Math.sin(time * 6);
  GLINT.scale.setScalar(2.5 + Math.sin(time * 3));
  if (Math.hypot(B.x - gx, B.z - gz) < 6 && B.speed < 5) {
    LOG.spec.salv[best.key] = LOG.food.day;
    const g = Math.random() < 0.5 ? 'old coins' : 'salvage';
    if (holdN() < HOLD_MAX) {
      holdAdd(g, 1);
      say(
        '',
        lineFrom('drown.salvage') || 'Between the drowned stones, at the foot of the tower: ' + g + '.'
      );
      ping(990);
    } else hint('something glints below, but your hold is full');
  }
}

// ---------- the Murk: the compass lies, the foghorn tells the truth ----------
let _hornT = 8,
  _murkTold = false;
function foghorn(pan, v) {
  if (!AU.C) return;
  const C = AU.C,
    t = C.currentTime,
    p = C.createStereoPanner ? C.createStereoPanner() : null,
    g = C.createGain(),
    f = C.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 420;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.4);
  g.gain.setValueAtTime(v, t + 2.0);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
  for (const fr of [98, 147.5]) {
    const o = C.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = fr;
    o.connect(f);
    o.start(t);
    o.stop(t + 3.3);
  }
  f.connect(g);
  if (p) {
    p.pan.value = pan;
    g.connect(p);
    p.connect(C.destination);
  } else g.connect(C.destination);
}
function specMurk(dt) {
  const k = SPEC.sea === 'murk' ? 1 : 0;
  SPEC.lie +=
    ((k ? 0.9 * Math.sin(time * 0.11) + 0.5 * Math.sin(time * 0.37 + 2) : 0) - SPEC.lie) *
    Math.min(1, dt * 0.5);
  if (!k) return;
  if (!_murkTold) {
    _murkTold = true;
    say(
      '',
      lineFrom('murk.compass') ||
        'The compass needle swings and will not settle. Listen instead: a foghorn calls from somewhere.'
    );
  }
  _hornT -= dt;
  if (_hornT < 0) {
    _hornT = smooth(2500, 300, 0) * 0 + 9 + Math.random() * 3;
    let tx = null,
      tz = null;
    if (LOG.mark) {
      tx = LOG.mark.x;
      tz = LOG.mark.z;
    } else {
      let bd = 1e9;
      for (const e of ISL) {
        if (!e.o.main) continue;
        const d = Math.hypot(e.o.x - B.x, e.o.z - B.z);
        if (d < bd) {
          bd = d;
          tx = e.o.x;
          tz = e.o.z;
        }
      }
    }
    if (tx === null) return;
    const camYaw = Math.atan2(camera.position.x - B.x, camera.position.z - B.z) + Math.PI,
      ang = Math.atan2(tx - B.x, tz - B.z),
      rel = wrapA(ang - camYaw);
    const d = Math.hypot(tx - B.x, tz - B.z);
    foghorn(clamp(Math.sin(rel) * -1, -1, 1) * 0.9, 0.05 + 0.25 * smooth(2500, 200, d));
  }
}

// ---------- the Ember Sea: hot vents ----------
function specEmber(dt) {
  SPEC.hot = Math.max(0, SPEC.hot - dt);
  if (SPEC.sea !== 'ember') return;
  for (const it of AMB.cells.values()) {
    if (!it || it.kind !== 'vent') continue;
    it.blow = (it.blow === undefined ? 6 + Math.random() * 14 : it.blow) - dt;
    const d = Math.hypot(B.x - it.x, B.z - it.z),
      R = (it.glow ? it.glow.scale.x : 10) * 0.9;
    if (it.blow < 2.2 && it.blow > 0 && d < 120 && Math.random() < dt * 8)
      splash(it.x + (Math.random() - 0.5) * R, it.z + (Math.random() - 0.5) * R, 0.6); // the bubbles: it is about to blow
    if (it.blow < 0) {
      it.blow = 14 + Math.random() * 14;
      splash(it.x, it.z, R * 0.9);
      if (d < 120) thud(0.5 * (1 - d / 120));
      if (d < R) {
        hitBoat(2, 'the vent blew under you');
      }
    } else if (d < R && it.blow > 2.2 && SPEC.hot < 5) {
      if (SPEC.hot <= 0.1) hint('a hot rush of water carries you');
      SPEC.hot = 6;
    }
  }
  if (SPEC.hot > 0) {
    const f = 0.04 * Math.min(1, SPEC.hot / 2);
    B.speed += f * (11 - B.speed) * dt * 10;
  }
}

// ---------- the Sleeping Sea: dreamfish rise in the rings ----------
const nearRings = () => {
  if (SPEC.sea !== 'sleep') return false;
  for (const it of AMB.cells.values())
    if (it && it.kind === 'rings' && Math.hypot(B.x - it.x, B.z - it.z) < 26) return true;
  return false;
};
{
  const _pick0 = fishPick;
  fishPick = function () {
    if (nearRings() && Math.random() < 0.7) {
      const f = FISH.list.find(q => q.id === 'dreamfish');
      if (f) return f;
    }
    return _pick0();
  };
  FISH_CAST.push(() => {
    if (!nearRings()) return;
    FSH.bite *= 0.35;
    hint('the rings on the water: something is rising here');
  });
}

// ---------- the Frozen Reach: the ice closes in ----------
const ICE = (() => {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 7, 28, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xeaf4f8, transparent: true, opacity: 0, depthWrite: false })
  );
  m.renderOrder = 2;
  scene.add(m);
  return m;
})();
let _iceTold = false;
function specFrost(dt) {
  const fr = SPEC.sea === 'frost' && CAP.t <= 0;
  if (fr && B.speed < 1.6) {
    SPEC.iceT += dt;
    // (ice sheathing: the ice takes longer to close, and breaks off quicker)
    const sh = typeof refitLv === 'function' ? refitLv('ice') : 0;
    if (SPEC.iceT > 6 + 3 * sh) SPEC.ice = Math.min(1, SPEC.ice + dt / (25 + 10 * sh));
    if (SPEC.ice > 0.15 && !_iceTold) {
      _iceTold = true;
      say('', lineFrom('frost.ice') || 'Ice is creeping across the water toward the hull. Keep her moving!');
    }
  } else {
    SPEC.iceT = 0;
    if (SPEC.ice > 0 && B.speed > 2.5) {
      if (SPEC.ice > 0.3 && Math.random() < dt * 3) thud(0.25);
      SPEC.ice = Math.max(0, SPEC.ice - dt * (fr ? 0.12 : 0.5));
    } else if (!fr) SPEC.ice = Math.max(0, SPEC.ice - dt * 0.5);
  }
  if (SPEC.ice > 0.05) B.speed *= 1 - Math.min(0.8, SPEC.ice) * dt * 1.2;
  ICE.material.opacity = Math.min(0.85, SPEC.ice * 1.1);
  ICE.visible = SPEC.ice > 0.01;
  ICE.position.set(B.x, seaY(B.x, B.z) + 0.12, B.z);
  ICE.scale.setScalar(2.2 - 1.2 * SPEC.ice);
}

// ---------- the Maelstrom: everything turns round the centre and drifts in ----------
function specMael(dt) {
  if (typeof MZ !== 'function') return;
  const m = MZ(),
    dx = m.x - B.x,
    dz = m.z - B.z,
    d = Math.hypot(dx, dz),
    // (it used to reach right into the Sleeping Sea and drag even an anchored boat along: there it only tugs close by)
    R = m.r * (SPEC.sea === 'mael' || (typeof END !== 'undefined' && END.ph) ? 6 : 2.2);
  if (d > R || d < 1) return;
  const k = smooth(R, m.r * 1.2, d) * (B.anchor ? 0.05 : 1),
    ux = dx / d,
    uz = dz / d;
  pushBoat((ux * 0.8 + uz * 2.2) * k * dt * 2.2, (uz * 0.8 - ux * 2.2) * k * dt * 2.2);
}

// ---------- every frame ----------
function specialsTick(dt) {
  SPEC.sea = typeof seaAt === 'function' ? seaAt(B.x, B.z) : 'king';
  specCog(dt);
  specWisp(dt);
  specSalvage(dt);
  specMurk(dt);
  specEmber(dt);
  specFrost(dt);
  specMael(dt);
}
