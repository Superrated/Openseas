// =====================================================================
//  COMPANY ON THE LONG CROSSINGS: on the way to a new sea you now meet three things, not one.
//    early    a ship coming home the other way: her skipper calls across what he has seen there
//             (lines: [pass.<sea>], and he tells you how that sea works)
//    halfway  the planned moment (play/story-pages.js)
//    late     something small in the water, a keepsake to steer for (lines: [keep.<sea>]). Miss it and it turns
//             up again later. The Story tab keeps all six.
//  AND NO MYSTERY TWICE: onceLine() gives every strange line once, then nothing. The thing still happens, in silence.
// =====================================================================
saveDefaults({ story: { said: {}, met: {}, keep: {} } });
function onceLine(key, list) {
  const i = LOG.story.said[key] | 0;
  if (i >= list.length) return null;
  LOG.story.said[key] = i + 1;
  saveLogSoon();
  return list[i];
}
// ---------- a ship going the other way ----------
const PASS_SHIP = {
  witch: ['the Klare Morgen', 0x3f5a6a, 0xe9dcc0],
  drown: ['the Campanella', 0x7a3a2a, 0xe7c48a],
  murk: ['the Una Bawn', 0x3a3f3a, 0xb9b3a2],
  ember: ['the Ilios', 0x5a3a24, 0xd98a4a],
  sleep: ['the Dolce Far', 0x5a5a7a, 0xcfd3e4],
  frost: ['the Hvalen', 0x2f3a44, 0xd8dde0]
};
const PASS = { m: null, on: false, t: 0, n: 0, next: 0, x: 0, z: 0, h: 0, sea: '' };
function passStart(sea) {
  const D0 = PASS_SHIP[sea],
    L = LINES.sec['pass.' + sea];
  if (!D0 || !L) return true;
  for (let k = 0; k < 8; k++) {
    const side = k % 2 ? 1 : -1,
      f = 270,
      s = side * (30 + k * 4),
      x = B.x - Math.sin(B.h) * f + Math.cos(B.h) * s,
      z = B.z - Math.cos(B.h) * f - Math.sin(B.h) * s;
    if (groundH(x, z) > -5) continue;
    if (PASS.m) scene.remove(PASS.m.g);
    PASS.m = mkRival(D0[1], D0[2]);
    PASS.m.g.scale.setScalar(1.8);
    scene.add(PASS.m.g);
    Object.assign(PASS, { on: true, t: 0, n: 0, next: 0, x, z, h: B.h + Math.PI, sea, near: false });
    hint('a sail ahead, coming the other way');
    return true;
  }
  return false;
}
function passTick(dt) {
  if (!PASS.on) return;
  PASS.t += dt;
  const d = Math.hypot(PASS.x - B.x, PASS.z - B.z),
    g = PASS.m.g,
    v = d < 75 && PASS.n > 0 && PASS.n < 4 ? 1.6 : 5; // (she backs her sails while her skipper talks)
  PASS.x -= Math.sin(PASS.h) * v * dt;
  PASS.z -= Math.cos(PASS.h) * v * dt;
  if (groundH(PASS.x - Math.sin(PASS.h) * 30, PASS.z - Math.cos(PASS.h) * 30) > -4) PASS.h += dt * 0.6;
  g.position.set(PASS.x, seaY(PASS.x, PASS.z) - 0.3, PASS.z);
  g.rotation.set(0.03 * Math.sin(time * 0.8), PASS.h, 0.06 * Math.sin(time * 0.6));
  PASS.m.rig.rotation.y = 0.4;
  sailSet(g.userData.main.geometry, 5, [0, 1.0, 0.12], [0, 6.0, 0.1], [0, 1.0, 2.5], 0.5, 0.02, time);
  sailSet(g.userData.jib.geometry, 4, [0, 1.32, -3.35], [0, 5.3, -0.05], [0, 1.15, -0.12], 0.4, 0.02, time + 1);
  if (d < 8) {
    pushBoat(((B.x - PASS.x) / (d || 1)) * (8 - d), ((B.z - PASS.z) / (d || 1)) * (8 - d));
    bump();
  }
  const L = LINES.sec['pass.' + PASS.sea];
  if (d < 130 && PASS.n < L.length && PASS.t > PASS.next) {
    if (!PASS.n) ping(660);
    say('Aboard ' + PASS_SHIP[PASS.sea][0], L[PASS.n]);
    PASS.next = PASS.t + 3.6 + L[PASS.n].length * 0.055;
    PASS.n++;
  }
  if (d > 520 || PASS.t > 240) {
    PASS.on = false;
    scene.remove(g);
  }
}
// ---------- keepsakes ----------
const KEEP = { witch: 'A toy boat', drown: 'A little bell', murk: 'A red mitten', ember: 'A slate with sums', sleep: 'A rag rabbit', frost: 'A yellow hat' };
const KEEPS = { m: null, x: 0, z: 0, sea: '', cd: 0, miss: {} };
const KEEP_MESH = {
  // a toy boat with a red pennant
  witch: (K, C) => placed(K, { s: 0.42, y: 0.12 }, () => {
    pHull(K, { L: 3.4, b: 0.75, d: 0.3, free: 0.42, sheer: 0.3, hull: C.blue, stripe: C.cream, deck: 0.2, NS: 6, boards: 3 });
    K.beam([[0, 0.2, -0.2], [0, 3.0, -0.2]], [0.08, 0.06], 6, C.dark);
    shipSail(K, [0.02, 2.8, -0.12], [0.02, 2.7, 0.0], [0.2, 0.7, 1.4], [0.02, 0.7, -0.1], 3, 3, [0.3, 0, 0], C.sail);
    pRag(K, 0, 2.95, -0.16, 0.8, 0.4, C.red, 1);
  }),
  // a little brass bell with a ribbon
  drown: (K, C) => {
    placed(K, { s: 0.42, y: 0.75, rz: 0.2 }, () => K.turned([[-1.75, 1.02], [-1.65, 1.12], [-1.5, 0.98], [-0.9, 0.62], [-0.45, 0.5], [-0.2, 0.32], [0.1, 0.12]], 9, 0, 0, 0, C.gold));
    pRag(K, -0.1, 0.84, 0.02, 0.6, 0.18, C.redD, 1);
  },
  // a child's mitten
  murk: (K, C) => {
    K.skin([[-0.42, 0.2, 0.12], [-0.1, 0.27, 0.15], [0.25, 0.25, 0.15]].map(q => [...Array(7)].map((_, k) => [Math.sin((k / 7) * TAU) * q[1], 0.16 + Math.cos((k / 7) * TAU) * q[2], q[0]])), (i, k) => ((i + k) % 3 ? C.red : pShade(C.red, 1.15)));
    K.beam([[0.18, 0.16, 0.1], [0.42, 0.16, -0.14]], u => 0.12 - 0.02 * u, 6, C.red);
    K.block(0.56, 0.36, 0.2, 0, 0.16, 0.34, C.cream, 0, 0.07);
  },
  // a slate in a wooden frame
  ember: (K, C) => {
    K.block(0.96, 0.07, 0.66, 0, 0.14, 0, '#333942', 0, 0.02);
    for (const s of [-1, 1]) {
      K.block(1.16, 0.14, 0.13, 0, 0.15, s * 0.36, C.woodL, 0, 0.04);
      K.block(0.13, 0.14, 0.62, s * 0.52, 0.15, 0, C.wood, 0, 0.04);
    }
    // sums, in chalk: 7 + 5 = 12
    const y = 0.185, ch = L => L.forEach(([x0, z0, x1, z1]) => K.beam([[x0, y, z0], [x1, y, z1]], [0.016, 0.01], 4, C.white));
    ch([[-0.38, -0.16, -0.24, -0.16], [-0.24, -0.16, -0.32, 0.04], [-0.17, -0.06, -0.05, -0.06], [-0.11, -0.12, -0.11, 0.0], [0.14, -0.16, 0.03, -0.16], [0.03, -0.16, 0.03, -0.07], [0.03, -0.07, 0.13, -0.05], [0.13, -0.05, 0.11, 0.04], [0.11, 0.04, 0.02, 0.04]]);
    ch([[0.2, -0.09, 0.3, -0.09], [0.2, -0.03, 0.3, -0.03], [-0.3, 0.12, -0.3, 0.25], [-0.2, 0.13, -0.1, 0.13], [-0.1, 0.13, -0.2, 0.25], [-0.2, 0.25, -0.09, 0.25], [0.05, 0.2, 0.34, 0.17]]);
  },
  // a rag rabbit: sailcloth, button eyes, one ear chewed flat, a red scarf
  sleep: (K, C) => {
    K.skin([[0, 0.2, 0.17], [0.12, 0.27, 0.23], [0.34, 0.2, 0.18], [0.46, 0.1, 0.1]].map(q => [...Array(7)].map((_, k) => [Math.sin((k / 7) * TAU) * q[1], q[0], Math.cos((k / 7) * TAU) * q[2]])), (i, k) => (k % 3 ? C.sail : C.sailD));
    K.turned([[0.4, 0.17], [0.46, 0.2], [0.5, 0.15]], 7, 0, 0, 0, C.red);
    K.block(0.34, 0.3, 0.3, 0, 0.64, -0.02, C.sail, 0, 0.08);
    for (const s of [-1, 1]) {
      K.block(0.06, 0.06, 0.04, s * 0.08, 0.67, -0.17, C.dark, 0, 0.015);
      K.beam([[s * 0.2, 0.36, -0.06], [s * 0.3, 0.2, -0.16]], [0.06, 0.06], 5, C.sailD);
      K.beam([[s * 0.12, 0.06, -0.1], [s * 0.16, 0.05, -0.36]], [0.08, 0.07], 5, C.sail);
    }
    K.beam([[-0.09, 0.76, 0], [-0.12, 1.0, 0.02], [-0.1, 1.22, 0.04]], u => [0.075 - 0.03 * u, 0.03], 5, C.sail, [0, 0, 1]);
    K.beam([[0.09, 0.76, 0], [0.2, 0.92, 0.02], [0.34, 0.8, 0.0]], u => [0.07 - 0.02 * u, 0.02], 5, C.sailD, [0, 0, 1]);
    K.block(0.05, 0.04, 0.04, 0, 0.6, -0.18, C.red, 0, 0.01);
  },
  // a sou'wester, child's size
  frost: (K, C) => {
    K.skin([[0.0, 0.62, 0.92, 0.14], [0.06, 0.6, 0.88, 0.13], [0.1, 0.38, 0.42, 0], [0.34, 0.34, 0.38, 0], [0.52, 0.18, 0.2, 0], [0.56, 0.03, 0.03, 0]].map(q => [...Array(9)].map((_, k) => [Math.sin((k / 9) * TAU) * q[1], q[0], q[3] + Math.cos((k / 9) * TAU) * q[2]])), (i, k) => ((i + k) % 3 ? C.gold : '#e0a83a'));
    K.beam([[-0.3, 0.05, 0.1], [-0.5, 0.02, 0.6], [-0.36, 0.02, 0.9]], [0.03, 0.03], 4, C.navy);
  }
};
function keepDrop(sea) {
  for (let k = 0; k < 10; k++) {
    const a = B.h + (Math.random() - 0.5) * (0.6 + k * 0.2),
      r = 90 + Math.random() * 30,
      x = B.x - Math.sin(a) * r,
      z = B.z - Math.cos(a) * r;
    if (groundH(x, z) > -3) continue;
    keepGone();
    const m = bakedMesh('keep ' + sea) || prop(150, KEEP_MESH[sea]);
    m.scale.setScalar(1.7); // (small things, drawn big enough to see from a boat)
    const gl = gdGlow(0xffe9a8, 5);
    gl.position.y = 0.6;
    m.add(gl);
    m.userData.gl = gl;
    m.rotation.order = 'YXZ';
    scene.add(m);
    Object.assign(KEEPS, { m, x, z, sea });
    hint('something small in the water ahead');
    ping(990);
    return true;
  }
  return false;
}
function keepGone() {
  if (KEEPS.m) scene.remove(KEEPS.m);
  KEEPS.m = null;
}
function keepTick(dt) {
  KEEPS.cd -= dt;
  const m = KEEPS.m;
  if (!m) return;
  const d = Math.hypot(KEEPS.x - B.x, KEEPS.z - B.z);
  // (sailed past it once? The next time it comes to you, as the green bottles do. Four robots sailed the whole story and had none of them)
  if (KEEPS.miss[KEEPS.sea] && d > 5) {
    const v = Math.min(d, B.speed + 2.2) * dt;
    KEEPS.x += ((B.x - KEEPS.x) / d) * v;
    KEEPS.z += ((B.z - KEEPS.z) / d) * v;
  }
  m.position.set(KEEPS.x, seaY(KEEPS.x, KEEPS.z), KEEPS.z);
  m.rotation.set(0.2 * Math.sin(time * 1.3), time * 0.25, 0.2 * Math.sin(time * 1.1));
  m.userData.gl.material.opacity = 0.35 + 0.3 * Math.sin(time * 3);
  if (d < 260) seaPill('&#10022; <b>Something small</b> in the water · ' + Math.round(d) + ' m ' + dirWord(KEEPS.x, KEEPS.z));
  if (d < 8) {
    const s = KEEPS.sea;
    keepGone();
    LOG.story.keep[s] = (LOG.food && LOG.food.day) || 1;
    saveLogSoon();
    splash(KEEPS.x, KEEPS.z, 0.3);
    ping(740);
    setTimeout(() => ping(1108), 170);
    placeEl.textContent = KEEP[s];
    placeEl.style.opacity = 1;
    placeT = 3.5;
    for (const t of LINES.sec['keep.' + s] || []) say('', t);
    if (Object.keys(LOG.story.keep).length === 6) say('', (LINES.sec['keep.all'] || [''])[0]);
  } else if (d > 330) {
    KEEPS.miss[KEEPS.sea] = 1;
    keepGone();
    KEEPS.cd = 75; // (the sea is patient: it comes by again)
  }
}
// ---------- when ----------
SEA_TICKS.push(dt => {
  passTick(dt);
  keepTick(dt);
  if (dirBusy() || PASS.on || KEEPS.m || STORY.bottle || (typeof SPG !== 'undefined' && SPG.on) || B.anchor || LOG.story.end) return;
  const C = LOG.cross;
  if (C && C.d0 >= 500) {
    const f = Math.hypot(C.x - B.x, C.z - B.z) / C.d0;
    if (f < 0.86 && !LOG.story.met[C.sea]) {
      if (passStart(C.sea)) {
        LOG.story.met[C.sea] = 1;
        saveLogSoon();
      }
      return;
    }
    if (f < 0.3 && KEEP[C.sea] && !LOG.story.keep[C.sea] && KEEPS.cd < 0) keepDrop(C.sea);
    return;
  }
  // no crossing (you came by packet boat, or missed it): it finds you inside the sea instead
  const s = STORY.sea;
  if (KEEP[s] && !LOG.story.keep[s] && seaOpen(s) && STORY.inSea > 240 && KEEPS.cd < 0 && !dirNearHarbour()) keepDrop(s);
});
LOGBOOK_SECTIONS.push({
  tab: 'story',
  draw: box => {
    const ks = SEA_ORDER.filter(s => LOG.story.keep[s]);
    if (!ks.length) return;
    const d = document.createElement('div');
    d.innerHTML =
      '<div class="th">Small things from the water<span class="cn">' + ks.length + ' / 6</span></div>' +
      ks.map(s => '<p class="sub"><b>' + KEEP[s] + '.</b> ' + (LINES.sec['keep.' + s] || []).join(' ') + '</p>').join('');
    box.append(d);
  }
});
if (typeof DEV !== 'undefined' && DEV.sections[0] && DEV.sections[0][0] === 'Story & bosses')
  DEV.sections[0][1].push(
    ['A ship passing, homeward', () => passStart(PASS_SHIP[seaAt(B.x, B.z)] ? seaAt(B.x, B.z) : 'witch')],
    ['A keepsake in the water', () => keepDrop(KEEP[seaAt(B.x, B.z)] ? seaAt(B.x, B.z) : 'witch')]
  );
