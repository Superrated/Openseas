# pictures side by side: python3 sheetn.py out.jpg columns a.jpg b.jpg ...   (scale: W=300)
import sys,os
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);w=int(os.environ.get('W',330));I=[Image.open(x).convert('RGB') for x in f];h=I[0].size[1]*w//I[0].size[0]
S=Image.new('RGB',(w*c+4*(c-1),(h+4)*((len(I)+c-1)//c)),'white')
for i,m in enumerate(I): S.paste(m.resize((w,h),Image.LANCZOS),((i%c)*(w+4),(i//c)*(h+4)))
S.save(o,quality=86)
