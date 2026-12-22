# Meshy models

Models made in Meshy (or anywhere else, as .glb / .gltf) can replace these game models:

| slot    | what                         | size in the game              | tips                                             |
|---------|------------------------------|-------------------------------|--------------------------------------------------|
| sailor  | you, on the boat             | 1.6 m tall                    | Rig + animate in Meshy: idle / walk / sit by name |
| boat    | your boat                    | ~5.5 m long                   | hull only (the game's sail stays), or whole       |
| pirate  | the pirate ship              | ~10 m long                    | same                                             |
| cog     | the trading cog              | ~10 m long                    | same                                             |
| rival   | race boats (Admiral Vane)    | ~5.5 m long                   | same                                             |
| ketch   | boats in stories and jobs    | ~5.5 m long                   | same                                             |
| kraken  | the kraken's head            | ~18 m across                  | the arms stay the game's                         |
| whale   | the whale                    | ~12 m long                    |                                                  |
| buoy    | race and channel buoys       | ~3 m tall                     |                                                  |

Size and direction are set automatically (the model takes the place of the game's one); fine-tune with the sliders.

**Meshy export:** GLB · Remesh / low poly · target ~10k triangles for ships and the sailor, ~3–5k for small things ·
textures 1024 px. Lighter models = smoother on a phone.

**Try on the phone:** Settings → Developer buttons on → DEV → Models (Meshy) → pick a slot → choose the .glb.

**Into the game for everyone:** `node tools/meshy-bake.mjs <slot> <file.glb> '<settings from "Copy settings">'`
→ writes `assets/meshy/<slot>.json` and `assets/meshy/manifest.json`; publish those.
