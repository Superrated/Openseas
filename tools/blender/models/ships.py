"""Stage 3, boats and ships. One hull, one sail, one sailor; every ship her own outline.
The bow is +y (the game's -z), the water z = 0. '@1' hull, '@2' sail, '@3' stripe, '@4' pennant: the game's own colours (bakedShip)."""
from kit import *
from small_things import rod, coil, pennant

SKIN = '#e0aa82'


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

    def build(self, M, top='@1', mid='@1:.88', low='#6a3428', stripe='@3', rail='dark', deckc=('wood', 'woodL'), inner='woodM', N=10, rw=.085, thick=.1, lap=.035, u1=1.0, us=None, D=5, side=None):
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
        # stem, from the keel up over the bow
        pts = [self.side(.3, 0), self.side(.14, 0), self.side(.06, 0), self.side(0, .0), self.side(0, .5), self.side(0, 1)]
        P = [Vector((0, y + (.07 if i > 2 else 0), z - (.03 if i < 3 else 0))) for i, (x, y, z) in enumerate(pts)]
        M.beam(P + [P[-1] + Vector((0, .06, .26))], .12, rail, up=(1, 0, 0), end=.1)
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
    with M.at(x, y, z, rz=rz, s=s):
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
        with M.at(0, .03, up + .9):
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


def sail(M, a, b, c, d, by, nu=4, nv=4, col=None, t=.022, torn=None):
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


def rig_gaff(M, y=.45, top=7.0, jibs=1, wood='woodM', head=6.2, patch=True):
    mast(M, y, .3, top, .15, 'wood')
    rod(M, (.04, y - .1, 1.32), (.34, -2.85, 1.42), .1, wood, n=6); rod(M, (.05, y - .1, head - 1.55), (.42, -1.62, head + .06), .085, wood, n=6)
    pc = lambda i, j: '@2'
    sail(M, (.06, y - .16, head - 1.62), (.42, -1.5, head - .06), (.34, -2.72, 1.58), (.05, y - .16, 1.5), (.5, 0, 0), 3, 2, pc)
    rod(M, (0, 2.95, .95), (0, 4.45, 1.32), .1, wood, n=6)
    sail(M, (.02, y + .16, top - 1.45), (.03, y + .1, top - 1.45), (.3, y + .45, 1.35), (0, 4.3, 1.42), (.36, 0, 0), 3, 2, lambda i, j: '@2:1.02')
    if jibs > 1: sail(M, (.02, y + .2, top - .5), (.03, y + .16, top - .5), (.42, y + 1.35, 2.5), (.02, 4.4, 1.46), (.35, 0, 0), 4, 2, lambda i, j: 'cream')


def finish(M, name): return M.finish(name, shade=.55, reach=.8, rays=72, wet=(-.05, .2), rise=(.86, 1.1))


# ------------------------------------------------------------------ working boats
def sloop():
    """a trader's sloop: goods to the rail, the skipper with his arm over the tiller"""
    M = Model(60); H = Hull(6.5, 1.22, .78, .55); H.build(M); rig_gaff(M)
    box_(M, -.42, -.85, .82, .82, .82, .74, .15); box_(M, .42, -1.0, .76, .62, .66, .62, -.2, '#c08a50'); cask(M, .5, -.12, .85)
    M.chunk(-.3, 1.75, .66, .5, .42, .3, '#c9b98a', n=14, sq=.8); M.chunk(.35, 1.6, .62, .38, .36, .26, '#b5a272', n=12, sq=.8)
    sailor(M, .1, -2.3, .82, coat='#7a3a2e', hatc='#3a4a3a', beard='#6a4a30', arms=lambda q: (q * .34, .36 if q < 0 else -.1, .3))
    pennant(M, 0, .36, 6.72, 1.1, .5, '@4')
    return finish(M, 'sloop')


def smack():
    """a fishing smack: a heap of net amidships, a small sail aft, two who are at it"""
    M = Model(61); H = Hull(6.5, 1.28, .74, .55, bow=.7); H.build(M); rig_gaff(M, y=.75, top=6.7, head=5.9)
    mast(M, -2.55, .5, 3.7, .09, 'wood')
    sail(M, (.02, -2.62, 3.4), (.1, -3.2, 3.55), (.2, -3.9, 1.5), (.02, -2.62, 1.45), (.25, 0, 0), 3, 2, lambda i, j: '@2:.9')
    rod(M, (0, -2.6, 1.36), (.18, -4.0, 1.4), .06, 'woodM')
    # the net: a soft heap with corks along its edge
    M.chunk(.12, -.95, .72, .78, .72, .42, '#6f8a74', n=22, sq=.85); M.chunk(-.2, -.6, .95, .42, .4, .26, '#7f9a82', n=14, sq=.85)
    for k in range(6):
        a = TAU * k / 6 + .3; M.chunk(.12 + .8 * math.cos(a), -.95 + .74 * math.sin(a), .66 + .05 * (k % 2), .12, .12, .11, ORANGE_, n=9, sq=1)
    with M.at(-.45, 1.75, .42):
        M.turned([(0, .28), (.36, .38), (.42, .36)], 9, '#c99a55')
        for a, z in ((.3, .1), (1.2, .02), (2.3, .06), (-.5, .04)): M.beam([(-.22 * math.cos(a), -.22 * math.sin(a), .36 + z), (0, 0, .5 + z), (.26 * math.cos(a), .26 * math.sin(a), .4 + z)], .09, '#a9bcc6', n=5, end=.03)
    sailor(M, 0, -1.95, .8, coat='#d99a3a', hatc='#4a5a4a', beard='#8f8578')
    sailor(M, -.55, .1, .42, rz=2.5, coat='#5a7a86', hat='scarf', hatc='red', stand=True, s=.92, arms=lambda q: (q * .2, .5, .2))
    pennant(M, 0, .66, 6.42, 1.0, .46, '@4')
    return finish(M, 'smack')


ORANGE_ = '#e08a3a'


def cutter():
    """the crown's cutter: tall, white in her front sails, brass guns, not a rope out of place"""
    M = Model(62); H = Hull(6.7, 1.16, .84, .6, bow=.55); H.build(M, low='#3f6a4c', stripe='gold', deckc=('woodL', '#dcae76')); rig_gaff(M, top=7.6, head=6.5, jibs=2, patch=False)
    for s in (-1, 1):
        for y in (-.55, .95):
            with M.at(s * .62, y, .6): M.box(.5, .36, .22, 'woodM', plane=.03)
            M.beam([(s * .35, y, .82), (s * 1.0, y, .86), (s * 1.42, y, .87)], .15, '#c99a45', n=7, end=.12)
    sailor(M, .05, -2.35, .86, coat='#2f4a72', hat='tricorn', hatc='#22304a', scarf='cream')
    sailor(M, -.42, -1.45, .42, rz=.5, coat='#2f4a72', hat='tricorn', hatc='#22304a', stand=True, s=.95, scarf='cream')
    for s in (-1, 1):       # a crown on each bow
        b, z, k, y = H.st(.2)
        with M.at(s * (b + .05), y, z - .32, rz=-s * .42): M.hull([(-.03, -.2, -.1), (.03, -.2, -.1), (-.03, .2, -.1), (.03, .2, -.1), (-.03, -.26, .14), (.03, -.26, .14), (-.03, .26, .14), (.03, .26, .14), (0, 0, .2)], 'gold')
    pennant(M, 0, .36, 7.3, 1.9, .6, '@4')
    return finish(M, 'cutter')


def cog():
    """fat as a loaf: castles fore and aft, one striped sail"""
    M = Model(63); H = Hull(6.7, 1.6, 1.0, .6, bow=.85, stern=.45, full=.46, taper=.12, deck=.55); H.build(M)
    mast(M, .45, .3, 6.9, .19, 'wood')
    rod(M, (-2.3, .68, 6.15), (2.3, .68, 6.15), .12, 'dark', n=6)
    sail(M, (-2.05, .74, 6.08), (2.05, .74, 6.08), (2.2, .82, 2.15), (-2.2, .82, 2.15), (0, 1.05, 0), 4, 6, lambda i, j: '@2' if j % 2 else '@3')
    for y, z, w, l in ((-2.55, 1.55, 2.7, 1.7), (2.35, 1.72, 1.7, 1.0)):
        with M.at(0, y, z - .12): M.box(w * .86, l * .86, .3, '@1:1.12', plane=.03)
        with M.at(0, y, z + .08): M.box(w, l, .16, 'woodL', plane=.03)
        n = 4 if w > 2 else 3
        for i in range(n):
            for q in (-1, 1):
                with M.at(-w / 2 + .14 + (w - .28) * i / (n - 1), y + q * (l / 2 - .1), z + .32): M.box(.34, .18, .36, 'woodM', plane=.03)
    box_(M, -.55, -.85, .98, .9, .9, .84, .12); cask(M, .6, -.75, 1.0, 1.15); cask(M, .5, -.1, .98, 1.0, '#a5703c'); M.chunk(-.5, 1.4, .82, .5, .4, .3, '#c9b98a', n=14, sq=.8)
    sailor(M, 0, -2.45, 1.72, coat='#7a4a2f', hatc='#8a2f24', beard='#b9a58a')
    rod(M, (1.05, -3.3, 1.6), (1.05, -3.35, 2.4), .06, 'iron'); lantern(M, 1.05, -3.35, 2.6, 1.3)
    pennant(M, 0, .34, 6.62, 1.2, .55, '@4')
    return finish(M, 'cog')


def lugger():
    """low, dark and in a hurry: a patched lug sail on a slanting yard, one in a hood who looks back at you"""
    M = Model(64); H = Hull(6.7, 1.08, .62, .5, bow=.5, stern=.12); H.build(M, low='#2e2422', stripe='@1:.8', deckc=('#6f5138', '#7d5c40'), inner='#4a3628', rail='#33261f')
    mast(M, .55, .3, 6.4, .15, '#4a3426', 'iron')
    rod(M, (.1, 1.9, 4.85), (.26, -1.75, 6.75), .1, '#3d2c22', n=6)
    sail(M, (.14, 1.8, 4.82), (.3, -1.7, 6.62), (.36, -2.5, 1.3), (.12, 1.55, 1.35), (.6, 0, 0), 3, 3, lambda i, j: '@2:1.35' if (i, j) == (1, 1) else '@2')
    cask(M, -.35, -.75, .74); cask(M, .35, -.85, .7, .9); box_(M, .05, 1.9, .62, .7, .7, .56, .4, '#8a6a48', '#4a3628')
    M.hull([(-.6, -.35, .5), (.6, -.35, .5), (-.55, .9, .5), (.55, .9, .5), (-.45, .1, .95), (.45, .2, .9)], '#4a5148', plane=.05)     # something under a tarpaulin
    sailor(M, .05, -2.3, .7, rz=.5, coat='#3a3f46', hat='hood', hatc='#2f343a')
    sailor(M, -.45, -1.55, .62, rz=2.6, coat='#5a3f38', hat='scarf', hatc='#2c2a2e', beard='#2f2622', s=.92)
    pennant(M, 0, .46, 6.15, .9, .42, '@4')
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
        for a, b, c, d, by, col in sails: sail(M, a, b, c, d, by, 2, 2 if col != 'stripes' else 6, (lambda i, j: '@2' if j % 2 else '@3') if col == 'stripes' else (lambda i, j, col=col: col), t=.03)
        if extra: extra(M)
        return M.finish('far', rays=24, wet=(-.05, .2), rise=(.86, 1.1))
    return f


def gaff_far(y=.45, top=7.0, head=6.2):
    return [((.06, y - .16, head - 1.62), (.42, -1.5, head - .06), (.34, -2.72, 1.58), (.05, y - .16, 1.5), (.55, 0, 0), '@2'), ((.02, y + .16, top - 1.45), (.03, y + .1, top - 1.45), (.3, y + .45, 1.35), (0, 4.3, 1.42), (.35, 0, 0), '@2:.95')]


# ------------------------------------------------------------------ hulls whose sails move by themselves (play/races.js: mkRival). The mast at y = .5
def racer():
    """slim, one man leaning out, a coil, nothing else aboard: she is here to win"""
    M = Model(65); H = Hull(5.3, .98, 1.0, .5, bow=.42, stern=.1, y0=3.0, deck=.74, taper=.3); H.build(M, stripe='@2')
    mast(M, .5, .7, 6.75, .12, 'wood')
    rod(M, (0, 2.7, 1.22), (0, 3.75, 1.5), .08, 'woodM', n=6)
    coil(M, .2, .84, .07, 'rope', turns=2, n=14, k=4, y=-.6, drop=.12)
    sailor(M, .42, -1.2, 1.1, rz=.35, coat='@1:1.15', hatc='@2', scarf='@2', arms=lambda q: (q * .3, .45, .36))
    with M.at(0, -.45, .8): M.box(1.5, .3, .1, 'woodL', plane=.02)
    return finish(M, 'racer')


def pirate():
    """a black hull with teeth: a rail of broken boards, an iron ram, and three who can't wait"""
    M = Model(66); H = Hull(5.6, 1.08, 1.0, .5, bow=.5, stern=.35, y0=3.1, deck=.74); H.build(M, top='#2e2a2d', mid='#3b3539', low='#5a201c', stripe='redD', rail='#1f1b1c', deckc=('#6f5138', '#7d5c40'), inner='#4a3628')
    mast(M, .5, .7, 6.75, .13, '#3d2c22', 'iron')
    # the ram, and the skull over it
    M.hull([(-.16, 2.9, .5), (.16, 2.9, .5), (-.14, 2.9, 1.0), (.14, 2.9, 1.0), (0, 4.1, .78), (-.05, 3.3, .55), (.05, 3.3, .55)], 'iron', plane=.03)
    with M.at(0, 3.42, 1.62, rx=.15, s=1.15):
        M.box(.46, .44, .4, 'bone', plane=.09)
        with M.at(0, .06, -.26): M.box(.3, .28, .18, 'bone', plane=.04)
        for q in (-1, 1):
            with M.at(q * .11, .2, .0): M.box(.13, .08, .13, 'ink', plane=0)
    # boards nailed up along the rail, like bad teeth
    for s in (-1, 1):
        for i in range(6):
            u = .22 + .11 * i; x, y, z = H.side(u, 1); h = [.5, .34, .58, .3, .52, .4][(i + (s > 0) * 2) % 6]
            M.hull([(s * x - .05, y - .2, z - .1), (s * x + .05, y - .2, z - .1), (s * x - .05, y + .2, z - .1), (s * x + .05, y + .2, z - .1), (s * x - .05, y - .19, z + h * .8), (s * x + .05, y - .19, z + h * .8), (s * x - .05, y + .12, z + h), (s * x + .05, y + .12, z + h)], ['#4a3a30', '#5a463a'][i % 2])
        M.beam([(s * .4, -.1, 1.08), (s * 1.0, -.1, 1.12), (s * 1.5, -.1, 1.12)], .17, 'iron', n=7, end=.14)
    sailor(M, 0, -1.55, 1.15, coat='#6a2430', hat='tricorn', hatc='#242226', beard='#2f2622', s=1.05, arms=lambda q: (q * .42, .4, .5 if q > 0 else .25))
    M.beam([(.44, -1.1, 1.55), (.62, -.75, 2.3)], .06, '#c9d0d4', n=3, end=.02)       # his sabre
    sailor(M, -.5, .95, .74, rz=.5, coat='#d8ccb0', hat='scarf', hatc='red', stand=True, s=.88, arms=lambda q: (q * .3, .3, .95 if q < 0 else .2), beard='#3a2a20')
    sailor(M, .52, 1.6, .74, rz=-.4, coat='#3f5a52', hat='scarf', hatc='#2c2a2e', stand=True, s=.86, arms=lambda q: (q * .3, .45, .3))
    rod(M, (0, -2.45, 1.4), (0, -2.55, 2.1), .06, 'iron'); lantern(M, 0, -2.55, 2.3, 1.3, '#ff9a5a')
    return finish(M, 'pirate')


def tradecog():
    """a shop that sails: everything you could want under a striped awning"""
    M = Model(67); H = Hull(5.5, 1.3, 1.02, .5, bow=.6, stern=.3, y0=3.0, deck=.74, full=.48, taper=.14); H.build(M, stripe='gold')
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
    M = Model(73); H = Hull(6.9, 1.4, 1.0, .6, bow=.9, stern=.6, full=.5, taper=.14); R = []
    for i in range(9):
        b, s, k, y = H.st(i / 8)
        R.append([(-b, y, s), (-b, y, k + (s - k) * .7), (-b * .6, y, k + (s - k) * .2), (0, y, k), (b * .6, y, k + (s - k) * .2), (b, y, k + (s - k) * .7), (b, y, s)])
    M.loft(R, lambda i, j: '#4a565c' if j == 6 else '#8fa0a6' if j in (0, 5) else '#6d7d84')
    mast(M, .45, .8, 6.9, .15, '#5c6a70', '#8fa0a6'); mast(M, -1.9, .8, 4.6, .11, '#5c6a70', '#8fa0a6')
    rod(M, (-2.2, .66, 6.1), (2.2, .66, 6.1), .1, '#5c6a70')
    sail(M, (-2.0, .72, 6.05), (2.0, .72, 6.05), (2.1, .8, 2.0), (-2.1, .8, 2.0), (0, 1.0, 0), 4, 7, lambda i, j: '#c3cfd2' if j % 2 else '#b3c0c4', torn=lambda j: [1, .8, .95, .62, 1, .72, .9][j])
    sail(M, (.02, -1.98, 4.3), (.05, -2.6, 4.45), (.1, -3.5, 1.6), (.02, -1.98, 1.6), (.3, 0, 0), 3, 3, lambda i, j: '#b3c0c4', torn=lambda j: [1, .75, .9][j])
    with M.at(0, 3.75, 2.15, rx=.25, s=1.5):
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


GR, GR2, NVY, GOLD_ = '#7c868f', '#8b959d', '#39424e', '#d9a93f'


def flaghull():
    """the Admiral's: grey, straight, scrubbed; red gun ports, a gold line, a stern full of lit windows"""
    M = Model(80); H = Flag(14, 2, 2, 1, deck=lambda u: 2.75 if u > .69 else 1.55)
    H.build(M, top=GR, mid=GR2, low='#2a3038', stripe=NVY, rail=NVY, deckc=('#a08c70', '#ae9a7c'), inner='#5a6169', rw=.15, thick=.16, lap=.07, D=7, side=[GR2, GR, GR, GR, '#2a3038'],
            us=[0, .03, .08, .15, .24, .34, .44, .54, .63, .675, .7, .705, .78, .86, .93, 1])
    for s in (-1, 1):
        for t, w in ((.8, .1), (.5, .08)):
            M.beam([(s * (H.side(u, t)[0] + .06), H.side(u, t)[1], H.side(u, t)[2]) for u in (.03, .1, .2, .35, .5, .65, .7, .85, 1)], w, GOLD_ if t > .6 else NVY, n=4)
        for u in (.2, .31, .42, .53, .64, .78, .89):
            x, y, z = H.side(u, .66)
            with M.at(s * (x + .03), y, z):
                M.box(.12, .56, .5, '#20252b', plane=0)
                with M.at(s * .16, 0, .34, ry=-s * .9): M.box(.07, .58, .46, '#b03a2c', plane=.015)
                M.beam([(0, 0, -.02), (s * .62, 0, .0)], .15, 'iron', n=7, end=.12); M.beam([(s * .5, 0, 0), (s * .64, 0, 0)], .16, GOLD_, n=7)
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
    mast(M, 1.6, 1.4, 15.2, .27, '#4a3f37'); mast(M, -3.0, 2.6, 12.2, .21, '#4a3f37')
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
    pennant(M, 0, 1.4, 14.85, 3.4, .95, '#c8432f', second='#e0b14a')
    return M.finish('flagrig', shade=.3, reach=.8, rays=32, wet=None, rise=(.9, 1.08))


def flagsails():
    """dark grey, pressed flat; a gold crown and anchor on the big one"""
    M = Model(82); c = lambda i, j: '#66717d'
    def sq(y, z0, z1, w0, w1, by, nu, nv): sail(M, (-w1, y, z1 - .08), (w1, y, z1 - .08), (w0, y + .05, z0), (-w0, y + .05, z0), (0, by, 0), nu, nv, c, t=.03)
    sq(1.95, 3.8, 9.0, 3.15, 2.85, 1.25, 4, 4); sq(1.95, 9.5, 13.4, 2.75, 1.9, .95, 3, 4); sq(-2.65, 5.1, 10.8, 2.25, 1.7, .9, 3, 3)
    sail(M, (0, 1.95, 12.4), (.02, 1.9, 12.4), (.3, 3.6, 4.4), (0, 9.1, 4.75), (.65, 0, 0), 3, 2, c, t=.03)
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
                    M.loft(R, lambda i, j, c=c: WORN if j == 1 and q > 1 else c)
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
            x, y, z = H.side(u, .48)
            with M.at(s * (x + .1), y, z):
                for a, b, c, d in ((0, .36, .1, .8), (0, -.36, .1, .8), (.4, 0, .9, .1), (-.4, 0, .9, .1)):
                    with M.at(0, a, b): M.box(.14, c if a else .86, .1 if b else .8, WORN if b > 0 else '#59524c', plane=0)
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
    ms(3.9, 1.7, 17.5, .4, .5, -.5); ms(-1.8, 1.7, 19.5, .44, -.7, -.9); ms(-6.2, 4.6, 13.5, .3, .6, -1.2)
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


YARDS = [(4.2, 10.6, 3.6, .25), (4.0, 15.6, 2.2, -.3), (-1.8, 11.8, 3.9, -.35), (-2.2, 17.6, 2.3, .4), (-6.5, 12.2, 1.8, .3)]


def galleonsails():
    """torn in long strips, each at its own height: you see the sky between them"""
    M = Model(92)
    for q, ((y, z, w, t), z0, w0, by, nv) in enumerate(zip(YARDS, (4.6, 11.3, 5.2, 12.6, 7.4), (4.2, 3.2, 4.5, 3.4, 2.4), (1.5, 1.0, 1.7, 1.1, .8), (8, 6, 8, 6, 5))):
        L = [[.95, .7, .9, .45, .88, 1, .6, .92], [.9, .55, 1, .7, .95, .5], [.6, .95, .8, 1, .42, .9, .75, .98], [1, .6, .9, .45, .85, .7], [.8, 1, .5, .9, .65]][q]
        sail(M, (-w, y + .06, z - t - .1), (w, y + .06, z + t - .1), (w0, y + .1, z0 + t), (-w0, y + .1, z0 - t), (0, by, 0), 5, nv, lambda i, j: ['#2d2b31', '#343238', '#28262b'][j % 3], t=.035, torn=lambda j, L=L: L[j])
    return M.finish('galleonsails', shade=.25, reach=.8, rays=32, wet=None, rise=(.9, 1.1))


def galleonglow():
    M = Model(93); H = Gal(18, 2, 2, 1)
    for s in (-1, 1):
        x, y, z = H.side(.085, .78); print('EYE', round(s * (x + .1), 2), round(z, 2), round(-y - .25, 2))
        with M.at(s * (x + .06), y, z, rz=-s * .6): M.hull([(-.08, -.42, .02), (.08, -.42, .02), (-.08, .42, -.16), (.08, .42, -.16), (-.08, -.36, .3), (.08, -.36, .3), (-.08, .36, .1), (.08, .36, .1)], '#ff5a2e')
        for u in PORTS:
            x, y, z = H.side(u, .48)
            with M.at(s * (x + .03), y, z): M.box(.1, .72, .64, '#7a2016' if int(u * 100) % 3 else '#a83018', plane=0)
    b, s_, k, y = H.st(1); y -= .1
    for z, L in ((s_ - 1.0, (1,)), (s_ - 2.35, (0, 2)), (s_ - 3.65, (3,))):
        for i in range(4):
            with M.at((i - 1.5) * .84, y - .18, z): M.box(.52, .06, .72, '#9fe0a0' if i in L else '#141213', plane=0)
            if i in L: print('LIT', (i - 1.5) * .84, round(z, 2), round(-y + .2, 2))
    with M.at(0, y - .22, s_ + 1.5): M.box(.34, .34, .36, '#9fe0a0', plane=0)
    return M.finish('galleonglow', shade=0, wet=None, rays=8, rise=(1, 1))


_g = lambda **k: Hull(6.5, 1.22, .78, .55, **k)
MODELS = {
    'sloop': ('ship', sloop, 0), 'smack': ('ship', smack, 0), 'cutter': ('ship', cutter, 0), 'cog': ('ship', cog, 0), 'lugger': ('ship', lugger, 0),
    'racer': ('ship', racer, 0), 'pirate': ('ship', pirate, 0), 'tradecog': ('ship', tradecog, 0),
    'fisher': ('prop', fisher, 0), 'tow': ('ship', tow, 0), 'ferry': ('ship', ferry, 0), 'barge': ('ship', barge, 0), 'wreck': ('ship', wreck, 0), 'phantom': ('ship', phantom, 0),
    'flag hull': ('big', flaghull, 0), 'flag rig': ('big', flagrig, 0), 'flag sails': ('big', flagsails, 0),
    'galleon hull': ('big', galleonhull, 0), 'galleon rig': ('big', galleonrig, 0), 'galleon sails': ('big', galleonsails, 0), 'galleon glow': ('big', galleonglow, 0),
    'dinghy': ('prop', dinghy, 0), 'paper boat': ('crowd', paper, 0),
}
SQ = [((-2.05, .74, 6.08), (2.05, .74, 6.08), (2.2, .82, 2.15), (-2.2, .82, 2.15), (0, .9, 0), 'stripes')]
FARS = {
    'sloop': farboat(_g(), gaff_far(), [(.45, 7, .13)]),
    'smack': farboat(Hull(6.5, 1.28, .74, .55, bow=.7), gaff_far(.75, 6.7, 5.9) + [((.02, -2.62, 3.4), (.1, -3.2, 3.55), (.2, -3.9, 1.5), (.02, -2.62, 1.45), (.2, 0, 0), '@2:.9')], [(.75, 6.7, .13)]),
    'cutter': farboat(Hull(6.7, 1.16, .84, .6, bow=.55), gaff_far(.45, 7.6, 6.5) + [((.02, .65, 7.1), (.03, .61, 7.1), (.42, 1.8, 2.5), (.02, 4.4, 1.46), (.3, 0, 0), 'cream')], [(.45, 7.6, .13)], '#3f6a4c'),
    'cog': farboat(Hull(6.7, 1.6, 1.0, .6, bow=.85, stern=.45, full=.46, taper=.12), SQ, [(.45, 6.9, .16)]),
    'lugger': farboat(Hull(6.7, 1.08, .62, .5, bow=.5, stern=.12), [((.14, 1.8, 4.82), (.3, -1.7, 6.62), (.36, -2.5, 1.3), (.12, 1.55, 1.35), (.6, 0, 0), '@2')], [(.55, 6.4, .13)], '#2e2422'),
}
LEVELS = {k: (-.3, 0, .3, .6) for k in MODELS}
for k in ('paper boat', 'phantom', 'flag rig', 'flag sails', 'galleon rig', 'galleon sails', 'galleon glow'): LEVELS[k] = None
LEVELS['flag hull'] = LEVELS['galleon hull'] = (-.8, 0, .8)
