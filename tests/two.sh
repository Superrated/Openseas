#!/bin/bash
# islands old beside new:   bash two.sh <old game> <out.jpg> "name;name" [distance] [camera height] [look height] [angles]     (run from tests/, new = out/game)
bash prep.sh >/dev/null 2>&1; node bare.js $1 o2 "$3" ${7:-.15} ${4:-60} ${5:-14} ${6:-16} | grep -v "ms "; node bare.js out/game n2 "$3" ${7:-.15} ${4:-60} ${5:-14} ${6:-16} | cut -c1-60
F=$(echo "$3" | tr ';' '\n' | sed "s/[^A-Za-z0-9_]//g" | while read n; do for i in $(seq 0 $(($(echo ${7:-.15} | tr ',' '\n' | wc -l)-1))); do echo "out/o2_${n}_$i.jpg out/n2_${n}_$i.jpg"; done; done)
python3 sheetj.py $2 4 480 $F
