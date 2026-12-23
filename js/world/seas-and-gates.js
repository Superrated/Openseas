// which sea a point of the game sea belongs to (the nearest sea's heart, on the chart), and how far past its edge
// the seas are drawn from seeds: each sea's heart on the chart, and every named island (so an island always lies in its own sea)
const REGC = () => {
  const W = window.WIDE;
  if (!W) return [];
  return W.regions
    .map(R => ({ id: R.id, x: (R.centre[0] - W0.x) * WS, z: (R.centre[1] - W0.y) * WS }))
    .concat(W.islands.map(i => ({ id: i.region, x: (i.x - W0.x) * WS, z: (i.y - W0.y) * WS })));
};
let _RC = null;
const RCs = () => _RC || (_RC = REGC());
// (worked out once per world, not on every call)
let _mz = null,
  _mzK = null;
const MZ = () => {
  const m = window.WIDE ? window.WIDE.maelstrom : { x: 2000, y: 1460, r: 150 };
  if (_mz && _mzK === m && _mz._x === m.x && _mz._y === m.y && _mz._r === m.r) return _mz;
  const [x, z] = toG(m.x, m.y);
  _mzK = m;
  _mz = { x, z, r: m.r * WS * 1.6, _x: m.x, _y: m.y, _r: m.r };
  return _mz;
};
saveDefaults({ open: 1, zStart: 0 });
const seaOpen = id => SEA_ORDER.indexOf(id) < LOG.open;
function seaAt(x, z) {
  const m = MZ();
  if (Math.hypot(x - m.x, z - m.z) < m.r) return 'mael';
  let b = null,
    bd = 1e18;
  for (const c of RCs()) {
    const d = (x - c.x) ** 2 + (z - c.z) ** 2;
    if (d < bd) {
      bd = d;
      b = c;
    }
  }
  return b ? b.id : 'king';
}
// signed distance past the edge of the open water (positive = inside a sea that is still closed)
function gateDepth(x, z) {
  const C = RCs();
  if (!C.length) return -1e9;
  const m = MZ();
  let best = -1e9;
  // (the open seas only change when a new one opens)
  if (gateDepth._o !== LOG.open || gateDepth._c !== C) {
    gateDepth._o = LOG.open;
    gateDepth._c = C;
    gateDepth._l = C.filter(c => seaOpen(c.id));
  }
  const open = gateDepth._l;
  if (!open.length) return -1e9;
  let a = null,
    ad = 1e18;
  for (const c of open) {
    const d = (x - c.x) ** 2 + (z - c.z) ** 2;
    if (d < ad) {
      ad = d;
      a = c;
    }
  }
  for (const c of C) {
    if (seaOpen(c.id)) continue;
    const L = Math.hypot(c.x - a.x, c.z - a.z) || 1,
      d = ((x - a.x) ** 2 + (z - a.z) ** 2 - (x - c.x) ** 2 - (z - c.z) ** 2) / (2 * L);
    if (d > best) best = d;
  }
  if (!seaOpen('mael')) best = Math.max(best, m.r - Math.hypot(x - m.x, z - m.z));
  return best;
}
// the wall of weather: as you near a closed sea the storm builds; past its edge the wind turns and blows you back out
function gateWx(x, z, o) {
  const d = gateDepth(x, z);
  if (d < -420) return 0;
  const k = smooth(-420, 40, d);
  o.storm = Math.max(o.storm, k);
  o.rain = Math.max(o.rain, k * D.wx.rain);
  o.fog = Math.max(o.fog, k * 0.6);
  if (d > -60) {
    let gx = 0,
      gz = 0;
    const e = 6,
      d1 = gateDepth(x + e, z),
      d2 = gateDepth(x, z + e);
    gx = (d1 - d) / e;
    gz = (d2 - d) / e;
    const gl = Math.hypot(gx, gz) || 1,
      p = 1.7 * smooth(-60, 120, d);
    o.wx = o.wx * (1 - 0.7 * smooth(-60, 80, d)) - (gx / gl) * p;
    o.wz = o.wz * (1 - 0.7 * smooth(-60, 80, d)) - (gz / gl) * p;
    o.ws = Math.hypot(o.wx, o.wz);
    o.wf = Math.atan2(o.wx, o.wz);
  }
  return d;
}
const GATE = { t: 0, told: 0, veils: [] };
{
  const mat = RC.mat.clone();
  mat.uniforms = { uO: { value: 0.8 }, uC: { value: new THREE.Color(0x2a323c) }, uT: RC.mat.uniforms.uT };
  GATE.mat = mat;
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.visible = false;
    scene.add(m);
    GATE.veils.push(m);
  }
}
function gateUpdate(dt) {
  GATE.t -= dt;
  const px = B.x,
    pz = B.z;
  // look for the edge of the closed seas in 24 directions: 4 directions a frame (it used to be all 24 at once)
  if (GATE.t < 0 || GATE.ri) {
    if (!GATE.ri) {
      GATE.t = 0.4;
      GATE.k = 0;
      GATE.ox = px;
      GATE.oz = pz;
    }
    const i1 = Math.min(24, (GATE.ri || 0) + 4);
    for (let i = GATE.ri || 0; i < i1 && GATE.k < GATE.veils.length; i++) {
      const a = (i / 24) * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (let r = 40; r < 1400; r += 40) {
        if (gateDepth(GATE.ox + ca * r, GATE.oz + sa * r) > 0) {
          const v = GATE.veils[GATE.k++];
          v.visible = true;
          v.userData.x = GATE.ox + ca * r;
          v.userData.z = GATE.oz + sa * r;
          v.userData.r = r;
          break;
        }
      }
    }
    GATE.ri = i1 >= 24 ? 0 : i1;
    if (!GATE.ri) for (let k = GATE.k; k < GATE.veils.length; k++) GATE.veils[k].visible = false;
  }
  for (const v of GATE.veils) {
    if (!v.visible) continue;
    const w = Math.max(160, v.userData.r * 0.42);
    v.position.set(v.userData.x, 60, v.userData.z);
    v.scale.set(w, 150, 1);
    v.lookAt(camera.position.x, 60, camera.position.z);
  }
  const d = gateDepth(px, pz);
  if (d > -120 && !GATE.told) {
    GATE.told = 1;
    let nv = null;
    for (const v of GATE.veils) if (v.visible && (!nv || v.userData.r < nv.userData.r)) nv = v;
    const sn = nv
      ? seaAt(nv.userData.x + (nv.userData.x - px) * 0.3, nv.userData.z + (nv.userData.z - pz) * 0.3)
      : SEA_ORDER[LOG.open];
    say(
      '',
      'The weather will not let you through. Not yet. ' +
        (SEA_NAME[sn] || 'That sea') +
        ' is not on your chart.'
    );
  }
  if (d < -400) GATE.told = 0;
  if (d > 140) {
    const e = 6,
      gx = (gateDepth(B.x + e, B.z) - d) / e,
      gz = (gateDepth(B.x, B.z + e) - d) / e,
      gl = Math.hypot(gx, gz) || 1;
    B.x -= (gx / gl) * dt * (d - 140) * 0.25;
    B.z -= (gz / gl) * dt * (d - 140) * 0.25;
  }
}
// the next sea opens when you reach the heart of the last one (for now: the mapmaker's page waits on each main island)
// the mapmaker only hands over the next page once you know this sea: a few of its islands visited first
function seaNeed(cur) {
  const isl = ISL.filter(q => q.o.reg === cur && !q.o.main),
    need = Math.min(2, Math.max(1, isl.length - 1)),
    have = isl.filter(q => LOG.visited[q.o.name]).length;
  return Math.max(0, need - have);
}
function seaProgress(e) {
  if (!e || !e.o.main) return;
  const cur = SEA_ORDER[LOG.open - 1];
  if (e.o.reg !== cur || LOG.open >= SEA_ORDER.length) return;
  const left = seaNeed(cur);
  if (left > 0) {
    if (LOG.toldNeed !== cur + left) {
      LOG.toldNeed = cur + left;
      setTimeout(
        () =>
          say(
            '',
            cur === 'king'
              ? 'The mapmaker keeps the next page of the chart behind the counter. “Know these waters first. Dock at ' +
                  (left === 1 ? 'one more island' : 'two more islands') +
                  ' of ' +
                  SEA_NAME[cur] +
                  ', then come back.”'
              : 'The mapmaker shakes his head. “They won’t have you yet. ' + seaNeedText(cur) + ', then come back.”'
          ),
        2600
      );
    }
    return;
  }
  // a sea's boss (play/regatta.js for the first) can still stand between you and the next page
  if (typeof seaBoss === 'function' && seaBoss(cur, e)) return;
  LOG.open++;
  saveLog();
  const nx = SEA_ORDER[LOG.open - 1];
  setTimeout(() => {
    placeEl.textContent = 'New waters · ' + SEA_NAME[nx];
    placeEl.style.opacity = 1;
    placeT = 5;
    say(
      '',
      'A page of a chart, pinned under a stone by the quay. On the back, in pencil: ' +
        SEA_NAME[nx] +
        '. Out past the weather, it has started to clear.'
    );
    ping(660);
    setTimeout(() => ping(880), 200);
    musicLift(1.6);
  }, 2600);
}
