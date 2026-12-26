"""Stage 5, creatures, the big ones and what flies: whale, dolphin, the kraken's head, birds on the wing, flying fish, and the black shapes in the lightning.
z up. Whale, dolphin, birds and fish swim to +y (the game's -z); the kraken looks to -y."""
from skin import *

INK = '#17181e'
def P(*a): return np.array(a, float)
def fin(M, name, reach=.35, wet=None, shade=.5, rise=(.84, 1.1), rays=64, **o): return M.finish(name, shade=shade, reach=reach, rays=rays, wet=wet, rise=rise, **o)
def seg(p, a, b):
    a, b = P(*a), P(*b); q = np.abs(p * P(1, 0, 0)) + p * P(0, 1, 1); v = b - a; t = np.clip((q - a) @ v / (v @ v), 0, 1); return np.linalg.norm(q - a - t[:, None] * v, axis=1)


def whale():
    """a humpback of a certain age: pleats in her throat, a beard of barnacles, and three scars she never talks about"""
    M = Model(601); S = Skin(1.3)
    S.ball(0, 1.4, .1, 2.45, 4.9, 2.2); S.ball(0, 5.0, .1, 2.05, 3.5, 1.6); S.ball(0, 5.3, -.55, 2.25, 3.35, 1.62, k=.7); S.limb([(0, -1.6, .1, 1.75), (0, -4.0, .12, 1.18), (0, -5.8, .16, .72), (0, -7.3, .2, .42), (0, -8.2, .22, .22)])
    base = S.dist
    def pleats(p):      # folds from the chin to the belly
        d = base(p); a = np.arctan2(np.abs(p[:, 0]), -(p[:, 2] + .1)); w = np.clip((p[:, 1] - .2) / 1.6, 0, 1) * np.clip((8.1 - p[:, 1]) / 1.2, 0, 1) * np.clip((1.12 - a) / .16, 0, 1); return d + .13 * w * (np.cos(a * 15.5) * .5 + .5)
    S.dist = lambda p: pleats(p)
    k = .5
    S.limb([(1.9, 4.0, -.9, .74), (3.4, 3.5, -1.45, .68), (4.8, 2.5, -1.95, .5), (5.75, 1.1, -2.2, .14)], .5, flat=((.33, 0, 1), 2.7))
    for q in ((2.9, 4.15, -1.25), (3.9, 3.75, -1.6), (4.8, 3.0, -1.93), (5.4, 2.2, -2.1)): S.ball(*q, .2, k=.25)
    S.limb([(0, -7.6, .22, .5), (1.5, -7.95, .26, .62), (2.7, -8.75, .32, .42), (3.5, -9.6, .36, .08)], .4, flat=((0, 0, 1), 3.2)); S.ball(0, -9.25, .25, .34, .5, .6, k=.3, cut=True)
    S.limb([(0, -.7, 1.95, .75), (0, -1.6, 2.5, .5), (0, -2.35, 2.78, .14)], .6, flat=((1, 0, 0), 2.3))
    for y, z in ((-3.4, 1.4), (-4.3, 1.14), (-5.1, .92), (-5.9, .74)): S.ball(0, y, z, .17, .3, .2, k=.2)
    mouth = lambda y: np.interp(y, [4.4, 5.4, 6.4, 7.6, 9], [-.75, -.42, -.12, .02, .02])
    S.put(M, 1580, '#46617a', [('#d9ddd6', lambda p: np.where(p[:, 0] > 2.75, -1.45 - .33 * (p[:, 0] - 3.4) - p[:, 2] - .0, np.where(p[:, 1] < -7.4, .22 - p[:, 2], -.62 - p[:, 2] + .16 * np.clip(-1.5 - p[:, 1], 0, 5) - .1 * np.clip(p[:, 1] - 4, 0, 5) * 0 - .3 * np.clip(-4 - p[:, 1], 0, 3)))),
                                ('#34495d', lambda p: np.minimum(1.35 - np.abs(p[:, 0]) * .9 + .1 * p[:, 1], p[:, 2] - 1.25)) , ('#3a5268', lambda p: np.minimum(.085 - np.abs(p[:, 2] - mouth(p[:, 1])), p[:, 1] - 4.5))], res=190)
    for y in (5.6, 6.5, 7.35): z = {5.6: 1.45, 6.5: 1.2, 7.35: .8}[y]; M.chunk(0, y, z + .08, .17, .22, .15, '#54708a', n=9, sq=.9)
    for x, y, z in ((.8, 6.9, 1.0), (.9, 5.9, 1.25), (.75, 7.7, .55)):
        for s in (-1, 1): q = on(M, (s * x, y, 4), (0, 0, -1)); M.chunk(q.x, q.y, q.z + .02, .19, .22, .15, '#54708a', n=9, sq=.9)
    for s in (-1, 1):   # the blowholes
        M.hull([(s * .1, 4.7, 1.62), (s * .3, 4.55, 1.6), (s * .14, 5.25, 1.6), (s * .1, 4.7, 1.8), (s * .25, 4.6, 1.78), (s * .13, 5.15, 1.76)], '#2b3b4b')
    def barn(p, n, r):
        t = Vector((0, 0, 1)).cross(n).normalized() if abs(n.z) < .9 else Vector((1, 0, 0)); u = n.cross(t)
        M.loft([[p + (t * math.cos(TAU * j / 6) + u * math.sin(TAU * j / 6)) * r * q + n * h * r for j in range(6)] for q, h in ((1.15, -.3), (.8, .85), (.48, .8), (.3, .4))], lambda i, j: '#cfcbb8' if i < 2 else '#5d5a50')
    for s, L in ((1, ((7.9, -.75, .2), (8.15, -.45, .16), (7.6, -1.05, .17), (3.6, .9, .2), (3.25, .65, .15), (3.9, .62, .14))), (-1, ((7.7, -.8, .19), (8.05, -.6, .15), (4.8, 1.05, .2), (4.5, .75, .15), (1.0, 1.0, .18)))):
        for y, z, r in L: h = BVHTree.FromBMesh(M.bm).ray_cast(Vector((s * 6, y, z)), Vector((-s, 0, 0))); barn(h[0], h[1], r) if h[0] else None
    for k in range(3): Q = [on(M, (6, 1.3 - .55 * k - .5 * t, 1.25 - 1.5 * t), (-1, 0, 0), .01) for t in (0, .33, .66, 1)]; M.beam(Q, .055, '#8fa6b6', n=4, up=(1, 0, 0), end=.02)
    e = on(M, (6, 4.55, -.42), (-1, 0, 0)); M.chunk(e.x - .06, e.y, e.z, .16, .34, .27, '#54708a', n=12); M.chunk(-e.x + .06, e.y, e.z, .16, .34, .27, '#54708a', n=12); eye(M, e.x + .06, e.y + .04, e.z, .16, (.97, .22, -.05))
    return fin(M, 'whale', 1.6, shade=.55)


def dolphin():
    M = Model(602); S = Skin(.16); S.ball(0, .3, .05, .31, .72, .33); S.ball(0, .85, .06, .235, .32, .245); S.ball(0, 1.0, .1, .16, .19, .16, k=.08); S.limb([(0, .95, -.02, .12), (0, 1.2, -.05, .085), (0, 1.44, -.06, .06)], .07, flat=((0, 0, 1), 1.12)); S.limb([(0, -.1, .04, .29), (0, -.6, .03, .185), (0, -.98, .02, .09), (0, -1.2, .02, .045)])
    S.limb([(0, .12, .28, .2), (0, -.12, .5, .115), (0, -.3, .65, .02)], .09, flat=((1, 0, 0), 3.4)); S.limb([(.2, .56, -.12, .13), (.42, .36, -.26, .11), (.62, .12, -.38, .025)], .06, flat=((.5, 0, 1), 3)); S.limb([(0, -1.12, .02, .1), (.24, -1.22, .03, .115), (.5, -1.47, .035, .02)], .05, flat=((0, 0, 1), 3.6)); S.ball(0, -1.43, .02, .05, .1, .1, k=.04, cut=True)
    S.put(M, 560, '#456a85', [('#8fb0c2', lambda p: np.where(p[:, 0] > .36, -1, .13 - p[:, 2] + .16 * np.sin(np.clip(p[:, 1] + .9, 0, 2.2) * 2.6) * (p[:, 1] < .9) - .0)), ('#efece0', lambda p: np.where(p[:, 0] > .36, -1, np.where(p[:, 1] > .92, -.052 - p[:, 2], -.075 - p[:, 2] - .22 * np.clip(-.1 - p[:, 1], 0, 2))))], res=110)
    line(M, [on(M, (2, y, z), (-1, 0, 0), .003) for y, z in ((1.44, -.052), (1.28, -.055), (1.12, -.055), (.99, -.035), (.93, .0))], .009, '#2f4a5e', (1, 0, 0)); line(M, [on(M, (-2, y, z), (1, 0, 0), .003) for y, z in ((1.44, -.052), (1.28, -.055), (1.12, -.055), (.99, -.035), (.93, .0))], .009, '#2f4a5e', (1, 0, 0))
    e = on(M, (2, .88, .055), (-1, 0, 0)); eye(M, e.x - .004, e.y, e.z, .033, (.93, .35, .05)); return fin(M, 'dolphin', .5)


KS, KD, KP, KB, KC = '#73395a', '#532949', '#9c5a72', '#d98f86', '#f0c9b4'
def kraken():
    """an old animal with a bad temper. The mantle leans back, the brow comes down in the middle, and the eyes (the game's own) sit deep under it"""
    M = Model(603); S = Skin(2.2)
    S.ball(0, 3.0, 7.2, 6.9, 7.2, 6.0, rot=(-.62, 0, 0)); S.ball(0, 5.4, 10.6, 4.6, 5.0, 4.0, rot=(-.7, 0, 0)); S.ball(0, -.2, 1.9, 6.2, 5.7, 4.6); S.ball(0, 0, -1.8, 7.4, 6.6, 3.6)
    S.limb([(.5, -5.0, 3.55, .75), (2.6, -5.7, 4.75, 1.25), (4.9, -4.5, 5.0, 1.2), (6.1, -2.4, 4.2, .7)], .8); S.ball(3.1, -5.2, 2.5, 2.25, 2.0, 2.05, k=.7, cut=True); S.ball(3.1, -3.9, .3, 2.7, 1.9, 1.1, k=1.0)
    S.limb([(4.6, 1.8, 6.4, 1.6), (7.9, 3.6, 8.0, 1.0), (8.9, 5.0, 9.6, .25)], 1.2, flat=((.2, 1, -.6), 2.2))
    for z, r in ((5.9, .3), (6.7, .25)): S.limb([(0, -3.4 + (z - 5.9) * .9, z, r), (2.2, -3.3 + (z - 5.9) * .9, z + .35, r), (4.2, -2.0 + (z - 5.9) * .9, z + .5, r * .5)], .5)
    ARM = []
    for a, L, c, h in ((.62, 13.5, 1.5, 1.2), (1.25, 15, -1.7, 1.6), (1.9, 14, 1.6, 1.1), (2.65, 12, -1.5, 1.0)):
        x, y, t, Q = math.sin(a) * 5, -math.cos(a) * 5, a, []
        for k in range(13):
            u = k / 12; Q.append((x, y, -.9 + h * math.sin(math.pi * min(1, u * 1.5)) + max(0, u - .6) ** 1.1 * 5.4, 1.85 * (1 - u) ** .8 + .16)); t += c * u * u * .66; l = L / 12 * (1.25 - .62 * u); x += math.sin(t) * l; y -= math.cos(t) * l
        ARM.append(Q); S.limb(Q, 1.0)
    spots = [(*S.hit((14 * math.sin(a), 2 - 14 * math.cos(a), z), (-math.sin(a), math.cos(a), -.12)), r) for a, z, r in ((.45, 9.2, 1.25), (.16, 12.2, .8), (.95, 11.4, 1.05), (1.35, 8.4, 1.2), (.75, 14.6, .8), (2.0, 11.6, 1.2), (2.6, 9.0, 1.1), (.18, 8.6, .55))]
    under = lambda p: np.where(np.hypot(p[:, 0], p[:, 1]) > 7.2, -.35 - p[:, 2] + .0, -.6 - p[:, 2])
    S.put(M, 2900, KS, [(KP, lambda p: 2.3 - p[:, 2] - .25 * np.maximum(0, p[:, 1] + 1) - (np.hypot(p[:, 0], p[:, 1]) > 7.6) * 9), (KB, under)] + [(KP, (lambda x, y, z, r: lambda p: r - np.linalg.norm(np.stack([np.abs(p[:, 0]) - x, p[:, 1] - y, p[:, 2] - z], 1), axis=1))(*q)) for q in spots], res=120)
    tree = BVHTree.FromBMesh(M.bm)
    for Q in ARM:   # suckers up the inside of each curl
        for k in range(4, 12):
            p, r = Vector(Q[k][:3]), Q[k][3]; f = (Vector(Q[min(12, k + 1)][:3]) - Vector(Q[k - 1][:3])).normalized(); o = Vector((0, 0, 1)) if k > 8 else Vector((p.x, p.y, 0)).normalized() * .3 + Vector((0, 0, -.1)); side = f.cross(Vector((0, 0, 1))).normalized(); c = Vector(Q[-1][:3]) - p; d = side if side.dot(c) > 0 else -side
            d = (d + Vector((0, 0, .1))).normalized(); u = f; v = d.cross(u); q = p + d * r * .93
            for s in (-1, 1):
                for h in (0,):
                    m = q + v * h * r * 1.1; w = r * .4
                    if s < 0: m = Vector((-m.x, m.y, m.z)); D, U, V = [Vector((-g.x, g.y, g.z)) for g in (d, u, v)]
                    else: D, U, V = d, u, v
                    M.loft([[m + (U * math.cos(TAU * j / 6) + V * math.sin(TAU * j / 6)) * w * a + D * w * b for j in range(6)] for a, b in ((1.05, -.3), (.95, .32), (.5, .08))], lambda i, j: KC if i < 1 else KB)
    return fin(M, 'kraken head', 3.2, shade=.62, rise=(.9, 1.0), rays=56, grad=[(-4, KD, .5), (.6, KD, .0), (6.5, KD, 0), (14, '#43203a', .72), (18, '#43203a', .8)])


# ------------------------------------------------------------------ on the wing. The game bends the wings itself (birdFlap): they lie flat here, at z = .05
def bird():
    """'@1' body, '@2' back and wings, '@3' tips"""
    M = Model(604); b = '@1'
    R = [(-.33, .02, .016, .012), (-.2, .025, .05, .04), (.0, .01, .088, .075), (.16, .02, .082, .076), (.27, .045, .056, .056), (.36, .055, .058, .056), (.43, .05, .03, .03)]
    M.loft([[(w * math.cos(TAU * (j + .5) / 6), y, z + h * math.sin(TAU * (j + .5) / 6)) for j in range(6)] for y, z, w, h in R], lambda i, j: '@2' if j in (0, 1) and i < 3 else b)
    M.hull([(-.02, .42, .06), (.02, .42, .06), (0, .42, .03), (0, .545, .035), (0, .53, .02)], 'ochre')
    for q in (-1, 1): M.hull([(q * .05, .375, .075), (q * .058, .35, .065), (q * .05, .36, .055), (q * .035, .37, .065)], INK)
    M.hull([(x, y, z + e) for e in (0, .012) for x, y, z in ((-.035, -.2, .02), (.035, -.2, .02), (-.15, -.44, .015), (.15, -.44, .015), (0, -.47, .02))], b)
    t = .011
    for q in (-1, 1):
        def slab(L, c): M.hull([(q * x, y, .05 + e * t) for x, y, th in L for e in ((1, -1) if th else (0,))], c)
        slab([(.045, .17, 1), (.045, -.14, 0), (.28, .24, 1), (.29, -.13, 0)], '@2'); slab([(.28, .24, 1), (.29, -.13, 0), (.52, .27, 1), (.54, -.08, 0)], '@2')
        slab([(.52, .27, 1), (.54, -.08, 0), (.82, .12, 1), (.8, -.1, 0)], '@2:1.06'); slab([(.82, .12, 1), (.8, -.1, 0), (1.06, -.1, 0), (.95, -.0, 0)], '@3')
    return fin(M, 'bird', .12, shade=.3)


def flyfish():
    M = Model(605)
    M.loft([[(w * math.cos(TAU * j / 6), y, h * math.sin(TAU * j / 6)) for j in range(6)] for y, w, h in ((-.38, .012, .03), (-.12, .055, .075), (.16, .078, .095), (.32, .055, .065), (.43, .016, .02))], lambda i, j: '#3f7fa6' if j in (0, 1, 2) else '#dfe9e8')
    for q in (-1, 1):
        M.hull([(q * .06, .24, .035), (q * .06, .06, .03), (q * .36, .16, .1), (q * .66, -.02, .13), (q * .56, -.12, .115), (q * .3, -.06, .08), (q * .06, .2, .02)], '#cfe6ee'); M.hull([(q * .04, -.12, -.03), (q * .2, -.24, -.05), (q * .16, -.3, -.05), (q * .04, -.2, -.03), (q * .04, -.14, -.045)], '#cfe6ee')
        M.hull([(q * .058, .33, .03), (q * .066, .3, .035), (q * .06, .3, .01), (q * .05, .335, .012), (q * .045, .32, .02)], INK)
    M.hull([(-.006, -.34, .02), (.006, -.34, .02), (0, -.56, .15), (0, -.45, .02), (0, -.6, -.2), (0, -.34, -.03)], '#5f9fc0')
    return fin(M, 'flyfish', .1, shade=.3)


# ------------------------------------------------------------------ black against the lightning: only an outline. It runs along x, as in the game
K = '#000000'
def d_arms():
    M = Model(606); r = M.rnd
    for a in range(4):
        s = 1 if a % 2 else -1; x, z, an, Q = (a - 1.5) * 9 + r.uniform(0, 3), -3, -.06 * s, []; y = r.uniform(-4, 2); Lw = 1 - .12 * abs(a - 1.6)
        for i in range(19): u = i / 18; Q.append(((x, y, z), 2.35 * (1 - u) ** .78 + .1)); an += (.012 + .55 * max(0, u - .35) ** 1.6 + .2 * max(0, u - .8)) * s * (1.6 if u > .6 else 1); st = (2.75 - i * .085) * Lw; x += math.sin(an) * st; z += math.cos(an) * st
        M.beam([q for q, _ in Q], 1, K, n=5) if False else M.loft([[(q[0] + w * math.cos(TAU * j / 5) * math.cos(0), q[1] + w * .5 * math.sin(TAU * j / 5), q[2] + (w * math.cos(TAU * j / 5) * -math.sin(_tan(Q, i)))) if True else None for j in range(5)] for i, (q, w) in enumerate(Q)], K)
        for i in range(4, 16):   # suckers stand out on the inside of the curl
            q, w = Q[i]; t = _tan(Q, i); M.hull([(q[0] + s * math.cos(t) * w * e + math.sin(t) * h * w * .3, q[1] + d, q[2] - s * math.sin(t) * w * e + math.cos(t) * h * w * .3) for e in (.8, 1.24) for h in (-1, 1) for d in (-.3, .3)], K)
    return M.finish('dark arms', shade=0, rays=4, wet=None)
def _tan(Q, i): a, b = Q[max(0, i - 1)][0], Q[min(len(Q) - 1, i + 1)][0]; return math.atan2(b[0] - a[0], b[2] - a[2])


def d_fin():
    """what you take for a reef, until it has a fin"""
    M = Model(607); Rr = [(-34, -.6, .5), (-29, .7, 2.2), (-22, 2.0, 4.4), (-10, 3.5, 6.5), (4, 3.9, 7), (16, 2.8, 5.6), (24, 1.2, 3.6), (30, .1, 1.6), (34, -.7, .4)]
    M.loft([[(x, w * a, max(-2.5, h * b - .6 * (1 - b))) for a, b in ((-1, -1), (-.8, .5), (-.32, .95), (0, 1), (.32, .95), (.8, .5), (1, -1))] for x, h, w in Rr], K)
    F = [(-14, 2.5), (-9, 4.6), (-5, 8), (-1.6, 12.4), (1.6, 16.4), (3.5, 17.6), (3.2, 15.2), (2.6, 13.6), (3.8, 12.2), (3.1, 10.4), (4.6, 8.8), (4.2, 7), (6.6, 5), (10.5, 2.6)]
    m = len(F) // 2
    for i in range(m - 1): a, b, c, d = F[i], F[i + 1], F[-2 - i], F[-1 - i]; M.hull([(x, y * (1 - z / 19), z) for x, z in (a, b, c, d) for y in (-.6, .6)], K)
    for x, h, t in ((-25, 1.4, 1.2), (-20.5, 2.2, 1.6), (-16.6, 2.8, 1.9), (13, 3.0, 1.8), (17, 2.5, 1.5), (20.6, 1.9, 1.2), (24, 1.2, .9)): M.hull([(x - 1.8, -.4, h - .5), (x - 1.8, .4, h - .5), (x + 1.5, -.4, h - .6), (x + 1.5, .4, h - .6), (x + 1.7, 0, h + t)], K)
    M.hull([(29, -.3, -.4), (29, .3, -.4), (36, 0, 4.6), (38, 0, 5.2), (34.5, 0, .4), (33, -.3, -1), (33, .3, -1)], K)
    return M.finish('dark fin', shade=0, rays=4, wet=None)


def d_ship():
    """a three-master with her stern up; sails in rags; somebody at the rail, looking at you"""
    M = Model(608); r = M.rnd
    Rr = [(-18.5, 2.4, 5.0, 13.0), (-14.5, 3.3, 2.0, 12.2), (-14.4, 3.3, 2.0, 10.4), (-9.6, 3.9, -.6, 9.2), (-9.5, 3.9, -.6, 6.2), (2, 4.1, -1.6, 4.9), (9.4, 3.5, -1.2, 5.4), (9.5, 3.5, -1.2, 7.0), (14.5, 1.6, .6, 8.0), (17, .3, 3.4, 8.8)]
    M.loft([[(x, -w, t), (x, -w * .8, b + 2), (x, 0, b), (x, w * .8, b + 2), (x, w, t)] for x, w, b, t in Rr], K)
    bar = lambda a, b, w, e=None: M.beam([a, b], w, K, n=4, end=e)
    for x in (-17.6, -15.6): bar((x, 0, 12), (x, 0, 14.6), .16); M.chunk(x, 0, 15, .55, .4, .6, K, n=8)      # stern lanterns
    bar((15, 0, 7.6), (25.5, 0, 12.4), .42, .18); bar((19, 0, 9.2), (19.6, 0, 6.4), .14)
    for x, h, br in ((-8, 26, 0), (2.4, 33.5, 0), (10.8, 22.5, 1)):
        bar((x, 0, 3), (x - .7, 0, h), .5, .2)
        if br: bar((x - .7, 0, h - .3), (x + 3.4, 0, h - 5.6), .24, .12)
        if not br:
            M.hull([(x - .3 + a, d, h - 5.6 + e) for a in (-1.1, 1.1) for d in (-.8, .8) for e in (0, 1.0)], K)
            for k in range(3): M.hull([(x - .7, 0, h - .2 - .5 * (k > 0)), (x - .7, 0, h - 1.5), (x - 3.2 - 1.3 * (k == 1), 0, h - .5 - .5 * k), (x - 3.0, .1, h - .9 - .4 * k)], K)
        for s in range(3):
            y, w = h - 3.4 - s * 7.2 + (1.5 if br else 0), 3.1 + s * 1.25
            if y < 10: break
            t = .03 * (s - 1) + (.12 if br else 0); bar((x - w - .4, .5, y - t * w), (x + w + .4, .5, y + t * w), .2)
            n = 7; e = [r.uniform(2.0, 6.2) for _ in range(n + 1)]
            for q in range(n):
                if r.random() < .16: continue
                a, b = -w + 2 * w * q / n, -w + 2 * w * (q + 1) / n; M.hull([(x + g, .5 + d, z) for d in (0, .3) for g, z in ((a, y + t * a), (b, y + t * b), (b * .94, y - e[q + 1]), (a * .94, y - e[q]))], K)
        for s in (-1, 1): bar((x - .5, 0, h - 5.5), (x + s * 4.2, 2.5, 5.8), .09); bar((x - .5, 0, h - 5.5), (x + s * 3.0, 2.5, 5.8), .09)
    for x, z in ((-12.4, 10.4), (-4.5, 6.0), (6.4, 5.4)): M.hull([(x + a, d, z + h) for a, h in ((-.6, -.6), (.6, -.6), (-.7, 1.2), (.7, 1.2), (-.3, 1.6), (.3, 1.6)) for d in (-.3, .3)], K); M.chunk(x + .15, 0, z + 2.0, .55, .4, .55, K, n=9); M.hull([(x - .95 + .15, d, z + 2.35) for d in (-.3, .3)] + [(x + 1.1, d, z + 2.35) for d in (-.3, .3)] + [(x + .15 + q, 0, z + 3.0) for q in (-.4, .4)], K)
    return M.finish('dark ship', shade=0, rays=4, wet=None)


MODELS = {'whale': ('prop', whale, 0), 'dolphin': ('prop', dolphin, 0), 'kraken head': ('ship', kraken, 0), 'bird': ('crowd', bird, 0), 'flyfish': ('crowd', flyfish, 0), 'dark arms': ('prop', d_arms, 0), 'dark ship': ('prop', d_ship, 0), 'dark fin': ('prop', d_fin, 0)}
LEVELS = {k: None for k in MODELS}
LEVELS['kraken head'] = (-1.5, 0, 2.5, 6, 10, 14)
