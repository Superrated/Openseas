// =====================================================================
//  TEST MODE (only when the page is opened with ?test in the address).
//  The game then does not run by itself: a test moves time forward with TEST.step(seconds),
//  without drawing every frame, so a minute of sailing takes a second or two. ?seed=123 makes
//  the dice (Math.random) roll the same every run. Normal play never touches any of this.
//  The test runner lives in the tests/ folder (see tests/README.md).
// =====================================================================
const TESTING = /[?&]test\b/.test(location.search);
const TEST = { on: TESTING, now: 0, noRender: false, errors: [], said: [] };
if (TESTING) {
  // the same dice every run
  {
    const m = location.search.match(/[?&]seed=(\d+)/);
    let a = m ? +m[1] : 12345;
    Math.random = function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // collect every error the game meets
  addEventListener('error', e =>
    TEST.errors.push(
      String(e.message || e) +
        (e.error && e.error.stack ? '\n' + e.error.stack.split('\n').slice(1, 4).join('\n') : '')
    )
  );
  addEventListener('unhandledrejection', e =>
    TEST.errors.push('promise: ' + String((e.reason && e.reason.message) || e.reason))
  );
  {
    const ce = console.error;
    console.error = function (...a) {
      TEST.errors.push(a.map(String).join(' '));
      return ce.apply(console, a);
    };
  }
  // no phone buzzing in a headless browser
  try {
    navigator.vibrate = () => true;
  } catch (e) {}
  Object.assign(TEST, {
    // move the world on by `sec` seconds in small steps; draws only the last frame (or every frame with {render:true})
    step(sec, o) {
      o = o || {};
      const dt = o.dt || 1 / 30,
        n = Math.max(1, Math.round(sec / dt));
      TEST.noRender = !o.render;
      for (let i = 0; i < n; i++) {
        if (i === n - 1) TEST.noRender = false;
        TEST.now += dt * 1000;
        frame(TEST.now);
      }
      TEST.noRender = false;
      return TEST.state();
    },
    // hold the stick: x = steer (-1 left .. 1 right), y = trim/walk (-1 forward when walking)
    stick(x, y) {
      joy.x = x || 0;
      joy.y = y || 0;
    },
    key(code, down) {
      keys[code] = down !== false;
    },
    // everything a test wants to check, in one plain object
    state() {
      const L = LOG;
      return {
        time: +time.toFixed(2),
        coins: L.coins,
        rank: L.rank || 0,
        open: L.open,
        ob: L.ob,
        goals: Object.keys((L.goals && L.goals.done) || {}),
        sold: L.stats && L.stats.sold,
        fishKinds: Object.keys((L.fishing && L.fishing.caught) || {}).length,
        photos: Object.keys(L.photos || {}).length,
        visited: Object.keys(L.visited || {}),
        hold: Object.assign({}, L.hold || {}),
        boat: {
          x: +B.x.toFixed(1),
          z: +B.z.toFixed(1),
          h: +B.h.toFixed(3),
          speed: +B.speed.toFixed(2),
          anchor: !!B.anchor
        },
        sea: typeof seaAt === 'function' ? seaAt(B.x, B.z) : null,
        enc: ENC.cur ? ENC.cur.k || true : null,
        title: typeof MENU !== 'undefined' && MENU.title,
        paused: typeof MENU !== 'undefined' && MENU.paused,
        wind: +WIND.ws.toFixed(2),
        errors: TEST.errors.length
      };
    },
    island(name) {
      return ISL.find(e => e.o.name === name) || null;
    },
    // put the boat just off an island, facing it (and build the island now instead of streaming it in)
    teleport(name, off) {
      const e = TEST.island(name);
      if (!e) throw new Error('no island ' + name);
      const a = off && off.a !== undefined ? off.a : 0.7;
      let d = e.o.r + (off && off.d !== undefined ? off.d : 25);
      // islands are not round: step further out until there is water under her
      while (groundH(e.o.x + Math.sin(a) * d, e.o.z + Math.cos(a) * d) > -2.5 && d < e.o.r + 600) d += 5;
      B.x = e.o.x + Math.sin(a) * d;
      B.z = e.o.z + Math.cos(a) * d;
      B.speed = 0;
      B.h = Math.atan2(B.x - e.o.x, B.z - e.o.z);
      return e;
    },
    // heading (in the game's own terms) from the boat to a point, and the error to it
    bearingTo(x, z) {
      const want = Math.atan2(-(x - B.x), -(z - B.z));
      return Math.atan2(Math.sin(want - B.h), Math.cos(want - B.h));
    },
    lastSaid() {
      const l = $('line');
      return l ? l.textContent : '';
    }
  });
}
