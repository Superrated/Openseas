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
  uFgUp: { value: 0 },
  uOver: { value: 0 },
  uMilk: { value: 0 },
  uFlash: { value: new THREE.Vector4(0, 1, 0, 0) },
  uStyle: SU.uStyle,
  uSunC: SU.uSunC,
  uGoldK: { value: 0 },
  uMack: { value: 0 }, // how much of a mackerel sky there is (render/fresh-look.js)
  uWvS: { value: WAVE_TEX }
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
    fragmentShader: `uniform float uMack; uniform sampler2D uWvS; uniform float uTer; uniform vec3 uSunC; uniform float uGoldK; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform float uSunA; uniform float uStars; uniform float uT; uniform vec2 uWd; uniform float uCover; uniform float uMoon; uniform float uStyle; uniform float uStorm; uniform vec4 uFlash; uniform float uAur; uniform float uDayMoon; uniform vec4 uGlow; uniform float uPale; uniform float uFgUp; uniform float uOver; uniform float uMilk; varying vec3 vD;
    float hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    uniform highp sampler2D uNz;
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); vec4 q=texelFetch(uNz,ivec2(i)&255,0); return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y); }
    float fb(vec2 p){ return vn(p)*0.55+vn(p*2.1+3.0)*0.3+vn(p*4.3+7.0)*0.15; }
    void main(){ vec3 d=normalize(vD); float h=max(0.0,d.y); float k=pow(smoothstep(0.0,0.7,h),0.75); if(uStyle>1.5) k=floor(k*3.0+0.5)/3.0; float ce=uStyle<0.5?0.015:(uStyle<1.5?0.16:0.004);
      vec3 c=mix(uHor,uTop,k);
      // halfway up a fair sky is not grey: it keeps its blue; and there is a breath of warm air just over the water
      float fair=uSunA*(1.0-uStars)*(1.0-uGoldK)*(1.0-uStorm); c+=4.0*k*(1.0-k)*vec3(-0.085,0.030,0.115)*fair; c+=vec3(0.155,0.045,-0.055)*exp(-h*9.0)*fair;
      float s=dot(d,uSun);
      // the sun: a flat disc with two stepped rings of light
      // (at night the same spot is the moon: a small cool disc with one thin halo, no rings)
      float uSA=uSunA*(1.0-uTer); if(uMoon>0.5){ c+=vec3(0.6,0.7,1.0)*0.07*step(0.9955,s)*uSA; c=mix(c,vec3(0.93,0.95,1.0),step(0.9992,s)*min(1.0,uSA*1.9)); } else
      if(uStyle<0.5){ { float s0=max(s,0.0); c+=vec3(1.0,0.86,0.62)*(0.11*pow(s0,3.5)+0.13*pow(s0,16.0)+0.16*pow(s0,90.0))*uSA*(1.0-0.5*uGoldK); } c+=uSunC*uGoldK*(0.26*pow(max(s,0.0),9.0)+0.22*pow(max(s,0.0),60.0))*uSA; c=mix(c,vec3(1.0,0.96,0.82),step(0.9984,s)*uSA); } else if(uStyle<1.5){ c+=vec3(1.0,0.84,0.6)*(0.5*pow(max(s,0.0),14.0)+0.5*pow(max(s,0.0),90.0))*uSA; c=mix(c,vec3(1.0,0.97,0.88),smoothstep(0.9975,0.9992,s)*uSA); } else { c=mix(c,vec3(1.0,0.93,0.74),step(0.994,s)*uSA); }
      // high up: thin feathers of ice combed by the wind (the great clouds are models: render/clouds.js)
      float cm=0.0, ck=(1.0-smoothstep(0.75,0.97,uStorm))*(1.0-uFgUp), cov=clamp(uCover+uOver,0.0,0.6);
      // (they come in fields, with clear sky between them; where there are none nothing is worked out)
      vec2 cq=d.xz/(max(d.y,0.0)+0.24)+uWd*uT*0.003; float cf=d.y>0.05&&ck>0.0?smoothstep(0.42,0.80,vn(cq*0.62+uWd*uT*0.002+13.0)):0.0;
      if(cf>0.01){ vec2 q=cq, ws=normalize(uWd+vec2(0.02,0.01)); vec2 qs=vec2(dot(q,ws),dot(q,vec2(-ws.y,ws.x))); float be=vn(qs*0.9+4.0); qs.y+=0.45*be;
        float f1=vn(qs*vec2(1.5,9.0))*0.5+vn(qs*vec2(3.4,23.0)+5.0)*0.3+vn(qs*vec2(7.0,51.0)+9.0)*0.2; float m=smoothstep(0.40,0.92,f1*(0.35+1.05*be)+0.12)*smoothstep(0.05,0.30,d.y)*smoothstep(1.0,0.55,d.y);
        vec3 ci=mix(mix(uHor,vec3(1.0),0.7),uSunC*vec3(1.05,0.86,0.84),0.8*uGoldK)*mix(vec3(1.0),vec3(0.34,0.40,0.60),uStars); ci+=uSunC*0.25*pow(max(s,0.0),8.0)*uSunA;
        m*=0.36*ck*(1.0-0.55*uStars)*cf; c=mix(c,ci,m); cm=m; }
      // a mackerel sky: fields of small torn plates of cloud, each with a side in the sun and a cool underside. Some mornings, and most golden hours
      if(uMack>0.02&&d.y>0.07&&ck>0.0){ vec2 q=d.xz/(d.y+0.20)*0.42+uWd*uT*0.0012; float fm=smoothstep(0.42-0.14*uGoldK,0.78-0.14*uGoldK,vn(q*1.15+31.0)*0.72+vn(q*2.7+5.0)*0.28)*smoothstep(0.07,0.20,d.y); if(fm>0.01){ vec2 w=q*vec2(0.55,1.05)+0.030*vec2(vn(q*5.0),vn(q*5.0+9.0)), so=normalize(uSun.xz+1e-3)*0.011;
        float A1=texture2D(uWvS,w).b, A2=texture2D(uWvS,w*2.7+0.3).b, F=0.68*A1+0.32*A2, G=0.68*texture2D(uWvS,w+so).b+0.32*A2, th=0.80-0.46*fm, pl=smoothstep(th,th+0.16,F), li=clamp(0.55+(F-G)*5.0,0.0,1.0);
        vec3 hi=mix(vec3(1.0,0.985,0.95),uSunC*vec3(1.06,0.98,0.90),0.9*uGoldK), lo=mix(mix(uTop,uHor,0.62),mix(uTop,vec3(0.78,0.50,0.62),0.62),uGoldK); hi=mix(hi,uTop*1.6+0.12,uStars); lo=mix(lo,uTop*1.15+0.02,uStars);
        vec3 pc=mix(lo,hi,smoothstep(0.25,0.75,li)); pc+=uSunC*0.35*pow(max(s,0.0),10.0)*uSunA; c=mix(c,pc,pl*smoothstep(0.0,0.35,fm)*0.86*uMack*(1.0-0.55*uStars)); cm=max(cm,pl*fm*uMack); } }
      // a grey lid over everything, when it is overcast: soft and broad, darker in its folds
      if(cov>0.03&&ck>0.0){ vec2 q=d.xz/(max(d.y,0.0)+0.2)*0.8+uWd*uT*0.006; float f2=fb(q*vec2(1.0,1.6)); float lid=smoothstep(0.03,0.42,cov)*smoothstep(0.0,0.12,d.y)*(0.55+0.45*smoothstep(0.62-cov,0.70-0.6*cov,f2)); vec3 g1=mix(uHor,uTop,0.35)*(1.0-0.9*cov)+uGlow.rgb*uGlow.a*0.4, g2=mix(uHor,vec3(1.0),0.25*(1.0-uStars))*(1.0-0.35*cov); c=mix(c,mix(g1,g2,smoothstep(0.35,0.75,f2)),lid*0.9*ck); cm=max(cm,lid*ck); }
      // a low sun sends its fingers up between the clouds
      if(uGoldK>0.02&&s>0.3&&uMoon<0.5){ vec3 su=normalize(cross(vec3(0.0,1.0,0.0),uSun)), sv=cross(uSun,su); float an=atan(dot(d,su),dot(d,sv)); float ry=vn(vec2(an*4.0+20.0,uT*0.05))*vn(vec2(an*9.5+40.0,uT*0.08+7.0)); c+=uSunC*smoothstep(0.16,0.62,ry)*smoothstep(0.30,0.97,s)*(1.0-0.6*smoothstep(0.97,1.0,s))*uGoldK*uSA*0.20*(1.0-cov*1.5); }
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
      // (the Murk: the fog goes up as far as you can see, thinner overhead; the sun and the moon come through it)
      if(uFgUp>0.01){ float fz=smoothstep(0.50,0.02,d.y+0.05*(vn(d.xz*3.0+uT*0.02)-0.5)); vec3 fw=uHor+vec3(0.30,0.20,0.05)*pow(max(s,0.0),7.0)*uSA*(1.0-uMoon); c=mix(c,fw,fz*uFgUp*(1.0-0.75*smoothstep(0.994,0.998,s)*uSA)); }
      if(uAur>0.01&&d.y>0.06){ vec2 rg=normalize(d.xz+vec2(1e-4)); float band=fb(vec2(rg.x*3.0+uT*0.02,rg.y*3.0-uT*0.015)+d.y*1.5); float cur=1.0-abs(2.0*fb(rg*5.0+vec2(uT*0.05,d.y*0.8))-1.0);
        float a=pow(cur,5.0)*smoothstep(0.38,0.7,band)*smoothstep(0.06,0.2,d.y)*smoothstep(0.75,0.35,d.y);
        vec3 ac=mix(vec3(0.15,1.0,0.55),vec3(0.75,0.3,1.0),smoothstep(0.25,0.6,d.y)); c+=ac*a*uAur*(0.7+0.3*sin(uT*0.7+rg.x*6.0)); }
      if(uStars>0.01&&d.y>0.02){ vec2 q2=d.xz/(d.y+0.35)*70.0; vec2 ce=floor(q2); float hs=hsh(ce); c+=vec3(0.9,0.93,1.0)*step(0.975,hs)*(1.0-smoothstep(0.08,0.3,length(fract(q2)-0.5)))*uStars*(1.0-0.75*uFgUp)*(1.0-cm)*(0.7+0.3*sin(uT*2.0+hs*40.0)); }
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
