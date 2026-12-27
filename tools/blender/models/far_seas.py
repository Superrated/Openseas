"""Stage 4, the end: what stands in the open water of the Ember Sea, the Sleeping Sea and the Frozen Reach.
z up, the front is -y; (x, y, z) here is (x, z, -y) in the game. Where a flame burns, a lamp hangs or a bird sits: SEA_PLACES in js/boat/baked.js. '... glow' is what gives light by itself: a mesh of its own, without shade."""
from kit import *
from small_things import rod, coil, cord, pennant
from ships import gull, Hull, lantern, cask
from rocks import block, WEED, sealon, SNOW, PALE, ICE, BLUE, DEEP
from buildings import EDGE, poly, arch, window, bell
from sunken import out, own

# ------------------------------------------------------------------ the Ember Sea: black rock, black glass, bronze
RK, RKT, RKD, RUST = '#54474b', '#75625f', '#3c3338', '#84503f'
GL, GLL, GLT = '#4a4169', '#6e639a', '#968cbd'
BZ, BZL, BZD, VERD = '#b0763a', '#c48a48', '#8f5e30', '#5f9482'
IR, LAVA, HOT = '#44414b', '#e8521c', '#ffb14a'
EMG = [(-4, '#2a2529', .8), (.5, '#332c31', .55), (2.6, RK, .1), (9, RK, 0)]


def ember(M, name, grad=EMG, reach=1.3, **o): return M.finish(name, shade=.56, reach=reach, rays=64, wet=(-.05, .5), rise=(.86, 1.12), grad=grad)


def glows(M, name): return M.finish(name, shade=0, rays=8, wet=None, rise=(1, 1))


def rockc(f, i):
    n = f.normal.z
    return RKT if n > .55 else RK if n > -.05 else RKD


def rocks(M, L):
    """broken black rock round a foot: (x, y, how wide, how high, turn)"""
    for x, y, r, h, t in L: block(M, x, y, -2.2, 2.2 + h, r, r * .86, rockc, 6 if r > 1.3 else 5, .62, (-.06 * x, -.06 * y), t, EDGE * .8, (.12 * math.cos(t * 5), .12 * math.sin(t * 5)))


def crystal(M, x, y, h, r, n, rx=0, ry=0, turn=0, cut=1.5, far=False):
    """a splinter of black glass, its top cut off on a slant; two of its sides are mirrors"""
    with M.at(x, y, 0, rx=rx, ry=ry):
        R = [[(r * k * (1 + .07 * math.sin(2.7 * j + turn)) * math.cos(turn + TAU * j / n), r * k * (1 + .07 * math.sin(2.7 * j + turn)) * math.sin(turn + TAU * j / n), z + (cut * r * k * math.cos(TAU * j / n + 1.1) if z == h else 0)) for j in range(n)] for z, k in ((-3, .92), (h * .32, 1.04), (h, .66))]
        M.loft(R, lambda f, i: GLT if f.normal.z > .3 else GLL if f.normal.x * -.55 + f.normal.y * -.8 > .82 else GL, facet=True, plane=0 if far else EDGE, crisp=.4)


def shard(far=False):
    """black glass. You can see yourself in it, and somebody comes here to shave"""
    M = Model(401)
    crystal(M, 0, .3, 16.5, 2.35, 6, .02, .05, .2, far=far); crystal(M, 2.7, .9, 10.6, 1.6, 5, -.05, .17, .5, far=far); crystal(M, -2.6, .7, 8.2, 1.5, 5, 0, -.24, 1.1, far=far)
    crystal(M, -1.2, 3.0, 6.4, 1.3, 5, -.26, -.05, .3, far=far)
    if far: rocks(M, [(3.4, -1.6, 2.0, 1.2, .2), (-3.2, -1.4, 1.7, 1.4, .8)]); return ember(M, 'shard', GLG)
    crystal(M, -1.5, -2.5, 4.6, 1.05, 5, .24, -.14, .7)
    rocks(M, [(2.2, -2.9, 2.2, 1.0, .2), (4.3, -.4, 1.4, 1.5, .8), (-3.7, -1.3, 1.5, 1.2, .5), (-3.2, 2.4, 1.5, .9, 1.3), (1.6, 3.2, 1.6, 1.3, .1)])
    with own(M):
        # a cord round it, and his towel
        P = [(1.95 * math.cos(a) + .12, .3 + 2.35 * math.sin(a), 5.0 + .12 * math.sin(3 * a)) for a in [TAU * k / 12 for k in range(13)]]; P = [(x * 1.17, .3 + (y - .3) * 1.02, z) for x, y, z in P]; M.beam(P, .1, 'rope', n=5)
        with M.at(.5, -2.22, 3.75, rz=.1, rx=.03):
            M.loft([[(x, y + .16 * math.sin(q * 1.6 + 1) * s, z) for x, y in ((-.82, -.09), (.82, -.09), (.86, .07), (-.86, .07))] for q, (z, s) in enumerate(((-1.35, 1), (-.95, 1), (-.7, .8), (.2, .5), (.45, .4), (.85, .2), (1.35, 0)))], lambda i, j: 'red' if i in (1, 4) else 'cream')
        with M.at(2.3, -3.0, .92, rz=.4):          # a stool with three legs, a bronze basin, his soap
            for k in range(3): a = TAU * k / 3; rod(M, (.62 * math.cos(a), .62 * math.sin(a), -.1), (.4 * math.cos(a), .4 * math.sin(a), 1.2), .12, 'woodM', n=5)
            M.turned([(1.15, .72), (1.36, .72)], 9, 'wood', plane=.08); M.turned([(1.36, .3), (1.5, .55), (1.85, .8), (1.92, .8), (1.86, .68)], 10, BZL); M.turned([(1.74, .67), (1.76, .67)], 9, '#d9e4dd')
    return ember(M, 'shard', GLG)


GLG = [(-4, '#1f1b2c', .8), (.4, '#272136', .55), (3.5, GL, .1), (17, '#7468a0', .4)]


def cone(M, H, r, n, k=0):
    """the side of a small mountain: ribs that run all the way up. Gives a place on it"""
    rib = [1 + .13 * math.sin(2.45 * j + .7) + .05 * math.cos(5.1 * j) for j in range(n)]
    PR = [(-3, 1.2), (.4, 1.04), (H * .34, .76), (H * .7, .5), (H, .37)]
    def S(j, z):
        for (a, p), (b, q) in zip(PR, PR[1:]):
            if z <= b or b == H: u = (z - a) / (b - a); w = r * (p + (q - p) * u); break
        m = int(j) % n; f = j - int(j); e = rib[m] + (rib[(m + 1) % n] - rib[m]) * f
        return Vector((w * e * math.cos(TAU * j / n), w * e * math.sin(TAU * j / n), z))
    return PR, S


def islet(far=False):
    """a mountain that would like to be big. It is just hot enough for a kettle"""
    M = Model(402); H, r, n = 8.0, 6.2, 12; PR, S = cone(M, H, r, n)
    jag = [.45 * math.sin(3.3 * j + 1) for j in range(n)]
    R = [[S(j, z) + Vector((0, 0, jag[j] if z == H else 0)) for j in range(n)] for z, _ in PR] + [[S(j, H) * .66 + Vector((0, 0, H * .34 + jag[j] * .6 - .75)) for j in range(n)]] + [[S(j, H) * .5 + Vector((0, 0, H * .5 - 1.5)) for j in range(n)]]
    M.loft(R, lambda i, j: (RK, RK, RK, RUST, RUST, '#6d2e1c')[i], plane=0 if far else EDGE, crisp=.32)
    if far: rocks(M, [(5.6, -3.4, 2.0, 1.5, .3), (-6.2, -1.6, 1.8, 1.2, .9)])
    else: rocks(M, [(5.3, -3.9, 2.0, 1.6, .3), (-6.0, -2.4, 1.8, 1.2, .9), (-3.0, 6.0, 1.9, 1.4, .4), (6.4, 2.6, 1.6, 1.0, 1.2), (-1.4, -6.6, 1.4, .8, .2)])
    with own(M):
        T = Vector((.1, 0, H + 5.6))
        for a in (.35, 2.9, 4.75): p = Vector((2.5 * math.cos(a), 2.5 * math.sin(a), H - .4)); M.beam([p, p.lerp(T, 1.09)], .2, 'woodM' if a < 4 else 'wood', n=4 if far else 6, end=.15)
        z = H + 2.2; M.beam([T - Vector((0, 0, .1)), (0, 0, z + 1.7)], .09, IR, n=4)
        if not far:
            with M.at(T.x, T.y, T.z - .12): M.turned([(-.22, .34), (.22, .32)], 7, 'rope')
        M.turned([(z - 1.2, .95), (z - .95, 1.38), (z - .1, 1.5), (z + .5, 1.12), (z + .66, .8)], 6 if far else 11, BZL if far else lambda i, j: BZD if i == 0 else BZ); M.turned([(z + .64, .86), (z + .92, .4), (z + .96, .18)], 6 if far else 9, BZL)
        if not far:
            M.chunk(0, 0, z + 1.1, .2, .2, .19, 'dark', n=9, sq=1); M.beam([(-1.25, -.1, z - .35), (-2.05, -.15, z + .05), (-2.3, -.18, z + .8)], .32, BZ, n=6, end=.17)
            M.beam([(-1.05, 0, z + .5), (-.9, 0, z + 1.4), (0, 0, z + 1.75), (.9, 0, z + 1.4), (1.05, 0, z + .5)], .11, IR, n=4)
            # the way up, cut in the side: he comes for his tea every day
            for k in range(6):
                p = S(9.05 + .12 * (k % 2), .8 + 1.12 * k)
                with M.at(p.x, p.y - .06, p.z, rz=.05 * (k % 3 - 1)): M.box(1.35, 1.5, .4, RKT, plane=.1)
    return ember(M, 'islet', EMG[:3] + [(4.5, RK, .1), (8.6, '#9a5038', .4)], reach=1.6)


def islet_glow():
    """the fire in it, and two cracks where it comes through"""
    M = Model(403); H, r, n = 8.0, 6.2, 12; PR, S = cone(M, H, r, n)
    M.loft([[S(j, H) * .56 + Vector((0, 0, H * .44 - 1.28)) for j in range(n)], [S(j, H) * .3 + Vector((0, 0, H * .7 - 1.12)) for j in range(n)]], lambda i, j: LAVA, caps=False); M.hull([S(j, H) * .3 + Vector((0, 0, H * .7 - 1.12 + q)) for j in range(n) for q in (0, .05)], HOT)
    for J, L in ((10.45, ((7.3, .0, .34), (6.0, .16, .42), (4.7, -.08, .34), (3.5, .1, .24), (2.6, -.02, .04))), (7.55, ((6.4, .0, .05), (5.2, -.14, .3), (4.0, .06, .26), (3.1, -.08, .04)))):
        R = []
        for z, dj, w in L:
            p = S(J + dj, z); d = Vector((-math.sin(TAU * J / n), math.cos(TAU * J / n), 0)); o = Vector((math.cos(TAU * J / n), math.sin(TAU * J / n), .45)).normalized(); R.append([p - d * w - o * .1, p - d * w * .5 + o * .12, p + d * w * .5 + o * .12, p + d * w - o * .1])
        M.loft(R, lambda i, j: HOT if j == 1 else LAVA)
    return glows(M, 'islet_glow')


def firebowl(M, h, r, far=False):
    """bronze, green where the rain runs down; the flame itself is the game's"""
    n = 8 if far else 14
    M.turned([(h - .35, r * .5), (h - .1, r * .46), (h + r * .12, r * .7), (h + r * .5, r * 1.04), (h + r * .92, r * 1.2), (h + r * .97, r * 1.32), (h + r * 1.14, r * 1.32), (h + r * 1.14, r * 1.08), (h + r * .9, r * .98)], n, lambda i, j: BZD if i < 1 else BZ if i < 4 else BZL if i < 6 else '#5a3a2c')
    if far: return
    M.chunk(0, 0, h + r * .92, r * .9, r * .9, r * .2, '#c2461e', n=16, sq=.9)
    for a in (.35, 3.5):
        with M.at(rz=a), M.at(0, -r * 1.3, h + r * .62, rx=.12): M.beam([(.34 * r * math.sin(TAU * q / 8), 0, .34 * r * math.cos(TAU * q / 8)) for q in range(9)], .075 * r, BZL, n=5)


def ladder(M, a, b, w=.42, n=None, c=('wood', 'woodL')):
    a, b = Vector(a), Vector(b); d = b - a; s = d.cross(Vector((0, 1, 0))).normalized(); s = Vector((1, 0, 0)) if s.length < .5 or abs(s.x) < .5 else s
    for q in (-1, 1): M.beam([a + s * q * w, b + s * q * w * .86], .1, c[0], n=5)
    n = n or round(d.length / .62)
    for k in range(1, n): p = a.lerp(b, k / n); M.beam([p - s * (w + .08), p + s * (w + .08)], .075, c[1], n=4)


def fire_pillar(far=False):
    """three drums of black rock with a fire on top. The wood is his, and so is the ladder"""
    M = Model(404); h, r = 7.2, 1.55
    rocks(M, [(2.3, -.9, 1.7, 1.2, .2), (-1.9, -1.5, 1.6, .9, .7), (-1.6, 1.9, 1.7, 1.4, .3), (1.5, 2.1, 1.5, .8, 1.0)] if not far else [(1.6, -.9, 2.0, 1.1, .2), (-1.7, .6, 2.0, 1.1, .7)])
    z = -2.5
    for i, (q, w, t, dx) in enumerate(((3.4, 1.62, .1, 0), (2.7, 1.42, .32, .1), (2.6, 1.22, .05, -.03))):
        with M.at(dx, 0, z, ry=.018 * (i - 1)): M.turned([(0, w * 1.04), (q - .05, w * .96)], 8, (RK, '#5d4e51', RK)[i], turn=t, plane=0) if far else M.loft([[(w * k * math.cos(t + TAU * j / 8), w * k * math.sin(t + TAU * j / 8), y) for j in range(8)] for y, k in ((0, 1.04), (q - .02, .96))], (RK, '#5d4e51', RK)[i], plane=EDGE)
        z += q
    M.turned([(6.1, 1.2), (6.2, 1.46), (6.6, 1.46), (6.85, 1.0)], 8, RKT, turn=.2, plane=0 if far else .14)
    with own(M):
        firebowl(M, h, r, far)
        if not far:
            ladder(M, (.55, -3.35, .4), (.1, -1.62, 7.6), .5)
            for k, (x, y, zz) in enumerate(((-2.1, -1.75, 1.05), (-1.62, -1.75, 1.1), (-2.45, -1.72, 1.05), (-1.86, -1.74, 1.5), (-2.26, -1.75, 1.48))):
                with M.at(x, y, zz, rz=.12 * (k % 3 - 1)): M.beam([(0, -.85, 0), (0, .85, 0)], .23, ('dark', 'woodM', 'darkL')[k % 3], n=6)
    return ember(M, 'fire pillar')


def fire_tripod(far=False):
    """a fire on three iron legs, and under it, out of the wind, somebody's fish"""
    M = Model(405); h, r = 7.6, 1.5
    rocks(M, [(2.0, -1.2, 1.5, .9, .2), (-2.1, -1.1, 1.6, 1.1, .7), (.1, 2.4, 1.6, 1.0, .3), (0, 0, 1.6, .5, .5)] if not far else [(0, 0, 3.0, .8, .4)])
    with own(M):
        A = [TAU * k / 3 - .52 for k in range(3)]
        L = lambda a, u: Vector((math.cos(a), math.sin(a), 0)) * (2.5 - 1.75 * u + .75 * math.sin(math.pi * u)) + Vector((0, 0, .4 + (h - .2) * u))
        for a in A: M.beam([L(a, u) for u in ((0, 1) if far else (0, .25, .5, .75, 1))], .25, IR, n=4 if far else 6, end=.2)
        if not far:
            for a in A: p = L(a, 0); M.chunk(p.x, p.y, p.z + .1, .46, .46, .34, IR, n=10, sq=.8)
            for u, w in ((.6, .12),):
                P = [L(a, u) for a in A]; P = [q * 1.0 for q in P]; M.beam([P[0], P[1], P[2], P[0]], w, 'woodM', n=5)
            for k, (i, t, c) in enumerate(((0, .25, '#a8603a'), (0, .52, '#c98a4e'), (0, .78, '#a8603a'), (2, .3, '#c98a4e'), (2, .62, '#a8603a'), (1, .5, '#c98a4e'))):
                p = P[i].lerp(P[(i + 1) % 3], t); s = 1.5
                M.beam([p, p - Vector((0, 0, .3))], .05, 'rope', n=3); M.hull([p + Vector((x * s, y * s, z * s)) for x, y, z in ((-.12, 0, -.22), (.12, 0, -.22), (0, -.1, -.26), (0, .1, -.26), (-.27, 0, -.75), (.27, 0, -.75), (0, -.12, -.7), (0, .12, -.7), (0, 0, -1.4))], c); M.hull([p + Vector((x * s, y * s, z * s)) for x, y, z in ((0, -.05, -1.3), (0, .05, -1.3), (-.3, 0, -1.72), (.3, 0, -1.72), (0, 0, -1.55))], '#7d4630')
        firebowl(M, h, r, far)
    return ember(M, 'fire tripod')


BZG = [(-4, '#2f544c', .85), (.6, '#4f8474', .8), (4.5, VERD, .55), (9, '#7f8f5c', .3), (15, BZL, .05)]


def oval(rx, ry, z, n, x=0, y=0, e=2.4): return [(x + rx * math.copysign(abs(math.cos(TAU * (j + .5) / n)) ** (2 / e), math.cos(TAU * (j + .5) / n)), y + ry * math.copysign(abs(math.sin(TAU * (j + .5) / n)) ** (2 / e), math.sin(TAU * (j + .5) / n)), z) for j in range(n)]


def hand(far=False):
    """the bronze man who threw stones at ships. He went down waving, or asking for something. In the crook of his thumb it is warm"""
    M = Model(406); n = 8 if far else 14; e = 0 if far else EDGE
    with M.at(ry=-.08, rx=.05):
        M.loft([oval(2.0, 1.75, -4, n), oval(1.8, 1.55, 2.2, n), oval(1.75, 1.45, 4.6, n), oval(2.35, 1.4, 6.2, n, .05), oval(3.1, 1.3, 8.0, n, .1, .05), oval(3.3, 1.22, 10.0, n, .1, .05), oval(3.2, 1.05, 11.0, n, .1, -.05)], BZ, plane=e * .8, crisp=.5)
        M.loft([oval(2.0, 1.75, 2.0, n), oval(2.5, 2.2, 2.2, n), oval(2.42, 2.12, 3.7, n), oval(1.9, 1.6, 3.9, n)], BZL, plane=e, crisp=.5)      # the cuff
        def finger(x, z, L, w, curl, side=0, cut=9):
            """three bones, each bent a little further to the front than the last"""
            p = Vector((x, -.05, z)); a = -.02
            for k, l in enumerate(L):
                if k >= cut: break
                a += curl[k]; d = Vector((side * (1 - .4 * k), -math.sin(a), math.cos(a))).normalized(); u = Vector((1, 0, -side)).normalized(); v = d.cross(u)
                m = 6 if far else 8; W = w * (1 - .1 * k); end = k == len(L) - 1
                S = ((-.12, .9), (.12, 1.04), (.8, .9), (1.0, .97)) if not end else ((-.12, .9), (.12, 1.0), (.68, .86), (.94, .55))
                M.loft([[p + d * l * t + (u * math.cos(TAU * (j + .5) / m) + v * math.sin(TAU * (j + .5) / m)) * W * q for j in range(m)] for t, q in S], BZ if k % 2 == 0 else BZL, plane=e * .5, crisp=.6)
                if end and not far:      # a nail: he was well made
                    c = p + d * l * .62 + v * W * (.8 if v.y > 0 else -.8)
                p = p + d * l
            return p, d
        finger(-2.35, 10.7, (2.6, 2.0, 1.6), .8, (.05, .3, .5), -.13); finger(-.68, 11.0, (3.1, 2.4, 1.8), .86, (.02, .12, .22), -.03)
        finger(1.05, 10.9, (2.9, 2.2, 1.7), .84, (.1, .5, .62), .05)
        p, d = finger(2.65, 10.4, (2.3, 1.7, 1.4), .74, (.06, .2, 0), .17, cut=1)      # the little one came off: hollow, it turns out
        if not far:
            with own(M), M.at(p.x, p.y, p.z, ry=.17): M.turned([(-.03, .56), (.09, .54)], 8, '#3a2c26')
        # the thumb
        T = [(2.1, -.35, 6.3), (3.6, -.9, 7.4), (4.75, -1.25, 9.2), (5.15, -1.4, 10.7), (5.2, -1.42, 11.25)]; m = 6 if far else 8; R = []
        for k, (q, w) in enumerate(zip(T, (1.35, 1.12, .98, .86, .45))):
            q = Vector(q); d = (Vector(T[min(k + 1, 4)]) - Vector(T[max(k - 1, 0)])).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); v = d.cross(u); R.append([q + (u * math.cos(TAU * j / m) + v * math.sin(TAU * j / m)) * w for j in range(m)])
        M.loft(R, BZ, plane=e * .5, crisp=.6)
        with own(M):
            if not far:
                for a in range(7): b = TAU * (a + .5) / 7; M.chunk(2.42 * math.cos(b), 2.1 * math.sin(b), 2.95, .3, .3, .3, BZL if a % 2 else '#8fa06a', n=9, sq=1)      # rivets as big as a head
                with M.at(3.55, -1.0, 8.7, ry=.12):
                    for r_, z, w in ((.95, .0, .24), (1.05, .32, .22)): coil(M, r_, z, w, '#8a6f4a' if z < .2 else '#a4885c', n=9, k=4)
                    M.turned([(-.3, .7), (.15, .9)], 8, '#6e5738')
                    for a, l in ((.4, 1.0), (2.7, 1.0), (4.4, .9)): rod(M, (.8 * math.cos(a), .8 * math.sin(a), .3), (.8 * math.cos(a) - l * math.sin(a), .8 * math.sin(a) + l * math.cos(a), .7), .08, '#6e5738', n=3)
                    gull(M, .1, 0, .15, rz=2.7, s=2.1)
    with own(M):
        if not far: rocks(M, [(2.9, -1.7, 1.5, .8, .3), (-2.8, 1.4, 1.6, 1.0, .9)])
    return ember(M, 'hand', BZG, reach=1.6)


def helm(far=False):
    """his helmet, down to the eyes. Somebody has moved in: there is a light in one, smoke from the ear, and a way up"""
    M = Model(407); n = 10 if far else 16; e = 0 if far else EDGE
    with M.at(ry=.09, rx=.1):
        S = [(-3.5, 5.3, 5.9, 0), (1.0, 5.45, 6.1, 0), (4.6, 5.3, 5.95, 0), (7.4, 4.7, 5.3, .1), (9.6, 3.5, 4.0, .2), (11.0, 1.9, 2.2, .3), (11.5, .7, .8, .3)]
        M.loft([oval(rx, ry, z, n, 0, y, 2.15) for z, rx, ry, y in S], BZ, plane=e * .5, crisp=.35)
        M.loft([oval(5.4, 6.0, 5.6, n, 0, 0, 2.15), oval(5.75, 6.4, 5.8, n, 0, 0, 2.15), oval(5.6, 6.2, 6.7, n, 0, .03, 2.15), oval(5.0, 5.6, 6.9, n, 0, .05, 2.15)], BZL, plane=e * .7, crisp=.5)       # the brow
        # the face of it: a nose, and an eye on either side
        M.hull([(sx * w, y, z) for sx in (-1, 1) for w, y, z in ((.85, -6.0, 6.6), (.72, -7.0, 6.2), (.42, -6.95, 1.0), (.75, -5.6, 1.0), (.3, -6.6, .1))], BZL, plane=e * .8)
        with own(M):
            for s in (-1, 1):
                E = [(.95, 2.6), (1.25, 4.7), (2.6, 5.2), (4.0, 4.5), (4.2, 3.6), (3.0, 2.7), (1.7, 2.3)]
                f = lambda x, o: -(6.02 * max(.02, 1 - (x / 5.4) ** 2.15) ** (1 / 2.15)) - o
                c = (2.5, 3.8); O = [(c[0] + (x - c[0]) * 1.16, c[1] + (z - c[1]) * 1.24) for x, z in E]
                M.loft([[(s * a, f(a, .3), b), (s * p, f(p, .3), q), (s * p, f(p, -.3), q), (s * a, f(a, -.3), b)] for (a, b), (p, q) in zip(E + E[:1], O + O[:1])], '#93824f', caps=False)
                M.loft([[(s * x, f(x, .1), z) for x, z in E], [(s * x, f(x, -.35), z) for x, z in E]], '#2a2430' if s > 0 or far else '#6a3a1e')
        for s in (-1, 1):
            with own(M): M.hull([(s * x, y, z) for x, z in ((.95, 2.9), (1.75, 2.6), (1.35, -1.5), (.8, -1.5)) for y in (-6.0, -6.14)], '#2a2430')
        # the crest: horsehair, and it has had a bad century
        A = [-.62 + 2.9 * k / (7 if far else 11) for k in range(8 if far else 12)]
        cr = lambda a, r: (-(math.cos(a) * r * .9) * 1.0 + .15, 3.9 + math.sin(a) * r)
        A = [.42 + (2.85 - .42) * k / (len(A) - 1) for k in range(len(A))]
        M.loft([[(x, *cr(a, r)) for x, r in ((-.62, 7.0), (.62, 7.0), (.55, 8.55), (-.55, 8.55))] for a in A], BZL, plane=e * .5, crisp=.6)
        with own(M):
            H = [10.7, 11.3, 11.7, 11.9, 12.0, 11.9, 11.7, 11.8, 11.3, 11.2, 10.7, 9.9]
            M.loft([[(x + .22 * math.sin(k * 1.1) * (r > 9), *cr(a, r if r < 9 else H[k * (11 // (len(A) - 1))] + 0 * r)) for x, r in ((-.44, 8.4), (.44, 8.4), (.62, 10), (-.62, 10))] for k, a in enumerate(A)], lambda i, j: 'red' if j in (1, 2, 3) else 'redD', plane=e * .6, crisp=.7)
            if not far:
                # a stovepipe out of the side, with a hat
                M.beam([(-4.6, 1.5, 6.3), (-6.1, 1.6, 6.5), (-6.4, 1.6, 7.0), (-6.45, 1.6, 9.6)], .42, IR, n=8); 
                with M.at(-6.45, 1.6, 9.5): M.turned([(.1, .5), (.25, .5)], 8, '#6b6672'); M.turned([(.6, .72), (.68, .72), (1.05, .12)], 8, IR); rod(M, (.3, 0, .1), (.3, 0, .7), .06, IR, n=4); rod(M, (-.3, 0, .1), (-.3, 0, .7), .06, IR, n=4)
                # the doorstep under the eye with the lamp in it, and the way up
                with M.at(-2.6, -6.55, 1.95, rz=-.28):
                    for k in range(4):
                        with M.at(-1.15 + .77 * k, 0, 0): M.box(.72, 1.8, .2, ('wood', 'woodL', 'woodM')[k % 3], plane=.05)
                    for q in (-1.3, 1.3): M.beam([(q, -.7, -.05), (q, .5, -1.5)], .14, 'dark', n=5)
                    M.beam([(1.35, -.75, 0), (1.4, -.8, 1.5)], .11, 'woodM', n=5); M.beam([(-1.35, -.75, 0), (-1.42, -.8, 1.5)], .11, 'woodM', n=5); M.beam([(-1.5, -.8, 1.4), (1.5, -.8, 1.42)], .1, 'woodL', n=5)
                    ladder(M, (-.4, -1.55, -3.4), (-.4, -1.0, .25), .42, c=('woodM', 'woodL'))
    with own(M):
        if not far: rocks(M, [(5.6, -3.6, 1.8, 1.0, .3), (-5.4, 4.0, 1.9, 1.2, .9)])
    return ember(M, 'helm', [(-4, '#2f544c', .85), (.6, '#4f8474', .75), (4.2, VERD, .5), (7.5, '#8a9058', .28), (12, BZL, .05)], reach=1.6)


def helm_glow():
    M = Model(408); f = lambda x, o: -(6.02 * max(.02, 1 - (x / 5.4) ** 2.15) ** (1 / 2.15)) - o
    with M.at(ry=.09, rx=.1): M.loft([[(-x, f(x, .16), z) for x, z in ((1.12, 2.8), (1.4, 4.5), (2.6, 4.95), (3.8, 4.35), (3.95, 3.65), (2.9, 2.9), (1.75, 2.55))], [(-x, f(x, 0), z) for x, z in ((1.12, 2.8), (1.4, 4.5), (2.6, 4.95), (3.8, 4.35), (3.95, 3.65), (2.9, 2.9), (1.75, 2.55))]], '#f7a945')
    return glows(M, 'helm_glow')


def pumice(far=False):
    """stone that floats. On the biggest piece somebody has planted a flag"""
    M = Model(409); r = M.rnd; L = [(0.4, -.8, 2.3)]
    while len(L) < 22:
        a, d = r.uniform(0, TAU), math.sqrt(r.random()); x, y, s = 15 * d * math.cos(a), 9.5 * d * math.sin(a), r.choice((.7, .9, 1.2, 1.7))
        if all(math.hypot(x - p, y - q) > (s + t) * .98 for p, q, t in L): L.append((x, y, s))
    if far: L = [q for q in L if q[2] > .8]
    A, B_ = '#b3a69a', '#8d8178'
    for i, (x, y, s) in enumerate(L):
        M.chunk(x, y, .12 + .06 * s, s * r.uniform(1, 1.25), s * .86, .3 + .3 * s, lambda f, i: A if f.normal.z > .3 else B_, n=9 if far else 12, plane=0 if far else .13, sq=.8)
        if far or s < 1: continue
        for k in range(2 if s < 2 else 5):       # holes: it was froth once
            a = 2.1 * k + x; h = M.touch((x + .55 * s * math.cos(a), y + .5 * s * math.sin(a), 4), (0, 0, -1))
            if h: M.chunk(h.x, h.y, h.z - .02, .17 * s ** .5, .15 * s ** .5, .05, '#6f655f', n=8, sq=1)
    if not far:
        h = M.touch((.7, -.6, 4), (0, 0, -1)); M.beam([h - Vector((0, 0, .2)), h + Vector((.12, 0, 1.75))], .08, 'woodL', n=5, end=.06); pennant(M, h.x + .1, h.y - .02, h.z + 1.4, 1.15, .62, 'red', split=False)
    return M.finish('pumice', shade=.5, reach=.7, rays=48, wet=(.0, .3), rise=(.86, 1.12))


# ------------------------------------------------------------------ the Sleeping Sea: round stone, blossom, cloth
SL, SLL, SLD = '#d2c6cd', '#e6dcd9', '#a99db3'
MO, MOL, MOD = '#8fa574', '#a9bb82', '#6f875f'
BLO, BLOL, BLOD = '#e3a0b5', '#f0c2cb', '#c284a2'
QUILT = ('#c9707f', '#efe2cd', '#8fb0a2', '#a893c4', '#d9b36c', '#7f9dba')
SLG = [(-4, '#6f6a86', .8), (.4, '#8a829c', .55), (2.2, SL, .1), (9, SLL, .15)]


def doze(M, name, grad=SLG, reach=1.5, **o): return M.finish(name, shade=.5, reach=reach, rays=64, wet=(-.05, .45), rise=(.9, 1.08), grad=grad)


def soft(a, b, c): return lambda f, i: c if f.normal.z > .62 else a if f.normal.z > -.25 else b


def pebble(M, x, y, z, rx, ry, rz, col=None, n=14, far=False, bump=.05, turn=0.):
    """a stone the sea has been at for a long time: fat, round, a little out of true"""
    n = 8 if far else n; r = M.rnd; w = [1 + bump * math.sin(2 * TAU * j / n + turn * 3) + bump * .6 * math.sin(3 * TAU * j / n + turn) for j in range(n)]
    L = [(-.94, .5), (-.55, .88), (0, 1.0), (.5, .9), (.84, .62), (1.0, .26)] if not far else [(-.94, .5), (0, 1.0), (.62, .82), (1.0, .3)]
    M.loft([[(x + rx * k * w[j] * math.cos(turn + TAU * j / n), y + ry * k * w[j] * math.sin(turn + TAU * j / n), z + rz * h) for j in range(n)] for h, k in L], col or soft(SL, SLD, SLL), facet=True)


def pillow(M, w, d, h, c, stripe=None, dent=None, n=8, pipe=None, tuft=None):
    """fat in the middle, four corners that point, a cord along the seam. dent: (x, y, how wide, how deep)"""
    b = bmesh.new(); tag = []; sg = lambda v, p: math.copysign(abs(v) ** p, v)
    def P(i, j, s):
        u, v = sg(i / n * 2 - 1, .82), sg(j / n * 2 - 1, .82); K = 1 if n > 5 else .93; u, v = (u * K, v * K) if abs(u) == abs(v) == 1 else (u, v); t = max(0, (1 - abs(u) ** 3) * (1 - abs(v) ** 3)) ** .45
        X, Y, q = w / 2 * u * (1 - .1 * (1 - v * v)), d / 2 * v * (1 - .1 * (1 - u * u)), h / 2 * t
        if dent and s > 0: q -= dent[3] * math.exp(-((X - dent[0]) ** 2 + (Y - dent[1]) ** 2) / dent[2] ** 2)
        return X, Y, q if s > 0 else -q * .85
    V = {}
    for s in (1, -1):
        for i in range(n + 1):
            for j in range(n + 1): k = (i, j, 0 if i in (0, n) or j in (0, n) else s); V[k] = V.get(k) or b.verts.new(P(i, j, s))
        for i in range(n):
            for j in range(n):
                q = [V[(a, e, 0 if a in (0, n) or e in (0, n) else s)] for a, e in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
                b.faces.new(q if s > 0 else q[::-1]); tag.append(i)
    M._add(b, (lambda f, i: stripe if tag[i] % 4 == 1 else c(f, i) if callable(c) else c) if stripe else c)
    if pipe:
        E = [(i, 0) for i in range(n)] + [(n, j) for j in range(n)] + [(i, n) for i in range(n, 0, -1)] + [(0, j) for j in range(n, -1, -1)]
        M.beam([P(i, j, 1) for i, j in E], .17, pipe, n=5)


def nightcap(M, s=1.0, c='#8d7fb8', c2='#e4d6c0'):
    """put down on its side, the tip hanging"""
    with M.at(s=s):
        P = [((0, 0, .75), .95), ((.75, .05, .85), .85), ((1.6, .1, .7), .62), ((2.3, .1, .1), .42), ((2.6, .05, -.8), .2)]; R = []
        for k, (p, w) in enumerate(P):
            p = Vector(p); d = (Vector(P[min(k + 1, 4)][0]) - Vector(P[max(k - 1, 0)][0])).normalized(); v = d.cross(Vector((0, 1, 0))).normalized()
            R.append([p + (Vector((0, 1, 0)) * math.cos(TAU * j / 9) + v * math.sin(TAU * j / 9)) * w for j in range(9)])
        R = [q for a, b in zip(R, R[1:]) for q in (a, [p.lerp(e, .5) for p, e in zip(a, b)])] + R[-1:]; M.loft(R, lambda i, j: c if i % 2 == 0 else c2)
        with M.at(-.08, 0, .75, ry=math.pi / 2): M.turned([(-.2, .95), (-.16, 1.04), (.16, 1.04), (.2, .95)], 9, '#74659f')
        M.chunk(2.62, .05, -.95, .24, .24, .2, 'ochre', n=12, sq=1); M.turned([(-1.75, .3), (-1.0, .16)], 7, 'ochre') if False else M.hull([(2.62 + a * w, .05 + b * w, z) for w, z in ((.12, -1.05), (.27, -1.7)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 'ochre')


def pillows(far=False):
    """somebody has made up a bed here, for somebody very large. Three pillows, and the night-cap is waiting"""
    M = Model(420); n = 5 if far else 8; p = None if far else SLD
    with M.at(0, 0, 1.5, rz=.1, rx=.03): pillow(M, 12.6, 9.2, 6.4, SL, n=n, pipe=p)
    with M.at(.7, .4, 5.95, rz=-.3, ry=-.1), own(M): pillow(M, 10.2, 7.4, 4.6, SLL, None if far else '#b4bfd6', n=n, pipe=None if far else '#9aa7c4')
    with M.at(-.5, .2, 9.2, rz=.34, ry=.07), own(M): pillow(M, 8.0, 5.8, 3.6, SLL, n=n, dent=(.4, -.3, 2.2, .7), pipe=None if far else BLOD)
    with own(M), M.at(1.3, -1.6, 9.95, rz=-.35): nightcap(M, 1.25) if not far else M.chunk(1.4, 0, .6, 1.7, 1, .8, '#8d7fb8', n=9)
    return doze(M, 'pillows')


def gate(far=False):
    """a ring of stone, half of it under water: the other half is what you see in it. Somebody has hung out flags for whoever comes through"""
    M = Model(421); r, m, n = 9.0, 9, 6 if far else 9; A = [-.36 + (math.pi + .72) * k / m for k in range(m + 1)]
    for k in range(m):
        w = 1.72 + .1 * math.sin(k * 2.3); R = []
        for a in (A[k] - .02, (A[k] + A[k + 1]) / 2, A[k + 1] + .02):
            rr = r + (.12 if k % 2 else -.06); R.append([(math.cos(a) * (rr + w * math.cos(TAU * j / n)), w * 1.12 * math.sin(TAU * j / n), .7 + math.sin(a) * (rr + w * math.cos(TAU * j / n))) for j in range(n)])
        M.loft(R, soft(SL, SLD, SLL), facet=True, plane=0 if far else EDGE * 1.3, crisp=.95)
    with own(M):
        for a, s in ((1.75, 1.2), (1.45, 1.55), (1.12, 1.15), (2.3, .9)): M.chunk(math.cos(a) * (r + 1.5), 0, .7 + math.sin(a) * (r + 1.55), s * 1.25, 1.5, .6, soft(MO, MOD, MOL), n=9 if far else 20, sq=.85)
        if not far:
            for a, s, y in ((1.5, .85, -.5), (1.3, .7, .3), (1.68, .62, .2), (2.33, .6, -.3)): M.chunk(math.cos(a) * (r + 2.0), y, .7 + math.sin(a) * (r + 2.1), s, s, s * .72, soft(BLO, BLOD, BLOL), n=16, sq=.95)
            a, b = Vector((-6.6, -1.75, 7.9)), Vector((6.2, -1.75, 8.3)); P = [a.lerp(b, t / 10) + Vector((0, -.35 * math.sin(math.pi * t / 10), 1.75 * math.sin(math.pi * t / 10))) for t in range(11)]
            for q in (a, b): u = math.atan2(q.z - .7, q.x); M.loft([[(math.cos(u + o) * (r + 1.95 * math.cos(TAU * j / 9)), 2.12 * math.sin(TAU * j / 9), .7 + math.sin(u + o) * (r + 1.95 * math.cos(TAU * j / 9))) for j in range(9)] for o in (-.025, .025)], '#b39c74')
            M.beam(P, .1, '#b39c74', n=5)
            for i in range(1, 10): p = P[i]; M.hull([p + Vector((x, y, z)) for y in (-.05, .05) for x, z in ((-.5, 0), (.5, 0), (.06, -1.25))], QUILT[i % 6])
    return doze(M, 'gate')


def blossom(M, L, far=False):
    for x, y, z, s in L: M.chunk(x, y, z, s, s * .94, s * .68, soft(BLO, BLOD, BLOL), n=12 if far else 30, sq=.92)


def isle(far=False):
    """an island for one tree, and one man who was going to catch something"""
    M = Model(422)
    pebble(M, 0, 0, -.2, 7.0, 6.5, 1.7, far=far, n=16); 
    with own(M):
        pebble(M, .2, .3, 1.0, 5.9, 5.4, 2.1, soft(MO, MOD, MO), far=far, n=16, turn=.4)
        M.beam([(.9, .9, 2.4), (1.0, .8, 4.4), (.3, .5, 6.6), (.9, .3, 9.0)], .78, '#7d5f56', n=5 if far else 8, end=.42)
        if not far:
            M.beam([(.35, .5, 6.3), (-1.4, .2, 7.8), (-2.7, 0, 9.2)], .4, '#8f6f62', n=6, end=.22); M.beam([(.7, .4, 7.6), (2.6, .9, 9.0), (3.6, 1.2, 9.8)], .32, '#8f6f62', n=6, end=.2)
            for a in (.3, 2.2, 4.2): M.beam([(.9 + .5 * math.cos(a), .9 + .5 * math.sin(a), 3.6), (.9 + 1.5 * math.cos(a), .9 + 1.5 * math.sin(a), 2.75)], .32, '#7d5f56', n=5, end=.12)
        blossom(M, [(.6, .2, 11.6, 3.1), (-2.7, -.2, 10.3, 2.5), (3.6, 1.1, 10.7, 2.4), (.6, -2.0, 10.1, 2.1), (-.2, 2.5, 10.7, 2.2)] if not far else [(.4, .2, 11.4, 3.4), (-2.6, -.2, 10.2, 2.6), (3.4, 1.0, 10.6, 2.6)], far)
        if not far:
            # he sits against the trunk with his hat over his eyes
            with M.at(-.15, -.75, 3.0, rz=-.12, s=1.75):
                M.loft([[(w * math.cos(TAU * (j + .5) / 8), y + d * math.sin(TAU * (j + .5) / 8), z) for j in range(8)] for z, w, d, y in ((-.08, .4, .36, 0), (.2, .42, .38, .04), (.62, .34, .28, .16), (.84, .18, .16, .22))], '#5f7f9a')
                M.chunk(0, .16, 1.1, .3, .28, .3, '#e0b79a', n=20, sq=.95); M.chunk(0, -.02, .98, .27, .2, .24, '#d9d2c6', n=16, sq=.95)
                with M.at(0, -.04, 1.3, rx=.62): M.turned([(-.04, .52), (.03, .52), (.05, .29), (.27, .24)], 9, lambda i, j: '#dcc083'); M.turned([(.05, .31), (.13, .3)], 9, 'red')
                for q in (-1, 1):
                    M.beam([(q * .2, -.1, .1), (q * .24, -.62, .3 if q > 0 else .12), (q * .26, -1.1, .02)], .15, '#6b5a4a', n=6); M.box(.01, .01, .01, 'dark', plane=0) if False else None
                    with M.at(q * .27, -1.2, .1, rx=.3): M.box(.24, .2, .4, 'dark', plane=.05)
                    M.beam([(q * .34, .12, .68), (q * .46, -.12, .38), (q * .12, -.36, .36)], .12, '#5f7f9a', n=6, end=.1)
            M.beam([(.1, -1.2, 3.55), (-1.6, -4.2, 5.6), (-2.9, -7.0, 6.6)], .1, 'woodL', n=5, end=.05); M.beam([(-2.9, -7.0, 6.6), (-3.0, -7.4, 3.2), (-3.0, -7.4, .4)], .035, 'cream', n=3); M.chunk(-3.0, -7.4, .3, .32, .32, .34, 'red', n=12, sq=1)
            for x, y, s in ((-4.0, -1.6, .55), (3.4, -2.6, .62), (4.2, 1.0, .5), (-2.6, 3.4, .55)): M.chunk(x, y, 2.55, s, s, s * .4, soft(BLOL, BLO, BLOL), n=12, sq=.9)      # what has come down
    return doze(M, 'isle')


def cradle(far=False):
    """a moon of stone, on its back. It makes a good bed: there is a quilt in it, and a lamp for reading"""
    M = Model(423); r, n, m = 7.4, 7 if far else 14, 6 if far else 8; Z = 6.0; a0, a1 = -math.pi - .62, .62; RI = {}
    def sec(a):
        t = (a - a0) / (a1 - a0); q = max(0, math.sin(math.pi * t)); return .22 + 3.3 * q ** 1.15, .26 + 1.75 * q ** .8
    P = []
    with M.at(ry=.1):
        for k in range(n + 1):
            a = a0 + (a1 - a0) * k / n; d, w = sec(a); c = r - d / 2
            P.append([(math.cos(a) * (c + d / 2 * math.cos(TAU * j / m)), w * math.sin(TAU * j / m), Z + math.sin(a) * (c + d / 2 * math.cos(TAU * j / m))) for j in range(m)])
        M.loft(P, soft('#ddd0b4', '#b3a49a', '#eadfc4'), facet=True)
        with own(M):
            if not far:
                # the quilt lies along the inside and hangs over the edge
                G = [-2.32 + 1.42 * i / 6 for i in range(7)]
                def q(a, v):
                    d, w = sec(a); ri = r - d - .16; y = (.95 - 2.05 * min(v, 1)) * w * .86; lift = .5 * (abs(y) / w) ** 2 if v <= 1 else 0
                    x, z = math.cos(a) * (ri - 0), Z + math.sin(a) * (ri - 0)
                    if v > .8: k = (v - .8) / .9; y = -w * (.8 + .32 * min(1, k * 1.8)) ; x += math.cos(a) * 2.6 * k; z += math.sin(a) * 2.6 * k
                    return Vector((x, y + .1 * math.sin(a * 9) * (v > .8), z))
                VV = [0, .25, .5, .8, 1.15, 1.6]
                for i in range(6):
                    for j in range(5):
                        c = [q(G[i], VV[j]), q(G[i + 1], VV[j]), q(G[i + 1], VV[j + 1]), q(G[i], VV[j + 1])]; nn = (c[1] - c[0]).cross(c[3] - c[0]).normalized() * .09
                        M.hull([p + nn * s for p in c for s in (-1, 1)], QUILT[(i * 2 + j * 3) % 6])
                with M.at(math.cos(-.62) * (r - 2.55), 0, Z + math.sin(-.62) * (r - 2.55), ry=-.75): pillow(M, 2.2, 2.9, 1.15, 'cream', n=6)
            x, z = math.cos(a1) * r, Z + math.sin(a1) * r; M.beam([(x - .05, 0, z - .2), (x - .5, 0, z + .5), (x - 1.25, 0, z + .3), (x - 1.35, 0, z - .5)], .1, 'iron', n=5)
            for sx in ((-3.4, -1.0, 1.2), (3.2, 1.2, 1.3)): M.chunk(sx[0], sx[1], .35, sx[2] * 1.2, sx[2], .55, soft(MO, MOD, MOL), n=9 if far else 18, sq=.85)
        pebble(M, .2, .2, -.4, 4.9, 4.2, 1.1, far=far)
    return doze(M, 'cradle')


def sleeper(far=False):
    """a boat that came for one night. Moss on her deck, her sail for a blanket, and she has begun to flower"""
    M = Model(424); pebble(M, 0, .2, -.35, 7.9, 4.8, 1.75, far=far, n=16)
    with own(M), M.at(0, 0, 1.3, rz=-math.pi / 2, ry=.24, rx=.05):
        H = Hull(13.2, 2.15, 1.5, 1.45, bow=1.15, stern=.35, deck=1.15); H.build(M, top='#7f93a8', mid='#74879c', low='#6d5a56', stripe='#efe2cd', rail='#7d5f56', deckc=(MO, MOL), inner=MOD, N=4 if far else 11, ribs=False, rw=.2)
        M.beam([(0, .9, 1), (.1, .8, 6), (.4, .6, 11.4)], .3, '#8f6f62', n=5 if far else 7, end=.16); M.beam([(0, .7, 3.6), (.1, -5.6, 3.75)], .2, '#8f6f62', n=5)
        # the blanket
        U = [(.2, .9), (-1.2, 1.25), (-2.7, 1.15), (-4.2, 1.35), (-5.3, .85)]
        for s in (-1, 1): M.loft([[(s * (x + .16 * math.sin(2.2 * i + z * 3) * (z > .3)) + .05, y, 3.95 - z * w * 1.25 + o) for x, z, o in ((0, 0, .1), (.55, .22, .06), (1.05, .85, .05), (1.2, 1.25, 0), (1.05, 1.25, 0), (.9, .85, 0), (.45, .24, 0), (0, 0, -.05))] for i, (y, w) in enumerate(U)], lambda i, j: '#eadfc4' if i != 1 else '#c9707f')
        for i, (x, y, z, s) in enumerate(((.95, 4.2, 1.95, .75), (-1.0, 3.0, 1.75, .85), (1.3, 1.4, 1.65, .7), (-1.35, -.6, 1.65, .8), (.2, -5.9, 2.0, .7), (.15, .75, 5.6, .8), (-.05, .7, 7.6, .66), (.3, .68, 9.3, .62))):
            if far and i % 2: continue
            M.chunk(x, y, z, s * 1.1, s, s * (.72 if i < 5 else 1.0), soft(BLO, BLOD, BLOL) if i % 3 == 0 or i == 7 else soft(MO, MOD, MOL), n=10 if far else 18, sq=.9)
        if not far:
            with M.at(.42, .6, 11.3):     # and at the top a nest
                coil(M, .62, .1, .2, '#a4885c', n=8, k=4); M.turned([(-.25, .4), (.15, .62)], 7, '#6e5738')
            blossom(M, [(1.25, 3.0, 2.1, .95), (-1.0, 1.9, 2.0, .85), (1.4, -.6, 1.95, .8)])
    return doze(M, 'sleeper')


def leaf(M, x, y, r, turn, far=False):
    n = 6 if far else 13; R = []
    if far: return M.hull([(x + r * k * math.cos(TAU * j / 8 + turn), y + r * k * math.sin(TAU * j / 8 + turn), z) for j in range(8) for k, z in ((1.05, .5), (.98, .1))], lambda f, i: MO if f.normal.z > .5 else BLO)
    for j in range(n + 1):
        a = turn + .22 + (TAU - .44) * j / n; w = 1 + .04 * math.sin(3 * a)
        R.append([(x + r * w * q * math.cos(a), y + r * w * q * math.sin(a), z) for q, z in ((.06, .36), (.92, .34), (1.0, .52), (1.05, .49), (1.0, .14), (.06, .12))])
    M.loft(R, lambda i, j: (MO, BLOD, BLO, BLOD, MOD, MO)[j] if j else (MO if i % 4 else '#97ac7a'))


def flower(M, x, y, z, s, c=(BLO, BLOL), far=False):
    for w, h, m, k, o in ((1.75, .75, 8, 0, 0), (1.25, 1.35, 6, 1, .3)):
        if far and k: continue
        for j in range(m):
            a = TAU * j / m + o; u, v = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)); p = Vector((x, y, z)); e = Vector((0, 0, 1))
            M.hull([p + u * .15 * s, p + (u * w * .62 + v * .42 + e * h * .42) * s, p + (u * w * .62 - v * .42 + e * h * .42) * s, p + (u * w + e * h) * s, p + (u * w * .55 + e * (h * .3 - .16)) * s], c[k])
    M.chunk(x, y, z + .45 * s, .42 * s, .42 * s, .3 * s, 'ochre', n=10, sq=1)


def lily(far=False):
    """leaves as wide as a deck. One of them has been slept on"""
    M = Model(425)
    for i, (x, y, r, t) in enumerate(((0, 0, 3.7, .6), (6.0, -2.2, 2.7, 2.0), (-5.8, -1.8, 3.0, 3.6), (3.6, 5.4, 3.1, 5.0), (-3.4, 5.8, 2.6, 1.2), (.6, -6.6, 2.8, 4.2), (8.4, 3.0, 2.2, .3), (-8.6, 3.4, 2.4, 5.6))): leaf(M, x, y, r, t, far)
    flower(M, -2.9, -4.9, .25, 1.35, far=far); flower(M, 7.1, .6, .25, 1.0, ('#cdb0d6', '#e2cfe4'), far)
    if not far:
        with M.at(-.1, .2, .8, rz=.35):
            with M.at(-1.65, 0, .1, ry=-.1): pillow(M, 1.25, 2.0, .7, 'cream', n=6, dent=(0, 0, .5, .16))
            for i in range(4):       # the blanket, thrown back
                M.hull([(x, y, z) for x, u in ((-.75 + .72 * i, 0), (-.03 + .72 * i, 1)) for y, z in ((-1.25, -.34), (-1.15, .16), (0, .36 + (.2 if i == 0 and not u else 0)), (1.15, .16), (1.25, -.34))], QUILT[(i * 2) % 6])
        for q in (0, .42):
            with M.at(2.3 + q, -2.1 + q * .5, .5, rz=.5): M.hull([(x, y, z) for x in (-.17, .17) for y, z in ((-.4, -.1), (.35, -.1), (.35, .02), (-.05, .02), (-.1, .22), (-.36, .14))], 'red')
    return M.finish('lily', shade=.45, reach=1.0, rays=56, wet=None, rise=(.92, 1.06))


def stack(far=False):
    """round stones, one on the other, by somebody with patience. He has gone for the next one: the ladder is still there"""
    M = Model(426); L = [(0, .3, .7, 4.7, 4.2, 2.2, 0), (.35, .1, 3.75, 3.7, 3.3, 1.35, .5), (-.35, .2, 5.95, 2.75, 2.6, 1.15, 1.1), (.3, .0, 7.85, 2.0, 1.85, .98, .2), (.02, .1, 9.42, 1.25, 1.15, .72, .9)]
    for i, (x, y, z, a, b, h, t) in enumerate(L):
        with M.at(x, y, z, ry=(.03, -.06, .07, -.08, .1)[i]): pebble(M, 0, 0, 0, a, b, h, soft('#c3bcc9', '#8f86a0', '#d3cbd3') if i in (1, 3) else None, far=far, turn=t)
    pebble(M, 5.3, -1.6, .1, 1.9, 1.7, 1.0, far=far, turn=.6)
    with own(M):
        M.chunk(5.2, -1.5, 1.35, .72, .66, .42, soft(SL, SLD, SLL), n=9 if far else 22, sq=.95)
        if not far:
            coil(M, .74, 1.36, .07, 'rope', n=9, k=4, y=0) if False else None
            ladder(M, (-1.2, -5.0, -.6), (-.75, -2.2, 8.0), .5, c=('#8f6f62', '#a5836f')); M.chunk(-2.4, -3.1, 1.6, 1.0, .8, .42, soft(MO, MOD, MOL), n=16, sq=.85); M.chunk(2.3, .9, 4.95, .9, .8, .32, soft(MO, MOD, MOL), n=14, sq=.85)
    return doze(M, 'stack')


# ------------------------------------------------------------------ the Frozen Reach: a post, and a black rock
def raven(M, x, y, z, rz=0, s=1.0):
    """big, hunched, and it has seen you. Looks to -y"""
    B, D = '#2f323e', '#23252e'
    with M.at(x, y, z, rz=rz, s=s):
        M.hull([(sx * w, yy, zz) for sx in (-1, 1) for w, yy, zz in ((.26, -.36, .62), (.36, -.1, .8), (.32, .3, .5), (.14, .75, .16), (.22, -.12, .22), (.1, -.34, .4))], B, plane=.08)
        for q in (-1, 1): M.hull([(q * .3, -.16, .84), (q * .42, .1, .62), (q * .4, .36, .34), (q * .16, 1.0, .1), (q * .2, .3, .72), (q * .3, .1, .3)], D)
        M.hull([(sx * w, yy, zz) for sx in (-1, 1) for w, yy, zz in ((.06, .6, .22), (.16, 1.3, -.02), (.14, 1.32, -.1), (.07, .6, .08))], D)
        M.chunk(0, -.2, .84, .24, .26, .24, B, n=14, sq=.9); M.chunk(0, -.3, 1.04, .27, .3, .26, B, n=20, sq=.9); M.hull([(-.1, -.54, 1.1), (.1, -.54, 1.1), (-.1, -.54, .94), (.1, -.54, .94), (0, -.8, 1.06), (0, -1.02, .92)], '#56545c')
        for q in (-1, 1): M.chunk(q * .23, -.44, 1.1, .045, .05, .05, '#d9a640', n=7, sq=1); M.beam([(q * .13, -.02, .26), (q * .14, -.04, -.02)], .055, '#4a4850', n=4)


def icefoot(f, i): return SNOW if f.normal.z > .6 else PALE if f.normal.z > -.1 else BLUE


def post(far=False):
    """three arms, three ways; the raven has its own opinion. In winter somebody gave it a scarf"""
    M = Model(440)
    for x, y, r, h, t in ((1.5, -.9, 1.5, 1.6, .2), (-1.5, -.5, 1.5, 1.1, .7), (.1, 1.6, 1.6, 1.8, .4)) if not far else ((.7, -.3, 2.0, 1.3, .2), (-1.0, .3, 1.8, 1.1, .7)): block(M, x, y, -2.2, 2.2 + h, r, r * .9, icefoot, 6, .66, (-.1 * x, -.1 * y), t, 0 if far else EDGE * .8, (.1, -.1))
    with own(M), M.at(ry=.05, rx=-.03):
        M.beam([(0, 0, -2), (0, 0, 4), (.12, 0, 9.0)], .44, '#6b5344', n=5 if far else 8, end=.3)
        def arm(z, a, l, c, tilt):
            with M.at(.05, 0, z, rz=a), M.at(0, -.4, 0, ry=tilt):
                M.hull([(x, y, q) for y in (-.12, .12) for x, q in ((-1.0, -.42), (-1.12, .36), (l, .46), (l, -.46))], c, plane=0 if far else .1); M.hull([(x, y, q) for y in (-.13, .13) for x, q in ((l - .12, .86), (l - .12, -.86), (l + 1.15, .02))], c, plane=0 if far else .1)
                if not far: M.chunk(0, -.16, 0, .13, .08, .13, 'iron', n=8, sq=1); M.hull([(x, y, q) for y in (-.16, .2) for x, q in ((-.9, .36), (l * .8, .44), (l * .5, .66), (-.5, .58))], SNOW)
        arm(7.7, .3, 2.4, '#a3876a', -.06); arm(6.2, 2.75, 2.2, 'red', .08); arm(4.75, -.5, 2.0, '#8a6f58', .03)
        if not far:
            for z, w in ((3.2, .2), (3.52, .2)): coil(M, .56, z, w, 'redD' if z < 3.4 else 'red', n=9, k=6)
            M.loft([[(x + .1 * q, -.62 - .1 * math.sin(q), z) for x, z in ((-.24, 3.3 - .5 * q), (.24, 3.3 - .5 * q))] + [(x + .1 * q, -.48 - .1 * math.sin(q), z) for x, z in ((.24, 3.3 - .5 * q), (-.24, 3.3 - .5 * q))] for q in range(5)], lambda i, j: 'cream' if i == 2 else 'red')
        M.turned([(8.8, .4), (8.95, .56), (9.2, .56), (9.35, .3)], 6 if far else 9, SNOW)
        raven(M, .1, .05, 9.3, .55, 1.75) if not far else M.hull([(x, y, z) for x, y, z in ((-.4, 0, 10), (.5, 0, 10), (.1, 1.5, 9.5), (.1, -.6, 11.3), (0, .2, 11.6), (.1, -1.5, 11), (0, 0, 9.4))], '#2f323e')
    return M.finish('post', shade=.5, reach=1.3, rays=64, wet=(-.2, .25), rise=(.88, 1.08))


def skerry(far=False):
    """black rock under a hat of snow. It makes a slide right into the sea, and somebody has left the sledge at the top. The seals have ideas"""
    M = Model(441); BLK, BLT, BLD = '#3f424d', '#565a66', '#30323c'; e = 0 if far else EDGE
    c = lambda f, i: BLT if f.normal.z > .5 else BLK if f.normal.z > -.05 else BLD
    block(M, 1.6, .9, -3, 10.6, 5.2, 4.9, c, 7, .62, (.5, .2), .2, e, (.12, .06)); block(M, -3.4, 1.6, -3, 7.6, 3.9, 3.9, c, 6, .66, (.2, 0), .5, e, (.2, .05)); block(M, 5.6, -1.2, -3, 5.8, 2.6, 2.7, c, 6, .62, turn=.1, plane=e, slope=(-.2, .1))
    if not far: block(M, -5.6, -2.6, -3, 4.2, 2.0, 1.9, c, 5, .6, turn=.7, plane=e); block(M, 3.0, 5.2, -3, 5.6, 2.6, 2.0, c, 5, .6, turn=.4, plane=e)
    with own(M):
        # the hats
        block(M, 2.2, 1.1, 7.0, 1.55, 3.7, 3.45, SNOW, 6 if far else 9, .72, (.1, 0), .2, e, (.12, .05), jit=.05); block(M, -3.1, 1.7, 4.0, 1.1, 2.9, 2.9, SNOW, 6 if far else 8, .7, turn=.5, plane=e, slope=(.16, .04), jit=.05)
        # the slide
        R = [[(x + dx * w, y, z + dz) for dx, dz in ((-1, .5), (-.62, .14), (.62, .14), (1, .5), (1.1, -1.0), (-1.1, -1.0))] for x, y, z, w in ((1.5, -.4, 8.1, 1.5), (1.0, -2.0, 7.6, 1.5), (.2, -3.7, 5.2, 1.55), (-.5, -5.0, 2.9, 1.7), (-1.0, -6.4, 1.2, 1.9), (-1.2, -7.8, .5, 2.0))]
        M.loft(R, lambda i, j: '#dfe9ea' if j == 1 else SNOW, plane=e * .6, crisp=.5)
        block(M, -1.2, -7.6, -1.2, 1.75, 3.2, 1.9, icefoot, 7, .94, plane=e, jit=.06); block(M, 5.6, -5.0, -1.0, 1.6, 2.4, 1.8, icefoot, 6, .94, turn=.3, plane=e, jit=.06)
        if far: return M.finish('skerry', shade=.5, reach=1.6, rays=48, wet=(-.1, .5), rise=(.88, 1.1))
        with M.at(1.45, -.95, 8.35, rx=.22, rz=-.1, s=1.35):       # a red sledge
            for q in (-1, 1): M.beam([(q * .42, 1.0, .1), (q * .42, -.85, .1), (q * .42, -1.25, .3), (q * .42, -1.2, .62)], .085, 'woodL', n=5); M.beam([(q * .42, .6, .1), (q * .42, .6, .45)], .07, 'woodL', n=4); M.beam([(q * .42, -.5, .1), (q * .42, -.5, .45)], .07, 'woodL', n=4)
            for q in (-.34, 0, .34): 
                with M.at(q, 0, .5): M.box(.3, 2.1, .1, 'red', plane=.03)
            M.beam([(-.42, -1.2, .6), (.42, -1.2, .6)], .075, 'woodL', n=4)
        for x, y, rz, s in ((-2.4, -7.7, 2.5, 1.25), (5.5, -5.1, -.5, 1.15)):
            with M.at(x, y, .56, rz=rz, s=s): sealon(M)
    return M.finish('skerry', shade=.52, reach=1.6, rays=64, wet=(-.1, .5), rise=(.88, 1.1))


EM = dict(shard=shard, islet=islet, pillar=fire_pillar, tripod=fire_tripod, hand=hand, helm=helm, pumice=pumice)
DZ = dict(pillows=pillows, gate=gate, isle=isle, cradle=cradle, sleeper=sleeper, lily=lily, stack=stack)
FR_ = dict(post=post, skerry=skerry)
ALL = {**{'ember ' + k: f for k, f in EM.items()}, **{'doze ' + k: f for k, f in DZ.items()}, **{'frost ' + k: f for k, f in FR_.items()}}
MODELS = {**{k: ('prop', f, 0) for k, f in ALL.items()}, 'ember islet glow': ('crowd', islet_glow, 0), 'ember helm glow': ('crowd', helm_glow, 0)}
FARS = {k: (lambda f=f: f(True)) for k, f in ALL.items()}
LEVELS = {k: (-.6, 0, .6) for k in ALL}
LEVELS.update({k: None for k in ('ember islet glow', 'ember helm glow', 'ember pumice', 'doze lily', 'doze gate')})
