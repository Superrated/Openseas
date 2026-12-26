# What of an island is ever seen

`bash tools/seen/bake.sh` (all, about half an hour on two cores) or `bash tools/seen/bake.sh "Hush;Lull"` (a minute each).

1. `export.js` builds each island as the game does and writes the triangles of its big still pieces.
2. `seen.c` looks at it from 12,000 places where a boat or a camera can be (the sea is filled in from outside; eyes over land only well above it)
   and notes for each triangle which sides show. Small things (under 36 cm) hide nothing, because they are left out from a distance.
3. `pack.py` puts the answers in `js/islands/seen-baked.js`.

**After any change to an island** (its shape, houses, trees, quay, the boats that lie there): bake that island again. Forgotten? Nothing breaks: an island that
no longer matches its list is drawn whole, only dearer. `node tests/seen.js` names those islands. The Blender pass of the island parts (stage 7) ends with a full bake.
