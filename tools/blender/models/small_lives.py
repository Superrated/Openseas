"""Stage 5, creatures, the small ones: what sits, swims and flies next to your boat. What moves is a part of its own, with its joint at 0, 0, 0 (js/boat/baked.js: bakedRig).
z up; the visitors look to +y (the game's -z). Skins come from skin.py."""
from skin import *

INK = '#1c1a20'
def fin(M, name, reach=.35, wet=None, shade=.5, rise=(.84, 1.1), rays=72, **o): return M.finish(name, shade=shade, reach=reach, rays=rays, wet=wet, rise=rise, **o)
def P(*a): return np.array(a, float)
def blot(x, y, z, r): return lambda p: r - np.linalg.norm(np.abs(p * P(1, 0, 0)) + p * P(0, 1, 1) - P(x, y, z), axis=1)


def folded(M, q, c, x=.135, y=-.07, z=.235, L=.2, tip=(.075, -.36, .19), n=60):
    S = Skin(.06, sym=False); S.ball(q * x, y, z, .045, L, .095, rot=(.3, 0, q * .1)); S.limb([(q * x, y - .06, z - .02, .05), (q * tip[0], tip[1], tip[2], .012)], .05); S.put(M, n, c, res=44)


# ------------------------------------------------------------------ birds that sit: body, head (joint at 0, .12, .36)
def perch(col, wing, belly, feet, tail, fat=1.0, long=1.0):
    def f():
        M = Model(501); S = Skin(.1)
        S.ball(0, .01, .205, .145 * fat, .17 * fat, .15, rot=(.5, 0, 0)); S.ball(0, .1, .27, .11 * fat, .105, .12); S.limb([(0, -.08, .19, .1 * fat), (0, -.26 * long, .16, .045)]); S.limb([(.06, 0, .12, .05), (.065, .02, .07, .03)], .05)
        S.put(M, 170, col, [(belly, lambda p: .075 * fat - np.abs(p[:, 0]) * .55 + (p[:, 1] - .02) * .9 - (p[:, 2] - .2) * .12)] if belly else (), res=60)
        for q in (-1, 1):
            folded(M, q, wing, .13 * fat, -.05, .24, .19, (.05, -.36 * long, .185)); M.beam([(q * .062, .02, .1), (q * .064, .01, .02)], .019, feet, n=4)
            M.hull([(q * .064 + a, b, h) for a, b, h in ((-.018, -.04, 0), (.018, -.04, 0), (-.055, .1, 0), (0, .125, 0), (.055, .1, 0), (0, -.02, .03), (0, .06, .018))], feet)
        M.hull([(x, y, z) for x, y, z in ((-.05, -.2, .2), (.05, -.2, .2), (-.07, -.4 * long, .16), (.07, -.4 * long, .16), (-.04, -.2, .14), (.04, -.2, .14), (0, -.42 * long, .15))], tail)
        return fin(M, 'perch')
    return f


def gull_head():
    M = Model(502); S = Skin(.05); S.ball(0, .0, .06, .088, .1, .088); S.limb([(0, -.03, -.05, .085), (0, 0, .03, .075)], .06); S.put(M, 110, 'white', res=50)
    M.hull([(-.03, .07, .065), (.03, .07, .065), (-.028, .07, .02), (.028, .07, .02), (0, .19, .058), (0, .225, .03), (0, .215, .008), (0, .17, .012)], '#f0a83a'); M.chunk(0, .185, .012, .014, .02, .012, 'red', n=6, sq=1)
    eye(M, .074, .045, .078, .02, (.9, .4, .1)); return fin(M, 'gull head', .2)


def puffin_head():
    """a clown with a sad eye"""
    M = Model(503); S = Skin(.05); S.ball(0, 0, .065, .1, .108, .1); S.limb([(0, -.02, -.06, .09), (0, 0, .03, .085)], .06)
    S.put(M, 170, '#2c2b33', [('#f6f1e6', lambda p: .078 - np.hypot(p[:, 1] - .035, (p[:, 2] - .055) * 1.1) - (np.abs(p[:, 0]) < .012) * 1.0)], res=56)
    # the beak: a slate root, a yellow seam, orange, and it is as high as his face
    R = [[(x * w, y, z) for x, z in ((1, .118 - d), (1, .012 + e), (.35, -.012 + e * 1.4), (-.35, -.012 + e * 1.4), (-1, .012 + e), (-1, .118 - d), (-.3, .135 - d), (.3, .135 - d))] for y, w, d, e in ((.078, .044, 0, 0), (.112, .04, .004, .002), (.124, .038, .006, .003), (.17, .028, .026, .008), (.21, .016, .056, .018), (.232, .006, .083, .03))]
    M.loft(R, lambda i, j: ('#5d6b80', '#f3c84c', '#e8702e', '#e8702e', '#d6552a')[i])
    for q in (-1, 1): M.chunk(q * .042, .098, .03, .014, .017, .02, '#f3c84c', n=7, sq=1); M.hull([(q * .083, .045, .125), (q * .094, .03, .095), (q * .088, .07, .098), (q * .097, .045, .1)], '#4a4a56')
    eye(M, .088, .05, .083, .017, (.86, .5, .05)); return fin(M, 'puffin head', .2)


def crow_head():
    M = Model(504); S = Skin(.05); S.ball(0, 0, .055, .08, .11, .078); S.limb([(0, -.03, -.06, .09), (0, 0, .03, .07)], .06); S.limb([(0, .05, .05, .05), (0, .1, .045, .036)], .04); S.put(M, 130, '#363643', res=50)
    M.hull([(-.036, .085, .078), (.036, .085, .078), (-.032, .085, .014), (.032, .085, .014), (0, .19, .07), (0, .275, .02), (0, .17, .006)], '#5d5a66'); eye(M, .076, .055, .078, .018, (.9, .4, .1), white='#5a5866'); return fin(M, 'crow head', .2)


# ------------------------------------------------------------------ the cormorant: body, neck (joint 0, .16, .6), wing (joint .1, .05, .62; to the right)
CK, CD, CB = '#2b3037', '#3a424b', '#4d5a5c'
def corm_body():
    M = Model(505); S = Skin(.1); S.ball(0, .02, .42, .17, .2, .26, rot=(.55, 0, 0)); S.limb([(0, .1, .5, .13), (0, .16, .62, .08)]); S.limb([(0, -.12, .3, .13), (0, -.3, .16, .07)]); S.limb([(.08, .02, .24, .07), (.09, 0, .1, .04)], .06)
    S.put(M, 190, CK)
    M.hull([(-.06, -.26, .2), (.06, -.26, .2), (-.12, -.56, .05), (.12, -.56, .05), (0, -.6, .04), (-.05, -.26, .13), (.05, -.26, .13)], CD)
    for q in (-1, 1): M.beam([(q * .09, 0, .12), (q * .09, .01, .02)], .028, '#4e4a4a', n=4); M.hull([(q * .09 + a, b, h) for a, b, h in ((-.02, -.05, 0), (.02, -.05, 0), (-.08, .13, 0), (0, .17, 0), (.08, .13, 0), (0, 0, .05))], '#4e4a4a')
    return fin(M, 'corm body', .4)
def corm_neck():
    M = Model(506); S = Skin(.05); S.limb([(0, 0, -.06, .088), (0, -.05, .12, .066), (0, -.045, .27, .055), (0, .02, .4, .052)]); S.ball(0, .06, .45, .06, .095, .062); S.put(M, 150, CK, [('#d9a441', lambda p: np.minimum(p[:, 1] - .085, .475 - p[:, 2])), ('#efe8d8', lambda p: .042 - np.hypot(p[:, 1] - .055, p[:, 2] - .4) + .0)])
    M.hull([(-.03, .12, .475), (.03, .12, .475), (-.026, .12, .425), (.026, .12, .425), (0, .33, .458), (0, .37, .425), (0, .352, .41), (0, .3, .43)], '#c99a52'); eye(M, .05, .085, .465, .016, (.9, .45, .1), '#1c1a20', white='#3f9a86'); return fin(M, 'corm neck', .3)
def corm_wing():
    """held out to dry, every feather apart"""
    M = Model(507); A = [(0, 0, 0), (.3, .06, .09), (.6, .02, .1), (.88, -.06, .02)]
    M.beam(A, .06, CK, n=5, end=.028)
    for i in range(8):
        u = i / 7; x = .06 + .8 * u; k = min(2, int(x / .3)); a, b = Vector(A[k]), Vector(A[k + 1]); p = a.lerp(b, min(1, x / .3 - k)); l = .36 + .1 * math.sin(math.pi * u) - .05 * u; w = .066
        d = Vector((.1 + .85 * max(0, u - .55), -.2, -1)).normalized(); e = Vector((1, 0, 0)).cross(d).normalized() * .012; s = d.cross(e).normalized()
        M.hull([p + s * q * w * .7 + e * h for q in (-1, 1) for h in (-1, 1)] + [p + d * l * .75 + s * q * w + e * h for q in (-1, 1) for h in (-1, 1)] + [p + d * l], CD if i % 2 else CK)
    return fin(M, 'corm wing', .3)


# ------------------------------------------------------------------ ducks
def duck():
    M = Model(510); S = Skin(.09); S.ball(0, 0, .11, .2, .33, .16); S.ball(0, .15, .13, .15, .15, .14); S.limb([(0, -.2, .17, .12), (0, -.37, .27, .03)]); S.limb([(0, .2, .18, .085), (0, .27, .34, .062)]); S.ball(0, .3, .44, .083, .105, .082)
    S.put(M, 300, '#96714a', [('#c9a679', lambda p: .13 - p[:, 2] + .35 * np.maximum(0, p[:, 1] - .1)), ('#6b4d34', lambda p: np.minimum(p[:, 2] - .445 - .1 * (p[:, 1] - .3), .5 - p[:, 1])), ('#6b4d34', lambda p: np.minimum(.014 - np.abs(p[:, 2] - .435), .42 - p[:, 1]) - (p[:, 2] < .36) * 1.0)])
    for q in (-1, 1):
        folded(M, q, '#7d5a3b', .165, -.06, .2, .22, (.06, -.37, .27), 70); M.hull([(q * (.2 + a), b, h) for a, b, h in ((.012, -.04, .2), (.008, -.05, .15), (.0, -.16, .18), (.0, -.15, .225), (-.03, -.1, .19))], '#3f6f9c')
    M.hull([(-.05, .38, .445), (.05, .38, .445), (-.045, .38, .405), (.045, .38, .405), (-.055, .5, .41), (.055, .5, .41), (0, .53, .405), (-.04, .5, .395), (.04, .5, .395), (0, .42, .445)], '#dd9339'); eye(M, .073, .335, .465, .02, (.86, .45, .15))
    return fin(M, 'duck', .3, wet=(-.03, .1))
def duckling():
    M = Model(511); S = Skin(.09); S.ball(0, -.02, .11, .17, .24, .15); S.limb([(0, -.16, .15, .09), (0, -.29, .21, .03)]); S.limb([(0, .12, .2, .1), (0, .2, .34, .09)]); S.ball(0, .23, .42, .125, .135, .12)
    S.put(M, 230, '#f2cf58', [('#b98b3c', lambda p: np.minimum(p[:, 2] - .47 + .25 * (p[:, 1] - .2), .31 - p[:, 1])), ('#c79a44', lambda p: np.minimum(p[:, 2] - .2, .12 - p[:, 1]) - np.abs(p[:, 0]) * .2)])
    for q in (-1, 1): M.hull([(q * .13, .06, .19), (q * .19, 0, .16), (q * .19, -.13, .19), (q * .12, -.06, .23)], '#dcb23f')
    M.hull([(-.045, .34, .425), (.045, .34, .425), (-.04, .34, .385), (.04, .34, .385), (-.045, .43, .39), (.045, .43, .39), (0, .45, .385), (0, .37, .425)], '#dd8a39'); eye(M, .1, .3, .445, .026, (.8, .55, .15))
    return fin(M, 'duckling', .3, wet=(-.03, .1))


# ------------------------------------------------------------------ the seal: he comes straight up to have a look
def seal():
    M = Model(512); S = Skin(.16)
    S.ball(0, -.14, -.62, .56, .54, .62); S.limb([(0, -.1, -.3, .42), (0, -.02, .1, .3), (0, 0, .34, .25)], .2); S.ball(0, .0, .46, .265, .29, .245, k=.12); S.ball(.085, .24, .37, .105, .1, .085, k=.05); S.ball(0, .22, .3, .08, .09, .06, k=.05); S.ball(.12, .16, .57, .07, .06, .05, k=.08); S.ball(.42, .05, -.3, .16, .2, .26, k=.16)
    sp = [(.2, -.2, .52, .1), (.36, -.3, .02, .15), (.1, -.34, .22, .12), (.5, -.1, -.2, .13), (.2, -.42, -.16, .13), (.32, .1, .12, .07)]
    S.put(M, 620, '#7c868f', [('#c5c5bb', lambda p: p[:, 1] * .9 - .06 - np.abs(p[:, 0]) * .75 - np.maximum(0, p[:, 2] - .38) * 1.6)] + [('#5c666f', blot(*q)) for q in sp], res=80)
    for q in (-1, 1):
        M.hull([(q * .5, .1, -.12), (q * .6, 0, -.16), (q * .66, .12, -.5), (q * .54, .28, -.56), (q * .5, .24, -.3), (q * .42, .1, -.4)], '#66707a')
        for z, a in ((.385, .1), (.345, 0)): M.beam([(q * .16, .27, z), (q * .36, .27, z + a - .04)], .011, '#e9e4d8', n=3, end=.004)
    M.hull([(-.052, .335, .435), (.052, .335, .435), (-.03, .345, .385), (.03, .345, .385), (0, .37, .43), (0, .355, .375), (0, .3, .4)], INK); M.beam([(0, .335, .39), (0, .335, .335)], .012, '#4a4e55', n=4)
    eye(M, .15, .2, .505, .078, (.6, .78, .12)); line(M, [(-.13, .27, .325), (-.06, .322, .318), (0, .33, .335), (.06, .322, .318), (.13, .27, .325)], .011, '#4a4e55', (0, 0, 1)); return fin(M, 'seal up', .6, wet=(-.02, .16))


# ------------------------------------------------------------------ two otters who hold on to each other, wrapped in kelp so they stay
def otter(M, s, c, far=False):
    S = Skin(.09, sym=True); F, B = '#dcc39c', '#b58a5e'
    S.limb([(0, .28, .0, .16), (0, 0, -.02, .195), (0, -.3, -.02, .17), (0, -.5, -.02, .1)]); S.limb([(0, -.5, -.03, .085), (0, -.8, -.03, .06), (0, -1.0, .02, .03)]); S.ball(0, .52, .13, .165, .16, .15); S.limb([(0, .3, .04, .13), (0, .45, .1, .13)]); S.ball(.055, .55, .245, .065, .055, .05, k=.04); S.ball(.148, .5, .19, .035, .03, .035, k=.02)
    S.put(M, 420, c, [(B, lambda p: p[:, 2] - .035 - np.abs(p[:, 0]) * .25 - np.maximum(0, -.35 - p[:, 1]) * .5), (F, lambda p: np.minimum(p[:, 2] - .13 - np.abs(p[:, 0]) * .1, p[:, 1] - .3) )], res=84)
    for q in (-1, 1):   # feet up: webbed, and rather pleased with themselves
        M.beam([(q * .09, -.4, .06), (q * .12, -.5, .16)], .062, c, n=5, end=.05); M.hull([(q * .12 + a * 1.0, -.5 + b, .16 + h) for a, b, h in ((-.05, .01, 0), (.05, .01, 0), (-.085, -.05, .16), (-.03, -.06, .19), (.03, -.06, .19), (.085, -.05, .16), (0, .03, .1), (0, -.07, .08))], '#5c4230')
        M.beam([on(M, (q * a, b, .5), (0, 0, -1), .004) for a, b in ((.035, .6), (.06, .585), (.085, .585), (.112, .6))], .009, INK, n=4)
    M.hull([(-.042, .545, .295), (.042, .545, .295), (-.03, .5, .29), (.03, .5, .29), (0, .52, .325), (-.03, .52, .27), (.03, .52, .27)], INK)
    A = [(-s * .15, .24, .12), (-s * .27, .22, .19), (-s * .35, .2, .19)]; M.beam(A, .055, c, n=6, end=.045); M.chunk(-s * .345, .2, .19, .055, .05, .05, '#5c4230', n=8, sq=1)
    M.beam([(s * .15, .22, .11), (s * .14, .16, .22), (s * .04, .1, .22)], .052, c, n=6, end=.042); M.chunk(s * .04, .1, .22, .05, .05, .045, '#5c4230', n=8, sq=1)
def otters():
    M = Model(513)
    for s in (-1, 1):
        with M.at(s * .36, 0, 0, rz=-s * .09):
            otter(M, s, '#7d583a' if s < 0 else '#94694a')
            if s > 0: M.hull([(.02 + a, .06 + b, .22 + h) for a, b, h in ((-.09, 0, .02), (.09, 0, .02), (-.05, .08, .02), (.05, .08, .02), (0, -.075, .02), (0, .02, .1), (-.05, 0, .075), (.05, 0, .075))], '#ece0cc')
    # one strap of kelp over the two of them, and its end trails
    L = drape(M, [(-.7, -.02, -.03), (-.56, -.05, -.02), (-.46, -.07, .02), (-.36, -.09, .02), (-.24, -.12, .02), (-.12, -.15, -.02), (0, -.17, -.03), (.12, -.17, -.02), (.24, -.17, .02), (.36, -.17, .02), (.47, -.18, .02), (.58, -.2, -.02), (.74, -.3, -.03), (.86, -.48, -.03), (.88, -.68, -.03)], .034, '#74803a', end=.02)
    for i in (1, 6, 11, 13): M.chunk(L[i].x, L[i].y + .06, L[i].z + .01, .045, .045, .038, '#a39a4a', n=7, sq=1)
    return fin(M, 'otters', .35, wet=(-.05, .07))


# ------------------------------------------------------------------ the turtle: shell and head, flipper (joint .75, .62, 0; to the right), and the crab
def turtle():
    M = Model(514); T = '#b0ad78'
    dome = lambda a, r, up=0: Vector((math.sin(a) * r * .98, math.cos(a) * r * 1.16, -.02 + .5 * max(0, 1 - (r / 1.03) ** 2.3) + up))
    M.loft([[dome(TAU * j / 16, r) + Vector((0, 0, z)) for j in range(16)] for r, z in ((.8, -.17), (1.0, -.06), (1.02, .03), (.9, .0), (.62, -.015), (.3, -.015), (.05, -.015))], lambda i, j: ('#cbbf8a', '#7f8550', '#6b7340')[min(2, i)] if i < 2 else '#4b5230')
    def plate(L, c, up=.05):
        m = sum((Vector(p) for p in L), Vector()) / len(L); I = [m + (Vector(p) - m) * .93 for p in L]; J = [m + (Vector(p) - m) * .7 + Vector((0, 0, up)) for p in L]; M.hull([p - Vector((0, 0, .03)) for p in I] + [p + Vector((0, 0, .012)) for p in I] + J, c)
    G = ('#7c8848', '#86924f', '#737f42'); hexa = [TAU * k / 6 for k in range(6)]
    plate([dome(a, .33) for a in hexa], G[1])
    for k in range(6): a, b = hexa[k], hexa[k] + TAU / 6; plate([dome(a, .33), dome(b, .33), dome(b, .72), dome((a + b) / 2, .8), dome(a, .72)], G[k % 3])
    for k in range(12): a = TAU * k / 12; plate([dome(a + .0, .73 if k % 2 == 0 else .8), dome(a + TAU / 12, .8 if k % 2 == 0 else .73), dome(a + TAU / 12, .97), dome(a, .97)], G[(k * 2) % 3], .03)
    # an old one: a cushion of moss and three barnacles
    M.chunk(-.36, -.52, .36, .26, .22, .07, '#8fa04a', n=14); M.chunk(-.2, -.66, .3, .15, .13, .06, '#9aab54', n=12)
    for x, y, r in ((.5, -.42, .09), (.62, -.28, .065), (.42, -.58, .06)): p = dome(math.atan2(x, y), math.hypot(x, y / 1.16)); M.loft([[p + Vector((math.cos(TAU * j / 7) * r * q, math.sin(TAU * j / 7) * r * q, h)) for j in range(7)] for q, h in ((1.1, .0), (.75, r * 1.1), (.45, r * 1.0), (.3, r * .6))], lambda i, j: '#d8d0bc' if i < 2 else '#6a6458')
    S = Skin(.1); S.limb([(0, .85, .02, .17), (0, 1.15, .06, .13), (0, 1.35, .14, .13)]); S.ball(0, 1.48, .18, .17, .2, .155); S.ball(0, 1.62, .13, .1, .1, .085, k=.08); S.ball(.1, 1.52, .27, .07, .09, .05, k=.05); S.limb([(0, -1.1, 0, .1), (0, -1.4, -.03, .02)]); S.ball(.5, -.98, -.03, .3, .14, .05, rot=(0, 0, .6))
    S.put(M, 330, T, [('#dcd3a6', lambda p: .09 - p[:, 2] + (p[:, 1] - 1.35) * .1 - (p[:, 1] < .8) * 1.), ('#7d8252', lambda p: np.minimum(p[:, 2] - .28, .17 - np.abs(p[:, 1] - 1.42)))], res=90)
    eye(M, .148, 1.565, .215, .04, (.86, .5, .05), lid=(.42, '#8d9060')); line(M, [(-.105, 1.66, .125), (-.05, 1.715, .118), (.05, 1.715, .118), (.105, 1.66, .125)], .012, '#6c6a44', (0, 0, 1))
    return fin(M, 'turtle', .5, wet=(-.05, .12))
def flipper():
    M = Model(515); S = Skin(.05, sym=False); S.ball(.35, .02, .0, .42, .17, .055, rot=(0, .03, .08)); S.ball(.78, -.12, .0, .3, .11, .035, rot=(0, 0, -.55), k=.1); S.put(M, 110, '#b0ad78', [('#83875a', lambda p: p[:, 2] + .012)]); return fin(M, 'flipper', .3)
def crab():
    M = Model(516); R = '#d3522f'; S = Skin(.04); S.ball(0, 0, .1, .175, .13, .07); S.put(M, 90, R, [('#efc7a0', lambda p: .068 - p[:, 2])], res=50)
    for q in (-1, 1):
        for k in range(3): y = .07 - k * .075; M.beam([(q * .13, y, .09), (q * .235, y * 1.35, .13), (q * .29, y * 1.6, .0)], .02, '#b5421f', n=4, end=.01)
        M.beam([(q * .05, .1, .14), (q * .06, .12, .23)], .013, R, n=4); M.chunk(q * .06, .12, .25, .034, .034, .036, '#fff3df', n=8, sq=1); M.chunk(q * .06, .147, .252, .018, .014, .022, INK, n=6, sq=1)
    M.beam([(-.13, .08, .09), (-.21, .17, .1)], .024, R, n=5, end=.032); M.hull([(-.21 + a, .24 + b, .1 + h) for a, b, h in ((-.06, -.06, 0), (.05, -.06, 0), (-.075, .03, .02), (.04, .1, .0), (-.03, .12, .02), (0, 0, .055), (0, 0, -.045), (.06, .0, 0))], '#e2683f')
    line(M, [(-.05, .128, .1), (0, .137, .088), (.05, .128, .1)], .008, '#7a2a18'); return fin(M, 'crab', .2)
def claw():
    M = Model(517); M.beam([(0, 0, 0), (.08, .03, .1)], .024, '#d3522f', n=5, end=.032)
    M.hull([(.03, .0, .1), (.13, .0, .1), (.03, .06, .1), (.13, .06, .1), (.0, .03, .2), (.09, .0, .2), (.09, .06, .2), (.02, .03, .3), (.045, .03, .31)], '#e2683f'); M.hull([(.115, .01, .15), (.16, .01, .16), (.115, .05, .15), (.16, .05, .16), (.17, .03, .24), (.1, .03, .29)], '#e2683f'); return fin(M, 'claw', .2)


# ------------------------------------------------------------------ the cat on the jetty: body, head (joint 0, .04, .53), tail (joint 0, 0, 0)
OR, ORD, CRM = '#d98a3f', '#b4672c', '#f4e6cf'
def cat_body():
    M = Model(518); S = Skin(.09); S.ball(0, -.06, .14, .2, .2, .15); S.limb([(0, -.05, .2, .165), (0, .02, .38, .115), (0, .03, .47, .1)], .12); S.ball(.13, -.05, .1, .1, .15, .1); S.limb([(.075, .08, .32, .06), (.075, .13, .05, .042)], .05); S.ball(.075, .165, .03, .052, .065, .035, k=.04)
    S.put(M, 330, OR, [(CRM, lambda p: np.minimum(p[:, 1] - .02 - np.abs(p[:, 0]) * .9 + (p[:, 2] - .3) * .05, .5 - p[:, 2]) - (p[:, 2] < .12) * .2), (CRM, lambda p: np.minimum(.052 - p[:, 2], p[:, 1] - .09))] + [(ORD, lambda p, z=z: np.minimum(.03 - np.abs(p[:, 2] - z - .25 * p[:, 1]), -.0 - p[:, 1]) ) for z in (.13, .26, .39)])
    return fin(M, 'cat body', .35)
def cat_head(c=OR, d=ORD, w=CRM, iris='#5f8f3e', n=300, name='cat head'):
    def f():
        M = Model(519); S = Skin(.05); S.ball(0, 0, .02, .15, .13, .125); S.ball(.07, .05, -.015, .075, .07, .065); S.ball(.034, .115, -.025, .042, .035, .032, k=.03); S.limb([(0, -.02, -.1, .09), (0, 0, 0, .1)])
        S.limb([(.09, -.01, .1, .055), (.112, -.015, .16, .03), (.122, -.015, .205, .008)], .03, flat=((0, 1, 0), 1.5))
        S.put(M, n, c, ([(w, lambda p: np.minimum(-.004 - p[:, 2] + np.maximum(0, .035 - np.abs(p[:, 0])) * 1.6, p[:, 1] - .03))] if w != c else []) + ([(d, lambda p, x=x: np.minimum(np.minimum(.02 - np.abs(np.abs(p[:, 0]) - x), p[:, 2] - .08), .1 - p[:, 1]) - (p[:, 2] > .145) * 1.) for x in (0, .062)] if d != c else []), res=78)
        for q in (-1, 1): M.hull([(q * .085, .02, .115), (q * .13, .015, .11), (q * .118, .004, .175), (q * .11, .0, .12)], '#d99a8c' if w != c else '#4a3a44')
        if iris: eye(M, .072, .117, .03, .031, (.42, .9, .08), white=None, col=iris, glint=False)
        for q in (-1, 1) if iris else (): M.hull([(q * .076 + a, .137 + b, .03 + h) for a, b, h in ((-.009, 0, 0), (.009, 0, 0), (0, 0, -.026), (0, 0, .026), (0, .008, 0))], INK)
        M.hull([(-.013, .142, -.006), (.013, .142, -.006), (0, .15, -.005), (0, .143, -.02), (0, .12, -.01)], '#c96a62'); line(M, [(-.04, .14, -.038), (-.016, .15, -.042), (0, .149, -.03), (.016, .15, -.042), (.04, .14, -.038)], .0045, '#7a5648', (0, 0, 1)); return fin(M, name, .2)
    return f
def cat_tail(c=OR, d=ORD, name='cat tail'):
    def f():
        M = Model(520); Q = [(0, -.16, .05), (.09, -.3, .045), (.2, -.42, .05), (.27, -.5, .1), (.26, -.52, .2), (.2, -.5, .26)]
        M.loft([[p + (u * math.cos(TAU * j / 7) + v * math.sin(TAU * j / 7)) * r for j in range(7)] for p, u, v, r in _pipe(Q, (.045, .045, .045, .042, .036, .012))], lambda i, j: d if i in (1, 3) else c); return fin(M, name, .2)
    return f
def _pipe(Q, R):
    Q = [Vector(q) for q in Q]; out = []; u = None
    for i, p in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); u = (u or Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((0, 1, 0))); u = (u - t * u.dot(t)).normalized(); out.append((p, u, t.cross(u), R[i]))
    return out


# ------------------------------------------------------------------ toads: they sit like judges. Number 0 is king, and the crown was made for somebody else
TOAD = [('#7f8f42', '#d9cf98', 1.0, 1.0), ('#94704a', '#e0c79c', .93, 1.1), ('#64875a', '#d6d6a2', 1.05, .9), ('#a08c42', '#e6d8a4', 1.1, .84), ('#787258', '#d2c6a6', .95, 1.0)]
def toad(i):
    def f():
        c, b, wx, wz = TOAD[i]; dk = {0: '#5f6d2f', 1: '#6e5034', 2: '#486640', 3: '#7a692c', 4: '#565140'}[i]; M = Model(530 + i); S = Skin(.1)
        S.ball(0, -.06, .25, .43, .42, .27); S.ball(0, .14, .2, .4, .3, .19); S.ball(0, .2, .4, .34, .25, .17, k=.12); S.ball(.225, .22, .54, .115, .12, .115, k=.06)
        S.ball(.38, -.18, .17, .17, .27, .16, rot=(0, 0, -.35), k=.06); S.limb([(.3, .2, .24, .1), (.4, .34, .12, .075), (.36, .42, .05, .06)], .06); S.ball(.38, .48, .03, .11, .1, .035, k=.05); S.ball(.5, .1, .035, .13, .17, .035, k=.05)
        for q in ((.16, -.12, .5), (.3, -.02, .43), (.1, -.32, .4), (.27, -.27, .35), (.06, .02, .54)): S.ball(*q, .05, .05, .045, k=.03)
        top = lambda p: np.interp(np.abs(p[:, 0]), [0, .15, .3, .4], [.335, .33, .35, .4])
        S.put(M, 640, c, [(b, lambda p: np.minimum(np.minimum(np.minimum(top(p) - p[:, 2], p[:, 1] - .02), np.maximum(.29 - np.abs(p[:, 0]), (p[:, 2] - .27) * 2)), p[:, 2] - .02))] + [(dk, blot(x, y, z, r)) for x, y, z, r in ((.2, -.36, .3, .11), (.36, -.06, .38, .09), (.06, -.12, .5, .1))], res=84, warp=lambda p: Vector((p.x * wx, p.y, p.z * wz)))
        L = []
        for x in (-.42, -.33, -.22, -.1, 0, .1, .22, .33, .42):
            z = float(np.interp(abs(x), [0, .15, .3, .42], [.33, .325, .345, .4])) * wz; q = M.touch((x * wx, 1, z), (0, -1, 0))
            if q: L.append(q + Vector((0, .002, 0)))
        line(M, L, .016, dk, (0, 0, 1)); E = (.245 * wx, .285, .56 * wz, .085); D = (.5, .85, .12); eye(M, *E, D, col='#e8c64a', glint=False, lid=((.42, .3, .5, .24, .58)[i], c)); pupil(M, *E, D, .62, .26)
        for q in (-.05, .05): M.chunk(q * wx, .445, .43 * wz, .012, .012, .01, dk, n=5, sq=1)
        if i == 0:
            with M.at(.03, .02, .6, ry=.2, rx=.06):
                n = 14; Z = lambda j: .3 if j % 2 == 0 else .17
                M.loft([[(r * math.sin(TAU * j / n), r * math.cos(TAU * j / n), z if z < .15 else Z(j)) for j in range(n)] for r, z in ((.27, 0), (.285, .0), (.29, .09), (.31, .2), (.285, .2), (.265, .08), (.255, .0))], lambda q, j: '#d6a23a' if q < 2 else '#edbf50' if q < 3 else '#b98527')
                for j in range(0, n, 2): M.chunk(.3 * math.sin(TAU * j / n), .3 * math.cos(TAU * j / n), .32, .032, .032, .034, '#f3cf6a', n=7, sq=1)
                for j in (0, 5, 9): M.chunk(.289 * math.sin(TAU * j / n), .289 * math.cos(TAU * j / n), .055, .04, .04, .04, ('red', 'teal', '#7a4a8a')[j % 3], n=7, sq=1)
        return fin(M, f'toad {i}', .4)
    return f


MODELS = {'gull sit': ('crowd', perch('white', '#a7b4bd', None, '#e79a3c', '#3b444c', .92, 1.12), 0), 'gull head': ('crowd', gull_head, 0), 'puffin sit': ('crowd', perch('#2c2b33', '#393842', '#f6f1e6', '#e8743b', '#24232a', 1.12), 0), 'puffin head': ('crowd', puffin_head, 0), 'crow sit': ('crowd', perch('#33333f', '#3f3f4e', None, '#5a5560', '#2a2a34', .86, 1.25), 0), 'crow head': ('crowd', crow_head, 0),
          'corm body': ('crowd', corm_body, 0), 'corm neck': ('crowd', corm_neck, 0), 'corm wing': ('crowd', corm_wing, 0), 'duck': ('prop', duck, 0), 'duckling': ('prop', duckling, 0), 'seal up': ('prop', seal, 0), 'otters': ('prop', otters, 0), 'turtle': ('prop', turtle, 0), 'flipper': ('crowd', flipper, 0), 'crab': ('prop', crab, 0), 'claw': ('crowd', claw, 0),
          'cat body': ('prop', cat_body, 0), 'cat head': ('prop', cat_head(), 0), 'cat tail': ('crowd', cat_tail(), 0), **{f'toad {i}': ('prop', toad(i), 0) for i in range(5)}}
LEVELS = {k: None for k in MODELS}
LEVELS.update({'otters': (-.1, .03, .15), 'turtle': (-.12, .05, .2), 'duck': (-.05, .05, .15)})
