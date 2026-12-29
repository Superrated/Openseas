#!/bin/bash
# the same three steps for the tryout islands of another shape (islands/shapes-tryout.js, big-tryout.js), into a file of their own: far-baked.js is not touched.
# (run tests/prep.sh first. Triangles go by the length of the outline: 1500 for 330 m, as an ordinary island has)
set -e; cd "$(dirname "$0")/../.."; T=$(mktemp -d)
g++ -O3 -march=native -o $T/simplify tools/far-bake/simplify.cpp
SHAPES=1 node tools/far-bake/export.js tests/out/game $T/isl
python3 -c "
import json
for m in json.load(open('$T/isl/meta.json')): print(m['i'],round(1500*max(1,m['len']/330)*(1.4 if m['big'] else 1.25 if m['len']>700 else 1)))" | xargs -P 2 -L 1 bash -c "$T/simplify $T/isl/\$0.bin $T/isl/\$0.far \$1"
python3 tools/far-bake/pack.py $T/isl js/islands/shapes-baked.js
sed -i 's/^const FAR_BAKED = \[$/const SHAPES_BAKED = [/; s/^\/\/ made by tools\/far-bake (see its README): every island/\/\/ made by tools\/far-bake\/shapes.sh: the tryout islands of another shape,/' js/islands/shapes-baked.js; rm -rf $T
