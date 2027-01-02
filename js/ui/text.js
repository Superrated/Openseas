// ---------- text on screen ----------
const lineEl = $('line'),
  placeEl = $('place');
const LQ = [];
let lineT = 0;
const SAID = { t: -9, L: {} };
// what is going on when a line is said: once that is over, the line is old news
const lineAbout = () => (typeof ENC !== 'undefined' && ENC.cur) || (typeof SEV !== 'undefined' && SEV.cur) || (typeof SIGHT !== 'undefined' && SIGHT.cur) || null;
function lineStale(q) {
  if (q[2] || q[3] === undefined || (typeof storyMoment === 'function' && storyMoment())) return false;
  const w = time - q[3];
  return (q[4] && q[4] !== lineAbout() && w > 2.5) || (!q[0] && w > 25);
}
// lines wait their turn; the same line is never queued twice, and no more than four wait at once (the oldest go)
function say(who, text) {
  if (!text || LQ.some(q => q[1] === text) || lineEl.textContent.endsWith(text)) return;
  // what somebody says is not heard twice within five minutes, whoever says it the second time (the knee and the rain, from a merchant and then from the quay)
  if (who && text.length > 24 && !(typeof storyMoment === 'function' && storyMoment())) {
    if (time - SAID.L[text] < 300) return;
    SAID.L[text] = time;
  }
  LQ.push([who, text, 0, time, lineAbout()]);
  SAID.t = time;
  while (LQ.length > 4) LQ.shift();
}
// a small remark (an otter, a thought): only when nothing has been said for a good while. The otter is there all the same
const murmurOk = () => !LQ.length && lineEl.style.opacity !== '1' && time - SAID.t > 40 && time - (SAID.m === undefined ? -99 : SAID.m) > 75;
function murmur(text) {
  if (!text || !murmurOk()) return;
  SAID.m = time;
  say('', text);
}
// danger can't wait: this line goes on now, and anything chatty in the queue is dropped
function sayNow(who, text) {
  if (!text) return;
  LQ.length = 0;
  SAID.t = time;
  LQ.push([who, text, 1, time, null]); // (urgent: it doesn't wait for a card to finish)
  lineT = 0;
  lineEl.style.opacity = 0;
}
function lineTick(dt) {
  lineT -= dt;
  if (lineT <= 0) {
    if (lineEl.style.opacity === '1') {
      lineEl.style.opacity = 0;
      lineT = 0.9;
    } else if ((LQ.length && lineStale(LQ[0]) && (LQ.shift(), 1)) || (typeof SEA3 !== 'undefined' && SEA3.choice && !(LQ[0] && LQ[0][2]))) {
      // (too late to say it now; or you are being asked something: one thing at a time)
    } else if (LQ.length && (LQ[0][2] || !(typeof EVUI !== 'undefined' && EVUI.t > 0.3))) {
      // (a card on screen and a line under it is two things to read at once: the line waits its turn)
      const [who, text] = LQ.shift();
      if (typeof castSpeaks === 'function') castSpeaks(who, text);
      lineEl.textContent = '';
      if (who) {
        const s = document.createElement('small');
        s.textContent = who;
        lineEl.append(s);
      }
      lineEl.append(text);
      if (typeof seaFace === 'function') seaFace(lineEl, who);
      lineEl.style.opacity = 1;
      lineT = 2.6 + text.length * 0.055;
    }
  }
}
const fired = new Set(),
  named = new Set();
let placeT = 0;
function placeSay(t) {
  placeEl.textContent = t;
  placeEl.style.opacity = 1;
  placeT = 4.5;
}
function triggers(x, z, dt) {
  for (const o of D.objs) {
    if (o.t === 'story') {
      const inside = Math.hypot(x - o.x, z - o.z) < o.r;
      if (inside && !fired.has(o.id)) {
        fired.add(o.id);
        say(o.who, o.text);
      }
      if (!inside && !o.once) fired.delete(o.id);
    } else if (o.big) {
      // (a part of a large island: the name of the island when you come up to it, then of each stretch you sail along)
      const Q = bigQuick(o.big), X = x - Q.S.x, Z = z - Q.S.z, g = -Q.d(X, Z), T = triggers.big || (triggers.big = {});
      if (g > 420) T.on = T.part = 0;
      else if (g < 300 && !T.on) (T.on = 1), placeSay(o.name);
      else if (g < 100 && placeT <= 0 && T.part !== o.id && Q.at(X, Z) === o.form.i) (T.part = o.id), placeSay(o.place);
    } else if (o.t === 'island' && o.name) {
      const d = Math.hypot(x - o.x, z - o.z);
      if (d < o.r * 1.9 && !named.has(o.id)) {
        named.add(o.id);
        placeEl.textContent = o.name;
        placeEl.style.opacity = 1;
        placeT = 4.5;
      }
      if (d > o.r * 4) named.delete(o.id);
    }
  }
  if (placeT > 0) {
    placeT -= dt;
    if (placeT <= 0) placeEl.style.opacity = 0;
  }
}

const polar = (a, NG) =>
  a < NG - 0.05 ? 0.08 : Math.min(1, 0.62 + 0.38 * smooth(NG, 1.45, a)) * (1 - 0.18 * smooth(2.2, 3.14, a));
