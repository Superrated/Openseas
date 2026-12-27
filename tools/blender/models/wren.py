"""Stage 9: his boat. Her lines are the ones she had (station, js/boat/boat-model.js: anything that asks how wide or high she is asks there), her colours are the player's: '@1' hull, '@2' stripe, '@3' bottom.
Everything here is drawn in the game's own places: x to starboard, y up, z towards the stern; G() turns that into Blender's. Parts keep the places they had, because sail, oars, lamp, helmsman and keepsakes hang on them."""
from kit import *
from small_lives import _pipe

def smooth(a, b, v): t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t
def G(p): return Vector((p[0], -p[2], p[1]))


def st(u):
    """half width, height of her side, depth, place along her"""
    b = 1.07 * (math.sin(math.pi / 2 * u / .55) ** .72 if 0 < u <= .55 else 0 if u <= 0 else 1 - .3 * smooth(.55, 1, u))
    return b, .8 + .62 * (1 - u) ** 2.2 + .2 * u ** 3, .86 * (1 - .8 * (1 - u) ** 3.2) * (1 - .22 * smooth(.65, 1, u)), -2.75 + 4.85 * u


def P(u, t, sd=1, out=0):
    """a point on the outside of the hull: t round (0 keel, 1 rail), out: how far off"""
    b, s, d, z = st(u); H = math.pi / 2; X = lambda q: b * max(0, math.sin(q * H)) ** .85; Y = lambda q: s - d * max(0, math.cos(q * H)) ** 1.25
    a, c = max(0, t - .02), min(1, t + .02); dx, dy = X(c) - X(a), Y(c) - Y(a); l = math.hypot(dx, dy) or 1
    return (sd * max(0, X(t) + dy / l * out), Y(t) - dx / l * out, z + .6 * (1 - u) ** 4 * (1 - t))


def half(u, y):
    """how wide she is inside at height y"""
    t = .98
    for _ in range(60):
        p = P(u, t, 1, -.07)
        if p[1] <= y: return p[0]
        t -= .016
    return 0


class Boat(Model):
    def __init__(s, seed): super().__init__(seed); s.edge = .5; s.wear = 1.16
    def g(s, rings, col, k=1.0, **o): s.loft([[G(p) for p in r] for r in rings], col, k, **o)
    def bar(s, L, w, col, h=None, n=4, up=(0, 1, 0), end=None, k=1.0, plane=0):
        """a timber along points; w: half width, h: half height"""
        Q = [Vector(p) for p in L]; R = []; h = h or w
        for i, p in enumerate(Q):
            d = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); a = d.cross(Vector(up)).normalized(); b = a.cross(d); f = 1 + ((end or 1) - 1) * i / (len(Q) - 1); m = math.sqrt(2) if n == 4 else 1
            R.append([p + a * math.cos(TAU * (j + .5) / n) * w * m * f + b * math.sin(TAU * (j + .5) / n) * h * m * f for j in range(n)])
        s.g(R, col, k, plane=plane, crisp=.5 if plane else 0)
    def blk(s, w, h, d, x, y, z, col, ry=0, plane=.05, k=1.0, rx=0, rz=0):
        with s.at(*G((x, y, z)), rz=ry, rx=rx, ry=rz): s.box(w, d, h, col, k, plane)
    def lathe(s, L, n, x, y, z, col, k=1.0, turn=.5, sq=1, axis=None, plane=0):
        """[(height, radius), ...] standing at x, y, z"""
        s.g([[(x + math.sin(TAU * (j + turn) / n) * r, y + h, z + math.cos(TAU * (j + turn) / n) * r * sq) for j in range(n)] for h, r in L], col, k, plane=plane, crisp=.5 if plane else 0, round=bool(plane))
    def flat(s, L, to, col, d, plane=0, k=1.0):
        """a flat shape [(a, b), ...] with thickness 2d: to(a, b, t) places it"""
        s.g([[to(a, b, -d) for a, b in L], [to(a, b, d) for a, b in L]], col, k, plane=plane)
    def rope(s, L, r, col='rope', twist=26, step=.05, n=6, dark='#b99d68', taper=1):
        """laid from three strands: you see them turn round each other"""
        L = [Vector(p) for p in L]; T = [0]
        for a, b in zip(L, L[1:]): T.append(T[-1] + (b - a).length)
        m = max(3, int(T[-1] / step)); Q = []
        for i in range(m + 1):
            d = T[-1] * i / m; k = max(0, min(len(L) - 2, next((q for q in range(len(T) - 1) if d <= T[q + 1] + 1e-9), len(L) - 2))); Q.append(L[k].lerp(L[k + 1], (d - T[k]) / max(1e-6, T[k + 1] - T[k])))
        R = [[p + (u * math.cos(a) + v * math.sin(a)) * r * (1.12 if j % 2 else .82) * (1 + (taper - 1) * i / m) for j in range(n) for a in [TAU * j / n + i * step * twist]] for i, (p, u, v, _) in enumerate(_pipe(Q, [1] * len(Q)))]
        s.g(R, lambda i, j: col if j % 2 else dark if (j // 2) % 3 == 0 else col)
    def coil(s, x, y, z, r, n, w=.03, tail=None, lean=.05):
        L = []
        for i in range(int(14 * n) + 1): a = TAU * i / 14; f = i / 14; L.append((x + math.sin(a) * (r - .012 * (f % 3) + .012 * math.sin(f * 5)), y + w + f * w * 1.55 + lean * r * math.sin(a), z + math.cos(a) * (r - .012 * (f % 2))))
        s.rope(L + (tail or []), w)


def anchor(M, x, y, s, z, d, col='gold'):
    """the one from his cap"""
    pl = lambda L: M.flat([(a * s, b * s) for a, b in L], lambda a, b, t: (x + a, y + b, z + t), col, d, .012)
    pl([(-.07, -.45), (.07, -.45), (.055, .36), (-.055, .36)]); pl([(-.29, .17), (.29, .17), (.29, .285), (-.29, .285)]); n = 8
    M.g([[(x + math.cos(TAU * j / n) * r * s, y + (.47 + math.sin(TAU * j / n) * r) * s, z + t) for r, t in ((.07, -d), (.17, -d), (.17, d), (.07, d))] for j in range(n + 1)], col, caps=False)
    for q in (-1, 1): pl([(0, -.6), (q * .24, -.5), (q * .43, -.24), (q * .3, -.2), (q * .19, -.35), (0, -.44)]); pl([(q * .49, -.2), (q * .23, -.17), (q * .45, .07)])


NS = 20; U = [i / NS for i in range(NS + 1)]; FY = .43
BANDS = [(0, .2, '@3'), (.2, .4, '@3'), (.4, .545, '@1'), (.545, .685, '@1'), (.685, .82, '@1'), (.82, 1, '@2')]


def body():
    M = Boat(23); bow, zb = st(0)[1], st(0)[3]; top = st(1)[1]; sz = st(1)[3]
    # ------------------------------------------------ her planks: each one laps over the one below, with a worn lower edge
    new = (2, -1, .58, .8)      # (one length of one plank is new: not painted yet)
    for sd in (-1, 1):
        for k, (a, b, col) in enumerate(BANDS):
            lap = lambda u: .05 * min(1, u * 9) if k else 0; e = .012
            def ring(u): f = lap(u); q = a + min(.03, (b - a) * .2); return [P(u, a, sd, f * .55), P(u, a + .008, sd, f), P(u, q, sd, f * .93 + e * .1), P(u, b, sd, e), P(u, b, sd, -.05), P(u, a, sd, -.05)]
            tone = (1, .97, 1.0, .965, 1.0, 1)[k]
            us = U if not (k == 3 and sd < 0) else [u for u in U if u <= .55] + [.565]
            pc = lambda i, j: f'{col}:{(.86, 1.1, 1, .7, .7, .7)[j] * tone:.2f}'
            M.g([ring(u) for u in us], pc)
            if k == 3 and sd < 0:
                M.g([ring(u) for u in (.57, .62, .68, .74, .79)], lambda i, j: ('woodM', '#dcae76', '#cc9a60', 'woodM', 'woodM', 'woodM')[j]); M.g([ring(u) for u in (.795, .85, .9, .95, 1)], pc)
                for u in (.585, .775):
                    for t in (.59, .645): p = P(u, t, sd, .05); M.blk(.03, .035, .035, *p, 'iron', plane=0)
        for a, b, c in ((.0, .3, 'woodM'), (.3, .52, 'wood'), (.52, .74, 'woodM'), (.74, 1, 'wood')):      # inside: bare wood
            M.g([[P(u, a, sd, -.06), P(u, b, sd, -.06), P(u, b, sd, -.075), P(u, a, sd, -.085)] for u in U[1:]], c)
        # ribs, bent in steam, and the stringer the benches lie on
        for i, u in enumerate((.345, .425, .505, .585, .665, .82, .9, .965)):
            L = [P(u, t, sd, -.105) for t in (.4, .52, .64, .76, .88, .985)]; M.bar(L, .036, 'dark', .03, up=(0, 0, 1))
        M.bar([(sd * (half(u, st(u)[1] - .36) - .035), st(u)[1] - .36, st(u)[3]) for u in (.32, .4, .5, .6, .7, .8, .9, .99)], .03, 'darkL', .045)
    # ------------------------------------------------ the rail: thick, a little uneven, and polished where he leans
    for sd in (-1, 1):
        R = []; r = random.Random(4 + sd)
        for i, u in enumerate(U):
            x, y, z = P(u, 1, 1); j = r.uniform(-.006, .006); f = .55 if i == 0 else .85 if i == 1 else 1
            R.append([(sd * (x * (1 if i else 0) + a * f + (.02 if i == 0 else 0)), y + b + j, z + (.02 if i == 0 else 0)) for a, b in ((.082, -.065), (.1, -.03), (.1, .035), (.075, .066), (.052, .078), (-.058, .078), (-.088, .062), (-.1, .03), (-.09, -.065))])
        worn = lambda i: .66 < U[i] < .86
        M.g(R, lambda i, j: ('#a8794f' if worn(i) and j in (3, 4, 5) else ('dark', 'dark', '#7d5639', '#91664a', '#87603f', '#7d5639', 'dark', 'dark', 'dark')[j]))
        for u in (.3, .56, .8):          # scarfed and pegged
            b, s, _, z = st(u); M.blk(.05, .02, .05, sd * b, s + .076, z, '#4d3323', plane=.02)
    # ------------------------------------------------ keel, stem and stem head with its brass cap
    L = [(0, bow + .1, zb - .13), (0, bow - .02, zb - .11)] + [(0, P(0, t)[1], P(0, t)[2] - .035) for t in (.85, .65, .45, .25, 0)] + [(0, P(u, 0)[1] - .05, P(u, 0)[2]) for u in (.1, .25, .45, .7, 1)]
    M.bar(L, .078, 'dark', .095, up=(1, 0, 0), end=.78); M.blk(.23, .15, .22, 0, bow + .0, zb - .115, 'darkL', plane=.05); M.lathe([(0, .125), (.018, .145), (.045, .145), (.066, .118), (.085, .045)], 8, 0, bow + .075, zb - .115, 'gold', turn=.5)
    # ------------------------------------------------ the floor: loose boards on bearers; the foredeck
    us = [.325, .37, .42, .52, .64, .76, .88, .995]; W = [half(u, FY) - .025 for u in us]; Z = [st(u)[3] for u in us]; nb = 7
    M.g([[(-w, FY - .05, z), (w, FY - .05, z), (w, FY - .06, z), (-w, FY - .06, z)] for w, z in zip(W, Z)], '#4d3323')
    for b in range(nb):
        f = lambda q: -1 + 2 * q / nb; g_ = .012; a = 1 if b in (2, 5) else 0; h = FY + (.006 if b % 2 else 0)
        M.g([[(w * f(b) + g_, h - .008, z), (w * f(b) + g_ + .012, h, z), (w * f(b + 1) - g_ - .012, h, z), (w * f(b + 1) - g_, h - .008, z), (w * f(b + 1) - g_, h - .045, z), (w * f(b) + g_, h - .045, z)] for w, z in list(zip(W, Z))[a:]], lambda i, j, b=b: ('#e0b27a' if j in (0, 2) else ('woodL', 'wood', '#c08a54')[b * 5 % 3]) if j < 3 else 'dark', k=.94 + .05 * (b * 3 % 4) / 3)
    fu = [.02, .07, .14, .21, .285]
    for b in range(6):
        f = lambda q: -.97 + 1.94 * q / 6; c = ('woodL', 'wood', '#c08a54')[b * 2 % 3]
        M.g([[(st(u)[0] * f(b) + .008, st(u)[1] - .01, st(u)[3]), (st(u)[0] * f(b + 1) - .008, st(u)[1] - .01, st(u)[3]), (st(u)[0] * f(b + 1) - .008, st(u)[1] - .05, st(u)[3]), (st(u)[0] * f(b) + .008, st(u)[1] - .05, st(u)[3])] for u in fu], c)
    b, s, _, z = st(.285); E = half(.33, FY) - .05; zz = st(.33)[3]
    for i in range(5):                # the bulkhead under it, with a locker door
        f = lambda q: -1 + 2 * q / 5; M.g([[(b * .93 * f(i) + .008, s - .03, z), (b * .93 * f(i + 1) - .008, s - .03, z), (b * .93 * f(i + 1) - .008, s - .03, z - .04), (b * .93 * f(i) + .008, s - .03, z - .04)], [(E * f(i) + .008, FY - .04, zz), (E * f(i + 1) - .008, FY - .04, zz), (E * f(i + 1) - .008, FY - .04, zz - .04), (E * f(i) + .008, FY - .04, zz - .04)]], 'woodM', k=.95 + .08 * (i % 2))
    M.bar([(-b * .96, s + .0, z), (0, s + .045, z), (b * .96, s + .0, z)], .05, 'dark', .055, up=(0, 0, 1), plane=.03)
    # the post that holds the heel of the bowsprit
    M.blk(.17, .4, .15, 0, bow - .12, zb + .52, 'darkL', plane=.05); M.bar([(-.2, bow + .0, zb + .6), (.2, bow + .0, zb + .6)], .03, 'dark', n=6)
    # ------------------------------------------------ the benches, on knees
    for u in (.464, .74):
        b, s, _, z = st(u); y = s - .27; w = half(u, y)
        for q, d in ((-.105, .2), (.105, .2)): M.blk(2 * w + .05, .085, d - .015, 0, y, z + q, 'woodL' if q < 0 else '#c9945a', plane=.05)
        for sd in (-1, 1): M.hull([G((sd * (w - x), y - h, z + e)) for x, h in ((.02, .05), (.3, .05), (.24, .1), (w - half(u, y - .25) + .06, .25), (w - half(u, y - .25) + .0, .25)) for e in (-.05, .05)], 'dark', plane=.03)
    # his cushion, in the colours of the fenders, flattened where he sits
    b, s, _, z = st(.74); y = s - .225; x0, x1 = -.62, .3; n = 9
    M.g([[(lerp(x0, x1, i / n), y + h * (1 - .3 * math.sin(math.pi * i / n)) * (.55 if i in (0, n) else 1), z + d * (.9 if i in (0, n) else 1)) for d, h in ((-.19, .03), (-.17, .09), (0, .105), (.17, .09), (.19, .03), (.16, .0), (-.16, .0))] for i in range(n + 1)], lambda i, j: 'navy' if i % 3 == 1 else '#e2d6c0')
    # ------------------------------------------------ the stern: boards, his anchors, the rudder
    zs = P(1, 0)[2]; H = lambda y: next(P(1, t / 100, 1, .02)[0] for t in range(101) if P(1, t / 100, 1, .02)[1] >= y - 1e-6) if y <= top else .72; y0 = P(1, 0)[1]
    lv = [y0 + .004, y0 + .1, y0 + .2, y0 + .3, top - .28, top - .14, top - .001]; lv = [y0 + .004, y0 + .14, y0 + .3, y0 + .44, top - .02]
    for i, (a, c) in enumerate(zip(lv, lv[1:])):
        g_ = .005; m = 3; R = [(H(lerp(a + g_, c - g_, q / m)), lerp(a + g_, c - g_, q / m)) for q in range(m + 1)]
        ring = [(x, y) for x, y in R] + ([(.72, top + .005), (.42, top + .1), (0, top + .165), (-.42, top + .1), (-.72, top + .005)] if i == len(lv) - 2 else []) + [(-x, y) for x, y in R[::-1]]
        M.flat(ring, lambda x, y, t: (x, y, zs + .01 + t), ('wood', '#c48c55', '#b98049', '#cb935b')[i], .06, .03, k=.97 + .05 * (i % 2))
    cr = [(-.77, top - .0), (-.42, top + .115), (0, top + .18), (.42, top + .115), (.77, top - .0)]; M.g([[(x, y + a, zs + .01 + c) for a, c in ((-.02, -.09), (.035, -.09), (.05, -.06), (.05, .06), (.035, .09), (-.02, .09))] for x, y in cr], lambda i, j: '#7d5639' if j in (1, 2, 3) else 'dark')
    y = top - .1; z = zs + .115
    for q in (-1, 1): M.blk(.36, .25, .06, q * .285, y, z - .012, 'navy', plane=.045, rz=q * -.015); anchor(M, q * .285, y - .004, .2, z + .028, .015)
    zr = zs + .1; fl = lambda L, c, d, k=1: M.flat(L, lambda a, b, t: (t, b, zr + .06 + a), c, d, .03, k=k)
    fl([(0, top + .07), (.15, top + .03), (.19, top - .3), (.0, top - .32)], 'darkL', .062); fl([(0, top - .3), (.2, top - .28), (.31, y0 + .07), (0, y0 + .05)], 'woodM', .046); fl([(0, y0 + .06), (.3, y0 + .08), (.445, y0 - .25), (.4, y0 - .62), (0, y0 - .62)], 'woodM', .046, .93)
    for yy, w in ((top - .34, .24), (y0 - .08, .36)): M.blk(.115, .05, w, 0, yy, zr + .04 + w / 2, 'iron', plane=.03); M.lathe([(-.05, .035), (.05, .035)], 7, 0, yy, zr + .03, 'iron')
    # ------------------------------------------------ what lies in her
    x, z = -.27, -1.0; n = 12; pr = [(0, .148), (.07, .18), (.14, .198), (.22, .205), (.3, .198), (.37, .18), (.44, .148)]
    M.g([[(x + math.sin(TAU * (j + .5) / n) * r, FY + h, z + math.cos(TAU * (j + .5) / n) * r) for j in range(n)] for h, r in pr[:-1]] + [[(x + math.sin(TAU * (j + .5) / n) * r, FY + h, z + math.cos(TAU * (j + .5) / n) * r) for j in range(n)] for h, r in ((.44, .15), (.44, .128), (.415, .126))], lambda i, j: 'dark' if i == 7 else ('wood', '#bd8550', '#a87040')[j * 5 % 3])
    for h in (.07, .3): M.lathe([(h, .182 if h < .2 else .1985), (h + .004, .194 if h < .2 else .21), (h + .042, .204 if h < .2 else .2), (h + .046, .19)], n, x, FY, z, 'iron')
    M.lathe([(.02, .012), (.03, .022), (.05, .022), (.06, .012)], 6, x + .06, FY + .412, z, '#6b4830')      # the bung
    x, z, s_ = .21, -1.0, .34; sn, cs = math.sin(.18), math.cos(.18); at = lambda a, b: (x + a * cs + b * sn, z - a * sn + b * cs)
    M.blk(s_ - .03, .27, s_ - .03, x, FY + .15, z, '#6e4a2f', .18, .0)
    for sd in range(4):                  # slats all round, and corner posts
        ry = .18 + sd * math.pi / 2; dx, dz = math.sin(ry) * s_ / 2, math.cos(ry) * s_ / 2
        for h, c in ((.055, 'woodL'), (.155, 'wood'), (.255, 'woodL')): M.blk(s_ - .01, .083, .026, x + dx, FY + h, z + dz, c, ry + (.02 if h == .155 and sd == 0 else 0), .035)
    for a in (-1, 1):
        for b in (-1, 1): p = at(a * s_ / 2, b * s_ / 2); M.blk(.05, .32, .05, p[0], FY + .16, p[1], 'woodM', .18, .035)
    for i in range(3): p = at(0, (i - 1) * .112); M.blk(s_ + .05, .03, .1, p[0], FY + .325, p[1], ('woodL', 'wood', 'woodL')[i], .18 + (.05 if i == 2 else 0), .035)
    # ropes
    zz = st(.17)[3]; M.coil(.03, st(.17)[1] - .015, zz, .17, 3.4, .024, [(.12, st(.17)[1] + .06, zz + .05), (.1, bow - .03, zb + .57)])
    M.coil(-.34, FY + .01, 1.52, .165, 4.3, .026, [(-.5, FY + .06, 1.62), (-.56, FY + .1, 1.42)])
    # fenders: canvas, stuffed, a splice at the top
    for sd in (-1, 1):
        for u in (.42, .82):
            b, s, _, z = st(u); x = sd * (b + .17); y = s - .36; t = .06 * sd
            M.lathe([(-.215, .03), (-.195, .068), (-.15, .094), (-.055, .1), (-.05, .1), (.03, .1), (.035, .1), (.115, .093), (.155, .066), (.175, .03)], 10, x, y, z, 'cream'); M.lathe([(-.05, .095), (-.048, .1045), (.028, .1045), (.03, .095)], 10, x, y, z, 'navy'); M.lathe([(.16, .03), (.17, .036), (.2, .034), (.21, .02)], 7, x, y, z, 'ropeD')
            M.rope([(x, y + .19, z), (x - sd * .03, y + .3, z), (sd * (b + .11), s + .02, z), (sd * (b + .03), s + .09, z), (sd * (b - .06), s + .085, z)], .016, '#6b5641', 40, .04, dark='#4a3a2c')
    # his tin mug, on a hook under the rail beside him
    b, s, _, z = st(.86); x = b - .2; y = s - .19; M.lathe([(-.055, .046), (-.05, .052), (.045, .055)], 9, x, y, z, 'cream'); M.lathe([(.043, .056), (.046, .06), (.056, .06), (.058, .05), (.04, .046), (-.03, .044)], 9, x, y, z, 'blue'); M.bar([(x - .05, y + .03, z), (x - .095, y + .02, z), (x - .095, y - .025, z), (x - .05, y - .035, z)], .009, 'cream', n=5, up=(0, 0, 1)); M.bar([(x - .085, y + .03, z), (x - .07, y + .1, z), (x + .07, y + .12, z)], .009, 'iron', n=4, up=(0, 0, 1))
    return M.finish('wren hull', shade=.5, reach=.42, rays=72, wet=(-.14, .16), rise=(1.0, 1.08))


def mast():
    """mast, bowsprit and lantern: a mesh of its own (the ship at the end of the story keeps this rig and loses the hull)"""
    M = Boat(17); mz = -.5; bow, zb, top, zs = st(0)[1], st(0)[3], st(1)[1], P(1, 0)[2]
    bend = lambda y: .035 * math.sin((y - .3) / 6.56 * math.pi) * (1 if y < 6 else 1)      # (a tree once: not quite straight)
    ys = [.3, .8, 1.3, 2.2, 3.2, 4.2, 5.2, 6.1, 6.86]; n = 10
    M.g([[(math.sin(TAU * (j + .5) / n) * r, y, mz + bend(y) * .8 - .0 + math.cos(TAU * (j + .5) / n) * r) for j in range(n)] for y in ys for r in [lerp(.138, .062, (y - .3) / 6.56)]], lambda i, j: ('dark', '#73503a', 'dark', '#664430', 'dark')[j % 5])
    at = lambda y: mz + bend(y) * .8
    for y, r, c in ((.84, .152, 'iron'), (1.13, .14, 'iron'), (5.55, .083, 'iron'), (6.5, .078, 'iron')): M.lathe([(0, r - .02), (.004, r), (.055, r), (.059, r - .02)], n, 0, y, at(y), c)
    M.lathe([(0, .15), (.02, .2), (.07, .2), (.1, .15)], n, 0, FY - .01, mz, 'darkL')     # the partner on the floor
    M.lathe([(0, .055), (.02, .1), (.05, .128), (.1, .133), (.15, .11), (.19, .06), (.205, .015)], 9, 0, 6.84, at(6.84), 'gold')
    for q, y in ((1, .98), (-1, .98)):     # cleats at the foot, with the halyards made fast and hung up
        x = q * .15; M.blk(.05, .05, .04, x - q * .01, y, mz + .02, 'woodL', plane=.02); M.bar([(x + q * .02, y - .1, mz + .02), (x + q * .035, y, mz + .02), (x + q * .02, y + .1, mz + .02)], .018, 'woodL', n=6, up=(0, 0, 1))
        for i, (h, w, d) in enumerate(((.26, .05, .0), (.21, .036, .022))): M.rope([(x + q * (.035 + d) , y + .03, mz + .02 + w * .5), (x + q * (.05 + d), y - h * .5, mz + .02 + w * 1.5), (x + q * (.045 + d), y - h, mz + .02 + w * .8), (x + q * (.045 + d), y - h, mz + .02 - w * .8), (x + q * (.05 + d), y - h * .5, mz + .02 - w * 1.5), (x + q * (.035 + d), y + .03, mz + .02 - w * .5)], .015, step=.055, twist=30)
        M.bar([(x + q * .01, y, mz + .04), (q * .1, 3.4, at(3.4) + .02), (q * .062, 6.42, at(6.4) + .02)], .009, 'rope', n=4)
    sy = bow + .12; s0, s1 = (0, sy - .02, zb + .56), (0, sy + .24, zb - 1.2)
    n = 9; L = [s0, (0, sy + .02, zb + .1), (0, sy + .1, zb - .35), (0, sy + .175, zb - .8), s1]; M.bar(L, .088, 'dark', n=n, end=.6)
    for q in range(4): z = zb + .13 + q * .042; y = sy + .02; M.lathe([(-.0, 0), (0, 0)], 3, 0, -9, 0, 'rope') if 0 else M.g([[(math.sin(a) * .115, y - .012 + math.cos(a) * .125, z + e * .02) for a in [TAU * j / 9 for j in range(9)]] for e in (-1, 1)], 'rope', k=1 - .08 * (q % 2))
    M.g([[(math.sin(a) * r, s1[1] - .01 + math.cos(a) * r, s1[2] + d) for a in [TAU * j / 8 for j in range(8)]] for r, d in ((.05, .1), (.066, .095), (.066, .04), (.05, .035))], 'iron'); M.g([[(math.sin(a) * r, s1[1] + math.cos(a) * r, s1[2] + d) for a in [TAU * j / 8 for j in range(8)]] for r, d in ((.05, .0), (.058, -.02), (.045, -.05), (.012, -.062))], 'gold')
    q = P(0, .4); M.rope([(0, s1[1] - .05, s1[2] + .06), (0, q[1], q[2] - .09)], .015, '#6b5641', 40, .06, dark='#4a3a2c')     # holds the bowsprit down
    # the lantern on the starboard quarter: an iron arm that swings out and up
    lx, lz, ly = .6, zs + .27, top + .5
    M.bar([(lx, top - .24, zs + .06), (lx, top - .14, zs + .1), (lx, top - .02, lz - .04), (lx, top + .1, lz), (lx, ly - .2, lz)], .032, 'iron', n=6, up=(1, 0, 0), end=.9); M.blk(.12, .14, .03, lx, top - .19, zs + .075, 'iron', plane=.03)
    M.lathe([(-.215, .05), (-.2, .09), (-.18, .125), (-.15, .13), (-.14, .118), (-.128, .09)], 8, lx, ly, lz, 'gold'); M.lathe([(.125, .1), (.135, .142), (.155, .146), (.17, .13), (.225, .07), (.25, .052), (.262, .056), (.275, .05), (.29, .02)], 8, lx, ly, lz, 'gold')
    for i in range(4): a = TAU * (i + .5) / 4; M.bar([(lx + math.sin(a) * .11, ly - .145, lz + math.cos(a) * .11), (lx + math.sin(a) * .122, ly, lz + math.cos(a) * .122), (lx + math.sin(a) * .11, ly + .14, lz + math.cos(a) * .11)], .0115, 'iron', n=4)
    M.g([[(lx + math.cos(a) * .045, ly + .315 + math.sin(a) * .045 + e[0], lz + e[1]) for e in ((0, -.009), (.009, 0), (0, .009), (-.009, 0))] for a in [TAU * j / 8 for j in range(9)]], 'iron', caps=False)
    return M.finish('wren mast', shade=.5, reach=.3, rays=64, wet=None, rise=(.95, 1.05))


def boom():
    """jaws that hold the mast, two bands, a worn end"""
    M = Boat(5); n = 9; L = [(0, 1.0, z) for z in (.1, .5, 1.3, 2.1, 2.68)]
    M.g([[(math.sin(TAU * (j + .5) / n) * r, 1 + math.cos(TAU * (j + .5) / n) * r, z) for j in range(n)] for z, r in ((.08, .06), (.5, .074), (1.3, .083), (2.1, .074), (2.68, .058))], lambda i, j: ('darkL', '#8d6444', 'darkL')[j % 3])
    for q in (-1, 1): M.hull([G((q * x, 1 + y, z)) for x, z in ((.05, .34), (.085, .3), (.165, .04), (.175, -.14), (.14, -.16), (.135, .02), (.05, .14)) for y in (-.045, .045)], 'woodM', plane=.03)
    B_ = lambda z, w, r, c, k=1: M.g([[(math.sin(TAU * (j + .5) / n) * q, 1 + math.cos(TAU * (j + .5) / n) * q, z + d) for j in range(n)] for q, d in ((r - .02, -w), (r, -w * .9), (r, w * .9), (r - .02, w))], c, k)
    B_(.24, .035, .092, 'iron'); B_(.36, .02, .088, 'iron')
    for i in range(5): B_(2.17 + i * .032, .0165, .09, 'rope', 1 - .08 * (i % 2))
    for i in range(3): B_(1.18 + i * .032, .0165, .098, 'rope', 1 - .08 * (i % 2))
    B_(2.46, .02, .078, 'iron'); M.g([[(math.sin(TAU * j / n) * r, 1 + math.cos(TAU * j / n) * r, z) for j in range(n)] for z, r in ((2.62, .06), (2.63, .08), (2.68, .088), (2.73, .082), (2.76, .05), (2.77, .015))], 'gold')
    for z in (2.24, 1.21): M.bar([(-.03, .92, z), (-.03, .86, z), (.03, .86, z), (.03, .92, z)], .012, 'iron', n=4, up=(0, 0, 1))
    return M.finish('wren boom', shade=.45, reach=.2, rays=64, wet=None, rise=(1, 1))


def blade(M, to, sd=1):
    """a long spoon, thin at the edges, its end painted"""
    ab = [(-.5, .032, .032), (-.6, .06, .026), (-.72, .088, .02), (-.93, .096, .016), (-.935, .0965, .0165), (-1.1, .092, .014), (-1.18, .066, .012), (-1.215, .02, .008)]
    M.g([[to(a, -w, 0), to(a, -w * .4, -h), to(a, w * .4, -h), to(a, w, 0), to(a, w * .4, h), to(a, -w * .4, h)] for a, w, h in ab], lambda i, j: 'cream' if i > 3 else 'woodL')


def oars():
    M = Boat(7); y = st(.464)[1] - .17
    for sd in (-1, 1):
        M.g([[(sd * (.72 - .1 * f) + math.sin(TAU * (j + .5) / 8) * r, y + .01 * f + math.cos(TAU * (j + .5) / 8) * r, lerp(1.4, -.52, f)) for j in range(8)] for f, r in ((0, .026), (.01, .036), (.11, .036), (.115, .028), (.13, .033), (.45, .037), (1, .032))], lambda i, j: '#8d6444' if i < 3 else ('woodL', '#c9945a')[j % 2])
        blade(M, lambda a, b, t: (sd * (.62 + (a + .55) * .05) + b, y + .012 + t, a)); M.g([[(sd * .665 + math.sin(TAU * j / 8) * .043, y + .004 + math.cos(TAU * j / 8) * .043, z) for j in range(8)] for z in (.3, .44)], '#6b4830')
    return M.finish('wren oars', shade=.4, reach=.2, rays=56, wet=None, rise=(1, 1))


def oar(s):
    def f():
        M = Boat(8); M.g([[(s * x, math.sin(TAU * (j + .5) / 8) * r, math.cos(TAU * (j + .5) / 8) * r) for j in range(8)] for x, r in ((-.3, .026), (-.29, .036), (-.1, .036), (-.095, .04), (.7, .04), (1.67, .032))], ('woodL'))
        M.g([[(s * x, math.sin(TAU * j / 8) * r, math.cos(TAU * j / 8) * r) for j in range(8)] for x, r in ((-.07, .045), (-.06, .056), (.1, .056), (.11, .045))], '#6b4830'); blade(M, lambda a, b, t: (s * (1.15 - a), t, b)); return M.finish('wren oar', shade=.4, reach=.2, rays=56, wet=None, rise=(1, 1))
    return f


def tiller():
    """bent like an arm, polished by a hand; the grip wound with cord"""
    M = Boat(9); L = [(.14, 0, .045, .06), (0, .0, .045, .062), (-.25, .035, .042, .052), (-.55, .05, .036, .044), (-.85, .035, .033, .036), (-.93, .03, .033, .034), (-1.12, .02, .036, .036), (-1.17, .018, .042, .042), (-1.21, .017, .036, .036), (-1.23, .017, .016, .016)]
    M.g([[(math.sin(TAU * (j + .5) / 8) * w, y + math.cos(TAU * (j + .5) / 8) * h, z) for j in range(8)] for z, y, w, h in L], lambda i, j: 'gold' if i > 5 else ('#8d6444', 'darkL')[j % 2] if i != 5 else '#6b4830')
    for i in range(6): z = -.94 - i * .028; M.g([[(math.sin(TAU * j / 8) * .042, .028 + math.cos(TAU * j / 8) * .042, z + e) for j in range(8)] for e in (-.013, .013)], 'rope', k=1 - .1 * (i % 2))
    return M.finish('wren tiller', shade=.4, reach=.2, rays=56, wet=None, rise=(1, 1))


def roll():
    """cloth rolled up on the boom, tied with its own reef points"""
    M = Boat(12); n = 9; R = [(.14, .05), (.2, .09), (.42, .108), (.47, .088), (.52, .112), (.9, .118), (.95, .092), (1.0, .118), (1.4, .11), (1.45, .086), (1.5, .108), (1.9, .092), (1.95, .072), (2.0, .086), (2.3, .06), (2.34, .03)]
    M.g([[(math.sin(TAU * (j + i * .12) / n) * r, math.cos(TAU * (j + i * .12) / n) * r + .01 * math.sin(i), z) for j in range(n)] for i, (z, r) in enumerate(R)], lambda i, j: ('#f1e8d4', '#e6dac0', '#efe5cf')[(j + i // 4) % 3])
    for z, r in ((.47, .097), (.95, .101), (1.45, .095), (1.95, .081)): M.g([[(math.sin(TAU * j / n) * r, math.cos(TAU * j / n) * r, z + e) for j in range(n)] for e in (-.02, .02)], '#6b4830'); M.hull([G((x, -r - .0 + y, z + d)) for x, y, d in ((-.02, .02, 0), (.02, .02, 0), (-.05, -.07, .03), (-.03, -.08, .02), (.05, -.07, -.02), (.03, -.08, -.03))], '#6b4830')
    return M.finish('wren roll', shade=.45, reach=.12, rays=56, wet=None, rise=(1, 1))


MODELS = {'wren hull': ('hero', body, 0), 'wren mast': ('hero', mast, 0), 'wren boom': ('prop', boom, 0), 'wren oars': ('prop', oars, 0), 'wren oar0': ('prop', oar(-1), 0), 'wren oar1': ('prop', oar(1), 0), 'wren tiller': ('prop', tiller, 0), 'wren roll': ('prop', roll, 0)}
LEVELS = {k: None for k in MODELS}
