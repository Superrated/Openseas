// ---------- renderer, scene ----------
// THE WORLD IS ROUND: whatever is far off sinks a little, as it does at sea, so an island comes up over the horizon top first.
// It is done where every vertex is placed (three's own chunk; the sea does the same in render/sea.js), so it costs next to nothing.
// CURVE: one over twice the radius of the world, in metres
const CURVE = 1 / (2 * 80000);
THREE.ShaderChunk.project_vertex += `
{ mvPosition.xyz-=viewMatrix[1].xyz*dot(mvPosition.xyz,mvPosition.xyz)*${CURVE.toExponential(4)}; gl_Position=projectionMatrix*mvPosition; }`;
THREE.ShaderLib.sprite.vertexShader = THREE.ShaderLib.sprite.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', `mvPosition.xyz-=viewMatrix[1].xyz*dot(mvPosition.xyz,mvPosition.xyz)*${CURVE.toExponential(4)};\n\tgl_Position = projectionMatrix * mvPosition;`);
const canvas = $('gl');
// (an opaque picture without a stencil: the browser can lay it on the screen without mixing it with the page behind)
const NOAA = (() => {
  try {
    return localStorage.getItem('openseas.noaa') === '1';
  } catch (e) {
    return false;
  }
})();
const renderer = (() => {
  const o = { alpha: false, antialias: !NOAA, stencil: false, depth: true, powerPreference: 'high-performance' };
  const cx = canvas.getContext('webgl2', o);
  return new THREE.WebGLRenderer(cx ? Object.assign({ canvas, context: cx }, o) : { canvas, antialias: true, powerPreference: 'high-performance' });
})();
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xd3e8ea, 200, 900);
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 4000);
const sunL = new THREE.DirectionalLight(0xffffff, 2.2);
sunL.position.set(0.5, 0.62, 0.6);
scene.add(sunL);
const ambL = new THREE.AmbientLight(0xffffff, 1.1);
scene.add(ambL);
const SUN = new THREE.Vector3(0.5, 0.62, 0.6).normalize();
function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 68 : 56;
  // with the editor open, slide the picture so the boat stays visible beside the panel
  const ed = document.getElementById('ed'),
    open = !!ed && ed.classList.contains('open'); // (no editor in the version for strangers)
  if (open) {
    if (w < h) camera.setViewOffset(w, h, 0, h * 0.3, w, h);
    else camera.setViewOffset(w, h, w * 0.2, 0, w, h);
  } else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// toon material for moving things (the boat)
const gm = new THREE.DataTexture(
  new Uint8Array([95, 95, 95, 255, 170, 170, 170, 255, 255, 255, 255, 255]),
  3,
  1,
  THREE.RGBAFormat
);
gm.minFilter = gm.magFilter = THREE.NearestFilter;
gm.needsUpdate = true;
const toon = (c, o) =>
  new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: gm, side: THREE.DoubleSide }, o || {}));
// land material: toon bands are baked into vertex colours, the mood only tints it
const landMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
// trees, grass and reeds bend with the wind: each vertex knows how high it sits above its own root
const SWAY = { uT: { value: 0 }, uW: { value: new THREE.Vector2() } };
const treeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
treeMat.onBeforeCompile = sh => {
  sh.uniforms.uT = SWAY.uT;
  sh.uniforms.uW = SWAY.uW;
  sh.vertexShader =
    'attribute float tb;\nuniform float uT; uniform vec2 uW;\n' +
    sh.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n  float hh=max(0.0,position.y-tb); float wv=sin(uT*1.7+position.x*0.35+position.z*0.27)*0.6+0.8; transformed.xz+=uW*hh*hh*0.012*wv;'
    );
};
// the islands' ground: smooth, shaded in three clean light bands like the boat, and inked like the old sea chart:
// contour lines every few metres (they bunch into strata on the cliffs), engraved hatching in the shade, a dark line where land meets sea
const GINK = { uSunD: { value: SUN.clone() }, uInk: { value: 1 } };
const gmG = new THREE.DataTexture(
  new Uint8Array([88, 88, 88, 255, 150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]),
  4,
  1,
  THREE.RGBAFormat
);
gmG.minFilter = gmG.magFilter = THREE.NearestFilter;
gmG.needsUpdate = true;
const groundMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gmG });
groundMat.onBeforeCompile = sh => {
  sh.uniforms.uSunD = GINK.uSunD;
  sh.uniforms.uInk = GINK.uInk;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNw;')
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vWp=(modelMatrix*vec4(transformed,1.0)).xyz; vNw=normalize(mat3(modelMatrix)*objectNormal);'
    );
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
    uniform vec3 uSunD; uniform float uInk; varying vec3 vWp; varying vec3 vNw;
    float ghs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float gvn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(ghs(i),ghs(i+vec2(1.0,0.0)),f.x),mix(ghs(i+vec2(0.0,1.0)),ghs(i+vec2(1.0,1.0)),f.x),f.y); }`
    )
    .replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
    { vec3 N=normalize(vNw); float lit=dot(N,uSunD), dist=length(vWp-cameraPosition), near1=1.0-smoothstep(70.0,200.0,dist), near2=1.0-smoothstep(150.0,520.0,dist);
      // soft painted blotches, so a slope is never one flat colour
      float bl=gvn(vWp.xz*0.07)*0.6+gvn(vWp.xz*0.21+7.0)*0.4; gl_FragColor.rgb*=0.92+0.16*bl;
      // engraved hatching where the light does not reach
      float hz=(vWp.x+vWp.z)*0.6+vWp.y*0.25, hw=fwidth(hz), hd=abs(fract(hz)-0.5); float hl=smoothstep(0.38-hw,0.38+hw,hd)*smoothstep(0.3,-0.1,lit)*smoothstep(0.6,0.25,hw);
      gl_FragColor.rgb*=1.0-0.3*hl*near1*uInk;
      // contour lines
      float cy=vWp.y/3.5, cw=fwidth(cy), cd=abs(fract(cy+0.5)-0.5); float cl=(1.0-smoothstep(cw*0.7,cw*1.7,cd))*step(1.2,vWp.y)*smoothstep(0.9,0.3,cw);
      gl_FragColor.rgb*=1.0-0.3*cl*near2*uInk;
      // the waterline, inked
      float sw=max(fwidth(vWp.y)*1.4,0.04); gl_FragColor.rgb*=1.0-0.55*(1.0-smoothstep(sw*0.5,sw*1.5,abs(vWp.y-0.22)))*uInk; }`
    );
};
// an ink outline round every island's silhouette: a slightly fattened dark copy, seen only from behind
const inkMat = new THREE.MeshBasicMaterial({ color: 0x1c1916, side: THREE.BackSide });
inkMat.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\n  transformed+=normal*0.42;'
  );
};
// lava that runs down a volcano: not darkened by the mood, glows through the night
const lavaMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: true });
const cloudMat = new THREE.MeshToonMaterial({
  color: 0xffffff,
  gradientMap: gm,
  transparent: true,
  opacity: 0.88
});
const CLOUDG = new THREE.IcosahedronGeometry(1, 1);

// THROUGH THE SPYGLASS a thing at 800 m is as large in the picture as one at 200 m, so it must be made as well as one at 200 m: how much detail something gets goes by how large it
// is seen, not by how far off it is. GLASS.k is what a distance counts for (1 without the glass, about a quarter with it); glassK() says so for one place, because only what the glass
// points at gets it: the rest is not in the picture. Used by the islands (islands/lab-streaming.js, island-levels.js), the edge lines (render/land.js) and every two-level model (below).
const GLASS = { k: 1, u: { value: 1 }, off: 99, ax: 0, az: -1 };
const _gV = new THREE.Vector3();
function glassTick(dt) {
  const on = typeof SPY !== 'undefined' && SPY.k > 0.35;
  GLASS.off = on ? 0 : GLASS.off + dt; // (seconds since the glass was last up)
  const w = innerWidth < innerHeight ? 68 : 56;
  GLASS.k = GLASS.u.value = on ? Math.min(1, Math.tan((camera.fov * Math.PI) / 360) / Math.tan((w * Math.PI) / 360)) : 1;
  if (on) {
    camera.getWorldDirection(_gV);
    const l = Math.hypot(_gV.x, _gV.z) || 1;
    GLASS.ax = _gV.x / l;
    GLASS.az = _gV.z / l;
  }
}
// r: how far the thing reaches to each side
function glassK(x, z, r) {
  if (GLASS.k >= 0.98) return 1;
  const dx = x - camera.position.x,
    dz = z - camera.position.z,
    along = dx * GLASS.ax + dz * GLASS.az;
  if (along < 0) return 1;
  const side = Math.abs(dx * GLASS.az - dz * GLASS.ax) - (r || 0);
  return side < along * Math.tan((camera.fov * Math.PI) / 360) * Math.max(1, camera.aspect) + 15 ? GLASS.k : 1;
}
{
  const P = THREE.LOD.prototype,
    _u = P.update;
  P.update = function (cam) {
    const z = cam.zoom;
    cam.zoom = z / GLASS.k; // (what three.js itself asks how near something looks)
    try {
      return _u.call(this, cam);
    } finally {
      cam.zoom = z;
    }
  };
}
