// =====================================================================
//  WHAT ISN'T SHOWN ISN'T WORKED OUT: before every picture three.js works out where each object in the world is, also
//  the thousands that are switched off (islands over the horizon, parts you're too far from to see). Here, while a
//  picture is being drawn, a hidden object and everything in it is passed over, and brought up to date when it shows.
// =====================================================================
{
  let drawing = false;
  const P = THREE.Object3D.prototype;
  const whole = P.updateMatrixWorld;
  P.updateMatrixWorld = function (force) {
    if (!drawing) return whole.call(this, force);
    if (this._hid) {
      this._hid = false;
      force = true;
    }
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (this.matrixWorldNeedsUpdate || force) {
      if (this.parent === null) this.matrixWorld.copy(this.matrix);
      else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
      this.matrixWorldNeedsUpdate = false;
      force = true;
    }
    const C = this.children;
    for (let i = 0, n = C.length; i < n; i++) {
      const c = C[i];
      if (!c.visible) {
        c._hid = true;
        continue;
      }
      if (c.matrixWorldAutoUpdate === true || force === true) c.updateMatrixWorld(force);
    }
  };
  const _r = renderer.render;
  renderer.render = function () {
    drawing = true;
    try {
      return _r.apply(this, arguments);
    } finally {
      drawing = false;
    }
  };
}
