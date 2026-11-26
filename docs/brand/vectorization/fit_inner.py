import json,numpy as np,pickle,sys
from geom import *; from curvefit import *
C={k:np.array(v[0]) for k,v in json.load(open('contours.json')).items()}
Lj=json.load(open('lines.json')); Ln={k:(np.array(v['m']),np.array(v['d'])) for k,v in Lj.items()}
def online(name,y):
    m,d=Ln[name]; return (y-m[1])/d[1]
out={}
K=int(sys.argv[1])
# C_win
m,d=Ln['L_win']
data=np.vstack([C['white'][400:813]])
spec=dict(start=('line',m,d,d),end=('free',),K=K)
pre=lambda segs:[('L',m+d*online('L_win',560),segs[0][1])]
J={0:[],1:[(600,762,0.9)],2:[(575,725,1.15),(640,808,0.55)]}[K]
x0=[online('L_win',640)]
for j in J: x0+=list(j)
x0+=[712,834,0.12]+[30]*(2*(K+1))
p,segs,rms,mx=fit_curve(data,spec,np.array(x0,float),pre)
print('C_win',K,rms,mx); out['C_win']=segs
for s in segs: print(np.round(np.array(s[1:]),2).tolist())
# C_gin
m,d=Ln['L_gin_lo']
data=np.vstack([C['greenLower'][738:990],C['petrol'][4:226]])
spec=dict(start=('line',m,d,d),end=('free',),K=K)
pre=lambda segs:[('L',m+d*online('L_gin_lo',570),segs[0][1])]
J={0:[],1:[(680,735,2.0)],2:[(695,690,1.8),(660,765,2.2)]}[K]
x0=[online('L_gin_lo',630)]
for j in J: x0+=list(j)
x0+=[632,795,2.4]+[30]*(2*(K+1))
p,segs,rms,mx=fit_curve(data,spec,np.array(x0,float),pre)
print('C_gin',K,rms,mx); out['C_gin']=segs
for s in segs: print(np.round(np.array(s[1:]),2).tolist())
# C_hole
data=C['petrol'][472:690]
Kh=max(K,1)
spec=dict(start=('free',),end=('free',),K=Kh)
J={1:[(634,682.6,0)],2:[(590,674,0.4),(668,674,-0.5)]}[Kh]
x0=[559,646,1.0]
for j in J: x0+=list(j)
x0+=[699,641,-1.1]+[20]*(2*(Kh+1))
p,segs,rms,mx=fit_curve(data,spec,np.array(x0,float))
print('C_hole',Kh,rms,mx); out['C_hole']=segs
for s in segs: print(np.round(np.array(s[1:]),2).tolist())
pickle.dump(out,open(f'inner_K{K}.pkl','wb'))
