// =====================================================================
//  THE ENDING (docs/story.md, "The ending")
//   1. Free the Wren: ram the cracks in the ice round the Frozen Ship, climb aboard, sail her.
//   2. Vane's chase to the Maelstrom, in three stretches: open water, the ice field, the williwaws.
//      Caught: "Not again. Not this time." and back to the start of that stretch.
//   3. The Maelstrom: a spiral in past the wrecks of every loop, then the eye: still, silent, starry.
//      Pip on the water: "You came back again, Papa." Vane right behind. Then into the dark at the centre.
//   4. You are the wind: bring the Wren home to Zoutmond, Vane and Pip at the helm. Credits.
//   5. After: sail on as Pip, in the Wren. At Zoutmond she writes her name in the book. And one wrong detail.
// =====================================================================
saveDefaults({ story: { wren: 0, end: 0, book: 0 } });
const END = { g: new THREE.Group(), floes: [], wrecks: [], ph: null };
scene.add(END.g);
const frozenShip = () => (typeof WON !== 'undefined' ? WON.list.find(w => w.reg === 'frost') : null);

// ---------- sailing the Wren ----------
function wrenBoard() {
  if (END.boarded) return;
  END.boarded = true;
  const hid = meshyParts('boat', boat, false);
  if (boat.userData.meshyG) hid.push(boat.userData.meshyG);
  for (const c of hid) {
    c.userData.wrenVis = c.visible;
    c.visible = false;
  }
  END.hid = hid;
  const W = wrenMesh('hull');
  // (the game's own rig does the sailing; her tiller is his, moved back to her stern)
  B.till.visible = true;
  B.till.position.set(0, 1.28, 3.34);
  hid.splice(hid.indexOf(B.till), hid.includes(B.till) ? 1 : 0);
  W.userData.meshyKeep = true;
  boat.add(W);
  W.traverse(o => o.isMesh && BLIGHT.add(o)); // (she throws a shadow too)
  END.wren = W;
  shipApply(); // (nothing of the pirate sloop on her)
}
// she is bigger and faster than the little boat
{
  const _k = boatSpeedK;
  boatSpeedK = function () {
    return _k.apply(this, arguments) * (LOG.story.wren ? 1.15 : 1);
  };
}
// the father on deck, or (after the end) grown-up Pip
function endHero() {
  const H = B.hero && B.hero.g;
  if (!H) return;
  const gone = LOG.story.end || END.ph === 'wind';
  H.visible = !gone;
  if (gone && !END.pip) {
    END.pip = pipFigure('pipgrown');
    END.pip.position.set(0.3, 0.62, 1.75);
    END.pip.rotation.y = Math.PI;
    castAct(END.pip, 'helm');
    END.pip.userData.meshyKeep = true;
    boat.add(END.pip);
  }
  if (END.pip) END.pip.visible = !!gone;
  // (the Wren's deck, or the floor of the little boat)
  for (const f of [END.pip, END.vaneFig]) if (f) f.position.y = END.wren ? 0.62 : 0.43;
}
function vaneFigure() {
  const g = castFigure('vane');
  g.userData.meshyKeep = true;
  return g;
}

// ---------- 1. free the Wren ----------
function frostStart(e) {
  const W = frozenShip();
  if (!W) return say('', 'The Frozen Ship is out on the ice somewhere. (It isn’t on your chart yet.)');
  END.ph = 'go';
  if (typeof markSet === 'function') markSet(W.x, W.z, 'The Wren');
  say('', 'Out onto the ice, to the ship. Sigrun’s dog follows you to the end of the quay and won’t go further.');
}
function iceBegin() {
  const W = frozenShip();
  END.ph = 'ice';
  GD.on = 'frost';
  END.g.clear();
  END.cracks = [];
  const a0 = Math.atan2(B.x - W.x, B.z - W.z);
  for (let k = 0; k < 8; k++) {
    const a = a0 + (k - 3.5) * 0.33,
      x = W.x + Math.sin(a) * 24,
      z = W.z + Math.cos(a) * 24;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 1.2),
      new THREE.MeshBasicMaterial({ color: 0x9fe6ff, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })
    );
    m.rotation.set(-Math.PI / 2, 0, a + Math.PI / 2);
    END.g.add(m);
    END.cracks.push({ x, z, m, done: false });
  }
  // one at a time, from side to side: you have to come round and take a run at each (it used to be over in a quarter of a minute)
  END.cracks = [3, 7, 1, 5, 0, 6, 2, 4].map(k => END.cracks[k]);
  evBegin('frost', 'The Wren', 'Ram the crack that glows, at speed, to break her free. Then the next.', 'find');
  say('', 'Close up she is perfect. The paint, the ropes coiled the way you coil them. The little bird on her bow. Your hands are shaking.');
}
function iceTick(dt) {
  const left = END.cracks.filter(c => !c.done).length;
  gdHud('The ice · ' + (8 - left) + ' of 8 cracks broken', (8 - left) / 8, '#9fe6ff');
  const nx = END.cracks.find(c => !c.done);
  for (const c of END.cracks) {
    if (c.done) continue;
    c.m.position.set(c.x, seaY(c.x, c.z) + 0.2, c.z);
    c.m.material.opacity = c === nx ? 0.6 + 0.4 * Math.abs(Math.sin(time * 3)) : 0.13;
    c.m.scale.setScalar(c === nx ? 1.25 : 0.8);
    if (c !== nx) continue;
    if (Math.hypot(c.x - B.x, c.z - B.z) < 7) {
      if ((B.speed || 0) > 2.6) {
        c.done = true;
        END.g.remove(c.m);
        thud(1);
        splash(c.x, c.z, 0.5);
        hullWear(3, 'ice');
        ping(520 + 50 * (8 - left));
        B.speed *= 0.4;
        if (left === 1) return iceFree();
        say('', ['A crack runs out across the ice like a shout.', '', 'The ice groans.', '', 'She shifts. Just a little.', '', 'One more.'][8 - left]);
      } else if (!c.told) {
        c.told = 1;
        say('', 'Not like that. Back off, and hit it at speed.');
      }
    }
  }
}
function iceFree() {
  const W = frozenShip();
  W.freed = true;
  W.col = [];
  if (typeof STACKS !== 'undefined') for (let i = STACKS.length - 1; i >= 0; i--) if (STACKS[i].o && STACKS[i].o.s > 10 && Math.hypot(STACKS[i].o.x - W.x, STACKS[i].o.z - W.z) < 30) STACKS.splice(i, 1);
  gdHud(null);
  evDone('frost', true, 'She’s free.');
  // aboard her now; your little boat goes home on its own
  LOG.story.wren = 1;
  LOG.hull = 100; // (she is another boat: the worn planks were the little one's)
  saveLog();
  const a0 = Math.atan2(B.x - W.x, B.z - W.z);
  B.x = W.x;
  B.z = W.z;
  wrenBoard();
  vaneBehind(380);
  const V = END.vane;
  // her flagship sails while we watch
  const come = dt => {
    V.x -= Math.sin(V.h) * 5 * dt;
    V.z -= Math.cos(V.h) * 5 * dt;
    vanePlace();
  };
  const crack = n => () => {
    thud(1);
    cineSfx('boom', 0.35);
    SHAKE = 1;
    for (let k = 0; k < n; k++) {
      const a = a0 + Math.PI + (Math.random() - 0.5) * 2.6; // (on her far side, so she is not hidden)
      splash(B.x + Math.sin(a) * 5, B.z + Math.cos(a) * 5, 0.6);
    }
  };
  vanePlace();
  cutPlay(
    [
      {
        // low at the ice, before it goes
        cut: 'fade', grade: 'cold', lens: [44, 34], shake: 0.5, slow: 0.6, hush: 0.9, min: 5, roll: [0, 0.07],
        from: cutOrbit(B.x, B.z, 17, 1.6, a0 - 0.5, a0 - 0.2), look: () => [B.x, B.y + 2.4, B.z],
        lines: ['', 'The ice lets go of her all at once, with a sound like a held breath let out.'],
        on: () => { cineSfx('groan', 0.6); cineSfx('riser', 0.2); },
        at: [[0.36, crack(5)], [0.5, crack(3)], [0.72, crack(6)]]
      },
      {
        // and she is only a boat, on the water, after twenty years
        lens: [54, 40], shake: 0.12, hush: 0.4, min: 5.5,
        from: cutOrbit(B.x, B.z, 34, 16, a0 + 0.2, a0 + 0.9), to: cutOrbit(B.x, B.z, 22, 4, a0 + 0.2, a0 + 1.5), look: () => [B.x, B.y + 3.4, B.z],
        lines: [''], on: () => musicLift(1.5)
      },
      {
        grade: 'gold', lens: [32, 24], shake: 0.14, hush: 0.7,
        from: cutFace(B.hero, { d: 2.7, a: -0.55, h: -0.3 }), look: cutEyes(B.hero, -0.06),
        lines: ['You climb aboard. The tiller is cold. It fits your hand exactly.'], on: () => cineSfx('heart', 0.3, 1.2)
      },
      {
        lens: 46, shake: 0.2, roll: [0, -0.04],
        from: cutBoat(5, -9, 1.2), to: cutBoat(3.4, -12, 2.4), look: cutBoat(0, 14, 2),
        lines: ['You cast your little boat off and let the current take her back to Frostgard. She knows the way. So does this one.']
      },
      {
        // the horn
        grade: 'cold', lens: [17, 11], shake: 0.3, hush: 0.97, slow: 0.7, min: 5.5, tick: come,
        from: cutBoat(1.5, -11, 1.4), look: () => [V.x, seaY(V.x, V.z) + 6, V.z],
        lines: ['', 'Then, from the edge of the ice: a horn. A grey flagship, every sail set.'],
        on: () => foghorn(0, 0.6), at: [[0.42, () => { cineSfx('braam', 0.45); foghorn(0, 0.5); }]]
      },
      {
        // under her bow
        grade: 'cold', lens: 62, shake: 0.7, slow: 0.55, min: 3.6, roll: [0.06, 0.13], hush: 0.5, tick: come,
        from: cutOn(V.m, 5.5, 0.5, -17), look: cutOn(V.m, 0, 6.5, -4), lines: ['']
      },
      {
        grade: 'cold', lens: [34, 22], shake: 0.35, hush: 0.85, tick: come,
        from: cutFace(V.fig, { d: 3, a: 0.45, h: -0.22 }), look: cutEyes(V.fig, -0.04),
        lines: ['Admiral Vane has seen her old boat sail again.', '“NOT HER. You don’t get to take HER too.”'],
        on: () => { castLook(V.fig, { x: B.x, y: 1, z: B.z }); castAct(V.fig, 'hold'); cineSfx('heart', 0.4, 0.5); },
        at: [[0.5, () => { castAct(V.fig, 'point', 4); cineSfx('braam', 0.5); }]]
      }
    ],
    () => chaseBegin()
  );
}
SEA_TICKS.push(() => {
  const W = frozenShip();
  if (W && (W.freed || LOG.story.wren)) {
    W.freed = true;
    W.col = [];
    for (const c of W.g.children) c.visible = false;
  }
});

// ---------- 2. Vane's chase ----------
// while she is after you nobody else says a word: no prices, no planks, no place names, no tips. Only her, the ice and the wind
const CHQ = { ok: 0 };
function chaseSay(t, now) {
  CHQ.ok = 1;
  try {
    (now ? sayNow : say)('', t);
  } finally {
    CHQ.ok = 0;
  }
}
{
  const hush = () => END.ph === 'chase' && !CHQ.ok,
    _s = say, _n = sayNow, _e = evShow, _h = hint;
  say = function () {
    if (!hush()) return _s.apply(this, arguments);
  };
  sayNow = function () {
    if (!hush()) return _n.apply(this, arguments);
  };
  evShow = function () {
    if (!hush()) return _e.apply(this, arguments);
  };
  hint = function () {
    if (!hush()) return _h.apply(this, arguments);
  };
  const st = document.createElement('style');
  st.textContent = 'body.chaseOn :is(#place,#hint,#enc,#seaPill,#cargoHud,#qhud,#evPin,#coin,.seaPop){opacity:0!important;pointer-events:none!important}';
  document.head.append(st);
  SEA_TICKS.push(() => {
    const on = END.ph === 'chase';
    if (document.body.classList.contains('chaseOn') !== on) document.body.classList.toggle('chaseOn', on);
  });
}
function chaseBegin() {
  LQ.length = 0; // (what was still waiting to be said, or half said, is not about this)
  lineEl.style.opacity = 0;
  lineT = 0;
  if (typeof CALM !== 'undefined') {
    CALM.q.length = 0;
    CALM.hint = null;
  }
  const m = MZ();
  END.ph = 'chase';
  GD.on = 'frost';
  END.g.clear();
  END.floes = [];
  LOG.open = SEA_ORDER.length; // the Maelstrom opens: there is nowhere else to go
  saveLog();
  END.S = { x: B.x, z: B.z };
  END.M = { x: m.x, z: m.z, r: m.r };
  END.D0 = Math.hypot(m.x - B.x, m.z - B.z);
  END.st = 0;
  END.lost = 0;
  END.cp = [{ x: B.x, z: B.z }];
  END.will = 10;
  END.wcd = 0;
  END.gun = 8;
  LOG.story.vane.frost = 1; // (the Story tab)
  END.whis = 0;
  if (LOG.story.vane.night) setTimeout(() => END.ph === 'chase' && chaseSay(lineFrom('vn.chase')), 7000);
  chaseLine();
  if (typeof markSet === 'function') markSet(m.x, m.z, 'The Maelstrom');
  CHQ.ok = 1;
  evBegin('chase', 'Admiral Vane', 'Outrun her to the Maelstrom. She’s faster on open water: use every shift of wind.', 'danger');
  CHQ.ok = 0;
}
// the start of a stretch: your bow on the Maelstrom and she right astern. (She used to come up behind wherever your bow happened to
// point: with the Maelstrom the other way, you turned round and sailed straight into her, over and over)
function chaseLine() {
  B.h = Math.atan2(-(END.M.x - B.x), -(END.M.z - B.z));
  vaneBehind(380);
}
// put her flagship on the water where she is
function vanePlace() {
  const V = END.vane;
  V.m.position.set(V.x, seaY(V.x, V.z) - 0.3, V.z);
  V.m.rotation.set(0.04 * Math.sin(time), V.h, 0.08);
}
function vaneBehind(r) {
  if (!END.vane) {
    END.vane = { m: storyFlagship() };
    END.vane.fig = vaneFigure();
    END.vane.fig.position.set(1.25, 2.77, 3.5); // on the quarterdeck, at the rail
    END.vane.fig.rotation.y = Math.PI;
    castAct(END.vane.fig, 'hold');
    END.vane.m.add(END.vane.fig);
  }
  const a = B.h + Math.PI;
  END.vane.x = B.x - Math.sin(a) * r;
  END.vane.z = B.z - Math.cos(a) * r;
  END.vane.h = B.h;
  END.vane.v = 3;
}
function chaseTick(dt) {
  const V = END.vane,
    M = END.M,
    dM = Math.hypot(M.x - B.x, M.z - B.z),
    f = clamp(1 - dM / END.D0, 0, 1);
  const st = f < 0.33 ? 0 : f < 0.66 ? 1 : 2;
  if (st > END.st) {
    END.st = st;
    END.cp[st] = { x: B.x, z: B.z };
    if (st === 1) chaseSay('The ice field. Weave through the floes: her flagship is too big, she has to go round.');
    if (st === 2) chaseSay('The last stretch. The wind comes down off the ice in fists. Williwaws. Like that night. Less sail when they come.');
  }
  // Vane steers straight for you
  const dx = B.x - V.x,
    dz = B.z - V.z,
    d = Math.hypot(dx, dz),
    toB = Math.atan2(-dx, -dz);
  V.h += clamp(wrapA(toB - V.h), -0.4 * dt, 0.4 * dt);
  const top = (D.sail.speed || 8) * Math.max(0.45, WIND.ws) * boatSpeedK();
  // (and each time she catches you she is a little slower the next: this is a story, not an exam)
  const k = [0.93, 0.7, 0.88][END.st] * (d > 500 ? 1.2 : d < 120 ? 0.85 : 1) * Math.max(0.7, 1 - 0.06 * (END.lost || 0));
  V.v += (top * k - V.v) * Math.min(1, dt * 0.4);
  V.x -= Math.sin(V.h) * V.v * dt;
  V.z -= Math.cos(V.h) * V.v * dt;
  V.m.position.set(V.x, seaY(V.x, V.z) - 0.3, V.z);
  V.m.rotation.set(0.04 * Math.sin(time), V.h, 0.08);
  castLook(V.fig, { x: B.x, y: B.y + 1, z: B.z });
  gdHud(['Open water', 'The ice field', 'The williwaws'][END.st] + ' · Vane ' + Math.round(d) + ' m · ' + (dM / 1000).toFixed(1) + ' km to go', f, d < 100 ? '#e04a2a' : '#9fc8ff');
  // her bow gun
  END.gun -= dt;
  if (END.gun < 0 && d < 220 && d > 30 && Math.abs(wrapA(toB - V.h)) < 0.2) {
    END.gun = 10;
    const tx = B.x,
      tz = B.z;
    thud(0.6);
    castAct(V.fig, 'point', 2.6);
    setTimeout(() => {
      castAct(V.fig, 'hold');
      splash(tx, tz, 0.4);
      if (Math.hypot(B.x - tx, B.z - tz) < 6) {
        hullWear(7, 'cannon');
        thud(0.9);
      }
    }, 1400);
    if (!END.toldGun) {
      END.toldGun = 1;
      chaseSay('Her bow gun. She means it. Keep off her bow.');
    }
  }
  // the ice field: floes ahead of you
  if (END.st === 1 && END.floes.length < 28 && Math.random() < dt * 2.2) {
    const a = B.h + (Math.random() - 0.5) * 1.6,
      r = 70 + Math.random() * 90,
      x = B.x - Math.sin(a) * r,
      z = B.z - Math.cos(a) * r,
      s = 4 + Math.random() * 7;
    const m = propFloe();
    m.scale.set(s / 2.1, 1.6, s / 2.1);
    m.rotation.y = Math.random() * TAU;
    END.g.add(m);
    END.floes.push({ x, z, s, m });
  }
  for (const F of END.floes.slice()) {
    F.m.position.set(F.x, seaY(F.x, F.z) * 0.5, F.z);
    const dd = Math.hypot(F.x - B.x, F.z - B.z);
    if (dd < F.s + 1.2 && (F.cd || 0) < time) {
      F.cd = time + 2;
      B.speed *= 0.4;
      hullWear(2, 'ice');
      thud(0.7);
    }
    if (dd > 400 || END.st !== 1) {
      END.g.remove(F.m);
      END.floes.splice(END.floes.indexOf(F), 1);
    }
  }
  // the williwaws: a warning, then the knock-down
  if (END.st === 2) {
    END.will -= dt;
    if (END.will < 0 && !END.wcd) {
      END.wcd = 3.2;
      chaseSay('Williwaw! It’s coming down off the ice. Less sail, now!', 1);
      if (typeof thunder === 'function') thunder(0.4, 0);
    }
    if (END.wcd) {
      END.wcd -= dt;
      if (END.wcd <= 0) {
        END.wcd = 0;
        END.will = 12 + Math.random() * 6;
        if (!B.reef && typeof capsize === 'function') {
          capsize('williwaw');
          chaseSay('It knocks her flat, just like that night. Get her up. GET HER UP.');
        } else {
          B.speed *= 0.8;
          chaseSay(!END.reefd ? (LOG.story.vane.night ? 'Her line runs through your hands and holds. You wait for them to shake it out again. They don’t.' : 'You take the reef in, and wait for your hand to shake it out again. It doesn’t.') : 'Reefed. She heels hard, and rides it out. This time.');
          END.reefd = 1;
        }
      }
    }
  }
  // caught
  if (d < 16) {
    GD.on = null;
    gdHud(null);
    gdFade('Her flagship comes alongside. She looks straight at you. “Not again. Not this time.”', () => {
      const P = END.cp[END.st] || END.cp[0];
      B.x = P.x;
      B.z = P.z;
      END.lost++;
      B.speed = 4;
      if (typeof CAP !== 'undefined') CAP.t = 0;
      END.floes.forEach(F => END.g.remove(F.m));
      END.floes = [];
      LOG.hull = Math.max(LOG.hull, 60);
      chaseLine();
      GD.on = 'frost';
      chaseSay('Again. From the start of the ' + ['open water', 'ice field', 'williwaws'][END.st] + '.');
    }, 2400);
    return;
  }
  // the Maelstrom
  if (dM < M.r) maelBegin();
}

// ---------- 3. the Maelstrom, and the eye ----------
function maelBegin() {
  END.let = 0;
  END.ph = 'mael';
  GD.on = 'frost';
  LOG.guard.frost = (LOG.food && LOG.food.day) || 1;
  saveLog();
  gdHud(null);
  evDone('chase', true, 'You reached the Maelstrom.');
  END.g.clear();
  END.floes = [];
  END.music = D.look.music;
  const M = END.M;
  END.eye = M.r * 0.22;
  // the wrecks of every loop, round the spiral: older and older toward the eye
  END.wrecks = [];
  for (let k = 0; k < 34; k++) {
    const f = k / 34,
      r = M.r * (0.95 - 0.68 * f),
      a = f * TAU * 2.4 + Math.atan2(B.x - M.x, B.z - M.z),
      x = M.x + Math.sin(a) * r,
      z = M.z + Math.cos(a) * r;
    const age = f;
    const m = propHulk(age);
    m.rotation.order = 'YXZ';
    m.rotation.set(0.12 * age, Math.random() * TAU, 0.15 + 0.3 * age);
    END.g.add(m);
    END.wrecks.push({ x, z, m, age });
  }
  // Pip on the water, by the dark at the centre
  const ba = Math.atan2(B.x - M.x, B.z - M.z);
  END.pipAt = { x: M.x + Math.sin(ba) * 30, z: M.z + Math.cos(ba) * 30 };
  END.pipG = pipFigure('pipsea');
  const glow = gdGlow(0x9fd8ff, 3);
  glow.position.y = 0.7;
  END.pipG.add((END.pipGlow = glow));
  END.g.add(END.pipG);
  END.hole = new THREE.Mesh(new THREE.CircleGeometry(11, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  END.hole.rotation.x = -Math.PI / 2;
  END.g.add(END.hole);
  END.met = 0;
  END.rum = 0;
  eyeBuild();
  say('', 'You let go of the chase and the Maelstrom takes you. Round, and in. Past boats. So many boats.');
}
// the eye: a sky full of stars, the same stars on the still water, and the dark at the centre
function eyeBuild() {
  const M = END.M,
    E = (END.eyeG = new THREE.Group());
  const pts = (n, f) => {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) f(p, i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  };
  const sky = new THREE.Points(
    pts(900, (p, i) => {
      const a = Math.random() * TAU,
        e = Math.acos(Math.random() * 0.9);
      p[i] = Math.sin(e) * Math.cos(a) * 900;
      p[i + 1] = Math.cos(e) * 900 * 0.6 + 40;
      p[i + 2] = Math.sin(e) * Math.sin(a) * 900;
    }),
    new THREE.PointsMaterial({ color: 0xf2f4ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })
  );
  const sea = new THREE.Points(
    pts(500, (p, i) => {
      const a = Math.random() * TAU,
        r = Math.sqrt(Math.random()) * END.eye * 1.1;
      p[i] = Math.cos(a) * r;
      p[i + 1] = 0.25;
      p[i + 2] = Math.sin(a) * r;
    }),
    new THREE.PointsMaterial({ color: 0xc8d4ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })
  );
  E.add(sky, sea);
  // the dark at the centre: a still black mouth, a pale rim, rings of light drawn slowly down into it
  const hole = new THREE.Group();
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(11, 40), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
  mouth.rotation.x = -Math.PI / 2;
  hole.add(mouth);
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(10.6, 12.5, 48),
    new THREE.MeshBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.05;
  hole.add(rim);
  const rings = [];
  for (let k = 0; k < 4; k++) {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.97, 1, 64),
      new THREE.MeshBasicMaterial({ color: 0xd8e4ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.08;
    r.userData.ph = k / 4;
    hole.add(r);
    rings.push(r);
  }
  E.add(hole);
  E.userData = { sky, sea, hole, rim, rings };
  E.position.set(M.x, 0, M.z);
  END.g.add(E);
  if (END.hole) END.hole.visible = false;
}
function eyeTick(dt, d) {
  const E = END.eyeG;
  if (!E) return 0;
  const U = E.userData,
    k = smooth(END.eye * 1.6, END.eye * 0.85, d);
  U.sky.material.opacity = k;
  U.sea.material.opacity = 0.75 * k;
  U.sky.position.set(B.x - END.M.x, 0, B.z - END.M.z); // the sky goes with you
  U.hole.position.y = seaY(END.M.x, END.M.z) + 0.05;
  U.sea.position.y = U.hole.position.y - 0.2;
  U.rim.material.opacity = 0.35 + 0.2 * Math.sin(time * 1.3);
  for (const r of U.rings) {
    const f = (time * 0.07 + r.userData.ph) % 1; // drawn in from far out to the rim, slowly
    r.scale.setScalar(12 + (1 - f) * 60);
    r.material.opacity = 0.35 * Math.sin(f * Math.PI) * k;
  }
  U.hole.rotation.y += dt * 0.05;
  // the water goes still as a mirror
  if (k > 0.01 && typeof setSeaState === 'function') setSeaState(WV.state * (1 - 0.97 * k), D.sail.wave * MC.wave * (1 - 0.95 * k));
  return k;
}
function maelTick(dt) {
  if (!END.vane) vaneBehind(300);
  const M = END.M,
    d = Math.hypot(M.x - B.x, M.z - B.z),
    inEye = d < END.eye;
  for (const W of END.wrecks) W.m.position.set(W.x, seaY(W.x, W.z) - 0.3 - W.age * 0.5, W.z);
  if (!END.toldWreck) {
    const w = END.wrecks.find(W => Math.hypot(W.x - B.x, W.z - B.z) < 40);
    if (w) {
      END.toldWreck = 1;
      say('', 'Every wreck is a little boat like yours. The same lines. The same bird on the bow. Each one older than the last. A hundred of you went this way.');
    }
  }
  // noise grows to the eye, then nothing
  END.rum -= dt;
  if (!inEye && END.rum < 0) {
    END.rum = 2.5 * clamp(d / M.r, 0.25, 1);
    thunder(0.5 * (1 - d / M.r) + 0.2, 0);
  }
  END.hole.position.set(M.x, seaY(M.x, M.z) + 0.05, M.z);
  eyeTick(dt, d);
  END.pipG.position.set(END.pipAt.x, seaY(END.pipAt.x, END.pipAt.z) + 0.05, END.pipAt.z);
  END.pipG.rotation.y = Math.atan2(-(B.x - END.pipAt.x), -(B.z - END.pipAt.z)) + Math.PI;
  END.pipG.visible = d < M.r * 0.5;
  castLook(END.pipG, { x: B.x, y: B.y + 1.2, z: B.z });
  if (inEye) {
    D.look.music = 0.0001;
    WX.tod = 0.95;
    gdWash('radial-gradient(ellipse at 50% 30%, rgba(150,170,255,.45), rgba(8,12,34,.95))', 0.7);
    if (!END.toldEye) {
      END.toldEye = 1;
      say('', 'And then, silence. The water in the eye is flat as a mirror, and full of stars.');
    }
  }
  if (!END.met && Math.hypot(END.pipAt.x - B.x, END.pipAt.z - B.z) < 16) {
    END.met = 1;
    B.speed = 0;
    // Vane breaks through right behind, her flagship wrecked by the spiral
    const a = Math.atan2(B.x - M.x, B.z - M.z);
    END.vane.x = M.x + Math.sin(a) * (END.eye * 0.8);
    END.vane.z = M.z + Math.cos(a) * (END.eye * 0.8);
    END.vane.m.position.set(END.vane.x, seaY(END.vane.x, END.vane.z) - 1.2, END.vane.z);
    END.vane.m.rotation.set(0.15, a + Math.PI, 0.35);
    if (END.vane.m.userData.wreck) END.vane.m.userData.wreck(); // masts gone, sails in rags
    castLook(END.vane.fig, { x: END.pipAt.x, y: 1, z: END.pipAt.z });
    const P = END.pipAt,
      V = END.vane,
      toB = Math.atan2(B.x - P.x, B.z - P.z),
      pf = (d, y, o) => cutAt(P.x + Math.sin(toB + (o || 0)) * d, P.z + Math.cos(toB + (o || 0)) * d, y);
    const pip = END.pipG,
      gl = END.pipGlow,
      dim = k => () => gl && (gl.material.opacity = k), // (her light, softer when we are close to her)
      hero = B.hero;
    cutPlay(
      [
        {
          // only feet, and stars. Then the rest of her.
          cut: 'out', lens: 26, shake: 0.06, hush: 1, slow: 0.7, min: 6,
          from: pf(4.6, 0.7, 0.5), look: k => cutAt(P.x, P.z, 0.12 + 0.62 * k),
          lines: ['A girl is standing on the water. Barefoot. Exactly as she was.'],
          on: () => { dim(0.35)(); castAct(pip, 'idle'); cineSfx('breath', 0.2, 1); }
        },
        {
          lens: [30, 20], shake: 0.08, hush: 1, slow: 0.7,
          from: cutFace(pip, { d: 2.6, a: 0.42, h: -0.1 }), look: cutEyes(pip, -0.05),
          lines: ['There is light moving inside her, like the sea when the sun is under it.', 'She looks up at you and smiles.'],
          on: () => pipSong({ v: 0.1, phrases: 2, step: 0.42 }), at: [[0.6, () => castAct(pip, 'wave', 4)]]
        },
        {
          // his face, when he hears it
          lens: [30, 19], shake: 0.12, hush: 1, slow: 0.6, min: 7,
          from: cutFace(hero, { d: 2.7, a: -0.55, h: -0.3 }), look: cutEyes(hero, -0.04),
          lines: ['Then the sea speaks to you, for the first time in a hundred voyages.', '“You came back again, Papa. I put everything in the way that I could think of.”'],
          on: () => cineSfx('heart', 0.3, 0.6), at: [[0.55, () => cineSfx('heart', 0.4)], [0.78, () => cineSfx('heart', 0.4)]]
        },
        {
          // the spiral tears open
          cut: 'white', lens: [64, 54], shake: 1, slow: 0.45, hush: 0.2, min: 4.6, roll: [-0.05, -0.16],
          from: cutOn(V.m, 8, 0.4, -19), to: cutOn(V.m, 6, 0.6, -15), look: cutOn(V.m, 0, 6, 0),
          lines: ['Behind you, the spiral tears open and a grey flagship breaks through, masts gone, sails in rags.'],
          on: () => { castAct(V.fig, 'hold'); flashNow(); cineSfx('boom', 0.6); cineSfx('braam', 0.5); thud(1); SHAKE = 1; dim(1)(); },
          at: [[0.45, () => flashNow()]]
        },
        {
          lens: [32, 20], shake: 0.25, hush: 1, slow: 0.6, min: 6,
          from: cutFace(V.fig, { d: 3, a: -0.4, h: -0.2 }), look: cutEyes(V.fig, -0.04),
          lines: ['Vane at the rail. She sees Pip.', 'All the anger goes out of her at once, like a lamp blown out.'],
          at: [[0.45, () => castAct(V.fig, 'sad')]]
        },
        {
          // what she sees: very small, very far down, arms out
          lens: [24, 15], shake: 0.1, hush: 1, slow: 0.6,
          from: () => cutAt(V.x + (P.x - V.x) * 0.2, V.z + (P.z - V.z) * 0.2, 4.4), look: () => cutAt(P.x, P.z, 0.7),
          lines: ['She says the name, very quietly, the way you say it to a sleeping child.'], on: () => { castAct(pip, 'reach'); dim(0.6)(); }
        },
        {
          lens: [38, 62], shake: 0.05, hush: 1, slow: 0.5, min: 8,
          from: cutOrbit(P.x, P.z, 26, 5, toB + 0.3, toB + 0.9), to: cutOrbit(P.x, P.z, 58, 52, toB + 0.3, toB + 1.9), look: () => cutAt(P.x, P.z, 1),
          lines: ['For one moment there are three of you, on a sea full of stars. Nobody says anything. Nobody has to.'], on: () => { dim(1)(); musicLift(2); }
        },
        {
          lens: [40, 32], shake: 0.1, hush: 1, slow: 0.7,
          from: () => { const l = Math.hypot(P.x - M.x, P.z - M.z), x = (P.x - M.x) / l, z = (P.z - M.z) / l; return cutAt(P.x + x * 4.2 + z * 0.5, P.z + z * 4.2 - x * 0.5, 1.2); }, look: () => cutAt(P.x + (M.x - P.x) * 0.3, P.z + (M.z - P.z) * 0.3, 0.7),
          lines: ['Then Pip looks at the dark at the centre of the eye.'],
          on: () => { dim(0.3)(); castAct(pip, 'idle'); castLook(pip, { x: M.x, y: 0, z: M.z }); cineSfx('groan', 0.4); }
        },
        {
          // and closer, and closer
          grade: 'dark', lens: [44, 14], shake: 0.3, hush: 1, slow: 0.5, min: 6.5, roll: [0, 0.12],
          from: () => { const l = Math.hypot(P.x - M.x, P.z - M.z); return cutAt(P.x - ((P.x - M.x) / l) * 2, P.z - ((P.z - M.z) / l) * 2, 2.6); }, look: () => cutAt(M.x, M.z, 0), ease: false,
          lines: ['And then at you. The Crown is down there. You came all this way to take it. And now you understand what it is for.'],
          on: () => { cineSfx('riser', 0.3); cineSfx('heart', 0.5, 1); cineSfx('heart', 0.55, 2.4); cineSfx('heart', 0.6, 3.5); cineSfx('heart', 0.6, 4.3); dim(1)(); castAct(pip, 'idle'); }
        }
      ],
      () => {
        END.met = 2;
        say('', 'The dark at the centre. Full sail. Into it.');
        evBanner('The eye', 'Sail into the dark at the centre, at full speed.', 'calm', 6);
      }
    );
  }
  if (END.met === 2 && d < 10) finalDive();
}
{
  // in the eye the spiral lets you go
  const _sm = specMael;
  specMael = function () {
    if (END.ph === 'mael' && END.M && Math.hypot(END.M.x - B.x, END.M.z - B.z) < END.eye * 1.3) return;
    if (GD.on && GD.on !== 'frost') return; // a guardian's own waters: no pull (the dream drifts near the Maelstrom)
    return _sm.apply(this, arguments);
  };
}
function finalDive() {
  END.met = 3;
  const M = END.M;
  cutPlay(
    [
      {
        // full sail
        grade: 'dark', lens: [70, 82], shake: 0.9, sail: true, hush: 0.6, min: 3.2, roll: [0.05, 0.2],
        from: cutBoat(3.4, 8, 0.6), look: cutBoat(0, -1, 3.4), lines: [''], on: () => { cineSfx('riser', 0.4); cineSfx('groan', 0.5); }
      },
      {
        grade: 'dark', lens: [30, 20], shake: 0.6, slow: 0.35, sail: true, hush: 1, min: 3.8,
        from: cutFace(B.hero, { d: 2.7, a: -0.55, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: ['Down.'],
        on: () => { cineSfx('heart', 0.6, 0.2); cineSfx('heart', 0.6, 1.2); cineSfx('breath', 0.4, 1.6); }
      },
      {
        // over the edge
        grade: 'dark', lens: [58, 100], shake: 0.5, slow: 0.5, hush: 0.95, min: 6, dive: true, ease: false, roll: [0, 1.6],
        from: () => cutAt(M.x + 9, M.z + 9, 9), to: () => cutAt(M.x + 0.5, M.z + 0.5, 0.9), look: () => cutAt(M.x, M.z, -30),
        lines: ['The stars go over your head like a closing door.'], on: () => { cineSfx('braam', 0.6); cineSfx('sub', 0.6, 2); }, at: [[0.8, () => (cutFade('#f8f6f0', 0, 1.2).style.opacity = 1)]]
      }
    ],
    () =>
      storyScene(
        [
          'The Crown is waiting at the bottom of the dark. It is very small. It is not gold. It is made of the sea.',
          'Everyone thought it gave you the sea. It doesn’t. It gives you to the sea. That is why she kept you from it. You were never ready to give. Only to take.',
          'You put it on.',
          'And Pip, above you, on the water, says your name. The one nobody has said in twenty years.'
        ],
        () => letGo(windBegin), // (play/the-night.js: with your own thumb)
        'white'
      )
  );
}

// ---------- 4. you are the wind ----------
function windBegin() {
  END.ph = 'wind';
  END.g.clear();
  END.wrecks = [];
  gdWash(null, 0);
  if (END.vane) {
    scene.remove(END.vane.m);
    END.vane = null;
  }
  const q = ISL.find(i => i.o.name === 'Zoutmond');
  const w = gdWater(q.o.x, q.o.z, q.o.r + 1300, q.o.r + 1700, -6, 120) || { x: q.o.x + 1500, z: q.o.z };
  B.x = w.x;
  B.z = w.z;
  B.h = Math.atan2(-(q.o.x - B.x), -(q.o.z - B.z));
  B.speed = 3;
  WX.tod = 0.3;
  if (END.music !== undefined) D.look.music = END.music;
  END.vaneFig = vaneFigure();
  END.vaneFig.position.set(-0.5, 0.62, 2.5);
  END.vaneFig.rotation.y = Math.PI;
  castAct(END.vaneFig, 'hold');
  boat.add(END.vaneFig);
  endHero();
  if (typeof markSet === 'function') markSet(q.o.x, q.o.z, 'Home');
  if (typeof musicLift === 'function') musicLift(2);
  setTimeout(() => pipSong({ v: 0.08, step: 0.46, low: true }), 1500);
  cutPlay(
    [
      {
        // you, coming down out of the light
        cut: 'white', grade: 'gold', lens: [74, 44], shake: 0.25, hush: 0.6, sail: true, min: 8, ease: true, roll: [0.22, 0],
        from: () => cutAt(B.x + 190, B.z + 210, 170), to: cutBoat(16, -20, 5), look: cutBoat(0, 0, 3),
        lines: ['', lineFrom('tale.wind', {}, 0) || 'And the sea, as she does, let go of what she had held so long.'], on: () => dreadWhoosh()
      },
      {
        grade: 'gold', lens: [44, 34], shake: 0.16, sail: true, hush: 0.3,
        from: cutBoat(-7, 5, 1), to: cutBoat(-5, 7, 1.4), look: cutBoat(0, -1, 2),
        lines: ['Below you, the Wren, with two women at the helm.']
      },
      {
        grade: 'gold', lens: [30, 22], shake: 0.12, sail: true, hush: 0.4, min: 5,
        from: cutFace(END.pip, { d: 2.8, a: 0.4, h: -0.12 }), look: cutEyes(END.pip, -0.06),
        lines: ['One of them was eight years old a moment ago. The sea is giving back the years it kept, all twenty of them, at once.'], on: () => castLook(END.pip, null)
      }
    ],
    () => say('', 'You are the wind now. Fill her sails. Bring them home.')
  );
}
function windTick(dt) {
  DREAD.pullT = 1.6; // high above them
  endHero();
  const q = ISL.find(i => i.o.name === 'Zoutmond');
  if (Math.hypot(q.o.x - B.x, q.o.z - B.z) < q.o.r + 230 && !END.cred) {
    END.cred = 1;
    credits();
  }
}
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    // you are the wind: it always blows them the way you steer
    if (END.ph === 'chase' && END.M) {
      // a fair wind on the quarter for the run south: shifts and gusts on top
      const run = Math.atan2(-(END.M.x - END.S.x), -(END.M.z - END.S.z)),
        sh = typeof WSH !== 'undefined' ? WSH.cur : 0;
      WIND.wf = run + Math.PI * 0.6 + sh;
      WIND.ws = Math.max(WIND.ws, END.st === 2 ? 0.8 : 0.65);
    }
    if (END.ph === 'wind') {
      WIND.wf = B.h + Math.PI * 0.82;
      WIND.ws = Math.max(WIND.ws, 0.75);
    } else if (LOG.story.end) WIND.ws = Math.max(WIND.ws, 0.3); // after: the wind is a little kinder
  };
}
function credits() {
  pipSong({ v: 0.08, step: 0.5, low: true, oct: -1 });
  const q = ISL.find(i => i.o.name === 'Zoutmond'),
    a0 = Math.atan2(B.x - q.o.x, B.z - q.o.z);
  cutPlay(
    [
      {
        // from the water: a sail, and home behind it
        cut: 'fade', grade: 'gold', lens: [36, 24], shake: 0.12, sail: true, hush: 0.3, min: 7,
        from: cutBoat(-9, -26, 1.6), look: () => { const b = cutBoat(0, 0, 3)(); return [b[0] + (q.o.x - b[0]) * 0.03, b[1] + 1, b[2] + (q.o.z - b[2]) * 0.03]; },
        lines: ['And so the Wren came home to Zoutmond on a calm morning, two women at the helm, and the wind behind them all the way.']
      },
      ...blHome(), // (the old light, as far as you built it: play/big-light.js)
      {
        grade: 'gold', lens: [28, 21], shake: 0.1, sail: true, hush: 0.7, min: 5,
        from: cutFace(END.vaneFig, { d: 3, a: -0.4, h: -0.2 }), look: cutEyes(END.vaneFig, -0.05), lines: ['Admiral Vane has her face turned up into the wind. She has not done that for twenty years.'],
        on: () => castLook(END.vaneFig, null)
      },
      {
        grade: 'gold', lens: [32, 17], shake: 0.1, sail: true, hush: 0.8, slow: 0.7,
        from: cutFace(END.pip, { d: 3, a: 0.35, h: -0.14 }), look: cutEyes(END.pip, -0.05),
        lines: ['That was my father.', 'I am Pip. I was eight when the sea took me, and I was the sea for twenty years, and he sailed to me a hundred times before he was ready.']
      },
      {
        // the sail, filling
        grade: 'gold', lens: [58, 48], shake: 0.14, sail: true, hush: 0.4,
        from: cutOn(boat, 1.4, 1.5, 3), look: cutOn(boat, 0, 5.2, -0.4),
        lines: ['He is the wind now. He is very good at it.', 'He always was the fastest.', ...(blStep() >= 5 ? [lineFrom('light.end')] : [])], on: () => { dreadWhoosh(); musicLift(2); }
      },
      {
        // up, and away from all of it
        lens: [40, 66], shake: 0.06, hush: 0.2, hold: 3, min: 12, ease: true,
        from: cutOrbit(q.o.x, q.o.z, q.o.r + 150, 14, a0, a0 + 0.7), to: cutOrbit(q.o.x, q.o.z, q.o.r + 420, 210, a0, a0 + 1.5), look: () => cutAt(q.o.x, q.o.z, 6),
        lines: ['', '<b>OPEN SEAS</b><br>made by Wim', 'Thank you for sailing.']
      }
    ],
    () => {
      END.ph = null;
      GD.on = null;
      LOG.story.end = (LOG.food && LOG.food.day) || 1;
      saveLog();
      if (END.vaneFig) END.vaneFig.visible = false;
      endHero();
      placeEl.textContent = 'The Wide Water is yours, Pip';
      placeEl.style.opacity = 1;
      placeT = 6;
      setTimeout(() => say('', 'Sail on. The bounties, the races, the treasure: all still out there. And the wind is kind today.'), 5000);
    }
  );
}
// ---------- 5. the book ----------
HB_ARRIVE.push(e => {
  if (e.o.name !== 'Zoutmond' || !LOG.story.end || LOG.story.book) return;
  LOG.story.book = 1;
  saveLog();
  setTimeout(() => pipSong({ v: 0.05, phrases: 4, step: 0.4 }), 3000);
  setTimeout(
    () =>
      storyScene([
        'The harbourmaster turns the book round for her. Page after page in her father’s hand: a hundred lines, the same day, the same boat, out.',
        'Below them, carefully, she writes her own. <i>Pip. The Wren. Home.</i>',
        'She closes the book. The loop is over.',
        'She doesn’t see it, when the book falls open again in the wind: under her line, the ink still wet, a new one. Tomorrow’s date. Empty.'
      ]),
    1200
  );
});
{
  // the book after the end: her line, and the one under it
  const _sb = storyBook;
  storyBook = function (e) {
    _sb.apply(this, arguments);
    if (!LOG.story.book || e.o.name !== 'Zoutmond') return;
    const bk = $('pnlB').querySelector('.book');
    if (!bk) return;
    const day = (LOG.food && LOG.food.day) || 1;
    const cap = bk.nextElementSibling;
    if (cap) cap.textContent = 'Her line under his hundred. And under hers, in no hand at all, a line for tomorrow. Empty.';
    bk.insertAdjacentHTML(
      'beforeend',
      '<div class="bkRow"><i>day ' + day + '</i><span style="' + STORY_HAND + '">Pip. The Wren. Home.</span></div><div class="bkRow"><i>day ' + (day + 1) + '</i><span></span></div>'
    );
  };
}

// ---------- every frame ----------
SEA_TICKS.push(dt => {
  if (LOG.story.wren && !END.boarded) wrenBoard();
  if (LOG.story.end) endHero();
  if (END.ph === 'go' && !GD.on) {
    const W = frozenShip();
    if (W && Math.hypot(W.x - B.x, W.z - B.z) < 75) iceBegin();
  }
});
GUARD_DEFS.frost = {
  title: 'The Wren, and Vane',
  icon: '&#10052;',
  sub: 'break her out of the ice · then outrun Vane to the Maelstrom',
  note: 'Free the Wren from the ice · then outrun Vane',
  mapmaker: '“No more pages. Past the Reach there’s only the turning water, and the boat in the ice. You know which boat.”',
  start: frostStart,
  tick: dt => {
    if (END.ph === 'ice') iceTick(dt);
    else if (END.ph === 'chase') chaseTick(dt);
    else if (END.ph === 'mael') maelTick(dt);
    else if (END.ph === 'wind') windTick(dt);
  }
};
// the old "heart of the Maelstrom" card only when the story's end has been seen
{
  const _pe = progEnding;
  progEnding = function () {
    if (LOG.story.end) return _pe.apply(this, arguments);
  };
}
gdOld();
