import json,numpy as np,pickle
from geom import *
Lj=json.load(open('lines.json')); Ln={k:(np.array(v['m']),np.array(v['d'])) for k,v in Lj.items()}
F={k:v for k,v in json.load(open('fillets.json')).items()}
cout=pickle.load(open('cout_K3.pkl','rb'))['C_out']
inner=pickle.load(open('inner_K1.pkl','rb'))
C_win,C_gin,C_hole=inner['C_win'],inner['C_gin'],inner['C_hole']
def fl(k):
    f=F[k]; tA,tB,c,sw=fillet(np.array(f['X']),np.array(f['u']),np.array(f['v']),f['r'])
    return dict(tA=tA,tB=tB,arc=('A',tA,tB,c,f['r'],sw))
W1,W2,GU1,GU2,GU3,GU4,GL1,GL2=[fl(k) for k in ['W1','W2','GU1','GU2','GU3','GU4','GL1','GL2']]
def end_dir(seg,end):
    if end==1: v=seg[4]-seg[3]
    else: v=seg[1]-seg[2]
    return unit(v)
def ext_end(ch,L=16):  # extend at end
    s=ch[-1]; return ch+[('L',s[4],s[4]+end_dir(s,1)*L)]
def ext_start(ch,L=16):
    s=ch[0]; return [('L',s[1]+end_dir(s,0)*L,s[1])]+ch
def cut(ch,i,t):
    """split chain at (i,t) -> (before, after)"""
    a,b=split_seg(ch[i],t); return ch[:i]+[a],[b]+ch[i+1:]
def setp(seg,which,p):
    s=list(seg)
    if which==0: s[1]=p
    else: s[-1 if s[0]!='A' else 2]=p
    return tuple(s)
# --- T: C_win(ext) x C_out
cw=ext_end(list(C_win)); 
d,i,ta,j,tb,T=chain_isect(cw,cout); print('T',T,d)
cw_before,_=cut(cw,i,ta); co_left,co_right=cut(cout,j,tb)
cw_before[-1]=setp(cw_before[-1],1,T); co_left[-1]=setp(co_left[-1],1,T); co_right[0]=setp(co_right[0],0,T)
CW=cw_before  # from C_win start to T
# --- J: C_gin(ext) x CW
cg=ext_end(list(C_gin))
d,i,ta,j,tb,Jp=chain_isect(cg,CW); print('J',Jp,d)
cg_before,_=cut(cg,i,ta); cw_a,cw_b=cut(CW,j,tb)
cg_before[-1]=setp(cg_before[-1],1,Jp); cw_a[-1]=setp(cw_a[-1],1,Jp); cw_b[0]=setp(cw_b[0],0,Jp)
# white inner chain: L_win piece from W2.tB to C_win start + cw_a + cw_b
Lwin_seg=('L',W2['tB'],CW[0][1])
inner_w=[Lwin_seg]+cw_a   # top to J
# green inner chain: L_gin_lo from GL1.tA... note GL1: u=-d_gin_lo (going up) so tA on L_gin_lo
Lgin_seg=('L',GL1['tA'],cg_before[0][1])
inner_g=[Lgin_seg]+cg_before  # top to J
# --- P1, P2: refit C_hole with endpoints constrained on the inner chains
from scipy.optimize import least_squares
Cc={k:np.array(v[0]) for k,v in json.load(open('contours.json')).items()}
hd=Cc['petrol'][478:686]
def chain_pt(chn,s):
    # s in [0,len) -> point at segment floor(s), t=frac
    i=int(np.clip(np.floor(s),0,len(chn)-1)); t=float(np.clip(s-i,0,1))
    return param_pts(chn[i],np.array([t]))[0],i,t
def hole_from(p):
    sa,a0,bx,by,eb,a1,h1,h2,h3,h4=p
    pa,_,_=chain_pt(inner_w,sa); pb,_,_=chain_pt(inner_g,eb)
    da=P(np.cos(a0),np.sin(a0)); db=P(np.cos(a1),np.sin(a1)); B=P(bx,by)
    return [('C',pa,pa+da*h1,B-P(1,0)*h2,B),('C',B,B+P(1,0)*h3,pb-db*h4,pb)]
def res(p): return dist_to(hd,sample_chain(hole_from(p),0.2))
# initial params: find s on chains near old endpoints
def s_near(chn,pt):
    best=None
    for i,sg in enumerate(chn):
        t=np.linspace(0,1,400); q=param_pts(sg,t); dd=np.linalg.norm(q-pt,axis=1); k=np.argmin(dd)
        if best is None or dd[k]<best[0]: best=(dd[k],i+t[k])
    return best[1]
h0=C_hole
x0=[s_near(inner_w,P(557,640)),np.arctan2(*(h0[0][2]-h0[0][1])[::-1]),h0[0][4][0],h0[0][4][1],s_near(inner_g,P(701.9,630)),np.arctan2(*(h0[1][4]-h0[1][3])[::-1]),
    np.linalg.norm(h0[0][2]-h0[0][1]),np.linalg.norm(h0[0][4]-h0[0][3]),np.linalg.norm(h0[1][2]-h0[1][1]),np.linalg.norm(h0[1][4]-h0[1][3])]
r=least_squares(res,x0,diff_step=1e-4,max_nfev=3000)
dd=res(r.x); print('C_hole constrained rms',np.sqrt((dd**2).mean()),'max',dd.max())
hole=hole_from(r.x)
P1,i1,t1=chain_pt(inner_w,r.x[0]); P2,i2,t2=chain_pt(inner_g,r.x[4]); print('P1',P1,'P2',P2)
w_top,w_low=cut(inner_w,i1,t1); w_top[-1]=setp(w_top[-1],1,P1); w_low[0]=setp(w_low[0],0,P1)
g_top,g_low=cut(inner_g,i2,t2); g_top[-1]=setp(g_top[-1],1,P2); g_low[0]=setp(g_low[0],0,P2)
S_left=co_left[0][1]; E_right=co_right[-1][4]
def drop_tiny(ch): return [s for s in ch if not (s[0]=='L' and np.linalg.norm(s[2]-s[1])<1e-3)]
regions={}
regions['symbol-left-white']=drop_tiny([('L',S_left,W1['tA']),W1['arc'],('L',W1['tB'],W2['tA']),W2['arc']]+w_top+w_low+cw_b+rev_chain(co_left))
regions['symbol-wedge-petrol']=drop_tiny(hole+g_low+rev_chain(w_low))
regions['symbol-right-green-upper']=drop_tiny([('L',GU4['tB'],GU1['tA']),GU1['arc'],('L',GU1['tB'],GU2['tA']),GU2['arc'],('L',GU2['tB'],GU3['tA']),GU3['arc'],('L',GU3['tB'],GU4['tA']),GU4['arc']])
regions['symbol-right-green-lower']=drop_tiny([('L',GL1['tB'],GL2['tA']),GL2['arc'],('L',GL2['tB'],E_right)]+rev_chain(co_right)+rev_chain(cw_b)+rev_chain(g_low)+rev_chain(g_top)+[GL1['arc']])
# check closure
for k,chn in regions.items():
    gaps=[np.linalg.norm((chn[n][2] if chn[n][0]!='C' else chn[n][4]) - chn[(n+1)%len(chn)][1]) for n in range(len(chn))]
    print(k,len(chn),'max gap',max(gaps))
pts=dict(T=T,J=Jp,P1=P1,P2=P2,S_left=S_left,E_right=E_right)
body=drop_tiny([('L',S_left,W1['tA']),W1['arc'],('L',W1['tB'],W2['tA']),W2['arc']]+w_top+hole+rev_chain(g_top)+[GL1['arc'],('L',GL1['tB'],GL2['tA']),GL2['arc'],('L',GL2['tB'],E_right)]+rev_chain(co_right)+rev_chain(co_left))
sub=dict(body=body,seam_white_petrol=w_low,seam_petrol_green=g_low,seam_white_green=cw_b,hole=hole)
pickle.dump(dict(regions=regions,points=pts,sub=sub),open('symbol.pkl','wb'))
json.dump({k:chain_d(v) for k,v in regions.items()},open('symbol_d.json','w'),indent=1)
