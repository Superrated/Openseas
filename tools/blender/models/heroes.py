"""Stage 8, first half: the showpieces of the islands. Each is known from its shadow alone, has one thing that is crooked, and one small story where you look first.
'@1' the wall, '@2' the roof, '@3' wood, '@4' the accent, '@5' stone (trees: '@1'-'@3' three greens, '@2' of the trunk the bark). Front to -y (the game: +z). '<name> glow': windows, lit at night;
'<name> lamp': what always burns. Placed by js/islands/hero-parts.js, in the measures of the old ones (buildHero0 in lab-islands.js)."""
from kit import *
from buildings import poly, arch, roof2
from small_things import rod
from homes import slab, win, door, walls, foot, gables, roofx, chimney, beams, thatch, at_wall
from sea_homes import lite, lantern, round_win, arch_win, arch_door, IRON
from stones import block, st
from plants import crown, trunk
from landmarks import quads, bent, crow
from town import out, both, overarch
import homes, sea_homes

W_, WD, WL, ROPE, CREAM, GOLD, BONE, BONED = '#8a6744', '#5f432c', '#a98258', '#cdb27c', '#efe6d2', '#e2b84a', '#eee5d0', '#d3c7ac'
LAMPS = []


def done(M, reach=1.4, shade=.55, rise=(.88, 1.07)): return M.finish('hero', shade=shade, reach=reach, rays=80, wet=None, rise=rise)


def shine(M, P, col='#ffe08a'): LAMPS.append(([M.M @ Vector(p) for p in P], col))


def clear(): homes.W.clear(); sea_homes.G.clear(); LAMPS.clear()


def sheet(L):
    bpy.ops.wm.read_factory_settings(use_empty=True); M = Model(1)
    for q, c in L: b = bmesh.new(); b.faces.new([b.verts.new(p) for p in q]); M._add(b, c, asis=True)
    return M.finish('glow', shade=0, wet=None, rise=(1, 1), hide=False)


def glow(f):
    def g(): clear(); f(); return sheet([([*q], '#ffd98c') for q in homes.W] + [([*q], c) for q, c in sea_homes.G])
    return g


def lamp(f):
    def g(): clear(); f(); return sheet([([*q], c) for q, c in LAMPS])
    return g


def gull(M, x, y, z, a=0, s=1.):
    with M.at(x, y, z, rz=a, s=s):
        M.chunk(0, 0, .2, .13, .24, .12, '#f4f1e8', n=10, sq=1); M.chunk(0, -.2, .36, .09, .1, .09, '#f4f1e8', n=9, sq=1); M.hull([(-.03, -.28, .36), (.03, -.28, .36), (0, -.42, .33), (0, -.28, .32)], '#e8a33a'); M.hull([(q, y_, z_) for q in (-.14, .14) for y_, z_ in ((-.08, .26), (.3, .2), (.05, .13))], '#a9b2ba')


def hoop(M, r, z, w, col, n=16):
    for k in range(n):
        a, b = TAU * k / n, TAU * (k + 1) / n; rod(M, (r * math.sin(a), -r * math.cos(a), z), (r * math.sin(b), -r * math.cos(b), z), w, col, n=4)


# ================================================================== the lighthouse
def light():
    M = Model(1601); n = 16; t = math.pi / n; R = lambda z: 1.95 + 1.0 * max(0, (16.2 - z) / 15.6) ** 1.8
    M.turned([(-.9, 4.2), (.05, 4.0), (.2, 3.75), (.35, 3.4), (.62, 3.25)], n, '@5', turn=t, plane=.08)
    for i, a in enumerate((.7, 1.6, 2.5, 3.3, 4.2, 5.2)): M.chunk(4.35 * math.sin(a), -4.35 * math.cos(a), -.05, .75, .55, .42, '@5', n=10, k=.92 + .04 * (i % 3))
    for k in range(6):
        z0, z1 = .6 + 2.6 * k, .6 + 2.6 * (k + 1); M.turned([(z0, R(z0)), ((z0 + z1) / 2, R((z0 + z1) / 2)), (z1, R(z1))], n, '@4' if k % 2 else '@1', turn=t, caps=False, crisp=9)
    # the gallery: it swells out on stone brackets, as if somebody ordered it a size too large
    M.turned([(15.2, 2.02), (15.35, 2.14), (15.5, 2.02)], n, '@5', turn=t, caps=False); M.turned([(15.75, 2.0), (16.15, 2.5), (16.3, 3.05), (16.55, 3.12), (16.58, 2.95), (16.58, 1.4)], n, '#3a424c', turn=t, caps=False, crisp=.5)
    for k in range(8):
        with out(M, TAU * k / 8, 0): M.hull([(x, y, z) for x in (-.13, .13) for y, z in ((-1.95, 15.3), (-1.95, 16.25), (-2.85, 16.25), (-2.75, 16.05))], '@5', 1.05)
    for k in range(12): a = TAU * k / 12; rod(M, (2.98 * math.sin(a), -2.98 * math.cos(a), 16.5), (3.02 * math.sin(a), -3.02 * math.cos(a), 17.62), .055, IRON, n=4)
    hoop(M, 3.02, 17.6, .06, IRON, 12); hoop(M, 3.0, 17.08, .035, IRON, 12)
    # the lantern: a low wall, eight panes, a lamp as big as a man
    m = 8; M.turned([(16.5, 1.72), (17.05, 1.68), (17.12, 1.8), (17.22, 1.8)], m, '@4', turn=math.pi / m)
    for k in range(m):
        a, b = [TAU * (k + q) / m + math.pi / m for q in (0, 1)]; p = lambda q, r, z: (r * math.cos(q), r * math.sin(q), z)
        quads(M, [(p(a, 1.5, 17.2), p(b, 1.5, 17.2), p(b, 1.5, 18.85), p(a, 1.5, 18.85))], '#ffe9b0', both=False); shine(M, [p(a, 1.51, 17.24), p(b, 1.51, 17.24), p(b, 1.51, 18.82), p(a, 1.51, 18.82)], '#fff0b8' if k % 2 else '#ffd976')
        rod(M, p(a, 1.56, 17.1), p(a, 1.56, 18.9), .08, IRON, n=4); rod(M, p(a, 1.56, 18.0), p(b, 1.56, 18.0), .04, IRON, n=4)
    M.turned([(18.8, 2.1), (18.92, 2.2), (19.05, 2.12), (19.5, 1.62), (20.05, .82), (20.35, .42), (20.6, .38), (20.72, .5), (20.95, .2)], 16, lambda i, j: ('@4:.75', '@4', '@4:1.06', '@4', '@4:.94', IRON, GOLD, GOLD)[i], plane=.05, crisp=.6)
    rod(M, (0, 0, 20.9), (0, 0, 22.1), .045, IRON, n=4)
    with M.at(0, 0, 21.8, rz=.5): M.hull([(-.95, 0, .02), (-.5, 0, .3), (.1, 0, .16), (.95, 0, .42), (.85, 0, .06), (.3, -.05, -.12), (.3, .05, -.12), (-.4, 0, -.1)], GOLD)      # (a fish: it swims into the wind)
    # the door, with a porch that is too grand for it
    with M.at(0, -3.02, .5):
        arch_door(M, 1.15, 2.1, '@5', '@4')
        for s in (-1, 1): rod(M, (s * .95, -.95, -.6), (s * .9, -.85, 2.35), .1, '@3', n=5); M.hull([(s * x, y, z) for y in (-1.25, .45) for x, z in ((1.25, 2.2), (1.25, 2.36), (0, 3.02), (0, 3.2))], '@2', plane=.05)
        for k in range(3):
            with M.at(0, -.5 - .42 * k, -.18 - .2 * k): M.box(2.2 + .3 * k, .55, .24, '@5', plane=.05)
    for k, a in enumerate((.95, 2.15, 3.35, 4.5, 5.6)):
        z = 3.6 + 2.55 * k
        with out(M, a, R(z) - .06, z):
            poly(M, [(-.5, -.16), (.5, -.16), (.5, .95), (.0, 1.4), (-.5, .95)], -.13, .1, '@5', 1.08, plane=.04); arch_win(M, .5, .86, '@5', cross=True); M.hull([(x, y, zz) for x in (-.58, .58) for y in (-.32, .05) for zz in (-.28, -.14)], '@5', plane=.03)
    # his lunch: a beam on the gallery, a pulley, a basket that has got stuck halfway for years
    with out(M, 1.0, 0):
        rod(M, (0, -2.7, 17.7), (0, -4.35, 17.95), .09, '@3', n=5); rod(M, (0, -2.95, 16.6), (0, -3.7, 17.8), .06, '@3', n=4); M.chunk(0, -4.2, 17.7, .16, .1, .18, IRON, n=9, sq=1); rod(M, (0, -4.2, 17.6), (.05, -4.2, 8.35), .03, ROPE, n=3)
        with M.at(.05, -4.2, 7.35): M.turned([(0, .34), (.5, .46), (.55, .4)], 9, '#b98a4e'); bent(M, [(-.44, 0, .5), (-.2, 0, .95), (.2, 0, .95), (.44, 0, .5)], .035, '#b98a4e', 4); M.chunk(.05, -.05, .6, .3, .22, .16, '#d9a25a', n=10, sq=1); M.chunk(-.2, .05, .62, .13, .12, .14, '#c0432f', n=8, sq=1)
    # socks on the railing
    for i, c in enumerate(('#c8564a', CREAM, '#4a7a9a')):
        a = 4.3 + i * .2
        with out(M, a, 3.06, 17.05): quads(M, [((-.24, -.04, 0), (.24, -.04, 0), (.24, -.04, .56), (-.24, -.04, .56)), ((-.24, -.04, .0), (-.5, -.05, -.02), (-.5, -.05, .2), (-.24, -.04, .24))], c, t=.05)
    gull(M, 2.4, 1.85, 17.62, 2.2, 1.3); gull(M, -.6, -2.98, 17.62, .3, 1.3); return done(M)


# ================================================================== the chapel
def tile(M, y0, y1, ze, zr, x1, sag=.18, col='@2', steps=5, t=.24):
    """a saddle roof along y with a sag in its ridge"""
    R = []
    for i in range(steps):
        u = i / (steps - 1); y = y0 + (y1 - y0) * u; s = sag * math.sin(math.pi * u); e = .05 * math.sin(i * 2.1)
        R.append([(-x1, y, ze - e), (-x1 - .02, y, ze + t - e), (-x1 * .5, y, (ze + zr) / 2 + t * .72 - s * .6), (0, y, zr + t - s), (x1 * .5, y, (ze + zr) / 2 + t * .72 - s * .6), (x1 + .02, y, ze + t + e), (x1, y, ze + e), (0, y, zr - .1 - s)])
    M.loft(R, lambda i, j: f'{col}:{(.6, .96, 1.05, 1.0, .92, .6, .5, .5)[j] * (1 + .04 * (i % 2)):.2f}', plane=.06, crisp=.7)


def chapel():
    M = Model(1602)
    M.hull([(x * q, y, z) for x in (-1, 1) for y0 in (0,) for (q, y, z) in ((2.95, -4.2, -.9), (2.95, 6.25, -.9), (2.78, -4.2, .55), (2.78, 6.1, .55))], '@5', plane=.12)
    M.hull([(x * 2.55, y, z) for x in (-1, 1) for y in (-4.1, 5.95) for z in (.5, 4.5)], '@1', plane=.05); poly(M, [(-2.55, 4.45), (0, 7.5), (2.55, 4.45)][::-1], 5.6, 5.95, '@1'); tile(M, -3.9, 6.5, 4.05, 7.6, 3.15)
    for k in range(7): y = -3.0 + 1.5 * k; M.hull([(x, y + q, 7.72 - .18 * math.sin(math.pi * (y + 3.9) / 10.4) + z) for x in (-.14, .14) for q, z in ((-.35, 0), (.35, 0), (-.3, .28), (.0, .42), (.3, .28))], '@2', .85)
    GL = ('#c8463a', '#3f74b8', '#e3bf54')
    for s in (-1, 1):
        for i, y in enumerate((-2.2, .7, 3.6)):
            with M.at(s * 2.55, y, 1.55, rz=s * math.pi / 2):
                I = arch(.95, 2.1, 4); poly(M, [(x * 1.36, z * 1.08 - .12) for x, z in I], -.13, .05, '@5', 1.06, plane=.04)
                for j, (z0, z1) in enumerate(((0, .62), (.68, 1.3), (1.36, 1.98))):
                    w = .47 if j < 2 else .34; slab(M, -w, -.03, z0, z1, .15, GL[(i + j) % 3]); slab(M, .03, w, z0, z1, .15, GL[(i + j + 1) % 3]); lite(M, [(-w, -.17, z0), (-.03, -.17, z0), (-.03, -.17, z1), (-w, -.17, z1)], GL[(i + j) % 3]); lite(M, [(.03, -.17, z0), (w, -.17, z0), (w, -.17, z1), (.03, -.17, z1)], GL[(i + j + 1) % 3])
        for y in (-.75, 2.15, 5.3):
            M.hull([(s * x, y + q, z) for q in (-.32, .32) for x, z in ((2.5, -.6), (3.75, -.6), (3.55, 1.5), (3.05, 2.1), (2.5, 3.7))], '@5', plane=.08)
    with M.at(0, 5.95, 5.0, rz=math.pi): round_win(M, .62, '@5', n=10, col='#ffcf6a')
    with M.at(0, 5.95, 1.3, rz=math.pi): arch_win(M, .8, 1.7, '@5', col='#ffcf6a')
    # the tower: it has leaned a little ever since they hung the big bell
    with M.at(0, -5.5, 0, ry=.028, rx=-.012):
        S = lambda a, z: [(-a, -a, z), (a, -a, z), (a, a, z), (-a, a, z)]
        M.loft([S(2.25, -1.0), S(2.1, .5), S(1.9, .8)], '@5', plane=.1); M.loft([S(1.8, .7), S(1.68, 6.9)], '@1', plane=.06); M.loft([S(1.7, 6.8), S(1.95, 6.98), S(1.95, 7.2), S(1.7, 7.3)], '@5', plane=.05)
        for x in (-1, 1):
            for y in (-1, 1): M.hull([(x * q, y * w, z) for q in (.72, 1.68) for w in (.72, 1.68) for z in (7.2, 8.75)], '@1', plane=.05)
        for k in range(4):
            with M.at(rz=k * math.pi / 2):
                I = [(x, z + 7.25) for x, z in arch(1.44, 2.15, 4) if z > 1.2]; overarch(M, I, 1.66, 9.95, -1.66, -1.1); M.hull([(x, y, z) for x in (-.8, .8) for y in (-1.72, -1.5) for z in (7.2, 7.75)], '@5', 1.04)
        M.turned([(7.86, .9), (7.95, .95), (8.12, .8), (8.5, .63), (8.95, .56), (9.18, .38), (9.26, .12)], 12, '#c08a3c', caps=False, crisp=9); M.chunk(0, 0, 7.8, .16, .16, .18, IRON, n=9, sq=1); rod(M, (0, 0, 9.2), (0, 0, 9.6), .1, IRON, n=4); rod(M, (-1.4, 0, 9.5), (1.4, 0, 9.5), .12, '@3', n=4)
        M.loft([S(1.7, 9.85), S(2.08, 10.05), S(2.08, 10.3), S(1.95, 10.36)], '@5', plane=.05)
        q8 = lambda a, z: [(-a, -a, z), (0, -a, z), (a, -a, z), (a, 0, z), (a, a, z), (0, a, z), (-a, a, z), (-a, 0, z)]; o8 = lambda r, z: [(r * math.cos(b), r * math.sin(b), z) for b in [-.75 * math.pi + k * math.pi / 4 for k in range(8)]]
        M.loft([q8(2.2, 10.22), q8(2.15, 10.42), o8(1.72, 11.3), o8(.95, 14.2), o8(.09, 17.6)], lambda i, j: f'@2:{(.6, .95, 1.0, 1.05)[i] * (1 + .05 * (j % 2)):.2f}', plane=.05, crisp=.5)
        for k in range(4):
            with M.at(0, 0, 11.35, rz=k * math.pi / 2):
                M.hull([(x, y, z) for x in (-.36, .36) for y, z in ((-1.78, 0), (-1.0, 0), (-1.74, .62), (-1.1, .62))] + [(0, -1.74, 1.05), (0, -.9, 1.05)], '@1'); slab_ = [(-.16, .08), (.16, .08), (.16, .5), (-.16, .5)]; poly(M, slab_[::-1], -1.8, -1.7, '#2c3338')
                for s in (-1, 1): M.hull([(s * .52, y, .52) for y in (-1.98, -.9)] + [(s * .5, y, .66) for y in (-1.98, -.9)] + [(0, y, 1.05) for y in (-1.98, -.7)] + [(0, y, 1.22) for y in (-1.98, -.7)], '@2', .92)
        rod(M, (0, 0, 17.3), (0, 0, 18.5), .05, IRON, n=4)
        with M.at(0, 0, 18.45, rz=.7): M.hull([(-.55, 0, .1), (-.35, 0, -.12), (.1, -.07, -.16), (.1, .07, -.16), (.42, 0, .1), (.38, 0, .42), (.55, 0, .36), (.0, 0, .12)], GOLD); M.hull([(-.4, 0, 0), (-.95, 0, .55), (-.62, 0, .72), (-.25, 0, .15), (-.4, .04, .1), (-.4, -.04, .1)], GOLD); M.hull([(.28, 0, .42), (.5, 0, .44), (.4, 0, .6), (.3, 0, .56), (.38, .03, .45), (.38, -.03, .45)], '#c0432f')
        # the clock: ten to two, as it was on the day it stopped
        with M.at(0, -1.76, 5.35):
            P = [(.92 * math.sin(TAU * k / 12), .92 * math.cos(TAU * k / 12)) for k in range(12)]; poly(M, P, -.12, .1, '@5'); poly(M, [(x * .84, z * .84) for x, z in P], -.15, 0, CREAM)
            for a, l, w in ((-TAU / 6, .64, .05), (TAU * 1.83 / 12, .42, .07)): rod(M, (0, -.18, 0), (l * math.sin(a), -.18, l * math.cos(a)), w, '#33404a', n=4)
        with M.at(0, -1.84, .2):
            arch_door(M, 1.35, 2.5, '@5', '@4')
            for s in (-1, 1): M.hull([(s * x, y, z) for y in (-1.15, .3) for x, z in ((1.35, 2.35), (1.35, 2.55), (0, 3.55), (0, 3.78))], '@2', plane=.05); rod(M, (s * 1.12, -.95, -.6), (s * 1.12, -.9, 2.6), .11, '@3', n=5); rod(M, (s * 1.12, -.9, 1.9), (s * .55, -.92, 2.75), .07, '@3', n=4)
            for k in range(3):
                with M.at(0, -.45 - .4 * k, -.2 - .2 * k): M.box(2.6 + .4 * k, .5, .24, '@5', plane=.05)
        for z, y, r in ((.9, .6, .7), (1.9, .9, .62), (2.9, .5, .55), (3.8, .9, .46), (4.6, .65, .36)): M.chunk(1.78, y, z, .2, r, r * .85, '#5d8a45', n=11, sq=1)
    # an anchor by the door: who came home brought it
    with M.at(2.5, -7.7, .1, rx=-.35, rz=-.3):
        rod(M, (0, 0, .1), (0, 0, 1.9), .08, '#5b4b44', n=5); rod(M, (-.5, 0, 1.6), (.5, 0, 1.6), .06, W_, n=4)
        for s in (-1, 1): bent(M, [(0, 0, .12), (s * .45, 0, .22), (s * .78, 0, .7)], .09, '#5b4b44', 5, .05)
        with M.at(0, 0, 2.05, rx=math.pi / 2): M.ring(.13, 0, .06, .08, 7, '#5b4b44')
    return done(M)


# ================================================================== the crooked house
def storey(M, w, d, h, kind, wall='@1', roof='@2', rh=2.0, z0=0., fr='@3'):
    walls(M, w, d, h, wall, z0=z0)
    if kind == 'thatch': gables(M, w, d, h, rh, wall); thatch(M, w, d, h, rh, .62)
    else: gables(M, w, d, h, rh, wall); roofx(M, w, d, h, rh, roof, .42, .24, .16)
    if kind == 'timber': beams(M, w, d, h, z0)


def floor(M, w, d, bal=0.):
    """the boards it stands on, and a balcony in front"""
    n = 6
    for k in range(n):
        x = (k - (n - 1) / 2) * (w + .5) / n
        with M.at(x, -bal / 2 + .04 * (k % 2), -.14): M.box((w + .5) / n - .03, d + .5 + bal, .22, '@3', .9 + .07 * (k % 2), plane=.03)
    if bal:
        y = -d / 2 - bal - .12; X = [-w / 2 - .1 + (w + .2) * k / 4 for k in range(5)]
        for x in X: rod(M, (x, y, -.1), (x + .03, y, .95), .06, '@3', n=4)
        rod(M, (X[0] - .1, y, .92), (X[-1] + .12, y, .97), .06, '@3', 1.15, n=4); rod(M, (X[0], y, .48), (X[-1], y, .5), .04, '@3', n=4)
        for x in (X[0], X[-1]): rod(M, (x, y, .92), (x, -d / 2, .92), .05, '@3', n=4)


def stairs(M, a, b, w=.8, n=None):
    a, b = Vector(a), Vector(b); d = b - a; n = n or max(3, round(d.z / .42)); f = Vector((d.x, d.y, 0)).normalized(); s = Vector((-f.y, f.x, 0)) * w / 2
    for q in (-1, 1): M.beam([a + s * q, b + s * q], .07, '@3', .85, n=4)
    for k in range(1, n):
        p = a + d * k / n
        with M.at(*p, rz=math.atan2(f.y, f.x)): M.box(.3, w, .07, '@3', 1.1, plane=0)


def crooked():
    """five houses that could not agree on where the street was"""
    M = Model(1603)
    # the ground floor: broad, black timber, its roof already carrying too much
    foot(M, 6.2, 5.2); storey(M, 6.2, 5.2, 2.8, 'timber', rh=2.5, z0=.55)
    with at_wall(M, 0, -.4, .55, 6.2, 5.2): door(M, 1.05, 1.9, hood='@2')
    for u, c in ((-2.15, '#e04a5a'), (1.6, '#f0c850')):
        with at_wall(M, 0, u, 1.2, 6.2, 5.2): win(M, .9, .95, shut='@4', box=c)
    for s in (1, 3):
        with at_wall(M, s, .9, 1.2, 6.2, 5.2): win(M, .8, .85, deep=False)
    with at_wall(M, 2, 0, 1.2, 6.2, 5.2): win(M, .8, .85, deep=False)
    # the first floor: under thatch, turned to the sun
    with M.at(.55, -.15, 4.85, rz=.3, ry=.035):
        floor(M, 5.2, 4.3, 1.1); storey(M, 5.2, 4.3, 2.3, 'thatch', rh=2.2)
        with at_wall(M, 0, 1.2, 0, 5.2, 4.3): slab(M, -.55, .55, 0, 1.95, .08, '@3'); slab(M, -.42, .42, 0, 1.82, .12, '#4a6a8a'); slab(M, .2, .3, .85, .95, .17, GOLD)
        for u, c in ((-1.6, '#c86ad0'), (-.2, None)):
            with at_wall(M, 0, u, .75, 5.2, 4.3): win(M, .8, .85, shut='#4a6a8a' if c else None, box=c)
        for s in (1, 3):
            with at_wall(M, s, .2, .8, 5.2, 4.3): win(M, .75, .8, deep=False)
        for i, x in enumerate((-2.2, -1.2, 1.9)): M.turned([(0, .16), (.3, .21)], 7, '#b8643a') if False else None
    # the second: tall and thin, in the accent, leaning back the other way
    with M.at(-.5, .25, 9.25, rz=-.26, ry=-.05):
        floor(M, 4.3, 3.7, .9); storey(M, 4.3, 3.7, 2.5, 'timber', '@1:.94', '@4', 2.1)
        with at_wall(M, 0, -1.1, 0, 4.3, 3.7): slab(M, -.5, .5, 0, 1.9, .08, '@3'); slab(M, -.38, .38, 0, 1.78, .12, '@4'); slab(M, .16, .26, .85, .95, .17, GOLD)
        with at_wall(M, 0, .85, .8, 4.3, 3.7): win(M, .85, .95, shut='@4', box='#f0c850')
        for s in (1, 3):
            with at_wall(M, s, 0, .9, 4.3, 3.7): win(M, .7, .85, deep=False)
            with at_wall(M, s, 0, 2.75, 4.3, 3.7): win(M, .55, .6, deep=False)
    # the third: somebody's bedroom
    with M.at(.35, -.1, 13.45, rz=.38, ry=.06):
        floor(M, 3.3, 3.0, .75); storey(M, 3.3, 3.0, 2.1, 'plain', '@1:1.04', '@2:.9', 1.8)
        with at_wall(M, 0, 0, .7, 3.3, 3.0): round_win(M, .48, '@3')
        for s in (1, 3):
            with at_wall(M, s, 0, .75, 3.3, 3.0): win(M, .65, .75, deep=False)
        with M.at(1.0, -1.95, .0): M.turned([(0, .17), (.32, .22)], 7, '#b8643a'); M.chunk(0, 0, .5, .24, .22, .22, '#5f8a4a', n=9, sq=1); M.chunk(.05, -.05, .72, .1, .1, .09, '#e04a5a', n=8, sq=1)
    # and on top a lookout, for whoever still wants to go higher
    with M.at(-.1, .1, 16.9, rz=-.12, ry=-.07):
        floor(M, 2.0, 1.9); M.loft([[(sx * a, sy * b, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, a, b in ((0, .95, .9), (1.6, 1.08, 1.02))], '@4', plane=.05)
        for k in range(4):
            with M.at(rz=k * math.pi / 2):
                with M.at(0, -1.0, .45, rx=.07): win(M, .75, .75, frame='@3', deep=False)
        M.loft([[(sx * a, sy * a, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, a in ((1.52, 1.5), (1.66, 1.52), (2.6, .7), (4.0, .06))], lambda i, j: ('@2:.7', '@2', '@2:1.05')[i], plane=.06)
        rod(M, (0, 0, 3.8), (0, 0, 5.6), .05, IRON, n=4); quads(M, [((.05, 0, 5.5), (.05, 0, 4.75), (.8, .12, 4.82), (.8, .12, 5.42)), ((.8, .12, 5.42), (.8, .12, 4.82), (1.6, -.08, 5.12), (1.6, -.08, 5.12 + .02))], '@4', t=.05)
    # what holds it up: props, and hope
    for a, b in (((-2.5, -2.2, 3.4), (-2.2, -2.6, 4.7)), ((3.0, -1.9, 2.9), (3.1, -1.6, 4.7)), ((-2.6, 1.9, 3.4), (-2.6, 1.6, 4.7)), ((2.4, 2.2, 3.4), (2.3, 2.6, 4.7)), ((3.3, -.9, 6.4), (1.7, -.9, 9.0)), ((-2.6, -1.4, 7.6), (-2.3, -1.6, 9.0)), ((-2.2, 1.9, 7.4), (-2.5, 1.7, 9.0)), ((1.9, 1.5, 11.0), (1.7, 1.2, 13.2)), ((-1.6, -1.6, 12.2), (-1.3, -1.6, 13.2)), ((-1.6, 1.4, 12.3), (-1.2, 1.2, 13.2))): rod(M, a, b, .13, '@3', .85, n=4)
    # one chimney for all of them, and it had to go round everybody
    C = [(-2.9, .6, 1.2), (-3.35, .7, 4.4), (-3.2, .8, 7.2), (-2.75, .9, 9.8), (-2.75, .9, 12.2), (-2.05, .9, 14.6), (-1.9, .9, 17.0)]
    M.beam(C, .46, '@5', n=4, end=.34)
    for p in C[1:-1]: M.chunk(*p, .5, .5, .16, '@5', n=12, k=.9)
    with M.at(-1.88, .9, 17.0, ry=.12): M.box(.86, .86, .2, '@5', .85, plane=.05); M.turned([(.1, .26), (.5, .2)], 7, '#a5553a')
    # stairs from one door to the next
    stairs(M, (4.9, -1.2, 0), (3.5, -2.6, 4.75), .8); stairs(M, (-2.9, -2.2, 4.9), (-3.0, -2.1, 9.2), .7, 11); stairs(M, (2.0, -1.4, 9.2), (2.15, -1.5, 13.4), .65, 11)
    # bread goes up in a basket, washing hangs where there is wind
    rod(M, (1.6, -1.3, 15.4), (3.6, -1.9, 15.7), .08, '@3', n=4); rod(M, (3.5, -1.87, 15.6), (3.55, -1.87, 3.6), .025, ROPE, n=3)
    with M.at(3.55, -1.87, 2.75): M.turned([(0, .28), (.42, .38)], 8, '#b98a4e'); M.chunk(0, 0, .5, .26, .2, .15, '#d9a25a', n=9, sq=1)
    P = [(3.2, .9, 8.0), (4.7, 1.3, 7.55), (6.2, 1.7, 7.7)]; rod(M, (6.2, 1.7, -.4), (6.3, 1.7, 7.9), .09, '@3', n=5); bent(M, P, .025, ROPE, 3)
    for i, (x, c) in enumerate(((3.75, '#c8564a'), (4.45, CREAM), (5.2, '#4a7a9a'))): y = .9 + (x - 3.2) * .27; quads(M, [((x, y, 7.75), (x + .55, y + .15, 7.68), (x + .6, y + .25, 6.75), (x + .02, y + .1, 6.8))], c, t=.05)
    return done(M, 1.2)


# ================================================================== the windmill
def mill():
    """the sails look out to sea (-y), the door is on the lee side"""
    M = Model(1604); n = 16; t = math.pi / n; R = lambda z: 2.12 + 1.2 * max(0, (10.9 - z) / 9.4) ** 1.5
    M.turned([(-.9, 5.0), (.15, 4.75), (.3, 4.5), (.34, 3.8)], n, '@5', turn=t, plane=.08); M.turned([(.2, 3.75), (1.55, 3.5), (1.75, 3.35)], n, '@5', 1.04, turn=t, plane=.07)
    Z = (1.7, 3.6, 6.2, 8.6, 10.9); M.turned([(z, R(z)) for z in Z], n, '@1', turn=t, crisp=9)
    # the stage
    M.turned([(4.28, 2.5), (4.28, 4.3), (4.5, 4.36), (4.52, 2.5)], n, '@3', turn=t, caps=False, plane=.04, crisp=.5)
    for k in range(12):
        a = TAU * (k + .5) / 12; s, c = math.sin(a), -math.cos(a); rod(M, (4.2 * s, 4.2 * c, 4.4), (4.26 * s, 4.26 * c, 5.55), .06, '@3', n=4); rod(M, (4.0 * s, 4.0 * c, 4.3), (R(2.7) * .98 * s, R(2.7) * .98 * c, 2.6), .1, '@3', .85, n=4)
    hoop(M, 4.27, 5.52, .065, '@3', 12); hoop(M, 4.24, 5.02, .04, '@3', 12)
    # the cap: an upturned boat, which is what it was
    M.turned([(10.7, 2.28), (10.85, 2.5), (11.1, 2.5), (11.15, 2.3)], n, '@3', turn=t, plane=.05); L = []
    for y, w, h in ((-3.05, 1.15, 1.7), (-2.3, 2.0, 2.35), (-.6, 2.55, 2.95), (1.2, 2.45, 2.85), (2.6, 1.7, 2.25), (3.5, .55, 1.75)): L.append([(-w, y, 11.05), (-w * 1.02, y, 11.05 + h * .34), (-w * .72, y, 11.05 + h * .76), (0, y, 11.05 + h), (w * .72, y, 11.05 + h * .76), (w * 1.02, y, 11.05 + h * .34), (w, y, 11.05)])
    M.loft(L, lambda i, j: f'@2:{(.8, .94, 1.05, 1.05, .94, .8, .5)[j] * (1 + .05 * (i % 2)):.2f}', plane=.07, crisp=.62); bent(M, [(0, -3.1, 12.75), (0, -2.3, 13.42), (0, -.6, 14.02), (0, 1.2, 13.92), (0, 2.6, 13.32), (0, 3.6, 12.85)], .15, '@3', 4)
    with M.at(0, -3.06, 11.15): poly(M, [(-1.1, -.12), (1.1, -.12), (1.0, .55), (.4, .72), (-.4, .72), (-1.0, .55)], -.12, .1, '@4', plane=.04); M.hull([(.2 * math.cos(a), -.17, .28 + .2 * math.sin(a)) for a in [TAU * k / 8 for k in range(8)]] + [(0, -.1, .28)], GOLD)
    rod(M, (0, .2, 13.9), (0, .2, 15.4), .05, IRON, n=4)
    with M.at(0, .2, 15.15, rz=.9): M.hull([(-.9, 0, 0), (-.9, 0, .1), (.7, 0, .0), (.7, 0, .1), (0, .03, .05), (0, -.03, .05)], IRON); M.hull([(.6, 0, -.2), (.6, 0, .3), (1.05, 0, .05), (.7, .03, .05), (.7, -.03, .05)], GOLD); quads(M, [((-.95, 0, -.18), (-.45, 0, .02), (-.45, 0, .1), (-.95, 0, .3))], GOLD, t=.04)
    # the tail, down to the wheel that turns the cap
    for s in (-1, 1): rod(M, (s * 1.5, 2.0, 11.2), (s * .18, 6.9, 1.3), .13, '@3', n=4)
    rod(M, (0, 3.3, 11.9), (0, 7.3, .75), .17, '@3', .92, n=5)
    for z, w in ((8.4, 1.05), (5.4, .65)): y = 2.0 + (11.2 - z) * .495; rod(M, (-w, y, z), (w, y, z), .08, '@3', n=4)
    with M.at(0, 7.15, 1.35, rx=.42):
        hoopv = [(1.05 * math.cos(TAU * k / 10), 0, 1.05 * math.sin(TAU * k / 10)) for k in range(11)]
        for a, b in zip(hoopv, hoopv[1:]): rod(M, a, b, .07, '@3', 1.1, n=4)
        for k in range(5): rod(M, (0, 0, 0), hoopv[k * 2], .05, '@3', n=4)
    # the door, under a striped awning; flour that is ready to go
    with M.at(0, 3.52, .3, rz=math.pi):
        arch_door(M, 1.25, 2.3, '@5', '@4')
        for k in range(5): x = -1.1 + .44 * k; M.hull([(q, y, z) for q in (x, x + .43) for y, z in ((.1, 3.1), (.1, 3.0), (-1.15, 2.5), (-1.15, 2.4), (-1.18, 2.22))], '@4' if k % 2 == 0 else CREAM)
        for s in (-1, 1): rod(M, (s * 1.05, -1.1, -.5), (s * 1.05, -1.1, 2.5), .06, '@3', n=4)
        for k in range(2):
            with M.at(0, -.5 - .45 * k, -.16 - .22 * k): M.box(2.4 + .3 * k, .55, .26, '@5', plane=.05)
        for i, (x, y, z) in enumerate(((1.75, -.55, .2), (2.35, -.35, .2), (2.05, -.5, .82))): M.chunk(x, y, z, .36, .32, .42, '#eae1cc', n=12, sq=.9); M.chunk(x, y, z + .42, .12, .11, .1, '#eae1cc', n=8, sq=1)
    for a, z in ((1.0, 7.0), (-1.0, 6.4), (2.35, 8.7), (-2.4, 7.6), (.55, 2.3), (-2.2, 2.3)):
        with out(M, a, R(z) - .05, z): win(M, .62, .8, frame='@3', box='#e04a5a' if z > 6.3 else None, shut='@4' if z < 7.2 else None)
    # a sack on its way up, and nobody at the rope
    rod(M, (.9, 1.6, 12.4), (1.75, 3.4, 12.5), .1, '@3', n=4); rod(M, (1.72, 3.3, 12.4), (1.76, 3.32, 8.1), .03, ROPE, n=3); M.chunk(1.76, 3.32, 7.6, .34, .32, .48, '#eae1cc', n=12, sq=.9)
    return done(M)


def sails():
    """they turn round the origin and look to -y. Three have their cloth, one is bare, one was patched with whatever there was"""
    M = Model(1605); rod(M, (0, 3.0, 0), (0, -.75, 0), .34, '#4a4038', n=8, end=.3); M.turned([(-.0, .1), (.01, .1)], 4, W_) if False else None
    M.beam([(0, -.7, 0), (0, -1.05, 0)], .42, '#4a4038', n=8, end=.24)
    for k in range(4):
        with M.at(ry=k * math.pi / 2):
            M.beam([(0, -.45 - .02 * (k % 2), 0), (0, -.5, 6.9)], .17, '@3', n=4, end=.09); X = lambda z: (.12, 1.32 + .05 * (z - 1.4))
            y = lambda z, x: -.42 - .1 * x * (1 - z / 9)
            rod(M, (X(1.4)[1], y(1.4, 1.3), 1.4), (X(6.7)[1], y(6.7, 1.5), 6.7), .055, '@3', n=4); rod(M, (.7, y(1.4, .7), 1.4), (.78, y(6.7, .8), 6.7), .04, '@3', n=4); rod(M, (-.42, -.44, 1.6), (-.42, -.46, 6.6), .05, '@3', n=4)
            for i in range(7): z = 1.45 + .87 * i; rod(M, (-.46, -.44, z), (X(z)[1] + .05, y(z, 1.4), z), .045, '@3', 1.08, n=4)
            if k == 2: continue
            top = 6.62 if k != 1 else 5.0; C = [(z, X(z)) for z in (1.45, 3.2, 5.0, 6.62) if z <= top + .01]
            quads(M, [((.1, y(a, 0) - .07, a), (p[1], y(a, 1.4) - .09, a), (q[1], y(b, 1.4) - .09, b), (.1, y(b, 0) - .07, b)) for (a, p), (b, q) in zip(C, C[1:])], CREAM if k != 3 else '#e6d9bc', t=.05)
            if k == 1: quads(M, [((.1, -.5, 5.0), (1.5, -.62, 5.0), (.62, -.62, 5.75), (.1, -.52, 5.4))], CREAM, t=.05)
            if k == 3: quads(M, [((.35, -.6, 3.4), (1.1, -.68, 3.35), (1.15, -.68, 4.3), (.4, -.6, 4.25))], '@4', t=.05)
    return done(M, .8)


# ================================================================== the bones of the whale
def bones():
    """lies along x, head to +x. The jaws make a gate at 8.2; the backbone goes on until -14"""
    M = Model(1606)
    for s in (-1, 1): bent(M, [(8.6, s * .9, -.5), (8.75, s * 2.35, 1.6), (8.5, s * 2.55, 3.6), (8.1, s * 1.75, 5.4), (7.75, s * .12, 6.35)], .62, BONE, 7, .3)
    M.chunk(7.75, 0, 6.35, .42, .4, .34, BONED, n=12, sq=1)
    M.hull([(2.9, y, z) for y in (-1.5, 1.5) for z in (.5, 2.5)] + [(4.4, y, z) for y in (-2.05, 2.05) for z in (-.1, 2.6)] + [(5.6, y, 1.9) for y in (-1.3, 1.3)] + [(5.8, y, -.2) for y in (-1.5, 1.5)], BONE, plane=.22)
    M.hull([(5.3, y, z) for y in (-1.15, 1.15) for z in (-.2, 1.75)] + [(7.4, y, z) for y in (-.65, .65) for z in (-.2, .95)] + [(8.3, y, z) for y in (-.25, .25) for z in (-.2, .4)], BONE, .97, plane=.14); M.chunk(2.95, 0, 1.55, .75, 1.45, 1.05, BONE, n=16, sq=.9)
    for s in (-1, 1): M.chunk(4.55, s * 1.92, 1.25, .5, .3, .46, '#4a423a', n=12, sq=1)
    for k in range(9): x = 5.7 + .27 * k; w = 1.1 - .1 * k; M.hull([(x + q, s * w * r, z) for q in (-.05, .05) for s in (-1, 1) for r, z in ((1, .75 - .05 * k), (.86, .2))], '#8f8270')      # (the baleen)
    sp = lambda t: Vector((2.9 - 14.2 * t, .5 * math.sin(t * 3.2), .5 + 3.1 * math.sin(min(1, t * 1.55) * math.pi * .62) * (1 - t * .52)))
    n = 19
    for k in range(n):
        p = sp(k / (n - 1)); r = .82 * (1 - k / n * .72)
        M.chunk(*p, r * .62, r * .85, r * .8, BONE if k % 2 else BONED, n=12, sq=.8)
        if k < 16: M.hull([p + Vector(q) * r for q in ((-.35, -.14, .5), (.35, -.14, .5), (-.35, .14, .5), (.35, .14, .5), (-.5, 0, 1.75), (-.15, 0, 1.8))], BONE)
        for s in (-1, 1):
            if k < 15: M.hull([p + Vector((q[0], s * q[1], q[2])) * r for q in ((-.3, .5, -.12), (.3, .5, -.12), (-.3, .5, .16), (.3, .5, .16), (-.35, 1.55, .1), (.05, 1.5, .1))], BONED)
    for i in range(11):
        t = (i + 1.1) / 17.5; p = sp(t); s_ = 1 - .055 * abs(i - 3.0) - .02 * i; h = p.z
        for s in (-1, 1):
            if (i, s) in ((8, 1),): bent(M, [p + Vector((0, s * .5, 0)), p + Vector((-.1, s * 1.7 * s_, .55 * s_)), p + Vector((-.25, s * 2.6 * s_, .1))], .24, BONE, 6, .2); continue
            bent(M, [p + Vector((0, s * .5, 0)), p + Vector((-.1, s * 1.9 * s_, .62 * s_)), p + Vector((-.25, s * 3.1 * s_, -.25)), Vector((p.x - .4, p.y + s * 3.5 * s_, h * .42)), Vector((p.x - .45, p.y + s * 3.3 * s_, -.45))], .27, BONE, 6, .13)
            if i % 3 == 1: M.chunk(p.x - .45, p.y + s * 3.35 * s_, .12, .5, .45, .4, '@2', n=11, sq=1)
    M.chunk(-11.5, .1, .25, .5, .3, .22, BONED, n=10, sq=1)
    for s in (-1, 1): M.hull([(x, s * y, z) for x, y, h in ((-11.5, .1, .4), (-12.2, .1, .4), (-11.9, 1.0, .34), (-12.5, 1.1, .3), (-12.7, 2.0, .2), (-13.0, 1.9, .16)) for z in (-.1, h)], BONE, plane=.05)
    # a lantern in the gate; between two ribs somebody hung a swing
    rod(M, (7.75, 0, 6.2), (7.75, 0, 5.05), .03, IRON, n=3); lantern(M, 7.75, 0, 4.55, .95)
    q = sp(4.6 / 17.5)
    for y in (-.38, .38): rod(M, (q.x - .1, q.y + 1.9 + y * .2, q.z + .55), (q.x - .1 + y, q.y + 1.95, .72), .03, ROPE, n=3)
    with M.at(q.x - .1, q.y + 1.95, .7, rz=.05): M.box(1.05, .34, .08, W_, plane=.02)
    # what children bring: shells, glass, a crown of flowers on the brow
    for i, (x, y, c) in enumerate(((5.6, -3.2, '#f0b8a8'), (6.0, -3.0, '#9fd8e0'), (5.3, -2.8, CREAM), (6.2, -3.4, '#f0c850'), (5.75, -3.55, CREAM))): M.chunk(x, y, .1, .2, .17, .13, c, n=8, sq=1)
    for i in range(7): a = math.pi * (i + .5) / 7; M.chunk(4.0 + .1 * math.sin(i), -1.35 + 2.7 * i / 6, 2.68, .2, .2, .15, ('#e04a5a', '#f2d24a', '#f4efe2', '#b79ae0')[i % 4], n=8, sq=1)
    q = sp(6 / (n - 1)); crow(M, q.x - .2, q.y, q.z + .95, .6, 1.4); return done(M, 1.6)


# ================================================================== the giant tree
def tree(wild=False):
    """'@2' the bark, '@3' the wood of the hut, '@4' its door, '@1' its wall, '@5' its roof"""
    def f():
        M = Model(1607); BK = '@2'
        trunk(M, [(0, 0, -.8, 2.5), (0, 0, .7, 2.0), (.12, 0, 3.2, 1.62), (-.15, .1, 6.0, 1.42), (.1, 0, 8.6, 1.25)], 10, turn=.2)
        for k, a in enumerate((.75, 1.75, 2.75, 3.75, 4.7, 5.55)):      # (0 is the front, where the door is)
            s, c = math.sin(a), -math.cos(a); l = (5.0, 4.2, 5.4, 4.4, 5.2, 4.3)[k]; b = .25 * (1 if k % 2 else -1); s2, c2 = math.sin(a + b), -math.cos(a + b)
            M.beam([(1.1 * s, 1.1 * c, 2.5), (2.1 * s, 2.1 * c, 1.0), (3.4 * s2, 3.4 * c2, .35), (l * s2, l * c2, -.35)], .85, BK, .95, n=6, end=.18)
        for p in (((0, 0, 7.2), (2.6, -1.4, 9.8), (5.2, -2.6, 11.6)), ((0, 0, 7.0), (-2.4, -1.9, 9.6), (-4.8, -3.0, 11.9)), ((0, 0, 7.6), (-1.9, 2.6, 10.2), (-3.4, 4.6, 12.0)), ((.1, 0, 7.4), (2.2, 2.4, 9.8), (4.0, 4.2, 12.2)), ((.1, 0, 8.2), (.3, .2, 11.0), (.2, .1, 13.5))): M.beam(list(p), .8, BK, n=7, end=.3)
        for a, z in ((2.2, 4.4), (4.2, 3.4)): 
            with out(M, a, 1.35, z): M.chunk(0, 0, 0, .5, .4, .5, BK, n=11, k=.85); M.chunk(0, -.38, 0, .28, .1, .3, '#3a2c24', n=9, sq=1)
        for x, y, h, r in ((2.9, -2.6, .5, .42), (3.4, -2.2, .32, .28), (-3.2, 2.3, .42, .36), (-2.9, -2.9, .3, .26), (-3.5, -2.5, .55, .44), (1.4, 3.6, .4, .34)):
            M.turned([(-.2, r * .36), (h, r * .26)], 6, '#efe4cc', caps=False)
            with M.at(x, y, 0): M.turned([(-.2, r * .36), (h, r * .26)], 6, '#efe4cc', caps=False); M.turned([(h - .03, r * .55), (h, r), (h + r * .4, r * .78), (h + r * .74, r * .2)], 9, '#c0432f'); M.chunk(r * .4, -r * .45, h + r * .5, .07, .07, .05, '#f6efe0', n=8, sq=1)
        if wild:
            crow(M, 2.4, -1.35, 9.95, .5, 1.6); return done(M, 1.8)
        # somebody lives in it: a round door, windows that climb the trunk, a stovepipe
        with M.at(0, -1.98, .1):
            arch_door(M, 1.3, 2.35, '@3', '@4', '#8f887b'); M.hull([(x, y, z) for x, z in ((-1.15, 2.35), (1.15, 2.35), (-.95, 2.62), (.95, 2.62), (0, 3.0)) for y in (-.95, .3)], '@5', plane=.08)
            rod(M, (1.05, .1, 2.1), (1.1, -.75, 2.2), .05, IRON, n=4); lantern(M, 1.1, -.72, 1.78, .55)
        for a, z, r in ((.75, 3.7, .36), (-.65, 5.3, .32), (.35, 7.1, .28), (2.9, 5.9, .3)):
            with out(M, a, 1.62 - .05 * z + .18, z): round_win(M, r, '@3')
        bent(M, [(-1.2, .3, 3.0), (-2.2, .35, 3.1), (-2.35, .35, 3.9)], .17, IRON, 6); M.turned([(0, .1), (.01, .1)], 4, W_) if False else None
        with M.at(-2.35, .35, 3.95): M.turned([(.1, .34), (.34, .06)], 7, IRON)
        # and somebody else in its branches
        with M.at(3.2, -1.9, 9.15, rz=.55):
            for k in range(6):
                with M.at(-1.75 + .7 * k, .02 * (k % 3), 0): M.box(.66, 4.0, .18, '@3', .92 + .07 * (k % 2), plane=.03)
            with M.at(.1, .35, .1):
                walls(M, 2.5, 2.1, 1.7, '@1', z0=0); gables(M, 2.5, 2.1, 1.7, 1.2); roofx(M, 2.5, 2.1, 1.7, 1.2, '@5', .35, .2, .1)
                with at_wall(M, 0, -.55, 0, 2.5, 2.1): slab(M, -.42, .42, 0, 1.4, .07, '@3'); slab(M, -.32, .32, 0, 1.3, .1, '@4')
                with at_wall(M, 0, .6, .6, 2.5, 2.1): win(M, .6, .6)
                with at_wall(M, 1, 0, .6, 2.5, 2.1): win(M, .6, .6)
            for x in (-2.0, -.7, .7, 1.95): rod(M, (x, -1.95, 0), (x + .03, -1.95, 1.0), .06, '@3', n=4)
            rod(M, (-2.05, -1.95, .97), (2.0, -1.95, 1.0), .055, '@3', n=4)
            for s in (-1, 1): rod(M, (s * 1.95, -1.95, .97), (s * 1.95, 1.8, .97), .055, '@3', n=4); rod(M, (s * 1.95, 1.8, 0), (s * 1.95, 1.8, 1.0), .06, '@3', n=4)
            for x in (-1.45, -.95): rod(M, (x, -2.05, .1), (x - .05, -2.3, -8.7), .035, ROPE, n=3)
            for k in range(17): rod(M, (-1.5, -2.07 - .012 * k, -.35 - .5 * k), (-.93, -2.07 - .012 * k, -.35 - .5 * k), .045, W_, n=4)
        rod(M, (1.7, -1.0, 8.0), (3.0, -1.8, 9.1), .2, '@3', n=5); rod(M, (4.2, -3.2, 9.1), (3.3, -2.0, 10.2), .12, '@3', n=4)
        for x in (-4.0, -3.35): rod(M, (x + .4, -2.35, 10.75), (x, -2.35, 1.15), .035, ROPE, n=3)
        with M.at(-3.68, -2.35, 1.1, rz=.05): M.box(.95, .36, .1, '@3', plane=.02)
        return done(M, 1.6)
    return f


def leaves():
    """the crown, in the island's three greens: it sways a little, so it is a piece of its own"""
    M = Model(1608); k = .3
    crown(M, [(5.6, -2.8, 12.3, 4.7, .7), (4.4, 4.3, 12.8, 4.5, .72), (8.2, .9, 11.6, 3.1, .7), (3.4, -6.2, 11.9, 2.9, .72)], 230, k, '@1', res=34); crown(M, [(-5.4, -3.2, 12.6, 4.6, .7), (-3.8, 5.0, 12.7, 4.7, .7), (-8.3, .7, 11.7, 3.2, .7), (-2.6, -6.4, 12.4, 3.0, .7)], 230, k, '@2', res=34)
    crown(M, [(.2, .2, 16.2, 6.0, .7), (3.2, -1.8, 15.2, 4.2, .7), (-3.0, 2.0, 15.4, 4.3, .7), (.4, -4.6, 14.2, 3.4, .7), (.6, 4.8, 14.6, 3.4, .7)], 270, k, '@3', res=36); return done(M, 2.4, rise=(.8, 1.1))


# ================================================================== the stone circle
def spiral(M, x, y, z, r, turns=2.1, w=.055):
    n = 11; P = [(x + r * (1 - k / n) * math.cos(k * turns * TAU / n), y, z + r * (1 - k / n) * math.sin(k * turns * TAU / n)) for k in range(n)]
    for a, b in zip(P, P[1:]):
        d = Vector((b[0] - a[0], 0, b[2] - a[2])).normalized() * w; q = Vector((-d.z, 0, d.x)); a, b = Vector(a), Vector(b); lite(M, [a - q - d * .4, b - q + d * .4, b + q + d * .4, a + q - d * .4], '#9fe8f0'); M.hull([p + o + Vector((0, h, 0)) for p in (a, b) for o in (q, -q) for h in (.0, .06)], '#7fa9a6')


def stone(kind):
    """the inside of the ring to -y"""
    def f():
        M = Model(1610 + kind); H = (5.6, 6.3, 4.9, 5.9)[kind]; A = ((1.5, .86), (1.25, .95), (1.75, .85), (1.35, .8))[kind]; L = ((.25, .05), (-.3, .1), (.1, -.15), (.45, .1))[kind]
        block(M, 0, 0, -1.0, H + 1.0, A[0], A[1], st(.75), (6, 5, 6, 5)[kind], (.56, .4, .66, .5)[kind], L, (.2, .5, .1, .3)[kind], .06, ((.35, .1), (-.4, .1), (.2, .15), (.6, 0))[kind], 1.04, .42)
        for i, (x, y, r) in enumerate(((-.95, -.45, .5), (.9, -.55, .42), (.4, .75, .5))): block(M, x, y, -.4, .4 + r, r, r * .85, st(.7), 5, .7, turn=i + kind, plane=.05)
        if kind in (0, 2): spiral(M, L[0] * .35, -A[1] * .93 - .03, 2.5, .55 if kind == 0 else .62)
        if kind == 1: 
            for z in (1.7, 2.15, 2.6): M.hull([(x, y, z + q) for x in (-.42, .42) for y in (-.96, -.8) for q in (0, .1)], '#7fa9a6'); lite(M, [(-.42, -.98, z), (.42, -.98, z), (.42, -.98, z + .1), (-.42, -.98, z + .1)], '#9fe8f0')
        if kind == 3: crow(M, L[0] + .1, 0, H + .25, .4, 1.5)
        return done(M, 1.2)
    return f


def trilithon():
    """two and one on top. How they got it up there: nobody has asked twice"""
    M = Model(1615)
    block(M, -1.6, 0, -1.0, 7.0, .95, .85, st(.8), 6, .82, (.12, 0), .2, .06, belly=1.02, at=.4); block(M, 1.65, .05, -1.0, 6.9, 1.0, .82, st(.8), 5, .84, (-.1, 0), .5, .06, belly=1.02, at=.4)
    M.hull([(x, y, z) for x, z in ((-2.75, 6.0), (2.8, 5.9), (-2.95, 6.55), (2.95, 6.5), (-2.6, 7.25), (2.5, 7.1)) for y in (-.98, .98)], st(.8), plane=.14); M.chunk(-.6, .1, 7.25, 1.5, .7, .22, '@2', n=12, sq=1); M.chunk(1.5, -.2, 7.18, .7, .5, .18, '@2', n=10, sq=1)
    rod(M, (0, 0, 6.0), (0, 0, 5.3), .03, IRON, n=3); lantern(M, 0, 0, 4.85, .8); crow(M, 1.9, .1, 7.15, -.5, 1.5); return done(M, 1.4)


def altar():
    M = Model(1616)
    for s in (-1, 1): block(M, s * 1.0, 0, -.5, 1.45, .5, .62, st(9), 5, .86, turn=.3 * s, plane=.05)
    M.hull([(x, y, z) for x, y in ((-1.9, -.8), (1.8, -.9), (2.0, .7), (-1.7, .9), (-2.05, .1)) for z in (.95, 1.35)], st(9), plane=.1); M.turned([(1.33, .3), (1.42, .2), (1.55, .5), (1.72, .56), (1.72, .48), (1.6, .3)], 10, GOLD, caps=False); quads(M, [[(.47 * math.cos(TAU * k / 8), .47 * math.sin(TAU * k / 8), 1.68) for k in range(8)]], '#6cc3d2', both=False)
    for i in range(14):
        a = TAU * i / 14 + .1 * (i % 3); r = 4.2 + .3 * (i % 2); x, y = r * math.cos(a), r * math.sin(a); h, q = .3 + .1 * (i % 3), .27 + .06 * (i % 2)
        with M.at(x, y, 0): M.turned([(-.1, q * .34), (h, q * .25)], 5, '#efe4cc', caps=False); M.turned([(h - .02, q * .5), (h, q), (h + q * .5, q * .72), (h + q * .8, q * .15)], 7, '#c0432f' if i % 3 else '#f4efe2')
    for i in range(18): a = TAU * i / 18; r = 5.8 + .2 * (i % 2); x, y = r * math.cos(a), r * math.sin(a); M.hull([(x + .62 * math.cos(a + math.pi / 2) * p + .45 * math.cos(a) * q, y + .62 * math.sin(a + math.pi / 2) * p + .45 * math.sin(a) * q, z) for p in (-1, 1) for q in (-1, 1) for z in (-.2, .09)], '@1', .9 + .06 * (i % 3), plane=.05)
    for i, (x, y) in enumerate(((-.9, -.3), (-.6, .2), (1.1, -.2))): M.turned([(0, .1), (.01, .1)], 4, W_) if False else None
    for x, y, h in ((-1.2, -.2, .28), (-.95, .15, .18), (1.25, .1, .24)):
        with M.at(x, y, 1.33): M.turned([(0, .09), (h, .08)], 6, '#f4efe2'); shine(M, [(-.05, -.0, h + .02), (.05, 0, h + .02), (0, 0, h + .24)], '#ffc45a'); shine(M, [(0, -.05, h + .02), (0, .05, h + .02), (0, 0, h + .24)], '#ffc45a')
    return done(M, 1.0)


def fallen():
    M = Model(1617)
    with M.at(0, 0, .35, ry=math.pi / 2 - .06): block(M, 0, 0, -2.6, 5.2, .8, .62, st(.75), 5, .7, turn=.4, plane=.06)
    M.chunk(-.6, .1, .85, 1.1, .5, .2, '@2', n=11, sq=1); return done(M, 1.0)


MODELS = {}
def add(name, f, g=False, l=False):
    MODELS['hero ' + name] = ('hero', f, 0)
    if g: MODELS['hero ' + name + ' glow'] = ('crowd', glow(f), 0)
    if l: MODELS['hero ' + name + ' lamp'] = ('crowd', lamp(f), 0)


add('light', light, 1, 1); add('chapel', chapel, 1); add('crooked', crooked, 1); add('mill', mill, 1); add('sails', sails); add('bones', bones, 1)
add('tree', tree(), 1); add('wildtree', tree(True)); add('leaves', leaves)
for i in range(4): add(f'stone{i + 1}', stone(i), i < 3)
add('trilithon', trilithon, 1); add('altar', altar, 0, 1); add('fallen', fallen)
LEVELS = {k: () for k in MODELS}
