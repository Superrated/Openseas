// =====================================================================
//  TALKING IN HARBOUR, the old way: a portrait in a frame, a name, and words that type themselves out. One person, one thing at a time.
//  Everything there is to hear when you tie up (his story, what is new, a note on the quay, the mapmaker) goes on one pile; you tap
//  through it, and only then comes the harbour's menu. What is said later, over the menu, shows above it as before (pnlMsg, harbour.js).
//  The portraits are photographs of the real figures (people/cast.js for the seven big harbours, an islander for the small ones),
//  taken once each: one still, two talking.
// =====================================================================
const HBT = { e: null, L: [], i: 0, from: 0, on: false, opening: false, seen: new Set(), type: null };
const FACES = {};
// ---------- the photographs ----------
const FACE_W = 208;
const FACE_BG = { king: '#7f9bb0', witch: '#6d7f78', drown: '#5f97a0', murk: '#7d8288', ember: '#b07a58', sleep: '#8d85ab', frost: '#8fb0c4' };
const FACE_SHE = /Anke|Femke|Lieve|Rosalie|Bet$|Morwen|Tansy|Hazel|Mother|Serafina|Livia|Chiara|Brenna|Una|Saoirse|Eleni|Daphne|Mira|Ilse|Nell|Sigrun|Ragna|Tove/;
// who: a name from CAST_DEF, or { seed, she, name } for somebody of a small harbour. Gives three canvases, or null
function faceMake(who, bg) {
  const key = typeof who === 'string' ? who : 'f' + who.seed;
  if (FACES[key] !== undefined) return FACES[key];
  FACES[key] = null;
  const R = renderer,
    old = { rt: R.getRenderTarget(), c: R.getClearColor(new THREE.Color()).clone(), a: R.getClearAlpha(), auto: R.autoClear, tm: R.toneMapping, sh: R.shadowMap.autoUpdate };
  let rt = null, fig = null;
  try {
    const S = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(24, 1, 0.05, 30),
      out = [];
    S.background = new THREE.Color(bg);
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.3);
    sun.position.set(-1.6, 2.2, 2.6);
    S.add(sun, new THREE.AmbientLight(0xc8d4e8, 1.15));
    let shot = () => {};
    if (typeof who === 'string') {
      fig = castFigure(who);
      S.add(fig);
      const H = fig.userData.H;
      const v = new THREE.Vector3();
      castAct(fig, 'idle');
      for (let k = 0; k < 12; k++) castTick(H, 0.05);
      fig.updateMatrixWorld(true);
      H.head.getWorldPosition(v);
      const u = H.Q.k * (H.Q.hs || 1);
      cam.position.set(-0.42 * u, v.y + 0.2 * u, 1.75 * u);
      cam.lookAt(0, v.y + 0.1 * u, 0);
      const eye = { x: cam.position.x, y: cam.position.y, z: cam.position.z };
      shot = q => {
        castLook(fig, eye);
        castAct(fig, q || who === 'ottilie' ? 'talk' : 'idle'); // (Ottilie's habit is a hand over her eyes)
        for (let k = 0; k < (q === 0 ? 30 : 5 + q * 3); k++) castTick(H, 0.05);
        fig.updateMatrixWorld(true);
        if (H.light && H.light.tick) H.light.tick(R);
      };
    } else {
      const make = open => {
        const F = { p: [], c: [], l: [] },
          rg = rng(who.seed * 7 + 3);
        folkInto(F, 0, 0, 0, 0, null, rg, 1, who.she ? 1 : 0, true);
        for (let i = 3; i < F.l.length; i += 4) F.l[i] = Math.min(F.l[i], 9.9); // (nobody looks away or waves in a portrait)
        // (chibi: boat/folk.js; the old ones had their mouth elsewhere)
        const nw = !!bakedGeo('folk head a'), y = nw ? (0.743 + 0.065 * 1.45) * 1.1 : 1.18, w = open ? 0.05 : 0.062, h = open ? 0.038 : 0.01, z = nw ? 0.297 : 0.214, q = [0.24, 0.12, 0.1];
        const m = w * 0.4, e = open || !nw ? 0 : 0.014; // (shut: a small smile)
        for (const [a, b] of [[-w, e - h], [-m, -h], [-m, h], [-w, e - h], [-m, h], [-w, e + h], [-m, -h], [m, -h], [m, h], [-m, -h], [m, h], [-m, h], [m, -h], [w, e - h], [w, e + h], [m, -h], [w, e + h], [m, h]]) {
          F.p.push(a * 1.02, (y + b) * 1.02, z);
          F.c.push(...q);
          F.l.push(0, 0, 0, 0);
        }
        return folkMesh(F);
      };
      const A = make(false), B2 = make(true);
      S.add(A, B2);
      cam.position.set(-0.7, 1.32, 3);
      cam.lookAt(0, 1.09, 0);
      shot = q => {
        A.visible = q !== 1;
        B2.visible = q === 1;
      };
    }
    cam.updateMatrixWorld(true);
    rt = new THREE.WebGLRenderTarget(FACE_W, FACE_W, { samples: 4 });
    const px = new Uint8Array(FACE_W * FACE_W * 4),
      srgb = R.outputColorSpace === THREE.SRGBColorSpace,
      lut = new Uint8Array(256).map((_, i) => {
        const v = i / 255;
        return srgb ? Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)) : i;
      });
    for (let q = 0; q < 3; q++) {
      shot(q);
      R.setRenderTarget(rt);
      R.autoClear = true;
      R.render(S, cam);
      R.readRenderTargetPixels(rt, 0, 0, FACE_W, FACE_W, px);
      const c = document.createElement('canvas');
      c.width = c.height = FACE_W;
      const x = c.getContext('2d'), I = x.createImageData(FACE_W, FACE_W);
      for (let y = 0; y < FACE_W; y++)
        for (let k = 0; k < FACE_W; k++) {
          const a = (y * FACE_W + k) * 4, b = ((FACE_W - 1 - y) * FACE_W + k) * 4;
          I.data[a] = lut[px[b]];
          I.data[a + 1] = lut[px[b + 1]];
          I.data[a + 2] = lut[px[b + 2]];
          I.data[a + 3] = 255;
        }
      x.putImageData(I, 0, 0);
      out.push(c);
    }
    FACES[key] = out;
    S.traverse(o => o.geometry && o.geometry.dispose());
  } catch (err) {
    console.error('portrait', key, err);
  }
  if (fig) castDrop(fig);
  if (rt) rt.dispose();
  R.setRenderTarget(old.rt);
  R.autoClear = old.auto;
  R.setClearColor(old.c, old.a);
  return FACES[key];
}
// the harbourmaster of this harbour
function faceHM(e) {
  if (e.o.main && STORY_HM[e.o.reg]) return HMF_WHO[e.o.reg];
  const n = hmName(e);
  return { seed: Math.abs(e.o.seed | 0) % 9973, she: FACE_SHE.test(n), name: n };
}
// ---------- the pile ----------
function hbtAdd(it) {
  const k = (it.who || '') + it.html;
  if (HBT.seen.has(k) && !it.again) return;
  HBT.seen.add(k);
  HBT.L.push(it);
}
// a line said while you are being spoken to: it waits its turn. True if it was taken
function hbtSay(who, text) {
  if (!HBT.opening && !HBT.on) return false;
  const map = /mapmaker/i.test((who || '') + ' ' + text.slice(0, 60)),
    cast = who && CAST_SAYS.find(r => r[0].test(who));
  hbtAdd({ who: who || (map ? 'The mapmaker' : ''), html: text, face: cast ? cast[1] : map ? 'mapmaker' : who && /^[A-Z]/.test(who) && !/ in |letter|crew/i.test(who) ? { seed: [...who].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), she: FACE_SHE.test(who) } : null });
  if (HBT.on && !HBT.opening) hbtButton();
  return true;
}
// the harbour card is about to be built: a new visit starts a new pile
function hbtOpen(e) {
  if (HBT.e !== e || HBR.visit !== e.o.name) {
    HBT.e = e;
    HBT.L = [];
    HBT.i = 0;
    HBT.on = false;
    HBT.seen.clear();
  }
  HBT.from = HBT.L.length;
  HBT.opening = true;
}
// called when the harbour card has been built: everything told goes on the pile, and the menu waits behind it
function hbtCards(e, box) {
  HBT.opening = false;
  const said = HBT.L.splice(HBT.from); // (what was said while the card was built comes after him)
  const N = [...box.querySelectorAll('.hmSay')];
  // (his own words first, then the rest in the order it was written down)
  N.sort((a, b) => (b.classList.contains('big') ? 1 : 0) - (a.classList.contains('big') ? 1 : 0));
  for (const d of N) {
    const b = d.querySelector('b'), who = b ? b.textContent : '', big = d.classList.contains('big');
    if (b) b.remove();
    const paper = d.classList.contains('paper'), // (a sheet of paper: no face, no voice, all of it at once)
      spoken = !paper && (big || /^[“"]/.test(d.textContent.trim()));
    hbtAdd({ who: big || !spoken ? who : hmName(e), top: spoken && !big ? who : '', html: d.innerHTML, face: spoken ? faceHM(e) : null, story: d.classList.contains('story'), paper, again: big && !HBT.on });
    d.remove();
  }
  for (const b of box.querySelectorAll('.hmOn')) b.remove();
  HBT.L.push(...said);
  // short things that follow each other from the same mouth (or from nobody) share a page: fewer taps
  for (let i = HBT.L.length - 1; i > HBT.i; i--) {
    const a = HBT.L[i - 1], b = HBT.L[i];
    if (!a.story && !b.story && !a.top && !b.top && (a.who || '') === (b.who || '') && !a.face === !b.face && a.html.length + b.html.length < 250) {
      a.html += '<br><br>' + b.html;
      HBT.L.splice(i, 1);
    }
  }
  if (HBT.i >= HBT.L.length) {
    HBT.on = false;
    for (const c of box.children) c.style.display = '';
    return;
  }
  HBT.on = true;
  hbtShow(e, box);
}
function hbtShow(e, box) {
  const it = HBT.L[HBT.i];
  for (const c of [...box.children]) if (c.classList.contains('hbTalk') || c.classList.contains('hmOn')) c.remove();
    else c.style.display = c.tagName === 'DIV' && c.querySelector('h3') ? '' : 'none';
  const F = it.face ? faceMake(it.face, FACE_BG[e.o.reg] || FACE_BG.king) : null,
    d = document.createElement('div');
  d.className = 'hbTalk' + (F ? '' : ' plain') + (it.story ? ' story' : '') + (it.paper ? ' paper' : '');
  d.innerHTML = (it.who ? '<b class="nm"></b>' : '') + (it.top ? '<em class="tp"></em>' : '') + '<div class="tx">' + it.html + '</div>';
  if (it.who) d.querySelector('.nm').textContent = it.who.replace(/^Harbourmaster /, '');
  if (it.top) d.querySelector('.tp').textContent = it.top;
  let c = null;
  if (F) {
    c = document.createElement('canvas');
    c.width = c.height = FACE_W;
    c.className = 'pt';
    c.getContext('2d').drawImage(F[0], 0, 0);
    d.prepend(c);
  }
  box.append(d);
  const b = document.createElement('button');
  b.className = 'hmOn';
  b.onclick = () => {
    if (hbtFinish()) return; // (the first tap shows the rest of the words, as it always did in these games)
    HBT.i++;
    if (HBT.i < HBT.L.length) return hbtShow(e, box);
    HBT.on = false;
    HM.intro = false;
    openHarbour(e);
  };
  d.onclick = () => hbtFinish();
  box.append(b);
  hbtButton();
  if (it.paper) hbtFinish();
  else hbtType(d.querySelector('.tx'), c, F);
}
const hbtButton = () => {
  const b = document.querySelector('#pnlB .hmOn');
  if (b) b.textContent = HBT.i < HBT.L.length - 1 ? 'Go on ▾' : 'Go ashore';
};
// the words come letter by letter, each with a small sound of the speaker's own voice. The whole text is laid out from the start, so nothing jumps:
// every piece of text is two pieces, what has been said and (invisible) what is still to come
function hbtType(el, c, F) {
  hbtFinish();
  const L = [];
  const walk = n => {
    for (const k of [...n.childNodes])
      if (k.nodeType === 3) {
        if (!k.textContent.trim()) continue;
        const a = document.createElement('span'),
          b = document.createElement('span'),
          f = document.createDocumentFragment();
        b.textContent = k.textContent;
        b.style.opacity = 0;
        f.append(a, b);
        L.push({ a, b, s: k.textContent });
        k.replaceWith(f);
      } else walk(k);
  };
  walk(el);
  const it = HBT.L[HBT.i] || {},
    T = (HBT.type = { L, i: 0, j: 0, c, F, n: 0, v: hbtVoice(it) });
  const step = () => {
    if (HBT.type !== T) return;
    if (!el.isConnected || T.i >= L.length) return hbtFinish();
    const q = L[T.i],
      ch = q.s[T.j++];
    q.a.textContent = q.s.slice(0, T.j);
    q.b.textContent = q.s.slice(T.j);
    if (T.j >= q.s.length) T.i++, (T.j = 0);
    let wait = 34;
    if (/[.!?…]/.test(ch)) wait = 300;
    else if (/[,;:]/.test(ch)) wait = 150;
    const say = /[\p{L}\p{N}]/u.test(ch);
    if (say && T.n++ % 2 === 0) hbtBlip(T.v, ch);
    if (F && (T.n % 4 === 0 || wait > 100)) c.getContext('2d').drawImage(F[wait > 100 ? 0 : 1 + ((T.n >> 2) % 2)], 0, 0);
    T.t = setTimeout(step, wait);
  };
  T.t = setTimeout(step, 160);
}
// how high somebody talks: women higher than men, everybody a little different; the text of a sign or a letter only ticks
const HBT_LOW = /bertel|fergus|yiannis/;
function hbtVoice(it) {
  const f = it.face;
  if (!f && !it.who) return 0;
  const key = typeof f === 'string' ? f : (it.who || '') + ((f && f.seed) || ''),
    h = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997,
    she = typeof f === 'string' ? !HBT_LOW.test(f) : f ? f.she : FACE_SHE.test(it.who || '');
  return (she ? 300 : 165) * (0.9 + 0.25 * h);
}
// one syllable: a soft reedy note through a mouth that opens and closes
function hbtBlip(v, ch) {
  const C = SX.C;
  if (!C || !SX.out) return;
  try {
    const t = C.currentTime,
      o = C.createOscillator(),
      m = C.createBiquadFilter(),
      g = C.createGain(),
      n = 'aeiouy'.indexOf(ch.toLowerCase()),
      f = v ? v * (1 + 0.07 * ((ch.charCodeAt(0) % 5) - 2)) : 900;
    o.type = v ? 'sawtooth' : 'sine';
    o.frequency.setValueAtTime(f * 1.04, t);
    o.frequency.linearRampToValueAtTime(f * 0.96, t + 0.05);
    m.type = 'lowpass';
    m.Q.value = 3;
    m.frequency.value = v ? [1500, 1250, 1900, 850, 700, 1600][n] || 1000 : 4000;
    g.gain.setValueAtTime(0.0001, t);
    const vol = SET.voice === undefined ? 1 : +SET.voice;
    if (vol < 0.02) return;
    g.gain.linearRampToValueAtTime((v ? 0.05 : 0.012) * vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, t + (v ? 0.062 : 0.025));
    o.connect(m);
    m.connect(g);
    g.connect(C.__front || SX.out);
    o.start(t);
    o.stop(t + 0.08);
  } catch (e) {}
}
// show all of it. True if there was still something to show
function hbtFinish() {
  const T = HBT.type;
  if (!T) return false;
  HBT.type = null;
  clearTimeout(T.t);
  const more = T.i < T.L.length;
  for (const q of T.L) {
    q.a.textContent = q.s;
    q.b.textContent = '';
  }
  if (T.F) T.c.getContext('2d').drawImage(T.F[0], 0, 0);
  return more;
}
{
  const st = document.createElement('style');
  st.textContent =
    '#pnlB .hbTalk{position:relative;margin:12px 0 14px;padding:14px 14px 16px;min-height:132px;border:2px solid #3b2c1e;border-radius:8px;background:#fbf4e0;box-shadow:inset 0 0 0 3px #fbf4e0,inset 0 0 0 4px rgba(59,44,30,.35);animation:cardIn .2s ease-out}' +
    '#pnlB .hbTalk::after{content:"";display:block;clear:both}' +
    '#pnlB .hbTalk .pt{float:left;width:112px;height:112px;margin:0 14px 6px 0;border:3px solid #3b2c1e;border-radius:6px;box-shadow:inset 0 0 0 2px #fff}' +
    "#pnlB .hbTalk .nm{display:block;font:400 19px/1.15 'IM Fell English SC',Georgia,serif;letter-spacing:.03em;color:#7a2a1c;margin:0 0 4px}" +
    "#pnlB .hbTalk .tp{display:block;font:italic 14px/1.2 'IM Fell English',Georgia,serif;color:#8a6a2c;margin:0 0 4px}" +
    "#pnlB .hbTalk .tx{font:18px/1.45 'IM Fell English',Georgia,serif;color:#2f2318}" +
    '#pnlB .hbTalk.story{border-color:#8a6a2c}#pnlB .hbTalk.plain{min-height:0}';
  document.head.append(st);
}
