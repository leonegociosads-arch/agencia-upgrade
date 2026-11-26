from PIL import Image; import numpy as np
from scipy import ndimage as ndi
a=np.asarray(Image.open('../refs/logo-oficial-com-nome.png').convert('RGB')).astype(int)
R,G,B=a[...,0],a[...,1],a[...,2]
lab=np.zeros(R.shape,np.uint8)
white=(R>110)&(np.abs(R-G)<40)
green=(G-R>60)&(G-B>20)
petrol=(B>G-25)&(B>35)&(R<60)&~white
lab[white]=1; lab[green]=2; lab[petrol]=3
np.save('lab.npy',lab)
for k,n in [(1,'white'),(2,'green'),(3,'petrol')]:
    m=lab==k; ys,xs=np.nonzero(m); print(n,m.sum(),xs.min(),xs.max(),ys.min(),ys.max())
    l,nc=ndi.label(m); sizes=ndi.sum(m,l,range(1,nc+1)); print(' comps',nc,sorted(sizes.astype(int))[-12:])
pal=np.array([[0,0,0],[255,255,255],[0,200,80],[0,90,255]],np.uint8)
Image.fromarray(pal[lab]).save('lab.png')
