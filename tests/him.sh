#!/bin/bash
# the captain, old and new, from the sides you see him.   bash him.sh out/x.jpg "a b c" [views] [time]   (run from tests/, after prep.sh; the old game in out/old268)
V=${3:-him_b,him_q,him_s,him_f,face}; F=""; rm -f out/hm_*.png
[ -d out/old268 ] && node wren.js out/old268 hm_old $V ${4:-.42} | grep -v "errors \[\]" && F="old"
for h in $2; do node wren.js out/game hm_$h $V ${4:-.42} hero=$h | grep -v "errors \[\]"; F="$F $h"; done
L=""; for h in $F; do for v in ${V//,/ }; do L="$L out/hm_${h}_$v.png"; done; done
python3 sheetj.py $1 $(echo ${V//,/ } | wc -w) 380 $L
