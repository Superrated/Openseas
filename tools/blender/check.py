"""Does a model keep to the rules?   python3 tools/blender/check.py model.glb prop [more.glb ship ...]
class: hero big person ship prop crowd house far (docs/GRAPHICS-RULES.md). Ends with an error when something is over. build.py asks the same of every model."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import bpy, bmesh
from mathutils import Vector
from assets import LIM
from kit import hidden

PARTS = dict(hero=12, big=6, person=2, ship=3)  # drawing commands; everything else: 1


def judge(M, cls):
    M = M if isinstance(M, list) else [M]
    bad, bm = [], bmesh.new()
    for o in M:
        me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.normal_update(); bm.faces.ensure_lookup_table()
    n, cmd = len(bm.faces), sum(max(1, len(o.data.materials)) for o in M)
    if n > LIM[cls]: bad.append(f'{n} triangles, {LIM[cls]} allowed')
    if cmd > PARTS.get(cls, 1): bad.append(f'{cmd} drawing commands, {PARTS.get(cls, 1)} allowed')
    if any(i.type == 'IMAGE' for i in bpy.data.images): bad.append('has a picture (colour belongs in the corners)')
    if any(not o.data.color_attributes for o in M): bad.append('no colours in the corners')
    hid = 0 if any('joints' in o for o in M) else len(hidden(bm))  # (somebody with bones shows more when they move: models/figure.py throws away what never shows)
    lo, hi = [Vector([g(v.co[i] for v in bm.verts) for i in range(3)]) for g in (min, max)]
    q = min((hi - lo).length, 1.8 if cls == 'hero' else 10)  # (his own boat is looked at from a few metres, always: a splice or a lantern's bar is seen)
    tiny = sum(f.calc_area() < (q * .006) ** 2 / 2 and max(e.calc_length() for e in f.edges) < q * .025 for f in bm.faces)  # (a long thin strip is a planed edge: that is meant)
    if hid > n * .1: bad.append(f'{hid} triangles are hidden inside ({hid * 100 // n}%, 10% allowed)')
    if tiny > n * .22: bad.append(f'{tiny} triangles are too small to see ({tiny * 100 // n}%, 22% allowed)')  # (the corners of thin edges are among them)
    return f'{n} triangles, {cmd} command(s), {hid} hidden, {tiny} tiny, {" x ".join(f"{q:.1f}" for q in hi - lo)} m: ' + ('OK' if not bad else 'NOT YET: ' + '; '.join(bad)), not bad


def look(path, cls):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path))
    say, ok = judge([o for o in bpy.context.scene.objects if o.type == 'MESH'], cls)
    print(f'{pathlib.Path(path).name}: {say}')
    return ok


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or len(a) % 2: sys.exit(__doc__)
    sys.exit(0 if all([look(a[i], a[i + 1]) for i in range(0, len(a), 2)]) else 1)
