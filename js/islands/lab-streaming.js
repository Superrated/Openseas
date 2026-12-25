// swap islands near the boat for their storybook versions; far ones keep the light old model
let labInit = true;
function restack() {
  STACKS = [];
  for (const e of ISL)
    for (const q of e.stacks || []) STACKS.push({ o: { x: e.o.x + q.x, z: e.o.z + q.z, s: q.r / 1.35 } });
}
// building a storybook island takes a while, so it is done a slice at a time: a few milliseconds each frame
const LABQ = { job: null };
// then: its still parts merged (a group at a time), its shaders compiled while the far stand-in still shows,
// and only then is it swapped in, so finishing an island never costs one long frame
function labStep(budget) {
  const J = LABQ.job;
  if (!J || J.wait) return;
  const t0 = performance.now();
  try {
    // one step at least; another only if the last one's length still fits in what's left of the budget
    let first = true;
    while (first || performance.now() - t0 + (J.lastD || 0) < budget) {
      first = false;
      const s0 = performance.now();
      const r = (J.fin || J.it).next();
      J.lastD = performance.now() - s0;
      if (typeof r.value === 'string') J.lab = r.value; // (named steps, for the perf recorder)
      if (!r.done) continue;
      if (!J.fin) {
        J.L = r.value;
        J.fin = typeof labFreezeGen === 'function' ? labFreezeGen(J.L) : [][Symbol.iterator]();
        continue;
      }
      J.ms += performance.now() - t0;
      const done = () => {
        if (LABQ.job !== J) return;
        LABQ.job = null;
        labSwap(J.e, true, J.L, J.ms, true);
      };
      J.wait = true;
      if (typeof compileSafe === 'function' && (!TEST.on || TEST.async))
        Promise.race([compileSafe(J.L.root, camera, scene), new Promise(ok => setTimeout(ok, 2500))]).then(
          done,
          done
        );
      else done();
      return;
    }
  } catch (err) {
    console.error('lab island', J.e.o.name, err);
    J.e.lab = { fail: true };
    LABQ.job = null;
  }
  J.ms += performance.now() - t0;
}
function labBegin(e) {
  if (LABQ.job) return false;
  LABQ.job = { e, it: LAB.makeGen(e.o), ms: 0 };
  return true;
}
function labSwap(e, on, built, msUsed, frozen) {
  if (on) {
    const t0 = performance.now();
    let L = built || null;
    if (!L) {
      try {
        L = LAB.make(e.o);
      } catch (err) {
        console.error('lab island', e.o.name, err);
        e.lab = { fail: true };
        return;
      }
    }
    e.lab = L;
    L.cover = [];
    L.near = [];
    L.cells = [];
    L.root.traverse(m => {
      if (m.userData && m.userData.cover) L.cover.push(m);
      if (m.userData && m.userData.near) L.near.push(m);
    });
    e.g.children.forEach(ch => {
      ch.visible = false;
    });
    if (!frozen && typeof labFreeze === 'function')
      try {
        labFreeze(L);
      } catch (err) {
        console.error('labFreeze', err);
      }
    e.g.add(L.root);
    // where each patch of up-close detail is in the world (they only show when the camera is near)
    e.g.updateMatrixWorld(true);
    const _v = new THREE.Vector3();
    L.root.traverse(m => {
      if (!m.userData || !m.userData.fine || m.userData.near) return;
      _v.set(m.userData.mid[0], 0, m.userData.mid[1]);
      L.root.localToWorld(_v);
      m.userData.nw = [_v.x, _v.z];
      L.cells.push(m);
    });
    for (const m of L.near) {
      _v.set(m.userData.near[0], 0, m.userData.near[1]);
      L.root.localToWorld(_v);
      m.userData.nw = [_v.x, _v.z];
      m.visible = false;
    }
    e.f0 = e.f;
    e.f = L.ground;
    e.lms0 = e.lms;
    e.lms = L.lms;
    e.stacks0 = e.stacks;
    e.stacks = L.stacks;
    restack();
    regionQuest(e);
    findsSpawn(e);
    if (e.o.main && e.o.name === 'Zoutmond' && !LOG.zStart) {
      const q = e.lms.find(q => q.id === 'quay'),
        P = q && crsSpot(e);
      if (q) {
        const l = Math.hypot(q.x, q.z) || 1,
          dx = q.x / l,
          dz = q.z / l;
        B.x = P ? P.x : e.o.x + dx * (l + 42);
        B.z = P ? P.z : e.o.z + dz * (l + 42);
        B.h = P ? P.h : Math.atan2(-dx, -dz); // (out at sea, bow to the first practice buoy: play/course.js)
        B.speed = 0;
        LOG.zStart = 1;
        saveLog();
      }
    }
    e.lab.ms = Math.round((msUsed || 0) + performance.now() - t0);
  } else {
    findsClear(e);
    e.g.remove(e.lab.root);
    e.lab.root.traverse(m => {
      if (m.geometry) m.geometry.dispose();
    });
    e.g.children.forEach(ch => {
      ch.visible = true;
    });
    e.f = e.f0;
    e.lms = e.lms0;
    e.stacks = e.stacks0;
    e.lab = null;
    restack();
  }
}
function labTick(px, pz) {
  if (D.look.lab === false) return;
  farTick();
  let n = 0;
  const order = ISL.slice().sort(
    (a, b) => Math.hypot(a.o.x - px, a.o.z - pz) - Math.hypot(b.o.x - px, b.o.z - pz)
  );
  const farV = Math.max(1300, Math.min(2700, (MC.fogDist || 900) * 2.7)); // (clear air: the far ones stand there as blue outlines)
  for (const e of order) {
    const d0 = Math.hypot(e.o.x - px, e.o.z - pz) - e.o.r;
    const vis = d0 < farV;
    if (e.g.visible !== vis) e.g.visible = vis;
    // up-close detail: each patch only within ~70 m of the camera
    if (e.lab && e.lab.near && d0 < 200) {
      const R = MOBILE ? 70 : 110,
        cp = camera.position;
      for (const m of e.lab.near) {
        const w = m.userData.nw,
          on = !!w && Math.hypot(w[0] - cp.x, w[1] - cp.z) < (MOBILE && m.userData.nearR ? m.userData.nearR : m.userData.nearR ? 200 : R);
        if (m.visible !== on) m.visible = on;
      }
    } else if (e.lab && e.lab.near && e.lab.nearOn !== false) for (const m of e.lab.near) m.visible = false;
    if (e.lab && e.lab.near) e.lab.nearOn = d0 < 200;
    if (e.lab && e.lab.cells && d0 < 420)
      for (const m of e.lab.cells) cellFar(m, Math.hypot(m.userData.nw[0] - camera.position.x, m.userData.nw[1] - camera.position.z));
    // a built island far off is drawn as its light stand-in (the far island); close again, the real thing
    if (e.lab && !e.lab.fail && e.lab.root) {
      const lodD = MOBILE ? 280 : 480, // (the stand-in is the island itself, simplified: far-baked.js)
        far = e.lab.lodFar ? d0 > lodD - 40 : d0 > lodD;
      if (e.lab.lodFar !== far) {
        e.lab.lodFar = far;
        e.lab.root.visible = !far;
        for (const ch of e.g.children) if (ch !== e.lab.root) ch.visible = far;
      }
    }
    if (e.lab && e.lab.cover) {
      const on = d0 < (MOBILE ? 160 : 260);
      if (e.lab.coverOn !== on) {
        e.lab.coverOn = on;
        for (const m of e.lab.cover) m.visible = on;
      }
    }
  }
  for (const e of order) {
    const d = Math.hypot(e.o.x - px, e.o.z - pz) - e.o.r;
    if (!e.lab && d < 650 && (!LABQ.job || LABQ.job.e !== e)) {
      if (labInit) labSwap(e, true);
      else if (labBegin(e)) n++;
    } else if (e.lab && !e.lab.fail && d > 1050) labSwap(e, false);
  }
  if (LABQ.job && Math.hypot(LABQ.job.e.o.x - px, LABQ.job.e.o.z - pz) - LABQ.job.e.o.r > 1050)
    LABQ.job = null;
  labInit = false;
}
