# UPGRADE CORE — ENERGY CONVERGENCE · Direção de arte executável

Hero da Home · ramo `feat/hero-upgrade-core` · 26/11/2026

Este documento é a referência de arte que o desenvolvedor criativo implementa. Todo valor aqui é um
**ponto de partida calibrado**: entra no arquivo de configuração (Seção 8) e é ajustado depois de
olhar no navegador, dentro da "faixa segura". Fora da faixa segura, a mudança precisa voltar para a
direção de arte.

Hierarquia que nenhum ajuste pode inverter:

```
preto  >  trilhas discretas  >  energia verde  >  pontos intensos  >  LOGO (sempre dominante)
(fundo)   (estrutura)           (pulsos)           (cabeças/chegadas)  (o núcleo)
```

Fontes consultadas: `scratchpad/hero-core/SPEC.md`, as três referências em `scratchpad/hero-core/refs/`,
`styles/tokens.css`, `HeroSection.tsx/.module.css`, `SiteHeader.module.css` e as capturas da Hero atual
(`motion-1440-hero.png`, `home-390-reduce-fold.png`). Não há texto comercial novo neste documento; o
único microcopy possível (indicador de rolagem) está marcado como **A APROVAR**.

---

## Revisão de 26/11/2026 — o que foi relaxado e por quê

Pedido do dono depois de ver a Hero rodando ("incrível"): **no mínimo o dobro de trilhas** chegando à
logo, trilhas **mais realistas, como uma placa de verdade** (curvas e desvios, não tão retas) e pulsos
saindo **aleatórios de cada lado, sem ondas nem vários de uma vez**, alimentando a logo continuamente.
Aplicado com as revisões de arte (`REVIEW-ART.md`) e técnica (`REVIEW-TECH.md`). As seções abaixo
continuam valendo, EXCETO no que esta tabela relaxa:

| Seção | Antes | Agora | Por quê |
|---|---|---|---|
| 2.5 Portas | 15 portas fixas (tabela u/v) | **faixas de porta** no contorno real; uma porta por linha da subgrade P/2 cujo raio toca a logo na faixa; barramentos de até 3 linhas a P/2, ≥ 1 × P entre barramentos; curvas inferiores com chegada a 45° | o dobro de trilhas não cabe em 15 pontos; portas nascem da geometria real |
| 2.7 Famílias | contagem fixa por borda | **meta por aparelho**: desktop ≥ 30, tablet ≥ 22, celular ≥ 18, paisagem baixa ≥ 16 alimentadoras (antes 15/11/9/8) + 2–6 secundárias | pedido do dono (2×); a densidade vem das alimentadoras, não das pontas soltas |
| 2.2 Dobras/segmentos | ≤ 3 dobras (desktop) / 2; segmento após dobra ≥ 1,5 × P; entrada ≥ 3 × P | ≤ **6 / 4** dobras; segmento ≥ **1 × P**; entrada ≥ **2 × P** | roteamento de placa (A* octilinear) com desvios e jogs |
| 2.6 Moldura invisível | última dobra 0–3 × P além do halo | **0–6 × P**, sorteada por trilha; seguidores do barramento dobram em paralelo ao líder | mais variação; as últimas dobras não formam um retângulo |
| 2.8 Barramentos | corrida mínima de 6 × P | linhas do barramento são **paralelas do líder** (a P/2; nas diagonais 0,71 × P/2) | como um barramento de placa real |
| 2.9 Densidade | ocupação 18/12/6 %; 5 zonas de silêncio (desktop) | sem teto explícito de ocupação (a densidade sai da meta 2×); **3 zonas (desktop) / 2 (celular), raio ~30 % menor**; atravessá-las custa 2,5× | mais trilhas sem perder o espaço negativo |
| 2.10 Cruzamentos | até 2 no desktop | **0** (mantido do 1º round) | mais limpo |
| 3.2 Emissão | Poisson global + ondas a cada 9–15 s + rajadas de dados | **um relógio por alimentadora** (taxa média × 0,7–1,3; intervalo × 0,4–1,6), ≥ 90 ms entre duas emissões quaisquer, sem ondas nem rajadas; limites ×2 (desktop 24 simultâneos / 3,4 por s; celular 11 / 1,6); 35 % por borda; 3 s por trilha | aleatório e contínuo, de todos os lados |
| 6 (Fase 4) Ativação | onda simultânea em 2,40 s chegando por lado | **12–16 pulsos finos** (celular 10–12) de todos os lados com chegadas sorteadas em 2,55–3,25 s, ≥ 50 ms entre chegadas; a ativação da logo continua amarrada ao horário | "sem ondas"; o pico vira uma chegada em cascata |
| 6.1 Operação | ondas e rajadas periódicas | removidas | idem |
| 5 Contorno | toda chegada = luz viajando (≤ 22 %, 2 regiões) | toda chegada = **ponto quente + lampejo local** (18–28 px, 12 % do contorno); luz longa viajando só a cada **4–7 s**; corpos acesos ≤ **30 %** (pico ≤ 40 %), até 3 regiões | com ~3 chegadas/s o limite antigo recusava reações; separar reação local de luz viajante evita o "neon" |
| 5 Pontos quentes | repouso 0,30 respirando 0,08; brilho 22 px | repouso **0,10**, respiram (0,04) só as portas alimentadas há < 2 s; brilho **14 px** | sem "estrelinhas" em volta da logo |

Ajustes de arte do mesmo round (dentro do espírito das seções 4 e 5): pose 2,5° / −3° (antes 4° / −6°:
expunha a parede da peça verde junto ao corte e engrossava o nome); paredes verdes `#05301A` sem
emissão; parede branca `#3A4046`; nome com extrusão 0,018 e parede `#1C2024`; base do contorno 0,12;
pico 1,8 com frente e cauda suaves; estágio de alimentação com k branco 0,35 (sem "plástico cinza");
vetor do SSR com opacidade k^2,2 (a mesma mistura do WebGL — sem cintilar na troca); indicador aparece
em 4,2 s.

**Mantido sem exceção:** logo dominante, fundo #000, sem flash, nenhuma trilha no vão do U / corte verde /
cunha / respiro, só 0°/45°/90°, pose fixa, persistência, passagem para o texto, celular leve.

---

## Revisão v3 de 27/11/2026 — trilha sem brilho parado e o dobro de novo

Pedido do dono (gostou da v2): (1) **remover o trecho aceso junto à logo** — a trilha inteira fica
semi-apagada e só os feixes de luz a acendem; (2) **dobrar de novo** as trilhas, com **caminhos mais
complexos e mais curvas**. Esta tabela vale por cima da de 26/11 e das seções abaixo:

| Seção | v2 | v3 | Por quê |
|---|---|---|---|
| 2.3 Espessura/cor/opacidade | alimentadora 1,25 px α 0,55→0,75; secundária 1,0 px α 0,6; ramal α 0,45; **trecho energizado** (últimos 3 × P, `#0C5C33`, 1,5 px) e **dedo de contato** (0,5 × P, 2 px) sempre acesos | **uma** trilha estrutural para tudo: `#07351F`, 1,0 px (celular 0,8), α 0,6, do começo ao fim; sem trecho energizado nem dedo de contato | o dono via a ponta "mais grossa e mais acesa" antes da luz chegar |
| 2.4/5 Portas em repouso | ponto quente 0,10 (respirando nas alimentadas) | **apagado**; acende só na chegada (≈ 650 ms) | nenhum brilho parado na ponta |
| 2.1 Grade | P = conjunto/16 (desktop), /20 (celular), mínimo 14 px | **/26 e /28, mínimo 10 px** (1440: P 14; 390: P 12) | cabe o dobro de linhas por faixa e de corredores |
| 2.5/2.7 Portas e contagem | ~32 desktop / ~20 celular | **47–63 desktop** (1280×720 é o mais apertado), **44 tablet, 36–40 celular, 32 paisagem**; barramentos de até 5 linhas | pedido do dono (2× de novo); o máximo que coube com qualidade |
| 2.2 Dobras | ≤ 6 / 4 | **≤ 10 / 7**; média 3–5,6 no desktop | caminhos mais complexos |
| 2.6/2.9 Desvios | ruído 0,45 (manchas de 5 × P), 5 componentes, desvio intermediário 35 % | ruído 1,3 (3,5 × P), **9 componentes**, desvio 60 %, inícios mais longe da linha da porta | mais curvas e contornos |
| 3.2 Limites de pulsos | desktop 24 / 3,4 por s; celular 12 / 2,6 | **desktop 40 / 6,0; xl 44 / 6,4; notebook 36 / 5,6; tablet 28 / 5,0; celular 20 / 4,4; pequeno 18 / 4,0; reduzido 12 / 2,0** | proporcional ao número de trilhas; continua aleatório por trilha, sem ondas, com equilíbrio entre bordas |

**Mantido:** a reação da logo à chegada (ponto quente + lampejo breve) — sem rastro parado; o rastro
residual do pulso acompanha o pulso e some quando ele passa. Logo dominante, 0/45/90°, zero cruzamentos,
nada no vão do U / corte / cunha / respiro.

---

## 0. Medidas da marca (tiradas do PNG oficial, 1254 × 1254 px)

Medidas feitas por amostragem de pixels em `logo-oficial-com-nome.png`. São **alvos de conferência**;
a reconstrução vetorial (feita por outro agente em `features/site/hero-core/brand/*`) é a geometria
autoritativa. Se a reconstrução divergir mais de 1 % destes números, a reconstrução precisa ser revista.

| Medida | Valor no PNG | Proporção |
|---|---|---|
| Caixa do conjunto (símbolo + nome) | x 319–931, y 172–990 → 612 × 818 | largura/altura = **0,748** |
| Símbolo | x 399–896, y 172–842 → 497 × 670 | largura/altura = 0,742; altura = **0,819** do conjunto |
| Nome UPGRADE | x 319–931, y 907–990 → 612 × 83 | altura das letras = **0,1015** do conjunto; 1,23 × a largura do símbolo |
| Respiro símbolo → nome | 65 px | 0,079 do conjunto |
| Perna esquerda (branca) | largura 156 px | 0,233 da altura do símbolo |
| Vão interno do U | 145 px | 0,216 |
| Perna direita (verde) | largura 194 px | 0,290 |
| Topo da perna esquerda | desce da esquerda para a direita | **26,6°** |
| Topo das peças verdes e corte diagonal | sobem da esquerda para a direita | **33–34°** (paralelos) |
| Largura do corte entre as peças verdes | 56 px na vertical ≈ 47 px na perpendicular | 0,070 da altura do símbolo |
| Cunha petróleo | x 558–698, y 642–838 | só na base, entre as metades |

Cores medidas (face frontal, estado de referência):

| Região | Topo | Meio | Base |
|---|---|---|---|
| Perna branca | `#F7F8F9` | `#D6DADD` | `#BAC3CA` (prata, na curva) |
| Peças verdes | `#00F284` | `#00C345` | `#008D22` |
| Cunha petróleo | `#003C48` (chapado) | | |
| Nome UPGRADE | `#F8F8F8` | → `#E8E8EE` (leve) | |

> Atenção: o verde da LOGO (`#00F284 → #008D22`) não é o verde de interface (`--ds-color-accent`
> `#2DB958`). A logo usa as cores do PNG; trilhas e pulsos usam a paleta de efeitos (Seção 2/3);
> botões e textos continuam nos tokens `--ds-*`. Nunca "corrigir" a logo para o accent da interface.

---

## 1. Composição do palco

### 1.1 Palco

- A 1ª tela é só a experiência. O palco fica logo abaixo do header (que é `position: sticky`, no
  fluxo), dentro da mesma `<section>` da Hero; eyebrow, H1, subtítulo, CTAs, nota e faixa de
  capacidades vêm abaixo dele.
- **Altura do palco** = `clamp(520px, 100svh − alturaDoHeader, 1120px)`.
  - Altura do header medida nas capturas: **≈ 68 px no desktop** e **≈ 76 px no celular**. O valor
    real deve ser medido em tempo de execução e exposto como `--site-header-h` (não fixar no CSS).
  - Tela baixa em paisagem (altura da janela < 560 px, ex. celular deitado 844 × 390): mínimo cai
    para **300 px**, para a logo caber inteira sem rolar.
- Usar `svh` (nunca `vh`): a barra de endereço do celular não pode fazer o palco pular.
- Fundo do palco: `#000000` chapado (= `--ds-color-bg`). Nenhum degradê, vinheta ou brilho de fundo.
  O brilho radial da Hero atual (`.heroGraphicFallback`) **não** é usado no palco novo.

### 1.2 Tamanho da logo (conjunto símbolo + nome)

```
alturaDoConjunto = clamp(min, min(kH × alturaDoPalco, kW × larguraDaJanela / 0,748), max)
larguraDoConjunto = 0,748 × alturaDoConjunto
```

| Classe | Condição | kH | kW | min | max |
|---|---|---|---|---|---|
| Desktop / notebook | largura ≥ 900 px | **0,46** | 0,36 | 260 px | 540 px |
| Tablet e celular em pé | largura < 900 px | **0,42** | 0,62 | 220 px | 420 px |
| Tela baixa em paisagem | altura < 560 px | **0,70** | 0,36 | 200 px | 300 px |

Resultado nas resoluções de teste (palco já descontando o header):

| Janela | Palco | Conjunto (L × A) | Símbolo (altura) | Letras do nome |
|---|---|---|---|---|
| 1920 × 1080 | 1012 | 348 × 465 | 381 | 47 px |
| 1920 × 900 | 832 | 286 × 383 | 314 | 39 px |
| 1440 × 900 | 832 | **287 × 384** | 314 | 39 px |
| 1366 × 768 | 700 | 241 × 322 | 264 | 33 px |
| 1280 × 720 | 652 | 224 × 300 | 246 | 30 px |
| 430 × 932 | 856 | 266 × 356 | 292 | 36 px |
| 390 × 844 | 768 | **241 × 322** | 264 | 33 px |
| 375 × 812 | 736 | 231 × 309 | 253 | 31 px |
| 360 × 800 | 724 | 223 × 298 | 244 | 30 px |
| 844 × 390 (deitado) | 314 | 164 × 220 | 180 | 22 px |

Regra de legibilidade: as letras do nome nunca abaixo de **22 px** de altura. Abaixo disso, reduzir
circuitos, nunca a logo.

### 1.3 Centro óptico

- Horizontal: centro da caixa do conjunto em **50 % da largura** exatos. O nome (centrado) é a âncora
  horizontal; não compensar o fato de o símbolo pesar 3,7 % para a direita.
- Vertical: centro da caixa do conjunto em **47 % da altura do palco** (desktop) e **46 %** (celular).
  O conjunto fica levemente acima do centro geométrico e deixa a faixa de baixo para o indicador.
- Exemplo 1440 × 900: caixa x 576–864, y 199–583 (palco 832). Exemplo 390 × 844: caixa x 75–316,
  y 192–514 (palco 768).

### 1.4 Margens de segurança

| Regra | Desktop | Celular |
|---|---|---|
| Topo do conjunto até o topo do palco | ≥ max(10 % do palco, 56 px) | ≥ max(10 % do palco, 48 px) |
| Base do conjunto até a zona do indicador | ≥ 24 px | ≥ 24 px |
| Lateral do conjunto até a borda da janela | ≥ 16 px + 12 % da largura | ≥ 16 px + `env(safe-area-inset-*)` |
| Logo e nome cortados | nunca, em nenhuma resolução | nunca |

### 1.5 Zonas de exclusão

| Zona | Forma | Desktop | Celular | O que é proibido dentro dela |
|---|---|---|---|---|
| **Halo da logo** | caixa do conjunto + margem `0,12 × alturaDoConjunto` (46 px em 1440; 39 px em 390) | — | — | dobras, pads, ramais, cruzamentos e trilhas de passagem. Só entra o **último segmento reto** de uma trilha alimentadora até o seu ponto de conexão. O halo **não é desenhado** |
| **Vão interno do U** | região entre as pernas, acima da cunha (u 0,39–0,62 · v 0,00–0,62 da caixa do conjunto) | — | — | qualquer trilha ou pulso, inclusive vindo de cima |
| **Corte diagonal verde** | o vão entre as duas peças verdes | — | — | qualquer trilha; o corte fica limpo, preto |
| **Respiro símbolo → nome** | faixa entre a base do U e o topo das letras | — | — | qualquer trilha |
| **Indicador de rolagem** | retângulo centrado na base do palco | 120 × 88 px | 96 × 72 px + `safe-area-inset-bottom` | trilhas, pads e pulsos |
| **Faixa sob o header** | primeiros `0,5 × P` px do palco (P = passo da grade, Seção 2) | 12 px | 8 px | dobras e pads (trilhas só atravessam retas) |
| **Faixa de saída inferior** | últimos 64 px (desktop) / 48 px (celular) do palco | — | — | pads e dobras; as trilhas recebem máscara de opacidade 0 → 1 de baixo para cima |

### 1.6 Ligação com o bloco de texto abaixo

- O palco e o texto dividem o mesmo preto (`#000`). Não há faixa, linha divisória nem degradê entre
  eles; a passagem é feita pela **faixa de saída inferior**: as trilhas da borda de baixo nascem do
  escuro (máscara 0 → 1 nos últimos 64/48 px) e sobem até o nome. Leitura pretendida: o conteúdo de
  baixo alimenta a marca.
- Distância do fim do palco ao eyebrow: **72 px no desktop** e **40 px no celular**.
- Nenhuma trilha ou pulso passa por trás do texto (legibilidade).
- Alinhamento recomendado do bloco de texto:
  - **Desktop (≥ 900 px): coluna centrada** no mesmo eixo da logo. H1 com `max-width: 20ch`,
    subtítulo `max-width: 60ch`, CTAs centrados, faixa de capacidades centrada com a linha superior
    na largura do container. Continua o eixo vertical do palco.
  - **Celular: manter alinhado à esquerda**, como hoje: o subtítulo tem 5–6 linhas e centralizado
    lê pior.
  - Copy, ordem, CTAs e analytics não mudam. Se o dono preferir manter a coluna à esquerda também
    no desktop, o palco continua igual; só se perde a continuidade do eixo.
- O H1 está no DOM desde o SSR e visível sem depender de JS; nenhuma animação de entrada pode
  escondê-lo.

### 1.7 Indicador de rolagem

Feito na mesma linguagem das trilhas (não é um ícone de mouse nem uma seta genérica):

```
      o        <- pad anel Ø 5 px (celular Ø 4)
      |
      |        <- trilha vertical 1 px, 40 px (celular 32 px), cor #07351F
      |           um pulso fino desce por ela
     \ /       <- terminal em "V": dois segmentos a 45°, 6 px cada, cor #0C5C33
```

- Posição: centro horizontal; base do "V" a **28 px** da base do palco (celular: 20 px +
  `safe-area-inset-bottom`).
- Pulso: comprimento 10 px, cabeça `#BEFFDB`, corpo `#00F574`; desce em **900 ms** (`sine.in`),
  descansa **1900 ms** (ciclo de 2,8 s).
- Aparece em **t = 3,6 s** (opacidade 0 → 1, 400 ms, `power1.out`). Some quando a rolagem passa de
  24 px (200 ms) e só volta quando a rolagem fica abaixo de 8 px.
- `aria-hidden="true"`, não recebe foco, não é clicável.
- **Texto: nenhum, por padrão.** Se o dono quiser uma palavra, ela é **[MICROCOPY A APROVAR]**
  (ex. neutro: "Role") e precisa ser registrada em `docs/CONTENT-TODO.md` antes de ir ao ar. Se
  aprovado: 12 px, caixa alta, `letter-spacing: 0.18em`, cor `--ds-color-text-secondary`, 12 px
  abaixo do "V".
- Reduced motion: aparece parado, sem pulso.

---

## 2. Gramática dos circuitos

### 2.1 Grade de construção

- **Passo P** (px) ligado ao tamanho da logo, para o circuito crescer junto com a marca:
  `P = clamp(14, 2 × round(alturaDoConjunto / (2 × d)), 28)`, com **d = 16 no desktop** e
  **d = 20 no celular/tablet**.

| Janela | P | Subgrade (P/2) |
|---|---|---|
| 1920 × 1080 | 28 | 14 |
| 1440 × 900 | **24** | 12 |
| 1366 × 768 | 20 | 10 |
| 1280 × 720 | 18 | 9 |
| 430 × 932 | 18 | 9 |
| 390 × 844 | **16** | 8 |
| 360 × 800 | 14 | 7 |

- Todo vértice de trilha encaixa na subgrade P/2. A grade **nunca é desenhada**.

### 2.2 Ângulos, dobras e segmentos

- Ângulos permitidos: **0°, 90° e 45°**. Nada de curvas livres, nada de outros ângulos. As
  diagonais da logo (26,6° e 33°) **não** viram ângulo de trilha.
- Junções: raio **0,25 × P** (6 px em 1440, 4 px em 390). É um arredondamento de quina, não uma curva.
- Dobras por trilha: **no máximo 3 no desktop e 2 no celular**.
- Segmento mínimo: **2 × P**; depois de uma dobra, mínimo **1,5 × P**.
- Toda trilha **entra perpendicular à sua borda** (ou a 45° nos cantos) e percorre pelo menos 3 × P
  antes da primeira dobra.

### 2.3 Espessura, cor e opacidade

| Elemento | Desktop | Celular | Cor | Opacidade |
|---|---|---|---|---|
| Trilha alimentadora (chega à logo) | 1,25 px | 1,0 px | `#07351F` | 0,55 durante a intro → **1,0** depois de ativada |
| Trilha secundária (não chega à logo) | 1,0 px | 0,75 px | `#07351F` | **0,60** |
| Ramal curto (stub) | 1,0 px | 0,75 px | `#07351F` | 0,45 |
| Trecho energizado (últimos 3 × P de cada alimentadora, depois da ativação) | 1,5 px | 1,25 px | `#0C5C33` | 1,0 |
| Rastro residual de pulso sobre a trilha | mesma espessura da trilha | | `#00D85A` | 0,25, decai com τ = 500 ms |

`#07351F` sobre preto dá contraste ≈ 1,5:1: discreto de propósito. Faixa segura da cor estrutural:
`#07351F` a `#0E4D2C`. Se sumir em monitores comuns na revisão, subir dentro dessa faixa, nunca a
opacidade dos pulsos.

### 2.4 Pads, terminais e pontos de conexão

- **Pad de via** (fim de trilha secundária, fim de ramal, junção de fusão): anel Ø **5 px** (celular
  Ø 4), traço 1 px na cor da trilha, miolo `#000` (lê como furo de placa). Nunca pad maciço verde.
- **Ponto de conexão na logo**: sem pad redondo. A trilha termina exatamente no contorno real; os
  últimos `0,5 × P` viram um "dedo de contato" de **2 px** de largura (celular 1,5 px) na cor
  `#0C5C33`. A logo é desenhada por cima, então a borda do bisel cobre a ponta (efeito de "encaixe").
- **Ramais (stubs)**: 25–35 % das trilhas têm um ramal de 1–2 × P a 45°, terminando em pad. Ramal
  nunca aponta para a logo.
- **Fusões**: uma trilha secundária pode se fundir a uma alimentadora a 45°, no máximo **1 fusão por
  alimentadora**, sempre a ≥ 4 × P do halo, marcada com pad de via.

### 2.5 Pontos de conexão (portas) na logo — *relaxado em 26/11 (faixas de porta)*

Coordenadas normalizadas na caixa do conjunto (u da esquerda para a direita, v de cima para baixo),
medidas no PNG. A implementação encaixa cada porta no ponto mais próximo do contorno reconstruído
(tolerância ± 0,01) e projeta 3D → tela a cada resize.

| Porta | u | v | Onde fica | Aproximação final |
|---|---|---|---|---|
| `L-top` | 0,136 | 0,200 | quina superior esquerda da perna branca | horizontal, pela esquerda |
| `L-slope` | 0,263 | 0,242 | meio do topo inclinado da perna branca | vertical, por cima |
| `L-edge34` | 0,131 | 0,340 | lateral externa esquerda | horizontal, pela esquerda |
| `L-edge52` | 0,131 | 0,523 | lateral externa esquerda | horizontal, pela esquerda |
| `L-curve` | 0,222 | 0,731 | curva inferior esquerda do U | horizontal, pela esquerda |
| `R-apex` | 0,940 | 0,001 | ápice da peça verde superior | horizontal, pela direita |
| `R-slope` | 0,786 | 0,073 | topo chanfrado da peça verde superior | vertical, por cima |
| `R-edge156` | 0,943 | 0,156 | lateral direita, peça verde superior | horizontal, pela direita |
| `R-edge364` | 0,943 | 0,364 | lateral direita, peça verde inferior (logo abaixo do corte) | horizontal, pela direita |
| `R-edge548` | 0,943 | 0,548 | lateral direita, peça verde inferior | horizontal, pela direita |
| `R-curve` | 0,892 | 0,688 | curva inferior direita do U | horizontal, pela direita |
| `N-left` | 0,000 | 0,949 | ponta esquerda do "U" de UPGRADE | horizontal, pela esquerda |
| `N-right` | 1,000 | 0,949 | ponta direita do "E" final | horizontal, pela direita |
| `N-bot1` | 0,181 | 1,000 | base do "P" | vertical, por baixo |
| `N-bot2` | 0,819 | 1,000 | base do "D" | vertical, por baixo |

Direção de aproximação: sempre H, V ou 45° (a mais próxima da normal do contorno). Nenhuma porta no
vão do U, no corte verde, na cunha ou no respiro entre símbolo e nome.

### 2.6 Como as trilhas chegam sem desenhar uma "moldura invisível"

1. Só alimentadoras entram no halo, e só com o último segmento reto.
2. A **última dobra** de cada alimentadora fica a uma distância do contorno sorteada entre
   **1 × halo e 1 × halo + 3 × P**. Como o contorno é irregular (topos inclinados, ápice alto, nome
   largo), as dobras não se alinham num retângulo.
3. Trilhas secundárias terminam a distâncias da logo distribuídas uniformemente entre **1 × P e
   8 × P além do halo**; em qualquer setor de 30° em volta do centro da logo, no máximo **2**
   terminais secundários a distâncias iguais (± 1 × P).
4. Validação na revisão: traçar o envoltório convexo de todas as últimas dobras + terminais próximos.
   Se ele lembrar um retângulo ou elipse com folga constante, o gerador precisa de outra semente.

### 2.7 Famílias por borda — *relaxado em 26/11 (meta 2×)*

| Janela | Esquerda | Direita | Topo | Base | Cantos | Total | Alimentadoras |
|---|---|---|---|---|---|---|---|
| 1920 × 1080 / 900 | 8 | 8 | 5 | 5 | 4 | 30 | 15 |
| 1440 × 900 | **7** | **7** | **4** | **4** | **4** | **26** | **15** |
| 1366 × 768 / 1280 × 720 | 6 | 6 | 3 | 3 | 4 | 22 | 15 |
| Tablet em pé (768–899) | 3 | 3 | 5 | 4 | 2 | 17 | 11 |
| 390–430 em pé | **2** | **2** | **5** | **4** | 0 | **13** | **9** |
| 360–375 em pé | 2 | 2 | 4 | 3 | 0 | 11 | 9 |
| Tela baixa em paisagem | 4 | 4 | 1 | 1 | 0 | 10 | 8 |

(+ ramais, que não contam como trilhas.) Desktop: as laterais dominam; celular: topo e base dominam.

Distribuição das alimentadoras em 1440 × 900:
- Esquerda (4): `L-top`, `L-edge34`, `L-edge52`, `L-curve` (as três do meio formam um barramento).
- Direita (4): `R-edge156`, `R-edge364`, `R-edge548` (barramento), `R-curve`.
- Topo (2): `L-slope`, `R-slope`.
- Base (2): `N-bot1`, `N-bot2`.
- Cantos (3): superior direito → `R-apex`; inferior esquerdo → `N-left`; inferior direito → `N-right`.
  O canto superior esquerdo é secundário.

Celular 390: topo → `L-slope`, `R-slope`, `R-apex`; esquerda → `L-edge34`, `L-curve`; direita →
`R-edge364`, `R-curve`; base → `N-bot1`, `N-bot2`.

### 2.8 Barramentos e corredores

- Alimentadoras da mesma borda que vão a portas vizinhas andam juntas em **barramentos de 2–3 linhas
  paralelas a P/2 de distância**, por pelo menos 6 × P, e se abrem em leque (dobras a 45°) só nos
  últimos 3–6 × P antes do halo.
- Corredores: faixas horizontais (desktop) ou verticais (celular) de 3–5 × P de largura na altura das
  portas. Fora dos corredores, só trilhas secundárias curtas.
- Folga mínima entre trilhas que não são do mesmo barramento: **1 × P**.

### 2.9 Densidade e espaço negativo

Ocupação máxima (fração das células da grade com trilha):

| Região | Ocupação máx. |
|---|---|
| Anel interno (do halo até 2 × halo) | 18 % |
| Anel médio | 12 % |
| Periferia | 6 % |
| Zonas de silêncio | 0–2 % (só travessia reta, sem dobra nem pad) |

Zonas de silêncio (elipses, coordenadas normalizadas no palco: centro x, centro y, raio x, raio y):

- Desktop: topo central acima do ápice (0,50; 0,08; 0,05; 0,08) · esquerda média (0,09; 0,55; 0,09;
  0,07) · direita média (0,92; 0,48; 0,08; 0,12) · base esquerda (0,29; 0,87; 0,06; 0,10) · base
  direita (0,72; 0,88; 0,07; 0,09). Note a assimetria proposital entre esquerda (mais baixa) e
  direita (mais alta e maior): espelhar as duas é um dos riscos (Seção 9).
- Celular: direita alta (0,88; 0,26; 0,10; 0,07) · esquerda baixa (0,10; 0,79; 0,09; 0,06).

### 2.10 Cruzamentos

- Mesma família: **zero**.
- Entre famílias: **no máximo 2 no desktop, zero no celular**, sempre H × V a 90° (nunca envolvendo
  diagonal), a ≥ 3 × P de qualquer dobra ou pad. No cruzamento, a trilha de hierarquia menor cai para
  50 % de opacidade num trecho de 1 × P.
- Os dois esquemas abaixo têm zero cruzamentos.

### 2.11 Esquemas

Gerados a partir da silhueta real do PNG e dos traçados de exemplo. Legenda: `#` perna branca ·
`%` peças verdes · `:` cunha petróleo · `=` nome · `*` ponto de conexão · `o` pad de via ·
`- | / \` trilhas · `` ` `` zona de silêncio · `v` indicador de rolagem. O halo não aparece (não é
desenhado). Os caracteres têm proporção 1:2, então as diagonais de 45° aparecem como degraus.

**1440 × 900** (palco 1440 × 832; 1 caractere = 12 px de largura, 1 linha = 24 px):

```
+------------------------------------------------------------------------------------------------------------------------+
|                         |                   |           `  `            |                |               ///           |
|                         |                   |          `  `  `          |                |             ///             |
|                         |                   |         `  `  `  `        |                |           ///               |
|                         |                   |        `  `  `  `       //|                o         ///                 |
|                         o                   |\         `  `  `      //                           ///                   |
|                                               \\                  //                           ///     o---------------|
|-------------------------------                  \\               /                           ///                       |
|                               \\                  \\             |                         ///                         |
|                                 \\                  \\           |   *--------------------//                           |
|--------------o                    \\                 |           *%%%%                                                 |
|                                     \\               |         %%%%%%*-------------------------------------------------|
|                                       \\----------*  |        %%%%%%%%                      //-------------------------|
|                                                   ###*#       %%%%%%                      /// ///                      |
|---------------------------------------------------*#####      %%    %%                  /// ///        `  `  `  `  `   |
|---------------------------------\                 ######         %%%%*------------------/ ///         `  `  `  `  `  ` |
|                          \\\    \\\               ######      %%%%%%%%                  ///          `  `  `  `  `  `  |
|                            \\\    \\--------------*#####      %%%%%%%%                ///           `  `  `  `  `  `  `|
|    `  `  `  `  `             \\\                  ######      %%%%%%%*----------------/               `  `  `  `  `  ` |
|`  `  `  `  `  `  `             \\\                 ######:::::%%%%%%%                                `  `  `  `  `  `  |
|  `  `  `  `  `  `  `             \\\                #####::::%%%%%%%*--------\\                        `  `  `  `  `   |
|    `  `  `  `  `  `                \----------------*######%%%%%%%             \\                           `  `       |
|                          ///-----o                                               \-------------------------------------|
|--------------------------                                                                                              |
|                          //--------------------* = ==== = ===  = = ===*--------------------\\                          |
|                        ///                         *              *                         \\\                        |
|                      ///                           |              |                           \\\   o------------------|
|-----------------o  ///                            //              \\                            \\\                    |
|                  ///         `  `  `            //                  \\             `  `           \\\ o\               |
|                ///          `  `  `  `        //                      \\       `  `  `  `  `        \\\\\\             |
|              ///           `  `  `  `  `    //                          \\    `  `  `  `  `           \\\--------------|
|            ///               `  `  `  `     |                             |  `  `  `  `  `  `           \\\            |
|          ///            o   `  `  `  `      |                             |    `  `  `  `  `     o        \\\          |
|        ///              |     `  `  `       |              |              |      `  `  `  `      |          \\\        |
|      ///                |       `  `        |              v              |        `  `          |            \\\      |
+------------------------------------------------------------------------------------------------------------------------+
```

**390 × 844** (palco 390 × 768; 1 caractere = 8 px, 1 linha = 16 px):

```
+------------------------------------------------+
|     |         |            |              |   ||
|     |         |            |              |   ||
|     |         |            |              |   ||
|     |\        |            o              | //||
|       \\      o                         //|/   |
|         \\                            ////     |
|           \\                        ////       |
|             \\                    ////         |
|               \\                //  |          |
|                 \               /   |    `     |
|                 |               |   |   `  `   |
|                 |               |   |  `  `  ` |
|                 |               |  %* `  `  `  |
|                 |               *%%%%`  `  `  `|
|                 |            %%%%%%%%  `  `  ` |
|                 |          %%%%%%%%%%    `     |
|             ### *          %%%%%%%%%%          |
|             #######        %%%%%%              |
|-------------*#######       %%%     %%          |
|             ########            %%%%*----------|
|             ########        %%%%%%%%%          |
|             ########       %%%%%%%%%%          |
|             ########       %%%%%%%%%%          |
|             ########       %%%%%%%%%%          |
|              #######:::  ::%%%%%%%%%           |
|              ########:::::%%%%%%%%%*-----------|
|----------------*######:::%%%%%%%%%             |
|                  #######%%%%%%%%               |
|                        ###                     |
|                                                |
|         =  = ======== ==== ==  === ===         |
|         =  = === =  = === ==== =  ==           |
|              *                   *             |
|              |                   |             |
|              |                   |             |
|    `        //                   \\            |
|   `  `    //                      \\\          |
|  `  `  `//                          \\\        |
| `  `  //                              \\\      |
|   ` //                                  \\\    |
|     |                                     |    |
|     |                                     |    |
|     |                                     |    |
|   o |                                     |  o |
|   | |                  |                  |  | |
|   | |                  |                  |  | |
|   | |                  v                  |  | |
+------------------------------------------------+
```

Os traçados são um exemplo válido da gramática, não um desenho para copiar: o gerador com semente
produz variações respeitando as regras 2.1–2.10. As coordenadas dos traçados de exemplo estão no
Apêndice A e servem de caso de teste para o validador do gerador (zero cruzamentos, nenhuma dobra no
halo, nenhuma trilha nas zonas de exclusão).

---

## 3. Energia (pulsos no Canvas 2D)

Paleta de efeitos: corpo `#00D85A`, núcleo `#00F574`, cabeça `#BEFFDB`, branco de pico `#FFFFFF`
(só no ponto de dados). Composição aditiva (`globalCompositeOperation = "lighter"`), brilho por
sprites pré-renderizados (sem `shadowBlur`).

### 3.1 Tipos

| Tipo | Hierarquia | Comprimento (desk / cel) | Velocidade px/s (desk / cel) | Cabeça | Corpo | Rastro | Glow da cabeça |
|---|---|---|---|---|---|---|---|
| **Onda de ativação** | 1 (rara) | a frente tem 6 px; acende a trilha inteira | 900 / 640 | `#BEFFDB` α 0,9 | a trilha passa a `#0C5C33` α 1 | volta à cor base com τ = 1400 ms | sem sprite |
| **Ponto de dados** | 2 | 10 / 8 | 560 / 420; para **90 ms** em cada pad de via | núcleo `#FFFFFF` 2 px | `#BEFFDB` α 0,8 | 24 / 16 px, `#00F574` α 0,4 → 0 | sprite Ø 28 / 20 px, α 0,45 |
| **Prolongado** | 3 | 140 / 90 | 260 / 200 | `#00F574` α 0,9 | `#00D85A` α 0,55 | 160 / 100 px, α 0,20 → 0 | sprite Ø 16 / 12 px, α 0,30 |
| **Fino** | 4 (o mais comum) | 36 / 24 | 420 / 300 | `#BEFFDB` α 1,0 | `#00F574` → `#00D85A`, α 0,85 | 90 / 60 px, `#00D85A` α 0,30 → 0 | sprite Ø 20 / 16 px, α 0,40 |
| **Secundário** | 5 (ambiente) | 28 / 20 | 180 / 140 | nenhuma | `#00D85A` α 0,35 | 40 / 28 px | nenhum |

- Largura do corpo: 1,5 px no desktop, 1,25 px no celular (sempre por cima da trilha).
- Fino, prolongado e ponto de dados andam nas alimentadoras; secundário só nas trilhas secundárias.
- Nos últimos 2 × P antes da porta, o sprite da cabeça encolhe para 70 % (a chegada é da logo, não
  do pulso). A cabeça passa por baixo da borda da logo; não pode "pular" por cima dela.
- Pulsos andam a velocidade constante (movimento linear); nenhuma tween GSAP por pulso.

### 3.2 Emissão e limites — *relaxado em 26/11 (relógio por trilha, sem ondas)*

| Parâmetro | 1920 | 1440 | Notebook | Tablet | Celular 390–430 | Celular 360 | Qualidade reduzida |
|---|---|---|---|---|---|---|---|
| Pulsos simultâneos (máx.) | 16 | **14** | 11 | 9 | **7** | 6 | 5 |
| Taxa média de emissão (por s) | 2,0 | **1,8** | 1,5 | 1,2 | **0,9** | 0,8 | 0,6 |

- Emissão em processo de Poisson (intervalos aleatórios), sorteio de tipo: fino 55 %, secundário
  25 %, prolongado 15 %, ponto de dados 5 % (no máximo 1 a cada 6 s).
- Mesma trilha: intervalo mínimo de **1,6 s** entre emissões.
- Mesma porta: intervalo mínimo de **700 ms** entre chegadas.
- Pulsos simultâneos por borda: no máximo 40 % do total (evita um lado "aceso" e outro morto).
- Pool fixo de objetos do tamanho do máximo; atingiu o máximo, não emite (nunca rouba um pulso em
  trânsito).

---

## 4. Logo 3D

### 4.1 Geometria

Unidade: **altura do símbolo = 1,0**.

| Parâmetro | Símbolo | Nome UPGRADE |
|---|---|---|
| Profundidade da extrusão | **0,08** (25 px a 1440) | **0,035** |
| Bisel: espessura / tamanho | 0,012 / 0,010 | 0,004 / 0,003 |
| Segmentos do bisel | 3 (desktop) / 2 (celular) | 2 / 1 |
| Curvas (segmentos por arco) | 48 | 12 |

O bisel é o que mostra o 3D; as laterais aparecem só como 2–3 px de parede.

### 4.2 Pose e câmera

- **Pose fixa** durante toda a experiência: `rotation.x = +4°` (topos inclinados e chanfros pegam luz),
  `rotation.y = −6°` (aparece a parede externa direita da perna verde), `rotation.z = 0`.
- Limites: |rotação X| ≤ **6°**, |rotação Y| ≤ **8°**, rotação Z sempre 0. **A logo não se move**:
  nada de girar, flutuar, oscilar ou seguir o mouse. Toda a "vida" vem da luz e da emissão.
- Câmera: **perspectiva, FOV vertical 18°** (quase ortográfica: profundidade sutil no bisel, sem
  distorção). Distância calculada para que a altura projetada do conjunto seja exatamente
  `alturaDoConjunto` px. `near` 0,1, `far` 50.

### 4.3 Materiais por região

Cores são as do PNG (Seção 0), aplicadas como degradê vertical na face frontal (cores de vértice ou
mapa de gradiente em UV y). Valores do estado **energizado**:

| Região | Cor base | metalness | roughness | clearcoat | emissive (cor × intensidade) |
|---|---|---|---|---|---|
| Face da perna branca | `#F7F8F9` → `#D6DADD` → `#BAC3CA` | 0,35 | 0,32 | 0,40 (rough 0,25) | branco × **0,06** |
| Face das peças verdes | `#00F284` → `#00C345` → `#008D22` | 0,15 | 0,38 | 0,30 | a própria cor do degradê × **0,35** |
| Cunha petróleo | `#003C48` | 0,20 | 0,50 | 0 | **0 sempre** (nunca acende) |
| Paredes/bisel da perna branca | `#5E666D` | 0,50 | 0,40 | 0 | 0 |
| Paredes/bisel verdes | `#0A5A2A` | 0,20 | 0,45 | 0 | `#00D85A` × 0,08 |
| Face do nome | `#F8F8F8` → `#E8E8EE` | 0,30 | 0,35 | 0,20 | branco × 0,08 |
| Paredes do nome | `#4A5056` | 0,40 | 0,40 | 0 | 0 |

Critério de fidelidade (medível): no estado energizado, amostrar 3 pontos por região na captura e
comparar com o PNG; **ΔE2000 ≤ 6**. Especular estourando para `#FFFFFF` é aceito em no máximo 3 %
da área da perna branca.

### 4.4 Iluminação (posições na unidade da altura do símbolo; logo na origem)

| Luz | Tipo | Posição | Cor | Intensidade (energizado) |
|---|---|---|---|---|
| Key | direcional | (−1,2; 1,6; 2,4) | `#F4F7FA` | 2,2 |
| Rim verde (borda) | direcional | (1,8; 1,4; −1,5) | `#BEFFDB` | 1,4 |
| Rim frio | direcional | (−1,8; 0,6; −1,2) | `#E6EEF2` | 0,8 |
| Fill | direcional | (0,8; −0,6; 2,0) | `#9FB3BF` | 0,35 |
| Ambiente | hemisférica | — | céu `#1A2A30`, chão `#000000` | 0,25 |
| Reflexos | `RoomEnvironment` via PMREM | — | — | `envMapIntensity` 0,35 |

Em operação, a key "respira" de lugar: x oscila ± 0,15 num seno de 17 s. Os reflexos andam devagar
sobre o bisel sem a logo se mover.

### 4.5 Tone mapping e exposição

- `NeutralToneMapping` (Khronos PBR Neutral, disponível no three 0.169): preserva o matiz das cores de
  marca. Não usar ACES (puxa o verde para amarelo e acinzenta o branco).
- `toneMappingExposure` **1,0** no estado energizado; saída sRGB.

### 4.6 Bloom

- **Seletivo por camada**: só florescem as **faixas de contorno energizado** e os **pontos quentes das
  portas**. Nunca florescem: faces frontais (branco, verde, nome), cunha, paredes, trilhas, fundo.
- Valores: força **0,45**, raio **0,35**, limiar **0,20** dentro da camada (a base de contorno 0,18
  fica abaixo e não floresce, só o que viaja). Resolução do passe: metade da tela.
- Celular (nível equilibrado): bloom **desligado**; o contorno compensa com faixa de 2 px de borda suave.

### 4.7 Estados

Cor da face frontal = `mix(#0B0F14, corOficial, k)`.

| Parâmetro | Apagado | Alimentação (fim) | Energizado |
|---|---|---|---|
| Exposição | 0,55 | 0,80 | 1,00 |
| Key | 0,6 | 1,2 | 2,2 |
| Rim verde / rim frio | 0,9 / 0,5 | 1,2 / 0,7 | 1,4 / 0,8 |
| Fill / ambiente | 0,05 / 0,08 | 0,20 / 0,15 | 0,35 / 0,25 |
| `envMapIntensity` | 0,05 | 0,20 | 0,35 |
| k perna branca | 0,10 | 0,55 | 1,00 |
| k peças verdes | 0,08 | 0,50 | 1,00 |
| k nome | 0,06 | 0,25 | 1,00 |
| Emissive verde / branco | 0 / 0 | 0,12 / 0,02 | 0,35 / 0,06 |
| Contorno base | 0 | 0,10 | 0,18 |
| Força do bloom | 0 | 0,35 | 0,45 |

Apagado = silhueta lida só pelo rim nas bordas; a face frontal fica com no máximo 8 % da luminância
do estado energizado (nome: 6 %). Nunca uma tela preta: a forma da marca é reconhecível desde o
1º quadro.

---

## 5. Contornos energizados

Faixas finas sobre o contorno real da face frontal (contornos extraídos dos paths), na crista do
bisel: **1,5 px** desktop / **1,25 px** celular, deslocadas 0,5 px para dentro, desenhadas no WebGL
(oclusão correta). Intensidade varia ao longo do comprimento do contorno.

| Parâmetro | Desktop | Celular |
|---|---|---|
| Velocidade da luz no contorno | 320 px/s | 240 px/s |
| Comprimento do pulso | 12 % do perímetro da região, entre 40 e 110 px | entre 30 e 80 px |
| Pico de intensidade (HDR) | 2,2 | 1,6 (sem bloom) |
| Dissipação do rastro | exponencial, τ = 380 ms | τ = 380 ms |
| Percurso por chegada | da porta para os **dois lados**, até 45 % do perímetro cada, depois some em 250 ms | igual |
| Base permanente (após ativado) | 0,18 (não floresce) | 0,18 |

Cores: nas peças verdes, cabeça `#BEFFDB`, cauda `#00F574` → `#00D85A`. Na **perna branca, a luz é
quase branca** (cabeça `#E9FFF2`, cauda `#BEFFDB` α 0,6): contorno verde saturado em volta da perna
branca trairia a marca. No nome: sem pulsos viajando pelas letras (ficaria ruidoso); o nome recebe
uma **varredura** (faixa de luz de 0,6 × largura de uma letra, da esquerda para a direita, 650 ms,
`power2.out`, 60 ms de atraso entre letras).

Sequência entre regiões:
1. Perna branca (inclui a curva inferior esquerda até a cunha).
2. Peça verde inferior (inclui a curva inferior direita).
3. Peça verde superior. Quando a luz da peça inferior chega à borda do corte, **120 ms depois** nasce
   um pulso na borda do corte da peça superior (a energia "salta" o corte, sem arco visível).
4. Nome (varredura). A cunha **nunca** acende.

Reação à chegada de um pulso numa porta:
- Ponto quente na porta: Ø 6 px de núcleo + 22 px de glow (celular 5 + 16), pico 1,0 (HDR 1,8),
  subida **60 ms** (`power2.out`), queda **650 ms** (`expo.out`).
- Emissive da região: + 0,06 (branca) / + 0,10 (verde), subida 120 ms, queda **900 ms** (`sine.out`).
  Soma de reações acumuladas limitada a **+ 0,15** acima da base.
- No máximo uma reação por região a cada 500 ms.
- Pontos quentes permanentes nas portas alimentadas: 0,30 ± 0,08, respirando com período sorteado
  entre 3,1 e 4,7 s por porta (fases diferentes; nada pisca junto).

Limite contra "neon uniforme":
- Em operação, no máximo **22 %** do comprimento total de contorno aceso acima da base, e no máximo
  **2 regiões** com pulso viajando ao mesmo tempo.
- No pico da ativação, até **60 %** por no máximo **400 ms**.
- Nunca o contorno inteiro aceso por igual; nunca luz girando em volta da logo.

---

## 6. Storyboard

t = 0 é o 1º quadro em que a experiência está pronta e o palco visível. Timeline mestra GSAP
`heroCore.intro` com rótulos `dormant`, `transmit`, `converge`, `activate`, `operate`; sub-timelines
`intro.traces`, `intro.logo`, `intro.contour`, `intro.name`. Pulsos não são tweens: a timeline só
agenda emissões (o horário de lançamento é calculado de trás para a frente a partir da chegada
desejada, então funciona igual em qualquer resolução). O relógio continua se o usuário rolar durante a
intro.

| Fase | Janela | O que acontece | Easing |
|---|---|---|---|
| **1 · Dormência** | 0,00–0,50 s | Rim sobe de 0 ao valor "apagado" (0,00–0,45 s). Logo = silhueta. Nenhuma trilha ainda | `sine.inOut` |
| | 0,30–0,50 s | Pontas das trilhas surgem nas bordas (primeiros 2 × P de cada alimentadora) | `power1.out` |
| **2 · Primeira transmissão** | 0,40–1,60 s | Alimentadoras se desenham das bordas para a logo (dashoffset), 1100 px/s desktop / 800 px/s celular, cada uma entre 0,45 e 1,0 s, ordem pela distância da porta, 35 ms entre elas. Opacidade 0,55 | `power2.out` por trilha |
| | 0,70–1,90 s | Secundárias se desenham a 60 % e sobem para 100 % | `power2.inOut` |
| | lançados para chegar em 1,55 / 1,80 / 2,05 s | 3 pulsos finos a 1,4 × a velocidade normal, rumo a `L-edge52`, `R-edge364`, `R-apex` (celular: `L-edge34`, `R-edge364`, `R-apex`) | linear |
| **3 · Convergência** | 1,50–2,60 s | Chegadas: 1,55 s perna branca → 1,80 s verde inferior → 2,05 s verde superior (salto do corte em 2,17 s). Cada uma dispara a reação da Seção 5 | ver Seção 5 |
| | 1,50–2,50 s | Reflexos: `envMapIntensity` 0,05 → 0,20; contorno base 0 → 0,10 | `sine.inOut` / `power1.out` |
| | 2,00 s | Começam os pulsos secundários e o 1º prolongado | — |
| **4 · Ativação completa** | 2,40 s | Onda de ativação lançada em todas as alimentadoras, chegando por lado: esquerda 2,70 · topo 2,76 · direita 2,82 · base 2,88 s | linear |
| | 2,60–3,40 s | Exposição 0,70 → 1,00; key 1,2 → 2,2; reflexos 0,20 → 0,35 | `power2.out` |
| | 2,70–3,30 s | Perna branca k → 1,0 | `expo.out` |
| | 2,76–3,40 s | Peças verdes k → 1,0; emissive verde → 0,35 | `expo.out` |
| | 2,85 s | **Pico**: contorno aceso 60 %, intensidade 2,0; bloom 0,45 → 0,60 → 0,45 (até 3,40 s). Cai para a base 0,18 até 3,50 s. Fundo não muda; nada de flash de tela | `sine.out` |
| | 2,70–3,30 s | Alimentadoras: opacidade 0,55 → 1,0; últimos 3 × P viram trecho energizado | `power2.out` |
| | 3,00–3,50 s | Nome: varredura da esquerda para a direita; k do nome 0,06 → 1,0 | `power2.out`, 60 ms entre letras |
| **5 · Operação** | a partir de 3,40 s | Taxa de emissão sobe de 0,4 × para 1,0 × do valor normal até 5,40 s | `sine.inOut` |
| | 3,60 s | Indicador de rolagem aparece | `power1.out` |

As fases se sobrepõem 100–250 ms de propósito; nenhuma fase "espera" a outra terminar.

### 6.1 Operação permanente — *relaxado em 26/11 (sem ondas/rajadas)*

- **Respiração global** da energia: `E(t) = 0,96 + 0,025·sen(2πt/7,3) + 0,015·sen(2πt/11,9 + 1,3)`,
  entre 0,92 e 1,0. Os períodos não têm múltiplo comum curto: não há loop perceptível. A energia nunca
  descarrega nem volta ao estado apagado.
- **Pulsos**: emissão de Poisson da Seção 3.2.
- **Onda de ativação** numa família (barramento) sorteada a cada **9–15 s**; nunca o mesmo lado duas
  vezes seguidas.
- **Ponto de dados**: rajada de 1–2 em lados diferentes a cada **20–35 s**.
- **Varredura do nome**: disparada por chegada em `N-*` com 30 % de chance, no máximo 1 a cada **20 s**.
- **Renovação de trilhas**: a cada **18–30 s**, uma trilha **secundária** inativa (nenhum pulso em
  trânsito e nenhum agendado nos próximos 400 ms) recolhe da ponta interna para a borda (600 ms,
  `power1.in`) e uma nova, gerada no mesmo espaço com semente derivada, se desenha (900 ms,
  `power2.out`). Uma renovação por vez; no máximo 15 % das secundárias por minuto. **Alimentadoras
  nunca são renovadas** (estão presas às portas). A nova trilha cumpre todas as regras da Seção 2.

---

## 7. Variantes: como cada uma deve parecer

### 7.1 `prefers-reduced-motion`

- Quadro único, já energizado: logo no estado energizado (sem bloom variando), todas as trilhas
  desenhadas, alimentadoras a opacidade 1 com o trecho energizado, pontos quentes das portas fixos em
  0,30, contorno na base 0,18.
- Nenhum pulso, nenhuma onda, nenhuma respiração, nenhuma luz andando. Só um fade de 0 → 1 em
  200 ms, opcional.
- Indicador de rolagem visível e parado.
- Deve parecer uma **foto do estado operacional**, não uma versão "desligada".

### 7.2 Sem WebGL (fallback)

- Mesmo palco, mesmas trilhas e pulsos (são SVG + Canvas 2D), mesma timeline.
- Logo = **SVG da reconstrução vetorial**, chapada com os degradês do PNG (perna branca `#F7F8F9` →
  `#D6DADD` → `#BAC3CA`; verde `#00F284` → `#00C345` → `#008D22`; cunha `#003C48`; nome `#F8F8F8` →
  `#E8E8EE`).
- Bisel imitado: linha interna de 1 px `rgba(255,255,255,0.22)` nas bordas de cima/esquerda e
  `rgba(0,0,0,0.35)` nas de baixo/direita.
- Estados via `filter: brightness()`: apagado 0,10 → energizado 1,0, seguindo os mesmos k da 4.7.
- Contorno energizado no Canvas 2D sobre os mesmos paths, com sprite de glow no lugar do bloom.
- Sem JS (ou JS atrasado): o SVG renderizado no SSR começa no estado apagado e uma animação **CSS**
  o leva ao energizado em 1 s a partir de 3,6 s; quando o JS monta, ele assume o controle. Assim
  nunca fica uma logo escura para sempre.
- Deve parecer **a mesma peça com luz de estúdio chapada**. Nunca uma tela preta, nunca uma imagem
  rasterizada.

### 7.3 Qualidade reduzida (aparelho fraco)

- DPR máximo 1,0 (equilibrado 1,5; alto 2,0). Celular começa em "equilibrado".
- Trilhas: 70 % do total (saem primeiro as secundárias; alimentadoras ficam).
- Pulsos: máximo 5, sem secundários; prolongado sem rastro.
- Bloom desligado; contorno com pico HDR 1,4, lido como linha clara e nítida.
- Bisel com 1 segmento; sem `RoomEnvironment` (compensar com ambiente 0,35 e fill 0,5).
- Renovação de trilhas desligada.
- Deve parecer **a mesma composição, mais econômica**: mesma logo nítida, menos linhas, brilho seco
  em vez de difuso. Nunca uma logo mais apagada que no nível alto.
- Troca de nível: só para baixo, depois de 3 janelas seguidas de 2 s com tempo médio de quadro
  > 22 ms. Uma vez reduzido, não volta a subir na mesma visita (sem oscilar).

---

## 8. Parâmetros iniciais (base do arquivo de configuração)

| Nome | Desktop (1440) | Celular (390) | Faixa segura |
|---|---|---|---|
| `stage.heightCss` | `clamp(520px, 100svh - var(--site-header-h), 1120px)` | igual | min 480–560 |
| `stage.shortLandscapeMinHeight` | — | 300 px | 280–340 |
| `stage.background` | `#000000` | `#000000` | fixo |
| `stage.bottomFadePx` | 64 | 48 | 40–96 |
| `stage.textOffsetPx` | 72 | 40 | 48–96 / 32–56 |
| `lockup.aspect` | 0,748 | 0,748 | fixo (PNG) |
| `lockup.heightFactor` (kH) | 0,46 | 0,42 | 0,40–0,52 / 0,36–0,46 |
| `lockup.widthFactor` (kW) | 0,36 | 0,62 | 0,30–0,40 / 0,56–0,68 |
| `lockup.minHeightPx` | 260 | 220 | — |
| `lockup.maxHeightPx` | 540 | 420 | 480–600 / 380–460 |
| `lockup.centerY` (fração do palco) | 0,47 | 0,46 | 0,44–0,50 |
| `lockup.minNameCapPx` | 22 | 22 | ≥ 20 |
| `halo.marginFactor` (× altura do conjunto) | 0,12 | 0,12 | 0,09–0,16 |
| `indicator.zone` (L × A) | 120 × 88 | 96 × 72 | — |
| `indicator.lineLengthPx` | 40 | 32 | 28–48 |
| `indicator.pulseMs` / `restMs` | 900 / 1900 | 900 / 1900 | 700–1200 / 1500–2600 |
| `indicator.showAtS` | 3,6 | 3,6 | 3,2–4,2 |
| `grid.pitchDivisor` (d) | 16 | 20 | 14–18 / 18–24 |
| `grid.pitchClampPx` | 14–28 | 14–28 | fixo |
| `trace.bendRadius` (× P) | 0,25 | 0,25 | 0,15–0,35 |
| `trace.maxBends` | 3 | 2 | 2–4 / 1–2 |
| `trace.minSegment` (× P) | 2 | 2 | 1,5–3 |
| `trace.widthFeederPx` | 1,25 | 1,0 | 1,0–1,5 / 0,75–1,25 |
| `trace.widthSecondaryPx` | 1,0 | 0,75 | 0,75–1,25 / 0,5–1,0 |
| `trace.widthLitPx` | 1,5 | 1,25 | 1,25–2,0 / 1,0–1,5 |
| `trace.colorBase` | `#07351F` | `#07351F` | `#07351F`–`#0E4D2C` |
| `trace.colorLit` | `#0C5C33` | `#0C5C33` | `#0A4E2B`–`#127A43` |
| `trace.alphaFeederDormant` / `Active` | 0,55 / 1,0 | 0,55 / 1,0 | 0,4–0,7 / 0,85–1 |
| `trace.alphaSecondary` / `Stub` | 0,60 / 0,45 | 0,60 / 0,45 | 0,45–0,75 / 0,3–0,6 |
| `trace.litTailLength` (× P) | 3 | 3 | 2–4 |
| `trace.residualAlpha` / `TauMs` | 0,25 / 500 | 0,25 / 500 | 0,15–0,35 / 300–800 |
| `pad.diameterPx` | 5 | 4 | 4–6 / 3–5 |
| `port.contactWidthPx` | 2 | 1,5 | 1,5–2,5 |
| `layout.stubRatio` | 0,30 | 0,25 | 0,2–0,35 |
| `layout.maxMergesPerFeeder` | 1 | 1 | 0–1 |
| `layout.maxCrossings` | 2 | 0 | 0–2 / 0 |
| `layout.lastBendExtra` (× P além do halo) | 0–3 | 0–3 | 0–4 |
| `layout.counts` (E/D/T/B/cantos) | 7/7/4/4/4 | 2/2/5/4/0 | ver tabela 2.7 |
| `layout.feeders` | 15 | 9 | 13–15 / 7–9 |
| `layout.seed` | `"upgrade-core-v1"` | igual | — |
| `pulse.maxConcurrent` | 14 | 7 | 10–16 / 5–8 |
| `pulse.emissionRatePerS` | 1,8 | 0,9 | 1,2–2,2 / 0,6–1,2 |
| `pulse.mix` (fino/sec/prol/dados) | 0,55/0,25/0,15/0,05 | igual | dados ≤ 0,08 |
| `pulse.trailCooldownS` | 1,6 | 1,6 | 1,2–2,5 |
| `pulse.portCooldownMs` | 700 | 700 | 500–1000 |
| `pulse.thin.lengthPx` / `speedPxS` | 36 / 420 | 24 / 300 | 24–48 / 340–520 |
| `pulse.long.lengthPx` / `speedPxS` | 140 / 260 | 90 / 200 | 100–180 / 200–320 |
| `pulse.data.lengthPx` / `speedPxS` / `holdMs` | 10 / 560 / 90 | 8 / 420 / 90 | 8–14 / 450–650 / 60–140 |
| `pulse.wave.speedPxS` / `decayTauMs` | 900 / 1400 | 640 / 1400 | 700–1100 / 1000–2000 |
| `pulse.secondary.lengthPx` / `speedPxS` / `alpha` | 28 / 180 / 0,35 | 20 / 140 / 0,35 | alpha 0,25–0,45 |
| `pulse.headGlowPx` (fino) | 20 | 16 | 14–26 |
| `pulse.headGlowAlpha` | 0,40 | 0,40 | 0,30–0,50 |
| `pulse.bodyWidthPx` | 1,5 | 1,25 | 1,25–2,0 |
| `pulse.approachShrink` | 0,70 nos últimos 2 × P | igual | 0,6–0,85 |
| `pulse.colors` (cabeça/núcleo/corpo) | `#BEFFDB` / `#00F574` / `#00D85A` | igual | fixo |
| `logo.extrudeDepth` / `nameExtrudeDepth` | 0,08 / 0,035 | igual | 0,06–0,11 / 0,025–0,045 |
| `logo.bevelThickness` / `bevelSize` | 0,012 / 0,010 | igual | 0,008–0,016 |
| `logo.bevelSegments` | 3 | 2 | 1–4 |
| `logo.rotationXDeg` / `rotationYDeg` | 4 / −6 | 4 / −6 | ≤ 6 / ≤ 8 (em módulo) |
| `camera.fovDeg` | 18 | 18 | 12–24 |
| `light.key` (pos / cor / int.) | (−1,2; 1,6; 2,4) / `#F4F7FA` / 2,2 | igual | int. 1,6–2,8 |
| `light.rimGreen` | (1,8; 1,4; −1,5) / `#BEFFDB` / 1,4 | igual | 1,0–1,8 |
| `light.rimCool` | (−1,8; 0,6; −1,2) / `#E6EEF2` / 0,8 | igual | 0,5–1,1 |
| `light.fill` | (0,8; −0,6; 2,0) / `#9FB3BF` / 0,35 | igual | 0,2–0,5 |
| `light.hemi` | `#1A2A30` / `#000000` / 0,25 | igual | 0,15–0,35 |
| `light.keyDrift` (amplitude / período) | 0,15 / 17 s | igual | 0–0,25 / 12–24 s |
| `render.toneMapping` / `exposure` | Neutral / 1,0 | igual | 0,9–1,1 |
| `render.envMapIntensity` | 0,35 | 0,35 | 0,2–0,5 |
| `bloom.enabled` | sim | não (equilibrado) | — |
| `bloom.strength` / `radius` / `threshold` | 0,45 / 0,35 / 0,20 | — | 0,3–0,6 / 0,2–0,5 / 0,19–0,3 |
| `material.*` | Seção 4.3 | igual | roughness ± 0,1 |
| `states.*` | Seção 4.7 | igual | — |
| `contour.widthPx` | 1,5 | 1,25 | 1,0–2,0 |
| `contour.speedPxS` | 320 | 240 | 240–420 / 180–300 |
| `contour.pulseLength` | 12 % do perímetro, 40–110 px | 30–80 px | 8–16 % |
| `contour.peakHdr` | 2,2 | 1,6 | 1,6–2,6 / 1,2–1,8 |
| `contour.decayTauMs` | 380 | 380 | 250–550 |
| `contour.base` | 0,18 | 0,18 | 0,12–0,19 (abaixo do limiar do bloom) |
| `contour.maxLitFraction` (operação / pico) | 0,22 / 0,60 | igual | ≤ 0,30 / ≤ 0,70 |
| `contour.cutJumpDelayMs` | 120 | 120 | 80–200 |
| `arrival.hotAttackMs` / `hotDecayMs` | 60 / 650 | igual | 40–100 / 450–900 |
| `arrival.regionBump` (branca / verde) | 0,06 / 0,10 | igual | ≤ 0,10 / ≤ 0,14 |
| `arrival.regionDecayMs` | 900 | 900 | 600–1300 |
| `arrival.bumpCap` | 0,15 | 0,15 | ≤ 0,2 |
| `port.idleIntensity` / `breathe` / `periodS` | 0,30 / ± 0,08 / 3,1–4,7 | igual | 0,2–0,4 |
| `timeline.*` | Seção 6 | igual | ± 15 % em qualquer marco |
| `operation.breath` | 0,96 + 0,025·sen(7,3 s) + 0,015·sen(11,9 s) | igual | mínimo ≥ 0,88 |
| `operation.waveEveryS` | 9–15 | 9–15 | 7–20 |
| `operation.dataBurstEveryS` | 20–35 | 20–35 | 15–45 |
| `operation.nameSweepMinS` | 20 | 20 | 15–40 |
| `operation.renewEveryS` | 18–30 | 18–30 | 12–45 |
| `operation.renewOutMs` / `InMs` | 600 / 900 | 600 / 900 | 400–900 / 700–1200 |
| `quality.dprCap` (alto/equil./red.) | 2,0 / 1,5 / 1,0 | 1,75 / 1,5 / 1,0 | — |
| `quality.downgradeFrameMs` | 22 ms em 3 janelas de 2 s | igual | 20–25 |

---

## 9. Riscos estéticos para vigiar na revisão

| Risco | Como aparece | Como verificar | Correção |
|---|---|---|---|
| Virar "cyberpunk"/hacker | muitos pontos brilhando, verde saturado espalhado, cara de Matrix | % de pixels com luminância > 0,7 fora da caixa da logo; meta ≤ **0,4 %** do palco em qualquer quadro (desktop) | baixar taxa de emissão e alpha do glow antes de mexer na logo |
| Brilho competindo com a logo | glow dos pulsos ou dos pontos quentes chamando mais atenção que a marca | captura de 1 s: o olho vai primeiro para a logo? Pontos quentes ≤ 22 px de glow | reduzir `pulse.headGlowPx`, `arrival.*` |
| Logo estourada ou fora da cor | branco virando `#FFFFFF` chapado, verde virando neon ou amarelado | ΔE2000 ≤ 6 nos 3 pontos por região (Seção 4.3) | reduzir key/exposição ou emissive; confirmar Neutral tone mapping e bloom só na camada |
| Contorno neon uniforme | logo inteira contornada de verde aceso | `contour.maxLitFraction` ≤ 0,22 em operação; perna branca com luz quase branca | baixar `contour.base`, encurtar pulso |
| Trilhas aleatórias | linhas sem destino, ângulos tortos, densidade sem lógica | toda alimentadora termina numa porta; só 0/45/90°; densidade dentro da 2.9 | revisar gerador/semente |
| Composição espelhada | esquerda = direita refletida (cara de template) | sobrepor a metade esquerda espelhada à direita: coincidência < 30 % | mudar semente, manter assimetria das zonas de silêncio |
| Moldura invisível | as trilhas param todas a uma mesma distância, desenhando um retângulo em volta da logo | envoltório das últimas dobras (2.6) | sortear de novo `lastBendExtra` |
| Elementos proibidos no centro | algo parecendo chip, soquete, anel, card ou base atrás da logo | inspeção visual; nada desenhado no halo além dos segmentos finais | remover |
| Flash na ativação | tela inteira clareia no pico | fundo fica `#000` em todos os quadros; bloom ≤ 0,60 | limitar bloom e pico do contorno |
| Loop perceptível | o mesmo padrão de pulsos repetindo | observar 3 minutos seguidos | conferir Poisson, períodos da respiração, renovação |
| Logo "flutuando" | qualquer movimento da geometria | pose constante quadro a quadro | só a luz pode andar |
| Trilhas sumindo em monitor comum | estrutura invisível em tela de notebook barata | checar em 1366 × 768 com brilho médio | subir `trace.colorBase` dentro da faixa |
| Celular poluído | logo de 241 px cercada de linhas | contar ≤ 13 trilhas, ≤ 7 pulsos; zonas de silêncio vazias | tirar secundárias primeiro |
| Nome ilegível | letras pequenas demais ou bisel engolindo o desenho | altura das letras ≥ 22 px; bisel do nome ≤ 0,004 | reduzir bisel do nome, nunca o nome |
| Indicador competindo | o pulso do indicador chamando mais que a logo | ele aparece só em 3,6 s e tem 1 px | manter pequeno; sem texto por padrão |
| Corte e vão do U poluídos | trilha ou luz entrando no corte verde ou no vão do U | zonas de exclusão 1.5 | bloquear no gerador |

---

## Apêndice A · Traçados de exemplo (px do palco)

Cada linha é uma polilinha `[(x,y), …]`, da borda para a porta (ou para o pad). Comentário = destino.
As portas vêm da Seção 2.5; os vértices intermediários são aproximados e o gerador os encaixa na
subgrade P/2. Exemplo válido: zero cruzamentos, segmentos acima dos mínimos, última dobra fora do halo.

1440 × 900 (palco 1440 × 832, P = 24, conjunto em x 576–864 / y 199–583):

```
[(0,330),(614,330)],                                 # A1 -> L-edge34
[(0,342),(384,342),(442,400),(614,400)],             # A2 -> L-edge52
[(0,354),(312,354),(438,480),(640,480)],             # A3 -> L-curve
[(0,156),(360,156),(480,276),(615,276)],             # L4 -> L-top
[(0,540),(300,540),(336,504),(408,504)],             # N1
[(0,640),(204,640)],                                 # N2
[(0,228),(168,228)],                                 # N3
[(60,832),(329,563),(576,563)],                      # C3 -> N-L
[(1440,259),(847,259)],                              # B1 -> R-edge156
[(1440,271),(1140,271),(1072,339),(847,339)],        # B2 -> R-edge364
[(1440,283),(1176,283),(1050,409),(847,409)],        # B3 -> R-edge548
[(1440,520),(1000,520),(943,463),(832,463)],         # R4 -> R-curve
[(1300,0),(1101,199),(846,199)],                     # C2 -> R-apex
[(1380,832),(1111,563),(863,563)],                   # C4 -> N-R
[(1440,600),(1212,600)],                             # N4
[(1440,120),(1250,120)],                             # N5
[(1440,700),(1280,700),(1244,664)],                  # N6
[(540,0),(540,96),(652,208),(652,292)],              # T1 -> L-slope
[(876,0),(876,72),(802,146),(802,227)],              # T2 -> R-slope
[(300,0),(300,108)],                                 # T3
[(1080,0),(1080,84)],                                # T4
[(540,832),(540,720),(628,632),(628,583)],           # Ba -> N-bot1
[(900,832),(900,720),(811,631),(811,583)],           # Bb -> N-bot2
[(300,832),(300,744)],                               # Bc
[(1176,832),(1176,744)],                             # Bd
```

390 × 844 (palco 390 × 768, P = 16, conjunto em x 75–316 / y 192–514):

```
[(40,0),(40,48),(138,146),(138,270)],                # T1 -> L-slope
[(344,0),(344,64),(264,144),(264,216)],              # T2 -> R-slope
[(376,0),(376,48),(301,123),(301,192)],              # T3 -> R-apex
[(120,0),(120,72)],                                  # T4
[(224,0),(224,48)],                                  # T5
[(0,301),(106,301)],                                 # L1 -> L-edge34
[(0,427),(128,427)],                                 # L2 -> L-curve
[(390,309),(302,309)],                               # R1 -> R-edge364
[(390,413),(290,413)],                               # R2 -> R-curve
[(40,767),(40,640),(118,562),(118,514)],             # B1 -> N-bot1
[(350,767),(350,640),(272,562),(272,514)],           # B2 -> N-bot2
[(24,767),(24,700)],                                 # B3
[(374,767),(374,700)],                               # B4
```

---

Pendências para o dono, sem bloquear a implementação:
1. Alinhamento do texto abaixo do palco no desktop (recomendação: centrado; Seção 1.6).
2. Texto do indicador de rolagem (recomendação: nenhum; Seção 1.7). Se houver, registrar em
   `docs/CONTENT-TODO.md`.
