// ---------- the save game ----------
//  One record (LOG) in localStorage, with a version number. Rules that keep old saves working as the game grows:
//   - every feature declares its own fields with saveDefaults({...}) next to its code; missing fields are filled in,
//     fields that already exist are never overwritten, and fields nobody declares any more are kept, untouched;
//   - any change to the *shape* of old data is a numbered step registered with saveMigration(n, fn) below, run once,
//     in order, with a backup of the save taken first (opensea.save.bak).
const SAVE = { key: 'opensea.save', legacy: 'opensea.log', v: 4, migs: [] };
// three voyages (save slots): voyage 1 keeps the old key, so old saves are voyage 1. The title screen switches
// slots by remembering the choice (opensea.slot) and reloading.
const saveKeyOf = n => (n === 1 ? 'opensea.save' : 'opensea.save.' + n);
SAVE.slot = (() => {
  try {
    const n = +localStorage.getItem('opensea.slot');
    return n >= 1 && n <= 3 ? n : 1;
  } catch (e) {
    return 1;
  }
})();
SAVE.key = saveKeyOf(SAVE.slot);
let LOG = {};
function deepFill(t, d) {
  for (const k in d) {
    const v = d[k];
    if (t[k] === undefined || (t[k] === null && v !== null)) {
      t[k] = v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v;
    } else if (
      v &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      t[k] &&
      typeof t[k] === 'object' &&
      !Array.isArray(t[k])
    )
      deepFill(t[k], v);
  }
  return t;
}
function saveDefaults(d) {
  deepFill(LOG, d);
}
function saveMigration(v, fn) {
  SAVE.migs.push([v, fn]);
}
// writing to the phone's storage can hold up a frame: at sea it waits a moment and is then done when the phone has nothing better to do.
// In a menu, when the game is put away, and before a reload it is done at once
let _saveT = 0;
function saveLog() {
  if (document.hidden || typeof MENU === 'undefined' || MENU.title || MENU.paused || TESTING) return saveNow();
  if (_saveT) return;
  _saveT = setTimeout(() => {
    if (window.requestIdleCallback) requestIdleCallback(saveNow, { timeout: 1500 });
    else saveNow();
  }, 400);
}
function saveNow() {
  clearTimeout(_saveT);
  _saveT = 0;
  if (SAVE.off) return; // (among the tryout islands: nothing that happens there is kept, play/shapes-dev.js)
  try {
    LOG._v = SAVE.v;
    LOG._t = Date.now();
    localStorage.setItem(
      SAVE.key,
      JSON.stringify(LOG, (k, v) => (k.startsWith('__') ? undefined : v))
    );
  } catch (e) {}
}
// the upgrades, oldest first
saveMigration(1, L => {
  /* from the first slice: only distance, best speed, coins and a treasure map were kept */ const keep = {
    dist: L.dist,
    top: L.top,
    coins: L.coins,
    tmap: L.tmap
  };
  for (const k of Object.keys(L)) if (!k.startsWith('_')) delete L[k];
  Object.assign(L, keep);
});
saveMigration(2, L => {
  /* the world was rebuilt from The Wide Water chart: old islands, chart and quests no longer exist */ L.tmap =
    null;
  L.q = null;
  L.fogc = [];
  L.seen = {};
  L.rumor = {};
  L.visited = {};
  L.found = {};
  L.open = 1;
  delete L.w3;
  delete L.zStart;
});
saveMigration(3, L => {
  /* v1.02: the world shrank to 3/4 (1 chart unit = 3 m, was 4). Points on an island keep their place on it; points at sea scale down */
  const W = window.WIDE,
    isl = W ? W.islands.map(i => ({ n: i.name, x: (i.x - 2000) * 4, z: (i.y - 2560) * 4 })) : [];
  const mv = (x, z) => {
    let best = null,
      bd = 600;
    for (const i of isl) {
      const d = Math.hypot(x - i.x, z - i.z);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best ? [x - best.x * 0.25, z - best.z * 0.25] : [x * 0.75, z * 0.75];
  };
  const fix = o => {
    if (o && typeof o.x === 'number' && typeof o.z === 'number') {
      const [x, z] = mv(o.x, o.z);
      o.x = Math.round(x * 10) / 10;
      o.z = Math.round(z * 10) / 10;
    }
  };
  fix(L.tmap);
  fix(L.mark);
  if (L.q && Array.isArray(L.q.steps)) L.q.steps.forEach(fix);
  if (Array.isArray(L.fogc)) {
    const S = new Set();
    for (const k of L.fogc) {
      const [i, j] = k.split(',').map(Number),
        cx = (i + 0.5) * 100 * 0.75,
        cz = (j + 0.5) * 100 * 0.75;
      S.add(Math.floor(cx / 100) + ',' + Math.floor(cz / 100));
    }
    L.fogc = [...S];
  }
});
saveMigration(4, L => {
  /* v2.01: the seas were pulled closer together (1 chart unit = 2 m, was 3). Every point saved in the world
     moves with it: one near an island keeps its place on that island, one out at sea moves in by a third */
  const W = window.WIDE,
    isl = W ? W.islands.map(i => ({ x: (i.x - 2000) * 3, z: (i.y - 2560) * 3 })) : [];
  const mv = (x, z) => {
    let best = null,
      bd = 450;
    for (const i of isl) {
      const d = Math.hypot(x - i.x, z - i.z);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best ? [x - best.x / 3, z - best.z / 3] : [(x * 2) / 3, (z * 2) / 3];
  };
  // any {x, z} anywhere in the save (marks, crossings, treasure, quest steps...), except the fog grid below
  const seen = new Set();
  const walk = o => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (typeof o.x === 'number' && typeof o.z === 'number' && isFinite(o.x) && isFinite(o.z)) {
      const [x, z] = mv(o.x, o.z);
      o.x = Math.round(x * 10) / 10;
      o.z = Math.round(z * 10) / 10;
    }
    for (const k of Object.keys(o)) if (k !== 'fogc') walk(o[k]);
  };
  walk(L);
  // the chart fog: 100 m cells
  if (Array.isArray(L.fogc)) {
    const S = new Set();
    for (const k of L.fogc) {
      const [i, j] = k.split(',').map(Number),
        cx = (((i + 0.5) * 100) * 2) / 3,
        cz = (((j + 0.5) * 100) * 2) / 3;
      S.add(Math.floor(cx / 100) + ',' + Math.floor(cz / 100));
    }
    L.fogc = [...S];
  }
});
(function saveLoad() {
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE.key);
    if (!raw && SAVE.slot === 1) {
      raw = localStorage.getItem(SAVE.legacy);
    }
  } catch (e) {}
  try {
    LOG = raw ? JSON.parse(raw) : {};
  } catch (e) {
    LOG = {};
  }
  if (!LOG || typeof LOG !== 'object') LOG = {};
  const fresh = !raw;
  if (fresh) LOG._v = SAVE.v;
  if (!(LOG._v >= 0)) LOG._v = 0;
  const todo = SAVE.migs.filter(m => m[0] > LOG._v).sort((a, b) => a[0] - b[0]);
  if (todo.length) {
    try {
      localStorage.setItem(SAVE.key + '.bak', raw || '{}');
    } catch (e) {}
    for (const [v, fn] of todo) {
      try {
        fn(LOG);
      } catch (e) {
        console.error('save upgrade', v, e);
      }
      LOG._v = v;
    }
  }
  saveDefaults({ dist: 0, top: 0, coins: 20 });
})();
saveDefaults({ surf: 0, wins: 0, races: 0 });
setInterval(saveLog, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveNow();
});
window.addEventListener('pagehide', saveNow);
