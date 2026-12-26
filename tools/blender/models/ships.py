"""Stage 3, boats and ships. One hull, one sail, one sailor; every ship her own outline.
The bow is +y (the game's -z), the water z = 0. '@1' hull, '@2' sail, '@3' stripe, '@4' pennant: the game's own colours (bakedShip)."""
from kit import *
from small_things import rod, coil, pennant

SKIN = '#e0aa82'
BIG = 1.2   # everybody a size too big for the boat: the captain is too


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

    def build(self, M, top='@1', mid='@1:.88', low='#6a3428', stripe='@3', rail='dark', deckc=('wood', 'woodL'), inner='woodM', N=14, rw=.13, thick=.14, lap=.05, wale=0, cap='gold', ribs=True, u1=1.0, us=None, D=5, side=None):
        R = []
        lv = [(0, 0), (.52, 0), (.52, lap), (.68, 0), (.68, lap), (.84, 0), (.84, lap * 1.2), (1, 0)]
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
        a, b_, c, _, e = side or [stripe, top, mid, low, low]; side = [a, a, b_, b_, c, c, e]     # from the rail down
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
                for t, w, wc in ((.84, wale, rail), (.52, wale * .8, rail)):
                    M.beam([(s * (self.side(u, t)[0] + w * .25), self.side(u, t)[1], self.side(u, t)[2]) for u in us], w, wc, n=4)
        # stem, from the keel up over the bow
        pts = [self.side(.3, 0), self.side(.14, 0), self.side(.06, 0), self.side(0, .0), self.side(0, .5), self.side(0, 1)]
        P = [Vector((0, y + (.07 if i > 2 else 0), z - (.03 if i < 3 else 0))) for i, (x, y, z) in enumerate(pts)]
        q = P[-1]; M.beam(P + [q + Vector((0, .05, .16))], .15, rail, up=(1, 0, 0))
        with M.at(0, q.y + .06, q.z + .22): M.box(.34, .32, .2, 'darkL', plane=.04)
        with M.at(0, q.y + .06, q.z + .35): M.box(.24, .22, .1, cap, plane=.04)
        if ribs:            # ribs, where you can look in
            for i in range(6):
                u = .3 + .115 * i
                if u > u1 - .05: continue
                dk = self.deck(u) if callable(self.deck) else self.deck; b, _, k, _ = self.st(u)
                for s in (-1, 1): M.beam([(s * (b - thick - .03), self.st(u)[3], dk), (s * (b - thick - .02), self.st(u)[3], self.st(u)[1] - .05)], .07, 'dark', n=4)
        if u1 == 1.0:       # the board at the stern, a little higher than the rail, and the rudder
            b, s, k, y = self.st(1)
            O = [self.side(1, t) for t in (.3, .55, .78, 1)]
            O = [(x + .03, z) for x, _, z in O] + [(b * .55, s + .2)]
            poly = [(-x, z) for x, z in O] + [(x, z) for x, z in O[::-1]]
            M.loft([[(x, y - .1, z) for x, z in poly], [(x, y + .02, z) for x, z in poly]], rail, plane=.02)
            M.loft([[(x * .84, y - .13, z * .9 + s * .08) for x, z in poly], [(x * .84, y - .09, z * .9 + s * .08) for x, z in poly]], '@1:.95' if top[0] == '@' else top)
            with M.at(0, y - .16, 0): M.hull([(-.045, 0, s + .1), (.045, 0, s + .1), (-.045, -.16, s), (.045, -.16, s), (-.045, -.4, k - .1), (.045, -.4, k - .1), (-.045, 0, k - .1), (.045, 0, k - .1)], rail)




def sailor(M, x, y, z, rz=0, s=1.0, coat='#7a3a2e', hat='cap', hatc='navy', beard=None, hair='#5a3a24', arms=None, stand=False, legs='#4a4238', skin=SKIN, scarf=None, fine=True):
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
        if fine and hat != 'hood':     # a collar that folds over, and three buttons
            for q in (-1, 1): M.hull([(q * x, y_, up + z_) for x, y_, z_ in ((.03, .2, .46), (.13, .27, .4), (.24, .16, .5), (.2, .06, .62), (.05, .17, .62))], coat, 1.18)
        if fine and not scarf and not beard:
            for z_ in (.16, .28): M.hull([(x, y_, up + z_ + e) for x in (-.03, .03) for e in (-.03, .03) for y_ in (.27, .345 - z_ * .06)], 'gold')
        A = arms or (lambda q: (q * .36, .42, .3))
        for q in (-1, 1):
            h = Vector(A(q)); h.z += up; sh = Vector((q * .3, 0, .44 + up)); el = (sh + h) / 2 + Vector((q * .1, -.05, -.07 if h.z < sh.z else 0))
            w = h - (h - el).normalized() * .05; M.beam([sh, el, w], .13, coat, n=6, end=.105); f = (h - el).normalized(); fine and M.beam([w - f * .05, w + f * .035], .135, coat, .86, n=6, end=.13)   # a cuff
            a = Vector((-q, .0, .25)); a = (a - f * a.dot(f)).normalized(); b = f.cross(a)      # a hand with a thumb
            M.hull([h + f * i + a * j * .095 + b * c * .06 for i, t in ((-.05, 1), (.14, .8)) for j in (-t, t) for c in (-t, t)], skin); fine and M.hull([h + f * i + a * j + b * c for i, j, c in ((-.04, .07, -.04), (-.04, .07, .04), (.06, .07, 0), (.03, .16, -.03), (.03, .16, .03), (.1, .13, 0))], skin, .96)
        if fine: M.loft([ring(.375, .325, .02), ring(.39, .34, .055), ring(.39, .34, .085), ring(.37, .32, .1)], 'dark', caps=False)      # a belt
        with M.at(0, .03, up + .86, s=1.3):
            HR = ((-.29, .06, .14, .04, 1), (-.225, .15, .215, .13, 1), (-.115, .274, .247, .21, 1), (0, .254, .238, .25, 0), (.125, .274, .247, .25, 0), (.22, .19, .175, .18, 0)) if fine else ((-.27, .08, .14, .06, 1), (-.115, .272, .247, .21, 1), (.11, .266, .245, .25, 0), (.22, .19, .175, .18, 0)); HA = (.36, 1.02, 1.62, 2.45)
            def hring(r):
                z_, w, f, b, k = r; g = [(w * math.sin(a) ** (.72 if a < 1.5 else .92), math.copysign(abs(math.cos(a)) ** (.72 if a < 1.5 else .92), math.cos(a)) * (f if a < 1.5 else b), z_ + (max(0, -.1 - z_) * .6 if a > 1.5 else 0)) for a in HA]; return [(-x, y_, h) for x, y_, h in g] + g[::-1]
            M.loft([hring(q) for q in HR], skin)      # (a chin, a jaw, cheeks: not a ball)
            def fy(x, z_):
                for a, b in zip(HR, HR[1:]):
                    if z_ <= b[0]: break
                t = max(0, min(1, (z_ - a[0]) / (b[0] - a[0]))); g = [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for p, q in zip(hring(a)[::-1], hring(b)[::-1])][:3]; x = min(abs(x), g[2][0])
                if x <= g[0][0]: return g[0][1]
                for (x0, y0), (x1, y1) in zip(g, g[1:]):
                    if x <= x1: return y0 + (y1 - y0) * (x - x0) / max(1e-6, x1 - x0)
                return g[2][1]
            def lie(L, th, c): M.loft([[(x, fy(x, z_) + e, z_) for x, z_ in L] for e in (-.04, th)], c)
            M.chunk(0, (.3 if hat == "hood" else .245), -.085, .03, .035, .028, skin, n=8 if fine else 5, k=.95, sq=1)
            for q in (-1, 1):
                lie([(q * .118 + .08 * a, -.02 + .135 * b) for a, b in (((-.28, -.5), (.28, -.5), (.5, -.24), (.5, .24), (.28, .5), (-.28, .5), (-.5, .24), (-.5, -.24)) if fine else ((-.4, -.4), (.4, -.4), (.4, .4), (-.4, .4)))], .008, 'ink'); fine and lie([(q * .118 + a, -.03 + b) for a, b in ((-.02, -.045), (.02, -.045), (.029, 0), (.02, .04), (-.02, .04), (-.029, 0))], .0105, '#7d5a3a'); fine and lie([(q * .118 - .015 + a, .012 + b) for a, b in ((-.014, -.018), (.014, -.018), (.014, .018), (-.014, .018))], .013, '#f2ead9'); fine and lie([(q * .172 + a, -.12 + b) for a, b in ((-.034, 0), (0, -.017), (.034, 0), (0, .017))], .014, '#d2735c')
                if fine and hat != 'hood': M.hull([(q * x, y_, h) for x, y_, h in ((.24, .05, .06), (.24, -.08, .07), (.24, -.05, -.09), (.31, -.06, .07), (.305, -.06, -.04))], skin, .95)      # ears
                if fine and hat in ('straw', 'none', '', 'scarf'): lie([(q * .118 + a, .083 + b) for a, b in ((-.045, -.012), (.045, -.012), (.04, .012), (-.04, .012))], .016, beard or hair)
            if fine and not beard: lie([(-.045, -.14), (-.018, -.152), (.018, -.152), (.045, -.14), (.018, -.142), (-.018, -.142)], .008, '#8a4a3c')
            if beard: M.hull([(-.27, .04, -.03), (.27, .04, -.03), (-.2, .2, -.12), (.2, .2, -.12), (-.18, .3, -.27), (.18, .3, -.27), (0, .25, -.42), (-.21, .05, -.26), (.21, .05, -.26)], beard); [M.hull([(q * x, y_, h) for x, y_, h in ((0, .22, -.115), (0, .3, -.12), (0, .28, -.17), (.11, .26, -.13), (.17, .22, -.19), (.09, .29, -.16))], beard, 1.14) for q in (-1, 1)]
            elif hat != 'hood': M.hull([(q * .27, y_, h) for q in (-1, 1) for y_, h in ((-.26, -.17), (.05, .0), (.06, .18), (-.26, .2))], hair)
            if hat == 'cap':
                M.turned([(.12, .31), (.2, .33)], 9, hatc, .75, caps=False); M.turned([(.19, .33), (.31, .385), (.4, .27)], 9, hatc)
                with M.at(0, .3, .2, rx=-.12): M.box(.38, .15, .05, 'ink', plane=.02)
            elif hat == 'straw':
                M.turned([(.17, .57), (.21, .6), (.24, .32), (.43, .24)], 10, '#e8c75a'); M.turned([(.23, .335), (.31, .315)], 10, 'red')
            elif hat == 'scarf':
                M.turned([(.1, .345), (.2, .355), (.36, .2)], 9, hatc)
                with M.at(.22, -.28, .08, rz=.4): M.box(.17, .15, .25, hatc, plane=.03)
            elif hat == 'tricorn':
                M.turned([(.14, .32), (.4, .24)], 9, hatc)
                for k in range(3):
                    with M.at(rz=TAU * k / 3 + math.pi):
                        with M.at(0, -.32, .26, rx=.25): M.box(.66, .09, .26, hatc, 1.25, plane=.03)
            elif hat == 'hood':
                M.loft([[(w * math.cos(TAU * j / 8), -.05 + d * math.sin(TAU * j / 8), h) for j in range(8)] for w, d, h in ((.34, .3, -.34), (.38, .36, 0), (.39, .37, .22), (.12, .13, .48))], hatc)
                with M.at(0, .27, -.03): M.box(.4, .1, .4, skin, plane=.1)
                for q in (-1, 1):
                    with M.at(q * .1, .325, -.01): M.box(.075, .02, .13, 'ink', plane=0)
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



def gull(M, x, y, z, rz=0, s=1.0, hat=None, c='white', wing='#9fb0ba', beak='#f0a030'):
    with M.at(x, y, z, rz=rz, s=s):
        for q in (-1, 1): M.beam([(q * .07, 0, .2), (q * .07, .02, 0)], .025, beak, n=4)
        M.chunk(0, -.03, .32, .17, .28, .17, c, n=16, sq=1); M.hull([(-.07, -.25, .36), (.07, -.25, .36), (-.05, -.5, .4), (.05, -.5, .4), (0, -.3, .28)], '#3b444c')
        for q in (-1, 1): M.hull([(q * .13, .13, .4), (q * .18, .0, .3), (q * .18, -.2, .34), (q * .1, -.42, .4), (q * .12, -.05, .45)], wing)
        M.chunk(0, .17, .56, .14, .15, .14, c, n=14, sq=1); M.hull([(-.045, .28, .56), (.045, .28, .56), (0, .28, .5), (0, .28, .6), (0, .5, .52)], beak)
        for q in (-1, 1): M.chunk(q * .1, .25, .6, .03, .03, .035, 'ink', n=6, sq=1)
        if hat: M.turned([(.64, .17), (.67, .17), (.69, .11), (.82, .1)], 7, hat) if False else M.loft([[(q * math.cos(TAU * i / 7), .15 + q * math.sin(TAU * i / 7), h) for i in range(7)] for q, h in ((.19, .65), (.19, .68), (.11, .7), (.1, .84))], hat)



def hen(M, x, y, z, rz=0, s=1.0, c='white'):
    with M.at(x, y, z, rz=rz, s=s):
        M.chunk(0, 0, .22, .18, .25, .2, c, n=16, sq=1); M.hull([(-.05, -.16, .3), (.05, -.16, .3), (0, -.36, .52), (0, -.2, .22)], c); M.chunk(0, .2, .46, .1, .1, .14, c, n=10, sq=1)
        M.hull([(-.03, .28, .47), (.03, .28, .47), (0, .4, .44), (0, .28, .42)], '#f0a030'); M.chunk(0, .2, .62, .035, .1, .06, 'red', n=7, sq=1); M.chunk(0, .29, .37, .03, .03, .05, 'red', n=5, sq=1)
        for q in (-1, 1): M.chunk(q * .085, .26, .5, .02, .025, .025, 'ink', n=5, sq=1)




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


def sew(M, S, col='@2:.8', band='#6b4830', bands=(.36, .68), patch=None):
    """seams from head to foot, two reef bands and a patch: a sail that has been used"""
    at, n, nu, nv = S; L = lambda u, v, a, b: [(a, b), (a + u, b), (a + u, b + v), (a, b + v)]
    P = [(col, L(.94, .012, .03, j / 7)) for j in range(1, 7)] + [(band, L(.022, .97, b, .015)) for b in bands]
    if patch: P.append(patch)
    for i, (c, q) in enumerate(P): sign(M, S, [q], 0, 0, 1, 1, 1, c, raw=.03 + .006 * (i > 5))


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


def sign(M, S, shapes, u0, v0, size, w, h, col='cream', raw=None):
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
        if raw: k = raw
        else: P = [(u0 - z * size / h, v0 + x * size / w) for x, z in P]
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
        M.turned([(-.2, .12), (-.14, .15)], 6, 'gold' if glow == '#ffd98a' else 'iron'); M.turned([(-.14, .11), (.12, .11)], 6, glow, 1.3); M.turned([(.12, .17), (.2, .13), (.3, .03)], 6, 'gold' if glow == '#ffd98a' else 'iron')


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


def rig_gaff(M, y=.4, top=7.0, jibs=1, wood='woodM', head=6.2, low=2.2, mark=None, markc='red', band=None, tip=(3.95, 2.35), size=1.3, belly=.7, patch=None):
    """thick spars, lashed with rope; a sewn sail with a painted sign, as on his own boat"""
    mast(M, y, .3, top, .22, 'wood')
    for z in (low - .55, low + 1.5):
        with M.at(0, y, 0): M.turned([(z, .26), (z + .2, .25)], 8, 'rope')
    rod(M, (.04, y - .1, low - .17), (.4, -2.95, low + .04), .14, wood, n=6); rod(M, (.05, y - .1, head - 1.55), (.48, -1.75, head + .14), .125, wood, n=6)
    with M.at(.37, -2.72, low + .02, rx=math.pi / 2): M.turned([(-.09, .17), (.09, .17)], 7, 'rope')
    S = sail(M, (.06, y - .2, head - 1.65), (.48, -1.62, head - .04), (.38, -2.75, low + .24), (.05, y - .2, low + .06), (belly, 0, 0), 4, 3, lambda i, j: (band or '@2') if i == 0 else '@2', edge=.06, roach=-.2)
    sew(M, S, patch=patch)
    if mark: sign(M, S, mark, .56, .5, size, 2.9, 3.4, markc)
    rod(M, (0, 2.3, tip[1] - .5), (0, tip[0], tip[1] - .08), .13, wood, n=6)
    J = sail(M, (.02, y + .22, top - 1.0), (.04, y + .14, top - 1.0), (.42, y + .5, low - .1), (0, tip[0] - .15, tip[1]), (belly * .7, 0, 0), 3, 2, lambda i, j: '@2:1.03', edge=.055)
    if jibs > 1: sail(M, (.02, y + .26, top - .2), (.03, y + .2, top - .2), (.46, y + 1.35, 3.3), (.02, tip[0], tip[1] + .12), (belly * .5, 0, 0), 3, 2, lambda i, j: 'cream', edge=.055)


def lived(M, H, coil_u=.12, fender=(.42, .8), lamp=True, mend=.62, fc='cream', fb='navy'):
    """what hangs and lies about on every boat that is used: fenders, a coil of rope, a lamp at the stern, one new plank in the side"""
    for s in (-1, 1):
        for u in fender:
            x, y, z = H.side(u, .92)
            with M.at(s * (x + .17), y, z - .28): M.turned([(-.27, .06), (-.2, .13), (.16, .13), (.23, .06)], 8, fc); M.turned([(-.06, .137), (.05, .137)], 8, fb)
            M.beam([(s * (x + .17), y, z - .08), (s * (x + .06), y, z + .2)], .025, '#4a3a2c', n=3)
    if mend:
        P = [H.side(mend + q * .1, t, .06) for q in (-1, 1) for t in (.7, .82)]
        M.hull([(-x - e, y, z) for x, y, z in P for e in (-.05, .03)], 'woodL')
        for q in (-.8, .8): x, y, z = H.side(mend + q * .1, .76, .075); M.chunk(-x - .02, y, z, .035, .035, .035, 'iron', n=6, sq=1)
    if coil_u: x, y, z = H.st(coil_u)[0], H.st(coil_u)[3], H.st(coil_u)[1]
    if lamp:
        b, s_, k, y = H.st(1); x = b * .62
        rod(M, (x, y - .02, s_ - .1), (x, y - .22, s_ + .42), .055, 'iron', n=5); lantern(M, x, y - .24, s_ + .62, 1.35)


def finish(M, name): return M.finish(name, shade=.55, reach=.8, rays=72, wet=(-.05, .2), rise=(.86, 1.1))


# ------------------------------------------------------------------ working boats
HS = dict(sloop=Hull(6.0, 1.52, 1.12, .6, bow=.85, stern=.38, deck=.6), smack=Hull(5.9, 1.55, 1.02, .6, bow=1.0, stern=.32, deck=.55), cutter=Hull(6.3, 1.38, 1.14, .65, bow=.75, stern=.4, deck=.65),
          cog=Hull(5.9, 1.92, 1.25, .65, bow=.9, stern=.65, full=.48, taper=.12, deck=.7), lugger=Hull(6.4, 1.36, .84, .55, bow=1.0, stern=.5, deck=.45))
ORANGE_ = '#d9803a'
SAILR = '#b0452f'


def sloop():
    """a pedlar's sloop, loaded till she groans; the ship's cat has the best place, on top of it all"""
    M = Model(60); H = HS['sloop']; H.build(M, low='#8a3f2e', stripe='cream'); rig_gaff(M, mark=SUN, markc=SAILR, patch=('#d9b98a', [(.74, .62), (.74, .8), (.9, .8), (.9, .62)])); lived(M, H)
    box_(M, -.55, -.7, 1.14, 1.1, 1.1, 1.05, .06); box_(M, .62, -.65, 1.05, .95, .95, .88, -.1, '#c08a50')
    cask(M, .52, .75, 1.08, 1.15); cask(M, -.52, .8, 1.02, 1.05, '#a5703c')
    M.beam([(-1.32, -.7, 1.15), (-1.1, -.7, 1.72), (0, -.7, 1.73), (1.1, -.65, 1.52), (1.34, -.65, 1.15)], .055, 'rope', n=4)
    M.chunk(.62, -.6, 1.7, .46, .4, .26, '#cdbb8c', n=16, sq=.8); cat(M, -.6, -.72, 1.68, 1.3, 1.05, '#c98446')
    coil(M, .24, .62, .055, 'rope', turns=2, n=12, k=4, x=0, y=1.75, drop=.1) if False else M.chunk(0, 1.8, .95, .5, .42, .34, '#b9a676', n=16, sq=.8)
    sailor(M, -.3, -2.15, 1.08, coat='#8a4a34', hatc='navy', beard='#7a5334', arms=lambda q: (q * .34, .36 if q < 0 else -.1, .3))
    pennant(M, 0, .32, 6.65, 1.2, .55, '@4')
    return finish(M, 'sloop')


def smack():
    """a fishing smack: nets in a heap, corks, the big one hung up for everybody to see, and a gull that has seen it"""
    M = Model(61); H = HS['smack']; H.build(M, low='#5f3b2c', stripe='cream'); rig_gaff(M, mark=FISH, markc='cream', size=1.55, patch=('@2:.78', [(.72, .14), (.72, .34), (.9, .34), (.9, .14)])); lived(M, H, mend=.7)
    M.chunk(.1, -.85, 1.02, 1.0, .8, .52, '#5f8f78', n=26, sq=.85); M.chunk(-.25, -.6, 1.42, .55, .48, .3, '#6f9f86', n=16, sq=.85)
    for k in range(6):
        a = TAU * k / 6 + .3; M.chunk(.1 + 1.02 * math.cos(a), -.85 + .85 * math.sin(a), .98 + .08 * (k % 2), .17, .17, .16, ORANGE_, n=10, sq=1)
    with M.at(-.95, 1.2, 1.95, rz=.2, s=.92):
        M.loft([[(d * math.cos(TAU * j / 8), w * math.sin(TAU * j / 8), z) for j in range(8)] for z, w, d in ((-.95, .07, .06), (-.78, .25, .17), (-.35, .35, .23), (.15, .29, .19), (.6, .1, .08), (.7, .07, .05))], lambda i, j: '#86a8b8' if j in (0, 1, 2, 3) else '#dfe2da')
        M.hull([(-.03, -.06, .66), (.03, .06, .66), (-.03, -.36, 1.05), (.03, -.36, 1.05), (-.03, .36, 1.05), (.03, .36, 1.05)], '#6a8fa2')
        for q in (-1, 1): M.chunk(q * .15, .08, -.62, .05, .05, .05, 'ink', n=7, sq=1)
    M.beam([(-.95, 1.2, 2.65), (-.92, 1.18, 3.05), (-.1, .75, 3.3)], .06, 'dark', n=4)
    with M.at(.6, 1.5, .55): M.turned([(0, .28), (.42, .37), (.48, .33)], 9, '#d8b765')
    sailor(M, -.3, -2.05, 1.02, coat='#5f7a86', hatc='#4a5a4a', beard='#9a9284')
    gull(M, 0, H.st(0)[3] + .3, H.st(0)[1] + .42, math.pi - .5, .95, wing='#8f9fa8', beak='ochre')
    pennant(M, 0, .32, 6.65, 1.2, .55, '@4')
    return finish(M, 'smack')


def cutter():
    """the crown's cutter: paint without a scratch, brass you can shave in, two guns"""
    M = Model(62); H = HS['cutter']; H.build(M, low='#3f5f4c', stripe='@4', rail='navy', deckc=('woodL', '#dcae76')); rig_gaff(M, top=7.6, head=6.7, low=2.3, jibs=2, mark=CROWN, markc='gold', band='#e6dcc6', size=1.5); lived(M, H, mend=0)
    for s in (-1, 1):
        for y in (-.8, .95):
            with M.at(s * .72, y, .84): M.box(.58, .5, .34, 'woodM', plane=.04)
            M.beam([(s * .35, y, 1.2), (s * .95, y, 1.25), (s * 1.62, y, 1.27)], .19, '#b98a3e', n=8, end=.145); M.beam([(s * 1.54, y, 1.27), (s * 1.68, y, 1.27)], .185, 'gold', n=8)
    sailor(M, -.3, -2.3, 1.12, coat='#2f4a72', hat='tricorn', hatc='#22304a', scarf='cream')
    sailor(M, .5, -1.65, .65, rz=.3, coat='#2f4a72', hat='tricorn', hatc='#22304a', stand=True, s=.96, scarf='cream')
    pennant(M, 0, .32, 7.2, 2.0, .65, '@4')
    return finish(M, 'cutter')


def cog():
    """fat and patient: a small castle at each end, hens for the eggs, one big striped sail"""
    M = Model(63); H = HS['cog']; H.build(M, low='#5a3428', top='@1', stripe='@3')
    mast(M, .35, .3, 7.0, .27, 'wood')
    with M.at(0, .35, 0, rz=-.6):       # (braced round, so that you see the stripes from the side)
        rod(M, (-2.45, .32, 6.35), (2.45, .32, 6.35), .16, 'dark', n=7)
        S = sail(M, (-2.2, .38, 6.25), (2.2, .38, 6.25), (2.4, .45, 2.6), (-2.4, .45, 2.6), (0, 1.1, 0), 4, 5, lambda i, j: '@2' if j % 2 else '@3', edge=.075, roach=.1)
        sew(M, S, col='@2:.75', bands=(.3,))
    for y, z, w, l in ((-2.15, 2.05, 3.0, 1.6), (2.0, 2.1, 2.3, 1.1)):
        with M.at(0, y, z - .25): M.box(w * .86, l * .84, .55, 'woodM', plane=.05)
        with M.at(0, y, z + .08): M.box(w, l, .2, 'woodL', plane=.05)
        for i in range(4 if w > 2.5 else 3):
            m = 3 if w > 2.5 else 2
            for q in (-1, 1):
                with M.at(-w / 2 + .21 + (w - .42) * i / m, y + q * (l / 2 - .13), z + .38): M.box(.42, .25, .42, 'woodM', plane=.05)
    box_(M, -.7, -.65, 1.28, 1.05, 1.0, 1.0, .08); cask(M, .68, -.7, 1.32, 1.4); cask(M, .7, .1, 1.25, 1.2, '#a5703c'); M.chunk(-.72, .3, 1.05, .55, .45, .36, '#c9b98a', n=16, sq=.8)
    for x, y, a, c in ((-.45, 2.0, 2.2, 'cream'), (.5, 2.05, -1.2, '#b0703c')): hen(M, x, y, 2.27, a, 1.05, c)
    sailor(M, -.25, -2.1, 2.24, coat='#5d6a4a', hatc='#8a2f24', beard='#b9a58a')
    b, s_, k, y = H.st(1); rod(M, (1.25, y + .1, 2.1), (1.25, y, 2.9), .08, 'iron'); lantern(M, 1.25, y, 3.12, 1.5)
    lived(M, H, lamp=False, mend=.55)
    pennant(M, 0, .26, 6.65, 1.3, .6, '@4')
    return finish(M, 'cog')


def lugger():
    """a smuggler: low, dark, no lamp lit; more patch than sail, and something big under a tarpaulin that they would rather not discuss"""
    M = Model(64); H = HS['lugger']; H.build(M, low='#2a2220', stripe='#4a3a34', deckc=('#6f5138', '#7d5c40'), inner='#4a3628', rail='#2f2521', cap='iron')
    mast(M, .6, .3, 6.5, .22, '#5a4030', 'iron')
    rod(M, (.1, 2.05, 4.65), (.32, -1.9, 6.95), .14, '#4a3426', n=6)
    S = sail(M, (.14, 1.9, 4.6), (.35, -1.82, 6.78), (.45, -2.75, 2.05), (.12, 1.6, 1.95), (.75, 0, 0), 4, 3, lambda i, j: '@2', edgec='#2a211c', edge=.06, roach=-.18)
    sew(M, S, band='#3a2c26')
    sign(M, S, [('#9a8560', [(-.62, .1), (-.1, .16), (-.06, .7), (-.6, .62)]), ('#6f403a', [(.2, -.62), (.68, -.55), (.62, -.05), (.16, -.14)]), ('#55635f', [(.34, .55), (.72, .6), (.7, .98), (.3, .92)])], .5, .5, 1.5, 3.8, 4.0)
    M.hull([(-1.0, -.85, .6), (1.0, -.85, .6), (-.95, 1.35, .6), (.95, 1.35, .6), (-.78, -.4, 1.35), (.72, -.45, 1.28), (-.62, .95, 1.15), (.68, .85, 1.32), (0, .2, 1.68)], '#4f5f55', plane=.1)
    for y in (-.15, .7): M.beam([(-1.12, y, .8), (-.72, y, 1.33), (0, y, 1.66 - .16 * abs(y)), (.72, y, 1.34), (1.12, y, .8)], .055, '#b8a27a', n=4)
    cask(M, .5, -1.35, .95, 1.1, '#7a5638')
    lived(M, H, lamp=False, mend=.72, fc='#8a7a60', fb='#3a3028')
    sailor(M, -.3, -2.35, .9, rz=.35, coat='#3a3f46', hat='hood', hatc='#2c3238')
    sailor(M, -.45, -1.25, .45, rz=2.7, coat='#5a3f38', hat='scarf', hatc='#8a2f2a', beard='#2f2622', stand=True, s=.92)
    pennant(M, 0, .52, 6.15, 1.1, .5, '@4')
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
            if mk and mk[0]: sign(M, S, mk[0], .58, .52, mk[2], 2.9, 3.4, mk[1])
        if extra: extra(M)
        return M.finish('far', rays=24, wet=(-.05, .2), rise=(.86, 1.1))
    return f


def gaff_far(y=.4, top=7.0, head=6.2, low=2.2, mark=None, markc='cream', tip=(3.95, 2.35), size=1.6):
    return [((.06, y - .2, head - 1.65), (.48, -1.7, head - .04), (.38, -2.85, low + .24), (.05, y - .2, low + .06), (.6, 0, 0), '@2', mark, markc, size), ((.02, y + .22, top - 1.0), (.04, y + .14, top - 1.0), (.42, y + .5, low - .1), (0, tip[0] - .15, tip[1]), (.45, 0, 0), '@2')]


# ------------------------------------------------------------------ hulls whose sails move by themselves (play/races.js: mkRival). The mast at y = .5
def racer():
    """slim and light, everything stowed, one hand leaning out"""
    M = Model(65); H = Hull(5.7, 1.28, 1.1, .55, bow=.72, stern=.3, y0=3.05, deck=.75, taper=.32); H.build(M, stripe='@2', low='#6a3a2c')
    mast(M, .5, .7, 6.4, .19, 'wood')
    rod(M, (0, 2.4, 1.72), (0, 3.7, 2.02), .12, 'woodM', n=6)
    with M.at(0, -.45, .82): M.box(2.1, .36, .12, 'woodL', plane=.03)
    for k in range(2): M.beam([(.28 * math.cos(TAU * i / 10) - .1, 1.3 + .28 * math.sin(TAU * i / 10), .82 + .1 * k) for i in range(11)], .065, 'rope', n=4)
    lived(M, H, mend=0, lamp=True)
    sailor(M, -.62, -1.35, 1.12, rz=-.35, coat='@1:1.1', hatc='@2', scarf='@2', arms=lambda q: (q * .3, .45, .36))
    return finish(M, 'racer')


def pirate():
    """a black hull patched with whatever came by: no two boards alike, an iron ram, a skull on the stem, three who can't wait"""
    M = Model(66); H = Hull(6.0, 1.46, 1.16, .55, bow=.95, stern=.75, y0=3.25, deck=.75); H.build(M, top='#37303a', mid='#40383f', low='#5a2620', stripe='#8a3026', rail='#2a2225', deckc=('#6f5138', '#7d5c40'), inner='#4a3628', cap='iron')
    mast(M, .5, .7, 6.4, .22, '#4a3628', 'iron')
    rod(M, (0, 2.6, 1.95), (0, 3.7, 2.15), .12, '#4a3628', n=6)
    M.hull([(-.24, 2.95, .25), (.24, 2.95, .25), (-.22, 2.95, .85), (.22, 2.95, .85), (0, 4.5, .5), (-.09, 3.5, .3), (.09, 3.5, .3)], '#5a5f68', plane=.05)
    q = H.side(0, 1)
    with M.at(0, q[1] + .22, q[2] + .55, rx=.12, s=1.25):
        M.box(.46, .44, .4, 'bone', plane=.1)
        with M.at(0, .06, -.26): M.box(.3, .28, .18, 'bone', plane=.05)
        for e in (-1, 1):
            with M.at(e * .11, .2, .0): M.box(.13, .08, .13, 'ink', plane=0)
    for s in (-1, 1):
        for i in range(6):          # boards nailed up along the rail, all from other ships
            u = .3 + .105 * i; x, y, z = H.side(u, 1); h = [.5, .34, .58, .3, .52, .4][(i + (s > 0) * 2) % 6]
            with M.at(s * (x - .03), y, z + h / 2 - .05, rx=.1 * (-1) ** i): M.box(.12, .46, h + .2, ['#5a463a', '#7a5a42', '#4a3a36', '#6a3a30'][(i + (s > 0)) % 4], plane=.04)
        M.beam([(s * .5, -.3, 1.32), (s * 1.15, -.3, 1.36), (s * 1.85, -.3, 1.36)], .21, 'iron', n=8, end=.165)
    sailor(M, -.3, -1.8, 1.2, coat='#7a2a34', hat='tricorn', hatc='#2a262a', beard='#2f2622', arms=lambda q: (q * .42, .4, .5 if q > 0 else .25))
    M.beam([(.26, -1.3, 1.8), (.5, -.95, 2.8)], .075, '#c0c6c8', n=3, end=.02)
    sailor(M, -.6, 1.25, .75, rz=.5, coat='#cfc2a6', hat='scarf', hatc='red', stand=True, s=.88, arms=lambda q: (q * .3, .3, .8 if q < 0 else .2), beard='#3a2a20')
    sailor(M, .6, 1.6, .75, rz=-.4, coat='#3f5a52', hat='scarf', hatc='#2c2a2e', stand=True, s=.86, arms=lambda q: (q * .3, .45, .3))
    rod(M, (.8, -2.45, 1.7), (.8, -2.55, 2.55), .08, 'iron'); lantern(M, .8, -2.55, 2.8, 1.5, '#ff9a5a')
    return finish(M, 'pirate')


def tradecog():
    """a shop that sails: a striped awning, a counter with melons and apples, bolts of cloth, two lamps so that you find her after dark"""
    M = Model(67); H = Hull(5.8, 1.68, 1.1, .55, bow=.85, stern=.48, y0=3.1, deck=.75, full=.48, taper=.13); H.build(M, stripe='cream', low='#5f3b2c')
    mast(M, .5, .7, 6.4, .2, 'wood')
    rod(M, (0, 2.5, 1.72), (0, 3.7, 2.02), .12, 'woodM', n=6)
    with M.at(0, -1.55, 0, ry=.03):
        for x in (-1.02, 1.02):
            for y in (-.72, .72): rod(M, (x, y, 1.0), (x, y, 2.5), .065, 'dark')
        n = 7; R = []
        for y in (-.95, .95):
            R.append([(-1.32 + 2.64 * j / n, y, 2.46 + .3 * math.sin(math.pi * j / n)) for j in range(n + 1)] + [(1.32 - 2.64 * j / n, y, 2.38 + .3 * math.sin(math.pi * j / n)) for j in range(n + 1)])
        c = lambda j: ['red', 'cream'][j % 2]
        M.loft(R, lambda i, j: c(j if j < n else 2 * n - j))
        for s in (-1, 1):
            for j in range(5): y = -.76 + .38 * j; M.hull([(s * e, y + q, z) for e in (1.3, 1.35) for q, z in ((-.19, 2.45), (.19, 2.45), (-.12, 2.2), (.12, 2.2))], c(j))
        for x in (-1.15, 1.15): lantern(M, x, .95, 2.1, 1.15)
    sailor(M, 0, -1.8, 1.05, coat='teal', hatc='#7a2f24', beard='#c9c0b0')
    with M.at(0, -.5, 1.12): M.box(2.2, .75, .18, 'woodL', plane=.03)
    for x, y, c, q in ((-.8, -.5, '#5d7a45', .25), (-.35, -.42, 'ochre', .17), (-.15, -.65, 'ochre', .16), (.15, -.45, 'red', .15), (.38, -.62, 'red', .15)): M.chunk(x, y, 1.2 + q * .8, q, q, q * .95, c, n=12, sq=1)
    M.beam([(.62, -.72, 1.33), (.62, -.2, 1.33)], .13, '#5a7fa0', n=8); M.beam([(.9, -.72, 1.33), (.9, -.2, 1.33)], .13, '#b05a4a', n=8); M.beam([(.76, -.7, 1.56), (.76, -.22, 1.56)], .12, 'ochre', n=8)
    cask(M, -.55, 1.15, 1.15, 1.1); box_(M, .5, 1.2, 1.1, .8, .8, .72, .2)
    lived(M, H, lamp=False, mend=.66)
    return finish(M, 'tradecog')


# ------------------------------------------------------------------ boats with a story
def fisher():
    """he was here before you and he will be here after you; the gull waits with him"""
    M = Model(68); H = Hull(3.8, .95, .52, .32, bow=.42, stern=.16, deck=.16); H.build(M, top='teal', mid='#2a6e6c', low='#7a3a2c', stripe='cream', N=11, rw=.085, thick=.09, lap=.035, ribs=False)
    for y in (.85, -.6):
        with M.at(0, y, .4): M.box(1.66, .34, .1, 'woodL', plane=.02)
    sailor(M, 0, -.6, .47, coat='red', hat='straw', beard='#d8d0c0', legs='#3f4f66', arms=lambda q: (q * .15 + .06, .46, .36))
    M.beam([(.06, -.2, .75), (.4, .9, 1.7), (.7, 2.0, 2.7), (.88, 2.6, 3.0)], .048, '#6a4a2a', n=4, end=.018)
    M.beam([(.88, 2.6, 3.0), (.89, 2.66, 1.5), (.89, 2.66, -.1)], .013, 'cream', n=3)
    with M.at(-.4, .25, .16):
        M.turned([(0, .23), (.32, .31), (.37, .29)], 9, '#c99a55')
        for a, z in ((.3, .1), (1.7, .06)): M.beam([(-.19 * math.cos(a), -.19 * math.sin(a), .3 + z), (0, 0, .42 + z), (.24 * math.cos(a), .24 * math.sin(a), .33 + z)], .085, '#a9bcc6', n=5, end=.028)
    gull(M, .25, .95, .45, 2.7, .85, wing='#8f9fa8', beak='ochre')
    for s in (-1, 1):
        M.beam([(s * .74, 1.0, .66), (s * .9, -1.1, .66)], .05, 'woodL', n=5)
        with M.at(s * .92, -1.38, .66, rz=s * .07): M.box(.09, .6, .22, 'woodL', plane=.02)
    return finish(M, 'fisher')


def tow():
    """mast gone over the side, one bails, one waves with both arms. (The red flag is the game's own, on the stump)"""
    M = Model(69); H = Hull(6.0, 1.4, .92, .55, bow=.78, stern=.32, y0=3.1, deck=.5); H.build(M, top='#5d7a5a', mid='#54704f', low='#6a3428', stripe='cream')
    M.beam([(0, -.2, .4), (.03, -.2, 1.75)], .2, 'wood', n=7)
    for k in range(5):
        a = TAU * k / 5; M.beam([(.03 + .12 * math.cos(a), -.2 + .12 * math.sin(a), 1.7), (.03 + .15 * math.cos(a), -.2 + .15 * math.sin(a), 2.0 + .3 * (k % 2))], .085, 'woodL', n=3, end=.01)
    rod(M, (.03, -.6, 1.4), (.03, -.6, 2.75), .035, 'dark', n=4)
    M.beam([(-.55, -1.7, 1.16), (.9, .35, 1.18), (2.2, 2.5, .35), (2.7, 3.3, -.05)], .17, 'wood', n=7, end=.11)
    S = sail(M, (.8, .2, 1.24), (2.4, 2.8, .28), (3.5, 1.5, -.1), (2.1, -1.35, -.08), (.1, 0, .4), 4, 3, lambda i, j: 'sail', edge=.055)
    sailor(M, -.4, 1.05, .52, coat='#5f7a86', beard='#7a5a3a', stand=True, arms=lambda q: (q * .52, .06, 1.2))
    sailor(M, -.2, -2.0, .92, rz=-.9, coat='#7a5a4a', hat='scarf', hatc='red', arms=lambda q: (q * .16, .55, .42))
    with M.at(.38, -1.67, 1.36, rx=.9, rz=-.9): M.turned([(-.15, .15), (.17, .2)], 8, '#8a98a0')
    lived(M, H, lamp=False, mend=.5); cask(M, .5, 1.6, .9, 1.0)
    return finish(M, 'tow')


def ferry():
    """long, black, silent: a row of yellow windows with heads in them, and hooded ones at the rail. (The lamp is the game's own, at y = -2.6, 2.55 up)"""
    M = Model(70); H = Hull(8.6, 1.58, .88, .6, bow=1.1, stern=.85, full=.52, taper=.3, deck=.45); H.build(M, top='#30383f', mid='#3b454c', low='#20262b', stripe='#55696e', cap='iron', rail='#1d2227', deckc=('#5f625c', '#6a6d66'), inner='#3a4148')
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
    for x, y, r in ((-.7, 2.5, .5), (.68, 2.35, -.8), (0, 3.1, .1), (.8, -2.25, -1.6), (-.78, -2.2, 1.5)): sailor(M, x, y, .45, rz=r, coat='#8796a0', hat='hood', hatc='#74848e', skin='#dfe8e4', legs='#5b6a72', stand=True, s=.9, arms=lambda q: (q * .3, .32, .2))
    M.beam([(0, -3.3, .5), (.02, -3.45, 2.4), (0, -3.2, 3.1), (0, -2.75, 3.12), (0, -2.6, 2.95)], .08, '#1d2227', n=5, up=(1, 0, 0), end=.05)
    return finish(M, 'ferry')


def barge():
    """stone for the harbour wall, so much of it that the water is at her rail; one rests, one keeps the pole"""
    M = Model(71); H = Hull(8.6, 2.0, .62, .7, bow=.6, stern=.32, full=.4, taper=.1, deck=.35); H.build(M, top='#8a6040', mid='#7d5539', low='#4f3628', stripe='#a87a4c')
    for i, (x, y, z, q, a) in enumerate(((-.82, 2.1, .88, 1.4, .06), (.84, 2.0, .88, 1.35, -.05), (-.82, .55, .9, 1.42, -.04), (.84, .5, .88, 1.4, .07), (-.8, -.95, .88, 1.36, .05), (.82, -.98, .9, 1.42, -.06), (.0, 1.3, 1.98, 1.45, .25), (.1, -.25, 1.96, 1.35, -.1))):
        with M.at(x, y, z, rz=a): M.box(q, q * .97, 1.05, ['#a8a090', '#98907f', '#b3ab9a'][i % 3], plane=.13)
    for y in (-.2, 1.3): M.beam([(-1.88, y, .74), (-.8, y, 2.52), (.82, y, 2.54), (1.88, y, .74)], .075, 'rope', n=5)
    sailor(M, -.6, -2.95, .92, coat='#6a5a4a', hatc='#8a4a34', beard='#a89a88', arms=lambda q: (q * .2, .3, .62))       # chin in his hands
    sailor(M, .75, -2.15, .36, rz=.6, coat='#7d8a6a', hat='straw', stand=True, s=.95)
    M.beam([(1.2, -1.75, .36), (1.35, -1.55, 3.6)], .065, 'woodL', n=5)
    lived(M, H, lamp=True, mend=.4, fender=(.3, .85))
    return finish(M, 'barge')


def wreck():
    """a bow that still floats, behind it a rib cage. One shape, one break"""
    M = Model(72); H = Hull(7.6, 1.58, 1.05, .85, bow=1.05, stern=.3, taper=.1, deck=.45)
    H.build(M, top='#7a6048', mid='#86694e', low='#4b4a3c', stripe='#8a4a36', rail='#4a3829', ribs=False, cap='iron', deckc=('#8a7258', '#96805f'), inner='#54402f', N=7, u1=.52)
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
    gull(M, .2, 1.05, 3.5, 2.0, 1.0, wing='#8f9fa8', beak='ochre')
    cask(M, -.6, .3, .9, 1.1); box_(M, .55, 1.9, .82, .8, .8, .7, .3)
    M.chunk(-.9, 2.2, 1.35, .5, .4, .16, 'moss', n=10); M.chunk(1.2, .4, .85, .4, .5, .14, 'moss', n=10)
    return finish(M, 'wreck')


def phantom():
    """only an outline: a shut hull, one torn sail, a small bird on the bow. Drawn see-through, so there is nothing inside"""
    M = Model(73); H = Hull(6.7, 1.55, 1.1, .3, bow=1.35, stern=.85, full=.52, taper=.2); R = []
    for i in range(11):
        b, s, k, y = H.st(i / 10)
        R.append([(-b, y, s), (-b * .92, y, k + (s - k) * .5), (-b * .55, y, k + (s - k) * .1), (0, y, k), (b * .55, y, k + (s - k) * .1), (b * .92, y, k + (s - k) * .5), (b, y, s)])
    M.loft(R, lambda i, j: '#39454b' if j == 6 else '#a3b4ba' if j in (0, 5) else '#7d8e95')
    for s in (-1, 1):
        for t, w, c in ((1, .13, '#d3dfe2'), (.72, .09, '#55646b')): M.beam([(s * (H.side(u, t)[0] + .03), H.side(u, t)[1], H.side(u, t)[2]) for u in [i / 10 for i in range(11)]], w, c, n=4)
    M.beam([(0, 3.4, .1), (0, 3.55, 1.6), (0, 3.65, 2.85)], .18, '#d3dfe2', n=4, up=(1, 0, 0))
    # nobody you know at the helm, with a light
    with M.at(0, -2.2, 1.15, s=1.45):
        M.turned([(0, .5), (.5, .36), (.95, .3), (1.12, .16)], 7, '#52616a'); M.chunk(0, .02, 1.28, .26, .28, .3, '#44525a', n=16, sq=1)
        with M.at(0, .24, 1.25): M.box(.26, .1, .28, '#1c2428', plane=.03)
        M.beam([(.2, .1, .95), (.55, .45, 1.15)], .1, '#52616a', n=5)
    lantern(M, .85, -1.65, 2.55, 1.8, '#f2fbff')
    mast(M, .45, .8, 6.9, .2, '#5c6a70', '#8fa0a6'); mast(M, -1.6, .8, 5.2, .15, '#5c6a70', '#8fa0a6')
    rod(M, (-2.2, .66, 6.1), (2.2, .66, 6.1), .1, '#5c6a70')
    sail(M, (-2.0, .72, 6.05), (2.0, .72, 6.05), (2.1, .8, 2.0), (-2.1, .8, 2.0), (0, 1.0, 0), 4, 7, lambda i, j: '#c3cfd2' if j % 2 else '#b3c0c4', torn=lambda j: [1, .8, .95, .62, 1, .72, .9][j])
    sail(M, (.02, -1.7, 4.9), (.05, -2.7, 5.2), (.1, -4.0, 3.0), (.02, -1.7, 2.9), (.3, 0, 0), 3, 3, lambda i, j: '#b3c0c4', torn=lambda j: [1, .75, .9][j])
    with M.at(0, 3.75, 3.0, rx=.2, s=1.8):
        M.chunk(0, 0, 0, .15, .26, .16, '#dfe7e8', n=14, sq=.9); M.chunk(0, .22, .17, .12, .13, .12, '#dfe7e8', n=12, sq=.9)
        M.beam([(0, .32, .17), (0, .47, .14)], .045, '#8fa0a6', n=4, end=.01); M.hull([(-.06, -.2, .02), (.06, -.2, .02), (-.05, -.5, .26), (.05, -.5, .26), (0, -.2, .1)], '#b3c0c4')
    return M.finish('phantom', shade=.4, reach=.8, rays=48, wet=None, rise=(.7, 1.2))


def dinghy():
    """the sailing school: a tub, one bright sail, and a child in a jersey that is a size too big"""
    M = Model(74); H = Hull(2.6, .8, .48, .2, bow=.26, stern=.1, full=.46, taper=.14, deck=.14, rake=.15); H.build(M, top='cream', mid='cream', low='@1', stripe='cream', N=10, rw=.075, thick=.08, lap=.03, ribs=False, cap='darkL')
    M.beam([(0, .68, .2), (0, .68, 2.75)], .08, 'woodM', n=7, end=.055)
    rod(M, (.02, .62, .86), (.24, -1.0, .9), .055, 'woodL')
    S = sail(M, (.03, .58, 2.6), (.2, -.6, 2.85), (.26, -.95, .98), (.03, .58, .92), (.32, 0, 0), 3, 3, lambda i, j: '@1', t=.015, edge=.028, edgec='cream', roach=-.08); sign(M, S, FISH, .5, .52, .8, 1.4, 1.75, 'cream')
    sailor(M, -.1, -.58, .36, s=.74, coat='#d9803a', hatc='@1', hair='#c9a04a', arms=lambda q: (q * .3, .42, .34))
    return M.finish('dinghy', shade=.5, reach=.5, rays=72, wet=(-.05, .1), rise=(.88, 1.1))


def paper():
    """folded from a page of sums"""
    M = Model(75)
    c, d = '@1', '@1:.87'
    P = [(0, .62, .34), (0, -.62, .34)]
    for s in (-1, 1):
        M.hull([(0, .3, -.06), (0, -.3, -.06), (s * .2, .16, .28), (s * .2, -.16, .28), (0, .62, .34), (0, -.62, .34), (s * .17, .16, .28), (s * .17, -.16, .28), (0, .26, 0), (0, -.26, 0)], c if s > 0 else d)
    M.hull([(0, .3, .05), (0, -.3, .05), (.02, 0, .62), (-.02, 0, .62), (.08, 0, .1), (-.08, 0, .1)], c)
    for k in range(3):       # sums, in ink
        q = lambda y, z: (s_ * (.012 + (z + .06) / .34 * .2), y, z)
        for s_ in (-1, 1): M.beam([q(.15 - .1 * k, .09), q(.12 - .1 * k, .19)], .009, '#5a6f8f', n=3)
    M.beam([(0, 0, .6), (0, 0, .78)], .01, 'dark', n=3); M.hull([(0, 0, .78), (0, 0, .66), (0, -.17, .72), (.01, 0, .72)], 'red')
    return M.finish('paper', shade=.35, reach=.2, wet=None, rise=(.9, 1.08))


# ------------------------------------------------------------------ the two big ones
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))


class Flag(Hull):
    def st(self, u):
        b = 2.2 * (max(.02, math.sin(math.pi * u / .9)) ** .62 if u <= .45 else 1 - .3 * ((u - .45) / .55) ** 2)
        k = sm(.66, .7, u)
        s = 2.25 + 1.2 * (1 - u) ** 2.6 + .95 * k + .5 * u ** 4
        return b, s, s - (2.9 + .95 * k) * (1 - .66 * (1 - u) ** 3), 7 - 14 * u


GR, GR2, NVY, GOLD_ = '#929ca5', '#a5aeb6', '#33404f', '#e3b248'


def flaghull():
    """the Admiral's: grey, straight, scrubbed; red gun ports, a gold line, a stern full of lit windows"""
    M = Model(80); H = Flag(14, 2, 2, 1, deck=lambda u: 2.75 if u > .69 else 1.55)
    H.build(M, top=GR, mid=GR2, low='#2a3038', stripe=NVY, rail=NVY, deckc=('#a08c70', '#ae9a7c'), inner='#5a6169', rw=.15, thick=.16, lap=.07, D=7, ribs=False, side=[GR2, GR, GR, GR, '#2a3038'],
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
    sailor(M, .0, -5.4, 2.75, coat='#33456b', hat='tricorn', hatc='#22304a', stand=True, s=1.2, scarf='cream')
    for x_, y_, r_ in ((1.1, 1.2, -1.2), (-1.0, -.6, 1.3), (.8, 4.3, .2)): sailor(M, x_, y_, 1.55, rz=r_, coat='#5f7590', hat='cap', hatc='#33456b', stand=True, legs='#d8ccb0', s=1.12)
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
        b = 2.85 * (max(.02, math.sin(math.pi * u / .84)) ** .55 if u <= .42 else 1 - .34 * ((u - .42) / .58) ** 1.6)
        s = 2.7 + cst(u) + .9 * (1 - u) ** 3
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
        x, y, z = H.side(.085, .78); print('EYE', round(s * (x + .1), 2), round(z, 2), round(-y - .25, 2))
        with M.at(s * (x + .1), y, z, rz=-s * .6): M.hull([(-.08, -.42, .02), (.08, -.42, .02), (-.08, .42, -.16), (.08, .42, -.16), (-.08, -.36, .3), (.08, -.36, .3), (-.08, .36, .1), (.08, .36, .1)], '#ff5a2e')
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
_c, _s = math.cos(-.6), math.sin(-.6); _r = lambda x, y, z: (x * _c - y * _s, .35 + x * _s + y * _c, z)
SQ = [(_r(-2.2, .38, 6.25), _r(2.2, .38, 6.25), _r(2.45, .45, 2.6), _r(-2.45, .45, 2.6), (-1.0 * _s, 1.0 * _c, 0), 'stripes')]
FARS = {
    'sloop': farboat(HS['sloop'], gaff_far(mark=[SUN[0]], markc=SAILR), [(.4, 7.1, .2)]),
    'smack': farboat(HS['smack'], gaff_far(mark=FISH[:3]), [(.4, 7.1, .2)]),
    'cutter': farboat(HS['cutter'], gaff_far(.4, 7.6, 6.7, 2.3, CROWN, 'gold'), [(.4, 7.7, .2)], '#3f5f4c'),
    'cog': farboat(HS['cog'], SQ, [(.35, 7.1, .24)]),
    'lugger': farboat(HS['lugger'], [((.14, 1.9, 4.6), (.35, -1.82, 6.78), (.45, -2.75, 2.05), (.12, 1.6, 1.95), (.7, 0, 0), '@2')], [(.6, 6.6, .19)], '#2a2220'),
}
LEVELS = {k: (-.3, 0, .3, .6) for k in MODELS}
for k in ('paper boat', 'phantom', 'flag rig', 'flag sails', 'galleon rig', 'galleon sails', 'galleon glow'): LEVELS[k] = None
LEVELS['flag hull'] = LEVELS['galleon hull'] = (-.8, 0, .8)
