#!/bin/bash
# what of every island is ever seen: bash tools/seen/bake.sh ["name;name"]   (all of them: about a quarter of an hour on two cores)
set -e; cd "$(dirname "$0")/../.."; T=$(mktemp -d); bash tests/prep.sh
gcc -O3 -march=native -ffast-math -fopenmp -o $T/seen tools/seen/seen.c -lm
node tools/seen/export.js tests/out/game $T/isl "$1"
python3 -c "
import json
for m in json.load(open('$T/isl/meta.json')): print(m['f'],m['r'],*(m['j'] or []))" | while read f r j; do $T/seen $T/isl/$f.bin $r ${VIEWS:-12000} 512 $j; done
python3 tools/seen/pack.py $T/isl js/islands/seen-baked.js; rm -rf $T
