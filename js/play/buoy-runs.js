// ---------- buoy runs: touch a buoy and the clock starts for the leg to the next one ----------
const RUN = { from: null, to: null, t: 0, cd: 0 };
let BEST = {};
try {
  BEST = JSON.parse(localStorage.getItem('opensea.best') || '{}');
} catch (e) {}
const fmtT = t => Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60).toFixed(1);
const beacon = new THREE.Mesh(
  new THREE.CylinderGeometry(0.5, 0.5, 70, 6, 1, true),
  new THREE.MeshBasicMaterial({
    color: 0xffd9a0,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    side: THREE.DoubleSide
  })
);
beacon.visible = false;
scene.add(beacon);
function runUpdate(dt) {
  if (RUN.to && !BUOYS.includes(RUN.to)) {
    RUN.to = RUN.from = null;
  }
  beacon.visible = !!RUN.to;
  if (BUOYS.length < 2) return;
  RUN.cd -= dt;
  if (RUN.to) {
    RUN.t += dt;
    beacon.position.set(RUN.to.o.x, 35, RUN.to.o.z);
    beacon.material.opacity = 0.22 + 0.1 * Math.sin(time * 3);
  }
  if (RUN.cd < 0)
    for (const e of BUOYS) {
      if (Math.hypot(B.x - e.o.x, B.z - e.o.z) > 13) continue;
      if (RUN.to === e) {
        const key = RUN.from.o.id + '>' + e.o.id,
          old = BEST[key];
        say(
          '',
          'Buoy run ' +
            fmtT(RUN.t) +
            (old
              ? RUN.t < old
                ? ' · new best (was ' + fmtT(old) + ')'
                : ' · best ' + fmtT(old)
              : ' · first time set')
        );
        if (!old || RUN.t < old) {
          BEST[key] = +RUN.t.toFixed(1);
          try {
            localStorage.setItem('opensea.best', JSON.stringify(BEST));
          } catch (_) {}
        }
        ping(880);
        setTimeout(() => ping(1175), 160);
      } else ping(660);
      RUN.from = e;
      RUN.to = BUOYS[(BUOYS.indexOf(e) + 1) % BUOYS.length];
      RUN.t = 0;
      RUN.cd = 5;
      break;
    }
}
