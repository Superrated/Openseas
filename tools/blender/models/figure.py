"""Somebody, in one skin on the captain's bones (js/people/cast.js). Drawn for the captain's body, standing straight, arms down; then every point goes to the body of who it is (CAST in cast.py).
x right, y to the front, z up, about 1.25 high. A part follows bones: F.W, a rule or {bone: how much}. What moves by itself on somebody (a brow, a lid, a cat) is a joint of its own: with F.joint(...)."""
from skin import *
import json

BONES = 'body hips torso neck head hem tail0 tail1 tail2 arm0 elbow0 hand0 leg0 knee0 arm1 elbow1 hand1 leg1 knee1'.split()
J = dict(hip=.4, knee=.215, sh=.752, shX=.165, elbow=.57, neck=.775, head=.81)
C_ = dict(coat='#efbd4b', coatD='#d3a03a', coatL='#f4c95f', lining='#b98a2f', white='#efe7da', stripe='#3b4f7a', navy='#33456b', navyD='#283756', navyL='#40557f', gold='#f0bd45', ink='#2b2624', boot='#5f504a', bootD='#493c38', button='#4b4240', red='#b5452f', redD='#a23c29')
def sm(a, b, v): t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t)
def X(k, z): return k * (J['shX'] - .004 + (J['sh'] - z) * .12)
def P(*a): return np.array(a, float)
def pw(v, e): return math.copysign(abs(v) ** e, v)


class Fig(Model):
    def __init__(self, Q, seed=1):
        self.Q, self.W, self.space, self.J, self.loc = Q, {'torso': 1}, 'body', [], None
        super().__init__(seed); self.dl = self.bm.verts.layers.deform.new('w'); self.ll = self.bm.verts.layers.float_vector.new('loc'); self.il = self.bm.verts.layers.int.new('own')
        self.edge = .6; self.wear = 1.1

    # the captain's body to this one
    def Y(s, z): Q = s.Q; return z * Q['hl'] / .4 if z < .4 else Q['hl'] + (z - .4) * Q['tl'] / .375 if z < .775 else Q['hl'] + Q['tl'] + z - .775
    def place(s, p, space):
        Q = s.Q; x, y, z = p
        if space == 'body': w = Q['wh'] + (Q['ws'] - Q['wh']) * max(0, min(1, (z - .4) / .35)); return Vector((x * w, y * Q['d'], s.Y(z)))
        if space == 'head': h = Q['hs']; return Vector((x * h, y * h, s.Y(.81) - Q['nk'] + (z - .81) * h))
        return Vector(p)

    def _add(s, part, *a, **o):
        n0 = len(s.bm.verts); super()._add(part, *a, **o); s.bm.verts.ensure_lookup_table()
        for i in range(n0, len(s.bm.verts)):
            v = s.bm.verts[i]; p = v.co.copy(); W = s.W(*p) if callable(s.W) else s.W
            for b, w in W.items():
                if w > .004: v[s.dl][BONES.index(b) if b in BONES else len(BONES) + [q[0] for q in s.J].index(b)] = w
            if s.loc is not None: v[s.ll] = p - s.loc; v[s.il] = 1
            v.co = s.place(p, s.space)

    @contextlib.contextmanager
    def on(s, W, space='body'):
        """what is built inside follows these bones, and is drawn for that part of the body: body, head, or free"""
        k = s.W, s.space; s.W, s.space = W, space; yield; s.W, s.space = k

    @contextlib.contextmanager
    def joint(s, name, parent, at, space='head'):
        """a joint of its own at a place (x, y, z): the code moves it. parent: head, torso, or root (it does not move along)"""
        base = {'head': (0, 0, .81), 'root': (0, 0, 0)}.get(parent, (0, 0, 0)); s.J.append([name, parent, [round(at[0] - base[0], 4), round(at[2] - base[2], 4), round(base[1] - at[1], 4)]])
        k = s.W, s.space, s.loc; s.W, s.space, s.loc = {name: 1}, space, Vector(at); yield; s.W, s.space, s.loc = k

    def done(s, name, shade=.42, reach=.16, rays=56, **o):
        def post(bm):
            for v in bm.verts:
                if v[s.il]: v.co = v[s.ll]
        nm = [q[0] for q in s.J]; flat = {len(BONES) + i for i, q in enumerate(nm) if q[:3] in ('lid', 'bro', 'mou', 'smi', 'ope')}; still = {BONES.index(b) for b in 'body hips torso neck head hem tail0 tail1 tail2'.split()}
        own = lambda f: any(k in flat for v in f.verts for k in v[s.dl].keys())
        may = lambda f: all(k in still for v in f.verts for k in v[s.dl].keys()) or (max(v.co.z for v in f.verts) > s.Y(.27) and not any(k > 8 and k not in (15, 10) for v in f.verts for k in v[s.dl].keys()))   # (under a coat; not an arm, a shin)
        ob = s.finish(name, shade=shade, reach=reach, rays=rays, wet=None, rise=(.95, 1.05), hide=may, ghost=own, post=post, **o); ob['joints'] = json.dumps(s.J); return ob

    # ------------------------------------------------------------ rules: what follows what
    def wT(s, x, y, z): h = .75 * sm(.49, .41, z); return {'torso': 1 - h, 'hips': h}
    def wLeg(s, k):
        i = '1' if k > 0 else '0'
        def f(x, y, z): a = sm(J['knee'] + .035, J['knee'] - .03, z); h = .5 * sm(J['hip'] - .05, J['hip'] + .02, z); return {'leg' + i: max(0, 1 - a - h), 'knee' + i: a, 'hips': h}
        return f
    def wArm(s, k):
        i = '1' if k > 0 else '0'
        def f(x, y, z): e = sm(J['elbow'] + .035, J['elbow'] - .035, z); t = .4 * sm(J['sh'], J['sh'] + .045, z); return {'arm' + i: max(0, 1 - e - t), 'elbow' + i: e, 'torso': t}
        return f
    def wCloth(s, x, y, z):
        if z > .44: return s.wT(x, y, z)
        d = sm(.42, .12, z); r = sm(-.07, .07, x); lg = .45 * d * (.4 + .6 * sm(-.1, .08, y)); return {'hips': 1 - d, 'hem': d - lg, 'leg1': lg * r, 'leg0': lg * (1 - r)}
    def wTail(s, x, y, z): a = sm(1.0, .88, z); b = sm(.88, .74, z); return {'tail0': 1 - a, 'tail1': a - b, 'tail2': b}
    def wBraid(s, x, y, z): h = sm(.8, .94, z); return {'head': h, 'torso': 1 - h}

    # ------------------------------------------------------------ parts
    def plate(s, L, f, th, col, bev=.06, deep=.004, dome=None):
        """a flat shape of (x, z) lying on y = f(x, z)"""
        m = [sum(p[i] for p in L) / len(L) for i in (0, 1)]; A = [(x, f(x, z) - deep, z) for x, z in L]; B = [(x + (m[0] - x) * bev, f(x, z) + th, z + (m[1] - z) * bev) for x, z in L]; s.loft([A, B], col)
    def box_(s, x, z, w, h, f, th, col, bev=.08, **o): s.plate([(x - w / 2, z - h / 2), (x + w / 2, z - h / 2), (x + w / 2, z + h / 2), (x - w / 2, z + h / 2)], f, th, col, bev, **o)

    def ring(s, R, z):
        for a, b in zip(R, R[1:]):
            if z <= b[0]: break
        t = max(0, min(1, (z - a[0]) / (b[0] - a[0]))); g = lambda q, i: q[i] if len(q) > i else 0; return [z] + [g(a, i) + (g(b, i) - g(a, i)) * t for i in (1, 2, 3)]
    def front(s, R, bx=.2):
        """the front of cloth cut to R at (x, z)"""
        p = 2 / (1 - bx)
        def f(x, z): _, rx, ry, y = s.ring(R, z); return y + ry * max(.001, 1 - min(.999, abs(x) / rx) ** p) ** (1 / p)
        return f

    def cloth(s, R, col, lining=None, open=None, fold=(7, .05, .4), n=16, th=.018, box=.2, dip=.012, band=None, edge=None, up=.5, rag=0, W=None, bandh=0):
        """cloth with a thickness round the body, from the hem up: R = [(z, half width, half depth, y), ...]. open: half the gap in front, a number or f(z). fold: how many, how deep, turned: it falls in folds below the belt"""
        e = 1 - box; m, dp, ph = fold
        def pt(a, r, ins):
            z, rx, ry, y0 = (*r, 0, 0)[:4]; q = 1 + dp * sm(.47, .16, z) * math.cos(m * a + ph) ; hem = z == R[0][0]
            return ((rx * q - ins) * pw(math.sin(a), e), y0 + (ry * q - ins) * pw(math.cos(a), e), z - (dip * math.cos(a) - rag * math.sin(a * 7 + 1) if hem else 0))
        with s.on(W or s.wCloth, s.space):
            if open is None:
                A = [TAU * j / n for j in range(n)]; T = [r for r in R if r[0] < up]; L = [[pt(a, r, th) for a in A] for r in T[::-1]] + [[pt(a, r, 0) for a in A] for r in R]; k = len(T)
                s.loft(L, lambda i, j: (lining or col) if i < k else band if band and i < k + 1 and bandh else col, caps=False)
            else:
                g = open if callable(open) else (lambda z: open); L = []
                for r in R: a0 = math.asin(min(.95, g(r[0]) / r[1]) ** (1 / e)); A = [a0 + (TAU - 2 * a0) * j / n for j in range(n + 1)]; L.append([pt(a, r, 0) for a in A] + [pt(a, r, th) for a in A[::-1]])
                s.loft(L, lambda i, j: col if j < n else (edge or col) if j in (n, 2 * n + 1) else (lining or col))
        return s.front(R, box)

    def edges(s, f, x, Z, w, col, th=.014):
        for q in (-1, 1):
            for a, b in zip(Z, Z[1:]): s.plate([(q * x, a), (q * (x + w), a), (q * (x + w), b), (q * x, b)], f, th, col, bev=0)

    def legs(s, trousers=None, roll=None, boot=None, top=.178, cuff=None, sole='#3a302b', bare=None, slipper=False):
        for q in (-1, 1):
            i = '1' if q > 0 else '0'; kn = {'knee' + i: 1}
            if bare:
                S = Skin(.025, sym=False); S.limb([(q * .086, 0, .4, .062), (q * .094, .002, .215, .046), (q * .098, -.006, .15, .047), (q * .1, -.004, .06, .034)]); S.ball(q * .106, .032, .026, .048, .088, .03); S.ball(q * .1, -.02, .035, .036, .04, .036)
                for t in range(4): S.ball(q * (.078 + .02 * t), .116 - .006 * t * (1 if t else 0), .018, .0125, .016, .014, k=.004)
                s._floor(S)
                with s.on(s.wLeg(q)): S.put(s, 170, bare, res=70)
                continue
            if trousers:
                S = Skin(.03, sym=False); tall = boot and top > .2; S.limb([(q * .074, 0, .43, .09), (q * .09, .004, .33, .083)] + ([(q * .095, .002, top - .03, .068)] if tall else [(q * .096, .002, .215, .077), (q * .102, -.004, .15, .074)])); tall or S.ball(q * .1, .03, .2, .055, .055, .02, k=.02); S.ball(q * .108, -.03, .245, .05, .055, .018, k=.02)
                with s.on(s.wLeg(q)): S.put(s, 90, trousers, res=50)
            if roll:
                with s.on(kn): s.loft([[(q * .1 + r * 1.0 * math.cos(TAU * j / 10), r * math.sin(TAU * j / 10), z) for j in range(10)] for r, z in ((.074, .165), (.09, .172), (.093, .2), (.088, .225), (.074, .23))], roll)
            if boot:
                S = Skin(.035, sym=False); S.limb([(q * .101, -.002, top, .07), (q * .106, -.008, .1, .063), (q * .108, -.008, .06, .062)]); S.ball(q * .114, .062, .085, .08, .102, .085); S.ball(q * .11, -.03, .06, .068, .068, .07); S.ball(q * .108, .01, .125, .05, .05, .018, k=.02); s._floor(S, .012)
                with s.on(kn):
                    S.put(s, 110, boot, res=56)
                    O = [(q * .114 + .083 * pw(math.cos(TAU * (j + .5) / 12), .7), .034 + .132 * pw(math.sin(TAU * (j + .5) / 12), .7)) for j in range(12)]; s.loft([[(x, y, z) for x, y in O] for z in (0, .026)], sole)
                    if cuff: s.loft([[(q * .1 + r * math.cos(TAU * j / 10), r * 1.05 * math.sin(TAU * j / 10), z) for j in range(10)] for r, z in ((.072, top - .05), (.09, top - .044), (.096, top - .004), (.09, top + .008), (.07, top + .002))], cuff)
                    else: s.loft([[(q * .101 + r * math.cos(TAU * j / 10), r * 1.05 * math.sin(TAU * j / 10), z) for j in range(10)] for r, z in ((.066, top - .022), (.078, top - .018), (.078, top + .004), (.064, top + .006))], boot, 1.12)
    def _floor(s, S, z0=0):
        f = S.dist; S.dist = lambda p: np.maximum(f(p), z0 - p[:, 2])

    def shirt(s, a, b=None, belt=None, skin=None, z0=.43, n=12):
        T = [(.385, .135, .115), (.47, .148, .126), (.6, .152, .127), (.72, .142, .116), (.775, .1, .092)]; R = [s.ring(T, .479 + .0322 * i) for i in range(10)]; R = [s.ring(T, .415), s.ring(T, .445)] + R
        with s.on(s.wT): s.loft([[(rx * pw(math.sin(TAU * j / n), .82), y + ry * pw(math.cos(TAU * j / n), .82), z) for j in range(n)] for z, rx, ry, y in R], lambda i, j: (belt or a) if i < 2 else (b if b and i % 2 else a), caps=False)
        with s.on({'neck': 1}): s.loft([[(r * math.cos(TAU * j / 9), .006 + r * .95 * math.sin(TAU * j / 9), z) for j in range(9)] for r, z in ((.096, .745), (.084, .775), (.074, .86))], skin or s.Q['skin'], caps=False)
        return s.front(T, .18)

    def hand(s, q, col, w=1.0, fist=False, tip=None, tipz=.325):
        """a mitten with a thumb: nobody this size has fingers"""
        i = '1' if q > 0 else '0'; c = s.place((q * .207, .004, .42), 'body') + Vector((0, .004, -.045)); w *= 1.12; S = Skin(.02, sym=False)
        S.ball(c.x, c.y, c.z, .04 * w, .052 * w, .054 * w); S.limb([(c.x, c.y, c.z + .06, .034 * w), (c.x, c.y, c.z, .036 * w)]); S.limb([(c.x - q * .012, c.y + .034 * w, c.z + .02, .019 * w), (c.x - q * .02, c.y + .066 * w, c.z - .002, .018 * w)], .008)
        with s.on({'hand' + i: 1}, 'free'): S.put(s, 84, col, [(tip, lambda p: c.z - .034 - p[:, 2])] if tip else (), res=44)

    def arms(s, sleeve, stripe=None, cuff=None, w=1.0, short=None, hand=None, hw=1.0, cufftop=.474, fist=(), skin=None, tip=None, n=110, tipz=.325):
        w = max(1.0, w * 1.04); skin = skin or s.Q['skin']
        for q in (-1, 1):
            lo = short or .44; S = Skin(.03, sym=False); S.limb([(X(q, .775), 0, .77, .05 * w), (X(q, .74), 0, .735, .067 * w), (X(q, .66), 0, .66, .071 * w)] + ([(X(q, lo), 0, lo + .03, .076 * w)] if short else [(X(q, .57), -.003, .57, .06 * w), (X(q, .46), .003, .46, .054 * w)]), flat=((1, 0, 0), 1.07))
            if not short:
                for z, y, r in ((.6, .035, .05), (.552, -.03, .046), (.5, .03, .044)): S.ball(X(q, z), y, z, r * w, .034 * w, .016, rot=(.4, 0, 0), k=.022)
            with s.on(s.wArm(q)):
                if stripe:   # (knitted: ring by ring)
                    T = [(.452, .046, .048), (.55, .058, .06), (.66, .069, .07), (.735, .066, .07), (.775, .05, .054), (.795, .026, .03)]; Z = [.452] + [.4585 + .033 * i for i in range(10)] + [.778, .797]; m = 11
                    s.loft([[(X(q, z) + r[1] * w * math.cos(TAU * j / m), .003 + r[2] * w * math.sin(TAU * j / m), z) for j in range(m)] for z in Z for r in [s.ring(T, z)]], lambda i, j: stripe if i % 2 else sleeve)
                else: S.put(s, n, sleeve, res=64)
                if short:
                    A = Skin(.02, sym=False); A.limb([(X(q, .62), 0, .64, .05), (X(q, .55), -.002, .55, .047), (X(q, .5), .004, .5, .046), (X(q, .43), .004, .43, .036)]); A.put(s, 80, skin, res=50)
                    s.loft([[(X(q, lo) + r * w * math.cos(TAU * j / 10), r * w * 1.02 * math.sin(TAU * j / 10), z) for j in range(10)] for r, z in ((.066, lo - .004), (.083, lo), (.084, lo + .026), (.072, lo + .03))], cuff or sleeve, .97)
            if cuff and not short:
                c = X(q, .44)
                with s.on({'elbow' + ('1' if q > 0 else '0'): 1}): s.loft([[(c + q * (cufftop - .44) * -.05 + r * w * pw(math.cos(TAU * (j + .5) / 10), .85), .004 + r * w * 1.04 * pw(math.sin(TAU * (j + .5) / 10), .85), z) for j in range(10)] for r, z in ((.05, .412), (.069, .406), (.073, .42), (.071, cufftop - .006), (.064, cufftop + .006), (.052, cufftop + .004))], cuff)
            s.hand(q, hand or skin, hw * 1.02, q in fist, tip, tipz)

    def collar(s, col, a=.7, h=.852, w=1.0):
        """stands up behind and folds over"""
        n = 10; L = []
        for z, rx, ry, y, d in ((.768, .13, .11, -.004, .1), (h - .004, .16 * w, .128 * w, -.012, .14), (h + .006, .176 * w, .142 * w, -.012, .13), (h - .02, .19 * w, .154 * w, -.012, .12), (.77, .18 * w, .152 * w, -.008, 0), (.768, .155, .13, -.006, .04)): A = [a + d + (TAU - 2 * a - 2 * d) * j / n for j in range(n + 1)]; L.append([(rx * pw(math.sin(t), .9), y + ry * pw(math.cos(t), .9), z) for t in A])
        with s.on({'torso': 1}): s.loft([[L[i][j] for i in range(6)] for j in range(n + 1)], col)
    def lapels(s, col, low=.722, th=.024):
        for q in (-1, 1):
            f = lambda x, z: .143 - max(0, z - .74) * .35 - max(0, abs(x) - .09) * .55
            with s.on({'torso': 1}): s.plate([(q * a, b) for a, b in ((.056, low), (.092, low + .008), (.152, .78), (.192, .828), (.174, .858), (.122, .845), (.084, .79))], f, th, col, bev=.07)
    def pockets(s, f, z, col, flap, h=.11):
        for q in (-1, 1):
            g = lambda x, zz: f(.125, zz) + (f(.19, zz) - f(.125, zz)) * (abs(x) - .125) / .065 + .012
            with s.on(s.wCloth): s.plate([(q * .122, z), (q * .21, z + .013), (q * .2, z + h), (q * .122, z + h - .008)], g, .014, col, .05, .04); s.plate([(q * .114, z + h - .026), (q * .212, z + h - .012), (q * .2, z + h + .036), (q * .117, z + h + .026)], g, .03, flap, .08, .04)
    def buttons(s, f, L, col, w=.027):
        with s.on(s.wT):
            for x, z in L: y = f(x, z); s.loft([[(x + r * math.cos(TAU * (j + .5) / 6), y + e, z + r * math.sin(TAU * (j + .5) / 6)) for j in range(6)] for r, e in ((w * .62, -.004), (w * .62, .009), (w * .38, .015))], col)
    def belt(s, R, z, h, col, buckle=None, n=16):
        L = []
        for d, e in ((-.5, .002), (-.5, .012), (.5, .012), (.5, .002)): r = s.ring(R, z + h * d); L.append([((r[1] + e) * pw(math.sin(TAU * j / n), .8), r[3] + (r[2] + e) * pw(math.cos(TAU * j / n), .8), r[0]) for j in range(n)])
        with s.on(s.wT):
            s.loft(L, col, caps=False)
            if buckle: f = s.front(R); s.box_(0, z, .056, h * 1.2, lambda x, zz: f(0, z) + .008, .014, buckle, .1); s.box_(0, z, .028, h * .6, lambda x, zz: f(0, z) + .02, .005, col, .05)
    def kerchief(s, col, dark, w=1.0, tip=.69, knot=False):
        with s.on({'torso': 1}):
            S = Skin(.03); n = 9
            for j in range(n): a = TAU * j / n; a2 = TAU * (j + 1) / n; S.limb([(.122 * w * math.sin(a), .008 + .11 * w * math.cos(a), .795 + .012 * math.cos(a * 2), .036), (.122 * w * math.sin(a2), .008 + .11 * w * math.cos(a2), .795 + .012 * math.cos(a2 * 2), .036)])
            S.put(s, 150, col, res=56); s.plate([(-.07 * w, .8), (.07 * w, .8), (.014, tip), (-.016, tip - .006)], lambda x, z: .135 * w + (.8 - z) * .12 - abs(x) * .25, .024, dark); s.chunk(0, .158 * w, .79, .026, .02, .024, dark, n=9)

    # ------------------------------------------------------------ the head: his plain block, and faces as they were
    def face(s, jaw=1, chin=1, nose=1, nosec=None, ears=True, ex=.0715, ey=.988, ew=.025, eh=.049, eye='#2b2624', shut=None, lash=0, freckles=None, blush=None, brow=None, browt=.027, browin=0, browout=0, my=.9, mw=.034, mz=None, lip='#7d3a34', mend=0, lidc=None, acts=True, tired=False):
        Q = s.Q; bx = .1; j2 = .55 + .45 * jaw; HR = [(.822, .098 * j2 * (.5 + .5 * chin), .092, .01), (.862, .143 * j2, .13, .004), (.93, .163 * j2, .15, 0), (1.03, .158, .149, 0), (1.11, .147, .141, 0)]; zf = s.front(HR, bx); n = 16; hd = {'head': 1}; mz = mz or zf; ink = eye; ew *= 1.95; eh *= 1.6; ex += .0065; ey -= .03; my -= .006
        mix = lambda a, b, t: '#%02x%02x%02x' % tuple(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (1, 3, 5))
        oval = lambda x, z, w, h: [(x + w * a, z + h * b) for a, b in ((-.27, -.5), (.27, -.5), (.5, -.27), (.5, .27), (.27, .5), (-.27, .5), (-.5, .27), (-.5, -.27))]
        with s.on(hd, 'head'):
            s.loft([[(rx * pw(math.sin(TAU * (j + .5) / n), 1 - bx), y + ry * pw(math.cos(TAU * (j + .5) / n), 1 - bx), z) for j in range(n)] for z, rx, ry, y in ((.812, .05, .05, .012), *HR)], Q['skin'])
            if ears:
                S = Skin(.01); S.ball(.158, -.004, .972, .017, .034, .042); S.ball(.17, .002, .978, .01, .016, .02, cut=True, k=.008); S.put(s, 70, Q['skin'], res=40)
            if nose:
                w = .009 + .012 * max(0, nose - .5); f = zf(0, .93); d = .012 + .022 * max(0, nose - .5); c = nosec or '#%02x%02x%02x' % tuple(round(int(Q['skin'][i:i + 2], 16) * .72 + int('ffe2c4'[i - 1:i + 1], 16) * .28) for i in (1, 3, 5))
                zz = .926; s.hull([(0, f - .004, zz + w * 1.9), (-w, f - .006, zz), (w, f - .006, zz), (0, f - .006, zz - w * .8), (-w * .5, f + d, zz + w * .2), (w * .5, f + d, zz + w * .2), (0, f + d * .8, zz + w)], c)
            for i, q in enumerate((-1, 1)):
                if shut in (i, 2): s.plate([(q * ex + a, ey + b) for a, b in ((-.03, -.008), (-.014, .006), (.014, .006), (.03, -.008), (.03, -.019), (.012, -.006), (-.012, -.006), (-.03, -.019))], zf, .009, ink, 0)
                else: s.plate(oval(q * ex, ey, ew, eh), zf, .006, ink, 0, .006); s.plate(oval(q * ex - ew * .17, ey + eh * .21, ew * .36, eh * .27), zf, .0085, '#f6efe2', 0); s.plate(oval(q * ex + ew * .16, ey - eh * .24, ew * .2, eh * .14), zf, .0082, mix(ink, '#cfd8dc', .55), 0)
                if tired: s.plate([(q * ex + a * ew, ey + b * eh) for a, b in ((-.6, .24), (.6, .24), (.62, .5), (.3, .62), (-.3, .62), (-.62, .5))], zf, .0095, mix(Q['skin'], '#8a5a5a', .18), 0); s.plate([(q * ex + a * ew, ey + b * eh) for a, b in ((-.6, .2), (.6, .2), (.64, .29), (-.62, .29))], zf, .0105, ink, 0)
                if lash: s.plate([(q * (ex - ew * .3), ey + eh * .5 + .003), (q * (ex + ew * .35), ey + eh * .5 + .003), (q * (ex + ew * .78), ey + eh * .42), (q * (ex + ew * .5), ey + eh * .25), (q * (ex + ew * .3), ey + eh * .42), (q * (ex - ew * .3), ey + eh * .44)], zf, .0075, ink, 0)
                s.plate(oval(q * (ex + .03), .902, .042, .02), zf, .0025, blush or mix(Q['skin'], '#e2604a', .42), 0)
                if freckles: [s.box_(q * x, z, .009, .009, zf, .004, freckles, 0) for x, z in ((.03, .911), (.046, .902), (.06, .912))]
        bc = brow or Q['hair']
        for i, q in enumerate((-1, 1)):
            z = ey + eh * .5 + .014; sh = .78
            with s.joint(f'brow{i}', 'head', (q * (ex + .002), .15, ey + eh * .5 + .02)): s.plate([(q * (ex - .03), z + browin), (q * (ex + .03), z - .002 + browout), (q * (ex + .017), z + browt * sh + browout), (q * (ex - .025), z + browt * sh * 1.06 + browin)], zf, .013, bc, .08)
            if shut in (i, 2): continue
            with s.joint(f'lid{i}', 'head', (q * ex, .15, ey + eh * .5 + .002)): s.plate(oval(q * ex, ey, ew + .01, eh + .01), zf, .0115, lidc or Q['skin'], 0); s.plate([(q * ex + a * ew, ey + b * eh) for a, b in ((-.6, -.02), (-.3, -.2), (.3, -.2), (.6, -.02), (.6, -.13), (.3, -.33), (-.3, -.33), (-.6, -.13))], zf, .0135, ink, 0)
        if acts:
            at = (0, .14, my)
            with s.joint('mouth', 'head', at): e = max(mend, -.004) + .006; s.plate([(-mw, my + e), (-mw * .45, my - .005), (mw * .45, my - .005), (mw, my + e), (mw * .92, my + e + .008), (mw * .4, my + .004), (-mw * .4, my + .004), (-mw * .92, my + e + .008)], mz, .008, lip, 0)
            with s.joint('smile', 'head', at): s.plate([(-mw * 1.35, my + .014), (-mw * .95, my - .012), (-mw * .4, my - .022), (mw * .4, my - .022), (mw * .95, my - .012), (mw * 1.35, my + .014)], mz, .007, '#5a2f2a', 0); s.plate([(-mw * 1.1, my + .013), (-mw * .95, my + .002), (mw * .95, my + .002), (mw * 1.1, my + .013)], mz, .01, '#fffaf0', 0)
            with s.joint('open', 'head', at): s.plate([(-mw * .7, my + .012), (-mw * .8, my - .01), (-mw * .35, my - .024), (mw * .35, my - .024), (mw * .8, my - .01), (mw * .7, my + .012)], mz, .008, '#4a2622', 0)
        return zf

    def hair(s, n=420, col=None, lo=.93, back=1.0, dome=True, locks=(), open_=(.142, .985, .13), W=None, k=.03, side=.0, res=80, face=True):
        """a head of hair that flows: a cap of it, down to lo behind, and locks: [(x, y, z, r), ...] each. open_: half width, middle and half height of where the face is"""
        S = Skin(k, sym=False)
        if dome: S.ball(0, -.014, 1.085, .188, .18, .162)
        if not dome: S.limb([(-.06, -.055 * back, 1.02, .125), (-.06, -.055 * back, lo + .06, .12)], .05); S.limb([(.06, -.055 * back, 1.02, .125), (.06, -.055 * back, lo + .06, .12)], .05)
        else: S.limb([(0, -.045 * back, 1.06, .135), (0, -.045 * back, lo + .05, .125)], .05); t = 1.05 if dome else 1.01; S.limb([(-.075, -.045, t, .098 + side), (-.075, -.05, lo + .04, .09 + side)], .04); S.limb([(.075, -.045, t, .098 + side), (.075, -.05, lo + .04, .09 + side)], .04)
        if face: w, z, h = open_; S.ball(0, .2, z, w, .2, h, k=.02, cut=True)
        for L in locks: S.limb(L, .014)
        with s.on(W or {'head': 1}, 'head'): S.put(s, round(n * .72), col or s.Q['hair'], res=res)

    def braid(s, L, r0, r1, col, tie, tiec, col2=None):
        """plaited over a shoulder: beads that lie across each other"""
        S = Skin(.008, sym=False); m = len(L)
        for i, (x, y, z) in enumerate(L):
            r = r0 + (r1 - r0) * i / (m - 1); d = .012 if i % 2 else -.012
            S.ball(x + d, y, z, r * 1.0, r * .82, r * .92, rot=(0, .55 if i % 2 else -.55, 0))
        x, y, z = L[-1]; e = Vector(L[-1]) - Vector(L[-2]); T = [Vector(L[-1]) + e * t for t in (.55, .8, 1.5, 2.2)]
        with s.on(s.wBraid, 'head'):
            S.put(s, 60 * m // 2 + 60, col, res=90)
            s.chunk(*T[0], r1 * .8, r1 * .8, .018, tiec, n=12, sq=1); s.beam([T[0], T[2], T[3]], r1 * .75, col, n=6, end=.006)
