"""The cliffs (stage 7b): tiles that the game bends along the rim of an island (js/islands/cliff-parts.js). Front = -y. x runs along the shore, z up.
What is near an edge keeps its size, only the middle is stretched (cliffTile: `keep`), so an edge is as thin on a wide stone as on a small one.
'@1' the stone, '@2' its top (turf, moss or snow), '@3' its foot (columns: the broken top)"""
from kit import *

R = {}


def tone(top=.8, t='@2', c='@1', k=1.):
    """what looks up is the island's own turf or snow; what looks down is in the shade"""
    def f(f, i):
        z = f.normal.z
        return t + ':1.0' if z > top else f'{c}:{k * (1.13 if z > .22 else 1.0 if z > -.2 else .84):.3f}'
    return f


def fin(M, back=1.4, reach=1.6, low=None):
    """away with what stands with its back in the island"""
    M.bm.normal_update()
    bmesh.ops.delete(M.bm, geom=[f for f in M.bm.faces if (f.normal.y > .9 and min(v.co.y for v in f.verts) > back - .3) or (low is not None and max(v.co.z for v in f.verts) < low + .01)], context='FACES')
    return M.finish('cliff', shade=.5, reach=reach, rays=80, wet=None, rise=(.95, 1.05))


def cut(M, x0, x1, z0, z1, d, back=1.4, top=None, ridge=None, chip=(.25, .7), plane=.16):
    """one cut stone: corners chipped, the face broken into a few planes"""
    r, P = M.rnd, [(x, back, z) for x in (x0, x1) for z in (z0, z1)]
    for x, sx in ((x0, 1), (x1, -1)):
        for z, sz in ((z0, 1), (z1, -1)):
            a, b = r.uniform(*chip), r.uniform(*chip) * .8; q = r.uniform(-.05, .12)
            P += [(x + sx * a, q, z), (x, q, z + sz * b)]
    w, h = x1 - x0, z1 - z0
    for u, v in ridge or ((.2, .25), (.75, .2), (.82, .72), (.3, .8), (.5, .5)):
        P.append((x0 + w * (u + r.uniform(-.06, .06)), -d * r.uniform(.75, 1.15), z0 + h * (v + r.uniform(-.06, .06))))
    b = bmesh.new(); vs = [b.verts.new(p) for p in P]; bmesh.ops.convex_hull(b, input=vs)
    bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS'); bmesh.ops.dissolve_limit(b, angle_limit=.2, verts=b.verts, edges=b.edges)
    M._add(b, top or tone(), plane=plane, crisp=.75)      # (only where the stone really turns: hundreds of these make one wall)


def block1():
    M = Model(1401); cut(M, -3, 3, 0, 4, .75); return fin(M)


def block2():
    M = Model(1402); cut(M, -3, 3, 0, 4, .95, ridge=((.14, .3), (.45, .12), (.4, .86), (.86, .5))); return fin(M)


def block3():
    """cracked from top to bottom"""
    M = Model(1403); cut(M, -3, .55, 0, 4, .8, chip=(.2, .5)); cut(M, .72, 3, 0, 3.55, .5, chip=(.15, .4)); return fin(M)


def block4():
    """a thinner stone on a thick one"""
    M = Model(1404); cut(M, -3, 3, 0, 2.55, .9, chip=(.2, .55), ridge=((.15, .4), (.55, .25), (.85, .6), (.4, .8))); cut(M, -2.7, 3, 2.68, 4, .55, chip=(.15, .4), ridge=((.2, .4), (.8, .5))); return fin(M)


def column(kind):
    """basalt: six sides, a top that broke off level or aslant. The top two metres keep their shape, the rest is stretched down to the sea bed"""
    def f():
        M = Model(1410 + kind); r = M.rnd; n = 6 if kind != 2 else 5
        A = [TAU * (j + r.uniform(-.1, .1)) / n for j in range(n)]; K = [r.uniform(.92, 1.08) for _ in A]
        sl = ((.0, .06), (.16, -.08), (-.1, .22))[kind]
        ring = lambda z, k, s=0: [(math.cos(a) * q * k, math.sin(a) * q * k, z + (sl[0] * math.cos(a) + sl[1] * math.sin(a)) * s) for a, q in zip(A, K)]
        J = -1.15 - .3 * kind
        M.loft([ring(-3, 1.0), ring(J, 1.0)], tone(9), caps=False, facet=True)
        with M.at(.03, -.03, 0, rz=.05): M.loft([ring(J, .98), ring(0, .97, 1)], tone(.7, '@3'), caps=True, plane=.11, facet=True)
        M.bm.normal_update(); bmesh.ops.delete(M.bm, geom=[f for f in M.bm.faces if f.normal.z < -.9], context='FACES')
        return M.finish('cliff', shade=.3, reach=.8, rays=60, wet=None, rise=(.95, 1.06))
    return f


def back():
    """a column in the second row: only its head is ever seen"""
    M = Model(1418); r = M.rnd; A = [TAU * (j + r.uniform(-.1, .1)) / 6 for j in range(6)]
    M.loft([[(math.cos(a), math.sin(a), z) for a in A] for z in (-3, 0)], tone(.7, '@3'), caps=True, facet=True)
    M.bm.normal_update(); bmesh.ops.delete(M.bm, geom=[f for f in M.bm.faces if f.normal.z < -.9], context='FACES')
    return M.finish('cliff', shade=.3, reach=.8, rays=60, wet=None, rise=(.95, 1.06))


def layer(kind):
    """a bed of stone in a layered cliff, ten metres of it: its lip stands out, under it the rain has washed it away"""
    def f():
        M = Model(1420 + kind); r = M.rnd; X = [-5, -2.7, -.2, 2.6, 5]; E = (0, 4); R = []
        for i, x in enumerate(X):
            e = i in E; q = lambda a: 0 if e else r.uniform(-a, a)
            t, m = -.30 + q(.28), ((.62, .5, .74)[kind] + q(.14)) * 1.6
            R.append([(x, 1.4, 1.6), (x, t, 1.6), (x + q(.3), t - .16 + q(.12), m), (x + q(.2), .22 + q(.12), 0), (x, 1.4, 0)])
        M.loft(R, tone(.7), plane=.12, crisp=1.0, facet=True); return fin(M)
    return f


def flute(kind):
    """one rib of a fluted wall, 4.6 wide and 12 high: it wanders on its way up and is broken in two or three places"""
    def f():
        M = Model(1430 + kind); r = M.rnd; Z = [0, 1.1, 3.6, 6.4, 9.3, 12]; b = bmesh.new(); V = []
        D = [.42, .8, 1.0, .82, .95, .74]; w = [r.uniform(-.45, .45) for _ in Z]
        for z, d, c in zip(Z, D, w):
            V.append([b.verts.new(p) for p in ((-2.3, 0, z), (-1.15 + c * .6, -.62 * d * r.uniform(.8, 1.2), z + (r.uniform(-.4, .4) if 0 < z < 12 else 0)), (c, -d * r.uniform(.92, 1.08), z + (r.uniform(-.5, .5) if 0 < z < 12 else 0)), (1.1 + c * .6, -.55 * d * r.uniform(.8, 1.2), z + (r.uniform(-.4, .4) if 0 < z < 12 else 0)), (2.3, 0, z))])
        for p, q in zip(V, V[1:]):
            for j in range(4): b.faces.new((p[j], p[j + 1], q[j + 1], q[j]))
        lo = [1.0]
        M._add(b, lambda f, i: ('@3' if i < 4 else '@1') + f':{1.0 + .22 * f.normal.z + (.06 if f.normal.x > 0 else -.03):.3f}', asis=True)
        return M.finish('cliff', shade=.45, reach=2., rays=60, wet=None, rise=(.92, 1.06))
    return f


def face(kind):
    """the wall between two ledges, eight metres of it and four high: two or three stones wide, the joints only hinted at"""
    def f():
        M = Model(1440 + kind)
        if kind == 0: cut(M, -4, .4, 0, 4, .7, plane=.14); cut(M, .5, 4, 0, 4, .5, plane=.14)
        elif kind == 1: cut(M, -4, -1.3, 0, 4, .5, plane=.14); cut(M, -1.2, 4, 0, 4, .8, plane=.14)
        else: cut(M, -4, 1.0, 0, 2.3, .7, plane=.14); cut(M, 1.1, 4, 0, 4, .55, plane=.14); cut(M, -4, 1.0, 2.38, 4, .45, plane=.14)
        return fin(M)
    return f


def turf(kind):
    """the turf hangs over the top: five metres of it, thick and soft, with a ragged hem. '@1' above, '@2' the hem. The ends are always the same, so that one runs into the next"""
    def f():
        M = Model(1450 + kind); r = M.rnd; X = [-2.5, -1.55, -.6, .45, 1.5, 2.5]; b = bmesh.new(); V = []
        for i, x in enumerate(X):
            e = i in (0, 5); q = (lambda a: 0) if e else (lambda a: r.uniform(-a, a)); o = -.95 + q(.3); h = -1.0 if e else -r.choice((.75, 1.0, 1.5, 1.9)) + q(.12)
            V.append([b.verts.new(p) for p in ((x, 1.1, 0), (x, o + .42, .04 + q(.05)), (x, o, -.28 + q(.07)), (x + q(.12), o + .12, h * .62), (x + q(.2), o + .36, h), (x, 1.1, -.8))])
        for p, q in zip(V, V[1:]):
            for j in range(5): b.faces.new((p[j], q[j], q[j + 1], p[j + 1])[::-1])
        C = ('@1:1.0', '@1:1.04', '@2:1.0', '@2:.86', '@2:.5')
        M._add(b, lambda f, i: C[i % 5], asis=True)
        return M.finish('cliff', shade=.35, reach=.9, rays=60, wet=None, rise=(1, 1))
    return f


def fallen(kind):
    """a stone that came down and lies in the surf"""
    def f():
        M = Model(1460 + kind)
        with M.at(0, 0, -.9, rx=.12, ry=(-.2, .28)[kind], rz=.3): cut(M, -1.2, 1.2, 0, 2.1, .9, back=.9, chip=(.15, .45), plane=.12, ridge=((.2, .3), (.8, .7)))
        return M.finish('cliff', shade=.5, reach=1.2, rays=60, wet=None, rise=(.85, 1.08))
    return f


MODELS = {f'cliff block{i + 1}': ('prop', f, False) for i, f in enumerate((block1, block2, block3, block4))}
for i in range(3):
    MODELS[f'cliff column{i + 1}'] = ('prop', column(i), False)
    MODELS[f'cliff layer{i + 1}'] = ('prop', layer(i), False)
    MODELS[f'cliff flute{i + 1}'] = ('prop', flute(i), False)
    MODELS[f'cliff face{i + 1}'] = ('prop', face(i), False)
    MODELS[f'cliff turf{i + 1}'] = ('prop', turf(i), False)
MODELS['cliff back1'] = ('prop', back, False)
for i in range(2): MODELS[f'cliff fallen{i + 1}'] = ('prop', fallen(i), False)
LEVELS = {k: () for k in MODELS}
