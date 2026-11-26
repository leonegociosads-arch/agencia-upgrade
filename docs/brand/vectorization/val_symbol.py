import json,numpy as np
from validate import *
from scipy import ndimage as ndi
M=np.load('soft.npy'); H,W=M.shape[1:]
d=json.load(open('symbol_d.json'))
ren=render_masks(d,tag='sym')
# reference region maps
ref={}
w=M[1].copy(); w[870:]=0; w[:250]=0; ref['symbol-left-white']=w
p=M[3].copy(); p[870:]=0; ref['symbol-wedge-petrol']=p
g=M[2].copy(); 
yy=np.arange(H)[:,None]; xx=np.arange(W)[None,:]
# split green by the gap: line between the cuts (mid line of cut gap). use fitted lines
L=json.load(open('lines.json'))
mu,du=np.array(L['L_cut_up']['m']),np.array(L['L_cut_up']['d']); ml,dl=np.array(L['L_cut_lo']['m']),np.array(L['L_cut_lo']['d'])
mm=(mu+ml)/2; nrm=np.array([-du[1],du[0]])
side=((xx+0.5-mm[0])*nrm[0]+(yy+0.5-mm[1])*nrm[1])
s_up=np.sign(((mu-mm)@nrm))
upper=(side*s_up>0)
ref['symbol-right-green-upper']=g*upper; ref['symbol-right-green-lower']=g*~upper
tot_ref=np.clip(sum(ref.values()),0,1); tot_ren=np.clip(sum(ren.values()),0,1)
for k in d:
    print(f'{k:28s} IoU={metrics(ref[k],ren[k])[0]:.4f} soft={metrics(ref[k],ren[k])[1]:.4f} miss={metrics(ref[k],ren[k])[2]} extra={metrics(ref[k],ren[k])[3]}')
print('SYMBOL TOTAL', metrics(tot_ref,tot_ren))
np.save('ref_sym.npy',np.stack([ref[k] for k in d])); json.dump(list(d),open('ref_sym_keys.json','w'))
# overlay
import sys
tag=sys.argv[1] if len(sys.argv)>1 else 'v'
# per-pixel class overlay: use union masks
overlay(tot_ref,tot_ren,f'../shots/logo-validacao-simbolo-{tag}.png',crop=(370,150,930,870))
for k in d: overlay(ref[k],ren[k],f'rend/ov_{k}.png',crop=(370,150,930,870))
