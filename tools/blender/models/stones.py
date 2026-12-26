"""Stage 7, the stone of the islands: boulders, outcrops, tors, crags, sea stacks. Cut from the same blocks as the loose rocks at sea (rocks.py), which are the measure.
'@1' the stone, '@2' what grows on it (or a stack: its upper stone), '@3' grass. z = 0 is the ground; everything goes on into it."""
from kit import *
import rocks


def block(M, x, y, z0, h, rx, ry, col, n=6, top=.7, lean=(0, 0), turn=0., plane=.05, slope=(0, 0), belly=1.0, at=.5, foot=1.12, jit=.12):
    """as at sea, but broken once and not twice on its way up: there are hundreds of these. The edge is as thin as at sea: one hundredth of the stone"""
    if plane > .15: return rocks.block(M, x, y, z0, h, rx, ry, col, n, top, lean, turn, plane, slope, belly, at, foot, jit)
    P = []
    for t, k in ((0, foot), (at, belly), (1, top)):
        for j in range(n):
            a = TAU * (j + .5 * (t == at)) / n + turn; q = k * (1 + (M.rnd.uniform(-jit, jit) if t else 0)); c, s = math.cos(a) * rx * q, math.sin(a) * ry * q
            P.append((x + c + lean[0] * t, y + s + lean[1] * t, z0 + h * t + ((c * slope[0] + s * slope[1]) if t == 1 else 0)))
    M.hull(P, col, plane=THIN * max(rx, ry, h / 2))


THIN = .046     # (times .42 in the kit: an edge of 2 hundredths of the half size)


def st(moss=0, k=1., c='@1', m='@2', lo=-9, foot=.8):
    """the three tones of the rocks at sea. moss: how flat a facet must lie for something to grow on it (0: nowhere)"""
    def f(f, i):
        n, z = f.normal.z, f.calc_center_median().z
        if moss and n > moss: return m + ':1.0'
        return f'{c}:{k * (1.5 if n > .5 else 1.12 if n > .05 else .86) * (foot if z < lo else 1):.3f}'
    return f


def flag(M, x, y, z0, h, rx, ry, col, n=6, top=.9, turn=0., plane=.05, slope=(0, 0), jit=.09):
    """a flat stone: two outlines and a planed edge, no more"""
    P = []
    for t, k in ((0, .94), (.45, 1.04), (1, top)):
        for j in range(n):
            if t == .45 and j % 2: continue
            a = TAU * j / n + turn; q = k * (1 + M.rnd.uniform(-jit, jit)); c, s = math.cos(a) * rx * q, math.sin(a) * ry * q
            P.append((x + c, y + s, z0 + h * t + (c * slope[0] + s * slope[1] if t == 1 else 0)))
    M.hull(P, col, plane=THIN * max(rx, ry))


def fin(M, name, reach=.9):
    low = -3 if name in ('stack', 'needle', 'gate') else -.15      # (what is in the ground, or deep under water)
    M.bm.normal_update(); bmesh.ops.delete(M.bm, geom=[f for f in M.bm.faces if all(v.co.z < low for v in f.verts)], context='FACES')
    return M.finish(name, shade=.55, reach=reach, rays=80, wet=None, rise=(.8, 1.12))


def boulder1():
    M = Model(801)
    block(M, 0, 0, -.5, 1.55, 1.25, 1.05, st(.8), 6, .62, (-.15, .05), .3, .06, (.18, .08), 1.02, .5)
    block(M, 1.45, -.25, -.3, .8, .5, .46, st(), 5, .6, turn=.4, plane=.04); return fin(M, 'boulder')


def boulder2():
    M = Model(802)
    block(M, -.2, .1, -.5, 1.3, 1.15, 1.0, st(.8), 7, .66, (.1, 0), .1, .06, (-.22, .1), 1.02, .45); block(M, .85, -.35, -.5, 1.75, .55, .6, st(.8), 5, .52, (.12, .05), .5, .05, (.2, 0)); return fin(M, 'boulder')


def boulder3():
    """one has slid off the other"""
    M = Model(803)
    block(M, 0, 0, -.5, 1.05, 1.3, 1.1, st(), 6, .8, turn=.2, plane=.06, slope=(.05, .1))
    with M.at(-.15, .1, .42, ry=.24, rz=.5): block(M, 0, 0, 0, .62, .95, .8, st(.8), 6, .8, plane=.05, slope=(.08, 0), foot=.95)
    block(M, -1.35, -.5, -.3, .72, .42, .5, st(), 5, .6, plane=.04); return fin(M, 'boulder')


def split1():
    """a boulder in two halves, and you could just get through"""
    M = Model(804)
    block(M, -.66, 0, -.5, 1.95, .56, 1.1, st(.75), 6, .7, (-.16, 0), .5, .06, (.24, .05)); block(M, .62, .1, -.5, 1.6, .5, 1.0, st(.75), 6, .7, (.18, 0), .3, .06, (-.2, .1)); return fin(M, 'split')


def split2():
    M = Model(805)
    block(M, -.6, 0, -.5, 1.6, .55, 1.0, st(.75), 5, .72, (-.2, 0), .2, .06, (.1, .2)); block(M, .55, -.1, -.5, 2.1, .48, .9, st(.75), 6, .6, (.1, .1), .6, .06, (.1, -.15)); block(M, 0, -1.05, -.3, .7, .4, .34, st(), 5, .6, plane=.04); return fin(M, 'split')


def cairn():
    """somebody counts something here"""
    M = Model(806); z = -.3
    for i, (r, h) in enumerate(((.78, .75), (.62, .42), (.5, .36), (.33, .32), (.2, .26))):
        with M.at(.06 * math.sin(i * 2.2), .05 * math.cos(i * 1.7), z, rz=i * 1.3, rx=.05 * (-1) ** i): flag(M, 0, 0, 0, h, r, r * .84, st(k=1 + .05 * (i % 2)), 5 + i % 2, .84, plane=.05)
        z += h * .97
    return fin(M, 'cairn', .5)


def strata(seed, L, extra=()):
    """steps of stone coming through the turf, all sloping one way"""
    def f():
        M = Model(seed)
        with M.at(ry=.12, rx=.05):
            for i, (x, y, z, a, b, h) in enumerate(L): flag(M, x, y, z, h, a, b, st(.75 if i == len(L) - 1 or i == 1 else 0, 1 + .06 * (i % 2)), 6, .92, turn=.2 + .14 * i, plane=.06)
        for x, y, r, h in extra: block(M, x, y, -.4, h, r, r * .8, st(), 5, .6, turn=x, plane=.045)
        return fin(M, 'strata')
    return f


strata1 = strata(811, ((0, 0, -.7, 1.45, 1.1, 1.05), (.16, .1, .3, 1.15, .86, .5), (-.05, .12, .74, .84, .66, .52)), ((1.55, -.6, .42, .8), (-1.4, .7, .36, .75)))
strata2 = strata(812, ((-.2, 0, -.7, 1.3, 1.2, 1.2), (.35, .1, .44, .95, .9, .42), (.3, .2, .82, .74, .6, .42), (.42, .15, 1.2, .46, .4, .46)), ((-1.35, -.7, .5, .95),))


def shards(seed, L):
    """teeth, and they lean the same way"""
    def f():
        M = Model(seed)
        for x, y, r, h, t in L: block(M, x, y, -.6, h + .6, r, r * .8, st(k=.96 + .08 * (h > 2)), 5, .3, (h * .24, h * .05), t, .06, (.5 * r, .3 * r), .96, .42)
        return fin(M, 'shards')
    return f


shards1 = shards(813, ((0, 0, .85, 3.7, .2), (.95, -.6, .6, 2.2, .7), (-.8, .6, .58, 1.7, .1), (.5, .95, .5, 1.3, .5)))
shards2 = shards(814, ((-.3, .1, .75, 2.9, .5), (.7, .2, .7, 3.6, .1), (-1.05, -.55, .5, 1.3, .3), (1.5, -.6, .46, 1.2, .8), (.3, -.95, .45, 1.0, .2)))


def tor():
    """two halves of a hill's own bones, and what came off them"""
    M = Model(815)
    block(M, -1.05, .05, -.6, 2.75, .95, 1.35, st(.72), 6, .7, (-.2, .05), .3, .08, (.25, .1)); block(M, 1.0, -.1, -.6, 2.3, .85, 1.25, st(.72), 6, .72, (.2, 0), .1, .08, (-.16, .12))
    with M.at(-.1, .15, 1.7, ry=-.12, rz=.3): block(M, 0, 0, 0, .55, 1.25, .8, st(.72), 6, .85, plane=.06, foot=.92)
    block(M, .4, -1.85, -.4, .95, .6, .5, st(), 5, .6, plane=.05); block(M, -2.3, -.9, -.4, .8, .45, .5, st(), 5, .6, turn=.5, plane=.05); return fin(M, 'tor', 1.2)


def crag(seed, L):
    """a broken tooth of rock, for hills and shores. Made for a foot of 1 and 1.7 high"""
    def f():
        M = Model(seed)
        for x, y, r, h, lx, t, sl in L: rocks.block(M, x, y, -1.0, h + 1.0, r, r * .88, st(.62), 6, .46, (lx, .1), t, .042, sl, .94, .45)
        return fin(M, 'crag')
    return f


crag1 = crag(821, ((0, 0, .86, 1.7, .25, .2, (.4, .1)), (-.6, -.35, .52, .95, -.1, .6, (.1, .2)), (.7, .4, .46, .7, .1, .1, (-.2, .1))))
crag2 = crag(822, ((-.15, .1, .8, 1.75, -.3, .5, (-.35, .2)), (.6, -.2, .58, 1.2, .16, .1, (.25, 0))))
crag3 = crag(823, ((.05, 0, .95, 1.4, .1, .4, (.1, .35)), (-.25, .35, .5, 1.75, .12, .9, (.3, 0)), (.55, -.6, .42, .62, .1, .3, (0, .2))))


# ------------------------------------------------------------------ sea stacks: 4.5 across at the waterline (half), the grass at 10. '@1' the stone at the foot, '@2' higher up, '@3' the grass
def two(z0, k=1.):
    return lambda f, i: st(0, k, '@1' if f.calc_center_median().z < z0 else '@2')(f, i)


def turf(M, x, y, z, rx, ry, n=10, h=.5):
    q = [1 + M.rnd.uniform(-.1, .1) for _ in range(n)]
    R = [[(x + rx * k * q[j] * math.cos(TAU * j / n), y + ry * k * q[j] * math.sin(TAU * j / n), z + b - (.55 * (j % 2) if i == 0 else 0)) for j in range(n)] for i, (k, b) in enumerate(((.97, -.5), (1.05, .0), (.93, h * .7), (.55, h * 1.15)))]
    M.loft(R, lambda i, j: '@3:%.2f' % (.7 if i == 0 else .95 if i == 1 else 1.08))


def birds(M, L):
    for x, y, z in L: M.hull([(x - .34, y, z + .26), (x + .3, y - .02, z + .3), (x + .1, y - .15, z + .12), (x + .1, y + .15, z + .12), (x - .06, y, z + .42), (x + .24, y, z + .52)], '#efe9da')


def stack1():
    """a waist cut by the sea, a head too big for it"""
    M = Model(831)
    block(M, 0, 0, -6, 8.0, 5.4, 5.0, two(.8), 8, .8, turn=.2, plane=.3, jit=.08, belly=.98)
    block(M, .1, .1, 1.4, 5.2, 3.9, 3.7, two(0), 7, 1.0, (-.2, .1), .1, .3, belly=.86, foot=1.0, jit=.08)
    block(M, -.15, .15, 6.0, 4.1, 4.2, 3.9, two(0, 1.03), 8, .96, (-.2, .1), .35, .32, belly=1.06, foot=.93, jit=.07)
    block(M, 3.9, -2.2, -6, 8.6, 1.7, 1.5, two(.8), 5, .6, turn=.3, plane=.2, slope=(-.3, 0)); block(M, -4.2, -1.6, -6, 7.2, 1.5, 1.6, two(.8), 5, .6, turn=.8, plane=.2)
    turf(M, -.4, .25, 10.0, 4.0, 3.75); birds(M, [(2.2, -2.2, 10.2), (-2.9, -1.6, 10.2), (4.1, -2.3, 2.5)]); return fin(M, 'stack', 2.6)


def stack2():
    """a slice has come away and leans against it"""
    M = Model(832)
    block(M, 0, .2, -6, 7.6, 5.2, 4.9, two(.8), 8, .84, turn=.5, plane=.3, jit=.08)
    block(M, .5, .3, 1.0, 9.1, 3.9, 3.8, two(0), 7, .84, (.35, .1), .2, .34, belly=.9, foot=1.04, jit=.08, slope=(.05, .02))
    with M.at(-3.6, -1.0, -5.5, ry=.13): block(M, 0, 0, 0, 12.6, 1.5, 2.1, two(6.2), 5, .5, turn=.1, plane=.24, slope=(.5, .1), belly=.95)
    block(M, 3.4, -3.0, -6, 7.7, 1.6, 1.4, two(.8), 5, .6, turn=.5, plane=.2)
    turf(M, .85, .4, 10.0, 3.45, 3.35, 9); birds(M, [(2.8, -1.4, 10.25), (.6, -2.5, 10.25)]); return fin(M, 'stack', 2.6)


def stack3():
    """steps for a giant: three heads at three heights"""
    M = Model(833)
    block(M, .8, .4, -6, 16.0, 3.7, 3.7, two(1.0), 7, .78, (-.1, .1), .2, .34, belly=.92, foot=1.2, jit=.08)
    block(M, -2.6, -.2, -6, 12.4, 2.6, 2.9, two(1.0), 6, .84, (-.15, 0), .5, .3, belly=.95, foot=1.15); block(M, 1.6, -3.0, -6, 9.4, 2.4, 2.0, two(1.0), 6, .8, turn=.1, plane=.26, belly=.95, foot=1.15)
    turf(M, .75, .5, 10.0, 3.0, 3.0, 9); turf(M, -2.75, -.2, 6.4, 2.2, 2.4, 8, .35); turf(M, 1.6, -3.1, 3.4, 1.9, 1.6, 7, .3); birds(M, [(-3.4, -1.4, 6.6), (2.0, -1.6, 10.2)]); return fin(M, 'stack', 2.6)


def needle(seed, bend):
    """thin, and it should have fallen long ago"""
    def f():
        M = Model(seed)
        block(M, 0, 0, -6, 8.2, 5.0, 4.6, two(.8), 7, .74, turn=.3, plane=.3)
        block(M, bend * .2, 0, 1.6, 4.6, 3.1, 2.9, two(0), 6, .84, (bend * .5, .1), .1, .28, belly=.9, foot=1.0)
        block(M, bend * .75, .1, 5.7, 4.0, 2.7, 2.4, two(0, 1.03), 6, .84, (bend * .5, 0), .6, .26, (.12, .05), belly=1.02, foot=.9)
        block(M, bend * 1.2, .1, 9.3, 3.7, 2.2, 1.95, two(0, .98), 5, .55, (bend * .3, 0), .2, .24, (.3 * bend, .1), belly=1.0, foot=.92)
        block(M, -3.3, -2.4, -6, 8.2, 1.4, 1.3, two(.8), 5, .55, turn=.6, plane=.2); birds(M, [(bend * 1.4, 0, 12.95), (-3.3, -2.4, 2.1)])
        return fin(M, 'needle', 2.4)
    return f


needle1, needle2 = needle(834, .7), needle(835, -.9)


def gate():
    """an arch you could sail under, if you dared. The legs stand 1.5 radii out; the grass at 10"""
    M = Model(836)
    block(M, -6.6, 0, -6, 13.6, 3.1, 3.3, two(1.0), 7, .84, (.5, 0), .2, .32, belly=.88, foot=1.2); block(M, 6.8, .2, -6, 12.6, 3.3, 3.0, two(1.0), 6, .84, (-.6, .1), .4, .32, belly=.88, foot=1.18)
    for x, z, w, h, t in ((-4.0, 6.0, 2.9, 3.4, -.34), (.1, 7.3, 3.0, 2.9, .0), (4.2, 5.7, 2.9, 3.5, .36)):
        with M.at(x, .1, z, ry=t): block(M, 0, 0, 0, h, w, 2.5, two(0, 1.02), 6, .92, turn=.5, plane=.3, foot=.9, belly=1.02, jit=.06)
    turf(M, .1, .1, 10.3, 3.3, 2.5, 9, .45); turf(M, -6.0, .1, 8.5, 2.6, 2.5, 8, .35); birds(M, [(1.6, -1.4, 10.5), (6.4, -.6, 8.7)])
    block(M, 9.6, -2.0, -6, 7.8, 1.6, 1.6, two(.8), 5, .6, turn=.3, plane=.2); return fin(M, 'gate', 2.6)


A = dict(boulder1=boulder1, boulder2=boulder2, boulder3=boulder3, split1=split1, split2=split2, cairn1=cairn, strata1=strata1, strata2=strata2, shards1=shards1, shards2=shards2, tor1=tor, crag1=crag1, crag2=crag2, crag3=crag3,
         stack1=stack1, stack2=stack2, stack3=stack3, needle1=needle1, needle2=needle2, gate1=gate)
MODELS = {'stone ' + k: ('house', f, 0) for k, f in A.items()}
LEVELS = {k: () for k in MODELS}
