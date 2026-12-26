"""Stage 5, creatures: the visitors of the seven seas, each with whatever they brought. What moves is a part of its own with its joint at 0, 0, 0; the code in js/life/ knows where the joints go.
z up; they look to +y (the game's -z): (x, y, z) here is (x, z, -y) there."""
from skin import *
from small_lives import fin, folded, cat_head, cat_tail, blot, _pipe, INK
from ships import Hull, sailor, SKIN, lantern
from small_things import rod, coil, cord
from rocks import block, SNOW, PALE, ICE, BLUE, DEEP

SEA = (-.12, .14)
def box(M, x, y, z, sx, sy, sz, c, rz=0, rx=0, ry=0, plane=.05, taper=1):
    with M.at(x, y, z, rx=rx, ry=ry, rz=rz): M.box(sx, sy, sz, c, plane=plane, taper=taper)
def tube(M, Q, R, c, n=7):
    M.loft([[p + (u * math.cos(TAU * j / n) + v * math.sin(TAU * j / n)) * r for j in range(n)] for p, u, v, r in _pipe(Q, R)], c)
def tucked(q): return (q * .3, .1, .22)


# ------------------------------------------------------------------ the Witch Waters
HAT, HATD, HATL = '#5b4275', '#453059', '#6d5189'
def hatboat():
    """a witch's hat, brim up. It has been mended, and somebody lives in it"""
    M = Model(701); n = 18
    w = lambda j: .1 * math.sin(2 * TAU * j / n + 1) + .05 * math.sin(3 * TAU * j / n)
    M.loft([[(r * math.cos(TAU * j / n), r * math.sin(TAU * j / n), z + w(j) * k) for j in range(n)] for r, z, k in ((.55, -.62, 0), (.86, -.2, 0), (1.02, .06, 0), (1.06, .3, 0), (1.45, .36, .5), (1.85, .45, 1.3), (2.08, .5, 1.9), (2.09, .57, 1.9), (1.84, .53, 1.3), (1.4, .44, .5), (1.0, .37, 0), (.88, .1, 0))], lambda i, j: '#dc9a3a' if i == 2 else HATL if i in (6, 7) else HAT if i > 6 or i < 2 else HATD)
    tube(M, [(0, 0, -.5), (.12, .05, -.95), (.4, .1, -1.2)], (.55, .3, .05), HATD)
    for a, r, c, s in ((.9, 1.6, '#c0556a', .34), (3.9, 1.55, '#4f8a7c', .3)):       # two patches, with stitches as thick as a finger
        with M.at(r * math.cos(a), r * math.sin(a), .5 + .1 * math.sin(2 * a + 1), rz=a, ry=-.17):
            M.box(s, s * 1.2, .05, c, plane=.02)
            for q in (-1, 1): box(M, q * s * .52, .05, .02, .12, .035, .035, 'cream', plane=0); box(M, .04, q * s * .62, .02, .035, .12, .035, 'cream', plane=0)
    M.chunk(0, 0, .16, .86, .86, .2, '#c9a65a', n=22)
    for k in range(7): a = k * 2.4; M.beam([(.62 * math.cos(a), .62 * math.sin(a), .26), (.95 * math.cos(a + .4), .95 * math.sin(a + .4), .5)], .025, '#ddbf75', n=3, end=.01)
    box(M, .84, .5, .36, .3, .34, .1, '#b98a3a', rz=.5, rx=.5, plane=.03)      # (the buckle)
    return fin(M, 'hatboat', .6, wet=(-.35, -.1))
BLK, BLKD = '#2c2935', '#3a3645'
def curled():
    M = Model(702); S = Skin(.1, sym=False); L = [(.42 * math.cos(a), -.42 * math.sin(a), .4 + h, r) for a, h, r in ((-.75, .02, .13), (0.1, .03, .2), (1.0, .03, .25), (1.9, .02, .27), (2.8, 0, .24), (3.5, -.02, .15))]; S.limb(L); S.limb([(*L[-1][:3], .1), (-.2, .4, .34, .07), (.12, .5, .33, .06), (.36, .42, .34, .03)], .05); S.put(M, 330, BLK, [(BLKD, lambda p: .5 - np.linalg.norm(p - np.array([-.3, -.5, .7]), axis=1))], res=60); return fin(M, 'curled', .4)
def slits():
    M = Model(703); eye(M, .072, .117, .03, .036, (.42, .9, .08), col='#ecd24c', glint=False); pupil(M, .072, .117, .03, .036, (.42, .9, .08), .22, .8); return M.finish('slits', shade=0, rays=8, wet=None, rise=(1, 1))
def big(f, k):
    def g():
        ob = f()
        for v in ob.data.vertices: v.co *= k
        return ob
    return g
def broom():
    """she is late, and she leans into it"""
    M = Model(704); M.beam([(0, 2.15, .0), (.06, 1.0, .06), (0, -.4, .0), (0, -1.5, .03)], .075, 'woodL', n=6, end=.065)
    for i in range(11):
        a, r = TAU * i / 11, .3 + .05 * (i % 3); M.beam([(.07 * math.cos(a), -1.35, .03 + .07 * math.sin(a)), (r * math.cos(a), -2.05, .03 + r * .9 * math.sin(a)), (r * .82 * math.cos(a), -2.75 - .16 * (i % 3), r * .7 * math.sin(a))], .085, ('#c9a65a', '#b48f47')[i % 2], n=4, end=.03)
    M.chunk(0, -2.0, .03, .26, .5, .24, '#a8843f', n=14); 
    for y in (-1.42, -1.6): 
        with M.at(0, y, .03, rx=math.pi / 2): M.turned([(-.06, .17 + (y < -1.5) * .06), (.06, .17 + (y < -1.5) * .06)], 9, 'red')
    lantern(M, 0, 2.08, -.42, 1.05); M.beam([(0, 2.08, .02), (0, 2.08, -.14)], .03, 'iron', n=4)
    S = Skin(.12); D = '#5e3f72'      # her dress, blown back
    S.limb([(0, .28, 1.02, .24), (0, .08, .7, .27), (0, -.15, .32, .37), (0, -.42, .12, .36)]); S.limb([(.16, -.45, .1, .22), (.26, -.95, .12, .1)], .15); S.limb([(.22, .28, 1.02, .12), (.32, .62, .66, .1), (.1, 1.02, .14, .075)], .06)
    S.put(M, 420, D, [('#74538a', lambda p: .02 - np.abs(p[:, 2] - .16 - .1 * p[:, 1]) + .04 - (p[:, 1] > .2) * 9)], res=70)
    M.chunk(.1, 1.05, .12, .09, .1, .1, SKIN, n=9, sq=1); M.chunk(-.1, 1.05, .12, .09, .1, .1, SKIN, n=9, sq=1)
    for q in (-1, 1): M.beam([(q * .26, -.1, .1), (q * .33, -.3, -.34), (q * .31, -.62, -.48)], .1, ('#b8472f', '#e8dcc0')[q > 0], n=6, end=.085); M.hull([(q * .31 + a, b, h) for a, b, h in ((-.09, -.55, -.42), (.09, -.55, -.42), (-.09, -.72, -.56), (.09, -.72, -.56), (-.06, -.5, -.66), (.06, -.5, -.66), (0, -.36, -.68))], '#3a2f3c')
    with M.at(0, .47, 1.38, rx=-.1):
        T = Skin(.07); T.ball(0, 0, 0, .21, .22, .22); T.limb([(0, .16, .0, .07), (0, .33, -.03, .055), (0, .42, -.1, .03)], .05); T.ball(0, .14, -.17, .07, .09, .06, k=.05); T.ball(.12, .12, -.06, .08, .08, .07, k=.05); T.put(M, 260, '#d9ae88', [('#cf8f78', lambda p: .052 - np.linalg.norm(np.abs(p * np.array([1, 0, 0])) + p * np.array([0, 1, 1]) - np.array([.15, .17, -.06]), axis=1))], res=56)
        eye(M, .095, .185, .055, .03, (.35, .93, .05)); line(M, [(-.07, .2, -.115), (0, .222, -.13), (.07, .2, -.115)], .011, '#7a4438', (0, 0, 1))
        H = Skin(.08); H.limb([(.14, -.06, .1, .12), (.2, -.2, -.1, .12), (.14, -.5, -.22, .1), (.06, -.85, -.1, .02)]); H.put(M, 200, '#cfc8c2', res=56)
        n = 12; M.loft([[(r * math.cos(TAU * j / n), o + r * math.sin(TAU * j / n), z + .05 * math.sin(2 * TAU * j / n)) for j in range(n)] for r, z, o in ((.5, .12, 0), (.52, .17, 0), (.27, .2, 0), (.245, .32, -.02), (.18, .56, -.1), (.12, .76, -.26), (.06, .85, -.46), (.02, .8, -.6))], lambda i, j: '#dc9a3a' if i == 2 else ('#46325c', '#523c6c')[i in (0, 1)])
    return fin(M, 'broom', .5)
def broomcat():
    M = Model(705); S = Skin(.08); S.ball(0, -.02, .13, .17, .17, .14); S.limb([(0, 0, .2, .14), (0, .02, .4, .095)]); S.limb([(.06, .07, .26, .05), (.05, .12, .03, .04)], .04); S.put(M, 180, BLK, res=50); tube(M, [(0, -.12, .05), (.06, -.34, .1), (.03, -.46, .32), (-.04, -.4, .56), (-.02, -.3, .62)], (.04, .042, .042, .036, .012), BLK); return fin(M, 'broomcat', .3)
def pad(i):
    def f():
        M = Model(710 + i); n, cut, Rr, c = 13, .3, 1.25 + .2 * (i % 3), ('#648f4b', '#729c50', '#577f4c')[i % 3]; A = [cut + k / n * (TAU - 2 * cut) for k in range(n + 1)]; pt = lambda a, r, z: (r * math.sin(a), -r * math.cos(a), z)
        L = lambda r, z, wv=0: [pt(a, r, z + wv * math.sin(3 * a)) for a in A] + [pt(0, .06 * r, z)]
        M.loft([L(Rr * .92, -.04), L(Rr, .02), L(Rr * 1.05, .15, .03), L(Rr * .98, .16, .03), L(Rr * .93, .07), L(Rr * .5, .055), L(.12, .05)], lambda q, j: ('#3f6240', '#49703f', '#86ae5e', c, c, c)[q])
        for k in range(1, n, 2): M.beam([pt(A[k], .15, .065), pt(A[k], Rr * .86, .075)], .022, '#86ae5e', n=3, end=.01)
        if i % 2:      # a lily, open
            with M.at(.62, .5, .1):
                for r_, m, h, cc in ((.42, 7, .2, '#f0c9d6'), (.27, 6, .32, '#f8e4e8')):
                    for k in range(m):
                        with M.at(rz=TAU * k / m + r_): M.hull([(.05, -.05, 0), (.05, .05, 0), (r_ * .62, -.1, h * .45), (r_ * .62, .1, h * .45), (r_, 0, h), (r_ * .6, 0, h * .3)], cc)
                M.chunk(0, 0, .13, .1, .1, .09, '#e8bb45', n=10, sq=1)
        return fin(M, 'pad', .3, wet=None)
    return f


# ------------------------------------------------------------------ the Drowned Spires
def oar():
    M = Model(720); M.beam([(-.55, 0, .13), (0, 0, 0), (2.5, 0, -.58)], .05, 'woodL', n=6, end=.045); M.hull([(x, y * w, -.58 - (x - 2.5) * .24 + z) for x, w in ((2.35, .3), (2.6, 1), (3.25, 1.1), (3.32, .7)) for y in (-.13, .13) for z in (-.028, .028)], '#c0553d'); 
    with M.at(.0, 0, 0, ry=.23): 
        with M.at(ry=math.pi / 2): M.turned([(-.09, .07), (.09, .07)], 6, 'dark')
    return fin(M, 'oar', .3)
def moverboat():
    """everything she couldn't leave behind"""
    M = Model(721); H = Hull(5.2, .98, .56, .34, bow=.34, stern=.12, deck=.14, y0=2.62); H.build(M, top='#c8553d', mid='#b34a35', low='#2f6f7f', stripe='cream', rail='woodM', inner='wood', N=11, rw=.09, thick=.1)
    box(M, 0, -.35, .5, 1.75, .42, .1, 'woodL')
    with M.at(.05, 1.5, .16, rz=-.12, s=.92):      # a chest of drawers, one of them not quite shut
        box(M, 0, 0, .45, .9, .52, .82, '#8f5f3e', plane=.06); box(M, 0, 0, .89, 1.0, .62, .08, '#a8744c', plane=.04)
        for k, d in enumerate((0, .1, 0)): z = .2 + .25 * k; box(M, 0, -.27 - d, z, .74, .1 + d, .2, '#b17f55', plane=.03); [M.chunk(q * .2, -.34 - 2 * d, z, .035, .035, .035, 'gold', n=6, sq=1) for q in (-1, 1)]
        M.chunk(.08, -.42, .55, .16, .07, .06, '#e4dcc8', n=9)
    M.beam([(.32, 1.6, .95), (.4, 1.6, 1.98)], .035, 'dark', n=5); M.turned if 0 else M.loft([[(.4 + r * math.cos(TAU * j / 9), 1.6 + r * math.sin(TAU * j / 9), z) for j in range(9)] for r, z in ((.36, 1.92), (.35, 1.97), (.17, 2.36), (.13, 2.36))], lambda i, j: '#f0c35a' if i else '#c9504a')
    with M.at(-.5, .1, .74, rx=math.pi / 2 - .03): M.turned([(-1.75, .2), (1.75, .2)], 9, '#7d3f5a', plane=.03); M.turned([(-1.77, .13), (1.77, .13)], 8, '#d9b87a'); [M.turned([(z - .06, .215), (z + .06, .215)], 9, 'rope') for z in (-.9, .9)]
    M.loft([[(-.28 + .11 * r * math.cos(TAU * j / 8), 1.42 + .11 * r * math.sin(TAU * j / 8), 1.02 + z) for j in range(8)] for r, z in ((1.0, 0), (1.5, .08), (1.6, .2), (1.1, .28))], '#4f8a94'); M.chunk(-.28, 1.42, 1.47, .24, .24, .24, '#6a8a4a', n=14); M.chunk(-.4, 1.36, 1.34, .06, .06, .06, '#d8604a', n=7, sq=1); M.chunk(-.16, 1.24, 1.54, .06, .06, .06, '#d8604a', n=7, sq=1)
    return fin(M, 'moverboat', .6, wet=SEA)
def mover():
    M = Model(722); M.M = M.M @ Matrix.Translation((0, -.25, .16)); sailor(M, 0, -.02, .1, s=.92, coat='#3f6f8f', hat='straw', beard='#6a4a34', arms=lambda q: (q * .4, .36, .3)); M.beam([(.3, .06, .72), (.2, .28, .45), (.18, .3, .2)], .04, 'cream', n=4); M.beam([(-.3, .06, .72), (-.2, .28, .45), (-.18, .3, .2)], .04, 'cream', n=4); return fin(M, 'mover')
def towrope():
    M = Model(729); M.beam([(0, 0, .3), (0, -.7, .1), (0, -1.5, .02), (0, -2.6, .16)], .035, 'rope', n=5); return M.finish('towrope', shade=0, rays=8, wet=None)
def moverraft():
    M = Model(723)
    for i in range(6): M.beam([(-1.15 + .46 * i, -1.3 - .1 * (i % 2), .03), (-1.15 + .46 * i, 1.3 + .1 * (i % 3), .03)], .235, ('woodM', 'wood')[i % 2], n=7)
    for y in (-.85, .95): box(M, 0, y, .27, 2.7, .2, .09, 'woodL')
    G, GD = '#5f8a62', '#4d7551'      # the good chair
    box(M, 0, -.12, .5, 1.16, 1.0, .44, G, plane=.2); box(M, 0, -.08, .78, .78, .84, .2, '#739c72', plane=.2); box(M, 0, -.62, 1.08, 1.14, .3, 1.3, GD, rx=.1, plane=.26)
    for q in (-1, 1): 
        box(M, q * .63, -.12, .66, .26, 1.04, .7, GD, plane=.16)
        with M.at(q * .63, -.12, 1.02, rx=math.pi / 2): M.turned([(-.55, .16), (.55, .16)], 8, G, plane=.04)
        box(M, q * .45, .3, .27, .12, .12, .2, 'dark')
    M.hull([(x, -.5 + y, z) for x, y, z in ((-.5, 0, 1.78), (.4, 0, 1.78), (-.55, .15, 1.2), (.3, .15, 1.24), (-.5, -.33, 1.76), (.4, -.33, 1.76))], '#e9dcc0')
    box(M, -.86, .9, .52, .5, .5, .1, 'wood'); [M.beam([(-.86 + .17 * a, .9 + .17 * b, .5), (-.86 + .21 * a, .9 + .21 * b, .24)], .04, 'dark', n=4) for a in (-1, 1) for b in (-1, 1)]
    with M.at(-.86, .9, .2, s=1): 
        S = Skin(.07, sym=False); S.limb([(.12 * math.cos(a), .12 * math.sin(a), .47, r) for a, r in ((.2, .07), (1.2, .1), (2.4, .12), (3.6, .12), (4.6, .09), (5.4, .06))]); S.ball(.16, .06, .53, .085, .085, .075); S.limb([(.13, .1, .57, .04), (.12, .12, .65, .008)], .02); S.limb([(.2, .04, .57, .04), (.22, .04, .65, .008)], .02); S.put(M, 220, '#d98a3e', [('#f0cf9c', lambda p: .11 - np.linalg.norm(p - np.array([.24, .1, .5]), axis=1))], res=50)
    M.loft([[(.86 + r * math.cos(TAU * j / 9), .84 + r * math.sin(TAU * j / 9), z) for j in range(9)] for r, z in ((.2, .26), (.3, .6), (.34, .62), (.34, .7), (.26, .7))], '#b9573a'); M.beam([(.86, .84, .6), (.9, .82, 1.1)], .05, 'dark', n=5); S = Skin(.15); T = [(.9, .82, 1.35, .36), (.76, .9, 1.62, .26), (1.02, .76, 1.7, .24)]
    for x, y, z, r in T: M.chunk(x, y, z, r, r, r * .9, ('#6f9350', '#7da05a')[z > 1.5], n=15)
    for x, y, z in ((.62, 1.06, 1.3), (1.16, 1.02, 1.42), (.86, 1.16, 1.56)): M.chunk(x, y, z, .07, .07, .07, '#e59a35', n=8, sq=1)
    return fin(M, 'moverraft', .5, wet=SEA)
def gran():
    """she did not want to move. The scarf was for somebody with a short neck"""
    M = Model(724); sailor(M, 0, .0, .02, s=.76, coat='#8a5a8a', hat='', hair='#e9e5de', arms=lambda q: (q * .22, .22, .25), legs='#6a4a72')
    with M.at(0, .02, .02, s=.76 * 1.2):
        M.chunk(0, -.12, 1.28, .19, .18, .15, '#e2ddd4', n=13, sq=1); M.hull([(q * .34, .05 + a, h) for q in (-1, 1) for a, h in ((-.24, 1.0), (.12, 1.18), (-.24, 1.18), (.0, 1.0))], '#e9e5de')
        for q in (-1, 1):
            with M.at(q * .165, .36, .95, rx=-math.pi / 2): M.loft([[(r * math.cos(TAU * j / 8), r * math.sin(TAU * j / 8), z) for j in range(8)] for r, z in ((.1, 0), (.1, .025), (.07, .025))], 'gold', caps=False)
        M.loft([[(w * math.cos(TAU * j / 10), d * math.sin(TAU * j / 10) - .02, z) for j in range(10)] for w, d, z in ((.44, .4, .22), (.43, .37, .4), (.24, .2, .63))], lambda i, j: '#dcb850' if (j + i) % 5 else '#c9a03e')
    L = [(.34, .62), (.44, .5), (.56, .3), (.6, .08), (.63, -.12), (.68, -.3), (.8, -.42)]
    for i, ((y, z), (y2, z2)) in enumerate(zip(L, L[1:])): M.hull([(x, a + e, b + e * .4) for x in (-.17, .17) for a, b in ((y, z), (y2, z2)) for e in (-.02, .02)], ('red', 'cream')[i % 2])
    return fin(M, 'gran')
def pins():
    M = Model(725)
    for q in (-1, 1): M.beam([(q * .3, .05, .56), (q * .34, .24, .42), (q * .1, .38, .4)], .1, '#8a5a8a', n=6, end=.08); M.chunk(q * .08, .4, .42, .085, .085, .08, SKIN, n=9, sq=1); M.beam([(q * .17, .38, .36), (-q * .13, .52, .64)], .018, '#c9ced2', n=4); M.chunk(-q * .133, .522, .65, .035, .035, .035, 'red', n=6, sq=1)
    return fin(M, 'pins', .3)
def diver():
    """he has been down there for years, and he comes up with the teapot"""
    M = Model(726); CV, BR, BL, BD = '#b9a67c', '#c98f3e', '#e2b05c', '#94672c'
    S = Skin(.14); S.ball(0, 0, -.55, .56, .46, .5); S.limb([(0, 0, -.3, .5), (0, 0, -.05, .42)]); S.limb([(-.42, 0, -.22, .2), (-.62, .12, -.6, .17)], .1); S.put(M, 220, CV, res=54)
    M.chunk(-.62, .15, -.72, .17, .18, .17, '#6b4a34', n=11)
    M.turned([(-.18, .62), (-.12, .68), (.02, .68), (.1, .55), (.18, .44)], 12, lambda i, j: BR if i != 1 else BL, plane=.04); M.turned([(.14, .43), (.26, .43)], 12, BD)
    S = Skin(.05); S.ball(0, 0, .62, .54, .54, .5); S.put(M, 260, BR, [(BD, lambda p: .34 - p[:, 2])], res=54)
    for k in range(6): a = TAU * k / 6 + .3; M.chunk(.6 * math.cos(a), .6 * math.sin(a), .04, .065, .065, .06, BL, n=8, sq=1)
    for a, r in ((0, .3), (1.32, .23), (-1.32, .23)):
        with M.at(rz=-a), M.at(0, .44, .6, rx=-math.pi / 2):
            n = 10; ring = lambda q, z: [(q * r * math.cos(TAU * j / n), q * r * math.sin(TAU * j / n), z) for j in range(n)]
            M.loft([ring(1.18, -.1), ring(1.18, .13), ring(.95, .17), ring(.82, .1)], lambda i, j: (BR, BL, BD)[i], caps=False); M.loft([ring(.9, .04), ring(.84, .1), ring(.3, .13)], '#2f5560')
            M.hull([(-.12 * r * 3 + a_, -.1 * r * 3 + b_, .145) for a_, b_ in ((0, 0), (.06, .0), (.17, .16), (.12, .19))] + [(-.1, -.06, .12), (.06, .06, .12)], '#a9d3d2')
            for k in range(4): b = TAU * (k + .5) / 4; M.chunk(1.08 * r * math.cos(b), 1.08 * r * math.sin(b), .15, .035, .035, .03, BD, n=6, sq=1)
            if a == 0 and 0: pass
    M.turned([(1.08, .12), (1.2, .1)], 8, BD); M.chunk(0, 0, 1.24, .15, .15, .06, BL, n=10)
    tube(M, [(0, -.3, .98), (0, -.52, 1.16), (0, -.82, 1.0), (.04, -1.02, .3), (.08, -1.1, -.9)], (.085,) * 5, '#6a4a3c')
    return fin(M, 'diver', .5, wet=(-.5, -.1))
def diverarm():
    M = Model(727); tube(M, [(0, 0, 0), (.13, .06, .45), (.06, .18, .92)], (.17, .15, .13), '#b9a67c'); M.loft([[(.06 + r * math.cos(TAU * j / 8), .2 + r * math.sin(TAU * j / 8), z) for j in range(8)] for r, z in ((.15, .84), (.17, .92), (.14, .96))], '#c98f3e'); M.chunk(.05, .22, 1.06, .15, .15, .14, '#6b4a34', n=12)
    with M.at(.05, .22, 1.17, rz=.2):
        M.turned([(0, .15), (.03, .17), (.12, .29), (.27, .32), (.42, .22), (.46, .16)], 10, lambda i, j: '#3f8290' if i == 3 else '#f0e6cf'); M.turned([(.45, .19), (.5, .12), (.52, .05)], 9, '#3f8290'); M.chunk(0, 0, .56, .05, .05, .05, 'gold', n=8, sq=1)
        tube(M, [(.26, 0, .16), (.46, 0, .22), (.52, 0, .4), (.6, 0, .46)], (.075, .055, .045, .05), '#f0e6cf', 6); tube(M, [(-.27, 0, .34), (-.5, 0, .36), (-.5, 0, .12), (-.27, 0, .1)], (.036,) * 4, '#f0e6cf', 5)
        M.beam([(.12, .24, .02), (.14, .3, -.16), (.1, .28, -.36)], .045, 'moss', n=4, end=.015)
    return fin(M, 'diverarm', .4)


# ------------------------------------------------------------------ the Murk
TAR, TARL = '#33363b', '#43474d'
def currach(M):
    H = Hull(5.1, .92, .5, .3, bow=.72, stern=.1, deck=.12, y0=2.55, full=.7); H.build(M, top=TAR, mid=TAR, low='#292b30', stripe=TARL, rail='#8a7258', inner='#6b5a46', deckc=('#7a6248', '#6e5840'), N=11, rw=.08, thick=.09, cap='#8a7258')
    box(M, 0, -.2, .5, 1.6, .38, .09, 'woodL')
def blindboat():
    M = Model(730); currach(M); tube(M, [(0, -2.0, .4), (.06, -2.2, 1.5), (.03, -2.1, 2.35), (0, -1.8, 2.52)], (.055, .05, .045, .035), 'dark', 5); M.beam([(0, -1.8, 2.5), (0, -1.8, 2.15)], .02, 'iron', n=4)
    M.loft([[(.05 + r * math.cos(TAU * j / 9), 1.1 + r * math.sin(TAU * j / 9), z) for j in range(9)] for r, z in ((.32, .14), (.42, .52), (.45, .56), (.38, .57), (.34, .44))], lambda i, j: '#a08450' if i != 1 else '#8a7040')
    for k in range(4):
        with M.at(-.2 + .16 * k, 1.05 + .06 * (k % 2), .5, rz=.5 * k, rx=.9): M.hull([(x, y, z) for x, y, z in ((-.05, 0, -.02), (.05, 0, -.02), (-.055, 0, .2), (.055, 0, .2), (0, -.09, .1), (0, .09, .12), (0, 0, .4), (0, -.1, .52), (0, .1, .52))], ('#9fb0b3', '#c3cfcd')[k % 2])
    coil(M, .22, .2, .05, 'rope', y=-1.3, turns=2, n=14, k=4); return fin(M, 'blindboat', .6, wet=SEA)
def blindman():
    M = Model(731); M.M = M.M @ Matrix.Translation((0, 0, .1)); sailor(M, 0, 0, .12, s=.94, coat='#36566b', hat='', beard='#eeeae2', hair='#e4dfd4', arms=lambda q: (q * .4, .36, .3))
    with M.at(0, .036, .12 + .86 * 1.128, s=1.3 * 1.128):
        M.loft([[(w * a, w2 * b, z) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for w, w2, z in ((.27, .252, .0), (.27, .252, .145))], 'cream', plane=.02)
        for q, y, z in ((-1, -.55, -.16), (1, -.62, -.02)): M.hull([(q * .03 - .05, -.24, .1), (q * .03 + .05, -.24, .02), (q * .16 - .06, y, z), (q * .16 + .06, y - .05, z + .08), (q * .09, -.38, .1), (q * .09 + .05, -.4, .0)], 'cream')
        M.loft([[(r * math.cos(TAU * j / 9), o + r * math.sin(TAU * j / 9), z) for j in range(9)] for r, o, z in ((.3, 0, .15), (.315, 0, .23), (.28, 0, .24), (.22, -.02, .36), (.08, -.05, .43))], lambda i, j: '#3f7a72' if i > 1 else '#2f625c'); M.chunk(0, .3, -.09, .16, .06, .05, '#fbf8f0', n=10)
    return fin(M, 'blindman')
def islet():
    """it is private. The sheep has seen to that"""
    M = Model(732); n = 13; rr = lambda R, z, w, j: (R * (1 + .13 * math.sin(j * 2.3 + 1) + .06 * math.sin(j * 4.1)) * 1.25 * math.cos(TAU * j / n), -R * (1 + .13 * math.sin(j * 2.3 + 1) + .06 * math.sin(j * 4.1)) * math.sin(TAU * j / n), z + .16 * math.sin(j * 1.7) * w)
    for k, (x, y, r, h, t) in enumerate(((1.7, 1.2, 1.7, .85, .3), (-1.8, 1.3, 1.6, .8, .9), (-2.3, -1.1, 1.7, .85, .2), (.4, -1.8, 1.8, .8, .6), (2.4, -.7, 1.6, .9, 1.2), (0, 2.0, 1.7, .8, .1))): block(M, x, y, -1.7, 1.75 + h, r * 1.15, r, lambda f, i: '#616a70' if f.normal.z > .5 else '#50595f', 6, .82, (0, 0), t, .16)
    M.loft([[rr(R, z, w, j) for j in range(n)] for R, z, w in ((3.0, .62, 1), (2.95, .8, 1), (2.5, 1.16, .9), (1.5, 1.45, .5), (.4, 1.56, 0))], lambda i, j: '#6e7a46' if i < 1 else ('#838a52', '#8b9158')[i % 2])
    tube(M, [(-1.75, -.3, 1.0), (-1.7, -.25, 1.9), (-1.35, -.15, 2.6), (-.7, -.1, 3.0)], (.22, .16, .13, .08), '#5f5146'); tube(M, [(-1.45, -.18, 2.45), (-1.2, .15, 2.8), (-.6, .3, 3.05)], (.09, .07, .05), '#5f5146', 5)
    for x, y, z, a, b in ((-.95, -.1, 3.15, .85, .3), (-.1, .05, 3.35, .8, .27), (.65, -.05, 3.45, .5, .2), (-.5, .45, 3.2, .55, .22)): M.chunk(x, y, z, a, a * .85, b, ('#63704a', '#6d7a50')[x > -.3], n=16)
    M.beam([(2.5, -1.0, .8), (2.54, -1.0, 2.1)], .08, 'dark', n=5); box(M, 2.52, -.92, 1.86, 1.05, .1, .56, '#dcd4c0', rz=-.4 + .4, ry=.08, plane=.04)
    for k in range(3): box(M, 2.5, -.855, 2.0 - .14 * k, .72 - .2 * (k == 2), .03, .05, '#6b5a4a', ry=.08, plane=0)
    for k in range(8): a = 2.399 * k; p = Vector((2.3 * math.cos(a), 1.9 * math.sin(a), 1.2)); M.hull([p + Vector((d, e, h)) for d, e, h in ((-.12, 0, -.15), (.12, 0, -.15), (0, .1, -.15), (-.16, 0, .22), (.17, .04, .2), (.02, 0, .32))], '#97a062')
    return fin(M, 'islet', .8, wet=(-.05, .5))
def wool(c, d, f, n=430, name='wool'):
    """a sheep, standing: a cloud on four sticks. Her head is apart (joint 0, .52, 1.12)"""
    def g():
        M = Model(733); S = Skin(.1)
        for x, y, z, r in ((0, .3, .82, .36), (0, -.05, .84, .4), (0, -.36, .8, .34), (.22, .24, .74, .25), (.27, -.06, .76, .27), (.21, -.36, .72, .25), (.12, .38, .98, .22), (.15, .05, 1.06, .24), (.13, -.3, 1.0, .24), (0, -.62, .84, .12), (0, .1, .6, .3)): S.ball(x, y, z, r)
        S.put(M, n, c, [(d, lambda p: .62 - p[:, 2])], res=60)
        for q in (-1, 1):
            for y in (-.33, .3): M.beam([(q * .19, y, .6), (q * .2, y, .05)], .065, f, n=5); M.hull([(q * .2 + a, y + b, z) for a in (-.075, .075) for b, z in ((-.07, 0), (.1, 0), (-.06, .09), (.06, .09))], '#1f1d24')
        return fin(M, name, .4)
    return g
def sheephead(c='#efeadc', f='#3a3742', name='sheephead'):
    def g():
        M = Model(734); S = Skin(.06); S.ball(0, 0, .02, .16, .18, .17); S.limb([(0, .08, -.03, .13), (0, .28, -.13, .095)]); S.limb([(0, -.15, -.12, .13), (0, 0, 0, .12)]); S.limb([(.12, -.02, .07, .055), (.27, -.04, .03, .055), (.37, -.04, -.03, .02)], .04, flat=((0, 0, 1), 1.7)); S.put(M, 230, f, [('#6a6070', lambda p: p[:, 1] - .325)], res=56)
        T = Skin(.06); T.ball(0, -.02, .2, .17, .16, .11); T.ball(.09, -.05, .16, .11, .12, .1); T.ball(0, .08, .2, .1, .08, .07); T.put(M, 110, c, res=44)
        eye(M, .115, .125, .055, .048, (.75, .65, .05), col='#efdf9e', glint=False); pupil(M, .115, .125, .055, .048, (.75, .65, .05), .72, .24); return fin(M, name, .25)
    return g
def lightboat():
    M = Model(735); currach(M)
    for k in range(3):
        with M.at(-.36 + .36 * k, -1.35 - .1 * (k % 2), .14, rz=k): M.turned([(0, .17), (.3, .19), (.42, .08), (.52, .06)], 9, ('#c08a3a', '#b8402e')[k % 2], plane=.02); tube(M, [(.12, 0, .3), (.3, 0, .42), (.34, 0, .55)], (.035, .025, .03), 'iron', 5)
    box(M, 0, 1.1, .3, .5, .7, .3, 'woodL', rz=.2); return fin(M, 'lightboat', .6, wet=SEA)
def lighter():
    """thin, tall and very polite"""
    M = Model(736); S = Skin(.09); S.limb([(0, -.02, .1, .3), (0, 0, .75, .29), (0, .02, 1.22, .24), (0, .02, 1.42, .15)]); S.limb([(.2, 0, 1.24, .12), (.4, .06, .95, .1), (.36, .2, .86, .085)], .06); S.put(M, 260, '#454050', [('#37323f', lambda p: .16 - p[:, 2])], res=64)
    M.turned([(1.36, .2), (1.5, .2)], 9, '#b8402e'); M.hull([(.06, .2, 1.44), (.2, .17, 1.4), (.08, .27, 1.1), (.24, .24, 1.08), (.16, .31, 1.12)], '#b8402e')
    for q in (-1, 1): M.chunk(q * .36, .22, .86, .09, .09, .09, SKIN, n=9, sq=1)
    for k in range(4): M.chunk(0, .3 - .01 * k, .5 + .19 * k, .035, .03, .035, 'gold', n=7, sq=1)
    with M.at(0, .04, 1.78): 
        M.box(.46, .42, .48, SKIN, plane=.13); M.hull([(-.05, .2, .05), (.05, .2, .05), (-.05, .2, -.06), (.05, .2, -.06), (0, .38, -.05), (0, .32, -.08)], '#d99a7c'); M.hull([(q * .245, y, z) for q in (-1, 1) for y, z in ((-.24, -.22), (.0, -.14), (.02, .22), (-.24, .22))], '#e9e5dc'); eye(M, .115, .205, .045, .032, (.2, .97, .0))
        for q in (-1, 1): tube(M, [(0, .25, -.1), (q * .12, .25, -.12), (q * .24, .22, -.06), (q * .28, .2, .0)], (.03, .045, .03, .01), '#f4f0e8', 5)
    return fin(M, 'lighter')
def tophat():
    M = Model(737); M.turned([(-.02, .36), (.03, .38), (.05, .37)], 12, '#3b3743'); M.turned([(.04, .235), (.13, .235)], 12, '#b8402e'); M.turned([(.13, .23), (.46, .26), (.5, .24)], 12, '#3b3743', plane=.02); M.hull([(.2, .1, .1), (.26, .1, .1), (.3, .02, .46), (.36, -.06, .42), (.3, .1, .3)], '#dcd4c0'); return fin(M, 'tophat', .2)
def pole():
    M = Model(738); M.beam([(0, 0, -.9), (.03, 0, 1.8), (0, 0, 4.35)], .05, 'woodL', n=6, end=.035); M.turned([(4.25, .06), (4.42, .06)], 7, 'gold'); tube(M, [(0, 0, 4.38), (.13, 0, 4.55), (.1, 0, 4.72), (-.02, 0, 4.76)], (.03, .03, .026, .015), 'iron', 5); [M.turned([(z, .062), (z + .22, .062)], 7, 'rope') for z in (-.2, .35)]; return fin(M, 'pole', .2)


MODELS = {'hatboat': ('prop', hatboat, 0), 'curled': ('prop', curled, 0), 'slits': ('crowd', slits, 0), 'black head': ('prop', cat_head(BLK, BLK, BLK, None, name='black head'), 0), 'broom': ('prop', broom, 0), 'broomcat': ('crowd', broomcat, 0), **{f'pad {i}': ('prop', pad(i), 0) for i in range(5)},
          'oar': ('crowd', oar, 0), 'moverboat': ('ship', moverboat, 0), 'mover': ('prop', mover, 0), 'moverraft': ('ship', moverraft, 0), 'gran': ('prop', gran, 0), 'pins': ('crowd', pins, 0), 'towrope': ('crowd', towrope, 0), 'diver': ('prop', diver, 0), 'diverarm': ('prop', diverarm, 0),
          'blindboat': ('ship', blindboat, 0), 'blindman': ('prop', blindman, 0), 'islet': ('prop', islet, 0), 'wool': ('prop', wool('#efeadc', '#cfc8b6', '#3a3742'), 0), 'sheephead': ('prop', sheephead(), 0), 'lightboat': ('ship', lightboat, 0), 'lighter': ('prop', lighter, 0), 'tophat': ('crowd', tophat, 0), 'pole': ('crowd', pole, 0)}
LEVELS = {k: None for k in MODELS}
for k in ('moverboat', 'moverraft', 'blindboat', 'lightboat'): LEVELS[k] = (-.2, .05, .3)
LEVELS['islet'] = (-.5, 0, .5); LEVELS['hatboat'] = (-.6, -.25, .1)
