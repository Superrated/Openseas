// The broken sloop (js/baked/ships.js, 'tow') without her fallen mast and the sail that lay stiff on the water beside her. There is no Blender
// on this machine, so the finished model is edited: whole loose pieces that reach more than 1.85 m to starboard are left out.
// What she carries instead (the spar on deck, the sail rolled round it) is built by the game: towGear(), sea/sea-events2.js.
//   node tools/fix/tow-sail.js      (once; again after ships.py has been built anew)
const fs = require('fs'), F = __dirname + '/../../js/baked/ships.js';
const src = fs.readFileSync(F, 'utf8'), m = src.match(/BAKED\['tow'\] = (\{.*?\});?\n/), b = JSON.parse(m[1]);
const u = Uint8Array.from(Buffer.from(b.d, 'base64')), V = b.v, N = b.t * 3, Q = new Uint16Array(u.buffer.slice(0, V * 6)), I = new Uint16Array(u.buffer.slice(V * 6, V * 6 + N * 2)), K = u.subarray(V * 6 + N * 2);
const P = (i, k) => b.lo[k] + (Q[k * V + i] / 65535) * b.sp[k], par = [...Array(V).keys()], f = i => (par[i] === i ? i : (par[i] = f(par[i]))), at = {};
for (let i = 0; i < V; i++) { const k = [0, 1, 2].map(k => P(i, k).toFixed(3)).join(); at[k] === undefined ? (at[k] = i) : (par[f(i)] = f(at[k])); }
for (let t = 0; t < b.t; t++) { par[f(I[t * 3 + 1])] = f(I[t * 3]); par[f(I[t * 3 + 2])] = f(I[t * 3]); }
const far = {};
for (let i = 0; i < V; i++) far[f(i)] = Math.max(far[f(i)] ?? -9, P(i, 0));
const keep = [...Array(b.t).keys()].filter(t => far[f(I[t * 3])] < 1.85), gone = b.t - keep.length;
if (!gone) return console.log('nothing to take away');
const used = [...new Set(keep.flatMap(t => [0, 1, 2].map(k => I[t * 3 + k])))].sort((a, c) => a - c), no = new Map(used.map((v, i) => [v, i])), v2 = used.length, n2 = keep.length * 3;
const q = new Uint16Array(v2 * 3), ix = new Uint16Array(n2), c = new Uint8Array(n2 * 3);
used.forEach((v, i) => { for (let k = 0; k < 3; k++) q[k * v2 + i] = Q[k * V + v]; });
keep.forEach((t, j) => { for (let s = 0; s < 3; s++) { ix[j * 3 + s] = no.get(I[t * 3 + s]); for (let k = 0; k < 3; k++) c[k * n2 + j * 3 + s] = K[k * N + t * 3 + s]; } });
for (let s = 0; s < (b.sm || []).length; s += 2) { const a = b.sm[s], e = a + b.sm[s + 1]; b.sm[s] = keep.filter(t => t < a).length; b.sm[s + 1] = keep.filter(t => t >= a && t < e).length; }
if (b.w) b.w.r = b.w.r.map(r => r.map((d, i) => Math.min(d, r[r.length - 1 - i]))); // (and the foam round her: both sides as the clean one)
b.v = v2; b.t = keep.length; b.d = Buffer.concat([q, ix, c].map(a => Buffer.from(a.buffer))).toString('base64');
fs.writeFileSync(F, src.replace(m[1], () => JSON.stringify(b)));
console.log('taken away:', gone, 'triangles; left:', b.t);
