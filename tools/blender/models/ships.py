"""Stage 3, boats and ships. One hull, one sail, one sailor; every ship her own outline.
The bow is +y (the game's -z), the water z = 0. '@1' hull, '@2' sail, '@3' stripe, '@4' pennant: the game's own colours (bakedShip)."""
from kit import *
from small_things import rod, coil, pennant

SKIN = '#e0aa82'
BIG = 1.28   # everybody a size too big for the boat: the captain is too


class Hull:
    """st(u): half beam, sheer, keel, y, for u from bow (0) to stern (1). Lofted as one skin: side, rail, inside, deck"""
    def __init__(self, L, b, free, deep, bow=.6, stern=.22, full=.62, taper=.24, y0=None, deck=.42, tuck=.55, nose=.42, rake=.3):
        self.__dict__.update(L=L, b=b, free=free, deep=deep, bow=bow, stern=stern, full=full, taper=taper, y0=L / 2 if y0 is None else y0, deck=deck, tuck=tuck, nose=nose, rake=rake)

    def st(self, u):
        w = math.sin(math.pi / 2 * min(1, (u + .02) / .5)) ** self.full if u < .48 else 1 - self.taper * ((u - .48) / .52) ** 1.8
        s = self.free + self.bow * (1 - u) ** 2.4 + self.stern * u ** 3
        k = -self.deep + (self.deep + .25) * max(0, 1 - u / .22) ** 2.2 + self.tuck * self.deep * max(0, (u - .7) / .3) ** 1.6
        return self.b * w, s, k, self.y0 - self.L * u

    def side(self, u, t, out=0):
        """a point on the skin: t 0 the keel, 1 the rail"""
        b, s, k, y = self.st(u)
        T = [(0, .05, 0), (.3, .66, .12), (.55, .97, .38), (.78, 1.04, .72), (1, 1.02, 1)]
        for (a, x0, z0), (c, x1, z1) in zip(T, T[1:]):
            if t <= c:
                q = (t - a) / (c - a)
                return (b * (x0 + (x1 - x0) * q) + out, y + self.rake * (1 - u) ** 6 * t, k + (s - k) * (z0 + (z1 - z0) * q))
        return (b * 1.02 + out, y, s)

    def build(self, M, top='@1', mid='@1:.88', low='#6a3428', stripe='@3', rail='dark', deckc=('wood', 'woodL'), inner='woodM', N=14, rw=.13, thick=.14, lap=0, wale=.085, walec=None, knob=None, u1=1.0, us=None, D=5, side=None):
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
                for t, w, wc in ((.79, wale, (walec or (rail, rail))[0]), (.55, wale * .8, (walec or (rail, rail))[1])):
                    M.beam([(s * (self.side(u, t)[0] + w * .25), self.side(u, t)[1], self.side(u, t)[2]) for u in us], w, wc, n=4)
        # stem, from the keel up over the bow
        pts = [self.side(.3, 0), self.side(.14, 0), self.side(.06, 0), self.side(0, .0), self.side(0, .5), self.side(0, 1)]
        P = [Vector((0, y + (.07 if i > 2 else 0), z - (.03 if i < 3 else 0))) for i, (x, y, z) in enumerate(pts)]
        q, e = P[-1], self.nose
        if e < .5: M.beam(P + [q + Vector((0, .1, e))], .17, rail, up=(1, 0, 0), end=.14)
        else:               # a nose: it curls up and looks back at you, a collar of rope round it
            M.beam(P + [q + Vector(v) * e for v in ((0, .2, .45), (0, .16, .95), (0, -.1, 1.25))], .22, rail, up=(1, 0, 0), end=.15)
            M.chunk(0, q.y - .1 * e, q.z + 1.3 * e, .24, .24, .24, knob or '@4', n=14, sq=1)
            with M.at(0, q.y + .16 * e, q.z + .34 * e, rx=-.35): M.turned([(-.13, .27), (-.05, .33), (.05, .33), (.13, .27)], 9, '#dcc186')
        if u1 == 1.0:       # the board at the stern, a little higher than the rail, and the rudder
            b, s, k, y = self.st(1)
            O = [self.side(1, t) for t in (.3, .55, .78, 1)]
            O = [(x + .03, z) for x, _, z in O] + [(b * .55, s + .2)]
            poly = [(-x, z) for x, z in O] + [(x, z) for x, z in O[::-1]]
            M.loft([[(x, y - .1, z) for x, z in poly], [(x, y + .02, z) for x, z in poly]], rail, plane=.02)
            M.loft([[(x * .84, y - .13, z * .9 + s * .08) for x, z in poly], [(x * .84, y - .09, z * .9 + s * .08) for x, z in poly]], '@1:.95' if top[0] == '@' else top)
            with M.at(0, y - .16, 0): M.hull([(-.045, 0, s + .1), (.045, 0, s + .1), (-.045, -.16, s), (.045, -.16, s), (-.045, -.4, k - .1), (.045, -.4, k - .1), (-.045, 0, k - .1), (.045, 0, k - .1)], rail)


def eyes(M, H, u=.1, t=.74, r=.36, lid=.3, tilt=0, lidc='@1', look=(.12, -.05), white='white', iris='#2b2320', ring='#7a4a30', out=0):
    """painted on the bow for luck, as on the boats of Malta; here they are round, and each has her own mood.
    lid: how far shut (0 wide open, 1 asleep); tilt: > 0 cross (low at the nose), < 0 worried; look: (ahead, up)"""
    for s in (-1, 1):
        L = lid
        V = lambda q: Vector((s * q[0], q[1], q[2]))
        p = V(H.side(u, t)); fw = (V(H.side(u - .05, t)) - V(H.side(u + .06, t))).normalized(); up = V(H.side(u, t + .12)) - V(H.side(u, t - .12))
        n = fw.cross(up).normalized()
        if n.x * s < 0: n = -n
        n = (n + Vector((0, .12, .3))).normalized(); fw = (fw - n * fw.dot(n)).normalized()
        up = n.cross(fw).normalized()
        if up.z < 0: up = -up
        at = lambda a, b, h: p + n * out + fw * a * r + up * b * r + n * h * r
        disc = lambda R, m=12, x=0, y=0: [[at(x + q * math.cos(TAU * i / m), y + q * math.sin(TAU * i / m), h) for i in range(m)] for q, h in R]
        M.loft(disc([(1.14, -.5), (1.14, .06), (1.0, .14)]), ring)
        M.loft(disc([(1.02, .0), (.98, .18), (.7, .32), (.4, .37)]), white)
        M.loft(disc([(.68, .1), (.66, .36), (.46, .45)], 11, *look), iris)
        M.loft(disc([(.26, .3), (.23, .5)], 7, look[0] + .22, look[1] + .26), 'white')
        M.loft(disc([(.12, .3), (.1, .49)], 5, look[0] - .24, look[1] - .26), 'white')
        if L > 0:
            c = 1 - 2 * L; Q = []
            ct, st = math.cos(-tilt), math.sin(-tilt); ro = lambda a, b, h: at(a * ct - b * st, a * st + b * ct, h)
            g = math.asin(max(-.98, min(.98, c / 1.16)))
            for k in range(9):
                w = g + (math.pi - 2 * g) * k / 8
                Q += [ro(1.16 * math.cos(w), 1.16 * math.sin(w), -.1), ro(1.12 * math.cos(w), max(c, 1.12 * math.sin(w)), .2), ro(.72 * math.cos(w), max(c, .72 * math.sin(w)), .46)]
            M.hull(Q, lidc)
            x = 1.1 * math.cos(g); M.beam([ro(-x, c, .2), ro(-x * .55, c, .46), ro(x * .55, c, .46), ro(x, c, .2)], .045 * r / .3, ring, n=4)


def grin(M, H, U, t0=.5, w=.1, d=.05, gum='#7a1f1c', tooth='white', up=2.2, e0=.02):
    """a mouth full of teeth round the bow"""
    m0 = sum(U) / len(U) * .6; c = lambda u: t0 + up * (u - m0) ** 2
    for s in (-1, 1):
        P = lambda u, t, o: Vector((s * (H.side(u, t, o)[0]), H.side(u, t)[1] + o * .3, H.side(u, t)[2]))
        M.loft([[P(u, c(u) - w, e0), P(u, c(u) + w, e0), P(u, c(u) + w, e0 + d), P(u, c(u) - w, e0 + d)] for u in U], gum)
        for a, b in zip(U, U[1:]):
            m = (a + b) / 2; e = e0 + d
            M.hull([P(a, c(a) + w, e), P(b, c(b) + w, e), P(m, c(m) - w * .5, e + d), P(a, c(a) + w, e + d), P(b, c(b) + w, e + d)], tooth)
            if b < U[-1]: M.hull([P(m, c(m) - w, e), P(b + (b - a) / 2, c(b) - w, e), P(b, c(b) + w * .3, e + d * .8), P(m, c(m) - w, e + d), P(b + (b - a) / 2, c(b) - w, e + d)], tooth)


def sailor(M, x, y, z, rz=0, s=1.0, coat='#7a3a2e', hat='cap', hatc='navy', beard=None, hair='#5a3a24', arms=None, stand=False, legs='#4a4238', skin=SKIN, scarf=None):
    """a cousin of the captain: half of him is head. Round, a button nose, pink cheeks. Looks to +y. z: the seat, or the deck when he stands"""
    with M.at(x, y, z, rz=rz, s=s * BIG):
        up = .44 if stand else 0
        for q in (-1, 1):
            if stand:
                M.beam([(q * .15, 0, 0), (q * .15, .0, up + .08)], .14, legs, n=6)
                with M.at(q * .15, .06, .07): M.box(.23, .36, .16, 'dark', plane=.03)
            else:
                M.beam([(q * .15, .0, .1), (q * .16, .36, .1), (q * .16, .4, -.2)], .13, legs, n=5)
                with M.at(q * .16, .46, -.22): M.box(.22, .34, .17, 'dark', plane=.03)
        def ring(w, d, h): return [(w * a, d * b, up + h) for a, b in ((1, .5), (.55, 1), (-.55, 1), (-1, .5), (-1, -.5), (-.55, -1), (.55, -1), (1, -.5))]
        M.loft([ring(.3, .26, -.02), ring(.38, .33, .12), ring(.35, .29, .36), ring(.2, .17, .58)], coat, plane=0)
        A = arms or (lambda q: (q * .36, .42, .3))
        for q in (-1, 1):
            h = Vector(A(q)); h.z += up; sh = Vector((q * .3, 0, .44 + up)); el = (sh + h) / 2 + Vector((q * .1, -.05, -.07 if h.z < sh.z else 0))
            M.beam([sh, el, h], .125, coat, n=6, end=.11); M.chunk(*h, .13, .13, .13, skin, n=8, sq=1)
        with M.at(0, .03, up + .86, s=1.3):
            O = lambda w, d, h, n=10: [(w * math.cos(TAU * (i + .5) / n), d * math.sin(TAU * (i + .5) / n), h) for i in range(n)]
            M.loft([O(.15, .14, -.26), O(.26, .245, -.15), O(.285, .27, .02), O(.25, .235, .19), O(.12, .12, .28)], skin)
            M.chunk(0, .3, -.03, .085, .085, .08, '#e59a78', n=10, sq=1)
            for q in (-1, 1):
                with M.at(q * .115, .255, .07, rz=-q * .35): M.box(.07, .03, .115, 'ink', plane=0)
                M.chunk(q * .185, .2, -.06, .06, .05, .045, '#e98b74', n=7, sq=1)
                M.chunk(q * .29, -.0, .0, .05, .06, .08, skin, n=7, sq=1)
            if beard: M.hull([(-.25, .04, .0), (.25, .04, .0), (-.24, .22, -.09), (.24, .22, -.09), (-.09, .32, -.1), (.09, .32, -.1), (-.18, .29, -.27), (.18, .29, -.27), (0, .24, -.42), (-.2, .05, -.26), (.2, .05, -.26)], beard)
            elif hat != 'hood': M.loft([O(.27, .25, -.12), O(.31, .29, .03), O(.27, .26, .2)], lambda i, j: hair, k=1) if False else M.hull([(q * .28, y_, h) for q in (-1, 1) for y_, h in ((-.2, -.15), (.02, -.08), (.06, .16), (-.2, .2))] + [(-.12, -.31, 0), (.12, -.31, 0)], hair)
            if hat == 'cap':
                M.turned([(.13, .3), (.19, .33), (.32, .37), (.41, .27)], 9, hatc); M.chunk(0, 0, .43, .07, .07, .06, 'cream', n=8, sq=1)
                with M.at(0, .31, .17, rx=-.15): M.box(.4, .2, .055, 'ink', plane=.02)
            elif hat == 'straw':
                M.turned([(.11, .6), (.17, .63), (.21, .32), (.4, .24)], 10, '#e8c75a'); M.turned([(.2, .335), (.28, .315)], 10, 'red')
            elif hat == 'scarf':
                M.turned([(.06, .3), (.18, .325), (.34, .2)], 9, hatc)
                with M.at(.22, -.28, .08, rz=.4): M.box(.17, .15, .25, hatc, plane=.03)
            elif hat == 'tricorn':
                M.turned([(.14, .32), (.4, .24)], 9, hatc)
                for k in range(3):
                    with M.at(rz=TAU * k / 3 + math.pi):
                        with M.at(0, -.32, .26, rx=.25): M.box(.66, .09, .26, hatc, 1.25, plane=.03)
            elif hat == 'hood':
                M.loft([[(w * math.cos(TAU * j / 8), -.05 + d * math.sin(TAU * j / 8), h) for j in range(8)] for w, d, h in ((.34, .3, -.34), (.36, .33, 0), (.31, .3, .24), (.1, .12, .46))], hatc)
                with M.at(0, .235, 0): M.box(.36, .1, .36, skin, plane=.04)
                for q in (-1, 1):
                    with M.at(q * .09, .29, .03): M.box(.07, .02, .11, 'ink', plane=0)
        if scarf: M.turned([(up + .5, .26), (up + .64, .22)], 9, scarf)


def cat(M, x, y, z, rz=0, s=1.0, c='#d98a3e', belly='cream', eye='ink'):
    with M.at(x, y, z, rz=rz, s=s):
        M.turned([(0, .2), (.14, .24), (.36, .16), (.46, .1)], 8, c); M.chunk(0, .13, .2, .11, .1, .15, belly, n=8, sq=1)
        for q in (-1, 1): M.chunk(q * .1, .2, .05, .07, .1, .05, belly, n=7, sq=1)
        M.chunk(0, .06, .6, .23, .2, .19, c, n=18, sq=1); M.chunk(0, .22, .55, .09, .07, .06, belly, n=8, sq=1)
        for q in (-1, 1):
            M.hull([(q * .06, .04, .72), (q * .21, .04, .68), (q * .13, -.03, .72), (q * .17, .03, .92)], c)
            with M.at(q * .09, .235, .64): M.box(.05, .03, .075, eye, plane=0)
        M.beam([(0, -.18, .06), (.24, -.3, .1), (.36, -.2, .36), (.28, -.16, .56)], .065, c, n=5, end=.05)


def dog(M, x, y, z, rz=0, s=1.0, c='#c99a63', ear='#7a4a2e', scarf='red'):
    with M.at(x, y, z, rz=rz, s=s):
        M.turned([(0, .22), (.16, .25), (.42, .17), (.52, .13)], 8, c); M.turned([(.42, .2), (.52, .18)], 8, scarf)
        for q in (-1, 1): M.beam([(q * .1, .14, .36), (q * .11, .22, .02)], .075, 'cream', n=5)
        M.chunk(0, .06, .72, .22, .22, .2, c, n=18, sq=1); M.chunk(0, .28, .66, .12, .14, .1, 'cream', n=10, sq=1); M.chunk(0, .42, .7, .055, .05, .045, 'ink', n=7, sq=1)
        for q in (-1, 1):
            M.chunk(q * .23, .02, .66, .06, .11, .19, ear, n=9, sq=1)
            with M.at(q * .09, .245, .8): M.box(.055, .03, .075, 'ink', plane=0)
        M.beam([(0, -.2, .08), (0, -.36, .2), (0, -.36, .42)], .05, c, n=5, end=.03)


def gull(M, x, y, z, rz=0, s=1.0, hat=None, c='white', wing='#9fb0ba', beak='#f0a030'):
    with M.at(x, y, z, rz=rz, s=s):
        for q in (-1, 1): M.beam([(q * .07, 0, .2), (q * .07, .02, 0)], .025, beak, n=4)
        M.chunk(0, -.03, .32, .17, .28, .17, c, n=16, sq=1); M.hull([(-.07, -.25, .36), (.07, -.25, .36), (-.05, -.5, .4), (.05, -.5, .4), (0, -.3, .28)], '#3b444c')
        for q in (-1, 1): M.hull([(q * .13, .13, .4), (q * .18, .0, .3), (q * .18, -.2, .34), (q * .1, -.42, .4), (q * .12, -.05, .45)], wing)
        M.chunk(0, .17, .56, .14, .15, .14, c, n=14, sq=1); M.hull([(-.045, .28, .56), (.045, .28, .56), (0, .28, .5), (0, .28, .6), (0, .5, .52)], beak)
        for q in (-1, 1): M.chunk(q * .1, .25, .6, .03, .03, .035, 'ink', n=6, sq=1)
        if hat: M.turned([(.64, .17), (.67, .17), (.69, .11), (.82, .1)], 7, hat) if False else M.loft([[(q * math.cos(TAU * i / 7), .15 + q * math.sin(TAU * i / 7), h) for i in range(7)] for q, h in ((.19, .65), (.19, .68), (.11, .7), (.1, .84))], hat)


def parrot(M, x, y, z, rz=0, s=1.0, c='#d8402f', wing='#2f7fc0'):
    with M.at(x, y, z, rz=rz, s=s):
        M.chunk(0, 0, .22, .13, .13, .22, c, n=14, sq=1); M.chunk(0, .05, .5, .13, .14, .13, c, n=14, sq=1)
        M.hull([(-.05, .15, .53), (.05, .15, .53), (0, .15, .44), (0, .3, .47), (0, .26, .38)], '#f2c84a')
        for q in (-1, 1): M.chunk(q * .12, -.04, .22, .05, .11, .19, wing, n=8, sq=1); M.chunk(q * .1, .12, .54, .04, .04, .05, 'white', n=6, sq=1); M.chunk(q * .125, .145, .54, .022, .022, .03, 'ink', n=5, sq=1)
        M.beam([(0, -.08, .12), (0, -.26, -.22)], .06, '#f2c84a', n=4, end=.03)


def hen(M, x, y, z, rz=0, s=1.0, c='white'):
    with M.at(x, y, z, rz=rz, s=s):
        M.chunk(0, 0, .22, .18, .25, .2, c, n=16, sq=1); M.hull([(-.05, -.16, .3), (.05, -.16, .3), (0, -.36, .52), (0, -.2, .22)], c); M.chunk(0, .2, .46, .1, .1, .14, c, n=10, sq=1)
        M.hull([(-.03, .28, .47), (.03, .28, .47), (0, .4, .44), (0, .28, .42)], '#f0a030'); M.chunk(0, .2, .62, .035, .1, .06, 'red', n=7, sq=1); M.chunk(0, .29, .37, .03, .03, .05, 'red', n=5, sq=1)
        for q in (-1, 1): M.chunk(q * .085, .26, .5, .02, .025, .025, 'ink', n=5, sq=1)


def bunting(M, a, b, n=7, sag=.5, cols=('red', '#f2c84a', 'teal', 'cream')):
    """little flags on a line"""
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i / n) - Vector((0, 0, sag * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]
    M.beam(P, .03, '#6b4830', n=3)
    for i in range(n):
        p, q = P[i].lerp(P[i + 1], .14), P[i].lerp(P[i + 1], .86); m = (p + q) / 2 - Vector((0, 0, .42)); e = Vector((.02, 0, 0))
        M.hull([p + e, q + e, m + e, p - e, q - e, m - e], cols[i % len(cols)])


def buoyring(M, x, y, z, r=.34, s=1):
    """a life ring hung on the side"""
    for i in range(8):
        a, b = TAU * i / 8, TAU * (i + 1) / 8; M.beam([(x, y + r * math.cos(a), z + r * math.sin(a)), (x, y + r * math.cos(b), z + r * math.sin(b))], .11, 'red' if i % 2 else 'white', n=6)


def sail(M, a, b, c, d, by, nu=4, nv=4, col=None, t=.022, torn=None, edge=.06, edgec='#6b4830', roach=0):
    """cloth between four corners: a, b along the head, d, c along the foot; by: how it blows out. Sewn from broad cloths"""
    a, b, c, d, by = [Vector(q) for q in (a, b, c, d, by)]
    col = col or (lambda i, j: '@2')
    n = by.normalized() * t
    def at(u, v):
        p = a.lerp(b, v).lerp(d.lerp(c, v), u)
        p = p + (b - a + c - d).normalized() * roach * math.sin(math.pi * u) * (2 * v - 1 if roach > 0 else 0) + (Vector((0, roach, 0)) * math.sin(math.pi * u) * v if roach < 0 else Vector((0, 0, 0)))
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


def rig_gaff(M, y=.35, top=6.5, jibs=1, wood='woodM', head=5.9, low=2.45, mark=None, markc='cream', band=None, tip=(2.95, 3.0), size=1.75, belly=.95):
    """short and fat: a mast like a tree, a sail like a pillow, the jib tied to her nose. tip: (y, z) of the nose"""
    mast(M, y, .3, top, .27, 'wood')
    for z in (low - .6, low + 1.5):
        with M.at(0, y, 0): M.turned([(z, .31), (z + .24, .3)], 8, '#dcc186')
    rod(M, (.04, y - .1, low - .18), (.4, -2.75, low + .06), .16, wood, n=6); rod(M, (.05, y - .1, head - 1.55), (.5, -1.75, head + .16), .145, wood, n=6)
    S = sail(M, (.06, y - .2, head - 1.65), (.5, -1.62, head - .02), (.4, -2.6, low + .26), (.05, y - .2, low + .06), (belly, 0, 0), 4, 3, lambda i, j: (band or '@2') if i == 0 else '@2', edge=.075, roach=-.35)
    if mark: sign(M, S, mark, .58, .52, size, 2.75, 3.0, markc)
    sail(M, (.02, y + .24, top - .75), (.04, y + .16, top - .75), (.5, y + .55, low - .1), (0, tip[0] - .1, tip[1]), (belly * .75, 0, 0), 3, 2, lambda i, j: '@2:1.03', edge=.07)
    if jibs > 1: sail(M, (.02, y + .28, top - .1), (.03, y + .22, top - .1), (.5, y + 1.25, 3.6), (.02, tip[0], tip[1] + .15), (belly * .5, 0, 0), 3, 2, lambda i, j: 'cream', edge=.07)


def finish(M, name): return M.finish(name, shade=.55, reach=.8, rays=72, wet=(-.05, .2), rise=(.86, 1.1))


# ------------------------------------------------------------------ working boats
HS = dict(sloop=Hull(5.3, 1.62, 1.2, .55, bow=1.15, stern=.62, deck=.75, nose=.62, rake=.5), smack=Hull(5.2, 1.66, 1.1, .55, bow=1.3, stern=.55, deck=.7, nose=.6, rake=.5),
          cutter=Hull(5.6, 1.46, 1.3, .6, bow=1.05, stern=.62, deck=.8, nose=.62, rake=.5), cog=Hull(5.2, 2.0, 1.3, .6, bow=1.0, stern=.85, full=.5, taper=.16, deck=.8, nose=.75, rake=.5),
          lugger=Hull(5.7, 1.42, .95, .5, bow=1.35, stern=.8, deck=.6, nose=.62, rake=.55))
ORANGE_ = '#e08a3a'


def sloop():
    """a pedlar, loaded till she groans and half asleep: a tower of goods, the ship's cat on top of it, flags for no reason"""
    M = Model(60); H = HS['sloop']; H.build(M, stripe='cream', walec=('@4', '#f2c84a'), low='#8a3f30', rail='#8a5a38'); rig_gaff(M, mark=SUN, markc='@4', band='@4')
    eyes(M, H, .135, .76, .52, .2, -.2, look=(.1, -.02))
    box_(M, -.6, -.45, 1.3, 1.15, 1.15, 1.05, .06); box_(M, .66, -.5, 1.2, 1.0, 1.0, .9, -.1, '#c08a50')
    cask(M, .6, .75, 1.25, 1.2); cask(M, -.6, .7, 1.2, 1.15, '#a5703c')
    M.chunk(.7, -.5, 1.9, .5, .44, .3, '#d4c69c', n=16, sq=.8); cat(M, -.62, -.42, 1.84, 1.3, 1.25)
    sailor(M, -.35, -1.85, 1.25, coat='#c8472f', hatc='#33456b', beard='#8a5a34', arms=lambda q: (q * .34, .36 if q < 0 else -.1, .3))
    pennant(M, 0, .28, 6.2, 1.5, .85, '@4')
    return finish(M, 'sloop')


def smack():
    """a fishing smack with eyes as big as plates; a fish as long as a man hung up to show, and a gull that takes an interest"""
    M = Model(61); H = HS['smack']; H.build(M, stripe='cream', walec=('@4', 'teal'), low='#5a3a30', rail='#7a4a30', knob='teal'); rig_gaff(M, mark=FISH, markc='cream', tip=(2.9, 2.95), size=2.0)
    eyes(M, H, .135, .76, .54, .0, look=(.1, .12))
    M.chunk(.1, -.75, 1.25, 1.05, .8, .62, '#5f9f88', n=26, sq=.85); M.chunk(-.25, -.55, 1.75, .55, .5, .32, '#72b39a', n=16, sq=.85)
    for k in range(6):
        a = TAU * k / 6 + .3; M.chunk(.1 + 1.08 * math.cos(a), -.75 + .86 * math.sin(a), 1.22 + .08 * (k % 2), .22, .22, .21, ORANGE_, n=12, sq=1)
    with M.at(-1.05, 1.15, 2.2, rz=.2):
        M.loft([[(d * math.cos(TAU * j / 8), w * math.sin(TAU * j / 8), z) for j in range(8)] for z, w, d in ((-.95, .1, .08), (-.78, .3, .2), (-.35, .42, .27), (.15, .34, .22), (.6, .12, .1), (.7, .09, .07))], lambda i, j: '#7fb0c8' if j in (0, 1, 2, 3) else '#e8eee8')
        M.hull([(-.04, -.07, .66), (.04, .07, .66), (-.03, -.42, 1.05), (.03, -.42, 1.05), (-.03, .42, 1.05), (.03, .42, 1.05)], '#5f93ad')
        for q in (-1, 1): M.chunk(q * .19, .1, -.6, .06, .1, .1, 'white', n=8, sq=1); M.chunk(q * .235, .11, -.6, .035, .05, .05, 'ink', n=7, sq=1)
    M.beam([(-1.05, 1.15, 2.95), (-1.0, 1.1, 3.3), (-.1, .7, 3.6)], .07, 'dark', n=4)
    sailor(M, -.35, -1.8, 1.2, coat='#e8b23a', hatc='#3f6a62', beard='#a89f90')
    gull(M, 0, 2.72, 3.36, math.pi - .5, 1.25)
    pennant(M, 0, .28, 6.2, 1.5, .85, '@4')
    return finish(M, 'smack')


def cutter():
    """the crown's cutter: she looks down on you. White and gold, a popgun on each side, the captain's dog in charge"""
    M = Model(62); H = HS['cutter']; H.build(M, low='#2f6f5a', stripe='@4', walec=('gold', '#c8472f'), deckc=('woodL', '#dcae76'), rail='#33456b', knob='gold'); rig_gaff(M, top=7.0, head=6.4, low=2.55, jibs=2, mark=CROWN, markc='gold', band='gold', tip=(3.1, 3.0), size=2.0)
    eyes(M, H, .135, .77, .48, .4, .14, lidc='@4', look=(.05, -.12))
    for s in (-1, 1):
        with M.at(s * .85, -.05, 1.05): M.box(.62, .62, .4, '#c8472f', plane=.06)
        M.beam([(s * .4, -.05, 1.5), (s * 1.2, -.05, 1.56), (s * 1.95, -.05, 1.62)], .27, '#d9a544', n=9, end=.23); M.beam([(s * 1.84, -.05, 1.61), (s * 2.02, -.05, 1.62)], .31, '#f0c765', n=9)
        M.chunk(s * .36, -.05, 1.5, .16, .16, .16, '#f0c765', n=9, sq=1)
    sailor(M, -.35, -1.95, 1.3, coat='#2f5590', hat='tricorn', hatc='#22304a', scarf='white')
    M.beam([(-.35, -2.15, 3.0), (-.3, -2.45, 3.35), (-.25, -2.75, 3.3)], .1, 'white', n=5, end=.04)
    dog(M, .5, -1.35, .85, .2, 1.35, scarf='#c8472f')
    pennant(M, 0, .28, 6.65, 2.2, .95, '@4')
    return finish(M, 'cutter')


def cog():
    """round as a cheese and kind to everybody: a castle at each end, hens in the one, a striped sail like a cushion"""
    M = Model(63); H = HS['cog']; H.build(M, stripe='#f2c84a', walec=('@3', 'cream'), low='#6a3428', rail='#7a4a30', knob='@3')
    eyes(M, H, .14, .76, .55, .1, -.22, look=(.12, .04))
    mast(M, .3, .3, 6.6, .32, 'wood')
    with M.at(0, .3, 0, rz=-.65):       # (braced round, so that you see the stripes from the side)
        rod(M, (-2.35, .36, 6.0), (2.35, .36, 6.0), .2, 'dark', n=7)
        sail(M, (-2.1, .42, 5.9), (2.1, .42, 5.9), (2.3, .5, 2.75), (-2.3, .5, 2.75), (0, 1.45, 0), 4, 5, lambda i, j: '@2' if j % 2 else '@3', edge=.09, roach=.22)
    for y, z, w, l in ((-1.95, 2.3, 3.2, 1.5), (1.75, 2.25, 2.7, 1.1)):
        with M.at(0, y, z - .25): M.box(w * .86, l * .84, .6, '@1:1.12', plane=.06)
        with M.at(0, y, z + .1): M.box(w, l, .22, 'woodL', plane=.05)
        for i in range(3):
            for q in (-1, 1):
                with M.at(-w / 2 + .26 + (w - .52) * i / 2, y + q * (l / 2 - .13), z + .42): M.box(.6, .27, .48, '#b9854f', plane=.06)
    cask(M, .75, -.55, 1.5, 1.5); box_(M, -.7, -.6, 1.4, 1.1, 1.0, 1.05, .08); M.chunk(-.7, -.6, 2.05, .5, .44, .26, '#d4c69c', n=16, sq=.8)
    for x, y, a, c in ((-.7, 1.7, 2.2, 'white'), (.75, 1.8, -1.2, '#c9793a'), (.1, 1.6, .3, 'white')): hen(M, x, y, 2.45, a, 1.25, c)
    sailor(M, -.2, -1.9, 2.5, coat='#4f8a5a', hatc='@3', beard='#d8c8b0', s=1.05)
    rod(M, (1.3, -2.55, 2.3), (1.3, -2.6, 3.3), .1, 'iron'); lantern(M, 1.3, -2.6, 3.6, 2.0)
    pennant(M, 0, .23, 6.3, 1.6, .85, '@4')
    return finish(M, 'cog')


def lugger():
    """a smuggler who looks away when you look at her: low and dark, more patch than sail, and what lies under the tarpaulin isn't dead"""
    M = Model(64); H = HS['lugger']; H.build(M, low='#241d1c', stripe='#4a3a34', walec=('#8a4a3a', '#5a6a5a'), deckc=('#6f5138', '#7d5c40'), inner='#4a3628', rail='#2f2521', knob='#8a4a3a')
    eyes(M, H, .135, .77, .48, .4, .16, look=(-.38, -.12), lidc='#4a3a34', white='#f2e3a8')
    mast(M, .55, .3, 6.2, .26, '#5a4030', 'iron')
    rod(M, (.1, 1.9, 4.5), (.34, -1.8, 6.7), .16, '#4a3426', n=6)
    S = sail(M, (.14, 1.75, 4.45), (.36, -1.72, 6.5), (.5, -2.65, 2.35), (.12, 1.45, 2.2), (.95, 0, 0), 4, 3, lambda i, j: '@2', edgec='#2a211c', edge=.075, roach=-.3)
    sign(M, S, [('#c9a45c', [(-.62, .1), (-.1, .16), (-.06, .7), (-.6, .62)]), ('#8a3f38', [(.14, -.62), (.68, -.55), (.62, -.05), (.1, -.14)]), ('#5f7f7a', [(.26, .45), (.72, .5), (.7, .98), (.22, .92)])], .5, .5, 1.7, 3.6, 3.7)
    M.hull([(-1.05, -.95, .8), (1.05, -.95, .8), (-1.0, 1.2, .8), (1.0, 1.2, .8), (-.8, -.5, 1.6), (.75, -.55, 1.5), (-.65, .8, 1.4), (.7, .7, 1.6), (0, .1, 2.0)], '#5f7a68', plane=.12)
    for y in (-.3, .55): M.beam([(-1.2, y, 1.0), (-.75, y, 1.6), (0, y, 1.98 - .2 * abs(y)), (.75, y, 1.6), (1.2, y, 1.0)], .065, '#c8b28a', n=4)
    for s in (-1, 1):       # oh dear
        M.beam([(s * .8, 1.0, 1.0), (s * 1.3, 1.15, 1.35), (s * 1.62, 1.1, 1.9), (s * 1.45, 1.0, 2.35), (s * 1.2, 1.0, 2.2)], .19, '#b0507a', n=6, end=.05, up=(0, 1, 0))
        for q in (.0, .33, .66): p = Vector((s * 1.36, 1.24, 1.38)).lerp(Vector((s * 1.62, 1.16, 2.1)), q); M.chunk(p.x + s * .1, p.y + .06, p.z, .07, .07, .07, '#f0b8c8', n=6, sq=1)
    sailor(M, -.35, -2.0, 1.1, rz=.3, coat='#3a4656', hat='hood', hatc='#2c3642')
    cat(M, .55, -1.7, .95, -.3, 1.3, '#2a2628', '#4a4446', '#f2d04a')
    pennant(M, 0, .48, 5.85, 1.3, .7, '@4')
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
            if mk and mk[0]: sign(M, S, mk[0], .58, .52, mk[2], 2.75, 3.0, mk[1])
        q = H.side(0, 1); M.beam([(0, q[1] - .1, q[2] - .3), (0, q[1] + .1, q[2] + 1.1 * H.nose)], .2, 'woodM', n=3)
        if extra: extra(M)
        return M.finish('far', rays=24, wet=(-.05, .2), rise=(.86, 1.1))
    return f


def gaff_far(y=.35, top=6.5, head=5.9, low=2.45, mark=None, markc='cream', tip=(2.95, 3.0), size=1.75):
    return [((.06, y - .2, head - 1.65), (.5, -1.75, head - .02), (.4, -2.8, low + .26), (.05, y - .2, low + .06), (.85, 0, 0), '@2', mark, markc, size), ((.02, y + .24, top - .75), (.04, y + .16, top - .75), (.5, y + .55, low - .1), (0, tip[0] - .1, tip[1]), (.6, 0, 0), '@2')]


# ------------------------------------------------------------------ hulls whose sails move by themselves (play/races.js: mkRival). The mast at y = .5
def racer():
    """a round little thing that thinks she is fast: eyes narrowed, chin out, a dog with his ears in the wind"""
    M = Model(65); H = Hull(5.1, 1.42, 1.2, .55, bow=.95, stern=.5, y0=2.75, deck=.8, taper=.3, nose=.55, rake=.55); H.build(M, stripe='@2', walec=('@1', '#f2c84a'), rail='#8a5a38', knob='#f2c84a')
    eyes(M, H, .135, .77, .48, .3, .3, look=(.3, .0))
    mast(M, .5, .7, 5.95, .22, 'wood')
    sailor(M, -.62, -1.35, 1.2, rz=-.3, coat='@1:1.15', hatc='@2', scarf='@2', arms=lambda q: (q * .3, .45, .36))
    dog(M, .1, 1.35, .82, .0, 1.35, scarf='@1')
    with M.at(0, -.45, .82): M.box(1.7, .34, .12, 'woodL', plane=.02)
    return finish(M, 'racer')


def pirate():
    """she grins. A mouth full of teeth painted round the bow, cross eyes over it, and a captain with a parrot on his hat"""
    M = Model(66); H = Hull(5.4, 1.62, 1.25, .55, bow=1.1, stern=.95, y0=2.95, deck=.8, nose=.55, rake=.6); H.build(M, top='#37323a', mid='#443d46', low='#6a2420', stripe='#b8382c', walec=('#1f1b1f', '#d9a544'), rail='#241f22', deckc=('#6f5138', '#7d5c40'), inner='#4a3628', knob='bone')
    eyes(M, H, .15, .8, .46, .34, .5, lidc='#4a4450', look=(.16, -.05), white='#ffe9a0', ring='#1a1618')
    grin(M, H, [.03, .075, .12, .165, .21, .255, .3])
    mast(M, .5, .7, 5.95, .26, '#4a3628', 'bone')
    for s in (-1, 1):
        M.beam([(s * .6, -.3, 1.45), (s * 1.3, -.3, 1.5), (s * 2.1, -.3, 1.52)], .28, '#4a4d55', n=9, end=.24); M.beam([(s * 1.98, -.3, 1.52), (s * 2.16, -.3, 1.52)], .32, '#5d616a', n=9)
        for i, u in enumerate((.36, .62, .72, .82)):
            x, y, z = H.side(u, 1); h = [.5, .34, .56, .4][(i + (s > 0)) % 4]
            with M.at(s * (x - .02), y, z + h / 2, rx=.12 * (-1) ** i): M.box(.15, .42, h + .2, ['#5a463a', '#6b5444'][i % 2], plane=.04)
    sailor(M, -.3, -1.85, 1.35, coat='#b8303a', hat='tricorn', hatc='#2a262a', beard='#3a2a24', s=1.08, arms=lambda q: (q * .42, .4, .5 if q > 0 else .25))
    M.beam([(.34, -1.3, 2.0), (.62, -.95, 2.7), (.62, -.8, 3.2)], .11, '#dfe6ea', n=4, end=.03)
    parrot(M, -.75, -1.95, 2.35, .3, 1.35)
    sailor(M, .55, 1.35, .82, rz=-.2, coat='#e8dcc0', hat='scarf', hatc='red', stand=True, s=.85, arms=lambda q: (q * .3, .3, .8 if q < 0 else .2), beard='#8a4a2a')
    rod(M, (.85, -2.3, 1.9), (.85, -2.4, 3.0), .1, 'iron'); lantern(M, .85, -2.4, 3.3, 2.0, '#ff9a5a')
    return finish(M, 'pirate')


def tradecog():
    """a sweet-shop that sails: striped awning, melons and lanterns, smiling with her eyes"""
    M = Model(67); H = Hull(5.2, 1.85, 1.2, .55, bow=1.05, stern=.7, y0=2.8, deck=.8, full=.5, taper=.16, nose=.62, rake=.5); H.build(M, stripe='#f2c84a', walec=('teal', '#d8503a'), low='#7a3f2c', rail='#8a5a38', knob='#d8503a')
    eyes(M, H, .14, .76, .54, .06, -.3, lidc='teal', look=(.05, .08))
    mast(M, .5, .7, 5.95, .22, 'wood')
    with M.at(0, -1.45, 0):
        for x in (-1.1, 1.1):
            for y in (-.75, .75): rod(M, (x, y, 1.1), (x, y, 2.75), .08, '#8a5a38')
        n = 7; R = []
        for y in (-1.0, 1.0):
            R.append([(-1.45 + 2.9 * j / n, y, 2.7 + .42 * math.sin(math.pi * j / n)) for j in range(n + 1)] + [(1.45 - 2.9 * j / n, y, 2.6 + .42 * math.sin(math.pi * j / n)) for j in range(n + 1)])
        c = lambda j: ['red', 'cream'][j % 2]
        M.loft(R, lambda i, j: c(j if j < n else 2 * n - j))
        for s in (-1, 1):
            for j in range(5): y = -.8 + .4 * j; M.hull([(s * 1.45, y - .2, 2.68), (s * 1.45, y + .2, 2.68), (s * 1.5, y - .2, 2.68), (s * 1.5, y + .2, 2.68), (s * 1.47, y - .1, 2.4), (s * 1.47, y + .1, 2.4)], c(j))
        for x, y in ((-1.25, 1.0), (1.25, 1.0)): lantern(M, x, y, 2.3, 1.3)
    sailor(M, 0, -1.75, 1.15, coat='#3f8f8a', hatc='#d8503a', beard='#efe4d0')
    with M.at(0, -.35, 1.2): M.box(2.3, .8, .2, 'woodL', plane=.03)
    for x, y, c, q in ((-.85, -.35, '#5f9a4a', .3), (-.3, -.3, 'ochre', .24), (.2, -.4, '#d8503a', .22), (.62, -.3, '#f2c84a', .24), (1.0, -.4, '#8a5aa0', .2)): M.chunk(x, y, 1.3 + q * .8, q, q, q * .95, c, n=14, sq=1)
    cask(M, -.6, 1.05, 1.25, 1.2); cat(M, .5, 1.15, .85, .4, 1.35, 'white', '#e8dcc8')
    return finish(M, 'tradecog')


# ------------------------------------------------------------------ boats with a story
def fisher():
    """he was here before you and he will be here after you, in half a walnut; the gull is waiting too"""
    M = Model(68); H = Hull(3.3, 1.0, .62, .32, bow=.62, stern=.34, deck=.2, nose=.5, rake=.35); H.build(M, top='teal', mid='#38908c', low='#7a3f2c', stripe='#f2c84a', walec=('#d8503a', 'cream'), rail='#8a5a38', N=11, rw=.1, thick=.1, wale=.055, knob='#d8503a')
    eyes(M, H, .15, .78, .3, .2, -.2, lidc='teal', look=(.08, -.02))
    for y in (.7, -.6):
        with M.at(0, y, .46): M.box(1.7, .36, .12, 'woodL', plane=.02)
    sailor(M, 0, -.6, .54, coat='red', hat='straw', beard='#efe6d6', legs='#3f4f66', arms=lambda q: (q * .15 + .06, .46, .36))
    M.beam([(.06, -.2, .85), (.4, .8, 1.9), (.7, 1.7, 2.9), (.9, 2.3, 3.1), (.95, 2.6, 2.95)], .055, '#8a5a34', n=5, end=.02)
    M.beam([(.95, 2.6, 2.95), (.95, 2.62, 1.5), (.95, 2.62, -.1)], .014, 'cream', n=3)
    with M.at(-.45, .15, .2):
        M.turned([(0, .24), (.32, .32), (.37, .3)], 9, '#c99a55')
        for a, z in ((.3, .1), (1.7, .06)): M.beam([(-.2 * math.cos(a), -.2 * math.sin(a), .3 + z), (0, 0, .44 + z), (.26 * math.cos(a), .26 * math.sin(a), .34 + z)], .1, '#7fb0c8', n=6, end=.03)
    gull(M, .35, 1.0, .5, 2.7, .95)
    for s in (-1, 1):
        M.beam([(s * .84, .75, .8), (s * .98, -1.0, .8)], .055, 'woodL', n=5)
        with M.at(s * 1.0, -1.25, .8, rz=s * .07): M.box(.1, .6, .26, '#d8503a', plane=.03)
    return finish(M, 'fisher')


def tow():
    """poor thing: mast gone, a plaster on her cheek, eyes full of worry. One bails, one waves with both arms. (The red flag is the game's own, on the stump)"""
    M = Model(69); H = Hull(5.2, 1.5, 1.05, .55, bow=.95, stern=.5, y0=3.0, deck=.6, nose=.55, rake=.5); H.build(M, top='#6f9a6a', mid='#7aa874', low='#7a3f2c', stripe='cream', walec=('#d8503a', '#f2c84a'), rail='#8a5a38', knob='#d8503a')
    eyes(M, H, .14, .77, .52, .16, -.5, lidc='#6f9a6a', look=(-.05, .16))
    for s in (-1, 1):
        x, y, z = H.side(.46, .62)
        for a in (.6, -.6):
            with M.at(s * (x + .03), y, z, rx=a): M.box(.08, .95, .28, '#f0cfa0', plane=.02)
    M.beam([(0, -.2, .5), (.03, -.2, 1.75)], .24, 'wood', n=8)
    for k in range(5):
        a = TAU * k / 5; M.beam([(.03 + .14 * math.cos(a), -.2 + .14 * math.sin(a), 1.7), (.03 + .18 * math.cos(a), -.2 + .18 * math.sin(a), 2.0 + .3 * (k % 2))], .1, 'woodL', n=3, end=.01)
    rod(M, (.03, -.6, 1.4), (.03, -.6, 2.75), .035, 'dark', n=4)
    M.beam([(-.6, -1.4, 1.28), (.9, .4, 1.3), (2.2, 2.4, .4), (2.7, 3.2, -.05)], .2, 'wood', n=7, end=.13)
    sail(M, (.85, .3, 1.36), (2.4, 2.7, .3), (3.5, 1.4, -.1), (2.1, -1.2, -.08), (.1, 0, .45), 4, 3, lambda i, j: 'sail', edge=.06)
    sailor(M, -.45, 1.15, .62, coat='#e8b23a', beard='#8a5a34', stand=True, arms=lambda q: (q * .55, .06, 1.2))
    sailor(M, -.2, -1.75, 1.05, rz=-.9, coat='#5f7f9a', hat='scarf', hatc='red', arms=lambda q: (q * .16, .55, .42))
    with M.at(.42, -1.4, 1.5, rx=.9, rz=-.9): M.turned([(-.18, .17), (.2, .24)], 9, '#a8b4bc')
    return finish(M, 'tow')


def ferry():
    """long, black, silent: a row of yellow windows with heads in them, and hooded ones at the rail. (The lamp is the game's own, at y = -2.6, 2.55 up)"""
    M = Model(70); H = Hull(8.0, 1.62, .9, .6, bow=1.5, stern=1.3, full=.52, taper=.34, deck=.5, nose=.75, rake=.7); H.build(M, top='#30383f', mid='#3b454c', low='#20262b', stripe='#5f8a8a', walec=('#9fc0bc', '#3f5a5c'), knob='#d8f0e0', rail='#1d2227', deckc=('#5f625c', '#6a6d66'), inner='#3a4148')
    eyes(M, H, .15, .74, .48, .5, -.35, lidc='#30383f', look=(.0, -.2), white='#e8ffe8', iris='#4f7a72', ring='#161b1f')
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
    for x, y, r in ((-.6, 2.25, .5), (.62, 2.35, -.7), (.75, -2.25, -1.6), (-.75, -2.2, 1.5)): sailor(M, x, y, .5, rz=r, coat='#9fb2ba', hat='hood', hatc='#8a9ea8', skin='#dfe8e4', legs='#5b6a72', stand=True, s=.9, arms=lambda q: (q * .3, .32, .2))
    M.beam([(0, -3.3, .5), (.02, -3.45, 2.4), (0, -3.2, 3.1), (0, -2.75, 3.12), (0, -2.6, 2.95)], .08, '#1d2227', n=5, up=(1, 0, 0), end=.05)
    return finish(M, 'ferry')


def barge():
    """stone for the harbour wall, so much of it that the water is at her rail and she can hardly keep her eyes open. The goat likes it"""
    M = Model(71); H = Hull(7.6, 2.05, .72, .7, bow=.95, stern=.6, full=.44, taper=.12, deck=.4, nose=.6, rake=.5); H.build(M, top='#a0683e', mid='#b07a4a', low='#5f3b2a', stripe='#e0a850', walec=('#d8503a', 'cream'), rail='#7a4a30', knob='#d8503a')
    eyes(M, H, .13, .84, .48, .42, -.12, lidc='#e0a850', look=(.0, -.26))
    for i, (x, y, z, q, a) in enumerate(((-.85, 1.6, .95, 1.5, .06), (.85, 1.5, .95, 1.45, -.05), (-.85, -.05, .97, 1.5, -.04), (.85, -.1, .95, 1.5, .07), (.0, .75, 2.1, 1.6, .25))):
        with M.at(x, y, z, rz=a): M.box(q, q, 1.15, ['#c0b8a6', '#aea591', '#cbc3b1'][i % 3], plane=.16)
    M.beam([(-1.95, .75, .85), (-.85, .75, 2.72), (.85, .75, 2.74), (1.95, .75, .85)], .1, 'rope', n=5)
    with M.at(.05, .7, 2.68, rz=1.2, s=1.25):       # the goat
        for q in (-1, 1):
            for y in (-.28, .26): M.beam([(q * .13, y, .42), (q * .14, y, 0)], .06, '#d8ccb8', n=5)
        M.chunk(0, 0, .56, .22, .42, .22, 'white', n=16, sq=.9); M.beam([(0, .3, .66), (0, .46, .95)], .13, 'white', n=6); M.chunk(0, .56, 1.0, .13, .22, .14, 'white', n=12, sq=1); M.hull([(-.05, .6, .9), (.05, .6, .9), (0, .66, .9), (0, .6, .66)], '#d8ccb8')
        for q in (-1, 1): M.beam([(q * .07, .48, 1.1), (q * .12, .36, 1.32), (q * .13, .2, 1.36)], .05, '#6a5a48', n=5, end=.015); M.chunk(q * .19, .44, 1.0, .09, .04, .04, '#d8ccb8', n=6, sq=1); M.chunk(q * .115, .62, 1.05, .025, .04, .04, 'ink', n=6, sq=1)
        M.hull([(-.04, -.38, .66), (.04, -.38, .66), (0, -.56, .8), (0, -.4, .56)], 'white')
    sailor(M, -.7, -2.55, 1.0, coat='#7a6a9a', hatc='#d8503a', beard='#d8ccb8', arms=lambda q: (q * .2, .3, .6))       # chin in his hands
    sailor(M, .75, -1.85, .42, rz=.6, coat='#7f9a5a', hat='straw', stand=True, s=.95)
    M.beam([(1.25, -1.5, .4), (1.4, -1.3, 3.6)], .08, 'woodL', n=5)
    return finish(M, 'barge')


def wreck():
    """a bow that still floats, behind it a rib cage. One shape, one break"""
    M = Model(72); H = Hull(7.2, 1.7, 1.15, .85, bow=1.25, stern=.3, taper=.1, deck=.5, nose=.6, rake=.5)
    H.build(M, top='#7a6048', mid='#86694e', low='#4b4a3c', stripe='#8a4a36', rail='#4a3829', walec=('#8fa08a', '#b0563e'), knob='#8fa08a', deckc=('#8a7258', '#96805f'), inner='#54402f', N=7, u1=.52)
    eyes(M, H, .13, .76, .5, .62, -.3, lidc='#8a6a50', look=(.0, -.45))     # not dead. Asleep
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
    gull(M, .2, 1.05, 3.55, 2.0, 1.2)
    cask(M, -.6, .3, .9, 1.1); box_(M, .55, 1.9, .82, .8, .8, .7, .3)
    M.chunk(-.9, 2.2, 1.35, .5, .4, .16, 'moss', n=10); M.chunk(1.2, .4, .85, .4, .5, .14, 'moss', n=10)
    return finish(M, 'wreck')


def phantom():
    """only an outline: a shut hull, one torn sail, a small bird on the bow. Drawn see-through, so there is nothing inside"""
    M = Model(73); H = Hull(6.2, 1.7, 1.15, .3, bow=1.6, stern=1.2, full=.5, taper=.2, rake=.5); R = []
    for i in range(11):
        b, s, k, y = H.st(i / 10)
        R.append([(-b, y, s), (-b * .92, y, k + (s - k) * .5), (-b * .55, y, k + (s - k) * .1), (0, y, k), (b * .55, y, k + (s - k) * .1), (b * .92, y, k + (s - k) * .5), (b, y, s)])
    M.loft(R, lambda i, j: '#39454b' if j == 6 else '#a3b4ba' if j in (0, 5) else '#7d8e95')
    for s in (-1, 1):
        for t, w, c in ((1, .13, '#d3dfe2'), (.72, .09, '#55646b')): M.beam([(s * (H.side(u, t)[0] + .03), H.side(u, t)[1], H.side(u, t)[2]) for u in [i / 10 for i in range(11)]], w, c, n=4)
    eyes(M, H, .14, .74, .5, .45, -.4, lidc='#a3b4ba', look=(.0, -.15), white='#f4ffff', iris='#1c2a30', ring='#39454b')
    M.beam([(0, 3.15, .1), (0, 3.45, 1.6), (0, 3.65, 3.2)], .2, '#d3dfe2', n=4, up=(1, 0, 0))
    # nobody you know at the helm, with a light
    with M.at(0, -2.0, 1.2, s=1.6):
        M.turned([(0, .5), (.5, .36), (.95, .3), (1.12, .16)], 7, '#52616a'); M.chunk(0, .02, 1.28, .26, .28, .3, '#44525a', n=16, sq=1)
        with M.at(0, .24, 1.25): M.box(.26, .1, .28, '#1c2428', plane=.03)
        M.beam([(.2, .1, .95), (.55, .45, 1.15)], .1, '#52616a', n=5)
    lantern(M, .85, -1.65, 2.55, 1.8, '#f2fbff')
    mast(M, .45, .8, 6.9, .2, '#5c6a70', '#8fa0a6'); mast(M, -1.6, .8, 5.2, .15, '#5c6a70', '#8fa0a6')
    rod(M, (-2.2, .66, 6.1), (2.2, .66, 6.1), .1, '#5c6a70')
    sail(M, (-2.0, .72, 6.05), (2.0, .72, 6.05), (2.1, .8, 2.0), (-2.1, .8, 2.0), (0, 1.0, 0), 4, 7, lambda i, j: '#c3cfd2' if j % 2 else '#b3c0c4', torn=lambda j: [1, .8, .95, .62, 1, .72, .9][j])
    sail(M, (.02, -1.7, 4.9), (.05, -2.7, 5.2), (.1, -4.0, 3.0), (.02, -1.7, 2.9), (.3, 0, 0), 3, 3, lambda i, j: '#b3c0c4', torn=lambda j: [1, .75, .9][j])
    with M.at(0, 3.75, 3.4, rx=.2, s=2.3):
        M.chunk(0, 0, 0, .15, .26, .16, '#dfe7e8', n=14, sq=.9); M.chunk(0, .22, .17, .12, .13, .12, '#dfe7e8', n=12, sq=.9)
        M.beam([(0, .32, .17), (0, .47, .14)], .045, '#8fa0a6', n=4, end=.01); M.hull([(-.06, -.2, .02), (.06, -.2, .02), (-.05, -.5, .26), (.05, -.5, .26), (0, -.2, .1)], '#b3c0c4')
    return M.finish('phantom', shade=.4, reach=.8, rays=48, wet=None, rise=(.7, 1.2))


def dinghy():
    """the sailing school: a tub with big eyes, one bright sail, and a child who can hardly see over the edge"""
    M = Model(74); H = Hull(2.4, .86, .55, .2, bow=.36, stern=.18, full=.46, taper=.16, deck=.16, nose=.3, rake=.2); H.build(M, top='cream', mid='white', low='@1', stripe='@1', rail='woodM', walec=('#f2c84a', '#f2c84a'), N=10, rw=.085, thick=.09, wale=.04)
    eyes(M, H, .15, .72, .23, .0, look=(.08, .14))
    M.beam([(0, .6, .2), (0, .6, 2.55)], .095, 'woodM', n=7, end=.07); M.chunk(0, .6, 2.62, .11, .11, .11, '#f2c84a', n=10, sq=1)
    rod(M, (.02, .55, .95), (.24, -1.05, 1.0), .065, 'woodL')
    S = sail(M, (.03, .5, 2.4), (.2, -.65, 2.7), (.26, -.95, 1.08), (.03, .5, 1.02), (.42, 0, 0), 3, 3, lambda i, j: '@1', t=.015, edge=.035, edgec='cream', roach=-.14); sign(M, S, FISH, .52, .52, 1.05, 1.3, 1.55, 'cream')
    sailor(M, -.12, -.55, .4, s=.74, coat='#f08a3a', hatc='@1', hair='#d9a94a', arms=lambda q: (q * .3, .42, .34))
    return M.finish('dinghy', shade=.5, reach=.5, rays=72, wet=(-.05, .1), rise=(.88, 1.1))


def paper():
    """folded from a page of sums"""
    M = Model(75)
    c, d = '@1', '@1:.87'
    P = [(0, .62, .34), (0, -.62, .34)]
    for s in (-1, 1):
        M.hull([(0, .3, -.06), (0, -.3, -.06), (s * .2, .16, .28), (s * .2, -.16, .28), (0, .62, .34), (0, -.62, .34), (s * .17, .16, .28), (s * .17, -.16, .28), (0, .26, 0), (0, -.26, 0)], c if s > 0 else d)
    M.hull([(0, .3, .05), (0, -.3, .05), (.02, 0, .62), (-.02, 0, .62), (.08, 0, .1), (-.08, 0, .1)], c)
    for s in (-1, 1):       # a face, in ink, by somebody small
        q = lambda y, z: (s * (.022 + (z + .06) / .34 * .2), y, z)
        for y in (.17, -.03): M.chunk(*q(y, .2), .02, .034, .045, '#2f4a78', n=7, sq=1)
        M.beam([q(.17, .115), q(.11, .075), q(.03, .075), q(-.03, .115)], .012, '#2f4a78', n=3)
    M.beam([(0, 0, .6), (0, 0, .78)], .01, 'dark', n=3); M.hull([(0, 0, .78), (0, 0, .66), (0, -.17, .72), (.01, 0, .72)], 'red')
    return M.finish('paper', shade=.35, reach=.2, wet=None, rise=(.9, 1.08))


# ------------------------------------------------------------------ the two big ones
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))


class Flag(Hull):
    def st(self, u):
        b = 2.4 * (max(.02, math.sin(math.pi * u / .9)) ** .62 if u <= .45 else 1 - .3 * ((u - .45) / .55) ** 2)
        k = sm(.66, .7, u)
        s = 2.25 + 1.55 * (1 - u) ** 2.6 + .95 * k + .8 * u ** 5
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
    eyes(M, H, .115, .73, .72, .44, .16, lidc=NVY, look=(.0, -.14), ring=GOLD_)       # (he looks down on you, and so does she)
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
    sailor(M, .0, -5.4, 2.75, coat='#33456b', hat='tricorn', hatc='#22304a', stand=True, s=1.5, scarf='white')
    for x_, y_, r_ in ((1.1, 1.2, -1.2), (-1.0, -.6, 1.3), (.8, 4.3, .2)): sailor(M, x_, y_, 1.55, rz=r_, coat='#5f7590', hat='cap', hatc='#c8432f', stand=True, legs='#d8ccb0', s=1.35)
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
    mast(M, 1.6, 1.4, 15.2, .46, '#6b4f3c'); mast(M, -3.0, 2.6, 12.2, .37, '#6b4f3c')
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
    sq(1.95, 3.8, 9.0, 3.3, 2.95, 1.25, 4, 4); sq(1.95, 9.5, 13.4, 2.85, 2.0, 1.4, 3, 4); sq(-2.65, 5.1, 10.8, 2.5, 1.9, 1.4, 3, 3)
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
        b = 3.0 * (max(.02, math.sin(math.pi * u / .84)) ** .55 if u <= .42 else 1 - .34 * ((u - .42) / .58) ** 1.6)
        s = 2.7 + cst(u) + 1.3 * (1 - u) ** 3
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
    eyes(M, H, .15, .8, 1.0, .36, .5, lidc='#3a363d', white='#141213', iris='#141213', ring='#59524c')
    grin(M, H, [.03, .07, .11, .15, .19, .23, .27, .31, .345], .5, .115, .12, '#141213', '#e6dcc6', 1.5, .1)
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
    for s, u in ((1, .55), (-1, .5), (1, .72), (-1, .68), (1, .9), (-1, .88)):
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
        x, y, z = H.side(.15, .8); print('EYE', round(s * (x + .3), 2), round(z, 2), round(-y - .2, 2))
        for u in PORTS:
            x, y, z = H.side(u, .62)
            with M.at(s * (x + .13), y, z): M.box(.1, .84, .76, '#ff6a2a', 1.25, plane=0)
    eyes(M, H, .15, .8, .95, 0, white='#ff6a2a', iris='#ffd06a', ring='#ff6a2a', look=(.1, -.1), out=.05)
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
_c, _s = math.cos(-.65), math.sin(-.65); _r = lambda x, y, z: (x * _c - y * _s, .3 + x * _s + y * _c, z)
SQ = [(_r(-2.2, .42, 5.9), _r(2.2, .42, 5.9), _r(2.5, .5, 2.75), _r(-2.5, .5, 2.75), (-1.3 * _s, 1.3 * _c, 0), 'stripes')]
FARS = {
    'sloop': farboat(HS['sloop'], gaff_far(mark=[SUN[0]], markc='@4', size=2.2), [(.35, 6.6, .24)]),
    'smack': farboat(HS['smack'], gaff_far(mark=FISH[:3], size=2.0), [(.35, 6.6, .24)]),
    'cutter': farboat(HS['cutter'], gaff_far(.35, 7.0, 6.4, 2.55, CROWN, 'gold', (3.1, 3.0), 2.0), [(.35, 7.1, .24)], '#2f6f5a'),
    'cog': farboat(HS['cog'], SQ, [(.3, 6.7, .28)]),
    'lugger': farboat(HS['lugger'], [((.14, 1.75, 4.45), (.36, -1.72, 6.5), (.5, -2.65, 2.35), (.12, 1.45, 2.2), (.85, 0, 0), '@2')], [(.55, 6.3, .22)], '#241d1c'),
}
LEVELS = {k: (-.3, 0, .3, .6) for k in MODELS}
for k in ('paper boat', 'phantom', 'flag rig', 'flag sails', 'galleon rig', 'galleon sails', 'galleon glow'): LEVELS[k] = None
LEVELS['flag hull'] = LEVELS['galleon hull'] = (-.8, 0, .8)
