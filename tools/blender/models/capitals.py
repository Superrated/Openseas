"""Stage 8, second half: what is as big as a hill. The great pieces of the capitals and what hangs in the air in the Sleeping Sea. Each is made at its real size, standing at 0, 0, 0 with its front to -y (the game: +z);
the island only says where (greatSet, js/islands/great-parts.js). '<name> glow': fire, lamps, panes. '@1' ... only where the island has several of a kind.
The outline comes first, then the one thing that tells you people live with it: a scaffold on a cheek, a door in a bedpost."""
from kit import *
from small_things import rod, coil, cord
from buildings import EDGE, poly, arch, turf
from sunken import own
from town import out
from landmarks import quads, bent
from homes import slab
from sea_homes import lite, arch_win, arch_door, lantern, round_win, FIRE, AMBERL, IRON
from plants import crown
from rocks import block
from skin import Skin
import homes, sea_homes
from wonders import crag, stone, E2


def done(M, reach=2.4, shade=.55, rise=(.86, 1.08), grad=None, rays=64): return M.finish('great', shade=shade, reach=reach, rays=rays, wet=None, rise=rise, grad=grad)


def glow(f):
    def g():
        homes.W.clear(); sea_homes.G.clear(); f(); L = [([*q], '#ffd98c') for q in homes.W] + [([*q], c) for q, c in sea_homes.G]
        bpy.ops.wm.read_factory_settings(use_empty=True); M = Model(1)
        for q, c in L: b = bmesh.new(); b.faces.new([b.verts.new(p) for p in q]); M._add(b, c, asis=True)
        return M.finish('glow', shade=0, rays=8, wet=None, rise=(1, 1))
    return g


def lock(M, P, W, col, n=6, k=1., turn=0., flat=1.):
    """a strand: a chain of points and how thick it is at each; it ends in a point"""
    P = [Vector(p) for p in P]; R = []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = d.cross(Vector((0, 1, 0)) if abs(d.y) < .9 else Vector((1, 0, 0))).normalized(); v = d.cross(u)
        R.append([p + (u * math.cos(turn + TAU * j / n) + v * math.sin(turn + TAU * j / n) * flat) * W[i] for j in range(n)])
    M.loft(R, col, k)


def curve(P, m):
    """a soft line through a few points"""
    P = [Vector(p) for p in P]; Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for t in [q / m for q in range(m)]: Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return Q + [P[-1]]


# ================================================================== Kaminos: the Forge-Father
RK, RKT, RKD, RUST_ = '#574a4c', '#7b6862', '#3d3438', '#85503f'
AS_ = ('#8f8781', '#a39b93', '#7b7470')
BRZ, BRZL, IRN = '#a8703a', '#c98f4c', '#46434d'
H_, NM = 66, 30
def _R(a):      # how wide the mountain is at its foot, a from the front (-y)
    c = math.cos(a); return 38 + (25 - 38) * c if c > 0 else 38 + (32 - 38) * -c
def _rib(j, t):
    w = .11 * math.sin(2.3 * j + .8) + .07 * math.sin(4.9 * j + 2.2 * t) + (.06 * math.sin(7.7 * j + 5 * t) if t < .6 else 0)
    return 1 + w * math.sin(math.pi * min(1, .16 + .9 * t))
def side(j, t, off=0.):
    a = TAU * j / NM; j0 = math.floor(j); f = j - j0; q = _rib(j0 % NM, t) * (1 - f) + _rib((j0 + 1) % NM, t) * f
    r = (9.5 + (_R(a) - 9.5) * (1 - max(0, t)) ** 1.25) * q + off; return Vector((r * math.sin(a), -r * math.cos(a), H_ * t))


def forge():
    """he has not let the fire go out in a thousand years. They are mending his cheek"""
    M = Model(1801); T = (-.12, 0, .09, .19, .3, .42, .55, .68, .8, .91, 1.0); dent = lambda j, t: .74 if t < .36 and abs(((j + 15) % NM) - 15) < 2.6 else 1; jag = [2.6 * math.sin(3.1 * j) + 1.8 * math.sin(7.3 * j + 1) for j in range(NM)]
    R = [[side(j + .22 * math.sin(i * 2.1 + j), t) * dent(j, t) + Vector((0, 0, H_ * t * (1 - dent(j, t)))) + Vector((0, 0, jag[j] if t == 1 else 1.5 * math.sin(j * 2.7 + i * 1.9) if 0 < t < 1 else 0)) for j in range(NM)] for i, t in enumerate(T)]
    R += [[Vector((p.x * .8, p.y * .8, p.z - 5)) for p in R[-1]], [Vector((p.x * .62, p.y * .62, H_ - 6.5)) for p in R[-1]]]
    M.loft(R, lambda f, i: RUST_ if f.calc_center_median().z > 57 else RKT if f.normal.z > .52 else RK if f.normal.z > .3 else '#4c4146', facet=True, plane=.9, crisp=.36)
    sea_homes.G.append(([Vector((R[-1][j].x * 1.02, R[-1][j].y * 1.02, H_ - 6.3)) for j in range(NM)], '#ff9a3a')); sea_homes.G.append(([Vector((R[-1][j].x * .5, R[-1][j].y * .5, H_ - 6.0)) for j in range(NM)], '#ffd98a'))
    # fire that runs down in the gullies, and cracks where it would like to
    def run(J, w0):
        P = []
        for t, dj, w in J:
            p = side(t[0] + dj, t[1], .25); a = TAU * (t[0] + dj) / NM; d = Vector((math.cos(a), math.sin(a), 0)); P.append((p, d, w * w0, Vector((math.sin(a), -math.cos(a), .4)).normalized()))
        for (p, d, w, o), (q, e, v, o2) in zip(P, P[1:]):
            for s0, s1, c in ((-1, -.42, '#e0481a'), (-.42, .42, '#ffa63c'), (.42, 1, '#e0481a')):
                f = lambda p, d, w, o, s: p + d * w * s + o * (.55 - .35 * abs(s)); sea_homes.G.append(([f(p, d, w, o, s1), f(p, d, w, o, s0), f(q, e, v, o2, s0), f(q, e, v, o2, s1)][::1], c))
    for J in (3.55, 26.5): run([((J, 1 - .092 * k), .3 * math.sin(k * 1.4), .8 + .11 * k) for k in range(11)], 1.25)
    for J, t0, n in ((7.5, .93, 5), (10.2, .82, 4), (13.1, .95, 6), (15.6, .7, 4), (18.4, .92, 5), (20.8, .78, 5), (23.4, .95, 4), (5.4, .6, 3), (24.6, .52, 3)): run([((J, t0 - .055 * k), .24 * math.sin(k * 2.2 + J), (.5, .95, .8, .7, .5, .1)[k if k < n - 1 else 5]) for k in range(n)], .95)
    # his face
    S = Skin(3.2); S.ball(0, -3, 20, 19.5, 18.5, 27); S.ball(0, -7, 41, 13.5, 11.5, 13)
    S.limb([(0, -18.6, 37.6, 3.0), (5.5, -19.4, 38.8, 3.5), (11.5, -15.4, 42.0, 2.9), (15.5, -9.5, 44.2, 1.2)], k=1.6); S.limb([(0, -18, 38, 2.0), (0, -21.4, 32.4, 2.9), (0, -23.4, 28.0, 3.7)], k=1.6); S.ball(3.3, -21.2, 26.9, 2.4, 2.4, 2.0, k=1.2)
    S.ball(9.8, -17.0, 28.6, 5.4, 4.6, 4.0, k=2); S.ball(6.5, -20.6, 33.9, 3.9, 3.8, 2.5, rot=(0, -.2, 0), k=.8, cut=True); S.limb([(0, -26, 0, 7.4), (0, -26, 10.2, 7.4)], k=.8, cut=True); S.limb([(0, -20, 0, 7.4), (0, -20, 10.2, 7.4)], k=.8, cut=True)
    S.put(M, 1500, RK, [(RKT, lambda p: p[:, 2] - 41 + 2.2 * np.sin(p[:, 0] * .7) - .6 * (p[:, 1] + 12)), (RUST_, lambda p: 1.6 - np.abs(p[:, 2] - 21.5 - .25 * p[:, 0]) - .1 * np.abs(p[:, 0] - 14))], res=80)
    # the eyes, a little angry, not at you
    for s in (-1, 1):
        E = [(2.9, 33.0), (6.2, 32.2), (9.8, 34.0), (9.2, 36.0), (5.2, 35.4)]; m = (6.5, 34.2)
        for q, y, c in ((1.1, -18.1, '#c8401c'), (.78, -18.5, '#ff8a2e'), (.42, -18.8, '#fff0b0')): sea_homes.G.append(([Vector((s * (m[0] + (x - m[0]) * q), y + .16 * (x - 3), m[1] + (z - m[1]) * q)) for x, z in E][::s], c))
    # the furnace: his mouth. Bronze, iron, and a grate to keep it in
    y0 = -23.6
    for k, (w, h, y, c) in enumerate(((15.4, 18.2, -23.0, '#b8341a'), (13.0, 15.4, -23.3, '#ff6a22'), (9.6, 11.6, -23.6, '#ffab42'), (5.4, 7.6, -23.9, '#fff0b8'))): sea_homes.G.append(([Vector((x, y, z)) for x, z in arch(w, h, 8)], c))
    for w, h, y, t, c in ((15.6, 18.0, y0 - .7, 1.5, None), (14.6, 17.4, y0 + 1.6, 1.3, IRN)):
        A, B = arch(w + 2 * t, h + t, 9), arch(w, h, 9)
        M.loft([[(a, yy, b) for yy, (a, b) in ((y - 1.1, p), (y + 1.1, p), (y + 1.1, q), (y - 1.1, q))] for p, q in zip(A, B)], (lambda i, j: (BRZ, BRZL)[i % 2]) if c is None else c, plane=.3, crisp=.5)
    for x in (-5.4, -2.7, 0, 2.7, 5.4): rod(M, (x, y0 - .2, -1), (x, y0 - .2, 4.6 + (1.0 if abs(x) == 2.7 else .2)), .36, IRN, n=5); M.hull([(x + a * .5, y0 - .2 + b * .5, 4.6 + (1.0 if abs(x) == 2.7 else .2)) for a in (-1, 1) for b in (-1, 1)] + [(x, y0 - .2, 6.4 + (1.0 if abs(x) == 2.7 else .2))], IRN)
    for z in (1.4, 3.4): rod(M, (-7.4, y0 - .4, z), (7.4, y0 - .4, z), .32, IRN, n=5)
    with M.at(0, y0 - 1.6, 18.6): M.hull([(x, y, z) for y in (-.6, .6) for x, z in ((-1.5, 1.6), (1.5, 1.6), (1.0, -1.7), (-1.0, -1.7))], BRZL, plane=.25)
    # moustache and beard, in stone the colour of ash
    for s in (-1, 1):
        for P, W in (([(.4, -26.4, 24.0), (5.2, -27.0, 23.6), (10.4, -25.4, 21.0), (14.6, -22.6, 16.0), (17.6, -20.6, 10.4), (17.0, -20.8, 7.4)], (1.0, 2.6, 2.9, 2.4, 1.3, .15)), ([(1.6, -26.6, 25.2), (6.4, -26.2, 25.6), (11.8, -23.4, 24.0), (16.6, -20.0, 20.4), (20.0, -17.2, 18.4), (21.4, -16.6, 19.6)], (.7, 1.8, 2.1, 1.7, 1.0, .12))): lock(M, [(s * x, y, z) for x, y, z in curve(P, 2)], [W[i // 2] if i % 2 == 0 else (W[i // 2] + W[min(i // 2 + 1, 5)]) / 2 for i in range(11)], AS_[1], 7)
        for k in range(6):
            x = 9.9 + 2.5 * k; z1 = (18.4, 17.2, 16.2, 17.6, 20.6, 24.6)[k]; b = .8 * math.sin(k * 2 + s)
            P = [(x - .8, -21.6 + k * 1.05, z1), (x + .1, -24.6 + k * 1.35, z1 * .68), (x + .7 + b, -25.6 + k * 1.5, z1 * .34), (x + .2 - b, -26.8 + k * 1.55, 1.2), (x + .9, -27.8 + k * 1.55, -1.6)]
            lock(M, [(s * a, y, z) for a, y, z in curve(P, 2)], (1.2, 1.8, 2.1, 2.05, 1.9, 1.6, 1.3, 1.0, .6), AS_[(k + (s > 0)) % 3], 6, turn=k)
    # masons on his left cheek: he cracked in the last cold spell
    for x in (16.2, 21.4):
        for y in (-19.4, -15.8): rod(M, (x, y - .3, -2), (x - .5, y, 32.5), .2, '#8a6648', n=4)
    for z in (8.5, 16.5, 24.5, 31.0):
        with M.at(18.6, -17.6, z, ry=.02): M.box(6.4, 4.6, .3, '#a47c58', plane=.05)
        rod(M, (15.9, -19.7, z + 1.4), (21.6, -19.7, z + 1.4), .12, '#8a6648', n=4)
    for z, s in ((8.5, 1), (16.5, -1), (24.5, 1)): rod(M, (18.6 - s * 2.6, -20.0, z - 8.2), (18.6 + s * 2.6, -20.0, z), .15, '#8a6648', n=4)
    lantern(M, 21.6, -20.4, 26.4, 1.5); M.chunk(17.4, -18.0, 31.6, .8, .7, .5, AS_[1], n=10); M.chunk(19.6, -18.4, 25.1, .7, .8, .45, AS_[0], n=10)
    with M.at(18.4, -18.2, 31.3): M.turned([(0, .42), (.8, .36)], 7, '#b8503a')
    # what has fallen off him over the years
    c = stone(RKT, RK, RKD)
    for a, r, w, h, t in ((1.35, 1.0, 5.6, 9, .4), (2.0, .98, 6.4, 13, 1.3), (2.75, 1.0, 5.4, 8, 2.1), (3.5, .99, 6.2, 11, .2), (4.3, 1.0, 5.2, 8, 1.7), (4.95, .98, 5.4, 10, 2.6)): crag(M, _R(a) * r * math.sin(a), -_R(a) * r * math.cos(a), w, h, c, t, z=-6)
    return done(M, 3.6, .55, (.9, 1.08), [(-6, '#3a3236', .6), (6, RK, .15), (50, RUST_, .0), (66, '#8f4a36', .45)])


def anvil():
    """as big as a ship, and on it an anchor for somebody's ship"""
    M = Model(1802); c8 = lambda w, d, z, q=.35, x=0: [(x + a, b, z) for a, b in ((w - q, -d), (w, -d + q), (w, d - q), (w - q, d), (-w + q, d), (-w, d - q), (-w, -d + q), (-w + q, -d))]
    M.loft([c8(8.8, 6.3, -4, 1.4), c8(8.3, 5.8, .9, 1.4)], RK, plane=.5); M.loft([c8(8.0, 5.5, .8, 1.4), c8(7.9, 5.4, 1.2, 1.4)], RKT, plane=.2)
    M.loft([c8(4.6, 3.2, 1.0, .5), c8(4.4, 3.0, 2.2, .5), c8(2.6, 1.7, 3.4), c8(2.45, 1.5, 4.9), c8(3.9, 2.05, 6.0), c8(4.75, 2.25, 6.5), c8(4.75, 2.25, 8.2)], lambda i, j: ('#3e3b45', IRN, '#4d4955', IRN, '#55515e', '#5f5b68')[i], plane=.3, crisp=.3)
    M.loft([[(x, w * math.cos(TAU * j / 8), z + h * math.sin(TAU * j / 8)) for j in range(8)] for x, w, z, h in ((4.5, 2.0, 7.2, .95), (6.6, 1.65, 7.35, .85), (8.6, 1.0, 7.65, .55), (10.0, .16, 8.05, .1))], '#55515e', plane=.12, crisp=.4)
    M.hull([(x, y, z) for x in (-6.6, -4.4) for y in (-1.9, 1.9) for z in (7.0, 8.15)], '#55515e', plane=.24)
    for x, y in ((-6.8, -4.2), (6.6, 4.0), (6.9, -3.9), (-6.6, 4.1)): M.chunk(x, y, 1.35, .6, .6, .35, IRN, n=10, sq=1)
    # the anchor, still red
    g = sea_homes.G; bar = lambda a, b, r, col: [g.append(([Vector(a) + u * r, Vector(a) + v * r, Vector(b) + v * r, Vector(b) + u * r], col)) for u, v in [(Vector((0, math.sin(q), math.cos(q))), Vector((0, math.sin(q + 1.571), math.cos(q + 1.571)))) for q in (.785, 2.356, 3.927, 5.498)]]
    bar((-5.6, 0, 8.65), (4.2, 0, 8.65), .5, '#ffa23c'); bar((-5.0, 0, 8.8), (-4.4, 0, 8.8), .8, '#ffc868')
    for s in (-1, 1):
        for a, b, r, col in (((4.2, 0), (3.4, 1.7), .5, '#ff8a2e'), ((3.4, 1.7), (1.7, 3.1), .42, '#e8541c')):
            p, q = Vector((a[0], s * a[1], 8.65)), Vector((b[0], s * b[1], 8.65)); d = (q - p).normalized(); n_ = Vector((-d.y, d.x, 0)); L = [n_ * r, Vector((0, 0, r)), -n_ * r, Vector((0, 0, -r))]
            for i in range(4): g.append(([p + L[i], p + L[(i + 1) % 4], q + L[(i + 1) % 4], q + L[i]], col))
    # the trestle of the hammer, up the slope behind (the old measures: it turns at 0, -9.5, 12.9)
    for s in (-1, 1):
        rod(M, (s * 2.5, -9.5, -3), (s * 1.6, -9.5, 13.6), .85, '#6f523e', n=6); rod(M, (s * 2.5, -13.2, -3), (s * 1.6, -9.9, 12.4), .58, '#5e4534', n=5); rod(M, (s * 2.3, -9.6, 4.6), (s * 2.2, -12.0, 4.8), .32, '#5e4534', n=4)
        with M.at(s * 1.65, -9.5, 12.9): M.hull([(x, y, z) for x in (-.7, .7) for y in (-1.1, 1.1) for z in (-1.0, 1.0)], IRN, plane=.2)
    rod(M, (-2.2, -13.0, 1.6), (2.2, -13.0, 1.6), .32, '#5e4534', n=4)
    with M.at(0, -9.5, 12.9, ry=math.pi / 2): M.turned([(-2.7, .6), (2.7, .6)], 8, '#6a6672')
    # water to quench it, tongs as long as a boat
    with M.at(-6.2, -4.4, 1.2): M.turned([(0, 1.15), (.9, 1.3), (1.7, 1.2), (1.72, .98), (1.4, .95)], 11, lambda i, j: '#5b8f9a' if i == 4 else '#7a5a44'); M.turned([(.35, 1.27), (.6, 1.32)], 11, IRN, caps=False)
    rod(M, (5.6, -4.9, 1.3), (1.0, -3.4, 8.4), .16, IRN, n=4); rod(M, (6.1, -4.7, 1.3), (1.1, -3.1, 8.6), .16, IRN, n=4)
    return done(M, 2.2)


def hammer():
    """turns at 0, 0, 0; the shaft to +y (the game: -z), the head hangs from the far end"""
    M = Model(1803)
    M.beam([(0, -4.6, .15), (0, 2, 0), (0, 10.4, 0)], .72, '#7a5a44', n=8, end=.6)
    for y in (-3.6, -1.1, 1.1, 5.0, 7.9):
        with M.at(0, y, .1, rx=math.pi / 2): M.turned([(-.32, .82), (.32, .82)], 9, BRZ if abs(y) == 1.1 else IRN, plane=.08)
    with M.at(0, 0, 0, ry=math.pi / 2): M.turned([(-1.5, .95), (1.5, .95)], 9, IRN, plane=.12)
    c8 = lambda w, d, z, q=.4: [(a, 9.5 + b, z) for a, b in ((w - q, -d), (w, -d + q), (w, d - q), (w - q, d), (-w + q, d), (-w, d - q), (-w, -d + q), (-w + q, -d))]
    M.loft([c8(1.9, 1.9, -4.1), c8(2.1, 2.1, -3.7), c8(2.1, 2.1, -2.2), c8(1.5, 1.5, -1.6), c8(1.55, 1.5, 1.0), c8(1.95, 1.8, 1.5), c8(1.9, 1.8, 2.5), c8(1.5, 1.4, 2.9)], lambda i, j: ('#77727f', '#5f5b68', '#55515e', IRN, IRN, '#5f5b68', '#77727f')[i], plane=.22, crisp=.35)
    for s in (-1, 1): M.hull([(s * x, 9.5 + y, z) for x in (1.45, 1.75) for y, z in ((-.7, -.9), (.7, -.9), (.7, .5), (-.7, .5))], BRZL, plane=.08)      # (his mark)
    rod(M, (0, -4.3, .1), (0, -4.5, -5.6), .1, '#b09468', n=4); M.chunk(0, -4.5, -5.9, .6, .6, .7, RK, n=10)
    return done(M, 1.6)


# ================================================================== Cinder Quay: the great oven
def oven():
    """as big as a hill, whitewashed from the top until it ran. One loaf, for everybody"""
    M = Model(1804); R = 13.5; n = 20
    M.turned([(-5, R * 1.12), (.4, R * 1.07), (1.4, R * 1.05), (1.7, R * 1.0)], n, '#6e5a56', plane=.4)
    P = [(1.2 + R * .93 * math.sin(a), R * math.cos(a) * (1 + .035 * math.sin(2 * a))) for a in (0, .2, .42, .64, .86, 1.08, 1.29, 1.5)]
    drip = [.55 + .22 * math.sin(j * 2.6) + .16 * math.sin(j * 5.3 + 1) for j in range(n)]
    def col(i, j): return '#f6efe0' if i >= 5 or (i == 4 and drip[j] > .42) or (i == 3 and drip[j] > .74) else ('#b5623e', '#bd6a44', '#a85838')[(i * 2 + j * 3) % 3] if (i + j) % 4 else '#c67a52'
    M.loft([[(q * math.cos(TAU * (j + .5 * (i % 2)) / n), q * math.sin(TAU * (j + .5 * (i % 2)) / n), z) for j in range(n)] for i, (z, q) in enumerate(P)], col, plane=.3, crisp=.2)
    w, h = 11.0, 10.2; y1, y0 = -R * .99, -R * 1.24
    # the mouth: an arch of big stones, each its own; inside, the fire
    A, B = arch(w + 4.6, h + 2.5, 10), arch(w, h, 10)
    for k in range(len(A) - 1):
        p, q, a, b = A[k], A[k + 1], B[k], B[k + 1]; f = lambda u, v, t: (u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t); g = .03
        M.hull([(x, y, z) for y in (y0 - .35 * (k % 2), y1 + 1.6) for x, z in (f(p, q, g), f(p, q, 1 - g), f(a, b, 1 - g), f(a, b, g))], ('#f3e8d2', '#d98f62')[k % 2], plane=.3)
    G = sea_homes.G
    for k, (a, b, c) in enumerate(((1, 1, '#b8341a'), (.84, .87, '#ff6a22'), (.62, .68, '#ffab42'), (.36, .44, '#fff0b8'))): G.append(([Vector((x * a, y1 + .7 - .55 * k, 1.0 + z * b)) for x, z in arch(w * .99, h * .99, 8)], c))
    with M.at(0, y0 - 1.3, .1): M.hull([(x, y, z) for x, y in ((-8.4, 1.8), (8.4, 1.8), (7.6, -1.8), (-7.6, -1.8)) for z in (-3, 1.35)], '#8d8580', plane=.35)
    # the shovel, on its forked post, and the loaf
    z0 = -R * .96; zt = 3.0
    M.beam([(0, z0 - 4, zt + .1), (0, -R - 13, zt + 1.0), (.2, -R - 22, zt + 1.5)], .46, '#8d6a50', n=7, end=.4)
    O = [(-3.1, .6), (3.1, .6), (3.3, -3.4), (2.1, -6.4), (0, -7.3), (-2.1, -6.4), (-3.3, -3.4)]; M.loft([[(x, z0 + y, z) for x, y in O] for z in (zt - .5, zt)], '#a47c58', plane=.12)
    L = [(-3.5, .3, .25), (-3.0, 1.35, 1.15), (-1.7, 2.25, 2.05), (0, 2.45, 2.3), (1.7, 2.25, 2.05), (3.0, 1.35, 1.15), (3.5, .3, .25)]
    M.loft([[(w_ * math.cos(math.pi * k / 7), z0 - 3.0 - y, zt + .02 + hh * math.sin(math.pi * k / 7) ** .8) for k in range(8)] for y, w_, hh in L], lambda i, j: ('#c4803a', '#d2914a', '#dda058', '#dda058')[min(j, 6 - j) if j < 7 else 0], plane=.14, crisp=.4)
    for k in range(-1, 3):
        y = z0 - 3.4 + k * 1.35; M.hull([(x, y + .55 * x / 1.5 + q, zt + h_) for x, h_ in ((-1.45, 1.95), (0, 2.45), (1.45, 1.95)) for q in (-.24, .24)] + [(0, y, zt + 2.0)], '#f3dcae')
    for s in (-1, 1): rod(M, (s * 1.7, -R - 15, -2.5), (s * .55, -R - 15, 5.0), .32, '#7a5a44', n=5)
    rod(M, (-1.1, -R - 15, 1.2), (1.1, -R - 15, 1.2), .22, '#7a5a44', n=4)
    # the chimney: it draws, though not straight
    C_ = [(-4.8, 4.8, 8, 3.1), (-4.9, 4.9, 15, 2.7), (-4.6, 5.0, 21, 2.45), (-5.1, 4.9, 26, 2.3)]
    M.loft([[(x + r * math.cos(TAU * j / 10), y + r * math.sin(TAU * j / 10), z) for j in range(10)] for x, y, z, r in C_], lambda i, j: ('#a85838', '#b5623e', '#b5623e')[i], plane=.2, crisp=9)
    with M.at(-5.1, 4.9, 26, ry=-.05): M.turned([(-.4, 2.3), (-.1, 2.9), (1.0, 2.95), (1.1, 2.3), (.3, 1.9)], 10, lambda i, j: '#2f2527' if i == 4 else '#f3e8d2', plane=.18)
    with M.at(-4.75, 4.95, 18.5): M.turned([(-.5, 2.65), (.5, 2.6)], 10, '#d98f62', caps=False, plane=.1)
    # a stair round the side to the damper, a bench where it is warm, cats know it
    for k in range(15):
        a = 1.0 + .115 * k; z = .8 + .78 * k; r = R * math.cos(math.asin(min(.97, max(0, (z - 1.2) / (R * .93))))) + .9
        with out(M, a, r, z): M.box(1.7, 2.6, .5, '#e2d3bc' if k % 2 else '#cdb9a0', plane=.1); M.hull([(x, y, q) for x in (-.7, .7) for y, q in ((1.2, -.2), (-1.0, -.2), (1.2, -2.2))], '#b5623e')
    with out(M, -.98, R * 1.12, 1.3): M.box(4.2, 1.2, .3, '#a47c58', plane=.06); [M.hull([(s * 1.6 + x, y, z) for x in (-.2, .2) for y in (-.4, .4) for z in (-1.6, -.1)], '#7a5a44') for s in (-1, 1)]; M.chunk(-.8, 0, .42, .5, .3, .28, '#3a3436', n=11, sq=1); M.chunk(-.32, -.1, .55, .22, .2, .2, '#3a3436', n=10, sq=1)
    for a, z, r in ((-1.7, 5.4, 1.1), (2.6, 6.0, 1.1)):
        q = R * math.cos(math.asin((z - 1.2) / (R * .93)))
        with out(M, a, q + .1, z), M.at(rx=-.5): round_win(M, r, '#f3e8d2', n=10, col='#ffb347')
    return done(M, 3.0, .55, (.9, 1.07))


# ================================================================== the Sleeping Sea, in the air
CREAM_, ROSE_, GLD, MOSS_ = '#f6ecdc', '#d98494', '#dcae58', ('#7f9668', '#93a976', '#a9bc86')
WD_ = ('#8c6e60', '#7a5e52', '#a5836f')


def hang():
    """a cottage that never touched the ground: a round floor, a night-cap, a ladder let down, and geraniums"""
    M = Model(1810); r, h = 2.7, 2.6; n = 12; a0 = math.pi / 12
    M.turned([(-1.25, .5), (-1.0, 1.3), (-.35, r * .98), (-.1, r * 1.16), (.12, r * 1.18), (.14, r * .9)], n, lambda i, j: (WD_[1], WD_[1], WD_[0], WD_[2], WD_[0])[i], turn=a0, plane=.09, crisp=.4)
    for k in range(6): a = TAU * (k + .5) / 6; rod(M, (.4 * math.cos(a), .4 * math.sin(a), -1.2), (r * 1.02 * math.cos(a), r * 1.02 * math.sin(a), -.36), .1, WD_[2], n=4)
    M.turned([(.1, r * .94), (h * .5, r * 1.02), (h + .1, r * .97)], n, '@1', turn=a0)
    S = [(h - .18, 1.16, 0), (h - .3, 1.32, 0), (h + .08, 1.35, 0), (h + .95, 1.15, .02), (h + 1.8, .86, .1), (h + 2.7, .52, .32), (h + 3.35, .27, .7), (h + 3.5, .15, 1.12), (h + 3.0, .1, 1.5)]; bx, by = -1.4, .5
    M.loft([[(r * q * (1 + .03 * math.sin(3 * TAU * j / n + i)) * math.cos(a0 + TAU * j / n) + bx * b, r * q * (1 + .03 * math.sin(3 * TAU * j / n + i)) * math.sin(a0 + TAU * j / n) + by * b, z + (.09 * math.sin(2 * TAU * j / n) if i < 4 else 0)) for j in range(n)] for i, (z, q, b) in enumerate(S)], lambda i, j: '@2:%.2f' % ((.62, .85, .95, 1.0, 1.05, 1.08, 1.12, 1.12)[i]), plane=.08, crisp=.8)
    M.chunk(bx * 1.62, by * 1.62, h + 2.75, .4, .4, .4, '@3', n=12, sq=1)
    with M.at(0, -r * .98, .14): arch_door(M, 1.2, 1.85, frame='@4', m=4)
    for a in (.9, -.9, math.pi - .3, math.pi + 1.1):
        with M.at(rz=a), M.at(0, -r * .99, .95):
            arch_win(M, .95, 1.05, frame='@4', cross=False, col=AMBERL, m=4); I = arch(1.0, 1.1, 4); poly(M, [(-.5, .62), *[(x, z) for x, z in I if z > .5], (.5, .62), (.3, .54), (0, .5), (-.3, .54)], -.27, -.1, '@2', 1.08, plane=.02)
            if abs(a) < 1: M.hull([(x, y, z) for x in (-.6, .6) for y in (-.42, -.05) for z in (-.32, -.04)], WD_[2], plane=.03); [M.chunk(x, -.24, .06, .2, .18, .17, c, n=8, sq=1) for x, c in ((-.38, '#d9566a'), (0, '#7f9668'), (.36, '#d9566a'))]
    # the ladder, rolled half up; a lamp under the floor for whoever comes home late
    for s in (-1, 1): rod(M, (s * .34, -r * 1.2, .1), (s * .34, -r * 1.24, -3.6), .05, '#cdb78e', n=3)
    for k in range(6): rod(M, (-.38, -r * 1.21, -.4 - .6 * k), (.38, -r * 1.21, -.4 - .6 * k), .06, WD_[2], n=3)
    rod(M, (0, 0, -1.2), (0, 0, -1.8), .05, IRON, n=3); lantern(M, 0, 0, -2.3, .8); return done(M, 1.0)


def sloop():
    """she came for one night. Her sail for a blanket, moss on her deck, a tree where the hatch was. Bow to +x"""
    M = Model(1811); S = [(-5.4, 1.5, 1.05), (-3, 2.0, 1.0), (0, 2.15, 1.0), (3, 1.6, 1.1), (5.2, .7, 1.25), (6.4, .06, 1.4)]
    M.loft([[(x, y * w, z) for w, z in ((-1, 2.5 * q), (-.98, 1.75), (-.82, .9), (-.36, .05), (.36, .05), (.82, .9), (.98, 1.75), (1, 2.5 * q), (.84, 2.5 * q), (.8, 2.05 * q), (-.8, 2.05 * q), (-.84, 2.5 * q))] for x, y, q in S], lambda i, j: ('@1:1.05', '@1', '@1:.85', '#6f5a50', '@1:.85', '@1', '@1:1.05', WD_[2], WD_[0], MOSS_[1], WD_[0], WD_[2])[j], plane=.08, crisp=.5)
    M.beam([(5.3, 0, 3.2), (8.4, 0, 4.0)], .16, WD_[0], n=5, end=.1); M.beam([(.6, 0, 1.6), (.4, 0, 6.5), (.2, .1, 11.4)], .26, WD_[0], n=7, end=.13); M.beam([(.5, 0, 3.7), (-5.4, .1, 3.55)], .16, WD_[0], n=5); M.chunk(.2, .1, 11.5, .24, .24, .24, GLD, n=9, sq=1)
    R = []
    for k in range(7): x = -.1 - .85 * k; q = .12 * (k % 2); R.append([(x, y, z) for y, z in ((-1.25 - q, 2.35 + .15 * math.sin(k * 2)), (-.75, 3.15), (0, 3.95 + q), (.75, 3.15), (1.2 + q, 2.2 + .2 * math.cos(k * 1.7)), (.6, 3.0), (0, 3.7), (-.6, 3.0))])
    M.loft(R, lambda i, j: CREAM_ if i % 2 else '#e6d8c6'); crown(M, [(2.6, 0, 3.3, 1.5, .75), (3.7, .3, 3.0, 1.0, .7), (2.0, -.8, 2.9, .9, .6), (.35, .1, 6.0, .75, 1.1), (.3, 0, 7.6, .6, 1.1)], 150, k=.12, col='@2', top=1.15); crown(M, [(-4.6, .6, 2.9, .9, .5), (-3.8, -.9, 2.7, .7, .5)], 50, k=.12, col=MOSS_[1], top=1.15)
    return done(M, 1.2)


def hammock(L, w, sag, n, fringe=True):
    """from 0, 0, 0 along x. '@1' and '@2': its stripes"""
    def f():
        M = Model(1812); m = 6; k_ = lambda t: math.sin(math.pi * t)
        F = lambda t, v, d=0.: Vector((L * t, v * w * k_(t) ** .6, -sag * k_(t) ** .85 + .75 * w * k_(t) ** .6 * v * v - .05 * w * math.cos(v * 9) - d))
        T = [.12 + .76 * i / n for i in range(n + 1)]
        for i in range(n): M.loft([[F(t, v) for v in [q / m * 2 - 1 for q in range(m + 1)]] + [F(t, v, .02 * w + .06) for v in [1 - q / m * 2 for q in range(m + 1)]] for t in (T[i], T[i + 1])], '@2' if (i // 2) % 2 else '@1', caps=i in (0, n - 1))
        for v in (-1, 1): M.beam([F(t, v) for t in T], .05 + .02 * w, '@2:.86', n=5)
        for e, p in ((T[0], (0, 0, 0)), (T[-1], (L, 0, 0))):
            for v in (-1, -.5, 0, .5, 1): rod(M, F(e, v), p, .05 + .012 * w, '#cdb78e', n=3)
            with M.at(*F(e, 0)): M.hull([(x, y, z + .72 * abs(y) / 1.0 * .5) for x in (-.08 - .03 * w, .08 + .03 * w) for y in (-w * .42, w * .42) for z in (-.06 * w, .06 * w)], WD_[2])
        if fringe:
            for v in (-1, 1):
                for i in range(n): p = F(.12 + .76 * (i + .5) / n, v); M.hull([p + Vector((x, 0, 0)) for x in (-.09 * w, .09 * w)] + [p + Vector((0, .05 * v, 0)), p + Vector((0, .02 * v, -.24 * w))], '@1')
        return done(M, 1.5, .12, (1.1, 1.22))
    return f


def mast():
    """a tree once. It leans back to hold everybody up: foot at 0, top 5.5 out to -y and 23.5 up"""
    M = Model(1813); P = curve([(0, 0, -2.4), (0, .1, 0), (.1, 1.3, 9.5), (-.1, .2, 17), (0, -5.5, 23.5)], 2); W = [1.7, 1.45, 1.25, 1.12, 1.05, .95, .85, .72, .55]
    lock(M, P, W, WD_[0], 9); 
    for i, a in enumerate((.3, 1.7, 3.0, 4.4, 5.5)): lock(M, [(.5 * math.cos(a), .5 * math.sin(a), 2.6), (1.5 * math.cos(a), 1.5 * math.sin(a), .7), (2.7 * math.cos(a + .3), 2.7 * math.sin(a + .3), -.9)], (.7, .55, .25), WD_[1], 6)
    for z, y in ((5.6, .75), (13.2, .95)):
        with M.at(.08, y, z): M.turned([(-.65, 1.22), (.65, 1.18)], 9, ROSE_ if z < 9 else CREAM_, plane=.08)
    with M.at(0, -5.5, 23.5): M.turned([(-.4, .62), (.0, .86), (.3, .6)], 9, GLD, plane=.06); M.chunk(0, 0, .85, .72, .72, .74, GLD, n=16, sq=1)
    for k in range(9): z = 1.6 + 1.25 * k; rod(M, (-.5, -.95 + .1 * k, z), (.5, -.95 + .1 * k, z), .1, WD_[2], n=4)
    M.chunk(1.0, .9, 3.4, .5, .7, .6, MOSS_[1], n=11, sq=1); M.chunk(-1.1, .6, 1.2, .6, .7, .5, MOSS_[0], n=11, sq=1); return done(M, 1.4)


def crescent(M, x, y, z, r, tilt, col, thick=.16, n=14):
    """a moon on its edge in the plane of x and z: open to +x, turned by tilt"""
    c, s = math.cos(tilt), math.sin(tilt); R = []
    for k in range(n + 1):
        a = -2.25 + 4.5 * k / n; i = .8 * math.cos(a / 2.25 * 1.571); o = (-math.cos(a) * r, math.sin(a) * r); q = ((-math.cos(a) + i * math.cos(a * .55)) * r, math.sin(a) * r * (1 - .12 * i)); m = ((o[0] + q[0]) / 2, (o[1] + q[1]) / 2)
        f = lambda p, d: Vector((x + p[0] * c - p[1] * s, y + d, z + p[0] * s + p[1] * c)); t = thick * r * (.35 + .65 * i / .8); R.append([f(o, 0), f(m, -t), f(q, 0), f(m, t)])
    return R


def shine_loft(R, col):
    m = len(R[0])
    for a, b in zip(R, R[1:]):
        for j in range(m): sea_homes.G.append(([Vector(p) for p in (a[j], a[(j + 1) % m], b[(j + 1) % m], b[j])], col(j) if callable(col) else col))


def midmast():
    """the one in the middle, with a moon on it that somebody lights"""
    M = Model(1814); top = 37; M.turned([(-2, 2.5), (.6, 2.1), (2.2, 1.85), (12, 1.6), (24, 1.25), (top, .85)], 12, WD_[0], crisp=9)
    for k in range(7): z = 3.4 + k * 4.3; r = 1.86 - .125 * k; M.turned([(z, r + .1), (z + .1, r + .26), (z + 1.4, r + .22), (z + 1.5, r + .05)], 12, CREAM_ if k % 2 else ROSE_, plane=.08)
    for a in range(5): b = TAU * a / 5; lock(M, [(1.4 * math.cos(b), 1.4 * math.sin(b), 2.4), (2.7 * math.cos(b), 2.7 * math.sin(b), .7), (4.0 * math.cos(b + .3), 4.0 * math.sin(b + .3), -1)], (.9, .7, .3), WD_[1], 6)
    M.turned([(18.4, 1.4), (18.7, 3.0), (19.0, 3.05), (19.02, 1.3)], 12, WD_[2], plane=.08)
    for k in range(10): a = TAU * k / 10; rod(M, (2.9 * math.cos(a), 2.9 * math.sin(a), 19), (2.95 * math.cos(a), 2.95 * math.sin(a), 20.2), .08, WD_[0], n=4)
    for k in range(10): a, b = TAU * k / 10, TAU * (k + 1) / 10; rod(M, (2.95 * math.cos(a), 2.95 * math.sin(a), 20.2), (2.95 * math.cos(b), 2.95 * math.sin(b), 20.2), .07, CREAM_, n=4)
    M.turned([(top - .3, .9), (top, 1.3), (top + .4, 1.3), (top + .8, .5)], 10, GLD, plane=.08); shine_loft(crescent(M, 0, 0, top + 4.6, 3.7, -.35, 0), lambda j: ('#ffe9b4', '#fff4d2', '#fff4d2', '#ffe9b4')[j])
    return done(M, 1.6)


# ================================================================== Hush: somebody is asleep in it
SK, SKD, HR = '#f0cdb8', '#dcb39f', ('#b98a62', '#c79a70', '#a87a56')
ST_, STL_ = '#d6cacf', '#efe6e0'
LX, LY, MT = 41, 17.5, 13.0      # half her length, half her width, how high the mattress is
CLO = ('#df95a4', '#f3e8d8', '#97b8a8', '#b3a0cb', '#e6c582', '#8aa6be', '#e8b79a')
_g = lambda z, m, s: math.exp(-((z - m) / s) ** 2)
_H = lambda z: 1.0 + 3.2 * _g(z, -29, 5) + 4.6 * _g(z, -18, 7) + 9.6 * _g(z, -4, 7.5) + 2.4 * _g(z, 5, 6) + 11.0 * _g(z, 14, 6)
_wd = lambda z: 6.2 + 2.2 * _g(z, -4, 8) + 1.6 * _g(z, 14, 7)
_cz = lambda z: -1.5 - 3.5 * _g(z, -16, 9)
def P_(x, y, z): return Vector((-z, -x, y))      # (the old measures: x to the landing, y up, z along the bed to her head)


def rect(a, b, z, q=3.0): return [(x, y, z) for x, y in ((a - q, -b), (a, -b + q), (a, b - q), (a - q, b), (-a + q, b), (-a, b - q), (-a, -b + q), (-a + q, -b))]


def bed():
    """a bed as big as a hill. Nobody here speaks above a whisper"""
    M = Model(1820); G = sea_homes.G
    # the frame: a row of houses, really
    M.loft([rect(LX - 1, LY + 1.6, -4), rect(LX - 1.2, LY + 1.4, .8), rect(LX - 2, LY + .4, 1.4), rect(LX - 2, LY + .2, 8.2), rect(LX - 1.2, LY + 1.2, 8.8), rect(LX - 1.2, LY + 1.2, 9.9)], lambda i, j: ('#a79bb0', ST_, STL_, '#f3e8dc', STL_, STL_)[min(i, 5)], plane=.34, crisp=.4)
    M.loft([rect(LX - 3, LY - .6, 9.8), rect(LX - 2.2, LY + .4, 10.7), rect(LX - 2.2, LY + .4, 12.2), rect(LX - 3.2, LY - .8, 13)], CREAM_, plane=.4, crisp=.3)
    for s in (1, -1):
        with M.at(rz=0 if s > 0 else math.pi):
            for k in range(11):
                with M.at((k - 5) * 6.2, -LY - .3, 1.5):
                    if k % 2: arch_win(M, 2.0, 3.4, '#f8efdf', m=5, col=AMBERL)
                    else:
                        arch_door(M, 2.7, 5.2, '#f8efdf', CLO[(k + 3) % 7], m=5)
                        for u in (-1, 1):
                            with M.at(u * 2.5, 0, 3.7): arch_win(M, .9, 1.6, '#f8efdf', m=3, col=AMBERL)
                        for i in range(2):
                            with M.at(0, -1.3 - .7 * i, -.35 - .5 * i): M.box(3.4 + .5 * i, .9, .5, ST_, plane=.08)
            for k in range(10): x = (k - 4.5) * 6.2; M.hull([(x + a, -LY - y, z) for a in (-.45, .45) for y, z in ((.0, 1.2), (1.1, 1.2), (.7, 6.4), (0, 7.6))], ST_, plane=.12)
    # the posts: towers, and somebody lives in each
    PR = [(-3, 4.7), (1.6, 4.5), (2.3, 3.9), (2.7, 3.5), (10.6, 3.2), (11.1, 4.1), (12.6, 4.15), (13.4, 3.0), (22, 2.75), (30.4, 2.5), (30.9, 3.4), (32.4, 3.45), (33.3, 2.4), (45.6, 2.1), (46.6, 3.0), (49, 3.05), (49.8, 1.4), (50.8, 1.2), (52.0, 2.4), (53.8, 2.75), (55.6, 1.95), (56.7, .25)]
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        with M.at(sx * LX, sy * LY, 0, ry=.012 * (i - 1.5)):
            M.turned(PR, 11, lambda k, j: GLD if k > 15 else ROSE_ if k in (5, 10, 14) else STL_ if k % 2 else '#e4d9dc', plane=.24, crisp=.3)
            for z, b in ((4.2, 3.42), (16.4, 2.9), (24.4, 2.68), (38, 2.32)):
                for a in ((-.75, .1, .95) if sy < 0 else (math.pi - .75, math.pi, math.pi + .9)):
                    if math.sin(z * 3 + a * 5 + i * 2) > .35: continue
                    with out(M, a, b * .99, z): arch_win(M, 1.05, 2.0, '#f8efdf', m=4, col=AMBERL)
            with out(M, 0 if sy < 0 else math.pi, 3.4, 13.0): M.box(3.0, 1.6, .3, WD_[2], plane=.05) if i != 1 else None
    # the canopy: broad stripes, high in the middle; a scalloped edge; curtains tied to the posts
    N, m = 24, 6; HX_, HY_ = LX + 2.4, LY + 2.4
    def top(a, b, d=0.): u, v = a / N * 2 - 1, b / m * 2 - 1; return Vector((u * HX_, v * HY_, 49.1 + 8.2 * max(0, 1 - u * u) ** .8 * (1 - v * v) + (1.0 - 1.1 * abs(math.sin(a * math.pi / 3))) * (1 - v * v) - d))
    for a in range(N): M.loft([[top(q, b) for b in range(m + 1)] + [top(q, b, .22) for b in range(m, -1, -1)] for q in (a, a + 1)], (lambda i, j, a=a: (('#e8a9b4', '#fff4ea') if j < m else ('#ffd0d6', '#fffaf2'))[(a // 3) % 2]), caps=a in (0, N - 1))
    def edge(p, q, n, flip=0):
        p, q = Vector(p), Vector(q); d = (q - p) / n; o = Vector((d.y, -d.x, 0)).normalized()
        for k in range(n):
            a = p + d * k; L = [(0, 0), (1, 0)] + [(1 - t, -3.0 - 2.5 * math.sin(math.pi * t) ** .6) for t in (0, .3, .7, 1)]
            M.loft([[a + d * u + Vector((0, 0, z)) + o * e for u, z in L] for e in (-.12, .16)], '#e8a3af' if (k + flip) % 2 == 0 else '#fff4ea')
            M.chunk(*(a + d * .5 + Vector((0, 0, -5.9))), .42, .42, .5, GLD, n=6, sq=1)
    c = lambda a, b: (a * HX_, b * HY_, 49.3); edge(c(-1, -1), c(1, -1), 14); edge(c(1, 1), c(-1, 1), 14); edge(c(1, -1), c(1, 1), 6); edge(c(-1, 1), c(-1, -1), 6)
    M.beam([c(-1, -1), c(1, -1), c(1, 1), c(-1, 1), c(-1, -1)], .42, GLD, n=6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            Hs = [(47, 9.8, 1.7), (39, 7.6, 1.6), (31, 4.2, 1.3), (25, 1.9, 1.0), (22, 1.6, .95), (16.5, 3.2, 1.4), (9.6, 4.4, 1.8)]; n = 10
            R = [[(sx * (LX - 2.2 - u * w), sy * (LY + .6) + ((.4 if f else -.4) + .55 * math.sin(u * 17 + i * .4)) * d, z + (.5 * math.sin(u * 17) if i == len(Hs) - 1 else 0)) for f, u in [(1, j / (n - 1)) for j in range(n)] + [(0, 1 - j / (n - 1)) for j in range(n)]] for i, (z, w, d) in enumerate(Hs)]
            M.loft(R, lambda i, j: CREAM_ if (j if j < n else 2 * n - 1 - j) % 4 in (1, 2) else '#e3a0ae', caps=False)
            with M.at(sx * (LX - 3.3), sy * (LY + .6), 23.4): M.loft([rect(2.0, 1.7, -1.0, .6), rect(2.1, 1.8, 0, .6), rect(2.0, 1.7, 1.0, .6)], GLD, plane=.1); lock(M, [(0, -sy * -1.7, -.6), (0, sy * 2.2, -3.2), (0, sy * 2.3, -6.8)], (.4, .6, .9), GLD, 7)
    # the quilt: fields, sewn together, over somebody's back, hip and knees
    X = [-20.6, -20.2, -18.6, -15.6, -13, -11, -9, -7, -5, -3.2, -1.4, .4, 2.2, 4, 6, 8.4, 11, 14, 16.4, 18.6, 20.2, 20.6]; Zq = [-37.5 + 58 * k / 32 for k in range(33)]
    def Q(a, b):
        x, z = X[a], Zq[b]; e = {0: 5, 1: 9, 2: 13.2, len(X) - 1: 5, len(X) - 2: 9, len(X) - 3: 13.2}.get(a); pu = .42 * abs(math.sin(math.pi * b / 4)) ** .5 * abs(math.sin(math.pi * a / 3)) ** .5
        if e is not None: f = .8 * math.sin(b * 1.1 + a) * (e < 12); return P_(x + f * math.copysign(1, x) + pu * math.copysign(.8, x), e + (.9 * math.sin(b * .7) if e < 6 else 0) + .3, z)
        d = (x - _cz(z)) / _wd(z); return P_(x, MT + .4 + _H(z) * math.exp(-abs(d) ** 2.6) + pu, z)
    F = (CLO[0], MOSS_[2], CREAM_, CLO[3], MOSS_[1], CLO[4], CLO[5], CLO[6], CLO[2]); b_ = bmesh.new(); V = [[b_.verts.new(Q(a, b)) for b in range(33)] for a in range(22)]; tag = []
    for a in range(21):
        for b in range(32): b_.faces.new((V[a][b], V[a][b + 1], V[a + 1][b + 1], V[a + 1][b])); pa, pb = a // 3, b // 4; tag.append((F[(pa * 4 + pb * 7 + pa * pb % 3) % 9], (pa + pb) % 3 == 0 and b % 4 in (1, 2)))
    M._add(b_, lambda f, i: tag[i][0] if not tag[i][1] else {CLO[0]: '#cf8292', MOSS_[2]: '#97ab74', CREAM_: '#e2d2bc', CLO[3]: '#a08cbb', MOSS_[1]: '#829866', CLO[4]: '#d3b06c', CLO[5]: '#7792ac', CLO[6]: '#d6a184', CLO[2]: '#84a697'}[tag[i][0]], asis=True)
    for b in range(4, 32, 4): M.beam([Q(a, b) + Vector((0, 0, .16)) for a in range(3, 19)], .42, MOSS_[0] if b % 8 else MOSS_[1], n=5)
    for a in (6, 9, 12, 15): M.beam([Q(a, b) + Vector((0, 0, .1)) for b in range(1, 32)], .3, MOSS_[0], n=4)
    L = [Q(a, 32) + Vector((-.6, 0, .7)) for a in range(3, 19)]; M.beam(L[::1], 1.35, '#fbf4ea', n=7); M.beam([p + Vector((-1.4, 0, -.2)) for p in L], .9, '#eadfd4', n=7)
    # one foot has come out. It always does
    with M.at(0, -6.4, 0):
        S = Skin(.8, sym=False); S.limb([(35, 0, 15.2, 1.6), (39, 0, 15.4, 1.8), (42, 0, 15.3, 1.7)]); S.ball(43.6, 0, 15.6, 1.5, 2.0, 1.5)
        for k in range(5): S.ball(45.2 - .22 * k * k * .35, 1.55 - .78 * k, 15.9 - .1 * k, .82 - .09 * k, .5 - .05 * k if k else .62, .74 - .08 * k, k=.25)
        S.put(M, 260, SK, res=50)
    # pillows
    from far_seas import pillow
    with M.at(*P_(.5, 15.4, 30), rz=math.pi / 2): pillow(M, 31, 15, 8, STL_, n=9, pipe='#d9cdd6')
    with M.at(*P_(-1, 18.0, 32), rz=math.pi / 2, rx=.0): pillow(M, 25, 11.5, 7, '#c3b2d8', '#f3e8d8', n=9, pipe='#a592c0')
    # her head: her back is to the harbour. Sail round, and you see her face
    hx, hy, hz = -1.5, 23.4, 27.4; HC = P_(hx, hy, hz)
    with M.at(*HC):      # here: +y is where she looks, -x to the crown of her head
        S = Skin(1.6, sym=False); S.ball(0, 0, 0, 7.4, 6.7, 6.6); S.ball(3.2, 2.6, 0, 4.6, 4.2, 5.4); S.ball(1.1, 6.6, 0, 1.0, 1.1, .95, k=1.0); S.ball(2.6, 4.6, 3.2, 2.0, 1.9, 1.9, k=1.2); S.ball(2.6, 4.6, -3.2, 2.0, 1.9, 1.9, k=1.2); S.ball(.6, .4, 6.4, 1.5, 1.0, .8, k=.5)
        S.put(M, 700, HR[1], [(SK, lambda p: np.minimum(p[:, 1] - 1.0 - .12 * p[:, 0] ** 2 * (p[:, 0] < 0), p[:, 0] + 3.4)), (SK, lambda p: 1.75 - np.linalg.norm(p - np.array([.6, .4, 6.6]), axis=1)), ('#eba9ae', lambda p: 1.5 - np.linalg.norm((p - np.array([2.9, 5.9, 3.6])), axis=1)), ('#eba9ae', lambda p: 1.5 - np.linalg.norm((p - np.array([2.9, 5.9, -3.6])), axis=1))], res=60)
        f = lambda x, z, o=.1: M.touch((x, 14, z), (0, -1, 0), o)
        for s in (-1, 1):
            E = [f(-.2 + .85 * math.sin(math.pi * t), s * (1.4 + 2.7 * t)) for t in (0, .2, .4, .6, .8, 1)]; E = [e for e in E if e]; M.beam(E, .22, '#5a4a5c', n=5)
            for e, k in zip(E[1:-1], range(4)): M.hull([e + Vector((0, .1, q)) for q in (-.16, .16)] + [e + Vector((.75, .7, s * (.1 + .16 * k)))] + [e + Vector((.12, .1, 0))], '#5a4a5c')
            E = [f(-2.3 - .35 * math.sin(math.pi * t), s * (1.6 + 2.2 * t), .06) for t in (0, .5, 1)]; M.beam([e for e in E if e], .22, HR[2], n=4)
        E = [f(4.3 + .5 * math.sin(math.pi * t), -1.0 + 2.0 * t, .08) for t in (0, .25, .5, .75, 1)]; M.beam([e for e in E if e], .19, '#c9606e', n=5)
        # combed back to where the plait begins; a lock over her brow
        for k in range(9):
            a = -1.3 + .33 * k; P = curve([(-5.4, 3.6 * math.cos(a) * .6, 5.4 * math.sin(a)), (-6.6, -1.6, 6.4 * math.sin(a)), (-2.6, -6.6 - .2 * math.cos(a), 5.4 * math.sin(a)), (2.4, -7.1, 3.0 * math.sin(a)), (4.8, -6.4, 1.2 * math.sin(a))], 2); lock(M, P, (.5, .95, 1.25, 1.4, 1.45, 1.4, 1.25, 1.05, .8), HR[k % 3], 5, turn=k)
        for k in range(5): z = -3.6 + 1.8 * k; lock(M, curve([(-6.2, 1.0, z), (-5.9, 4.0, z * 1.05), (-3.6, 6.2, z * .98 + .5)], 2), (.8, 1.15, 1.1, .75, .1), HR[(k + 1) % 3], 6, turn=k)
    # the plait: over the edge, down to the square. Children slide off it when nobody is looking
    C_ = curve([P_(hx + 6.4, hy, hz - 5.0), P_(10, 19.0, 21.5), P_(16.6, 15.8, 19.5), P_(20.8, 11, 19), P_(21.8, 5, 18.5), P_(23.7, .4, 17), P_(29, -.7, 11), P_(32, -1.3, 5)], 12); D = [0]
    for a, b in zip(C_, C_[1:]): D.append(D[-1] + (b - a).length)
    def on(s):
        i = max(0, min(len(C_) - 2, next((k for k in range(len(D) - 1) if D[k + 1] >= s), len(C_) - 2))); t = (s - D[i]) / (D[i + 1] - D[i]); return C_[i].lerp(C_[i + 1], t), (C_[i + 1] - C_[i]).normalized()
    n = 21
    for k in range(n):
        s = D[-1] * (k + .4) / n; p, d = on(s); w = 2.15 - .8 * k / n; u = d.cross(Vector((0, 0, 1))); u = (u if u.length > .3 else d.cross(Vector((1, 0, 0)))).normalized(); q = 1 if k % 2 else -1; e = d * D[-1] / n
        lock(M, [p + u * w * .95 * q - e * 1.15, p + u * w * .62 * q - e * .2, p - u * w * .1 * q + e * .75, p - u * w * .5 * q + e * 1.35], (w * .3, w * .78, w * .74, w * .25), HR[k % 3], 7, turn=k)
    p, d = on(D[-1]); RD = '#c9485a'
    with M.at(p.x, p.y, p.z + .5):
        M.chunk(0, 0, .3, 1.05, 1.05, 1.0, RD, n=14, sq=1)
        for s in (-1, 1): M.hull([(s * x, y, z) for x, y, z in ((.5, -.5, .3), (.5, .5, .3), (2.8, -.8, 1.7), (3.1, .8, 1.2), (3.0, -.7, -.6), (2.6, .8, -.7), (2.1, 0, 1.9))], RD, plane=.14); quads(M, [((s * .3, -.4, .1), (s * 1.3, -.2, .1), (s * 2.6, -3.6, -1.0), (s * 1.2, -3.8, -1.0))], '#b03c4e', t=.2)
    # over her, on threads: a moon that is a lamp, stars, a fish, a boat
    mx, my, mz = P_(9.5, 38.5, -2); shine_loft(crescent(M, mx, my, mz, 6.2, -.35, 0), lambda j: ('#ffe9b4', '#fff4d2', '#fff4d2', '#ffe9b4')[j]); th = lambda p, q: rod(M, p, (p[0], p[1], q), .1, '#cdb78e', n=3); th((mx, my, mz + 5.8), 55)
    for x, y, z, r in ((8, 35.5, 12, 1.9), (4, 39.5, 19, 1.6), (9, 36.5, 27, 2.0), (5, 34, -14, 1.7), (9, 39, -22, 1.9)):
        c_ = P_(x, y, z); O = [c_ + Vector((math.cos(TAU * k / 10 + math.pi / 2) * r * (1 if k % 2 == 0 else .46), 0, math.sin(TAU * k / 10 + math.pi / 2) * r * (1 if k % 2 == 0 else .46))) for k in range(10)]
        for k in range(10): [G.append(([O[k], O[(k + 1) % 10], c_ + Vector((0, e, 0))], '#ffeec0' if (k + (e > 0)) % 2 else '#fff6da')) for e in (-.34 * r, .34 * r)]
        th(c_ + Vector((0, 0, r)), 52)
    c_ = P_(7, 33.5, 21); M.loft([[(c_.x + x, c_.y + w * math.cos(TAU * j / 8), c_.z + h * math.sin(TAU * j / 8)) for j in range(8)] for x, w, h in ((-2.7, .1, .15), (-1.6, .7, 1.0), (0, .95, 1.35), (1.6, .5, .75), (2.3, .2, .3))], lambda i, j: '#8aa6be' if i % 2 else '#a9c0d2'); M.hull([(c_.x + x, c_.y + y, c_.z + z) for y in (-.1, .1) for x, z in ((2.1, 0), (3.9, 1.5), (3.3, 0), (3.9, -1.5))], CLO[0]); th(c_ + Vector((0, 0, 1.2)), 51)
    c_ = P_(7, 34, -29.5); M.hull([(c_.x + x, c_.y + y, c_.z + z) for x, y, z in ((-2.7, 0, .35), (2.7, 0, .35), (0, -1.1, 0), (0, 1.1, 0), (-1.7, 0, -1.35), (1.7, 0, -1.35), (0, -.5, -1.35), (0, .5, -1.35))], RD, plane=.12); th(c_ - Vector((0, 0, .2)), 51); quads(M, [tuple(c_ + Vector(p) for p in ((-.3, 0, .6), (-2.5, 0, .6), (-.3, 0, 4.6)))], CREAM_, t=.12); quads(M, [tuple(c_ + Vector(p) for p in ((.3, 0, .6), (.3, 0, 3.8), (1.9, 0, .6)))], CREAM_, t=.12)
    return done(M, 3.0, .5, (.92, 1.05), rays=48)


def choir():
    """it has never been heard. Five on a step, mouths open, and one who beats time. The front to -y"""
    M = Model(1821)
    with M.at(0, 1.2, -1.15): M.box(8.4, 2.0, 3.7, ST_, plane=.12)
    def kid(x, y, z, s, c, h, back=False):
        with M.at(x, y, z, s=s, rz=math.pi if back else .12 * math.sin(x * 3)):
            M.turned([(0, .56), (.5, .5), (1.15, .3), (1.4, .16)], 9, c); M.turned([(.05, .6), (.16, .6)], 9, CREAM_, caps=False); M.soft = 1; M.chunk(0, 0, 1.82, .5, .48, .47, SK, n=20, sq=1); M.soft = 0; M.chunk(0, .1, 2.02, .55, .52, .42, h, n=16, sq=1)
            for q in (-1, 1): lock(M, [(q * .4, 0, 1.25), (q * .62, -.25, .95), (q * .3, -.55, 1.0)], (.15, .15, .12), c, 5); M.hull([(q * .18 + a, -.49, 1.86 + b) for a in (-.09, .09) for b in (-.02, .03)] + [(q * .18, -.44, 1.86)], '#4a3c48')
            M.hull([(a * .11, -.5, 1.62 + b * .12) for a, b in ((-1, 0), (1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))] + [(0, -.4, 1.62)], '#9a3f4c')
            if not back: M.hull([(a, y_, z_) for a in (-.3, .3) for y_, z_ in ((-.58, .85), (-.66, 1.2), (-.54, .85), (-.6, 1.22))], '#f8f0e2')
    for k in range(5): kid(-2.9 + 1.45 * k, 1.2, .7, 1.1 + .18 * math.sin(k * 2.2), CLO[(k * 2) % 7], HR[k % 3])
    kid(0, -2.2, 0, 1.7, CLO[5], HR[0], True); rod(M, (-1.0, -1.6, 2.1), (-1.7, -.7, 3.7), .09, WD_[2], n=4); return done(M, 1.0)


MODELS = {}
def add(name, f, lit=True, cls='big'):
    MODELS[name] = (cls, f, 0)
    if lit: MODELS[name + ' glow'] = ('big', glow(f), 0)
add('great forge', forge); add('great anvil', anvil); add('great hammer', hammer, False); add('great oven', oven)
add('sleep hang', hang); add('sleep sloop', sloop, False); add('sleep cloth1', hammock(31.72, 5.2, 7.5, 14), False); add('sleep cloth2', hammock(21.4, 2.6, 3.6, 10), False); add('sleep cloth3', hammock(10.4, 1.5, 2.4, 8), False)
add('sleep mast', mast, False); add('sleep midmast', midmast); add('great bed', bed); add('great choir', choir, False)
LEVELS = {k: () for k in MODELS}
