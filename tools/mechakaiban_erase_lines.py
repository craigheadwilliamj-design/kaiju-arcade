# After erase_wall.py: erase straight dark wall/ledge lines that touch the body. A dark (outline) run >=20 px long, straight
# vertical with transparency on its right, or straight horizontal with transparency above or below, is a drawn edge, not him.
import sys, numpy as np
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
im=np.asarray(Image.open(src).convert('RGBA')).copy();n=im.shape[1]//256
for i in range(1,n) if len(sys.argv)<4 else range(n):
    f=im[:,i*256:(i+1)*256];a=f[...,3]>0;dk=a&(f[...,:3].astype(int).sum(-1)<200)
    kill=np.zeros_like(a)
    for _ in range(2):
        for x in range(255):
            col=dk[:,x]&~a[:,x+1];y=0
            while y<256:
                if col[y]:
                    e=y
                    while e<256 and col[e]:e+=1
                    if e-y>=20:kill[y:e,x]=True
                    y=e
                else:y+=1
        for y in range(1,255):
            row=dk[y]&(~a[y-1]|~a[y+1]);x=0
            while x<256:
                if row[x]:
                    e=x
                    while e<256 and row[e]:e+=1
                    if e-x>=20:kill[y,x:e]=True
                    x=e
                else:x+=1
        f[kill]=0;a=f[...,3]>0;dk=a&(f[...,:3].astype(int).sum(-1)<200)
Image.fromarray(im).save(out)
