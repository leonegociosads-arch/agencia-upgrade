import numpy as np
from scipy.spatial import cKDTree
def P(x,y): return np.array([x,y],float)
def unit(v): return v/np.linalg.norm(v)
def line_isect(m1,d1,m2,d2):
    A=np.array([d1,-d2]).T; t=np.linalg.solve(A,m2-m1); return m1+d1*t[0]
def bez(p0,c1,c2,p3,t):
    t=np.asarray(t)[...,None]; mt=1-t
    return mt**3*p0+3*mt*mt*t*c1+3*mt*t*t*c2+t**3*p3
def bez_split(p0,c1,c2,p3,t):
    a=p0+(c1-p0)*t; b=c1+(c2-c1)*t; c=c2+(p3-c2)*t
    d=a+(b-a)*t; e=b+(c-b)*t; f=d+(e-d)*t
    return (p0,a,d,f),(f,e,c,p3)
def fillet(X,u,v,r):
    """corner X, incoming dir u, outgoing dir v, radius r -> (tA,tB,center,sweep)"""
    cosang=np.clip(np.dot(-u,v),-1,1); theta=np.arccos(cosang)  # interior angle
    t=r/np.tan(theta/2); tA=X-u*t; tB=X+v*t
    bis=unit(-u+v); c=X+bis*(r/np.sin(theta/2))
    cr=u[0]*v[1]-u[1]*v[0]; sweep=1 if cr>0 else 0
    return tA,tB,c,sweep
def arc_pts(p0,p1,c,r,sweep,n):
    a0=np.arctan2(*(p0-c)[::-1]); a1=np.arctan2(*(p1-c)[::-1])
    da=a1-a0
    if sweep==1:
        while da<0: da+=2*np.pi
    else:
        while da>0: da-=2*np.pi
    a=a0+da*np.linspace(0,1,n)
    return c+r*np.stack([np.cos(a),np.sin(a)],-1)
def seg_len(s):
    if s[0]=='L': return np.linalg.norm(s[2]-s[1])
    if s[0]=='A': return np.linalg.norm(s[2]-s[1])*1.6+1
    pts=bez(*s[1:],np.linspace(0,1,50)); return np.linalg.norm(np.diff(pts,axis=0),axis=1).sum()
def sample_seg(s,step=0.25):
    n=max(2,int(seg_len(s)/step)+2)
    if s[0]=='L': return s[1]+(s[2]-s[1])*np.linspace(0,1,n)[:,None]
    if s[0]=='A': return arc_pts(s[1],s[2],s[3],s[4],s[5],n)
    return bez(*s[1:],np.linspace(0,1,n))
def sample_chain(ch,step=0.25):
    return np.vstack([sample_seg(s,step) for s in ch])
def dist_to(pts,poly):
    tr=cKDTree(poly); d,_=tr.query(pts); return d
def seg_d(s,first,prec=3):
    f=lambda p: f"{p[0]:.{prec}f} {p[1]:.{prec}f}"
    out=(f"M{f(s[1])} " if first else "")
    if s[0]=='L': return out+f"L{f(s[2])}"
    if s[0]=='A': return out+f"A{s[4]:.{prec}f} {s[4]:.{prec}f} 0 0 {s[5]} {f(s[2])}"
    return out+f"C{f(s[2])} {f(s[3])} {f(s[4])}"
def chain_d(ch,prec=3,close=True):
    parts=[seg_d(s,i==0,prec) for i,s in enumerate(ch)]
    return " ".join(parts)+(" Z" if close else "")
def rev(s):
    if s[0]=='L': return ('L',s[2],s[1])
    if s[0]=='A': return ('A',s[2],s[1],s[3],s[4],1-s[5])
    return ('C',s[4],s[3],s[2],s[1])
def rev_chain(ch): return [rev(s) for s in ch[::-1]]
def chain_isect(chA,chB,step=0.05):
    """find intersection of two chains; returns (iA,tA,iB,tB,point) using dense sampling"""
    best=None
    for i,sa in enumerate(chA):
        for j,sb in enumerate(chB):
            na=max(2,int(seg_len(sa)/step)); nb=max(2,int(seg_len(sb)/step))
            ta=np.linspace(0,1,na); tb=np.linspace(0,1,nb)
            pa=param_pts(sa,ta); pb=param_pts(sb,tb)
            tr=cKDTree(pb); d,k=tr.query(pa)
            m=np.argmin(d)
            if best is None or d[m]<best[0]: best=(d[m],i,ta[m],j,tb[k[m]],(pa[m]+pb[k[m]])/2)
    return best
def param_pts(s,t):
    t=np.asarray(t)
    if s[0]=='L': return s[1]+(s[2]-s[1])*t[:,None]
    if s[0]=='C': return bez(*s[1:],t)
    raise ValueError
def split_seg(s,t):
    if s[0]=='L':
        p=s[1]+(s[2]-s[1])*t; return ('L',s[1],p),('L',p,s[2])
    a,b=bez_split(*s[1:],t); return ('C',)+a,('C',)+b
