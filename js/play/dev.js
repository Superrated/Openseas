// =====================================================================
//  DEV MENU: the "DEV" button, bottom left. Start any event, go anywhere, change the time,
//  cheat a little, keep your save safe, and rate everything you see (the gallery at the bottom).
//  The world keeps running while it is open, so you can watch what you started.
//  To add a button: put a line in DEV.sections below: ['Label', ()=>{ what it does }].
//  A third item is a note shown under the button; a section may have one too: ['Title', [buttons], 'note'] (play/dev-opinion.js uses both).
// =====================================================================
const DEV = { open: false, tideOff: null, god: false, fps: false, shown: null, shownT: 0, fpsA: 0, fpsN: 0 };
const devAhead = (d, side) => {
  const a = B.h + Math.PI + (side || 0);
  return [B.x + Math.sin(a) * d, B.z + Math.cos(a) * d];
};
function devTo(x, z) {
  placeT = 0;
  placeEl.style.opacity = 0;
  for (let k = 0; k < 40 && groundH(x, z) > -4; k++) {
    x += 40;
  }
  B.x = x;
  B.z = z;
  B.speed = 0;
  B.hv = 0;
  cam.yo = 0;
  ISL.forEach(e => {
    if (e.lab && e.lab.ground) {
    }
  });
  hint('moved');
}
function devToIsland(name) {
  const e = ISL.find(q => q.o.name === name);
  if (!e) return hint('no island ' + name);
  const a = Math.random() * TAU;
  devTo(e.o.x + Math.cos(a) * (e.o.r + 70), e.o.z + Math.sin(a) * (e.o.r + 70));
  B.h = Math.atan2(-(e.o.x - B.x), -(e.o.z - B.z));
}
function devSea(id) {
  const W = window.WIDE;
  if (id === 'mael') {
    const m = MZ();
    devTo(m.x + m.r * 4, m.z);
    return;
  }
  const nm = MAIN[id];
  if (nm) return devToIsland(nm);
  const R = W.regions.find(q => q.id === id);
  const [x, z] = toG(R.centre[0], R.centre[1]);
  devTo(x, z);
}
function devTime(t) {
  WX.tod = t;
}
function devShowClear() {
  const s = DEV.shown;
  if (!s) return;
  if (s.remove) s.remove();
  DEV.shown = null;
}
function devShow(fn) {
  devShowClear();
  DEV.shown = fn() || null;
  DEV.shownT = 40;
}
const DEV_GALLERY = [
  [
    'Your boat and sailor',
    () => {
      cam.yo = 2.4;
      return {
        remove() {
          cam.yo = 0;
        }
      };
    }
  ],
  [
    'Race rival boat',
    () => {
      const [x, z] = devAhead(16, 0.3),
        r = mkRival(0x24415a, 0xf2d06b);
      r.g.position.set(x, 0, z);
      r.g.rotation.y = B.h + 1;
      sailSet(r.g.userData.main.geometry, 5, [0, 1.0, 0.12], [0, 6.0, 0.1], [0, 1.0, 2.5], 0.5, 0.02, 0);
      sailSet(
        r.g.userData.jib.geometry,
        4,
        [0, 1.32, -3.35],
        [0, 5.3, -0.05],
        [0, 1.15, -0.12],
        0.4,
        0.02,
        0
      );
      return {
        remove() {
          scene.remove(r.g);
        }
      };
    }
  ],
  [
    'Trading cog',
    () => {
      COG.on = false;
      cogStart();
      if (COG.on) {
        const [x, z] = devAhead(30, 0.4);
        COG.x = x;
        COG.z = z;
      }
      return { remove() {} };
    }
  ],
  [
    'Kraken arm',
    () => {
      const [x, z] = devAhead(18, 0.3),
        a = krakenArm(x, z, B.h);
      a.g.position.y = seaY(x, z) - 1.2;
      a.segs.forEach((s, i) => (s.rotation.x = 0.05 + 0.55 * Math.pow(i / 13, 1.6)));
      return {
        remove() {
          ENC.g.remove(a.g);
        }
      };
    }
  ],
  [
    'Kraken head and eye',
    () => {
      const [x, z] = devAhead(34, 0.3),
        h = krakenHead();
      h.position.set(x, seaY(x, z) - 1, z);
      h.rotation.y = Math.atan2(B.x - x, B.z - z);
      ENC.g.add(h);
      return {
        remove() {
          ENC.g.remove(h);
        }
      };
    }
  ],
  [
    'Great wave',
    () => {
      dreadWaveStart();
      return { remove() {} };
    }
  ],
  [
    'Lightning shape: ghost ship',
    () => {
      const g = dreadShape('ship'),
        [x, z] = devAhead(150, 0.2);
      g.position.set(x, seaY(x, z) - 0.5, z);
      g.rotation.y = B.h + Math.PI / 2;
      g.visible = true;
      return {
        remove() {
          g.visible = false;
        }
      };
    }
  ],
  [
    'Lightning shape: arms',
    () => {
      const g = dreadShape('arms'),
        [x, z] = devAhead(90, 0.2);
      g.position.set(x, seaY(x, z) - 0.5, z);
      g.rotation.y = B.h + Math.PI / 2;
      g.visible = true;
      return {
        remove() {
          g.visible = false;
        }
      };
    }
  ],
  [
    'Lightning shape: fin',
    () => {
      const g = dreadShape('fin'),
        [x, z] = devAhead(80, 0.2);
      g.position.set(x, seaY(x, z) - 0.5, z);
      g.rotation.y = B.h + Math.PI / 2;
      g.visible = true;
      return {
        remove() {
          g.visible = false;
        }
      };
    }
  ],
  [
    'Witch wisps',
    () => {
      devTime(0.95);
      WISP.on = false;
      wispStart();
      return { remove() {} };
    }
  ],
  [
    'Lone fisher',
    () => {
      SIGHT.cur = null;
      const [x, z] = devAhead(30, 0.3);
      if (!FISHER.g) FISHER.g = fisherMake();
      FISHER.g.visible = true;
      SIGHT.cur = { kind: 'fisher', x, z, t: 0, life: 260 };
      return { remove() {} };
    }
  ],
  [
    'Shoal with gulls',
    () => {
      SIGHT.cur = null;
      const [x, z] = devAhead(30, 0.3);
      if (!SHOAL.g) SHOAL.g = shoalMake();
      SHOAL.g.visible = true;
      SIGHT.cur = { kind: 'shoal', x, z, t: 0, life: 200 };
      return { remove() {} };
    }
  ],
  [
    'Pirate ship (encounter)',
    () => {
      encStart('pirates');
      return { remove() {} };
    }
  ],
  [
    'Drowned spires (teleport)',
    () => {
      devSea('drown');
      return { remove() {} };
    }
  ],
  [
    'Ice floes and bergs (teleport)',
    () => {
      devSea('frost');
      return { remove() {} };
    }
  ],
  [
    'Ember vents (teleport)',
    () => {
      devSea('ember');
      devTime(0.95);
      return { remove() {} };
    }
  ],
  [
    'Zoutmond harbour (teleport)',
    () => {
      devToIsland('Zoutmond');
      return { remove() {} };
    }
  ]
];
// ratings: 1-5 stars and a note per thing, kept on this phone; "Copy ratings" gives the text to send to Claude
const devRatings = (() => {
  try {
    return JSON.parse(localStorage.getItem('opensea.ratings') || '{}');
  } catch (e) {
    return {};
  }
})();
function devRate(name, stars, note) {
  devRatings[name] = Object.assign(
    devRatings[name] || {},
    stars !== undefined ? { stars } : {},
    note !== undefined ? { note } : {}
  );
  try {
    localStorage.setItem('opensea.ratings', JSON.stringify(devRatings));
  } catch (e) {}
}
DEV.sections = [
  [
    'Encounters',
    [
      ['Pirates', () => encStart('pirates')],
      ['Cargo adrift', () => encStart('cargo')],
      ['Whirlpool', () => encStart('whirl')],
      ['Kraken', () => encStart('kraken')],
      ['Bottle / treasure map', () => encStart('bottle')],
      [
        'End encounter',
        () => {
          if (ENC.cur) ENC.cur.t = 1e9;
        }
      ]
    ]
  ],
  [
    'Storms and fear',
    [
      [
        'Storm here',
        () => {
          spawnCell('low', B.x, B.z, 1);
        }
      ],
      [
        'Squall here',
        () => {
          spawnCell('squall', B.x, B.z, 1);
        }
      ],
      ['Lightning', () => flashNow()],
      ['Great wave', () => dreadWaveStart()],
      [
        'THE TERROR: full storm, all of it',
        () => {
          spawnCell('low', B.x, B.z, 1);
          TER.force = true;
          TER.next = 4;
          TER.n = 0;
          TER.looked = false;
        }
      ],
      ['Wall of water', () => terSurge({ brk: true })],
      ['He looks behind him', () => terLook()],
      ['The lantern goes out', () => terLampOut(12)],
      ['Spray over the bow', () => dreadSheet(1)],
      [
        'Waterspout near',
        () => {
          if (typeof SPOUT !== 'undefined') {
            const [x, z] = devAhead(80, 0.4);
            SPOUT.x = x;
            SPOUT.z = z;
            SPOUT.m.visible = true;
          }
        }
      ]
    ]
  ],
  [
    'Sea specials',
    [
      [
        'Trading cog',
        () => {
          COG.on = false;
          cogStart();
        }
      ],
      [
        'Wisp trail (night)',
        () => {
          devTime(0.95);
          WISP.on = false;
          wispStart();
        }
      ],
      [
        'Low tide',
        () => {
          DEV.tideOff = 0.1;
        }
      ],
      [
        'High tide',
        () => {
          DEV.tideOff = 0.95;
        }
      ],
      [
        'Normal tide',
        () => {
          DEV.tideOff = null;
        }
      ],
      [
        'Hot vent rush',
        () => {
          SPEC.hot = 6;
        }
      ],
      [
        'Ice closing in',
        () => {
          SPEC.ice = 0.6;
        }
      ],
      ['Foghorn', () => foghorn(0.6, 0.15)]
    ]
  ],
  [
    'Sights',
    [
      [
        'Shoal ahead',
        () => {
          SIGHT.cur = null;
          const [x, z] = devAhead(40, 0.3);
          if (!SHOAL.g) SHOAL.g = shoalMake();
          SHOAL.g.visible = true;
          SIGHT.cur = { kind: 'shoal', x, z, t: 0, life: 200 };
        }
      ],
      [
        'Fisher ahead',
        () => {
          SIGHT.cur = null;
          const [x, z] = devAhead(30, 0.3);
          if (!FISHER.g) FISHER.g = fisherMake();
          FISHER.g.visible = true;
          SIGHT.cur = { kind: 'fisher', x, z, t: 0, life: 260 };
        }
      ],
      [
        'Crate ahead',
        () => {
          const f = FLOT.find(q => q.t === 1);
          if (f) {
            const [x, z] = devAhead(14);
            f.x = x;
            f.z = z;
            f.live = true;
            f.m.visible = true;
          }
        }
      ]
    ]
  ],
  [
    'Fishing and food',
    [
      [
        'Bite now',
        () => {
          if (FSH.state === 'off') fishTap();
          FSH.state = 'wait';
          FSH.t = FSH.bite;
        }
      ],
      [
        'Fill hold with fish',
        () => {
          for (let k = 0; k < 6; k++) holdAdd(fishPick().id, 1);
        }
      ],
      ['Next morning (eat)', () => eatOne()],
      [
        'Hungry',
        () => {
          LOG.food.hungry = 2;
        }
      ]
    ]
  ],
  [
    'Go to',
    [
      ['The rope: three posts', () => rpeVisit()],
      ['Zoutmond', () => devToIsland('Zoutmond')],
      ['Witch Waters', () => devSea('witch')],
      ['Drowned Spires', () => devSea('drown')],
      ['The Murk', () => devSea('murk')],
      ['Ember Sea', () => devSea('ember')],
      ['Sleeping Sea', () => devSea('sleep')],
      ['Frozen Reach', () => devSea('frost')],
      ['Maelstrom', () => devSea('mael')],
      [
        'Your mark',
        () => {
          if (LOG.mark) devTo(LOG.mark.x + 60, LOG.mark.z);
        }
      ]
    ]
  ],
  [
    'Time',
    [
      ['Dawn', () => devTime(0.24)],
      ['Noon', () => devTime(0.5)],
      ['Dusk', () => devTime(0.74)],
      ['Midnight', () => devTime(0.98)],
      [
        'Fast clock on/off',
        () => {
          D.wx.dayLen = D.wx.dayLen > 3 ? 2 : 16;
          hint('a day lasts ' + D.wx.dayLen + ' min');
        }
      ],
      [
        'Weather on/off',
        () => {
          D.wx.on = !D.wx.on;
          if (D.wx.on) weatherSeed();
          hint('weather ' + (D.wx.on ? 'on' : 'off'));
        }
      ]
    ]
  ],
  [
    'Cheats',
    [
      ['+500 coins', () => coins(500)],
      [
        'Open all seas',
        () => {
          LOG.open = SEA_ORDER.length;
          saveLog();
          syncWorld();
          hint('all seas open');
        }
      ],
      [
        'All upgrades',
        () => {
          LOG.up.hold = 2;
          LOG.fishing.gear = 3;
          LOG.up.net = 1;
          holdMaxSet();
          saveLog();
        }
      ],
      [
        'No damage on/off',
        () => {
          DEV.god = !DEV.god;
          hint('no damage ' + (DEV.god ? 'on' : 'off'));
        }
      ],
      [
        'Show FPS on/off',
        () => {
          DEV.fps = !DEV.fps;
          $('devFps').style.display = DEV.fps ? 'block' : 'none';
        }
      ]
    ]
  ],
  [
    'Save',
    [
      [
        'Copy my save',
        () => {
          saveLog();
          const t = localStorage.getItem(SAVE.key) || '{}';
          (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
            () => hint('save copied: paste it somewhere safe'),
            () => {
              prompt('Your save (copy it):', t);
            }
          );
        }
      ],
      [
        'Restore a save',
        () => {
          const t = prompt('Paste a save here:');
          if (!t) return;
          try {
            JSON.parse(t);
            localStorage.setItem(SAVE.key + '.bak', localStorage.getItem(SAVE.key) || '{}');
            localStorage.setItem(SAVE.key, t);
            location.reload();
          } catch (e) {
            hint('that is not a save');
          }
        }
      ],
      [
        'Undo last restore',
        () => {
          const b = localStorage.getItem(SAVE.key + '.bak');
          if (b && confirm('Go back to the save from before?')) {
            localStorage.setItem(SAVE.key, b);
            location.reload();
          }
        }
      ],
      [
        'Start a new game',
        () => {
          if (confirm('Start over? Your save is backed up first (Undo last restore brings it back).')) {
            localStorage.setItem(SAVE.key + '.bak', localStorage.getItem(SAVE.key) || '{}');
            localStorage.removeItem(SAVE.key);
            location.reload();
          }
        }
      ]
    ]
  ]
];
DEV.sections.splice(1, 0, [
  'New models (Blender)',
  [
    ['Small things: old and new side by side (again: gone)', () => { devStop(); bakedShow(2); }],
    ['Creatures: old and new side by side (again: gone)', () => { devStop(); bakedShow(5); }],
    ['People: old and new side by side (again: gone)', () => { devStop(); bakedShow(6); }],
    ['Boats and ships: old and new side by side (again: gone)', () => { devStop(); bakedShow(3); }],
    ['Wrecks, rocks, arm: old and new side by side (again: gone)', () => { devStop(); bakedShow(1); }],
    ['Old models / new models', () => { BAKE.off = !BAKE.off; hint(BAKE.off ? 'old models, for what appears from now on' : 'new models, for what appears from now on'); }]
  ]
]);
// ---------- the drawer ----------
{
  const st = document.createElement('style');
  st.textContent = `#bDev{position:fixed;left:8px;bottom:34px;z-index:40;font:11px Georgia,serif;letter-spacing:.12em;color:#fff;background:rgba(20,30,40,.55);border:1px solid rgba(255,255,255,.35);border-radius:12px;padding:4px 9px}
#dev{position:fixed;left:0;top:0;bottom:0;width:min(86vw,360px);z-index:41;background:rgba(14,22,30,.9);color:#e8eef2;font:14px Georgia,serif;overflow:auto;transform:translateX(-105%);transition:transform .25s;padding:10px 12px 40px;box-sizing:border-box;-webkit-overflow-scrolling:touch}
#dev.open{transform:none} #dev h4{margin:14px 0 6px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#e7b667} #dev .bb{display:flex;flex-wrap:wrap;gap:6px}
#dev button{font:13px Georgia,serif;color:#e8eef2;background:#2a3a4a;border:1px solid #46607a;border-radius:8px;padding:7px 9px} #dev .x{position:sticky;top:0;float:right;font-size:18px;padding:2px 10px}
#dev .gal{border:1px solid #33475a;border-radius:8px;padding:6px 8px;margin:6px 0} #dev .gal .st button{padding:4px 7px;font-size:15px;background:none;border:0;color:#7a8a99} #dev .gal .st button.on{color:#f2c94c} #dev .gal input{width:100%;box-sizing:border-box;margin-top:4px;background:#1b2733;color:#e8eef2;border:1px solid #33475a;border-radius:6px;padding:5px;font:12px Georgia,serif}
#devFps{position:fixed;left:8px;top:96px;z-index:40;font:12px ui-monospace,monospace;color:#fff;text-shadow:0 1px 2px #000;display:none}`;
  document.head.append(st);
  const b = document.createElement('button');
  b.id = 'bDev';
  b.textContent = 'DEV';
  document.body.append(b);
  const p = document.createElement('div');
  p.id = 'dev';
  document.body.append(p);
  const f = document.createElement('div');
  f.id = 'devFps';
  document.body.append(f);
  const build = () => {
    p.textContent = '';
    const x = document.createElement('button');
    x.className = 'x';
    x.textContent = '×';
    x.onclick = () => {
      DEV.open = false;
      p.classList.remove('open');
    };
    p.append(x);
    // (a section may carry a note under its title, and a button a note under itself: ['Label', fn, 'what it is and what to judge'])
    const note = (t, to) => {
      const d = document.createElement('div');
      d.textContent = t;
      d.style.cssText = 'font-size:11.5px;line-height:1.4;opacity:.82;margin:3px 2px 10px;white-space:pre-line;flex-basis:100%';
      to.append(d);
    };
    for (const [title, list, about] of DEV.sections) {
      const h = document.createElement('h4');
      h.textContent = title;
      p.append(h);
      if (about) note(about, p);
      const bb = document.createElement('div');
      bb.className = 'bb';
      for (const [lab, fn, txt] of list) {
        const q = document.createElement('button');
        q.textContent = lab;
        if (txt) q.style.cssText = 'flex-basis:100%;text-align:left;font-weight:600';
        q.onclick = () => {
          try {
            fn();
          } catch (e) {
            hint('dev: ' + e.message);
            console.error(e);
          }
        };
        bb.append(q);
        if (txt) note(txt, bb);
      }
      p.append(bb);
    }
    const h = document.createElement('h4');
    h.textContent = 'Gallery · show it, then rate it';
    p.append(h);
    for (const [name, fn] of DEV_GALLERY) {
      const d = document.createElement('div');
      d.className = 'gal';
      const top = document.createElement('div');
      top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px';
      const nm = document.createElement('span');
      nm.textContent = name;
      const sh = document.createElement('button');
      sh.textContent = 'Show';
      sh.onclick = () => {
        try {
          devShow(fn);
        } catch (e) {
          hint('dev: ' + e.message);
        }
      };
      top.append(nm, sh);
      const stars = document.createElement('div');
      stars.className = 'st';
      const R = devRatings[name] || {};
      for (let k = 1; k <= 5; k++) {
        const s = document.createElement('button');
        s.textContent = '★';
        if ((R.stars || 0) >= k) s.classList.add('on');
        s.onclick = () => {
          devRate(name, k);
          [...stars.children].forEach((c, i) => c.classList.toggle('on', i < k));
        };
        stars.append(s);
      }
      const note = document.createElement('input');
      note.placeholder = 'a note: what works, what doesn’t';
      note.value = R.note || '';
      note.onchange = () => devRate(name, undefined, note.value);
      d.append(top, stars, note);
      p.append(d);
    }
    const cp = document.createElement('button');
    cp.textContent = 'Copy ratings';
    cp.style.marginTop = '8px';
    cp.onclick = () => {
      const t =
        Object.entries(devRatings)
          .map(([k, v]) => k + ': ' + (v.stars ? '★'.repeat(v.stars) : '-') + (v.note ? ' · ' + v.note : ''))
          .join('\n') || '(no ratings yet)';
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        () => hint('ratings copied: paste them to Claude'),
        () => prompt('Your ratings:', t)
      );
    };
    p.append(cp);
  };
  b.onclick = () => {
    DEV.open = !DEV.open;
    if (DEV.open) build();
    p.classList.toggle('open', DEV.open);
  };
}
// ---------- every frame ----------
function devTick(dt, raw) {
  if (DEV.tideOff !== null) TIDE.v = DEV.tideOff;
  if (DEV.shown) {
    DEV.shownT -= dt;
    if (DEV.shownT < 0) devShowClear();
  }
  if (DEV.fps) {
    DEV.fpsA += raw;
    DEV.fpsN++;
    if (DEV.fpsA > 0.5) {
      $('devFps').textContent =
        Math.round(DEV.fpsN / DEV.fpsA) +
        ' fps · ' +
        renderer.info.render.calls +
        ' draws · ' +
        Math.round(renderer.info.render.triangles / 1000) +
        'k tris';
      DEV.fpsA = 0;
      DEV.fpsN = 0;
    }
  }
}
// no damage: the boat shrugs off hits and never capsizes
{
  const _hit0 = hitBoat;
  hitBoat = function (n, why, grab) {
    if (DEV.god) {
      SHAKE = Math.max(SHAKE, 0.4);
      return;
    }
    return _hit0.apply(this, arguments);
  };
  const _cap0 = capsize;
  capsize = function (why) {
    if (DEV.god) {
      hint('(no damage) you would have capsized: ' + why);
      return;
    }
    return _cap0(why);
  };
}
