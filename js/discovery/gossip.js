// ---------- gossip: what people say about the other islands (the words are in data/lines.txt, gossip.*) ----------
// pick an island worth hearing about (one you haven't visited, close by), mark it on your chart, and return the line
function gossipLine(e) {
  const others = isles().filter(q => q !== e && !(e.o.big && q.o.big) && q.o.land !== false),
    r = Math.random;
  const pool = others.filter(
      q => !LOG.visited[q.o.name] && (typeof seaOpen !== 'function' || seaOpen(q.o.reg))
    ),
    list = (pool.length ? pool : others).sort(
      (a, b) => Math.hypot(a.o.x - e.o.x, a.o.z - e.o.z) - Math.hypot(b.o.x - e.o.x, b.o.z - e.o.z)
    );
  const q = list[Math.floor(r() * Math.min(3, list.length))];
  if (!q) return null;
  const dx = q.o.x - e.o.x,
    dz = q.o.z - e.o.z,
    V = {
      island: e.o.name,
      other: q.o.name,
      dir: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][
        Math.round(((Math.atan2(dx, -dz) / TAU + 1) % 1) * 8) % 8
      ]
    };
  // (only what is so: help where somebody lives and still wants it, a find or a chest that is still there, "nobody lives there" where nobody does)
  const F = foundOf(q),
    kinds = ['gossip.strange'];
  if (isleLife(q) === 'Abandoned') kinds.push('gossip.empty');
  if (isleLives(q) && !(LOG.qdone || []).includes(q.o.name)) kinds.push('gossip.help');
  if (!F[0]) kinds.push('gossip.find');
  if (isleBar(q) && !F[3]) kinds.push('gossip.chest');
  // (not the same kind of news as the last quay: "strange things wash up on..." three harbours running)
  const K = kinds.length > 1 ? kinds.filter(k => k !== gossipLine.last) : kinds,
    kind = K[Math.floor(r() * K.length)];
  gossipLine.last = kind;
  const t = lineFrom(kind, V) || lineFrom('gossip.strange', V);
  if (!t) return null;
  LOG.rumor[q.o.name] = 1;
  LOG.seen[q.o.name] = 1;
  saveLog();
  return t;
}
function gossipOnLand(e) {
  if (!e) return;
  HBR.first = !LOG.visited[e.o.name]; // (lines for a first visit: play/dialogue.js, lineCan)
  LOG.visited[e.o.name] = 1;
  saveLog();
  if (e.lab && e.lab.name && e.lab.name.life !== 'Inhabited') return; // nobody here to talk to
  const t = gossipLine(e);
  if (t) say(whoTalks(e, t), t); // (who lives where: people/residents.js)
}
