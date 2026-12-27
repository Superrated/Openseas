"""Stage 8, third part, last: the one big thing of each smaller island of the Ember Sea and the Frozen Reach (js/islands/ember-isles.js, frost-isles.js). See giants.py."""
from giants import *
from capitals import AS_, BRZ, BRZL, IRN
from ships import Hull, gull
from rocks import icec, SNOW as SNW, ICE as ICE_, PALE as PAL, BLUE as BLU
import giants

lerp = lambda a, b, t: a + (b - a) * t


# ================================================================== Pyrgos: towers of black glass
GLS = ('#3f3560', '#4b3f72', '#352c52', '#5d4f8c', '#463a6a')


def glass_tower(kind):
    """1 wide at the foot (from the middle to a corner), 6 high; the island stretches it. It grew: every storey has turned a little on the last. 0: a splinter on top. 1: a bell. 2: the Blade itself, real size"""
    def f():
        M = Model(1931 + kind); b, h, n = (6.6, 42, 6) if kind == 2 else (1, 6, 6); top = 21 if kind == 2 else 0; u = b; Rr = lambda t: b * (1 - .36 * t ** 1.3); tw = lambda t: .55 * t + .12 * math.sin(t * 7); Z = (-.09, 0, .14, .28, .3, .46, .6, .62, .8, .93, 1.0); lean = lambda t: .1 * b * math.sin(t * 3.4)
        K_ = lambda i: 1.06 if i in (3, 6) else .97 if i in (4, 7) else 1
        ring = lambda i, t: [(Rr(max(0, t)) * K_(i) * (1.1 if t < 0 else 1) * (1 + .05 * math.sin(j * 2.7 + 1)) * math.cos(TAU * j / n + tw(t)) + lean(t), Rr(max(0, t)) * K_(i) * (1.1 if t < 0 else 1) * (1 + .05 * math.sin(j * 2.7 + 1)) * math.sin(TAU * j / n + tw(t)), t * h) for j in range(n)]
        M.loft([ring(i, t) for i, t in enumerate(Z)], lambda i, j: GLS[(j * 2 + (i // 3)) % 5], plane=.085 * u, crisp=.2)
        # windows, where the glass was thin enough
        for j in range(n):
            for k, t in enumerate((.07, .19, .36, .5, .69, .84)):
                if (j * 3 + k * 2) % 4 == 1 or (t < .1 and j % 2): continue
                a = TAU * (j + .5) / n + tw(t); r = Rr(t) * math.cos(math.pi / n) * 1.02; q = .055 * h if kind < 2 else .042 * h; w = .15 * b if kind < 2 else .1 * b; c, s = math.cos(a), math.sin(a)
                P = [(lean(t) + c * (r + e) - s * x, s * (r + e) + c * x, t * h + z) for e in (.045 * u if kind < 2 else .22,) for x, z in ((-w, 0), (w, 0), (w, q * .8), (0, q * 1.35), (-w, q * .8))]; m = sum((Vector(p) for p in P), Vector()) / 5
                M.loft([[m + (Vector(p) - m) * g - Vector((c, s, 0)) * d for p in P] for g, d in ((1.35, .12 * u if kind < 2 else .5), (1.35, .012 * u), (1.05, .0))], '#8a5f8a' if (j + k) % 3 else BRZ); lite(M, [Vector(p) + Vector((c, s, 0)) * .012 * u for p in P], ('#ffb95a', '#ffd98c')[(j + k) % 2])
        with M.at(lean(1), 0, h, rz=tw(1)):
            r = Rr(1); M.turned([(-.07 * u, r * 1.04), (.1 * u, r * 1.42), (.22 * u, r * 1.42), (.24 * u, r * 1.0)], n, BRZ, plane=.03 * u)
            if kind == 1:
                for j in range(0, 6): a = TAU * j / 6; M.beam([(r * 1.1 * math.cos(a), r * 1.1 * math.sin(a), .2), (r * 1.2 * math.cos(a), r * 1.2 * math.sin(a), .7), (r * .95 * math.cos(a), r * .95 * math.sin(a), 1.2)], .06, GLS[3], n=5)
                M.turned([(.42, .42), (.46, .46), (.6, .38), (.82, .28), (1.0, .2), (1.06, .05)], 12, BRZL, caps=False); M.turned([(1.1, r * 1.3), (1.18, r * 1.38), (1.3, r * 1.1), (1.7, r * .5), (2.5, .02)], n, lambda i, j: GLS[(i + j) % 5], plane=.04)
            else:
                H_ = 21 if kind == 2 else 1.75
                for (x, y), q, l, t in (((0, 0), .72, 1.0, .06), ((-.42, .3), .36, .55, -.14), ((.45, .22), .3, .42, .2), ((.1, -.5), .26, .32, -.05))[:4 if kind == 2 else 3]: M.loft([[(x * r + q * r * w * math.cos(TAU * j / 5 + z * .8) + t * z * H_ * .5, y * r + q * r * w * .7 * math.sin(TAU * j / 5 + z * .8), .1 * u + H_ * l * z) for j in range(5)] for z, w in ((0, .8), (.16, 1.0), (.66, .72), (1.0, .02))], lambda i, j: ('#6f5fa6', '#8573bf', GLS[1])[(j + i) % 3], plane=.035 * u, crisp=.3)
                for j in range(6): a = TAU * j / 6; M.hull([(r * 1.36 * math.cos(a) + x * u, r * 1.36 * math.sin(a) + y * u, z * u) for x in (-.05, .05) for y in (-.05, .05) for z in (.2,)] + [(r * 1.44 * math.cos(a), r * 1.44 * math.sin(a), .46 * u)], BRZL)
        # splinters at the foot: it is still growing
        for k in range(5): a = 1.26 * k + .5; q = (.3 + .12 * math.sin(k * 2.2)) * b; l = (.16 + .1 * math.sin(k * 3.1 + 1)) * h; c, s = math.cos(a), math.sin(a); M.loft([[(c * b * (1.12 + .3 * z) + q * w * math.cos(TAU * j / 5), s * b * (1.12 + .3 * z) + q * w * math.sin(TAU * j / 5), -.04 * h + l * z) for j in range(5)] for z, w in ((0, 1), (.6, .8), (1, .04))], lambda i, j: GLS[(j + k) % 5], plane=.04 * u, crisp=.3)
        if kind == 2:
            for x, z0, l, w in ((-2.3, 30, 15, 1.9), (2.5, 24, 9, 1.5)): P = [Vector((x + lean(z / h) + .5 * math.sin((z0 - z) * .5), -Rr(z / h) * .92 - .55 - .25 * math.sin((z0 - z) * .7), z)) for z in [z0 - l * i / 6 for i in range(7)]]; M.loft([[p + Vector((e * w * .5, d, 0)) for e, d in ((-1, 0), (1, 0), (1, .16), (-1, .16))] for p in P], '#c0432f'); M.beam([P[0] - Vector((w * .7, 0, 0)), P[0] + Vector((w * .7, 0, 0))], .16, BRZL, n=5)
        return done(M, 1.4 * u if kind < 2 else 3, .5, (.85, 1.15), rays=56)
    return f


# ================================================================== Thera Minor: the broken ring, and the small one in the middle
def thera():
    """a mountain blew its own middle out and has been embarrassed about it ever since. The sea came in to have a look and stayed, warm"""
    I_ = Isle('Thera Minor'); M = Model(1935); N, gap = 34, .62; B_ = ('#5a4648', '#4d3c40', '#96503e', '#b86a50', '#e2d0b2', '#66545a', '#bd7654', '#efe2c8')
    m = len(B_); sec = lambda k: gap + k / N * (TAU - 2 * gap); hh = lambda k: (27 - 15 * abs(k / N * 2 - 1) ** 3.2) * (.9 + .2 * hsh(int(k) >> 1, 5)); ri = lambda a: I_.R * .5 * (1 + .07 * math.sin((a + I_.thc) * 3 + 1)); ro = lambda a: I_.ra(a) - 1.0
    H2 = [hh(k) for k in range(N + 1)]; sub = 2; K_ = N * sub
    def h_(q): i = min(N - 1, int(q / sub)); f = q / sub - i; return H2[i] * (1 - f) + H2[i + 1] * f
    # bands, one for each time it was angry; soft ones worn back, hard ones left standing out; and gullies through all of them
    Z = []; 
    for i in range(m): Z += [(i / m + .004, 0), ((i + .9) / m, 1)]
    Z.append((1, 0)); hard = (0, .3, -.5, .2, -.7, .5, -.4, .45)
    def ring(q):
        a = sec(q / sub); H = h_(q); O, In = [], []; end = .0 if 2 < q < K_ - 2 else 1; gl = 1.3 * max(0, math.sin(q * 1.9 + .6)) ** 3
        for z, up in Z:
            i = min(m - 1, int(z * m)); w = hard[i] * 1.6 + .5 * math.sin(q * 1.7 + i * 2.6); y = -3 + (H + 3) * z; O.append(I_.P(a, ro(a) - 4.4 * z + w - gl * (1 - z) * 1.4, y)); In.append(I_.P(a, ri(a) + 3.6 * z ** .8 - (w * .55 if z < .99 else .5) + gl * (1 - z) * .8, y))
        return O + In[::-1]
    R = [ring(q) for q in range(K_ + 1)]; L_ = len(Z)
    M.loft(R, lambda i, j: B_[min(m - 1, j // 2)] if j < L_ - 1 else ('#c9b494', '#b8a47e', '#a4a06c')[(i // 2) % 3] if j == L_ - 1 else B_[min(m - 1, (2 * L_ - 2 - j) // 2)] if j < 2 * L_ - 1 else '#4d3c40')
    # what broke off, at both ends of the breach and at the foot; pines that hold on
    for s in (0, K_):
        a = sec(s / sub); o = -1 if s == 0 else 1
        for k in range(4): p = I_.P(a + o * (.05 + .045 * k), lerp(ri(a), ro(a), (.3, .7, .5, .85)[k]), 0); block(M, p.x, p.y, -3, 3 + (9, 6.5, 4, 2.6)[k], 3.4 - .4 * k, 3.0 - .4 * k, lambda f, i: B_[min(7, max(0, int((f.calc_center_median().z + 3) / 2.2)))], 6, .7, (0, 0), k * .9, .4)
    for k in range(3, N - 3, 3): a = sec(k + .5); p = I_.P(a, lerp(ri(a), ro(a), .88), min(hh(k), hh(k + 1)) - .2); M.chunk(p.x, p.y, p.z + .3, 1.6, 1.4, .8, '#8a9a5c', n=10, sq=.95)
    return done(M, 3.0, .5, (.9, 1.06), rays=40)


def cone(name, cx_al, H, y0f, N, n_m, rim, pw, gul, sd, jag, Rf, seed, rag=0., extra=None):
    """a volcano on the same measure as the old one (mount in ember-isles.js): the streams of fire and the poles are laid on it by the island"""
    I_ = Isle(name); M = Model(seed); th = I_.thc; rib = lambda i: 1 + gul * ((1 if i % 2 else -1) * .8 + 1.1 * (hsh((i % N) >> 1, sd) - .5))
    def S(a, t, off=0.):      # a from the landing
        w = a + th; i = (w / TAU % 1) * N; i0 = int(i); f = i - i0; rb = rib(i0 % N) * (1 - f) + rib((i0 + 1) % N) * f; r = (rim + (Rf(I_, a) - rim) * (1 - t) ** pw) * (1 + (rb - 1) * math.sin(math.pi * min(1, .12 + t * .95))) + off; return Vector((-r * math.sin(a), -r * math.cos(a), H * t))
    K_ = N * 2; A = [TAU * j / K_ - th for j in range(K_)]; T = [0, .05] + [k / n_m * 1. for k in range(1, n_m + 1)]
    R = [[S(a, t, 0 if i % 2 == 0 or t in (0, 1) else -.012 * H * (j % 2) * (1 - t)) + Vector((0, 0, H * jag * (2 * hsh(j // 2, 9) - .6) * (1 if j % 2 == 0 else .55) if t == 1 else .012 * H * math.sin(j * 2.3 + i * 1.7) if 0 < t < 1 else 0)) for j, a in enumerate(A)] for i, t in enumerate(T)]
    In = [Vector((p.x * .8, p.y * .8, p.z - .07 * H)) for p in R[-1]]; Ht = [Vector((p.x * .66, p.y * .66, .93 * H)) for p in R[-1]]
    def col(f, i):
        z = f.calc_center_median().z / H; n = f.normal.z; q = hsh(i, 6) * .3 - .15
        if z + q > .86: return ('#a2543c', '#8f4a38', '#b8644a')[i % 3]
        if z + q > .6: return ('#7a4a40', '#6c4640')[i % 2]
        if z + q < .16: return ('#8a7f78', '#7b7068')[i % 2]
        return '#7b6862' if n > .62 else ('#5f4d4c', '#574649', '#66534f')[i % 3]
    M.loft(R + [In, Ht], col, facet=True, plane=.012 * H, crisp=.42)
    lit3([p + Vector((0, 0, .15)) for p in Ht], '#ff8a3a'); lit3([Vector((p.x * .6, p.y * .6, p.z + .3)) for p in Ht], '#ffd98a')
    if extra: extra(M, S, I_)
    return M


def young():
    """forty years old, which is nothing. It has a temper, bad skin, and grows a hand every spring"""
    def ex(M, S, I_):
        # ridges like roots, a little mouth on its shoulder, crust that has slid
        for a, w in ((.55, 2.6), (1.6, 3.2), (3.3, 2.8), (4.3, 3.0), (5.4, 2.4)):
            P = [S(a + .1 * math.sin(k * .8 + a), .9 - .145 * k, .3) for k in range(7)]; lock(M, P, [.3, .7 * w * .5, w * .6, w * .75, w * .8, w * .7, w * .3], ('#574649', '#66534f')[int(a * 10) % 2], 6, turn=a)
        p = S(-.62, .42, -.6)
        with M.at(p.x, p.y, p.z - 1.0): M.turned([(-3, 5.6), (0, 4.2), (2.2, 2.9), (3.6, 2.2), (3.3, 1.5), (2.6, 1.3)], 11, lambda i, j: ('#66534f', '#7a4a40', '#8f4a38', '#a2543c', '#5a2c26')[i], plane=.22, crisp=.4); lite(M, [(1.35 * math.cos(TAU * j / 9), 1.35 * math.sin(TAU * j / 9), 2.75) for j in range(9)], '#ffb04a')
        for k in range(18): a = hsh(k, 31) * TAU; t = .06 + .5 * hsh(k, 32); p = S(a, t, .2); M.chunk(p.x, p.y, p.z, 1.6 - t, 1.3, 1.2 - .8 * t, ('#574649', '#7b6862')[k % 2], n=11)
        for k in range(12): a = hsh(k, 41) * TAU; p = S(a, .03, 1.5); M.chunk(p.x, p.y, p.z + .4, 1.1, 1.0, .6, ('#9aa25c', '#d9a94c')[k % 2], n=9, sq=.95)
    return done(cone('Kalderos', 0, 47, 0, 24, 9, 5.4, 1.5, .14, 11, .1, lambda I_, a: min(I_.R * .72, I_.ra(a) * .98 - 1), 1936, extra=ex), 3.4, .5, (.88, 1.1), rays=40)


def small_one(): return done(cone('Thera Minor', 0, 13, 0, 14, 5, 2.4, 1.3, .12, 6, .05, lambda I_, a: 9, 1937), 1.6, .5, (.88, 1.1), rays=48)


# ================================================================== Sulphur Rest: the steps
def springs():
    """every bath has made its own bath: lips of white and yellow that grew where the water ran over, and beards where it still does"""
    M = Model(1938); T = [(25, 2.0), (20.6, 4.6), (16.6, 7.4), (12.8, 10.4), (9.2, 13.6), (5.6, 17.2)]; n = 48; SU = ('#fffaec', '#fbf0cc', '#f6e2a0', '#fff6dc', '#f2dc94'); PO = ('#7fd6d0', '#93dfd4', '#6cc8c8')
    def L(r0, y, k, sc=1.): a = TAU * k / n; w = r0 * (1 + .075 * math.sin(a * 5 + y) + .04 * math.sin(a * 9 + y * 2) + .02 * sc * abs(math.sin(a * 12 + y))) * (1.12 if math.cos(a) > 0 else .92 + 0 * a); w2 = r0 * (1 + .075 * math.sin(a * 5 + y) + .02 * sc * abs(math.sin(a * 12 + y))); return Vector((-math.sin(a) * w2, -math.cos(a) * w, 0))
    for t, (r, y) in enumerate(T):
        up = lambda k: .28 * abs(math.sin(TAU * k / n * 12 + y)) + .1 * math.sin(k * 1.7); D_ = 5 if t == 0 else 3.4
        R = [[L(r * q, y, k, s) + Vector((0, 0, y - D_ * d + (up(k) if d < .12 else 0) - (.5 * hsh(k, t) if .3 < d < .9 else 0))) for k in range(n)] for q, d, s in ((1.10, 1.0, .3), (1.085, .72, 1.4), (1.05, .4, 1.8), (1.035, .13, 1.6), (1.0, 0, 1.0), (.965, .02, .6), (.955, .16, .5))]
        M.loft(R, lambda i, j: '#fffaf0' if i in (3, 4) else '#e6f2ea' if i == 5 else ('#b4e6de', '#c9efe6')[i % 2] if hsh((j // 2) * 2, 3 + t) < .46 else SU[((j // 3) * 2 + i + t) % 5], caps=False, plane=0)
        nx = T[t + 1][0] * 1.0 if t < 5 else 0.01
        for q0, q1, c in ((.962, lerp(nx / r, .962, .55), 0), (lerp(nx / r, .962, .55), nx / r, 1)): M.loft([[L(r * q, y, k, .5) + Vector((0, 0, y - .32)) for k in range(0, n, 2)] for q in (q0, q1)], lambda i, j: PO[(c + t + (j // 4)) % 3] if c else '#a9e8de', caps=False)
        for k in range(0, n, 2):      # beards of stone
            if hsh(k, 7 + t) < .45: p = L(r * 1.055, y, k + .5, 1.6); l = .8 + 1.5 * hsh(k, t); lock(M, [p + Vector((0, 0, y - .1)), p * 1.012 + Vector((0, 0, y - .5 * l)), p * 1.01 + Vector((0, 0, y - l - .5))], (.42, .34, .03), ('#fffaf0', '#f3e2a4')[k % 4 // 2], 5)
    M.loft([[(q * (1 + .12 * math.sin(j * 2.2 + i)) * math.cos(TAU * j / 11), q * (1 + .12 * math.sin(j * 2.2 + i)) * math.sin(TAU * j / 11), z) for j in range(11)] for i, (z, q) in enumerate(((16.4, 3.4), (17.6, 2.6), (19.0, 2.1), (20.4, 1.2), (20.9, 1.15), (20.5, .8)))], lambda i, j: SU[(i * 2 + j) % 5] if i < 4 else '#7fd6d0', plane=.14, crisp=.4)
    return done(M, 1.8, .38, (.95, 1.06), rays=44)


# ================================================================== Grimholm
BLK, BLKL, BLKD = '#525a68', '#67707f', '#424957'


def ringwall():
    """walls shaped like ships, against the ice. The ice has won twice; they have built it again, thicker, and a little crooked"""
    I_ = Isle('Grimholm'); M = Model(1940); N, gap = 30, .3; ro = lambda a: I_.ra(a) - 2.0; sec = lambda k: gap + k / N * (TAU - 2 * gap); H = lambda k: 13 + 1.6 * hsh(int(k) >> 1, 4)
    R = []
    for k in range(N + 1):
        a = sec(k); h = H(k); r = ro(a); R.append([I_.P(a, r + o, z) for o, z in ((.3, -4), (.0, 1.4), (-.5, 1.8), (-1.4, h * .45), (-1.9, h * .47), (-3.0, h - .9), (-2.6, h - .7), (-2.6, h), (-5.4, h + .1), (-5.0, h * .4), (-5.4, 0))])
    M.loft(R, lambda i, j: '#37414f' if j == 0 else BLKL if j == 1 else SNW if j == 7 and i % 4 else (BLK, BLKL, BLK, '#4a5260')[(i * 2 + j) % 4], plane=.2, crisp=.45)
    for k in range(N):
        a = sec(k + .5); h = min(H(k), H(k + 1)); w = math.pi / N * (1 - gap / math.pi)
        for j in (-1, 0, 1):
            if hsh(k, j + 5) < .12: continue
            b = a + j * w * .68; p = I_.P(b, ro(b) - 3.3, 0)
            with M.at(p.x, p.y, 0, rz=-b, ry=.04 * math.sin(k * 3 + j)): M.hull([(x, y, z) for x in (-.95, .95) for y in (-.7, .7) for z in (h - .3, h + 1.9 + .25 * hsh(k, j))], (BLK, BLKL)[(k + j) % 2], plane=.14); M.hull([(x, y, z) for x in (-1.0, 1.0) for y in (-.75, .75) for z in (h + 1.85 + .25 * hsh(k, j),)] + [(x, y, h + 2.45) for x in (-.7, .6) for y in (-.4, .4)], SNW)
        for j in range(3): b = a + (j - 1) * w * .6; z = 3 + 3.1 * ((k * 5 + j * 7) % 4) * .8; q = lerp(-.6, -1.4, min(1, z / 6)) - (1.4 if z > h * .47 else 0) + .15; p = I_.P(b, ro(b) + q, z); M.hull([p + Vector((x * math.cos(b) - y * -math.sin(b), -x * math.sin(b) - y * math.cos(b), u)) for x in (-1.0, 1.0) for y in (-.6, .3) for u in (-.5, .5)], (BLKD, BLKL)[(k + j) % 2], plane=.1)
        if k % 3 == 1:
            # a bow: stone planks, a figurehead that has seen off a lot of ice
            p = I_.P(a, ro(a) - 3.2, 0); y1 = h * .9
            with M.at(p.x, p.y, 0, rz=-a, rx=.0):
                for s in (-1, 1):
                    for i in range(4):
                        z0, z1 = lerp(-4, y1, i / 4), lerp(-4, y1, (i + 1) / 4); f = lambda z, t: Vector((s * lerp(5.0 - .5 * (z + 4) / (y1 + 4), .12, t ** 1.5), -lerp(1.0, 9.6 + 1.6 * max(0, z / y1) ** 2, t), z)); L = [[f(z, t) + Vector((s * o, 0, 0)) for z, o in ((z0, .28), (z1, .02))] + [f(z, t) - Vector((s * 1.2, 0, 0)) * (1 - t) for z in (z1, z0)] for t in (0, .35, .7, 1)]; M.loft(L, (BLK, BLKL, '#4a5260', '#5b6473')[(i + k) % 4], plane=.14, crisp=.35)
                    M.hull([(s * 4.6, -.9, y1), (s * 4.4, 1, y1), (0, -10.8, y1 + .2), (0, 1, y1), (s * 3.6, -1.4, y1 + .7), (0, -9.4, y1 + .8), (0, 1, y1 + .9)], SNW, plane=.12)
                M.beam([(0, -9.4, -4), (0, -9.8, 2), (0, -11.2, y1 * .98), (0, -12.0, y1 + 2.4)], .62, IRN, n=6, end=.5)
                S = Skin(.4); S.limb([(0, -11.8, y1 + 1.6, .8), (0, -12.3, y1 + 3.2, .72), (0, -13.4, y1 + 3.8, .66), (0, -14.8, y1 + 3.3, .36)]); S.limb([(.35, -12.6, y1 + 4.1, .28), (.7, -11.8, y1 + 5.0, .06)], k=.2); S.put(M, 130, '#6f5648', res=40)
    return done(M, 2.8, .55, (.82, 1.12), [(-4, '#3a4656', .7), (1.6, '#8fa6ba', .35), (3, BLK, 0)], rays=32)


def wall_tower():
    """4.2 wide, 14.5 high. A snow cap that has slipped over one ear"""
    M = Model(1941); n = 10; h, b = 14.5, 4.2
    M.loft([[(r * (1 + .03 * math.sin(j * 2.6 + i)) * math.cos(TAU * j / n), r * (1 + .03 * math.sin(j * 2.6 + i)) * math.sin(TAU * j / n), z) for j in range(n)] for i, (z, r) in enumerate(((-5, 5.2), (.4, 4.9), (.8, 4.6), (5.2, 4.35), (5.5, 4.15), (10.4, 3.95), (10.7, 4.1), (13.4, 4.0), (14.6, 5.3), (15.2, 5.4), (17.2, 5.3), (17.3, 4.6))) ], lambda i, j: (BLK, BLKL, '#4a5260')[(i + j * 2) % 3], plane=.18, crisp=.3)
    for j in range(n): a = TAU * j / n; M.hull([(5.1 * math.cos(a) + x * math.cos(a) - y * math.sin(a), 5.1 * math.sin(a) + x * math.sin(a) + y * math.cos(a), z) for x in (-1.0, .3) for y in (-.32, .32) for z in (13.2, 14.4)] + [(4.2 * math.cos(a), 4.2 * math.sin(a), 12.2)], BLKD, plane=.08)
    M.loft([[(r * math.cos(TAU * j / 14) + dx, r * math.sin(TAU * j / 14), z + (.25 * math.sin(j * TAU * 3 / 14) if i < 3 else 0)) for j in range(14)] for i, (z, r, dx) in enumerate(((17.0, 5.9, 0), (17.1, 6.3, .05), (17.8, 6.3, .1), (19.3, 5.2, .2), (20.8, 3.3, .45), (21.8, 1.7, .75), (22.2, .5, .9)))], lambda i, j: '#7a5c4a' if i == 0 else (SNW, '#f8faf7', '#e4ebec')[(i + j) % 3], plane=.24, crisp=.4)
    for j in range(7): a = .5 + .3 * j; l = 1.0 + 1.3 * hsh(j, 2); M.hull([(6.1 * math.cos(a) + x, 6.1 * math.sin(a) + y, 17.2) for x in (-.18, .18) for y in (-.18, .18)] + [(6.1 * math.cos(a), 6.1 * math.sin(a), 17.2 - l)], ICE_)
    for j in range(5): a = -math.pi / 2 + TAU * j / 5; [(lambda z, r, w, q: (M.loft([[(c * r_ - s * x, s * r_ + c * x, z + y) for x, y in ((-w * g, -.1), (w * g, -.1), (w * g, q * .7), (0, q * g), (-w * g, q * .7))] for r_, g in ((r - .3, 1.3), (r + .1, 1.3), (r + .12, 1.0))], '#d8ccb6'), lite(M, [(c * (r + .15) - s * x, s * (r + .15) + c * x, z + y) for x, y in ((-w, 0), (w, 0), (w, q * .68), (0, q * .94), (-w, q * .68))], '#ffb95a')))(z, r, w, q) for c, s in ((math.cos(a), math.sin(a)),) for z, r, w, q in ((15.3, 5.22, .42, 1.3), (7.2, 4.0, .36, 1.5))]
    return done(M, 2.0, .5, (.84, 1.1), rays=48)


def gatehouse():
    """7 wide enough for a cart, 10 high enough for a load of hay. Iron teeth, two dragons, one of them asleep"""
    M = Model(1942); I_ = Isle('Grimholm'); r = I_.ra(0) - 5.6; w = 2 * math.tan(.3) * r * .8
    archwall(M, w, -1, 14.2, 3.6, 7.2, 11.0, BLK, m=8, y=0, plane=.34)
    A, B_ = arch(9.6, 11.2, 9), arch(7.2, 10, 9); M.loft([[(a, y, b) for y, (a, b) in ((-2.5, p), (-1.6, p), (-1.6, q), (-2.5, q))] for p, q in zip(A, B_)], lambda i, j: (BLKL, '#7b8494')[i % 2], plane=.2, crisp=.5)
    for k in range(-3, 4): M.hull([(k * w / 7 + x, y, z) for x in (-w / 22, w / 22) for y in (-1.7, -.4) for z in (14, 15.9 + .2 * math.sin(k * 3))], (BLK, BLKL)[k % 2], plane=.14); M.hull([(k * w / 7 + x, y, 15.9 + .2 * math.sin(k * 3) + z) for x, y, z in ((-w / 20, -1.8, 0), (w / 20, -1.8, 0), (w / 20, -.3, 0), (-w / 20, -.3, 0), (0, -1.0, .6))], SNW)
    for k in range(-3, 4): z1 = 10.2 - abs(k) * .5; rod(M, (k * 1.05, 0, 6.6), (k * 1.05, 0, z1), .18, IRN, n=5); M.hull([(k * 1.05 + x, y, 6.7) for x in (-.24, .24) for y in (-.24, .24)] + [(k * 1.05, 0, 5.8)], IRN)
    for z in (7.4, 8.8): rod(M, (-3.4, 0, z), (3.4, 0, z), .16, IRN, n=4)
    for s in (-1, 1):
        d = .9 if s > 0 else -.4; S = Skin(.4, sym=False); S.limb([(s * 5.6, -1.4, 11.8, 1.1), (s * 5.4, -3.2, 12.8 + d, .9), (s * 5.0, -4.8, 12.6 + d, .85), (s * 4.7, -6.6, 11.6 + d, .55), (s * 4.6, -7.4, 11.3 + d, .4)]); S.limb([(s * 5.4, -4.6, 13.3 + d, .3), (s * 5.9, -3.4, 14.4 + d, .06)], k=.2); S.limb([(s * 4.7, -4.6, 13.3 + d, .3), (s * 4.4, -3.4, 14.4 + d, .06)], k=.2); S.limb([(s * 4.9, -4.6, 11.8 + d, .45), (s * 4.75, -6.6, 10.6 + d + (.5 if s < 0 else 0), .28)], k=.2)
        S.put(M, 240, '#7a5c4a', res=48)
        for q in (-1, 1): e = Vector((s * 4.9 + q * .72, -5.2, 12.95 + d)); (M.chunk(*e, .18, .18, .18, '#ffb95a', n=9, sq=1) if s > 0 else M.beam([e + Vector((0, .3, .05)), e + Vector((0, -.3, -.05))], .07, '#3a2c28', n=4))
    return done(M, 2.4, .52, (.84, 1.1), [(-1, '#8fa6ba', .3), (2, BLK, 0)], rays=48)


def hall3():
    """three houses on top of each other, because there is always one winter that is worse than the last"""
    M = Model(1943); y = -3; n = 8; oct_ = lambda w, z, c=.12: [(x * w / 2, q * w / 2, z) for x, q in ((-1, -1 + 2 * c), (-1 + 2 * c, -1), (1 - 2 * c, -1), (1, -1 + 2 * c), (1, 1 - 2 * c), (1 - 2 * c, 1), (-1 + 2 * c, 1), (-1, 1 - 2 * c))]
    for q, (w, h) in enumerate(((17, 15), (13.5, 9.5), (10, 8.5))):
        with M.at(.15 * q, .1 * q, 0, rz=(-.02, .035, -.03)[q]):
            M.loft([oct_(w * k, y + h * t) for t, k in ((0, 1.04), (.3, 1.0), (.32, .975), (.7, .955), (.98, .945))], (BLK, '#6f5648', '#5f4a40')[q], plane=.24, crisp=.3)
            for a in range(4):
                with M.at(rz=a * math.pi / 2):
                    for x in ((-.3, 0, .3) if w > 12 else (-.2, .2)):
                        if q == 0 and a == 0 and x == 0: continue
                        with M.at(x * w, -w * .477, y + h * .5): awin(M, 1.05, 2.0, True, 3)
                    for x in (-.44, .44): rod(M, (x * w, -w * .49, y + 1), (x * w, -w * .475, y + h), .34, '#7a5c4a', n=6)
                    if q: [rod(M, (-w * .44, -w * .485, y + h * z), (w * .44, -w * .485, y + h * z), .22, '#7a5c4a', n=5) for z in (.42, .8)]
            # the roof between: a deep skirt of snow over birch bark, lifted at the corners
            nw = (13.5, 10, .0)[q]; z0 = y + h
            if q < 2: E = lambda k, z, up: [(x * k * w / 2, v * k * w / 2, z + (up if j % 2 == 0 else 0) + .1 * math.sin(j * 3)) for j, (x, v) in enumerate(((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0)))]; M.loft([E(1.0, z0 - .7, .2), E(1.2, z0 - .9, .9), E(1.21, z0 - .3, 1.0), E(1.05, z0 + .8, .3), E(nw / w * 1.0, z0 + 2.2, 0)], lambda i, j: '#5f4a40' if i == 0 else (SNW, '#f8faf7')[(i + j) % 2], plane=.2, crisp=.4)
            y += h
    M.loft([[(x * k + b, v * k, z) for x, v in ((-1, -1), (0, -1.02), (1, -1), (1.02, 0), (1, 1), (0, 1.02), (-1, 1), (-1.02, 0))] for z, k, b in ((y - .5, 5.2, 0), (y - .3, 6.2, 0), (y + .5, 6.2, .1), (y + 3.0, 4.2, .2), (y + 6.0, 2.2, .3), (y + 9.4, .3, .5))], lambda i, j: '#5f4a40' if i == 0 else (SNW, '#e4ebec', '#f8faf7')[(i + j) % 3], plane=.22, crisp=.4)
    for s in (-1, 1): lock(M, [(s * .1, 0, y + 8.6), (s * 1.4, 0, y + 10.2), (s * 2.0, 0, y + 11.6), (s * 1.5, 0, y + 12.6)], (.42, .4, .3, .1), '#7a5c4a', 6)
    with M.at(0, -8.5, 0): arch_door(M, 3.4, 5.6, '#7a5c4a', '#8a3a30', m=5); M.loft([[(x, v, z) for x, z in ((-2.9, 5.6), (0, 8.2), (2.9, 5.6), (2.9, 6.4), (0, 9.2), (-2.9, 6.4))] for v in (-2.0, .4)], '#5f4a40', plane=.1); M.hull([(x, v, z) for v in (-2.2, .4) for x, z in ((-3.1, 6.3), (0, 9.1), (3.1, 6.3), (0, 9.9))], SNW, plane=.1)
    for s in (-1, 1): P = [Vector((s * 4.6 + .25 * math.sin(k * .9), -8.95 - .3 * math.sin(k * .8), 11.2 - 1.45 * k)) for k in range(6)]; M.loft([[p + Vector((e * 1.25, d, 0)) for e, d in ((-1, 0), (1, 0), (1, .2), (-1, .2))] for p in P], '#b8402e'); M.hull([P[2] + Vector((x, -.12 + v, z)) for x, z in ((-.7, .2), (0, 1.0), (.7, .2), (0, -1.1)) for v in (0, .1)], '#e6dcc6'); M.beam([P[0] - Vector((1.5, 0, 0)), P[0] + Vector((1.5, 0, 0))], .14, '#7a5c4a', n=5)
    return done(M, 2.4, .55, (.86, 1.08), rays=44)


# ================================================================== Ravnsey: the rock that is a raven
def raven():
    """she was a rock first. She has her head on one side: somebody down there has bread"""
    M = Model(1944); RV, RVL, RVD = '#464e62', '#5f6a82', '#363d4e'
    S = Skin(3.0, sym=False); S.ball(0, 3.5, 13, 10.6, 13.5, 13.0, rot=(.62, 0, 0)); S.ball(0, -2.2, 21, 8.9, 8.6, 11.4, rot=(.25, 0, 0)); S.limb([(0, -4.2, 26, 7.0), (-.3, -8.2, 34, 5.6), (-.5, -11.2, 38.6, 5.7)], k=3); S.limb([(0, 9, 10, 6.0), (.6, 15.4, 5.6, 4.0), (1.0, 20.5, 2.6, 2.4)], k=3, flat=((0, 0, 1), 1.3))
    S.limb([(0, 0, -4, 10.5), (0, -1, 6, 9.6)], k=4); S.ball(-3.3, -14.6, 39.8, 2.1, 2.1, 2.0, k=.8, cut=True); S.ball(2.9, -14.8, 39.8, 2.1, 2.1, 2.0, k=.8, cut=True); S.ball(-.4, -11.2, 43.0, 3.6, 4.4, 1.6, k=1.6)
    S.put(M, 1500, RV, [(SNW, lambda p: p[:, 1] + .62 * p[:, 2] - 25.5 + 1.8 * np.sin(p[:, 0] * .9) - (p[:, 2] < 14) * 2), (SNW, lambda p: p[:, 2] - 43.0 + .7 * np.sin(p[:, 0] * 1.4))], res=96)
    # the beak, big as a boat; a beard of feathers with ice in it
    B_ = [((-.5, -14.6, 38.8), 3.5, 3.3), ((-.6, -19.6, 39.2), 2.9, 2.7), ((-.8, -25.0, 38.0), 2.0, 2.0), ((-1.0, -29.4, 34.8), 1.1, 1.3), ((-1.1, -31.2, 31.6), .25, .3)]; M.loft([[Vector(p) + Vector((w * x, 0, h * z)) for x, z in ((-1, -.25), (-.86, .4), (0, .95), (.86, .4), (1, -.25), (0, -.42))] for p, w, h in B_], lambda i, j: ('#5d6678', '#727c90', '#727c90', '#5d6678', '#2f3542', '#2f3542')[j], plane=.2, crisp=.3)
    B_ = [((-.5, -14.6, 35.2), 2.9, 1.8), ((-.6, -19.4, 35.0), 2.2, 1.4), ((-.75, -24.2, 33.6), 1.2, .9), ((-.85, -27.0, 32.4), .2, .2)]; M.loft([[Vector(p) + Vector((w * x, 0, h * z)) for x, z in ((-1, .4), (0, .55), (1, .4), (.7, -.6), (-.7, -.6))] for p, w, h in B_], lambda i, j: '#2f3542' if j < 2 else RV, plane=.16, crisp=.3)
    for k in range(11): x = -3.6 + .72 * k; lock(M, [(x, -13.2 - .25 * (3.6 - abs(x)), 35.4), (x * .95, -15.0 - .2 * (3.6 - abs(x)), 32.0), (x * .8, -14.2, 28.6 - 1.2 * (k % 2))], (.95, .85, .08), (RV, RVL, RVD)[k % 3], 5)
    for k in range(6): x = -2.6 + 1.05 * k; M.hull([(x + a, -15.0 + b, 31.8) for a in (-.4, .4) for b in (-.4, .4)] + [(x, -15.0, 28.8 - 2.6 * hsh(k, 3))], ICE_)
    for s in (-1, 1):      # her eye: a pane of ice, and the keeper's lamp behind it; one brow up
        c = Vector((s * 4.35 - .3, -14.4, 39.7)); d = Vector((s * .86, -.5, .1)).normalized(); u = Vector((0, 0, 1)).cross(d).normalized(); v = d.cross(u); D_ = lambda r, o, k=10: [c + d * o + (u * math.cos(TAU * j / k) + v * math.sin(TAU * j / k)) * r for j in range(k)]
        M.loft([D_(2.1, -1.2), D_(2.0, .1), D_(1.55, .3)], '#a9cfe0', plane=.08); lit3(D_(1.4, .42), '#ffb347'); lit3(D_(.95, .5), '#ffd58c'); M.loft([D_(.62, .3), D_(.6, .7), D_(.3, .82)], '#20242e'); lock(M, [c + d * .5 + v * 1.9 - u * 2.6, c + d * 1.3 + v * (2.3 if s > 0 else 1.7), c + d * .2 + v * (1.6 if s > 0 else 1.9) + u * 2.8], (.3, .85, .15), RVD, 6)
    # wings, folded: long stones laid over one another like slates, longest last; a tail like a stair
    for s in (-1, 1):
        for row, (n, z0, y0, l, w) in enumerate(((5, 26.5, -2.6, 8.5, 2.5), (6, 22.5, -.6, 12.5, 2.4), (6, 17.0, 2.0, 18.5, 2.2))):
            for k in range(n):
                t = k / (n - 1); a = Vector((s * (10.3 + .7 * row - 1.2 * t), y0 + 2.2 * t * (row + 1) * .8 - 1.5, z0 + 3.4 - 6.0 * t)); L_ = l * (.7 + .3 * t); b = a + Vector((s * (.6 - 3.0 * t), L_ * .72, -L_ * .72)); m_ = a.lerp(b, .5) + Vector((s * 1.3, 0, .3)); o = Vector((s, .2, .3)).normalized(); e = (b - a).normalized().cross(o).normalized()
                M.loft([[p + e * q * w * k_ + o * h for q, h in ((-1, -.3), (-.1, .55), (1, -.1), (0, -.6))] for p, k_ in ((a, .7), (m_, 1.0), (a.lerp(b, .82) + Vector((s * .7, 0, .1)), .8), (b, .12))], (RVL, RV, RVD, '#58617a')[(k + row) % 4], plane=.16, crisp=.35)
                if (k + row) % 2 == 0: p = a.lerp(m_, .5) + o * .75; M.loft([[q_ + e * q * w * .62 + o * h for q, h in ((-1, -.2), (0, .32), (1, -.2))] for q_ in (p, p.lerp(b, .35))], SNW)
    # feathers on her breast, laid like tiles, ruffled where the wind comes from
    for r_ in range(6):
        for k in range(7):
            z = 30 - 4.0 * r_ - .7 * abs(k - 3); an = (k - 3 + .5 * (r_ % 2)) * .36; f = M.touch((26 * math.sin(an), -2 - 30 * math.cos(an), z), (-math.sin(an), math.cos(an), 0), .05)
            if f is None: continue
            o = Vector((math.sin(an), -math.cos(an), 0)); e = Vector((math.cos(an), math.sin(an), 0)); w = 1.5; l = 3.6 + .8 * hsh(k, r_); up = .5 + .5 * hsh(r_, k); M.loft([[f + e * x * w * q + o * (d + y_) + Vector((0, 0, -l * t)) for x, y_ in ((-1, 0), (0, .3), (1, 0), (0, -.5))] for t, q, d in ((0, .55, -.1), (.45, 1.0, .25), (.85, .6, up), (1.0, .05, up + .1))], (RV, RVL, RVD, '#525c72')[(k * 2 + r_) % 4])
    for k in range(5): x = (k - 2) * 1.5; M.hull([(x + a * 1.1, y, z + h) for a in (-1, 1) for y, z in ((14, 7.6 - abs(k - 2) * .6), (25.5 - abs(k - 2) * 1.4, 1.2)) for h in (-.4, .4)], (RVL, RV)[k % 2], plane=.12)
    for s in (-1, 1):
        for k in range(3): lock(M, [(s * 5.0, -7.6, 2.6), (s * 5.0 + (k - 1) * 1.9, -10.8, 2.0), (s * 5.0 + (k - 1) * 3.0, -13.2, .2)], (1.3, .95, .2), RVD, 6)
    M.hull([(x, y, z) for x, y, z in ((-1.2, -11.4, 44.2), (1.0, -11.4, 44.2), (-1.0, -8.6, 44.2), (.9, -8.6, 44.2), (-.9, -10.9, 46.6), (.7, -10.9, 46.6), (-.8, -9.0, 46.6), (.6, -9.0, 46.6))], '#7a5c4a', plane=.08); lite(M, [(x, -11.3, z) for x, z in ((-.4, 45.2), (.3, 45.2), (.3, 46.0), (-.4, 46.0))], '#ffb95a')
    return done(M, 2.8, .52, (.84, 1.12), rays=44)


# ================================================================== Jotun's Brow
def jotun():
    """he pulled the ice up to his nose and told nobody to light a fire. That was before there were people to tell"""
    I_ = Isle("Jotun's Brow"); M = Model(1945); c0 = -I_.R * .3; y0 = I_.ground(math.pi, -c0) - 1.5; JO, JOL, JOD = '#98cbee', '#bce2f8', '#6aa9d6'
    S = Skin(4.0, sym=False); S.ball(0, 3, 14, 29.5, 25.5, 32); S.ball(0, -6, 30, 23, 17.5, 14.5, k=7); S.ball(-13.5, -14.5, 4.5, 9.5, 8.0, 7.4, k=5); S.ball(13.5, -14.5, 4.2, 9.5, 8.0, 7.4, k=5)
    S.limb([(0, -20, 21.5, 3.2), (.4, -25.4, 14, 4.2), (.6, -29.6, 6.4, 5.6), (.6, -29.4, 2.4, 5.8)], k=2.6); S.ball(5.6, -26.6, 2.6, 3.4, 4.0, 3.2, k=1.6); S.ball(-4.6, -26.6, 2.6, 3.4, 4.0, 3.2, k=1.6)
    S.limb([(2.5, -22.4, 21.6, 2.8), (9.5, -23.4, 24.2, 3.6), (17.5, -18.2, 23.6, 3.2), (23.5, -10.2, 20.0, 1.6)], k=2.4); S.limb([(-2.5, -22.4, 21.2, 2.8), (-9.5, -23.6, 22.8, 3.6), (-17.5, -18.4, 21.6, 3.2), (-23.5, -10.4, 18.0, 1.6)], k=2.4)
    for s in (-1, 1): S.ball(s * 10.6, -19.8, 13.6, 6.2, 4.4, 3.9, k=1.4); S.ball(s * 26.5, 1.5, 14, 4.2, 5.6, 7.4, k=2)
    for z, w, d in ((29.0, 13, .8), (32.8, 11.4, -.4), (36.2, 8.6, .3)): S.limb([(x * w, -21.6 + .45 * (z - 29) + 7.6 * x * x * (w / 13) ** 2, z + d * math.sin(x * 3) + 1.2 * (1 - x * x), .55 + .35 * (1 - x * x)) for x in (-1, -.6, -.2, .2, .6, 1)], k=.9, cut=True)
    S.put(M, 2600, JO, [(JOL, lambda p: p[:, 1] * -.5 + p[:, 2] - 40.5 + 1.6 * np.sin(p[:, 0] * .3)), (JOD, lambda p: 3.4 - np.linalg.norm((p - np.array([0, -24, 2])) * np.array([.12, .3, .9]), axis=1)), (SNW, lambda p: p[:, 2] - 38.8 + 2.0 * np.sin(p[:, 0] * .35) + .12 * p[:, 1])], res=112)
    for z, w, d in ((29.4, 13, .8), (33.4, 11.0, -.4), (36.8, 7.6, .3)):      # he is dreaming of something
        F_ = [M.touch((x * w, -60, z + d * math.sin(x * 3) + 1.2 * (1 - x * x)), (0, 1, 0), .08) for x in (-1, -.7, -.4, -.1, .2, .5, .8, 1)]; F_ = [f for f in F_ if f is not None]; M.beam(F_, .36, JOD, n=5, end=.2)
    for s in (-1, 1):
        # lids, heavy as doors; a seam, lashes with frost on them
        E = [M.touch((s * x, -60, z), (0, 1, 0), .1) or Vector((s * x, -22, z)) for x, z in ((5.2, 12.0), (7.6, 10.7), (10.4, 10.2), (13.2, 10.6), (15.8, 12.2))]; M.beam(E, .42, '#4f87a8', n=5)
        for i, e in enumerate(E): lock(M, [e, e + Vector((s * .25 * (i - 1.5), -1.2, -1.1)), e + Vector((s * .55 * (i - 1.5), -1.9, -2.7))], (.42, .3, .04), SNW, 5)
        # brows of drifted snow, with a fringe
        C_ = curve([(s * 2.6, -25.6, 23.0), (s * 9.0, -27.4, 26.6 - .8 * (s < 0)), (s * 17, -21.6, 26.4 - 1.6 * (s < 0)), (s * 24.4, -12.0, 21.6 - 1.4 * (s < 0)), (s * 26.6, -7.0, 17.0)], 3); lock(M, C_, [.9 + 2.7 * math.sin(math.pi * min(1, .12 + .84 * i / (len(C_) - 1))) ** .8 for i in range(len(C_))], SNW, 8, turn=.3)
        for i in range(1, len(C_) - 2): p = C_[i] - Vector((0, .4, 2.2)); l = 1.6 + 3.0 * hsh(i, s); M.hull([p + Vector((a * .5, b * .5, .8)) for a in (-1, 1) for b in (-1, 1)] + [p - Vector((0, 0, l))], (ICE_, PAL)[i % 2])
        # his hair and beard, frozen as they fell, all to one side: there was a wind that day
        for k in range(8):
            a = 1.0 + .23 * k; b = .1 * math.sin(k * 2.3); P = [(s * 27.5 * math.sin(a + b * m_ * .5) * (.66 + .11 * m_), 2.6 - 25 * math.cos(a + b * m_ * .5) * (.66 + .11 * m_) + .6 * m_ - .9 * m_ * (s > 0), z) for m_, z in enumerate((40.5, 33, 24, 13, 3, -3))]; C2 = curve(P, 2); lock(M, C2, [1.0 + 1.9 * math.sin(math.pi * min(1, .15 + .8 * i / (len(C2) - 1))) for i in range(len(C2))], (JOL, SNW, JO)[k % 3], 6, turn=k)
        for k in range(4): x = 5.6 + 3.1 * k; C2 = curve([(s * (2.4 + 1.8 * k), -29.8 + 1.0 * k, 1.8), (s * x, -32.4 + 1.7 * k, .6 + .4 * k), (s * (x + 3.0), -33.6 + 2.6 * k, -1.4)], 2); lock(M, C2, (1.3, 1.9, 1.8, 1.4, .5), (SNW, JOL)[k % 2], 6)
        # his fingers, over the edge of the ice, as over a blanket
        for k in range(4):
            a = s * (.62 + k * .14); r = I_.ra(a)
            if I_.jetty(a, r + 1.2, 6): continue
            g = I_.ground(a, r - 6) * .55; o = lambda q, z: I_.P(a, r + q, z - y0 + (g if z > 0 else 0)) + Vector((0, c0, 0)); w = (1, 1.12, 1.05, .85)[k] * 2.3; F = Skin(.8, sym=False); F.limb([(*o(-10, .4), w * 1.05), (*o(-5.6, 4.4), w * 1.12), (*o(-2.4, 5.6), w * .92), (*o(1.0, 5.2), w * 1.04), (*o(3.4, 2.2), w * .86), (*o(4.0, -1.8), w * .7)]); F.put(M, 230, JO, [(SNW, lambda p: p[:, 2] - (5.4 + g - y0 + w * .55)), (JOL, lambda p: -(p[:, 2] - (1.8 + g - y0)))], res=52)
            N_ = o(3.6, 1.6); d = Vector((-math.sin(a), -math.cos(a), 0)); e = Vector((d.y, -d.x, 0)); M.loft([[N_ + d * (w * .84 + h) + e * x * w * .55 + Vector((0, 0, z)) for x, z in ((-1, 1.0), (1, 1.0), (1.05, -1.6), (.5, -2.8), (-.5, -2.8), (-1.05, -1.6))] for h in (-.7, .16)], '#e4f2f6', plane=.12)
            for q in (-5.4, 1.0):
                for j in (-1, 1): p = o(q + .5 * j, 5.0 + w * .95 + (-.6 if q < 0 else 0)); M.beam([p - e * w * .5 - Vector((0, 0, .3)), p + Vector((0, 0, .12)), p + e * w * .5 - Vector((0, 0, .3))], .16, JOD, n=4)
    return done(M, 3.6, .42, (.88, 1.08), [(-6, '#5d9cc0', .7), (6, JO, .2), (44, '#eef4f2', .3)], rays=36)


# ================================================================== Isvik: the bay that froze, and the ship in it
def iceshore():
    """the waves came in, one behind the other, and did not go out again"""
    I_ = Isle('Isvik'); M = Model(1946); N, gap = 30, .5; sec = lambda k: gap + k / N * (TAU - 2 * gap); hh = lambda k: (19 - 7 * abs(k / N * 2 - 1) ** 3) * (.72 + .56 * hsh(int(k), 5)); ro = lambda a: I_.ra(a) + 1.0; ri = lambda a: I_.R * .6 * (1 + .06 * math.sin((a + I_.thc) * 3 + 1)); c = icec(12)
    R = []; sub = 2
    for q in range(N * sub + 1):
        k = q / sub; i = min(N - 1, int(k)); f = k - i; h = hh(i) * (1 - f) + hh(i + 1) * f; a = sec(k); h *= .82 + .24 * abs(math.sin(q * 1.31)); cu = 3.4 + 1.6 * math.sin(q * .9); L_ = ro(a) - ri(a)
        R.append([I_.P(a, ro(a) + o, z) for o, z in ((.4, -4), (-.4, .6), (-1.8, h * .4), (-3.4, h * .78))] + [I_.P(a, r, z) for r, z in ((ro(a) - 5.6, h), (ro(a) - 5.6 - cu * .8, h * 1.06), (ro(a) - 5.6 - cu * 1.5, h * .93), (ro(a) - 5.2 - cu * 1.0, h * .8), (ro(a) - 5.8 - cu * .35, h * .52), (lerp(ro(a) - 7, ri(a), .55), h * .24), (ri(a) + .6, 1.6 + .6 * math.sin(q * 2.2)), (ri(a) - .2, -3))])
    M.loft(R, lambda f, i: SNW if f.normal.z > .5 else (PAL, '#b9dfeb', ICE_)[i % 3] if f.normal.z > -.12 else '#7cc3dc', facet=True, plane=.4, crisp=.4)
    for q in range(1, N * sub, 2):      # claws of it
        if hsh(q, 4) < .3: continue
        p, o = R[q][6], R[q][5]; d = (p - o).normalized(); l = 1.6 + 2.2 * hsh(q, 8); M.hull([p + Vector((x * .5, y * .5, .5)) for x in (-1, 1) for y in (-1, 1)] + [p + d * .9 - Vector((0, 0, l))], (ICE_, '#8fcfe4')[q % 2])
    # the two that met: over the way in, not quite touching
    for s in (-1, 1):
        a = s * (gap + .03); p = I_.P(a, (ro(a) + ri(a)) / 2, 0); q = I_.P(s * .17, I_.ra(0) * .93, 0); C_ = curve([(p.x, p.y, -4), (p.x, p.y + 1.5, 9), (*p.lerp(q, .1).xy, 17.5), (*p.lerp(q, .42).xy, 24.2 + s), (*p.lerp(q, .8).xy, 25.6 + s), (*p.lerp(q, 1.04).xy, 22.4 + s), (*p.lerp(q, 1.0).xy, 19.6 + s)], 3); m = len(C_) - 1
        rope_ = [6.0 * (1 - (i / m) ** 1.15) + .35 for i in range(m + 1)]; RR = []
        for i, c_ in enumerate(C_):
            d = (C_[min(m, i + 1)] - C_[max(0, i - 1)]).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); v = d.cross(u); RR.append([c_ + (u * math.cos(TAU * j / 9) * 1.15 + v * math.sin(TAU * j / 9) * .85) * rope_[i] * (1 + .09 * math.sin(j * 2.3 + i * .6)) for j in range(9)])
        M.loft(RR, lambda f, i: SNW if f.normal.z > .5 else (PAL, '#b9dfeb', ICE_)[i % 3] if f.normal.z > -.2 else '#7cc3dc', facet=True, plane=.35, crisp=.35)
        for i in range(m // 2, m, 1): p_ = C_[i] - Vector((0, 0, rope_[i] * .8)); l = 1.0 + 3.0 * hsh(i, s + 3); M.hull([p_ + Vector((x * .45, y * .45, .6)) for x in (-1, 1) for y in (-1, 1)] + [p_ - Vector((0, 0, l))], (ICE_, '#8fcfe4')[i % 2])
    return done(M, 3.0, .42, (.92, 1.06), [(-5, '#3d87ab', .9), (.6, '#5aa8c6', .7), (8, '#9fdbee', .3), (18, SNW, 0)], rays=36)


def stayed():
    """she came in for one night. There's a stove in the hold now, and curtains. Bow to +x, 24 long; masts at -3.5 (24 high) and 4.5 (27)"""
    M = Model(1947); s_ = 1.12
    with M.at(s=s_):
        with M.at(.6, 0, 4.6, rz=-math.pi / 2): 
            H = Hull(24, 4.1, 1.5, 5.4, bow=1.9, stern=1.6, deck=.3, full=.55, taper=.3); H.build(M, top='#8a5a44', mid='#7a4d3c', low='#5e4238', stripe='#3f6f8f', N=14, cap='#d9b05a', rw=.3, thick=.35, lap=.12)
            for s in (-1, 1):
                for u in (.3, .42, .54, .66, .78): x, y, z = H.side(u, .72, .06); M.hull([(s * (x + a), y + b, z + c) for a in (-.3, .1) for b in (-.55, .55) for c in (-.45, .45)], '#d8ccb6', plane=.06); lite(M, [(s * (x + .13), y + b, z + c) for b, c in ((-.4, -.32), (.4, -.32), (.4, .32), (-.4, .32))][::s], '#ffb95a')
        X = lambda x: x; M.beam([(11.6, 0, 7.6), (15.4, 0, 9.8), (18.6, 0, 11.0)], .42, '#7a5c4a', n=7, end=.18)
        for x, h in ((-3.5, 24), (4.5, 27)):
            M.beam([(x, 0, 3), (x + .15, .1, h * .5), (x, 0, h)], .52, '#7a5c4a', n=8, end=.2)
            for v, l in ((.58, 5.8), (.82, 3.9)):
                t = .12 if v > .6 else -.09; P = [Vector((x + .3, y, h * v + t * y - .02 * y * y)) for y in (-l, -l / 2, 0, l / 2, l)]; M.beam(P, .24, '#6b4d3a', n=6, end=.18); C2 = [p + Vector((0, 0, -.45 - .25 * math.sin(i * 1.7))) for i, p in enumerate(P)]; lock(M, C2, (.35, .62, .5, .66, .3), '#d9cfba', 7); [M.chunk(p.x, p.y, p.z + .25, .5, l * .3, .22, SNW, n=9, sq=.95) for p in P[1:4]]
                for i in range(6): y = -l + 2 * l * (i + .5) / 6; p = Vector((x + .3, y, h * v + t * y - .8)); M.hull([p + Vector((a * .16, b * .16, .3)) for a in (-1, 1) for b in (-1, 1)] + [p - Vector((0, 0, .6 + 1.6 * hsh(i, x)))], ICE_)
            for s in (-1, 1): [M.beam([(x - 1.4 + 1.3 * q, s * 4.0, 6.0), (x, 0, h * .84)], .07, '#5a4a3c', n=3) for q in (0, 1)]
        # the house on her poop, a roof with snow; a hatch with a hen-ladder; curtains, a wreath
        M.loft([[(x, y, z) for y, z in ((-2.7, 5.6), (-2.6, 8.4), (0, 10.0), (2.6, 8.4), (2.7, 5.6))] for x in (-10.4, -5.2)], '#8a5a44', plane=.12); M.loft([[(x, y, z) for y, z in ((-3.4, 8.0), (0, 10.2), (3.4, 8.0), (3.3, 8.7), (0, 11.3), (-3.3, 8.7))] for x in (-11.0, -8, -4.6)], SNW, plane=.14)
        for s in (-1, 1): M.hull([(-7.8 + a, s * (2.62 + b), 7.0 + c) for a in (-.75, .75) for b in (-.1, .14) for c in (-.7, .75)], '#d8ccb6', plane=.05); lite(M, [(-7.8 + a, s * 2.8, 7.0 + c) for a, c in ((-.55, -.5), (.55, -.5), (.55, .55), (-.55, .55))][::s], '#ffb95a')
        for y in (-1.4, 1.4): lite(M, [(-10.45, y + a, c) for a, c in ((-.6, 6.4), (.6, 6.4), (.6, 7.6), (-.6, 7.6))], '#ffb95a')
        for k in range(5): M.chunk(-1 + 2.6 * k - 1.4, (-1) ** k * 1.6, 5.35, 1.6, 1.3, .5, SNW, n=11, sq=.95)
    c = icec(8)
    for k in range(11): a = TAU * k / 11; q = Vector((13.6 * math.cos(a), 6.6 * math.sin(a), 0)); t = Vector((math.cos(a), math.sin(a) * 1.6, 0)).normalized(); crag(M, q.x, q.y, 1.8 + .6 * math.sin(k * 2), 2.6 + 2.0 * hsh(k, 3), c, k * .8, .22, z=-1)
    return done(M, 2.0, .52, (.86, 1.1), rays=40)


# ================================================================== Rimehold: the stove
def stove():
    """she came on a ship, in pieces, for a palace. She has bow legs, a fat stomach, and nobody in the Reach would swap her for the palace"""
    M = Model(1948); n = 20; F_ = ('#4d4a55', '#5b5865', '#434049'); BR, BRL_ = '#c98f42', '#e0ab5c'
    for k in range(4): a = TAU * k / 4 + math.pi / 4; f = lambda r, z: (r * math.cos(a), r * math.sin(a), z); lock(M, curve([f(5.4, 3.0), f(8.0, 2.6), f(8.9, 1.2), f(8.0, .1), f(8.4, -.8), f(9.8, -1.0)], 2), (1.0, 1.35, 1.5, 1.4, 1.2, 1.0, .95, .95, 1.1, 1.25, .7), F_[1], 8); M.chunk(*f(9.0, 1.4), .7, .7, .7, BR, n=12, sq=1)
    P = [(1.6, 6.2), (1.9, 7.8), (2.5, 8.5), (3.1, 8.4), (3.5, 7.5), (5.6, 8.5), (8.6, 9.1), (11.4, 8.7), (13.8, 7.4), (15.0, 6.6), (15.4, 7.7), (16.2, 7.9), (16.8, 7.5), (17.2, 6.3), (19.0, 5.6), (20.4, 4.4), (20.7, 5.0), (21.3, 4.9), (21.8, 3.0), (22.6, 2.5)]; M.turned(P, n, lambda i, j: (BR, BRL_)[j % 2] if i in (2, 10, 11, 16) else F_[(j + i) % 3], plane=.18, crisp=.4)
    for k in range(10): a = TAU * (k + .5) / 10; [lock(M, [(8.3 * math.cos(a + s * .12 * q), 8.3 * math.sin(a + s * .12 * q), z) for q, z in ((0, 5.2), (1, 7.0), (.2, 9.0), (.9, 10.8), (.1, 12.4))], (.2, .42, .3, .4, .1), F_[1], 5) for s in (-1, 1)] if abs(math.sin(a) + 1) > .55 else None      # (cast-iron leaves)
    # the door: the whole fire behind it
    Y = lambda x: -8.75 + .055 * x * x; O, I = arch(10.6, 8.4, 10), arch(9.0, 7.4, 10); M.loft([[(a, Y(a) - e, 3.9 + b) for e, (a, b) in ((-.9, p), (.55, p), (.7, q), (-.6, q))] for p, q in zip(O, I)], lambda i, j: (BR, BRL_)[i % 2], plane=.14, crisp=.5); M.beam([(x, Y(x) - .3, 3.9) for x in (-5.2, -2.6, 0, 2.6, 5.2)], .6, BR, n=6)
    for q, c in ((1.0, '#d9481f'), (.84, '#ff7a2a'), (.62, '#ffab42'), (.36, '#ffe9a8')): lit3([(a * q, Y(a * q) - .42 - .12 * (1 - q), 4.0 + b * q) for a, b in arch(9.0, 7.4, 10)], c)
    for k in range(-3, 4): h = 7.2 * math.sqrt(max(.1, 1 - (k / 4.0) ** 2)); M.beam([(k * 1.2, Y(k * 1.2) - .75, 4.0), (k * 1.2 + .12 * math.sin(k * 2), Y(k * 1.2) - 1.0, 4.0 + h * .5), (k * 1.2, Y(k * 1.2) - .75, 4.0 + h - .1)], .2, F_[2], n=6)
    M.beam([(x, Y(x) - .95, 7.2) for x in (-4.4, -2, 0, 2, 4.4)], .2, F_[2], n=5); lock(M, [(4.9, Y(4.9) - .6, 8.6), (5.8, Y(5.4) - 1.6, 8.2), (6.0, Y(5.4) - 1.8, 6.9), (5.6, Y(5.4) - 1.7, 6.2)], (.3, .34, .34, .24), BRL_, 7)
    with M.at(0, -10.0, 2.6): M.loft([[(x, y, z) for x, y in ((-4.6, .8), (-4.2, -2.0), (4.2, -2.0), (4.6, .8))] for z in (-.3, .35)], F_[0], plane=.12); [M.chunk(-2.4 + 1.6 * k, -.7, .55, .9, .7, .35, ('#8a8580', '#a39d96')[k % 2], n=9, sq=.95) for k in range(4)]
    with M.at(0, -7.6, 13.0): M.loft([[(q * math.cos(TAU * j / 12), y, 1 + q * math.sin(TAU * j / 12)) for j in range(12)] for y, q in ((.6, 1.3), (-.5, 1.3), (-.6, .95))], BR, plane=.08); lite(M, [(.9 * math.cos(TAU * j / 12), -.64, 1 + .9 * math.sin(TAU * j / 12)) for j in range(12)], '#ffab42')
    # the pipe: it has had to go round something that isn't there any more
    C_ = curve([(0, 0, 21.4), (0, 0, 26.4), (1.0, 0, 29.8), (4.2, 0, 31.4), (6.3, 0, 33.8), (6.4, .2, 38), (6.7, 0, 43.4)], 3); lock(M, C_, [1.62] * (len(C_) - 1) + [1.6], F_[1], 10)
    for i, c in ((3, BR), (7, BR), (10, BR), (14, F_[0])): p, d = C_[i], (C_[i + 1] - C_[i - 1]).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); v = d.cross(u); M.loft([[p + d * h + (u * math.cos(TAU * j / 10) + v * math.sin(TAU * j / 10)) * r for j in range(10)] for h, r in ((-.45, 1.6), (-.4, 1.95), (.4, 1.95), (.45, 1.6))], c)
    with M.at(6.7, 0, 43.2, ry=.12): [rod(M, (1.3 * math.cos(a), 1.3 * math.sin(a), 0), (1.6 * math.cos(a), 1.6 * math.sin(a), 1.4), .1, F_[2], n=4) for a in (0, 1.57, 3.14, 4.71)]; M.turned([(1.3, 2.5), (1.4, 2.8), (2.2, 1.7), (2.9, .3)], 10, lambda i, j: F_[1] if i == 0 else SNW, plane=.1)
    for k in range(3): a = k * 2.1 + .4; rod(M, (6.5, 0, 40), (6.5 + 13.6 * math.cos(a), -13.6 * math.sin(a), 0), .07, F_[2], n=3)
    # somebody uses her: a kettle, a pan, three wet boots and a cat who has the best place in the Reach
    with M.at(-4.4, -2.4, 17.0): M.turned([(.0, .95), (.2, 1.3), (.9, 1.35), (1.5, .8), (1.65, .8), (1.9, .15)], 10, '#c06a45', plane=.06); lock(M, [(-1.1, 0, .7), (-1.9, -.1, 1.1), (-2.2, -.1, 1.7)], (.32, .24, .14), '#c06a45', 6); M.beam([(-.8, 0, 1.3), (-.6, 0, 2.3), (.6, 0, 2.3), (.8, 0, 1.3)], .1, F_[2], n=5)
    for k, (x, y, r) in enumerate(((3.6, -5.6, .4), (5.0, -4.6, .9), (6.0, -3.2, 1.2))):
        with M.at(x, y, 17.0, rz=r): M.hull([(a, b, z) for a in (-.36, .36) for b, z in ((-.9, 0), (-.9, .4), (.4, 0), (.4, .7))] + [(a, b, 1.5) for a in (-.3, .3) for b in (-.2, .4)], ('#8a5a44', '#6f5648', '#8a5a44')[k], plane=.06)
    with M.at(-1.0, -5.8, 17.05, rz=.3): S = Skin(.3, sym=False); S.ball(0, 0, .55, 1.3, .85, .62); S.ball(-1.0, -.35, .72, .52, .46, .44); S.limb([(1.0, .1, .4, .3), (1.2, -.7, .3, .26), (.2, -1.0, .28, .2)]); [S.limb([(-1.15 + q, -.35, 1.05, .16), (-1.2 + q * 1.3, -.32, 1.42, .03)], k=.1) for q in (-.2, .22)]; S.put(M, 220, '#d98a4c', [('#f4e6d0', lambda p: .38 - p[:, 2])], res=50)
    return done(M, 2.2, .55, (.88, 1.1), rays=44)


# ================================================================== Whitewater: the ice quarry
def icecut():
    """what is left of the glacier, cut like cheese. The top still thinks it is a mountain"""
    I_ = Isle('Whitewater'); M = Model(1949); g, hb, Mm = 5.6, 4.7, 5; dry = lambda x, z: math.hypot(-I_.R * .3 + x, z) < I_.ra(math.atan2(z, -I_.R * .3 + x)) - 4.5
    def H(i, j):
        x, z = i * g, j * g
        if not dry(x, z) or math.hypot(x, z) > 27: return 0
        d = math.hypot(x + 9, z * .9) / 27; v = 7.0 * (1 - d * d) * (.6 if x > -2 else 1) + .9 * (hsh(i, j) - .5) + (.9 if z > 5 else 0) - (2.4 if x > 2 and abs(z) < 7 else 0); return max(0, math.floor(v + .5))
    E = ('#6cb0da', '#82c0e6', '#94ccee', '#a4d6f4', '#b4e0f8', '#c4e8fb', '#d4f0fd')
    for i in range(-Mm, Mm + 1):
        for j in range(-Mm, Mm + 1):
            h = H(i, j)
            if not h: continue
            low = min(H(i + 1, j), H(i - 1, j), H(i, j + 1), H(i, j - 1)); x, z = i * g, j * g
            for k in range(low, h):
                seen = [H(i + a, j + b) <= k for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                if not any(seen) and k < h - 1: continue
                t = hsh(i + k * 3, j + k); w = g * (.482 - .012 * t); sh = Vector((.12 * math.sin(i * 3 + k * 2 + j), .12 * math.sin(j * 5 + k), 0)); a, b = (k * hb if k else -3), (k + 1) * hb - .16
                if k == h - 1 and hsh(i * 2, j * 3) < .2 and h > 1: b -= hb * .42      # (half cut)
                p = Vector((-z, -x, 0)) + sh; last = k == h - 1
                M.hull([p + Vector((s * w * (1 - .012 * (q > 0)), r * w * (1 - .012 * (q > 0)), (a, b)[q > 0] + (.35 * math.sin(i * 2 + s) if last and q > 0 and hsh(i, j + 3) < .4 else 0))) for s in (-1, 1) for r in (-1, 1) for q in (-1, 1)], lambda f, n_, k=k, i=i, j=j: (SNW if (h > 5 or hsh(i, j + 9) < .55) else '#cfe9f1') if f.normal.z > .7 and last else E[min(6, k + (n_ % 2) + int(hsh(i, j + k) * 2))], plane=.3)
                if last and h > 4 and hsh(i, j) < .6: M.chunk(p.x, p.y, b + .1, w * .9, w * .85, .8 + .9 * hsh(j, i), SNW, n=14, sq=.7)
            for q in range(2):      # saw cuts, and what the frost has hung there
                if hsh(i + q, j - q) < .5 and H(i + 1, j) < h: zz = H(i + 1, j) * hb + 1 + 2.3 * q; M.beam([(-z - w * .8, -x - g * .495, zz), (-z + w * .8, -x - g * .495, zz + .1)], .07, '#6fa9c8', n=4)
            if H(i + 1, j) < h and hsh(i, j * 3) < .7:
                for q in range(4): u = -.8 + .53 * q; l = .8 + 2.4 * hsh(i + q, j); M.hull([(-z + u * w + a_ * .16, -x - g * .5 + b_ * .14, h * hb - .3 - (hb * .42 if hsh(i * 2, j * 3) < .2 and h > 1 else 0)) for a_ in (-1, 1) for b_ in (-1, 1)] + [(-z + u * w, -x - g * .5, h * hb - .3 - l - (hb * .42 if hsh(i * 2, j * 3) < .2 and h > 1 else 0))], ICE_)
    return done(M, 2.4, .36, (.88, 1.08), [(-3, '#5d9cc0', .5), (8, '#a9d6e6', .15), (28, SNW, .0)], rays=36)


def icecrane():
    """bent by forty years of blocks. Arm to +x: 16.4 out, 20 up"""
    M = Model(1950); h = 17; WD = ('#7a5c4a', '#8d6a50', '#6b4d3a')
    M.beam([(0, 0, -1.4), (.35, 0, 6), (.2, 0, 12), (0, 0, h)], .85, WD[0], n=8, end=.55)
    for k in range(4): a = TAU * k / 4 + .8; M.beam([(2.7 * math.cos(a), 2.7 * math.sin(a), -.6), (1.3 * math.cos(a), 1.3 * math.sin(a), 2.8), (.4 * math.cos(a) + .3, .4 * math.sin(a), 6.8)], .4, WD[1], n=6, end=.3)
    A = curve([(-6.4, 0, h - 5.0), (0, 0, h - 1.4), (8, 0, h + 1.9), (16.6, 0, h + 2.9)], 3); M.beam(A, .66, WD[0], n=8, end=.38)
    for i in (2, 5, 7): p = A[i]; M.loft([[p + Vector((x, r * math.cos(TAU * j / 9), r * math.sin(TAU * j / 9))) for j in range(9)] for x, r in ((-.4, .66), (-.35, .78), (.35, .74), (.4, .6))], '#d9c08c')
    M.beam([(0, 0, h), (-.1, 0, h + 3.2)], .4, WD[1], n=6, end=.28); M.beam([(-6.2, 0, h - 4.6), (-.1, 0, h + 3.1), (8, .0, h + 3.5), (16.4, 0, h + 3.1)], .11, '#d9c08c', n=4)
    S = [(-6.4 + x, y, z) for x, y, z in ((-1.7, -1.5, -8.0), (1.6, -1.6, -8.2), (1.7, 1.5, -8.0), (-1.6, 1.6, -8.1), (-1.5, -1.3, -5.2), (1.4, -1.4, -5.0), (1.3, 1.4, -5.1), (-1.4, 1.3, -5.3))]; M.hull([(x, y, z + h) for x, y, z in S], '#5b6473', plane=.3); M.chunk(-6.4, 0, h - 5.0, 1.5, 1.4, .5, SNW, n=11, sq=.9); [rod(M, (-6.4 + s * 1.2, 0, h - 5.0), (-6.3, 0, h - 4.7 + .4), .12, '#d9c08c', n=4) for s in (-1, 1)]
    with M.at(16.5, 0, h + 2.4, rx=math.pi / 2): M.turned([(-.3, .7), (-.2, .9), (0, .7), (.2, .9), (.3, .7)], 10, '#4a4650')
    rod(M, (16.4, 0, h + 2.2), (16.4, 0, h - 6), .13, '#d9c08c', n=5)
    for s in (-1, 1): lock(M, curve([(16.4, 0, h - 5.8), (16.4 + s * 2.0, 0, h - 7.0), (16.4 + s * 2.6, 0, h - 8.8), (16.4 + s * 1.8, 0, h - 10.2)], 2), (.24, .3, .3, .28, .26, .22, .08), '#4a4650', 6)
    with M.at(1.1, 0, 2.6, ry=math.pi / 2): M.turned([(-.2, .2), (.7, .2)], 6, WD[2]); [rod(M, (0, 0, .7), (1.6 * math.cos(a), 1.6 * math.sin(a), .7), .11, WD[1], n=4) for a in [TAU * k / 6 for k in range(6)]]; M.loft([[(r * math.cos(TAU * j / 12), r * math.sin(TAU * j / 12), z) for r, z in ((1.45, .55), (1.75, .55), (1.75, .85), (1.45, .85))] for j in range(13)], WD[0], caps=False)
    gull(M, 9.2, 0, h + 2.8, rz=.6, s=1.9)
    return done(M, 1.4, .5, (.9, 1.08), rays=48)


# ================================================================== Last Kettle
def kettle():
    """as big as a house, and somebody has to keep it full. It swings a little; it has been hung by people who were cold"""
    M = Model(1951); n = 22; ky, top = 8.5, 38; CU = ('#c97650', '#d98a60', '#b8643f'); IR_ = '#4a4650'
    for k in range(3):
        a = k / 3 * TAU + .52 + math.pi; x, y = 16 * math.cos(a), -16 * math.sin(a); C_ = curve([(x * 1.02, y * 1.02, -2.4), (x * .8 - y * .03, y * .8 + x * .03, 8), (x * .42 - y * .04, y * .42 + x * .04, 22), (-x * .02, -y * .02, 36), (-x * .1, -y * .1, 42)], 2); lock(M, C_, (1.45, 1.35, 1.25, 1.15, 1.05, .95, .85, .72, .45), ('#7a5c4a', '#8d6a50', '#6b4d3a')[k], 8, turn=k)
        for q in range(5): b = TAU * q / 5; M.chunk(x * .99 + 1.7 * math.cos(b), y * .99 + 1.7 * math.sin(b), .3, 1.0, .9, .9, ('#5b6473', '#6f7888')[q % 2], n=11); 
        M.chunk(x * .97, y * .97, 1.1, 1.9, 1.8, .7, SNW, n=13, sq=.95)
        for i in (2, 5): p = C_[i]; M.chunk(p.x, p.y, p.z + .4, 1.35, 1.3, .5, '#d9c08c', n=12, sq=1)
    for k in range(5): z = top - 3.4 + .6 * k; coil(M, 1.75 + .12 * math.sin(k * 2), z, .36, ('#d9c08c', '#c9ad78')[k % 2], n=12, k=4)
    L_ = top - 3 - (ky + 17.6); m = 10
    for k in range(m):
        z = ky + 17.8 + L_ * (k + .5) / m; l = L_ / m * .78; o = k % 2; M.loft([[Vector(((.55 * math.cos(b) + c * .15 * math.cos(b)) if o else c2 * .15, c2 * .15 if o else .55 * math.cos(b) + c * .15 * math.cos(b), z + (l + c * .15) * math.sin(b))) for c, c2 in ((-1, 0), (0, 1), (1, 0), (0, -1))] for b in [TAU * j / 10 for j in range(11)]], IR_, caps=False)
    with M.at(0, 0, ky, ry=.07, rx=.04):
        P = [(-.1, 4.8), (.1, 6.0), (.9, 7.8), (3.2, 9.2), (5.8, 9.3), (8.4, 8.2), (10.0, 6.4), (10.4, 5.7), (10.6, 6.2), (11.1, 6.2), (11.3, 5.4), (12.4, 4.4), (13.1, 2.4), (13.4, 1.0)]; M.turned(P, n, lambda i, j: ('#3b3840', '#4a4048', '#6b4438')[i] if i < 3 else '#e0ab5c' if i in (8, 9) else '#8a94a0' if (i, j) in ((4, 4), (4, 5)) else CU[(j // 2 + i) % 3] if i > 3 else '#9a5338', plane=.2, crisp=.4)
        M.loft([[(q * math.cos(TAU * j / 10), q * math.sin(TAU * j / 10), 13.2 + z) for j in range(10)] for z, q in ((0, .8), (.4, .5), (.9, 1.0), (1.6, 1.1), (2.2, .6), (2.3, .1))], '#e0ab5c')
        for j in range(8): a = TAU * (4.0 + .28 * (j % 4)) / n + .02; z = 5.9 if j < 4 else 8.2; r = 9.4 if j < 4 else 8.45; M.chunk(r * math.cos(a), r * math.sin(a), z, .2, .2, .2, '#5b6473', n=8, sq=1)
        C_ = curve([(6.6, 0, 3.0), (10.2, 0, 3.4), (12.4, 0, 6.0), (13.4, 0, 9.4), (15.8, 0, 11.4)], 3); lock(M, C_, [2.7 - 1.45 * i / 12 for i in range(13)], CU[1], 12); p, d = C_[-1], (C_[-1] - C_[-2]).normalized(); u = Vector((0, 1, 0)); v = d.cross(u); M.loft([[p + d * h + (u * math.cos(TAU * j / 12) + v * math.sin(TAU * j / 12)) * r for j in range(12)] for h, r in ((-.4, 1.25), (-.3, 1.65), (.5, 1.75), (.6, 1.3))], '#e0ab5c'); M.loft([[p + d * .5 + (u * math.cos(TAU * j / 12) + v * math.sin(TAU * j / 12)) * r for j in range(12)] for r in (1.35, .1)], '#3b2c2c', caps=False)
        C_ = curve([(-7.2, 0, 9.4), (-8.2, 0, 13.6), (-4.6, 0, 17.0), (0, 0, 17.8), (4.6, 0, 17.0), (8.2, 0, 13.6), (7.2, 0, 9.4)], 3); M.beam(C_, .58, IR_, n=7); M.beam(C_[6:13], .86, '#8d6a50', n=8); [M.chunk(s * 7.4, 0, 9.3, .8, .9, .8, IR_, n=12, sq=1) for s in (-1, 1)]
        # (melted snow on the lid, a drip; a wren that has understood what warmth is)
        gull(M, -2.6, -1.2, 12.9, rz=.4, s=1.9)
    # the fire: ribs and keels, and a ring of black stones with mugs on them
    for k in range(11): a = TAU * k / 11 + .15; r = 7.0 + 1.1 * math.sin(k * 2.3); M.beam([(1.0 * math.cos(a + .3), 1.0 * math.sin(a + .3), 3.6), (r * .55 * math.cos(a + .1), r * .55 * math.sin(a + .1), 2.0), (r * math.cos(a), r * math.sin(a), .1)], .78, ('#6b4d3a', '#3f3a40', '#7a5c4a')[k % 3], n=7, end=.62)
    for k in range(15): a = TAU * k / 15; M.chunk(9.0 * math.cos(a), 9.0 * math.sin(a), .4, 1.6, 1.35, 1.2, ('#5b6473', '#6f7888', '#4a5260')[k % 3], n=13, sq=.8)
    for k in range(18):
        a = k * 2.4; r = .5 + 5.2 * (k / 18) ** .6; h = 5.6 - .6 * r + 1.1 * math.sin(k * 1.9); w = 1.5 - .1 * r; x, y = r * math.cos(a), r * math.sin(a); L = [[(x + w * q * math.cos(TAU * j / 5) + .5 * math.sin(k * 1.3) * z, y + w * q * math.sin(TAU * j / 5) + .5 * math.cos(k * 1.7) * z, .4 + h * z) for j in range(5)] for z, q in ((0, .8), (.3, 1.0), (.68, .55), (1.0, .03))]
        for A_, B2, c in zip(L, L[1:], (('#ff9a3a', '#ffb347', '#ffd98a') if k % 3 else ('#ff7a3a', '#ff9a4a', '#ffc070'))): [lit3([A_[j], A_[(j + 1) % 5], B2[(j + 1) % 5], B2[j]], c) for j in range(5)]
    return done(M, 2.4, .55, (.88, 1.1), rays=44)


giants.MODELS.clear(); giants.LEVELS.clear(); MODELS, LEVELS = giants.MODELS, giants.LEVELS
for k, q in enumerate(('great glass', 'great glass bell', 'great blade')): add(q, glass_tower(k))
add('great thera', thera, False); add('great smallone', small_one); add('great young', young); add('great springs', springs, False)
add('great ringwall', ringwall, False); add('great walltower', wall_tower); add('great gatehouse', gatehouse, False); add('great hall', hall3); add('great raven', raven)
add('great jotun', jotun, False); add('great iceshore', iceshore, False); add('great stayed', stayed); add('great stove', stove); add('great icecut', icecut, False); add('great icecrane', icecrane, False); add('great kettle', kettle)
