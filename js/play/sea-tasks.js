// =====================================================================
//  EVERY SEA ASKS SOMETHING ELSE. In the Kingdoms the mapmaker wants you to see two islands. After that each
//  sea has its own task before its guardian will have you, and its own way of sailing:
//   Witch Waters     the lanterns are cold: their flames have run off. Chase each one down and it goes home
//   Drowned Spires   the old bell is in pieces under the water: they only show at low tide
//   The Murk         three lost fog bells: no mark, no distance. Steer by ear
//   Ember Sea        two beacons are out: fetch fire from a burning pool and carry it over before it dies
//   Sleeping Sea     three dreams rise in the rings: let the boat come to a stop, and wait
//   Frozen Reach     three signal fires that must all burn at once: light them in one run
//  taskLeft(sea) replaces "islands still to visit" for these seas; the words are in data/lines.txt [task.<sea>]:
//  1 told in the harbour, 2 the first time you come near one, 3 when it is done.
// =====================================================================
saveDefaults({ task: {} });
const SEA_TASKS = {
  witch: { n: 3, r: [260, 700], gap: 300, one: 'a cold lantern', short: k => 'Bring ' + k + ' stolen flame' + (k > 1 ? 's' : '') + ' home' },
  drown: { n: 3, r: [220, 700], gap: 240, one: 'a piece of the bell', short: k => 'Find ' + k + ' more piece' + (k > 1 ? 's' : '') + ' of the bell, at low tide' },
  murk: { n: 3, r: [260, 650], gap: 320, one: '', short: k => 'Find ' + k + ' lost fog bell' + (k > 1 ? 's' : '') + ' by ear' },
  ember: { n: 2, r: [260, 800], gap: 300, extra: 2, one: 'a dead beacon', short: k => 'Light ' + k + ' beacon' + (k > 1 ? 's' : '') + ' with fire from a burning pool' },
  sleep: { n: 3, r: [260, 900], gap: 300, one: 'rings on the water', short: k => 'Stop in ' + k + ' more ring' + (k > 1 ? 's' : '') + ' on the water, and wait' },
  frost: { n: 3, r: [240, 620], gap: 260, one: 'a signal fire', short: () => 'Light all three signal fires in one run' }
};
const TSK = { sea: null, m: [], g: new THREE.Group(), t: 0, fl: null, fire: 0, still: 0, horn: 3, markOn: false, near: null };
scene.add(TSK.g);
const FROST_BURN = 280;
const taskState = s => LOG.task[s] || (LOG.task[s] = { d: [], told: 0 });
const taskCur = () => {
  const s = SEA_ORDER[(LOG.open || 1) - 1];
  return SEA_TASKS[s] && !(LOG.guard && LOG.guard[s]) && !taskState(s).ok ? s : null;
};
// a save from before the tasks, already past the old rule in this sea: nothing new to do here
{
  const s = SEA_ORDER[(LOG.open || 1) - 1];
  if (SEA_TASKS[s] && !LOG.task[s] && Object.keys(LOG.visited || {}).filter(n => ISL.some(q => q.o.name === n && q.o.reg === s && !q.o.main)).length >= 2)
    LOG.task[s] = { d: [], ok: 1, told: 3 };
}
function taskLeft(s) {
  const T = SEA_TASKS[s],
    S = taskState(s);
  if (S.ok || (LOG.guard && LOG.guard[s])) return 0;
  return T.n - S.d.slice(0, T.n).filter(Boolean).length;
}
{
  const _sn = seaNeed;
  seaNeed = function (cur) {
    return SEA_TASKS[cur] ? taskLeft(cur) : _sn.apply(this, arguments);
  };
}
// the one short sentence for "what does this sea still want": used on the harbour card and the goal line
function seaNeedText(cur) {
  const n = seaNeed(cur);
  if (SEA_TASKS[cur]) return SEA_TASKS[cur].short(n);
  return 'Dock at ' + n + ' more island' + (n > 1 ? 's' : '') + ' of ' + SEA_NAME[cur];
}
const taskLine = (s, i) => (LINES.sec['task.' + s] || [])[i] || '';
// ---------- where ----------
function taskPlaces(s) {
  const S = taskState(s),
    T = SEA_TASKS[s],
    M = ISL.find(e => e.o.name === MAIN[s]);
  if ((S.p && S.p.length) || !M) return S.p;
  const want = T.n + (T.extra || 0),
    R = plRand(plStr(s + 'task'));
  let best = [];
  for (let k = 0; k < 60 && best.length < want; k++) {
    const got = [],
      slack = 1 - k / 80;
    for (let t = 0; t < 60 && got.length < want; t++) {
      const a = R() * TAU,
        r = M.o.r + T.r[0] + R() * (T.r[1] - T.r[0]) * (1 + k / 40),
        x = M.o.x + Math.cos(a) * r,
        z = M.o.z + Math.sin(a) * r;
      if (seaAt(x, z) !== s || gateDepth(x, z) > -180) continue;
      if (groundH(x, z) > -6 || groundH(x + 28, z) > -4 || groundH(x - 28, z) > -4 || groundH(x, z + 28) > -4 || groundH(x, z - 28) > -4) continue;
      if (ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + 90 * slack)) continue;
      if (typeof PL !== 'undefined' && PL.list.some(P => P.kind === 'lh' && Math.hypot(P.x - x, P.z - z) < 60)) continue;
      if (got.some(q => Math.hypot(q.x - x, q.z - z) < T.gap * slack)) continue;
      got.push({ x: Math.round(x), z: Math.round(z) });
    }
    if (got.length > best.length) best = got;
  }
  if (!best.length) return null; // (that sea is still shut: try again once it's open)
  while (best.length < want) best.push({ x: best[0].x + 60 * best.length, z: best[0].z });
  S.p = best;
  saveLogSoon();
  return S.p;
}
// ---------- how they look ----------
function taskMesh(s, extra) {
  const g = new THREE.Group();
  const base = prop(140, (K, C) => {
    if (s === 'witch') {
      pBuoy(K, { col: '#5a4a6a', band: '#9a8f6a', top: 'none', h: 0.9 });
      K.beam([[0, 0.7, 0], [0.05, 2.6, 0], [0.1, 4.2, 0], [0.55, 4.75, 0], [1.05, 4.5, 0]], u => 0.16 - 0.06 * u, 6, C.dark);
      K.turned([[4.0, 0.05], [4.45, 0.05]], 5, 1.02, 0, 0, C.iron);
      for (const q of [0, 1, 2, 3]) placed(K, { x: 1.0, ry: q * 1.571 + 0.785 }, () => K.block(0.08, 1.05, 0.08, 0, 3.35, 0.42, C.iron, 0, 0.02));
      K.turned([[2.72, 0.42], [2.78, 0.56], [2.86, 0.5]], 6, 1.0, 0, 0, C.iron);
      K.turned([[3.84, 0.56], [3.92, 0.6], [4.2, 0.16]], 6, 1.0, 0, 0, C.iron);
    } else if (s === 'drown') {
      pRock(K, 0, 0, [[-3, 3.0], [0.2, 2.4], [1.9, 1.9], [2.3, 1.4]], 8, 0.24, (i, k) => (i === 0 ? C.wet : k % 2 ? '#a39c88' : '#8f8a78'), { jy: 0.3 });
      placed(K, { x: 0.9, y: 2.2, z: 0.4, rz: -0.16 }, () => K.turned([[0, 0.5], [0.2, 0.42], [1.5, 0.36], [1.7, 0.48]], 8, 0, 0, 0, C.stoneL));
      pChest(K, -0.8, 2.6, -0.5, 0.8, 0.6);
      for (const [x, z] of [[1.9, -1.0], [-1.8, 1.0]]) K.turned([[0.1, 0.6], [0.4, 0.5], [0.6, 0.1]], 6, x, 0, z, C.moss);
    } else if (s === 'murk') placed(K, { s: 1.35 }, () => pBuoy(K, { col: '#8a4434', top: 'bell' }));
    else if (s === 'ember' && extra) {
      pRock(K, 0, 0, [[-1.8, 6.0], [0.3, 4.9], [0.9, 4.2], [0.7, 3.4], [0.2, 3.2]], 10, 0.2, (i, k) => (i > 2 ? '#8a3a20' : k % 2 ? '#3a3031' : '#4a3d3b'), { jy: 0.3 });
      K.turned([[0.3, 3.3], [0.42, 2.0], [0.46, 0.1]], 9, 0, 0, 0, '#ff7a2a');
      K.turned([[0.44, 1.7], [0.52, 0.9], [0.55, 0.1]], 7, 0.3, 0, 0.2, '#ffc04a');
    } else if (s === 'ember' || s === 'frost') {
      const ice = s === 'frost';
      pRock(K, 0, 0, [[-2.8, 4.2], [0.2, 3.3], [1.1, 2.4], [1.3, 1.6]], 8, 0.26, ice ? (i, k) => (i === 0 ? C.iceDD : k % 3 ? C.ice : C.iceD) : pStone('#2e2828', '#5a4f4b', '#6e605a'), { jy: 0.3 });
      for (let v = 0; v < 3; v++) for (let q = 0; q < 6; q++) placed(K, { ry: (q / 6) * TAU + v * 0.5 }, () => K.block(1.1, 0.72, 0.7, 0, 1.55 + v * 0.74, 0.95 - v * 0.1, (q + v) % 2 ? (ice ? '#b3c8d2' : C.stone) : ice ? '#93abb8' : C.stoneD, 0, 0.1));
      K.turned([[3.3, 0.7], [3.5, 1.1], [4.1, 1.5], [4.2, 1.5], [4.0, 1.1]], 8, 0, 0, 0, C.iron);
      for (const a of [0, 1.05, 2.1]) placed(K, { ry: a, y: 4.05 }, () => K.beam([[-1.1, 0, 0], [1.1, 0.06, 0]], [0.16, 0.16], 6, a ? C.wood : C.dark));
    }
  });
  g.add(base);
  const glow = gdGlow({ witch: 0x7fffc0, drown: 0xfff0b0, murk: 0xffd9a0, ember: 0xff8a3a, sleep: 0xb8c8ff, frost: 0xffb060 }[s], extra ? 13 : 8);
  glow.position.set(s === 'witch' ? 1 : 0, { witch: 3.3, drown: 1.2, murk: 2, ember: extra ? 1 : 4.6, sleep: 0.6, frost: 4.8 }[s], 0);
  glow.material.opacity = 0;
  g.add(glow);
  g.userData.glow = glow;
  // a flame you can see by day, too
  if (!extra && (s === 'witch' || s === 'ember' || s === 'frost')) {
    const F = new THREE.Group(),
      cols = s === 'witch' ? [0x2fd48a, 0xc8ffe0] : [0xff6a1e, 0xffd66a];
    for (const [k, r, h] of [[0, 1, 2.6], [1, 0.55, 1.7]]) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: cols[k], fog: false }));
      c.position.set(k * 0.12, 0, k * 0.35);
      F.add(c);
    }
    F.position.set(s === 'witch' ? 1 : 0, s === 'witch' ? 2.9 : 3.8, 0);
    F.scale.setScalar(s === 'witch' ? 0.3 : 1);
    F.userData.s = F.scale.x;
    F.visible = false;
    g.add(F);
    g.userData.flame = F;
  }
  if (s === 'sleep') {
    g.userData.rings = [0, 1, 2].map(k => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.94, 1, 48).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0, depthWrite: false })
      );
      m.userData.ph = k / 3;
      g.add(m);
      return m;
    });
  }
  return g;
}
function taskBuild(s) {
  taskDrop();
  const P = taskPlaces(s);
  if (!P) return;
  TSK.sea = s;
  P.forEach((p, i) => {
    const m = taskMesh(s, i >= SEA_TASKS[s].n);
    m.position.set(p.x, 0, p.z);
    TSK.g.add(m);
    TSK.m.push(m);
  });
}
function taskDrop() {
  TSK.g.clear();
  TSK.m = [];
  TSK.sea = null;
  TSK.fl = null;
  TSK.fire = 0;
  if (TSK.boatFire) TSK.boatFire.visible = false;
  taskMark(null);
}
// your mark goes on the nearest one by itself (never over a mark you set; never in the Murk)
function taskMark(p, name) {
  const mine = LOG.mark && LOG.mark.task;
  if (LOG.mark && !mine) return;
  if (!p) {
    if (mine) markClear();
    return;
  }
  if (mine && LOG.mark.x === p.x && LOG.mark.z === p.z) return;
  markSet(p.x, p.z, name);
  LOG.mark.task = 1;
}
function taskGot(s, i, text) {
  const S = taskState(s);
  S.d[i] = 1;
  saveLog();
  const left = taskLeft(s);
  ping(660);
  setTimeout(() => ping(880), 150);
  musicLift(0.8);
  if (!left) return taskDone(s);
  if (text) say('', text);
  seaPop(SEA_TASKS[s].n - left + ' of ' + SEA_TASKS[s].n, 'gold');
}
function taskDone(s) {
  const S = taskState(s);
  S.ok = 1;
  saveLog();
  taskMark(null);
  placeEl.textContent = 'Done';
  placeEl.style.opacity = 1;
  placeT = 3.5;
  coins(45, 'a good deed at sea');
  musicLift(1.6);
  say('', taskLine(s, 2));
  setTimeout(() => {
    if (TSK.sea === s && !taskCur()) TSK.fl = null;
  }, 0);
}
// ---------- each sea's own rules ----------
const TASK_DO = {
  // the flame runs: you have to out-sail it
  witch(S, dt, i, p, m, d) {
    const lit = !!S.d[i];
    m.userData.glow.material.opacity = lit ? 0.7 + 0.15 * Math.sin(time * 7 + i) : 0;
    if (lit || TSK.fl) return;
    if (d < 46) {
      TSK.fl = { i, x: p.x, z: p.z, h: Math.atan2(-(p.x - B.x), -(p.z - B.z)), v: 5, t: 0, m: gdGlow(0x7fffc0, 7) };
      TSK.g.add(TSK.fl.m);
      hum(81, 0, 0.09, 0.6);
      say('', S.ran ? 'There it goes. After it!' : 'A green flame sits on the cold lantern like a bird. It sees you, and runs. After it!');
      S.ran = 1;
    }
  },
  drown(S, dt, i, p, m, d) {
    const low = TIDE.v < 0.36;
    m.position.y = -0.6 - 2.6 * TIDE.v;
    m.userData.glow.material.opacity = !S.d[i] && low ? 0.5 + 0.4 * Math.sin(time * 5) : 0;
    if (S.d[i] || d > 11 || TSK.t < (S.cd || 0)) return;
    if (!low) {
      S.cd = TSK.t + 90;
      say('', again('deep', 'Something lies down there between the stones, green with age. Too deep. Wait for low water.'));
    } else if (B.speed > 5.5) {
      S.cd = TSK.t + 8;
      hint('too fast · slow down to reach for it');
    } else taskGot(s0(), i, ['The clapper. It takes both arms to get it over the side.', 'A curved piece of bronze as big as the hatch, with half a saint on it.'][taskLeft('drown') === 3 ? 0 : 1]);
  },
  murk(S, dt, i, p, m, d) {
    m.position.y = seaY(p.x, p.z) * 0.8;
    m.rotation.z = 0.1 * Math.sin(time * 1.1 + i);
    m.userData.glow.material.opacity = S.d[i] ? 0.6 : 0.15;
    if (!S.d[i] && d < 15) taskGot('murk', i, 'There. A bell buoy, off her chain and turning in the fog. You make her fast, and she rings true again.');
  },
  ember(S, dt, i, p, m, d) {
    const T = SEA_TASKS.ember;
    if (i >= T.n) {
      m.userData.glow.material.opacity = 0.75 + 0.2 * Math.sin(time * 9 + i);
      if (d < 13 && taskLeft('ember') && TSK.fire < 5) {
        const b = taskPlaces('ember').slice(0, T.n).filter((q, k) => !S.d[k]).map(q => Math.hypot(q.x - p.x, q.z - p.z)).sort((a, c) => a - c)[0];
        TSK.fire = TSK.fire0 = Math.round(clamp(b / 5 + 30, 60, 210));
        thud(0.4);
        ping(520);
        say('', S.took ? 'Fire in the bucket. Go!' : 'You swing the iron bucket through the burning water. It comes up full of fire. It won’t last: get it to a dead beacon!');
        S.took = 1;
      }
      return;
    }
    m.userData.glow.material.opacity = S.d[i] ? 0.85 + 0.15 * Math.sin(time * 8 + i) : 0;
    if (S.d[i] || d > 16) return;
    if (TSK.fire > 0) {
      TSK.fire = 0;
      taskGot('ember', i, 'You tip the bucket and the beacon goes up with a roar. A ship out there answers with her horn.');
    } else if (TSK.t > (S.cd || 0)) {
      S.cd = TSK.t + 40;
      say('', 'A beacon, cold and full of dry wood. You need fire: there are burning pools out here.');
    }
  },
  sleep(S, dt, i, p, m, d) {
    const on = !S.d[i];
    m.position.y = seaY(p.x, p.z) + 0.15;
    for (const q of m.userData.rings) {
      const f = (time * 0.09 + q.userData.ph) % 1;
      q.scale.setScalar(3 + 20 * f);
      q.material.opacity = on ? 0.75 * (1 - f) * Math.min(1, f * 6) : 0;
    }
    m.userData.glow.material.opacity = on ? 0.3 + 0.15 * Math.sin(time * 1.2) : 0;
    if (!on || d > 22) return;
    if (B.speed > 1.7 && !B.anchor) {
      TSK.still = Math.max(0, TSK.still - dt * 2);
      seaPill('&#9790; <b>The rings</b> · let her come to a stop');
      return;
    }
    TSK.still += dt;
    seaPill('&#9790; <b>The rings</b> · quiet now ' + '·'.repeat(1 + Math.floor(TSK.still / 2)));
    if (TSK.still > 7) {
      TSK.still = 0;
      const n = SEA_TASKS.sleep.n - taskLeft('sleep');
      taskGot('sleep', i, '');
      pipSong({ v: 0.05, phrases: 1, step: 0.34, pan: 0.2 });
      storyPage('<b>A dream</b><i>' + ((LINES.sec['dream.sea'] || [])[n] || '') + '</i>');
    }
  },
  frost(S, dt, i, p, m, d) {
    S.b = S.b || [0, 0, 0];
    const lit = S.ok || S.b[i] > 0;
    m.userData.glow.material.opacity = lit ? 0.6 + 0.3 * Math.min(1, (S.b[i] || 99) / 60) * (0.8 + 0.2 * Math.sin(time * 9 + i)) : 0;
    if (S.ok) return;
    if (S.b[i] > 0) {
      S.b[i] -= dt;
      if (S.b[i] <= 0) say('', 'Behind you one of the fires gutters and goes out. All three at once, or the ice doesn’t care.');
    } else if (d < 15) {
      S.b[i] = FROST_BURN;
      const n = S.b.filter(q => q > 0).length;
      thud(0.4);
      if (n === 3) {
        S.d = [1, 1, 1];
        return taskDone('frost');
      }
      ping(660);
      say('', n === 1 ? 'The driftwood catches. It will burn for a few minutes. Two more, quickly.' : 'Two fires. One to go.');
    }
  }
};
const s0 = () => TSK.sea;
// the runaway flame: it darts, it rests, it never goes far from home, and never dead upwind
function flameTick(dt) {
  const F = TSK.fl;
  if (!F) return;
  const p = taskPlaces('witch')[F.i],
    d = Math.hypot(F.x - B.x, F.z - B.z),
    home = Math.hypot(F.x - p.x, F.z - p.z);
  F.t += dt;
  const rest = F.t % 9 > 6.2;
  let want = Math.atan2(-(F.x - B.x), -(F.z - B.z)) + 0.7 * Math.sin(F.t * 0.8);
  if (home > 300) want = Math.atan2(-(p.x - F.x), -(p.z - F.z)) + 0.9;
  const up = wrapA(want - WIND.wf);
  if (Math.abs(up) < 0.95) want = WIND.wf + (up < 0 ? -0.95 : 0.95);
  for (const o of [0, 0.6, -0.6, 1.2, -1.2, 2, -2])
    if (groundH(F.x - Math.sin(want + o) * 25, F.z - Math.cos(want + o) * 25) < -3) {
      want += o;
      break;
    }
  F.h += clamp(wrapA(want - F.h), -2 * dt, 2 * dt);
  const v = rest ? 1.6 : d > 70 ? 3.5 : clamp((B.speed || 0) * 0.8 + 0.6, 3, 8.5) * clamp(1.25 - F.t / 90, 0.4, 1); // (it tires the longer you chase)
  F.v += (v - F.v) * Math.min(1, dt * 1.5);
  F.x -= Math.sin(F.h) * F.v * dt;
  F.z -= Math.cos(F.h) * F.v * dt;
  F.m.position.set(F.x, seaY(F.x, F.z) + 1.3 + 0.5 * Math.abs(Math.sin(F.t * 3)), F.z);
  F.m.scale.setScalar(6 + Math.sin(F.t * 11));
  seaPill('&#10022; <b>The flame</b> · ' + Math.round(d) + ' m ' + dirWord(F.x, F.z) + (rest ? ' · it’s resting' : ''));
  if (d < 10) {
    TSK.g.remove(F.m);
    TSK.fl = null;
    splash(F.x, F.z, 0.3);
    hum(88, 0, 0.09, 0.8);
    taskGot('witch', F.i, 'You reach out and it jumps into your hand, cool as water. Then it is gone, and behind you the lantern is burning.');
  } else if (d > 300) {
    TSK.g.remove(F.m);
    TSK.fl = null;
    hint('the flame has slipped away · it will be back at its lantern');
  }
}
// the Murk: the nearest lost bell sounds now and then. Loud is close; left and right are left and right
function murkHorn(dt, near) {
  _hornT = 6; // (the sea's own foghorn keeps quiet: one voice to follow)
  TSK.horn -= dt;
  if (TSK.horn < 0 && near) {
    TSK.horn = near.d < 160 ? 5 : 8;
    const camYaw = Math.atan2(camera.position.x - B.x, camera.position.z - B.z) + Math.PI,
      rel = wrapA(Math.atan2(near.p.x - B.x, near.p.z - B.z) - camYaw),
      side = -Math.sin(rel);
    const loud = near.d < 90 ? 'very close' : near.d < 220 ? 'close' : near.d < 480 ? 'clear' : 'faint';
    foghorn(clamp(side, -1, 1) * 0.95, 0.06 + 0.34 * smooth(900, 40, near.d));
    if (near.d < 220) setTimeout(() => ping(784), 500);
    TSK.say = [Math.cos(rel) < -0.35 ? 'behind you' : Math.abs(side) < 0.3 ? 'ahead' : side < 0 ? 'to the left' : 'to the right', loud];
    TSK.sayT = 3.4;
  }
  if (TSK.sayT > 0) {
    TSK.sayT -= dt;
    seaPill('&#128276; <b>A bell in the fog</b> · ' + TSK.say[1] + ' · ' + TSK.say[0]);
  }
}
const lowIn = () => {
  for (let t = 0; t < 300; t += 3) if (0.5 + 0.5 * Math.sin(((time + t) * TAU) / 300) < 0.36) return t;
  return 0;
};
SEA_TICKS.push(dt => {
  const s = taskCur(),
    here = seaAt(B.x, B.z);
  // built while you're in the sea; the finished ones stay lit until you leave
  if (TSK.sea && here !== TSK.sea) taskDrop();
  if (!TSK.sea) {
    if (!s || here !== s || STORY.inSea < 3) return;
    taskBuild(s);
    if (!TSK.sea) return;
  }
  const sea = TSK.sea,
    S = taskState(sea),
    P = taskPlaces(sea),
    T = SEA_TASKS[sea],
    paused = storyMoment() || (typeof HBR !== 'undefined' && HBR.e);
  TSK.t += dt;
  let near = null;
  P.forEach((p, i) => {
    const d = Math.hypot(p.x - B.x, p.z - B.z),
      m = TSK.m[i];
    m.visible = d < 1400;
    if (m.visible && !paused) TASK_DO[sea](S, dt, i, p, m, d);
    const F = m.userData.flame;
    if (F) {
      F.visible = m.userData.glow.material.opacity > 0.05;
      F.scale.set(F.userData.s * (1 + 0.1 * Math.sin(time * 13 + i)), F.userData.s * (1 + 0.22 * Math.sin(time * 9 + i * 2)), F.userData.s);
    }
    const open = sea === 'frost' ? !(S.b && S.b[i] > 0) : sea === 'ember' ? (TSK.fire > 0 ? i < T.n && !S.d[i] : i >= T.n) : i < T.n && !S.d[i];
    if (open && (!near || d < near.d)) near = { d, p, i };
    if (d < 6 && sea !== 'sleep' && sea !== 'drown') {
      pushBoat(((B.x - p.x) / (d || 1)) * (6 - d), ((B.z - p.z) / (d || 1)) * (6 - d));
      bump();
    }
  });
  if (paused) return;
  if (S.ok) return;
  if (STORY.inSea > 25 && S.told < 1 && !dirBusy()) {
    S.told = 1;
    saveLogSoon();
    say('', taskLine(sea, 1));
  }
  // your mark, and one line at the top when there is something to know
  if (TSK.fl) taskMark(null);
  else if (sea !== 'murk' && !LOG.cross && near) taskMark(near.p, sea === 'ember' && !TSK.fire ? 'A burning pool' : T.one.replace(/^a /, '').replace(/^./, c => c.toUpperCase()));
  if (sea === 'witch') flameTick(dt);
  if (sea === 'murk') murkHorn(dt, near);
  if (sea === 'drown' && near && near.d < 420) {
    const t = lowIn();
    seaPill(t ? '&#127786; <b>The tide</b> · low water in ' + Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') : '&#127786; <b>Low water</b> · ' + T.one + ' ' + Math.round(near.d) + ' m ' + dirWord(near.p.x, near.p.z));
  }
  if (sea === 'frost' && S.b && S.b.some(q => q > 0)) {
    const lo = Math.min(...S.b.filter(q => q > 0));
    seaPill('&#128367; <b>' + S.b.filter(q => q > 0).length + ' of 3 fires</b> · the first burns ' + Math.floor(lo / 60) + ':' + String(Math.floor(lo % 60)).padStart(2, '0') + ' more');
  }
  // fire aboard
  if (sea === 'ember') {
    if (!TSK.boatFire) {
      TSK.boatFire = gdGlow(0xff8a3a, 3.4);
      TSK.boatFire.position.set(0, 1.5, 2.6);
      boat.add(TSK.boatFire);
    }
    TSK.boatFire.visible = TSK.fire > 0;
    if (TSK.fire > 0) {
      TSK.fire -= dt;
      if (CAP.t > 0) TSK.fire = 0;
      const k = TSK.fire / TSK.fire0;
      TSK.boatFire.scale.setScalar(1.2 + 2.6 * k + 0.3 * Math.sin(time * 13));
      seaPill('&#128367; <b>Fire aboard</b> · ' + Math.ceil(TSK.fire) + ' s' + (near ? ' · beacon ' + Math.round(near.d) + ' m ' + dirWord(near.p.x, near.p.z) : ''));
      if (TSK.fire <= 0) say('', 'The fire in the bucket hisses, and is only a bucket. Fetch more.');
    }
  }
});
// ---------- told in the harbour ----------
HB_AFTER.push((e, box) => {
  const s = taskCur();
  if (!s || e.o.reg !== s || !e.o.main || taskState(s).told >= 2) return;
  taskState(s).told = 2;
  saveLogSoon();
  const d = document.createElement('div');
  d.className = 'hmSay';
  d.innerHTML = '<b>What ' + SEA_NAME[s] + ' wants</b>“' + taskLine(s, 0) + '”';
  const h = box.querySelector('h3');
  (h && h.nextElementSibling ? h.nextElementSibling : h || box.firstChild).after(d);
});
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push([
    'Finish this sea’s task',
    () => {
      const s = taskCur();
      if (s) taskDone(s);
    }
  ]);
