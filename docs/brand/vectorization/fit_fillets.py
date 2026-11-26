import json,numpy as np, pickle
from geom import *; from curvefit import *
C={k:np.array(v[0]) for k,v in json.load(open('contours.json')).items()}
Lj=json.load(open('lines.json')); Ln={k:(np.array(v['m']),np.array(v['d'])) for k,v in Lj.items()}
def D(name,sg=1): return Ln[name][1]*sg
corners={
 'W1':('white','L_left',-1,'L_wtop',1,8,25),
 'W2':('white','L_wtop',1,'L_win',1,20,45),
 'GU1':('greenUpper','L_gin_up',-1,'L_gtop',-1,25,50),
 'GU2':('greenUpper','L_gtop',-1,'L_gright_up',1,4,18),
 'GU3':('greenUpper','L_gright_up',1,'L_cut_up',1,4,18),
 'GU4':('greenUpper','L_cut_up',1,'L_gin_up',-1,4,18),
 'GL1':('greenLower','L_gin_lo',-1,'L_cut_lo',-1,12,35),
 'GL2':('greenLower','L_cut_lo',-1,'L_gright_lo',1,4,18),
}
res={}
for k,(reg,la,sa,lb,sb,rg,R) in corners.items():
    X=line_isect(Ln[la][0],Ln[la][1],Ln[lb][0],Ln[lb][1])
    u=D(la,sa); v=D(lb,sb)
    pts=C[reg]; sel=pts[np.linalg.norm(pts-X,axis=1)<R]
    r,rms,mx=fit_fillet(sel,X,u,v,rg,L=R)
    res[k]=dict(X=X.tolist(),u=u.tolist(),v=v.tolist(),r=r,la=la,lb=lb)
    print(f'{k}: X=({X[0]:.2f},{X[1]:.2f}) r={r:.2f} rms={rms:.3f} max={mx:.3f} n={len(sel)}')
json.dump(res,open('fillets.json','w'))
