import numpy as np, json
import matplotlib; matplotlib.use('Agg')
from contourpy import contour_generator
M=np.load('soft.npy')
H,W=M.shape[1:]
def region_map(k,y0,y1,x0=0,x1=None):
    m=np.zeros((H,W),np.float32); m[y0:y1,x0:x1]=M[k][y0:y1,x0:x1]; return m
def contours(m):
    yy,xx=np.mgrid[0:H,0:W]+0.5
    cg=contour_generator(xx,yy,m)
    return [l for l in cg.lines(0.5) if len(l)>20]
regs={'white':region_map(1,250,870),'petrol':region_map(3,250,870)}
g=region_map(2,100,870)
# split green upper/lower by the cut: label comps
from scipy import ndimage as ndi
l,n=ndi.label(g>0.5); s=ndi.sum(g>0.5,l,range(1,n+1)); order=np.argsort(s)[::-1]+1
c1=(ndi.binary_dilation(l==order[0],iterations=2)); c2=(ndi.binary_dilation(l==order[1],iterations=2))
ga=g*c1; gb=g*c2
# upper one has smaller y centroid
if ndi.center_of_mass(l==order[0])[0] < ndi.center_of_mass(l==order[1])[0]: regs['greenUpper'],regs['greenLower']=ga,gb
else: regs['greenUpper'],regs['greenLower']=gb,ga
out={}
for k,m in regs.items():
    cs=contours(m); cs=sorted(cs,key=len,reverse=True)
    out[k]=[c.tolist() for c in cs]
    print(k,[len(c) for c in cs][:5])
json.dump(out,open('contours.json','w'))
