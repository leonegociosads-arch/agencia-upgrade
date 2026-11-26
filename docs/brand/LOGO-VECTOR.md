# Logo Upgrade: reconstrução vetorial

Não havia SVG oficial da marca no projeto. Este documento registra como a logo foi **reconstruída em
vetor** a partir das duas referências oficiais em PNG, quanto ela bate com essas referências e o que
ainda não está perfeito. Ela é a base da logo 3D da Hero (ExtrudeGeometry), dos contornos
energizados e dos pontos de conexão dos circuitos.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `docs/brand/reference/logo-oficial-com-nome.png` | Referência oficial com o símbolo e o nome UPGRADE, fundo preto, 1254×1254. **É a base das coordenadas.** |
| `docs/brand/reference/logo-oficial-simbolo.png` | Referência oficial só com o símbolo, fundo transparente, 1254×1254. Usada para conferir o resultado. |
| `public/assets/brand/upgrade-logo.svg` | Logo completa (símbolo + nome) com as cores amostradas. Serve de fallback sem WebGL. |
| `public/assets/brand/upgrade-symbol.svg` | Só o símbolo. Também é fallback. |
| `features/site/hero-core/brand/upgradeLogoPaths.ts` | Dados tipados: viewBoxes, regiões (`d`, contorno externo, furos, cor, gradiente, bounds), contornos de energia já amostrados e pontos de conexão com normal. |
| `features/site/hero-core/brand/upgradeLogoPaths.test.ts` | Testa se os paths existem e fecham, se os viewBoxes e bounds são coerentes, os furos, as normais e se os SVGs públicos usam os mesmos paths. |
| `docs/brand/validation/*.png` | Imagens de sobreposição (ver "Fidelidade"). |
| `docs/brand/vectorization/` | Scripts Python do pipeline, para quem precisar refazer (ver "Como refazer"). |

O `.ts` e os dois SVGs são **gerados juntos** pelo mesmo script (`emit.py`). O teste garante que
continuam idênticos. Não edite os números à mão.

## Sistema de coordenadas ("ref px")

- **Unidade**: 1 px da referência `logo-oficial-com-nome.png` (1254×1254).
- **Origem**: canto superior esquerdo dessa imagem. X cresce para a direita e **Y para baixo**, como no SVG.
- **Os paths são absolutos nesse espaço.** Os viewBoxes recortam a área útil com 12 ref px de margem:
  - logo completa: `307 160 637 843`;
  - só o símbolo: `387 160 522 696`.
- **Centros** (`UPGRADE_LOGO_FRAME`):
  - centro da logo (bbox de símbolo + nome): **(625.662, 581.702)**;
  - centro do símbolo: (647.846, 508.163);
  - centro do nome: (625.662, 948.764).
- **Para o Three.js** (Y para cima), use `toCenteredYUp(x, y)`: subtrai o centro e inverte Y. Com o
  `SVGLoader`, o equivalente é `scale(1, -1)` e depois transladar por `-centro`.
- **Sentido dos contornos**: os externos são horários na tela (Y para baixo) e os furos têm o sentido
  oposto. Por isso funcionam tanto com `nonzero` quanto com `evenodd`. Lembre que inverter Y troca o
  sentido de todos; `SVGLoader.createShapes` resolve os furos sozinho.

## Regiões

São 4 regiões do símbolo mais 7 letras, cada uma um mesh próprio. As 4 regiões do símbolo **formam
uma partição**: não se sobrepõem e as bordas compartilhadas usam exatamente as mesmas coordenadas
(mesma curva, invertida). Assim não aparecem frestas nem z-fighting.

| id | Descrição | Cor amostrada (início → fim do gradiente) |
| --- | --- | --- |
| `symbol-left-white` | Perna esquerda: topo com corte diagonal e cantos arredondados, desce e contorna a base até encontrar o verde | `#FEFDFE` → `#BAC3CA` (média `#E7E9EB`), direção ≈ 63° (de cima-esquerda para baixo-direita) |
| `symbol-wedge-petrol` | Cunha petróleo no interior da base, entre as duas metades | `#003C48`, chapada (variação de luminância < 0,2 por 100 px) |
| `symbol-right-green-lower` | Perna verde inferior: do corte diagonal até a curva da base | `#00D256` → `#008C21` (média `#00B139`), direção ≈ 71° |
| `symbol-right-green-upper` | Perna verde superior: paralelogramo com topo chanfrado | `#00F384` → `#00D35B` (média `#00E36F`), direção ≈ 46° |
| `letter-U` … `letter-E` | Letras do nome. P, R, A e D têm uma contra-forma fechada (furo). A do G é aberta, então não é furo | `#FDFCFD` (topo) → `#E9EBEE` (base), vertical |

**Como as cores foram medidas.** Primeiro, uma regressão linear da luminância em função de (x, y)
dentro da região, sem os 3 px de borda, dá a direção do gradiente. Depois, tira-se a cor média dos 3%
de pixels em cada extremo dessa direção. Os pontos `from`/`to` de cada gradiente estão no `.ts`.
Nenhuma cor foi inventada. A cunha mede `#003C48`, um pouco diferente do "#0B3A45-ish" citado no
briefing; vale o valor medido.

**Detalhe de material que não entrou como geometria.** As duas peças verdes têm uma faceta vertical
sutil em x ≈ 818 ref px: à esquerda dela o verde é cerca de 15 níveis mais claro em G.
Está registrada em `UPGRADE_LOGO_FRAME.greenFacetX` para quem for montar o material.

## Método

1. **Segmentação com subpixel.** Cada pixel recebe uma classe por cor (preto, branco/prata, verde,
   petróleo). Nos pixels de borda, a fração de cada classe sai de uma *desmistura linear* entre as
   cores puras vizinhas (médias locais em 25 px). Isso dá mapas de cobertura contínuos, e as bordas
   são extraídas no nível 0,5 com precisão abaixo de 1 px (`contourpy`).
2. **Símbolo com primitivas exatas**, ajustadas por mínimos quadrados aos contornos:
   - **10 retas** (ajuste ortogonal; desvio RMS de 0,03 a 0,18 px). Ângulos medidos:
     - topo da perna branca: **29,69°**;
     - diagonais verdes (topo e os dois lados do corte): **146,97° / 147,47° / 147,17°**, ou seja,
       subida de cerca de 32,5° a 33,0°;
     - borda esquerda: 89,64°, uma inclinação real de 0,36° que existe na referência;
     - demais verticais: 89,68° a 90,07°.
   - **8 cantos arredondados** feitos com arcos de círculo exatos (comando `A` do SVG), com estes
     raios em ref px:
     - perna branca: 10,25 no topo esquerdo e 37,33 no ombro;
     - verde superior: 42,24 no ombro, 2,89 na ponta, 9,04 e 1,29 no corte;
     - verde inferior: 12,53 no ombro e 0,73 no corte.
   - **Curvas da base** em béziers cúbicas tangentes às retas:
     - curva externa do U: 4 béziers, com ponto mais baixo de tangente horizontal; RMS 0,22 px;
     - curva interna da perna branca: 2 béziers; RMS 0,19 px;
     - curva interna do verde: 2 béziers; RMS 0,19 px;
     - fundo do vão do U: 2 béziers, com as pontas presas às paredes internas; RMS 0,12 px.
   - **Junções calculadas por interseção exata** das curvas, depois divididas com de Casteljau:
     - T (720,82; 835,96): curva interna branca × curva externa;
     - J (629,37; 799,17): curva interna verde × curva interna branca;
     - P1 (556,98; 636,08) e P2 (701,93; 624,76): fundo do vão × paredes.
3. **Letras.** O contorno subpixel de cada letra passa por um ajustador próprio:
   - detecta trechos retos (ajuste em janela de ±3,5 px com resíduo abaixo de 0,12 px);
   - ajusta uma reta a cada trecho, endireitando para horizontal/vertical exata quando o desvio é
     menor que 1°;
   - liga as retas com uma **quina viva**, se a transição dura menos de 2,6 px, ou com uma **bézier
     cúbica tangente às duas retas** (ajustada por mínimos quadrados).

   Resultado: de 15 a 34 comandos por letra. A fonte original não foi identificada e **não foi
   substituída por uma fonte genérica**: o desenho é o da referência. Um rastreio com `potrace` foi
   testado antes. Tinha IoU parecido, mas o contorno saía serrilhado (até 120 béziers só no A) e foi
   descartado.
4. **Contornos de energia** (`UPGRADE_ENERGY_CONTOURS`), derivados dos mesmos segmentos:
   - silhueta do corpo do U (branco + petróleo + verde inferior): 2160 ref px;
   - contorno da peça verde superior: 814 ref px;
   - as 3 costuras internas (branco|petróleo, petróleo|verde, branco|verde);
   - o contorno externo e as contra-formas de cada letra.

   Todos vêm com `d` e com uma polilinha já amostrada a cada cerca de 6 ref px, para o canvas 2D não
   precisar chamar `getPointAtLength` a cada quadro.
5. **Pontos de conexão** (`UPGRADE_CONNECTION_POINTS`, 44 no total): ficam sobre os contornos, e a
   normal aponta para fora (testada por inclusão no polígono). As zonas são:
   - `left-edge`, `right-edge`: bordas laterais;
   - `base-curve`: 9 pontos ao longo da curva inferior;
   - `top`: pontas e chanfros;
   - `cut`: o corte diagonal do verde;
   - `inner-gap` e `notch`: vão interno do U, aberto para cima. Usar com parcimônia;
   - `name-left`, `name-right`, `name-base`: laterais e base do nome.

## Fidelidade (medida, não estimada)

**Como foi medido.** Cada path foi rasterizado com `@resvg/resvg-js` na mesma grade de 1254×1254 e
comparado com a máscara da referência, região por região:

- **IoU binário**: máscaras com limiar 0,5;
- **IoU suave**: Σmin / Σmax sobre as coberturas contínuas.

"Faltando" conta pixels que estão na referência e não no SVG; "sobrando" conta o contrário.

| Região | IoU | IoU suave | faltando / sobrando (px) | área (px) |
| --- | --- | --- | --- | --- |
| symbol-left-white | **0,9979** | 0,9966 | 78 / 74 | 72 457 |
| symbol-wedge-petrol | **0,9917** | 0,9897 | 25 / 70 | 11 393 |
| symbol-right-green-lower | **0,9984** | 0,9969 | 61 / 49 | 66 721 |
| symbol-right-green-upper | **0,9973** | 0,9962 | 28 / 66 | 35 221 |
| letter-U | **0,9924** | 0,9833 | 1 / 30 | 4 039 |
| letter-P | **0,9976** | 0,9893 | 2 / 8 | 4 126 |
| letter-G | **0,9966** | 0,9869 | 9 / 6 | 4 407 |
| letter-R | **0,9981** | 0,9888 | 4 / 5 | 4 634 |
| letter-A | **0,9855** | 0,9895 | 8 / 47 | 3 745 |
| letter-D | **0,9993** | 0,9873 | 2 / 1 | 4 501 |
| letter-E | **0,9959** | 0,9884 | 16 / 1 | 4 120 |
| **Símbolo (união)** | **0,9983** | 0,9972 | 136 / 172 | |
| **Nome (união)** | **0,9953** | 0,9876 | 42 / 98 | |
| **Logo completa** | **0,9979** | 0,9959 | 178 / 270 | |

As metas eram IoU ≥ 0,98 no símbolo e ≥ 0,97 nas letras, e todas as regiões passaram. O pior caso é
o A (0,9855): a borda de baixo da barra cai exatamente na metade do pixel, e qualquer décimo de pixel
inverte uma linha inteira no limiar binário. O IoU suave dele é 0,9895.

**Conferência com a segunda referência.** Na `logo-oficial-simbolo.png` o símbolo aparece numa
escala ligeiramente diferente: ×1,0027 em relação à outra referência, deslocado cerca de 15 px em x.
Aplicando só essa escala uniforme e a translação ao vetor, o IoU fica em **0,9928** (suave 0,9911).
Ou seja, a geometria também bate com a outra exportação oficial.

**Cor.** Com o SVG completo renderizado e comparado à referência no interior da marca (3 px longe das
bordas), a diferença média é de 3,5 / 5,3 / 4,8 níveis (0–255) em R/G/B.

**Imagens.** Vermelho é o que está na referência e falta no SVG; ciano é o que sobra no SVG; cinza é
onde os dois coincidem.

- `docs/brand/validation/logo-validacao-total.png`: logo inteira.
- `docs/brand/validation/logo-validacao-regioes.png`: uma cor por região, com os erros por cima.
- `docs/brand/validation/logo-validacao-nome.png`: o nome, ampliado 2×.
- `docs/brand/validation/logo-validacao-ref-simbolo.png`: comparação com a segunda referência.
- Na pasta de trabalho da sessão (`scratchpad/hero-core/shots/`) também ficaram ampliações 4× dos
  pontos críticos (`logo-validacao-zoom-*.png`) e o comparativo lado a lado entre referência, SVG e
  diferença (`logo-validacao-lado-a-lado.png`).

## Limitações (honestas)

- **A referência é um raster** de 1254 px, provavelmente gerado ou ampliado por IA. Tem bordas
  suavizadas, leves ondulações na curva da base (até cerca de 0,5 px) e ruído. O vetor é o *melhor
  ajuste* com primitivas limpas, não uma cópia pixel a pixel. Desvios típicos: 0,1 a 0,3 px de RMS
  na escala da referência.
- **Cantos agudos da cunha petróleo.** O fundo do vão encontra as paredes em ângulo agudo: cerca de
  12° no lado verde (P2) e cerca de 20° no branco (P1). No 3D, prefira um bevel pequeno na cunha
  (ou nenhum) e/ou uma extrusão um pouco recuada, para não gerar espinhos no bevel.
- **Ponta T.** A curva interna branca recebe um prolongamento reto e tangente de cerca de 6,6 ref px
  até tocar a curva externa. Isso é fiel à imagem, mas o canto em T é vivo (como na referência).
- **Gradientes.** São aproximações lineares do sombreamento amostrado. A faceta vertical do verde e
  as pequenas variações tipo especular da referência **não** estão nos SVGs. Isso fica para o
  material 3D.
- **Letras.** Quinas que na referência têm raio de cerca de 1 px (efeito do antialiasing) viraram
  vértices vivos. Retas a menos de 1° da horizontal/vertical foram endireitadas. Alguns cantos
  grandes (U, G, D) são béziers que acompanham a referência, não arcos de círculo perfeitos.
- **Duas referências, uma base.** As coordenadas seguem a `logo-oficial-com-nome.png`. A outra
  referência difere por escala de cerca de 0,27% e translação, e serve só para conferência.
- Se a agência tiver o arquivo vetorial original (AI/SVG/PDF) em algum lugar, ele deve substituir
  esta reconstrução, e este documento deve ser refeito.

## Como refazer

Os scripts estão em `docs/brand/vectorization/` e dependem de Python 3 com `numpy`, `scipy`,
`Pillow`, `matplotlib` e `contourpy`, além de Node com `@resvg/resvg-js`.

**Preparar a pasta de trabalho**, fora do repositório:

- `refs/`: as duas PNGs de `docs/brand/reference/`;
- `vec/`: os scripts `.py`;
- `vtools/`: `render.js.txt` renomeado para `render.js`, mais `npm i @resvg/resvg-js` nessa pasta;
- `shots/`: pasta vazia.

**Rodar dentro de `vec/`, nesta ordem:**

```
python seg.py && python soft.py && python contours.py && python lines.py && python fit_fillets.py
python fit_curves.py 3 && python fit_inner.py 1 && python assemble.py && python val_symbol.py
python colors.py && python letters_prep.py && python letters_fit2.py 3.5 0.12 4.0 1.0
python build_outputs.py && python emit.py "<raiz do repo>"
python final_validate.py && python val_ref2.py
```

`emit.py` reescreve os dois SVGs e o `upgradeLogoPaths.ts`. Depois de rodar, confira com
`npx vitest run features/site/hero-core/brand`.
