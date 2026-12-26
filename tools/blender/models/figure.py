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
        self.edge = .6; self.wear = 1.1; self.seed = seed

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

    # clean shapes, ring by ring: every facet where it is meant
    def tubes(s, R, col, n=8, turn=.5, caps=True, sq=0):
        """rings of (x, y, z, rx, ry), any colour rule"""
        s.loft([[(x + rx * pw(math.cos(TAU * (j + turn) / n), 1 - sq), y + ry * pw(math.sin(TAU * (j + turn) / n), 1 - sq), z) for j in range(n)] for x, y, z, rx, ry in R], col, caps=caps)
    def ball(s, c, r, col, rot=(0, 0, 0), n=8, k=5, pole=(0, 0, 1)):
        """a round thing of k rows; r: half sizes"""
        E = Euler(rot).to_matrix(); c = Vector(c); r = r if isinstance(r, tuple) else (r,) * 3
        s.loft([[c + E @ Vector((r[0] * math.sin(b) * math.cos(TAU * (j + .5 * (i % 2)) / n), r[1] * math.sin(b) * math.sin(TAU * (j + .5 * (i % 2)) / n), -r[2] * math.cos(b))) for j in range(n)] for i, b in enumerate([math.pi * (.13 + .74 * i / (k - 1)) for i in range(k)])], col)
    def clump(s, L, col, th=.55, c=(0, -.02, 1.02), m=5, tip=.1, fat=1.0):
        """a lock of hair: along points (x, y, z, half width), flat to the head, a ridge down its back, to a point"""
        P = [Vector(p[:3]) for p in L]; W = [p[3] for p in L]; c = Vector(c); P[0] = P[0] + (c - P[0]).normalized() * (.02 if len(L) > 2 else .008); n = len(P) - 1; Q = []
        for i in range(m + 1):
            t = i / m * n; k = min(int(t), n - 1); u = t - k; a, b, d, e = P[max(k - 1, 0)], P[k], P[k + 1], P[min(k + 2, n)]
            Q.append((.5 * ((2 * b) + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3), W[k] + (W[k + 1] - W[k]) * u))
        R = []
        for i, (p, w) in enumerate(Q):
            d = (Q[min(i + 1, m)][0] - Q[max(i - 1, 0)][0]).normalized(); o = p - c; o = (o - d * o.dot(d)).normalized(); sd = d.cross(o); w = max(w * fat, .004); h = w * th
            R.append([p + sd * w, p + sd * w * .45 + o * h, p - sd * w * .45 + o * h, p - sd * w, p - o * h * .7])
        s.loft(R, col)

    def legs(s, trousers=None, roll=None, boot=None, top=.178, cuff=None, sole='#3a302b', bare=None, slipper=False):
        Q = s.Q
        for q in (-1, 1):
            i = '1' if q > 0 else '0'; kn = {'knee' + i: 1}; tall = boot and top > .2; fx = q * .108 * Q['wh']; T = s.Y(top)
            if bare:
                with s.on(s.wLeg(q)): s.tubes([(q * .084, 0, .42, .062, .062), (q * .092, .002, .22, .054, .055), (q * .1, -.004, .06, .044, .046)], bare, 8, caps=False)
                with s.on(kn, 'free'): s.tubes([(fx, .022, 0, .044, .076), (fx, .024, .018, .05, .084), (fx, .018, .042, .044, .07), (fx, -.004, .068, .034, .036)], bare, 9)
                continue
            if trousers:
                with s.on(s.wLeg(q)): s.tubes([(q * .074, 0, .43, .092, .112), (q * .088, .003, .33, .086, .096), (q * .098, 0, top + .02 if tall else .15, .056 if tall else .066, .06 if tall else .07)], trousers, 8, caps=False, sq=.1)
            if roll:
                with s.on(kn): s.tubes([(q * .1, 0, .155, .078, .08), (q * .1, 0, .16, .094, .096), (q * .1, 0, .235, .092, .095), (q * .1, 0, .24, .076, .078)], roll, 8, sq=.1)
            if boot:
                with s.on(kn, 'free'):
                    s.tubes([(fx, .034, 0, .078, .12), (fx, .034, .026, .081, .124)], sole, 10, sq=.12)
                    s.tubes([(fx, .034, .026, .076, .116), (fx, .034, .062, .082, .119), (fx, .024, .098, .076, .1), (fx, .0, .122, .066, .07), (fx, -.006, max(T, .13), .068, .07)], boot, 10, sq=.06)
                    if cuff: s.tubes([(fx, -.006, T - .032, .07, .072), (fx, -.006, T - .028, .088, .09), (fx, -.006, T + .012, .09, .092), (fx, -.006, T + .016, .07, .072)], cuff, 9)
                    else: s.tubes([(fx, -.006, max(T, .13) - .014, .068, .07), (fx, -.006, max(T, .13) - .01, .077, .079), (fx, -.006, max(T, .13) + .008, .077, .079), (fx, -.006, max(T, .13) + .012, .06, .062)], boot, 9)
    def _floor(s, S, z0=0):
        f = S.dist; S.dist = lambda p: np.maximum(f(p), z0 - p[:, 2])

    def shirt(s, a, b=None, belt=None, skin=None, z0=.43, n=12):
        T = [(.385, .135, .115), (.47, .148, .126), (.6, .152, .127), (.72, .142, .116), (.775, .1, .092)]; R = [s.ring(T, .479 + .0322 * i) for i in range(10)]; R = [s.ring(T, .415), s.ring(T, .445)] + R
        with s.on(s.wT): s.loft([[(rx * pw(math.sin(TAU * j / n), .82), y + ry * pw(math.cos(TAU * j / n), .82), z) for j in range(n)] for z, rx, ry, y in R], lambda i, j: (belt or a) if i < 2 else (b if b and i % 2 else a), caps=False)
        with s.on({'neck': 1}): s.loft([[(r * math.cos(TAU * j / 9), .006 + r * .95 * math.sin(TAU * j / 9), z) for j in range(9)] for r, z in ((.096, .745), (.084, .775), (.074, .86))], skin or s.Q['skin'], caps=False)
        return s.front(T, .18)

    def hand(s, q, col, w=1.0, fist=False, tip=None, tipz=.325):
        """a mitten with a thumb: nobody this size has fingers"""
        i = '1' if q > 0 else '0'; c = s.place((q * .207, .004, .42), 'body') + Vector((0, .004, -.045)); w *= 1.12
        with s.on({'hand' + i: 1}, 'free'):
            s.tubes([(c.x, c.y, c.z + z, rx * w, ry * w) for z, rx, ry in ((.062, .03, .032), (.034, .036, .042), (.0, .042, .054), (-.032, .038, .05), (-.054, .02, .028))], (lambda k, j: tip if k > 1 else col) if tip and tipz > .3 else col, 8)
            if tip and tipz <= .3: s.ball((c.x + q * .012, c.y + .03, c.z - .034), (.026, .026, .026), tip, n=7, k=4)      # (a blot)
            s.loft([[Vector((c.x - q * (.014 + d) * w, c.y + (.034 + a) * w, c.z + (.022 + b) * w)) + Vector((math.cos(TAU * j / 6) * r * w, math.sin(TAU * j / 6) * r * w * .5, math.sin(TAU * j / 6) * r * w)) for j in range(6)] for a, b, d, r in ((0, -.004, 0, .017), (.018, -.006, .004, .019), (.032, -.004, .007, .015), (.04, -.002, .008, .007))], col)

    def arms(s, sleeve, stripe=None, cuff=None, w=1.0, short=None, hand=None, hw=1.0, cufftop=.474, fist=(), skin=None, tip=None, n=110, tipz=.325):
        w = max(1.0, w * 1.04); skin = skin or s.Q['skin']
        for q in (-1, 1):
            lo = short or .44; W = w * 1.04
            with s.on(s.wArm(q)):
                if stripe:   # (knitted: ring by ring)
                    T = [(.452, .05, .052), (.55, .062, .064), (.66, .074, .076), (.735, .07, .075), (.775, .053, .058), (.795, .026, .03)]; Z = [.452] + [.4585 + .033 * i for i in range(10)] + [.778, .797]; m = 9
                    s.loft([[(X(q, z) + r[1] * W * math.cos(TAU * j / m), .003 + r[2] * W * math.sin(TAU * j / m), z) for j in range(m)] for z in Z for r in [s.ring(T, z)]], lambda i, j: stripe if i % 2 else sleeve)
                else: s.tubes([(X(q, z) + q * dx, 0, z, rx * W, ry * W) for z, rx, ry, dx in (((lo, .082, .085, 0), (lo + .035, .086, .089, 0)) if short else ((.45, .066, .068, 0), (.55, .07, .073, 0))) + ((.66, .078, .082, 0), (.735, .072, .078, -.006), (.78, .05, .056, -.018), (.797, .022, .026, -.03))], sleeve, 8)
                if short:
                    s.tubes([(X(q, z), .002, z, r_, r_) for z, r_ in ((.43, .036), (.52, .046), (.62, .048))], skin, 8, caps=False)
                    s.tubes([(X(q, lo), 0, lo + z, r_ * W, r_ * W) for z, r_ in ((-.006, .07), (-.002, .088), (.028, .09), (.032, .076))], cuff or sleeve, 9)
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
            n = 12; L = []
            for r_, z in ((-.016, -.012), (.018, -.03), (.04, -.004), (.024, .028), (-.012, .034)): L.append([((.118 * w + r_) * math.sin(TAU * j / n), .006 + (.106 * w + r_) * math.cos(TAU * j / n), .795 + z - .014 * math.cos(TAU * j / n)) for j in range(n)])
            s.loft([[L[i][j % n] for i in range(5)] for j in range(n + 1)], lambda i, j: dark if i % 3 == 2 and j == 1 else col, caps=False)
            f = lambda x, z: .15 * w + (.8 - z) * .16 - abs(x) * .22; s.plate([(-.08 * w, .79), (.08 * w, .79), (.012, tip), (-.012, tip)], f, .024, col, .1)
            s.ball((0, .172 * w, .782), (.03, .024, .026), dark, n=7, k=4)

    # ------------------------------------------------------------ the head: his plain block, and faces as they were
    def skull(s, jaw=1, chin=1, cheek=1, square=0, brows=1):
        """the shape of a head: a small chin, a jaw, full cheeks low down, a dent at the temples, a flat front and a high forehead. Never a ball: each row is wide and deep in its own way, and the corners are where a face has them (beside the mouth, at the cheekbone, before the ear), so one eye lies on one facet"""
        A = (.21, .72, 1.12, 1.52, 2.1, 2.72); rows = []; lift = []
        #        z     half width                          front  back  how flat in front
        for z, w, f, b, fl in ((.796, .022 * chin + .036 * square, .098, .02, .1), (.816, .056 * chin + .042 * square, .13, .06, .2), (.85, .11 * jaw + .026 * square, .146, .1, .3), (.9, .161 * jaw + .006 * square, .155, .132, .34), (.968, .153 * (.5 + .5 * jaw), .1465, .15, .34), (1.04, .159, .151 + .004 * brows, .152, .28), (1.11, .149, .139, .141, .12)):
            g = []
            for a in A:
                d = f if a < 1.5 else b; e = 1 - (fl if a < 1.5 else .1); k = cheek * .015 * math.exp(-((a - .98) / .34) ** 2 - ((z - .9) / .034) ** 2); g.append(((w + k) * pw(math.sin(a), e), (d + k * .8) * pw(math.cos(a), e)))
            rows.append((z, [(x, y) for x, y in g] + [(-x, y) for x, y in g[::-1]]))
            up = [max(0, .905 - z) * .62 * sm(.75, 1.6, a) + (.014 * sm(.7, 1.1, a) if z == .9 else -.016 * sm(.7, 1.2, a) if z == 1.04 else 0) for a in A]; lift.append([z + u for u in up] + [z + u for u in up[::-1]])      # (the jaw climbs to the ear, the cheekbone too: no rings round a globe)
        s.hrings = rows; s.hlift = lift
        def zf(x, z):
            """the front of the face, on the facet itself"""
            for (z0, g0), (z1, g1) in zip(rows, rows[1:]):
                if z <= z1: break
            t = max(0, min(1, (z - z0) / (z1 - z0))); g = [(a[0] + (b_[0] - a[0]) * t, a[1] + (b_[1] - a[1]) * t) for a, b_ in zip(g0, g1)][:4]; x = min(abs(x), g[3][0])
            if x <= g[0][0]: return g[0][1]
            for (x0, y0), (x1, y1) in zip(g, g[1:]):
                if x <= x1: return y0 + (y1 - y0) * (x - x0) / max(1e-6, x1 - x0)
            return g[3][1]
        return zf

    def face(s, jaw=1, chin=1, nose=1, nosec=None, ears=True, ex=.0715, ey=.988, ew=.025, eh=.049, eye='#2b2624', shut=None, lash=0, freckles=None, blush=None, brow=None, browt=.027, browin=0, browout=0, my=.9, mw=.034, mz=None, lip='#7d3a34', mend=0, lidc=None, acts=True, tired=False, iris='#8a5a30', gap=False, cheek=1, square=0, brows=1):
        Q = s.Q; bx = .1; zf = s.skull(jaw, chin, cheek, square, brows); hd = {'head': 1}; mz = mz or zf; ink = eye; ew *= 1.95; eh *= 1.6; ex += .0065; ey -= .03; my -= .006
        mix = lambda a, b, t: '#%02x%02x%02x' % tuple(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (1, 3, 5))
        oval = lambda x, z, w, h: [(x + w * a, z + h * b) for a, b in ((-.27, -.5), (.27, -.5), (.5, -.27), (.5, .27), (.27, .5), (-.27, .5), (-.5, .27), (-.5, -.27))]
        s.dye = 6
        with s.on(hd, 'head'):
            s.loft([[(x, y, z) for (x, y), z in zip(g, u)] for (_, g), u in zip(s.hrings, s.hlift)], Q['skin'])
            if ears:
                S = Skin(.01); S.ball(.158, -.004, .972, .017, .034, .042); S.ball(.17, .002, .978, .01, .016, .02, cut=True, k=.008); S.put(s, 70, Q['skin'], res=40)
            if nose:
                w = .009 + .012 * max(0, nose - .5); f = zf(0, .93); d = .012 + .022 * max(0, nose - .5); c = nosec or '#%02x%02x%02x' % tuple(round(int(Q['skin'][i:i + 2], 16) * .78 + int('e07a58'[i - 1:i + 1], 16) * .22) for i in (1, 3, 5))
                zz = .926; s.hull([(0, f - .004, zz + w * 1.9), (-w, f - .006, zz), (w, f - .006, zz), (0, f - .006, zz - w * .8), (-w * .5, f + d, zz + w * .2), (w * .5, f + d, zz + w * .2), (0, f + d * .8, zz + w)], c)
            for i, q in enumerate((-1, 1)):
                if shut in (i, 2): s.plate([(q * ex + a, ey + b) for a, b in ((-.03, -.008), (-.014, .006), (.014, .006), (.03, -.008), (.03, -.019), (.012, -.006), (-.012, -.006), (-.03, -.019))], zf, .009, ink, 0)
                else:
                    o12 = [(q * ex + ew * a, ey + eh * b) for a, b in ((-.2, -.5), (.2, -.5), (.42, -.36), (.52, -.08), (.5, .24), (.3, .47), (-.3, .47), (-.5, .24), (-.52, -.08), (-.42, -.36))]
                    s.plate(o12, zf, .005, ink, 0, .006)
                    if iris:
                        s.plate(oval(q * ex, ey - eh * .07, ew * .78, eh * .72), zf, .0068, mix(iris, ink, .25), 0)
                        s.plate([(q * ex + ew * a, ey + eh * b) for a, b in ((-.3, -.22), (-.18, -.38), (.18, -.38), (.3, -.22), (.12, -.29), (-.12, -.29))], zf, .0084, mix(iris, '#ffe9c0', .42), 0)
                        s.plate(oval(q * ex, ey + eh * .0, ew * .4, eh * .42), zf, .0084, ink, 0)
                    s.plate(oval(q * ex - ew * .17, ey + eh * .22, ew * .34, eh * .27), zf, .0105, '#fbf5ea', 0); s.plate(oval(q * ex + ew * .2, ey - eh * .17, ew * .17, eh * .13), zf, .0105, '#fbf5ea' if iris else mix(ink, '#cfd8dc', .55), 0)
                if tired: s.plate([(q * ex + a * ew, ey + b * eh) for a, b in ((-.6, .24), (.6, .24), (.62, .5), (.3, .62), (-.3, .62), (-.62, .5))], zf, .0095, mix(Q['skin'], '#8a5a5a', .18), 0); s.plate([(q * ex + a * ew, ey + b * eh) for a, b in ((-.6, .2), (.6, .2), (.64, .29), (-.62, .29))], zf, .0105, ink, 0)
                if lash and shut not in (i, 2): s.plate([(q * (ex - ew * .34), ey + eh * .5), (q * (ex + ew * .34), ey + eh * .52), (q * (ex + ew * .84), ey + eh * .44), (q * (ex + ew * .58), ey + eh * .2), (q * (ex + ew * .3), ey + eh * .4), (q * (ex - ew * .34), ey + eh * .4)], zf, .009, ink, 0)
                s.plate(oval(q * (ex + .018), .888, .038, .019), zf, .006, blush or mix(Q['skin'], '#e2604a', .42), 0)
                if freckles: [s.box_(q * x, z, .009, .009, zf, .004, freckles, 0) for x, z in ((.03, .911), (.046, .902), (.06, .912))]
        s.dye = 0; bc = brow or Q['hair']
        for i, q in enumerate((-1, 1)):
            z = ey + eh * .5 + .014; sh = .78
            with s.joint(f'brow{i}', 'head', (q * (ex + .002), .15, ey + eh * .5 + .02)): s.plate([(q * (ex - .03), z + browin), (q * (ex + .03), z - .002 + browout), (q * (ex + .017), z + browt * sh + browout), (q * (ex - .025), z + browt * sh * 1.06 + browin)], zf, .013, bc, .08)
            if shut in (i, 2): continue
            with s.joint(f'lid{i}', 'head', (q * ex, .15, ey + eh * .5 + .002)): s.plate(oval(q * ex, ey, ew + .01, eh + .01), zf, .0115, lidc or Q['skin'], 0); s.plate([(q * ex + a * ew, ey + b * eh) for a, b in ((-.6, -.02), (-.3, -.2), (.3, -.2), (.6, -.02), (.6, -.13), (.3, -.33), (-.3, -.33), (-.6, -.13))], zf, .0135, ink, 0)
        if acts:
            at = (0, .14, my)
            with s.joint('mouth', 'head', at): e = max(mend, -.004) + .006; s.plate([(-mw, my + e), (-mw * .45, my - .005), (mw * .45, my - .005), (mw, my + e), (mw * .92, my + e + .008), (mw * .4, my + .004), (-mw * .4, my + .004), (-mw * .92, my + e + .008)], mz, .008, lip, 0)
            with s.joint('smile', 'head', at):
                m2 = mw * 1.25; s.plate([(-m2, my + .012), (-m2 * .8, my - .012), (-m2 * .4, my - .027), (m2 * .4, my - .027), (m2 * .8, my - .012), (m2, my + .012), (m2 * .5, my + .007), (-m2 * .5, my + .007)], mz, .007, '#7a2f2c', 0); s.plate([(-m2 * .46, my - .017), (-m2 * .2, my - .012), (m2 * .2, my - .012), (m2 * .46, my - .017), (m2 * .3, my - .0245), (-m2 * .3, my - .0245)], mz, .0095, '#e08a80', 0)
                for a, b in (((-.72, -.1), (.1, .72)) if gap else ((-.72, .72),)): s.plate([(m2 * a, my + .006), (m2 * a, my - .003), (m2 * b, my - .003), (m2 * b, my + .006)], mz, .0095, '#fbf5ea', 0)
            with s.joint('open', 'head', at): s.plate([(-mw * .7, my + .012), (-mw * .8, my - .01), (-mw * .35, my - .024), (mw * .35, my - .024), (mw * .8, my - .01), (mw * .7, my + .012)], mz, .008, '#4a2622', 0)
        return zf

    def hair(s, n=420, col=None, lo=.93, back=1.0, dome=True, locks=(), top=1.075, W=None, side=0, big=1.0, hi=None, fat=1.2, backs=5, end=.035, **o):
        """a head of hair: a smooth cap down to lo behind, open in front below top, and locks: [(x, y, z, half width), ...] each a clump of its own. hi: how high the cap goes when a hat sits on it"""
        col = col or s.Q['hair']; m = 12; b = back
        op = lambda a: sm(.35, .8, math.cos(a))        # how much this is the front
        ph = s.seed * 1.7; wob = lambda a, i: 1 + (.048 * math.sin(2 * a + ph) + .036 * math.sin(3 * a + ph * 2.3 + i)) * (0, .2, .8, 1.6, 1)[min(i, 4)] * (1 if dome else .4)      # (grown, not turned on a lathe)
        R = [(lo, .15 + side, .138), (1.03, .18 + side, .172), (1.13, .184 * big, .178 * big), (1.215, .134 * big, .13 * big), (1.256, .045, .045)]
        if not dome: R = [q for q in R if q[0] < (hi or 1.1)] + [((hi or 1.1), .17 + side, .162)]
        L = []
        for i, (z, rx, ry) in enumerate(R):
            g = []
            for j in range(m):
                a = TAU * j / m; f = op(a); zz = max(z, z + (top + .012 * i - z) * f) if z < top + .02 else z; u = wob(a, i); g.append((rx * u * math.sin(a), -.014 + (ry * u * (b if math.cos(a) < 0 else 1)) * math.cos(a), zz + (.012 * math.sin(a + ph) if dome and i > 2 else 0)))
            L.append(g)
        with s.on(W or {'head': 1}, 'head'):
            s.loft(L, col)
            for k in range(backs):      # the back of it, in broad pieces with points
                a = math.pi + (k - (backs - 1) / 2) * 3.5 / backs; g = lambda r_, z: (r_ * math.sin(a), -.014 + r_ * .96 * b * math.cos(a), z); h0 = (1.17 if dome else (hi or 1.1) - .01)
                pf = side - (0 if dome else .012); s.clump([(*g(.14 if dome else .15, h0), .06), (*g(.178 + pf, 1.07 if dome else 1.03), .084), (*g(.174 + pf, (1.03 + lo) / 2 - .01), .078), (*g(.15 + pf, lo - end * (1.25 if k % 2 else .8)), .014)], col, th=.26)
            for k in locks: s.clump([(x, y, z, r_ * fat) for x, y, z, r_ in k], col)

    def braid(s, L, r0, r1, col, tie, tiec, col2=None):
        """plaited over a shoulder: fat beads, each leaning the other way"""
        m = len(L)
        with s.on(s.wBraid, 'head'):
            for i, (x, y, z) in enumerate(L):
                r_ = r0 + (r1 - r0) * i / (m - 1); s.ball((x + (.008 if i % 2 else -.008), y, z), (r_ * 1.12, r_ * .92, r_ * .82), col, (0, .5 if i % 2 else -.5, 0), 8, 5)
            e = Vector(L[-1]) - Vector(L[-2]); T = [Vector(L[-1]) + e * t for t in (.7, .95, 1.5, 2.1)]; s.ball(T[0], (r1 * .8, r1 * .75, .017), tiec, n=7, k=3); s.beam([T[0], T[1], T[2], T[3]], r1 * .5, col, n=6, end=.005)
