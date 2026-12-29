// =====================================================================
//  YOUR WMK: tap the world chart to set a mark; out at sea a red buoy
//  with a pennant stands on that spot, and a pin on the screen points the way,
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
const markSpar = () => bakedLOD('mark buoy', 120) || prop(7, (K, C) => {
  pBuoy(K, { col: C.red, top: 'post', h: 7.3 });
  K.turned([[0.5, 0.2], [2.2, 0.12], [2.25, 0.17], [2.4, 0.17], [2.45, 0.1]], 7, 0, 0, 0, C.dark);
});
function markBuild() {
  if (!WMK.g) {
    const g = new THREE.Group();
    // a red spar buoy with a pennant (it used to be a pillar of light)
    const buoy = markSpar();
    const flag = new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 7.3, 0, 0, 5.3, 0, 3.2, 6.3, 0], 3)),
      new THREE.MeshBasicMaterial({ color: 0xc8402c, side: THREE.DoubleSide })
    );
    buoy.add(flag);
    g.add(buoy);
    g.userData.buoy = buoy;
    g.userData.flag = flag;
    const ring = softRing(5.6, 7.2, { color: 0xe2573f, opacity: 0.6, torn: 0.25 });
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
const flagTall = d => clamp(d / 90, 1, 2.8);
const _mv = new THREE.Vector3();
function markTick(dt) {
  // (no mark of your own: the arrow shows your job, or the next step of the story, in gold and without a buoy: play/next-step.js)
  const soft = !LOG.mark && nextTarget(),
    M = LOG.mark || soft;
  if (!M || (soft && Math.hypot(M.x - B.x, M.z - B.z) < M.r)) {
    if (WMK.g) WMK.g.visible = false;
    if (WMK.pin) WMK.pin.style.display = 'none';
    return;
  }
  if (!WMK.g) markBuild();
  const px = B.x,
    pz = B.z,
    d = Math.hypot(M.x - px, M.z - pz);
  // (never in a cut scene, and not on top of a practice buoy or the quay)
  WMK.pin.classList.toggle('soft', !!soft);
  WMK.g.visible = !soft && !(typeof CUT !== 'undefined' && CUT.on) && !/^(Practice buoy|Zoutmond harbour|The bell that calls)/.test(M.name || '');
  WMK.g.position.set(M.x, seaY(M.x, M.z), M.z);
  const rr = 1 + 0.25 * Math.sin(time * 3);
  WMK.g.userData.ring.scale.set(rr, 1, rr);
  // (it stands taller the further away you are, so you can pick it out)
  WMK.g.userData.buoy.scale.setScalar(flagTall(d));
  WMK.g.userData.buoy.rotation.z = 0.07 * Math.sin(time * 1.4);
  WMK.g.userData.flag.rotation.y = WIND.wf + Math.PI / 2 + 0.3 * Math.sin(time * 6);
  // (a sea's own task: close by, the thing itself is what you look at)
  if (M.task && d < 80) {
    WMK.g.visible = false;
    if (WMK.pin) WMK.pin.style.display = 'none';
    return;
  }
  // (a practice buoy and the first harbour keep their pin until the course or the quay takes it away: sail past, and it points back)
  if (!soft && d < 40 && !(typeof REG !== 'undefined' && REG.on) && !/^(Practice buoy|Zoutmond harbour|The bell that calls)/.test(M.name || '')) {
    // (the marks a course or a boss sets need no announcement: what happens there says enough)
    if (!(typeof REG !== 'undefined' && REG.on) && !(typeof END !== 'undefined' && END.ph) && !/Practice buoy|Zoutmond harbour|The bells|start line|finish|Ember Arch|The Wren|Maelstrom|^Home$/i.test(M.name || ''))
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
  if (WMK.pin.style.display !== 'block') WMK.pin.style.display = 'block';
  const X0 = pinClampX(WMK.pin, (M.name && (off || d < 500) ? M.name + ' · ' : '') + (d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m'), (sx * 0.5 + 0.5) * innerWidth),
    Y =
      typeof pinClampY === 'function'
        ? pinClampY((sy * 0.5 + 0.5) * innerHeight)
        : (sy * 0.5 + 0.5) * innerHeight,
    P = WMK.pin,
    X = pinOffTrim(P, X0, Y);
  P._x = X; // (markPinClear, ui/hud-tidy.js: without these two it never knew that two labels lay on each other)
  P._y = Y;
  P.style.transform = `translate(${X.toFixed(0)}px,${Y.toFixed(0)}px)`;
  const a = (off ? Math.atan2(sx, -sy) : Math.PI) + (typeof SPEC !== 'undefined' ? SPEC.lie : 0);
  P.firstChild.style.transform = `rotate(${a.toFixed(2)}rad)`;
  P.classList.toggle('far', !off && d >= 500);
}
// where the arrow on the compass should point: races and treasure first, then your mark
let markTgt = () => LOG.mark;
