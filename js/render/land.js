// =====================================================================
//  THE LAND: everything that stands on an island (ground, cliffs, houses, trees) in two shaders, and nothing more.
//    LAND.near(rock)   close by. The fine work (blocks in a wall, cracks in the rock, wind over the grass, light off the water)
//                      is one part, skipped from 300 m on
//    LAND.far()        the islands on the horizon (islands/far-islands.js): colour, light, surf, haze
//  Every facet is flat, so nearly everything is the same all over it: which way it faces, how the sun falls on it, its own shade.
//  That is worked out per corner. Only what is thinner than a triangle (cracks, blocks, the edge of a shadow or of the surf)
//  or moves over it is worked out per pixel. So:
//    - each triangle needs its own three corners with the triangle's own normal (islandShade takes shared corners apart)
//    - a new look for a sea is a number or a colour here (POLYU, render/lowpoly.js), never another shader
//  three.js does not light this material: the sun and the soft light are handed over just before each picture (landLight).
//  What it costs: node tests/shaders.js. Rules: docs/GRAPHICS-RULES.md, 3b and 4.
// =====================================================================
const LAND = {
  u: {
    uSunC: { value: new THREE.Color() },
    uSunP: { value: new THREE.Vector3(0, 1, 0) },
    uAmbC: { value: new THREE.Color() },
    uLmp: { value: new THREE.Vector4(0, 0, 0, 0) }, // a lamp or a fire standing on the land: where it is, how far it reaches
    uLmC: { value: new THREE.Color() }
  },
  lamps: [] // (every PointLight that may stand near land puts itself in here)
};
// what is the same all over a facet: its own colour (lit is kept apart, for what is painted over it), and all the light on it
const LAND_VERT = far => `
#include <common>
#include <fog_pars_vertex>
attribute vec3 color;
uniform vec3 uSunC, uSunP, uAmbC, uLmC, uSuD; uniform vec4 uLmp; uniform float uGo, uDa, uCsV, uCsT; uniform vec2 uCsD;
varying vec3 vAlb, vPolyW;
${far ? '' : 'attribute vec4 aSh; uniform vec4 uShW, uFl; varying vec3 vLit, vN; varying vec2 vShI;'}
// five clean steps of light (POLY.gm in lowpoly.js: 62 108 150 196 240 255)
float steps(float d){ float q=(d*0.5+0.5)*6.0; return (62.0+46.0*step(1.0,q)+42.0*step(2.0,q)+46.0*step(3.0,q)+44.0*step(4.0,q)+15.0*step(5.0,q))/255.0; }
void main() {
  vec3 transformed=position, n0=normal;
  #ifdef USE_INSTANCING
  mat4 mI=modelMatrix*instanceMatrix; n0=mat3(instanceMatrix)*n0; vPolyW=mat3(modelMatrix)*(instanceMatrix*vec4(position,1.0)).xyz;
  #else
  mat4 mI=modelMatrix; vPolyW=mat3(modelMatrix)*position;
  #endif
  vec3 W=(mI*vec4(position,1.0)).xyz, n=normalize(mat3(modelMatrix)*n0); float eye=dot(n,cameraPosition-W); if(eye<0.0) n=-n;
  #include <project_vertex>
  #include <fog_vertex>
  float ph=fract(sin(dot(floor(n*5.0+0.5),vec3(12.9898,78.233,37.719)))*43758.5453);
  vAlb=color*(1.0-${POLY.jitter.toFixed(3)}*0.5+${POLY.jitter.toFixed(3)}*ph);
  #ifdef USE_INSTANCING_COLOR
  vAlb*=instanceColor;
  #endif
  vec3 L=uAmbC+uSunC*steps(dot(n,uSunP));
  if(uLmp.w>0.0){ vec3 q=uLmp.xyz-W; float d=length(q), f=clamp(1.0-pow(d/uLmp.w,4.0),0.0,1.0); if(d<uLmp.w) L+=uLmC*steps(dot(n,q/d))*f*f/max(d*d,0.01); }
  L*=RECIPROCAL_PI;
  // the shadows of the clouds, and the warm and the cool side of things
  { vec2 cq=(W.xz-uCsD*uCsT*6.0)*0.0068; float cs=sin(cq.x*3.1+sin(cq.y*2.3)*1.7)*sin(cq.y*2.7+sin(cq.x*1.9)*1.5); L*=mix(vec3(1.0),vec3(0.52,0.60,0.80),smoothstep(0.20,0.46,cs)*uCsV); }
  if(uDa>0.01){ float gl=smoothstep(-0.15,0.55,dot(n,uSuD)); L*=mix(vec3(1.0),mix(mix(vec3(0.56,0.68,0.98),vec3(0.54,0.50,0.94),uGo),mix(vec3(1.40,1.19,0.88),vec3(1.66,1.10,0.60),uGo),gl),uDa); }
  ${far ? `vAlb*=L; ${POLY_KNEE.replace(/outgoingLight/g, 'vAlb')}` : `vLit=L; vN=n; vShI=vec2(aSh.w>0.995?0.0:min(1.0,dot(aSh,uShW)*1.03), uFl.w>0.0&&distance(modelMatrix[3].xz,uFl.xy)<3.0?1.0:0.0);
  // a back that nobody can see (islands/seen.js) goes no further than this: all three corners to one place off the screen
  if(eye<-0.03&&aSh.w<0.995&&mod(floor(aSh.w*255.0+0.5),2.0)>0.5) gl_Position=vec4(2.0,2.0,2.0,1.0);`}
}`;
const LAND_FRAG = (far, rock) => `
#include <common>
#include <fog_pars_fragment>
uniform vec4 uSi; uniform float uPt, uMrk; varying vec3 vAlb, vPolyW;
${far ? '' : 'uniform vec4 uPw, uFl; uniform vec2 uFq; uniform float uFine, uLow, uShK; uniform sampler2D uFr; varying vec3 vLit, vN; varying vec2 vShI;'}
void main() {
  float fd=vFogDepth;
  ${far ? 'vec3 outgoingLight=vAlb; /* uFarLand */' : `vec4 diffuseColor=vec4(vAlb,1.0); vec3 pfn=vN;${rock ? POLY_ROCK : POLY_CUT}
  vec3 outgoingLight=diffuseColor.rgb*vLit; float fine=uFine>0.5?smoothstep(300.0,180.0,fd):0.0;
  if(vShI.x>0.12) outgoingLight*=mix(vec3(1.0),vec3(0.44,0.50,0.74),smoothstep(0.12,0.72,vShI.x)*uShK);${POLY_KNEE}
  ${POLY_ALIVE}`}
  ${POLY_SURF}
  ${far ? '' : 'if(vShI.y>0.5){ float fq=distance(vPolyW.xz,uFq)-uFl.z; outgoingLight+=vec3(1.0,0.80,0.42)*(exp(-fq*fq*0.012)*0.85+0.22*exp(-max(-fq,0.0)*0.03)*step(fq,0.0))*uFl.w; }'}
  gl_FragColor=vec4(outgoingLight,1.0);
  #include <colorspace_fragment>
  ${POLY_FOG}
}`;
function landMake(far, rock) {
  const m = new THREE.ShaderMaterial({
    name: far ? 'land far' : rock ? 'land rock' : 'land',
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), POLYU, LAND.u, { uCsD: SU.uTd, uCsT: SU.uT }),
    vertexShader: LAND_VERT(far),
    fragmentShader: LAND_FRAG(far, rock),
    side: THREE.DoubleSide,
    fog: true
  });
  m.userData = { cut: true, rock: !!rock, far: !!far };
  return m;
}
// (cut: this is land. shade.js, merge-static.js and the far bake know it by that)
LAND.near = rock => (rock ? LAND.r || (LAND.r = landMake(false, true)) : LAND.n || (LAND.n = landMake(false, false)));
LAND.far = () => LAND.f || (LAND.f = landMake(true, false));
// the light of this very picture (moods, golden hour, storms and scenes have all had their say by then)
function landLight() {
  const U = LAND.u;
  if (!POLYU.uFr.value) POLYU.uFr.value = FOAM_TEX;
  U.uSunC.value.copy(sunL.color).multiplyScalar(sunL.visible ? sunL.intensity : 0);
  U.uSunP.value.copy(sunL.position).normalize();
  U.uAmbC.value.copy(ambL.color).multiplyScalar(ambL.visible ? ambL.intensity : 0);
  U.uLmp.value.w = 0;
  for (let i = LAND.lamps.length - 1; i >= 0; i--) {
    const l = LAND.lamps[i];
    let p = l,
      on = true;
    while (p.parent) {
      on = on && p.visible;
      p = p.parent;
    }
    if (p !== scene) {
      LAND.lamps.splice(i, 1);
      continue;
    }
    if (!on || l.intensity <= 0) continue;
    l.updateWorldMatrix(true, false);
    const e = l.matrixWorld.elements;
    U.uLmp.value.set(e[12], e[13], e[14], l.distance);
    U.uLmC.value.copy(l.color).multiplyScalar(l.intensity);
  }
}
{
  const _r = renderer.render;
  renderer.render = function (s) {
    if (s === scene) landLight();
    return _r.apply(this, arguments);
  };
}
