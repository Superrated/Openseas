"""The prop kit for Blender: the house style of js/boat/prop-kit.js, for models that are easier to shape here than in code.

Z is up, metres, the water is at z = 0. Every part takes a colour name from C (the same colours as PROP_C) or a '#hex'.
    M = Model(seed)     M.turned(...)  M.box(...)  M.beam(...)  M.ring(...)     with M.at(...): moves what is built inside it
    M.finish('name')    one mesh: each facet a hair lighter or darker, soft shade baked into the corners
    export(ob, path)    a .glb the game can read (vertex colours, no textures)      preview(ob, path)   a picture
"""
import math, random, contextlib
import bpy, bmesh
from mathutils import Vector, Matrix, Euler
import numpy as np
from mathutils.bvhtree import BVHTree

C = dict(wood='#b27a45', woodL='#d09c61', woodM='#99663b', dark='#6b4830', darkL='#835a3d', rope='#d9c08c', ropeD='#4a3a2c',
         iron='#3a3d45', gold='#f0bd45', cream='#efe7da', navy='#33456b', ink='#2b2624', red='#c0432f', redD='#97321f',
         white='#efe7da', whiteD='#d3c8b4', blue='#2f5f8a', blueD='#264a6c', teal='#2f7a78', green='#5d7a45', ochre='#d99a3a',
         stone='#8f887b', stoneD='#6c665c', stoneL='#b0a898', wet='#4a4742', moss='#74883f', slate='#4f5866', bone='#e6dcc6',
         black='#2c2a2e', sail='#eadfc4', glass='#4f8f66', buoyG='#2f7a55')
TAU = math.tau


def lin(c, k=1.0):
    if c[0] == '@':  # '@2' or '@2:.9': the game's own colour number 2 (bakedDye), here a plain grey
        return (.5 * k * float((c.split(':') + ['1'])[1]),) * 3
    h = C.get(c, c).lstrip('#')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(min(1, k * (x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)) for x in v)


def solid(bm, ghost=None):
    """what shuts out light and sight. ghost(face): not this one (an eyelid that is nearly always open)"""
    if not ghost: return BVHTree.FromBMesh(bm)
    bm.verts.index_update(); return BVHTree.FromPolygons([v.co for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces if not ghost(f)])


def hidden(bm, rays=160, ghost=None):
    """the triangles nobody can ever see: every way out, from the middle and near each corner, is shut"""
    tree, r, D, dead = solid(bm, ghost), random.Random(5), [], []
    while len(D) < rays:
        v = Vector([r.uniform(-1, 1) for _ in range(3)])
        if .01 < v.length < 1:
            D.append(v.normalized())
    for f in bm.faces:
        mid = f.calc_center_median()
        spots = [mid] + [v.co.lerp(mid, .12) for v in f.verts]
        if not any(d.dot(f.normal) > .03 and tree.ray_cast(p + f.normal * .003, d)[0] is None for p in spots for d in D):
            dead.append(f)
    return dead


class Model:
    def __init__(self, seed=1):
        self.rnd = random.Random(seed)
        self.bm = bmesh.new()
        self.col = self.bm.faces.layers.float_vector.new('col')
        self.M = Matrix()
        self.wear = 1.2    # how much lighter a planed edge is than its faces
        self.edge = .42    # how much of the asked width a planed edge really gets
        # (the rule for every asset, the player, 26 December: "edge lines too thick". Edges are thin and soft: the light finds them, they are not drawn)
        self.part = self.bm.faces.layers.int.new('part')
        self.dye = 0
        self.soft = 0; self.sl = self.bm.faces.layers.int.new('soft')      # (M.soft = 1: a face. The game shows no facets on it)
        self.many = False

    @contextlib.contextmanager
    def at(self, x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
        keep = self.M
        self.M = keep @ Matrix.LocRotScale(Vector((x, y, z)), Euler((rx, ry, rz)), Vector((s, s, s)))
        yield
        self.M = keep

    def _paint(self, faces, col, k=1.0, jit=.03):
        for i, f in enumerate(faces):
            if callable(col):
                f.normal_update()
            c = col(f, i) if callable(col) else col
            f[self.col] = lin(c, k * self.rnd.uniform(1 - jit, 1 + jit))
            f[self.part] = int(c[1:].split(':')[0]) if c[0] == '@' else self.dye
            if c[0] == '@': self.many = True

    def _add(self, part, col, k=1.0, plane=0, crisp=0, round=False, asis=False):
        """a loose part joins the model; asis: a single face that looks the way it was drawn (Blender can only guess which side of a lone face is the outside); plane: how much of its edges is shaved off; crisp: only where it really turns, by more than this (radians): not the joints in a flat wall; round: only its rims, never down its sides (a round thing has no corners there)"""
        worn = part.faces.layers.int.new('worn'); was = part.faces.layers.int.new('was')
        for i, f in enumerate(part.faces): f[was] = i      # (shaving puts the faces in another order)
        plane *= self.edge
        if crisp: bmesh.ops.recalc_face_normals(part, faces=part.faces); part.normal_update()
        if plane > .004:
            for f in bmesh.ops.bevel(part, geom=[e for e in part.edges if (not crisp or e.calc_face_angle(9) > crisp) and not (round and abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-4)], offset=plane, segments=1, affect='EDGES', clamp_overlap=True)['faces']:
                f[worn] = 1
        if not asis: bmesh.ops.recalc_face_normals(part, faces=part.faces)
        if not asis and all(e.is_manifold for e in part.edges) and part.calc_volume(signed=True) < 0: bmesh.ops.reverse_faces(part, faces=part.faces)  # (it can guess wrong where a skin folds)
        vs = {v: self.bm.verts.new(self.M @ v.co) for v in part.verts}
        part.verts.index_update()
        new = [self.bm.faces.new([vs[v] for v in f.verts]) for f in part.faces]
        self._paint(new, (lambda g, i, L=[f[was] for f in part.faces]: col(g, L[i])) if callable(col) else col, k, 0 if round and plane else .03)
        for f, g in zip(part.faces, new):
            g[self.sl] = self.soft
            if f[worn]:
                g[self.col] = tuple(min(1, q * self.wear + .012) for q in g[self.col])
        part.free()

    def touch(self, p, d, off=0):
        """where a line from p along d meets what is there already (off: this far back out), or None"""
        d = Vector(d).normalized()
        h = BVHTree.FromBMesh(self.bm).ray_cast(self.M @ Vector(p), self.M.to_3x3() @ d)[0]
        return None if h is None else self.M.inverted() @ h - d * off

    def loft(self, rings, col, k=1.0, caps=True, plane=0, facet=False, crisp=0, round=False):
        """skin over rings of equally many points. col may be a function of (ring, side), or with facet of the facet itself"""
        b = bmesh.new()
        R = [[b.verts.new(p) for p in r] for r in rings]
        n, tag = len(R[0]), {}
        for i in range(len(R) - 1):
            for j in range(n):
                b.faces.new((R[i][j], R[i][(j + 1) % n], R[i + 1][(j + 1) % n], R[i + 1][j]))
                tag[len(tag)] = (i, j)
        if caps:
            b.faces.new(R[0][::-1]); b.faces.new(R[-1])
            tag[len(tag)] = (0, 0); tag[len(tag)] = (len(R) - 2, 0)
        self._add(b, (col if facet else lambda f, i: col(*tag[i])) if callable(col) else col, k, plane, crisp, round)

    def turned(self, prof, n, col, k=1.0, turn=0, caps=True, plane=0, crisp=.5):
        """prof: [(z, radius), ...] from the bottom up"""
        self.loft([[(r * math.cos(turn + TAU * j / n), r * math.sin(turn + TAU * j / n), z) for j in range(n)] for z, r in prof], col, k, caps, plane, crisp=crisp, round=True)

    def hull(self, pts, col, k=1.0, plane=0):
        """the tightest skin round a handful of points: a cut block of stone"""
        b = bmesh.new()
        vs = [b.verts.new(p) for p in pts]
        r = bmesh.ops.convex_hull(b, input=vs)
        bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS')
        bmesh.ops.dissolve_limit(b, angle_limit=.3, verts=b.verts, edges=b.edges)
        self._add(b, col, k, plane)

    def chunk(self, x, y, z, sx, sy, sz, col, n=16, k=1.0, plane=0, sq=.6):
        """a lump of stone of half sizes sx, sy, sz; sq: 1 a ball, lower is blockier"""
        P = []
        for i in range(n):
            u = 1 - 2 * (i + .5) / n
            a, r = i * 2.39996 + self.rnd.uniform(-.35, .35), math.sqrt(1 - u * u)
            q = [math.copysign(abs(v) ** sq, v) * self.rnd.uniform(.86, 1.1) for v in (r * math.cos(a), r * math.sin(a), u)]
            P.append((x + q[0] * sx, y + q[1] * sy, z + q[2] * sz))
        self.hull(P, col, k, plane)

    def hide(self, rings, col, k=1.0):
        """skin of an animal: like loft, but every ring lies half a step round from the last, so no rings show"""
        b = bmesh.new()
        R = [[b.verts.new(p) for p in r] for r in rings]
        n, tag = len(R[0]), []
        for i in range(len(R) - 1):
            o = i % 2
            for j in range(n):
                a, c, d, e = R[i][j], R[i][(j + 1) % n], R[i + 1][(j + o) % n], R[i + 1][(j + o - 1) % n]
                b.faces.new((a, c, d)); tag.append((i, j))
                b.faces.new((a, d, e)); tag.append((i, j))
        b.faces.new(R[-1]); tag.append((len(R) - 2, 0))
        b.faces.new(R[0][::-1]); tag.append((0, 0))
        self._add(b, (lambda f, i: col(f, *tag[i])) if callable(col) else col, k)

    def box(self, sx, sy, sz, col, k=1.0, plane=.03, taper=1):
        b = bmesh.new()
        bmesh.ops.create_cube(b, size=1)
        for v in b.verts:
            t = taper if v.co.z > 0 else 1
            v.co = Vector((v.co.x * sx * t, v.co.y * sy * t, v.co.z * sz))
        self._add(b, col, k, plane)

    def beam(self, pts, w, col, k=1.0, n=4, up=(0, 0, 1), end=None):
        """a bar along points; w at the start, end at the end"""
        P, R = [Vector(p) for p in pts], []
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            u = Vector(up)
            if abs(d.dot(u)) > .95:
                u = Vector((1, 0, 0))
            a = d.cross(u).normalized(); b = a.cross(d)
            r = w + ((end if end is not None else w) - w) * i / (len(P) - 1)
            R.append([p + (a * math.cos(q) + b * math.sin(q)) * r for q in [TAU * (j + .5) / n for j in range(n)]])
        self.loft(R, col, k)

    def ring(self, R, z, w, h, n, col, k=1.0, turn=0):
        """a flat hoop: w thick outward, h high"""
        S = [(R, z - h / 2), (R + w, z - h / 2), (R + w, z + h / 2), (R, z + h / 2)]
        b = bmesh.new()
        V = [[b.verts.new((r * math.cos(turn + TAU * j / n), r * math.sin(turn + TAU * j / n), y)) for r, y in S] for j in range(n)]
        for j in range(n):
            for q in range(4):
                b.faces.new((V[j][q], V[(j + 1) % n][q], V[(j + 1) % n][(q + 1) % 4], V[j][(q + 1) % 4]))
        self._add(b, col, k)

    def finish(self, name, shade=.55, reach=.9, rays=96, wet=(.0, .38), rise=(.8, 1.14), grad=None, hide=True, post=None, ghost=None, bare=None):
        """shade: how dark the deepest corner gets; reach: how far (m) a neighbour still takes light away; wet: soaked and dark from here down, dry from there up; hide: throw away what nobody can see (or a rule: which of those faces may go; somebody who moves shows more); bare: like ghost, but only for what may be thrown away: arms, that move and show what was under them; rise: how much darker the foot is than the top;
        grad: [(z, colour, how much of it), ...] from the bottom up: a tall face runs slowly from one colour to the next"""
        bm = self.bm
        bm.normal_update()  # (a wall with a hole in it is only cut up right when it knows which way it looks)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.normal_update()
        if hide: bmesh.ops.delete(bm, geom=[f for f in hidden(bm, ghost=bare or ghost) if hide is True or hide(f)], context='FACES')
        bm.normal_update()
        tree = solid(bm, ghost); bm.verts.index_update()
        out = bm.loops.layers.float_color.new('Color')
        zs = [v.co.z for v in bm.verts]
        lo, hi = max(-.3, min(zs)), max(zs)
        r = random.Random(3)
        dirs = []
        while len(dirs) < rays:
            v = Vector([r.uniform(-1, 1) for _ in range(3)])
            if .01 < v.length < 1:
                dirs.append(v.normalized())
        AO = {}
        for f in bm.faces:
            mid, n = f.calc_center_median(), f.normal
            for l in f.loops:
                p = l.vert.co.lerp(mid, .22) + n * .004
                hit = 0
                for d in dirs:
                    q = (d + n * 1.001).normalized()  # (more rays straight up than along the surface)
                    h = tree.ray_cast(p, q, reach)
                    if h[0] is not None:
                        hit += 1 - h[3] / reach
                AO.setdefault(l.vert.index, []).append((n, hit))
        for f in bm.faces:
            for l in f.loops:
                # (shared with the faces that lie nearly in the same plane: else the two halves of every plank get another shade, a row of teeth)
                g = [h for m, h in AO[l.vert.index] if m.dot(f.normal) > (-1 if f[self.sl] else .86)] or [0]; hit = sum(g) / len(g)
                k = 1 - shade * (.3 if f[self.part] == 6 else 1) * min(1, 1.25 * hit / rays)      # (6: a face, or what lies on it: no dirt in it)
                z = l.vert.co.z
                u = min(1, max(0, (z - lo) / (hi - lo)))
                k *= rise[0] + (rise[1] - rise[0]) * u
                w = 0 if not wet else 1 - min(1, max(0, (z - wet[0]) / (wet[1] - wet[0])))
                k *= 1 - .42 * w
                # shade is a colour: the darker, the more violet; and the top leans to the sun
                d = min(1, max(0, 1 - k))
                tint = (1 - .16 * d + .05 * u, 1 - .1 * d + .015 * u, 1 + .3 * d - .05 * u)
                base = f[self.col]
                if grad and f[self.part] != 7:
                    i = max(1, next((i for i, g in enumerate(grad) if g[0] >= z), len(grad) - 1)); (z0, c0, a0), (z1, c1, a1) = grad[i - 1], grad[i]
                    q = min(1, max(0, (z - z0) / (z1 - z0))); a = a0 + (a1 - a0) * q; g = [m + (n_ - m) * q for m, n_ in zip(lin(c0), lin(c1))]
                    base = [m + (n_ - m) * a for m, n_ in zip(base, g)]
                c = [q * k * t for q, t in zip(base, tint)]
                if w:  # (wet things are deeper in colour, not only darker)
                    g = sum(c) / 3
                    c = [max(0, g + (q - g) * (1 + .3 * w)) for q in c]
                l[out] = (*[min(1, q) for q in c], 1)
        bm.faces.layers.float_vector.remove(self.col)
        for f in bm.faces:
            if f[self.part] == 7: f[self.part] = 0  # (7: things that lie on it, no part in the grad)
        n = [sum(f[self.part] == q for f in bm.faces) for q in range(1, 6)]
        dyed = n if self.many else n[0]  # (what is made while M.dye = 1 comes first, so the game can give it another colour: bakedDye)
        if dyed: bm.faces.sort(key=lambda f: f[self.part] or 9)
        soft = []; bm.faces.ensure_lookup_table()      # (what is a face lies together: [from, how many, ...] in triangles)
        if any(f[self.sl] for f in bm.faces):
            bm.faces.sort(key=lambda f: ((f[self.part] or 9) if dyed else 0) * 2 + f[self.sl]); bm.faces.ensure_lookup_table()
            for i, f in enumerate(bm.faces):
                if f[self.sl]:
                    if soft and soft[-2] + soft[-1] == i: soft[-1] += 1
                    else: soft += [i, 1]
        if post: post(bm)
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me); bm.free()
        me.color_attributes.active_color = me.color_attributes['Color']
        me.color_attributes.render_color_index = 0
        mt = bpy.data.materials.new(name)
        mt.use_nodes = True
        N = mt.node_tree
        a = N.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'
        bs = N.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .9
        N.links.new(a.outputs['Color'], bs.inputs['Base Color'])
        me.materials.append(mt)
        ob = bpy.data.objects.new(name, me)
        if dyed: ob['dyed'] = dyed
        if soft: ob['soft'] = soft
        bpy.context.scene.collection.objects.link(ob)
        return ob


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def far(ob, n, name=None):
    """the same thing from afar, in about n triangles"""
    o = ob.copy(); o.pop('soft', None); o.data = ob.data.copy(); o.name = name or ob.name + '_far'
    bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(o.data.polygons)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    return o


def export(ob, path):
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', use_selection=True, export_yup=True,
                              export_vertex_color='ACTIVE', export_animations=False, export_texcoords=False)
    print(ob.name, len(ob.data.polygons), 'triangles')


def waterline(ob, levels=(-.6, 0, .6), n=36, over=0):
    """how far the thing reaches from its middle, all round, with the water at a few heights (js/boat/baked.js: SKIRT)"""
    me = ob.data
    out = []
    # over: a belly that hangs out this far above the water: the foam comes out from under it, not hidden below it
    up = waterline(ob, [h + over for h in levels], n)['r'] if over else None
    for h in levels:
        R = [0.] * n
        for e in me.edges:
            a, b = me.vertices[e.vertices[0]].co, me.vertices[e.vertices[1]].co
            if (a.z - h) * (b.z - h) > 0 or a.z == b.z: continue
            p = a.lerp(b, (h - a.z) / (b.z - a.z))
            d = math.hypot(p.x, p.y); t = math.atan2(p.x, -p.y) / TAU * n  # (the game: angle from +z to +x)
            for k in (math.floor(t), math.ceil(t)): R[k % n] = max(R[k % n], d)
        if max(R) == 0: R = list(out[-1]) if out else R
        # between two corners: along the straight side
        good = [k for k in range(n) if R[k] > 0]
        for i, k in enumerate(good):
            m = good[(i + 1) % len(good)]; g = (m - k) % n or n
            pa, pb = [Vector((math.sin(q * TAU / n), math.cos(q * TAU / n))) * R[q] for q in (k, m)]
            for j in range(1, g):
                q = (k + j) % n; u = Vector((math.sin(q * TAU / n), math.cos(q * TAU / n))); e = pb - pa
                den = u.x * e.y - u.y * e.x
                R[q] = max(.05, abs((pa.x * e.y - pa.y * e.x) / den)) if abs(den) > 1e-4 and g < n / 2 else pa.length + (pb.length - pa.length) * j / g
        R = [max(R[k], .5 * (R[k - 1] + R[(k + 1) % n]) * .92) for k in range(n)]
        out.append([round(q, 2) for q in R])
    if up: out = [[round(max(a, .97 * b), 2) for a, b in zip(p, q)] for p, q in zip(out, up)]
    return dict(h=list(levels), r=out)


def pack(ob):
    """for the game (js/boat/baked.js): places in 16 bits, one byte a colour; y up, faces +z"""
    import base64
    me = ob.data
    me.calc_loop_triangles()
    V = np.array([(v.co.x, v.co.z, -v.co.y) for v in me.vertices], np.float32)
    L = np.array([t.loops for t in me.loop_triangles]).ravel()
    I = np.array([me.loops[int(l)].vertex_index for l in L], np.uint16)
    A = np.empty(len(me.loops) * 4, np.float32); me.color_attributes['Color'].data.foreach_get('color', A)
    K = np.clip(A.reshape(-1, 4)[L, :3], 0, 1)
    K = np.where(K <= .0031308, K * 12.92, 1.055 * K ** (1 / 2.4) - .055)
    K = np.round(K * 255).astype(np.uint8)
    lo, sp = V.min(0), np.maximum(V.max(0) - V.min(0), 1e-6)
    Q = np.round((V - lo) / sp * 65535).astype(np.uint16)
    assert len(V) < 65536
    b = Q.T.tobytes() + I.tobytes() + K.T.tobytes()
    more = {}
    if 'joints' in ob:   # (somebody with bones: for each corner the three it follows most, and how much; models/figure.py)
        import json
        S = np.zeros((len(me.vertices), 6), np.uint8)
        for v in me.vertices:
            g = sorted(((q.weight, q.group) for q in v.groups if q.weight > .004), reverse=True)[:3]; t = sum(w for w, _ in g) or 1
            for i, (w, k) in enumerate(g): S[v.index, i] = k; S[v.index, 3 + i] = round(255 * w / t)
        more = dict(s=base64.b64encode(S.tobytes()).decode(), J=json.loads(ob['joints']))
    if 'soft' in ob: more['sm'] = list(ob['soft'])
    return dict(**more, **({'dye': ob['dyed'] if isinstance(ob['dyed'], int) else list(ob['dyed'])} if 'dyed' in ob else {}), v=len(V), t=len(I) // 3, lo=[round(float(x), 4) for x in lo], sp=[round(float(x), 4) for x in sp], d=base64.b64encode(b).decode())


def preview(ob, path, size=900, turn=.6, water=False):
    S = bpy.context.scene
    S.render.engine = 'CYCLES'; S.cycles.samples = 48; S.cycles.use_denoising = False
    S.render.resolution_x = S.render.resolution_y = size
    S.view_settings.view_transform = 'Standard'
    S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True
    bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin('#7fb6c4'), 1); bg.inputs[1].default_value = .8
    P = [ob.matrix_world @ v.co for v in ob.data.vertices]
    lo, hi = [Vector([f(p[i] for p in P) for i in range(3)]) for f in (min, max)]
    mid, r = (lo + hi) / 2, (hi - lo).length / 2
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.angle = .5
    cam.location = mid + Vector((math.sin(turn) * .94, -math.cos(turn) * .94, .34)) * r / math.sin(.25)
    cam.rotation_euler = (mid - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.data.color = (1, .93, .8)
    sun.rotation_euler = (.85, 0, turn - .75)
    for o in (cam, sun):
        S.collection.objects.link(o)
    if water:
        bpy.ops.mesh.primitive_plane_add(size=60)
        w = bpy.data.materials.new('sea'); w.use_nodes = True
        w.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*lin('#2f6f86'), 1)
        bpy.context.object.data.materials.append(w)
    S.camera = cam
    S.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
