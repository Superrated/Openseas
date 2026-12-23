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
  beams: []
};
scene.add(RACE.g);
const POSTG = (() => {
  const G = new Geo();
  G.frustum(0, -0.7, 0, 0.55, 0.62, 0.8, 8, hex('#e8792b'));
  G.frustum(0, 0.1, 0, 0.62, 0.2, 0.7, 8, hex('#efe8d8'));
  G.frustum(0, 0.7, 0, 0.07, 0.05, 5.2, 5, hex('#3a3632'));
  const m = G.mesh();
  return m.geometry;
})();
const FLAGG = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 5.9, 0, 0, 4.5, 0, 2.1, 5.2, 0], 3));
  return g;
})();
for (let i = 0; i < 2; i++) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 60, 6, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffc27a,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide
    })
  );
  m.visible = false;
  scene.add(m);
  RACE.beams.push(m);
}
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
  RACE.beams.forEach(b => (b.visible = false));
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
        const m = new THREE.Mesh(POSTG, landMat);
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
function mkRival(col, sailCol) {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  g.add(new THREE.Mesh(B.hullGeo, toon(col, { side: THREE.FrontSide })));
  g.add(new THREE.Mesh(B.hullGeo, toon(0x8a6a48, { side: THREE.BackSide })));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 6.6, 5), toon(0x4a3524));
  mast.position.set(0, 3.5, -0.5);
  g.add(mast);
  const rig = new THREE.Group();
  rig.position.set(0, 0.3, -0.5);
  g.add(rig);
  const smat = new THREE.MeshToonMaterial({ color: sailCol, gradientMap: gm, side: THREE.DoubleSide });
  const sm = new THREE.Mesh(sailGeo(5), smat);
  sm.frustumCulled = false;
  rig.add(sm);
  const jb = new THREE.Mesh(sailGeo(4), smat);
  jb.frustumCulled = false;
  jb.position.set(0, 0.3, -0.5);
  g.add(jb);
  g.userData.jib = jb;
  g.userData.main = sm;
  const pen = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0.14, 0, 0, -0.14, 0, 0, 0, 0.9], 3)
    ),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
  );
  pen.position.set(0, 6.85, -0.5);
  g.add(pen);
  g.userData.pen = pen;
  rivalDress(g, rig, col, sailCol);
  g.scale.setScalar(1.15);
  scene.add(g);
  return { g, rig };
}
// the rivals, dressed properly: a planked deck, a boom, a coloured sheer stripe, a numbered sail, and a sailor at the tiller in team colours
let _rivalNo = 0;
function rivalDress(g, rig, col, sailCol) {
  const wood = toon(0xa07a52),
    dark = toon(0x5a4030),
    team = toon(new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.2).getHex()),
    skin = toon(0xe6b592);
  {
    const sh = new THREE.Shape();
    const N = 14,
      pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        b =
          1.0 *
          (u <= 0.55 ? Math.pow(Math.sin(((Math.PI / 2) * u) / 0.55), 0.72) : 1 - 0.3 * smooth(0.55, 1, u)),
        z = -2.6 + 4.6 * u;
      pts.push([b * 0.92, z]);
    }
    sh.moveTo(0, pts[0][1]);
    for (const q of pts) sh.lineTo(q[0], q[1]);
    for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(-pts[i][0], pts[i][1]);
    const dg = new THREE.ShapeGeometry(sh);
    dg.rotateX(Math.PI / 2);
    const deck = new THREE.Mesh(dg, wood);
    deck.position.y = 0.84;
    g.add(deck);
    for (let k = -3; k <= 3; k++) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 3.6), dark);
      l.position.set(k * 0.26, 0.85, 0.1);
      g.add(l);
    }
  }
  // a sheer stripe in the team colour along both sides
  for (const sd of [-1, 1]) {
    const st = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.12, 3.9),
      toon(col === 0x262428 ? 0xc0392b : 0xf2e6c8)
    );
    st.position.set(sd * 1.0, 0.95, 0.15);
    st.rotation.y = -sd * 0.05;
    g.add(st);
  }
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 5), dark);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 1.15, 1.3);
  rig.add(boom);
  // the sailor: another young sailor like you, in the team's colours (same rig as the main character, boat/hero.js)
  {
    const hx = c => '#' + new THREE.Color(c).getHexString(),
      H = heroBuild({
        cap: hx(col === 0x262428 ? 0x2a2a2e : col),
        jacket: sailCol === 0xf6eedb ? '#8a3a2e' : '#3a4a5a',
        scarfB: hx(sailCol),
        hair: ['#2a2226', '#7a4a2a', '#c88a3a'][Math.floor(Math.random() * 3)],
        iris: ['#2f5f8a', '#3f6f3a', '#5a3a20'][Math.floor(Math.random() * 3)]
      });
    heroSit(H);
    H.g.scale.setScalar(0.85);
    H.g.position.set(0.32, 0.72, 0.95);
    H.arms[1].rotation.set(-0.75, 0, -0.15);
    H.elbows[1].rotation.x = 0.25;
    H.arms[0].rotation.set(0.2, 0, 0.12);
    g.add(H.g);
    g.userData.hero = H;
  }
  // a big number on the sail
  const n = (++_rivalNo % 9) + 1,
    cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = 'rgba(255,255,255,0)';
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#' + new THREE.Color(col === 0x262428 ? 0xc0392b : col).getHexString();
  x.font = 'bold 44px "IM Fell English",Georgia,serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(String(n), 32, 34);
  const num = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.9),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  num.position.set(0.02, 3.4, 1.1);
  num.rotation.y = Math.PI / 2;
  rig.add(num);
}
function startRace() {
  RACE.state = 'on';
  RACE.t = 0;
  RACE.i = 1;
  RACE.place = 0;
  const g0 = RACE.gates[0],
    cols = [
      [0x24415a, 0xf2d06b],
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
      skill: 0.9 + 0.05 * k + Math.random() * 0.04,
      done: 0,
      wT: 0,
      wf: WX.loc.wf,
      ws: WX.loc.ws,
      heel: 0
    });
  });
  say('', 'Race. ' + (RACE.gates.length - 1) + ' gates, two boats against you.');
  ping(660);
  setTimeout(() => ping(880), 180);
}
const _w3 = {};
function raceUpdate(dt) {
  if (!D.sail.races) {
    if (RACE.state !== 'none') clearCourse();
    return;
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
  RACE.beams.forEach((b, q) => {
    b.visible = !!nx;
    if (nx) {
      const m = nx.posts[q];
      b.position.set(m.position.x, 30, m.position.z);
      b.material.opacity = 0.2 + 0.1 * Math.sin(time * 3 + q);
    }
  });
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
