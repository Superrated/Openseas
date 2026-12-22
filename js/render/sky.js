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
  uAur: { value: 0 },
  uDayMoon: { value: 0 },
  uGlow: { value: new THREE.Vector4(1, 0.4, 0.2, 0) },
  uPale: { value: 0 },
  uOver: { value: 0 },
  uFlash: { value: new THREE.Vector4(0, 1, 0, 0) },
  uStyle: SU.uStyle,
  uSunC: SU.uSunC
};
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(3000, 32, 16),
  new THREE.ShaderMaterial({
    uniforms: KU,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uSunC; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform float uSunA; uniform float uStars; uniform float uT; uniform vec2 uWd; uniform float uCover; uniform float uMoon; uniform float uStyle; uniform float uStorm; uniform vec4 uFlash; uniform float uAur; uniform float uDayMoon; uniform vec4 uGlow; uniform float uPale; uniform float uOver; varying vec3 vD;
    float hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hsh(i),hsh(i+vec2(1.0,0.0)),f.x),mix(hsh(i+vec2(0.0,1.0)),hsh(i+vec2(1.0,1.0)),f.x),f.y); }
    float fb(vec2 p){ return vn(p)*0.55+vn(p*2.1+3.0)*0.3+vn(p*4.3+7.0)*0.15; }
    void main(){ vec3 d=normalize(vD); float h=max(0.0,d.y); float k=pow(smoothstep(0.0,0.7,h),0.75); if(uStyle<0.5) k=mix(k,floor(k*7.0+0.5)/7.0,0.55); else if(uStyle>1.5) k=floor(k*3.0+0.5)/3.0; float ce=uStyle<0.5?0.015:(uStyle<1.5?0.16:0.004);
      vec3 c=mix(uHor,uTop,k);
      float s=dot(d,uSun);
      // the sun: a flat disc with two stepped rings of light
      // (at night the same spot is the moon: a small cool disc with one thin halo, no rings)
      if(uMoon>0.5){ c+=vec3(0.6,0.7,1.0)*0.07*step(0.9955,s)*uSunA; c=mix(c,vec3(0.93,0.95,1.0),step(0.9992,s)*min(1.0,uSunA*1.9)); } else
      if(uStyle<0.5){ c+=uSunC*(0.05*step(0.955,s)+0.09*step(0.985,s)+0.26*pow(max(s,0.0),9.0)+0.22*pow(max(s,0.0),60.0))*uSunA; c=mix(c,mix(uSunC,vec3(1.0),0.6),smoothstep(0.9982,0.9985,s)*uSunA); } else if(uStyle<1.5){ c+=vec3(1.0,0.84,0.6)*(0.5*pow(max(s,0.0),14.0)+0.5*pow(max(s,0.0),90.0))*uSunA; c=mix(c,vec3(1.0,0.97,0.88),smoothstep(0.9975,0.9992,s)*uSunA); } else { c=mix(c,vec3(1.0,0.93,0.74),step(0.994,s)*uSunA); }
      // clouds: flat shapes drifting down the wind, lit on the sun side, shaded underneath
      if(d.y>0.015){ float cov=min(0.6,uCover+uOver); vec2 q=d.xz/(d.y+0.16)*1.25+uWd*uT*0.006; vec2 qs=q*vec2(0.9,1.7); float cv=fb(qs)+0.10*fb(qs*3.1+11.0)+0.06*(abs(2.0*vn(qs*5.3+4.0)-1.0)-0.4);
        float m=smoothstep(0.615-cov,0.615+ce-cov,cv)*smoothstep(0.015,0.09,d.y)*smoothstep(0.8,0.35,d.y);
        float lit=uStyle>1.5?1.0:smoothstep(0.65-cov*0.6,0.65+ce-cov*0.6,fb(qs+uSun.xz*0.07)+0.10*fb(qs*3.1+11.0)+0.05*(d.y-0.2));
        vec3 light=mix(uHor,vec3(1.0),(0.62-0.5*uStars)*clamp(1.0-1.7*cov,0.06,1.0))*mix(vec3(1.0),uSunC,0.6)+uSunC*0.16*pow(max(s,0.0),6.0)*uSunA; vec3 shade=mix(uHor,uTop,0.3)*(1.0-0.35*uStars)*(1.0-1.2*max(cov,0.0)); shade+=uGlow.rgb*uGlow.a*0.55;
        c=mix(c,mix(shade,light,lit),m*0.92); }
      // a bank of tall fair-weather cloud standing on the horizon: three rows of round heads, each lit from the sun's
      // side, their feet lost in the haze (circles, not noise: rounder, and cheaper to work out)
      if(d.y>0.0&&d.y<0.26&&uStorm<0.9&&uStyle<1.5){ float u=atan(d.z,d.x)/6.2831853+0.5+uT*0.00012; float hit=0.0, l2=0.0, dep=0.0;
        vec2 rg=normalize(d.xz+vec2(1e-4)), sr=normalize(uSun.xz+vec2(1e-4)); float sx=clamp((sr.y*rg.x-sr.x*rg.y)*2.0,-1.0,1.0);
        for(int L=0;L<3;L++){ float fl=float(L), N=L==0?56.0:(L==1?84.0:128.0); float w=6.2831853/N, cu=u*N, ci=floor(cu);
          for(int k=-1;k<=1;k++){ float id=ci+float(k), wi=mod(id,N), hs=hsh(vec2(wi,fl*17.0+3.0)), hb=hsh(vec2(wi+9.0,fl*5.0)); float a=(wi+0.5)/N*6.2831853;
            float cl=smoothstep(0.05,0.95,0.42*sin(a*3.0+1.0)+0.34*sin(a*5.0+4.2)+0.24*sin(a*11.0+fl)+0.14); if(cl<0.02) continue;
            float r=w*(0.7+0.5*hb)*sqrt(cl), cy=cl*(0.135-0.042*fl)*(0.5+0.5*hs); vec2 q=vec2((cu-id-0.5-0.3*(hb-0.5))*w,d.y-cy);
            float inside=q.y>0.0?length(q)-r:abs(q.x)-r; float m2=smoothstep(0.0015,-0.0015,inside);
            if(m2>0.0){ vec2 o=q-vec2(sx*0.3,0.34)*r; float lt=smoothstep(0.86*r+0.002,0.86*r-0.002,length(o)); float md2=smoothstep(1.35*r+0.002,1.35*r-0.002,length(o)); l2=mix(l2,0.62*lt+0.38*md2,m2); hit=max(hit,m2); } } }
        if(hit>0.0){ vec3 lc=mix(uHor,mix(vec3(1.0),uSunC,0.5),0.94-0.78*uStars), sc=mix(uHor,uTop,0.36); vec3 bc=mix(sc,lc,l2); bc=mix(uHor,bc,smoothstep(0.0,0.1,d.y)*0.95);
          c=mix(c,bc,hit*(1.0-uStorm)*(1.0-0.8*uStars)*(1.0-smoothstep(0.35,0.6,uCover+uOver))); } }
      // a storm: a rolling deck of bruised cloud with paler rims, a broken strip of light under it on the
      // horizon (warm toward the sun, cold green-white elsewhere), rain hanging in shafts, lightning inside
      if(uStorm>0.02){ float S=uStorm; vec2 rg=normalize(d.xz+vec2(1e-4)); float sd=0.5+0.5*dot(rg,normalize(uSun.xz+vec2(1e-4)));
        if(d.y>-0.02){ vec2 p=d.xz/(max(d.y,0.0)+0.12)*0.8+uWd*uT*0.02; float n1=fb(p*0.7); float n2=fb(p*1.9+n1*1.4+vec2(5.0,1.0)); float rid=1.0-abs(2.0*n2-1.0);
          vec3 base=mix(uTop,vec3(0.035,0.05,0.07),0.55); vec3 rim=mix(uHor,vec3(0.10,0.15,0.18),0.5)*(0.5+0.5*sd);
          float lift=smoothstep(0.3,0.95,rid); if(uStyle<0.5) lift=floor(lift*3.0+0.5)/3.0;
          vec3 cc=mix(base,rim,lift*0.85)*(0.75+0.5*n1)*vec3(0.9,1.0,0.97);
          c=mix(c,cc,S*0.88*smoothstep(0.035,0.16,d.y)); }
        float gap=smoothstep(0.4,0.75,fb(rg*2.6+vec2(uT*0.004,0.0))); float yb=d.y-0.03; float band=exp(-yb*yb/0.0011)*smoothstep(-0.012,0.004,d.y);
        vec3 gl=mix(vec3(0.55,0.74,0.68),vec3(1.0,0.8,0.5),sd*sd*uSunA);
        c=mix(c,gl,S*band*(0.25+0.65*gap));
        float sh=fb(rg*vec2(9.0,9.0)+vec2(d.y*3.0*uWd.x+uT*0.01,d.y*3.0*uWd.y));
        float shaft=smoothstep(0.52,0.78,sh)*smoothstep(0.3,0.06,d.y)*smoothstep(-0.015,0.02,d.y);
        c=mix(c,mix(c,uTop,0.5)*0.6,S*shaft*0.65);
        if(uFlash.w>0.01){ float fa=max(dot(d,uFlash.xyz),0.0); c+=vec3(0.72,0.78,1.0)*uFlash.w*(pow(fa,24.0)*1.3+pow(fa,4.0)*0.3)*smoothstep(-0.01,0.1,d.y); } }
      // each sea's own sky (render/sea-character.js): a glow low on the horizon (the Ember Sea's fires), a big pale moon
      // hanging in the day sky (the Witch Waters), a sun gone to a pale coin in the fog (the Murk), the northern lights
      if(uGlow.a>0.01){ c+=uGlow.rgb*uGlow.a*0.4*exp(-max(d.y,0.0)*9.0)*smoothstep(-0.02,0.01,d.y); }
      if(uDayMoon>0.01){ vec3 md=normalize(vec3(-0.55,0.24,0.62)); float sm=dot(d,md); float disc=smoothstep(0.99905,0.99925,sm);
        float cr=fb(d.xz*260.0+3.0); c+=vec3(0.75,0.78,0.9)*0.08*smoothstep(0.985,0.999,sm)*uDayMoon; c=mix(c,vec3(0.93,0.93,0.97)*(0.86+0.14*cr),disc*uDayMoon*0.85); }
      if(uPale>0.01){ float sd2=smoothstep(0.9955,0.9975,s); c=mix(c,vec3(0.97,0.95,0.9),sd2*uPale*0.8); c+=vec3(0.9,0.88,0.82)*0.12*pow(max(s,0.0),40.0)*uPale; }
      if(uAur>0.01&&d.y>0.06){ vec2 rg=normalize(d.xz+vec2(1e-4)); float band=fb(vec2(rg.x*3.0+uT*0.02,rg.y*3.0-uT*0.015)+d.y*1.5); float cur=1.0-abs(2.0*fb(rg*5.0+vec2(uT*0.05,d.y*0.8))-1.0);
        float a=pow(cur,5.0)*smoothstep(0.38,0.7,band)*smoothstep(0.06,0.2,d.y)*smoothstep(0.75,0.35,d.y);
        vec3 ac=mix(vec3(0.15,1.0,0.55),vec3(0.75,0.3,1.0),smoothstep(0.25,0.6,d.y)); c+=ac*a*uAur*(0.7+0.3*sin(uT*0.7+rg.x*6.0)); }
      if(uStars>0.01&&d.y>0.02){ vec2 q2=d.xz/(d.y+0.35)*70.0; vec2 ce=floor(q2); float hs=hsh(ce); c+=vec3(0.9,0.93,1.0)*step(0.975,hs)*(1.0-smoothstep(0.08,0.3,length(fract(q2)-0.5)))*uStars*(0.7+0.3*sin(uT*2.0+hs*40.0)); }
      gl_FragColor=vec4(c,1.0);
      #include <colorspace_fragment>
    }`
  })
);
sky.frustumCulled = false;
sky.renderOrder = -10;
scene.add(sky);
