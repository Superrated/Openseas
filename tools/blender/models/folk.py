"""Stage 6: the islanders, in parts (js/boat/folk.js puts them together: a build, legs, a top, two arms, a head, what is on it, and a job in their hands).
From a boat a person is forty pixels tall: about 350 triangles each, and no two alike. Painted: @1 skin, @2 what they wear, @3 trousers or skirt, @4 hair, @5 hat, scarf, apron string. Looks to +y; the chin at 1.13, the head .4 high."""
from skin import *

IRIS = '#8a5f38'
INK, BOOT, CREAM, WOOD, STRAW, GOLD = '#2b2624', '#5a4636', '#e9e0cc', '#a9713f', '#dcb965', '#e0b04a'
def pw(v, e): return math.copysign(abs(v) ** e, v)
def rings(M, R, col, n=8, box=.3, turn=.5, caps=True, wave=None, **o):
    """rings of (z, half width, half depth, y, x)"""
    M.loft([[(x + rx * pw(math.sin(TAU * (j + turn) / n), 1 - box), y + ry * pw(math.cos(TAU * (j + turn) / n), 1 - box), z + (wave(TAU * (j + turn) / n, i) if wave else 0)) for j in range(n)] for i, (z, rx, ry, y, x) in enumerate([(*r, 0, 0)[:5] for r in R])], col, caps=caps, **o)
def rod(M, L, col, n=5):
    """along points (x, y, z, r)"""
    P = [Vector(p[:3]) for p in L]; R = []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = Vector((0, 1, 0)) if abs(d.y) < .8 else Vector((0, 0, 1)); a = d.cross(u).normalized(); b = a.cross(d); R.append([p + (a * math.cos(TAU * (j + .5) / n) + b * math.sin(TAU * (j + .5) / n)) * L[i][3] for j in range(n)])
    M.loft(R, col)
def F(f, **o):
    def g(): M = Model(5); M.edge = .5; f(M); return M.finish('f', **dict(dict(shade=.4, reach=.3, wet=None, rise=(.93, 1.05), rays=48), **o))
    return g


# ---------------------------------------------------------------- legs (still)
def boot(M, q, col=BOOT, top=.24):
    M.hull([(q * .133 + a * w, y, z) for a in (-1, 1) for w, y, z in ((.1, -.1, 0), (.105, .13, 0), (.06, .21, 0), (.1, .12, .11), (.055, .185, .1), (.085, .05, .2), (.09, -.1, .18))], col)
    if top > .16: rings(M, [(.12, .083, .09, -.01, q * .13), (top, .1, .108, -.005, q * .128)], col, 5, .15, caps=False)
def trousers(M):
    for q in (-1, 1): boot(M, q); rings(M, [(.2, .092, .098, 0, q * .128), (.66, .125, .155, 0, q * .105)], '@3', 5, .2, caps=False)
def rolled(M):
    for q in (-1, 1): boot(M, q, '#7a5a3e', .09); rod(M, [(q * .13, 0, .08, .058), (q * .128, 0, .34, .07)], '@1'); rings(M, [(.3, .112, .118, 0, q * .128), (.38, .108, .115, 0, q * .126), (.66, .125, .155, 0, q * .105)], lambda i, j: '@3:1.15' if i < 1 else '@3', 5, .2, caps=False)
def skirt(M):
    n = 10; rings(M, [(.09, .35, .32), (.14, .335, .305), (.7, .215, .165)], lambda i, j: '@5' if i == 0 else '@3', n, .1, caps=False, wave=lambda a, i: .012 * math.cos(3 * a) if i < 2 else 0)
    for q in (-1, 1): boot(M, q, BOOT, .1)
def wide(M):
    """a skirt to the shins, boots under it, and an apron"""
    n = 10; rings(M, [(.2, .325, .3), (.7, .215, .165)], '@3', n, .1, caps=False, wave=lambda a, i: .016 * math.cos(4 * a) if i < 1 else 0)
    for q in (-1, 1): boot(M, q, BOOT, .22)
    M.loft([[(x * w, y + e, z) for x, e in ((-1, -.05), (0, 0), (1, -.05))] + [(x * w, y + e - .03, z) for x, e in ((1, -.05), (-1, -.05))] for z, w, y in ((.27, .2, .3), (.71, .13, .195))], CREAM)


# ---------------------------------------------------------------- tops (they breathe)
T = [(.58, .25, .19), (.97, .282, .208), (1.14, .14, .13)]
def belt(M, col=BOOT, z=.655): rings(M, [(z - .035, .26, .202), (z + .035, .262, .205)], col, 8, .3, caps=False)
def front(z, x=0): return .2 - max(0, z - .96) * .35 - max(0, abs(x) - .12) * .5
def strip(M, L, col, w, th=.022):
    """a band over the chest: (x, z) points"""
    M.loft([[(x + d, front(z, x) + e, z) for d, e in ((-w, th), (w, th), (w, -.02), (-w, -.02))] for x, z in L], col)
def shirt(M):   rings(M, T, '@2'); belt(M); [strip(M, [(q * .1, .69), (q * .11, .98), (q * .09, 1.09)], '@5', .022) for q in (-1, 1)]
def jersey(M):  rings(M, [(.6, .25, .19)] + [(z, .247 + .11 * max(0, z - .7), .192 + .05 * max(0, z - .7)) for z in (.69, .77, .85, .93)] + T[2:], lambda i, j: '@5' if i in (1, 3) else '@2'); rings(M, [(1.09, .165, .155), (1.17, .15, .14)], '@5', 7, .2, caps=False)
def jacket(M):
    rings(M, T, CREAM, 8, caps=False); n = 7; A = [.5 + (TAU - 1.0) * j / n for j in range(n + 1)]; R = [(.5, .295, .228), (.97, .3, .228), (1.15, .15, .14)]
    M.loft([[(rx * pw(math.sin(a), .75), ry * pw(math.cos(a), .75), z) for a in A] + [((rx - .025) * pw(math.sin(a), .75), (ry - .025) * pw(math.cos(a), .75), z) for a in A[::-1]] for z, rx, ry in R], '@2')
    [M.hull([(q * x, y, z) for x, z in ((.07, .92), (.17, 1.05), (.15, 1.15), (.08, 1.12)) for y in (.15, .235)], '@2:1.15') for q in (-1, 1)]
def smock(M):
    """long, belted, with a pocket"""
    rings(M, [(.44, .3, .235), (.65, .255, .198), (.97, .284, .21), (1.15, .14, .13)], '@2', 8, .25); belt(M, '@5'); M.hull([(x, y, z) for x in (.06, .19) for y, z in ((.18, .48), (.245, .48), (.17, .59), (.228, .59))], '@2:1.15')
def bodice(M): rings(M, [(.67, .22, .17), (.96, .258, .2), (1.14, .13, .12)], '@2', 8); rings(M, [(.675, .23, .18), (.74, .232, .182)], '@5', 8, .3, caps=False); strip(M, [(-.0, .75), (0, 1.02)], CREAM, .055)
def shawl(M):
    rings(M, [(.66, .22, .17), (.9, .235, .18)], '@2', 7, caps=False); n = 10; rings(M, [(.82, .325, .26), (1.02, .285, .225), (1.17, .14, .13)], '@5', n, .1, wave=lambda a, i: (-.1 * max(0, math.cos(a)) + .015 * math.cos(6 * a)) if i == 0 else 0); M.hull([(x, .25 + y, z) for x, y, z in ((-.03, 0, .82), (.03, 0, .82), (0, .02, .85), (.06, .0, .7), (-.07, 0, .72), (0, -.03, .8), (0, .01, .76))], '@5:1.2')
def oilskin(M): rings(M, [(.34, .335, .275), (.97, .305, .228), (1.15, .15, .14)], '@2', 8, .3); strip(M, [(.03, .42), (.03, .7), (.03, 1.04)], '@2:1.2', .045, .05); [M.hull([(.03 + a, front(z) + .02 + e, z + b) for a in (-.018, .018) for b in (-.018, .018) for e in (0, .045)], INK) for z in (.62, .9)]


# ---------------------------------------------------------------- arms: one side (+x), the other is its mirror. The hand has a thumb
def armto(el, h, thumb=(-.4, .8, .3), up='@2', lo='@2', r=.078, sh=(.285, 0, 1.03), grip=False):
    def f(M):
        s, e, h_ = Vector(sh), Vector(el), Vector(h); rod(M, [(*(s + Vector((-.045, 0, .05))), .07), (*(s + (e - s) * .25), r * 1.12), *([(*e, r)] if lo != up else [(*(e + (s - e).normalized() * .05), r), (*(e + (h_ - e).normalized() * .04), r * .98)])] + ([] if lo != up else [(*(e + (h_ - e) * .82), r * .95)]), up, 4)
        if lo != up: d = (h_ - e); rod(M, [(*(e - d * .02), r * 1.15), (*(e + d * .2), r * 1.1)], up + ':1.15', 4); rod(M, [(*(e + d * .15), r * .75), (*(e + d * .86), r * .68)], lo, 4)
        d = (h_ - e).normalized(); t = Vector(thumb).normalized(); w = d.cross(t).normalized(); g = lambda a, b, c: h_ + d * a + t * b + w * c
        if grip: M.hull([g(a, b, c) for a in (-.06, .05) for b in (-.06, .06) for c in (-.05, .05)] + [g(.07, 0, 0)], '@1')
        else: M.hull([g(-.055, b, c) for b in (-.045, .045) for c in (-.04, .04)] + [g(.03, b, c) for b, c in ((-.066, 0), (.066, 0), (0, .055), (0, -.055), (.045, .042), (-.045, .042), (.045, -.042), (-.045, -.042))] + [g(.095, b, c) for b in (-.03, .03) for c in (-.022, .022)], '@1')
        M.hull([g(-.045, .04, -.024), g(-.045, .04, .024), g(.03, .04, 0), g(.06, .1, 0)], '@1:.96')
    return f
ARMS = dict(down=[(.37, -.03, .82), (.375, .05, .6)], hip=[(.5, -.05, .84), (.29, .13, .7), (.2, .9, -.1)], carry=[(.38, .06, .8), (.2, .33, .8), (0, .1, 1)], fold=[(.37, .11, .86), (.03, .265, .87), (0, .2, 1)], wave=[(.5, .02, 1.12), (.56, .05, 1.42), (-1, .1, 0)], hold=[(.38, .1, .84), (.21, .33, .93), (-.3, .0, 1)], high=[(.44, .08, 1.0), (.26, .2, 1.2), (-.8, .2, 0)], brow=[(.46, .16, 1.13), (.2, .27, 1.46), (0, -.1, 1)], reach=[(.36, .16, .9), (.26, .42, .98), (-.6, 0, .8)])
def arm(k, bare):
    a = ARMS[k]; return armto(a[0], a[1], *(a[2:] or [(-.4, .9, 0)]), lo='@1' if bare else '@2', grip=k in ('hold', 'high', 'down') and False)


# ---------------------------------------------------------------- heads (they turn)
HA = (.36, 1.02, 1.62, 2.45)      # where a head has its corners: beside the nose, the cheekbone, the ear, behind
HR = ((1.105, .05, .11, .03, 1), (1.15, .118, .17, .1, 1), (1.222, .212, .192, .17, 1), (1.31, .197, .186, .195, 0), (1.41, .214, .192, .195, 0), (1.51, .145, .13, .14, 0))      # z, half width, front, back, how much the jaw does
def hring(r, jaw=1, chin=1):
    z, w, f, b, k = r; w *= (1 + (jaw - 1) * k) * (chin if z < 1.2 else 1); g = []
    for a in HA: e = .72 if a < 1.5 else .92; g.append((w * pw(math.sin(a), e), (f if a < 1.5 else b) * pw(math.cos(a), e), z + (max(0, 1.23 - z) * .6 if a > 1.5 else 0)))
    return g + [(-x, y, h) for x, y, h in g[::-1]]
SH = [1, 1]
def fy(x, z):
    """the front of a face at (x, z), on the facet"""
    for a, b in zip(HR, HR[1:]):
        if z <= b[0]: break
    t = max(0, min(1, (z - a[0]) / (b[0] - a[0]))); g = [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for p, q in zip(hring(a, *SH), hring(b, *SH))][:3]; x = min(abs(x), g[2][0])
    if x <= g[0][0]: return g[0][1]
    for (x0, y0), (x1, y1) in zip(g, g[1:]):
        if x <= x1: return y0 + (y1 - y0) * (x - x0) / max(1e-6, x1 - x0)
    return g[2][1]
def on(M, L, th, col): M.loft([[(x, fy(x, z) + e, z) for x, z in L] for e in (-.03, th)], col)
def oval(x, z, w, h): return [(x + w * a, z + h * b) for a, b in ((-.28, -.5), (.28, -.5), (.5, -.24), (.5, .24), (.28, .5), (-.28, .5), (-.5, .24), (-.5, -.24))]
def head(brow=0, nose=1.0, jaw=1.0, happy=False, chin=1.0):
    """round, with cheeks low, big eyes low and wide apart, a button for a nose"""
    def f(M):
        SH[:] = jaw, chin; M.loft([hring(q, jaw, chin) for q in HR], '@1')
        m = .034 if happy else .027; on(M, [(-m, 1.186), (-m * .5, 1.172), (m * .5, 1.172), (m, 1.186), (m * .5, 1.181), (-m * .5, 1.181)], .012, '#8a4438')
        w = .012 + .014 * nose; M.hull([(-w, .17, 1.245), (w, .17, 1.245), (0, .17, 1.245 + 2 * w), (0, .17, 1.235), (0, .188 + .02 * nose, 1.25)], '@1:1.12')
        for q in (-1, 1):
            M.hull([(q * x, y, z) for x, y, z in ((.18, .03, 1.33), (.18, .02, 1.25), (.18, -.04, 1.33), (.236, -.03, 1.28), (.24, -.03, 1.345))], '@1:.95')
            if happy: on(M, [(q * .092 + a, 1.29 + b) for a, b in ((-.038, -.008), (-.016, .012), (.016, .012), (.038, -.008), (.034, -.02), (.012, -.003), (-.012, -.003), (-.034, -.02))], .014, INK)
            else: on(M, oval(q * .094, 1.283, .074, .116), .012, INK); on(M, oval(q * .094, 1.276, .054, .08), .0145, IRIS); on(M, [(q * .094 + a, 1.283 + b) for a, b in ((-.013, -.024), (.013, -.024), (.013, .024), (-.013, .024))], .017, INK); on(M, [(q * .094 - .013 + a, 1.312 + b) for a, b in ((-.013, -.015), (.013, -.015), (.013, .015), (-.013, .015))], .0205, '#f7efe0')
            on(M, [(q * .122 + a, 1.203 + b) for a, b in ((-.022, 0), (0, -.012), (.022, 0), (0, .012))], .015, '#d2735c')
            if brow: on(M, [(q * .092 + a, 1.368 + b * (1.4 if brow > 1 else 1)) for a, b in ((-.034, -.009), (.034, -.009), (.03, .009), (-.03, .009))], .012, '@4')
    return f


# ---------------------------------------------------------------- what is on a head: hair, a hat, a beard
def back(M, lo=1.2, w=.215, d=.0): M.hull([(q * x, y, z) for q in (-1, 1) for x, y, z in ((w, .02, 1.47), (w, .02, 1.36), (w - .015, -.06, lo), (w - .06, -.21 - d, lo), (w - .05, -.225 - d, 1.4), (w - .03, -.18, 1.5))], '@4')
def lock(M, L, col='@4', c=(0, -.03, 1.36), th=.36):
    """one thick lock of hair along points (x, y, z, half width): four sides, a point at the end"""
    P = [Vector(p[:3]) for p in L]; R = []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = (p - Vector(c)).normalized(); a = d.cross(u).normalized(); b = a.cross(d); b = b if b.dot(u) > 0 else -b; w = L[i][3]; R.append([p + a * w, p + b * w * th * 1.5, p - a * w, p - b * w * th])
    M.loft(R, col)
def cap_(M, lo=1.24, hi=1.43, col='@4', n=9, w=.226, dome=1.6, y=-.012):
    """hair or cloth over a head, open in front of the face"""
    f = lambda a: max(0, min(1, (math.cos(a) + .12) / .5))
    rings(M, [(lo, w - .012, w - .02, y), (1.45, w, w - .01, y), (dome - .055, w * .86, w * .83, y), (dome, w * .4, w * .38, y)], col, n, 0, turn=0, wave=lambda a, i: (hi - lo) * f(a) if i == 0 else (.03 * f(a) if i == 1 else 0))
def crop(M): cap_(M); [lock(M, L) for L in ([(.07, .06, 1.57, .05), (-.05, .165, 1.49, .065), (-.17, .125, 1.38, .012)], [(.07, .05, 1.57, .05), (.13, .15, 1.48, .058), (.205, .07, 1.36, .012)])]
def tuft(M): cap_(M, 1.22); [lock(M, L) for L in ([(-.06, .06, 1.57, .05), (-.12, .155, 1.48, .055), (-.17, .14, 1.37, .01)], [(0, .07, 1.57, .05), (-.01, .185, 1.48, .055), (.03, .19, 1.375, .01)], [(.07, .05, 1.57, .05), (.12, .155, 1.48, .055), (.2, .08, 1.35, .01)], [(0, -.04, 1.57, .05), (.03, -.06, 1.67, .035), (.1, -.05, 1.71, .006)])]
def curls(M):
    S = Skin(.03, sym=False)
    for i in range(13): a = i * 2.4; u = .95 - i / 13 * 1.15; r = math.sqrt(max(0, 1 - u * u)); y = r * math.cos(a); S.ball(.17 * r * math.sin(a), -.03 + .15 * min(y, .75), 1.42 + .13 * u, .09)
    S.limb([(-.15, .1, 1.46, .075), (0, .14, 1.5, .08), (.15, .1, 1.46, .075)])
    S.ball(0, .24, 1.29, .17, .12, .12, k=.02, cut=True); S.put(M, 72, '@4', res=46)
def bun(M): crop(M); rings(M, [(1.575, .06, .06, -.07), (1.62, .1, .098, -.075), (1.69, .085, .083, -.08), (1.725, .03, .03, -.08)], '@4:1.1', 7, 0)
def long_(M): cap_(M, 1.2); [lock(M, L) for L in ([(.06, .06, 1.57, .05), (-.06, .165, 1.49, .065), (-.185, .11, 1.37, .03), (-.21, .09, 1.24, .01)], [(.06, .05, 1.57, .05), (.13, .15, 1.48, .058), (.205, .08, 1.36, .03), (.215, .08, 1.22, .01)], *[[(x, -.13, 1.36, .08), (x * 1.15, -.2, 1.2, .08), (x * 1.2, -.19, 1.04 - .03 * (x == 0), .015)] for x in (-.125, 0, .125)])]
def plaits(M): crop(M); [rod(M, [(q * .2, -.02, 1.27, .045), (q * .235, .05, 1.13, .062), (q * .21, .12, .98, .02)], '@4', 4) for q in (-1, 1)]; [M.hull([(q * .213 + a, .11 + b, 1.02 + c) for a in (-.03, .03) for b in (-.03, .03) for c in (-.012, .012)], '@5') for q in (-1, 1)]
def bald(M): rings(M, [(1.41, .202, .188), (1.5, .19, .176), (1.555, .12, .105)], '@1', 8, .34); M.hull([(q * x, y, z) for q in (-1, 1) for x, y, z in ((.215, .0, 1.4), (.22, -.03, 1.27), (.14, -.22, 1.24), (.15, -.23, 1.38), (.2, -.12, 1.42))], '@4'); [M.hull([(q * x, y, z) for x, y, z in ((.2, .03, 1.42), (.24, -.02, 1.4), (.24, -.08, 1.3), (.2, -.0, 1.25), (.2, -.1, 1.42))], '@4:1.1') for q in (-1, 1)]
def cap(M): back(M, 1.24); rings(M, [(1.44, .222, .212), (1.55, .26, .255, .01), (1.63, .18, .18, .0)], '@5', 8, .15); M.hull([(q * x, y, z) for q in (-1, 1) for x, y, z in ((.15, .17, 1.51), (.15, .17, 1.48), (.1, .315, 1.47), (.1, .31, 1.485))], '@5:.6')
def strawhat(M): back(M, 1.2); n = 9; rings(M, [(1.45, .41, .4), (1.52, .235, .225), (1.67, .175, .165)], STRAW, n, 0, wave=lambda a, i: .03 * math.cos(2 * a) if i < 1 else 0); rings(M, [(1.515, .243, .233), (1.565, .224, .214)], '@5', n, 0, caps=False)
def knit(M): back(M, 1.25); rings(M, [(1.43, .245, .235), (1.51, .242, .232), (1.51, .226, .216), (1.67, .11, .11, -.02)], lambda i, j: '@5:1.2' if i < 2 else '@5', 8, .1)
def scarf(M):
    cap_(M, 1.17, 1.44, '@5', w=.238, dome=1.62); [lock(M, [(q * .222, .03, 1.42, .05), (q * .222, .06, 1.27, .055), (q * .13, .15, 1.145, .05), (q * .02, .185, 1.11, .02)], '@5') for q in (-1, 1)]; [lock(M, [(q * .02, .13, 1.55, .04), (q * .1, .175, 1.455, .045), (q * .175, .12, 1.38, .012)]) for q in (-1, 1)]
    M.hull([(x, y, z) for x, y, z in ((-.02, .15, 1.13), (.02, .15, 1.13), (.07, .2, 1.03), (-.06, .2, 1.02), (0, .13, 1.06), (0, .2, 1.11))], '@5:1.15')
def bandana(M): back(M, 1.24); rings(M, [(1.43, .226, .214), (1.54, .215, .205), (1.62, .09, .09)], '@5', 8, .15); M.hull([(x, -.21 - y, z) for x, y, z in ((-.03, 0, 1.44), (.03, 0, 1.44), (.09, .06, 1.33), (.03, .07, 1.31), (-.07, .06, 1.34), (0, .03, 1.46))], '@5:.9')
def souwester(M): rings(M, [(1.41, .31, .34, -.09), (1.48, .235, .225), (1.65, .12, .12)], '@5', 9, 0, wave=lambda a, i: (.075 * max(0, math.cos(a)) - .05 * max(0, -math.cos(a))) if i < 1 else 0); back(M, 1.28, .21)
def hood(M):
    cap_(M, 1.1, 1.47, '@5', w=.256, dome=1.67, y=-.02); [lock(M, [(0, .19, 1.5, .05), (q * .13, .165, 1.47, .055), (q * .236, .08, 1.33, .055), (q * .19, .1, 1.17, .055), (q * .05, .17, 1.09, .04)], '@5:1.12', th=.5) for q in (-1, 1)]; lock(M, [(-.1, .1, 1.5, .04), (.02, .17, 1.45, .05), (.11, .16, 1.38, .01)])
def beard(M): S = Skin(.02); S.limb([(.175, .04, 1.3, .035), (.155, .09, 1.19, .055), (.07, .15, 1.14, .065), (0, .15, 1.12, .065)]); S.limb([(.0, .18, 1.21, .026), (.08, .165, 1.195, .022)]); S.put(M, 36, '@4', res=40)
def longbeard(M): S = Skin(.02); S.limb([(.175, .04, 1.3, .035), (.14, .1, 1.17, .062), (.07, .17, 1.05, .07), (0, .19, .93, .02)]); S.limb([(0, .16, 1.13, .08), (0, .19, 1.0, .06)]); S.limb([(.0, .185, 1.21, .028), (.085, .17, 1.19, .022)]); S.put(M, 44, '@4', res=40)
def tache(M): [M.hull([(q * x, y, z) for x, y, z in ((0, .16, 1.22), (0, .215, 1.215), (0, .19, 1.19), (.07, .19, 1.21), (.12, .15, 1.17), (.06, .2, 1.185), (.06, .15, 1.19))], '@4') for q in (-1, 1)]


# ---------------------------------------------------------------- a job in their hands
def fishA(M, x, y, z, rz=0, c='#8fb0bd', s=1):
    with M.at(x, y, z, rz=rz, s=s): M.hull([(a, b, h) for a, b, h in ((-.15, 0, 0), (-.06, .035, .0), (-.06, -.035, .0), (0, 0, .045), (.08, .03, 0), (.08, -.03, 0), (0, 0, -.03), (.13, 0, .005))], c); M.hull([(a, b, h) for a, b, h in ((-.13, 0, 0), (-.2, .0, .045), (-.2, .0, -.04), (-.2, .015, 0))], c, .85)
def basket(M):
    rings(M, [(.72, .17, .13, .42), (.87, .23, .175, .42), (.87, .195, .145, .42), (.83, .19, .14, .42)], lambda i, j: STRAW if i % 2 else '#c49a4c', 7, .1); [M.chunk(x, .42 + y, .88, .062, .062, .055, c, n=7, sq=.9) for x, y, c in ((-.1, .02, '#b8452f'), (.02, -.05, '#c9803a'), (.1, .03, '#7f9a4c'), (0, .07, '#b8452f'))]
def fishbasket(M):
    rings(M, [(.72, .2, .11, .42), (.86, .235, .15, .42), (.86, .2, .12, .42), (.82, .2, .12, .42)], '#a5814e', 8, .3); [fishA(M, x, .42 + y, .88 + h, rz, c) for x, y, h, rz, c in ((-.02, .03, 0, .2, '#8fb0bd'), (.03, -.05, .03, 2.9, '#a9c0c4'))]
def crate(M):
    M.at
    with M.at(0, .43, .87): M.box(.42, .3, .28, WOOD, plane=.02); [M.at and None for _ in ()]
    for z in (.77, .96):
        with M.at(0, .43, z): M.box(.45, .33, .05, WOOD, .8, plane=0)
def bread(M): rings(M, [(.76, .19, .12, .41), (.84, .22, .15, .41)], '#b98a4c', 8, .3); [M.hull([(x + a * .05, .41 + b * .13, .87 + c * .045) for a, b, c in ((-1, 0, 0), (1, 0, 0), (0, 1, 0), (0, -1, 0), (0, .5, 1), (0, -.5, 1), (.7, .6, 0), (-.7, -.6, 0), (.7, -.6, 0), (-.7, .6, 0))], c) for x, c in ((-.12, '#c98f4c'), (0, '#d9a25c'), (.12, '#c08040'))]
def sack(M): S = Skin(.04, sym=False); S.ball(.0, .42, .9, .19, .15, .15); S.limb([(.12, .42, 1.0, .06), (.2, .42, 1.06, .03)]); S.put(M, 56, '#c2ad86', res=36)
def bucket(M): x, y = .375, .09; rings(M, [(.24, .085, .085, y, x), (.44, .115, .115, y, x), (.44, .095, .095, y, x), (.41, .09, .09, y, x)], lambda i, j: '#6f93a6' if i == 2 else '#8a6a48', 6, 0); rings(M, [(.38, .114, .114, y, x), (.41, .117, .117, y, x)], '#4a4e55', 6, 0, caps=False); M.beam([(x - .1, y, .43), (x - .07, y, .54), (x, y, .57), (x + .07, y, .54), (x + .1, y, .43)], .01, '#4a4e55', n=3)
def catch(M): x = .36; [fishA(M, x + a, .1 + b, .42, 0, c) for a, b, c in ()]; [M.hull([(x + a + u, .1 + v, h) for u, v, h in ((0, 0, .64), (.03, 0, .52), (-.03, 0, .5), (0, .025, .45), (0, -.025, .45), (.012, 0, .34), (.045, 0, .27), (-.04, 0, .27))], c) for a, c in ((-.035, '#8fb0bd'), (.05, '#a9c0c4'))]
def broom(M): M.beam([(.12, .4, 1.38), (.16, .37, .3)], .02, WOOD, n=5); M.hull([(.16 + a, .37 + b, h) for a, b, h in ((-.03, -.03, .34), (.03, -.03, .34), (.03, .03, .34), (-.03, .03, .34), (-.13, -.05, .01), (.13, -.05, .01), (.13, .05, .01), (-.13, .05, .01))], STRAW)
def oar(M): M.beam([(.17, .3, .02), (.21, .31, 1.62)], .022, WOOD, n=5); M.hull([(.21 + a, .31 + b, h) for a, b, h in ((-.03, 0, 1.55), (.03, 0, 1.55), (-.075, .0, 1.72), (.075, .0, 1.72), (-.065, 0, 2.02), (.065, 0, 2.02), (0, .02, 1.75), (0, -.02, 1.75))], '@5')
def rodline(M): M.beam([(.24, .1, .75), (.23, .45, 1.05), (.2, 1.0, 1.7), (.18, 1.35, 1.95)], .016, WOOD, n=4, end=.006); M.beam([(.18, 1.35, 1.95), (.17, 1.4, .9)], .004, CREAM, n=3); fishA(M, .17, 1.4, .88, .5, '#8fb0bd', .8)
def net(M): S = Skin(.03, sym=False); S.limb([(-.18, .4, .84, .07), (0, .44, .8, .09), (.18, .4, .84, .07)]); S.limb([(-.08, .45, .78, .06), (-.12, .46, .6, .05), (-.05, .45, .46, .02)]); S.limb([(.08, .45, .78, .06), (.1, .46, .56, .05), (.13, .45, .4, .02)]); S.put(M, 56, '#5f7f78', res=44); [M.chunk(x, .5, z, .035, .035, .035, '#c9803a', n=8, sq=1) for x, z in ((-.12, .7), (.03, .82), (.12, .62))]
def rope(M): [rings(M, [(z, r + .01, r * .7 + .01, .42), (z + .055, r, r * .7, .42)], c, 7, 0) for z, r, c in ((.76, .15, '#c8ad78'), (.81, .16, '#b89a64'), (.86, .14, '#c8ad78'))]
def hammer(M): M.beam([(.375, -.04, .575), (.375, .28, .6)], .018, WOOD, n=5); M.hull([(.375 + a, .27 + b, .605 + c) for a in (-.035, .035) for b in (-.03, .03) for c in (-.075, .075)], '#4a4e55')
def lantern(M): x, y = .375, .09; M.beam([(x - .05, y, .47), (x, y, .56), (x + .05, y, .47)], .009, INK, n=3); rings(M, [(.3, .07, .07, y, x), (.33, .07, .07, y, x), (.33, .05, .05, y, x), (.44, .05, .05, y, x), (.44, .075, .075, y, x), (.49, .03, .03, y, x)], lambda i, j: '#f3d27a' if i == 2 else INK, 6, 0)
def catarm(M):
    S = Skin(.03, sym=False); S.limb([(-.12, .36, .9, .1), (.08, .38, .92, .095)]); S.ball(.15, .42, 1.02, .085, .08, .075); S.limb([(-.2, .36, .86, .035), (-.25, .4, .72, .03), (-.2, .43, .62, .012)]); S.put(M, 70, '#c9803a', res=44); [M.hull([(.15 + q * .05 + a, .42 + b, z) for a, b, z in ((-.028, 0, 1.075), (.028, 0, 1.075), (0, .02, 1.075), (0, 0, 1.135))], '#c9803a') for q in (-1, 1)]; [M.box_at(.15 + q * .032, .493, 1.035, .014, .02) for q in (-1, 1)]
def box_at(M, x, y, z, w, h): M.loft([[(x + a, yy, z + b) for a, b in ((-w, -h), (w, -h), (w, h), (-w, h))] for yy in (y - .02, y + .006)], INK)
Model.box_at = box_at
def baby(M): S = Skin(.03, sym=False); S.limb([(-.14, .33, .9, .07), (.06, .34, .95, .09)]); S.put(M, 40, CREAM, res=36); M.chunk(.12, .35, 1.02, .08, .08, .08, '@1', n=12, sq=.9); [M.box_at(.12 + q * .03, .432, 1.025, .009, .013) for q in (-1, 1)]
def book(M): [M.hull([(q * x, y, z) for x, y, z in ((0, .36, .86), (0, .42, .98), (.13, .34, .88), (.13, .4, 1.0), (0, .37, .85), (.13, .35, .87))], c) for q, c in ((-1, '@5'), (1, '@5'))]; M.hull([(x, y, z) for x, y, z in ((-.12, .335, .895), (.12, .335, .895), (.12, .39, .995), (-.12, .39, .995), (0, .345, .875), (0, .4, .975))], '#f1e8d2')
def neckerchief(M): rings(M, [(1.08, .17, .155), (1.15, .165, .15)], '@5', 8, .1); M.hull([(x, y, z) for x, y, z in ((-.09, .14, 1.1), (.09, .14, 1.1), (0, .215, 1.09), (0, .235, .95), (.02, .19, .96), (0, .1, 1.05))], '@5:1.1')
def satchel(M): strip(M, [(-.19, 1.06), (0, .86), (.2, .68)], '#7a5236', .02, .03); M.hull([(.25 + a, b, z) for a in (-.0, .09) for b in (-.09, .1) for z in (.48, .66)], '#8a5e3e'); M.hull([(.25 + a, b, z) for a in (.02, .1) for b in (-.095, .105) for z in (.58, .67)], '#7a5236')
def longapron(M): M.loft([[(x * w, y + e, z) for x, e in ((-1, -.05), (0, 0), (1, -.05))] + [(x * w, y + e - .03, z) for x, e in ((1, -.05), (-1, -.05))] for z, w, y in ((.36, .19, .225), (.64, .19, .222), (.68, .15, .225), (.98, .12, .222))], '@5')


P = dict(legs_t=trousers, legs_r=rolled, legs_s=skirt, legs_w=wide, top_shirt=shirt, top_jersey=jersey, top_jacket=jacket, top_smock=smock, top_bodice=bodice, top_shawl=shawl, top_oil=oilskin, head_a=head(1), head_b=head(0, .5, .95, chin=.85), head_d=head(1, .6, 1.03, True, 1.1), head_c=head(2, 1.7, 1.05, chin=1.5), hair_crop=crop, hair_tuft=tuft, hair_curls=curls, hair_bun=bun, hair_long=long_, hair_plaits=plaits, hair_bald=bald, hat_cap=cap, hat_straw=strawhat, hat_knit=knit, hat_scarf=scarf, hat_bandana=bandana, hat_oil=souwester, hat_hood=hood, beard_short=beard, beard_long=longbeard, beard_tache=tache, job_basket=basket, job_fish=fishbasket, job_crate=crate, job_bread=bread, job_sack=sack, job_net=net, job_rope=rope, job_cat=catarm, job_baby=baby, job_book=book, job_bucket=bucket, job_catch=catch, job_hammer=hammer, job_lantern=lantern, job_broom=broom, job_oar=oar, job_rod=rodline, on_kerchief=neckerchief, on_satchel=satchel, on_apron=longapron)
for k in ARMS: P['arm_' + k] = arm(k, False); P['bare_' + k] = arm(k, True)
MODELS = {'folk ' + k.replace('_', ' '): ('crowd', F(f), 0) for k, f in P.items()}
LEVELS = {k: None for k in MODELS}
