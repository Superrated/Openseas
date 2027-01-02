// =====================================================================
//  WIND LINES (v2.314): the wind drawn on the picture. Thin pale lines slide down the wind a little above the water,
//  where there is wind: many and long in a gust, a few in a steady breeze, none in a calm patch or in the lee of an island.
//  So a gust is seen coming and a hole in the wind is seen as a hole, without a hint saying so.
//  (The sea itself already darkens under a gust, render/sea.js; from low behind the boat on a phone that is easy to miss.)
//  One small mesh: WLN.n ribbons of WLN_SEG pieces, moved on the processor each frame (a few hundred numbers).
//  Fewer on Quality: low and with Movement: Less. Nothing to do with how she sails.
// =====================================================================
const WLN_SEG = 8;
const WLN = { n: 26, L: [], t: 0, on: true, g: 0, c: new THREE.Vector3() };
{
  const N = WLN.n,
    V = (WLN_SEG + 1) * 2,
    pos = new Float32Array(N * V * 3),
    al = new Float32Array(N * V),
    idx = [];
  for (let l = 0; l < N; l++)
    for (let s = 0; s < WLN_SEG; s++) {
      const a = l * V + s * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('al', new THREE.BufferAttribute(al, 1).setUsage(THREE.DynamicDrawUsage));
  g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color('#efe7da') } }, // (cream, the lightest colour there is: docs/DESIGN-STYLE.md, no white)
    vertexShader: 'attribute float al; varying float vA; void main(){ vA=al; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ if(vA<0.004) discard; gl_FragColor=vec4(uCol,vA); }',
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  WLN.m = new THREE.Mesh(g, m);
  WLN.m.frustumCulled = false;
  WLN.m.renderOrder = 3;
  scene.add(WLN.m);
  for (let l = 0; l < N; l++) WLN.L.push({ t: -1 });
}
function wlnTick(dt) {
  const M = WLN.m,
    pos = M.geometry.attributes.position.array,
    al = M.geometry.attributes.al.array,
    V = (WLN_SEG + 1) * 2,
    show = WLN.on && !(typeof MENU !== 'undefined' && MENU.title),
    max = SET.quality === 'low' || SET.still ? 10 : WLN.n,
    night = 1 - 0.55 * Math.min(1, DARK || 0);
  M.visible = show;
  if (!show) return;
  WLN.t -= dt;
  camera.getWorldPosition(WLN.c);
  for (let l = 0; l < WLN.n; l++) {
    const L = WLN.L[l],
      o = l * V;
    if (L.t < 0) {
      // a new one, somewhere round the boat where the wind blows (two tries a frame at the most, all lines together)
      if (l < max && WLN.t <= 0) {
        WLN.t = 0.035;
        // (every other try inside a gust that is near, if there is one: its patch of sea is full of them)
        const G = WLN.g++ % 2 ? GUST.find(g => g.on && g.life > 1 && g.life < g.T - 3 && Math.hypot(g.x - B.x, g.z - B.z) < 130) : null,
          a = Math.random() * TAU,
          r = G ? G.r * 0.9 * Math.sqrt(Math.random()) : 14 + 100 * Math.sqrt(Math.random()),
          x = (G ? G.x : B.x) + Math.sin(a) * r,
          z = (G ? G.z : B.z) + Math.cos(a) * r;
        if (groundH(x, z) < -0.8) {
          const w = windAt(x, z),
            k = G ? 1 : Math.max(0, Math.min(1, (w.ws - 0.28) / 0.75));
          // (the harder it blows there, the likelier a line is born there: a gust is full of them, a calm has none)
          if (Math.random() < (G ? 1 : k * k * 1.6 + 0.05 * k)) {
            L.x = x;
            L.z = z;
            L.dx = Math.sin(w.wf);
            L.dz = Math.cos(w.wf); // (down the wind: WIND.wf is the heading straight into it)
            L.v = G ? 15 + 8 * w.ws : 7 + 11 * w.ws;
            L.len = 5 + (G ? 10 : 9 * k) * (0.6 + 0.8 * Math.random());
            L.amp = 0.25 + 0.9 * Math.random();
            L.ph = Math.random() * TAU;
            L.h = 0.5 + 1.3 * Math.random();
            L.life = 1.6 + 1.6 * Math.random();
            L.t = 0;
            L.k = 0.5 + 0.3 * k;
            L.y = seaY(x, z);
          }
        }
      }
      if (L.t < 0) {
        if (L.live) {
          for (let i = 0; i < V; i++) al[o + i] = 0;
          L.live = 0;
        }
        continue;
      }
    }
    L.live = 1;
    L.t += dt;
    L.x += L.dx * L.v * dt;
    L.z += L.dz * L.v * dt;
    const u = L.t / L.life;
    if (u >= 1 || groundH(L.x, L.z) > -0.4) {
      L.t = -1;
      for (let i = 0; i < V; i++) al[o + i] = 0;
      L.live = 0;
      continue;
    }
    L.y += (seaY(L.x, L.z) - L.y) * Math.min(1, dt * 3);
    const d = Math.hypot(L.x - B.x, L.z - B.z),
      env = Math.sin(Math.PI * u) * L.k * night * (1 - Math.max(0, Math.min(1, (d - 75) / 45))) * Math.max(0, Math.min(1, (Math.hypot(WLN.c.x - L.x, WLN.c.z - L.z) - 7) / 12)), // (and not a fat bar right in front of the lens)
      px = -L.dz,
      pz = L.dx,
      // the ribbon turns its face to the camera: seen from low behind the boat a flat one was a hair
      ex = WLN.c.x - L.x,
      ey = WLN.c.y - (L.y + L.h),
      ez = WLN.c.z - L.z,
      bx = -L.dz * ey, // (across the line and across the way you look: dir x eye)
      by = L.dz * ex - L.dx * ez,
      bz = L.dx * ey,
      bl = Math.hypot(bx, by, bz) || 1,
      cd = Math.hypot(ex, ey, ez),
      wide = (0.028 + cd * 0.0017) / bl; // (and a little wider far off, so it stays a line on a phone)
    for (let s = 0; s <= WLN_SEG; s++) {
      const q = s / WLN_SEG,
        back = q * L.len,
        side = L.amp * Math.sin(q * 3.4 + L.ph + L.t * 1.3) * q, // (the tail swings a little; the head runs straight)
        cx = L.x - L.dx * back + px * side,
        cz = L.z - L.dz * back + pz * side,
        wd = wide * (Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.04)) + 0.1),
        i = (o + s * 2) * 3,
        a = env * Math.sin(Math.PI * q) ** 0.7;
      pos[i] = cx + bx * wd;
      pos[i + 1] = L.y + L.h + by * wd;
      pos[i + 2] = cz + bz * wd;
      pos[i + 3] = cx - bx * wd;
      pos[i + 4] = L.y + L.h - by * wd;
      pos[i + 5] = cz - bz * wd;
      al[o + s * 2] = al[o + s * 2 + 1] = a;
    }
  }
  M.geometry.attributes.position.needsUpdate = true;
  M.geometry.attributes.al.needsUpdate = true;
}
SEA_TICKS.push(wlnTick);
