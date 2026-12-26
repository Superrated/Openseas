"""Makes the models of one script and puts them in the game.
    python3 tools/blender/build.py first_four [name ...]        tools/blender/models/first_four.py -> js/baked/first-four.js
A script has MODELS = {name: (class, function, triangles of the far version or 0)}; the function gets nothing and returns a finished object.
With names: only those are made again. --quick: no picture (tests/assets.js shows them in the game's own light). Every model is checked first (check.py); one that is over its limit is not written."""
import sys, pathlib, importlib, json, re
here = pathlib.Path(__file__).parent
sys.path[:0] = [str(here), str(here / 'models')]
from kit import *
from check import judge

def main(mod, only):
    S = importlib.import_module(mod)
    out = here.parent.parent / 'js' / 'baked' / (mod.replace('_', '-') + '.js')
    old = dict(re.findall(r"^BAKED\['([^']+)'\] = (.*);$", out.read_text(), re.M)) if out.exists() else {}
    pics, bad = here.parent.parent / 'tests' / 'out' / 'blender', 0
    pics.mkdir(parents=True, exist_ok=True)
    for name, (cls, f, nf) in S.MODELS.items():
        if only and name not in only: continue
        fresh()
        ob = f(); ob.name = name
        say, ok = judge(ob, cls)
        print(name + ':', say)
        if not ok: bad += 1; continue
        d = pack(ob)
        lv = getattr(S, 'LEVELS', {}).get(name, (-.6, 0, .6))
        if lv: d['w'] = waterline(ob, lv, over=getattr(S, 'OVER', {}).get(name, 0))
        F = getattr(S, 'FARS', {}).get(name)  # (a far version of its own; a pole does not survive being thinned out)
        if F: d['far'] = pack(F())
        elif nf: d['far'] = pack(far(ob, nf))
        old[name] = json.dumps(d, separators=(',', ':'))
        if '--quick' not in sys.argv: preview(ob, pics / (name + '.png'), 600, turn=getattr(S, 'TURN', {}).get(name, .6), water=name in getattr(S, 'WATER', ()))
    out.write_text(f'// made by tools/blender/build.py from tools/blender/models/{mod}.py. Do not edit by hand.\n' + ''.join(f"BAKED['{k}'] = {v};\n" for k, v in old.items() if k in S.MODELS))
    print(out.name, out.stat().st_size // 1024, 'kB')
    return bad

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    sys.exit(main(sys.argv[1], [a for a in sys.argv[2:] if a != '--quick']))
