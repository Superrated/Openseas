// ---------- the sky ----------
const KU = {
  uTop: { value: new THREE.Color() },
  uHor: { value: new THREE.Color() },
  uSun: { value: new THREE.Vector3(0.5, 0.34, -0.8).normalize() },
  uSunA: { value: 1 },
  uStars: { value: 0 },
  uT: { value: 0 },
  uWd: SU.uWd,
  uCover: { value: 0 },
  uMoon: { value: 0 },
  uStorm: { value: 0 },
  uTer: { value: 0 }, // a great storm: the light under the clouds goes out (weather/terror.js)
  uAur: { value: 0 },
  uDayMoon: { value: 0 },
  uGlow: { value: new THREE.Vector4(1, 0.4, 0.2, 0) },
  uPale: { value: 0 },
  uOver: { value: 0 },
  uMilk: { value: 0 },
  uFlash: { value: new THREE.Vector4(0, 1, 0, 0) },
  uStyle: SU.uStyle,
  uSunC: SU.uSunC,
  uGoldK: { value: 0 }
};
SU.uSkT = KU.uTop; // (the water mirrors the sky above it)
// the clouds' noise, worked out once: every texel holds the four corners of its square, so a cloud needs one look instead of
// four sums with a sine in them (a cloud pixel asks for this twelve times and more)
{
  const n = 256,
    A = new Uint8Array(n * n * 4),
    h = (x, y) => {
      const v = Math.sin(((x & 255) > 127 ? (x & 255) - 256 : x & 255) * 127.1 + ((y & 255) > 127 ? (y & 255) - 256 : y & 255) * 311.7) * 43758.5453;
      return Math.round((v - Math.floor(v)) * 255);
    };
  for (let y = 0, q = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      A[q++] = h(x, y);
      A[q++] = h(x + 1, y);
      A[q++] = h(x, y + 1);
      A[q++] = h(x + 1, y + 1);
    }
  const T = new THREE.DataTexture(A, n, n, THREE.RGBAFormat);
  T.minFilter = T.magFilter = THREE.NearestFilter;
  T.needsUpdate = true;
  KU.uNz = { value: T };
}
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(3000, 32, 16),
  new THREE.ShaderMaterial({
    uniforms: KU,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTer; uniform vec3 uSunC; uniform float uGoldK; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform float uSunA; uniform float uStars; uniform float uT; uniform vec2 uWd; uniform float uCover; uniform float uMoon; uniform float uStyle; uniform float uStorm; uniform vec4 uFlash; uniform float uAur; uniform float uDayMoon; uniform vec4 uGlow; uniform float uPale; uniform float uOver; uniform float uMilk; varying vec3 vD;
    float hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    uniform highp sampler2D uNz;
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); vec4 q=texelFetch(uNz,ivec2(i)&255,0); return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y); }
    float fb(vec2 p){ return vn(p)*0.55+vn(p*2.1+3.0)*0.3+vn(p*4.3+7.0)*0.15; }
    void main(){ vec3 d=normalize(vD); float h=max(0.0,d.y); float k=pow(smoothstep(0.0,0.7,h),0.75); if(uStyle>1.5) k=floor(k*3.0+0.5)/3.0; float ce=uStyle<0.5?0.015:(uStyle<1.5?0.16:0.004);
      vec3 c=mix(uHor,uTop,k);
      float s=dot(d,uSun);
      // the sun: a flat disc with two stepped rings of light
      // (at night the same spot is the moon: a small cool disc with one thin halo, no rings)
      float uSA=uSunA*(1.0-uTer); if(uMoon>0.5){ c+=vec3(0.6,0.7,1.0)*0.07*step(0.9955,s)*uSA; c=mix(c,vec3(0.93,0.95,1.0),step(0.9992,s)*min(1.0,uSA*1.9)); } else
      if(uStyle<0.5){ { float s0=max(s,0.0); c+=vec3(1.0,0.86,0.62)*(0.13*pow(s0,16.0)+0.16*pow(s0,90.0))*uSA*(1.0-0.5*uGoldK); } c+=uSunC*uGoldK*(0.26*pow(max(s,0.0),9.0)+0.22*pow(max(s,0.0),60.0))*uSA; c=mix(c,vec3(1.0,0.96,0.82),step(0.9984,s)*uSA); } else if(uStyle<1.5){ c+=vec3(1.0,0.84,0.6)*(0.5*pow(max(s,0.0),14.0)+0.5*pow(max(s,0.0),90.0))*uSA; c=mix(c,vec3(1.0,0.97,0.88),smoothstep(0.9975,0.9992,s)*uSA); } else { c=mix(c,vec3(1.0,0.93,0.74),step(0.994,s)*uSA); }
      // clouds: flat shapes drifting down the wind, lit on the sun side, shaded underneath
      float cm=0.0, ck=1.0-smoothstep(0.75,0.97,uStorm); if(d.y>0.015&&ck>0.0){ float cov=min(0.6,uCover+uOver); vec2 q=d.xz/(d.y+0.16)*1.25+uWd*uT*0.006; vec2 qs=q*vec2(0.9,1.7); float fine=0.10*fb(qs*3.1+11.0), cv=fb(qs)+fine; if(cv>0.614-cov){   // (the rest only where there is a cloud)
        float m=smoothstep(0.615-cov,0.615+ce-cov,cv)*smoothstep(0.015,0.09,d.y)*smoothstep(0.8,0.35,d.y);
        float lit=uStyle>1.5?1.0:smoothstep(0.65-cov*0.6,0.65+ce-cov*0.6,fb(qs+uSun.xz*0.07)+fine+0.05*(d.y-0.2));
        vec3 light=mix(uHor,vec3(1.0),(0.62-0.5*uStars)*clamp(1.0-1.7*cov,0.06,1.0))*mix(vec3(1.0),uSunC,0.6*uGoldK)+vec3(1.0,0.7,0.45)*0.18*pow(max(s,0.0),6.0)*uSunA; vec3 shade=mix(uHor,uTop,0.3)*(1.0-0.35*uStars)*(1.0-1.2*max(cov,0.0)); shade+=uGlow.rgb*uGlow.a*0.55;
        light*=mix(vec3(1.0),vec3(0.5,0.62,0.92),uStars); vec3 cc0=mix(shade,light,lit); float rim=smoothstep(0.655-cov,0.622-cov,cv)*(0.12+0.88*max(s,0.0)*max(s,0.0))*uSunA*(1.0-0.7*uStars); cc0=mix(cc0,mix(vec3(1.0),uSunC,0.7)*1.04,rim*0.75);   // (a bright rim, brightest near the sun)
        c=mix(c,cc0,m*0.92*ck); cm=m; } }   // (at night the clouds are blue, and the stars are behind them)
      // a storm: a rolling deck of bruised cloud with paler rims, a broken strip of light under it on the
      // horizon (warm toward the sun, cold green-white elsewhere), rain hanging in shafts, lightning inside
      if(uStorm>0.02){ float S=uStorm; vec2 rg=normalize(d.xz+vec2(1e-4)); float sd=0.5+0.5*dot(rg,normalize(uSun.xz+vec2(1e-4)));
        if(d.y>-0.02){ vec2 p=d.xz/(max(d.y,0.0)+0.12)*0.8+uWd*uT*0.02; float n1=fb(p*0.7); float n2=fb(p*1.9+n1*1.4+vec2(5.0,1.0)); float rid=1.0-abs(2.0*n2-1.0);
          vec3 base=mix(uTop,vec3(0.035,0.05,0.07),0.55); vec3 rim=mix(uHor,vec3(0.10,0.15,0.18),0.5)*(0.5+0.5*sd);
          float lift=smoothstep(0.3,0.95,rid); if(uStyle<0.5) lift=floor(lift*3.0+0.5)/3.0;
          vec3 cc=mix(base,rim,lift*0.85)*(0.75+0.5*n1)*vec3(0.9,1.0,0.97);
          cc*=1.0-0.5*uTer; c=mix(c,cc,S*0.88*smoothstep(0.035,0.16,d.y)); }
        float yb=d.y-0.03; float band=exp(-yb*yb/0.0011)*smoothstep(-0.012,0.004,d.y);
        if(d.y<0.3){ float gap=smoothstep(0.4,0.75,fb(rg*2.6+vec2(uT*0.004,0.0)));   // (all this hangs low: higher up it is not worked out)
        vec3 gl=mix(vec3(0.55,0.74,0.68),vec3(1.0,0.8,0.5),sd*sd*uSunA)*(1.0-0.78*uTer);
        c=mix(c,gl,S*band*(0.25+0.65*gap));
        float sh=fb(rg*vec2(9.0,9.0)+vec2(d.y*3.0*uWd.x+uT*0.01,d.y*3.0*uWd.y));
        float shaft=smoothstep(0.52,0.78,sh)*smoothstep(0.3,0.06,d.y)*smoothstep(-0.015,0.02,d.y);
        c=mix(c,mix(c,uTop,0.5)*0.6,S*shaft*0.65); }
        if(uFlash.w>0.01){ float fa=max(dot(d,uFlash.xyz),0.0); c+=vec3(0.72,0.78,1.0)*uFlash.w*(pow(fa,24.0)*1.3+pow(fa,4.0)*0.3)*smoothstep(-0.01,0.1,d.y); } }
      // each sea's own sky (render/sea-character.js): a glow low on the horizon (the Ember Sea's fires), a big pale moon
      // hanging in the day sky (the Witch Waters), a sun gone to a pale coin in the fog (the Murk), the northern lights
      if(uGlow.a>0.01){ c+=uGlow.rgb*uGlow.a*0.4*exp(-max(d.y,0.0)*9.0)*smoothstep(-0.02,0.01,d.y); }
      if(uDayMoon>0.01){ vec3 md=normalize(vec3(-0.55,0.24,0.62)); float sm=dot(d,md); float disc=smoothstep(0.99905,0.99925,sm);
        vec3 mu=normalize(cross(vec3(0.0,1.0,0.0),md)), mv=cross(md,mu); vec2 mq=vec2(dot(d,mu),dot(d,mv)); float cr=smoothstep(0.42,0.5,fb(mq*70.0+vec2(3.0,8.0))); c+=vec3(0.75,0.78,0.9)*0.08*smoothstep(0.985,0.999,sm)*uDayMoon; c=mix(c,vec3(0.93,0.93,0.97)*(0.86+0.14*cr),disc*uDayMoon*0.85); }
      if(uPale>0.01){ float sd2=smoothstep(0.9955,0.9975,s)*(1.0-uTer); c=mix(c,vec3(0.97,0.95,0.9),sd2*uPale*0.8); c+=vec3(0.9,0.88,0.82)*0.12*pow(max(s,0.0),40.0)*uPale*(1.0-uTer); }
      if(uAur>0.01&&d.y>0.06){ vec2 rg=normalize(d.xz+vec2(1e-4)); float band=fb(vec2(rg.x*3.0+uT*0.02,rg.y*3.0-uT*0.015)+d.y*1.5); float cur=1.0-abs(2.0*fb(rg*5.0+vec2(uT*0.05,d.y*0.8))-1.0);
        float a=pow(cur,5.0)*smoothstep(0.38,0.7,band)*smoothstep(0.06,0.2,d.y)*smoothstep(0.75,0.35,d.y);
        vec3 ac=mix(vec3(0.15,1.0,0.55),vec3(0.75,0.3,1.0),smoothstep(0.25,0.6,d.y)); c+=ac*a*uAur*(0.7+0.3*sin(uT*0.7+rg.x*6.0)); }
      if(uStars>0.01&&d.y>0.02){ vec2 q2=d.xz/(d.y+0.35)*70.0; vec2 ce=floor(q2); float hs=hsh(ce); c+=vec3(0.9,0.93,1.0)*step(0.975,hs)*(1.0-smoothstep(0.08,0.3,length(fract(q2)-0.5)))*uStars*(1.0-cm)*(0.7+0.3*sin(uT*2.0+hs*40.0)); }
      // the river of stars (brightest over the Sleeping Sea)
      if(uMilk>0.01&&d.y>0.02){ float ba=dot(d,normalize(vec3(0.62,0.36,-0.70))); float mw=max(0.0,exp(-ba*ba*34.0)-0.02); if(mw>0.0){ vec2 mq=d.xz/(d.y+0.5); float mf=fb(mq*4.0+3.0), dk=smoothstep(0.42,0.62,fb(mq*7.0+vec2(9.0,2.0)))*exp(-ba*ba*160.0); c+=vec3(0.20,0.20,0.40)*mw*(0.10+1.5*mf*mf*1.6)*(1.0-0.75*dk)*uMilk*(1.0-cm); vec2 q3=d.xz/(d.y+0.35)*120.0; float h3=hsh(floor(q3)+5.0); c+=vec3(0.95,0.93,1.0)*step(0.93,h3)*mw*(1.0-smoothstep(0.08,0.32,length(fract(q3)-0.5)))*uMilk*(1.0-cm)*0.8; } }
      // a little grain: the fade stays smooth on any screen, and the sky looks painted on paper
      c*=1.0+(hsh(gl_FragCoord.xy)-0.5)*0.030; c+=(hsh(gl_FragCoord.xy+7.0)-0.5)*0.0035;
      gl_FragColor=vec4(c,1.0);
      #include <colorspace_fragment>
    }`
  })
);
sky.frustumCulled = false;
sky.renderOrder = 7; // (after everything solid and the sea: only the sky you can see is worked out, and clouds are the dearest thing there is)
scene.add(sky);
