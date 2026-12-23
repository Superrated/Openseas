import sys,glob,os
from PIL import Image,ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); fs=sys.argv[4].split(',') if len(sys.argv)>4 else [os.path.basename(f)[:-4] for f in sorted(glob.glob(d+'/*.png'))]
W=300;ims=[]
for f in fs:
    im=Image.open(f'{d}/{f}.png').convert('RGB');im=im.resize((W,int(im.height*W/im.width)));ImageDraw.Draw(im).text((6,6),f,fill=(255,40,40));ims.append(im)
h=ims[0].height;r=(len(ims)+c-1)//c;S=Image.new('RGB',(W*c,h*r))
for i,im in enumerate(ims):S.paste(im,(i%c*W,i//c*h))
S.save(o,quality=85)
