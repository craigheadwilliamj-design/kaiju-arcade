# Erase PixelLab's drawn wall edge: pixels whose row-run of opaque pixels is <=4 wide, stacked >=14 tall.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,out=sys.argv[1],sys.argv[2]
im=np.asarray(Image.open(src).convert('RGBA')).copy();n=im.shape[1]//256
for i in range(1,n):
    f=im[:,i*256:(i+1)*256];a=f[...,3]>0
    thin=np.zeros_like(a)
    for y in range(256):
        r=a[y];x=0
        while x<256:
            if r[x]:
                e=x
                while e<256 and r[e]:e+=1
                if e-x<=4: thin[y,x:e]=True
                x=e
            else:x+=1
    lab,k=ndimage.label(thin,structure=np.ones((3,3)))
    for j in range(1,k+1):
        ys,xs=np.nonzero(lab==j)
        if ys.max()-ys.min()>=14 and xs.max()-xs.min()<=6: f[lab==j]=0
    # drop now-orphaned specks
    a=f[...,3]>0;lab,k=ndimage.label(a);sz=ndimage.sum(a,lab,range(1,k+1))
    for j,s in enumerate(sz,1):
        if s<30: f[lab==j]=0
Image.fromarray(im).save(out)
