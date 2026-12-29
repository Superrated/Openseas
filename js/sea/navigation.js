// =====================================================================
//  NAVIGATION
//   - fog banks: a white wall on the water, mostly in the witch, drowned, murk and sleeping seas.
//     Inside you see a boat length ahead; steer by the compass.
//   - reefs: rings of coral heads just under the surface off some islands. Pale water and breaking
//     foam give them away. Hit one at speed and she scrapes (and something may go over the side).
//   - lighthouses: at night their beams sweep the sea, so you can find a harbour in the dark.
//  Placed from the island layout, so they are the same every time.
// =====================================================================
const NAV = { banks: [], reefs: [], lights: [], made: false, told: {}, scrapeCd: 0 };
const FOGGY = { witch: 1, drown: 1, murk: 1.4, sleep: 1, frost: 0.5 };
function navMake() {
  NAV.made = true;
  const r = rng(4421);
  // fog banks near islands of the foggy seas
  for (const e of isles()) {
    const f = FOGGY[e.o.reg] || 0.15;
    if (r() > 0.35 * f) continue;
    for (let t = 0; t < 10; t++) {
      const a = r() * TAU,
        d = e.o.r + 160 + r() * 240,
        x = e.o.x + Math.sin(a) * d,
        z = e.o.z + Math.cos(a) * d;
      if (groundH(x, z) > -6) continue;
      NAV.banks.push({ x, z, r: 170 + r() * 110 });
      break;
    }
  }
  // (thick in the middle, nothing at its edge or where it meets the water: it was a dome of glass)
  const fm = new THREE.ShaderMaterial({
    uniforms: { uC: SU.uFogC, uA: { value: 0.75 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vU; varying vec3 vV; void main(){ vU=position; vec4 w=modelMatrix*vec4(position,1.0); vV=w.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vU; varying vec3 vV;
    void main(){ vec3 V=normalize(vec3(vV.x,0.0,vV.z)); float f=abs(dot(normalize(vec3(vU.x,0.0,vU.z)+1e-4),V))*sqrt(max(0.0,1.0-vU.y*vU.y)); float a=smoothstep(0.05,0.95,f)*smoothstep(0.02,0.30,vU.y)*(1.0-smoothstep(0.45,0.96,vU.y))*smoothstep(4.0,60.0,length(vV));
      gl_FragColor=vec4(mix(uC,vec3(1.0),0.16),a*uA);
      #include <colorspace_fragment>
    }`
  });
  for (const b of NAV.banks) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, Math.PI / 2), fm);
    m.scale.set(b.r, b.r * 0.16, b.r);
    m.position.set(b.x, -2, b.z);
    m.renderOrder = 2;
    scene.add(m);
    b.m = m;
  }
  // reefs off some of the smaller islands
  // (a pale shoal that melts into the deep, and torn foam where the heads break the surface)
  const RS = { a: softRing(0, 9, { color: 0x8fe0cf, opacity: 0.42, torn: 0.9 }), b: softRing(1.2, 4.6, {}) };
  for (const e of isles()) {
    if (e.o.main || e.o.land === false || r() > 0.33) continue;
    const a0 = r() * TAU,
      span = 1.6 + r() * 1.4,
      R = e.o.r * 1.35 + 30,
      heads = [];
    for (let k = 0; k < 9; k++) {
      const a = a0 + (span * k) / 8,
        x = e.o.x + Math.sin(a) * (R + (r() - 0.5) * 16),
        z = e.o.z + Math.cos(a) * (R + (r() - 0.5) * 16);
      if (groundH(x, z) > -1.5) continue;
      heads.push({ x, z });
    }
    if (heads.length < 4) continue;
    const g = new THREE.Group();
    for (const h of heads) {
      const p = new THREE.Mesh(RS.a.geometry, RS.a.material);
      p.position.set(h.x, 0.05, h.z);
      g.add(p);
      const f = new THREE.Mesh(RS.b.geometry, softMat(1.2, 4.6, { opacity: 0, torn: 0.9, lace: 1 }));
      f.position.set(h.x, 0.2, h.z);
      g.add(f);
      h.f = f;
      h.p = p;
      h.ph = r() * 6;
    }
    g.add(propReef(heads, e.o.reg === 'frost'));
    g.visible = false;
    scene.add(g);
    NAV.reefs.push({ e, heads, g });
  }
  navScanLights();
}
// lighthouses and beacons (rescanned now and then: a harbour's own landmarks are only known once it is built)
function navScanLights() {
  const have = new Set(NAV.lights.map(L => L.key));
  for (const e of isles()) {
    if (Math.hypot(e.o.x - B.x, e.o.z - B.z) > 2600) continue;
    for (const q of [...(e.lms || []), ...(e.lms0 || [])]) {
      if (!/light|beacon|lantern/i.test((q.id || '') + ' ' + (q.name || ''))) continue;
      const key = e.o.name + ':' + q.id;
      if (have.has(key)) continue;
      have.add(key);
      NAV.lights.push({ e, q, key, x: e.o.x + q.x, z: e.o.z + q.z });
    }
  }
}
setInterval(() => {
  if (NAV.made)
    try {
      navScanLights();
    } catch (e) {}
}, 5000);
// lighthouses are made once an island has been built (its landmarks are only known then)
// (one lamp shape, one cone shape and one material for every lighthouse: a new light costs nothing to
//  upload, so the storm darkening never builds a row of them at once in one frame)
const NAVL = { lamp: null, cone: null, lm: null, cm: null };
function navLight(L) {
  if (L.g) return;
  if (!NAVL.lamp) {
    NAVL.lamp = bakedGeo('lamp glass') || new THREE.SphereGeometry(0.9, 10, 8);
    NAVL.cone = new THREE.ConeGeometry(14, 150, 16, 6, true).translate(0, -75, 0);
    {
      // (it runs out: bright at the lamp, nothing at the far end)
      const P = NAVL.cone.attributes.position,
        C = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) C.fill(Math.pow(1 + P.getY(i) / 150, 1.5), i * 3, i * 3 + 3);
      NAVL.cone.setAttribute('color', new THREE.BufferAttribute(C, 3));
    }
    // (a post, a little gallery under the lamp, a cap over it)
    NAVL.post = bakedGeo('lamp post') || prop(83, (K, C) => {
      K.beam([[0, -14.6, 0], [0, -7, 0], [0, -0.9, 0]], u => 0.34 - 0.14 * u, 6, C.dark, [0, 0, 1]);
      K.turned([[-1.15, 0.3], [-0.95, 0.95], [-0.8, 0.95]], 6, 0, 0, 0, C.iron);
      K.turned([[0.85, 1.05], [1.0, 1.05], [1.6, 0.1]], 6, 0, 0, 0, C.red);
    }).geometry;
    NAVL.pm = BLIGHT.mat();
    NAVL.lm = new THREE.MeshBasicMaterial({ color: 0xfff0b0 });
    // front faces only (half the pixels of a two-sided cone), a touch brighter to look the same
    NAVL.cm = new THREE.MeshBasicMaterial({
      color: 0xfff2c0,
      vertexColors: true,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(NAVL.lamp, NAVL.lm), new THREE.Mesh(NAVL.post, NAVL.pm)); // (a lamp on a post, not a light in the air)
  for (const s of [0, Math.PI]) {
    const c = new THREE.Mesh(NAVL.cone, NAVL.cm);
    c.rotation.set(0, s, Math.PI / 2 - 0.06);
    const arm = new THREE.Group();
    arm.add(c);
    arm.rotation.y = s;
    g.add(arm);
  }
  const gh = Math.max(0, groundH(L.x, L.z));
  g.position.set(L.x, gh + (/harbour/i.test(L.q.name || '') ? 13 : 10), L.z);
  // (Stillwater Light has a lamp room of its own, high up: the beam comes from there, without a post)
  if (L.e.o.name === 'Stillwater Light' && L.q.id === 'light') {
    g.position.y = (L.e.great || (L.e.lab && L.e.lab.great) || [0, 50])[1];
    g.children[0].visible = g.children[1].visible = false;
  }
  g.visible = false;
  scene.add(g);
  L.g = g;
}
// fog banks thicken the fog the weather already makes
{
  const _wa = windAt;
  windAt = function (x, z, o, tOff) {
    const r = _wa.apply(this, arguments);
    if (NAV.made) {
      let f = 0;
      for (const b of NAV.banks) {
        const d = Math.hypot(x - b.x, z - b.z);
        if (d < b.r) f = Math.max(f, smooth(b.r, b.r * 0.55, d));
      }
      if (f > 0) r.fog = Math.max(r.fog || 0, f);
      r.bank = f;
    }
    return r;
  };
}
SEA_TICKS.push(dt => {
  if (!NAV.made) {
    if (ISL.length && time > 2.5) navMake();
    return;
  }
  if (NAVL.cm) NAVL.cm.opacity = 0.04 + 0.24 * smooth(0.45, 0.85, DARK); // (by day only a breath of it: in pale fog it was a white wedge)
  // fog
  for (const b of NAV.banks) {
    const d = Math.hypot(b.x - B.x, b.z - B.z);
    b.m.visible = d < b.r + 900;
    if (b.m.visible) {
      b.m.position.y = -2 + 0.4 * Math.sin(time * 0.3);
      b.m.material.uniforms.uA.value = 0.72 * smooth(b.r * 0.4, b.r * 1.1, d) + 0.05;
    }
  }
  if ((WX.loc.bank || 0) > 0.5) {
    seaPill('&#9729; <b>Fog bank</b> · steer by the compass');
    if (!NAV.told.fog) {
      NAV.told.fog = 1;
      hint('in the fog the compass is all you have · the red dot is your goal');
    }
  }
  // reefs: breakers now and then, and a scrape if you hit
  NAV.scrapeCd -= dt;
  for (const R of NAV.reefs) {
    const near = Math.hypot(R.e.o.x - B.x, R.e.o.z - B.z) < R.e.o.r * 1.35 + 600;
    R.g.visible = near;
    if (!near) continue;
    for (const h of R.heads) {
      const br = Math.max(0, Math.sin(time * 0.9 + h.ph));
      h.f.material.opacity = 0.55 * br * br;
      h.f.scale.setScalar(0.6 + br);
      const d = dist2(h.x, h.z);
      // (far breakers bob every sixth frame, in turn: you can't see the difference)
      if (d < 160 || (LANIM.f + h.ph * 7) % 6 < 1) {
        const y = seaY(h.x, h.z);
        h.f.position.y = y + 0.1;
        h.p.position.y = y * 0.3 + 0.05;
      }
      if (d < 5.5 && B.speed > 1.4 && NAV.scrapeCd < 0 && CAP.t <= 0) {
        NAV.scrapeCd = 2.5;
        const v0 = B.speed;
        bump();
        B.speed *= 0.4;
        SHAKE = Math.max(SHAKE, 0.5);
        const goods = Object.keys(LOG.hold);
        if (typeof hasFit === 'function' && hasFit('murk')) {
          B.speed = v0 * 0.85;
          say('', 'The sounding line warned you in time: she touches the reef and slides off.');
        } else if (goods.length && Math.random() < 0.35) {
          const g = goods[Math.floor(Math.random() * goods.length)];
          holdAdd(g, -1);
          say(
            '',
            'She scrapes over the reef with a horrible grinding. Something goes over the side: one ' + g + '.'
          );
        } else say('', 'She scrapes over the reef. Pale water means shallows: steer round it.');
      } else if (d < 40 && !NAV.told.reef) {
        NAV.told.reef = 1;
        hint('pale water and breaking foam: a reef · steer round it');
      }
    }
  }
  // lighthouses at night
  // (far off only the lamp shows: a sweeping beam two kilometres away is a few pixels, but it still
  //  costs a big see-through cone; and at most one new light is made per frame)
  const night = DARK > 0.35;
  let made = false;
  for (const L of NAV.lights) {
    const d = Math.hypot(L.x - B.x, L.z - B.z);
    if (d > 2200) {
      if (L.g) L.g.visible = false;
      continue;
    }
    if (!L.g) {
      if (!night || made) continue;
      navLight(L);
      made = true;
    }
    L.g.visible = night;
    if (night) {
      L.g.rotation.y = time * 0.6 + L.x * 0.01;
      L.g.children[0].scale.setScalar((1 + 0.3 * Math.sin(time * 3)) * (d > 1100 ? 2.2 : 1));
      const beams = d < 1100;
      L.g.children[1].visible = L.g.children[2].visible = beams;
    }
  }
});
