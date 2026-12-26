"""Stage 7, second half: what is great in Zoutmond. The castle on its hill, the town wall and its gate, the guild hall, the clock tower, the Salt Moon, the grand stair and the quay wall.
'@1' stone, '@2' the roof, '@3' flags and doors, '@4' trim, '@5' the darker foot. Fronts to -y (the game: +z). '<name> glow': the panes, for the lights at night.
A round tower has no corners (docs/ASSET-PASS.md): sixteen sides, an edge on its rims only."""
from kit import *
from buildings import poly, arch, roof2
from small_things import rod
from homes import slab
from sea_homes import lite, glow, arch_win, arch_door, done, G as GLOW, IRON
from plants import crown

GOLD, DARK, LIT = '#e2b84a', '#2c3338', '#ffd98c'


def out(M, a, r, z=0): return M.at(r * math.sin(a), -r * math.cos(a), z, rz=a)      # (on a round tower: a from the front, looking out)
class both:
    def __init__(s, *C): s.C = C
    def __enter__(s): [c.__enter__() for c in s.C]
    def __exit__(s, *a): [c.__exit__(*a) for c in s.C[::-1]]


def slit(M, h=1.1, lit=False):
    slab(M, -.26, .26, -.1, h + .1, .07, '@1', 1.12); slab(M, -.1, .1, 0, h, .09, DARK)


def pane(M, w=.62, h=1.25):
    """a window with a light in it"""
    I = arch(w, h, 3); poly(M, [(x * 1.45, z * 1.1 - .05) for x, z in I], -.08, .05, '@1', 1.14); poly(M, I, -.1, 0, DARK); lite(M, [(x * .86, -.12, z * .95 + .03) for x, z in I], LIT); slab(M, -.03, .03, 0, h * .97, .14, '@4', back=0)


def stones(M, L, r=None):
    """a few blocks that stand out of the wall. L: (angle or x, z)"""
    for i, (a, z) in enumerate(L):
        q = .34 + .1 * (i % 3)
        with (out(M, a, r, z) if r else M.at(a[0], a[1], z)): slab(M, -q, q, -.17, .19, .06, '@1', (1.1, .88, 1.05)[i % 3])


def merlons(M, r, z, n, w=.62, h=.62, t=.3, inner=False):
    for i in range(n):
        with both(out(M, TAU * i / n, r - t / 2, z)): M.hull([(x, y, zz) for x in (-w / 2, w / 2) for y in (-t / 2, t / 2) for zz in (0, h)], '@1', 1.08)


def overarch(M, I, x, top, y0, y1, col='@1'):
    """the wall above an arch: a strip for each stone of it"""
    L = [(-x, I[0][1])] + I + [(x, I[-1][1])]
    for p, q in zip(L, L[1:]):
        if q[0] - p[0] > .01: M.hull([(a, y, b) for y in (y0, y1) for a, b in (p, q, (p[0], top), (q[0], top))], col)


def cone(M, z, r, h, n=16, ball=True):
    M.turned([(z - .12, r * .97), (z - .02, r * 1.09), (z + .13, r * 1.05), (z + h * .3, r * .66), (z + h, .07)], n, '@2')
    if ball: M.turned([(z + h - .1, .08), (z + h + .06, .2), (z + h + .24, .05)], 6, GOLD)


def flag(M, x, y, z, l=1.5, h=.75, pole=1.5, col='@3', a=.4):
    rod(M, (x, y, z), (x, y, z + pole), .05, IRON, n=4); c, s = math.cos(a), math.sin(a)
    P = [(.05, pole - .05, 0), (.05, pole - .05 - h, 0), (l * .5, pole - .02 - h * .86, .1), (l * .5, pole - .02 + .02, .1), (l, pole - h * .5, -.06)]
    b = bmesh.new(); v = [b.verts.new((x + c * u - s * w, y + s * u + c * w, z + q)) for u, q, w in P]; b.faces.new((v[0], v[1], v[2], v[3])); b.faces.new((v[3], v[2], v[4])); M._add(b, col)
    b = bmesh.new(); v = [b.verts.new((x + c * u - s * (w + .02), y + s * u + c * (w + .02), z + q)) for u, q, w in P]; b.faces.new((v[3], v[2], v[1], v[0])); b.faces.new((v[4], v[2], v[3])); M._add(b, col)


def banner(M, w, h, col, sign=True):
    """hangs from z = 0 on a wall"""
    P = [(-w / 2, 0), (w / 2, 0), (w / 2, -h), (0, -h - w * .5), (-w / 2, -h)]; poly(M, P[::-1], -.16, -.08, col)
    M.hull([(x, y, z) for x in (-w / 2 - .14, w / 2 + .14) for y in (-.2, .02) for z in (-.06, .1)], '#6a4a30')
    if sign:      # (the crescent of the Salt Moon)
        c = -h * .42; M.hull([(.0 + .26 * w * math.cos(a), -.2, c + .26 * w * math.sin(a)) for a in [TAU * i / 8 for i in range(8)]] + [(0, -.14, c)], GOLD)


# ================================================================== the castle
def tower(r=2.05, top=7.4, foot=-2.4, plinth=2.9, roof=3.9, seed=1300, slits=((.5, 4.4), (2.6, 4.9), (4.5, 4.2)), lit=((-.3, 5.7),)):
    def f():
        M = Model(seed); n = 14; t0 = math.pi / 14
        M.turned([(foot, plinth), (.5, r * 1.13), (.72, r * 1.13), (.84, r * 1.02)], n, '@5', turn=t0); M.turned([(.8, r), (top, r * .97)], n, '@1', turn=t0)
        M.turned([(top - .1, r * 1.0), (top + .45, r * 1.24), (top + .6, r * 1.22)], n, '@4', turn=t0); M.turned([(top + .6, r * 1.2), (top + 1.25, r * 1.2), (top + 1.25, r * 1.04)], n, '@1', 1.03, turn=t0, caps=False)
        merlons(M, r * 1.2, top + 1.22, 7); cone(M, top + 1.75, r * 1.12, roof)
        M.turned([(top + .7, r * .85), (top + 1.8, r * .85)], 8, DARK, caps=False)
        for a, z in slits:
            with out(M, a, r * .985, z): slit(M)
        for a, z in lit:
            with out(M, a, r * .985, z - .8): pane(M, .55, 1.15)
        stones(M, ((.1, 2.2), (.95, 3.4), (-.9, 1.6), (1.9, 2.0), (3.3, 3.2), (3.9, 1.7), (-1.4, 4.6), (-.55, 3.3), (5.4, 5.6)), r * .99)
        flag(M, 0, 0, top + 1.75 + roof + .1); return done(M, reach=1.4)
    return f


def castle_wall():
    """10 long, along x; the outside to -y"""
    M = Model(1305); L = 5.0
    M.loft([[(x, y, z) for x, y in ((-L, a), (L, a), (L, b), (-L, b))] for z, a, b in ((-2.4, -1.45, 1.2), (.9, -1.05, .95), (1.1, -.86, .84))], '@5', plane=.07, crisp=.5); M.loft([[(x, y, z) for x, y in ((-L, a), (L, a), (L, -a), (-L, -a))] for z, a in ((1.0, -.8), (5.2, -.76))], '@1', caps=False)
    M.loft([[(x, y, z) for x, y in ((-L, -a), (L, -a), (L, a), (-L, a))] for z, a in ((5.0, .78), (5.45, 1.05), (5.62, 1.05), (5.7, 1.0))], '@4', plane=.05, crisp=.4)
    for s in (-1, 1): M.hull([(x, s * .98 + y, z) for x in (-L, L) for y in (-.13, .13) for z in (5.65, 6.2)], '@1', 1.04, plane=.04)
    for i in range(6):
        for s in (-1, 1): x = -L + .9 + i * (2 * L - 1.8) / 5; M.hull([(x + a, s * .98 + b, z) for a in (-.46, .46) for b in (-.15, .15) for z in (6.15, 6.85)], '@1', 1.08, plane=.05)
    for x in (-1.9, 1.9): M.hull([(x + a, -.7, z) for a in (-.55, .55) for z in (-1, 4.4)] + [(x + a, -1.5, z) for a in (-.55, .55) for z in (-1, .6)] + [(x + a, -1.25, 3.5) for a in (-.5, .5)], '@1', .98, plane=.07)
    for x in (-3.3, 0, 3.3):
        with M.at(x, -.79, 2.7): slit(M, 1.2)
    stones(M, (((-3.9, -.8), 1.8), ((-.8, -.8), 3.9), ((.9, -.8), 1.6), ((3.0, -.8), 4.3), ((-2.7, -.8), 4.4), ((4.1, -.8), 2.0))); return done(M, reach=1.4)


def castle_gate():
    """a gatehouse 5 wide: two round shoulders, an arch with its portcullis half up"""
    M = Model(1306); n = 12
    for s in (-1, 1):
        with M.at(s * 2.35, -.7, 0): M.turned([(-2.4, 1.75), (.5, 1.4), (.7, 1.38), (.8, 1.26)], n, '@5'); M.turned([(.75, 1.22), (8.2, 1.18)], n, '@1'); M.turned([(8.1, 1.2), (8.5, 1.5), (8.68, 1.47)], n, '@4'); M.turned([(8.7, 1.46), (9.2, 1.46), (9.2, 1.22)], n, '@1', caps=False); merlons(M, 1.47, 9.15, 6, .56, .55, .26); cone(M, 9.45, 1.35, 3.0, 12); flag(M, 0, 0, 12.5, 1.2, .6, 1.2, a=.4)
        with M.at(s * 2.35, -.7, 0):
            for a, z in ((0, 3.2), (s * .9, 6.0)):
                with out(M, a, 1.2, z): slit(M, 1.0)
    I = arch(2.3, 3.6, 6); O = [(-1.6, 0), (-1.6, 7.6), (1.6, 7.6), (1.6, 0)]
    # the wall over the arch, and the arch itself
    for x0, x1 in ((-1.7, -1.15), (1.15, 1.7)): M.hull([(x, y, z) for x in (x0, x1) for y in (-1.35, 1.5) for z in (-1.5, 2.45)], '@1')
    overarch(M, [(x, z) for x, z in I if z > 2.4], 1.7, 7.6, -1.35, 1.5)
    A = arch(3.1, 4.05, 6); M.loft([[(p[0], -1.5, p[1]), (q[0], -1.5, q[1]), (q[0], -1.3, q[1]), (p[0], -1.3, p[1])] for p, q in zip(I, A)], '@4', plane=.05, crisp=.5)
    poly(M, I, .9, 1.0, '#3a2a20')
    for x in (-.8, -.27, .27, .8): rod(M, (x, -.95, 1.7), (x, -.95, 3.6 - abs(x) * .4), .07, IRON, n=4); M.hull([(x - .1, -.95, 1.72), (x + .1, -.95, 1.72), (x, -1.02, 1.72), (x, -.88, 1.72), (x, -.95, 1.45)], IRON)
    for z in (2.0, 2.65): rod(M, (-1.1, -.95, z), (1.1, -.95, z), .06, IRON, n=4)
    M.hull([(x, y, z) for x in (-1.75, 1.75) for y in (-1.6, 1.6) for z in (7.5, 7.75)], '@4', plane=.05)
    for x in (-1.25, -.42, .42, 1.25): M.hull([(x + a, -1.45 + b, z) for a in (-.28, .28) for b in (-.14, .14) for z in (7.7, 8.4)], '@1', 1.08, plane=.05)
    with M.at(0, -1.36, 7.1): banner(M, 1.35, 1.9, '#b5412f')
    for s in (-1, 1): rod(M, (s * 1.3, -1.7, 3.0), (s * 1.3, -2.0, 3.05), .05, IRON, n=4); M.box(0, 0, 0, IRON) if 0 else M.hull([(s * 1.3 + a, -2.0 + b, z) for a in (-.17, .17) for b in (-.17, .17) for z in (2.5, 2.92)], '#ffd98c'); M.hull([(s * 1.3 + a, -2.0 + b, 2.92) for a in (-.24, .24) for b in (-.24, .24)] + [(s * 1.3, -2.0, 3.2)], IRON)
    # the bridge, its chains
    M.hull([(x, y, z) for x in (-1.25, 1.25) for y in (-4.4, -1.4) for z in (-.22, .02)], '#7d5a3c', plane=.04)
    for s in (-1, 1): rod(M, (s * 1.1, -4.2, .0), (s * 1.15, -1.45, 4.5), .05, IRON, n=4)
    return done(M, reach=1.5)


def keep():
    """6.4 square, 14 high, and one tower too many"""
    M = Model(1307); w = 3.2; sq = lambda q, z: [(-q, -q, z), (q, -q, z), (q, q, z), (-q, q, z)]
    M.loft([sq(4.0, -2.4), sq(3.55, 1.0), sq(3.55, 1.25), sq(3.3, 1.45)], '@5', plane=.08, crisp=.5); M.loft([sq(w, 1.3), sq(w * .985, 13.6)], '@1', plane=.09, crisp=.8)
    M.loft([sq(w * 1.0, 13.4), sq(3.62, 14.0), sq(3.62, 14.22), sq(3.55, 14.32)], '@4', plane=.06, crisp=.4)
    for a in range(4):
        with M.at(rz=a * math.pi / 2):
            M.hull([(x, y, z) for x in (-3.55, 3.55) for y in (-3.55, -3.2) for z in (14.25, 14.85)], '@1', 1.03)
            for x in (-2.75, -.92, .92, 2.75): M.hull([(x + q, y, z) for q in (-.5, .5) for y in (-3.6, -3.16) for z in (14.8, 15.6)], '@1', 1.08, plane=.05)
            for x in (-2.4, -.8, .8, 2.4): M.hull([(x + q, y, z) for q in (-.16, .16) for y, z in ((-3.15, 13.0), (-3.15, 13.6), (-3.55, 13.75), (-3.55, 13.95), (-3.15, 13.95))], '@4')
            for z in (4.6, 7.4):
                with M.at(.95 if z < 6 else -.2, -w * .995, z): pane(M, .7, 1.5)
            with M.at(1.6, -w * .99, 10.4): slit(M, 1.2)
            if a % 2 == 0:
                with M.at(-1.5, -w * .99, 12.4): banner(M, 1.35, 5.2, '#b5412f' if a == 0 else '#2f4a6a')
            stones(M, (((-1.9, -w), 3.0), ((2.1, -w), 6.2), ((1.0, -w), 9.2), ((-2.3, -w), 5.5), ((2.4, -w), 11.9), ((.2, -w), 2.6), ((-.4, -w), 11.2)))
    # a balcony over the gate side, where somebody may wave
    M.hull([(x, y, z) for x in (-1.1, 1.1) for y, z in ((-w - 1.0, 8.55), (-w - 1.0, 8.75), (-w + .1, 7.95), (-w + .1, 8.75))], '@4', plane=.05) if 0 else None
    # stairs turret and flag
    for x, y, r, h, k in ((2.3, 2.3, 1.35, 18.6, 3.0), (-2.4, -2.0, 1.05, 17.2, 2.5)):
        with M.at(x, y, 0): M.turned([(13.8, r), (h, r * .97)], 12, '@1'); M.turned([(h - .3, r * 1.0), (h, r * 1.2), (h + .15, r * 1.18)], 12, '@4'); cone(M, h + .15, r * 1.12, k, 12); 
        with both(M.at(x, y, 0), out(M, -.4, r * .98, h - 1.9)): pane(M, .45, .95)
    # the tower too many: hung on a corner long after, a bit askew, of timber, and nobody took it away again
    with M.at(w + .1, -w - .1, 0, ry=.05, rx=.03):
        M.turned([(7.6, .15), (9.3, 1.15), (9.4, 1.2)], 10, '@4', plane=.04); M.turned([(9.4, 1.12), (12.4, 1.15)], 10, '#efe2c8')
        for j in range(5): a = TAU * j / 5; rod(M, (1.14 * math.cos(a), 1.14 * math.sin(a), 9.4), (1.17 * math.cos(a), 1.17 * math.sin(a), 12.4), .09, '#6a4a34', n=4)
        for z in (9.5, 11.0, 12.3): M.ring(1.1, z, .1, .17, 10, '#6a4a34')
        cone(M, 12.45, 1.3, 3.1, 10); flag(M, 0, 0, 15.6, 1.0, .5, 1.0, '#e2b84a', a=2.4)
        for a in (-.6, .9):
            with out(M, a, 1.13, 11.2): pane(M, .5, .85)
    rod(M, (0, 0, 14.2), (0, 0, 21.2), .1, IRON, n=5); flag(M, 0, 0, 19.0, 3.3, 1.5, 2.2, a=.9); return done(M, reach=1.6)


def castle_hall():
    """4.2 wide, 8.5 long along y: a steep roof, tall lit windows"""
    M = Model(1308); w, L, h, rh = 2.1, 4.25, 5.2, 3.4
    M.loft([[(sx * (w + q), sy * (L + q), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, q in ((-1.2, .3), (.4, .24), (.5, .0))], '@5', plane=.06, crisp=.6)
    for s in (-1, 1): poly(M, [(-w, .4), (-w, h), (0, h + rh - .1), (w, h), (w, .4)], s * L - .1, s * L + .1, '@1', plane=.05)
    for s in (-1, 1): M.hull([(s * w, y, z) for y in (-L, L) for z in (.4, h)] + [(s * (w - .15), y, z) for y in (-L, L) for z in (.4, h)], '@1')
    roof2(M, 2 * w, 2 * L, h, rh, '@2', .38, .26, .14, k=2)
    for s in (-1, 1):
        for y in (-2.7, 0, 2.7):
            with both(M.at(rz=s * math.pi / 2), M.at(y, -w, 1.7)): pane(M, .85, 2.5)
        for y in (-1.35, 1.35): M.hull([(s * w, y + a, z) for a in (-.3, .3) for z in (.2, 4.4)] + [(s * (w + .55), y + a, z) for a in (-.28, .28) for z in (.2, 3.2)], '@1', .97, plane=.05)
    with M.at(0, -L - .1, 5.3): M.turned([(0, 0)], 3, '@1') if 0 else pane(M, .9, 1.4)
    with M.at(0, -L - .1, .4): arch_door(M, 1.3, 2.4, frame='@4', col='@3')
    M.hull([(1.1 + a, 2.6 + b, z) for a in (-.4, .4) for b in (-.4, .4) for z in (6.0, 9.6)], '@1', .95, plane=.05); M.hull([(1.1 + a, 2.6 + b, z) for a in (-.52, .52) for b in (-.52, .52) for z in (9.6, 9.82)], '@4', plane=.05); return done(M, reach=1.4)


# ================================================================== the town wall
def town_wall():
    """2.06 long, along x"""
    M = Model(1310); L = 1.05; b = bmesh.new()       # (a hundred of these stand end to end: one skin, no ends, no soft edges)
    P = [(-1.1, -2.2), (-.98, .25), (-.76, .4), (-.74, 3.7), (-.92, 3.95), (-.92, 4.5), (-.68, 4.5), (-.68, 4.12), (.68, 4.12), (.68, 4.5), (.92, 4.5), (.92, 3.95), (.74, 3.7), (.76, .4), (.98, .25), (1.1, -2.2)]
    V = [[b.verts.new((x, y, z)) for x in (-L, L)] for y, z in P]
    for p, q in zip(V, V[1:]): b.faces.new((p[0], p[1], q[1], q[0]))
    M._add(b, lambda g, i: ('@5', '@5', '@1', '@4', '@1', '@1', '@1', '@4', '@1', '@1', '@1', '@4', '@1', '@5', '@5')[i], asis=True)
    for s in (-1, 1): M.hull([(x, s * .8 + y, z) for x in (-.55, .5) for y in (-.14, .14) for z in (4.45, 5.1)], '@1', 1.08)
    stones(M, (((-.4, -.77), 1.2), ((.45, -.77), 2.7))); return done(M, reach=1.3)


def gatehouse():
    """two towers 7.2 apart, a chamber over the way through. The front to -y"""
    M = Model(1312); n = 14
    for s in (-1, 1):
        with M.at(s * 3.6, 0, 0):
            r = 2.15; M.turned([(-2.3, 2.6), (.5, 2.4), (.72, 2.4), (.84, 2.2)], n, '@5'); M.turned([(.8, r), (8.2, r * .97)], n, '@1'); M.turned([(8.1, r), (8.5, r * 1.2), (8.68, r * 1.18)], n, '@4'); M.turned([(8.65, r * 1.16), (9.3, r * 1.16), (9.3, r * 1.0)], n, '@1', 1.03, caps=False); merlons(M, r * 1.16, 9.26, 7); cone(M, 9.75, r * 1.08, 3.9); flag(M, 0, 0, 13.7, a=.4 + s * .2)
            for a, z in ((0, 5.6), (s * -.5, 2.6)):
                with out(M, a, r * .985, z): pane(M, .6, 1.3) if z > 4 else slit(M)
            stones(M, ((.4, 3.6), (-.7, 1.7), (.9, 6.4), (-.3, 7.2), (2.4, 3.0), (3.4, 5.0)), r * .99)
    I = [(x, z) for x, z in arch(3.4, 4.6, 6) if z > 2.8]; overarch(M, I, 2.2, 8.0, -1.3, 1.3)
    A, B = arch(3.4, 4.6, 6), arch(4.2, 5.05, 6)
    for y0, y1 in ((-1.48, -1.25), (1.25, 1.48)): M.loft([[(p[0], y0, p[1]), (q[0], y0, q[1]), (q[0], y1, q[1]), (p[0], y1, p[1])] for p, q in zip(A[1:-1], B[1:-1])], '@4', plane=.05, crisp=.5)
    M.hull([(x, y, z) for x in (-2.3, 2.3) for y in (-1.5, 1.5) for z in (7.85, 8.1)], '@4', plane=.05)
    for x in (-1.65, -.55, .55, 1.65):
        for s in (-1, 1): M.hull([(x + a, s * 1.35 + b, z) for a in (-.32, .32) for b in (-.15, .15) for z in (8.05, 8.8)], '@1', 1.08, plane=.05)
    for x in (-1.1, -.37, .37, 1.1): rod(M, (x, -.6, 3.5), (x, -.6, 4.5), .07, IRON, n=4); M.hull([(x - .1, -.6, 3.5), (x + .1, -.6, 3.5), (x, -.68, 3.5), (x, -.52, 3.5), (x, -.6, 3.2)], IRON)
    with M.at(0, -1.3, 7.75): banner(M, 1.7, 1.9, '#b5412f')
    for s in (-1, 1): 
        with M.at(s * 1.75, -1.3, 5.6): pane(M, .4, .9)
    return done(M, reach=1.5)


# ================================================================== on the square
def guildhall():
    """9 wide, 7 deep: brick stripes, a stepped gable, a belfry with a spire and a golden ship"""
    M = Model(1320); w, d, h = 4.5, 3.5, 8.5; BR = '@3'
    M.loft([[(sx * (w + q), sy * (d + q), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, q in ((-2.5, .35), (.5, .26), (.65, .06))], '@5', plane=.07, crisp=.6)
    c = .06; b = bmesh.new(); V = [[b.verts.new((x, y, z)) for x, y in ((-w + c, -d), (w - c, -d), (w, -d + c), (w, d - c), (w - c, d), (-w + c, d), (-w, d - c), (-w, -d + c))] for z in (.5, h)]
    for j in range(8): b.faces.new((V[0][j], V[0][(j + 1) % 8], V[1][(j + 1) % 8], V[1][j]))
    M._add(b, lambda g, i: '@1:1.16' if i % 2 else '@1')
    S = [(1.0, 1.25), (.82, 2.5), (.64, 3.75), (.46, 5.0), (.28, 6.35)]
    for s in (-1, 1):
        P = [(-w, h - .02)]
        for x, z in S: P += [(-w * x, P[-1][1] if len(P) > 1 else h - .02), (-w * x, h + z)]
        P = P[1:]; P += [(-x, z) for x, z in P[::-1]]; poly(M, P, s * d - .22 - .1 * (s < 0), s * d + .22 + .1 * (s > 0), BR, plane=.07)
        for x, z in S:
            for q in (-1, 1): M.hull([(q * w * x * .93 + a, s * d + b_, zz) for a in (-.42, .42) for b_ in (-.36, .36) for zz in (h + z, h + z + .16)], '@4', plane=.04)
    roof2(M, 2 * w - .3, 2 * d - .7, h, 6.0, '@2', .1, .26, .12, k=3)
    F = -d - .02
    for f in range(2):
        z = 1.7 + f * 3.4
        for i, x in enumerate((-3.35, -1.65, 1.65, 3.35) if f == 0 else (-3.35, -1.68, 0, 1.68, 3.35)):
            with M.at(x, F, z): poly(M, [(a * 1.5, q * 1.1 - .08) for a, q in arch(.85, 2.1, 4)], -.05, .05, BR); arch_win(M, .8, 1.95, frame='@4', col=LIT, m=4)
        M.hull([(x, y, zz) for x in (-w - .1, w + .1) for y in (F - .14, F + .1) for zz in (z + 2.62, z + 2.84)], '@4', plane=.04)
    with M.at(0, F, .55):
        poly(M, [(a * 1.42, q * 1.12) for a, q in arch(1.7, 2.9, 5)], -.22, .05, '@4', plane=.05); poly(M, arch(1.7, 2.9, 5), -.26, 0, '#7a4f32')
        for x in (-.42, 0, .42): slab(M, x - .03, x + .03, .1, 2.4, .28, '#4a2f20', back=0)
        for x in (-.16, .16): M.chunk(x, -.32, 1.25, .08, .06, .08, GOLD, n=8, sq=1)
    for k in range(3): M.hull([(x, y, z) for x in (-1.9 + .2 * k, 1.9 - .2 * k) for y in (F - 1.35 + .4 * k, F) for z in (-.4, .12 + .2 * k)], '@4', 1.0, plane=.05)
    with M.at(0, -d - .33, h + 2.5): M.turned([(0, 0)], 3, GOLD) if 0 else None
    with M.at(0, -d - .32, h + 3.4, rx=math.pi / 2): M.turned([(-.02, .92), (.1, .92), (.12, .82)], 14, GOLD, plane=.03); M.turned([(.1, .78), (.13, .78)], 14, '#f4efe2')
    for a, l in ((.5, .6), (-1.9, .42)): rod(M, (0, -d - .47, h + 3.4), (l * math.sin(a), -d - .47, h + 3.4 + l * math.cos(a)), .045, DARK, n=3)
    for s in (1, 3):
        for f in range(2):
            for y in (-1.6, 1.6):
                with both(M.at(rz=(1 if s == 1 else -1) * math.pi / 2), M.at(y, -w, 1.7 + 3.4 * f)): arch_win(M, .8, 1.7, frame='@4', col=LIT, cross=False, deep=False)
    # the belfry
    q = 1.3; M.hull([(x, y, z) for x in (-q, q) for y in (-q, q) for z in (12.4, 14.5)], '@1', plane=.05); M.hull([(x, y, z) for x in (-q - .15, q + .15) for y in (-q - .15, q + .15) for z in (14.5, 14.72)], '@4', plane=.05)
    for x in (-1, 1):
        for y in (-1, 1): M.hull([(x * (q - .2) + a, y * (q - .2) + b_, z) for a in (-.2, .2) for b_ in (-.2, .2) for z in (14.7, 17.0)], '@1', plane=.05)
    with M.at(0, 0, 16.7): M.turned([(-1.35, .7), (-1.2, .72), (-.8, .46), (-.2, .3), (0, .06)], 9, '#c08a3a', plane=.03)
    M.hull([(x, y, z) for x in (-q - .22, q + .22) for y in (-q - .22, q + .22) for z in (16.95, 17.25)], '@4', plane=.05)
    M.turned([(17.2, 1.95), (17.35, 1.9), (18.6, 1.05), (21.5, .5), (25.7, .07)], 8, '@2', turn=math.pi / 8, plane=.06, crisp=.8); rod(M, (0, 0, 25.5), (0, 0, 27.4), .05, GOLD, n=4)
    M.hull([(-.7, -.09, 26.9), (.55, -.09, 26.9), (-.7, .09, 26.9), (.55, .09, 26.9), (-.95, 0, 27.25), (.95, 0, 27.3), (-.6, 0, 26.6), (.45, 0, 26.6)], GOLD); M.hull([(-.35, y, 27.3) for y in (-.03, .03)] + [(.5, y, 27.4) for y in (-.03, .03)] + [(-.1, y, 28.3) for y in (-.03, .03)], '#f3e3b4')
    return done(M, reach=1.5)


def clocktower():
    """4.2 square, 14 high: he can see every boat from up there"""
    M = Model(1321); w = 2.1; sq = lambda q, z: [(-q, -q, z), (q, -q, z), (q, q, z), (-q, q, z)]
    M.loft([sq(2.6, -2.2), sq(2.42, .5), sq(2.2, .75)], '@5', plane=.07, crisp=.5); M.loft([sq(w, .6), sq(w * .95, 9.3)], '@1', plane=.07, crisp=.8); M.loft([sq(w * .96, 9.2), sq(2.3, 9.55), sq(2.3, 9.75), sq(2.12, 9.85)], '@4', plane=.05, crisp=.4); M.loft([sq(2.06, 9.8), sq(2.06, 13.4)], '@1', plane=.07); M.loft([sq(2.06, 13.3), sq(2.5, 13.7), sq(2.5, 13.95)], '@4', plane=.06, crisp=.4)
    for a in range(4):
        with M.at(rz=a * math.pi / 2):
            with M.at(0, -2.1, 11.6, rx=math.pi / 2): M.turned([(-.05, 1.35), (.1, 1.35), (.14, 1.22)], 16, GOLD, plane=.03); M.turned([(.1, 1.16), (.15, 1.16)], 16, '#f6f1e4')
            for t, l, q in ((.35, .85, .06), (2.2, .6, .08)): rod(M, (0, -2.3, 11.6), (l * math.sin(t), -2.3, 11.6 + l * math.cos(t)), q, DARK, n=3)
            for i in range(4): t = TAU * i / 4; rod(M, (.95 * math.sin(t), -2.27, 11.6 + .95 * math.cos(t)), (1.1 * math.sin(t), -2.27, 11.6 + 1.1 * math.cos(t)), .06, DARK, n=3)
            for z, x in ((3.7, .0), (6.6, -.5)):
                with M.at(x, -w * .985, z): pane(M, .6, 1.3)
            stones(M, (((-1.2, -w * .99), 2.6), ((1.2, -w * .97), 5.6), ((1.0, -w * .96), 8.2), ((-1.2, -w * .97), 5.0)))
    with M.at(0, -w - .02, .55): arch_door(M, 1.35, 2.2, frame='@4', col='@3', step='@4', m=4)
    M.loft([sq(2.75, 13.85), sq(2.8, 14.0), sq(1.55, 16.0), sq(.7, 18.6), sq(.06, 20.4)], '@2', plane=.1, crisp=.2); rod(M, (0, 0, 20.2), (0, 0, 21.8), .06, IRON, n=4); M.turned([(20.2, .1), (20.35, .24), (20.5, .24), (20.65, .08)], 7, GOLD)
    M.hull([(x, y, z) for x, z in ((-.8, 21.35), (.5, 21.2), (.5, 21.5)) for y in (-.03, .03)], GOLD); M.hull([(x, y, z) for x, z in ((.5, 21.05), (.95, 20.95), (.95, 21.75), (.5, 21.65)) for y in (-.03, .03)], GOLD)
    for s in (-1, 1): rod(M, (s * 1.3, -w - .1, 3.2), (s * 1.3, -w - .75, 3.35), .05, IRON, n=4)
    # a gallery with a glass to look through
    M.hull([(x, y, z) for x in (-1.2, 1.2) for y, z in ((-3.0, 9.55), (-3.0, 9.78), (-2.0, 9.0), (-2.0, 9.78))], '@4', plane=.05)
    for x in (-1.1, -.37, .37, 1.1): rod(M, (x, -2.9, 9.75), (x, -2.9, 10.45), .05, IRON, n=4)
    rod(M, (-1.2, -2.9, 10.48), (1.2, -2.9, 10.48), .06, IRON, n=4); rod(M, (.55, -2.5, 9.8), (.55, -2.6, 10.6), .06, '#6a4a34', n=4); M.beam([(.55, -2.35, 10.6), (.55, -3.3, 10.85)], .1, '#b8863a', n=6, end=.15)
    return done(M, reach=1.4)


def fountain():
    """the Salt Moon: a stone woman holds up a gilded crescent. 3.5 in radius"""
    M = Model(1322); n = 16; ST, WT = '@1', '#7fc0d2'
    M.turned([(-.3, 3.75), (.05, 3.75), (.12, 3.68)], n, '@5', plane=.05); M.turned([(.1, 3.4), (.55, 3.5), (.62, 3.62), (.8, 3.62), (.84, 3.56), (.84, 3.12), (.5, 3.1)], n, ST, plane=.05, crisp=.7); M.turned([(.4, 3.12), (.56, 3.12)], n, WT, 1.0)
    M.turned([(.4, 1.15), (.7, 1.1), (.8, .8), (1.75, .62), (1.9, .8)], 10, '@4', plane=.05); M.turned([(1.85, .7), (2.1, 1.5), (2.28, 1.62), (2.36, 1.58), (2.36, 1.32), (2.2, 1.28)], 12, ST, plane=.05, crisp=.7); M.turned([(2.1, 1.3), (2.26, 1.3)], 12, WT, 1.08)
    for k in range(4):
        with both(M.at(rz=math.pi / 4 + k * math.pi / 2), M.at(0, -.82, 1.4)):
            M.chunk(0, -.06, 0, .3, .24, .3, GOLD, n=12, sq=.9); M.chunk(0, -.3, -.07, .15, .13, .12, GOLD, k=1.08, n=9, sq=1); 
            for x in (-.22, .22): M.chunk(x, .02, .22, .09, .08, .1, GOLD, k=.9, n=7, sq=1)
            M.beam([(0, -.38, -.1), (0, -.85, .02), (0, -1.35, -.25), (0, -1.72, -.86)], .075, '#d8f0f6', n=5, end=.05); M.turned([(-.9, .02)] , 3, WT) if 0 else M.chunk(0, -1.74, -.85, .26, .26, .05, '#eef9fb', n=8, sq=1)
    # her robe falls in folds; she stands on the rim of a wave
    folds = lambda r, z, q, j0=0: [(r * (1 + q * (1 if j % 2 else -1)) * math.cos(TAU * j / 12 + j0), r * (1 + q * (1 if j % 2 else -1)) * math.sin(TAU * j / 12 + j0), z) for j in range(12)]
    M.loft([folds(.74, 2.2, .12), folds(.56, 2.9, .1), folds(.4, 3.6, .06), folds(.31, 4.05, .02), folds(.4, 4.5, .02), folds(.34, 4.78, 0), folds(.13, 4.95, 0)], ST, 1.05)
    M.ring(.3, 4.06, .07, .12, 12, GOLD); M.soft = 1; M.chunk(0, -.02, 5.22, .25, .25, .3, ST, k=1.12, n=22, sq=1); M.soft = 0
    M.loft([[(r * math.cos(TAU * j / 8), y + r * .8 * math.sin(TAU * j / 8), z) for j in range(8)] for z, r, y in ((5.52, .12, .06), (5.4, .28, .08), (5.1, .3, .12), (4.7, .26, .2), (4.3, .12, .3))], ST, .9)
    for s in (-1, 1): M.beam([(s * .33, 0, 4.66), (s * .62, -.08, 5.2), (s * .42, -.1, 5.95)], .125, ST, 1.08, n=6, end=.08)
    R = []
    for i in range(11): a = -2.65 + 5.3 * i / 10; t = .2 * math.cos(a / 2.65 * math.pi / 2) ** .8 + .015; c = (math.sin(a) * .86, 6.55 - math.cos(a) * .86); u = (math.sin(a), -math.cos(a)); R.append([(c[0] + u[0] * t, -.1, c[1] + u[1] * t), (c[0] + u[0] * t * .2, -.1 - t * .75, c[1] + u[1] * t * .2), (c[0] - u[0] * t, -.1, c[1] - u[1] * t), (c[0] + u[0] * t * .2, -.1 + t * .75, c[1] + u[1] * t * .2)])
    M.loft(R, GOLD, 1.1); return done(M, reach=1.0)


def stair():
    """one step of the grand stair: 4.4 wide, 1.25 deep, with the wall on both sides. It climbs towards +y"""
    M = Model(1323); M.hull([(x, y, z) for x in (-2.2, 2.2) for y in (-.72, .66) for z in (-.45, .16)], '@1', plane=.08); M.hull([(x, y, z) for x in (-2.22, 2.22) for y in (-.76, -.5) for z in (.05, .2)], '@1', 1.12, plane=.05) if 0 else None
    for s in (-1, 1): M.hull([(s * 2.5 + a, y, z) for a in (-.26, .26) for y in (-.66, .66) for z in (-.6, .62)], '@1', .92, plane=.05); M.hull([(s * 2.5 + a, y, z) for a in (-.34, .34) for y in (-.67, .67) for z in (.6, .78)], '@4', 1.0, plane=.04)
    return done(M)


def stairlamp():
    M = Model(1324); M.turned([(-.1, .17), (.1, .15), (.2, .08), (2.0, .06)], 7, IRON); M.beam([(0, 0, 1.75), (.0, 0, 2.1)], .06, IRON, n=4)
    M.hull([(a * q, b * q, z) for a in (-1, 1) for b in (-1, 1) for z, q in ((2.05, .13), (2.5, .2))], '#4a4238'); M.hull([(a * .27, b * .27, 2.5) for a in (-1, 1) for b in (-1, 1)] + [(0, 0, 2.82)], IRON); 
    for k in range(4):
        with M.at(rz=k * math.pi / 2): lite(M, [(-.1, -.155, 2.1), (.1, -.155, 2.1), (.16, -.205, 2.46), (-.16, -.205, 2.46)], LIT)
    return done(M)


# ================================================================== the quay wall. A metre up the wall is a metre here; the wall itself is the game's, for it bends with the bay
def vault():
    """an arch in the quay wall with a painted double door: 1.9 wide, 2.5 high, its foot at z = 0"""
    M = Model(1330); A, B = arch(1.9, 2.5, 6), arch(2.65, 2.95, 6)
    M.loft([[(p[0], -.2, p[1]), (q[0], -.2, q[1]), (q[0], .12, q[1]), (p[0], .12, p[1])] for p, q in zip(A, B)], lambda i, j: '@4' if i % 2 else '@4:1.12', plane=.05, crisp=.4)
    M.hull([(a, y, z) for a, z in ((-.2, 2.45), (.2, 2.45), (-.28, 3.1), (.28, 3.1)) for y in (-.3, .1)], '@4', 1.16, plane=.05)
    poly(M, A, -.06, .1, '@3'); slab(M, -.035, .035, .05, 2.45, .09, '@3', .5, back=0)
    for s in (-1, 1):
        for x in (.3, .6): slab(M, s * x - .02, s * x + .02, .1, 1.95, .08, '@3', .72, back=0)
        for z in (.55, 1.5): slab(M, min(s * .1, s * .84), max(s * .1, s * .84), z, z + .12, .1, IRON, back=0)
        M.chunk(s * .16, -.13, 1.12, .07, .05, .07, GOLD, n=7, sq=1)
    lite(M, [(-.42, -.075, 1.98), (.42, -.075, 1.98), (.3, -.075, 2.28), (-.3, -.075, 2.28)], LIT); slab(M, -.5, .5, 1.9, 1.96, .1, '@3', .6, back=0)
    M.hull([(x, y, z) for x in (-1.2, 1.2) for y in (-.55, .1) for z in (-.3, .1)], '@4', plane=.05); return done(M)


def buttress():
    """.8 wide, 3 high (the game makes it as high as the wall)"""
    M = Model(1331); M.hull([(x, y, z) for x in (-.42, .42) for y in (-.72, .1) for z in (-.4, .35)], '@5', plane=.06); M.hull([(x, .1, z) for x in (-.37, .37) for z in (.3, 2.95)] + [(x, -.6, .3) for x in (-.37, .37)] + [(x, -.42, 2.6) for x in (-.36, .36)], '@1', plane=.07); M.hull([(x, y, z) for x in (-.46, .46) for y, z in ((.1, 2.8), (.1, 3.12), (-.56, 2.75), (-.56, 2.9))], '@4', plane=.05)
    rod(M, (0, -.62, 1.15), (0, -.78, 1.05), .05, IRON, n=4); M.beam([(.19 * math.cos(TAU * j / 8), -.78, .86 + .19 * math.sin(TAU * j / 8)) for j in range(9)], .04, IRON, n=4); return done(M)


def ivy(kind):
    """hangs over the edge at z = 0, 2 deep"""
    def f():
        M = Model(1332 + kind); L = [(-.8, -.12, .0, .42, .6), (-.2, -.15, .04, .5, .55), (.5, -.14, .02, .46, .55), (1.0, -.1, -.05, .32, .6), (-.55, -.1, -.55, .36, .9), (-.45, -.08, -1.1, .27, 1.0), (.3, -.1, -.5, .42, 1.0), (.36, -.08, -1.15, .27, 1.0), (.3, -.07, -1.65, .18, 1.1)] if kind == 0 else [(-.9, -.1, 0, .34, .6), (-.3, -.14, .02, .46, .6), (.4, -.15, .02, .5, .55), (-.35, -.1, -.6, .38, .9), (-.28, -.08, -1.2, .3, 1.0), (-.33, -.07, -1.75, .2, 1.1), (.7, -.1, -.5, .32, .9), (.72, -.08, -.95, .2, 1.0)]
        crown(M, L, 120, k=.1, top=1.25); return M.finish('ivy', shade=.4, reach=.7, rays=64, wet=None, rise=(.85, 1.1))
    return f


def tub():
    M = Model(1334); M.turned([(0, .34), (.45, .48), (.52, .54), (.6, .52)], 9, '#b0623e', plane=.03); crown(M, [(0, 0, .72, .46, .8), (.2, -.14, .85, .26, .9), (-.22, .1, .82, .24, .9)], 40, k=.08, col='#5f8a3a')
    for a, r, z in ((.4, .34, .86), (2.0, .36, .82), (3.5, .33, .9), (5.1, .35, .84), (1.2, .1, 1.12), (4.4, .12, 1.06)): M.chunk(r * math.cos(a), r * math.sin(a), z, .13, .13, .12, '@3', n=8, sq=1)
    return done(M)


def fallen(kind):
    """a log on the forest floor along x, 3.4 long: moss on its back, red toadstools. '@1' bark, '@2' moss, '@3' the caps"""
    def f():
        M = Model(1340 + kind); b = .06 if kind else -.05
        P = [(-1.7, 0, .2, .33), (-.6, b, .24, .31), (.6, -b, .22, .3), (1.6, .04, .2, .26)]
        for p, q in zip(P, P[1:]): rod(M, p[:3], (q[0] + .03, q[1], q[2]), p[3], '@1', n=8, end=q[3])
        for x, r, s in ((-1.7, .25, -1), (1.63, .2, 1)): rod(M, (x - s * .04, 0, .2), (x + s * .03, 0, .2), r, '#c9a068', n=8)
        rod(M, (.5, 0, .35), (.72 if kind else .3, -.28, .82), .09, '@1', n=5, end=.06)
        for x, y, w in ((-.8, .04, .6), (.15, -.05, .42)) if kind == 0 else ((-.2, .02, .7), (1.0, .03, .36)): M.chunk(x, y, .47, w, .26, .13, '@2', n=9, sq=1)
        for x, y, h, r in ((-1.0, -.62, .34, .24), (-.72, -.78, .22, .16), (.95, -.5, .28, .2)) if kind == 0 else ((.4, -.6, .36, .25), (.72, -.72, .2, .15), (-1.2, .55, .3, .2)):
            with M.at(x, y, 0): M.turned([(-.1, r * .4), (h, r * .28)], 6, '#efe4cc', caps=False); M.turned([(h - .02, r * .5), (h, r), (h + r * .4, r * .78), (h + r * .72, r * .2)], 8, '@3')
        return done(M)
    return f


MODELS = {}
def add(name, cls, f, lit=True):
    MODELS[name] = (cls, f, 0)
    if lit: MODELS[name + ' glow'] = ('crowd', glow(f), 0)
add('castle tower', 'prop', tower()); add('castle wall', 'prop', castle_wall, False); add('castle gate', 'prop', castle_gate, False); add('castle keep', 'ship', keep); add('castle hall', 'prop', castle_hall)
add('town wall', 'crowd', town_wall, False); add('town tower', 'prop', tower(2.05, 6.3, -2.3, 2.6, 3.3, 1311, ((.6, 3.4), (3.4, 3.6)), ((0, 4.6), (3.0, 4.4)))); add('town gatehouse', 'prop', gatehouse)
add('town hall', 'ship', guildhall); add('town clock', 'prop', clocktower); add('town fountain', 'prop', fountain, False); add('town stair', 'crowd', stair, False); add('town lamp', 'crowd', stairlamp)
add('quay vault', 'house', vault); add('quay buttress', 'crowd', buttress, False); add('quay tub', 'crowd', tub, False)
for k in range(2): add(f'quay ivy{k + 1}', 'crowd', ivy(k), False)
for k in range(2): add(f'small log{k + 1}', 'crowd', fallen(k), False)
LEVELS = {k: () for k in MODELS}
