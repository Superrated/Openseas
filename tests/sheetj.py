import sys,glob,os
from PIL import Image,ImageDraw
# python3 sheetj.py out.jpg columns width files...
o,c,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ims=[]
for f in sys.argv[4:]:
    im=Image.open(f).convert('RGB');im=im.resize((W,int(im.height*W/im.width)));ImageDraw.Draw(im).text((6,6),os.path.basename(f)[:-4],fill=(255,40,40));ims.append(im)
h=max(i.height for i in ims);r=(len(ims)+c-1)//c;S=Image.new('RGB',(W*c,h*r))
for i,im in enumerate(ims):S.paste(im,(i%c*W,i//c*h))
S.save(o,quality=86)
