# Models from Blender

Blender runs here as a Python package, without a window: `pip install bpy` (5.3.1 needs Python 3.13; about 430 MB).

| file | what |
|---|---|
| `kit.py` | the house style in Blender: facets, planed edges, stone, hide, the `PROP_C` colours, soft shade baked in, what is hidden cut away, far versions |
| `models/skin.py` | animals: one flowing skin cut into facets, with clean colour lines (needs `scikit-image`) |
| `models/figure.py` | people: one skin on the captain's bones, faces, hands, cloth with folds (`cast.py` uses it) |
| `models/*.py` | the models, a script for each group |
| `build.py` | makes them, checks them, photographs them (`tests/out/blender/`), writes `js/baked/*.js` |
| `check.py` | does a model keep to the rules? |
| `assets.py` | every asset of the game with its budget; writes `docs/ASSET-LIST.md` |

    python3 tools/blender/build.py first_four                 # all of them
    python3 tools/blender/build.py first_four "kraken arm"     # one
    bash tests/prep.sh && cd tests && node pair.js out/game    # old and new at sea

How they get into the game: `js/boat/baked.js`. The plan: `docs/ASSET-PASS.md`.
