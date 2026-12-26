"""Stage 3, boats and ships. One hull, one sail, one sailor; every ship her own outline.
The bow is +y (the game's -z), the water z = 0. '@1' hull, '@2' sail, '@3' stripe, '@4' pennant: the game's own colours (bakedShip)."""
from kit import *
from small_things import rod, coil, pennant

SKIN = '#e0aa82'
BIG = 1.28   # everybody a size too big for the boat: the captain is too


class Hull:
    """st(u): half beam, sheer, keel, y, for u from bow (0) to stern (1). Lofted as one skin: side, rail, inside, deck"""
    def __init__(self, L, b, free, deep, bow=.6, stern=.22, full=.62, taper=.24, y0=None, deck=.42, tuck=.55):
        self.__dict__.update(L=L, b=b, free=free, deep=deep, bow=bow, stern=stern, full=full, taper=taper, y0=L / 2 if y0 is None else y0, deck=deck, tuck=tuck)

    def st(self, u):
        w = math.sin(math.pi / 2 * min(1, (u + .02) / .5)) ** self.full if u < .48 else 1 - self.taper * ((u - .48) / .52) ** 1.8
        s = self.free + self.bow * (1 - u) ** 2.4 + self.stern * u ** 3
        k = -self.deep + (self.deep + .25) * max(0, 1 - u / .22) ** 2.2 + self.tuck * self.deep * max(0, (u - .7) / .3) ** 1.6
        return self.b * w, s, k, self.y0 - self.L * u

    def side(self, u, t, out=0):
        """a point on the skin: t 0 the keel, 1 the rail"""
        b, s, k, y = self.st(u)
        T = [(0, .05, 0), (.3, .62, .16), (.55, .9, .42), (.78, 1, .72), (1, 1.03, 1)]
        for (a, x0, z0), (c, x1, z1) in zip(T, T[1:]):
            if t <= c:
                q = (t - a) / (c - a)
                return (b * (x0 + (x1 - x0) * q) + out, y + .3 * (1 - u) ** 6 * t, k + (s - k) * (z0 + (z1 - z0) * q))
        return (b * 1.03 + out, y, s)

    def build(self, M, top='@1', mid='@1:.88', low='#6a3428', stripe='@3', rail='dark', deckc=('wood', 'woodL'), inner='woodM', N=10, rw=.13, thick=.14, lap=0, wale=.085, u1=1.0, us=None, D=5, side=None):
        R = []
        lv = [(0, 0), (.3, 0), (.55, 0), (.68, 0), (.79, 0), (1, 0)]     # (flush: every little ledge throws saw teeth of shade)
        us = us or [u1 * i / N for i in range(N + 1)]
        for i, u in enumerate(us):
            P = [self.side(u, t, o * min(1, u * 6)) for t, o in lv]
            b, s, k, y = self.st(u)
            yy = P[-1][1]
            dk = min(self.deck(u) if callable(self.deck) else self.deck, s - .12); w = max(.02, b - thick)
            q = max(.1, min(1, (dk - k) / (s - k))); wd = max(.015, self.side(u, q)[0] - thick)
            ring = [(-x, yy_, z) for x, yy_, z in P[::-1]] + P[1:]
            ring += [(w, yy, s), (wd, y, dk)] + [(wd * (1 - 2 * (j + 1) / D), y, dk) for j in range(D - 1)] + [(-wd, y, dk), (-w, yy, s)]
            R.append(ring)
        n = len(lv)
        side = side or [stripe, top, top, low, low]     # from the rail down
        def col(i, j):
            if j < n - 1: return side[j]
            if j < 2 * (n - 1): return side[2 * (n - 1) - 1 - j]
            j -= 2 * (n - 1)
            if j in (0, D + 3): return rail
            if j in (1, D + 2): return inner
            return deckc[(j - 2) % 2]
        M.loft(R, col)
        for s in (-1, 1):   # the rail: a fat plank on top
            Q = []
            for i, u in enumerate(us):
                x, y, z = self.side(u, 1); k = .6 if i == 0 else 1
                Q.append([(s * (x + a * rw * k), y, z + c * rw) for a, c in ((.9, -.5), (.9, .5), (-1.1, .5), (-1.1, -.5))])
            M.loft(Q, lambda i, j: 'darkL' if j == 1 else rail)
        if wale:            # two heavy ribs of timber along her side: they draw her curve
            for s in (-1, 1):
                for t, w in ((.79, wale), (.55, wale * .8)):
                    M.beam([(s * (self.side(u, t)[0] + w * .25), self.side(u, t)[1], self.side(u, t)[2]) for u in us], w, rail, n=4)
        # stem, from the keel up over the bow
        pts = [self.side(.3, 0), self.side(.14, 0), self.side(.06, 0), self.side(0, .0), self.side(0, .5), self.side(0, 1)]
        P = [Vector((0, y + (.07 if i > 2 else 0), z - (.03 if i < 3 else 0))) for i, (x, y, z) in enumerate(pts)]
        M.beam(P + [P[-1] + Vector((0, .1, .42))], .17, rail, up=(1, 0, 0), end=.14)
        if u1 == 1.0:       # the board at the stern, a little higher than the rail, and the rudder
            b, s, k, y = self.st(1)
            O = [self.side(1, t) for t in (.3, .55, .78, 1)]
            O = [(x + .03, z) for x, _, z in O] + [(b * .55, s + .2)]
            poly = [(-x, z) for x, z in O] + [(x, z) for x, z in O[::-1]]
            M.loft([[(x, y - .1, z) for x, z in poly], [(x, y + .02, z) for x, z in poly]], rail, plane=.02)
            M.loft([[(x * .84, y - .13, z * .9 + s * .08) for x, z in poly], [(x * .84, y - .09, z * .9 + s * .08) for x, z in poly]], '@1:.95' if top[0] == '@' else top)
            with M.at(0, y - .16, 0): M.hull([(-.045, 0, s + .1), (.045, 0, s + .1), (-.045, -.16, s), (.045, -.16, s), (-.045, -.4, k - .1), (.045, -.4, k - .1), (-.045, 0, k - .1), (.045, 0, k - .1)], rail)


def sailor(M, x, y, z, rz=0, s=1.0, coat='#7a3a2e', hat='cap', hatc='navy', beard=None, hair='#5a3a24', arms=None, stand=False, legs='#4a4238', skin=SKIN, scarf=None):
    """a cousin of the captain: a big head on a thick coat, looking to +y. z: the seat, or the deck when he stands"""
    with M.at(x, y, z, rz=rz, s=s * BIG):
        up = .62 if stand else 0
        for q in (-1, 1):
            if stand:
                M.beam([(q * .13, 0, 0), (q * .13, .0, up + .08)], .12, legs, n=5)
                with M.at(q * .13, .05, .07): M.box(.2, .34, .15, 'dark', plane=0)
            else:
                M.beam([(q * .15, .0, .1), (q * .16, .4, .1), (q * .16, .46, -.26)], .12, legs, n=5)
                with M.at(q * .16, .52, -.28): M.box(.2, .32, .16, 'dark', plane=0)
        def ring(w, d, h): return [(w * a, d * b, up + h) for a, b in ((1, .5), (.55, 1), (-.55, 1), (-1, .5), (-1, -.5), (-.55, -1), (.55, -1), (1, -.5))]
        M.loft([ring(.31, .25, -.02), ring(.33, .27, .12), ring(.31, .24, .46), ring(.2, .16, .66)], coat, plane=0)
        A = arms or (lambda q: (q * .36, .42, .3))
        for q in (-1, 1):
            h = Vector(A(q)); h.z += up; sh = Vector((q * .28, 0, .54 + up)); el = (sh + h) / 2 + Vector((q * .1, -.05, -.07 if h.z < sh.z else 0))
            M.beam([sh, el, h], .115, coat, n=5, end=.095); M.chunk(*h, .11, .11, .11, skin, n=6, sq=.9)
        with M.at(0, .03, up + .92, s=1.14):
            M.box(.46, .44, .46, skin, plane=.07)
            with M.at(0, .25, -.02): M.box(.11, .12, .12, skin, plane=0)
            for q in (-1, 1):
                with M.at(q * .115, .222, .07): M.box(.065, .02, .09, 'ink', plane=0)
            if beard: M.hull([(-.24, .1, .0), (.24, .1, .0), (-.24, .26, -.06), (.24, .26, -.06), (-.17, .3, -.26), (.17, .3, -.26), (0, .24, -.4), (-.2, .05, -.24), (.2, .05, -.24)], beard)
            elif hat != 'hood': M.hull([(-.25, -.24, -.16), (.25, -.24, -.16), (-.25, .06, .1), (.25, .06, .1), (-.25, -.25, .2), (.25, -.25, .2)], hair)
            if hat == 'cap':
                M.turned([(.16, .29), (.22, .31), (.36, .33), (.43, .24)], 8, hatc)
                with M.at(0, .29, .2, rx=-.15): M.box(.38, .2, .05, 'ink', plane=0)
            elif hat == 'straw':
                M.turned([(.15, .52), (.2, .55), (.24, .3), (.42, .24)], 9, '#e3c25a'); M.turned([(.22, .31), (.3, .295)], 9, 'red')
            elif hat == 'scarf':
                M.turned([(.08, .29), (.2, .31), (.35, .2)], 8, hatc)
                with M.at(.2, -.28, .08, rz=.4): M.box(.15, .14, .22, hatc, plane=.02)
            elif hat == 'tricorn':
                M.turned([(.16, .3), (.38, .22)], 8, hatc)
                for k in range(3):
                    with M.at(rz=TAU * k / 3 + math.pi):
                        with M.at(0, -.3, .27, rx=.25): M.box(.6, .08, .22, hatc, 1.25, plane=.02)
            elif hat == 'hood':
                M.loft([[(w * math.cos(TAU * j / 8), -.05 + d * math.sin(TAU * j / 8), h) for j in range(8)] for w, d, h in ((.34, .3, -.34), (.34, .33, 0), (.29, .28, .26), (.1, .1, .42))], hatc)
                with M.at(0, .235, 0): M.box(.3, .1, .36, skin, plane=0)
                for q in (-1, 1):
                    with M.at(q * .075, .29, .04): M.box(.05, .02, .08, 'ink', plane=0)
        if scarf: M.turned([(up + .6, .23), (up + .72, .2)], 8, scarf)


def sail(M, a, b, c, d, by, nu=4, nv=4, col=None, t=.022, torn=None, edge=.05, edgec='#6b4830'):
    """cloth between four corners: a, b along the head, d, c along the foot; by: how it blows out. Sewn from broad cloths"""
    a, b, c, d, by = [Vector(q) for q in (a, b, c, d, by)]
    col = col or (lambda i, j: '@2')
    n = by.normalized() * t
    def at(u, v):
        p = a.lerp(b, v).lerp(d.lerp(c, v), u)
        return p + by * (math.sin(math.pi * min(1, .1 + .78 * u)) ** .8 * math.sin(math.pi * (.05 + .9 * v)))
    for j in range(nv):
        if torn and torn(j) <= 0: continue
        e = torn(j) if torn else 1
        R = []
        for i in range(nu + 1):
            u = e * i / nu; v0, v1 = j / nv, (j + 1) / nv
            if torn and i == nu: v0 += .3 / nv * ((j * 7) % 3) / 2; v1 -= .3 / nv * ((j * 5) % 3) / 2
            p, q = at(u, v0), at(u, v1)
            R.append([p + n, q + n, q - n, p - n])
        M.loft(R, lambda i, k, j=j: col(i, j))
    if edge and not torn:
        E = [at(0, j / nv) for j in range(nv + 1)] + [at(i / nu, 1) for i in range(1, nu + 1)] + [at(1, 1 - j / nv) for j in range(1, nv + 1)] + [at(1 - i / nu, 0) for i in range(1, nu + 1)]
        M.beam(E, edge, edgec, n=4)
    return at, n, nu, nv


def _clip(P, k, lo, hi):
    """a convex piece cut off at lo and hi of axis k"""
    for lim, sg in ((lo, 1), (hi, -1)):
        Q = []
        for i in range(len(P)):
            a, b = P[i - 1], P[i]; da, db = sg * (a[k] - lim), sg * (b[k] - lim)
            if (da < 0) != (db < 0): t = da / (da - db); Q.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            if db >= 0: Q.append(b)
        P = Q
        if len(P) < 3: return []
    return P


def sign(M, S, shapes, u0, v0, size, w, h, col='cream'):
    """painted on both sides of a sail. shapes: convex pieces [(x, z), ...], about 1 big, or (colour, piece); w, h: how wide and high the cloth is here.
    The cloth is folded, so a sign is cut along the folds: laid over them it would sink into the sail"""
    at, n, nu, nv = S; n = n.normalized()
    def flat(u, v):
        i, j = min(nu - 1, max(0, int(u * nu + 1e-6))), min(nv - 1, max(0, int(v * nv + 1e-6))); fu, fv = u * nu - i, v * nv - j
        return at(i / nu, j / nv).lerp(at(i / nu, (j + 1) / nv), fv).lerp(at((i + 1) / nu, j / nv).lerp(at((i + 1) / nu, (j + 1) / nv), fv), fu)
    for P in shapes:
        c = col
        if isinstance(P[0], str): c, P = P
        k = .05 if c == col else .075
        P = [(u0 - z * size / h, v0 + x * size / w) for x, z in P]
        for i in range(nu):
            for j in range(nv):
                q = _clip(P, 0, i / nu, (i + 1) / nu); q = q and _clip(q, 1, j / nv, (j + 1) / nv)
                q = [e for m, e in enumerate(q) if math.dist(e, q[m - 1]) > 1e-4]
                if len(q) < 3: continue
                if sum(q[m - 1][0] * q[m][1] - q[m][0] * q[m - 1][1] for m in range(len(q))) ** 2 < 1e-9: continue
                e = 1e-5; F = [flat(min((i + 1) / nu - e, max(i / nu + e, u)), min((j + 1) / nv - e, max(j / nv + e, v))) for u, v in q]
                for f in (1, -1): M.loft([[p + n * f * k for p in F], [p + n * f * (k + .012) for p in F]], c)


ngon = lambda x, z, a, b, n=8, t=0: [(x + a * math.cos(TAU * i / n + t), z + b * math.sin(TAU * i / n + t)) for i in range(n)]
FISH = [ngon(.05, 0, .42, .24), [(-.28, 0), (-.62, .28), (-.5, 0), (-.62, -.28)][:3], [(-.28, 0), (-.5, 0), (-.62, -.28)], ('#2b2624', ngon(.27, .05, .045, .045, 6))]
CROWN = [[(-.45, -.3), (.45, -.3), (.45, -.1), (-.45, -.1)], [(-.45, -.1), (-.15, -.1), (-.5, .38)], [(-.22, -.1), (.22, -.1), (0, .48)], [(.15, -.1), (.45, -.1), (.5, .38)]]
SUN = [ngon(0, 0, .27, .27, 10)] + [[(.33 * math.cos(a - .2), .33 * math.sin(a - .2)), (.33 * math.cos(a + .2), .33 * math.sin(a + .2)), (.58 * math.cos(a), .58 * math.sin(a))] for a in [TAU * i / 8 for i in range(8)]]
STAR = [[(.5 * math.cos(a), .5 * math.sin(a)), (.2 * math.cos(a + .63), .2 * math.sin(a + .63)), (0, 0), (.2 * math.cos(a - .63), .2 * math.sin(a - .63))] for a in [TAU * i / 5 + math.pi / 2 for i in range(5)]]


SKULL = [ngon(0, .14, .46, .38, 9), [(-.27, -.1), (.27, -.1), (.22, -.52), (-.22, -.52)], ('ink', ngon(-.18, .06, .13, .14, 6)), ('ink', ngon(.18, .06, .13, .14, 6)), ('ink', [(-.07, -.12), (.07, -.12), (0, -.02)]),
         ('ink', [(-.1, -.52), (-.06, -.52), (-.06, -.32), (-.1, -.32)]), ('ink', [(.06, -.52), (.1, -.52), (.1, -.32), (.06, -.32)])]


def mast(M, y, z0, z1, r, col='wood', knob='gold', x=0):
    M.beam([(x, y, z0), (x, y, (z0 + z1) / 2), (x, y, z1)], r, col, n=7, end=r * .6)
    with M.at(x, y, z1): M.chunk(0, 0, .08, r * 1.15, r * 1.15, r * 1.3, knob, n=10, sq=1)


def lantern(M, x, y, z, s=1.0, glow='#ffd98a'):
    with M.at(x, y, z, s=s):
        M.turned([(-.2, .12), (-.14, .15)], 6, 'iron'); M.turned([(-.14, .11), (.12, .11)], 6, glow, 1.3); M.turned([(.12, .17), (.2, .13), (.3, .03)], 6, 'iron')


def box_(M, x, y, z, sx, sy, sz, rz=0, c='woodL', frame='#7a5230'):
    """a crate as in small_things: light boards in a dark frame"""
    with M.at(x, y, z, rz=rz):
        M.box(sx * .94, sy * .94, sz * .94, c, plane=0)
        for a in (-1, 1):
            for b in (-1, 1):
                with M.at(a * sx / 2, b * sy / 2, 0): M.box(.13, .13, sz * 1.04, frame, plane=0)
            with M.at(0, a * sy / 2, sz * .46): M.box(sx, .1, .11, frame, plane=0)
            with M.at(a * sx / 2, 0, sz * .46): M.box(.1, sy, .11, frame, plane=0)


def cask(M, x, y, z, s=1.0, c='#b98048'):
    with M.at(x, y, z, s=s):
        M.turned([(-.42, .27), (-.15, .36), (.15, .36), (.42, .27)], 8, c); M.turned([(.38, .22), (.43, .22)], 8, 'woodL')
        for h in (-.27, .27): M.turned([(h - .06, .34), (h + .06, .34)], 8, 'iron')


def rig_gaff(M, y=.45, top=7.3, jibs=1, wood='woodM', head=6.4, low=1.95, mark=None, markc='cream', band=None):
    mast(M, y, .3, top, .2, 'wood')
    for z in (low - .5, low + 1.6): 
        with M.at(0, y, 0): M.turned([(z, .235), (z + .2, .23)], 7, 'iron')
    rod(M, (.04, y - .1, low - .16), (.36, -2.95, low + .02), .13, wood, n=6); rod(M, (.05, y - .1, head - 1.5), (.44, -1.75, head + .12), .115, wood, n=6)
    S = sail(M, (.06, y - .18, head - 1.6), (.44, -1.62, head - .02), (.36, -2.8, low + .22), (.05, y - .18, low + .08), (.55, 0, 0), 4, 2, lambda i, j: (band or '@2') if i == 0 else '@2')
    if mark: sign(M, S, mark, .56, .5, 1.75, 2.9, 3.4, markc)
    rod(M, (0, 2.8, 1.3), (0, 4.6, 1.85), .13, wood, n=6)
    sail(M, (.02, y + .2, top - 1.3), (.03, y + .12, top - 1.3), (.34, y + .5, low - .1), (0, 4.42, 1.98), (.38, 0, 0), 3, 2, lambda i, j: '@2:1.03')
    if jibs > 1: sail(M, (.02, y + .26, top - .35), (.03, y + .2, top - .35), (.46, y + 1.5, 3.2), (.02, 4.55, 2.02), (.32, 0, 0), 3, 2, lambda i, j: 'cream')


def finish(M, name): return M.finish(name, shade=.55, reach=.8, rays=72, wet=(-.05, .2), rise=(.86, 1.1))


# ------------------------------------------------------------------ working boats
HS = dict(sloop=Hull(6.6, 1.5, 1.0, .6, bow=.95, stern=.42, deck=.55), smack=Hull(6.7, 1.55, .92, .6, bow=1.15, stern=.35, deck=.5), cutter=Hull(6.9, 1.34, 1.05, .65, bow=.75, stern=.4, deck=.6),
          cog=Hull(6.6, 1.95, 1.2, .65, bow=1.15, stern=.8, full=.44, taper=.1, deck=.65), lugger=Hull(7.0, 1.3, .74, .5, bow=1.0, stern=.55, deck=.4))
ORANGE_ = '#e08a3a'


def sloop():
    """a trader's sloop, loaded till she groans: a tower of goods lashed down amidships; a sun on her sail"""
    M = Model(60); HS['sloop'].build(M); rig_gaff(M, mark=SUN, markc='@4', band='@4')
    box_(M, -.62, -.95, 1.12, 1.15, 1.2, 1.05, .04); box_(M, .6, -.8, 1.05, 1.0, 1.0, .92, -.08, '#c08a50'); box_(M, -.5, -.9, 2.02, .85, .85, .72, .3, '#d9ab70')
    cask(M, .55, .35, 1.1, 1.25); cask(M, -.45, .3, 1.05, 1.15, '#a5703c')
    M.beam([(-1.4, -.9, 1.15), (-.95, -.9, 2.4), (-.05, -.9, 2.42), (1.12, -.8, 1.56), (1.4, -.8, 1.15)], .06, 'rope', n=4)
    for x, y, q, c in ((-.45, 1.85, .62, '#c9b98a'), (.5, 1.75, .56, '#b9a676'), (0, 2.2, .5, '#d4c69c')): M.chunk(x, y, .95, q, q * .8, .42, c, n=16, sq=.8)
    sailor(M, -.3, -2.45, 1.0, coat='#8a3a2e', hatc='#33456b', beard='#6a4a30', arms=lambda q: (q * .34, .36 if q < 0 else -.1, .3))
    pennant(M, 0, .34, 6.95, 1.6, .8, '@4')
    return finish(M, 'sloop')


def smack():
    """a fishing smack: a mountain of net, a fish as long as a man hung up to show, a fish on the sail as well"""
    M = Model(61); HS['smack'].build(M); rig_gaff(M, y=.8, top=6.9, head=6.0, mark=FISH, markc='cream')
    mast(M, -2.7, .6, 4.1, .12, 'wood')
    sail(M, (.02, -2.82, 3.85), (.1, -3.4, 4.0), (.2, -4.2, 1.9), (.02, -2.82, 1.85), (.22, 0, 0), 2, 2, lambda i, j: '@2:.92')
    rod(M, (0, -2.8, 1.76), (.18, -4.35, 1.8), .08, 'woodM')
    M.chunk(.1, -1.05, 1.0, 1.05, .95, .62, '#5f8f78', n=26, sq=.85); M.chunk(-.25, -.7, 1.45, .6, .55, .36, '#6f9f86', n=16, sq=.85)
    for k in range(6):
        a = TAU * k / 6 + .3; M.chunk(.1 + 1.08 * math.cos(a), -1.05 + .98 * math.sin(a), .95 + .08 * (k % 2), .19, .19, .18, ORANGE_, n=10, sq=1)
    # the fish
    with M.at(-1.0, 1.35, 1.95, rz=.2):
        M.loft([[(d * math.cos(TAU * j / 8), w * math.sin(TAU * j / 8), z) for j in range(8)] for z, w, d in ((-.95, .06, .05), (-.78, .24, .16), (-.35, .34, .22), (.15, .28, .18), (.6, .1, .08), (.7, .07, .05))], lambda i, j: '#8fb0c0' if j in (0, 1, 2, 3) else '#dfe6e2')
        M.hull([(-.03, -.06, .66), (.03, .06, .66), (-.03, -.36, 1.05), (.03, -.36, 1.05), (-.03, .36, 1.05), (.03, .36, 1.05)], '#6f93a5')
        for q in (-1, 1): M.chunk(q * .15, .08, -.62, .05, .06, .06, 'ink', n=8, sq=1)
    M.beam([(-1.0, 1.35, 2.7), (-.98, 1.35, 3.1), (-.1, .9, 3.35)], .06, 'dark', n=4)
    sailor(M, -.28, -2.0, 1.0, coat='#d99a3a', hatc='#4a5a4a', beard='#8f8578')
    sailor(M, .75, .35, .5, rz=2.9, coat='#4f7f96', hat='scarf', hatc='red', stand=True, s=.95, arms=lambda q: (q * .2, .5, .2))
    pennant(M, 0, .68, 6.55, 1.5, .75, '@4')
    return finish(M, 'smack')


def cutter():
    """the crown's cutter: white and gold, two brass guns as thick as barrels, a crown you can read a mile off"""
    M = Model(62); H = HS['cutter']; H.build(M, low='#2f5f4a', stripe='gold', deckc=('woodL', '#dcae76'), rail='#33456b'); rig_gaff(M, top=7.9, head=6.8, jibs=2, mark=CROWN, markc='gold', band='gold')
    for s in (-1, 1):
        for y in (-.75, 1.0):
            with M.at(s * .72, y, .82): M.box(.62, .52, .34, 'woodM', plane=.04)
            M.beam([(s * .35, y, 1.18), (s * 1.0, y, 1.24), (s * 1.75, y, 1.26)], .23, '#c99a45', n=8, end=.17); M.beam([(s * 1.66, y, 1.26), (s * 1.8, y, 1.26)], .22, '#e0b85c', n=8)
    sailor(M, -.3, -2.55, 1.1, coat='#2f4a72', hat='tricorn', hatc='#22304a', scarf='cream')
    sailor(M, .55, -1.75, .6, rz=.3, coat='#2f4a72', hat='tricorn', hatc='#22304a', stand=True, s=.98, scarf='cream')
    M.chunk(0, H.st(0)[3] + .28, H.st(0)[1] + .52, .2, .24, .22, 'gold', n=14, sq=1)
    pennant(M, 0, .34, 7.5, 2.6, .9, '@4')
    return finish(M, 'cutter')


def cog():
    """fat as a loaf: a castle at each end, and one enormous striped sail"""
    M = Model(63); HS['cog'].build(M)
    mast(M, .45, .3, 7.4, .27, 'wood')
    rod(M, (-2.75, .75, 6.7), (2.75, .75, 6.7), .17, 'dark', n=7)
    sail(M, (-2.5, .82, 6.6), (2.5, .82, 6.6), (2.75, .9, 2.35), (-2.75, .9, 2.35), (0, 1.25, 0), 4, 5, lambda i, j: '@2' if j % 2 else '@3', edge=.07)
    for y, z, w, l in ((-2.45, 2.15, 3.3, 1.9), (2.35, 2.2, 2.3, 1.25)):
        with M.at(0, y, z - .22): M.box(w * .84, l * .84, .5, '@1:1.12', plane=.04)
        with M.at(0, y, z + .1): M.box(w, l, .2, 'woodL', plane=.04)
        n = 4 if w > 2.5 else 3
        for i in range(n):
            for q in (-1, 1):
                with M.at(-w / 2 + .2 + (w - .4) * i / (n - 1), y + q * (l / 2 - .13), z + .42): M.box(.46, .26, .48, 'woodM', plane=.04)
    box_(M, -.75, -.75, 1.25, 1.15, 1.1, 1.05, .08); cask(M, .7, -.85, 1.3, 1.55); cask(M, .75, .1, 1.25, 1.4, '#a5703c'); M.chunk(-.7, 1.15, 1.1, .7, .5, .42, '#c9b98a', n=16, sq=.8)
    sailor(M, -.3, -2.35, 2.35, coat='#7a4a2f', hatc='#8a2f24', beard='#b9a58a')
    rod(M, (1.35, -3.3, 2.2), (1.35, -3.4, 3.2), .09, 'iron'); lantern(M, 1.35, -3.4, 3.45, 1.8)
    pennant(M, 0, .3, 7.05, 1.8, .85, '@4')
    return finish(M, 'cog')


def lugger():
    """a smuggler: low, long and dark, a sail that is more patch than cloth, something big under a tarpaulin that they would rather not discuss"""
    M = Model(64); HS['lugger'].build(M, low='#241d1c', stripe='@1:.75', deckc=('#6f5138', '#7d5c40'), inner='#4a3628', rail='#2a211c')
    mast(M, .7, .3, 6.7, .2, '#4a3426', 'iron')
    rod(M, (.1, 2.2, 4.75), (.28, -2.0, 7.2), .13, '#3d2c22', n=6)
    S = sail(M, (.14, 2.05, 4.75), (.32, -1.92, 7.05), (.4, -2.85, 1.75), (.12, 1.75, 1.7), (.6, 0, 0), 3, 3, lambda i, j: '@2', edgec='#2a211c')
    sign(M, S, [('#8a7a5c', [(-.62, .1), (-.1, .16), (-.06, .7), (-.6, .62)]), ('#5a3a34', [(.2, -.62), (.68, -.55), (.62, -.05), (.16, -.14)]), ('#4b5a58', [(.34, .55), (.72, .6), (.7, .98), (.3, .92)])], .5, .5, 1.7, 3.9, 4.4)
    M.hull([(-.95, -.75, .5), (.95, -.75, .5), (-.9, 1.5, .5), (.9, 1.5, .5), (-.75, -.3, 1.3), (.7, -.35, 1.2), (-.6, 1.1, 1.05), (.65, 1.0, 1.25), (0, .3, 1.62)], '#4f5f55', plane=.09)
    for y in (0, .8): M.beam([(-1.1, y, .72), (-.7, y, 1.28), (0, y, 1.6 - .2 * y), (.7, y, 1.3), (1.1, y, .72)], .055, '#b8a27a', n=4)
    cask(M, .5, -1.35, .92, 1.2, '#7a5638')
    sailor(M, -.3, -2.6, .85, rz=.35, coat='#3a3f46', hat='hood', hatc='#262b31')
    sailor(M, -.5, -1.3, .4, rz=2.7, coat='#5a3f38', hat='scarf', hatc='#8a2f2a', beard='#2f2622', stand=True, s=.95)
    pennant(M, 0, .6, 6.35, 1.3, .65, '@4')
    return finish(M, 'lugger')


def farboat(H, sails, masts, low='#6a3428', deck='wood', extra=None):
    """seen from afar: the same outline and colours in a hundred triangles"""
    def f():
        M = Model(3); R = []
        for u in (0, .12, .35, .7, 1):
            b, s, k, y = H.st(u)
            R.append([(-b, y, s), (-b * .95, y, k + (s - k) * .5), (0, y, k), (b * .95, y, k + (s - k) * .5), (b, y, s)])
        M.loft(R, lambda i, j: deck if j == 4 else '@1' if j in (0, 3) else low)
        for y, z, r in masts: M.beam([(0, y, .3), (0, y, z)], r, 'dark', n=3)
        for a, b, c, d, by, col, *mk in sails:
            S = sail(M, a, b, c, d, by, 2, 2 if col != 'stripes' else 5, (lambda i, j: '@2' if j % 2 else '@3') if col == 'stripes' else (lambda i, j, col=col: col), t=.03, edge=0)
            if mk and mk[0]: sign(M, S, mk[0], .56, .5, 1.75, 2.9, 3.4, mk[1])
        if extra: extra(M)
        return M.finish('far', rays=24, wet=(-.05, .2), rise=(.86, 1.1))
    return f


def gaff_far(y=.45, top=7.3, head=6.4, low=1.95, mark=None, markc='cream'):
    return [((.06, y - .18, head - 1.6), (.44, -1.62, head - .02), (.36, -2.8, low + .22), (.05, y - .18, low + .08), (.5, 0, 0), '@2', mark, markc), ((.02, y + .2, top - 1.3), (.03, y + .12, top - 1.3), (.34, y + .5, low - .1), (0, 4.42, 1.98), (.35, 0, 0), '@2')]


# ------------------------------------------------------------------ hulls whose sails move by themselves (play/races.js: mkRival). The mast at y = .5
def racer():
    """slim, one man leaning out, a coil, nothing else aboard: she is here to win"""
    M = Model(65); H = Hull(5.6, 1.16, 1.08, .55, bow=.7, stern=.22, y0=3.15, deck=.78, taper=.34); H.build(M, stripe='@2')
    mast(M, .5, .7, 6.75, .16, 'wood')
    rod(M, (0, 2.7, 1.5), (0, 3.85, 1.75), .11, 'woodM', n=6)
    coil(M, .2, .84, .07, 'rope', turns=2, n=14, k=4, y=-.6, drop=.12)
    sailor(M, -.62, -1.25, 1.2, rz=-.35, coat='@1:1.15', hatc='@2', scarf='@2', arms=lambda q: (q * .3, .45, .36))
    with M.at(0, -.45, .8): M.box(1.5, .3, .1, 'woodL', plane=.02)
    return finish(M, 'racer')


def pirate():
    """a black hull with teeth: a rail of broken boards, an iron ram, and three who can't wait"""
    M = Model(66); H = Hull(6.0, 1.34, 1.12, .55, bow=.95, stern=.8, y0=3.3, deck=.78); H.build(M, top='#2e2a2d', mid='#3b3539', low='#5a201c', stripe='redD', rail='#1f1b1c', deckc=('#6f5138', '#7d5c40'), inner='#4a3628')
    mast(M, .5, .7, 6.75, .18, '#3d2c22', 'iron')
    # the ram, and the skull over it
    M.hull([(-.3, 2.9, .3), (.3, 2.9, .3), (-.26, 2.9, 1.1), (.26, 2.9, 1.1), (0, 5.0, .75), (-.1, 3.6, .4), (.1, 3.6, .4)], '#5a5f68', plane=.05)
    with M.at(0, 3.75, 2.2, rx=.12, s=1.9):
        M.box(.46, .44, .4, 'bone', plane=.09)
        with M.at(0, .06, -.26): M.box(.3, .28, .18, 'bone', plane=.04)
        for q in (-1, 1):
            with M.at(q * .11, .2, .0): M.box(.13, .08, .13, 'ink', plane=0)
    # boards nailed up along the rail, like bad teeth
    for s in (-1, 1):
        for i in range(6):
            u = .22 + .11 * i; x, y, z = H.side(u, 1); h = [.75, .5, .85, .45, .8, .6][(i + (s > 0) * 2) % 6]
            M.hull([(s * x - .08, y - .26, z - .1), (s * x + .08, y - .26, z - .1), (s * x - .08, y + .26, z - .1), (s * x + .08, y + .26, z - .1), (s * x - .08, y - .2, z + h * .6), (s * x + .08, y - .2, z + h * .6), (s * x - .07, y + .12, z + h), (s * x + .07, y + .12, z + h)], ['#4a3a30', '#5a463a'][i % 2])
        M.beam([(s * .5, -.25, 1.2), (s * 1.2, -.25, 1.26), (s * 1.95, -.25, 1.26)], .25, '#4a4d55', n=8, end=.2)
    sailor(M, -.35, -1.75, 1.25, coat='#8a2434', hat='tricorn', hatc='#242226', beard='#2f2622', s=1.05, arms=lambda q: (q * .42, .4, .5 if q > 0 else .25))
    M.beam([(.22, -1.2, 1.95), (.5, -.75, 3.1)], .09, '#c9d0d4', n=3, end=.02)       # his sabre
    sailor(M, -.7, 1.2, .78, rz=.5, coat='#d8ccb0', hat='scarf', hatc='red', stand=True, s=.88, arms=lambda q: (q * .3, .3, .95 if q < 0 else .2), beard='#3a2a20')
    sailor(M, .66, 1.75, .78, rz=-.4, coat='#3f5a52', hat='scarf', hatc='#2c2a2e', stand=True, s=.86, arms=lambda q: (q * .3, .45, .3))
    rod(M, (.7, -2.6, 1.9), (.7, -2.7, 2.8), .09, 'iron'); lantern(M, .7, -2.7, 3.05, 1.8, '#ff9a5a')
    return finish(M, 'pirate')


def tradecog():
    """a shop that sails: everything you could want under a striped awning"""
    M = Model(67); H = Hull(5.9, 1.6, 1.1, .55, bow=.85, stern=.45, y0=3.2, deck=.78, full=.46, taper=.12); H.build(M, stripe='gold')
    mast(M, .5, .7, 6.75, .14, 'wood')
    rod(M, (0, 2.6, 1.4), (0, 3.7, 1.7), .1, 'woodM', n=6)
    # the awning, aft of the mast: low enough to sail over
    with M.at(0, -1.7, 0):
        for x in (-.95, .95):
            for y in (-.62, .62): rod(M, (x, y, 1.0), (x * .98, y, 2.15), .06, 'dark')
        n = 6
        R = [[(-1.2 + 2.4 * j / n, y, 2.2 + .22 * math.sin(math.pi * j / n)) for j in range(n + 1)] + [(1.2 - 2.4 * j / n, y, 2.13 + .22 * math.sin(math.pi * j / n)) for j in range(n + 1)] for y in (-.85, .85)]
        M.loft(R, lambda i, j: ['red', 'cream'][(j if j < n else 2 * n - j) % 2])
    sailor(M, 0, -1.75, 1.0, coat='teal', hatc='#7a2f24', beard='#c9c0b0', s=.95)
    box_(M, -.6, -.35, 1.1, .7, .7, .66, .1); cask(M, .62, -.3, 1.12, 1.0)
    for x, y, c in ((-.42, 1.35, 'ochre'), (-.02, 1.5, 'green'), (.38, 1.3, 'red'), (0, 1.12, 'ochre')): M.chunk(x, y, 1.02, .24, .24, .22, c, n=12, sq=1)
    with M.at(0, 1.3, .84): M.box(1.3, .85, .16, 'woodL', plane=.02)
    M.beam([(.95, -.75, 1.2), (.95, .1, 1.2)], .17, '#5a7fa0', n=8); M.beam([(.92, -.7, 1.5), (.92, .06, 1.5)], .15, '#b05a4a', n=8)   # bolts of cloth
    lantern(M, 1.05, -2.45, 1.95, 1.2)
    return finish(M, 'tradecog')


# ------------------------------------------------------------------ boats with a story
def fisher():
    """he was here before you and he will be here after you: straw hat, red shirt, pipe"""
    M = Model(68); H = Hull(3.8, .86, .46, .32, bow=.36, stern=.12, deck=.14); H.build(M, top='teal', mid='#38908c', low='#6a3428', stripe='cream', N=8, rw=.075, thick=.08)
    for y in (.85, -.55):
        with M.at(0, y, .36): M.box(1.5, .34, .1, 'woodL', plane=.02)
    sailor(M, 0, -.55, .42, coat='red', hat='straw', beard='#d8d0c0', legs='#3f4f66', arms=lambda q: (q * .15 + .06, .46, .36))
    M.beam([(.06, -.2, .7), (.4, .9, 1.7), (.7, 2.0, 2.75), (.85, 2.6, 3.1)], .045, '#6a4a2a', n=4, end=.015)
    M.beam([(.85, 2.6, 3.1), (.86, 2.7, 1.5), (.86, 2.72, -.1)], .012, 'cream', n=3)
    M.beam([(.1, -.22, 1.2), (.16, -.02, 1.16)], .025, 'dark', n=4); M.beam([(.16, -.03, 1.14), (.16, -.03, 1.24)], .05, 'dark', n=6)
    with M.at(-.36, .3, .14):
        M.turned([(0, .22), (.32, .3), (.37, .28)], 9, '#c99a55')
        for a, z in ((.3, .1), (1.5, .04), (2.6, .08)): M.beam([(-.18 * math.cos(a), -.18 * math.sin(a), .3 + z), (0, 0, .4 + z), (.22 * math.cos(a), .22 * math.sin(a), .32 + z)], .075, '#a9bcc6', n=5, end=.025)
    for s in (-1, 1):
        M.beam([(s * .62, 1.1, .62), (s * .78, -1.2, .6)], .045, 'woodL', n=5)
        with M.at(s * .8, -1.45, .6, rz=s * .07): M.box(.08, .6, .2, 'woodL', plane=.02)
    return finish(M, 'fisher')


def tow():
    """mast gone over the side, one bails, one waves with both arms. (The red flag is the game's own, on the stump)"""
    M = Model(69); H = Hull(6.5, 1.22, .78, .55); H.build(M, top='#5d7a5a', mid='#6d8a68', low='#6a3428', stripe='cream')
    M.beam([(0, -.6, .3), (.03, -.6, 1.75)], .17, 'wood', n=7)
    for k in range(5):
        a = TAU * k / 5; M.beam([(.03 + .1 * math.cos(a), -.6 + .1 * math.sin(a), 1.7), (.03 + .13 * math.cos(a), -.6 + .13 * math.sin(a), 2.0 + .3 * (k % 2))], .07, 'woodL', n=3, end=.01)
    rod(M, (.03, -.6, 1.7), (.03, -.6, 2.75), .035, 'dark', n=4)
    # the rest of her mast lies over the rail, the sail in the water with it
    M.beam([(-.5, -2.0, 1.02), (.9, .3, 1.02), (2.2, 2.6, .28), (2.7, 3.5, -.05)], .15, 'wood', n=7, end=.09)
    sail(M, (.75, .1, 1.08), (2.4, 3.0, .22), (3.6, 1.6, -.1), (2.1, -1.5, -.08), (.1, 0, .35), 4, 4, lambda i, j: 'sail' if j % 2 else '#d9cba6')
    sailor(M, -.35, .75, .42, coat='ochre', beard='#7a5a3a', stand=True, arms=lambda q: (q * .52, .06, 1.25), s=1.0)
    sailor(M, -.2, -2.3, .78, rz=-.9, coat='#6a7a86', hat='scarf', hatc='red', arms=lambda q: (q * .16, .55, .42))
    with M.at(.35, -1.98, 1.22, rx=.9, rz=-.9): M.turned([(-.14, .14), (.16, .19)], 8, '#8a98a0')
    cask(M, -.55, 1.8, .74, .9)
    return finish(M, 'tow')


def ferry():
    """long, black, silent: a row of yellow windows with heads in them, and hooded ones at the rail. (The lamp is the game's own, at y = -2.6, 2.55 up)"""
    M = Model(70); H = Hull(9.0, 1.5, .8, .6, bow=.95, stern=.75, full=.5, taper=.3, deck=.42); H.build(M, top='#30383f', mid='#3b454c', low='#20262b', stripe='#7f9494', rail='#1d2227', deckc=('#5f625c', '#6a6d66'), inner='#3a4148')
    with M.at(0, .1, 0):
        M.hull([(x * w, y, z) for x in (-1, 1) for y in (-1.55, 1.55) for z, w in ((.4, .98), (1.75, .92))], '#46525a', plane=.05)
        for s in (-1, 1):
            for k in range(4):
                y = -1.12 + .75 * k
                with M.at(s * .95, y, 1.2, ry=-s * .044):
                    M.box(.1, .52, .62, '#262d32', plane=0)
                    with M.at(s * .035, 0, 0): M.box(.06, .42, .52, '#ffdf96', 1.25, plane=0)
                    if k != 2:
                        with M.at(s * .062, .02 * (-1) ** k, -.1): M.hull([(0, -.16, -.16), (0, .16, -.16), (.02 * s, -.16, -.16), (.02 * s, .16, -.16), (0, -.1, .08), (0, .1, .08), (.02 * s, -.08, .2), (.02 * s, .08, .2)], '#2c3338')
        for s in (-1, 1): M.hull([(0, -1.8, 2.45), (0, 1.8, 2.45), (0, -1.8, 2.3), (0, 1.8, 2.3), (s * 1.3, -1.85, 1.7), (s * 1.3, 1.85, 1.7), (s * 1.3, -1.85, 1.56), (s * 1.3, 1.85, 1.56)], '#2c343a', plane=.03)
    for x, y, r in ((-.75, 2.7, .6), (.7, 2.5, -.9), (0, 3.35, .1), (.8, -2.3, -1.6), (-.8, -2.2, 1.5)): sailor(M, x, y, .42, rz=r, coat='#8796a0', hat='hood', hatc='#74848e', skin='#dfe8e4', legs='#5b6a72', stand=True, s=.9, arms=lambda q: (q * .3, .32, .2))
    M.beam([(0, -3.3, .5), (.02, -3.45, 2.4), (0, -3.2, 3.1), (0, -2.75, 3.12), (0, -2.6, 2.95)], .08, '#1d2227', n=5, up=(1, 0, 0), end=.05)
    return finish(M, 'ferry')


def barge():
    """stone for the harbour wall, so much of it that the water is at her rail"""
    M = Model(71); H = Hull(9.2, 1.95, .56, .7, bow=.42, stern=.2, full=.36, taper=.08, deck=.3); H.build(M, top='#7a5a3e', mid='#8a6848', low='#4f3b2a', stripe='#a07a50', rail='#4f3b2a')
    for i, (x, y, z, s, r) in enumerate(((-.8, 2.4, .82, 1.35, .06), (.82, 2.3, .82, 1.3, -.05), (-.8, .85, .84, 1.4, -.04), (.82, .8, .82, 1.35, .07), (-.78, -.7, .82, 1.35, .05), (.8, -.75, .84, 1.4, -.06), (-.05, 1.6, 1.88, 1.4, .3), (.1, .0, 1.88, 1.35, .1))):
        with M.at(x, y, z, rz=r): M.box(s, s * .98, 1.02, ['#a8a090', '#98907f', '#b3ab9a'][i % 3], plane=.1)
    for y in (.0, 1.6): M.beam([(-1.85, y, .66), (-.75, y, 2.42), (.78, y, 2.44), (1.85, y, .66)], .07, 'rope', n=5)
    sailor(M, -.5, -3.2, .85, coat='#6a5a4a', hatc='#8a4a34', beard='#a89a88', arms=lambda q: (q * .2, .3, .72))       # chin in his hands
    sailor(M, .75, -2.25, .3, rz=.6, coat='#7d8a6a', hat='straw', stand=True, s=.95)
    M.beam([(1.1, -1.8, .3), (1.25, -1.6, 3.6)], .06, 'woodL', n=5)
    return finish(M, 'barge')


def wreck():
    """a bow that still floats, behind it a rib cage. One shape, one break"""
    M = Model(72); H = Hull(8.0, 1.5, .95, .85, bow=.95, stern=.3, taper=.1, deck=.42)
    H.build(M, top='#7a6048', mid='#86694e', low='#4b4a3c', stripe='#8a4a36', rail='#4a3829', deckc=('#8a7258', '#96805f'), inner='#54402f', N=7, u1=.52)
    # where she broke: planks torn at different lengths
    for s in (-1, 1):
        for t, l in ((.92, .7), (.7, 1.5), (.48, .5), (.3, 1.1)):
            x, y, z = H.side(.5, t); a = H.side(.5 + l / 8, t)
            M.hull([(s * x, y, z - .14), (s * x, y, z + .14), (s * (x - .09), y, z - .14), (s * (x - .09), y, z + .14), (s * a[0], y - l, z - .02), (s * a[0], y - l * .8, z + .13), (s * (a[0] - .09), y - l, z)], ['#7a6048', '#6a523d'][int(t * 10) % 2])
    M.beam([H.side(u, 0)[1:] and (0, H.side(u, 0)[1], H.side(u, 0)[2]) for u in (.45, .6, .8, .97)], .18, '#4a3829', n=5)
    for i, u in enumerate((.58, .67, .76, .85, .94)):
        for s in (-1, 1):
            e = [1, .82, 1, .62, .9][(i + (s > 0)) % 5]
            M.beam([(s * H.side(u, t)[0] * 1.0, H.side(u, t)[1], H.side(u, t)[2] + (.35 if t == 1 else 0)) for t in (0, .3, .55, .78 * e, e)], .13, '#5d4836', n=5, up=(0, 1, 0), end=.08)
    M.beam([(0, .9, .3), (.12, .95, 2.1), (.18, 1.0, 3.3)], .19, 'woodM', n=7, end=.16)
    for k in range(5):
        a = TAU * k / 5; M.beam([(.18 + .1 * math.cos(a), 1 + .1 * math.sin(a), 3.25), (.18 + .13 * math.cos(a), 1 + .13 * math.sin(a), 3.6 + .3 * (k % 2))], .07, 'woodL', n=3, end=.01)
    M.beam([(.2, 1.0, 3.1), (1.5, -.3, 1.6), (2.3, -1.2, .3)], .13, 'woodM', n=6, end=.08)
    sail(M, (.35, .85, 3.0), (2.0, -.9, .8), (1.7, .5, .1), (.5, 1.5, .9), (.25, .3, 0), 3, 4, lambda i, j: 'sail' if j % 2 else '#d3c39c', torn=lambda j: [.95, .7, 1, .6][j])
    cask(M, -.6, .3, .8, 1.0); box_(M, .55, 1.9, .82, .8, .8, .7, .3)
    M.chunk(-.9, 2.2, 1.35, .5, .4, .16, 'moss', n=10); M.chunk(1.2, .4, .85, .4, .5, .14, 'moss', n=10)
    return finish(M, 'wreck')


def phantom():
    """only an outline: a shut hull, one torn sail, a small bird on the bow. Drawn see-through, so there is nothing inside"""
    M = Model(73); H = Hull(7.2, 1.5, 1.05, .3, bow=1.7, stern=1.1, full=.5, taper=.2); R = []
    for i in range(11):
        b, s, k, y = H.st(i / 10)
        R.append([(-b, y, s), (-b * .92, y, k + (s - k) * .5), (-b * .55, y, k + (s - k) * .1), (0, y, k), (b * .55, y, k + (s - k) * .1), (b * .92, y, k + (s - k) * .5), (b, y, s)])
    M.loft(R, lambda i, j: '#39454b' if j == 6 else '#a3b4ba' if j in (0, 5) else '#7d8e95')
    for s in (-1, 1):
        for t, w, c in ((1, .13, '#d3dfe2'), (.72, .09, '#55646b')): M.beam([(s * (H.side(u, t)[0] + .03), H.side(u, t)[1], H.side(u, t)[2]) for u in [i / 10 for i in range(11)]], w, c, n=4)
    M.beam([(0, 3.62, .1), (0, 3.7, 1.6), (0, 3.75, 3.3)], .17, '#d3dfe2', n=4, up=(1, 0, 0))
    # nobody you know at the helm, with a light
    with M.at(0, -2.4, 1.15, s=1.5):
        M.turned([(0, .5), (.5, .36), (.95, .3), (1.12, .16)], 7, '#52616a'); M.chunk(0, .02, 1.28, .26, .28, .3, '#44525a', n=16, sq=1)
        with M.at(0, .24, 1.25): M.box(.26, .1, .28, '#1c2428', plane=.03)
        M.beam([(.2, .1, .95), (.55, .45, 1.15)], .1, '#52616a', n=5)
    lantern(M, .85, -1.65, 2.55, 1.8, '#f2fbff')
    mast(M, .45, .8, 6.9, .2, '#5c6a70', '#8fa0a6'); mast(M, -1.6, .8, 5.2, .15, '#5c6a70', '#8fa0a6')
    rod(M, (-2.2, .66, 6.1), (2.2, .66, 6.1), .1, '#5c6a70')
    sail(M, (-2.0, .72, 6.05), (2.0, .72, 6.05), (2.1, .8, 2.0), (-2.1, .8, 2.0), (0, 1.0, 0), 4, 7, lambda i, j: '#c3cfd2' if j % 2 else '#b3c0c4', torn=lambda j: [1, .8, .95, .62, 1, .72, .9][j])
    sail(M, (.02, -1.7, 4.9), (.05, -2.7, 5.2), (.1, -4.0, 3.0), (.02, -1.7, 2.9), (.3, 0, 0), 3, 3, lambda i, j: '#b3c0c4', torn=lambda j: [1, .75, .9][j])
    with M.at(0, 3.85, 3.45, rx=.2, s=2.1):
        M.chunk(0, 0, 0, .15, .26, .16, '#dfe7e8', n=14, sq=.9); M.chunk(0, .22, .17, .12, .13, .12, '#dfe7e8', n=12, sq=.9)
        M.beam([(0, .32, .17), (0, .47, .14)], .045, '#8fa0a6', n=4, end=.01); M.hull([(-.06, -.2, .02), (.06, -.2, .02), (-.05, -.5, .26), (.05, -.5, .26), (0, -.2, .1)], '#b3c0c4')
    return M.finish('phantom', shade=.4, reach=.8, rays=48, wet=None, rise=(.7, 1.2))


def dinghy():
    """the sailing school: a tub, one bright sail, and a child too big for it"""
    M = Model(74); H = Hull(2.6, .72, .42, .2, bow=.16, stern=.06, full=.4, taper=.1, deck=.12); H.build(M, top='cream', mid='white', low='@1', stripe='@1', rail='woodM', N=7, rw=.065, thick=.07, lap=.02)
    M.beam([(0, .75, .2), (0, .75, 2.85)], .06, 'woodM', n=6, end=.04)
    rod(M, (.02, .7, .72), (.24, -1.0, .76), .045, 'woodL')
    sail(M, (.03, .7, 2.75), (.2, -.55, 3.0), (.26, -.95, .84), (.03, .7, .8), (.26, 0, 0), 2, 2, lambda i, j: '@1', t=.015)
    for s in (-1, 1):           # a white star of four points on it
        with M.at(.24 + .03 * s, -.1, 2.0, rz=-.12):
            M.hull([(0, -.3, 0), (0, .3, 0), (0, 0, -.3), (0, 0, .3), (.03 * s, 0, 0), (0, .1, .1), (0, -.1, -.1)], 'cream')
    sailor(M, -.1, -.62, .3, s=.72, coat='#e8743b', hatc='@1', hair='#c9a04a', arms=lambda q: (q * .3, .42, .34))
    return M.finish('dinghy', shade=.5, reach=.5, rays=72, wet=(-.05, .1), rise=(.88, 1.1))


def paper():
    """folded from a page of sums"""
    M = Model(75)
    c, d = '@1', '@1:.87'
    P = [(0, .62, .34), (0, -.62, .34)]
    for s in (-1, 1):
        M.hull([(0, .3, -.06), (0, -.3, -.06), (s * .2, .16, .28), (s * .2, -.16, .28), (0, .62, .34), (0, -.62, .34), (s * .17, .16, .28), (s * .17, -.16, .28), (0, .26, 0), (0, -.26, 0)], c if s > 0 else d)
    M.hull([(0, .3, .05), (0, -.3, .05), (.02, 0, .62), (-.02, 0, .62), (.08, 0, .1), (-.08, 0, .1)], c)
    for k in range(3):
        for s in (-1, 1): M.beam([(s * .13, .14 - .1 * k, .08), (s * .17, .12 - .1 * k, .17)], .009, '#5a6f8f', n=3)
    M.beam([(0, 0, .6), (0, 0, .78)], .01, 'dark', n=3); M.hull([(0, 0, .78), (0, 0, .66), (0, -.17, .72), (.01, 0, .72)], 'red')
    return M.finish('paper', shade=.35, reach=.2, wet=None, rise=(.9, 1.08))


# ------------------------------------------------------------------ the two big ones
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))


class Flag(Hull):
    def st(self, u):
        b = 2.05 * (max(.02, math.sin(math.pi * u / .9)) ** .62 if u <= .45 else 1 - .3 * ((u - .45) / .55) ** 2)
        k = sm(.66, .7, u)
        s = 2.25 + (1 - u) ** 2.6 + .95 * k + .35 * u ** 3
        return b, s, s - (2.9 + .95 * k) * (1 - .66 * (1 - u) ** 3), 7 - 14 * u


GR, GR2, NVY, GOLD_ = '#929ca5', '#a5aeb6', '#33404f', '#e3b248'


def flaghull():
    """the Admiral's: grey, straight, scrubbed; red gun ports, a gold line, a stern full of lit windows"""
    M = Model(80); H = Flag(14, 2, 2, 1, deck=lambda u: 2.75 if u > .69 else 1.55)
    H.build(M, top=GR, mid=GR2, low='#2a3038', stripe=NVY, rail=NVY, deckc=('#a08c70', '#ae9a7c'), inner='#5a6169', rw=.15, thick=.16, lap=.07, D=7, side=[GR2, GR, GR, GR, '#2a3038'],
            us=[0, .03, .08, .15, .24, .34, .44, .54, .63, .675, .7, .705, .78, .86, .93, 1])
    for s in (-1, 1):
        for t, w in ((.86, .14), (.47, .12)):
            M.beam([(s * (H.side(u, t)[0] + .06), H.side(u, t)[1], H.side(u, t)[2]) for u in (.03, .1, .2, .35, .5, .65, .7, .85, 1)], w, GOLD_ if t > .6 else NVY, n=4)
        for u in (.2, .31, .42, .53, .64, .78, .89):
            x, y, z = H.side(u, .66)
            with M.at(s * (x + .03), y, z):
                M.box(.12, .74, .66, '#20252b', plane=0)
                with M.at(s * .2, 0, .46, ry=-s * .9): M.box(.09, .8, .62, '#c23c2c', plane=.015)
                M.beam([(0, 0, -.02), (s * .85, 0, .0)], .22, 'iron', n=7, end=.18); M.beam([(s * .7, 0, 0), (s * .88, 0, 0)], .23, GOLD_, n=7)
    # quarterdeck: rail, stairs, door, wheel
    x, y, z = H.side(.7, 1); w = x - .25
    with M.at(0, y + .1, 2.1):
        M.box(.8, .1, 1.05, '#5d4636', plane=.02)
        for q in (-1, 1):
            for k in range(4):
                with M.at(q * 1.2, .35 + .28 * k, .35 - .26 * k): M.box(.7, .3, .12, '#a08c70', plane=0)
    M.beam([(-w, y + .06, 3.35), (w, y + .06, 3.35)], .09, NVY, n=4)
    for q in range(7): rod(M, (-w + w * q / 3, y + .06, 2.7), (-w + w * q / 3, y + .06, 3.3), .055, GOLD_, n=4)
    with M.at(0, -4.7, 3.55, rx=math.pi / 2): M.ring(.4, 0, .1, .1, 10, '#6b4630')
    for q in range(4):
        a = math.pi * q / 4; M.beam([(-.62 * math.cos(a), -4.7, 3.55 - .62 * math.sin(a)), (.62 * math.cos(a), -4.7, 3.55 + .62 * math.sin(a))], .04, GOLD_, n=4)
    with M.at(0, -4.9, 3.05): M.box(.22, .22, .7, '#5d4636', plane=.03)
    with M.at(0, 3.4, 1.66): M.box(1.6, 1.5, .24, '#5a4a3a', plane=.05)
    # who sails her
    sailor(M, .0, -5.4, 2.75, coat='#33456b', hat='tricorn', hatc='#22304a', stand=True, s=1.05, scarf='cream')
    for x_, y_, r_ in ((1.1, 1.2, -1.2), (-1.0, -.6, 1.3), (.8, 4.3, .2)): sailor(M, x_, y_, 1.55, rz=r_, coat='#5f7590', hat='cap', hatc='#33456b', stand=True, legs='#d8ccb0')
    # bow: a grey heron, wings back along the hull; the bowsprit over it
    M.beam([(0, 6.9, 1.7), (0, 7.55, 2.5), (0, 7.7, 3.05), (0, 8.1, 3.35)], .3, '#c3cad0', n=7, end=.15)
    M.chunk(0, 8.15, 3.42, .2, .26, .19, '#d3d9dd', n=14, sq=1); M.beam([(0, 8.35, 3.4), (0, 9.0, 3.25)], .08, GOLD_, n=4, end=.015)
    for s in (-1, 1):
        for i in range(3): M.hull([(s * .25, 7.5 - .1 * i, 2.75 - .3 * i), (s * .3, 7.4 - .1 * i, 2.45 - .3 * i), (s * (1.35 - .2 * i), 5.7 + .3 * i, 3.0 - .42 * i), (s * (1.4 - .2 * i), 5.9 + .3 * i, 2.75 - .42 * i), (s * .7, 6.9, 2.9 - .3 * i), (s * .8, 6.9, 2.5 - .3 * i)], ['#aab1b8', '#98a0a8', '#878f97'][i], plane=.02)
    M.beam([(0, 5.2, 3.2), (0, 9.7, 4.75)], .22, '#4a3a30', n=7, end=.12)
    # stern: two rows of windows in gold, three lanterns
    b, s_, k, y = H.st(1); y -= .16
    for z in (s_ - .72, s_ - 1.62):
        for i in range(4):
            with M.at((i - 1.5) * .66, y, z):
                M.box(.56, .1, .68, GOLD_, plane=.015)
                with M.at(0, -.05, 0): M.box(.42, .06, .54, '#ffe6a0', 1.35, plane=0)
                with M.at(0, -.085, 0): M.box(.05, .03, .54, NVY, plane=0)
    for z in (s_ - .22, s_ - 1.18, s_ - 2.1): M.beam([(-b * .93, y - .02, z), (b * .93, y - .02, z)], .09, GOLD_, n=4)
    for x, z in ((-1.15, .55), (0, .95), (1.15, .55)): rod(M, (x, y, s_ + .05), (x, y - .1, s_ + z - .2), .06, 'iron'); lantern(M, x, y - .1, s_ + z, 1.6)
    return M.finish('flaghull', shade=.55, reach=1.0, rays=72, wet=(-.1, .3), rise=(.84, 1.1))


def yard(M, y, z, w, c='#4a3a30'): M.beam([(-w - .3, y, z), (0, y, z + .03), (w + .3, y, z)], .13, c, n=6)


def flagrig():
    M = Model(81)
    mast(M, 1.6, 1.4, 15.2, .36, '#4a3f37'); mast(M, -3.0, 2.6, 12.2, .29, '#4a3f37')
    rod(M, (.05, -3.2, 5.55), (.2, -8.3, 5.75), .15, '#4a3a30', n=6); rod(M, (.05, -3.2, 8.6), (.25, -6.9, 10.6), .13, '#4a3a30', n=6)
    for y, z, w in ((1.84, 9.0, 2.9), (1.84, 13.4, 1.9), (-2.76, 10.8, 1.7), (1.84, 3.72, 3.1), (-2.76, 5.0, 2.2)): yard(M, y, z, w)
    for y, z in ((1.6, 9.6),): 
        with M.at(0, y, 0): M.turned([(z - .1, .3), (z + .1, .62), (z + .2, .62)], 8, NVY)
    H = Flag(14, 2, 2, 1)
    for my, top, u0 in ((1.5, 9.4, .44), (-3.1, 8.4, .8)):       # shrouds: three ropes and a few rungs, on both sides
        for s in (-1, 1):
            F = [Vector((s * (H.side(u0 + q, 1)[0] + .08), H.side(u0 + q, 1)[1], H.side(u0 + q, 1)[2])) for q in (0, .06, .12)]; T = Vector((s * .2, my, top))
            for f in F: M.beam([f, T], .035, '#2b2521', n=3)
            for i in range(1, 6): M.beam([F[0].lerp(T, i / 6.5), F[2].lerp(T, i / 6.5)], .025, '#2b2521', n=3)
    M.beam([(0, 1.7, 14.6), (0, 9.5, 4.72)], .03, '#2b2521', n=3); M.beam([(0, -3, 11.8), (0, 1.4, 14.6)], .03, '#2b2521', n=3)
    pennant(M, 0, 1.4, 14.85, 4.4, 1.35, '#c8432f', second='#e0b14a')
    return M.finish('flagrig', shade=.3, reach=.8, rays=32, wet=None, rise=(.9, 1.08))


def flagsails():
    """dark grey, pressed flat; a gold crown and anchor on the big one"""
    M = Model(82); c = lambda i, j: '#b03a2c' if i == 0 else '#8793a0'
    def sq(y, z0, z1, w0, w1, by, nu, nv): sail(M, (-w1, y, z1 - .08), (w1, y, z1 - .08), (w0, y + .05, z0), (-w0, y + .05, z0), (0, by, 0), nu, nv, c, t=.03)
    sq(1.95, 3.8, 9.0, 3.15, 2.85, 1.25, 4, 4); sq(1.95, 9.5, 13.4, 2.75, 1.9, .95, 3, 4); sq(-2.65, 5.1, 10.8, 2.25, 1.7, .9, 3, 3)
    sail(M, (0, 1.95, 12.4), (.02, 1.9, 12.4), (.3, 3.6, 4.4), (0, 9.1, 4.75), (.65, 0, 0), 3, 2, lambda i, j: '#8793a0', t=.03, edge=.07, edgec='#39424e')
    S = sail(M, (.05, -3.35, 8.5), (.25, -6.8, 10.45), (.2, -8.1, 5.85), (.05, -3.35, 5.7), (.7, 0, 0), 4, 3, c, t=.03, edge=.07, edgec='#39424e'); sign(M, S, CROWN, .6, .5, 2.5, 4.3, 3.7, '#ecc05a')
    for f in (1, -1):
        y = lambda x, z: 1.95 + 1.25 * math.sin(math.pi * min(1, .1 + .78 * (9 - z) / 5.2)) ** .8 * math.cos(x / 3.1 * 1.4) + f * .09
        def put(P):
            Q = [(x * 1.5, 6.3 + z * 1.5) for x, z in P]
            M.hull([(x, y(x, z) + e, z) for x, z in Q for e in (0, f * .04)], '#e0b14a')
        put([(-.07, -.75), (.07, -.75), (.07, .3), (-.07, .3)]); put([(-.32, .02), (.32, .02), (.32, .15), (-.32, .15)])
        for k in (-1, 1): put([(0, -.86), (0, -.68), (k * .3, -.72), (k * .3, -.55)]); put([(k * .26, -.76), (k * .24, -.56), (k * .56, -.24), (k * .4, -.3)])
        put([(-.36, .42), (.36, .42), (.36, .58), (-.36, .58)])
        for x in (-.36, 0, .36): put([(x - .15, .56), (x + .15, .56), (x * 1.25, .98), (x * 1.25 + .02, .98)])
    return M.finish('flagsails', shade=.25, reach=.8, rays=32, wet=None, rise=(.92, 1.08))


# burnt, drowned and still sailing. Black, but you can read her: grey worn edges, fire in her ports, sky through her side
def cst(u): return 1.7 * sm(.62, .66, u) + 1.5 * sm(.83, .87, u) + 1.1 * sm(.2, .14, u)


class Gal(Hull):
    def st(self, u):
        b = 2.75 * (max(.02, math.sin(math.pi * u / .84)) ** .55 if u <= .42 else 1 - .34 * ((u - .42) / .58) ** 1.6)
        s = 2.7 + cst(u) + .7 * (1 - u) ** 3
        return b, s, s - (3.6 + cst(u)) * (1 - .6 * (1 - u) ** 3), 9 - 18 * u


BK = ['#262529', '#2e2c31', '#37343a']
WORN = '#8d857c'
HOLES = [(1, .36, .8, .055, .2), (-1, .54, .78, .065, .2), (1, .76, .62, .05, .16), (-1, .25, .7, .045, .16), (1, .56, .95, .05, .1), (-1, .38, .97, .045, .09), (-1, .9, .7, .045, .18)]
PORTS = [.2, .285, .43, .49, .62, .69, .84]


def gone(s, u, t): return any(s == h[0] and ((u - h[1]) / h[3]) ** 2 + ((t - h[2]) / h[4]) ** 2 < 1 for h in HOLES)


def galleonhull():
    M = Model(90); H = Gal(18, 2, 2, 1); r = M.rnd
    US = [0, .03, .07, .12, .17, .21, .26, .31, .36, .41, .46, .51, .56, .61, .64, .66, .71, .76, .81, .84, .87, .91, .955, 1]
    T = [0, .28, .42, .55, .68, .8, .9, 1]
    for s in (-1, 1):
        for q in range(7):
            run = []
            def end():
                if len(run) > 1:
                    R = []
                    for i, u in enumerate(run):
                        a, b = H.side(u, T[q] + .004, .05 * (q % 2)), H.side(u, T[q + 1] - .006, .05 * (q % 2) + .04)
                        R.append([(s * a[0], a[1], a[2]), (s * b[0], b[1], b[2]), (s * max(0, b[0] - .16), b[1], b[2]), (s * max(0, a[0] - .16), a[1], a[2])])
                    c = '#1d1b1d' if q == 0 else BK[q % 3]
                    M.loft(R, lambda i, j, c=c: '#5b5550' if j == 1 and q > 1 else c)
                run.clear()
            tm = (T[q] + T[q + 1]) / 2
            for i, u in enumerate(US):
                if gone(s, u, tm):
                    if run: run.append(u - .012 - .02 * r.random())
                    end()
                    if i + 1 < len(US) and not gone(s, US[i + 1], tm): run.append(u + .018 + .015 * r.random())
                else: run.append(u)
            end()
        for i in range(15):        # ribs: they show in the holes, and stick out over the rail where that is gone
            u = .09 + .06 * i
            P = [H.side(u, t, -.24) for t in (.05, .3, .55, .8, 1.0)]
            P = [Vector((s * max(.03, x), y, z)) for x, y, z in P]
            M.beam(P + [P[-1] + Vector((s * .04, 0, .5 if gone(s, u, .95) else -.05))], .14, '#4b4440', n=4, up=(0, 1, 0), end=.1)
        # the rail, broken off where she is
        for a, b in ((0, .14), (.2, .33 if s < 0 else .5), (.43 if s < 0 else .61, .635), (.665, .83), (.875, 1)):
            n = max(2, int((b - a) / .06))
            M.loft([[(s * (x + e), y, z + g) for e, g in ((.16, -.08), (.16, .1), (-.24, .1), (-.24, -.08))] for x, y, z in [H.side(a + (b - a) * k / n, 1) for k in range(n + 1)]], lambda i, j: '#59524c' if j == 1 else '#252223')
        for t, w in ((.42, .12), (.8, .1)):
            M.beam([(s * (H.side(u, t)[0] + .07), H.side(u, t)[1], H.side(u, t)[2]) for u in (.02, .08, .16, .24)], w, '#1d1b1d', n=4); M.beam([(s * (H.side(u, t)[0] + .07), H.side(u, t)[1], H.side(u, t)[2]) for u in (.64, .75, .86, 1)], w, '#1d1b1d', n=4)
        for u in PORTS:             # ports: a lid hanging by one hinge, a gun or nothing
            x, y, z = H.side(u, .62)
            with M.at(s * (x + .16), y, z):
                for a, b, c, d in ((0, .36, .1, .8), (0, -.36, .1, .8), (.4, 0, .9, .1), (-.4, 0, .9, .1)):
                    with M.at(0, a, b): M.box(.14, c if a else .86, .1 if b else .8, '#59524c', plane=0)
                if int(u * 100) % 3: M.beam([(-.3 * s, 0, -.05), (s * .75, 0, -.12)], .19, '#4d4c50', n=7, end=.15)
                if int(u * 100) % 2:
                    with M.at(s * .2, .05, .55, ry=-s * .9, rx=.25): M.box(.08, .8, .6, '#5a2a24', plane=.02)
    # decks with boards missing
    for u0, u1, z in ((.16, .635, 1.9), (.655, .845, 3.6), (.865, .995, 5.0), (.03, .13, 3.1)):
        n = int((u1 - u0) * 18 / .62)
        for i in range(n):
            u = u0 + (u1 - u0) * (i + .5) / n
            if r.random() < .16: continue
            t = 1.0
            while t > .2 and H.side(u, t)[2] > z: t -= .02
            w = H.side(u, t)[0] - .2
            with M.at(r.uniform(-.05, .05), 9 - 18 * u, z - .05, rz=r.uniform(-.03, .03)): M.box(2 * w * (1 if r.random() > .15 else .7), .54, .12, ['#403a38', '#38332f', '#4a4340'][i % 3], plane=0)
    for u, z0, z1 in ((.65, 1.9, 3.6), (.857, 3.6, 5.0), (.145, 1.9, 3.1)):
        x, y, _ = H.side(u, .9)
        for q in (-1, 1):
            with M.at(q * (x * .56), y, (z0 + z1) / 2): M.box(x * .8, .12, z1 - z0, BK[1], plane=0)
        M.beam([(-x, y, z1), (x, y, z1)], .13, WORN, n=4)
    # keel and stem, and the bowsprit
    M.beam([(0, H.side(u, 0)[1], H.side(u, 0)[2]) for u in (1, .7, .3, .12, .04)] + [(0, 9.1, 1.2), (0, 9.3, 3.0), (0, 9.5, 4.9)], .24, '#252223', n=5, up=(1, 0, 0))
    M.beam([(0, 7.6, 4.5), (.1, 12.6, 6.5)], .3, '#3a3431', n=7, end=.14)
    # she who goes in front: a drowned woman with both arms out
    B = '#8a8175'
    M.beam([(0, 9.3, 2.6), (0, 10.1, 3.3), (0, 10.5, 4.1)], .42, B, n=7, end=.26); M.chunk(0, 10.75, 4.62, .3, .32, .36, '#a19789', n=18, sq=1)
    for s in (-1, 1):
        M.beam([(s * .25, 10.45, 4.1), (s * .75, 11.0, 3.95), (s * .6, 12.0, 4.3)], .15, B, n=5, end=.08)
        for i in (-1, 0, 1): M.beam([(s * .6, 11.95, 4.3), (s * .6 + i * .14, 12.5, 4.35 + .06 * i)], .05, B, n=3, end=.01)
        with M.at(s * .12, 11.02, 4.68): M.box(.12, .1, .12, '#141213', plane=0)
    for i in range(7):
        a = (i / 6 - .5) * 2.7; M.beam([(.2 * math.sin(a), 10.6, 4.9), (.55 * math.sin(a), 10.1, 4.4), (.75 * math.sin(a), 9.6, 3.3 - .5 * (i % 2))], .13, '#4f5c48' if i % 2 else '#3f4a3c', n=4, end=.03)
    # stern: broken gallery
    b, s_, k, y = H.st(1); y -= .1
    M.loft([[(x, y + e, z) for x, z in ((-b * .5, k + .3), (-b, k + 2.4), (-b * 1.02, s_), (-b * .5, s_ + .7), (b * .45, s_ + .4), (b * 1.02, s_), (b, k + 2.4), (b * .5, k + .3))] for e in (-.12, .12)], BK[0], plane=.03)
    for z, n in ((s_ - 1.0, 4), (s_ - 2.35, 4), (s_ - 3.65, 4)):
        M.beam([(-b * .97, y - .16, z + .58), (b * .97, y - .16, z + .55)], .12, '#6a5836', n=4)
        for i in range(n):
            with M.at((i - 1.5) * .84, y - .12, z): M.box(.7, .1, .9, '#5f574f', plane=.02)
    for x, z in ((-1.3, .9), (0, 1.5), (1.3, .7)): rod(M, (x, y, s_), (x * 1.05, y - .2, s_ + z - .3), .08, '#252223'); lantern_at(M, x * 1.05, y - .2, s_ + z)
    # weed: only in clumps, low
    for s, u in ((1, .16), (-1, .3), (1, .5), (-1, .68), (1, .9), (-1, .12)):
        for q in (-1, 0, 1):
            x, y_, z = H.side(u + .015 * q, .55); M.beam([(s * (x + .1), y_, z), (s * (x + .2), y_, z - .7), (s * (x + .05), y_ - .1, z - 1.5 + .3 * q)], .16, ['#4c5a40', '#5b6a48', '#3f4c37'][q + 1], n=3, end=.04)
    return M.finish('galleonhull', shade=.5, reach=1.1, rays=64, wet=(-.2, .5), rise=(.85, 1.15))


def lantern_at(M, x, y, z):
    with M.at(x, y, z): M.turned([(-.32, .13), (-.24, .25), (.24, .25), (.36, .1), (.46, .02)], 6, '#4a4542')


def galleonrig():
    M = Model(91); c = '#29262a'
    def ms(y, z0, z1, w, lx, ly):
        M.beam([(0, y, z0), (lx * .5, y + ly * .4, (z0 + z1) / 2), (lx, y + ly, z1)], w, c, n=7, end=w * .55)
        for i in range(5):
            a = TAU * i / 5; M.beam([(lx + .1 * math.cos(a), y + ly + .1 * math.sin(a), z1 - .1), (lx + .16 * math.cos(a), y + ly + .16 * math.sin(a), z1 + .5 + .5 * (i % 2))], .1, WORN, n=3, end=.015)
    ms(3.9, 1.7, 17.5, .52, .5, -.5); ms(-1.8, 1.7, 19.5, .58, -.7, -.9); ms(-6.2, 4.6, 15.2, .42, .4, -.6)
    M.beam([(.3, -6.4, 9.3), (.4, -12.4, 9.0)], .2, c, n=6, end=.12); M.beam([(.3, -6.5, 12.4), (.5, -10.9, 15.3)], .18, c, n=6, end=.1)
    for y, z, w, t in YARDS: M.beam([(-w - .4, y, z - t), (0, y - .02, z + .05), (w + .4, y, z + t)], .16, c, n=6)
    M.beam([(.1, 12.4, 6.3), (.3, 8, 10.6), (.5, 3.4, 17)], .05, '#252223', n=3); M.beam([(.5, 3.4, 16.8), (-.2, .6, 16.6), (-.7, -2.7, 19)], .05, '#252223', n=3); M.beam([(-.7, -2.7, 18), (0, -5, 14.0), (.6, -7.3, 13)], .05, '#252223', n=3)
    H = Gal(18, 2, 2, 1)
    for my, tp, u0 in ((3.7, 10, .27), (-2.0, 11, .6)):
        for s in (-1, 1):
            for i in range(3):
                f = H.side(u0 + i * .04, 1)
                M.beam([(s * f[0], f[1], f[2]), (s * .25, my, tp)], .05, '#252223', n=3)
    for x in (-3.3, 3.4):         # cages at the yard's end, somebody's bones in one
        rod(M, (x, 3.95, 10.5), (x, 3.95, 9.5), .04, '#252223', n=3)
        for i in range(6):
            a = TAU * i / 6; M.beam([(x, 3.95, 9.5), (x + .42 * math.cos(a), 3.95 + .42 * math.sin(a), 9.05), (x + .38 * math.cos(a), 3.95 + .38 * math.sin(a), 8.0)], .05, '#4a4542', n=3)
        with M.at(x, 3.95, 8.0): M.turned([(-.06, .42), (.04, .42)], 6, '#4a4542')
    M.chunk(3.4, 3.95, 8.35, .17, .17, .19, 'bone', n=12, sq=1)
    return M.finish('galleonrig', shade=.3, reach=.8, rays=32, wet=None, rise=(.9, 1.1))


YARDS = [(4.2, 10.6, 3.6, .25), (4.0, 15.6, 2.2, -.3), (-1.8, 11.8, 3.9, -.35), (-2.2, 17.6, 2.3, .4)]


def galleonsails():
    """torn in long strips, each at its own height: you see the sky between them"""
    M = Model(92)
    for q, ((y, z, w, t), z0, w0, by, nv) in enumerate(zip(YARDS, (4.6, 11.3, 5.2, 12.6), (4.2, 3.2, 4.5, 3.4), (1.5, 1.0, 1.7, 1.1), (6, 4, 6, 4))):
        L = [[.95, .7, .9, .45, .88, 1, .6, .92], [.9, .55, 1, .7, .95, .5], [.6, .95, .8, 1, .42, .9, .75, .98], [1, .6, .9, .45, .85, .7], [.8, 1, .5, .9, .65]][q]
        sail(M, (-w, y + .06, z - t - .1), (w, y + .06, z + t - .1), (w0, y + .1, z0 + t), (-w0, y + .1, z0 - t), (0, by, 0), 5, nv, lambda i, j: ['#2d2b31', '#343238', '#28262b'][j % 3], t=.035, torn=lambda j, L=L: L[j])
    # along her: a torn jib, and aft a black sail with the skull. Seen from the side these say who she is
    k = lambda i, j: '#302e35' if j % 2 else '#2a282e'
    sail(M, (.5, 4.0, 15.6), (.5, 3.6, 15.4), (.6, 4.6, 6.2), (.1, 12.0, 6.7), (.8, 0, 0), 4, 5, k, t=.035, torn=lambda j: [.97, .8, 1, .7, .92][j])
    S = sail(M, (.3, -6.75, 12.3), (.5, -10.7, 15.0), (.4, -12.1, 9.2), (.3, -6.75, 9.45), (.8, 0, 0), 3, 3, k, t=.035, edge=0); sign(M, S, SKULL, .5, .5, 3.5, 4.7, 4.4, '#d8ccb0')
    for i, l in enumerate((1.3, .6, 1.7, .9, 1.2, .5)):
        y = -7.2 - .88 * i; M.hull([(.3, y + .42, 9.3), (.34, y + .42, 9.3), (.3, y - .42, 9.25), (.34, y - .42, 9.25), (.45, y - .1, 9.2 - l), (.48, y - .1, 9.2 - l)], k(0, i))
    return M.finish('galleonsails', shade=.25, reach=.8, rays=32, wet=None, rise=(.9, 1.1))


def galleonglow():
    M = Model(93); H = Gal(18, 2, 2, 1)
    for s in (-1, 1):
        x, y, z = H.side(.085, .78); print('EYE', round(s * (x + .1), 2), round(z, 2), round(-y - .25, 2))
        with M.at(s * (x + .06), y, z, rz=-s * .6): M.hull([(-.08, -.42, .02), (.08, -.42, .02), (-.08, .42, -.16), (.08, .42, -.16), (-.08, -.36, .3), (.08, -.36, .3), (-.08, .36, .1), (.08, .36, .1)], '#ff5a2e')
        for u in PORTS:
            x, y, z = H.side(u, .62)
            with M.at(s * (x + .13), y, z): M.box(.1, .84, .76, '#ff6a2a', 1.25, plane=0)
    b, s_, k, y = H.st(1); y -= .1
    for z, L in ((s_ - 1.0, (1,)), (s_ - 2.35, (0, 2)), (s_ - 3.65, (3,))):
        for i in range(4):
            with M.at((i - 1.5) * .84, y - .18, z): M.box(.52, .06, .72, '#9fe0a0' if i in L else '#141213', plane=0)
            if i in L: print('LIT', (i - 1.5) * .84, round(z, 2), round(-y + .2, 2))
    with M.at(0, y - .22, s_ + 1.5): M.box(.34, .34, .36, '#9fe0a0', plane=0)
    return M.finish('galleonglow', shade=0, wet=None, rays=8, rise=(1, 1))


MODELS = {
    'sloop': ('ship', sloop, 0), 'smack': ('ship', smack, 0), 'cutter': ('ship', cutter, 0), 'cog': ('ship', cog, 0), 'lugger': ('ship', lugger, 0),
    'racer': ('ship', racer, 0), 'pirate': ('ship', pirate, 0), 'tradecog': ('ship', tradecog, 0),
    'fisher': ('prop', fisher, 0), 'tow': ('ship', tow, 0), 'ferry': ('ship', ferry, 0), 'barge': ('ship', barge, 0), 'wreck': ('ship', wreck, 0), 'phantom': ('ship', phantom, 0),
    'flag hull': ('big', flaghull, 0), 'flag rig': ('big', flagrig, 0), 'flag sails': ('big', flagsails, 0),
    'galleon hull': ('big', galleonhull, 0), 'galleon rig': ('big', galleonrig, 0), 'galleon sails': ('big', galleonsails, 0), 'galleon glow': ('big', galleonglow, 0),
    'dinghy': ('prop', dinghy, 0), 'paper boat': ('crowd', paper, 0),
}
_f = [q for q in FISH[:3]]
SQ = [((-2.5, .82, 6.6), (2.5, .82, 6.6), (2.75, .9, 2.35), (-2.75, .9, 2.35), (0, 1.1, 0), 'stripes')]
FARS = {
    'sloop': farboat(HS['sloop'], gaff_far(mark=[SUN[0]], markc='@4'), [(.45, 7.3, .18)]),
    'smack': farboat(HS['smack'], gaff_far(.8, 6.9, 6.0, mark=_f) + [((.02, -2.82, 3.85), (.1, -3.4, 4.0), (.2, -4.2, 1.9), (.02, -2.82, 1.85), (.2, 0, 0), '@2')], [(.8, 6.9, .18)]),
    'cutter': farboat(HS['cutter'], gaff_far(.45, 7.9, 6.8, mark=CROWN, markc='gold') + [((.02, .7, 7.55), (.03, .65, 7.55), (.46, 1.95, 3.2), (.02, 4.55, 2.02), (.3, 0, 0), 'cream')], [(.45, 7.9, .18)], '#2f5f4a'),
    'cog': farboat(HS['cog'], SQ, [(.45, 7.4, .24)]),
    'lugger': farboat(HS['lugger'], [((.14, 2.05, 4.75), (.32, -1.92, 7.05), (.4, -2.85, 1.75), (.12, 1.75, 1.7), (.55, 0, 0), '@2')], [(.7, 6.7, .18)], '#241d1c'),
}
LEVELS = {k: (-.3, 0, .3, .6) for k in MODELS}
for k in ('paper boat', 'phantom', 'flag rig', 'flag sails', 'galleon rig', 'galleon sails', 'galleon glow'): LEVELS[k] = None
LEVELS['flag hull'] = LEVELS['galleon hull'] = (-.8, 0, .8)
