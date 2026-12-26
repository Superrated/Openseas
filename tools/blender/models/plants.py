"""Stage 7, what grows on the islands: trees, bushes, grass, flowers.
Colours come from the island: '@1' the leaves, '@2' the bark, '@3' flowers and fruit (js/islands/isle-parts.js hands them over).
A tree is made for s = 1 and stands at z = 0; its foot goes on for half a metre into the ground. Here z is up, the front is -y.
A crown is a few big clumps with one skin (`crown`): flat bellies, broad tops, nothing inside, so all its triangles show."""
from kit import *
from skin import Skin


def crown(M, L, n, k=.16, col='@1', top=1.24, low=.7, res=44, warp=None):
    """clumps (x, y, z, r[, how high]) that have grown together, in about n facets. Tops catch the sun, bellies are dark, and where two clumps meet it is dark too"""
    S = Skin(k=k, sym=False)
    for c in L:
        x, y, z, r = c[:4]; h = r * (c[4] if len(c) > 4 else .74)
        S.ball(x, y, z, r, r * .94, h, rot=(M.rnd.uniform(-.16, .16), M.rnd.uniform(-.16, .16), M.rnd.uniform(0, 3)))
    lo = min(c[2] - c[3] * .7 for c in L); hi = max(c[2] + c[3] * .7 for c in L)
    def paint(f, i):
        u = (f.calc_center_median().z - lo) / (hi - lo)
        return f'{col}:{max(low, min(top, .92 + .2 * f.normal.z + .2 * (u - .5))):.3f}'
    V, F = S.skin(n, res); b = bmesh.new(); vs = [b.verts.new(warp(Vector(p)) if warp else p) for p in V]
    for t in F:
        if len(set(t)) == 3:
            try: b.faces.new([vs[i] for i in t])
            except ValueError: pass
    b.normal_update(); M._add(b, paint)


def trunk(M, pts, n=6, foot=1.55, turn=.3):
    """a trunk that stands on the ground with a broad foot. pts: (x, y, z, r)"""
    R = []
    for i, (x, y, z, r) in enumerate(pts):
        R.append([(x + r * (1 + (.34 * (j % 2) if i == 0 else 0)) * math.cos(turn + TAU * j / n), y + r * (1 + (.34 * (j % 2) if i == 0 else 0)) * math.sin(turn + TAU * j / n), z) for j in range(n)])
    M.loft(R, lambda i, j: '@2:%.2f' % (.86 if i == 0 else .96 + .08 * (j % 3 == 0)))


def bough(M, pts, w, end, n=4): M.beam(pts, w, '@2:.95', n=n, end=end)


def fruit(M, L, r, col='@3'):
    """a few big ones, on the skin and in a loose bunch: not dots all over"""
    for x, y, z, d in L:
        p = M.touch((x, y, z), d) if d else Vector((x, y, z))
        if p is None: continue
        M.chunk(*p, r, r, r * .95, col, n=8, sq=1)


def fin(M, name, shade=.55, reach=1.5, rise=(.86, 1.1)): return M.finish(name, shade=shade, reach=reach, rays=80, wet=None, rise=rise)


# ------------------------------------------------------------------ broad trees
def round1():
    """leans, and one clump has gone its own way"""
    M = Model(701)
    trunk(M, [(0, 0, -.5, .5), (.02, 0, .35, .33), (.2, .05, 1.6, .26), (.38, .08, 3.3, .2)]); bough(M, [(.14, 0, 1.25), (-.7, -.3, 2.1), (-1.35, -.45, 2.75)], .17, .1)
    crown(M, [(.45, .1, 4.45, 1.7, .72), (1.75, -.35, 3.6, 1.15), (.1, 1.25, 3.55, 1.2), (-1.5, -.5, 3.2, 1.0), (.35, -1.15, 3.7, 1.05)], 150)
    return fin(M, 'round1')


def round2():
    """three storeys, like a cake that was carried home"""
    M = Model(702)
    trunk(M, [(0, 0, -.5, .52), (0, 0, .4, .34), (-.12, 0, 1.5, .28), (-.1, 0, 3.6, .2)]); bough(M, [(-.1, 0, 1.6), (.8, .2, 2.3), (1.3, .3, 2.7)], .16, .1)
    crown(M, [(-.15, 0, 3.15, 2.1, .46), (.5, .55, 2.95, 1.6, .5), (-.05, -.1, 4.45, 1.55, .56), (.2, .1, 5.55, .98, .72)], 150, k=.1)
    return fin(M, 'round2')


def round3():
    """two trunks out of one foot"""
    M = Model(703)
    trunk(M, [(.05, 0, -.5, .5), (.12, 0, .4, .3), (.65, .1, 1.9, .22), (.95, .15, 3.2, .16)]); trunk(M, [(-.12, 0, -.4, .34), (-.2, 0, .4, .25), (-.8, -.1, 1.7, .19), (-1.1, -.1, 2.7, .13)], 5, turn=1.)
    crown(M, [(1.05, .15, 4.3, 1.55, .8), (.3, -.95, 3.55, 1.05), (.5, 1.1, 3.6, 1.1), (-1.2, -.1, 3.45, 1.3, .74), (2.05, -.2, 3.35, .85)], 150)
    return fin(M, 'round3')


def tall1():
    """an egg on a stick, a little out of true"""
    M = Model(704)
    trunk(M, [(0, 0, -.5, .42), (0, 0, .4, .26), (.1, 0, 2.2, .19), (.16, 0, 4.2, .15)])
    crown(M, [(.18, 0, 4.85, 1.5, 1.0), (.3, .1, 5.9, 1.05, .95), (-.5, -.55, 4.1, .95), (.9, .3, 4.0, .85)], 120, k=.2)
    return fin(M, 'tall1')


def tall2():
    M = Model(705)
    trunk(M, [(0, 0, -.5, .4), (0, 0, .4, .25), (-.15, 0, 2.0, .19), (-.02, 0, 4.0, .15)]); bough(M, [(-.12, 0, 2.0), (.5, -.2, 2.6), (.8, -.3, 3.0)], .11, .08)
    crown(M, [(-.05, 0, 4.9, 1.3, .9), (.05, .1, 6.1, .88, .9), (.95, -.35, 3.45, .7), (-.6, .4, 4.0, .95, .8)], 120, k=.16)
    return fin(M, 'tall2')


def flat(seed, L, F, T):
    def f():
        M = Model(seed); trunk(M, [(0, 0, -.5, .52), (0, 0, .35, .36), (.08, 0, 1.3, .29), (.1, 0, 2.1, .25)])
        for a, r, z in T: c, s = math.cos(a), math.sin(a); bough(M, [(.1, 0, 1.7), (.1 + .8 * r * c, .8 * r * s, z - .6), (.1 + r * 1.2 * c, r * 1.2 * s, z)], .17, .1)
        crown(M, L, 150, k=.2); fruit(M, F, .2)
        return fin(M, 'flat')
    return f


flat1 = flat(706, [(.1, 0, 3.55, 2.25, .46), (-1.35, .6, 3.2, 1.55, .5), (1.6, -.5, 3.25, 1.5, .5), (0, -.2, 4.25, 1.5, .5)],
             [(-1.6, -4, 3.1, (0, 1, 0)), (-1.0, -4, 2.95, (0, 1, 0)), (-1.3, -4, 3.45, (0, 1, 0)), (1.2, -4, 3.3, (0, 1, 0)), (1.75, -4, 3.05, (0, 1, 0)), (4, .6, 3.3, (-1, 0, 0)), (.8, 5, 3.4, (0, -1, 0)), (.3, 5, 3.1, (0, -1, 0)), (-5, .9, 3.1, (1, 0, 0))],
             [(.4, 1.0, 3.1), (2.6, 1.1, 3.0), (4.5, .9, 3.1)])
flat2 = flat(707, [(-.2, .1, 3.3, 1.9, .5), (1.2, .6, 3.75, 1.65, .5), (.5, -1.2, 3.05, 1.35, .52), (-1.5, -.4, 3.75, 1.2, .56)],
             [(.2, -5, 3.0, (0, 1, 0)), (.8, -5, 2.9, (0, 1, 0)), (.55, -5, 3.35, (0, 1, 0)), (5, .9, 3.6, (-1, 0, 0)), (5, .4, 3.8, (-1, 0, 0)), (-5, -.3, 3.7, (1, 0, 0)), (-5, -.7, 3.45, (1, 0, 0)), (.9, 5, 3.7, (0, -1, 0))],
             [(.5, 1.0, 3.2), (3.3, 1.0, 3.2), (4.9, .8, 2.7)])


# ------------------------------------------------------------------ conifers: skirts of thick boughs, each one hanging over the next
def skirt(M, x, y, z, r, h, n, turn, k, droop=.3, tip=.16, wide=.66):
    """one storey: a cone with a cut hem, thick at the edge"""
    A = [TAU * j / (2 * n) + turn for j in range(2 * n)]
    q = [1 if j % 2 == 0 else wide for j in range(2 * n)]; g = [M.rnd.uniform(.9, 1.08) if j % 2 == 0 else 1 for j in range(2 * n)]
    R = [[(x + r * .3 * math.cos(a), y + r * .3 * math.sin(a), z + h * .1) for a in A],
         [(x + r * .95 * q[j] * g[j] * math.cos(a), y + r * .95 * q[j] * g[j] * math.sin(a), z - (droop + .12 * r if j % 2 == 0 else 0)) for j, a in enumerate(A)],
         [(x + r * q[j] * g[j] * math.cos(a), y + r * q[j] * g[j] * math.sin(a), z - (droop if j % 2 == 0 else -.14 * r)) for j, a in enumerate(A)],
         [(x + r * tip * math.cos(a), y + r * tip * math.sin(a), z + h) for a in A]]
    M.loft(R, lambda i, j: '@1:%.2f' % (k * (.62 if i == 0 else .86 if i == 1 else 1.02 + .07 * (j % 2))))


def pine(seed, S, lean, T, n=6):
    def f():
        M = Model(seed); H = S[-1][0] + S[-1][2]
        trunk(M, [(0, 0, -.5, .44), (0, 0, .4, .27), (lean * .2, 0, S[0][0] + .4, .2)], 5)
        for i, (z, r, h) in enumerate(S):
            u = z / H; skirt(M, lean * u, T * math.sin(u * 5), z, r, h, n if i < len(S) - 1 else n - 1, i * 1.9, .9 + .22 * u, droop=.16 * r + .06, tip=.12 if i < len(S) - 1 else .02)
        return fin(M, 'pine', shade=.5, reach=1.1)
    return f


pine1 = pine(711, [(1.35, 2.1, 1.75), (2.65, 1.65, 1.6), (3.85, 1.2, 1.5), (4.95, .8, 1.75)], .3, .06)
pine2 = pine(712, [(1.1, 1.75, 1.9), (2.55, 1.85, 1.75), (3.95, 1.25, 1.5), (5.05, .75, 1.3)], -.35, .1)
slim = pine(713, [(1.2, 1.45, 2.0), (2.7, 1.3, 1.9), (4.1, 1.12, 1.8), (5.4, .9, 1.7), (6.6, .62, 1.9)], .42, .05, 5)


def wind():
    """grown up in the west wind: everything points the same way"""
    M = Model(714)
    trunk(M, [(-.1, 0, -.5, .46), (0, 0, .5, .31), (.45, 0, 1.7, .26), (1.15, .05, 2.8, .2), (1.75, .05, 3.9, .14)], 5)
    bough(M, [(.4, 0, 1.6), (1.4, .5, 2.0), (2.1, .7, 2.25)], .14, .08); bough(M, [(1.0, 0, 2.6), (.4, -.6, 3.0), (.1, -.8, 3.2)], .12, .08)
    crown(M, [(2.1, .75, 2.45, 1.25, .36), (3.0, .85, 2.6, .7, .4)], 44, k=.12); crown(M, [(.1, -.85, 3.4, 1.05, .38), (.9, -.8, 3.5, .7, .4)], 44, k=.12)
    crown(M, [(1.85, .0, 4.15, 1.45, .4), (2.95, .05, 4.35, 1.05, .4), (3.75, .1, 4.5, .55, .5)], 60, k=.12)
    return fin(M, 'wind')


# ------------------------------------------------------------------ palms
def palm(seed, lean, H, n, turn):
    """a trunk like a stack of cups, fronds you could lie under, and the coconuts"""
    def f():
        M = Model(seed); P = lambda t: (lean * H * t * t, .05 * H * math.sin(3 * t), H * t); K = 5
        for i in range(K):
            a, b = P(i / K - (.08 if i == 0 else .0)), P((i + 1) / K); r = .32 - .13 * i / K
            R = [[(p[0] + q * math.cos(TAU * j / 6 + i), p[1] + q * math.sin(TAU * j / 6 + i), p[2]) for j in range(6)] for p, q in ((a, r * .84), (b, r * 1.12))]
            M.loft(R, '@2:%.2f' % (1.1 - .1 * (i % 2)))
        T = Vector(P(1))
        for i in range(n):
            a = turn + TAU * i / n + M.rnd.uniform(-.14, .14); L = M.rnd.uniform(2.7, 3.3); up = .75 if i % 2 else .35; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0))
            R = []
            for t, w in ((0, .14), (.3, .5), (.62, .52), (1, .06)):
                m = T + d * L * t + Vector((0, 0, up * math.sin(t * 2.6) - 1.7 * t * t + .1)); fold = .3 * w
                R.append([m - s * w - Vector((0, 0, fold)), m + Vector((0, 0, .02)), m + s * w - Vector((0, 0, fold)), m - Vector((0, 0, .1 + .1 * w))])
            M.loft(R, lambda q, j, k=1.05 - .12 * (i % 2): '@1:%.2f' % (k * (.66 if j > 1 else 1.04 if j else .92)))
        for a in (.3, 2.3, 4.2): M.chunk(T.x + .3 * math.cos(a), T.y + .3 * math.sin(a), T.z - .22, .24, .24, .27, '#6a4a2a', n=9, sq=1)
        return fin(M, 'palm', shade=.45)
    return f


palm1, palm2 = palm(721, .3, 6.4, 8, 0), palm(722, .52, 5.7, 7, .4)


# ------------------------------------------------------------------ bushes. About a metre and a half across for s = 1
def shrub(seed, L, n, k=.14, F=(), fr=.17):
    def f():
        M = Model(seed); crown(M, L, n, k=k, res=34); fruit(M, F, fr); return fin(M, 'bush', shade=.5, reach=.8, rise=(.74, 1.12))
    return f


B1 = [(0, 0, .42, .88, .82), (.75, .2, .28, .6), (-.55, -.4, .26, .62), (-.3, .6, .3, .55)]
B2 = [(-.25, 0, .5, .75, .95), (.5, -.15, .32, .72, .8), (.1, .6, .24, .5)]
B3 = [(0, 0, .3, .98, .58), (.95, .1, .22, .58), (-.85, .15, .24, .62), (.1, -.1, .7, .5, .6)]
bush1, bush2, bush3 = shrub(731, B1, 84), shrub(732, B2, 76), shrub(733, B3, 84)
F1 = [(x, y, 3, (0, 0, -1)) for x, y in ((-.1, -.5), (.28, -.62), (.12, -.2), (-.5, -.55), (.85, .05), (-.25, .35), (.35, .4))]
F2 = [(x, y, 3, (0, 0, -1)) for x, y in ((-.5, -.3), (-.25, -.5), (-.1, -.05), (.55, -.5), (.85, -.2), (.1, .7), (-.5, .35), (.45, .25))]
bloom1, bloom2 = shrub(734, B1, 70, F=F1, fr=.17), shrub(735, B2, 64, F=F2, fr=.16)


def gorse():
    """spiky, and more yellow than green"""
    M = Model(736); crown(M, [(0, 0, .3, .85, .7), (.6, .3, .25, .5), (-.5, .2, .28, .55)], 34, col='@1', res=30)
    for x, y, r, h in ((0, 0, .34, 1.0), (.42, -.3, .26, .72), (-.45, -.25, .3, .82), (.62, .35, .26, .7), (-.15, .5, .28, .78), (-.72, .25, .2, .56)):
         M.hull([(x + r * math.cos(TAU * j / 5 + y), y + r * math.sin(TAU * j / 5 + y), h - .3 + .08 * (j % 2)) for j in range(5)] + [(x + .04, y, h + .2), (x, y, h - .5)], '@3')
    return fin(M, 'gorse', shade=.45, reach=.6)


# ------------------------------------------------------------------ grass and flowers: clumps with one outline
def blades(M, L, w=.13, col='@1'):
    """fat blades, folded down the middle. L: (x, y, way it leans, how far, how high)"""
    for x, y, a, o, h in L:
        d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); f = Vector((x, y, 0)); b = bmesh.new()
        q = [b.verts.new(p) for p in (f - s * w - Vector((0, 0, .12)), f + d * w * .7 - Vector((0, 0, .12)), f + s * w - Vector((0, 0, .12)), f + d * o * .4 + s * w * .7 + Vector((0, 0, h * .6)), f + d * o * .4 - s * w * .7 + Vector((0, 0, h * .6)), f + d * o + Vector((0, 0, h)))]
        for t in ((0, 1, 4), (1, 3, 4), (1, 2, 3), (4, 3, 5)): b.faces.new([q[i] for i in t])
        M._add(b, lambda g, i: f'{col}:{(.8, .92, .84, 1.12)[i]}')


def tuft(seed, n, h):
    def f():
        M = Model(seed); r = M.rnd
        blades(M, [(.13 * math.cos(a), .13 * math.sin(a), a, r.uniform(.22, .5), h * r.uniform(.7, 1.1)) for a in [TAU * (i + r.uniform(-.2, .2)) / n for i in range(n)]])
        return M.finish('tuft', shade=.3, reach=.4, wet=None, rise=(.78, 1.14), hide=False)
    return f


tuft1, tuft2 = tuft(741, 5, .85), tuft(742, 4, 1.1)


def posy(seed, L):
    """a cushion of leaves with a handful of big flowers on it, like something you would pick"""
    def f():
        M = Model(seed)
        M.hull([(.42 * math.cos(TAU * j / 7) * (1 + .2 * (j % 2)), .4 * math.sin(TAU * j / 7), -.05) for j in range(7)] + [(.26 * math.cos(TAU * j / 5), .24 * math.sin(TAU * j / 5), .17) for j in range(5)], '@1')
        for x, y, z, r, t in L:
            with M.at(x, y, z, rx=t * y, ry=-t * x): 
                M.hull([(r * math.cos(TAU * j / 5), r * math.sin(TAU * j / 5), .05) for j in range(5)] + [(0, 0, -.12), (0, 0, .07)], '@3')
        return M.finish('posy', shade=.35, reach=.4, wet=None, rise=(.8, 1.1), hide=True)
    return f


posy1 = posy(743, [(0, 0, .24, .17, 0), (.27, .1, .17, .14, 1.5), (-.2, .19, .18, .15, 1.5), (-.1, -.26, .17, .14, 1.5)])
posy2 = posy(744, [(.12, .05, .25, .18, 0), (-.23, -.05, .18, .15, 1.5), (.2, -.22, .17, .14, 1.5)])

A = dict(round1=round1, round2=round2, round3=round3, tall1=tall1, tall2=tall2, flat1=flat1, flat2=flat2, pine1=pine1, pine2=pine2, slim1=slim, wind1=wind, palm1=palm1, palm2=palm2,
         bush1=bush1, bush2=bush2, bush3=bush3, bloom1=bloom1, bloom2=bloom2, gorse1=gorse, tuft1=tuft1, tuft2=tuft2, posy1=posy1, posy2=posy2)
MODELS = {'leaf ' + k: ('crowd', f, 0) for k, f in A.items()}
LEVELS = {k: () for k in MODELS}
