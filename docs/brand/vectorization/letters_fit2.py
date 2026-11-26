import json,numpy as np,sys
from scipy import ndimage as ndi
from contourpy import contour_generator
from geom import *; from curvefit import fit_curve
M=np.load('soft.npy'); cov=M[1].copy(); cov[:870]=0
H,W=cov.shape
l,n=ndi.label(cov>0.5)
meta=json.load(open('letters/meta.json'))
WIN=float(sys.argv[1]) if len(sys.argv)>1 else 3.5
RES=float(sys.argv[2]) if len(sys.argv)>2 else 0.12
LMIN=float(sys.argv[3]) if len(sys.argv)>3 else 4.0
SNAP=float(sys.argv[4]) if len(sys.argv)>4 else 0.0
def area(P): x,y=P[:,0],P[:,1]; return 0.5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)
def resample(P,step=0.25):
    Q=np.vstack([P,P[:1]]); seg=np.linalg.norm(np.diff(Q,axis=0),axis=1); s=np.concatenate([[0],np.cumsum(seg)])
    t=np.arange(0,s[-1],step); x=np.interp(t,s,Q[:,0]); y=np.interp(t,s,Q[:,1]); return np.stack([x,y],1)
def tls(pts):
    m=pts.mean(0); _,sv,vt=np.linalg.svd(pts-m); d=vt[0]
    if np.dot(d,pts[-1]-pts[0])<0: d=-d
    res=np.abs((pts-m)@vt[1]); return m,d,res.max()
def snap(m,d):
    if SNAP<=0: return m,d
    ang=np.degrees(np.arctan2(d[1],d[0]))
    for t in (0,90,180,-90,-180):
        if abs(ang-t)<SNAP: a=np.radians(t); return m,P(np.cos(a),np.sin(a))
    return m,d
def fit_loop(P0):
    P=resample(P0); n=len(P); w=int(WIN/0.25)
    straight=np.zeros(n,bool)
    for i in range(n):
        ids=np.arange(i-w,i+w+1)%n; straight[i]=tls(P[ids])[2]<RES
    if straight.all(): raise RuntimeError('all straight?')
    # rotate so P[0] is not straight
    k=int(np.argmin(straight)); P=np.roll(P,-k,axis=0); straight=np.roll(straight,-k)
    runs=[]; i=0
    while i<n:
        if straight[i]:
            j=i
            while j+1<n and straight[j+1]: j+=1
            # the straight flag at window center: the run of true line extends ~w beyond flagged centers
            a,b=max(i-w+1,0),min(j+w-1,n-1)
            if (b-a)*0.25>=LMIN: runs.append([a,b])
            i=j+1
        else: i+=1
    lines=[]
    for a,b in runs:
        m,d,_=tls(P[a:b+1]); m,d=snap(m,d); lines.append(dict(a=a,b=b,m=m,d=d))
    # merge collinear neighbours
    merged=True
    while merged and len(lines)>1:
        merged=False
        for i in range(len(lines)):
            A_,B_=lines[i],lines[(i+1)%len(lines)]
            if np.dot(A_['d'],B_['d'])>np.cos(np.radians(2.0)):
                off=abs(np.cross(A_['d'],B_['m']-A_['m']))
                if off<0.6:
                    if (i+1)%len(lines)==0: continue
                    pts=P[A_['a']:B_['b']+1]; m,d,_=tls(pts); m,d=snap(m,d)
                    lines[i]=dict(a=A_['a'],b=B_['b'],m=m,d=d); lines.pop(i+1); merged=True; break
    K=len(lines); conns=[]
    for i in range(K):
        A_,B_=lines[i],lines[(i+1)%K]
        ga=A_['b']; gb=B_['a'] if i+1<K else B_['a']+n
        glen=(gb-ga)*0.25
        turn=np.degrees(np.arccos(np.clip(np.dot(A_['d'],B_['d']),-1,1)))
        if glen<2.6 and turn>8 and turn<172:
            X=line_isect(A_['m'],A_['d'],B_['m'],B_['d']); conns.append(('V',X)); continue
        if glen<2.6:
            conns.append(('V',(P[ga%n]+P[gb%n])/2)); continue
        pad=int(2.0/0.25); ids=np.arange(ga-pad,gb+pad+1)%n; data=P[ids]
        Kj=0 if turn<=100 else 1
        sA=np.dot(P[ga%n]-A_['m'],A_['d']); sB=np.dot(P[gb%n]-B_['m'],B_['d'])
        spec=dict(start=('line',A_['m'],A_['d'],A_['d']),end=('line',B_['m'],B_['d'],B_['d']),K=Kj)
        x0=[sA]
        if Kj:
            mid=P[((ga+gb)//2)%n]; dm=unit(A_['d']+B_['d']) if np.dot(A_['d'],B_['d'])>-0.99 else unit(P[((ga+gb)//2+2)%n]-P[((ga+gb)//2-2)%n])
            x0+=[mid[0],mid[1],np.arctan2(dm[1],dm[0])]
        x0+=[sB]+[glen/3]*(2*(Kj+1))
        pre=lambda segs,A_=A_: [('L',segs[0][1]-A_['d']*2.5,segs[0][1])]
        post=lambda segs,B_=B_: [('L',segs[-1][4],segs[-1][4]+B_['d']*2.5)]
        p,segs,rms,mx=fit_curve(data,spec,np.array(x0,float),pre,post)
        conns.append(('C',segs,rms,mx))
    ch=[]; warn=[]
    def c_end(c): return c[1] if c[0]=='V' else c[1][-1][4]
    def c_start(c): return c[1] if c[0]=='V' else c[1][0][1]
    for i in range(K):
        st=c_end(conns[i-1]); en=c_start(conns[i])
        if np.dot(en-st,lines[i]['d'])<0: warn.append(('reversed line',i,float(np.dot(en-st,lines[i]['d']))))
        if np.linalg.norm(en-st)>1e-6: ch.append(('L',st,en))
        if conns[i][0]=='C': ch+=conns[i][1]
    return ch,lines,conns,warn
out={}; info={}
for mt in meta:
    k=f"{mt['ch']}_{mt['idx']}"
    x0,y0,x1,y1=mt['bbox']; lab_box=l[y0:y1,x0:x1]; vals,cnt=np.unique(lab_box[lab_box>0],return_counts=True); lid=vals[np.argmax(cnt)]
    ref=np.where(ndi.binary_dilation(l==lid,iterations=3),cov,0)
    yy,xx=np.mgrid[0:H,0:W]+0.5
    sub=(slice(y0-4,y1+4),slice(x0-4,x1+4))
    cg=contour_generator(xx[sub],yy[sub],ref[sub]); loops=[np.array(c) for c in cg.lines(0.5) if len(c)>12]
    loops.sort(key=lambda c:-abs(area(c)))
    loops_out=[]; nl=[]
    for j,Lp in enumerate(loops):
        if abs(area(Lp))<15: continue
        if np.allclose(Lp[0],Lp[-1]): Lp=Lp[:-1]
        ch,lines,conns,warn=fit_loop(Lp)
        pts=sample_chain(ch,1.0); ar=area(pts)
        if (ar>0)!=(j==0): ch=rev_chain(ch)
        loops_out.append(ch)
        nl.append(dict(lines=len(lines),vertices=sum(c[0]=='V' for c in conns),curves=sum(len(c[1]) for c in conns if c[0]=='C'),
                       maxfit=round(max([c[3] for c in conns if c[0]=='C'] or [0]),3),warn=warn))
    out[k]=loops_out; info[k]=nl
import pickle; pickle.dump(out,open('letters/fit2.pkl','wb'))
json.dump({k:" ".join(chain_d(c,3) for c in v) for k,v in out.items()},open('letters/fit2.json','w'),indent=1)
for k,v in info.items(): print(k,v)
