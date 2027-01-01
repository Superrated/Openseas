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
//  What was made in Blender (isle-parts.js) gets the light of the things at sea instead, so that a rock on the beach and a rock in the bay are the same rock:
//  no steps in the light, no tint for each facet, no blocks painted over it, and its planed edges show. It is known by a normal that is two long.
//  Ground that is soft (turf, sand, snow, ash) is the one thing that is not flat: its corners share their normal and their colour, near and far (groundSoft, islands/geo-kit.js).
//  three.js does not light this material: the sun and the soft light are handed over just before each picture (landLight).
//  What it costs: node tests/shaders.js. Rules: docs/GRAPHICS-RULES.md, 3b and 4.
// =====================================================================
const LAND = {
  u: {
    // (two lights that turn and search: NIGHT_GLSL in render/sea.js)
    uBmA: { value: new THREE.Vector4(0, 0, 60, 0) },
    uBmD: { value: new THREE.Vector4(1, 0, 1, 1) },
    uBmT: { value: null },
    uLaA: { value: new THREE.Vector4(0, 0, 0, 0) },
    uLaD: { value: new THREE.Vector3(1, 0, 0.3) },
    uLaR: { value: new THREE.Vector3(1, 1, 1) },
    uSunC: { value: new THREE.Color() },
    uSunP: { value: new THREE.Vector3(0, 1, 0) },
    uAmbC: { value: new THREE.Color() },
    uLmp: { value: new THREE.Vector4(0, 0, 0, 0) }, // a lamp or a fire standing on the land: where it is, how far it reaches
    uLmC: { value: new THREE.Color() },
    uZm: GLASS.u, // through the spyglass everything counts as so much nearer (islands/lab-streaming.js: GLASS)
    uMood: { value: new THREE.Vector4(1, 1, 1, 0) }, // how much colour the weather and the hour leave: what grey becomes (rgb), how much of it
    // (the numbers of her own light, for what was made in Blender)
    uCaS: { value: new THREE.Vector3(0, 1, 0) },
    uCaK: { value: new THREE.Vector3(1, 1, 1) } // the sun's strength, how hard it is, how much daylight is left
  },
  lamps: [] // (every PointLight that may stand near land puts itself in here)
};
// what is the same all over a facet: its own colour (lit is kept apart, for what is painted over it), and all the light on it
const LAND_VERT = (far, big) => `
#include <common>
#include <fog_pars_vertex>
${NIGHT_GLSL(false)}attribute vec3 color;
uniform vec4 uMood; uniform vec3 uSunC, uSunP, uAmbC, uLmC, uSuD, uCaS, uCaK; uniform vec4 uLmp; uniform float uGo, uDa, uCsV, uCsT; uniform vec2 uCsD;
varying vec3 vAlb, vPolyW; varying float vTi; uniform vec4 uTi; ${POLY_TI}
${far ? (big ? 'attribute vec4 aE; varying vec3 vE;' : '') : 'attribute vec4 aSh, aE; uniform vec4 uShW, uFl; varying vec3 vLit, vN, vE; varying vec2 vShI;'}
// five clean steps of light (POLY.gm in lowpoly.js: 62 108 150 196 240 255)
float steps(float d){ float q=(d*0.5+0.5)*6.0; return (62.0+46.0*step(1.0,q)+42.0*step(2.0,q)+46.0*step(3.0,q)+44.0*step(4.0,q)+15.0*step(5.0,q))/255.0; }
// the same light on soft ground (turf, sand, snow, ash): the five steps run into each other
float slope(float d){ float q=(d*0.5+0.5)*6.0-0.5; return (62.0+46.0*clamp(q,0.0,1.0)+42.0*clamp(q-1.0,0.0,1.0)+46.0*clamp(q-2.0,0.0,1.0)+44.0*clamp(q-3.0,0.0,1.0)+15.0*clamp(q-4.0,0.0,1.0))/255.0; }
// the light on the things at sea (CAPT.head in boat/captain.js, BLIGHT in boat/boat-build.js), worked out per corner. Change it there, change it here
vec3 capShade(vec3 N){ float sky=0.5+0.5*N.y, back=max(dot(N,normalize(vec3(-uCaS.x,0.25,-uCaS.z))),0.0);
  return (mix(vec3(0.13,0.14,0.20),vec3(0.31,0.34,0.45),sky)+vec3(0.21,0.18,0.13)*back)*mix(1.5,1.0,uCaK.y)*mix(1.45,1.0,uCaK.x); }
vec3 capTone(vec3 a,float lit){ float g=dot(a,vec3(0.3,0.59,0.11)); return mix(a*mix(vec3(1.0),a/max(g,0.05),0.22),a,smoothstep(0.0,0.5,lit)); }
void main() {
  vec3 transformed=position, n0=normal; float nn=dot(normal,normal); bool made=${far ? 'nn<0.3' : 'nn>2.2'}, soft=${far ? 'nn>0.3&&nn<0.75' : 'nn<0.5'}; // (geoMade and groundSoft, islands/geo-kit.js: how long a normal is says what it stands on)
  #ifdef USE_INSTANCING
  mat4 mI=modelMatrix*instanceMatrix; n0=mat3(instanceMatrix)*n0; vPolyW=mat3(modelMatrix)*(instanceMatrix*vec4(position,1.0)).xyz;
  #else
  mat4 mI=modelMatrix; vPolyW=mat3(modelMatrix)*position; { float h0=modelMatrix[3].y-max(tiAt(modelMatrix[3].xz),0.0); if(h0>3.0) vPolyW.y+=h0; } // (what turns high up, a mill's sails, is not in the surf)
  #endif
  vec3 W=(mI*vec4(position,1.0)).xyz; vTi=tiAt(W.xz); vec3 n=normalize(mat3(modelMatrix)*n0); float eye=dot(n,cameraPosition-W); if(soft?n.y<0.0:eye<0.0) n=-n;
  #include <project_vertex>
  #include <fog_vertex>
  float ph=fract(sin(dot(floor(n*5.0+0.5),vec3(12.9898,78.233,37.719)))*43758.5453);
  vAlb=color*(made?${big ? '1.6' : '1.0'}:soft?1.0:1.0-${POLY.jitter.toFixed(3)}*0.5+${POLY.jitter.toFixed(3)}*ph);
  #ifdef USE_INSTANCING_COLOR
  vAlb*=instanceColor;
  #endif
  vAlb=mix(vAlb,dot(vAlb,vec3(0.3,0.59,0.11))*uMood.rgb,uMood.w); // (at dusk, at night and under a grey sky there is less colour to see)
  vec3 L=uAmbC+uSunC*(soft?slope(dot(n,uSunP)):steps(dot(n,uSunP)));
  if(made){ float lit=smoothstep(-0.05,0.72,dot(n,uCaS))*uCaK.x; vAlb=capTone(vAlb,lit); L=(capShade(n)+vec3(1.18,1.04,0.82)*1.08*lit)*uSunC*uCaK.z*(PI/2.2); }
  if(uLmp.w>0.0){ vec3 q=uLmp.xyz-W; float d=length(q), f=clamp(1.0-pow(d/uLmp.w,4.0),0.0,1.0); if(d<uLmp.w) L+=uLmC*steps(dot(n,q/d))*f*f/max(d*d,0.01); }
  // (the two lights that turn, for the whole of a facet at once)
  if(uBmA.w+uLaA.w>0.0){ vec2 nk=nightLit(W); if(nk.x+nk.y>0.002) L+=${NIGHT_C[0]}*1.5*nk.x*max(dot(n,normalize(vec3(uBmA.x,uBmA.z,uBmA.y)-W)),0.0)+${NIGHT_C[1]}*2.6*nk.y*(0.12+0.88*max(dot(n,normalize(uLaA.xyz-W)),0.0)); }
  L*=RECIPROCAL_PI;
  // the shadows of the clouds, and the warm and the cool side of things
  { vec2 cq=(W.xz-uCsD*uCsT*6.0)*0.0068; float cs=sin(cq.x*3.1+sin(cq.y*2.3)*1.7)*sin(cq.y*2.7+sin(cq.x*1.9)*1.5); L*=mix(vec3(1.0),vec3(0.52,0.60,0.80),smoothstep(0.20,0.46,cs)*uCsV); }
  if(uDa>0.01&&!made){ float gl=smoothstep(-0.15,0.55,dot(n,uSuD)); L*=mix(vec3(1.0),mix(mix(vec3(0.56,0.68,0.98),vec3(0.54,0.50,0.94),uGo),mix(vec3(1.40,1.19,0.88),vec3(1.66,1.10,0.60),uGo),gl),uDa); }
  ${far && !big ? '' : 'vE=aE.xyz;'}
  ${far ? `vAlb*=L; ${big ? 'if(!made) ' : ''}${POLY_KNEE.replace(/outgoingLight/g, 'vAlb')}` : `vLit=L; vN=n; vShI=vec2(aSh.w>0.995?0.0:min(1.0,dot(aSh,uShW)*1.03), uFl.w>0.0&&distance(modelMatrix[3].xz,uFl.xy)<3.0?1.0:0.0); if(made) vShI.y+=2.0;
  // a back that nobody can see (islands/seen.js) goes no further than this: all three corners to one place off the screen
  if(!soft&&eye<-0.03&&aSh.w<0.995&&mod(floor(aSh.w*255.0+0.5),2.0)>0.5) gl_Position=vec4(2.0,2.0,2.0,1.0);`}
}`;
// THE LINE ALONG AN EDGE, one rule for every rock on every island: thin and soft, by distance alone, gone from 140 to 240 m from the camera, before it is thinner than a dot on the
// screen. aE says where it runs (edgesOf, islands/geo-kit.js). It is worked out from the model itself, so a new rock has it without anybody doing anything:
//   what has no planed edges of its own gets them all; what was planed in Blender (stone, cliffs) gets the few that were left sharp (isleGeo, islands/isle-parts.js)
//   the model of a large island that one sees from 90 m on gets its own when it comes near (farEdges, islands/far-islands.js). An ordinary island has changed to its near model before
//   a line could be seen (240 m: labTick), so its far one needs none
const LAND_EDGE = `if(vE.x+vE.y+vE.z>0.5&&fd<240.0){ float ed=min(vE.x,min(vE.y,vE.z)), px=max(fwidth(ed),0.02); float ln=(1.0-smoothstep(1.0-0.6*px,1.0+0.6*px,ed))*clamp(2.0/px,0.0,1.0)*smoothstep(240.0,140.0,fd); outgoingLight+=(outgoingLight*0.26+vec3(0.013,0.0125,0.0145)*min(1.0,12.0*dot(outgoingLight,vec3(0.3,0.59,0.11))))*ln; }`; // (the last part: dark rock by day shows its edges too, but at night they do not glow)
const LAND_FRAG = (far, rock, big, fade) => `
#include <common>
#include <fog_pars_fragment>
uniform vec4 uSi; uniform float uPt, uMrk, uZm; varying vec3 vAlb, vPolyW; varying float vTi;
${far ? (big ? 'varying vec3 vE;' : '') : 'uniform vec4 uPw, uFl; uniform vec2 uFq; uniform float uFine, uLow, uShK; uniform sampler2D uFr; varying vec3 vLit, vN, vE; varying vec2 vShI;'}
${fade ? 'uniform float uDis;' : ''}
void main() {
  ${fade ? 'float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); if(uDis>=0.0?dn>=uDis:dn<-uDis) discard;' : ''}
  float fd=vFogDepth*uZm;
  ${far ? `vec3 outgoingLight=vAlb; /* uFarLand */
  // (what the sea has left bare, from afar: dark, with a green belt under it)
  if(vTi>0.02&&vPolyW.y<1.3){ float hb=vPolyW.y+0.25*sin(vPolyW.x*0.31+vPolyW.z*0.23), wk=min(1.0,vTi*1.4); outgoingLight*=mix(vec3(1.0),vec3(0.46,0.50,0.52),(1.0-smoothstep(0.35,0.85,hb))*wk); outgoingLight=mix(outgoingLight,outgoingLight*vec3(0.62,0.95,0.42),(1.0-smoothstep(-0.55,-0.25,hb))*wk); }
  ${big ? LAND_EDGE : ''}` : `vec4 diffuseColor=vec4(vAlb,1.0); vec3 pfn=vN; bool made=vShI.y>1.5;
  if(made){ if(vPolyW.y+max(vTi,0.0)<3.4&&vN.y<0.93){ float wl=vPolyW.y; ${POLY_WET} } } else {${rock ? POLY_ROCK : POLY_CUT} }
  vec3 outgoingLight=diffuseColor.rgb*vLit;
  // the edges catch the light, as at sea (islands/geo-kit.js, edgesOf): a thin strip, soft, and gone before it is thinner than a dot on the screen
  ${LAND_EDGE} float fine=uFine>0.5?smoothstep(300.0,180.0,fd):0.0;
  if(vShI.x>0.12) outgoingLight*=mix(vec3(1.0),vec3(0.44,0.50,0.74),smoothstep(0.12,0.72,vShI.x)*uShK);
  if(!made) ${POLY_KNEE}
  ${POLY_ALIVE}`}
  ${POLY_SURF}
  ${far ? '' : 'if(fract(vShI.y*0.5)>0.25){ float fq=distance(vPolyW.xz,uFq)-uFl.z; outgoingLight+=vec3(1.0,0.80,0.42)*(exp(-fq*fq*0.012)*0.85+0.22*exp(-max(-fq,0.0)*0.03)*step(fq,0.0))*uFl.w; }'}
  gl_FragColor=vec4(outgoingLight,1.0);
  #include <colorspace_fragment>
  ${big ? POLY_FOG.replace('vec3 fc=', 'ff*=1.0-0.42*smoothstep(0.15,0.75,ff); vec3 fc=') : POLY_FOG}
}`;
function landMake(far, rock, big, fade) {
  const m = new THREE.ShaderMaterial({
    name: far ? 'land far' : rock ? 'land rock' : 'land',
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), POLYU, LAND.u, { uCsD: SU.uTd, uCsT: SU.uT }, fade || {}),
    vertexShader: LAND_VERT(far, big),
    fragmentShader: LAND_FRAG(far, rock, big, fade),
    side: THREE.DoubleSide,
    fog: true
  });
  m.userData = { cut: true, rock: !!rock, far: !!far };
  return m;
}
// (cut: this is land. shade.js, merge-static.js and the far bake know it by that)
LAND.near = rock => (rock ? LAND.r || (LAND.r = landMake(false, true)) : LAND.n || (LAND.n = landMake(false, false)));
LAND.far = () => LAND.f || (LAND.f = landMake(true, false));
// a large island (islands/island-levels.js): from afar the haze takes less of it, so that a wood and a cliff can be told apart;
// and while one level of detail takes over from another each of them shows a share of the dots: together always all of them
LAND.big = () => LAND.b || (LAND.b = landMake(true, false, true));
LAND.fade = (kind, on) => {
  const k = kind + on;
  LAND.fd = LAND.fd || {};
  return LAND.fd[k] || (LAND.fd[k] = landMake(kind === 'big', kind === 'rock', kind === 'big', { uDis: on ? LAND.uIn : LAND.uOut }));
};
LAND.uIn = { value: 0 }; // (0 to 1: the share of the newcomer)
LAND.uOut = { value: -1 }; // (minus that share: the other shows the rest. -0 would count as 0, so never quite)
// the light of this very picture (moods, golden hour, storms and scenes have all had their say by then)
// what is left of the colours: night, a grey sky, the evening. One number for the land, the boat and all that floats (boat/captain.js uses it too)
function moodLight() {
  const n = clamp(MC.stars || 0, 0, 1),
    grey = clamp(1 - (MC.sun || 0), 0, 1) * (1 - n),
    gold = Math.max((typeof LOOK === 'undefined' ? 0 : LOOK.gold) * 0.6, 4 * n * (1 - n)) * (1 - grey),
    fl = 1 - Math.min(1, FL || 0),
    a = 0.62 * n, b = 0.5 * grey, c = 0.3 * gold,
    s = a + b + c,
    t = s || 1;
  LAND.u.uMood.value.set((0.62 * a + 0.76 * b + 1.05 * c) / t, (0.72 * a + 0.82 * b + 0.8 * c) / t, (0.95 * a + 0.88 * b + 0.72 * c) / t, Math.min(0.68, s) * fl);
  FLAGL.value.copy(sunL.color).multiplyScalar(0.95).lerp(_flagW, 0.06);
}
const FLAGL = { value: new THREE.Color(1, 1, 1) }, // for cloth without light of its own (the pennant): as bright as the hour
  _flagW = new THREE.Color(1, 1, 1);
function clothLit(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uFlagL = FLAGL;
    sh.fragmentShader = 'uniform vec3 uFlagL;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=min(uFlagL,vec3(1.0));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'cloth-lit';
  return m;
}
function landLight() {
  const U = LAND.u;
  moodLight();
  if (!POLYU.uFr.value) POLYU.uFr.value = FOAM_TEX;
  U.uSunC.value.copy(sunL.color).multiplyScalar(sunL.visible ? sunL.intensity : 0);
  U.uSunP.value.copy(sunL.position).normalize();
  U.uCaS.value.copy(CAPT.u.uSunW.value);
  U.uCaK.value.set(CAPT.u.uSunK.value, CAPT.u.uHard.value, CAPT.u.uDim.value);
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
