import sys
from PIL import Image
o=sys.argv[1];h=int(sys.argv[2]);L=[Image.open(f).convert('RGB') for f in sys.argv[3:]]
L=[i.resize((i.width*h//i.height,h)) for i in L]
s=Image.new('RGB',(sum(i.width+6 for i in L),h),'white');x=0
for i in L:s.paste(i,(x,0));x+=i.width+6
s.save(o,quality=88)
