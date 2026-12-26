// ---------- quests: each island's one quest, as a few steps: sail to a spot, dock somewhere, sail round, deliver goods ----------
const QREW = {
  'Oil for the lamp': 30,
  'A new millstone': 25,
  'The runaway kite': 20,
  'Half a map': 45,
  'The lantern in the cave': 25,
  'Sheep on the ledges': 15,
  'A full hold': 20,
  'Fresh water': 20,
  'Through the arch': 15,
  'The big one': 15,
  'Post run': 15,
  'Lost in the fog': 30,
  'The last entry': 30,
  'The bell that rings itself': 20,
  Salvage: 10,
  'The white stag': 25,
  'Count the seals': 15,
  'Feathers for a quill': 10
};
function seaSpot(o, dmin, dmax) {
  for (let t = 0; t < 40; t++) {
    const a = Math.random() * TAU,
      d = o.r + dmin + Math.random() * (dmax - dmin),
      x = o.x + Math.cos(a) * d,
      z = o.z + Math.sin(a) * d;
    if (groundH(x, z) < -3 && waterOK(x, z)) return { x, z };
  }
  return { x: o.x + o.r + dmin, z: o.z };
}
function questSteps(e) {
  const o = e.o,
    Q = e.lab.quest,
    t = Q.title,
    home = { kind: 'dock', x: o.x, z: o.z, r: o.r * 1.2, isl: o.name },
    lm = id => {
      const q = e.lms.find(q => q.id === id);
      return q ? { x: o.x + q.x, z: o.z + q.z, r: q.r + 5 } : null;
    };
  const other =
      ISL.filter(q => q !== e && q.o.land !== false).sort(
        (a, b) => Math.hypot(a.o.x - o.x, a.o.z - o.z) - Math.hypot(b.o.x - o.x, b.o.z - o.z)
      )[0] || e,
    oth = { kind: 'dock', x: other.o.x, z: other.o.z, r: other.o.r * 1.2, isl: other.o.name };
  const st =
      e.stacks && e.stacks[0] ? { x: o.x + e.stacks[0].x, z: o.z + e.stacks[0].z } : seaSpot(o, 30, 60),
    coast = (() => {
      for (let t2 = 0; t2 < 40; t2++) {
        const a = Math.random() * TAU;
        for (let d = o.r * 0.5; d < o.r * 1.6; d += 2) {
          const x = o.x + Math.cos(a) * d,
            z = o.z + Math.sin(a) * d;
          if (groundH(x, z) < -1) return { x, z };
        }
      }
      return seaSpot(o, 5, 15);
    })();
  switch (t) {
    case 'Oil for the lamp':
      return [
        {
          kind: 'deliver',
          good: 'lamp oil',
          n: 2,
          ...home,
          text: 'Bring 2 lamp oil to ' + o.name + ' (any market sells it)'
        }
      ];
    case 'A new millstone':
      return [
        { ...oth, text: 'Fetch a new millstone from ' + other.o.name, give: 'millstone' },
        { ...home, text: 'Bring the millstone back to ' + o.name, take: 'millstone' }
      ];
    case 'The runaway kite':
      return [
        {
          kind: 'sea',
          ...st,
          r: 14,
          text: 'Sail close to the sea stack and pick the kite off the rock',
          give: 'kite',
          prop: 'kite'
        },
        { ...home, text: 'Take the kite back to the children on ' + o.name, take: 'kite' }
      ];
    case 'Half a map':
      return [{ kind: 'sea', ...st, r: 12, text: 'Find the stone arch the map shows, and sail under it' }];
    case 'The lantern in the cave':
      return [
        {
          kind: 'sea',
          ...coast,
          r: 12,
          text: 'Row in close under the cliffs to the sea cave',
          prop: 'lantern'
        }
      ];
    case 'Sheep on the ledges':
    case 'Count the seals':
      return [
        {
          kind: 'circle',
          x: o.x,
          z: o.z,
          r: o.r * 1.9,
          isl: o.name,
          text:
            'Sail all the way round ' +
            o.name +
            (t === 'Count the seals' ? ', slowly, and count the seals (under 8 knots, or they dive)' : ' and spot the sheep'),
          slow: t === 'Count the seals'
        }
      ];
    case 'A full hold': {
      const g = (e.lab.econ.buys[0] || ['rope'])[0];
      return [
        {
          kind: 'deliver',
          good: g,
          n: 3,
          ...home,
          text: 'Buy 3 ' + g + ' elsewhere and bring them to ' + o.name
        }
      ];
    }
    case 'Fresh water': {
      const p = lm('pool') || lm('hero');
      return [
        {
          kind: 'dock',
          ...p,
          text: 'Dock at ' + o.name + ' and fill casks at ' + (lm('pool') ? 'the spring pool' : 'the spring'),
          give: 'fresh water'
        },
        {
          kind: 'sea',
          ...seaSpot(o, 180, 260),
          r: 16,
          text: 'Take the water out to the becalmed ketch',
          take: 'fresh water',
          prop: 'ketch'
        }
      ];
    }
    case 'Through the arch':
      return [{ kind: 'sea', ...st, r: 10, text: 'Sail through the stone arch without touching the sides' }];
    case 'The big one':
      return [
        {
          kind: 'sea',
          ...seaSpot(o, 150, 260),
          r: 18,
          text: 'Follow the diving gulls to where the big fish feeds',
          prop: 'gulls'
        }
      ];
    case 'Post run':
      return [{ ...oth, text: 'Deliver the parcel to ' + other.o.name, take: 'parcel' }];
    case 'Lost in the fog':
      return [
        {
          kind: 'sea',
          ...seaSpot(o, 220, 320),
          r: 16,
          text: 'Find the lost rowing boat out in the fog',
          prop: 'rowboat'
        },
        { ...home, text: 'Bring them home to ' + o.name }
      ];
    case 'The last entry':
      return [
        {
          kind: 'dock',
          ...(lm('cottage') || lm('hero')),
          text: 'Dock and read the logbook left in the empty cottage'
        },
        { ...oth, text: 'The logbook names ' + other.o.name + '. Go and ask there.' }
      ];
    case 'The bell that rings itself':
      return [
        {
          kind: 'dock',
          ...lm('hero'),
          text: 'Dock and ask who rings the bell up by the ' + e.lab.name.hero.toLowerCase()
        }
      ];
    case 'Salvage':
      return [
        {
          kind: 'dock',
          ...(lm('cottage') || lm('hero')),
          text: 'Dock and load the salvage from the old store',
          give: 'salvage',
          n: 3
        },
        { kind: 'sold', good: 'salvage', text: 'Sell the salvage at any market' }
      ];
    case 'The white stag': {
      const C = ((e.lab.anim && e.lab.anim.critters) || []).filter(c => c.kind === 'deer');
      let w = C.find(c => c.opt.white) || C.find(c => c.opt.stag) || C[0];
      if (w && !w.opt.white) {
        w.opt.white = true;
        w.g.traverse(m => {
          if (m.material && m.material.color) {
            m.material = m.material.clone();
            m.material.color.lerp(new THREE.Color(0xf4f1ea), 0.8);
          }
        });
      }
      return [
        {
          kind: 'dock',
          stag: true,
          x: w ? o.x + w.g.position.x : o.x,
          z: w ? o.z + w.g.position.z : o.z,
          r: 9,
          text: 'Dock: the harbour folk know where the white stag grazes'
        }
      ];
    }
    case 'Feathers for a quill':
      return [0, 1, 2].map(k => {
        const a = k * 2.1 + Math.random();
        let x = o.x,
          z = o.z;
        for (let d = 0; d < o.r * 1.6; d += 2) {
          const px = o.x + Math.cos(a) * d,
            pz = o.z + Math.sin(a) * d;
          if (groundH(px, pz) < 0.5) break;
          x = px;
          z = pz;
        }
        return {
          kind: 'dock',
          x,
          z,
          r: 6,
          text: 'Dock and gather a fallen feather from the cliffs (' + (k + 1) + ' of 3)'
        };
      });
    case 'Three lanterns adrift':
      return [0, 1, 2].map(k => ({
        kind: 'sea',
        ...seaSpot(o, 40 + k * 35, 90 + k * 40),
        r: 12,
        prop: 'lantern',
        text: 'Find lantern ' + (k + 1) + ' of 3 drifting off ' + o.name + ' and relight it'
      }));
    case 'The bells below':
      return [0, 1, 2].map(k => ({
        kind: 'sea',
        ...seaSpot(o, 60 + k * 30, 140 + k * 40),
        r: 14,
        prop: 'bell',
        text: 'Sail over the drowned bell ringing out at sea (' + (k + 1) + ' of 3)'
      }));
    case 'Follow the light':
      return [
        {
          kind: 'sea',
          ...seaSpot(o, 260, 380),
          r: 16,
          prop: 'lantern',
          text: 'A light is moving out in the fog. Follow it'
        },
        { ...home, text: 'Tell them on ' + o.name + ' what you found' }
      ];
    case 'Fire for the forge':
      return [
        {
          kind: 'deliver',
          good: 'timber',
          n: 3,
          ...home,
          text: 'Bring 3 timber to ' + o.name + ' to keep the forge lit'
        }
      ];
    case 'Ice pilot':
      return [0, 1, 2].map(k => ({
        kind: 'sea',
        ...seaSpot(o, 50 + k * 40, 110 + k * 40),
        r: 12,
        prop: 'floe',
        text: 'Find a way through the ice: reach marker ' + (k + 1) + ' of 3'
      }));
    case 'Do not wake it':
      return [
        {
          kind: 'circle',
          x: o.x,
          z: o.z,
          r: o.r * 1.9,
          isl: o.name,
          text: 'Sail all the way round ' + o.name + ' without a sound (stay under 8 knots)',
          slow: true
        }
      ];
    default:
      return [{ kind: 'dock', ...home, text: 'Speak to them again on ' + o.name }];
  }
}
// each sea has a few quests of its own: about half the islands there give one of these instead
const REGQ = {
  witch: [
    {
      title: 'Three lanterns adrift',
      giver: 'A girl in a green shawl',
      text: 'Three of our lanterns blew out and drifted off. Nobody lights them again but a stranger. That is the rule.',
      reward: 'a lantern of your own'
    }
  ],
  drown: [
    {
      title: 'The bells below',
      giver: 'The old bell-ringer',
      text: 'Three bells of the drowned city still ring when the tide turns. Sail over each one so they know they are remembered.',
      reward: 'a bell for your bow'
    }
  ],
  murk: [
    {
      title: 'Follow the light',
      giver: 'A fisher who will not look at you',
      text: 'There is a light in the fog that moves against the wind. Follow it, and come back and tell me if you can.',
      reward: 'a straight answer'
    }
  ],
  ember: [
    {
      title: 'Fire for the forge',
      giver: 'The smith',
      text: 'The fire eats timber faster than we can cut it. Bring three loads from any market.',
      reward: 'a forged cleat'
    }
  ],
  frost: [
    {
      title: 'Ice pilot',
      giver: 'The harbour pilot',
      text: 'The ice moved in the night. I need someone to find the new way through and mark it.',
      reward: 'a fur for the cold'
    }
  ],
  sleep: [
    {
      title: 'Do not wake it',
      giver: 'A woman who whispers',
      text: 'Sail all the way round the island, slowly, quietly. If you hurry, it stirs.',
      reward: 'a good night\u2019s sleep'
    }
  ]
};
Object.assign(QREW, {
  'Three lanterns adrift': 30,
  'The bells below': 35,
  'Follow the light': 30,
  'Fire for the forge': 30,
  'Ice pilot': 35,
  'Do not wake it': 30
});
function regionQuest(e) {
  const L = e.lab;
  if (!L || !L.quest || e.o.main) return;
  const pool = REGQ[e.o.reg];
  if (!pool) return;
  if ((e.o.seed | 0) % 2 !== 0) return;
  L.quest = Object.assign({}, pool[(e.o.seed >>> 3) % pool.length]);
}
function questAccept(e) {
  const Q = e.lab.quest,
    steps = questSteps(e);
  LOG.q = { isl: e.o.name, title: Q.title, steps, i: 0, cov: 0, reward: QREW[Q.title] || 15 };
  if (Q.title === 'Post run') holdAdd('parcel', 1);
  saveLog();
  say(Q.giver, 'Thank you. ' + steps[0].text + '.');
  ping(660);
}
function questStepDone() {
  const q = LOG.q,
    s = q.steps[q.i];
  qpropClear();
  if (s.give) holdAdd(s.give, s.n || 1);
  if (s.take) holdAdd(s.take, -(LOG.hold[s.take] || 0));
  q.i++;
  q.cov = 0;
  ping(880);
  if (q.i >= q.steps.length) {
    LOG.qdone.push(q.isl);
    LOG.q = null;
    placeEl.textContent = 'Quest done';
    placeEl.style.opacity = 1;
    placeT = 3;
    coins(q.reward, '"' + q.title + '"');
    musicLift(1.2);
    {
      const t = lineFrom('quest.thanks');
      if (t) setTimeout(() => say('', t), 1500);
    }
    if (q.title === 'The big one') {
      LOG.fishing.gear = (LOG.fishing.gear | 0) + 1;
      setTimeout(
        () =>
          say('', 'You get the old fisher\u2019s rod. Bites come quicker, and you have longer to strike.'),
        3000
      );
    }
    setTimeout(() => ping(1175), 180);
  } else say('', q.steps[q.i].text + '.');
  saveLog();
}
function questCheckSale(g) {
  const q = LOG.q;
  if (q && q.steps[q.i] && q.steps[q.i].kind === 'sold' && q.steps[q.i].good === g && !LOG.hold[g])
    questStepDone();
}
const QP = { m: null, kind: null, t: 0 };
function qpropClear() {
  if (QP.m) {
    scene.remove(QP.m);
    QP.m = QP.swim = QP.boat = QP.birds = QP.kite = QP.light = null;
    QP.kind = null;
  }
}
function qpropMake(s) {
  qpropClear();
  const g = new THREE.Group();
  g.position.set(s.x, 0, s.z);
  QP.kind = s.prop;
  QP.s = s;
  if (s.prop === 'ketch' || s.prop === 'rowboat') {
    const r = mkRival(s.prop === 'ketch' ? 0x6a4a3a : 0x7a8a6a, 0xe8dcc0).g;
    if (s.prop === 'rowboat') r.scale.setScalar(0.6);
    g.add(r);
    QP.boat = r;
  } else if (s.prop === 'gulls') {
    QP.birds = [];
    for (let k = 0; k < 9; k++) {
      const m = propBird({ s: 0.7 });
      g.add(m);
      QP.birds.push({
        m,
        a: Math.random() * TAU,
        r: 4 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        ph: Math.random() * 6,
        dv: 0
      });
    }
  } else if (s.prop === 'kite') {
    const k = new THREE.Mesh(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.2, 0),
        new THREE.Vector3(0.8, 0, 0),
        new THREE.Vector3(0, -1.4, 0),
        new THREE.Vector3(0, 1.2, 0),
        new THREE.Vector3(0, -1.4, 0),
        new THREE.Vector3(-0.8, 0, 0)
      ]),
      toon(0xc4523a)
    );
    k.position.y = 6;
    k.rotation.z = 0.5;
    g.add(k);
    QP.kite = k;
  } else if (s.prop === 'sheep' || s.prop === 'stag' || s.prop === 'feather') {
    // heads above the water (a sheep on its way out to sea, the white stag), and a feather on the wind
    g.add(
      prop(s.prop === 'sheep' ? 81 : s.prop === 'stag' ? 82 : 83, (K, C) => {
        const w = '#f1ece0', d = '#4a4038';
        if (s.prop === 'feather') {
          K.beam([[-1.1, 1.6, 0], [0, 1.9, 0.1], [1.1, 2.5, 0]], v => 0.34 * Math.sin(Math.PI * Math.min(1, v + 0.12)) + 0.02, 5, w);
          K.beam([[-1.8, 1.5, 0], [0, 1.9, 0.12], [1.1, 2.5, 0.02]], [0.05, 0.05], 4, d);
          return;
        }
        const k = s.prop === 'stag' ? 1.5 : 1.15;
        placed(K, { s: k }, () => {
          K.turned([[-0.4, 0.5], [0, 0.85], [0.35, 0.78], [0.62, 0.4], [0.7, 0.05]], 8, 0, 0, 0.5, w);
          if (s.prop === 'sheep') {
            K.block(0.5, 0.5, 0.62, 0, 0.72, -0.55, d, 0, 0.12);
            K.block(0.62, 0.3, 0.4, 0, 1.0, -0.42, w, 0, 0.12);
            for (const x of [-0.36, 0.36]) K.block(0.3, 0.12, 0.18, x, 0.82, -0.42, d, 0, 0.04);
          } else {
            K.beam([[0, 0.3, 0], [0, 1.0, -0.45], [0, 1.35, -0.6]], v => 0.3 - 0.1 * v, 6, w);
            K.block(0.34, 0.34, 0.75, 0, 1.45, -0.85, w, 0, 0.1);
            for (const x of [-1, 1]) {
              K.beam([[x * 0.12, 1.6, -0.6], [x * 0.5, 2.1, -0.45], [x * 0.55, 2.8, -0.55]], v => 0.06 - 0.035 * v, 5, '#b99a6a');
              K.beam([[x * 0.4, 1.95, -0.5], [x * 0.75, 2.25, -0.75]], v => 0.05 - 0.03 * v, 4, '#b99a6a');
              K.beam([[x * 0.53, 2.35, -0.5], [x * 0.9, 2.7, -0.5]], v => 0.045 - 0.03 * v, 4, '#b99a6a');
            }
          }
        });
      })
    );
    QP.swim = g.children[0];
  } else if (s.prop === 'bell') {
    ambSpire(g, rng((s.x * 7 + s.z * 13) | 0), 'square');
    QP.bellSpire = true;
  } else if (s.prop === 'floe') {
    ambFloe(g, rng((s.x * 5 + s.z * 11) | 0), false);
    g.add(prop(72, (K, C) => { pRock(K, 0, 0, [[-0.6, 2.2], [0, 2.8], [0.3, 2.5], [0.45, 2]], 7, 0.26, i => (i < 1 ? C.iceDD : i === 1 ? C.iceD : C.ice), { jy: 0.05 }); pPost(K, 0, 0, 4.2, 0, 0.09, C.woodL); pRag(K, 0.08, 3.6, 0, 1.4, 0.8, C.red, true); }));
  } else if (s.prop === 'lantern') {
    const L = new THREE.PointLight(0xffc070, 3, 30);
    L.position.y = 2;
    LAND.lamps.push(L);
    g.add(L);
    const m = new THREE.Mesh(AMBG.paper, AMBM.lamp), cp = new THREE.Mesh(AMBG.lanternCap, BLIGHT.mat());
    for (const q of [m, cp]) {
      q.position.y = 1.4;
      q.scale.setScalar(1.4);
      g.add(q);
    }
    QP.light = L;
  }
  scene.add(g);
  QP.m = g;
}
function qpropUpdate(dt) {
  if (!QP.m) return;
  QP.t += dt;
  const t = QP.t,
    s = QP.s;
  if (QP.boat) {
    QP.boat.position.y = seaY(s.x, s.z) - 0.2;
    QP.boat.rotation.set(Math.sin(t * 0.9) * 0.06, t * 0.03, Math.sin(t * 0.7) * 0.08);
  }
  if (QP.swim) {
    const a = s.prop === 'feather';
    QP.swim.position.y = seaY(s.x, s.z) + (a ? 0.6 + 0.7 * Math.sin(t * 1.1) : -0.1 + 0.08 * Math.sin(t * 2.6));
    QP.swim.rotation.set(0.05 * Math.sin(t * 2.6), typeof ERR !== 'undefined' && ERR.h != null && s.move ? ERR.h : 0.4 * Math.sin(t * 0.3), a ? 0.5 * Math.sin(t * 0.9) : 0.06 * Math.sin(t * 1.9));
  }
  if (QP.birds)
    for (const b of QP.birds) {
      b.a += dt * 0.9 * (1 + b.dv);
      const dive = Math.sin(t * 0.7 + b.ph) > 0.85;
      b.dv = dive ? 1 : 0;
      const x = Math.cos(b.a) * b.r,
        z = Math.sin(b.a) * b.r,
        y = dive ? Math.max(0.5, b.h - (Math.sin(t * 0.7 + b.ph) - 0.85) * 60) : b.h;
      b.m.position.set(x, y, z);
      b.m.rotation.y = Math.PI - b.a;
      birdFlap(b.m, dive ? 0.5 : Math.sin(t * 9 + b.ph) * 0.6);
    }
  if (QP.kite) {
    QP.kite.rotation.z = 0.5 + Math.sin(t * 2) * 0.25;
    QP.kite.position.y = 6 + Math.sin(t * 1.3) * 0.4;
  }
  if (QP.light) QP.light.intensity = 2.5 + Math.sin(t * 9) * 0.4 + Math.sin(t * 5.3) * 0.3;
}
function questTick() {
  const q = LOG.q;
  if (!q) {
    qpropClear();
    goalHud();
    return;
  }
  const s = q.steps[q.i];
  if (!s) {
    LOG.q = null;
    return;
  }
  if (s.prop && QP.s !== s) qpropMake(s);
  else if (!s.prop && QP.m) qpropClear();
  if (s.stag) {
    const e = ISL.find(qq => qq.o.name === q.isl);
    const w =
      e && e.lab && e.lab.anim ? e.lab.anim.critters.find(c => c.kind === 'deer' && c.opt.white) : null;
    if (w) {
      s.x = e.o.x + w.g.position.x;
      s.z = e.o.z + w.g.position.z;
    }
  }
  const px = B.x,
    pz = B.z,
    d = Math.hypot(px - s.x, pz - s.z);
  if (s.kind === 'sea' && d < s.r && errandOK(s)) questStepDone();
  else if (s.kind === 'circle' && d < s.r && !(s.slow && B.speed * 1.25 > 8)) {
    const sec = Math.floor(((Math.atan2(pz - s.z, px - s.x) / TAU + 1) % 1) * 24);
    q.cov |= 1 << sec;
    let n = 0;
    for (let k = 0; k < 24; k++) if (q.cov & (1 << k)) n++;
    if (n >= 22) questStepDone();
    else s.prog = n;
  }
  const s2 = q.steps[q.i];
  if (!s2) {
    $('qhud').style.opacity = 0;
    return;
  }
  if (!ENC.cur && s2.kind !== 'sold') ENC.tgt = { x: s2.x, z: s2.z };
  $('qhud').innerHTML =
    '&#9873; <b>' +
    q.title +
    '</b> · ' +
    s2.text +
    (s2.kind === 'circle'
      ? ' · ' + Math.round(((s2.prog || 0) / 22) * 100) + '%'
      : s2.kind === 'sold'
        ? ''
        : ' · ' + Math.round(Math.hypot(px - s2.x, pz - s2.z)) + ' m' + errandNote(s2));
  $('qhud').style.opacity = 1;
  $('qhud').style.top = ENC.cur ? '90px' : '48px';
}
function openQuest(e) {
  const box = $('pnlB'),
    Q = e.lab.quest,
    q = LOG.q,
    done = LOG.qdone.includes(e.o.name);
  box.innerHTML = '';
  const d = document.createElement('div');
  const V = Object.assign(linesVars(e), { giver: Q.giver }),
    qt = lineFrom('quest.' + Q.title, V, 0) || Q.text,
    pre = done
      ? lineFrom('quest.done', V)
      : q && q.isl !== e.o.name
        ? lineFrom('quest.busy', V)
        : lineFrom('quest.offer', V, hashS(e.o.name));
  d.innerHTML =
    '<h3>' +
    Q.title +
    '</h3>' +
    (pre ? '<p class="sub"><i>' + pre + '</i></p>' : '') +
    '<p><b>' +
    Q.giver +
    '</b>: ' +
    qt +
    '</p><p class="sub">Reward: ' +
    Q.reward +
    ' (and ' +
    (QREW[Q.title] || 15) +
    ' coins)</p>' +
    (e.lab.name.lore ? '<p class="sub"><i>' + e.lab.name.lore + '</i></p>' : '');
  box.append(d);
  const b = document.createElement('button');
  b.className = 'big';
  if (done) {
    b.textContent = 'Done. They still talk about it.';
    b.disabled = true;
  } else if (q && q.isl === e.o.name) {
    b.textContent = 'Give up this quest';
    b.onclick = () => {
      for (const g of ['millstone', 'kite', 'fresh water', 'parcel'])
        if (LOG.hold[g]) holdAdd(g, -LOG.hold[g]);
      qpropClear();
      LOG.q = null;
      saveLog();
      $('pnl').style.display = 'none';
    };
  } else if (q) {
    b.textContent = 'You are already on "' + q.title + '"';
    b.disabled = true;
  } else {
    b.textContent = 'I will do it';
    b.onclick = () => {
      questAccept(e);
      $('pnl').style.display = 'none';
    };
  }
  box.append(b);
  $('pnl').style.display = 'flex';
}
$('pnlX').onclick = () => {
  $('pnl').style.display = 'none';
};
$('cJour').onclick = () => openLogbook('finds');
$('w_jour').onclick = () => openLogbook('finds');
// with no quest on, the bar shows the voyage's next goal: the main island of the newest open sea
function goalHud() {
  const el = $('qhud');
  const g = typeof goalsActive === 'function' ? goalsActive()[0] : null;
  if (ENC.cur) {
    el.style.opacity = 0;
    return;
  }
  if (innerWidth <= 600 && lineEl.style.opacity === '1') {
    el.style.opacity = 0;
    return;
  } // on a phone they share the same spot: words first
  // (a sea's own task comes before the harbourmaster's list)
  const tk = typeof taskCur === 'function' && taskCur();
  if (g && !tk && !g[0].startsWith('sea') && g[0] !== 'allseas') {
    el.innerHTML = '&#9733; ' + g[1] + ' <span style="opacity:.7">· ' + g[4] + 'c</span>';
    el.style.opacity = 0.85;
    return;
  }
  if (typeof SEA_ORDER === 'undefined' || LOG.open >= SEA_ORDER.length) {
    el.style.opacity = 0;
    return;
  }
  const sea = SEA_ORDER[LOG.open - 1],
    nm = MAIN[sea],
    e = nm && ISL.find(q => q.o.name === nm);
  if (typeof seaNeed === 'function') {
    const n = seaNeed(sea);
    if (n > 0) {
      el.innerHTML = '&#9733; ' + seaNeedText(sea);
      el.style.opacity = 0.85;
      return;
    }
  }
  if (!e || ENC.cur) {
    el.style.opacity = 0;
    return;
  }
  const dx = e.o.x - B.x,
    dz = e.o.z - B.z,
    d = Math.hypot(dx, dz);
  if (d < e.o.r * 1.6) {
    el.innerHTML = '&#9875; Dock at <b>' + nm + '</b>';
    el.style.opacity = 0.9;
    return;
  }
  const dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][
    Math.round(((Math.atan2(dx, -dz) / TAU + 1) % 1) * 8) % 8
  ];
  el.innerHTML =
    '&#9875; <b>' +
    nm +
    '</b>, the heart of ' +
    SEA_NAME[sea] +
    ' \u00b7 ' +
    (d > 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m') +
    ' ' +
    dir;
  el.style.opacity = 0.75;
}
{
  const _gh = goalHud;
  let txt = '',
    t0 = 0;
  goalHud = function () {
    const r = _gh.apply(this, arguments);
    const el = $('qhud');
    if (el.innerHTML.startsWith('\u2605') || el.innerHTML.startsWith('&#9733;')) {
      if (el.innerHTML !== txt) {
        txt = el.innerHTML;
        t0 = time;
      }
      if (time - t0 > 8) el.style.opacity = 0;
    }
    return r;
  };
}
