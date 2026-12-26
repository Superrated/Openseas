// =====================================================================
//  THE LISTENING ROUND (Settings, or DEV): every sound that needs a pair of ears, one at a time, with one question each.
//  You press play, say what you think, and at the end there is a short text to copy and send to Claude.
//  The world waits. It is not in the version for strangers (RELEASE). Answers are kept in this browser ('opensea.listen').
//  To add one: a line in LSN_ITEMS: [id, name, the question, play()]. play may return a function that stops it.
// =====================================================================
const LSN = { on: false, i: 0, stop: null, T: [], a: {}, el: null };
try {
  LSN.a = JSON.parse(localStorage.getItem('opensea.listen') || '{}');
} catch (e) {}
const lsnAt = (ms, f) => LSN.T.push(setTimeout(f, ms));
// only the score, or only the sea, or only what is close by; null: all of it
function lsnSolo(k) {
  SIL.solo = k;
  SIL.was = -1;
  silTick();
}
const lsnMusic = o => () => {
  lsnSolo('music');
  MU.sea = ''; // (as if you just sailed in: it plays its tune in full)
  MU.heard[o.sea] = 0;
  MU.I = 0;
  MU.part = 'sway';
  MU.only = Object.assign({ I: 0, sp: 0.15 }, o);
  if (o.turn) lsnAt(9000, () => MU.only && (MU.only.I = 0.85)), lsnAt(26000, () => MU.only && (MU.only.I = 0));
};
// the boat under way, as you hear it at sea
const lsnSea = (ws, sp, storm, solo, bare) => () => {
  lsnSolo(solo || null);
  if (!solo) MU.only = { sea: 'king', I: storm * 0.8, sp: 0.6 };
  const id = setInterval(() => {
    const k = [WIND.ws, B.speed, WX.stS, B.anchor];
    WIND.ws = ws;
    B.speed = sp;
    WX.stS = storm;
    B.anchor = false;
    try {
      audioTick();
      if (!bare) sxTick(0.1);
      if (FSND.hiss) FSND.hiss.g.gain.setTargetAtTime(0.05 * smooth(4, 12, sp), AU.C.currentTime, 0.25);
    } finally {
      [WIND.ws, B.speed, WX.stS, B.anchor] = k;
    }
  }, 100);
  return () => clearInterval(id);
};
const lsnSay = (L, gap) => () => {
  lsnSolo('sea');
  L.forEach(([k, v, p], i) => lsnAt(i * (gap || 1800), () => (k === 'gull' ? sxGull(0.045, p) : k === 'frog' ? seachFrog(1) : voxSay(k, v, p))));
};
const LSN_HM = [['Bertel', 'king'], ['Maud', 'witch'], ['Ottilie', 'drown'], ['Fergus', 'murk'], ['Yiannis', 'ember'], ['Nell', 'sleep'], ['Sigrun', 'frost']];
const LSN_ITEMS = [
  ...[['king', 'The Kingdoms'], ['witch', 'The Witch Waters'], ['drown', 'The Drowned Spires'], ['murk', 'The Murk'], ['ember', 'The Ember Sea'], ['sleep', 'The Sleeping Sea'], ['frost', 'The Frozen Reach'], ['mael', 'The Maelstrom']].map(([s, n]) => ['score.' + s, 'Score: ' + n, 'Does it feel like this sea? Would you know it with your eyes closed?', lsnMusic({ sea: s })]),
  ['drums', 'The light drums', 'Too present, or gone?', lsnMusic({ sea: 'king', sp: 1 })],
  ['danger', 'When danger comes', 'It turns after nine seconds. Do you feel it?', lsnMusic({ sea: 'king', turn: 1 })],
  ['mix', 'Sea and score together', 'Does the sea stay under the music?', lsnSea(0.5, 6, 0)],
  ['storm', 'A storm', 'Big enough?', lsnSea(1, 8, 0.8)],
  ['trim', 'The singing sail', 'Twice. Do you want to hear it again, or does it nag?', () => {
    lsnSolo(null);
    const one = () => {
      SWEET_NOTES.forEach((m, i) => lsnAt(i * 480, () => hum(m, 0, 0.05 + 0.015 * (i + 1), 0.7)));
      lsnAt(480 * SWEET_NOTES.length + 110, () => (hum(78, 0, 0.05, 0.9), whoosh(0.24, true)));
      const A = sweetSong();
      if (A) {
        const t = AU.C.currentTime + 1.4;
        A.g.gain.setTargetAtTime(0.022, t, 0.35);
        A.g.gain.setTargetAtTime(0, t + 4, 0.35);
      }
    };
    one();
    lsnAt(8000, one);
  }],
  ['voices', 'The harbourmasters talking', 'Charming, or a typewriter?', () => {
    lsnSolo('front');
    let at = 0;
    for (const [n] of LSN_HM) {
      const v = hbtVoice({ face: n.toLowerCase() });
      [...'There you are. I kept a candle lit.'].forEach((ch, i) => /[a-z]/i.test(ch) && i % 2 === 0 && lsnAt(at + i * 34, () => hbtBlip(v, ch)));
      at += 2000;
    }
  }],
  ['sides', 'Left and right', 'A bell left, a foghorn right, a gull left, the market right. Do you hear the side?', () => {
    lsnSolo('sea');
    sxBellAt(0.06, -0.8, 690);
    lsnAt(5000, () => foghorn(0.8, 0.4));
    lsnAt(9500, () => sxGull(0.045, -0.8));
    lsnAt(12000, () => [60, 64, 67, 72, 69].forEach((m, i) => marimba(mtof(m), 0.06, SX.C.currentTime + i * 0.17, 0.8, 0.45)));
  }],
  ['whistle', 'Your whistle, and Pip’s answer', 'Does it give you a shiver?', () => {
    lsnSolo('front');
    const t = whPhrase(0, 0.26, (m, l) => whTone(m + 12, l, 0.09));
    lsnAt(t * 1000 + 900, () => whHer(1, { v: 0.06, step: 0.3 }));
  }],
  ['heart', 'The heartbeat in danger', 'Too much?', () => {
    lsnSolo(null);
    for (let i = 0; i < 9; i++) lsnAt(i * (1000 - i * 55), () => dreadThump(AU.C.currentTime, 62, 0.5));
  }],
  ['big', 'Thunder, the kraken, a great wave', 'One after the other. Big enough on your phone’s own speaker?', () => {
    lsnSolo(null);
    thunder(0.8, 1);
    lsnAt(6500, () => cineSfx('groan', 0.6));
    lsnAt(13000, () => (cineSfx('boom', 0.6), sxWash(0.4, -0.3, true), sxWash(0.4, 0.3, true)));
  }],
  ['silence', 'Silence, and then her song', 'The storm, the eye, and Pip. Is the silence real? Does the song come close?', () => {
    const off = lsnSea(1, 8, 0.7, 'sea')();
    lsnAt(6000, () => {
      off();
      lsnSolo('front');
    });
    lsnAt(10500, () => cineSfx('heart', 0.4));
    lsnAt(12500, () => pipSong({ v: 0.1, phrases: 2, step: 0.42 }));
    return off;
  }],
  ['letgo', 'The end: one breath, nothing, the wind', 'Does the wind feel like him?', () => {
    lsnSolo('front');
    cineSfx('breath', 0.5);
    lsnAt(3400, () => {
      lsnSolo(null);
      dreadWhoosh();
    });
    lsnAt(3600, lsnGood);
  }],
  ['birds', 'Birds', 'Gull, puffin, crow, raven. Do you recognise them?', lsnSay([['gull', 1, -0.3], ['puffin', 0.9, 0], ['crow', 0.9, 0.3], ['raven', 0.9, -0.3]], 2300)],
  ['water', 'In the water', 'A seal, otters, a duck, her ducklings, a turtle that breathes.', lsnSay([['seal', 0.9, -0.3], ['otter', 0.9, 0.2], ['duck', 0.9, -0.2], ['duckling', 0.9, 0.1], ['turtle', 0.9, 0]], 2100)],
  ['land', 'On land, and nearly', 'Cat, a sleepy cat, purring, the dog, a sheep, a frog.', lsnSay([['cat', 0.9, 0], ['mrrp', 0.9, 0.2], ['purr', 0.9, 0], ['dog', 0.8, -0.2], ['sheep', 0.9, 0.2], ['frog', 1, 0]], 2500)],
  ['cold', 'The strange ones', 'Penguin, bear, a lizard on hot stone, a heron asleep.', lsnSay([['penguin', 0.9, 0], ['bear', 0.9, -0.2], ['lizard', 0.9, 0.2], ['snore', 0.9, 0], ['whistlebreath', 0.9, 0]], 2400)]
];
function lsnGood() {
  // (a good breeze, for a few seconds)
  const s = lsnSea(0.7, 6, 0, 'sea')();
  lsnAt(5000, s);
}
const LSN_SAY = ['Good', 'Too loud', 'Too soft', 'Annoying', 'Not right'];
function lsnStop() {
  LSN.T.forEach(clearTimeout);
  LSN.T = [];
  if (LSN.stop) LSN.stop();
  LSN.stop = null;
  MU.only = null;
  pipSong.id = (pipSong.id || 0) + 1; // (a song under way ends here)
  if (AU.C && typeof padsHush === 'function') padsHush(AU.C.currentTime, 0.4);
  if (SWEET.a) SWEET.a.g.gain.setTargetAtTime(0, AU.C.currentTime, 0.1);
  const b = LSN.el && LSN.el.querySelector('.pl');
  if (b) b.textContent = 'Play';
  LSN.pl = false;
  if (LSN.on) lsnSolo('front');
}
function lsnPlay() {
  const was = LSN.pl;
  lsnStop();
  if (was) return;
  audioStart();
  if (AU.C && AU.C.state === 'suspended') AU.C.resume();
  if (!AU.C) return;
  LSN.pl = true;
  LSN.el.querySelector('.pl').textContent = 'Stop';
  // (under a single sound lies a quiet sea; the last storm must not go on blowing through it)
  const calm = lsnSea(0.12, 1, 0, 'sea', 1)(),
    own = LSN_ITEMS[LSN.i][3]();
  if (own) calm();
  LSN.stop = own || calm;
}
const lsnText = () =>
  'Open Seas, listening round:\n' +
  LSN_ITEMS.filter(q => LSN.a[q[0]])
    .map(q => {
      const a = LSN.a[q[0]];
      return '- ' + q[1] + ': ' + [(a.s || []).join(', '), a.t].filter(Boolean).join('. ');
    })
    .join('\n');
function lsnDraw() {
  lsnStop();
  const c = LSN.el.firstChild,
    N = LSN_ITEMS.length,
    done = LSN_ITEMS.filter(q => LSN.a[q[0]]).length;
  if (LSN.i >= N) {
    c.innerHTML = '<div class="n">' + done + ' of ' + N + ' answered</div><h3>That was all of it</h3><p>Copy this and send it to Claude.</p><textarea readonly></textarea><div class="ft"><button data-k="prev">Back</button><button data-k="copy" class="m">Copy</button><button data-k="close">Close</button></div>';
    c.querySelector('textarea').value = lsnText();
  } else {
    const [id, name, ask] = LSN_ITEMS[LSN.i],
      a = LSN.a[id] || {};
    c.innerHTML =
      '<div class="n">' + (LSN.i + 1) + ' of ' + N + '</div><h3>' + name + '</h3><p>' + ask + '</p><button class="pl m">Play</button><div class="ch">' +
      LSN_SAY.map(s => '<button data-s="' + s + '"' + ((a.s || []).includes(s) ? ' class="on"' : '') + '>' + s + '</button>').join('') +
      '</div><input type="text" placeholder="In your own words (not needed)"><div class="ft"><button data-k="prev"' + (LSN.i ? '' : ' disabled') + '>Back</button><button data-k="end">To the end</button><button data-k="next" class="m">Next</button></div>';
    const t = c.querySelector('input');
    t.value = a.t || '';
    const keep = () => {
      const s = [...c.querySelectorAll('.ch .on')].map(b => b.dataset.s);
      if (s.length || t.value.trim()) LSN.a[id] = { s, t: t.value.trim() };
      else delete LSN.a[id];
      try {
        localStorage.setItem('opensea.listen', JSON.stringify(LSN.a));
      } catch (e) {}
    };
    t.oninput = keep;
    t.onkeydown = ev => ev.stopPropagation();
    c.querySelector('.pl').onclick = lsnPlay;
    for (const b of c.querySelectorAll('.ch button'))
      b.onclick = () => {
        const on = !b.classList.contains('on');
        if (on && b.dataset.s === 'Good') for (const q of c.querySelectorAll('.ch .on')) q.classList.remove('on');
        else if (on) c.querySelector('.ch button').classList.remove('on');
        b.classList.toggle('on', on);
        keep();
      };
  }
  for (const b of c.querySelectorAll('[data-k]'))
    b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'close') return lsnClose();
      if (k === 'copy') {
        const x = c.querySelector('textarea');
        x.select();
        const ok = () => (b.textContent = 'Copied');
        if (navigator.clipboard) navigator.clipboard.writeText(x.value).then(ok, () => document.execCommand('copy') && ok());
        else if (document.execCommand('copy')) ok();
        return;
      }
      LSN.i = k === 'end' ? N : Math.max(0, LSN.i + (k === 'next' ? 1 : -1));
      lsnDraw();
    };
}
function lsnOpen() {
  if (LSN.on) return;
  audioStart();
  if (AU.C && AU.C.resume) AU.C.resume();
  LSN.on = true;
  const d = (LSN.el = document.createElement('div'));
  d.id = 'listen';
  d.innerHTML = '<div class="cd"></div><button class="x" aria-label="Close">&#10005;</button>';
  d.querySelector('.x').onclick = lsnClose;
  document.body.append(d);
  LSN.spg = SPG.on;
  SPG.on = true; // (the world waits)
  // (it goes on where you were)
  const k = LSN_ITEMS.findIndex(q => !LSN.a[q[0]]);
  LSN.i = k < 0 ? LSN_ITEMS.length : k;
  lsnDraw();
}
function lsnClose() {
  LSN.on = false;
  lsnStop();
  MU.sea = '';
  lsnSolo(null);
  SPG.on = LSN.spg;
  LSN.el.remove();
  LSN.el = null;
}
{
  const st = document.createElement('style');
  st.textContent =
    "#listen{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:rgba(6,12,22,.86);padding:16px;font:18px/1.4 'IM Fell English',Georgia,serif}#listen .cd{width:min(94vw,430px);max-height:92vh;overflow:auto;background:#efe0bd;color:#3b2c1e;border:2px solid #3b2c1e;border-radius:9px;padding:18px;box-sizing:border-box}#listen .n{font-style:italic;opacity:.7;font-size:15px}#listen h3{font:400 25px/1.15 'IM Fell English SC',Georgia,serif;margin:4px 0 8px}#listen p{margin:0 0 14px;min-height:50px}" +
    "#listen button{font:17px 'IM Fell English',Georgia,serif;color:#3b2c1e;background:#fbf4e0;border:1.5px solid #3b2c1e;border-radius:22px;padding:9px 15px;min-height:44px}#listen button.m,#listen .ch .on{background:#3b2c1e;color:#efe0bd}#listen button:disabled{opacity:.35}#listen .pl{display:block;width:100%;min-height:58px;font-size:21px;border-radius:29px}#listen .ch{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 12px}#listen input,#listen textarea{width:100%;box-sizing:border-box;font:17px 'IM Fell English',Georgia,serif;padding:10px;border:1.5px solid #8a6a2c;border-radius:6px;background:#fbf4e0;color:#3b2c1e}#listen textarea{height:38vh;font-size:15px;margin-bottom:12px}" +
    '#listen .ft{display:flex;justify-content:space-between;gap:8px;margin-top:16px}#listen .x{position:absolute;top:12px;right:12px;width:44px;padding:0;background:transparent;color:#efe0bd;border-color:#efe0bd}';
  document.head.append(st);
}
if (typeof DEV !== 'undefined') DEV.sections.unshift(['Sound', [['The listening round', lsnOpen]]]);
