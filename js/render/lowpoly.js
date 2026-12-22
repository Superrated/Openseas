// =====================================================================
//  THE LOW-POLY LOOK: every solid thing is drawn in flat facets, each facet its own shade, no ink outlines.
//  It works on materials, not meshes, so everything gets it: the boat, the islands, the people, the kraken.
//   - flat shading: one normal per triangle
//   - five clean light steps instead of three (so facets read, but nothing gets muddy)
//   - each facet a touch lighter or darker than its neighbours, picked from which way it faces,
//     so a facet keeps its shade as the camera moves
//   - the ink outlines (island silhouettes, the hull outline, the sea's inked bands) are switched off
//  Materials are found by walking the scene twice a second; each is changed once.
//  To exempt something: set mesh.userData.noPoly=true (or material.userData.noPoly=true).
// =====================================================================
const POLY = {
  on: true,
  jitter: 0.13,
  seen: new WeakSet(),
  t: 0,
  gm: (() => {
    const v = [62, 108, 150, 196, 240, 255],
      t = new THREE.DataTexture(
        new Uint8Array(v.flatMap(a => [a, a, a, 255])),
        v.length,
        1,
        THREE.RGBAFormat
      );
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  })()
};
function polyPatch(sh) {
  sh.vertexShader = sh.vertexShader
    .replace('void main() {', 'varying vec3 vPolyW;\nvoid main() {')
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  #ifdef USE_INSTANCING\n  vPolyW=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n  #else\n  vPolyW=(modelMatrix*vec4(transformed,1.0)).xyz;\n  #endif'
    );
  sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', 'varying vec3 vPolyW;\nvoid main() {')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
  { vec3 pfn=normalize(cross(dFdx(vPolyW),dFdy(vPolyW))); float ph=fract(sin(dot(floor(pfn*5.0+0.5),vec3(12.9898,78.233,37.719)))*43758.5453); diffuseColor.rgb*=1.0-${POLY.jitter.toFixed(3)}*0.5+${POLY.jitter.toFixed(3)}*ph; }`
    );
}
function polyMaterial(m) {
  if (!m || POLY.seen.has(m)) return;
  POLY.seen.add(m);
  if (m.userData && m.userData.noPoly) return;
  if (!(m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial))
    return;
  m.flatShading = true;
  if (m.isMeshToonMaterial) m.gradientMap = POLY.gm;
  const prev = m.onBeforeCompile,
    key = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    polyPatch(sh);
  };
  m.customProgramCacheKey = function () {
    return (key ? key.call(this) : '') + '|poly';
  };
  m.needsUpdate = true;
}
function polyWalk(root) {
  root.traverse(o => {
    if (!o.isMesh || o.userData.noPoly) return;
    // the ink outlines go: island silhouettes, the hull outline
    if (
      o.material &&
      o.material.isMeshBasicMaterial &&
      o.material.side === THREE.BackSide &&
      o.material.color &&
      o.material.color.getHex() < 0x303030
    ) {
      o.visible = false;
      return;
    }
    if (Array.isArray(o.material)) o.material.forEach(polyMaterial);
    else polyMaterial(o.material);
  });
}
function polyTick(dt) {
  if (!POLY.on) return;
  POLY.t -= dt;
  if (POLY.t > 0) return;
  POLY.t = 0.5;
  polyWalk(scene);
  if (typeof SU !== 'undefined') {
    SU.uLines.value = 0;
    if (SU.uPoly) SU.uPoly.value = 1;
  }
  if (typeof GINK !== 'undefined') GINK.uInk.value = 0;
}
