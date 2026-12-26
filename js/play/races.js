// ---------- races: a course of gates is always waiting somewhere near; sail through the start gate and two other boats race you round it ----------
const RACE = {
  gates: [],
  i: 0,
  t: 0,
  state: 'none',
  cool: 4,
  rivals: [],
  place: 0,
  g: new THREE.Group(),
};
scene.add(RACE.g);
const postMake = () =>
  bakedLOD('race post', 120) || prop(3, (K, C) => {
    placed(K, { s: 0.82, y: -0.05 }, () => pBuoy(K, { col: '#e8792b', top: 'post', h: 7.1 }));
  });
const FLAGG = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 5.9, 0, 0, 4.5, 0, 2.1, 5.2, 0], 3));
  return g;
})();
const waterOK = (x, z) => {
  if (groundH(x, z) > -5) return false;
  for (const e of ISL) if (Math.hypot(x - e.o.x, z - e.o.z) < e.o.r * 1.25 + 25) return false;
  for (const e of ROCKS.concat(STACKS)) if (Math.hypot(x - e.o.x, z - e.o.z) < e.o.s * 2 + 22) return false;
  return true;
};
function clearCourse() {
  while (RACE.g.children.length) RACE.g.remove(RACE.g.children[0]);
  RACE.rivals.forEach(r => scene.remove(r.g));
  RACE.rivals = [];
  RACE.gates = [];
  RACE.state = 'none';
}
function newCourse() {
  clearCourse();
  const up = WX.loc.wf,
    PAT = [
      [1.75, 0.55, -0.6, 3.05, -1.9, 0.4],
      [-1.7, -0.5, 0.65, -3.0, 1.85],
      [0.5, -0.55, 2.6, -2.7, 0.45, -1.6],
      [2.2, -2.4, 0.5, -0.5, 3.1]
    ];
  for (let tryN = 0; tryN < 30; tryN++) {
    const pat = PAT[Math.floor(Math.random() * PAT.length)],
      rot = (Math.random() - 0.5) * 0.5,
      a0 = Math.random() * TAU,
      d0 = 130 + Math.random() * 190;
    let x = B.x + Math.cos(a0) * d0,
      z = B.z + Math.sin(a0) * d0,
      ok = waterOK(x, z);
    const gs = [];
    // the start gate lies square to the first leg
    for (let k = 0; k <= pat.length && ok; k++) {
      const hd = up + rot + pat[Math.min(k, pat.length - 1)],
        fx = -Math.sin(hd),
        fz = -Math.cos(hd);
      if (k > 0) {
        const L = 150 + Math.random() * 110;
        x += -Math.sin(up + rot + pat[k - 1]) * L;
        z += -Math.cos(up + rot + pat[k - 1]) * L;
      }
      const px = Math.cos(k > 0 ? up + rot + pat[k - 1] : hd),
        pz = -Math.sin(k > 0 ? up + rot + pat[k - 1] : hd),
        W = k === 0 ? 13 : 10;
      if (!waterOK(x, z) || !waterOK(x + px * W, z + pz * W) || !waterOK(x - px * W, z - pz * W)) {
        ok = false;
        break;
      }
      gs.push({ x, z, px, pz, W });
    }
    if (!ok) continue;
    gs.forEach((g, k) => {
      g.posts = [-1, 1].map(sd => {
        const m = postMake();
        m.position.set(g.x + g.px * g.W * sd, 0, g.z + g.pz * g.W * sd);
        RACE.g.add(m);
        const f = new THREE.Mesh(
          FLAGG,
          new THREE.MeshBasicMaterial({ color: 0xefe8d8, side: THREE.DoubleSide })
        );
        m.add(f);
        m.userData.f = f;
        return m;
      });
    });
    RACE.gates = gs;
    RACE.i = 0;
    RACE.t = 0;
    RACE.state = 'ready';
    RACE.place = 0;
    return true;
  }
  RACE.cool = 6;
  return false;
}
// kind: 'racer' (left out), 'pirate' (the black hull), 'cog' (a trader): hull, deck and crew from boat/prop-kit.js; the sails are live
function mkRival(col, sailCol, kind) {
  kind = kind || (col === 0x262428 ? 'pirate' : 'racer');
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  g.add(propRacer(kind, col, sailCol));
  const rig = new THREE.Group();
  rig.position.set(0, 0.3, -0.5);
  g.add(rig);
  const n = kind === 'cog' ? 9 : kind === 'pirate' ? 8 : _rivalNo++ % 4;
  const sm = new THREE.Mesh(rivalGeo(5), rivalCloth(col, sailCol, n));
  sm.frustumCulled = false;
  rig.add(sm);
  const jb = new THREE.Mesh(rivalGeo(4), rivalCloth(col, sailCol, -1));
  jb.frustumCulled = false;
  jb.position.set(0, 0.3, -0.5);
  g.add(jb);
  g.userData.jib = jb;
  g.userData.main = sm;
  const pen = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0.2, 0, 0, -0.2, 0, 0, 0, 1.2], 3)
    ),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
  );
  pen.position.set(0, 6.55, -0.5);
  g.add(pen);
  g.userData.pen = pen;
  // (a little lower and fuller, to go with the hulls)
  rig.scale.set(1.2, 0.93, 0.98);
  jb.scale.set(1.15, 0.9, 0.93);
  jb.position.y = 0.75;
  rivalDress(g, rig, col, sailCol, kind);
  g.scale.setScalar(1.15);
  scene.add(g);
  return { g, rig };
}
// what hangs in the rig: the boom and the gold knob's worth of rope
let _rivalNo = 0;
function rivalDress(g, rig, col, sailCol, kind) {
  rig.add(prop(2, (K, C) => K.beam([[0, 0.86, -0.02], [0, 0.94, 2.62]], [0.1, 0.1], 6, kind === 'pirate' ? '#3d2c22' : C.woodM)));
}
// the cloth itself is a picture that moves with the sail: rope round the edge, a head in her own colour, one big sign to know her by.
// (all signs are the same left and right: you see the sail from both sides)
function rivalGeo(n) {
  const g = sailGeo(n), uv = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) uv.push((j / n) * (1 - i / n), i / n);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
const RCLOTH = {};
const RSIGN = {
  0: [[0, 0.55, 0.14, 0.17, 0.52, 0.17, 0.22, -0.08, 0.33, -0.46, 0, -0.23, -0.33, -0.46, -0.22, -0.08, -0.52, 0.17, -0.14, 0.17]], // a star
  1: [[0, 0.6, 0.4, 0, 0, -0.6, -0.4, 0]], // a diamond
  2: [[-0.55, 0.05, 0, 0.5, 0.55, 0.05, 0.55, -0.22, 0, 0.23, -0.55, -0.22], [-0.55, -0.32, 0, 0.13, 0.55, -0.32, 0.55, -0.59, 0, -0.14, -0.55, -0.59]], // two chevrons
  3: [[0, -0.55, 0.5, 0.05, 0.5, 0.32, 0.3, 0.48, 0.12, 0.45, 0, 0.28, -0.12, 0.45, -0.3, 0.48, -0.5, 0.32, -0.5, 0.05]], // a heart
  8: [[-0.46, 0.22, -0.3, 0.55, 0.3, 0.55, 0.46, 0.22, 0.4, -0.02, 0.25, -0.1, 0.25, -0.3, -0.25, -0.3, -0.25, -0.1, -0.4, -0.02], [-0.6, -0.3, -0.52, -0.42, 0.6, -0.66, 0.6, -0.5], [0.6, -0.3, 0.52, -0.42, -0.6, -0.66, -0.6, -0.5]],
  9: [[-0.05, 0.6, 0.05, 0.6, 0.05, -0.5, 0.28, -0.6, -0.28, -0.6, -0.05, -0.5], [-0.6, 0.42, 0.6, 0.42, 0.6, 0.31, -0.6, 0.31], [-0.72, -0.05, -0.28, -0.05, -0.36, -0.24, -0.64, -0.24], [0.72, -0.05, 0.28, -0.05, 0.36, -0.24, 0.64, -0.24], [-0.52, 0.35, -0.48, 0.35, -0.3, -0.05, -0.36, -0.05, -0.5, 0.25, -0.64, -0.05, -0.7, -0.05], [0.52, 0.35, 0.48, 0.35, 0.3, -0.05, 0.36, -0.05, 0.5, 0.25, 0.64, -0.05, 0.7, -0.05]] // scales
};
function rivalCloth(col, sailCol, n) {
  const key = [col, sailCol, n].join();
  if (RCLOTH[key]) return RCLOTH[key];
  const hex = c => '#' + new THREE.Color(c).getHexString(),
    cv = document.createElement('canvas'),
    x = cv.getContext('2d'),
    pir = n === 8 || col === 0x262428,
    own = pir ? '#7a2620' : hex(col),
    poly = (q, c) => {
      x.fillStyle = c;
      x.beginPath();
      for (let i = 0; i < q.length; i += 2) x.lineTo(q[i], q[i + 1]);
      x.closePath();
      x.fill();
    };
  cv.width = 256;
  cv.height = 512;
  // from here in metres: along the foot, and up
  x.setTransform(256 / 2.5, 0, 0, -512 / 5.3, 0, 512);
  poly([0, 0, 2.5, 0, 2.5, 5.3, 0, 5.3], hex(sailCol));
  // sewn from strips, as his own sail is: a row of stitches at each seam, two reef bands, a patch
  x.strokeStyle = pir ? 'rgba(0,0,0,.4)' : 'rgba(120,90,50,.5)';
  x.lineWidth = 0.03;
  x.setLineDash([0.09, 0.06]);
  for (let i = 1; i < 7; i++) x.beginPath(), x.moveTo(i * 0.36, 0), x.lineTo(i * 0.36 * 0.55, 5.3), x.stroke();
  x.setLineDash([]);
  if (n >= 0) {
    poly([0.95, 0.5, 1.4, 0.55, 1.36, 0.95, 0.93, 0.9], pir ? '#4a4048' : '#dcc49a');
    x.strokeStyle = pir ? '#1c181a' : '#7a5636';
    x.lineWidth = 0.075;
    for (const y of [1.0, 2.75]) x.beginPath(), x.moveTo(0, y), x.lineTo(2.5, y + 0.12), x.stroke();
  }
  if (n >= 0) {
    poly([0, 3.55, 2.5, 3.55, 2.5, 5.3, 0, 5.3], own);
    x.save();
    x.translate(0.8, 1.88);
    x.scale(1.0, 1.0);
    x.globalAlpha = 0.86; // (paint on canvas, not a sticker)
    for (const q of RSIGN[n]) poly(q, pir ? '#e6dcc6' : own);
    if (n === 8) poly([-0.29, 0.24, -0.1, 0.3, -0.08, 0.06, -0.27, 0.06], hex(sailCol)), poly([0.29, 0.24, 0.1, 0.3, 0.08, 0.06, 0.27, 0.06], hex(sailCol)), poly([-0.07, -0.12, 0.07, -0.12, 0, 0.02], hex(sailCol));
    x.restore();
  }
  x.strokeStyle = pir ? '#1c181a' : '#6b4830';
  x.lineWidth = 0.17;
  x.beginPath();
  x.moveTo(0, 0), x.lineTo(2.5, 0), x.lineTo(0, 5.3), x.closePath(), x.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return (RCLOTH[key] = new THREE.MeshToonMaterial({ map: t, gradientMap: gm, side: THREE.DoubleSide }));
}
function startRace() {
  RACE.state = 'on';
  RACE.t = 0;
  RACE.i = 1;
  RACE.place = 0;
  const g0 = RACE.gates[0],
    cols = [
      [0xa8322a, 0xf6eedb], // Kaat, in the red boat
      [0x3d6b4a, 0xf6eedb]
    ];
  RACE.rivals = cols.map((c, k) => {
    const r = mkRival(c[0], c[1]),
      sd = k ? 1 : -1;
    return Object.assign(r, {
      x: g0.x + g0.px * g0.W * 0.55 * sd + Math.sin(B.h) * 5,
      z: g0.z + g0.pz * g0.W * 0.55 * sd + Math.cos(B.h) * 5,
      h: B.h,
      sp: B.speed * 0.9,
      i: 1,
      tack: sd,
      tackT: 0,
      skill: k ? 0.9 + Math.random() * 0.04 : rivalSkill(),
      done: 0,
      wT: 0,
      wf: WX.loc.wf,
      ws: WX.loc.ws,
      heel: 0
    });
  });
  rivalStart(); // (who she is and why it matters: play/rival.js)
  ping(660);
  setTimeout(() => ping(880), 180);
}
const _w3 = {};
// a start gate you could sail to now (it is put away during the practice course, the regatta and the other story moments)
const raceWaiting = () => RACE.state === 'ready' && RACE.g.visible;
function raceUpdate(dt) {
  if (!D.sail.races) {
    if (RACE.state !== 'none') clearCourse();
    return;
  }
  // one set of buoys at a time: no start gate while a lesson or a guardian has buoys of its own out
  if (RACE.state === 'ready' || RACE.state === 'none') {
    RACE.g.visible = !(storyMoment() || lessonAhead());
    if (!RACE.g.visible) return;
  }
  if (RACE.state === 'none' || RACE.state === 'done') {
    RACE.cool -= dt;
    if (RACE.cool < 0) newCourse();
    if (RACE.state === 'none') return;
  }
  const G = RACE.gates,
    nx = RACE.state === 'done' ? null : G[RACE.i];
  // posts ride the sea; the flag colours tell you which gate is next
  // only the buoys that matter show: the start gate while it waits; in the race the gate you are heading for and the one after it
  G.forEach((g, k) => {
    const show =
      RACE.state === 'ready' ? k === 0 : RACE.state === 'on' ? k === RACE.i || k === RACE.i + 1 : false;
    g.posts.forEach(m => {
      m.visible = show;
    });
  });
  G.forEach((g, k) =>
    g.posts.forEach((m, q) => {
      if (!m.visible) return;
      m.position.y = seaY(m.position.x, m.position.z);
      m.rotation.z = 0.1 * Math.sin(time * 1.3 + k + q);
      m.userData.f.material.color.setHex(
        k < RACE.i || RACE.state === 'done' ? 0x7d8790 : k === RACE.i ? 0xff8a2b : 0xefe8d8
      );
      m.userData.f.rotation.y = WIND.wf + Math.PI / 2 + 0.3 * Math.sin(time * 7 + k);
    })
  );
  // the next gate stands tall from far off (no pillars of light any more)
  G.forEach((g, k) =>
    g.posts.forEach(m => m.visible && m.scale.setScalar(g === nx ? flagTall(Math.hypot(m.position.x - B.x, m.position.z - B.z)) : 1))
  );
  const dxB = B.x - B.px,
    dzB = B.z - B.pz;
  if (nx) {
    // did the boat's last step cross the line between the two posts?
    const a0 = (B.px - nx.x) * -nx.pz + (B.pz - nx.z) * nx.px,
      a1 = (B.x - nx.x) * -nx.pz + (B.z - nx.z) * nx.px,
      la = (B.x - nx.x) * nx.px + (B.z - nx.z) * nx.pz;
    if (a0 * a1 <= 0 && Math.abs(la) < nx.W + 1.5 && (dxB || dzB)) {
      if (RACE.state === 'ready' && !(typeof storyMoment === 'function' && storyMoment())) startRace();
      else {
        RACE.i++;
        ping(880);
        if (RACE.i >= G.length) {
          const pl = 1 + RACE.rivals.filter(r => r.done).length;
          RACE.place = pl;
          RACE.state = 'done';
          RACE.cool = 16;
          LOG.races = (LOG.races || 0) + 1;
          if (pl === 1) LOG.wins = (LOG.wins || 0) + 1;
          rivalEnd(pl, RACE.rivals[0] && RACE.rivals[0].done);
          say(
            '',
            (pl === 1 ? 'First across the line' : pl === 2 ? 'Second' : 'Third and last') +
              ' in ' +
              fmtT(RACE.t) +
              '. ' +
              (LOG.wins || 0) +
              ' won of ' +
              LOG.races +
              ' sailed.'
          );
          setTimeout(() => ping(pl === 1 ? 1320 : 990), 200);
        }
      }
    }
    const far = Math.hypot(B.x - nx.x, B.z - nx.z);
    if (RACE.state === 'ready' && far > 950) {
      RACE.state = 'none';
      clearCourse();
      RACE.cool = 1;
      return;
    }
    if (RACE.state === 'on' && far > 900) {
      say('', 'Race abandoned.');
      clearCourse();
      RACE.cool = 8;
      return;
    }
  }
  if (RACE.state === 'on') RACE.t += dt;
  // the other boats: they sail the same wind you do, tack when they must, and are a little slower than a well-sailed boat
  const NG = D.sail.nogo;
  for (const r of RACE.rivals) {
    r.wT -= dt;
    if (r.wT < 0) {
      r.wT = 0.4;
      windAt(r.x, r.z, _w3);
      r.wf = _w3.wf;
      r.ws = _w3.ws * MC.wind;
    }
    const tg = G[Math.min(r.i, G.length - 1)],
      hb = Math.atan2(-(tg.x - r.x), -(tg.z - r.z)),
      rel = wrapA(hb - r.wf);
    let want = hb;
    r.tackT += dt;
    if (r.done) {
      want = r.h;
    } else if (Math.abs(rel) < NG + 0.14) {
      if (
        (Math.sign(rel || 1) !== r.tack && Math.abs(rel) > 0.3 && r.tackT > 7) ||
        r.tackT > 30 + 10 * r.skill
      ) {
        r.tack = -r.tack;
        r.tackT = 0;
      }
      want = r.wf + r.tack * (NG + 0.13);
    } else r.tack = Math.sign(rel);
    r.h += clamp(wrapA(want - r.h) * 2, -1, 1) * 0.9 * dt;
    const ar = Math.abs(wrapA(r.h - r.wf)),
      band = clamp(
        1 +
          (Math.hypot(r.x - B.x, r.z - B.z) > 60
            ? r.i > RACE.i ||
              (r.i === RACE.i && Math.hypot(tg.x - r.x, tg.z - r.z) < Math.hypot(tg.x - B.x, tg.z - B.z))
              ? -0.07
              : 0.07
            : 0),
        0.9,
        1.1
      );
    const sp = r.done ? 2 : D.sail.speed * Math.min(1.25, r.ws) * polar(ar, NG) * r.skill * band * 1.06;
    r.sp += (sp - r.sp) * Math.min(1, dt * 0.7);
    r.x += -Math.sin(r.h) * r.sp * dt;
    r.z += -Math.cos(r.h) * r.sp * dt;
    if (!r.done && Math.hypot(tg.x - r.x, tg.z - r.z) < tg.W + 2) {
      r.i++;
      if (r.i >= G.length) {
        r.done = 1;
      }
    }
    const sd = wrapA(r.h - r.wf) > 0 ? -1 : 1;
    r.rig.rotation.y += (sd * (0.14 + 1.2 * smooth(NG, 2.7, ar)) - r.rig.rotation.y) * Math.min(1, dt * 4);
    {
      const bl = sd * 0.55;
      sailSet(
        r.g.userData.main.geometry,
        5,
        [0, 1.0, 0.12],
        [0, 6.3, 0.1],
        [0, 1.0, 2.5],
        bl,
        0.03,
        time + r.skill * 9
      );
      sailSet(
        r.g.userData.jib.geometry,
        4,
        [0, 1.32, -3.35],
        [0, 5.3, -0.05],
        [0, 1.15, -0.12],
        bl * 0.8,
        0.03,
        time + 1
      );
      r.g.userData.pen.rotation.y = r.wf - r.h;
    }
    r.heel += ((-sd * 0.12 * r.sp) / 8 - r.heel) * Math.min(1, dt * 2);
    const y = seaY(r.x, r.z),
      fx = -Math.sin(r.h),
      fz = -Math.cos(r.h),
      pt = (seaY(r.x + fx * 2, r.z + fz * 2) - seaY(r.x - fx * 2, r.z - fz * 2)) / 4;
    r.g.position.set(r.x, y - 0.2, r.z);
    r.g.rotation.set(Math.atan(pt) * 0.9, r.h, r.heel);
  }
}
