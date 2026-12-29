// The version for strangers: the game without the workshop.   node tools/release/build.js [folder]   (default tests/out/release)
// Out go the editor, DEV, the Event Lab, the recorder, the listening round, the model swapper's panel and everything they keep in the browser.
// The scripts travel in a few packs instead of two hundred files (much quicker on a phone); each still runs by itself, in the same order.
//   --loose  leaves them as separate files (for the robot: tests/voyage.js)
// Every script that is left out must be answered in stand-ins.js, or not be missed: `node release.js` in tests/ checks that.
const fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '../..'),
  out = path.resolve(process.argv.slice(2).find(a => a[0] !== '-') || path.join(root, 'tests/out/release'));
const OUT = ['play/dev.js', 'editor/editor.js', 'play/event-lab.js', 'play/dev-story.js', 'play/dev-opinion.js', 'play/shapes-dev.js', 'audio/listen.js', 'play/perf-rec.js'];
if (out === root || root.startsWith(out + path.sep)) throw new Error('not over the game itself');
fs.rmSync(out, { recursive: true, force: true });
for (const d of ['css', 'js', 'data', 'lib', 'index.html']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true, filter: f => !/README\.md$/.test(f) });
for (const d of ['loaders', 'utils']) fs.rmSync(path.join(out, 'lib/three', d), { recursive: true, force: true }); // (only for models from outside)
for (const f of OUT) fs.unlinkSync(path.join(out, 'js', f));
fs.copyFileSync(path.join(__dirname, 'stand-ins.js'), path.join(out, 'js/core/stand-ins.js'));
let h = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const cut = (re, by = '') => {
  if (!re.test(h)) throw new Error('index.html changed: ' + re);
  h = h.replace(re, by);
};
for (const f of OUT) cut(new RegExp('"' + f + '", ?'), f === OUT[0] ? '"core/stand-ins.js", ' : '');
cut(/<div id="ed">[\s\S]*?\n<\/div>\n/); // the editor's panel
cut(/<button class="rb" id="bEdit">Edit<\/button>\n/);
cut(/const FILES=/, 'window.OPEN_SEA_RELEASE=true;\nconst FILES=');
if (!process.argv.includes('--loose')) {
  const F = JSON.parse(h.match(/const FILES=(\[[\s\S]*?\])/)[1]),
    packs = [[]];
  let size = 0;
  for (const f of F) {
    const src = fs.readFileSync(path.join(out, 'js', f), 'utf8');
    if (size > 0 && size + src.length > 1.2e6) packs.push([]), (size = 0);
    packs[packs.length - 1].push([f, src]);
    size += src.length;
  }
  fs.rmSync(path.join(out, 'js'), { recursive: true });
  fs.mkdirSync(path.join(out, 'pack'));
  packs.forEach((p, i) => fs.writeFileSync(path.join(out, 'pack', i + 1 + '.json'), JSON.stringify(p)));
  cut(/const FILES=\[[\s\S]*?\];?/, 'const PACKS=' + packs.length + ';');
  cut(/\{ let n=0; const bar=[\s\S]*?\n<\/script>/, `{ let n=0; const bar=document.getElementById('bootBar'), show=k=>{ if(bar) bar.style.width=Math.round(70*k)+'%'; };
  let P; try { P=await Promise.all(Array.from({length:PACKS},(_,i)=>fetch('pack/'+(i+1)+'.json',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw new Error('pack '+(i+1)); return r.json(); }).then(p=>{ show(++n/PACKS*.6); return p; }))); }
  catch(e){ sorry('A piece of the sea did not arrive. Check your connection and open the page again.'); throw e; }
  for(const [i,p] of P.entries()){ await new Promise(r=>setTimeout(r)); for(const [f,src] of p){ const el=document.createElement('script'); el.textContent=src+'\\n//# sourceURL=js/'+f; document.body.append(el); el.remove(); } show(.6+.4*(i+1)/PACKS); } }
</script>`);
}
fs.writeFileSync(path.join(out, 'index.html'), h);
const all = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(path.join(d, f.name)) : all.push(path.join(d, f.name));
})(out);
console.log(out, all.length, 'files', (all.reduce((a, f) => a + fs.statSync(f).size, 0) / 1e6).toFixed(1), 'MB', h.match(/v\d+\.\d+/)[0]);
