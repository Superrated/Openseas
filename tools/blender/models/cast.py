"""Stage 6, people: the people of the story. Their faces, colours and what you know them by are as they were (js/people/cast.js); the clothes got weight, the hands fingers, the hair flows."""
from figure import *

K = 'hl tl ws wh d hs k nk skin hair'.split()
CAST = {n: dict(zip(K, v)) for n, v in dict(
    pip=(.235, .225, .78, .82, .84, 1.56, .9, .03, '#f3c39d', '#6d4630'), pipgrown=(0.27, 0.29, 0.86, 0.9, 0.92, 1.45, 1.15, 0.025, '#efbd96', '#6d4630'), mother=(0.27, 0.29, 0.84, 0.92, 0.92, 1.45, 1.15, 0.03, '#f1c7a6', '#54402f'), vane=(0.31, 0.31, 0.82, 0.92, 0.92, 1.42, 1.18, 0.03, '#eec6a8', '#b9b4ab'),
    witch=(0.42, 0.38, 0.96, 1.1, 1.04, 1.5, 1.45, 0.05, '#8fa39a', '#2a2f33'), bertel=(0.2, 0.31, 1.1, 1.2, 1.2, 1.5, 1.18, 0.06, '#ebb091', '#d9d3c6'), maud=(0.2, 0.28, 1.0, 1.14, 1.12, 1.5, 1.1, 0.045, '#eebf9c', '#98928a'), ottilie=(0.28, 0.29, 0.86, 0.88, 0.92, 1.45, 1.17, 0.03, '#dca67e', '#8f4c31'),
    fergus=(0.24, 0.31, 1.06, 1.02, 1.06, 1.48, 1.2, 0.06, '#eeb596', '#a5583a'), yiannis=(0.24, 0.31, 1.1, 1.02, 1.06, 1.46, 1.18, 0.06, '#bd845e', '#332c29'), nell=(0.19, 0.27, 0.98, 1.06, 1.06, 1.5, 1.02, 0.04, '#efcaac', '#d8d3ca'), sigrun=(0.25, 0.31, 1.08, 1.08, 1.1, 1.45, 1.18, 0.035, '#f2c7a8', '#c9a659'),
    mapmaker=(0.22, 0.29, 0.96, 1, 1.02, 1.5, 1.13, 0.035, '#dfa884', '#cfcabf')).items()}
C = C_
HD = {'head': 1}
def discs(F, x, z, r, f, th, col, n=8, tilt=(0, 0)): F.plate([(x + r * math.cos(TAU * j / n), z + r * math.sin(TAU * j / n)) for j in range(n)], lambda a, b: f(x, z) - (a - x) * tilt[0] - (b - z) * tilt[1], th, col, .1)
def tube(F, Q, R, col, n=6):
    from small_lives import _pipe
    F.loft([[p + (u * math.cos(TAU * j / n) + v * math.sin(TAU * j / n)) * r for j in range(n)] for p, u, v, r in _pipe(Q, R)], col)
def lathe(F, R, col, n=14, box=.1, wave=None, **o): F.loft([[(x + rx * pw(math.sin(TAU * j / n), 1 - box), y + ry * pw(math.cos(TAU * j / n), 1 - box), z + (wave(TAU * j / n, i) if wave else 0)) for j in range(n)] for i, (z, rx, ry, y, x) in enumerate([(*r, 0, 0)[:5] for r in R])], col, **o)


# ------------------------------------------------------------------ Pip, three times
def pip(sea=False):
    """eight, barefoot, in a smock cut from an old sail; two plaits that stick out, a gap in her teeth, a pencil behind her ear"""
    def f():
        F = Fig(CAST['pip'], 11); sk = F.Q['skin']; H = F.Q['hair']; F.legs(bare=sk); F.shirt(C['white'], C['stripe'])
        R = [(.262, .29, .268, .002), (.296, .278, .256, .002), (.38, .235, .214), (.5, .182, .162), (.64, .16, .138), (.74, .142, .12), (.784, .098, .09)]
        z = F.cloth(R, '#f3ead6', '#d2c4a8', fold=(7, .06, .3), n=21, band=C['stripe'], bandh=1, dip=.004, th=.022)
        F.arms(C['white'], stripe=C['stripe'], w=1.0, hw=.98)
        with F.on(F.wCloth):   # a big pocket with whatever she found today: a carrot top, a string, a feather
            g = lambda x, h: z(x, h) + .004
            F.plate([(-.076, .385), (.076, .385), (.086, .41), (.08, .475), (-.08, .475), (-.086, .41)], g, .022, '#e6dac0', .08); F.box_(0, .473, .172, .03, g, .032, C['stripe'], .06)
            F.hull([(.035 + x, z(0, .47) + y, h) for x, y, h in ((-.014, 0, .46), (.014, 0, .46), (-.012, .024, .46), (.012, .024, .46), (-.01, .004, .53), (.012, .004, .535), (0, .02, .53))], '#e58a3a'); F.hull([(-.035 + x, z(0, .47) + y, h) for x, y, h in ((-.01, .004, .46), (.01, .004, .46), (0, .018, .46), (-.024, .006, .54), (-.004, .01, .565), (.006, .004, .52))], '#8fb0bd')
        with F.on(F.wT):       # the wren
            w = lambda x, h: z(x, h) + .003; o = lambda x, h: (x * 1.12, .598 + (h - .6) * 1.12)
            F.plate([o(*q) for q in ((-.055, .604), (-.034, .57), (.012, .556), (.052, .576), (.062, .612), (.04, .636), (0, .628))], w, .014, '#d06a3e'); F.plate([o(*q) for q in ((-.03, .606), (-.05, .59), (-.098, .652), (-.078, .668))], w, .016, '#a44c2a'); F.plate([o(*q) for q in ((.026, .622), (.03, .648), (.052, .664), (.078, .656), (.088, .63), (.066, .606))], w, .016, '#d06a3e'); F.plate([o(*q) for q in ((.082, .648), (.114, .636), (.084, .626))], w, .015, C['gold']); F.plate([o(*q) for q in ((-.026, .612), (.02, .614), (.034, .592), (.0, .578), (-.026, .59))], w, .02, '#a44c2a'); F.plate([o(*q) for q in ((.03, .6), (.05, .594), (.044, .576), (.012, .566), (.006, .578))], w, .0175, '#f0d9b0'); F.box_(o(.066, .64)[0], o(.066, .64)[1], .012, .012, w, .02, C['ink'])
        F.kerchief(C['red'], C['redD'], 1.12, .655)
        F.face(jaw=1.0, chin=.92, cheek=1.35, nose=.58, my=.9, mw=.033, ew=.0272, eh=.0535, freckles='#d08a5e', mend=.005, lidc='#7fd0e0' if sea else None, iris=None if sea else '#9a642e', gap=True, browt=.022, brow='#7d4f33')
        F.hair(lo=.945, big=1.03, side=.004, top=1.085, locks=[
            [(-.07, .075, 1.225, .034), (-.128, .128, 1.15, .044), (-.152, .13, 1.075, .036), (-.15, .125, 1.02, .008)], [(-.04, .08, 1.235, .034), (-.066, .158, 1.15, .044), (-.078, .172, 1.08, .034), (-.07, .17, 1.03, .006)],
            [(0, .085, 1.24, .032), (.004, .168, 1.155, .042), (.0, .182, 1.085, .032), (.014, .178, 1.036, .006)], [(.04, .08, 1.235, .034), (.07, .158, 1.15, .044), (.078, .172, 1.08, .034), (.09, .166, 1.032, .006)], [(.07, .075, 1.225, .034), (.13, .126, 1.15, .044), (.153, .128, 1.075, .036), (.156, .12, 1.022, .008)],
            [(-.165, .05, 1.08, .03), (-.176, .066, 1.0, .03), (-.168, .072, .94, .007)], [(.165, .05, 1.08, .03), (.176, .066, 1.0, .03), (.168, .072, .94, .007)],
            [(-.02, -.02, 1.235, .026), (-.01, -.035, 1.285, .02), (.03, -.04, 1.318, .004)], [(.015, -.01, 1.235, .022), (.045, -.015, 1.275, .016), (.085, -.01, 1.29, .004)]])
        with F.on(HD, 'head'):
            for q in (-1, 1):      # the plaits: three fat beads, a red ribbon, a brush at the end
                F.ball((q * .188, -.03, 1.008), (.03, .036, .036), C['red'], n=8, k=4)
                for k, (x, y, h, r_) in enumerate(((.226, -.03, .985, .046), (.266, -.024, .945, .048), (.293, -.018, .892, .043))): F.ball((q * x, y, h), (r_ * 1.05, r_ * .95, r_ * .86), H, (0, q * (.5 + .35 * k) * (1 if k % 2 else -1), 0), 8, 5)
                F.ball((q * .3, -.014, .852), (.026, .026, .015), C['red'], n=7, k=3); F.clump([(q * .3, -.014, .855, .02), (q * .31, -.01, .82, .03), (q * .318, -.004, .775, .004)], H, th=.8, c=(q * .3, -.3, .83))
                for a in (-1, 1): F.hull([(q * (.3 + a * x * .8), -.014 + y, .852 + h) for x, y, h in ((.008, .016, 0), (.05, .02, .022), (.05, .02, -.02), (.05, .004, .0), (.008, .03, 0))], C['red'])
            F.beam([(.176, .0, .955), (.182, .1, 1.045)], .0115, C['gold'], n=6); F.beam([(.182, .1, 1.045), (.1826, .114, 1.058)], .011, '#e9d3a6', n=6, end=.002); F.beam([(.1755, -.008, .948), (.176, .0, .955)], .012, C['red'], n=6)
        return F.done('pipsea' if sea else 'pip', **(dict(shade=0) if sea else {}))
    return f


def oilskin(F, R, w, **o):
    """papa's coat"""
    z = F.cloth(R, C['coat'], C['lining'], open=.064, edge=C['coatD'], fold=(5, .02, .8), n=16, th=.02)
    F.W = F.wCloth; Z = [R[0][0] - .012, .43, .55, .66, .752]; F.edges(z, .058, Z, .036, C['coatL']); F.pockets(z, R[0][0] + .07, '#e6b346', C['coatL']); F.lapels(C['coatL']); F.collar(C['coatL']); F.buttons(z, [(-.083, .692), (.083, .692), (-.083, .583), (.083, .583)], C['button'], .031); return z


def pipgrown():
    """papa's coat, papa's stripes, and the red neckerchief from when she was eight"""
    F = Fig(CAST['pipgrown'], 12); H = F.Q['hair']; F.legs(trousers=C['navy'], roll=C['navyL'], boot=C['boot'], sole=C['bootD']); F.shirt(C['white'], C['stripe'], C['navy'])
    oilskin(F, [(.27, .228, .188), (.43, .206, .17), (.55, .19, .156), (.66, .184, .147), (.752, .165, .13), (.8, .112, .1, -.004)], 1); F.arms(C['coat'], cuff=C['coatL'], w=.95, hw=.93); F.kerchief(C['red'], C['redD'], 1.02, .672)
    F.face(jaw=.94, chin=.94, cheek=.75, nose=.75, lash=1, iris='#96602c', freckles='#c98a62', mw=.034, my=.893, mend=.006)
    F.hair(400, lo=.9, back=1.05, locks=[[(.05, .09, 1.18, .046), (-.02, .15, 1.13, .044), (-.1, .152, 1.06, .036), (-.146, .11, .98, .016)], [(.05, .09, 1.18, .046), (.1, .14, 1.12, .042), (.148, .115, 1.04, .034), (.162, .08, .955, .012)], [(.04, .1, 1.18, .04), (.03, .16, 1.12, .034), (-.03, .166, 1.065, .012)], [(.0, -.02, 1.21, .03), (.012, -.03, 1.262, .02), (.05, -.04, 1.285, .006)], [(-.1, -.1, .98, .07), (-.13, -.06, .93, .05)]])
    F.braid([(-.13 - .012 * min(3, i) + .006 * max(0, i - 3), -.045 + min(4, i) * .049, .905 - i * .046) for i in range(6)], .052, .036, H, None, '#c8432f'); return F.done('pipgrown')


def dress(F, R, col, dark, **o): return F.cloth(R, col, dark, **o)


def mother():
    """before the grey coat. She was baking when somebody called her; the kerchief will be Pip's"""
    F = Fig(CAST['mother'], 13); H = F.Q['hair']; W = '#efe7da'; F.legs(boot='#6a4a38', trousers='#4d6f92'); F.shirt(W)
    R = [(.13, .275, .255), (.17, .264, .243), (.28, .228, .208), (.42, .186, .164), (.49, .166, .144), (.6, .178, .15), (.72, .161, .13), (.778, .112, .098)]
    z = F.cloth(R, '#5d86ac', '#486c8e', fold=(9, .06, .2), n=27, band=W, bandh=1); F.belt(R, .478, .046, '#486c8e')
    AR = lambda x, h: z(x, h) + .012      # an apron with flour on it, tied in a bow behind
    with F.on(F.wCloth):
        F.loft([[(x * w, AR(x * w, h) + e, h) for x in (-1, -.55, 0, .55, 1)] + [(x * w, AR(x * w, h) + e - .02, h) for x in (1, .55, 0, -.55, -1)] for h, w, e in ((.21, .15, .014), (.3, .14, .012), (.4, .122, .008), (.47, .1, .004), (.5, .09, .004))], W); F.box_(.0, .35, .13, .075, lambda x, h: AR(x, h) + .008, .014, '#e2d8c4'); F.box_(.0, .388, .14, .02, lambda x, h: AR(x, h) + .008, .02, '#d8ccb6')
        g = lambda x, h: z(x, h) + .001      # a floury hand, wiped on her skirt
        F.plate([(.176, .3), (.205, .298), (.212, .325), (.2, .338), (.178, .336)], g, .005, '#e9edf0', .1); [F.plate([(a, .334), (a + .008, .334), (a + .009 + t, .334 + l), (a + .001 + t, .336 + l)], g, .005, '#e9edf0', .1) for a, l, t in ((.176, .024, -.003), (.186, .03, 0), (.196, .024, .003))]; F.plate([(.178, .312), (.18, .32), (.163, .333), (.159, .327)], g, .005, '#e9edf0', .1)
    F.belt(R, .492, .034, W)
    with F.on(F.wCloth):
        for q in (-1, 1): F.hull([(q * a, -.155 - b, h) for a, b, h in ((0, 0, .5), (0, .02, .485), (.05, .02, .53), (.085, .015, .52), (.08, .02, .475), (.045, .035, .5))], W); F.hull([(q * a, b, h) for a, b, h in ((.005, -.155, .49), (.03, -.16, .485), (.045, -.2, .34), (.085, -.195, .345), (.05, -.185, .33))], W)
    F.collar(W, .6, .836, .95); F.lapels(W)
    F.arms(W, short=.58, w=.96, hw=.92, tip='#fbf7ee')     # (flour on her hands)
    F.face(jaw=.93, chin=.88, cheek=.9, nose=.8, lash=1, iris='#96602c', mw=.036, mend=.007, lip='#a04a3c'); zf = lambda x, h: .14
    with F.on(HD, 'head'): discs(F, .098, .938, .017, F.front([(.87, .134, .132, .004), (.95, .147, .145)], .24), .004, '#fbf7ee', 7)
    F.hair(470, lo=.86, back=1.1, locks=[[(.03, .1, 1.18, .046), (-.06, .148, 1.12, .042), (-.125, .13, 1.04, .034), (-.152, .09, .95, .018)], [(.04, .1, 1.18, .046), (.11, .135, 1.11, .042), (.15, .1, 1.03, .032), (.158, .07, .93, .012)], [(-.13, .05, .98, .034), (-.16, .06, .88, .026), (-.142, .08, .8, .007)], [(.05, .13, 1.15, .022), (.062, .176, 1.09, .014), (.036, .182, 1.03, .004)]])
    with F.on(F.wTail, 'head'):      # down her back, and it came loose
        for x, h, w in ((-.12, .72, .05), (-.062, .665, .056), (0, .69, .056), (.064, .65, .056), (.124, .71, .05)): F.clump([(x * .8, -.13, 1.03, w), (x * 1.05, -.178, .92, w * 1.15), (x * 1.12, -.182, .81, w), (x * 1.3, -.165, h, .008)], H, th=.42, c=(0, .1, .9), m=6)
        F.clump([(-.15, .02, .99, .03), (-.182, .035, .9, .03), (-.176, .05, .8, .024), (-.196, .06, .73, .005)], H)
    with F.on(HD, 'head'):     # the red kerchief, folded to a band over her hair, the bow on top
        n = 14; L = []
        for j in range(n + 1):
            a = -1.72 + 3.44 * j / n; e = Vector((math.sin(a), 0, math.cos(a))); m_ = Vector((0, .0 - .03 * abs(math.sin(a)) ** 2, 1.055)); L.append([m_ + e * rr * (1, .98)[abs(j - 7) > 5] + Vector((0, y, 0)) for rr, y in ((.186, -.036), (.21, -.03), (.216, 0), (.21, .03), (.186, .036))])
        F.loft(L, lambda i, j: C['redD'] if j in (1,) else C['red']); F.ball((0, .01, 1.283), (.034, .034, .03), C['redD'], n=8, k=4)
        for q in (-1, 1):
            F.hull([(q * a, .01 + b, h) for a, b, h in ((.014, -.02, 1.275), (.014, .02, 1.275), (.07, -.034, 1.35), (.075, .034, 1.35), (.12, -.026, 1.335), (.12, .026, 1.335), (.115, -.022, 1.285), (.115, .022, 1.285), (.02, 0, 1.3))], C['red']); F.hull([(q * a, .03 + b, h) for a, b, h in ((.006, 0, 1.275), (.01, .015, 1.27), (.075, .03, 1.225), (.04, .038, 1.212), (.055, .028, 1.24), (.03, .02, 1.268))], C['red'])
    return F.done('mother')


def vane():
    """grey, tall, buttoned to the chin; gold where the rules ask for gold; and a sword she would rather not"""
    F = Fig(CAST['vane'], 14); G, GD_, GL, NV, H = '#7f8791', '#5f6771', '#969ea8', '#2b3444', F.Q['hair']; au = C['gold']
    F.legs(trousers='#e6e0d4', boot='#262a31', top=.29, cuff='#3a3f49', sole='#1b1d22'); F.shirt('#efe9de')
    R = [(.13, .305, .272, -.012), (.17, .292, .258, -.011), (.27, .258, .222, -.008), (.42, .206, .172, -.002), (.5, .164, .14), (.62, .186, .16, .006), (.69, .186, .157, .006), (.755, .16, .128), (.8, .108, .098)]
    z = F.cloth(R, G, NV, open=lambda h: .02 + (.44 - h) * .42 if h < .44 else .008, edge=NV, fold=(7, .045, .5), n=26, th=.022, dip=.02)
    with F.on(F.wT): F.loft([[(x, z(x, h) + e, h) for x in xs for e in (.02,)] + [(x, z(x, h) - .004, h) for x in xs[::-1]] for h, xs in ((.455, (-.014, .035, .084)), (.54, (-.014, .045, .1)), (.62, (-.014, .05, .113)), (.69, (-.014, .05, .118)), (.745, (-.014, .05, .116)), (.765, (-.014, .04, .09)))], GL)
    F.buttons(lambda x, h: z(x, h) + (.02 if x > 0 else .002), [(x, h) for h in (.555, .632, .71) for x in (-.072, .068)], au, .034); F.belt(R, .49, .046, NV)
    with F.on(F.wT): F.box_(.02, .49, .056, .056, lambda x, h: z(x, h) + .016, .016, au, .12); F.box_(.02, .49, .026, .026, lambda x, h: z(x, h) + .03, .005, NV, .05)
    with F.on({'torso': 1}): lathe(F, [(.755, .135, .118, .002), (.79, .13, .118, .004), (.832, .138, .122), (.832, .12, .105)], NV, 14, .14, caps=False); lathe(F, [(.824, .14, .124), (.829, .146, .13), (.843, .146, .13), (.847, .137, .121)], au, 14, .14, caps=False); F.plate([(-.05, .795), (.05, .795), (.062, .75), (0, .705), (-.062, .75)], lambda x, h: .15, .022, '#f4efe6', .1)
    F.arms(G, cuff=NV, w=.84, hand='#f1ede4', hw=.86, cufftop=.492)
    for q in (-1, 1):
        i = '1' if q > 0 else '0'; W = {'torso': .6, 'arm' + i: .4}
        with F.on({'elbow' + i: 1}): F.loft([[(X(q, .49) + r * math.cos(TAU * (j + .5) / 10), .003 + r * 1.04 * math.sin(TAU * (j + .5) / 10), h) for j in range(10)] for r, h in ((.056, .484), (.066, .488), (.066, .503), (.056, .506))], au)
        with F.on(W):
            F.hull([(q * x, y, h) for x, h, ys in ((.105, .81, .05), (.13, .822, .058), (.2, .806, .07), (.235, .786, .062), (.23, .772, .06), (.12, .78, .055)) for y in (-ys, ys)], au, plane=.02)
            for t in range(7): a = (t - 3) / 3 * 1.35; F.beam([(q * (.176 + math.cos(a) * .058), math.sin(a) * .07, .784), (q * (.182 + math.cos(a) * .064), math.sin(a) * .076, .72)], .0125, '#d9a53a', n=5, end=.0145)
    with F.on({'hips': 1}):   # the sword, on her left
        x = -.235; q = lambda t, y=0: Vector((x - .03 * t * .2, .1 - .3 * t + y, .5 - .4 * t)); F.beam([q(0), q(.5), q(1.05)], .021, '#23262d', n=6, end=.015); F.beam([q(.0), q(.08)], .026, au, n=6); F.beam([q(.98), q(1.08)], .019, au, n=6, end=.012); F.beam([q(-.03), q(-.27)], .0155, '#5a4632', n=6); F.chunk(*q(-.3), .023, .023, .023, au, n=10); F.beam([q(-.03) + Vector((0, -.05, -.02)), q(-.03) + Vector((0, .055, .04))], .0125, au, n=5); tube(F, [q(-.03) + Vector((0, .055, .04)), q(-.12) + Vector((0, .066, .045)), q(-.24) + Vector((0, .034, .02)), q(-.28)], (.009,) * 4, au, 5)
        F.beam([(-.17, .03, .5), x and (x, .06, .47)], .012, NV, n=4)
    F.face(iris='#5f93b8', jaw=.86, chin=.8, cheek=.45, nose=.55, tired=True, ew=.029, eh=.056, ey=.984, eye='#22384a', my=.888, mw=.026, lip='#b23a3e', brow='#6d6763', browt=.013, browin=.001, browout=.01, mend=-.002)
    wh = '#f3f0ea'; F.hair(330, lo=.86, dome=False, back=1.08, locks=[[(-.02, .1, 1.07, .04), (-.11, .135, 1.05, .042), (-.166, .1, .99, .04), (-.165, .085, .88, .02)], [(-.15, .06, 1.03, .045), (-.192, .06, .94, .044), (-.158, .07, .81, .01)], [(-.15, .0, 1.05, .05), (-.2, .015, .93, .046), (-.166, .03, .8, .01)], [(.15, .0, 1.05, .05), (.2, .015, .93, .046), (.166, .03, .8, .01)]])
    S = Skin(.014, sym=False); S.limb([(.02, .11, 1.07, .04), (.11, .138, 1.05, .042), (.17, .104, .99, .042), (.17, .085, .87, .02)]); S.limb([(.15, .07, 1.03, .045), (.196, .07, .94, .046), (.158, .075, .8, .01)])
    with F.on(HD, 'head'):
        S.put(F, 120, wh, res=60)   # (one side has gone white)
    F.braid([(-.125 - .008 * min(3, i) + .008 * max(0, i - 3), -.05 + min(4, i) * .055, .9 - i * .046) for i in range(5)], .064, .046, H, None, NV)
    with F.on(HD, 'head'):     # the hat, side to side
        HT = [(1.07, .178, .172, -.004), (1.09, .235, .19), (1.115, .25, .19), (1.165, .232, .158), (1.235, .164, .108), (1.285, .08, .054), (1.3, .02, .014)]
        wv = lambda a, i: (0, .05, .05, .022, 0, 0, 0)[i] * abs(math.sin(a)) ** 4 - (.012 * abs(math.cos(a)) if i in (1, 2) else 0); lathe(F, HT, NV, 22, 0, wv)
        E = [HT[2]]; n = 22; L = [[((r) * math.sin(a), y * math.cos(a), h + .05 * abs(math.sin(a)) ** 4 - .012 * abs(math.cos(a))) for r, y, h in ((.246, .188, 1.094), (.258, .2, 1.098), (.258, .2, 1.122), (.243, .184, 1.126))] for a in [TAU * j / n for j in range(n)]]; F.loft(L + [L[0]], au, caps=False)
        zh = lambda x, h: .142 + .0 * x; discs(F, 0, 1.18, .04, zh, .018, '#f1ede4', 10, (0, .42)); discs(F, 0, 1.18, .023, lambda x, h: .158, .014, '#c8432f', 8, (0, .42))
    return F.done('vane')


# ------------------------------------------------------------------ the Lantern Witch
def witch():
    """what hangs from her is nearly water: it falls, it runs over the ground, it has a foam of reeds. No face, only two lights"""
    F = Fig(CAST['witch'], 15); A, B, D, W_ = '#5f8580', '#3f6468', '#8db0a4', '#2b393b'
    wR = lambda x, y, z: F.wT(x, y, z) if z > .44 else {'hips': 1 - sm(.42, .05, z), 'hem': sm(.42, .05, z)}
    F.cloth([(-.0, .345, .33), (.03, .315, .3), (.1, .275, .262), (.3, .215, .2), (.5, .17, .155), (.72, .165, .135), (.8, .1, .09)], B, W_, W=wR, fold=(9, .13, .3), n=36, rag=.012, up=.35)
    F.cloth([(.2, .29, .268), (.26, .265, .243), (.42, .212, .192), (.6, .19, .166), (.752, .18, .148), (.81, .11, .1)], A, B, W=wR, fold=(8, .11, 1.1), n=32, rag=.024)
    with F.on(wR):       # what runs off her: long drops, and pools with a lip of foam
        for i in range(11): a = TAU * i / 11 + .2; r = .31 + .05 * (i % 3) / 2; S = Skin(.03, sym=False); S.limb([(.24 * math.sin(a), .23 * math.cos(a), .2, .02), (.29 * math.sin(a), .275 * math.cos(a), .06, .03), (r * 1.12 * math.sin(a), r * 1.1 * math.cos(a), .012, .034 + .01 * (i % 2))]); F._floor(S); S.put(F, 34, (B, A)[i % 2], [('#b9d6cb', lambda p: .012 - p[:, 2])], res=36)
    with F.on({'neck': 1}): lathe(F, [(.745, .096, .09), (.85, .07, .068)], '#1c2325', 8)
    with F.on(F.wT):
        n = 18; L = [[(.198 * math.sin(a), .178 * math.cos(a), .49 + .014 * math.sin(3 * a))] for a in [TAU * j / n for j in range(n + 1)]]; F.beam([l[0] for l in L], .017, '#b9a273', n=5)
    with F.on(wR):
        for x, h, c in ((-.1, .425, '#e9e0cc'), (-.03, .4, C['gold']), (.05, .415, '#e9e0cc'), (.115, .43, C['gold'])): y = .2 - abs(x) * .5; F.beam([(x, y, .485), (x, y + .006, h + .02)], .005, '#b9a273', n=3); (lathe(F, [(h - .022, .021, .021, y + .008, x), (h - .012, .019, .019, y + .008, x), (h + .016, .013, .013, y + .008, x), (h + .024, .004, .004, y + .008, x)], c, 7) if c == C['gold'] else F.hull([(x + a, y + .008 + b, h + d) for a, b, d in ((-.02, 0, .0), (.02, 0, 0), (0, .012, 0), (0, -.01, 0), (0, 0, .026), (-.012, 0, -.02), (.012, 0, -.02))], c))
    for q in (-1, 1):
        i = '1' if q > 0 else '0'; n = 12; wv = lambda a, z, k=0: (.026 * math.cos(a * 3) - .05 * max(0, -math.cos(a))) * (z < .42)
        S = [(.62, .054, .056), (.5, .07, .076), (.395, .1, .108)]; O = [(.385, .112, .12), (.5, .082, .088), (.62, .068, .072), (.752, .062, .07), (.795, .036, .05)]
        with F.on(F.wArm(q)):
            F.loft([[(X(q, max(z, .42)) + q * (.012 if z < .42 else 0) + a * math.sin(t), b * math.cos(t), z + wv(t, z)) for t in [TAU * j / n for j in range(n)]] for z, a, b in S + O], lambda r, j: W_ if r < 2 else A, caps=False); H = Skin(.02, sym=False); H.limb([(X(q, .56), 0, .56, .028), (X(q, .42), .002, .42, .03), (X(q, .37), .008, .37, .034)]); H.put(F, 50, F.Q['skin'], res=40)
        with F.on({'hand' + i: 1}):   # long grey hands
            H = Skin(.008, sym=False); h = X(q, .36); H.ball(h, .008, .37, .03, .042, .036)
            for t in range(4): y = .036 - .024 * t; b = (.0, .012, .006, -.01)[t]; H.limb([(h, y, .355, .0115), (h + q * .004, y * 1.15, .305 - b, .0105), (h - q * .008, y * 1.1 + .006, .25 - b, .0045)] if q < 0 else [(h + .012, y, .358, .012), (h + .012, y, .33, .012), (h - .014, y, .322, .011), (h - .024, y, .345, .008)], .004)
            H.limb([(h - q * .01, .035, .375, .013), (h - q * .018, .062, .335, .011), (h - q * .016, .066, .29, .004)] if q < 0 else [(h - q * .01, .035, .375, .013), (h - q * .024, .05, .345, .011), (h - q * .03, .03, .33, .007)], .005); H.put(F, 150, F.Q['skin'], res=60)
    with F.on(HD, 'head'): lathe(F, [(.83, .09, .08, .004), (.95, .13, .118), (1.1, .12, .11)], '#12181a', 12)
    # the veil: water over a stone
    e = lambda a, m: 1 + m * .06 * math.cos(9 * a); n = 26; L = []
    for z, rx, ry, y, a0, m in ((.47, .27, .255, -.034, 1.2, 1), (.52, .258, .24, -.03, 1.12, 1), (.7, .234, .214, -.024, .96, .7), (.86, .2, .184, -.014, .76, .4), (1.0, .186, .178, -.004, .6, .15), (1.12, .174, .172, 0, .46, 0)):
        AA = [a0 + (TAU - 2 * a0) * j / n for j in range(n + 1)]; g = lambda a, i: ((rx * e(a, m) - i) * math.sin(a), y + (ry * e(a, m) - i) * math.cos(a), z + (.02 * math.sin(a * 5) if z < .5 else 0)); L.append([g(a, 0) for a in AA] + [g(a, .014) for a in AA[::-1]])
    with F.on(lambda x, y, z: {'head': sm(.72, .95, z), 'torso': 1 - sm(.72, .95, z)}, 'head'): F.loft(L, lambda i, j: D if j < n else '#c4ddd0' if j in (n, 2 * n + 1) else B)
    with F.on(HD, 'head'):
        lathe(F, [(1.1, .18, .18), (1.13, .178, .178), (1.24, .122, .122, -.01), (1.4, .056, .056, -.034), (1.5, .022, .022, -.075), (1.535, .004, .004, -.12)], D, 14, 0)
        lathe(F, [(1.108, .186, .186), (1.112, .2, .2), (1.142, .202, .202), (1.15, .184, .184)], '#7a6248', 12, 0, lambda a, i: .008 * math.sin(a * 5))
        for i in range(10):
            a = TAU * i / 10 + .2; h = .07 + .075 * ((i * 7) % 5) / 4; p = lambda r, z, t=0: (r * math.sin(a + t), r * math.cos(a + t), z); F.beam([p(.192, 1.12), p(.21, 1.15 + h * .5, .03), p(.235, 1.15 + h, -.03)], .015, ('#8a7050', '#6f8a52', '#7a6248')[i % 3], n=5, end=.004)
            if i % 3 == 1: F.hull([p(.21, 1.15 + h * .4), p(.222, 1.15 + h * .55, .1), p(.224, 1.15 + h * .9, .16), p(.214, 1.15 + h * .6, .03)] + [p(.2, 1.15 + h * .5, .05)], '#7f9c5e')
    hh = F.place((.207, .004, .42), 'body'); sp = lambda x, y, z: hh + Vector((x, z + .02, y - .06))      # the staff lies along +y in the hand of a hanging arm
    with F.on({'hand1': 1}, 'free'):
        F.beam([sp(0, 0, -.55), sp(.012, .008, -.3), sp(-.008, 0, .1), sp(.008, .01, .5), sp(0, 0, .84)], .022, '#6b5138', n=7, end=.019); tube(F, [sp(0, 0, .82), sp(.004, -.05, .97), sp(0, -.17, 1.03), sp(0, -.27, .95), sp(0, -.27, .87)], (.019, .021, .019, .014, .006), '#6b5138', 7); [F.chunk(*sp(.012, .006, z), .03, .03, .028, '#7f6244', n=9) for z in (.32, -.36)]; F.chunk(*sp(0, 0, .02), .031, .055, .03, '#8a7a50', n=11)
        lz = lambda r, a, z: sp(r * math.cos(a), -.25 + r * math.sin(a) * 0 - r * math.sin(a), z)
        def lth(R, c, n=8): F.loft([[lz(r, TAU * j / n, .56 + z) for j in range(n)] for z, r in R], c)
        lth([(-.02, .02), (-.01, .055), (.0, .068), (.035, .066), (.04, .05)], C['gold']); lth([(.175, .05), (.18, .074), (.2, .068), (.235, .038), (.26, .024), (.285, .01)], C['gold'])
        for t in range(4): a = TAU * t / 4 + .4; F.beam([lz(.058, a, .59), lz(.064, a, .665), lz(.058, a, .745)], .007, C['ink'], n=4)
        F.beam([sp(0, -.27, .88), sp(0, -.25, .84)], .006, C['gold'], n=4)
    return F.done('witch', shade=.4, reach=.2, grad=None)


# ------------------------------------------------------------------ the seven harbourmasters
def beard(F, col, n, L, **o):
    """a shell round the jaw, and big points under it"""
    m = 12; A = [-1.6 + 3.2 * j / m for j in range(m + 1)]; up = lambda a: .034 * abs(math.sin(a)) ** 3; R = ((.8, .06, .07, .03), (.82, .115, .115, .024), (.86, .156, .15, .016), (.888, .172, .166, .006))
    with F.on(HD, 'head'):
        F.loft([[(rx * math.sin(a), y + ry * math.cos(a), z + up(a) * (i > 1) * (i - 1)) for a in A] + [((rx - .03) * math.sin(a), y + (ry - .03) * math.cos(a), z + up(a) * (i > 1) * (i - 1) - .004) for a in A[::-1]] for i, (z, rx, ry, y) in enumerate(R)], col)
        for l in L: F.clump([(x, y, z, r_ * 1.25) for x, y, z, r_ in l], col, th=.6, c=(0, -.05, .9))
def tache(F, col, w=1, up=0, y=.16, n=120):
    with F.on(HD, 'head'):
        for q in (-1, 1): F.clump([(-q * .008, y + .01, .908, .02), (q * .04 * w, y + .016, .91 + up * .2, .025), (q * .082 * w, y - .002, .893 + up * .6, .018), (q * .112 * w, y - .03, .878 + up, .006)], col, th=.75, c=(0, 0, .9), m=6)
def cap(F, band, crown, w=1, h=1, peak=None, badge=None):
    with F.on(HD, 'head'):
        lathe(F, [(1.03, .165, .16), (1.036, .178, .172), (1.044, .183, .177), (1.08, .188, .181), (1.09, .18, .174)], band, 16); lathe(F, [(1.082, .184, .178), (1.1, .2 * w, .194 * w, .006), (1.1 + .045 * h, .214 * w, .21 * w, .01), (1.1 + .085 * h, .196 * w, .194 * w, .012), (1.1 + .118 * h, .12 * w, .12 * w, .012), (1.1 + .13 * h, .03, .03, .012)], crown, 16)
        if peak: n = 9; A = [-1.15 + 2.3 * j / n for j in range(n + 1)]; F.loft([[(r * math.sin(a), b + d * math.cos(a), z - .016 * (math.cos(a)) * (k > 0)) for a in A] + [(r2 * math.sin(a), b2 + d2 * math.cos(a), z2 - .016 * math.cos(a) * (k > 0)) for a in A[::-1]] for k, (r, b, d, z, r2, b2, d2, z2) in enumerate(((.176, 0, .17, 1.066, .176, 0, .17, 1.048), (.186, .012, .216, 1.062, .184, .012, .212, 1.046)))], peak)


def bertel():
    """he has seen worse weather, and will tell you so"""
    F = Fig(CAST['bertel'], 16); NL = C['navyL']; F.legs(trousers='#4a4f58', boot='#4a3a30'); F.shirt('#d9cdb6')
    R = [(.33, .236, .204, .004), (.43, .234, .208, .012), (.54, .224, .199, .012), (.66, .2, .161, .002), (.752, .169, .131), (.8, .112, .1, -.004)]
    z = F.cloth(R, C['navy'], C['navyD'], fold=(6, .025, .5), n=22, th=.022)
    with F.on(F.wT): F.loft([[(x, z(x, h) + .018, h) for x in xs] + [(x, z(x, h) - .004, h) for x in xs[::-1]] for h, xs in ((.33, (-.012, .04, .088)), (.45, (-.012, .04, .092)), (.6, (-.012, .04, .092)), (.72, (-.012, .04, .088)))], '#3b4e76')
    F.buttons(lambda x, h: z(x, h) + (.018 if x > 0 else .002), [(x, h) for h in (.455, .55, .645) for x in (-.052, .056)], C['gold'], .031); F.collar(NL, .62); F.lapels(NL); F.pockets(z, .352, '#2f4061', NL, .09); F.arms(C['navy'], cuff=NL)
    F.face(iris='#6f9ab4', jaw=1.05, cheek=1.3, square=.5, nose=1.35, nosec='#d98468', my=.898, mz=lambda x, h: .172)
    beard(F, F.Q['hair'], 330, [[(q * .09, .12, .86, .045), (q * .075, .135, .8, .034), (q * .05, .13, .762, .01)] for q in (-1, 1)] + [[(0, .12, .86, .062), (0, .145, .8, .056), (0, .155, .76, .034), (.006, .15, .715, .01)]]); tache(F, '#f3efe6', 1.05, y=.17); F.hair(150, dome=False, lo=.93, locks=[[(q * .15, .0, 1.04, .03), (q * .166, .03, .99, .026), (q * .16, .05, .95, .012)] for q in (-1, 1)])
    cap(F, '#2a3346', C['navy'], 1.06, .95, C['ink'])
    with F.on(HD, 'head'): discs(F, 0, 1.085, .021, lambda x, h: .178, .01, C['gold'], 8); tube(F, [(.035, .165, .905), (.06, .215, .9), (.078, .258, .894), (.08, .268, .9)], (.008, .009, .011, .012), C['ink'], 6); lathe(F, [(.882, .014, .014, .27, .082), (.89, .024, .024, .27, .082), (.93, .028, .028, .27, .082), (.95, .025, .025, .27, .082), (.95, .017, .017, .27, .082), (.94, .014, .014, .27, .082)], '#6b4630', 9, 0)
    return F.done('bertel')


def paint(p, x, y, z, r): return r - np.linalg.norm(p - P(x, y, z), axis=1)
def puss(F, at, c, w, eyec, s=.56):
    """the harbour cat's black cousin: body, head, tail"""
    x, y, _ = at
    with F.joint('catb', 'root', (x, y, 0), 'free'), F.at(x, y, 0, s=s):
        S = Skin(.09); S.ball(0, -.06, .14, .2, .2, .15); S.limb([(0, -.05, .2, .165), (0, .02, .38, .115), (0, .03, .47, .1)], .12); S.ball(.13, -.05, .1, .1, .15, .1); S.limb([(.075, .08, .32, .06), (.075, .13, .05, .042)], .05); S.ball(.075, .165, .03, .052, .065, .035, k=.04); S.put(F, 240, c, [(w, lambda p: np.minimum(p[:, 1] - .05 - np.abs(p[:, 0]) * 1.3, .45 - p[:, 2]) - (p[:, 2] < .16) * .2)], res=60)
    with F.joint('cath', 'root', (x, y + .02, .26), 'free'), F.at(x, y + .02, .3, s=s * 1.05):
        S = Skin(.05); S.ball(0, 0, .02, .15, .13, .125); S.ball(.07, .05, -.015, .075, .07, .065); S.ball(.034, .115, -.025, .042, .035, .032, k=.03); S.limb([(.09, -.01, .1, .055), (.112, -.015, .16, .03), (.122, -.015, .205, .008)], .03, flat=((0, 1, 0), 1.5)); S.put(F, 230, c, res=66); eye(F, .072, .117, .03, .034, (.42, .9, .08), col=eyec, glint=False); pupil(F, .072, .117, .03, .034, (.42, .9, .08), .24, .85); F.hull([(-.014, .142, -.006), (.014, .142, -.006), (0, .152, -.005), (0, .144, -.022), (0, .12, -.01)], '#c98a80')
    with F.joint('catt', 'root', (x, y - .1, .03), 'free'): tube(F, [(x, y - .09, .03), (x + .02, y - .2, .035), (x + .05, y - .25, .12), (x + .03, y - .22, .22), (x + .0, y - .2, .26)], (.026, .025, .024, .021, .006), c)


def maud():
    """she knows who is ill, who is in love, and what the cat thinks of it"""
    F = Fig(CAST['maud'], 17); PL, PD, GR, GD_, RD = '#7a5468', '#5f4052', '#5b7f63', '#4c6d54', '#9c4334'; F.legs(boot='#54423a', trousers='#6a4d5c'); F.shirt('#d8cbb4')
    R = [(.1, .268, .255), (.14, .258, .245), (.28, .233, .216), (.45, .19, .17), (.6, .18, .155), (.74, .16, .13), (.79, .105, .095)]; z = F.cloth(R, PL, PD, fold=(9, .05, .2), n=27)
    A = lambda x, h: z(x, h) + .01
    with F.on(F.wCloth): F.loft([[(x * w, A(x * w, h) + .012, h) for x in (-1, -.5, 0, .5, 1)] + [(x * w, A(x * w, h) - .006, h) for x in (1, .5, 0, -.5, -1)] for h, w in ((.16, .13), (.3, .122), (.42, .105), (.47, .1))], '#e4d8c0'); F.box_(-.03, .32, .1, .08, lambda x, h: A(x, h) + .008, .014, '#d5c7ab'); F.beam([(-.05, A(0, .34) + .02, .35), (-.045, A(0, .4) + .025, .43)], .012, 'woodL', n=5); F.chunk(-.045, A(0, .4) + .027, .435, .02, .014, .024, 'woodL', n=8)
    # a green shawl with a fringe, crossed and knotted
    n = 26; SH = [(.5, .252, .206, -.01), (.62, .234, .188, -.006), (.75, .185, .152, -.002), (.815, .116, .106)]; dip = lambda a, h: (-.08 * max(0, math.cos(a)) + .014 * math.sin(a * 9)) * (h == .5); E = lambda a, r, i: ((r[1] - i) * (1 + .03 * math.cos(9 * a) * (r[0] < .7)) * pw(math.sin(a), .88), (r[3] if len(r) > 3 else 0) + (r[2] - i) * (1 + .03 * math.cos(9 * a) * (r[0] < .7)) * pw(math.cos(a), .88), r[0] + dip(a, r[0]))
    with F.on({'torso': 1}):
        AN = [TAU * j / n for j in range(n)]; F.loft([[E(a, r, .018) for a in AN] for r in SH[1::-1]] + [[E(a, r, 0) for a in AN] for r in SH], lambda i, j: GD_ if i < 2 else GR, caps=False)
        for j in range(n): a = TAU * (j + .5) / n; p = Vector(E(a, SH[0], .006)); F.beam([p + Vector((0, 0, .01)), p + Vector((.012 * math.sin(a), .012 * math.cos(a), -.045))], .0135, '#8fae8c', n=4, end=.007)
        F.chunk(0, .212, .56, .034, .024, .03, GD_, n=11); [F.hull([(q * a, .2 + b, h) for a, b, h in ((.0, 0, .56), (.012, .02, .55), (.03, .03, .44), (.075, .015, .45), (.05, .035, .42), (.03, .01, .54))], GR) for q in (-1, 1)]
    F.arms('#d8cbb4', cuff=PL, w=.97, hw=.97); F.face(iris='#7a9a52', jaw=1.04, chin=1.1, cheek=1.6, ears=False, nose=.95, my=.893, mw=.036, mend=.004)
    S = Skin(.012); S.limb([(.012, .11, 1.12, .034), (.075, .14, 1.095, .036), (.135, .11, 1.03, .032), (.156, .07, .955, .014)])
    with F.on(HD, 'head'):
        S.put(F, 120, F.Q['hair'], res=60); m = 14; dome = [(1.1, .196, .188), (1.165, .18, .174), (1.228, .124, .12), (1.258, .04, .04)]
        F.loft([[(rx * math.sin(TAU * j / m), -.014 + ry * math.cos(TAU * j / m), z) for j in range(m)] for z, rx, ry in dome], RD)
        L = []      # open in front, down to the shoulders behind
        for z, rx, ry, a0 in ((.82, .12, .125, 1.5), (.87, .172, .165, 1.35), (.95, .194, .182, 1.12), (1.04, .2, .19, 1.0), (1.104, .198, .19, .95)):
            A_ = [a0 + (TAU - 2 * a0) * j / 11 for j in range(12)]; L.append([(rx * math.sin(a), -.014 + ry * math.cos(a), z) for a in A_] + [((rx - .02) * math.sin(a), -.014 + (ry - .02) * math.cos(a), z) for a in A_[::-1]])
        F.loft(L, RD); F.loft([[(k_ * .196 * math.sin(a), -.014 + k_ * .19 * math.cos(a), z + .012 * math.cos(a)) for k_, z in ((.98, 1.078), (1.055, 1.082), (1.05, 1.118), (.98, 1.122))] for a in [-1.5 + 3 * j / 10 for j in range(11)]], '#b04e3c')
        for q in (-1, 1): F.clump([(q * .186, .02, 1.05, .05), (q * .19, .045, .95, .055), (q * .14, .1, .85, .045), (q * .03, .15, .812, .02)], RD, th=.4, c=(0, -.05, .95))
        F.chunk(0, .165, .795, .028, .022, .025, '#86382b', n=10); [F.hull([(q * a, .165 + b, h) for a, b, h in ((0, 0, .795), (.01, .02, .79), (.055, .04, .725), (.09, .025, .745), (.07, .04, .705))], '#86382b') for q in (-1, 1)]
    puss(F, (.36, .1, 0), '#3b3736', '#e9e0cc', '#d9c24a'); return F.done('maud')


def ottilie():
    """one eye on the sea, one lens on the paper, and the Wren's old logbook under her arm"""
    F = Fig(CAST['ottilie'], 18); T, TD, TL, W = '#2f7d7a', '#22605e', '#3a8f8b', '#ece3d1'; H = F.Q['hair']; F.legs(trousers='#5d5147', boot='#4f3d32', top=.25, cuff='#6a5344'); F.shirt(W, None, '#5d5147')
    R = [(.33, .216, .181), (.46, .195, .164), (.6, .188, .155), (.72, .166, .137), (.79, .115, .1)]; z = F.cloth(R, T, TD, open=.034, edge=TD, fold=(6, .03, .4), n=18, dip=.026); F.W = F.wCloth; F.edges(z, .032, [.306, .46, .6, .72], .03, TL); F.buttons(lambda x, h: z(.05, h) + .012, [(.048, h) for h in (.44, .52, .6, .68)], C['gold'], .024); F.pockets(z, .35, '#2a716e', TL, .085)
    F.collar(W, .6, .846, .98); F.lapels(W); 
    with F.on({'torso': 1}): F.plate([(-.022, .775), (.022, .775), (.032, .62), (0, .585), (-.032, .62)], lambda x, h: .142 + .008 * math.sin(h * 20), .014, '#a8482f', .1); F.chunk(0, .152, .775, .022, .016, .02, '#93382a', n=9)
    F.arms(W, cuff=W, w=.96, hw=.94); zf = F.face(iris='#5f9a62', lash=1, jaw=.92, chin=.95, cheek=.5, nose=1.1, shut=0, my=.892, mw=.03, mend=-.003)
    with F.on(HD, 'head'):
        y = zf(.078, .958) + .014; n = 12; ring = [[(.078 + r * math.cos(TAU * j / n), y + e, .958 + r * math.sin(TAU * j / n)) for r, e in ((.049, -.008), (.062, -.008), (.062, .008), (.049, .008))] for j in range(n)]; F.loft(ring + [ring[0]], C['gold'], caps=False); F.beam([(.135, y - .02, .94), (.17, .09, .88), (.16, .09, .83), (.14, .1, .8)], .006, C['gold'], n=4)
    F.hair(lo=.94, top=1.09, locks=[[(.05, .08, 1.235, .036), (-.04, .15, 1.17, .05), (-.12, .142, 1.09, .042), (-.158, .11, 1.02, .008)], [(.06, .08, 1.235, .034), (.115, .14, 1.16, .046), (.155, .118, 1.08, .038), (.168, .08, 1.0, .008)], [(.055, .085, 1.235, .03), (.02, .165, 1.17, .036), (-.05, .178, 1.11, .028), (-.1, .17, 1.07, .005)], [(-.165, .05, 1.07, .028), (-.177, .066, .98, .028), (-.166, .076, .89, .006)], [(.165, .05, 1.07, .028), (.177, .066, .98, .028), (.166, .076, .89, .006)]])
    with F.on(HD, 'head'):
        F.ball((0, -.03, 1.285), (.1, .096, .062), H, (.12, .1, 0), 10, 5); F.ball((.01, -.032, 1.335), (.064, .062, .04), H, (.2, -.2, .5), 9, 4); F.clump([(-.05, -.06, 1.33, .02), (-.02, -.05, 1.38, .018), (.03, -.03, 1.4, .004)], H)
        for q in (-1, 1): F.clump([(q * .075, .02, 1.3, .03), (q * .03, .075, 1.31, .032), (-q * .04, .07, 1.32, .02)], H, c=(0, -.03, 1.28))
    with F.on(HD, 'head'): F.beam([(-.15, -.03, 1.23), (.14, -.03, 1.325)], .0085, '#efe7da', n=6); F.hull([(.13, -.03, 1.32), (.14, -.045, 1.32), (.2, -.03, 1.36), (.19, -.05, 1.33), (.16, -.02, 1.345)], '#efe7da'); F.beam([(.14, -.025, 1.215), (-.13, -.025, 1.325)], .0085, '#4a6a8a', n=6); F.beam([(-.13, -.025, 1.325), (-.158, -.025, 1.337)], .009, C['gold'], n=6, end=.002)
    with F.joint('log', 'torso', (0, 0, 0), 'free'):
        F.box(.056, .2, .245, '#6b3f2a', plane=.02); F.box(.044, .206, .225, '#efe7d2', plane=0); [F.box(.06, .012, .25, '#5a3222', plane=0) for _ in ()]; F.hull([(x, y, h) for x in (-.03, .03) for y, h in ((-.1, .1), (-.07, .125), (-.1, .125))], C['gold']); F.hull([(x, .02 + a, h) for x in (-.006, .006) for a, h in ((-.012, -.1), (.012, -.1), (-.012, -.17), (.012, -.17), (0, -.155))], '#a8482f')
    return F.done('ottilie')


def fergus():
    """a bad leg, a good stick, and a jumper his sister knitted"""
    F = Fig(CAST['fergus'], 19); H, G, GD_, O, OL = F.Q['hair'], '#4f7355', '#3f5e45', '#6d6047', '#82735a'; F.legs(trousers='#54503f', boot='#453a30', top=.24, cuff='#5a4c3e'); F.shirt(G, None, '#54503f')
    R = [(.385, .178, .154), (.42, .188, .162), (.56, .19, .162), (.7, .182, .148), (.76, .16, .128), (.8, .11, .1)]; z = F.cloth(R, G, GD_, fold=(0, 0, 0), n=18, band=GD_, bandh=1, up=.42)
    with F.on(F.wT):
        for h in (.52, .595):
            for i in range(-3, 3): F.plate([(i * .05 + .004, h), (i * .05 + .025, h - .014), (i * .05 + .046, h), (i * .05 + .025, h + .03)], lambda x, q: z(x, q) + .001, .009, '#d9cfb4', .1)
    with F.on({'torso': 1}): lathe(F, [(.76, .13, .117, .004), (.8, .14, .126, .004), (.84, .132, .12, .004), (.852, .1, .095, .004)], GD_, 14)
    J2 = [(.35, .23, .19), (.43, .22, .18), (.56, .21, .173), (.67, .198, .157), (.752, .173, .135), (.8, .116, .103)]; zj = F.cloth(J2, O, '#574c38', open=.088, edge='#574c38', fold=(5, .03, .9), n=16, th=.022); F.W = F.wCloth; F.edges(zj, .084, [.335, .43, .56, .67, .752], .034, OL); F.pockets(zj, .36, '#645840', OL, .1); F.collar(OL); F.lapels(OL)
    with F.on(F.wCloth): F.box_(-.15, .6, .07, .075, lambda x, h: zj(x, h) + .002, .008, '#8f7a4e', .06)      # a patch
    F.arms(O, cuff=OL, fist=(1,)); F.face(iris='#6f9a72', jaw=1.04, square=.8, nose=1.2, nosec='#dd8f72', my=.898, mz=lambda x, h: .172)
    beard(F, H, 420, [[(q * .09, .11, .86, .05), (q * .08, .13, .8, .044), (q * .045, .145, .74, .032), (q * .018, .13, .69, .008)] for q in (-1, 1)] + [[(0, .125, .85, .055), (0, .15, .78, .046), (-.012, .15, .71, .012)], [(-.13, .07, .9, .04), (-.125, .1, .8, .03), (-.1, .11, .74, .008)], [(.13, .07, .9, .04), (.125, .1, .8, .03), (.1, .11, .74, .008)]]); tache(F, '#b9683f', 1.12, y=.168)
    F.hair(160, dome=False, lo=.9, locks=[[(q * .15, -.0, 1.04, .034), (q * .17, .02, .98, .032), (q * .165, .03, .92, .012)] for q in (-1, 1)])
    with F.on(HD, 'head'): lathe(F, [(1.05, .172, .166, -.004), (1.07, .192, .198, .012), (1.1, .206, .22, .016), (1.135, .194, .205, .012), (1.17, .12, .126, -.004), (1.182, .03, .03, -.01)], '#8a7a58', 16, .06); F.hull([(x, y, h) for x, y, h in ((-.13, .19, 1.09), (.13, .19, 1.09), (-.135, .2, 1.062), (.135, .2, 1.062), (-.1, .255, 1.066), (.1, .255, 1.066), (-.09, .255, 1.05), (.09, .255, 1.05))], O, plane=.02)
    h = F.place((.207, .004, .42), 'body'); q = lambda y, dx=0, dz=0: h + Vector((dx, y + .02, -.06 + dz))
    with F.on({'hand1': 1}, 'free'): F.beam([q(-.4), q(-.25, .008, .006), q(-.1, -.004, 0), q(.05)], .019, '#6b4a30', n=7, end=.02); F.chunk(*q(.075), .03, .034, .032, '#855c3b', n=13); F.chunk(*q(-.24, .012, .01), .026, .024, .024, '#7a5638', n=9); F.beam([q(-.4), q(-.43)], .021, 'iron', n=7)
    return F.done('fergus')


def yiannis():
    """a smith who burnt his hands and says it was nothing"""
    F = Fig(CAST['yiannis'], 20); W, WD, L, LD = '#e4dac6', '#cabfa8', '#7d4f31', '#5a3820'; F.legs(trousers='#3f4a55', boot='#3b302a'); F.shirt(W, None, '#3f4a55')
    R = [(.385, .172, .148), (.47, .184, .155), (.62, .188, .155), (.73, .17, .136), (.785, .112, .1)]; z = F.cloth(R, W, WD, open=lambda h: .05 if h > .7 else .009, edge=WD, fold=(8, .03, .3), n=18, th=.018); F.belt(R, .47, .046, LD)
    A = lambda x, h: (.165 + (.4 - h) * .12 - abs(x) * .1) if h < .4 else z(x, h) + .008
    with F.on(F.wCloth):
        F.loft([[(x * w, A(x * w, h) + .016, h) for x in (-1, -.5, 0, .5, 1)] + [(x * w, A(x * w, h) - .004, h) for x in (1, .5, 0, -.5, -1)] for h, w in ((.22, .125), (.3, .135), (.4, .14), (.47, .132), (.56, .108), (.645, .096))], L); F.box_(0, .35, .13, .075, lambda x, h: A(x, h) + .012, .014, '#69401f'); F.box_(0, .389, .14, .016, lambda x, h: A(x, h) + .012, .02, LD); F.box_(-.085, .28, .035, .03, lambda x, h: A(x, h) + .014, .003, '#3a2416', .2); F.box_(.07, .53, .03, .026, lambda x, h: A(x, h) + .014, .003, '#3a2416', .2)
        F.beam([(.035, A(0, .36) + .03, .33), (.04, A(0, .4) + .03, .45)], .011, 'woodL', n=5); F.hull([(.04 + a, A(0, .42) + .03 + b, .46 + c) for a in (-.032, .032) for b in (-.012, .012) for c in (-.014, .016)], 'iron')
    with F.on({'torso': 1}): [tube(F, [(q * .085, .165, .635), (q * .108, .17, .74), (q * .105, .08, .822), (q * .085, -.02, .82), (q * .06, -.12, .76)], (.014,) * 5, LD, 4) for q in (-1, 1)]
    F.collar(W, .66, .84); F.lapels(W); F.arms(W, short=.6, w=1.06, hw=1.06, hand='#e8dcc2', tip='#c9a78a')
    for q in (-1, 1):
        with F.on({'elbow' + ('1' if q > 0 else '0'): 1}):
            for h, c, t in ((.405, '#d6c7a6', .1), (.43, '#efe5cf', -.12), (.455, '#d6c7a6', .08), (.478, '#efe5cf', -.06)): F.loft([[(X(q, h) + r * math.cos(TAU * j / 10), .004 + r * 1.06 * math.sin(TAU * j / 10), h + e + t * .1 * math.cos(TAU * j / 10)) for j in range(10)] for r, e in ((.042, -.016), (.051, -.012), (.051, .01), (.042, .014))], c)
            F.hull([(X(q, .48) + q * a, .04 + b, h) for a, b, h in ((.0, 0, .485), (.02, .01, .48), (.03, .03, .44), (.045, .02, .445), (.035, .025, .42))], '#efe5cf')
        with F.on({'hand' + ('1' if q > 0 else '0'): 1}): F.box_(X(q, .37), .375, .035, .03, lambda x, h: .05, .008, '#8a4a34', .2)
    zf = F.face(iris='#8a5a30', jaw=1.04, chin=1.15, square=1.1, cheek=.7, nose=1.3, my=.888, mz=lambda x, h: .152); 
    with F.on(HD, 'head'): lathe(F, [(.812, .06, .06, .012), (.82, .104, .098, .01), (.86, .15, .137, .004), (.898, .164, .15, .001), (.906, .15, .14, .001)], '#8f6040', 16, .1, caps=False)
    tache(F, F.Q['hair'], 1.02, .024, .15, 130); F.hair(150, dome=False, lo=.95, locks=[[(q * .15, .02, 1.04, .03), (q * .162, .045, .99, .024), (q * .158, .06, .94, .01)] for q in (-1, 1)])
    with F.on(HD, 'head'):
        lathe(F, [(1.04, .176, .17, -.006), (1.046, .192, .186, -.006), (1.085, .196, .19, -.008), (1.092, .186, .18, -.008)], '#8c3a28', 14, .04, lambda a, i: .014 * math.cos(a)); lathe(F, [(1.08, .186, .18, -.008), (1.15, .2, .194, -.014), (1.205, .15, .146, -.016), (1.232, .05, .05, -.014)], '#b4523a', 11, .02, lambda a, i: .014 * math.cos(a) * (i < 1))
        F.chunk(.02, -.19, 1.065, .032, .026, .03, '#8c3a28', n=11); [F.hull([(.02 + q * a, -.19 - b, h) for a, b, h in ((0, 0, 1.06), (.012, .02, 1.05), (.03, .055, .96), (.07, .045, .975), (.055, .05, .93), (.02, 0, 1.045))], '#a5482f') for q in (-1, 1)]
    return F.done('yiannis')


def nell():
    """nobody has woken her yet, so she came like this"""
    F = Fig(CAST['nell'], 21); B, BD, BL = '#6f86a8', '#566c8c', '#8ea3c0'; F.legs(boot='#c98f8a', trousers='#dcd3c2', sole='#a87270')
    for q in (-1, 1):
        with F.on({'knee' + ('1' if q > 0 else '0'): 1}): F.chunk(q * .114, .15, .1, .032, .028, .028, '#f4efe2', n=12)       # slippers with a bobble
    F.shirt('#efe7da'); F.cloth([(.09, .252, .238), (.12, .245, .23), (.3, .215, .2), (.5, .17, .155), (.76, .14, .12)], '#e6ddcc', '#cfc4af', band='#9db6c9', bandh=1, fold=(8, .05, .5), n=24)
    R = [(.2, .285, .262, -.02), (.24, .278, .252, -.018), (.4, .262, .228, -.015), (.6, .242, .198, -.008), (.752, .192, .158, -.004), (.838, .128, .118, -.004)]; op = lambda h: .03 + max(0, .6 - h) * .28
    z = F.cloth(R, B, BL, open=op, edge='#d8c48a', fold=(7, .06, .6), n=22, th=.03, W=lambda x, y, h: {'torso': 1} if h > .44 else F.wCloth(x, y - .15, h), dip=.0)
    with F.on(F.wCloth):
        for x, h, c, t in ((-.16, .5, '#c98f5a', .1), (.17, .37, '#b4604f', -.12), (.14, .62, '#d8c48a', .08), (-.19, .32, '#8fae8c', 0)): f = lambda a, b: z(a, b) + .003; F.plate([(x + .036 * a - t * .036 * b, h + .036 * b + t * .036 * a) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], f, .01, c, .06); [F.box_(x + a * .037, h + b * .037, .02 if b else .012, .012 if b else .02, f, .014, 'cream', 0) for a, b in ((-1, 0), (1, 0), (0, 1), (0, -1))]
    F.arms(B, w=.95, hw=.92); F.face(jaw=1.02, chin=1.0, cheek=1.6, nose=.8, shut=2, my=.892, mw=.028, mend=.004, browin=.006, blush='#dca088')
    F.hair(360, lo=.88, side=.01, locks=[[(-.02, .1, 1.17, .044), (-.085, .145, 1.1, .038), (-.115, .15, 1.035, .013)], [(0, .11, 1.17, .04), (-.02, .158, 1.105, .034), (-.034, .166, 1.055, .012)], [(.03, .11, 1.17, .042), (.055, .155, 1.1, .036), (.06, .162, 1.04, .013)], [(.05, .1, 1.17, .042), (.11, .135, 1.09, .036), (.135, .14, 1.02, .012)], [(-.15, .0, .97, .05), (-.19, .02, .9, .034), (-.2, .05, .85, .01)], [(.15, .0, .97, .05), (.19, .02, .9, .034), (.2, .05, .85, .01)]])
    with F.on(HD, 'head'):    # a nightcap that falls to one side
        lathe(F, [(1.075, .182, .178, -.004), (1.08, .204, .2, -.004), (1.105, .214, .208, -.004), (1.142, .21, .204, -.004), (1.165, .182, .178, -.004)], '#efe7da', 16)
        PT = [(0, -.006, 1.14, .186), (-.004, -.008, 1.2, .172), (-.018, -.01, 1.262, .148), (-.05, -.014, 1.322, .12), (-.105, -.02, 1.358, .096), (-.165, -.027, 1.345, .078), (-.212, -.033, 1.29, .064), (-.24, -.037, 1.225, .05), (-.256, -.04, 1.165, .036)]; m = 12; L = []
        for i, (x, y, h, r_) in enumerate(PT):
            a, b = PT[max(i - 1, 0)], PT[min(i + 1, len(PT) - 1)]; t = Vector((b[0] - a[0], 0, b[2] - a[2])).normalized(); e = Vector((-t.z, 0, t.x)) * -1; L.append([Vector((x, y, h)) + e * r_ * math.cos(TAU * j / m) + Vector((0, 1, 0)) * r_ * .97 * math.sin(TAU * j / m) for j in range(m)])
        F.loft(L, lambda i, j: ('#a9c2d6', '#7494b0')[i % 2]); F.ball((-.262, -.04, 1.11), .056, '#efe7da', n=9, k=5)
    return F.done('nell')


def dog(F, x):
    """big, grey and white, and glad to see you"""
    G, W = '#8f8b86', '#efe9dd'
    with F.joint('dogb', 'root', (x, 0, .26), 'free'), F.at(x, 0, 0):
        S = Skin(.06); S.ball(0, .08, .29, .115, .15, .12); S.limb([(0, .05, .3, .11), (0, -.14, .29, .098)]); S.limb([(0, .14, .33, .1), (0, .2, .4, .085)]); [S.limb([(.065, y, .24, .06), (.068, y + a, .12, .036), (.066, y, .035, .034)], .03) for y, a in ((.13, .006), (-.17, -.03))]; [S.ball(.066, y + .02, .022, .036, .05, .022, k=.02) for y in (.13, -.17)]
        S.put(F, 270, G, [(W, lambda p: np.minimum(p[:, 1] - .1 - np.abs(p[:, 0]) * .7, .5 - p[:, 2])), (W, lambda p: .08 - p[:, 2])], res=84)
        with F.at(0, .17, .405, rx=.5): lathe(F, [(-.018, .092, .092), (-.012, .1, .1), (.012, .1, .1), (.018, .092, .092)], '#a8412f', 12, 0)
        F.chunk(0, .262, .345, .018, .012, .02, C['gold'], n=9)
    with F.joint('dogh', 'root', (x, .2, .42), 'free'), F.at(x, .22, .46):
        S = Skin(.04); S.ball(0, .0, .015, .098, .1, .09); S.limb([(0, .06, -.02, .058), (0, .15, -.03, .044)], .03); S.ball(.045, .05, -.03, .05, .05, .04, k=.03); S.limb([(.055, -.02, .08, .034), (.078, -.02, .13, .024), (.084, -.01, .165, .006)], .02, flat=((0, 1, 0), 1.6)); S.put(F, 290, G, [(W, lambda p: np.minimum(.012 - p[:, 2] + np.maximum(0, .02 - np.abs(p[:, 0])) * 2.5, p[:, 1] - .03)), (W, blot_(.043, .085, .062, .02))], res=80)
        F.hull([(a, .186 + b, -.012 + c) for a, b, c in ((-.02, 0, .012), (.02, 0, .012), (-.012, .012, 0), (.012, .012, 0), (0, .004, -.018), (0, -.02, 0))], C['ink']); eye(F, .045, .085, .03, .0135, (.45, .88, .1), col=C['ink']); F.hull([(a, .15 + b, c) for a, b, c in ((-.018, 0, -.068), (.018, 0, -.068), (-.016, .03, -.1), (.016, .03, -.1), (0, .034, -.112), (0, .0, -.08))], '#d98078')
    with F.joint('dogt', 'root', (x, -.2, .36), 'free'):
        S = Skin(.02, sym=False); S.limb([(x, -.2, .35, .036), (x, -.3, .42, .05), (x, -.33, .52, .054), (x, -.26, .6, .038), (x, -.19, .6, .01)]); S.put(F, 110, G, [(W, lambda p: p[:, 2] - .53)], res=50)
def blot_(x, y, z, r): return lambda p: r - np.linalg.norm(np.abs(p * P(1, 0, 0)) + p * P(0, 1, 1) - P(x, y, z), axis=1)


def fur(F, L, r, n, col='#e2d7c1', W=None, space='body', res=64):
    """a thick roll of fur along points: fat, thin, fat, thin"""
    P_ = [Vector(p) for p in L]; m = len(P_); ring = (P_[0] - P_[-1]).length < 2.2 * (P_[1] - P_[0]).length; R = []
    for i in range(m + ring):
        p = P_[i % m]; t = ((P_[(i + 1) % m] if ring or i < m - 1 else p) - (P_[(i - 1) % m] if ring or i else p)).normalized(); u = Vector((0, 0, 1)) if abs(t.z) < .8 else Vector((0, 1, 0)); a = t.cross(u).normalized(); b = a.cross(t); k = r * (1.2 if i % 2 else .86)
        R.append([p + a * math.cos(TAU * (j + .5 * (i % 2)) / 6) * k + b * math.sin(TAU * (j + .5 * (i % 2)) / 6) * k * 1.05 for j in range(6)])
    with F.on(W or F.wCloth, space): F.loft(R, col, caps=not ring)


def sigrun():
    """fur, two braids and a dog that is bigger than it thinks"""
    F = Fig(CAST['sigrun'], 22); FU, L, LD = '#e2d7c1', '#8a5a3c', '#6d4530'; H = F.Q['hair']; F.legs(trousers='#5a4a3c', boot='#6b5440', top=.28, cuff='#e6dcc8'); F.shirt('#7a3f36', None, '#5a4a3c')
    R = [(.28, .238, .209), (.43, .212, .183), (.56, .208, .179), (.68, .2, .161), (.76, .171, .133), (.8, .112, .1)]; z = F.cloth(R, L, FU, fold=(6, .025, .5), n=20, th=.024, dip=0); n = 16
    fur(F, [(.236 * pw(math.sin(TAU * j / n), .85), .207 * pw(math.cos(TAU * j / n), .85), .288) for j in range(n)], .036, 230, res=84); fur(F, [(0, z(0, h) + .004, h) for h in [.33 + .052 * i for i in range(9)]], .03, 110)
    with F.on(F.wT):
        for h in (.44, .55, .66): F.beam([(-.05, z(.05, h) + .03, h - .006), (0, z(0, h) + .045, h + .004), (.05, z(.05, h) + .03, h - .006)], .0125, '#f4efe2', n=6, end=.009); [F.beam([(q * .04, z(.04, h) + .032, h), (q * .085, z(.085, h) + .012, h)], .007, LD, n=4) for q in (-1, 1)]
    F.arms(L, w=1.08, hand='#6d4530'); [fur(F, [(X(q, .44) + .066 * math.cos(TAU * j / 9), .004 + .068 * math.sin(TAU * j / 9), .44) for j in range(9)], .034, 100, W={'elbow' + ('1' if q > 0 else '0'): 1}, res=40) for q in (-1, 1)]; F.pockets(z, .35, '#7d5136', FU, .09)
    n = 16; fur(F, [((.165 - .01 * math.cos(a)) * math.sin(a), -.03 + .145 * math.cos(a), .81 - .03 * max(0, math.cos(a))) for a in [TAU * j / n for j in range(n)]], .05, 210, W={'torso': 1})
    F.face(iris='#5a9ad0', jaw=1.0, chin=1.1, square=.4, cheek=1.2, nose=.95, lash=1, eye='#2f4256', freckles='#d08e6c', my=.892, mw=.038, mend=.004)
    F.hair(230, dome=False, backs=3, lo=.95, locks=[[(q * .06, .12, 1.09, .036), (q * .115, .135, 1.05, .034), (q * .15, .1, .98, .03), (q * .155, .07, .92, .02)] for q in (-1, 1)])
    for q in (-1, 1): F.braid([(q * (.15 + .01 * i), .055 + min(3, i) * .034, .91 - i * .046) for i in range(5)], .054, .04, H, None, '#a8412f')
    n = 16; fur(F, [(.185 * math.sin(TAU * j / n), .18 * math.cos(TAU * j / n), 1.1) for j in range(n)], .05, 250, W=HD, space='head', res=76)
    with F.on(HD, 'head'): lathe(F, [(1.12, .19, .184, -.006), (1.2, .176, .172, -.008), (1.25, .12, .118, -.01), (1.27, .03, .03, -.01)], L, 14)
    dog(F, -.46); return F.done('sigrun')


def mapmaker():
    """he has drawn every coast twice, and got it wrong once"""
    F = Fig(CAST['mapmaker'], 23); B, BD, BL = '#9c6f4a', '#7f5839', '#b08258'; F.legs(trousers='#6a5a48', boot='#4f3e33'); zs = F.shirt('#efe7da', None, '#6a5a48')
    R = [(.17, .24, .215), (.21, .232, .206), (.3, .214, .188), (.45, .192, .168), (.6, .184, .155), (.74, .168, .132), (.8, .112, .1)]; z = F.cloth(R, B, '#d8c49a', open=.055, edge=BD, fold=(6, .045, .7), n=20, th=.022); F.W = F.wCloth; F.edges(z, .05, [.156, .3, .45, .6, .74], .032, BL)
    with F.on(F.wT):
        F.loft([[(x, zs(x, h) + .01, h) for x in (-w, -w / 3, w / 3, w)] + [(x, zs(x, h) - .004, h) for x in (w, w / 3, -w / 3, -w)] for h, w in ((.425, .06), (.45, .078), (.6, .078), (.66, .078))], '#74495a'); [F.plate([(q * .078, .65), (q * .01, .6), (q * .078, .74)], lambda x, h: zs(x, h) + .004, .014, '#86586a', .05) for q in (-1, 1)]; [F.chunk(0, zs(0, h) + .014, h, .009, .007, .009, C['gold'], n=6) for h in (.47, .52, .57)]; tube(F, [(-.062, .152, .54), (-.03, .166, .5), (.01, .17, .487), (.062, .152, .535)], (.0055,) * 4, C['gold'], 4)
    F.collar(BL, .72); F.lapels(BL); F.pockets(z, .3, '#90643f', BL); F.arms(B, cuff=BL, w=.97, tip='#4a5f8a', tipz=.288)     # (ink on his fingers)
    zf = F.face(iris='#8a6844', jaw=.9, chin=.9, cheek=.6, nose=1.1, nosec='#d8906c', brow='#f1ede4', browin=.006, my=.893, mw=.03, mz=lambda x, h: .15, mend=.006); tache(F, '#f1ede4', .92, y=.158)
    with F.on(HD, 'head'):
        y = zf(.078, .958) + .018; n = 12
        for q in (-1, 1): ring = [[(q * .078 + r * math.cos(TAU * j / n), y + e, .958 + r * math.sin(TAU * j / n)) for r, e in ((.049, -.006), (.059, -.006), (.059, .006), (.049, .006))] for j in range(n)]; F.loft(ring + [ring[0]], C['gold'], caps=False); F.beam([(q * .134, y - .012, .965), (q * .166, .1, .975), (q * .17, -.0, .98)], .005, C['gold'], n=4)
        F.beam([(-.02, y, .964), (.02, y, .964)], .005, C['gold'], n=4)
        F.dye = 6; g = F.hrings[-1][1]; F.loft([[(x * k, y * k + y_, h + .01 * (y < 0) * (1.12 < h < 1.15)) for x, y in g] for h, k, y_ in ((1.11, 1.0, 0), (1.142, .93, -.004), (1.172, .72, -.012), (1.186, .36, -.016))], F.Q['skin']); F.dye = 0
        for x, y, h, r_ in ((.168, .0, 1.03, .042), (.182, -.02, .975, .052), (.17, -.085, 1.035, .05), (.158, -.1, .96, .054), (.1, -.145, 1.03, .052), (.092, -.15, .955, .052)): [F.ball((q * x, y, h), (r_, r_, r_ * .92), F.Q['hair'], (.4 * q, .3, 0), 7, 4) for q in (-1, 1)]
        F.ball((0, -.165, 1.03), .052, F.Q['hair'], n=7, k=4); F.ball((0, -.168, .955), .05, F.Q['hair'], n=7, k=4)
    with F.on({'torso': 1}):      # charts in a case on his back
        for x, h, c in ((-.05, .98, '#efe0bd'), (0, 1.05, '#e6d3a8'), (.05, .94, '#f2e6c8')): F.beam([(x, -.212, .45), (x * 1.5, -.2, h)], .026, c, n=8); F.beam([(x * 1.5, -.2, h - .001), (x * 1.5, -.2, h + .002)], .015, '#c9b184', n=7)
        lathe(F, [(.41, .07, .045, -.214), (.42, .092, .058, -.214), (.66, .098, .064, -.208), (.67, .104, .07, -.208), (.69, .104, .07, -.206), (.692, .09, .056, -.206)], '#6b4630', 12)
    with F.joint('chart', 'torso', (0, 0, 0), 'free'):
        n = 8; f = lambda x: .01 * math.cos(x * 16); L = [[(-.15 + .3 * i / n, f(-.15 + .3 * i / n) + e, h) for h, e in ((-.1, 0), (.1, 0), (.1, .006), (-.1, .006))] for i in range(n + 1)]; F.loft(L, '#f0e2bf')
        for q in (-1, 1): F.beam([(q * .156, .004, -.11), (q * .156, .004, .11)], .016, '#e2cf9f', n=7)
        g = lambda x, h: f(x) + .006
        for P_, c in ((((-.1, -.01), (-.05, -.05), (-.01, -.02), (-.03, .035), (-.08, .045)), '#8fae7a'), (((.03, .02), (.09, .0), (.1, .055), (.05, .07)), '#8fae7a'), (((.0, -.07), (.05, -.082), (.04, -.055)), '#8fae7a')): F.plate(P_, g, .004, c, 0)
        F.beam([(-.03, .02, -.0), (.02, .012, -.035), (.06, .006, .0), (.075, .012, .03)], .004, '#c8432f', n=3)
    return F.done('mapmaker')


PEOPLE = {'pip': pip(), 'pipsea': pip(True), 'pipgrown': pipgrown, 'mother': mother, 'vane': vane, 'witch': witch, 'bertel': bertel, 'maud': maud, 'ottilie': ottilie, 'fergus': fergus, 'yiannis': yiannis, 'nell': nell, 'sigrun': sigrun, 'mapmaker': mapmaker}
MODELS = {'cast ' + k: ('person', f, 0) for k, f in PEOPLE.items()}
LEVELS = {k: None for k in MODELS}
