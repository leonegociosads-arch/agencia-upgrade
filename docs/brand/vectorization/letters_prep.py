import numpy as np, json, os
from PIL import Image
from scipy import ndimage as ndi
A=np.asarray(Image.open('../refs/logo-oficial-com-nome.png').convert('RGB')).astype(float)
M=np.load('soft.npy')
cov=M[1].copy(); cov[:870]=0
l,n=ndi.label(cov>0.5); sl=ndi.find_objects(l); sizes=ndi.sum(cov>0.5,l,range(1,n+1))
comps=[(sl[i][1].start,i+1,sizes[i],sl[i]) for i in range(n) if sizes[i]>200]
comps.sort()
names='UPGRADE'
os.makedirs('letters',exist_ok=True)
import sys
SIG=float(sys.argv[1]) if len(sys.argv)>1 else 0
S=8; pad=6; meta=[]
for (x0,lid,sz,s),ch in zip(comps,names):
    y0,y1,xa,xb=s[0].start-pad,s[0].stop+pad,s[1].start-pad,s[1].stop+pad
    m=np.where(ndi.binary_dilation(l==lid,iterations=3),cov,0)[y0:y1,xa:xb]
    # upsample coverage with bicubic (pixel centers aligned)
    im=Image.fromarray((m*255).astype(np.uint8)).resize(((xb-xa)*S,(y1-y0)*S),Image.BICUBIC)
    im=Image.fromarray(ndi.gaussian_filter(np.asarray(im).astype(float),SIG).clip(0,255).astype(np.uint8))
    inv=Image.fromarray(255-np.asarray(im))
    inv.save(f'letters/{ch}_{len(meta)}.png')
    col=A[y0:y1,xa:xb][m>0.98]
    meta.append(dict(ch=ch,idx=len(meta),x=xa,y=y0,w=xb-xa,h=y1-y0,S=S,area=float(sz),bbox=[int(s[1].start),int(s[0].start),int(s[1].stop),int(s[0].stop)],
                     color_mean=col.mean(0).round(1).tolist(),color_top=A[s[0].start+3:s[0].start+8,xa:xb][m[pad+3:pad+8]>0.98].mean(0).round(1).tolist(),
                     color_bottom=A[s[0].stop-8:s[0].stop-3,xa:xb][m[-pad-8:-pad-3]>0.98].mean(0).round(1).tolist()))
    print(ch,meta[-1]['bbox'],sz,meta[-1]['color_top'],meta[-1]['color_bottom'])
json.dump(meta,open('letters/meta.json','w'),indent=1)
