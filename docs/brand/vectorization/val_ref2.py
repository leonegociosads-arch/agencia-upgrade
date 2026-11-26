import json,numpy as np,os,subprocess
from PIL import Image
from scipy import ndimage as ndi
from scipy.optimize import minimize
from validate import TOOLS,HERE,metrics,overlay
im=np.asarray(Image.open('../refs/logo-oficial-simbolo.png').convert('RGBA')).astype(float)
alpha=im[...,3]/255
l,n=ndi.label(alpha>0.5); s=ndi.sum(alpha>0.5,l,range(1,n+1)); keep=np.isin(l,np.argsort(s)[::-1][:2]+1)  # body + green upper
ref=alpha*ndi.binary_dilation(keep,iterations=2)
ys,xs=np.nonzero(ref>0.5); print('ref2 bbox',xs.min(),xs.max()+1,ys.min(),ys.max()+1)
F=json.load(open('out/final.json'))
sb=F['frame']['symbolBounds']
d=" ".join(r['d'] for r in F['regions'] if r['kind']=='symbol')
def render(sx,sy,tx,ty,out):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="1254" height="1254" viewBox="0 0 1254 1254"><path transform="matrix({sx} 0 0 {sy} {tx} {ty})" d="{d}" fill="#fff"/></svg>'
    jf=os.path.join(HERE,'rend','r2.json'); json.dump([dict(svg=svg,out=out)],open(jf,'w'))
    subprocess.run(['node',os.path.join(TOOLS,'render.js'),jf],check=True,timeout=60,cwd=TOOLS,capture_output=True)
    return np.asarray(Image.open(out).convert('L')).astype(float)/255
# initial from bbox
bx0,bx1,by0,by1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
sx=(bx1-bx0)/sb['width']; sy=(by1-by0)/sb['height']
tx=bx0-sb['minX']*sx; ty=by0-sb['minY']*sy
print('bbox scale sx,sy',sx,sy)
out=os.path.join(HERE,'rend','r2.png')
best=None
# small grid refine of uniform scale + translation
for ds in np.linspace(-0.01,0.01,5):
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            s_=(sx+sy)/2+ds
            cx=(bx0+bx1)/2; cy=(by0+by1)/2
            mx=(sb['minX']+sb['maxX'])/2; my=(sb['minY']+sb['maxY'])/2
            ren=render(s_,s_,cx-mx*s_+dx,cy-my*s_+dy,out)
            iou=metrics(ref,ren)[0]
            if best is None or iou>best[0]: best=(iou,s_,dx,dy,ren)
iou,s_,dx,dy,ren=best
print('symbol-only ref: best uniform scale',s_,'dx,dy',dx,dy,'IoU',iou,'soft',metrics(ref,ren)[1])
overlay(ref,ren,'../shots/logo-validacao-ref-simbolo.png',crop=(390,150,930,860))
