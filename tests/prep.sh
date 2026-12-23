#!/bin/bash
# a copy of the game to test on: out/game as it is, out/robot with steering the robot can take over (play.js)
cd "$(dirname "$0")" && mkdir -p out && rm -rf out/game out/robot
mkdir out/game && cp -r ../index.html ../css ../js ../data ../assets ../lib out/game/ && cp -r out/game out/robot
grep -rlE "^const in[XY]\b" out/robot/js | xargs sed -i.bak -E 's/^const (in[XY])\b/let \1/'
find out/robot -name '*.bak' -delete
