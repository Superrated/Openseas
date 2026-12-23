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
// the islands' own finish (material.userData.cut): no large flat face anywhere. Walls and cliffs are laid in blocks, each a hair
// lighter or darker, fields and grass in broad patches; and whatever stands in the sea has a dark, wet foot. Gone by 260 m
const POLY_CUT = `
    if(vViewPosition.z<260.0){ vec3 pa=abs(pfn); bool cv=pa.y<0.5; float ch, cfar=clamp((260.0-vViewPosition.z)*0.0067,0.0,1.0);
      vec2 cc; if(cv){ float row=floor(vPolyW.y*1.087); cc=vec2(floor((vPolyW.x*pfn.z-vPolyW.z*pfn.x)*0.645+0.5*fract(row*0.5)*2.0),row); } else cc=floor(mat2(0.25,0.19,-0.19,0.25)*vPolyW.xz)+40.0;
      ch=fract(sin(dot(cc,vec2(12.9898,78.233)))*43758.5453); diffuseColor.rgb*=1.0+(cv?0.115:0.07)*(ch-0.5)*cfar;
      if(cv&&vPolyW.y<1.25) diffuseColor.rgb*=mix(vec3(0.52,0.56,0.6),vec3(1.0),smoothstep(0.45,1.25,vPolyW.y+0.5*ch)); }`;
function polyPatch(sh, cut) {
  sh.vertexShader = sh.vertexShader
    .replace('void main() {', 'varying vec3 vPolyW;\nvoid main() {')
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  #ifdef USE_INSTANCING\n  vPolyW=mat3(modelMatrix)*(instanceMatrix*vec4(transformed,1.0)).xyz;\n  #else\n  vPolyW=mat3(modelMatrix)*transformed;\n  #endif'
    );
  sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', 'varying vec3 vPolyW;\nvoid main() {')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
  { vec3 pfn=normalize(cross(dFdx(vPolyW),dFdy(vPolyW))); float ph=fract(sin(dot(floor(pfn*5.0+0.5),vec3(12.9898,78.233,37.719)))*43758.5453); diffuseColor.rgb*=1.0-${POLY.jitter.toFixed(3)}*0.5+${POLY.jitter.toFixed(3)}*ph;${cut ? POLY_CUT : ''} }`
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
  const cut = !!(m.userData && m.userData.cut);
  const prev = m.onBeforeCompile,
    key = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    polyPatch(sh, cut);
  };
  m.customProgramCacheKey = function () {
    return (key ? key.call(this) : '') + '|poly' + (cut ? 'cut' : '');
  };
  m.needsUpdate = true;
}
function polyWalk(root) {
  root.traverse(polyOne);
}
function polyOne(o) {
  {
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
  }
}
function polyTick(dt) {
  if (!POLY.on) return;
  // the whole world is looked over twice a second for new things, a small part each frame (it used to be all 3000 objects
  // in one frame: a tiny hitch, twice a second)
  const Q = POLY.q || (POLY.q = []);
  POLY.t -= dt;
  if (!Q.length) {
    if (POLY.t > 0) return;
    POLY.t = 0.5;
    Q.push(scene);
  }
  for (let n = 0; n < 150 && Q.length; n++) {
    const o = Q.pop();
    polyOne(o);
    const C = o.children;
    for (let i = 0; i < C.length; i++) Q.push(C[i]);
  }
  if (typeof SU !== 'undefined') {
    SU.uLines.value = 0;
    if (SU.uPoly) SU.uPoly.value = 1;
  }
  if (typeof GINK !== 'undefined') GINK.uInk.value = 0;
  inkMat.visible = false; // (the fattened dark copy round each island: not drawn at all)
}
