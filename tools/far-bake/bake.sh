#!/bin/bash
# all three steps. (3000 triangles for a harbour island, 1500 for the others)
set -e; cd "$(dirname "$0")/../.."; T=$(mktemp -d)
g++ -O3 -march=native -o $T/simplify tools/far-bake/simplify.cpp
node tools/far-bake/export.js tests/out/game $T/isl
python3 -c "
import json
for m in json.load(open('$T/isl/meta.json')): print(m['i'],3000 if m['main'] or m['name']=='Lantern Hold' else 1500)" | xargs -P 2 -L 1 bash -c "$T/simplify $T/isl/\$0.bin $T/isl/\$0.far \$1"
python3 tools/far-bake/pack.py $T/isl js/islands/far-baked.js; rm -rf $T
