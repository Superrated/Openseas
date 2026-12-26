#!/bin/bash
# the story people one by one, big: from the front, three quarters and behind, standing as they stand.   bash closeup.sh out/x.jpg pip,vane   (run from tests/)
L=$(echo "$2" | sed 's/\([^,]*\)/cast \1/g'); for y in .05 .75 3.5; do CYAW=$y ACT=idle AT=.15 bash life.sh out/cu_$y.png "$L" $y ${3:-620} 1 >/dev/null; done
python3 -c "
from PIL import Image
L=[Image.open(f'out/cu_{y}.png') for y in ('.05','.75','3.5')];w,h=L[0].size;n=h//w
o=Image.new('RGB',(w*3,h));[o.paste(m,(i*w,0)) for i,m in enumerate(L)];o.save('$1',quality=90)"
