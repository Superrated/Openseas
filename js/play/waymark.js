// =====================================================================
//  YOUR WMK: tap the world chart to set a mark; out at sea a tall red
//  beacon stands on that spot, and a pin on the screen points the way,
//  with the distance. Sail within 40 m and the mark is reached.
// =====================================================================
saveDefaults({ mark: null }); // {x,z,name} in game metres, or null
const WMK = { g: null, pin: null };
function markSet(x, z, name) {
  LOG.mark = { x: Math.round(x), z: Math.round(z), name: name || '' };
  saveLog();
  markBuild();
}
function markClear() {
  LOG.mark = null;
  saveLog();
  if (WMK.g) WMK.g.visible = false;
  if (WMK.pin) WMK.pin.style.display = 'none';
}
function markBuild() {
  if (!WMK.g) {
    const g = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 2.2, 90, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xe2573f,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      })
    );
    beam.position.y = 45;
    g.add(beam);
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 90, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd9c4, fog: false })
    );
    core.position.y = 45;
    g.add(core);
    const buoy = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), toon(0xc0392b));
    buoy.position.y = 0.6;
    g.add(buoy);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(6, 7, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xe2573f, transparent: true, opacity: 0.6, depthWrite: false })
    );
    ring.position.y = 0.3;
    g.add(ring);
    g.userData.ring = ring;
    scene.add(g);
    WMK.g = g;
    const p = document.createElement('div');
    p.id = 'markPin';
    p.innerHTML = '<div class="a">&#9650;</div><div class="t"></div>';
    document.body.appendChild(p);
    WMK.pin = p;
  }
  WMK.g.visible = !!LOG.mark;
}
const _mv = new THREE.Vector3();
function markTick(dt) {
  const M = LOG.mark;
  if (!M) {
    if (WMK.pin) WMK.pin.style.display = 'none';
    return;
  }
  if (!WMK.g) markBuild();
  const px = B.x,
    pz = B.z,
    d = Math.hypot(M.x - px, M.z - pz);
  WMK.g.visible = !(typeof CUT !== 'undefined' && CUT.on); // (never in a cut scene)
  WMK.g.position.set(M.x, seaY(M.x, M.z), M.z);
  const rr = 1 + 0.25 * Math.sin(time * 3);
  WMK.g.userData.ring.scale.set(rr, 1, rr);
  // (a sea's own task: close by, the thing itself is what you look at)
  if (M.task && d < 80) {
    WMK.g.visible = false;
    if (WMK.pin) WMK.pin.style.display = 'none';
    return;
  }
  if (d < 40) {
    // (the marks a course or a boss sets need no announcement: what happens there says enough)
    if (!/Practice buoy|The bells|start line|finish|Ember Arch|The Wren|Maelstrom|^Home$/i.test(M.name || ''))
      say('', 'You have reached your mark' + (M.name ? ' at ' + M.name : '') + '.');
    markClear();
    return;
  }
  // the pin: on the spot if it is in view, otherwise at the edge of the screen pointing the way
  _mv.set(M.x, seaY(M.x, M.z) + 6, M.z).project(camera);
  const behind = _mv.z > 1;
  let sx = _mv.x,
    sy = -_mv.y;
  if (behind) {
    sx = -sx;
    sy = -sy;
  }
  const m = 0.78,
    off = behind || Math.abs(sx) > m || Math.abs(sy) > m;
  if (off) {
    const k = m / Math.max(Math.abs(sx), Math.abs(sy), 1e-3);
    sx *= k;
    sy *= k;
  }
  const X = Math.max(80, Math.min(innerWidth - 80, (sx * 0.5 + 0.5) * innerWidth)), // (so the name fits beside the edge)
    Y =
      typeof pinClampY === 'function'
        ? pinClampY((sy * 0.5 + 0.5) * innerHeight)
        : (sy * 0.5 + 0.5) * innerHeight,
    P = WMK.pin;
  if (P.style.display !== 'block') P.style.display = 'block';
  P.style.transform = `translate(${X.toFixed(0)}px,${Y.toFixed(0)}px)`;
  const a = (off ? Math.atan2(sx, -sy) : Math.PI) + (typeof SPEC !== 'undefined' ? SPEC.lie : 0);
  P.firstChild.style.transform = `rotate(${a.toFixed(2)}rad)`;
  P.lastChild.textContent =
    (M.name && (off || d < 500) ? M.name + ' · ' : '') +
    (d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m');
  P.classList.toggle('far', !off && d >= 500);
}
// where the arrow on the compass should point: races and treasure first, then your mark
const markTgt = () => LOG.mark;
