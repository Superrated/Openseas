// =====================================================================
//  WHAT PEOPLE SAY: every islander has a line of their own, and so do markets and quest givers.
//  All the words live in data/lines.txt (an editable document); your own edits from EDIT > Lines are kept on
//  this device and used instead. Sections and {words} are explained at the top of that file.
// =====================================================================
const LINES = { sec: {}, src: '', ready: false };
function linesParse(txt) {
  const S = {};
  let cur = null;
  for (const raw of txt.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || l.startsWith('#')) continue;
    const m = l.match(/^\[(.+)\]$/);
    if (m) {
      cur = m[1].trim();
      S[cur] = S[cur] || [];
      continue;
    }
    // (a line that's only a note in brackets, like "(not written yet)", is skipped; one that starts with
    //  a stage direction and goes on, like "(He lights his pipe.) Book's there...", is a real line)
    if (cur && !/^\([^)]*\)$/.test(l)) S[cur].push(l);
  }
  return S;
}
function linesUse(txt) {
  LINES.src = txt;
  LINES.sec = linesParse(txt);
  LINES.ready = true;
}
LINES.def = '';
(async () => {
  let own = null;
  try {
    if (!window.OPEN_SEA_RELEASE) own = localStorage.getItem('opensea.lines');
  } catch (e) {}
  try {
    const r = await fetch('data/lines.txt', { cache: 'no-cache' });
    if (r.ok) LINES.def = await r.text();
  } catch (e) {}
  linesUse(own || LINES.def || '[greet.any]\nHello there.');
  // your own edited lines win; anything newer that they don't have yet comes from the game's file
  if (own && LINES.def) {
    const D = linesParse(LINES.def);
    for (const k in D) if (!LINES.sec[k]) LINES.sec[k] = D[k];
  }
})();
// one line from a section; a key keeps the same person on the same line; {words} are filled in
// a random line, but never the same one again until all of them have been heard
const LBAG = {};
function lineBag(sec, n) {
  let b = LBAG[sec];
  if (!b || !b.left.length || b.n !== n) {
    const last = b ? b.last : -1;
    b = LBAG[sec] = { n, last, left: [...Array(n).keys()] };
    if (n > 1) b.left = b.left.filter(i => i !== last);
  }
  b.last = b.left.splice(Math.floor(Math.random() * b.left.length), 1)[0];
  return b.last;
}
function lineFrom(sec, vars, key) {
  const L = LINES.sec[sec];
  if (!L || !L.length) return null;
  let i = key === undefined ? lineBag(sec, L.length) : Math.floor(Math.abs(key)) % L.length; // (not |0: a big key turned negative and the line came back undefined)
  return L[i].replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined ? vars[k] : m));
}
// something that happens often: the first times it is said in full (it also tells you what to do), after that in other words ([again.<key>] in lines.txt)
saveDefaults({ told: {} });
function again(key, full, vars) {
  const n = (LOG.told[key] = (LOG.told[key] | 0) + 1);
  return (n > 2 && lineFrom('again.' + key, vars)) || full;
}
function linesVars(e) {
  const o = e ? e.o : {},
    other = ISL.filter(q => q !== e && q.o.land !== false).sort(
      (a, b) =>
        Math.hypot(a.o.x - (o.x || 0), a.o.z - (o.z || 0)) -
        Math.hypot(b.o.x - (o.x || 0), b.o.z - (o.z || 0))
    )[1];
  const E = e && e.lab && e.lab.econ,
    dx = other ? other.o.x - o.x : 0,
    dz = other ? other.o.z - o.z : 0;
  return {
    island: o.name || 'here',
    sea: typeof SEA_NAME !== 'undefined' ? SEA_NAME[o.reg] || 'the sea' : 'the sea',
    other: other ? other.o.name : 'the next island',
    dir: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][
      Math.round(((Math.atan2(dx, -dz) / TAU + 1) % 1) * 8) % 8
    ],
    good: E && E.sells[0] ? E.sells[0][0] : 'fish',
    want: E ? mktWants(e)[0][0] : 'lamp oil'
  };
}
const hashS = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// ---------- talking to islanders ----------
saveDefaults({ talk: {} }); // how many times you have spoken to each islander, so they move on to their next line
