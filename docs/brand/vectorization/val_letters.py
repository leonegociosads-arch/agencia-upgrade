import json,numpy as np,sys,re
from validate import *
from scipy import ndimage as ndi
M=np.load('soft.npy'); cov=M[1].copy(); cov[:870]=0
l,n=ndi.label(cov>0.5)
meta=json.load(open('letters/meta.json'))
src=sys.argv[1]; tag=sys.argv[2] if len(sys.argv)>2 else 'x'
d=json.load(open(src))
ren=render_masks(d,tag='let')
refs={}
tot_ref=np.zeros_like(cov); tot_ren=np.zeros_like(cov)
for m in meta:
    k=f"{m['ch']}_{m['idx']}"
    x0,y0,x1,y1=m['bbox']; lid=l[(y0+y1)//2, :][x0:x1]
    # component id = most common nonzero label in bbox
    lab_box=l[y0:y1,x0:x1]; vals,cnt=np.unique(lab_box[lab_box>0],return_counts=True); lid=vals[np.argmax(cnt)]
    ref=np.where(ndi.binary_dilation(l==lid,iterations=3),cov,0)
    refs[k]=ref; tot_ref+=ref; tot_ren+=ren[k]
    iou,soft,miss,extra=metrics(ref,ren[k])
    ncmd=len(re.findall('[MLCAQZ]',d[k]))
    print(f'{k}: IoU={iou:.4f} soft={soft:.4f} miss={miss} extra={extra} cmds={ncmd}')
print('LETTERS TOTAL',metrics(np.clip(tot_ref,0,1),np.clip(tot_ren,0,1)))
overlay(np.clip(tot_ref,0,1),np.clip(tot_ren,0,1),f'../shots/logo-validacao-nome-{tag}.png',crop=(310,895,945,1000),scale=2)
