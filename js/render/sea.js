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
  uIsl: { value: [...Array(8)].map(() => new THREE.Vector4(0, 0, 0, 0)) },
  uCu: { value: [...Array(4)].map(() => new THREE.Vector4(0, 0, 0, 0)) },
  uCuD: { value: [...Array(4)].map(() => new THREE.Vector2(0, 1)) },
  uRog: { value: new THREE.Vector4(0, 0, 0, 0) },
  uRogD: { value: new THREE.Vector4(1, 0, 26, 150) },
  uSet: { value: 0.15 },
  uRain: { value: 0 },
  uFoamT: { value: FOAM_TEX },
  uSunC: { value: new THREE.Color(1, 0.95, 0.85) }
};
// two of the trains always run a little off the wind, so a storm (which feeds them) is a confused, crossing sea.
// (The angles never change while you sail: turning a wave train moves the water everywhere at once, which made the sea jump.)
const WCROSS = [0, 0.55, 0, -0.65, 0.3, 0];
function setWaveDirs() {
  const key = D.sail.windDir;
  if (WV.dirKey === key) return;
  WV.dirKey = key;
  const bw = (-D.sail.windDir * Math.PI) / 180;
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
  const A = [
    (2.8 * smooth(0.6, 1.55, st) + 1.2 * smooth(1.5, 1.95, st)) * (1 - 0.25 * sf),
    0.1 + 3.1 * smooth(0.3, 1.35, st) + 0.8 * smooth(1.4, 1.95, st),
    0.14 + 0.95 * st + 0.7 * sf,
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
const GLW = `uniform vec4 uWk[6]; uniform vec2 uWa[6]; uniform float uT; uniform vec3 uCamP; uniform vec4 uRog; uniform vec4 uRogD; uniform float uSet;
  float setMod(int i,float ph){ return (i==1||i==2)?1.0+uSet*sin(ph*0.1428+1.3):1.0; }
  // the great wave: one ridge travelling along uRogD.xy; steep in front, long behind, a trough running ahead of it
  vec3 rogInfo(vec2 p){ vec2 u=uRogD.xy; vec2 r=p-uRog.xy; float q=dot(r,u)-uRog.z; float la=dot(r,vec2(-u.y,u.x)); float env=exp(-la*la/(uRogD.w*uRogD.w)); float W=uRogD.z;
    float pr=q>0.0?exp(-q*q/(W*W*0.28)):exp(-q*q/(W*W)); float tr=exp(-pow((q-W*1.15)/(W*0.8),2.0)); return vec3(q,env,uRog.w*env*(pr-0.25*tr)); }
  vec3 rogOff(vec2 p){ if(uRog.w<0.01) return vec3(0.0); vec3 R=rogInfo(p); vec2 u=uRogD.xy; float lean=R.z*0.32*exp(-R.x*R.x/(uRogD.z*uRogD.z)); return vec3(u.x*lean,R.z,u.y*lean); }`;
// the sea's character (sea/sea-look.js sets these): shallows colour, each sea's water, a squall, the night glow, the boat
Object.assign(SU, {
  uShal: { value: new THREE.Color(0.36, 0.84, 0.8) },
  uSeaK: { value: new THREE.Vector4() },
  uMz: { value: new THREE.Vector3() },
  uSq: { value: new THREE.Vector4() },
  uSqD: { value: new THREE.Vector2(0, 1) },
  uGlow: { value: 0 },
  uBoat: { value: new THREE.Vector3() }
});
const seaMat = new THREE.ShaderMaterial({
  uniforms: SU,
  vertexShader: `${GLW} uniform vec4 uIsl[8]; varying vec3 vW; varying vec2 vP0; varying float vCal;
    void main(){ vec4 w=modelMatrix*vec4(position,1.0); vec2 p0=w.xz; float sl=0.0; for(int i=0;i<8;i++){ vec4 I=uIsl[i]; if(I.z>0.0){ sl=max(sl,smoothstep(1.55,0.98,length(p0-I.xy)/I.z)); } }
      float cal=1.0-0.82*sl, dist=length(p0-uCamP.xz); vec3 o=vec3(0.0);
      for(int i=0;i<6;i++){ vec4 K=uWk[i]; vec2 A=uWa[i]; float f=1.0-smoothstep(5.0,10.0,dist*K.z/6.2832); float ph=K.z*dot(K.xy,p0)-K.w*uT; float g=setMod(i,ph); float s=sin(ph); o.xz-=K.xy*(A.y*g*s*f); o.y+=A.x*g*cos(ph)*f; }
      o+=rogOff(p0); w.xyz+=o*cal; vW=w.xyz; vP0=p0; vCal=cal; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${GLW} uniform sampler2D uFoamT; uniform vec3 uSunC; uniform float uPoly; uniform float uAmp; uniform float uStorm; uniform float uWs; uniform float uLines; uniform float uFogD; uniform float uStyle; uniform vec3 uP0; uniform vec3 uP1; uniform vec3 uP2; uniform vec3 uP3; uniform vec3 uP4; uniform vec3 uFogC; uniform vec2 uWd; uniform vec3 uSun; uniform float uSunA;
    uniform vec4 uGu[3]; uniform vec4 uIsl[8]; uniform vec4 uCu[4]; uniform vec2 uCuD[4]; uniform float uRain; uniform vec3 uShal; uniform vec4 uSeaK; uniform vec3 uMz; uniform vec4 uSq; uniform vec2 uSqD; uniform float uGlow; uniform vec3 uBoat; varying vec3 vW; varying vec2 vP0; varying float vCal;
    void main(){ vec2 p=vW.xz; float d=length(p-uCamP.xz);
      // the exact shape of the water here: slope, how pinched the crest is, height. Worked out per pixel, so it is smooth however coarse the mesh
      vec2 s2=vec2(0.0); float pin=0.0, hh=0.0, dist0=length(vP0-uCamP.xz);
      for(int i=0;i<6;i++){ vec4 K=uWk[i]; vec2 A=uWa[i]; float f=1.0-smoothstep(5.0,10.0,dist0*K.z/6.2832); float ph=K.z*dot(K.xy,vP0)-K.w*uT; float g=setMod(i,ph); float s=sin(ph), c0=cos(ph); s2+=K.xy*(K.z*A.x*g*s*f); pin+=K.z*A.y*g*c0*f; hh+=A.x*g*c0*f; }
      vec3 RG=vec3(0.0); float rgx=0.0, rgz=0.0; if(uRog.w>0.01){ RG=rogInfo(vP0); rgx=(rogInfo(vP0+vec2(1.5,0.0)).z-rogInfo(vP0-vec2(1.5,0.0)).z)/3.0; rgz=(rogInfo(vP0+vec2(0.0,1.5)).z-rogInfo(vP0-vec2(0.0,1.5)).z)/3.0; s2-=vec2(rgx,rgz); }
      s2*=vCal; pin*=vCal; hh*=vCal; float sl=(1.0-vCal)/0.82;
      vec3 n=normalize(vec3(s2.x,1.0-pin,s2.y)); if(uPoly>0.5){ vec3 fn=normalize(cross(dFdx(vW),dFdy(vW))); if(fn.y<0.0) fn=-fn; n=normalize(mix(n,fn,0.62*smoothstep(6.0,30.0,d)*(1.0-smoothstep(120.0,400.0,d)))); } float h=hh/max(uAmp,0.01);
      vec3 L=normalize(vec3(uSun.x,max(uSun.y,0.4),uSun.z)); vec3 vd=normalize(vW-uCamP); float fres=pow(1.0-max(dot(n,-vd),0.0),3.0);
      float calmK=smoothstep(0.25,1.4,uAmp); float t=clamp(0.46+(1.9+1.1*(1.0-min(1.0,uAmp/4.0)))*(dot(n,L)-L.y)*mix(0.55,1.0,calmK)+0.42*h*mix(0.3,1.0,calmK),0.0,1.0); // two pictures of foam cells slide over each other: they ruffle the tone, draw the web on the water and break up the foam
      vec2 fw1=vP0*0.085+uWd*uT*0.022, fw2=vP0*0.037-uWd.yx*uT*0.011; vec3 T0=texture2D(uFoamT,vP0*0.05-uWd*uT*0.009).rgb; vec3 T1=texture2D(uFoamT,fw1+0.13*(T0.br-0.5)+0.012*sin(vP0.yx*0.6+uT*0.7)).rgb, T2=texture2D(uFoamT,fw2+0.37).rgb;
      t=clamp(t+(0.16*(T1.b+T2.b-1.0)+0.05*(T1.r-0.3))*(1.0-smoothstep(60.0,260.0,d)),0.0,1.0);
      float fw=fwidth(t)*0.9+0.003; vec3 deep=mix(uP0,uP1,0.4); vec3 c;
      if(uStyle<0.5){            // toon: four clean tones, a thin inked edge between them
        c=mix(deep,uP1,smoothstep(0.24-fw,0.24+fw,t)); c=mix(c,uP2,smoothstep(0.5-fw,0.5+fw,t)); c=mix(c,uP3,smoothstep(0.74-fw,0.74+fw,t));
        float ed=min(min(abs(t-0.24),abs(t-0.5)),abs(t-0.74)); c=mix(c,c*0.72,(1.0-smoothstep(0.0,fw*1.6,ed))*uLines*0.55*(1.0-smoothstep(60.0,260.0,d)));
        c=mix(c,mix(uFogC,uP3,0.25),fres*0.34);
      } else if(uStyle<1.5){     // painterly: one soft gradient, light glowing through the crests, the sky lying on the water
        c=mix(deep,uP1,smoothstep(0.05,0.35,t)); c=mix(c,uP2,smoothstep(0.3,0.62,t)); c=mix(c,uP3,smoothstep(0.58,0.95,t));
        c=mix(c,uP3*1.08+vec3(0.0,0.05,0.03),smoothstep(0.25,0.95,h)*0.3); c=mix(c,uFogC,fres*0.6);
      } else {                   // poster: two flat colours and one accent, hard edges
        c=mix(uP1,uP2,smoothstep(0.47-fw,0.47+fw,t)); c=mix(c,uP3,smoothstep(0.8-fw,0.8+fw,t)); c=mix(c,deep,1.0-smoothstep(0.16-fw,0.16+fw,t)); }
      // light shining through the thin tops of the waves when you look towards the sun
      { vec2 lh=normalize(vec2(L.x,L.z)+1e-4), vh=normalize(vd.xz+1e-4); float sss=pow(max(dot(vh,lh),0.0),3.0)*smoothstep(0.25,0.9,h)*uSunA*(1.0-smoothstep(150.0,500.0,d)); c=mix(c,uP3*1.06+vec3(0.0,0.07,0.05),sss*0.32); }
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
      { float dI=9.0; for(int i=0;i<8;i++){ vec4 I=uIsl[i]; if(I.z>0.0) dI=min(dI,length(p-I.xy)/I.z); } c*=mix(1.0,0.84,smoothstep(1.8,4.0,dI)); }
      c=mix(c,mix(uP3,uShal,0.6),sl*0.58);
      // the web of light on the water: thin bright threads in drifting patches, stronger over the shallows
      { float wf=1.0-smoothstep(18.0,120.0,d); if(wf>0.01){ float th=0.012+0.09*smoothstep(0.45,0.8,T2.b), aa=fwidth(T1.r)*0.8+0.01; float web=1.0-smoothstep(th-aa,th+aa,T1.r); float patchK=smoothstep(0.5,0.72,T2.b+0.2*h);
        c=mix(c,mix(uP3,uP4,0.25+0.45*sl),web*wf*(0.36*patchK+0.45*sl)*(1.0-0.7*uStorm)*(1.0-0.75*uSeaK.z)); } }
      // surf: rings of foam rolling in toward every shore
      if(sl>0.55&&sl<0.99){ float rb=fract(sl*5.0-uT*0.3+0.2*sin(p.x*0.07+p.y*0.05)); float brk=smoothstep(-0.2,0.4,sin(p.x*0.21+sin(p.y*0.17)*2.0)*sin(p.y*0.19+uT*0.2)); c=mix(c,uP4,(1.0-smoothstep(0.0,0.06,abs(rb-0.5)))*smoothstep(0.55,0.8,sl)*smoothstep(0.99,0.9,sl)*brk*0.7); }
      // cloud shadows drifting across the water with the wind
      { vec2 cq=(p-uWd*uT*5.0)*0.0035; float cs=sin(cq.x*3.1+sin(cq.y*2.3)*1.7)*sin(cq.y*2.7+sin(cq.x*1.9)*1.5); c*=1.0-0.13*smoothstep(0.35,0.42,cs)*uSunA; }
      float nr=1.0-smoothstep(50.0,190.0,d);
      // whitecaps: foam breaks out where a crest pinches, and drifts in the wind
      vec2 wa=vec2(dot(vP0,uWd),dot(vP0,vec2(-uWd.y,uWd.x)));
      // (far off, in the haze, it is skipped: the fog would hide it anyway)
      float nz=0.0, fz=0.0, foam=0.0, lace=0.0;
      if(d<450.0){ float farF=1.0-smoothstep(300.0,450.0,d);
        nz=sin(wa.x*0.16-uT*0.35+sin(wa.y*0.31)*1.6)*sin(wa.y*0.34+sin(wa.x*0.11-uT*0.3)*1.9);
        fz=sin(wa.x*1.3+sin(wa.y*0.9+uT*0.4)*1.7)*sin(wa.y*1.7-uT*0.7+sin(wa.x*0.6)*1.4);
        float jj=(1.0-pin)+0.10*nz+0.05*fz; float fe=uStyle>0.5&&uStyle<1.5?0.09:0.012;
        float ft=0.5+0.16*uStorm-0.12*smoothstep(0.4,1.0,uStorm)+0.07*smoothstep(0.55,1.15,uWs)-0.09*(1.0-smoothstep(0.12,0.4,uWs)); foam=(1.0-smoothstep(ft-fe,ft+fe,jj))*(1.0-sl)*farF;
        lace=(1.0-smoothstep(ft+0.1-fe,ft+0.1+fe*2.0,jj+0.22*fz))*smoothstep(-0.2,0.5,h)*(1.0-sl)*0.55*farF; }   // thin lacy foam left behind the crest
      // the solid crest crumbles into cells at its tail, and the lace is the cells' own edges
      if(d<160.0&&max(foam,lace)>0.01){ vec3 Tf=textureLod(uFoamT,vP0*0.13+uWd*uT*0.02,log2(1.0+d*0.06)).rgb; float nk=1.0-smoothstep(40.0,160.0,d); float ce2=1.0-smoothstep(0.05,0.17,Tf.r); foam*=mix(1.0,smoothstep(0.1,0.3,Tf.b+0.5*ce2),nk); lace*=mix(0.6,0.25+1.3*ce2,nk); }
      c=mix(c,uP4,clamp(max(foam,lace),0.0,1.0)*(1.0-0.6*uSeaK.z));
      // in a storm the wind tears the foam into long streaks
      // a fresh breeze lays long foam streaks down the wind too, not only a storm
      float stK=max(uStorm,0.55*smoothstep(0.7,1.25,uWs));
      if(stK>0.02){ float sk=smoothstep(0.86,0.97,sin(wa.y*0.8+sin(wa.x*0.045+uT*0.2)*2.4))*smoothstep(0.2,0.8,sin(wa.x*0.11-uT*0.45+wa.y*0.3)*0.5+0.5); sk*=mix(1.0,1.0-smoothstep(0.06,0.2,texture2D(uFoamT,vec2(wa.x*0.05,wa.y*0.16)).r),nr); c=mix(c,uP4,sk*stK*0.55*(1.0-sl)); }
      // a flat calm: the water goes glassy and holds the sky
      { float calm=1.0-smoothstep(0.08,0.3,uWs); if(calm>0.01){ c=mix(c,mix(uP3,uFogC,0.5),calm*0.35*(0.35+0.65*fres)); } }
      // each sea's own water
      if(uSeaK.x>0.01){ vec2 sc=vP0*0.35; vec2 si=floor(sc); float hs=fract(sin(dot(si,vec2(27.1,61.7)))*43758.5); vec2 sp=fract(sc)-0.5-0.3*vec2(fract(hs*5.3)-0.5,fract(hs*9.1)-0.5); float fl=1.0-smoothstep(0.1,0.15,length(sp)*(0.8+hs)); c=mix(c,uP4*0.97,fl*step(0.55,hs)*uSeaK.x*0.8*(1.0-sl)); }
      if(uSeaK.y>0.01){ c=mix(c,c*vec3(1.25,0.85,0.7)+vec3(0.08,0.02,0.0),uSeaK.y*0.45*(1.0-smoothstep(0.1,0.5,t))); }
      if(uSeaK.z>0.01){ float oil=sin(vP0.x*0.05+sin(vP0.y*0.04+uT*0.05)*3.0)*sin(vP0.y*0.06+uT*0.03); vec3 ir=0.5+0.5*cos(6.2832*(oil*0.6+vec3(0.0,0.33,0.67))); c=mix(c,c*0.8,uSeaK.z*0.35); c=mix(c,ir*0.6+c*0.4,uSeaK.z*0.22*(0.3+fres)*smoothstep(0.2,0.9,abs(oil))); }
      if(uSeaK.w>0.01){ vec2 rq=p-uMz.xy; float sw=sin(atan(rq.y,rq.x)*3.0+length(rq)*0.025-uT*0.6); c=mix(c,uP4,uSeaK.w*0.4*smoothstep(0.9,0.98,sw)*(1.0-sl)); }
      // a squall: a dark band of rough water marching down the wind
      if(uSq.w>0.01){ float q=dot(p-uSq.xy,uSqD); float band=smoothstep(uSq.z,uSq.z*0.55,abs(q)); float edge=1.0-smoothstep(0.0,25.0,abs(q-uSq.z*0.75)); c=mix(c,c*vec3(0.6,0.66,0.7),band*uSq.w*0.65); c=mix(c,uP4,edge*uSq.w*0.35*smoothstep(0.3,0.9,sin(dot(p,vec2(-uSqD.y,uSqD.x))*0.3+uT*3.0)*0.5+0.5)); }
      // gusts: dark hatched patches coming down the wind
      // (cat's paws: darker, roughened water with glittering ripples racing across it, and a bright ruffled edge)
      for(int i=0;i<3;i++){ vec4 G=uGu[i]; if(G.w>0.001){ float gl=length(p-G.xy)/G.z; float g=smoothstep(1.0,0.72,gl)*G.w; float hx=abs(fract(wa.y*0.55+wa.x*0.2)-0.5); c=mix(c,mix(uP0,c,smoothstep(0.14,0.22,hx)),g*0.85);
        float rp=sin(dot(p,vec2(1.3,0.7))*1.9+uT*7.0)*sin(dot(p,vec2(-0.6,1.1))*2.3-uT*6.0); c=mix(c,uP4,smoothstep(0.7,0.95,rp)*g*0.4*(1.0-sl));
        float ed=smoothstep(0.8,0.95,gl)*smoothstep(1.08,0.95,gl)*G.w; c=mix(c,uP3,ed*0.35*smoothstep(0.3,0.8,sin(dot(p,vec2(0.9,-0.4))*1.2+uT*4.0)*0.5+0.5)); } }
      // at night the water glows where it is stirred: foam, surf, around the boat; and jellyfish pulse below
      if(uGlow>0.01){ vec3 gc=vec3(0.25,1.0,0.85); c+=gc*max(foam,lace)*uGlow*0.5*nr; c+=gc*smoothstep(0.55,0.8,sl)*smoothstep(0.99,0.9,sl)*uGlow*0.18;
        float bd=length(p-uBoat.xy); if(bd<14.0){ vec2 gq=p*2.6, gi=floor(gq); float hb=fract(sin(dot(gi,vec2(41.3,17.9)))*43758.5); float gr=length(fract(gq)-0.5-0.28*vec2(sin(hb*91.0),cos(hb*57.0))); c+=gc*step(0.8,hb)*(1.0-smoothstep(0.05,0.2,gr))*(0.5+0.5*sin(uT*6.0+hb*40.0))*uGlow*uBoat.z*smoothstep(14.0,2.0,bd)*0.9; }
        if(d<140.0){ vec2 jc=vP0*0.06; vec2 ji=floor(jc); float hj=fract(sin(dot(ji,vec2(12.7,47.1)))*43758.5); if(hj>0.82){ vec2 jp=ji+0.5+0.3*vec2(sin(uT*0.2+hj*9.0),cos(uT*0.17+hj*7.0)); float jl=length(jc-jp); c+=vec3(0.4,0.7,1.0)*(1.0-smoothstep(0.03,0.09,jl))*(0.6+0.4*sin(uT*1.5+hj*20.0))*uGlow*0.7*(1.0-smoothstep(60.0,140.0,d)); } } }
      // currents: pale dashes sliding the way the water goes
      if(d<400.0) for(int i=0;i<4;i++){ vec4 K=uCu[i]; if(K.z>0.0){ vec2 q=p-K.xy; float k=smoothstep(1.0,0.6,length(q)/K.z); if(k>0.0){ vec2 dd=uCuD[i]; float al=dot(q,dd), ac=dot(q,vec2(-dd.y,dd.x));
        float st=1.0-smoothstep(0.03,0.07,abs(fract(ac*0.09)-0.5)); float da=smoothstep(0.35,0.5,fract(al*0.045-uT*K.w*0.12+floor(ac*0.09)*0.37)); c=mix(c,uP3,st*da*k*0.7*nr+st*da*k*0.2); } } }
      // the sun on the water: a bright road, broken into glints
      if(uSunA>0.01){ float sp=dot(reflect(vd,normalize(vec3(n.x*0.6,1.0,n.z*0.6))),uSun);
        if(uStyle<0.5){ vec2 sh2=normalize(uSun.xz+1e-4), vh2=normalize(vd.xz+1e-4); float road=pow(max(dot(vh2,sh2),0.0),mix(60.0,14.0,clamp(uSun.y*1.6,0.0,1.0)));
          c=mix(c,mix(uP3,uSunC,0.75),(smoothstep(0.97,0.999,sp)*0.16+road*0.3*smoothstep(20.0,300.0,d))*uSunA);
          if(d<520.0&&(road>0.03||sp>0.985)){ float lq=log2(1.0+d*0.12); float gl2=textureLod(uFoamT,vP0*0.33+uT*vec2(0.03,-0.021),lq).g*textureLod(uFoamT,vP0*0.27-uT*vec2(0.024,0.031)+0.5,lq).g; float gk=smoothstep(0.33,0.38,gl2+0.17*road*smoothstep(4.0,70.0,d)+0.1*(sp-0.9));
          c=mix(c,mix(uP4,uSunC,0.55),gk*clamp(road*1.5+smoothstep(0.985,1.0,sp),0.0,1.0)*(1.0-smoothstep(250.0,520.0,d))*uSunA*(1.0-0.6*sl)); } }
        else if(uStyle<1.5){ c+=vec3(1.0,0.9,0.7)*(0.35*pow(max(sp,0.0),60.0)+0.9*pow(max(sp,0.0),900.0))*uSunA; }
        else { c=mix(c,uP4,step(0.992,sp+0.004*fz)*uSunA); } }
      // far water pales into the air
      c=mix(c,mix(uP3,uFogC,0.55),0.42*smoothstep(70.0,uFogD*0.65,d));
      { float ts=pow(max(dot(normalize(vd.xz+1e-4),normalize(uSun.xz+1e-4)),0.0),8.0)*uSunA; vec3 air=mix(uFogC,uSunC,0.3*ts); c=mix(c,air,smoothstep(uFogD*0.22,uFogD,d)); } gl_FragColor=vec4(c,1.0);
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
  scene.add(m);
  return m;
})();
let seaT = 0,
  seaAmp = 1;
let NEAR = [];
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
function waveAt(x0, z0, o) {
  let ox = 0,
    oy = 0,
    oz = 0;
  for (let i = 0; i < NW; i++) {
    const ph = WV.k[i] * (WV.dx[i] * x0 + WV.dz[i] * z0) - WV.w[i] * seaT,
      g = i === 1 || i === 2 ? 1 + (WV.set || 0) * Math.sin(ph * 0.1428 + 1.3) : 1,
      s = Math.sin(ph);
    ox -= WV.dx[i] * WV.d[i] * g * s;
    oz -= WV.dz[i] * WV.d[i] * g * s;
    oy += WV.a[i] * g * Math.cos(ph);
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
const calmAt = (x, z) => {
  let sl = 0;
  for (let i = 0; i < NEAR.length; i++) {
    const o = NEAR[i].o,
      dx = x - o.x,
      dz = z - o.z;
    const k = smooth(1.55, 0.98, Math.sqrt(dx * dx + dz * dz) / o.r);
    if (k > sl) sl = k;
  }
  return 1 - 0.82 * sl;
};
// the height of the sea surface at a point (it undoes the sideways push first, so things float exactly on the drawn water)
function seaY(x, z) {
  const c = calmAt(x, z);
  let px = x,
    pz = z;
  waveAt(px, pz, _wo);
  px = x - _wo[0] * c;
  pz = z - _wo[2] * c;
  waveAt(px, pz, _wo);
  px = x - _wo[0] * c;
  pz = z - _wo[2] * c;
  return waveAt(px, pz, _wo)[1] * c;
}
// the same, one correction step fewer (two wave sums, not three): close enough for things that only
// decorate the water (the wake, floating bits, splashes), and a third cheaper
function seaYq(x, z) {
  const c = calmAt(x, z);
  waveAt(x, z, _wo);
  return waveAt(x - _wo[0] * c, z - _wo[2] * c, _wo)[1] * c;
}
// how fast the water itself is moving here (forward on the crests, back in the troughs)
function seaFlow(x, z, o) {
  const c = calmAt(x, z);
  let fx = 0,
    fz = 0;
  for (let i = 0; i < NW; i++) {
    const ph = WV.k[i] * (WV.dx[i] * x + WV.dz[i] * z) - WV.w[i] * seaT,
      q = WV.d[i] * WV.w[i] * Math.cos(ph);
    fx += WV.dx[i] * q;
    fz += WV.dz[i] * q;
  }
  o[0] = fx * c;
  o[1] = fz * c;
  return o;
}
