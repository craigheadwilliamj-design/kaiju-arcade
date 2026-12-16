# Drop everything in a fire frame that isn't attached to the robot: components not touching the aim pose's silhouette (grown by G px).
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src,aim,out,G=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
A=np.asarray(Image.open(aim).convert('RGBA'))[...,3]>0
body=ndimage.binary_dilation(A,iterations=G)
im=np.asarray(Image.open(src).convert('RGBA')).copy();n=im.shape[1]//256
for i in range(n):
    f=im[:,i*256:(i+1)*256];lab,k=ndimage.label(f[...,3]>0,structure=np.ones((3,3)))
    keep=np.isin(lab,np.unique(lab[body&(lab>0)]))
    f[~keep]=0
    # anything right of the battery front + G that is still attached (a missile leaving the cells) goes too
    xs=np.nonzero(A.any(0))[0];f[:,xs.max()+G:]=0
Image.fromarray(im).save(out)
