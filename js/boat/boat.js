// ---------- the boat ----------
function sailGeo(n) {
  const g = new THREE.BufferGeometry(),
    v = [],
    idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) v.push(0, 0, 0);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = i * (n + 1) + j,
        b = a + n + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  const cut = (n - 2) * n * 6;
  g.addGroup(0, cut, 0);
  g.addGroup(cut, idx.length - cut, 1);
  return g;
}
function sailSet(g, n, A0, B0, C0, belly, flut, t) {
  const P = g.attributes.position;
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    for (let j = 0; j <= n; j++, k++) {
      const w = (j / n) * (1 - u),
        y = A0[1] + (B0[1] - A0[1]) * u + (C0[1] - A0[1]) * w,
        z = A0[2] + (B0[2] - A0[2]) * u + (C0[2] - A0[2]) * w,
        e = j / n;
      P.setXYZ(
        k,
        belly * Math.sin(Math.PI * Math.min(1, u * 1.1)) * Math.sin(Math.PI * e * 0.9) * (1 - u * 0.6) +
          flut * e * e * Math.sin(t * 19 + u * 9) * 0.5,
        y,
        z
      );
    }
  }
  P.needsUpdate = true;
  g.computeVertexNormals();
}
const B = {
  x: D.start.x,
  z: D.start.z,
  h: D.start.h,
  hv: 0,
  speed: 0,
  lean: 0,
  heel: 0,
  side: 1,
  boom: 0.8,
  belly: 0,
  grv: 0,
  gB: 0,
  anchor: false,
  hitCd: 0,
  y: 0,
  reef: false,
  reefK: 0,
  point: 0,
  lock: false,
  lockCd: 0,
  fillP: 0,
  pop: 0,
  slam: 0,
  slamCd: 0,
  rollW: 0,
  sheet: 0.4,
  sOpt: 0.4,
  luffT: 0,
  stall: 0,
  trimK: 0,
  ride: 0,
  px: 0,
  pz: 0,
  over: 0,
  overT: 0,
  knock: 0,
  knockCd: 0,
  pitch: 0,
  surf: 0,
  flow: 0
};
