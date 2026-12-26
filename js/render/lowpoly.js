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
// what the tide leaves (uLow: 1 at low water, 0 at high): a dark wet foot that stands high when the sea has gone down, green with weed
// at the bottom, with a pale line of salt and shells along the top. At high water only a hand's breadth of it shows
const POLY_WET = `float hw=0.95+1.75*uLow, wt=1.0-smoothstep(hw-0.16,hw+0.10,wl); float wn=sin(vPolyW.x*1.7+sin(vPolyW.z*1.3)*1.4)*sin(vPolyW.z*1.9-vPolyW.x*0.6);
        diffuseColor.rgb*=mix(vec3(1.0),vec3(0.40,0.45,0.49),wt); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.055,0.082,0.022),(1.0-smoothstep(hw*0.46,hw*0.66,wl+0.30*wn))*0.80*uLow); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.66,0.64,0.56),smoothstep(hw-0.10,hw+0.02,wl)*(1.0-smoothstep(hw+0.10,hw+0.24,wl))*0.35*uLow*step(-0.25,wn));`;
// a facet in full sun used to run into white: all of them the same cream. The bright end is bent, so the lighter one stays the lighter one
const POLY_KNEE = `
  { float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(mx>0.62) outgoingLight*=(0.62+(mx-0.62)/(1.0+1.45*(mx-0.62)))/mx; }`;
const POLY_CUT = `
    if(vViewPosition.z<260.0){ vec3 pa=abs(pfn); bool cv=pa.y<0.5; float ch, cfar=clamp((260.0-vViewPosition.z)*0.0067,0.0,1.0);
      vec2 cc; if(cv){ float row=floor(vPolyW.y*1.087); cc=vec2(floor((vPolyW.x*pfn.z-vPolyW.z*pfn.x)*0.645+0.5*fract(row*0.5)*2.0),row); } else cc=floor(mat2(0.25,0.19,-0.19,0.25)*vPolyW.xz)+40.0;
      if(cv){ float sb=fract(floor(vPolyW.y*0.46+vPolyW.x*0.006-vPolyW.z*0.004)*0.618); diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(1.09,1.01,0.90),vec3(0.89,0.97,1.07),sb),cfar); }
      ch=fract(sin(dot(cc,vec2(12.9898,78.233)))*43758.5453); diffuseColor.rgb*=1.0+(cv?0.115:0.07)*(ch-0.5)*cfar;
      if(cv&&vPolyW.y<3.4){ float wl=vPolyW.y+0.5*ch; ${POLY_WET} } else if(vPolyW.y<1.5) diffuseColor.rgb*=mix(vec3(0.78,0.80,0.80),vec3(1.0),smoothstep(0.55,0.75,vPolyW.y-0.75*uLow+0.12*ch)); }`;
// cliffs, stacks and crags: beds of warmer and cooler stone, cracks that split it into blocks of every size with a hardly paler edge
// (from the foam's cell picture: a crack is a crack), moss where a face looks up, a dark wet foot
const POLY_ROCK = `
    { float cfar=clamp((300.0-vViewPosition.z)*0.006,0.0,1.0); float up=smoothstep(0.35,0.75,pfn.y); vec2 wc=pfn.y>0.6?vPolyW.xz*0.7:vec2(vPolyW.x*pfn.z-vPolyW.z*pfn.x,vPolyW.y*1.25);
      float sb=fract(floor(vPolyW.y*0.40+vPolyW.x*0.012-vPolyW.z*0.009)*0.618); diffuseColor.rgb*=mix(vec3(1.10,1.02,0.90),vec3(0.88,0.95,1.05),sb);
      if(uFine>0.5&&cfar>0.0){ vec3 F=texture2D(uFr,wc*0.052).rgb, F2=vViewPosition.z<130.0?texture2D(uFr,wc*0.17+0.3).rgb:vec3(0.5,0.3,0.5); float ck=(1.0-smoothstep(0.01,0.06,F.r))*smoothstep(0.30,0.55,F2.b+0.25*F.g), c2=(1.0-smoothstep(0.02,0.09,F2.r))*step(0.52,F.b), eg=smoothstep(0.05,0.10,F.r)*(1.0-smoothstep(0.12,0.24,F.r));
        diffuseColor.rgb*=1.0+cfar*(0.20*(F.b-0.5)-0.24*ck*(1.0-up)-0.12*c2*(1.0-up)+0.03*eg); }
      if(vPolyW.y<3.6){ float wl=vPolyW.y+0.35*sin(vPolyW.x*0.7+vPolyW.z*0.6); ${POLY_WET} } }`;
// the foot of an island: a line of surf that breathes, with gaps in it, thicker the further off (so it never falls between two pixels).
// And the wave of light
const POLY_SURF = `
  // the wind goes over the grass in long pale waves, and by day the light off the water plays on the foot of the rocks
  if(uFine>0.5&&vViewPosition.z<300.0){ float nf=smoothstep(300.0,180.0,vViewPosition.z);
    if(polyN.y>0.55){ float gr=smoothstep(0.02,0.09,outgoingLight.g-max(outgoingLight.r,outgoingLight.b)); if(gr>0.0){ float wa=dot(vPolyW.xz,uPw.xy), wb=dot(vPolyW.xz,vec2(-uPw.y,uPw.x)); float gw=sin(wa*0.30-uPt*1.7+1.9*sin(wb*0.17+uPt*0.2)); outgoingLight*=1.0+vec3(0.20,0.17,0.06)*smoothstep(0.35,0.95,gw)*gr*nf*uPw.z; } }
    else if(vPolyW.y<9.0&&uPw.w>0.01){ float wu=vPolyW.x*polyN.z-vPolyW.z*polyN.x, yy=vPolyW.y; float wl=sin(wu*0.62+uPt*0.9+1.4*sin(yy*0.9-uPt*0.7))*sin(wu*0.37-uPt*0.6+yy*0.8); outgoingLight*=1.0+vec3(0.30,0.36,0.30)*smoothstep(0.25,0.8,wl)*(1.0-yy/9.0)*nf*uPw.w; } }
  if(vPolyW.y<6.0){ float fd=vViewPosition.z, sa=sin(vPolyW.x*0.31+vPolyW.z*0.23)+sin(vPolyW.z*0.47-vPolyW.x*0.19+uPt*0.5); float top=(0.30+0.0052*min(fd,700.0))*(0.62+0.26*sa+0.22*sin(uPt*0.9+vPolyW.x*0.08+vPolyW.z*0.11));
    outgoingLight=mix(outgoingLight,vec3(0.97,0.98,0.96)*clamp(0.30+0.85*dot(outgoingLight,vec3(0.4)),0.0,1.0)*1.12,(1.0-smoothstep(top*0.72,top,vPolyW.y))*smoothstep(-0.9,-0.2,sa+0.9)*smoothstep(-1.0,-0.5,vPolyW.y)); }
    if(vIsF>0.5){ float fq=distance(vPolyW.xz,uFq)-uFl.z; outgoingLight+=vec3(1.0,0.80,0.42)*(exp(-fq*fq*0.012)*0.85+0.22*exp(-max(-fq,0.0)*0.03)*step(fq,0.0))*uFl.w; }`;
// light on everything solid (render/wonders.js sets these):
//   uGo   the golden hour: warm on the side of the sun, violet on the other        uSi   the colour of far-off land, and how much of it
//   uFl   the wave of light over an island you land on for the first time: x, z of the island, how far it has got; uFq where it starts
const POLYU = {
  uShW: { value: new THREE.Vector4() }, // the sun's shadows on an island (islands/shade.js): how much each of the four times of day counts
  uShK: { value: 0 },
  uFr: { value: null },
  uFine: { value: 1 }, // (as in the sea: 0 leaves out the cracks in the rock, the wind over the grass, the light on the cliffs)
  uGo: { value: 0 },
  uCsV: { value: 0 }, // the shadows of the clouds, going over the land
  uDa: { value: 0 }, // how much the two sides of things differ at all: the golden hour, and by day a warm side and a cool blue one
  uSuD: { value: new THREE.Vector3(0, 1, 0) },
  uSi: { value: new THREE.Vector4(0.6, 0.7, 0.8, 0) },
  uFl: { value: new THREE.Vector4(0, 0, 0, 0) },
  uFq: { value: new THREE.Vector2() },
  uLow: { value: 0 }, // how far the sea has gone down (the tide)
  uMrk: { value: 0 }, // the Murk: fog lies on the water, so the foot of everything is gone and the top stands clear (render/murk-light.js)
  uPt: { value: 0 },
  uPw: { value: new THREE.Vector4(0, 1, 0.5, 0) } // which way the wind goes, how hard; how much light the water throws back
};
function polyPatch(sh, cut, rock) {
  if (!POLYU.uFr.value) POLYU.uFr.value = FOAM_TEX;
  Object.assign(sh.uniforms, POLYU, { uCsD: SU.uTd, uCsT: SU.uT });
  sh.vertexShader = sh.vertexShader
    .replace('void main() {', 'varying vec3 vPolyW; varying float vCsh; uniform vec2 uCsD; uniform float uCsT; ' + (cut ? ' varying float vIsF; uniform vec4 uFl; attribute vec4 aSh; varying float vShd; uniform vec4 uShW;' : '') + '\nvoid main() {' + (cut ? ' vShd=aSh.w>0.995?0.0:min(1.0,dot(aSh,uShW)*1.03); vIsF=uFl.w>0.0&&distance(modelMatrix[3].xz,uFl.xy)<3.0?1.0:0.0;' : ''))
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  #ifdef USE_INSTANCING\n  vPolyW=mat3(modelMatrix)*(instanceMatrix*vec4(transformed,1.0)).xyz;\n  #else\n  vPolyW=mat3(modelMatrix)*transformed;\n  #endif\n  { vec2 cq=((modelMatrix*vec4(transformed,1.0)).xz-uCsD*uCsT*6.0)*0.0068; vCsh=sin(cq.x*3.1+sin(cq.y*2.3)*1.7)*sin(cq.y*2.7+sin(cq.x*1.9)*1.5); }'
    );
  sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', 'varying float vCsh; uniform float uCsV; varying vec3 vPolyW; vec3 polyN=vec3(0.0,1.0,0.0); uniform float uGo; uniform float uDa; uniform vec3 uSuD; uniform vec4 uSi; uniform float uPt; uniform vec4 uPw; uniform float uFine; uniform float uLow; uniform float uMrk;' + (cut ? ' varying float vIsF; uniform vec4 uFl; uniform vec2 uFq; varying float vShd; uniform float uShK; uniform sampler2D uFr;' : '') + '\nvoid main() {')
    .replace('#include <opaque_fragment>', `
  ${cut ? 'outgoingLight*=mix(vec3(1.0),vec3(0.44,0.50,0.74),smoothstep(0.12,0.72,vShd)*uShK);' : ''}
  outgoingLight*=mix(vec3(1.0),vec3(0.52,0.60,0.80),smoothstep(0.20,0.46,vCsh)*uCsV);
  if(uDa>0.01){ vec3 gn=polyN; if(!gl_FrontFacing&&gn.y<-0.2) gn=-gn; float gl=smoothstep(-0.15,0.55,dot(gn,uSuD)); outgoingLight*=mix(vec3(1.0),mix(mix(vec3(0.56,0.68,0.98),vec3(0.54,0.50,0.94),uGo),mix(vec3(1.40,1.19,0.88),vec3(1.66,1.10,0.60),uGo),gl),uDa); }${cut ? POLY_KNEE + POLY_SURF : ''}
#include <opaque_fragment>`)
    // far land does not melt into nothing: it goes to a pale blue outline, paler the further off
    .replace('#include <fog_fragment>', `#ifdef USE_FOG
  { float ff=smoothstep(fogNear,fogFar,vFogDepth); if(uMrk>0.01) ff=max(ff,uMrk*exp(-max(vPolyW.y,0.0)*0.15)*smoothstep(45.0,230.0,vFogDepth)); vec3 fc=mix(fogColor,uSi.rgb,uSi.w*smoothstep(fogFar*0.45,fogFar*0.95,vFogDepth)*(1.0-0.72*smoothstep(fogFar,fogFar*3.0,vFogDepth))); gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff); }
#endif`)
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
  { vec3 pfn=normalize(cross(dFdx(vPolyW),dFdy(vPolyW))); polyN=pfn; float ph=fract(sin(dot(floor(pfn*5.0+0.5),vec3(12.9898,78.233,37.719)))*43758.5453); diffuseColor.rgb*=1.0-${POLY.jitter.toFixed(3)}*0.5+${POLY.jitter.toFixed(3)}*ph;${rock ? POLY_ROCK : cut ? POLY_CUT : ''} }`
    );
}
// a beam of light seen along its length is a round disc with an edge: the closer you look down it, the less of it there is
function beamSoft(m, axis) {
  m.userData.soft = 1;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
  { vec3 ax=normalize(mat3(modelMatrix)*vec3(${axis === 'x' ? '1.0,0.0,0.0' : '0.0,1.0,0.0'})), vv=normalize(cameraPosition-(modelMatrix*vec4(position,1.0)).xyz); vColor*=vColor*smoothstep(0.30,0.85,length(cross(ax,vv))); }`);
  };
  m.customProgramCacheKey = () => 'beam' + axis;
  m.needsUpdate = true;
  return m;
}
// the light round the lit windows of an island: one soft dot per window, all of them drawn in one go. p: the corners of its panes
const WINGLOW = new THREE.PointsMaterial({ color: 0xff9c48, fog: false, size: 4.2, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
WINGLOW.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <logdepthbuf_vertex>', '#include <logdepthbuf_vertex>\n  gl_PointSize=clamp(gl_PointSize,8.0,64.0);');
};
function winGlow(p) {
  const seen = new Set(),
    out = [];
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2],
      vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2],
      nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx,
      n = Math.hypot(nx, ny, nz);
    if (n < 0.12 || Math.abs(ny) > n * 0.6) continue; // (the thin sides of a pane)
    const x = (p[i] + p[i + 3] + p[i + 6]) / 3 + (nx / n) * 0.35,
      y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3,
      z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3 + (nz / n) * 0.35,
      k = Math.round(x / 1.3) + ',' + Math.round(y / 1.3) + ',' + Math.round(z / 1.3);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x, y, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  if (!WINGLOW.map) WINGLOW.map = GD_GLOW;
  const m = new THREE.Points(g, WINGLOW);
  m.userData.noPoly = true;
  m.renderOrder = 5;
  return m;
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
    rock = !!(m.userData && m.userData.rock),
    key = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    polyPatch(sh, cut, rock);
  };
  m.customProgramCacheKey = function () {
    return (key ? key.call(this) : '') + '|poly' + (rock ? 'rock' : cut ? 'cut' : '');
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
