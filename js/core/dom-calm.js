// the version for strangers: made by tools/release.js, or ?release in the address to see it from here
if (/[?&]release\b/.test(location.search)) window.OPEN_SEA_RELEASE = true;
// (fast Math.hypot: the built-in one makes a little garbage on every call, and the game calls it
//  thousands of times a frame; on a phone that garbage is what the small stutters are made of)
{
  const _h = Math.hypot;
  Math.hypot = function (a, b, c, d) {
    if (d === undefined) return c === undefined ? Math.sqrt(a * a + b * b) : Math.sqrt(a * a + b * b + c * c);
    return _h(a, b, c, d); // (four is plenty: nothing here passes more)
  };
}
// =====================================================================
//  A CALM PAGE: many parts of the HUD set their text, icons and classes every frame, even when nothing
//  changed. Each write can make a phone redo the page's layout: tiny stutters. Here, a write that would
//  not change anything is simply skipped (the same HTML, the same text, the same attribute, a class that
//  is already on or already off). Loaded first, so every file gets it.
// =====================================================================
(() => {
  const last = new WeakMap();
  const IH = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  Object.defineProperty(Element.prototype, 'innerHTML', {
    get: IH.get,
    set(v) {
      const s = String(v),
        L = last.get(this);
      // the same string we set last time, and nobody has changed the children since
      if (L && L.v === s && L.first === this.firstChild && L.n === this.childNodes.length) return;
      IH.set.call(this, s);
      last.set(this, { v: s, first: this.firstChild, n: this.childNodes.length });
    },
    configurable: true
  });
  const TC = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', {
    get: TC.get,
    set(v) {
      const s = v == null ? '' : String(v);
      if (this.nodeType === 1 && this.childNodes.length <= 1 && TC.get.call(this) === s) return;
      TC.set.call(this, s);
    },
    configurable: true
  });
  const SA = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) {
    if (this.getAttribute(n) === String(v)) return;
    return SA.call(this, n, v);
  };
  const DL = DOMTokenList.prototype,
    add = DL.add,
    rem = DL.remove,
    tog = DL.toggle;
  DL.add = function (...c) {
    if (c.every(x => this.contains(x))) return;
    return add.apply(this, c);
  };
  DL.remove = function (...c) {
    if (!c.some(x => this.contains(x))) return;
    return rem.apply(this, c);
  };
  DL.toggle = function (c, force) {
    if (force !== undefined) {
      if (!!force === this.contains(c)) return !!force;
    }
    return tog.apply(this, arguments);
  };
})();
// (three.js draws a see-through, two-sided thing twice, back then front, and flags its material to be
//  rebuilt each time: shader settings worked out again every frame. One pass looks the same here.)
addEventListener('load', () => {
  const fix = () => {
    if (typeof scene === 'undefined' || typeof THREE === 'undefined') return;
    scene.traverse(o => {
      const m = o.material;
      if (!m) return;
      for (const q of Array.isArray(m) ? m : [m]) if (q.transparent && q.side === THREE.DoubleSide && !q.forceSinglePass) q.forceSinglePass = true;
    });
  };
  setInterval(fix, 1500);
});
