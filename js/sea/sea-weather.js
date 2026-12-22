// =====================================================================
//  WEATHER AS GAMEPLAY
//   - currents in the channels between islands: streaks on the water show which way they run.
//     Ride one and you gain speed; fight one and it slows you. (On top of any you draw in the editor.)
//   - calm patches: glassy water where the wind dies away. Sail round them, or drift through slowly.
//   - storms: in the lee of an island (downwind of it) the wind drops; the game tells you once.
//  Everything is placed from the island layout, so it is the same every time you play.
// =====================================================================
const SWX = { cur: [], calm: [], made: false, told: {} };
function swxMake() {
  SWX.made = true;
  const r = rng(9157);
  const seen = new Set();
  for (const e of ISL) {
    if (e.o.land === false) continue;
    const nb = ISL.filter(q => q !== e)
      .map(q => ({ q, d: Math.hypot(q.o.x - e.o.x, q.o.z - e.o.z) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    for (const { q, d } of nb) {
      const key = [e.o.name, q.o.name].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      if (d > 1400 || d < e.o.r + q.o.r + 120) continue;
      const mx = (e.o.x + q.o.x) / 2,
        mz = (e.o.z + q.o.z) / 2;
      if (groundH(mx, mz) > -6 || ISL.some(s => Math.hypot(s.o.x - mx, s.o.z - mz) < s.o.r + 60)) continue;
      // channels run along the line between the islands, one way or the other
      if (r() < 0.55) {
        const a = (Math.atan2(q.o.x - e.o.x, -(q.o.z - e.o.z)) * 180) / Math.PI + (r() < 0.5 ? 0 : 180);
        SWX.cur.push({ x: mx, z: mz, r: Math.min(170, 90 + d * 0.08), dir: a, str: 1.1 + r() * 1.0 });
      } else if (r() < 0.45)
        SWX.calm.push({ x: mx + (r() - 0.5) * 80, z: mz + (r() - 0.5) * 80, r: 110 + r() * 80 });
    }
  }
  // the calm patches get a glassy sheen you can see from a distance
  const mat = new THREE.MeshBasicMaterial({
    color: 0xdff4f2,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  for (const c of SWX.calm) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), mat);
    m.scale.setScalar(c.r * 0.92);
    m.renderOrder = 1;
    scene.add(m);
    c.m = m;
  }
}
function calmK(x, z) {
  let k = 1;
  for (const c of SWX.calm) {
    const d = Math.hypot(x - c.x, z - c.z);
    if (d < c.r) k = Math.min(k, 0.12 + 0.88 * smooth(c.r * 0.55, c.r, d));
  }
  return k;
}
// the wind everywhere (boat, pirates, the chart) knows about the calms
{
  const _wa = windAt;
  windAt = function (x, z, o, tOff) {
    const r = _wa.apply(this, arguments);
    if (SWX.made) {
      const k = calmK(x, z);
      if (k < 1) {
        r.wx *= k;
        r.wz *= k;
        r.ws *= k;
        r.calm = 1 - k;
      }
    }
    return r;
  };
}
SEA_TICKS.push(dt => {
  if (!SWX.made) {
    if (ISL.length && time > 2) swxMake();
    return;
  }
  // the four nearest currents are drawn on the water (in the slots the editor's currents leave free)
  // (which currents are near is looked up twice a second; their distances are updated in place every frame)
  SWX.nearT = (SWX.nearT || 0) - dt;
  if (SWX.nearT < 0 || !SWX.near) {
    SWX.nearT = 0.5;
    SWX.near = SWX.cur
      .map(c => ({ c, d: Math.hypot(c.x - B.x, c.z - B.z) }))
      .filter(q => q.d < q.c.r + 700)
      .sort((a, b) => a.d - b.d);
  }
  const near = SWX.near;
  for (let i = 0; i < near.length; i++) {
    const c = near[i].c,
      dx = c.x - B.x,
      dz = c.z - B.z;
    near[i].d = Math.sqrt(dx * dx + dz * dz);
  }
  let qi = 0;
  for (let i = 0; i < 4 && qi < near.length; i++) {
    if (SU.uCu.value[i].z > 0) continue;
    const c = near[qi++].c,
      a = (c.dir * Math.PI) / 180;
    SU.uCu.value[i].set(c.x, c.z, c.r, c.str * D.sail.current);
    SU.uCuD.value[i].set(Math.sin(a), -Math.cos(a));
  }
  // and carry the boat
  let px = 0,
    pz = 0,
    inC = 0;
  for (const q of near) {
    const c = q.c;
    if (q.d > c.r) continue;
    const a = (c.dir * Math.PI) / 180,
      k = smooth(c.r, c.r * 0.6, q.d) * c.str * D.sail.current * (B.anchor ? 0.05 : 1);
    px += Math.sin(a) * k;
    pz += -Math.cos(a) * k;
    inC = Math.max(inC, k);
  }
  if (inC > 0 && CAP.t <= 0) {
    pushBoat(px * dt, pz * dt);
    const along = -Math.sin(B.h) * px - Math.cos(B.h) * pz;
    if (inC > 0.4 && !B.anchor)
      seaPill(
        along > 0.3
          ? '&#8811; <b>Riding a current</b> · +' + (along * 1.25).toFixed(1) + ' kn'
          : along < -0.3
            ? '&#8810; <b>Against the current</b> · ' + (along * 1.25).toFixed(1) + ' kn'
            : '&#8776; <b>Across a current</b> · it sets you sideways'
      );
    if (!SWX.told.cur && inC > 0.5) {
      SWX.told.cur = 1;
      hint('a current · the streaks show which way it runs');
    }
  }
  // calm patches: the sheen follows the sea; tell the player once
  for (const c of SWX.calm)
    if (c.m) {
      c.m.visible = Math.hypot(c.x - B.x, c.z - B.z) < c.r + 700;
      if (c.m.visible) c.m.position.set(c.x, seaY(c.x, c.z) + 0.25, c.z);
    }
  const ck = calmK(B.x, B.z);
  if (ck < 0.6 && !B.anchor) {
    seaPill('&#9675; <b>Becalmed</b> · the wind has died · drift on to find it again');
    if (!SWX.told.calm) {
      SWX.told.calm = 1;
      hint('glassy water means no wind · sail round calm patches');
    }
  }
  // storms: shelter behind an island
  if ((WX.stS || 0) > 0.5) {
    if (!SWX.told.storm) {
      SWX.told.storm = 1;
      hint('a storm · run before it, or shelter in the lee of an island');
    }
    if ((WX.loc.lee || 0) > 0.5) seaPill('&#9969; <b>In the lee</b> · sheltered from the worst of it');
  }
});
