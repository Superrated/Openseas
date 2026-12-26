#!/bin/bash
# the creatures as the game puts them together, big:   bash life.sh <out.jpg> "life seal,life cat" [side seen from, 2.6 = from the front] [size] [columns]   (run from tests/)
cp ../js/baked/*.js out/game/js/baked/; for d in boat life play world render islands people; do cp ../js/$d/*.js out/game/js/$d/; done; cp ../index.html out/game/
YAW=${3:-2.6} SZ=${4:-420} C=${5:-4} node assets.js out/game "$1" "$2" | grep -v "errors \[\]"
