# side by side: python3 strip.py out.jpg height a.png b.png ...
import sys
from PIL import Image
o,h,*f=sys.argv[1:];h=int(h)
I=[Image.open(x).convert('RGB') for x in f];I=[i.resize((i.width*h//i.height,h)) for i in I]
S=Image.new('RGB',(sum(i.width+6 for i in I),h));x=0
for i in I:S.paste(i,(x,0));x+=i.width+6
S.save(o,quality=88)
