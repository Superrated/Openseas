"""An animal is one skin. Skin: balls and limbs that flow into each other, cut down to a few big facets, the same left and right, with colours that end on a clean line.
    S = Skin(k=.08); S.ball(...); S.limb([...]); S.put(M, 600, 'grey', [('cream', lambda p: -p[:, 2])])"""
from kit import *
from skimage.measure import marching_cubes


def _rot(r): return np.array(Euler(r).to_matrix())


class Skin:
    def __init__(self, k=.08, sym=True): self.k, self.sym, self.P = k, sym, []

    def ball(self, x, y, z, rx, ry=None, rz=None, rot=(0, 0, 0), k=None, cut=False):
        """half sizes; k: how softly it flows into the rest; cut: takes away"""
        r = np.array([rx, ry or rx, rz or ry or rx], float); c, R = np.array([x, y, z], float), _rot(rot)
        def d(p):
            q = (p - c) @ R; a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / r ** 2, axis=1); return a * (a - 1) / np.maximum(b, 1e-9)
        self.P.append((d, self.k if k is None else k, cut, c - r.max(), c + r.max())); return self

    def limb(self, pts, k=None, flat=None, cut=False):
        """a chain of (x, y, z, radius). flat: (direction, how much): pressed flat that way"""
        A = np.array(pts, float)
        N = None if flat is None else np.array(Vector(flat[0]).normalized())
        def d(p):
            out = np.full(len(p), 1e9)
            for a, b in zip(A, A[1:]):
                v = b[:3] - a[:3]; w = p - a[:3]; t = np.clip(w @ v / max(v @ v, 1e-9), 0, 1); e = w - t[:, None] * v
                if N is not None: e = e + np.outer(e @ N, N) * (flat[1] - 1)
                out = np.minimum(out, np.linalg.norm(e, axis=1) - (a[3] + (b[3] - a[3]) * t))
            return out
        r = A[:, 3].max(); self.P.append((d, self.k if k is None else k, cut, A[:, :3].min(0) - r, A[:, :3].max(0) + r)); return self

    def dist(self, p):
        q = p.copy()
        if self.sym: q[:, 0] = abs(q[:, 0])
        D = None
        for d, k, cut, *_ in self.P:
            e = d(q)
            if D is None: D = e; continue
            h = np.maximum(k - abs(D - e if not cut else D + e), 0) / max(k, 1e-6)
            D = np.maximum(D, -e) + h * h * k / 4 if cut else np.minimum(D, e) - h * h * k / 4
        return D

    def hit(self, p, d, far=60):
        """where a line from p along d meets the skin, before it is cut into facets"""
        p, d = np.array(p, float), np.array(d, float); d = d / np.linalg.norm(d); t = 0
        for _ in range(200):
            e = float(self.dist((p + d * t)[None])[0])
            if e < .004 or t > far: break
            t += e * .7
        return p + d * t

    def skin(self, n, res=72):
        lo = np.min([q[3] for q in self.P if not q[2]], 0); hi = np.max([q[4] for q in self.P if not q[2]], 0)
        if self.sym: hi[0] = max(hi[0], -lo[0]); lo[0] = 0
        h = (hi - lo).max() / res; lo = lo - 2.5 * h; hi = hi + 2.5 * h
        if self.sym: lo[0] = -2 * h
        G = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; X = np.stack(np.meshgrid(*G, indexing='ij'), -1)
        V, F, _, _ = marching_cubes(self.dist(X.reshape(-1, 3)).reshape(X.shape[:3]), 0); V = V * h + lo
        me = bpy.data.meshes.new('s'); me.from_pydata(V.tolist(), [], F.tolist()); b = bmesh.new(); b.from_mesh(me)
        bmesh.ops.remove_doubles(b, verts=b.verts, dist=h * .02)
        if self.sym: bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=h * .05, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
        bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(me); b.free()
        o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o)
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = (n / 2 if self.sym else n) / len(me.polygons)
        g = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        b = bmesh.new(); b.from_mesh(g); bmesh.ops.triangulate(b, faces=b.faces)
        if self.sym:
            for v in b.verts:
                if v.is_boundary or v.co.x < h * .3: v.co.x = 0
            bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=h * .05); bmesh.ops.triangulate(b, faces=b.faces)
        b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]); F = [[v.index for v in f.verts] for f in b.faces]; b.free()
        return V, F

    def put(self, M, n, col, paint=(), res=72, warp=None, k=1.0):
        """into the model, in about n triangles. paint: (colour, f): where f(points) > 0, later ones on top; the skin is cut along the line. warp: moves the points at the end (a turned head, a bent back)"""
        V, F = self.skin(n, res); C = [col] * len(F)
        for c, f in paint: V, F, C = _line(V, F, C, c, f)
        if self.sym:
            m = len(V); W = V.copy(); W[:, 0] *= -1; idx = [i if V[i][0] == 0 else i + m for i in range(m)]
            V = np.vstack([V, W]); F = F + [[idx[i] for i in t[::-1]] for t in F]; C = C + C
        if warp is not None: V = np.array([warp(Vector(p)) for p in V])
        b = bmesh.new(); vs = [b.verts.new(p) for p in V]; keep = []
        for t, c in zip(F, C):
            if len(set(t)) < 3: continue
            try: b.faces.new([vs[i] for i in t]); keep.append(c)
            except ValueError: pass
        bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS')
        M._add(b, lambda g, i: keep[i], k)
        return self


def _line(V, F, C, c, f, snap=.22):
    q = np.array(f(V), float); E = {}
    for t in F:
        for a, b in zip(t, t[1:] + t[:1]):
            if q[a] * q[b] < 0:
                u = q[a] / (q[a] - q[b])
                if u < snap: E.setdefault(a, 0)
                elif u > 1 - snap: E.setdefault(b, 0)
    for a in E: q[a] = 0
    V, new, F2, C2 = list(V), {}, [], []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in new: u = q[a] / (q[a] - q[b]); new[k] = len(V); V.append(V[a] + (V[b] - V[a]) * u)
        return new[k]
    for t, old in zip(F, C):
        s = [np.sign(q[i]) for i in t]
        if not (1 in s and -1 in s): F2.append(t); C2.append(c if sum(s) > 0 else old if sum(s) < 0 else c if f(np.array([np.mean([V[i] for i in t], 0)]))[0] > 0 else old); continue
        P = []   # walk round it: what lies on either side
        for a, b in zip(t, t[1:] + t[:1]):
            P.append((a, q[a]))
            if q[a] * q[b] < 0: P.append((mid(a, b), 0))
        for sg in (1, -1):
            L = [i for i, v in P if v * sg >= 0]
            for j in range(1, len(L) - 1): F2.append([L[0], L[j], L[j + 1]]); C2.append(c if sg > 0 else old)
    return np.array(V), F2, C2


def eye(M, x, y, z, r, d=(.8, .6, .1), col='#17161c', white=None, both=True, lid=None, glint=True, flat=.5):
    """a dark bead that looks along d, with one spark in it. white: a ring of colour round it; lid: how far the eye is shut (0 to 1), in this colour: (how far, colour)"""
    for s in ((1, -1) if both else (1,)):
        D = Vector((s * d[0], d[1], d[2])).normalized(); u = Vector((0, 0, 1)).cross(D).normalized(); v = D.cross(u); c = Vector((s * x, y, z))
        disc = lambda q, h, n=8: [c + D * h + (u * math.cos(TAU * (j + .5) / n) + v * math.sin(TAU * (j + .5) / n)) * q for j in range(n)]
        if white: M.loft([disc(r * 1.5, -r * .5), disc(r * 1.36, r * flat * .5), disc(r * 1.0, r * flat * .62)], white)
        M.loft([disc(r, -r * .4), disc(r * .96, r * flat * .7), disc(r * .5, r * flat * 1.15)], col)
        if glint: g = c + D * r * flat * 1.12 + v * r * .38 - u * s * r * .3 * (1 if d[1] >= 0 else -1); M.hull([g + (u * math.cos(TAU * j / 5) + v * math.sin(TAU * j / 5)) * r * .27 + D * h for j in range(5) for h in (-r * .3, r * .14)], '#fff6e0')
        if lid:   # a heavy lid: the top of a ball that is a little bigger than the eye
            K = [c + (D * math.cos(a) * math.sin(e) + u * math.sin(a) * math.sin(e) + v * math.cos(e)) * r * 1.2 for e in (0, .6, 1.15) for a in [TAU * j / 8 for j in range(8)] if e or not a]; t = 1 - 2 * lid[0]
            K += [c + (D * math.cos(a) + u * math.sin(a)) * r * 1.2 * math.sqrt(max(.05, 1 - t * t)) + v * r * 1.2 * t for a in [TAU * j / 8 for j in range(8)]]
            M.hull([p for p in K if (p - c).dot(v) >= r * 1.2 * t - 1e-4], lid[1])


def line(M, pts, w, col, d=(0, 1, 0), t=.02):
    """a painted line along points, w wide, t proud of the skin: a mouth, a shut eye"""
    M.beam(pts, w, col, n=4, up=d)


def on(M, p, d, off=0):
    q = M.touch(p, d, off); return Vector(p) if q is None else q


def pupil(M, x, y, z, r, d, w=.3, h=.8, flat=.5, col='#17161c'):
    """a slit in an eye of another colour: w, h as part of the eye"""
    for s in (1, -1):
        D = Vector((s * d[0], d[1], d[2])).normalized(); u = Vector((0, 0, 1)).cross(D).normalized(); v = D.cross(u); c = Vector((s * x, y, z)) + D * r * flat * 1.1
        M.hull([c + u * a * r * w + v * b * r * h + D * e * r for a, b in ((-1, 0), (1, 0), (-.6, .7), (.6, .7), (-.6, -.7), (.6, -.7), (0, 1), (0, -1)) for e in (-.2, .1)], col)


def drape(M, pts, r, col, up=(0, 0, 1), n=4, end=None, lift=.6):
    """a strap laid over what is there: (x, y) points, seen from above"""
    B = BVHTree.FromBMesh(M.bm); L = []
    for x, y, z in pts:
        h = B.ray_cast(M.M @ Vector((x, y, 9)), Vector((0, 0, -1)))[0]; L.append(Vector((x, y, max(z, (M.M.inverted() @ h).z + r * lift) if h is not None else z)))
    M.beam(L, r, col, n=n, end=end); return L
