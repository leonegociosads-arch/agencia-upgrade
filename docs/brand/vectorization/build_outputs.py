import json,pickle,numpy as np,os
from matplotlib.path import Path as MPath
from geom import *
os.makedirs('out',exist_ok=True)
S=pickle.load(open('symbol.pkl','rb')); LET=pickle.load(open('letters/fit2.pkl','rb')); COL=json.load(open('colors.json'))
PREC=3
def r3(v): return round(float(v),3)
def bounds(pts):
    mn=pts.min(0); mx=pts.max(0)
    return dict(minX=r3(mn[0]),minY=r3(mn[1]),maxX=r3(mx[0]),maxY=r3(mx[1]),width=r3(mx[0]-mn[0]),height=r3(mx[1]-mn[1]))
regions=[]
sym_meta=[('symbol-left-white','Perna esquerda (branco para prata)'),('symbol-wedge-petrol','Cunha petroleo (interior da base)'),
          ('symbol-right-green-lower','Perna direita verde, peca inferior'),('symbol-right-green-upper','Perna direita verde, peca superior')]
order=0
for rid,label in sym_meta:
    ch=S['regions'][rid]; pts=sample_chain(ch,0.5); c=COL[rid]
    regions.append(dict(id=rid,kind='symbol',label=label,order=order,chains=[ch],d=chain_d(ch,PREC),outer=chain_d(ch,PREC),holes=[],
        color=c['mean'],gradient=dict(from_=c['from_pt'],to=c['to_pt'],startColor=c['start'],endColor=c['end']),bounds=bounds(pts))); order+=1
for key in ['U_0','P_1','G_2','R_3','A_4','D_5','E_6']:
    ch_list=LET[key]; L=key[0]
    pts=np.vstack([sample_chain(c,0.5) for c in ch_list])
    regions.append(dict(id=f'letter-{L}',kind='letter',label=f'Letra {L}',order=order,chains=ch_list,
        d=" ".join(chain_d(c,PREC) for c in ch_list),outer=chain_d(ch_list[0],PREC),holes=[chain_d(c,PREC) for c in ch_list[1:]],
        color=COL['letters']['mean'],gradient=None,bounds=bounds(pts))); order+=1
name_pts=np.vstack([sample_chain(c,0.5) for r in regions if r['kind']=='letter' for c in r['chains']])
sym_pts=np.vstack([sample_chain(c,0.5) for r in regions if r['kind']=='symbol' for c in r['chains']])
nb=bounds(name_pts); sb=bounds(sym_pts); lb=bounds(np.vstack([name_pts,sym_pts]))
for r in regions:
    if r['kind']=='letter':
        cx=r3((nb['minX']+nb['maxX'])/2)
        r['gradient']=dict(from_=[cx,nb['minY']],to=[cx,nb['maxY']],startColor=COL['letters']['top'],endColor=COL['letters']['bottom'])
def center(b): return [r3((b['minX']+b['maxX'])/2),r3((b['minY']+b['maxY'])/2)]
MARGIN=12
def vb(b,m=MARGIN):
    x=np.floor(b['minX']-m); y=np.floor(b['minY']-m); w=np.ceil(b['maxX']+m)-x; h=np.ceil(b['maxY']+m)-y
    return dict(minX=int(x),minY=int(y),width=int(w),height=int(h))
VB=vb(lb); VBS=vb(sb)
# ---------- energy contours
def length(ch):
    pts=sample_chain(ch,0.1); return float(np.linalg.norm(np.diff(pts,axis=0),axis=1).sum())
def spaced(ch,step=6.0,closed=True):
    pts=sample_chain(ch,0.1); seg=np.linalg.norm(np.diff(pts,axis=0),axis=1); s=np.concatenate([[0],np.cumsum(seg)])
    n=max(2,int(round(s[-1]/step))); t=np.linspace(0,s[-1],n,endpoint=not closed)
    x=np.interp(t,s,pts[:,0]); y=np.interp(t,s,pts[:,1])
    return [round(float(v),1) for xy in zip(x,y) for v in xy]
sub=S['sub']
contours=[]
def addc(cid,regionIds,ch,closed,role):
    contours.append(dict(id=cid,regionIds=regionIds,role=role,closed=closed,length=round(length(ch),2),
                         d=chain_d(ch,PREC,close=closed),points=spaced(ch,6.0,closed),chain=ch))
addc('symbol-body-outline',['symbol-left-white','symbol-wedge-petrol','symbol-right-green-lower'],sub['body'],True,'outline')
addc('symbol-green-upper-outline',['symbol-right-green-upper'],S['regions']['symbol-right-green-upper'],True,'outline')
addc('seam-white-petrol',['symbol-left-white','symbol-wedge-petrol'],sub['seam_white_petrol'],False,'seam')
addc('seam-petrol-green',['symbol-wedge-petrol','symbol-right-green-lower'],sub['seam_petrol_green'],False,'seam')
addc('seam-white-green',['symbol-left-white','symbol-right-green-lower'],sub['seam_white_green'],False,'seam')
for r in regions:
    if r['kind']!='letter': continue
    addc(f"{r['id']}-outline",[r['id']],r['chains'][0],True,'outline')
    for j,h in enumerate(r['chains'][1:]):
        addc(f"{r['id']}-counter"+(f'-{j+1}' if j else ''),[r['id']],h,True,'counter')
# ---------- containment for normals
polys=[]
for r in regions:
    for c in r['chains']: polys.append((r['id'],MPath(sample_chain(c,0.5))))
def inside(p):
    cnt={}
    for rid,pp in polys:
        if pp.contains_point(p): cnt[rid]=cnt.get(rid,0)+1
    return any(v%2==1 for v in cnt.values())
def region_at(p):
    best=None
    for r in regions:
        for c in r['chains']:
            d=dist_to(np.array([p]),sample_chain(c,0.25))[0]
            if best is None or d<best[0]: best=(d,r['id'])
    return best[1]
cmap={c['id']:c for c in contours}
targets=[
 ('left-edge-1','symbol-body-outline',(400.6,385),'left-edge'),('left-edge-2','symbol-body-outline',(400.8,460),'left-edge'),
 ('left-edge-3','symbol-body-outline',(401.0,535),'left-edge'),('left-edge-4','symbol-body-outline',(401.3,610),'left-edge'),
 ('white-top-corner','symbol-body-outline',(402,331),'top'),('white-top-bevel','symbol-body-outline',(475,366),'top'),
 ('white-top-shoulder','symbol-body-outline',(551,414),'top'),
 ('inner-gap-white','symbol-body-outline',(557,520),'inner-gap'),('inner-gap-green-lower','symbol-body-outline',(702,590),'inner-gap'),
 ('inner-gap-green-upper','symbol-green-upper-outline',(701.3,400),'inner-gap'),
 ('notch-bottom','symbol-body-outline',(634,683),'notch'),
 ('base-1','symbol-body-outline',(412,700),'base-curve'),('base-2','symbol-body-outline',(447,765),'base-curve'),
 ('base-3','symbol-body-outline',(505,812),'base-curve'),('base-4','symbol-body-outline',(575,838),'base-curve'),
 ('base-5','symbol-body-outline',(649,843),'base-curve'),('base-6','symbol-body-outline',(722,836),'base-curve'),
 ('base-7','symbol-body-outline',(792,808),'base-curve'),('base-8','symbol-body-outline',(852,757),'base-curve'),
 ('base-9','symbol-body-outline',(886,690),'base-curve'),
 ('right-edge-lower-1','symbol-body-outline',(896,460),'right-edge'),('right-edge-lower-2','symbol-body-outline',(896,535),'right-edge'),
 ('right-edge-lower-3','symbol-body-outline',(896,610),'right-edge'),
 ('cut-right-lower','symbol-body-outline',(895,412),'cut'),('cut-right-upper','symbol-green-upper-outline',(893,356),'cut'),
 ('cut-left-upper','symbol-green-upper-outline',(704,474),'cut'),('cut-left-lower','symbol-body-outline',(705,533),'cut'),
 ('cut-mid-lower','symbol-body-outline',(800,471),'cut'),
 ('right-edge-upper-1','symbol-green-upper-outline',(896,235),'right-edge'),('right-edge-upper-2','symbol-green-upper-outline',(896,305),'right-edge'),
 ('green-top-tip','symbol-green-upper-outline',(894,171),'top'),('green-top-bevel','symbol-green-upper-outline',(800,232),'top'),
 ('green-top-shoulder','symbol-green-upper-outline',(709,291),'top'),
 ('name-left-1','letter-U-outline',(320,925),'name-left'),('name-left-2','letter-U-outline',(320,955),'name-left'),
 ('name-right-1','letter-E-outline',(932,914),'name-right'),('name-right-2','letter-E-outline',(932,984),'name-right'),
 ('name-base-U','letter-U-outline',(360,991),'name-base'),('name-base-P','letter-P-outline',(424,990),'name-base'),
 ('name-base-G','letter-G-outline',(541,990),'name-base'),('name-base-R','letter-R-outline',(604,990),'name-base'),
 ('name-base-A','letter-A-outline',(686,990),'name-base'),('name-base-D','letter-D-outline',(813,990),'name-base'),
 ('name-base-E','letter-E-outline',(897,990),'name-base'),
]
cps=[]
for cid,con,ap,zone in targets:
    ch=cmap[con]['chain']; pts=sample_chain(ch,0.1)
    k=int(np.argmin(np.linalg.norm(pts-np.array(ap),axis=1))); p=pts[k]
    if np.linalg.norm(p-np.array(ap))>6: print('WARN far',cid,p,ap)
    a=pts[max(k-15,0)]; b=pts[min(k+15,len(pts)-1)]; t=unit(b-a); nrm=P(-t[1],t[0])
    o1=inside(p+nrm*1.5); o2=inside(p-nrm*1.5)
    if o1 and not o2: nrm=-nrm
    elif o1==o2: print('WARN ambiguous normal',cid,o1,o2)
    if abs(nrm[0])>=abs(nrm[1]): side='left' if nrm[0]<0 else 'right'
    else: side='top' if nrm[1]<0 else 'bottom'
    cps.append(dict(id=cid,x=r3(p[0]),y=r3(p[1]),nx=round(float(nrm[0]),4),ny=round(float(nrm[1]),4),regionId=region_at(p),contourId=con,zone=zone,side=side))
frame=dict(logoBounds=lb,symbolBounds=sb,nameBounds=nb,logoCenter=center(lb),symbolCenter=center(sb),nameCenter=center(nb))
final=dict(viewBox=VB,symbolViewBox=VBS,frame=frame,
   regions=[{k:v for k,v in r.items() if k!='chains'} for r in regions],
   contours=[{k:v for k,v in c.items() if k!='chain'} for c in contours],connectionPoints=cps,
   notes=dict(greenFacetX=818.0))
json.dump(final,open('out/final.json','w'),indent=1)
print('viewBox',VB,'symbolVB',VBS); print('frame',frame); print('cps',len(cps))
print('contours',[(c['id'],c['length']) for c in contours])
