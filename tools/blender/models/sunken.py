"""Stage 4, second half: what stands in open water and was not put there. The Drowned Spires, the Murk, the bell arch, a mirage, and the islands in Pip's dream.
z up, the front is -y; (x, y, z) here is (x, z, -y) in the game. Where a bell hangs, a bird sits or a lamp burns: PLACES in js/boat/baked.js (SEA_PLACES)."""
from kit import *
from small_things import rod, coil, cord, pennant
from ships import gull, lantern, cat
from rocks import block, WEED
from buildings import EDGE, openwall, poly, arch, window, archwall, shaft, roof2, bell, GRASS, GRASSD

# (trim is the stone itself, a hair lighter: pale ribs, frames and ledges read as drawn lines. The player, 26 December)
ST, STL, STD, TRIM_ = '#c6b48f', '#c9b893', '#b5a585', '#c8b792'
FR, FRL = '#b3a27e', '#998b69'     # window frames, high and near the water: they have to be as dark as the wall round them
WETG = '#56664a'
TL, TLD, COP, COPD, COPL = '#b0563a', '#954631', '#5c9f8b', '#4a8374', '#74b09c'
DARK_, GOLDD = '#2f3b44', '#c99a3a'
def SEA_(top=3.4, k=.75): return [(-5, WETG, .9), (.7, WETG, k), (top, '#9a9a72', .28), (top + 2.2, ST, 0)]


def out(M, name, grad=None, reach=1.4, wet=(-.1, .5), rise=(.86, 1.08), shade=.58): return M.finish(name, shade=shade, reach=reach, rays=64, wet=wet, rise=rise, grad=grad)


@contextlib.contextmanager
def own(M):
    """keeps its own colours, whatever the sea did to the stone"""
    M.dye = 7; yield; M.dye = 0


def ledge(M, z, r, n=4, turn=0, h=.3, o=.13, c=TRIM_): shaft(M, [(z - h / 2 - .1, r), (z - h / 2, r + o), (z + h / 2, r + o), (z + h / 2 + .06, r)], n, c, turn, plane=EDGE * .7)


def quoins(M, r, z0, z1, L, c=(STL, STD), s=1.0):
    """a few big stones that stand out at the corners. L: (corner, how far up)"""
    for k, u in L:
        with M.at(rz=k * math.pi / 2), M.at(r * .845, -r * .845, z0 + (z1 - z0) * u, rz=.0): M.box(.86 * s, .86 * s, .74 * s, c[(k + round(u * 9)) % 2], plane=.14)


def belfry(M, r, z0, z1, ow, oh, far=False, c=ST, d=.5):
    """four walls with a real arch in each"""
    for k in range(4):
        with M.at(rz=k * math.pi / 2): archwall(M, 2 * r - (0 if k % 2 else d), z0, z1, d, ow, oh, c, m=2 if far else 4, y=-r + d / 2 + (0 if k % 2 else .03), plane=0 if far else EDGE)
        if not far:
            with M.at(rz=k * math.pi / 2), M.at(0, -r - .0, z0 + .12): M.box(ow * 1.5, .5, .3, TRIM_, plane=.06)


def weedy(M, L, z=.25, s=1.0):
    for x, y, q in L: M.chunk(x, y, z, q * s, q * s, .42 * s, WEED, n=10, sq=.8)


# ------------------------------------------------------------------ the Drowned Spires: eight outlines
def square(far=False):
    """a campanile with a tiled hat. Somebody has moved in: there is a light, and the bedding hangs out"""
    M = Model(301); b = 2.35
    with M.at(ry=.055, rx=-.02):
        shaft(M, [(-4, b * 1.16), (1.0, b * 1.1), (6, b * 1.0), (10.4, b * .96)], 4, ST)
        ledge(M, 5.6, b * 1.0); ledge(M, 10.4, b * .97, o=.2, h=.36)
        belfry(M, b * .95, 10.6, 14.4, 2.3, 3.1, far); ledge(M, 14.4, b * .95, o=.26, h=.4)
        M.loft([[(x * r, y * r, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, r in ((14.55, b * 1.3), (14.8, b * 1.3), (16.2, b * .78), (19.0, .14))], lambda i, j: TLD if i == 0 else TL, plane=EDGE, crisp=.45)
        if not far:
            quoins(M, b * 1.06, .5, 5.2, [(0, .3), (0, .85), (1, .6), (2, .4), (3, .15), (3, .7)]); quoins(M, b * .99, 6, 10, [(0, .5), (1, .25), (3, .8)])
            for k, z, lit in ((0, 7.0, 1), (1, 2.4, 0), (3, 7.0, 0), (2, 2.6, 0), (0, 2.2, 0)):
                with M.at(rz=k * math.pi / 2), M.at(.0, -b * (1.02 if z > 5 else 1.07), z), own(M): window(M, 1.15, 2.0, FR if z > 5 else FRL, '#ffd58c' if lit else DARK_, out=.13, t=0.12)
            with own(M):
                with M.at(-.05, -b * 1.02 - .52, 6.35, rx=-.04): M.box(1.15, .12, 1.4, 'redD', plane=.03)
                with M.at(-.05, -b * 1.02 - .6, 6.2, rx=-.04): M.box(1.17, .05, .28, 'cream', plane=0)
            # tiles gone, and the rafters looking out
            with M.at(rz=math.pi / 2), M.at(.45, -b * 1.02, 15.62, rx=-.8): M.box(1.25, .12, 1.15, DARK_, plane=0)
            for q in (.2, .85): 
                with M.at(rz=math.pi / 2), M.at(q, -b * 1.02 - .05, 15.62, rx=-.8): M.box(.18, .16, 1.4, 'dark', plane=0)
            rod(M, (0, 0, 18.8), (.06, 0, 20.3), .08, 'iron', n=4); M.chunk(0, 0, 19.15, .26, .26, .26, GOLDD, n=10, sq=1)
            weedy(M, [(-2.6, -2.2, .7), (2.5, 1.4, .8), (.6, -2.8, .55)])
    return out(M, 'square', SEA_())


def round_(far=False):
    """bands of green marble, a copper cap; the one that leans"""
    M = Model(302); n = 6 if far else 10; b = 2.3
    with M.at(ry=-.12, rx=.03):
        S = [(-5, b * 1.22), (.8, b * 1.14), (2.6, b * 1.08), (4.4, b * 1.03), (6.2, b * 1.0), (8.0, b * .97), (9.8, b * .95), (11.6, b * .94)]
        shaft(M, S, n, lambda i, j: '#6f9080' if i in (2, 4, 6) else STL); ledge(M, 11.7, b * .94, n, o=.22, h=.38)
        m = 5 if far else 8
        for k in range(m): a = TAU * (k + .5) / m; M.beam([(b * .8 * math.cos(a), b * .8 * math.sin(a), 11.8), (b * .8 * math.cos(a), b * .8 * math.sin(a), 14.6)], .27, TRIM_, n=5 if far else 6)
        shaft(M, [(14.4, b * 1.0), (14.5, b * 1.14), (15.0, b * 1.14), (15.05, b * .9)], n, TRIM_)
        shaft(M, [(15.0, b * 1.0), (15.7, b * .96), (16.5, b * .74), (17.1, b * .4), (17.35, b * .1)], n, lambda i, j: COP if j % n not in (3,) else COPL)
        if not far:
            M.turned([(17.2, .32), (17.6, .22), (18.0, .3)], 7, COPD); rod(M, (0, 0, 17.9), (0, 0, 19.3), .08, GOLDD, n=4); M.chunk(0, 0, 18.5, .27, .27, .27, GOLDD, n=10, sq=1)
            for a, z in ((-1.57 + .314, 6.9), (-1.57 + .314, 3.1), (.314, 8.7), (3.14 + .314, 5.0), (1.57, 7.0)):
                with M.at(rz=a + math.pi / 2), M.at(0, -b * (1.075 if z < 4 else 1.0 if z < 8 else .96) * .955, z), own(M): window(M, .85, 1.8, FR, DARK_, out=.13, t=0.12)
            # a scar where the top of a bridge used to be
            with M.at(rz=.95): 
                for q, (x, z) in enumerate(((2.75, 5.6), (3.35, 5.3), (2.8, 4.6))): 
                    with M.at(x - .1, 0, z, rz=.1 * q): M.box(1.1 - .25 * q, 1.5 - .3 * q, .7, (STL, ST, STD)[q], plane=.14)
            weedy(M, [(2.4, -1.9, .8), (-2.2, 2.2, .7), (-1.9, -2.3, .7)])
    return out(M, 'round', SEA_())


def needle(far=False):
    """slim, with a copper spire that the wind has had hold of"""
    M = Model(303); b = 1.72
    with M.at(ry=.035, rx=.05):
        shaft(M, [(-4, b * 1.3), (1.2, b * 1.18), (6.8, b * 1.0), (7.2, b * .98)], 4, ST); ledge(M, 7.2, b * .98, o=.26, h=.4)
        belfry(M, b * .95, 7.4, 11.0, 1.7, 3.0, far, d=.42); ledge(M, 11.1, b * .95, o=.24, h=.4)
        L = [(11.3, b * 1.06, 0), (13.6, b * .72, 0), (16.6, b * .36, .08), (18.8, b * .16, .3), (20.2, .05, .72)]
        R = [[(o + r * math.cos(TAU * (j + .5) / 8), r * math.sin(TAU * (j + .5) / 8), z) for j in range(8)] for z, r, o in L]; M.loft(R, COP, plane=EDGE, crisp=.45)
        for x in (-1, 1):
            for y in (-1, 1):
                if (x, y) == (1, 1): continue      # (one has come down)
                with M.at(x * b * .98, y * b * .98, 11.3): M.turned([(-.1, .4), (.8, .36), (.85, .46), (1.05, .44), (2.5, .04)], 4, lambda i, j: TRIM_ if i < 3 else STD, turn=math.pi / 4)
        if not far:
            quoins(M, b * 1.12, .5, 6, [(0, .2), (0, .7), (1, .45), (2, .7), (3, .5)], s=.9)
            for k, z in ((0, 3.4), (1, 3.4), (3, 1.9), (2, 4.0)):
                with M.at(rz=k * math.pi / 2), M.at(0, -b * 1.1, z), own(M): window(M, .85, 2.1, FR, DARK_, out=.13, t=0.11)
            M.chunk(.68, .0, 20.2, .2, .2, .2, GOLDD, n=9, sq=1)
            with M.at(3.0, 2.6, -.2, rx=.5, rz=.5): M.turned([(-.8, .46), (.8, .4), (.85, .5), (1.1, .48), (2.4, .05)], 4, STD, turn=.7)          # here it lies
            weedy(M, [(-2.1, -1.7, .7), (1.9, -1.8, .6), (2.4, 2.0, .6)])
    return out(M, 'needle', SEA_())


def dome(far=False):
    """the top of a basilica: you could row in at the windows. Copper, patched, and one plate gone"""
    M = Model(304); n = 12; b = 5.9
    with M.at(ry=.045, rx=-.03):
        t = TAU / 24
        shaft(M, [(-4, b * 1.06), (.6, b * 1.02), (3.6, b)], n, ST, t); shaft(M, [(3.5, b), (3.6, b * 1.08), (4.1, b * 1.08), (4.2, b * .98)], n, TRIM_, t)
        D = [(4.1, b * .985), (5.6, b * .955), (7.1, b * .84), (8.5, b * .62), (9.5, b * .36), (9.85, b * .2)]
        shaft(M, D, n, lambda i, j: DARK_ if (i, j) == (2, 8) and not far else (COPD, COP, COP, COPL, COPL)[i], t)
        for k in range(0, n, 2 if far else 1):       # ribs
            a = t + TAU * k / n; M.beam([((r + .02) * math.cos(a), (r + .02) * math.sin(a), z) for z, r in D], .15, '#4f8f7d', n=4, end=.1)
        with M.at(0, 0, 9.8, ry=-.06):
            shaft(M, [(-.2, 1.5), (.3, 1.5), (.35, 1.0)], 8, TRIM_)
            for k in range(6): a = TAU * k / 6; rod(M, (.9 * math.cos(a), .9 * math.sin(a), .3), (.9 * math.cos(a), .9 * math.sin(a), 2.3), .17, STL, n=5)
            shaft(M, [(2.2, 1.0), (2.3, 1.3), (2.6, 1.3), (3.2, .95), (3.9, .2)], 8, lambda i, j: TRIM_ if i < 2 else COP); rod(M, (0, 0, 3.8), (0, 0, 5.0), .09, GOLDD, n=4); M.chunk(0, 0, 4.3, .32, .32, .32, GOLDD, n=10, sq=1)
        for k in range(n):
            if far and k % 2: continue
            with M.at(rz=TAU * k / n), M.at(0, -b * 1.025 * math.cos(TAU / 24), .55), own(M): window(M, 1.45, 2.6, FRL, DARK_ if k != 1 else '#ffd58c', out=.13, t=0.14, m=2 if far else 4, sill=False)
        if not far:
            for q in (-.32, .1): a = t + TAU * (8.5 + q) / n; M.beam([(r * math.cos(a), r * math.sin(a), z) for z, r in ((7.1, b * .815), (8.5, b * .605))], .11, 'dark', n=4)
            weedy(M, [(5.4, -3.2, .9), (-5.0, -3.8, 1.0), (1.6, -6.2, .8), (-6.0, 1.8, .9)])
    return out(M, 'dome', SEA_(2.4, .7), reach=1.8)


def broken(far=False):
    """a tower with its top torn off. The stairs still go up, and a fig tree has taken the best room"""
    M = Model(305); b = 2.75; d = .62
    # each wall: its outline, from left to right (seen from outside)
    W = [[(-1, 8.6), (-.55, 9.6), (-.2, 8.2), (.3, 6.6), (.62, 7.0), (1, 5.2)], [(-1, 5.2), (-.4, 4.6), (.1, 6.0), (.5, 7.8), (1, 9.4)], [(-1, 9.4), (-.5, 12.4), (.1, 13.4), (.5, 12.0), (1, 12.8)], [(-1, 12.8), (-.6, 12.0), (-.1, 9.4), (.5, 10.2), (1, 8.6)]]
    with M.at(ry=-.05, rx=-.045):
        f = lambda z: 1.12 - .012 * (z + 4); O, I = [], []
        for k, L in enumerate(W):
            c, s = (1, 0, -1, 0)[k], (0, 1, 0, -1)[k]
            for x, z in L[:-1]:
                for A, g in ((O, 0), (I, d)):
                    q = lambda h: (max(-1, min(1, x)) * (b * f(h) - g), -(b * f(h) - g))
                    A.append([(c * u - s * v, s * u + c * v, h) for h in (-4, z) for u, v in [q(h)]])
        M.loft([[p[0] for p in O], [p[1] for p in O], [p[1] for p in I], [p[0] for p in I]], ST, caps=False, plane=0 if far else EDGE, crisp=.5)
        for k, L in enumerate(W):
            with M.at(rz=k * math.pi / 2):
                for (x0, z0), (x1, z1) in ():
                    f = lambda z: 1.12 - .012 * (z + 4)
                    M.hull([(x * b * f(z), -b * f(z) + o, z) for x, zz in ((x0, z0), (x1, z1)) for z in (-4, zz) for o in (0, d)], ST if not (x0 < -.3 and k % 2) else ST, plane=0)
                if not far:
                    for x, z in L[1:-1:2]: 
                        with M.at(x * b * .95, -b * (1.1 - .012 * z) + d / 2 + .02, z - .2, rz=.12 * x): M.box(.75, d * 1.25, .62, STL, plane=.12)
        shaft(M, [(5.0, b * .95), (5.2, b * .95)], 4, STD) if far else None
        if not far:
            for k, z in ((0, 2.2), (2, 5.4), (2, 9.6), (3, 5.0), (1, 1.8)):
                with M.at(rz=k * math.pi / 2), M.at((-.35 if z > 5 else 0) * b, -b * 1.045 + .0 * z, z), own(M): window(M, 1.15, 2.0, FR, DARK_, out=.13, t=0.12)
            for q in range(7): 
                with M.at(-1.5 + q * .55, b * .55, 4.9 + q * .75): M.box(.75, 1.3, .3, STL, plane=.05)           # the stairs, inside against the back wall
            with M.at(0, 0, 4.7): M.box(b * 1.9, b * 1.9, .3, 'dark', plane=0)
            for x, l in ((-1.2, 1.2), (.1, .7), (1.3, 1.6)): M.beam([(x, 1.9, 9.0), (x + .1, 1.9 - l * 2, 9.0 - .2 * l)], .19, 'dark', n=4)
            with own(M):
                M.beam([(.7, -.4, 4.8), (.9, -.8, 6.6), (1.7, -1.4, 8.2), (2.6, -1.7, 9.0)], .3, '#7a6a55', n=6, end=.14); M.beam([(.95, -.9, 6.8), (.1, -1.6, 8.0)], .18, '#7a6a55', n=5, end=.1)
                for x, y, z, s in ((2.7, -1.7, 9.4, 1.35), (1.5, -1.5, 9.1, 1.2), (3.3, -1.0, 8.6, 1.0), (.1, -1.8, 8.6, 1.05)): M.chunk(x, y, z, s, s, s * .7, GRASSD if s < 1.2 else GRASS, n=15, sq=.8)
            weedy(M, [(-3.1, -2.4, .8), (2.8, -2.7, .7), (3.2, 1.8, .7)])
            with M.at(4.2, -2.6, -.3, rx=.3, rz=.4): M.box(1.5, 1.2, 1.3, STD, plane=.2)
    return out(M, 'broken', SEA_())


def aqueduct(far=False):
    """three arches that carry water nobody drinks. It has grown a garden"""
    M = Model(306); w = 6.5; h = 9.6; d = 1.9
    P = [-1.5 * w, -.5 * w, .5 * w, 1.5 * w]
    for i, x in enumerate(P):
        top = (h - 1.0, h - 3.2, h - 3.2, h - .2)[i]; lean = (.03, -.015, .02, -.035)[i]
        with M.at(x, 0, 0, ry=0):
            M.hull([(sx * (.98 if z > 0 else 1.2), sy * (d / 2 if z > 0 else d / 2 + .25), z) for sx in (-1, 1) for sy in (-1, 1) for z in (-4, top)], ST, plane=0 if far else EDGE)
            if not far:
                with M.at(0, 0, h - 5.6): M.box(2.36, d + .4, .42, TRIM_, plane=.08)
                with M.at(0, 0, .6): M.box(2.5, d + .5, 1.3, STD, plane=.16)
                for q in ((-1, 3.0), (1, 5.2), (-1, 7.4))[:2 + i % 2]:
                    with M.at(q[0] * .7, -d / 2, min(q[1], top - .6)): M.box(.85, .36, .62, STL if i % 2 else STD, plane=.1)
    openwall(M, P[0], P[3], h - 5.2, h, d * .96, [((P[i] + P[i + 1]) / 2, 4.65, 4.3, 3 if far else 6) for i in range(3)], ST, plane=0 if far else EDGE)
    for i in range(3):
        if not far:     # the ring of cut stones round each arch
            A = arch(4.65, 4.3, 6, (P[i] + P[i + 1]) / 2, h - 5.2)[1:-1]; B = arch(5.5, 4.72, 6, (P[i] + P[i + 1]) / 2, h - 5.2)[1:-1]
            for q in range(6):
                for s in (-1, 1): poly(M, [A[q], A[q + 1], B[q + 1], B[q]], s * d / 2 - .1, s * d / 2 + .1, ST if q % 2 else STL)
    x0, x1 = P[0] - .4, P[3] + 1.0
    for s in (-1, 1): M.hull([(x, s * (d / 2 + .12) - s * o, z) for x in (x0, x1) for o in (0, .42) for z in (h - .05, h + .55)], TRIM_, plane=.1)
    # it goes on for a little, and stops
    for s, L in ((-1, ((1.6, h - .5, 3.6), (2.7, h - 1.4, 2.1), (3.3, h - 2.7, 1.2))), (1, ((1.7, h - .9, 2.4), (2.4, h - 2.2, 1.3)))):
        for q, (l, z, t) in enumerate(L): M.hull([(P[0 if s < 0 else 3] + s * x, y, zz) for x in (.8, l) for y in (-d / 2 + .1 * q, d / 2 - .1 * q) for zz in (z - t, z)], (ST, STL, STD)[q], plane=.12)
    if not far:
        with M.at(-12.4, -.8, -.2, rx=.3, ry=.35, rz=.3): M.box(2.6, 1.7, 1.6, STD, plane=.2)
        with M.at(12.6, .9, -.5, ry=-.4, rz=-.2): M.box(2.0, 1.6, 1.6, ST, plane=.2)
        with own(M):
            for x, s in ((-7.6, .75), (-6.5, 1.05), (-5.4, .7), (4.6, 1.0), (5.7, .65)): M.chunk(x, -.1, h + .6, s, .85, s * .62, GRASS if s > .8 else GRASSD, n=13, sq=.8)
            for x, l in ((-6.7, 2.4), (-5.9, 1.5), (4.9, 2.0)): M.beam([(x, -d / 2 - .1, h + .5), (x + .1, -d / 2 - .34, h - l * .5), (x, -d / 2 - .22, h - l)], .3, GRASSD, n=5, end=.08)
            M.beam([(4.6, 0, h + .3), (4.8, 0, h + 1.8), (5.6, -.1, h + 3.0)], .17, '#7a6a55', n=5, end=.1); M.chunk(5.7, -.1, h + 3.3, 1.35, 1.1, .7, GRASSD, n=15, sq=.8); M.chunk(4.7, .1, h + 2.8, .8, .8, .5, GRASS, n=12, sq=.8)
        weedy(M, [(P[0] + .9, -1.2, .6), (P[1] - .9, -1.1, .7), (P[2] + .8, -1.2, .6), (P[3] - .9, -1.2, .7)])
    return out(M, 'aqueduct', SEA_(3.2, .7))


def saint(far=False):
    """he used to stand on a roof and look after the city. He still has it on his arm"""
    M = Model(307); n = 8 if far else 12; R0, R1 = '#c2b598', '#aa9d80'
    with M.at(ry=-.05, rx=.04, s=1.38):
        def robe(L, fold=.09, c=R0):
            R = []
            for z, rx, ry, oy in L: R.append([(rx * (1 + (fold if j % 2 else -fold)) * math.cos(TAU * (j + .5) / n), oy + ry * (1 + (fold if j % 2 else -fold)) * math.sin(TAU * (j + .5) / n), z) for j in range(n)])
            M.loft(R, c, plane=0 if far else EDGE * .5, crisp=.42)
        robe([(-3, 2.05, 1.9, 0), (.4, 1.8, 1.65, 0), (2.3, 1.42, 1.25, 0)], .1); robe([(2.2, 1.42, 1.22, 0), (3.4, 1.5, 1.22, -.02), (4.3, 1.42, 1.05, .02), (4.8, .8, .7, .06)], .04)
        shaft(M, [(2.12, 1.44), (2.2, 1.55), (2.5, 1.55), (2.55, 1.42)], n, R1)
        # a mantle over the shoulders, down the back
        M.loft([[(x * w, y, z) for x, y in ((-1, -.55 * w), (-1.05, .5), (-.6, 1.15 * w), (.6, 1.15 * w), (1.05, .5), (1, -.55 * w), (.55, .2), (-.55, .2))] for z, w in ((1.2, 1.5), (3.0, 1.55), (4.4, 1.35), (4.95, .72))], R1)
        # the head: bowed a little; brow, nose, a beard like a waterfall
        with M.at(0, -.18, 5.5, rx=.16):
            M.chunk(0, .05, .1, .68, .66, .8, R0, n=22, sq=.85)
            if not far:
                M.hull([(-.1, -.66, .26), (.1, -.66, .26), (-.15, -.92, -.1), (.15, -.92, -.1), (0, -.6, -.16)], R0)
                for s in (-1, 1):
                    with M.at(s * .27, -.585, .06, ry=s * .2): M.box(.26, .08, .07, '#6b614e', plane=0)
            M.hull([(-.56, -.35, -.06), (.56, -.35, -.06), (-.4, -.66, -.22), (.4, -.66, -.22), (-.42, -.8, -.75), (.42, -.8, -.75), (0, -.95, -.8), (-.12, -.85, -1.75), (.12, -.85, -1.75), (-.4, -.4, -.8), (.4, -.4, -.8)], R1)
            for s in (-1, 1): M.hull([(s * .5, -.3, .5), (s * .72, -.1, .3), (s * .78, -.05, -.5), (s * .5, -.3, -.5), (s * .5, .4, -.6), (s * .7, .4, .3), (s * .2, .5, .8)], R1)
        with M.at(.0, .5, 5.75, rx=math.pi / 2 - .1), own(M):         # the halo: the sea has had a bite of it
            m = 14; Q = [TAU * j / m + 1.1 for j in range(m - 1)]
            M.loft([[(r * math.cos(a), r * math.sin(a), z) for r, z in ((1.28, -.08), (1.6, -.08), (1.6, .08), (1.28, .08))] for a in Q], GOLDD)
        # one hand out for whoever comes by
        M.beam([(1.25, -.1, 4.2), (1.95, -.6, 3.75), (2.5, -1.35, 4.35)], .5, R0, n=7, end=.33); M.beam([(2.38, -1.2, 4.2), (2.6, -1.5, 4.5)], .52, R1, n=7, end=.46)
        M.chunk(2.75, -1.65, 4.72, .36, .42, .16, R0, n=12); 
        if not far:
            for q in (-.2, .02, .24): rod(M, (2.75 + q, -1.85, 4.74), (2.86 + q, -2.25, 4.86), .1, R0, n=4)
        # and on the other arm the city, as it was
        M.beam([(-1.25, -.05, 4.2), (-1.75, -.7, 3.2), (-.75, -1.45, 3.15)], .5, R0, n=7, end=.36)
        with M.at(-1.12, -1.45, 3.5, ry=-.06):
            M.box(1.5, 1.0, .24, R1, plane=.05)
            with M.at(-.42, 0, .75): M.box(.46, .46, 1.35, TRIM_, plane=.03); M.turned([(.66, .42), (1.3, .03)], 4, TL if False else R1, turn=math.pi / 4)
            with M.at(.3, 0, .38): shaft(M, [(0, .36), (.2, .36), (.42, .27), (.55, .06)], 7, TRIM_)
            with M.at(.05, -.3, .3): M.box(.35, .3, .5, TRIM_, plane=.03)
        if not far: weedy(M, [(1.7, -1.0, .55), (-1.6, -1.2, .6), (.2, -1.9, .45), (1.2, 1.5, .6)], .1)
    return out(M, 'saint', [(-5, WETG, .9), (.6, WETG, .72), (2.8, '#9a9a72', .3), (5.4, R0, 0)], reach=1.2)


def roof(far=False):
    """the attic of a great house. There is a light in the dormer, and his boat is tied to the chimney"""
    M = Model(308); L = 8.2; H = 4.7; W = 5.4
    with M.at(ry=.035):
        for s in (-1, 1):
            for i in range(4):       # four broad courses, each a little over the next
                u0, u1 = i / 4, (i + 1) / 4 + .04; R = []
                for q in range(6):
                    x = -L + 2 * L * q / 5; dip = -.38 * math.sin(math.pi * q / 5) * (.4 + .6 * u0)
                    p = lambda u, o: (x, s * (W * (1 - u) + o * .6), -1.7 + (H + 1.7) * u + dip + o)
                    R.append([p(u0, 0), p(u0, .3), p(min(1, u1), .16), p(min(1, u1), -.05)])
                M.loft(R, TL if i % 2 else TLD, plane=0 if far else EDGE * .6, crisp=.6)
            poly(M, [(-W * .93, -1.8), (W * .93, -1.8), (0, H - .25)], -.2, .2, ST) if False else None
        for s in (-1, 1): M.hull([(s * (L - .55) + o, y, z) for o in (-.2, .2) for y, z in ((-W * .92, -1.7), (W * .92, -1.7), (0, H - .35))], ST, plane=0 if far else EDGE)
        M.loft([[(-L - .15 + (2 * L + .3) * q / 5, y, H - .38 * math.sin(math.pi * q / 5) + z) for y, z in ((-.34, .02), (0, .42), (.34, .02), (0, -.1))] for q in range(6)], TLD)
        for x, y, h in ((-4.7, .9, 7.4), (4.6, 1.0, 7.0)):
            with M.at(x, y, h / 2 + 1, ry=.03 if x < 0 else -.05):
                M.box(1.5, 1.35, h - 2, STD, plane=.12)
                with M.at(0, 0, h / 2 - .9): M.box(1.95, 1.8, .45, TRIM_, plane=.1)
                if not far and x < 0:
                    for q in (-.38, .38): 
                        with M.at(q, 0, h / 2 - .35): M.turned([(-.4, .3), (.5, .24)], 7, TL)
        with M.at(-.3, -2.3, 2.2):              # the dormer
            M.box(2.5, 2.9, 2.3, STL, plane=.08)
            with M.at(0, -.0, 1.1): roof2(M, 2.5, 2.9, 0, 1.2, TLD, over=.35, sag=.12, k=2)
            M.hull([(x, y, z) for y in (-1.4, 1.4) for x, z in ((-1.2, 1.1), (1.2, 1.1), (0, 2.15))], STL)
            with M.at(0, -1.45, -.65), own(M): window(M, 1.1, 1.5, FR, '#ffd58c', out=.13, t=0.12, m=2 if far else 4)
        if not far:
            with own(M):
                with M.at(4.55, 1.0, 7.25):    # a stork's idea of a house
                    for r_, z, w in ((1.05, .15, .24), (.98, .42, .22)): coil(M, r_, z, w, '#8a6f4a' if z < .3 else '#a4885c', n=9, k=4)
                    M.turned([(-.1, 1.0), (.35, .9)], 8, '#6e5738'); 
                    for a, l in ((.4, .9), (2.7, 1.0), (4.6, .8)): rod(M, (.8 * math.cos(a), .8 * math.sin(a), .4), (.8 * math.cos(a) - l * math.sin(a), .8 * math.sin(a) + l * math.cos(a), .75), .07, '#6e5738', n=3)
                with M.at(-3.2, -5.9, .1, rz=.25, ry=.0):    # his boat
                    M.loft([[(x, w * a, z * e + .0) for a, e in ((-1, 1), (-.75, .1), (0, -.35), (.75, .1), (1, 1), (.8, .95), (.55, .3), (-.55, .3), (-.8, .95))] for x, w, z in ((-1.9, .62, .62), (-.6, .85, .52), (.8, .72, .58), (2.0, .08, .95))], lambda i, j: 'teal' if j in (0, 3) else 'cream' if j in (4, 8) else 'dark' if j in (1, 2) else 'wood')
                    with M.at(-.3, 0, .42): M.box(.34, 1.3, .1, 'woodL', plane=.02)
                    rod(M, (-1.4, -.2, .55), (1.3, .3, .7), .06, 'woodL', n=4)
                M.beam([(-5.0, -5.4, .8), (-4.9, -3.0, 2.6), (-4.7, .2, 5.2)], .045, '#a08c66', n=3)
                with M.at(-4.7, .9, 5.1): coil(M, 1.02, 0, .08, 'rope', n=8, k=3)
                with M.at(2.4, -2.55, 2.45, rx=-1.571 + .87): M.box(1.3, .9, .12, DARK_, plane=0)          # a hole, with laths over it
                for q in (-.35, .3): 
                    with M.at(2.4 + q, -2.6, 2.52, rx=.87): M.box(.16, .14, 1.35, 'woodL', plane=0)
                cat(M, 1.4, -.1, H - .15, rz=2.9, s=1.6, c='#4a4650', belly='#8a8078', eye='#d9e07a')
            weedy(M, [(6.4, -5.2, .9), (3.2, -5.4, .7), (-7.0, -5.0, .8)], .15)
    return out(M, 'roof', [(-3, WETG, .85), (.35, WETG, .55), (1.4, TLD, .1), (2.4, TL, 0)], reach=1.3)


# ------------------------------------------------------------------ the bell arch. The bell hangs at 8.7 in the middle; you sail through
def bellarch():
    M = Model(310); r = M.rnd; c = ('#a39a8a', '#aba291', '#989080')
    for s in (-1, 1):
        z = -4.0
        for i, h in enumerate((2.0, 1.9, 1.7, 1.6, 1.5, 1.4) if s < 0 else (2.2, 1.7, 1.9, 1.4, 1.5, 1.4)):
            t = 1 - .012 * (z + 4)
            with M.at(s * (3.75 - .02 * i) + r.uniform(-.09, .09), r.uniform(-.08, .08), z + h / 2, rz=r.uniform(-.07, .07), ry=r.uniform(-.015, .015)): M.box(2.05 * t, 2.2 * t, h - .04, c[(i * 2 + (s > 0)) % 3], plane=EDGE)
            z += h
        with M.at(s * 3.7, 0, z + .14): M.box(2.5, 2.6, .5, c[1], plane=.14)
    n = 7; z0 = 6.35; R0, R1 = 2.72, 4.55
    for k in range(n):
        a, b = math.pi * k / n + .012, math.pi * (k + 1) / n - .012; o = 1.2 if k == 3 else 1.04 + .05 * (k % 2); q = .42 if k == 3 else .0; dz = -.12 if k == 4 else 0
        f = lambda R, t: (R * math.cos(t), z0 + R * math.sin(t) * .96 + dz)
        M.hull([(x, y, z) for x, z in (f(R0 - q * .3, a), f(R0 - q * .3, b), f(R1 + q, a), f(R1 + q, b)) for y in (-o, o)], c[(k * 2) % 3] if k != 3 else '#b9b09e', plane=EDGE)
    for s in (-1, 1): M.hull([(s * x, y, z) for y in (-.95, .95) for x, z in ((4.6, 6.7), (4.75, 9.6 if s < 0 else 8.4), (3.5, 9.7 if s < 0 else 9.0), (2.9, 9.9 if s < 0 else 9.4), (4.0, 7.4))], c[2], plane=.2)
    for s in (-1, 1):     # on the keystone, both sides: a face with its eyes shut, and waves for hair
        with M.at(0, 0, 10.05, rz=0 if s < 0 else math.pi):
            M.chunk(0, -1.2, .1, .52, .34, .66, '#c2b9a6', n=20, sq=.9); M.hull([(-.1, -1.45, .2), (.1, -1.45, .2), (-.14, -1.68, -.1), (.14, -1.68, -.1), (0, -1.4, -.16)], '#c2b9a6')
            for q in (-1, 1):
                with M.at(q * .22, -1.51, .16, ry=q * .15): M.box(.24, .08, .07, '#6b6357', plane=0)
                M.beam([(q * .1, -1.35, .72), (q * .5, -1.3, .6), (q * .68, -1.2, .1), (q * .56, -1.15, -.5), (q * .8, -1.1, -.75)], .15, c[2], n=5, end=.08)
            with M.at(0, -1.5, -.28): M.box(.26, .08, .06, '#6b6357', plane=0)
    # two watchers stood on it. One still does
    with M.at(-4.0, 0, 9.65):
        M.box(1.5, 1.4, .4, c[1], plane=.1); M.turned([(.2, .66), (1.4, .5), (2.1, .58), (2.5, .3)], 8, c[1]); M.chunk(0, -.04, 2.75, .36, .36, .42, c[0], n=14, sq=.9); M.hull([(-.42, -.1, 2.6), (.42, -.1, 2.6), (-.4, .4, 2.5), (.4, .4, 2.5), (0, .2, 3.35), (-.35, -.25, 3.0), (.35, -.25, 3.0)], c[2])
        for q in (-1, 1): M.beam([(q * .5, 0, 2.1), (q * .5, -.35, 1.5), (q * .06, -.6, 1.7)], .15, c[1], n=5)
    with M.at(4.0, 0, 8.85, rz=.2):
        M.box(1.5, 1.4, .4, c[1], plane=.1)
        for q in (-1, 1): 
            with M.at(q * .24, -.1, .38): M.box(.3, .6, .4, c[0], plane=.07)
    with own(M):
        M.chunk(2.6, -.3, 10.0, .9, .8, .3, 'moss', n=12); M.chunk(-2.5, .5, 10.25, .8, .7, .28, 'moss', n=12); M.beam([(2.9, -.95, 9.8), (3.05, -1.2, 9.0), (2.95, -1.12, 8.2)], .24, GRASSD, n=5, end=.06)
        rod(M, (0, 0, 9.3), (0, 0, 8.7), .13, 'iron', n=5)
        weedy(M, [(-4.6, -1.1, .6), (-2.9, -1.2, .5), (4.7, -.9, .6), (2.8, 1.1, .55)], .2)
    return out(M, 'bellarch', SEA_(2.6, .7), reach=1.2)


def bigbell(): M = Model(311); bell(M, 0, 1.03, n=11); return M.finish('bell', shade=.5, reach=.6, wet=None, rise=(.88, 1.1))


# ------------------------------------------------------------------ the Murk: heavy at the foot, thin at the top, where the fog leaves them
BK = ('#3d414c', '#474b56', '#353944')
MURKG = [(-4, '#2c3436', .7), (.5, '#39433f', .55), (3, '#454a54', .1), (14, '#6a7480', .28)]


def columns(M, L, r=1.25, far=False):
    """broken columns of basalt that stand shoulder to shoulder: (q, p, height)"""
    for i, (q, p, h) in enumerate(L):
        x, y = (p + (q & 1) * .5) * r * 1.76, q * r * 1.53; t = M.rnd.uniform(0, TAU); s = M.rnd.uniform(.05, .22)
        R = [[(x + lean * z * .0 + r * k * math.cos(TAU * j / 6 + math.pi / 6), y + r * k * math.sin(TAU * j / 6 + math.pi / 6), z + (s * r * math.cos(TAU * j / 6 - t) if e else 0)) for j in range(6)] for z, k, e, lean in ((-4, 1.03, 0, 0), (h - .16, .955, 1, 0), (h, .84, 1, 0))]
        R = [R[0], R[1]]
        M.loft(R, lambda f, _, i=i: '#5d626b' if f.normal.z > .7 else BK[i % 3], facet=True, plane=0 if far else EDGE * 1.1, crisp=.6)


def m_stack(far=False):
    """an organ nobody plays"""
    M = Model(320)
    with M.at(ry=.05, rx=-.03): columns(M, [(0, 0, 15.5), (0, -1, 11.4), (0, 1, 12.6), (1, 0, 13.6), (1, -1, 9.0), (-1, 0, 9.8), (-1, -1, 7.0), (0, -2, 5.2), (0, 2, 5.6), (1, 1, 7.4), (-1, 1, 3.6), (2, 0, 6.2), (-2, 0, 3.0), (-2, -1, 1.5), (2, -1, 4.0), (-1, -2, 1.9)], far=far)
    if far: return murk(M, 'stack')
    with own(M):
        M.chunk(.75, 0, 15.5, .7, .7, .14, 'bone', n=10)
        with M.at(-.55, -4.7, 2.0, rz=.1):      # somebody once tied up here
            M.beam([(.45 * math.cos(TAU * q / 8), -.12, .45 * math.sin(TAU * q / 8)) for q in range(9)], .11, '#7a4a38', n=5); M.chunk(0, .02, .52, .24, .2, .2, 'iron', n=8); M.beam([(0, -.2, -.45), (.12, -.3, -1.3), (-.1, -.2, -2.4)], .11, 'rope', n=5)
    return murk(M, 'stack')


def m_stool(far=False):
    """a low heap of columns, and on it a chair, looking out. It is always dry"""
    M = Model(321)
    with M.at(ry=-.03): columns(M, [(0, 0, 4.6), (0, -1, 3.4), (0, 1, 5.6), (1, 0, 6.6), (1, -1, 4.8), (-1, 0, 2.7), (-1, 1, 3.6), (0, 2, 3.1), (1, 1, 7.8), (2, 1, 5.2), (2, 0, 4.0), (-1, -1, 1.4), (0, -2, 1.7), (-2, 0, 1.1), (-2, 1, 1.9), (2, 2, 2.2), (1, -2, 2.0)], 1.4, far)
    if far:
        with own(M), M.at(.1, -.1, 4.68, rz=.35, s=1.35): M.hull([(x, y, z) for x in (-.5, .5) for y in (-.5, .5) for z in (0, 1)], 'wood'); M.hull([(x, y, z) for x in (-.5, .5) for y in (.35, .5) for z in (1, 2.2)], '#7a4038')
        return murk(M, 'stool')
    with own(M), M.at(.1, -.1, 4.68, rz=.35, s=1.35):
        for x in (-.4, .4): M.beam([(x, .38, 0), (x, .4, .9), (x * .95, .52, 2.2)], .08, 'woodM', n=4); rod(M, (x, -.38, 0), (x * .96, -.36, .9), .08, 'woodM', n=4)
        with M.at(0, 0, .9): M.box(1.05, .98, .13, 'wood', plane=.03)
        for z in (1.35, 1.8): 
            with M.at(0, .47 + (z - 1.3) * .08, z, rx=-.08): M.box(.95, .08, .27, 'wood', plane=.02)
        with M.at(-.05, .3, 1.55, rx=-.1): M.box(.8, .12, 1.0, '#7a4038', plane=.03)
        with M.at(.85, -.2, 0): M.turned([(0, .22), (.32, .2)], 7, 'stoneL')
    return murk(M, 'stool')


def cage(M, x, y, z, far=False):
    """a lantern round the light the game hangs there: that one is a metre across, its middle .25 under (x, y, z)"""
    with M.at(x, y, z - .25):
        M.turned([(-.72, .3), (-.66, .76), (-.5, .76)], 6, 'iron'); M.turned([(.5, .8), (.6, .84), (.98, .26), (1.12, .24)], 6, '#4a3a32')
        if not far:
            for k in range(6): a = TAU * k / 6; rod(M, (.68 * math.cos(a), .68 * math.sin(a), -.55), (.68 * math.cos(a), .68 * math.sin(a), .55), .06, 'iron', n=4)
        M.beam([(0, 0, 1.05), (0, 0, 1.45)], .08, 'iron', n=4)


def lamppost(M, h, s=1, far=False, seed=0):
    """a trunk that somebody carried out here; the lamp hangs at (1.75 s, 0, h)"""
    M.beam([(-.1 * s, 0, -4), (0, .02, h * .45), (.05 * s, 0, h + 1.9)], .52, 'dark', n=7, end=.3)
    M.turned([(-1, .78), (.7, .74), (1.0, .62)], 7, 'stoneD'); M.turned([(h * .32, .5), (h * .32 + .4, .49)], 7, 'rope') if not far else None
    M.beam([(-.55 * s, 0, h + 1.35), (.9 * s, 0, h + 1.62), (2.1 * s, 0, h + 1.38)], .2, 'woodM', n=5, end=.15); M.beam([(.12 * s, 0, h - .1), (.6 * s, 0, h + .9), (1.25 * s, 0, h + 1.5)], .15, 'woodM', n=5)
    M.chunk(.06 * s, 0, h + 1.95, .42, .42, .16, '#5d626b', n=9); cage(M, 1.75 * s, 0, h, far)
    if not far:
        for k in range(5): z = 1.7 + k * .95; M.beam([(-.06, -.75, z), (.0, .0, z + .02), (.02, .75, z - .02)], .09, 'woodM', n=4)
        with M.at(-.3 * s, -.55, h * .62, ry=.0, rz=.1): M.box(.9, .1, .55, '#8f8468', plane=.03)


def m_lamp(far=False):
    M = Model(322)
    with M.at(ry=.09, rx=.03): lamppost(M, 6.6, 1, far)
    if not far: M.chunk(-.7, -.5, .3, .5, .5, .4, WEED, n=9); M.chunk(.8, .4, -.1, .6, .5, .5, 'stoneD', n=10, plane=.1)
    return murk(M, 'lamp')


def m_pair(far=False):
    """two posts and a rope with bells between them: a gate, if you have ears"""
    M = Model(323)
    for s in (-1, 1):
        with M.at(s * 6.5, 0, 0, ry=-.05 * s): lamppost(M, 7.8 if s < 0 else 8.4, s, far)
    a, b = Vector((-6.9, 0, 9.4)), Vector((6.9, 0, 10.0)); P = [a.lerp(b, t) - Vector((0, 0, 3.0 * math.sin(math.pi * t))) for t in [i / 8 for i in range(9)]]; M.beam(P, .11, 'rope', n=4)
    for i, q in ((2, .62), (4, .8), (6, .56)):
        if far and i != 4: continue
        with M.at(*P[i], ry=.12 * (i - 4)), own(M): bell(M, -.1, q, '#a88a4c', '#83683a', n=8)
    if not far:
        for i in (1, 3, 5, 7):
            p = P[i]; M.hull([p + Vector((x, y, z)) for x, y, z in ((-.26, -.03, 0), (.26, .03, 0), (-.2, .04, -.75), (.12, -.04, -.95), (.24, .0, -.5))], ('#8a4238', '#8f8468')[i // 2 % 2])
    return murk(M, 'pair')


def m_ribs(far=False):
    """a ship with nothing left to lose"""
    M = Model(324)
    with M.at(ry=.1, rz=.0):
        for k in range(7):
            x = (k - 3) * 2.05; w = 3.0 * math.sqrt(1 - ((k - 3) / 4.4) ** 2)
            for s in (-1, 1):
                h = {(1, -1): 2.0, (4, 1): 2.6, (5, -1): 3.4}.get((k, s), 4.7 + .35 * ((k * 5) % 3) + .12 * k)
                P = [(x, 0, -2.4), (x, s * w * .72, -1.2), (x + .05, s * w * 1.05, .9), (x + .1, s * w * 1.0, 2.9), (x + .2, s * w * .72, 5.0)]
                Q = [p for p in P if p[2] < h] ; Q.append((x + .15, s * w * (.85 if h > 4 else 1.02), h)); M.beam(Q, .42, ('dark', '#5d4a3c', '#4f4038')[k % 3], n=3 if far else 5, end=.26 if far else .2)
        M.beam([(-7.4, 0, -2.2), (5.5, 0, -2.4), (7.8, 0, .2), (9.0, 0, 3.6), (9.3, 0, 7.4)], .55, '#4f4038', n=6, end=.34)       # keel and stem, in one line
        for z, a, b in ((.9, -5.2, 5.0), (2.3, -5.4, 2.4)): M.beam([(x, -3.12 * math.sqrt(max(.1, 1 - (x / 9.2) ** 2)) - .12, z + .12 * x / 5) for x in (a, a * .4, 0, b * .5, b)], .27, 'woodM', n=4)
        M.beam([(-3.5, 3.0, 1.6), (0, 3.18, 1.7), (3.6, 2.8, 1.9)], .27, 'woodM', n=4)
        M.beam([(-1.1, 0, -2), (-1.3, .1, 3), (-2.0, .2, 6.6)], .38, '#5d4a3c', n=6, end=.27)       # what is left of the mast, and of a flag
        with own(M): M.hull([(-2.0, .1, 6.4), (-2.0, .2, 5.4), (-3.4, -.1, 6.0), (-3.2, .0, 5.5), (-4.1, .1, 5.5), (-2.0, .26, 6.4), (-3.3, .05, 5.9)], '#8a4238')
        M.chunk(-6.2, -1.2, -.1, 1.0, .9, .6, WEED, n=11); M.chunk(3.4, -2.2, -.1, 1.1, .8, .55, WEED, n=11)
    return murk(M, 'ribs')


def m_bow(far=False):
    """she ran up on the columns so hard that she is still there"""
    M = Model(325); columns(M, [(0, 0, 1.7), (0, -1, 2.3), (0, 1, 1.2), (1, 0, 2.6), (1, -1, 1.5), (-1, 0, .9), (-1, 1, 1.8), (0, -2, 1.1), (1, 1, 1.9), (-1, -1, 1.4), (2, 0, 1.3), (-2, 0, .9)], 1.5, far)
    with M.at(-1.4, .2, 1.4, ry=-.34, rx=.1):
        # half a hull: strakes that end where they broke
        U = [(-3.6, 2.35, 4.2, .1), (-1.2, 2.55, 4.3, -.2), (1.6, 2.3, 4.6, -.1), (4.2, 1.5, 5.1, .5), (6.2, .35, 5.8, 1.6)]
        for s in (-1, 1):
            for q in range(5):
                a, b = q / 5, (q + 1) / 5 + .012; R = []
                for i, (x, w, top, k) in enumerate(U):
                    if i == 0: x += (0, 1.3, .3, 1.7, .8)[q] * (1 if s > 0 else .7)
                    f = lambda t, o: (x, s * (w * (math.sin(math.pi / 2 * min(1, t * 1.25)) ** .75) + o), k + (top - k) * t); R.append([f(a, 0), f(a, .16), f(b, .16), f(b, 0)])
                M.loft(R, 'gold' if False else ('#6b5038', '#75593f', '#6b5038', '#8a4238', '#75593f')[q])
            M.beam([(x, s * (w + .16), top) for x, w, top, k in U], .24, '#4f4038', n=5)
        for x, w in () if far else ((-2.7, 2.45), (-.6, 2.5), (1.5, 2.2)):
            for s in (-1, 1): M.beam([(x, 0, -.2), (x, s * w * .8, .9), (x, s * w * .92, 4.3 + (.8 if x < -2 else 0))], .24, '#4f4038', n=5, end=.17)
        M.beam([(-3.8, 0, -.1), (2.4, 0, -.25), (4.8, 0, .7), (6.4, 0, 3.0), (6.75, 0, 6.6)], .38, '#4f4038', n=6, end=.3); M.beam([(5.0, 0, 5.3), (8.4, .05, 6.5), (11.4, .1, 7.3)], .33, 'woodM', n=6, end=.18)
        M.hull([(x, y, z) for x, y in ((2.0, -2.0), (2.0, 2.0), (4.2, -1.35), (4.2, 1.35), (5.7, 0)) for z in (4.2, 4.42)], 'wood')
        M.beam([(.4, 0, 0), (.6, .1, 5), (.2, .5, 10.4)], .38, '#5d4a3c', n=7, end=.24); M.beam([(-1.9, .8, 7.9), (.3, .35, 8.3), (2.2, -.1, 8.3)], .18, 'woodM', n=5)
        with own(M):       # her name-lady under the bowsprit, hands over her eyes
            if not far:
              with M.at(6.6, 0, 4.0, ry=.45): M.turned([(-1.6, .1), (-.4, .42), (.35, .5), (.8, .22)], 7, '#8f9aa0'); M.chunk(.1, 0, 1.1, .32, .3, .36, '#c9b49a', n=12, sq=.9); M.chunk(-.08, 0, 1.22, .38, .36, .36, '#8a5a34', n=12); M.beam([(0, -.4, .55), (.4, -.38, .85), (.4, -.1, 1.15)], .1, '#c9b49a', n=4); M.beam([(0, .4, .55), (.4, .38, .85), (.4, .1, 1.15)], .1, '#c9b49a', n=4)
            M.hull([(-1.7, .75, 7.8), (.2, .4, 8.15), (-1.4, .9, 6.2), (-.4, .6, 5.6), (-1.7, .8, 7.8), (.2, .46, 8.15), (-1.3, 1.0, 6.2)], '#8f8a7c')
    return murk(M, 'bow')


def m_sign(far=False):
    """five boards, five opinions. One of them points down"""
    M = Model(326)
    with M.at(ry=.07, rx=-.04):
        M.beam([(0, 0, -4), (0, 0, 3), (.05, 0, 9.4)], .46, 'dark', n=7, end=.28); M.turned([(-1, .82), (.6, .78), (.95, .6)], 7, 'stoneD'); M.chunk(.05, 0, 9.5, .4, .4, .2, '#5d626b', n=9)
        def board(z, a, l, c, tilt=0, w=.95):
            with M.at(.02, 0, z, rz=a), M.at(0, -.36, 0, ry=tilt):
                M.hull([(x, y, q) for y in (-.09, .09) for x, q in ((-.75, -w / 2), (-.75, w / 2), (l, w / 2), (l + .65, 0), (l, -w / 2))], c, plane=.09)
                if not far:
                    with M.at(l * .42, -.1, 0): M.box(l * .8, .06, .17, '#4a4038', plane=0)
                    M.chunk(0, -.13, .12, .09, .06, .09, 'iron', n=7, sq=1)
        board(8.4, .25, 2.7, '#a89c80', .05); board(7.2, 2.7, 2.3, '#7d4038', -.07); board(6.05, -.75, 2.9, '#4f6b70', .02); board(4.95, 1.75, 2.2, '#a89c80', .1)
        board(3.9, -.15, 1.7, '#8a7a5a', 1.32)        # (its nail gave way. Or not)
        if not far:
            with M.at(-.45, -.1, 9.0): M.beam([(.5, 0, .1), (-.3, 0, .15), (-.75, 0, .0)], .08, 'iron', n=4)
            M.chunk(-.6, -.5, .3, .5, .45, .4, WEED, n=9)
    return murk(M, 'sign')


def murk(M, name): return M.finish(name, shade=.58, reach=1.3, rays=64, wet=(-.05, .6), rise=(.84, 1.1), grad=MURKG)


# ------------------------------------------------------------------ what is not there
def mirage():
    """too good to be true: one peak, one palm, and the same again upside down. It hangs over the water at half its own height (the game makes it half see-through)"""
    M = Model(330); Z = 5.2; H = '#efe0e6'
    for s, sq in ((1, 1.0), (-1, .62)):
        f = lambda z: Z + s * z * sq; K = 1 if s > 0 else 1.06
        def lo(R, col): M.loft([[(x, y, f(z)) for x, y, z in (r if s > 0 else r)] for r in R], col, K)
        ring = lambda cx, cy, r, z, n=11, e=.72, j=0: [(cx + r * (1 + .1 * math.sin(3.1 * q + j)) * math.cos(TAU * q / n), cy + r * e * (1 + .1 * math.sin(3.1 * q + j)) * math.sin(TAU * q / n), z) for q in range(n)]
        lo([ring(0, 0, 21, 0), ring(0, 0, 20.4, .7), ring(1, 0, 15.5, 1.5), ring(3, 1, 11.5, 2.6)], lambda i, j: '#f0dcae' if i < 2 else '#93cfae')
        lo([ring(5, 1, 9.6, 1.6, 8, .8, 1), ring(5.6, 1, 6.6, 6.5, 8, .8, 1), ring(6.4, 1, 3.6, 11.5, 8, .8, 1), ring(7.6, 1, 1.5, 15.4, 8, .8, 1), ring(8.6, 1, .3, 17.2, 8, .8, 1)], lambda i, j: ('#86c3b4', '#9accc4', '#c0dfe0', '#eef3f0')[i])
        lo([ring(-3.5, 1.5, 5.5, 1.6, 7, .8, 2), ring(-3.8, 1.5, 3.4, 4.0, 7, .8, 2), ring(-4, 1.5, .8, 5.4, 7, .8, 2)], '#8fcdb0')
        P = [(-11.5, -2, .9), (-11.0, -2, 5.0), (-9.6, -2, 8.8), (-7.6, -2, 11.6)]; M.beam([(x, y, f(z)) for x, y, z in P], .62, '#c99ab8', n=6, end=.38)
        for k in range(8):
            a = TAU * k / 8 + .2; c, sn = math.cos(a), math.sin(a); l = 5.0 + .5 * (k % 2); T = (-7.6, -2, 11.7)
            for q in (-1, 1):       # a leaf: a roof of two strips, thick and folded
                M.loft([[(T[0] + c * r - sn * w * o, T[1] + sn * r + c * w * o, f(T[2] + z + t)) for o, t in ((0, .32), (q, -.12), (q, -.26), (0, .1))] for r, z, w in ((.2, .1, .3), (l * .45, .95, .95), (l * .8, .1, .75), (l, -1.5, .08))], '#d6a4cf' if k % 2 else '#c793c6')
        for x, y in ((-7.2, -2.5), (-8.2, -2.4), (-7.4, -1.4)): M.chunk(x, y, f(11.0), .55, .55, .55, '#f0b98a', n=9, sq=1)
    M.loft([[((24.5 * r) * math.cos(TAU * q / 12), 16 * r * math.sin(TAU * q / 12), Z + z) for q in range(12)] for r, z in ((.8, -.45), (1, 0), (.8, .45))], H)
    return M.finish('mirage', shade=.3, reach=2, rays=48, wet=None, rise=(1, 1), grad=[(-6, H, .75), (1.5, H, .45), (Z, H, .1), (Z + 8, H, 0)])


HILL, HILLD, SKYB = '#86a568', '#6b8c5a', '#8fb7d8'
def hill(M, r, h, x=0, y=0, n=12, c=HILL, e=1.0):
    """one round hill, as she draws them"""
    R = [[(x + q * r * (1 + .03 * math.sin(2.3 * j + r)) * math.cos(TAU * j / n), y + q * r * e * (1 + .03 * math.sin(2.3 * j + r)) * math.sin(TAU * j / n), z * h) for j in range(n)] for q, z in ((1.05, -.3), (1.0, .1), (.88, .42), (.66, .74), (.36, .95), (.1, 1.0))]
    M.loft(R, lambda i, j: HILLD if i == 0 else c)


def shore(M, r, n=13):
    r *= .93
    M.loft([[(q * r * (1 + .06 * math.sin(2.9 * j)) * math.cos(TAU * j / n), q * r * (1 + .06 * math.sin(2.9 * j)) * math.sin(TAU * j / n), z) for j in range(n)] for q, z in ((1.1, -1.6), (1.02, .5), (.94, 1.15), (.8, 1.55))], lambda i, j: '#c2ae86' if i < 2 else '#d6c496', plane=EDGE, crisp=.42)


def lolly(M, x, y, z, s=1.0, c='#5f8a4e', fruit=True):
    """a tree: a stick and a ball"""
    M.beam([(x, y, z - .5), (x + .1 * s, y, z + 2.0 * s), (x, y, z + 4.2 * s)], .42 * s, '#8a5f3c', n=7, end=.3 * s); M.chunk(x, y, z + 5.6 * s, 2.3 * s, 2.2 * s, 2.15 * s, c, n=44, sq=1)
    if fruit:
        for a, b in ((-1.9, .2), (-1.2, -.35), (-.6, .3), (-2.6, -.1), (.4, .1), (1.6, .3), (2.6, .0), (-1.5, .75)): M.chunk(x + 2.22 * s * math.cos(a) * math.cos(b), y + 2.12 * s * math.sin(a) * math.cos(b), z + 5.6 * s + 2.1 * s * math.sin(b), .34 * s, .34 * s, .34 * s, 'red', n=9, sq=1)


def path(M, P, w=.75):
    """stepping stones to the door"""
    for k, (x, y, z) in enumerate(P): M.chunk(x, y, z, w, w * .66, .16, '#e6d5ab', n=9)


def dream_a():
    """one hill, one tree, one door. The door is in the hill"""
    M = Model(340); shore(M, 12.5); hill(M, 9.9, 7.6, .6, 1.2)
    with M.at(-.4, -7.0, 1.5, rx=0):
        M.hull([(sx * 1.75, y, z) for sx in (-1, 1) for y in (-.35, 3) for z in (-.4, 2.6)] + [(sx * 1.15, y, 3.85) for sx in (-1, 1) for y in (-.35, 3)], 'stoneL', plane=.2)
        with M.at(0, -.36, 0): window(M, 2.1, 3.3, '#e6d5ab', 'red', m=6, out=.3, t=.3, sill=False)
        M.chunk(.62, -.5, 1.45, .17, .17, .17, 'gold', n=9, sq=1)
        with M.at(-.0, -.42, 2.25), M.at(rx=math.pi / 2): M.turned([(-.05, .32), (.05, .32)], 8, '#ffd98a')
        with M.at(0, -1.0, -.02): M.box(2.6, .9, .3, 'stoneL', plane=.08)
    with M.at(3.6, -6.15, 3.4, rz=.32, rx=-.32): M.turned([(-.2, .8), (-.1, .86)], 10, 'stoneL') if False else None
    path(M, [(-.6, -9.0, 1.62), (-1.3, -10.2, 1.6), (-.7, -11.3, 1.52)]); lolly(M, 4.6, .4, 6.0, 1.25)
    with M.at(-3.3, 2.4, 6.5, ry=-.08): M.box(1.0, 1.0, 2.4, '#b06a4a', plane=.1); puff(M, .1, 0, 2.1)
    for x, y, c in ((-4.2, -6.4, 'red'), (-5.2, -5.4, 'gold'), (3.4, -7.2, '#d98aa0'), (4.6, -6.6, 'cream'), (-6.4, -6.4, '#d98aa0')): flower(M, x, y, 1.7 if y < -6.3 else 2.6, c)
    return dreamt(M, 'dream_a')


def puff(M, x, y, z, s=1.0):
    """smoke, as a curl"""
    P = [(x, y, z - .9), (x + .35 * s, y, z)] + [(x + (.1 + (1.15 - .13 * k) * math.cos(-1.0 + .72 * k)) * s, y, z + (1.75 + (1.15 - .13 * k) * math.sin(-1.0 + .72 * k)) * s) for k in range(8)]
    M.beam(P, .3 * s, '#e9e0dc', n=6, end=.2 * s)


def flower(M, x, y, z, c, s=1.0):
    M.beam([(x, y, z - .4), (x + .05, y, z + 1.3 * s)], .1, HILLD, n=4)
    with M.at(x, y, z + 1.45 * s, rx=1.25, s=s):
        for k in range(5): a = TAU * k / 5; M.chunk(.36 * math.cos(a), .36 * math.sin(a), 0, .26, .26, .12, c, n=9, sq=1)
        M.chunk(0, 0, .08, .2, .2, .12, 'ochre' if c != 'gold' else 'dark', n=8, sq=1)


def dream_b():
    """the house everybody draws, with somebody's sun"""
    M = Model(341); shore(M, 13); hill(M, 11, 4.0, 0, .8, e=.88)
    with M.at(-1.6, -1.6, 5.9, ry=-.045):
        M.box(5.2, 4.4, 5.0, '#eadcc0', plane=.18)
        M.hull([(sx * 3.4, sy * 2.75, 2.35) for sx in (-1, 1) for sy in (-1, 1)] + [(sx * 3.3, sy * 2.65, 2.7) for sx in (-1, 1) for sy in (-1, 1)] + [(.15, sy * 2.4, 6.2) for sy in (-1, 1)], 'red', plane=.2)
        with M.at(1.6, .4, 5.0, ry=.12): M.box(.95, .95, 2.4, '#b06a4a', plane=.1); puff(M, .0, 0, 2.0, 1.05)
        with M.at(-.15, -2.2, -2.45): window(M, 1.35, 2.7, '#a8794a', SKYB, m=5, out=.13, t=0.14, sill=False)
        for x in (-1.65, 1.6):
            with M.at(x, -2.2, .25), M.at(0, 0, 0): window(M, 1.1, 1.15, '#a8794a', '#ffd98a', flat=True, out=.13, t=0.12)
            with M.at(x, -2.36, .82): M.box(.12, .1, 1.1, '#a8794a', plane=0); M.box(1.1, .1, .12, '#a8794a', plane=0)
        with M.at(0, -2.95, 3.9): window(M, .9, .9, '#a8794a', '#ffd98a', m=5, out=.13, t=0.12, sill=False)
    path(M, [(-1.7, -5.0, 3.6), (-1.2, -6.6, 2.9), (-1.9, -8.2, 2.1), (-1.4, -9.8, 1.6), (-2.0, -11.2, 1.5)]); lolly(M, 5.6, -.6, 2.9, 1.2, '#6f9a56')
    for x, y, c in ((2.2, -6.6, 'red'), (3.6, -6.9, 'gold'), (-5.4, -5.6, '#d98aa0'), (-6.7, -4.8, 'red'), (5.0, -6.0, 'cream')): flower(M, x, y, 2.2, c, 1.1)
    return dreamt(M, 'dream_b')


def dream_c():
    """a hill for sleeping: with a boat on top, a string of flags, and a cat as big as the door"""
    M = Model(342); shore(M, 12.5); hill(M, 9.4, 6.0, 1.8, .8, c='#7f9f74'); hill(M, 5.2, 3.4, -6.0, -1.4, c=HILL)
    with M.at(2.0, .6, 6.0, rz=.25, ry=.07):       # a paper boat, with a mast through it
        for q in (-1, 1): M.hull([(q * 0, -1.15, .1), (0, 1.15, .1), (q * 3.6, 0, 1.75), (q * 1.6, -1.35, 1.35), (q * 1.6, 1.35, 1.35), (0, -1.5, 1.2), (0, 1.5, 1.2), (0, 0, -.5)], '#ece0c8' if q > 0 else '#ddd0b6', plane=.1)
        M.beam([(0, 0, .5), (.1, 0, 6.6)], .2, 'woodL', n=6, end=.13); M.hull([(.25, -.06, 6.1), (.25, .06, 6.1), (.2, -.06, 1.9), (.2, .06, 1.9), (3.1, -.06, 2.3), (3.1, .06, 2.3)], 'red', plane=.05); M.hull([(-.15, -.06, 5.4), (-.15, .06, 5.4), (-.15, -.06, 2.0), (-.15, .06, 2.0), (-2.2, -.06, 2.2), (-2.2, .06, 2.2)], SKYB, plane=.05)
    lolly(M, -6.6, -.6, 2.9, 1.05, '#5f8a4e')
    with M.at(-.6, -8.6, 1.5, rz=2.9): cat(M, 0, 0, 0, s=3.2, c='#d98a3e')
    with M.at(4.6, -8.2, 1.5): window(M, 1.3, 2.4, '#e6d5ab', 'teal', m=5, out=.5, t=.28, sill=False); M.hull([(sx * 1.05, y, z) for sx in (-1, 1) for y in (-.2, 2.5) for z in (-.4, 1.7)] + [(sx * .7, y, 2.6) for sx in (-1, 1) for y in (-.2, 2.5)], HILLD, plane=.15)
    a, b = Vector((2.1, .6, 12.4)), Vector((-6.6, -.6, 9.6)); P = [a.lerp(b, t / 6) - Vector((0, 0, 1.3 * math.sin(math.pi * t / 6))) for t in range(7)]; M.beam(P, .07, 'rope', n=3)
    for i in range(1, 6): p = P[i]; M.hull([p + Vector((x, y, z)) for y in (-.05, .05) for x, z in ((-.5, 0), (.5, 0), (0, -1.15))], ('red', 'gold', SKYB, 'cream', '#d98aa0')[i - 1])
    path(M, [(4.5, -9.3, 1.6), (4.0, -10.6, 1.5)])
    for x, y, c in ((7.4, -6.4, 'gold'), (2.4, -8.4, '#d98aa0'), (-4.4, -7.4, 'red')): flower(M, x, y, 1.6, c, 1.1)
    return dreamt(M, 'dream_c')


def dreamt(M, name): return M.finish(name, shade=.45, reach=1.8, rays=64, wet=(.0, .9), rise=(.92, 1.08))


SP = dict(square=square, round=round_, needle=needle, dome=dome, broken=broken, aqueduct=aqueduct, saint=saint, roof=roof)
MK = dict(stack=m_stack, stool=m_stool, lamp=m_lamp, pair=m_pair, ribs=m_ribs, bow=m_bow, sign=m_sign)
MODELS = {**{'spire ' + k: ('prop', f, 0) for k, f in SP.items()}, 'bell arch': ('prop', bellarch, 0), 'big bell': ('prop', bigbell, 0),
          'murk stack': ('prop', m_stack, 0), 'murk stool': ('prop', m_stool, 0), 'murk lamp': ('prop', m_lamp, 0), 'murk pair': ('prop', m_pair, 0), 'murk ribs': ('prop', m_ribs, 0), 'murk bow': ('prop', m_bow, 0), 'murk sign': ('prop', m_sign, 0),
          'mirage': ('prop', mirage, 0), 'dream a': ('prop', dream_a, 0), 'dream b': ('prop', dream_b, 0), 'dream c': ('prop', dream_c, 0)}
FARS = {**{'spire ' + k: (lambda f=f: f(True)) for k, f in SP.items()}, **{'murk ' + k: (lambda k=k: MK[k](True)) for k in MK}}
LEVELS = {**{k: (-.6, 0, .6) for k in MODELS}, 'big bell': None, 'mirage': None, 'spire aqueduct': None, 'murk pair': None, 'bell arch': None, 'spire roof': (-.4, 0, .4)}
