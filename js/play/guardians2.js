// =====================================================================
//  THE GUARDIANS, part two (docs/story.md):
//   THE FIRE UNDER (the Ember Sea): the eruption run to the Ember Arch, and what is carved on it.
//     Then the shock: the sea pulls you down early, and you wake at Zoutmond, morning, day one. You keep
//     everything; the world is a little wrong now (LOG.story.act = 1).
//   THE DREAM OF PIP (the Sleeping Sea): dead calm. Row, and follow her humming through three memories
//     to the Wren, as she was. No failing: row the wrong way and the humming fades and the fog closes in.
//  The Wren and Pip as models live here too (wrenMesh, pipFigure; the people themselves are in people/cast.js): the ending uses them.
// =====================================================================
// ---------- the Wren, and Pip (code models; Meshy slots 'wren' and 'pip' replace them) ----------
// (the ship herself is in boat/ship-build.js. 'hull': only what his own rig is set on; otherwise nine metres long, sail stowed)
function wrenMesh(kind) {
  const g = new THREE.Group(),
    s = wrenShip(kind === 'hull' ? 'hull' : 'furled');
  if (kind !== 'hull') s.scale.setScalar(1.32);
  g.add(s);
  g.rotation.order = 'YXZ';
  if (typeof meshyTrack === 'function') meshyTrack('wren', g);
  return g;
}
// Pip (people/cast.js): 'pip' as she was, 'pipsea' as the sea made her, 'pipgrown' at the end
function pipFigure(kind) {
  const g = castFigure(kind || 'pip');
  if (typeof meshyTrack === 'function') meshyTrack('pip', g);
  return g;
}
// what each memory in the dream shows: Pip at the bow; drawing on deck; the birthday, with her mother and the cake
function dreamScene(i) {
  const g = new THREE.Group(),
    p = pipFigure();
  g.add(p);
  g.rotation.order = 'YXZ';
  if (i === 0) castAct(p, 'joy');
  if (i === 1) {
    castAct(p, 'sit');
    p.userData.H.p.look = null;
    const K = facetKit(4);
    K.block(0.5, 0.012, 0.36, 0, 0.02, 0.62, '#f4ecd8', 0.2, 0.003);
    K.block(0.2, 0.008, 0.07, -0.02, 0.032, 0.64, '#7a4e2c', 0.2, 0.002);
    K.block(0.03, 0.008, 0.14, 0.0, 0.032, 0.56, '#c8432f', 0.2, 0.002);
    ['#c8432f', '#3b4f7a', '#f0bd45', '#5b7f63', '#c8643a'].forEach((c, k) => K.block(0.024, 0.024, 0.13, -0.42 + k * 0.17, 0.02, 0.95 - (k % 2) * 0.1, c, k * 1.3, 0.006));
    g.add(K.mesh(BLIGHT.mat()));
  }
  if (i === 2) {
    p.position.set(-0.55, 0, 0);
    p.rotation.y = 0.7;
    castAct(p, 'joy');
    const m = castFigure('mother');
    m.position.set(0.75, 0, -0.25);
    m.rotation.y = -0.6;
    g.add(m);
    // a lopsided cake with eight candles, on a barrel
    const K = facetKit(6);
    K.turned([[0, 0.2], [0.14, 0.25], [0.3, 0.25], [0.46, 0.2]], 9, 0.1, 0, 0.55, '#a8713f');
    for (const y of [0.09, 0.33]) K.turned([[y, 0.24], [y + 0.04, 0.25]], 9, 0.1, 0, 0.55, '#3a3d45');
    K.turned([[0.46, 0.17], [0.58, 0.165]], 9, 0.1, 0, 0.55, '#f0d9b0');
    K.turned([[0.575, 0.178], [0.62, 0.17], [0.63, 0.12]], 9, 0.11, 0, 0.555, '#f6b7a8');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      K.turned([[0.62, 0.012], [0.71, 0.012]], 5, 0.11 + Math.sin(a) * 0.11, 0, 0.555 + Math.cos(a) * 0.11, k % 2 ? '#fffaf0' : '#8fb7d8');
    }
    g.add(K.mesh(BLIGHT.mat()));
    const f = gdGlow(0xffd68a, 0.9);
    f.position.set(0.11, 0.76, 0.555);
    g.add(f);
  }
  return g;
}
// a full-screen wash of colour over the world (fire, fog, the dream)
function gdWash(col, k) {
  let w = $('gdWash');
  if (!w) {
    w = document.createElement('div');
    w.id = 'gdWash';
    w.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .6s;mix-blend-mode:multiply';
    document.body.append(w);
  }
  if (col) w.style.background = col;
  w.style.opacity = clamp(k, 0, 1);
}

// =====================================================================
//  THE FIRE UNDER
// =====================================================================
const EMB = { g: new THREE.Group(), armed: false, rows: [], boats: [] };
scene.add(EMB.g);
const emberArch = () => (typeof WON !== 'undefined' ? WON.list.find(w => w.reg === 'ember') : null);
// open water all the way from here to the Arch? (no island across the straight line)
function emberClear(x, z) {
  const A = emberArch();
  if (!A) return false;
  const ax = A.x - x,
    az = A.z - z,
    L2 = ax * ax + az * az || 1;
  for (const e of ISL) {
    if (e.o.land === false) continue;
    const u = clamp(((e.o.x - x) * ax + (e.o.z - z) * az) / L2, 0, 1);
    if (Math.hypot(x + ax * u - e.o.x, z + az * u - e.o.z) < e.o.r + 45) return false;
  }
  return true;
}
function emberStart(e) {
  const A = emberArch();
  if (!A) {
    say('', 'The Arch is somewhere out in the smoke. (It isn’t on your chart yet.)');
    return;
  }
  EMB.armed = true;
  EMB.out = 0;
  if (typeof markSet === 'function') markSet(A.x, A.z, 'The Ember Arch');
  say('', 'Steer for the Arch. The ground under Kaminos hums like a struck bell. It won’t wait long.');
}
// (the run itself, the vents and the ash: play/ash-run.js)
// ---------- the reveal, and the reset ----------
function storyScene(lines, done, cls) {
  let s = $('storyScene');
  if (!s) {
    s = document.createElement('div');
    s.id = 'storyScene';
    document.body.append(s);
  }
  s.className = cls || '';
  let i = 0;
  const show = () => {
    if (i >= lines.length) {
      s.style.opacity = 0;
      s.style.pointerEvents = 'none';
      setTimeout(() => done && done(), 900);
      return;
    }
    s.innerHTML = '<p>' + cutWords(lines[i]) + '</p><span>tap</span>';
    cineHush(0.95, 9);
    cineSfx(i ? 'heart' : 'sub', 0.3);
    s.style.opacity = 1;
    s.style.pointerEvents = 'auto';
    i++;
  };
  s.onclick = show;
  show();
}
{
  const st = document.createElement('style');
  st.textContent =
    "#storyScene{position:fixed;inset:0;z-index:72;background:rgba(5,6,10,.93);color:#efe6d0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:36px;opacity:0;transition:opacity .9s;pointer-events:none;text-align:center;font:italic 19px/1.55 'IM Fell English',Georgia,serif}" +
    '#storyScene p{max-width:460px;margin:0}#storyScene span{position:absolute;bottom:40px;font:12px system-ui;opacity:.45;font-style:normal;letter-spacing:.1em}' +
    '#storyScene.white{background:rgba(248,246,240,.97);color:#2b2118}#storyScene.dawn{background:linear-gradient(#1b2a44,#d9a87a)}' +
    '#storyScene b{font-style:normal;letter-spacing:.3em;font-weight:normal}';
  document.head.append(st);
}
function emberReveal() {
  emberEnd();
  evDone('ember', true, 'You reached the Arch.');
  LOG.story.vane.ember = 1;
  B.speed = 0;
  const A = EMB.A || emberArch(),
    r = A.g ? A.g.rotation.y : 0;
  // the Arch's own axes: across (between its legs) and through (in front / behind)
  const ax = [Math.cos(r), -Math.sin(r)],
    fz = [Math.sin(r), Math.cos(r)],
    side = (B.x - A.x) * fz[0] + (B.z - A.z) * fz[1] >= 0 ? 1 : -1,
    F = (d, y, a) => cutAt(A.x + fz[0] * d * side + ax[0] * (a || 0), A.z + fz[1] * d * side + ax[1] * (a || 0), y);
  // Vane's grey sail, leaving on the far side
  const V = storyFlagship(),
    vx = A.x - fz[0] * 170 * side,
    vz = A.z - fz[1] * 170 * side;
  V.position.set(vx, seaY(vx, vz) - 0.3, vz);
  V.rotation.y = Math.atan2(fz[0] * side, fz[1] * side);
  // what is cut into the stone
  let carve = null;
  if (A.g) {
    const p0 = F(15, 7, -13),
      p1 = F(5, 9, -14),
      o = new THREE.Vector3(...p0),
      ray = new THREE.Raycaster(o, new THREE.Vector3(...p1).sub(o).normalize(), 0, 60);
    A.g.updateMatrixWorld(true);
    const hit = ray.intersectObjects(meshesOf(A.g), false).find(h => h.face);
    if (hit) {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const x = c.getContext('2d');
      x.textAlign = 'center';
      const cut = (t, f, y) => {
        // (cut into it: dark in the groove, light on its lower lip)
        x.font = f;
        x.fillStyle = 'rgba(255,196,140,.55)';
        x.fillText(t, 257, y + 4);
        x.fillStyle = '#0d0807';
        x.fillText(t, 256, y);
      };
      cut('WREN', 'bold 150px "IM Fell English",Georgia,serif', 170);
      cut('PIP + PAPA', "52px 'Comic Sans MS',cursive", 270);
      cut('AGAIN.', 'bold 104px "IM Fell English",Georgia,serif', 430);
      carve = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      if (n.dot(ray.ray.direction) > 0) n.negate();
      carve.position.copy(hit.point).addScaledVector(n, 0.12);
      carve.lookAt(carve.position.clone().add(n));
      scene.add(carve);
    }
  }
  const stone = carve ? carve.position.toArray() : F(5, 9, -14);
  cutPlay(
    [
      { cut: 'fade', grade: 'dark', lens: [58, 40], shake: 0.2, hush: 0.8, min: 5, from: cutBoat(1.5, -9, 1.6), to: cutBoat(0.6, -4, 2.6), look: F(0, 15), lines: ['Under the Arch the fire is far away and the sea is very still.'], on: () => cineSfx('sub', 0.3) },
      {
        // the lamp goes over the stone, letter by letter
        grade: 'dark', lens: [30, 24], shake: 0.22, hush: 0.95,
        from: F(19, 6, -13), to: F(13, 7.5, -13), look: () => (typeof stone === 'function' ? stone() : stone),
        lines: ['Cut deep into the black stone, under twenty years of soot, a boat’s name: <b>WREN</b>.', 'Below it, scratched small with a nail, in a child’s letters: <b>PIP + PAPA</b>.']
      },
      {
        grade: 'dark', lens: [30, 20], shake: 0.18, hush: 1, min: 4.5,
        from: cutFace(B.hero, { d: 2.7, a: 0.4, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: ['And under that, in your own hand, fresher than the rest, as if you cut it yesterday: <b>AGAIN.</b>'],
        on: () => { cineSfx('heart', 0.4, 0.8); cineSfx('heart', 0.45, 2.4); cineSfx('heart', 0.5, 3.6); cineSfx('riser', 0.3, 1.5); }
      },
    ],
    () => nightPlay(() => cutPlay([
      {
        cut: 'out', lens: [22, 14], shake: 0.12, hush: 0.9, min: 6,
        from: F(40, 3), to: F(33, 4), look: () => [vx, seaY(vx, vz) + 6, vz],
        lines: ['On the far side of the Arch, a grey sail is leaving. Admiral Vane was here before you.', 'She has read it too. She has read it a hundred times.'], on: () => { foghorn(0, 0.25); }
      },
      {
        grade: 'dark', lens: [38, 84], shake: 0.7, slow: 0.7, hush: 0.6, min: 7.5, roll: [0, 1.1], ease: false,
        from: cutOrbit(B.x, B.z, 7, 9, B.h, B.h + 1.6), to: cutOrbit(B.x, B.z, 9, 58, B.h, B.h + 4.4), look: () => cutAt(B.x, B.z, 0),
        lines: ['Then the sea turns under you. Not a wave. The whole sea. It takes hold of you the way you lift a child who has fallen asleep at the table, and carries you back.'],
        on: () => { cineSfx('groan', 0.7); cineSfx('riser', 0.4, 1.5); }, at: [[0.85, () => { cineSfx('sub', 0.8); cutFade('#020305', 0, 0.8).style.opacity = 1; }]]
      }
    ],
    () => {
      if (carve) scene.remove(carve);
      scene.remove(V);
      emberReset();
    }
    )) // (play/the-night.js: that evening, played)
  );
}
function emberReset() {
  setTimeout(() => pipSong({ v: 0.04, phrases: 2, step: 0.44, pan: -0.4 }), 1200);
  LOG.guard.ember = (LOG.food && LOG.food.day) || 1;
  LOG.story.act = 1;
  LOG.open = Math.max(LOG.open, SEA_ORDER.indexOf('sleep') + 1);
  saveLog();
  if (typeof markClear === 'function') markClear();
  storyScene(['Water. Dark. Turning. Somewhere very far off, a child is humming.', 'And then, the way it always does, the morning.'], () => {
    gdToHarbour('Zoutmond');
    WX.tod = 0.27;
    const q = ISL.find(i => i.o.name === 'Zoutmond');
    const out = [q.o.x + (B.x - q.o.x) * 4, 0, q.o.z + (B.z - q.o.z) * 4];
    cutPlay(
      [
        {
          cut: 'out', grade: 'gold', lens: [30, 42], shake: 0.06, hush: 0.8, min: 5.5,
          from: cutBoat(5, 6, 0.5), to: cutBoat(8, 10, 1.8), look: cutBoat(0, 0, 1.6), lines: ['Zoutmond, early. The sea is calm.']
        },
        {
          grade: 'gold', lens: [44, 58], shake: 0.06, hush: 0.4,
          from: [B.x + (B.x - q.o.x) * 0.4, seaY(B.x, B.z) + 7, B.z + (B.z - q.o.z) * 0.4], to: [out[0], seaY(out[0], out[2]) + 34, out[2]], look: () => cutAt(q.o.x, q.o.z, 4),
          lines: ['It is the first morning again. This is no mistake: the sea has turned the whole world back, as it has a hundred times.', 'Only you it left as you were. Your boat, your purse, your charts: all of it is still yours.']
        },
        {
          lens: [28, 20], shake: 0.1, hush: 0.9,
          from: cutFace(B.hero, { d: 2.8, a: -0.4, h: -0.3 }), look: cutEyes(B.hero, -0.04), lines: ['Everything else is a little wrong.'], on: () => cineSfx('sub', 0.25)
        }
      ],
      () => {
        if (typeof openHarbour === 'function') openHarbour(q);
        if (blStep() > 0) setTimeout(() => say('', lineFrom('light.after')), 11000);
        setTimeout(
          () => say('', 'On the quay, under a stone: a page of the chart. The Sleeping Sea. In your hand. And on the horizon, already, a grey sail, waiting.'),
          2500
        );
      }
    );
  });
}
SEA_TICKS.push(dt => {
  if (!EMB.armed || GD.on) return;
  const A = emberArch();
  if (!A) return;
  const d = Math.hypot(A.x - B.x, A.z - B.z);
  // (not with an island between you and the Arch: the run starts once the way is open water, and only from far enough to be a run)
  if (d < ASH.FROM && d > 450 && seaAt(B.x, B.z) === 'ember' && emberClear(B.x, B.z)) return emberGo();
  // came round behind an island and got there with no eruption at all? One voyage in seventeen sat under the Arch for good.
  // The sea draws back like a breath, and takes you out with it
  if (d < 450 && !EMB.out) {
    EMB.out = 1;
    gdFade('The sea draws back from the Arch like a breath, and takes you out with it. Then the mountain breathes in.', () => {
      EMB.out = 0;
      let w = null;
      for (let k = 0; k < 400 && !w; k++) {
        const a = Math.random() * TAU, r = 760 + Math.random() * 130, x = A.x + Math.cos(a) * r, z = A.z + Math.sin(a) * r;
        if (groundH(x, z) < -6 && seaAt(x, z) === 'ember' && (k > 300 || (emberClear(x, z) && gateDepth(x, z) < -150))) w = { x, z };
      }
      if (w) {
        B.x = w.x;
        B.z = w.z;
      }
      B.h = Math.atan2(-(A.x - B.x), -(A.z - B.z));
      B.speed = 4;
      emberGo();
    }, 1200);
  }
});
GUARD_DEFS.ember = {
  title: 'The Fire Under',
  icon: '&#9650;',
  sub: 'the mountain is waking · run for the Ember Arch',
  note: 'The Fire Under · run the eruption to the Ember Arch',
  mapmaker: '“The next page? It’s carved on the Arch, they say. Not drawn. Carved. And the mountain’s about to go. If you’re going, go now.”',
  start: emberStart,
  tick: dt => emberTick(dt)
};

// =====================================================================
//  THE DREAM OF PIP
// =====================================================================
const DRM = { g: new THREE.Group(), pts: [], i: 0, isl: [] };
scene.add(DRM.g);
const DREAM_MEM = [
  'Pip at the bow, arms out wide, singing into the wind. “Faster, Papa! Faster!” And you go faster, because she asked.',
  'Pip on her tummy on the deck, crayons everywhere. A boat with a bird on it. “That’s us. That’s you. You’re the big one.”',
  'A birthday on deck. Eight candles on a lopsided cake. Her mother laughing, younger, no grey coat. Pip blows, and the wind blows with her.'
];
function dreamStart(e) {
  gdFade('The wind lies down. The sea goes glass. You take the oars, and the dream comes up around you like mist.', () => {
    DRM.g.clear();
    DRM.pts = [];
    DRM.isl = [];
    let x = B.x,
      z = B.z,
      a = B.h;
    for (let k = 0; k < 4; k++) {
      let p = null;
      for (let t = 0; t < 30 && !p; t++) {
        const aa = a + (Math.random() - 0.5) * (t < 10 ? 1.6 : 4),
          r = 170 + Math.random() * 40,
          px = x - Math.sin(aa) * r,
          pz = z - Math.cos(aa) * r;
        if (groundH(px, pz) < -4 && gateDepth(px, pz) < -300) p = { x: px, z: pz, a: aa };
      }
      if (!p) p = { x: x - Math.sin(a) * 180, z: z - Math.cos(a) * 180, a };
      DRM.pts.push(p);
      x = p.x;
      z = p.z;
      a = p.a;
    }
    // dream islands that move when you aren't looking
    for (let k = 0; k < 6; k++) {
      const m = propDreamIsle(3 + k * 7);
      DRM.g.add(m);
      DRM.isl.push({ m, x: B.x, z: B.z, hid: true });
    }
    DRM.i = 0;
    DRM.best = 1e9;
    DRM.fog = 0;
    DRM.nt = 0;
    DRM.note = 0;
    DRM.mem = null;
    DRM.wren = null;
    DRM.over = false;
    DRM.at = -1;
    GD.on = 'sleep';
    LOG.story.vane.sleep = 1;
    evBegin('sleep', 'The Dream of Pip', 'Take the oars (bottom left). Follow the humming: it’s louder the way you should go.', 'calm');
  });
}
function dreamTick(dt) {
  WIND.ws = Math.min(WIND.ws, 0.04);
  WX.tod = clamp(WX.tod, 0.78, 0.85); // a long dusk that doesn't end
  // in the dream the oars pull well
  // the dream carries you gently; the oars carry you faster
  // (and the longer she has to call, the more it carries)
  B.speed = Math.max(B.speed || 0, typeof ROW !== 'undefined' && ROW.on ? 3.2 : 1.6 + 1.1 * smooth(15, 60, DRM.leg || 0));
  if (DRM.over) return; // (you have found her: the last scene plays once. Drifting slowly beside her used to start it again every frame, for ever)
  const P = DRM.pts[DRM.i];
  if (!P) return;
  const d = Math.hypot(P.x - B.x, P.z - B.z),
    toP = Math.atan2(-(P.x - B.x), -(P.z - B.z)),
    off = Math.abs(wrapA(toP - B.h));
  // (no oars? Then the dream takes you there itself. Without them she used to circle a memory for minutes)
  if (d < 130 && d > 8 && (DRM.near = (DRM.near || 0) + dt) > 25) pushBoat(((P.x - B.x) / d) * 1.6 * dt, ((P.z - B.z) / d) * 1.6 * dt);
  else if (d >= 130) DRM.near = 0;
  // cannot get to her for a long while (land in between, no oars out)? In a dream she comes to you: the humming moves to open water ahead
  if (DRM.at !== DRM.i) {
    DRM.at = DRM.i;
    DRM.wait = 0;
    DRM.leg = 0;
  }
  DRM.leg = DRM.mem ? 0 : (DRM.leg || 0) + dt;
  if (DRM.i < 3 && !DRM.mem && d > 30 && (DRM.wait += dt) > 170) {
    for (let t = 0; t < 14; t++) {
      const a = B.h + (t % 2 ? 1 : -1) * t * 0.22,
        at = r => [B.x - Math.sin(a) * r, B.z - Math.cos(a) * r];
      if (![12, 24, 36, 48, 60, 74].every(r => groundH(...at(r)) < -3)) continue;
      [P.x, P.z] = at(60);
      DRM.best = 1e9;
      DRM.near = 26; // (and the dream carries you the last stretch)
      break;
    }
    DRM.wait = 90;
  }
  // lose your way: the humming fades and the fog closes in
  DRM.best = Math.min(DRM.best, d);
  const lost = (off > 1.8 && (B.speed || 0) > 0.5) || d > DRM.best + 120;
  DRM.fog = clamp(DRM.fog + (lost ? dt / 8 : -dt / 3), 0, 1);
  gdWash('radial-gradient(ellipse at 50% 45%, rgba(200,210,235,.15), rgba(150,165,200,.95))', 0.18 + 0.75 * DRM.fog);
  gdHud(null);
  // her humming, from where she is
  DRM.nt -= dt;
  if (DRM.nt < 0) {
    DRM.nt = 0.36;
    const v = 0.1 * (1 - 0.85 * DRM.fog) * clamp(1.3 - d / 260, 0.3, 1);
    pipStep(DRM.note++, gdPan(P.x, P.z), v, 0.36);
  }
  if (DRM.fog > 0.95 && !DRM.toldLost) {
    DRM.toldLost = 1;
    say('', 'You can’t hear her any more. Turn back. Find the humming.');
  }
  if (DRM.fog < 0.2) DRM.toldLost = 0;
  // islands that move when you aren't looking
  const fx = -Math.sin(B.h + (typeof cam !== 'undefined' ? cam.yo || 0 : 0)),
    fz = -Math.cos(B.h + (typeof cam !== 'undefined' ? cam.yo || 0 : 0));
  for (const I of DRM.isl) {
    const rx = I.x - B.x,
      rz = I.z - B.z,
      r = Math.hypot(rx, rz) || 1,
      behind = (rx * fx + rz * fz) / r < -0.3;
    if (I.hid || (behind && Math.random() < dt * 0.5)) {
      for (let t = 0; t < 8; t++) {
        const a = Math.random() * TAU,
          rr = 120 + Math.random() * 260,
          x = B.x + Math.cos(a) * rr,
          z = B.z + Math.sin(a) * rr;
        const ax = x - B.x,
          az = z - B.z;
        if ((ax * fx + az * fz) / rr < -0.2 && Math.hypot(x - P.x, z - P.z) > 50) {
          I.x = x;
          I.z = z;
          I.hid = false;
          break;
        }
      }
    }
    I.m.position.set(I.x, -1 + 0.3 * Math.sin(time * 0.3 + I.x), I.z);
  }
  // the memory rises
  if (DRM.i < 3 && d < 26 && !DRM.mem) {
    DRM.mem = { t: 0, deck: propDeck(), pip: dreamScene(DRM.i) };
    DRM.mem.deck.position.set(P.x, -2, P.z);
    DRM.mem.pip.position.set(P.x, -2, P.z);
    DRM.g.add(DRM.mem.deck, DRM.mem.pip);
    evShow('tale', '<i>' + DREAM_MEM[DRM.i] + '</i>', 9);
    if (DRM.i === 2) setTimeout(() => say('', 'Somewhere far off in the dream, a woman’s voice is calling. “Pip! Pip!” It sounds like it has been calling for a very long time.'), 9500);
  }
  if (DRM.mem) {
    const M = DRM.mem;
    M.t += dt;
    const y = M.t < 9 ? Math.min(0.3, -2 + M.t * 0.8) : 0.3 - (M.t - 9) * 0.6;
    M.deck.position.y = seaY(P.x, P.z) + y - 0.1;
    M.pip.position.y = seaY(P.x, P.z) + y + 0.2;
    M.pip.rotation.y = Math.atan2(-(B.x - P.x), -(B.z - P.z)) + Math.PI;
    if (M.t > 13) {
      DRM.g.remove(M.deck, M.pip);
      DRM.mem = null;
      DRM.i++;
      DRM.best = 1e9;
      if (DRM.i === 3) {
        const W = DRM.pts[3];
        DRM.wren = wrenMesh(false);
        DRM.g.add(DRM.wren);
        DRM.wren.position.set(W.x, seaY(W.x, W.z) - 0.3, W.z);
        DRM.wren.rotation.y = Math.random() * TAU;
        const lamp = gdGlow(0xffd68a, 3);
        lamp.position.set(0, 2.2, 3);
        DRM.wren.add(lamp);
      }
    }
  }
  if (DRM.wren) {
    const W = DRM.pts[3];
    DRM.wren.position.y = seaY(W.x, W.z) - 0.3;
    if (d < 18) dreamWin();
  }
}
function dreamWin() {
  DRM.over = true;
  evDone('sleep', true, '');
  {
    // a small blanket, and a crayon that rolls with the swell
    const K = facetKit(5);
    K.block(0.95, 0.09, 0.7, 0, 0.05, 0, '#b8463c');
    K.block(0.95, 0.1, 0.12, 0, 0.05, 0.16, '#efe6d0');
    K.block(0.5, 0.12, 0.34, -0.2, 0.13, -0.14, '#c85a4c');
    const bl = K.mesh(BLIGHT.mat()),
      K2 = facetKit(6);
    K2.block(0.05, 0.05, 0.26, 0, 0.03, 0, '#3f7ad0');
    const cr = K2.mesh(BLIGHT.mat());
    DRM.wren.updateMatrixWorld(true);
    const o = new THREE.Vector3(-0.1, 2.3, 1.9).applyMatrix4(DRM.wren.matrixWorld),
      h = new THREE.Raycaster(o, new THREE.Vector3(0, -1, 0), 0, 8).intersectObjects(meshesOf(DRM.wren), false)[0],
      y = h ? DRM.wren.worldToLocal(h.point.clone()).y : 1.3;
    bl.position.set(-0.1, y, 1.9);
    bl.rotation.y = 0.4;
    cr.position.set(0.55, y, 2.3);
    cr.rotation.y = 1.1;
    DRM.wren.add(bl, cr);
  }
  const W = DRM.pts[3],
    a0 = Math.atan2(B.x - W.x, B.z - W.z);
  cutPlay(
    [
      {
        cut: 'fade', lens: [26, 34], shake: 0.06, hush: 0.7, slow: 0.7, min: 6,
        from: cutOrbit(W.x, W.z, 21, 1.4, a0 + 0.7, a0 + 1.2), look: () => cutAt(W.x, W.z, 2.4), lines: ['The Wren, as she was.']
      },
      {
        lens: [36, 26], shake: 0.06, hush: 0.7, slow: 0.7,
        from: cutOn(DRM.wren, 2.6, 3.6, 5.4), to: cutOn(DRM.wren, 1.7, 3, 4.4), look: cutOn(DRM.wren, 0, 1.3, 1.9),
        lines: ['Her paint new, her ropes coiled the way you always coiled them.', 'On the deck, a small blanket, still warm. A crayon, rolling gently with the swell.']
      },
      {
        lens: [30, 20], shake: 0.08, hush: 0.9, min: 4.5,
        from: cutFace(B.hero, { d: 2.7, a: 0.4, h: -0.32 }), look: cutEyes(B.hero, -0.04), lines: [''], on: () => cineSfx('heart', 0.3, 1.5)
      },
      {
        lens: [40, 66], shake: 0.04, hush: 1, slow: 0.5, min: 7,
        from: cutOrbit(W.x, W.z, 14, 5, a0, a0 + 0.5), to: cutOrbit(W.x, W.z, 34, 48, a0, a0 + 1.2), look: () => cutAt(W.x, W.z, 1),
        lines: ['The humming stops mid-note, the way a child stops when she falls asleep.'], on: () => cineSfx('breath', 0.25)
      }
    ],
    () => {
      gdWash(null, 0);
      DRM.g.clear();
      gdWin('sleep', 'The dream lets go of you, gently. The wind comes back. There are small wet footprints on your deck, all round the tiller. Somebody has turned it towards home.', '');
    }
  );
}
GUARD_DEFS.sleep = {
  title: 'The Dream of Pip',
  icon: '&#9790;',
  sub: 'row out into the calm, and follow the humming',
  note: 'The Dream of Pip · row, and follow the humming',
  mapmaker: '“The next page is out on the water. Not on paper. Go out into the calm, take your oars, and listen. You’ll know what for.”',
  start: dreamStart,
  tick: dreamTick
};
gdOld();
// in the dream there is no wind at all (the race wind hook runs before the boat sails)
{
  const _rw = raceWind;
  raceWind = function () {
    _rw.apply(this, arguments);
    if (GD.on === 'sleep') WIND.ws = Math.min(WIND.ws, 0.03);
  };
}
