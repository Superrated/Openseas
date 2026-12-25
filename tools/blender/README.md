# Models from Blender

Blender runs here as a Python package, without a window: `pip install bpy` (5.3.1 needs Python 3.13; about 430 MB).

| file | what |
|---|---|
| `kit.py` | the house style in Blender: facets, planed edges, the `PROP_C` colours, soft shade baked into the corners, `.glb` export, a picture |
| `buoy.py` | the first model, a test: a bell buoy (1,972 triangles, one mesh, no textures, 190 kB) |
| `assets.py` | every asset of the game with its budget and its verdict; writes `docs/ASSET-LIST.md` |
| `check.py` | does a model keep to the rules? `python3 tools/blender/check.py buoy.glb prop` |
| `models/` | what came out |

```
python3 tools/blender/buoy.py out.glb red picture.png       # or green
cd tests && bash prep.sh && node model.js out/game buoy ../tools/blender/models/buoy.glb     # old and new in the game
```

On the phone: DEV → Models (Meshy) → Buoys → choose `buoy.glb`, then its "Show me" button puts one off the bow.

**Know before you use it**
- It is a test: nothing in the game loads it yet.
- The `buoy` slot only reaches the buoys of worlds made in the editor. The ones you meet are built elsewhere:
  `crsBuoy` (course.js), `regBuoy` (regatta.js), races.js, waymark.js and the bell buoy in sea-events.js.
- A slot has one colour, so red and green buoys would become the same.
- The slot has no far version (`propLOD`), which the house style asks for above 1,000 triangles.
- `tools/meshy-bake.mjs`, named in `assets/meshy/README.md`, is not in the repo.
