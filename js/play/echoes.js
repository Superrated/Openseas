// =====================================================================
//  ECHOES OF OLD LOOPS, THE WRONG WORLD, AND PIP'S SMALL SIGNS (docs/story.md)
//  Eerie, never jump scares, stronger the deeper you sail (the Kingdoms stay almost normal):
//   - a wake crossing the water with no boat in it                 (from the Witch Waters on)
//   - old charts left at harbours, in your own hand                (from the Drowned Spires on)
//   - a little boat far off, exactly like yours, then gone         (from the Murk on)
//  After the reset at the Ember Arch the world is a little wrong: harbours emptier, the islanders that are
//  left turn to watch you, and a grey sail waits on the horizon ahead.
//  Pip's signs: dolphins that lead you the right way when you've wandered off, and children who hum her song.
// =====================================================================
saveDefaults({ story: { chart: {}, lead: {}, hum: {}, ahead: {}, echo1: 0 } });
if (LOG.story.said && LOG.story.said.wake) LOG.story.echo1 = 1; // (an old save that has seen one)
const ECHO = { g: new THREE.Group(), wake: null, ghost: null, cd: 90, lead: null, sail: null, offT: 0 };
scene.add(ECHO.g);
const echoDepth = () => {
  const s = seaAt(B.x, B.z);
  return storyIdx(s) + (storyAfter() ? 2 : 0);
};
const echoFree = () => !GD.on && !storyBusy() && !(typeof ENC !== 'undefined' && ENC.cur) && !(typeof REG !== 'undefined' && REG.on);
// ---------- a wake with no boat ----------
// painted once: torn strokes of foam, thick and white where the boat should be, thinner and further apart behind it
let _ecF = null;
function echoFoam() {
  if (_ecF) return _ecF;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const x = c.getContext('2d'),
    R = rng(77),
    dab = (px, py, w, h, a, o) => {
      x.save();
      x.translate(px, py);
      x.rotate(a);
      x.globalAlpha = o;
      x.beginPath();
      x.moveTo(-w, 0);
      for (let k = 1; k < 8; k++) x.lineTo(-w + (k / 8) * 2 * w, -h * (0.35 + 0.65 * R()));
      x.lineTo(w, 0);
      for (let k = 7; k > 0; k--) x.lineTo(-w + (k / 8) * 2 * w, h * (0.35 + 0.65 * R()));
      x.fill();
      x.restore();
    };
  x.fillStyle = '#fff';
  for (let i = 0; i < 300; i++) {
    const u = Math.pow(R(), 1.35),
      y = 14 + u * 480;
    // the churn in the middle, and the two arms
    if (i % 3 === 0) dab(128 + (R() - 0.5) * (14 + 26 * u), y, 5 + 12 * R(), 2 + 3.5 * R() * (1 - u * 0.6), 1.57 + (R() - 0.5) * 0.7, (1 - u) * 0.95);
    else {
      const s = i % 3 === 1 ? 1 : -1;
      dab(128 + s * (7 + u * 96 + (R() - 0.5) * 12), y, 6 + 13 * R(), 1.4 + 3.6 * R() * (1 - u * 0.5), 1.57 - s * 0.32 + (R() - 0.5) * 0.35, (1 - u * 0.92) * (0.6 + 0.4 * R()));
    }
  }
  return (_ecF = new THREE.CanvasTexture(c));
}
function echoWake() {
  const a = B.h + (Math.random() < 0.5 ? 1 : -1) * (0.9 + Math.random() * 0.5),
    r = 70 + Math.random() * 40;
  const x = B.x - Math.sin(B.h) * 60 + Math.sin(a) * r,
    z = B.z - Math.cos(B.h) * 60 + Math.cos(a) * r;
  if (groundH(x, z) > -4) return false;
  const h = a + Math.PI + (Math.random() - 0.5) * 0.6; // it crosses ahead of you
  const mat = new THREE.MeshBasicMaterial({ color: 0xf4f7f6, map: echoFoam(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const g = new THREE.Group(),
    p = new THREE.Mesh(new THREE.PlaneGeometry(24, 52, 6, 13).rotateX(-Math.PI / 2).translate(0, 0, 25), mat); // (it lies on the waves: echoTick)
  p.frustumCulled = false;
  g.add(p);
  ECHO.g.add(g);
  mat.color.multiply(MC.tint); // (not whiter than the night)
  ECHO.wake = { g, p, mat, x, z, h, t: 0 };
  say('', onceLine('wake', ['A wake crosses the water ahead. Fresh, white, a small boat’s. There is no boat.', 'Another wake, cutting across your bow. Nothing makes it.', 'A wake, the shape of yours exactly. Nothing at the head of it.']));
  return true;
}
// ---------- a little boat like yours, far off ----------
function echoGhost() {
  const side = Math.random() < 0.5 ? 1 : -1,
    a = B.h + side * (1.2 + Math.random() * 0.5),
    r = 180 + Math.random() * 60;
  const x = B.x - Math.sin(a) * r,
    z = B.z - Math.cos(a) * r;
  if (groundH(x, z) > -4) return false;
  const g = new THREE.Group();
  g.add(
    seaMesh(G => {
      G.box(0, -0.2, 0, 1.9, 0.8, 5.4, hex('#6b4a30'), 0);
      G.frustum(0, 0.2, -0.3, 0.07, 0.05, 6.5, 5, hex('#3b2c1e'));
    })
  );
  const sail = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 5.2),
    new THREE.MeshBasicMaterial({ color: 0xe9e1cc, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  );
  sail.position.set(0, 3.5, 0.3);
  sail.rotation.y = Math.PI / 2 + 0.3;
  g.add(sail);
  // the same red stripe at the head of the sail as yours
  const tip = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshBasicMaterial({ color: 0xc8432a, side: THREE.DoubleSide, transparent: true }));
  tip.position.set(0, 5.6, 0.3);
  tip.rotation.y = Math.PI / 2 + 0.3;
  g.add(tip);
  g.rotation.order = 'YXZ';
  ECHO.g.add(g);
  ECHO.ghost = { g, x, z, h: B.h, t: 0, gone: false };
  say(
    '',
    onceLine('ghost', [
      'Another little boat, far off, on the same course as you. The same sail. The same red at the head of it. A man at the tiller, very still.',
      'The little boat again. When you tack, it tacks.',
      'There he is. He lifts a hand, just as you were about to.'
    ])
  );
  return true;
}
function echoTick(dt) {
  const depth = echoDepth();
  // the wake runs on, then fades
  if (ECHO.wake) {
    const W = ECHO.wake;
    W.t += dt;
    W.x -= Math.sin(W.h) * 5 * dt;
    W.z -= Math.cos(W.h) * 5 * dt;
    W.g.position.set(W.x, 0, W.z);
    W.g.rotation.y = W.h;
    {
      const A = W.p.geometry.attributes.position,
        c = Math.cos(W.h),
        q = Math.sin(W.h);
      for (let i = 0; i < A.count; i++) A.setY(i, seaY(W.x + A.getX(i) * c + A.getZ(i) * q, W.z - A.getX(i) * q + A.getZ(i) * c) + 0.16);
      A.needsUpdate = true;
    }
    const T = W.T || 24;
    W.mat.opacity = 0.95 * Math.min(1, W.t / 1.5) * Math.min(1, (T - W.t) / 4);
    // steer across it, and it lifts you like any other
    if (!W.hit && !CUT.on && W.t > 2 && W.t < T - 3 && Math.hypot(W.x + Math.sin(W.h) * 12 - B.x, W.z + Math.cos(W.h) * 12 - B.z) < 11) {
      W.hit = 1;
      splash(B.x - Math.sin(B.h) * 3, B.z - Math.cos(B.h) * 3, 0.5);
      thud(0.3);
      const t = onceLine('wakeHit', LINES.sec['echo.wake.hit'] || []);
      if (t) say('', t);
    }
    if (W.t > T) {
      ECHO.g.remove(W.g);
      W.p.geometry.dispose();
      W.mat.dispose();
      ECHO.wake = null;
    }
  }
  // the ghost boat keeps pace, and is gone when you come close or look away too long
  if (ECHO.ghost) {
    const G = ECHO.ghost;
    G.t += dt;
    G.h += wrapA(B.h - G.h) * Math.min(1, dt * 0.5);
    const v = Math.max(2, B.speed || 0);
    G.x -= Math.sin(G.h) * v * dt;
    G.z -= Math.cos(G.h) * v * dt;
    G.g.position.set(G.x, seaY(G.x, G.z) - 0.2, G.z);
    G.g.rotation.set(0, G.h, 0.12);
    const d = Math.hypot(G.x - B.x, G.z - B.z);
    if (!G.gone && (d < 140 || G.t > 50)) {
      G.gone = true;
      G.tg = 0;
    }
    if (G.gone) {
      G.tg += dt;
      G.g.position.y -= G.tg * 2;
      if (G.tg > 2) {
        ECHO.g.remove(G.g);
        ECHO.ghost = null;
        if (d < 140) say('', onceLine('ghostGone', ['You look at it properly, and there is nothing there. Only the sea, closing.', 'Nothing. A ring on the water, getting wider.']));
      }
    }
  }
  // the next echo: rarer near the Kingdoms, often in the deep seas, twice as often after the reset
  if (LOG.cross) return; // (a crossing has its own planned moments)
  if (!echoFree() || depth < 1 || ECHO.wake || ECHO.ghost || LOG.story.end) return;
  // the very first is not left to chance: it belongs halfway to the Drowned Spires (play/story-pages.js), and if you came another way it finds you there
  if (!LOG.story.echo1) {
    if (depth < 2 || SPG.on || dirBusy() || (ECHO.cd -= dt) > 0) return;
    ECHO.cd = 12;
    xcWake();
    return;
  }
  ECHO.cd -= dt;
  if (ECHO.cd > 0) return;
  ECHO.cd = (240 - 22 * Math.min(8, depth)) * (0.7 + Math.random() * 0.6);
  const canGhost = depth >= 3 && Math.random() < 0.5;
  if (!(canGhost ? echoGhost() : echoWake())) ECHO.cd = 15;
}
// ---------- old charts, in your hand ----------
const ECHO_CHART = {
  drown: 'An old chart, left behind the counter years ago by someone who never came back for it. The spires are drawn on it, quick and sure. In the margin: “4 bells. low ones first.”',
  murk: 'An old chart, soft with fog. The same quick hand as the last one. You find yourself holding the pen the way he must have. A line runs straight into the grey, and beside it: “it’s faster downwind. NOT upwind.”',
  ember: 'A chart, scorched at one corner. You lay your own log beside it. It is your hand. A circle round the Arch, pressed so hard the pen went through: “don’t read it. you always read it.”',
  sleep: 'A chart someone used as a blanket. Your hand, shakier. Across the calm, in tiny letters: “follow the humming. she’s there. she’s always there.”',
  frost: 'The last chart. Your hand, very small. Over the Reach, over and over, the same two words: “TURN BACK. TURN BACK. TURN BACK.”'
};
HB_AFTER.push((e, box) => {
  const s = e.o.reg,
    t = ECHO_CHART[s];
  if (!t || s === 'frost' || e.o.main || LOG.story.chart[s] || LOG.story.end || !hmLives(e.lab)) return; // (the last one has a moment of its own: play/last-chart.js)
  LOG.story.chart[s] = 1;
  saveLogSoon();
  const d = document.createElement('div');
  d.className = 'hmSay story';
  d.innerHTML = '<b>Left at the harbour, for you</b><span style="font-style:italic">' + t + '</span>';
  const h = box.querySelector('h3');
  (h && h.nextElementSibling ? h.nextElementSibling : h || box.firstChild).after(d);
});
// ---------- children who hum her song ----------
HB_ARRIVE.push(e => {
  const s = e.o.reg;
  if (!hmLives(e.lab) || LOG.story.end || storyIdx(s) < 1 || LOG.story.hum[e.o.name] || Math.random() > 0.35) return;
  LOG.story.hum[e.o.name] = 1;
  saveLogSoon();
  setTimeout(() => {
    say(
      '',
      onceLine('hum', [
        'Someone on the quay is humming a little tune. A child, by the sound of it. When you look up there is only the quay.',
        'That tune again. A girl sits with her feet over the water, her back to you. A cart goes by, and she is gone.',
        'A child sits on the quay, humming. You know every note of it before she sings it. When you look up she is gone.'
      ])
    );
    setTimeout(() => pipSong({ v: 0.05, pan: 0.2, phrases: 2, step: 0.3 }), 600);
  }, 3500);
});
// ---------- dolphins that lead you ----------
// your goal: your own mark, or else the heart of the newest sea
function echoGoal() {
  if (LOG.mark) return { x: LOG.mark.x, z: LOG.mark.z };
  const s = SEA_ORDER[LOG.open - 1],
    e = MAIN[s] && ISL.find(q => q.o.name === MAIN[s]);
  return e ? { x: e.o.x, z: e.o.z } : null;
}
function echoLead(dt) {
  const L = ECHO.lead;
  if (L) {
    L.t += dt;
    const k = Math.min(1, L.t / 3) * Math.min(1, (40 - L.t) / 3);
    const gx = L.gx - B.x,
      gz = L.gz - B.z,
      gd = Math.hypot(gx, gz) || 1;
    // ahead of the bow, swimming off toward the goal, looking back
    const ax = B.x - Math.sin(B.h) * 22 + (gx / gd) * 18,
      az = B.z - Math.cos(B.h) * 22 + (gz / gd) * 18;
    L.ph += dt * 1.8;
    L.d.forEach((m, i) => {
      const s = Math.sin(L.ph + i * 1.9),
        x = ax + (i - 0.5) * 5,
        z = az + (i - 0.5) * 2;
      m.visible = k > 0.02;
      m.position.set(x, seaY(x, z) - 1 + 1.6 * s * k - (1 - k) * 2, z);
      m.rotation.set(0.7 * Math.cos(L.ph + i * 1.9), Math.atan2(-gx, -gz), 0);
    });
    if (L.t > 40) {
      L.d.forEach(m => ECHO.g.remove(m));
      ECHO.lead = null;
    }
    return;
  }
  const s = seaAt(B.x, B.z),
    G = echoGoal();
  if (!G || LOG.story.lead[s] || !echoFree() || storyIdx(s) < 1) return;
  const d = Math.hypot(G.x - B.x, G.z - B.z),
    off = Math.abs(wrapA(Math.atan2(-(G.x - B.x), -(G.z - B.z)) - B.h));
  if (ECHO.offT < 90) ECHO.offT = d > 700 && off > 1.3 && (B.speed || 0) > 1.5 ? ECHO.offT + dt : 0; // (90+: forced from DEV)
  if (ECHO.offT > 25 && typeof DOL !== 'undefined' && DOL.list.length) {
    ECHO.offT = 0;
    LOG.story.lead[s] = 1;
    saveLogSoon();
    const d2 = DOL.list.slice(0, 2).map(q => {
      const m = q.g.clone();
      m.visible = false;
      ECHO.g.add(m);
      return m;
    });
    ECHO.lead = { d: d2, t: 0, ph: 0, gx: G.x, gz: G.z };
    const dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][
      Math.round(((Math.atan2(G.x - B.x, -(G.z - B.z)) / TAU + 1) % 1) * 8) % 8
    ];
    say(
      '',
      onceLine('lead', [
        'Dolphins, two of them, ahead of the bow. They keep swimming off to the ' + dir + ', and looking back at you. As if they want you to follow.',
        'The two dolphins again. ' + dir.replace(/^./, c => c.toUpperCase()) + ', they say, as plainly as a dolphin can.',
        'You know those two by now. You turn ' + dir + ' without thinking about it.'
      ]) || 'The dolphins, leading ' + dir + '.'
    );
  }
}
// ---------- the wrong world, after the reset ----------
// harbours emptier: half the islanders are simply not there any more; the rest turn to watch you (the graphics chip does it: folkMat in boat/prop-kit.js)
function echoPeople(dt) {
  FOLK_U.uEcho.value = storyAfter() && !LOG.story.end ? 1 : 0;
  FOLK_U.uBoat.value.set(B.x, 0, B.z);
}
// a grey sail on the horizon ahead, keeping its distance
function echoAhead(dt) {
  const S = ECHO.sail;
  if (S) {
    S.t += dt;
    const G = echoGoal(),
      ax = G ? G.x - B.x : -Math.sin(B.h),
      az = G ? G.z - B.z : -Math.cos(B.h),
      ad = Math.hypot(ax, az) || 1;
    const tx = B.x + (ax / ad) * 750,
      tz = B.z + (az / ad) * 750;
    S.x += (tx - S.x) * Math.min(1, dt * 0.15);
    S.z += (tz - S.z) * Math.min(1, dt * 0.15);
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.3 - Math.max(0, S.t - 70) * 0.3, S.z);
    S.m.rotation.set(0, Math.atan2(-ax, -az), 0.05);
    if (S.t > 80) {
      scene.remove(S.m);
      ECHO.sail = null;
    }
    return;
  }
  if (!storyAfter() || LOG.story.end || !echoFree()) return;
  const s = seaAt(B.x, B.z);
  if (LOG.story.ahead[s] || ['king', 'sleep', 'frost'].indexOf(s) < 0 || STORY.inSea < 25) return;
  if (s === 'frost' && LOG.story.wren) return;
  LOG.story.ahead[s] = 1;
  saveLogSoon();
  const G = echoGoal(),
    ax = G ? G.x - B.x : -Math.sin(B.h),
    az = G ? G.z - B.z : -Math.cos(B.h),
    ad = Math.hypot(ax, az) || 1;
  ECHO.sail = { m: storyFlagship(), x: B.x + (ax / ad) * 750, z: B.z + (az / ad) * 750, t: 0 };
  say('', 'A grey sail on the horizon, right where you are heading. Not coming closer. Not going away. Waiting.');
}
SEA_TICKS.push(dt => {
  echoTick(dt);
  echoLead(dt);
  echoPeople(dt);
  echoAhead(dt);
});
// the Story tab: the old charts
LOGBOOK_SECTIONS.push({
  tab: 'story',
  draw: box => {
    const ks = Object.keys(LOG.story.chart || {});
    if (!ks.length) return;
    const d = document.createElement('div');
    d.innerHTML =
      '<div class="th">Old charts, left for you</div>' +
      ks.map(s => '<p class="sub">' + SEA_NAME[s] + ': ' + ECHO_CHART[s].replace(/^[^“]*/, '') + '</p>').join('');
    box.append(d);
  }
});
// DEV: try them
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(
    ['Echo: wake, no boat', () => echoWake() || hint('no water there, try again')],
    ['Echo: boat like yours', () => echoGhost() || hint('no water there, try again')],
    [
      'Echo: dolphins lead',
      () => {
        delete LOG.story.lead[seaAt(B.x, B.z)];
        ECHO.offT = 99;
      }
    ],
    [
      'After the reset: on/off',
      () => {
        LOG.story.act = storyAfter() ? 0 : 1;
        LOG.story.ahead = {};
        hint('after the reset: ' + (storyAfter() ? 'on' : 'off') + ' (people change near the next island)');
      }
    ]
  );
// Old Nell hums the tune without knowing it, each time you tie up at Hush
HB_ARRIVE.push(e => {
  if (e.o.name === MAIN.sleep) setTimeout(() => pipSong({ v: 0.045, phrases: 1, step: 0.34, pan: -0.3, oct: -1 }), 1800);
});
// DEV: hear it
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses') DEV.sections[0][1].push(['Hum Pip’s song', () => pipSong({ v: 0.09, low: true })]);
