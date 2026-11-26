import json,numpy as np
C={k:np.array(v[0]) for k,v in json.load(open('contours.json')).items()}
def fit_line(P):
    m=P.mean(0); u,s,vt=np.linalg.svd(P-m); d=vt[0]
    if d[1]<0 or (abs(d[1])<1e-9 and d[0]<0): d=-d
    res=(P-m)@vt[1]
    return m,d,np.sqrt((res**2).mean()),np.abs(res).max()
R={'L_left':('white',1365,1638),'L_wtop':('white',20,192),'L_win':('white',258,438),
 'L_gright_up':('greenUpper',15,175),'L_cut_up':('greenUpper',194,483),'L_gin_up':('greenUpper',504,648),'L_gtop':('greenUpper',716,984),
 'L_gright_lo':('greenLower',14,218),'L_gin_lo':('greenLower',986,1048),'L_cut_lo':('greenLower',1082,1368)}
out={}
for k,(r,a,b) in R.items():
    m,d,rms,mx=fit_line(C[r][a:b])
    ang=np.degrees(np.arctan2(d[1],d[0]))
    out[k]=dict(m=m.tolist(),d=d.tolist())
    print(f'{k:12s} m=({m[0]:.2f},{m[1]:.2f}) ang={ang:.3f} rms={rms:.3f} max={mx:.3f}')
json.dump(out,open('lines.json','w'))
