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
        F.loft([[(r * math.sin(a), (.17 + e * k(a)) * math.cos(a), z - .004 * k(a) * d) for a in A] for r, e, z, d in ((.18, 0, 1.064, 0), (.189, .074, 1.06, 1), (.187, .073, 1.05, 1), (.175, 0, 1.048, 0))] , '#262230')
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


def mirror(L): return L + [[(-x, y, z, r) for x, y, z, r in l] for l in L if max(abs(q[0]) for q in l) > .02]


def base(F, **o):
    return F.face(iris='#7a5636', blush='#d99a76', **{**dict(teeth=False, lidy=.007, nz=.945, nose=1.6, nosec='#dd9c78', brow='#75695f', browt=.032, browin=-.004, browout=.004, my=.872, mw=.036, ey=.995, mz=lambda x, z: .192 - abs(x) * .3, lip='#4a3029'), **o})


def neckhair(F, col, lo=.9, locks=5, fat=1.0):
    F.hair(col=col, dome=False, lo=lo, hi=1.09, backs=locks, end=.03 * fat, locks=mirror([[(.155, .03, 1.06, .03), (.172, .045, .99, .03), (.168, .05, .92, .014)]]))


GX, GY, DZ = 1.075, 1.085, .014      # (his old head was this much narrower and flatter: his beard is fitted to the new one)


def oldbeard(F, G='#776b62', L='#988879'):
    """the beard he always had (the player, 27 December: "original beard better"): one big planed block round the jaw, higher at the sides, no locks; a moustache of two heavy wedges"""
    n = 12; R = [(.805, .062, .056, .058), (.818, .098, .088, .048), (.868, .148, .126, .036), (.908, .158, .13, .03), (.944, .156, .121, .024)]
    wave = lambda a, i: .03 * abs(math.sin(a)) ** 1.6 - .016 if i == 4 else .012 * abs(math.sin(a)) if i == 3 else 0
    with F.on(HD, 'head'):
        F.loft([[(GX * rx * pw(math.sin(TAU * j / n), .86), GY * (y + ry * pw(math.cos(TAU * j / n), .86)), z + wave(TAU * j / n, i)) for j in range(n)] for i, (z, rx, ry, y) in enumerate(R)], G)
        for q in (-1, 1):
            A, B, C3, D, E, M_, G3 = [Vector((q * x * GX, y * GY, z)) for x, z, y in ((0, .96, .18), (.068, .956, .172), (.112, .896, .148), (.054, .912, .184), (0, .92, .19), (.034, .94, .203), (0, .942, .205))]; k = lambda p: Vector((p.x, .13, p.z))
            b = bmesh.new(); V = {}
            for t in ((G3, M_, A), (M_, B, A), (M_, C3, B), (M_, D, C3), (M_, E, D), (M_, G3, E), (A, B, k(B)), (A, k(B), k(A)), (B, C3, k(B)), (E, k(E), D), (D, k(D), C3), (D, k(E), k(D)), (C3, k(D), k(B)), (k(A), k(B), k(D)), (k(A), k(D), k(E)), (A, k(A), G3), (G3, k(A), k(E)), (G3, k(E), E)):
                b.faces.new([V.setdefault(tuple(round(c, 5) for c in p), None) or V.__setitem__(tuple(round(c, 5) for c in p), b.verts.new(p)) or V[tuple(round(c, 5) for c in p)] for p in t])
            F._add(b, L)


def oldmouth(F):
    """a line turned down under the moustache; and a grin for a good catch"""
    at = (0, .17 * GY, .9 - DZ); mz = lambda x, z: (.176 - abs(x) / GX * .32 - max(0, .89 - DZ - z) * .3) * GY
    low = lambda L: [(x, z - DZ) for x, z in L]
    with F.joint('mouth', 'head', at):
        for q in (-1, 1): F.plate(low([(0, .905), (0, .919), (q * .102 * GX, .894), (q * .106 * GX, .883)]), mz, .012, '#2b2624', 0)
    with F.joint('smile', 'head', at):
        F.plate(low([(-.066, .912), (.066, .912), (.048, .88), (.02, .868), (-.02, .868), (-.048, .88)]), mz, .012, '#2b2624', 0); F.plate(low([(-.055, .911), (.055, .911), (.046, .892), (-.046, .892)]), mz, .016, '#fbf5ea', 0)


def captain():
    """the man he was, rounder, with the beard he had, and a coat that hangs"""
    F = Fig(Q0, 31); boots(F); F.shirt('#efe7da', '#3b4f7a', '#33456b'); R = [(.325, .252, .204, -.004), (.43, .226, .18), (.55, .203, .162), (.66, .19, .149), (.752, .17, .133), (.8, .114, .102, -.004)]
    coat(F, R); F.arms(Y, cuff=YL, w=1.0); base(F, acts=False, ey=1.0, nz=.96, nose=1.4, brow='#54473f', browin=.007, browout=-.005); 
    n0 = len(F.bm.verts); oldbeard(F); F.bm.verts.ensure_lookup_table()
    for v in F.bm.verts[n0:]: v.co.z -= DZ * F.Q['hs']      # (a finger lower than it was: his eyes are bigger now)
    oldmouth(F)
    neckhair(F, '#54473f'); capcap(F, slouch=.012); return done(F, 'captain')


MODELS = {'captain': ('person', captain, 0)}
LEVELS = {'captain': None}
