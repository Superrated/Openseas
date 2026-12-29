// =====================================================================
//  SEA KIT: small shared pieces for the at-sea gameplay files in js/sea/.
//   SEA_TICKS   every file pushes its tick here; the main loop calls them all each frame
//   openWater() find a point of open water (away from islands and rocks)
//   seaPill()   the small parchment line at the top for what is going on at sea right now
//   seaPop()    a short gold word that floats up: "Clean tack!", "Gust!", "+12"
// =====================================================================
const SEA_TICKS = [];
SEA_TICKS.push(dt => skirtTick(dt)); // (foam round what stands in the sea: boat/baked.js)
function seaTicks(dt) {
  if ((typeof MENU !== 'undefined' && MENU.title)) return;
  for (const f of SEA_TICKS) {
    try {
      f(dt);
    } catch (e) {
      if (!f._err) {
        f._err = 1;
        console.error('sea tick', e);
      }
    }
  }
}
// open water between d0 and d1 metres away, roughly in direction a (or anywhere)
function openWater(d0, d1, a, spread, clear) {
  clear = clear || 160;
  for (let t = 0; t < 40; t++) {
    const aa = a === undefined ? Math.random() * TAU : a + (Math.random() - 0.5) * (spread || 1.2),
      d = d0 + Math.random() * (d1 - d0),
      x = B.x + Math.sin(aa) * d,
      z = B.z + Math.cos(aa) * d;
    if (groundH(x, z) > -6) continue;
    if (ISL.some(e => Math.hypot(e.o.x - x, e.o.z - z) < e.o.r + clear)) continue;
    if (typeof gateDepth === 'function' && gateDepth(x, z) > -150) continue;
    return { x, z };
  }
  return null;
}
const dist2 = (x, z) => Math.hypot(B.x - x, B.z - z);
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function dirWord(x, z) {
  return COMPASS[Math.round(((Math.atan2(x - B.x, -(z - B.z)) / TAU + 1) % 1) * 8) % 8];
}
function fmtM(d) {
  return d > 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m';
}
// the sea pill: one line under the goal bar; whoever calls it last in a frame wins
{
  const p = document.createElement('div');
  p.id = 'seaPill';
  document.body.append(p);
}
let _pillT = 0;
function seaPill(html) {
  const p = $('seaPill');
  if (html && typeof REG !== 'undefined' && REG.on && !/^&#9872;/.test(html)) return; // (in a race only the race speaks here)
  if (!html) {
    p.style.opacity = 0;
    return;
  }
  // (no sign in front, an anchor for a wreck only looked like the anchor button; and no distance if the pin on the thing itself says it)
  html = html.replace(/^&#\d+; /, '');
  if (innerWidth <= 600 && $('evPin').style.display === 'block') html = html.replace(/ · \d+ m$/, '');
  if (p._h !== html) p.innerHTML = inkText((p._h = html));
  p.style.opacity = 1;
  _pillT = 0.3;
}
SEA_TICKS.push(dt => {
  _pillT -= dt;
  if (_pillT < 0) $('seaPill').style.opacity = 0;
});
// a floating word
const POPS = { last: '', lastT: -9, live: [] };
function seaPop(text, kind) {
  const now = performance.now() / 1000;
  if (text === POPS.last && now - POPS.lastT < 2) return;
  POPS.last = text;
  POPS.lastT = now;
  POPS.live = POPS.live.filter(d => d.isConnected);
  const d = document.createElement('div');
  d.className = 'seaPop' + (kind ? ' ' + kind : '');
  d.textContent = text;
  d.style.marginTop = -POPS.live.length * 30 + 'px';
  document.body.append(d);
  POPS.live.push(d);
  setTimeout(() => d.remove(), 1900);
}
// simple shapes for things at sea
function seaMesh(build) {
  const G = new Geo();
  build(G);
  return G.mesh();
}
// safety net: if the boat ever ends up clearly on land (well above the water), put her back where she last floated
const SAFE = { x: null, z: null, cd: 0 };
// (runs after everything that can move her: sailing, whirlpools, waves, currents; also while capsized)
SEA_TICKS.push(dt => {
  if (typeof DOCK !== 'undefined' && DOCK.on) return;
  const g = groundH(B.x, B.z);
  SAFE.cd -= dt;
  if (g < -0.85) {
    SAFE.x = B.x;
    SAFE.z = B.z;
    return;
  }
  if (g > 0.3 && SAFE.x !== null && SAFE.cd < 0) {
    SAFE.cd = 0.2;
    B.x = SAFE.x;
    B.z = SAFE.z;
    B.speed *= 0.3;
    console.warn('boat was on land (' + g.toFixed(1) + ' m), moved back');
  }
});
