# Manifesto de assets — Upgrade 2.0 (23/12/2026)

Inventário das imagens do site e lista do que ainda pode ser produzido. **Nenhuma imagem nova foi gerada.**
Todos os itens "Pendente" são opcionais: o site já funciona sem eles, com ícones desenhados em código.

## 1. Direção de arte

- **Base:** fundo preto, objetos em grafite e branco, um único detalhe luminoso na cor do serviço.
- **Cor por serviço:** Sites verde `#22D670`, Tráfego roxo `#A45CFF`, Design azul `#389CFF`, Sistemas laranja
  `#FF8A29`, Automação rosa `#FF5BA8` (valores de `styles/tokens.css`). A cor nunca é o único sinal: nome e
  desenho também identificam o serviço.
- **Assunto:** objetos do dia a dia de uma empresa (caixa, agenda, balcão, planilha). Evitar robôs, cérebros,
  hologramas, circuitos e telas futuristas genéricas.
- **Texto fora da arte.** Título, descrição, seta e caixa de seleção são HTML. Assim o texto pode ser corrigido,
  lido por leitor de tela e encontrado pelo Google.

### Exceções com texto dentro da imagem

| Onde | Motivo |
|---|---|
| Logos (`logo-mark.png`, `assets/brand/`, `assets/cutscene/`, logo da MZR Grafix) | A marca é o próprio desenho |
| Capturas de `assets/projects/` | São telas reais dos sites; o texto alternativo descreve cada uma |
| Artes antigas do Builder (seções 2.2 e 2.3) | Versão anterior, guardada e **não exibida** |

## 2. Inventário do que existe

### 2.1 Em uso

| Caminho | Componente | Onde aparece | Dimensões | Formato | Texto na imagem | Decisão |
|---|---|---|---|---|---|---|
| `logo-mark.png` | `SiteHeader`, `SiteFooter`, `BuilderNavigation`, `ServiceSelectorHeader` | Cabeçalhos e rodapé | 556×731 | PNG | Não | Manter |
| `assets/brand/upgrade-logo.svg`, `upgrade-symbol.svg` | Nenhum (a Hero desenha a logo em código, com os mesmos traços) | Reserva da marca | vetor | SVG | Marca | Manter; trocar se surgir o vetor oficial |
| `assets/cutscene/upgrade-logo.png` | Transição do Builder | Entre a escolha e as perguntas | 498×672 | PNG | Marca | Manter |
| `assets/builder/background/hex-tile.svg` | `BuilderMovingBackground` | Fundo do Builder | vetor | SVG | Não | Manter |
| `assets/builder/special-question/sticky-note*.png` (5 cores) | `ShowcaseQuestionPanel` | Bilhete do painel especial | 560×560 | PNG | Não (o texto é HTML) | Manter; laranja e rosa são recoloridas a partir da original |
| `assets/builder/special-question/button-next.png` | `ShowcaseQuestionPanel` | Fundo do botão | 1086×362 | PNG | Não | Manter |
| `assets/builder/service-complete/*` (3) | `ServiceCompleteScene` | "Serviço adicionado" | 1536×289 (terreno) | PNG | Não | Manter; `terrain.png` tem 936 KB e o Next entrega otimizada |
| `assets/builder/project-summary/*` (3) | `ProjectReview` | Resumo do projeto | até 183×207 | PNG | Não | Manter |
| `assets/projects/sm-design/*`, `kai-hikari/*` | `ProjectShowcase`, `/projetos` | Projetos | 1600×1000 e 600×1298 | WebP | Tela real | Manter |
| `assets/projects/mzr-grafix/logo-horizontal-branco.webp` | `ProjectShowcase` | Projetos | 720×210 | WebP | Marca | Trocar por captura quando a loja for publicada |

### 2.2 Cartas antigas do seletor — guardadas, não exibidas

`public/builder/service-select/card-site.png`, `card-trafego.png`, `card-design.png` (1080×1080, com título e
frases na imagem) e `background.png` (1672×833). Foram **substituídas** porque só existem para três serviços e
trazem texto fixo; a de tráfego também tem uma frase que sugere retorno garantido. Não apagar antes da aprovação.

### 2.3 Artes antigas das opções — guardadas, não exibidas

Cada PNG é um card inteiro (moldura, desenho, título e seta). O mapa arquivo → opção está em
`features/builder/data/optionAssets.ts`. Hoje os cards são desenhados em código. Não apagar antes da aprovação.

| Pasta em `public/assets/builder/` | Pergunta | Arquivos | Dimensões | Decisão |
|---|---|---|---|---|
| `site/site_tipo` | `site_tipo` | 5 | 1080×222 | Substituída; `sistema_plataforma` saiu das opções |
| `site/site_recursos` | `site_recursos` | 12 | 1080×222 | Substituída |
| `site/site_situacao` | `site_situacao` | 3 | 1080×222 | Substituída |
| `trafego-pago/trafego_negocio` | `trafego_negocio` | 6 | 1080×222 | Substituída |
| `trafego-pago/trafego_destino` | `trafego_destino` | 5 | 1080×222 | Substituída |
| `trafego-pago/trafego_experiencia` | `trafego_experiencia` | 4 | 1080×222 | Substituída |
| `trafego-pago/trafego_investimento` | `trafego_investimento` | 5 | 1080×222 | Substituída |
| `design-social/design_servico` | `design_servico` | 6 | 1080×199 | Substituída |
| `design-social/design_servico-pacote` | `design_servico` (pacote) | 5 | 1080×222 | Substituída |
| `design-social/` (demais pastas) | As 9 perguntas seguintes de Design | 30 | 1080×222 | Substituída |

## 3. Imagens novas sugeridas

**Regras de entrega:** gerar em 1024 px ou mais, exportar em WebP (qualidade 82) com transparência quando pedida,
até 60 KB por ícone e 220 KB por cena. As opções do Builder usam `alt=""`, porque o rótulo já está ao lado.
As cenas da Home precisam de texto alternativo curto, descrevendo o que aparece.

**Ordem sugerida:** 1) cartas do seletor, 2) cenas da Home, 3) ícones de Sistemas e Automação, 4) ícones de Site.

### 3.1 Cartas do seletor de serviços (5)

#### SEL-01 — Sites e Lojas Virtuais

| Campo | Valor |
|---|---|
| Arquivo | `card-site.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | Tela "Escolha o seu Upgrade" |
| Opção | Sites e Lojas Virtuais |
| Conceito | Presença e venda: uma janela de navegador com uma vitrine de loja, um cursor e um botão em relevo. |
| Composição | Objeto no terço superior, metade de baixo livre para o texto em HTML. |
| Paleta | Preto, grafite, branco e verde #22D670 |
| Proporção e tamanho | 4:5, 1200×1500 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/select/` |

**Prompt:**

> Ilustração 3D para uma carta de serviço: uma janela de navegador com uma vitrine de loja, um cursor e um botão em relevo. Objeto no terço superior, metade de baixo livre para o texto em HTML. Materiais foscos em grafite e branco, com brilho contido em verde #22D670. Luz de estúdio suave, sombra curta, aparência premium e simples. Fundo transparente, formato vertical 4:5, 1200×1500 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### SEL-02 — Tráfego Pago

| Campo | Valor |
|---|---|
| Arquivo | `card-trafego.webp` |
| Serviço | Tráfego Pago |
| Pergunta ou seção | Tela "Escolha o seu Upgrade" |
| Opção | Tráfego Pago |
| Conceito | Alcance das pessoas certas: um alvo com uma seta no centro e um gráfico de linha subindo por trás. |
| Composição | Objeto no terço superior, metade de baixo livre para o texto em HTML. |
| Paleta | Preto, grafite, branco e roxo #A45CFF |
| Proporção e tamanho | 4:5, 1200×1500 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/select/` |

**Prompt:**

> Ilustração 3D para uma carta de serviço: um alvo com uma seta no centro e um gráfico de linha subindo por trás. Objeto no terço superior, metade de baixo livre para o texto em HTML. Materiais foscos em grafite e branco, com brilho contido em roxo #A45CFF. Luz de estúdio suave, sombra curta, aparência premium e simples. Fundo transparente, formato vertical 4:5, 1200×1500 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### SEL-03 — Design e Social Media

| Campo | Valor |
|---|---|
| Arquivo | `card-design.webp` |
| Serviço | Design e Social Media |
| Pergunta ou seção | Tela "Escolha o seu Upgrade" |
| Opção | Design e Social Media |
| Conceito | Identidade e imagem: uma caneta de desenho vetorial traçando uma curva sobre um cartão de amostras de cor. |
| Composição | Objeto no terço superior, metade de baixo livre para o texto em HTML. |
| Paleta | Preto, grafite, branco e azul #389CFF |
| Proporção e tamanho | 4:5, 1200×1500 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/select/` |

**Prompt:**

> Ilustração 3D para uma carta de serviço: uma caneta de desenho vetorial traçando uma curva sobre um cartão de amostras de cor. Objeto no terço superior, metade de baixo livre para o texto em HTML. Materiais foscos em grafite e branco, com brilho contido em azul #389CFF. Luz de estúdio suave, sombra curta, aparência premium e simples. Fundo transparente, formato vertical 4:5, 1200×1500 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### SEL-04 — Sistemas Sob Medida

| Campo | Valor |
|---|---|
| Arquivo | `card-sistemas.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | Tela "Escolha o seu Upgrade" |
| Opção | Sistemas Sob Medida |
| Conceito | Organização em um só lugar: blocos de pedido, caixa de estoque, calendário e gráfico encaixados em uma única base. |
| Composição | Objeto no terço superior, metade de baixo livre para o texto em HTML. |
| Paleta | Preto, grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 4:5, 1200×1500 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/select/` |

**Prompt:**

> Ilustração 3D para uma carta de serviço: blocos de pedido, caixa de estoque, calendário e gráfico encaixados em uma única base. Objeto no terço superior, metade de baixo livre para o texto em HTML. Materiais foscos em grafite e branco, com brilho contido em laranja #FF8A29. Luz de estúdio suave, sombra curta, aparência premium e simples. Fundo transparente, formato vertical 4:5, 1200×1500 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### SEL-05 — Automação e Inteligência Artificial

| Campo | Valor |
|---|---|
| Arquivo | `card-automacao.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | Tela "Escolha o seu Upgrade" |
| Opção | Automação e Inteligência Artificial |
| Conceito | Tarefas que acontecem sozinhas: uma sequência de três peças ligadas, em que a primeira aciona a segunda e a segunda aciona a terceira. |
| Composição | Objeto no terço superior, metade de baixo livre para o texto em HTML. |
| Paleta | Preto, grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 4:5, 1200×1500 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/select/` |

**Prompt:**

> Ilustração 3D para uma carta de serviço: uma sequência de três peças ligadas, em que a primeira aciona a segunda e a segunda aciona a terceira. Objeto no terço superior, metade de baixo livre para o texto em HTML. Materiais foscos em grafite e branco, com brilho contido em rosa #FF5BA8. Luz de estúdio suave, sombra curta, aparência premium e simples. Fundo transparente, formato vertical 4:5, 1200×1500 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

### 3.2 Cenas da Home (12)

#### HOME-01 — Cena de sistemas

| Campo | Valor |
|---|---|
| Arquivo | `sistemas.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | Home, seção Sistemas sob medida |
| Opção | Cena de sistemas |
| Conceito | Uma bancada de pequena empresa com pedidos em papel que se transformam em blocos organizados dentro de uma tela. |
| Composição | Papéis à esquerda, tela à direita, leitura da esquerda para a direita. |
| Paleta | Preto, grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 16:10, 1600×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/` |

**Prompt:**

> Cena 3D: uma bancada de pequena empresa com pedidos em papel que se transformam em blocos organizados dentro de uma tela. Papéis à esquerda, tela à direita, leitura da esquerda para a direita. Objetos foscos em grafite e branco, detalhe luminoso em laranja #FF8A29. Fundo preto liso, luz de estúdio suave, bastante espaço vazio nas bordas. Formato horizontal 16:10, 1600×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-02 — Cena de automação

| Campo | Valor |
|---|---|
| Arquivo | `automacao.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | Home, seção Automação e IA |
| Opção | Cena de automação |
| Conceito | Um pedido chegando por um balão de conversa, passando por um calendário e terminando em um aviso com sino. |
| Composição | Três objetos em linha, ligados por uma trilha luminosa. |
| Paleta | Preto, grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 16:10, 1600×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/` |

**Prompt:**

> Cena 3D: um pedido chegando por um balão de conversa, passando por um calendário e terminando em um aviso com sino. Três objetos em linha, ligados por uma trilha luminosa. Objetos foscos em grafite e branco, detalhe luminoso em rosa #FF5BA8. Fundo preto liso, luz de estúdio suave, bastante espaço vazio nas bordas. Formato horizontal 16:10, 1600×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-03 — Cena do convite

| Campo | Valor |
|---|---|
| Arquivo | `convite.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, convite ao Builder |
| Opção | Cena do convite |
| Conceito | Cinco blocos, um de cada cor de serviço (verde, roxo, azul, laranja e rosa), sendo encaixados em uma única base. |
| Composição | Base no centro, blocos chegando de lados diferentes. |
| Paleta | Preto, grafite, branco e as cinco cores dos serviços |
| Proporção e tamanho | 16:10, 1600×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/` |

**Prompt:**

> Cena 3D: cinco blocos, um de cada cor de serviço (verde, roxo, azul, laranja e rosa), sendo encaixados em uma única base. Base no centro, blocos chegando de lados diferentes. Objetos foscos em grafite e branco, um detalhe luminoso em cada cor de serviço. Fundo preto liso, luz de estúdio suave, bastante espaço vazio nas bordas. Formato horizontal 16:10, 1600×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-04 — Restaurantes

| Campo | Valor |
|---|---|
| Arquivo | `segmento-restaurantes.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Restaurantes |
| Conceito | Uma mesa de restaurante com prato servido, comanda em branco e um celular com cardápio. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma mesa de restaurante com prato servido, comanda em branco e um celular com cardápio. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-05 — Barbearias

| Campo | Valor |
|---|---|
| Arquivo | `segmento-barbearias.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Barbearias |
| Conceito | Uma cadeira de barbeiro vazia, com espelho iluminado e ferramentas alinhadas na bancada. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma cadeira de barbeiro vazia, com espelho iluminado e ferramentas alinhadas na bancada. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-06 — Salões de beleza

| Campo | Valor |
|---|---|
| Arquivo | `segmento-saloes.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Salões de beleza |
| Conceito | Uma bancada de salão com escovas, secador e uma agenda aberta em branco. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma bancada de salão com escovas, secador e uma agenda aberta em branco. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-07 — Gráficas

| Campo | Valor |
|---|---|
| Arquivo | `segmento-graficas.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Gráficas |
| Conceito | Uma mesa de corte com adesivos coloridos, rolos de vinil e uma régua metálica. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma mesa de corte com adesivos coloridos, rolos de vinil e uma régua metálica. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-08 — Lojas

| Campo | Valor |
|---|---|
| Arquivo | `segmento-lojas.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Lojas |
| Conceito | O interior de uma loja pequena com araras, balcão e uma sacola pronta. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de o interior de uma loja pequena com araras, balcão e uma sacola pronta. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-09 — E-commerces

| Campo | Valor |
|---|---|
| Arquivo | `segmento-ecommerces.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | E-commerces |
| Conceito | Uma bancada de expedição com caixas fechadas, fita e um notebook. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma bancada de expedição com caixas fechadas, fita e um notebook. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-10 — Prestadores de serviços

| Campo | Valor |
|---|---|
| Arquivo | `segmento-prestadores.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Prestadores de serviços |
| Conceito | Uma maleta de ferramentas aberta ao lado de um tablet, no banco de uma van. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma maleta de ferramentas aberta ao lado de um tablet, no banco de uma van. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-11 — Empresas com produção

| Campo | Valor |
|---|---|
| Arquivo | `segmento-producao.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Empresas com produção |
| Conceito | Uma pequena linha de montagem com peças em etapas diferentes. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma pequena linha de montagem com peças em etapas diferentes. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### HOME-12 — Empresas de atendimento

| Campo | Valor |
|---|---|
| Arquivo | `segmento-atendimento.webp` |
| Serviço | Todos |
| Pergunta ou seção | Home, seção Por tipo de negócio |
| Opção | Empresas de atendimento |
| Conceito | Uma recepção vazia e organizada, com balcão, telefone e tela. |
| Composição | Plano médio, assunto à direita, lado esquerdo escuro para o texto. |
| Paleta | Tons escuros naturais com um ponto de luz verde `#22D670` |
| Proporção e tamanho | 3:2, 1500×1000 px |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/home/v2/segmentos/` |

**Prompt:**

> Fotografia realista de uma recepção vazia e organizada, com balcão, telefone e tela. Plano médio, assunto à direita, lado esquerdo em penumbra e livre para texto. Luz ambiente baixa com um único ponto de luz verde #22D670 ao fundo, lente de 35 mm, foco nítido no objeto principal, ambiente brasileiro de pequeno negócio, limpo e sem luxo. Formato horizontal 3:2, 1500×1000 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

### 3.3 Builder — Sites e Lojas Virtuais (29)

#### BLD-SITE-01 — Catálogo ou Cardápio Digital (`catalogo_cardapio`)

| Campo | Valor |
|---|---|
| Arquivo | `catalogo_cardapio.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_tipo` |
| Opção | Catálogo ou Cardápio Digital (`catalogo_cardapio`) |
| Conceito | Um celular em pé mostrando uma lista de produtos com fotos simplificadas, ao lado de um cardápio dobrado. |
| Composição | Celular à frente, cardápio atrás, vista em três quartos. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_tipo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um celular em pé mostrando uma lista de produtos com fotos simplificadas, ao lado de um cardápio dobrado. Celular à frente, cardápio atrás, vista em três quartos. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-02 — Melhorar o site que já tenho (`reformulacao`)

| Campo | Valor |
|---|---|
| Arquivo | `reformulacao.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_tipo` |
| Opção | Melhorar o site que já tenho (`reformulacao`) |
| Conceito | Uma janela de navegador com a metade esquerda apagada e gasta e a metade direita nova e nítida, com um pincel na divisa. |
| Composição | Janela frontal levemente girada, pincel em diagonal. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_tipo/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma janela de navegador com a metade esquerda apagada e gasta e a metade direita nova e nítida, com um pincel na divisa. Janela frontal levemente girada, pincel em diagonal. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-03 — Apresentação da empresa (`sobre_empresa`)

| Campo | Valor |
|---|---|
| Arquivo | `sobre_empresa.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Apresentação da empresa (`sobre_empresa`) |
| Conceito | A fachada de um pequeno prédio comercial saindo de dentro de uma janela de navegador. |
| Composição | Prédio no centro, janela como base. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: a fachada de um pequeno prédio comercial saindo de dentro de uma janela de navegador. Prédio no centro, janela como base. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-04 — Serviços ou produtos (`servicos_produtos`)

| Campo | Valor |
|---|---|
| Arquivo | `servicos_produtos.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Serviços ou produtos (`servicos_produtos`) |
| Conceito | Três cartões de vitrine lado a lado, cada um com um objeto diferente: caixa, ferramenta e sacola. |
| Composição | Cartões em leque, o do meio à frente. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: três cartões de vitrine lado a lado, cada um com um objeto diferente: caixa, ferramenta e sacola. Cartões em leque, o do meio à frente. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-05 — Portfólio ou galeria de fotos (`portfolio_galeria`)

| Campo | Valor |
|---|---|
| Arquivo | `portfolio_galeria.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Portfólio ou galeria de fotos (`portfolio_galeria`) |
| Conceito | Uma pilha de fotografias emolduradas com paisagens abstratas. |
| Composição | Três fotos sobrepostas em leve rotação. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma pilha de fotografias emolduradas com paisagens abstratas. Três fotos sobrepostas em leve rotação. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-06 — Novidades ou blog (`novidades_blog`)

| Campo | Valor |
|---|---|
| Arquivo | `novidades_blog.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Novidades ou blog (`novidades_blog`) |
| Conceito | Um jornal dobrado com blocos cinza no lugar do texto e um sino pequeno apoiado nele. |
| Composição | Jornal em três quartos, sino no canto superior direito. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: um jornal dobrado com blocos cinza no lugar do texto e um sino pequeno apoiado nele. Jornal em três quartos, sino no canto superior direito. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-07 — Localização e contato (`localizacao_contato`)

| Campo | Valor |
|---|---|
| Arquivo | `localizacao_contato.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Localização e contato (`localizacao_contato`) |
| Conceito | Um mapa dobrado com um pino em pé e um telefone pequeno ao lado. |
| Composição | Pino no centro, telefone à direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: um mapa dobrado com um pino em pé e um telefone pequeno ao lado. Pino no centro, telefone à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-08 — Apresentar um produto ou serviço (`oferta_produto`)

| Campo | Valor |
|---|---|
| Arquivo | `oferta_produto.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Apresentar um produto ou serviço (`oferta_produto`) |
| Conceito | Uma caixa de produto sobre um pedestal redondo, iluminada por um refletor. |
| Composição | Pedestal centralizado, refletor no alto à direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caixa de produto sobre um pedestal redondo, iluminada por um refletor. Pedestal centralizado, refletor no alto à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-09 — Receber contatos de interessados (`receber_contatos`)

| Campo | Valor |
|---|---|
| Arquivo | `receber_contatos.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Receber contatos de interessados (`receber_contatos`) |
| Conceito | Uma caixa de entrada com três cartões de contato caindo dentro dela. |
| Composição | Caixa embaixo, cartões em arco vindo de cima. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caixa de entrada com três cartões de contato caindo dentro dela. Caixa embaixo, cartões em arco vindo de cima. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-10 — Divulgar um evento ou lançamento (`evento_lancamento`)

| Campo | Valor |
|---|---|
| Arquivo | `evento_lancamento.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Divulgar um evento ou lançamento (`evento_lancamento`) |
| Conceito | Um calendário de mesa com um dia destacado e um ingresso apoiado nele. |
| Composição | Calendário frontal, ingresso em diagonal. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: um calendário de mesa com um dia destacado e um ingresso apoiado nele. Calendário frontal, ingresso em diagonal. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-11 — Receber quem vem dos anúncios (`pagina_anuncios`)

| Campo | Valor |
|---|---|
| Arquivo | `pagina_anuncios.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Receber quem vem dos anúncios (`pagina_anuncios`) |
| Conceito | Um megafone apontando para uma janela de navegador aberta como uma porta. |
| Composição | Megafone à esquerda, porta à direita, trilha luminosa entre os dois. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: um megafone apontando para uma janela de navegador aberta como uma porta. Megafone à esquerda, porta à direita, trilha luminosa entre os dois. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-12 — Produtos por categoria, com busca e filtros (`categorias_filtros`)

| Campo | Valor |
|---|---|
| Arquivo | `categorias_filtros.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Produtos por categoria, com busca e filtros (`categorias_filtros`) |
| Conceito | Uma estante com três prateleiras organizadas e uma lupa à frente. |
| Composição | Estante frontal, lupa no canto inferior direito. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma estante com três prateleiras organizadas e uma lupa à frente. Estante frontal, lupa no canto inferior direito. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-13 — Tamanhos, cores ou outras variações (`variacoes_produto`)

| Campo | Valor |
|---|---|
| Arquivo | `variacoes_produto.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Tamanhos, cores ou outras variações (`variacoes_produto`) |
| Conceito | Três camisetas iguais em tamanhos crescentes, com uma fileira de amostras de cor. |
| Composição | Camisetas em escada, amostras na base. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: três camisetas iguais em tamanhos crescentes, com uma fileira de amostras de cor. Camisetas em escada, amostras na base. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-14 — Produtos personalizados pelo cliente (`produtos_personalizados`)

| Campo | Valor |
|---|---|
| Arquivo | `produtos_personalizados.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Produtos personalizados pelo cliente (`produtos_personalizados`) |
| Conceito | Uma caneca lisa recebendo um adesivo colorido aplicado por uma pinça. |
| Composição | Caneca no centro, adesivo se aproximando pela direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caneca lisa recebendo um adesivo colorido aplicado por uma pinça. Caneca no centro, adesivo se aproximando pela direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-15 — Promoções e destaques (`promocoes_destaques`)

| Campo | Valor |
|---|---|
| Arquivo | `promocoes_destaques.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Promoções e destaques (`promocoes_destaques`) |
| Conceito | Uma etiqueta de preço grande com uma estrela em relevo. |
| Composição | Etiqueta em diagonal, cordão curvado. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma etiqueta de preço grande com uma estrela em relevo. Etiqueta em diagonal, cordão curvado. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-16 — Páginas sobre a loja, trocas e dúvidas (`institucional_loja`)

| Campo | Valor |
|---|---|
| Arquivo | `institucional_loja.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Páginas sobre a loja, trocas e dúvidas (`institucional_loja`) |
| Conceito | Uma caixa com seta de retorno ao lado de um balão com ponto de interrogação em relevo. |
| Composição | Caixa à esquerda, balão à direita e mais alto. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caixa com seta de retorno ao lado de um balão com ponto de interrogação em relevo. Caixa à esquerda, balão à direita e mais alto. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-17 — Itens por categoria, com foto e preço (`itens_categorias`)

| Campo | Valor |
|---|---|
| Arquivo | `itens_categorias.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Itens por categoria, com foto e preço (`itens_categorias`) |
| Conceito | Um cardápio aberto com fotos de um prato, uma bebida e uma sobremesa. |
| Composição | Cardápio aberto visto de cima, em leve perspectiva. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: um cardápio aberto com fotos de um prato, uma bebida e uma sobremesa. Cardápio aberto visto de cima, em leve perspectiva. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-18 — Adicionais, tamanhos ou combos (`opcoes_adicionais`)

| Campo | Valor |
|---|---|
| Arquivo | `opcoes_adicionais.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Adicionais, tamanhos ou combos (`opcoes_adicionais`) |
| Conceito | Um hambúrguer com as camadas separadas no ar e um sinal de mais em relevo. |
| Composição | Camadas empilhadas na vertical, sinal à direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: um hambúrguer com as camadas separadas no ar e um sinal de mais em relevo. Camadas empilhadas na vertical, sinal à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-19 — Sobre o negócio, horários e localização (`sobre_negocio`)

| Campo | Valor |
|---|---|
| Arquivo | `sobre_negocio.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_estrutura` |
| Opção | Sobre o negócio, horários e localização (`sobre_negocio`) |
| Conceito | Uma fachada de loja com toldo, um relógio de parede e um pino de mapa. |
| Composição | Fachada central, relógio à esquerda, pino à direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_estrutura/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma fachada de loja com toldo, um relógio de parede e um pino de mapa. Fachada central, relógio à esquerda, pino à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-20 — Visual mais atual e profissional (`visual`)

| Campo | Valor |
|---|---|
| Arquivo | `visual.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_reforma` |
| Opção | Visual mais atual e profissional (`visual`) |
| Conceito | Um rolo de pintura renovando uma janela de navegador. |
| Composição | Rolo em diagonal cobrindo metade da janela. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_reforma/` |

**Prompt:**

> Ilustração 3D de um único objeto: um rolo de pintura renovando uma janela de navegador. Rolo em diagonal cobrindo metade da janela. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-21 — Funcionar melhor e mais rápido no celular (`celular_velocidade`)

| Campo | Valor |
|---|---|
| Arquivo | `celular_velocidade.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_reforma` |
| Opção | Funcionar melhor e mais rápido no celular (`celular_velocidade`) |
| Conceito | Um celular ao lado de um velocímetro com o ponteiro no máximo. |
| Composição | Celular à esquerda, velocímetro à frente e à direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_reforma/` |

**Prompt:**

> Ilustração 3D de um único objeto: um celular ao lado de um velocímetro com o ponteiro no máximo. Celular à esquerda, velocímetro à frente e à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-22 — Gerar mais contatos ou vendas (`gerar_contatos`)

| Campo | Valor |
|---|---|
| Arquivo | `gerar_contatos.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_reforma` |
| Opção | Gerar mais contatos ou vendas (`gerar_contatos`) |
| Conceito | Um funil recebendo esferas e soltando um cartão de contato. |
| Composição | Funil centralizado, cartão embaixo. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_reforma/` |

**Prompt:**

> Ilustração 3D de um único objeto: um funil recebendo esferas e soltando um cartão de contato. Funil centralizado, cartão embaixo. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-23 — Textos, fotos e organização das páginas (`conteudo`)

| Campo | Valor |
|---|---|
| Arquivo | `conteudo.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_reforma` |
| Opção | Textos, fotos e organização das páginas (`conteudo`) |
| Conceito | Blocos de página sendo encaixados: um bloco de foto, um de linhas e um de título. |
| Composição | Blocos em montagem, um ainda no ar. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_reforma/` |

**Prompt:**

> Ilustração 3D de um único objeto: blocos de página sendo encaixados: um bloco de foto, um de linhas e um de título. Blocos em montagem, um ainda no ar. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-24 — Incluir funções que hoje não existem (`novas_funcoes`)

| Campo | Valor |
|---|---|
| Arquivo | `novas_funcoes.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_reforma` |
| Opção | Incluir funções que hoje não existem (`novas_funcoes`) |
| Conceito | Uma janela de navegador recebendo uma nova peça de encaixe. |
| Composição | Peça entrando pela direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_reforma/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma janela de navegador recebendo uma nova peça de encaixe. Peça entrando pela direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-25 — Quero uma avaliação da Upgrade (`orientacao`)

| Campo | Valor |
|---|---|
| Arquivo | `orientacao.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_reforma` |
| Opção | Quero uma avaliação da Upgrade (`orientacao`) |
| Conceito | Uma prancheta com itens marcados e uma lupa por cima. |
| Composição | Prancheta em três quartos, lupa embaixo à direita. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_reforma/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma prancheta com itens marcados e uma lupa por cima. Prancheta em três quartos, lupa embaixo à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-26 — Controle interno de pedidos ou produção (`controle_pedidos_producao`)

| Campo | Valor |
|---|---|
| Arquivo | `controle_pedidos_producao.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_recursos` |
| Opção | Controle interno de pedidos ou produção (`controle_pedidos_producao`) |
| Conceito | Um quadro com três colunas de cartões, com um cartão passando de uma coluna para a outra. |
| Composição | Quadro frontal levemente girado. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: um quadro com três colunas de cartões, com um cartão passando de uma coluna para a outra. Quadro frontal levemente girado. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-27 — Pedidos enviados pelo WhatsApp (`pedido_whatsapp`)

| Campo | Valor |
|---|---|
| Arquivo | `pedido_whatsapp.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_recursos` |
| Opção | Pedidos enviados pelo WhatsApp (`pedido_whatsapp`) |
| Conceito | Uma sacola de pedido dentro de um balão de conversa genérico. |
| Composição | Balão grande, sacola no centro. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma sacola de pedido dentro de um balão de conversa genérico. Balão grande, sacola no centro. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-28 — Pedidos feitos no próprio site (`pedido_no_site`)

| Campo | Valor |
|---|---|
| Arquivo | `pedido_no_site.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_recursos` |
| Opção | Pedidos feitos no próprio site (`pedido_no_site`) |
| Conceito | Uma janela de navegador com um carrinho de compras e um botão pressionado. |
| Composição | Carrinho saindo da janela, à frente. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma janela de navegador com um carrinho de compras e um botão pressionado. Carrinho saindo da janela, à frente. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SITE-29 — Atualizar itens e preços por conta própria (`atualizar_itens`)

| Campo | Valor |
|---|---|
| Arquivo | `atualizar_itens.webp` |
| Serviço | Sites e Lojas Virtuais |
| Pergunta ou seção | `site_recursos` |
| Opção | Atualizar itens e preços por conta própria (`atualizar_itens`) |
| Conceito | Uma etiqueta de preço sendo editada por um lápis. |
| Composição | Etiqueta deitada, lápis em diagonal. |
| Paleta | Grafite, branco e verde #22D670 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/site/site_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma etiqueta de preço sendo editada por um lápis. Etiqueta deitada, lápis em diagonal. Materiais foscos em grafite e branco, com um só detalhe luminoso em verde #22D670. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

### 3.4 Builder — Sistemas Sob Medida (34)

#### BLD-SISTEMAS-01 — Organizar pedidos e vendas (`pedidos_vendas`)

| Campo | Valor |
|---|---|
| Arquivo | `pedidos_vendas.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Organizar pedidos e vendas (`pedidos_vendas`) |
| Conceito | Uma bandeja organizadora com comandas alinhadas e uma sacola ao lado. |
| Composição | Bandeja em três quartos, sacola atrás. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma bandeja organizadora com comandas alinhadas e uma sacola ao lado. Bandeja em três quartos, sacola atrás. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-02 — Controlar estoque (`estoque`)

| Campo | Valor |
|---|---|
| Arquivo | `estoque.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Controlar estoque (`estoque`) |
| Conceito | Uma prateleira com caixas alinhadas e um espaço vazio destacado pela luz. |
| Composição | Prateleira frontal com três níveis. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma prateleira com caixas alinhadas e um espaço vazio destacado pela luz. Prateleira frontal com três níveis. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-03 — Controlar finanças (`financeiro`)

| Campo | Valor |
|---|---|
| Arquivo | `financeiro.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Controlar finanças (`financeiro`) |
| Conceito | Uma calculadora com um pequeno gráfico de barras e uma pilha de moedas lisas. |
| Composição | Calculadora deitada, barras atrás, moedas à direita. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma calculadora com um pequeno gráfico de barras e uma pilha de moedas lisas. Calculadora deitada, barras atrás, moedas à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-04 — Organizar clientes e atendimentos (`clientes_atendimentos`)

| Campo | Valor |
|---|---|
| Arquivo | `clientes_atendimentos.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Organizar clientes e atendimentos (`clientes_atendimentos`) |
| Conceito | Um fichário aberto com cartões de contato e um balão de conversa. |
| Composição | Fichário à frente, balão no alto à direita. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: um fichário aberto com cartões de contato e um balão de conversa. Fichário à frente, balão no alto à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-05 — Gerenciar funcionários (`funcionarios`)

| Campo | Valor |
|---|---|
| Arquivo | `funcionarios.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Gerenciar funcionários (`funcionarios`) |
| Conceito | Três crachás lisos pendurados em um painel. |
| Composição | Crachás em fila, o do meio iluminado. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: três crachás lisos pendurados em um painel. Crachás em fila, o do meio iluminado. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-06 — Organizar produção (`producao`)

| Campo | Valor |
|---|---|
| Arquivo | `producao.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Organizar produção (`producao`) |
| Conceito | Uma esteira curta com três peças em estágios diferentes de montagem. |
| Composição | Esteira em diagonal, da esquerda para a direita. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma esteira curta com três peças em estágios diferentes de montagem. Esteira em diagonal, da esquerda para a direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-07 — Agendamentos (`agendamentos`)

| Campo | Valor |
|---|---|
| Arquivo | `agendamentos.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Agendamentos (`agendamentos`) |
| Conceito | Um calendário de mesa com horários marcados e um relógio pequeno. |
| Composição | Calendário central, relógio no canto inferior direito. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: um calendário de mesa com horários marcados e um relógio pequeno. Calendário central, relógio no canto inferior direito. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-08 — Centralizar várias áreas (`centralizar_areas`)

| Campo | Valor |
|---|---|
| Arquivo | `centralizar_areas.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Centralizar várias áreas (`centralizar_areas`) |
| Conceito | Quatro blocos diferentes encaixando em uma base única. |
| Composição | Vista isométrica, blocos convergindo ao centro. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: quatro blocos diferentes encaixando em uma base única. Vista isométrica, blocos convergindo ao centro. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-09 — Tenho outra necessidade (`outra_necessidade`)

| Campo | Valor |
|---|---|
| Arquivo | `outra_necessidade.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_necessidade` |
| Opção | Tenho outra necessidade (`outra_necessidade`) |
| Conceito | Uma caixa de ferramentas aberta com um espaço livre iluminado. |
| Composição | Caixa em três quartos. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_necessidade/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caixa de ferramentas aberta com um espaço livre iluminado. Caixa em três quartos. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-10 — Planilhas (`planilhas`)

| Campo | Valor |
|---|---|
| Arquivo | `planilhas.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_controle_atual` |
| Opção | Planilhas (`planilhas`) |
| Conceito | Uma folha com grade de células, algumas preenchidas em relevo. |
| Composição | Folha levemente inclinada, canto dobrado. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_controle_atual/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma folha com grade de células, algumas preenchidas em relevo. Folha levemente inclinada, canto dobrado. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-11 — WhatsApp e anotações (`whatsapp_anotacoes`)

| Campo | Valor |
|---|---|
| Arquivo | `whatsapp_anotacoes.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_controle_atual` |
| Opção | WhatsApp e anotações (`whatsapp_anotacoes`) |
| Conceito | Um caderno com anotações abstratas, um balão de conversa genérico e uma nota adesiva. |
| Composição | Caderno embaixo, balão e nota por cima. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_controle_atual/` |

**Prompt:**

> Ilustração 3D de um único objeto: um caderno com anotações abstratas, um balão de conversa genérico e uma nota adesiva. Caderno embaixo, balão e nota por cima. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-12 — Já utilizo um sistema (`ja_uso_sistema`)

| Campo | Valor |
|---|---|
| Arquivo | `ja_uso_sistema.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_controle_atual` |
| Opção | Já utilizo um sistema (`ja_uso_sistema`) |
| Conceito | Um monitor com um painel simples de blocos. |
| Composição | Monitor frontal levemente girado. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_controle_atual/` |

**Prompt:**

> Ilustração 3D de um único objeto: um monitor com um painel simples de blocos. Monitor frontal levemente girado. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-13 — Utilizo vários sistemas (`varios_sistemas`)

| Campo | Valor |
|---|---|
| Arquivo | `varios_sistemas.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_controle_atual` |
| Opção | Utilizo vários sistemas (`varios_sistemas`) |
| Conceito | Três janelas de programa separadas e desalinhadas. |
| Composição | Janelas flutuando em alturas diferentes. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_controle_atual/` |

**Prompt:**

> Ilustração 3D de um único objeto: três janelas de programa separadas e desalinhadas. Janelas flutuando em alturas diferentes. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-14 — Ainda não tenho um controle organizado (`sem_controle`)

| Campo | Valor |
|---|---|
| Arquivo | `sem_controle.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_controle_atual` |
| Opção | Ainda não tenho um controle organizado (`sem_controle`) |
| Conceito | Uma pilha de papéis soltos e desalinhados com um clipe iluminado. |
| Composição | Pilha central, dois papéis fora do lugar. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_controle_atual/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma pilha de papéis soltos e desalinhados com um clipe iluminado. Pilha central, dois papéis fora do lugar. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-15 — Faltam funcionalidades (`faltam_funcionalidades`)

| Campo | Valor |
|---|---|
| Arquivo | `faltam_funcionalidades.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_limitacao` |
| Opção | Faltam funcionalidades (`faltam_funcionalidades`) |
| Conceito | Um quebra-cabeça quase pronto com uma peça faltando. |
| Composição | Vista de cima inclinada, vão iluminado. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_limitacao/` |

**Prompt:**

> Ilustração 3D de um único objeto: um quebra-cabeça quase pronto com uma peça faltando. Vista de cima inclinada, vão iluminado. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-16 — É difícil de utilizar (`dificil_utilizar`)

| Campo | Valor |
|---|---|
| Arquivo | `dificil_utilizar.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_limitacao` |
| Opção | É difícil de utilizar (`dificil_utilizar`) |
| Conceito | Um painel com botões demais e um labirinto em relevo no meio. |
| Composição | Painel frontal inclinado. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_limitacao/` |

**Prompt:**

> Ilustração 3D de um único objeto: um painel com botões demais e um labirinto em relevo no meio. Painel frontal inclinado. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-17 — Não se integra a outras ferramentas (`nao_integra`)

| Campo | Valor |
|---|---|
| Arquivo | `nao_integra.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_limitacao` |
| Opção | Não se integra a outras ferramentas (`nao_integra`) |
| Conceito | Dois conectores de encaixes diferentes, frente a frente, sem se tocar. |
| Composição | Conectores na horizontal, vão no centro. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_limitacao/` |

**Prompt:**

> Ilustração 3D de um único objeto: dois conectores de encaixes diferentes, frente a frente, sem se tocar. Conectores na horizontal, vão no centro. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-18 — Possui custos inadequados (`custos_inadequados`)

| Campo | Valor |
|---|---|
| Arquivo | `custos_inadequados.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_limitacao` |
| Opção | Possui custos inadequados (`custos_inadequados`) |
| Conceito | Uma balança com moedas pesando mais do que uma janela de programa. |
| Composição | Balança centralizada, lado das moedas mais baixo. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_limitacao/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma balança com moedas pesando mais do que uma janela de programa. Balança centralizada, lado das moedas mais baixo. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-19 — Preciso adaptar meus processos ao sistema (`adaptar_processos`)

| Campo | Valor |
|---|---|
| Arquivo | `adaptar_processos.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_limitacao` |
| Opção | Preciso adaptar meus processos ao sistema (`adaptar_processos`) |
| Conceito | Um bloco quadrado diante de um encaixe redondo. |
| Composição | Bloco suspenso acima do encaixe. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_limitacao/` |

**Prompt:**

> Ilustração 3D de um único objeto: um bloco quadrado diante de um encaixe redondo. Bloco suspenso acima do encaixe. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-20 — Somente eu (`somente_eu`)

| Campo | Valor |
|---|---|
| Arquivo | `somente_eu.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_usuarios` |
| Opção | Somente eu (`somente_eu`) |
| Conceito | Uma mesa de trabalho com uma única cadeira e um notebook. |
| Composição | Vista isométrica. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_usuarios/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma mesa de trabalho com uma única cadeira e um notebook. Vista isométrica. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-21 — Eu e meus funcionários (`eu_funcionarios`)

| Campo | Valor |
|---|---|
| Arquivo | `eu_funcionarios.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_usuarios` |
| Opção | Eu e meus funcionários (`eu_funcionarios`) |
| Conceito | Uma mesa com quatro cadeiras e um monitor no centro. |
| Composição | Vista isométrica, uma cadeira iluminada. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_usuarios/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma mesa com quatro cadeiras e um monitor no centro. Vista isométrica, uma cadeira iluminada. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-22 — Minha equipe e meus clientes (`equipe_clientes`)

| Campo | Valor |
|---|---|
| Arquivo | `equipe_clientes.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_usuarios` |
| Opção | Minha equipe e meus clientes (`equipe_clientes`) |
| Conceito | Um balcão de atendimento com monitor de um lado e celular do outro. |
| Composição | Balcão em diagonal separando os dois lados. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_usuarios/` |

**Prompt:**

> Ilustração 3D de um único objeto: um balcão de atendimento com monitor de um lado e celular do outro. Balcão em diagonal separando os dois lados. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-23 — Várias unidades da empresa (`varias_unidades`)

| Campo | Valor |
|---|---|
| Arquivo | `varias_unidades.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_usuarios` |
| Opção | Várias unidades da empresa (`varias_unidades`) |
| Conceito | Três lojas pequenas ligadas por um caminho a um ponto central. |
| Composição | Vista isométrica em triângulo. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_usuarios/` |

**Prompt:**

> Ilustração 3D de um único objeto: três lojas pequenas ligadas por um caminho a um ponto central. Vista isométrica em triângulo. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-24 — Painel de controle (`painel`)

| Campo | Valor |
|---|---|
| Arquivo | `painel.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Painel de controle (`painel`) |
| Conceito | Uma tela larga com blocos de gráfico, lista e medidor. |
| Composição | Tela frontal levemente curva. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma tela larga com blocos de gráfico, lista e medidor. Tela frontal levemente curva. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-25 — Relatórios (`relatorios`)

| Campo | Valor |
|---|---|
| Arquivo | `relatorios.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Relatórios (`relatorios`) |
| Conceito | Um documento com um gráfico de barras em relevo saindo da folha. |
| Composição | Documento inclinado, barras em destaque. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: um documento com um gráfico de barras em relevo saindo da folha. Documento inclinado, barras em destaque. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-26 — Acesso pelo celular (`celular`)

| Campo | Valor |
|---|---|
| Arquivo | `celular.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Acesso pelo celular (`celular`) |
| Conceito | Um celular com a mesma tela de um monitor posicionado atrás. |
| Composição | Celular à frente, monitor desfocado atrás. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: um celular com a mesma tela de um monitor posicionado atrás. Celular à frente, monitor desfocado atrás. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-27 — Permissões para funcionários (`permissoes`)

| Campo | Valor |
|---|---|
| Arquivo | `permissoes.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Permissões para funcionários (`permissoes`) |
| Conceito | Um crachá com uma chave presa ao cordão. |
| Composição | Crachá central, chave à direita. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: um crachá com uma chave presa ao cordão. Crachá central, chave à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-28 — Pagamentos (`pagamentos`)

| Campo | Valor |
|---|---|
| Arquivo | `pagamentos.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Pagamentos (`pagamentos`) |
| Conceito | Uma máquina de cartão com um cartão liso inserido. |
| Composição | Máquina em três quartos. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma máquina de cartão com um cartão liso inserido. Máquina em três quartos. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-29 — Integração com outras ferramentas (`integracao`)

| Campo | Valor |
|---|---|
| Arquivo | `integracao.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Integração com outras ferramentas (`integracao`) |
| Conceito | Dois conectores se encaixando, com luz na junção. |
| Composição | Conectores na horizontal, encaixados. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: dois conectores se encaixando, com luz na junção. Conectores na horizontal, encaixados. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-30 — Acesso para clientes (`acesso_clientes`)

| Campo | Valor |
|---|---|
| Arquivo | `acesso_clientes.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Acesso para clientes (`acesso_clientes`) |
| Conceito | Uma porta entreaberta dentro da moldura de uma janela de navegador. |
| Composição | Porta aberta para a direita, com luz saindo. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma porta entreaberta dentro da moldura de uma janela de navegador. Porta aberta para a direita, com luz saindo. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-31 — Preciso de orientação (`orientacao`)

| Campo | Valor |
|---|---|
| Arquivo | `orientacao.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Preciso de orientação (`orientacao`) |
| Conceito | Uma bússola aberta sobre um mapa simples. |
| Composição | Bússola central, mapa como base. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma bússola aberta sobre um mapa simples. Bússola central, mapa como base. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-32 — Etapas da produção (`etapas_producao`)

| Campo | Valor |
|---|---|
| Arquivo | `etapas_producao.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Etapas da produção (`etapas_producao`) |
| Conceito | Três plataformas em sequência com a mesma peça cada vez mais completa. |
| Composição | Plataformas em escada subindo para a direita. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: três plataformas em sequência com a mesma peça cada vez mais completa. Plataformas em escada subindo para a direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-33 — Aviso de estoque baixo (`aviso_estoque`)

| Campo | Valor |
|---|---|
| Arquivo | `aviso_estoque.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Aviso de estoque baixo (`aviso_estoque`) |
| Conceito | Uma caixa quase vazia com um sino por cima. |
| Composição | Caixa aberta, sino flutuando no alto à direita. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caixa quase vazia com um sino por cima. Caixa aberta, sino flutuando no alto à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-SISTEMAS-34 — Agenda para marcar horários (`agenda_online`)

| Campo | Valor |
|---|---|
| Arquivo | `agenda_online.webp` |
| Serviço | Sistemas Sob Medida |
| Pergunta ou seção | `sistemas_recursos` |
| Opção | Agenda para marcar horários (`agenda_online`) |
| Conceito | Um celular mostrando um calendário com um horário selecionado. |
| Composição | Celular em pé, horário saltando da tela. |
| Paleta | Grafite, branco e laranja #FF8A29 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/sistemas/sistemas_recursos/` |

**Prompt:**

> Ilustração 3D de um único objeto: um celular mostrando um calendário com um horário selecionado. Celular em pé, horário saltando da tela. Materiais foscos em grafite e branco, com um só detalhe luminoso em laranja #FF8A29. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

### 3.5 Builder — Automação e Inteligência Artificial (32)

#### BLD-AUTOMACAO-01 — Responder clientes (`responder_clientes`)

| Campo | Valor |
|---|---|
| Arquivo | `responder_clientes.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Responder clientes (`responder_clientes`) |
| Conceito | Vários balões de conversa empilhados, com o do topo iluminado. |
| Composição | Pilha central em leve desordem. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: vários balões de conversa empilhados, com o do topo iluminado. Pilha central em leve desordem. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-02 — Organizar informações (`organizar_informacoes`)

| Campo | Valor |
|---|---|
| Arquivo | `organizar_informacoes.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Organizar informações (`organizar_informacoes`) |
| Conceito | Pastas suspensas em um arquivo aberto, com uma folha entrando no lugar certo. |
| Composição | Arquivo em três quartos. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: pastas suspensas em um arquivo aberto, com uma folha entrando no lugar certo. Arquivo em três quartos. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-03 — Fazer orçamentos (`fazer_orcamentos`)

| Campo | Valor |
|---|---|
| Arquivo | `fazer_orcamentos.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Fazer orçamentos (`fazer_orcamentos`) |
| Conceito | Um bloco de orçamento com linhas abstratas, uma caneta e uma calculadora pequena. |
| Composição | Bloco central, caneta em diagonal. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um bloco de orçamento com linhas abstratas, uma caneta e uma calculadora pequena. Bloco central, caneta em diagonal. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-04 — Acompanhar pedidos (`acompanhar_pedidos`)

| Campo | Valor |
|---|---|
| Arquivo | `acompanhar_pedidos.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Acompanhar pedidos (`acompanhar_pedidos`) |
| Conceito | Uma caixa de entrega sobre uma trilha com quatro marcos. |
| Composição | Trilha em diagonal, caixa no terceiro marco. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma caixa de entrega sobre uma trilha com quatro marcos. Trilha em diagonal, caixa no terceiro marco. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-05 — Atualizar planilhas (`atualizar_planilhas`)

| Campo | Valor |
|---|---|
| Arquivo | `atualizar_planilhas.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Atualizar planilhas (`atualizar_planilhas`) |
| Conceito | Uma folha de grade com uma seta circular em volta de uma célula. |
| Composição | Folha inclinada, seta em relevo. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma folha de grade com uma seta circular em volta de uma célula. Folha inclinada, seta em relevo. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-06 — Gerar relatórios (`gerar_relatorios`)

| Campo | Valor |
|---|---|
| Arquivo | `gerar_relatorios.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Gerar relatórios (`gerar_relatorios`) |
| Conceito | Uma impressora compacta soltando uma folha com gráfico em relevo. |
| Composição | Impressora frontal, folha saindo para cima. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma impressora compacta soltando uma folha com gráfico em relevo. Impressora frontal, folha saindo para cima. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-07 — Enviar lembretes (`enviar_lembretes`)

| Campo | Valor |
|---|---|
| Arquivo | `enviar_lembretes.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Enviar lembretes (`enviar_lembretes`) |
| Conceito | Um sino de mesa ao lado de uma nota adesiva em branco. |
| Composição | Sino à frente, nota atrás. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um sino de mesa ao lado de uma nota adesiva em branco. Sino à frente, nota atrás. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-08 — Outras tarefas repetitivas (`outras_tarefas`)

| Campo | Valor |
|---|---|
| Arquivo | `outras_tarefas.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_tempo` |
| Opção | Outras tarefas repetitivas (`outras_tarefas`) |
| Conceito | Um carimbo com várias marcas iguais e lisas em sequência. |
| Composição | Carimbo à direita, marcas em fila. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_tempo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um carimbo com várias marcas iguais e lisas em sequência. Carimbo à direita, marcas em fila. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-09 — Atendimento (`atendimento`)

| Campo | Valor |
|---|---|
| Arquivo | `atendimento.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Atendimento (`atendimento`) |
| Conceito | Um fone de atendimento apoiado em um balão de conversa. |
| Composição | Fone envolvendo o balão. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um fone de atendimento apoiado em um balão de conversa. Fone envolvendo o balão. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-10 — Processo comercial (`comercial`)

| Campo | Valor |
|---|---|
| Arquivo | `comercial.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Processo comercial (`comercial`) |
| Conceito | Uma escada de quatro degraus com um cartão de contato subindo até um aperto de encaixe. |
| Composição | Escada subindo para a direita. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma escada de quatro degraus com um cartão de contato subindo até um aperto de encaixe. Escada subindo para a direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-11 — Agendamentos (`agendamentos`)

| Campo | Valor |
|---|---|
| Arquivo | `agendamentos.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Agendamentos (`agendamentos`) |
| Conceito | Um calendário com um marcador se encaixando sozinho em um dia livre. |
| Composição | Marcador descendo por cima. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um calendário com um marcador se encaixando sozinho em um dia livre. Marcador descendo por cima. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-12 — Notificações (`notificacoes`)

| Campo | Valor |
|---|---|
| Arquivo | `notificacoes.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Notificações (`notificacoes`) |
| Conceito | Um celular com três cartões de aviso lisos surgindo da tela. |
| Composição | Celular deitado, cartões flutuando. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um celular com três cartões de aviso lisos surgindo da tela. Celular deitado, cartões flutuando. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-13 — Organização de dados (`dados`)

| Campo | Valor |
|---|---|
| Arquivo | `dados.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Organização de dados (`dados`) |
| Conceito | Cubos soltos de um lado que viram uma grade alinhada do outro. |
| Composição | Da desordem à ordem, da esquerda para a direita. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: cubos soltos de um lado que viram uma grade alinhada do outro. Da desordem à ordem, da esquerda para a direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-14 — Processos administrativos (`administrativo`)

| Campo | Valor |
|---|---|
| Arquivo | `administrativo.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Processos administrativos (`administrativo`) |
| Conceito | Uma pasta de documentos passando por um carimbo de aprovação. |
| Composição | Pasta embaixo, carimbo descendo. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma pasta de documentos passando por um carimbo de aprovação. Pasta embaixo, carimbo descendo. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-15 — Integração entre ferramentas (`integracao`)

| Campo | Valor |
|---|---|
| Arquivo | `integracao.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Integração entre ferramentas (`integracao`) |
| Conceito | Três blocos de ferramentas ligados por um mesmo cabo. |
| Composição | Blocos em triângulo, cabo contínuo iluminado. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: três blocos de ferramentas ligados por um mesmo cabo. Blocos em triângulo, cabo contínuo iluminado. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-16 — Assistente inteligente para minha empresa (`assistente`)

| Campo | Valor |
|---|---|
| Arquivo | `assistente.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_alvo` |
| Opção | Assistente inteligente para minha empresa (`assistente`) |
| Conceito | Um caderno de anotações com um balão de resposta e um pequeno brilho em forma de estrela. |
| Composição | Caderno aberto, balão no alto à direita. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_alvo/` |

**Prompt:**

> Ilustração 3D de um único objeto: um caderno de anotações com um balão de resposta e um pequeno brilho em forma de estrela. Caderno aberto, balão no alto à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-17 — WhatsApp (`whatsapp`)

| Campo | Valor |
|---|---|
| Arquivo | `whatsapp.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_canais` |
| Opção | WhatsApp (`whatsapp`) |
| Conceito | Um celular com um balão de conversa genérico e um telefone em relevo dentro dele. |
| Composição | Balão saindo da tela. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_canais/` |

**Prompt:**

> Ilustração 3D de um único objeto: um celular com um balão de conversa genérico e um telefone em relevo dentro dele. Balão saindo da tela. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-18 — Instagram ou Facebook (`instagram_facebook`)

| Campo | Valor |
|---|---|
| Arquivo | `instagram_facebook.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_canais` |
| Opção | Instagram ou Facebook (`instagram_facebook`) |
| Conceito | Uma moldura de publicação com um coração e um balão de comentário. |
| Composição | Moldura central, ícones saindo pela direita. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_canais/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma moldura de publicação com um coração e um balão de comentário. Moldura central, ícones saindo pela direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-19 — Site ou loja virtual (`site`)

| Campo | Valor |
|---|---|
| Arquivo | `site.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_canais` |
| Opção | Site ou loja virtual (`site`) |
| Conceito | Uma janela de navegador com um balão de conversa aberto no canto. |
| Composição | Janela frontal, balão embaixo à direita. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_canais/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma janela de navegador com um balão de conversa aberto no canto. Janela frontal, balão embaixo à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-20 — E-mail (`email`)

| Campo | Valor |
|---|---|
| Arquivo | `email.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_canais` |
| Opção | E-mail (`email`) |
| Conceito | Um envelope aberto com uma folha lisa saindo. |
| Composição | Envelope frontal, folha para cima. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_canais/` |

**Prompt:**

> Ilustração 3D de um único objeto: um envelope aberto com uma folha lisa saindo. Envelope frontal, folha para cima. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-21 — Telefone ou pessoalmente (`telefone_presencial`)

| Campo | Valor |
|---|---|
| Arquivo | `telefone_presencial.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_canais` |
| Opção | Telefone ou pessoalmente (`telefone_presencial`) |
| Conceito | Um telefone de mesa sobre um balcão com uma campainha. |
| Composição | Telefone à esquerda, campainha à direita. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_canais/` |

**Prompt:**

> Ilustração 3D de um único objeto: um telefone de mesa sobre um balcão com uma campainha. Telefone à esquerda, campainha à direita. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-22 — Sistema de gestão (`sistema_gestao`)

| Campo | Valor |
|---|---|
| Arquivo | `sistema_gestao.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ferramentas` |
| Opção | Sistema de gestão (`sistema_gestao`) |
| Conceito | Um monitor com uma lista e um menu lateral em blocos. |
| Composição | Monitor em três quartos. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ferramentas/` |

**Prompt:**

> Ilustração 3D de um único objeto: um monitor com uma lista e um menu lateral em blocos. Monitor em três quartos. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-23 — Loja virtual (`loja_virtual`)

| Campo | Valor |
|---|---|
| Arquivo | `loja_virtual.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ferramentas` |
| Opção | Loja virtual (`loja_virtual`) |
| Conceito | Uma fachada de loja com toldo dentro de uma tela de notebook. |
| Composição | Notebook aberto, fachada saindo da tela. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ferramentas/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma fachada de loja com toldo dentro de uma tela de notebook. Notebook aberto, fachada saindo da tela. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-24 — CRM (`crm`)

| Campo | Valor |
|---|---|
| Arquivo | `crm.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ferramentas` |
| Opção | CRM (`crm`) |
| Conceito | Um quadro com fichas de contato em três colunas. |
| Composição | Quadro frontal levemente girado. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ferramentas/` |

**Prompt:**

> Ilustração 3D de um único objeto: um quadro com fichas de contato em três colunas. Quadro frontal levemente girado. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-25 — Outras ferramentas (`outras`)

| Campo | Valor |
|---|---|
| Arquivo | `outras.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ferramentas` |
| Opção | Outras ferramentas (`outras`) |
| Conceito | Uma grade de quatro blocos de aplicativos lisos, com um deles em destaque. |
| Composição | Grade 2×2 em perspectiva. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ferramentas/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma grade de quatro blocos de aplicativos lisos, com um deles em destaque. Grade 2×2 em perspectiva. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-26 — Nenhuma ferramenta específica (`nenhuma`)

| Campo | Valor |
|---|---|
| Arquivo | `nenhuma.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ferramentas` |
| Opção | Nenhuma ferramenta específica (`nenhuma`) |
| Conceito | Uma mesa vazia e limpa com um único bloco iluminado. |
| Composição | Vista isométrica com bastante respiro. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ferramentas/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma mesa vazia e limpa com um único bloco iluminado. Vista isométrica com bastante respiro. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-27 — Auxiliando minha equipe (`auxiliar_equipe`)

| Campo | Valor |
|---|---|
| Arquivo | `auxiliar_equipe.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ajuda` |
| Opção | Auxiliando minha equipe (`auxiliar_equipe`) |
| Conceito | Duas canecas e um notebook em uma mesa compartilhada, com um cartão de sugestão ao lado. |
| Composição | Vista isométrica, cartão iluminado. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ajuda/` |

**Prompt:**

> Ilustração 3D de um único objeto: duas canecas e um notebook em uma mesa compartilhada, com um cartão de sugestão ao lado. Vista isométrica, cartão iluminado. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-28 — Executando tarefas repetitivas (`tarefas_repetitivas`)

| Campo | Valor |
|---|---|
| Arquivo | `tarefas_repetitivas.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ajuda` |
| Opção | Executando tarefas repetitivas (`tarefas_repetitivas`) |
| Conceito | Três caixas iguais percorrendo uma trilha circular. |
| Composição | Trilha vista de cima em perspectiva. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ajuda/` |

**Prompt:**

> Ilustração 3D de um único objeto: três caixas iguais percorrendo uma trilha circular. Trilha vista de cima em perspectiva. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-29 — Conectando minhas ferramentas (`conectar_ferramentas`)

| Campo | Valor |
|---|---|
| Arquivo | `conectar_ferramentas.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ajuda` |
| Opção | Conectando minhas ferramentas (`conectar_ferramentas`) |
| Conceito | Um adaptador com três cabos de formatos diferentes ligados. |
| Composição | Adaptador central, cabos em leque. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ajuda/` |

**Prompt:**

> Ilustração 3D de um único objeto: um adaptador com três cabos de formatos diferentes ligados. Adaptador central, cabos em leque. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-30 — Ajudando a interpretar informações (`interpretar_informacoes`)

| Campo | Valor |
|---|---|
| Arquivo | `interpretar_informacoes.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ajuda` |
| Opção | Ajudando a interpretar informações (`interpretar_informacoes`) |
| Conceito | Uma lupa sobre um gráfico, com a parte ampliada mais simples e clara. |
| Composição | Gráfico deitado, lupa à frente. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ajuda/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma lupa sobre um gráfico, com a parte ampliada mais simples e clara. Gráfico deitado, lupa à frente. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-31 — Automatizando parte de um processo (`parte_processo`)

| Campo | Valor |
|---|---|
| Arquivo | `parte_processo.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ajuda` |
| Opção | Automatizando parte de um processo (`parte_processo`) |
| Conceito | Uma corrente de cinco elos com dois elos do meio iluminados. |
| Composição | Corrente na diagonal. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ajuda/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma corrente de cinco elos com dois elos do meio iluminados. Corrente na diagonal. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

#### BLD-AUTOMACAO-32 — Preciso entender quais possibilidades existem (`entender_possibilidades`)

| Campo | Valor |
|---|---|
| Arquivo | `entender_possibilidades.webp` |
| Serviço | Automação e Inteligência Artificial |
| Pergunta ou seção | `automacao_ajuda` |
| Opção | Preciso entender quais possibilidades existem (`entender_possibilidades`) |
| Conceito | Uma placa de caminhos com três setas lisas apontando para lados diferentes. |
| Composição | Placa centralizada, seta do meio iluminada. |
| Paleta | Grafite, branco e rosa #FF5BA8 |
| Proporção e tamanho | 1:1, 1024×1024 px, entregue em 512×512 |
| Status | Pendente (não gerada) |
| Local de armazenamento | `public/assets/builder/v2/automacao/automacao_ajuda/` |

**Prompt:**

> Ilustração 3D de um único objeto: uma placa de caminhos com três setas lisas apontando para lados diferentes. Placa centralizada, seta do meio iluminada. Materiais foscos em grafite e branco, com um só detalhe luminoso em rosa #FF5BA8. Luz suave de estúdio vinda de cima à esquerda, sombra curta, cantos arredondados, leitura clara em tamanho pequeno. Fundo transparente, objeto centralizado com 12% de margem, formato quadrado 1:1, 1024×1024 px. Sem textos, letras, números, logotipos ou marcas de terceiros. Sem robôs, cérebros, hologramas, circuitos ou pessoas.

### 3.6 Opções que reaproveitam uma imagem

| Opção | Imagem usada |
|---|---|
| `automacao_ferramentas` / `whatsapp` | A mesma de `automacao_canais` / `whatsapp` |
| `automacao_ferramentas` / `planilhas` | Cena de `sistemas_controle_atual` / `planilhas`, com o detalhe em rosa |
| `site_estrutura` / `promocoes_destaques` | Uma só para loja virtual e cardápio |

Tráfego, Design e as opções antigas de Site ficaram fora desta lista: já têm ícone próprio em código e conceito
desenhado nas artes guardadas (seção 2.3). Se os novos ícones forem aprovados, vale redesenhá-las no mesmo estilo.

## 4. Capturas reais (não devem ser geradas por IA)

| ID | O que falta | Tamanho | Destino | Status |
|---|---|---|---|---|
| CAP-01 | MZR Grafix: catálogo e produto, quando a loja for publicada | 1600×1000 e 600×1298 | `public/assets/projects/mzr-grafix/` | Aguardando publicação |
| CAP-02 | Eleve: tela de pedidos ou cardápio, sem dados de cliente | 1600×1000 | `public/assets/projects/eleve/` | Aguardando captura autorizada |
| CAP-03 | Prospekta: busca, sem dados reais de empresas | 1600×1000 | `public/assets/projects/prospekta/` | Aguardando captura autorizada |

## 5. Como colocar uma imagem no site

1. Salve no local indicado, com o nome da ficha.
2. Avise qual ID ficou pronto. A troca do ícone pela imagem é feita no componente, com largura e altura definidas
   para a tela não pular durante o carregamento.
3. Mude o status da ficha para "Pronta".

