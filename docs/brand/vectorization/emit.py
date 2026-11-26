import json,sys,os
F=json.load(open('out/final.json'))
REPO=sys.argv[1]
VB=F['viewBox']; VBS=F['symbolViewBox']
regs=F['regions']
def vbattr(v): return f"{v['minX']} {v['minY']} {v['width']} {v['height']}"
def grad_def(gid,g):
    (x1,y1),(x2,y2)=g['from_'],g['to']
    return (f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{g["startColor"]}"/><stop offset="1" stop-color="{g["endColor"]}"/></linearGradient>')
def svg(vb,include_letters,title):
    defs=[]; body_sym=[]; body_let=[]
    for r in regs:
        if r['kind']=='letter' and not include_letters: continue
        if r['kind']=='symbol':
            gid=f"ug-{r['id']}"
            if r['id']=='symbol-wedge-petrol':
                fill=r['color']
            else:
                defs.append(grad_def(gid,r['gradient'])); fill=f"url(#{gid})"
            body_sym.append(f'<path id="{r["id"]}" fill="{fill}" d="{r["d"]}"/>')
        else:
            body_let.append(f'<path id="{r["id"]}" d="{r["d"]}"/>')
    if include_letters:
        g=[r for r in regs if r['kind']=='letter'][0]['gradient']
        defs.append(grad_def('ug-name',g))
    out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbattr(vb)}" width="{vb["width"]}" height="{vb["height"]}" role="img" aria-label="{title}">',
         f'<title>{title}</title>',
         '<!-- Reconstrucao vetorial da logo oficial da Agencia Upgrade (ver docs/brand/LOGO-VECTOR.md). Coordenadas em px da referencia 1254x1254. -->',
         '<defs>'+''.join(defs)+'</defs>',
         '<g id="upgrade-symbol">'+''.join(body_sym)+'</g>']
    if include_letters: out.append('<g id="upgrade-name" fill="url(#ug-name)" fill-rule="nonzero">'+''.join(body_let)+'</g>')
    out.append('</svg>')
    return "\n".join(out)+"\n"
os.makedirs(os.path.join(REPO,'public/assets/brand'),exist_ok=True)
open(os.path.join(REPO,'public/assets/brand/upgrade-logo.svg'),'w',encoding='utf-8',newline='\n').write(svg(VB,True,'Upgrade'))
open(os.path.join(REPO,'public/assets/brand/upgrade-symbol.svg'),'w',encoding='utf-8',newline='\n').write(svg(VBS,False,'Upgrade'))
# also scratch copies for validation
open('out/upgrade-logo.svg','w',encoding='utf-8').write(svg(VB,True,'Upgrade'))
open('out/upgrade-symbol.svg','w',encoding='utf-8').write(svg(VBS,False,'Upgrade'))

# ---------------- TS
J=lambda v: json.dumps(v,ensure_ascii=False)
def num(v):
    s=repr(float(v)) if not isinstance(v,int) else str(v)
    return s[:-2] if s.endswith('.0') else s
def vec(p): return f"[{num(p[0])}, {num(p[1])}]"
def bnds(b): return "{ " + ", ".join(f"{k}: {num(b[k])}" for k in ['minX','minY','maxX','maxY','width','height']) + " }"
fr=F['frame']
L=[]
w=L.append
w('/**')
w(' * Reconstrução vetorial FIEL da logo oficial da Agência Upgrade (símbolo "U" + nome UPGRADE).')
w(' *')
w(' * Gerado a partir das referências PNG 1254×1254 em `docs/brand/reference/` — método, medidas de')
w(' * fidelidade (IoU por região) e limitações em `docs/brand/LOGO-VECTOR.md`. Não editar à mão: os')
w(' * números vêm do ajuste (retas/arcos/béziers) validado por sobreposição com o PNG.')
w(' *')
w(' * SISTEMA DE COORDENADAS ("ref px"):')
w(' * - Unidade: 1 px da referência `logo-oficial-com-nome.png` (1254×1254).')
w(' * - Origem: canto superior esquerdo dessa imagem; eixo X para a direita, eixo Y PARA BAIXO (como SVG).')
w(' * - Os paths usam coordenadas absolutas nesse espaço; `UPGRADE_LOGO_VIEWBOX` é o recorte justo (com')
w(' *   margem de 12 ref px) da logo completa e `UPGRADE_SYMBOL_VIEWBOX` o do símbolo sozinho.')
w(' * - Centro da logo completa (bbox símbolo+nome): `UPGRADE_LOGO_FRAME.logoCenter`; do símbolo:')
w(' *   `symbolCenter`; do nome: `nameCenter`.')
w(' * - Para Three.js (Y para cima), use `toCenteredYUp(x, y)`: subtrai o centro e inverte Y. Com o')
w(' *   `SVGLoader`, o equivalente é aplicar `scale(1, -1)` e transladar por `-center` (cuidado: inverter')
w(' *   Y inverte o sentido dos contornos; `SVGLoader.createShapes` já trata furos pela regra de preenchimento).')
w(' * - Contornos externos estão em sentido horário NA TELA (Y para baixo) e os furos (contra-formas) no')
w(' *   sentido oposto, então funcionam com fill-rule nonzero e evenodd.')
w(' */')
w('')
w('export type Vec2 = readonly [x: number, y: number];')
w('')
w('export interface LogoBounds {')
for k in ['minX','minY','maxX','maxY','width','height']: w(f'  readonly {k}: number;')
w('}')
w('')
w('export interface LogoViewBox {')
w('  readonly minX: number;\n  readonly minY: number;\n  readonly width: number;\n  readonly height: number;')
w('  /** Valor pronto para o atributo `viewBox` do SVG. */\n  readonly attr: string;')
w('}')
w('')
w('/** Gradiente linear AMOSTRADO da referência (cor média nos 3% extremos ao longo da direção de maior variação de luminância). */')
w('export interface LogoGradient {\n  readonly from: Vec2;\n  readonly to: Vec2;\n  readonly startColor: string;\n  readonly endColor: string;\n}')
w('')
ids=[r['id'] for r in regs]
w('export type LogoRegionId =\n' + "\n".join(f'  | {J(i)}' for i in ids) + ';')
w('')
w('export interface LogoRegion {')
w('  readonly id: LogoRegionId;')
w('  readonly kind: "symbol" | "letter";')
w('  readonly label: string;')
w('  /** Ordem sugerida de desenho/montagem (as regiões do símbolo não se sobrepõem: bordas compartilhadas são idênticas). */')
w('  readonly order: number;')
w('  /** Path completo (contorno externo + furos), fechado, em ref px. */')
w('  readonly d: string;')
w('  /** Só o contorno externo. */')
w('  readonly outer: string;')
w('  /** Contra-formas fechadas (furos) — P, R, A, D têm uma; a do G é aberta, então não é furo. */')
w('  readonly holes: readonly string[];')
w('  /** Cor média amostrada da região. */')
w('  readonly color: string;')
w('  readonly gradient: LogoGradient;')
w('  readonly bounds: LogoBounds;')
w('}')
w('')
w('export const UPGRADE_LOGO_REFERENCE = {')
w('  size: 1254,')
w('  withName: "docs/brand/reference/logo-oficial-com-nome.png",')
w('  symbolOnly: "docs/brand/reference/logo-oficial-simbolo.png",')
w('} as const;')
w('')
w(f'export const UPGRADE_LOGO_VIEWBOX: LogoViewBox = {{ minX: {VB["minX"]}, minY: {VB["minY"]}, width: {VB["width"]}, height: {VB["height"]}, attr: {J(vbattr(VB))} }};')
w(f'export const UPGRADE_SYMBOL_VIEWBOX: LogoViewBox = {{ minX: {VBS["minX"]}, minY: {VBS["minY"]}, width: {VBS["width"]}, height: {VBS["height"]}, attr: {J(vbattr(VBS))} }};')
w('')
w('export const UPGRADE_LOGO_FRAME = {')
w(f'  logoBounds: {bnds(fr["logoBounds"])} as LogoBounds,')
w(f'  symbolBounds: {bnds(fr["symbolBounds"])} as LogoBounds,')
w(f'  nameBounds: {bnds(fr["nameBounds"])} as LogoBounds,')
w(f'  logoCenter: {vec(fr["logoCenter"])} as Vec2,')
w(f'  symbolCenter: {vec(fr["symbolCenter"])} as Vec2,')
w(f'  nameCenter: {vec(fr["nameCenter"])} as Vec2,')
w('  /** Linha vertical de faceta (leve mudança de tom) visível nas peças verdes da referência, em x ≈ 818 ref px. Detalhe de material, não de geometria. */')
w(f'  greenFacetX: {num(F["notes"]["greenFacetX"])},')
w('} as const;')
w('')
w('export const UPGRADE_LOGO_REGIONS: readonly LogoRegion[] = [')
for r in regs:
    g=r['gradient']
    w('  {')
    w(f'    id: {J(r["id"])},')
    w(f'    kind: {J(r["kind"])},')
    w(f'    label: {J(r["label"])},')
    w(f'    order: {r["order"]},')
    w(f'    d: {J(r["d"])},')
    w(f'    outer: {J(r["outer"])},')
    w(f'    holes: [{", ".join(J(h) for h in r["holes"])}],')
    w(f'    color: {J(r["color"])},')
    w(f'    gradient: {{ from: {vec(g["from_"])}, to: {vec(g["to"])}, startColor: {J(g["startColor"])}, endColor: {J(g["endColor"])} }},')
    w(f'    bounds: {bnds(r["bounds"])},')
    w('  },')
w('];')
w('')
w('export type EnergyContourRole = "outline" | "counter" | "seam";')
w('')
w('/**')
w(' * Bordas REAIS da marca para a energia percorrer (derivadas dos mesmos paths das regiões).')
w(' * `points` = polilinha pré-amostrada [x0, y0, x1, y1, …] em ref px, espaçamento ≈ 6 ref px, no')
w(' * sentido do contorno (externos: horário na tela). Contornos fechados não repetem o 1º ponto.')
w(' * `length` = comprimento do contorno em ref px.')
w(' */')
w('export interface EnergyContour {')
w('  readonly id: string;\n  readonly regionIds: readonly LogoRegionId[];\n  readonly role: EnergyContourRole;\n  readonly closed: boolean;\n  readonly length: number;\n  readonly d: string;\n  readonly points: readonly number[];')
w('}')
w('')
w('export const UPGRADE_ENERGY_CONTOURS: readonly EnergyContour[] = [')
for c in F['contours']:
    w('  {')
    w(f'    id: {J(c["id"])},')
    w(f'    regionIds: [{", ".join(J(x) for x in c["regionIds"])}],')
    w(f'    role: {J(c["role"])},')
    w(f'    closed: {"true" if c["closed"] else "false"},')
    w(f'    length: {num(c["length"])},')
    w(f'    d: {J(c["d"])},')
    pts=", ".join(num(v) for v in c['points'])
    w(f'    points: [{pts}],')
    w('  },')
w('];')
w('')
w('export type ConnectionZone =\n  | "left-edge"\n  | "right-edge"\n  | "base-curve"\n  | "top"\n  | "cut"\n  | "inner-gap"\n  | "notch"\n  | "name-left"\n  | "name-right"\n  | "name-base";')
w('')
w('/**')
w(' * Pontos de conexão CANDIDATOS na borda da marca (onde trilhas podem chegar). (x, y) está sobre o')
w(' * contorno `contourId`; (nx, ny) é a normal unitária apontando para FORA da marca (Y para baixo).')
w(' * Zonas "inner-gap" e "notch" ficam no vão interno do U (aberto para cima) — use com parcimônia.')
w(' */')
w('export interface ConnectionPoint {')
w('  readonly id: string;\n  readonly x: number;\n  readonly y: number;\n  readonly nx: number;\n  readonly ny: number;\n  readonly regionId: LogoRegionId;\n  readonly contourId: string;\n  readonly zone: ConnectionZone;\n  readonly side: "left" | "right" | "top" | "bottom";')
w('}')
w('')
w('export const UPGRADE_CONNECTION_POINTS: readonly ConnectionPoint[] = [')
for p in F['connectionPoints']:
    w(f'  {{ id: {J(p["id"])}, x: {num(p["x"])}, y: {num(p["y"])}, nx: {num(p["nx"])}, ny: {num(p["ny"])}, regionId: {J(p["regionId"])}, contourId: {J(p["contourId"])}, zone: {J(p["zone"])}, side: {J(p["side"])} }},')
w('];')
w('')
w('/** Converte ref px (Y para baixo) em coordenadas centradas com Y para cima (Three.js). */')
w('export function toCenteredYUp(x: number, y: number, center: Vec2 = UPGRADE_LOGO_FRAME.logoCenter): Vec2 {')
w('  return [x - center[0], center[1] - y];')
w('}')
w('')
tsdir=os.path.join(REPO,'features/site/hero-core/brand'); os.makedirs(tsdir,exist_ok=True)
open(os.path.join(tsdir,'upgradeLogoPaths.ts'),'w',encoding='utf-8',newline='\n').write("\n".join(L))
print('ok', len("\n".join(L)))
