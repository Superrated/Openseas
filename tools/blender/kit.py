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
    h = C.get(c, c).lstrip('#')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(min(1, k * (x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)) for x in v)


def hidden(bm, rays=160):
    """the triangles nobody can ever see: every way out, from the middle and near each corner, is shut"""
    tree, r, D, dead = BVHTree.FromBMesh(bm), random.Random(5), [], []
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

    @contextlib.contextmanager
    def at(self, x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
        keep = self.M
        self.M = keep @ Matrix.LocRotScale(Vector((x, y, z)), Euler((rx, ry, rz)), Vector((s, s, s)))
        yield
        self.M = keep

    def _paint(self, faces, col, k=1.0):
        for i, f in enumerate(faces):
            if callable(col):
                f.normal_update()
            c = col(f, i) if callable(col) else col
            f[self.col] = lin(c, k * self.rnd.uniform(.93, 1.07))

    def _add(self, part, col, k=1.0, plane=0):
        """a loose part joins the model; plane: how much of its edges is shaved off"""
        if plane:
            bmesh.ops.bevel(part, geom=part.edges[:], offset=plane, segments=1, affect='EDGES')
        bmesh.ops.recalc_face_normals(part, faces=part.faces)
        vs = {v: self.bm.verts.new(self.M @ v.co) for v in part.verts}
        part.verts.index_update()
        self._paint([self.bm.faces.new([vs[v] for v in f.verts]) for f in part.faces], col, k)
        part.free()

    def loft(self, rings, col, k=1.0, caps=True, plane=0, facet=False):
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
        self._add(b, (col if facet else lambda f, i: col(*tag[i])) if callable(col) else col, k, plane)

    def turned(self, prof, n, col, k=1.0, turn=0, caps=True):
        """prof: [(z, radius), ...] from the bottom up"""
        self.loft([[(r * math.cos(turn + TAU * j / n), r * math.sin(turn + TAU * j / n), z) for j in range(n)] for z, r in prof], col, k, caps)

    def hull(self, pts, col, k=1.0, plane=0):
        """the tightest skin round a handful of points: a cut block of stone"""
        b = bmesh.new()
        vs = [b.verts.new(p) for p in pts]
        r = bmesh.ops.convex_hull(b, input=vs)
        bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS')
        bmesh.ops.dissolve_limit(b, angle_limit=.12, verts=b.verts, edges=b.edges)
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

    def finish(self, name, shade=.55, reach=.9, rays=96, wet=None):
        """shade: how dark the deepest corner gets; reach: how far (m) a neighbour still takes light away; wet: (z, k) darker below z"""
        bm = self.bm
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.normal_update()
        bmesh.ops.delete(bm, geom=hidden(bm), context='FACES')
        bm.normal_update()
        tree = BVHTree.FromBMesh(bm)
        out = bm.loops.layers.float_color.new('Color')
        r = random.Random(3)
        dirs = []
        while len(dirs) < rays:
            v = Vector([r.uniform(-1, 1) for _ in range(3)])
            if .01 < v.length < 1:
                dirs.append(v.normalized())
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
                k = 1 - shade * min(1, 1.25 * hit / rays)
                if wet and l.vert.co.z < wet[0]:
                    k *= wet[1]
                l[out] = (*[c * k for c in f[self.col]], 1)
        bm.faces.layers.float_vector.remove(self.col)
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
        bpy.context.scene.collection.objects.link(ob)
        return ob


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def far(ob, n, name=None):
    """the same thing from afar, in about n triangles"""
    o = ob.copy(); o.data = ob.data.copy(); o.name = name or ob.name + '_far'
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
    return dict(v=len(V), t=len(I) // 3, lo=[round(float(x), 4) for x in lo], sp=[round(float(x), 4) for x in sp], d=base64.b64encode(b).decode())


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
