"""Stage 2, the small things at sea: buoys and task things, what drifts, small places, Pip's things.
The game: x right, y up, things face +z. Here: x right, z up, things face -y (so the game's -z is +y here)."""
from kit import *

ORANGE, FLAG = '#dd7430', '#e8792b'


# ------------------------------------------------------------------ parts
def rod(M, a, b, w, col, k=1.0, n=5, end=None): M.beam([a, b], w, col, k, n, end=end)


def pennant(M, x, y, z, l, h, col, split=True, wave=.12, k=1.0, second=None):
    """a flag from a pole at x, y, its middle at height z, flying to -y (the game's +z)"""
    t = .011
    def at(u, v): return Vector((x + wave * l * math.sin(u * 4.4), y - u * l, z + v * h * (.5 - (.04 if split else .4) * u) - .1 * l * u * u))
    def cut(u, a, b): return [at(u, a) + Vector((t, 0, 0)), at(u, b) + Vector((t, 0, 0)), at(u, b) - Vector((t, 0, 0)), at(u, a) - Vector((t, 0, 0))]
    e = .62 if split else 1
    U = [0, .32, e] if split else [0, .3, .6, .97]
    M.loft([cut(u, 1, -1) for u in U], (lambda i, j: second if i == 1 else col) if second else col, k)
    if split:
        for s in (1, -1): M.loft([cut(e, s, 0), cut(1, s * .98, s * .86)], col, k * .94)


def cord(M, pts, w=.03, col='rope', n=3): M.beam(pts, w, col, n=n)


def coil(M, r, z, w, col, turns=1.0, n=9, k=3, y=0, drop=0):
    """rope laid round something"""
    M.beam([(r * math.cos(TAU * turns * q / n), y + r * math.sin(TAU * turns * q / n), z + drop * q / n) for q in range(n + 1)], w, col, n=k)


def weed(M, r, z, n, long=(.16, .34), w=.06):
    for _ in range(n):
        with M.at(rz=M.rnd.uniform(0, TAU)):
            l = M.rnd.uniform(*long)
            M.beam([(r, 0, z), (r + .02, .03, z - l * .5), (r - .06, -.02, z - l)], w, 'moss', M.rnd.uniform(.65, 1), n=3, end=.015)


def float_(M, main, deep, band='white', N=10, patch=7, line=True, lift=.3):
    """the family of the bell buoy: a fat float, one proud rim, a dark wet foot. Nothing thin on it: from a boat that is only noise"""
    M.M = M.M @ Matrix.Translation((0, 0, lift))
    M.turned([(-.95, .26), (-.6, .74)], N, 'wet')
    M.turned([(-.6, .74), (-.12, 1.03), (.02, 1.06)], N, deep)
    M.turned([(.0, 1.08), (.06, 1.18), (.38, 1.18), (.46, 1.05)], N, band)
    M.turned([(.44, 1.0), (.58, .92), (.84, .6)], N, main)
    for j in range(0, N, 2):
        with M.at(rz=TAU * j / N): M.beam([(1.0, 0, .47), (.93, 0, .62), (.64, 0, .86)], .06, 'iron', up=(0, 1, 0))
    for k in range(5):
        with M.at(rz=TAU * (k + .25) / 5):
            with M.at(1.19, 0, .22): M.box(.16, .24, .22, 'iron', plane=.04)


def knees(M, n, r, z, h, col='dark', turn=.4, w=.07):
    for k in range(n):
        with M.at(rz=TAU * k / n + turn): M.hull([(.05, -w, z), (.05, w, z), (r, -w, z), (r, w, z), (r, -w, z + .08), (r, w, z + .08), (.05, -w, z + h), (.05, w, z + h), (.12, 0, z + h)], col, plane=.018)


# ------------------------------------------------------------------ buoys
def practice():
    """the sailing school's: a striped tower with a lamp cage, and the school's life ring hung over it"""
    M = Model(11); float_(M, 'red', 'redD')
    T = [(.84, .7), (.92, .74), (1.0, .66), (1.42, .57), (1.8, .49), (2.12, .43)]
    M.turned(T, 10, lambda i, j: 'iron' if i < 2 else ('red' if i == 3 else 'white') if j % 5 else ('redD' if i == 3 else 'whiteD'))
    M.ring(.48, 1.8, .035, .07, 10, 'iron'); M.ring(.56, 1.42, .035, .07, 10, 'iron')
    M.turned([(2.1, .46), (2.13, .56), (2.22, .56), (2.25, .44)], 10, 'red')
    for k in range(5):
        with M.at(rz=TAU * k / 5): M.beam([(.44, 0, 2.2), (.47, 0, 2.5), (.36, 0, 2.86)], .035, 'iron', up=(0, 1, 0))
    M.ring(.46, 2.52, .03, .05, 10, 'iron')
    M.turned([(2.22, .17), (2.3, .22), (2.62, .2), (2.76, .1)], 7, '#ffcf62', 1.25)
    M.turned([(2.82, .4), (2.86, .52), (2.93, .5), (3.12, .24), (3.22, .09)], 10, lambda i, j: 'red' if j % 2 else 'redD')
    M.turned([(3.2, .05), (3.27, .11), (3.35, .1), (3.41, .02)], 6, 'gold')
    # the ring: hung crooked over a peg
    with M.at(.1, -.8, 1.33, rx=math.pi / 2 - .1, rz=0, ry=.0):
        R = []
        for q in range(12):
            a = TAU * q / 12
            c = Vector((math.cos(a), math.sin(a), 0)) * .34
            R.append([c * (1 + .3 * math.cos(b)) + Vector((0, 0, .1 * math.sin(b))) for b in [TAU * (p + .5) / 5 for p in range(5)]])
        R.append(R[0])
        M.loft(R, lambda i, j: 'red' if i % 3 == 0 else 'cream', caps=False)
    rod(M, (.1, -.5, 1.7), (.1, -.86, 1.73), .045, 'dark')
    return M.finish('practice', wet=(-.1, .25))


def crown(M, z, r, col='gold'):
    """five fat points on a fat band: a child would draw it like this"""
    N = 10
    R = [[(q * math.cos(TAU * j / N), q * math.sin(TAU * j / N), h) for j in range(N)] for h, q in ((z, r * .92), (z + .05, r), (z + .3, r * 1.04))]
    R.append([(r * 1.2 * math.cos(TAU * j / N), r * 1.2 * math.sin(TAU * j / N), z + (.86 if j % 2 else .42)) for j in range(N)])
    R.append([(r * 1.02 * math.cos(TAU * j / N), r * 1.02 * math.sin(TAU * j / N), z + (.84 if j % 2 else .4)) for j in range(N)])
    R.append([(r * .84 * math.cos(TAU * j / N), r * .84 * math.sin(TAU * j / N), z + .3) for j in range(N)])
    M.loft(R, lambda i, j: '#d99a3a' if i == 0 else col)
    M.turned([(z + .25, r * .86), (z + .5, r * .6), (z + .62, .08)], 8, 'red')
    for k in range(5):
        a = TAU * (2 * k + 1) / N
        with M.at(1.12 * r * math.cos(a), 1.12 * r * math.sin(a), z + .9): M.chunk(0, 0, 0, .11, .11, .11, 'cream', n=10, sq=1)


def royal(main, deep):
    """the Admiral's own: a big gilded crown on a short strong mast, and a gold pennant"""
    def f():
        M = Model(12); M.M = Matrix.Scale(1.15, 4)
        float_(M, main, deep, band='#e0b14a')
        M.turned([(.78, .52), (.95, .5), (1.12, .24)], 8, 'cream')
        M.turned([(1.0, .19), (3.05, .15)], 8, 'cream')
        for z in (1.35, 2.35): M.turned([(z, .21), (z + .34, .2)], 8, main)
        M.turned([(2.95, .17), (3.05, .3), (3.12, .3)], 8, '#d99a3a')
        crown(M, 3.1, .42)
        pennant(M, 0, -.14, 2.5, 1.55, .95, 'gold')
        return M.finish('royal', wet=(-.1, .2))
    return f


def checks(M, z, r, h, n, rows):
    for i in range(rows): M.turned([(z + h * i / rows, r), (z + h * (i + 1) / rows, r)], n, lambda a, j, i=i: 'cream' if (i + j) % 2 else 'ink', turn=TAU / n / 2)


def racepost():
    """the start and the gates: a fat drum in black and white checks. (The flag above it is the game's own)"""
    M = Model(13); M.M = Matrix.Scale(.9, 4)
    float_(M, ORANGE, '#a84f22')
    M.turned([(.78, .5), (.95, .48), (1.2, .2)], 8, 'dark')
    M.beam([(0, 0, .9), (.02, 0, 3.4), (0, 0, 6.2)], .16, 'woodM', n=6, end=.08)
    checks(M, 1.95, .62, 1.5, 8, 3)
    M.turned([(1.86, .5), (1.87, .69), (1.97, .69)], 8, ORANGE); M.turned([(3.42, .69), (3.54, .69), (3.72, .2)], 8, ORANGE)
    M.turned([(6.12, .09), (6.24, .19), (6.4, .18), (6.52, .04)], 8, 'gold')
    return M.finish('racepost', wet=(-.1, .2))


def markbuoy():
    """your own mark: a red cross as on a treasure map, big enough to find"""
    M = Model(14)
    float_(M, 'red', 'redD')
    M.turned([(.78, .5), (.95, .48), (1.3, .24), (2.1, .19)], 8, 'dark')
    M.beam([(0, 0, .9), (.03, 0, 4), (0, 0, 7.05)], .14, 'wood', n=6, end=.075)
    for s in (1, -1):
        with M.at(0, -.2 - .03 * s, 3.55, ry=s * .8):
            M.box(.56, .12, 2.5, 'cream', plane=.03)
            with M.at(0, -.075, 0): M.box(.36, .1, 2.3, 'red', plane=.03)
    with M.at(0, -.33, 3.55): M.box(.2, .1, .2, 'iron', plane=.04)
    M.turned([(6.98, .09), (7.08, .18), (7.22, .17), (7.32, .04)], 8, 'gold')
    return M.finish('mark', wet=(-.1, .2))


def polefar(main, band, h, scale=1.0, top='gold', mark=None):
    def f():
        M = Model(3); M.M = Matrix.Scale(scale, 4) @ Matrix.Translation((0, 0, .3))
        M.turned([(-.6, .6), (.05, 1.08), (.14, 1.15), (.44, 1.12), (.8, .62)], 7, lambda i, j: main if i in (0, 3) else band)
        M.beam([(0, 0, .7), (0, 0, h)], .13, 'woodM', n=4, end=.09)
        M.turned([(h - .05, .09), (h + .08, .17), (h + .22, .04)], 5, top)
        if mark: mark(M)
        return M.finish('far', rays=24, wet=(-.1, .25))
    return f


def practicefar():
    M = Model(3); M.M = Matrix.Translation((0, 0, .3))
    M.turned([(-.6, .6), (.05, 1.08), (.14, 1.15), (.44, 1.12), (.84, .7), (1.42, .57), (1.8, .5), (2.15, .5), (2.2, .24), (2.8, .22), (2.86, .5), (3.2, .08)], 7, lambda i, j: ['red', 'white', 'white', 'red', 'white', 'red', 'white', 'iron', '#ffcf62', 'red', 'red'][i])
    return M.finish('far', rays=24, wet=(-.1, .25))


def far_x(M):
    for s in (1, -1):
        with M.at(0, -.2, 3.55, ry=s * .8): M.box(.46, .12, 2.4, 'red', plane=0)


def far_cones(M):
    M.turned([(1.9, .66), (2.4, .66)], 6, 'ink'); M.turned([(2.4, .66), (3.0, .66)], 6, 'cream'); M.turned([(3.0, .66), (3.55, .66)], 6, 'ink')


def far_crown(M):
    M.turned([(3.05, .42), (3.4, .46), (3.9, .56)], 6, 'gold'); pennant(M, 0, -.14, 2.5, 1.55, .95, 'gold')


# ------------------------------------------------------------------ what the seas ask for (play/sea-tasks.js)
def fogbell():
    """a great green bell in a little roofed frame; the lip worn bright where the clapper strikes"""
    M = Model(15); M.M = Matrix.Scale(1.22, 4)
    float_(M, '#8a4434', '#5e2f28', band='#c4b69c', lift=.24)
    M.turned([(.78, .76), (.84, .86), (.98, .86), (1.04, .74)], 10, 'dark')
    for s in (-1, 1):
        for q in (-1, 1): M.beam([(s * .74, q * .5, .95), (s * .7, q * .2, 2.55)], .12, 'woodM', up=(0, 1, 0))
    rod(M, (-1.0, 0, 2.52), (1.0, 0, 2.52), .13, 'dark', n=6)
    M.turned([(1.12, .5), (1.17, .6), (1.32, .58)], 10, '#d8ab48')
    M.turned([(1.3, .57), (1.5, .44), (1.95, .36), (2.2, .27), (2.34, .1)], 10, lambda i, j: ['#5f8570', '#6b937d', '#7ba48c', '#6b937d'][i])
    M.ring(.4, 1.72, .04, .08, 10, '#4c6c5a')
    rod(M, (0, 0, 1.4), (.06, 0, 1.08), .05, 'iron', n=4); M.chunk(.06, 0, 1.06, .13, .13, .12, 'iron', n=10, sq=1)
    # two slabs of roof, thick, with a proud ridge: one shape
    for s in (-1, 1):
        with M.at(0, 0, 3.08, rx=s * -.7):
            for i in range(3):
                with M.at((i - 1) * .8, s * .56, -.02): M.box(.78, 1.16, .16, ['#7f4a38', '#8d5542', '#774333'][i], plane=.03)
    with M.at(0, 0, 3.08): M.box(2.6, .24, .2, 'dark', plane=.04)
    return M.finish('fogbell', wet=(-.1, .24))


def coldlantern():
    """a crook of a tree on a float, with an iron lantern that has lost its flame. The lantern hangs at x = 1.0, 2.75 to 4.2 up"""
    M = Model(16)
    float_(M, '#5a4a6a', '#3e3450', band='#a2966e')
    M.M = Matrix()
    bark = lambda i, j: '#6b4f45' if j % 2 else '#5c443d'
    M.beam([(-.06, 0, 1.05), (-.16, .05, 1.9), (.0, -.03, 2.9), (-.12, .04, 3.9), (.1, 0, 4.75), (.62, 0, 5.2), (1.1, 0, 5.02), (1.0, 0, 4.72)], .3, bark, n=6, up=(0, 1, 0), end=.1)
    for k in range(5):
        a = TAU * k / 5 + .3
        M.beam([(-.1, 0, 1.75), (.4 * math.cos(a), .4 * math.sin(a), 1.3), (.9 * math.cos(a), .9 * math.sin(a), .92)], .17, bark, n=5, end=.07)
    M.beam([(-.08, .03, 3.4), (-.55, .1, 3.8), (-.7, .12, 4.3)], .13, bark, n=5, end=.04)
    with M.at(1.0, 0, 0):
        with M.at(0, 0, 4.62, rx=1.57): M.ring(.08, 0, .07, .08, 6, 'iron')
        M.turned([(3.72, .56), (3.76, .74), (3.88, .73), (4.12, .4), (4.3, .3), (4.52, .1)], 6, 'iron')
        M.turned([(2.56, .14), (2.64, .4), (2.72, .66), (2.86, .66), (2.9, .5)], 6, 'iron')
        for k in range(6):
            with M.at(rz=TAU * k / 6): M.beam([(.56, 0, 2.84), (.66, 0, 3.3), (.58, 0, 3.78)], .07, 'iron', up=(0, 1, 0))
        M.turned([(2.86, .15), (3.12, .14), (3.16, .04)], 7, 'cream')
    return M.finish('coldlantern', wet=(-.1, .24))


def bellpiece():
    """the great bell, cracked and tilted on what is left of her own tower, a piece out of the lip. (The game sinks it 0.6 to 1.5 m at low water)"""
    M = Model(17); M.M = Matrix.Translation((0, 0, 1.35))
    pale, mid = '#b3ab95', '#8f8876'
    st = lambda f, i: 'wet' if f.calc_center_median().z < 1 else pale if f.normal.z > .6 else mid
    M.hull([(-2.6, -1.9, -3), (2.5, -2.1, -3), (2.7, 1.9, -3), (-2.3, 2.2, -3), (-2.2, -1.5, .75), (2.0, -1.8, .6), (2.3, 1.5, .85), (-1.9, 1.8, .8), (0, -2.0, .65)], st, plane=.12)
    # an arch of the tower: one post whole, one broken, the start of the curve
    for x, h in ((-1.95, 3), (2.0, 1)):
        for i in range(h):
            with M.at(x + .04 * (-1) ** i, 1.0, 1.1 + .78 * i, rz=.05 * (-1) ** i): M.box(.95, .95, .74, pale if i % 2 else mid, plane=.09)
    with M.at(-1.55, 1.0, 3.42, ry=.4): M.box(1.05, .92, .62, pale, plane=.09)
    P = [(0, 1.5), (.14, 1.52), (.34, 1.34), (.8, 1.08), (1.5, .9), (2.0, .76), (2.25, .5)]
    G = ['#e0b14a', '#e0b14a', '#5f8f7c', '#679a85', '#73a892', '#679a85']
    with M.at(.15, -.45, .85, rx=.12, ry=.27, s=1.12):
        n = 14; gap = {0: .5, 1: 1.0, 2: .45}      # how much of the lip is gone, side by side
        R = []
        def at(j, h, r, out): a = TAU * j / n - math.pi / 2 - .1; return (out * r * math.cos(a), out * r * math.sin(a), h)
        rad = lambda h: next(q[1] + (p[1] - q[1]) * (h - q[0]) / (p[0] - q[0]) for q, p in zip(P, P[1:]) if h <= p[0] + 1e-6)
        for h, _ in P: R.append([at(j, max(h, gap.get(j, 0)), rad(max(h, gap.get(j, 0))), 1) for j in range(n)])
        for h, _ in P[:-1][::-1]: R.append([at(j, max(h, gap.get(j, 0)) + .02, rad(max(h, gap.get(j, 0))), .88) for j in range(n)])
        M.loft(R + [R[0]], lambda i, j: '#2f4f47' if i > 5 else ('#5f8f7c' if j in (0, 1, 2) else G[i]) if i < 2 else G[i], caps=False)
        M.ring(.93, 1.36, .07, .12, n, '#4d7a69')
        M.turned([(2.2, .52), (2.3, .3)], 8, '#679a85')
        M.beam([(-.28, 0, 2.2), (-.3, 0, 2.62), (.3, 0, 2.62), (.28, 0, 2.2)], .12, '#4d7a69', n=5, up=(0, 1, 0))
    M.chunk(-1.5, -1.3, .85, .55, .4, .18, 'moss', n=10); M.chunk(1.7, .1, .9, .4, .6, .16, 'moss', n=10)
    return M.finish('bellpiece', shade=.6, wet=(1.4, 2.1))


def beacon(ice):
    """a cairn with a basket of dry wood on top, waiting for a fire"""
    def f():
        M = Model(18 + ice)
        if ice: lo, mid, hi, wet, B = '#8fb6c8', '#b9d6e2', '#e6f1f4', '#6f9fb4', ['#8d9fae', '#9dafbc']
        else: lo, mid, hi, wet, B = '#443c3c', '#5a4f4b', '#7a6c64', '#2e2828', ['#847c70', '#938a7c']
        st = lambda f, i: wet if f.calc_center_median().z < .15 else hi if f.normal.z > .62 else mid if f.normal.z > .1 else lo
        r = M.rnd
        def lump(cx, cy, a, z0, z1, n, t):
            P = []
            for j in range(n):
                q = TAU * j / n + r.uniform(-.2, .2); k = r.uniform(.86, 1.1)
                P += [(cx + a * 1.28 * k * math.cos(q), cy + a * 1.28 * k * math.sin(q), z0), (cx + a * k * math.cos(q), cy + a * k * math.sin(q), z0 + (z1 - z0) * .62), (cx + a * t * k * math.cos(q), cy + a * t * k * math.sin(q), z1 + r.uniform(-.1, .1))]
            M.hull(P, st, plane=.14)
        lump(0, 0, 2.7, -2.8, 1.15, 9, .72); lump(2.1, 1.3, 1.25, -2.4, .9, 7, .6); lump(-2.0, -1.5, 1.15, -2.4, .55, 7, .6)
        # three courses of big stones, each turned half a stone
        for v, (z, R, h) in enumerate(((1.45, 1.36, .84), (2.24, 1.1, .8), (2.98, .9, .74))):
            n = 6
            for q in range(n):
                with M.at(rz=TAU * (q + .5 * (v % 2)) / n):
                    with M.at(R * .66, 0, z, ry=.08): M.box(R * .8, R * 1.08, h, B[(q + v) % 2], plane=.09)
        M.turned([(1.1, .6), (3.3, .5)], 6, B[0])
        # the basket: eight fat ribs, two hoops; three logs that stick out
        M.turned([(3.32, .45), (3.42, .72), (3.54, .7)], 8, 'iron')
        for k in range(8):
            with M.at(rz=TAU * k / 8): M.beam([(.62, 0, 3.46), (1.08, 0, 3.86), (1.32, 0, 4.5)], .085, 'iron', up=(0, 1, 0))
        M.ring(1.02, 3.92, .12, .13, 8, 'iron', turn=TAU / 16); M.ring(1.22, 4.42, .13, .16, 8, 'iron', turn=TAU / 16)
        for a, t, z, l in ((.3, .1, 3.86, .95), (2.4, -.1, 4.1, 1.0), (1.35, .5, 4.3, 1.05)):
            with M.at(0, 0, z, rz=a, ry=t):
                M.beam([(-l, 0, 0), (l, 0, 0)], .21, 'woodM', n=7)
                for s in (-1, 1): M.beam([(s * l * .98, 0, 0), (s * (l + .025), 0, 0)], .17, 'woodL', n=7)
        return M.finish('beacon', shade=.6, wet=(-.1, .5))
    return f


def vent(glow):
    """hot rock that has crusted over; fire between the stones. (The fire is a mesh of its own, that no night makes darker)"""
    def f():
        M = Model(19); r = M.rnd; N = 9
        if glow:
            ring = lambda q, z, n=18: [(q * math.cos(TAU * j / n), q * math.sin(TAU * j / n), z) for j in range(n)]
            M.loft([ring(5.15, -.25), ring(4.3, .3), ring(3.5, .42)], lambda i, j: ['#d8481a', '#f0651f'][i], caps=False)
            M.loft([ring(3.5, .42), ring(2.3, .5)], '#ff8a2e', caps=False); M.loft([ring(2.3, .5), ring(1.1, .56)], '#ffb040', caps=False)
            M.turned([(.5, 1.12), (.6, .9)], 12, '#ffd873')
            return M.finish('ventglow', shade=0, wet=None, rise=(1, 1))
        for j in range(N):
            w = .1; a0, a1 = TAU * j / N + w, TAU * (j + 1) / N - w
            h = [1.25, .85, 1.1, .8, 1.3, .95, .8, 1.2, .9][j]; inn = 3.3 + .25 * (j % 2)
            p = lambda a, R, z: (R * math.cos(a), R * math.sin(a), z)
            M.hull([p(a0, inn, -.2), p(a1, inn, -.2), p(a0 + .05, inn + .3, h), p(a1 - .05, inn + .3, h * .94), p(a0 + .02, 4.3, h * 1.08), p(a1 - .02, 4.3, h), p(a0, 5.1, .1), p(a1, 5.1, .1), p(a0, 6.1, -1.9), p(a1, 6.1, -1.9), p(a0, inn, -1), p(a1, inn, -1)],
                   lambda f, i: '#5a2c22' if f.normal.z < .4 and f.calc_center_median().xy.length < inn + .4 else '#54443f' if f.normal.z > .6 else '#3b3032', plane=.13)
        for a, q, s in ((.5, 1.9, .8), (2.7, 2.1, .95), (4.6, 1.7, .7)):   # rafts of crust
            M.chunk(q * math.cos(a), q * math.sin(a), .52, s, s * .7, .14, '#40302e', n=11, sq=.8, plane=.04)
        return M.finish('vent', shade=.5, wet=(-.1, .3))
    return f


# ------------------------------------------------------------------ what drifts
WD = ['#c99a5e', '#b98650', '#d4a56a']


def flagstick(M, x, y, z0, col):
    M.beam([(x, y, z0), (x + .04, y, 1.5), (x, y, 2.5)], .065, 'dark', n=4)
    pennant(M, x, y - .04, 2.16, 1.0, .62, col)


def crate(kind, flag=True):
    """light boards in a dark frame, so you see a crate and not a block; a: one board gone; b: long, with the castle's stamp; strong: gold bands and a lock"""
    def f():
        M = Model({'a': 21, 'b': 22, 'strong': 23}[kind])
        w, d, h = {'a': (1.15, 1.15, 1.1), 'b': (1.5, 1.0, .9), 'strong': (1.4, 1.0, .9)}[kind]
        z0 = .44 - h / 2; frame = '#7a5230'; bd = ['#d09c61', '#c69057']
        with M.at(0, 0, .44): M.box(w - .14, d - .14, h - .12, '#3d2a1e', plane=0)
        for s in (-1, 1):
            for i in range(3):
                z = z0 + h * (i + .5) / 3 + (.06 if i == 0 else 0); t = h / 3 - (.15 if i == 0 else .03)
                if not (kind == 'a' and i == 2 and s < 0):
                    with M.at(0, s * d / 2, z): M.box(w - .1, .07, t, bd[i % 2], plane=0)
                with M.at(s * w / 2, 0, z): M.box(.07, d - .1, t, bd[i % 2], plane=0)
        for i in range(3):
            with M.at(0, d * (i - 1) / 3, z0 + h): M.box(w - .06, d / 3 - .03, .08, bd[i % 2], plane=0)
        for sx in (-1, 1):
            for sy in (-1, 1):
                with M.at(sx * w / 2, sy * d / 2, .44): M.box(.2, .2, h + .12, frame, plane=0)
            for z in (z0 + .06, z0 + h):
                with M.at(0, sx * (d / 2 + .02), z): M.box(w - .2, .12, .16, frame, plane=0)
                with M.at(sx * (w / 2 + .02), 0, z): M.box(.12, d - .2, .16, frame, plane=0)
        if kind == 'b':
            for x, z, sx, sz in ((0, .4, .5, .28), (-.19, .63, .12, .2), (0, .63, .12, .2), (.19, .63, .12, .2)):
                with M.at(x, -d / 2 - .05, z): M.box(sx, .03, sz, 'redD', plane=0)
        if kind == 'strong':
            for x in (-.38, .38):
                with M.at(x, 0, .44): M.box(.2, d + .22, h + .2, 'gold', plane=0)
            with M.at(0, -d / 2 - .1, .54): M.box(.36, .12, .38, 'gold', plane=.03)
            with M.at(0, -d / 2 - .17, .52): M.box(.1, .03, .18, 'ink', plane=0)
        if flag: flagstick(M, .2, -.1, .6, 'gold' if kind == 'strong' else FLAG)
        return M.finish('crate', shade=.6, reach=.5, rays=64, wet=(-.15, .12))
    return f


def barrel(lie):
    """fat in the middle, two broad hoops; upright with a flag, or on its side"""
    def f():
        M = Model(24); N = 10
        with M.at(0, 0, .12 if lie else .42, rx=math.pi / 2 if lie else 0, s=1.05):
            M.turned([(-.66, .42), (-.3, .56), (.3, .56), (.66, .42)], N, lambda i, j: '#b98048' if j % 2 else '#ab7440')
            for z, r in ((-.42, .52), (.42, .52)): M.turned([(z - .09, r + (.03 if z > 0 else -.01)), (z + .09, r - (.01 if z > 0 else -.03))], N, 'iron')
            for s in (-1, 1): M.turned(sorted([(s * .6, .34), (s * .665, .35)]), N, 'woodL')
        if not lie: flagstick(M, .12, -.12, .85, FLAG)
        return M.finish('barrel', shade=.5, reach=.4, rays=64, wet=(-.15, .12))
    return f


def plank(kind):
    def f():
        M = Model(25 + kind); l = 1.5 + .25 * kind; M.M = Matrix.Translation((0, 0, .1))
        c = '#8f7458' if kind else '#7a624c'
        R = []
        for y, e0, e1 in ((-l, -.2, .26), (-l * .5, -.29, .28), (l * .4, -.28, .28), (l * .82, -.27, .27), (l, -.02, .24)):
            R.append([(e0, y, -.07), (e1, y, -.07), (e1, y, .07), (e0, y, .07)])
        M.loft(R, c, plane=.02)
        for a in range(3): M.beam([(-.12 + .14 * a, -l + .06, 0), (-.14 + .14 * a, -l - .16 - .12 * (a % 2), .02)], .05, 'woodL', n=3, end=.008)
        with M.at(0, l * .5, .1, rz=.12): M.box(.68, .22, .09, '#5d4a3a', plane=.02)
        for x in (-.2, .2):
            with M.at(x, l * .5, .16): M.box(.06, .06, .05, 'iron', plane=0)
        return M.finish('plank', shade=.4, reach=.3, rays=48, wet=(-.05, .1))
    return f


def bottle():
    """Pip's: green glass, a neck that came out a little bent, and one thing inside: a rolled letter with a red ribbon"""
    M = Model(27); N = 12
    with M.at(0, 0, .3, ry=.2, s=.82):
        Z = [(-.62, .24, 0), (-.56, .36, 0), (-.4, .39, 0), (-.28, .39, 0), (-.04, .39, 0), (.1, .39, 0), (.32, .38, 0), (.5, .28, 0), (.64, .16, .01), (.86, .135, .04), (1.0, .13, .07)]
        def c(i, j):
            front = j in (7, 8, 9)
            if front and i in (3, 5): return '#efe0b0'
            if front and i == 4: return 'red'
            if j == 6 and 1 <= i <= 7: return '#a5dcb0'          # one long highlight
            return ['#2f6a48', '#357350', '#3a7b56', '#3a7b56', '#3a7b56', '#3a7b56', '#408560', '#478f69', '#478f69', '#4f9a72'][i]
        M.loft([[(x + r * math.cos(TAU * j / N), r * math.sin(TAU * j / N), z) for j in range(N)] for z, r, x in Z], c)
        with M.at(.075, 0, 0, ry=.06):
            M.turned([(.94, .16), (.98, .215), (1.08, .215), (1.12, .15)], 10, '#8fcf9f')
            M.turned([(1.1, .115), (1.3, .15), (1.34, .13)], 8, 'woodL')
    return M.finish('bottle', shade=.3, reach=.3, wet=None, rise=(.86, 1.15))


def jug():
    """treasure: brown stoneware below, cream above, a round ear and a red seal"""
    M = Model(28); N = 12
    with M.at(0, 0, .16, ry=.16, s=1.2):
        M.turned([(-.52, .32), (-.46, .44), (-.2, .53), (.06, .54), (.2, .49)], N, lambda i, j: ['#7a4c2c', '#845232', '#8f5b38', '#8f5b38'][i])
        M.turned([(.18, .5), (.3, .43), (.46, .27), (.56, .17), (.72, .15)], N, '#e2cda2')
        M.ring(.485, .16, .04, .07, N, '#33507a')
        M.turned([(.68, .16), (.72, .23), (.82, .23), (.85, .15)], 10, '#cdb07c')
        M.turned([(.82, .15), (.96, .17), (1.03, .08)], 8, 'red')
        M.beam([(.14, 0, .66), (.42, 0, .74), (.64, 0, .56), (.62, 0, .32), (.42, 0, .22)], .1, '#cdb07c', n=6, up=(0, 1, 0))
    return M.finish('jug', shade=.4, reach=.4, wet=(-.4, 0), rise=(.88, 1.12))


def driftwood():
    """a bleached trunk: a plate of thick roots at one end, one bare branch. Lies along y"""
    M = Model(29); r = M.rnd; M.M = Matrix.Translation((0, 0, .14))
    side = ['#a4907a', '#94806b']
    P = [(-2.9, .05, .0, .26), (-1.6, .08, .05, .34), (.2, -.03, .06, .42), (1.5, 0, .05, .54), (2.2, 0, .04, .8)]
    M.loft([[(x + q * math.cos(TAU * j / 8), y, z + q * .95 * math.sin(TAU * j / 8)) for j in range(8)] for y, x, z, q in P], lambda i, j: side[j % 2])
    M.beam([(.05, -2.88, 0), (.05, -2.93, 0)], .23, '#d8bf98', n=8)
    for k, l in enumerate((1.0, .8, 1.15, .9, 1.1, .75, .9)):
        a = TAU * k / 7 + .35; u, v = math.cos(a), math.sin(a)
        M.beam([(.4 * u, 2.0, .4 * v), (.8 * u, 2.4, .78 * v), ((.8 + l * .5) * u, 2.55, (.78 + l * .5) * v), ((.85 + l) * u, 2.95, (.82 + l * .9) * v)], .24, side[k % 2], n=5, end=.06)
    M.chunk(0, 2.36, 0, .72, .26, .7, '#6b5847', n=12)
    M.beam([(0, -.5, .25), (.35, -.75, .95), (.3, -1.1, 1.5)], .17, side[0], n=5, end=.05); M.beam([(.34, -.72, .9), (.85, -.6, 1.25)], .1, side[1], n=4, end=.03)
    M.chunk(-.05, .85, .5, .34, .62, .12, 'moss', n=10)
    return M.finish('driftwood', shade=.5, reach=.6, wet=(-.05, .3))


def strap(M, P, w, c0, c1, seg):
    """a blade of kelp: thick in the middle, wavy, along the points"""
    R = []
    n = len(P)
    for i, p in enumerate(P):
        t = i / (n - 1); p = Vector(p)
        d = (Vector(P[min(i + 1, n - 1)]) - Vector(P[max(i - 1, 0)])).normalized(); s = Vector((d.y, -d.x, 0)).normalized()
        q = w * math.sin(math.pi * (.1 + .86 * t)) ** .7 * (1.18 if i % 2 else .84)
        z = .035 * (1 if i % 2 else -1)
        R.append([p - s * q + Vector((0, 0, z)), p + Vector((0, 0, .07)), p + s * q - Vector((0, 0, z))])
    M.loft(R, lambda i, j: c1 if i > n - 4 else c0 if j != 1 else seg)


def kelp():
    """torn loose: six broad straps that trail side by side, each with a row of round bladders"""
    M = Model(30); r = M.rnd
    for k, (o, l) in enumerate(((-.9, 3.2), (.4, 5.4), (-.5, 4.6), (.9, 5.8), (-1.3, 4.2), (.1, 3.6))):
        x0 = (k - 2.5) * .42; y0 = 2.4 + o
        P = [(x0 * (1 + .1 * math.sin(i)) + .55 * math.sin((y0 - l * i / 8) * 1.0 + .5), y0 - l * i / 8, .1 + .02 * (k % 2)) for i in range(9)]
        R = []
        for i, p in enumerate(P):
            t = i / 8; p = Vector(p); d = (Vector(P[min(i + 1, 8)]) - Vector(P[max(i - 1, 0)])).normalized(); s = Vector((d.y, -d.x, 0)).normalized()
            q = .22 * math.sin(math.pi * (.12 + .82 * t)) ** .6
            R.append([p - s * q, p + Vector((0, 0, .07)), p + s * q])
        M.loft(R, lambda i, j, k=k: ['#4a5524', '#525e27', '#5b682a', '#64712c', '#6e7a2f', '#7b8433', '#8b9039', '#9c9b42'][i])
        for i in (2, 4, 6):
            M.chunk(P[i][0] + .1 * (-1) ** (i // 2), P[i][1], .19, .1, .15, .09, '#a3a046', n=9, sq=1)
    return M.finish('kelp', shade=.35, reach=.35, wet=None, rise=(.9, 1.12))


def kelpblade():
    """one blade of a kelp field, five metres; the field has hundreds"""
    M = Model(31)
    P = [(.38 * math.sin(t * 5), 2.5 - 5 * t, 0) for t in [i / 4 for i in range(5)]]
    R = []
    for i, p in enumerate(P):
        t = i / 4; q = .23 * math.sin(math.pi * (.1 + .86 * t)) ** .7 * (1.15 if i % 2 else .85); p = Vector(p)
        R.append([p + Vector((-q, 0, .02 * (-1) ** i)), p + Vector((0, 0, .06)), p + Vector((q, 0, -.02 * (-1) ** i))])
    M.loft(R, lambda i, j: ['#3a461d', '#525c24', '#6e732d', '#948f3c'][i], caps=False)
    for i in (2,):
        with M.at(P[i][0] + .15 * (-1) ** i, P[i][1], .06): M.beam([(0, -.16, 0), (0, 0, .02), (0, .16, 0)], .1, '#a89a45', n=3, end=.03)
    return M.finish('kelpblade', shade=0, wet=None, rise=(1, 1), rays=8)


def glassfloat():
    """blown glass in a net of thick rope. The glass is dyed in the game, a colour for every sea"""
    M = Model(32); q = .62; C0 = .12
    M.dye = 1
    Z = [-1, -.78, -.3, .22, .62, .88, 1]
    ring = lambda u, n=12: [(q * math.sqrt(max(.004, 1 - u * u)) * math.cos(TAU * j / n), q * math.sqrt(max(.004, 1 - u * u)) * math.sin(TAU * j / n), C0 + q * u) for j in range(n)]
    M.loft([ring(u) for u in Z], lambda i, j: '#ffffff' if i == 3 and j == 7 else ['#8c8c8c', '#969696', '#a2a2a2', '#aeaeae', '#bababa', '#c4c4c4'][i])
    M.dye = 0
    on = lambda u, a, k=1.05: Vector((k * q * math.sqrt(max(0, 1 - u * u)) * math.cos(a), k * q * math.sqrt(max(0, 1 - u * u)) * math.sin(a), C0 + k * q * u))
    c, n = '#cfae76', 6
    for b, (u0, u1) in enumerate(((-.7, .08), (.08, .74))):
        for j in range(n):
            a = TAU * (j + .5 * b) / n
            for s in (-.5, .5): M.beam([on(u0, a), on((u0 + u1) / 2, a + s * .5 * TAU / n, 1.07), on(u1, a + s * TAU / n)], .042, c, n=4)
        for j in range(n):
            with M.at(*on(u1, TAU * (j + .5 * (1 - b)) / n, 1.05), rz=TAU * (j + .5 * (1 - b)) / n): M.chunk(0, 0, 0, .07, .08, .08, '#e0c592', n=8, sq=.8)
    with M.at(0, 0, C0 + q * .74 * 1.05): coil(M, q * math.sqrt(1 - .74 ** 2) * 1.07, 0, .06, '#e0c592', n=10, k=5)
    M.chunk(0, 0, C0 + q * 1.04, .12, .12, .12, '#e0c592', n=10, sq=1)
    return M.finish('glassfloat', shade=.35, reach=.3, wet=None, rise=(.84, 1.12))


def bag():
    """a sailcloth bag that somebody packed in a hurry: a rolled chart sticks out"""
    M = Model(33); N = 12
    R = []
    for i, (z, q) in enumerate([(0, .2), (.05, .3), (.17, .34), (.29, .27), (.37, .12), (.41, .095), (.47, .15), (.52, .2)]):
        f = .06 if i in (1, 2) else .16 if i > 2 else 0
        R.append([(q * (1 + (f if j % 2 else -f)) * math.cos(TAU * j / N) + (.02 if i > 2 else 0), q * (1 + (f if j % 2 else -f)) * math.sin(TAU * j / N), z + (.03 if j % 4 == 0 and i == 7 else 0)) for j in range(N)])
    M.loft(R, lambda i, j: '#7d5a34' if i == 6 and j % 2 else ['#d09c61', '#c08d54', '#dcae76'][(i + j) % 3])
    with M.at(.02): coil(M, .115, .385, .024, 'red', turns=2.1, n=12, drop=.03)
    for s in (-1, 1): M.beam([(.02, -.12, .4), (s * .09 + .02, -.24, .36), (s * .12 + .02, -.29, .22)], .02, 'red', n=3)
    M.beam([(0, .03, .4), (.1, .04, .8)], .055, 'cream', n=7); M.beam([(.098, .04, .79), (.103, .04, .81)], .03, '#a08560', n=6)
    M.beam([(.045, .034, .58), (.055, .034, .62)], .062, 'redD', n=7)
    M.beam([(-.05, .0, .42), (-.12, .0, .66)], .03, 'gold', n=6); M.beam([(-.12, 0, .66), (-.128, 0, .69)], .042, 'gold', n=6)   # and a spyglass
    with M.at(-.12, -.315, .16, rx=-.1, ry=.2):
        M.box(.15, .02, .13, '#6f8a9a', plane=0)
        for x in (-.06, .06):
            for z in (-.05, .05):
                with M.at(x, -.01, z): M.box(.03, .02, .012, 'cream', plane=0)
    return M.finish('bag', shade=.5, reach=.2, wet=None)


def lanternframe():
    """a paper house on a raft: four bowed posts, an eave that turns up. (The paper: 'lantern paper', lit from inside)"""
    M = Model(34)
    for i in range(3):
        with M.at(0, -.32 + i * .32, .0): M.box(1.02, .3, .15, ['wood', 'woodL', 'wood'][i], plane=0)
    for k in range(4):
        with M.at(rz=TAU * k / 4 + TAU / 8): M.beam([(.36, 0, .06), (.46, 0, .32), (.36, 0, .6)], .05, 'dark', up=(0, 1, 0))
    R = []
    for z, c, m, up in ((.56, .54, .42, .12), (.62, .57, .44, .15), (.78, .28, .26, .02), (.98, .1, .1, 0)):
        R.append([(m * a[0] * (1 if 0 in a else c / m), m * a[1] * (1 if 0 in a else c / m), z + (0 if 0 in a else up)) for a in ((1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1))])
    M.loft(R, lambda i, j: 'gold' if i == 0 else 'red')
    M.chunk(0, 0, 1.03, .09, .09, .11, 'gold', n=10, sq=1)
    return M.finish('lanternframe', shade=.45, reach=.3, wet=(-.06, .06))


def lanternpaper():
    M = Model(35)
    R = [[(r * a[0], r * a[1], z) for a in ((1, 0), (.86, .86), (0, 1), (-.86, .86), (-1, 0), (-.86, -.86), (0, -1), (.86, -.86))] for z, r in ((.07, .24), (.2, .3), (.4, .3), (.54, .24))]
    M.loft(R, 'cream')
    return M.finish('lanternpaper', shade=0, wet=None, rays=8, rise=(1, 1))


# ------------------------------------------------------------------ places
def chest(M):
    """an old sea chest, lid thrown open on a heap of gold"""
    M.hull([(x * (.72 if z else .64), y * (.46 if z else .4), z * .58 - .02) for x in (-1, 1) for y in (-1, 1) for z in (0, 1)], 'woodM', plane=.04)
    for x in (-.52, .52):
        with M.at(x, 0, .28): M.box(.17, .98, .64, 'gold', plane=.02)
    for x in (-.24, .24):
        for z in (.2, .4):
            with M.at(0, -.43 - (.012 if z > .3 else 0), z): M.box(.84, .05, .03, 'dark', plane=0)
    M.chunk(0, -.02, .58, .6, .36, .22, '#ffd25a', n=18, sq=.8, k=1.15)
    for x, y, z in ((-.25, -.25, .7), (.2, -.2, .78), (.0, .05, .82), (.42, -.12, .68)):
        with M.at(x, y, z, rx=.5, ry=x): M.turned([(-.03, .11), (.03, .11)], 8, '#ffe08a')
    with M.at(0, .43, .6, rx=-1.0):
        n = 6
        arc = lambda x, r: [(x, -.43 + r * math.cos(math.pi * j / n), r * .8 * math.sin(math.pi * j / n)) for j in range(n + 1)]
        M.loft([arc(x, .45) for x in (-.72, .72)], 'wood')
        for x in (-.52, .52): M.loft([arc(x + q, .5) for q in (-.085, .085)], 'gold')
        with M.at(0, -.9, .04): M.box(.28, .1, .3, 'iron', plane=.03)


def sandbar():
    """what the ebb leaves: long ripples, a dark wet edge, the chest, and a spade somebody forgot"""
    M = Model(36); r = M.rnd
    A, B_ = 12.0, 5.6
    def h(x, y):
        q = math.hypot(x / A, y / (B_ * (1 + .12 * math.sin(x * .5))))
        z = -1.2 + 2.8 * (1 - q ** 2.2) if q < 1 else -1.2
        return z + .1 * math.cos(TAU * (y + .5 * math.sin(x * .45)) / 1.5) * min(1, max(0, (1 - q) * 4))
    # rows along the ripples: a crest, a trough, a crest: no fan from the middle
    b = bmesh.new(); rows = []
    ny, nx = 15, 13
    for i in range(ny + 1):
        y0 = -B_ * 1.1 + 2.2 * B_ * i / ny; row = []
        for k in range(nx + 1):
            u = -1 + 2 * k / nx
            y = y0 - .5 * math.sin(u * A * .45) * (1 - (i / ny * 2 - 1) ** 2)
            half = A * math.sqrt(max(.02, 1 - (y0 / (B_ * 1.13)) ** 2))
            x = u * half
            row.append(b.verts.new((x, y, h(x, y))))
        rows.append(row)
    for a, c in zip(rows, rows[1:]):
        for k in range(nx): b.faces.new((a[k], a[k + 1], c[k + 1], c[k]))
    def col(f, i):
        z = f.calc_center_median().z
        if z < .55: return '#a1865a'
        if z < .85: return '#c0a56c'
        return '#e0cd9a' if f.normal.y < 0 else '#ccb57e'
    bmesh.ops.triangulate(b, faces=b.faces); M._add(b, col)
    with M.at(0, .1, 1.52, rz=.35, ry=-.08, s=1.25): chest(M)
    M.chunk(2.5, -.9, 1.35, .75, .55, .4, '#dcc793', n=12)
    with M.at(1.7, -.7, 1.95, ry=.32, rx=.1, s=1.35):
        rod(M, (0, 0, -.1), (0, 0, .95), .06, 'woodL', n=6); M.beam([(-.2, 0, .98), (.2, 0, .98)], .06, 'dark', n=5)
        M.hull([(-.22, -.03, 0), (.22, -.03, 0), (-.22, .04, 0), (.22, .04, 0), (-.2, 0, -.4), (.2, 0, -.4), (0, 0, -.62)], 'iron')
    for x, y, s in ((-5.5, 1.2, 1.1), (5.6, -1.3, .9), (-2.6, -2.7, .8)): M.chunk(x, y, h(x, y) + .04, s, s * .5, .16, 'moss', n=10)
    with M.at(-3.4, -1.0, h(-3.4, -1.0) + .08, rz=.3):
        for k in range(5): M.beam([(0, 0, .04), (.5 * math.cos(TAU * k / 5), .5 * math.sin(TAU * k / 5), 0)], .15, ORANGE, n=4, end=.05)
    return M.finish('sandbar', shade=.5, reach=.9, wet=(.5, .95), rise=(.95, 1.05))


def deck():
    """a piece of a quay, remembered. Pip stands in the middle; the sea took one plank"""
    M = Model(37); r = M.rnd
    for k in range(8):
        if k == 6: continue
        with M.at(-2.2 + k * .63, r.uniform(-.1, .1), .06 + r.uniform(-.015, .02), rz=r.uniform(-.03, .03), rx=r.uniform(-.01, .01)): M.box(.59, 3.5 + r.uniform(-.25, .25), .17, ['wood', 'woodL', 'woodM', '#a87345'][(k * 3) % 4], plane=.035)
    with M.at(-2.2 + 6 * .63, 1.25, .05, rz=.06): M.box(.55, 1.0, .16, 'woodM', plane=.03)
    for a in range(3): M.beam([(1.42 + .15 * a, .8, .05), (1.4 + .16 * a, .5 - .14 * (a % 2), .04)], .06, '#d9ae78', n=3, end=.01)
    for y in (-1.25, 1.25):
        with M.at(0, y, -.13, ry=.008): M.box(5.2, .24, .22, 'dark', plane=.03)
    for x, y, h, a, b in ((-2.35, -1.62, 1.0, .05, -.04), (2.3, -1.6, .72, -.09, .03), (-2.3, 1.62, .8, -.03, .06), (2.35, 1.6, 1.25, .07, .02)):
        with M.at(x, y, 0, ry=a, rx=b):
            M.beam([(0, 0, -2.2), (0, 0, h)], .19, 'woodM', n=7, end=.165)
            M.turned([(h - .03, .19), (h + .04, .19), (h + .1, .1)], 7, '#d3c8b4')
            M.turned([(-.62, .215), (-.42, .21)], 7, 'moss')
            if h > .9:
                for q in range(2): coil(M, .2, .42 + .09 * q, .05, 'rope', n=8)
    # the rope sags from one post to the next and ends in the water
    cord(M, [(-2.3, -1.6, .5), (-1.2, -1.78, .3), (0, -1.86, .22), (1.2, -1.8, .3), (2.25, -1.6, .5)], .05)
    cord(M, [(2.3, 1.6, .46), (2.62, 1.3, .1), (2.66, 1.1, -.5), (2.7, 1.1, -1.2)], .05)
    # small boots, side by side; she always went barefoot
    for s in (0, 1):
        with M.at(-1.75 + .27 * s, 1.05 + .05 * s, .15, rz=.2 + .15 * s):
            M.turned([(0, .1), (.05, .105), (.3, .095), (.34, .11), (.37, .1)], 7, 'red')
            M.hull([(-.09, 0, 0), (.09, 0, 0), (-.09, -.2, 0), (.09, -.2, 0), (-.07, -.22, .08), (.07, -.22, .08), (-.09, 0, .15), (.09, 0, .15)], 'red', plane=.015)
    return M.finish('deck', shade=.55, reach=.7, wet=(-.55, -.1))


def lamppost():
    """a light where there is no lighthouse: timber on a foot of stone, a lamp room of iron. z = 0 is the flame, the ground is 10 to 13 m lower"""
    M = Model(38)
    for v, (z, q) in enumerate(((-13.8, 1.6), (-12.1, 1.42), (-10.4, 1.24))):
        n = 8; hh = 1.7
        R = [[(k * q * math.cos(TAU * (j + .5 * (v % 2)) / n), k * q * math.sin(TAU * (j + .5 * (v % 2)) / n), z + t) for j in range(n)] for t, k in ((-hh / 2, .95), (-hh / 2 + .12, 1.02), (hh / 2 - .12, 1.0), (hh / 2, .92))]
        M.loft(R, lambda i, j, v=v: ['stoneD', 'stone', 'stoneL'][v])
    M.beam([(0, 0, -9.7), (.1, 0, -6), (.0, 0, -1.2)], .5, 'dark', n=6, end=.34)
    for k in range(3):
        with M.at(rz=TAU * k / 3 + .3):
            M.beam([(.95, 0, -9.5), (.26, 0, -6.8)], .19, 'woodM', n=4, up=(0, 1, 0)); M.beam([(1.15, 0, -1.3), (.26, 0, -2.7)], .14, 'woodM', n=4, up=(0, 1, 0))
    M.turned([(-6.9, .5), (-6.55, .49)], 6, 'iron'); M.turned([(-4.1, .46), (-3.75, .45)], 6, 'iron')
    M.M = Matrix.Scale(1.3, 4)
    M.turned([(-1.16, .55), (-1.02, 1.18), (-.84, 1.2), (-.8, 1.05)], 8, 'woodM')
    for k in range(8):
        with M.at(rz=TAU * (k + .5) / 8): rod(M, (1.06, 0, -.86), (1.08, 0, -.34), .06, 'iron', n=4)
    M.ring(1.03, -.33, .1, .1, 8, 'iron', turn=TAU / 16)
    M.turned([(-.84, .74), (-.7, .74), (-.66, .62)], 6, 'iron')
    for k in range(6):
        with M.at(rz=TAU * k / 6): rod(M, (.63, 0, -.75), (.63, 0, .72), .075, 'iron', n=4)
    M.turned([(.68, .68), (.74, 1.0), (.86, 1.02), (1.2, .56), (1.62, .16)], 8, 'red')
    M.chunk(0, 0, 1.72, .18, .18, .2, 'gold', n=12, sq=1)
    return M.finish('lamppost', shade=.5, reach=.8, wet=(-14.6, -13.2), rise=(.88, 1.08))


def lampglass():
    M = Model(39); M.M = Matrix.Scale(1.3, 4)
    M.turned([(-.7, .54), (0, .57), (.7, .54)], 6, 'cream')
    return M.finish('lampglass', shade=0, wet=None, rays=8, rise=(1, 1))


def reef(kind, ice=False):
    """the teeth of a reef: a row of broken points, all leaning one way, a wet black foot. The water stands at z = 0.5"""
    def f():
        M = Model(40 + kind + 5 * ice); r = M.rnd
        dk, md, top = ('#7fb2c6', '#a9cfdd', '#e4f1f6') if ice else ('#33363a', '#6a6f6c', '#a09c8c')
        st = lambda f, i: dk if f.calc_center_median().z < .75 else top if f.normal.z > .5 else md
        L = [[(-1.5, .1, .6, 1.5), (-.4, -.15, .8, 2.3), (.75, .1, .65, 1.75), (1.6, -.2, .5, 1.2), (.2, .9, .55, 1.35)], [(-1.1, -.2, .7, 1.8), (.2, .1, .85, 2.5), (1.35, -.1, .55, 1.4), (-.4, .95, .5, 1.25)], [(-1.6, 0, .5, 1.25), (-.7, .1, .7, 1.95), (.45, -.2, .6, 1.5), (1.3, .2, .75, 2.2), (.3, .95, .5, 1.2)]][kind]
        for x, y, w, h in L:
            lean = .34 * h; n = 5; a0 = r.uniform(0, 1); P = []
            for j in range(n):
                a = TAU * j / n + a0 + r.uniform(-.15, .15); c, s = math.cos(a), math.sin(a)
                P += [(x + 1.35 * w * c, y + 1.35 * w * s, -1.5), (x + w * c, y + w * s, .5), (x + lean * .5 + .62 * w * c, y + .62 * w * s, .5 + (h - .5) * .55)]
            P += [(x + lean - .1, y - .05, h), (x + lean + .13, y + .07, h - .16)]
            M.hull(P, st, plane=.06)
        if not ice:
            for x, y in ((-1.0, -.8), (.9, -.75), (.2, 1.5)): M.chunk(x, y, .55, .55, .34, .22, 'moss', n=10)
        return M.finish('reef', shade=.55, reach=.8, wet=(.45, .8))
    return f


# ------------------------------------------------------------------ Pip's things, seen very close
def stitches(M, P, w=.014, l=.05, col='cream', nrm=(0, 0, 1)):
    """a row of little stitches along points, each a hair crooked"""
    for i, p in enumerate(P):
        a, b = Vector(P[max(0, i - 1)]), Vector(P[min(len(P) - 1, i + 1)])
        d = (b - a).normalized(); s = d.cross(Vector(nrm)).normalized()
        s = (s + d * M.rnd.uniform(-.3, .3)).normalized() * l / 2
        M.beam([Vector(p) - s, Vector(p) + s], w, col, n=3)


def letter(M, L, w, col, n=3, d=(0, 0, 0)):
    for a, b in L: M.beam([Vector(a) - Vector(d), Vector(b) - Vector(d)], w, col, n=n)


def toyboat():
    """cut from one block with a pocket knife. Her sail is a corner of his; the sailor is a clothes-peg in a yellow coat"""
    M = Model(50)
    B = [(-.72, .2, .2, .34), (-.6, .26, .1, .32), (-.3, .32, .02, .3), (.05, .33, 0, .31), (.35, .26, .03, .35), (.58, .13, .12, .42), (.72, .025, .26, .49)]   # y, half beam, keel, rail
    def sec(y, b, k, s, q=1.0): return [(-b * q, y, s), (-b * .93 * q, y, k + (s - k) * .52), (-b * .45, y, k + .03), (0, y, k - .03), (b * .45, y, k + .03), (b * .93 * q, y, k + (s - k) * .52), (b * q, y, s)]
    M.loft([sec(*q) + [(q[1] * .7, q[0] * .97, q[3]), (-q[1] * .7, q[0] * .97, q[3])] for q in B], lambda i, j: 'blueD' if j in (2, 3) else 'cream' if j in (0, 5) else 'blue' if j in (1, 4) else 'woodL')
    # rail left bare, with knife marks; the well
    for s in (-1, 1):
        M.beam([(s * q[1] * .9, q[0], q[3] + .015) for q in B], .04, 'woodL', n=4, end=.03)
        for y in (-.45, -.12, .2):
            with M.at(s * .335, y, .245, rz=0): M.box(.02, .1, .02, 'wood', plane=0)
    M.hull([(x * w, y, .315) for x in (-1, 1) for y, w in ((-.52, .15), (-.3, .19), (.15, .17))] + [(0, -.2, .3)], 'dark')
    with M.at(0, -.1, .33): M.box(.46, .1, .035, 'woodL', plane=.01)
    with M.at(0, -.77, .22, rx=.1): M.box(.05, .1, .3, 'woodM', plane=.012)
    # mast and spars, a little out of true
    M.beam([(0, .08, .1), (.02, .07, .8), (.05, .04, 1.42)], .034, 'woodM', n=6, end=.024)
    M.beam([(.02, .05, .47), (.16, -.56, .5)], .024, 'woodM', n=5)
    # the sail: cloth with a belly, a patch, and a P in red wool
    def cl(u, v):
        x = .03 + .22 * math.sin(math.pi * min(1, u * .9 + .1)) * (1 - v) ** .6 * u + .03 * v
        return Vector((x, .035 - .62 * u * (1 - v) ** .9, .52 + .84 * v))
    R = []
    U = [0, .33, .66, 1]
    for v in (0, .25, .5, .75, 1): R.append([cl(u, v) + Vector((.012, 0, 0)) for u in U] + [cl(u, v) - Vector((.012, 0, 0)) for u in U[::-1]])
    M.loft(R, lambda i, j: '#8fa7b0' if i == 2 and j in (1, 5) else ['sail', '#f2e9d2'][(i + min(j, 6 - j)) % 2])
    for s in (1, -1):
        q = lambda u, v, m=0: cl(.92 - u if s > 0 and not m else u, v) + Vector((s * .022, 0, 0))   # (readable from both sides)
        letter(M, [(q(.3, .06), q(.32, .44)), (q(.32, .44), q(.62, .4)), (q(.62, .4), q(.62, .26)), (q(.62, .26), q(.31, .24))], .02, 'red')
    pennant(M, .05, .03, 1.36, .34, .15, 'red')
    M.beam([(.0, .7, .5), (.03, .06, 1.24)], .01, 'ropeD', n=3); M.beam([(-.0, -.7, .36), (.05, .04, 1.26)], .01, 'ropeD', n=3)
    # the skipper
    with M.at(-.07, -.3, .33, rz=.25):
        M.turned([(0, .06), (.03, .075), (.17, .062), (.2, .035)], 7, 'gold'); M.turned([(.19, .05), (.24, .062), (.3, .052), (.33, .02)], 7, '#e0b48a')
        M.turned([(.295, .07), (.315, .068), (.36, .045)], 7, 'navy')
        for s in (-1, 1):
            with M.at(s * .024, .057, .262): M.box(.012, .012, .014, 'ink', plane=0)
        with M.at(0, .055, .225): M.box(.06, .03, .035, '#b9b2a6', plane=.006)
        for s in (-1, 1): M.beam([(s * .06, 0, .16), (s * .1, .06, .09)], .022, 'gold', n=4)
    # the string he pulled her by, with a cork
    cord(M, [(0, .74, .46), (.06, .86, .22), (.02, .8, .06), (-.14, .72, .02)], .014)
    M.beam([(-.12, .73, .02), (-.2, .69, .02)], .04, '#c79a66', n=6)
    return M.finish('toyboat', shade=.5, reach=.22, wet=(-.05, .16), rise=(.88, 1.1))


def bell():
    """the ship's own small bell, polished by hands; a red ribbon"""
    M = Model(51); N = 14
    with M.at(0, 0, .74, ry=.2, s=.43):
        M.turned([(-1.76, 1.0), (-1.7, 1.14), (-1.58, 1.16), (-1.44, 1.02)], N, '#f0c355')
        M.turned([(-1.46, 1.0), (-1.15, .78), (-.8, .66), (-.35, .57), (-.08, .44), (.08, .2)], N, lambda i, j: ['#d9a63a', '#dfac40', '#e4b246', '#e8b84c', '#ecbf55'][i])
        M.turned([(-1.75, .99), (-1.2, .72), (-.9, .55)], N, '#6b4d1e', caps=False)
        M.ring(.6, -.62, .07, .1, N, '#f7d479')
        M.chunk(.16, 0, -1.84, .22, .22, .22, 'iron', n=12, sq=1)
        M.beam([(-.17, 0, .02), (-.22, 0, .34), (0, 0, .52), (.22, 0, .34), (.17, 0, .02)], .1, '#c8952f', n=6, up=(0, 1, 0))
        for f in (-1, 1):     # the bow, on both sides
            with M.at(0, f * .24, .16):
                for s in (-1, 1):
                    M.hull([(0, 0, .06), (0, 0, -.06), (s * .5, 0, .3), (s * .62, 0, .02), (s * .46, 0, -.2), (s * .36, f * .16, .06)], 'red', plane=.02)
                    M.hull([(0, 0, 0), (s * .08, f * .2, 0), (s * .16, f * .58, -.8), (s * .44, f * .54, -.7), (s * .3, f * .66, -.76), (s * .16, f * .1, -.06)], 'redD', plane=.015)
                with M.at(0, f * .06, 0): M.box(.22, .2, .22, 'red', plane=.05)
    return M.finish('bell', shade=.42, reach=.22, wet=None, rise=(.9, 1.1))


def mitten():
    """a child's mitten: one plain red shape with a thumb, a fat ribbed cuff, and a patch in the captain's blue. Lies flat, fingers to +y"""
    M = Model(52)
    # drawn as an outline, then puffed up
    O = [(-.2, -.24), (-.29, -.02), (-.31, .2), (-.24, .42), (-.08, .56), (.1, .55), (.23, .42), (.26, .22), (.25, .02)]
    T = [(.44, .16), (.6, .26), (.72, .2), (.7, .05), (.52, -.12), (.32, -.22), (.2, -.24)]
    P = O + T; n = len(P); m = Vector((.03, .1))
    def lay(k, z): return [(m.x + (x - m.x) * k, m.y + (y - m.y) * k, z) for x, y in P]
    M.loft([lay(.86, .04), lay(1.0, .12), lay(1.0, .19), lay(.88, .27)], 'red', caps=False)
    b = bmesh.new()      # back and palm: two pillows
    for z0, z1 in ((.27, .33), (.04, .02)):
        V = [b.verts.new(p) for p in lay(.88 if z0 > .1 else .86, z0)]; c0 = b.verts.new((-.02, .14, z1)); c1 = b.verts.new((.52, .06, z1 - .02))
        th = set(range(9, 15))
        for j in range(n):
            k = (j + 1) % n; b.faces.new((V[j], V[k], c1 if j in th and k in th else c0))
        b.faces.new((V[9], c1, c0)); b.faces.new((V[14], c0, c1))
    M._add(b, '#cb4834')
    C = 14; R = []
    for y, w, d in ((-.2, .2, .13), (-.22, .28, .19), (-.44, .3, .2), (-.48, .26, .17)): R.append([(w * (1.06 if j % 2 else .95) * math.cos(TAU * j / C), y, .17 + d * (1.06 if j % 2 else .95) * math.sin(TAU * j / C)) for j in range(C)])
    M.loft(R, 'cream', caps=False)
    M.loft([[(w * math.cos(TAU * j / C), y, .17 + w * .64 * math.sin(TAU * j / C)) for j in range(C)] for y, w in ((-.48, .25), (-.3, .2))], '#5a2018')
    with M.at(-.04, .16, .322, rz=.25):
        M.box(.24, .24, .04, '#3f6a96', plane=.008)
        for a, bb in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            for q in (-.07, .07):
                with M.at(a * .12 + (0 if a else q), bb * .12 + (q if a else 0), .012): M.box(.06 if a else .018, .018 if a else .06, .022, 'cream', plane=0)
    return M.finish('mitten', shade=.42, reach=.16, wet=None, rise=(.84, 1.1))


def slate():
    """7 + 5 = 12, a boat under the sum, and a corner that broke off"""
    M = Model(53); y = .182
    M.hull([(-.47, -.32, .1), (.36, -.32, .1), (.47, -.2, .1), (.47, .32, .1), (-.47, .32, .1), (-.47, -.32, .17), (.36, -.32, .17), (.47, -.2, .17), (.47, .32, .17), (-.47, .32, .17)], '#3b4350', plane=.01)
    M.hull([(.39, -.31, .1), (.47, -.31, .1), (.47, -.24, .1), (.39, -.31, .13), (.47, -.31, .13), (.47, -.24, .13)], '#59616c')
    for s in (-1, 1):
        with M.at(0, s * .37, .145, rz=.01 * s): M.box(1.2, .135, .15, 'woodL' if s > 0 else 'wood', plane=.026)
        with M.at(s * .53, 0, .14): M.box(.135, .66, .13, 'woodM' if s > 0 else 'wood', plane=.024)
        for q in (-1, 1):
            with M.at(s * .53, q * .37, .222): M.turned([(-.01, .03), (.012, .024)], 6, 'dark')
    S = [((-.38, -.16, -.24, -.16), (-.24, -.16, -.32, .04)), ((-.17, -.06, -.05, -.06), (-.11, -.12, -.11, .0)), ((.14, -.16, .03, -.16), (.03, -.16, .03, -.07), (.03, -.07, .13, -.05), (.13, -.05, .11, .04), (.11, .04, .02, .04)), ((.2, -.09, .3, -.09), (.2, -.03, .3, -.03)),
         ((-.38, .1, -.38, .24),), ((-.31, .11, -.22, .11), (-.22, .11, -.22, .16), (-.22, .16, -.31, .24), (-.31, .24, -.21, .24))]
    for L in S:
        for a, b, c, d in L: M.beam([(a, -b, y), (c, -d, y)], .02, 'cream', n=3)
    # the boat she drew when the sum was done
    for a, b, c, d in ((.0, .21, .3, .21), (.0, .21, .06, .27), (.06, .27, .26, .27), (.26, .27, .3, .21), (.14, .21, .14, .07), (.14, .07, .26, .18), (.26, .18, .14, .18)): M.beam([(a, -b, y), (c, -d, y)], .014, '#dcd6c6', n=3)
    # P, cut into the frame
    letter(M, [((-.04, .345, .222), (-.04, .4, .222)), ((-.04, .4, .222), (.0, .395, .222)), ((.0, .395, .222), (.0, .37, .222)), ((.0, .37, .222), (-.04, .368, .222))], .008, 'dark')
    # chalk on a string
    cord(M, [(.53, -.36, .2), (.62, -.42, .16), (.6, -.5, .1), (.44, -.52, .09)], .012)
    M.beam([(.46, -.52, .1), (.3, -.5, .1)], .03, 'cream', n=6)
    M.beam([(.37, -.51, .1), (.4, -.513, .1)], .036, '#a08560', n=6)
    return M.finish('slate', shade=.4, reach=.12, wet=None, rise=(.88, 1.08))


def rabbit():
    """sewn from sailcloth, one ear up and one chewed flat; button eyes that don't match, a blue patch, his red scarf. Looks to +y"""
    M = Model(54); r = M.rnd; N = 10
    S, SD, SL = '#eadfc4', '#d3c39c', '#f3ead4'
    c = lambda i, j: S
    def body(P, n=N, y=0): return [[(w * math.cos(TAU * j / n), y + e + d * math.sin(TAU * j / n), z) for j in range(n)] for z, w, d, e in P]
    M.loft(body([(0, .16, .13, 0), (.03, .23, .2, 0), (.13, .275, .235, .015), (.26, .235, .21, .01), (.38, .16, .15, 0), (.46, .1, .1, 0)]), c)
    # head: wide in the cheeks, a snout
    M.loft(body([(.45, .09, .1, .01), (.5, .17, .15, .02), (.6, .2, .175, .03), (.7, .185, .16, .02), (.79, .12, .11, 0), (.83, .04, .04, 0)]), c)
    M.chunk(0, .18, .585, .1, .075, .075, SL, n=12, sq=.8)
    # face
    for x, z, q, col in ((-.088, .665, .032, '#2b2624'), (.09, .67, .036, '#4f7396')):
        with M.at(x, .172, z, rx=-math.pi / 2 - .12, rz=-x * 3):
            M.turned([(-.02, q), (.012, q * 1.02), (.022, q * .8)], 8, col)
            for s in (-1, 1):
                with M.at(s * q * .3, 0, .022): M.turned([(-.004, q * .17), (.006, q * .15)], 5, 'cream' if col == '#2b2624' else '#22303f')   # (two holes: a cross would make him look dead)
    M.hull([(-.028, .245, .63), (.028, .245, .63), (0, .262, .595), (-.02, .26, .625), (.02, .26, .625), (0, .23, .61)], '#b8655c')
    letter(M, [((0, .255, .6), (0, .252, .565)), ((0, .252, .565), (-.04, .24, .545)), ((0, .252, .565), (.045, .24, .55))], .007, '#6b4830')
    # seam down the middle, crooked
    stitches(M, [(.01 * (-1) ** k, .2 + .03 * math.sin(k * .9), .06 + .045 * k) for k in range(6)], .008, .045, '#a8875a', (0, 1, 0))
    # ears: one up with a wire still in it, one flat
    def ear(P, w0, w1, t):
        R = []
        for i, p in enumerate(P):
            p = Vector(p); u = i / (len(P) - 1); d = (Vector(P[min(i + 1, len(P) - 1)]) - Vector(P[max(i - 1, 0)])).normalized(); s = d.cross(Vector((0, 1, 0))).normalized()
            w = (w0 + (w1 - w0) * u) * (1 + .55 * math.sin(math.pi * u))
            f = Vector((0, 1, 0)) * t
            R.append([p - s * w - f * .3, p - s * w * .55 + f, p + s * w * .55 + f, p + s * w - f * .3, p + s * w * .5 - f, p - s * w * .5 - f])
        M.loft(R, lambda i, j: '#dba79a' if j == 1 and 0 < i < len(P) - 1 else S)
    ear([(-.08, 0, .77), (-.11, -.01, .92), (-.13, .0, 1.06), (-.115, .03, 1.2), (-.09, .05, 1.28)], .05, .028, .026)
    ear([(.08, 0, .77), (.15, .0, .9), (.25, .02, .94), (.33, .05, .84), (.36, .07, .73)], .05, .036, .02)
    # arms, one of them losing its stuffing; legs stuck out
    M.beam([(-.17, .02, .39), (-.27, .1, .28), (-.29, .2, .2)], .075, c, n=7, end=.06)
    M.beam([(.17, .02, .39), (.29, .08, .3), (.33, .16, .24)], .075, c, n=7, end=.05)
    for q in range(3): M.chunk(.345 + .02 * q, .19 + .012 * q, .225 + .03 * (q % 2), .035, .035, .03, '#fbf6ea', n=7)
    for s in (-1, 1):
        M.beam([(s * .13, .08, .075), (s * .17, .26, .07), (s * .19, .4, .075)], .085, c, n=7, end=.08)
        with M.at(s * .193, .42, .1, rx=-.15, rz=-s * .15): M.chunk(0, 0, 0, .085, .05, .12, SL if s > 0 else S, n=12, sq=.75)
        stitches(M, [(s * .19 + q, .474, .1) for q in (-.035, 0, .035)], .007, .06, '#a8875a', (0, 1, 0))
    with M.at(0, -.22, .12): M.chunk(0, 0, 0, .075, .065, .07, '#fbf6ea', n=11, sq=.85)
    # the patch: a square of the captain's old blue shirt
    with M.at(-.12, .205, .19, rx=.1, rz=.5):
        M.box(.14, .022, .14, '#4f7396', plane=0)
        for a, b in ((-1, 0), (1, 0), (0, -1), (0, 1)): stitches(M, [(a * .07 + (0 if a else q), .014, b * .07 + (q if a else 0)) for q in (-.04, .0, .04)], .007, .035, 'cream', (0, 1, 0))
    # scarf
    M.turned([(.4, .145), (.425, .175), (.475, .175), (.5, .135)], 10, lambda i, j: 'red' if j % 3 else 'redD')
    M.beam([(.1, .13, .45), (.15, .22, .36), (.13, .25, .2)], .05, 'red', n=4, end=.065)
    M.beam([(.08, .14, .45), (.05, .23, .38), (.03, .25, .29)], .045, 'redD', n=4, end=.055)
    with M.at(.09, .165, .45): M.box(.085, .06, .08, 'red', plane=.015)
    return M.finish('rabbit', shade=.5, reach=.2, wet=None, rise=(.84, 1.12))


def souwester():
    """hers, two sizes too big when she got it: long behind, turned up in front, her name inside. Back to -y"""
    M = Model(55); N = 14
    Y, YD, YL = '#e8b13c', '#d0952c', '#f6cb62'
    def ring(z, w, f, b, up=0, sag=0):
        L = []
        for j in range(N):
            a = TAU * j / N; s, c = math.cos(a), math.sin(a)
            y = c * (f if c > 0 else b)
            L.append((s * w, y, z + (up * max(0, c) ** 1.6) - sag * max(0, -c) ** 1.5 - .02 * abs(s)))
        return L
    # brim: under, edge, top, then the crown in six gores
    R = [ring(.1, .33, .33, .38), ring(.05, .47, .44, .72, .16, .03), ring(.035, .59, .5, .98, .34, .05), ring(.065, .605, .505, 1.0, .35, .05), ring(.085, .48, .44, .74, .2, .02), ring(.12, .355, .36, .41, .02), ring(.3, .345, .35, .385), ring(.43, .29, .295, .32), ring(.53, .17, .175, .19), ring(.565, .05, .05, .055)]
    M.loft(R, lambda i, j: '#7d5424' if i < 1 else '#a8762a' if i == 1 else YL if i == 2 else Y, caps=True)
    # the seams stand up a little
    for k in range(6):
        a = TAU * k / 6 + .26; s, c = math.cos(a), math.sin(a)
        M.beam([(w * s * 1.015, (f if c > 0 else b) * c * 1.015, z) for z, w, f, b in ((.13, .355, .36, .41), (.3, .345, .35, .385), (.43, .29, .295, .32), (.53, .17, .175, .19), (.57, .04, .04, .045))], .017, YL, n=3)
    M.turned([(.55, .05), (.575, .06), (.6, .03)], 7, YD)
    # a band, a brass eye on both sides, a patch where it tore on a nail
    M.loft([ring(.13, .365, .37, .42), ring(.145, .38, .385, .435), ring(.2, .378, .383, .43), ring(.215, .36, .365, .41)], 'navy', caps=False)
    for s in (-1, 1):
        with M.at(s * .37, .06, .25, ry=s * 1.45): M.ring(.02, 0, .02, .02, 7, 'gold')
    with M.at(.2, -.7, .062, rz=.5, rx=.03):
        M.box(.2, .16, .03, '#c98a34', plane=.006)
        for q in (-.06, 0, .06):
            for t in (-1, 1):
                with M.at(q, t * .08, .012): M.box(.012, .05, .016, 'cream', plane=0)
    # strap: down one side, loose, with a wooden toggle
    M.beam([(-.36, .08, .12), (-.5, -.06, -.03), (-.46, -.36, -.07), (-.2, -.52, -.09), (.1, -.42, -.09)], .024, 'navy', n=4)
    M.beam([(.06, -.44, -.08), (.18, -.38, -.08)], .035, 'woodL', n=6)
    M.beam([(.36, .08, .12), (.45, .02, -.0), (.44, -.12, -.07)], .024, 'navy', n=4, end=.018)
    # PIP, in ink, on the turned-up front
    f = lambda x, h: (x, .478 + .035 * h / .1 - x * x * .5 , .245 + h)
    for x0, L in ((-.11, ((0, -.05, 0, .05), (0, .05, .05, .04), (.05, .04, .05, .005), (.05, .005, 0, 0))), (0, ((0, -.05, 0, .05),)), (.06, ((0, -.05, 0, .05), (0, .05, .05, .04), (.05, .04, .05, .005), (.05, .005, 0, 0)))):
        for a, b, c, d in L: M.beam([f(-(x0 + a), b), f(-(x0 + c), d)], .011, 'navy', n=3)
    return M.finish('souwester', shade=.42, reach=.25, wet=None, rise=(.86, 1.12))


def farfog():
    M = Model(3); M.M = Matrix.Scale(1.22, 4) @ Matrix.Translation((0, 0, .24))
    M.turned([(-.6, .6), (.05, 1.08), (.14, 1.15), (.44, 1.12), (.84, .72), (.98, .7)], 7, lambda i, j: ['#8a4434', '#b9ab92', '#b9ab92', '#8a4434', 'dark'][i])
    for s in (-1, 1): M.beam([(s * .66, 0, .9), (s * .6, 0, 2.6)], .16, 'dark', n=3)
    M.turned([(1.16, .5), (1.5, .4), (2.2, .16)], 6, '#6f8a6a')
    M.hull([(x, y, 2.5) for x in (-1.12, 1.12) for y in (-.8, .8)] + [(-1.12, 0, 3.05), (1.12, 0, 3.05)], '#7f4a38')
    return M.finish('far', rays=24, wet=(-.1, .28))


def farlantern():
    M = Model(3); M.M = Matrix.Translation((0, 0, .3))
    M.turned([(-.6, .6), (.05, 1.08), (.14, 1.15), (.44, 1.12), (.84, .66), (1.4, .2)], 7, lambda i, j: ['#4a3c5a', '#9a8f6a', '#9a8f6a', '#5a4a6a', '#6b4f45'][i])
    M.M = Matrix()
    M.beam([(-.1, 0, 1.1), (-.12, .03, 1.9), (.02, -.03, 2.9), (-.1, .04, 3.9), (.1, 0, 4.7), (.62, 0, 5.12), (1.05, 0, 4.9), (1.0, 0, 4.5)], .25, '#6b4f45', n=4, up=(0, 1, 0), end=.08)
    with M.at(1.0): M.turned([(2.66, .3), (2.8, .56), (2.86, .46), (3.74, .46), (3.76, .64), (4.0, .4), (4.4, .05)], 6, 'iron')
    return M.finish('far', rays=24, wet=(-.1, .28))


def farbeacon(ice):
    def f():
        M = Model(3)
        c = ['#6f9fb4', '#b9d6e2', '#e6f1f4', '#8d9fae'] if ice else ['#2e2828', '#5a4f4b', '#7a6c64', '#7a7166']
        M.turned([(-2.4, 3.4), (.1, 3.1), (1.0, 2.2), (1.15, 1.3)], 8, lambda i, j: c[i])
        M.turned([(1.1, 1.3), (3.4, .78)], 7, lambda i, j: c[3] if j % 2 else c[1])
        M.turned([(3.4, .5), (3.9, 1.0), (4.5, 1.3)], 8, 'iron'); M.turned([(4.2, .9), (4.42, .8)], 6, 'wood')
        for x, y, q in ((2.1, 1.3, 1.2), (-2.0, -1.5, 1.1)): M.chunk(x, y, -.6, q * 1.2, q * 1.2, 1.3, c[1], n=9)
        return M.finish('far', rays=24, wet=(-.1, .55))
    return f


def reefline():
    """Vane's reefing line, coiled the navy way, a tag on it"""
    M = Model(56)
    for q in range(3):
        with M.at(.02 * (q - 1), .015 * (q % 2), 0): coil(M, .42 - .05 * q, .08 + .115 * q, .075, '#e6d9b8' if q % 2 else '#d3c39c', n=11, k=5)
    M.beam([(.36, 0, .32), (.5, -.12, .24), (.52, -.3, .08), (.3, -.52, .04)], .06, '#e6d9b8', n=5)
    M.beam([(.33, -.49, .045), (.24, -.58, .04)], .075, 'red', n=5)
    for a in (.9, 3.4): 
        with M.at(.38 * math.cos(a), .38 * math.sin(a), .19, rz=a): M.box(.22, .1, .42, 'navy', plane=.02)
    with M.at(-.3, -.3, .36, rz=.6, rx=.1): M.box(.26, .16, .04, 'gold', plane=.012)
    return M.finish('reefline', shade=.5, reach=.2, wet=None)


# ------------------------------------------------------------------
MODELS = {
    'practice buoy': ('prop', practice, 0),
    'royal blue': ('prop', royal('blue', 'blueD'), 0),
    'royal red': ('prop', royal('red', 'redD'), 0),
    'race post': ('prop', racepost, 0),
    'mark buoy': ('prop', markbuoy, 0),
    'fog bell': ('prop', fogbell, 0),
    'cold lantern': ('prop', coldlantern, 0),
    'bell piece': ('prop', bellpiece, 220),
    'beacon': ('prop', beacon(False), 0),
    'beacon ice': ('prop', beacon(True), 0),
    'vent': ('prop', vent(False), 0),
    'vent glow': ('crowd', vent(True), 0),
    'crate a': ('crowd', crate('a'), 0),
    'crate b': ('crowd', crate('b'), 0),
    'crate strong': ('crowd', crate('strong'), 0),
    'crate loose': ('crowd', crate('a', False), 0),
    'barrel': ('crowd', barrel(False), 0),
    'barrel lying': ('crowd', barrel(True), 0),
    'plank 0': ('crowd', plank(0), 0),
    'plank 1': ('crowd', plank(1), 0),
    'bottle': ('prop', bottle, 0),
    'jug': ('prop', jug, 0),
    'driftwood': ('prop', driftwood, 0),
    'kelp': ('prop', kelp, 0),
    'kelp blade': ('crowd', kelpblade, 0),
    'glass float': ('prop', glassfloat, 0),
    'lucky bag': ('prop', bag, 0),
    'lantern frame': ('crowd', lanternframe, 0),
    'lantern paper': ('crowd', lanternpaper, 0),
    'sandbar': ('prop', sandbar, 0),
    'deck': ('prop', deck, 0),
    'lamp post': ('prop', lamppost, 0),
    'lamp glass': ('crowd', lampglass, 0),
    'reef 0': ('prop', reef(0), 0),
    'reef 1': ('prop', reef(1), 0),
    'reef 2': ('prop', reef(2), 0),
    'reef ice 0': ('prop', reef(0, True), 0),
    'reef ice 1': ('prop', reef(1, True), 0),
    'keep witch': ('prop', toyboat, 0),
    'keep drown': ('prop', bell, 0),
    'keep murk': ('prop', mitten, 0),
    'keep ember': ('prop', slate, 0),
    'keep sleep': ('prop', rabbit, 0),
    'keep frost': ('prop', souwester, 0),
    'keep rope': ('prop', reefline, 0),
}
FARS = {
    'practice buoy': practicefar,
    'royal blue': polefar('blue', '#e0b14a', 3.3, 1.15, mark=far_crown),
    'royal red': polefar('red', '#e0b14a', 3.3, 1.15, mark=far_crown),
    'race post': polefar(ORANGE, 'white', 6.2, .9, mark=far_cones),
    'mark buoy': polefar('red', 'white', 7.05, mark=far_x),
    'fog bell': farfog, 'cold lantern': farlantern, 'beacon': farbeacon(False), 'beacon ice': farbeacon(True),
}
OVER = {k: .4 for k in ('practice buoy', 'royal blue', 'royal red', 'race post', 'mark buoy', 'fog bell', 'cold lantern')}
_b, _s, _n = (-.42, -.2, 0, .2, .45), (-.3, -.1, 0, .1, .3), None
LEVELS = {**{k: _b for k in OVER}, 'bell piece': (0, .6, 1.2, 1.9, 2.6), **{k: _s for k in ('crate a', 'crate b', 'crate strong', 'crate loose', 'barrel', 'barrel lying', 'bottle', 'jug', 'driftwood', 'glass float')},
          'sandbar': (-.6, 0, .5, 1.0, 1.4), **{k: _n for k in ('vent glow', 'plank 0', 'plank 1', 'kelp', 'kelp blade', 'lucky bag', 'lantern frame', 'lantern paper', 'lamp post', 'lamp glass', 'reef 0', 'reef 1', 'reef 2', 'reef ice 0', 'reef ice 1', 'keep rope')},
          **{'keep ' + k: (-.1, 0, .08, .16, .3) for k in ('witch', 'drown', 'murk', 'ember', 'sleep', 'frost')}, 'deck': (-1, -.4, 0)}
WATER = set()
