# Restore the aim pose over anything a fire frame changed outside the battery boxes, except real smoke puffs (pale blobs >= 12 px).
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,aimp,out,start=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
aim=np.asarray(Image.open(aimp).convert('RGBA')).astype(int)
im=np.asarray(Image.open(src).convert('RGBA')).copy().astype(int)
yy,xx=np.mgrid[0:192,0:256];inbox=np.zeros((192,256),bool)
for x0,x1,y0,y1 in [(44,102,27,64),(134,166,27,58)]: inbox|=(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
for i in range(start,im.shape[1]//256):
    f=im[:,i*256:(i+1)*256];rgb=f[...,:3]/255.;mx=rgb.max(-1);mn=rgb.min(-1);sat=(mx-mn)/np.maximum(mx,1e-6)
    pale=(sat<.12)&(mx>.8)&(f[...,3]>0);lab,k=ndimage.label(pale);sz=ndimage.sum(pale,lab,range(k+1))
    smoke=pale&(sz[lab]>=12)
    d=(np.abs(f-aim).sum(-1)>40)&~inbox&~smoke;f[d]=aim[d]
Image.fromarray(im.astype(np.uint8)).save(out)
