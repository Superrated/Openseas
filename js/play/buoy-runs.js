// ---------- buoy runs: touch a buoy and the clock starts for the leg to the next one ----------
const RUN = { from: null, to: null, t: 0, cd: 0 };
let BEST = {};
try {
  BEST = JSON.parse(localStorage.getItem('opensea.best') || '{}');
} catch (e) {}
const fmtT = t => Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60).toFixed(1);
function runUpdate(dt) {
  if (RUN.to && !BUOYS.includes(RUN.to)) {
    RUN.to = RUN.from = null;
  }
  if (BUOYS.length < 2) return;
  RUN.cd -= dt;
  if (RUN.to) {
    RUN.t += dt;
    // you went somewhere else: forget it, without a word
    if (RUN.t > 240 || Math.hypot(B.x - RUN.to.o.x, B.z - RUN.to.o.z) > 1500) RUN.to = RUN.from = null;
  }
  if (RUN.cd < 0)
    for (const e of BUOYS) {
      const near = Math.hypot(B.x - e.o.x, B.z - e.o.z);
      if (near > 13) continue;
      if (RUN.to !== e && (near > 6 || B.speed < 5)) continue; // (a run starts when you shave past a buoy at speed, not because you happened to sail by)
      if (RUN.to === e) {
        const key = RUN.from.o.id + '>' + e.o.id,
          old = BEST[key];
        say(
          '',
          'Buoy run ' +
            fmtT(RUN.t) +
            (old
              ? RUN.t < old
                ? ' · new best (was ' + fmtT(old) + ')'
                : ' · best ' + fmtT(old)
              : ' · first time set')
        );
        // a first time and a real new best are worth a coin or two, and a good move in your run (play/good-run.js)
        if (!old || RUN.t < old - 0.5) {
          if (!CRS.on) coins(old ? 6 : 3);
          grunMove('buoy', 1.5);
        }
        if (!old || RUN.t < old) {
          BEST[key] = +RUN.t.toFixed(1);
          try {
            localStorage.setItem('opensea.best', JSON.stringify(BEST));
          } catch (_) {}
        }
        ping(880);
        setTimeout(() => ping(1175), 160);
      } else ping(660);
      RUN.from = e;
      RUN.to = BUOYS[(BUOYS.indexOf(e) + 1) % BUOYS.length];
      RUN.t = 0;
      RUN.cd = 5;
      break;
    }
}
