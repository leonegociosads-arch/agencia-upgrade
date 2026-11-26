import json,re,os,subprocess,numpy as np
from PIL import Image
from scipy import ndimage as ndi
from validate import render_masks, metrics, overlay, TOOLS, HERE
SHOTS=os.path.abspath('../shots')
F=json.load(open('out/final.json'))
M=np.load('soft.npy'); H,W=M.shape[1:]
refsym=np.load('ref_sym.npy'); keys=json.load(open('ref_sym_keys.json'))
REF={k:refsym[i] for i,k in enumerate(keys)}
cov=M[1].copy(); cov[:870]=0
l,n=ndi.label(cov>0.5)
for r in F['regions']:
    if r['kind']!='letter': continue
    b=r['bounds']; x0,y0,x1,y1=int(b['minX']),int(b['minY']),int(b['maxX'])+1,int(b['maxY'])+1
    box=l[y0:y1,x0:x1]; vals,cnt=np.unique(box[box>0],return_counts=True); lid=vals[np.argmax(cnt)]
    REF[r['id']]=np.where(ndi.binary_dilation(l==lid,iterations=3),cov,0)
paths={r['id']:r['d'] for r in F['regions']}
REN=render_masks(paths,tag='final')
rows=[]
for r in F['regions']:
    iou,soft,miss,extra=metrics(REF[r['id']],REN[r['id']])
    rows.append((r['id'],iou,soft,miss,extra,int((REF[r['id']]>0.5).sum())))
def tot(ids):
    a=np.clip(sum(REF[i] for i in ids),0,1); b=np.clip(sum(REN[i] for i in ids),0,1); return a,b
sym_ids=[r['id'] for r in F['regions'] if r['kind']=='symbol']; let_ids=[r['id'] for r in F['regions'] if r['kind']=='letter']
res={}
for name,ids in [('simbolo',sym_ids),('nome',let_ids),('logo',sym_ids+let_ids)]:
    a,b=tot(ids); res[name]=metrics(a,b)
for row in rows: print(f'{row[0]:28s} IoU={row[1]:.4f} soft={row[2]:.4f} faltando={row[3]} sobrando={row[4]} area={row[5]}')
for k,v in res.items(): print(f'TOTAL {k}: IoU={v[0]:.4f} soft={v[1]:.4f} faltando={v[2]} sobrando={v[3]}')
json.dump(dict(regions=[dict(id=r[0],iou=r[1],soft=r[2],missing=r[3],extra=r[4],area=r[5]) for r in rows],totals={k:dict(iou=v[0],soft=v[1],missing=v[2],extra=v[3]) for k,v in res.items()}),open('out/metrics.json','w'),indent=1)
# ---- overlays
a,b=tot(sym_ids+let_ids)
overlay(a,b,os.path.join(SHOTS,'logo-validacao-total.png'),crop=(300,150,950,1010))
a,b=tot(sym_ids); overlay(a,b,os.path.join(SHOTS,'logo-validacao-simbolo.png'),crop=(380,155,915,860))
a,b=tot(let_ids); overlay(a,b,os.path.join(SHOTS,'logo-validacao-nome.png'),crop=(310,898,942,1000),scale=2)
# per-region composite (each region gray tone; errors red=missing, cyan=extra; also seam errors)
img=np.zeros((H,W,3),np.uint8)
tones={'symbol-left-white':(120,120,120),'symbol-wedge-petrol':(40,80,95),'symbol-right-green-lower':(40,110,60),'symbol-right-green-upper':(60,140,80)}
for rid in sym_ids:
    rb=REF[rid]>0.5; sb=REN[rid]>0.5
    img[rb&sb]=tones[rid]
for rid in sym_ids:
    rb=REF[rid]>0.5; sb=REN[rid]>0.5
    img[rb&~sb]=(255,40,40); img[sb&~rb]=(0,230,255)
Image.fromarray(img).crop((380,155,915,860)).save(os.path.join(SHOTS,'logo-validacao-regioes.png'))
# zooms (4x) of key areas from the region composite
for name,box in [('topo-branco',(390,320,570,450)),('corte-verde',(690,330,905,560)),('base-juncao',(540,620,740,850)),('topo-verde',(690,160,905,320))]:
    Image.fromarray(img).crop(box).resize(((box[2]-box[0])*4,(box[3]-box[1])*4),Image.NEAREST).save(os.path.join(SHOTS,f'logo-validacao-zoom-{name}.png'))
# ---- render the ACTUAL svg file into the 1254 frame and compare side by side with reference
svg=open('out/upgrade-logo.svg',encoding='utf-8').read()
svg=re.sub(r'viewBox="[^"]+" width="\d+" height="\d+"','viewBox="0 0 1254 1254" width="1254" height="1254"',svg,count=1)
jf=os.path.join(HERE,'rend','full_jobs.json'); outp=os.path.join(HERE,'rend','full_svg.png')
json.dump([dict(svg=svg,out=outp)],open(jf,'w')); subprocess.run(['node',os.path.join(TOOLS,'render.js'),jf],check=True,timeout=120,cwd=TOOLS)
ref=Image.open('../refs/logo-oficial-com-nome.png').convert('RGB'); ren=Image.open(outp).convert('RGB')
box=(300,150,950,1010)
A=np.asarray(ref).astype(int); B=np.asarray(ren).astype(int)
diff=np.clip(np.abs(A-B).sum(-1)*2,0,255).astype(np.uint8)
dimg=Image.fromarray(np.stack([diff,diff//3,diff//3],-1))
W2=box[2]-box[0]; H2=box[3]-box[1]
canvas=Image.new('RGB',(W2*3+40,H2),(20,20,20))
canvas.paste(ref.crop(box),(0,0)); canvas.paste(ren.crop(box),(W2+20,0)); canvas.paste(dimg.crop(box),(2*W2+40,0))
canvas.save(os.path.join(SHOTS,'logo-validacao-lado-a-lado.png'))
# color difference stats inside logo (mean abs per channel) for info
mask=(sum(REF[i] for i in sym_ids+let_ids)>0.5)
inner=ndi.binary_erosion(mask,iterations=3)
print('diferenca media de cor (interior, 0-255):',np.abs(A-B)[inner].mean(0).round(1))
