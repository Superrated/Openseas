#!/bin/bash
# the captain, old beside new, from the sides you see him.   bash him.sh out/x.jpg [views] [time]   (run from tests/, after prep.sh; an older game in out/old268)
V=${2:-him_b,him_q,him_s,him_f,face}; L=""
for g in old268 game; do node wren.js out/$g hm_$g $V ${3:-.42} | grep -v "errors \[\]"; for v in ${V//,/ }; do L="$L out/hm_${g}_$v.png"; done; done
python3 sheetj.py $1 $(echo ${V//,/ } | wc -w) 380 $L
