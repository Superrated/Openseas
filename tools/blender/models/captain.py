"""Stage 9: the captain. Yellow coat, grey beard, anchor cap: what he is stays. One skin on the bones he had (js/boat/captain.js), so everything that moves him still does.
What is seen most is his back: that is where the coat has its seam, its half belt and its pleat. The cap is a joint of its own, so another hat can take its place (boat/pirate-gear.js)."""
from cast import *

Q0 = dict(zip(K, (.4, .375, 1, 1, 1, 1.34, 0, .02, '#e8b48c', '#5f534b')))
Y, YD, YL, LN, BR = '#efbd4b', '#cf9a36', '#f5cb62', '#a97c2c', '#5f4a3a'


def wCoat(x, y, z):
    """the back hangs from the hips, the front lies over his knees when he sits"""
    if z > .44: h = .75 * sm(.49, .41, z); return {'torso': 1 - h, 'hips': h}
    d = sm(.42, .3, z) * .72 * (.12 + .88 * sm(-.1, .07, y)); r = sm(-.06, .06, x); return {'hips': 1 - d, 'leg1': d * r, 'leg0': d * (1 - r)}


def anchor(F, f, z0, s, col, th=.013):
    """in brass, thick: a ring, a stock, and two arms that end in a broad fluke"""
    P_ = lambda L: F.plate([(x * s, z0 + z * s) for x, z in L], f, th, col, .1)
    P_([(-.075, -.47), (.075, -.47), (.07, 0), (-.07, 0)]); P_([(-.07, 0), (.07, 0), (.06, .36), (-.06, .36)]); P_([(-.29, .17), (.29, .17), (.29, .285), (-.29, .285)])
    n = 8; r = lambda j, q: (math.cos(TAU * j / n) * q * s, z0 + (.47 + math.sin(TAU * j / n) * q) * s); g = lambda x, z, e: (x, f(x, z) + e, z)
    F.loft([[g(*r(j, a), e) for a, e in ((.085, -.002), (.175, -.002), (.165, th), (.095, th))] for j in range(n)] + [[g(*r(0, a), e) for a, e in ((.085, -.002), (.175, -.002), (.165, th), (.095, th))]], col, caps=False)
    for q in (-1, 1): P_([(0, -.6), (q * .24, -.5), (q * .43, -.24), (q * .3, -.2), (q * .19, -.35), (0, -.44)]); P_([(q * .49, -.2), (q * .23, -.17), (q * .45, .07)])


def capcap(F, w=1.0, slouch=.0, h=1.0, n=14):
    """a wide crown that has been sat on, a leather strap with two buttons, a short peak"""
    with F.joint('cap', 'head', (0, 0, 1.06)):
        B_ = [(1.036, .171, .165), (1.044, .183, .178), (1.052, .187, .182), (1.086, .19, .185), (1.094, .184, .179)]
        T_ = [(1.088, .186, .181), (1.112, .224 * w, .218 * w, .002), (1.13, .235 * w, .229 * w, .0), (1.156, .232 * w, .226 * w, -.004), (1.156 + .05 * h, .186 * w, .18 * w, -.012), (1.156 + .078 * h, .1 * w, .098 * w, -.018), (1.156 + .084 * h, .02, .02, -.02)]
        lathe(F, B_, '#24304d', n, .04)
        dip = lambda a, i: slouch * (0, .1, .35, .8, 1, .8, .7)[i] * (math.sin(a) * -.5 - .5 * math.cos(a)) + (.006 * math.sin(3 * a + 1) if 1 < i < 5 else 0)
        lathe(F, T_, '#2f436c', n, .04, dip); F.ball((0, -.02, 1.156 + .084 * h - slouch * .0), (.022, .022, .012), '#283a60', n=8, k=4)
        # the strap: rises over the front, from button to button
        S = []
        for i in range(9):
            a = -1.0 + 2.0 * i / 8; u = 1 - (a / 1.0) ** 2; zz = 1.066 + .012 * u; g = lambda r, z, a=a: (r * .99 * math.sin(a), r * .965 * math.cos(a), z); S.append([g(.184, zz), g(.198, zz + .001), g(.198 + .008 * u, zz + .024), g(.186, zz + .025)])
        F.loft(S, '#7a5a40')
        for q in (-1, 1): p = Vector((q * .198 * math.sin(1.02), .191 * math.cos(1.02), 1.078)); F.ball(p, (.0165, .0165, .0175), C['gold'], n=8, k=4)
        m = 10; A = [-1.12 + 2.24 * j / m for j in range(m + 1)]; k = lambda a: max(0, math.cos(a * 1.38))
        F.loft([[(r * math.sin(a), (.17 + e * k(a)) * math.cos(a), z - .022 * k(a) * d) for a in A] for r, e, z, d in ((.18, 0, 1.064, 0), (.189, .074, 1.06, 1), (.187, .073, 1.05, 1), (.175, 0, 1.048, 0))] , '#262230')
        zb = 1.142 - slouch * .35; ff = F.front([(z_, a, b, c) for z_, a, b, c in [(*q, 0)[:4] for q in T_[1:]]], .04)
        y0 = ff(0, 1.135) + .001; f = lambda x, z: y0 - max(0, z - zb) * .52 + min(0, z - zb) * .1 - x * x * 2.2      # (it leans back with the crown, and is bent over it)
        anchor(F, f, zb, .1, C['gold'], .014)


def coat(F, R, belt=True, seam=True, collar=1.0, high=.852, patch=True, open_=.064, hood=False, n=22):
    """oilskin: thick, a little stiff, stitched up the back"""
    e = .8; z = F.cloth(R, Y, LN, open=open_, edge=YD, fold=(6, .045, .5), n=n, th=.02, dip=.016, W=wCoat); bk = lambda x, h: -F.front([(a, b, c, -(d[0] if d else 0)) for a, b, c, *d in R])(x, h)
    def back(L, th, col, bev=.06, W=wCoat):       # a flat shape on his back
        with F.on(W): F.plate([(-x, h) for x, h in L], lambda x, h: -bk(x, h), th, col, bev) if False else F.loft([[(x, bk(x, h) + .006, h) for x, h in L], [(x * (1 - bev), bk(x, h) - th, h + (sum(q[1] for q in L) / len(L) - h) * bev) for x, h in L]], col)
    with F.on(wCoat):
        F.W = wCoat; F.edges(z, open_ - .004, [R[0][0] - .012, .43, .55, .66, .752], .034, YL, .015)
    zs = [.43, .55, .66, .76]
    if seam:
        for a, b in zip(zs, zs[1:]): back([(-.011, a), (.011, a), (.011, b), (-.011, b)], .008, YD, 0)
        back([(-.012, R[0][0] - .0), (.012, R[0][0]), (.009, .43), (-.009, .43)], .006, LN, 0)   # (the pleat)
    if belt:
        L = [-.135, -.07, 0, .07, .135]
        with F.on(F.wT): F.loft([[(x, bk(x, h) - o, h) for h, o in ((.448, .002), (.45, .017), (.49, .017), (.492, .002))] for x in L], YL)
        for q in (-1, 1): F.ball if 0 else back([(q * .105 + .017 * math.cos(TAU * j / 7), .47 + .017 * math.sin(TAU * j / 7)) for j in range(7)], .027, '#6b4830', .15, F.wT)
    F.buttons(z, [(q * .083, h) for q in (-1, 1) for h in (.7, .6, .5)], '#6b4830', .036); F.pockets(lambda x, h: z(x, h), .365, '#e5b144', YL, .105)
    if patch:      # (a cloth of another boat, sewn on where the rail wears)
        back([(.05, .56), (.125, .565), (.122, .645), (.055, .64)], .009, '#d9a640', .03)
    if hood:
        with F.on({'torso': 1}):
            S = Skin(.05); S.limb([(0, -.15, .8, .055), (.09, -.12, .815, .05), (.15, -.02, .82, .038)]); S.limb([(0, -.175, .76, .07), (0, -.195, .68, .05), (0, -.19, .615, .018)]); S.ball(.055, -.165, .75, .075, .055, .07); S.put(F, 190, YL, res=60)
    F.collar(YL, .72, high, collar); F.lapels(YL); return z, bk


def done(F, name):
    """under his arms the coat has to be whole: they reach for tiller and sheet"""
    A = {BONES.index(b) for b in ('arm0', 'arm1', 'elbow0', 'elbow1', 'hand0', 'hand1')}; nm = [q[0] for q in F.J]; fl = {len(BONES) + i for i, q in enumerate(nm) if q[:3] in ('lid', 'bro', 'mou', 'smi', 'ope')}
    return F.done(name, bare=lambda f: any(k in A or k in fl for v in f.verts for k in v[F.dl].keys()))


def boots(F):
    F.legs(trousers='#33456b', roll='#465b88', boot='#5f4a3e', top=.16)


def tash(F, col, w=1.0, drop=.0, fat=1.0, y=.165, curl=0):
    with F.on(HD, 'head'):
        for q in (-1, 1): F.clump([(-q * .006, y + .008, .902, .02 * fat), (q * .038 * w, y + .016, .905, .029 * fat), (q * .085 * w, y - .002, .889 - drop * .4, .025 * fat), (q * .124 * w, y - .045, .866 - drop + curl, .006)], col, th=.8, c=(0, 0, .9), m=6)


def whiskers(F, col, low, locks, wide=1.0):
    """the beard: a shell that follows his jaw, up to the ears; and locks that fall from it, each with a point"""
    m = 14; A = [-1.75 + 3.5 * j / m for j in range(m + 1)]; up = lambda a: .05 * abs(math.sin(a)) ** 3
    R = [(low, .07 * wide, .07, .04), (low + .03, .125 * wide, .118, .03), (.862, .163 * wide, .158, .018), (.886, .178, .172, .006)]
    with F.on(HD, 'head'):
        F.loft([[(rx * math.sin(a), y + ry * math.cos(a), z + up(a) * max(0, i - 1)) for a in A] + [((rx - .034) * math.sin(a), y + (ry - .034) * math.cos(a), z + up(a) * max(0, i - 1) - .002) for a in A[::-1]] for i, (z, rx, ry, y) in enumerate(R)], col)
        for l in locks: F.clump(l, col, th=.62, c=(0, -.04, .9))


def mirror(L): return L + [[(-x, y, z, r) for x, y, z, r in l] for l in L if max(abs(q[0]) for q in l) > .02]


def base(F, **o):
    return F.face(iris='#7a5636', acts=True, blush='#d99a76', **{**dict(teeth=False, lidy=.007, nz=.945, nose=1.6, nosec='#dd9c78', brow='#75695f', browt=.032, browin=-.004, browout=.004, my=.872, mw=.036, ey=.995, mz=lambda x, z: .192 - abs(x) * .3, lip='#4a3029'), **o})


def neckhair(F, col, lo=.9, locks=5, fat=1.0):
    F.hair(col=col, dome=False, lo=lo, hi=1.09, backs=locks, end=.03 * fat, locks=mirror([[(.155, .03, 1.06, .03), (.172, .045, .99, .03), (.168, .05, .92, .014)]]))


def cap_a():
    """the man he was, rounder: a full short beard, a coat that hangs"""
    F = Fig(Q0, 31); boots(F); F.shirt('#efe7da', '#3b4f7a', '#33456b'); R = [(.325, .252, .204, -.004), (.43, .226, .18), (.55, .203, .162), (.66, .19, .149), (.752, .17, .133), (.8, .114, .102, -.004)]
    coat(F, R); F.arms(Y, cuff=YL, w=1.0); base(F); G, L = '#847a70', '#a3978a'
    whiskers(F, G, .806, mirror([[(.12, .09, .88, .05), (.105, .115, .83, .042), (.07, .125, .78, .014)], [(.045, .145, .87, .05), (.04, .16, .81, .042), (.018, .15, .752, .012)]]))
    tash(F, L); neckhair(F, '#5f534b'); capcap(F, slouch=.012); return done(F, 'captain a')


def cap_b():
    """an old sea dog: a beard down to his second button, brows like awnings, a collar against the weather, a long coat"""
    F = Fig(Q0, 32); boots(F); F.shirt('#efe7da', '#3b4f7a', '#33456b'); R = [(.255, .285, .238, -.012), (.34, .256, .21, -.006), (.44, .228, .184), (.55, .206, .166), (.66, .192, .151), (.752, .172, .135), (.8, .116, .104, -.004)]
    coat(F, R, collar=1.1, high=.885); F.arms(Y, cuff=YL, w=1.05); base(F, brow='#a59a8c', browt=.045, browin=-.006, browout=-.002, nose=1.8); G, L = '#958b80', '#bbb0a2'
    whiskers(F, G, .796, mirror([[(.14, .06, .89, .05), (.135, .09, .82, .046), (.1, .115, .75, .014)], [(.09, .12, .86, .056), (.08, .15, .78, .05), (.05, .15, .7, .014)], [(.035, .14, .85, .055), (.035, .175, .76, .05), (.014, .165, .655, .012)]]), 1.05)
    tash(F, L, 1.12, .02, 1.2); neckhair(F, '#7d7166', .87, 6, 1.4); capcap(F, 1.05, .024, 1.1); return done(F, 'captain b')


def cap_c():
    """years at sea, but not old: a close beard, a moustache with a curl, his hood thrown back, a cap pushed out of his eyes"""
    F = Fig(Q0, 33); boots(F); F.shirt('#efe7da', '#3b4f7a', '#33456b'); R = [(.335, .244, .198, -.004), (.43, .222, .177), (.55, .2, .16), (.66, .188, .148), (.752, .17, .132), (.8, .114, .102, -.004)]
    coat(F, R, belt=True, hood=True, high=.84); F.arms(Y, cuff=YL, w=.97)
    with F.on({'torso': 1}): lathe(F, [(.772, .128, .114, .004), (.8, .142, .128, .004), (.828, .138, .124, .004), (.836, .11, .1, .004)], '#33456b', 14)     # a navy scarf
    base(F, nose=1.5); G, L = '#7b7067', '#8f8376'
    whiskers(F, G, .806, [[(0, .15, .86, .06), (0, .16, .81, .046), (.0, .15, .77, .014)]], .98); tash(F, L, 1.02, -.01, .95, curl=.035); neckhair(F, '#54473f', .905, 5); capcap(F, .97, .02, 1.0); return done(F, 'captain c')


MODELS = {'captain a': ('person', cap_a, 0), 'captain b': ('person', cap_b, 0), 'captain c': ('person', cap_c, 0)}
LEVELS = {k: None for k in MODELS}
