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
// ---------- to the graphics chip, a bite at a time ----------
// An island up close is ten million numbers and more. Sent in one frame (the first in which it is drawn) that was a freeze you could feel. So before
// it may show itself its arrays are sent one after the other, half a megabyte a frame. (How: three.js sends an array the first time any shape that has it
// is drawn, so a shape of nothing borrows them in turn, and is 'drawn' into a picture of one pixel.)
const UPQ = { q: [], g: null, s: null, m: null, rt: null, cam: null };
function upStart(e) {
  const L = e.lab;
  if (!L || L.fail || !L.root || L.up !== undefined) return;
  L.up = 0;
  const seen = new Set();
  L.root.traverse(m => {
    if (!m.geometry || !(m.isMesh || m.isLine || m.isPoints)) return;
    const G = m.geometry;
    for (const a of [...Object.values(G.attributes), G.index])
      if (a && a.array && !a.isInterleavedBufferAttribute && !seen.has(a) && a.array.byteLength > 4000) {
        seen.add(a);
        L.up++;
        UPQ.q.push({ e, L, a, ix: a === G.index });
      }
  });
}
function upTick() {
  if (!UPQ.q.length) return;
  if (!UPQ.g) {
    UPQ.g = new THREE.BufferGeometry();
    UPQ.g.setDrawRange(0, 0);
    UPQ.p0 = new THREE.BufferAttribute(new Float32Array(9), 3);
    UPQ.m = new THREE.Mesh(UPQ.g, new THREE.MeshBasicMaterial());
    UPQ.m.frustumCulled = false;
    UPQ.s = new THREE.Scene();
    UPQ.s.add(UPQ.m);
    UPQ.cam = new THREE.Camera();
    UPQ.rt = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  }
  let left = 520000,
    n = 0,
    room = false;
  const now = [],
    g = UPQ.g;
  g.attributes = { position: UPQ.p0 };
  g.index = null;
  while (UPQ.q.length && (left > 0 || !n)) {
    const u = UPQ.q[0];
    if (u.e.lab !== u.L) {
      UPQ.q.shift();
      continue;
    }
    if (u.ix && g.index) break;
    const big = u.a.array.byteLength > 900000;
    if (n && (big || u.a.array.byteLength > left)) break;
    if (big) {
      // one long list: first only the room for it, then a slice each frame
      const bpe = u.a.array.BYTES_PER_ELEMENT,
        per = Math.floor(520000 / bpe);
      if (u.at === undefined) {
        u.at = 0;
        room = true;
      } else {
        u.a.addUpdateRange(u.at, Math.min(per, u.a.array.length - u.at));
        u.a.needsUpdate = true;
        u.at += per;
      }
      if (u.ix) g.index = u.a;
      else g.attributes.a0 = u.a;
      n++;
      if (u.at >= u.a.array.length) {
        UPQ.q.shift();
        now.push(u);
      }
      break;
    }
    UPQ.q.shift();
    if (u.ix) g.index = u.a;
    else g.attributes['a' + n] = u.a;
    left -= u.a.array.byteLength;
    n++;
    now.push(u);
  }
  if (!n) return;
  const rt = renderer.getRenderTarget(),
    sh = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(UPQ.rt);
  const gl = renderer.getContext(),
    bd = gl.bufferData;
  if (room) gl.bufferData = (t, a, u) => bd.call(gl, t, a.byteLength > 900000 ? a.byteLength : a, u);
  try {
    renderer.render(UPQ.s, UPQ.cam);
  } finally {
    if (room) {
      if (Object.prototype.hasOwnProperty.call(gl, 'bufferData')) delete gl.bufferData;
      if (gl.bufferData !== bd) gl.bufferData = bd; // (a test may have wrapped it)
    }
  }
  renderer.setRenderTarget(rt);
  renderer.shadowMap.autoUpdate = sh;
  for (const u of now) u.L.up--;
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
    whoQuest(e); // (who asks: people/residents.js)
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
    // (the light stand-in keeps showing until all of it has been sent)
    if (!labInit && Math.hypot(e.o.x - B.x, e.o.z - B.z) - e.o.r > 60) {
      e.lab.lodFar = true;
      L.root.visible = false;
      e.g.children.forEach(ch => {
        if (ch !== L.root) ch.visible = true;
      });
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
// how far a point is from the land of a part of a large island (islands/island-parts.js)
function partFar(e, x, z) {
  const L = e.lab.form.coast;
  let m = 1e9;
  for (let i = 0; i < L.length; i += 7) m = Math.min(m, (L[i][0] + e.o.x - x) ** 2 + (L[i][1] + e.o.z - z) ** 2);
  return Math.sqrt(m);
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
      const big = e.o.big && e.lab.form,
        lodD = big ? (MOBILE ? 105 : 180) : MOBILE ? 280 : 480, // (the stand-in is the island itself, simplified: far-baked.js)
        dL = big ? partFar(e, px, pz) : d0, // (a part of a large island: from its own land, not from a circle round it. Its neighbours are close, but most of them lie behind it)
        far = e.lab.lodFar ? dL > lodD - (big ? 20 : 40) || (e.lab.up !== 0 && dL > 40) : dL > lodD;
      if (d0 < lodD + 220) upStart(e);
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
    // (the parts of a large island: only those near by are kept, or all of it would lie in memory)
    const big = e.o.big && Math.hypot(e.o.x - px, e.o.z - pz) - e.o.r < 700 && e.lab && e.lab.form,
      d = e.o.big ? (big ? partFar(e, px, pz) + 260 : Math.hypot(e.o.x - px, e.o.z - pz) - e.o.r + 330) : Math.hypot(e.o.x - px, e.o.z - pz) - e.o.r;
    if (!e.lab && d < 650 && (!LABQ.job || LABQ.job.e !== e)) {
      if (labInit) labSwap(e, true);
      else if (labBegin(e)) n++;
    } else if (e.lab && !e.lab.fail && d > (e.o.big ? 850 : 1050)) labSwap(e, false);
  }
  labInit = false;
  if (LABQ.job && Math.hypot(LABQ.job.e.o.x - px, LABQ.job.e.o.z - pz) - LABQ.job.e.o.r > 1050)
    LABQ.job = null;
}
