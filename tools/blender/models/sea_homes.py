"""Stage 7, second half: where people live in the Witch Waters, the Drowned Spires and the Murk, and what grows and stands round their doors.
Made at s = 1, in the measures of the old ones (js/islands/*-isles.js), the front to -y (the game: +z). '@1' the wall, '@2' the roof, '@3' door and shutters.
'<name> glow' is what shines (panes, lantern glass): the game puts it in the mesh that is always lit, so it has its real colour here."""
from kit import *
from buildings import poly, roof2, arch
from small_things import rod
from homes import slab, foot, gables, walls, roofx, chimney, thatch, beams
from plants import crown, trunk
import homes

AMBER, AMBERL, GREENL, IRON, MOSS = '#ffc24d', '#ffe6a0', '#8cf0b0', '#38323f', '#6b7544'
BARK = '#66525a'
G = []          # what glows in the model that is being made: (corners, colour)


def lite(M, P, col): G.append(([M.M @ Vector(p) for p in P], col))


class wall_at(homes.at_wall): pass


def round_win(M, r, frame='@4', n=8, cross=True, col=AMBER):
    """a round window: a thick ring, a pane set back that burns day and night"""
    O, I = [[(q * math.cos(TAU * (j + .5) / n), q * math.sin(TAU * (j + .5) / n) + r) for j in range(n)] for q in (r * 1.24, r * .92)]
    b = bmesh.new(); V = [[b.verts.new((x, y, z)) for x, z in P] for P, y in ((O, .05), (O, -.13), (I, -.13), (I, -.0))]
    for A, B in zip(V, V[1:]):
        for j in range(n): b.faces.new((A[j], A[(j + 1) % n], B[(j + 1) % n], B[j]))
    M._add(b, frame); poly(M, I, -.02, .05, '#33303c'); lite(M, [(x, -.045, z) for x, z in I], col)
    if cross: slab(M, -r * .9, r * .9, r - .045, r + .045, .1, frame); slab(M, -.045, .045, r * .08, r * 1.92, .1, frame)


def arch_win(M, w, h, frame='@4', lit=True, m=3, col=AMBERL, cross=True, deep=True):
    """a window with a round head"""
    I = arch(w, h, m); t = .12; O = [(-w / 2 - t, -t)] + [(x * (1 + 2 * t / w), z + (t if z > h * .6 else 0)) for x, z in I[1:-1]] + [(w / 2 + t, -t)]
    poly(M, O, -.1 if deep else -.06, .05, frame); P = [(x * .98, z + .02) for x, z in I]
    b = bmesh.new(); b.faces.new([b.verts.new((x, -.14 if deep else -.1, z)) for x, z in P[::-1]]); M._add(b, '#33404a', asis=True)
    if lit: lite(M, [(x * .94, -.165 if deep else -.125, z + .03) for x, z in P], col)
    if cross: slab(M, -.035, .035, 0, h * .96, .19, frame, back=0); slab(M, -w / 2, w / 2, h * .5, h * .5 + .07, .19, frame, back=0)


def arch_door(M, w=1., h=1.9, frame='@4', col='@3', step=None, m=3):
    I = arch(w, h, m); poly(M, [(x * 1.28, z * 1.07) for x, z in I], -.11, .05, frame); poly(M, I, -.15, 0, col)
    for x in (-.18, .18): slab(M, x * w - .02, x * w + .02, .05, h * .86, .165, col, .72, back=0)
    slab(M, w * .26, w * .26 + .1, h * .42, h * .42 + .1, .21, 'gold')
    if step:
        with M.at(.02, -.36, -.14, rz=.03): M.box(w + .5, .7, .3, step, plane=.06)


def lantern(M, x, y, z, s, col=AMBER, cage=IRON):
    """glass that shines, a cap and a foot, two thick ribs. s: how tall, about. Its middle at x, y, z"""
    with M.at(x, y, z):
        for z0, z1, r0, r1 in ((-.42, -.05, .2, .34), (-.05, .36, .34, .2)):
            for j in range(6):
                a, b = TAU * j / 6, TAU * (j + 1) / 6
                lite(M, [(r0 * s * math.cos(a), r0 * s * math.sin(a), z0 * s), (r0 * s * math.cos(b), r0 * s * math.sin(b), z0 * s), (r1 * s * math.cos(b), r1 * s * math.sin(b), z1 * s), (r1 * s * math.cos(a), r1 * s * math.sin(a), z1 * s)], AMBERL if (j % 3 == 1 and col == AMBER) else col)
        M.turned([(.34 * s, .32 * s), (.4 * s, .32 * s), (.62 * s, .06 * s)], 6, cage, caps=True); M.turned([(-.56 * s, .1 * s), (-.4 * s, .25 * s)], 6, cage)
        for j in (0, 3): a = TAU * j / 6; M.beam([(.22 * s * math.cos(a), .22 * s * math.sin(a), -.42 * s), (.37 * s * math.cos(a), .37 * s * math.sin(a), -.05 * s), (.24 * s * math.cos(a), .24 * s * math.sin(a), .36 * s)], .035 * s, cage, n=3)


def done(M, name='x', reach=1.0, shade=.55): return M.finish(name, shade=shade, reach=reach, rays=72, wet=None, rise=(.84, 1.1))


def glow(f):
    def g():
        G.clear(); f(); L = [([*q], c) for q, c in G]; fresh(); M = Model(1); M_ = {}
        for q, c in L: b = bmesh.new(); b.faces.new([b.verts.new(p) for p in q]); M._add(b, c)
        return M.finish('glow', shade=0, wet=None, rise=(1, 1), hide=False)
    return g


# ================================================================== the Witch Waters: houses on legs, under a hat
def hat(M, z, r, h, bend=1.6, a=.6, n=9, band='gold', dent=0):
    """a brim that has been out in the rain, a crown with a fold in it, and a point that went its own way"""
    S = [(-.02, .8, 0), (.0, 1.1, 0), (.045, 1.13, 0), (.13, .74, 0), (.4, .5, .05), (.6, .36, .16), (.78, .2, .42), (.92, .1, .8), (.97, .035, 1.12)]
    ca, sa = math.cos(a), math.sin(a); R = []
    for k, (u, w, b) in enumerate(S):
        R.append([(r * w * math.cos(TAU * j / n + k * .1) + ca * b * bend, r * w * math.sin(TAU * j / n + k * .1) + sa * b * bend, z + h * u + (.17 * r * math.sin(2 * TAU * j / n + 1) if k < 3 else 0) - (dent * h if k == 7 else 0)) for j in range(n)])
    M.loft(R, lambda i, j: '@2:%.2f' % ((.62, 1.12, .92, 1.0, 1.05, .9, 1.1, 1.12)[i]), plane=.09, crisp=.75)
    R2 = [[(r * w * math.cos(TAU * j / n + kk * .1) + ca * b * bend, r * w * math.sin(TAU * j / n + kk * .1) + sa * b * bend, z + h * u) for j in range(n)] for u, w, b, kk in ((.12, .79, 0, 3), (.215, .725, .01, 3.4))]
    M.loft(R2, '#d98a2e', caps=False)
    p = Vector((math.sin(-.25) * r * .78, -math.cos(-.25) * r * .78, z + h * .17))      # (its buckle, over the door)
    with M.at(*p, rz=-.25, rx=-.12): M.box(.62, .12, .56, 'gold', plane=.05); M.box(.32, .16, .28, '#6a3f1c', plane=0)


def legs(M, w, d, wood='#6a5144'):
    r = M.rnd
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        m = (sx * (w / 2 + r.uniform(.2, .55)), sy * (d / 2 + .35), -2.6); M.beam([(sx * w / 2 * .92, sy * d / 2 * .92, -.1), m, (sx * (w / 2 + .75), sy * (d / 2 + .6), -6.6)], .2, wood, .95, n=5, end=.25)
    for s in (-1, 1): rod(M, (-w / 2 - .25, s * (d / 2 + .25), -2.3), (w / 2 + .2, s * (d / 2 + .25), -1.15), .1, wood, .85, n=4)
    # a ladder down to the boat
    for x in (-.32, .32): rod(M, (w * .32 + x, -d / 2 - 1.62, .15), (w * .32 + x, -d / 2 - 1.95, -4.4), .065, wood, 1.15, n=4)
    for k in range(6): rod(M, (w * .32 - .36, -d / 2 - 1.68 - .06 * k, -.45 - .62 * k), (w * .32 + .36, -d / 2 - 1.68 - .06 * k, -.45 - .62 * k), .055, wood, 1.2, n=4)


def deck(M, w, d, wood='#8d6d56'):
    r = M.rnd; n = 7
    for k in range(n):
        x = (k - (n - 1) / 2) * (w + 1.5) / n
        with M.at(x, -.45 + r.uniform(-.14, .14), -.13, rz=r.uniform(-.015, .015)): M.box((w + 1.5) / n - .02, d + 2.1, .18, wood, .92 + .16 * (k % 2), plane=.04)
    for x in (-w / 2 - .55, -w * .12, w / 2 + .55): rod(M, (x, -d / 2 - 1.3, -.1), (x + .04, -d / 2 - 1.34, .95), .075, wood, .8, n=4)
    rod(M, (-w / 2 - .7, -d / 2 - 1.3, .84), (-w * .1, -d / 2 - 1.33, .92), .06, wood, 1.1, n=4)


def leaning(M, w, d, h, tilt, flare=.45):
    """the body: narrow at the foot, wide under the roof, and not upright"""
    R = []; c = .06
    for u in (0, .5, 1):
        a, b, o = w / 2 + flare * u * u * .6, d / 2 + flare * .7 * u * u * .6, tilt * u * h; R.append([(o - a + c, -b, h * u), (o + a - c, -b, h * u), (o + a, -b + c, h * u), (o + a, b - c, h * u), (o + a - c, b, h * u), (o - a + c, b, h * u), (o - a, b - c, h * u), (o - a, -b + c, h * u)])
    b = bmesh.new(); V = [[b.verts.new(p) for p in r] for r in R]
    for A, B in zip(V, V[1:]):
        for j in range(8): b.faces.new((A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]))
    M._add(b, lambda g, i: '@1:1.16' if i % 2 else '@1')
    for sx in (-1, 1):
        for sy in (-1, 1): M.beam([(sx * w / 2, sy * d / 2 * 1.02, 0), (sx * (w / 2 + flare * .15) + tilt * h * .5, sy * (d / 2 + .06) * 1.02, h / 2), (sx * (w / 2 + flare * .6) + tilt * h, sy * (d / 2 + flare * .42) * 1.02, h)], .13, '@4', n=4)


def pipe(M, x, y, z, kink=.5):
    M.beam([(x, y, z - .6), (x + .05, y, z + .7), (x + kink, y, z + 1.25), (x + kink, y, z + 2.2)], .16, IRON, n=6); 
    with M.at(x + kink, y, z + 2.2): M.turned([(.1, .27), (.16, .3), (.42, .04)], 6, IRON)


def witch_house(kind):
    def f():
        M = Model(1000 + kind); w, d, h = 3.8, 3.2, (3.1, 3.7, 2.7)[kind]; tilt = (.06, -.07, .03)[kind]
        legs(M, w, d); deck(M, w, d); leaning(M, w, d, h, tilt)
        o = lambda z: tilt * z
        with M.at(-.85 + o(.9), -d / 2 - .03, .03): arch_door(M, 1.0, 1.85)
        with M.at(.95 + o(1.6), -d / 2 - .08, 1.0, rx=.05): round_win(M, .5)
        if kind == 1:
            with M.at(-.7 + o(3), -d / 2 - .2, 2.62, rx=.06): round_win(M, .28, cross=False)
        for s in (1, 3):
            with M.at(rz=math.pi / 2 if s == 1 else -math.pi / 2), M.at((.2 if s == 1 else -.2), -w / 2 - .12 - (o(1.6) if s == 1 else -o(1.6)), 1.05, rx=.07): round_win(M, .42, cross=False)
        r = w / 2 + 1.35
        with M.at(o(h), 0, 0):
            hat(M, h - .05, r, (5.2, 4.6, 6.0)[kind], (1.9, 2.3, 1.3)[kind], (.7, 2.5, -.6)[kind], dent=(0, .06, 0)[kind])
        # a lantern on a crooked arm over the water
        x, y = -w / 2 - .25, -d / 2 - .3; M.beam([(x + .3, y + .4, h * .62), (x - .15, y - .3, h * .95), (x - .5, y - 1.0, h * .98), (x - .62, y - 1.35, h * .8)], .075, IRON, n=4)
        lantern(M, x - .62, y - 1.35, h * .8 - .66, .95, GREENL if kind == 1 else AMBER)
        pipe(M, w * .36 + o(h), .9, h + .9, .45 if kind != 2 else -.1)
        if kind == 0:      # herbs that hang to dry, and her broom
            for i, c in enumerate(('#7f8a4a', '#a06a7a', '#7f8a4a')): M.beam([(.1 + .42 * i, -d / 2 - .5, h * .93), (.12 + .42 * i, -d / 2 - .52, h * .93 - .55)], .05, c, n=5, end=.17)
            rod(M, (-w / 2 + .1, -d / 2 - .35, .1), (-w / 2 - .02, -d / 2 - .06, 2.0), .05, '#a07a4a', n=4); M.beam([(-w / 2 + .1, -d / 2 - .33, .62), (-w / 2 + .13, -d / 2 - .4, .0)], .1, '#c9a24e', n=6, end=.24)
        elif kind == 1:      # a cauldron that is cooling
            with M.at(1.5, -d / 2 - 1.0, .02): M.turned([(.05, .2), (.2, .42), (.5, .46), (.66, .36), (.72, .42), (.76, .42)], 8, IRON, 1.15); M.turned([(.7, .37), (.71, .2)], 8, '#7fc48a')
        else:      # pumpkins on the deck
            for x, s, c in ((1.55, .4, '#d9822e'), (1.0, .28, '#c86a26')): M.chunk(x, -d / 2 - .9 + s * .4, s * .72, s, s, s * .8, c, n=12, sq=1); rod(M, (x, -d / 2 - .9 + s * .4, s * 1.35), (x + .07, -d / 2 - .9 + s * .4, s * 1.35 + .16), .05, '#5a6a34', n=4)
        return done(M)
    return f


def gnarl(M, pts, n=6, col=BARK, k=1.0):
    """old wood: knots, and a foot that holds on. pts: (x, y, z, r)"""
    R = []
    for i, (x, y, z, r) in enumerate(pts):
        R.append([(x + r * (1 + .22 * ((j + i) % 2) - .08) * math.cos(.5 * i + TAU * j / n), y + r * (1 + .22 * ((j + i) % 2) - .08) * math.sin(.5 * i + TAU * j / n), z) for j in range(n)])
    M.loft(R, lambda i, j: MOSS if i < 2 and j == 2 else col, k)


def witch_tree(kind):
    def f():
        M = Model(1010 + kind)
        if kind == 0:
            gnarl(M, [(0, 0, -.5, .55), (0, 0, .3, .36), (.8, .1, 1.5, .27), (.3, .2, 2.7, .23), (1.3, .1, 4.1, .15)]); M.beam([(.55, .15, 2.2), (-.6, -.2, 2.8), (-1.3, -.35, 3.1)], .17, BARK, n=5, end=.09)
            crown(M, [(1.3, .1, 4.4, 1.9, .42), (.4, .9, 4.15, 1.2, .42), (2.3, -.6, 4.75, 1.05, .45), (-1.35, -.35, 3.3, 1.15, .42), (1.0, .2, 5.2, 1.0, .46)], 150, k=.1)
        elif kind == 1:
            gnarl(M, [(0, 0, -.5, .5), (-.1, 0, .4, .34), (-.9, 0, 1.6, .26), (-.5, .2, 3.0, .22), (.5, .1, 4.4, .17), (.4, 0, 5.2, .12)]); M.beam([(-.3, .15, 3.4), (-1.4, .5, 3.9)], .13, BARK, n=4, end=.08)
            crown(M, [(.4, 0, 5.4, 1.45, .45), (-1.5, .55, 4.15, 1.05, .45), (1.3, -.5, 4.75, 1.0, .42), (.1, .1, 6.25, .8, .5)], 130, k=.1)
        else:      # hollow, and somebody lives in it
            gnarl(M, [(0, 0, -.5, .85), (0, 0, .5, .62), (.1, 0, 1.7, .52), (.5, .1, 2.9, .36), (1.4, .1, 3.9, .2)]); M.beam([(.25, .1, 2.4), (-.8, .3, 3.3), (-1.5, .3, 3.6)], .24, BARK, n=5, end=.1)
            with M.at(.06, -.6, .55): round_win(M, .2, frame='#4a3a42', n=6, cross=False)
            crown(M, [(1.5, .1, 4.3, 1.75, .42), (-1.6, .3, 3.85, 1.3, .44), (.4, .8, 4.6, 1.2, .44), (.3, -.7, 4.2, 1.05, .42)], 140, k=.1)
        return done(M, reach=1.5)
    return f


def mangrove(kind):
    def f():
        M = Model(1020 + kind); n = 6; r = M.rnd
        for k in range(n):
            a = TAU * k / n + .3 * kind + r.uniform(-.15, .15); c, s = math.cos(a), math.sin(a); q = r.uniform(2.1, 3.0); M.beam([(.1 * c, .1 * s, 2.6), (q * .5 * c, q * .5 * s, 2.15), (q * .82 * c, q * .82 * s, .9), (q * c, q * s, -1.8)], .24, BARK, .92 + .1 * (k % 2), n=5, end=.12)
        gnarl(M, [(0, 0, 2.0, .4), (.3, .1, 3.2, .4), (-.1, 0, 4.4, .3)])
        L = [((2.0, .4), 5.4), ((-1.5, 1.4), 5.9), ((-.7, -1.9), 5.2)] if kind == 0 else [((1.6, 1.5), 5.7), ((-2.1, .3), 5.2), ((.9, -1.8), 6.0)]
        B = []
        for i, ((x, y), z) in enumerate(L):
            M.beam([(-.1, 0, 4.1), (x * .6, y * .6, z - .75), (x, y, z - .1)], .24, BARK, n=5, end=.12); B += [(x, y, z + .3, 1.5, .44), (x * .55 - y * .5, y * .55 + x * .5, z + .55, 1.0, .46)]
        crown(M, B, 170, k=.12)
        for i, ((x, y), z) in enumerate(L):
            q = 1.22; l = (1.5, 2.1, 1.1)[i]; rod(M, (x * q, y * q, z), (x * q, y * q, z - l + .4), .035, IRON, n=3); lantern(M, x * q, y * q, z - l, .85, GREENL if i == 2 else AMBER)
        return done(M, reach=1.4)
    return f


def toadstool(kind):
    """'@1' the cap"""
    def f():
        M = Model(1030 + kind); h, r, ln = ((2.8, 1.65, .1), (3.4, 1.35, -.16), (2.1, 1.75, .05))[kind]; n = 10; ST = '#e6dac2'
        tx = (.5, -.45, .3)[kind]; P = [(0, 0, -.5, .56), (0, 0, .3, .5), (tx * .35, 0, h * .5, .32), (tx, 0, h + .05, .27)]
        M.loft([[(x + q * math.cos(TAU * j / 8), y + q * math.sin(TAU * j / 8), z) for j in range(8)] for x, y, z, q in P], ST)
        with M.at(tx * .45, 0, h * .62): M.turned([(-.16, .66), (-.1, .7), (.1, .3)], 9, ST, .95, plane=.05)
        with M.at(tx, 0, h, ry=ln):
            S = [(.12, r * .25), (-.06, r * .88), (-.14, r * .98), (.0, r), (.3, r * .88), (.62, r * .6), (.84, r * .28), (.9, .06)] if kind != 1 else [(.12, r * .25), (-.1, r * .9), (-.18, r), (.0, r), (.55, r * .74), (1.15, r * .42), (1.6, r * .16), (1.68, .05)]
            M.loft([[(q * (1 + .05 * math.sin(j * 2.4)) * math.cos(TAU * j / n + .15 * i), q * (1 + .05 * math.sin(j * 2.4)) * math.sin(TAU * j / n + .15 * i), z) for j in range(n)] for i, (z, q) in enumerate(S)], lambda i, j: ('#b9a68c' if j % 2 else '#d3c3a6') if i == 0 else '@1:%.2f' % (.78 if i < 2 else 1 + .03 * i), plane=.05, crisp=.8)
            for a, u, q in ((-1.4, .74, .3), (-.5, .5, .2), (-2.3, .5, .22), (.6, .78, .26), (1.9, .62, .28), (2.9, .8, .22), (-1.7, .3, .16)):
                p = M.touch((u * r * math.cos(a), u * r * math.sin(a), 4), (0, 0, -1))
                
                if p:
                    p2 = M.touch((u * r * .8 * math.cos(a), u * r * .8 * math.sin(a), 4), (0, 0, -1)); sl = math.atan2(p2.z - p.z, u * r * .2) if p2 else 0
                    with M.at(p.x, p.y, p.z - .02, rz=a), M.at(ry=sl): M.turned([(-.05, q), (.05, q * .92), (.1, q * .5)], 7, '#f1e8d4')
        if kind == 0:      # a door in the stalk
            with M.at(.02, -.46, .02, rx=-.08): arch_door(M, .5, .95, frame='#8a6a4a', col='#a8432e')
            with M.at(.42, -.3, 1.25, rz=.8): round_win(M, .13, frame='#8a6a4a', n=6, cross=False)
        elif kind == 2: 
            for x, y, s in ((.95, -.4, .42), (-.8, -.5, .3)): M.turned([(-.3, .1), (.6 * s, .16 * s)], 6, ST) if 0 else rod(M, (x, y, -.3), (x, y, s * 1.3), .14 * s + .04, ST, n=5); M.hull([(x + q * s * math.cos(TAU * j / 7), y + q * s * math.sin(TAU * j / 7), z * s) for q, z in ((.85, 1.2), (.55, 1.65)) for j in range(7)] + [(x, y, 1.85 * s)], '@1')
        return done(M)
    return f


# ================================================================== the Drowned Spires: warm plaster, round heads, tiles with a dip in them
def tiles(M, w, d, h, rh, col='@2', over=.42):
    roofx(M, w, d, h, rh, col, over=over, t=.2, sag=.13, k=2)
    for i in range(5): x = (i - 2) * (w + over) / 5; rod(M, (x - .3, 0, h + rh + .16 - .1 * math.sin(math.pi * (i + .5) / 5)), (x + .3, 0, h + rh + .16 - .1 * math.sin(math.pi * (i + .5) / 5)), .13, col, 1.14, n=5)


def sunk_house(kind):
    """4.2 wide, 3.6 deep. low 3.5, tall 5.3"""
    def f():
        M = Model(1040 + kind); w, d = 4.2, 3.6; h = (3.5, 3.5, 5.3, 5.3)[kind]; rh = 1.75
        foot(M, w, d, .35, -1.5); walls(M, w, d, h, z0=.3, lean=.02); gables(M, w, d, h, rh)
        F = lambda u, z, side=0: wall_at(M, side, u, z, w, d)
        tiles(M, w, d, h, rh)
        slab_y = -d / 2
        if kind == 0:      # an outside stair to the upper door, washing on the rail
            with F(-1.15, .3): arch_door(M, .95, 1.75, step='@5')
            with F(.75, 1.05): arch_win(M, .75, 1.15)
            with F(-.95, 2.6): arch_win(M, .5, .7, cross=False)
            with M.at(1.35, -d / 2 - .5, .62): M.box(.7, .5, .5, '@5', plane=.05); 
            for x, c in ((1.2, '#c0392b'), (1.5, '#d58a6a')): M.chunk(x, -d / 2 - .5, 1.05, .22, .22, .24, c, n=9, sq=1)
        elif kind == 1:      # an arch you can put a boat under
            for x in (-1.5, 1.5):
                with M.at(x, -d / 2 - .85, .75): M.box(.5, .5, 2.9, '@5', plane=.05)
            M.hull([(x, y, z) for x in (-1.95, 1.95) for y, z in ((-d / 2 - 1.2, 2.2), (-d / 2 - 1.2, 2.45), (-d / 2 + .1, 2.2), (-d / 2 + .1, 2.45))], '@5', 1.1, plane=.05)
            for i in range(5): M.chunk(-1.6 + .8 * i, -d / 2 - 1.05, 2.5 + .12 * (i % 2), .42, .32, .34, '#6d8a4a' if i % 2 else '#7f9a55', n=9, sq=1)
            with F(0, .3): arch_door(M, 1.0, 1.7, step='@5')
            for u in (-1.3, 1.3):
                with F(u, 2.62): arch_win(M, .55, .75, cross=False)
        elif kind == 2:      # a balcony, and shutters
            with F(-1.05, .3): arch_door(M, .95, 1.8, step='@5')
            with F(.85, .95): arch_win(M, .7, 1.1)
            with F(.0, 3.05): arch_win(M, .95, 1.55)
            for s in (-1, 1):
                with F(s * .92, 3.05): slab(M, -.24, .24, -.05, 1.35, .09, '@3'); slab(M, -.19, .19, .75, .9, .12, '@3', .8)
            M.hull([(x, y, z) for x in (-1.25, 1.25) for y, z in ((-d / 2 - .85, 2.72), (-d / 2 - .85, 2.92), (-d / 2 + .1, 2.4), (-d / 2 + .1, 2.92))], '@5', 1.08, plane=.05)
            for i in range(6): x = -1.15 + .46 * i; rod(M, (x, -d / 2 - .78, 2.9), (x, -d / 2 - .78, 3.55), .045, IRON, n=4)
            rod(M, (-1.22, -d / 2 - .78, 3.58), (1.22, -d / 2 - .78, 3.58), .06, IRON, n=4)
            for x, c in ((-.8, '#c8553d'), (.55, '#6d8a4a'), (.95, '#d58a6a')): M.chunk(x, -d / 2 - .72, 3.05, .24, .2, .24, c, n=9, sq=1)
        else:      # three small ones in a row under the eaves, an awning over the door
            with F(.95, .3): arch_door(M, .95, 1.75, step='@5')
            with F(-.85, .95): arch_win(M, .85, 1.2)
            for u in (-1.2, 0, 1.2):
                with F(u, 3.45): arch_win(M, .58, .95, cross=False)
            slab(M, 0, 0, 0, 0, 0, '@5') if 0 else None
            M.hull([(x, y, z) for x in (.2, 1.75) for y, z in ((-d / 2, 2.75), (-d / 2, 2.88), (-d / 2 - 1.0, 2.25), (-d / 2 - 1.0, 2.36))], '@3', plane=.03)
            for i in range(3): M.hull([(x, y, z) for x in (.2 + .52 * i, .46 + .52 * i) for y, z in ((-d / 2 - .02, 2.9), (-d / 2 - 1.02, 2.38), (-d / 2 - 1.03, 2.12), (-d / 2 - .98, 2.12))], '#f0e6cf')
        with F(0, h - 1.9 if h > 4 else 1.0, 2): arch_win(M, .7, 1.05, cross=False, deep=False)
        for s in (1, 3):
            with F(.1, h - 1.75 if h > 4 else 1.15, s): arch_win(M, .65, 1.0, cross=False, deep=False)
        # a chimney with a little roof of its own
        x, y = 1.2, .55; z = h + rh * .45; M.hull([(x + sx * .28, y + sy * .28, zz) for sx in (-1, 1) for sy in (-1, 1) for zz in (z, z + 1.35)], '@1', .92, plane=.05)
        for s in (-1, 1): M.hull([(x + s * .42, y - .42, z + 1.5), (x + s * .42, y + .42, z + 1.5), (x + s * .4, y - .42, z + 1.6), (x + s * .4, y + .42, z + 1.6), (x, y - .42, z + 1.78), (x, y + .42, z + 1.78), (x, y - .42, z + 1.9), (x, y + .42, z + 1.9)], '@2')
        for s in (-1, 1): rod(M, (x + s * .2, y, z + 1.3), (x + s * .2, y, z + 1.6), .07, '@1', n=4)
        return done(M)
    return f


def cypress(kind):
    def f():
        M = Model(1050 + kind); rod(M, (0, 0, -.5), (.02, 0, 1.0), .2, '#6b4a34', n=5, end=.14)
        L = [(0, 0, 1.5, .78, 1.1), (.06, 0, 2.6, .92, 1.1), (.0, .03, 3.9, .76, 1.25), (.1, 0, 5.2, .5, 1.6), (.2, 0, 6.3, .24, 2.4)] if kind == 0 else [(0, 0, 1.3, .72, 1.0), (-.05, 0, 2.3, .95, 1.0), (.0, 0, 3.5, .8, 1.2), (-.12, 0, 4.6, .52, 1.4), (.3, .2, 4.3, .4, 1.6)]
        crown(M, L, 90, k=.18, top=1.2); return done(M, reach=1.4)
    return f


def fallen(kind):
    """what fell off the city: a cornerstone, a drum with a bite out of it, a head of a column"""
    def f():
        M = Model(1060 + kind)
        if kind == 0:
            with M.at(rx=.06, ry=-.08): M.box(1.6, 1.1, 1.3, '@1', plane=.09); M.box(1.72, 1.2, .24, '@1', 1.1, plane=.06) if 0 else None
            with M.at(0, 0, .72, rx=.06, ry=-.08): M.box(1.8, 1.26, .22, '@1', 1.12, plane=.06)
        elif kind == 1: M.turned([(-1.0, .62), (.55, .6), (.6, .56)], 10, '@1', plane=.08); M.turned([(.56, .7), (.78, .7)], 10, '@1', 1.12, plane=.08); M.turned([(.78, .52), (1.35, .5)], 10, '@1', .96, plane=.06)
        else:
            with M.at(0, 0, .1, rx=1.2, rz=-.9): M.turned([(-1.3, .5), (.8, .5)], 10, '@1', plane=.07); M.turned([(.8, .62), (1.0, .64), (1.05, .8)], 10, '@1', 1.08, plane=.06); 
            with M.at(0, 0, .1, rx=1.2, rz=-.9), M.at(0, 0, 1.15): M.box(1.7, 1.7, .24, '@1', 1.12, plane=.06)
        M.chunk(.4, -.3, -.15, .55, .5, .3, MOSS, n=9, sq=1); return done(M)
    return f


# ================================================================== the Murk: loose stone, thatch tied down with ropes, a lamp in every window
STONE = '#8d8b84'
def rounded(w, d, z, c):
    a, b = w / 2, d / 2; return [(-a + c, -b, z), (a - c, -b, z), (a - .3 * c, -b + .3 * c, z), (a, -b + c, z), (a, b - c, z), (a - .3 * c, b - .3 * c, z), (a - c, b, z), (-a + c, b, z), (-a + .3 * c, b - .3 * c, z), (-a, b - c, z), (-a, -b + c, z), (-a + .3 * c, -b + .3 * c, z)]


def murk_low(kind):
    """6.6 wide, 4.4 deep: a loaf of straw on a ring of stones"""
    def f():
        M = Model(1070 + kind); w, d, h = 6.6, 4.4, 2.25; r = M.rnd
        M.loft([rounded(w + .75, d + .75, -1.8, 1.0), rounded(w + .3, d + .3, h * .55, .95), rounded(w + .12, d + .12, h + .1, .9)], '@1', plane=0)
        for side, u, z in ((0, -2.6, .35), (0, -1.55, .3), (0, 2.65, .5), (0, 1.15, .28), (0, 2.2, .3), (0, -2.62, 1.2), (1, -1.35, .4), (1, 1.4, .9), (1, -1.3, 1.35), (3, 1.3, .4), (3, -1.35, .8), (3, .3, 1.4), (2, -1.7, .5), (2, 1.9, .9), (2, -2.3, 1.4)):      # stones that stand out of the wall: big ones, few
            with wall_at(M, side, u, z, w + .42 - z * .1, d + .42 - z * .1): q = r.uniform(.26, .42); M.hull([(sx * q, -.02 + sy * .1, sz * .2 * r.uniform(.85, 1.15)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)] + [(0, -.15, 0)], '@1', r.choice((.82, 1.16, 1.08)))
        S = [(1.13, 1.2, h - .42, 1.0), (1.16, 1.22, h - .02, 1.0), (1.04, 1.0, h + .85, .95), (.92, .66, h + 1.75, .7), (.78, .3, h + 2.35, .35), (.72, .1, h + 2.5, .1)]
        sag = lambda x: .16 * math.cos(math.pi * x / w)
        M.loft([[(x, y, z - (sag(x) if i > 2 else 0) + .07 * math.sin(x * 2.1 + i)) for x, y, z in rounded(w * a, d * b, z, c)] for i, (a, b, z, c) in enumerate(S)], lambda i, j: '#8f7444' if i == 0 else '@2:%.2f' % (.96 + .05 * i), plane=.12, crisp=.8)
        M.beam([(-w * .38, 0, h + 2.36), (0, 0, h + 2.24), (w * .38, 0, h + 2.36)], .2, '@2', .8, n=6)
        for k in range(4):      # the ropes, a stone on each end
            x = (-.36 + .24 * k) * w
            for s in (-1, 1):
                P = [(x, 0, h + 2.44 - sag(x))]
                for y in (.3, .62, .97, 1.17): p = M.touch((x, s * d / 2 * y, h + 6), (0, 0, -1)); P += [tuple(p + Vector((0, s * .03, .05)))] if p else []
                P.append((x, s * (d * .61 + .02), h - .5)); M.beam(P, .055, '#c2ad7c', n=4); M.chunk(x, s * (d * .61 + .03), h - .66, .2, .19, .25, STONE, 1.05, n=9) if 0 else M.chunk(x, s * (d * .61 + .03), h - .66, .2, .19, .25, STONE, n=9)
        F = lambda u, z, side=0: wall_at(M, side, u, z, w + .3, d + .3)
        with F(0, .05): arch_door(M, 1.05, 1.62, frame='#b7ad9a', step=STONE) if kind == 0 else (slab(M, -.72, .72, -.1, 1.72, .12, '#5a4b40'), slab(M, -.55, .55, 0, 1.6, .17, '@3'), slab(M, -.55, .55, .78, .86, .2, '#5a4b40', back=0), slab(M, .3, .4, .95, 1.05, .24, 'gold'))
        for u in (-1.6, 1.6):
            with F(u, .75): slab(M, -.52, .52, -.14, 1.0, .1, '#cfc6b2'); slab(M, -.38, .38, 0, .86, .12, '#33404a'); lite(M, [(x, -.14, z) for x, z in ((-.36, .02), (.36, .02), (.36, .84), (-.36, .84))], AMBER); slab(M, -.035, .035, 0, .86, .16, '#cfc6b2', back=0); slab(M, -.38, .38, .42, .48, .16, '#cfc6b2', back=0)
        for side, u in ((2, .3), (1, 0)):
            with F(u, .75, side): slab(M, -.48, .48, -.12, .94, .08, '#cfc6b2'); lite(M, [(x, -.1, z) for x, z in ((-.35, .02), (.35, .02), (.35, .8), (-.35, .8))], AMBER); slab(M, -.035, .035, 0, .82, .13, '#cfc6b2', back=0)
        x = w * .27; M.hull([(x + sx * .34 * q, sy * .34 * q, z) for sx in (-1, 1) for sy in (-1, 1) for z, q in ((h + 1.4, 1.1), (h + 3.05, .92))], '@1', .95, plane=.05)
        with M.at(x, 0, h + 3.12): M.box(.86, .86, .18, '@1', .8, plane=.05)
        if kind == 1:      # peat for the winter
            M.hull([(-w / 2 - .55 - a, y, z) for a, z in ((0, -.4), (1.45, -.4), (.2, 1.15), (1.1, 1.0)) for y in (-.9, .9)], '#5a4236', plane=.06)
            for i in range(6): M.chunk(-w / 2 - 1.95 + .02 * i, -.7 + .5 * (i % 3), .15 + .5 * (i // 3), .16, .22, .14, '#6e5344', n=8, sq=.6)
        elif kind == 2:      # a boat's lamp by the door, nets on the wall
            M.beam([(.95, -d / 2 - .1, 1.75), (1.0, -d / 2 - .75, 1.95), (1.0, -d / 2 - .8, 1.8)], .05, IRON, n=4); lantern(M, 1.0, -d / 2 - .8, 1.42, .55)
            M.beam([(-2.9, -d / 2 - .35, .9), (-3.1, -d / 2 + .5, .7)], .3, '#7f8a78', n=6); M.chunk(-3.2, -d / 2 - .1, .2, .5, .5, .3, '#6f7a6a', n=10, sq=.9)
        else:
            M.hull([(-1.7 + sx * .75, -d / 2 - .7 + sy * .2, z) for sx in (-1, 1) for sy in (-1, 1) for z in (.42, .54)], '#7d6a58', plane=.03)
            for q in (-2.25, -1.15): 
                with M.at(q, -d / 2 - .7, .14): M.box(.2, .34, .56, STONE, plane=0)
        return done(M, reach=1.1)
    return f


def murk_shed():
    """half a boat, keel up: her door is where the mast went through. The bow to +x"""
    M = Model(1080); q = lambda w, z, l: [(l, 0, z), (l * .62, -w * .8, z), (0, -w, z), (-l * .7, -w * .95, z), (-l, -w * .5, z), (-l, w * .5, z), (-l * .7, w * .95, z), (0, w, z), (l * .62, w * .8, z)]
    M.loft([q(1.5, -.4, 3.6), q(1.5, .55, 3.6)], '@3', caps=False); M.loft([q(1.56, .55, 3.68), q(1.56, .72, 3.68)], '#a88a5a', plane=.05)
    M.loft([q(1.46, .72, 3.5), q(1.12, 1.4, 3.05), q(.55, 1.95, 2.6), q(.12, 2.1, 2.45)], lambda i, j: '#34363b:1' if 0 else ('#3a3c42' if (i + j) % 7 else '#5a4b40'), plane=.05, crisp=.4)
    M.beam([(-2.7, 0, 2.12), (2.6, 0, 2.12), (3.55, 0, 1.2)], .12, '#776656', n=4)
    with M.at(-3.62, 0, -.1, rz=-math.pi / 2): slab(M, -.62, .62, 0, 1.55, .08, '#776656'); slab(M, -.45, .45, 0, 1.4, .12, '@3', .9); slab(M, .22, .3, .7, .8, .18, 'gold')
    M.beam([(.8, -.55, 1.7), (.8, -.6, 2.75)], .13, IRON, n=5)
    rod(M, (-1.6, -1.75, .2), (1.4, -1.8, .28), .06, '#a89a7a', n=4); rod(M, (-1.8, -1.72, .3), (1.7, -1.95, .0), .055, '#a89a7a', n=4)
    return done(M)


def murk_post(kind):
    """a lamp on a post in the sea, 1 metre of lamp height = 1 here: made for a lamp 6 m up; the arm to +x"""
    def f():
        M = Model(1090 + kind); W1, W2 = '#5c4d42', '#756353'; y = 6.0
        M.beam([(0, 0, -4), (.06, 0, .2), (0, .03, 3.2), (.05, 0, y + 1.5)], .3, W1, n=6, end=.18); M.turned([(y + 1.45, .24), (y + 1.62, .26), (y + 1.8, .06)], 6, W2) if 0 else None
        M.beam([(-.5, 0, y + .92), (.6, 0, y + 1.02), (1.72, 0, y + 1.12)], .13, W2, n=4); M.beam([(.02, 0, y - .05), (.55, 0, y + .5), (1.15, 0, y + 1.0)], .09, W2, .9, n=4)
        rod(M, (1.5, 0, y + 1.0), (1.5, 0, y + .75), .04, IRON, n=3); lantern(M, 1.5, 0, y + .08, 1.45)
        for z in (2.2, 2.38): M.ring(.25, z, .06, .1, 7, 'rope')
        M.turned([(.3, .3), (.5, .4), (1.2, .36), (1.4, .28)], 7, '#5f6b40', turn=.3)
        if kind: M.chunk(.05, -.02, y + 1.72, .2, .16, .16, '#d8d4c8', n=10, sq=1); M.chunk(-.12, 0, y + 1.9, .1, .09, .1, '#d8d4c8', n=8, sq=1); M.beam([(-.2, 0, y + 1.9), (-.34, 0, y + 1.86)], .03, '#d9a03a', n=3, end=.01)
        return done(M)
    return f


def thorn(kind):
    """a tree that has only ever known one wind: from -x"""
    def f():
        M = Model(1100 + kind); gnarl(M, [(0, 0, -.5, .42), (.05, 0, .4, .3), (.45, .1, 1.3, .24), (1.4, .1, 2.15, .18), (2.5, 0, 2.55, .1)] if kind == 0 else [(0, 0, -.5, .4), (0, 0, .3, .28), (.6, -.1, 1.0, .22), (1.1, 0, 1.9, .17), (2.3, .1, 2.2, .1)], 5, '#66564a')
        M.beam([(.7, .1, 1.5), (1.2, .7, 2.1), (1.9, .9, 2.35)], .12, '#66564a', n=4, end=.06)
        crown(M, [(1.4, .1, 2.75, 1.15, .46), (2.4, 0, 2.95, 1.05, .42), (3.4, .05, 3.0, .8, .4), (1.9, .85, 2.6, .85, .42), (4.2, .1, 2.95, .48, .42)] if kind == 0 else [(1.1, 0, 2.4, 1.1, .5), (2.2, -.2, 2.65, 1.0, .42), (3.1, .1, 2.6, .75, .4), (1.7, .7, 2.3, .8, .42)], 110, k=.1); return done(M, reach=1.3)
    return f


# the tall houses of Lantern Hold, in storeys: 4 wide, 4 deep; each storey 2.35. The game stacks them
TW = 4.0
def tall_floor(kind):
    def f():
        M = Model(1110 + kind); w = TW / 2; c = .05; b = bmesh.new(); P = ((-w + c, -w), (w - c, -w), (w, -w + c), (w, w - c), (w - c, w), (-w + c, w), (-w, w - c), (-w, -w + c)); z0, z1 = (-3, 2.35) if kind == 0 else (0, 2.35)
        A, B = [[b.verts.new((x, y, z)) for x, y in P] for z in (z0, z1)]
        for j in range(8): b.faces.new((A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]))
        M._add(b, lambda g, i: '@1:1.16' if i % 2 else '@1')
        def w_(u, side=0, ww=.85, hh=1.3, z=.55):
            with M.at(rz=side * math.pi / 2), M.at(u, -w, z): slab(M, -ww / 2 - .13, ww / 2 + .13, -.14, hh + .12, .08, '@4'); lite(M, [(x, -.1, zz) for x, zz in ((-ww / 2, 0), (ww / 2, 0), (ww / 2, hh), (-ww / 2, hh))], AMBER); slab(M, -.035, .035, 0, hh, .12, '@4', back=0); slab(M, -ww / 2, ww / 2, hh * .55, hh * .55 + .07, .12, '@4', back=0)
        if kind == 0:
            with M.at(-.85, -w, .1): slab(M, -.66, .66, -.1, 1.95, .1, '@4'); slab(M, -.5, .5, 0, 1.8, .15, '@3'); slab(M, .26, .36, .85, .95, .22, 'gold')
            w_(.95); w_(0, 1); w_(0, 3)
        else:
            slab(M, -w - .06, w + .06, -.1, .1, .1, '#66564a')
            if kind == 1: w_(-.95); w_(.95); w_(.1, 1); w_(-.1, 3); w_(0, 2)
            else:      # a bay that hangs out over the street
                M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y in ((1.15, -w + .05), (.8, -w - .6)) for z in (.2, 2.05)] , '@1', 1.02); M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y, z in ((1.25, -w + .05, 2.0), (.9, -w - .72, 2.0), (.7, -w + .02, 2.4))], '@2'); M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y, z in ((1.15, -w + .05, .22), (.8, -w - .6, .22), (.35, -w, -.35))], '#66564a')
                with M.at(0, -.6, 0): w_(0, 0, 1.0, 1.2)
                w_(0, 1); w_(0, 3); w_(0, 2)
        return done(M)
    return f


def tall_roof(kind):
    def f():
        M = Model(1115 + kind); w = TW / 2; h = 2.5 if kind == 0 else 3.3
        for y in (-w, w - .12): poly(M, [(-w, 0), (0, h - .1), (w, 0)], y, y + .12, '@1')
        with M.at(0, 0, 0): roof2(M, TW, TW, 0, h, '@2', .38, .24, .16, k=2)
        with M.at(0, -w, .55): slab(M, -.42, .42, -.12, 1.1, .08, '@4'); lite(M, [(x, -.1, z) for x, z in ((-.3, 0), (.3, 0), (.3, .98), (-.3, .98))], AMBER); slab(M, -.035, .035, 0, .98, .12, '@4', back=0)
        if kind == 0: M.hull([(1.05 + sx * .33, .9 + sy * .33, z) for sx in (-1, 1) for sy in (-1, 1) for z in (.8, 3.1)], STONE, plane=.05); M.hull([(1.05 + sx * .45, .9 + sy * .45, z) for sx in (-1, 1) for sy in (-1, 1) for z in (3.1, 3.28)], STONE, .8, plane=.05)
        else: M.beam([(0, -w - .3, h - .55), (0, -w - 1.25, h - .5)], .1, '#66564a', n=4); lantern(M, 0, -w - 1.1, h - 1.2, .85)
        return done(M)
    return f


def signs():
    """boards that all point somewhere else"""
    M = Model(1120); W1 = '#6b5a4c'; M.beam([(0, 0, -3), (.05, 0, 1.5), (-.06, 0, 5.8)], .2, W1, n=6, end=.14); M.turned([(5.55, .22), (5.7, .24), (5.95, .05)], 6, W1) if 0 else None
    for k, (c, l) in enumerate((('#ddd4c0', 1.9), ('#2f6470', 2.3), ('#c9b48a', 1.7), ('#b8402e', 2.1), ('#ddd4c0', 1.6))):
        with M.at(0, 0, 2.05 + k * .72, rz=-(k * 2.4 + .3), ry=(-.05, .04, -.02, .07, -.06)[k]): M.hull([(x, y, z) for x, z in ((-.55, .02), (-.5, .5), (l, .54), (l + .45, .27), (l, 0)) for y in (-.24, -.13)], c); slab(M, 0, 0, 0, 0, 0, c) if 0 else None; rod(M, (.35, -.255, .27), (l - .3, -.255, .29), .045, '#4a3f38', n=3)
    return done(M)


# ================================================================== the Ember Sea: white cubes with soft corners, on black stone
LIME = '@1'
def cubebox(M, cx, cy, w, d, z0, h, col=LIME, c=.42, lip=True):
    """a white box, its corners rounded by a hundred coats of lime, a low wall round the flat roof"""
    sh = lambda R: [(x + cx, y + cy, z) for x, y, z in R]
    M.loft([sh(rounded(w * 1.03, d * 1.03, z0, c)), sh(rounded(w, d, z0 + h, c))], col)
    if lip: M.loft([sh(rounded(w * 1.05, d * 1.05, z0 + h, c)), sh(rounded(w * 1.05, d * 1.05, z0 + h + .34, c)), sh(rounded(w * .94, d * .94, z0 + h + .34, c)), sh(rounded(w * .94, d * .94, z0 + h + .1, c))], col, 1.05, plane=.05, crisp=.8)


def cube(kind):
    """5.4 wide, 4.8 deep, 3.35 high"""
    def f():
        M = Model(1200 + kind); w, d, h = 5.4, 4.8, 3.35
        M.loft([rounded(w + .9, d + .9, -3, .5), rounded(w + .5, d + .5, .2, .45), rounded(w + .3, d + .3, .26, .45)], '@5', plane=.05, crisp=.7)
        cubebox(M, 0, 0, w, d, .2, h); t = h + .3
        F = lambda u, z, side=0: wall_at(M, side, u, z, w * 1.01, d * 1.01)
        with F(-1.1, .25): arch_door(M, 1.15, 2.05, frame='@4')
        with M.at(-1.1, -d / 2 - .55, .05): M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y, z in ((.95, -.5, .02), (.95, .5, .02), (.95, -.5, .16), (.95, .5, .16))], '@4', plane=.05)
        with M.at(-1.1, -d / 2 - 1.05, -.2): M.hull([(sx * 1.1, y, z) for sx in (-1, 1) for y in (-.4, .5) for z in (-.5, .15)], '@5', 1.2, plane=.05)
        with F(1.25, 1.25): arch_win(M, .75, 1.05, frame='@3')
        for side, u in ((1, .4), (3, -.3), (2, .6)):
            with F(u, 1.3, side): arch_win(M, .7, 1.0, frame='@3', cross=False, deep=False)
        if kind == 0:
            R = 2.05; M.turned([(t - .1, R * 1.04), (t + .5, R * 1.02)], 12, LIME, plane=.05)
            P = [(t + .5 + R * .92 * math.sin(a), R * math.cos(a)) for a in (0, .35, .7, 1.05, 1.36)]; M.turned(P, 12, '@2'); z = P[-1][0]; M.turned([(z - .05, .42), (z + .5, .36), (z + .55, .5), (z + .68, .48), (z + 1.0, .06)], 8, LIME); 
            for a in (0, math.pi / 2, math.pi, -math.pi / 2):
                with M.at(rz=a), M.at(0, -R * 1.02, t + .02): arch_win(M, .4, .5, frame='@3', cross=False, deep=False)
        elif kind == 1:      # one room more, and a stair up to it along the wall
            cubebox(M, -.75, .5, 3.1, 3.0, t - .15, 2.3, c=.36)
            with M.at(-.75, -1.02, t + .35): arch_win(M, .7, 1.0, frame='@3')
            for i in range(7): x = 2.75 + .02 * i; z = .35 + i * .5; M.hull([(x + a, 1.9 - i * .52 + b, c) for a in (-.1, .95) for b in (-.3, .3) for c in (-1.5 if i < 3 else z - 1.3, z)], LIME, .98, plane=.04)
            with M.at(1.75, -1.5, t + .1): M.turned([(0, .26), (.34, .4), (.62, .3), (.7, .36)], 8, '#b5673f', plane=.03); M.chunk(0, 0, .98, .48, .48, .42, '#6f8a4a', n=11, sq=1)
        elif kind == 2:      # a barrel vault
            n = 8; V = [(w * .47 * math.cos(math.pi * k / n), t - .2 + 1.55 * math.sin(math.pi * k / n)) for k in range(n + 1)]
            poly(M, V, -d * .475, d * .475, LIME, plane=.07)
            with M.at(0, -d * .475, t + .25): arch_win(M, .7, .8, frame='@3', cross=False)
            M.hull([(1.5 + sx * .3, 1.3 + sy * .3, z) for sx in (-1, 1) for sy in (-1, 1) for z in (t, t + 1.9)], LIME, plane=.06); M.hull([(1.5 + sx * .42, 1.3 + sy * .42, z) for sx in (-1, 1) for sy in (-1, 1) for z in (t + 1.9, t + 2.08)], '#b5673f', plane=.04)
        elif kind == 3:      # a vine on poles, a table in its shade
            for x in (-2.1, 2.1):
                for y in (-1.8, 1.8): rod(M, (x, y, t - .2), (x * .98, y, t + 2.05), .1, '#8a7258', n=5)
                rod(M, (x, -2.2, t + 2.05), (x, 2.2, t + 2.05), .09, '#8a7258', n=4)
            crown(M, [(-1.2, -.6, t + 2.3, 1.5, .34), (.7, .5, t + 2.35, 1.7, .32), (1.6, -1.0, t + 2.2, 1.0, .4), (-1.5, 1.2, t + 2.25, 1.0, .4)], 90, k=.12, col='#7f8f4a')
            for x, y in ((-.9, -1.7), (.9, -1.55), (1.9, -1.1)): M.hull([(x, y, t + 1.45)] + [(x + .17 * math.cos(q * 1.26), y + .17 * math.sin(q * 1.26), t + 2.0) for q in range(5)], '#6a3a66')
            M.hull([(sx * .75, .2 + sy * .5, z) for sx in (-1, 1) for sy in (-1, 1) for z in (t + .75, t + .87)], '#2f6f9a', plane=.03); rod(M, (0, .2, t), (0, .2, t + .8), .1, '#8a7258', n=5)
        else:      # a chimney like a beehive, bread cooling on the wall
            M.turned([(t - .1, .78), (t + .7, .74), (t + 1.3, .5), (t + 1.7, .34), (t + 1.95, .34), (t + 2.0, .44), (t + 2.18, .42)], 10, LIME, plane=.04) if 0 else None
            with M.at(1.4, 1.1, 0): M.turned([(t - .1, .8), (t + .7, .76), (t + 1.3, .52), (t + 1.75, .34), (t + 2.0, .34), (t + 2.05, .46), (t + 2.22, .44)], 10, LIME, plane=.04)
            for i, x in enumerate((-1.7, -.85, .1)): M.chunk(x, -d / 2 + .02, t + .5, .34, .2, .17, ('#c98a4a', '#b8743a', '#d69a58')[i], n=10, sq=1)
        for x, s, c in ((.1, .3, '#c0392b'), (2.15, .36, '#6f8a4a'), (2.45, .22, '#d0607a')):
            with M.at(x, -d / 2 - .5, .1): M.turned([(-.1, s * .6), (s * 1.3, s), (s * 1.45, s * 1.12), (s * 1.6, s * 1.05)], 7, '#b5673f'); M.chunk(0, 0, s * 2.3, s * 1.15, s * 1.15, s, c, n=9, sq=1)
        return done(M)
    return f


def bellwall():
    """a wall with three bells in it: 5.4 wide, 10 high"""
    M = Model(1210); w = 2.7; O = lambda x, z: [(x - .72, z), (x - .72, z + 1.35), (x - .4, z + 1.95), (x, z + 2.15), (x + .4, z + 1.95), (x + .72, z + 1.35), (x + .72, z)]
    M.box(5.9, 1.4, 1.4, '@5', plane=.07); 
    def slabw(P, y0=-.5, y1=.5): poly(M, P, y0, y1, LIME, plane=.07)
    slabw([(-w, -2), (-w, 4), (w, 4), (w, -2)])
    for x0, x1 in ((-w, -2.07), (-.63, .63), (2.07, w)): slabw([(x0, 4), (x0, 6.2), (x1, 6.2), (x1, 4)])
    slabw([(-w - .1, 6.1), (-w - .1, 6.6), (-1.55, 7.1), (1.55, 7.1), (w + .1, 6.6), (w + .1, 6.1)], -.58, .58)
    for x0, x1 in ((-1.4, -.72), (.72, 1.4)): slabw([(x0, 7.1), (x0, 9.3), (x1, 9.3), (x1, 7.1)])
    slabw([(-1.5, 9.2), (-1.5, 9.6), (0, 10.5), (1.5, 9.6), (1.5, 9.2)], -.58, .58)
    for x, z in ((-1.35, 6.0), (1.35, 6.0), (0, 9.1)):
        with M.at(x, 0, z): M.turned([(-1.32, .66), (-1.2, .68), (-.8, .42), (-.1, .24), (0, .06)], 8, '#c08a3a', plane=.03); rod(M, (0, 0, .1), (0, 0, -1.5), .06, '#33343a', n=4, end=.12)
    rod(M, (0, 0, 10.3), (0, 0, 11.7), .1, '@2', n=4); rod(M, (-.45, 0, 11.2), (.45, 0, 11.2), .09, '@2', n=4)
    with M.at(0, -.5, 0): arch_door(M, 1.2, 2.3, frame='@4')
    return done(M)


FIRE = ('#c8401c', '#ff7a2a', '#ffb347', '#fff0b0')
def flame_arch(M, w, h, y):
    for k, (a, b) in enumerate(((1, 1), (.82, .86), (.6, .66), (.34, .42))): lite(M, [(x * a, y - .05 * k, z * b) for x, z in arch(w, h, 5)], FIRE[k])


def oven():
    """a dome of brick with a mouth of fire, 4 in radius"""
    M = Model(1211); R = 4.0; M.turned([(-3, R * 1.12), (.35, R * 1.07), (.45, R * 1.03)], 12, '@5', plane=.08)
    P = [(.4 + R * .94 * math.sin(a), R * math.cos(a) * (1 + .03 * math.sin(2 * a))) for a in (0, .3, .62, .94, 1.24, 1.48)]; n = 12
    M.loft([[(q * math.cos(TAU * (j + .5 * (i % 2)) / n), q * math.sin(TAU * (j + .5 * (i % 2)) / n), z) for j in range(n)] for i, (z, q) in enumerate(P)], lambda i, j: '@1:%.2f' % (.9 + .05 * i + .08 * ((i * 5 + j * 3) % 4 == 0)))
    w, h = 3.2, 2.9; A, B = arch(w * 1.42, h * 1.2, 5), arch(w, h, 5); y0, y1 = -R * 1.2, -R * 1.0
    M.loft([[(a, y, b) for y, (a, b) in ((y0, p), (y1, p), (y1, q), (y0, q))] for p, q in zip(A, B)], '@4', plane=.09, crisp=.5)
    poly(M, B, y1 - .06, y1 + .3, '#3a1c14'); flame_arch(M, w * .98, h * .96, y1 - .1)
    with M.at(0, y0 - .25, .0): M.box(w * 1.6, 1.3, .9, '@5', 1.25, plane=.08)
    with M.at(-1.4, 1.5, 0): M.turned([(1.6, .85), (4.6, .62), (4.65, .82), (5.0, .8)], 8, '@1', .92, plane=.05)
    for i, x in enumerate((1.75, 2.35, 2.05)): rod(M, (x, y0 + .5, .35 + .45 * (i == 2)), (x + .1, y0 + 2.0, .35 + .45 * (i == 2)), .24, '#8a6a4a', n=6) if 0 else M.chunk(x + .6, y0 + .35, .35 + .5 * (i == 2), .34, .5, .26, '#8a6a4a', n=9, sq=.8)
    rod(M, (-2.7, y0 + .1, .2), (-3.0, -R * .78, 3.6), .07, '#b09468', n=4); M.hull([(-2.7 + x, y0 + .08 + y, z) for x in (-.34, .34) for y in (-.05, .05) for z in (.0, .75)], '#b09468')
    return done(M, reach=1.6)


def bowl():
    """a dish of fire, 1 in radius at the foot of its rim; its foot at z = 0"""
    M = Model(1212); M.turned([(-.12, .36), (0, .44), (.42, 1.0), (.95, 1.26), (1.12, 1.28), (1.12, 1.06), (.92, .98)], 10, '#a9793a', plane=.04, crisp=.7)
    for j in range(10):
        a, b = TAU * j / 10, TAU * (j + 1) / 10; q = 1.0 + .12 * (j % 2); lite(M, [(.98 * math.cos(a), .98 * math.sin(a), 1.0), (.98 * math.cos(b), .98 * math.sin(b), 1.0), (.1 * math.cos(b), .1 * math.sin(b), 1.0 + .75 * q)], FIRE[1 + j % 3])
    for s in (0, 2.09, 4.19): c, k = math.cos(s), math.sin(s); M.beam([(1.2 * c, 1.2 * k, .8), (1.5 * c, 1.5 * k, 1.0), (1.24 * c, 1.24 * k, 1.16)], .07, '#7a5a30', n=4)
    return done(M)


def column():
    """what a bowl stands on: 1 in radius, 4 high, worn"""
    M = Model(1213); M.turned([(-1.2, 1.1), (.3, 1.08), (.42, .95)], 9, '@5', plane=.07); M.turned([(.4, .8), (3.3, .62)], 9, '@5', 1.12, plane=.05); M.turned([(3.25, .8), (3.6, .84), (3.95, .5)], 9, '@5', 1.0, plane=.06); return done(M)


def fig(kind):
    def f():
        M = Model(1214 + kind)
        for k in range(3): a = .6 + kind + TAU * k / 3; c, s = math.cos(a), math.sin(a); M.beam([(.18 * c, .18 * s, -.5), (.3 * c, .3 * s, .5), (1.05 * c, 1.05 * s, 1.5)], .24, '#8a827c', .95 + .06 * k, n=5, end=.12)
        crown(M, [(0, 0, 2.1, 1.75, .48), (.9, .6, 2.4, 1.2, .52), (-1.1, .3, 2.0, 1.1, .5), (.2, -1.0, 2.0, 1.1, .5)] if kind == 0 else [(-.3, 0, 2.05, 1.6, .5), (.95, -.4, 2.0, 1.3, .5), (-.4, .9, 2.45, 1.05, .55), (-1.3, -.6, 1.85, .85, .5)], 130, k=.14)
        for x, y, z, d in ((-.5, -5, 1.8, (0, 1, 0)), (.5, -5, 1.9, (0, 1, 0)), (1.1, -5, 2.2, (0, 1, 0)), (5, .5, 2.2, (-1, 0, 0)), (-5, .1, 1.9, (1, 0, 0)), (.2, 5, 2.2, (0, -1, 0))):
            p = M.touch((x, y, z), d)
            if p: M.chunk(*p, .16, .16, .2, '#6a3a66', n=8, sq=1)
        return done(M, reach=1.4)
    return f


def heights():
    """a mast with a board for every year the mountain grew: 8 high"""
    M = Model(1216); M.beam([(0, 0, -3), (.1, 0, 3), (.2, 0, 8)], .17, '#ece6da', n=6, end=.11)
    for z in (.7, 2.3, 3.9, 5.5): M.beam([(.1 * z / 4, 0, z), (.1 * (z + .75) / 4, 0, z + .75)], .185, '#b8402e', n=6)
    for k, (l, c, a) in enumerate(((1.9, '#ece6da', .04), (1.7, '#d8c6a4', -.05), (2.0, '#d8c6a4', .03))):
        with M.at(.65, -.24, 7.0 - k * 1.1, ry=a): M.box(l, .14, .78, c, plane=.03); (rod(M, (-.7, -.1, -.22), (.7, -.1, .24), .055, '#b8402e', n=3) if k else [M.box(.16, .2, .42, '#33343a', plane=0) for _ in (0,)] and [rod(M, (x, -.1, -.2), (x, -.1, .2), .06, '#33343a', n=3) for x in (-.5, .45)])
    M.hull([(.18, y, z) for y in (-.03, .03) for z in (7.2, 7.95)] + [(1.6, y, 7.6) for y in (-.03, .03)], '#b8402e'); return done(M)


# ================================================================== the Frozen Reach: dark boards, a roof to the ground, snow like a pillow on it
def longhouse(kind):
    """5 wide, 8.2 long, 6 high; the door in the end wall, to -y"""
    def f():
        M = Model(1220 + kind); w, L, h, H = 2.5, 4.1, 1.35, 6.0; e = .62
        M.loft([[(sx * (w + q), sy * (L + q), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, q in ((-2.4, .45), (.22, .3), (.32, .16))], '@5', plane=.07, crisp=.6)
        for s in (-1, 1):
            poly(M, [(-w, .3), (-w, h), (0, H - .3), (w, h), (w, .3)], s * L - .08, s * L + .08, '@1')
            for i in range(5): x = -1.7 + .85 * i; zt = h + (H - .3 - h) * (1 - abs(x) / w); (rod(M, (x, s * (L + .09), .3 if abs(x) > 1 or s > 0 else 2.5), (x, s * (L + .09), zt - .15), .05, '@1', .72, n=3))
        for s in (-1, 1): M.hull([(s * w, y, z) for y in (-L, L) for z in (.3, h)] + [(s * (w - .15), y, z) for y in (-L, L) for z in (.3, h)], '@1', .95)
        P = lambda t, up, s: (s * (w + e) * (1 - t), h - .8 + (H - h + .8) * t - .4 * math.sin(math.pi * t) + up)
        Y = L + .55
        for s in (-1, 1):
            R = [[(P(t, u, s)[0], y, P(t, u, s)[1]) for t, u in ((0, -.02), (0, .2), (.5, .2), (1, .16), (1, 0), (.5, 0))] for y in (-Y, 0, Y)]; M.loft(R, '@2', plane=.05, crisp=.7)
            sl = (.1, .34, .16)[kind] if s > 0 else (.22, .1, .12)[kind]      # (the snow has slid down a bit, on one side more)
            S = []
            for y, q in ((-Y + .1, .8), (-Y + .55, 1.1), (-.6, 1.18), (1.0, 1.04), (Y - .55, 1.12), (Y - .1, .8)):
                g = sl + .05 * math.sin(y * 1.7 + s); S.append([(P(t, u * q, s)[0], y, P(t, u * q, s)[1]) for t, u in ((g, .16), (g + .02, .42), (g + .1, .66), (.62, .6), (1.0, .6), (1.0, .1))])
            M.loft(S, lambda i, j: '#c3d3e4' if j in (0,) else '#eef3f8' if j > 1 else '#dbe6f0', plane=.06, crisp=.6)
            for y in (-Y - .03, Y + .03): M.beam([(s * (w + e + .05), y, h - .95), (s * 1.2, y, 3.15), (-s * .72, y, H + 1.15)], .17, '@4' if 0 else '#6f5546', n=4, end=.13)
        for y in (-Y - .03, Y + .03):      # a beast's head on the crossed boards
            for s in (-1, 1): M.hull([(s * .62, y - .1, H + 1.0), (s * .62, y + .1, H + 1.0), (s * 1.05, y - .1, H + 1.32), (s * 1.05, y + .1, H + 1.32), (s * .7, y - .1, H + 1.5), (s * .7, y + .1, H + 1.5), (s * 1.3, y, H + 1.25)], '@3')
        with M.at(0, -L - .08, .3): arch_door(M, 1.25, 1.95, frame='@4')
        with M.at(0, -L - .7, .1): M.hull([(sx * .95, y, z) for sx in (-1, 1) for y in (-.45, .5) for z in (-.3, .2)], '#dfe8f0', plane=.08)
        with M.at(0, -L - .08, 3.05): round_win(M, .42, frame='@4', n=8)
        for x in (-1.5, 1.5):
            with M.at(x, -L - .08, .95): arch_win(M, .5, .75, frame='@4', cross=False, col=AMBER)
        with M.at(rz=math.pi), M.at(0, -L - .08, 2.7): round_win(M, .42, frame='@4', n=8, cross=False)
        x, y = w * .42, 1.6; M.hull([(x + sx * .42 * q, y + sy * .42 * q, z) for sx in (-1, 1) for sy in (-1, 1) for z, q in ((3.2, 1.1), (H + .75, .95))], '@5', 1.15, plane=.06); M.hull([(x + sx * .56 * q, y + sy * .56 * q, z) for sx in (-1, 1) for sy in (-1, 1) for z, q in ((H + .75, .95), (H + .95, 1), (H + 1.1, .7))], '#eef3f8', plane=.05)
        if kind == 0:      # wood for the winter, with a cap of snow
            for r in range(2):
                for k in range(3 - r): rod(M, (w + .75 + k * .5 + r * .25, -2.4, .25 + r * .44), (w + .75 + k * .5 + r * .25, .1, .25 + r * .44), .24, '#9a7458', .95 + .1 * (k % 2), n=6)
            M.hull([(w + q, y, z) for y in (-2.2, 0) for q, z in ((.7, .72), (1.7, .72), (.95, 1.05), (1.45, 1.05))], '#eef3f8', plane=.07)
        elif kind == 1:      # skis and a shield
            for x in (-2.15, -1.9): M.beam([(x, -L - .55, -.05), (x + .05, -L - .3, 1.6), (x + .06, -L - .5, 2.05)], .07, '#c8602e', n=4)
            with M.at(.0, -L - .2, 4.35, rx=math.pi / 2): M.turned([(-.06, .5), (.03, .5), (.12, .2)], 9, '@3', plane=.02)
        else:      # fish that hang to dry
            for x in (w + 1.0, w + 1.0): pass
            for y in (-2.6, .4): rod(M, (w + 1.3, y, -.1), (w + 1.3, y, 2.0), .09, '#7a5e4c', n=4)
            rod(M, (w + 1.3, -2.9, 1.9), (w + 1.3, .7, 1.95), .07, '#7a5e4c', n=4)
            for i in range(5): y = -2.3 + .6 * i; M.hull([(w + 1.3, y, 1.85), (w + 1.22, y - .16, 1.4), (w + 1.38, y - .16, 1.4), (w + 1.22, y + .16, 1.4), (w + 1.38, y + .16, 1.4), (w + 1.3, y, .95), (w + 1.3, y - .17, .75), (w + 1.3, y + .17, .75)], '#c9b48e' if i % 2 else '#b59a78')
        return done(M, reach=1.1)
    return f


ICE = ('#8fb8d2', '#a9cbdf', '#c4dcea')
def icepeak(kind):
    """steep, its top broken off. 3.4 at the foot, 8 high"""
    def f():
        M = Model(1230 + kind); r = M.rnd
        for x, y, q, h, ln, n in (((0, 0, 3.0, 8.0, .5, 6), (1.9, -1.0, 1.7, 4.4, .9, 5)), ((0, 0, 2.7, 8.0, -.4, 5), (-1.7, -1.2, 1.9, 5.4, -.8, 5), (1.5, .9, 1.5, 3.2, .8, 5)), ((-.3, 0, 3.1, 6.6, .9, 6), (1.2, .5, 2.2, 8.0, .7, 5)))[kind]:
            J = [r.uniform(.82, 1.14) for _ in range(n)]; T = r.uniform(0, 1)
            M.loft([[(x + ln * u * (h / 8) + q * k * J[j] * math.cos(T + TAU * j / n + .08 * i), y + q * k * J[j] * math.sin(T + TAU * j / n + .08 * i), z0 + (cut * q * k * J[j] * math.cos(T + TAU * j / n - .6))) for j in range(n)] for i, (u, k, z0, cut) in enumerate(((0, 1.12, -3, 0), (.1, 1.0, .08 * h, 0), (.55, .76, .5 * h, 0), (1, .5, .9 * h, .75)))], ICE[1], plane=.2, crisp=.35)
        return M.finish('peak', shade=.5, reach=1.6, rays=72, wet=None, rise=(.95, 1.05), grad=[(-3, '#5f9ac0', .8), (.5, '#7fb2d2', .65), (4, '#b9d8ea', .5), (8, '#f2f7fb', .75)])
    return f


def iceheap(kind):
    """plates that were pushed up on end, leaning towards +x"""
    def f():
        M = Model(1234 + kind)
        for y, l, wd, a, rz in (((-2.0, 4.6, 2.4, .7, .3), (.2, 5.8, 2.8, .95, -.15), (2.2, 4.2, 2.2, .55, .1)), ((-1.7, 5.4, 2.6, .9, -.25), (.7, 4.4, 3.0, .6, .2), (2.5, 3.4, 1.8, 1.05, .0)))[kind]:
            with M.at(2.0, y, -1.5, rz=rz), M.at(ry=a): M.hull([(x, sy * wd / 2 * k, z) for sy in (-1, 1) for x, k in ((0, 1), (-l, .82)) for z in (0, .75)], ICE[1], plane=.16)
        return M.finish('heap', shade=.5, reach=1.4, rays=72, wet=None, rise=(.95, 1.05), grad=[(-1.5, '#5f9ac0', .75), (.6, '#8fbcd6', .55), (3, '#e6f0f7', .7)])
    return f


def waypost(kind):
    """a mast, arms of driftwood, a cap of snow; the raven on top is the game's. 12 high"""
    def f():
        M = Model(1237 + kind); H = 12.0; M.beam([(0, 0, -4), (.1, 0, 3), (.0, .1, 8), (.2, 0, H)], .42, '#5f4e44', n=6, end=.22)
        for k, (z, l, c) in enumerate(((6.3, 3.4, '#8a7260'), (8.2, 2.9, '#b23c2b'), (10.1, 2.4, '#a08a72'))):
            a = 1.1 * kind + k * 2.2; C, S = math.cos(a), math.sin(a); M.beam([(-1.0 * C, -1.0 * S, z - .1), (l * .5 * C, l * .5 * S, z + .25), (l * C, l * S, z + .35)], .24, c, n=5, end=.17)
            for q in (.6, -.65): M.beam([(l * C, l * S, z + .35), ((l - .8) * C, (l - .8) * S, z + .35 + q)], .13, c, .85, n=4, end=.07)
            M.beam([(-.5 * C, -.5 * S, z + .22), (l * .8 * C, l * .8 * S, z + .58)], .16, '#eef3f8', n=4, end=.1)
            M.ring(.3, z + .05, .1, .34, 6, 'rope')
        M.turned([(H - .15, .5), (H + .2, .56), (H + .42, .3)], 7, '#eef3f8', plane=.04); M.chunk(.1, 0, .1, 1.1, 1.0, .5, '#8b95a0', n=10, sq=.8); M.chunk(-.7, -.5, .0, .6, .6, .4, '#79838f', n=9, sq=.8); return done(M)
    return f


def sock(kind):
    """hangs from z = 0, its toe to +x: '@1' the leg, '@2' the band, heel and toe"""
    def f():
        M = Model(1240 + kind); h = (1.7, 2.1)[kind]; E = lambda z, x0, x1, t: [(x0, -t, z), (x1, -t, z), (x1, t, z), (x0, t, z)]
        M.loft([E(0, -.3, .32, .11), E(-.4, -.31, .33, .13)], '@2', plane=.03)
        M.loft([E(-.4, -.28, .3, .12), E(-h * .5, -.27, .28, .14), E(-h * .74, -.25, .34, .16)], lambda i, j: '@1' if i == 0 or kind == 0 else '@1:1.12', plane=.03)
        M.hull([(x, y, z) for y in (-.16, .16) for x, z in ((-.25, -h * .74), (.34, -h * .74), (-.3, -h * .93), (.5, -h))], '@1'); M.hull([(x, y, z) for y in (-.14, .14) for x, z in ((.34, -h * .74), (.5, -h), (.82, -h * .84), (.86, -h * .97))], '@2')
        for s in (0,): M.hull([(s - .07, -.16, -.12), (s + .07, -.16, -.12), (s - .07, .16, -.12), (s + .07, .16, -.12), (s - .05, -.14, .16), (s + .05, .14, .16), (s - .05, .14, .16), (s + .05, -.14, .16)], '#b08a58')
        return done(M)
    return f


# ================================================================== the Sleeping Sea: round, thick, half asleep
def drowsy(kind):
    """a cottage under a night-cap: 2.7 round, walls 2.6"""
    def f():
        M = Model(1250 + kind); r, h = 2.7, 2.6; n = 12; a0 = math.pi / 12
        M.turned([(-2.2, r * 1.12), (.32, r * 1.08), (.45, r * 1.02)], n, '@5', turn=a0, plane=.08); M.turned([(.4, r * .97), (h * .5, r * 1.03), (h + .1, r * .98)], n, '@1', turn=a0)
        bx, by = ((1.5, .5), (-1.7, .1), (.9, -1.3))[kind]; S = [(h - .18, 1.16, 0), (h - .3, 1.32, 0), (h + .08, 1.35, 0), (h + .95, 1.15, .02), (h + 1.8, .86, .1), (h + 2.7, .52, .32), (h + 3.35, .27, .7), (h + 3.5, .15, 1.12), (h + 3.1, .1, 1.5)]
        M.loft([[(r * q * (1 + .03 * math.sin(3 * TAU * j / n + i)) * math.cos(a0 + TAU * j / n) + bx * b, r * q * (1 + .03 * math.sin(3 * TAU * j / n + i)) * math.sin(a0 + TAU * j / n) + by * b, z + (.09 * math.sin(2 * TAU * j / n) if i < 4 else 0)) for j in range(n)] for i, (z, q, b) in enumerate(S)], lambda i, j: '@2:%.2f' % ((.62, .85, .95, 1.0, 1.05, 1.08, 1.12, 1.12)[i]), plane=.08, crisp=.8)
        M.chunk(bx * 1.62, by * 1.62, h + 2.85, .4, .4, .4, '@3', n=12, sq=1)      # (its tassel)
        with M.at(0, -r * 1.0, .42): arch_door(M, 1.2, 1.85, frame='@4', step='@5', m=4)
        def eye(a, w=.95):
            with M.at(rz=a), M.at(0, -r * 1.0, 1.0):
                arch_win(M, w, 1.05, frame='@4', cross=False, col=AMBERL, m=4); I = arch(w * 1.06, 1.1, 4); L = [(x, z) for x, z in I if z > .5]; poly(M, [(-w * .53, .62), *L, (w * .53, .62), (w * .3, .54), (0, .5), (-w * .3, .54)], -.27, -.1, '@2', 1.08, plane=.02)      # (the lid)
                for x in (-.26, 0, .26): rod(M, (x, -.26, .55), (x * 1.35, -.36, .4), .028, '#4a4250', n=3)
        for a in (.86, -.86): eye(a)
        eye(math.pi - .3)
        if kind == 0: M.beam([(-1.35, 1.0, h + .9), (-1.45, 1.05, h + 3.0)], .42, '@5', n=7, end=.36); M.turned([(0, 0)] * 0 or [(h + 2.95, .01), (h + 2.96, .02)], 3, '@5') if 0 else None
        elif kind == 1:      # washing up a dream: a bed in the garden
            with M.at(3.7, -1.2, .1, rz=.5): M.box(1.3, 2.2, .3, '#a8845f', plane=.04); M.hull([(sx * q, y, z) for sx in (-1, 1) for q, y, z in ((.62, -1.05, .2), (.62, .55, .2), (.5, -1.0, .52), (.5, .5, .5))], '@3', plane=.05); M.chunk(0, .8, .42, .5, .28, .18, '#f6f0ea', n=11, sq=.7); M.box(1.4, .12, 1.0, '#a8845f', plane=.03) if 0 else M.hull([(sx * .68, y, z) for sx in (-1, 1) for y in (1.05, 1.17) for z in (-.2, .85)], '#a8845f', plane=.04)
        else:      # flowers that grew over the eaves
            crown(M, [(-2.6, -1.2, 1.0, .8, .9), (-2.9, -.4, 1.9, .7, .8), (-2.5, .5, 2.6, .7, .7)], 60, k=.12, col='#d79ab8')
        for s in (-1, 1): M.hull([(1.05 + s * .17 + x, -r * 1.2 + y, .32 + z) for x, y, z in ((-.12, -.3, 0), (.12, -.3, 0), (-.13, .28, 0), (.13, .28, 0), (-.1, -.28, .12), (.1, -.28, .12), (-.12, .1, .26), (.12, .1, .26))], '#b8402e')
        return done(M)
    return f


def bloom(kind):
    """a tree with cushions for a crown"""
    def f():
        M = Model(1260 + kind); W_ = '#7a6058'
        if kind == 0: trk = [(0, 0, -.6, .6), (.05, 0, .5, .42), (.6, .1, 2.8, .32), (1.4, .3, 5.0, .2)]; L = [(1.4, .35, 6.0, 2.5, .62), (-1.6, -.5, 5.1, 1.9, .62), (.2, -.4, 7.4, 1.6, .7), (.6, 2.0, 5.3, 1.5, .66)]; B = [((.45, .05, 2.2), (-.7, -.3, 3.6), (-1.5, -.5, 4.5))]
        elif kind == 1: trk = [(0, 0, -.6, .55), (0, 0, .5, .4), (-.4, 0, 2.6, .3), (-.2, 0, 4.6, .2)]; L = [(-.2, 0, 5.6, 2.2, .7), (1.7, .4, 4.6, 1.6, .64), (-1.7, .7, 4.7, 1.5, .64), (-.4, -.2, 7.2, 1.3, .74)]; B = [((-.35, 0, 2.4), (.8, .2, 3.4), (1.6, .4, 4.0))]
        else: trk = [(0, 0, -.6, .55), (0, 0, .5, .4), (.9, 0, 2.2, .3), (2.2, 0, 3.6, .2)]; L = [(2.4, 0, 4.5, 2.2, .58), (.6, .8, 4.1, 1.5, .6), (3.9, -.6, 3.9, 1.3, .6), (2.0, -.4, 5.7, 1.3, .66)]; B = []
        gnarl(M, trk, 6, W_); [M.beam(list(b), .24, W_, n=5, end=.12) for b in B]; crown(M, L, 150, k=.12, top=1.3); return done(M, reach=1.5)
    return f


def sleeper():
    """a round shape under a blanket, the head at +x. '@1' the blanket, '@2' the cap"""
    M = Model(1264); n = 9; S = [(-1.6, .12, .1), (-1.42, .36, .42), (-.6, .5, .5), (.1, .62, .6), (.55, .52, .54), (.72, .34, .4)]
    M.loft([[(x, b * math.cos(TAU * j / n), max(.0, .3 + a * math.sin(TAU * j / n))) for j in range(n)] for x, a, b in S], lambda i, j: '#f3ece4' if i == 4 else '@1:%.2f' % (1.1 if i == 3 else 1), plane=.03, crisp=.9)
    M.soft = 1; M.chunk(1.0, 0, .45, .38, .37, .38, '#e8b896', n=20, sq=1); M.soft = 0
    M.beam([(1.2, 0, .54), (1.48, .02, .56), (1.8, .2, .4), (2.05, .32, .2)], .4, '@2', n=8, end=.05); M.chunk(2.1, .34, .16, .13, .13, .13, '#f6f0ea', n=9, sq=1); M.chunk(1.05, 0, .12, .75, .65, .16, '#f6f0ea', n=12, sq=.7)
    return done(M)


def cushion(kind):
    """the stones of these waters: round, and one on top of the other. 1 in radius"""
    def f():
        M = Model(1265 + kind); L = [(0, 0, .1, 1.0, .72)] if kind == 0 else [(0, 0, .1, 1.0, .72), (-.3, .1, .85, .62, .74), (.75, -.75, 0, .5, .8)] if kind == 1 else [(0, 0, 0, 1.0, .5), (.5, .3, .1, .7, .55), (-.6, -.2, .05, .6, .55)]
        crown(M, L, (60, 90, 60)[kind], k=.05 if kind < 2 else .16, col='@1', top=1.18, low=.74); return done(M)
    return f


MODELS, NOGLOW = {}, ('fallen', 'cypress', 'shed', 'signs', 'thorn', 'witch tree1', 'witch tree2', 'toad2', 'toad3', 'bellwall', 'column', 'pole', 'fig', 'peak', 'heap', 'waypost', 'sock', 'bloom', 'cushion', 'sleeper')
def add(name, cls, f):
    MODELS[name] = (cls, f, 0)
    if not any(q in name for q in NOGLOW): MODELS[name + ' glow'] = ('crowd', glow(f), 0)
for k in range(3): add(f'witch house{k + 1}', 'prop', witch_house(k)); add(f'witch tree{k + 1}', 'house', witch_tree(k)); add(f'witch toad{k + 1}', 'house', toadstool(k)); add(f'murk low{k + 1}', 'prop', murk_low(k)); add(f'sunk fallen{k + 1}', 'house', fallen(k)); add(f'murk floor{k + 1}', 'house', tall_floor(k))
for k in range(2): add(f'witch mangrove{k + 1}', 'prop', mangrove(k)); add(f'sunk cypress{k + 1}', 'house', cypress(k)); add(f'murk post{k + 1}', 'house', murk_post(k)); add(f'murk thorn{k + 1}', 'house', thorn(k)); add(f'murk roof{k + 1}', 'house', tall_roof(k))
for k in range(4): add(f'sunk house{k + 1}', 'prop', sunk_house(k))
add('murk shed', 'house', murk_shed); add('murk signs', 'house', signs)
for k in range(5): add(f'ember cube{k + 1}', 'prop', cube(k))
add('ember bellwall', 'house', bellwall); add('ember oven', 'house', oven); add('ember bowl', 'crowd', bowl); add('ember column', 'crowd', column); add('ember pole', 'house', heights)
for k in range(3): add(f'frost house{k + 1}', 'prop', longhouse(k)); add(f'frost peak{k + 1}', 'house', icepeak(k)); add(f'sleep house{k + 1}', 'prop', drowsy(k)); add(f'sleep bloom{k + 1}', 'house', bloom(k)); add(f'sleep cushion{k + 1}', 'crowd', cushion(k))
for k in range(2): add(f'ember fig{k + 1}', 'house', fig(k)); add(f'frost heap{k + 1}', 'house', iceheap(k)); add(f'frost waypost{k + 1}', 'house', waypost(k)); add(f'frost sock{k + 1}', 'crowd', sock(k))
add('sleep sleeper', 'house', sleeper)
LEVELS = {k: () for k in MODELS}
