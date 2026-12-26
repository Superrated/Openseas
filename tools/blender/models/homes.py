"""Stage 7, where people live on the islands of the Kingdoms: four cottages and a ruin, and the town houses of Zoutmond, which come in storeys.
'@1' the wall, '@2' the roof, '@3' wood and frames, '@4' the colour of door and shutters, '@5' stone. The front is -y (the game: +z).
Each has a second model, '<name> glow': only the panes, for the lights at night. The game takes the places of smoke from HOME in js/islands/isle-parts.js."""
from kit import *
from buildings import poly, window, roof2
from small_things import rod

PANE, CREAM, STRAW, STRAWD = '#33424e', '#f1e8d6', '#cfae5e', '#a98842'
W = []          # the panes of the house that is being made: corners, in its own places


class at_wall:
    """on a wall of the house: side 0 front, 1 right, 2 back, 3 left; u along it, z up"""
    def __init__(s, M, side, u, z, w, d): s.M, s.a = M, side; s.c = M.at(rz=[0, math.pi / 2, math.pi, -math.pi / 2][side]); s.e = M.at(u, -(d if side % 2 == 0 else w) / 2, z)
    def __enter__(s): s.c.__enter__(); s.e.__enter__()
    def __exit__(s, *a): s.e.__exit__(*a); s.c.__exit__(*a)


def slab(M, x0, x1, z0, z1, out, col, k=1., back=.05):
    """a board on the wall, without a back"""
    b = bmesh.new(); v = [b.verts.new(p) for p in ((x0, -out, z0), (x1, -out, z0), (x1, -out, z1), (x0, -out, z1), (x0, back, z0), (x1, back, z0), (x1, back, z1), (x0, back, z1))]
    for q in ((0, 1, 2, 3), (1, 0, 4, 5), (2, 1, 5, 6), (3, 2, 6, 7), (0, 3, 7, 4)): b.faces.new([v[i] for i in q])
    M._add(b, col, k)


def win(M, w, h, frame='@3', shut=None, box=None, lit=True, cross=True, t=.09, out=.09, deep=True):
    """a window with its foot at the origin: a thick frame, a pane set back in it, one bar each way; shutters that hang a little; flowers"""
    if deep:
        O = [(-w / 2 - t, -t), (w / 2 + t, -t), (w / 2 + t, h + t), (-w / 2 - t, h + t)]; I = [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)]
        b = bmesh.new(); q = lambda P, y: [b.verts.new((x, y, z)) for x, z in P]
        A, B, C_, D = q(O, .03), q(O, -out), q(I, -out), q(I, -.02)
        for R, S in ((A, B), (B, C_), (C_, D)):
            for j in range(4): b.faces.new((R[j], R[(j + 1) % 4], S[(j + 1) % 4], S[j]))
        b.faces.new(D); M._add(b, lambda g, i: PANE if i == 12 else frame)
    else: slab(M, -w / 2 - t, w / 2 + t, -t, h + t, out * .6, frame); slab(M, -w / 2, w / 2, 0, h, out * .6 + .015, PANE)
    if cross: slab(M, -.035, .035, 0, h, out * .8, frame); slab(M, -w / 2, w / 2, h * .55, h * .55 + .07, out * .8, frame)
    if lit: W.append([M.M @ Vector((x, -(.035 if deep else out * .6 + .03), z)) for x, z in ((-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h))])
    if shut:
        for s in (-1, 1):
            with M.at(s * (w / 2 + t + .02), 0, 0, ry=.05 * (s == M.rnd.choice((-1, 1, 1)))): slab(M, min(0, s * w * .46), max(0, s * w * .46), -.05, h + .05, .07, shut, .96); slab(M, min(s * .03, s * w * .43), max(s * .03, s * w * .43), h * .62, h * .74, .1, shut, .8)
    if box:
        with M.at(0, -.2, -t - .13): M.box(w + .28, .3, .24, '@3', .9, plane=0)
        for i in range(3):
            x = (i - 1) * w * .36; M.chunk(x, -.22, -t + .02 + .03 * (i % 2), .15, .15, .13, box if i != 1 else '#5f8a4a', n=8, sq=1)


def door(M, w=.92, h=1.85, frame='@3', col='@4', hood=None, light=True):
    slab(M, -w / 2 - .14, w / 2 + .14, -.1, h + .14, .1, frame); slab(M, -w / 2, w / 2, -.05, h, .14, col)
    for x in (-.17, .17): slab(M, x * w - .02, x * w + .02, 0, h - .05, .15, col, .72)
    slab(M, w * .3, w * .3 + .1, h * .46, h * .46 + .1, .2, 'gold')
    with M.at(.02, -.36, -.2, rz=.03): M.box(w + .5, .7, .34, '@5', plane=.06)
    if hood:
        with M.at(0, -.36, h + .42, rx=.42): M.box(w + .75, .95, .16, hood, plane=.05)
        for s in (-1, 1): rod(M, (s * (w / 2 + .18), 0, h - .15), (s * (w / 2 + .18), -.62, h + .26), .05, frame, n=4)
    if light:
        with M.at(w / 2 + .36, -.16, h * .86): M.box(.2, .2, .28, '#ffd98c', plane=0); M.hull([(-.16, -.16, .14), (.16, -.16, .14), (-.16, .16, .14), (.16, .16, .14), (0, 0, .3)], 'iron')


def walls(M, w, d, h, col='@1', z0=.55, lean=.03, y=(-1, 1), c=.045):
    """four walls without a lid. Their corners are cut off by hand, and only those: where a gable goes on in the same plane there is no edge, so there may be no line. y: from where to where it is deep"""
    R = []
    for q, z in ((1 + lean, z0 - .1), (1, h)):
        a, (y0, y1) = w / 2 * q, (d / 2 * q * y[0], d / 2 * q * y[1]); R.append([(-a + c, y0, z), (a - c, y0, z), (a, y0 + c, z), (a, y1 - c, z), (a - c, y1, z), (-a + c, y1, z), (-a, y1 - c, z), (-a, y0 + c, z)])
    b = bmesh.new(); A, B = [[b.verts.new(p) for p in r] for r in R]
    for j in range(8): b.faces.new((A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]))
    M._add(b, lambda g, i: col + ':1.18' if i % 2 else col)


def foot(M, w, d, z=.6, deep=-1.2): 
    P = lambda q, y: [(sx * (w / 2 + q), sy * (d / 2 + q), y) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    M.loft([P(.3, deep), P(.18, z - .1), P(.1, z)], '@5', plane=.07, crisp=.5)
    for x, y, r in ((-w / 2, -d / 2, .42), (w / 2, -d / 2, .36), (w / 2, d / 2, .4), (-w / 2, d / 2, .36)):
        with M.at(x, y, .1, rz=r): M.box(.78, .74, 1.0 + r * .4, '@5', 1.1, plane=.05, taper=.9)


def gables(M, w, d, h, rh, col='@1'):
    """the triangles at both ends (the ridge runs along x)"""
    for s in (-1, 1): M.loft([[(s * (w / 2 - .18), y, z) for y, z in ((-d / 2, h), (d / 2, h), (0, h + rh - .12))], [(s * w / 2, y, z) for y, z in ((-d / 2, h), (d / 2, h), (0, h + rh - .12))]], col)


def roofx(M, w, d, z, h, col='@2', over=.5, t=.26, sag=.2, k=3):
    with M.at(rz=math.pi / 2): roof2(M, d, w, z, h, col, over, t, sag, k=k)


def chimney(M, x, y, z0, z1, a=.72, lean=.04):
    with M.at(x, y, z0, ry=lean):
        l = z1 - z0; M.hull([(sx * a * q / 2, sy * a * q / 2, zz) for sx in (-1, 1) for sy in (-1, 1) for zz, q in ((0, 1.1), (l, .94))], '@5', plane=.05)
        with M.at(0, 0, l): M.box(a * 1.3, a * 1.3, .2, '@5', .86, plane=.05); M.turned([(.1, a * .27), (.46, a * .22)], 6, '#a5553a')


def fin(M, name): return M.finish(name, shade=.55, reach=1.0, rays=72, wet=None, rise=(.86, 1.08))


def beams(M, w, d, h, z0=.55, gab=0):
    """black timber: thick, and not quite straight"""
    for sx in (-1, 1):
        for sy in (-1, 1): rod(M, (sx * w / 2, sy * d / 2 * 1.02, z0), (sx * w / 2 * .985, sy * d / 2, h), .15, '@3', n=4)
    for side in range(4):
        L = d if side % 2 else w
        with at_wall(M, side, 0, 0, w, d):
            slab(M, -L / 2, L / 2, h * .54, h * .54 + .17, .07, '@3')
            for s in (-1, 1): poly(M, [(s * (L / 2 - .1), h * .54), (s * (L / 2 - .28), h * .54), (s * (L / 2 - 1.0), z0), (s * (L / 2 - .78), z0)][::s], -.07, .03, '@3')


# ------------------------------------------------------------------ the cottages: 5.4 wide, 4.4 deep, the walls 3 high (the game stretches them a little)
def cot_timber():
    """black beams, a loft that somebody looks out of, and a stack of wood for the winter"""
    M = Model(901); w, d, h, rh = 5.4, 4.4, 3.0, 2.75
    foot(M, w, d); walls(M, w, d, h); beams(M, w, d, h); gables(M, w, d, h, rh); roofx(M, w, d, h, rh)
    with at_wall(M, 0, -.1, .55, w, d): door(M, hood='@2')
    for u in (-1.75, 1.75):
        with at_wall(M, 0, u, 1.18, w, d): win(M, .8, .9, shut='@4', box=('#e04a5a' if u < 0 else '#f0c850'))
    for u in (-1.4, 1.3):
        with at_wall(M, 2, u, 1.2, w, d): win(M, .8, .85, deep=False)
    for s in (1, 3):
        with at_wall(M, s, .1, h + .35, w, d): win(M, .7, .85); slab(M, -.08, .08, 1.0, rh - .9, .07, '@3')
    # the dormer
    with M.at(.95, -1.35, h + .62):
        M.hull([(-.62, -.5, 0), (.62, -.5, 0), (-.62, .9, 0), (.62, .9, 0), (-.62, -.5, .72), (.62, -.5, .72), (-.62, 1.0, .8), (.62, 1.0, .8)], '@1')
        with M.at(0, -.5, .08): win(M, .66, .56)
        for s in (-1, 1): M.hull([(s * .9, -.78, .55), (s * .9, 1.0, .62), (0, -.82, 1.35), (0, 1.3, 1.3), (s * .86, -.78, .74), (s * .86, 1.0, .8), (0, -.82, 1.55), (0, 1.3, 1.5)], '@2')
    chimney(M, -1.7, .75, h + .9, h + rh + 1.0)
    for r in range(2):
        for k in range(3 - r):
            with M.at(w / 2 + .5, -.75 + k * .56 + r * .28, .28 + r * .46, ry=math.pi / 2): M.turned([(-.4, .28), (.4, .26)], 6, '#9a7048')
    return fin(M, 'cot_timber')


def thatch(M, w, d, h, rh, over=.75):
    """a roof like a loaf: thick at the eaves, no straight line in it, a ridge of its own"""
    n = 7; R = []
    for i in range(n):
        u = i / (n - 1); x = (u - .5) * (w + 2 * over); e = 1 - .1 * abs(2 * u - 1) ** 3; s = .22 * math.sin(math.pi * u); q = .16 * math.sin(i * 2.3)
        y, z = d / 2 + over + .06 * math.sin(i * 1.7), h - .62
        R.append([(x, -y * e, z + q * .4), (x, -y * e - .04, z + .42 + q * .4), (x, -y * .56, z + (rh + .6) * .56 + .12 - s * .5), (x * .97, -.3, h + rh + .02 - s), (x * .97, .3, h + rh + .02 - s), (x, y * .56, z + (rh + .6) * .56 + .12 - s * .5), (x, y * e + .04, z + .42 - q * .4), (x, y * e, z - q * .4), (x, d * .35, h - .1), (x, -d * .35, h - .1)])
    M.loft(R, lambda i, j: STRAWD if j in (0, 6) or j > 6 else STRAW, plane=.1, crisp=.7)
    R = [[((i / 4 - .5) * (w + 2 * over + .16), y, h + rh + .02 - .22 * math.sin(math.pi * i / 4) + z) for y, z in ((-.62, -.42), (-.5, -.06), (0, .28), (.5, -.06), (.62, -.42))] for i in range(5)]
    M.loft(R, '#b8944a', plane=0)
    for i in range(5):
        for s in (-1, 1): x = (i - 2) * (w + over) / 5.2; rod(M, (x, s * .64, h + rh - .5), (x, s * .1, h + rh + .16), .05, '#8a6c38', n=4)


def cot_thatch():
    """low, and most of it is roof"""
    M = Model(902); w, d, h, rh = 5.4, 4.4, 3.0, 3.0
    foot(M, w, d, .5); walls(M, w, d, h, z0=.45); gables(M, w, d, h, rh); thatch(M, w, d, h, rh)
    with at_wall(M, 0, .9, .45, w, d): door(M, h=1.7, light=True)
    for u in (-1.55, -.5):
        with at_wall(M, 0, u, 1.05, w, d): win(M, .7, .75, shut='@4' if u < -1 else None, box='#c86ad0' if u < -1 else None)
    with at_wall(M, 2, .3, 1.1, w, d): win(M, .8, .75, deep=False)
    for s in (1, 3):
        with at_wall(M, s, 0, h + .3, w, d): win(M, .6, .7)
        with at_wall(M, s, .7, 1.1, w, d): win(M, .65, .75, deep=False)
    # an eyebrow in the thatch
    with M.at(-1.0, -2.3, h + .56): M.hull([(-.95, -.05, -.05), (.95, -.05, -.05), (-.7, .1, .55), (.7, .1, .55), (0, -.05, .82), (0, 1.3, 1.1), (-.8, 1.2, .8), (.8, 1.2, .8)], STRAW, plane=.12)
    with M.at(-1.0, -2.36, h + .64): win(M, .62, .4, lit=True)
    chimney(M, 1.75, .5, h + 1.0, h + rh + .95)
    # a bench against the wall, where the sun is
    with M.at(-1.0, -d / 2 - .45, .42, rz=.03): M.box(1.7, .42, .12, '@3', 1.2, plane=.03)
    for x in (-1.65, -.35): 
        with M.at(x, -d / 2 - .45, .1): M.box(.14, .36, .56, '@3', plane=0)
    return fin(M, 'cot_thatch')


def cot_stone():
    """field stones and slate, and a lean-to for the nets"""
    M = Model(903); w, d, h, rh = 5.4, 4.4, 3.0, 2.6
    foot(M, w, d, .5); walls(M, w, d, h, '@5', .4); gables(M, w, d, h, rh, '@5')
    r = M.rnd
    for side, u, z in ((0, -2.2, .9), (0, -.65, 2.45), (0, 2.35, 1.9), (0, .95, 1.0), (1, -1.2, 1.3), (1, .9, 2.2), (3, -1.5, 1.9), (3, 1.2, .9), (2, -1.8, 1.5), (2, .4, 2.2), (2, 1.9, .9), (1, 0.1, 3.9), (3, -.3, 3.9)):
        with at_wall(M, side, u, z, w, d): q = r.uniform(.24, .36); M.hull([(sx * q, sy * .09 - .02, sz * .2 * r.uniform(.8, 1.1)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)] + [(0, -.13, 0)], '@5', r.choice((.84, 1.14, 1.06)))
    roofx(M, w, d, h, rh)
    with at_wall(M, 0, -.35, .4, w, d): door(M, hood=None, frame='@5')
    slab_ = (('#e04a5a', -1.75), ('#f0e2c0', 1.45))
    for c, u in slab_:
        with at_wall(M, 0, u, 1.12, w, d): win(M, .82, .86, frame=CREAM, shut='@4', box=c if u < 0 else None)
    for u in (-1.2, 1.2):
        with at_wall(M, 2, u, 1.15, w, d): win(M, .75, .8, frame=CREAM, deep=False)
    with at_wall(M, 3, 0, 1.2, w, d): win(M, .75, .8, frame=CREAM, deep=False)
    # the lean-to on the right, with a net over the rail
    x = w / 2; M.hull([(x - .1, -1.5, .1), (x + 1.75, -1.5, .1), (x - .1, 1.6, .1), (x + 1.75, 1.6, .1), (x - .1, -1.5, 2.45), (x + 1.75, -1.5, 1.7), (x - .1, 1.6, 2.45), (x + 1.75, 1.6, 1.7)], '@3', 1.1)
    M.hull([(x - .1, -1.85, 2.42), (x + 2.1, -1.8, 1.52), (x - .1, 1.95, 2.42), (x + 2.1, 1.9, 1.52), (x - .1, -1.85, 2.68), (x + 2.1, -1.8, 1.74), (x - .1, 1.95, 2.68), (x + 2.1, 1.9, 1.74)], '@2', .92)
    with M.at(x + .95, -1.5, .25): slab(M, -.42, .42, 0, 1.45, .06, '@4', .9)
    chimney(M, -w / 2 + .35, .1, h + .5, h + rh + .95, .85, -.03)
    return fin(M, 'cot_stone')


def cot_gable():
    """a tall front with a hoist: somebody here stores what the others sell"""
    M = Model(904); w, d, h, rh = 5.4, 4.4, 3.0, 2.6
    foot(M, w, d); walls(M, w, d, h); gables(M, w, d, h, rh); roofx(M, w, d, h, rh, k=2)
    # the front house, with its own gable
    a, y, g = 2.7, -d / 2 - .55, h + 1.15
    with M.at(-1.0, 0, 0):
        walls(M, a, -2 * y, g, z0=.4, lean=0, y=(-1, 0)); poly(M, [(-a / 2, g), (a / 2, g), (0, g + 1.25)], y, y + .3, '@1')
        with M.at(0, -1.0, 0): roof2(M, a, 2.9, g, 1.38, '@2', .34, .24, .1, k=2)
        with M.at(0, y, .5): door(M, w=1.05, h=1.75, light=False)
        with M.at(0, y, h - .1): win(M, 1.0, 1.0, shut='@4')
        rod(M, (0, y + .3, g + .72), (0, y - .95, g + .72), .1, '@3', n=4); rod(M, (0, y - .82, g + .72), (0, y - .82, g - .1), .035, 'rope', n=3)
        with M.at(0, y - .82, g - .3, rz=.4): M.box(.5, .5, .46, '#a9803f', plane=.05)
    for u in (1.15, 2.05):
        with at_wall(M, 0, u, 1.18, w, d): win(M, .62, .95, box='#e04a5a' if u < 2 else None)
    for u in (-1.4, 1.3):
        with at_wall(M, 2, u, 1.2, w, d): win(M, .8, .85, deep=False)
    for s in (1, 3):
        with at_wall(M, s, .1, h + .35, w, d): win(M, .7, .85, deep=False)
    with M.at(w / 2 - .9, -d / 2 - .75, 0): M.turned([(-.1, .36), (.45, .46), (.95, .36)], 9, '#9a6c3c'); M.turned([(.15, .47), (.27, .485)], 9, 'iron')
    chimney(M, 1.7, .5, h + .9, h + rh + 1.0)
    return fin(M, 'cot_gable')


def cot_ruin():
    """they left one autumn, and the garden has moved in"""
    M = Model(905); w, d, h, rh = 5.4, 4.4, 3.0, 2.6
    foot(M, w, d, .5); walls(M, w, d, h, '@1'); gables(M, w, d, h, rh)
    with M.at(0, 0, h): M.box(w - .5, d - .5, .06, '#3f4a2c', plane=0)      # (nettles, up to the sills)
    for i in range(6):
        x = -w / 2 + .3 + i * (w - .6) / 5
        for s in (-1, 1):
            if (i, s) in ((3, -1),): continue
            rod(M, (x, s * (d / 2 + .45), h - .25), (x + (.3 if i == 4 else 0), 0, h + rh), .11, '@3', n=4)
    rod(M, (-w / 2 - .4, 0, h + rh), (w / 2 + .3, 0, h + rh - .25), .13, '@3', n=4)
    for s, a, b in ((-1, -.52, -.12), (1, -.52, .52)):       # what is left of the roof
        x0, x1 = a * (w + 1), b * (w + 1)
        for u0, u1, e in ((0, .52, 0), (.5, .98, .3)):
            p = lambda x, u, up: (x, s * (d / 2 + .5) * (1 - u), h - .2 + (rh + .3) * u + up)
            M.hull([p(x, u, q) for x in (x0, x1 - e * (s < 0) * 2) for u in (u0, u1) for q in (0, .22)], '@2', .96)
    with at_wall(M, 0, -.1, .5, w, d): door(M, light=False)
    for u in (-1.75, 1.75):
        with at_wall(M, 0, u, 1.18, w, d):
            win(M, .8, .9, lit=False, cross=False)
            for t in (-.35, .3): 
                with M.at(0, -.14, .45 + t * .5, ry=t): M.box(1.25, .06, .2, '@3', 1.1, plane=0)
    for x, y, z, r in ((-w / 2 - .1, -1.2, .9, 1.0), (-w / 2, .2, 2.1, .85), (w / 2 - .6, -d / 2 - .1, .6, .8), (w / 2 + .1, .9, 1.4, 1.0), (-1.2, d / 2 + .1, 1.6, 1.1), (1.0, -1.0, h + 1.1, .8)): M.chunk(x, y, z, r, r * .55, r * .8, '#5a7a3c', n=11, sq=.9)
    chimney(M, -1.7, .75, h + .5, h + rh + .3, lean=.1)
    return fin(M, 'cot_ruin')


# ------------------------------------------------------------------ Zoutmond: houses in storeys, 3.4 wide and 5.2 deep; the first one 2.92 high, every other 2.5, the roof 3.06
#   '... d' is what only shows close by. '@1' wall, '@2' roof, '@3' trim (corner stones, bands), '@4' door and shutters, '@5' wood
ZW, ZD = 3.4, 5.2


def zbox(M, z0, z1, out=0, foot=False):
    """the walls of one storey: no floor, no ceiling, and the front stands out a little over the one below"""
    w, d, c = ZW / 2, ZD / 2, .035; b = bmesh.new(); P = ((-w + c, -d - out), (w - c, -d - out), (w, -d - out + c), (w, d - c), (w - c, d), (-w + c, d), (-w, d - c), (-w, -d - out + c)); A = [b.verts.new((x, y, z0)) for x, y in P]; B = [b.verts.new((x, y, z1)) for x, y in P]
    for j in range(8): b.faces.new((A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]))      # (the corners are planed, by hand: a box without a lid)
    M._add(b, lambda g, i: '@1:1.16' if i % 2 else '@1')


class front:
    def __init__(s, M, u, z, out=0): s.e = M.at(u, -ZD / 2 - out, z)
    def __enter__(s): s.e.__enter__()
    def __exit__(s, *a): s.e.__exit__(*a)


def flat(M, w, h, lit=True):
    """frame and pane without depth: what is left of a window from the water"""
    slab(M, -w / 2 - .1, w / 2 + .1, -.1, h + .1, .05, CREAM); sheet(M, -w / 2, w / 2, 0, h, .065, PANE)
    if lit: W.append([M.M @ Vector((x, -.085, z)) for x, z in ((-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h))])


def sheet(M, x0, x1, z0, z1, y, col):
    """one flat face on the wall"""
    b = bmesh.new(); b.faces.new([b.verts.new(p) for p in ((x0, -y, z0), (x1, -y, z0), (x1, -y, z1), (x0, -y, z1))]); M._add(b, col)


def plain(M, w, h):
    """a window in a side wall: painted on, for you look along it"""
    sheet(M, -w / 2 - .1, w / 2 + .1, -.1, h + .1, .02, CREAM); sheet(M, -w / 2, w / 2, 0, h, .035, PANE)
    W.append([M.M @ Vector((x, -.055, z)) for x, z in ((-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h))])


def bars(M, w, h, shut=None, box=None, arch=False):
    """the rest of it, seen from the quay"""
    sheet(M, -.035, .035, 0, h, .09, CREAM); sheet(M, -w / 2, w / 2, h * .6, h * .6 + .07, .09, CREAM); slab(M, -w / 2 - .2, w / 2 + .2, -.22, -.1, .2, CREAM, .95)
    if arch: M.hull([(x, y, z) for x, z in ((-w / 2 - .14, h + .1), (w / 2 + .14, h + .1), (-w / 2 - .02, h + .3), (w / 2 + .02, h + .3), (0, h + .36)) for y in (-.12, .02)], '@3')
    if box:
        with M.at(0, -.24, -.3): M.box(w + .3, .3, .26, '@5', plane=0)
        for i in range(3): M.chunk((i - 1) * w * .4, -.26, -.12 + .04 * (i % 2), .16, .16, .15, box if i != 1 else '#5f8a4a', n=8, sq=1)


def shutters(M, w, h):
    for s in (-1, 1):
        with M.at(s * (w / 2 + .12), 0, 0, ry=.04 * s): slab(M, min(0, s * .32), max(0, s * .32), -.06, h + .06, .07, '@4')


def crossbars(M, z, L=((-1.25, .62), (1.1, .62)), h=1.1):
    """the bars of the side windows: a stroke each, no more"""
    for s in (-1, 1):
        for u, w in L:
            with M.at(rz=s * math.pi / 2), M.at(u, -ZW / 2 - .05, z):
                for x0, x1, z0, z1 in ((-.035, .035, 0, h), (-w / 2, w / 2, h * .6, h * .6 + .07)):
                    b = bmesh.new(); b.faces.new([b.verts.new(p) for p in ((x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1))]); M._add(b, CREAM)


def sides(M, z, L=((-1.25, .62), (1.1, .62))):
    for s in (-1, 1):
        for u, w in L:
            with M.at(rz=s * math.pi / 2), M.at(u, -ZW / 2, z): plain(M, w, 1.1)


def zb(seed, u, wins, shop=False, detail=False):
    """the ground floor. u: where the door is"""
    def f():
        M = Model(seed)
        if not detail:
            M.loft([[(sx * (ZW / 2 + q), sy * (ZD / 2 + q), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, q in ((-1.6, .16), (.5, .12), (.58, .0))], '#77706a', caps=False); zbox(M, .5, 2.95)
            with front(M, u, .1): slab(M, -.6, .6, 0, 2.12, .06, CREAM); slab(M, -.46, .46, 0, 1.55, .08, '@4'); slab(M, -.46, .46, 1.62, 2.0, .08, PANE); W.append([M.M @ Vector((x, -.1, z)) for x, z in ((-.46, 1.62), (.46, 1.62), (.46, 2.0), (-.46, 2.0))])
            for x, w in wins:
                with front(M, x, 1.0): flat(M, w, 1.3)
            if shop:      # an awning over the whole front, one corner lower
                for i in range(4):
                    a, b = -1.6 + i * .8, -.8 + i * .8; dz = lambda x: -.05 * (x + 1.6) / 3.2
                    M.loft([[(x, y, z + dz(x)) for x in (a, b)] + [(x, y, z - .07 + dz(x)) for x in (b, a)] for y, z in ((-ZD / 2 + .02, 2.86), (-ZD / 2 - 1.15, 2.3), (-ZD / 2 - 1.16, 2.02))], '@4' if i % 2 else CREAM)
        else:
            with front(M, u, 0): 
                with M.at(0, -.36, -.12, rz=.03): M.box(1.35, .74, .4, '#b3aa9c', plane=.06)
                slab(M, .28, .37, 1.0, 1.1, .14, 'gold')
                for x in (-.15, .15): slab(M, x - .02, x + .02, .1, 1.6, .09, '@4', .74)
                with M.at(.86, -.2, 1.9): M.box(.2, .2, .3, '#ffd98c', plane=0); M.hull([(-.16, -.16, .15), (.16, -.16, .15), (-.16, .16, .15), (.16, .16, .15), (0, 0, .32)], 'iron')
            for x, w in wins:
                with front(M, x, 1.0): bars(M, w, 1.3, arch=not shop)
            if shop:
                for x, c, h in ((-1.25 if u > -.9 else .1, '#c0392b', .46), (-.55 if u > -.9 else .8, '#e3b84a', .6)):
                    with M.at(x, -ZD / 2 - .62, h / 2, rz=.12): M.box(.6, .5, h, '@5', plane=.04)
                    for k in range(3): M.chunk(x - .17 + .17 * k, -ZD / 2 - .62 + .06 * (k % 2), h + .06, .13, .13, .12, c, n=8, sq=1)
                with front(M, 1.55, 2.95): rod(M, (0, 0, .2), (0, -1.0, .2), .04, 'iron', n=4); M.hull([(x, -.68 + a * .38, -.22 + b * .3) for x in (-.05, .05) for a, b in ((0, 1), (1, .3), (.8, -.8), (-.8, -.8), (-1, .3))], '@4')
            for s in (-1, 1):
                for q in range(3):
                    with M.at(s * (ZW / 2 - .1), -ZD / 2 + .06, .95 + .8 * q): M.box(.42 if q % 2 else .3, .3, .42, '@3', plane=0)
        return fin(M, 'zb')
    return f


def zf(seed, wins, h=1.45, shut=False, boxes=(), jut=.0, beam=False, bow=False, detail=False):
    """a storey"""
    def f():
        M = Model(seed)
        if not detail:
            zbox(M, 0, 2.52, jut)
            with front(M, 0, 0, jut): slab(M, -ZW / 2 - .03, ZW / 2 + .03, -.1, .1, .1, '@3' if not beam else '@5')
            if jut: M.hull([(x, y, z) for x in (-ZW / 2, ZW / 2) for y, z in ((-ZD / 2 - jut, 0), (-ZD / 2, 0), (-ZD / 2, -.3))], '@1', .8)
            for x, w in wins:
                with front(M, x, .55, jut):
                    if bow and x == 0:
                        M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y in ((.95, .05), (.62, -.55)) for z in (-.3, 1.72)], '@1', .98); M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y, z in ((1.05, .05, 1.7), (.72, -.66, 1.7), (.55, .02, 2.1))], '@2'); M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y, z in ((.95, .05, -.28), (.62, -.55, -.28), (.3, .02, -.75))], '@3')
                        with M.at(0, -.55, 0): flat(M, .95, h)
                    else: flat(M, w, h)
                    if shut: shutters(M, w, h)
            if beam:
                with front(M, 0, 0, jut):
                    for s in (-1, 1): slab(M, s * 1.62 - .1, s * 1.62 + .1, 0, 2.5, .07, '@5'); poly(M, [(s * .95, 0), (s * .75, 0), (s * .3, .46), (s * .5, .46)][::s], -.07, .02, '@5')
                    slab(M, -ZW / 2, ZW / 2, 2.3, 2.48, .07, '@5')
            sides(M, .7)
        else:
            crossbars(M, .7)
            for i, (x, w) in enumerate(wins):
                with front(M, x, .55, jut + (.55 if bow and x == 0 else 0)): bars(M, w if not (bow and x == 0) else .95, h, box=('#c0392b', '#e8b83c', '#d995b8')[(i + seed) % 3] if i in boxes else None, arch=not beam and not bow)
            if not beam:
                for s in (-1, 1):
                    for q in range(3):
                        with M.at(s * (ZW / 2 - .1), -ZD / 2 - jut + .06, .5 + .82 * q): M.box(.3 if q % 2 else .42, .3, .42, '@3', plane=0)
        return fin(M, 'zf')
    return f


GH = ZW * .9


def gablefront(M, P, y0, y1, e=.03):
    """a flat front with a thin planed edge all round its outline. P: from the left foot over the top to the right foot"""
    Q = []; n = len(P)
    for i, p in enumerate(P):
        N = []
        for a, b in ((P[i - 1], p) if i else (None, None), (p, P[i + 1]) if i < n - 1 else (None, None)):
            if a is not None: l = math.dist(a, b) or 1; N.append(((b[1] - a[1]) / l, -(b[0] - a[0]) / l))
        k = 1 + (N[0][0] * N[-1][0] + N[0][1] * N[-1][1]) if len(N) > 1 else 1
        if k < .2: k = 1
        dx, dz = (sum(m[c] for m in N) / k for c in (0, 1)); Q.append((p[0] + dx * e, p[1] + (dz * e if 0 < i < n - 1 else 0)))
    M.loft([[(x, y0, z) for x, z in Q], [(x, y0 + e, z) for x, z in P], [(x, y1, z) for x, z in P]], lambda i, j: '@1:1.18' if i == 0 and j < n - 1 else '@1')
    # (the caps are the front and the back: painted as wall)


def zr(seed, kind, detail=False):
    """the roof with its gable: steps, a bell, a plain point with a hoist, black timber"""
    def f():
        M = Model(seed); d, w = ZD / 2, ZW / 2
        if kind == 'step':
            P = [(-w, 0)]
            for i, (x, z) in enumerate(((1.0, .62), (.78, 1.32), (.54, 2.02), (.3, 2.72), (.13, 3.5))): P += [(-w * x, P[-1][1]), (-w * x, z)]
            P = P[1:]; P += [(-x, z) for x, z in P[::-1]]
        elif kind == 'bell': P = [(-w, 0), (-w, .4), (-w * .8, .62), (-w * .62, 1.3), (-w * .56, 2.0), (-w * .3, 2.6), (-w * .22, 3.2), (0, 3.56)]; P += [(-x, z) for x, z in P[-2::-1]]
        else: P = [(-w, 0), (0, GH), (w, 0)]
        if not detail:
            gablefront(M, P, -d - .02, -d + .28) if kind in ('step', 'bell') else poly(M, P, -d, -d + .1, '@1')
            poly(M, [(-w, 0), (0, GH), (w, 0)], d - .1, d, '@1')
            y0 = -d + .1 if kind in ('step', 'bell') else -d - .3
            for s in (-1, 1):      # thick, two courses, and tired in the middle
                for u0, u1 in ((0, .52), (.5, 1)):
                    R = []
                    for y, sag in ((y0, 0), (.1, .16), (d + .22, 0)):
                        p = lambda u, up: (s * (w + .22) * (1 - u), y, -.16 + (GH + .22) * u - sag * u + up); R.append([p(u0, 0), p(u0, .2), p(u1, .17), p(u1, 0)])
                    M.loft(R, '@2', 1 if u0 == 0 else .94, plane=.1 if u0 == 0 else 0, crisp=.6)
            M.beam([(0, y0, GH + .12), (0, .1, GH - .03), (0, d + .22, GH + .12)], .13, '@2', .8, n=4)
            with front(M, 0, .62): flat(M, .56, .74) if kind != 'loft' else (slab(M, -.42, .42, -.1, 1.1, .06, '@4'))
        else:
            if kind == 'loft': 
                with front(M, 0, 0): rod(M, (0, .3, 2.1), (0, -1.0, 2.1), .1, '@5', n=4); rod(M, (0, -.86, 2.1), (0, -.86, 1.3), .03, 'rope', n=3); M.chunk(0, -.86, 1.1, .24, .24, .28, '#c8a870', n=10)
            if kind == 'timber':
                with front(M, 0, 0, .02):
                    for s in (-1, 1): rod(M, (s * w * .95, 0, .05), (0, 0, GH - .15), .09, '@5', n=4)
                    rod(M, (-w * .52, 0, 1.52), (w * .52, 0, 1.52), .08, '@5', n=4); rod(M, (0, 0, 1.52), (0, 0, GH - .2), .08, '@5', n=4)
            if kind in ('step', 'bell'):
                for x, z in ((-w, .62), (w, .62), (-w * .78, 1.32), (w * .78, 1.32), (-w * .54, 2.02), (w * .54, 2.02), (-w * .3, 2.72), (w * .3, 2.72)) if kind == 'step' else ():
                    with M.at(x * .94, -d + .13, z + .05): M.box(.44, .42, .12, '@3', plane=0)
                if kind == 'bell':
                    for s in (-1, 1): M.chunk(s * w * .9, -d + .1, .56, .2, .2, .2, '@3', n=9, sq=1)
                M.chunk(0, -d + .13, 3.72, .17, .17, .2, '@3', n=9, sq=1)
                with front(M, 0, .62): slab(M, -.42, .42, -.24, -.1, .16, '@3')
        return fin(M, 'zr')
    return f


def zchim():
    """1 high above where it comes out"""
    M = Model(960); M.hull([(sx * .3, sy * .3, z) for sx in (-1, 1) for sy in (-1, 1) for z in (0, 2.3)], '@1', .8, plane=.08)
    with M.at(0, 0, 2.3): M.box(.8, .8, .16, '#5a4a42', plane=.05); M.turned([(.08, .17), (.42, .14)], 5, '#a5553a')
    return fin(M, 'zchim')


Z = {'base1': (zb, (931, -.85, ((.75, .8),))), 'base2': (zb, (932, .85, ((-.8, .8),))), 'base3': (zb, (933, 0, ((-1.15, .52), (1.15, .52)))), 'shop1': (zb, (934, -.95, ((.6, 1.5),), True)), 'shop2': (zb, (935, .95, ((-.6, 1.5),), True)),
     'floor1': (zf, (941, ((-.82, .74), (.82, .74)), 1.45, True, (0,))), 'floor2': (zf, (942, ((-1.05, .56), (0, .56), (1.05, .56)), 1.5, False, (1,), .1)), 'floor3': (zf, (943, ((-.8, .74), (.8, .74)), 1.4, False, (0, 1), .24, True)),
     'floor4': (zf, (944, ((0, .9),), 1.4, False, (), 0, False, True)), 'floor5': (zf, (945, ((-.82, .7), (.82, .7)), 1.35, False, (1,))),
     'roof1': (zr, (951, 'step')), 'roof2': (zr, (952, 'bell')), 'roof3': (zr, (953, 'loft')), 'roof4': (zr, (954, 'timber'))}


def glow(f):
    def g():
        W.clear(); f(); L = [list(q) for q in W]; fresh(); M = Model(1); b = bmesh.new()
        for q in L: b.faces.new([b.verts.new(p) for p in q])
        M._add(b, '#ffffff'); return M.finish('glow', shade=0, wet=None, rise=(1, 1), hide=False)
    return g


MODELS = {}
for k, f in dict(timber=cot_timber, thatch=cot_thatch, stone=cot_stone, gable=cot_gable).items(): MODELS['home ' + k] = ('prop', f, 0); MODELS['home ' + k + ' glow'] = ('crowd', glow(f), 0)
MODELS['home ruin'] = ('prop', cot_ruin, 0)
for k, (f, a) in Z.items():
    MODELS['zout ' + k] = ('crowd', f(*a), 0); 
    if k != 'roof3': MODELS['zout ' + k + ' glow'] = ('crowd', glow(f(*a)), 0)
    MODELS['zout ' + k + ' d'] = ('house', f(*a, detail=True), 0)
MODELS['zout chimney'] = ('crowd', zchim, 0)
LEVELS = {k: () for k in MODELS}
