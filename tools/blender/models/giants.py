"""Stage 8, third part: the one big thing of each smaller island of the Drowned Spires and the Murk (js/islands/sunk-isles.js, murk-isles.js say where). giants2.py: the Sleeping Sea and the Witch Waters. giants3.py: Ember and Frost.
Real size, front to -y (the game: +z). What follows the ground is shaped on what tests/measure.js wrote down about it (tools/blender/isles.json): move an island, measure again.
The rule he gave with it: not stiff. What is carved sits, leans, sleeps; what is built has sagged; nothing stands to attention."""
import json, pathlib
from capitals2 import *
from capitals import P_
from wonders import digit
from ships import gull

ISLES = json.loads((pathlib.Path(__file__).parent.parent / 'isles.json').read_text())


def hsh(a, b): s = math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - math.floor(s)


class Isle:
    """the island as its own code sees it: a, r from the middle, a from the landing. P(a, r, y): that place in a model that stands in the middle, its front to the landing"""
    def __init__(s, name): s.__dict__.update(ISLES[name])
    def ra(s, a): q = ((a + s.thc) / TAU % 1) * 180; i = int(q); f = q - i; return s.rA[i % 180] * (1 - f) + s.rA[(i + 1) % 180] * f
    def ground(s, a, r):
        x, z = r * math.cos(a + s.thc) / 2 + s.n, r * math.sin(a + s.thc) / 2 + s.n; w = 2 * s.n + 1; i, j = int(max(0, min(w - 2, x))), int(max(0, min(w - 2, z))); f, g = min(1, max(0, x - i)), min(1, max(0, z - j)); t = lambda i, j: s.top[j * w + i]
        return (t(i, j) * (1 - f) + t(i + 1, j) * f) * (1 - g) + (t(i, j + 1) * (1 - f) + t(i + 1, j + 1) * f) * g
    def P(s, a, r, y): return Vector((-r * math.sin(a), -r * math.cos(a), y))
    def jetty(s, a, r, m):
        J = s.jet
        if not J: return False
        b = a + s.thc - J['ja']; al, sd = r * math.cos(b), abs(r * math.sin(b)); return J['r0j'] - 8 < al < J['r0j'] + J['jl'] + 18 and sd < m


def lit3(P, c): sea_homes.G.append(([Vector(p) for p in P], c))
def shade3(top, mid, low): return lambda f, i: top if f.normal.z > .45 else mid if f.normal.z > -.2 else low


# ================================================================== Basilica Shoal: the dome
def seadome():
    """the water came up to its shoulders and stayed. A choir of seals sings where the choir was; a rope hangs from the hole in the roof"""
    M = Model(1901); N = 20; r, D, H = 26.04, 26.5, 22.4
    with M.at(rx=.035, ry=-.02):
        for i in range(N):
            hw = D * math.sin(math.pi / N)
            with out(M, TAU * (i + .5) / N, D * math.cos(math.pi / N), 0):
                archwall(M, 2 * hw, -4, 11.2, 1.7, hw * 1.3, 12.8, (ST_, SD_, '#cfc9ba')[i % 3], m=5, y=.8, plane=.2); poly(M, [(-hw * .75, -4), (hw * .75, -4), (hw * .75, 9), (-hw * .75, 9)], 1.5, 1.7, '#27484c')
                if i % 3 == 0: lite(M, [(x * .97, 1.45, z - 4) for x, z in arch(hw * 1.25, 12.2, 5)], '#1f6a68' if i % 2 else '#3a8a7e')
            with out(M, TAU * i / N, D * 1.012, 0): M.loft([[(x * q, y * q, z) for x, y in ((-1, -1), (1, -1), (1.1, .6), (-1.1, .6))] for z, q in ((-4, 1.35), (1.2, 1.25), (1.6, .95), (9.8, .85), (10.3, 1.25), (11.2, 1.25))], SL if i % 3 else '#a8b08c', plane=.14)
        M.turned([(11.0, D * 1.0), (11.3, D * 1.06), (12.0, D * 1.075), (12.7, D * 1.05), (12.8, D * .97)], 40, SL, plane=.22, turn=TAU / 80)
        # the copper: broad sheets, bent by every winter; some have gone
        n, m = 40, 9; gone = {(6, 31), (6, 32), (7, 31), (7, 32), (5, 12), (4, 24), (6, 5)}
        Q = lambda k, j: (lambda a, w: Vector((math.sin(TAU * j / n) * math.cos(a) * r * w, -math.cos(TAU * j / n) * math.cos(a) * r * w, 12.5 + math.sin(a) * H * w)))(k / m * 1.36, 1 + .012 * math.sin(j * 2.6 + k * 1.7) + .008 * math.sin(j * 5.1))
        for k in range(m):
            for j in range(0, n, 2 if k < 7 else 4):
                st = 2 if k < 7 else 4
                if any((k, j + q) in gone for q in range(st)): continue
                cs = Q(k + .5, j + st / 2); o = Vector((cs.x, cs.y, (cs.z - 12.5) * 1.15)).normalized(); C_ = [Q(k, j + q) for q in range(0, st + 1, st // 2)] + [Q(k + 1.02, j + q) for q in range(st, -1, -(st // 2))]
                M.loft([[p - o * .5 for p in C_], [p + o * (.22 if i in (0, 1, 2) else .02) for i, p in enumerate(C_)]], ('#74b8a2', '#8accb6', '#63a690', '#80c0a8', '#6cae9a')[(j // 2 * 3 + k * 2) % 5], 1.12 - .02 * ((j + k) % 3), plane=.14, crisp=.5)
        M.turned([(12.4, r * .93), (12.4 + H * .55, r * .78), (12.4 + H * .9, r * .36), (12.4 + H * .97, 5)], 16, '#2c3a40', caps=False)
        for j in range(0, n, 4):
            M.beam([(Q(q, j).x * 1.008, Q(q, j).y * 1.008, Q(q, j).z + .25) for q in range(m + 1)], .55, SL if j % 8 else '#c9c2a4', n=5, end=.38)
        # weed and moss climb it from the sunny side, like somebody pulling up a blanket
        for g in range(7):
            L = []; a0 = TAU * g / 7 + .5 * math.sin(g * 2.3)
            for k in range(9 + 3 * (g % 3)):
                y = max(0, k * .62 - 1.6); d = (.5 * math.sin(k * 2.4 + g) * (1 - .1 * k)) if k > 2 else (k - 1) * .3; p = Q(min(7, y), (a0 + d * .42) / TAU * n); q = 2.7 - .15 * k; L.append((p.x, p.y, p.z - .2, q, .5))
            crown(M, L, 170, k=1.4, col=('#7f9858', '#8fa463', '#6f8a4c')[g % 3], res=50)
        # the lantern has started to lean, and the angel on it has lost a wing: she flies on the other
        t = 12.5 + math.sin(1.36) * H
        with M.at(.3, -.2, t - .4, rx=.05, ry=-.07):
            M.turned([(-.6, 4.8), (.3, 5.1), (1.0, 5.0), (1.1, 4.0)], 12, SL, plane=.16)
            for k in range(8): a = TAU * k / 8; M.loft([[(3.7 * math.cos(a) + q * math.cos(b), 3.7 * math.sin(a) + q * math.sin(b), z) for b in [TAU * i / 6 for i in range(6)]] for z, q in ((.9, .7), (1.3, .44), (6.4, .38), (6.9, .66))], ST_)
            M.turned([(6.8, 4.4), (7.0, 4.8), (7.7, 4.7), (8.8, 3.7), (10.0, 2.0), (11.0, .8)], 12, COP_, crisp=9); lit3([M.M @ Vector((1.6 * math.cos(TAU * k / 8), 1.6 * math.sin(TAU * k / 8), 2.0)) for k in range(8)], '#ffe2a0')
            S = Skin(.35, sym=False); S.limb([(0, 0, 11.0, .75), (.2, -.1, 12.6, .85), (.1, -.3, 14.0, .78), (0, -.5, 15.0, .5)]); S.ball(0, -.75, 15.9, .62, .62, .7); S.limb([(.5, -.4, 14.6, .32), (1.6, -1.0, 15.6, .26), (2.2, -1.4, 17.2, .18)]); S.limb([(-.5, -.4, 14.5, .32), (-1.4, -.6, 13.6, .25), (-1.9, -1.4, 13.2, .18)]); S.limb([(.2, .1, 11.4, .8), (.5, .9, 11.0, .3)])
            S.put(M, 420, GLD, res=56)
            for k in range(5): lock(M, [(.35, .3, 14.6 - .3 * k), (1.5 + .3 * k, 1.5, 15.9 - .7 * k), (3.4 - .1 * k, 2.6, 16.6 - 1.2 * k)], (.3, .42, .04), GLD, 5, flat=.35)
            lock(M, [(-.35, .3, 14.6), (-1.0, .9, 14.9), (-1.2, 1.1, 14.6)], (.3, .3, .1), GLD, 5)
        # who is at home: a rope down through the hole, a bit of light, washing on a rib
        p = Q(6.6, 32); lit3([p * .985 + Vector((x, y, z)) for x, y, z in ((-1.4, 0, -.9), (1.4, 0, -.9), (1.2, .4, 1.1), (-1.2, .4, 1.1))], '#ffcf7a')
    return done(M, 3.0, .55, (.86, 1.08), [(-4, '#4a5a4c', .7), (1.4, '#7f8a72', .5), (3.4, ST_, 0)], rays=40)


# ================================================================== Porta Muta: the Silent Gate
def hush_lady(M, x, y, z, s, side):
    """she has heard you coming. A finger to her lips"""
    with M.at(x, y, z, s=s, rz=side * -.16):
        S = Skin(.5, sym=False); S.limb([(-side * .25, .2, 0, 1.75), (side * .1, .1, 3.4, 1.35), (side * .28, 0, 6.0, 1.3), (side * .1, -.1, 8.0, 1.25)], flat=((0, 1, 0), 1.2)); S.ball(side * .05, -.1, 8.7, 1.75, 1.05, .8)
        S.ball(-side * .12, -.45, 10.5, .82, .86, 1.0, k=.25); S.ball(-side * .1, .0, 10.7, 1.12, 1.05, 1.28, k=.2); S.ball(-side * .12, -1.35, 10.35, .7, .62, .86, k=.2, cut=True); S.ball(-side * .12, -.62, 10.4, .66, .6, .86, k=.12)
        S.limb([(side * 1.5, -.1, 8.5, .56), (side * 1.9, -.7, 6.6, .5), (side * .5, -1.65, 7.7, .36), (side * .05, -1.55, 9.0, .28)], k=.3); S.limb([(side * .05, -1.6, 9.0, .22), (-side * .08, -1.55, 10.05, .13)], k=.1)
        S.limb([(-side * 1.4, 0, 8.4, .56), (-side * 1.9, -.5, 6.2, .5), (-side * 1.1, -1.35, 4.9, .4), (-side * .3, -1.5, 4.7, .3)], k=.3); S.limb([(-side * .1, -.55, 11.55, .5), (-side * .2, .5, 10.6, .7), (-side * .5, .9, 8.0, .8)], k=.5)
        S.put(M, 1050, SL, [('#cfc8ba', lambda p: 1.2 - p[:, 2] + .3 * np.sin(p[:, 0] * 3))], res=90)
        for k in range(7): a = -2.6 + .72 * k; lock(M, [(side * .1 + 1.2 * math.cos(a), 1.0 * math.sin(a), 6.2), (1.45 * math.cos(a + .1), 1.25 * math.sin(a + .1), 3.2), (-side * .2 + 1.95 * math.cos(a + .2), .2 + 1.6 * math.sin(a + .2), -.1)], (.16, .34, .46), SD_ if k % 2 else SL, 5)


def gate():
    """nobody has said a word under it for four hundred years. Its one eye is shut"""
    M = Model(1902); s_ = 17
    n = 15; oR, iR = 17.6, 12.5; zc = 22.5
    for q in (-1, 1):
        M.loft([[(q * s_ + x * w, y * d, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, w, d in ((-6, 6.6, 6.7), (1.0, 6.2, 6.3), (1.5, 6.0, 6.0), (2.2, 5.9, 5.8))], lambda i, j: ('#7f8a72', '#a8b08c', SL)[i], plane=.34)
        M.loft([[(q * s_ + x * w - q * lean, y * d, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, w, d, lean in ((2.1, 5.3, 5.1, 0), (3.6, 5.0, 4.8, 0), (12, 4.7, 4.5, .0), (22, 4.55, 4.3, .1))], ST_, plane=.4, crisp=.05)
        M.loft([[(q * s_ + x * w, y * d, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, w, d in ((21.4, 4.6, 4.4), (22.0, 5.5, 5.2), (23.0, 5.5, 5.2), (23.1, 4.6, 4.4))], SL, plane=.24)
        for z, k in ((7.0, 0), (11.5, 1), (16.5, 0)):
            for y in (-1, 1): M.hull([(q * s_ + (a + .9 * k) * q * 4.2 / 3, y * (4.5 + b), z + c) for a in (1.2, 3.2) for b in (0, .32) for c in (-.9, .9)], SD_, plane=.12)
    # the arch itself: long stones that lean on one another, the middle one has come down a hand
    for k in range(n):
        a0, a1 = math.pi * k / n, math.pi * (k + .975) / n; dz = -.7 if k == n // 2 else .12 * math.sin(k * 2.7); o = oR + .7 * (k % 2)
        M.hull([(-r * math.cos(a), y, zc + dz + r * math.sin(a)) for r in (iR - (.5 if k == n // 2 else 0), o) for a in (a0, a1) for y in (-4.9, 4.9)], SL if k % 2 else ST_, plane=.34)
    for q in (-1, 1): M.loft([[(q * x, y, z) for x, z in ((22, 22.8), (22, 39.4), (3.5, 40.2), (7.6, 38.4), (12.6, 34.8), (16.2, 29.8), (17.6, 22.8))] for y in (-4.4, 4.4)], ST_, plane=.4)
    M.hull([(x, y, z) for x in (-23.2, 23.2) for y in (-5.4, 5.4) for z in (39.6, 40.7)], SL, plane=.24)
    for k in range(-7, 8):
        for y in (-5.6, 5.6): M.hull([(k * 3.05 + a, y + b, z) for a in (-.5, .5) for b in (-.3, .3) for z in (38.6, 39.7)], SD_, plane=.1)
    # the gable: a sleeping eye, tears of gold, birds' nests where the lashes were
    M.loft([[(x, y, z) for x, z in ((-11.4, 40.6), (11.4, 40.6), (7.4, 45.2), (2.6, 49.8), (0, 51.2), (-2.6, 49.8), (-7.4, 45.2))] for y in (-4.4, 4.4)], SL, plane=.36)
    for q in (-1, 1):
        for i in range(4): f = lambda u: (q * 12.2 * (1 - u) ** .93, 40.6 + 11.0 * u ** .93); a, b = f(i / 4), f(min(1, (i + 1) / 4 + .02)); M.hull([(x, y, z + d) for y in (-5.4, 5.4) for x, z in (a, b) for d in (0, .7)], TIL if i % 2 else '#c0634a', plane=.16)
    for y in (-1, 1):
        S = Skin(.6); S.ball(0, y * 4.2, 45.0, 4.3, 1.5, 2.1); S.put(M, 150, SD_, res=36)
        E = [Vector((x, y * (5.95 - .035 * x * x), 44.6 - 1.45 * math.cos(x / 4.3 * 1.57))) for x in (-4.6, -3.2, -1.6, 0, 1.6, 3.2, 4.6)]; M.beam(E, .27, GLD, n=5)
        for i in range(7): p = E[i]; d = p.x / 4.6; lock(M, [p, p + Vector((d * .9, y * .5, -.9)), p + Vector((d * 1.7, y * .55, -1.4))], (.2, .15, .02), GLD, 4)
        for k, l in ((-1, 2.2), (2, 3.6)): p = E[3 + k]; M.beam([p + Vector((0, y * .1, -.2)), p + Vector((.1, 0, -l))], .12, GLD, n=4, end=.24)
    for q in (-1, 1):
        for y in (-1, 1):
            with M.at(rz=0 if y < 0 else math.pi): x = q * s_ * (1 if y < 0 else -1); hush_lady(M, x, -6.0, 2.2, 1.12, 1 if x < 0 else -1)
    # ivy that came over the shoulder; a gull that does as she likes
    for k in range(20): t = k / 19; M.chunk(-22.0 + 9 * t ** 2 + .8 * math.sin(k * 2.2), -4.5 - .3 * math.sin(k), 41 - 20 * (1 - t) ** 1.3 * (.6 + .4 * (k % 2)), 1.3, .55, 1.1, ('#6f8a4c', '#7f9858', '#5d7844')[k % 3], n=9, sq=.95)
    gull(M, 9.0, -4.8, 40.7, rz=.5, s=2.6)
    return done(M, 2.8, .55, (.86, 1.08), [(-6, '#46564a', .8), (1.2, '#7f8a72', .5), (3.2, ST_, 0)], rays=40)


# ================================================================== Saltgate: a hill that is a rooftop
RL, RW, RHI, RE0 = 44 * .72, 44 * .66, 25, 2.0


def rooftop():
    """the ridge has sat down in the middle, like an old horse. They live on it as if it were a hill"""
    M = Model(1903); nz, nx = 9, 11; yz = lambda z: RHI + (RE0 - RHI) * min(1, abs(z) / RW) ** .88; X = lambda t, q: (2 * t - 1) * (RL * .72 + RL * .28 * q)
    dip = lambda x: .8 * (abs(x) / (RL * .8)) ** 2 - .35 - .3 * math.sin(x * .35)
    for s in (-1, 1):
        for k in range(nz):
            for i in range(nx):
                z0, z1 = k / nz * RW, (k + 1) / nz * RW; h = hsh(i * 3 + s, k * 5)
                if h < .035 and 1 < k < 8: continue
                w = lambda t, q, z, d: Vector((X(t, q), -s * z, yz(z) + dip(X(t, q)) * (1 - q) + d)); u0, u1 = (i + (.5 * (k % 2) if i else 0)) / nx, min(1, (i + 1 + .5 * (k % 2)) / nx); lift = .16 + .22 * hsh(i, k + s)
                a, b, c, d = w(u0, k / nz, z0, .1), w(u1, k / nz, z0, .1), w(u1, (k + 1.12) / nz, z1 + .4, lift + .24), w(u0, (k + 1.12) / nz, z1 + .4, lift + .1)
                M.hull([a, b, c, d] + [p - Vector((0, 0, .75)) for p in (a, b, c, d)], '#7f8f56' if k == nz - 1 and h < .6 else '#8a9a62' if h > .93 else ('#cf7355', '#dc8867', '#bd6146', '#d67d5c', '#e09673')[(i * 5 + k * 3 + (s > 0) + (h > .5)) % 5], 1.1, plane=.17)
        # the rafters under what has gone
        M.loft([[Vector((X(t, q), -s * q * RW, yz(q * RW) + dip(X(t, q)) * (1 - q) - .75)) for t in (0, .5, 1)] + [Vector((X(t, q), -s * q * RW, yz(q * RW) - 1.6)) for t in (1, .5, 0)] for q in (0, .25, .5, .75, 1)], '#4a3a34')
    M.beam([(x, 0, RHI + dip(x) + .25) for x in [RL * .74 * (k / 5 - 1) for k in range(11)]], .95, TILD, n=6)
    for s in (-1, 1):
        # the gable ends, with a round window as big as a house in each
        P = [(q * k / 6 * RW, yz(k / 6 * RW)) for q, K_ in ((1, range(6, -1, -1)), (-1, range(1, 7))) for k in K_]; f = lambda y, z, o: Vector((s * (RL * .72 + RL * .28 * min(1, abs(y) / RW) - .5 + o), y, z - .7))
        M.loft([[f(y, z, o) for y, z in P] + [f(-RW, -4, o), f(RW, -4, o)] for o in ((0, .9) if s > 0 else (.0, -.9))], ST_, plane=.2)
        with M.at(s * RL * .735, 0, 9.0, rz=s * math.pi / 2):
            n = 16; R_ = lambda r, y: [(r * math.cos(TAU * j / n), y, 4.8 + r * math.sin(TAU * j / n)) for j in range(n)]; M.loft([R_(3.9, .4), R_(4.7, .4), R_(4.7, -.9), R_(3.9, -.9)], SL, plane=.2, caps=False); M.loft([R_(3.95, 0), R_(3.95, .4)], '#33404a')
            for j in range(8): a, b = TAU * j / 8, TAU * (j + 1) / 8; lite(M, [(r * math.cos(q), -.12, 4.8 + r * math.sin(q)) for r, q in ((.9, a + .08), (.9, b - .08), (3.7, b - .05), (3.7, a + .05))], ('#ffcf7a', '#f0a24a', '#7fc0b8', '#ffe2a0')[j % 4]); rod(M, (.7 * math.cos(a), -.2, 4.8 + .7 * math.sin(a)), (3.9 * math.cos(a), -.2, 4.8 + 3.9 * math.sin(a)), .18, SD_, n=4)
            M.beam([(-3.4, -.4, -4), (-3.2, -.5, -1), (0, -.55, .1), (3.2, -.5, -1), (3.4, -.4, -4)], .5, SL, n=5)
        rod(M, (s * RL * .72, 0, RHI - .2), (s * RL * .735, 0, RHI + 4.4), .17, '#5a4a40', n=5)
        with M.at(s * RL * .735, 0, RHI + 4.2, rz=.7 * s): M.hull([(x, y, z) for y in (-.09, .09) for x, z in ((-2.2, .1), (.9, 1.0), (2.3, .1), (.9, -.7))], GLD); M.chunk(0, 0, -1.4, .45, .45, .45, GLD, n=11, sq=1)
    # chimneys as big as towers, each with its own idea of upright, storks on one
    for q, (x, z, h2, t) in enumerate(((-RL * .42, 5, 11, .05), (RL * .36, -6, 13, -.06), (RL * .52, 7, 9, .08))):
        with M.at(x, -z, yz(z) - 3, ry=t, rx=-t * .6):
            M.loft([[(a * w, b * d, h) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for h, w, d in ((0, 1.95, 1.65), (h2 * .5, 1.7, 1.42), (h2 * .52, 1.6, 1.32), (h2 - .1, 1.5, 1.25), (h2 + .1, 2.05, 1.75), (h2 + .9, 2.05, 1.75), (h2 + 1.0, 1.5, 1.2))], lambda i, j: SL if i > 2 else (SD_, ST_)[i % 2], plane=.16)
            for u in (-.75, .8): M.loft([[(u + r * math.cos(TAU * j / 8), r * math.sin(TAU * j / 8), h) for j in range(8)] for h, r in ((h2 + .9, .66), (h2 + 1.7, .56), (h2 + 2.6 + .3 * u, .5), (h2 + 2.7 + .3 * u, .68), (h2 + 3.0 + .3 * u, .62))], TIL)
            if q == 1: coil(M, 1.3, h2 + 3.2, .3, '#8a6f4a', n=10, k=4); coil(M, 1.4, h2 + 3.6, .26, '#a4885c', n=9, k=4); gull(M, 0, 0, h2 + 3.5, rz=.8, s=3.2)
    return done(M, 2.8, .55, (.86, 1.08), rays=40)


# ================================================================== Low Belfry: a town that moved upstairs
def belfry_():
    """one tower as wide as a square. The tide took the street, so the street went up"""
    M = Model(1904); b, h = 10.5, 40; WD = ('#a47c58', '#8d6a50', '#b58a62', '#97715a')
    with M.at(ry=.03, rx=.02):
        shaft(M, [(-5, b * 1.12), (1.4, b * 1.09), (2.0, b * 1.05), (h * .5, b * 1.02), (h, b)], 4, ST_, plane=.6); wz = lambda z: b * (1 + .05 * (1 - z / h))
        for z in (13.2, 23.6, 34.6): ledge(M, z, wz(z), h=.7, o=.4, c=SL)
        for k in range(4):
            with M.at(rz=k * math.pi / 2):
                for s in (-1, 1): M.hull([(s * wz(z) * .93 + a, -wz(z) - .3 + c, z) for z in (2, h) for a in (-1.1, 1.1) for c in (-.2, .7)], SL, plane=.2)
                for i, (z, hh) in enumerate(((3.0, 7.4), (15.6, 5.6), (26.2, 5.6))):
                    for x in ((-4.6, 0, 4.6) if i else ((-5.2, 5.2) if k == 0 else (-4.6, 0, 4.6))):
                        with M.at(x, -wz(z) - .03, z): awin(M, 2.1, hh, (i * 3 + k + round(x)) % 4 != 1, 5)
                if k == 0:
                    with M.at(0, -wz(1) - .05, 1.3): arch_door(M, 4.2, 7.4, SL, '#7a4a3a', m=6)
                for j in range(3 + k % 2): x, z = -8 + 5.3 * j + k, 9.4 + 12.7 * ((j * 7 + k) % 3) + 2 * (j % 2); M.hull([(x + p, -wz(z) - q, z + r) for p in (-1.3, 1.3) for q in (-.2, .28) for r in (-.55, .55)], SD_, plane=.1)
                # galleries of any wood they could get, on struts, no two boards the same length
                for q, (y, o) in enumerate(((14.5, 4.4), (25, 3.8), (36, 4.2))):
                    w = wz(y); r = w + o; n = 10; sag = lambda u: -.28 * math.cos(u * 3.1 / r) + .16 * math.sin(u * .9 + k + q)
                    for j in range(n):
                        u0 = -r + 2 * r * j / n; u1 = u0 + 2 * r / n - .12; oo = o + .5 * (hsh(j + k * 9, q) - .5); zz = y + sag(u0)
                        M.hull([(u, -w - e, zz + d) for u in (u0, u1) for e in (-.1, oo) for d in (-.36, 0)], WD[(j * 3 + k + q) % 4], plane=.07)
                        if j % 2 == 0:
                            M.beam([(u0 + .6, -w + .1, y - 4.4), (u0 + .55, -w - o * .55, y - 2.6), (u0 + .5, -w - o * .86, zz - .3)], .24, WD[1], n=5); rod(M, (u0 + .2, -w - o + .1, zz), (u0 + .2 + .12 * math.sin(j), -w - o + .05, zz + 1.45), .11, WD[2], n=4)
                    M.beam([(-r + 2 * r * j / 8, -w - o + .08, y + 1.35 + sag(-r + 2 * r * j / 8)) for j in range(9)], .1, WD[0], n=4)
                    if (k + q) % 2:
                        for j in range(5): x = -6 + 2.6 * j + q; M.chunk(x, -w - o + .5, y + .55, .5, .42, .5, '#b1553c', n=9, sq=.8); M.chunk(x, -w - o + .5, y + 1.2, .6, .5, .5, ('#6f8a4c', '#d9566a', '#7f9858')[j % 3], n=9, sq=1)
        ledge(M, h + .2, b, h=1.2, o=1.0, c=SL)
        for k in range(4):
            with M.at(rz=k * math.pi / 2):
                d = 2.4; archwall(M, 2 * b - (0 if k % 2 else 2 * d), h + .8, h + 19.6, d, 12.6, 16.6, ST_, m=10, y=-b + d / 2 + (0 if k % 2 else .04), plane=.5)
                for j in range(7): x = -5.1 + 1.7 * j; rod(M, (x, -b + .5, h + .8), (x, -b + .5, h + 2.9), .24, SL, n=5)
                rod(M, (-6, -b + .5, h + 3.0), (6, -b + .5, h + 3.0), .34, SL, n=4)
        ledge(M, h + 20.2, b, h=1.4, o=1.1, c=SL); M.beam([(-9, 0, h + 17.6), (0, .1, h + 17.3), (9, 0, h + 17.6)], .75, '#6b4a34', n=5)
        with M.at(.3, 0, h + 16.9, ry=-.1): M.turned([(-9.0, 5.1), (-8.8, 5.4), (-7.9, 5.0), (-6.0, 3.8), (-3.2, 3.1), (-1.3, 2.5), (-.3, 1.0), (0, .2)], 18, GLD, caps=False, plane=.16, crisp=.4); M.turned([(-7.6, 4.96), (-7.3, 4.9)], 18, '#c98f3a'); M.chunk(.5, 0, -9.2, .95, .95, 1.1, '#4a4650', n=13, sq=1)
        M.turned([(h + 1.0, 1.9), (h + 1.6, 2.7), (h + 3.0, 3.0), (h + 3.1, 2.2)], 9, '#4a4650'); [lite(M, [(2.2 * math.cos(TAU * (j + q) / 9), 2.2 * math.sin(TAU * (j + q) / 9), h + 3.1) for q in (0, 1)] + [(0, 0, h + 5.6)], '#ffe2a0' if j % 2 else '#fff0c0') for j in range(9)]
        # its hat has slipped: courses of tile, a dormer with a light, smoke-black at the chimney
        for i in range(7):
            u0, u1 = i / 7, (i + 1) / 7; f = lambda u: 12.4 * (1 - u) ** 1.12 + .1; z = h + 21.0; dx = lambda u: 1.5 * u * u
            M.loft([[(x * r + dx(u), y * r, zz) for x, y in ((-1, -1), (0, -1.03), (1, -1), (1.03, 0), (1, 1), (0, 1.03), (-1, 1), (-1.03, 0))] for r, zz, u in ((f(u0) + .2, z + 17 * u0 - .2, u0), (f(u0) + .28, z + 17 * u0 + .5, u0), (f(u1), z + 17 * u1 + .2, u1))], (TIL, '#c0634a', TILD, '#b1553c')[i % 4], plane=.24)
        for x in (-1, 1):
            for y in (-1, 1):
                with M.at(x * 10.2, y * 10.2, h + 21, ry=.05 * x): M.turned([(-.2, 1.7), (2.4, 1.6), (2.6, 2.1), (3.4, 2.1), (3.5, 1.5), (9.4, .12)], 4, lambda i, j: SL if i < 4 else COP_, turn=math.pi / 4, plane=.14); M.chunk(0, 0, 9.5, .42, .42, .42, GLD, n=9, sq=1)
        with M.at(0, -8.6, h + 23.2): M.loft([[(x, y, z) for x, z in ((-1.7, 0), (1.7, 0), (1.7, 2.6), (0, 4.4), (-1.7, 2.6))] for y in (-1.4, 4)], ST_, plane=.12); M.hull([(x, y, z) for y in (-1.9, 5) for x, z in ((-2.1, 2.3), (0, 4.9), (2.1, 2.3), (0, 4.3))], TILD, plane=.1); lite(M, [(x, -1.45, z) for x, z in ((-.9, .5), (.9, .5), (.9, 2.4), (-.9, 2.4))], '#ffd58c')
        rod(M, (1.5, 0, h + 37.4), (1.7, 0, h + 42.6), .22, GLD, n=5); M.chunk(1.55, 0, h + 39.4, .8, .8, .8, GLD, n=13, sq=1)
        with M.at(1.7, 0, h + 42, rz=.7): M.hull([(x, y, z) for y in (-.12, .12) for x, z in ((-2, 0), (.7, .8), (2.2, 0), (.7, -.6))], GLD)
        # the way up: a stair on beams round and round, and the hoist
        n = 84
        for k in range(n):
            t = k / n; y = 1.4 + t * 13; a = -.6 + t * TAU * .95; e = max(abs(math.cos(a)), abs(math.sin(a))); r = (b * 1.05 + 1.3) / e; c = P_(math.cos(a) * r, y, math.sin(a) * r)
            with M.at(c.x, c.y, c.z - .1, rz=.1 * math.sin(k * 3)): M.box(1.75, 1.75, .24, WD[k % 4], plane=.05)
            if k % 4 == 0: g = Vector((c.x * 1.07, c.y * 1.07, c.z)); rod(M, g, g + Vector((0, 0, 1.2)), .08, WD[1], n=4); 
            if k % 4 == 0 and k: rod(M, g + Vector((0, 0, 1.2)), old, .07, WD[1], n=4)
            if k % 4 == 0: old = g + Vector((0, 0, 1.2))
        f = lambda u, z, o: P_(b + o, z, u); M.beam([f(7.4, 38.6, -.3), f(7.4, 40.2, 4), f(7.4, 40.4, 8)], .36, WD[1], n=5, end=.26); M.beam([f(7.4, 34, .1), f(7.4, 37.6, 3), f(7.4, 39.8, 5)], .22, WD[2], n=4)
    return done(M, 2.8, .55, (.86, 1.08), [(-5, '#55614f', .7), (2.4, '#9aa08a', .35), (5, ST_, 0)], rays=36)



# ================================================================== the Murk
GY, GYL, GYD, HAIR_, FACE_ = '#767c7e', '#8d9292', '#5d6366', ('#e6ebee', '#d3dade', '#f4f8f8'), '#b8b3a6'


def cailleach():
    """the old woman of the fog. She sat down to wait for somebody, with a cottage in her lap to keep its light out of the wind, and her head went down, and down"""
    M = Model(1905); s_ = 1.12
    with M.at(s=s_):
        # her skirts run out into the hill, in folds as deep as gullies
        n = 34; R = []
        for z, rf, rb, rx, f, o in ((-4, 24, 15, 23, .10, 0), (1.5, 21, 14, 20.5, .11, .2), (6.5, 17.6, 12.6, 17.0, .10, .4), (10.4, 15.4, 11.0, 14.2, .08, .5), (12.4, 13.2, 10.2, 12.2, .05, .6), (13.2, 9.6, 9.6, 10.6, .02, .6)):
            r = []
            for j in range(n):
                a = TAU * j / n; k = 1 + f * math.sin(j * TAU * 9 / n + z * .12) + f * .55 * math.sin(j * TAU * 5 / n + z * .3 + 1); c = math.cos(a); r.append((rx * math.sin(a) * k, -c * (rf if c > 0 else rb) * k, z + (1.1 * math.sin(a * 3 + 1) if 0 < z < 12 else 0) + (.8 * max(0, c) if z > 12 else 0)))
            R.append(r)
        M.loft(R, lambda f, i: ('#7d8a55', '#8a955f', '#6f7d4c')[i % 3] if f.calc_center_median().z < 8.6 and f.normal.z > .34 and f.calc_center_median().z < 5 + 5 * hsh(i, 3) else GYL if f.normal.z > .5 else (GY, '#6d6472')[i % 2] if f.normal.z > .05 else GYD, facet=True, plane=.5, crisp=.4)
        # a back that has carried a good deal; one shoulder lower than the other
        S = Skin(3.2, sym=False); S.ball(.4, 2.2, 17, 10.2, 7.6, 9.4); S.ball(.6, 2.6, 24.4, 9.0, 6.4, 6.2); S.limb([(8.4, 1.4, 24.0, 3.7), (10.8, -1.6, 19.4, 3.3), (10.6, -7.2, 15.8, 2.7), (8.6, -10.6, 14.9, 2.3)], k=2.0); S.limb([(-7.6, 1.6, 23.0, 3.7), (-10.6, -1.2, 18.6, 3.3), (-10.4, -7.0, 15.4, 2.7), (-8.4, -10.8, 14.7, 2.3)], k=2.0)
        S.limb([(.6, 1.6, 27.6, 5.6), (.2, -1.6, 32.4, 5.5), (-.2, -3.4, 36.4, 4.6)], k=2.4); S.ball(-.4, -7.4, 33.4, 4.2, 4.2, 5.4, k=1.0, cut=True)
        S.put(M, 1500, GY, [(GYL, lambda p: np.abs(np.sin(p[:, 0] * .33 + p[:, 2] * .13)) - .84 + .0 * p[:, 0]), ('#6f7f55', lambda p: p[:, 1] + .5 * p[:, 2] - 18.5 + 1.8 * np.sin(p[:, 0] * .8))], res=96)
        for k in range(9): a = -2.0 + .5 * k; lock(M, [(8.4 * math.sin(a), 2.0 - 5.2 * math.cos(a), 25.6 - .4 * abs(a)), (10.4 * math.sin(a), 2.0 - 7.2 * math.cos(a), 20), (10.2 * math.sin(a + .1), 2.4 - 7.6 * math.cos(a + .1), 13.6)], (.2, .75, .5), GYD if k % 2 else GYL, 5) if abs(a) > .7 else None
        # her face, in the shade of the shawl
        with M.at(-.3, -4.5, 33.2, rx=.34, rz=-.1, ry=.09):
            F = Skin(.8); F.ball(0, 0, .4, 3.7, 3.4, 4.6); F.ball(1.75, -2.1, -.5, 1.3, 1.1, 1.05); F.ball(0, -2.5, -3.7, 1.35, 1.35, 1.15); F.limb([(0, -2.9, 1.7, .55), (0, -4.3, -.2, .85), (0, -4.5, -.9, .95)], k=.5); F.limb([(.2, -3.1, 2.1, .6), (1.6, -3.0, 2.5, .62), (3.0, -1.7, 1.9, .4)], k=.5); F.ball(1.55, -2.95, 1.0, 1.15, .75, .75, k=.3); F.limb([(0, -3.75, -2.3, .3), (1.3, -3.0, -2.5, .16)], k=.2, cut=True)
            F.put(M, 620, FACE_, [('#c9a69a', lambda p: 1.0 - np.linalg.norm((p - np.array([1.9, -2.7, -.6])) * np.array([1, .5, 1.1]), axis=1))], res=64)
            for s in (-1, 1):
                M.beam([(s * x, y, z) for x, y, z in ((.7, -3.62, .86), (1.2, -3.74, .55), (1.75, -3.66, .5), (2.4, -3.2, .85))], .15, '#57504c', n=5)
                lock(M, [(s * .5, -3.75, 2.2), (s * 1.6, -3.85, 2.75), (s * 3.0, -2.7, 2.3), (s * 3.7, -1.9, 1.5)], (.3, .5, .4, .04), HAIR_[1], 6)
                for k in range(3): M.beam([(s * (2.7 + .2 * k), -2.6 + .1 * k, .7 - .3 * k), (s * (3.2 + .15 * k), -2.0, .8 - .5 * k)], .08, '#8f8a80', n=4, end=.02)
            M.beam([(-1.25, -3.28, -2.25), (-.5, -3.75, -2.4), (.5, -3.75, -2.35), (1.3, -3.25, -2.05)], .13, '#7a6a64', n=4)
            for k in range(6): x = -1.8 + .72 * k; lock(M, [(x, -1.9, 4.9), (x * 1.6, -3.3, 4.2), (x * 2.2, -3.0, 2.6 - abs(x) * .4)], (.4, .75, .1), HAIR_[k % 3], 6)
        # her hair: it went white here. It has grown over her knees and into the heather, and the wind has been in it
        for s in (-1, 1):
            for k in range(7):
                b = .7 * math.sin(k * 2.3 + s); x = 2.4 + .72 * k; P = [(s * (2.6 + .28 * k), -5.4 + .5 * k, 35.6 - .5 * k), (s * (3.9 + .4 * k), -7.0 + .6 * k, 30.5), (s * (x + 2.0 + b), -8.2 + .75 * k, 24), (s * (x + 1.4 - b), -8.6 + .5 * k, 18), (s * (x + 2.6 + b), -13.4 + .9 * k, 13.6), (s * (x + 3.8), -17.2 + .8 * k, 9.0 + b), (s * (x + 5.4 + b), -20.6 + .9 * k, 2.8), (s * (x + 6.4), -22.6 + k, 1.2)]
                C_ = curve(P, 2); lock(M, C_, [.5 + 1.0 * math.sin(math.pi * min(1, .15 + .9 * i / (len(C_) - 1))) ** .8 * (1 - .35 * i / len(C_)) for i in range(len(C_))], HAIR_[(k + (s > 0)) % 3], 6, turn=k)
            # her hands, round the cottage, as you hold a cup
            H = Skin(.42, sym=False); w = Vector((s * 8.5, -10.8, 14.6)); H.limb([(*w, 1.7), (s * 6.9, -12.2, 14.9, 1.75)]); H.ball(s * 6.6, -12.4, 14.7, 1.6, 1.6, 1.0)
            for k in range(4): o = Vector((s * (5.9 - .1 * k), -13.4 + 1.0 * k, 15.1 - .1 * k)); H.limb([(*o, .62), (*(o + Vector((-s * 1.2, -.5, .7))), .6), (*(o + Vector((-s * 2.2, -.4, .1))), .55), (*(o + Vector((-s * 2.7, -.1, -.6))), .38)], k=.22)
            H.limb([(s * 7.0, -13.0, 15.4, .7), (s * 6.2, -14.2, 16.0, .6), (s * 5.2, -14.8, 15.7, .42)], k=.3); H.put(M, 420, FACE_, res=64)
        # what lives on her: heather in the folds, a thorn tree on her shoulder, a raven that thinks she is a hill
        for k in range(20): a = TAU * k / 20 + .3 * math.sin(k * 3); r = 17 + 3.5 * math.sin(k * 1.7); M.chunk(r * math.sin(a), -r * math.cos(a) * .92, 5.6 - .5 * (r - 17) * 1.6, 1.3, 1.2, .8, ('#9a6a88', '#835d7e', '#7d8a55')[k % 3], n=9, sq=.95)
        for x, y, z in ((8.8, 3.0, 27.0), (-6.4, 4.4, 28.2), (3.0, 1.6, 40.2)): M.chunk(x, y, z, 2.0, 1.8, .9, '#7d8a55', n=13, sq=.95)
    return done(M, 3.0, .55, (.84, 1.1), rays=44)


def ear_():
    """it listens to the sea. Mostly it hears the sea. Built at 1, stands at 1.55 to 2.5; the mouth to -y"""
    M = Model(1906); n = 14; C_ = curve([(0, 5.0, 4.0), (0, 3.9, 6.6), (.1, 1.6, 7.0), (0, -.6, 6.3), (0, -2.8, 6.5), (0, -5.0, 7.3)], 3); m = len(C_) - 1; W = lambda t: .2 + .5 * t + 3.6 * t ** 3.4; R = []
    fr = lambda i: (C_[min(i + 1, m)] - C_[max(i - 1, 0)]).normalized()
    def ring(i, w): d = fr(i); u = Vector((1, 0, 0)); v = d.cross(u); return [C_[i] + (u * math.cos(TAU * j / n) + v * math.sin(TAU * j / n)) * w * (1 + .025 * math.sin(j * 2.7)) for j in range(n)]
    O = [ring(i, W(i / m)) for i in range(m + 1)]; lip = [p + (p - C_[m]) * .07 + fr(m) * .16 for p in O[-1]]; I = [[p + (C_[i] - p) * .1 + fr(i) * .06 for p in O[i]] for i in range(m, 7, -1)]
    M.loft(O + [lip] + I, lambda i, j: ('#a4805c', '#8d6a4c')[j % 2] if i < m else '#c96a50' if i in (m, m + 1) else ('#a88a70', '#94775e')[j % 2] if i < m + 5 else '#4a3a38', plane=0)
    for i in (4, 8, 11, 13): W_ = W(i / m); d = fr(i); P = ring(i, W_ * 1.03); M.loft([[P[j] - d * .12, P[j] + (P[j] - C_[i]).normalized() * .09, P[j] + d * .12] for j in range(n)] + [[P[0] - d * .12, P[0] + (P[0] - C_[i]).normalized() * .09, P[0] + d * .12]], '#4a4650', caps=False)
    # what carries it: a turntable, two crooked legs and one that had to be mended; and who listens, with the small end in his ear
    M.turned([(-1.5, 2.5), (.5, 2.3), (.7, 2.15), (1.0, 2.1), (1.05, 1.2)], 12, lambda i, j: '#8a8f8c' if i < 2 else '#8d6a4c', plane=.08)
    for s in (-1, 1): M.beam([(s * 1.5, -1.0, .9), (s * 1.3, -1.6, 3.4), (s * .75, -1.5, 5.8)], .2, '#6b4d3a', n=6, end=.15); M.beam([(s * 1.2, 1.3, .9), (s * .9, .9, 3.6), (s * .4, .9, 6.2)], .17, '#7d5c44', n=6, end=.13)
    M.beam([(-1.4, -1.4, 2.6), (1.4, -1.35, 3.0)], .1, '#7d5c44', n=4); M.turned([(2.2, .28), (2.6, .28)], 5, '#d9c08c')
    with M.at(0, 4.6, 1.0): M.box(1.0, .9, .16, '#a4805c', plane=.03); [rod(M, (x, y, -1.4), (x * .8, y * .8, .0), .07, '#6b4d3a', n=4) for x in (-.4, .4) for y in (-.3, .3)]; M.loft([[(q * math.cos(TAU * j / 8), .1 + q * .9 * math.sin(TAU * j / 8), z) for j in range(8)] for z, q in ((.08, .42), (.4, .46), (.9, .36), (1.3, .2))], '#33456b'); M.chunk(0, .1, 1.62, .34, .32, .36, '#e2b894', n=16, sq=1); M.turned([(1.74, .5), (1.8, .5), (1.86, .32), (2.12, .22)], 9, '#c9a45a')
    M.beam([(0, 5.0, 4.05), (.1, 5.3, 3.3), (.28, 4.75, 2.7)], .1, '#c98f3a', n=5, end=.16)
    return done(M, 1.0, .55, (.86, 1.08), rays=48)


def blades():
    """the rock was poured, then the wind took a comb to it: seven waves of stone that all lean the same way"""
    I_ = Isle('Sruthan'); tilt = .5; M = Model(1907); n = 7; HH, SH = [17, 30, 22, 41, 25, 33, 15], [6, -7, 3, -4, 8, -6, 2]
    BL = ('#5b6a7c', '#526073', '#66758a', '#4b586a')
    def T0(al, ac): return Vector((-ac, -al, 0))
    for k in range(n):
        ac = (k - 3) * 9.6; l = I_.R * (1.0 - .05 * (k - 3) ** 2); m = 9; P = []
        for j in range(m + 1):
            t = j / m * 2 - 1; w = (1.9 + .8 * hsh(j, k)) * max(0, 1 - abs(t) ** 3) ** .6 + .3; P.append((t * l + SH[k], w, HH[k] * (.42 + .58 * max(0, 1 - t * t) ** .6) * (.8 + .34 * hsh(j + 3, k)), 1.4 * (hsh(j, k + 9) - .5)))
        run = []
        def flush():
            if len(run) < 2: run.clear(); return
            R = []; m2 = (len(run) - 1) * 2
            for q in range(m2 + 1):
                i = q / 2; a, b = run[int(i)], run[min(len(run) - 1, int(i) + 1)]; f = i - int(i); al, w, h, o = [x + (y - x) * f for x, y in zip(a, b)]; h *= 1 + (.0 if q % 2 == 0 else .05 * math.sin(q * 2.2 + k)); e = 1 if 0 < q < m2 else .55; B = 2.6 + .5 * math.sin(q * .8 + k); ring = []
                # (across: up the steep side, over a lip that hangs a little, down the long side)
                for c, z, sk in ((-1.55, -5, 0), (-1.4, .0, .1), (-1.12, .3, .0), (-.98, .6, .35), (-.55, .88, .85), (.05, 1.0, 1.0), (.42, .95, 1.0), (.62, .78, .6), (.98, .45, .2), (1.25, .16, .05), (1.5, -5, 0)):
                    zz = z if z == -5 else z * h * (1 if z > .9 else e); ring.append(T0(al + .8 * math.sin(z * 5 + q), 0) + Vector((-(ac + o + c * w * (1.25 if e == 1 else .9) + sk * B * .55), 0, zz)))
                R.append(ring)
            M.loft(R, lambda f, i: '#7d8a55' if f.normal.z > .62 and hsh(i, k) < .75 else '#8291a2' if f.normal.z > .3 else BL[(i * 3 + k) % 4], facet=True, plane=.42, crisp=.42); run.clear()
        for j in range(m + 1):
            if j < m:
                a, b = P[j], P[j + 1]; al = (a[0] + b[0]) / 2; r = math.hypot(al, ac); an = math.atan2(ac, al) + tilt; an = (an + math.pi) % TAU - math.pi; skip = I_.jetty(an, r, 7) or (abs(an) < .3 and r > I_.R * .55)
            else: skip = True
            run.append(P[j])
            if skip: flush()
    # what the streams have left: a heron stone, foam-white salt, thrift in the cracks
    for k in range(16): a = hsh(k, 1) * TAU; r = I_.R * (.3 + .5 * hsh(k, 2)); z = I_.ground(a, r); p = I_.P(a - tilt, r, z); M.chunk(p.x, p.y, z + .2, 1.2, 1.1, .7, ('#7d8a55', '#9a6a88', '#8a8f94')[k % 3], n=9, sq=.9)
    return done(M, 3.0, .55, (.8, 1.12), [(-5, '#36404c', .6), (2, '#526073', .2), (30, '#8291a2', .1)], rays=36)


def holm():
    """the island that walks. Nobody has seen it walk. It has never been twice in the same place. One eye is not quite shut"""
    I_ = Isle('The Wandering Holm'); M = Model(1908); SK, SKL, SKD = '#8a9478', '#a3ab8c', '#6c7760'; SH = ('#858a70', '#747a62', '#979a7c', '#6a7060'); th = I_.thc
    # the shell: worn plates round the foot of the hill, each with its rings of years
    n = 20
    for i in range(n):
        a = (i + .5) / n * TAU; w = math.pi / n; r = I_.ra(a); aa = (a + math.pi) % TAU - math.pi
        if abs(aa) < .34 or I_.jetty(a, r, 5): continue
        y1 = I_.ground(a, r - 7) + .7; e = lambda t, q, y: I_.P(a + t * w, I_.ra(a + t * w) + q, y); u = .3 * math.sin(i * 2.4)
        M.loft([[e(t * q, o, y + (.8 * (1 - t * t))) for t in (-1, -.5, 0, .5, 1)] + [e(t * q, o - 1.6, y - 1.6) for t in (1, 0, -1)] for q, o, y in ((1.03, -8.5, y1 - .9), (1.0, -6.8, y1 + .3), (.98, -1.2, 5.2 + u), (.95, 2.4, 3.6 + u), (.86, 5.0, 1.2), (.8, 4.2, -3))], SH[i % 4], plane=.34, crisp=.3)
        M.loft([[e(t * q, o, y + (.7 * (1 - t * t))) for t in (-1, -.4, .4, 1)] + [e(t * q, o, y - .8) for t in (1, -1)] for q, o, y in ((.6, -6.0, y1 + .7), (.62, -4.6, y1 * .6 + 3.0), (.6, -1.4, 5.9 + u), (.5, .6, 5.0 + u))], ('#7d8a55', SH[(i + 2) % 4], '#8a955f')[i % 3], 1.08, plane=.26, crisp=.3)
    # the head, asleep on the water; a long neck with folds in it, a beak that has cracked open rocks
    ha = 1.0
    o = I_.P(ha, I_.ra(ha), 0)
    with M.at(o.x, o.y, 0, rz=-ha):      # (in here: -y is out to sea, away from the island)
        S = Skin(2.0); S.limb([(0, 9, 3.6, 5.2), (0, 1, 4.6, 4.5), (0, -6, 6.6, 3.7), (0, -12, 9.4, 3.8), (0, -16, 10.6, 5.2)], k=3); S.ball(0, -20.5, 11.0, 6.4, 7.4, 5.7); S.ball(3.4, -21.5, 13.6, 3.0, 4.6, 2.0, k=1.2); S.limb([(0, -26, 10.0, 4.4), (0, -30.4, 8.4, 2.8), (0, -32.8, 6.6, 1.0)], k=2.4); S.ball(5.4, -22.6, 11.7, 1.8, 2.0, 1.8, k=.5)
        S.limb([(5.6, -17.0, 8.0, 1.2), (6.2, -21, 7.4, 1.0), (4.6, -26, 6.9, .8), (1.6, -30.6, 5.7, .7), (0, -32.2, 5.4, .6)], k=.5); S.limb([(7.0, -17.6, 9.4, .35), (7.2, -22, 8.8, .35), (5.4, -26.6, 8.2, .35), (2.6, -30.6, 7.1, .3), (0, -32.6, 6.4, .3)], k=.3, cut=True); S.ball(1.0, -32.3, 8.3, .45, .7, .4, k=.2, cut=True)
        S.put(M, 1500, SK, [(SKL, lambda p: 7.6 - p[:, 2] + .12 * (p[:, 1] + 20)), ('#7d8a55', lambda p: p[:, 2] - 12.6 - .22 * (p[:, 1] + 16) + .7 * np.sin(p[:, 0] * 1.3)), (SKD, lambda p: 1.25 - np.abs(((p[:, 1] + 2) % 4.4) - 2.2) * 1.4 - (p[:, 1] < -12) * 9 - (p[:, 1] > 3) * 9)], res=96)
        for s in (-1, 1):
            M.beam([(s * x, y, z) for x, y, z in ((6.4, -20.6, 11.6), (7.35, -21.8, 11.0), (7.4, -23.4, 11.0), (6.3, -24.8, 11.5))], .28, '#3a443a', n=5)      # (the lid's edge; the slit that isn't quite shut is lit by life/murk-life.js)
            lock(M, [(s * 2.4, -16, 15.0), (s * 5.4, -20, 15.2), (s * 6.6, -24.4, 13.4), (s * 5.2, -27, 11.9)], (.4, 1.15, .95, .1), SKL, 7)
            for k in range(4): M.beam([(s * 7.0, -18.6 + .5 * k, 12.8 - .8 * k), (s * 6.7, -16.6 + .2 * k, 12.6 - 1.1 * k)], .16, SKD, n=4, end=.04)
        for k in range(6): M.chunk(2.4 * math.sin(k * 2.2), -13 - 2.0 * k, 15.0 + 1.2 * math.sin((k + 1) * .5), 2.0, 1.9, .8, ('#7d8a55', '#8a955f', '#9a6a88')[k % 3], n=11, sq=.95)
        # the iron collar somebody was very proud of
        C_ = [Vector((4.6 * math.cos(TAU * i / 16), -4.6 - 1.2 * math.sin(TAU * i / 16), 6.2 + 4.5 * math.sin(TAU * i / 16))) for i in range(17)]; M.beam(C_, .5, '#8a5a44', n=6)
        for i in range(0, 16, 4): M.chunk(*(C_[i] * 1.0), .75, .75, .75, '#6f4a3c', n=9, sq=.7)
    # flippers, folded the way it lies down; the tail
    for da, l in ((.44, 17), (1.62, 17), (2.85, 12), (-2.05, 12)):
        if I_.jetty(da, I_.ra(da) + 9, 8): continue
        o = I_.P(da, I_.ra(da) - 1, 0); b = 1 if da >= 1 else -1
        with M.at(o.x, o.y, 0, rz=-da):
            q = l / 17; F = Skin(1.6, sym=False); F.limb([(0, 5, 2.0, 3.6), (-b * .6 * q, -6 * q, 1.9, 3.7 * q + .4), (-b * 3.4 * q, -12 * q, 1.1, 2.9 * q + .3), (-b * 8.6 * q, -17 * q, .1, .9)], flat=((0, 0, 1), 2.3)); F.put(M, 220, SK, [(SKL, lambda p: .55 - p[:, 2])], res=52)
            for k in range(5): y = -3 - 2.7 * k * q; M.chunk(-b * (.4 + .045 * y * y * q * .6), y, 2.6 - .34 * k, 1.5 - .16 * k, 1.1, .5, (SKD, '#7d8a55')[k % 2], n=9, sq=.9)
    a = ha + math.pi; o = I_.P(a, I_.ra(a), 0)
    with M.at(o.x, o.y, 0, rz=-a): lock(M, curve([(0, 3, 1.8), (1.0, -5, 1.3), (-1.2, -11, .5), (.4, -16, -.8)], 2), (2.7, 2.3, 1.9, 1.5, 1.1, .7, .2), SK, 7)
    return done(M, 2.8, .55, (.84, 1.08), [(-4, '#49543f', .6), (.6, '#66705a', .4), (3, SK, 0)], rays=40)


def lamphouse():
    """on top of the heap of houses: the light they all pay for. Somebody small has the best view in the Murk"""
    M = Model(1909); WD = ('#8d6a4c', '#7d5c44', '#a4805c')
    M.loft([[(r * math.cos(TAU * j / 8) + .25 * z * .1, r * math.sin(TAU * j / 8), z) for j in range(8)] for z, r in ((-5, 3.7), (0, 3.4), (3.4, 3.0), (4.5, 3.1))], lambda i, j: ('#8a8f8c', '#7b807f', '#979b97')[(i + j) % 3], plane=.16); M.turned([(4.3, 3.2), (4.8, 4.2), (5.3, 4.2), (5.4, 3.0)], 10, WD[0], plane=.09)
    for j in range(10): a = TAU * j / 10; rod(M, (4.0 * math.cos(a), 4.0 * math.sin(a), 5.3), (4.05 * math.cos(a), 4.05 * math.sin(a), 6.5), .09, WD[1], n=4); b = a + TAU / 10; rod(M, (4.05 * math.cos(a), 4.05 * math.sin(a), 6.5), (4.05 * math.cos(b), 4.05 * math.sin(b), 6.5), .09, WD[2], n=4)
    for z0, z1, r0, r1 in ((5.5, 8.2, 2.3, 2.8), (8.2, 10.4, 2.8, 2.2)):
        for j in range(8): a, b = TAU * j / 8, TAU * (j + 1) / 8; lite(M, [(r0 * math.cos(a), r0 * math.sin(a), z0), (r0 * math.cos(b), r0 * math.sin(b), z0), (r1 * math.cos(b), r1 * math.sin(b), z1), (r1 * math.cos(a), r1 * math.sin(a), z1)], '#ffe2a0' if j % 2 else '#fff0c0')
    for j in range(8): a = TAU * j / 8; M.beam([(2.35 * math.cos(a), 2.35 * math.sin(a), 5.4), (2.9 * math.cos(a), 2.9 * math.sin(a), 8.2), (2.3 * math.cos(a), 2.3 * math.sin(a), 10.5)], .15, '#4a4650', n=4)
    B_ = [(10.2, 3.5, 0), (10.35, 3.9, 0), (10.8, 3.7, .05), (12.4, 2.5, .2), (14.2, 1.4, .75), (15.9, .75, 1.6), (17.0, .3, 2.7), (16.8, .1, 3.5)]; M.loft([[(r * math.cos(TAU * j / 10) + b, r * math.sin(TAU * j / 10), z) for j in range(10)] for z, r, b in B_], lambda i, j: ('#5a6470', '#66707c', '#4d5763')[(i * 2 + j) % 3], plane=.1, crisp=.6)
    rod(M, (3.4, 0, 16.7), (3.5, 0, 15.6), .06, '#4a4650', n=4); lantern(M, 3.5, 0, 15.0, 1.1); gull(M, 0.4, -1.5, 14.1, rz=.6, s=1.9)
    with M.at(-3.2, -2.6, 5.35, rz=-.7): M.loft([[(q * math.cos(TAU * j / 8), q * .9 * math.sin(TAU * j / 8), z) for j in range(8)] for z, q in ((.0, .4), (.5, .44), (1.1, .34), (1.5, .2))], '#b8503a'); M.chunk(0, 0, 1.85, .36, .34, .37, '#e2b894', n=16, sq=1); M.turned([(1.98, .52), (2.04, .5), (2.1, .34), (2.4, .2)], 9, '#c9a45a')
    return done(M, 1.6, .5, (.88, 1.08), rays=48)


MODELS, LEVELS = {}, {}
def add(name, f, lit=True, cls='big'):
    MODELS[name] = (cls, f, 0); LEVELS[name] = None
    if lit: MODELS[name + ' glow'] = (cls, glow(f), 0); LEVELS[name + ' glow'] = None
add('great seadome', seadome); add('great gate', gate, False); add('great rooftop', rooftop); add('great belfry', belfry_)
add('great cailleach', cailleach, False); add('great ear', ear_, False); add('great blades', blades, False); add('great holm', holm, False); add('great lamphouse', lamphouse)
