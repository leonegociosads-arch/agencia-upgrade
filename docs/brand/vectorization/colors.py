import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
A=np.asarray(Image.open('../refs/logo-oficial-com-nome.png').convert('RGB')).astype(float)
ref=np.load('ref_sym.npy'); keys=json.load(open('ref_sym_keys.json'))
H,W=A.shape[:2]; yy,xx=np.mgrid[0:H,0:W]+0.5
out={}
def hexc(c): return '#%02X%02X%02X'%tuple(int(round(v)) for v in np.clip(c,0,255))
for k,m in zip(keys,ref):
    pure=ndi.binary_erosion(m>0.99,iterations=3)
    X=np.stack([xx[pure],yy[pure],np.ones(pure.sum())],1); C=A[pure]
    lum=C@[0.2126,0.7152,0.0722]
    coef,*_=np.linalg.lstsq(X,lum,rcond=None); g=coef[:2]; gn=np.linalg.norm(g)
    if gn<1e-3: dirv=np.array([0,1.0])
    else: dirv=-g/gn   # direction from light to dark
    proj=X[:,:2]@dirv; p5,p95=np.percentile(proj,[3,97])
    s=C[proj<=p5].mean(0); e=C[proj>=p95].mean(0)
    cen=X[:,:2].mean(0)
    sp=cen+dirv*(p5-cen@dirv); ep=cen+dirv*(p95-cen@dirv)
    out[k]=dict(start=hexc(s),end=hexc(e),mean=hexc(C.mean(0)),angle_deg=float(np.degrees(np.arctan2(dirv[1],dirv[0]))),
               from_pt=[round(float(v),1) for v in sp],to_pt=[round(float(v),1) for v in ep],lum_slope_per_100px=float(gn*100))
    print(k,out[k])
# letters
lab=np.load('lab_clean.npy'); let=(lab==1); let[:880]=False; pure=ndi.binary_erosion(let,iterations=2)
C=A[pure]; ys=yy[pure]
out['letters']=dict(top=hexc(C[ys<915].mean(0)),bottom=hexc(C[ys>982].mean(0)),mean=hexc(C.mean(0)))
print('letters',out['letters'])
# green facet band check
for y in (250,320,600,700):
    row=A[y,700:900]; print(y,[(x+700,tuple(int(v) for v in row[x])) for x in range(100,140,4)])
json.dump(out,open('colors.json','w'),indent=1)
