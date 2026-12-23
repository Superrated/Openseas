// ---------- text on screen ----------
const lineEl = $('line'),
  placeEl = $('place');
const LQ = [];
let lineT = 0;
// lines wait their turn; the same line is never queued twice, and no more than four wait at once (the oldest go)
function say(who, text) {
  if (!text || LQ.some(q => q[1] === text) || lineEl.textContent.endsWith(text)) return;
  LQ.push([who, text]);
  while (LQ.length > 4) LQ.shift();
}
// danger can't wait: this line goes on now, and anything chatty in the queue is dropped
function sayNow(who, text) {
  if (!text) return;
  LQ.length = 0;
  LQ.push([who, text, 1]); // (urgent: it doesn't wait for a card to finish)
  lineT = 0;
  lineEl.style.opacity = 0;
}
function lineTick(dt) {
  lineT -= dt;
  if (lineT <= 0) {
    if (lineEl.style.opacity === '1') {
      lineEl.style.opacity = 0;
      lineT = 0.9;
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
      lineEl.style.opacity = 1;
      lineT = 2.6 + text.length * 0.055;
    }
  }
}
const fired = new Set(),
  named = new Set();
let placeT = 0;
function triggers(x, z, dt) {
  for (const o of D.objs) {
    if (o.t === 'story') {
      const inside = Math.hypot(x - o.x, z - o.z) < o.r;
      if (inside && !fired.has(o.id)) {
        fired.add(o.id);
        say(o.who, o.text);
      }
      if (!inside && !o.once) fired.delete(o.id);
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
