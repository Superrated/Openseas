"""Stage 8, second half: the seven wonders. One huge thing in every sea, steered for from kilometres off and found from close by: so the outline comes first, and up close there is
one story (what lines.txt says you find there, wonder.<sea>, can be seen). z up, the front is -y; (x, y, z) here is (x, z, -y) in the game.
'<name> glow': what gives light by itself. Put in the sea by js/sea/sea-wonders.js."""
from kit import *
from small_things import rod, coil, cord
from ships import gull, Hull, lantern, sail, sign, SKULL
import ships
from rocks import block, WEED, icec, ICE, SNOW, PALE, thing, HEART
from buildings import EDGE, poly, arch, window, shaft, archwall, turf, bell as bell_, washing
from sunken import own, ledge, quoins, belfry, COP, COPD, COPL, DARK_, GOLDD
from far_seas import oval, ladder
from town import out
from landmarks import quads, bent
from skin import Skin

GLOW = []
E2 = .5       # the planed edge of a stone as big as a house


def shine(M, P, c): GLOW.append(([M.M @ Vector(p) for p in P], c))


def glow(f):
    def g():
        GLOW.clear(); f(); L = list(GLOW); bpy.ops.wm.read_factory_settings(use_empty=True); M = Model(1)
        for q, c in L: b = bmesh.new(); b.faces.new([b.verts.new(p) for p in q]); M._add(b, c, asis=True)
        return M.finish('glow', shade=0, rays=8, wet=None, rise=(1, 1), hide=False)
    return g


def stone(a, b, c):
    """three tones: top, side, underneath"""
    return lambda f, i: a if f.normal.z > .5 else b if f.normal.z > -.15 else c


def crag(M, x, y, r, h, c, t=0., e=E2, z=-6, far=False):
    """a rock that broke, not one that was turned: a tall piece with a slanting top, a shoulder and a foot, all leaning one way"""
    a = t * 2.4; dx, dy = math.cos(a), math.sin(a)
    block(M, x, y, z, h - z, r * .8, r * .66, c, 5, .52, (dx * r * .22, dy * r * .22), t, e, (.55 * dx, .55 * dy), foot=1.25, belly=.96)
    if not far:
        block(M, x - dx * r * .62, y - dy * r * .62, z, h * .56 - z, r * .62, r * .7, c, 5, .6, (dx * .2, dy * .2), t + .8, e, (.4 * dx, .5 * dy), foot=1.2)
        block(M, x - dy * r * .8, y + dx * r * .8, z, h * .22 - z + .5, r * .6, r * .52, c, 5, .66, (0, 0), t + 1.7, e * .8, (-.2, .25))


# ================================================================== the Kingdoms: the Drowned King's Hand
KS, KL, KD = '#a89d89', '#c2b7a0', '#887d6c'
KG = [(-7, '#4d5040', .9), (.6, '#595b45', .75), (3.4, '#8f8a68', .35), (7, KS, 0)]


def digit(S, p, L, w, curl, side, cut=9, k=.75):
    """a finger on the skin: thick at the joints, thinner between them, a soft pad at the tip. Every joint bends its own way"""
    p = Vector(p); a = 0; J = [p.copy()]; D = []; P = [(*(p - Vector((side, 0, 1)).normalized() * 1.6), w)]
    for i, l in enumerate(L):
        if i >= cut: break
        a += curl[i]; d = Vector((side * (1 - .3 * i), -math.sin(a), math.cos(a))).normalized(); W = w * (1 - .13 * i); back = Vector((0, math.cos(a), math.sin(a)))
        P += [(*(p + back * .12), W * 1.06), (*(p + d * l * .5 - back * .16), W * .88)]; p = p + d * l; J.append(p.copy()); D.append((d, back))
    if cut < 9: P.append((*p, W * .92))
    else: P += [(*(p - d * l * .16 - back * .1), W * .9), (*p, W * .52)]
    S.limb(P, k=k); return J, D


def hand(far=False):
    """he let go of something: the fingers still fall open after it, one later than the other. People come to put a coin in his palm"""
    M = Model(1701); n = 9 if far else 16; e = 0 if far else E2
    with M.at(-1.2, .9, 3.0, ry=.15, rx=.12, rz=.1):
        S = Skin(1.3, sym=False)
        S.limb([(-4.2, 2.8, -13, 4.5), (-2.4, 1.3, -4, 3.7), (-.8, .2, 2.0, 2.95), (0, 0, 5.2, 3.3)], flat=((0, 1, 0), 1.16))
        S.ball(.5, .25, 9.4, 6.0, 2.35, 5.3, rot=(0, .06, 0)); S.ball(-3.1, -.9, 7.0, 2.8, 2.1, 4.2, rot=(0, -.12, 0)); S.ball(3.9, -1.5, 7.2, 2.7, 2.35, 4.3, rot=(0, .42, 0))
        for x, z in ((4.4, 12.4), (1.5, 13.1), (-1.6, 12.6), (-4.2, 11.2)): S.ball(x, -.9, z, 1.75, 1.7, 1.6, k=1.0)
        S.ball(.2, -4.5, 9.3, 2.7, 2.5, 3.0, k=1.4, cut=True)
        F = [((4.9, .1, 13.0), (6.0, 4.3, 3.4), 1.62, (-.2, .2, .24), .27, 9), ((1.75, .2, 13.9), (6.6, 5.0, 3.8), 1.7, (.0, .4, .38), .07, 9), ((-1.6, .15, 13.4), (6.0, 4.6, 3.5), 1.62, (.26, .66, .5), -.07, 9), ((-4.7, .1, 12.0), (3.4, 3.0, 2.6), 1.5, (.2, .5, .6), -.26, 1)]
        T = [digit(S, *f[:5], cut=f[5]) for f in F]
        S.limb([(3.4, -.9, 5.6, 2.3), (6.6, -2.5, 8.0, 2.15), (8.3, -3.3, 9.8, 1.75), (9.6, -4.0, 11.6, 1.85), (10.5, -4.1, 13.6, 1.6), (11.4, -3.8, 15.2, .95)], k=1.3)
        S.put(M, 480 if far else 2300, KS, [(KL, lambda p: p[:, 2] + .5 * p[:, 0] - 21 + 1.2 * np.sin(p[:, 0] * .9))], res=64 if far else 128)
        # his sleeve: a hem of stone with the points of a crown, slipped down on one side
        with M.at(-2.7, 1.6, -1.5, ry=.26, rx=-.14):
            M.loft([oval(4.7, 4.0, -5.5, n), oval(4.9, 4.2, -1.4, n), oval(6.1, 5.2, -.9, n), oval(5.9, 5.0, 1.9, n), oval(4.5, 3.9, 2.4, n)], KL, plane=e, crisp=.5)
            m = 6 if far else 12
            for k in range(m):
                a = TAU * (k + .5) / m; c, s_ = math.cos(a), math.sin(a); h = 2.3 + .5 * math.sin(a * 2 + 1)
                if k == 4: continue      # (one has come off)
                with M.at(5.6 * c, 4.75 * s_, 1.6, rz=a + math.pi / 2, rx=.16): M.hull([(x, y, z) for y in (-.3, .3) for x, z in ((-1.1, 0), (1.1, 0), (-.85, .8), (.85, .8))] + [(.12, 0, h)], KS if k % 2 else KL, plane=0 if far else .16)
                if not far: M.chunk(6.05 * c, 5.12 * s_, .5, .5, .5, .55, '#7f3a35' if k % 3 == 0 else '#b9963f', n=10, sq=1)
        # nails, worn
        if not far:
            for J, D in T[:3]:
                q = J[2].lerp(J[3], .62); d, back = D[2]; u = d.cross(back); h = M.touch(q + back * 6, -back)
                if h is not None: M.hull([h + u * x + d * z + back * y for x, z in ((-.7, -.75), (.7, -.75), (.78, .3), (.45, 1.0), (-.45, 1.0), (-.78, .3)) for y in (-.35, .1)], KL, 1.05, plane=.12)
        # the ring, slipped a little
        J, D = T[2]; d = (J[1] - J[0]).normalized(); q = J[0] + d * 2.6
        with own(M), M.at(*q):
            with M.at(rx=math.atan2(-d.y, d.z) + .1, ry=-.02):
                M.turned([(-.75, 1.75), (-.7, 2.12), (.55, 2.12), (.6, 1.75)], n, 'gold', plane=0 if far else .14)
                with M.at(rz=-.5): M.hull([(x * a, y, z * a) for y, a in ((-1.7, 1.15), (-2.55, 1.05), (-3.05, .6)) for x, z in ((-1, -.55), (1, -.55), (1, .55), (-1, .55), (0, .95), (0, -.95))], '#b03a34', plane=0 if far else .14)
        if far: return M.finish('hand', shade=.5, reach=2, rays=24, wet=(-.1, 1), rise=(.86, 1.1), grad=KG)
        with own(M):
            # the palm: lines worn by weather, and what somebody cut into it: a spiral, and a boat going out of it
            on = lambda x, z, off=.02: M.touch((x, -20, z), (0, 1, 0), off)
            def cut(P, w=.17, c='#6d6354'):
                P = [Vector((*a, 0)).lerp(Vector((*b, 0)), t / 3) for a, b in zip(P, P[1:]) for t in range(3)] + [P[-1]] if w > .2 else P
                Q = [on(p[0], p[1]) for p in P]; Q = [q for q in Q if q is not None]
                if len(Q) > 1: M.beam(Q, w, c, n=4)
            for P in ([(-5.4, 9.6), (-3.2, 10.9), (-.4, 11.2), (2.4, 11.8), (4.8, 12.0)], [(4.8, 10.6), (2.4, 9.8), (1.2, 7.8), (1.0, 4.9)]): cut(P, .21, '#776c5b')
            C_ = (-1.2, 8.3); cut([(C_[0] + (.22 + .16 * a) * math.cos(a), C_[1] + (.22 + .16 * a) * math.sin(a)) for a in [.62 * k for k in range(20)]], .15)
            cut([(-5.1, 7.4), (-4.8, 6.6), (-3.6, 6.6), (-3.1, 7.5), (-5.1, 7.4)], .14); cut([(-4.1, 7.4), (-4.1, 8.9)], .13); cut([(-4.0, 8.8), (-3.3, 7.8), (-4.0, 7.8)], .12)
            for x, z in ((-4.4, 10.3), (-1.9, 11.1), (.9, 11.45), (3.5, 11.95), (1.3, 8.3), (1.05, 6.2), (-1.2, 8.3), (4.2, 10.4), (3.6, 7.0)):
                q = on(x, z, .05)
                if q is not None:
                    with M.at(*q, rx=math.pi / 2 - .2): M.turned([(-.05, .34), (.12, .32)], 8, 'gold')
            # where the little finger was somebody has a home; two more keep a lookout
            q = T[3][0][-1]
            with M.at(*q, ry=-.25, rx=.1):
                M.turned([(.2, 1.15), (.75, 1.1)], 9, '#6f6555'); coil(M, .92, .95, .24, '#8a6f4a', n=10, k=4); coil(M, .98, 1.25, .2, '#a4885c', n=9, k=4); gull(M, 0, .1, 1.0, rz=2.4, s=2.6)
            q = T[0][0][-1]; gull(M, q.x, q.y, q.z + .45, rz=.4, s=2.4)
            for x, y, z, r in ((-5.6, 1.4, 10.6, 1.4), (6.6, -.6, 11.0, 1.1), (8.3, -1.9, 11.2, 1.1), (-3.2, 1.6, 13.2, 1.0)): M.chunk(x, y, z, r, r * .8, r * .42, 'moss', n=12, sq=.9)
    with own(M):
        f = M.touch((1.0, -20, 9.6), (0, 1, 0)); ladder(M, (1.6, -6.6, -1.0), (f.x, f.y - .15, 9.8), .55, 14)
        with M.at(1.6, -7.4, .75):
            for k in range(5):
                with M.at(-1.5 + .75 * k, 0, .03 * (k % 2)): M.box(.7, 3.0, .24, ('wood', 'woodM', 'woodL')[k % 3], plane=.04)
            for x, y in ((-1.7, -1.3), (1.7, -1.3)): rod(M, (x, y, -5), (x * 1.02, y, 1.6), .2, 'dark', n=5)
            lantern(M, -1.72, -1.3, 1.95, 1.5); shine(M, [(-1.98, -1.62, 1.75), (-1.46, -1.62, 1.75), (-1.46, -1.62, 2.25), (-1.98, -1.62, 2.25)], '#ffd98a')
    for x, y, r in ((-7.4, -2.6, 1.6), (3.4, -4.4, 1.5), (-3.4, 6.4, 1.7), (4.0, 3.6, 1.4)): M.chunk(x, y, .35, r, r * .8, .75, WEED, n=12, sq=.8)
    for x, y, r, h, t in ((-10.2, -2.6, 2.6, 1.9, .3), (7.2, 4.4, 2.9, 2.5, 1.1), (-7.4, 7.0, 2.2, 1.2, .7)): crag(M, x, y, r * 1.15, h, stone(KL, KS, KD), t, z=-5)
    return M.finish('hand', shade=.58, reach=2.2, rays=80, wet=(-.1, 1), rise=(.86, 1.1), grad=KG)


# ================================================================== the Witch Waters: the Leaning Spire
SA, SL_, SD, SR, SRL = '#71648a', '#8c7ea4', '#594e6e', '#8f4562', '#a85a72'
SG = [(-7, '#2f2b38', .9), (.6, '#3a3546', .6), (4, SA, .1), (30, '#8577a0', .3), (56, '#b06a80', 0)]
GRN = '#a8ff9e'


def spire(far=False):
    """downhill, always downhill. It leans as if it listens to something under the water"""
    M = Model(1702); n = 8 if far else 16; e = 0 if far else E2
    RT_ = lambda z: 4.55 + 2.3 * max(0, (25 - z) / 25) ** 1.7 + (.25 * max(0, (z - 25) / 6))
    with M.at(0, 0, 1.0, ry=-.17):
        M.turned([(z, RT_(z)) for z in (-7, 0, 5, 10, 16, 22, 27, 31)], n, SA, crisp=9, turn=TAU / 32)
        for z, o, t in ((8.8, .4, .05), (17.4, .36, -.06), (26.2, .4, .04)):
            with M.at(0, 0, z, ry=t): M.turned([(-.6, RT_(z) - .1), (-.4, RT_(z) + o), (.4, RT_(z) + o), (.6, RT_(z) - .1)], n, SD, plane=e * .6, turn=TAU / 32)
        # the upper floor, on brackets: five sides too many and none of them straight
        with M.at(-.3, 0, 31.2, ry=-.06, rz=.12):
            m = 8; P = lambda a, r, z: (r * math.sin(a), -r * math.cos(a), z); t = TAU / 16
            M.turned([(-.4, 5.0), (0, 6.5), (.5, 6.7), (.55, 6.3)], m, '#5a4450', turn=t - math.pi / 2, plane=e * .5); M.turned([(.5, 6.2), (6.2, 6.85)], m, '#cdbb98', turn=t - math.pi / 2)
            if not far:
                for k in range(m):
                    with M.at(rz=TAU * k / m): M.hull([(x, y, z) for x in (-.32, .32) for y, z in ((-4.4, -4.2), (-4.4, -.4), (-6.4, -.4), (-6.2, -1.0))], '#5a4450', plane=.1)
                for k in range(m):
                    a, b = t + TAU * k / m, t + TAU * (k + 1) / m; rod(M, P(a, 6.25, .4), P(a, 6.95, 6.3), .34, '#5a4450', n=4); rod(M, P(a, 6.45, 3.0), P(b, 6.45, 3.0), .2, '#5a4450', n=4)
                    if k % 3 == 1: rod(M, P(a, 6.3, .6), P(b, 6.45, 2.9), .18, '#5a4450', n=4)
                    q = TAU * (k + 1) / m; r = 6.62 * math.cos(TAU / 16)
                    with own(M), out(M, q, r * 1.0, 3.3), M.at(rx=.11):
                        window(M, 1.9, 2.5, '#6b5058', GRN if k % 4 != 2 else '#3a3348', out=.22, t=.24)
                        if k % 4 != 2: shine(M, [(-.93, -.1, .05), (.93, -.1, .05), (.93, -.1, 1.5), (0, -.1, 2.42), (-.93, -.1, 1.5)], GRN); 
                        for x, z in ((0, 1.2),): rod(M, (x, -.16, 0), (x, -.16, 2.4), .1, '#6b5058', n=4); rod(M, (-.95, -.16, 1.2), (.95, -.16, 1.2), .1, '#6b5058', n=4)
            # the hat: a brim, a band, and a tip that has thought better of it
            H = [(5.9, 9.2, 0, 0), (6.5, 9.3, 0, 0), (7.4, 7.2, 0, 0), (11.2, 5.0, -.3, 0), (15.2, 3.2, -1.2, .3), (18.4, 1.9, -3.0, .6), (20.2, 1.05, -5.4, .8), (20.3, .6, -7.5, .9), (19.3, .16, -8.9, .9)]; R = []
            for k, (z, r, x, y) in enumerate(H):
                b = [0, 0, 0, .06, .22, .5, 1.0, 1.55, 2.2][k]; R.append([(x + r * math.cos(TAU * j / 10) * math.cos(b), y + r * math.sin(TAU * j / 10), z + r * math.cos(TAU * j / 10) * math.sin(b)) for j in range(10)])
            M.loft(R, lambda i, j: SR if i < 2 else SRL if i % 2 else '#9c5069', plane=e * .7, crisp=.35)
            if not far:
                with own(M):
                    M.turned([(7.3, 7.15), (7.5, 7.55), (8.7, 6.8), (8.8, 6.4)], 10, '#c69a45', turn=0, plane=.14)
                    for a, z, r, c in ((1.1, 11.0, 5.25, '#7a6a9a'), (4.4, 13.3, 4.1, '#c69a45')):      # patches
                        with out(M, a, r, z):
                            with M.at(rx=-.5, rz=0): M.box(2.2, .3, 1.9, c, plane=.08)
                    q = Vector((-8.9, -.9 + .9 + .9, 19.2)); rod(M, q, q - Vector((0, 0, 2.2)), .07, 'iron', n=3); lantern(M, q.x, q.y, q.z - 3.2, 3.2, GRN)
                    for a in range(4):
                        with M.at(q.x, q.y, q.z - 3.2, rz=a * math.pi / 2): shine(M, [(-.34, -.5, -.5), (.34, -.5, -.5), (.34, -.5, .5), (-.34, -.5, .5)], GRN)
        if far: 
            with out(M, 1.9, 5.0, 19): M.turned([(-3.5, .3), (-1, 1.9), (4, 1.9)], 6, SL_); M.turned([(4, 2.8), (9.6, .1)], 6, SR)
        else:
            # big stones that would not stay in line
            r = M.rnd
            for k in range(46):
                a, z = k * 2.39996, 2.2 + 27.5 * ((k * .618) % 1)
                if abs((a % TAU) - 0) < .25 and z < 8: continue
                with out(M, a, RT_(z) + .02, z, ): M.box(r.uniform(1.5, 2.3), .55, r.uniform(.8, 1.15), (SL_, SD, '#7d6f96')[k % 3], plane=.2)
            for a, z, w, lit in ((.35, 12.6, 1.5, 1), (2.6, 14.0, 1.4, 1), (5.0, 11.8, 1.4, 0), (1.2, 21.4, 1.4, 1), (3.6, 22.4, 1.4, 0), (5.9, 21.2, 1.5, 1)):
                with own(M), out(M, a, RT_(z + 1) + .06, z):
                    window(M, w, 2.9, SD, GRN if lit else '#2c2738', out=.3, t=.34)
                    if lit: shine(M, [(-w * .48, -.12, .05), (w * .48, -.12, .05), (w * .48, -.12, 2.1), (0, -.12, 2.8), (-w * .48, -.12, 2.1)], GRN)
            # a second tower that grew out of its side, with a hat of its own
            with out(M, 1.9, 5.3, 19.4):
                M.turned([(-5.0, .25), (-3.2, 1.1), (-1.2, 2.0), (3.8, 1.95), (4.2, 2.5), (4.5, 2.5)], 12, SL_, plane=.2); R = [[(x + q * math.cos(TAU * j / 8), q * math.sin(TAU * j / 8), z) for j in range(8)] for z, q, x in ((4.3, 3.3, 0), (4.7, 3.3, 0), (7.0, 1.7, .2), (9.6, .75, .9), (11.0, .08, 1.9))]; M.loft(R, SRL, plane=.2, crisp=.35)
                with own(M), M.at(0, -1.95, .6): window(M, 1.2, 2.0, SD, GRN, out=.24, t=.26); shine(M, [(-.56, -.12, .05), (.56, -.12, .05), (.56, -.12, 1.4), (0, -.12, 1.94), (-.56, -.12, 1.4)], GRN)
            # the stair: it goes up from the door, round the back, and stops where the mason stopped
            for k in range(17):
                a = .75 + .27 * k; z = 1.2 + .72 * k
                with out(M, a, RT_(z) + .7, z): M.box(2.3 - .03 * k, 2.6, .46, SL_ if k % 2 else SA, plane=.12); M.hull([(x, y, zz) for x in (-.4, .4) for y, zz in ((.9, -.2), (.9, -1.9), (-.7, -.2))], SD)
            # the door, a size too small for the tower, and what somebody nailed beside it
            with own(M), out(M, 0, RT_(1.5) + .1, .5):
                window(M, 2.5, 4.2, SL_, '#6b3f46', out=.55, t=.55, sill=False); rod(M, (-.6, -.12, .2), (-.6, -.12, 3.5), .07, '#4d2c34', n=4); rod(M, (.5, -.12, .2), (.5, -.12, 3.5), .07, '#4d2c34', n=4); M.chunk(.85, -.25, 1.8, .16, .16, .2, 'gold', n=8, sq=1)
                with M.at(2.7, -.5, 2.6, ry=.62): M.hull([(x, y, z) for y in (-.12, .12) for x, z in ((-1.3, -.42), (.8, -.42), (.8, .42), (-1.3, .42), (1.5, 0))], 'woodL', plane=.05)
            # ivy: it holds on, or it is being held
            for a0, L in ((2.9, ((1, 2.0), (3.2, 1.8), (5.6, 1.6), (8.0, 1.5), (10.4, 1.2), (12.6, .9))), (5.4, ((1.0, 1.9), (3.4, 1.5), (5.4, 1.1))), (.9, ((23, .9), (25, 1.2), (27.4, 1.4)))):
                for k, (z, q) in enumerate(L):
                    with out(M, a0 + .16 * math.sin(k * 2.3), RT_(z), z): M.chunk(0, 0, 0, q, .5, q * .95, ('#56723f', '#66824a')[k % 2], n=13, sq=.9)
    # what it stands on
    c = stone('#716784', '#5b5269', '#453e52')
    for x, y, r, h, t, tp in ((0, 0, 10.4, 2.2, .2, .82), (6.4, -5.2, 5.6, 1.2, .8, .7), (-7.4, 3.6, 6.0, 1.6, .4, .72), (4.6, 7.6, 5.0, .8, 1.3, .7), (-6.8, -6.2, 4.0, .4, .1, .7), (10.4, 1.6, 3.4, .2, .5, .66)): block(M, x, y, -6, 6 + h, r, r * .92, c, 9 if r > 7 else 6, tp, (0, 0), t, e, (.02, .03), jit=.09)
    turf(M, .8, -.4, 2.3, 8.2, 7.6, 9 if far else 14, .7, '#6d7c42', .12)
    if far: return M.finish('spire', shade=.5, reach=2.5, rays=24, wet=(-.1, 1), rise=(.88, 1.1), grad=SG)
    with own(M):
        # a dead tree with a lantern on every branch that would bear one
        B = '#5c4a55'; bent(M, [(8.6, -3.8, 1.4), (8.9, -4.2, 4.0), (8.2, -4.6, 6.4), (9.4, -5.0, 8.8)], .75, B, 7, .3)
        for p, q in (((8.3, -4.5, 6.0), (5.9, -6.0, 7.9)), ((8.9, -4.8, 7.6), (11.8, -5.6, 8.6)), ((9.2, -4.9, 8.4), (8.0, -6.6, 10.4)), ((8.9, -4.2, 4.2), (11.4, -3.0, 5.9))):
            p, q = Vector(p), Vector(q); m = p.lerp(q, .55) + Vector((0, 0, -.35)); bent(M, [p, m, q], .32, B, 5, .1); l = q - Vector((0, 0, 1.35)); rod(M, q, l, .05, 'iron', n=3); lantern(M, l.x, l.y, l.z - .5, 1.9, GRN)
            for a in range(4):
                with M.at(l.x, l.y, l.z - .5, rz=a * math.pi / 2): shine(M, [(-.2, -.3, -.3), (.2, -.3, -.3), (.2, -.3, .3), (-.2, -.3, .3)], GRN)
        for x, y, q, cc in ((3.4, -8.0, 1.0, '#b0455a'), (4.5, -8.3, .65, '#c25a62'), (-5.6, -5.4, .85, '#b0455a'), (-6.6, 5.0, 1.1, '#c08a4a')):
            with M.at(x, y, 2.4 if y > -8.1 else 2.2, ry=.1): M.turned([(-1.2, .34 * q), (1.0 * q, .28 * q)], 7, '#dccdb0'); M.turned([(.85 * q, 1.0 * q), (1.1 * q, 1.12 * q), (1.65 * q, .7 * q), (1.95 * q, .15 * q)], 9, cc, plane=.05)
        for k in range(5):
            with M.at(-.4 + .1 * k, -8.6 - .95 * k, 2.2 - .5 * k, rz=.1 * k): M.box(3.0 + .2 * k, 1.3, .6, SL_ if k % 2 else SA, plane=.14)
        # a broom, left where she could find it
        rod(M, (-3.0, -7.9, 2.4), (-2.6, -6.6, 6.2), .1, 'woodL', n=5); M.hull([(-3.05 + x, -8.0 + y, z) for x, y, z in ((-.2, 0, 3.4), (.2, 0, 3.4), (0, .2, 3.4), (-.55, -.25, 2.0), (.45, -.35, 2.0), (0, .3, 2.0))], '#c9a25a')
    return M.finish('spire', shade=.55, reach=2.2, rays=72, wet=(-.1, 1), rise=(.86, 1.1), grad=SG)


# ================================================================== the Drowned Spires: the Bell of Saint Brine
BS, BL_, BD = '#b9ab8d', '#c8bb9d', '#a09276'
BG = [(-9, '#4d5b46', .9), (.6, '#54634a', .75), (4.2, '#94987a', .35), (8, BS, 0)]


def slates(M, w0, w1, z0, z1, col, t=.42, x0=-1, x1=1, y=None, plane=.16):
    """one course of a roof on the side that looks to -y: from half width w0 at z0 to w1 at z1; x0, x1: which part of it is still there"""
    P = []
    for w, z, dz in ((w0, z0, 0), (w0, z0, t), (w1, z1, t * .7), (w1, z1, -.1)): P.append([(x * w, -w - (.12 if dz == 0 else 0), z + dz) for x in (x0, x1)])
    M.hull([p for q in P for p in q], col, plane=plane)


def archless(M, k, b, e):
    with M.at(rz=k * math.pi / 2), M.at(0, -b * .95 + .55, 23.85): M.box(2 * b * .95 + (1.45 if k % 2 else -1.0), 2.5, .95, BL_, plane=e * .8)


def saint(far=False):
    """up to its shoulders in the sea, and it still tells the time"""
    M = Model(1703); e = 0 if far else E2; b = 6.6
    with M.at(ry=.03, rx=.018):
        shaft(M, [(-10, b * 1.14), (.8, b * 1.08), (1.6, b * 1.0), (12.0, b * .97)], 4, BS, plane=e); ledge(M, 12.3, b * .98, h=.9, o=.55, c=BL_)
        belfry(M, b * .95, 12.7, 23.4, 7.2, 8.8, far, BS, 2.2); [archless(M, k, b, e) for k in range(4)]
        # the roof: two sides whole, one patched, and one the wind took
        Z = [24.2, 27.0, 29.8, 32.6, 35.2, 37.6]; W = [8.0, 6.4, 4.8, 3.2, 1.7, .3]
        for s in range(4):
            with M.at(rz=s * math.pi / 2):
                for v in range(5):
                    if s == 0: L = {0: ((-1, -.35), (.55, 1)), 1: ((-1, -.55),), 2: ((-1, -.3), (.7, 1)), 3: ((-1, .4),)}.get(v, ((-1, 1),))
                    elif s == 1: L = {0: ((-1, 1),), 1: ((-.1, 1),), 2: ((-.6, 1),)}.get(v, ((-1, 1),))
                    else: L = ((-1, 1),)
                    for x0, x1 in L: slates(M, W[v] + .12, W[v + 1] + .12, Z[v] - .15, Z[v + 1] - .15, (COP, '#549580', '#68a893')[(v + s) % 3], x0=x0, x1=x1, plane=0 if far else .2)
        for x in (-1, 1):
            for y in (-1, 1): M.beam([(x * 7.5, y * 7.5, 24.3), (x * .3, y * .3, 37.2)], .36, '#6b5344', n=4)
        if not far:
            for s in (0, 1):
                with M.at(rz=s * math.pi / 2):
                    for x in (-4.6, -1.6, 1.5, 4.5): z = 24.3 + (7.6 - abs(x)) * 1.68; M.beam([(x, -7.5, 24.4), (x, -abs(x) - .3, z)], .2, '#7a6050', n=4)
                    for w, z in ((6.0, 27.0), (4.3, 29.8)): M.beam([(-w, -w, z - .1), (w, -w, z - .1)], .15, '#6b5344', n=4)
        with own(M), M.at(0, 0, 37.0, ry=.14):
            M.turned([(-.4, .7), (.3, .62), (.5, .2)], 8, COPD, plane=.08); M.hull([(x * .22, y * .22, z) for x in (-1, 1) for y in (-1, 1) for z in (0, 5.2)], 'gold', plane=.08); M.hull([(x * 1.45, y * .22, z) for x in (-1, 1) for y in (-1, 1) for z in (3.2, 3.7)], 'gold', plane=.08)
            if not far: gull(M, .9, 0, 3.72, rz=.7, s=1.9)
        if not far:
            # the beam that carries her, and her yoke's braces
            M.beam([(-5.4, 0, 21.7), (5.4, 0, 21.7)], .62, '#6b5344', n=4)
            for x in (-1, 1): M.beam([(x * 5.2, 0, 18.4), (x * 3.0, 0, 21.4)], .34, '#6b5344', n=4)
            quoins(M, b * 1.05, 1.2, 11.6, [(q, u) for q in range(4) for u in ((.06, .29, .52, .75, .98) if q % 2 else (.0, .23, .46, .69, .92))], (BL_, BD), 2.3)
            for k in range(4):
                with M.at(rz=k * math.pi / 2):
                    with M.at(0, -b * .99, 5.4), own(M):
                        window(M, 2.5, 4.6, BD, DARK_ if k != 1 else '#ffd58c', out=.4, t=.42)
                        if k == 1: shine(M, [(-1.2, -.12, .05), (1.2, -.12, .05), (1.2, -.12, 3.3), (0, -.12, 4.5), (-1.2, -.12, 3.3)], '#ffd58c')
                        rod(M, (0, -.2, 0), (0, -.2, 4.5), .12, BD, n=4); rod(M, (-1.25, -.2, 2.3), (1.25, -.2, 2.3), .12, BD, n=4)
                    for x, z, w in ((-3.9, 3.4, 1.5), (3.6, 8.6, 1.7), (-4.0, 10.2, 1.4), (4.1, 4.9, 1.3)):
                        with M.at(x + .5 * math.sin(k * 3), -b * .985, z): M.box(w, .4, .85, (BL_, BD)[k % 2], plane=.14)
                    for x in (-5.0, -1.7, 1.7, 5.0):
                        with M.at(x, -b * .97 - .42, 11.5): M.box(.7, .8, .9, BD, plane=.14)
            # a rail of rope where the ringer stood, his ladder, and the boat he comes in
            with own(M):
                ladder(M, (-3.9, -8.4, -1.5), (-3.7, -7.2, 13.2), .65, 17)
                with M.at(rz=math.pi):
                  for i, (x, c, l) in enumerate(((-2.3, '#b4584a', 2.0), (-.3, '#e8dcc2', 2.6), (1.9, '#54809a', 1.8))): quads(M, [((x - .75, -6.55, 16.4 - .1 * abs(x)), (x + .75, -6.55, 16.4 - .1 * abs(x)), (x + .8, -6.9, 16.3 - l), (x - .7, -6.75, 16.3 - l))], c, t=.09)
                  cord(M, [(-3.4, -6.5, 16.7), (0, -6.5, 16.3), (3.4, -6.5, 16.7)], .07, 'rope', n=3)
            for x, y, r in ((-6.6, -4.8, 1.7), (6.9, -6.4, 1.9), (2.2, -7.6, 1.5), (7.4, 3.4, 1.6), (-7.5, 2.6, 1.8)): M.chunk(x, y, .4, r, r * .8, .9, WEED, n=12, sq=.8)
        # behind: the ridge of the nave, coming up out of the water like a whale's back
        for s in (-1, 1):
            for k in range(6):
                if (s, k) in ((-1, 2), (-1, 3), (1, 4)): continue
                y = 7.4 + 3.0 * k; M.hull([(x, y + q, z + d) for q in (0, 2.95) for x, z in ((0, 3.6 - .16 * k), (s * 5.6, -2.4 - .1 * k)) for d in (0, .5)], (COP, '#549580')[k % 2], plane=0 if far else .16)
        M.beam([(0, 7, 3.5), (0, 24.6, 2.6)], .34, '#6b5344', n=4)
        for k in range(7): 
            y = 7.4 + 2.8 * k; [M.beam([(0, y, 3.4 - .15 * k), (s * 5.4, y, -2.4)], .22, '#6b5344', n=4) for s in (-1, 1)]
        if not far:
            with own(M):
                with M.at(-10.4, -6.4, .1, rz=.7, ry=.05, s=1.5): Hull(4.6, 1.0, .62, .4, bow=.5, stern=.2, deck=.22).build(M, top='#7a4a3a', mid='#6d4234', low='#4a3a34', stripe='cream', N=8, D=3, lap=0); M.beam([(-.5, .6, .75), (.7, -1.0, .8)], .06, 'woodL', n=4)
                gull(M, 0, 21.0, 3.2, rz=1.9, s=2.3)
    return M.finish('saint', shade=.58, reach=2.6, rays=80 if not far else 24, wet=(-.1, 1.0), rise=(.86, 1.1), grad=BG)


def saintbell():
    """hangs from 0, 0, 0. Bronze gone green where the rain runs, and under the lip a small bird that somebody cut there"""
    M = Model(1704); n = 16
    M.hull([(x, y, z) for x in (-1.6, 1.6) for y in (-.5, .5) for z in (-.95, .5)], '#6b5344', plane=.14)
    for x in (-1, 1): M.beam([(x * .9, 0, -.7), (x * .75, 0, -1.7)], .24, 'iron', n=5)
    M.turned([(-7.4, 3.75), (-7.3, 4.0), (-6.8, 3.85), (-6.0, 3.2), (-4.6, 2.65), (-3.0, 2.4), (-2.0, 1.95), (-1.5, .9), (-1.4, .2)], n, lambda i, j: ('#a8772c', '#c08c3c', '#b98a44', '#b98a44', '#a99055', '#8fa07a', '#7fa58c', '#7fa58c')[i], caps=False, plane=.14, crisp=.3)
    M.turned([(-7.4, 3.75), (-6.6, 3.4), (-4.6, 2.35), (-2.4, 1.9), (-1.9, .3)], n, '#5a4428', caps=False, crisp=9)
    for z, r in ((-5.55, 3.12), (-3.1, 2.55)): M.turned([(z - .16, r - .12), (z, r + .12), (z + .16, r - .1)], n, '#d9aa52', caps=False, crisp=9)
    M.beam([(0, 0, -2.2), (.15, 0, -6.6)], .2, 'iron', n=5); M.chunk(.18, 0, -7.0, .7, .7, .8, '#4a4a50', n=14, sq=1)
    with M.at(0, -3.42, -6.35, rx=-.62):      # the wren
        for P, y in (([(-.5, 0), (-.3, -.32), (.12, -.42), (.5, -.24), (.62, .12), (.4, .38), (0, .32)], .14), ([(-.3, .04), (-.46, -.12), (-.95, .52), (-.74, .7)], .1), ([(.3, .24), (.45, .56), (.78, .54), (1.15, .3), (.6, .0)], .14)): poly(M, [(x * .95, z * .95) for x, z in P], -y, .2, '#f0c468', plane=.03)
    return M.finish('bell', shade=.55, reach=2, rays=64, wet=None, rise=(.88, 1.1))


# ================================================================== the Murk: the Black Galleon on the rocks
def _take(ob, keep, M4):
    """part of a finished model, somewhere else: keep(middle of the triangle) says which part"""
    b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.delete(b, geom=[f for f in b.faces if not keep(f.calc_center_median())], context='FACES'); b.transform(M4); me = ob.data.copy(); b.to_mesh(me); b.free()
    o = bpy.data.objects.new('part', me); bpy.context.scene.collection.objects.link(o); return o


def _join(L, name):
    b = bmesh.new()
    for o in L: b.from_mesh(o.data)
    bmesh.ops.triangulate(b, faces=b.faces); b.normal_update(); bmesh.ops.delete(b, geom=hidden(b), context='FACES')
    me = L[0].data.copy(); b.to_mesh(me); b.free(); me.name = name; me.color_attributes.active_color = me.color_attributes['Color']
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob


GS = 2.2
FORE = Matrix.LocRotScale(Vector((4.6, -4.6, 2.2)), Euler((.27, -.24, -.3)), Vector((GS,) * 3))      # the front half: driven up on the rock, bow in the air
AFT = Matrix.LocRotScale(Vector((-3.4, 8.4, -2.6)), Euler((-.1, .4, .42)), Vector((GS,) * 3))       # the rest of her: slid back, and heeled the other way
_jag = lambda z: 1.1 * math.sin(z * 4.3) + .7 * math.sin(z * 9.1 + 1)


def wreck():
    """broken over the back of a rock, and still black. Her name is burned off; her lamp is not"""
    H = ships.galleonhull(); RG = ships.galleonrig(); SA_ = ships.galleonsails(); L = []
    front = lambda p: p.y > .6 + _jag(p.z); back = lambda p: p.y < -1.0 + _jag(p.z + 2)
    # (she faces +y in the model of the ship; here her bow is to -y: turned half round)
    T = Matrix.Rotation(math.pi, 4, 'Z')
    L += [_take(H, front, T @ FORE), _take(H, back, T @ AFT)]
    L.append(_take(RG, lambda p: p.y > 1.0 and not (p.y < 3.2 and p.z > 12), T @ FORE)); L.append(_take(RG, lambda p: p.y < -4.4, T @ AFT)); L.append(_take(RG, lambda p: -3.4 < p.y < -.9 and abs(p.x) < 1 and p.z < 7.0 + .8 * math.sin(p.x * 20), T @ AFT))
    L.append(_take(SA_, lambda p: p.y > 1.6, T @ FORE)); L.append(_take(SA_, lambda p: p.y < -5, T @ AFT))
    # the main mast went over the side and took its sail along
    over = Matrix.LocRotScale(Vector((8.0, 8.0, 1.6)), Euler((-.1, 1.32, .55)), Vector((GS,) * 3)) @ Matrix.Translation((0, 1.8, -7.0))
    L.append(_take(RG, lambda p: -3.4 < p.y < -.9 and p.z > 6.6 and abs(p.x) < 5, over)); L.append(_take(SA_, lambda p: -4 < p.y < 0 and p.z > 9, over))
    M = Model(1705)
    c = stone('#4c4b52', '#3b3a42', '#2c2b33')
    block(M, 1.0, -2.6, -6, 8.6, 9.6, 8.4, c, 8, .74, (.8, 0), .3, E2, (-.16, .22), jit=.14); block(M, -4.6, 7.0, -6, 6.6, 7.0, 6.2, c, 7, .7, (0, 0), 1.0, E2, (.1, -.1))
    for x, y, r, h, t in ((-8.4, -9.4, 5.4, 5.6, .5), (9.2, -11.8, 5.0, 2.6, 1.9), (-13.0, 6.2, 4.8, 3.4, 2.7), (10.4, 15.2, 5.6, 4.6, .9), (-6.4, 18.6, 4.2, 2.0, .1), (14.2, 1.4, 3.8, 1.5, 1.4)): crag(M, x, y, r, h, c, t)
    # her ribs, where she broke
    W = Gal_()
    for X, us in ((T @ FORE, (.44, .47)), (T @ AFT, (.55, .585, .62))):
        for u in us:
            for s in (-1, 1):
                P = [W.side(u, t, -.2) for t in (.02, .25, .5, .72, .95)]; P = [X @ Vector((s * max(.02, x), y, z)) for x, y, z in P]
                M.beam(P[:4 + (int(u * 100 + s) % 2)], .42, '#5a5049', n=4, up=(0, 1, 0), end=.26)
    # what she carried: chests on the rock; and someone who came to look, and hung a lamp
    for x, y, z, r in ((5.4, -9.0, 2.0, .5), (7.4, -8.6, 1.9, -.4), (-6.0, 4.4, 1.6, 1.1)):
        with M.at(x, y, z, rz=r, ry=.2, s=1.6): M.box(1.3, .9, .7, '#4d3a30', plane=.05); M.hull([(q, yy, zz) for q in (-.68, .68) for yy, zz in ((-.48, .36), (.48, .36), (-.4, .66), (.4, .66), (0, .8))], '#5c4638', plane=.05); M.box(.22, .98, .6, '#8f7436', plane=0)
    rod(M, (-7.2, -9.4, 4.4), (-6.9, -10.4, 9.6), .2, '#4a4038', n=5); rod(M, (-6.95, -10.3, 9.3), (-5.4, -11.0, 9.7), .13, '#4a4038', n=4); rod(M, (-5.4, -11.0, 9.7), (-5.4, -11.0, 9.0), .05, 'iron', n=3); lantern(M, -5.4, -11.0, 8.2, 2.6, '#bfe8d6')
    for a in range(4):
        with M.at(-5.4, -11.0, 8.2, rz=a * math.pi / 2): shine(M, [(-.34, -.46, -.48), (.34, -.46, -.48), (.34, -.46, .48), (-.34, -.46, .48)], '#bff5e0')
    for x, y, r in ((-4.4, -12.2, 1.6), (9.4, -7.4, 1.7), (-12.4, 2.6, 1.5), (13.2, 11.6, 1.5), (3.2, 11.0, 1.4)): M.chunk(x, y, .4, r, r * .8, .8, '#46513a', n=12, sq=.8)
    gull(M, 10.2, 15.2, 4.4, rz=1.2, s=2.0, c='#4a4a52', wing='#33333a', beak='#8a7a4a')
    # (the windows of her cabin)
    b_, s_, k_, y_ = W.st(1); y_ -= .1; X = T @ AFT
    for z, Q in ((s_ - 1.0, (1, 2)), (s_ - 2.35, (0, 2)), (s_ - 3.65, (3,))):
        for i in Q: x = (i - 1.5) * .84; GLOW.append(([X @ Vector((x + a, y_ - .2, z + c_)) for a, c_ in ((.27, -.36), (-.27, -.36), (-.27, .36), (.27, .36))], '#a8f0b8'))
    R = M.finish('rocks', shade=.55, reach=2.4, rays=64, wet=(-.1, 1), rise=(.84, 1.12), grad=[(-6, '#1f2026', .9), (.6, '#26272d', .6), (3.4, '#3b3a42', 0)])
    return _join(L + [R], 'wreck')


def Gal_(): return ships.Gal(18, 2, 2, 1)


def wreck_far():
    M = Model(1706); T = Matrix.Rotation(math.pi, 4, 'Z'); W = Gal_(); B = '#2c282b'
    for X, us in ((T @ FORE, (0, .1, .25, .46)), (T @ AFT, (.55, .7, .85, 1))):
        R = []
        for u in us:
            b, s, k, y = W.st(u); R.append([X @ Vector(p) for p in ((-b, y, s), (-b, y, (s + k) / 2), (0, y, k), (b, y, (s + k) / 2), (b, y, s))])
        M.loft(R, B)
    for X, P in ((T @ FORE, [(0, 3.9, 1.7), (.5, 3.4, 17.5)]), (T @ AFT, [(0, -1.8, 1.7), (0, -1.9, 7)]), (T @ AFT, [(0, -6.2, 4.6), (.4, -6.8, 15.2)])): M.beam([X @ Vector(p) for p in P], .9, B, n=4, end=.5)
    for X, Q in ((T @ FORE, [(-3.6, 4.2, 10.4), (3.6, 4.2, 10.6), (4, 4.6, 5.4), (-4, 4.6, 5.8)]), (T @ FORE, [(-2.2, 4.0, 15.6), (2.2, 4, 15.2), (3, 4.4, 11.4), (-3, 4.4, 11.6)]), (T @ AFT, [(.3, -6.8, 12.3), (.5, -10.7, 15), (.4, -12.1, 9.2), (.3, -6.8, 9.4)])): quads(M, [tuple(X @ Vector(p) for p in Q)], '#332e33', t=.2)
    c = stone('#4c4b52', '#3b3a42', '#2c2b33')
    for x, y, r, h, tp in ((1.4, -3.0, 9.4, 3.0, .5), (-7.6, -9.6, 5.6, 5.2, .42), (8.8, -11.6, 5.0, 2.4, .5), (-10.6, 5.8, 5.2, 2.2, .5), (9.8, 14.6, 5.2, 4.2, .4)): block(M, x, y, -3, 3 + h, r, r * .85, c, 5, tp, plane=0)
    return M.finish('f', shade=.4, reach=3, rays=16, wet=None, rise=(.86, 1.1))


# ================================================================== the Ember Sea: the Ember Arch
AK, AT, AD, AR = '#51454a', '#75645f', '#3b3237', '#7d4a3a'
AG = [(-7, '#241f23', .9), (.6, '#2c262a', .65), (4.5, AK, .1), (34, '#5d4d4c', .2)]
HOTS = ('#d8431a', '#ff7a2a', '#ffb24c')


AP = [(-17.4, 0, -4), (-16.6, 0, 6), (-15.8, 0, 13.5), (-14.4, 0, 20.5), (-11.0, 0, 26.4), (-5.8, 0, 29.9), (0, 0, 30.9), (5.8, 0, 29.9), (11.0, 0, 26.4), (14.4, 0, 20.5), (15.8, 0, 13.5), (16.6, 0, 6), (17.4, 0, -4)]
AW = [7.4, 6.0, 5.0, 4.5, 4.2, 3.7, 3.4, 3.7, 4.2, 4.5, 5.0, 6.0, 7.4]


def arch_(far=False):
    """two legs and a bridge of black rock, and it is not cold inside. The stones have moved apart, and the fire shows in the joints"""
    M = Model(1707); e = 0 if far else E2; c = lambda f, i: (AT if f.normal.z > .5 else AK if f.normal.z > -.1 else AD)
    # the fire inside: seen only between the stones
    r = M.rnd
    P = [Vector(p) for p in AP]
    def at(u):
        q = u * (len(P) - 1); i = min(int(q), len(P) - 2); f = q - i; d = (P[min(i + 2, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); return P[i].lerp(P[i + 1], f), AW[i] + (AW[i + 1] - AW[i]) * f, d
    U = [0, .13, .235, .315, .42, .475, .585, .655, .74, .8, .88, 1]
    for k, (a, b) in enumerate(zip(U, U[1:])):
        (p, w0, d0), (q, w1, d1) = at(a), at(b); g = .36 if 0 < k else 0; Q = []; o = Vector((r.uniform(-.5, .5), r.uniform(-.7, .7), 0)); tw = r.uniform(-.35, .35); big = (1.0, 1.06, .94, 1.08, .98, 1.1, .96, 1.05, .95, 1.04, 1.0)[k]
        for p_, w, d, s_, t in ((p, w0, d0, 1, 1.02), (p.lerp(q, .45), (w0 + w1) / 2, (d0 + d1).normalized(), 0, 1.16), (q, w1, d1, -1, 1.0)):
            u = d.cross(Vector((0, 1, 0))).normalized()
            for x, y in ((-1, -.62), (-.6, -1), (.66, -1), (1, -.55), (1, .7), (.5, 1), (-.7, 1), (-1, .5)):
                R = w * t * big * r.uniform(.9, 1.1); x, y = x * math.cos(tw) - y * math.sin(tw), x * math.sin(tw) + y * math.cos(tw); Q.append(p_ + o + d * (s_ * g + r.uniform(-.5, .5) * (s_ == 0)) + d * s_ * .28 * w * (x * .5) * (-1) ** k + u * x * R * .92 + Vector((0, 1, 0)) * y * R)
        M.hull(Q, c if k not in (3, 8) else (lambda f, i: AR if f.normal.z > .1 else '#5d3b34' if f.normal.z > -.3 else AD), plane=e)
    # horns along its back, teeth underneath
    for x, z, h, w, t in ((-13.4, 27.4, 5.4, 2.7, -.5), (-7.0, 32.6, 4.4, 2.3, -.24), (-1.8, 33.6, 7.0, 2.9, -.1), (5.0, 33.0, 3.6, 2.2, .16), (10.6, 30.4, 5.8, 2.6, .34)):
        with M.at(x, .3, z, ry=t): block(M, 0, 0, -1.6, h + 1.6, w, w * .9, c, 5, .2, (.7 * math.sin(x), .3), x, e * .8, (.6, 0), foot=1.05, belly=.78)
    for x, z, l in ((-6.4, 26.6, 4.4), (-1.2, 27.6, 3.0), (3.2, 27.4, 5.2), (8.0, 25.2, 3.0)):
        M.hull([(x + .95 * math.cos(TAU * j / 5), .8 * math.sin(TAU * j / 5), z + .8) for j in range(5)] + [(x + .2, 0, z - l), (x + .1, .2, z - l)], AD, plane=e * .5)
    # broken stone round the feet, and steps up to where somebody stood
    for s in (-1, 1):
        for x, y, rr, h, t in ((22.4, -2.4, 3.6, 3.4, .4), (19.8, 6.2, 3.8, 5.6, 1.0), (12.4, -7.4, 3.2, 1.6, .2), (21.6, -7.6, 2.5, .9, .7), (12.6, 6.6, 2.7, 2.6, 1.5)): crag(M, s * (x + 1.2), y * s, rr * 1.2, h, c, t + s, e, far=far)
    if far: return M.finish('arch', shade=.5, reach=2.5, rays=24, wet=(-.1, 1), rise=(.86, 1.12), grad=AG)
    with own(M):
        # the ledge with the ash on it: a boot, and a lantern that burned out
        M.hull([(-11.6 + 2.9 * math.cos(TAU * j / 8), -5.4 + 2.1 * math.sin(TAU * j / 8), z) for j in range(8) for z in (.2, 2.5)], '#8d8580', plane=.2)
        for x, y, sx, sy in ((-11.9, -5.9, .34, .5), (-11.9, -5.2, .27, .27)): M.chunk(x, y, 2.5, sx, sy, .06, '#4d4644', n=10, sq=1)
        with M.at(-10.5, -5.6, 2.85, rx=1.3, rz=.7): lantern(M, 0, 0, 0, 1.9, '#3a3436')
        # a spiral, as high as a man could reach with a ladder
    return M.finish('arch', shade=.56, reach=2.4, rays=80, wet=(-.1, 1), rise=(.84, 1.12), grad=AG)


def arch_glow():
    bpy.ops.wm.read_factory_settings(use_empty=True); M = Model(1708); R = []; P = [Vector(p) for p in AP]
    for i, p in enumerate(P):
        if i in (0, 12): continue      # (inside the feet nobody sees it)
        d = (P[min(i + 1, 12)] - P[max(i - 1, 0)]).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); R.append([p + u * math.cos(TAU * j / 9) * AW[i] * (.62 if i in (1, 11) else .84) + Vector((0, 1, 0)) * math.sin(TAU * j / 9) * AW[i] * (.62 if i in (1, 11) else .84) for j in range(9)])
    M.loft(R, lambda i, j: HOTS[(i * 2 + j) % 3], caps=False)
    return M.finish('glow', shade=0, rays=8, wet=None, rise=(1, 1), hide=False)


# ================================================================== the Sleeping Sea: the Giant's Ribs
RB, RBL, RBD = '#e3d6c4', '#f0e6d6', '#c4b3ae'
RG_ = [(-6, '#8d7f94', .8), (.6, '#a898a4', .55), (3.4, RB, .1), (18, RBL, .1)]
BACK = [(3.4, -29, 6.6), (2.0, -24.5, 8.8), (-.6, -17, 11.4), (-2.6, -7, 13.0), (-2.4, 3, 12.6), (.4, 12.5, 10.8), (5.2, 21, 7.8), (11.2, 28, 4.4), (17.2, 33.4, 1.4), (22.6, 38.4, -1.0), (25.6, 44.4, -.4), (24.6, 50.2, 2.6), (20.6, 53.6, 4.4)]


def _spine(m=240):
    """the backbone as one line that bends the way a sleeping animal does: [(place, along it, to its right, up)], evenly"""
    V = [Vector(p) for p in BACK]; P = []
    for i in range(len(V) - 1):
        a, b, c, d = V[max(i - 1, 0)], V[i], V[i + 1], V[min(i + 2, len(V) - 1)]
        for q in range(20): t = q / 20; P.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    P.append(V[-1]); L = [0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + (b - a).length)
    def at(s):
        i = max(0, min(len(P) - 2, next((k for k, l in enumerate(L) if l > s), len(P)) - 1)); t = min(1, (s - L[i]) / max(1e-6, L[i + 1] - L[i])); d = (P[min(i + 2, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); r = d.cross(Vector((0, 0, 1))).normalized(); return P[i].lerp(P[i + 1], t), d, -r if r.x < 0 else r
    return at, L[-1]


def ribs(far=False):
    """something this big once swam here. It curled up to sleep, chin on the sand, and the tail still comes out of the water"""
    M = Model(1709); e = 0 if far else E2 * .7; at, LEN = _spine(); n = 10; TOP = {}
    S0 = [5.2 + 4.35 * k + .5 * math.sin(k * 2.1) for k in range(n)]
    W_ = (7.4, 10.2, 12.0, 12.8, 12.7, 11.8, 10.2, 8.2, 6.0, 4.0); TH = (2.35, 2.62, 2.7, 2.72, 2.7, 2.62, 2.45, 2.2, 1.85, 1.5)
    for k in range(n):
        p, d, r = at(S0[k]); up = r.cross(d).normalized(); up = up if up.z > 0 else -up; roll = -.1 + .05 * math.sin(k * 1.7); K_ = 6 if far else 11; m = 5 if far else 7
        for s in (-1, 1):
            brk = (k == 3 and s > 0) or (k == 6 and s < 0); R = []; th = TH[k] * (1 + .05 * math.sin(k * 3.3 + s)); th = th * .5 if brk else th; w = W_[k] * (1 + .04 * math.sin(k * 2.7 + s * 2)); dz = (p.z + 3.4) if k < 7 else w * 1.25; P = []
            for i in range(K_):
                a = th * i / (K_ - 1); x = w * math.sin(min(a, 2.9)) ** .86 * (1 + .1 * math.sin(a)); z = -dz * (1 - math.cos(a)) / 1.92; y = .5 * a + .62 * a * a * (.75 + .12 * k / 4)
                x, z = x * s * math.cos(roll) + z * math.sin(roll), z * math.cos(roll) - x * s * math.sin(roll); P.append(p + r * x + Vector((0, 0, 1)) * (z + .7 * math.sin(min(a * 2, math.pi))) + d * y)
            for i, q in enumerate(P):
                t = i / (K_ - 1); f = (P[min(i + 1, K_ - 1)] - P[max(i - 1, 0)]).normalized(); u = (d - f * d.dot(f)).normalized(); v = f.cross(u)
                g = (1.0 + .3 * math.sin(math.pi * min(1, t * 1.6))) * (1 - .62 * t ** 1.5) * (.72 + .028 * w) if not brk else 1.05 + .15 * math.sin(math.pi * t)
                R.append([q + (u * math.cos(TAU * (j + .5) / m) * 1.3 + v * math.sin(TAU * (j + .5) / m) * .78) * g for j in range(m)])
            if brk and not far: R[-1] = [q + f * (.9 if j % 2 else -.7) for j, q in enumerate(R[-1])]
            TOP[k, s] = P; M.loft(R, RB if k % 2 else RBL)
            if brk:      # the rest of it lies in the sand
                q = p + r * s * w * .72; q.z = 1.0; M.beam([q + d * 2.2, q + d * -.4 + r * s * .9 + Vector((0, 0, .9)), q - d * 3.2 + r * s * .6 + Vector((0, 0, .5)), q - d * 5.4 - r * s * .8 - Vector((0, 0, .5))], 1.0, RBD, n=m, end=.45)
    # one bone after another, small in the neck, big at the shoulders, small again to the tip of the tail; each a little turned on the last
    s, k = .6, 0
    while s < LEN - .4:
        p, d, r = at(s); up = r.cross(d).normalized(); up = up if up.z > 0 else -up; t = s / LEN; g = (.72 + .5 * math.sin(math.pi * min(1, t * 1.75)) ** .8) * (1 - .55 * max(0, t - .5) / .5); l = 1.42 * g + .32
        tw = .16 * math.sin(k * 2.3); u, v = r * math.cos(tw) + up * math.sin(tw), up * math.cos(tw) - r * math.sin(tw)
        M.hull([p + d * y * l + (u * math.cos(TAU * j / 7) + v * math.sin(TAU * j / 7)) * g * q for y, q in ((-.72, 1.32), (0, 1.02), (.72, 1.32)) for j in range(7)], RBL if k % 2 else RB, plane=e)
        h = (1.5 + 2.7 * math.exp(-((t - .27) / .13) ** 2)) * g * (1 if t < .8 else 0)
        if h > .5: M.hull([p + v * z + d * y + u * x for z, y, w in ((g * .8, -.62 * l, .42), (g * .8, .5 * l, .42), (g + h * .6, .35 * l, .32), (g + h, .75 * l + h * .3, .24), (g + h * .96, .15 * l + h * .3, .24)) for x in (-w * g, w * g)], RB, plane=e * .6)
        if s > S0[-1] and t < .86 and not far:
            for q in (-1, 1): M.hull([p + u * q * g * x + d * y + v * z for x, y, z in ((.7, -.5, .3), (.7, .5, .3), (.7, 0, -.4), (2.1, .5, -.1), (2.0, .95, -.1), (2.1, .7, .15))], RBD)
        s += 2 * l * .74 + .34; k += 1
    # the arms: folded under it and fallen open, five fingers in the shallows
    for s, k0, A in ((-1, 1, [(-8.6, -21.5, 6.6), (-14.4, -17.6, 3.1), (-18.6, -21.6, 1.1)]), (1, 1, [(9.4, -19.5, 6.4), (14.6, -14.2, 3.0), (19.0, -16.4, 1.0)])):
        A = [Vector(q) for q in A]
        for a, b, w in ((A[0], A[1], 1.25), (A[1], A[2] + Vector((0, .55, .2)), .82), (A[1] + Vector((s * .4, -.7, 0)), A[2] + Vector((0, -.6, .1)), .7)):
            f = (b - a); M.loft([[a + f * t + (f.normalized().cross(Vector((0, 0, 1))).normalized() * math.cos(TAU * j / 6) + Vector((0, 0, 1)) * math.sin(TAU * j / 6)) * w * q for j in range(6)] for t, q in ((-.03, .8), (.06, 1.25), (.22, .84), (.55, .72), (.82, .86), (.97, 1.15), (1.03, .7))], RBL, 1.0)
        o = (A[2] - A[1]).normalized(); o.z = 0; o.normalize(); a0 = math.atan2(o.y, o.x)
        for i in range(5):
            a = a0 + (i - 2) * .27 + s * -.12; f = Vector((math.cos(a), math.sin(a), 0)); L = (3.6, 5.4, 6.2, 5.8, 4.4)[i]; q = A[2] + f * .9; q.z = 1.0
            for j in range(2 if far else 3): b = q + f * L * (.42 - .07 * j) + Vector((0, 0, (.35, -.5, -.75)[j])); M.beam([q, q.lerp(b, .5) + Vector((0, 0, .16)), b], .5 - .09 * j, (RBL, RB)[j % 2], n=5, end=.4 - .08 * j); q = b + f * .22
    # the skull: turned a little on its cheek, the mouth fallen open in its sleep
    p, d, r = at(0)
    with M.at(p.x + .8, p.y - 3.2, p.z - .9, rx=.1, ry=.17, rz=.24, s=1.02):
        S = Skin(1.5); S.ball(0, 1.6, 1.5, 5.2, 5.2, 4.7); S.ball(0, -2.6, 2.2, 3.9, 3.8, 2.6); S.limb([(0, -2, .8, 3.7), (0, -7.2, -.9, 2.45), (0, -12.4, -2.4, 1.7), (0, -14.8, -3.2, 1.15)], flat=((0, 0, 1), 1.15)); S.ball(3.5, -1.8, 2.9, 2.2, 2.8, 1.6, rot=(0, .3, 0)); S.limb([(4.4, -4.2, -.9, 1.0), (5.0, -.6, -1.5, 1.05), (4.4, 3.2, -.9, 1.2)], k=1.0)
        S.ball(4.5, -2.3, .8, 2.0, 2.0, 1.7, k=.6, cut=True); S.limb([(1.0, -9.4, 1.4, .55), (.95, -12.6, -.3, .75)], k=.4, cut=True); S.ball(4.6, 1.6, .7, 1.5, 2.0, 1.0, k=.6, cut=True)
        S.ball(0, 4.8, -3.4, 3.2, 3.2, 2.4, k=.8, cut=True)
        S.put(M, 260 if far else 1300, RBL, [(RBD, lambda q: -1.8 - q[:, 2] - .12 * q[:, 1])], res=80)
        for s in (-1, 1):
            M.chunk(s * 3.5, -1.4, 1.0, 1.4, 1.6, 1.35, '#5d5064', n=14, sq=1)
            J = [(s * 4.7, 3.0, -1.6), (s * 5.0, .9, -4.2), (s * 4.3, -3.2, -6.0), (s * 3.0, -8.0, -6.7), (s * 1.4, -12.2, -6.3), (s * .3, -14.0, -5.6)]; bent(M, J, 1.25, RB, 6 if not far else 4, .7)
            for q in range(0, 8):
                if (q, s) == (3, 1): continue      # (one is missing: somebody has it on a string)
                y = -4.0 - 1.28 * q; w = 3.05 - .25 * q; z = -1.7 - .13 * q - .02 * q * q; l = 1.75 + .5 * math.sin(q * 1.9 + 1); M.hull([(s * (w + a), y + b, z) for a in (-.36, .36) for b in (-.44, .44)] + [(s * w * .96, y + .55, z - l)], '#f6efe0')
            if not far:
                for q in range(5): y = -4.6 - 1.7 * q; w = 3.75 - .52 * q; z = -6.0 - .1 * q; M.hull([(s * (w + a), y + b, z) for a in (-.3, .3) for b in (-.36, .36)] + [(s * w, y + .3, z + 1.35)], '#f6efe0')
    # the sand that came to lie against it, soft as a pillow
    for x, y, rx, ry, h in ((-1, -7, 10.4, 17, 1.4), (2.6, 10, 8.2, 12, .9), (1.0, -21, 7.6, 8, .8)): M.loft([[(x + rx * q * (1 + .07 * math.sin(3 * a + x)) * math.cos(a), y + ry * q * (1 + .07 * math.sin(3 * a + x)) * math.sin(a), z * h) for a in [TAU * j / (9 if far else 18) for j in range(9 if far else 18)]] for z, q in ((-2.6, 1.3), (-.1, 1.08), (.5, .86), (.86, .55), (1.0, .2))], lambda i, j: '#ead7c0')
    if far: return M.finish('ribs', shade=.45, reach=2.5, rays=24, wet=(-.1, .8), rise=(.9, 1.08), grad=RG_)
    with own(M):
        MO, BLO = ('#93a976', '#a9bc86'), ('#e6a2b7', '#cdaed3', '#f0c6c4')
        for x, y, q, c in ((3.0, -12, 1.5, MO[0]), (-5.4, -4, 1.8, MO[1]), (5.0, 3, 1.3, MO[0]), (-1.0, 13, 1.5, MO[1]), (3.4, 18, 1.1, MO[0]), (-6.0, -15, 1.2, MO[0])): M.chunk(x, y, 1.35, q, q * .9, .7 * q, c, n=13, sq=.95)
        for k in range(11): a = k * 2.4; x, y = 6.2 * math.cos(a) * (.4 + .06 * k), -5 + 12 * math.sin(a) * (.4 + .06 * k); M.chunk(x, y, 1.75, .42, .42, .36, BLO[k % 3], n=9, sq=1)
        for s, q in ((44, 1.5), (31.5, 1.9), (19, 1.6)): p = at(s)[0]; M.chunk(p.x, p.y, p.z + 1.1, q, q * 1.1, .75, MO[0], n=13, sq=.95); M.chunk(p.x + .5, p.y - .6, p.z + 1.75, .5, .5, .42, BLO[0], n=9, sq=1)
        # the hammock between two ribs, somebody's hat still in it, and what he cut in a board
        a, b = TOP[4, -1][5], TOP[3, -1][5]; R = []; io = Vector((1, .1, 0))
        for i in range(9):
            t = i / 8; c = a.lerp(b, .06 + .88 * t); g = math.sin(math.pi * t) ** .7; c.z -= 2.2 * math.sin(math.pi * (.06 + .88 * t)); c += io * 1.2 * math.sin(math.pi * t); R.append([(c.x + x * g, c.y, c.z + z * g) for x, z in ((-1.5, .75), (-.8, .05), (0, -.2), (.8, .05), (1.5, .75), (.8, -.1), (0, -.36), (-.8, -.1))])
        M.loft(R, lambda i, j: '#d98a94' if i % 2 else '#f2e6d4')
        for q, p in ((a, R[0]), (b, R[-1])): rod(M, q, Vector(p[2]), .1, 'rope', n=4); 
        c = Vector(R[4][2])
        with M.at(c.x + .1, c.y + .3, c.z + .45, rx=.3): M.turned([(-.05, .95), (.08, .92), (.1, .5), (.55, .42), (.62, .2)], 9, '#d9b36c')
        with M.at(-10.4, -14.6, 0, ry=.09): 
            rod(M, (0, 0, -1), (0, 0, 4.4), .18, 'wood', n=5)
            with M.at(-.05, -.2, 3.7, ry=.05, rz=-.5): M.box(3.0, .24, 1.3, 'woodL', plane=.06); [rod(M, (-w / 2, -.14, z), (w / 2, -.14, z), .06, 'dark', n=3) for w, z in ((2.2, .3), (1.7, 0), (2.0, -.3))]
        q = M.touch((3.8, -31.5, 40), (0, 0, -1)); gull(M, q.x, q.y, q.z - .1, rz=.6, s=2.4)
        p = at(LEN - .8)[0]; gull(M, p.x, p.y, p.z + .7, rz=2.2, s=2.0)
    return M.finish('ribs', shade=.5, reach=2.6, rays=72, wet=(-.1, .8), rise=(.88, 1.08), grad=RG_)


# ================================================================== the Frozen Reach: the Frozen Ship
WX = dict(x=-5.9, y=-9.2, z=4.4, rx=-.2, ry=.22, rz=-.62)
FD, FE = Vector((-.581, -.814, 0)), Vector((.814, -.581, 0))      # (where the wave was going, and along its crest: to the front right)
# a breaker, cut across: up its back, over the crest, down the lip and into the hollow of it; and what it is at its two ends: only a hill of water
CURL = [(-16.8, -7), (-14.6, 1.5), (-11.6, 9), (-7.4, 16.4), (-2.2, 22.2), (3.2, 25.4), (8.4, 25.2), (12.2, 22.2), (13.6, 18.4), (11.2, 20.4), (7.4, 21.4), (3.6, 19.8), (.6, 16), (-1.0, 11), (-.6, 6), (2.6, 2.4), (8.4, 1.0), (12, -7)]
HILL = [(-15, -7), (-13, -.5), (-10.4, 2.2), (-7.8, 4.4), (-5.4, 6.4), (-3.4, 7.9), (-1.6, 8.8), (-.2, 8.8), (.6, 7.8), (.8, 7.0), (1.0, 6.1), (1.5, 5.1), (2.2, 4.1), (3.2, 3.1), (4.6, 2.1), (6.4, 1.2), (8.6, .3), (10, -7)]
CRE = [(-19.5, -.16, 0), (-15.5, .16, -1.5), (-11.4, .5, 0), (-7.4, .82, .8), (-3.4, 1.0, 0), (.8, 1.05, 1.4), (4.8, .93, .2), (8.8, .7, 1.2), (12.6, .4, -.6), (16.4, .12, .6), (19.5, -.2, 0)]


def _wave(i, j):
    x, c, sh = CRE[i]; q = max(0, c); (a, z), (b, y) = HILL[j], CURL[j]; s_, h = a + (b - a) * q, z + (y - z) * q
    if c < 0 and h > -7: h = h * (1 + 3 * c) - 1
    return Vector((4.4, 6.2, 0)) + FE * (x + .8 * math.sin(j * 1.9 + i)) + FD * (s_ + sh + .5 * math.sin(j * 2.6 + i * 1.7)) + Vector((0, 0, h + (.45 * math.sin(i * 2.2 + j * 1.3) if h > -6 else 0))) - FD * (1.1 * (i % 2) * q if 1 <= j <= 4 else 0)


def frozen(far=False):
    """a wave stood up behind her, and in that breath everything froze: the breaker with its claws out, the splash at her bow, the wind in her sails"""
    M = Model(1710); c = icec(24); e = 0 if far else .55; m = len(CURL); rows = range(0, len(CRE), 2) if far else range(len(CRE))
    def wc(f, i):
        n, z = f.normal, f.calc_center_median(); k = (z - Vector((4.4, 6.2, 0))).dot(FD)
        if n.z > .55 and z.z > 3: return SNOW
        if n.dot(FD) > .05 and k > -3 and z.z > 2 or n.z < -.1: return ('#8fcfe4', '#7cc3dc', '#a2d8e8')[i % 3]
        return (PALE, '#b9dfeb', '#d6edf3')[i % 3]
    M.loft([[_wave(i, j) for j in range(m)] for i in rows], wc, facet=True, plane=0 if far else .5, crisp=.35)
    # its claws, and the drops that never came down
    for i in range(1 if far else 0, 27, 3 if far else 1):
        u = 2.0 + 6.4 * i / 26; k = int(u); t = u - k; p = _wave(k, 8).lerp(_wave(k + 1, 8), t); q = _wave(k, 7).lerp(_wave(k + 1, 7), t); g = max(.25, CRE[k][1] + (CRE[k + 1][1] - CRE[k][1]) * t); l = (1.8 + 2.6 * ((i * .618) % 1)) * g; w = .62 * (.7 + .5 * ((i * .37) % 1)) * (1.7 if far else 1)
        o = p.lerp(q, .2); M.hull([o + FE * a * w + FD * b * w * .8 + Vector((0, 0, h)) for a, b, h in ((-1, -.6, .5), (1, -.6, .5), (0, 1, .7), (-.7, -.4, -.5), (.7, -.4, -.5), (0, .7, -.4))] + [o + FE * w * a * .25 + FD * (l * .34 - (.25 * l if l > 2.6 else 0)) + Vector((0, 0, -l * .78)) for a in (-1, 1)] + [o + FD * l * .16 + Vector((0, 0, -l))], (ICE, PALE, '#8fcfe4')[i % 3])
        if not far and i % 2 == 0:      # spray, flung off the crest
            r = _wave(k, 6).lerp(_wave(k + 1, 6), t); z = 1.1 + 2.0 * ((i * .73) % 1); M.hull([r + FE * a * .5 + FD * b * .5 + Vector((0, 0, -.5)) for a, b in ((-1, -1), (1, -1), (0, 1.2))] + [r + FD * (.9 + z * .5) + FE * .3 * math.sin(i) + Vector((0, 0, z * g))], (SNOW, PALE)[i // 2 % 2])
    # the water she was riding, heaped up under her; low ridges run out of it
    def swell(q, z, t): return [Vector((-5.6, -8.2, 0)) + FD * (14.6 * q * math.cos(a) * (1 + .07 * math.sin(3 * a + t))) + FE * (12.4 * q * math.sin(a) * (1 + .08 * math.sin(4 * a + t))) + Vector((0, 0, z * (1 + .3 * math.cos(a)) + (.35 * math.sin(3 * a + t * 2) if z > 0 else 0))) for a in [TAU * (j + .5 * (t % 2)) / (9 if far else 15) for j in range(9 if far else 15)]]
    M.loft([swell(1.05, -7, 0), swell(1.06, .3, 0), swell(.9, 1.7, 1), swell(.66, 3.0, 2), swell(.4, 3.7, 3)], wc, facet=True, plane=0 if far else .4, crisp=.4)
    # the splash her bow threw up, both ways, like wings
    bow = Vector((-5.9, -9.2, 0)) + FD * 9.4
    for s in (-1, 1):
        for i in range(3 if far else 7):
            t = i / (2 if far else 6); p = bow - FD * (1 + 7.6 * t) + FE * s * (1.6 + 3.4 * t); h = 5.6 - 3.0 * t + 1.3 * math.sin(i * 2.4); o = (FE * s * .9 + FD * (.5 - .5 * t)); w = 1.55 + .3 * math.sin(i * 1.9) + (.5 if far else 0)
            M.hull([p + FD * a * w + FE * b * w * .6 + Vector((0, 0, z)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)) for z in (.4,)] + [p + o * h * .28 + FD * a * w * .72 + FE * b * w * .4 + Vector((0, 0, h * .5)) for a in (-1, 1) for b in (-1, 1)] + [p + o * h * .8 + FD * w * a * .26 + Vector((0, 0, h + .5)) for a in (-1, 1)], (PALE, '#a2d8e8', SNOW)[i % 3], plane=e * .5)
    if not far:
        for x, y, r, h, t in ((-20.6, -5.6, 3.6, 2.2, .4), (-6.6, -24.6, 3.2, 1.5, 1.9), (18.6, -9.2, 3.6, 2.4, .2), (8.4, -18.6, 2.8, 1.1, .9)): block(M, x, y, -5, 5 + h, r, r * .84, c, 6, .8, (0, 0), t, e * .8, (.22 * math.cos(t), .2 * math.sin(t)), jit=.12)
    with M.at(**WX, s=3.0), thing(M):
        # her bow is to -y here (a Hull looks to +y)
        with M.at(rz=math.pi):
            H = Hull(6.9, 1.28, 1.02, .8, bow=.62, stern=.34, deck=.5)
            if far: H.build(M, top='#9a5a42', mid='#8a4f3c', low='#5a4640', stripe='#e6ddca', N=5, D=2, ribs=False, lap=0)
            else:
                H.build(M, top='#a4583c', mid='#944d36', low='#5e4238', stripe='#efe4cc', N=14, cap='gold'); 
                M.beam([(0, 3.3, 1.72), (0, 5.3, 2.3)], .11, 'woodM', n=6, end=.07)
                with M.at(0, -1.0, .78): M.box(1.5, 1.3, .62, 'wood', plane=.04); 
                with M.at(0, -1.0, 1.13): M.box(1.75, 1.5, .1, '#e9f2f4', plane=.03)
                # the carved one that looks ahead
                with M.at(0, 3.86, 2.02, s=1.25): M.chunk(0, 0, 0, .15, .24, .17, '#a65b38', n=14, sq=1); M.chunk(0, .2, .16, .12, .13, .12, '#8f4d31', n=12, sq=1); M.hull([(x, .3, z) for x in (-.04, .04) for z in (.13, .19)] + [(0, .45, .15)], 'gold'); M.hull([(x, y, z) for x in (-.05, .05) for y, z in ((-.18, .05), (-.42, .34), (-.34, .4), (-.12, .12))], '#8f4d31'); M.beam([(0, -.05, -.4), (0, 0, -.1)], .09, 'dark', n=4)
                # a wren on both her bows
                for s in (-1, 1):
                    x, y, z = H.side(.24, .74, .03); d = (Vector(H.side(.3, .74)) - Vector(H.side(.18, .74))).normalized(); a = math.atan2(-d.x, -d.y) if s > 0 else math.atan2(d.x, -d.y)
                    with M.at(s * x, y, z, rz=(math.pi / 2 - .32) * s):
                        poly(M, [(.44 * math.cos(TAU * k / 12), .27 * math.sin(TAU * k / 12)) for k in range(12)], -.03, .04, '#efe2c6'); f = -s
                        for P, y0 in (([(-.5, 0), (-.3, -.32), (.12, -.42), (.5, -.24), (.62, .12), (.4, .38), (0, .32)], .07), ([(-.3, .04), (-.46, -.12), (-.95, .52), (-.74, .7)], .065), ([(.3, .24), (.45, .56), (.78, .54), (1.12, .3), (.6, .0)], .075)): Q = [(p * .3 * f, q * .3) for p, q in P]; poly(M, Q if f > 0 else Q[::-1], -y0, 0, '#8a4a30')
            M.beam([(0, .5, .4), (0, .42, 4.0), (.04, .3, 8.6)], .16, 'woodM', n=4 if far else 8, end=.1); M.chunk(.04, .3, 8.7, .16, .16, .14, 'gold', n=9, sq=1)
            M.beam([(0, .3, 2.0), (1.0, -3.4, 2.3)], .1, 'woodM', n=5); M.beam([(.05, .25, 6.6), (.95, -2.0, 8.2)], .09, 'woodM', n=5)
            CL = lambda i, j: ('#e9e0cc', '#dfd6c3', '#eee7d6')[j % 3]
            sail(M, (.05, .2, 6.55), (.93, -1.95, 8.08), (1.02, -3.3, 2.45), (.02, .2, 2.15), (1.35, .35, 0), 3 if far else 7, 3 if far else 7, CL, t=.045, edge=0)
            if not far:
                with M.at(1.9, -1.1, 5.4, ry=.04): quads(M, [((0, -.35, -.35), (0, .35, -.3), (.02, .3, .35), (.02, -.35, .3))], '#c0432f', t=.06)
            sail(M, (.05, .55, 7.6), (.05, .52, 7.3), (.75, .7, 2.1), (.02, 5.1, 2.35), (1.25, .3, .1), 3 if far else 6, 3 if far else 6, CL, t=.045, edge=0)
            if not far:
                M.beam([(.05, .4, 8.3), (0, 5.2, 2.3)], .03, 'ropeD', n=3)
                for s in (-1, 1):
                    for q in (.0, .5): M.beam([(s * 1.25, .5 - q, 1.05), (.03, .36, 6.7)], .03, 'ropeD', n=3)
                # ice on everything that has an edge
                for y in (-3.1, -2.4, -1.6, -.9, -.1): M.hull([(.1 + .1 * abs(y) + x, y + q, 2.12) for x in (-.07, .07) for q in (-.1, .1)] + [(.1 + .1 * abs(y), y, 1.75 - .28 * (abs(y * 7) % 2))], ICE)
                for k in range(7):
                    u = .06 + .09 * k
                    for s in (-1, 1): x, y, z = H.side(u, .97, .12); M.hull([(s * x + a, y + b, z) for a in (-.07, .07) for b in (-.11, .11)] + [(s * x, y, z - .3 - .32 * ((k * .618 + .3 * s) % 1))], ICE)
                for y, z, l in ((4.9, 2.2, .7), (4.2, 1.98, .5), (3.7, 1.8, .85)): M.hull([(a, y + b, z) for a in (-.06, .06) for b in (-.08, .08)] + [(0, y, z - l)], ICE)
                for (y0, y1, w) in ((-3.2, -1.9, .95), (1.2, 2.6, .78)): M.hull([(x * w, y, H.deck + z) for x in (-1, 1) for y, z in ((y0, 0), (y1, 0), (y0 + .25, .34), (y1 - .3, .28))], SNOW, plane=.05)
                lantern(M, 0, -3.55, 1.95, .9, '#dfeef0')
    if far: return M.finish('frozen', shade=.4, reach=4, rays=24, wet=None, rise=(.92, 1.06), grad=[(-6, '#3d87ab', .95), (.6, '#5aa8c6', .8), (13, '#9fdbee', .55), (24, '#c4eaf4', .3), (33, SNOW, 0)])
    with thing(M), M.at(-20.6, -5.9, 2.2, rz=2.4, s=1.7):      # one who has been waiting a long time
        M.loft([[(x, w * math.cos(TAU * (j + .5) / 8), z + h * math.sin(TAU * (j + .5) / 8)) for j in range(8)] for x, z, w, h in ((-1.3, .12, .12, .07), (-.9, .22, .26, .19), (-.3, .38, .46, .36), (.3, .52, .48, .42), (.66, .86, .34, .32), (.84, 1.16, .27, .25), (1.1, 1.24, .2, .18), (1.24, 1.22, .1, .1))], lambda i, j: '#b3b4ac' if 4 <= j <= 6 else '#5f6a74')
    return M.finish('frozen', shade=.46, reach=3.6, rays=80, wet=None, rise=(.9, 1.06), grad=[(-6, '#3d87ab', .95), (.6, '#5aa8c6', .8), (13, '#9fdbee', .45), (22, '#c4eaf4', .15), (28, SNOW, 0)])


def frozen_glass():
    """the water that was falling from the lip onto her stern: a sheet of clear ice, a mesh of its own, you see through it"""
    M = Model(1711); R = []
    for k in range(9):
        u = 2.6 + 5.0 * k / 8; i = int(u); p = _wave(i, 9).lerp(_wave(i + 1, 9), u - i); g = 9.6 + 4.2 * math.sin(k * 1.8 + 1) * (1 if k not in (0, 8) else .3); g = min(g, p.z - 2)
        R.append([p + FD * (o + b * .3) + Vector((0, 0, -z * g + .8)) for b in (1, -1) for z, o in (((0, 0), (.35, 1.0), (.7, 1.5), (1, 1.7)) if b > 0 else ((1, 1.7), (.7, 1.5), (.35, 1.0), (0, 0)))])
    M.loft(R, lambda f, i: ('#e8f7fb', '#a8dcec', '#c4eaf4')[i % 3], facet=True)
    return M.finish('glass', shade=.1, rays=8, wet=None, rise=(.95, 1.05))


MODELS = {'won hand': ('big', hand, 0), 'won hand glow': ('big', glow(hand), 0), 'won spire': ('big', spire, 0), 'won spire glow': ('big', glow(spire), 0), 'won saint': ('big', saint, 0), 'won saint glow': ('big', glow(saint), 0), 'won saintbell': ('big', saintbell, 0),
          'won wreck': ('big', wreck, 0), 'won wreck glow': ('big', glow(wreck), 0), 'won arch': ('big', arch_, 0), 'won arch glow': ('big', arch_glow, 0), 'won ribs': ('big', ribs, 0), 'won frozen': ('big', frozen, 0), 'won frozen glass': ('big', frozen_glass, 0)}
FARS = {'won hand': lambda: hand(True), 'won spire': lambda: spire(True), 'won saint': lambda: saint(True), 'won wreck': wreck_far, 'won arch': lambda: arch_(True), 'won ribs': lambda: ribs(True), 'won frozen': lambda: frozen(True)}
LEVELS = {k: (-1.2, 0, 1.2) if k in ('won hand', 'won spire', 'won saint', 'won wreck') else None for k in MODELS}
