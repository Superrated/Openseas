#!/bin/bash
# the same three steps for the tryout islands (islands/shapes-tryout.js, big-tryout.js), into files of their own: far-baked.js is not touched. Run it after any change to
# those, to island-shape.js, island-parts.js or lab-islands.js.
# A large island: two levels for each part (islands/island-levels.js), the ground in a coarser net of its own, the rest melted down; and big-baked.js
#   ONLY=Walland bash tools/far-bake/shapes.sh     only that large island, the rest stays as it was baked
set -e; cd "$(dirname "$0")/../.."; T=$(mktemp -d); rm -rf $T/game; mkdir $T/game; cp -r index.html css js data assets lib $T/game/ # (a copy of its own: tests/out may be in use)
if [ -n "$ONLY" ]; then cp js/islands/shapes-baked.js $T/shapes0.js; cp js/islands/big-baked.js $T/big0.js; fi
g++ -O3 -march=native -o $T/simplify tools/far-bake/simplify.cpp
SHAPES=1 node tools/far-bake/export.js $T/game $T/isl
python3 -c "
import json
M=json.load(open('$T/isl/meta.json'))
for m in M:
    t=str(m['i'])[-1]; m['net']=t in 'mf'
    print(m['i'],${MID:-3300} if t=='m' else ${FAR:-520} if t=='f' else round(1500*max(1,m['len']/330)*(1.25 if m['len']>700 else 1)))
json.dump(M,open('$T/isl/meta.json','w'))" | xargs -P 2 -L 1 bash -c "$T/simplify $T/isl/\$0.bin $T/isl/\$0.far \$1"
python3 tools/far-bake/pack.py $T/isl js/islands/shapes-baked.js
python3 tools/far-bake/pack-big.py $T/isl js/islands/big-baked.js
sed -i 's/^const FAR_BAKED = \[$/const SHAPES_BAKED = [/; s/^\/\/ made by tools\/far-bake (see its README): every island/\/\/ made by tools\/far-bake\/shapes.sh: the tryout islands of another shape,/' js/islands/shapes-baked.js
if [ -n "$ONLY" ]; then python3 tools/far-bake/merge.py $T; fi
rm -rf $T
