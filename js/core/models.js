// =====================================================================
//  BETTER MESHES LATER: real 3D models (.glb) can replace the built-in people without touching any other code.
//
//  How to add one:
//   1. Put the .glb file in the assets/ folder (a rigged, animated model from Meshy, Mixamo, Blender, a CC0 pack ...).
//   2. Fill in its line below and reload. Leave a line null (or the list empty) to keep the built-in figures.
//
//   hero:   the main character.  anims: the names of the clips inside the .glb to play for each state
//           (open the file in https://gltf-viewer.donmccurdy.com to see the clip names).
//   people: islanders. Each island picks one at random for each islander, tinted a little so no two match.
//   height: how tall the model should stand in the game, in metres (it is scaled to that).
//   turn:   extra turn in degrees if the model faces the wrong way (most face +z: 0; some need 180).
// =====================================================================
const MODELS = {
  // people: "Animated Men / Women Characters" by Quaternius (quaternius.com), CC0 - free for any use, credit not required
  hero: {
    file: 'assets/people/Male_Casual.json',
    height: 1.62,
    boatY: -0.5,
    turn: 180,
    anims: { idle: 'Idle', walk: 'Walk', sit: 'Sitting' },
    // the old salt: a yellow oilskin, navy trousers, dark boots, a dark beard and a captain's cap (see modelsHeroDress)
    colors: { Shirt: '#e3b445', Pants: '#2f3f66', Socks: '#4a3a32', Hair: '#4b3b31' },
    dress: true
  },
  people: [
    { file: 'assets/people/Male_LongSleeve.json', height: 1.72, idle: 'Idle', extra: ['Clapping'] },
    { file: 'assets/people/Male_Shirt.json', height: 1.7, idle: 'Idle' },
    { file: 'assets/people/Male_Suit.json', height: 1.7, idle: 'Idle' },
    { file: 'assets/people/Female_Alternative.json', height: 1.62, idle: 'Idle', extra: ['Clapping'] },
    { file: 'assets/people/Female_Casual.json', height: 1.62, idle: 'Idle' },
    { file: 'assets/people/Female_Dress.json', height: 1.6, idle: 'Idle' },
    { file: 'assets/people/Female_TankTop.json', height: 1.62, idle: 'Idle', extra: ['Clapping'] }
  ]
};
// --------------------------------------------------------------------
const MDL_BGU = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/BufferGeometryUtils.js';
const MDL = {
  loader: null,
  utils: null,
  hero: null,
  people: [],
  mixers: [],
  heroMix: null,
  heroActs: {},
  heroState: '',
  ready: false
};
// the islands leave out their built-in islanders (keeping only where they stand) when there are models to put there
if (MODELS.people && MODELS.people.length) window.__extPeople = true;
async function modelsLoad() {
  if (!MODELS.hero && !(MODELS.people && MODELS.people.length)) return;
  try {
    const [{ GLTFLoader }, SU] = await Promise.all([
      import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js'),
      import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/SkeletonUtils.js')
    ]);
    MDL.loader = new GLTFLoader();
    MDL.utils = SU;
  } catch (e) {
    console.warn('models: could not load the glTF loader', e);
    window.__extPeople = false;
    return;
  }
  try {
    MDL.BGU = await import(MDL_BGU);
  } catch (e) {}
  const get = (f, colors) =>
    new Promise((ok, no) =>
      MDL.loader.load(
        f,
        g => {
          // new colours for the model's parts (by material name), before the parts are merged into one
          if (colors)
            g.scene.traverse(o => {
              if (o.isMesh) for (const mt of [].concat(o.material)) if (colors[mt.name] && mt.color) mt.color.set(colors[mt.name]);
            });
          try {
            modelsMerge(g.scene);
          } catch (e) {
            console.warn('models: merge', e);
          }
          ok(g);
        },
        undefined,
        no
      )
    );
  if (MODELS.hero)
    try {
      MDL.hero = Object.assign({ gltf: await get(MODELS.hero.file, MODELS.hero.colors) }, MODELS.hero);
      modelsHeroUse();
    } catch (e) {
      console.warn('models: hero', MODELS.hero.file, e);
    }
  for (const p of MODELS.people || [])
    try {
      MDL.people.push(Object.assign({ gltf: await get(p.file) }, p));
    } catch (e) {
      console.warn('models: islander', p.file, e);
    }
  if (!MDL.people.length) window.__extPeople = false; // (islands built from now on get the built-in people again)
  MDL.ready = true;
}
// one draw call per person: the pieces (skin, shirt, hair ...) that share a skeleton become one mesh, their colours kept per vertex
function modelsMerge(root) {
  const B = MDL.BGU;
  if (!B) return;
  const groups = new Map();
  root.traverse(o => {
    if (o.isSkinnedMesh && !Array.isArray(o.material)) {
      const k = o.skeleton;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(o);
    }
  });
  for (const [sk, L] of groups) {
    if (L.length < 2) continue;
    const p0 = L[0].parent;
    if (L.some(m => m.parent !== p0 || !m.bindMatrix.equals(L[0].bindMatrix))) continue;
    const geos = L.map(m => {
      m.updateMatrix();
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const n of Object.keys(g.attributes))
        if (!['position', 'normal', 'skinIndex', 'skinWeight'].includes(n)) g.deleteAttribute(n);
      g.applyMatrix4(m.matrix);
      const c = m.material.color || new THREE.Color(1, 1, 1),
        n = g.attributes.position.count,
        col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.morphAttributes = {};
      return g;
    });
    const G = B.mergeGeometries(geos, false);
    if (!G) continue;
    const M = new THREE.SkinnedMesh(G, new THREE.MeshStandardMaterial({ vertexColors: true }));
    M.name = 'person';
    M.bind(sk, L[0].bindMatrix);
    p0.add(M);
    for (const m of L) {
      p0.remove(m);
      m.geometry.dispose();
    }
  }
}
// fit a model to a height, stand it on y=0, turn it
function modelsFit(obj, height, turn) {
  obj.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(obj, true),
    h = Math.max(0.01, bb.max.y - bb.min.y),
    s = (height || 1.7) / h;
  obj.scale.multiplyScalar(s);
  obj.position.y -= bb.min.y * s;
  obj.rotation.y += ((turn || 0) * Math.PI) / 180;
  obj.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.frustumCulled = false;
      if (o.material) {
        const toon = m => {
          const t = new THREE.MeshToonMaterial({
            color: m.color ? m.color.clone() : new THREE.Color(1, 1, 1),
            vertexColors: !!m.vertexColors,
            gradientMap: FK.mat().gradientMap
          });
          t.userData.noPoly = true;
          t.name = m.name;
          return t;
        };
        o.material = Array.isArray(o.material) ? o.material.map(toon) : toon(o.material);
      }
    }
  });
  return obj;
}
function modelsClip(gltf, name) {
  if (!name) return null;
  const L = gltf.animations || [];
  const c =
    L.find(a => a.name === name) ||
    L.find(a => a.name.toLowerCase().includes(String(name).toLowerCase())) ||
    null;
  // a "Sitting" clip sits down, stays, and stands up again: loop only the part where it stays seated
  // (the clip's keys were thinned, so it is not cut: the action is kept between 25% and 75% instead, see modelsKeepSeated)
  if (c && /sitting/i.test(c.name)) c.userData = { seat: [c.duration * 0.25, c.duration * 0.75] };
  return c;
}
// the main character: hide the built-in figure in the boat and ashore, put the model in its place
function modelsHeroUse() {
  const M = MDL.hero;
  if (!M) return;
  const mk = parent => {
    const o = MDL.utils.clone(M.gltf.scene);
    const w = new THREE.Group();
    w.add(o);
    modelsFit(o, M.height, M.turn);
    parent.add(w);
    const mix = new THREE.AnimationMixer(o),
      acts = {};
    for (const k of ['idle', 'walk', 'sit']) {
      const c = modelsClip(M.gltf, (M.anims || {})[k]);
      if (c) acts[k] = mix.clipAction(c);
    }
    MDL.mixers.push(mix);
    return { w, mix, acts };
  };
  if (B.hero) {
    B.hero.flip.visible = false;
    B.hero.boatModel = mk(B.hero.g);
    B.hero.boatModel.w.scale.setScalar(1 / B.hero.g.scale.x);
    B.hero.boatModel.w.position.y = (M.boatY || 0) / B.hero.g.scale.x;
    try {
      modelsHeroDress(B.hero.boatModel.w, M);
    } catch (e) {
      console.warn('models: dressing the hero', e);
    }
  }
}
// the hero's own look: recolour the model's parts, then a captain's cap with a gold anchor and a full beard,
// both hung on the head bone so they move with every animation
function modelsHeroDress(w, M) {
  const o = w.children[0];
  o.traverse(m => {
    if (!m.isMesh) return;
    for (const mt of [].concat(m.material)) if (M.colors && M.colors[mt.name]) mt.color.set(M.colors[mt.name]);
  });
  if (!M.dress) return;
  const head = o.getObjectByName('Head');
  if (!head) return;
  w.updateMatrixWorld(true);
  const Hw = M.height || 1.65,
    P = head.getWorldPosition(new THREE.Vector3()),
    q = o.getWorldQuaternion(new THREE.Quaternion()),
    fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(),
    up = new THREE.Vector3(0, 1, 0);
  // the head, from the model's height: about a seventh of it, sitting on the head bone (at the base of the skull)
  const hH = Hw * 0.145,
    hR = Hw * 0.068,
    top = P.y + hH * 1.05,
    C = new THREE.Vector3(P.x, P.y + hH * 0.5, P.z);
  const mat = c => {
    const t = new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: FK.mat().gradientMap });
    t.userData.noPoly = true;
    return t;
  };
  const put = (geo, c, pos, rotY, sc) => {
    const m = new THREE.Mesh(geo, mat(c));
    m.position.copy(pos);
    m.rotation.y = rotY || 0;
    if (sc) m.scale.set(sc[0], sc[1], sc[2]);
    m.castShadow = true;
    scene.add(m); // place it in the world first, then hand it to the head bone keeping where it is
    m.updateMatrixWorld(true);
    head.attach(m);
    return m;
  };
  const face = Math.atan2(fwd.x, fwd.z);
  // the cap: a navy crown wider at the top, a dark band, a short black peak, a gold anchor on the front
  const capY = top - hH * 0.08;
  put(new THREE.CylinderGeometry(hR * 1.22, hR * 1.04, hH * 0.3, 10), '#2b3a5c', C.clone().setY(capY), face);
  put(new THREE.CylinderGeometry(hR * 1.06, hR * 1.06, hH * 0.1, 10), '#1c2538', C.clone().setY(capY - hH * 0.17), face);
  put(new THREE.CylinderGeometry(hR * 0.72, hR * 0.72, hH * 0.035, 10, 1, false, -Math.PI / 2, Math.PI), '#16181d', C.clone().setY(capY - hH * 0.2).addScaledVector(fwd, hR * 0.72), face, [1, 1, 0.9]);
  put(new THREE.BoxGeometry(hR * 0.26, hH * 0.13, hR * 0.05), '#e2b54a', C.clone().setY(capY + hH * 0.01).addScaledVector(fwd, hR * 1.14), face);
  // the beard: full and dark, round the jaw and over the chin, with a moustache
  put(new THREE.SphereGeometry(1, 9, 6), '#4b3b31', C.clone().addScaledVector(up, -hH * 0.26).addScaledVector(fwd, hR * 0.5), face, [hR * 0.95, hH * 0.32, hR * 0.68]);
  put(new THREE.BoxGeometry(hR * 0.95, hH * 0.07, hR * 0.2), '#4b3b31', C.clone().addScaledVector(up, -hH * 0.08).addScaledVector(fwd, hR * 0.98), face);
}
function modelsPlay(R, state) {
  if (!R) return;
  if (R.state === state) {
    modelsKeepSeated(R.acts[state]);
    return;
  }
  const a = R.acts[state] || R.acts.idle;
  if (!a) return;
  for (const k in R.acts) if (R.acts[k] !== a) R.acts[k].fadeOut(0.3);
  a.reset().fadeIn(0.3).play();
  const se = a.getClip().userData && a.getClip().userData.seat;
  if (se) a.time = se[0];
  R.state = state;
}
function modelsKeepSeated(a) {
  const se = a && a.getClip().userData && a.getClip().userData.seat;
  if (se && a.time > se[1]) a.time = se[0];
}
// islanders: when a storybook island has been built, stand a model on each place it kept
function modelsIsland(e) {
  if (!MDL.people.length || !e.lab || !e.lab.people || e.lab.extDone) return;
  e.lab.extDone = true;
  const r = rng(((e.o.x * 73) ^ (e.o.z * 31)) >>> 0);
  for (const q of e.lab.people) {
    if (q.length < 4) continue;
    const M = MDL.people[Math.floor(r() * MDL.people.length)],
      o = MDL.utils.clone(M.gltf.scene),
      w = new THREE.Group();
    w.add(o);
    modelsFit(o, (M.height || 1.6) * (0.9 + r() * 0.2), M.turn);
    o.traverse(m => {
      if (m.isMesh && m.material && m.material.color) {
        m.material = m.material.clone();
        m.material.userData.noPoly = true;
        if (m.material.vertexColors)
          m.material.color.setRGB(0.86 + r() * 0.14, 0.86 + r() * 0.14, 0.86 + r() * 0.14);
        else m.material.color.offsetHSL((r() - 0.5) * 0.08, (r() - 0.5) * 0.2, (r() - 0.5) * 0.12);
      }
    });
    w.position.set(q[0], q[2], q[1]);
    w.rotation.y = -q[3];
    e.lab.root.add(w);
    const ex = (M.extra || []).filter(() => r() < 0.15),
      nm = ex.length ? ex[0] : M.idle || 'idle';
    const c = modelsClip(M.gltf, nm) || modelsClip(M.gltf, M.idle || 'idle');
    if (c) {
      const mix = new THREE.AnimationMixer(o),
        a = mix.clipAction(c);
      a.time = r() * c.duration;
      a.timeScale = 0.85 + r() * 0.3;
      a.play();
      mix.w = w;
      MDL.mixers.push(mix);
    }
  }
}
if (typeof labSwap === 'function') {
  const _ls = labSwap;
  labSwap = function (e, on, built, ms) {
    const r = _ls(e, on, built, ms);
    if (on) modelsIsland(e);
    else if (e.lab === null) MDL.mixers = MDL.mixers.filter(m => !m.w || m.w.parent);
    return r;
  };
}
const _mdlV = new THREE.Vector3(),
  _mdlP = new THREE.Vector3(),
  _mdlL = new THREE.Vector3();
function modelsTick(dt) {
  if (!MDL.ready) return;
  if (B.hero && B.hero.boatModel) modelsPlay(B.hero.boatModel, 'sit');
  // only the nearest dozen islanders are drawn and animated (a crowd further off is a few pixels each)
  MDL.cap = MDL.cap || new Set();
  if (!MDL.capT || (MDL.capT -= dt) < 0) {
    MDL.capT = 0.5;
    const L = [];
    for (const m of MDL.mixers)
      if (m.w && m.w.parent) {
        m.w.getWorldPosition(_mdlV);
        L.push([_mdlV.distanceTo(camera.position), m]);
      }
    L.sort((a, b) => a[0] - b[0]);
    MDL.cap = new Set(
      L.filter(q => q[0] < (MOBILE ? 100 : 140))
        .slice(0, MOBILE ? 12 : 20)
        .map(q => q[1])
    );
  }
  for (const m of MDL.mixers) {
    if (m.w) {
      if (!m.w.parent) continue;
      m.w.getWorldPosition(_mdlV);
      // people further than ~110 m are a few pixels tall: not drawn and not animated
      const near = MDL.cap.has(m);
      if (m.w.visible !== near) m.w.visible = near;
      if (!near) continue;
    }
    m.update(dt);
  }
  if (MDL.people.length) for (const e of ISL) if (e.lab && !e.lab.extDone) modelsIsland(e);
}
modelsLoad();
