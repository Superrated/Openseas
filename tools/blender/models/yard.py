"""Stage 7, the small things of a street, a yard and a quay: thick, mended, no two in line.
'@1' the wood of the island (or its stone), '@2' its colour (awning, roof), '@3' leaves or goods. The front is -y (the game: +z), z = 0 the ground.
What is a metre long along x (rail, picket, rope; a wall and a bay are 2.4) is laid from one place to the next by the game (isleSpan)."""
from kit import *
from small_things import rod, coil
from ships import Hull

CREAM, IRON, ROPE = '#efe6d2', '#3b3e46', '#cdb27c'
LIT = '#ffd98c'


def fin(M, name, reach=.7, hide=True): return M.finish(name, shade=.5, reach=reach, rays=72, wet=None, rise=(.84, 1.1), hide=hide)


def one(seed, f, reach=.7, hide=True):
    def g(): M = Model(seed); f(M); return fin(M, f.__name__, reach, hide)
    return g


def board(M, a, b, w, t, col, k=1., plane=.04):
    """a plank from a to b, w wide, t thick"""
    a, b = Vector(a), Vector(b); d = b - a
    with M.at(*((a + b) / 2), rz=math.atan2(d.y, d.x), ry=-math.asin(max(-1, min(1, d.z / d.length)))): M.box(d.length, w, t, col, k, plane=plane)


def lamp(M, x, y, z, s=1.):
    """a lantern in an iron cage"""
    with M.at(x, y, z, s=s):
        M.hull([(sx * .13 * q, sy * .13 * q, h) for sx in (-1, 1) for sy in (-1, 1) for h, q in ((-.17, .85), (.17, 1.1))], LIT)
        M.hull([(sx * .2, sy * .2, .17) for sx in (-1, 1) for sy in (-1, 1)] + [(0, 0, .38)], IRON); M.hull([(sx * .15, sy * .15, h) for sx in (-1, 1) for sy in (-1, 1) for h in (-.22, -.16)], IRON)


def staves(M, z0, z1, r, col='@1', n=9, bulge=1.16, lid=True, k=1.):
    m = (z0 + z1) / 2; h = z1 - z0
    M.turned([(z0, r), (m, r * bulge), (z1, r)], n, lambda i, j: f'{col}:{k * (1.06 if j % 3 == 0 else .96):.2f}' if col[0] == '@' else col, plane=.03)
    for z in (z0 + h * .2, z1 - h * .22): M.turned([(z - .045, r * 1.105), (z + .045, r * 1.115)], n, IRON, caps=False)


# ------------------------------------------------------------------ yard
def barrel1(M):
    with M.at(ry=.03): staves(M, -.12, .92, .35); M.turned([(.9, .29), (.93, .29)], 9, '@1:.7')


def barrel2(M):
    """on its side, held by two stones, and it has been tapped"""
    with M.at(0, 0, .37, ry=math.pi / 2, rz=0): staves(M, -.5, .5, .33)
    M.hull([(-.5, 0, .3), (-.62, .04, .26), (-.62, -.04, .34), (-.62, .04, .34), (-.62, -.04, .26)], '@1:.6')
    for x, y in ((-.25, -.34), (.25, .34)): M.chunk(x, y, .05, .16, .12, .13, '#8f887b', n=8)


def crate(M, x, y, z, s, h, a, k=1.):
    with M.at(x, y, z + h / 2, rz=a):
        M.box(s, s * .92, h, f'@1:{k * .92:.2f}', plane=.03)
        for sy in (-1, 1):
            for sz in (-.4, .4):
                with M.at(0, sy * s * .47, sz * h): M.box(s + .06, .05, h * .18, f'@1:{k * 1.12:.2f}', plane=0)
        for sx in (-1, 1):
            with M.at(sx * s * .5, 0, 0): M.box(.05, s * .98, h * .2, f'@1:{k * 1.12:.2f}', plane=0)


def crates1(M): crate(M, 0, 0, -.1, .72, .7, .1); crate(M, .82, -.12, -.1, .58, .58, -.2, .9); crate(M, .28, .05, .6, .55, .5, .5, 1.1)
def crates2(M):
    crate(M, 0, 0, -.1, .7, .66, -.15); crate(M, .06, -.02, .56, .52, .44, .35, 1.08)
    for i in range(3): M.chunk(-.05 + .16 * i, -.04 + .06 * (i % 2), 1.04, .12, .12, .11, '@3', n=8, sq=1)
def crates3(M):
    """and one lies open on its side, empty"""
    crate(M, 0, 0, -.1, .74, .72, .2)
    with M.at(.95, -.1, .25, rz=-.4, rx=1.45): 
        for x, y, a, b in ((0, .3, .68, .05), (0, -.3, .68, .05), (.32, 0, .05, .6), (-.32, 0, .05, .6)):
            with M.at(x, y, 0): M.box(a, b, .55, '@1:1.05', plane=0)
        with M.at(0, 0, -.25): M.box(.64, .6, .05, '@1:.6', plane=0)


def bench1(M):
    """one leg is a stone"""
    with M.at(0, 0, .46, ry=.02): M.box(1.75, .46, .11, '@1:1.1', plane=.03)
    for z, t in ((.72, .2), (.98, .18)): board(M, (-.86, .26, z), (.86, .28, z + .02), .08, t, '@1')
    for x in (-.72, .7): rod(M, (x, .22, -.2), (x, .32, 1.08), .06, '@1:.8', n=4)
    with M.at(-.66, -.1, .12): M.box(.16, .36, .6, '@1:.8', plane=.04)
    M.chunk(.64, -.06, .16, .2, .2, .28, '#8f887b', n=9)


def lamppost(M):
    """the post leans, so the lamp hangs straight and a bit to one side"""
    M.beam([(0, 0, -.5), (.03, 0, 1.2), (-.05, 0, 2.5)], .12, '@1:.8', n=5, end=.085); rod(M, (-.1, 0, 2.3), (.56, 0, 2.36), .05, '@1:.8', n=4); rod(M, (-.02, 0, 1.85), (.3, 0, 2.3), .04, '@1:.7', n=4); lamp(M, .5, 0, 1.96, 1.1)
    M.turned([(-.1, .26), (.12, .2)], 6, '#8f887b')


def lantern1(M):
    """on an arm, half a metre out"""
    rod(M, (-.05, 0, 0), (.52, 0, .05), .04, IRON, n=4); lamp(M, .45, 0, -.36, 1.05)


def sign1(M):
    """boards that point; the game adds as many as it likes"""
    M.beam([(0, 0, -.5), (.04, .02, 2.55)], .11, '@1:.8', n=5, end=.09); M.hull([(sx * .13, sy * .13, 2.5) for sx in (-1, 1) for sy in (-1, 1)] + [(.04, .02, 2.72)], '@1:.7'); M.turned([(-.1, .3), (.1, .22)], 6, '#8f887b')


def sign2(M): M.hull([(x, y, z) for x, z in ((-.18, .13), (-.18, -.13), (1.0, .16), (1.0, -.15), (1.3, .01)) for y in (-.16, -.09)], '@1:1.25'); board(M, (.1, -.17, .02), (.86, -.17, .02), .02, .07, '@1:.62')


def nets1(M):
    """a net over a rail, heavy with floats"""
    for s in (-1.5, 1.5): M.beam([(s, 0, -.4), (s * 1.02, 0, 1.95)], .09, '@1:.8', n=5, end=.07); rod(M, (s, -.02, .7), (s * .93, .55, -.1), .05, '@1:.7', n=4)
    M.beam([(-1.75, 0, 1.82), (0, 0, 1.76), (1.75, 0, 1.86)], .075, '@1', n=5)
    x = [-1.35, -.8, -.25, .3, .85, 1.3]; z = [.78, .5, .66, .36, .58, .82]
    M.loft([[(x[i], -.12 - .1 * (i % 2), z[i]), (x[i], -.08, 1.86), (x[i], .1, 1.88), (x[i] + .05, .14 + .06 * (i % 2), z[i] + .35)] for i in range(6)], lambda i, j: '#6f7f64' if (i + j) % 2 else '#7f8c6c')
    for i, c in ((0, '#c0432f'), (2, '#e0a23c'), (3, '#c0432f'), (5, '#efe6d2')): M.chunk(x[i], -.22, z[i] + .06, .14, .14, .14, c, n=9, sq=1)


def cart1(M):
    """two wheels, a load, and it rests on its own arms"""
    with M.at(0, 0, .62, rx=.09):
        M.box(1.15, 1.9, .1, '@1', plane=.04)
        for s in (-1, 1):
            for z in (.18, .4): board(M, (s * .58, -.98, z), (s * .6, .98, z + .02), .06, .16, '@1:1.1')
            M.beam([(s * .42, -.9, .0), (s * .36, -2.2, -.1)], .055, '@1', n=4)
        for x, y, c, r in ((-.25, .5, '@3', .36), (.28, .3, '#cfae5e', .36), (-.1, -.35, '#7a9a4a', .38), (.3, -.5, '@3', .28)): M.chunk(x, y, .32, r, r, r * .85, c, n=11, sq=.9)
    for s in (-1, 1):
        with M.at(s * .72, .12, .46, ry=math.pi / 2):
            M.turned([(-.05, .5), (.05, .5)], 10, '@1:.72'); M.turned([(-.075, .36), (.075, .36)], 10, '@1:1.0'); M.turned([(-.12, .1), (.12, .1)], 6, IRON)


def logs1(M):
    for r in range(3):
        for k in range(5 - r):
            with M.at(-.84 + k * .4 + r * .2, .03 * ((k + r) % 3 - 1), .16 + r * .33, rx=math.pi / 2): M.turned([(-.55, .19), (.55, .185)], 6, '@1:%.2f' % (.8 + .1 * ((k + r) % 3)), caps=False); M.turned([(.54, .185), (.56, .18)], 6, '#d3b482'); M.turned([(-.56, .18), (-.54, .185)], 6, '#d3b482')
    for s in (-1, 1): rod(M, (s * 1.12, 0, -.3), (s * 1.0, 0, .95), .06, '@1:.7', n=4)


def pots1(M):
    for x, s, c, t in ((-.45, .95, '@3', 0), (.02, 1.2, '#d77f9c', 1), (.48, .85, '@3', 0)):
        with M.at(x, .06 * t, -.03, s=s):
            M.turned([(0, .14), (.3, .2)], 7, '#b0603c'); M.turned([(.27, .235), (.36, .235)], 7, '#c06e46')
            M.chunk(0, 0, .5, .24, .24, .22, '#5f8a4a' if t else '@3', n=11, sq=1)
            if t:
                for a in range(4): M.chunk(.17 * math.cos(a * 1.57), .17 * math.sin(a * 1.57), .62 + .05 * (a % 2), .1, .1, .09, c, n=7, sq=1)


def stall1(M):
    """a counter with a cloth, an awning that has been mended, a sign on a stick. The seller stands behind it"""
    for sx in (-1, 1):
        rod(M, (sx * 1.34, -.82, -.9), (sx * 1.3, -.84, 2.2), .075, '@1:.85', n=4); rod(M, (sx * 1.34, .82, -.9), (sx * 1.3, .84, 2.7), .075, '@1:.85', n=4)
    with M.at(0, -.55, .48): M.box(2.5, .56, .96, '@1:1.0', plane=.05)
    with M.at(0, -.57, 1.0, rz=.01): M.box(2.74, .74, .1, '@1:1.2', plane=.05)
    n = 7; R = lambda i, y, z, o=0: (-1.3 + 2.6 * i / (n - 1), y, z + o)
    M.loft([[R(i, -.86, .96), R(i, -.87, .34 + .1 * (i % 2)), R(i, -.83, .34 + .1 * (i % 2)), R(i, -.84, .96)] for i in range(n)], '@2:.92')
    with M.at(0, .66, .36): M.box(2.3, .5, .74, '@1:.85', plane=.05)
    # six stripes, one of them a patch of something else, and a hem of tongues
    for i in range(6):
        a, b = -1.62 + i * .54, -1.62 + (i + 1) * .54; c = '@2' if i % 2 == 0 else CREAM
        if i == 3: c = '#cbbd9e'
        M.loft([[(a, y, z + o) for o in (0, -.07)] + [(b, y, z + o) for o in (-.07, 0)] for y, z in ((-1.4, 2.12), (-.2, 2.44 - .05), (1.08, 2.86))], c)
        M.hull([(a + .02, -1.4, 2.12), (b - .02, -1.4, 2.12), (a + .06, -1.45, 1.92), (b - .06, -1.45, 1.92), ((a + b) / 2, -1.46, 1.82), (a + .02, -1.36, 2.12), (b - .02, -1.36, 2.12)], c, .94)
    rod(M, (1.3, -.8, 2.3), (1.95, -.8, 2.34), .04, IRON, n=4)
    with M.at(1.68, -.8, 1.92, ry=.06): M.box(.62, .08, .52, '@1:.75', plane=.03); board(M, (-.2, -.05, 0), (.2, -.05, 0), .02, .16, '@2')


def hall1(M):
    """the market hall: twelve metres by seven, a roof on eight posts. The tables stand under it"""
    with M.at(0, 0, -.1): M.box(12.3, 7.5, .5, '#a59c8c', plane=.12)
    for sx in (-1, -1 / 3, 1 / 3, 1):
        for sy in (-1, 1):
            x, y = sx * 5.4, sy * 3.2; M.beam([(x, y, -1.5), (x, y, 3.5)], .2, '@1:.85', n=5, end=.17)
            for q in (-1, 1): rod(M, (x, y, 2.5), (x + q * .8, y, 3.35), .1, '@1:.75', n=4)
    for y in (-3.2, 3.2): board(M, (-5.9, y, 3.42), (5.9, y, 3.42), .26, .26, '@1:.8')
    O = lambda q, z, s=0: [(sx * (6.5 * q if q > .3 else 2.9), sy * 4.2 * q, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    M.loft([O(1.0, 3.2), O(1.0, 3.5), O(.62, 4.55), O(.04, 6.0)], lambda i, j: '@2:%.2f' % (.8, 1.0, .94)[i], plane=.14, crisp=.3)
    M.beam([(-3.0, 0, 6.05), (0, 0, 5.92), (3.0, 0, 6.05)], .2, '@2:.8', n=4)
    for t in range(3):
        y = 2 - t * 2
        with M.at(0, y, .46): M.box(8.5, .85, .72, '@1:1.0', plane=.05)
        with M.at(0, y, .85): M.box(8.8, 1.0, .1, '@1:1.2', plane=.04)
    # a bell to open and close with
    with M.at(0, -3.4, 2.75): M.turned([(-.32, .4), (-.24, .38), (.05, .24), (.2, .12)], 8, '#d9a640'); rod(M, (0, 0, .2), (0, 0, .7), .05, IRON, n=4)


def wash(kind):
    def f(M):
        for s in (-1, 1): M.beam([(s * 2.6, 0, -.4), (s * 2.68, 0, 2.3)], .085, '@1', n=5, end=.065); rod(M, (s * 2.66, -.42, 2.12), (s * 2.66, .42, 2.12), .05, '@1', n=4)
        ly = lambda t: 2.12 - .3 * (1 - (t / 2.6) ** 2)
        M.beam([(t, 0, ly(t)) for t in (-2.65, -1.4, 0, 1.4, 2.65)], .028, ROPE, n=3)
        def cloth(x, P, c, k=1.):       # an outline [(across, down)], hung in the wind
            L = [(x + a, -.34 * max(0, b) * .5 - .02, ly(x) - b) for a, b in P]; M.loft([L, [(p[0], p[1] + .045, p[2]) for p in L]], c, k)
        shirt = [(-.4, 0), (-.76, .14), (-.68, .5), (-.4, .36), (-.38, .92), (.38, .92), (.4, .36), (.68, .5), (.76, .14), (.4, 0)]
        trous = [(-.32, 0), (-.34, 1.12), (-.08, 1.12), (0, .4), (.08, 1.12), (.34, 1.12), (.32, 0)]
        dress = [(-.26, 0), (-.5, .2), (-.24, .3), (-.52, 1.2), (.52, 1.2), (.24, .3), (.5, .2), (.26, 0)]
        sheet = lambda w, h: [(-w, 0), (-w, h), (-.1, h + .12), (w, h - .04), (w, 0)]
        sock = [(-.1, 0), (-.1, .4), (.26, .44), (.26, .3), (.1, .26), (.1, 0)]
        for x, P, c in {0: ((-1.75, shirt, '@2'), (-.7, trous, '#4a5a78'), (.35, shirt, CREAM), (1.3, sock, '#c8665a'), (1.75, sock, '#c8665a')), 1: ((-1.3, sheet(1.05, 1.35), CREAM), (1.15, sheet(1.1, 1.25), '#dfe3da')), 2: ((-1.8, dress, '#c8665a'), (-.65, shirt, '#5b86b0'), (.45, sheet(.42, .75), '@2'), (1.55, trous, '#6a5a48'))}[kind]: cloth(x, P, c)
        if kind != 1:
            with M.at(.5, -.9, 0): M.turned([(-.05, .38), (.42, .5)], 8, '#a9803f'); M.turned([(.38, .54), (.47, .54)], 8, '#8a6632'); M.chunk(0, 0, .5, .38, .36, .16, CREAM, n=10)
    f.__name__ = 'wash'; return f


def hay(M):
    """under a net, with stones to keep it from leaving"""
    M.turned([(-.2, 1.5), (.95, 1.8), (2.05, 1.4), (3.0, .62), (3.5, .12)], 10, lambda i, j: ('#b8944a', '#cfae5e', '#d6b768', '#dcc078')[i], turn=.1); rod(M, (0, 0, 3.2), (.08, 0, 4.1), .06, '@1:.8', n=4)
    for k in range(5):
        a = TAU * k / 5 + .2; c, s = math.cos(a), math.sin(a); M.beam([(c * r, s * r, z) for r, z in ((.3, 3.36), (1.42, 2.1), (1.84, .95), (1.76, .5))], .05, '#7a5a3a', n=3); M.chunk(c * 1.8, s * 1.8, .34, .22, .22, .28, '#8f887b', n=8)
    M.beam([(1.9, -.9, -.1), (1.35, -.75, 2.6)], .05, '@1', n=4); M.hull([(1.2, -.95, 2.5), (1.5, -.5, 2.5), (1.12, -.92, 3.1), (1.42, -.47, 3.1), (1.3, -.74, 2.45), (1.33, -.77, 2.5)], IRON)


def bucket(M, x, y, z, s=1.):
    with M.at(x, y, z, s=s): M.turned([(-.18, .19), (.18, .25)], 8, '@1:.95'); M.turned([(-.02, .225), (.06, .24)], 8, IRON, caps=False); M.turned([(.13, .21), (.15, .21)], 8, '#4f8a96')


def ringwall(M, r=1.05, n=9, top=1.05):
    for i in range(2):
        for k in range(n):
            a0, a1 = [TAU * (k + q + .5 * i) / n for q in (.03, .97)]; z0, z1 = (-.8, .5) if i == 0 else (.5, top)
            M.hull([(q * math.cos(a), q * math.sin(a), z) for a in (a0, a1) for q in (r - .28, r + .06 * ((k + i) % 2)) for z in (z0, z1)], '#%s' % ('a39a8a' if (k + i * 2) % 3 else 'b5ac9b'), plane=.04)
    M.turned([(top - .14, r - .2), (top - .12, r - .2)], n, '#2c4048'); M.ring(r - .36, top + .06, .52, .16, n, '#b5ac9b')


def well1(M):
    """a tiled hat, a crank, a bucket on its rope"""
    ringwall(M)
    for s in (-1, 1): M.beam([(s * 1.08, 0, .5), (s * 1.12, 0, 2.9)], .13, '@1:.85', n=4)
    rod(M, (-1.35, 0, 2.1), (1.45, 0, 2.1), .09, '@1:.8', n=6); rod(M, (1.45, 0, 2.1), (1.45, -.1, 1.7), .05, IRON, n=4); rod(M, (1.42, -.1, 1.7), (1.75, -.1, 1.7), .055, '@1', n=4)
    for s in (-1, 1):
        for u0, u1, k in ((0, .55, 1.), (.5, 1., .92)):
            p = lambda x, u, o: (x, s * 1.35 * (1 - u), 2.62 + 1.15 * u - .1 * math.sin(math.pi * (x + 1.6) / 3.2) * u + o); M.loft([[p(x, u0, 0), p(x, u0, .15), p(x, u1, .13), p(x, u1, 0)] for x in (-1.6, 0, 1.6)], '@2', k)
    rod(M, (0, 0, 2.1), (0, 0, 1.6), .035, ROPE, n=3); bucket(M, 0, 0, 1.42); bucket(M, -1.5, -1.1, .15, 1.1)
    for a, c in ((3.6, '#e04a5a'), (.4, '#f0c850')): M.chunk(1.45 * math.cos(a), 1.45 * math.sin(a), .12, .34, .3, .24, '#5f8a4a', n=10, sq=1); M.chunk(1.45 * math.cos(a), 1.45 * math.sin(a) - .12, .34, .13, .13, .11, c, n=8, sq=1)


def well2(M):
    """a wooden box with a lid, and a beam that does the lifting"""
    with M.at(0, 0, .1): M.box(2.1, 2.1, 1.9, '@1:.9', plane=.05)
    for x in (-.6, 0, .6):
        for s in (-1, 1): board(M, (x, s * 1.06, -.3), (x + .01, s * 1.06, 1.02), .05, .05, '@1:.7', plane=0)
    with M.at(0, 0, 1.08): M.box(2.35, 2.35, .14, '@1:1.15', plane=.05)
    with M.at(-.25, 0, 1.2): M.box(1.3, 1.5, .06, '#2c4048', plane=0)
    M.beam([(1.6, .5, -.6), (1.5, .4, 2.6)], .15, '@1:.8', n=5); M.beam([(3.2, 1.1, 1.75), (1.5, .4, 2.62), (-.3, -.35, 3.5)], .12, '@1', n=5, end=.07); M.chunk(3.15, 1.1, 1.7, .34, .34, .3, '#8f887b', n=10)
    rod(M, (-.28, -.34, 3.45), (-.28, -.34, 1.9), .035, ROPE, n=3); bucket(M, -.28, -.34, 1.7); bucket(M, -1.5, -1.0, .15, 1.1)


def well3(M):
    """an iron arch, and a trough for the sheep"""
    ringwall(M, top=1.0)
    M.beam([(-1.05, 0, .8), (-.95, 0, 2.2), (-.5, 0, 2.75), (0, 0, 2.95), (.5, 0, 2.75), (.95, 0, 2.2), (1.05, 0, .8)], .075, IRON, n=4); M.chunk(0, 0, 3.1, .15, .15, .15, '#d9a640', n=9, sq=1)
    with M.at(0, 0, 2.5, ry=math.pi / 2): M.turned([(-.07, .22), (.07, .22)], 8, IRON)
    rod(M, (0, -.2, 2.5), (0, -.2, 1.6), .035, ROPE, n=3); bucket(M, 0, -.2, 1.42)
    with M.at(2.25, -.1, .15, rz=.06): M.box(1.05, 2.3, .85, '#a39a8a', plane=.05); 
    with M.at(2.25, -.1, .585, rz=.06): M.box(.7, 1.95, .03, '#5fa0ac', plane=0)


# ------------------------------------------------------------------ fences and walls
def post1(M):
    M.beam([(0, 0, -.4), (.03, 0, 1.16)], .105, '@1:.9', n=5, end=.085); M.hull([(.03 + .095 * math.cos(a), .095 * math.sin(a), 1.15) for a in (0, 1.57, 3.14, 4.71)] + [(.03, 0, 1.28)], '@1:.75')
def rail1(M):
    """two rails, cut from the same tree"""
    M.beam([(-.03, .03, .98), (.5, 0, .92), (1.03, .03, .97)], .065, '@1:1.1', n=4); M.beam([(-.03, -.03, .5), (.5, 0, .55), (1.03, -.03, .5)], .06, '@1:1.0', n=4)
def rail2(M):
    """the upper one has come off at one end"""
    M.beam([(-.03, .03, .98), (.96, .12, .18)], .065, '@1:1.0', n=4); M.beam([(-.03, -.03, .5), (1.03, -.03, .5)], .06, '@1:1.05', n=4)
def picket1(M):
    for z in (.35, .84): M.beam([(0, .05, z), (1, .05, z)], .045, CREAM, .92, n=4)
    for i in range(5): x = .1 + .2 * i; t = .02 * (i % 3 - 1); M.hull([(x + sx * .055 + t * q, y, z) for q, z in ((0, -.1), (1, .98)) for sx in (-1, 1) for y in (-.04, .02)] + [(x + t, -.01, 1.12)], CREAM if i != 3 else '#d8ccb2')


WALL = 2.4      # (how long a piece is; the game lays it from one place to the next: isle-parts.js)


def wall(seed, L):
    """a dry stone wall: a few big ones, no two alike, each with its own thin edge. L: rows of widths"""
    def f(M):
        r = M.rnd
        for i, (row, z0, z1, t) in enumerate(L):
            x, s = -.03, sum(row)
            for w in row:
                w = w / s * (WALL + .06); a = r.uniform(-.07, .08)
                M.hull([(x + (.012 if e == 0 else w - .012), sy * t * r.uniform(.9, 1.06), z + (a if (e == 1) == (i % 2 == 0) and z == z1 else 0)) for e in (0, 1) for sy in (-1, 1) for z in (z0, z1)], '@1:%.2f' % r.uniform(.9, 1.08), plane=.035); x += w
    f.__name__ = 'wall'; return f


wall1 = wall(1, (((3, 2, 2.4), -.3, .5, .35), ((2, 2.8), .5, 1.0, .3)))
wall2 = wall(2, (((2, 3), -.3, .46, .35), ((3, 2, 2.2), .46, .98, .3)))
wall3 = wall(3, (((2.4, 2.8), -.3, .52, .34), ((3, 2.2), .52, 1.04, .3)))


def rope1(M): M.beam([(0, 0, 0), (.25, 0, -.13), (.5, 0, -.18), (.75, 0, -.13), (1, 0, 0)], .035, '@1', n=3)
def step1(M):
    """a tread and the wedge under it. x: out from the wall is -y; 1.6 long"""
    M.box(1.7, .74, .15, '@1:1.05', plane=.03)
def step2(M):
    with M.at(0, 0, -.18): M.box(1.95, .98, .56, '@1:1.0', plane=.05)
def pole1(M):
    """1.15 above the tread, and 7 down (the game cuts nothing off: it goes into the rock or the sea)"""
    M.beam([(0, 0, -7), (.02, 0, 0), (0, 0, 1.12)], .1, '@1:.8', n=4, end=.08); M.hull([(sx * .1, sy * .1, 1.1) for sx in (-1, 1) for sy in (-1, 1)] + [(0, 0, 1.24)], '@1:.65')
def pole2(M): M.beam([(0, 0, -.6), (0, 0, 1.05)], .13, '@1:.9', n=5, end=.1); M.chunk(0, 0, 1.12, .15, .15, .12, '@1:1.05', n=9, sq=1)


# ------------------------------------------------------------------ the jetty: out is +x, 2.6 wide, the deck at z = 0 (1.25 above the sea). A bay is 2.4 long
BAY = 2.4


def bay(seed, gone=None, patch=None):
    def f(M):
        r = M.rnd
        for i in range(5):
            if i == gone: continue
            with M.at((i + .5) / 5 * BAY, r.uniform(-.09, .09), -.07, rz=r.uniform(-.02, .02)): M.box(.182 * BAY, 2.62 + r.uniform(-.1, .22), .14, '@1:%.2f' % (1.32 if i == patch else (1.0, 1.1, .92)[(i * 2 + seed) % 3]), plane=.03)
        for s in (-1, 1): M.beam([(-.05, s * 1.02, -.27), (BAY + .05, s * 1.02, -.27)], .12, '@1:.7', n=4)
    f.__name__ = 'bay'; return f


bay1, bay2, bay3 = bay(1), bay(2, None, 3), bay(3, 2)


def pile1(M):
    """two posts with a beam between them and a cross to keep them honest; the left one stands up tall"""
    for s, t in ((-1, .1), (1, .95)): M.beam([(.06 * s, s * 1.34, -5.2), (0, s * 1.28, -1.2), (0, s * 1.27, t)], .2, lambda i, j: '#4a4436' if i == 0 else '@1:.78', n=6, end=.17)
    M.hull([(sx * .18, 1.27 + sy * .18, .93) for sx in (-1, 1) for sy in (-1, 1)] + [(sx * .1, 1.27 + sy * .1, 1.06) for sx in (-1, 1) for sy in (-1, 1)], '@1:.66')
    rod(M, (0, -1.5, -.42), (0, 1.5, -.42), .12, '@1:.7', n=4); rod(M, (.05, -1.25, -.6), (.05, 1.25, -2.6), .08, '@1:.62', n=4)
    with M.at(0, 1.27, .5): M.ring(.17, 0, .06, .1, 6, ROPE); M.ring(.17, .12, .055, .1, 6, ROPE)
def pile2(M):
    for s in (-1, 1): M.beam([(-.05 * s, s * 1.34, -5.2), (0, s * 1.28, -1.2), (0, s * 1.27, .06)], .19, lambda i, j: '#4a4436' if i == 0 else '@1:.78', n=6, end=.16)
    rod(M, (0, -1.5, -.42), (0, 1.5, -.42), .12, '@1:.7', n=4); rod(M, (.05, 1.25, -.6), (.05, -1.25, -2.6), .08, '@1:.62', n=4)


def head1(M):
    """the end: 3.2 out, 5.2 across. A bollard that has held many ropes, a lamp, a ladder down, somebody's coil. The middle of it is at the origin"""
    r = M.rnd
    for i in range(7):
        with M.at(-1.6 + (i + .5) * 3.2 / 7, r.uniform(-.08, .08), -.06, rz=r.uniform(-.012, .012)): M.box(.43, 5.2 + r.uniform(-.1, .15), .16, '@1:%.2f' % (1.0, 1.12, .93)[i * 2 % 3], plane=.03)
    for y in (-2.1, 2.1): M.beam([(-1.6, y, -.28), (1.62, y, -.28)], .13, '@1:.7', n=4)
    for x in (-1.3, 1.45):
        for y in (-2.45, 2.45):
            if x > 0 and y < 0: continue
            M.beam([(x, y * 1.03, -5.2), (x, y, -1.2), (x, y, .75 if (x > 0) else .1)], .2, lambda i, j: '#4a4436' if i == 0 else '@1:.78', n=6, end=.17)
    # (across: the game's +z, the lamp's side, is -y here)
    with M.at(1.0, 2.1, 0): M.turned([(0, .32), (.12, .25), (.42, .22), (.46, .38), (.6, .33)], 8, IRON); M.ring(.2, .24, .1, .14, 8, ROPE)
    M.beam([(1.2, -2.3, -5.2), (1.2, -2.3, .5), (1.16, -2.25, 2.75)], .16, '@1:.78', n=5, end=.11); rod(M, (1.16, -2.4, 2.55), (1.16, -1.62, 2.6), .05, '@1:.7', n=4); rod(M, (1.16, -2.25, 2.0), (1.16, -1.85, 2.52), .045, '@1:.7', n=4); lamp(M, 1.16, -1.68, 2.16, 1.3)
    for s in (-.32, .32): M.beam([(1.74, -.6 + s, -2.8), (1.74, -.6 + s, .95)], .055, '@1:.8', n=4)
    for z in (-1.6, -1.15, -.7, -.25, .5): rod(M, (1.74, -.95, z), (1.74, -.25, z), .045, '@1:1.0', n=4)
    with M.at(-.9, 1.7, .02): coil(M, .34, .07, .08, 'rope', n=8, k=4); coil(M, .26, .2, .075, 'rope', n=7, k=4)


def pots2(M):
    """two lobster pots and the float that belongs to them"""
    for x, y, z, a in ((0, 0, .22, .1), (.12, .05, .66, .5)):
        with M.at(x, y, z, rz=a):
            M.loft([[(q, .3 * math.cos(t), .4 * math.sin(t) - .2) for t in (0, .8, 1.57, 2.34, 3.14)] for q in (-.36, .36)], '#6f6a4c')
            for q in (-.36, 0, .36): M.beam([(q, .34 * math.cos(t), .44 * math.sin(t) - .2) for t in (0, .8, 1.57, 2.34, 3.14)], .04, '@1:1.2', n=3)
    M.chunk(-.6, -.2, .16, .18, .18, .2, '#c0432f', n=10, sq=1)


# ------------------------------------------------------------------ boats: 4.6 long, bow to +x, the keel at -.05
def skiff(kind):
    def f(M):
        S = [(-2.3, .62, .86, .1), (-1.5, .88, .78, 0), (-.3, .97, .74, -.05), (.9, .8, .82, -.02), (1.75, .42, .98, .1), (2.35, .05, 1.2, .35)]; c = {0: '@2', 1: CREAM, 2: '#2f5f7a'}[kind]; c2 = {0: CREAM, 1: '@2', 2: CREAM}[kind]
        def ring(x, w, g, k, o=0): return [(x, s * w * a - (o if s > 0 else -o) * (a > .1), k + (g - k) * z) for s, a, z in ((-1, 1, 1), (-1, 1.0, .74), (-1, .86, .36), (-1, .42, .06), (1, .42, .06), (1, .86, .36), (1, 1.0, .74), (1, 1, 1))]
        out = [ring(*q) for q in S]; inn = [[(p[0] + (.09 if i == 0 else -.05 if i == 5 else 0), p[1] * .88, p[2] + (.1 if 1 < j < 6 else 0)) for j, p in enumerate(R)] for i, R in enumerate(out)]
        b = bmesh.new(); A = [[b.verts.new(p) for p in R] for R in out]; B = [[b.verts.new(p) for p in R] for R in inn]; tag = []
        for i in range(5):
            for j in range(7): b.faces.new((A[i][j], A[i][j + 1], A[i + 1][j + 1], A[i + 1][j])); tag.append(c2 if j in (0, 6) else c if j in (1, 5) else '#3c3f48' if j == 3 else c); b.faces.new((B[i][j], B[i + 1][j], B[i + 1][j + 1], B[i][j + 1])); tag.append('@1:.95')
            for j in (0, 7): b.faces.new((A[i][j], A[i + 1][j], B[i + 1][j], B[i][j])); tag.append('@1:1.2')
        for k, m in ((0, c), (5, c)):
            for R in ((A,), (B,)): b.faces.new(R[0][k]); tag.append(m if R[0] is A else '@1:.9')
            b.faces.new((A[k][0], B[k][0], B[k][7], A[k][7])); tag.append('@1:1.2')
        M._add(b, lambda g, i: tag[i])
        for x, w in ((-1.3, .84), (.55, .8)):
            with M.at(x, 0, .56): M.box(.36, w * 1.9, .09, '@1:1.15', plane=0)
        rod(M, (2.2, 0, 1.0), (2.46, 0, 1.42), .07, '@1:.9', n=4)
        for s in (-1, 1): M.beam([(-2.32, s * .64, .87), (-.3, s * 1.0, .75), (.9, s * .83, .83), (2.33, s * .07, 1.21)], .05, '@1:.85', n=4)
        if kind == 0:
            for s in (-1, 1): rod(M, (-1.9, s * .3, .7), (1.0, s * .42, .74), .045, '@1:1.3', n=4); M.hull([(x, s * .43 + y, .72 + z) for x, w in ((.95, .05), (1.15, .13), (1.6, .13)) for y in (-w, w) for z in (0, .05)], '@1:1.3')
            with M.at(-.5, 0, .1): coil(M, .26, .06, .07, 'rope', n=7, k=4)
            with M.at(-1.95, .1, .35, rz=.4): M.turned([(-.18, .15), (.14, .2)], 7, '#8a939a')
        elif kind == 1:      # a mast, the sail rolled up on its boom, a pennant
            M.beam([(.8, 0, 0), (.74, 0, 4.7)], .085, '@1:1.1', n=5, end=.05); rod(M, (.76, 0, 1.32), (-2.0, 0, 1.2), .06, '@1', n=4); M.beam([(.62, 0, 1.45), (-.4, 0, 1.47), (-1.75, 0, 1.32)], .19, CREAM, n=6, end=.1)
            for x in (.2, -.5, -1.2): M.beam([(x, 0, 1.24), (x, .2, 1.44), (x, 0, 1.68), (x, -.2, 1.44), (x, 0, 1.24)], .025, ROPE, n=3)
            M.hull([(.74, -.02, 4.66), (.74, .02, 4.66), (.74, -.02, 4.3), (.74, .02, 4.3), (.0, .1, 4.5)], '@2'); rod(M, (.75, 0, 4.4), (2.3, 0, 1.2), .022, '#3b352e', n=3); rod(M, (.75, 0, 4.4), (-2.25, 0, .9), .022, '#3b352e', n=3)
        else:                # pots, a heap of net, floats over the side
            for x, a in ((-.55, .1), (-.05, -.2)):
                with M.at(x, .1 * a, .45, rz=a): M.box(.46, .74, .42, '#8a7a50', plane=0); [board(M, (-.24, y, .22), (.24, y, .22), .05, .05, '@1:1.2', plane=0) for y in (-.3, 0, .3)]
            M.chunk(1.15, 0, .55, .42, .42, .26, '#6a6f4a', n=12); M.chunk(.85, -.92, .5, .2, .16, .24, '#e07a30', n=10, sq=1); M.chunk(-.9, -1.08, .45, .2, .16, .24, '#c0432f', n=10, sq=1)
    f.__name__ = 'skiff'; return f


# ------------------------------------------------------------------ what lies on a counter: '@3' its colour. 0.7 wide
def g_fish(M):
    with M.at(0, 0, .05): M.box(.74, .5, .1, '@1:.9', plane=.04)
    for i in range(3):
        with M.at(-.22 + .22 * i, .02, .14, rz=.15 * (i - 1)): M.hull([(0, -.24, 0), (.09, -.08, 0), (-.09, -.08, 0), (0, -.08, .09), (.03, .14, 0), (-.03, .14, 0), (0, -.06, -.04)], '@3'); M.hull([(0, .1, 0), (.08, .26, .0), (-.08, .26, .0), (0, .2, .03), (0, .12, .03)], '@3:.8')
def g_fruit(M):
    with M.at(0, 0, .11): M.box(.72, .5, .22, '@1:1.0', plane=.04)
    for i in range(6): M.chunk(-.23 + .23 * (i % 3), -.1 + .2 * (i // 3), .25 + .04 * (i % 2), .125, .125, .115, '@3:%.2f' % (1.08 if i % 2 else .94), n=8, sq=1)
def g_wheel(M):
    for x, z in ((-.2, .09), (.22, .09), (.02, .27)):
        with M.at(x, 0, z): M.turned([(-.09, .2), (-.05, .22), (.05, .22), (.09, .2)], 9, '@3')
def g_jars(M):
    for i, (x, y) in enumerate(((-.27, 0), (-.08, .1), (.1, -.06), (.28, .06))):
        with M.at(x, y, 0): M.turned([(0, .09), (.13, .11), (.22, .07)], 7, '@3:%.2f' % (.9 + .1 * (i % 3))); M.turned([(.21, .085), (.27, .08)], 6, '#cdb58a')
def g_rolls(M):
    for x, z, c in ((0, .1, '@3'), (-.02, .29, '#c8665a'), (.02, .47, '#e3c25a')):
        with M.at(x, 0, z, ry=math.pi / 2): M.turned([(-.36, .1), (.36, .1)], 7, c)
def g_sacks(M):
    for x, r in ((-.24, .02), (.02, .1), (.26, -.05)): M.chunk(x, r, .17, .17, .17, .2, '@3', n=11, sq=.8); M.chunk(x, r, .39, .07, .07, .06, '@3:.85', n=7)
def g_blocks(M):
    for x, y, z, a in ((-.2, 0, .12, .1), (.2, .02, .14, -.15), (0, 0, .36, .3)):
        with M.at(x, y, z, rz=a): M.box(.34, .3, .22, '@3', plane=.04)


D = dict(barrel1=barrel1, barrel2=barrel2, crates1=crates1, crates2=crates2, crates3=crates3, bench1=bench1, lamp1=lamppost, lantern1=lantern1, sign1=sign1, board1=sign2, nets1=nets1, cart1=cart1, logs1=logs1, pots1=pots1, pots2=pots2, stall1=stall1, hall1=hall1,
         wash1=wash(0), wash2=wash(1), wash3=wash(2), hay1=hay, well1=well1, well2=well2, well3=well3, post1=post1, rail1=rail1, rail2=rail2, picket1=picket1, wall1=wall1, wall2=wall2, wall3=wall3, rope1=rope1, step1=step1, step2=step2, pole1=pole1, pole2=pole2,
         bay1=bay1, bay2=bay2, bay3=bay3, pile1=pile1, pile2=pile2, head1=head1, skiff1=skiff(0), skiff2=skiff(1), skiff3=skiff(2),
         fish1=g_fish, fruit1=g_fruit, wheel1=g_wheel, jars1=g_jars, rolls1=g_rolls, sacks1=g_sacks, blocks1=g_blocks)
MODELS = {'yard ' + k: ('prop', one(1000 + i, f), 0) for i, (k, f) in enumerate(D.items())}
LEVELS = {k: () for k in MODELS}
