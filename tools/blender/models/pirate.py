"""Stage 9: the pirate sloop he can buy, laid over his own boat (js/boat/pirate-gear.js puts it on and takes it off). What he knew her by is all here: black boards with ports, four guns, the gilt stern, the kraken's arm, the nest, the chest that won't close, the parrot, and his hat and patch."""
from wren import *
from cast import *
from small_lives import _pipe
from wren import G, P, st      # (cast has a P of its own)

BK, BL, RD, RL, AU, BN = '#34303a', '#484252', '#97321f', '#b03c28', '#e2ac40', '#d8cba8'
zAt = lambda z: max(0, min(1, (z + 2.75) / 4.85)); PORTS = (-.52, .56)


class Gear(Boat):
    def turned_(M, L, n, x, y, z, col, **o): M.lathe(L, n, x, y, z, col, **o)
    @contextlib.contextmanager
    def put(M, x=0, y=0, z=0, ry=0, rx=0, s=1):
        """placed() of the game: turned about y first, then about x"""
        k = M.M; g = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); L = Matrix.Translation((x, y, z)) @ Euler((0, ry, 0)).to_matrix().to_4x4() @ Euler((rx, 0, 0)).to_matrix().to_4x4() @ Matrix.Scale(s, 4)
        M.M = k @ g @ L @ g.inverted(); yield; M.M = k


def cutlass(M, to, d, s=1):
    """from the pommel (0, 0) to its point; to(a, b, t)"""
    f = lambda L, c, e: M.flat([(a * s, b) for a, b in L], lambda a, b, t: to(a, b, t), c, e, .012)
    f([(-.05, .2), (.05, .2), (.095, .5), (.1, .8), (.03, 1.02), (-.05, 1.16), (-.03, .85), (-.035, .5)], BN, d); f([(-.036, 0), (.036, 0), (.03, .2), (-.03, .2)], 'dark', d * 1.5); f([(-.14, .165), (.14, .165), (.15, .24), (-.15, .24)], AU, d * 1.8); f([(-.05, -.05), (.05, -.05), (.05, .02), (-.05, .02)], AU, d * 1.9)


def aboard():
    M = Gear(41); T = st(1)[1]; z = 2.3; r = random.Random(9)
    # the bulwark: short boards of uneven height, split at the top, open where the guns look out
    for sd in (-1, 1):
        B0 = (-1.5, -1.18, -.86, -.72, -.32, .02, .36, .76, 1.06, 1.38, 1.7, 2.02); HH = (.2, .3, .24, 0, .27, .32, 0, .25, .33, .26, .36)
        for i, h in enumerate(HH):
            if not h: continue
            m = 3; q = [lerp(B0[i] + .012, B0[i + 1] - .012, j / m) for j in range(m + 1)]; t = .02 * sd; c = RD if i in (1, 8) else (BL, BK)[i % 2]
            top = [h + t - t * 2.6 * j / m + r.uniform(-.018, .018) for j in range(m + 1)]
            M.g([[(sd * (st(zAt(a))[0] + x), st(zAt(a))[1] + y, a) for x, y in ((.07, .05), (.12, hh * .55), (.118, hh - .02), (.095, hh + .01), (.06, hh + .005), (.045, hh - .02), (.03, hh * .5), (-.005, .05))] for a, hh in zip(q, top)], c, plane=0)
            for a in (q[0] + .04, q[-1] - .04): b, s, *_ = st(zAt(a)); M.blk(.03, .035, .035, sd * (b + .112), s + h * .42, a, 'iron', plane=0)
        for zz in PORTS:
            for e in (-1, 1): b, s, *_ = st(zAt(zz + e * .2)); M.blk(.14, .38, .085, sd * (b + .05), s + .2, zz + e * .2, RD, plane=.06, rz=sd * -.12)
            b, s, *_ = st(zAt(zz)); M.blk(.12, .05, .42, sd * (b + .04), s + .085, zz, RL, plane=.05)
        b, s, *_ = st(zAt(-1.7)); M.blk(.05, .22, .15, sd * (b + .09), s - .15, -1.7, 'iron', sd * .42, plane=.04)
        M.g([[(sd * (b + .125 + .012 * math.sin(a * 2)), s - .22 + math.sin(a) * q, -1.7 + math.cos(a) * q * .9) for q in (.055, .085)] + [(sd * (b + .15), s - .22 + math.sin(a) * q, -1.7 + math.cos(a) * q * .9) for q in (.085, .055)] for a in [TAU * j / 9 for j in range(10)]], 'iron', caps=False)
    # the stern: a carved board, red in a gilt frame, his anchor over two cutlasses. On both faces: he looks at it all day
    bd = [(-.7, -.2), (.7, -.2), (.76, .02), (.77, .2), (.66, .35), (.52, .33), (.4, .38), (.24, .53), (.1, .57), (0, .63), (-.1, .57), (-.24, .53), (-.4, .38), (-.52, .33), (-.66, .35), (-.77, .2), (-.76, .02)]
    M.flat(bd, lambda a, b, t: (a, T + b, z + t), AU, .034, .05); M.flat(bd, lambda a, b, t: (a * .945, T + .17 + (b - .17) * .93, z + t), BK, .042, .02); M.flat(bd, lambda a, b, t: (a * .87, T + .17 + (b - .17) * .82, z + t), RD, .05, .02)
    for f in (-1, 1):
        for s in (-1, 1): a = s * 1.0; cutlass(M, lambda x, y, t: (s * .37 + .74 * (x * math.cos(a) - y * math.sin(a)), T - .05 + .74 * (x * math.sin(a) + y * math.cos(a)), z + f * (.062 + s * .008) + t), .01, s)
        k = len(M.bm.verts); anchor(M, 0, T + .2, .4, z + f * .085, .016, AU)
    for s in (-1, 1): h = T + (.2 if s < 0 else .5); M.g([[(s * (.76 + .02 * q) + math.cos(TAU * (j + .5) / 7) * w, y, z + math.sin(TAU * (j + .5) / 7) * w) for j in range(7)] for q, y, w in ((0, T - .3, .05), (0, T - .28, .068), (.3, T - .1, .06), (.5, T, .068), (.8, h - .06, .058), (1, h, .066))], BK)
    M.lathe([(0, .04), (.02, .075), (.05, .1), (.1, .1), (.14, .07), (.165, .02)], 8, -.78, T + .2, z, AU)
    # the parrot who came with her
    with M.put(-.8, T + .36, z, .5, 0, .85):
        S = Skin(.05); S.ball(0, .01, .16, .105, .1, .15); S.ball(0, .015, .36, .098, .1, .1); S.limb([(0, -.06, .07, .05), (0, -.17, -.1, .035), (0, -.22, -.3, .012)], flat=((0, 1, 0), 1.6)); S.put(M, 210, '#c0432f', [('#97321f', lambda p: -.02 - p[:, 2]), ('#e8d9bd', lambda p: .058 - np.linalg.norm(p - np.array([.09, .06, .37]), axis=1))], res=60)
        for s in (-1, 1):
            M.hull([(s * x, y, h) for x, y, h in ((.085, .02, .29), (.115, -.02, .27), (.128, -.03, .15), (.115, -.09, .06), (.07, -.16, -.06), (.06, -.13, .04), (.08, .03, .16))], 'blue'); M.hull([(s * x, y, h) for x, y, h in ((.095, .03, .29), (.125, -.01, .28), (.136, -.02, .2), (.128, -.05, .18), (.1, .03, .2))], 'gold'); M.chunk(s * .098, .064, .375, .012, .016, .017, 'ink', n=9); M.bar([(s * .04, .0, .0), (s * .045, -.03, .0), (s * .045, -.05, .01)], .018, '#4a4650', n=5)
        M.hull([(x, y, h) for x, y, h in ((-.035, .1, .39), (.035, .1, .39), (0, .1, .42), (0, .185, .36), (0, .18, .31), (-.028, .1, .33), (.028, .1, .33), (0, .15, .385))], 'ink')
        for a, b in ((-.02, .06), (.02, .1), (0, .02)): M.hull([(a - .012, .0, .44), (a + .012, .0, .44), (a, -.03, .45), (a * 1.6, -.06 - b * .3, .5 + b * .4), (a, .02, .45)], RL)
    # the kraken's arm: out of the hold, over the stem and round the bowsprit, one skin
    by, bz = 1.54, -2.75; spr = lambda q: by + .02 + .22 * (bz - q) / 1.2
    L = [(0, .3, -2.3), (0, .55, -2.56), (.03, .82, -2.72), (.12, 1.1, -2.84), (.2, 1.36, -2.92)]; n = 20
    for i in range(n + 1): u = i / n; a = .15 + u * TAU * 1.3; q = .205 - .05 * u; zz = -2.98 - .72 * u; L.append((math.cos(a) * q, spr(zz) - .02 + math.sin(a) * q, zz))
    e = L[-1]; L += [(e[0] - .1, e[1] + .13, e[2] - .06), (e[0] - .12, e[1] + .3, e[2] - .03), (e[0] - .03, e[1] + .4, e[2] + .02), (e[0] + .07, e[1] + .34, e[2] + .02), (e[0] + .05, e[1] + .25, e[2])]; m = len(L) - 1
    rr = lambda i: .13 - .104 * i / m; pp = _pipe([Vector(q) for q in L], [rr(i) for i in range(m + 1)]); M.g([[p + (u * math.cos(TAU * j / 8) + v * math.sin(TAU * j / 8)) * w for j in range(8)] for p, u, v, w in pp], lambda i, j: RL if (i * 3 + j) % 7 else '#8e2f20')
    for i in range(3, m - 2):
        p = Vector(L[i]); d = (Vector((p.x, p.y - spr(p.z), 0)) if i > 5 else Vector((.3, .2, -1))).normalized(); d = (d * .72 + Vector((0, 0, -.75))).normalized(); a = d.cross(Vector((0, 1, 0))).normalized(); b = a.cross(d); q = rr(i)
        M.g([[p + d * h * q + (a * math.cos(TAU * j / 7) + b * math.sin(TAU * j / 7)) * w * q for j in range(7)] for h, w in ((.8, .5), (1.12, .46), (1.12, .26), (1.0, .2))], lambda i, j: BN if i < 2 else '#a88f74')
    # what she took: a chest too full to shut
    with M.put(.02, .44, -.06, .16, 0, .62):
        for i in range(3): M.blk(1.13, .155, .72, 0, .1 + i * .165, 0, ('woodM', '#a06e43', 'woodM')[i], plane=.05)
        for q in (-.46, .46): M.blk(.12, .53, .79, q, .265, 0, AU, plane=.05)
        for q in (-.3, 0, .3): M.lathe([(-.02, .02), (.0, .03), (.02, .02)], 6, q, .43, .37, 'iron')
        M.blk(.24, .22, .07, 0, .38, .385, 'iron', plane=.05); M.blk(.05, .09, .03, 0, .36, .42, 'ink', plane=0)
        r = random.Random(3); g_ = [[(math.sin(TAU * j / 9) * a * r.uniform(.88, 1.1), y + r.uniform(-.02, .02), math.cos(TAU * j / 9) * b * r.uniform(.9, 1.1)) for j in range(9)] for y, a, b in ((.5, .5, .32), (.62, .42, .27), (.74, .22, .15), (.79, .06, .05))]; M.g(g_, AU)
        for i in range(9): a = i * 2.4; q = .38 - .03 * i; M.blk(.13, .025, .13, math.sin(a) * q, .58 + .025 * i, math.cos(a) * q * .62, '#efc05a', a, plane=.02, rx=.4 * math.cos(a), rz=.4 * math.sin(a))
        for x, y, q, c in ((.25, .7, .14, '#c0432f'), (-.2, .72, .12, '#4f8f66'), (.02, .83, .02, 'bone')): M.lathe([(-.06, .02), (0, .08), (.06, .02)], 6, x, y, q, c)
        with M.put(0, .53, -.38, 0, -1.15):
            for i in range(5): a0, a1 = math.pi * i / 5, math.pi * (i + 1) / 5; M.g([[(x, .03 + math.sin(a) * k, .38 - math.cos(a) * (k + .13)) for a, k in ((a0 + .03, .25), (a1 - .03, .25), (a1, .2), (a0, .2))] for x in (-.57, .57)], ('wood', '#bd8550')[i % 2])
            for q in (-.46, .46): M.g([[(q + e, .02 + math.sin(a) * k, .38 - math.cos(a) * (k + .13)) for e, k in ((-.06, .2), (-.06, .275), (.06, .275), (.06, .2))] for a in [math.pi * j / 7 for j in range(8)]], AU)
    for i in range(9): M.lathe([(0, .032), (.014, .032)], 7, .02 + .44 * math.sin(i * 2.4), .437 + .003 * i, .1 + .32 * math.cos(i * 1.7), AU)
    M.coil(.52, .44, .32, .165, 2, .026); [M.chunk(x, -q, y, .07, .07, .07, 'iron', n=16, sq=1) for x, y, q in ((.46, .51, .27), (.59, .51, .29), (.52, .51, .4), (.525, .61, .32))]
    return M.finish('pirate aboard', shade=.55, reach=.4, rays=64, wet=None, rise=(.95, 1.05))


def guns(sd):
    def f():
        M = Gear(43 + sd)
        for z in PORTS:
            b, s, *_ = st(zAt(z)); y = s + .17; n = 11; T_ = lambda L, c: M.g([[(sd * (b + a), y + math.cos(TAU * (j + .5) / n) * q + a * .08, z + math.sin(TAU * (j + .5) / n) * q) for j in range(n)] for a, q in L], c)
            T_([(-.57, .02), (-.56, .045), (-.52, .045), (-.505, .03), (-.5, .06), (-.48, .115), (-.4, .135), (-.36, .132), (.0, .118), (.29, .096), (.33, .11), (.345, .134), (.41, .134), (.425, .11), (.425, .07), (.36, .066)], 'iron')
            for a, q in ((-.3, .147), (.1, .131)): T_([(a, q - .025), (a + .004, q), (a + .05, q - .002), (a + .054, q - .025)], AU)
            T_([(.37, .0), (.372, .07)], 'ink')
            for q in (-1, 1): M.hull([(G((sd * (b + a), y + h, z + q * .15 + e))) for a, h in ((-.52, -.25), (-.52, -.13), (-.3, -.1), (-.22, -.02), (-.06, -.02), (-.05, -.25)) for e in (-.035, .035)], RD, plane=.03)
            M.blk(.42, .07, .24, sd * (b - .28), y - .2, z, RD, plane=.03); M.bar([(sd * (b - .13), y + .0, z - .2), (sd * (b - .13), y + .0, z + .2)], .03, 'iron', n=6)
            for q in (-1, 1):
                for w in (-.42, -.14): M.g([[(sd * (b + w) + math.cos(TAU * j / 9) * r, y - .235 + math.sin(TAU * j / 9) * r, z + q * e) for j in range(9)] for e, r in ((.18, .06), (.185, .078), (.235, .078), (.24, .06))], 'woodM'); M.g([[(sd * (b + w) + math.cos(TAU * j / 6) * .022, y - .235 + math.sin(TAU * j / 6) * .022, z + q * e) for j in range(6)] for e in (.2, .26)], 'iron')
            M.rope([(sd * (b - .54), y + .0, z + .02), (sd * (b - .42), y - .06, z + .24), (sd * (b - .12), y - .04, z + .27), (sd * (b - .0), y - .06, z + .22)], .017, step=.06)
        return M.finish('pirate guns', shade=.5, reach=.25, rays=64, wet=None, rise=(1, 1))
    return f


def nest():
    M = Gear(47); y, z, n = 6.62, -.5, 12; R = [(0, .27), (.06, .3), (.26, .355), (.48, .345)]
    for i in range(n):
        a0, a1 = TAU * i / n + .02, TAU * (i + 1) / n - .02; h = .012 * math.sin(i * 4)
        M.g([[(math.sin(a) * q * k, y + b + (h if b > .4 else 0), z + math.cos(a) * q * k) for a, k in ((a0, 1), (a1, 1), (a1, .9), (a0, .9))] for b, q in R], RD if i % 4 == 1 else ('dark', 'darkL')[i % 2])
    M.lathe([(.0, .2), (.02, .28), (.05, .28), (.055, .2)], n, 0, y, z, 'wood')
    for q, r in ((.08, .31), (.38, .358)): M.lathe([(q, r - .02), (q + .004, r + .012), (q + .05, r + .018), (q + .054, r - .02)], n, 0, y, z, 'iron')
    M.rope([(math.sin(TAU * k / 16) * .345, y + .505, z + math.cos(TAU * k / 16) * .345) for k in range(17)], .036, 'woodM', 0, .14, dark='#8a5b34')
    for k in range(3): a = TAU * k / 3 + math.pi; M.bar([(math.sin(a) * .06, y - .3, z + math.cos(a) * .06), (math.sin(a) * .15, y - .16, z + math.cos(a) * .15), (math.sin(a) * .25, y + .03, z + math.cos(a) * .25)], .028, 'dark', n=5)
    M.bar([(0, y + .2, z), (.012, 7.4, z), (.03, 8.12, z)], .055, 'dark', n=7, up=(0, 0, 1), end=.6); M.lathe([(0, .03), (.02, .065), (.06, .078), (.1, .06), (.135, .015)], 8, .03, 8.1, z, AU)
    M.g([[Vector((.2, y + .42, z - .2)).lerp(Vector((.35, y + .64, z - .37)), t) + (Vector((.62, 0, .78)) * math.cos(TAU * j / 8) + Vector((-.4, .72, .3)) * math.sin(TAU * j / 8)) * r for j in range(8)] for t, r in ((0, .03), (.02, .04), (.38, .04), (.4, .048), (.75, .048), (.77, .056), (1, .056), (1.0, .03))], lambda i, j: 'ink' if i == 3 else AU)
    return M.finish('pirate nest', shade=.5, reach=.3, rays=64, wet=None, rise=(1, 1))


def headgear(name, f):
    """drawn for his head, then moved to its bone (z .81 is the bone): the game hangs it there"""
    def g():
        F = Fig(dict(zip(K, (.4, .375, 1, 1, 1, 1, 0, 0, '#e8b48c', '#5f534b'))), 7); zf = F.skull()
        with F.on({'head': 1}, 'free'): f(F, zf)
        for v in F.bm.verts: v.co.z -= .81
        return F.finish(name, shade=.45, reach=.14, rays=56, wet=None, rise=(1, 1))
    return g


def hat(F, zf):
    """three corners, one straight ahead; between them the brim is folded up against the crown"""
    N = 30; ink, inkL = '#322d38', '#443d4c'; at = lambda i: (TAU * i / N, ((1 + math.cos(3 * TAU * i / N)) / 2) ** 1.35); p = lambda i, r, z: (math.sin(at(i)[0]) * r, math.cos(at(i)[0]) * r - .006, z); ed = lambda i: (.24 + .14 * at(i)[1], 1.225 - .098 * at(i)[1])
    lathe(F, [(1.045, .182, .176), (1.1, .19, .184), (1.2, .176, .17), (1.262, .134, .13), (1.288, .05, .05)], inkL, 14, .05); lathe(F, [(1.08, .186, .18), (1.085, .198, .192), (1.125, .196, .19), (1.13, .184, .178)], '#8e3224', 14, .05)
    F.loft([[p(i, .178, 1.046), p(i, .226 + .055 * at(i)[1], 1.044), p(i, ed(i)[0] + .008, ed(i)[1]), p(i, ed(i)[0] - .013, ed(i)[1] + .004), p(i, .204 + .055 * at(i)[1], 1.072), p(i, .178, 1.074)] for i in range(N + 1)], ink, caps=False)
    F.loft([[p(i, ed(i)[0] + a, ed(i)[1] + b) for a, b in ((.016, -.013), (.014, .008), (-.015, .012), (-.018, -.009))] for i in range(N + 1)], '#dfa93e', caps=False)
    a = -TAU / 6; s = .105      # the anchor from his cap, pinned to the fold on his left
    def pl(L): F.loft([[(lambda x, y: (x * math.cos(a) - y * math.sin(a) * -1, y * math.cos(a) + x * math.sin(a) * -1, z))(q * s, .238 + (z - 1.142) * .12 + e) for q, zz in L for z in [1.142 + zz * s]] for e in (-.004, .014)], '#e2ac40')
    pl([(-.07, -.45), (.07, -.45), (.055, .36), (-.055, .36)]); pl([(-.29, .17), (.29, .17), (.29, .285), (-.29, .285)]); pl([(-.12, .5), (0, .38), (.12, .5), (0, .62)])
    for q in (-1, 1): pl([(0, -.6), (q * .24, -.5), (q * .43, -.24), (q * .3, -.2), (q * .19, -.35), (0, -.44)])
    F.clump([(.2, -.05, 1.13, .02), (.265, -.07, 1.27, .04), (.285, -.18, 1.4, .046), (.24, -.34, 1.42, .036), (.19, -.45, 1.36, .006)], '#c0432f', th=.3, c=(0, -.1, 1.1), m=8); F.clump([(.21, -.02, 1.13, .016), (.29, -.04, 1.25, .036), (.31, -.14, 1.33, .038), (.27, -.28, 1.3, .006)], '#2f5f8a', th=.3, c=(0, -.1, 1.1), m=7)


def patch(F, zf):
    X_, Z_ = .078, .978; P_ = [(-.05, .046), (.045, .046), (.056, .006), (.03, -.046), (-.018, -.05), (-.05, -.012)]
    F.plate([(X_ + a, Z_ + b) for a, b in P_], zf, .02, '#2b2624', .12); n = 26; L = []
    for i in range(n + 1): a = TAU * i / n; x, y, _ = F.hpt(a, 1.0); q = lambda g, d: (x * (1 + g / .16), (y + (0 if y > 0 else -.0)) * (1 + g / .15), 1.012 + .55 * (X_ - x) * (1 if y > 0 else .35) + d); w = .03 if y < .02 else .006; L.append([q(w - .01, -.007), q(w + .006, -.007), q(w + .006, .007), q(w - .01, .007)])
    F.loft(L, '#2b2624', caps=False)


MODELS = {'pirate aboard': ('hero', aboard, 0), 'pirate guns0': ('hero', guns(-1), 0), 'pirate guns1': ('hero', guns(1), 0), 'pirate nest': ('hero', nest, 0), 'pirate hat': ('hero', headgear('pirate hat', hat), 0), 'pirate patch': ('hero', headgear('pirate patch', patch), 0)}
LEVELS = {k: None for k in MODELS}
