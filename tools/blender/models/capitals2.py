"""Stage 8, second half: the giants of Frostgard, Lantern Bight, Aurelis Sunk and Inis Ceo, and what the Drowned Spires' towers, arcades and sea walls are put together from (js/islands/great-parts.js).
The rest: capitals.py. Front to -y (the game: +z), real size."""
from capitals import *
from capitals import P_ as _P
from buildings import archwall, shaft, bell as bell_
from homes import win
from sunken import ledge
import capitals, homes, sea_homes

G_ = sea_homes.G
# ================================================================== Frostgard: a town in the ribs of a whale
BN, BNL, BND, SN = '#e4d9c4', '#f1e8d7', '#c3b49c', '#f6f8f8'
IC = ('#8fb8d2', '#a9cbdf', '#c4dcea', '#7ca8c8'); HD = ('#3f4b5c', '#4b586a', '#364150')
_sp = lambda z: (-2 - .0022 * z * z, 35.5 - .0062 * (z + 6) ** 2 - (((z - 8) / 24) ** 2 * 5 if z > 8 else 0) - ((-26 - z) ** 1.5 * .2 if z < -26 else 0), z)
_half = lambda z: 15.5 * math.sqrt(max(.12, 1 - ((z - 4) / 44) ** 2))


def drift(M, x, y, r, t=0.):
    """snow that lay down against something"""
    M.loft([[(x + r * q * (1 + .1 * math.sin(3 * a + t)) * math.cos(a), y + r * .86 * q * (1 + .1 * math.sin(2 * a + t)) * math.sin(a), z) for a in [TAU * j / 10 for j in range(10)]] for z, q in ((-3.2, 1.25), (.1, 1.0), (.65, .74), (1.05, .42), (1.2, .12))], SN)


def whale():
    """she swam in under the ice and it closed. They live on what she left: rafters, for forty houses"""
    M = Model(1830); z = -44; k = 0
    while z <= 32:
        p, q = _P(*_sp(z)), _P(*_sp(z + 2.6)); r = 1.0 + (z + 44) / 18 if z < -26 else 2.0; d = (q - p).normalized(); u = Vector((0, 1, 0)); v = d.cross(u).normalized(); v = v if v.z > 0 else -v
        M.loft([[p.lerp(q, t) + (u * math.cos(TAU * j / 8) + v * math.sin(TAU * j / 8)) * r * w for j in range(8)] for t, w in ((0, 1.02), (.2, .84), (.8, .84), (1, 1.05))], BN if k % 2 else BNL, plane=.16, crisp=.5)
        M.hull([p.lerp(q, .5) + d * a * r * .5 + u * b * r * .22 + v * r * .7 for a in (-1, 1) for b in (-1, 1)] + [p.lerp(q, .1) + d * a * r * .22 + u * b * r * .12 + v * r * 2.5 for a in (-1, 1) for b in (-1, 1)], BNL, plane=.1)
        if p.z > 26: M.chunk(*(p.lerp(q, .5) + v * r * .92), r * .62, r * .72, r * .3, SN, n=11, sq=.9)
        for s in (-1, 1): M.hull([p.lerp(q, .5) + u * s * r * a + d * b * r * .28 + v * c * r for a, b, c in ((.7, -1, .1), (.7, 1, .1), (.7, 0, -.3), (1.7, -.6, -.25), (1.7, .4, -.25))], BND)
        z += 3.1; k += 1
        if p.z < 3: break
    Z = [-24, -16.5, -9, -1.5, 6, 13.5, 21, 28]
    def rib(z, s, broken):
        p = _sp(z); h = _half(z) * 1.05; j_ = .7 * math.sin(z * 1.3 + s); P = [(p[0] + s * 1.2, p[1] - .2, z + 1.0), (p[0] + s * h * .74, p[1] * .95, z - .3), (p[0] + s * h * 1.16, p[1] * .6, z - 2.6 + j_), (p[0] + s * h * 1.12, p[1] * .25, z - 4.4 + j_), (p[0] + s * h * .82, -4, z - 4.6 + j_)]
        if broken: P = P[:3]
        C_ = curve([_P(*q) for q in P], 3); R = []; n = 8
        for i, c in enumerate(C_):
            t = i / (len(C_) - 1); d = (C_[min(i + 1, len(C_) - 1)] - C_[max(i - 1, 0)]).normalized(); u = Vector((1, 0, 0)); v = d.cross(u).normalized(); w = (1.55 + .6 * math.sin(math.pi * min(1, t * 1.7))) * (1 - .5 * t * (.4 if broken else 1)); R.append([c + (u * math.cos(TAU * (j + .5) / n) * 1.25 + v * math.sin(TAU * (j + .5) / n) * .85) * w for j in range(n)])
        M.loft(R, lambda i, j: BNL if i < 5 else BN); return C_
    for i, z in enumerate(Z):
        for s in (1, -1):
            C_ = rib(z, s, s > 0 and i == 2)
            if not (s > 0 and i == 2): drift(M, C_[-3].x, C_[-3].y, 3.0, z)
    # her coat of ice, between the ribs on the far side: lit from behind, it holds a little of the day
    for i in range(7):
        for s in (-1, 1):
            if s > 0 and i > 0: continue
            z0, z1 = Z[i] + .9, Z[i + 1] - .9; m = 6; a0 = .05 if i < 3 else .32; a1 = 1 if i < 2 else .78 - .1 * (i % 2)
            def P(z, t, o=0): p = _sp(z); h = _half(z) + o; a = t * 2.5; return _P(p[0] + s * h * 1.1 * math.sin(min(a, 2.2)) * (1.04 if a > 1.57 else 1), p[1] * (.5 + .5 * math.cos(a)) + (-1 if a > 2 else 0) + o * .4, z - 4.6 * min(1, t) ** 1.2 + .8 * (1 - t))
            T = [a0 + (a1 - a0) * k / m for k in range(m + 1)]
            for k in range(m):
                e = .16 * math.sin(k * 2.3 + i); M.loft([[P(z0, T[k] + .004), P(z1, T[k] + .004), P(z1, T[k + 1] - .004 + (.04 * e if k == m - 1 else 0)), P(z0, T[k + 1] - .004)], [P(z0, T[k] + .004, -.7), P(z1, T[k] + .004, -.7), P(z1, T[k + 1] - .004, -.7), P(z0, T[k + 1] - .004, -.7)]], SN if k == 0 else IC[(k + i * 2) % 3], plane=.18)
            if a1 < 1:
                for k in range(4): q = P(z0 + (z1 - z0) * (k + .5) / 4, a1); M.hull([q + Vector((a * .5, b * .5, .4)) for a in (-1, 1) for b in (-1, 1)] + [q - Vector((0, 0, 2.4 + 2.4 * ((k * .618 + i * .3) % 1)))], IC[2])
    # the skull: a long arched jaw coming down to the ground, two bows of bone round it, and somebody's lamp in the eye
    hx = _sp(34)[0]; S = Skin(3.0, sym=False); f = lambda x, y, z: tuple(_P(hx + x, y, z))
    S.limb([(*f(0, 17.5, 31), 6.4), (*f(0, 17.0, 38), 7.4), (*f(0, 15.6, 45), 5.6), (*f(0, 13.4, 53), 3.7), (*f(0, 10.6, 60), 2.5), (*f(0, 6.8, 67.5), 1.2)], k=2)
    for s in (-1, 1): S.ball(*f(s * 6.6, 15.2, 35.5), 3.6, 3.2, 3.4, k=2.4); S.ball(*f(s * 10.0, 14.6, 36.8), 2.7, 2.4, 2.4, k=.6, cut=True)
    S.put(M, 640, BN, [(BNL, lambda p: p[:, 2] - 17.4 - .3 * (p[:, 0] + 45)), (SN, lambda p: p[:, 2] - 21.6 - .34 * (p[:, 0] + 45))], res=72)
    for s in (-1, 1):
        C_ = curve([f(s * 8.4, 12.5, 34), f(s * 11.6, 4.8, 39), f(s * 13, 1.7, 49), f(s * 9.6, 1.6, 60), f(s * 3.2, 2.5, 68.5), f(s * .5, 3.3, 70.5)], 3); lock(M, C_, [2.2 - .85 * i / 15 for i in range(16)], BNL, 8)
        c = Vector(f(s * 9.0, 14.6, 36.8)); M.chunk(*c, 2.1, .5, 1.9, '#27303c', n=16, sq=1)
        for r, col in ((1.35, '#ffb84c'), (.8, '#ffe7a8')): G_.append(([c + Vector((r * math.cos(TAU * j / 8), -s * (.7 + .1 * (r < 1)), r * .9 * math.sin(TAU * j / 8))) for j in range(8)], col))
        for k in range(11):      # what she ate with, stiff with frost
            zz = 41.5 + k * 2.2; y = 11.4 - 3.2 * k / 10; l = 7.6 - 4.0 * k / 10; w = 5.4 - 3.7 * k / 10; M.hull([f(s * (w + a), y + 1, zz + b) for a in (-.12, .3) for b in (0, 1.8)] + [f(s * (w + .7 + a), y - l + .5 * math.sin(k * 3), zz + b) for a in (-.1, .15) for b in (.3, 1.5)], HD[k % 3])
    # what people hung on her: a walk along the back, stairs up a rib, flags
    for i, z in enumerate((-9, -1.5, 6)):
        p = _P(*_sp(z)); rod(M, p + Vector((0, 0, 3.6)), p + Vector((0, 0, 8.2)), .12, '#6d5240', n=4); quads(M, [tuple(p + Vector(q) for q in ((0, 0, 8.0), (0, 0, 6.6), (2.6, .3, 6.9), (2.6, .3, 7.8)))], ('#b8402e', '#dba23c', '#3f6f8f')[i], t=.08)
    return done(M, 3.0, .5, (.9, 1.06), rays=48)


def fluke():
    """her tail stands up out of the ice, whole and dark, with snow on it"""
    M = Model(1831); s_ = 1.55; S = Skin(2.2); S.limb([(0, 5, -7, 8.4), (0, 2.6, 7, 6.2), (0, .2, 19, 3.8), (0, -1.4, 28, 2.5)]); S.limb([(0, -1.6, 27.5, 2.3), (8, -1.6, 29.0, 1.9), (17, -1.6, 34, 1.2), (24, -1.6, 38.6, .25)], k=2.2, flat=((0, 1, 0), 1.6)); S.limb([(0, -1.6, 31, 1.6), (8, -1.6, 32.6, 1.3), (17.5, -1.6, 36, .7)], k=1.8, flat=((0, 1, 0), 1.6)); S.ball(0, -1.6, 34.6, 1.6, 2.2, 2.4, k=.8, cut=True)
    S.put(M, 460, HD[0], [(HD[1], lambda p: p[:, 2] - 25), ('#8fa0ad', lambda p: 1.3 - np.linalg.norm((p - np.array([4.6, 0, 9])) * np.array([1, .2, .7]), axis=1)), ('#8fa0ad', lambda p: 1.6 - np.linalg.norm((p - np.array([3.2, 0, 16])) * np.array([1.4, .2, .7]), axis=1))], res=64)
    for s in (-1, 1): lock(M, [(s * x, -1.6, z) for x, z in ((1.6, 33.4), (6, 34.0), (12, 35.8), (18, 37.4), (23, 38.8))], (.7, 1.0, .95, .7, .15), SN, 7)
    c = lambda f, i: SN if f.normal.z > .5 else IC[2] if f.normal.z > .1 else IC[0]
    for k in range(6): a = TAU * k / 6 + .4; crag(M, 11.5 * math.cos(a), 11.0 * math.sin(a), 3.6 + .8 * math.sin(k * 2.2), 6 + 4 * math.sin(k * 1.7), c, k * .7, .35, z=-5)
    return done(M, 3.0, .5, (.88, 1.06), [(-6, '#5d8fb4', .3), (4, HD[0], 0)])


def icetower():
    """blocks of ice, each cut a little differently, and a fire in the top that you steer by. The lamp floor is at 47.6"""
    M = Model(1832); y = -3; n = 9
    for k in range(9):
        r = 8.6 - .64 * k; h = 5.62 + (1.0 if k == 0 else 0)
        for j in range(n):
            a = TAU * (j + .5 * (k % 2)) / n; w = 2 * r * math.tan(math.pi / n) * .5; o = .5 * math.sin(j * 3.1 + k * 1.7); L = (j * 5 + k * 3) % 7
            if (j, k) in ((3, 4), (7, 6)): continue      # (one has melted; you see the stair)
            with out(M, a, 0, y): M.hull([(x * w * .965 * q, -r * .985 * q - o * (q > .8), z) for x in (-1, 1) for q in (.55, 1) for z in (.06, h - .06)], IC[(0, 1, 0, 2, 3, 1, 2)[L]], 1.0 + .05 * math.sin(j + k), plane=.34)
        M.turned([(y, r * .52), (y + h, r * .5)], 7, '#4f86ae', caps=False); y += h - .1
    M.turned([(y - .2, 5.0), (y, 5.5), (y + .6, 5.4), (y + .62, 2.0)], 9, SN, plane=.2); r = 3.5
    for k in range(5): a = TAU * k / 5 + .3; M.beam([(r * 1.1 * math.cos(a), r * 1.1 * math.sin(a), y), (r * math.cos(a), r * math.sin(a), y + 6.6)], .85, IC[k % 3], n=5, end=.65)
    M.turned([(y + 6.2, 4.4), (y + 6.4, 5.5), (y + 7.0, 5.5), (y + 8.0, 3.6), (y + 10.2, 2.0), (y + 13.6, .2)], 9, lambda i, j: IC[1] if i < 2 else SN, plane=.26); M.turned([(y + .5, .9), (y + .9, 1.3), (y + 2.0, 2.3), (y + 2.4, 2.2), (y + 2.1, 1.7)], 9, '#4a4650')
    for j in range(9): a, b = TAU * j / 9, TAU * (j + 1) / 9; G_.append(([Vector((1.95 * math.cos(a), 1.95 * math.sin(a), y + 2.2)), Vector((1.95 * math.cos(b), 1.95 * math.sin(b), y + 2.2)), Vector((0, 0, y + 3.8))], '#ffd27a' if j % 2 else '#ff9a32'))
    for k in range(9): a = 2.4 * k; M.hull([(5.3 * math.cos(a) + x, 5.3 * math.sin(a) + z, y + .2) for x in (-.4, .4) for z in (-.4, .4)] + [(5.3 * math.cos(a), 5.3 * math.sin(a), y - 2.2 - 1.6 * (k % 3))], IC[2])
    # the door and what the keeper burns
    with M.at(0, -8.9, -.6): arch_door(M, 2.2, 3.8, '#6d5240', '#a8432e', m=5)
    for i in range(7): rod(M, (5.4 + .75 * (i % 4) + .35 * (i > 3), -9.6, .35 + .65 * (i > 3)), (5.4 + .75 * (i % 4) + .35 * (i > 3), -6.6, .35 + .65 * (i > 3)), .36, '#7a5a44', n=6)
    for a, w in ((1.0, 3.2), (2.6, 3.8), (4.0, 3.0), (5.3, 3.4)): drift(M, 9.4 * math.cos(a), 9.4 * math.sin(a), w, a)
    return done(M, 2.6, .45, (.9, 1.08), [(-4, '#4f8fb8', .5), (14, '#a9cbdf', .15), (47, '#d6e8f0', .25)])


def board_tree():
    """the tree of Frostgard. Nobody here has ever seen one"""
    M = Model(1833); W = '#7d5c45'
    with M.at(ry=.02):
        for x in (-.25, .25): M.hull([(x + a, b, z) for a in (-.23, .23) for b in (-.2, .2) for z in (-.8, 5.4)], W if x < 0 else '#8d6a50', plane=.05)
        for i, (x, z, w, h, c) in enumerate(((0, 4.2, 5.4, 1.35, '#4f8248'), (.3, 5.45, 6.6, 1.4, '#5f9650'), (-.2, 6.8, 6.0, 1.4, '#4f8248'), (.1, 8.1, 4.2, 1.35, '#6da35c'), (0, 9.2, 2.0, .9, '#5f9650'))):
            with M.at(x, -.32 - .05 * (i % 2), z, ry=(.03, -.04, .02, -.05, .08)[i]): M.hull([(a * w / 2 * q, y, b) for a in (-1, 1) for y in (-.16, .16) for q, b in ((1, -h * .3), (.93, h * .48), (.95, -h * .48))], c, plane=.07); [M.chunk(a * w * .42, -.2, 0, .09, .06, .09, '#4a4650', n=8, sq=1) for a in (-1, 1)]
        for x, z in ((-1.7, 5.7), (1.9, 5.3), (.4, 7.0), (-.7, 8.3), (2.0, 7.0), (-2.1, 7.1), (0, 5.0)): M.turned([(0, 0)] * 0 or [(0, .01), (.01, .01)], 3, W) if 0 else M.hull([(x + .46 * math.cos(TAU * k / 9), -.62, z + .46 * math.sin(TAU * k / 9)) for k in range(9)] + [(x, -.74, z)] + [(x + .4 * math.cos(TAU * k / 9), -.5, z + .4 * math.sin(TAU * k / 9)) for k in range(9)], '#c0432f')
        M.hull([(x * .8, -.5 + y, 9.9 + z * .8) for y in (-.12, .12) for x, z in [(math.sin(TAU * k / 10) * (1 if k % 2 == 0 else .5), math.cos(TAU * k / 10) * (1 if k % 2 == 0 else .5)) for k in range(0, 10, 2)]], '#dba23c')
        for s in (-1, 1): rod(M, (s * 2.4, 2.1, -.6), (s * .1, .1, 4.4), .15, '#6d5240', n=4)
    for k in range(14):
        if k in (3, 4): continue
        a, b = TAU * k / 14, TAU * (k + 1) / 14; p, q = Vector((4.0 * math.sin(a), 3.6 * math.cos(a), 0)), Vector((4.0 * math.sin(b), 3.6 * math.cos(b), 0)); rod(M, p - Vector((0, 0, .6)), p + Vector((0, 0, 1.5)), .15, '#a8432e' if k % 2 else '#e9dfcb', n=5); rod(M, p + Vector((0, 0, 1.05)), q + Vector((0, 0, 1.05)), .08, '#8d6a50', n=4)
    with M.at(3.0, -3.6, 0, rz=.2): rod(M, (0, 0, -.5), (0, 0, 1.7), .1, W, n=4); M.box(.1, .1, .1, W, plane=0); M.hull([(x, y, z) for x in (-.75, .75) for y in (-.2, -.08) for z in (1.2, 1.95)], '#a98258', plane=.03)
    return done(M, 1.2)


# ================================================================== Lantern Bight: the root that carries a lantern
BK_, BKL = '#66525a', '#7a646a'
BX, BY, BZ = 37.96, 6.64, 45.92
def _w(x, y, z): return Vector((x - BX, -(z - BZ), y - BY))      # (measured on the island: a place there, from where the root comes out of the ground)


def root():
    """it came up out of the headland, looked over the water, and somebody hung a lamp on it"""
    M = Model(1840); r = M.rnd
    TP = [(36.84, 3.64, 49.62), (37.99, 13.64, 50.91), (41.93, 23.64, 46.4), (38.94, 33.64, 49.49), (39.3, 40.5, 41.48), (41.8, 45, 26.46), (47.39, 41, 11.42), (50.62, 34, 4.14), (49.5, 30, 7.84), (48.49, 32.4, 11.17)]
    C_ = curve([_w(*p) for p in TP], 5); m = len(C_) - 1; W = lambda t: (5.4 - 14 * t if t < .08 else 4.25 - 3.4 * ((t - .08) / .92) ** .8)
    # three strands that have grown round each other
    for q in range(3):
        R = []; P = []
        for i, c in enumerate(C_):
            t = i / m; d = (C_[min(i + 1, m)] - C_[max(i - 1, 0)]).normalized(); u = d.cross(Vector((.3, .2, .93))); u = u.normalized() if u.length > .1 else Vector((1, 0, 0)); v = d.cross(u); a = TAU * q / 3 + 6.5 * t; w = W(t); P.append(c + (u * math.cos(a) + v * math.sin(a)) * w * .5); R.append(w * (.66 + .07 * math.sin(i * 1.9 + q * 2)))
        lock(M, P, R, (BK_, '#5a4850', BKL)[q], 7, turn=q)
    # moss where the rain stays, lamps hung by children
    for i in range(6, m - 3, 2):
        c = C_[i]; t = i / m; 
        if C_[min(i + 1, m)].z - c.z > 2.2 * (c - C_[i - 1]).length / 2.6: continue
        M.chunk(c.x, c.y, c.z + W(t) * .86, W(t) * 1.0, W(t) * .95, W(t) * .36, ('#6f7d3f', '#82904a')[i % 2], n=13, sq=.95)
    # the feet: over the rock, into the sea
    FT = [[(39.39, 17.31, 46.36), (43.74, 11.72, 47.71), (48.24, 3.42, 49.1), (50.8, -3, 49.89)], [(38.66, 14.04, 47.25), (40.64, 11.23, 51.01), (42.73, 3.42, 54.96), (43.92, -3, 57.22)], [(37.52, 14.15, 47.35), (36.25, 11.64, 51.45), (34.92, 3.42, 55.76), (34.16, -3, 58.22)], [(36.63, 14.66, 46.62), (33, 11.35, 48.54), (29.14, 6.32, 50.57), (26.93, 2.81, 51.74)], [(36.53, 14.1, 45.48), (31.37, 11.32, 43.88), (26.25, 6.98, 42.3), (23.32, 4.11, 41.39)], [(37.26, 15.98, 44.59), (35.36, 10.56, 40.99), (33.34, 8.77, 37.16), (32.18, 7.7, 34.97)], [(38.4, 15.38, 44.49), (39.64, 10.55, 40.48), (40.95, 3.42, 36.25), (41.7, -3, 33.83)], [(39.29, 17.01, 45.22), (42.3, 10.72, 43.63), (45.68, 3.42, 41.85), (47.61, -3, 40.83)]]
    for k, F in enumerate(FT): P = curve([_w(*p) + Vector((0, 0, (2.2, 0, -.6, 0)[i])) + (_w(*F[3]) - _w(*F[0])).cross(Vector((0, 0, 1))).normalized() * (0, 1.3, -1.1, 0)[i] * (1 if k % 2 else -1) for i, p in enumerate(F)], 3); lock(M, P + [P[-1] - Vector((0, 0, 2))], [2.9, 2.6, 2.25, 2.0, 1.9, 1.75, 1.5, 1.35, 1.1, .8, .4], (BK_, BKL, '#5a4850')[k % 3], 7, turn=k)
    # it is alive
    LV = ('#7d4a63', '#8a5a52', '#6a4a70', '#93604f', '#7d4a63')
    TR = {.3: (-6, 3), .42: (4, 7), .5: (5, -5), .58: (-5, 5), .66: (6, 2)}
    for (f, (dx, dy)), c in zip(TR.items(), LV):
        p = C_[round(f * m)]; e = p + Vector((dx, dy, 6.4)); P = curve([p, p.lerp(e, .5) + Vector((0, 0, -.8)), e], 2); lock(M, P, (1.0, .8, .62, .5, .3), BK_, 6); crown(M, [(e.x, e.y, e.z + 1, 3.0, .56), (e.x + dx * .4, e.y + dy * .3, e.z + .2, 2.1, .56), (e.x - dx * .35 + 1, e.y - dy * .3, e.z + .7, 2.0, .6)], 110, k=.4, col=c, top=1.25, low=.72)
    for i in range(int(m * .4), m - 8, 2):      # moss that hangs
        p = C_[i]; l = 2.4 + 3.4 * ((i * .618) % 1); w = W(i / m); M.hull([p + Vector((a * .8, b * .25, -w * .7)) for a in (-1, 1) for b in (-1, 1)] + [p + Vector((.3 * math.sin(i), 0, -w * .7 - l))], ('#6f7d3f', '#5d6b38')[i // 2 % 2])
    # a door between the feet, steps cut in the wood, a window where a knot was
    with M.at(0, -1.0, 0, rz=.5):
        with M.at(0, -5.0, .4): arch_door(M, 1.7, 3.0, '#a98258', '#a8432e', m=5)
        with M.at(.4, -3.9, 9.2): round_win(M, .9, '#a98258', n=9, col='#ffd98a')
    for k in range(13):
        a = -.9 + .42 * k; z = 2.2 + 1.45 * k; i = min(m, round((z + 3) / 47 * m * .62)); c = C_[i]; 
        with M.at(c.x, c.y, z, rz=a), M.at(0, -W(i / m) * 1.04 - .5, 0): M.box(1.7, 1.5, .28, '#a98258', plane=.05); rod(M, (0, -.5, -.1), (0, .6, -1.1), .13, BK_, n=4)
    # the lantern, on its chain
    L = _w(49.13, 19.86, 9.07); s = 11.5; n = 8; hk = C_[-1]
    PR = [(-.44, .19), (-.22, .345), (.12, .365), (.36, .2)]
    for k in range(5):
        z = hk.z - .5 - 1.0 * k; 
        if z < L.z + .62 * s: break
        with M.at(hk.x, hk.y, z, rx=math.pi / 2, ry=0 if k % 2 else math.pi / 2): M.ring(.34, 0, .24, .3, 7, '#3f3a44')
    with M.at(*L):
        f = lambda j, q, o=0.: Vector(((PR[q][1] + o) * s * math.cos(TAU * j / n), (PR[q][1] + o) * s * math.sin(TAU * j / n), PR[q][0] * s))
        for q in range(3):
            for j in range(n): G_.append(([M.M @ v for v in (f(j, q), f(j + 1, q), f(j + 1, q + 1), f(j, q + 1))], ('#ffb347' if j % 2 else '#ffbe58', '#ffe09a' if j % 2 else '#ffe8b0', '#ffb347' if j % 2 else '#ffbe58')[q]))
        for j in range(n): M.beam([f(j, q, .012) for q in range(4)], .27, '#3f3a44', n=4)
        for q in (1, 2): M.beam([f(j, q, .012) for j in range(n + 1)], .2, '#3f3a44', n=4)
        M.turned([(-.6 * s, .8), (-.56 * s, 1.6), (-.45 * s, 2.7), (-.43 * s, 2.0)], n, '#3f3a44', plane=.1); M.turned([(.34 * s, 2.2), (.35 * s, 3.9), (.4 * s, 3.9), (.5 * s, 2.2), (.6 * s, .8), (.66 * s, .5)], n, '#4a4550', plane=.14); M.turned([(-.62 * s, .5), (-.7 * s, 1.0), (-.92 * s, .1)], 8, '#a8432e', plane=.06)
        for j in range(n): a = TAU * (j + .5) / n; M.hull([(3.7 * math.cos(a) + x, 3.7 * math.sin(a) + y, .37 * s) for x in (-.3, .3) for y in (-.3, .3)] + [(4.1 * math.cos(a), 4.1 * math.sin(a), .25 * s)], '#4a4550')
    return done(M, 2.4, .55, (.88, 1.1), rays=48)


# ================================================================== the Drowned Spires: pale stone, copper, bells
ST_, SL, SD_, COP_, COPL_, COPD_, TIL, TILD = '#dad4c8', '#ece7dc', '#c3bcae', '#5c9f8b', '#74b09c', '#4a8374', '#b8583c', '#9d4a34'
SPR = ('#4fc0c8', '#f0b84a', '#e0705a', '#7fd0a0')
def awin(M, w, h, lit=True, m=4): arch_win(M, w, h, SD_, m=m, lit=lit, col='#ffd58c')


def dome(M, R, z0, H, n=16, ribs=8, lamp=True):
    Q = [(math.sin(a) * H, math.cos(a) * R) for a in (0, .2, .42, .66, .9, 1.13, 1.33)]
    M.turned([(z0 + h, r) for h, r in Q], n, lambda i, j: (COPD_, COP_, COP_, COP_, COPL_, COPL_)[i], crisp=9)
    for k in range(ribs): a = TAU * (k + .5) / ribs; M.beam([((r + .06) * math.cos(a), (r + .06) * math.sin(a), z0 + h) for h, r in Q], .035 * R, COPL_, n=4, end=.018 * R)
    z = z0 + Q[-1][0]; s = R * .2
    M.turned([(z - .3 * s, s * 1.35), (z + .3 * s, s * 1.35), (z + .35 * s, s)], 8, SL, plane=.05 * s)
    for k in range(6): a = TAU * k / 6; rod(M, (s * .95 * math.cos(a), s * .95 * math.sin(a), z + .3 * s), (s * .95 * math.cos(a), s * .95 * math.sin(a), z + 2.4 * s), .13 * s, SL, n=5)
    if lamp:
        for j in range(6): a, b = TAU * j / 6, TAU * (j + 1) / 6; G_.append(([M.M @ Vector((.58 * s * math.cos(q), .58 * s * math.sin(q), z + h * s)) for q, h in ((a, .4), (b, .4), (b, 2.3), (a, 2.3))], '#ffe2a0' if j % 2 else '#fff0c0'))
    M.turned([(z + 2.3 * s, s * .9), (z + 2.4 * s, s * 1.35), (z + 2.7 * s, s * 1.3), (z + 3.4 * s, s * .75), (z + 4.0 * s, .1)], 8, COP_, plane=.05 * s); rod(M, (0, 0, z + 3.9 * s), (0, 0, z + 5.6 * s), .07 * s, GLD, n=4); M.chunk(0, 0, z + 4.6 * s, .3 * s, .3 * s, .3 * s, GLD, n=11, sq=1)


def basilica():
    """you can row up to its steps. The glass over the door still has all twelve petals"""
    M = Model(1850); Q = lambda a, z: [(-a, -a, z), (a, -a, z), (a, a, z), (-a, a, z)]
    M.loft([Q(14.4, -6), Q(14.1, .6), Q(13.5, 1.0), Q(13.4, 9.6)], ST_, plane=.4, crisp=.3); M.loft([Q(13.3, 9.4), Q(14.4, 9.9), Q(14.4, 10.7), Q(13.6, 11.0)], SL, plane=.2)
    for k in range(4):
        with M.at(rz=k * math.pi / 2):
            if k:
                for x in (-8.6, -4.3, 0, 4.3, 8.6):
                    with M.at(x, -13.45, 2.2): awin(M, 2.0, 5.6, (k + round(x)) % 2 == 0, 5)
                for x in (-10.8, -6.45, -2.15, 2.15, 6.45, 10.8): M.hull([(x + a, -13.3 - y, z) for a in (-.45, .45) for y, z in ((0, -2), (1.6, -2), (1.3, 5), (.3, 8.6), (0, 8.8))], SD_, plane=.12)
            with M.at(12.3, -12.3, 0):
                M.turned([(9, 2.5), (14.2, 2.4), (14.3, 2.9), (14.9, 2.9), (15.0, 2.3)], 12, lambda i, j: ST_ if i == 0 else SL, plane=.14, crisp=.4)
                for q in range(6): a = TAU * (q + .5) / 6; M.beam([(2.0 * math.cos(a), 2.0 * math.sin(a), 14.9), (2.0 * math.cos(a), 2.0 * math.sin(a), 17.8)], .3, SL, n=6)
                M.turned([(17.6, 2.3), (17.7, 2.8), (18.3, 2.8), (18.4, 2.4)], 12, SL, plane=.1); M.turned([(18.3, 2.4), (19.2, 2.45), (20.4, 2.0), (21.3, 1.1), (22.0, .4), (23.4, .08)], 12, COP_, crisp=9); M.chunk(0, 0, 23.4, .26, .26, .26, GLD, n=9, sq=1)
    B = 12.5; M.turned([(10.7, B * 1.02), (17.5, B)], 16, ST_, crisp=9, turn=math.pi / 16); M.turned([(17.4, B), (17.8, B * 1.08), (18.8, B * 1.08), (18.9, B * 1.0)], 16, SL, plane=.2, turn=math.pi / 16)
    for k in range(16):
        with out(M, TAU * k / 16, B * 1.0, 11.6): awin(M, 2.1, 5.0, k % 3 != 2, 4)
        with out(M, TAU * (k + .5) / 16, B * 1.02, 0): M.hull([(x, y, z) for x in (-.38, .38) for y, z in ((.3, 10.9), (-.6, 10.9), (-.45, 17.6), (.3, 17.6))], SL, plane=.08)
    dome(M, B * 1.0, 18.8, 13.5)
    # the front: a gable with the round window, a deep door, steps down into the water
    w = 9; M.hull([(x, y, z) for x in (-w, w) for y in (-21, -11) for z in (-6, 15)], SL, plane=.3); M.hull([(x, y, z) for y in (-21, -12) for x, z in ((-w, 14.8), (w, 14.8), (0, 22))], SL, plane=.25)
    for s in (-1, 1):
        for i in range(4): u0, u1 = i / 4, (i + 1) / 4; f = lambda u: (s * (w + 1.3) * (1 - u), 14.7 + 7.6 * u); a, b = f(u0), f(min(1, u1 + .03)); M.hull([(x, y, z + d) for y in (-21.9, -11.5) for (x, z) in (a, b) for d in (0, .42)], TIL if i % 2 else '#c0634a', plane=.1)
        M.hull([(s * w + a, -20.8 + b, z) for a in (-1.4, 1.4) for b in (-1.4, 1.4) for z in (-6, 16.4)], ST_, plane=.24)
        with M.at(s * w, -20.8, 16.3): M.turned([(0, 1.7), (.3, 1.9), (.8, 1.9), (.9, 1.3), (3.2, .9), (5.4, .1)], 4, lambda i, j: SL if i < 3 else COP_, turn=math.pi / 4, plane=.1); M.chunk(0, 0, 5.5, .24, .24, .24, GLD, n=9, sq=1)
        with M.at(s * 5.5, -21.0, .6): awin(M, 2.4, 5.4, False, 5)
    with M.at(0, -21.05, .1): 
        for q, (ww, hh) in enumerate(((6.6, 9.6), (5.6, 8.8))): A, I = arch(ww, hh, 8), arch(ww - 1.0, hh - .5, 8); M.loft([[(a, y, b) for y, (a, b) in ((-.9 + .4 * q, p), (.2, p), (.2, r), (-.9 + .4 * q, r))] for p, r in zip(A, I)], (SL, SD_)[q], plane=.1, crisp=.5)
        arch_door(M, 3.6, 7.2, SD_, '#7a4a3a', m=6)
    cy = 14.2; p = lambda a, r, y: Vector((r * math.cos(a), y, cy + r * math.sin(a))); n = 12
    M.loft([[p(a, r, y) for r, y in ((3.2, -21.5), (3.9, -21.5), (4.1, -20.8), (3.2, -20.8))] for a in [TAU * k / 24 for k in range(25)]], GLD, plane=0, caps=False)
    for k in range(n):
        a, b = TAU * k / n, TAU * (k + 1) / n; G_.append(([p(a + .05, .95, -21.2), p(b - .05, .95, -21.2), p(b - .05, 3.0, -21.2), p((a + b) / 2, 3.2, -21.2), p(a + .05, 3.0, -21.2)], SPR[k % 4])); rod(M, p(a, .8, -21.25), p(a, 3.3, -21.25), .1, SD_, n=4)
    G_.append(([p(TAU * k / 10, .75, -21.25) for k in range(10)], '#fff0c0'))
    for k in range(7):
        with M.at(0, -22.2 - 1.1 * k, -.5 - .5 * k): M.box(14 + 1.4 * k, 1.4, 1.0, SL if k % 2 else ST_, plane=.12)
    # pigeons, and washing between two of the little domes: somebody keeps house up here
    P = [(-9.6, -13.6, 13.6), (0, -14.4, 12.2), (9.6, -13.6, 13.6)]
    return done(M, 3.0, .55, (.88, 1.08), rays=48)


def campanile():
    """a little out of true, like everybody who has stood in water for a long time. The city's lamp hangs under its gold bell. It leans in the model"""
    M = Model(1851); b = 4.6; h = 41
    with M.at(ry=.05, rx=-.035):
        shaft(M, [(-5, b * 1.12), (1.2, b * 1.09), (1.7, b * 1.05), (h, b)], 4, ST_, plane=.34); zs = [8 + 6.6 * k for k in range(5)]
        for z in zs: ledge(M, z, b * (1.05 - .05 * z / h), h=.5, o=.28, c=SL)
        for k in range(4):
            with M.at(rz=k * math.pi / 2):
                for i, z in enumerate([2.6] + [z + 1.4 for z in zs]):
                    r = b * (1.05 - .05 * z / h)
                    for x in ((-1.75, 1.75) if i else (0,)):
                        with M.at(x, -r - .02, z):
                            if i or k: awin(M, 1.35, 3.3, (i * 3 + k + (x > 0)) % 3 != 0)
                            else: arch_door(M, 2.0, 3.8, SL, '#7a4a3a', m=5)
                for s in (-1, 1): M.hull([(s * b * q + a, -b * q - .2 + c, z) for q, z in ((1.05, 1.5), (1.0, h)) for a in (-.6, .6) for c in (-.12, .6)], SL, plane=.12)
        ledge(M, h + .1, b, h=.9, o=.7, c=SL)
        for k in range(4):
            with M.at(rz=k * math.pi / 2):
                archwall(M, 2 * b - (0 if k % 2 else 2.4), h + .5, h + 11, 1.2, 5.6, 9.2, ST_, m=8, y=-b + .6 + (0 if k % 2 else .03), plane=.3); [rod(M, (x, -b + .3, h + .5), (x, -b + .3, h + 1.9), .13, SL, n=4) for x in (-2, -1, 0, 1, 2)]; rod(M, (-2.8, -b + .3, h + 2), (2.8, -b + .3, h + 2), .16, SL, n=4)
        ledge(M, h + 11.4, b, h=.9, o=.75, c=SL); M.beam([(-4, 0, h + 10), (4, 0, h + 10)], .4, '#6b4a34', n=4)
        with M.at(0, 0, h + 9.6): M.turned([(-5.0, 2.6), (-4.9, 2.75), (-4.4, 2.55), (-3.4, 1.95), (-1.8, 1.6), (-.7, 1.3), (-.2, .5), (0, .1)], 14, GLD, caps=False, plane=.1, crisp=.4); M.chunk(0, 0, -5.0, .5, .5, .6, '#4a4650', n=11, sq=1)
        M.turned([(h + .6, .9), (h + 1.0, 1.3), (h + 1.9, 1.5), (h + 2.0, 1.1)], 9, '#4a4650'); [G_.append(([M.M @ Vector((1.1 * math.cos(TAU * (j + q) / 7), 1.1 * math.sin(TAU * (j + q) / 7), h + 2)) for q in (0, 1)] + [M.M @ Vector((0, 0, h + 3.4))], '#ffe2a0' if j % 2 else '#fff0c0')) for j in range(7)]
        # the roof in courses, a tile or two on holiday
        for i in range(5):
            u0, u1 = i / 5, (i + 1) / 5; f = lambda u: 5.6 * (1 - u) * (1 - .14 * math.sin(u * math.pi)) + .08; z = h + 11.8; M.loft([[(x * r, y * r, zz) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for r, zz in ((f(u0) + .1, z + 13 * u0 - .1), (f(u0) + .14, z + 13 * u0 + .3), (f(u1), z + 13 * u1 + .15))], TIL if i % 2 else '#c0634a', plane=.16)
        for x in (-1, 1):
            for y in (-1, 1):
                with M.at(x * 4.5, y * 4.5, h + 11.8): M.turned([(-.1, .85), (1.4, .8), (1.5, 1.05), (1.9, 1.05), (2.0, .75), (4.8, .06)], 4, lambda i, j: SL if i < 4 else COP_, turn=math.pi / 4, plane=.08)
        rod(M, (0, 0, h + 24.4), (0, 0, h + 27.4), .14, GLD, n=4); M.chunk(0, 0, h + 25.4, .55, .55, .55, GLD, n=12, sq=1)
        with M.at(0, 0, h + 27.0, rz=.6): M.hull([(x, y, z) for y in (-.1, .1) for x, z in ((-1.3, 0), (.5, .5), (1.5, 0), (.5, -.4))], GLD)
        # scaffolding they never took down; the ringer's basket
        for x in (-3.4, -.4): rod(M, (x, -b * 1.05 - 1.7, -5), (x, -b * 1.04 - 1.6, 22), .16, '#8d6a50', n=4)
        for z in (14.4, 21.2):
            with M.at(-1.9, -b * 1.05 - .9, z): M.box(4.4, 1.9, .25, '#a47c58', plane=.05)
        rod(M, (-3.4, -b * 1.05 - 1.7, 8), (-.4, -b * 1.05 - 1.7, 14), .11, '#8d6a50', n=4)
    return done(M, 2.4, .55, (.86, 1.08), rays=48)


def clock():
    """it stopped when the water reached the bell floor of the fish market"""
    M = Model(1852); b = 3.7; h = 22
    shaft(M, [(-5, b * 1.12), (1.2, b * 1.08), (1.7, b * 1.04), (h, b)], 4, ST_, plane=.3); ledge(M, 7.6, b * 1.03, h=.45, o=.25, c=SL); ledge(M, 14.4, b * 1.01, h=.45, o=.25, c=SL)
    for k in range(4):
        with M.at(rz=k * math.pi / 2):
            for i, z in enumerate((2.4, 9.0)):
                with M.at(0, -b * 1.035, z):
                    if i or k: awin(M, 1.5, 3.4, (i + k) % 2 == 0)
                    else: arch_door(M, 1.7, 3.3, SL, '#4a6a74', m=5)
            with M.at(0, -b - .02, 18.3):
                n = 16; C_ = [(2.7 * math.cos(TAU * j / n), 2.7 * math.sin(TAU * j / n)) for j in range(n)]; poly(M, [(x * 1.12, z * 1.12) for x, z in C_], -.3, .2, GLD, plane=.06); poly(M, C_, -.38, 0, '#f6edd2')
                for j in range(12): a = TAU * j / 12; rod(M, (2.1 * math.sin(a), -.4, 2.1 * math.cos(a)), (2.45 * math.sin(a), -.4, 2.45 * math.cos(a)), .1, '#33404a', n=4)
                for a, l, w in ((2.0, 1.95, .1), (-1.1, 1.3, .15)): rod(M, (-.35 * math.sin(a), -.45, -.35 * math.cos(a)), (l * math.sin(a), -.45, l * math.cos(a)), w, '#33404a', n=4)
            for s in (-1, 1): M.hull([(s * b * q + a, -b * q - .16 + c, z) for q, z in ((1.04, 1.5), (1.0, h)) for a in (-.5, .5) for c in (-.1, .5)], SL, plane=.1)
            archwall(M, 2 * b - (0 if k % 2 else 1.9), h + .5, h + 6.6, .95, 4.4, 5.2, ST_, m=7, y=-b + .48 + (0 if k % 2 else .03), plane=.24)
    ledge(M, h + .1, b, h=.8, o=.6, c=SL); ledge(M, h + 6.9, b, h=.8, o=.65, c=SL)
    M.beam([(-3.2, 0, h + 6), (3.2, 0, h + 6)], .3, '#6b4a34', n=4)
    with M.at(0, 0, h + 5.7): M.turned([(-2.9, 1.75), (-2.6, 1.7), (-1.9, 1.25), (-.9, 1.0), (-.3, .7), (0, .1)], 12, GLD, caps=False, plane=.08, crisp=.4)
    M.loft([[(x * r, y * r, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for r, z in ((4.4, h + 7.1), (4.5, h + 7.5), (3.0, h + 10.2), (1.7, h + 14.8), (.1, h + 22.4))], lambda i, j: (COPD_, COP_, COP_, COPL_)[i], plane=.2)
    for x in (-1, 1):
        for y in (-1, 1):
            with M.at(x * 3.6, y * 3.6, h + 7.2): M.turned([(-.1, .7), (1.1, .65), (1.2, .85), (1.5, .85), (4.0, .05)], 4, lambda i, j: SL if i < 3 else COP_, turn=math.pi / 4, plane=.06)
    rod(M, (0, 0, h + 22), (0, 0, h + 24.4), .1, GLD, n=4); M.chunk(0, 0, h + 22.9, .4, .4, .4, GLD, n=11, sq=1); return done(M, 2.0, .55, (.86, 1.08))


# ---- what a tower in these waters is put together from: 3 half its width; a floor is 3.75 high. '@1' its stone
def tw_round(n, z, r): return [(r / math.cos(math.pi / n) * math.cos(TAU * (j + .5) / n - math.pi / 2), r / math.cos(math.pi / n) * math.sin(TAU * (j + .5) / n - math.pi / 2), z) for j in range(n)]
def tfoot(n):
    def f(): M = Model(1860); M.loft([tw_round(n, z, r) for z, r in ((-6, 3.5), (1.0, 3.3), (1.5, 3.08), (1.75, 3.06))], lambda i, j: '@1:.86' if i == 0 else '@1:1.05', plane=.1); [M.chunk(3.4 * math.cos(a), 3.4 * math.sin(a), .1, .9, .9, .5, '#5f6b38', n=10, sq=.9) for a in (.6, 2.4, 3.9, 5.4)]; return done(M, 1.2)
    return f
def tfloor(n, kind):
    def f():
        M = Model(1861 + kind); M.loft([tw_round(n, z, r) for z, r in ((0, 3.05), (3.75, 3.02))], '@1', caps=False)
        M.loft([tw_round(n, z, r) for z, r in ((-.22, 3.02), (-.16, 3.2), (.16, 3.2), (.24, 3.02))], SL, caps=False, plane=.05)
        if n == 4:
            for x in (-1, 1):
                for y in (-1, 1): M.hull([(x * 3.0 + a, y * 3.0 + b, z) for a in (-.42, .42) for b in (-.42, .42) for z in (.1, 3.66)], SL, plane=.07)
        for k in range(0, n, 1 if n == 4 else 2):
            with M.at(rz=TAU * k / n), M.at(0, -3.04, .75):
                if (k + kind) % 4 != 3: awin(M, 1.15, 2.2, (k * 3 + kind * 2) % 5 < 3)
                elif kind == 1: rod(M, (-1.2, -.35, 1.6), (1.2, -.35, 1.6), .05, '#cdb78e', n=3); [quads(M, [((x, -.36, 1.6), (x + .6, -.36, 1.6), (x + .62, -.42, .5), (x + .02, -.42, .5))], c, t=.04) for x, c in ((-1.0, '#b8583c'), (.2, '#5a8296'))]
        return done(M, 1.0)
    return f
def tbelfry(n):
    """6.3 high, a bell in it"""
    def f():
        M = Model(1865); M.loft([tw_round(n, z, r) for z, r in ((-.3, 3.0), (-.1, 3.4), (.35, 3.4), (.36, 1.6))], SL, plane=.08)
        if n == 4:
            for k in range(4):
                with M.at(rz=k * math.pi / 2): archwall(M, 6 - (0 if k % 2 else 1.6), .3, 6.2, .8, 3.6, 5.2, '@1', m=7, y=-2.6 + (0 if k % 2 else .02), plane=.2)
        else:
            for k in range(8): a = TAU * (k + .5) / 8; M.beam([(2.75 * math.cos(a), 2.75 * math.sin(a), .3), (2.75 * math.cos(a), 2.75 * math.sin(a), 5.2)], .42, '@1', n=6)
            M.loft([tw_round(8, z, r) for z, r in ((5.0, 2.3), (5.0, 3.05), (6.2, 3.05), (6.2, 2.3))], '@1', caps=False, plane=.08)
        M.loft([tw_round(n, z, r) for z, r in ((6.1, 3.0), (6.25, 3.42), (6.85, 3.42), (6.95, 3.0))], SL, plane=.08); M.beam([(-2.5, 0, 5.5), (2.5, 0, 5.5)], .22, '#6b4a34', n=4)
        with M.at(0, 0, 5.3): M.turned([(-2.1, 1.5), (-1.9, 1.45), (-1.4, 1.02), (-.6, .8), (-.2, .5), (0, .1)], 11, GLD, caps=False, plane=.05, crisp=.4)
        return done(M, 1.4)
    return f
def tpin(): M = Model(1866); M.turned([(-.1, .52), (1.5, .48), (1.6, .66), (1.85, .66), (4.0, .05)], 4, lambda i, j: SL if i < 3 else '@1:.95', turn=math.pi / 4, plane=.05); return done(M, .8)
def ttop(kind):
    def f():
        M = Model(1867)
        if kind == 'dome': dome(M, 3.15, 0, 3.45, 12, 6)
        elif kind == 'onion': M.turned([(q * 6.3, r * 3.18) for q, r in ((0, .86), (.12, 1.02), (.28, 1.1), (.45, .96), (.6, .66), (.75, .36), (.9, .14), (1, .05))], 12, lambda i, j: (COPD_, COP_, COP_, COP_, COPL_, COPL_, COPL_)[i], crisp=9); [M.beam([(r * 3.24 * math.cos(a), r * 3.24 * math.sin(a), q * 6.3) for q, r in ((0, .86), (.12, 1.02), (.28, 1.1), (.45, .96), (.6, .66), (.75, .36), (.9, .14))], .12, COPL_, n=4, end=.05) for a in [TAU * k / 6 for k in range(6)]]; rod(M, (0, 0, 6.1), (0, 0, 7.8), .08, GLD, n=4); M.chunk(0, 0, 6.8, .3, .3, .3, GLD, n=10, sq=1)
        elif kind == 'broken':
            for k in range(4):
                with M.at(rz=k * math.pi / 2): t = (3.8, 1.6, 2.9, .9, 3.8); M.hull([(x, y, z) for y in (-3.0, -2.3) for x, z in ((-3, -.1), (3, -.1), (-3, t[k]), (-1.1, t[k] * .8), (.4, .35 * t[k] + .3), (3, t[k + 1]))] if t[k] > 9 else [(x, y, z) for y in (-3.0, -2.3) for x, z in ((-3, -.1), (.2, -.1), (-3, t[k]), (-1.2, t[k] * .82), (.2, .45 * t[k]))], '@1', plane=.14); M.hull([(x, y, z) for y in (-3.0, -2.3) for x, z in ((0, -.1), (3, -.1), (0, .4 * t[k] + .1), (3, t[k + 1]), (1.6, t[k + 1] * .62))], '@1:.96', plane=.14)
            M.beam([(1.2, .8, -.2), (1.4, .7, 1.8), (1.0, .4, 3.0)], .2, '#7a6058', n=5, end=.12); crown(M, [(1.0, .4, 3.7, 1.9, .7), (-.2, -.3, 3.1, 1.2, .7), (1.9, 1.1, 3.0, 1.1, .7)], 90, k=.14, col='#6d8a4a', top=1.2); M.box(5.0, 5.0, .3, SD_, plane=0)
        else:
            H, c, n_ = dict(tile=(5.7, ('#c0634a', TIL), 3), slate=(10.8, ('#5a6470', '#4d5763'), 4), copper=(10.8, (COP_, COPL_), 4))[kind]
            for i in range(n_):
                u0, u1 = i / n_, (i + 1) / n_; f_ = lambda u: 3.66 * (1 - u) * (1 - .16 * math.sin(u * math.pi)) + .06; M.loft([[(x * r, y * r, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for r, z in ((f_(u0) + .06, H * u0 - .1), (f_(u0) + .1, H * u0 + .2), (f_(u1), H * u1 + .1))], c[i % 2], plane=.09)
            rod(M, (0, 0, H - .2), (0, 0, H + 1.7), .08, GLD, n=4); M.chunk(0, 0, H + .5, .28, .28, .28, GLD, n=10, sq=1); quads(M, [((.06, 0, H + 1.6), (.06, 0, H + 1.1), (1.0, 0, H + 1.35))], GLD, t=.05)
        return done(M, 1.6)
    return f


def arcade(rail):
    """one bay, 5.5 wide, from -3 to 6.2, 2.4 thick"""
    def f():
        M = Model(1870); archwall(M, 5.5, 0, 9.2, 2.2, 4.0, 8.0, '@1', m=8, y=0, plane=.16)
        for y in (-1.15, 1.15): A, I = arch(4.7, 8.4, 8), arch(4.0, 8.0, 8); M.loft([[(a, yy, b) for yy, (a, b) in ((y - .12, p), (y + .12, p), (y + .12, q), (y - .12, q))] for p, q in zip(A, I)], SL)
        for x in (-2.75, 2.75): M.hull([(x + a, b, z) for a in (-.01 if x > 0 else -.0, .0 if x > 0 else .01) for b in (-1.5, 1.5) for z in (0, 1)] + [(x - math.copysign(.95, x), b, z) for b in (-1.5, 1.5) for z in (0, 4.0)] + [(x, b, 4.2) for b in (-1.4, 1.4)], '@1:.9')
        with M.at(0, 0, 9.35): M.box(5.52, 3.1, .42, SL, plane=.07)
        if rail:
            for x in (-1.85, 0, 1.85): M.turned([(9.5, .16)] * 0 + [(9.5, .15), (9.8, .22), (10.3, .13)], 7, SL) if 0 else rod(M, (x, -1.3, 9.5), (x, -1.3, 10.35), .14, SL, n=6)
            with M.at(0, -1.3, 10.45): M.box(5.52, .4, .22, SL, plane=.05)
        return done(M, 1.6)
    return f


def seawall(kind):
    """one bay of the old city's wall, 5.6 wide, its top at 0; the land lies behind it"""
    def f():
        M = Model(1874 + kind); M.hull([(x, y, z) for x in (-2.8, 2.8) for y, z in ((-.0, -.4), (-.7, -14), (.9, -.4), (.9, -14))], '@1', plane=0)
        with M.at(0, 1.9, -.2): M.box(5.62, 4.7, .45, SL, plane=.08)
        with M.at(-2.8, 0, 0): M.hull([(x, y, z) for x in (-.55, .55) for y, z in ((-.9, -1.0), (-1.9, -5), (-2.3, -14), (.3, -.7), (.3, -14))], '@1:.94', plane=.12)
        if kind < 2:
            with M.at(0, -.42, -6.6): A, I = arch(3.7, 5.2, 6), arch(2.8, 4.7, 6); M.loft([[(a, y, b) for y, (a, b) in ((-.25, p), (.2, p), (.2, q), (-.25, q))] for p, q in zip(A, I)], SL, plane=.05); poly(M, I, -.02, .2, '#2f3b44')
        if kind == 0: [rod(M, (x, -.5, -6.6), (x, -.5, -2.2), .08, IRON, n=4) for x in (-.9, -.3, .3, .9)]; rod(M, (-1.3, -.5, -4.2), (1.3, -.5, -4.2), .08, IRON, n=4)
        elif kind == 1: M.chunk(-1.6, -.1, -.1, 1.0, .5, .5, '#6d8a4a', n=11, sq=.9); M.chunk(-1.8, -.5, -1.3, .7, .35, 1.0, '#5f7a42', n=11, sq=.9); M.chunk(-1.5, -.5, -2.6, .4, .3, .8, '#6d8a4a', n=10, sq=.9)
        else: [M.hull([(x + a, -.65 + b, z + c) for a in (-.6, .6) for b in (-.1, .3) for c in (-.4, .4)], SL if q else '@1:1.06', plane=.09) for x, z, q in ((-.9, -1.9, 1), (.9, -3.0, 0), (-.5, -4.4, 0), (1.2, -5.4, 1))]
        return done(M, 1.2)
    return f


# ================================================================== Inis Ceo: the great horn
BRS = ('#b98a44', '#c99c54', '#a87a3a'); GRN_ = '#6f9a84'


def horn():
    """when the fog is thickest you feel it before you hear it. x to the landing; it stands on two trestles, its mouth over the way in"""
    M = Model(1880); C_ = curve([(-7, 0, -2), (-9.5, 0, 8), (-6, 0, 17), (3, 0, 22.5), (13, 0, 23), (22, 0, 21.5)], 5); m = len(C_) - 1; n = 16; r0, r1 = 1.7, 10.2; rad = lambda t: r0 * (1 + .9 * t) + (r1 - 1.9 * r0) * t ** 4.2
    def fr(i): d = (C_[min(i + 1, m)] - C_[max(i - 1, 0)]).normalized(); u = Vector((0, 1, 0)); return d, u, d.cross(u).normalized()
    R = []
    for i, c in enumerate(C_): d, u, v = fr(i); R.append([c + (u * math.cos(TAU * j / n) + v * math.sin(TAU * j / n)) * rad(i / m) for j in range(n)])
    M.loft(R, lambda i, j: GRN_ if (i * 7 + j * 5) % 23 == 0 and i < 20 else BRS[(i // 2) % 3], plane=0, caps=False)
    for i in (3, 8, 13, 18, 22):      # the hoops, with a head on every bolt
        d, u, v = fr(i); r = rad(i / m); ring = lambda q, o: [C_[i] + d * o + (u * math.cos(TAU * j / n) + v * math.sin(TAU * j / n)) * q for j in range(n)]; M.loft([ring(r * 1.0, -.45), ring(r * 1.09 + .05, -.35), ring(r * 1.09 + .05, .35), ring(r * 1.0 + .1, .45)], BRZL, caps=False, plane=.05)
    d, u, v = fr(m); P = [C_[-1] + (u * math.cos(TAU * j / n) + v * math.sin(TAU * j / n)) * r1 * .99 for j in range(n + 1)]; M.beam(P, .62, BRZL, n=6)
    kf = 21      # inside: brass that turns to fire
    ring = lambda i, k: [C_[i] + (fr(i)[1] * math.cos(TAU * j / n) + fr(i)[2] * math.sin(TAU * j / n)) * rad(i / m) * k for j in range(n)]
    for i in range(kf, m):
        a, b = ring(i, .955), ring(i + 1, .955); t = (i - kf) / (m - kf); c = ('#ff9e40', '#e8852e', '#b9661f', '#7d4a1c')[min(3, int(t * 4))]
        if t < .5: [G_.append(([a[(j + 1) % n], a[j], b[j], b[(j + 1) % n]][::-1], c)) for j in range(n)]
        else: b_ = bmesh.new(); VA, VB = [b_.verts.new(p) for p in a], [b_.verts.new(p) for p in b]; [b_.faces.new((VA[j], VA[(j + 1) % n], VB[(j + 1) % n], VB[j])[::-1]) for j in range(n)]; M._add(b_, c, asis=True)
    a, b = ring(kf, .95), ring(kf, .5); [G_.append(([a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]], '#ffb052')) for j in range(n)]; G_.append((b, '#ffe6a6'))
    # what carries it: two trestles with their feet deep in the rock
    for x, z, w in ((2, 20.4, 3.4), (13, 19.6, 4.4)):
        f = lambda s, t: Vector((x, s * (w * 1.9 * (1 - t) + 1.5 * t), -9 + (z + 9) * t))
        for s in (-1, 1): M.beam([f(s, 0), f(s, 1)], .75, '#5f4a3c', n=6, end=.58); rod(M, f(s, .1) + Vector((-3.4, 0, 0)), f(s, .72), .36, '#6d5545', n=5)
        T = (.34, .56, .78, .98)
        for t in T: M.beam([f(-1, t) - Vector((0, .5, 0)), f(1, t) + Vector((0, .5, 0))], .38, '#6d5545', n=4)
        for i, (p, q) in enumerate(zip(T, T[1:])): s = 1 if i % 2 else -1; rod(M, f(s, p), f(-s, q), .25, '#7a604e', n=4)
        M.hull([(x + a, b, z + c) for a in (-.7, .7) for b in (-2.6, 2.6) for c in (-.3, .9)] , '#5f4a3c', plane=.14)
    # the walk of whoever polishes it, a wheel for the steam, and birds that do not mind
    for k in range(5):
        with M.at(3.8 + 2.0 * k, -3.3 - .32 * k, 18.6): M.box(1.9, 1.7, .22, ('#8d6d56', '#7d5f4a')[k % 2], plane=.04)
    rod(M, (3.0, -4.1, 19.9), (12.6, -5.6, 19.9), .1, '#5f4a3c', n=4); [rod(M, (3.2 + 2.3 * k, -4.1 - .37 * k, 18.6), (3.2 + 2.3 * k, -4.1 - .37 * k, 19.9), .1, '#5f4a3c', n=4) for k in range(5)]
    with M.at(-8.6, -2.2, 4.4, rx=math.pi / 2): M.ring(1.3, 0, .28, .3, 12, '#a8432e'); [rod(M, (-1.3 * math.cos(a), -1.3 * math.sin(a), 0), (1.3 * math.cos(a), 1.3 * math.sin(a), 0), .1, '#a8432e', n=4) for a in (0, 1.05, 2.1)]
    M.loft([[(-7 + 2.9 * q * math.cos(TAU * j / 10), 2.9 * q * math.sin(TAU * j / 10), z) for j in range(10)] for z, q in ((-6, 1.1), (.6, 1.05), (1.0, .8), (1.4, .75))], '#8d8b84', plane=.2)
    from ships import gull
    gull(M, 8.6, 0, 27.4, rz=.4, s=1.9); gull(M, 12.4, .6, 27.8, rz=2.2, s=1.9)
    return done(M, 2.6, .55, (.86, 1.1), rays=48)


def pipe():
    M = Model(1881); M.turned([(-3, 1.7), (.5, 1.5), (1.0, 1.2), (9, 1.02), (15.4, .86)], 10, '#8d8b84', plane=.1); M.turned([(5.0, 1.22), (5.8, 1.2)], 10, BRZL, caps=False); M.turned([(15.2, .9), (15.4, 1.3), (16.6, 1.25), (16.8, .9), (16.2, .7)], 10, lambda i, j: '#2f2b30' if i == 3 else '#a8432e', plane=.07)
    for k in range(9): rod(M, (-.4, -1.35 + .035 * k, 1.6 + 1.5 * k), (.4, -1.35 + .035 * k, 1.6 + 1.5 * k), .07, IRON, n=4)
    return done(M, 1.2)


def cairn():
    """everybody who came home put a stone on it. The lamp is at 9.3"""
    M = Model(1882); r = M.rnd
    for k in range(7):
        R = 3.3 - .42 * k; z = -.6 + 1.25 * k; n = max(4, 9 - k)
        for j in range(n): a = TAU * j / n + k * .7; block(M, R * .66 * math.cos(a), R * .66 * math.sin(a), z, 1.32, R * 1.9 / n + .42, R * .52, ('#7a7872', '#8d8b84', '#6b6a68', '#99968c')[(j * 3 + k) % 4], 5, .86, (0, 0), a, 0, (.06, .05))
    M.chunk(-1.6, -1.9, 1.7, .9, .7, .4, '#6d7a44', n=11); M.chunk(1.5, -.9, 4.4, .7, .6, .35, '#6d7a44', n=11); block(M, 0, 0, 7.6, .7, 1.2, 1.1, '#8d8b84', 6, .9, plane=.12)
    lantern(M, 0, 0, 9.7, 3.6); return done(M, 1.4)


def column(kind):
    """black, six sides, its top at 0, 1 in radius"""
    def f(): M = Model(1884 + kind); h = math.sin; R = lambda z, k: [(k * math.cos(TAU * j / 6 + math.pi / 6), k * math.sin(TAU * j / 6 + math.pi / 6), z + (.1 * math.cos(TAU * j / 6 + kind * 2) if z > -1 else 0)) for j in range(6)]; M.loft([R(-16, 1.0), R(-.1, .97), R(.0, .9)], lambda i, j: '#474a54' if i == 0 and j % 2 else '#3f424c' if i == 0 else '#6a6d76', plane=0); M.hull([(p[0] * .6 + .2 * h(kind), p[1] * .6, p[2] * .6 + .0) for p in R(0, .97)] + [(p[0] * .5, p[1] * .5, .12) for p in R(0, .97)], '#6d7a44') if kind == 1 else None; return done(M, 1.0, .4)
    return f


MODELS = {}
def add(name, f, lit=True, cls='big'):
    MODELS[name] = (cls, f, 0)
    if lit: MODELS[name + ' glow'] = ('big', glow(f), 0)
add('great whale', whale); add('great fluke', fluke, False); add('great icetower', icetower); add('great boardtree', board_tree, False)
add('great root', root); add('great basilica', basilica); add('great campanile', campanile); add('great clock', clock)
for n in (4, 8):
    add(f'sunk tfoot{n}', tfoot(n), False); add(f'sunk tbelfry{n}', tbelfry(n), False)
    for k in (0, 1): add(f'sunk tfloor{n}{"ab"[k]}', tfloor(n, k))
add('sunk tpin', tpin, False)
for k in ('tile', 'slate', 'copper', 'dome', 'onion', 'broken'): add('sunk ttop ' + k, ttop(k), k == 'dome')
add('sunk arcade', arcade(False), False); add('sunk arcade rail', arcade(True), False)
for k in range(3): add(f'sunk seawall{k + 1}', seawall(k), False)
add('great horn', horn); add('great pipe', pipe, False); add('great cairn', cairn)
for k in range(3): add(f'murk column{k + 1}', column(k), False)
LEVELS = {k: () for k in MODELS}
