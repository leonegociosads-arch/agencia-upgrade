import json,numpy as np,pickle,sys
from geom import *; from curvefit import *
C={k:np.array(v[0]) for k,v in json.load(open('contours.json')).items()}
Lj=json.load(open('lines.json')); Ln={k:(np.array(v['m']),np.array(v['d'])) for k,v in Lj.items()}
def online(name,y):
    m,d=Ln[name]; return (y-m[1])/d[1]  # param s so that m+d*s has given y
out={}
Kout=int(sys.argv[1]) if len(sys.argv)>1 else 1
# ---- C_out: from L_left (going down) to L_gright_lo (going up)
mL,dL=Ln['L_left']; mR,dR=Ln['L_gright_lo']
data=np.vstack([C['white'][824:1400],C['greenLower'][190:592]])
spec=dict(start=('line',mL,dL,dL),end=('line',mR,dR,-dR),K=Kout)
def pre(segs): p0=segs[0][1]; return [('L',mL+dL*online('L_left',580),p0)]
def post(segs): p3=segs[-1][4]; return [('L',p3,mR+dR*online('L_gright_lo',580))]
joints={1:[(649,843,0)],2:[(470,800,0.75),(800,805,-0.6)],3:[(440,770,1.0),(649,843,0),(860,750,-0.9)],4:[(420,730,1.2),(520,825,0.4),(780,820,-0.45),(875,710,-1.15)]}[Kout]
x0=[online('L_left',640)]
for j in joints: x0+=list(j)
x0+=[online('L_gright_lo',635)]
n=Kout+1; x0+=[40]*(2*n)
p,segs,rms,mx=fit_curve(data,spec,np.array(x0,float),pre,post)
print('C_out K',Kout,'rms',rms,'max',mx); out['C_out']=segs
for s in segs: print(np.round(np.array(s[1:]),2).tolist())
pickle.dump(out,open(f'cout_K{Kout}.pkl','wb'))
