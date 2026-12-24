# CONTENT-TODO — Conteúdo, assets e informações pendentes

> Rodada de **comunicação (copy)** da Home e do fluxo até o contato, feita com a skill `copychief`.
> Regra desta rodada: melhorar **como o que já foi definido é comunicado**, sem mexer em estratégia,
> modelo de negócio, Builder, categorias, perguntas ou funil. Nada foi inventado: tudo o que depende
> de material real está marcado no código com `[FUTURO …]` / `[PENDENTE …]` e listado aqui.

---

## 1. Como identificar pendências no código

- `[FUTURO CASE …]`, `[FUTURO MOCKUP …]` — comentários nos componentes que dizem onde entra a prova ou a
  imagem real (`app/projetos/page.tsx`). Na nova Home (26/11/2026): `[PENDENTE — CAPTURA REAL]` em
  `ProjectShowcase.tsx` (MZR Grafix), `PlatformsSection.tsx` e `features/site/data/home/homeProjects.ts`.
- `[PENDENTE — WHATSAPP OFICIAL]`, `[PENDENTE — PRAZO E WHATSAPP]` — pontos que só aparecem quando a Upgrade
  preencher a configuração (`lib/contact/siteContact.ts`).
- Variáveis de ambiente de contato (documentadas em `.env.example`, **vazias de propósito**). Todas são
  `NEXT_PUBLIC_*`: depois de preencher na Hostinger (painel → site → variáveis de ambiente), é preciso um novo
  build/deploy para o valor entrar no site.
  - `NEXT_PUBLIC_WHATSAPP_NUMBER` — WhatsApp oficial, só dígitos, com DDI e DDD (ex.: `5511999999999`).
    Quando preenchida: o atalho "Não sabe exatamente do que precisa? Fale com a Upgrade" (tela de serviços)
    aparece e abre a conversa; o rodapé mostra o WhatsApp com ícone; a tela de sucesso ganha "Continuar pelo
    WhatsApp"; a tela de erro de envio oferece o WhatsApp como plano B. **Enquanto vazia, o atalho não
    aparece** (antes ficava um botão cinza desativado, "em breve").
  - `NEXT_PUBLIC_CONTACT_EMAIL` — e-mail oficial (opcional). Aparece no rodapé; se for o único canal, vira o
    destino do atalho "Fale com a Upgrade".
  - `NEXT_PUBLIC_INSTAGRAM` — perfil oficial, `@perfil` ou o link (opcional). Mesmo comportamento do e-mail
    (preferência dos atalhos: WhatsApp → Instagram → e-mail).
  - `NEXT_PUBLIC_RESPONSE_TIME` — prazo **real** de retorno, já como trecho de frase (ex.: `em até 1 dia útil`
    é só o formato, não um prazo combinado). Quando preenchida: aparece na tela de sucesso e na FAQ.
    Enquanto vazia, nenhum prazo é prometido.
  - Tudo é lido em um único lugar: `lib/contact/siteContact.ts`.

---

## 2. Assets pendentes

Nenhuma imagem foi escolhida, baixada ou criada. Cada item abaixo é um pedido de asset para você escolher
ou produzir. Formato recomendado para imagens: **WebP ou AVIF** (com PNG de reserva se necessário), com
versão para desktop e para mobile quando a proporção muda.

### IMAGEM NECESSÁRIA — Como funciona: demonstração do Builder
- **Seção:** Home → "Como funciona" (na nova Home de 26/11/2026, o lugar natural é ao lado do processo
  "Da primeira conversa ao seu projeto no ar.", `#como-funciona`).
- **Tipo:** vídeo curto em loop (MP4/WebM, 8–15 s, sem áudio) **ou** 2–3 capturas reais do Builder.
- **Objetivo:** mostrar, em segundos, que o visitante monta o próprio Upgrade (diferencial do site).
- **Conteúdo ideal:** captura real da tela "Escolha o seu Upgrade" e do resumo "Seu Upgrade está quase
  pronto!", dentro de uma moldura de celular e/ou notebook. Sem dados de cliente real.
- **Proporção:** 16:10 no desktop (lado direito da seção ou abaixo dos passos); 4:5 ou 9:16 no mobile.
- **Prioridade:** alta.
- **Status:** aguardando decisão/produção.

### Home — "Projetos" (resolvido em 09/11/2026 com o que já existia)
- A seção deixou de ser um cartão de texto: mostra os dois cases reais (SM Design e Kai Hikari) com as mesmas
  capturas de `/projetos` (`public/assets/projects/<case>/desktop.webp` e `mobile.webp`), cada um levando ao
  seu trecho de `/projetos`. Nenhuma imagem nova foi criada ou capturada.
- **Ainda pendente (para um 3º case ou prova de outros serviços):** mockup/print real do projeto, com
  autorização do cliente. Para tráfego: um painel real (sem dados sensíveis) ou o criativo da campanha.
- **Prioridade:** média. **Status:** aguardando conteúdo real e autorização do cliente.

### VÍDEO NECESSÁRIO — Demonstração de cada case (`/projetos`)
- **Seção:** `/projetos` → área de mídia de cada case (SM Design e Kai Hikari).
- **Hoje:** capturas reais dos sites no ar (feitas em 08/11/2026), em
  `public/assets/projects/<case>/desktop.webp` (1600×1000) e `mobile.webp` (600×1298). São provisórias.
- **Tipo:** gravação de tela da navegação real, sem áudio. Sugestão: SM Design = filtro → produto → escolha
  de material → carrinho; Kai Hikari = cardápio → ficha do prato → sacola.
- **Formato:** 16:10 (a moldura do navegador), 1600×1000 ou 1920×1200, 15–30 s, em loop sem corte brusco.
  Exportar em MP4 (H.264) e, se possível, WebM; até ~4 MB por vídeo.
- **Como trocar:** coloque os arquivos em `public/assets/projects/<case>/` e preencha `media.video` do case em
  `features/projects/data/projects.ts` (`sources`, `label` e `autoplay`). A captura atual vira o pôster.
  Nada no componente muda.
- **Se o vídeo tiver narração:** precisa de legenda (arquivo `.vtt`), e o player ganha uma `<track>`. Gravação
  sem áudio dispensa.
- **Prioridade:** média (a página já funciona com as capturas).
- **Status:** aguardando gravação.

### CONTEÚDO PENDENTE — Site do Kai Hikari no ar (fora deste repositório)
- O site do Kai Hikari ainda mostra **9 marcadores** visíveis (auditoria de 09/11/2026):
  1. `[INSERIR NOME DO PRATO ASSINATURA]` (página inicial)
  2. `[INSERIR DESCRIÇÃO…]` do prato assinatura (página inicial)
  3. `[FOTO DO PRATO ASSINATURA]` (página inicial)
  4. `[INSERIR TEXTO SOBRE O AMBIENTE…]` (página inicial)
  5. `[FOTO DO AMBIENTE]` (página inicial)
  6. `[FOTO VERTICAL (preparo)]` (página inicial)
  7. `[FOTO DA EQUIPE / CHEF]` (página inicial)
  8. `[INSERIR RESUMO DA HISTÓRIA (origem, quem está por trás, o que move a casa)]` (página inicial)
  9. `[INSERIR INSTAGRAM]` (página inicial e `/menu`)
- Preencher em `src/config/site.ts` do projeto `kaihikari` (outro repositório).
- **Enquanto isso:** o botão "Ver projeto ao vivo" do Kai Hikari está desativado por dado
  (`liveLinkStatus: "finalizing"` em `features/projects/data/projects.ts`), com o selo "Projeto em finalização".
  Depois de preencher, troque para `"active"` (passo a passo em `docs/PROJECTS-CASES.md`).
- **Prioridade:** alta.

### IMAGEM NECESSÁRIA — Prova social (depoimentos e logos)
- **Seção:** Home (bloco novo depois de "Projetos", quando houver material).
- **Tipo:** depoimentos reais (texto, nome, cargo/empresa, foto opcional 1:1 de ~256 px) e/ou logos de
  clientes **autorizados** (SVG monocromático, ~32–40 px de altura).
- **Prioridade:** média/alta.
- **Status:** aguardando depoimentos e autorizações.

### IMAGEM NECESSÁRIA — Quem está por trás da Upgrade (autoridade)
- **Seção:** Home (bloco futuro, se você quiser).
- **Tipo:** foto real da equipe ou de bastidores do trabalho.
- **Proporção:** 3:2 (desktop), 4:5 (mobile).
- **Prioridade:** média. **Status:** aguardando decisão.

### Opcionais
- Ilustração/mockup por frente nos cards de "O que fazemos" (hoje usam ícone) — prioridade baixa.
- Arte própria para compartilhamento em redes (Open Graph 1200×630) — hoje é gerada por código
  (`app/opengraph-image.tsx`) — prioridade baixa.

---

## 3. Informações que ainda dependem de você

- **WhatsApp oficial** (e confirmar a mensagem inicial: "Olá! Vim pelo site da Upgrade e quero conversar
  sobre um projeto.").
- **Prazo médio de retorno** (só se existir um prazo real).
- **Projetos autorizados** para portfólio, com: cliente, segmento, desafio, solução, serviços usados e, se
  houver número verificável, o resultado. Mais: autorização de uso da imagem e do nome do cliente.
- **Resultados mensuráveis, depoimentos e logos autorizados.**
- **Localização / área de atendimento**, se for usada na comunicação.
- **Políticas comerciais ainda não definidas** (alimentam a FAQ, ver seção 4): contratação, tipos de projeto
  atendidos, prazos de entrega, preço.
- **Domínio de produção** (`NEXT_PUBLIC_SITE_URL`): o oficial é `https://somosupgrade.com.br` (sem www; o www redireciona). Falta só a variável estar com `https://` na Hostinger.
- **Confirmar textos** marcados como proposta: badge "Agência digital" (antes "Estúdio digital de
  performance"); a frase da FAQ "a equipe da Upgrade … continua a conversa com você".
- **Página de privacidade:** o link do formulário agora aponta para `/privacidade` (página existente). A
  revisão jurídica do conteúdo dela não faz parte desta rodada.

---

## 4. FAQ — aguardando definição

Já respondidas na Home (são fatos do produto): combinar serviços; "Ainda não sei"; quantidade de perguntas;
editar antes de enviar; o que acontece depois de enviar.

**Não publicadas** porque dependem de política sua. Responda e elas entram:
- A Upgrade atende quais tipos de projeto?
- Como funciona a contratação?
- Quanto custa / como é definido o valor?
- Qual o prazo de entrega de um projeto?

(Opcional depois: marcar a FAQ com dados estruturados `FAQPage` para SEO.)

---

## 5. `/projetos` (publicada com 2 cases em 08/11/2026)

A página tem os dois cases reais (SM Design e Kai Hikari): intro com índice, um case por seção (necessidade,
o que construímos, "Na tela" × "Nos bastidores", CTA para o site ao vivo; sem nomes de ferramentas) e o CTA final para o
Builder. O que foi conferido em cada case: `docs/PROJECTS-CASES.md`.

Ainda pendente:
- vídeos de demonstração (seção 2, "Vídeo necessário");
- resultados com número verificável (só entram com dado real e autorização do cliente);
- páginas individuais de cada case ("Ver detalhes") — fora do escopo atual;
- resultados de tráfego pago — decididos para outra área (provas sociais/página própria), não aqui.

---

## 6. Observação (não alterada)

O aviso de cookies ocupa cerca de metade da tela no celular na primeira visita, sobre a Home e o Builder.
Não foi mexido por ser componente de privacidade; vale uma versão compacta no mobile numa próxima rodada.

---

## 7. Registro de copy (antes → depois → motivo)

| Onde | Antes | Depois | Motivo |
|---|---|---|---|
| Hero — headline | "Um upgrade real na presença digital da sua empresa." | **Mantida** | Funciona como frase de posicionamento da marca; a clareza passa a vir do subtítulo |
| Hero — subtítulo | "Sites, tráfego pago e design trabalhando juntos — com um processo claro do primeiro clique ao projeto entregue." | "Sites, tráfego pago, design e social media para a sua empresa. Escolha o que precisa, responda poucas perguntas e monte o seu Upgrade." | Clareza: o que faz, para quem e o que dá para fazer no site; o Builder vira o diferencial |
| Hero — selo | "Estúdio digital de performance" | "Agência digital" | Coerência com "Agência Upgrade"; "performance" promete resultado sem prova |
| Hero — microcopy do CTA | (não existia) | "Poucas perguntas · você revisa tudo antes de enviar" | Reduz incerteza antes do clique, só com fatos do fluxo |
| CTA principal | "Monte seu Upgrade" | **Mantido** em header, hero, "Como funciona" e CTA final | Conceito da marca |
| O que fazemos — apoio | "Três frentes, um projeto só — escolhida no Builder, configurada em poucos minutos." | "Três frentes que você pode contratar separadas ou combinar no mesmo projeto." | Clareza e concordância; fala da combinação |
| O que fazemos — cards | Lista de itens ("Sites, landing pages, lojas virtuais e sistemas.") | Nome da frente + o que fazemos + "Para quê" + "Quando faz sentido" | Benefício e momento de uso |
| Como funciona | (não existia) | 4 passos reais + frase sobre o Builder ("em vez de um formulário igual para todo mundo, você monta o seu Upgrade") | O Builder como diferencial; deixa o fluxo fácil de entender |
| Projetos (teaser) | "Os primeiros cases da Upgrade estão a caminho — em breve, projetos reais entregues pela agência aparecem aqui." | "Estamos organizando os primeiros projetos para publicar aqui, com o desafio de cada cliente e a solução da Upgrade." | Honesto, sem prometer data |
| FAQ | (não existia) | 5 perguntas respondidas com fatos do produto | Tira dúvidas que travam o clique |
| CTA final | "Pronto para dar o próximo passo?" | "Pronto para montar o seu Upgrade?" + frase de apoio | Diz qual é o passo |
| `/projetos` | "Página institucional provisória. …" | Texto honesto + botão "Monte seu Upgrade" | Tira o texto de bastidor e dá saída ao visitante |
| `/projetos` (08/11/2026) | Texto honesto "Estamos organizando os primeiros projetos…" | Intro "Dois negócios diferentes. Duas soluções sob medida." + 2 cases + "Seu projeto pode ser o próximo." | Os cases reais existem; a página vira prova de capacidade |
| Projetos (teaser da Home, 08/11/2026) | "Estamos organizando os primeiros projetos para publicar aqui…" | "Uma loja virtual de motocross e um cardápio digital com pedido online: veja o que cada negócio precisava e o que a Upgrade construiu." | A frase antiga deixou de ser verdade |
| Formulário — título | "Deixe seus dados para analisarmos seu projeto." | "Falta pouco: deixe seus dados para a Upgrade analisar o seu projeto." | Progresso e clareza |
| Formulário — aviso | Sem link | Com link para a Política de Privacidade | Confiança; link funcional |
| Sucesso — próximo passo | "Próximo passo: nossa equipe vai analisar seu projeto e entrar em contato em breve." | "O que acontece agora: a equipe da Upgrade analisa o que você montou e entra em contato pelos dados que você informou" (+ prazo e WhatsApp só se configurados) | Expectativa clara sem prazo inventado |
| Opção "Outro" (Tráfego e Design) | só "Outro" | + "Algo diferente das opções acima. A Upgrade conversa com você sobre os detalhes." | Explica o que acontece com a resposta; ids e lógica intactos |
| Botão da tela de serviços | tooltip "Canal de contato — Etapa 9+" | "Canal de contato em breve" (botão preparado para o WhatsApp) | Remove texto de bastidor |
| SEO — description | Repetia o subtítulo antigo | "A Upgrade cria sites, gerencia tráfego pago e cuida de design e social media. Escolha o que a sua empresa precisa e monte o seu Upgrade." | Diz o que a agência faz |
| Menu | Início · Projetos | Início · **Como funciona** · Projetos | Orientação rápida |

---

## 8. Pendências do dono — rodada de correções da auditoria (09/11/2026)

Nada abaixo foi inventado nem publicado vazio. Cada item só entra no site quando você fornecer o material.

- **WhatsApp oficial** — falta somente informar o número em `NEXT_PUBLIC_WHATSAPP_NUMBER` (Hostinger → site →
  variáveis de ambiente, só dígitos com DDI e DDD, ex.: `5511999999999`) e fazer um novo deploy. Com isso,
  ligam sozinhos: o atalho "Fale com a Upgrade" do Builder, o WhatsApp no rodapé, "Continuar pelo WhatsApp" na
  tela de sucesso e o plano B na tela de erro. Opcionais no mesmo lugar: `NEXT_PUBLIC_CONTACT_EMAIL` e
  `NEXT_PUBLIC_INSTAGRAM`.
- **Kai Hikari** — preencher os 9 marcadores `[INSERIR…]` (seção 2) no projeto `kaihikari` e depois trocar
  `liveLinkStatus` para `"active"` (passo a passo em `docs/PROJECTS-CASES.md`).
- **Provas de tráfego pago, design e social media** — não há material real no projeto, então nenhuma seção foi
  criada (seção vazia ou "em breve" seria pior). Tipo de prova útil: tráfego = um criativo veiculado e/ou print
  de painel sem dados sensíveis; design = uma identidade aplicada (logo + aplicações); social = uma grade real
  de posts. Sempre com autorização do cliente. Lugar natural quando existir: logo depois de "Projetos" na Home.
- **Depoimentos** — uma frase real de cada cliente (SM Design e Kai Hikari), com nome, cargo/empresa e
  autorização. Lugar natural: dentro de cada case em `/projetos` e um destaque na Home.
- **"Quem está por trás"** — não existe nome, foto, bio, cidade ou tempo de mercado no projeto, então nada foi
  publicado. Se quiser: foto real (3:2 no computador, 4:5 no celular) + 2 ou 3 linhas de bio. Lugar natural:
  bloco discreto antes do CTA final da Home.
- **[RESOLVIDO em 23/12/2026] Privacidade (`/privacidade`):** citar ou não os nomes dos fornecedores e
  corrigir a menção à hospedagem (Vercel × Hostinger). Nesta rodada só entrou uma correção técnica que não
  depende dessa decisão: `/privacidade` e `/projetos` passaram a ter título e descrição próprios ao serem
  compartilhados (antes herdavam os da Home). O texto da página não mudou.

---

## 9. Nova Home (26/11/2026) — o que ainda depende de material ou decisão

Nada abaixo foi inventado. Onde falta material, a Home mostra um placeholder identificado (no código e na
tela) ou simplesmente não mostra o recurso.

### Contato (prioridade alta)
- **Canal oficial** (`NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_INSTAGRAM` ou `NEXT_PUBLIC_CONTACT_EMAIL`).
  Sem ele, o "Prefere conversar diretamente? Fale com a Upgrade." do CTA final **não aparece**, e a coluna
  Contato do rodapé leva ao Builder. Observação: o rodapé do site do Kai Hikari já cita o Instagram
  `@agenciaupgrade.ofc` — se esse for o perfil oficial, basta preencher `NEXT_PUBLIC_INSTAGRAM` (não foi
  preenchido aqui porque o dado tem de vir de você).

### Capturas e vídeos
- **[PENDENTE — CAPTURA REAL] MZR Grafix** (portfólio da Home). Hoje: logo oficial branca sobre preto, com a
  legenda "As telas reais da loja entram aqui quando ela for publicada." Quando a loja for publicada: captura
  do catálogo (computador, 1600×1000) e de um produto (celular, 600×1298), em
  `public/assets/projects/mzr-grafix/`, e trocar `media` em `features/site/data/home/homeProjects.ts` para
  `kind: "capture"`. Pedir também o vetor (SVG) da logo à SM Design, se quiser a marca maior.
- **[PENDENTE — CAPTURA REAL] Upgrade Negócios** (plataformas). Hoje o visual é o mapa de módulos com status
  (não é uma captura). Ideal: 1–2 capturas reais do painel (pedidos, cardápio), sem dados de cliente, 16:10.
- **[PENDENTE — CAPTURA REAL] Prospekta** (plataformas). Hoje: exemplo ilustrativo rotulado, com empresas
  fictícias. Ideal: captura real da busca e de um lead, sem dados reais de empresas, 16:10.
- **Security Control:** a visualização é uma demonstração rotulada. Uma captura real do painel só faz
  sentido depois da implantação, e sem eventos reais visíveis.
- **Vídeos dos cases** (SM Design e Kai Hikari): continuam pendentes (seção 2); a Home usa as mesmas capturas.

### Links e páginas futuras (destinos provisórios hoje)
- Menu "Serviços", "Soluções", "Sobre" e "Contato" apontam para seções da Home. Quando existirem landing pages
  (sites, e-commerce, sistemas, tráfego, design e social media, Upgrade Negócios, Prospekta, cases), troque os
  destinos em `features/site/data/home/homeLinks.ts` / `platforms.ts` (campo `href`).
- "Conhecer o Upgrade Negócios" e "Conhecer o Prospekta" abrem os detalhes no próprio painel até as páginas
  existirem.
- Kai Hikari: continua "Projeto em finalização" (9 marcadores `[INSERIR…]` ainda no ar em 26/11/2026).

### Decisões suas
- **[RESOLVIDO na 2.0] Caminho "Sistemas Personalizados" no Builder** — hoje é o serviço Sistemas Sob Medida. Antes: proposta pronta em `docs/DECISIONS.md` ("Nova Home"),
  não implementada: precisa da arte da 4ª carta do seletor e do seu ok para o seletor com 4 opções.
- **Status das plataformas:** conferidos na documentação de cada projeto (Upgrade Negócios em 24/10/2026).
  Se algo mudou (ex.: estoque ligado num cliente, agendamento com cliente real), atualize
  `features/site/data/home/platforms.ts`.
- **Microcopy proposta** (não veio no briefing; confirme ou troque em `homeContent.ts`): faixa de frentes do
  Hero; "Cada caminho abre o Builder da Upgrade já na área certa…"; a dica do card de sistemas; os exemplos
  "Na prática" dos diferenciais; a descrição curta do rodapé; os textos "Situação atual" das plataformas.

## 10. Hero UPGRADE CORE (26/11/2026) — microcopy e pendências

- **[MICROCOPY A APROVAR] Indicador de rolagem do palco.** Hoje ele é só a trilha + pulso, **sem texto**
  (padrão da direção de arte, Seção 1.7). Se quiser uma palavra (sugestão neutra: "Role"), defina em
  `SCROLL_INDICATOR_LABEL` (`features/site/hero-core/components/HeroCoreStage.tsx`); o estilo já existe
  (12 px, caixa alta, `--ds-color-text-secondary`, 12 px abaixo do "V").
- **Alinhamento do texto da Hero no desktop:** aplicado **centralizado** no eixo da logo (recomendação da
  direção de arte, Seção 1.6). Se preferir a coluna à esquerda também no desktop, é só remover o bloco
  `@media (min-width: 900px)` de `.heroContent`/`.heroTitle`/… em `HeroSection.module.css`.
- **Logo vetorial:** a Hero usa a reconstrução vetorial fiel (`docs/brand/LOGO-VECTOR.md`). Se a agência tiver
  o arquivo vetorial original (AI/SVG/PDF), ele substitui a reconstrução e as cores calibradas do 3D devem
  ser conferidas de novo (ΔE2000, `docs/DECISIONS.md`, "Hero Upgrade Core").

---

## 11. Upgrade 2.0 (23/12/2026) — pendências

### Decisões suas
- **"Apresentações comerciais"** aparece no briefing, mas não tem caminho no Builder. Vira opção de Design ou fica fora?
- **Security Control:** saiu da Home. Volta, vira página própria ou é retirado de vez?
- **Eleve:** confirmar o nome público e se o site pode levar a `eleve.somosupgrade.com.br`.
- **Assistente inteligente:** aparece como possibilidade sujeita a avaliação. Confirmar se quer oferecer.
- **FAQ:** a Home diz que valor e prazo fazem parte da proposta. Faixa de preço, prazo médio, contratação e manutenção
  só entram com informação sua (seção 4).
- **[RESOLVIDO em 23/12/2026] Privacidade (`/privacidade`):** com o ok do dono, entraram Sistemas e Automação, Hostinger
  no lugar da Vercel e o Resend.
- **Privacidade, "Como exercer seus direitos":** falta um canal público de contato da Upgrade (seção 9).

### Material
- Canal de contato (seção 9). Sem ele o site leva só ao Builder.
- Capturas reais: MZR Grafix, Eleve e Prospekta (CAP-01 a CAP-03 em `docs/ASSETS-MANIFEST.md`).
- 112 imagens opcionais com prompt pronto, também no manifesto.

### Verificar
- **Limite de envios:** o formulário identifica o visitante pelo primeiro valor de `x-forwarded-for`, que um robô pode
  forjar se a Hostinger não o sobrescrever. É anterior à 2.0. Conferir no ambiente publicado.
- **`semver` dentro de `sharp`:** aviso moderado do `npm audit`, com correção disponível.
- Teste em celular físico (Android e iPhone).
- Kai Hikari: marcadores pendentes e botão ao vivo (seção 2).

---

## 12. Aviso por e-mail (Resend)
- [RESOLVIDO em 23/12/2026] Domínio verificado, migração rodada, variáveis cadastradas e envio testado no site publicado.
- [RESOLVIDO em 23/12/2026] O Resend está citado em `/privacidade`.
