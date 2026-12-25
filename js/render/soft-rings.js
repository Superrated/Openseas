// =====================================================================
//  SOFT RINGS: every ring and round patch that lies on the water. They used to be cut out with a compass: a hard, perfect circle on a
//  painted sea. Now the light comes up and dies away across the band, and the edge is torn by the same brush as the foam.
//   softMat(r0, r1, o)    the material: light between r0 and r1 from the middle (r0 = 0: a patch). o: color, opacity, torn 0..1, lace
//   softRing(r0, r1, o)   the mesh, lying flat. Scale it, colour it and fade it as you like
//  lace: 1 = broken into flakes of foam (round rocks and logs); 0 = one quiet band of light
// =====================================================================
function softMat(r0, r1, o) {
  o = o || {};
  const m = new THREE.MeshBasicMaterial({
    color: o.color === undefined ? 0xffffff : o.color,
    transparent: true,
    opacity: o.opacity === undefined ? 0.6 : o.opacity,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  m.userData.noPoly = true;
  const u = { uSr: { value: new THREE.Vector4(r0, r1, o.torn === undefined ? 0.5 : o.torn, o.lace || 0) }, uWvT: SU.uWv, uTr: SU.uT };
  m.userData.soft = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vSo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSo=position;');
    sh.fragmentShader =
      'uniform vec4 uSr; uniform sampler2D uWvT; uniform float uTr; varying vec3 vSo;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  { vec2 q=abs(vSo.y)>abs(vSo.z)?vSo.xy:vSo.xz; float r=length(q)/uSr.y; vec2 w=q/uSr.y;
    float g=0.6*texture2D(uWvT,w*0.34+uTr*vec2(0.006,0.010)).b+0.4*texture2D(uWvT,w.yx*0.90-uTr*0.012+0.3).b;
    r+=(g-0.5)*0.34*uSr.z; float a=uSr.x/uSr.y, c=0.5*(a+1.0), h=0.5*(1.0-a);
    float k=uSr.x>0.0?smoothstep(1.0,0.10,abs(r-c)/h):smoothstep(1.0,0.25,r);
    float e=fwidth(g)+0.02, th=0.86-0.52*k; k=mix(k,smoothstep(th-e,th+e,g)*smoothstep(0.0,0.2,k),uSr.w);
    diffuseColor.a*=k; if(diffuseColor.a<0.004) discard; }`
      );
  };
  m.customProgramCacheKey = () => 'soft';
  return m;
}
function softRing(r0, r1, o) {
  // (a little wider than the ring itself: the torn edge needs room; and no more hole than there has to be, so few pixels are touched)
  const g = r0 > r1 * 0.35 ? new THREE.RingGeometry(Math.max(0, r0 - r1 * 0.14), r1 * 1.14, 28) : new THREE.CircleGeometry(r1 * 1.14, 24);
  return new THREE.Mesh(g.rotateX(-Math.PI / 2), softMat(r0, r1, o));
}
