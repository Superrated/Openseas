# spots.js pictures side by side: python3 sheet5.py out.png tag [names]   (two tags: a,b = before above after)
import sys,os
from PIL import Image
tags=sys.argv[2].split(','); n=(sys.argv[3].split(',') if len(sys.argv)>3 else 'noon patch side ice iceopen floes whirl reef log splash splashs rock cliff low high rlow'.split())
if len(tags)==1:
    W=Image.new('RGB',(330*8,588*((len(n)+7)//8)))
    for i,q in enumerate(n):
        p=f'out/{tags[0]}_{q}.png'
        if os.path.exists(p): W.paste(Image.open(p).convert('RGB').resize((330,588)),(i%8*330,i//8*588))
else:
    W=Image.new('RGB',(330*len(n),588*len(tags)))
    for j,t in enumerate(tags):
        for i,q in enumerate(n):
            p=f'out/{t}_{q}.png'
            if os.path.exists(p): W.paste(Image.open(p).convert('RGB').resize((330,588)),(i*330,j*588))
W.save(sys.argv[1])
