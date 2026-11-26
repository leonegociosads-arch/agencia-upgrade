import json,numpy as np,subprocess,os,sys
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
TOOLS=os.path.join(HERE,'..','vtools')
def render_masks(paths, size=1254, tag='r'):
    """paths: {id: d}; returns {id: coverage array} rendered white on black"""
    jobs=[]
    for k,d in paths.items():
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}"><path d="{d}" fill="#fff" fill-rule="evenodd"/></svg>'
        jobs.append(dict(svg=svg,out=os.path.join(HERE,'rend',f'{tag}_{k}.png')))
    os.makedirs(os.path.join(HERE,'rend'),exist_ok=True)
    jf=os.path.join(HERE,'rend','jobs.json'); json.dump(jobs,open(jf,'w'))
    subprocess.run(['node',os.path.join(TOOLS,'render.js'),jf],check=True,timeout=120,cwd=TOOLS)
    return {k:np.asarray(Image.open(j['out']).convert('L')).astype(np.float32)/255 for k,j in zip(paths,jobs)}
def metrics(ref,ren):
    rb=ref>0.5; sb=ren>0.5
    iou=(rb&sb).sum()/max((rb|sb).sum(),1)
    soft=np.minimum(ref,ren).sum()/max(np.maximum(ref,ren).sum(),1e-9)
    return float(iou),float(soft),int((rb&~sb).sum()),int((sb&~rb).sum())
def overlay(ref,ren,out,crop=None,scale=1):
    rb=ref>0.5; sb=ren>0.5
    img=np.zeros(ref.shape+(3,),np.uint8)
    img[rb&sb]=(70,70,70)
    img[rb&~sb]=(255,40,40)   # only in reference (missing in SVG) -> red
    img[sb&~rb]=(0,230,255)   # only in SVG (extra) -> cyan
    im=Image.fromarray(img)
    if crop: im=im.crop(crop)
    if scale!=1: im=im.resize((im.width*scale,im.height*scale),Image.NEAREST)
    im.save(out)
