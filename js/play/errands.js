// =====================================================================
//  ERRANDS THAT SAIL DIFFERENTLY: most island jobs used to be "go to the spot". The spot now does something, or
//  wants you to arrive in a certain way. A step (play/quests.js) can carry:
//    move   'blow' runs off down the wind · 'drift' drifts slowly · 'swim' wanders in curves · 'lead' keeps ahead of you
//    slow   come alongside at no more than this (m/s)          fast   you have to come through at speed
//    stay   stay with it this many seconds                     clock  seconds; in time pays half as much again
//  To change a job: one line in ERRAND.
// =====================================================================
const ERRAND = {
  'The runaway kite': [{ move: 'blow', r: 9, text: 'The kite is loose on the wind. Sail it down and grab the string' }],
  'Three lanterns adrift': [{ move: 'drift' }, { move: 'drift' }, { move: 'drift' }],
  'The big one': [{ move: 'swim', stay: 16, r: 30, text: 'Follow the diving gulls and stay with the big fish until it tires' }],
  'Follow the light': [{ move: 'lead', stay: 38, r: 62, text: 'A light is moving out in the fog. Follow it, and don’t lose it' }],
  'Lost in the fog': [{ slow: 3, text: 'Find the lost rowing boat, and come alongside gently' }],
  'Fresh water': [null, { slow: 3, text: 'Take the water out to the becalmed ketch, and come alongside gently' }],
  'The lantern in the cave': [{ slow: 2.6, text: 'Creep in close under the cliffs to the sea cave' }],
  'The bells below': [{ fast: 5 }, { fast: 5 }, { fast: 5 }],
  'Through the arch': [{ fast: 4.5, r: 15, text: 'Shave past the stone arch at full tilt' }],
  'Half a map': [{ slow: 4 }],
  'Post run': [{ clock: 1 }],
  'Ice pilot': [{ clock: 1 }, { clock: 1 }, { clock: 1 }],
  'A new millstone': [null, { heavy: 1, text: 'Bring the millstone home. She sails like a bathtub with it' }],
  Salvage: [null, { heavy: 1 }],
  'Feathers for a quill': [null, null, { kind: 'sea', out: [90, 170], move: 'blow', r: 10, prop: 'feather', text: 'The last feather blew off the cliff and out to sea. Sail it down before it’s soaked' }]
};
// what comes after the errand you thought you had: one more step, where it turns out differently
//  out: [near, far] = a spot at sea that far off the island · late: the clock starts when this step does
const ERR_MORE = {
  'Oil for the lamp': { out: [170, 260], r: 18, stay: 6, prop: 'rowboat', text: 'Now somebody has to say if it can be seen. The keeper’s brother is out there in a rowing boat. Go and look back with him' },
  'A full hold': { out: [140, 230], r: 16, slow: 3, prop: 'rowboat', text: 'One of the three was for somebody who won’t come ashore. Bring it to her boat, and come alongside gently' },
  'Sheep on the ledges': { out: [25, 60], r: 11, slow: 2.6, prop: 'sheep', text: 'One of them has fallen in and is swimming the wrong way. Come alongside gently and pull it out by the wool' },
  'The last entry': { out: [200, 320], r: 20, stay: 9, prop: 'lantern', text: 'The last line in the logbook is a place on the water. Go there, and wait a moment' },
  'The bell that rings itself': { out: [30, 70], r: 11, slow: 2.6, prop: 'bell', text: 'A line runs from the bell down into the sea, and something is pulling on it. Creep up and cut it loose' },
  'The white stag': { out: [90, 170], r: 34, stay: 14, move: 'swim', prop: 'stag', text: 'He has jumped into the sea and is swimming for the next island. Stay beside him until he is safely across' },
  'Fire for the forge': { out: [260, 380], r: 16, slow: 3.2, late: 1, prop: 'ketch', text: 'The first thing they forged is a rudder pin, still glowing. A ketch out there can’t steer without it. Bring it while it’s hot' }
};
{
  const _qs = questSteps;
  questSteps = function (e) {
    const st = _qs.apply(this, arguments),
      M = ERRAND[e.lab.quest.title];
    if (M)
      st.forEach((s, i) => {
        if (M[i]) Object.assign(s, M[i], M[i].out ? seaSpot(e.o, ...M[i].out) : null);
      });
    const X = ERR_MORE[e.lab.quest.title];
    if (X) st.push(Object.assign({ kind: 'sea' }, X, seaSpot(e.o, ...X.out)));
    return st;
  };
  const _qa = questAccept;
  questAccept = function () {
    const r = _qa.apply(this, arguments);
    const q = LOG.q;
    if (q && q.steps.some(s => s.clock)) {
      // time for the whole way round, at a fair pace (not a perfect one)
      let x = B.x,
        z = B.z,
        d = 0;
      for (const s of q.steps) {
        d += Math.hypot(s.x - x, s.z - z);
        x = s.x;
        z = s.z;
      }
      q.clock = Math.round(d / 4.2 + 50);
      saveLog();
      say('', 'Be quick, and there’s half as much again in it for you.');
    }
    return r;
  };
  const _qd = questStepDone;
  questStepDone = function () {
    const q = LOG.q;
    if (q && q.clock > 0 && q.i === q.steps.length - 1) {
      q.reward = Math.round(q.reward * 1.5);
      seaPop('In good time!', 'gold');
    }
    ERR.stay = 0;
    return _qd.apply(this, arguments);
  };
}
const ERR = { stay: 0, h: null, s: null, x0: 0, z0: 0, t: 0, cd: 0 };
// may this step be finished now? (asked by questTick once you are close enough)
function errandOK(s) {
  if (s.stay) return ERR.stay >= s.stay;
  if (s.slow && B.speed > s.slow) {
    if (ERR.cd < 0) {
      ERR.cd = 9;
      hint('too fast · slow down and come alongside');
    }
    return false;
  }
  if (s.fast && B.speed < s.fast) {
    if (ERR.cd < 0) {
      ERR.cd = 9;
      hint('not like that · come through it at speed');
    }
    return false;
  }
  return true;
}
// carrying something heavy: she lies low and is slow to get going
const errHeavy = () => {
  const q = LOG.q,
    s = q && q.steps[q.i];
  return !!(s && s.heavy);
};
{
  const _b = boatSpeedK;
  boatSpeedK = function () {
    return _b.apply(this, arguments) * (errHeavy() ? 0.8 : 1);
  };
}
// what the goal line adds about it
function errandNote(s) {
  const q = LOG.q;
  let t = '';
  if (s.stay) t += ERR.stay > 0.5 ? ' · ' + Math.min(99, Math.round((100 * ERR.stay) / s.stay)) + '%' : '';
  if (s.slow) t += ' · slowly';
  if (s.fast) t += ' · fast';
  if (q && q.clock > 0) t += ' · ' + Math.floor(q.clock / 60) + ':' + String(Math.floor(q.clock % 60)).padStart(2, '0');
  return t;
}
SEA_TICKS.push(dt => {
  ERR.cd -= dt;
  const q = LOG.q,
    s = q && q.steps[q.i];
  if (!s || (typeof HBR !== 'undefined' && HBR.e) || storyMoment()) return;
  if (s.late && !s.lit) {
    s.lit = 1;
    q.clock = Math.round(Math.hypot(s.x - B.x, s.z - B.z) / 4 + 45);
    say('', 'Be quick, and there’s half as much again in it for you.');
  }
  // round the island without a sound: too loud, and the seals are gone, or it stirs, and part of the round is lost
  if (s.kind === 'circle' && s.slow && Math.hypot(s.x - B.x, s.z - B.z) < s.r && B.speed * 1.25 > 9 && ERR.cd < 0 && q.cov) {
    ERR.cd = 8;
    let n = 5;
    for (let k = 23; k >= 0 && n; k--) if (q.cov & (1 << k)) (q.cov &= ~(1 << k)), n--;
    say('', q.title === 'Count the seals' ? 'Too fast. Five heads go under at once. You’ll have to count those again.' : 'Too loud. Under the island something turns over in its sleep. You hold your breath.');
  }
  if (q.clock > 0) {
    q.clock -= dt;
    if (q.clock <= 0) hint('too late for the extra · the job still pays');
  }
  if (!s.move) return;
  if (ERR.s !== s) {
    ERR.s = s;
    ERR.stay = 0;
    ERR.t = Math.random() * 20;
    ERR.h = null;
    if (s.x0 === undefined) {
      s.x0 = s.x;
      s.z0 = s.z;
    }
  }
  ERR.t += dt;
  const d = Math.hypot(s.x - B.x, s.z - B.z),
    away = Math.hypot(s.x - s.x0, s.z - s.z0);
  if (s.stay) ERR.stay = d < s.r ? ERR.stay + dt : Math.max(0, ERR.stay - dt * 0.5);
  if (d > 420) return; // (it waits until you are near enough to see it)
  let v = 0,
    want = 0;
  if (s.move === 'blow') {
    want = WIND.wf + Math.PI + 0.5 * Math.sin(ERR.t * 0.4);
    v = d > 180 ? 0.6 : 2.6 + 2.2 * Math.max(0, Math.sin(ERR.t * 0.5)) * Math.min(1.2, 0.4 + WIND.ws);
  } else if (s.move === 'drift') {
    want = WIND.wf + Math.PI;
    v = 0.9;
  } else if (s.move === 'swim') {
    want = 0.13 * ERR.t * TAU * 0.35 + Math.sin(ERR.t * 0.3);
    v = s.v || (d < 90 ? 3 : 1.2); // (v: one that only paddles, play/first-job.js)
  } else if (s.move === 'lead') {
    want = Math.atan2(-(s.x - B.x), -(s.z - B.z)) + 0.6 * Math.sin(ERR.t * 0.23);
    const up = wrapA(want - WIND.wf);
    if (Math.abs(up) < 0.95) want = WIND.wf + (up < 0 ? -0.95 : 0.95);
    v = d < 34 ? clamp(B.speed + 1.5, 3, 9) : d < 70 ? clamp(B.speed * 0.85, 1.5, 7) : 0.4;
  }
  if (away > 520 && s.move !== 'lead') want = Math.atan2(-(s.x0 - s.x), -(s.z0 - s.z));
  if (ERR.h === null) ERR.h = want;
  ERR.h += clamp(wrapA(want - ERR.h), -1.4 * dt, 1.4 * dt);
  for (const o of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2]) {
    const h = ERR.h + o;
    if (groundH(s.x - Math.sin(h) * 22, s.z - Math.cos(h) * 22) < -2.5 && (typeof gateDepth !== 'function' || gateDepth(s.x - Math.sin(h) * 22, s.z - Math.cos(h) * 22) < -120)) {
      s.x -= Math.sin(h) * v * dt;
      s.z -= Math.cos(h) * v * dt;
      ERR.h = h;
      break;
    }
  }
  if (QP.m && QP.s === s) QP.m.position.set(s.x, 0, s.z);
});
