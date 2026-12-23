// =====================================================================
//  FOUR WAYS TO EARN A CARGO FEE: a board always offers two runs, one against the clock and one of these.
//   glass       no hurry, but every hard knock breaks a crate (reefs, rocks, being knocked flat)
//   a passenger wants a quiet ride: heeling hard, slamming and bumping spoil it. Happy passengers tip
//   a barge     on a line behind you: slow and heavy, but the best paid. Don't capsize
//  To add one: a line in CARGO_KINDS with a rule, and what the rule does in RULE_DO.
// =====================================================================
CARGO_KINDS.push(
  { id: 'glass', w: 4, n: [4, 4], pay: 1.0, perish: false, rule: 'glass', does: 'don’t knock her about: every hard bump breaks one', say: 'Window glass for {to}. No hurry in the world. Just don’t hit anything.' },
  { id: 'passenger', w: 4, n: [1, 1], pay: 1.7, perish: false, rule: 'smooth', does: 'a smooth ride: keep her upright, no bumps', say: 'A passenger for {to}. First time on the water, by the look of it. Go gently.' },
  { id: 'barge', w: 3, n: [1, 1], pay: 2.4, perish: false, rule: 'tow', does: 'a slow, heavy tow · don’t capsize', say: 'There’s a stone barge wants taking to {to}. Take the line, and be patient with her.' }
);
for (const k of ['glass', 'passenger', 'barge']) delete BASEP[k];
const cargoNoun = k => ({ glass: 'crates of glass', barge: 'stone barge' })[k] || k;
const cargoRule = () => {
  const C = LOG.cargo,
    K = C && CARGO_KINDS.find(k => k.id === C.kind);
  return (K && K.rule) || '';
};
// the two offers: one with a clock, one with a rule
{
  const _co = cargoOffer;
  cargoOffer = function (e, ruled) {
    const all = CARGO_KINDS.slice();
    CARGO_KINDS.length = 0;
    CARGO_KINDS.push(...all.filter(k => !!k.rule === !!ruled));
    let o = null;
    try {
      o = _co.apply(this, arguments);
    } finally {
      CARGO_KINDS.length = 0;
      CARGO_KINDS.push(...all);
    }
    if (o && ruled) {
      const K = CARGO_KINDS.find(k => k.id === o.kind);
      o.rule = K.rule;
      o.does = K.does;
      o.limit = Math.round(o.limit * 4); // (there is a clock, but only for a sailor who forgets all about it)
      o.pay = Math.round((o.pay / (0.7 + 0.3 * o.n)) * 1.15); // (paid by the job, not by the crate)
    }
    return o;
  };
}
const RUL = { cd: 0, mood: 100, knock: false, m: null, rope: null, x: 0, z: 0, h: 0, sayCd: 20 };
function cargoKnock(why) {
  const r = cargoRule();
  if (!r || RUL.cd > 0) return;
  RUL.cd = 3;
  if (r === 'glass' && LOG.hold.glass > 0) {
    holdAdd('glass', -1);
    feelCrack(0.25);
    ping(1700);
    const left = LOG.hold.glass | 0;
    say('', left ? 'Below, the sound of a crate of glass becoming sand. ' + left + ' left.' : 'That was the last of the glass.');
  }
  if (r === 'smooth') {
    LOG.cargo.mood = Math.max(0, (LOG.cargo.mood === undefined ? 100 : LOG.cargo.mood) - 16);
    const t = lineFrom('passenger.bump');
    if (t) say('Your passenger', t);
  }
}
{
  const _b = bump;
  bump = function () {
    const real = B.hitCd < 0 && B.speed > 3;
    const r = _b.apply(this, arguments);
    if (real) cargoKnock('bump');
    return r;
  };
  const _h = hitBoat;
  hitBoat = function () {
    const r = _h.apply(this, arguments);
    cargoKnock('hit');
    return r;
  };
}
function bargeDrop() {
  if (RUL.m) scene.remove(RUL.m, RUL.rope);
  RUL.m = null;
}
const RULE_DO = {
  glass() {
    if (B.knock > 0 && !RUL.knock) cargoKnock('flat');
    RUL.knock = B.knock > 0;
    return (LOG.hold.glass | 0) + ' of ' + LOG.cargo.n + ' whole';
  },
  smooth(dt) {
    const C = LOG.cargo,
      heel = Math.abs(B.heel || 0);
    if (C.mood === undefined) C.mood = 100;
    if (B.knock > 0 && !RUL.knock) cargoKnock('flat');
    RUL.knock = B.knock > 0;
    if (CAP.t > 0) C.mood = 0;
    C.mood = clamp(C.mood + dt * (heel > 0.34 ? -6 * (heel - 0.3) * 4 : heel < 0.2 ? 0.5 : 0), 0, 100);
    RUL.sayCd -= dt;
    if (RUL.sayCd < 0 && !dirBusy()) {
      RUL.sayCd = 45 + Math.random() * 25;
      const t = lineFrom(C.mood > 70 ? 'passenger.good' : C.mood > 35 ? 'passenger.queasy' : 'passenger.bad');
      if (t) say('Your passenger', t);
    }
    return C.mood > 70 ? 'enjoying it' : C.mood > 35 ? 'queasy' : 'green in the face';
  },
  tow(dt) {
    if (!RUL.m) {
      RUL.m = seaMesh(G => {
        G.box(0, -0.5, 0, 3.4, 1.3, 8.4, hex('#5a4632'), 0);
        G.box(0, 0.3, 0, 3.7, 0.24, 8.7, hex('#7a5f44'), 0);
        for (const [x, z, s] of [[-0.7, -2.2, 1.5], [0.8, -0.8, 1.7], [-0.6, 0.9, 1.6], [0.7, 2.4, 1.4]]) G.box(x, 1.1, z, s, 1.3, s * 0.9, hex(x > 0 ? '#b9b2a4' : '#a8a194'), x);
      });
      RUL.m.rotation.order = 'YXZ';
      RUL.rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x3b2c1e }));
      RUL.rope.frustumCulled = false;
      scene.add(RUL.m, RUL.rope);
      RUL.x = B.x + Math.sin(B.h) * 17;
      RUL.z = B.z + Math.cos(B.h) * 17;
    }
    const fx = -Math.sin(B.h),
      fz = -Math.cos(B.h),
      dx = B.x - fx * 3 - RUL.x,
      dz = B.z - fz * 3 - RUL.z,
      d = Math.hypot(dx, dz) || 1;
    if (d > 80) {
      RUL.x = B.x - fx * 17;
      RUL.z = B.z - fz * 17;
    } else if (d > 14) {
      // the line comes taut: she follows, and you feel it
      RUL.x += (dx / d) * (d - 14);
      RUL.z += (dz / d) * (d - 14);
      B.speed -= B.speed * dt * 0.24;
      RUL.h += wrapA(Math.atan2(-dx, -dz) - RUL.h) * Math.min(1, dt * 1.2);
    }
    B.hv *= Math.max(0, 1 - dt * 0.7);
    RUL.m.position.set(RUL.x, seaY(RUL.x, RUL.z) - 0.1, RUL.z);
    RUL.m.rotation.set(0.03 * Math.sin(time), RUL.h, 0.04 * Math.sin(time * 0.8));
    const P = RUL.rope.geometry.attributes.position;
    P.setXYZ(0, B.x - fx * 3, seaY(B.x, B.z) + 1.0, B.z - fz * 3);
    P.setXYZ(1, RUL.x - Math.sin(RUL.h) * 4.2, seaY(RUL.x, RUL.z) + 0.6, RUL.z - Math.cos(RUL.h) * 4.2);
    P.needsUpdate = true;
    if (CAP.t > 0) {
      holdAdd('barge', -(LOG.hold.barge || 0));
      LOG.cargo = null;
      saveLog();
      say('', 'The line parts like a gunshot as you go over. Forty tons of stone go down without a word.');
    }
    return 'in tow';
  }
};
// the passenger's mood is the pay
{
  const _cd = cargoDeliver;
  cargoDeliver = function (e) {
    const C = LOG.cargo;
    if (C && C.to === e.o.name && C.kind === 'passenger') {
      const m = C.mood === undefined ? 100 : C.mood;
      C.pay = Math.round(C.pay * (0.45 + 0.75 * (m / 100)));
      const t = lineFrom(m > 70 ? 'passenger.thanks' : 'passenger.ashore');
      if (t) say('Your passenger', t);
    }
    return _cd.apply(this, arguments);
  };
}
let _ruleTxt = '';
SEA_TICKS.push(dt => {
  RUL.cd -= dt;
  const r = cargoRule();
  if (r !== 'tow' && RUL.m) bargeDrop();
  if (!r || (typeof HBR !== 'undefined' && HBR.e) || storyMoment()) return;
  _ruleTxt = RULE_DO[r](dt) || '';
});
