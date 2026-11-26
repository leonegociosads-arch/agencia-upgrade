# Build soft membership maps (subpixel coverage) for classes 0 black,1 white,2 green,3 petrol
from PIL import Image; import numpy as np
from scipy import ndimage as ndi
A=np.asarray(Image.open('../refs/logo-oficial-com-nome.png').convert('RGB')).astype(float)
lab=np.load('lab.npy').copy()
# clean petrol: keep the largest component only; others -> nearest of black/white by R
l,n=ndi.label(lab==3); sizes=ndi.sum(lab==3,l,range(1,n+1)); big=np.argmax(sizes)+1
small=(lab==3)&(l!=big); lab[small]=np.where(A[...,0][small]>60,1,0)
# clean green: keep two largest comps
l,n=ndi.label(lab==2); sizes=ndi.sum(lab==2,l,range(1,n+1)); keep=np.argsort(sizes)[-2:]+1
lab[(lab==2)&~np.isin(l,keep)]=0
H,W=lab.shape; K=4
E=np.zeros((K,H,W,3))
for k in range(K):
    pure=ndi.binary_erosion(lab==k,iterations=3).astype(float)
    if k==0: E[0]=0; continue
    num=np.stack([ndi.uniform_filter(A[...,c]*pure,25) for c in range(3)],-1)
    den=ndi.uniform_filter(pure,25)[...,None]
    g=(A[lab==k]).mean(0)
    E[k]=np.where(den>1e-3,num/np.maximum(den,1e-6),g)
M=np.zeros((K,H,W))
for k in range(K): M[k]=(lab==k)
# boundary pixels
bd=np.zeros((H,W),bool)
for k in range(K):
    m=lab==k; bd|= m ^ ndi.binary_erosion(m) ; bd|= ndi.binary_dilation(m) & ~m
ys,xs=np.nonzero(bd)
for y,x in zip(ys,xs):
    y0,y1,x0,x1=max(y-1,0),min(y+2,H),max(x-1,0),min(x+2,W)
    cls=np.unique(lab[y0:y1,x0:x1])
    c=A[y,x]
    if len(cls)==1: continue
    Em=np.stack([E[k][y,x] for k in cls],1)  # 3 x m
    m=len(cls)
    Mat=np.vstack([Em,np.ones((1,m))*100.0]); rhs=np.concatenate([c,[100.0]])
    f,*_=np.linalg.lstsq(Mat,rhs,rcond=None)
    f=np.clip(f,0,None); s=f.sum(); f=f/s if s>0 else f
    for k in range(K): M[k,y,x]=0
    for i,k in enumerate(cls): M[k,y,x]=f[i]
np.save('soft.npy',M.astype(np.float32)); np.save('lab_clean.npy',lab)
print('ok',[float(M[k].sum()) for k in range(K)])
