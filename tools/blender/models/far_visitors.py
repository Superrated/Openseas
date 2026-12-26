"""Stage 5, creatures: the visitors of the Ember Sea, the Frozen Reach and the Sleeping Sea, the mapmaker's balloon, and the animals of the islands.
Same rules as visitors.py. The island animals look to -y (the game's +z), because they walk that way there."""
from visitors import *
from visitors import box

BR, BRL = '#b0763a', '#d0944c'
def oval(rx, ry, z, n=14, w=None): return [(rx * math.sin(TAU * j / n), -ry * math.cos(TAU * j / n), z + (w(j) if w else 0)) for j in range(n)]


# ------------------------------------------------------------------ the Ember Sea
def tub():
    """the water is warm here, and nobody rings the bell"""
    M = Model(801); n = 16; w = lambda j: .17 * max(0, math.cos(TAU * j / n)); lift = lambda k: (lambda j: w(j) * k)
    M.loft([oval(.7, 1.12, -.55, n), oval(.84, 1.34, .05, n), oval(.95, 1.5, .76, n, lift(1)), oval(1.02, 1.57, .78, n, lift(1)), oval(1.02, 1.57, .9, n, lift(1)), oval(.86, 1.4, .9, n, lift(1)), oval(.8, 1.32, .5, n)], lambda i, j: 'dark' if i in (2, 3, 4) else ('wood', 'woodM')[j % 2] if i < 2 else 'woodM')
    for z, a in ((-.1, .815), (.5, .905)): M.loft([oval(a + .01, a * 1.585 + .01, z, n), oval(a + .05, a * 1.585 + .05, z, n), oval(a + .065, a * 1.585 + .065, z + .13, n), oval(a + .02, a * 1.585 + .02, z + .13, n)], lambda i, j: BRL if i == 1 else BR, caps=False)
    M.loft([oval(.82, 1.34, .5, n), oval(.8, 1.32, .55, n)], '#a9d8d6')
    S = Skin(.1, sym=False)
    for x, y, r in ((-.42, .1, .26), (.42, .3, .23), (.1, -.25, .22), (-.5, -.5, .2), (.46, -.35, .24), (-.12, .95, .24), (.3, .9, .18), (-.4, .62, .2)): S.ball(x, y, .55, r, r, r * .72)
    S.put(M, 330, '#fbf8ef', res=70)
    for q in (-1, 1): M.chunk(q * .19, .5, .7, .14, .15, .2, SKIN, n=13, sq=1); M.hull([(q * .16 + a, 1.24 + b, h) for a, b, h in ((-.08, 0, .6), (.08, 0, .6), (-.09, .04, .86), (.09, .04, .86), (-.06, .09, .92), (.06, .09, .92), (0, .1, .62))], SKIN)
    S = Skin(.04); S.ball(0, 0, .06, .1, .15, .08); S.ball(0, .09, .17, .07, .08, .07); S.limb([(0, -.1, .09, .05), (0, -.17, .14, .015)])        # his duck
    with M.at(-.42, .95, .62, rz=-.7): S.put(M, 100, '#f0c040', res=40); M.hull([(-.03, .15, .18), (.03, .15, .18), (-.03, .15, .15), (.03, .15, .15), (0, .22, .16)], '#d9622e'); eye(M, .052, .13, .19, .013, (.8, .6, .1), glint=False)
    M.hull([(x, -.45 + b, z) for x, z in ((.84, .93), (1.1, .93), (1.17, .1), (1.1, .1)) for b in (0, .66)], 'red'); M.hull([(x, -.46 + b, z) for x, z in ((1.12, .36), (1.17, .36), (1.175, .22), (1.13, .22)) for b in (0, .68)], 'cream')
    box(M, 0, -.1, .98, 2.24, .24, .07, 'woodL', plane=.03) if 0 else None
    return fin(M, 'tub', .5, wet=(-.2, .1))
def tubman():
    M = Model(802); S = Skin(.1); S.ball(0, .0, .12, .37, .27, .34); S.limb([(0, 0, .3, .24), (0, .0, .56, .13)]); S.limb([(.3, .02, .32, .12), (.44, .2, .5, .095), (.45, .5, .72, .08)], .06); S.put(M, 260, SKIN, res=56)
    with M.at(0, .03, .86, s=1.25):
        M.box(.46, .42, .46, SKIN, plane=.13); M.chunk(0, .23, -.03, .075, .08, .07, '#dc9276', n=10, sq=1); eye(M, .115, .205, .05, .03, (.2, .97, 0))
        for q in (-1, 1): tube(M, [(0, .235, -.11), (q * .13, .235, -.13), (q * .24, .2, -.05), (q * .3, .17, .04)], (.03, .05, .032, .01), '#4a3a34', 5); M.chunk(q * .175, .2, -.03, .045, .02, .035, '#e39a86', n=7, sq=1)
        T = Skin(.06, sym=False); T.ball(0, 0, .22, .27, .25, .12); T.ball(.04, .02, .32, .2, .19, .12); T.limb([(-.18, .16, .2, .09), (.14, .2, .3, .09), (.2, .0, .4, .05)], .04); T.put(M, 150, '#f4efe4', [('#d9e3e6', lambda p: .03 - np.abs(p[:, 2] - .24 - .35 * p[:, 0]))], res=50)
    return fin(M, 'tubman', .4)
def paper():
    M = Model(803)
    for q in (-1, 1):
        P_ = lambda x, z, e: (q * x, -.1 * x / .46 * .9 + e, z)
        M.hull([P_(x, z, e) for x in (0, .48) for z in (-.33, .35) for e in (-.008, .008)], ('#f1e6c6', '#e6d9b6')[q > 0])
        M.hull([P_(x, z, e) for x in (.06, .42) for z in (.2, .29) for e in (-.014, .014)], '#5a5248')
        for k in range(3): M.hull([P_(x, .1 - .13 * k + d, e) for x in (.06, .42 - .1 * ((k + (q > 0)) % 2)) for d in (0, .05) for e in (-.014, .014)], '#94897a')
        M.chunk(q * .46, -.08, 0, .075, .07, .09, SKIN, n=9, sq=1)
    M.hull([(x, y, z) for x in (.08, .28) for y in (.02 - .06, -.07 - .0) for z in (-.1, -.24)], '#7d8b8a') if 0 else None
    return fin(M, 'paper', .2)
def smithraft():
    M = Model(804)
    for i in range(6): M.beam([(-1.6 + .64 * i, -2.0 + .22 * (i % 3), 0), (-1.6 + .64 * i, 2.0 - .2 * (i % 2), 0)], .33, ('woodM', 'wood')[i % 2], n=8)
    for y in (-1.35, 1.4): box(M, 0, y, .34, 4.0, .34, .13, 'woodL')
    M.turned([(.3, .44), (.88, .38)], 10, 'woodM', plane=.03) if 0 else None
    with M.at(0, .75, 0): 
        M.turned([(.28, .46), (.36, .44), (.86, .38), (.9, .36)], 10, lambda i, j: 'woodM', plane=.04); M.turned([(.72, .4), (.8, .4)], 10, 'iron')
        S = '#676372'; box(M, 0, 0, .96, .62, .46, .14, 'iron', plane=.05); M.hull([(x, y, z) for x, y, z in ((-.17, -.15, 1.0), (.17, -.15, 1.0), (-.17, .15, 1.0), (.17, .15, 1.0), (-.3, -.2, 1.14), (.3, -.2, 1.14), (-.3, .2, 1.14), (.3, .2, 1.14))], S)
        box(M, -.02, 0, 1.22, 1.02, .46, .18, '#7a7586', plane=.05); M.hull([(.46, -.2, 1.3), (.46, .2, 1.3), (.46, -.14, 1.14), (.46, .14, 1.14), (.78, -.1, 1.3), (.78, .1, 1.3), (1.02, 0, 1.31), (.8, 0, 1.18)], '#7a7586')
    box(M, 0, -.45, .6, .8, .72, .5, 'woodL', rz=.1, plane=.05); box(M, 0, -.45, .87, .74, .66, .08, '#8a4a34', rz=.1, plane=.05)
    with M.at(-1.2, -.5, 0): M.turned([(.3, .4), (.4, .46), (.9, .5), (.98, .54), (.98, .42), (.86, .38)], 11, lambda i, j: '#4c4853' if i < 3 else 'iron'); M.turned([(.84, .38), (.9, .38)], 9, '#c23c1c'); [M.hull([(x + a, y + b, z) for a, b, z in ((-.12, -.08, .86), (.12, -.08, .86), (0, .12, .86), (.02, 0, h))], c) for x, y, h, c in ((-.12, .08, 1.28, '#ff9a36'), (.12, .1, 1.18, '#ff7a24'), (.02, -.12, 1.42, '#ffb74a'))]
    for a in (0, 1.6, 3.1, 4.7): M.hull([(-1.2 + .47 * math.cos(a) + d, -.5 + .47 * math.sin(a) + e, h) for d in (-.05, .05) for e in (-.05, .05) for h in (.55, .72)], '#ff8a2e') if 0 else None
    M.loft([[(1.25 + r * math.cos(TAU * j / 9), .9 + r * math.sin(TAU * j / 9), z) for j in range(9)] for r, z in ((.22, .3), (.3, .7), (.33, .72), (.33, .78), (.26, .78), (.24, .66))], lambda i, j: 'wood' if i < 1 else 'woodL' if i < 4 else '#5f8fa0')
    for x in (-1.5, 1.5): M.beam([(x, -1.7, .2), (x * 1.02, -1.76, 2.75)], .085, 'dark', n=6, end=.065)
    M.beam([(-1.52, -1.76, 2.62), (-.7, -1.76, 2.46), (0, -1.76, 2.42), (.7, -1.76, 2.46), (1.52, -1.76, 2.62)], .035, 'rope', n=4)
    for k in range(6): x = -1.1 + .44 * k; z = 2.5 - .08 * math.cos(x * 1.5); tube(M, [(x, -1.76, z), (x, -1.76, z - .34), (x + .09, -1.76, z - .43), (x + .17, -1.76, z - .33), (x + .15, -1.76, z - .26)], (.03, .03, .03, .024, .008), '#9a96a6', 4)
    return fin(M, 'smithraft', .6, wet=SEA)
def smith():
    M = Model(805); sailor(M, 0, 0, .02, s=1.0, coat='#c98a62', hat='scarf', hatc='red', beard='#c9c2b6', hair='#c9c2b6', legs='#3b3842', arms=lambda q: (.34, .06, .4) if q > 0 else (-.34, .4, .72), skin='#d9a27a')
    with M.at(0, 0, .02, s=1.2):
        M.hull([(x, y, z) for x, y, z in ((-.22, .3, .52), (.22, .3, .52), (-.32, .36, .12), (.32, .36, .12), (-.3, .5, .1), (.3, .5, .1), (-.2, .2, .56), (.2, .2, .56))], '#7a4a34')
        pass
    return fin(M, 'smith')
def hammerarm():
    M = Model(806); tube(M, [(0, -.04, 0), (.03, .28, -.07), (0, .55, 0)], (.125, .105, .085), '#d9a27a', 7); M.chunk(0, .56, .02, .1, .1, .1, '#d9a27a', n=10, sq=1); M.beam([(0, .55, -.26), (0, .55, .46)], .04, 'woodL', n=6); box(M, 0, .55, .44, .2, .44, .2, '#5b5662', plane=.05); box(M, 0, .8, .44, .23, .06, .23, '#7a7586', plane=.02); return fin(M, 'hammerarm', .3)
def hook():
    M = Model(807); tube(M, [(0, 0, .15), (0, 0, -.06), (.05, 0, -.13), (.11, 0, -.08), (.11, 0, -.0)], (.026, .026, .026, .022, .006), '#ff9a3c', 5); M.chunk(0, 0, .17, .035, .02, .035, '#ffb45a', n=7, sq=1); return M.finish('hook', shade=0, rays=8, wet=None)
def hotstone():
    M = Model(808); M.wear = 1.05; c = lambda f, i: '#b3a798' if f.normal.z > .5 else '#9c9184' if f.normal.z > -.2 else '#857b70'
    block(M, 0, 0, -.85, 1.38, 1.62, 2.1, c, 9, .8, (0, 0), .2, .07, (.03, .02)); 
    for x, y, r in ((.95, -1.1, .2), (-.8, -.7, .16), (.7, 1.25, .19), (-.55, 1.3, .13), (1.0, .3, .12)): q = on(M, (x, y, 3), (0, 0, -1)); M.loft([[(q.x + r * k * math.cos(TAU * j / 7), q.y + r * k * math.sin(TAU * j / 7), q.z + h) for j in range(7)] for k, h in ((1.15, -.03), (1, .025), (.7, .0))], lambda i, j: '#a0958a' if i == 0 else '#736b62')
    return fin(M, 'hotstone', .6, wet=(-.1, .15))
def lizard():
    M = Model(809); S = Skin(.06, sym=False); O, K_, Y = '#e8672b', '#2c2630', '#f6c274'
    S.limb([(0, .1, .19, .19), (0, -.2, .2, .2), (0, -.5, .17, .13), (.16, -.85, .13, .1), (.5, -1.12, .11, .07), (.86, -1.0, .1, .045), (.98, -.78, .1, .012)], flat=((0, 0, 1), 1.12)); S.limb([(0, .1, .19, .18), (0, .42, .19, .13)]); S.ball(0, .66, .19, .2, .2, .125); S.ball(0, .84, .15, .14, .12, .085)
    for q in (-1, 1):
        S.ball(q * .13, .76, .27, .065, .08, .055, k=.04)
        for y, f in ((.24, 1), (-.4, -1)): S.limb([(q * .15, y, .17, .08), (q * .42, y + .1 * f, .19, .06), (q * .52, y + .26 * f, .04, .055)], .05); S.ball(q * .54, y + .32 * f, .03, .1, .1, .03, k=.04)
    band = lambda p: np.minimum(.055 - np.abs(((p[:, 1] + .03) % .3) - .15), p[:, 2] - .16) - (p[:, 1] > .45) * 9 - (np.abs(p[:, 0]) > .3) * (p[:, 1] > -.7) * 9
    S.put(M, 720, O, [(Y, lambda p: .085 - p[:, 2]), (K_, band), (K_, lambda p: np.minimum(.035 - np.abs(np.abs(p[:, 0]) - .05), np.minimum(p[:, 1] - .5, p[:, 2] - .2)))], res=100)
    line(M, [on(M, (x, 1.2, .135), (0, -1, 0), .002) for x in (-.11, -.05, .05, .11)], .012, '#7a2f18', (0, 0, 1)); return fin(M, 'lizard', .3)
def lizeyes():
    M = Model(810); eye(M, .15, 0, 0, .05, (.75, .6, .35), col='#ffe28a', glint=False); pupil(M, .15, 0, 0, .05, (.75, .6, .35), .22, .8); return M.finish('lizeyes', shade=0, rays=8, wet=None)


# ------------------------------------------------------------------ the Frozen Reach
def plate(M, r, long, seed):
    n = 10; q = random.Random(seed); K_ = [q.uniform(.86, 1.12) for _ in range(n)]; T = [q.uniform(-.14, .14) for _ in range(n)]
    R = lambda s, z, w=0: [(math.cos(TAU * (j + T[j]) / n) * r * s * K_[j], -math.sin(TAU * (j + T[j]) / n) * r * s * K_[j] * long, z + w * math.sin(j * 2.3)) for j in range(n)]
    M.loft([R(.8, -.95), R(.98, -.3), R(1.05, -.02), R(1.03, .24, .02), R(.98, .37, .03), R(.86, .455, .03), R(.5, .47)], lambda i, j: (DEEP, BLUE, ICE, PALE, SNOW, SNOW, SNOW)[min(i, 6)])
def fisherice():
    """a good hut, a good hole, a good bucket. The rest of the ice left in March"""
    M = Model(820); plate(M, 3.7, 1, 392)
    with M.at(1.5, -1.6, .42):
        box(M, 0, 0, 1.0, 2.3, 2.1, 2.1, 'woodM', plane=.06)
        for k in range(6): box(M, -1.0 + .4 * k, 1.06, 1.0, .33, .05, 1.96, ('wood', '#a56f42')[k % 2], plane=.02)
        M.hull([(x, y, z) for y in (-1.05, 1.07) for x, z in ((-1.15, 2.0), (1.15, 2.0), (0, 2.95))], 'woodM')
        for q in (-1, 1): M.hull([(q * x, y, z) for y in (-1.38, 1.38) for x, z in ((1.5, 1.82), (1.52, 2.0), (0, 3.0), (0, 3.2))], '#7a5438'); M.hull([(q * x, y, z) for y in (-1.44, 1.46) for x, z in ((1.62, 1.9), (1.6, 2.1), (1.2, 2.5), (0, 3.44), (0, 3.18))], SNOW)
        box(M, -.4, 1.12, .72, .78, .08, 1.42, 'red', plane=.03); M.chunk(-.12, 1.2, .7, .05, .05, .05, 'gold', n=7, sq=1); box(M, .55, 1.12, 1.15, .62, .07, .6, 'dark', plane=.02); box(M, .55, 1.15, 1.15, .48, .06, .46, '#ffd890', plane=0); box(M, .55, 1.19, 1.15, .05, .03, .5, 'dark', plane=0); box(M, .55, 1.2, .8, .74, .16, .1, SNOW, plane=.03)
        M.beam([(.7, -.4, 2.2), (.7, -.4, 3.5)], .15, 'iron', n=8); 
        with M.at(.7, -.4, 3.5): M.turned([(0, .19), (.12, .19)], 8, 'iron'); M.turned([(.22, .27), (.4, .04)], 8, 'iron'); M.beam([(0, 0, 0), (0, 0, .3)], .05, 'iron', n=4)
        for x in (.3, .85): M.beam([(x + .55, 1.25, .1), (x + .42, 1.16, 1.75)], .05, '#c9a26a', n=4)      # his skis
    with M.at(-.9, 1.6, .44): 
        n = 11; M.loft([[(r * math.cos(TAU * j / n), r * math.sin(TAU * j / n), z + .02 * math.sin(3 * j)) for j in range(n)] for r, z in ((.86, .0), (.78, .09), (.64, .1), (.58, .03))], lambda i, j: SNOW if i < 2 else PALE); M.turned([(.0, .6), (.035, .6)], n, '#1f4a66')
    box(M, -.9, -.05, .7, .76, .6, .5, 'woodL', rz=.1, plane=.05); box(M, -.9, -.05, .98, .7, .56, .07, '#8a4a5a', rz=.1, plane=.04)
    with M.at(-1.85, .5, .42):
        M.turned([(0, .25), (.46, .33), (.5, .35), (.5, .28), (.36, .26)], 10, lambda i, j: 'wood' if i < 2 else 'woodL')
        for q, a in ((-.1, -.25), (.1, .3)): 
            with M.at(q, 0, .35, ry=a): M.hull([(-.07, 0, 0), (.07, 0, 0), (0, .06, 0), (0, -.06, 0), (0, 0, .32), (0, .05, .3)], '#8fa6b4'); M.hull([(0, -.03, .26), (0, .03, .26), (-.17, 0, .52), (.17, 0, .52), (0, 0, .42)], '#7d95a5')
    M.beam([(-2.45, -1.4, .3), (-2.4, -1.4, 3.05)], .06, 'dark', n=5); 
    with M.at(-2.4, -1.4, 2.72, rz=math.pi / 2): pen(M)
    return fin(M, 'fisherice', .7, wet=None)
def pen(M): M.hull([(d, -x, z) for d in (-.015, .015) for x, z in ((0, .32), (0, -.32), (.95, .02))], 'red')
def fisherman():
    M = Model(821); sailor(M, 0, 0, .02, s=.96, coat='#9a6238', hat='hood', hatc='#7d4d2c', beard='#dcd6c8', legs='#3a3f4c', arms=lambda q: (q * .12, .5, .34)); 
    with M.at(0, .03, .02, s=.96 * 1.2): 
        n = 12; T = [(.42 * math.cos(TAU * j / n), .28 + .06 * 1, .86 + .47 * math.sin(TAU * j / n)) for j in range(n + 1)]; M.beam(T, .085, '#e8dcc4', n=5)
    return fin(M, 'fisherman')
def fishrod():
    M = Model(822); M.beam([(0, -.1, -.07), (0, .7, .5), (0, 1.35, .72)], .045, 'woodL', n=5, end=.02); M.beam([(0, 1.35, .72), (0, 1.38, -.75)], .012, '#e8e2d2', n=3); M.chunk(0, .06, .04, .07, .04, .07, BR, n=8, sq=1); M.chunk(0, 1.38, -.7, .07, .07, .08, 'red', n=9, sq=1); return M.finish('fishrod', shade=.2, reach=.2, rays=16, wet=None)
PB, PBL = '#2e313d', '#3c4050'
def penguinice():
    M = Model(823); plate(M, 2.0, 1, 399); M.chunk(-1.1, -.5, .46, .34, .32, .2, SNOW, n=16)
    with M.at(.98, -.05, .47, rz=-.28):      # his whole life, and labels of where it has been
        box(M, 0, 0, .36, .98, .36, .7, '#a5673a', plane=.07); [box(M, x, y, z, .15, .15, .15, '#7a4728', plane=.03) for x in (-.43, .43) for y in (-.12, .12) for z in (.07, .65)]; [box(M, x, 0, .36, .08, .385, .72, '#7a4728', plane=.02) for x in (-.24, .24)]
        tube(M, [(-.14, 0, .7), (-.13, 0, .84), (.13, 0, .84), (.14, 0, .7)], (.035,) * 4, 'dark', 5)
        for x, z, c, a in ((-.05, .48, 'cream', .15), (.36, .28, 'teal', -.2), (.06, .2, 'gold', .1), (-.38, .3, 'red', -.12)): box(M, x, .185, z, .22, .02, .17, c, ry=a, plane=0)
    return fin(M, 'penguinice', .6, wet=None)
def penguin():
    M = Model(824); S = Skin(.12); S.ball(0, -.02, .46, .43, .39, .47); S.limb([(0, -.02, .7, .32), (0, 0, 1.12, .2)]); S.limb([(0, -.3, .2, .12), (0, -.48, .05, .04)])
    S.put(M, 420, PB, [('#f6f1e6', lambda p: p[:, 1] - .09 - np.abs(p[:, 0]) * .42)], res=64)
    for q in (-1, 1): M.hull([(q * .18 + a, b, h) for a, b, h in ((-.1, .15, 0), (.1, .15, 0), (-.15, .5, 0), (0, .56, 0), (.15, .5, 0), (0, .2, .13), (0, .45, .05))], '#e08a3a')
    M.loft([[(r * math.cos(TAU * j / 10), r * math.sin(TAU * j / 10), z + .03 * math.sin(TAU * j / 10 + 2)) for j in range(10)] for r, z in ((.28, .96), (.34, 1.04), (.33, 1.14), (.22, 1.2))], 'red'); M.hull([(.1, .3, 1.06), (.28, .26, 1.04), (.06, .44, .58), (.26, .42, .54), (.1, .34, 1.0), (.16, .48, .56)], 'red'); M.hull([(.075, .425, .7), (.255, .4, .67), (.065, .455, .6), (.255, .43, .57), (.15, .47, .63)], 'cream')
    return fin(M, 'penguin', .5)
def penguinhead():
    M = Model(825); S = Skin(.07); S.ball(0, 0, .05, .2, .22, .2); S.limb([(0, 0, -.12, .17), (0, 0, 0, .18)]); S.put(M, 260, PB, [('#f6f1e6', lambda p: .135 - np.hypot((p[:, 1] - .1) * .9, p[:, 2] - .02) - (np.abs(p[:, 0]) < .02) * 9), ('#efc04a', lambda p: .07 - np.hypot(p[:, 1] - .02, p[:, 2] + .06) - (np.abs(p[:, 0]) < .1) * 9)], res=60)
    M.hull([(-.055, .19, .05), (.055, .19, .05), (-.045, .19, -.03), (.045, .19, -.03), (0, .34, .02), (0, .44, -.03), (0, .3, -.035)], '#e08a3a'); eye(M, .15, .13, .07, .036, (.75, .66, .05)); [M.beam([(q * .125, .19, .135), (q * .185, .1, .115)], .013, PB, n=4) for q in (-1, 1)]
    return fin(M, 'penguinhead', .3)
def map_():
    M = Model(826)
    for q in (-1, 1):
        P_ = lambda x, z, e: (q * x, -.075 * x / .42 + e, z); M.hull([P_(x, z, e) for x in (0, .43) for z in (-.31, .31) for e in (-.006, .006)], ('#f1e6c6', '#e6d9b6')[q > 0])
        for x, z, w in ((.25, .13, .12), (.17, -.12, .09), (.33, -.1, .06)): M.hull([P_(x + w * a, z + w * b, e) for a, b in ((-1, -.4), (-.5, .7), (.5, .8), (1, -.1), (.3, -.8)) for e in (-.012, .012)], '#8fae8a')
        M.beam([P_(.04, -.24, -.012), P_(.16, -.02, -.012), P_(.3, .02, -.012), P_(.38, .22, -.012)], .012, 'red', n=3)
    return fin(M, 'map', .2)
def pflip():
    """hangs down from its joint; the same left and right"""
    M = Model(827); S = Skin(.05, sym=False); S.limb([(0, 0, 0, .075), (0, .01, -.28, .11), (0, 0, -.56, .035)], flat=((1, 0, 0), 2.4)); S.put(M, 80, PBL, res=44); return fin(M, 'pflip', .2)
WH, WHD, WHS = '#f0e8d6', '#ddd1b8', '#e6dbc4'
def bearice(): M = Model(828); plate(M, 1.75, 1.2, 403); return fin(M, 'bearice', .5, wet=None)
def bear():
    """flat out, all of him. It was a bigger piece this morning"""
    M = Model(829); S = Skin(.24); S.ball(0, -.75, .56, .72, .66, .6); S.ball(0, -.1, .55, .66, .7, .54); S.ball(0, .5, .52, .56, .5, .46); S.limb([(0, .5, .6, .4), (0, .85, .7, .32)]); S.limb([(.4, .55, .42, .28), (.55, 1.05, .22, .2), (.5, 1.5, .13, .17)], .16); S.ball(.5, 1.62, .11, .2, .18, .12, k=.08); S.limb([(.52, -.8, .36, .36), (.86, -.5, .2, .24), (.86, -.2, .13, .18)], .14); S.ball(0, -1.4, .5, .13, .12, .13, k=.1)
    S.put(M, 980, WH, [(WHD, lambda p: .13 - p[:, 2])], res=90)
    for q in (-1, 1):
        for k in (-1, 0, 1): M.hull([(q * .5 + k * .11 + a, 1.76 + b, .08 + h) for a, b, h in ((-.03, 0, .04), (.03, 0, .04), (-.03, 0, -.03), (.03, 0, -.03), (0, .1, -.05))], '#3a3638')
    return fin(M, 'bear', .8, wet=None)
def bearhead():
    M = Model(830); S = Skin(.1); S.ball(0, .06, .05, .36, .36, .32); S.limb([(0, -.4, -.06, .34), (0, -.1, .0, .33)], .15); S.ball(.17, .16, -.06, .18, .2, .18, k=.08); S.limb([(0, .3, -.02, .2), (0, .62, -.08, .145)], .1, flat=((0, 0, 1), 1.12)); S.ball(.27, -.02, .33, .115, .07, .11, k=.05); S.ball(.27, .05, .34, .06, .05, .06, k=.02, cut=True)
    S.put(M, 640, WH, [(WHD, lambda p: np.minimum(-.17 - p[:, 2], p[:, 1] - .2))], res=84)
    M.hull([(q * x, y, z) for q in (-1, 1) for x, y, z in ((.1, .72, .02), (.08, .78, -.02), (.05, .76, -.09), (.08, .66, .03))], '#2a2628'); line(M, [on(M, (x, y, -.17), d, .003) for x, y, d in ((-1, .5, (1, 0, 0)), (-1, .64, (1, 0, 0)), (0, 2, (0, -1, 0)), (1, .64, (-1, 0, 0)), (1, .5, (-1, 0, 0)))], .013, '#5a4e48', (0, 0, 1)); eye(M, .185, .335, .13, .042, (.5, .85, .15)); return fin(M, 'bearhead', .4)


# ------------------------------------------------------------------ the Sleeping Sea
def bed():
    """brass, and well made. It has been a long way without waking him"""
    M = Model(840); G, GL = '#d6a23e', '#ecc25e'
    for x in (-1, 1):
        for y, h in ((1.75, 1.35), (-1.75, 1.95)): M.beam([(x, y, -.5), (x, y, h)], .1, G, n=8); M.chunk(x, y, h + .12, .17, .17, .17, GL, n=14, sq=1); 
        for y, h in ((1.75, 1.35), (-1.75, 1.95)):
            with M.at(x, y, 0): M.turned([(.42, .14), (.52, .14)], 8, GL); M.turned([(h - .04, .14), (h + .02, .14)], 8, GL)
    for y, h, a in ((1.75, 1.15, .12), (-1.75, 1.65, .3)):
        M.beam([(-1, y, h), (-.5, y, h + a * .8), (0, y, h + a), (.5, y, h + a * .8), (1, y, h)], .07, G, n=6); M.beam([(-1, y, .45), (1, y, .45)], .06, G, n=5)
        for k in range(-2, 3): M.beam([(k * .33, y, .45), (k * .33, y, h + a * (1 - abs(k) * .12))], .04, G, n=5)
        M.chunk(0, y, .45 + (h - .45) * .55, .12, .07, .12, GL, n=10, sq=1)
    box(M, 0, 0, .1, 2.0, 3.5, .3, 'woodM', plane=.06); box(M, 0, 0, .44, 1.98, 3.42, .44, '#f8efdf', plane=.3)
    S = Skin(.12); S.ball(.35, -1.28, .8, .45, .34, .16); S.ball(0, -1.28, .8, .5, .3, .13); S.put(M, 150, '#fdf8ee', res=48)
    with M.at(1.62, -1.2, 0): M.turned([(.7, .4), (.8, .42), (.83, .38)], 11, 'woodL', plane=.02); M.beam([(0, 0, .7), (0, 0, -.5)], .09, 'woodM', n=6, end=.18); M.chunk(0, 0, -.55, .5, .5, .2, 'woodM', n=16)
    with M.at(1.5, -1.32, .82): M.turned([(0, .15), (.04, .16)], 9, G); M.turned([(.03, .075), (.26, .065)], 8, '#f8efdf'); M.hull([(-.035, 0, .27), (.035, 0, .27), (0, .035, .27), (0, -.035, .27), (0, 0, .46), (.02, 0, .34)], '#ffc24d')
    box(M, 1.78, -1.06, .87, .32, .24, .08, '#b23c2b', rz=.5, plane=.02); box(M, 1.78, -1.05, .93, .28, .2, .04, '#efe6d2', rz=.35, plane=0)
    return fin(M, 'bed', .5, wet=(-.3, .05))
def quilt():
    M = Model(841); C_ = ['#df8f9f', '#f6ecdc', '#93b8a8', '#b3a0cc', '#ecca82', '#89a8c2']; X = [-1.14, -1.02, -.62, -.2, .2, .62, 1.02, 1.14]
    def P_(a, b):
        x = X[a]; u = b / 6; y = 1.66 - 2.5 * u; body = math.exp(-x * x * 3.6) * (.34 + .16 * math.sin(math.pi * (u - .1)) + (.18 if b == 1 else 0) * math.exp(-x * x * 6)); return Vector((x, y, .18 + .03 * math.sin(b * 2) if a in (0, 7) else .7 + body + (.02 if (a + b) % 2 else 0)))
    for a in range(7):
        for b in range(6):
            q = [P_(a, b), P_(a + 1, b), P_(a + 1, b + 1), P_(a, b + 1)]; m = sum(q, Vector()) / 4; n = (q[1] - q[0]).cross(q[2] - q[0]).normalized(); n = -n if n.z < 0 and abs(n.z) > .2 else n; n = Vector((math.copysign(1, X[a] + .01), 0, .1)) if a in (0, 6) else n
            M.hull([p - n * .06 for p in q] + q + [m + (p - m) * .62 + n * .05 for p in q], C_[(a * 2 + b * 3) % 6])
    M.hull([(x, -.86 + d, z) for d in (-.12, .12) for x, z in ((-1.0, .74), (-.5, .95), (0, 1.2), (.5, .95), (1.0, .74), (-1.0, .68), (1.0, .68))], '#fdf8ee')
    return fin(M, 'quilt', .3)
def sleeper():
    """on his back, at peace. y is up his face, z is where he snores"""
    M = Model(842); S = Skin(.1); S.ball(0, 0, .02, .3, .3, .27); S.ball(.12, .1, .06, .16, .15, .16, k=.08); S.ball(.3, -.02, .02, .05, .08, .07, k=.02); S.put(M, 220, SKIN, [('#e6a08a', lambda p: .075 - np.linalg.norm(np.stack([np.abs(p[:, 0]) - .19, p[:, 1] - .08, p[:, 2] - .22], 1), axis=1))], res=54)
    M.chunk(0, .06, .32, .085, .09, .1, '#dc9276', n=11, sq=1)
    for q in (-1, 1):
        L = [on(M, (q * x, y, 1), (0, 0, -1), .0) for x, y in ((.06, -.04), (.1, -.015), (.15, -.015), (.19, -.05))]; M.beam(L, .015, INK, n=4); tube(M, [(0, .16, .29), (q * .13, .19, .27), (q * .25, .15, .2), (q * .3, .08, .17)], (.045, .062, .04, .012), '#efe9dc', 5)
    return fin(M, 'sleeper', .3)
def nightcap():
    M = Model(843); S = Skin(.06, sym=False); S.limb([(0, -.12, .02, .3), (0, -.42, .1, .2), (.18, -.72, .12, .11), (.42, -.86, .02, .05)]); S.put(M, 190, '#5877ad', [('#89a4cf', lambda p: .05 - np.abs((np.hypot(p[:, 0], p[:, 1] + .1) % .26) - .13) - (p[:, 1] > -.2) * 9)], res=56)
    with M.at(0, -.08, .02, rx=math.pi / 2): M.turned([(-.0, .33), (.03, .36), (.13, .35), (.16, .31)], 11, '#48659a')
    M.chunk(.47, -.88, .0, .12, .12, .12, '#e8c45a', n=14, sq=1); return fin(M, 'nightcap', .3)
def meadow():
    M = Model(844)
    for i in range(6): M.beam([(-1.5 + .6 * i, -3.25 + .2 * (i % 3), 0), (-1.5 + .6 * i, 3.3 - .2 * (i % 2), 0)], .31, ('woodM', 'wood')[i % 2], n=8)
    n = 14; rr = lambda s, z: [((1.72 * math.copysign(abs(math.cos(TAU * (j + .5) / n)) ** .45, math.cos(TAU * (j + .5) / n))) * s, 3.08 * math.copysign(abs(math.sin(TAU * (j + .5) / n)) ** .55, math.sin(TAU * (j + .5) / n)) * s, z + .03 * math.sin(j * 2.1)) for j in range(n)]
    M.loft([rr(.96, .24), rr(1.02, .33), rr(.98, .46), rr(.6, .47)], lambda i, j: ('#7a6248', '#8a9d62', '#93a976')[min(i, 2)])
    for x, y in ((-1.4, 2.5), (1.35, 1.7), (-1.3, -1.8), (1.3, -2.6), (.1, 2.7), (-.05, -2.75)):
        for k in range(4): a = 1.57 * k + x; M.hull([(x + .1 * math.cos(a) + d, y + .1 * math.sin(a) + e, .42) for d, e in ((-.05, 0), (.05, 0), (0, .05))] + [(x + .24 * math.cos(a), y + .24 * math.sin(a), .78)], '#aebf80')
    for x, y, c in ((-1.15, 2.75, '#f0bfc8'), (1.1, 1.4, '#faf4ec'), (1.05, -2.4, '#f0bfc8'), (-1.05, -2.2, '#e8c45a')): M.beam([(x, y, .4), (x, y, .66)], .02, '#6d8a50', n=3); M.chunk(x, y, .7, .09, .09, .06, c, n=9, sq=1)
    for x, z, a in ((-1.38, 1.5, .05), (0, 1.46, -.03), (1.38, 1.52, .02)): M.beam([(x, 0, .36), (x + a, 0, z)], .095, 'woodL', n=6, end=.08); M.chunk(x + a, 0, z + .02, .1, .1, .06, 'wood', n=9)
    for z, r in ((.82, .03), (1.24, -.035)): box(M, 0, .07, z, 3.1, .07, .15, 'woodL', ry=r, plane=.03)
    return fin(M, 'meadow', .6, wet=SEA)
def lamb(c, d, f, n=300, tri=130, name='lamb', back=False, graze=False):
    def g():
        M = Model(845); S = Skin(.08)
        with M.at(rz=math.pi if back else 0):
            for x, y, z, r in ((0, .24, .56, .27), (0, -.05, .57, .31), (0, -.3, .55, .26), (.17, .16, .52, .19), (.2, -.08, .52, .2), (.16, -.3, .5, .19), (.1, .05, .74, .17), (.09, -.22, .7, .17), (.08, .27, .68, .15), (0, -.52, .6, .08)): S.ball(x, y, z, r)
            S.put(M, n, c, [(d, lambda p: .4 - p[:, 2])], res=52)
            T0 = M.M
            if graze: M.M = M.M @ Matrix.Translation((0, .42, .62)) @ Matrix.Rotation(-1.15, 4, 'X') @ Matrix.Translation((0, -.4, -.74))
            H = Skin(.05); H.ball(0, .5, .8, .12, .13, .12); H.limb([(0, .54, .77, .1), (0, .7, .68, .07)]); H.limb([(.09, .5, .83, .04), (.2, .49, .8, .04), (.29, .49, .74, .015)], .03, flat=((0, 0, 1), 1.6)); H.put(M, tri, f, res=48); M.chunk(0, .47, .93, .14, .12, .09, c, n=14, sq=1)
            K0, M.M = M.M, T0
            for q in (-1, 1):
                for y in (-.24, .24): M.beam([(q * .14, y, .42), (q * .145, y, .0)], .048, f, n=5)
            M.M = K0; eye(M, .085, .6, .81, .026, (.75, .65, .1), glint=False, col='#f3e8c0'); pupil(M, .085, .6, .81, .026, (.75, .65, .1), .7, .3)
        return fin(M, name, .35)
    return g
def pillow():
    M = Model(846); n = 8
    def P_(a, b, s): u, v = a / n * 2 - 1, b / n * 2 - 1; t = max(0, (1 - abs(u) ** 3) * (1 - abs(v) ** 3)) ** .5; return (u * 1.5 * (1 - .12 * (1 - v * v)), v * 1.15 * (1 - .12 * (1 - u * u)), .12 + s * .46 * t - (.17 * math.exp(-(u * u + v * v) * 9) if s > 0 else 0))
    b = bmesh.new(); V = {}
    def vv(a, c, s): k = (a, c, s if 0 < a < n and 0 < c < n else 0); V[k] = V.get(k) or b.verts.new(P_(a, c, s)); return V[k]
    L = []
    for s in (1, -1):
        for a in range(n):
            for c in range(n): q = [vv(a, c, s), vv(a + 1, c, s), vv(a + 1, c + 1, s), vv(a, c + 1, s)]; b.faces.new(q if s > 0 else q[::-1]); L.append('#b9adc2' if s < 0 else ('#f0bfc8', '#faf4ec')[(a // 2) % 2])
    M._add(b, lambda f, i: L[i])
    M.beam([P_(a, b_, 0) for a, b_ in [(k, 0) for k in range(n)] + [(n, k) for k in range(n)] + [(n - k, n) for k in range(n)] + [(0, n - k) for k in range(n + 1)]], .045, '#e6b85c', n=4)
    for x in (-1, 1):
        for y in (-1, 1): M.chunk(x * 1.53, y * 1.18, .1, .09, .09, .09, '#e6b85c', n=9, sq=1); M.hull([(x * 1.56 + a, y * 1.2 + c, .1 + h) for a in (-.04, .04) for c in (-.04, .04) for h in (-.03, .05)] + [(x * 1.85 + a, y * 1.42 + c, -.02 + h) for a in (-.1, .1) for c in (-.1, .1) for h in (-.03, .05)], '#d9a848')
    return fin(M, 'pillow', .5, wet=(-.25, .05))
HG, HGD = '#dcdae6', '#9b98b6'
def heronbody():
    M = Model(847); S = Skin(.12); S.ball(0, -.06, 1.5, .23, .36, .25, rot=(.45, 0, 0)); S.limb([(0, .12, 1.62, .18), (0, .2, 1.78, .1)]); S.limb([(0, -.3, 1.36, .13), (0, -.62, 1.18, .03)]); S.put(M, 220, HG, [('#f8f5f0', lambda p: p[:, 1] - .12 - np.abs(p[:, 0]) * .4)], res=60)
    for q in (-1, 1): folded(M, q, HGD, .2, -.1, 1.52, .33, (.05, -.66, 1.18), 80)
    for q in (-1, 0, 1): M.hull([(q * .05 + a, .27, 1.62) for a in (-.02, .02)] + [(q * .06, .32, 1.6), (q * .04, .33, 1.26 + .06 * abs(q))], '#f8f5f0')
    return fin(M, 'heronbody', .4)
def heronhead():
    M = Model(848); S = Skin(.05); S.limb([(0, -.06, -.2, .1), (0, .08, .02, .075), (0, .06, .2, .065), (0, .0, .3, .065)]); S.ball(0, .03, .33, .085, .13, .08); S.put(M, 170, '#f6f3f2', [('#3c3a4c', lambda p: np.minimum(p[:, 2] - .355 + .12 * np.maximum(0, p[:, 1]), .11 - p[:, 1]))], res=60)
    M.hull([(-.035, .12, .345), (.035, .12, .345), (-.03, .12, .29), (.03, .12, .29), (0, .52, .25), (0, .3, .325)], '#e0a04a'); M.hull([(-.02, -.05, .39), (.02, -.05, .39), (0, -.05, .36), (0, -.46, .3)], '#3c3a4c'); eye(M, .072, .085, .335, .019, (.86, .5, .1), white='#f0c85a'); return fin(M, 'heronhead', .3)
def heronleg():
    M = Model(849); M.beam([(0, 0, .02), (0, -.05, -.42), (0, 0, -.9)], .04, '#c98a5a', n=5, end=.03); M.chunk(0, -.05, -.42, .05, .055, .06, '#b8774a', n=8, sq=1)
    for a in (-.6, 0, .6, math.pi): l = .22 if a < 3 else .13; M.hull([(d * math.cos(a), d * math.sin(a), h) for d in (-.03, .03) for h in (-.93, -.87)] + [(math.sin(a) * l, math.cos(a) * l, -.925)], '#c98a5a')
    return fin(M, 'heronleg', .2)


# ------------------------------------------------------------------ the balloon of the mapmaker
def balloon():
    """she draws the coast from above. The patch is from the day she met the cathedral"""
    M = Model(850); N = 14; Rr = [(3.05, .72), (3.6, 1.15), (4.7, 2.2), (6.4, 3.55), (8.3, 4.35), (10.1, 4.35), (11.6, 3.5), (12.7, 2.1), (13.25, .75)]; C1, C2 = '#c0432f', '#efe2c0'
    P_ = lambda a, z, r: (r * math.sin(a), -r * math.cos(a), z)
    ring = lambda z, r: [P_(TAU * (j + h) / N, z, r * (1 if h == 0 else 1.05)) for j in range(N) for h in (0, .5)]
    M.loft([ring(z, r) for z, r in Rr], lambda i, j: '#7a4a2f' if i < 1 else ('#2f4a72', '#dfa93f')[(j // 2) % 2] if i == 3 else (C1, C2)[(j // 2) % 2])
    M.turned([(13.2, .8), (13.35, .85), (13.5, .5), (13.75, .12)], 12, '#dfa93f'); M.turned([(2.9, .74), (3.1, .8)], 12, 'dark')
    for j in range(N): a = TAU * (j + .5) / N; a0 = TAU / N * .3; M.hull([P_(a - a0, 7.25, 4.12), P_(a + a0, 7.25, 4.12), P_(a - a0, 7.25, 4.02), P_(a + a0, 7.25, 4.02), P_(a, 6.3, 4.08)], '#dfa93f')
    M.beam([P_(TAU * j / 28, 7.27, 4.14) for j in range(29)], .07, 'cream', n=4)
    with M.at(0, 0, 0, rz=.67): 
        q = on(M, (0, -9, 9.6), (0, 1, 0)); box(M, q.x, q.y - .02, q.z, 1.1, .1, 1.2, '#d98f5a', rx=.08, ry=.1, plane=.03); [box(M, q.x + a * .6, q.y - .07, q.z + b, .3, .06, .07, 'cream', plane=0) for a in (-1, 1) for b in (-.3, .3)]
    for x in (-1, 1):
        for y in (-1, 1): M.beam([(x * .58, y * .58, .95), (x * .6, y * .6, 3.0)], .035, 'rope', n=4)
    n = 12; sq = lambda s, z: [(s * math.copysign(abs(math.cos(TAU * (j + .5) / n)) ** .5, math.cos(TAU * (j + .5) / n)), s * math.copysign(abs(math.sin(TAU * (j + .5) / n)) ** .5, math.sin(TAU * (j + .5) / n)), z) for j in range(n)]
    M.loft([sq(.52, 0), sq(.6, .3), sq(.62, .34), sq(.65, .64), sq(.67, .68), sq(.7, .98), sq(.6, .98), sq(.52, .2)], lambda i, j: ('#b98a4a', '#8a5f34', '#c4964f', '#8a5f34', '#b98a4a', '#7a4a2f', '#7a5a34')[i]); M.loft([sq(.67, .94), sq(.76, .97), sq(.76, 1.09), sq(.62, 1.09), sq(.6, .97)], 'woodM')
    sailor(M, .08, -.05, .58, rz=.35, s=.86, coat='#3f6f8a', hat='straw', hair='#c9a04a', arms=lambda q: (q * .2 + .06, .42, .62), scarf='red')
    with M.at(.02, .52, 1.42, rz=.35 - .1, rx=.15): 
        with M.at(rx=-math.pi / 2): M.turned([(-.22, .06), (.12, .07)], 8, 'gold'); M.turned([(.1, .085), (.42, .1), (.46, .1)], 8, BR)
    M.hull([(-.62, .2 + a, 1.1 + b) for a, b in ((0, 0), (.5, 0))] + [(-.98, .25 + a, .55) for a in (0, .5)] + [(-.8, .22 + a, 1.12) for a in (0, .5)] + [(-1.0, .25 + a, .5) for a in (0, .5)], '#f1e6c6')
    for x, y, t in ((.82, .3, .1), (-.82, -.3, .6), (.3, -.82, .3), (-.3, -.84, .9), (.84, -.35, 0)): M.chunk(x, y, .5, .2, .2, .26, '#c9b98a', n=12, sq=.9); M.beam([(x * .9, y * .9, 1.02), (x, y, .72)], .03, 'rope', n=4)
    box(M, 0, 0, 2.15, .5, .5, .16, 'iron', plane=.04); M.beam([(-.6, -.6, 2.3), (0, 0, 2.2), (.6, .6, 2.3)], .03, 'iron', n=4); M.beam([(-.6, .6, 2.3), (0, 0, 2.2), (.6, -.6, 2.3)], .03, 'iron', n=4)
    M.hull([(a, b, 2.22) for a, b in ((-.17, 0), (.17, 0), (0, .17), (0, -.17))] + [(.03, 0, 2.95)], '#ff9a36'); return fin(M, 'balloon', .9)


# ------------------------------------------------------------------ the animals of the islands. '@1' is their fur, and the dice say which
def back(f):
    def g():
        ob = f()
        for v in ob.data.vertices: v.co.x *= -1; v.co.y *= -1
        return ob
    return g
def deer():
    M = Model(860); S = Skin(.12); S.ball(0, -.05, .9, .29, .6, .3); S.ball(0, .3, .93, .27, .3, .33); S.limb([(0, .36, 1.02, .22), (0, .6, 1.42, .13)]); S.limb([(.16, .36, .75, .13), (.17, .38, .4, .062), (.17, .36, .06, .05)], .08); S.limb([(.18, -.4, .8, .18), (.19, -.5, .42, .068), (.19, -.42, .06, .05)], .08); S.limb([(0, -.6, 1.02, .08), (0, -.72, .94, .04)], .05)
    S.put(M, 430, '@1', [('#f0e2c8', lambda p: .72 - p[:, 2] - (np.abs(p[:, 0]) > .13) * 9 - .6 * np.maximum(0, -.0 - p[:, 1] - .3)), ('#f0e2c8', lambda p: np.minimum(-.52 - p[:, 1], .16 - np.hypot(p[:, 0], p[:, 2] - .92)))], res=80)
    for q in (-1, 1):
        for y in (.37, -.42): M.hull([(q * .175 + a, y + b, z) for a, b, z in ((-.055, -.05, .1), (.055, -.05, .1), (-.06, .06, .1), (.06, .06, .1), (-.06, .11, 0), (.06, .11, 0), (-.06, -.06, 0), (.06, -.06, 0))], '#3a2c28')
    for k, (x, y) in enumerate(((.13, .1), (.15, -.12), (.12, -.34), (.2, -.0), (.2, -.25))):
        for q in (-1, 1): p = on(M, (q * x, y, 3), (0, 0, -1)); M.chunk(p.x, p.y, p.z - .012, .042, .05, .025, '#f0e2c8', n=7, sq=1)
    return fin(M, 'deer', .5)
def deerhead(stag):
    def f():
        M = Model(861); S = Skin(.06); S.ball(0, .04, .12, .15, .19, .15); S.limb([(0, .14, .09, .12), (0, .36, .0, .078)]); S.limb([(0, -.06, -.08, .13), (0, 0, .06, .13)]); S.limb([(.11, -.03, .2, .05), (.27, -.06, .29, .068), (.38, -.08, .33, .012)], .03, flat=((0, 1, .2), 2.1))
        S.put(M, 260, '@1', [('#f0e2c8', lambda p: np.minimum(.035 - p[:, 2] + .15 * np.maximum(0, p[:, 1] - .2), p[:, 1] - .08))], res=64); M.hull([(q * x, y, z) for q in (-1, 1) for x, y, z in ((.045, .43, .035), (.05, .4, .05), (.03, .44, -.01), (.05, .39, .0))], '#2a2222'); eye(M, .122, .15, .16, .038, (.8, .58, .1))
        if stag:
            for q in (-1, 1):
                A = '@2'; tube(M, [(q * .07, .0, .25), (q * .2, -.1, .48), (q * .3, -.12, .74), (q * .26, -.02, 1.0)], (.042, .038, .03, .01), A, 5)
                for a, b, r in (((q * .15, -.06, .4), (q * .2, .16, .54), .028), ((q * .27, -.12, .65), (q * .36, .08, .78), .026), ((q * .3, -.12, .76), (q * .46, -.16, .98), .026)): M.beam([a, b], r, A, n=4, end=.008)
        return fin(M, 'deerhead', .3)
    return f
def rabbit():
    M = Model(862); S = Skin(.08); S.ball(0, -.04, .21, .185, .24, .2); S.ball(0, .12, .22, .13, .14, .15); S.ball(.13, -.1, .13, .1, .16, .13, k=.05); S.ball(.13, .06, .035, .055, .14, .035, k=.03); S.limb([(.07, .17, .14, .05), (.07, .22, .03, .04)], .03)
    S.put(M, 210, '@1', res=50); M.chunk(0, -.29, .2, .09, .085, .09, '#f4eee2', n=11, sq=1); return fin(M, 'rabbit', .3)
def rabbithead():
    M = Model(863); S = Skin(.05); S.ball(0, .05, .1, .125, .145, .12); S.ball(.05, .15, .06, .055, .05, .045, k=.03); S.limb([(0, -.04, -.03, .1), (0, .02, .06, .1)]); S.limb([(.055, -.01, .19, .045), (.085, -.06, .38, .056), (.1, -.11, .54, .018)], .03, flat=((0, 1, .25), 2))
    S.put(M, 210, '@1', [('#e8b0a4', lambda p: np.minimum(np.minimum(.028 - np.abs(np.abs(p[:, 0]) - .06 - (p[:, 2] - .2) * .13), p[:, 2] - .26), p[:, 1] + .02 + (p[:, 2] - .2) * .28))], res=64); M.hull([(-.02, .195, .09), (.02, .195, .09), (0, .2, .06), (0, .18, .1), (0, .17, .07)], '#c96a72'); eye(M, .1, .11, .135, .03, (.85, .5, .1)); return fin(M, 'rabbithead', .25)
FX, FXD = '#dd7430', '#3a2c2e'
def fox():
    M = Model(864); S = Skin(.09); S.ball(0, -.03, .4, .17, .38, .18); S.ball(0, .22, .41, .15, .18, .19); S.limb([(0, .28, .44, .13), (0, .4, .54, .1)]); S.limb([(.09, .24, .32, .075), (.095, .26, .04, .042)], .05); S.limb([(.1, -.25, .34, .1), (.11, -.31, .18, .05), (.11, -.25, .04, .042)], .05)
    S.put(M, 330, FX, [('#f6eee2', lambda p: np.minimum(p[:, 1] - .2 - np.abs(p[:, 0]) * .9, p[:, 2] - .26)), (FXD, lambda p: .19 - p[:, 2])], res=70); return fin(M, 'fox', .35)
def foxhead():
    M = Model(865); S = Skin(.05); S.ball(0, .04, .06, .17, .15, .135); S.limb([(0, .12, .02, .1), (0, .36, -.03, .035)]); S.limb([(0, -.06, -.04, .1), (0, 0, .03, .11)]); S.limb([(.1, .0, .14, .07), (.13, -.01, .26, .04), (.14, -.01, .33, .008)], .03, flat=((0, 1, 0), 1.8))
    S.put(M, 270, FX, [('#f6eee2', lambda p: np.minimum(.03 - p[:, 2] + .35 * np.maximum(0, np.abs(p[:, 0]) - .05), p[:, 1] - .04)), (FXD, lambda p: p[:, 2] - .27)], res=70); M.chunk(0, .39, -.02, .032, .03, .03, '#231d22', n=8, sq=1); eye(M, .095, .15, .09, .026, (.6, .78, .1)); return fin(M, 'foxhead', .25)
def foxtail():
    M = Model(866); S = Skin(.06); S.limb([(0, .02, .02, .06), (0, -.2, .02, .13), (0, -.45, .08, .15), (0, -.68, .16, .09), (0, -.8, .2, .02)]); S.put(M, 130, FX, [('#f6eee2', lambda p: -.52 - p[:, 1])], res=56); return fin(M, 'foxtail', .3)
def isleseal(n=330, name='isleseal', whole=False):
    def f():
        M = Model(867); S = Skin(.14); S.ball(0, -.05, .3, .38, .58, .3); S.limb([(0, .2, .38, .3), (0, .46, .5, .22)]); S.limb([(0, -.5, .22, .18), (0, -.95, .12, .07)]); S.limb([(.3, .2, .2, .1), (.55, .1, .05, .09), (.66, -.06, .03, .03)], .05, flat=((.2, 0, 1), 1.8)); S.limb([(.02, -.92, .11, .08), (.2, -1.12, .07, .09), (.28, -1.24, .06, .02)], .05, flat=((0, 0, 1), 2))
        S.put(M, n, '@1', [('@1:1.3', lambda p: .2 - p[:, 2] - (np.abs(p[:, 0]) > .38) * 9)], res=70)
        if whole:
            with M.at(0, .5, .5): shead(M, 150)
        return fin(M, name, .4)
    return f
def shead(M, n):
    S = Skin(.07); S.ball(0, .08, .1, .21, .22, .19); S.ball(.065, .27, .04, .08, .07, .065, k=.04); S.limb([(0, -.08, -.04, .2), (0, .04, .06, .19)]); S.put(M, n, '@1', [('@1:1.35', lambda p: np.minimum(p[:, 1] - .22, .11 - p[:, 2]))], res=54); M.chunk(0, .34, .085, .036, .028, .026, INK, n=7, sq=1); eye(M, .125, .235, .15, .045, (.6, .78, .12))
def islesealhead():
    M = Model(868); shead(M, 230)
    for q in (-1, 1): 
        for a in (0, .06): M.beam([(q * .11, .3, .05 - a * .3), (q * .29, .31, .09 - a)], .01, '#e8e4dc', n=3, end=.004)
    return fin(M, 'islesealhead', .3)
def hen():
    M = Model(869); S = Skin(.07); S.ball(0, 0, .27, .165, .22, .16); S.limb([(0, .1, .32, .11), (0, .17, .48, .065)]); S.limb([(0, -.14, .33, .1), (0, -.3, .5, .02)]); S.put(M, 110, '@1', res=44)
    M.hull([(-.03, .22, .49), (.03, .22, .49), (0, .22, .455), (0, .32, .465)], '#e8a83a'); M.hull([(-.015, .13, .54), (.015, .13, .54), (0, .23, .53), (0, .24, .59), (0, .17, .63), (0, .1, .6)], '#d23a2a'); M.chunk(0, .225, .43, .02, .025, .035, '#d23a2a', n=5, sq=1)
    for q in (-1, 1): M.beam([(q * .06, 0, .15), (q * .06, .01, 0)], .018, '#e8a83a', n=3); M.chunk(q * .055, .2, .5, .013, .015, .015, INK, n=5, sq=1)
    return fin(M, 'hen', .25)


VIS = {'tub': ('prop', tub), 'tubman': ('prop', tubman), 'paper': ('crowd', paper), 'smithraft': ('prop', smithraft), 'smith': ('prop', smith), 'hammerarm': ('crowd', hammerarm), 'hook': ('crowd', hook), 'hotstone': ('prop', hotstone), 'lizard': ('prop', lizard), 'lizeyes': ('crowd', lizeyes),
       'fisherice': ('prop', fisherice), 'fisherman': ('prop', fisherman), 'fishrod': ('crowd', fishrod), 'penguinice': ('prop', penguinice), 'penguin': ('prop', penguin), 'penguinhead': ('prop', penguinhead), 'map': ('crowd', map_), 'pflip': ('crowd', pflip), 'bearice': ('crowd', bearice), 'bear': ('prop', bear), 'bearhead': ('prop', bearhead),
       'bed': ('prop', bed), 'quilt': ('prop', quilt), 'sleeper': ('prop', sleeper), 'nightcap': ('crowd', nightcap), 'meadow': ('prop', meadow), 'lamb': ('prop', lamb('#f3ebdc', '#d9cfbc', '#4a4048')), 'dark lamb': ('prop', lamb('#5a4f58', '#4a4048', '#e6d2c0')), 'pillow': ('prop', pillow), 'heronbody': ('prop', heronbody), 'heronhead': ('crowd', heronhead), 'heronleg': ('crowd', heronleg), 'balloon': ('prop', balloon)}
ISLE = {'deer': deer, 'deerhead': deerhead(0), 'staghead': deerhead(1), 'rabbit': rabbit, 'rabbithead': rabbithead, 'fox': fox, 'foxhead': foxhead, 'foxtail': foxtail, 'isleseal': isleseal(), 'islesealhead': islesealhead,
        'isle seal still': isleseal(170, 'still', True), 'isle hen': hen, 'isle sheep': lamb('@1', '@1:.85', '@2', 130, 50, 'isle sheep'), 'isle sheep grazing': lamb('@1', '@1:.85', '@2', 130, 50, 'isle sheep', graze=True)}
from small_lives import perch, puffin_head, crow_head
ISLE.update({'isle puffin': perch('#2c2b33', '#393842', '#f6f1e6', '#e8743b', '#24232a', 1.12), 'isle puffinhead': puffin_head, 'isle crow': perch('#33333f', '#3f3f4e', None, '#5a5560', '#2a2a34', .86, 1.25), 'isle crowhead': crow_head})
MODELS = {**{k: (c, f, 0) for k, (c, f) in VIS.items()}, **{k: ('prop', back(f), 0) for k, f in ISLE.items()}}
LEVELS = {k: None for k in MODELS}
for k in ('tub', 'smithraft', 'hotstone', 'fisherice', 'penguinice', 'bearice', 'bed', 'meadow', 'pillow'): LEVELS[k] = (-.3, 0, .3)
