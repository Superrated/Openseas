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
    """the family of the bell buoy: a fat float of staves, a proud rim with eyes in it, a grab line, weed where the water works"""
    M.M = M.M @ Matrix.Translation((0, 0, lift))
    M.turned([(-.95, .26), (-.6, .74)], N, 'wet')
    M.turned([(-.6, .74), (-.12, 1.03), (-.02, 1.05)], N, deep)
    M.turned([(-.03, 1.07), (.08, 1.08)], N, 'moss', .8)
    M.turned([(.07, 1.05), (.14, 1.09), (.19, 1.17), (.41, 1.15), (.47, 1.05)], N, lambda i, j: 'whiteD' if (j in (3, 8) and band == 'white') else band)
    M.turned([(.45, 1.01), (.57, .92), (.8, .66), (.86, .58)], N, lambda i, j: 'woodL' if j == patch and i == 1 else main)
    for j in range(0, N, 2):
        with M.at(rz=TAU * j / N): M.beam([(1.02, 0, .48), (.94, 0, .6), (.66, 0, .84)], .045, 'iron', up=(0, 1, 0))
    E = 5
    for k in range(E):
        a = TAU * (k + .25) / E
        with M.at(rz=a):
            with M.at(1.17, 0, .31): M.box(.13, .16, .17, 'iron', plane=.03)
        if line:
            L = []
            for q in range(4):
                t = q / 3; b = a + TAU * t / E
                L.append((1.21 * math.cos(b), 1.21 * math.sin(b), .31 - .2 * math.sin(math.pi * t)))
            cord(M, L, .034)
    weed(M, 1.08, .06, 7)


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
    M.turned([(z - .05, r * .82), (z, r * 1.04), (z + .12, r * 1.04), (z + .14, r * .98)], 10, col)
    for k in range(5):
        a = TAU * k / 5
        p = lambda t, q, h: (r * q * math.cos(a + t), r * q * math.sin(a + t), z + h)
        M.hull([p(-.55, 1, .13), p(.55, 1, .13), p(-.55, .8, .13), p(.55, .8, .13), p(-.1, 1.2, .5), p(.1, 1.2, .5), p(0, 1.05, .52)], col, 1.06, plane=.012)
        with M.at(*p(0, 1.16, .57)): M.box(.12, .12, .12, 'cream', plane=.03)
    M.turned([(z + .1, r * .8), (z + .34, r * .55), (z + .42, .05)], 8, 'redD')


def royal(main, deep):
    """the Admiral's own: a gilded crown on top, whatever the colour under it"""
    def f():
        M = Model(12); M.M = Matrix.Scale(1.15, 4)
        float_(M, main, deep, band='#e0b14a', patch=-1)
        knees(M, 4, .5, .82, .55, 'cream')
        M.turned([(.8, .5), (.88, .52), (.94, .44)], 10, 'iron')
        M.beam([(0, 0, .8), (.015, 0, 2.0), (0, 0, 3.3)], .115, 'cream', n=7, end=.085)
        for z in (1.5, 1.95, 2.4): M.turned([(z, .13), (z + .2, .125)], 7, main)
        pennant(M, 0, -.08, 2.86, 1.35, .74, 'gold', second='#d99a3a')
        crown(M, 3.3, .36)
        # a coat of arms on the shoulder: a shield with a ship's wheel of three nails
        with M.at(0, -.86, .72, rx=-.75):
            M.hull([(-.2, 0, .2), (.2, 0, .2), (-.2, -.05, .2), (.2, -.05, .2), (-.18, 0, -.05), (.18, 0, -.05), (-.17, -.05, -.05), (.17, -.05, -.05), (0, 0, -.25), (0, -.05, -.23)], 'gold', plane=.012)
        return M.finish('royal', wet=(-.1, .25))
    return f


def racepost():
    """the start and the gates: two cones, point to point, under a tall flag (the flag is the game's own)"""
    M = Model(13); M.M = Matrix.Scale(.9, 4)
    float_(M, ORANGE, '#a84f22', patch=3)
    knees(M, 4, .46, .82, .5)
    M.turned([(.8, .48), (.88, .5), (.94, .42)], 10, 'iron')
    P = [(0, 0, .8), (.03, .02, 2.6), (.0, 0, 4.3), (0, 0, 6.2)]
    M.beam(P, .115, 'woodM', n=6, end=.062)
    for a, b in ((2.2, 3.0), (4.0, 3.2)):   # tip to tip
        s = 1 if b > a else -1
        M.turned(sorted([(a, .42), (a + s * .1, .43), (b, .07)]), 8, lambda i, j: 'cream' if j % 4 == 0 else 'ink')
    for z in (4.35, 4.62): M.turned([(z, .11), (z + .12, .105)], 6, 'cream')
    M.turned([(6.15, .07), (6.24, .15), (6.36, .14), (6.44, .03)], 7, 'gold')
    coil(M, .15, 1.35, .035, 'rope', turns=3, n=15, drop=.2)
    return M.finish('racepost', wet=(-.1, .25))


def markbuoy():
    """your own mark: a cross of two boards, nailed to a spar by somebody in a hurry"""
    M = Model(14)
    float_(M, 'red', 'redD', patch=5)
    M.turned([(.8, .5), (.88, .52), (.94, .44)], 10, 'iron')
    M.turned([(.85, .27), (1.0, .27), (2.1, .16), (2.2, .2), (2.34, .2), (2.38, .14)], 8, lambda i, j: 'dark' if i < 3 else 'iron')
    M.beam([(0, 0, .8), (.05, 0, 3), (.03, 0, 5), (0, 0, 7.05)], .11, 'wood', n=6, end=.06)
    for s, q in ((1, .02), (-1, .12)):
        with M.at(.05, -.13 - q, 3.75, ry=s * .8 + .05):
            M.box(.3, .085, 1.72 if s > 0 else 1.55, 'cream' if s > 0 else 'white', plane=.03)
            with M.at(0, -.01, .0): M.box(.12, .1, .12, 'iron', plane=0)
            for t in (-.62, .62):
                with M.at(0, 0, t): M.box(.32, .1, .2, 'red', plane=.02)
    M.turned([(6.98, .07), (7.05, .14), (7.17, .13), (7.24, .03)], 6, 'gold')
    return M.finish('mark', wet=(-.1, .25))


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
        with M.at(.05, -.15, 3.75, ry=s * .8): M.box(.3, .09, 1.65, 'cream', plane=0)


def far_cones(M):
    M.turned([(2.2, .43), (3.05, .07), (3.15, .07), (4.0, .43)], 6, 'ink')


def far_crown(M):
    M.turned([(3.25, .32), (3.4, .38), (3.7, .46)], 6, 'gold'); pennant(M, 0, -.08, 2.86, 1.35, .74, 'gold')


# ------------------------------------------------------------------ what the seas ask for (play/sea-tasks.js)
def fogbell():
    """a bell in a little roofed frame, off her chain: green with age, bright only where the clapper strikes"""
    M = Model(15); M.M = Matrix.Scale(1.22, 4)
    float_(M, '#8a4434', '#5e2f28', band='#b9ab92', patch=6, lift=.24)
    M.turned([(.8, .7), (.86, .78), (.96, .78), (1.0, .68)], 10, 'dark')
    for s in (-1, 1):
        for q in (-1, 1): M.beam([(s * .66, q * .46, .9), (s * .6, q * .22, 2.0), (s * .58, q * .1, 2.52)], .1, 'woodM' if s * q > 0 else 'dark', up=(0, 1, 0), end=.085)
        with M.at(s * .63, 0, 1.52): M.box(.13, .72, .12, 'dark', plane=.025)
    rod(M, (-.86, 0, 2.5), (.86, 0, 2.5), .11, 'dark', n=6)
    # the bell
    M.turned([(1.16, .46), (1.2, .53), (1.3, .52), (1.46, .4), (1.86, .32), (2.1, .24), (2.2, .1)], 10, lambda i, j: ['#c9a24a', '#b98f3f', '#6f8a6a', '#7f9a78', '#6f8a6a', '#5d7560'][min(5, i)])
    M.ring(.385, 1.62, .03, .06, 10, '#5d7560')
    M.turned([(2.16, .09), (2.44, .09)], 5, 'iron')
    rod(M, (.03, 0, 1.4), (.1, 0, 1.06), .04, 'iron', n=4); M.turned([(.96, .04), (1.02, .11), (1.1, .1), (1.14, .03)], 6, 'iron')
    # a roof of boards that have been out here too long
    for s in (-1, 1):
        for i in range(4):
            if s > 0 and i == 2: continue
            x = -.84 + i * .56
            with M.at(x, 0, 2.94, rx=s * -.72):
                with M.at(0, s * .5, -.02 + .015 * (i % 2)): M.box(.53, .98 + .1 * ((i * 3) % 2), .1, ['#7d705a', '#8a7a60', '#6b604e', '#94856a'][i], plane=.022)
    with M.at(0, 0, 2.96, rz=.02): M.box(2.3, .16, .14, 'dark', plane=.03)
    for x in (-.6, .6): M.hull([(x - .04, -.46, 2.54), (x - .04, .46, 2.54), (x + .04, -.46, 2.54), (x + .04, .46, 2.54), (x - .04, 0, 2.92), (x + .04, 0, 2.92)], '#6b604e')
    M.chunk(-.5, -.42, 2.72, .26, .2, .06, 'moss', n=8); M.chunk(.62, .5, 2.64, .22, .22, .06, 'moss', n=8)
    # the end of a broken chain
    for q in range(4):
        with M.at(1.18 + .02 * q, -.5, .2 - q * .17, rz=.4, rx=(q % 2) * 1.57): M.ring(.045, 0, .04, .05, 5, 'iron')
    return M.finish('fogbell', wet=(-.1, .28))


def coldlantern():
    """a crook of a tree on a float, with an iron lantern that has lost its flame. The lantern hangs at x = 1.0, 2.75 to 4.2 up"""
    M = Model(16)
    float_(M, '#5a4a6a', '#3e3450', band='#9a8f6a', patch=4)
    M.M = Matrix()
    bark = lambda i, j: ['#6b4f45', '#59413b', '#7a5c4c'][(i + j) % 3]
    M.beam([(-.06, 0, 1.05), (-.16, .05, 1.9), (.02, -.03, 2.9), (-.12, .04, 3.9), (.1, 0, 4.7), (.62, 0, 5.12), (1.08, 0, 4.98), (1.16, 0, 4.7), (.98, 0, 4.58)], .25, bark, n=6, up=(0, 1, 0), end=.07)
    for k in range(5):
        a = TAU * k / 5 + .3
        M.beam([(-.1, 0, 1.7), (.34 * math.cos(a), .34 * math.sin(a), 1.32), (.66 * math.cos(a), .66 * math.sin(a), 1.12), (.95 * math.cos(a), .95 * math.sin(a), .86)], .13, bark, n=4, end=.045)
    M.beam([(-.08, .03, 3.5), (-.5, .1, 3.86), (-.62, .12, 4.24)], .1, bark, n=4, end=.03)
    M.beam([(-.5, .1, 3.86), (-.8, .02, 3.94)], .05, bark, n=3, end=.015)
    # the lantern
    with M.at(1.0, 0, 0):
        with M.at(0, 0, 4.5, rx=1.57): M.ring(.07, 0, .045, .05, 6, 'iron')
        M.turned([(4.18, .07), (4.44, .05)], 5, 'iron')
        M.turned([(3.72, .5), (3.76, .64), (3.84, .63), (4.0, .4), (4.12, .3), (4.24, .09)], 6, lambda i, j: 'iron' if j % 2 else '#4a4a5c')
        M.turned([(2.62, .1), (2.68, .3), (2.76, .54), (2.86, .55), (2.88, .44)], 6, 'iron')
        for k in range(6):
            with M.at(rz=TAU * k / 6): M.beam([(.48, 0, 2.84), (.58, 0, 3.3), (.5, 0, 3.76)], .045, 'iron', up=(0, 1, 0))
        M.ring(.52, 3.3, .06, .05, 6, 'iron')
        M.turned([(2.86, .1), (3.02, .09), (3.05, .02)], 6, 'cream', .9)   # what is left of a candle
    # a bundle of herbs hung up to dry, and a ribbon for luck
    cord(M, [(-.62, .12, 4.1), (-.63, .12, 3.8)], .02)
    for k in range(5):
        a = TAU * k / 5
        M.beam([(-.63, .12, 3.84), (-.63 + .07 * math.cos(a), .12 + .07 * math.sin(a), 3.6), (-.63 + .17 * math.cos(a), .12 + .17 * math.sin(a), 3.28)], .035, ['#8a9a4c', '#6d7b3c', '#a08fc0'][k % 3], n=3, end=.06)
    M.ring(.05, 3.76, .04, .06, 5, 'red')
    pennant(M, .0, -.2, 2.55, .55, .2, '#b04a56'); M.turned([(2.46, .235), (2.62, .23)], 6, '#b04a56')
    return M.finish('coldlantern', wet=(-.1, .28))


def bellpiece():
    """a piece of the great bell, stood on its lip between the stones of a drowned tower. (The game sinks it 0.6 to 1.5 m at low water)"""
    M = Model(17); M.M = Matrix.Translation((0, 0, 1.35))
    pale, mid, deep = '#aaa28c', '#8d8674', '#5f5d50'
    st = lambda f, i: 'wet' if f.calc_center_median().z < 1 else pale if f.normal.z > .6 else mid if f.normal.z > -.1 else deep
    M.hull([(-2.6, -1.9, -3), (2.5, -2.1, -3), (2.7, 1.7, -3), (-2.3, 2.2, -3), (-2.1, -1.4, .9), (1.9, -1.7, .7), (2.1, 1.3, 1.1), (-1.7, 1.7, .8), (0, -1.9, .8)], st, plane=.1)
    # cut blocks, still in their courses on one side
    for x, y, z, sx, sy, sz, a in ((-1.1, .75, 1.25, 1.3, 1.0, .8, .06), (.35, 1.0, 1.35, 1.35, .9, .84, -.05), (-1.15, .8, 2.02, 1.0, .85, .74, .22), (1.5, .5, 1.1, .9, 1.0, .7, .5), (1.6, -1.2, .75, .8, .7, .6, 1.0)):
        with M.at(x, y, z, rz=a, ry=.03): M.box(sx, sy, sz, lambda f, i: pale if f.normal.z > .5 else mid, plane=.07)
    # half a pillar, fluted
    with M.at(-1.5, -.7, .8, ry=-.14, rx=.05):
        R = []
        for z, r in ((-.2, .56), (.12, .5), (.2, .42), (1.0, .4), (1.7, .38)):
            R.append([((r * (1 if j % 2 else .88)) * math.cos(TAU * j / 12), (r * (1 if j % 2 else .88)) * math.sin(TAU * j / 12), z + (.22 * math.cos(TAU * j / 12) + M.rnd.uniform(-.1, .1) if z > 1.5 else 0)) for j in range(12)])
        M.loft(R, lambda i, j: pale if j % 2 else mid)
    # the bronze
    G = ['#5f8f7c', '#4f7c6e', '#74a38c']
    P = [(0, 1.12, .1), (.16, 1.14, .13), (.34, 1.02, .1), (.8, .84, .08), (1.35, .74, .08), (1.8, .68, .07)]
    with M.at(.3, -.15, .92, rx=-.2, ry=.16, rz=-.12, s=1.3):
        n = 8; a0, a1 = -math.pi / 2 - 1.05, -math.pi / 2 + .95
        top = [1.2, 1.62, 1.75, 1.45, 1.66, 1.35, .95, 1.1, .7]
        R = []
        for j in range(n + 1):
            a = a0 + (a1 - a0) * j / n; h = top[j]
            Q = [q for q in P if q[0] < h - .12]
            r = Q[-1][1] - (h - Q[-1][0]) * .16
            ring = [(q[1], q[0]) for q in Q] + [(r, h)] * (len(P) - len(Q)) + [(r - .08, h)] * (len(P) - len(Q)) + [(q[1] - q[2], q[0]) for q in Q[::-1]]
            R.append([(u * math.cos(a), u * math.sin(a) + .45, v) for u, v in ring])
        M.loft(R, lambda i, j: '#c79a45' if j in (0, 1) else G[(i + j) % 3] if j < 6 else '#3f6459')
        # half a saint: a halo and a raised hand, in relief
        with M.at(-.12, -.42, .92, rx=.14):
            with M.at(0, -.02, .36, rx=1.57):
                M.ring(.15, 0, .06, .06, 9, '#d0a552'); M.turned([(-.05, .1), (.06, .09)], 7, '#8fbba4')
            M.hull([(-.2, .02, -.36), (.18, .02, -.36), (-.12, -.09, -.36), (.12, -.09, -.36), (-.1, -.06, .2), (.1, -.06, .2), (-.12, .02, .2), (.12, .02, .2)], '#8fbba4')
            M.beam([(.1, -.05, .1), (.28, -.05, .16), (.3, -.05, .42)], .05, '#8fbba4', n=4)
    for x, y, z in ((-1.9, -1.2, .8), (1.9, .9, 1.1), (.1, -1.75, .75), (-.4, 1.55, .95)):
        for k in range(3):
            p = Vector((x + .22 * k - .2, y, z)); o = Vector((x, y, 0)).normalized() * .3
            M.beam([p - o * .5, p + o + Vector((0, 0, -.3)), p + o * 1.4 + Vector((0, 0, -1.0))], .11, 'moss', M.rnd.uniform(.75, 1.05), n=3, end=.02)
    return M.finish('bellpiece', shade=.6, wet=(1.4, 2.3))


def beacon(ice):
    """a cairn with a fire basket; the wood in it is dry, somebody still climbs up to see to that"""
    def f():
        M = Model(18 + ice)
        if ice: lo, mid, hi, wet, B = '#8fb6c8', '#b9d6e2', '#e6f1f4', '#6f9fb4', ['#8d9fae', '#a3b3bf', '#7c8e9e']
        else: lo, mid, hi, wet, B = '#443c3c', '#5a4f4b', '#7a6c64', '#2e2828', ['stoneD', 'stone', '#7a7166']
        st = lambda f, i: wet if f.calc_center_median().z < .15 else hi if f.normal.z > .62 else mid if f.normal.z > .1 else lo
        r = M.rnd
        def lump(cx, cy, a, z0, z1, n, t):
            P = []
            for j in range(n):
                q = TAU * j / n + r.uniform(-.2, .2)
                k = r.uniform(.86, 1.1)
                P += [(cx + a * 1.28 * k * math.cos(q), cy + a * 1.28 * k * math.sin(q), z0), (cx + a * k * math.cos(q), cy + a * k * math.sin(q), z0 + (z1 - z0) * .62), (cx + a * t * k * math.cos(q), cy + a * t * k * math.sin(q), z1 + r.uniform(-.1, .1))]
            M.hull(P, st, plane=.12)
        lump(0, 0, 2.7, -2.8, 1.15, 9, .72)
        lump(2.1, 1.3, 1.25, -2.4, .85, 7, .6); lump(-2.0, -1.5, 1.15, -2.4, .55, 7, .6); lump(-1.4, 2.0, 1.0, -2.4, .7, 6, .5)
        # the cairn: heavy at the foot, every course turned a little
        for v, (z, R, n, w) in enumerate(((1.35, 1.32, 8, 1.06), (2.0, 1.12, 7, 1.04), (2.62, .95, 6, 1.02), (3.18, .82, 6, .9))):
            for q in range(n):
                if v == 3 and q == 2: continue
                with M.at(rz=TAU * q / n + v * .45):
                    with M.at(R * .72, 0, z, ry=.1, rz=r.uniform(-.08, .08)): M.box(R * .7, w * r.uniform(.9, 1.02), .66 if v < 3 else .56, B[(q + v) % 3], plane=.075)
        M.turned([(1.1, .55), (3.4, .5)], 6, B[0])
        if ice:   # snow that stayed on the lee side
            for x, y, z, q in ((.75, .7, 1.72, .5), (.2, 1.0, 2.36, .4), (1.9, 1.2, .95, .8)): M.chunk(x, y, z, q, q * .8, .16, '#f0f4f2', n=9)
        # the basket
        M.turned([(3.42, .4), (3.5, .62), (3.58, .6)], 8, 'iron')
        for k in range(8):
            with M.at(rz=TAU * k / 8): M.beam([(.56, 0, 3.5), (.96, 0, 3.86), (1.16, 0, 4.4), (1.3, 0, 4.52)], .06, 'iron', up=(0, 1, 0))
        M.ring(.92, 3.9, .1, .1, 8, 'iron', turn=TAU / 16); M.ring(1.14, 4.34, .1, .12, 8, 'iron', turn=TAU / 16)
        for k, (a, z, t) in enumerate(((.2, 3.78, .1), (1.3, 3.96, -.12), (2.4, 4.12, .16), (.75, 4.28, .2))):
            with M.at(0, 0, z, rz=a, ry=t):
                M.beam([(-.92, 0, 0), (.95, .04, .03)], .15, 'wood' if k % 2 else 'dark', n=6)
                with M.at(.96, .04, .03, ry=1.57): M.turned([(0, .11), (.02, .1)], 6, 'woodL')
        # a ladder, tied on, and a rung that is new
        with M.at(-.15, -1.15, 1.0, rx=-.12, ry=.06):
            for s in (-1, 1): rod(M, (s * .3, -.4, -.8), (s * .24, .0, 2.5), .065, 'woodM', n=4)
            for k in range(7):
                z = -.5 + k * .44
                rod(M, (-.36, -.37 + (z + .8) * .12, z), (.36, -.37 + (z + .8) * .12, z), .045, '#e0b47a' if k == 4 else 'dark', n=4)
        return M.finish('beacon', shade=.6, wet=(-.1, .55))
    return f


def vent(glow):
    """hot rock that has crusted over; it cracks, and the cracks glow (the glow is a mesh of its own, that no night makes darker)"""
    def f():
        M = Model(19); r = M.rnd; N = 11
        if glow:
            R = []
            for z, q in ((.34, 3.75), (.4, 2.5), (.46, 1.2)): R.append([(q * r.uniform(.93, 1.07) * math.cos(TAU * j / 14), q * r.uniform(.93, 1.07) * math.sin(TAU * j / 14), z) for j in range(14)])
            M.loft(R, lambda i, j: ['#e2521c', '#ff8a2e', '#ffb84a'][min(2, i + (j % 3 == 0))])
            M.turned([(.44, 1.3), (.5, .6)], 9, '#ffd873')
            for j in range(N):   # the cracks between the slabs
                a = TAU * (j + .5) / N; w = .2 + .1 * (j % 3)
                c, s = math.cos(a), math.sin(a)
                p = lambda q, o, z: (q * c - o * s, q * s + o * c, z)
                M.hull([p(3.2, -w, .25), p(3.2, w, .25), p(3.2, -w, .56), p(3.2, w, .56), p(4.35, -w * .7, .62), p(4.35, w * .7, .62), p(5.35, -.07, -.1), p(5.35, .07, -.1), p(4.6, -w * .7, .1), p(4.6, w * .7, .1)], '#ff7422' if j % 2 else '#f05a1c')
            return M.finish('ventglow', shade=0, wet=None, rise=(1, 1))
        D = ['#3a3031', '#4a3d3b', '#2f2729', '#54443f']
        for j in range(N):
            a0, a1 = TAU * j / N + .045, TAU * (j + 1) / N - .045
            h = .82 + r.uniform(-.2, .42); q = r.uniform(.92, 1.08); inn = r.uniform(2.9, 3.6)
            p = lambda a, R, z: (R * math.cos(a), R * math.sin(a), z)
            M.hull([p(a0, inn, .2), p(a1, inn, .2), p(a0 + .06, inn + .16, h), p(a1 - .06, inn + .16, h * .92), p(a0, 4.25 * q, h * 1.12), p(a1, 4.25 * q, h), p(a0, 5.0 * q, .3), p(a1, 5.0 * q, .3), p(a0 + .02, 6.1, -1.9), p(a1 - .02, 6.1, -1.9), p(a0, inn, -1)],
                   lambda f, i, j=j: '#7a2f1c' if f.normal.z < .3 and f.calc_center_median().xy.length < inn + .35 else D[(j + i) % 4] if f.normal.z > .2 else '#2a2224', plane=.1)
        for k in range(6):   # crust that floats
            a, q = TAU * k / 6 + .4, r.uniform(1.0, 2.6)
            M.chunk(q * math.cos(a), q * math.sin(a), .46, r.uniform(.35, .75), r.uniform(.3, .6), .11, '#3a2c2a', n=8, sq=.8)
        for a, z in ((.6, .9), (2.9, 1.0), (4.6, .85)):   # yellow where the smoke came out
            M.chunk(4.1 * math.cos(a), 4.1 * math.sin(a), z, .42, .36, .12, '#c9a548', n=8)
        return M.finish('vent', shade=.5, wet=(-.1, .3))
    return f


# ------------------------------------------------------------------ what drifts
WD = ['#c99a5e', '#b98650', '#d4a56a']


def flagstick(M, x, y, z0, col):
    M.beam([(x, y, z0), (x + .05, y, 1.5), (x, y, 2.42)], .05, 'dark', n=3)
    pennant(M, x, y - .03, 2.16, .8, .46, col)


def crate(kind, flag=True):
    """a crowd piece, so few facets: boards on a dark inside, a broken corner, a rope, a stamp"""
    def f():
        M = Model({'a': 21, 'b': 22, 'strong': 23}[kind]); r = M.rnd
        w, d, h = {'a': (1.08, 1.08, 1.04), 'b': (1.4, .9, .84), 'strong': (1.2, .94, .9)}[kind]
        z0 = .26 - h / 2
        with M.at(0, 0, 0, ry=.03):
            with M.at(0, 0, .26): M.box(w - .16, d - .16, h - .14, '#4a3322', plane=0)
            n = 3
            for s in (-1, 1):
                for i in range(n):
                    z = z0 + h * (i + .5) / n; t = h / n - .035
                    if kind == 'a' and i == 2 and s < 0:    # the corner that got it
                        with M.at(-.18, s * d / 2, z, ry=.0): M.box(w - .44, .08, t, WD[1], plane=0)
                        with M.at(.42, s * d / 2 - .1, z - .02, rz=-.55, ry=.2): M.box(.4, .07, t * .8, WD[2], plane=0)
                    else:
                        with M.at(0, s * d / 2, z): M.box(w - .06, .08, t, WD[(i + s) % 3], plane=0)
                    with M.at(s * w / 2, 0, z): M.box(.08, d - .06, t, WD[(i + s + 1) % 3], .94, plane=0)
            for i in range(3):
                with M.at(0, d * (i - 1) / 3, z0 + h, rz=.03 * (i - 1)): M.box(w - .02, d / 3 - .03, .08, WD[i], 1.06, plane=0)
            post = 'gold' if kind == 'strong' else '#8a6238'
            for sx in (-1, 1):
                for sy in (-1, 1):
                    if kind == 'a' and sx > 0 and sy < 0: hh, zz = h * .62, z0 + h * .3
                    else: hh, zz = h + .1, .26
                    with M.at(sx * w / 2, sy * d / 2, zz): M.box(.16, .16, hh, post, plane=0)
            if kind == 'a':       # rope round it, with a tail
                for z in (.3,): M.loft([[(sx * (w / 2 + q), sy * (d / 2 + q), z + e) for q, e in ((.05, -.045), (.1, 0), (.05, .045))] for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))], '#cdb27c', caps=False)
                cord(M, [(-.2, -d / 2 - .08, .3), (-.27, -d / 2 - .07, .08), (-.22, -d / 2 - .07, -.12)], .045, '#cdb27c')
            elif kind == 'b':     # slats and a stamp: the castle of Zoutmond
                for x in (-.42, .42):
                    with M.at(x, 0, .26): M.box(.14, d + .14, h + .12, '#8a6238', plane=0)
                for x, z, sx, sz in ((0, .22, .36, .22), (-.14, .4, .09, .16), (0, .38, .09, .12), (.14, .4, .09, .16)):
                    with M.at(x, -d / 2 - .05, z): M.box(sx, .03, sz, '#7d2f22', plane=0)
            else:
                for x in (-.3, .3):
                    with M.at(x, 0, .26): M.box(.15, d + .16, h + .14, 'gold', plane=0)
                with M.at(0, -d / 2 - .07, .4): M.box(.26, .1, .28, 'iron', plane=.02)
                with M.at(0, -d / 2 - .13, .38): M.box(.07, .03, .12, 'gold', plane=0)
        if flag: flagstick(M, .2, -.2, .6, 'gold' if kind == 'strong' else FLAG)
        return M.finish('crate', shade=.6, reach=.5, rays=64, wet=(-.12, .2))
    return f


def barrel(lie):
    """upright with a flag, or on its side: the bung out, a hoop that has slipped"""
    def f():
        M = Model(24); N = 8
        with M.at(0, 0, 0 if lie else .3, rx=math.pi / 2 if lie else 0, s=1 if lie else 1.05):
            M.turned([(-.6, .41), (-.25, .55), (.25, .55), (.6, .41)], N, lambda i, j: '#e0b47a' if j == 2 and i == 1 else ['#b27a45', '#9c6a3c'][j % 2])
            for z, r, t in ((-.4, .5, 0), (.12, .56, .07), (.43, .485, 0)):
                with M.at(0, 0, z, rx=t): M.ring(r - .02, 0, .055, .1, N, 'iron')
            for s in (-1, 1):
                with M.at(0, 0, s * .555):
                    M.turned([(-.02, .4), (.02, .4)], N, 'woodM')
                    for x in (-.13, .13):
                        with M.at(x, 0, 0): M.box(.23, .62, .07, 'woodL' if x > 0 else 'wood', plane=0)
            with M.at(rz=-math.pi / 2 if lie else 0): M.beam([(.54, 0, 0), (.66, 0, 0)], .07, 'dark', n=5)
        if not lie: flagstick(M, .16, -.16, .8, FLAG)
        else: weed(M, .5, .05, 3, (.2, .3), .05)
        return M.finish('barrel', shade=.55, reach=.4, rays=64, wet=(-.12, .2))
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
    """Pip's: thick green glass with a neck that came out bent; the letter shows through it, and its red ribbon"""
    M = Model(27); N = 10
    with M.at(0, 0, .17, ry=.16, s=.66):
        Z = [(-.62, .2, 0), (-.57, .34, 0), (-.46, .38, 0), (-.3, .37, 0), (-.02, .37, 0), (.09, .37, 0), (.3, .36, 0), (.46, .28, .01), (.6, .165, .03), (.8, .13, .07), (.96, .12, .12)]
        G, light, paper, rib = ['#3f7a55', '#478a60', '#3a6f50'], '#8fcf9f', '#cfd49a', '#a8573c'
        def c(i, j):
            front = j in (6, 7, 8)           # (to -y, and round to the sides)
            if i in (3, 5) and front: return paper
            if i == 4 and front: return rib
            if i == 1 or i == 9: return light
            if j in (4, 9) and 2 <= i <= 6: return light if j == 9 else '#66a878'
            if j in (1, 2) and i in (3, 4, 5): return '#a9bd86' if i != 4 else '#7d6440'
            return G[(i * 2 + j) % 3]
        M.loft([[(x + r * math.cos(TAU * j / N), r * math.sin(TAU * j / N), z) for j in range(N)] for z, r, x in Z], c)
        with M.at(.125, 0, 0, ry=.12):
            M.turned([(.9, .14), (.94, .2), (1.02, .2), (1.05, .13)], 8, light)
            M.turned([(1.03, .1), (1.14, .13), (1.22, .11)], 7, 'woodL')
            M.turned([(1.0, .15), (1.09, .14)], 8, '#b03a2c')
            with M.at(.12, -.06, .97): M.beam([(0, 0, .02), (.03, -.02, -.12), (.02, -.02, -.24)], .045, '#b03a2c', n=4, end=.02)   # wax that ran
        coil(M, .19, .6, .035, 'rope', turns=2.2, n=12, drop=.09)
        cord(M, [(.1, -.17, .62), (.16, -.3, .45), (.12, -.36, .28)], .025)
        with M.at(.12, -.385, .16, rx=.12, ry=.2): M.box(.17, .03, .22, 'cream', plane=.012)
    return M.finish('bottle', shade=.35, reach=.3, wet=None, rise=(.82, 1.2))


def jug():
    """treasure: brown stoneware, a chip out of the lip, a blue gull somebody brushed on"""
    M = Model(28); N = 12
    with M.at(ry=.16, s=1.12):
        M.turned([(-.52, .3), (-.5, .4), (-.44, .43), (-.2, .5), (.02, .52), (.2, .47)], N, lambda i, j: ['#74482a', '#8a5630', '#96603a'][(i + j) % 3] if i else '#5c3a24')
        M.turned([(.2, .475), (.28, .43), (.42, .31), (.52, .18), (.66, .145)], N, lambda i, j: ['#dcc498', '#e6d2aa', '#d3b988'][(i + j) % 3])
        R = []
        for z, r in ((.63, .15), (.67, .215), (.75, .215), (.78, .14)):
            R.append([(r * (.72 if j in (8, 9) and z > .66 else 1) * math.cos(TAU * j / N), r * (.72 if j in (8, 9) and z > .66 else 1) * math.sin(TAU * j / N), z - (.045 if j in (8, 9) and z > .7 else 0)) for j in range(N)])
        M.loft(R, lambda i, j: '#b06a48' if j in (7, 8, 9) and i else '#c9ab78')
        M.turned([(.74, .125), (.86, .14), (.93, .07)], 7, 'red')
        for a in (-1.9, -.4, 1.4): M.beam([(.13 * math.cos(a), .13 * math.sin(a), .8), (.225 * math.cos(a), .225 * math.sin(a), .73), (.2 * math.cos(a), .2 * math.sin(a), .58)], .04, 'red', n=4, end=.02)
        coil(M, .175, .585, .035, 'rope', turns=1.3, n=9)
        M.beam([(.14, .02, .6), (.38, .02, .66), (.54, .02, .5), (.5, .02, .3), (.38, .02, .24)], .075, '#c9ab78', n=5, up=(0, 1, 0))
        # the gull: two strokes of blue on the shoulder
        for s in (-1, 1): M.beam([(-.02 , -.4, .37), (s * .11 - .02, -.41, .43), (s * .22 - .02, -.42, .32)], .028, '#3b5d8c', n=3, end=.012)
        for z in (.05, .11): M.ring(.497 - (z - .05) * .3, z, .015, .03, N, '#3b2a20')
    return M.finish('jug', shade=.4, reach=.4, wet=(-.45, -.1), rise=(.85, 1.14))


def driftwood():
    """a whole young tree: the plate of its roots still on, the other end torn off. Lies along y"""
    M = Model(29); r = M.rnd
    c = ['#8f7a62', '#7a6550', '#a08a70']
    R = []
    P = [(-2.9, .02, .0, .27), (-2.0, .1, .06, .31), (-.8, -.08, .1, .35), (.5, .06, .06, .39), (1.5, 0, .04, .45), (2.1, 0, .02, .62), (2.32, 0, 0, .7)]
    for y, x, z, q in P: R.append([(x + q * r.uniform(.92, 1.06) * math.cos(TAU * j / 9), y, z + q * .92 * r.uniform(.92, 1.06) * math.sin(TAU * j / 9)) for j in range(9)])
    M.loft(R, lambda i, j: '#b9a68a' if (i + 2 * j) % 7 == 0 else c[(i + j) % 3])
    for k in range(7):   # splinters
        a = TAU * k / 7
        p = Vector((.02 + .16 * math.cos(a), -2.84, .16 * math.sin(a)))
        M.beam([p, p + Vector((.02 * math.cos(a), -r.uniform(.25, .7), .05 * math.sin(a)))], .11, '#c9a878', n=3, end=.012)
    for k in range(9):   # roots
        a = TAU * k / 9 + r.uniform(-.2, .2); l = r.uniform(.6, 1.05) * (1.1 if math.sin(a) > 0 else .8)
        u, v = math.cos(a), math.sin(a)
        M.beam([(.35 * u, 2.1, .35 * v), (.75 * u, 2.42, .7 * v), ((.75 + l * .6) * u + .1 * v, 2.5 + r.uniform(-.1, .25), (.7 + l * .5) * v), ((.8 + l) * u, 2.75 + r.uniform(-.3, .5), (.75 + l * .85) * v)], .17, c[k % 3], n=4, end=.025)
    M.chunk(0, 2.36, 0, .62, .22, .58, '#5c4a3a', n=12)
    M.beam([(.1, .6, .3), (.5, .9, .85), (.62, 1.3, 1.3)], .13, c[0], n=5, end=.04); M.beam([(.5, .9, .85), (.9, .8, 1.05)], .06, c[2], n=3, end=.015)
    M.beam([(-.1, -1.0, .15), (-.6, -1.35, .4), (-.95, -1.4, .42)], .11, c[1], n=4, end=.05)
    # a rope somebody tied her up with once; moss, shells
    for q in range(2):
        with M.at(.0, -.35 - .09 * q, .08, rx=math.pi / 2): coil(M, .4, 0, .045, 'rope', n=9)
    cord(M, [(.3, -.4, .32), (.62, -.55, .18), (.8, -.9, .05), (.75, -1.3, .02)], .04)
    M.chunk(-.05, 1.0, .42, .3, .5, .09, 'moss', n=9); M.chunk(.1, -1.7, .36, .2, .34, .07, 'moss', n=8)
    for k in range(5):
        with M.at(-.36 + .02 * k, .1 + .17 * k, .1 + .04 * (k % 2), ry=-1.4): M.turned([(0, .07), (.07, .03)], 5, 'bone')
    return M.finish('driftwood', shade=.5, reach=.6, wet=(-.1, .22))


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
    """torn loose: straps that all trail the same way, with their bladders in pairs"""
    M = Model(30); r = M.rnd
    # (no middle they all come from: that reads as a palm leaf. A drift of them, combed by the same current)
    for k in range(10):
        x0 = (k - 4.5) * .27 + r.uniform(-.12, .12); y0 = 2.4 + r.uniform(-1.5, .7); l = r.uniform(3.0, 4.9)
        P = []
        for i in range(8):
            y = y0 - l * i / 7
            P.append((x0 * (1 - .3 * i / 7) + .5 * math.sin(y * 1.05 + .6) + .1 * math.sin(i * 1.9 + k), y, .06 + .035 * (k % 3)))
        strap(M, P, r.uniform(.13, .2), ['#4f5a22', '#5f6a2a', '#6d6f2a'][k % 3], '#98923c', '#7f8536')
        for i in (1, 3, 5)[k % 2:]:
            x, y, z = P[i]
            with M.at(x + .15 * (-1) ** (i // 2), y + .06, z + .07): M.chunk(0, 0, 0, .1, .13, .09, '#b3a048', n=6, sq=1)
    # something came along for the ride: a small red crab
    with M.at(.2, .3, .24, rz=.5, s=1.3):
        M.chunk(0, 0, 0, .17, .13, .08, 'red', n=9, sq=.8)
        for s in (-1, 1):
            M.beam([(s * .12, -.06, 0), (s * .26, -.16, .02), (s * .2, -.27, .05)], .04, 'red', n=3, end=.06)
            for q in (-.02, .06): M.beam([(s * .12, q, .02), (s * .26, q + .03, .05), (s * .32, q + .05, -.05)], .022, 'redD', n=3, end=.012)
            with M.at(s * .05, -.1, .1): M.box(.03, .03, .07, 'ink', plane=0)
    return M.finish('kelp', shade=.4, reach=.35, wet=None, rise=(.85, 1.15))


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
    """blown glass in a knotted net. The glass is dyed in the game, a colour for every sea"""
    M = Model(32); q = .6
    Z = [-1, -.8, -.38, .1, .52, .84, 1]
    M.dye = 1
    ring = lambda u, n=10: [(q * math.sqrt(max(.004, 1 - u * u)) * math.cos(TAU * j / n), q * math.sqrt(max(.004, 1 - u * u)) * math.sin(TAU * j / n), .1 + q * u) for j in range(n)]
    M.loft([ring(u) for u in Z], lambda i, j: '#ffffff' if (i, j) in ((4, 6), (4, 7), (3, 6)) else '#8f8f8f' if i < 2 else ['#adadad', '#a0a0a0', '#b9b9b9'][(i + j) % 3])
    M.chunk(-.3, -.44, .3, .09, .07, .1, '#ffffff', n=8, sq=1); M.chunk(.16, -.56, -.04, .05, .04, .05, '#ececec', n=7, sq=1)   # bubbles
    M.dye = 0
    on = lambda u, a, k=1.045: Vector((k * q * math.sqrt(max(0, 1 - u * u)) * math.cos(a), k * q * math.sqrt(max(0, 1 - u * u)) * math.sin(a), .1 + k * q * u))
    B, n = [-.62, .04, .72], 6
    c = ['#c9ab74', '#b8965c']
    for b in range(2):
        for j in range(n):
            a = TAU * (j + .5 * (b % 2)) / n
            for s in (-.5, .5):
                p0, p1 = on(B[b], a), on(B[b + 1], a + s * TAU / n)
                M.beam([p0, on((B[b] + B[b + 1]) / 2, a + s * .5 * TAU / n, 1.06), p1], .024, c[(j + b) % 2], n=3)
            p = on(B[b], a, 1.06)
            with M.at(*p, rz=a): M.box(.075, .08, .085, 'rope', plane=0)
    for b, w in ((0, .03), (2, .04)):
        u = B[b]; R = q * math.sqrt(1 - u * u) * 1.06
        with M.at(0, 0, .1 + q * u * 1.05): coil(M, R, 0, w, 'rope', n=9)
    M.beam([on(.72, 0), (.1, 0, .82), (-.06, 0, .92), (-.12, .05, .82), on(.72, 2.6)], .035, 'rope', n=3)
    return M.finish('glassfloat', shade=.35, reach=.3, wet=None, rise=(.8, 1.15))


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
    """a paper house on a raft: ribs that bow out, an eave that turns up. (The paper: 'lantern paper', lit from inside)"""
    M = Model(34)
    for i in range(4):
        with M.at(0, -.33 + i * .22, .02, rz=.02 * (i % 2)): M.box(.96 - .05 * (i % 2), .2, .1, ['wood', 'woodM', 'woodL', 'wood'][i], plane=0)
    for y in (-.2, .2):
        with M.at(0, y, -.05): M.box(.9, .1, .07, 'dark', plane=0)
    for k in range(4):
        with M.at(rz=TAU * k / 4 + TAU / 8): M.beam([(.33, 0, .06), (.42, 0, .3), (.33, 0, .56)], .032, 'dark', up=(0, 1, 0))
    for z, r in ((.3, .425),): M.loft([[(r * q[0] / .7071 * .7071 * s, r * q[1] * s, z + e) for s, e in ((1, -.014), (1.05, 0), (1, .014))] for q in ((.7, .7), (-.7, .7), (-.7, -.7), (.7, -.7), (.7, .7))], 'dark', caps=False)
    R = []
    for z, c, m, up in ((.54, .5, .4, .1), (.58, .52, .42, .12), (.7, .27, .25, .02), (.86, .11, .1, 0), (.9, .04, .04, 0)):
        R.append([(m * a[0] * (1 if 0 in a else c / m), m * a[1] * (1 if 0 in a else c / m), z + (0 if 0 in a else up)) for a in ((1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1))])
    M.loft(R, lambda i, j: 'redD' if i == 0 else 'gold' if i == 4 else 'red' if j % 2 else '#b03a2a')
    M.turned([(.88, .03), (.94, .07), (1.0, .05), (1.06, .01)], 6, 'gold')
    M.beam([(.45, -.45, .62), (.47, -.47, .42)], .012, 'gold', n=3); M.beam([(.47, -.47, .44), (.47, -.47, .32)], .022, 'gold', n=4, end=.03)   # one tassel left
    return M.finish('lanternframe', shade=.45, reach=.3, wet=(-.06, .1))


def lanternpaper():
    M = Model(35)
    R = [[(r * a[0], r * a[1], z) for a in ((1, 0), (.86, .86), (0, 1), (-.86, .86), (-1, 0), (-.86, -.86), (0, -1), (.86, -.86))] for z, r in ((.07, .24), (.2, .3), (.4, .3), (.54, .24))]
    M.loft(R, 'cream')
    return M.finish('lanternpaper', shade=0, wet=None, rays=8, rise=(1, 1))


# ------------------------------------------------------------------ places
def chest(M):
    """half sunk, its lid a hand open"""
    M.hull([(x * (.66 if z else .6), y * (.42 if z else .37), z * .52 - .02) for x in (-1, 1) for y in (-1, 1) for z in (0, 1)], 'woodM', plane=.025)
    for i in range(3):
        for s in (-1, 1):
            with M.at(0, s * .4, .1 + .16 * i, rx=s * -.09): M.box(1.22 + .03 * i, .05, .13, ['wood', 'woodM', 'woodL'][i], plane=0)
    for x in (-.5, .5):
        with M.at(x, 0, .25): M.box(.13, .92, .58, 'gold', plane=0)
    with M.at(0, 0, .5): M.box(1.2, .72, .05, '#ffd45e', 1.3, plane=0)
    for x, y, q in ((-.3, -.2, .1), (.1, -.25, .12), (.36, -.12, .09), (-.05, -.28, .08)): M.chunk(x, y, .54, q * 1.5, q * 1.5, .07, '#ffdc78', n=6)
    with M.at(0, .4, .54, rx=-.34):          # the lid hangs on its hinges at the back
        n = 6
        def arc(x, r): return [(x, -.4 + r * math.cos(math.pi * j / n), .0 + r * .72 * math.sin(math.pi * j / n)) for j in range(n + 1)]
        M.loft([arc(x, .42) for x in (-.66, -.2, .2, .66)], lambda i, j: ['wood', 'woodL', 'woodM'][(j + i) % 3])
        for x in (-.5, .5): M.loft([arc(x + q, .455) for q in (-.065, .065)], 'gold')
        with M.at(0, -.84, .02): M.box(.24, .08, .26, 'iron', plane=.025)


def sandbar():
    """what the ebb leaves: ripples, a pool, the chest, and the spade of somebody who heard the water come back"""
    M = Model(36); r = M.rnd
    A, B_, n, m = 12.0, 5.6, 34, 11
    def h(x, y):
        q = math.hypot(x / A, y / B_ * (1 + .14 * math.sin(x * .5)))
        z = -1.2 + 2.85 * (1 - q ** 2.1) if q < 1 else -1.2
        rip = .15 * math.sin(1.75 * y + 1.0 * math.sin(x * .55) + .35 * x) * min(1, max(0, (1 - q) * 5)) * (1 if q > .22 else .4)
        pool = .3 * math.exp(-(((x + 4.4) / 1.5) ** 2 + ((y + .6) / .8) ** 2))
        return z + rip - pool
    R = []
    b = bmesh.new()
    G = []
    for i in range(m + 1):
        q = (i / m) ** .85
        ring = []
        for j in range(n if i else 1):
            a = TAU * (j + .5 * (i % 2)) / n
            x, y = A * q * math.cos(a) * r.uniform(.98, 1.02), B_ * q * math.sin(a) * r.uniform(.97, 1.03)
            ring.append(b.verts.new((x, y, h(x, y))))
        G.append(ring)
    for j in range(n): b.faces.new((G[0][0], G[1][j], G[1][(j + 1) % n]))
    for i in range(1, m):
        o = i % 2
        for j in range(n):
            a, c, d, e = G[i][j], G[i][(j + 1) % n], G[i + 1][(j + o) % n], G[i + 1][(j + o - 1) % n]
            b.faces.new((a, d, c)); b.faces.new((a, e, d))
    def col(f, i):
        z = f.calc_center_median().z
        if z < .62: return '#a88d5e'
        if z < .95: return '#c4a970'
        s = f.normal.y + f.normal.x * .4
        return '#ead7a4' if s > .05 else '#c2a66e' if s < -.05 else '#d9c38f'
    M._add(b, col)
    M.hull([(-5.4, -.6, 1.02), (-3.4, -.5, 1.02), (-4.4, -1.25, 1.02), (-4.4, .1, 1.02), (-5.0, -1.1, 1.02), (-3.8, .0, 1.02), (-4.4, -.6, .9)], '#4f9a96', 1.1)     # the pool, and a starfish in it
    with M.at(-4.2, -.5, 1.07):
        for k in range(5):
            a = TAU * k / 5; M.beam([(0, 0, .02), (.3 * math.cos(a), .3 * math.sin(a), 0)], .09, ORANGE, n=4, end=.03)
    with M.at(0, 0, 1.6, rz=.4, ry=-.1, s=1.12): chest(M)
    # the spade, still standing in its hole
    M.chunk(2.3, -.6, 1.42, .55, .42, .3, '#c9af78', n=10); M.chunk(1.5, -.95, 1.3, .3, .3, .16, '#a88d5e', n=8)
    with M.at(1.55, -.75, 1.42, ry=.3, rx=.12):
        rod(M, (0, 0, 0), (0, 0, 1.15), .05, 'woodL', n=5); rod(M, (-.17, 0, 1.18), (.17, 0, 1.18), .05, 'dark', n=4)
        for s in (-1, 1): rod(M, (0, 0, 1.0), (s * .15, 0, 1.18), .032, 'dark', n=3)
        with M.at(0, 0, -.12): M.hull([(-.19, -.02, .2), (.19, -.02, .2), (-.19, .03, .2), (.19, .03, .2), (-.17, 0, -.2), (.17, 0, -.2), (0, 0, -.34)], 'iron')
    # the line the last tide left: weed, shells, a bit of wood
    for k in range(13):
        a = TAU * k / 13 + r.uniform(-.15, .15); q = .66 + r.uniform(-.03, .03)
        x, y = A * q * math.cos(a), B_ * q * math.sin(a); z = h(x, y)
        if k % 3: M.chunk(x, y, z + .03, r.uniform(.4, .8), r.uniform(.2, .34), .1, ['moss', '#5f6a2e'][k % 2], n=8)
        else:
            with M.at(x, y, z + .02, rz=a): M.hull([(-.2, 0, 0), (.2, 0, 0), (0, -.16, 0), (.12, .14, 0), (-.12, .14, 0), (0, .0, .15)], 'cream')
    with M.at(6.0, .6, h(6, .6) + .1, rz=.5): M.beam([(-.9, 0, 0), (0, .1, .08), (.8, 0, .02)], .13, '#8f7a62', n=5, end=.05)
    return M.finish('sandbar', shade=.5, reach=.9, wet=(.5, 1.05), rise=(.94, 1.06))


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
    M = Model(38); r = M.rnd
    for v, (z, q) in enumerate(((-14.2, 1.5), (-12.9, 1.36), (-11.6, 1.24), (-10.3, 1.12), (-9.3, 1.0))):
        n = 7; hh = 1.32 if v < 4 else .7
        R = [[(k * q * math.cos(TAU * (j + .5 * (v % 2)) / n), k * q * math.sin(TAU * (j + .5 * (v % 2)) / n), z + t) for j in range(n)] for t, k in ((-hh / 2, .95), (-hh / 2 + .1, 1.02), (hh / 2 - .1, 1.0), (hh / 2, .92))]
        M.loft(R, lambda i, j, v=v: ['stoneD', 'stone', 'stoneL'][(j * 2 + v) % 3])
    M.beam([(0, 0, -9.4), (.12, 0, -6), (.04, 0, -1.0)], .42, 'dark', n=6, end=.27)
    for k in range(3):
        with M.at(rz=TAU * k / 3 + .3):
            M.beam([(.85, 0, -9.1), (.24, 0, -6.6)], .15, 'woodM', n=4, up=(0, 1, 0), end=.12)
            M.beam([(.9, 0, -1.02), (.22, 0, -2.1)], .1, 'woodM', n=4, up=(0, 1, 0))
    for z in (-7.0, -4.4): M.turned([(z, .4), (z + .22, .39)], 6, 'iron')
    for k in range(12):
        z = -8.8 + k * .64; rod(M, (.05 - .3, -.4, z), (.05 + .34, -.4, z), .045, 'iron', n=3)
    # the gallery and the lamp room
    M.M = Matrix.Scale(1.3, 4)
    M.turned([(-1.12, .5), (-1.0, 1.12), (-.86, 1.16), (-.82, 1.05)], 8, 'woodM')
    for k in range(8):
        with M.at(rz=TAU * (k + .5) / 8): rod(M, (1.04, 0, -.86), (1.06, 0, -.28), .04, 'iron', n=3)
    M.ring(1.03, -.3, .06, .06, 8, 'iron', turn=TAU / 16)
    M.turned([(-.84, .72), (-.74, .74), (-.7, .64)], 6, 'iron')
    for k in range(6):
        with M.at(rz=TAU * k / 6): rod(M, (.64, 0, -.75), (.64, 0, .72), .055, 'iron', n=4)
    M.ring(.6, 0, .07, .06, 6, 'iron')
    M.turned([(.68, .66), (.74, .92), (.84, .94), (1.12, .56), (1.4, .3), (1.52, .24)], 8, lambda i, j: 'red' if j % 2 else 'redD')
    M.turned([(1.5, .16), (1.62, .2), (1.74, .16), (1.8, .04)], 6, 'gold')
    rod(M, (0, 0, 1.75), (0, 0, 2.3), .035, 'iron', n=3); pennant(M, 0, 0, 2.16, .6, .24, 'cream', split=False)
    return M.finish('lamppost', shade=.55, reach=.8, wet=(-14.6, -13.2), rise=(.86, 1.1))


def lampglass():
    M = Model(39); M.M = Matrix.Scale(1.3, 4)
    M.turned([(-.7, .54), (0, .57), (.7, .54)], 6, 'cream')
    return M.finish('lampglass', shade=0, wet=None, rays=8, rise=(1, 1))


def reef(kind, ice=False):
    """a head of a reef: low blades of rock, all leaning the way the swell goes. The water stands at z = 0.7"""
    def f():
        M = Model(40 + kind + 5 * ice); r = M.rnd
        dk, md, top = ('#7fb2c6', '#a9cfdd', '#e4f1f6') if ice else ('#3a3b3c', '#59605a', '#7b7b64')
        st = lambda f, i: dk if f.calc_center_median().z < .45 else top if f.normal.z > .62 else md
        L = [[(-1.0, -.8, 1.5, 1.0), (.2, -.1, 2.1, 1.42), (-.1, .75, 1.7, 1.12), (1.2, 1.2, .9, .8)], [(.3, -.75, 1.6, 1.2), (-.4, .05, 2.0, 1.0), (.5, .8, 1.5, 1.45)], [(.9, -1.0, 1.1, .85), (0, -.3, 1.9, 1.2), (-.8, .5, 1.6, 1.5), (.6, 1.0, 1.4, .95)]][kind]
        for x, y, l, h in L:
            a = .3 + r.uniform(-.12, .12); c, s = math.cos(a), math.sin(a); t = .55 * h
            p = lambda u, v, z: (x + u * c - v * s, y + u * s + v * c, z)
            w = .42
            q = [r.uniform(-.1, .1) for _ in range(6)]
            M.hull([p(-l, -w, -1.5), p(l, -w, -1.5), p(-l, w * 1.5, -1.5), p(l, w * 1.5, -1.5), p(-l * .96, -w * .5, .35), p(l * .98, -w * .4, .3), p(-l * .9, w * 1.5, .3), p(l * .92, w * 1.55, .35),
                    p(-l * .62, t - .12, h * .72 + q[0]), p(-l * .2, t, h + q[1]), p(l * .3, t + .04, h * .86 + q[2]), p(l * .7, t - .06, h * .6 + q[3]), p(-l * .3, t + .24, h * .8 + q[4]), p(l * .3, t + .26, h * .7 + q[5])], st, plane=.06)
        if ice: return M.finish('reef', shade=.55, reach=.8, wet=(.45, .95))
        # shells in a line where the water comes and goes; weed that hangs down with it
        for k in range(16):
            a = TAU * k / 16 + r.uniform(-.1, .1); d = Vector((-math.cos(a), -math.sin(a), 0))
            o = Vector((4 * math.cos(a), 4 * math.sin(a), 0))
            q = M.touch(o + Vector((0, 0, .8 + r.uniform(-.05, .05))), d)
            if q:
                M.chunk(*q, .15, .15, .07, 'bone', n=6)
                e = Vector((-d.y, d.x, 0)) * .2; M.chunk(*(q + e - Vector((0, 0, .06))), .08, .08, .05, '#cfc5ae', n=6)
            if k % 2:
                q = M.touch(o + Vector((0, 0, 1.0)), d + Vector((.15, 0, 0)))
                if q: M.beam([q + d * .1 + Vector((0, 0, .06)), q - d * .1 - Vector((0, 0, .15)), q - d * .22 - Vector((0, 0, .6))], .15, ['moss', '#5f7038', '#67762f'][k % 3], r.uniform(.8, 1.1), n=3, end=.03)
        return M.finish('reef', shade=.55, reach=.8, wet=(.45, .95))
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
        stitches(M, [q(.96, v, 1) for v in (.08, .22, .36, .5, .64)], .009, .05, '#a8875a', (1, 0, 0))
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
    """the ship's own small bell: worn bright on one side, where a hand could reach"""
    M = Model(51); N = 12
    with M.at(0, 0, .7, ry=.2, s=.42):
        G = ['#d9a63a', '#e6b548', '#c8952f']
        M.turned([(-1.74, .98), (-1.7, 1.1), (-1.6, 1.13), (-1.48, 1.02), (-1.2, .8), (-.85, .64), (-.4, .54), (-.12, .42), (.06, .2)], N, lambda i, j: '#ffd772' if j in (7, 8) and 2 < i < 7 else '#b98a2c' if i == 0 else G[(i * 2 + j) % 3])
        M.turned([(-1.73, .97), (-1.2, .7), (-.9, .55)], N, '#6b4d1e', caps=False)
        for z, r in ((-1.3, .86), (-.52, .57)): M.ring(r - .02, z, .06, .07, N, '#f3cd6a')
        # letters round the waist: PIP
        for k, L in enumerate((((-.1, -.2, -.1, .2), (-.1, .2, .1, .15), (.1, .15, .1, .02), (.1, .02, -.1, -.01)), ((0, -.2, 0, .2),), ((-.1, -.2, -.1, .2), (-.1, .2, .1, .15), (.1, .15, .1, .02), (.1, .02, -.1, -.01)))):
            with M.at(rz=(k - 1) * .42):
                for a, b, c, d in L: M.beam([(a, -.64 + b * .12, -.88 + b), (c, -.64 + d * .12, -.88 + d)], .035, '#8a6220', n=3)
        M.beam([(.02, 0, -.6), (.2, .0, -1.72)], .06, 'iron', n=5)
        with M.at(.22, 0, -1.8): M.chunk(0, 0, 0, .19, .19, .19, 'iron', n=12, sq=.9)
        # the loop, and what it hung from
        M.beam([(-.17, 0, .02), (-.2, 0, .3), (0, 0, .46), (.2, 0, .3), (.17, 0, .02)], .07, '#c8952f', n=5, up=(0, 1, 0))
        # a ribbon, tied by small fingers: one loop too big
        with M.at(0, -.1, .34):
            for s, q in ((-1, 1.25), (1, .85)):
                M.beam([(0, 0, 0), (s * .3 * q, -.08, .22 * q), (s * .52 * q, -.06, .04), (s * .3 * q, -.02, -.1 * q), (0, 0, 0)], .06, 'red', n=4, up=(0, 1, 0))
                M.beam([(0, 0, 0), (s * .16, -.14, -.3), (s * .3 * q, -.3, -.66 * q)], .065, 'redD', n=4, up=(0, 1, 0), end=.09)
            with M.at(0, -.05, 0): M.box(.17, .17, .16, 'red', plane=.03)
    return M.finish('bell', shade=.45, reach=.22, wet=None, rise=(.88, 1.12))


def mitten():
    """knitted, red with a cream wave; the thumb worn through and mended in blue. Lies on its back, fingers to +y"""
    M = Model(52); r = M.rnd; N = 10
    prof = [(-.2, .22, .1), (-.06, .27, .12), (.08, .295, .125), (.22, .295, .12), (.36, .265, .11), (.47, .19, .085), (.53, .08, .05)]
    R = [[(w * math.cos(TAU * j / N) * (1 + .02 * (-1) ** (i + j)), y, .16 + d * math.sin(TAU * j / N)) for j in range(N)] for i, (y, w, d) in enumerate(prof)]
    M.loft(R, lambda i, j: ['red', '#cb4834', '#b83c2b'][(i + 2 * j) % 3])
    # rows of knitting: ridges over the back, two of them in cream
    for y in (-.15, -.07, .4):
        q = next(k for k in range(len(prof) - 1) if prof[k + 1][0] >= y); t = (y - prof[q][0]) / (prof[q + 1][0] - prof[q][0])
        w, d = [prof[q][e] + (prof[q + 1][e] - prof[q][e]) * t for e in (1, 2)]
        M.beam([(w * 1.02 * math.cos(a), y, .16 + d * 1.03 * math.sin(a)) for a in [.35 + (math.pi - .7) * k / 6 for k in range(7)]], .024 if y < 0 else .013, 'cream' if y < 0 else '#9c3324', n=3, up=(0, 1, 0))
    # thumb
    T = [(.12, -.14, .16), (.34, -.06, .165), (.5, .06, .17), (.56, .19, .17), (.565, .25, .17)]
    M.beam(T, .12, lambda i, j: ['red', '#cb4834', '#b83c2b'][(i + j) % 3] if i < 2 else '#4f7396', n=8, end=.055)
    stitches(M, [(.46, .07, .262), (.5, .055, .27), (.54, .045, .26)], .01, .06, 'cream', (0, 0, 1))
    for a in (0, 1, 2): M.beam([(.5 + .035 * a, .1 - .01 * a, .262 - .008 * a), (.525 + .03 * a, .18, .235 - .008 * a)], .009, '#8fb0c8', n=3)
    # cuff, ribbed
    C = 16
    R = []
    for y, w, d in ((-.18, .215, .135), (-.21, .26, .17), (-.38, .275, .18), (-.43, .25, .165)):
        R.append([(w * (1.05 if j % 2 else .95) * math.cos(TAU * j / C), y, .165 + d * (1.05 if j % 2 else .95) * math.sin(TAU * j / C)) for j in range(C)])
    M.loft(R, lambda i, j: 'cream' if j % 4 < 2 else '#d8ccb4', caps=False)
    M.loft([[(w * math.cos(TAU * j / C), y, .165 + w * .64 * math.sin(TAU * j / C)) for j in range(C)] for y, w in ((-.43, .235), (-.3, .19))], '#5a2018')
    # her P on the back of the hand, and the string that went through both sleeves
    for A, B in (((-.1, .06), (-.1, .34)), ((-.1, .34), (.05, .33)), ((.05, .33), (.07, .22)), ((.07, .22), (-.1, .2))):
        P = [Vector(A).lerp(Vector(B), t) for t in (0, .5, 1)]
        M.beam([M.touch((*q, 1), (0, 0, -1), .004) for q in P], .021, '#33456b', n=3)
    cord(M, [(-.2, -.4, .3), (-.34, -.5, .16), (-.3, -.62, .03), (-.1, -.7, .02), (.08, -.62, .02)], .017, '#c0432f')
    return M.finish('mitten', shade=.42, reach=.16, wet=None, rise=(.8, 1.12))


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
        for a, b, c, d in L: M.beam([(a, -b, y), (c, -d, y)], .013, 'cream', n=3)
    # the boat she drew when the sum was done
    for a, b, c, d in ((.0, .21, .3, .21), (.0, .21, .06, .27), (.06, .27, .26, .27), (.26, .27, .3, .21), (.14, .21, .14, .07), (.14, .07, .26, .18), (.26, .18, .14, .18)): M.beam([(a, -b, y), (c, -d, y)], .01, '#dcd6c6', n=3)
    for a in range(3): M.beam([(-.12 + .035 * a, -.2 + .01 * a, y - .004), (-.05 + .03 * a, -.27, y - .004)], .012, '#6d7683', n=3)   # where a sleeve rubbed something out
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
    c = lambda i, j: [S, SD, S, SL][(i * 3 + j) % 4]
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
        M.loft(R, lambda i, j: '#dba79a' if j == 1 and 0 < i < len(P) - 1 else [S, SD][(i + j) % 2])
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
    M.loft(R, lambda i, j: '#7d5424' if i < 1 else '#a8762a' if i == 1 else YL if i == 2 else [Y, YL, Y, YD][(j + (i > 5)) % 4] if i < 5 else [Y, YD, Y][(i + j) % 3], caps=True)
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
    M.hull([(x, y, 2.5) for x in (-1.12, 1.12) for y in (-.8, .8)] + [(-1.12, 0, 3.05), (1.12, 0, 3.05)], '#7d705a')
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
