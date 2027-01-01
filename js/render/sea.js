// ---------- the sea (Act IV's toon sea: tone bands, carved crest lines, foam) ----------
// ---------- the sea: real rolling waves ----------
// Six wave trains travel down the prevailing wind, from long ocean swell to small chop. Each one moves the water
// in circles (Gerstner waves), which is what makes crests sharp, troughs wide, and the whole surface roll forward
// instead of just bobbing up and down. The sea state (0 = flat calm ... 1.5 = full storm) decides how much of
// each train there is: fair weather is mostly short waves; a storm brings in the towering long swells.
const NW = 6,
  WL = [150, 88, 50, 29, 16, 9],
  WOFF = [0, 0.28, -0.38, 0.75, -0.95, 1.5];
const WV = {
  dx: new Float32Array(NW),
  dz: new Float32Array(NW),
  k: new Float32Array(NW),
  w: new Float32Array(NW),
  a: new Float32Array(NW),
  d: new Float32Array(NW),
  sum: 1,
  big: 0,
  state: 0.4,
  dirKey: null
};
let STYLE = 0,
  CHOP = 0;
const SU = {
  uPoly: { value: 1 },
  uT: { value: 0 },
  uAmp: { value: 1 },
  uCho: { value: new THREE.Vector2(0, 0) },
  uChop: { value: 0 },
  uStorm: { value: 0 },
  uWs: { value: 0.6 },
  uLines: { value: 1 },
  uFogD: { value: 900 },
  uStyle: { value: 0 },
  uCamP: { value: new THREE.Vector3() },
  uP0: { value: new THREE.Color() },
  uP1: { value: new THREE.Color() },
  uP2: { value: new THREE.Color() },
  uP3: { value: new THREE.Color() },
  uP4: { value: new THREE.Color() },
  uFogC: { value: new THREE.Color() },
  uWd: { value: new THREE.Vector2(0, 1) },
  uSun: { value: new THREE.Vector3(0.5, 0.34, -0.8).normalize() },
  uSunA: { value: 1 },
  uWk: { value: [...Array(NW)].map(() => new THREE.Vector4(0, 1, 0.1, 1)) },
  uWa: { value: [...Array(NW)].map(() => new THREE.Vector2(0, 0)) },
  uGu: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 1, 0)) },
  uLee: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 1)) }, // the flat water in the lee of a racing sail: x, z, how strong, how long (play/race-craft.js)
  // the wind over a large island during its race, and what lies under the water round it: a picture lying over it (r: wind, half is as it blows, g: mud, b: how high the bottom lies, -5 to 0.5 m, a: light, 0 under
  // a cliff), where it lies, how strongly each shows (play/walland-race.js), how far the tide has gone down (play/walland-tide.js)
  uWm: { value: null },
  uWn: { value: null }, // (weed, banks, cliffs and foam round a large island: play/walland-coast.js)
  uWnK: { value: 0 },
  uWmB: { value: new THREE.Vector4(0, 0, 1, 1) },
  uWmK: { value: new THREE.Vector3(0, 0, 0) },
  uIsl: { value: [...Array(8)].map(() => new THREE.Vector4(0, 0, 0, 0)) },
  uCu: { value: [...Array(4)].map(() => new THREE.Vector4(0, 0, 0, 0)) },
  uCuD: { value: [...Array(4)].map(() => new THREE.Vector2(0, 1)) },
  uRog: { value: new THREE.Vector4(0, 0, 0, 0) },
  uRogD: { value: new THREE.Vector4(1, 0, 26, 150) },
  uSet: { value: 0.15 },
  uRain: { value: 0 },
  uSunC: { value: new THREE.Color(1, 0.95, 0.85) },
  uWv: { value: WAVE_TEX },
  uL: { value: new THREE.Vector3(0, 1, 0) },
  uGlass: { value: new THREE.Color() },
  uDeep: { value: new THREE.Color() },
  uTd: { value: new THREE.Vector2(0, 1) },
  uSkT: { value: new THREE.Color(0.3, 0.5, 0.8) } // the sky overhead (render/sky.js ties it to the sky's own colour)
};
// two of the trains always run a little off the wind, so a storm (which feeds them) is a confused, crossing sea.
// (The angles never change while you sail: turning a wave train moves the water everywhere at once, which made the sea jump.)
const WCROSS = [0, 0.55, 0, -0.65, 0.3, 0];
function setWaveDirs() {
  const key = D.sail.windDir;
  if (WV.dirKey === key) return;
  WV.dirKey = key;
  const bw = (-D.sail.windDir * Math.PI) / 180;
  SU.uTd.value.set(Math.sin(bw), Math.cos(bw));
  for (let i = 0; i < NW; i++) {
    const an = bw + WOFF[i] + WCROSS[i];
    WV.dx[i] = Math.sin(an);
    WV.dz[i] = Math.cos(an);
    WV.k[i] = TAU / WL[i];
    WV.w[i] = Math.sqrt(9.81 * WV.k[i]) * 0.78;
    SU.uWk.value[i].set(WV.dx[i], WV.dz[i], WV.k[i], WV.w[i]);
  }
}
function setSeaState(st, scale) {
  const sf = smooth(0.95, 1.7, st);
  setWaveDirs();
  WV.state = st;
  WV.sf = sf;
  WV.cho = 0.7 * smooth(1, 0.5, st); // (so much the short waves grow near land: in a fresh wind they are only as high as outside, in a storm the land shelters you as before)
  SU.uCho.value.set(WV.cho, sf);
  const A = [
    (2.8 * smooth(0.6, 1.55, st) + 1.2 * smooth(1.5, 1.95, st)) * (1 - 0.25 * sf),
    0.34 + 2.9 * smooth(0.3, 1.35, st) + 0.8 * smooth(1.4, 1.95, st),
    0.24 + 0.92 * st + 0.7 * sf,
    0.2 + 0.42 * st + 0.55 * sf,
    0.11 + 0.14 * st + 0.12 * sf,
    0.05 + 0.05 * st
  ];
  let sum = 0;
  WV.set = 0.15 + 0.4 * sf;
  SU.uSet.value = WV.set;
  for (let i = 0; i < NW; i++) {
    const a = A[i] * scale;
    WV.a[i] = a;
    WV.d[i] = Math.min(a, (0.9 + 0.35 * sf) / (WV.k[i] * NW));
    SU.uWa.value[i].set(a, WV.d[i]);
    sum += a;
  }
  WV.sum = sum;
  WV.big = WV.a[0] + WV.a[1];
  SU.uAmp.value = sum;
}
// TWO LIGHTS THAT TURN AND SEARCH: the beam of a lighthouse and the lantern of a boat (play/walland-night.js is the only one that lights them; 0: not there, and nothing is worked out).
//  One sum for the water, the boats and the land, so that what one sees lit is lit. x: the beam, y: the lantern, 0 to 1
//   uBmA  x, z of the lighthouse, how high the lamp, how far it reaches     uBmD  which way one arm points, how strong that arm and the other one are
//   uBmT  for every direction where the light first touches the water, and from where to where a rock keeps it off (metres; beamTable in play/walland-night.js)
//   uLaA  where the lantern hangs, how strong                               uLaD  which way it looks, how wide (the sine of half the angle)     uLaR  how far, on its left side, in the middle, on its right
// (wat: for what is on the water. The land knows its own shadow side, and looks nothing up)
const NIGHT_GLSL = wat => `uniform vec4 uBmA, uBmD, uLaA; uniform vec3 uLaD, uLaR; ${wat ? 'uniform sampler2D uBmT;' : ''}
vec2 nightLit(vec3 w){ vec2 o=vec2(0.0);
  if(uBmA.w>0.0){ vec2 q=w.xz-uBmA.xy; float r=length(q)+0.01; if(r<uBmA.w){ vec2 e=q/r; float k=smoothstep(0.075,0.032,abs(e.x*uBmD.y-e.y*uBmD.x))*(dot(e,uBmD.xy)>0.0?uBmD.z:uBmD.w)*smoothstep(uBmA.w,uBmA.w*0.66,r);
    ${wat ? `if(k>0.002){ vec4 t=texture2D(uBmT,vec2(atan(e.y,e.x)*0.15915494+0.5,0.5)); k*=smoothstep(t.x-3.0,t.x+2.0,r)*(1.0-smoothstep(t.y-1.0,t.y+1.0,r)*(1.0-smoothstep(t.z-1.0,t.z+1.0,r))); }` : ''} o.x=k; } }
  if(uLaA.w>0.0){ vec2 q=w.xz-uLaA.xz; float r=length(q)+0.01; if(r<140.0){ vec2 e=q/r; float s=(e.x*uLaD.y-e.y*uLaD.x)/uLaD.z, R=s<0.0?mix(uLaR.y,uLaR.x,min(1.0,-s)):mix(uLaR.y,uLaR.z,min(1.0,s));
    o.y=uLaA.w*(smoothstep(1.0,0.72,abs(s))*step(0.0,dot(e,uLaD.xy))*smoothstep(R+1.0,R*0.55,r)*(0.35+0.65*smoothstep(2.0,12.0,r))+0.30*exp(-r*0.16)); } }
  return o; }
`;
const NIGHT_C = ['vec3(1.0,0.96,0.66)', 'vec3(1.0,0.66,0.30)']; // (the one green with eel oil and far, the other warm and close)
const GLW = `uniform vec4 uWk[6]; uniform vec2 uWa[6]; uniform float uT; uniform vec3 uCamP; uniform vec4 uRog; uniform vec4 uRogD; uniform float uSet;
  float setMod(int i,float ph){ return (i==1||i==2)?1.0+uSet*sin(ph*0.1428+1.3):1.0; }
  // the great wave: one ridge travelling along uRogD.xy; steep in front, long behind, a trough running ahead of it
  vec3 rogInfo(vec2 p){ vec2 u=uRogD.xy; vec2 r=p-uRog.xy; float q=dot(r,u)-uRog.z; float la=dot(r,vec2(-u.y,u.x)); float env=exp(-la*la/(uRogD.w*uRogD.w)); float W=uRogD.z;
    float pr=q>0.0?exp(-q*q/(W*W*0.28)):exp(-q*q/(W*W)); float tr=exp(-pow((q-W*1.15)/(W*0.8),2.0)); return vec3(q,env,uRog.w*env*(pr-0.25*tr)); }
  vec3 rogOff(vec2 p){ if(uRog.w<0.01) return vec3(0.0); vec3 R=rogInfo(p); vec2 u=uRogD.xy; float lean=R.z*0.32*exp(-R.x*R.x/(uRogD.z*uRogD.z)); return vec3(u.x*lean,R.z,u.y*lean); }`;
// the sea's character (sea/sea-look.js sets these): shallows colour, each sea's water, a squall, the night glow, the boat
Object.assign(SU, {
  uShal: { value: new THREE.Color(0.36, 0.84, 0.8) },
  uSnd: { value: new THREE.Vector3(0.88, 0.69, 0.4) }, // the colour of the bottom near a shore: pale gold sand (weedy paving in the Drowned Spires: drown-light.js)
  uSeaK: { value: new THREE.Vector4() },
  uMz: { value: new THREE.Vector3() },
  uSq: { value: new THREE.Vector4() },
  uSqD: { value: new THREE.Vector2(0, 1) },
  uGlow: { value: 0 },
  uBoat: { value: new THREE.Vector3() },
  uFm: { value: FOAM_TEX },
  uRing: { value: [new THREE.Vector4(), new THREE.Vector4()] }, // rings of light: x, z, radius, strength (render/wonders.js)
  uGia: { value: new THREE.Vector4() }, // something very big below: x, z, heading, how clearly you see it
  uKr: { value: new THREE.Vector4() }, // when it is the kraken: its size (0: it is not), which way an arm reaches and how far, how wide its eyes are open
  uFine: { value: 1 }, // the fine work close by: the bottom near a shore, foam in flakes, torn surf (0 on Low, and while DEV measures without it)
  uRfl: { value: new THREE.Vector4() }, // the boat's reflection: how far the sail stands out to the side as you see it, -, -, strength
  uTwC: { value: new THREE.Vector4(0.72, 0.5, 0.34, 0) }, // (the colour of that light; w: 1 for one lamp, a road of light broken by the waves)
  uTwn: { value: new THREE.Vector4(0, 0, 1, 0) }, // a town that mirrors its house fronts: x, z of the front, half its width, how strongly
  uCsK: { value: 1 }, // how strong the shadows of the clouds are
  uRfC: { value: new THREE.Color(0.9, 0.84, 0.7) }, // the sail's colour in this light
  uMir: { value: 0 } // the Sleeping Sea at night: how much of the sky lies in it
});
const seaMat = new THREE.ShaderMaterial({
  uniforms: SU,
  vertexShader: `${GLW} uniform vec4 uIsl[8]; uniform vec2 uWd; varying vec3 vW; varying vec3 vR; varying vec2 vP0; varying float vCal; varying vec2 vSl; varying vec4 vWv; varying vec2 vFx; varying float vTo; varying float vRef; uniform vec3 uL; uniform vec2 uTd; uniform vec4 uGu[3]; uniform vec4 uLee[3]; uniform vec4 uCu[4]; uniform vec2 uCho;
    void main(){ vec4 w=modelMatrix*vec4(position,1.0); vec2 p0=w.xz; float sl=0.0, dI=9.0; for(int i=0;i<8;i++){ vec4 I=uIsl[i]; if(I.z>0.0){ float q=length(p0-I.xy)/I.z; dI=min(dI,q); sl=max(sl,smoothstep(1.55,0.98,q)); } }
      vec2 cq=(p0-uTd*uT*6.0)*0.0068;   // (cloud shadows: the same patches as on the land and on the boat, see lowpoly.js and CLSH in wonders.js)
      vSl=vec2(dI,sin(cq.x*3.1+sin(cq.y*2.3)*1.7)*sin(cq.y*2.7+sin(cq.x*1.9)*1.5));
      // is there a gust or a current about here? (then the pixels look; most of the time they needn't)
      vFx=vec2(0.0); for(int i=0;i<3;i++) if(uGu[i].w>0.001&&length(p0-uGu[i].xy)<uGu[i].z*1.4+30.0||uLee[i].z>0.01&&length(p0-uLee[i].xy-uWd*uLee[i].w*0.5)<uLee[i].w*0.5+30.0) vFx.x=1.0; for(int i=0;i<4;i++) if(uCu[i].z>0.0&&length(p0-uCu[i].xy)<uCu[i].z+30.0) vFx.y=1.0;
      float cal=1.0-0.66*sl, cho=mix((1.0+uCho.x*sl)*(1.0-0.80*smoothstep(1.10,0.94,dI))/cal,1.0,uCho.y), dist=length(p0-uCamP.xz);   // (cho: the swell dies near land, the short waves stand up there, and only the last of the way in is calm: see calmAt)
      vec3 o=vec3(0.0); vWv=vec4(0.0);
      for(int i=0;i<6;i++){ vec4 K=uWk[i]; vec2 A=uWa[i]; float fq=dist*K.z/6.2832; if(fq>=10.0) continue; float f=(1.0-smoothstep(5.0,10.0,fq))*(i>2?cho:1.0); float ph=K.z*dot(K.xy,p0)-K.w*uT; float g=setMod(i,ph); float s=sin(ph); o.xz-=K.xy*(A.y*g*s*f); float c0=cos(ph); o.y+=A.x*g*c0*f;
        // (the four long swells are smooth enough to hand on from corner to corner: only the two short ones are worked out per pixel)
        if(i<4){ vWv.xy+=K.xy*(K.z*A.x*g*s*f); vWv.z+=K.z*A.y*g*c0*f; vWv.w+=A.x*g*c0*f; } }
      o+=rogOff(p0); w.xyz+=o*cal; vW=w.xyz; vP0=p0; vCal=cal; vR=w.xyz-uCamP; vTo=dot(normalize(vR.xz+1e-4),normalize(uL.xz+1e-4)); vec4 mv=viewMatrix*w; mv.xyz-=viewMatrix[1].xyz*dot(mv.xyz,mv.xyz)*${CURVE.toExponential(4)}; gl_Position=projectionMatrix*mv;
      // the islands' reflection: from here, looking on past this bit of water, is there an island standing up in it?
      vRef=0.0; vec2 cu=p0-uCamP.xz; float cl=length(cu); cu/=max(cl,1.0); float up=uCamP.y/max(cl,8.0);
      for(int i=0;i<8;i++){ vec4 I=uIsl[i]; if(I.w>0.0){ vec2 q=I.xy-p0; float t=dot(q,cu), la=abs(q.x*cu.y-q.y*cu.x)/(I.z*0.86); if(t>0.0&&la<1.0){ float s=max(0.0,t-I.z*0.86*sqrt(1.0-la*la)); vRef=max(vRef,smoothstep(1.0,0.2,s*up/(I.w*(1.0-la*la*0.8)))*smoothstep(1.0,0.45,la)); } } } }`,
  fragmentShader: `${GLW} uniform float uPoly; uniform float uAmp; uniform float uStorm; uniform float uWs; uniform float uLines; uniform float uFogD; uniform float uStyle; uniform vec3 uP0; uniform vec3 uP1; uniform vec3 uP2; uniform vec3 uP3; uniform vec3 uP4; uniform vec3 uFogC; uniform vec2 uWd; uniform vec3 uSun; uniform float uSunA;
    uniform vec4 uGu[3]; uniform vec4 uLee[3]; uniform sampler2D uWm, uWn; uniform float uWnK; uniform vec4 uWmB; uniform vec3 uWmK; uniform vec4 uIsl[8]; uniform vec4 uCu[4]; uniform vec2 uCuD[4]; uniform float uRain; uniform vec3 uShal; uniform vec3 uSnd; uniform vec4 uSeaK; uniform vec3 uMz; uniform vec4 uSq; uniform vec2 uSqD; uniform float uGlow; uniform vec3 uBoat; uniform sampler2D uWv; uniform vec3 uSkT; uniform vec3 uSunC; varying vec3 vR; varying vec3 vW; varying vec2 vP0; varying float vCal; varying vec2 vSl; varying vec4 vWv; varying vec2 vFx; varying float vTo; varying float vRef; uniform sampler2D uFm; uniform vec4 uRing[2]; uniform vec4 uGia; uniform vec4 uKr; uniform float uMir; uniform float uFine; uniform vec4 uRfl; uniform vec3 uRfC; uniform vec4 uTwn; uniform vec4 uTwC; uniform float uCsK; float shs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } uniform vec3 uL; uniform vec3 uGlass; uniform vec3 uDeep; uniform vec2 uTd;
    void main(){ vec2 p=vW.xz; float d=length(p-uCamP.xz);
      // the shape of the water here: the long swells handed on from the corners, the flat facet itself, and the wind's chop from a
      // texture (two looks, small and large: far cheaper than sums of sines, and it never flickers far away)
      vec2 wa=vec2(dot(vP0,uTd),dot(vP0,vec2(-uTd.y,uTd.x)));   // (down and across the big waves: a direction that never turns. Tied to the wind of the moment, the whole pattern would slide when it shifts)
      vec4 T1=texture2D(uWv,vec2(wa.y*0.036,wa.x*0.050-uT*0.060)), T2=texture2D(uWv,vec2(wa.y*0.0083+wa.x*0.0021+0.37,wa.x*0.0117-uT*0.0165));
      vec2 s2=vWv.xy; float pin=vWv.z, hh=vWv.w;
      vec3 RG=vec3(0.0); float rgx=0.0, rgz=0.0; if(uRog.w>0.01){ RG=rogInfo(vP0); rgx=(rogInfo(vP0+vec2(1.5,0.0)).z-rogInfo(vP0-vec2(1.5,0.0)).z)/3.0; rgz=(rogInfo(vP0+vec2(0.0,1.5)).z-rogInfo(vP0-vec2(0.0,1.5)).z)/3.0; s2-=vec2(rgx,rgz); }
      s2*=vCal; pin*=vCal; hh*=vCal; float sl=(1.0-vCal)/0.66, opn=1.0-smoothstep(1.00,0.86,vSl.x);   // (opn: not right under the land)
      float wK=0.35+0.65*max(smoothstep(0.08,0.75,uWs),uStorm), nz=T2.b*2.2-1.0, fz=T1.b*2.2-1.0;
      vec2 rs=((T1.rg-0.5)*0.07+(T2.rg-0.5)*0.24)*wK*(1.0-0.45*sl+0.60*sl*opn), rp=uTd*rs.y+vec2(-uTd.y,uTd.x)*rs.x;   // the chop's slope, in the world
      vec3 n=vec3(s2.x,1.0-pin,s2.y); if(uPoly>0.5&&d<400.0){ vec3 fn=normalize(cross(dFdx(vR),dFdy(vR))); if(fn.y<0.0) fn=-fn; n=mix(n,fn,0.8*(1.0-smoothstep(120.0,400.0,d))*mix(0.3,1.0,smoothstep(4.0,18.0,d))*(1.0-smoothstep(14.0,34.0,uCamP.y))); }
      float h=hh/max(uAmp,0.01); vec3 nr0=normalize(n-vec3(rp.x,0.0,rp.y));
      vec3 vd=normalize(vW-uCamP); float fr=1.0-max(dot(nr0,-vd),0.0), fres=fr*fr*fr*fr;
      float calmK=smoothstep(0.25,1.4,uAmp);
      float t=clamp(0.40+(1.9+1.1*(1.0-min(1.0,uAmp/4.0)))*(dot(nr0,uL)-uL.y)*mix(0.7,1.05,calmK)+0.44*h*mix(0.3,1.0,calmK)+0.05*nz*wK,0.0,1.0);
      float fw=fwidth(t)*0.8+0.011; vec3 c;   // (v2.218: calmer. Closer tones, softer edges, hardly any small chop in them)
      if(uStyle<0.5){            // toon: clean tones, cut by the chop into brush strokes
        c=mix(mix(uDeep,uP1,0.45),uP1,smoothstep(0.22-fw,0.22+fw,t)); c=mix(c,mix(uP1,uP2,0.55),smoothstep(0.42-fw,0.42+fw,t)); c=mix(c,mix(uP2,uGlass,0.10),smoothstep(0.62-fw,0.62+fw,t)); c=mix(c,mix(mix(uP2,uP3,0.35),uGlass,0.25),smoothstep(0.82-fw,0.82+fw,t));
        // the sky lies on every slope that leans away: near by in clean patches, far off as one sheen
        float rq=fres+0.045*fz, fp=0.02+0.0012*d, near=1.0-smoothstep(60.0,240.0,d); float rk=mix(fres*0.62,0.35*fres+0.07*smoothstep(0.22-fp,0.22+fp,rq)+0.08*smoothstep(0.55-fp,0.55+fp,rq),near);
        c=mix(c,mix(uFogC,uSkT,0.3+0.35*near),rk);
      } else if(uStyle<1.5){     // painterly: one soft gradient, light glowing through the crests, the sky lying on the water
        c=mix(uDeep,uP1,smoothstep(0.05,0.35,t)); c=mix(c,uP2,smoothstep(0.3,0.62,t)); c=mix(c,uP3,smoothstep(0.58,0.95,t));
        c=mix(c,uGlass,smoothstep(0.25,0.95,h)*0.3); c=mix(c,uFogC,fres*0.6);
      } else {                   // poster: two flat colours and one accent, hard edges
        c=mix(uP1,uP2,smoothstep(0.47-fw,0.47+fw,t)); c=mix(c,uP3,smoothstep(0.8-fw,0.8+fw,t)); c=mix(c,uDeep,1.0-smoothstep(0.16-fw,0.16+fw,t)); }
      // the body of the long waves: hollows go deep, backs take the light. Big, slow shapes
      { float hv=clamp(h*1.35,-1.0,1.0); c=mix(c,c*vec3(0.62,0.74,0.84),smoothstep(0.05,-0.75,hv)*0.55*(1.0-0.5*sl)); c=mix(c,mix(c*1.12,uP3,0.16),smoothstep(0.15,0.85,hv)*0.55); }
      // light shining through the thin tops of the waves: a little everywhere, a lot when you look towards the sun
      { float to=max(vTo,0.0); float top=smoothstep(0.2,0.8,h+0.22*fz)*(1.0-smoothstep(160.0,520.0,d)); c=mix(c,uGlass*(0.95+0.25*to*uSunA),top*(0.16+0.5*to*to*uSunA)*calmK); }
      // a storm: cold dark green troughs, whiter crests
      if(uStorm>0.02){ c=mix(c,c*vec3(0.6,0.76,0.72),uStorm*0.5*(1.0-smoothstep(0.15,0.65,t))); c=mix(c,uP4,uStorm*0.22*smoothstep(0.55,1.0,h)); }
      // the great wave: a dark glassy face, light glowing through near the top, a white lip curling over
      if(uRog.w>0.01){ float rh=clamp(RG.z/uRog.w,0.0,1.0)*RG.y; float face=step(0.0,RG.x)*smoothstep(uRogD.z*1.0,0.0,RG.x)*smoothstep(0.1,0.4,rh);
        c=mix(c,uP0*0.85,face*0.45); c=mix(c,uP3*1.12+vec3(0.0,0.1,0.07),smoothstep(0.55,0.92,rh)*face*0.6);
        float lip=smoothstep(0.8,0.97,rh)*(1.0-smoothstep(uRogD.z*0.05,uRogD.z*0.35,abs(RG.x-uRogD.z*0.12))); float brk=0.6+0.4*sin(dot(vP0,vec2(-uRogD.y,uRogD.x))*0.25+uT*2.0);
        c=mix(c,uP4,clamp(lip*brk*1.3+smoothstep(0.93,1.0,rh),0.0,1.0)*smoothstep(2.0,5.0,uRog.w));
        c=mix(c,uP4,step(0.0,-RG.x)*smoothstep(0.35,0.75,rh)*smoothstep(0.55,0.75,0.5+0.5*sin(RG.x*0.6+dot(vP0,vec2(-uRogD.y,uRogD.x))*0.13))*0.35); }
      // rain on the water: little rings opening up everywhere near you
      if(uRain>0.02&&d<70.0){ vec2 cp=vP0*0.8; vec2 ci=floor(cp); float hs=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453); float ph2=fract(uT*1.4+hs); vec2 cc=ci+0.3+0.4*vec2(fract(hs*7.13),fract(hs*3.71));
        float rr=abs(length(cp-cc)-ph2*0.45); c=mix(c,uP3,(1.0-smoothstep(0.0,0.04,rr))*(1.0-ph2)*uRain*0.6*(1.0-smoothstep(30.0,70.0,d))); }
      // shallows: the water pales around every island
      // depth: turquoise over the sand near the islands, a deeper blue far out
      c*=mix(1.0,0.84,smoothstep(1.8,4.0,vSl.x));
      c=mix(c,mix(uP3,uShal,0.6),sl*0.58);
      // clear water: you look down on the bottom, and it slides as you pass, because it lies deeper than the surface. Pale gold sand with the ripples
      // the tide left in it, meadows of weed with frayed edges, broad patches of sunlight drifting over it. The deeper it lies, the more the water colours it
      if(uFine>0.5&&sl>0.04&&d<190.0&&uStorm<0.9){ float dp=1.0-sl; vec2 bp=p+vd.xz/max(-vd.y,0.22)*dp*5.0+n.xz*(0.8+3.0*dp)+rs*(1.2+3.0*dp); vec3 B1=texture2D(uFm,bp*0.017+0.13).rgb, B2=texture2D(uFm,bp*0.075).rgb; float rp=texture2D(uWv,bp*0.040).b, sp=T2.b;
        float lum=dot(uP4,vec3(0.3,0.59,0.11)); vec3 sand=mix(uP4,vec3(lum),0.35)*uSnd*(0.78+0.30*smoothstep(0.25,0.75,rp)+0.12*(B2.b-0.5)); float we=B1.b+0.30*(B2.b-0.5)+0.10*(rp-0.5), we1=fwidth(we)+0.004, wd=smoothstep(0.560-we1,0.560+we1,we);
        vec3 weed=mix(uP1*vec3(0.55,1.05,0.80),uShal*vec3(0.55,0.62,0.45)*(0.3+0.7*lum),0.45)*(0.85+0.35*B2.b+0.25*smoothstep(0.55,0.75,rp)); vec3 bo=mix(sand,weed,wd); bo*=1.0-0.22*(smoothstep(0.528-we1,0.528+we1,we)-wd);   // (a soft shadow round the meadows: they stand up from the sand)
        bo*=1.0+0.15*smoothstep(0.60,0.625,sp+0.05*(B2.b-0.5))*uSunA; bo=mix(bo,bo*vec3(1.16,1.14,1.05),smoothstep(0.615,0.64,B2.b)*(1.0-wd)*0.6); vec3 wc=mix(uShal*(0.22+0.86*lum),uP3,0.14); bo=mix(bo,wc,smoothstep(-0.12,0.46,dp)*0.90);
        c=mix(c,bo,smoothstep(0.04,0.45,sl)*(1.0-0.80*min(1.0,fres*2.0))*(1.0-smoothstep(90.0,190.0,d))*(1.0-uStorm)*(0.80-0.16*smoothstep(0.5,0.8,t))*(1.0-0.55*uGlow)); }
      // and on top of it the skin of the water: short crisp strokes of sky and of shade where the ripples tilt
      if(sl>0.04&&d<220.0){ float r1=T1.b+0.35*(T2.b-0.5), rf=fwidth(r1)+0.006, rk2=smoothstep(0.04,0.35,sl)*(1.0-smoothstep(120.0,220.0,d))*(1.0-uStorm)*(0.25+0.75*smoothstep(12.0,46.0,d));   // (quiet right under the lens)
        c=mix(c,mix(uP3,uP4,0.45),smoothstep(0.700-rf,0.700+rf,r1)*0.30*rk2); c=mix(c,c*vec3(0.72,0.86,0.90),(1.0-smoothstep(0.270-rf,0.270+rf,r1))*0.45*rk2); }
      // chop along the coast: short steep waves, a lit back and a shaded face, in broken rows that run in with the wind (he asked: "more chop near the coasts")
      if(sl>0.03&&d<260.0){ float ck=smoothstep(0.03,0.35,sl)*opn*(0.45+0.55*smoothstep(0.10,0.65,uWs))*(1.0-0.7*uStorm)*smoothstep(1.5,7.0,d)*(1.0-smoothstep(150.0,260.0,d));
        if(uWnK>0.0){ vec2 mq=(p-uWmB.xy)*uWmB.zw; if(mq.x>0.0&&mq.x<1.0&&mq.y>0.0&&mq.y<1.0){ vec4 M=texture2D(uWm,mq); ck*=mix(0.22,1.0,smoothstep(0.55,0.90,M.r*1.992))*(1.0-0.85*M.g); } }   // (round a large island: under the lee of a cliff there is a quarter of it, over the mud hardly any)
        float cw=texture2D(uWv,wa.yx*vec2(0.021,0.026)+0.21).b+0.25*(T1.b-0.5), cb=texture2D(uWv,wa.yx*vec2(0.060,0.030)+vec2(0.0,-uT*0.020)).b+0.18*(T1.b-0.5), cq2=wa.x*0.88-uT*1.9+8.0*(cw-0.5), cs2=sin(cq2), cf=fwidth(cq2)*0.6+0.02, cg=smoothstep(0.44,0.56,cb), cr=sin(cq2-1.05), cth=0.985-0.22*cg;   // (cth: a crest is thin at its ends and fuller in the middle)
        ck*=1.0-smoothstep(0.9,2.2,cf); c=mix(c,c*vec3(0.62,0.78,0.88),smoothstep(0.20-cf,0.50+cf,cs2)*cg*ck*0.60); c=mix(c,mix(uP3,uP4,0.45),smoothstep(cth-cf*0.5,cth+cf*0.5,cr)*smoothstep(0.40,0.46,cb)*ck*0.75); c=mix(c,uP4,smoothstep(cth+0.07-cf*0.4,cth+0.07+cf*0.4,cr)*smoothstep(0.56,0.62,cb)*ck*smoothstep(0.30,0.60,uWs)*0.9); }
      // surf: rings of foam rolling in toward every shore
      if(sl>0.55&&sl<0.99){ float rb=fract(sl*5.0-uT*0.3+0.2*sin(p.x*0.07+p.y*0.05)); float brk=smoothstep(-0.2,0.4,sin(p.x*0.21+sin(p.y*0.17)*2.0)*sin(p.y*0.19+uT*0.2)); float w1=texture2D(uWv,vP0*0.060+0.5).b, w2=texture2D(uWv,vP0.yx*0.155).b, sg=0.6*w1+0.4*w2, sb=(1.0-smoothstep(0.0,0.26,abs(rb-0.5)))*(0.55+0.45*brk), se=fwidth(sg)+0.012, st=0.88-0.60*sb; c=mix(c,uP4,smoothstep(st-se,st+se,sg)*smoothstep(0.03,0.2,sb)*smoothstep(0.55,0.8,sl)*smoothstep(0.995,0.95,sl)*brk*0.85*(1.0-0.6*smoothstep(90.0,260.0,d))); }
      // cloud shadows drifting across the water with the wind
      float cs=smoothstep(0.20,0.46,vSl.y+0.05*(T2.b-0.5))*uSunA*uCsK; c*=mix(vec3(1.0),vec3(0.50,0.60,0.74),cs*0.82);
      // and where the sun does come through, the tops of the swells are warm
      c*=1.0+vec3(0.10,0.07,0.01)*uSunA*uCsK*(1.0-cs)*smoothstep(0.45,0.9,t);
      float nr=1.0-smoothstep(50.0,190.0,d);
      // whitecaps: foam breaks out where a crest pinches, torn by the wind, with a thin lace left behind it
      // (far off, in the haze, it is skipped: the fog would hide it anyway)
      float foam=0.0, lace=0.0;
      if(d<450.0){ float farF=1.0-smoothstep(300.0,450.0,d), tear=T1.a-0.5, fe=uStyle>0.5&&uStyle<1.5?0.09:0.016;
        float jj=(1.0-pin)-0.11*nz-0.05*fz-0.24*tear;
        float ft=0.53+0.16*uStorm-0.12*smoothstep(0.4,1.0,uStorm)+0.07*smoothstep(0.55,1.15,uWs)-0.09*(1.0-smoothstep(0.12,0.4,uWs))-0.05*(1.0-uStorm); foam=(1.0-smoothstep(ft-fe,ft+fe,jj))*(1.0-sl+0.75*sl*opn)*farF;
        // the wind's own little caps, on top of the chop: more of them the harder it blows
        float cap=T2.b+0.6*(T1.b-0.5)+0.75*tear, ct=mix(1.20,0.95,smoothstep(0.35,1.15,uWs)); foam=max(foam,smoothstep(ct-0.012,ct+0.012+0.0006*d,cap)*(1.0-sl+0.75*sl*opn)*farF);
        lace=max((1.0-smoothstep(ft+0.10-fe,ft+0.10+fe*2.0,jj-0.30*tear))*smoothstep(-0.2,0.5,h),smoothstep(ct-0.13,ct-0.10,cap)*smoothstep(0.52,0.62,T1.a))*(1.0-sl+0.75*sl*opn)*0.32*farF; }
      // close by, foam comes apart into flakes with clean edges (it used to be a flat grey blob when it came under the lens)
      if(uFine>0.5&&d<80.0&&max(foam,lace)>0.02){ float nk=1.0-smoothstep(26.0,80.0,d), w1=texture2D(uWv,wa.yx*vec2(0.085,0.21)).b, w2=texture2D(uWv,wa.yx*vec2(0.21,0.47)+0.3).b, gg=0.6*w1+0.4*w2, ge=fwidth(gg)+0.012;   // (torn strokes, the same hand as her wake)
        foam*=mix(1.0,smoothstep(0.47-ge,0.47+ge,gg+0.10*uStorm),nk); lace=mix(lace,smoothstep(0.03,0.12,lace)*0.10*smoothstep(0.60-ge,0.60+ge,gg),nk); }
      { float nq=smoothstep(8.0,28.0,d); foam*=nq; lace*=nq; }   // (right under the lens there is none: half faded it lay there as pale slabs)
      c=mix(c,mix(uP4,uP3,0.22*step(T1.b,0.52)),max(foam,lace)*(1.0-0.6*uSeaK.z));
      // in a storm the wind tears the foam into long streaks
      // a fresh breeze lays long foam streaks down the wind too, not only a storm
      float stK=max(uStorm,0.55*smoothstep(0.7,1.25,uWs));
      if(stK>0.02){ float sv=texture2D(uWv,vec2(wa.y*0.05+0.006*wa.x,wa.x*0.0032-uT*0.012)).b+0.10*(T1.a-0.5); float sk=smoothstep(0.735,0.765,sv)*smoothstep(5.0,20.0,d); c=mix(c,uP4,sk*stK*0.5*(1.0-sl)); }
      // a flat calm: the water goes glassy and holds the sky
      { float calm=1.0-smoothstep(0.08,0.3,uWs); if(calm>0.01){ c=mix(c,mix(uP3,uFogC,0.5),calm*0.35*(0.35+0.65*fres)); } }
      // each sea's own water
      if(uSeaK.x>0.01){ vec2 sc=vP0*0.35; vec2 si=floor(sc); float hs=fract(sin(dot(si,vec2(27.1,61.7)))*43758.5); vec2 sp=fract(sc)-0.5-0.3*vec2(fract(hs*5.3)-0.5,fract(hs*9.1)-0.5); float an=hs*40.0; sp=mat2(cos(an),sin(an),-sin(an),cos(an))*sp*(0.7+1.6*fract(hs*17.0)); float pd=max(max(abs(sp.x)*1.05,abs(sp.x*0.5+sp.y*0.92)),abs(sp.x*0.62-sp.y*0.70)), pe=fwidth(pd)+0.002;   // (crumbs of ice: broken bits with a blue edge, not dots)
        float ck=step(0.60+0.5*(1.0-smoothstep(0.50,0.60,texture2D(uWv,vP0*0.0075).b)),hs)*uSeaK.x*(1.0-sl)*(1.0-smoothstep(45.0,120.0,d))*smoothstep(15.0,30.0,d); c=mix(c,mix(uP3,uP4,0.25)*0.85,(1.0-smoothstep(0.135-pe,0.135+pe,pd))*ck*0.75); c=mix(c,uP4*0.97,(1.0-smoothstep(0.105-pe,0.105+pe,pd))*ck*0.9); }
      if(uSeaK.y>0.01){ c=mix(c,c*vec3(1.25,0.85,0.7)+vec3(0.08,0.02,0.0),uSeaK.y*0.45*(1.0-smoothstep(0.1,0.5,t))); }
      if(uSeaK.z>0.01){ float oil=sin(vP0.x*0.05+sin(vP0.y*0.04+uT*0.05)*3.0)*sin(vP0.y*0.06+uT*0.03); vec3 ir=0.5+0.5*cos(6.2832*(oil*0.6+vec3(0.0,0.33,0.67))); c=mix(c,c*0.8,uSeaK.z*0.35); c=mix(c,ir*0.6+c*0.4,uSeaK.z*0.04*(0.3+fres)*smoothstep(0.2,0.9,abs(oil))); }
      if(uSeaK.w>0.01){ vec2 rq=p-uMz.xy; float sw=sin(atan(rq.y,rq.x)*3.0+length(rq)*0.025-uT*0.6); c=mix(c,uP4,uSeaK.w*0.4*smoothstep(0.9,0.98,sw)*(1.0-sl)); }
      // a squall: a dark band of rough water marching down the wind
      if(uSq.w>0.01){ float q=dot(p-uSq.xy,uSqD); float band=smoothstep(uSq.z,uSq.z*0.55,abs(q)); float edge=1.0-smoothstep(0.0,25.0,abs(q-uSq.z*0.75)); c=mix(c,c*vec3(0.6,0.66,0.7),band*uSq.w*0.65); c=mix(c,uP4,edge*uSq.w*0.35*smoothstep(0.3,0.9,sin(dot(p,vec2(-uSqD.y,uSqD.x))*0.3+uT*3.0)*0.5+0.5)); }
      // round a large island: where the land takes the wind the water lies flat and pale, where it squeezes it the water is dark and ruffled; and the mud under the flats
      if(uWmK.y>0.0){ vec2 mq=(p+vec2(7.0*nz+4.0*fz,7.0*fz-4.0*nz)-uWmB.xy)*uWmB.zw; if(mq.x>0.0&&mq.x<1.0&&mq.y>0.0&&mq.y<1.0){ vec4 M=texture2D(uWm,mq); float mw=M.r*1.992, mf=0.03+0.0002*d;
        float ma=(1.0-smoothstep(0.80-mf,0.80+mf,mw))*uWmK.x, mb=(1.0-smoothstep(0.60-mf,0.60+mf,mw))*uWmK.x, mc=smoothstep(1.10-mf,1.10+mf,mw)*uWmK.x;
        float wk=uWnK; vec4 W1=vec4(0.0); if(wk>0.0) W1=texture2D(uWn,mq);
        c=mix(c,mix(uP3,uFogC,mix(0.55,0.25,wk)),(ma*0.36+mb*0.34)*(1.0-wk*(0.45+0.45*W1.b)));
        // (and where it lies calm, patches that a breath of wind has touched wander over it, darker and bluer)
        if(wk>0.0&&ma>0.01){ float cp=texture2D(uWv,p*vec2(0.0062,0.0085)+vec2(uT*0.0016,-uT*0.0011)).b+0.16*(T1.b-0.5)+0.07*(T2.b-0.5), ce=fwidth(cp)*0.7+0.004; c=mix(c,mix(uP1,uP2,0.45)*vec3(0.92,1.0,1.0),smoothstep(0.50-ce,0.50+ce,cp)*0.50*ma*wk); c=mix(c,mix(uP2,uShal,0.35),(1.0-smoothstep(0.40-ce,0.40+ce,cp))*0.30*ma*wk); } c=mix(c,uP1*vec3(0.75,0.90,1.0),mc*0.60*smoothstep(0.04,0.40,sl)); c=mix(c,c*vec3(0.50,0.62,0.75),mc*0.88);
        if(mc>0.01){ float mg=T1.b+0.55*(T2.b-0.5)+0.5*(T1.a-0.5), me=fwidth(mg)+0.01; c=mix(c,mix(uP3,uP4,0.6),smoothstep(0.84-me,0.84+me,mg)*mc*0.5*smoothstep(8.0,24.0,d)*(1.0-smoothstep(170.0,320.0,d))); } } }
      // and round such an island the water is no empty sheet: weed and rock below, banks of sand, the cliff standing in the calm, long lines of foam
      if(uWnK>0.0){ vec2 mq=(p-uWmB.xy)*uWmB.zw; if(mq.x>0.0&&mq.x<1.0&&mq.y>0.0&&mq.y<1.0){ vec2 wb=vec2(T1.b-0.5,T2.b-0.5), lp=p+vd.xz/max(-vd.y,0.25)*2.5; vec4 N0=texture2D(uWn,(lp+4.0*wb-uWmB.xy)*uWmB.zw); float q1=texture2D(uWv,lp*0.021).b, q2=texture2D(uWv,lp*vec2(0.061,0.067)+0.4).b, lum=dot(uP4,vec3(0.3,0.59,0.11)), nf=(1.0-smoothstep(230.0,420.0,d))*uWnK, see=(1.0-0.55*fres)*(1.0-0.75*uStorm)*nf;
        // sand: a pale green bank with a lighter back
        float gs=N0.g+0.34*(q1-0.5)+0.20*(q2-0.5)+0.10*(T2.b-0.5), ge=fwidth(gs)*0.7+0.008; c=mix(c,mix(uShal,uP4*vec3(0.50,0.80,0.74),0.35)*(0.35+0.65*lum),smoothstep(0.30-ge,0.30+ge,gs)*0.55*see); c=mix(c,mix(uP4,vec3(lum),0.25)*mix(uSnd,vec3(0.72,0.86,0.72),0.35)*(0.84+0.25*q2),smoothstep(0.62-ge,0.62+ge,gs)*0.50*see);
        // weed: dark meadows with a frayed edge, brown and green
        float ws=N0.r+0.80*(q1-0.5)+0.45*(q2-0.5), we=fwidth(ws)*0.7+0.008, wa1=smoothstep(0.42-we,0.42+we,ws), wb1=smoothstep(0.66-we,0.66+we,ws); c=mix(c,c*vec3(0.52,0.72,0.66),wa1*0.75*see); c=mix(c,mix(uP1*vec3(0.5,0.9,0.62),uShal*vec3(0.34,0.36,0.14)*(0.3+0.7*lum),0.5),wb1*0.62*see);
        // the cliff in the calm: dark, pulled long, torn by strokes of sky
        float rr=N0.b*(0.9+0.5*(T1.b-0.5)+0.35*(T2.b-0.5)), re=0.05+0.0006*d; c=mix(c,c*vec3(0.46,0.53,0.56),smoothstep(0.34-re,0.34+re,rr)*0.72*nf*smoothstep(4.0,20.0,d)); c=mix(c,uP1*vec3(0.62,0.72,0.66),smoothstep(0.66-re,0.66+re,rr)*0.42*nf*smoothstep(4.0,20.0,d)); float ss=texture2D(uWv,vec2(p.x*0.018+p.y*0.004,p.y*0.075)).b+0.2*(T2.b-0.5), sf=fwidth(ss)+0.012; c=mix(c,mix(uP3,uFogC,0.35),smoothstep(0.66-sf,0.66+sf,ss)*N0.b*0.38*nf*smoothstep(8.0,30.0,d));
        // foam, in torn lines
        float fo=N0.a*0.62+0.85*(texture2D(uWv,wa.yx*vec2(0.045,0.13)).b-0.5)+0.75*(texture2D(uWv,wa.yx*vec2(0.16,0.37)+0.3).b-0.5)+0.3*(T1.b-0.5), fe2=fwidth(fo)*0.7+0.008; c=mix(c,mix(uP4,uP3,0.15),smoothstep(0.66-fe2,0.66+fe2,fo)*0.62*smoothstep(7.0,22.0,d)*nf); } }
      // gusts: a dark ruffled patch coming down the wind, with a ragged edge and a darker heart; now and then a short pale ripple
      if(vFx.x>0.0) for(int i=0;i<3;i++){ vec4 G=uGu[i]; if(G.w>0.001){ float gl=length(p-G.xy)/G.z; if(gl<1.25){
        gl+=0.10*sin(p.x*0.13+uT*0.5+sin(p.y*0.09)*2.2)+0.07*sin(p.y*0.21-uT*0.7+sin(p.x*0.12)*1.8)+0.03*fz;
        float gr=max(0.0,G.w-1.0), gk=min(1.0,G.w), ga=smoothstep(1.0,0.95,gl)*gk, gb=smoothstep(0.66,0.6,gl+0.05*nz)*gk;   // (w over 1: a puff of a race, darker and with torn caps in it, so that you can steer for it from afar)
        c=mix(c,c*vec3(0.42,0.54,0.68),ga*0.85); c=mix(c,c*vec3(0.70,0.79,0.87),gb*0.75);
        if(gr>0.01){ c=mix(c,c*vec3(0.66,0.72,0.80),ga*gr*0.8); float gc2=T1.b+0.55*(T2.b-0.5)+0.5*(T1.a-0.5), gf2=fwidth(gc2)+0.01; c=mix(c,mix(uP3,uP4,0.6),smoothstep(0.84-gf2,0.84+gf2,gc2)*ga*gr*0.5*smoothstep(8.0,24.0,d)*(1.0-smoothstep(170.0,320.0,d))); }
        float gq=wa.x*0.11-uT*0.4+0.34*sin(wa.y*0.15+wa.x*0.021)+0.10*sin(wa.y*0.41); float gm=sin(wa.y*0.23+sin(wa.x*0.05-uT*0.2)*2.6)*sin(wa.x*0.07+wa.y*0.09-uT*0.25); float gw=0.013*smoothstep(0.25,0.7,gm); float gx=abs(fract(gq)-0.5), gf=fwidth(gq)+0.002; c=mix(c,uP3,(1.0-smoothstep(gw-gf,gw+gf,gx))*step(0.25,gm)*ga*0.6*smoothstep(10.0,34.0,d)*(1.0-smoothstep(60.0,150.0,d))*(1.0-sl)); } } }
      if(uWmK.y>0.0){ vec2 mq=(p+vec2(7.0*nz+4.0*fz,7.0*fz-4.0*nz)-uWmB.xy)*uWmB.zw; if(mq.x>0.0&&mq.x<1.0&&mq.y>0.0&&mq.y<1.0){ vec4 M=texture2D(uWm,mq);
        // (the bottom comes up: first a pale patch deep down, then sand or mud with the water running thin over it, and where it touches the air a torn edge of foam)
        vec2 mk=(p+vec2(1.6*nz+1.0*fz,1.6*fz-1.0*nz)-uWmB.xy)*uWmB.zw; vec4 N1=texture2D(uWm,mk); float bh=N1.b*5.5-5.0+uWmK.z, lum=dot(uP4,vec3(0.3,0.59,0.11));
        if(N1.b>0.02&&bh<0.6){ float mr=texture2D(uWv,p*0.045).b, dq=-bh+0.55*(mr-0.5)+0.25*(T2.b-0.5), dk=1.0-0.45*smoothstep(150.0,420.0,d); vec3 bot=mix(mix(uP4,vec3(lum),0.3)*uSnd*(0.80+0.26*mr),mix(uP4,vec3(lum),0.2)*uSnd*vec3(0.86,0.84,0.80)*(0.80+0.30*mr),smoothstep(0.2,0.6,N1.g));
          c=mix(c,mix(uShal,bot,0.40),smoothstep(1.75,1.55,dq)*0.55*dk); c=mix(c,bot,smoothstep(1.02,0.90,dq)*0.55*(1.0-0.5*fres)*dk); c=mix(c,bot*0.94,smoothstep(0.46,0.38,dq)*0.62*(1.0-0.5*fres)*dk);
          float fe=T1.b+0.5*(T2.b-0.5)+0.4*(T1.a-0.5); c=mix(c,mix(uP4,uP3,0.12),smoothstep(0.34,0.10,-bh)*smoothstep(0.42,0.50,fe)*0.75*smoothstep(3.0,9.0,d)); }
        c*=mix(vec3(0.26,0.34,0.42),vec3(1.0),smoothstep(0.0,1.0,M.a)); } }
      // in the lee of a racing sail: no ripples, the water lies flat and holds the sky (the same as a flat calm, a few metres wide)
      if(vFx.x>0.0) for(int i=0;i<3;i++){ vec4 L=uLee[i]; if(L.z>0.01){ vec2 q=p-L.xy; float al=dot(q,uWd); if(al>0.0&&al<L.w){ float ac=abs(dot(q,vec2(-uWd.y,uWd.x)))+0.9*nz+0.5*fz, w=1.8+0.13*al; c=mix(c,mix(uP3,uFogC,0.5),(1.0-smoothstep(w*0.75,w,ac))*smoothstep(1.5,6.0,al)*(1.0-smoothstep(L.w*0.35,L.w,al))*L.z*0.42); } } }
      // at night the water glows where it is stirred: foam, surf, around the boat; and jellyfish pulse below
      if(uGlow>0.01){ vec3 gc=vec3(0.25,1.0,0.85); c+=gc*max(foam,lace)*uGlow*0.5*nr; c+=gc*smoothstep(0.55,0.8,sl)*smoothstep(0.99,0.9,sl)*uGlow*0.18;
        float bd=length(p-uBoat.xy); if(bd<14.0){ vec2 gq=p*2.6, gi=floor(gq); float hb=fract(sin(dot(gi,vec2(41.3,17.9)))*43758.5); float gr=length(fract(gq)-0.5-0.28*vec2(sin(hb*91.0),cos(hb*57.0))); c+=gc*step(0.8,hb)*(1.0-smoothstep(0.05,0.2,gr))*(0.5+0.5*sin(uT*6.0+hb*40.0))*uGlow*uBoat.z*smoothstep(14.0,2.0,bd)*0.9; }
        if(d<140.0){ vec2 jc=vP0*0.06; vec2 ji=floor(jc); float hj=fract(sin(dot(ji,vec2(12.7,47.1)))*43758.5); if(hj>0.82){ vec2 jp=ji+0.5+0.3*vec2(sin(uT*0.2+hj*9.0),cos(uT*0.17+hj*7.0)); float jl=length(jc-jp); vec2 je=jc-jp; float jr=0.062+0.012*sin(uT*1.5+hj*20.0), jt=atan(je.y,je.x); c+=vec3(0.4,0.7,1.0)*(0.30*smoothstep(jr+0.012,jr-0.004,jl)+0.75*smoothstep(0.013,0.0,abs(jl-jr+0.003*sin(jt*12.0)))+0.6*smoothstep(0.012,0.0,abs(jl-0.026*abs(sin(jt*2.0)))))*(0.6+0.4*sin(uT*1.5+hj*20.0))*uGlow*0.7*(1.0-smoothstep(60.0,140.0,d)); } } }
      // currents: pale dashes sliding the way the water goes
      if(vFx.y>0.0&&d<400.0) for(int i=0;i<4;i++){ vec4 K=uCu[i]; if(K.z>0.0){ vec2 q=p-K.xy; float k=smoothstep(1.0,0.6,length(q)/K.z); if(k>0.0){ vec2 dd=uCuD[i]; float al=dot(q,dd), ac=dot(q,vec2(-dd.y,dd.x));
        float ln=fract(al*0.045-uT*K.w*0.12+floor(ac*0.09)*0.37); float th=0.017*sqrt(max(0.0,sin(3.1416*clamp((ln-0.35)/0.6,0.0,1.0)))); float ax=abs(fract(ac*0.09)-0.5+0.17*sin(al*0.11+floor(ac*0.09)*2.1)+0.04*sin(al*0.37)), aw=fwidth(ac)*0.09+0.004; float st=(1.0-smoothstep(th-aw,th+aw,ax))*step(0.004,th); float da=smoothstep(18.0,50.0,d); c=mix(c,uP3,st*da*k*0.45*nr+st*da*k*0.08); } } }
      // the islands stand in their own reflection: dark, broken up by the chop, gone in rough water
      if(vRef>0.01){ float rr=smoothstep(0.34,0.56,vRef*0.95+1.1*(T1.b-0.5)+0.5*(T2.b-0.5))*(1.0-max(foam,lace)); c=mix(c,c*vec3(0.56,0.60,0.66),rr*0.8*(1.0-0.75*uStorm)*smoothstep(20.0,70.0,d)*smoothstep(560.0,240.0,d));
        // (a town stands in it with all its colours: one stroke of paint for every house, pulled long and broken by the chop)
        if(uTwn.w>0.01){ vec2 cu=normalize(p-uCamP.xz), q=uTwn.xy-p; float la=q.x*cu.y-q.y*cu.x, tk=smoothstep(uTwn.z,uTwn.z*0.72*(1.0-uTwC.w),abs(la)+uTwC.w*uTwn.z*0.9*(T1.b-0.35)); if(tk>0.0&&dot(q,cu)>0.0){ float lum=dot(uP4,vec3(0.3,0.59,0.11)), wv=T2.b+0.35*(T1.b-0.5);   // (one soft warm glow under the town, not a stripe for every house: v2.219)
          c=mix(c,mix(c,uTwC.rgb*(0.25+0.75*lum),0.55),uTwn.w*0.55*tk*smoothstep(0.05,0.75,vRef)*smoothstep(0.30+0.16*uTwC.w,0.62-0.02*uTwC.w,wv)*(1.0-max(foam,lace))*smoothstep(14.0,40.0,d)); } } }
      // something very big, a long way down
      if(uGia.w>0.01&&d<220.0){ vec2 q=p-uGia.xy-0.9*n.xz*6.0; float gs=sin(uGia.z), gc2=cos(uGia.z); q=vec2(q.x*gc2-q.y*gs,q.x*gs+q.y*gc2);
        if(uKr.x>0.0){ // the kraken: a head and a mantle, two eyes that open, eight arms that never keep still. One of them reaches for where it will strike
          q/=uKr.x; float r=length(q); if(r<44.0){ float th=atan(q.y,q.x), sway=(0.34*sin(r*0.17-uT*1.3)+0.16*sin(r*0.31+uT*0.9))*smoothstep(4.0,22.0,r);
            float ak=(th+sway)*1.27324, id=floor(ak), aa=(id+0.5)*0.785398, da=(fract(ak)-0.5)*0.785398*r; float rc=max(0.0,cos(aa-sway-uKr.y)); rc*=rc; rc*=rc; rc*=rc; rc*=rc;
            float L=21.0+4.0*sin(id*2.4+uT*0.5)+15.0*rc*uKr.z; float b=(3.1+0.9*rc*uKr.z)*(1.0-r/L)+0.25-abs(da); if(r>L) b=-3.0;
            b=max(b,7.4-length(q)); vec2 m=q-vec2(0.0,9.5); b=max(b,(1.0-length(m*vec2(0.145,0.098)))*7.0);
            float gk=smoothstep(-1.0,1.4,b+1.1*(T1.b-0.5))*uGia.w; c=mix(c,c*vec3(0.09,0.10,0.20),gk*0.94*(1.0-0.8*max(foam,lace))); c+=vec3(0.62,0.10,0.26)*gk*smoothstep(2.6,0.0,b)*(0.10+0.30*uGlow)*(0.4+0.9*T1.b);
            vec2 e=vec2(abs(q.x)-3.6,q.y+2.6); float ed=length(e*vec2(1.0,1.0/max(uKr.w,0.06))); float lit=uGia.w*smoothstep(0.02,0.35,uKr.w);
            c=mix(c,vec3(1.0,0.74,0.22),smoothstep(1.75,1.35,ed)*lit*0.95); c=mix(c,vec3(0.10,0.03,0.04),smoothstep(0.55,0.35,abs(e.x))*smoothstep(1.6,1.2,ed)*lit); c+=vec3(1.0,0.55,0.12)*exp(-dot(e,e)*0.09)*lit*(0.22+0.25*uGlow); }
        } else { q*=1.4; q.x+=2.2*sin(q.y*0.05-uT*0.8)*smoothstep(-10.0,34.0,q.y);
        float A=abs(q.x), w=(q.y<-8.0?8.5*sqrt(max(0.0,1.0-pow((q.y+8.0)/19.0,2.0))):8.5*pow(max(0.0,1.0-(q.y+8.0)/50.0),1.1)+0.7)-9.0*step(34.0,abs(q.y-6.5)), b=w-A, A6=A-6.0;
        if(A>5.0) b=max(b,3.4*(1.0-A6/17.0)-abs(q.y+4.0-0.5*A6-0.035*A6*A6)); b=max(b,3.6*(1.0-A/15.0)-abs(q.y-38.0-0.25*A-0.02*A*A)); float gk=smoothstep(-1.2,1.8,b+0.9*(T1.b-0.5))*uGia.w;
        c=mix(c,c*vec3(0.22,0.34,0.44),gk*0.9*(1.0-max(foam,lace))); c+=vec3(0.10,0.62,0.55)*uGlow*gk*(0.10+0.22*smoothstep(3.5,0.0,b))*(0.4+0.9*T1.b); } }
      // rings of light: what you play on the whistle goes out over the water, and what comes back comes in to you
      for(int i=0;i<2;i++){ vec4 R=uRing[i]; if(R.w>0.004){ float rq=length(p-R.xy)-R.z; if(abs(rq)<16.0){ float rk=exp(-rq*rq*0.10)+0.30*exp(-rq*rq*0.014); vec3 rc=i==0?vec3(1.0,0.86,0.55):vec3(0.35,1.0,0.86); c+=rc*rk*R.w*(0.45+0.55*smoothstep(0.35,0.7,T1.b+0.4*max(0.0,h)))*(0.45+0.55*uGlow); } } }
      // the Sleeping Sea by night: the whole sky lies in the water, the river of stars too
      if(uMir>0.01){ vec3 mn=normalize(vec3(n.x*0.10-rp.x*0.10,1.0,n.z*0.10-rp.y*0.10)), rd=reflect(vd,mn); rd.y=max(rd.y,0.02); vec3 mc=mix(uFogC,uSkT,smoothstep(0.0,0.5,rd.y))*0.9; float ba=dot(rd,normalize(vec3(0.62,0.36,-0.70))); float mw=max(0.0,exp(-ba*ba*34.0)-0.02); mc+=vec3(0.19,0.19,0.40)*mw*(0.15+1.1*texture2D(uWv,rd.xz*0.55/(rd.y+0.5)).b);
        vec2 q2=rd.xz/(rd.y+0.35)*70.0, ce=floor(q2); float hs=shs(ce); mc+=vec3(0.95,0.97,1.0)*step(0.955-0.05*mw,hs)*(1.0-smoothstep(0.08,0.36,length(fract(q2)-0.5)))*(0.75+0.35*sin(uT*2.0+hs*40.0)); c=mix(c,mc,uMir*(1.0-0.8*max(foam,lace))*(1.0-sl*0.4)); }
      // the sun on the water: a wide warm road, broken into glints by the chop
      if(uSunA>0.01&&d>8.0){ float sg=uSunA*smoothstep(8.0,46.0,d)*(1.0-0.85*cs); vec3 sn=normalize(vec3(n.x*0.45-rp.x*1.5,1.0,n.z*0.45-rp.y*1.5)); float sp=dot(reflect(vd,sn),uSun);
        if(uStyle<0.5){ float wm=smoothstep(0.90,0.995,sp), gt=smoothstep(0.984,0.988+fwidth(sp),sp+0.004*fz); c=mix(c,mix(uP3,uSunC,0.6),wm*0.34*sg); c=mix(c,mix(uP4,uSunC,0.35)*1.06,gt*(0.75+0.25*step(0.55,T1.b))*0.92*sg*(1.0-0.6*sl)); }
        else if(uStyle<1.5){ c+=vec3(1.0,0.9,0.7)*(0.35*pow(max(sp,0.0),60.0)+0.9*pow(max(sp,0.0),900.0))*uSunA; }
        else { c=mix(c,uP4,step(0.992,sp+0.004*fz)*uSunA); } }
      // the boat's own shadow on the water: sail, mast, hull and him (boat/boat-build.js)
      if(d<90.0&&abs(p.x-uBoat.x)+abs(p.y-uBoat.y)<70.0){ float bs=bigShadow(vW+vec3(rs.x,0.0,rs.y)*2.4*smoothstep(1.5,6.0,length(p-uBoat.xy))); c*=mix(vec3(0.62,0.7,0.79),vec3(1.0),1.0-(1.0-bs)*uSunK*(1.0-smoothstep(40.0,90.0,d))); }
      // the boat stands in her own reflection: every height on her is mirrored towards your eye. Brown hull, pale sail, broken by the chop
      if(uRfl.w>0.01){ vec2 q=p-uBoat.xy, e=uCamP.xz-uBoat.xy; float D=length(e); e/=D; float al=dot(q,e); if(al>-1.0&&al<D-1.0){ float la=dot(q,vec2(e.y,-e.x))/(1.0-max(al,0.0)/D)+(T1.r-0.5)*(2.0+0.5*max(al,0.0))+(texture2D(uWv,p*0.11).r-0.5)*(0.6+0.35*max(al,0.0)), hb=uCamP.y*max(al-1.3,0.0)/(D-al);
        float k0=T1.b-0.5, hu=smoothstep(1.35,1.15,abs(la)*(1.0+0.12*hb))*smoothstep(1.75,1.45,hb+k0)*smoothstep(-0.9,0.4,al), y=(hb-1.6)/7.2, sw=mix(uRfl.x,0.0,y)*0.5, sl2=smoothstep(abs(uRfl.x)*0.5*(1.0-y)+0.35,abs(uRfl.x)*0.5*(1.0-y)+0.15,abs(la-sw))*smoothstep(0.0,0.05,y)*smoothstep(1.02,0.9,y+0.1*k0);
        float wv=texture2D(uWv,vec2(dot(p,vec2(e.y,-e.x))*0.045,dot(p,e)*0.16-uT*0.035)).b, br=smoothstep(0.30+0.030*hb,0.66+0.030*hb,wv)*smoothstep(7.5,1.5,hb)*smoothstep(3.0,9.0,D-al); c=mix(c,c*vec3(0.50,0.36,0.27)+vec3(0.05,0.02,0.0)*uSunA,hu*0.72*uRfl.w); c=mix(c,mix(c,uRfC,0.15),sl2*br*uRfl.w*(1.0-hu)); } }   // (v2.225: a soft breath of her sail near the hull. It lay there in pale slabs)
      // the lantern's pool of light on the water
      if(uLmpK>0.02&&d<60.0){ float lq=length(vW-uLmpP); vec3 lv=(uLmpP-vW)/max(lq,0.1); float gl=pow(max(dot(reflect(vd,n),lv),0.0),5.0); c+=vec3(1.0,0.56,0.22)*uLmpK*(0.03+0.30*max(dot(n,lv),0.0)+1.0*gl)*exp(-lq*0.16)/(1.0+0.05*lq*lq); }
      // the beam of a lighthouse, the lantern of a boat that looks for somebody (render/land.js, NIGHT_GLSL): a strip of lit water, broken by the chop, with the crests in it bright
      if(uBmA.w+uLaA.w>0.0){ vec2 nk=nightLit(vW); if(nk.x+nk.y>0.002){ float cr=smoothstep(0.42,0.62,T1.b), ck=0.55+0.45*smoothstep(0.30,0.55,T2.b); vec3 wl=0.35*c+vec3(0.030,0.075,0.070);
        c+=${NIGHT_C[0]}*nk.x*ck*(wl*1.9+0.16*cr)+${NIGHT_C[1]}*nk.y*ck*(wl*vec3(2.3,1.7,1.0)+vec3(0.055,0.028,0.006)+0.24*cr); } }
      // far water pales into the air
      // (and towards the sun that air is warm)
      float tw=max(vTo,0.0); vec3 fg=uFogC+vec3(0.16,0.11,0.03)*tw*tw*tw*uSunA; c=mix(c,mix(uP3,fg,0.55),0.42*smoothstep(70.0,uFogD*0.65,d));
      c=mix(c,fg,smoothstep(uFogD*0.22,uFogD,d)); gl_FragColor=vec4(c,1.0);
      #include <colorspace_fragment>
    }`
});
const sea = (() => {
  const seg = MOBILE ? 160 : 220,
    g = new THREE.PlaneGeometry(2800, 2800, seg, seg);
  g.rotateX(-Math.PI / 2);
  const P = g.attributes.position,
    ex = 1.8;
  for (let q = 0; q < P.count; q++) {
    const x = P.getX(q) / 1400,
      z = P.getZ(q) / 1400;
    P.setX(q, Math.sign(x) * Math.pow(Math.abs(x), ex) * 1400);
    P.setZ(q, Math.sign(z) * Math.pow(Math.abs(z), ex) * 1400);
  }
  const m = new THREE.Mesh(g, seaMat);
  m.frustumCulled = false;
  // what is the same for every pixel is worked out here, once a picture
  m.onBeforeRender = () => {
    const s = SU.uSun.value,
      p4 = SU.uP4.value,
      sh = SU.uShal.value,
      p3 = SU.uP3.value,
      day = Math.min(1, 0.22 + 2.2 * (0.3 * p3.r + 0.6 * p3.g + 0.1 * p3.b)); // (no glow in the dark or under a storm)
    SU.uL.value.set(s.x, Math.max(s.y, 0.4), s.z).normalize();
    // the glass of a thin wave top with the light behind it, and the deep of a trough
    SU.uGlass.value.setRGB(sh.r * (0.35 + 0.75 * p4.r), sh.g * (0.35 + 0.75 * p4.g), sh.b * (0.35 + 0.75 * p4.b)).multiplyScalar(day).lerp(p3, 0.45);
    SU.uDeep.value.copy(SU.uP0.value).lerp(SU.uP1.value, 0.25).multiplyScalar(0.9);
  };
  scene.add(m);
  return m;
})();
let seaT = 0,
  seaAmp = 1;
let NEAR = [];
// a long or bent island is no disc: what asks for one gets three or four small ones along it (islands/island-shape.js)
const islDiscs = e => {
  const F = e.o.form && e.lab && e.lab.form;
  if (!F) return [e];
  return e.discs || (e.discs = F.discs.map(q => ({ o: { x: e.o.x + q.x, z: e.o.z + q.z, r: q.r, h: e.o.h, land: e.o.land }, topY: e.topY })));
};
const _wo = [0, 0, 0];
// where the water has been pushed to, starting from a point of the flat sea: [sideways x, height, sideways z]
const ROG = { on: false, ox: 0, oz: 0, s: 0, h: 0, ux: 1, uz: 0, w: 26, lw: 150 };
function rogInfo(x, z) {
  const rx = x - ROG.ox,
    rz = z - ROG.oz,
    q = rx * ROG.ux + rz * ROG.uz - ROG.s,
    la = -rx * ROG.uz + rz * ROG.ux,
    env = Math.exp((-la * la) / (ROG.lw * ROG.lw)),
    W = ROG.w;
  const pr = q > 0 ? Math.exp((-q * q) / (W * W * 0.28)) : Math.exp((-q * q) / (W * W)),
    tr = Math.exp(-Math.pow((q - W * 1.15) / (W * 0.8), 2));
  return [q, env, ROG.h * env * (pr - 0.25 * tr)];
}
function rogSync() {
  SU.uRog.value.set(ROG.ox, ROG.oz, ROG.s, ROG.on ? ROG.h : 0);
  SU.uRogD.value.set(ROG.ux, ROG.uz, ROG.w, ROG.lw);
}
function waveAt(x0, z0, o, ch = 1) {
  let ox = 0,
    oy = 0,
    oz = 0;
  for (let i = 0; i < NW; i++) {
    const ph = WV.k[i] * (WV.dx[i] * x0 + WV.dz[i] * z0) - WV.w[i] * seaT,
      g = i === 1 || i === 2 ? 1 + (WV.set || 0) * Math.sin(ph * 0.1428 + 1.3) : 1,
      s = Math.sin(ph),
      h = i > 2 ? ch : 1;
    ox -= WV.dx[i] * WV.d[i] * g * s * h;
    oz -= WV.dz[i] * WV.d[i] * g * s * h;
    oy += WV.a[i] * g * Math.cos(ph) * h;
  }
  if (ROG.on && ROG.h > 0.01) {
    const R = rogInfo(x0, z0),
      lean = R[2] * 0.32 * Math.exp((-R[0] * R[0]) / (ROG.w * ROG.w));
    ox += ROG.ux * lean;
    oz += ROG.uz * lean;
    oy += R[2];
  }
  o[0] = ox;
  o[1] = oy;
  o[2] = oz;
  return o;
}
// (near land the long swell dies, and the short waves, the last three of the six, stand up instead; only right under the shore is it calm: calmAt.c says how much of them)
const calmAt = (x, z) => {
  let sl = 0,
    dI = 9;
  for (let i = 0; i < NEAR.length; i++) {
    const o = NEAR[i].o,
      dx = x - o.x,
      dz = z - o.z;
    const q = Math.sqrt(dx * dx + dz * dz) / o.r,
      k = smooth(1.55, 0.98, q);
    if (k > sl) sl = k;
    if (q < dI) dI = q;
  }
  const c = 1 - 0.66 * sl;
  const q = ((1 + WV.cho * sl) * (1 - 0.8 * smooth(1.1, 0.94, dI))) / c;
  calmAt.c = q + (1 - q) * WV.sf;
  return c;
};
calmAt.c = 1;
// the height of the sea surface at a point (it undoes the sideways push first, so things float exactly on the drawn water)
function seaY(x, z) {
  const c = calmAt(x, z),
    ch = calmAt.c;
  let px = x,
    pz = z;
  waveAt(px, pz, _wo, ch);
  px = x - _wo[0] * c;
  pz = z - _wo[2] * c;
  waveAt(px, pz, _wo, ch);
  px = x - _wo[0] * c;
  pz = z - _wo[2] * c;
  return waveAt(px, pz, _wo, ch)[1] * c;
}
// the same, one correction step fewer (two wave sums, not three): close enough for things that only
// decorate the water (the wake, floating bits, splashes), and a third cheaper
function seaYq(x, z) {
  const c = calmAt(x, z),
    ch = calmAt.c;
  waveAt(x, z, _wo, ch);
  return waveAt(x - _wo[0] * c, z - _wo[2] * c, _wo, ch)[1] * c;
}
// how fast the water itself is moving here (forward on the crests, back in the troughs)
function seaFlow(x, z, o) {
  const c = calmAt(x, z),
    ch = calmAt.c;
  let fx = 0,
    fz = 0;
  for (let i = 0; i < NW; i++) {
    const ph = WV.k[i] * (WV.dx[i] * x + WV.dz[i] * z) - WV.w[i] * seaT,
      q = WV.d[i] * WV.w[i] * Math.cos(ph) * (i > 2 ? ch : 1);
    fx += WV.dx[i] * q;
    fz += WV.dz[i] * q;
  }
  o[0] = fx * c;
  o[1] = fz * c;
  return o;
}
