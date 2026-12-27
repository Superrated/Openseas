"""The small landmarks (stage 7b): one thing worth walking or sailing up to. js/islands/landmark-parts.js says where they belong and what stands beside them.
'@1' the stone of the island, '@2' what grows on it, '@3' a colour that differs from place to place. z = 0 the ground (or the sea), the front to -y (the game: +z, to the water)."""
from kit import *
from buildings import poly, arch
from small_things import rod
from homes import slab
from sea_homes import lite, glow, lantern, round_win, arch_door, done, IRON
from stones import block, st, flag as flat
from plants import crown

W, WD, WL, ROPE, CREAM, GOLD, RUST = '#8a6744', '#5f432c', '#a98258', '#cdb27c', '#efe6d2', '#e2b84a', '#7c5545'
BONE, BONED, STRAW, BRONZE, COPPER, STEEL = '#eee5d0', '#d3c7ac', '#d9b45a', '#b5853e', '#6a9c90', '#c4ccd4'


def quads(M, L, col, both=True, t=.03):
    """cloth: seen from both sides"""
    for k in ((0, 1) if both else (0,)):
        b = bmesh.new()
        for q in L:
            P = [Vector(p) for p in q]; n = (P[1] - P[0]).cross(P[2] - P[0]).normalized() * t * (1 - 2 * k) / 2
            b.faces.new([b.verts.new(p + n) for p in (P if k == 0 else P[::-1])])
        M._add(b, col, asis=True)


def bent(M, P, w, col, n=5, end=None, k=1.): M.beam(P, w, col, k, n=n, end=end)


# ------------------------------------------------------------------ the beach
def wreck():
    """she lies on her side; the sand has the half of her, the storms took the planks of the other half"""
    M = Model(1501)
    with M.at(0, 0, -.25, rx=.5, rz=.05):
        X = [-3.6, -2.7, -1.4, .2, 1.8, 3.1, 3.9]; Wd = [.25, .95, 1.35, 1.5, 1.35, .85, .1]; H = [1.75, 1.45, 1.25, 1.2, 1.3, 1.6, 2.1]
        R = [[(x, -w, h), (x, -w * .97, h * .62), (x, -w * .72, h * .22), (x, 0, 0)] for x, w, h in zip(X, Wd, H)]
        for j, c in enumerate(('@3', W, WD)):
            quads(M, [(R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], R[i][j]) for i in range(6) if not (j == 0 and i == 2)], c, t=.12)
        quads(M, [((X[i], 0, 0), (X[i + 1], 0, 0), (X[i + 1], Wd[i + 1] * .72, H[i + 1] * .22), (X[i], Wd[i] * .72, H[i] * .22)) for i in range(6)], WD, t=.12)
        bent(M, [(-3.75, 0, 1.9), (-3.4, 0, .1), (0, 0, -.12), (3.3, 0, .1), (4.15, 0, 2.5)], .13, WD, 4)
        for x, w, h, k in ((-2.7, .95, 1.45, 1), (-1.6, 1.3, 1.25, .8), (-.6, 1.45, 1.2, 1.05), (.4, 1.5, 1.2, .55), (1.4, 1.42, 1.25, .95), (2.4, 1.1, 1.45, 1)):
            for s in (-1, 1):
                P = [(x, 0, .05), (x, s * w * .74, h * .26), (x, s * w * .98, h * .64), (x + .03, s * w * 1.0, h * 1.05)]; q = 4 if s < 0 or k > .9 else 3; bent(M, P[:q], .085, WL if s > 0 else W, 4, .06)
        M.beam([(.6, 0, .1), (.75, .35, 1.6), (1.2, .5, 2.5)], .15, WL, n=6, end=.11); rod(M, (.35, 1.4, 1.15), (.4, -1.45, 1.2), .08, W, n=4)
    for x, y, a in ((2.7, -2.2, .4), (-2.0, -2.5, -.7)):
        with M.at(x, y, .02, rz=a, rx=.1): M.box(1.7, .22, .07, W, plane=.03)
    M.chunk(0, -1.5, -.18, 3.6, .8, .34, '#d8c08c', n=14, sq=1); return done(M)


def nets():
    """three poles, a net between them with corks along the top; it is always being mended"""
    M = Model(1502)
    for x, l in ((-2.7, .06), (0, -.05), (2.7, .04)): M.beam([(x, 0, -.5), (x + l, .02, 2.75)], .09, WD, n=5, end=.065); M.chunk(x, 0, -.02, .26, .24, .16, '@1', n=8)
    for s in (-1, 1):
        P = lambda u, v: (s * 2.7 * u, -.06 + .16 * math.sin(3 * u + 2 * v), 2.55 - .38 * math.sin(math.pi * u) - v * (1.35 + .3 * math.sin(math.pi * u + s)))
        # (a net is holes: ropes both ways, thick enough to see)
        for v in (0, .34, .68, 1): bent(M, [P(u, v) for u in (0, .33, .66, 1)], .035 if v else .05, ROPE if v == 0 else '#5f7a6a', 3)
        for u in (.12, .3, .5, .7, .88): bent(M, [P(u, 0), P(u, .5), P(u, 1)], .026, '#5f7a6a', 3)
        for u in (.2, .42, .64, .86): M.turned([(0, .09), (.09, .13), (.2, .09)], 6, '#e08a3a') if False else M.chunk(*P(u, -.02), .13, .11, .11, '#e08a3a', n=8, sq=1)
    M.chunk(1.5, -.7, .06, .62, .42, .3, '#5f7a6a', n=12, sq=1); M.chunk(1.75, -.95, .22, .12, .12, .12, '#e08a3a', n=8, sq=1); return done(M)


def boathouse():
    """open to the sea, a slip of logs, and the boat is out"""
    M = Model(1503); w, d, h = 4.2, 5.2, 2.3
    for sx in (-1, 1):
        for y in (-2.5, 0, 2.5): M.beam([(sx * 2.1, y, -.7), (sx * 2.06, y, h)], .15, WD, n=4)
        for k in range(5):
            with M.at(sx * 2.12, .02, .26 + .46 * k, rz=.006 * (k % 3 - 1)): M.box(.12, d + .1, .43, '@3', .92 + .05 * (k % 3), plane=0)
    for k in range(5):
        with M.at(0, 2.55, .26 + .46 * k): M.box(w, .12, .43, '@3', .9 + .05 * (k % 2), plane=0)
    for y, t in ((-2.62, .12), (2.6, .12)): poly(M, [(-2.2, h), (0, h + 1.75), (2.2, h)] if y > 0 else [(-2.2, h), (-1.3, h + .72), (1.3, h + .72), (2.2, h)][::1], y - t / 2, y + t / 2, '@3', .95)
    with M.at(0, -2.66, h + .72): poly(M, [(-1.3, 0), (0, 1.03), (1.3, 0)], -.06, .06, '@3', .98)
    for s in (-1, 1):
        for k in range(3):      # (three courses of boards on each side, each over the one below it)
            u0, u1 = k / 3 - .02, (k + 1) / 3 + .05; X = [s * (2.75 - 2.75 * u) for u in (u0, u1)]; Z = [h - .42 + 2.32 * u for u in (u0, u1)]
            M.hull([(x, y, z + q) for x, z in zip(X, Z) for y in (-3.05, 3.05) for q in (.0, .13)], WD if (k + (s > 0)) % 2 else '#6e4f36')
    M.beam([(0, -3.15, h + 1.98), (0, 3.15, h + 1.94)], .13, W, n=4)
    for y in (-1.6, -2.8, -4.0, -5.1): rod(M, (-1.0, y, .02 - .06 * max(0, -y - 2.6)), (1.0, y + .06, .02 - .06 * max(0, -y - 2.6)), .13, WL, n=6)
    for x in (-.62, .62): rod(M, (x, 1.5, .12), (x, -5.4, -.12), .08, WD, n=4)
    lantern(M, 1.45, -2.95, 1.75, .62); rod(M, (1.45, -2.6, 2.2), (1.45, -3.0, 2.2), .04, IRON, n=4)
    rod(M, (-2.35, -1.8, .1), (-2.3, -1.2, 2.5), .05, WL, n=4); with_(M); return done(M)


def with_(M):
    with M.at(-2.33, -1.86, .55, rx=.0): M.hull([(x, y, z) for x in (-.03, .03) for y, z in ((-.13, 0), (.13, 0), (.1, .75), (-.1, .75))], WL)


def bones():
    """you can stand up inside it"""
    M = Model(1504)
    P = [(5.0, .5, .1), (3.4, .1, .42), (1.4, -.1, .5), (-.8, 0, .42), (-2.8, .1, .3)]
    for i in range(9):
        u = i / 8 * (len(P) - 1); k = min(int(u), len(P) - 2); p = Vector(P[k]).lerp(Vector(P[k + 1]), u - k); M.chunk(*p, .3, .3 - .012 * i, .27, BONED, n=8, sq=.8)
    for i, (x, h, w) in enumerate(((2.7, 1.5, 1.05), (1.7, 2.25, 1.4), (.65, 2.75, 1.6), (-.45, 2.8, 1.62), (-1.5, 2.35, 1.42), (-2.45, 1.7, 1.1))):
        for s in (-1, 1):
            if (i, s) == (1, -1): bent(M, [(x, s * .2, .45), (x, s * w * .9, .75), (x - .08, s * w * 1.05, 1.2)], .15, BONE, 5, .12); continue
            bent(M, [(x, s * .2, .45), (x - .05, s * w * .88, h * .36), (x - .2, s * w, h * .72), (x - .42, s * w * .55, h), (x - .5, s * w * .3, h * 1.03)], .16, BONE, 5, .06)
    with M.at(-4.6, 0, .0, rz=.12):      # (the skull)
        M.hull([(1.3, y, z) for y in (-.85, .85) for z in (.1, 1.0)] + [(.3, y, z) for y in (-1.05, 1.05) for z in (-.1, 1.15)] + [(-.6, y, .75) for y in (-.6, .6)] + [(-.8, y, -.1) for y in (-.75, .75)], BONE, plane=.12)
        M.hull([(-.5, y, z) for y in (-.55, .55) for z in (-.1, .75)] + [(-2.9, y, z) for y in (-.12, .12) for z in (-.1, .18)], BONE, .97, plane=.08)
        for s in (-1, 1): M.chunk(-.05, s * .93, .55, .26, .16, .23, '#4a423a', n=10, sq=1); bent(M, [(.8, s * 1.15, .1), (-1.2, s * 1.2, .0), (-3.0, s * .45, .05)], .13, BONED, 4, .07)
    return done(M)


def anchor():
    """from a ship that must have been as big as the island"""
    M = Model(1505)
    with M.at(0, 0, .15, rx=-.32, ry=.26):
        M.beam([(0, 0, .1), (0, 0, 3.3)], .17, RUST, n=6, end=.14); M.ring(.34, 0, .11, .16, 9, RUST) if False else None
        with M.at(0, 0, 3.62, rx=math.pi / 2): M.ring(.27, 0, .1, .14, 9, RUST)
        for s in (-1, 1):
            bent(M, [(0, 0, .12), (s * .75, 0, .2), (s * 1.35, 0, .75), (s * 1.62, 0, 1.4)], .19, RUST, 6, .1)
            M.hull([(s * 1.68, 0, 1.75), (s * 1.42, -.34, 1.02), (s * 1.42, .34, 1.02), (s * 1.18, 0, .95), (s * 1.62, -.06, 1.0)], RUST, 1.1, plane=.05)
        rod(M, (0, -1.15, 2.72), (0, 1.15, 2.72), .13, WD, n=6)
        for y in (-.45, .45): rod(M, (0, y - .05, 2.72), (0, y + .05, 2.72), .165, IRON, n=6)
    for i in range(6):
        with M.at(.9 + .34 * i, -.5 - .1 * i * (i % 3), .06, rz=.3 * i, rx=.2 + math.pi / 2 * (i % 2)): M.ring(.13, 0, .075, .1, 6, RUST, .9)
    M.chunk(0, 0, -.12, 1.5, .9, .35, '@1', n=12, sq=1); M.chunk(-.9, -.5, .1, .4, .3, .22, '@2', n=8, sq=1); return done(M)


def pyre():
    """driftwood stacked against the night when a boat stays out"""
    M = Model(1506)
    for i in range(9):
        a = TAU * i / 9 + .1; r = 1.05 + .12 * (i % 3); q = .22; M.beam([(r * math.cos(a), r * math.sin(a), -.15), (q * math.cos(a + .5), q * math.sin(a + .5), 2.2 + .22 * (i % 4))], .11 + .02 * (i % 2), (WL, W, '#b8a68a')[i % 3], n=5, end=.06)
    for i in range(6): a = TAU * i / 6; M.chunk(1.42 * math.cos(a), 1.42 * math.sin(a), .03, .33, .27, .24, '@1', n=9)
    M.chunk(0, 0, .45, .62, .62, .55, STRAW, n=12, sq=1); rod(M, (1.7, -1.1, .05), (1.2, .4, .5), .06, WL, n=4); return done(M)


def pools():
    """what the tide forgot: water, weed, a starfish"""
    M = Model(1507); r = M.rnd
    for x, y, a, R in ((-1.1, .3, .2, 1.35), (1.3, -.5, 1.0, 1.05), (.6, 1.5, .4, .7)):
        n = 7; quads(M, [[(x + R * .74 * math.cos(a + TAU * j / n), y + R * .62 * math.sin(a + TAU * j / n), .13) for j in range(n)]], '#3f9a9a', both=False)
        for j in range(n):
            b = a + TAU * (j + .5) / n; q = r.uniform(.3, .46); M.chunk(x + R * math.cos(b), y + R * .86 * math.sin(b), .05, q * 1.25, q, r.uniform(.24, .5), st(.75), n=9)
    for x, y, z in ((-1.4, .1, .17), (1.5, -.3, .17)):
        for j in range(5): b = TAU * j / 5 + x; M.hull([(x, y, z + .07), (x + .1 * math.cos(b - .6), y + .1 * math.sin(b - .6), z), (x + .1 * math.cos(b + .6), y + .1 * math.sin(b + .6), z), (x + .3 * math.cos(b), y + .3 * math.sin(b), z)], '#e8803a')
    for x, y in ((-.7, .55), (.95, -.75), (.6, 1.5)): bent(M, [(x, y, .1), (x + .05, y, .4), (x + .2, y + .05, .62)], .07, '#7d8a3a', 3, .02); bent(M, [(x + .1, y, .1), (x - .05, y + .1, .45)], .06, '#6d7a34', 3, .02)
    return done(M, reach=.6)


def stilts():
    """high and dry, with a rope ladder that can be pulled up"""
    M = Model(1508); H = 2.4
    for x in (-1.45, 1.45):
        for y in (-1.3, 1.3): M.beam([(x * 1.45, y * 1.45, -3.2), (x, y, H)], .13, WD, n=5)
    rod(M, (-1.6, -1.42, .7), (1.5, -1.36, 1.9), .06, W, n=4); rod(M, (-1.6, 1.42, 1.8), (1.5, 1.36, .8), .06, W, n=4)
    for k in range(6):
        with M.at(-1.75 + .7 * k, -.25, H + .06, rz=.01 * (k % 3 - 1)): M.box(.67, 4.1, .14, W, .92 + .1 * (k % 2), plane=.04)
    with M.at(0, .3, H + .12):
        M.loft([[(sx * a, sy * b, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, a, b in ((0, 1.35, 1.2), (1.75, 1.5, 1.32))], '@3', plane=.08)
        with M.at(.1, -1.24, .02, rx=.07): slab(M, -.42, .42, 0, 1.4, .08, WD); slab(M, .2, .29, .62, .72, .14, GOLD)
        with M.at(-.85, -1.28, .72, rx=.07): slab(M, -.27, .27, -.05, .52, .07, CREAM); slab(M, -.2, .2, .02, .45, .09, '#33404a'); lite(M, [(-.18, -.115, .04), (.18, -.115, .04), (.18, -.115, .43), (-.18, -.115, .43)], '#ffd98c')
        n = 9; M.loft([[(R * 1.18 * math.cos(TAU * j / n + t), R * math.sin(TAU * j / n + t), z + (.1 if k == 0 and j % 2 else 0)) for j in range(n)] for k, (z, R, t) in enumerate(((1.5, 2.2, .1), (1.62, 2.25, .1), (2.5, 1.25, .25), (3.35, .16, .4)))], lambda i, j: STRAW + '' if (i + j) % 3 else '#c79f49', plane=0)
        M.turned([(3.25, .2), (3.6, .05)], 6, WD)
    for x in (.65, 1.15): rod(M, (x, -2.35, H + .1), (x, -2.6, -.4), .035, ROPE, n=3)
    for k in range(5): rod(M, (.6, -2.39 - .05 * k, H - .3 - .5 * k), (1.2, -2.39 - .05 * k, H - .3 - .5 * k), .045, WL, n=4)
    return done(M)


def canoe():
    """a painted eye on her bow; the outrigger keeps her honest"""
    M = Model(1509)
    X = [-3.2, -2.5, -1.2, .4, 1.8, 2.7, 3.3]; Wd = [.06, .3, .46, .5, .44, .26, .05]; H = [1.05, .72, .55, .52, .56, .74, 1.12]; B = [.45, .12, .0, .0, .0, .14, .5]
    R = [[(x, -w, h), (x, -w * .8, b + (h - b) * .35), (x, 0, b), (x, w * .8, b + (h - b) * .35), (x, w, h)] for x, w, h, b in zip(X, Wd, H, B)]
    for j in range(4): quads(M, [(R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], R[i][j]) for i in range(6)], '@3' if j in (0, 3) else WD, t=.07)
    for s in (-1, 1): bent(M, [(x, s * w, h + .01) for x, w, h in zip(X, Wd, H)], .045, CREAM, 3)
    bent(M, [(-2.2, 1.75, .28), (-1.6, 1.75, .14), (1.7, 1.75, .14), (2.3, 1.75, .3)], .14, WL, 6, .1)
    for x in (-1.1, 1.2): bent(M, [(x, -.55, .6), (x, .8, .72), (x, 1.75, .25)], .05, W, 4)
    for x in (-.2, .9): M.hull([(x + a, y, z) for a in (-.12, .12) for y in (-.46, .46) for z in (.4, .47)], WL)
    for s in (-1, 1): M.turned([(0, .1), (.01, .1)], 4, W) if False else M.chunk(2.72, s * .27, .62, .1, .05, .1, '#f4efe2', n=8, sq=1)
    rod(M, (-1.4, -.2, .6), (.7, -.95, .06), .035, WL, n=4)
    with M.at(.9, -1.02, .03, rz=-.35): M.hull([(a, b, z) for a, b in ((-.2, -.05), (-.2, .05), (.1, -.13), (.1, .13), (.45, -.08), (.45, .08)) for z in (0, .05)], '@3')
    return done(M)


# ------------------------------------------------------------------ on the grass
def drystone(M, P, h=.95, gap=()):
    """a wall of loose stones along points"""
    r = M.rnd
    for i, (a, b) in enumerate(zip(P, P[1:])):
        if i in gap: continue
        a, b = Vector(a), Vector(b); d = b - a; L = d.length; n = max(1, round(L / .85))
        with M.at(*a, rz=math.atan2(d.y, d.x)):
            for k in range(n):
                x0, x1 = L * k / n, L * (k + 1) / n; q = r.uniform(-.05, .05); M.hull([(x, y, z) for x in (x0 + .02, x1 - .02) for y in (-.27 + q, .27 + q) for z in (-.35, h * .55)], '@1', r.uniform(.86, 1.02))
                M.hull([(x + r.uniform(-.05, .05), y, z) for x in (x0 + .1, x1 + .02) for y in (-.21, .21) for z in (h * .56, h * r.uniform(.92, 1.12))], '@1', r.uniform(.96, 1.14), plane=.05 if k % 2 else 0)


def fold():
    """a ring of loose stone with one way in"""
    M = Model(1510); n = 13; P = [(3.1 * math.cos(TAU * j / n - math.pi / 2 + .24), 2.7 * math.sin(TAU * j / n - math.pi / 2 + .24), 0) for j in range(n + 1)]
    drystone(M, P, .95, gap=(12,)); a, b = Vector(P[0]), Vector(P[12]); p = a
    for q in (a, b): rod(M, q + Vector((0, -.1, -.3)), q + Vector((0, -.1, 1.3)), .09, WD, n=5)
    with M.at(a.x, a.y - .12, 0, rz=-.7):      # (the hurdle stands open)
        for z in (.35, .65, .95): rod(M, (0, 0, z), (1.35, 0, z - .03), .045, WL, n=4)
        rod(M, (1.3, 0, .1), (1.3, 0, 1.1), .06, W, n=4); rod(M, (0, 0, .95), (1.3, 0, .35), .04, W, n=4)
    with M.at(.6, 1.2, .2): M.box(1.5, .45, .3, W, plane=.05); M.box(1.3, .32, .36, STRAW, plane=.05)
    M.chunk(-1.3, 1.0, .1, .8, .6, .36, STRAW, n=12, sq=1); return done(M)


def menhir():
    """older than the names of the islands. Somebody still brings flowers"""
    M = Model(1511); block(M, 0, 0, -.8, 4.6, .92, .62, st(.8), 6, .66, (.22, .05), .2, .06, (.25, .1), 1.02, .45)
    for i, (a, r, h) in enumerate(((.5, 1.9, .8), (1.9, 1.75, .55), (3.4, 2.0, .7), (4.6, 1.8, .45), (5.6, 2.0, .62))): block(M, r * math.cos(a), r * math.sin(a), -.3, h + .3, .38, .3, st(.75), 5, .7, (.05, 0), a, .05)
    q = [(.33 * math.cos(t) * (1 - t / 13), 2.05 + .33 * math.sin(t) * (1 - t / 13)) for t in [k * .9 for k in range(11)]]      # (a spiral, cut deep)
    for a, b in zip(q, q[1:]): M.beam([(a[0] + .1, -.66 - .0 * a[1], a[1]), (b[0] + .1, -.66, b[1])], .045, '#e8dcb8', n=3)
    for x, c in ((-.35, '#e9c33f'), (.0, '#d8586a'), (.3, '#f4efe2')): rod(M, (x, -.85, -.05), (x + .03, -.9, .28), .025, '#6d8a3a', n=3); M.chunk(x + .03, -.9, .33, .1, .1, .08, c, n=8, sq=1)
    return done(M)


def hives():
    """five skeps of straw on a plank, each with a stone on its hat"""
    M = Model(1512)
    for x in (-1.75, 0, 1.75): M.chunk(x, .05, .12, .24, .28, .34, '@1', n=9)
    with M.at(0, 0, .52): M.box(4.5, .8, .12, W, plane=.05)
    for i, x in enumerate((-1.75, -.88, 0, .9, 1.78)):
        s = (1, .9, 1.08, .94, 1.0)[i]
        with M.at(x, .02, .58, s=s, rz=i):
            for k, (z, r) in enumerate(((0, .36), (.17, .375), (.34, .33), (.5, .25), (.63, .13))): M.turned([(z, r * .94), (z + .085, r * 1.04), (z + .17, r * .9)], 8, STRAW if k % 2 else '#cda24a')
        with M.at(x, -.36 * s, .66): M.chunk(0, 0, 0, .1, .05, .07, '#3a2c20', n=8, sq=1)
    M.chunk(0, .02, 1.42, .2, .18, .09, '@1', n=8); M.chunk(1.78, .02, 1.33, .17, .16, .08, '@1', n=8)
    for x, y, z in ((-1.2, -.8, 1.3), (.5, -.95, 1.6), (1.4, -.7, 1.15)): M.chunk(x, y, z, .075, .055, .055, '#e9b52f', n=8, sq=1)
    return done(M)


def scarecrow():
    """the crows sit on it"""
    M = Model(1513); r = M.rnd
    for i in range(4):
        with M.at(0, -1.35 + .9 * i, .02, rz=.02 * i): M.hull([(x, y, z) for x in (-2.7, 2.7) for y, z in ((-.36, -.12), (.36, -.12), (.12, .13), (-.12, .13))], '#7a5a3e', plane=.05)
        for k in range(6):
            x = -2.3 + .92 * k + .2 * (i % 2)
            if abs(x) < .5 and i in (1, 2): continue
            M.chunk(x, -1.35 + .9 * i, .25, .24, .22, .19, '#7fa548' if (i + k) % 3 else '#94b85a', n=8, sq=1)
    rod(M, (0, 0, -.4), (.04, 0, 2.5), .075, WD, n=5); rod(M, (-1.05, 0, 1.75), (1.05, .02, 1.88), .06, WD, n=4)
    M.loft([[(sx * a, sy * b, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, a, b in ((.85, .46, .28), (1.4, .34, .22), (1.95, .36, .2))], '@3', plane=.06)
    for s in (-1, 1): M.loft([[(s * x, a * q, 1.8 + b * q + .03 * s) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for x, q in ((.3, .16), (.85, .2))][::s], '@3', 1.08, plane=.04); M.chunk(s * .98, 0, 1.8 + .04 * s, .17, .12, .12, STRAW, n=8, sq=.9)
    M.chunk(.04, 0, 2.3, .29, .27, .3, '#dcc79a', n=14, sq=.9); M.turned([(2.44, .5), (2.5, .52), (2.54, .29), (2.86, .2), (2.9, .05)], 9, '#7a5434')
    for x in (-.1, .13): M.chunk(x + .04, -.26, 2.36, .045, .03, .05, '#2c2a28', n=8, sq=1)
    M.hull([(-.12, -.27, 2.2), (.17, -.27, 2.22), (.02, -.3, 2.16), (.02, -.22, 2.24)], '#2c2a28'); crow(M, .82, .02, 1.96, -.5); crow(M, -.6, 0, 1.9, .9); return done(M)


def crow(M, x, y, z, a=0, s=1.):
    with M.at(x, y, z, rz=a, s=s):
        M.hull([(0, -.17, .2), (-.09, -.03, .12), (.09, -.03, .12), (0, -.05, .05), (-.07, .1, .16), (.07, .1, .16), (0, .06, .06), (0, .36, .1), (0, .04, .24)], '#2b2c36'); M.chunk(0, -.17, .27, .085, .09, .085, '#30323e', n=8, sq=1); M.hull([(-.03, -.24, .28), (.03, -.24, .28), (0, -.38, .25), (0, -.24, .23)], '#4a4a50')


def graves():
    """no two stones agree on which way is up"""
    M = Model(1514)
    for i, (x, y, t, h) in enumerate(((-1.7, .9, .12, 1.15), (-.2, 1.1, -.08, 1.35), (1.4, .85, .16, 1.0), (-1.1, -.9, -.14, .95), (.6, -.8, .06, 1.2))):
        with M.at(x, y, -.1, ry=t, rx=-.06 * (i % 3)):
            if i == 1:
                M.hull([(a, b, z) for a in (-.13, .13) for b in (-.1, .1) for z in (0, h + .35)], '@1', 1.05, plane=.05); M.hull([(a, b, z) for a in (-.45, .45) for b in (-.09, .09) for z in (h * .72, h * .72 + .24)], '@1', 1.08, plane=.05)
            else: poly(M, arch(.72, h, 3), -.1, .1, '@1', (.94, 1, 1.04, .9, 1.02)[i], plane=.05); slab(M, -.2, .2, h * .62, h * .68, .13, '#4f4a44'); slab(M, -.14, .14, h * .48, h * .53, .13, '#4f4a44')
        with M.at(x, y - .75, -.02): M.hull([(a * .36, b * .62, z) for a in (-1, 1) for b in (-1, 1) for z in (-.1, .05)] + [(0, b, .14) for b in (-.4, .4)], '@2', .92, plane=.05)
    for x in (-2.6, -1.3, 0, 1.3, 2.6):
        for y in (-2.1, 2.1): 
            if (x, y) != (0, -2.1): rod(M, (x, y, -.3), (x + .04, y, .85), .055, WD, n=4)
    for a, b in (((-2.7, -2.1, .62), (-1.2, -2.1, .58)), ((1.2, -2.1, .6), (2.7, -2.1, .55)), ((-2.7, 2.1, .6), (2.7, 2.1, .62)), ((-2.6, -2.1, .6), (-2.6, 2.1, .6)), ((2.6, -2.1, .55), (2.6, 2.1, .62))): rod(M, a, b, .045, W, n=4)
    lantern(M, .6, -1.35, .35, .5); return done(M)


def camp():
    """the kettle is still warm"""
    M = Model(1515); T = 2.0; x0 = -1.2
    for s in (-1, 1):      # (the tent: two slopes of patched canvas over a ridge pole)
        quads(M, [((x0 - 1.35, .1 + s * .0, T), (x0 + 1.5, .1, T * .96), (x0 + 1.62, .1 + s * 1.35, .02), (x0 - 1.5, .1 + s * 1.35, .02))[::s]], CREAM if s < 0 else '#e2d5b4', t=.07)
        quads(M, [((x0 - .3, .1 + s * .52, T * .62 + .05), (x0 + .35, .1 + s * .5, T * .62 + .05), (x0 + .3, .1 + s * .92, T * .34 + .05), (x0 - .35, .1 + s * .9, T * .34 + .05))[::s]], '@3', t=.05)
    quads(M, [((x0 - 1.48, -1.2, .04), (x0 - 1.34, .1, T - .05), (x0 - 1.48, 1.4, .04))], '#cfc09c', t=.05)
    for x, d in ((x0 - 1.42, 0), (x0 + 1.56, 0)):
        for s in (-1, 1): rod(M, (x, .1 + s * 1.05, -.1), (x + .02, .1 - s * .22, T + .32), .045, W, n=4)
    rod(M, (x0 - 1.6, .1, T + .02), (x0 + 1.75, .1, T - .05), .05, W, n=4); M.chunk(x0 + .3, .1, .1, 1.1, .5, .16, '@3', n=12, sq=.8)
    for i in range(7): a = TAU * i / 7; M.chunk(1.7 + .55 * math.cos(a), -.7 + .55 * math.sin(a), .04, .18, .15, .15, '@1', n=8)
    for i in range(3): a = TAU * i / 3 + .4; rod(M, (1.7 + .42 * math.cos(a), -.7 + .42 * math.sin(a), .05), (1.7 - .1 * math.cos(a), -.7 - .1 * math.sin(a), .3), .07, WD, n=5); rod(M, (1.7 + .85 * math.cos(a), -.7 + .85 * math.sin(a), 0), (1.7, -.7, 1.55), .035, W, n=4)
    for k in range(5): a = TAU * k / 5; lite(M, [(1.7 + .2 * math.cos(a), -.7 + .2 * math.sin(a), .12), (1.7 + .2 * math.cos(a + 1.25), -.7 + .2 * math.sin(a + 1.25), .12), (1.7 + .05 * math.cos(k * 2), -.7 + .05 * math.sin(k), .62)], '#ffb03a' if k % 2 else '#ffd55e')
    with M.at(1.7, -.7, .72): M.turned([(0, .14), (.08, .2), (.22, .17), (.26, .1)], 8, '#44444c')
    rod(M, (1.7, -.7, .95), (1.7, -.7, 1.5), .02, IRON, n=3); rod(M, (.75, -1.75, .16), (2.1, -2.0, .16), .2, W, n=7); return done(M)


def head():
    """up to its chin in the ground, and patient about it"""
    M = Model(1516)
    with M.at(0, 0, -.3, rx=-.09, ry=.05):
        M.loft([[(x * a, y * b + o, z) for x, y in ((-.7, -1), (.7, -1), (1, -.4), (1, .6), (.6, 1), (-.6, 1), (-1, .6), (-1, -.4))] for z, a, b, o in ((-.4, .78, .7, 0), (.6, .82, .82, -.06), (1.5, .95, .86, 0), (2.4, .98, .86, .02), (3.3, .92, .8, .06), (3.75, .72, .62, .1))], st(.8), plane=.12, facet=True)
        M.hull([(x, y, z) for x in (-.82, .82) for y in (-1.12, -.7) for z in (2.55, 2.95)], '@1', 1.12, plane=.1)      # (brow)
        M.hull([(x, -.85, 2.65) for x in (-.16, .16)] + [(x, -1.32, 1.72) for x in (-.24, .24)] + [(x, -.8, 1.55) for x in (-.3, .3)], '@1', 1.12, plane=.07)
        for s in (-1, 1): M.hull([(s * .46 + x, -.94, 2.3 + z) for x, z in ((-.24, .0), (.24, .02), (.16, .2), (-.16, .2), (0, -.1))] + [(s * .46, -.7, 2.35)], '#4c463e'); M.hull([(s * q, y, z) for q in (.92, 1.13) for y in (-.18, .25) for z in (1.45, 2.65)], '@1', .98, plane=.08)
        M.hull([(x, y, z) for x, z in ((-.46, 1.12), (.46, 1.12), (.36, 1.28), (-.36, 1.28)) for y in (-1.02, -.7)], '@1', 1.12, plane=.05); M.hull([(x, y, z) for x, z in ((-.4, .86), (.4, .86), (.46, 1.02), (-.46, 1.02)) for y in (-1.02, -.7)], '@1', 1.05, plane=.05)
    crown(M, ((-.1, .15, 3.45, .75, .6, .2), (.5, .3, 3.4, .35, .35, .16)), 60, col='@2') if False else M.chunk(-.1, .25, 3.42, .72, .5, .2, '@2', n=12, sq=1)
    for x, y in ((-1.3, -.7), (1.25, -.9), (1.4, .5)): M.chunk(x, y, .0, .34, .28, .26, st(.7), n=9)
    crow(M, .3, -.2, 3.62, 2.2, 1.1); return done(M)


def crowtree():
    """it has not had a leaf in living memory; they like it that way"""
    M = Model(1517)
    M.beam([(0, 0, -.4), (.1, 0, .9), (-.12, .05, 2.0), (.15, 0, 3.1)], .42, '#75675c', n=7, end=.2)
    for a in (.3, 1.7, 3.1, 4.4, 5.5): M.beam([(.2 * math.cos(a), .2 * math.sin(a), .35), (.75 * math.cos(a), .75 * math.sin(a), -.12)], .17, '#6b5e54', n=4, end=.06)
    B = [((.1, 0, 2.7), (.9, -.2, 3.6), (1.1, -.3, 4.5)), ((0, 0, 2.3), (-1.0, .2, 2.9), (-1.75, .1, 3.7)), ((.12, 0, 3.0), (-.2, .3, 4.1), (-.75, .2, 5.0)), ((.05, 0, 1.9), (.95, .5, 2.4), (1.7, .5, 2.6)), ((-.9, .15, 2.85), (-1.7, .3, 2.75), (-2.1, .1, 2.95)), ((.85, -.2, 3.5), (1.5, -.1, 3.75), (1.95, -.2, 4.2))]
    for p in B: M.beam(list(p), .13, '#75675c', n=5, end=.045)
    for x, y, z, a in ((1.55, -.1, 3.82, .4), (-1.6, .1, 3.62, -.8), (-.55, .22, 4.72, 2.4), (1.45, .5, 2.58, 1.2), (-1.85, .2, 2.88, .2), (1.05, -.27, 4.3, -1.4)): crow(M, x, y, z, a, 1.2)
    M.chunk(-.3, .28, 4.02, .42, .4, .17, '#8a6a48', n=11, sq=1); return done(M)


def snowhouse():
    """warmer than it looks"""
    M = Model(1518); R = 1.85; r = M.rnd
    for k in range(4):
        z0, z1 = [R * math.sin(q * math.pi / 2 / 4.3) for q in (k, k + 1)]; r0, r1 = [R * math.cos(q * math.pi / 2 / 4.3) for q in (k, k + 1)]; n = (11, 10, 8, 5)[k]
        for j in range(n):
            a0, a1 = [TAU * (j + q + .5 * (k % 2)) / n for q in (.012, .988)]; m = (a0 + a1) / 2
            if k < 2 and abs(math.atan2(math.sin(m + math.pi / 2), math.cos(m + math.pi / 2))) < .3: continue
            q = r.uniform(.0, .06); M.hull([((rr + o) * math.cos(a), (rr + o) * math.sin(a), z) for rr, z in ((r0, z0 + .015), (r1, z1 - .015)) for a in (a0, a1) for o in (-.2, q)], '#f1f6fa' if (j + k) % 3 else '#dfeaf3')
    M.turned([(R * .93, .62), (R * 1.0, .4), (R * 1.03, .05)], 7, '#f6fafc')
    I, O = arch(.95, 1.05, 3), arch(1.55, 1.42, 3)
    for y0, y1 in ((-1.95, -1.45), (-2.5, -2.0)):
        for (a, b), (c, d) in zip(zip(O, O[1:]), zip(I, I[1:])): M.hull([(x, y, z) for x, z in (a, b, c, d) for y in (y0, y1)], '#e6eff6', plane=.05)
    poly(M, I, -1.5, -1.42, '#2f3a48'); lite(M, [(x * .8, -1.52, z * .8 + .05) for x, z in I], '#ffc766'); M.chunk(1.5, -1.6, .05, .5, .4, .26, '#f6fafc', n=10, sq=1)
    for x, a in ((-1.55, .08), (-1.35, -.05)): rod(M, (x, -1.75, -.1), (x + a, -1.72, 1.9), .05, WL if a > 0 else '@3', n=4)
    return done(M)


def vent():
    """the mountain breathes out here"""
    M = Model(1519)
    M.turned([(-.4, 2.0), (.3, 1.55), (1.0, 1.0), (1.6, .68), (1.75, .5), (1.3, .36)], 9, lambda i, j: f'@1:{(.92, .98, 1.06, 1.1, .7, .5)[i] + .06 * (j % 2):.2f}', caps=False, crisp=9)
    lite(M, [(.4 * math.cos(TAU * j / 7), .4 * math.sin(TAU * j / 7), 1.42) for j in range(7)], '#ff8a2e')
    for j, a in enumerate((.4, 2.3, 4.3)):
        P = [(1.62 - .1, .62), (1.0, 1.04), (.3, 1.6), (-.05, 1.9)]
        for (z0, r0), (z1, r1) in zip(P, P[1:]): lite(M, [((r0 + .04) * math.cos(a - .07), (r0 + .04) * math.sin(a - .07), z0), ((r1 + .04) * math.cos(a - .09), (r1 + .04) * math.sin(a - .09), z1), ((r1 + .04) * math.cos(a + .06), (r1 + .04) * math.sin(a + .06), z1), ((r0 + .04) * math.cos(a + .06), (r0 + .04) * math.sin(a + .06), z0)], '#ff9a3c')
    for x, y, h, q in ((1.75, -.6, .9, .4), (-1.6, .8, 1.15, .45), (-1.3, -1.35, .6, .36), (.9, 1.7, .7, .36)): block(M, x, y, -.3, h + .3, q, q * .85, st(0), 5, .5, (.1, 0), x, .05)
    for x, y in ((1.2, -1.45), (-.4, 1.8), (-1.9, -.3)): M.chunk(x, y, .05, .28, .24, .13, '#e3c23f', n=8, sq=1)
    return done(M)


def gate():
    """who walks through it, bows a little. Nobody knows why"""
    M = Model(1520)
    for s in (-1, 1):
        with M.at(s * 1.45, 0, 0): M.turned([(-.4, .44), (.3, .38), (.36, .3)], 8, '@1'); M.beam([(0, 0, .3), (-s * .12, 0, 3.3)], .21, '@3', n=8, end=.18)
    bent(M, [(-2.2, 0, 3.75), (-1.2, 0, 3.5), (0, 0, 3.42), (1.2, 0, 3.5), (2.2, 0, 3.75)], .24, '@3', 4); M.hull([(x, y, z) for x in (-1.75, 1.75) for y in (-.1, .1) for z in (2.55, 2.82)], '@3', .92, plane=.05)
    bent(M, [(-2.45, 0, 4.02), (-1.25, 0, 3.74), (0, 0, 3.66), (1.25, 0, 3.74), (2.45, 0, 4.02)], .2, '#3f3a40', 4); M.hull([(x, y, z) for x in (-.3, .3) for y in (-.16, .16) for z in (2.78, 3.35)], CREAM, plane=.05); M.chunk(0, -.17, 3.07, .15, .05, .15, GOLD, n=9, sq=1)
    bent(M, [(-1.35, -.18, 2.5), (-.6, -.24, 2.22), (.6, -.24, 2.22), (1.35, -.18, 2.5)], .065, ROPE, 4)
    for x in (-.75, 0, .75): quads(M, [((x - .1, -.26, 2.22), (x + .1, -.26, 2.22), (x + .13, -.28, 1.82), (x - .07, -.24, 1.84))[::-1]], '#f6f1e4', t=.02)
    for s in (-1, 1): lantern(M, s * .98, -.05, 2.12, .5)
    return done(M)


def lampwalk():
    """one of a row"""
    M = Model(1521); block(M, 0, 0, -.35, .62, .36, .33, st(.8), 6, .75, plane=.05); M.beam([(0, 0, .15), (.05, 0, 1.3), (-.02, 0, 2.15)], .09, WD, n=5, end=.065); bent(M, [(-.03, 0, 2.05), (.2, 0, 2.42), (.5, 0, 2.35)], .055, WD, 4)
    rod(M, (.48, 0, 2.36), (.48, 0, 2.14), .02, IRON, n=3); lantern(M, .48, 0, 1.76, .62); return done(M)


# ------------------------------------------------------------------ on the summit
def flagpole():
    M = Model(1522); M.beam([(0, 0, -.4), (0, 0, 6.3)], .1, CREAM, n=6, end=.06); M.chunk(0, 0, 6.38, .15, .15, .15, GOLD, n=10, sq=1)
    for i in range(7): a = TAU * i / 7; M.chunk(.42 * math.cos(a), .42 * math.sin(a), .06, .28, .24, .25, st(.75), n=8)
    for i in range(4): a = TAU * i / 4 + .3; M.chunk(.2 * math.cos(a), .2 * math.sin(a), .4, .22, .2, .2, st(.75), n=8)
    X = [(.08, 0), (.85, .14), (1.65, -.1), (2.5, .1)]; T = [6.15, 6.08, 6.1, 5.98]
    for k, (a, b) in enumerate(((0, .33), (.33, .67), (.67, 1))): quads(M, [((X[i][0], X[i][1], T[i] - 1.5 * a), (X[i][0], X[i][1], T[i] - 1.5 * b), (X[i + 1][0], X[i + 1][1], T[i + 1] - 1.5 * b), (X[i + 1][0], X[i + 1][1], T[i + 1] - 1.5 * a)) for i in range(3)], CREAM if k == 1 else '@3', t=.05)
    bent(M, [(.1, -.05, 6.1), (.2, -.08, 3.0), (.1, -.05, .9)], .02, ROPE, 3); return done(M)


def beacon():
    """lit every evening by whoever is nearest"""
    M = Model(1523); M.turned([(-.5, 1.25), (.1, 1.1), (.22, 1.0), (1.35, .82), (1.5, .95), (1.68, .95), (1.7, .7)], 10, lambda i, j: f'@1:{(.86, 1.05, .98, .92, 1.1, 1.1)[i]:.2f}', plane=.05)
    for a, z in ((-1.2, .6), (-2.2, .95), (.2, .75), (1.7, .5), (2.9, .9)):
        with M.at(.95 * math.cos(a), .95 * math.sin(a), z, rz=a + math.pi / 2): M.box(.42, .12, .24, '@1', 1.1, plane=.04)
    for i in range(3): a = TAU * i / 3 + .5; M.beam([(.72 * math.cos(a), .72 * math.sin(a), 1.6), (.42 * math.cos(a), .42 * math.sin(a), 2.0), (.72 * math.cos(a), .72 * math.sin(a), 2.65)], .06, IRON, n=4)
    M.turned([(2.02, .35), (2.25, .62), (2.5, .74), (2.5, .66), (2.3, .5)], 9, IRON, caps=False); M.chunk(0, 0, 2.38, .55, .55, .2, '#4a3226', n=10)
    for k in range(6):
        a = TAU * k / 6; q, h = (.42, 1.0) if k % 2 else (.5, .7)
        lite(M, [(q * math.cos(a), q * math.sin(a), 2.45), (q * math.cos(a + 1.05), q * math.sin(a + 1.05), 2.45), (.12 * math.cos(a + .6), .12 * math.sin(a + .6), 2.5 + h)], '#ffb03a' if k % 2 else '#ffd55e')
    for i in range(3): rod(M, (-1.5, -.5 + .3 * i, .12 + .2 * (i == 1)), (-.9, -1.4 + .3 * i, .12 + .2 * (i == 1)), .13, W, n=6)
    return done(M)


def observatory():
    """it counts the stars and is never finished"""
    M = Model(1524); n = 12; t = math.pi / n
    M.turned([(-.6, 2.05), (.3, 1.95), (.42, 1.8)], n, '@1', .92, turn=t); M.turned([(.4, 1.78), (2.5, 1.7)], n, CREAM, turn=t); M.turned([(2.45, 1.75), (2.55, 1.95), (2.75, 1.95), (2.8, 1.75)], n, W, turn=t)
    M.turned([(2.75, 1.72), (3.35, 1.66), (3.9, 1.35), (4.3, .85), (4.5, .2)], n, lambda i, j: COPPER if j % 2 else '#74a89b', turn=t, crisp=9)
    with M.at(0, 0, 2.95, rz=.0): M.hull([(x, y, z) for x in (-.3, .3) for y, z in ((-1.74, .0), (-1.4, 1.0), (-.6, 1.52), (-.6, 1.3), (-1.2, .1))], '#2c3338')
    M.beam([(0, -.4, 3.6), (0, -1.6, 4.35)], .24, BRONZE, n=8, end=.27); M.beam([(0, -1.55, 4.32), (0, -2.35, 4.82)], .33, GOLD, n=8, end=.36); M.beam([(0, -2.33, 4.81), (0, -2.37, 4.835)], .3, '#8fc4d8', n=8)
    with M.at(0, -1.74, .3): arch_door(M, .85, 1.55, W, '@3', '@1')
    for a in (1.3, -1.3, 2.7):
        with M.at(1.74 * math.sin(a), -1.74 * math.cos(a), 1.2, rz=a): round_win(M, .28, W, cross=True)
    with M.at(1.9, -1.35, 0): M.beam([(0, 0, -.2), (0, 0, .95)], .1, '@1', n=6); M.turned([(.95, .3), (1.03, .3)], 9, BRONZE); M.hull([(-.03, -.2, 1.03), (.03, -.2, 1.03), (0, .15, 1.03), (0, .15, 1.28)], GOLD)
    return done(M)


def spyglass():
    M = Model(1525)
    for a in (.5, 2.6, 4.7): rod(M, (.72 * math.cos(a), .72 * math.sin(a), -.1), (.05 * math.cos(a), .05 * math.sin(a), 1.35), .055, W, n=5)
    M.turned([(1.3, .13), (1.5, .1)], 7, BRONZE); M.beam([(0, .85, 1.42), (0, 0, 1.6), (0, -.2, 1.65)], .09, BRONZE, n=8, end=.115); M.beam([(0, -.18, 1.645), (0, -.95, 1.82)], .135, '@3', n=8, end=.15); M.beam([(0, -.9, 1.81), (0, -1.05, 1.845)], .19, GOLD, n=8); M.beam([(0, .8, 1.43), (0, .9, 1.41)], .13, GOLD, n=8); M.beam([(0, -1.04, 1.842), (0, -1.06, 1.847)], .15, '#8fc4d8', n=8)
    M.chunk(.95, .6, .12, .34, .3, .24, st(.75), n=9); return done(M)


def sword():
    """everybody has tried"""
    M = Model(1526); block(M, 0, 0, -.5, 1.5, 1.1, .95, st(.78), 7, .72, (.1, 0), .3, .06, (.12, .1)); block(M, -1.15, -.5, -.3, .8, .5, .45, st(.75), 5, .6, turn=.4)
    with M.at(.1, -.05, .85, ry=.16, rx=.05):
        M.hull([(x, y, z) for x, y in ((-.13, 0), (.13, 0), (0, -.045), (0, .045)) for z in (0, 1.5)], STEEL); M.hull([(x, y, z) for x in (-.48, .48) for y in (-.06, .06) for z in (1.5, 1.6)] + [(s * .54, 0, 1.68) for s in (-1, 1)], GOLD, plane=.03)
        rod(M, (0, 0, 1.6), (0, 0, 2.05), .06, '@3', n=6); M.chunk(0, 0, 2.13, .11, .11, .11, GOLD, n=9, sq=1)
    for x, y in ((-.5, -.95), (.75, -.8)): M.chunk(x, y, .06, .3, .2, .13, '@2', n=8, sq=1)
    return done(M)


def bell():
    """rung for fog, for fire and for weddings"""
    M = Model(1527)
    for s in (-1, 1): M.beam([(s * 1.25, 0, -.4), (s * 1.05, 0, 3.0)], .15, WD, n=4); rod(M, (s * 1.2, -.85, -.1), (s * 1.1, 0, 1.75), .085, W, n=4); rod(M, (s * 1.2, .85, -.1), (s * 1.1, 0, 1.75), .085, W, n=4); M.chunk(s * 1.22, 0, .02, .36, .4, .2, '@1', n=9)
    M.beam([(-1.5, 0, 2.86), (1.5, 0, 2.9)], .15, W, n=4)
    for s in (-1, 1): M.hull([(x, y, z) for x in (-1.7, 1.7) for y, z in ((0, 3.62), (0, 3.5), (s * .85, 2.98), (s * .85, 3.08))], '@3', plane=.04)
    M.turned([(1.5, .66), (1.58, .7), (1.7, .6), (2.1, .44), (2.4, .38), (2.56, .24), (2.6, .08)], 11, BRONZE, caps=False, crisp=9); M.turned([(1.52, .6), (2.3, .34)][::-1], 9, '#5c4424', caps=False, crisp=9) if False else None
    rod(M, (0, 0, 1.7), (0, 0, 1.4), .06, IRON, n=5); M.chunk(0, 0, 1.38, .13, .13, .13, IRON, n=9, sq=1); bent(M, [(0, 0, 1.3), (.12, -.1, .9), (.05, -.1, .5)], .03, ROPE, 4); rod(M, (0, 0, 2.55), (0, 0, 2.9), .09, IRON, n=5); return done(M)


def obelisk():
    """it hums when the wind is right"""
    M = Model(1528); D = '#33313c'
    for z0, z1, a in ((-.5, .22, 1.35), (.22, .5, 1.0)): M.hull([(x, y, z) for x in (-a, a) for y in (-a, a) for z in (z0, z1)], '@1', plane=.09)
    M.loft([[(sx * a, sy * a, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, a in ((.5, .66), (4.3, .42), (4.95, .03))], lambda i, j: D if i == 0 else GOLD, plane=.07, crisp=.5)
    def cut_(x0, z0, x1, z1):      # (a stroke of the writing)
        d = Vector((x1 - x0, 0, z1 - z0)); n = Vector((-d.z, 0, d.x)).normalized() * .05; f = lambda x, z: Vector((x, -.66 + (z - .5) * .0632 - .04, z))
        lite(M, [f(x0, z0) - n, f(x1, z1) - n, f(x1, z1) + n, f(x0, z0) + n], '#7fe8e0')
    for q in ((-.25, 1.2, .25, 1.2), (0, 1.2, 0, 1.6), (-.22, 1.9, 0, 2.25), (0, 2.25, .22, 1.9), (-.2, 2.55, .2, 2.55), (-.2, 2.75, .2, 2.75), (.12, 3.0, -.12, 3.4), (-.12, 3.4, .14, 3.55), (0, 3.8, 0, 4.0)): cut_(*q)
    for x, y in ((1.7, -.6), (-1.6, .9)): block(M, x, y, -.3, .75, .4, .34, st(.75), 5, .6, turn=x)
    return done(M)


# ------------------------------------------------------------------ at the foot of a cliff, and in the shallows
def cave():
    """a way in at the waterline. Somebody has hung a lamp"""
    M = Model(1529); I = arch(3.0, 3.1, 5)
    A = [(1.5 * math.cos(math.pi * k / 6) * 1.0, 1.55 + 1.6 * math.sin(math.pi * k / 6)) for k in range(7)]
    for k, (p, q) in enumerate(zip(A, A[1:])):
        o = lambda c, f: (c[0] * f, 1.5 + (c[1] - 1.5) * f); f = (1.5, 1.62, 1.75, 1.55, 1.68, 1.5)[k]
        M.hull([(x, y, z) for (x, z) in (p, q, o(p, f), o(q, f)) for y in (-.62 - .12 * (k % 2), 1.6)], st(.82), .98 + .05 * (k % 2), plane=.11)
    for s in (-1, 1):
        M.hull([(s * x, y, z) for x in (1.46, 2.4) for y in (-.7, 1.6) for z in (-2.5, .35)], '@1', .9, plane=.11); M.hull([(s * x, y, z) for x in (1.5, 2.25) for y in (-.6, 1.6) for z in (.38, 1.58)], '@1', 1.02, plane=.11); block(M, s * 2.5, -.95, -2.5, 3.3 - .4 * s, .75, .6, st(.75), 5, .6, turn=s)
    b = [(x, z) for x, z in A] + [(-1.5, -2.5), (1.5, -2.5)]; poly(M, b[::-1], -.05, .05, '#12161b'); M.hull([(x, y, z) for x in (-1.5, 1.5) for y in (-.45, 0) for z in (-2.5, -.1)], '#1f2a30')
    rod(M, (.55, -.4, 3.0), (.55, -.4, 2.45), .03, IRON, n=4); lantern(M, .55, -.4, 2.05, .62)
    for x, l in ((-1.1, 1.0), (-.2, .6), (1.15, .75)): bent(M, [(x, -.72, 3.4 - abs(x) * .35), (x + .05, -.82, 3.1 - abs(x) * .35), (x, -.8, 3.0 - abs(x) * .35 - l)], .1, '@2', 4, .03)
    return done(M, reach=1.6)


def weir():
    """a fence for fish: they swim in and forget the way out"""
    M = Model(1530); P = [(-4.2 + .7 * k, 1.3 * math.sin(k * .27) + .0, 0) for k in range(8)]; Q = [(1.9 + 1.35 * math.cos(a), .85 + 1.35 * math.sin(a), 0) for a in [math.pi + .5 + k * (TAU - .9) / 8 for k in range(9)]]
    for L in (P, Q):
        for i, p in enumerate(L): M.beam([(p[0], p[1], -2.4), (p[0] + .04 * (i % 3 - 1), p[1], .95 + .14 * (i % 3))], .075, WD if i % 2 else W, n=5, end=.055)
        for z in (-.25, .1, .42): bent(M, [(p[0], p[1] + (.085 if (i + (z > 0)) % 2 else -.085), z) for i, p in enumerate(L)], .05, WL if z > .2 else '#8d7a58', 3)
    crow(M, P[3][0], P[3][1], 1.1, .5, 1.2); return done(M)


def hand():
    """whoever it belongs to is standing on the bottom"""
    M = Model(1531)
    M.loft([[(x * a, y * b, z) for x, y in ((-.8, -1), (.8, -1), (1, 0), (.8, 1), (-.8, 1), (-1, 0))] for z, a, b in ((-3, .95, .8), (.3, .85, .7), (1.2, .8, .62))], st(.9), plane=.1, facet=True)
    M.hull([(x, y, z) for x, z in ((-.8, 1.1), (.8, 1.1), (1.15, 1.9), (1.1, 2.95), (-1.05, 2.95), (-1.1, 1.8)) for y in (-.42, .42)] + [(0, -.55, 2.0)], '@1', 1.03, plane=.13)
    for i, (x, l, t) in enumerate(((-.82, 1.35, -.13), (-.28, 1.72, -.03), (.28, 1.62, .05), (.8, 1.2, .16))):
        with M.at(x, 0, 2.9, ry=t):
            for k0, (z0, z1, w, f) in enumerate(((0, l * .42, .27, 0), (l * .43, l * .75, .245, .1), (l * .76, l, .21, .26))):
                with M.at(0, -f * .55, 0, rx=f): M.hull([(a * w * q, b * w * .95 * q, z) for a in (-1, 1) for b in (-1, 1) for z, q in ((z0 + .02, .95), ((z0 + z1) / 2, 1.04), (z1, .86))], st(.95), 1 + .04 * (i % 2), plane=.05 if k0 == 2 else 0)
    with M.at(1.0, -.1, 1.65, ry=.85): M.hull([(a * w, b * w, z) for a in (-1, 1) for b in (-1, 1) for z, w in ((-.2, .3), (.75, .27))], '@1', 1.02, plane=.08); M.hull([(a * w - .05, b * w - .08, z) for a in (-1, 1) for b in (-1, 1) for z, w in ((.78, .25), (1.4, .18))], '@1', 1.06, plane=.07)
    for x, y in ((-1.2, -.7), (1.25, -.5), (.2, 1.05)): block(M, x, y, -2.5, 2.8, .65, .55, st(.8), 5, .6, turn=x)
    M.chunk(-.2, -.45, 1.0, .5, .22, .34, '@2', n=9, sq=1); return done(M)


def mooring():
    """a tree trunk with a ring; every rope in the world has rubbed on it"""
    M = Model(1532)
    for a, r in ((0, 0), (1.2, .5), (3.6, .5)): x, y = r * math.cos(a), r * math.sin(a); M.beam([(x * 1.7, y * 1.7, -3), (x * .7, y * .7, 2.0 - .45 * (r > 0))], .22, W if r else WL, n=7, end=.2)
    for z in (.95, 1.08, 1.21): M.turned([(z - .07, .56), (z, .62), (z + .07, .56)], 9, ROPE)
    with M.at(-.05, -.66, 1.5, rx=.2 + math.pi / 2): M.ring(.17, 0, .07, .09, 8, IRON)
    M.turned([(1.98, .26), (2.06, .27), (2.16, .08)], 7, '@3'); bent(M, [(.5, -.3, 1.0), (.9, -.5, .4), (1.15, -.6, -.3)], .055, ROPE, 4); return done(M)


def oldpier():
    """it used to go somewhere"""
    M = Model(1533); r = M.rnd
    for i in range(6):
        for s in (-1, 1):
            if (i, s) == (3, 1): continue
            h = (1.5, 1.45, 1.1, 1.35, .75, 1.0)[i] - .25 * (s > 0) * (i % 2); x = -4.3 + 1.75 * i; M.beam([(x, s * .95, -3), (x + r.uniform(-.14, .14), s * .92 + r.uniform(-.08, .08), h)], .15, WD if (i + s) % 3 else W, n=6, end=.12)
            M.turned([(0, .1), (.01, .1)], 4, W) if False else None
    for a, b in (((-4.5, -.95, 1.35), (-2.4, -.93, 1.3)), ((-4.5, .9, 1.25), (-2.4, .92, 1.1)), ((-.9, -.95, .95), (1.2, -1.0, 1.15))): rod(M, a, b, .09, W, n=4)
    for x, t in ((-4.35, .02), (-3.95, -.03), (-3.55, .05), (-2.7, -.1)):
        with M.at(x, 0, 1.44, rz=t): M.box(.33, 2.3, .08, WL, plane=.03)
    with M.at(-3.05, -.5, .95, rx=.75, rz=.2): M.box(.32, 2.0, .08, W, plane=.03)
    with M.at(4.45, -.92, 1.0, s=1.25):      # (a gull, of course)
        M.chunk(0, 0, .2, .13, .24, .12, '#f4f1e8', n=10, sq=1); M.chunk(0, -.2, .36, .09, .1, .09, '#f4f1e8', n=9, sq=1); M.hull([(-.03, -.28, .36), (.03, -.28, .36), (0, -.42, .33), (0, -.28, .32)], '#e8a33a'); M.hull([(x, y, z) for x in (-.14, .14) for y, z in ((-.08, .26), (.3, .2), (.05, .13))], '#a9b2ba')
    return done(M)


L = dict(wreck=wreck, nets=nets, boathouse=boathouse, bones=bones, anchor=anchor, pyre=pyre, pools=pools, stilts=stilts, canoe=canoe, fold=fold, menhir=menhir, hives=hives, scarecrow=scarecrow, graves=graves, camp=camp, head=head, crowtree=crowtree,
         snowhouse=snowhouse, vent=vent, gate=gate, lampwalk=lampwalk, flagpole=flagpole, beacon=beacon, observatory=observatory, spyglass=spyglass, sword=sword, bell=bell, obelisk=obelisk, cave=cave, weir=weir, hand=hand, mooring=mooring, oldpier=oldpier)
LIT = ('boathouse', 'stilts', 'graves', 'camp', 'snowhouse', 'vent', 'gate', 'lampwalk', 'beacon', 'observatory', 'obelisk', 'cave')
MODELS = {}
for k, f in L.items():
    MODELS['mark ' + k] = ('prop', f, 0)
    if k in LIT: MODELS['mark ' + k + ' glow'] = ('crowd', glow(f), 0)
LEVELS = {k: () for k in MODELS}
