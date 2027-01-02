// =====================================================================
//  ONE EVENT PER SEA (on top of each sea's special thing in world/sea-specials.js)
//   Kingdoms  a royal cutter wants a toll: pay, or outsail her
//   Witch     a cauldron raft: pay the witch for a blessing... or a curse
//   Drowned   a ghost ferry: lead her home through the spires
//   Murk      a phantom ship: follow her wake to a wreck... or onto the rocks
//   Ember     an eruption: dodge the lava bombs, then collect the pumice
//   Sleep     a mirage island: it drifts away unless you come at it fast
//   Frost     a calving iceberg: meet its wave bow-on or stern-on, never side-on
//   Maelstrom a chain of waterspouts: thread the three gates between them
// =====================================================================
saveDefaults({ sev3: {} });
if (!BASEP.pumice) BASEP.pumice = 14;
const SEA3 = { buff: null, choice: null };
function sev3Done(k) {
  LOG.sev3[k] = (LOG.sev3[k] | 0) + 1;
  saveLogSoon();
  if (typeof progMet === 'function') progMet('sea:' + k);
}
// a small card with buttons, over the sea (it closes itself when the event ends)
function seaChoice(title, text, opts) {
  seaChoiceClose();
  const d = document.createElement('div');
  d.id = 'seaChoice';
  d.innerHTML = '<b>' + title + '</b><p>' + text + '</p>';
  const row = document.createElement('div');
  for (const [label, fn, dis] of opts) {
    const b = document.createElement('button');
    b.textContent = label;
    b.disabled = !!dis;
    b.onclick = () => {
      seaChoiceClose();
      fn();
    };
    row.append(b);
  }
  d.append(row);
  document.body.append(d);
  SEA3.choice = d;
}
function seaChoiceClose() {
  if (SEA3.choice) {
    SEA3.choice.remove();
    SEA3.choice = null;
  }
}
const inSea = s => () => typeof SPEC !== 'undefined' && SPEC.sea === s;
const seaRing = (r0, r1, col, op) => softRing(r0 * 0.94, r1 * 1.04, { color: col, opacity: op || 0.4, torn: 0.3 });
// the lead-and-follow move used by the ferry and the phantom: it goes on when you are close, waits when you fall behind
function leadMove(S, dt, gx, gz, near, far, fast) {
  const dG = Math.hypot(gx - S.x, gz - S.z),
    dB = dist2(S.x, S.z),
    want = dB < near ? Math.min(fast || 7, B.speed + 1.5) : dB > far ? 0 : 1.2;
  if (dG > 3) {
    S.x += ((gx - S.x) / dG) * want * dt;
    S.z += ((gz - S.z) / dG) * want * dt;
  }
  return { dG, dB, h: Math.atan2(gx - S.x, gz - S.z) };
}
// (kind: sloop cog smack cutter lugger, see boat/prop-kit.js; left out, the colour of the hull says which)
const BOAT_KIND = { '#e9eef0': 'cutter', '#262428': 'lugger', '#5a3a28': 'cog', '#6a3a24': 'cog', '#1c1c20': 'lugger', '#2f5a7a': 'smack', '#8a3a2a': 'smack', '#5a6a3a': 'smack', '#5a6268': 'cog' };
const boatMesh = (hull, sail, kind) => propBoat(kind || BOAT_KIND[hull] || 'sloop', hull, sail, hull === '#5a6268' ? { stripe: '#7f8a90' } : hull === '#e9eef0' ? {} : { stripe: '#b9583e' });
// ---------- Kingdoms: the royal toll cutter ----------
SEV_KINDS.toll = {
  w: 3,
  ok: () => inSea('king')() && LOG.coins >= 40 && !(SEA3.paid > time),
  pin: S => ({ x: S.x, z: S.z, name: 'Royal cutter', red: 1 }),
  spawn() {
    const p = openWater(110, 170, B.h, 1.2, 80);
    if (!p) return null;
    const m = boatMesh('#e9eef0', 0x2f5f8a);
    SEV.g.add(m);
    const toll = Math.min(40, Math.max(15, Math.round(LOG.coins * 0.08)));
    const S = { m, x: p.x, z: p.z, toll, state: 'ask', busy: 1, life: 200, soft: LOG.open === 1 && !LOG.vane.won }; // (soft: before you have beaten Vane the fine for running is smaller)
    seaChoice('A royal cutter', 'Her captain hails you: “Toll for the King’s waters. ' + toll + ' coins.”', [
      [
        'Pay ' + toll + 'c',
        () => {
          coins(-toll, 'the King’s toll');
          SEA3.paid = time + 900;
          say('', 'You pay. The captain touches his hat and gives you a paper: no more tolls for a while. On the back, in a sharp, neat hand that is not his: “Go home.”');
          S.state = 'done';
          sev3Done('toll');
        }
      ],
      [
        'Outsail her',
        () => {
          S.state = 'chase';
          say('', 'You crack on sail. The cutter comes after you.');
        }
      ]
    ]);
    return S;
  },
  tick(S, dt) {
    const d = dist2(S.x, S.z),
      h = Math.atan2(B.x - S.x, B.z - S.z);
    if (S.state === 'chase') {
      const v = (D.sail.speed || 7) * 0.62 * Math.min(1.25, Math.max(0.6, WIND.ws));
      S.x += Math.sin(h) * v * dt;
      S.z += Math.cos(h) * v * dt;
      seaPill('&#9876; <b>The royal cutter</b> · ' + Math.round(d) + ' m behind · get away (300 m)');
      if (d < 12) {
        const f = Math.min(LOG.coins, Math.round(S.toll * (S.soft ? 1.5 : 2.5)));
        coins(-f, 'a fine for running');
        say('', 'She runs you down. Toll and a fine for running: ' + f + ' coins.');
        return true;
      }
      if (d > 300) {
        coins(25, 'outsailed the King’s cutter');
        sev3Done('toll');
        say('', 'The cutter gives up and goes about.');
        return true;
      }
    }
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
    S.m.rotation.set(0, h + Math.PI, 0.08 * Math.sin(time));
    return S.state === 'done' || (S.state === 'ask' && S.t > 40) || S.t > S.life;
  },
  end() {
    seaChoiceClose();
  }
};
// ---------- Witch Waters: the cauldron raft ----------
const WBLESS = [
  { k: 'wind', good: 1, t: 240, say: '"A fair wind follows you." Your sails fill a little fuller.' },
  { k: 'fish', good: 1, t: 240, say: '“The fish will come to you.” Your line feels lucky.' },
  { k: 'seams', good: 1, t: 0, say: '“Your seams are tight again.” The hull feels sound.' },
  {
    k: 'keel',
    good: 0,
    t: 180,
    say: 'She cackles. "A heavy keel for the greedy." Your boat feels sluggish.'
  },
  { k: 'shun', good: 0, t: 180, say: 'She spits in the pot. "The fish will shun you." Hm.' }
];
function witchBuff(k) {
  return SEA3.buff && SEA3.buff.k === k && SEA3.buff.until > time;
}
{
  const _bk = boatSpeedK;
  boatSpeedK = function () {
    return _bk() * (witchBuff('wind') ? 1.08 : 1) * (witchBuff('keel') ? 0.92 : 1);
  };
}
FISH_CAST.push(() => {
  if (witchBuff('fish')) FSH.bite *= 0.5;
  if (witchBuff('shun')) FSH.bite *= 1.8;
});
SEV_KINDS.cauldron = {
  w: 3,
  ok: inSea('witch'),
  pin: S => ({ x: S.x, z: S.z, name: 'A cauldron raft' }),
  spawn() {
    const p = openWater(130, 200, B.h + Math.PI, 1.4, 80);
    if (!p) return null;
    const m = propCauldron();
    const brew = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 14).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x7dff8a, fog: false })
    );
    brew.position.y = 1.32;
    m.add(brew);
    SEV.g.add(m);
    hint('a raft with a cauldron · come alongside slowly');
    return { m, brew, x: p.x, z: p.z, asked: false, busy: 1, life: 180 };
  },
  tick(S, dt) {
    const d = dist2(S.x, S.z);
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.1, S.z);
    S.m.rotation.y += dt * 0.1;
    S.brew.scale.setScalar(1 + 0.1 * Math.sin(time * 6));
    if (Math.random() < dt * 2) splash(S.x, S.z, 0.15);
    if (!S.asked) {
      seaPill('&#9763; <b>A cauldron raft</b> · come alongside slowly · ' + Math.round(d) + ' m');
      if (d < 13 && B.speed < 3.5) {
        S.asked = true;
        seaChoice('The witch of the raft', '“A blessing for 30 coins, dearie? Mostly they come out right.”', [
          [
            'Pay 30c',
            () => {
              coins(-30, 'the witch');
              const good = Math.random() < 0.7,
                L = WBLESS.filter(b => !!b.good === good),
                b = L[Math.floor(Math.random() * L.length)];
              if (b.k === 'seams') LOG.hull = Math.min(100, LOG.hull + 30);
              else SEA3.buff = { k: b.k, until: time + b.t };
              say('', b.say);
              sev3Done('cauldron');
              S.done = 1;
            },
            LOG.coins < 30
          ],
          [
            'No, thank you',
            () => {
              say('', '“Suit yourself.” She stirs, and does not look up again.');
              S.done = 1;
            }
          ]
        ]);
      }
    }
    return S.done || S.t > S.life || d > 400;
  },
  end() {
    seaChoiceClose();
  }
};
// ---------- Drowned Spires: the ghost ferry ----------
SEV_KINDS.ferry = {
  w: 3,
  ok: inSea('drown'),
  pin: S =>
    S.state === 'lead'
      ? { x: S.gx, z: S.gz, name: 'The ferry’s mooring' }
      : { x: S.x, z: S.z, name: 'A ghost ferry' },
  spawn() {
    const p = openWater(140, 220, B.h + Math.PI, 1.6, 80);
    if (!p) return null;
    const g = waterAhead(p.x, p.z, 380, 520, Math.random() * TAU, TAU);
    if (!g) return null;
    const m = propFerry();
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe39a, fog: false })
    );
    lamp.position.set(0, 2.55, 2.6);
    m.add(lamp);
    const mo = seaRing(5, 7, 0xc8e8ff, 0);
    SEV.g.add(m, mo);
    say('', 'A ferry drifts out of the spires, lamp lit, pale faces at the rail. Nobody is steering. Every face turns to watch you go by.');
    return { m, mo, x: p.x, z: p.z, gx: g.x, gz: g.z, state: 'drift', busy: 1, lost: 0, life: 420 };
  },
  tick(S, dt) {
    const d = dist2(S.x, S.z);
    if (S.state === 'drift') {
      seaPill('&#9875; <b>A ghost ferry</b> · come close · ' + Math.round(d) + ' m');
      if (d < 25) {
        S.state = 'lead';
        say(
          '',
          'A whisper from the rail: "Lead us home, to the old mooring." Stay ahead of her, not too far.'
        );
      }
      S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
      return S.t > S.life || d > 450;
    }
    // she follows your lantern
    const tx = B.x + Math.sin(B.h) * 18,
      tz = B.z + Math.cos(B.h) * 18,
      dd = Math.hypot(tx - S.x, tz - S.z);
    if (dd > 2) {
      const v = Math.min(5.5, dd * 0.6);
      S.x += ((tx - S.x) / dd) * v * dt;
      S.z += ((tz - S.z) / dd) * v * dt;
    }
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
    S.m.rotation.y = Math.atan2(-(B.x - S.x), -(B.z - S.z));
    S.mo.position.set(S.gx, seaY(S.gx, S.gz) + 0.1, S.gz);
    S.mo.material.opacity = 0.3 + 0.15 * Math.sin(time * 2);
    S.lost = d > 90 ? S.lost + dt : 0;
    const dg = Math.hypot(S.gx - S.x, S.gz - S.z);
    seaPill(
      '&#9875; <b>Leading the ferry</b> · mooring ' +
        fmtM(Math.hypot(S.gx - B.x, S.gz - B.z)) +
        ' ' +
        dirWord(S.gx, S.gz) +
        (S.lost > 0 ? ' · <b>she is losing you</b>' : '')
    );
    if (S.lost > 15) {
      say('', 'The ferry’s lamp goes out. When you look again, she is gone.');
      return true;
    }
    // home: she reaches the mooring, or you are on it with her close behind (she trails you by a boat length or two)
    if (dg < 22 || (Math.hypot(S.gx - B.x, S.gz - B.z) < 14 && d < 45)) {
      coins(60, 'the ghost ferry');
      sev3Done('ferry');
      say(
        '',
        'The ferry slides into the old mooring and fades like breath on glass. The last face to go is a small girl’s, at the stern, waving. On your deck: a little pile of very old coins.'
      );
      return true;
    }
    return S.t > S.life;
  }
};
// ---------- the Murk: the phantom ship ----------
SEV_KINDS.phantom = {
  w: 3,
  ok: inSea('murk'),
  pin: S => ({ x: S.x, z: S.z, name: 'A phantom ship' }),
  spawn() {
    const p = openWater(120, 180, B.h + Math.PI, 1.4, 80);
    if (!p) return null;
    const g = waterAhead(p.x, p.z, 400, 560, Math.atan2(p.x - B.x, p.z - B.z), 1.6);
    if (!g) return null;
    const m = bakedMesh('phantom') || boatMesh('#5a6268', 0x9aa4aa);
    m.traverse(o => {
      if (o.material) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.opacity = 0.55;
      }
    });
    SEV.g.add(m);
    say(
      '',
      'A grey ship slides past in the murk without a sound. Not the black one: smaller, older, with a little bird carved on her bow. Her wake is the only clear water in sight.'
    );
    return { m, x: p.x, z: p.z, gx: g.x, gz: g.z, good: Math.random() < 0.75, busy: 1, lost: 0, life: 360 };
  },
  tick(S, dt) {
    const L = leadMove(S, dt, S.gx, S.gz, 70, 160, 6.5);
    S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
    S.m.rotation.set(0, L.h + Math.PI, 0.05 * Math.sin(time));
    S.m.traverse(o => {
      if (o.material) o.material.opacity = 0.35 + 0.25 * Math.abs(Math.sin(time * 0.7));
    });
    S.lost = L.dB > 200 ? S.lost + dt : 0;
    seaPill('&#9760; <b>The phantom ship</b> · follow her wake · ' + Math.round(L.dB) + ' m');
    if (S.lost > 12) {
      say('', 'You lose her in the murk.');
      return true;
    }
    if (L.dG < 5 && L.dB < 25) {
      if (S.good) {
        const n = 50 + Math.floor(Math.random() * 30);
        coins(n, 'the phantom’s wreck');
        if (holdN() < HOLD_MAX) holdAdd('salvage', 1);
        say('', 'She fades, and where she was lies a wreck: a little boat, long ago. The same bird on her bow. Salvage, and ' + n + ' coins.');
      } else {
        SHAKE = Math.max(SHAKE, 0.6);
        thud(0.8);
        hullWear(8, 'phantom');
        B.speed *= 0.3;
        say('', 'She fades... and you are on the rocks she led you to. The hull groans.');
      }
      sev3Done('phantom');
      return true;
    }
    return S.t > S.life;
  }
};
// ---------- the Ember Sea: an eruption ----------
SEV_KINDS.erupt = {
  w: 3,
  ok: inSea('ember'),
  pin: S => (S.pum.length ? { x: S.pum[0].x, z: S.pum[0].z, name: 'Pumice' } : null),
  spawn() {
    say('', 'A boom rolls across the water. The mountain is throwing fire: lava bombs! Keep moving.');
    SHAKE = Math.max(SHAKE, 0.5);
    thud(1);
    return { bombs: [], nx: 0.6, pum: [], phase: 'bombs', busy: 1, life: 150 };
  },
  tick(S, dt) {
    if (S.phase === 'bombs') {
      S.nx -= dt;
      if (S.nx < 0 && S.t < 35) {
        S.nx = 0.6 + Math.random() * 0.5;
        const a = Math.random() * TAU,
          r = 8 + Math.random() * 55,
          ahead = Math.random() < 0.5 ? B.speed * 1.4 : 0,
          x = B.x - Math.sin(B.h) * ahead + Math.sin(a) * r,
          z = B.z - Math.cos(B.h) * ahead + Math.cos(a) * r;
        const m = seaRing(0.2, 1, 0xff5a2a, 0.7);
        SEV.g.add(m);
        S.bombs.push({ x, z, m, t: 1.4 });
      }
      for (let i = S.bombs.length - 1; i >= 0; i--) {
        const q = S.bombs[i];
        q.t -= dt;
        q.m.position.set(q.x, seaY(q.x, q.z) + 0.1, q.z);
        q.m.scale.setScalar(1 + 5 * (1 - q.t / 1.4));
        if (q.t < 0) {
          splash(q.x, q.z, 0.9);
          thud(0.25);
          if (dist2(q.x, q.z) < 5) {
            bump();
            hullWear(6, 'lava');
            say('', 'A bomb hits the deck in a burst of steam and sparks.');
          }
          SEV.g.remove(q.m);
          q.m.geometry.dispose();
          S.bombs.splice(i, 1);
        }
      }
      seaPill('&#9888; <b>Eruption</b> · keep moving, watch for the red rings');
      if (S.t > 37) {
        S.phase = 'pumice';
        for (let k = 0; k < 3; k++) {
          const p = openWater(50, 130, undefined, 0, 30);
          if (p) {
            const m = prop(60 + k, (K, C) => pRock(K, 0, 0, [[-0.4, 0.7], [0, 0.85], [0.35, 0.4]], 6, 0.35, (i, q) => (q % 2 ? C.stoneL : '#d2cabb'), { jy: 0.1 }));
            SEV.g.add(m);
            S.pum.push({ x: p.x, z: p.z, m });
          }
        }
        say('', 'The mountain goes quiet. Pumice floats everywhere: light as cork, and it sells.');
      }
      return false;
    }
    for (let i = S.pum.length - 1; i >= 0; i--) {
      const q = S.pum[i];
      q.m.position.set(q.x, seaY(q.x, q.z) + 0.1, q.z);
      if (dist2(q.x, q.z) < 6) {
        if (holdN() < HOLD_MAX) holdAdd('pumice', 1);
        else coins(8, 'pumice');
        ping(880);
        SEV.g.remove(q.m);
        S.pum.splice(i, 1);
      }
    }
    seaPill('&#9679; <b>Pumice</b> · ' + S.pum.length + ' left to pick up');
    if (!S.pum.length) {
      sev3Done('erupt');
      return true;
    }
    return S.t > S.life;
  }
};
// ---------- the Sleeping Sea: the mirage island ----------
SEV_KINDS.mirage = {
  w: 3,
  ok: inSea('sleep'),
  pin: S => ({ x: S.x, z: S.z, name: 'A mirage' }),
  spawn() {
    const p = openWater(300, 380, B.h + Math.PI, 0.8, 140) || openWater(240, 420, B.h + Math.PI, 2.4, 90);
    if (!p) return null;
    const m = bakedMesh('mirage') || prop(47, (K, C) => {
      pRock(K, 0, 0, [[-1.5, 23], [1.5, 20], [4, 15], [6.5, 9], [8, 6]], 11, 0.2, (i, k) => (i < 1 ? '#f1e2c0' : k % 3 ? '#a9dcc0' : '#c9ecd6'), { jy: 0.8 });
      pRock(K, 0, 0, [[7, 6.5], [11, 4.2], [15.5, 0.4]], 8, 0.25, (i, k) => (k % 2 ? '#8fcdb6' : '#b4e2cf'), { jy: 0.6 });
      for (const [x, z, h] of [[6, 3, 7], [-7, 4, 6], [9, -4, 5]]) {
        K.beam([[x, 4, z], [x + 0.6, 4 + h * 0.6, z], [x + 1.6, 4 + h, z]], u => 0.4 - 0.2 * u, 6, '#c9a0c0');
        for (let q = 0; q < 6; q++) placed(K, { x: x + 1.6, y: 4 + h, z, ry: (q * TAU) / 6 }, () => K.quad([0, 0, 0], [0.5, 0.5, 1.5], [0, -0.4, 3.2], [-0.5, 0.5, 1.5], q % 2 ? '#e8c6ea' : '#d3b2e0'));
      }
    });
    m.traverse(o => {
      if (o.material) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.opacity = 0.5;
      }
    });
    SEV.g.add(m);
    return { m, x: p.x, z: p.z, busy: 1, life: 200 };
  },
  tick(S, dt) {
    const d = dist2(S.x, S.z),
      fast = B.speed * 1.25 >= 6;
    if (!fast && d < 260) {
      const a = Math.atan2(S.x - B.x, S.z - B.z);
      S.x += Math.sin(a) * 4.5 * dt;
      S.z += Math.cos(a) * 4.5 * dt;
    }
    S.m.position.set(S.x, seaY(S.x, S.z) * 0.2 + Math.sin(time * 0.8) * 0.6, S.z);
    S.m.traverse(o => {
      if (o.material) o.material.opacity = 0.35 + 0.2 * Math.sin(time * 1.3) + (fast ? 0.15 : 0);
    });
    seaPill(
      '&#10046; <b>A mirage island</b> · ' +
        (fast ? 'it holds still · keep coming' : 'it drifts away · you need 6 knots') +
        ' · ' +
        Math.round(d) +
        ' m'
    );
    if (d < 26) {
      const n = 40 + Math.floor(Math.random() * 25);
      coins(n, 'the mirage');
      if (holdN() < HOLD_MAX) holdAdd('pearl', 1);
      sev3Done('mirage');
      say(
        '',
        'You sail straight into it. For a moment everything is warm and golden, and somebody small is laughing on a beach... then it is open sea again, and there is a pearl on the deck. And ' +
          n +
          ' coins.'
      );
      return true;
    }
    return S.t > S.life || d > 700;
  }
};
// ---------- the Frozen Reach: a calving iceberg ----------
SEV_KINDS.calve = {
  w: 3,
  ok: inSea('frost'),
  pin: S => ({ x: S.x, z: S.z, name: 'Iceberg', red: S.phase !== 'warn' }),
  spawn() {
    const side = Math.random() < 0.5 ? 1 : -1,
      p = openWater(130, 170, B.h + Math.PI + side * 1.4, 0.5, 60);
    if (!p) return null;
    // (two halves that lean on each other; the smaller one lets go)
    const a = bakedMesh('berg half a'),
      m = a ? new THREE.Group() : propBerg(44, 13, 17, true),
      half = a && bakedMesh('berg half b');
    if (a) m.add(a, half);
    const w = seaRing(0.92, 1, 0xffffff, 0);
    SEV.g.add(m, w);
    say('', 'A huge iceberg off your beam groans like a ship’s timbers. It is going to calve.');
    return { m, w, half, x: p.x, z: p.z, phase: 'warn', r: 0, fall: 0, busy: 1, life: 90 };
  },
  tick(S, dt) {
    S.m.position.set(S.x, seaY(S.x, S.z) * 0.3, S.z);
    const d = dist2(S.x, S.z);
    if (S.half) {
      // first it only shivers; then it leans out, slides under and comes up again, lying down
      const f = (S.fall = S.phase === 'warn' ? S.fall : Math.min(1, S.fall + dt / 3.2)),
        q = f * f * (3 - 2 * f);
      S.half.rotation.z = -1.15 * q - (S.phase === 'warn' ? 0.012 * Math.sin(time * 9) * smooth(3, 7, S.t) : 0);
      S.half.position.set(9 * q, -7.5 * Math.sin(Math.PI * Math.min(1, f * 1.15)) * (1 - 0.35 * f) - 1.2 * q, 0);
    }
    if (S.phase === 'warn') {
      seaPill('&#10052; <b>The iceberg is calving</b> · turn your bow or stern to it');
      if (S.t > 7) {
        S.phase = 'wave';
        thud(1);
        SHAKE = Math.max(SHAKE, 0.4);
        splash(S.x, S.z, 1);
      }
      return false;
    }
    if (S.phase === 'wave') {
      S.r += 9 * dt;
      S.w.scale.setScalar(S.r);
      S.w.position.set(S.x, seaY(S.x, S.z) + 0.6, S.z);
      S.w.material.opacity = 0.75;
      if (S.r >= d - 2) {
        const ax = (B.x - S.x) / d,
          az = (B.z - S.z) / d,
          fx = -Math.sin(B.h),
          fz = -Math.cos(B.h),
          c = Math.abs(ax * fx + az * fz);
        if (c > 0.6) {
          B.speed += 2;
          coins(20, 'rode out the calving wave');
          sev3Done('calve');
          say('', 'The wave lifts her bow and runs under her. She rides it like a gull.');
        } else if (LOG.up.buoy || hasFit('mael')) {
          B.knock = 2;
          hullWear(5, 'ice wave');
          say('', 'The wave catches her side-on and throws her flat. She comes back up, streaming water.');
        } else capsize('a calving wave');
        S.phase = 'after';
        S.after = 4;
      }
      return false;
    }
    S.after -= dt;
    S.w.material.opacity = Math.max(0, S.w.material.opacity - dt * 0.4);
    S.r += 9 * dt;
    S.w.scale.setScalar(S.r);
    return S.after < 0;
  }
};
// ---------- the Maelstrom: a chain of waterspouts ----------
SEV_KINDS.spouts = {
  w: 3,
  ok: () => inSea('mael')() || inSea('frost')() || inSea('ember')(),
  pin: S => (S.i < 3 ? { x: S.G[S.i].x, z: S.G[S.i].z, name: 'Gate ' + (S.i + 1) + ' of 3' } : null),
  spawn() {
    const a = B.h + Math.PI,
      G = [];
    for (let k = 0; k < 3; k++) {
      const d = 110 + k * 110,
        sw = (k % 2 ? 1 : -1) * 25,
        x = B.x + Math.sin(a) * d + Math.cos(a) * sw,
        z = B.z + Math.cos(a) * d - Math.sin(a) * sw;
      if ([0, -13, 13].some(s => groundH(x + Math.cos(a) * s, z - Math.sin(a) * s) > -5)) return null; // (both spouts of a pair in water)
      G.push({ x, z });
    }
    const mat = new THREE.MeshBasicMaterial({
        color: 0xdfe8ee,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      }),
      P = [];
    for (const g of G)
      for (const s of [-1, 1]) {
        const x = g.x + Math.cos(a) * s * 13,
          z = g.z - Math.sin(a) * s * 13,
          m = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.6, 40, 10, 1, true), mat);
        SEV.g.add(m);
        P.push({ x, z, m });
      }
    const mk = seaRing(1.5, 2.5, 0xffe08a, 0.7);
    SEV.g.add(mk);
    say('', 'Waterspouts, a whole row of them, walking across the sea in pairs. Thread the gaps!');
    return { G, P, mk, i: 0, busy: 1, life: 120 };
  },
  tick(S, dt) {
    for (const p of S.P) {
      p.m.position.set(p.x, seaY(p.x, p.z) + 19, p.z);
      p.m.rotation.y += dt * 3;
      if (dist2(p.x, p.z) < 7 && CAP.t <= 0 && !p.hit) {
        p.hit = 1;
        B.knock = 2;
        B.speed *= 0.3;
        hullWear(6, 'spout');
        thud(0.7);
        say('', 'The spout tears at the rigging and spins her round.');
      }
    }
    if (S.i < 3) {
      const g = S.G[S.i];
      S.mk.position.set(g.x, seaY(g.x, g.z) + 0.2, g.z);
      seaPill(
        '&#127786; <b>Waterspouts</b> · gate ' +
          (S.i + 1) +
          ' of 3 · ' +
          Math.round(dist2(g.x, g.z)) +
          ' m · ' +
          Math.max(0, Math.round(S.life - S.t)) +
          ' s'
      );
      if (dist2(g.x, g.z) < 12) {
        S.i++;
        ping(880 + S.i * 120);
        if (S.i === 3) {
          coins(70, 'threaded the waterspouts');
          sev3Done('spouts');
          say('', 'Through the last gap. Behind you the spouts collapse into rain.');
          return true;
        }
      }
    }
    return S.t > S.life;
  }
};
// an event that ends (or is cleared) closes its card
{
  const _sc = sevClear;
  sevClear = function () {
    const S = SEV.cur;
    try {
      if (S && SEV_KINDS[S.k] && SEV_KINDS[S.k].end) SEV_KINDS[S.k].end(S);
    } catch (e) {}
    seaChoiceClose();
    return _sc.apply(this, arguments);
  };
}
