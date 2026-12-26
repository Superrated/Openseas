#!/bin/bash
# the models of one script, big, in the game's own light:   bash m.sh <out.jpg> "name,name" [side]     (part names; run from tests/)
cp ../js/baked/*.js out/game/js/baked/; cp ../js/boat/*.js out/game/js/boat/; cp ../index.html out/game/
node assets.js out/game "$1" "baked:$2" ${3:-.45} | grep -v "errors \[\]"
