"""Stage 4, first half: loose rocks and what lives on them, floes, ice.
Rocks are made for s = 1 (the game makes them 2 to 6 times as big); what sits on them is made at its own size and put on `SIT` by the game.
Here: z up, things face -y; the game: y up, things face +z, so (x, y, z) here is (x, z, -y) there."""
from kit import *
from small_things import rod, coil, cord
from ships import gull, Hull, lantern

_Model = Model


def Model(seed):
    """rock and ice: thin, soft edges ("edge lines too thick", the player, 26 December)"""
    M = _Model(seed); M.edge, M.wear = .36, 1.2
    return M


# ------------------------------------------------------------------ stone
WETS, LOW, MID, TOP = '#47443f', '#7d766a', '#8f887b', '#b5ac99'
GUANO, WEED, LICH = '#d8d0bb', '#5d6b34', '#b98f45'


def rockc(shift=0.):
    def f(f, i):
        z, n = f.calc_center_median().z, f.normal.z
        if z < .05: return WETS
        return TOP if n > .55 else MID if n > .1 or z > .9 + shift else LOW
    return f


def block(M, x, y, z0, h, rx, ry, col, n=6, top=.7, lean=(0, 0), turn=0., plane=.05, slope=(0, 0), belly=1.0, at=.5, foot=1.12, jit=.12):
    """one cut piece of rock or ice: n sides, a sloping top; everything else is made of a few of these"""
    P = []
    for t, k in ((0, foot), (at, belly), (1, top)) if plane > .1 or not plane else ((0, foot), (at * .9, belly * 1.05), (.5 + at * .55, (belly + top) * .56), (1, top)):     # (rock is broken once more on its way up)
        for j in range(n):
            a = TAU * (j + (.5 * (round(t * 9) % 2) if plane and plane <= .1 else 0)) / n + turn; q = k * (1 + (M.rnd.uniform(-jit, jit) if t else 0))
            c, s = math.cos(a) * rx * q, math.sin(a) * ry * q
            P.append((x + c + lean[0] * t, y + s + lean[1] * t, z0 + h * t + ((c * slope[0] + s * slope[1]) if t == 1 else 0)))
    M.hull(P, col, plane=plane)


def weeds(M, L, r=.13):
    """fat cushions of weed at the tide line; no strings"""
    for x, y, q in L: M.chunk(x, y, .1, q, q * .8, r, WEED, n=9)


def rock_a():
    """two halves with a crack you could put your arm in"""
    M = Model(101); c = rockc()
    block(M, -.42, .05, -1.35, 2.95, .82, 1.0, c, 6, .62, (-.12, 0), .3, .06, (.28, .1))
    block(M, .62, -.05, -1.35, 2.25, .62, .86, c, 6, .66, (.16, -.05), .1, .06, (-.1, .2))
    block(M, .12, .0, -1.3, 2.3, .3, .5, '#35313a', 5, .7, plane=0)
    block(M, .15, -.95, -1.3, 1.72, .5, .42, c, 5, .6, (0, -.05), .5, .05, (.1, .2)); block(M, -.7, .95, -1.3, 1.6, .5, .4, c, 5, .6, turn=.2)
    M.chunk(-.5, .15, 1.52, .3, .34, .07, GUANO, n=9); weeds(M, [(-1.2, -.45, .24), (1.2, .1, .22)])
    return fin(M, 'rock_a')


def rock_b():
    """a stack with a shoulder: broad foot, narrow neck, a head too big for it"""
    M = Model(102); c = rockc(.4)
    block(M, 0, 0, -1.35, 1.95, 1.08, 1.0, c, 7, .74, turn=.2, plane=.06)
    block(M, -.06, .04, .4, 1.25, .6, .58, c, 6, .82, (-.08, .02), .5, .05, belly=.88)
    block(M, -.2, .06, 1.38, .72, .62, .6, c, 6, .8, (-.1, 0), .1, .06, (.18, .08), 1.12, .45, .78)
    block(M, .72, -.35, -1.3, 2.0, .46, .42, c, 5, .66, (.04, 0), .4, .05, (-.2, .1)); block(M, -.75, -.7, -1.3, 1.62, .44, .4, c, 5, .62, turn=.9)
    M.chunk(-.32, .05, 2.13, .3, .28, .06, GUANO, n=9); weeds(M, [(.35, -1.02, .22), (-1.05, .3, .24)])
    return fin(M, 'rock_b')


def rock_c():
    """a whale's back of stone, low and long"""
    M = Model(103); c = rockc()
    block(M, -.25, 0, -1.35, 2.25, 1.0, .82, c, 7, .6, (-.05, .05), .1, .07, (-.12, .08), 1.02, .55)
    block(M, .72, .08, -1.35, 1.75, .66, .68, c, 6, .62, (.05, 0), .4, .06, (-.18, 0)); block(M, .25, -.72, -1.3, 1.58, .6, .4, c, 5, .66, turn=.3, slope=(0, .3))
    block(M, -.95, .5, -1.3, 1.65, .42, .4, c, 5, .6, turn=.7)
    weeds(M, [(-1.15, -.3, .26), (1.22, .3, .2), (.1, .95, .24)])
    return fin(M, 'rock_c')


def rock_d():
    """slabs that lie on each other and all slope one way: a bed for a seal"""
    M = Model(104); c = rockc(-.3)
    with M.at(ry=.17):
        for i, (x, y, z, a, b, h) in enumerate(((0, 0, -1.4, 1.2, 1.0, 1.5), (.12, .05, .06, 1.1, .92, .36), (-.06, .02, .4, .98, .86, .36), (.18, -.04, .74, .8, .72, .34))):
            block(M, x, y, z, h, a, b, c, 6, .95, turn=.25 + .16 * i, plane=.05, belly=1.02, foot=.96, jit=.07)
    block(M, -.85, .55, -1.3, 2.5, .42, .5, c, 5, .55, (.05, 0), .2, .05, (.4, 0))
    weeds(M, [(.5, -1.0, .24), (-.95, -.5, .22)])
    return fin(M, 'rock_d')


def rock_e():
    """two horns, one broken off"""
    M = Model(105); c = rockc(.5)
    block(M, 0, 0, -1.35, 1.95, 1.1, .92, c, 7, .74, turn=.35, plane=.06)
    block(M, -.45, .05, .3, 1.75, .46, .5, c, 5, .3, (-.3, .08), .3, .06, (.5, 0), .86)
    block(M, .55, 0, .3, .85, .42, .46, c, 5, .8, (.14, 0), .7, .05, (-.5, .15), .95)
    block(M, .1, -.8, -1.3, 1.75, .5, .36, c, 5, .62, turn=.2, slope=(.1, .3)); block(M, .95, .55, -1.3, 1.6, .36, .36, c, 5, .6)
    weeds(M, [(-.75, -.75, .24), (1.05, -.3, .2)])
    return fin(M, 'rock_e')


def fin(M, name): return M.finish(name, shade=.62, reach=.8, rays=80, wet=(-.02, .17), rise=(.86, 1.12))


# what sits on them, at its own size. z = 0 is the stone
def nest():
    """a gull on far too many sticks"""
    M = _Model(111)
    for r, z, w, n in ((.62, .1, .17, 9), (.52, .3, .15, 8)):
        coil(M, r, z, w, '#8a6f4a' if z < .2 else '#a4885c', n=n, k=4)
    M.turned([(-.12, .6), (.2, .5)], 8, '#6e5738')
    for a, l in ((.4, .55), (2.6, .6), (4.4, .5)):
        c, s = math.cos(a), math.sin(a); rod(M, (.5 * c - .3 * s, .5 * s + .3 * c, .24), (.6 * c + l * s, .6 * s - l * c, .5), .05, '#6e5738', n=3)
    gull(M, 0, 0, .02, rz=2.6, s=1.5)
    return M.finish('nest', shade=.5, reach=.5, wet=None)


def mooring():
    """an iron ring as thick as an arm, and what is left of somebody's rope"""
    M = _Model(112)
    with M.at(0, 0, .1): M.turned([(-.2, .34), (.06, .32), (.16, .2)], 7, 'iron')
    with M.at(0, -.1, .1, rx=1.2, rz=.3):
        coil(M, .4, 0, .085, '#7a4a38', n=10, k=5)
    cord(M, [(.3, -.35, .1), (.46, -.62, .0), (.5, -.9, -.34), (.38, -1.02, -.8)], .085, 'rope', n=5)
    coil(M, .13, .1, .07, 'rope', y=-.36, n=7, k=4)
    return M.finish('mooring', shade=.5, reach=.5, wet=None)


def mark():
    """a pole with a basket on it: somebody ran aground here once, and was kind enough to say so"""
    M = _Model(113)
    for a in range(4): M.chunk(.42 * math.cos(1.57 * a + .4), .42 * math.sin(1.57 * a + .4), .12, .34, .3, .26, ('stone', 'stoneL')[a % 2], n=10, plane=.03)
    M.beam([(0, 0, -.3), (.06, 0, 1.6), (.26, .04, 3.3)], .13, 'woodM', n=6, end=.09)
    with M.at(.26, .04, 3.3, ry=.12):
        M.turned([(-.62, .3), (-.3, .46), (.0, .5)], 8, lambda i, j: 'redD' if i == 0 else 'red'); M.turned([(-.02, .53), (.09, .53), (.1, .4)], 8, 'cream')
    with M.at(.1, -.02, 1.75, ry=.1): M.box(.98, .09, .34, 'woodL', plane=.03)
    coil(M, .17, 1.36, .055, 'rope', n=7, k=4); coil(M, .165, 1.26, .055, 'rope', n=7, k=4)
    return M.finish('mark', shade=.5, reach=.6, wet=None)


def oar():
    """a mended oar and a red and cream board, wedged where the sea left them"""
    M = _Model(114)
    with M.at(0, 0, .05, ry=.95, rz=.4):
        M.beam([(0, 0, -.9), (0, 0, 1.8)], .085, 'woodL', n=6)
        M.hull([(-.05, -.09, 1.7), (.05, .09, 1.7), (.05, -.09, 1.7), (-.05, .09, 1.7), (-.035, -.24, 2.0), (.035, .24, 2.0), (-.035, .24, 2.0), (.035, -.24, 2.0), (-.03, -.22, 2.9), (.03, .22, 2.9), (-.03, .22, 2.9), (.03, -.22, 2.9)], 'red')
        for h in (.5, .62): M.turned([(h - .05, .12), (h + .05, .12)], 6, 'rope')
    with M.at(-.1, .3, .15, ry=-.75, rz=-.2):
        M.box(.1, .34, 1.7, 'cream', plane=.02)
        with M.at(-.02, .3, .1): M.box(.1, .26, 1.3, 'red', plane=.02)
    return M.finish('oar', shade=.5, reach=.6, wet=None)


def seal():
    """asleep, one flipper over the edge"""
    M = _Model(115); C1, C2 = '#6f6a68', '#a69c8d'
    R = []
    for x, z, w, h in ((-1.25, .12, .12, .07), (-.95, .2, .24, .17), (-.4, .34, .44, .33), (.2, .38, .5, .38), (.62, .4, .38, .33), (.92, .46, .3, .27), (1.2, .46, .26, .23), (1.42, .4, .15, .13)):
        R.append([(x, w * math.cos(TAU * (j + .5) / 8), z + h * math.sin(TAU * (j + .5) / 8)) for j in range(8)])
    M.loft(R, lambda i, j: C2 if 4 <= j <= 6 else C1)
    for s in (-1, 1):
        M.hull([(.42, s * .34, .3), (.62, s * .36, .26), (.3, s * .8, .03), (.62, s * .82, .02), (.5, s * .86, .07), (.5, s * .4, .16)], '#57524f')
        M.hull([(-1.1, s * .04, .16), (-1.2, s * .1, .08), (-1.62, s * .16, .06), (-1.56, s * .36, .05), (-1.3, s * .26, .12)], '#57524f')
        with M.at(1.22, s * .215, .52, rz=s * .3): M.box(.12, .03, .03, 'ink', plane=0)
    M.chunk(1.47, 0, .43, .06, .07, .05, 'ink', n=7)
    return M.finish('seal', shade=.5, reach=.5, wet=None)


# ------------------------------------------------------------------ ice
SNOW, PALE, ICE, BLUE, DEEP, HEART = '#edf1ea', '#c9e6ef', '#a6d6e6', '#74b8d2', '#4c97b8', '#2f86b0'


def icec(h=8., foot=.35):
    """snow on what lies flat, pale at the top of a wall, blue where the sea has been"""
    def f(f, i):
        z, n = f.calc_center_median().z, f.normal
        if n.z > .6 and z > foot: return SNOW
        return BLUE if n.z < -.1 else PALE
    return f


def floe(k):
    """a plate: a hand of snow on top, a clean blue break. Radius 1, as thick as a table is high"""
    def f():
        M = Model(120 + k); r = M.rnd; n = (6, 7, 5, 6, 7)[k]
        q = [r.uniform(.8, 1.06) for _ in range(n)]; a0 = r.uniform(0, 1); st = (1, .86, 1.12, .92, 1.05)[k]
        w = [r.uniform(-.16, .16) for _ in range(n)]
        R = [[(math.cos(a0 + TAU * (j + w[j]) / n) * q[j] * s * st, math.sin(a0 + TAU * (j + w[j]) / n) * q[j] * s / st, z + (r.uniform(-.02, .02) if z > 0 else 0)) for j in range(n)] for s, z in ((.7, -.62), (.98, -.1), (1.02, .3), (.97, .36), (.88, .47))]
        M.loft(R, lambda i, j: (DEEP, BLUE, PALE, SNOW)[i] if i < 4 else SNOW)
        if k in (1, 3): block(M, .2, .12, .3, .36, .34, .2, lambda f, i: SNOW if f.normal.z > .5 else ICE, 5, .4, (.08, 0), .4, 0)      # a ridge, pushed up
        return M.finish('floe', shade=.4, reach=.5, wet=None, rise=(.86, 1.06))
    return f


def snowman(M, x, y, z, rz=0):
    with M.at(x, y, z, rz=rz):
        M.chunk(0, 0, .5, .72, .68, .62, SNOW, n=22, sq=.95); M.chunk(0, 0, 1.42, .52, .5, .48, SNOW, n=20, sq=.95); M.chunk(.02, 0, 2.12, .38, .37, .36, SNOW, n=18, sq=.95)
        M.turned([(1.72, .4), (1.92, .4)], 9, 'red')
        with M.at(.26, -.4, 1.5, rx=.12): M.box(.22, .09, .62, 'red', plane=.02)
        M.beam([(0, -.34, 2.12), (.02, -.78, 2.06)], .07, 'ochre', n=5, end=.015)
        for s in (-1, 1):
            with M.at(s * .14, -.35, 2.26): M.box(.09, .06, .1, 'ink', plane=0)
        M.turned([(2.4, .5), (2.47, .5), (2.48, .3), (2.86, .27)], 8, 'navy')
        rod(M, (.4, 0, 1.5), (1.15, -.1, 1.95), .05, 'dark', n=4); rod(M, (-.4, 0, 1.5), (-1.1, -.15, 1.2), .05, 'dark', n=4)


def table():
    """a piece of the shelf: sheer walls, a flat top, and up there somebody has built a snowman and gone home"""
    M = Model(131); c = icec(7)
    M.hull([(-10.6, -4.5, -3), (-10.4, 4, -3), (-1.6, -8.6, -3), (-1.2, 8.4, -3), (-5.5, 8.2, -3), (-6, -8.2, -3), (-10, -4.2, 5.6), (-9.8, 3.8, 5.7), (-1.9, -8.2, 6.5), (-1.7, 8, 6.4), (-5.4, 7.8, 6), (-5.8, -7.8, 6)], c, plane=.35)
    M.hull([(10.6, -4, -3), (10.4, 4.5, -3), (-.5, -8.8, -3), (-.3, 8.4, -3), (5.5, 7.8, -3), (6, -8.2, -3), (10.2, -3.8, 6.9), (10, 4.2, 6.9), (-.9, -8.3, 6.6), (-1.0, 8, 6.5), (5.4, 7.5, 6.8), (5.8, -7.8, 6.8)], c, plane=.35)
    M.hull([(x, y, z) for x in (-2.2, -.2) for y in (-7.4, 7) for z in (-3, 6.1)], HEART)
    block(M, 8.2, 2.2, -3, 6.6, 4.6, 5.0, c, 6, .9, turn=.3, plane=.3, slope=(-.05, .06)); block(M, -7.6, -3.4, -3, 7.4, 4.4, 4.2, c, 6, .92, (0, -.3), .2, .3, (.04, .05))
    block(M, 0, -10.2, -2, 3.0, 2.2, 1.6, c, 5, .6, turn=.5, plane=.2)
    block(M, 4.3, 0, 6.4, .75, 4.9, 6.6, SNOW, 8, .9, turn=.1, plane=.2, jit=.05); block(M, -5.4, 0, 5.4, .75, 3.7, 6.2, SNOW, 7, .9, turn=.1, plane=.2, jit=.05)
    with thing(M): snowman(M, 3.6, -3.2, 7.0, .5)
    for k in range(3): block(M, 4.6 + 1.1 * k, -1.8 + 1.2 * k, 7.05, .12, .3, .2, ICE, 5, .8, plane=0)       # his maker's steps
    return ice(M, 'table', 7)


def tooth():
    """a tooth, bent, with a smaller one behind it"""
    M = Model(132); c = icec(15)
    block(M, .9, 0, -3, 12, 5.0, 5.2, c, 7, .68, (.3, .2), .2, .4, (.12, .0), .94)
    M.hull([(-3.4, -2.6, 7.4), (-3.6, 2.4, 7.6), (1.4, -3.6, 7.6), (1.6, 3.6, 7.8), (4.4, -1.6, 7.8), (4.6, 2.0, 7.8), (-1.6, -2.2, 12.6), (-1.7, 2.4, 13), (3.8, -1.5, 12.2), (4.0, 1.9, 12.2), (.9, -1.5, 16.4), (1.0, 1.9, 16.8), (3.2, -.6, 15.2), (3.3, 1.2, 15.4)], c, plane=.35)
    M.hull([(x, y, z) for x in (-2.7, -1.9) for y in (-5.0, -1) for z in (-2, 7.4)], HEART)
    block(M, -5.3, .4, -3, 10.6, 3.2, 4.2, c, 6, .4, (-.5, .3), .5, .3, (.7, 0), .84)
    block(M, 4.6, -3.0, -3, 5.6, 2.8, 2.5, c, 5, .6, (.2, -.2), .2, .25, (-.3, .2))
    block(M, -2.4, -4.2, -3, 4.6, 2.4, 2.0, c, 5, .6, turn=.6, plane=.25)
    return ice(M, 'tooth', 15)


def arch():
    """the sea has eaten a way through: two feet at x = -9.5 and 9.5, and you sail under"""
    M = Model(133); c = icec()
    block(M, -10.0, 0, -3, 13.2, 4.6, 4.5, c, 7, .78, (1.6, .2), .1, .35, (.2, 0), .9); block(M, 10.2, 0, -3, 10.4, 4.0, 4.2, c, 7, .82, (-1.4, 0), .4, .35, (-.3, 0), .92)
    # the span: three wedges leaning on each other
    M.hull([(x, y, z) for y in (-2.9, 2.7) for x, z in ((-9.8, 14.6), (-11.6, 10), (-5.2, 8.2), (-2.6, 10.6), (-3.2, 15.4))], c, plane=.3)
    M.hull([(x, y, z) for y in (-2.5, 2.5) for x, z in ((-3.4, 15.0), (-3.0, 10.7), (3.0, 10.6), (3.4, 14.2), (.2, 15.2))], c, plane=.3)
    M.hull([(x, y, z) for y in (-2.7, 2.8) for x, z in ((3.2, 14.0), (2.8, 10.4), (6.4, 6.6), (12.0, 7.2), (9.6, 12.2))], c, plane=.3)
    for x, y, z, l in ((-4.1, -1.7, 9.7, 3.0), (-1.5, -1.9, 10.8, 2.0), (1.2, -1.8, 10.8, 3.4), (3.6, -1.9, 9.8, 1.8)):
        M.beam([(x, y, z + .3), (x + .05, y, z - l)], .48, ICE, n=5, end=.06)
    block(M, -13.6, -2.4, -3, 5.2, 2.3, 2.1, c, 5, .6, turn=.4, plane=.25); block(M, 12.8, 2.6, -3, 4.8, 2.2, 2.2, c, 5, .6, plane=.25)
    with thing(M): gull(M, -6.4, -1.4, 15.15, rz=2.8, s=2.2)
    return ice(M, 'arch', 14)


def ruin():
    """a castle the wind made: a wall with two holes in it, a tower that is still up"""
    M = Model(134); c = icec(12)
    block(M, 0, 0, -3, 5.4, 9.4, 5.6, c, 8, .9, turn=.2, plane=.35, jit=.08)
    block(M, -5.0, .2, 2.0, 11.6, 3.0, 3.0, c, 6, .84, (-.5, 0), .1, .3, (.35, .1), .86)
    for x, w, h in ((3.0, 1.25, 6.2), (6.8, 1.3, 3.2)): block(M, x, .3, 2.0, h, w, 1.9, c, 5, .86, (.1, 0), .3, .2, (.2, 0), .8)
    M.hull([(x, y, z) for y in (-1.2, 1.8) for x, z in ((-3.6, 7.2), (-3.6, 9.8), (-.4, 8.9), (3.6, 8.2), (3.2, 6.6), (-1.0, 7.0))], c, plane=.22)
    block(M, 3.4, -4.2, -3, 5.0, 2.8, 2.2, c, 5, .62, turn=.2, plane=.25, slope=(.1, .3)); block(M, -8.4, -2.0, -3, 5.6, 2.3, 2.3, c, 5, .6, turn=.7, plane=.25)
    return ice(M, 'ruin', 12)


def saddle():
    """one that has rolled over: smooth, blue as a bottle, and just the shape to sit in"""
    M = Model(135); n = 11; R = []
    for x, w, h, z in ((-7.8, 1.2, 1.0, 1.2), (-7.0, 3.0, 3.6, 1.3), (-5.0, 4.5, 6.0, .6), (-2.2, 4.9, 4.7, 0), (.6, 4.9, 3.7, 0), (3.4, 4.6, 4.3, 0), (5.6, 3.7, 5.4, .1), (7.2, 2.4, 4.2, .4), (8.0, 1.0, 1.6, .9)):
        R.append([(x + .1 * z, w * math.cos(TAU * (j + .5) / n), max(-3, z + h * math.sin(TAU * (j + .5) / n) * (1 if math.sin(TAU * (j + .5) / n) > 0 else .8))) for j in range(n)])
    M.loft(R, lambda f, i: DEEP if f.calc_center_median().z < .3 else '#8fc6d8' if f.normal.z > .55 else BLUE if f.normal.z > .05 else '#5fa3bf', facet=True)
    block(M, 6.8, -3.6, -3, 4.2, 1.9, 1.7, icec(4), 5, .6, turn=.3, plane=.2)
    with M.at(.6, -1.0, 3.35, rz=.5, s=1.5):      # and somebody does
        with thing(M): sealon(M)
    return M.finish('saddle', shade=.4, reach=2.5, wet=None, rise=(.9, 1.08), grad=[(-3, '#2f7aa2', .9), (.4, '#4c9cbd', .6), (6, '#8fc6d8', .1), (8, '#b4e0e8', 0)])


def sealon(M):
    C1, C2 = '#5f6a74', '#b3b4ac'; R = []
    for x, z, w, h in ((-1.3, .12, .12, .07), (-.9, .22, .26, .19), (-.3, .38, .46, .36), (.3, .52, .48, .42), (.66, .86, .34, .32), (.84, 1.16, .27, .25), (1.1, 1.24, .2, .18), (1.24, 1.22, .1, .1)):
        R.append([(x, w * math.cos(TAU * (j + .5) / 8), z + h * math.sin(TAU * (j + .5) / 8)) for j in range(8)])
    M.loft(R, lambda i, j: C2 if 4 <= j <= 6 else C1)
    for s in (-1, 1):
        M.hull([(.4, s * .36, .4), (.6, s * .34, .34), (.44, s * .78, .03), (.76, s * .74, .02), (.6, s * .8, .08)], C1)
        M.hull([(-1.1, s * .04, .16), (-1.2, s * .1, .08), (-1.62, s * .16, .06), (-1.56, s * .36, .05), (-1.3, s * .26, .12)], C1)


def half(k):
    """the berg that is going to calve, in two halves: between them it is blue to the bottom"""
    def f():
        M = Model(136 + k); c = icec(15)
        if k == 0:
            M.hull([(-11.6, -5.5, -3), (-11.6, 6, -3), (-.6, -8.4, -3), (-.6, 8.4, -3), (-10.4, -4.4, 5), (-10.2, 5, 6), (-.9, -7.6, 6.4), (-.9, 7.4, 7), (-7.0, -2.0, 14.6), (-6.4, 3, 15.4), (-1.6, -2.8, 16.6), (-1.5, 3.4, 16.0), (-4.2, .4, 17.2)], c, plane=.45)
            M.hull([(x, y * .86, z * .93) for x, y, z in ((-.7, -8.0, -3), (-.7, 8.0, -3), (-1.0, -7.2, 6.4), (-1.0, 7, 7), (-1.7, -2.6, 16.6), (-1.6, 3.2, 16.2), (.05, -8, -3), (.05, 8, -3), (-.45, -7, 6), (-.45, 7, 6.6), (-1.1, -2, 16), (-1.1, 2.6, 16))], HEART)
            block(M, -9.2, -5.6, -3, 7.0, 3.4, 3.0, c, 5, .6, (-.2, 0), .3, .3, (.2, .3)); block(M, -4.4, -8.4, -3, 5.0, 2.9, 2.4, c, 5, .62, turn=.1, plane=.25)
        else:
            M.hull([(11.4, -5, -3), (11, 5.4, -3), (1.0, -8.2, -3), (1.0, 8, -3), (10.2, -4, 4.4), (9.8, 4.6, 4.2), (1.7, -7.2, 5.6), (1.7, 6.8, 6), (6.8, -2, 9.6), (6.2, 2.6, 10), (2.8, -2.4, 12.8), (2.7, 2.8, 12.2)], c, plane=.45)
            M.hull([(1.2, -7.6, -3), (1.2, 7.4, -3), (1.9, -6.6, 5.4), (1.9, 6.2, 5.6), (2.9, -2.0, 12), (2.9, 2.2, 11.6), (.5, -7.6, -3), (.5, 7.4, -3), (1.2, -6.6, 5), (1.2, 6.2, 5.2), (2.3, -1.8, 11.6), (2.3, 2, 11.2)], HEART)
            block(M, 8.6, -5.4, -3, 5.8, 3.0, 2.6, c, 5, .6, (.2, 0), .4, .28, (-.2, .3))
        return ice(M, 'half', 15)
    return f


def ghost():
    """a boat of an old loop, taken by the ice; she still carries her lamp"""
    M = Model(138); c = icec(12)
    block(M, -1.0, 2.6, -3, 14, 6.6, 5.6, c, 7, .42, (-.6, .6), .3, .4, (.2, 0), .86); block(M, -6.0, 1.0, -3, 9.6, 3.6, 3.8, c, 6, .5, (-.3, 0), .1, .3, (.4, 0), .88); block(M, 5.4, 2.8, -3, 7.4, 3.4, 3.4, c, 6, .6, (.3, 0), .5, .3, (-.3, 0))
    block(M, 3.4, -3.6, -3, 4.4, 2.4, 2.0, c, 5, .6, turn=.2, plane=.22)
    with M.at(-.9, -2.3, 1.3, rx=-.2, ry=.2, rz=2.2, s=1.5), thing(M):
        H = Hull(6.8, 1.15, .85, .5, bow=.7, stern=.2); H.build(M, top='#a65443', mid='#8d4739', low='#5a3a34', stripe='#d8cdb4', ribs=False, u1=.8)
        M.beam([(0, .4, .3), (.1, .3, 3.4), (.35, .2, 6.2)], .16, 'woodM', n=6, end=.1); M.beam([(-1.5, .25, 4.7), (1.7, .3, 5.2)], .1, 'woodM', n=5)
        for x, l in ((-1.1, .9), (-.4, .6), (.5, 1.1), (1.2, .7)): M.beam([(x, .27, 4.95 + .12 * x), (x, .27, 4.9 - l)], .14, ICE, n=4, end=.03)
        lantern(M, 0, 3.0, 2.0, 1.5); M.beam([(0, 3.1, 1.5), (0, 3.0, 2.5)], .07, 'iron', n=4)
    return ice(M, 'ghost', 11)


def ice(M, name, h=9., **o):
    return M.finish(name, shade=.42, reach=3.2, rays=72, wet=None, rise=(.92, 1.06), grad=[(-3, '#3d87ab', .95), (.4, '#5aa8c6', .8), (h * .55, '#9fdbee', .55), (h, '#c4eaf4', .3), (h * 1.35, SNOW, 0)])


@contextlib.contextmanager
def thing(M):
    """what lies on the ice keeps its own colours"""
    M.dye = 7
    yield
    M.dye = 0


# where something can sit, on a rock of s = 1: x, y (here), z
SIT = {'rock a': (-.62, .1, 1.5), 'rock b': (-.34, .06, 2.05), 'rock c': (-.3, .05, .86), 'rock d': (.15, -.05, .98), 'rock e': (.12, 0, .62)}
MODELS = {
    **{'rock ' + k: ('prop', f, 0) for k, f in zip('abcde', (rock_a, rock_b, rock_c, rock_d, rock_e))},
    'on nest': ('prop', nest, 0), 'on ring': ('prop', mooring, 0), 'on mark': ('prop', mark, 0), 'on oar': ('prop', oar, 0), 'on seal': ('prop', seal, 0),
    **{'floe ' + 'abcde'[k]: ('crowd', floe(k), 0) for k in range(5)},
    'berg table': ('prop', table, 260), 'berg tooth': ('prop', tooth, 180), 'berg arch': ('prop', arch, 260), 'berg ruin': ('prop', ruin, 240), 'berg saddle': ('prop', saddle, 160),
    'berg half a': ('prop', half(0), 120), 'berg half b': ('prop', half(1), 100), 'berg ghost': ('prop', ghost, 320),
}
WATER = {k for k in MODELS if k[:3] in ('ber', 'roc')}
LEVELS = {**{k: (-.25, 0, .25) for k in MODELS if k.startswith('rock')}, **{k: None for k in MODELS if k.startswith('on ')}, **{k: (-.3, 0, .2) for k in MODELS if k.startswith('floe')}, **{k: (-1, 0, 1) for k in MODELS if k.startswith('berg')}}
