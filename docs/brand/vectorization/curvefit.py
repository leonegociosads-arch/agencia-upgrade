import numpy as np
from scipy.optimize import least_squares, minimize_scalar
from geom import *
class End:
    """endpoint spec: ('line', m, d_out) point = m + d_line*s with tangent d_out (direction of travel at that end, pointing INTO the curve at start / OUT of curve at end)
       or ('free',) with x,y,ang params"""
def build(params, spec):
    """spec: dict(start=('line',m,dline,tdir) | ('free',), end=..., K=joints)
    tdir: travel direction of the curve at that end."""
    i=0; segs=[]
    pts=[]; dirs=[]
    st=spec['start']
    if st[0]=='line':
        s=params[i]; i+=1; pts.append(st[1]+st[2]*s); dirs.append(st[3])
    else:
        x,y,a=params[i:i+3]; i+=3; pts.append(P(x,y)); dirs.append(P(np.cos(a),np.sin(a)))
    for k in range(spec['K']):
        x,y,a=params[i:i+3]; i+=3; pts.append(P(x,y)); dirs.append(P(np.cos(a),np.sin(a)))
    en=spec['end']
    if en[0]=='line':
        s=params[i]; i+=1; pts.append(en[1]+en[2]*s); dirs.append(en[3])
    else:
        x,y,a=params[i:i+3]; i+=3; pts.append(P(x,y)); dirs.append(P(np.cos(a),np.sin(a)))
    for k in range(len(pts)-1):
        h1,h2=params[i:i+2]; i+=2
        segs.append(('C',pts[k],pts[k]+dirs[k]*h1,pts[k+1]-dirs[k+1]*h2,pts[k+1]))
    return segs
def fit_curve(data, spec, x0, pre=None, post=None, bounds=None):
    """pre/post: functions(segs)-> list of segs prepended/appended for distance computation"""
    def res(p):
        segs=build(p,spec)
        ch=(pre(segs) if pre else [])+segs+(post(segs) if post else [])
        return dist_to(data,sample_chain(ch,0.2))
    r=least_squares(res,x0,diff_step=1e-4,max_nfev=4000, **({'bounds':bounds} if bounds else {}))
    d=res(r.x)
    return r.x, build(r.x,spec), float(np.sqrt((d**2).mean())), float(d.max())
def fit_fillet(data,X,u,v,rguess,L=60):
    def chain(r):
        tA,tB,c,sw=fillet(X,u,v,r)
        return [('L',X-u*L,tA),('A',tA,tB,c,r,sw),('L',tB,X+v*L)]
    f=lambda r: (dist_to(data,sample_chain(chain(r),0.1))**2).mean()
    o=minimize_scalar(f,bounds=(0.3,rguess*4),method='bounded')
    r=o.x; d=dist_to(data,sample_chain(chain(r),0.1))
    return r, float(np.sqrt((d**2).mean())), float(d.max())
