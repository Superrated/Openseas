"""Stage 8, third part, second half: the one big thing of each smaller island of the Sleeping Sea and the Witch Waters (js/islands/sleep-isles.js, witch-isles.js). See giants.py."""
from giants import *
from capitals import CREAM_, ROSE_, GLD, MOSS_, WD_
from far_seas import pillow
import giants

WH, WHD, WHL = '#ece6ea', '#d3c9d6', '#fbf7f2'
SLT = ('#66707c', '#8d7fb8', '#9c8fc4', '#7f72aa')      # a night-cap


def cap_roof(M, z, r, h, bend, cols=('#8d7fb8', '#9c8fc4', '#7f72aa'), n=16, brim=1.18, tip='#dcae58'):
    """a roof that is a night-cap: a soft brim, and a point that has fallen asleep. bend: where the tip hangs, x"""
    S = [(-.04, brim * .94, 0), (-.05, brim, 0), (.05, brim * 1.02, 0), (.1, brim * .93, 0), (.3, .8, .02), (.5, .6, .08), (.7, .41, .22), (.86, .27, .46), (.95, .19, .74), (.93, .13, 1.0), (.82, .09, 1.18)]; R = []
    for i, (q, w, b) in enumerate(S): R.append([(r * w * (1 + (.025 * math.sin(j * 2.4 + i) if 0 < i < 5 else 0)) * math.cos(TAU * j / n) * (1 if i < 7 else .9) + bend * b, r * w * math.sin(TAU * j / n), z + h * q + (r * .05 * math.sin(j * TAU * 3 / n) if i < 4 else 0) - (math.cos(TAU * j / n) * r * w * .5 * (1 if bend > 0 else -1) if i > 7 else 0)) for j in range(n)])
    M.loft(R, lambda i, j: CREAM_ if i < 3 else cols[i % 2 if i < 7 else 2], plane=.12, crisp=.7); M.chunk(bend * 1.25, 0, z + h * .74, r * .15, r * .15, r * .15, tip, n=20, sq=1)


# ================================================================== The Long Breath: the clock
def breath():
    """one hand, two words. It fills when the sea comes in and sighs when it goes out; the wall has had to be made round for it"""
    M = Model(1911); n = 18
    P = [(-3.4, 11.4), (1.2, 11.0), (1.7, 9.8), (2.6, 8.9), (6, 8.9), (12, 8.3), (17, 7.4), (22, 7.5), (28, 8.4), (33, 8.4), (36.4, 7.2)]
    M.turned(P, n, lambda i, j: ('#b0a3b4', '#c2b6c4', '#d8cdd4', WH, WHL, WH, WHL, WH, WHL, WH)[i], plane=.2, crisp=.45)
    for z, r in ((9.3, 8.62), (19.4, 7.44)): M.turned([(z - .35, r), (z - .3, r + .35), (z + .3, r + .35), (z + .36, r)], n, ROSE_, plane=.08)
    cap_roof(M, 36.4, 8.1, 14.5, 9.0, n=18)
    # the face: a dish as big as a mill wheel; above it is IN, and day; below it is OUT, and night
    cy, rf = 27, 12.5; F = lambda a, r, e=0.: Vector((r * math.cos(a), -9.2 - e, cy + r * math.sin(a))); m = 32
    M.loft([[F(TAU * j / m, r, e) for j in range(m)] for r, e in ((6, -4), (rf + .7, -2.4), (rf + 1.7, -.6), (rf + 1.75, .5), (rf + 1.2, .95), (rf + .2, .95), (rf, .1))], lambda i, j: '#b0a3b4' if i < 2 else ('#e6b85c', '#f0ca78')[(j // 2) % 2], plane=.12, crisp=.5)
    up, dn = [F(math.pi * j / 14, rf + .1, .3) for j in range(15)], [F(math.pi + math.pi * j / 14, rf + .1, .3) for j in range(15)]
    M.loft([[p + Vector((0, .4, 0)) for p in up], up], '#fdf3dc'); M.loft([[p + Vector((0, .4, 0)) for p in dn], dn], '#7f9cc0')
    # a swell between the two, always just turning
    w = [(-12.4, .1), (-9.5, .9), (-6.6, .1), (-3.4, -.7), (0, .1), (3.4, .9), (6.6, .1), (9.5, -.8), (12.4, .1)]; W_ = curve([(x, -9.5, cy + z) for x, z in w], 2); M.loft([[p + Vector((0, e, .45)) for e in (0, .3)] + [p + Vector((0, e, -1.1)) for e in (.3, 0)] for p in W_], '#a5bdd8')
    for k in range(16): a = TAU * k / 16; b = k % 4 == 0; M.beam([F(a, rf - (2.6 if b else 1.5), .3), F(a, rf - .5, .3)], .42 if b else .22, '#4a4258', n=6)
    def word(L, z, c):
        for P in L: M.beam([(x, -9.55, cy + z + y) for x, y in P], .42, c, n=6)
    word([[(-1.7, 0), (-1.7, 3)], [(.1, 0), (.1, 3), (2.1, 0), (2.1, 3)]], 3.9, '#c4607a')
    word([[(-3.2 + 1.15 * math.cos(q), 1.5 + 1.5 * math.sin(q)) for q in [TAU * j / 10 for j in range(11)]], [(-1.1, 3), (-1.1, 1), (-.6, .15), (.1, 0), (.8, .15), (1.2, 1), (1.2, 3)], [(2.2, 3), (4.4, 3)], [(3.3, 3), (3.3, 0)]], -7.2, '#fdf3dc')
    sun = [(-7.6 + r * math.cos(a), 5.6 + r * math.sin(a)) for a, r in [(TAU * j / 20, 1.9 if j % 2 else 1.3) for j in range(20)]]; M.loft([[(x, y, cy + z) for x, z in sun] for y in (-9.6, -9.2)], '#f2b84e')
    mo = [(7.8 + 1.7 * math.cos(a), -5.4 + 1.7 * math.sin(a)) for a in [-2.0 + 4.0 * j / 8 for j in range(9)]] + [(7.8 + .5 + 1.05 * math.cos(a), -5.4 + 1.5 * math.sin(a)) for a in [2.0 - 4.0 * j / 8 for j in range(9)]]; M.loft([[(x, y, cy + z) for x, z in mo] for y in (-9.6, -9.2)], '#ffe9b4')
    # rooms: round windows with heavy lids, a rose door, a bench where they wait for it; a cat on the rim
    for a, z in ((.55, 4.2), (-.55, 4.2), (1.5, 12.8), (-1.5, 12.8), (2.4, 5.0), (-2.4, 14.0), (3.1, 11.0), (2.2, 24), (-2.3, 29)):
        r = next(r0 + (r1 - r0) * (z + .8 - z0) / (z1 - z0) for (z0, r0), (z1, r1) in zip(P, P[1:]) if z0 <= z + .8 <= z1)
        with out(M, a, r - .02, z): round_win(M, .95, '#c8b6cf', n=10, cross=False, col='#ffd98c'); M.hull([(x, y, h) for y in (-.45, .1) for x, h in ((-1.2, 1.0), (1.2, 1.0), (.9, 1.85), (0, 2.2), (-.9, 1.85))], SLT[1], plane=.06)
    with M.at(0, -9.0, 1.2): arch_door(M, 2.4, 4.6, '#c8b6cf', ROSE_, m=6)
    for s in (-1, 1): M.hull([(s * (2.6 + x), -9.6 - y, z) for x in (0, 3.0) for y in (0, .9) for z in (1.4, 1.75)], WD_[0], plane=.06); [M.hull([(s * (2.9 + x) + a, -9.6 - y, z) for a in (0, .3) for y in (.1, .8) for z in (.4, 1.5)], WD_[1]) for x in (0, 2.2)]
    M.hull([(x, -8.9 + y, cy + rf + 1.4 + z) for x, y, z in ((-1.0, -.4, 0), (1.0, -.4, 0), (-1.0, .4, 0), (1.0, .4, 0), (-.7, 0, 1.0), (.5, 0, .8), (.9, 0, .3))], '#57504c'); M.chunk(-1.0, -8.9, cy + rf + 1.9, .5, .42, .42, '#57504c', n=12, sq=1); [M.hull([(-1.0 + s * .3 + a, -8.9 + b, cy + rf + 2.1) for a in (-.16, .16) for b in (-.1, .1)] + [(-1.0 + s * .34, -8.9, cy + rf + 2.6)], '#57504c') for s in (-1, 1)]; lock(M, [(.9, -8.9, cy + rf + 1.6), (1.6, -9.3, cy + rf + 1.0), (1.7, -9.4, cy + rf + .1), (1.3, -9.4, cy + rf - .5)], (.22, .2, .18, .06), '#57504c', 5)
    for k in range(12): a = TAU * k / 12 + .3; M.chunk(10.6 * math.sin(a), -10.6 * math.cos(a), .7, 1.5, 1.2, .9, MOSS_[k % 3], n=11, sq=.95) if abs(math.sin(a / 2)) > .4 else None
    return done(M, 2.4, .5, (.9, 1.08), rays=48)


# ================================================================== Lull: perfectly round, and one tree
def pudding():
    """as if somebody had turned it out of a mould and gone to fetch the cream"""
    M = Model(1912); D, H = 32, 21; n = 44; K_ = [0, .06, .13, .22, .3, .36, .43, .55, .7, .85, .95]; R = []
    for i, q in enumerate(K_):
        e = q * math.pi / 2; fl = .05 * max(0, 1 - q * 1.7); R.append([(D * math.cos(e) * (1 + fl * math.cos(TAU * j * 11 / n)) * math.sin(TAU * j / n), -D * math.cos(e) * (1 + fl * math.cos(TAU * j * 11 / n)) * math.cos(TAU * j / n), 1 + H * math.sin(e) + (.5 * math.cos(TAU * j * 11 / n) if 4 <= i <= 6 else 0)) for j in range(n)])
    M.loft([[(x * 1.02, y * 1.02, -3) for x, y, z in R[0]]] + R, lambda i, j: ('#e9a9bb', '#f3c3cd', '#f6d6da')[(i + j) % 3] if i in (5, 6) else ('#bccf98', '#c6d6a4', '#b0c488')[(j // 2 + i * 2) % 3], 1.12, plane=.3, crisp=.3)
    for k in range(60):
        a, e = hsh(k, 1) * TAU, .1 + 1.15 * hsh(k, 2)
        if .42 < e < .78 and k % 3: continue
        x, y, z = D * math.cos(e) * math.sin(a), -D * math.cos(e) * math.cos(a), 1 + H * math.sin(e); s = 1.0 + .7 * hsh(k, 3); M.chunk(x * 1.0, y * 1.0, z + .1, s * 1.1, s, s * .62, (MOSS_[1], MOSS_[2], '#e6a2b7', '#cdaed3')[k % 4], n=10, sq=1)
    # the tree: it grew leaning on one elbow; there is a swing
    with M.at(0, 0, H + .4, rz=.4):
        T = curve([(0, 0, -2), (1.6, -.4, 3), (2.4, 0, 7.2), (-.4, .6, 11.4), (-1.4, 0, 15.4), (.6, -.4, 19)], 3); lock(M, T, [3.4, 2.9, 2.55, 2.4, 2.3, 2.2, 2.15, 2.1, 2.0, 1.95, 1.9, 1.8, 1.65, 1.4, 1.1, .6], WD_[0], 9, turn=.3)
        for k in range(7): a = TAU * k / 7 + .2; lock(M, [(1.2 * math.cos(a), 1.2 * math.sin(a), 1.8), (3.6 * math.cos(a), 3.6 * math.sin(a), .5), (6.4 * math.cos(a + .25), 6.4 * math.sin(a + .25), -.6), (8.6 * math.cos(a + .2), 8.6 * math.sin(a + .2), -2.4)], (1.5, 1.05, .65, .15), WD_[1 + k % 2], 6)
        L = [(1, .5, 23.2, 8.6, .62)]
        for k in range(7):
            a = TAU * k / 7 + .3; r = 10.6 + 1.6 * math.sin(k * 2.3); z = 17.4 + 3.2 * hsh(k, 3); L.append((r * math.cos(a), r * math.sin(a), z, 6.0 + 1.4 * hsh(k, 5), .6)); L.append((r * .62 * math.cos(a + .3), r * .62 * math.sin(a + .3), z + 4.2, 5.2, .6))
            lock(M, [(-1.0, .2, 11.5 + .6 * k), (r * .35 * math.cos(a), r * .35 * math.sin(a), 14.6 + .2 * k), (r * .75 * math.cos(a), r * .75 * math.sin(a), 16.4 + .3 * k), (r * math.cos(a), r * math.sin(a), 18.8)], (.95, .8, .55, .15), WD_[k % 3], 6)
        crown(M, L, 1250, k=1.3, col='#eeb0c2', top=1.24, res=84)
        crown(M, [(L[i][0] * 1.02, L[i][1] * 1.02, L[i][2] + 2.0, L[i][3] * .72, .5) for i in (1, 4, 5, 8, 10, 13)] + [(1, .5, 26.4, 5.6, .5)], 480, k=.8, col='#f9d3da', top=1.2, res=72)
        for s in (-1, 1): rod(M, (7.8 + s * .9, -4.4, 15.6), (7.8 + s * .8, -4.2, 3.0), .09, '#cdb78e', n=4)
        with M.at(7.8, -4.2, 3.0, rz=.05): M.box(2.3, .9, .18, WD_[2], plane=.04)
    for k in range(34): a, r = hsh(k, 8) * TAU, 4 + 13 * hsh(k, 9); z = 1 + H * math.sqrt(1 - (r / D) ** 2); M.chunk(r * math.cos(a), r * math.sin(a), z + .12, .95 + .6 * hsh(k, 4), .8 + .5 * hsh(k, 5), .16, ('#f7cdd3', '#f0bccb')[k % 2], n=9, sq=1)
    return done(M, 2.8, .5, (.86, 1.1), rays=40)


# ================================================================== Pillow Rocks. One of each, 10 wide; the island says how big and how tilted
def pil(kind):
    def f():
        M = Model(1913 + kind); pillow(M, 10, 6.8, 4.9, lambda f, i: '#fbf6f4' if f.normal.z > .1 else '#aeb0ec', stripe='#b4bfd6' if kind == 1 else None, dent=(.2, 0, 2.2, 1.25) if kind == 2 else None, n=10, pipe=('#b9adc8', '#9aa7c4', '#d99aa8')[kind])
        for x, y, a in ((-3.6, -1.2, .3), (3.4, 1.4, 2.8), (2.9, -1.7, 2.0), (-3.0, 1.7, 5.4)): p = Vector((x, y, 0)); d = Vector((math.cos(a), math.sin(a) * .7, 0)); L = []; [L.append(q) for t in (0, .35, .7, 1) if (q := M.touch(p + d * 1.5 * t + Vector((0, 0, 9)), (0, 0, -1), .01)) is not None]; len(L) == 4 and M.beam(L, .1, WHD, n=4, end=.02)      # (creases, where it has been slept on)
        return done(M, 1.6, .3, (1.0, 1.08), rays=56)
    return f


def feather():
    """it stands where it came down. 10 high; it leans to +x and the vane splits where the wind has been"""
    M = Model(1917); q = lambda t: Vector((3.4 * t * t, .5 * math.sin(t * 5), 10 * t * (1 - .18 * t))); n = 16; w = lambda t: 1.75 * math.sin(math.pi * min(1, .06 + .94 * max(0, (t - .16) / .84))) ** .6
    M.beam([q(i / 10) for i in range(11)], .17, WHL, n=6, end=.03)
    for k in range(3, n):
        a, b = k / n, (k + 1) / n
        for s in (-1, 1):
            gp = .55 if hsh(k, 1 + s) < .15 else 1; u = Vector((.35, s, .5)).normalized(); o = Vector((0, s * .02, .05)); A, B_ = q(a), q(b); lp = [A, A.lerp(A + u * w(a) * gp, .5) + Vector((.22, 0, 0)), A + u * w(a) * gp + Vector((.0, 0, .35)), B_ + u * w(b) * gp + Vector((.02, 0, .28)), B_.lerp(B_ + u * w(b) * gp, .5) + Vector((.22, 0, 0)), B_ - o]; quads(M, [(lp[0], lp[1], lp[4], lp[5]), (lp[1], lp[2], lp[3], lp[4])], (WHL, WH, '#dfe3ee')[(k + s) % 3], t=.05)
    for k in range(4): a = .1 + .02 * k; s = 1 if k % 2 else -1; lock(M, [q(a), q(a) + Vector((.3, s * .7, .3)), q(a) + Vector((.2, s * 1.2, .1))], (.12, .2, .03), WHL, 5)
    return done(M, .8, .15, (1.02, 1.12), rays=48)


# ================================================================== Stillwater Light
def still():
    """wide at the foot and again at the lamp, as if it stood on its own reflection. The stripe has gone round it like a scarf"""
    M = Model(1918); n = 20; P = [(-3.4, 10.4), (1.0, 9.8), (1.5, 8.6), (2.2, 7.9), (5, 6.7), (10, 5.5), (16, 4.6), (22, 4.15), (28, 4.1), (33, 4.6), (37, 5.9), (39.6, 7.4), (40.1, 7.6)]
    prof = lambda z: next(r0 + (r1 - r0) * (z - z0) / (z1 - z0) for (z0, r0), (z1, r1) in zip(P, P[1:]) if z0 <= z <= z1); Z = [-3.4, 1.0, 1.5, 2.2] + [2.2 + 37.6 * k / 17 for k in range(1, 18)]; bend = lambda z: .55 * math.sin(z / 40 * math.pi * 1.4)
    tw = lambda z: max(0, z) * .085
    M.loft([[(prof(z) * math.sin(TAU * j / n + tw(z)) + bend(z), -prof(z) * math.cos(TAU * j / n + tw(z)), z) for j in range(n)] for z in Z], lambda i, j: '#b0a3b4' if i < 1 else '#cfc4d0' if i < 3 else (('#e59aa8', '#eaa8b2')[i % 2] if j % (n // 2) < 4 else (WHL, '#f5eff2')[i % 2]), plane=0)
    for k in range(5): a = TAU * (k + .5) / 5; lock(M, [(6.2 * math.sin(a), -6.2 * math.cos(a), 5.2), (8.2 * math.sin(a), -8.2 * math.cos(a), 2.4), (10.8 * math.sin(a + .15), -10.8 * math.cos(a + .15), .3), (12.6 * math.sin(a + .2), -12.6 * math.cos(a + .2), -2)], (.7, 1.3, 1.3, .5), '#cfc4d0', 7)
    b = bend(40)
    with M.at(b, 0, 0):
        M.turned([(39.6, 7.4), (39.9, 8.5), (40.8, 8.6), (41.0, 8.0), (41.05, 3.6)], n, ROSE_, plane=.14)
        for k in range(14):
            a, c = TAU * k / 14, TAU * (k + 1) / 14; rod(M, (7.9 * math.sin(a), -7.9 * math.cos(a), 41), (8.0 * math.sin(a), -8.0 * math.cos(a), 43.2), .14, WD_[0], n=5); M.beam([(8.0 * math.sin(a + (c - a) * t), -8.0 * math.cos(a + (c - a) * t), 43.2 - .22 * math.sin(math.pi * t)) for t in (0, .5, 1)], .15, WD_[2], n=5)
        M.turned([(41, 3.9), (42.3, 3.7), (42.4, 3.2)], 10, '#cfc4d0', plane=.08)
        for z0, z1, r0, r1 in ((42.4, 45, 2.5, 2.9), (45, 47.4, 2.9, 2.3)):
            for j in range(10): a, c = TAU * j / 10, TAU * (j + 1) / 10; lite(M, [(r0 * math.cos(a), r0 * math.sin(a), z0), (r0 * math.cos(c), r0 * math.sin(c), z0), (r1 * math.cos(c), r1 * math.sin(c), z1), (r1 * math.cos(a), r1 * math.sin(a), z1)], '#ffeec2' if j % 2 else '#ffd98c')
        for k in range(8): a = TAU * k / 8; M.beam([(3.5 * math.cos(a), 3.5 * math.sin(a), 42.3), (3.75 * math.cos(a), 3.75 * math.sin(a), 45), (3.6 * math.cos(a), 3.6 * math.sin(a), 47.8)], .2, WD_[1], n=5)
        cap_roof(M, 47.7, 4.4, 9.0, 5.2, n=14)
        for k in range(3): x = -5.4 + 1.7 * k; rod(M, (x, -6.0 + .35 * abs(k - 1), 43.0), (x, -6.0, 41.8), .03, '#cdb78e', n=3); M.hull([(x + p, -6.05 + q, z) for p, z in ((-.45, 42.8), (.45, 42.8), (.55, 41.4), (-.55, 41.4)) for q in (-.05, .05)], ('#9dbfb0', '#fbf7f2', '#efcf8a')[k])
    for a, z in ((0, 9.0), (.6, 15), (-.1, 22), (-.7, 29.5), (3.0, 12), (2.6, 20), (3.5, 28), (1.6, 7.5)):
        with M.at(bend(z), 0, 0), out(M, a, prof(z + .8) - .03, z): round_win(M, .85, '#c8b6cf', n=10, cross=False, col='#ffd98c'); M.hull([(x, y, h) for y in (-.4, .1) for x, h in ((-1.05, .95), (1.05, .95), (.8, 1.7), (0, 1.98), (-.8, 1.7))], SLT[1], plane=.05)
    with M.at(0, -8.0, 1.5): arch_door(M, 2.2, 3.9, '#c8b6cf', '#8fadc6', m=6)
    for k in range(3):
        with M.at(0, -9.4 - .9 * k, 1.1 - .55 * k): M.box(4.2 + .8 * k, 1.3, .6, '#cfc4d0', plane=.08)
    with M.at(3.4, -9.2, 1.3, rz=-.3): M.box(1.5, 1.2, .16, WD_[0], plane=.03); M.hull([(x, .55 + y, z) for x in (-.75, .75) for y in (0, .14) for z in (0, 1.6)], WD_[0], plane=.03); [rod(M, (x, y, -.9), (x, y, 0), .08, WD_[1], n=4) for x in (-.6, .6) for y in (-.45, .45)]; M.hull([(x, y, z) for x in (-.7, .7) for y, z in ((-.6, .2), (.45, .2), (.4, .5), (-.5, .42))], '#b9a5d1', plane=.05)
    return done(M, 2.0, .5, (.9, 1.08), rays=48)


# ================================================================== Slumber: the looking glass
def lens():
    """the fish in it is a small fish. It doesn't know. Two boughs hold the ring up the way you would hold up a tired friend"""
    M = Model(1919); r, cy, tl = 11.5, 21, .2; F = lambda a, q, e=0.: Vector((q * math.cos(a), 2 - e + math.sin(a) * q * tl, cy + math.sin(a) * q)); n = 36; m = 8
    R = [[F(TAU * k / n, r + 1.25 * (1 + .06 * math.sin(k * 1.9)) * math.cos(TAU * j / m), 1.25 * math.sin(TAU * j / m)) for j in range(m)] for k in range(n)]; M.loft(R + [R[0]], lambda i, j: ('#e6b85c', '#f0ca78', '#d9a94c')[(j + i // 3) % 3] if j < 5 else '#c08f42', caps=False)
    for q0, q1, c in ((0, .5, '#bfe3e0'), (.5, .84, '#a4d4d6'), (.84, 1.0, '#e4f4ee')):
        for k in range(0, n, 2): a, b = TAU * k / n, TAU * (k + 2) / n; P = [F(a, r * q0 + .01), F(b, r * q0 + .01), F(b, r * q1), F((a + b) / 2, r * q1), F(a, r * q1)]; quads(M, [(P[0], P[1], P[2], P[4]), (P[4], P[2], P[3], P[3] + Vector((0, 0, .001)))], c, t=.12)
    for a0, q0, l in ((2.2, 9.2, .8), (2.5, 7.6, .35)): M.beam([F(a0 + l * t, q0, .15) for t in (0, .25, .5, .75, 1)], .3, '#fbfdfb', n=4, end=.3)
    # the fish turns to look at you
    for s in (-1, 1):
        S = Skin(.5, sym=False); P_f = lambda x, z, e=0.: Vector((x, 2 + (z) * tl - s * (.25 + e), cy + z)); B_ = [(6.6, 1.2, .9), (4.8, 1.3, 2.4), (2.2, .6, 3.8), (-.8, -.6, 4.1), (-3.8, -1.2, 3.1), (-6.0, -.7, 1.6), (-7.4, .3, .9)]
        out_ = [Vector((x, 0, z + w)) for x, z, w in B_] + [Vector((x, 0, z - w * .9)) for x, z, w in B_[::-1]]; mid = [P_f(x, z, .95) for x, z, w in B_]
        for i in range(len(B_) - 1):
            a, b = B_[i], B_[i + 1]; M.loft([[P_f(a[0], a[1] + a[2] * q, d) for q, d in ((1, 0), (.55, .75), (-.1, .95), (-.6, .7), (-.92, 0))], [P_f(b[0], b[1] + b[2] * q, d) for q, d in ((1, 0), (.55, .75), (-.1, .95), (-.6, .7), (-.92, 0))]], lambda i, j: ('#e8875a', '#ee9a6c', '#f4b183', '#f9cda4', '#e8875a')[j], caps=True)
        for P in ([(-6.9, .5), (-10.0, 4.4), (-10.6, 2.6), (-8.6, .6)], [(-6.9, .3), (-8.6, .6), (-9.6, -2.6), (-8.8, -3.6)], [(2.6, 4.2), (.4, 6.9), (-2.4, 6.2), (-2.6, 2.4)], [(.4, -4.2), (-1.4, -6.4), (-2.6, -5.8), (-2.4, -3.4)]): M.loft([[P_f(x, z, d) for x, z in P] for d in (-.05, .22)], '#d9744a')
        M.loft([[P_f(x, z, d) for x, z in ((1.8, -.4), (.2, -2.6), (-1.6, -2.6), (-.6, -.2))] for d in (.9, 1.25)], '#d9744a')
        for q, c, e, dx in ((1.35, '#fdf3dc', .95, 0), (.75, '#2e2a38', 1.1, .28), (.26, '#fdf3dc', 1.2, .5)): M.loft([[P_f(4.1 + dx + q * w_ * math.cos(TAU * j / 10), 1.9 + (.2 if q < .5 else 0) + q * w_ * math.sin(TAU * j / 10), e + h) for j in range(10)] for h, w_ in ((-.6, 1), (.0, 1), (.1, .7))], c)
        for x in (-.2, -2.0, -3.8): M.beam([P_f(x + .7 * math.cos(q), -.4 + 2.0 * math.sin(q), 1.0 - .12 * abs(x) * .3) for q in (-1.1, -.4, .4, 1.1)], .16, '#fbe2c0', n=4)
        M.beam([P_f(x, z, .62) for x, z in ((5.3, -.3), (5.9, -.1), (6.5, .3))], .14, '#a8523a', n=4)
        for k, (x, z, q) in enumerate(((7.2, 4.6, .55), (6.2, 6.8, .38), (7.6, 7.4, .28))): M.loft([[P_f(x + q * w_ * math.cos(TAU * j / 8), z + q * w_ * math.sin(TAU * j / 8), h) for j in range(8)] for h, w_ in ((-.1, 1), (.14, .9))], '#eaf7f3')
    # the handle has taken root; two boughs, a wheel that turns nothing any more, moss
    h0 = F(-math.pi / 2, r + .8); lock(M, curve([h0 + Vector((0, 0, .8)), h0 + Vector((0, -.4, -3)), (.6, -1.0, 2.4), (0, -1.2, -3)], 2), (1.1, 1.35, 1.55, 1.65, 1.75, 2.1, 2.6), WD_[0], 9); M.loft([[h0 + Vector((q * math.cos(TAU * j / 9), q * math.sin(TAU * j / 9), z)) for j in range(9)] for z, q in ((.4, 1.5), (0, 1.85), (-1.0, 1.75), (-1.3, 1.4))], '#e6b85c', plane=.08)
    for k in range(5): a = TAU * k / 5; lock(M, [(1.4 * math.cos(a), -1.2 + 1.4 * math.sin(a), 1.6), (3.4 * math.cos(a), -1.2 + 3.0 * math.sin(a), .4), (5.2 * math.cos(a + .2), -1.2 + 4.8 * math.sin(a + .2), -1.4)], (1.2, .8, .2), WD_[1], 6)
    for s in (-1, 1):
        e = F(0 if s > 0 else math.pi, r + 1.3); lock(M, curve([(s * 9.4, 7.4, -3), (s * 11.4, 6.0, 7), (s * 14.0, 3.4, 15), e + Vector((s * .3, 0, 1.4)), e + Vector((-s * .6, -1.6, 3.6))], 2), (1.7, 1.45, 1.25, 1.15, 1.1, 1.0, .9, .65, .25), WD_[2], 8); lock(M, curve([(s * 9.9, -7.0, -3), (s * 11.8, -5.2, 6), (s * 13.6, -1.4, 13.6), e + Vector((s * .5, -.6, -.4))], 2), (1.4, 1.2, 1.05, 1.0, .95, .85, .5), WD_[0], 8)
        crown(M, [(s * 14.4, 3.0, 16.4, 1.7, .7), (s * 15.2, 1.8, 17.6, 1.2, .7), (s * 13.8, 4.2, 14.8, 1.1, .7)], 90, k=.5, col='#eeb0c2', top=1.24); rod(M, e + Vector((-s * .2, -.6, 2.4)), e + Vector((-s * .6, -.8, -.6)), .06, '#cdb78e', n=3)
        with M.at(*(e + Vector((-s * .6, -.8, -1.0)))): M.turned([(-.5, .1), (-.4, .38), (.1, .34), (.3, .1)], 7, '#efcf8a')
    gull(M, 1.4, 4.2, cy + r + 2.1, rz=.4, s=2.6)
    return done(M, 2.0, .5, (.88, 1.08), rays=48)


# ================================================================== Crook-Root
BK_, BKL, BKD = '#6d5a56', '#85706a', '#574845'


def rope_of(M, P, W, n, cols, tw=1.2, kn=.1, plait=False):
    """wood that has turned as it grew: a skin with ridges that run round it"""
    P = [Vector(p) for p in P]; R = []; u = Vector((1, 0, 0)); m = len(P) - 1
    for i, p in enumerate(P):
        d = (P[min(i + 1, m)] - P[max(i - 1, 0)]).normalized(); u = (u - d * u.dot(d)).normalized(); v = d.cross(u); t = i / m
        R.append([p + (u * math.cos(TAU * j / n + tw * t * TAU) + v * math.sin(TAU * j / n + tw * t * TAU)) * W[i] * (1 + kn * (1.4 if j % 3 == 0 else -.6) + .05 * math.sin(i * 2.1 + j * 1.7)) for j in range(n)])
    M.loft(R, lambda f, i: '#7f8f56' if f.normal.z > .62 and hsh(i // n, i % n) < .5 else cols[(i % n) % 3 if (i % n) % 3 else 0] if f.normal.z > -.3 else cols[2], facet=True)


def crook():
    """a root as big as a cathedral. It came up to look, turned round once, and is thinking of going back down"""
    I_ = Isle('Crook-Root'); M = Model(1920); c, s = math.cos(I_.thc), math.sin(I_.thc)
    def Q(p): x, y, z = p; al, ac = x * c + z * s, -x * s + z * c; return Vector((-ac, -al, y))
    TB = I_.tubes; T, W = TB[0]; C_ = curve([Q(p) for p in T], 5); m = len(C_) - 1; rad = lambda t: 9.4 - 30 * t if t < .12 else 5.8 - 5.0 * ((t - .12) / .88) ** .75
    rope_of(M, C_, [rad(i / m) for i in range(m + 1)], 15, (BK_, BKL, BKD), tw=1.6, kn=.12)
    base = Q((T[0][0], 0, T[0][2])); g = T[1][1] - 6
    # a second, thinner one that has wound itself round the first
    H_ = [C_[i] + (lambda d, a: (Vector((1, 0, 0)) - d * d.x).normalized() * math.cos(a) * (rad(i / m) * .98 + .4) + d.cross((Vector((1, 0, 0)) - d * d.x).normalized()) * math.sin(a) * (rad(i / m) * .98 + .4))((C_[i + 1] - C_[i - 1]).normalized(), i * .62) for i in range(3, int(m * .8))]; rope_of(M, H_, [1.35 * (1 - .7 * i / len(H_)) for i in range(len(H_))], 6, (BKL, BK_, BKD), tw=.4, kn=.05)
    for P, W in TB[1:]:
        A = curve([Q(p) for p in P], 4); k_ = len(A) - 1; rope_of(M, A, [3.5 - 2.3 * i / k_ + .5 * math.sin(i * 1.3) * (1 - i / k_) for i in range(k_ + 1)], 9, (BK_, BKL, BKD), tw=.7, kn=.11)
        p, q = A[int(k_ * .55)], A[int(k_ * .8)]; e = (q - p); e.z = 0; e = e.normalized(); o = Vector((-e.y, e.x, 0)); lock(M, [p, p + o * 3.4 + e * 2.4 - Vector((0, 0, 1.6)), p + o * 5.6 + e * 6 - Vector((0, 0, 6)), p + o * 6.4 + e * 8 - Vector((0, 0, p.z * .8 + 4))], (1.5, 1.1, .8, .3), BK_, 6)
        for t in (.3, .5, .68): b = A[int(k_ * t)]; M.chunk(b.x, b.y, b.z + 2.4 - 1.5 * t, 2.0, 1.8, .8, ('#7f8f56', '#8fa063')[int(t * 10) % 2], n=11, sq=.95); l = 2.4 + 3 * hsh(t * 9, b.x); lock(M, [b - Vector((0, 0, 2)), b - Vector((.3, .2, 2 + l * .6)), b - Vector((.1, 0, 2 + l))], (.35, .24, .03), '#6b7a48', 5)
    # who lives there: a red door between two toes, round windows going up, a stair of brackets, a lamp in the crook
    d = Vector((0, -1, 0)); f = M.touch(base + Vector((0, -40, g + 1.6)), (0, 1, 0))
    with M.at(base.x, f.y + .2, g - .3): arch_door(M, 2.4, 3.8, '#8d7a72', '#a8432e', m=5); M.hull([(x, y, z) for x in (-2.0, 2.0) for y in (-2.2, 0) for z in (-1.2, .1)], '#8b8496', plane=.12); M.hull([(x, y, z) for x, z in ((-2.2, 3.7), (2.2, 3.7), (0, 5.3)) for y in (-1.5, .4)], '#7e4058', plane=.1)
    for z, x in ((8.4, 1.6), (12.6, -1.0), (17.5, 2.0), (22.5, 3.0), (27, 5.0)):
        f = M.touch(base + Vector((x, -40, g + z)), (0, 1, 0))
        if f is None: continue
        with M.at(f.x, f.y + .06, f.z - .9): round_win(M, .95, '#8d7a72', n=9, col='#ffd07a')
    for k in range(9):
        a = -.5 - .42 * k; z = g + 2 + 1.5 * k; c0 = C_[min(m, 3 + k)]; f = M.touch(Vector((c0.x + 20 * math.sin(a), c0.y - 20 * math.cos(a), z)), (-math.sin(a), math.cos(a), 0))
        if f is not None: M.hull([(f.x + math.sin(a + e) * q, f.y - math.cos(a + e) * q, z + h) for e, q in ((-.5, .4), (.5, .4), (-1.0, 1.5), (1.0, 1.5), (0, 2.0)) for h in (-.25, .15)], ('#c98a4c', '#b8503a')[k % 2], plane=.06)
    return done(M, 3.0, .58, (.82, 1.1), rays=40)


# ================================================================== Hagstone
def hag():
    """the sea made the hole, before there were islands. Look through it and you see what is really there. Mostly: more sea"""
    M = Model(1921); S = Skin(2.0, sym=False); N = 12
    for i in range(N):
        a, b = TAU * i / N, TAU * (i + 1) / N; f = lambda a: (.6 + math.cos(a) * (8.4 + 1.1 * math.sin(a * 2 + 1)), .5 * math.sin(a * 2), 19.2 + math.sin(a) * (10.6 + .8 * math.cos(a * 3)), 3.7 + (1.0 if math.sin(a) < 0 else 0) + .7 * math.sin(a * 3 + 2)); S.limb([f(a), f(b)], k=1.2, flat=((0, 1, 0), 1.35))
    S.limb([(-4.6, .4, -3, 7.2), (-2.6, .2, 5, 6.0), (0, 0, 10, 4.6)], flat=((0, 1, 0), 1.5)); S.limb([(5.6, -.3, -3, 6.4), (4.6, -.2, 5, 5.2)], flat=((0, 1, 0), 1.4)); S.ball(-5.6, .2, 31.4, 3.8, 2.6, 2.6)
    S.limb([(.9, -6, 20, 5.2), (.9, 6, 20, 5.2)], k=1.4, cut=True); S.ball(.9, 0, 20.6, 5.2, 6, 6.0, k=.8, cut=True)
    S.put(M, 1150, '#8f88a2', [('#a79fb4', lambda p: p[:, 2] - 24 + .5 * p[:, 0] + 1.6 * np.sin(p[:, 0] * .8)), ('#77709a', lambda p: 5 - p[:, 2] + 1.2 * np.sin(p[:, 0] * .7)), ('#c0b6c6', lambda p: 1.0 - np.abs(np.hypot((p[:, 0] - .9) / 5.2, (p[:, 2] - 20.4) / 6.0) - 1.02) * 6)], res=88)
    for x, z, q in ((-7.2, 33.2, 2.2), (-3.4, 33.0, 1.8), (1.2, 32.2, 1.7), (6.4, 28.8, 1.6), (9.6, 23.2, 1.3), (-9.8, 26.4, 1.3)):
        f = M.touch((x, 0, z + 9), (0, 0, -1)); f = f or Vector((x, 0, z)); M.chunk(x, .3, f.z + .1, q, 1.7, .65, ('#7f8f56', '#8fa063')[int(q * 10) % 2], n=12, sq=.95)
    # lines somebody cut round the hole, filled with chalk; coins; a white cord with everybody's wishes on it
    for y in (-1, 1):
        for q in (1.42, 1.62):
            L = []
            for k in range(24):
                a = TAU * k / 23; f = M.touch((.9 + 5.2 * q * math.cos(a), y * 20, 20.4 + 6.0 * q * math.sin(a)), (0, -y, 0), .02)
                if f is not None and 8 < f.z < 31: L.append(f)
            for k in range(0, len(L) - 2, 3): M.beam(L[k:k + 3], .17, '#e6dfe6', n=4)
    P = [Vector((-9.6, -4.4, 9.2)), Vector((-4, -6.6, 7.2)), Vector((3, -6.8, 6.6)), Vector((9.4, -4.2, 8.0))]; C_ = curve(P, 5); M.beam(C_, .13, '#e6dcc6', n=4)
    for k in range(1, len(C_) - 1): c = C_[k]; M.hull([c + Vector((x, y, z)) for x, z in ((-.28, 0), (.28, 0), (.2 + .1 * math.sin(k), -1.5), (-.3 + .1 * math.sin(k), -1.3)) for y in (-.04, .04)], ('#a8432e', '#e2be84', '#3f7a70', '#e6dfe6', '#7a4a72')[k % 5])
    for k in range(8): a = TAU * k / 8 + .4; crag(M, 10.5 * math.cos(a), 5.4 * math.sin(a), 1.7 + .5 * math.sin(k * 2), 3.0 + 1.6 * math.sin(k * 3.1), shade3('#a79fb4', '#8f88a2', '#77709a'), k * .9, .2, z=-3)
    return done(M, 2.6, .55, (.84, 1.1), rays=48)


# ================================================================== Old Mag's Kettle
def mags():
    """it has been on since before Mag. It boils over every evening at six and nobody has ever tasted it twice"""
    M = Model(1922); n = 20; IRN_ = ('#4a4556', '#565064', '#3d394a')
    with M.at(rx=.09):
        P = [(4.0, 1.6), (4.3, 4.6), (5.6, 7.0), (7.6, 8.5), (10.0, 8.6), (12.0, 7.5), (13.2, 6.6), (13.5, 6.7), (13.7, 7.8), (14.4, 7.9), (14.6, 7.5), (14.5, 6.7), (13.6, 6.4)]; M.turned(P, n, lambda i, j: '#6c667c' if i in (7, 8, 9, 10) else IRN_[(j + i) % 3], plane=.16, crisp=.6)
        for z, r in ((8.8, 8.64), (11.2, 8.1)): M.turned([(z - .22, r), (z - .16, r + .22), (z + .16, r + .22), (z + .22, r)], n, '#6c667c')
        for k in range(10): a = TAU * k / 10; M.chunk(8.86 * math.cos(a), 8.86 * math.sin(a), 8.8, .34, .34, .34, '#7c768c', n=9, sq=1)
        for k in range(3): a = TAU * k / 3 + .5; lock(M, [(5.4 * math.cos(a), 5.4 * math.sin(a), 6.0), (7.2 * math.cos(a), 7.2 * math.sin(a), 3.4), (7.4 * math.cos(a), 7.4 * math.sin(a), 1.4), (8.6 * math.cos(a), 8.6 * math.sin(a), .1)], (1.0, 1.0, .8, 1.0), IRN_[0], 7)
        # the brew: green, with ideas of its own
        lite(M, [(6.5 * math.cos(TAU * j / n), 6.5 * math.sin(TAU * j / n), 14.05) for j in range(n)], '#7fe08a')
        for k, (x, y, q) in enumerate(((1.8, -2.4, 1.7), (-2.6, 1.0, 1.35), (3.4, 2.2, 1.1), (-.6, 3.8, .9), (-3.8, -2.4, .9), (.2, .2, .8), (4.4, -.8, .7))):
            for a in range(8):
                for i in range(3): u, v, b0, b1 = TAU * a / 8, TAU * (a + 1) / 8, i / 3 * 1.5, (i + 1) / 3 * 1.5; g = lambda u, b: (x + q * math.cos(b) * math.cos(u), y + q * math.cos(b) * math.sin(u), 14.05 + q * .9 * math.sin(b)); lite(M, [g(u, b0), g(v, b0), g(v, b1), g(u, b1)], ('#8fec98', '#a6f5ab', '#d2ffd0')[i])
        for a, l, w in ((-1.95, 3.0, .7), (-1.6, 6.4, 1.15), (-1.22, 4.4, .8), (.9, 2.6, .7)):
            c, s = math.cos(a), math.sin(a); o = (-s, c); R = []
            for j in range(8): t = j / 7; r, z = (6.4, 14.1) if j == 0 else (7.4, 14.75) if j == 1 else (8.15, 14.3) if j == 2 else (max(8.1, 8.05 + .75 * math.sin((t - .3) * 2.2)), 14.2 - l * (t - .28) / .72); q = w * (1 - .35 * t) * (1.25 if j == 7 else 1); R.append([(r * c + o[0] * q * e, r * s + o[1] * q * e, z) for e in (-1, 1)] + [((r + .25 + .25 * (j == 6)) * c, (r + .25 + .25 * (j == 6)) * s, z + .05)])
            for A, B_ in zip(R, R[1:]): lite(M, [A[0], A[2], B_[2], B_[0]], '#7fe08a'); lite(M, [A[2], A[1], B_[1], B_[2]], '#a6f5ab')
    # three boughs that met above it by accident, and the handle hooked on; a ladle for somebody tall
    for k in range(3):
        a = -1.571 + .62 + TAU * k / 3; f = lambda b, r, z: (r * math.cos(b), r * math.sin(b), z); rope_of(M, curve([f(a, 13.4, -2), f(a + .16, 11.0, 6), f(a - .06, 7.6, 14), f(a - .12, 4.2, 20), f(a, .7, 25), f(a + math.pi, 2.4, 28.6), f(a + math.pi + .3, 3.6, 30.6)], 2), [1.35, 1.2, 1.1, 1.05, .98, .92, .88, .82, .78, .7, .6, .45, .15], 8, (BK_, BKL, BKD), tw=.6, kn=.1)
        q = Vector(f(a + .16, 11.0, 6)); lock(M, [q, q + Vector((1.2, .6, 2.2)), q + Vector((2.0, .4, 4.4)), q + Vector((1.6, .2, 5.6))], (.6, .4, .25, .05), BK_, 6)
    coil(M, 1.25, 24.3, .34, '#d9c08c', n=12, k=4); coil(M, 1.2, 24.95, .34, '#c9ad78', n=12, k=4)
    M.beam([(-7.9 * math.cos(q), 0, 14.2 + 7.2 * math.sin(q)) for q in [math.pi * k / 12 for k in range(13)]], .36, IRN_[1], n=6); M.beam([(0, 0, 21.2), (.2, 0, 22.6), (0, 0, 24.4)], .28, IRN_[1], n=6)
    M.beam(curve([(1.4, 1.0, 13.2), (5.4, 1.6, 17.6), (10.6, 1.8, 21.4), (14.0, 1.4, 22.4)], 2), .42, '#a5836f', n=7, end=.34); M.beam([(14.0, 1.4, 22.4), (14.7, 1.3, 21.9), (14.5, 1.3, 21.2)], .3, '#a5836f', n=6, end=.2)
    # the fire, and who minds it: a cat, and logs that were ships
    for k in range(11): a = TAU * k / 11 + .2; r = 7.8 + .8 * math.sin(k * 2.2); M.beam([(2.0 * math.cos(a + .2), 2.0 * math.sin(a + .2), 2.2), (r * .6 * math.cos(a), r * .6 * math.sin(a), 1.1), (r * math.cos(a), r * math.sin(a), .1)], .72, (BK_, BKL, '#4a3f3e')[k % 3], n=7, end=.62)
    for k in range(14):
        a = k * 2.4; r = .6 + 4.6 * (k / 14) ** .6; h = 4.4 - .5 * r + .8 * math.sin(k * 1.9); w = 1.15 - .08 * r; b = (.5 * math.sin(k * 1.3), .5 * math.cos(k * 1.7)); x, y = r * math.cos(a), r * math.sin(a); L = [[(x + w * q * math.cos(TAU * j / 5) + b[0] * z, y + w * q * math.sin(TAU * j / 5) + b[1] * z, .4 + h * z) for j in range(5)] for z, q in ((0, .8), (.3, 1.0), (.68, .55), (1.0, .03))]
        for A, B_, c in zip(L, L[1:], (('#ff9a3a', '#ffb347', '#ffd98a') if k % 3 else ('#ff7a3a', '#ff9a4a', '#ffc070'))): [lite(M, [A[j], A[(j + 1) % 5], B_[(j + 1) % 5], B_[j]], c) for j in range(5)]
    for k in range(13): a = TAU * k / 13; M.chunk(9.8 * math.cos(a), 9.8 * math.sin(a), .4, 1.2, 1.0, .9, ('#8b8496', '#79728a', '#9c95a6')[k % 3], n=12, sq=.85)
    with M.at(6.8, -9.6, .9, rz=.8): S = Skin(.35); S.ball(0, .3, .9, .8, 1.0, 1.0); S.ball(0, -.35, 1.9, .5, .5, .8); S.ball(0, -.6, 2.8, .72, .62, .62); S.limb([(.42, -.55, 3.2, .26), (.52, -.5, 3.75, .05)], k=.12); S.put(M, 220, '#3f3a4a', res=56); lock(M, [(.3, 1.2, .5), (1.4, 1.5, .4), (1.9, .6, .5), (1.7, -.2, .9)], (.24, .22, .2, .08), '#3f3a4a', 6); [lite(M, [(s * .28 + x, -1.2, 2.9 + z) for x, z in ((-.13, 0), (0, -.1), (.13, 0), (0, .12))], '#c8ff9a') for s in (-1, 1)]
    return done(M, 2.4, .55, (.86, 1.08), rays=44)


giants.MODELS.clear(); giants.LEVELS.clear(); MODELS, LEVELS = giants.MODELS, giants.LEVELS
add('great breath', breath); add('great pudding', pudding, False)
for k, q in enumerate(('', ' stripe', ' dent')): add('great pillow' + q, pil(k), False)
add('great feather', feather, False); add('great still', still); add('great lens', lens, False); add('great crook', crook); add('great hag', hag, False); add('great mags', mags)
