// =====================================================================
//  MESHY MODELS: swap the game's own models for ones you made in Meshy (or anywhere: any .glb / .gltf)
//
//  On your phone: Developer buttons on → DEV → "Models (Meshy)". Pick a slot, choose the .glb you downloaded,
//  and it replaces that model at once: sized, turned and set on the water for you. Fine-tune it with the
//  sliders. It's kept on this phone (in the browser's storage) until you remove it.
//
//  For the real game: the same files go in assets/meshy/ with tools/meshy-bake.mjs, which writes
//  assets/meshy/manifest.json. Those load for everyone; a file you picked on the phone still wins.
//
//  A slot is one kind of model. Boats swap only their hull by default, so the sails still work
//  (switch "whole model" on for a ship with its own sails). The sailor keeps his animations if the
//  model has them (Meshy's "rig + animate": idle / walk / sit are found by name).
// =====================================================================
const MESHY = {
  slots: [
    {
      id: 'sailor',
      label: 'The sailor',
      size: 1.62,
      note: 'you, on your boat · height 1.6 m · a rigged model keeps its animations'
    },
    {
      id: 'boat',
      label: 'Your boat',
      hull: true,
      note: 'hull and deck (the sail stays the game’s, unless “whole model”) · about 5.5 m long'
    },
    { id: 'pirate', label: 'Pirate ship', hull: true, note: 'the black ship · about 10 m long on the water' },
    { id: 'cog', label: 'Trading cog', hull: true, note: 'the trading ship that sails between harbours' },
    { id: 'rival', label: 'Race boats', hull: true, note: 'Admiral Vane and the race buoys’ rivals' },
    { id: 'ketch', label: 'Quest boats', hull: true, note: 'boats that turn up in stories and jobs' },
    { id: 'kraken', label: 'Kraken head', note: 'the head (its arms stay the game’s) · about 18 m across' },
    { id: 'whale', label: 'Whale', note: 'the whale that surfaces near you · about 12 m long' },
    { id: 'buoy', label: 'Buoys', note: 'race and channel buoys · about 3 m tall' }
  ],
  live: {}, // slot → the models in the game right now that it applies to
  use: {}, // slot → { name, scene, anims, tune, from: 'phone' | 'game', tris, tex }
  db: null
};
const MESHY_TUNE0 = { scale: 1, turn: 0, y: 0, fwd: 0, whole: false, look: 'toon' };
const meshySlot = id => MESHY.slots.find(s => s.id === id);

// ---------- the models in the game each slot reaches ----------
function meshyTrack(id, host) {
  (MESHY.live[id] = MESHY.live[id] || []).push(host);
  if (MESHY.use[id]) meshyApply(id, host);
  return host;
}
function meshyHosts(id) {
  let L = (MESHY.live[id] || []).filter(h => h && (h.parent || h === boat));
  if (id === 'boat') L = [boat];
  if (id === 'whale' && typeof WH !== 'undefined') L = [WH.g];
  if (id === 'buoy' && typeof BUOYS !== 'undefined') L = BUOYS.map(e => e.g);
  MESHY.live[id] = L;
  return L;
}
// models made while you play: catch them as they're built
{
  const _r = mkRival;
  mkRival = function (col) {
    const r = _r.apply(this, arguments);
    const id =
      col === 0x262428
        ? 'pirate'
        : col === 0x6a3a24
          ? 'cog'
          : col === 0x6a4a3a || col === 0x7a8a6a
            ? 'ketch'
            : 'rival';
    meshyTrack(id, r.g);
    return r;
  };
  const _k = krakenHead;
  krakenHead = function () {
    return meshyTrack('kraken', _k.apply(this, arguments));
  };
  const _b = buildBuoy;
  buildBuoy = function () {
    const e = _b.apply(this, arguments);
    meshyTrack('buoy', e.g);
    return e;
  };
}

// ---------- putting a model in place of the game's ----------
// the game's own parts that go: everything (whole), or for boats only what sits low (hull, deck, fittings)
function meshyParts(id, host, whole) {
  const keep = new Set([B.rig, B.hero && B.hero.g, B.shadow, host.userData.meshyG].filter(Boolean));
  host.updateMatrixWorld(true);
  const inv = host.matrixWorld.clone().invert();
  const out = [];
  for (const c of host.children) {
    if (keep.has(c) || c.userData.meshyKeep || c.isPoints || c.isSprite) continue;
    // effects (spray, wake, glow: anything see-through) stay
    let fx = false;
    c.traverse(q => {
      for (const m of [].concat(q.material || []))
        if (m.transparent || m.blending === THREE.AdditiveBlending) fx = true;
    });
    if (fx) continue;
    if (!whole && meshySlot(id).hull) {
      const bb = new THREE.Box3().setFromObject(c, true);
      if (bb.isEmpty()) continue;
      bb.applyMatrix4(inv);
      if (bb.max.y > 1.7 && !c.userData.low) continue; // the mast and the sail stay
    }
    out.push(c);
  }
  return out;
}
function meshyLook(src, look) {
  if (look === 'original') return src;
  const one = m => {
    const t = new THREE.MeshToonMaterial({
      color: m.color ? m.color.clone() : new THREE.Color(1, 1, 1),
      map: m.map || null,
      vertexColors: !!m.vertexColors,
      transparent: !!m.transparent,
      alphaTest: m.alphaTest || 0,
      gradientMap: FK.mat().gradientMap
    });
    t.userData.noPoly = true;
    t.name = m.name;
    return t;
  };
  return Array.isArray(src) ? src.map(one) : one(src);
}
function meshyApply(id, host) {
  const U = MESHY.use[id],
    S = meshySlot(id);
  const ud = host.userData;
  // undo what was there
  if (ud.meshyG) {
    host.remove(ud.meshyG);
    ud.meshyG = null;
  }
  for (const c of ud.meshyHid || []) c.visible = c.userData.meshyVis !== false;
  ud.meshyHid = [];
  if (!U) return;
  if (id === 'sailor') return meshySailor(U);
  const T = Object.assign({}, MESHY_TUNE0, U.tune);
  const parts = meshyParts(id, host, T.whole);
  // how big the game's parts were (in the host's own space): the new model takes their place
  host.updateMatrixWorld(true);
  const inv = host.matrixWorld.clone().invert(),
    box = new THREE.Box3();
  for (const c of parts) {
    const b = new THREE.Box3().setFromObject(c, true);
    if (!b.isEmpty()) box.union(b.applyMatrix4(inv));
  }
  if (box.isEmpty()) box.set(new THREE.Vector3(-1, 0, -2.5), new THREE.Vector3(1, 1.5, 2.5));
  for (const c of parts) {
    c.userData.meshyVis = c.visible;
    c.visible = false;
    ud.meshyHid.push(c);
  }
  const g = new THREE.Group(),
    o = MDL.utils ? MDL.utils.clone(U.scene) : U.scene.clone(true);
  o.traverse(m => {
    if (m.isMesh) {
      m.material = meshyLook(m.material, T.look);
      m.castShadow = true;
    }
  });
  g.add(o);
  g.userData.meshyKeep = true;
  // lie it along the same way as the game's model (its long side with the long side), then the tune
  const mb = new THREE.Box3().setFromObject(o, true),
    ms = mb.getSize(new THREE.Vector3()),
    ts = box.getSize(new THREE.Vector3());
  const longZ = ts.z >= ts.x,
    mLongZ = ms.z >= ms.x;
  o.rotation.y = (longZ !== mLongZ ? Math.PI / 2 : 0) + (T.turn * Math.PI) / 180;
  o.updateMatrixWorld(true);
  const rb = new THREE.Box3().setFromObject(o, true),
    rs = rb.getSize(new THREE.Vector3());
  const s = (Math.max(ts.x, ts.z) / Math.max(0.001, Math.max(rs.x, rs.z))) * T.scale;
  g.scale.setScalar(s);
  const c = rb.getCenter(new THREE.Vector3()),
    tc = box.getCenter(new THREE.Vector3());
  o.position.set(-c.x, -rb.min.y, -c.z);
  g.position.set(tc.x, box.min.y + T.y, tc.z + T.fwd);
  host.add(g);
  ud.meshyG = g;
}
// the sailor: in place of the game's model, with its animations if it has them
function meshySailor(U, tries) {
  // wait for the game's own sailor to be in first (else it would arrive after and take his place again)
  if (!B.hero || !MDL.loader || (MODELS.hero && !B.hero.boatModel)) {
    if ((tries || 0) < 40) setTimeout(() => MESHY.use.sailor === U && meshySailor(U, (tries || 0) + 1), 500);
    return;
  }
  const T = Object.assign({}, MESHY_TUNE0, U.tune);
  const pick = re => (U.anims.find(a => re.test(a.name)) || {}).name;
  const first = U.anims[0] && U.anims[0].name;
  if (MESHY.hero0 === undefined) MESHY.hero0 = MDL.hero || null;
  MDL.hero = {
    gltf: { scene: U.scene, animations: U.anims },
    height: MESHY.hero0 ? MESHY.hero0.height * T.scale : 1.62 * T.scale,
    boatY: (MESHY.hero0 ? MESHY.hero0.boatY : -0.5) + T.y,
    turn: T.turn,
    anims: {
      idle: pick(/idle|stand|breath/i) || first,
      walk: pick(/walk|run/i) || first,
      sit: pick(/sit/i) || pick(/idle/i) || first
    },
    colors: null,
    dress: false
  };
  meshyHeroSwap();
}
function meshyHeroSwap() {
  const H = B.hero;
  if (!H) return;
  if (H.boatModel) {
    H.boatModel.w.parent && H.boatModel.w.parent.remove(H.boatModel.w);
    const i = MDL.mixers.indexOf(H.boatModel.mix);
    if (i >= 0) MDL.mixers.splice(i, 1);
    H.boatModel = null;
  }
  // (the cap and beard of the game's sailor were hung on its head bone, so they go with it)
  if (MDL.hero) modelsHeroUse();
  else H.flip.visible = true;
}
function meshyRefresh(id) {
  if (id === 'sailor') {
    if (MESHY.use.sailor) meshySailor(MESHY.use.sailor);
    else if (MESHY.hero0 !== undefined) {
      MDL.hero = MESHY.hero0; // (null: the figure built in code)
      meshyHeroSwap();
    }
    return;
  }
  for (const h of meshyHosts(id)) meshyApply(id, h);
}

// ---------- reading a file ----------
async function meshyLoader() {
  if (MDL.loader) return MDL.loader;
  const [{ GLTFLoader }, SU] = await Promise.all([
    import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js'),
    import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/SkeletonUtils.js')
  ]);
  MDL.loader = MDL.loader || new GLTFLoader();
  MDL.utils = MDL.utils || SU;
  return MDL.loader;
}
function meshyStats(scene) {
  let tris = 0,
    tex = 0;
  scene.traverse(m => {
    if (!m.isMesh) return;
    const g = m.geometry;
    tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
    for (const mt of [].concat(m.material))
      if (mt.map && mt.map.image) tex = Math.max(tex, mt.map.image.width || 0);
  });
  return { tris: Math.round(tris), tex };
}
async function meshyParse(buf) {
  const L = await meshyLoader();
  return new Promise((ok, no) => L.parse(buf, '', ok, no));
}
async function meshyUse(id, gltf, name, tune, from) {
  const st = meshyStats(gltf.scene);
  MESHY.use[id] = {
    name,
    scene: gltf.scene,
    anims: gltf.animations || [],
    tune: Object.assign({}, MESHY_TUNE0, tune),
    from,
    ...st
  };
  meshyRefresh(id);
}

// ---------- kept on the phone (IndexedDB: a model file is too big for the save) ----------
function meshyDB() {
  if (MESHY.db) return MESHY.db;
  MESHY.db = new Promise((ok, no) => {
    const r = indexedDB.open('openSeaMeshy', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('slots');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  return MESHY.db;
}
async function meshyStore(id, val) {
  const db = await meshyDB();
  return new Promise((ok, no) => {
    const tx = db.transaction('slots', 'readwrite');
    if (val) tx.objectStore('slots').put(val, id);
    else tx.objectStore('slots').delete(id);
    tx.oncomplete = ok;
    tx.onerror = () => no(tx.error);
  });
}
async function meshyStored() {
  const db = await meshyDB();
  return new Promise(ok => {
    const out = {},
      tx = db.transaction('slots', 'readonly'),
      req = tx.objectStore('slots').openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return ok(out);
      out[c.key] = c.value;
      c.continue();
    };
    req.onerror = () => ok(out);
  });
}

// ---------- at the start: the game's own baked models, then the ones on this phone ----------
async function meshyStart() {
  if (TEST.on && !TEST.meshy) return;
  let man = null;
  try {
    const r = await fetch('assets/meshy/manifest.json', { cache: 'no-cache' });
    if (r.ok) man = await r.json();
  } catch (e) {}
  let mine = {};
  try {
    mine = await meshyStored();
  } catch (e) {}
  const ids = new Set([...Object.keys(man || {}), ...Object.keys(mine)]);
  if (!ids.size) return;
  for (const id of ids) {
    if (!meshySlot(id)) continue;
    try {
      if (mine[id]) await meshyUse(id, await meshyParse(mine[id].buf), mine[id].name, mine[id].tune, 'phone');
      else if (man[id]) {
        const L = await meshyLoader();
        const g = await new Promise((ok, no) => L.load(man[id].file, ok, undefined, no));
        await meshyUse(id, g, man[id].file.split('/').pop(), man[id].tune, 'game');
      }
    } catch (e) {
      console.warn('meshy: ' + id, e);
    }
  }
  if (typeof shaderWarm === 'function') setTimeout(shaderWarm, 500);
}
// once the sailor's own model is in (so it can be swapped), and the world is built
setTimeout(() => meshyStart(), 2500);

// ---------- the panel ----------
function meshyPanel() {
  let p = $('meshyP');
  if (!p) {
    p = document.createElement('div');
    p.id = 'meshyP';
    document.body.append(p);
    const st = document.createElement('style');
    st.textContent =
      '#meshyP{position:fixed;inset:6% 4% auto 4%;max-height:86%;overflow:auto;z-index:60;background:rgba(250,244,230,.97);color:#2b2118;border-radius:10px;padding:12px 12px 16px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
      '#meshyP h3{margin:0 0 4px;font:600 17px Georgia,serif}#meshyP .sl{border-top:1px solid #d9ccb0;padding:8px 0}#meshyP .sl b{font-size:15px}' +
      '#meshyP small{display:block;color:#6d5a44}#meshyP button,#meshyP label.f{font:13px system-ui;margin:4px 6px 0 0;padding:6px 10px;border-radius:6px;border:1px solid #8a7356;background:#fff8ea;color:#2b2118;display:inline-block}' +
      '#meshyP .on{color:#2f6b3e;font-weight:600}#meshyP .warn{color:#a3402a}#meshyP input[type=range]{width:100%}#meshyP .tn{display:grid;grid-template-columns:70px 1fr 44px;gap:2px 6px;align-items:center;margin-top:6px;font-size:12px}' +
      '#meshyP .x{position:absolute;right:8px;top:6px;border:0;background:none;font-size:22px}';
    document.head.append(st);
  }
  p.style.display = 'block';
  p.innerHTML =
    '<button class="x">×</button><h3>Models (Meshy)</h3><small>Choose a .glb from Meshy for a slot: it replaces the game’s model straight away and stays on this phone. ' +
    'Keep it light: ships under 15k triangles, small things under 5k, textures 1024 px.</small>';
  p.querySelector('.x').onclick = () => (p.style.display = 'none');
  for (const S of MESHY.slots) {
    const U = MESHY.use[S.id],
      d = document.createElement('div');
    d.className = 'sl';
    const heavy =
      U &&
      (U.tris >
        (S.hull || S.id === 'kraken' || S.id === 'whale' ? 15000 : S.id === 'sailor' ? 10000 : 5000) ||
        U.tex > 1024);
    d.innerHTML =
      '<b>' +
      S.label +
      '</b> ' +
      (U
        ? '<span class="on">· ' + U.name + (U.from === 'game' ? ' (in the game)' : '') + '</span>'
        : '<span>· the game’s own</span>') +
      '<small>' +
      S.note +
      '</small>' +
      (U
        ? '<small class="' +
          (heavy ? 'warn' : '') +
          '">' +
          U.tris.toLocaleString() +
          ' triangles' +
          (U.tex ? ' · textures ' + U.tex + ' px' : '') +
          (U.anims.length ? ' · ' + U.anims.length + ' animations' : '') +
          (heavy ? ' · heavy for a phone' : '') +
          '</small>'
        : '');
    const lab = document.createElement('label');
    lab.className = 'f';
    lab.textContent = U ? 'Choose another file' : 'Choose a .glb file';
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.glb,.gltf,model/gltf-binary';
    inp.style.display = 'none';
    inp.onchange = async () => {
      const f = inp.files[0];
      if (!f) return;
      hint('loading ' + f.name + ' …');
      try {
        const buf = await f.arrayBuffer();
        const tune = (MESHY.use[S.id] && MESHY.use[S.id].tune) || {};
        await meshyUse(S.id, await meshyParse(buf), f.name, tune, 'phone');
        await meshyStore(S.id, { name: f.name, buf, tune });
        hint(S.label + ': ' + f.name + ' is in');
        if (typeof shaderWarm === 'function') shaderWarm();
      } catch (e) {
        hint('could not read that file: ' + e.message);
        console.error(e);
      }
      meshyPanel();
    };
    lab.append(inp);
    d.append(lab);
    const btn = (t, fn) => {
      const b = document.createElement('button');
      b.textContent = t;
      b.onclick = fn;
      d.append(b);
    };
    btn('Show me', () => meshyShow(S.id));
    if (U) {
      if (S.hull)
        btn(U.tune.whole ? 'Hull only (game’s sail)' : 'Whole model (its own sails)', () => {
          U.tune.whole = !U.tune.whole;
          meshySave(S.id);
          meshyPanel();
        });
      btn(U.tune.look === 'original' ? 'Game look (toon)' : 'Model’s own look', () => {
        U.tune.look = U.tune.look === 'original' ? 'toon' : 'original';
        meshySave(S.id);
        meshyPanel();
      });
      if (U.from === 'phone')
        btn('Remove', async () => {
          await meshyStore(S.id, null);
          delete MESHY.use[S.id];
          meshyRefresh(S.id);
          meshyStart();
          meshyPanel();
        });
      btn('Copy settings', () => {
        const t = JSON.stringify({ [S.id]: U.tune });
        try {
          navigator.clipboard.writeText(t);
          hint('settings copied: send them with the file');
        } catch (e) {
          hint(t);
        }
      });
      // the sliders
      const tn = document.createElement('div');
      tn.className = 'tn';
      for (const [k, name, lo, hi, step] of [
        ['scale', 'Size', 0.3, 2.5, 0.01],
        ['turn', 'Turn', -180, 180, 1],
        ['y', 'Up/down', -2, 2, 0.02],
        ['fwd', 'Fore/aft', -3, 3, 0.02]
      ]) {
        if (S.id === 'sailor' && k === 'fwd') continue;
        const l = document.createElement('span');
        l.textContent = name;
        const r = document.createElement('input');
        Object.assign(r, { type: 'range', min: lo, max: hi, step, value: U.tune[k] });
        const v = document.createElement('span');
        v.textContent = (+U.tune[k]).toFixed(k === 'turn' ? 0 : 2);
        r.oninput = () => {
          U.tune[k] = +r.value;
          v.textContent = (+r.value).toFixed(k === 'turn' ? 0 : 2);
          clearTimeout(MESHY.tT);
          MESHY.tT = setTimeout(() => meshySave(S.id), 120);
        };
        tn.append(l, r, v);
      }
      d.append(tn);
    }
    p.append(d);
  }
}
async function meshySave(id) {
  meshyRefresh(id);
  const U = MESHY.use[id];
  if (!U || U.from !== 'phone') return;
  try {
    const all = await meshyStored();
    if (all[id]) await meshyStore(id, Object.assign(all[id], { tune: U.tune }));
  } catch (e) {}
}
// put one of that slot's models just off your bow for a look (or point the camera at yours)
function meshyShow(id) {
  if (id === 'sailor' || id === 'boat') return hint('it’s on your boat: look at her');
  if (id === 'whale' && typeof WH !== 'undefined') {
    WH.g.visible = true;
    WH.g.position.set(B.x - Math.sin(B.h) * 30, -1, B.z - Math.cos(B.h) * 30);
    WH.t = -30;
    return;
  }
  const a = B.h + Math.PI + 0.5,
    x = B.x + Math.sin(a) * 26,
    z = B.z + Math.cos(a) * 26;
  let g;
  if (id === 'kraken') g = krakenHead();
  else if (id === 'buoy') g = buildBuoy({ id: 0 }).g;
  else
    g = mkRival(
      id === 'pirate' ? 0x262428 : id === 'cog' ? 0x6a3a24 : id === 'ketch' ? 0x6a4a3a : 0x2f5a7a,
      0xe9dcc0
    ).g;
  if (id === 'cog') g.scale.setScalar(1.9);
  g.position.set(x, 0, z);
  g.rotation.y = B.h + 1.2;
  scene.add(g);
  hint('there it is, off your bow (gone in 40 s)');
  setTimeout(() => scene.remove(g), 40000);
  return g;
}
DEV.sections.push(['Models', [['Models (Meshy)…', () => meshyPanel()]]]);
