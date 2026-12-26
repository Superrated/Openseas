// =====================================================================
//  MENUS AND SETTINGS: the title screen, the pause menu (Esc, or ≡ top right), settings, controls, credits.
//  Also: keyboard shortcuts and gamepad support, release mode, and achievements (Steam, when the desktop build has it).
//   release mode (?release in the address, or the desktop build): the editor, the DEV menu and the purse shortcut are hidden.
//   settings are kept on this device under 'opensea.settings'.
// =====================================================================
const RELEASE = !!window.OPEN_SEA_RELEASE || /[?&]release\b/.test(location.search);
const SET = Object.assign(
  {
    master: 0.9,
    music: 0.55,
    quality: MOBILE ? 'medium' : 'high',
    shake: true,
    buzz: true,
    heart: true,
    flash: true,
    text: 1,
    hints: true,
    sea: 1, // (the sea, the wind and everything out there)
    voice: 1, // (the small sounds people make when they talk)
    lefty: false, // (steer with the right thumb, buttons on the left)
    still: false, // (less movement: no shaking, no rolling, soft lightning)
    praise: false, // (the little sailing words: Gust! In the groove... off by default, a quieter screen)
    hunger: false // (food and hunger: off by default; fish are for selling)
  },
  (() => {
    try {
      return JSON.parse(localStorage.getItem('opensea.settings') || '{}');
    } catch (e) {
      return {};
    }
  })()
);
function setSave() {
  try {
    localStorage.setItem('opensea.settings', JSON.stringify(SET));
  } catch (e) {}
  setApply();
}
// one master volume for everything: every sound goes through it
{
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC && !AC.__master) {
    const W = function (...a) {
      const c = new AC(...a),
        real = c.destination,
        g = c.createGain();
      g.gain.value = SET.master;
      g.connect(real);
      const inp = window.__mkMaster ? window.__mkMaster(c, g) : g;
      Object.defineProperty(c, 'destination', { value: inp });
      c.__master = g;
      return c;
    };
    W.__master = true;
    W.prototype = AC.prototype;
    window.AudioContext = W;
    window.webkitAudioContext = W;
  }
}
// big screens (a desktop monitor, a TV) get a bigger interface: everything was laid out for a phone
function uiScale() {
  const k =
    typeof MOBILE !== 'undefined' && MOBILE
      ? 1
      : Math.max(1, Math.min(1.7, Math.min(innerHeight / 760, innerWidth / 1100)));
  const z = k * (SET.text > 1.05 ? 1.12 : SET.text < 0.95 ? 0.92 : 1);
  document.documentElement.style.setProperty('--uiz', z.toFixed(3));
  document.body.classList.toggle('bigUI', Math.abs(z - 1) > 0.01);
}
addEventListener('resize', () => {
  try {
    uiScale();
  } catch (e) {}
});
function setApply() {
  if (AU.C && AU.C.__master) AU.C.__master.gain.value = SET.master;
  D.look.music = SET.music;
  if (typeof SIL !== 'undefined') (SIL.was = -1), silTick(); // (the sea's own slider: audio/silence.js)
  TUNE.heartVol = SET.heart ? 1 : 0;
  TUNE.negFlash = SET.flash && !SET.still ? 0.55 : 0;
  document.body.classList.toggle('lefty', !!SET.lefty);
  if (typeof DYN !== 'undefined') {
    DYN.max = Math.min(devicePixelRatio || 1, { low: 1, medium: 1.5, high: 2 }[SET.quality] || 1.5);
    if (DYN.pr > DYN.max) {
      DYN.pr = DYN.max;
      renderer.setPixelRatio(DYN.pr);
      resize();
    }
  }
  if (typeof SU !== 'undefined' && SU.uFine) SU.uFine.value = POLYU.uFine.value = SET.quality === 'low' ? 0 : 1;
  $('line').style.fontSize = 18 * SET.text + 'px';
  uiScale();
  $('hint').style.display = SET.hints ? '' : 'none';
  for (const id of ['bEdit', 'bDev']) {
    const el = $(id);
    if (el) el.style.display = RELEASE ? 'none' : '';
  }
}
// ---------- the screens ----------
const MENU = { title: true, paused: false, t: 0 };
{
  const st = document.createElement('style');
  st.textContent = `
#menu{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;flex-direction:column;font-family:'IM Fell English',Georgia,serif;color:#f6efe0;text-align:center;background:radial-gradient(ellipse at 50% 55%,rgba(10,20,32,.15),rgba(6,12,22,.72))}
#menu.on{display:flex} #menu.pause{background:rgba(6,12,22,.6)} #menu h1{font:400 clamp(44px,12vw,92px)/1 'IM Fell English SC',Georgia,serif;letter-spacing:.14em;margin:0;text-shadow:0 2px 18px rgba(0,0,0,.55)}
#menu .tag{font-style:italic;opacity:.85;margin:10px 0 34px;font-size:17px;text-shadow:0 1px 6px rgba(0,0,0,.6)} #menu .bs{display:flex;flex-direction:column;gap:10px;min-width:230px}
#menu button{font:17px 'IM Fell English',Georgia,serif;letter-spacing:.05em;color:#3a2a18;background:#efe0bd;border:1.5px solid #6a4a2a;border-radius:22px;padding:10px 20px;box-shadow:0 3px 12px rgba(0,0,0,.35)}
#menu button.sec{background:rgba(239,224,189,.18);color:#f6efe0;border-color:rgba(246,239,224,.6);box-shadow:none} #menu .foot{position:absolute;bottom:14px;font-size:11px;letter-spacing:.2em;opacity:.55}
#menu .card{background:#efe0bd;color:#3a2a18;border-radius:10px;padding:16px 18px;width:min(88vw,420px);max-height:80vh;overflow:auto;text-align:left;box-shadow:0 8px 30px rgba(0,0,0,.45)}
#menu .card h3{font:400 22px 'IM Fell English SC',Georgia,serif;margin:0 0 8px} #menu .card .r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid rgba(90,60,30,.2)} #menu .card input[type=range]{width:46%}
#menu .card button{padding:6px 14px;font-size:14px;box-shadow:none} #menu .card .seg button{border-radius:0;margin-left:-1px;padding:5px 10px} #menu .card .seg button.on{background:#3a2a18;color:#efe0bd} #menu .card p{margin:6px 0;line-height:1.45}
body.titleOn .rb,body.titleOn #coin,body.titleOn #rankB,body.titleOn #qhud,body.titleOn #wind,body.titleOn #spd,body.titleOn #tideL,body.titleOn #trim,body.titleOn #ver,body.titleOn #place,body.titleOn #hint,body.titleOn #line,body.titleOn #enc,body.titleOn #markPin{display:none!important}
#bMenu{top:12px;height:38px;min-width:38px;border-radius:19px;font-size:18px;padding:0;opacity:.85}`;
  document.head.append(st);
  const m = document.createElement('div');
  m.id = 'menu';
  document.body.append(m);
  const b = document.createElement('button');
  b.className = 'rb';
  b.id = 'bMenu';
  b.innerHTML = ik('menu');
  document.body.append(b);
  b.onclick = () => menuPause(true);
}
const hasSave = () => {
  try {
    const s = localStorage.getItem(SAVE.key);
    return !!s && (JSON.parse(s).dist || 0) > 50;
  } catch (e) {
    return false;
  }
};
function menuShow(html) {
  const m = $('menu');
  m.innerHTML = html;
  m.classList.add('on');
  m.querySelectorAll('[data-a]').forEach(el => (el.onclick = () => menuAct(el.dataset.a)));
}
function menuTitle() {
  MENU.title = true;
  MENU.sea = undefined;
  document.body.classList.add('titleOn');
  menuShow(
    '<h1>Open Seas</h1><div class="tag">a voyage across the Wide Water</div><div class="bs">' +
      (hasSave()
        ? '<button data-a="play">Continue · voyage ' + SAVE.slot + '</button><button class="sec" data-a="new">Voyages (3 saves)</button>'
        : '<button data-a="play">Set sail · voyage ' + SAVE.slot + '</button>' +
          (slotInfo().some((s, i) => s && i + 1 !== SAVE.slot) ? '<button class="sec" data-a="new">Voyages (3 saves)</button>' : '')) +
      '<button class="sec" data-a="settings">Settings</button><button class="sec" data-a="controls">How to play</button><button class="sec" data-a="credits">Credits</button>' +
      (window.steam || window.OPEN_SEA_DESKTOP ? '<button class="sec" data-a="quit">Quit</button>' : '') +
      '</div><div class="foot">' +
      $('ver').textContent +
      '</div>'
  );
}
// ---------- the three voyages ----------
function slotInfo() {
  return [1, 2, 3].map(n => {
    try {
      const s = localStorage.getItem(saveKeyOf(n)) || (n === 1 ? localStorage.getItem(SAVE.legacy) : null);
      if (!s) return null;
      const L = JSON.parse(s);
      if (!((L.dist || 0) > 50)) return null;
      return L;
    } catch (e) {
      return null;
    }
  });
}
function slotLine(L) {
  const sea = SEA_NAME[SEA_ORDER[Math.max(0, Math.min(SEA_ORDER.length, L.open || 1) - 1)]] || 'The Kingdoms',
    ago = L._t ? Date.now() - L._t : 0,
    when = !ago ? '' : ago < 3600e3 ? Math.max(1, Math.round(ago / 60e3)) + ' min ago' : ago < 86400e3 * 2 ? Math.round(ago / 3600e3) + ' h ago' : Math.round(ago / 86400e3) + ' days ago';
  return (
    'Day ' + ((L.food && L.food.day) || 1) + ' · ' + sea + ' · ' + (L.coins | 0) + ' coins' +
    (L.story && L.story.end ? ' · <i>the story is told</i>' : '') +
    (when ? '<br><span style="opacity:.65">last sailed ' + when + '</span>' : '')
  );
}
function menuSlots() {
  const S = slotInfo();
  let h = '<div class="card"><h3>Voyages</h3>';
  S.forEach((L, i) => {
    const n = i + 1,
      cur = n === SAVE.slot;
    h +=
      '<div class="slotRow' + (cur ? ' cur' : '') + '"><b>Voyage ' + n + (cur ? ' · this one' : '') + '</b><div class="sl">' +
      (L ? slotLine(L) : '<i>empty: a new voyage</i>') +
      '</div><div class="sb"><button data-a="slot:' + n + '">' + (L ? (cur ? 'Continue' : 'Sail this one') : 'Start') + '</button>' +
      (L ? ' <button class="del" data-a="del:' + n + '">Start over</button>' : '') +
      '</div></div>';
  });
  h += '<p style="text-align:center;margin-top:12px"><button data-a="back">Back</button></p></div>';
  menuShow(h);
}
{
  const st = document.createElement('style');
  st.textContent =
    '#menu .slotRow{border:1px solid #c9b58e;border-radius:8px;padding:9px 11px;margin:8px 0;background:rgba(255,250,236,.6)}#menu .slotRow.cur{border-color:#6a4a2a;background:#fff7e2}' +
    '#menu .slotRow .sl{font-size:14px;margin:3px 0 7px;line-height:1.35}#menu .slotRow .sb button{font-size:14px;padding:6px 14px}' +
    '#menu .slotRow .sb button.del{background:transparent;box-shadow:none;border-color:#a0765a;color:#7a4a2a}';
  document.head.append(st);
}
function menuPause(on) {
  if (MENU.title) return;
  MENU.paused = on;
  if (on) $('pnl').style.display = 'none';
  if (!on) {
    $('menu').classList.remove('on', 'pause');
    // tied up when you paused: the harbour card comes back
    if (typeof HBR !== 'undefined' && HBR.e) hbReshow();
    return;
  }
  $('menu').classList.add('pause');
  menuShow(
    '<h1 style="font-size:46px">Paused</h1><div class="tag">' +
      (SEA_NAME[seaAt(B.x, B.z)] || '') + // (the sea you are in, not the furthest one you have opened)
      ' · day ' +
      ((LOG.food && LOG.food.day) || 1) +
      '</div><div class="bs"><button data-a="resume">Back to the sea</button><button class="sec" data-a="qsave">Save now</button><button class="sec" data-a="log">Logbook</button><button class="sec" data-a="chart">Chart</button><button class="sec" data-a="settings">Settings</button><button class="sec" data-a="controls">How to play</button><button class="sec" data-a="totitle">Title screen</button></div>'
  );
}
function menuBack() {
  if (MENU.title) menuTitle();
  else menuPause(true);
}
function menuSettings() {
  const seg = (k, opts) =>
    '<span class="seg">' +
    opts
      .map(
        ([v, n]) =>
          '<button data-s="' +
          k +
          '" data-v="' +
          v +
          '"' +
          (String(SET[k]) === String(v) ? ' class="on"' : '') +
          '>' +
          n +
          '</button>'
      )
      .join('') +
    '</span>';
  menuShow(
    '<div class="card"><h3>Settings</h3>' +
      '<div class="r"><span>Volume</span><input type="range" min="0" max="1" step="0.05" value="' +
      SET.master +
      '" data-r="master"></div>' +
      '<div class="r"><span>Music</span><input type="range" min="0" max="1" step="0.05" value="' +
      SET.music +
      '" data-r="music"></div>' +
      '<div class="r"><span>Sea and wind</span><input type="range" min="0" max="1.5" step="0.05" value="' +
      (SET.sea === undefined ? 1 : SET.sea) +
      '" data-r="sea"></div>' +
      '<div class="r"><span>Voices</span><input type="range" min="0" max="1.5" step="0.05" value="' +
      (SET.voice === undefined ? 1 : SET.voice) +
      '" data-r="voice"></div>' +
      '<div class="r"><span>Picture quality</span>' +
      seg('quality', [
        ['low', 'Low'],
        ['medium', 'Medium'],
        ['high', 'High']
      ]) +
      '</div>' +
      '<div class="r"><span>Text size</span>' +
      seg('text', [
        [0.85, 'Small'],
        [1, 'Normal'],
        [1.25, 'Large']
      ]) +
      '</div>' +
      '<div class="r"><span>Movement</span>' +
      seg('still', [
        [false, 'Full'],
        [true, 'Less']
      ]) +
      '</div>' +
      '<div class="r"><span>Steer with</span>' +
      seg('lefty', [
        [false, 'Left thumb'],
        [true, 'Right thumb']
      ]) +
      '</div>' +
      '<div class="r"><span>Phone buzz</span>' +
      seg('buzz', [
        [true, 'On'],
        [false, 'Off']
      ]) +
      '</div>' +
      '<div class="r"><span>Heartbeat in danger</span>' +
      seg('heart', [
        [true, 'On'],
        [false, 'Off']
      ]) +
      '</div>' +
      '<div class="r"><span>Hints</span>' +
      seg('hints', [
        [true, 'On'],
        [false, 'Off']
      ]) +
      '</div>' +
      '<div class="r"><span>Sailing praise</span>' +
      seg('praise', [
        [true, 'All'],
        [false, 'Quiet']
      ]) +
      '</div>' +
      '<p style="text-align:center;margin-top:12px">' + (RELEASE ? '' : '<button data-a="listen">Listening round</button> ') + '<button data-a="back">Done</button></p></div>'
  );
  const m = $('menu');
  m.querySelectorAll('[data-r]').forEach(
    el =>
      (el.oninput = () => {
        SET[el.dataset.r] = +el.value;
        setSave();
      })
  );
  m.querySelectorAll('[data-s]').forEach(
    el =>
      (el.onclick = () => {
        const v = el.dataset.v;
        SET[el.dataset.s] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v;
        setSave();
        menuSettings();
      })
  );
}
// how to play: six pictures and a few words each
const HOW = [
  ['<path d="M8 24h24l-4 7H12z"/><path d="M20 6v16M20 8l9 13H20"/><path d="M4 14l-3 3 3 3M36 14l3 3-3 3" class="a"/>', 'Steer', 'Drag on the left side. On the right side you look around; pinch to come closer.'],
  ['<rect x="16" y="4" width="8" height="30" rx="4"/><path d="M16 15h8v7h-8z" class="g"/><path d="M12 19h16"/>', 'Set the sail', 'Stick up lets it out, down pulls it in. Keep the marker on the gold line and she sings.'],
  ['<path d="M20 35l-9-8 18-8-18-8 9-8" class="a"/><path d="M20 3l-3 5M20 3l4 4"/>', 'Against the wind', 'You can’t sail straight into it. Zigzag. The green marks on the compass are the fast ways.'],
  ['<path d="M2 28q5-6 9 0t9 0 9 0 9 0"/><path d="M4 10h22a5 5 0 1 0-5-5M4 16h28a5 5 0 1 1-5 5" class="a"/>', 'Too much wind', 'Dark water is a gust. She leans? Tap Less sail.'],
  ['<path d="M20 34c-8 0-13-5-14-11M20 34c8 0 13-5 14-11M20 34V12M13 17h14"/><circle cx="20" cy="8" r="4"/>', 'Harbours', 'Come close and tap Dock. A gold star means something is waiting.'],
  ['<path d="M8 5h20a4 4 0 0 1 4 4v26H12a4 4 0 0 1-4-4z"/><path d="M14 13h12M14 19h12M14 25h7" class="a"/>', 'Lost?', 'Tap your coins: the logbook knows where you are bound. Tap the sea on the chart to set a mark.']
];
function menuControls() {
  menuShow(
    '<div class="card how"><h3>How to play</h3>' +
      HOW.map(q => '<div class="hw"><svg viewBox="0 0 40 38" aria-hidden="true">' + q[0] + '</svg><p><b>' + q[1] + '</b><br>' + q[2] + '</p></div>').join('') +
      (MOBILE
        ? ''
        : '<p><b>Keys.</b> A D steer · W S sail · Space anchor · R less sail · O oars · F fish · G spyglass, Enter picture · E gold leap · T whistle · M chart · L logbook · Esc menu</p>' +
          '<p><b>Gamepad.</b> A dock · B anchor · X fish · Y spyglass, RT picture · LB chart · RB logbook · Start menu</p>') +
      '<p style="text-align:center"><button data-a="back">Back</button></p></div>'
  );
}
function menuCredits() {
  menuShow(
    '<div class="card"><h3>Credits</h3><p>Open Seas · a game by Wim.</p><p>Made with three.js. Type: IM Fell, by Igino Marini.</p><p>Sound: all made live in code, with ideas from Orbitron 9000.</p><p>Thank you for sailing.</p><p style="text-align:center"><button data-a="back">Back</button></p></div>'
  );
}
function menuAct(a) {
  if (a === 'play') {
    MENU.title = false;
    MENU.hold = null;
    document.body.classList.remove('titleOn');
    $('menu').classList.remove('on');
    window.__aer = null;
    audioStart();
    setApply();
    if (!LOG.toldStart) {
      LOG.toldStart = 1;
      setTimeout(
        () =>
          say(
            '',
            lineFrom('story.prologue') && lineFrom('story.prologue') !== '(not written yet)'
              ? lineFrom('story.prologue')
              : 'Zoutmond, early. The sea is calm. A good morning to take the boat out.'
          ),
        6000 // first a few seconds of nothing but the sea and a gull
      );
    }
  } else if (a === 'listen') lsnOpen();
  else if (a === 'new') menuSlots();
  else if (a.startsWith('slot:')) {
    const n = +a.slice(5);
    if (n === SAVE.slot) return menuAct('play');
    saveLog();
    try {
      localStorage.setItem('opensea.slot', String(n));
      sessionStorage.setItem('opensea.go', '1');
    } catch (e) {}
    location.reload();
  } else if (a.startsWith('del:')) {
    const n = +a.slice(4);
    menuShow(
      '<div class="card"><h3>Sink voyage ' +
        n +
        '?</h3><p>This voyage is gone for good (one backup is kept). The other voyages are not touched.</p><p style="text-align:center"><button data-a="delyes:' +
        n +
        '">Yes, start it over</button> <button data-a="new">Keep it</button></p></div>'
    );
  } else if (a.startsWith('delyes:')) {
    const n = +a.slice(7);
    try {
      localStorage.setItem(saveKeyOf(n) + '.bak', localStorage.getItem(saveKeyOf(n)) || '{}');
      localStorage.removeItem(saveKeyOf(n));
      if (n === 1) localStorage.removeItem(SAVE.legacy);
      localStorage.setItem('opensea.slot', String(n));
    } catch (e) {}
    if (n === SAVE.slot) LOG = {}; // (so nothing saves it back on the way out)
    saveLog = () => {};
    location.reload();
  } else if (a === 'settings') menuSettings();
  else if (a === 'controls') menuControls();
  else if (a === 'credits') menuCredits();
  else if (a === 'back') menuBack();
  else if (a === 'resume') menuPause(false);
  else if (a === 'qsave') {
    quickSave();
    const b = document.querySelector('#menu [data-a="qsave"]');
    if (b) b.textContent = 'Saved ✓';
  }
  else if (a === 'log') {
    menuPause(false);
    openLogbook();
  } else if (a === 'chart') {
    menuPause(false);
    WC.show();
  } else if (a === 'totitle') {
    saveLog();
    MENU.paused = false;
    $('menu').classList.remove('pause');
    menuTitle();
  } else if (a === 'quit') {
    saveLog();
    if (window.steam && window.steam.quit) window.steam.quit();
    else window.close();
  }
}
// ---------- keys ----------
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const k = e.code;
  if (k === 'Escape') {
    if ($('pnl').style.display === 'flex') {
      if (typeof HBR !== 'undefined' && HBR.e)
        castOff(); // on a harbour card, Escape casts off (never a hidden card)
      else $('pnl').style.display = 'none';
    } else if (WC.open) WC.hide();
    else if (MENU.title) {
    } else menuPause(!MENU.paused);
    return;
  }
  if (MENU.title || MENU.paused) return;
  if (k === 'KeyF') fishTap();
  else if (k === 'KeyG') spyToggle();
  else if (k === 'Enter' && SPY.on) spySnap();
  else if (k === 'KeyM') {
    if (WC.open) WC.hide();
    else WC.show();
  } else if (k === 'KeyL') openLogbook();
  else if (k === 'KeyR') $('bReef').click();
});
// ---------- gamepad ----------
const GP = { prev: [], any: false };
// (no pad plugged in, no asking for them every frame: a browser only reports pads after one is touched anyway)
addEventListener('gamepadconnected', () => (GP.any = true));
function gpTick() {
  if (!GP.any) return;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let p = null;
  for (const q of pads)
    if (q && q.connected) {
      p = q;
      break;
    }
  if (!p) return;
  const ax = i => {
      const v = p.axes[i] || 0;
      return Math.abs(v) < 0.16 ? 0 : v;
    },
    bt = i => !!(p.buttons[i] && p.buttons[i].pressed),
    press = i => bt(i) && !GP.prev[i];
  if (joy.id === null) {
    joy.x = ax(0);
    joy.y = ax(1);
  }
  if (ax(2) || ax(3)) {
    cam.yo -= ax(2) * 0.05;
    cam.po = clamp(cam.po + ax(3) * 0.03, -0.35, 0.9);
    cam.idle = 0;
  }
  if (press(9)) menuPause(!MENU.paused);
  else if (MENU.title) {
    if (press(0)) menuAct('play');
  } else if (!MENU.paused) {
    if (press(0)) {
      const s = $('bShore');
      if (s.style.display !== 'none') s.click();
    }
    if (press(1)) toggleAnchor();
    if (press(2)) fishTap();
    if (press(3)) spyToggle();
    if (press(7) && SPY.on) spySnap();
    if (press(4)) {
      if (WC.open) WC.hide();
      else WC.show();
    }
    if (press(5)) openLogbook();
    if (press(6) && $('bFire').style.display !== 'none') gunFire();
  }
  GP.prev = p.buttons.map(b => b.pressed);
}
// ---------- achievements (the desktop build passes them to Steam; elsewhere they are only kept in the save) ----------
saveDefaults({ ach: {} });
function achUnlock(id) {
  if (LOG.ach[id]) return;
  LOG.ach[id] = 1;
  saveLogSoon();
  try {
    if (window.steam && window.steam.achievement) window.steam.achievement(id);
  } catch (e) {}
}
let _achT = 0;
function achTick(dt) {
  _achT -= dt;
  if (_achT > 0) return;
  _achT = 2;
  for (const g in LOG.goals.done) achUnlock('GOAL_' + g.toUpperCase());
  for (const s in LOG.sets) achUnlock('SET_' + s.toUpperCase());
  if ((LOG.rank || 0) >= 3) achUnlock('RANK_CAPTAIN');
  if ((LOG.rank || 0) >= 6) achUnlock('RANK_LEGEND');
  if ((LOG.stats.sunk || 0) > 0) achUnlock('SINK_PIRATES');
  if (roomN() >= ROOM.length) achUnlock('HOME_FULL');
}
// ---------- every frame ----------
if (typeof toggleEd === 'function') {
  const _te = toggleEd;
  toggleEd = function () {
    if (RELEASE && !edOpen) return;
    return _te();
  };
}
function menuTick(dt) {
  if (!SET.shake || SET.still) {
    SHAKE = 0;
    DREAD.shake = 0;
    DREAD.tiltK = 0;
  }
  document.body.classList.toggle('pausedOn', MENU.paused);
  if (!MENU.applied && typeof DYN !== 'undefined') {
    MENU.applied = 1;
    setApply();
  }
  gpTick();
  achTick(dt);
  if (RELEASE) {
    const c = $('coin');
    if (c && c.onclick) {
      c.onclick = null;
      c.style.cursor = 'default';
    }
  }
  if (MENU.title) {
    // (behind the title the boat lies still: no drifting into the quay, no knocks, no buzzing)
    B.speed = 0;
    B.hv = 0;
    // (a big jump is the game placing the boat, say at the quay of a new voyage: keep that, stop only the drift)
    if (!MENU.hold || Math.hypot(B.x - MENU.hold.x, B.z - MENU.hold.z) > 25) MENU.hold = { x: B.x, z: B.z, h: B.h };
    B.x = MENU.hold.x;
    B.z = MENU.hold.z;
    B.h = MENU.hold.h;
    MENU.t += dt * 0.12;
    // swing slowly on the open-sea side of the boat, so the camera never ends up inside a house or lighthouse
    if (MENU.sea === undefined) {
      let best = null,
        bd = 1e9;
      for (const e of ISL) {
        const d = Math.hypot(e.o.x - B.x, e.o.z - B.z) - e.o.r;
        if (d < bd) {
          bd = d;
          best = e;
        }
      }
      MENU.sea = best ? Math.atan2(B.x - best.o.x, B.z - best.o.z) + 0.5 : B.h + Math.PI;
    }
    const r = 20,
      a = MENU.sea + 0.45 * Math.sin(MENU.t * 0.5);
    window.__aer = [
      B.x + Math.sin(a) * r,
      B.y + 6 + 1.5 * Math.sin(MENU.t * 0.35),
      B.z + Math.cos(a) * r,
      B.x - Math.sin(a) * 8,
      B.y + 3,
      B.z - Math.cos(a) * 8
    ];
  }
}
setApply();
if (sessionStorage.getItem('opensea.go')) {
  sessionStorage.removeItem('opensea.go');
  MENU.title = false;
} else menuTitle();
// the sea and the music start with the first touch or click, already on the title screen
{
  const go = () => {
    try {
      audioStart();
    } catch (e) {}
    removeEventListener('pointerdown', go, true);
    removeEventListener('keydown', go, true);
  };
  addEventListener('pointerdown', go, true);
  addEventListener('keydown', go, true);
}
