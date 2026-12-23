// =====================================================================
//  TERROR: a full storm, by the rules of the last act of Thin Veil.
//  What frightens is not the size of the waves but the waiting. So:
//   - the day goes out: sea and sky fall almost to black, and what is left is one warm lamp
//   - a wall of water, far taller than her mast, that comes in surges:
//       drink   the sea is pulled away from under her, toward it; a breath drawn in
//       rush    it comes, and every lightning flash shows it nearer
//       hang    it stands over her and everything goes quiet
//       break   only the top comes down (or it does not, and sinks back, which is worse)
//   - once in every storm he looks behind him (a short cut scene)
//   - the lamp gutters and goes out, and there is only the lightning
//   - and when it is over it is over all at once: silence, then light
//  TER.k   0..1 how far into it we are; TER.lamp 0..1 the lantern; TER.ph what the wall is doing
//  It never sinks her. (The great wave in play/dread.js is the one that can.)
// =====================================================================
const TER = { k: 0, lamp: 1, dark: 0, ph: '', t: 0, next: 9, n: 0, looked: false, a: 0, D: 160, H: 0, curl: 0, brk: 0, turn: 0, up: 0, gust: 5, beat: 0, m: null, on: true, force: false };
const TER_LEN = { drink: 3.2, rush: 6.5, hang: 3, break: 2.4, back: 5 };

// ---------- the wall ----------
function terWallMake() {
  const NX = MOBILE ? 84 : 120,
    NY = MOBILE ? 26 : 36,
    pos = new Float32Array((NX + 1) * (NY + 1) * 3),
    idx = [];
  for (let i = 0; i <= NX; i++)
    for (let j = 0; j <= NY; j++) pos.set([(i / NX) * 2 - 1, j / NY, 0], (i * (NY + 1) + j) * 3);
  for (let i = 0; i < NX; i++)
    for (let j = 0; j < NY; j++) {
      const a = i * (NY + 1) + j,
        b = a + NY + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  const U = {
    uT: SU.uT, uC1: SU.uP1, uC2: SU.uP2, uFo: SU.uP4, uFogC: SU.uFogC, uLmpP: CAPT.u.uLmpP, uLmpK: CAPT.u.uLmpK,
    uH: { value: 0 }, uD: { value: 160 }, uA: { value: 0 }, uCurl: { value: 0 }, uBrk: { value: 0 }, uFl: { value: 0 }, uB: { value: new THREE.Vector3() }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.DoubleSide,
    transparent: true,
    extensions: { derivatives: true },
    vertexShader: `uniform float uH,uD,uA,uCurl,uBrk,uT; uniform vec3 uB; varying vec3 vW; varying vec3 vR; varying vec2 vQ; varying float vE;
      float hs(float n){ return fract(sin(n)*43758.5453); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); float n=i.x+i.y*57.0; return mix(mix(hs(n),hs(n+1.0),f.x),mix(hs(n+57.0),hs(n+58.0),f.x),f.y); }
      void main(){ float u=position.x, v=position.y;
        // it bends round her, so there is no way past it
        float env=smoothstep(1.0,0.45,abs(u))*(0.86+0.14*ns(vec2(u*5.0+uT*0.08,3.0))+0.10*sin(u*7.0+1.0));
        float H=uH*env;
        // the face: a long toe that reaches for her, hollow in the middle, and a lip that is thrown forward
        float f=min(v/0.76,1.0), t=max(0.0,(v-0.76)/0.24);
        float y=pow(f,1.55)*0.93, x=0.62*pow(1.0-f,2.2);
        float ca=t*(1.25+1.15*uCurl+0.7*uBrk);
        x+=(0.10+0.30*uCurl+0.16*uBrk)*(sin(ca)); y+=0.10*sin(min(ca,1.5708)*1.0)-0.22*(uCurl+uBrk)*max(0.0,ca-1.0);
        // the water is dragged up the face in ropes
        float rp=ns(vec2(u*46.0,v*5.0-uT*0.9))+0.6*ns(vec2(u*17.0+4.0,v*3.0-uT*0.5))-0.8; x+=rp*0.045*(0.3+f)*(1.0-0.4*t); y+=t*0.05*(ns(vec2(u*60.0,uT*1.7))-0.5);
        float a=uA+u*1.55, r=uD+(1.0-cos(u*1.3))*uD*0.1-x*H;
        vec3 w=vec3(uB.x+sin(a)*r,-3.0+y*H,uB.z+cos(a)*r); vW=w; vR=vec3(sin(a)*r,y*H,cos(a)*r); vQ=vec2(u,v); vE=env;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }`,
    fragmentShader: `uniform vec3 uC1,uC2,uFo,uFogC,uLmpP; uniform float uLmpK,uT,uFl,uH,uBrk,uCurl; varying vec3 vR; varying vec3 vW; varying vec2 vQ; varying float vE;
      float hs(float n){ return fract(sin(n)*43758.5453); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); float n=i.x+i.y*57.0; return mix(mix(hs(n),hs(n+1.0),f.x),mix(hs(n+57.0),hs(n+58.0),f.x),f.y); }
      void main(){ vec3 N=normalize(cross(dFdx(vR),dFdy(vR))); vec3 V=normalize(cameraPosition-vW); if(dot(N,V)<0.0) N=-N;
        float v=vQ.y; float d=length(cameraPosition-vW);
        float rib=ns(vec2(vQ.x*46.0,v*5.0-uT*0.9)); vec3 c=mix(uC1*0.3,uC1*1.25,clamp(N.y*0.8+0.1+0.45*rib*rib,0.0,1.0)); c=mix(c,uC2*0.8,0.5*smoothstep(0.62,0.7,rib)*v);
        // near the top it is thin, and what light there is comes through it
        float thin=smoothstep(0.5,0.86,v)*(1.0-smoothstep(0.9,1.0,v)*0.4);
        c+=(uC2*0.75+vec3(0.0,0.035,0.035))*thin*(0.75+0.5*N.y);
        // foam: dragged up in long threads, and torn along the lip
        float th=ns(vec2(vQ.x*92.0+ns(vec2(vQ.x*20.0,v*4.0))*5.0,v*4.0-uT*0.8)); float st=smoothstep(0.72,0.86,th*(0.72+0.38*ns(vec2(vQ.x*14.0,v*3.0-uT*0.3))+0.16*v));
        float lp=smoothstep(0.85-0.3*uBrk,0.97,v+0.30*(ns(vec2(vQ.x*70.0,v*9.0-uT*1.5))-0.62)); lp*=0.45+0.55*smoothstep(0.25,0.6,ns(vec2(vQ.x*120.0+uT*0.4,v*16.0-uT*2.0)));
        float toe=smoothstep(0.16,0.02,v+0.08*ns(vec2(vQ.x*60.0,uT)));
        c=mix(c,uFo*0.62,max(st*0.42*(0.3+v),max(lp*0.95,toe*0.5)));
        // the lightning is behind it: for a blink you see how thick it is
        c+=vec3(0.42,0.62,0.66)*uFl*(0.10+0.75*thin+0.35*lp+0.2*st);
        // and her lamp is the only warm thing it has ever seen
        float ld=length(vW-uLmpP); c+=vec3(1.0,0.55,0.22)*uLmpK*(0.25+0.75*max(dot(N,normalize(uLmpP-vW)),0.0))*(0.2+st)/(1.0+0.006*ld*ld)*0.34;
        c=mix(c,uFogC,(1.0-exp(-d*0.0034))*0.8*(1.0-0.45*v)*(1.0-0.5*uFl));
        float al=smoothstep(0.0,0.05,v)*smoothstep(0.02,0.14,vE)*smoothstep(2.0,9.0,uH);
        gl_FragColor=vec4(c,al);
        #include <colorspace_fragment>
      }`
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = -2;
  scene.add(m);
  TER.m = m;
  TER.U = U;
}
terWallMake();

// ---------- may it come now? ----------
function terFree() {
  return !(
    storyMoment() ||
    ENC.cur ||
    DREAD.wave ||
    CAP.t > 0 ||
    B.anchor ||
    (typeof DOCK !== 'undefined' && DOCK.on) ||
    (typeof edOpen !== 'undefined' && edOpen) ||
    (typeof MENU !== 'undefined' && MENU.title)
  );
}
function terDeep(a) {
  for (const r of [0, 40, 90, 150, 200]) for (const s of [-0.7, -0.35, 0, 0.35, 0.7]) if (groundH(B.x + Math.sin(a + s) * r, B.z + Math.cos(a + s) * r) > -3) return false;
  return true;
}
// a flash that shows the wall, with the bolt behind it
function terFlash(v) {
  flashNow();
  TER.fl = v || 1;
}
// one surge. o: { far: it stops well off, brk: the top comes down, astern: from behind }
function terSurge(o) {
  o = o || {};
  const view = B.h + cam.yo + Math.PI;
  for (const off of [0.28, -0.28, 0.6, -0.6, 1, -1]) {
    const a = o.astern ? B.h : view + off * (o.astern ? 0 : 1);
    if (!terDeep(a)) continue;
    Object.assign(TER, { a, ph: 'drink', t: 0, D: o.far ? 210 : 165, H: 0, curl: 0, brk: 0, o, fired: 0 });
    TER.D0 = TER.D;
    TER.D1 = o.far ? 135 : 54;
    TER.H1 = o.far ? 52 : 78;
    cineSfx('breath', 0.5);
    cineSfx('riser', 0.16);
    cineHush(0.75, TER_LEN.drink - 0.3);
    return true;
  }
  return false;
}
// the lantern gutters, and goes out
function terLampOut(secs) {
  TER.dark = secs;
  TER.dark0 = secs;
}
function terPhase(p) {
  TER.ph = p;
  TER.t = 0;
  TER.fired = 0;
}

// ---------- he looks behind him ----------
function terLook() {
  TER.looked = true;
  terSurge({ astern: true }) || (TER.a = B.h);
  Object.assign(TER, { ph: 'look', t: 0, D: 92, H: 0, D1: 60, H1: 78 });
  // (where the camera is, in the boat's own measure: r to starboard, f ahead of her, u above the water)
  const at = cutBoat;
  const face = B.hero;
  cutPlay(
    [
      {
        // his face. He has heard it stop.
        cut: 'none', grade: 'dark', lens: [34, 25], shake: 0.5, hush: 0.95, sail: true, slow: 0.7, min: 3.4, roll: [0.02, 0.07],
        from: cutFace(face, { d: 2.4, a: 0.3, h: -0.42 }), look: cutEyes(face, -0.02), lines: [''],
        on: () => { cineSfx('heart', 0.5); cineSfx('heart', 0.55, 0.95); cineSfx('heart', 0.6, 1.8); cineSfx('breath', 0.35, 0.4); TER.H = 0.1; TER.grow = 14; },
        at: [[0.52, () => { HB.look = { x: B.x + Math.sin(B.h) * 60, z: B.z + Math.cos(B.h) * 60 }; HB.lookT = 6; }], [0.8, () => terFlash(1.2)]]
      },
      {
        // low over the bow, looking back past him
        grade: 'dark', lens: [66, 58], shake: 0.85, slow: 0.4, sail: true, min: 4.6, roll: [-0.1, -0.17], hush: 0.5, lines: [''],
        from: at(-2.6, 7.5, 0.9), to: at(-1.2, 6.4, 0.7), look: () => [B.x + Math.sin(B.h) * 14, B.y + 13, B.z + Math.cos(B.h) * 14],
        on: () => { cineSfx('braam', 0.55); cineSfx('groan', 0.5, 0.3); TER.H = 70; TER.D = 52; TER.grow = 4; terFlash(1.4); DREAD.tiltK = 0; },
        at: [[0.42, () => terFlash(1)], [0.8, () => terFlash(1.5)]]
      },
      {
        // from far off to one side: how small she is
        grade: 'dark', lens: 30, shake: 0.35, slow: 0.45, sail: true, min: 3.6, roll: 0.05, hush: 0.9, lines: [''],
        from: at(62, 16, 3), to: at(56, 12, 3), look: () => [B.x + Math.sin(B.h) * 9, B.y + 15, B.z + Math.cos(B.h) * 9],
        on: () => { TER.curl = 0.4; cineSfx('sub', 0.5); },
        at: [[0.3, () => terFlash(1.3)], [0.86, () => terFlash(1.6)]]
      }
    ],
    () => {
      // and it comes down behind her
      TER.o = { brk: true, astern: true };
      TER.D = TER.D1 = 44;
      terPhase('break');
      HB.lookT = 0;
    }
  );
}

// ---------- the storm, from first dark to first light ----------
function terTick(dt) {
  const st = WX.stS || 0,
    U = TER.U,
    allow = TER.on && (TER.force || waveAllowed()),
    want = TER.on ? smooth(0.5, 0.88, st) * (TER.force ? 1 : 0.55 + 0.45 * Math.min(1, dangerK())) : 0;
  if (TER.hold !== undefined) TER.k = TER.hold;
  else TER.k += (want - TER.k) * Math.min(1, dt * (want > TER.k ? 0.35 : 0.5));
  KU.uTer.value = TER.k;
  TER.fl = Math.max(FL > 0.02 ? (TER.fl || 0.7) * FL : 0, 0);
  U.uFl.value = Math.min(1.5, FL * (0.4 + (TER.fl || 0)));
  // the lantern
  if (TER.dark > 0) {
    TER.dark -= dt;
    const el = TER.dark0 - TER.dark;
    TER.lamp = el < 1.6 ? (Math.sin(el * 31) + Math.sin(el * 47) > -0.4 + el ? 1 - el * 0.3 : 0.12) : TER.dark < 0.35 ? 1.4 : 0;
    if (el >= 1.6 && !TER.out) {
      TER.out = true;
      cineSfx('sub', 0.3);
      sayNow('', 'The lantern gutters, and goes out.');
    }
    if (TER.dark <= 0) {
      TER.out = false;
      TER.lamp = 1.4;
      ping(330);
    }
  } else TER.lamp += (1 - TER.lamp) * Math.min(1, dt * 1.5);
  // gusts: she is hit from the side, the spray comes flat
  if (TER.k > 0.35 && !CUT.on) {
    TER.gust -= dt;
    if (TER.gust < 0 && TER.ph !== 'hang') {
      TER.gust = 4 + Math.random() * 6;
      SHAKE = Math.max(SHAKE, 0.35 * TER.k);
      DREAD.tiltK += (Math.random() < 0.5 ? -1 : 1) * 0.1 * TER.k;
      dreadWhoosh();
      if (Math.random() < 0.5) dreadSheet(0.35 + 0.4 * TER.k);
      if (B.hero) B.hero.p.duck = 1;
    }
  }
  // when does it come?
  if (!TER.ph) {
    if (TER.k > 0.62 && allow && terFree()) {
      TER.next -= dt;
      if (TER.next < 0) {
        TER.next = 13 + Math.random() * 10;
        const n = TER.n++;
        if (n === 2 && !TER.looked && terDeep(B.h)) terLook();
        else {
          terSurge({ far: n === 0, brk: n > 2 && n % 2 === 1 });
          if (n === 1 || (n > 4 && Math.random() < 0.35)) terLampOut(13);
        }
      }
    }
  } else terWall(dt);
  if (TER.k < 0.08 && !TER.ph) {
    if (TER.n > 1) {
      // over: silence, and then the light comes back
      cineHush(1, 3.5);
      TER.dark = Math.min(TER.dark, 0.2);
      musicLift(1);
    }
    TER.n = 0;
    TER.looked = false;
    TER.next = 9;
  }
  U.uH.value = TER.H;
  U.uD.value = TER.D;
  U.uA.value = TER.a;
  U.uCurl.value = TER.curl;
  U.uBrk.value = TER.brk;
  if (TER.at) U.uB.value.set(TER.at.x, 0, TER.at.z); // (a scene somewhere else: a memory)
  else U.uB.value.set(B.x, 0, B.z);
  TER.m.visible = TER.H > 2;
  // the camera is drawn to it
  const pull = TER.ph === 'rush' ? smooth(0, 3, TER.t) : TER.ph === 'hang' || TER.ph === 'break' ? 1 : 0,
    far = TER.o && TER.o.far ? 0.5 : 1;
  TER.up += (pull * far * (TER.o && TER.o.astern ? 0 : 1) - TER.up) * Math.min(1, dt * 1.4);
  // the edge of the picture closes in with every beat
  if (DREAD.beatT > TER.beat) TER.puls = 1;
  TER.beat = DREAD.beatT;
  TER.puls = Math.max(0, (TER.puls || 0) - dt * 3.2);
  const vg = Math.min(1, TER.k * (0.5 + 0.22 * TER.puls + (TER.lamp < 0.3 ? 0.25 : 0) + 0.2 * TER.up));
  if (Math.abs(vg - (TER.vg || 0)) > 0.01) $('terVig').style.opacity = TER.vg = vg;
}
function terWall(dt) {
  const ph = TER.ph,
    L = TER_LEN[ph] || 9,
    ux = Math.sin(TER.a),
    uz = Math.cos(TER.a),
    o = TER.o || {};
  TER.t += dt;
  const k = Math.min(1, TER.t / L);
  if (ph === 'look') {
    TER.H += (TER.H1 - TER.H) * Math.min(1, dt * 0.35 * (TER.grow ? 1 : 0)) + (TER.grow || 0) * dt;
    TER.H = Math.min(TER.H, 82);
    TER.D += (TER.D1 - TER.D) * Math.min(1, dt * 0.22);
    TER.curl = Math.min(1, TER.curl + dt * 0.1);
    if (TER.t > 25) terPhase('back');
    return;
  }
  if (ph === 'drink') {
    // the sea is pulled away toward it, and she goes with it
    const p = Math.sin(k * Math.PI) * 2.6;
    if (groundH(B.x + ux * 6, B.z + uz * 6) < -4) {
      B.x += ux * p * dt;
      B.z += uz * p * dt;
    }
    B.speed *= 1 - 0.5 * dt;
    DREAD.tiltK += 0.05 * dt * Math.sin(time * 2);
    TER.H = 9 * k * k;
    if (k >= 1) {
      terPhase('rush');
      thud(1);
      cineSfx('groan', o.far ? 0.35 : 0.55);
      cineSfx('boom', 0.3);
    }
  } else if (ph === 'rush') {
    const e = k * k * (3 - 2 * k);
    TER.H = 9 + (TER.H1 - 9) * e;
    TER.D = TER.D0 + (TER.D1 - TER.D0) * e;
    TER.curl = 0.55 * e;
    SHAKE = Math.max(SHAKE, 0.16 + 0.3 * k * (o.far ? 0.4 : 1));
    // three flashes, and each time it is nearer
    const T = [0.3, 0.62, 0.9];
    if (TER.fired < 3 && k > T[TER.fired]) {
      TER.fired++;
      terFlash(0.8 + 0.3 * TER.fired);
    }
    if (k >= 1) {
      terPhase('hang');
      cineHush(0.96, TER_LEN.hang + (o.brk ? 0 : 1.5));
      cineSfx('heart', 0.5, 0.5);
      cineSfx('heart', 0.55, 1.35);
      cineSfx('heart', 0.6, 2.15);
      if (!o.far) sayNow('', ['It stands over her, and does not fall.', 'There is no sky.', 'It is so quiet.', 'It is waiting for something.'][TER.n % 4]);
    }
  } else if (ph === 'hang') {
    TER.H = TER.H1 * (1 + 0.1 * k);
    TER.curl = 0.55 + 0.35 * k;
    if (!o.far) DREAD.slowT = 0.2;
    if (k >= 1) terPhase(o.brk ? 'break' : 'back');
  } else if (ph === 'break') {
    TER.H = TER.H1 * (1.1 - 0.25 * k);
    TER.brk = k;
    TER.curl = Math.min(1, 0.9 + 0.1 * k);
    if (!TER.fired) {
      TER.fired = 1;
      terFlash(1.5);
      cineSfx('boom', 0.6);
      cineSfx('braam', 0.35);
    }
    if (TER.fired === 1 && k > 0.42) {
      // the top of it lands
      TER.fired = 2;
      thud(1);
      dreadSheet(1);
      SHAKE = 1.3;
      B.slam = 1;
      DREAD.tiltK = (Math.random() < 0.5 ? -1 : 1) * 0.32;
      if (B.hero) B.hero.p.duck = 1;
      const across = Math.abs(Math.sin(TER.a - B.h));
      if (o.astern) B.speed += 6;
      else if (across > 0.75 && B.knock <= 0) {
        B.knock = 2;
        B.speed *= 0.4;
        sayNow('', 'It catches her on the side. Meet it with the bow, or run.');
      } else B.speed *= 0.6;
      if (navigator.vibrate)
        try {
          navigator.vibrate([180, 60, 260]);
        } catch (e) {}
    }
    if (k >= 1) terPhase('back');
  } else if (ph === 'back') {
    // it lies down again in the dark, as if it had only wanted to see
    const h0 = TER.H1 * (o.brk ? 0.85 : 1.1);
    TER.H = h0 * (1 - k * k * (3 - 2 * k));
    TER.D += dt * 9;
    TER.brk = Math.max(0, TER.brk - dt * 0.5);
    TER.curl = Math.max(0, TER.curl - dt * 0.3);
    if (!TER.fired && !o.brk) {
      TER.fired = 1;
      cineSfx('groan', 0.3);
    }
    if (k >= 1) {
      TER.H = 0;
      TER.ph = '';
      TER.o = null;
    }
  }
}
SEA_TICKS.push(terTick);

// ---------- the day goes out ----------
{
  const C = h => new THREE.Color(h),
    P = [
      [() => SU.uP0.value, C('#04080b')], [() => SU.uP1.value, C('#0a1519')], [() => SU.uP2.value, C('#13262c')], [() => SU.uP3.value, C('#2c464c')], [() => SU.uP4.value, C('#a9bcc0')],
      [() => SU.uFogC.value, C('#0c1519')], [() => scene.fog.color, C('#0c1519')], [() => KU.uTop.value, C('#05090c')], [() => KU.uHor.value, C('#17252a')]
    ];
  const terW = C('#fff');
  const _am = applyMood;
  applyMood = function () {
    const r = _am.apply(this, arguments),
      k = TER.k * (0.9 + (TER.lamp < 0.3 ? 0.06 : 0)) * (1 - 0.55 * Math.min(1, FL));
    if (k > 0.01) {
      for (const [f, c] of P) f().lerp(c, k);
      sunL.color.multiplyScalar(1 - 0.62 * k);
      ambL.color.multiplyScalar(1 - 0.5 * k);
      SU.uSunA.value *= 1 - 0.8 * k;
      renderer.setClearColor(SU.uFogC.value);
    }
    CAPT.u.uDim.value = 1 - 0.4 * k;
    // her wake is only as white as there is light to see it by
    terW.copy(MC.tint).multiplyScalar(1 - 0.62 * k);
    terW.r = Math.min(1, terW.r + 0.5 * FL);
    terW.g = Math.min(1, terW.g + 0.5 * FL);
    terW.b = Math.min(1, terW.b + 0.5 * FL);
    for (const w of B.bowW) w.material.color.set(0xf7f1e3).multiply(terW);
    return r;
  };
}
// the camera lifts its eyes to it (only for the draw, so nothing that aims the camera sees it)
{
  const _r = renderer.render.bind(renderer),
    q = new THREE.Quaternion(),
    Y = new THREE.Vector3(0, 1, 0),
    f = new THREE.Vector3(),
    q2 = new THREE.Quaternion();
  renderer.render = function (sc, cm) {
    if (cm !== camera || TER.up < 0.005 || CUT.on) return _r(sc, cm);
    q.copy(camera.quaternion);
    camera.getWorldDirection(f);
    const off = wrapA(TER.a - Math.atan2(f.x, f.z));
    camera.quaternion.premultiply(q2.setFromAxisAngle(Y, clamp(off, -0.2, 0.2) * 0.7 * TER.up));
    camera.rotateX(0.23 * TER.up);
    const res = _r(sc, cm);
    camera.quaternion.copy(q);
    return res;
  };
}
{
  const d = document.createElement('div');
  d.id = 'terVig';
  d.style.cssText = 'position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 34%,rgba(1,3,6,.55) 78%,rgba(1,2,4,.9) 100%)';
  document.body.append(d);
}
window.__ter = TER;
