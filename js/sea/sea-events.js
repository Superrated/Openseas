// =====================================================================
//  BETWEEN THE ISLANDS: something turns up every minute or two of open-water sailing.
//   - a wreck:        slow down beside it and your crew salvages what is left (goods and coins)
//   - a rival trader: races you to a market; dock there first and the harbour pays a bonus
//   - dolphins:       they play ahead of the bow and lead somewhere; follow to a pearl bed
//   - a bell buoy:    pass close and read its plate: it marks an island you have not seen yet
//  One at a time, never during an encounter or a sea sight. Add one: a spawn() and a tick() in SEV.kinds.
// =====================================================================
saveDefaults({ sev: { wrecks: 0, traders: 0, traderWins: 0, pearls: 0, buoys: 0 } });
if (!BASEP.pearl) BASEP.pearl = 30;
const SEV = { cd: 55, cur: null, g: new THREE.Group() };
scene.add(SEV.g);
function sevClear() {
  while (SEV.g.children.length) {
    const m = SEV.g.children.pop();
    m.traverse(o => {
      if (o.geometry) o.geometry.dispose();
    });
  }
  SEV.cur = null;
  SEV.cd = (60 + Math.random() * 60) * BAL.sevEvery;
}
const SEV_KINDS = {
  // ---------- a wreck ----------
  wreck: {
    spawn() {
      const p = openWater(150, 260, B.h + Math.PI, 1.6);
      if (!p) return null;
      const m = seaMesh(G => {
        const W = hex('#5a4030'),
          D = hex('#3e2c20');
        G.box(0, -0.6, 0, 2.6, 1.6, 7, W, 0);
        G.box(0, 0.3, 1.5, 2.4, 0.25, 3.6, D, 0);
        G.frustum(0, 0, 0.8, 0.14, 0.11, 5.5, 6, D);
        G.box(0.2, 3.4, 0.8, 3.6, 0.08, 0.08, D, 0);
        for (let k = 0; k < 3; k++) G.box(-1 + k, 0.1, -2.6 + k * 0.4, 0.6, 0.5, 0.6, hex('#7a5a3a'), k);
      });
      m.rotation.set(0.25, Math.random() * TAU, 0.55);
      SEV.g.add(m);
      // planks and a barrel adrift round her
      const deb = [];
      for (let k = 0; k < 5; k++) {
        const q = seaMesh(G =>
          k === 4
            ? G.frustum(0, -0.4, 0, 0.45, 0.45, 0.9, 8, hex('#7a5a3a'))
            : G.box(0, 0, 0, 0.5, 0.18, 2.4 + Math.random(), hex(k % 2 ? '#5a4030' : '#6e5038'), 0)
        );
        SEV.g.add(q);
        const a = Math.random() * TAU,
          r = 6 + Math.random() * 9;
        deb.push({ m: q, ox: Math.cos(a) * r, oz: Math.sin(a) * r, r: Math.random() * TAU });
      }
      return { m, deb, x: p.x, z: p.z, life: 260, prog: 0 };
    },
    tick(S, dt) {
      S.m.position.set(S.x, seaY(S.x, S.z) - 0.9, S.z);
      for (const q of S.deb || []) {
        const x = S.x + q.ox + Math.sin(time * 0.1 + q.r) * 2,
          z = S.z + q.oz;
        q.m.position.set(x, seaY(x, z) - 0.05, z);
        q.m.rotation.set(0.15 * Math.sin(time + q.r), q.r + time * 0.03, 0.15 * Math.cos(time * 0.8 + q.r));
      }
      const d = dist2(S.x, S.z);
      // alongside: salvage from the deck (safe), or send someone down to the strongroom (more, or a scraped hull)
      if (d < 16 && !S.asked && typeof seaChoice === 'function') {
        S.asked = 1;
        seaChoice('The wreck', 'Her deck is awash. Below, the strongroom door hangs open.', [
          ['Salvage the deck', () => hint('slow right down beside her')],
          [
            'Dive for the strongroom',
            () => {
              if (SEV.cur !== S) return;
              if (Math.random() < BAL.dive) {
                const c = 40 + Math.floor(Math.random() * 30);
                coins(c, 'the wreck’s strongroom');
                if (holdN() < HOLD_MAX) holdAdd('old coins', 1);
                say('', 'Your diver comes up blue-lipped and grinning, a strongbox under one arm.');
              } else {
                if (typeof hullWear === 'function') hullWear(6, 'the wreck');
                coins(8, 'salvage from a wreck');
                say(
                  '',
                  'The wreck shifts as your diver goes in: she grinds against your hull. A few coins, and a dent.'
                );
              }
              LOG.sev.wrecks++;
              sevClear();
            }
          ]
        ]);
      }
      if (d < 14 && B.speed < 3) {
        S.prog += dt / 4;
        seaPill('&#9875; <b>Salvaging the wreck</b> · ' + Math.round(S.prog * 100) + '%');
        if (S.prog >= 1) {
          const goods = ['salvage', 'rope', 'timber', 'cloth', 'old coins'],
            n = Math.min(2, HOLD_MAX - holdN());
          let got = [];
          for (let i = 0; i < n; i++) {
            const g = goods[Math.floor(Math.random() * goods.length)];
            holdAdd(g, 1);
            got.push(g);
          }
          const c = 15 + Math.floor(Math.random() * 26);
          coins(c, 'salvage from a wreck');
          LOG.sev.wrecks++;
          say(
            '',
            got.length
              ? 'Your crew hauls up ' + got.join(' and ') + ', and a purse that still clinks.'
              : 'Your hold is full: only the purse comes up.'
          );
          return true;
        }
      } else if (d < 200)
        seaPill(
          '&#9875; <b>A wreck</b> · ' +
            (d < 14 ? 'slow down to salvage' : 'sail close and slow down') +
            ' · ' +
            Math.round(d) +
            ' m'
        );
      return S.t > S.life || d > 700;
    }
  },
  // ---------- a rival trader racing you to a market ----------
  trader: {
    spawn() {
      const mk = ISL.filter(
        e =>
          e.o.land !== false &&
          (typeof seaOpen !== 'function' || seaOpen(e.o.reg)) &&
          (!e.lab || e.lab.market)
      )
        .map(e => ({ e, d: Math.hypot(e.o.x - B.x, e.o.z - B.z) }))
        .filter(q => q.d > 500 && q.d < 1600)
        .sort((a, b) => a.d - b.d);
      if (!mk.length) return null;
      const T = mk[Math.floor(Math.random() * Math.min(3, mk.length))].e;
      const a = Math.atan2(T.o.x - B.x, T.o.z - B.z) + (Math.random() < 0.5 ? 1 : -1) * 0.9,
        x = B.x + Math.sin(a) * 60,
        z = B.z + Math.cos(a) * 60;
      if (groundH(x, z) > -4) return null;
      const m = seaMesh(G => {
        const H = hex('#6a3a2a');
        G.box(0, -0.2, 0, 1.9, 1.0, 6, H, 0);
        G.box(0, 0.35, 0, 2.0, 0.12, 6.1, hex('#d8c08a'), 0);
        G.frustum(0, 0.3, 0.6, 0.1, 0.08, 7, 6, hex('#4a3020'));
      });
      const sail = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 5.4),
        toon(0xb0563a, { side: THREE.DoubleSide })
      );
      sail.position.set(0, 4.2, 0.2);
      m.add(sail);
      SEV.g.add(m);
      say(
        '',
        'A trader’s sloop comes up alongside, heading for ' +
          T.o.name +
          '. Her skipper grins: the first one in gets the best prices.'
      );
      const S = { m, x, z, T, sp: 0, life: 900, bet: 0 };
      // a wager on top: put coins down, win them back twice over if you're in first
      const bet = Math.min(40, Math.max(10, Math.round((LOG.coins * 0.1) / 5) * 5));
      if (typeof seaChoice === 'function')
        setTimeout(
          () =>
            SEV.cur === S &&
            seaChoice('A race to ' + T.o.name, '“Fancy a wager on it, skipper?”', [
              ['Just race', () => {}],
              [
                'Bet ' + bet + ' coins',
                () => {
                  if (SEV.cur !== S) return;
                  S.bet = bet;
                  coins(-bet, 'a wager with the trader');
                  hint('the bet is on · dock first and win ' + bet * 2);
                },
                LOG.coins < bet
              ]
            ]),
          1200
        );
      return S;
    },
    tick(S, dt) {
      const T = S.T,
        tx = T.o.x,
        tz = T.o.z,
        dT = Math.hypot(tx - S.x, tz - S.z);
      const h = Math.atan2(-(tx - S.x), -(tz - S.z));
      S.sp += (D.sail.speed * 0.78 * Math.min(1.3, Math.max(0.5, WIND.ws)) - S.sp) * Math.min(1, dt * 0.3);
      if (dT > T.o.r + 18) {
        S.x += -Math.sin(h) * S.sp * dt;
        S.z += -Math.cos(h) * S.sp * dt;
      }
      S.m.position.set(S.x, seaY(S.x, S.z) - 0.2, S.z);
      S.m.rotation.set(0, h, 0.1 * Math.sin(time * 0.8));
      const dMe = Math.hypot(tx - B.x, tz - B.z);
      seaPill(
        '&#9876; <b>Race to ' + T.o.name + '</b> · you ' + fmtM(dMe) + ' · her ' + fmtM(dT) + ' · dock first'
      );
      if (dT < T.o.r + 20 && !S.lost) {
        S.lost = 1;
        say('', 'The trader ties up at ' + T.o.name + ' ahead of you. Next time.');
        LOG.sev.traders++;
        return true;
      }
      return S.t > S.life;
    },
    dock(S, e) {
      if (e !== S.T || S.lost) return false;
      LOG.sev.traders++;
      LOG.sev.traderWins++;
      coins(35, 'first into ' + e.o.name);
      if (S.bet) coins(S.bet * 2, 'won the wager');
      say('', 'You are tied up before the trader rounds the point. The harbour pays the first ship in.');
      return true;
    }
  },
  // ---------- dolphins that lead you to a pearl bed ----------
  dolphins: {
    spawn() {
      const p = openWater(320, 520, B.h + Math.PI, 1.0, 120);
      if (!p) return null;
      const D3 = [];
      for (let k = 0; k < 3; k++) {
        const m = seaMesh(G => {
          const c = hex('#7f93a4');
          G.frustum(0, 0, 0, 0.42, 0.12, 2.4, 7, c, { rot: 0 });
          G.box(0, 0.35, 0.2, 0.08, 0.5, 0.4, c, 0);
        });
        m.rotation.order = 'YXZ';
        SEV.g.add(m);
        D3.push({ m, ph: k * 1.9 });
      }
      const bed = new THREE.Mesh(
        new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x9fe8e0, transparent: true, opacity: 0, depthWrite: false })
      );
      SEV.g.add(bed);
      hint('dolphins at the bow · they want you to follow');
      return { D3, bed, x: B.x, z: B.z, gx: p.x, gz: p.z, life: 240 };
    },
    tick(S, dt) {
      const dG = Math.hypot(S.gx - S.x, S.gz - S.z),
        dB = dist2(S.x, S.z);
      // they stay ahead of you, waiting when you fall behind, and swim on to the spot
      const want = dB < 70 ? Math.min(9, B.speed + 3) : dB > 140 ? 0 : 2,
        hx = (S.gx - S.x) / (dG || 1),
        hz = (S.gz - S.z) / (dG || 1);
      if (dG > 6) {
        S.x += hx * want * dt;
        S.z += hz * want * dt;
      }
      S.D3.forEach((q, i) => {
        const ph = time * 2.2 + q.ph,
          x = S.x + Math.cos(i * 2.1) * 3 * (i ? 1 : 0),
          z = S.z + Math.sin(i * 2.1) * 3 * (i ? 1 : 0),
          up = Math.max(0, Math.sin(ph));
        q.m.position.set(x, seaY(x, z) - 0.6 + up * 1.6, z);
        q.m.rotation.set(Math.PI / 2 - Math.cos(ph) * 0.7, Math.atan2(hx, hz), 0);
        q.m.visible = Math.sin(ph) > -0.4;
      });
      S.bed.position.set(S.gx, seaY(S.gx, S.gz) + 0.08, S.gz);
      S.bed.material.opacity = dG < 10 ? 0.35 + 0.15 * Math.sin(time * 3) : 0;
      seaPill(
        '&#10022; <b>Dolphins</b> · ' +
          (dG < 10 ? 'they circle a pale patch of water · sail over it' : 'follow them') +
          ' · ' +
          Math.round(dB) +
          ' m'
      );
      if (dG < 10 && dist2(S.gx, S.gz) < 8) {
        if (holdN() < HOLD_MAX) {
          holdAdd('pearl', 1);
          LOG.sev.pearls++;
          say('', 'Under the pale water: an oyster bed. One shell holds a pearl.');
        } else coins(30, 'a pearl you cannot carry, sold on the spot');
        if (typeof progMet === 'function') progMet('dolphins');
        return true;
      }
      return S.t > S.life || dB > 500;
    }
  },
  // ---------- a bell buoy with a plate ----------
  buoy: {
    spawn() {
      const unseen = ISL.filter(
        e =>
          e.o.land !== false &&
          !LOG.visited[e.o.name] &&
          !LOG.seen[e.o.name] &&
          (typeof seaOpen !== 'function' || seaOpen(e.o.reg))
      );
      if (!unseen.length) return null;
      const p = openWater(160, 240, B.h + Math.PI, 1.2);
      if (!p) return null;
      const m = seaMesh(G => {
        G.frustum(0, -0.5, 0, 0.9, 0.5, 1.4, 8, hex('#c0392b'));
        G.frustum(0, 0.9, 0, 0.12, 0.12, 1.6, 5, hex('#3a2a20'));
        G.frustum(0, 2.2, 0, 0.45, 0.2, 0.6, 8, hex('#c9a040'));
      });
      SEV.g.add(m);
      const T = unseen.sort(
        (a, b) => Math.hypot(a.o.x - p.x, a.o.z - p.z) - Math.hypot(b.o.x - p.x, b.o.z - p.z)
      )[0];
      return { m, x: p.x, z: p.z, T, life: 240, ring: 0 };
    },
    tick(S, dt) {
      S.m.position.set(S.x, seaY(S.x, S.z) - 0.1, S.z);
      S.m.rotation.set(0.2 * Math.sin(time * 1.3), 0, 0.2 * Math.cos(time * 1.1));
      S.ring -= dt;
      const d = dist2(S.x, S.z);
      if (S.ring < 0 && d < 300) {
        S.ring = 5 + Math.random() * 3;
        if (typeof sxBell === 'function' && SX.C) {
          const w = sxWhere(S.x, S.z, 300);
          sxBell(0.03 * (0.3 + w.v), w.pan);
        }
      }
      if (d < 200)
        seaPill('&#9875; <b>A bell buoy</b> · pass close to read its plate · ' + Math.round(d) + ' m');
      if (d < 9) {
        LOG.seen[S.T.o.name] = 1;
        LOG.rumor[S.T.o.name] = 1;
        LOG.sev.buoys++;
        saveLog();
        say(
          '',
          'The plate on the buoy: “' +
            S.T.o.name +
            ', ' +
            fmtM(Math.hypot(S.T.o.x - S.x, S.T.o.z - S.z)) +
            ' ' +
            COMPASS[Math.round(((Math.atan2(S.T.o.x - S.x, -(S.T.o.z - S.z)) / TAU + 1) % 1) * 8) % 8] +
            '.” It is on your chart now.'
        );
        coins(5, 'a new island on your chart');
        return true;
      }
      return S.t > S.life || d > 600;
    }
  }
};
SEA_TICKS.push(dt => {
  if (!SEV.cur) {
    if (ENC.cur || (typeof SIGHT !== 'undefined' && SIGHT.cur) || B.speed < 1.5 || B.anchor) return;
    SEV.cd -= dt;
    if (SEV.cd > 0) return;
    SEV.cd = 20;
    if (ISL.some(e => Math.hypot(e.o.x - B.x, e.o.z - B.z) < e.o.r + 150)) return; // only out in open water
    const ks = Object.keys(SEV_KINDS).filter(q => !SEV_KINDS[q].ok || SEV_KINDS[q].ok()),
      ws = ks.map(q => SEV_KINDS[q].w || 1);
    let u = Math.random() * ws.reduce((a, b) => a + b, 0),
      k = ks[ks.length - 1];
    for (let i = 0; i < ks.length; i++) {
      u -= ws[i];
      if (u <= 0) {
        k = ks[i];
        break;
      }
    }
    const S = SEV_KINDS[k].spawn();
    if (S) {
      S.k = k;
      S.t = 0;
      SEV.cur = S;
    }
    return;
  }
  const S = SEV.cur;
  S.t += dt;
  if (ENC.cur && S.k !== 'trader') {
    sevClear();
    return;
  }
  if (SEV_KINDS[S.k].tick(S, dt)) sevClear();
});
// docking can end an event (the trader race)
HB_ARRIVE.push(e => {
  const S = SEV.cur;
  if (S && SEV_KINDS[S.k].dock && SEV_KINDS[S.k].dock(S, e)) sevClear();
});
