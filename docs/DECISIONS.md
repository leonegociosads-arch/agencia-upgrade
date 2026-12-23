# DECISIONS — Registro de decisões do projeto

> Registro cumulativo de decisões já tomadas. Cada decisão nova (nas próximas fases) deve ser adicionada
> aqui com data e fase, nunca removida — apenas marcada como substituída se for revista.

Formato: `[Fase X] Decisão — justificativa`

---

## Produto e escopo

- **[Fase 1] O site não é apenas institucional** — funciona simultaneamente como site institucional,
  vitrine de capacidade da agência, experiência interativa, configurador de serviços, ferramenta de
  diagnóstico, sistema de captura de leads, qualificação comercial e entrada de um futuro mini-CRM.
- **[Fase 1] Nome da experiência é provisório** — "Meu Upgrade" ou "Monte seu Upgrade"; a escolha final
  fica pendente e não bloqueia as próximas fases.
- **[Fase 1] Quatro grupos de serviço iniciais** — Sites e Desenvolvimento; Tráfego Pago;
  Design/Social Media; "Ainda não sei o que preciso" (tratado como caminho de triagem legítimo, não
  como formulário genérico).

## Seleção e fluxo

- **[Fase 1] Seleção múltipla de serviços é obrigatória** — o usuário pode combinar quantos grupos de
  serviço quiser (ex.: Site + Tráfego Pago + Social Media) na mesma sessão. Nenhuma lógica do sistema
  pode assumir seleção única.
- **[Fase 1] Perguntas curtas e com propósito** — nenhuma pergunta existe "porque sim"; toda pergunta
  precisa influenciar complexidade, solução, estratégia, orçamento, prioridade comercial ou a próxima
  pergunta. Formulários longos são explicitamente rejeitados.
- **[Fase 1] Fluxo é reversível** — adicionar, remover, editar serviços e voltar a etapas anteriores são
  ações sempre disponíveis, não exceções tratadas à parte.
- **[Fase 1] Resumo do projeto é obrigatório antes da captura de dados** — o visitante revisa o que
  configurou antes de ser convidado a fornecer contato.
- **[Fase 1] Captura de contato acontece só na finalização** — nome, empresa, WhatsApp, e-mail e
  (opcionalmente) Instagram/site atual são pedidos apenas depois do resumo do projeto, nunca antes.
- **[Fase 1] Lead só existe oficialmente após envio dos dados de contato** — sessões anônimas e
  projetos em configuração não são leads; viram lead no momento da identificação.

## "Meu Upgrade" (conceito)

- **[Fase 1] "Meu Upgrade" funciona como carrinho, mas não pode parecer um carrinho de e-commerce** —
  sem iconografia, linguagem ou estética de loja online (sem "sacola", "checkout", "produto"). A
  metáfora é de montagem de projeto, não de compra de itens.

## Dados e persistência

- **[Fase 1] Supabase é a solução de persistência planejada** — para lead, projeto, serviços
  escolhidos, respostas, origem, eventos de navegação, lead score e status comercial. Implementação
  adiada para a Fase 13.
- **[Fase 1] Sessão anônima é uma entidade distinta do lead** — eventos de navegação e progresso no
  Upgrade Builder podem existir antes de qualquer identificação; o vínculo entre sessão e lead se dá no
  momento da conversão.
- **[Fase 1] Área administrativa protegida é planejada** — para visualização de leads pelo time da
  agência; implementação adiada para a Fase 16, mas já considerada na arquitetura de dados.

## Experiência visual e motion

- **[Fase 1] Referência conceitual é nodeck.online, sem cópia** — a referência é usada apenas como
  parâmetro de nível de interatividade, motion design e sensação premium. Layout, identidade, textos e
  elementos visuais do Nodeck não devem ser replicados.
- **[Fase 1] Mobile é prioridade real, não adaptação** — a experiência é pensada para mobile como
  cenário primário de uso, não apenas testada em mobile depois de pronta para desktop.
- **[Fase 1] Animação nunca pode prejudicar UX, performance, mobile ou acessibilidade** — motion design
  é aditivo; a funcionalidade essencial do fluxo precisa operar corretamente mesmo sem ele.
- **[Fase 1] Ordem de prioridade de construção é fixa**: UX → lógica → funcionalidade → responsividade
  → performance → UI → animação avançada. Decisões de UI e motion não podem anteceder a validação
  funcional do fluxo.

## Processo de construção

- **[Fase 1] Construção em fases sequenciais (36 fases definidas)** — cada fase tem escopo próprio;
  fases de UI final e motion design só ocorrem após o fluxo funcional (Upgrade Builder, Meu Upgrade,
  captura de lead) estar validado.
- **[Fase 1] Nesta etapa (Fase 1), nenhuma implementação de código foi feita** — apenas documentação
  conceitual e técnica (`PROJECT-OVERVIEW.md` e este arquivo). A Fase 2 não é iniciada automaticamente.

## Mapa de serviços (Fase 2)

- **[Fase 2] Catálogo final tem 4 entradas de topo e 9 serviços reais** — Sites e Desenvolvimento
  (Landing Page, Site Institucional, E-commerce, Sistema/Plataforma), Tráfego Pago (serviço único),
  Design/Social Media (Identidade Visual, Design para Redes Sociais, Gestão de Social Media, Criativos
  para Anúncios), além da entrada por diagnóstico "Ainda não sei o que preciso".
- **[Fase 2] "Site Institucional" e "Site Comercial" foram unificados em uma única categoria** — a
  diferença entre eles é de objetivo (credibilidade vs. geração de contato), não de estrutura, e será
  capturada por pergunta na Fase 3, não por categoria separada.
- **[Fase 2] "Site Premium/Interativo" não é uma categoria de site, é um tier transversal** —
  aplicável a qualquer um dos quatro tipos de site, evitando sobreposição com todas as outras
  categorias.
- **[Fase 2] "Tráfego Pago" é um serviço único no catálogo, não uma família de serviços separados por
  tipo de negócio ou abrangência geográfica** — tipo de negócio, objetivo (leads/vendas/WhatsApp/
  reconhecimento/remarketing), plataforma (Meta/Google) e abrangência geográfica serão perguntas dentro
  do serviço, definidas na Fase 3.
- **[Fase 2] "Design para Redes Sociais" e "Gestão de Social Media" são serviços distintos e
  normalmente não devem ser contratados juntos** — Design para Redes Sociais entrega apenas as artes
  (cliente publica sozinho); Gestão de Social Media já inclui o design como parte da publicação
  recorrente. A combinação dos dois é sinalizada como atípica, não bloqueada nesta fase.
- **[Fase 2] "Vídeos/Reels" não é categoria própria** — é um complemento transversal, anexável à
  Gestão de Social Media ou aos Criativos para Anúncios.
- **[Fase 2] "Pacotes de Conteúdo" não faz parte do catálogo lógico de serviços** — é uma forma de
  empacotamento comercial/precificação, a ser tratada em fase futura de pricing, não como serviço com
  identidade própria.
- **[Fase 2] Formatos de arte (post, story, banner, flyer, capa, thumbnail) nunca são serviços
  individuais** — são variações de formato dentro de "Design para Redes Sociais" ou "Criativos para
  Anúncios".
- **[Fase 2] "Ainda não sei o que preciso" funciona por diagnóstico de problema, não por formulário
  genérico** — cada problema relatado pelo visitante aponta para uma ou mais categorias já existentes
  do catálogo (relação muitos-para-muitos); a lógica de perguntas de triagem é conteúdo da Fase 3.
- **[Fase 2] Nomes internos com jargão devem ter explicação simples voltada ao cliente** — termos como
  "Landing Page", "Tráfego Pago" e "Criativos" são mantidos internamente, mas exigem tradução em
  linguagem simples na interface (requisito registrado para a Fase 18/19, sem implementação ainda).

## Perguntas e ramificações do Upgrade Builder (Fase 3)

~~**[Fase 3] Meta de 3 a 6 perguntas por serviço, com até 1–2 extras por ramificação** — aplicada a
  todos os fluxos; o único caminho que ultrapassa isso é o atalho "Pacote completo" em Design/Social,
  por somar 3 mini-fluxos completos, não por ser um único fluxo longo.~~ — **substituída na segunda
  correção da Fase 7** (ver "Correção de princípio — não existe quantidade padrão de perguntas" abaixo):
  mesmo uma faixa-alvo ("3 a 6") é rejeitada como meta numérica geral; o único critério válido é a
  quantidade mínima necessária para triagem comercial útil, decidida e aprovada individualmente por
  serviço, sem relação com o número de outro serviço.
- **[Fase 3] "Site Comercial" não é uma opção da primeira pergunta de Sites** — o objetivo comercial
  vs. institucional é capturado pela pergunta `inst_objetivo`, dentro do caminho Site Institucional,
  confirmando a unificação decidida na Fase 2.
- **[Fase 3] "Premium/Interativo" é capturado por uma pergunta transversal (`site_experiencia`)
  aplicada ao final de qualquer tipo de site**, não como uma opção da primeira pergunta — confirma o
  tratamento como tier definido na Fase 2.
- **[Fase 3] Tráfego Pago é um fluxo único e linear de 5 perguntas** — a pergunta "já anuncia?" e a
  pergunta "qual plataforma?" foram fundidas em uma só (`traf_ja_anuncia`) para eliminar uma pergunta
  sem perder informação.
- **[Fase 3] "Pacote completo" em Design/Social é um atalho de experiência, não um serviço** — ao ser
  escolhido, encadeia os mini-fluxos reais (Identidade Visual, Gestão de Social Media, Criativos para
  Anúncios) e adiciona os três como itens independentes e editáveis ao "Meu Upgrade".
- **[Fase 3] Vídeos/Reels não tem serviço próprio de destino** — a pergunta `video_finalidade` decide
  se o vídeo é anexado ao contexto de Gestão de Social Media, de Criativos para Anúncios, ou a ambos.
- **[Fase 3] Respostas logicamente idênticas são reaproveitadas entre mini-fluxos na mesma sessão**
  (ex.: "já tem identidade visual", "já tem site", "já anuncia") para evitar perguntas repetidas —
  vale apenas quando a pergunta é de fato a mesma, nunca para perguntas apenas parecidas.
- **[Fase 3] O diagnóstico ("Ainda não sei o que preciso") pergunta sobre problemas, nunca sobre
  serviços**, e sempre termina em uma recomendação explícita de combinação de serviços ou, no caso da
  opção "outro", em encaminhamento comercial manual sem recomendação automática.
- **[Fase 3] Toda recomendação entre serviços é uma sugestão não bloqueante** — aparece na confirmação
  ou no resumo do "Meu Upgrade", mas nunca impede o visitante de prosseguir sem aceitá-la.
- **[Fase 3] Progresso é comunicado por rótulo contextual + barra visual não numérica**, nunca por
  "pergunta X de Y", para preservar a sensação de "montar um projeto" em vez de "preencher formulário".
- **[Fase 3] Toda pergunta tem uma saída de incerteza** ("ainda não sei" / "não defini") quando a
  incerteza for uma resposta comercialmente plausível, para nunca travar o visitante.

## User Flow completo (Fase 4)

- **[Fase 4] Cada categoria de serviço (Sites, Tráfego Pago, Design/Social Media) aceita apenas uma
  configuração principal por projeto** — clicar numa categoria já configurada abre edição, nunca cria
  uma segunda instância. Isso substitui a permissão de repetição ilimitada registrada em
  `BUILDER-FLOWS.md` (Fase 3); a regra nova é a que vale a partir de agora. Criar múltiplas instâncias
  da mesma categoria (ex.: duas Landing Pages) fica fora de escopo, podendo ser revisto se houver
  demanda real.
- **[Fase 4] O fluxo não depende de o usuário passar pela Home** — entrada direta ao Builder (menu,
  seção da Home, campanha de tráfego, URL direta) é uma via de primeira classe, não uma exceção.
- ~~**[Fase 4] "Adicionar outro serviço" recebe o maior destaque visual na tela de conclusão de um
  serviço**, à frente de "Ver Meu Upgrade" e "Finalizar projeto"~~ — **substituída na revisão da Fase 4**
  (ver "Correção da Fase 4" abaixo): "Finalizar meu projeto" passou a ser o CTA principal, para não
  pressionar o usuário a configurar mais serviços do que veio buscar.
- **[Fase 4] Edição funciona em modo de rascunho**: alterações feitas durante a edição de um serviço só
  substituem a configuração anterior ao serem concluídas; "Cancelar edição" descarta o rascunho e
  preserva a configuração anterior intacta.
- **[Fase 4] Edição em cascata**: mudar uma resposta que invalida perguntas posteriores remove
  automaticamente apenas as respostas dependentes daquela mesma categoria; nenhuma outra categoria é
  afetada.
- **[Fase 4] Remoção de serviço exige uma confirmação simples de uma pergunta** ("Remover [Serviço] do
  seu Upgrade?"), sem fricção adicional. Projeto vazio após remoção desabilita "Finalizar projeto" e
  troca o CTA principal do Meu Upgrade por "Adicionar um serviço".
- **[Fase 4] Recomendações (entre serviços ou vindas do diagnóstico) aparecem no máximo uma vez por
  sessão para cada sugestão** — se descartadas, não voltam a ser exibidas automaticamente, evitando
  upsell repetitivo; o usuário sempre pode adicionar aquele serviço manualmente depois.
- **[Fase 4] Aceitar uma recomendação nunca pula as perguntas do serviço recomendado** — sempre abre o
  mini-fluxo real daquela categoria (reaproveitando respostas equivalentes já dadas), garantindo dados
  comerciais reais em vez de um item vazio.
- **[Fase 4] "Voltar" é sempre uma ação própria da interface do Builder**, não depende do botão nativo
  do navegador, e nunca apaga respostas de uma categoria diferente da que está sendo navegada.
- **[Fase 4] Nenhum erro (validação, envio, sessão) pode forçar o usuário a recomeçar o projeto do
  zero** — todo estado de erro carrega uma referência de retorno e preserva os dados já fornecidos.
- **[Fase 4] Persistência de sessão (sobreviver a F5/fechar o navegador) é uma expectativa de produto
  registrada para a Fase 14, não uma implementação desta fase** — o comportamento atual do código
  (perda de estado ao atualizar a página) é uma limitação conhecida, não o padrão final aceito.
- **[Fase 4] O fluxo lógico é idêntico em desktop e mobile; apenas a apresentação do "Meu Upgrade" muda
  de forma conceitual** (painel lateral no desktop vs. botão fixo com drawer/modal no mobile) — decisão
  visual definitiva fica para a Fase 7 (Wireframe) e Fase 20 (Responsividade).
- ~~**[Fase 4] Identificada divergência entre este User Flow e o Builder já implementado na Fase 3**
  (...) — pendência a resolver conscientemente antes da Fase 5, e não decidida a favor de um lado nesta
  fase.~~ — **resolvida na revisão da Fase 4** (ver "Correção da Fase 4" abaixo): a Fase 3 implementada
  passou a ser a fonte de verdade oficial; o User Flow foi corrigido para segui-la.

## Correção da Fase 4 — User Flow alinhado à Fase 3 implementada

- **[Fase 4 - revisão] A Fase 3 implementada é a fonte de verdade oficial das perguntas do Builder** —
  `lib/builder/config/site.ts`, `trafego.ts` e `design.ts` prevalecem sobre qualquer documento conceitual
  anterior (`BUILDER-FLOWS.md`, `BUILDER-QUESTIONS.md`) quando houver divergência. Esses dois documentos
  passam a ser registro histórico da proposta original, não referência ativa.
- **[Fase 4 - revisão] A entrada do Builder tem exatamente 3 categorias**: Site, Tráfego Pago, e Design +
  Social Media. Não existe uma quarta categoria de entrada. "Ainda não sei" deixa de ser uma categoria
  própria e passa a existir apenas como a opção `nao_sei` dentro da pergunta `site_tipo` (Site), com o
  único efeito prático de pular a pergunta `site_recursos`.
- ~~**[Fase 4 - revisão] Não existe, no Builder implementado, um sistema de diagnóstico por problema com
  recomendação automática** (...) Reintroduzi-la exigiria uma decisão consciente e uma extensão
  deliberada do Builder~~ — essa decisão foi tomada e depois **revertida na revisão final da Fase 5** (ver
  "Correção da Fase 5" abaixo): o diagnóstico automático foi testado, avaliado como excessivo para o
  objetivo do produto, e substituído por um link simples de contato ("Fale com a Upgrade"), sem pergunta
  nem recomendação.
- **[Fase 4 - revisão] CTA da tela de conclusão de serviço: "Finalizar meu projeto" é o principal;
  "Adicionar outro serviço" é secundário** — a experiência não deve pressionar o usuário a configurar
  mais serviços do que veio buscar; adicionar outro serviço continua fácil e visível, só não compete
  visualmente com finalizar.
- **[Fase 4 - revisão] Um serviço passa a fazer parte do "Meu Upgrade" automaticamente ao concluir seu
  mini-fluxo** — não existe um clique explícito e separado de "adicionar"; isso já corresponde ao
  comportamento real do Builder implementado (uma categoria só é considerada concluída quando não há
  mais perguntas pendentes).
- **[Fase 4 - revisão] Edição continua sendo um modo de rascunho temporário** (abre configuração
  existente → altera → confirma ou cancela → retorna para onde foi iniciada — Meu Upgrade ou Resumo),
  mas fica registrado que o `BuilderContext` atual **ainda não implementa** esse mecanismo (hoje grava
  cada resposta imediatamente e só permite desfazer um passo por vez). A extensão necessária está
  detalhada em `USER-FLOW.md` ("Incompatibilidades identificadas com o código") e não foi feita nesta
  tarefa — não é bloqueante para a Fase 5, mas é pré-requisito para implementar o "Meu Upgrade" e a
  edição real em código.
- **[Fase 4 - revisão] Nenhuma pergunta foi criada, removida ou alterada nesta correção** — o User Flow
  foi ajustado para descrever exatamente as perguntas já existentes em `lib/builder/config/`.
- ~~**[Fase 4 - revisão] Ponto em aberto, fora do escopo desta correção**: `PROJECT-OVERVIEW.md` e
  `SERVICES-MAP.md` (Fases 1 e 2) ainda descrevem 4 grupos de serviço com diagnóstico próprio~~ —
  **resolvido na Fase 5**: ambos os documentos foram corrigidos para 3 categorias + função auxiliar de
  diagnóstico (ver abaixo).

## Correção de escopo — 3 categorias + função auxiliar (Fase 5, primeira versão)

- **[Fase 5] A arquitetura oficial do Upgrade Builder tem exatamente 3 categorias principais**: Sites e
  Desenvolvimento, Tráfego Pago, Design/Social Media. Não existe e não deve existir uma quarta categoria
  de mesmo peso hierárquico. **(mantida — reafirmada na correção final abaixo)**
- ~~**[Fase 5] "Ainda não sei o que preciso" volta a existir, oficialmente, como função auxiliar** — "Me
  ajude a descobrir" — acessível como opção secundária na tela de escolha de categoria (...).
  Especificação completa em `docs/DIAGNOSTIC-RULES.md`.~~ — **substituída na correção final da Fase 5**:
  esse diagnóstico com pergunta e recomendação automática foi removido; `docs/DIAGNOSTIC-RULES.md` foi
  excluído. Ver "Correção da Fase 5" abaixo.
- **[Fase 5] `PROJECT-OVERVIEW.md`, `SERVICES-MAP.md`, `BUILDER-FLOWS.md`, `BUILDER-QUESTIONS.md` e
  `USER-FLOW.md`/`USER-FLOW-DIAGRAM.md` foram corrigidos** nos pontos em que tratavam "Ainda não sei"
  como quarta categoria — sem alterar o restante do conteúdo desses documentos.

## Regras de negócio e recomendações automáticas (Fase 5, primeira versão — em grande parte substituída)

- **[Fase 5] Todas as regras de negócio usam exclusivamente os campos já implementados** em
  `lib/builder/config/site.ts`, `trafego.ts` e `design.ts` — nenhuma pergunta nova foi criada para
  sustentar uma regra. **(mantida)**
- ~~**[Fase 5] Recomendações seguem 4 níveis de prioridade**: `PRIMARY`, `COMPLEMENTARY`, `OPTIONAL` e
  `WARNING`.~~ — **removida na correção final**: não existe mais motor de recomendação nem classificação
  de prioridade. `docs/RECOMMENDATION-RULES.md` foi excluído.
- ~~**[Fase 5] No máximo uma recomendação é exibida por vez** (...) com deduplicação por serviço-alvo.~~
  — **removida**: não há mais recomendações a deduplicar.
- **[Fase 5] Duplicidade em Design é checada no nível do serviço específico** (`identidade_visual`,
  `design_redes_sociais` etc.), nunca no nível da categoria inteira — **mantida**, mas agora relevante
  apenas para a regra de uma-configuração-por-categoria (Seção 4 de `USER-FLOW.md`), não para
  recomendação.
- **[Fase 5] Validações internas geram orientação consultiva, nunca bloqueiam o avanço** — **mantida**,
  reformulada em `docs/BUSINESS-RULES.md` (Seção 3) sem a taxonomia formal de tipos de recomendação.
- **[Fase 5] Classificação de complexidade interna usa 3 níveis (`LOW`/`MEDIUM`/`HIGH`) mais
  `UNDETERMINED`** — **mantida**, sem alteração.
- **[Fase 5] `PRICE_SIGNAL` e `LEAD_SCORE_SIGNAL` são apenas marcados, nunca pontuados ou precificados,
  e não influenciam a experiência do cliente nesta fase** — **mantida e reforçada** na correção final.
- ~~**[Fase 5] Regras que dependeriam de campos inexistentes (...) foram documentadas como "regras
  conceituais futuras"**~~ — **removida**: essas regras eram parte do motor de recomendação/orientação
  estratégica descartado; não fazem mais parte do escopo do Builder.

## Correção da Fase 5 — remoção do motor de recomendações e do diagnóstico avançado

- **[Fase 5 - correção] A Etapa 5 passa a se chamar "Regras de Triagem, Resumo e Entrega Comercial"** —
  seu objetivo é organizar o interesse do cliente (exibição condicional de perguntas, validação,
  resumo, preparação de dados), não analisar ou recomendar automaticamente.
- **[Fase 5 - correção] Nenhuma recomendação automática de serviço complementar existe no Builder** —
  nem entre categorias (ex.: Tráfego Pago após Site), nem dentro de uma categoria (ex.: Identidade
  Visual após Social Media). Se o cliente quiser mais de um serviço, adiciona manualmente pelo "Meu
  Upgrade".
- **[Fase 5 - correção] `docs/RECOMMENDATION-RULES.md` e `docs/DIAGNOSTIC-RULES.md` foram excluídos** —
  não tinham mais função no projeto; suas referências foram removidas ou corrigidas em todos os outros
  documentos.
- **[Fase 5 - correção] O diagnóstico avançado "Me ajude a descobrir" (pergunta + recomendação
  determinística de categoria) foi removido.** A única saída para o visitante indeciso é um link simples
  — "Não sabe exatamente do que precisa? Fale com a Upgrade" — que leva a contato humano direto, sem
  nenhuma pergunta ou recomendação.
- **[Fase 5 - correção] A análise estratégica e qualquer sugestão de serviço adicional ficam a cargo do
  atendimento humano da Upgrade**, sempre depois que o lead é recebido — nunca do Builder.
- **[Fase 5 - correção] Lógica de triagem (perguntas condicionais, dependências, validação, invalidação
  em cascata, edição, remoção, múltiplos serviços manuais, Meu Upgrade, resumo, sinais de complexidade e
  de preço) foi preservada integralmente** — nada disso é recomendação comercial, é organização da
  experiência.
- **[Fase 5 - correção] O resumo final apenas compila as respostas do cliente** — não analisa, não
  classifica, não sugere.
- **[Fase 5 - correção] O lead é considerado salvo (ou preparado para salvar) antes de qualquer
  redirecionamento a um CTA de WhatsApp** — para não perder o interesse do cliente caso ele não envie a
  mensagem. O CTA de WhatsApp é uma continuidade comercial planejada, não implementada nesta fase.
- **[Fase 5 - correção] Supabase continua planejado** para as Fases 12/13, sem mudança de direção.
- **[Fase 5 - correção] `PRICE_SIGNAL` pode continuar existindo internamente**, sem cálculo automático
  de preço nesta fase.
- **[Fase 5 - correção] Lead Score será tratado na Fase 15 e não influencia o Builder nesta fase** — os
  sinais já identificados (`LEAD_SCORE_SIGNAL`) permanecem apenas como metadados.

## Arquitetura técnica (Fase 6)

- **[Fase 6] Organização de código por feature** (`features/builder`, `lead`, `admin`, `analytics`,
  `motion`), com `lib/` reservado para infraestrutura cross-cutting (Supabase, repositórios, utils
  genéricos) — ver `docs/FOLDER-STRUCTURE.md`. Nenhum arquivo é movido nesta fase; a migração acontece
  na Fase 8.
- **[Fase 6] State management do Builder permanece React Context + `useReducer`** — Zustand ou outra
  biblioteca não foi adotada por falta de necessidade real (árvore de estado contida, volume de dados
  pequeno). Gatilho de revisão registrado em `TECHNICAL-ARCHITECTURE.md`, Seção 8.
  Se as próximas fases atingirem esse gatilho, revisar aqui antes de adicionar a dependência.
- **[Fase 6] Máquina de estados do Builder é um enum discriminado (`BuilderStep`) + `useReducer`** — não
  XState nem equivalente. Reavaliar apenas se o fluxo ganhar estados paralelos ou histórico profundo.
- **[Fase 6] Zod é recomendado exclusivamente para a fronteira de validação servidor/persistência**
  (dados de contato antes de gravar) — não para a validação interna das perguntas do Builder, que
  continua com funções próprias mais simples.
- **[Fase 6] React Hook Form + Zod são recomendados exclusivamente para o formulário de captura de
  lead** — as telas de pergunta do Builder (cards clicáveis) não usam essas bibliotecas.
- **[Fase 6] Camada de repositório (`lib/repositories/*`) isola todo acesso a dados** — a UI e as Server
  Actions nunca chamam Supabase diretamente; isso é o que permite trocar o backend sem reescrever a UI.
- **[Fase 6] Supabase terá clientes separados para navegador e servidor** (`lib/supabase/client.ts` e
  `server.ts`) — a service role key nunca é exposta ao cliente.
- **[Fase 6] Server Actions são o mecanismo principal para o envio do lead** — Route Handlers ficam
  reservados para casos que exigem um endpoint HTTP real (webhooks, integrações externas), nenhum
  previsto ainda.
- **[Fase 6] Persistência de sessão segue estratégia evolutiva**: `localStorage` versionado primeiro
  (Fase 14), sincronização com `session_id` no Supabase depois (Fase 13/14) — não implementado agora.
- **[Fase 6] Analytics passa sempre por uma função única `trackEvent()`** — nenhuma chamada direta a
  GA4/Meta Pixel/outra plataforma é permitida espalhada pelo código.
- **[Fase 6] Geração da mensagem de WhatsApp é uma função pura (`generateWhatsAppMessage`)**, separada
  do componente do botão que a usa.
- **[Fase 6] Animações (GSAP/ScrollTrigger/Lenis) só leem estado já commitado do Builder — nunca o
  escrevem.** Nenhuma lógica de dados pode depender de uma animação ter terminado. Bibliotecas de
  animação são carregadas sob demanda, nunca no layout raiz.
- **[Fase 6] `prefers-reduced-motion` é uma decisão arquitetural desde já** — a funcionalidade do
  Builder nunca pode depender de uma animação ter rodado.
- **[Fase 6] Modelo de dados da V1 embute `answers` como JSON dentro de `ServiceConfiguration`**, sem
  normalizar numa tabela `Answer` própria — reavaliar apenas se houver necessidade real de consultar
  respostas individuais entre projetos.
- **[Fase 6] `MyUpgrade` é modelado como um registro por `ServiceId` (no máximo 1 item por categoria)**,
  reafirmando em nível de tipo a decisão de "uma configuração ativa por categoria" já tomada na Fase 4.
- **[Fase 6] Toda lógica de regras do Builder (visibilidade, validação, invalidação, conclusão, resumo)
  é escrita como funções puras, sem React nem DOM** — é o que viabiliza testes isolados futuramente.
- **[Fase 6] Nenhuma biblioteca foi instalada e nenhum arquivo de código foi movido nesta fase** — esta
  fase é só planejamento; a execução começa na Fase 8.

## Wireframe funcional (Fase 7)

- **[Fase 7] Blocos da Home foram reduzidos de 6 para 5** — "Demonstração/experiência" não virou seção
  própria; foi fundida ao Hero e ao bloco de Prova de Capacidade, para manter ritmo e evitar página
  institucional longa. Estrutura final: Hero, Posicionamento, Serviços/Capacidades, Prova de Capacidade,
  CTA Builder repetido, Contato/Footer.
- **[Fase 7] "Adicionar outro serviço" reaproveita a tela de seleção de categoria (WF-03)** — não é uma
  tela nova; o único diferencial é o estado "Configurado" por categoria.
- **[Fase 7] Tipos de resposta realmente usados hoje são apenas `single_choice` e `multi_choice`** —
  "sim/não", "faixa de valor" e "texto curto" não correspondem a nenhuma pergunta do Builder atual
  (`faixa de valor` é explicitamente rejeitada, pois o Builder não pergunta orçamento). "Texto curto" é
  usado apenas na Captura de Contato (WF-10), que não é uma pergunta do Builder.
- **[Fase 7] Progresso confirmado como rótulo contextual + barra discreta não numérica** — decisão da
  Fase 3 aplicada concretamente ao wireframe da tela de pergunta (WF-04).
- **[Fase 7] Meu Upgrade é painel lateral recolhível no desktop e botão fixo + drawer/bottom sheet no
  mobile** — mesma estrutura de dados, apresentação diferente por plataforma (consistente com
  `TECHNICAL-ARCHITECTURE.md`, Seção 28).
- **[Fase 7] CTA do Resumo mantém o texto já decidido na Fase 4: "Seguir para contato"** — não foi criado
  um texto alternativo ("Receber retorno da Upgrade"), pois a captura de contato acontece imediatamente
  após o Resumo nesta arquitetura.
- **[Fase 7] Nenhuma informação interna (`complexity score`, `PRICE_SIGNAL`, `LEAD_SCORE_SIGNAL`, IDs) é
  exibida em nenhuma tela do wireframe** — confirmado explicitamente no Resumo (WF-09) e no Meu Upgrade
  (WF-06).
- **[Fase 7] CTA de WhatsApp na tela de confirmação (WF-11) é apenas um ponto reservado no wireframe** —
  sem geração de link ou integração; a função pura `generateWhatsAppMessage` (já desenhada na Fase 6)
  permanece não implementada.
- **[Fase 7] Abandono do Builder não usa confirmação/pop-up a cada tentativa de saída** — no máximo uma
  mensagem informativa ("Seu progresso ficará salvo neste dispositivo."), nunca um bloqueio recorrente.
- **[Fase 7] Inventário final do wireframe tem 13 telas/estados** (WF-01 a WF-13, ver
  `docs/WIREFRAME-SCREENS.md`) — nenhuma tela adicional foi identificada como necessária na revisão
  obrigatória dos 6 cenários.
- **[Fase 7] Nenhum código de produção, biblioteca ou integração foi alterado nesta fase** — apenas
  documentação (`WIREFRAME.md`, `WIREFRAME-FLOW.md`, `WIREFRAME-SCREENS.md`). A eventual página de
  protótipo visual (`/prototype`) mencionada no briefing não foi criada — fica como proposta para decisão
  consciente antes da Fase 8, não implementada automaticamente.

## Correção da Fase 7 — eliminação de ambiguidade sobre quantidade de perguntas

- **[Fase 7 - correção] O Builder não gera, nunca gerou e não deve gerar perguntas dinamicamente** —
  reafirmado explicitamente após uma ambiguidade de redação identificada em `docs/WIREFRAME-FLOW.md`
  (`WF-04 QUESTION x2-6` e o texto "varia por categoria/ramificação (2 a 6 perguntas)"), que sugeria
  quantidade indefinida decidida em tempo de execução. Essa redação foi removida e substituída por
  sequências explícitas por categoria.
- **[Fase 7 - correção] Quantidade exata de perguntas, fixada e documentada**: Site = 3 perguntas
  (`site_tipo`, `site_recursos`, `site_situacao`; 2 se `site_tipo = "Ainda não sei"`, pois
  `site_recursos` não é exibida); Tráfego Pago = 3 perguntas fixas, sempre (`trafego_negocio`,
  `trafego_destino`, `trafego_experiencia`); Design/Social Media = 3 perguntas por mini-fluxo individual
  (`design_servico` + 2 perguntas específicas do serviço escolhido), para qualquer um dos 5 serviços.
  Contagem lida diretamente de `lib/builder/config/site.ts`, `trafego.ts` e `design.ts` — nenhum número
  foi inventado nesta correção. ⚠️ **Tráfego Pago passou a ter 4 perguntas no "Alinhamento pré-Etapa 8"**
  (ver seção mais abaixo) — a contagem de 3 acima reflete o estado do código no momento em que esta
  correção foi escrita, não o estado atual.
- **[Fase 7 - correção] "Quero combinar serviços" concatena mini-fluxos fixos, não gera um fluxo
  arbitrário** — o total de perguntas nesse caminho é a soma determinística dos mini-fluxos fixos que o
  próprio usuário escolheu combinar, com deduplicação de campos compartilhados (ex.: `marca_identidade`).
  A variação de total nesse caminho vem exclusivamente da escolha manual do usuário sobre quais serviços
  combinar — nunca de uma decisão do sistema. ⚠️ **O rótulo "Quero combinar serviços" foi renomeado para
  "Montar um pacote" no "Alinhamento pré-Etapa 8"** (ver seção mais abaixo); o campo interno
  (`design_servico` = `quero_combinar_servicos`) não mudou.
- **[Fase 7 - correção] `docs/WIREFRAME.md`, `docs/WIREFRAME-FLOW.md` e `docs/WIREFRAME-SCREENS.md`
  foram corrigidos** para remover toda linguagem de quantidade variável/indefinida e para citar a
  contagem exata de perguntas por categoria, com referência direta a `lib/builder/config/*.ts` como fonte
  de verdade.
- **[Fase 7 - correção] Nenhuma pergunta foi criada, removida, renomeada ou teve suas opções alteradas
  nesta correção** — o trabalho foi exclusivamente de documentação, alinhando o wireframe ao que já está
  implementado desde a Etapa 3.

## Correção de princípio — não existe quantidade padrão de perguntas (Fase 7, segunda correção)

- **[Fase 7 - correção 2] Não existe quantidade padrão/fixa de perguntas por serviço.** A primeira
  correção da Fase 7 (acima) eliminou a ambiguidade de "quantidade variável decidida em tempo de
  execução", mas descreveu os números resultantes (3 para Site, 3 para Tráfego Pago, 3 por mini-fluxo de
  Design) de um jeito que podia ser lido como uma meta comum de "3 perguntas por serviço". Não é: cada
  número é uma coincidência de conteúdo entre serviços aprovados independentemente, não uma regra de
  arquitetura a ser replicada.
- **[Fase 7 - correção 2] Critério único e válido: a quantidade mínima necessária para gerar uma triagem
  comercial útil daquele serviço específico** — nem "meta de 3 a 6" (Fase 3, agora substituída), nem "3
  fixo", nem qualquer outro número-alvo geral. Um serviço futuro pode ter 2, 4 ou outra quantidade,
  desde que seja o mínimo suficiente para aquele caso.
- **[Fase 7 - correção 2] Toda pergunta deve ser definida e aprovada antes da programação** — reforça o
  que já valia desde a Fase 1 ("nenhuma pergunta existe porque sim"), agora explícito também como
  processo: primeiro aprova-se o conteúdo das perguntas, depois se programa o fluxo fixo correspondente.
- **[Fase 7 - correção 2] Depois de aprovado, o fluxo é executado exatamente como definido — reafirmação,
  não mudança, da regra já registrada na primeira correção da Fase 7**: o Builder não gera perguntas
  dinamicamente, não decide quantas perguntas fará em tempo de execução e não inventa perguntas com base
  em respostas.
- **[Fase 7 - correção 2] `docs/USER-FLOW.md`, `docs/WIREFRAME.md`, `docs/WIREFRAME-FLOW.md` e
  `docs/WIREFRAME-SCREENS.md` foram ajustados** para deixar claro que as contagens hoje documentadas
  (2–3 por mini-fluxo) são o retrato do que já foi aprovado, não uma meta numérica a preservar em
  serviços futuros.
- **[Fase 7 - correção 2] Nenhuma pergunta foi criada, removida ou alterada** — esta é, novamente, uma
  correção exclusivamente de redação/princípio, não de conteúdo do Builder. ⚠️ Isso mudou logo em
  seguida, no "Alinhamento pré-Etapa 8" abaixo, onde uma pergunta foi de fato adicionada (com aprovação
  explícita, antes de qualquer programação) — ver seção seguinte.

## Alinhamento pré-Etapa 8 — árvore visual oficial e reconciliação final

> Contexto: uma imagem ("Upgrade Builder — Árvore de Escolhas") foi apresentada como referência visual
> oficial da lógica do Builder, ao lado das Etapas 3, 4 e 7. A imagem revelou duas divergências reais
> entre o que estava aprovado e o que o negócio agora quer confirmar como padrão: uma pergunta nova no
> fluxo de Tráfego Pago, e uma mudança de rótulo em Design/Social Media. Diferente das fases anteriores,
> esta reconciliação **envolveu alteração de código**, com aprovação explícita do conteúdo antes da
> programação, lint e build executados em seguida.

- **[Alinhamento pré-Etapa 8] A imagem "Upgrade Builder — Árvore de Escolhas" é referência visual oficial
  da lógica do Builder**, ao lado de `docs/USER-FLOW.md`, `docs/USER-FLOW-DIAGRAM.md` e do código em
  `lib/builder/config/*.ts`. Em caso de conflito entre a imagem e o texto/código aprovado, o texto/código
  prevalece — a imagem existe para eliminar ambiguidade visual, não para substituir a fonte de verdade.
- **[Alinhamento pré-Etapa 8] Tráfego Pago ganhou uma quarta pergunta, `trafego_investimento`**:
  "Quanto pretende investir em anúncios por mês?", com opções `ate_1000`, `de_1000_a_3000`,
  `de_3000_a_5000`, `acima_5000`, `nao_sei`. Adicionada depois de aprovação explícita do conteúdo (a
  imagem e a instrução do alinhamento), antes de qualquer programação — não foi inventada durante o
  desenvolvimento. Fica marcada como `PRICE_SIGNAL` e, para os dois valores mais altos, também
  `LEAD_SCORE_SIGNAL` em `docs/BUSINESS-RULES.md`.
- **[Alinhamento pré-Etapa 8] `trafego_investimento` é uma exceção explícita e delimitada à regra "o
  Builder não pergunta orçamento"** (`docs/PROJECT-OVERVIEW.md`, `docs/USER-FLOW.md`) — a regra original
  proíbe perguntar o orçamento do **projeto/contrato com a Upgrade** (o que o cliente vai pagar pelo
  serviço), o que continua proibido. `trafego_investimento` pergunta o investimento em **mídia paga**
  (Meta Ads/Google Ads), informação operacional específica de Tráfego Pago, da mesma natureza de
  `site_recursos` para Site — não uma pergunta de orçamento geral, e não transformada em cálculo
  automático de preço. Essa distinção já existia na proposta conceitual original da Fase 3
  (`docs/BUILDER-QUESTIONS.md`, campo histórico `traf_investimento`), que também isolava investimento em
  mídia como pergunta própria de Tráfego Pago.
- **[Alinhamento pré-Etapa 8] O rótulo "Quero combinar serviços" foi renomeado para "Montar um pacote"**
  em Design/Social Media, por ser linguagem mais natural para o cliente. O campo interno
  (`design_servico`, valor `quero_combinar_servicos`) **não mudou** — troca de rótulo apenas, consistente
  com o princípio já registrado na Fase 6 ("id interno nunca muda; label pode ser ajustado a qualquer
  momento", `docs/TECHNICAL-ARCHITECTURE.md`, Seção 14). A segunda pergunta desse caminho também mudou de
  texto: "Quais serviços você quer combinar?" → "Quais serviços você quer incluir no seu pacote?".
- **[Alinhamento pré-Etapa 8] A descrição de "Edição de Vídeo" foi revisada** para reforçar que o serviço
  parte de materiais que o cliente já possui (vídeos, fotos) — a Upgrade não é apresentada como serviço
  de filmagem/captação presencial. A descrição em `docs/USER-FLOW.md` já estava correta; a descrição em
  `lib/builder/config/design.ts` foi ajustada para o mesmo padrão.
- **[Alinhamento pré-Etapa 8] Arquivos de código alterados**: `lib/builder/types.ts` (campo
  `trafego_investimento` em `TrafegoAnswers`), `lib/builder/config/trafego.ts` (nova pergunta, nova
  contagem de passos), `lib/builder/summarize.ts` (resumo inclui a nova resposta),
  `lib/builder/config/design.ts` (rótulos atualizados). Nenhum componente de UI precisou mudar — o motor
  já era orientado a configuração (Fase 1/6), então uma pergunta nova ou um rótulo novo não exigem
  alteração de tela.
- **[Alinhamento pré-Etapa 8] `npm run lint` e `npm run build` executados com sucesso após as mudanças**
  — sem erros de tipo, sem warnings novos. O projeto ainda não tem um framework de testes automatizados
  configurado (sem script `test` em `package.json`, sem arquivos de teste do projeto); lint + build
  (incluindo checagem de TypeScript) foi a verificação disponível. Adicionar testes automatizados para a
  camada de lógica pura do Builder (já preparada para isso desde a Fase 6, `docs/TECHNICAL-ARCHITECTURE.md`
  Seção 33) é uma recomendação para a Fase 8, não uma pendência desta reconciliação.
- **[Alinhamento pré-Etapa 8] `docs/USER-FLOW.md`, `docs/USER-FLOW-DIAGRAM.md`, `docs/BUSINESS-RULES.md`,
  `docs/WIREFRAME.md`, `docs/WIREFRAME-FLOW.md` e `docs/WIREFRAME-SCREENS.md` foram atualizados** para
  refletir a quarta pergunta de Tráfego Pago e o rótulo "Montar um pacote", incluindo a contagem exata,
  as tabelas de `PRICE_SIGNAL`/`LEAD_SCORE_SIGNAL`, e o exemplo de resumo final.
- **[Alinhamento pré-Etapa 8] Nenhuma categoria, regra de ramificação, navegação conceitual ou decisão de
  UX foi redesenhada** — a Etapa 8 continua não devendo redesenhar essas decisões; este alinhamento só
  ajustou o conteúdo de um fluxo (Tráfego Pago) e um rótulo (Design), ambos já registrados aqui antes de
  qualquer programação adicional.

## Estrutura inicial em Next.js (Fase 8)

> Primeira fase com implementação de código real. Detalhes completos em
> `docs/IMPLEMENTATION-STAGE-08.md`; aqui só as decisões formais.

- **[Fase 8] Migração de `lib/builder/` e `components/builder/` para `features/builder/*`
  executada** — exatamente a estrutura já planejada em `docs/FOLDER-STRUCTURE.md` (Fase 6), que
  reservava essa migração física para esta fase. Nenhum arquivo duplicado ficou para trás.
- **[Fase 8] Pendência crítica das Fases 4/6/7 implementada: separação real entre estado
  confirmado (`confirmedServices`) e rascunho de edição (`serviceDraft`/`editingService`)** —
  nenhuma ação além de `SAVE_SERVICE_DRAFT` escreve no estado confirmado; cancelar descarta o
  rascunho sem tocar no confirmado. Coberto por 18 testes unitários do reducer, incluindo os 7
  cenários obrigatórios do briefing desta fase.
- **[Fase 8] `CategoryId` foi renomeado para `ServiceId`** — só o nome do tipo; os valores
  internos (`site`, `trafego`, `design`) **não mudaram**. O briefing desta fase deu como exemplo
  ilustrativo os valores `site`/`traffic`/`design_social`, mas `docs/TECHNICAL-ARCHITECTURE.md`
  (Fase 6, já aprovada) havia fixado `ServiceId = "site" | "trafego" | "design"` — mantidos os
  valores já aprovados para não invalidar toda a documentação de conteúdo já escrita em cima
  deles. Se o negócio realmente quiser os ids em inglês, isso exige uma decisão consciente e
  separada (ver `docs/IMPLEMENTATION-STAGE-08.md`).
- **[Fase 8] Perguntas de Site, Tráfego Pago e Design/Social Media reescritas como dados
  declarativos (`Question[]`, com `condition` para visibilidade)** — sem alterar nenhum texto,
  opção ou comportamento já aprovado. O dispatcher "qual a próxima pergunta" continua usando
  funções dedicadas por serviço (não um único walker genérico), porque a ramificação de Design
  (combinação de serviços com deduplicação) não é representável como uma lista estática única sem
  perder a ordem correta — decisão de engenharia registrada, não uma limitação de conteúdo.
- **[Fase 8] Salvamento automático de um serviço NOVO ao concluir o mini-fluxo fica na camada de
  UI (efeito do componente), não no reducer** — o reducer nunca dispara ações sozinho; quem decide
  "está completo, pode salvar" e chama a ação é o componente, usando a função pura exportada
  `isDraftReadyToAutoSave`. Editar sempre exige confirmação explícita, nunca salva sozinho.
- **[Fase 8] Nova ação de reducer `EDIT_DRAFT_FIELD`, para reabrir uma pergunta específica já
  respondida dentro de um rascunho de edição** — sem isso, entrar em modo de edição de um serviço
  já completo não tinha como levar a uma pergunta específica para trocá-la (o dispatcher só sabe
  ir para "a próxima pergunta não respondida", que não existe se tudo já foi respondido). A tela
  de revisão de edição lista cada resposta com um link "Alterar" que aciona essa ação; a cascata de
  invalidação já existente é reaproveitada, não duplicada.
- **[Fase 8] Vitest é o framework de testes adotado** — nenhuma solução de teste existia no
  projeto; Vitest foi escolhido por rodar nativamente em TypeScript/ESM sem configuração de
  transpilação adicional. `@testing-library/react` não foi instalado — nesta fase só há testes de
  lógica pura (sem DOM), rodando em ambiente `"node"`.
- **[Fase 8] Remoção de serviço usa confirmação simples de navegador (`window.confirm`)** — a tela
  dedicada de confirmação (WF-08) fica para a construção da UI final (Fase 9+); usar uma tela
  elaborada agora seria antecipar decisão visual fora do escopo desta fase.
- **[Fase 8] `/admin` não foi criado** — o briefing permitia uma estrutura vazia "caso faça
  sentido"; como não haveria nenhum conteúdo real para proteger ainda, criar a rota vazia seria
  código morto. Fica para quando o painel administrativo (Fase 16) começar a ser construído.
- **[Fase 8] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada** — esta fase só transformou decisões já aprovadas em código; qualquer divergência
  encontrada durante a implementação foi registrada aqui, não corrigida silenciosamente.

## Motor do Upgrade Builder (Fase 9)

> Detalhes completos em `docs/IMPLEMENTATION-STAGE-09.md`; aqui só as decisões formais.

- **[Fase 9] Nova função central `getVisibleQuestions(serviceId, answers)`** consolida a
  introspecção de visibilidade já usada implicitamente desde a Fase 8 (`getServiceQuestions` +
  `isQuestionVisible`). Não substitui os dispatchers específicos por serviço
  (`getNextSiteQuestion`/`getNextTrafegoQuestion`/`getNextDesignQuestion`) como "qual é a próxima
  pergunta" — essa continuidade da decisão de arquitetura da Fase 8 foi reavaliada nesta fase e
  mantida, porque o combo de Design (`design_servico` reaproveitado em dois formatos — seleção
  única e depois lista) segue não sendo representável como uma única lista estática sem perder a
  ordem correta.
- **[Fase 9] `invalidateDependentAnswers` foi refatorada para reaproveitar uma função genérica,
  `invalidateAnswersForQuestions(questions, changedFieldId, answers)`**, que opera sobre qualquer
  `Question[]`, não apenas sobre as perguntas reais de um `serviceId`. Motivo: nenhum serviço real
  hoje tem uma cadeia de dependência de 3 níveis (A → B → C) para testar o comportamento recursivo
  pedido nesta fase; extrair a função genérica permitiu um teste isolado com uma cadeia fabricada,
  sem inventar uma pergunta real só para ter o que testar. O comportamento de produção não mudou.
- **[Fase 9] Progresso (`current`/`total`/`percentage`) passou a ser calculado por uma função do
  motor, `getProgress`, em vez de inline dentro de `QuestionRenderer`** — a conta em si
  (`draftHistory.length` vs. `estimateTotalSteps`) já existia desde a Fase 8; só mudou de camada,
  para não deixar regra de negócio dentro de um componente de UI (`docs/TECHNICAL-ARCHITECTURE.md`,
  Seção 6).
- **[Fase 9] Nova função de validação, `validateAnswer(question, value)`**, cobrindo só o que o
  briefing pediu: obrigatoriedade e "ao menos uma opção" em `multi_choice`. Tipos `boolean` e texto
  livre não foram implementados — nenhuma pergunta do catálogo já aprovado precisa deles (perguntas
  sim/não já são `single_choice`); teriam sido código morto.
- **[Fase 9] Dev guard novo, `validateBuilderConfig`, chamado uma vez em desenvolvimento** (efeito
  em `BuilderProvider`, nunca em produção) para detectar id de pergunta ou opção duplicados na
  configuração de dados. Detecção de ciclo de dependência ou de "condição aponta para pergunta
  inexistente" **não foi implementada** — `condition` é uma função opaca (`QuestionCondition`),
  não uma referência declarativa a outro campo, e não há como inspecioná-la estaticamente sem
  executá-la. Registrado como limitação conhecida, não como pendência a resolver na próxima fase.
- **[Fase 9] "Retomar edição na pergunta certa" (sugestão do briefing: abrir na primeira pergunta
  já respondida) não foi adotada literalmente** — a Fase 8 já havia implementado algo mais completo
  (tela de revisão com todas as respostas confirmadas de uma vez, cada uma com "Alterar" próprio),
  que já cumpre o objetivo real (previsibilidade da revisão) de forma mais direta que abrir numa
  única pergunta (primeira ou última). Mantido como estava, com a nova função `getVisibleQuestions`
  alimentando essa lista em vez de um filtro manual repetido.
- **[Fase 9] `single_choice` continua avançando sozinho ao clicar numa opção** (não existe botão
  "Continuar" separado para esse tipo) — comportamento que já existia desde a Fase 8, reavaliado
  contra a seção de "auto-advance" desta fase e mantido como está: já é simples, previsível e
  acessível (`<button>` nativo), sem necessidade de um mecanismo de configuração por pergunta.
- **[Fase 9] Ambiente de testes ganhou suporte a testes de componente**: `@testing-library/react` e
  `jsdom` foram adicionados como devDependencies (a Fase 8 havia deliberadamente deixado isso de
  fora, só com testes de lógica pura em ambiente `"node"`). O ambiente padrão do Vitest continua
  `"node"`; os arquivos `.test.tsx` que precisam de DOM declaram `// @vitest-environment jsdom` no
  próprio arquivo, em vez de mudar o ambiente padrão de toda a suíte.
- **[Fase 9] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada** — esta fase só implementou lógica funcional sobre decisões já aprovadas.

## Sistema Meu Upgrade (Fase 10)

> Detalhes completos em `docs/IMPLEMENTATION-STAGE-10.md`; aqui só as decisões formais.

- **[Fase 10] O "Meu Upgrade" é confirmado, nesta fase, como uma seção persistente do Builder, não
  um modal nem uma rota** — decisão já implícita desde a Fase 8, agora formalizada porque ela evita
  a necessidade de um mecanismo de `returnContext` para "voltar depois de editar" que o briefing
  desta fase cogitava: como o painel nunca sai da tela, salvar/cancelar uma edição só atualiza o que
  ele mostra, sem navegação de volta a lugar nenhum. Contrapartida aceita: a UI permite, na prática,
  ver "Editar" e "Remover" do mesmo item ao mesmo tempo em dois lugares (o painel e a tela de
  edição); a correção de consistência (Seção 9 do documento de implementação) foi feita no reducer,
  não eliminando essa sobreposição na UI.
- **[Fase 10] Correção real de bug: `REMOVE_SERVICE` agora limpa `activeService`/`editingService`/
  `serviceDraft` quando o serviço removido é o mesmo que está ativo/em edição no momento** — antes,
  remover pelo painel um serviço que estava sendo editado ao mesmo tempo deixava esses campos
  apontando para um item que não existe mais em `confirmedServices`.
- **[Fase 10] Nova função `hasPendingDraft(state)` não é `activeService !== null`** — logo após uma
  configuração NOVA salvar sozinha (Fase 8), `activeService` continua preenchido só para a tela de
  conclusão saber o que mostrar, com `serviceDraft` já vazio; tratar isso como "rascunho pendente"
  seria um falso positivo, bloqueando "Finalizar projeto" sem nenhum motivo real. A função considera
  pendente apenas uma edição aberta (`editingService` não-nulo) ou uma configuração nova com pelo
  menos uma resposta já dada.
- **[Fase 10] "Finalizar projeto" com rascunho pendente não é resolvido com `window.confirm`,
  nem bloqueando o botão silenciosamente** — abre um aviso inline com "Continuar edição"/"Descartar
  alterações", reaproveitando a mesma `cancelServiceDraft()` já usada em qualquer cancelamento
  (nenhuma lógica de descarte paralela). O reducer também recusa `FINALIZE_PROJECT` nessas
  condições, como segunda camada de garantia.
- **[Fase 10] `window.confirm` da remoção (decisão provisória da Fase 8) foi substituído por um
  componente real, `RemoveServiceDialog`** — não só por fidelidade ao WF-08, mas porque
  `window.confirm` não é automatizável de forma confiável nos testes de componente que esta fase
  exige. Ainda não é a UI final (sem *focus trap* completo), apenas deixou de ser um stub do
  navegador.
- **[Fase 10] Dois gaps reais da Fase 8 corrigidos**: (1) o botão de estado vazio do Meu Upgrade
  chamava `startNewService("site")` diretamente, em vez de levar ao seletor como o próprio texto do
  botão ("Adicionar um serviço") sugeria; (2) não existia nenhum "+ Adicionar outro serviço" visível
  quando já havia 1+ serviço confirmado — só havia o botão (desabilitado) de finalizar. Os dois
  contrariavam WF-06/WF-13 já aprovados; corrigidos nesta fase, não redesenhados.
- **[Fase 10] `BuilderProvider` ganhou uma prop opcional `initialState`, só para testes** — permite
  montar o Provider já num estado específico (ex.: "Site confirmado") sem precisar simular cliques
  por toda a árvore de perguntas em cada teste de componente do Meu Upgrade. Nunca usada em
  produção (o app real sempre monta a partir de `initialBuilderState`, o valor padrão do parâmetro).
- **[Fase 10] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada** — esta fase só implementou o gerenciamento dos serviços já confirmados.

## Resumo Final do Projeto (Fase 11)

> Detalhes completos em `docs/IMPLEMENTATION-STAGE-11.md`; aqui só as decisões formais.

- **[Fase 11] Não foi criada uma segunda função de lógica para o "resumo detalhado"** — analisada a
  função existente (`buildServiceSummary`, Fase 9), a diferença entre "resumo curto" (Meu Upgrade,
  Fase 10) e "resumo detalhado" (Resumo do Projeto, Fase 11) nunca foi uma diferença de dados, só de
  quantos itens a UI decide mostrar. `buildServiceSummary` já retornava a lista completa desde a
  Fase 9; a Fase 10 apenas cortava essa lista em 3 itens na camada de exibição
  (`MyUpgradeItem`). O Resumo do Projeto usa a mesma função, sem cortar. Evita "funções
  praticamente idênticas", como pedido no briefing desta fase.
- **[Fase 11] Duas novas funções paralelas, `buildProjectSummary` (DISPLAY SUMMARY) e
  `buildProjectSnapshot` (PROJECT SNAPSHOT)** — deliberadamente separadas (uma para apresentação,
  outra para dados), mas garantidamente consistentes entre si por lerem o mesmo
  `confirmedServices` e iterarem na mesma ordem (`Object.entries`, preserva a ordem de inserção,
  mesmo princípio já usado no Meu Upgrade da Fase 10).
- **[Fase 11] Novo campo `returnStep` em `BuilderState`, o "returnContext" pedido no briefing** — a
  Fase 10 havia decidido conscientemente não precisar de um mecanismo assim, porque o Meu Upgrade
  nunca saía da tela. O Resumo do Projeto é diferente (é uma tela própria, da qual se sai e para a
  qual se volta), então esse mecanismo passou a ser necessário de verdade nesta fase — implementado
  do jeito mais simples possível: um campo com dois valores possíveis
  (`"choosing_service"` | `"reviewing"`), não uma pilha de navegação genérica.
- **[Fase 11] Correção real encontrada no teste manual: o painel "Meu Upgrade" duplicava as ações
  de Editar/Remover da nova tela de Resumo do Projeto**, por ficar visível ao mesmo tempo (a
  decisão da Fase 10 de mantê-lo como seção persistente não previa uma segunda tela com as mesmas
  ações). Corrigido: o painel não é mais renderizado durante `"reviewing"`/`"contact"` — essas
  telas já têm sua própria forma de editar/remover/navegar. Nenhum teste automatizado pegou isso
  (cada teste de componente verificava seu próprio widget isoladamente) — foi o teste manual
  exigido nesta fase que revelou o problema.
- **[Fase 11] `buildServiceSummary` ganhou uma segunda camada defensiva de filtragem** (checagem
  explícita de `isQuestionVisible`, além de `value !== undefined`) e um aviso de desenvolvimento
  (`console.warn`, nunca em produção) para campo desconhecido em `answers` — nenhuma das duas é
  uma correção de bug encontrado; são defesas em profundidade pedidas explicitamente pelo briefing
  desta fase ("Filtragem", "Erros").
- **[Fase 11] Nova ação de reducer `CONTINUE_TO_CONTACT` e componente `ContactPlaceholder`** — só
  confirmam a transição para o estado `"contact"`; nenhum formulário real foi implementado (Etapa
  12).
- **[Fase 11] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada** — esta fase só implementou a revisão final sobre decisões já aprovadas.

## Captura e Validação do Lead (Fase 12)

> Detalhes completos em `docs/IMPLEMENTATION-STAGE-12.md`; aqui só as decisões formais.

- **[Fase 12] React Hook Form + Zod usados exatamente como já aprovado na Fase 6**
  (`docs/TECHNICAL-ARCHITECTURE.md`, Seção 18, especificamente para o formulário de contato) — duas
  dependências novas instaladas (`react-hook-form`, `zod`, mais `@hookform/resolvers` para o
  `zodResolver`). Zod instalado na versão 4 (mais recente disponível no momento), não a versão 3
  implícita na redação original da Fase 6 — a API usada (`z.object`, `.transform`, `.pipe`,
  `z.email()`) foi validada compatível.
- **[Fase 12] `leadDraft` vive num `LeadProvider` totalmente separado de `BuilderState`, montado ao
  lado de (não dentro de) `BuilderProvider`** — necessário porque o componente do formulário é
  desmontado/remontado pela própria navegação do Builder (`BuilderShell` troca de tela por
  `state.step`), e um estado local dentro do componente não sobreviveria a isso. `useState` simples
  (não um reducer), porque a única operação necessária é substituir o rascunho inteiro.
- **[Fase 12] `buildLeadPayload` recebe `LeadContactData` (já normalizado pelo schema) e
  `ProjectSnapshot`, e só monta a estrutura final** — nenhuma normalização é repetida ali. O
  `Project Snapshot` é recalculado a partir de `confirmedServices` no momento exato do submit, nunca
  guardado com antecedência, para nunca correr o risco de enviar uma versão desatualizada do
  projeto.
- **[Fase 12] Descoberta real: `mode: "onBlur"` + `reValidateMode: "onChange"` (o padrão do React
  Hook Form) não estava revalidando um campo de forma confiável nesta combinação de versões (RHF 7
  + `@hookform/resolvers` + Zod 4)** — reproduzido isoladamente antes de assumir que fosse um erro
  de implementação deste projeto. Corrigido com `trigger(field)` explícito no `onChange` de cada
  campo, disparado só quando aquele campo já tem um erro exibido. `@testing-library/user-event` foi
  adicionado como devDependency durante essa investigação (mais realista que `fireEvent` para
  simular digitação em formulários RHF), mas o problema raiz não era o método de teste — se
  confirmou reproduzível com ambos.
- **[Fase 12] O submit provisório aceita um `simulateFailure` acionável via `?simulateLeadFailure=1`
  na URL, só para permitir testar manualmente o estado de falha (WF-12) no navegador** — sem
  nenhuma outra forma de disparar uma falha real nesta fase (não existe backend ainda). Documentado
  explicitamente como conveniência de QA a ser removida quando a Etapa 13 acrescentar uma chamada
  de rede real.
- **[Fase 12] Texto de sucesso é "Projeto validado com sucesso.", não "Recebemos seu projeto."** —
  em qualquer ambiente (não varia por `NODE_ENV`), porque a razão de não afirmar recebimento não é
  sobre modo de build, é sobre a integração comercial real ainda não existir em nenhum ambiente
  desta fase.
- **[Fase 12] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada** — esta fase só implementou a captura e validação do lead sobre decisões já
  aprovadas.

## Infraestrutura Supabase (Fase 13)

> Detalhes completos em `docs/IMPLEMENTATION-STAGE-13.md`; aqui só as decisões formais.

- **[Fase 13] Estrutura implementada exatamente como já planejada nas Fases 1/6**
  (`docs/DECISIONS.md`, Fase 1/6; `docs/FOLDER-STRUCTURE.md`) — `lib/supabase/{client,server}.ts`,
  `lib/repositories/leads.ts`, `features/lead/actions/submitLead.ts` como Server Action (não Route
  Handler — decisão da Fase 6 mantida: "Server Actions são o mecanismo principal para o envio do
  lead"). Nenhuma estrutura paralela foi criada.
- **[Fase 13] Biblioteca instalada: `@supabase/supabase-js`** (cliente oficial). `@supabase/ssr` não
  foi instalada — ela existe para sincronizar sessão de autenticação via cookies, e este projeto
  ainda não usa Supabase Auth; adicionar essa dependência agora seria antecipar uma necessidade que
  não existe. Também instalado `server-only` (pacote oficial do React/Next), como trava adicional
  em `lib/supabase/server.ts` e `lib/repositories/leads.ts` contra importação acidental a partir de
  um Client Component.
- **[Fase 13] `server-only` precisou de um alias no Vitest** (`vitest.config.ts`, resolve.alias)
  apontando para a própria variante vazia (`node_modules/server-only/empty.js`) que o pacote já
  publica. Fora do bundler do Next (que resolve `server-only` como no-op via a condição de exports
  `"react-server"`), o pacote lança um erro incondicional — reproduzido isoladamente antes de mudar
  a configuração. A proteção real continua acontecendo no build do Next; o alias só evita que os
  testes quebrem por rodarem em Node puro.
- **[Fase 13] Apenas uma tabela criada agora: `upgrade_leads`** (nome sugerido no briefing desta
  fase, sem conflito com `docs/DATA-MODEL-CONCEPT.md`, que não define nomes de tabela). `Session`,
  `Project` e `Event` (entidades conceituais do modelo de dados) continuam fora de escopo — não
  avançar para CRM/Lead Score/Analytics nesta fase.
- **[Fase 13] `project` (o PROJECT SNAPSHOT) é gravado como uma coluna `jsonb` única**, não
  normalizado em tabelas próprias — mesma justificativa já registrada em
  `docs/DATA-MODEL-CONCEPT.md` para `ServiceConfiguration.answers` (volume pequeno, sem necessidade
  de consultar respostas individuais fora do contexto do lead).
- **[Fase 13] RLS habilitada em `upgrade_leads` sem nenhuma policy, mais um `revoke all` explícito
  para `anon`/`authenticated`** — com RLS ligada e zero policies, toda operação via chave anônima ou
  autenticada já é negada por padrão; o `revoke` é defesa em profundidade contra qualquer GRANT
  herdado do schema. Apenas a service role key (exclusiva do servidor) grava leads.
- **[Fase 13] `idempotencyKey` novo em `LeadPayload.meta`, gerado uma vez por `LeadProvider`**
  (`crypto.randomUUID()`, com um fallback simples se indisponível) e reutilizado em qualquer
  reenvio dentro da mesma sessão de página (ex.: "Tentar novamente" depois de uma falha). A coluna
  `idempotency_key` no banco tem constraint UNIQUE; uma violação de unicidade (Postgres `23505`) é
  tratada como sucesso do ponto de vista de quem enviou — o lead já existe.
- **[Fase 13] Segunda camada de validação criada no servidor: `leadPayloadSchema`, usada só dentro
  de `submitLead`** — não reaproveita `leadFormSchema` (que valida a ENTRADA bruta do formulário e
  normaliza) porque o formato que chega numa Server Action já é a SAÍDA normalizada; um schema que
  valida forma/sanidade da saída é uma responsabilidade genuinamente diferente, não uma duplicata
  ("evitar funções praticamente idênticas" continua valendo, e aqui as duas funções fazem coisas
  diferentes o bastante para justificar existirem separadas).
- **[Fase 13] O simulador local do submit (`features/lead/logic/submitLeadPayload.ts`, Fase 12) foi
  removido e substituído pela chamada real a `submitLead`** — exatamente como a Fase 12 já havia
  documentado ("removível quando a Etapa 13 acrescentar uma chamada de rede real"). Pelo mesmo
  motivo, a conveniência de QA `?simulateLeadFailure=1` também foi removida: com a chamada real,
  qualquer ambiente sem credenciais do Supabase já produz uma falha genuína e recuperável, sem
  precisar de um atalho de URL para ser testada manualmente. Os testes de componente que dependiam
  desse parâmetro agora mockam `submitLead` diretamente (`vi.mock`), um padrão mais correto para
  testar o `LeadForm` sem depender de rede/banco.
- **[Fase 13] Ausência de credenciais nunca quebra `next build`/`next dev`** — os clientes Supabase
  só são instanciados sob demanda (dentro de uma função, nunca no topo do módulo); o erro só ocorre
  quando uma operação real de banco é tentada, e nesse caso ele é logado no servidor e devolvido à
  UI como a mesma mensagem genérica de falha já usada na Fase 12 ("Não conseguimos enviar agora.
  Seus dados continuam preenchidos.") — nunca escondido, nunca fingindo sucesso.
- **[Fase 13] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada; nenhum painel administrativo, Lead Score, analytics, WhatsApp ou e-mail reais foram
  implementados** — esta fase só preparou a infraestrutura de persistência do lead.
- **[Fase 13 - correção] A migração original esquecia o `GRANT` explícito para `service_role`** —
  descoberto ao testar a conexão real com o Supabase do usuário: RLS habilitada e `service_role` com
  o atributo `BYPASSRLS` não bastam sozinhos; sem um `GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.upgrade_leads TO service_role` explícito, o Postgres ainda nega no nível de privilégio de
  tabela (`42501 — permission denied`), antes mesmo de RLS entrar em jogo. Corrigido em
  `supabase/migrations/20260914000000_create_upgrade_leads.sql`. RLS e `GRANT` são duas camadas
  independentes no Postgres — lição registrada aqui para não repetir o mesmo esquecimento em
  futuras tabelas.

## Salvamento de Sessões e Abandono (Fase 14)

> Detalhes completos em `docs/SESSION-PERSISTENCE.md` e `docs/IMPLEMENTATION-STAGE-14.md`; aqui só
> as decisões formais.

- **[Fase 14] `sessionId` fica fora de `BuilderState`, como estado local do hook de persistência**
  — `docs/TECHNICAL-ARCHITECTURE.md` (Fase 6) esboçava um campo `sessionId` dentro do reducer, mas
  esse esboço é anterior à forma real que `BuilderState` tomou depois (Fase 8+). Nada na UI precisa
  ler `sessionId` reativamente hoje, e misturar uma preocupação de infraestrutura dentro do estado
  de negócio puro do Builder não trazia benefício concreto.
- **[Fase 14] `localStorage`, chave versionada `upgrade-builder:v1`, TTL de 7 dias** — exatamente a
  estratégia já planejada em `docs/TECHNICAL-ARCHITECTURE.md`, Seção 23, mantida sem mudança de
  direção.
- **[Fase 14] Validação em duas etapas separadas**: `validateStoredSession` (Zod — forma, version,
  TTL; descarta a sessão inteira só nesses casos) e `sanitizeRestoredSession` (coerência de negócio —
  serviceId desconhecido, edição sem rascunho, step incoerente; neutraliza só o campo afetado, nunca
  descarta a sessão inteira por um único valor ruim).
- **[Fase 14] Descoberta real durante o teste manual: um único debounce cobrindo Builder e
  `leadDraft` causava perda de dados** — um `setTimeout` agendado num efeito que só depende de
  `leadDraft` fecha sobre o `state` de quando foi agendado, não o de quando dispara; um refresh
  rápido depois de uma ação discreta (ex.: "Cancelar edição") podia perder exatamente essa mudança.
  Corrigido separando os dois auto-saves (Builder imediato, `leadDraft` com debounce de 300ms via
  `useRef` para sempre ler o `state` mais atual). Documentado em detalhe em
  `docs/SESSION-PERSISTENCE.md`, Seção 9.
- **[Fase 14] Sessão anônima no Supabase avaliada e não implementada** — sem consumidor real ainda
  (analytics é Fase 17); `buildAbandonmentSnapshot` prepara a estrutura conceitual sem conectá-la a
  nada. `session_id` também não foi adicionado a `upgrade_leads` pelo mesmo motivo — sem utilidade
  concreta hoje.
- **[Fase 14] `idempotencyKey` (Fase 13) não é persistida entre refreshes** — continua gerada uma
  vez por carregamento de página; como nada é enviado com a chave antiga antes de um refresh, isso
  não tem efeito colateral real.
- **[Fase 14] Sem sincronização multi-tab** — "a última gravação vence", limitação conhecida e
  aceitável (o briefing marcou isso como opcional).
- **[Fase 14] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada; nenhum Lead Score, admin, analytics completo, e-mail/WhatsApp finais ou UI/motion
  premium foram implementados** — esta fase só implementou persistência local e a preparação
  conceitual de abandono.

## Lead Score (Fase 15)

> Detalhes completos em `docs/LEAD-SCORE.md` e `docs/IMPLEMENTATION-STAGE-15.md`; aqui só as
> decisões formais.

- **[Fase 15] Sinais do `PRICE_SIGNAL`/`LEAD_SCORE_SIGNAL` originais (`docs/BUSINESS-RULES.md`)
  foram revisados, não reaproveitados literalmente** — vários campos que aquela tabela cita
  (`trafego_negocio`, `design_formato`, `social_necessidade`, uma pergunta de "abrangência")
  pertenciam a uma versão do Builder anterior à simplificação da Fase 8, ou nunca chegaram a
  existir como pergunta real. O score usa apenas os campos que realmente existem hoje:
  `site_tipo`, `trafego_investimento`, `trafego_experiencia`, `design_servico`, e a contagem de
  serviços confirmados.
- **[Fase 15] Nenhum bônus adicional de "multisserviço" além da contagem de serviços** — o
  briefing descrevia as duas estratégias como alternativas, nunca como soma; usar as duas
  pontuaria o mesmo sinal (múltiplos serviços) duas vezes.
- **[Fase 15] "Montar um pacote" (Design combinado) pontua como bônus fixo, não como soma dos
  itens individuais** — evita inflar um projeto que já ganha pontos por ser multisserviço (se
  combinado com Site/Tráfego) e pelo próprio conteúdo do pacote.
- **[Fase 15] Nenhuma classificação de complexidade (`LOW`/`MEDIUM`/`HIGH`/`PREMIUM`) foi
  introduzida** — não existia nenhuma no código para reaproveitar, e `site_tipo` já cumpre esse
  papel; criar uma camada nova só duplicaria o mesmo sinal.
- **[Fase 15] Colunas de score em `upgrade_leads`, não numa tabela `projects` separada** — o
  briefing preferia "projects" (o score depende do projeto), mas esta arquitetura (Fase 13) nunca
  criou essa tabela; o Project Snapshot já vive como JSONB na mesma linha do lead. Criar uma tabela
  nova agora seria reestruturar o schema sem necessidade concreta desta fase.
- **[Fase 15] Cálculo inteiramente em TypeScript no servidor (`submitLead.ts`), nada em SQL** —
  consistente com a Fase 6 ("regra comercial em TypeScript server-side"); a persistência
  (`leads.ts`) só grava o resultado já calculado.
- **[Fase 15] Sem backfill automático para leads gravados antes da migration** — ficam com as 4
  colunas novas `NULL`; um recálculo é possível depois porque `project` (JSONB) já tem tudo que
  `calculateLeadScore` precisa, mas nenhum job foi criado agora (não pedido nesta fase).
- **[Fase 15] Nenhuma pergunta nova foi adicionada ao Builder só para alimentar o score** (ex.:
  urgência, porte da empresa) — se o dado não existe, o sinal simplesmente não é usado.
- **[Fase 15] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada; nenhum painel administrativo, filtro visual, dashboard, analytics, e-mail/WhatsApp
  finais ou UI premium foram implementados** — esta fase só calculou e persistiu o Lead Score.

## Painel Administrativo / Mini-CRM (Fase 16)

> Detalhes completos em `docs/ADMIN-CRM.md` e `docs/IMPLEMENTATION-STAGE-16.md`; aqui só as
> decisões formais.

- **[Fase 16] `middleware.ts` planejado na Fase 6 virou `proxy.ts`** — o Next.js 16 (a versão real
  usada neste projeto) depreciou o arquivo `middleware.js/ts` em favor de `proxy.js/ts`; mesmo
  arquivo, mesmo propósito, nome novo. Descoberto ao consultar
  `node_modules/next/dist/docs/.../file-conventions/middleware.md` antes de escrever o código,
  como o projeto exige para toda API do Next.
- **[Fase 16] `@supabase/ssr` instalado agora, revertendo a decisão da Fase 13 de não instalá-lo**
  — na ocasião não havia necessidade real de sessão de usuário (só o envio público do lead, via
  service role); agora existe login de admin de verdade, e `@supabase/ssr` é o pacote oficial para
  sincronizar sessão via cookies entre cliente e servidor no App Router.
- **[Fase 16] Duas checagens de acesso deliberadamente redundantes**: `proxy.ts` faz uma checagem
  OTIMISTA (existe sessão?) e renova o cookie; `lib/auth/adminSession.ts` (`requireAdminSession`)
  faz a checagem REAL (é admin de verdade?), chamada explicitamente em cada página/Server Action —
  não confiar só na Proxy ou só na layout é a recomendação da própria documentação do Next
  (`.../authentication.md`, "Layouts and auth checks": layouts não re-executam em toda navegação
  client-side dentro da mesma rota).
- **[Fase 16] "Estar autenticado" não implica ser admin** — tabela `admin_users` própria, RLS
  restrita a "um usuário só confere a si mesmo". Sem UI para gerenciar admins nesta fase; o
  primeiro (e qualquer) admin é criado via SQL Editor.
- **[Fase 16] Tabelas novas nomeadas `upgrade_lead_notes`/`upgrade_lead_status_history`, não
  `project_notes`/`project_status_history`** (como o briefing sugeria) — consistente com
  `upgrade_leads`, a única tabela que esta arquitetura já tem (mesma decisão já registrada na Fase
  15 para as colunas de score).
- **[Fase 16] `status` ganhou só 6 valores; `qualified` foi avaliado e descartado** — ficaria
  ambíguo entre `contacted` e `meeting`, sem uma ação própria clara que o justificasse.
- **[Fase 16] Histórico de status implementado (não só preparado)** — o briefing pedia para
  preferir implementar quando "barato estruturalmente"; uma tabela append-only simples
  (`upgrade_lead_status_history`) atendeu isso sem complexidade extra.
- **[Fase 16] Reaproveitamento deliberado de `buildServiceSummary` (`features/builder/logic`) a
  partir de `features/admin`** — uma exceção estreita à regra da Fase 6 ("nunca admin → builder"),
  que foi pensada para never acoplar COMPONENTES/ESTADO entre as duas features, não para proibir
  reúso de uma função pura de formatação/labels. Duplicar essa lógica em vez de reaproveitá-la
  contrariaria um princípio mais forte e já estabelecido ("evitar funções praticamente idênticas",
  Etapa 11). `features/admin` continua sem importar nada de `features/builder/components` ou
  `features/builder/state`.
- **[Fase 16] Coluna `archived_at` criada, mas sem nenhuma UI/ação que a use** — preparação barata
  (uma coluna nullable) para o "arquivar em vez de excluir" que o briefing pediu para não
  implementar ainda.
- **[Fase 16] GRANT restrito à coluna `status`** (`grant update (status) on upgrade_leads to
  authenticated`) — RLS restringe LINHAS, não colunas; sem esse grant específico, uma sessão de
  admin (ou um bug futuro na Server Action) poderia tentar atualizar qualquer coluna, incluindo
  `lead_score`. Descoberta já formalizada como padrão desde a correção da Fase 13 (RLS e GRANT são
  camadas independentes).
- **[Fase 16] Descoberta real: `z.string().uuid()` não funciona nesta versão do Zod v4** (retorna
  `success: false` mesmo para UUIDs válidos) — o validador correto é `z.uuid()` (nível superior),
  mesma mudança de API já documentada para `z.email()` desde a Fase 12. Corrigido em
  `updateLeadStatus.ts`/`addLeadNote.ts`, descoberto por um teste automatizado (não por inspeção
  manual) que falhava para um UUID genuinamente válido.
- **[Fase 16] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada; nenhum analytics completo, automação comercial, e-mail/WhatsApp reais, Kanban ou UI
  premium foram implementados** — esta fase só construiu o painel administrativo.

## Analytics e Eventos (Fase 17)

> Detalhes completos em `docs/ANALYTICS.md`, `docs/ANALYTICS-EVENTS.md` e
> `docs/IMPLEMENTATION-STAGE-17.md`; aqui só as decisões formais.

- **[Fase 17] `session_id` deixou de ser exclusivo do Builder — agora tem um dono canônico**
  (`lib/analytics/session.ts`) — a Fase 14 gerava o id dentro de
  `useBuilderSessionPersistence.ts` porque, até então, só o Builder precisava de um; esta fase
  precisa de `page_view` em QUALQUER página (Home, `/projetos`), então o id passou a ser gerado/
  reutilizado por um módulo próprio, site-wide, e o Builder passou a ADOTAR esse mesmo id em vez de
  gerar o seu. Nenhum formato/TTL mudou — só a origem do id.
- **`question_answered` avaliado e NÃO implementado** — o briefing pediu para analisar se valia a
  pena. Decisão: não, para V1. `service_selected`/`service_completed` já respondem "onde as pessoas
  abandonam" em granularidade de serviço/etapa, que é o que as 12 perguntas de negócio do briefing
  (Seção "Objetivo") realmente pedem; granularidade de pergunta-a-pergunta multiplicaria o volume
  de eventos sem uma pergunta de negócio concreta esperando por ela ainda.
- **`service_started` não existe como evento próprio** — combinado com `service_selected`, porque
  neste fluxo escolher um serviço novo já inicia a configuração imediatamente (não há uma etapa de
  "abrir o serviço" separada de "começar a responder"); o próprio briefing previu essa fusão como
  aceitável quando os dois são semanticamente iguais.
- **`whatsapp_clicked` existe só no contrato de tipos, sem nenhum ponto de disparo** — o site
  público não tem hoje nenhum botão de WhatsApp para o visitante (só o Builder → formulário), e o
  botão que existe (Fase 16, dentro do admin) é uma ação do administrador, não do visitante —
  disparar o mesmo evento por ali misturaria uma ação interna com o funil público, o que o próprio
  briefing pediu para evitar.
- **`lead_score_tier` deliberadamente EXCLUÍDO das propriedades de `lead_submitted`**, mesmo o
  briefing permitindo "se seguro e útil" — a Fase 15 estabeleceu que o score é um dado comercial
  interno que nunca chega ao cliente; um evento de analytics disparado no NAVEGADOR (visível em
  qualquer inspetor de rede) é, por definição, do lado do cliente. Incluir o tier ali reabriria
  exatamente o vazamento que a Fase 15 fechou.
- **Associação sessão → projeto convertido feita via `idempotencyKey` nas propriedades do evento,
  não por um `project_id` populado no momento da escrita** — a coluna `project_id` existe na
  tabela (preparada, nullable, com FK), mas populá-la exigiria devolver o `id` do lead recém-criado
  para o cliente disparar o evento (quebrando a Fase 15: o cliente nunca deveria precisar desse id)
  ou fazer o `submitLead` gravar o evento diretamente no servidor (criando uma segunda via de
  escrita assimétrica em relação a todo o resto do funil). Como `idempotencyKey` já é gravada tanto
  em `upgrade_leads.idempotency_key` quanto na propriedade do evento, um JOIN entre as duas tabelas
  resolve a mesma pergunta sem nenhuma das duas complicações — ver `docs/ANALYTICS.md`, Seção
  "Conversão".
- **`recordEvent` (`features/analytics/actions/recordEvent.ts`) é a única exceção deliberada à
  regra da Fase 16 ("nunca uma Server Action genérica")** — lá, a regra existia porque cada mutação
  do admin é uma operação de negócio distinta e sensível; aqui, ingestão de analytics É, por
  natureza, um funil único de entrada. O que impede um evento arbitrário não é ter uma função por
  evento, e sim a validação estrita (`z.strictObject`) contra o formato exato de cada evento
  conhecido — um nome desconhecido ou uma propriedade extra é sempre rejeitado.
- **Escrita de `analytics_events` sempre via service role, nunca `anon` com INSERT liberado** —
  Opção A das duas apresentadas pelo briefing ("envio pelo servidor" vs. "endpoint público
  controlado"); como a Server Action já É o servidor, não existe necessidade de nenhum grant
  público na tabela, e "não conceder SELECT público" fica automaticamente satisfeito (não há
  nenhum grant para `anon`, nem de leitura nem de escrita).
- **Consentimento padrão: `analytics: true`, `marketing: false`** (`lib/analytics/consent.ts`) —
  sem banner real ainda (adiado para a Fase 28, LGPD). `analytics` (GA4 + provider interno) ligado
  por padrão porque é a mesma classe de dado (anônimo, primeira-parte, sem PII) que a persistência
  de sessão da Fase 14 já usa sem exigir consentimento; `marketing` (Meta Pixel, rastreamento de
  publicidade de terceiro) desligado por padrão até existir uma tela real de consentimento.
- **Meta Pixel só recebe UM evento (`lead_submitted` → `Lead`), nunca o funil inteiro** — diferente
  do GA4 (que recebe todos os 12 eventos); um pixel de publicidade de terceiro não deveria replicar
  o funil de uso do produto, só a conversão que o briefing mapeou explicitamente.
- **`analytics_overview` (função SQL) NÃO é `security definer`** — roda com o privilégio de quem
  chamou, então a própria RLS de `analytics_events` decide o que a função enxerga: um admin vê os
  números reais, um autenticado não-admin recebe agregados zerados (nunca um erro), e `anon` nem
  tem `execute` para chamar a função. Mesma filosofia de `is_admin()` já estabelecida na Fase 16.
- **Agregação do funil feita dentro do Postgres (RPC), nunca buscando linha a linha para somar no
  Node** — evita o problema de volume que o próprio briefing alertou ("Analytics não pode travar
  interação... avalie se vale persistir tudo"), sem precisar limitar o que é gravado.
- **"Visão geral" (métricas do admin) vive dentro da MESMA página `/admin`, não numa rota nova** —
  consistente com "não criar dashboard avançado"; usa um parâmetro de busca próprio
  (`analyticsPeriod`) para o seletor de período não colidir com os filtros de lead já existentes na
  mesma URL (`status`/`tier`/`service`/`q`/`sort`/`page`).
- **`SubmitLeadResult` ganhou um campo `errorCategory`** (`"validation" | "persistence" | "unknown"`)
  — extensão mínima e deliberada só para alimentar `lead_submit_failed` com uma categoria segura,
  nunca a mensagem técnica/stack trace.
- **Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi redesenhada;
  nenhum Design System, UI premium, motion avançado, GSAP ou ScrollTrigger foram implementados** —
  esta fase só instrumentou o funil já existente.
- **Descoberta real (pós-deploy da migration): `service_role` também precisa de `GRANT INSERT`
  explícito em `analytics_events`, não só as policies de RLS** — `service_role` ignora RLS (a
  checagem de LINHA), mas isso nunca dispensa o GRANT (a checagem de PRIVILÉGIO da tabela, uma
  camada independente) — mesma lição já registrada nas Fases 13 e 16, agora descoberta também para
  `service_role`, não só para `authenticated`. A migration original concedia SELECT a
  `authenticated` mas não previa nenhum GRANT para `service_role`; corrigido em
  `20260918000001_analytics_events_grant_insert.sql` (nunca editando a migration já aplicada).

## Design System (Fase 18)

> Detalhes completos em `docs/DESIGN-SYSTEM.md` e `docs/IMPLEMENTATION-STAGE-18.md`; aqui só as
> decisões formais.

- **[Fase 18] Tema escuro como padrão/flagship desta identidade, não um "modo escuro opcional"** —
  a referência de marca fornecida mostrava tanto uma versão clara quanto uma escura; o fundo preto
  puro é o que melhor transmite as qualidades pedidas pelo briefing (tecnologia/sofisticação/
  premium). O tema claro continua totalmente tokenizado (`[data-theme="light"]`), mas sem nenhum
  mecanismo de alternância construído nesta fase — só os valores, prontos para quando/se algo
  precisar deles.
- **[Fase 18] Texto sobre uma superfície `--ds-color-accent` (o verde da marca) é sempre
  `--ds-color-on-accent` (quase preto), nunca branco** — medido, não estimado: branco sobre esse
  verde mede só ~2.5:1 de contraste nos dois temas (reprovado no WCAG); um tom quase preto mede
  ~7.5:1. Essa é também a razão de existir `--ds-color-accent-text` como um token separado no tema
  claro (`#158239`, mais escuro que o verde "de superfície") — o verde de marca puro, como TEXTO
  corrido sobre um fundo claro, também reprova o contraste (~2.5:1); como texto sobre fundo escuro,
  o mesmo verde puro já passa (~8:1), então nenhuma variante extra foi necessária lá.
- **[Fase 18] `success`/`warning`/`error`/`info` formam uma família de cor deliberadamente
  separada de `--ds-color-accent`** — o briefing pediu explicitamente para "não usar cores de
  status como identidade principal"; como o verde da marca já é usado como destaque/interação,
  reaproveitá-lo também como "sucesso" faria a marca parecer só mais um painel/dashboard genérico
  em vez de uma identidade própria.
- **[Fase 18] `Checkbox`/`Radio` usam o `<input>` nativo estilizado via `accent-color`, não uma
  caixa desenhada do zero** — um controle nativo já tem todo o comportamento de teclado/leitor de
  tela correto de graça; suficiente para a fundação desta fase, sem impedir um visual mais
  elaborado depois (a API do componente não precisaria mudar).
- **[Fase 18] Novo diretório `features/design-system/`** (componentes-base + `utils/cx.ts`) —
  preenche o `styles/` (só para tokens) e o padrão de organização por feature já reservados desde
  a Fase 6 (`docs/FOLDER-STRUCTURE.md`); nenhum componente-base foi colocado dentro de
  `features/builder`/`lead`/`admin`, para ficar disponível a todos igualmente na Etapa 19.
- **[Fase 18] `Montserrat`/`Inter` carregadas ao lado das fontes Geist já existentes, nunca as
  substituindo** — nenhuma tela atual foi migrada para a nova tipografia; `body { font-family }`
  em `app/globals.css` continua apontando para Geist, exatamente para não mudar visualmente nenhuma
  tela já existente nesta fase (isso é trabalho da Etapa 19).
- **[Fase 18] Rota de showcase (`/design-system`) bloqueada em produção via `notFound()`
  (`process.env.NODE_ENV === "production"`)** — é uma ferramenta de desenvolvimento/validação, não
  uma página real do site; mesmo padrão de guarda "só em desenvolvimento" já usado desde a Fase 9
  (`BuilderProvider`, validação de configuração das perguntas).
- **[Fase 18] Nenhuma dependência nova foi adicionada para os testes** — o projeto não tinha
  `@testing-library/jest-dom` instalado; os testes desta fase usam `expect()` puro sobre
  propriedades/atributos do DOM em vez de introduzir a dependência só para ter matchers mais
  expressivos.
- **[Fase 18] Nenhuma pergunta, categoria, regra de ramificação ou navegação conceitual foi
  redesenhada; nenhuma tela real (Home, Builder, admin) foi alterada visualmente** — esta fase só
  construiu a fundação (tokens + componentes-base), a aplicação real é a Etapa 19.

## UI Final (Fase 19)

> Detalhes completos em `docs/UI-FINAL.md` e `docs/IMPLEMENTATION-STAGE-19.md`; aqui só as decisões
> formais.

- **[Fase 19] Tema escuro único vira o tema real do site** (`app/globals.css`) — a Fase 18 só
  definiu os tokens (dark como flagship, light como alternativa não conectada); esta fase aplica o
  dark de verdade a `body`, confirmando a leitura do briefing ("escolha uma direção principal, não
  dois temas completos só porque a referência mostrava os dois").
- **[Fase 19] Logo oficial ainda não existe como arquivo no projeto — usado um placeholder
  geométrico** (`.logoMark`/`.brandMark`, um quadrado com gradiente diagonal branco→verde) no
  header da Home, do Builder e do admin. A referência de marca foi compartilhada como imagem no
  chat, nunca como um arquivo entregue ao repositório; o briefing pede explicitamente "não
  redesenhar a logo", então a escolha segura foi um placeholder claramente genérico (não uma
  tentativa de reproduzir o símbolo real) até o usuário fornecer o arquivo de verdade.
- **[Fase 19] Badge "Seu Upgrade" adicionado ao Resumo do Projeto sem trocar o título "Confira seu
  projeto"** — o briefing (Seção 15) pede para "mostrar: Seu Upgrade", mas o título atual já era
  usado em 14 asserções de teste diferentes, em 5 arquivos; em vez de reescrever todas por uma
  preferência de copy, um badge complementar acima do título satisfaz o pedido literal sem nenhum
  risco de regressão.
- **[Fase 19] Menu mobile (hambúrguer) criado no header institucional** — descoberto como uma
  lacuna real durante a própria revisão visual manual desta fase: sem ele, os links de navegação
  ("Início", "Projetos") simplesmente desapareciam abaixo de 768px, sem nenhuma forma de
  alcançá-los a não ser rolar até o footer. Não estava no briefing explicitamente, mas é exigido
  pelo próprio princípio da Seção 25 ("criar UI mobile de verdade, não apenas reduzir desktop").
- **[Fase 19] `LeadField` (Fase 12) reescrito para usar `FormField`/`Input` do Design System** —
  os dois já convergiam para o mesmo padrão de acessibilidade (label real, erro com
  `aria-describedby`/`aria-invalid`) de forma independente; mantê-los duplicados depois de o
  Design System existir contrariaria a Seção 30 do briefing ("antes de criar um componente novo,
  verifique se o Design System já tem equivalente — reutilizar, não duplicar").
- **[Fase 19] `data-testid="my-upgrade-panel"` adicionado ao painel do Meu Upgrade** — o cabeçalho
  do drawer ganhou uma estrutura própria (título + contador + botão de fechar), então o padrão de
  teste antigo (`heading.closest("div")`) deixou de alcançar o painel inteiro (parava num `<div>`
  intermediário do cabeçalho). Um `data-testid` estável é mais robusto a mudanças de marcação do
  que depender da distância exata entre um heading e seu ancestral.
- **[Fase 19] `LinkButton` criado como componente novo do Design System** — `Button` continua
  sempre um `<button>` de verdade (uma ação semântica); CTAs que são links de navegação de verdade
  (ex.: "Monte seu Upgrade" no header) precisavam do mesmo visual sem virar um botão que não
  navega. Reaproveita `Button.module.css` integralmente — nenhum token/estilo duplicado.
- **[Fase 19] Copy do `SubmissionSuccess` atualizada** — o aviso "a integração comercial real será
  implementada em uma etapa futura" datava da Etapa 12 e ficou desatualizado desde que a
  persistência real existe (Fase 13); substituído por uma nota de "próximo passo" factualmente
  correta. Nenhum CTA de WhatsApp foi adicionado (briefing, Seção 17, "quando aplicável") — não
  existe nenhum número da própria Upgrade configurado em lugar nenhum do projeto.
- **[Fase 19] Fontes Geist removidas de `app/layout.tsx`** — desde que Montserrat/Inter (Fase 18)
  passaram a ser a tipografia real de todo o site (não só dos componentes novos), Geist não tinha
  mais nenhum consumidor; mantê-las carregadas seria peso desnecessário (briefing, Seção 34,
  "evitar fontes demais").
- **[Fase 19] Nenhuma pergunta, categoria, regra de ramificação, navegação conceitual ou lógica de
  negócio foi alterada** — confirmado componente a componente: toda mudança ficou restrita a JSX
  de apresentação e CSS; nenhum reducer, Server Action, schema ou repositório foi tocado.
- **[Fase 20] Tipografia grande (`display`/`h1`/`h2`) passou a usar `clamp()` no token, não
  `@media` por componente** — o hero da Home (56px) quebrava em até 6 linhas gigantes em telas de
  360-390px; em vez de sobrescrever `font-size` tela a tela, os três tokens de `styles/tokens.css`
  viraram fluidos (mínimo confortável em mobile, o mesmo valor máximo de antes a partir de
  ~1432px) — resolve para todo `Heading` do projeto de uma vez, sem duplicar a regra.
- **[Fase 20] Bug real encontrado e corrigido: `<fieldset>` sem `min-width: 0` estourava a largura
  do formulário de lead em telas estreitas** — `<fieldset>` tem `min-width: min-content` por
  padrão do navegador (o reset global do projeto não cobre isso), então em ≤390px o formulário
  ficava ~28px mais largo que a viewport e o navegador rolava a página horizontalmente ao focar um
  campo, cortando labels e botões. Encontrado só ao testar o fluxo completo com Playwright em
  telas estreitas (não aparecia em nenhum teste automatizado existente, nem visualmente óbvio sem
  inspecionar `scrollLeft`) — corrigido com `min-width: 0` em `.fieldset`
  (`features/lead/components/LeadForm.module.css`). Ver `docs/IMPLEMENTATION-STAGE-20.md`, Seção
  "Problemas encontrados", para o diagnóstico completo.
- **[Fase 20] Breakpoints consolidados, não recriados** — o projeto já tinha `sm(480)/md(768)/
  lg(1024)/xl(1280)` documentados em `styles/tokens.css` desde a Fase 18; esta fase só alinhou os
  pontos que haviam sido usados soltos (ex.: grid de capacidades da Home em 900px) para um desses
  valores, sem introduzir nenhum breakpoint novo (briefing, Seção 1: "não criar dezenas de
  breakpoints").
- **[Fase 20] Nenhuma pergunta, categoria, regra de negócio, Server Action ou schema foi alterada**
  — toda mudança desta fase é CSS (breakpoints, `clamp()`, `min-width`, `dvh`, `safe-area-inset`) ou
  ajuste estrutural mínimo de layout (nenhum componente novo, nenhuma prop nova de comportamento).
- **[Identidade oficial] Manual de marca real recebido — cores e tipografia confirmadas, tokens de
  superfície reajustados** — o usuário enviou pela primeira vez páginas reais do manual de marca
  (antes só uma referência de chat, sem arquivo entregue). `--ds-color-bg` (#000000),
  `--ds-color-text-primary` (#FBFBFB) e `--ds-color-accent` (#2DB958) já batiam exatamente com o
  manual — nenhuma mudança. `--ds-color-surface`/`--ds-color-surface-elevated`/`--ds-color-border`/
  `--ds-color-border-strong` foram reajustados para a família "grafite azulado" (#22313B) do
  manual — `--ds-color-surface-elevated` agora usa esse tom oficial diretamente (antes era um
  cinza neutro mais escuro). Contraste reverificado antes de aplicar: texto primário e secundário
  sobre a nova superfície elevada medem 12.92:1 e 6.08:1 — ambos folgados acima do mínimo AA.
- **[Identidade oficial] Logo oficial aplicada como arquivo real** — inicialmente não encontrei
  nenhum arquivo de imagem correspondente (as imagens tinham chegado só como anexo da conversa);
  o usuário então indicou a pasta local `Downloads/upgrade/`, onde `logo upgrade.png` (fundo preto
  sólido, sem canal alpha — confirmado pixel a pixel) é o arquivo real da marca. Recortei só o
  símbolo "U" (sem o wordmark — "Upgrade" continua sendo texto real em Montserrat, não uma imagem
  rasterizada) e salvei em `public/logo-mark.png`. Os três lugares que usavam o placeholder
  geométrico (`SiteHeader`, `BuilderNavigation`, layout do admin) agora renderizam esse arquivo via
  `next/image` (não `<img>` puro — evita os avisos de lint de LCP/otimização e serve uma versão
  automaticamente redimensionada em vez do PNG de ~175KB inteiro em um ícone de ~22px). O fundo
  preto do arquivo só funciona porque os três cabeçalhos também são pretos/quase-pretos — não há
  ainda uma variante com transparência para uso sobre uma superfície clara.
- **[Identidade oficial] Novo componente `ServiceIcon`** (`features/design-system/components/
  ServiceIcon.tsx`) — o manual de marca pede "ícones lineares e consistentes"; antes cada card de
  serviço (Home e `ServiceSelector`) mostrava só um quadrado com gradiente decorativo, sem símbolo
  nenhum. Um ícone de traço simples (SVG inline, sem biblioteca externa) por `ServiceId` —
  reaproveitado nos dois lugares para a mesma categoria nunca ter dois símbolos diferentes.
- **[Motion Design] Transição de cena via `key` do React, não uma lib de animação** — para dar ao
  Builder a sensação de "cena sai → cena entra" sem adicionar GSAP/Framer Motion nesta fase,
  `SceneTransition` troca o `key` do wrapper de conteúdo a cada mudança de `getSceneKey(state)`,
  forçando remount e a animação CSS de entrada rodar de novo. Limitação aceita conscientemente:
  só a cena NOVA anima a entrada — a anterior desaparece instantaneamente (animar a saída também
  exigiria manter as duas montadas ao mesmo tempo, o que fica para a implementação real com GSAP).
- **[Motion Design] `--ds-easing-base` nunca renomeado** — o briefing pede os nomes "standard/
  emphasized/exit/smooth"; em vez de renomear `--ds-easing-base` (usado em dezenas de arquivos
  desde a Fase 18), foi criado `--ds-easing-standard: var(--ds-easing-base)` como alias semântico
  — o valor é o mesmo, só ganhou um segundo nome canônico, sem exigir tocar em nenhum componente
  existente.
- **[Motion Design] Som opt-in, não opt-out** — `features/design-system/motion/sound.ts` começa
  sempre desligado (`isSoundEnabled()` → `false` até `setSoundEnabled(true)` ser chamado
  explicitamente) porque ainda não existe nenhum controle de mute visível na interface; tocar som
  sem esse controle violaria a própria exigência do briefing ("com possibilidade clara de mute").
- **[Motion Design] `useReducedMotion` via `useSyncExternalStore`, não `useState`+`useEffect`** —
  a primeira versão usava `useState`+`useEffect` e chamava `setState` de forma síncrona dentro do
  efeito, o que o lint (`react-hooks/set-state-in-effect`) sinalizou corretamente como
  anti-padrão; `useSyncExternalStore` é o hook feito exatamente para "ler um valor externo ao
  React e assinar mudanças", com um `getServerSnapshot` dedicado que evita divergência entre o
  HTML do servidor e a primeira renderização do cliente (nenhuma das duas formas muda o
  comportamento observável do hook — só a segunda é o padrão correto do React para este caso).
- **[GSAP e Transições] `window.matchMedia` no ambiente de teste passa a simular
  `prefers-reduced-motion: reduce` por padrão** (`vitest.setup.ts`) — sem isso, 57 testes que não
  têm nada a ver com motion quebravam (`window.matchMedia` não existe em jsdom), e mesmo depois de
  um polyfill neutro, outros 22 continuavam falhando porque uma timeline GSAP real nunca termina
  em jsdom (sem `requestAnimationFrame` de verdade), deixando a cena de saída do crossfade presa
  na tela. Com motion reduzido, `SceneTransition`/`Drawer` resolvem via `gsap.set()` (sem
  timeline), tornando toda transição síncrona nos testes — exatamente a filosofia de teste já
  pedida desde a Fase Motion Design ("testar comportamento, não frame a frame"). Um teste
  específico que precise verificar o caminho de motion completo sobrescreve `window.matchMedia`
  localmente (ver `SceneTransition.test.tsx`).
- **[GSAP e Transições] `SceneTransition` reescrito para um crossfade real com direção** — a
  versão da Fase Motion Design só animava a ENTRADA (via CSS, remontando por `key`); esta fase
  troca para GSAP com saída+entrada coexistindo brevemente (a cena antiga fica sobreposta,
  `position: absolute`, enquanto desaparece) e uma direção (`forward`/`backward`) que os próprios
  botões marcam antes de disparar a ação real. Limitação aceita conscientemente: só a cena NOVA é
  sempre renderizada ao vivo — a de saída é um retrato congelado no instante da troca (necessário
  para ela continuar visível enquanto desaparece sem travar a interatividade da cena nova).
- **[GSAP e Transições] Nenhum plugin `CustomEase`** — os easings do Design System
  (`cubic-bezier`) são aproximados pelos eases nativos do GSAP mais parecidos (`power2.inOut`,
  `expo.out`, `power2.in`, `sine.inOut`) em vez de reproduzir a curva exata — evita depender de um
  plugin com licença própria (Club GreenSock) só para uma fidelidade de curva imperceptível a
  olho nu nesta escala de movimento.
- **[GSAP e Transições] Nenhuma pergunta, categoria, regra de negócio, reducer ou Server Action
  foi alterada** — `isTransitioning`/direção de cena vivem inteiramente no motion
  (`SceneTransition`/`useSceneNavigation`), nunca no `BuilderContext`; confirmado que `gsap` não é
  importado em nenhum arquivo de `features/builder/state/` ou `features/builder/logic/`.
- **[ScrollTrigger e Storytelling] `SectionContainer` ganhou `forwardRef`** — o motion de scroll da
  Home precisa do elemento `<section>` real (`trigger` do ScrollTrigger, escopo do
  `gsap.context`); um componente de função comum não permite isso. Mesmo padrão já usado em
  `Button`/`Input`/`Checkbox`/etc. desde a Fase 18 — nenhum comportamento visual do componente
  mudou, só passou a aceitar `ref`.
- **[ScrollTrigger e Storytelling] Home dividida em 4 Client Components, um por seção**
  (`features/site/components/home/`) — cada seção precisa do seu próprio hook de motion de scroll
  (`useEffect` + `ref`), o que exige "use client"; `app/page.tsx` continua Server Component, só
  compondo os 4 imports, então o HTML inicial da Home continua completo sem depender de JS
  (crawlers/SEO, briefing Etapa 23 Seção 39) — nenhuma copy mudou nessa divisão.
- **[ScrollTrigger e Storytelling] `gsap.matchMedia()` sempre próprio, nunca aninhado dentro do
  mesmo `gsap.context()` que cria outras animações** — aninhar os dois faz um `ScrollTrigger`
  criado dentro do `matchMedia` ser rastreado por ambos os mecanismos de limpeza ao mesmo tempo;
  ao desmontar, o segundo `revert()` encontra nós que o primeiro já moveu/removeu, um
  `NotFoundError` real (reproduzido fora de teste, com o `pin` do desktop de `CapabilitiesSection`
  — ver `docs/IMPLEMENTATION-STAGE-23.md`, Seção 5). Cada hook de scroll agora cria um
  `gsap.context()` (para a parte não-responsiva) e um `gsap.matchMedia()` independente (para a
  parte desktop/mobile), cada um só desfazendo o que criou.
- **[ScrollTrigger e Storytelling] `.fromTo()` em vez de `.from()` para itens sequenciais na mesma
  timeline** (`useRevealScrollMotion.ts`) — `.from()` provou não ser confiável para capturar o
  valor "de chegada" quando há mais de um item na mesma timeline com posicionamento relativo
  (`"<+…"`): o CTA final ficava permanentemente invisível mesmo com o `ScrollTrigger` disparando
  corretamente. Valores explícitos nos dois lados (`.fromTo`) eliminam a ambiguidade — nenhuma
  outra timeline do projeto usa esse padrão (item sequencial + posição relativa na mesma
  timeline), então o problema não se repete em nenhum outro hook.
- **[ScrollTrigger e Storytelling] `pin: true` não é testado no ambiente automatizado (jsdom)** —
  jsdom não tem motor de layout real (`getBoundingClientRect` sempre zero), e o `pin` do
  ScrollTrigger depende de medidas reais para restaurar a estrutura do DOM ao reverter; desmontar
  `CapabilitiesSection` com o pin ativo gera um `NotFoundError` só neste ambiente, nunca visto no
  navegador real (verificado manualmente via Playwright em 8 viewports, `next build` + `next
  start`). O teste correspondente tolera especificamente esse erro conhecido, documentado, e
  continua falhando para qualquer outro — mesma filosofia da Fase GSAP e Transições para o
  problema do `matchMedia`/timeline em jsdom (reconhecer a limitação do ambiente pelo nome, em vez
  de mascará-la ou forçar um teste que não reflete nenhum comportamento real de usuário).
- **[ScrollTrigger e Storytelling] Lenis não implementado** — como pedido explicitamente (Seção
  36/37 do briefing), todo o motion desta fase roda sobre scroll nativo; fica para a Etapa 25.
- **[Prova de Conceito — Experiência do Builder] Feature isolada, nunca dentro de `features/
  builder/`** — `features/builder-experience/` demonstra uma linguagem de interação nova (fundo
  persistente, cards flutuantes, seleção separada de avançar, transição "deck") para a Cena 1
  (escolha de serviço) do Builder, mas não modifica `ServiceSelector`, o reducer, nem nenhuma
  pergunta real — é uma pasta própria que só LÊ dados já aprovados (`SERVICES`,
  `getServiceQuestions`) para exibir conteúdo real na Cena 2, sem nunca salvar nada em
  `BuilderContext`. Só depois de aprovada é que essa linguagem vira candidata a substituir a tela
  real.
- **[Prova de Conceito] Rota de revisão bloqueada em produção** (`app/builder/experiencia/
  page.tsx`) — mesmo padrão de `/design-system` (`notFound()` quando `NODE_ENV === "production"`):
  ferramenta interna de validação, nunca uma tela pública, sem precisar de nenhum mecanismo de
  autenticação/feature-flag novo.
- **[Prova de Conceito] `DeckTransition` é um componente PRÓPRIO desta feature, não uma variante
  da `SceneTransition` real** (`features/design-system/motion/SceneTransition.tsx`, Fase GSAP e
  Transições) — mesmo esqueleto de crossfade (cena atual sempre ao vivo, saída como retrato
  congelado), mas com uma receita visual mais expressiva (escala + blur leve, não só deslocamento +
  opacidade). Mantê-los separados evita qualquer risco de regressão no motion já aprovado do
  Builder real enquanto esta linguagem ainda está em avaliação.
- **[Prova de Conceito] Estado "selecionado" nunca via seletor CSS entre módulos diferentes** —
  uma primeira versão tentou aplicar `.gridHasSelection .card:not(.selected)` a partir do CSS
  module da cena (`ServicePickerScene.module.css`) mirando classes que na verdade pertencem ao CSS
  module de `FloatingCard` — CSS Modules geram nomes de classe únicos por arquivo, então esse
  seletor nunca correspondia a nada de verdade. Corrigido levando o estado "outro card perdeu
  destaque" para uma prop (`dimmed`) do próprio `FloatingCard`, resolvida no CSS module onde
  `.card`/`.selected` de fato vivem.
- **[Prova de Conceito] `--ds-space-5`/`--ds-space-10` não existem na escala de espaçamento**
  (`styles/tokens.css` pula de `--ds-space-4` para `--ds-space-6`, e vai só até `--ds-space-24`) —
  usá-los em algumas regras novas (gap de grid, padding de botão, margem da barra de navegação)
  não gerava erro nenhum (um `var()` para uma custom property inexistente e sem fallback só faz a
  declaração inteira ser ignorada, silenciosamente), e o sintoma só apareceu como espaçamento
  zerado/incorreto numa captura de tela. Corrigido usando sempre um valor real da escala
  (`--ds-space-4`, `--ds-space-6`, `--ds-space-8`) — nenhum outro arquivo do projeto tinha esse
  problema (conferido com um comparativo de todo `var(--ds-*)` usado contra os tokens definidos).
- **[Microinterações] Sound design via síntese Web Audio, nunca um arquivo de áudio gravado** —
  o briefing pede "usar somente assets próprios/licenciados... documentar fonte/licença; não
  copiar áudios do Nodeck". Sem nenhum estúdio de áudio disponível nesta sessão, a saída
  responsável foi sintetizar tons curtos (osciladores + envelope de volume) em tempo real via Web
  Audio API — matematicamente gerados no navegador, sem nenhuma origem externa para licenciar.
  Resolve de graça a exigência de "não carregar biblioteca enorme" (não existe nenhum asset para
  carregar) e elimina qualquer risco de direito autoral.
- **[Microinterações] Cursor customizado como halo companheiro, nunca substituindo a seta
  nativa** — a implementação mais comum de "cursor customizado" esconde o cursor do sistema e
  desenha um substituto; optamos por um halo que só ACOMPANHA a seta nativa (que continua sempre
  visível), reduzindo drasticamente o risco: se o componente falhar por qualquer motivo, a
  navegação normal nunca é afetada, só o halo deixa de aparecer.
- **[Microinterações] `Card` e `LinkButton` ganharam `forwardRef`** — mesmo padrão já usado em
  `Button`/`SectionContainer`/`Input`, necessário para `useTilt`/`useMagneticHover` conseguirem
  medir/animar o elemento real. Nenhuma API pública mudou — só passaram a aceitar `ref`.
- **[Microinterações] Tilt/magnetismo/cursor gated por `useFinePointer()`
  (`(hover: hover) and (pointer: fine)`), nunca por `window.innerWidth`** — uma verificação manual
  inicial redimensionou a janela do navegador para simular "mobile" e concluiu erroneamente que o
  cursor customizado aparecia lá; redimensionar um Chromium de desktop não muda a capacidade real
  do ponteiro. Repetido com emulação de dispositivo touch de verdade (`devices["iPhone 13"]` do
  Playwright) confirmou o comportamento correto. Lição registrada em
  `docs/IMPLEMENTATION-STAGE-24.md` para não se repetir em testes manuais futuros.
- **[Microinterações] `useTilt` também controla o `scale` do clique, não só a rotação** — enquanto
  o ponteiro tilta um card, o GSAP passa a ser dono do `transform` inline dele, e um `transform`
  inline sempre vence qualquer regra de CSS para o mesmo elemento — mesmo um `:active { transform:
  scale(0.97) }` já existente desde fases anteriores. Sem incluir o `scale` do clique dentro do
  próprio `useTilt`, o feedback de pressionar ficaria mascarado sempre que o card já tivesse sido
  tiltado (praticamente sempre, em desktop). Ao sair do card (`pointerleave`), o hook limpa o
  `transform` inline por completo (`clearProps`), devolvendo o controle ao CSS.

- **[Smooth Scroll] Lenis via pacote raiz, provider escrito à mão — não `lenis/react`** — a lib
  oferece um `<ReactLenis>`/`useLenis` prontos, mas usá-los introduziria um padrão de
  componente/hook sem paralelo em nenhum outro lugar do projeto. `SmoothScrollProvider.tsx` segue
  o mesmo estilo de provider pequeno já usado em `Drawer.tsx`/`useReducedMotion.ts`, com controle
  explícito sobre o RAF único exigido pelo briefing (Seção 8).
- **[Smooth Scroll] Escopo por rota dentro de UM provider singleton, não um provider por página**
  — `isSmoothScrollRoute(pathname)` decide, dentro do único `SmoothScrollProvider` montado em
  `app/layout.tsx`, se a instância deve existir. Evita tanto uma árvore de layouts paralela (Seção
  51 do briefing: "não criar arquitetura excessiva") quanto duas instâncias vivas ao mesmo tempo
  (Seção 52).
- **[Smooth Scroll] Hash da URL NÃO tratado em JS próprio — removido depois de escrito** — uma
  primeira versão desta fase reagia a `window.location.hash` dentro do `SmoothScrollProvider`
  (`setTimeout` + `lenis.scrollTo` no mount). Checar
  `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md` (exigência do `AGENTS.md`
  desta versão customizada do Next.js: ler a documentação real antes de codificar) revelou que o
  Next.js 16 já resolve `#id` nativamente via `scrollIntoView()`, tanto no carregamento quanto em
  navegação por `<Link>`, e documenta `scroll-padding-top` como a compensação correta para headers
  sticky. Duplicar esse tratamento arriscava os dois mecanismos brigarem pelo mesmo scroll — a
  lógica própria foi removida, ficando só `scroll-padding-top: 88px` em `app/globals.css`.
- **[Smooth Scroll] `useScrollLock` autocontido, nunca dependente de uma instância de Lenis** — o
  mecanismo real é `overflow: hidden` + compensação de scrollbar no `body`; parar/retomar o Lenis
  (`lenis?.stop()`/`lenis?.start()`) é um reforço opcional, encadeado via optional chaining. Uma
  implementação que dependesse do Lenis para travar o scroll quebraria o painel "Meu Upgrade" no
  Builder, que nunca tem uma instância (Seção 4 do briefing: "Builder não deve depender do Lenis
  para funcionar").
- **[Smooth Scroll] `setState` derivado removido do efeito do `SmoothScrollProvider`** — a
  primeira versão chamava `setLenis(null)` como primeira linha do efeito sempre que a rota estava
  desabilitada; o lint `react-hooks/set-state-in-effect` apontou (corretamente) que isso é estado
  derivável sem nenhum efeito. Corrigido expondo `enabled ? activeInstance : null` direto no corpo
  do componente; o único `setState` que continua dentro do efeito (capturar a instância real recém
  -criada) é uma exceção justificada — mesmo caso já documentado acima para `Drawer.tsx` capturando
  `document.activeElement`.

- **[3D/WebGL] Three.js puro, sem `@react-three/fiber`/`drei`** — a lib oficial `three` já resolve
  tudo que esta fase precisa (renderer, shapes, shaders); adicionar toda a camada de reconciliação
  React do R3F introduziria um paradigma sem nenhum paralelo no resto do projeto (que sempre trata
  bibliotecas imperativas — GSAP, Lenis — via hooks/componentes escritos à mão, nunca um
  reconciliador React próprio). `UpgradeLogo3D`/`ProceduralAura` seguem a mesma receita de
  `SmoothScrollProvider.tsx`/`Drawer.tsx`: um `useEffect` monta/desmonta a biblioteca imperativa,
  React só decide SE o componente existe.
- **[3D/WebGL] Nenhum modelo `.glb`/`.gltf` — geometria e shader 100% procedurais** — sem
  ferramenta de modelagem 3D disponível nesta sessão para gerar/exportar um asset real, a
  alternativa honesta (mesmo raciocínio da síntese de som via Web Audio na Fase Microinterações) é
  construir a peça em código: `buildUpgradeMonogramGeometry.ts` extrude formas `THREE.Shape`
  desenhadas à mão, interpretando livremente (não reproduzindo pixel a pixel) o monograma real da
  marca. Zero asset para licenciar, pesar o bundle ou versionar.
- **[3D/WebGL] Shader de transição em cases/projetos avaliado e ADIADO, não implementado** — a
  auditoria inicial confirmou que `app/projetos/page.tsx`/`ProjectsTeaserSection.tsx` são
  placeholders explícitos desde a Fase 8 ("os primeiros cases reais... ainda não existem"; nenhuma
  imagem de projeto no repositório). Implementar um shader de dissolve operando sobre imagens
  fictícias violaria a disciplina de "nunca inventar conteúdo" seguida em todas as fases
  anteriores. A arquitetura de shader (uniforms nomeados, GLSL isolado do componente) já foi
  construída via `ProceduralAura` e fica pronta para um `ImageDissolveTransition` futuro quando
  cases reais existirem.
- **[3D/WebGL] `.heroGraphic`/`.finalGraphic` viram só o "envelope" de posição/tamanho — o visual
  original migrou para `.heroGraphicFallback`/`.finalGraphicFallback`** — necessário porque
  `clip-path` num elemento também recorta seus filhos: manter o `clip-path` diagonal no mesmo
  elemento que hospeda o canvas cortaria o monograma/aura em uma fatia estreita. Com o recorte
  isolado numa camada-filha própria (que serve de fallback, sempre presente), o canvas por cima
  ganha a área retangular inteira, sem perder o fallback CSS original em nenhum cenário.
- **[3D/WebGL] `useAvoidCursor` removido de `.heroGraphic`** — essa era a única interação-surpresa
  do site (Fase Microinterações). Com o monograma 3D assumindo o mesmo espaço e ganhando sua
  própria reação (mais sutil) ao cursor, manter as duas juntas no mesmo objeto seria contraditório
  (uma foge do cursor, a outra é convidada a segui-lo) — a peça 3D substitui completamente esse
  papel de "momento de descoberta" no Hero.
- **[3D/WebGL] Bug de hydration real causado por uma tentativa de silenciar lint** — a primeira
  versão de `useInViewport` inicializava o estado via
  `useState(() => typeof IntersectionObserver === "undefined")`, achando que evitava um
  `setState` dentro do efeito. Isso quebrou o SSR: essa expressão vale `true` no servidor (Node) e
  `false` no primeiro render do cliente (browser), um mismatch de hydration real, reproduzido de
  imediato com Playwright. Corrigido voltando o estado inicial para sempre `false` (idêntico nos
  dois lados) — lição: nunca resolver um aviso de lint calculando, no valor inicial de um `useState`,
  algo que só existe/difere no navegador.
- **[3D/WebGL] Falha na criação do `WebGLRenderer` também precisa de `try/catch`, não só
  `hasWebGL()`** — `hasWebGL()` testa a criação de um contexto num canvas descartável no MOMENTO
  da checagem; isso não garante que o `WebGLRenderer` real, criado depois, também vai conseguir
  (driver instável, contexto perdido entre os dois momentos). Sem esse `try/catch` adicional, uma
  falha aí lançaria direto de dentro do `useEffect`, sem nenhum Error Boundary tratando isso
  especificamente — quebrando a página (violação direta da Seção 42 do briefing). Confirmado que
  esse cenário é real e não hipotético: o próprio ambiente de teste (`jsdom`, sem WebGL de
  verdade) reproduz exatamente essa falha sempre que `hasWebGL()` é mockado para `true`.

- **[SEO] OG image e ícones gerados via `next/og`/`ImageResponse`, nunca um arquivo de imagem
  novo** — sem acesso a ferramentas de design/edição de imagem nesta sessão, gerar a imagem de
  compartilhamento e os ícones em código (a partir do logo real, `public/logo-mark.png`) é a
  alternativa honesta — mesmo raciocínio já usado para o som sintetizado (Web Audio, Fase
  Microinterações) e a geometria procedural do monograma 3D (Fase 3D/WebGL). Nenhum asset binário
  novo entra no repositório.
- **[SEO] `/builder` recebe `noindex` via meta tag, nunca `Disallow` no `robots.txt`** — as duas
  juntas na mesma URL é um anti-padrão documentado pelo próprio Google: bloquear via `robots.txt`
  impede o crawler de sequer buscar a página para LER a diretiva `noindex`, então uma URL bloqueada
  dessa forma ainda pode aparecer indexada (sem snippet) se for referenciada externamente. A
  combinação correta é página rastreável + `noindex` via `<meta>` — só `/admin` (de fato privado,
  atrás de autenticação) é bloqueado no `robots.txt`.
- **[SEO] Dados estruturados deliberadamente mínimos — só `Organization`/`WebSite`, só na Home** —
  o briefing pede para avaliar `LocalBusiness`/`ProfessionalService`, mas a Upgrade não tem
  endereço/telefone/redes sociais oficiais publicados no projeto; incluir esses campos seria
  inventar dados verificáveis por qualquer ferramenta de rich results do Google. `makesOffer`
  reaproveita a mesma fonte de dados (`features/builder/data/services.ts`) que
  `CapabilitiesSection` já usa na Home — nunca uma descrição de serviço nova/paralela.
- **[SEO] `SITE_URL` cai num fallback de desenvolvimento (`localhost:3000`) em vez de travar o
  build** — nenhum domínio de produção existe no projeto ainda (confirmado por busca no código).
  Fazer `metadataBase`/sitemap/robots dependerem de uma variável de ambiente ausente e travarem o
  build seria mais disruptivo do que necessário nesta fase; o fallback é visível (qualquer um que
  olhe o sitemap/OG antes de configurar `NEXT_PUBLIC_SITE_URL` vê imediatamente que aponta para
  localhost) — nunca um domínio adivinhado silenciosamente, que seria o erro real a evitar.
- **[SEO] `ProjectsTeaserSection` ganha `as="h2"` sem mudar `variant="h3"`** — a seção é irmã de
  "O que fazemos"/CTA final (ambas `h2`) na estrutura da Home, não uma subseção delas; usar `h3`
  quebrava a hierarquia semântica do documento. `Heading.tsx` já separa tag semântica (`as`) de
  estilo visual (`variant`) desde a Fase 18 exatamente para casos como este — nenhuma mudança de
  CSS, só a tag HTML real.

- **[LGPD] Consentimento padrão de `analytics` muda de `true` (Fase 17) para `false`** — a Fase
  17 já registrava essa escolha como PROVISÓRIA, à espera de uma tela real de consentimento.
  Agora que ela existe (`ConsentBanner.tsx`), a postura mais alinhada com "privacy by default"
  (briefing desta fase, Seção 70) é não medir nada até a pessoa decidir — mesmo sendo dado
  anônimo, sem PII. Efeito prático: GA4/o provider interno só recebem eventos depois de uma
  decisão explícita (aceitar tudo ou configurar com analytics ligado).
- **[LGPD] `setConsent` passou a exigir o objeto completo (`{analytics, marketing}`), não mais um
  `Partial`** — o único chamador real (o banner) sempre resolve os dois campos de uma vez
  (Aceitar todos/Recusar/Salvar preferências nunca decidem só uma categoria por vez); um `Partial`
  permitia um estado ambíguo ("decidiu só metade") que nunca deveria existir depois que o banner
  existe. Nenhum outro chamador dependia da assinatura antiga.
- **[LGPD] Bug real de `useSyncExternalStore`: `getServerSnapshot` retornando objeto novo a cada
  chamada** — a primeira versão de `useConsent.ts` tinha `function getServerSnapshot() { return
  { analytics: false, marketing: false } }` — um literal novo por chamada. React trata isso como
  "o snapshot mudou" a cada render, lançando "The result of getServerSnapshot should be cached to
  avoid an infinite loop" — reproduzido de verdade com Playwright (nenhum teste `jsdom` pegou
  isso). Corrigido hoisting o objeto para uma constante de módulo, devolvida sempre pela mesma
  referência. Lição: todo `getServerSnapshot`/`getSnapshot` de `useSyncExternalStore` neste
  projeto precisa devolver uma referência estável quando nada mudou — `getConsent()` já seguia essa
  regra (retorna `currentConsent` diretamente, nunca uma cópia) exatamente por essa razão.
- **[LGPD] `SiteFooter.tsx` não pode ter um `onClick` inline — precisa de uma fronteira de Client
  Component dedicada** — `SiteFooter` é um Server Component usado a partir de páginas que também
  são Server Components (incluindo `app/not-found.tsx`); um `<button onClick={fn}>` direto ali
  quebra o build ("Event handlers cannot be passed to Client Component props"), um erro que só
  aparece em `next build` (prerendering), nunca em `next dev` comum. Corrigido extraindo
  `OpenConsentPreferencesButton` (`features/privacy/components/`) como a única parte que precisa
  de `"use client"`, mantendo `SiteFooter` um Server Component leve como antes.
- **[LGPD] Logs de erro do Supabase reduzidos a `code`/`message` nos dois pontos que gravam dado
  pessoal** (`createLead`, `addLeadNote`) — o objeto de erro completo do Postgres pode, em alguns
  tipos de falha, ecoar um fragmento do valor em `details`/`hint`. Os demais `console.error` do
  projeto (leitura/listagem, ou tabelas sem dado pessoal como `analytics_events`) não foram
  alterados — mudança proporcional, só onde o dado realmente gravado é pessoal.
- **[LGPD] Canal de solicitação de titular reaproveita o atendimento comercial (WhatsApp/e-mail
  já trocados), em vez de um e-mail de privacidade dedicado** — decisão tomada com o usuário: o
  site nunca teve nenhum canal de contato geral publicado (nem um e-mail institucional
  genérico), então inventar um e-mail "privacidade@..." só para a política pareceria mais real do
  que é. Registrado como aceitável para este estágio do projeto, não como solução final — ver
  `docs/PRIVACY-LGPD.md`, Seção 12.
- **[LGPD] Nenhuma rotina automática de exclusão/expurgo de leads antigos criada nesta fase** —
  avaliada e adiada (briefing, Seção 34: "não precisa criar job complexo se não for necessário
  agora"); sem nenhum pedido real de exclusão ainda e sem uma decisão de negócio sobre excluir vs.
  anonimizar, construir essa rotina agora seria arquitetura especulativa. Registrada como
  pendência explícita da Etapa 29.

- **[SEGURANÇA] Rate limit em memória, por processo, sem Redis/Upstash** (`lib/security/
  rateLimit.ts`) — proporcional ao tráfego real do projeto hoje: nenhuma infraestrutura nova só
  para isso. Limitação aceita e documentada (`docs/SECURITY.md`): num deploy serverless com várias
  instâncias frias, o limite efetivo pode ser um múltiplo do configurado, porque cada instância
  tem seu próprio contador. Ainda assim cria fricção real contra abuso automatizado simples — o
  mesmo critério de proporcionalidade já usado para "CAPTCHA só se abuso justificar" (briefing,
  Seção 37): um contador central vira necessário só se um abuso real acontecer.
- **[SEGURANÇA] Honeypot rejeita com a MESMA mensagem genérica de qualquer outra falha de
  validação** (`submitLead.ts`) — nunca um texto ou código diferente que revelasse ao remetente
  que foi identificado como automação; mantém o princípio já usado no login ("credenciais erradas
  não revela se o e-mail existe") aplicado a um novo caso.
- **[SEGURANÇA] CSP sem nonce, configurada em `next.config.ts` (`headers()`), não via `proxy.ts`**
  — a documentação do Next.js recomenda nonce (`node_modules/next/dist/docs/.../
  content-security-policy.md`) mas exige renderização dinâmica em toda página para funcionar; a
  maioria das rotas deste projeto é estática de propósito (Fases SEO/Performance). Adotar nonce
  agora jogaria fora esse trabalho sem um ganho de segurança proporcional — a própria documentação
  oficial descreve a variante "Without Nonces" (CSP estática, com `'unsafe-inline'` em
  `script-src`/`style-src`) como a alternativa correta para quem não tem requisito de compliance
  que exija CSP estrita. Ver `docs/SECURITY.md`, Seção "Headers e CSP", para a lista completa de
  diretivas e por que cada domínio de terceiro está ali.
- **[SEGURANÇA] `leadPayloadSchema`/`sanitizeSearchTerm` ganham limites de tamanho que não existiam
  antes** (Etapa 29, Seções 18/20/41/95/97) — nenhum limite restringe um uso legítimo: toda
  pergunta do Builder é de múltipla escolha (nunca texto livre), e nenhuma busca administrativa
  real passa de 100 caracteres. Os limites existem só para que um cliente malicioso não monte um
  payload/consulta arbitrariamente grande direto contra a Server Action/repositório.
- **[SEGURANÇA] Vulnerabilidades do `npm audit` (vite/esbuild/@vitest/mocker) não corrigidas por
  upgrade forçado** — todas as três são `devDependencies` (cadeia do Vitest), nunca entram no
  bundle de produção, e o fix disponível é um bump de major do Vitest (`5.0.1`), que poderia
  quebrar os 620 testes existentes sem necessidade real (briefing, Seção 80: "não atualizar tudo
  cegamente... avaliar impacto"). Registrado como pendência de manutenção dedicada, não como
  vulnerabilidade de produção — ver `docs/SECURITY.md`, Seção "Dependências".
- **[SEGURANÇA] Correção de contagem: `npm audit` reporta 5 vulnerabilidades (3 moderadas, 1 alta,
  1 crítica), não 3** — a auditoria da Etapa 29 leu uma saída truncada do comando (`| head -100`)
  e reportou só 3. Reexecutado por completo na Etapa 30 (auditoria de dependências de
  performance): a 4ª e 5ª entradas (`vite-node`, `vitest`) fazem parte da MESMA cadeia já
  documentada (Vitest/Vite, dev-only) — a entrada "crítica" (`vitest`) exige o servidor de UI do
  Vitest (`vitest --ui`) estar rodando e exposto, o que este projeto nunca faz (`package.json` só
  tem `vitest run`/`vitest`, nunca `--ui`). Não muda a decisão de não corrigir por upgrade forçado
  — só corrige o número relatado. `docs/SECURITY.md` atualizado.

- **[PERFORMANCE] `@next/bundle-analyzer` avaliado e NÃO adicionado como dependência** — instalado
  experimentalmente para medir o bundle, mas a própria instalação reescreveu boa parte do
  `package-lock.json` (efeito colateral de dedupe do npm) e trouxe consigo uma cadeia de pacotes
  (`webpack-bundle-analyzer`, `ws`, `express`-like tooling) desproporcional a uma única medição
  pontual. A análise de bundle desta fase foi feita manualmente (tamanho dos chunks em
  `.next/static/chunks`, `grep` pelo conteúdo de cada chunk para identificar three.js/GSAP, e os
  `<script>` referenciados no HTML de cada rota) — suficiente para confirmar que Three.js já vive
  isolado num chunk sob demanda (nunca no bundle inicial da Home) sem precisar da ferramenta.
  Revertido por completo (`git checkout` do `package.json`/`package-lock.json` + `npm ci`) antes de
  prosseguir.
- **[PERFORMANCE] Quase-incidente: `git checkout -- package.json package-lock.json` durante a
  reversão acima apagou TODAS as dependências reais do projeto** — este repositório tem só 2
  commits (`85fe85f`/`54330f4`); todo o `package.json` acumulado desde a Fase 11 (Supabase, GSAP,
  Lenis, Zod, React Hook Form, Three.js etc.) existia SÓ na árvore de trabalho, nunca commitado.
  `git checkout -- <arquivo>` reverte para o `HEAD` commitado, que ainda era o `package.json` do
  `create-next-app`. Detectado imediatamente pelo `next build` quebrando com "module not found", e
  recuperado reescrevendo o arquivo com o conteúdo exato lido momentos antes na mesma sessão (não
  uma reconstrução por memória). Lição operacional para este projeto especificamente: `git status`
  mostrando um arquivo como `M` (modificado) aqui quase sempre significa "todo o trabalho real está
  na árvore de trabalho, não no histórico" — nunca tratar `git checkout`/`restore` como uma reversão
  barata neste repositório sem primeiro conferir se o commit por trás tem o conteúdo esperado.
- **[PERFORMANCE] Entrada do Hero (badge → título → subtítulo → CTAs) migrada de GSAP
  (`gsap.set`/`.timeline()` dentro de um `useEffect`) para uma animação CSS pura
  (`@keyframes` em `HeroSection.module.css`)** — medição real via Lighthouse (mobile, CPU
  throttled) identificou o H1 do Hero como o elemento de LCP da Home, com ~2,2s de "element render
  delay": o texto já existe no HTML (SSR), mas `gsap.set(opacity:0)` o escondia até a hidratação +
  timeline rodarem, competindo por main thread com o bootstrap do GSAP/ScrollTrigger/Lenis/
  Three.js. Uma animação CSS começa a rodar assim que o stylesheet é aplicado, sem depender de
  JavaScript. Duração/easing/stagger reaproveitam os MESMOS tokens que `motionConfig.ts` já
  espelhava (`--ds-duration-slow`, `--ds-easing-emphasized`, `--ds-stagger-sm/md`) — coreografia
  visual idêntica, sem custo de JS no caminho crítico. A regra global de `prefers-reduced-motion`
  (`styles/tokens.css`) ganhou `animation-delay: 0ms !important` para não introduzir um atraso de
  até 300ms nesse cenário (antes, o efeito GSAP nem rodava sob reduced motion; a versão CSS precisa
  dessa linha extra para o mesmo comportamento).
- **[PERFORMANCE] `UpgradeLogo3D` (WebGL do Hero) não monta mais imediatamente — espera
  `requestIdleCallback` (com fallback `setTimeout(200ms)` para navegadores sem suporte)** — mesmo
  já sendo `next/dynamic({ssr:false})` (código-split desde a Fase 3D/WebGL), o `useEffect` que cria
  o `THREE.WebGLRenderer`/geometria ainda rodava de forma síncrona assim que o chunk terminava de
  carregar, competindo pelo main thread no momento mais sensível do carregamento. Adiar para uma
  folga do navegador (ou um teto de 1,5s) não muda nada visualmente — o gradiente CSS
  (`.heroGraphicFallback`) já preenche o espaço o tempo todo — só move QUANDO a inicialização
  pesada acontece.
- **[PERFORMANCE] `logo-mark.png` nos três usos de `<Image>` (header, nav do Builder, admin) passa
  de `width={556} height={731}` (tamanho do arquivo-fonte) para dimensões intrínsecas = 2x o
  tamanho realmente exibido em CSS (`40×52`, `33×44`, `30×40`)** — medido via `next/image`: sem
  essa correção, o otimizador do Next pedia até 1200px de largura para um logo nunca exibido com
  mais de ~26px, e como não dá para AMPLIAR além da fonte, o resultado prático era sempre servir o
  PNG original inteiro (~31KB) em toda página. Com as dimensões corretas, o maior candidato do
  `srcSet` (2x) cai para ~2,2KB — medido antes/depois via `curl` contra uma build de produção real.
  O arquivo-fonte em si (`public/logo-mark.png`, 556×731) continua intocado — `app/icon.tsx`/
  `app/apple-icon.tsx`/`app/opengraph-image.tsx` o leem diretamente (não via `next/image`) para
  gerar favicon/OG em alta resolução, onde o tamanho grande é necessário.
- **5 SVGs padrão do `create-next-app` removidos de `public/`** (`next.svg`, `globe.svg`,
  `window.svg`, `vercel.svg`, `file.svg`) — confirmados por busca como nunca referenciados em
  nenhum lugar do código; ficaram esquecidos desde o commit inicial do projeto.

- **[TESTES] Playwright escolhido como framework E2E, backend fake por injeção de dependência (não
  mock de rede do navegador)** — nenhum framework E2E existia; Vitest/Testing Library continuam
  cobrindo unitário/integração (nunca duplicados). A alternativa óbvia para não gravar no Supabase
  real (`page.route()` do Playwright interceptando a rede do navegador) não funciona aqui: toda
  escrita passa por Server Actions, que fazem a chamada ao Supabase NO SERVIDOR — o navegador nunca
  expõe essa requisição para interceptar. A alternativa real foi um `if (isE2ETestMode())` explícito
  no topo de cada função de repositório e das Server Actions de auth, trocando para um backend em
  memória (`lib/testing/e2eStore.ts`) só quando `E2E_TEST_MODE=true` — variável que só existe no
  processo do `webServer` do Playwright, nunca em `next dev`/`next start`/produção reais.
- **[TESTES] `webServer` do Playwright sobe `next dev`, não `next build && next start`** — o que
  está sob teste é comportamento funcional, não performance (já coberta em `docs/PERFORMANCE.md`);
  `next dev` itera mais rápido. Custo aceito: a primeira visita a uma rota fria pode levar dezenas
  de segundos de compilação JIT do Turbopack — por isso o timeout global subiu para 45s
  (`expect.timeout` para 15s), não os padrões do Playwright.
- **[TESTES] Quase-erro: a primeira correção do bug do painel "Meu Upgrade" bloqueando cliques foi
  fechar o drawer automaticamente ao editar/adicionar outro serviço** — quebrou 4 testes unitários
  já existentes (`MyUpgrade.test.tsx`) que confirmavam, de propósito, que esse painel NUNCA fecha
  sozinho ao editar (é documentadamente "uma seção persistente, não um modal"). Reconhecido a
  tempo pelos próprios testes quebrando; a correção certa foi de CSS (`pointer-events: none` no
  overlay, mantendo o painel clicável), preservando o comportamento intencional. Lição: quando um
  teste já existente e deliberado quebra com uma correção nova, o teste geralmente está certo — a
  correção que precisa mudar de abordagem.
- **[TESTES] Conta fixa de E2E (`admin@e2e.test`) isenta do rate limit de login, só quando
  `E2E_TEST_MODE=true`** — logins de teste paralelos e repetidos contra a mesma conta esbarravam no
  limite de 5/5min (Etapa 29, correto e intencional em produção). O rate limit real continua
  verificado de ponta a ponta com um e-mail exclusivo por execução (`e2e/security.spec.ts`) — só a
  conta fixa usada pelos OUTROS specs fica de fora, para não confundir "teste E2E rodando em
  paralelo" com "tentativa de força bruta".
- **[TESTES] `Strict-Transport-Security`/`upgrade-insecure-requests` (Etapa 29) tornados
  condicionais a `NODE_ENV !== "development"`** — bug real e sério encontrado ao adicionar WebKit à
  suíte de fumaça: o WebKit aplica HSTS mais estritamente que Chromium/Firefox mesmo em
  `localhost`, forçando toda requisição seguinte para HTTPS contra um `next dev` que só fala HTTP —
  quebrava a aplicação inteira nesse navegador, silenciosamente. Não afeta produção (lá o domínio
  já é HTTPS de verdade, o cenário em que HSTS deve valer) — mas teria impedido desenvolvimento/
  teste reais em Safari indefinidamente se não fosse pego agora.
- **[TESTES] `workers: 2` (nunca ilimitado, nem só em CI) + `admin.spec.ts` serializado
  internamente** — o backend fake (`e2eStore.ts`) é um único módulo em memória compartilhado por
  toda requisição concorrente ao mesmo `next dev`; sob paralelismo alto, testes que mutam os mesmos
  leads-fixture (mudar status, criar nota) entravam em corrida uns com os outros. Confirmado via
  `admin.spec.ts --workers=1` sozinho (10/10 passando sempre) vs. suíte completa em paralelo
  (flakiness ocasional) — mitigação aceita, não uma correção definitiva (registrada como pendência
  se a suíte crescer o bastante para justificar um backend com isolamento real).
- **[UX] Título de sucesso muda de "Projeto validado com sucesso." (Fase 12) para "Recebemos seu
  projeto." (Etapa 32)** — a redação da Fase 12 evitava "Recebemos" deliberadamente porque, naquela
  fase, nenhuma persistência/integração real existia; dizer "recebemos" teria sido falso. Essa razão
  não existe mais desde a Fase 13 (Supabase real): este texto só é alcançado depois de uma gravação
  bem-sucedida no banco (`submitLeadSuccess()`, chamado em `LeadForm.tsx` só quando a Server Action
  confirma). Com a razão original superada, "validado" passou a ser a pior opção: soa como uma
  etapa de aprovação ainda pendente, gerando a dúvida que o briefing de UX pede para eliminar
  ("será que meu projeto foi aceito?"). "Recebemos seu projeto." é a redação que `docs/USER-FLOW.md`
  já previa desde a Fase 4 — não é uma invenção desta etapa.
- **[UX] CTA principal de `ServiceComplete.tsx` muda de "Ver Meu Upgrade / Finalizar" para
  "Continuar" — comportamento (`goToEntry()`) inalterado** — bug de UX real encontrado ao testar a
  tela como uma pessoa que nunca viu o site: os dois botões desta tela (o "principal" e "Adicionar
  outro serviço") sempre chamaram exatamente a mesma função; nenhum dos dois finalizava nem
  mostrava o Meu Upgrade de verdade, só devolviam à tela de categorias — a pessoa precisava
  descobrir sozinha o botão "Meu Upgrade" da barra de navegação para dar o próximo passo real.
  **Primeira tentativa de correção (revertida)**: fazer o botão principal abrir o drawer "Meu
  Upgrade" de verdade além de navegar. Descartada ao rodar a suíte E2E completa: esse mesmo botão é
  o caminho compartilhado que praticamente todo teste usa para "voltar depois de concluir um
  serviço", inclusive para configurar um SEGUNDO serviço em seguida (Cenário 2 do
  `docs/USER-FLOW.md`, Site + Tráfego) — abrir o drawer automaticamente cobria a tela de categorias
  bem no momento em que a pessoa mais provavelmente quer clicar num cartão por baixo dele. Achado
  pela própria suíte (26 specs passaram a falhar por "elemento intercepta clique"), não só pelos
  testes unitários — a mesma lição da entrada anterior sobre `MyUpgrade`/`pointer-events`: um
  comportamento que parece uma melhoria isolada pode quebrar um fluxo maior que depende do estado
  anterior dele. **Correção final**: só o texto muda, para "Continuar" — sem prometer "Finalizar"
  nem "Ver Meu Upgrade", e sem nenhuma mudança de comportamento ou de estado.
- **[UX] Subtítulo novo no seletor de categoria (`ServiceSelector.tsx`) e legenda nova no Score do
  admin (`LeadDetail.tsx`)** — dois achados de "expectation setting" (briefing de UX, Seções 4/5/59):
  quem entra direto no Builder (sem passar pela Home) não tinha nenhuma linha explicando que o fluxo
  é uma sequência curta de perguntas terminando num resumo; e o Score do admin aparecia como um
  número só, sem indicar que é uma heurística interna (`docs/LEAD-SCORE.md`), não uma nota
  definitiva do lead. As duas correções são uma linha de texto cada — nenhuma pergunta, regra de
  negócio, cálculo de score ou fluxo de navegação foi alterado.
- **[DEPLOY] Histórico do Git reconstruído em 24 commits (um por Etapa 11-32, mais protótipo e
  infra) a partir do estado final do repositório** — achado crítico da Etapa 33: o repositório só
  tinha 2 commits reais (`Initial commit from Create Next App` e `Implementa Etapas 8-10`); todo o
  trabalho desde a Etapa 11 existia só na árvore de trabalho local, nunca commitado nem enviado ao
  GitHub. Como o projeto Vercel já está conectado a este repositório, ele não tinha nada real para
  buildar. Decisão tomada com o usuário: reconstruir em commits granulares por etapa (em vez de um
  commit único ou poucos commits agrupados) para preservar rollback/blame por etapa no futuro, na
  medida do possível a partir de um único snapshot final — arquivos cumulativos que várias etapas
  tocaram (`docs/DECISIONS.md`, `package.json`) ficaram inteiros em um commit só, não fatiados,
  limitação reconhecida e sem solução melhor possível sem as fotografias intermediárias reais (que
  nunca existiram). Push para `master` fica pendente da confirmação do usuário sobre o
  comportamento de auto-deploy da Vercel (`docs/DEPLOYMENT.md`, Seção 3).
- **[DEPLOY] `engines.node` fixado em `package.json` (`">=20.9.0"`)** — não existia nenhum pino de
  versão de Node (nem `engines`, nem `.nvmrc`); o valor usado é o mínimo que o próprio Next.js
  16.3.5 declara em seu `package.json` (`node_modules/next/package.json`), evitando divergência
  entre o que o framework exige e o que o projeto documenta.
- **[DEPLOY] Estratégia de banco para Preview: opção B do briefing (Preview usa o mesmo Supabase de
  Production, sem restrição especial)** — decisão explícita pela leitura de que este é um projeto
  V1 ainda pequeno (o próprio briefing recomenda isso nesse cenário); criar um Supabase de staging
  seria infraestrutura duplicada sem necessidade real ainda. Risco aceito e documentado
  (`docs/DEPLOYMENT.md`, Seção 16): um envio de teste feito através de uma Preview URL cria uma
  linha real no banco de produção — mitigado por cuidado manual, não por uma barreira técnica.
- **[AWARD] Quatro refinamentos de acabamento (Etapa 36), todos CSS/tokens — nenhuma feature nova**:
  `letter-spacing` negativo em `display`/`h1` (nunca em corpo de texto); sombra sutil
  (`--ds-shadow-sm`/`md`, tokens já existentes) nos cartões do Builder; parâmetro opcional
  `scaleFrom` em `useRevealScrollMotion` para diferenciar a entrada de `ProjectsTeaserSection` da de
  `FinalCtaSection` (que continuam com o mesmo hook, só variando um valor); traço decorativo na cor
  de destaque no topo do `SiteFooter`. Nenhum dos quatro foi encontrado como problema crítico — a
  auditoria completa (`docs/AWARD-AUDIT.md`) concluiu que o sistema de motion/sound/WebGL já estava
  maduro o suficiente para não precisar de mudança estrutural nesta etapa.
- **[HERO] Monograma 3D sólido substituído por logo em partículas com magnetismo ao cursor** —
  pedido direto do usuário, fora da sequência de Etapas numeradas. `UpgradeLogo3D.tsx` e
  `buildUpgradeMonogramGeometry.ts` permanecem no repositório (testados, documentados em várias
  Etapas anteriores), só deixaram de ser referenciados no Hero — decisão de não deletar, para não
  descartar trabalho de uma fase anterior sem pedido explícito. O novo componente
  (`UpgradeLogoParticles.tsx`) segue a mesma arquitetura isolada dos outros efeitos WebGL do projeto
  (client-only, `next/dynamic({ ssr: false })`, fallback CSS do pai sempre por baixo, dispose
  completo no cleanup). Duas decisões técnicas específicas, registradas para não serem repetidas
  sem contexto numa fase futura:
  - **Amostragem de partículas a partir do PNG oficial (`public/logo-mark.png`), não do SVG
    enviado pelo usuário** — o SVG era um auto-trace (potrace) do próprio PNG, fragmentado em
    centenas de paths minúsculos e irregulares (ruído da vetorização de uma imagem com sombreado em
    gradiente), não um contorno limpo. Ler os pixels do PNG (já o arquivo oficial usado em toda a
    marca) via canvas 2D deu um resultado mais fiel à forma real e mais simples de manter do que
    tentar limpar aquele SVG. Ver o comentário no topo de `buildLogoParticleData.ts`.
  - **Interação com o mouse sem simulação física com estado (sem GPGPU, sem histórico de
    velocidade)** — o deslocamento de cada partícula é uma função instantânea da distância atual até
    o cursor, calculada inteiramente no vertex shader; só um único valor (`uMouseInfluence`) é
    suavizado no JS a cada frame. Suficiente para o resultado pedido ("atração suave, sem física
    exagerada") sem a complexidade de manutenção de uma simulação real — ver
    `shaders/logoParticles.ts`.
- **[HERO - correção] Bug real corrigido: `smoothstep` com argumentos invertidos em
  `shaders/logoParticles.ts`** — a primeira versão calculava o raio de influência do mouse e o
  desenho de cada partícula com `smoothstep(edgeMaior, edgeMenor, x)`. A especificação do GLSL
  define esse caso como comportamento indefinido (drivers diferentes podem produzir um corte quase
  binário em vez de um degradê suave). Era a explicação mais provável para dois sintomas relatados
  que pareciam contraditórios — "a reação ao mouse está fraca" e "aparece um círculo visível" — os
  dois consistentes com uma borda dura na fronteira do raio em vez de uma transição suave. Corrigido
  para sempre usar a ordem de argumentos garantida pela spec (`1.0 - smoothstep(edgeMenor, edgeMaior,
  x)`). Junto com a correção, três parâmetros foram reajustados por pedido direto do usuário: raio de
  influência reduzido à metade (`MOUSE_INFLUENCE_RADIUS`, 1.1 → 0.55), contagem de partículas
  praticamente dobrada (`PARTICLE_COUNT_DESKTOP`/`MOBILE`, 3200/1400 → 6000/2200) e a amplitude do
  movimento idle reduzida bastante (`IDLE_AMPLITUDE`, 0.045 → 0.012) — esse último valor, maior que o
  espaçamento típico entre partículas vizinhas na densidade original, era a causa real (mais do que o
  algoritmo de amostragem em si) da logo parecer um aglomerado sem forma reconhecível em repouso.
- **[HERO - correção 2] Diagnóstico completo pedido pelo usuário após a correção anterior não ter
  resolvido o problema relatado ("sem o mouse, não aparece logo nenhuma")** — em vez de continuar
  ajustando parâmetros de aparência, os pixels reais de `public/logo-mark.png` foram inspecionados
  fora do código de produção (script único, com `sharp`, descartado depois). Dois achados concretos,
  não suposição:
  - **`public/logo-mark.png` não tem transparência real** — 100% dos pixels amostrados têm alpha 255,
    incluindo o que parece "fundo vazio". `ALPHA_THRESHOLD` em `buildLogoParticleData.ts` é, portanto,
    um no-op para este arquivo; quem de fato separa logo de fundo é `DARK_LUMINANCE_THRESHOLD` (o
    fundo é quase todo luminância 0-9, a logo fica acima de 80) — confirmado por um preview ASCII da
    máscara resultante (61958/134720 pixels amostrados, ~46%, traçando um "U" reconhecível). O filtro
    de alpha foi mantido (no-op defensivo, não incorreto) para o caso de um PNG com transparência de
    verdade ser usado no futuro; a descoberta foi documentada em comentário no topo do arquivo.
  - **Bug real no fragment shader**: a cor era premultiplicada manualmente pelo alpha
    (`vColor * alpha`) e o mesmo alpha era enviado de novo no canal alpha da saída — mas
    `THREE.AdditiveBlending` já usa `SRC_ALPHA` como blend factor de origem, ou seja, a GPU
    multiplicava pelo alpha PELA SEGUNDA VEZ. Na prática, uma partícula em repouso (alpha 0.62) tinha
    brilho equivalente a ~0.38 (0.62²) — e como o alpha perto do cursor sobe perto de 1.0 (pouco
    afetado por elevar ao quadrado), a partícula perto do mouse parecia "aparecer do nada" comparada
    ao resto, quase invisível. Corrigido enviando `vec4(vColor, alpha)` sem premultiplicar, deixando a
    GPU aplicar o alpha uma única vez.
  - **Modo de debug temporário adicionado** (`?particlesDebug=1` na URL) — desliga motion/interação e
    força pontos brancos opacos com blending normal, para o usuário confirmar visualmente que a
    amostragem da logo está correta, isolada de qualquer escolha de cor/blending/tamanho. Para ser
    removido depois que a legibilidade em repouso for confirmada — não é um recurso de produção.
  - Diagnóstico dev-only (`console.info`, ativo só fora de produção) adicionado ao mount da cena, com
    contagem real de candidatos/partículas, dimensões do canvas e valores de uniforms — para não
    depender de suposição em uma próxima investigação.
- **[HERO - ajuste 3] O "círculo visível" nunca foi o shader de partículas — era o `CustomCursor`
  (halo verde de 28px, `border-radius` total, Fase Microinterações, Seção 9), um recurso GLOBAL do
  site, mostrado sobre qualquer área com `pointer: fine`, incluindo o Hero. Como `.heroGraphic` tem
  `pointer-events: none`, o alvo real do `pointerover` do `CustomCursor` ali nunca é o canvas — por
  isso a detecção de "elemento interativo" já existente nele nunca escondia o halo sobre a área de
  partículas.** Resolvido com um sinal transiente entre os dois componentes
  (`features/design-system/motion/cursorHaloSuppress.ts`, mesmo padrão de evento em `window` já usado
  por `sound.ts`/`SOUND_ENABLED_CHANGE_EVENT`): `UpgradeLogoParticles.tsx` já sabia, a cada
  `pointermove`, se o cursor está dentro dos limites do campo de partículas — passou a avisar
  `CustomCursor.tsx` disso, que esconde o halo (sem afetar o cursor nativo do sistema) enquanto
  suprimido. **O `CustomCursor` continua ativo normalmente no resto do site** — não foi removido nem
  alterado globalmente, só passou a saber ficar invisível sobre essa uma área específica.
- **[HERO - ajuste 3] Fundo do Hero (`.heroGraphicFallback`) espelhado horizontalmente**
  (`transform: scaleX(-1)`) por pedido do usuário, para melhorar o encaixe visual com a logo em
  partículas — escolhida em vez de recalcular o gradiente/`clip-path` manualmente, por ser mais
  simples e sem risco de introduzir um valor errado nessas coordenadas. **Superada no ajuste 4
  abaixo** — o usuário decidiu, na rodada seguinte, tirar esse elemento de trás da logo por completo
  em vez de só espelhá-lo.
- **[HERO - ajuste 4] Recorte diagonal decorativo tirado de trás da logo em partículas e deslocado
  para a esquerda da composição** — virou um elemento próprio (`.heroAccentGraphic` em
  `HeroSection.module.css`/`.tsx`), na orientação original (sem espelhar — o espelhamento do ajuste
  3 deixou de fazer sentido). `.heroGraphicFallback` (a camada atrás do canvas de partículas) deixou
  de ter o recorte/gradiente de marca e virou um degradê radial escuro e discreto, só para a logo
  "respirar" com menos interferência visual atrás dela — continua servindo de fallback caso o WebGL
  falhe (Seção 31 do briefing).
- **[HERO - ajuste 4] `CustomCursor` (halo verde de 28px que seguia o mouse, Fase Microinterações,
  Seção 9) REMOVIDO do projeto por completo, a pedido explícito do usuário** — o ajuste anterior só
  suprimia o halo sobre a área de partículas do Hero; o usuário esclareceu que não queria esse
  círculo em NENHUM lugar do site no desktop. Como o halo era a única razão de existir do
  componente, a decisão foi remover de vez (não deixar desabilitado/morto no código): apagados
  `CustomCursor.tsx`, `.module.css`, `.test.tsx` e o helper que ficou órfão,
  `features/design-system/motion/cursorHaloSuppress.ts` (criado no ajuste anterior só para
  comunicar com esse componente). Removidas as duas montagens (`<CustomCursor />` em
  `SiteHeader.tsx` e `BuilderNavigation.tsx`). Documentado aqui porque era um recurso de produto
  aprovado numa fase anterior (Microinterações) — sua remoção completa é uma reversão dessa decisão
  antiga, não uma limpeza de código morto por iniciativa própria.
- **[HERO - ajuste 5] Velocidade da reação ao mouse reduzida a ~20% (pedido: "5x mais devagar"),
  sem tocar em raio/força/quantidade de partículas/formação/idle** — os únicos dois números que
  controlam essa velocidade são as taxas de suavização de `UpgradeLogoParticles.tsx`
  (`MOUSE_INFLUENCE_EASE`, era `0.06` → `0.012`; `MOUSE_FOLLOW_EASE`, era `0.12` → `0.024`), nunca a
  força de atração/raio no shader (`shaders/logoParticles.ts`, intocado nesta rodada). O
  deslocamento de cada partícula já era recalculado do zero a cada frame a partir da posição atual
  do mouse (sem física com estado nem histórico de velocidade — decisão original documentada mais
  acima); reduzir essas duas taxas deixa esse recálculo convergir mais devagar para o alvo, o que dá
  a sensação de inércia/peso pedida sem introduzir nenhum delay artificial (a resposta continua
  contínua, quadro a quadro).
- **[HERO - ajuste 6] Mesmas duas taxas do ajuste 5, reduzidas mais ~3x** (pedido: "ainda mais
  lento") — `MOUSE_INFLUENCE_EASE` `0.012` → `0.004`; `MOUSE_FOLLOW_EASE` `0.024` → `0.008`.
  Histórico completo: `0.06`/`0.12` (original) → `0.012`/`0.024` (ajuste 5) → `0.004`/`0.008` (este
  ajuste). Nada além dessas duas constantes mudou — raio, força, contagem de partículas, formação da
  logo e background continuam exatamente como no ajuste 5.
- **[HERO - ajuste 7] Mudança de arquitetura: a posição do mouse lida pelas partículas deixou de
  ter QUALQUER suavização — passou a ser exata, no mesmo frame — e a "lentidão"/peso do efeito
  passou a viver inteiramente numa suavização por partícula, nova (`PARTICLE_EASE`), decorrelacionada
  da posição do mouse.** O usuário identificou corretamente um problema real de design nos ajustes
  5/6: `MOUSE_FOLLOW_EASE` suavizava a PRÓPRIA POSIÇÃO do mouse usada pelo shader — ou seja, o
  "centro de gravidade" ficava fisicamente atrasado em relação ao cursor de verdade, não só as
  partículas. Corrigido:
  - `MOUSE_FOLLOW_EASE` removida — `currentMouse` (`UpgradeLogoParticles.tsx`) agora recebe a
    posição exata do cursor a cada frame, sem interpolação nenhuma.
  - `MOUSE_INFLUENCE_EASE` (o liga/desliga da influência ao entrar/sair da área): `0.004` → `0.008`
    (pedido: "2x mais rápido").
  - **Mudança de arquitetura necessária para separar as duas coisas**: o cálculo de atração
    (deslocamento radial + redemoinho tangencial + teto de magnitude), que antes vivia inteiro no
    vertex shader como uma função puramente instantânea da posição do mouse, foi portado para JS
    (`renderFrame`, mesma fórmula, mesmas constantes 0.34/0.38/0.5/0.22) — e passou a ter estado
    por partícula: um buffer `renderedPositions` (Float32Array, começa igual a `basePositions`)
    converge (`PARTICLE_EASE = 0.016`) para o alvo que a atração pede a cada frame, e é isso —
    somente isso — que dá a sensação de peso. Isso é uma reversão parcial e deliberada da decisão
    original ("sem simulação física com estado, sem GPGPU") registrada mais acima: continua sem
    GPGPU (sem textura de posições, sem passes extras de shader), mas passou a ter um pequeno
    estado por partícula mantido e atualizado em JS. O vertex shader ficou mais simples: só aplica
    a respiração idle e calcula `falloff` (a partir da posição JÁ ATRAÍDA) só para brilho/tamanho,
    nunca para mover nada.
  - Performance: o novo loop por partícula em JS (até 6000 iterações, com `Math.sin`/`Math.sqrt`)
    roda só quando há interação de mouse em desktop (nunca em mobile/`reducedMotion`) — ordem de
    grandeza de dezenas de milhares de operações por frame, folga confortável dentro do orçamento de
    16ms a 60fps em qualquer hardware desktop razoável; sem medição formal de performance nesta
    rodada (mudança pequena o suficiente para não justificar remedir `docs/PERFORMANCE.md`).
- **[HERO - ajuste 8] Mesmo pedido do ajuste 7 ("2x mais rápido"), reaplicado sobre o estado já
  corrigido** — a arquitetura (mouse lido sem nenhuma suavização, peso vivendo só em
  `PARTICLE_EASE`) não mudou, só os dois números: `MOUSE_INFLUENCE_EASE` `0.008` → `0.016`;
  `PARTICLE_EASE` `0.016` → `0.032`. Confirmado que `currentMouse` continua uma atribuição direta
  (`=`), nunca um lerp — o centro de atração segue exato independente desses valores.
- **[HERO - ajuste mobile] A logo em partículas vira a PRIMEIRA cena da Home no mobile (antes da
  headline), com interação por toque equivalente ao mouse do desktop — desktop fica 100% intocado.**
  Pedido explícito do usuário: no mobile a logo estava "presa atrás do texto", funcionando só como
  fundo decorativo; ele queria uma experiência de duas cenas (logo em destaque → depois o conteúdo
  comercial), com o dedo funcionando como campo gravitacional, sem quebrar o scroll da página.
  - **Breakpoint**: `max-width: 640px` (o mesmo já usado no resto do arquivo/projeto para "mobile"),
    **composto com** `(max-height: 500px) and (orientation: landscape)` — achado durante o teste
    visual: um celular DEITADO (ex. 844x390) tem largura MAIOR que 640px e caía no layout desktop
    (absoluto, atrás do texto), sobrepondo a headline. A consulta por altura pega celulares deitados
    sem capturar monitores widescreen de verdade (altura tipicamente ≥ 700px).
  - **Reestruturação**: nenhuma mudança de JSX/DOM — `.hero` já é `display:flex; flex-direction:
    column`, então `.heroGraphic` ganhou `order:-1` nesse breakpoint (Flexbox reordena visualmente
    sem mexer na ordem real do DOM), e trocou `position:absolute` (desktop, atrás do texto) por
    `position:relative` (mobile, ocupa espaço de verdade, entra em fluxo antes do badge/headline).
    `.heroAccentGraphic` (recorte diagonal decorativo) some no mobile (`display:none`) — "sem
    elementos disputando atenção" no novo cenário de impacto.
  - **Altura reservada**: `height: 85svh` (85% da altura útil "de verdade" do viewport — `svh`, não
    `vh`, para não pular de tamanho quando a barra de endereço do navegador mobile aparece/some) com
    `min-height: 280px` (piso de segurança para paisagem muito baixa). Confirmado via Playwright que
    fica em 85% da altura em 4 viewports diferentes, sem cortar a logo nem invadir o texto.
  - **Interação touch/pointer**: reaproveita a MESMA física por partícula do mouse (nenhuma
    duplicação) — só a origem do alvo (`targetMouseNdc`/`targetInfluence`) muda. Desktop continua
    ouvindo `pointermove` em `window` (`isFinePointer`); mobile passou a ouvir
    `pointerdown/move/up/cancel/leave` diretamente no wrapper da logo (`!isFinePointer`), começando a
    influência em `pointerdown` (toque não tem "hover") e zerando em `pointerup/cancel/leave`. O
    gate do laço de atração em `renderFrame` mudou de `isFinePointer && !reducedMotion && !debugMode`
    para `interactive && frustum` (`interactive = !reducedMotion && !debugMode`), agora comum às duas
    origens.
  - **Scroll nunca bloqueado**: todos os listeners são `{ passive: true }` e nenhum chama
    `preventDefault()` — zero, não "raramente". CSS usa `touch-action: pan-y` (permite rolagem
    vertical nativa) em vez de `touch-action: none` (que mataria o scroll), exatamente a "solução
    equilibrada" pedida. Verificado via Playwright: com um toque simulado ativo sobre a área da
    logo, `window.scrollY` ainda avança normalmente com `mouse.wheel()`.
  - **Partículas desktop vs. mobile**: `PARTICLE_COUNT_DESKTOP` continua `6000`; `PARTICLE_COUNT_
    MOBILE` subiu de `2200` para `3200` — a logo no mobile passou de um grafismo pequeno de canto
    para quase a tela inteira, então a mesma contagem de antes ficaria visivelmente mais espaçada
    nessa área maior; ainda bem abaixo do desktop porque o laço de atração por partícula (JS, com
    `Math.sin`/`Math.sqrt`) agora também roda em touch, e CPUs de celular são mais limitadas.
  - **`prefers-reduced-motion`**: nada de novo precisou ser feito — o gate `interactive =
    !reducedMotion && !debugMode` já impede os listeners de toque (e os de mouse) de serem
    registrados quando `reducedMotion` é verdadeiro, herdando o comportamento já existente (um
    único `renderFrame(0)` estático, sem laço de animação).
  - **Arquivos alterados**: `features/design-system/webgl/UpgradeLogoParticles.tsx` (listeners de
    toque, gate unificado, `PARTICLE_COUNT_MOBILE`) e `features/site/components/home/
    HeroSection.module.css` (breakpoint mobile/landscape para `.heroGraphic`/`.heroAccentGraphic`).
    Nenhuma mudança em `HeroSection.tsx` (JSX) nem em nenhum arquivo/regra de desktop fora do novo
    bloco `@media`.
  - **Teste visual**: 4 viewports via Playwright headless antes de finalizar (375x667, 390x844,
    360x800, 844x390 paisagem) — screenshots conferidos manualmente (logo "U" claramente formada,
    grande, sem corte, sem sobrepor a headline, sem overflow horizontal), toque simulado
    (`PointerEvent` sintético, `pointerType:"touch"`) confirmado atraindo partículas, scroll
    confirmado funcionando durante o toque. Script descartável, não commitado.
- **[HERO - ajuste mobile 2] Correção: o gesto de ROLAR a página passando o dedo pela logo não
  gerava nenhuma interação (só reagia quando o dedo ficava parado sobre ela) + velocidade da
  atração no mobile ~3x mais rápida. Desktop 100% intocado.**
  - **Causa raiz do problema 1**: a implementação anterior (ajuste mobile 1) usava Pointer Events
    para o toque (`pointerdown/move/up/cancel/leave`). Quando o navegador reconhece que um toque
    virou um gesto de rolagem nativa (o que `touch-action: pan-y` explicitamente permite), ele emite
    `pointercancel` no ponteiro ativo e PARA de entregar `pointermove` — o gesto passa a ser tratado
    inteiramente pelo scroll nativo, sem mais nenhum evento chegando em JS. Por isso a interação só
    funcionava com o dedo parado (nenhum gesto de scroll acontecendo para o navegador "roubar" o
    ponteiro): scroll e atração por toque nunca conviviam ao mesmo tempo.
  - **Correção**: trocado Pointer Events por Touch Events "crus" (`touchstart`/`touchmove`/
    `touchend`/`touchcancel`) só no caminho de toque (`UpgradeLogoParticles.tsx`) — ao contrário de
    Pointer Events, `touchmove` continua disparando durante TODO o gesto, inclusive com o navegador
    rolando a página nativamente ao mesmo tempo, desde que `preventDefault()` nunca seja chamado
    (continua não sendo chamado em lugar nenhum deste arquivo — confirmado por busca no código). Os
    listeners continuam no `wrapper` (a captura de toque vai para o elemento tocado primeiro) e cada
    evento recalcula `getBoundingClientRect()` na hora, porque o próprio elemento pode estar se
    movendo na tela enquanto a página rola. `touch-action: pan-y` (nunca `none`) continua a mesma,
    em `HeroSection.module.css` — nada mudou aí.
  - **Velocidade mobile 3x mais rápida, parâmetros separados de desktop**: `MOUSE_INFLUENCE_EASE` e
    `PARTICLE_EASE` deixaram de ser constantes únicas compartilhadas e viraram
    `MOUSE_INFLUENCE_EASE_DESKTOP`/`_MOBILE` e `PARTICLE_EASE_DESKTOP`/`_MOBILE`, escolhidas em
    `startScene` via `isFinePointer` (a mesma variável que já decidia contagem de partículas e
    listener de mouse vs. toque). Antes → depois (só mobile; desktop permanece exatamente
    `0.016`/`0.032`):
    - `MOUSE_INFLUENCE_EASE_MOBILE`: `0.016` → `0.048` (3x)
    - `PARTICLE_EASE_MOBILE`: `0.032` → `0.096` (3x)
    Ambos os valores continuam bem abaixo de 1 (o teto de um `lerp` simples `x += (alvo-x)*ease`
    onde deixaria de ser suave e passaria a saltar direto pro alvo em um frame), então não introduz
    jitter/salto — só converge mais rápido.
  - **Confirmação de que o desktop não mudou**: `isFinePointer` continua controlando 100% do branch
    de desktop (listener `pointermove`/`mouseout` em `window`, inalterado) e as constantes
    `*_DESKTOP` mantêm exatamente os valores herdados dos ajustes anteriores — nenhuma lógica nova
    roda quando `isFinePointer` é `true`.
  - **Validação**: script Playwright (descartável, não commitado) disparando `TouchEvent`s reais
    (`new Touch(...)`/`new TouchEvent(...)`, não `PointerEvent`) — Caso 1 (toque parado, dedo se
    move dentro da logo): screenshot confirma atração visível e nítida das partículas na direção do
    toque. Caso 2 (toque inicia na logo e "sobe" na tela em vários passos, com o scroll real da
    página avançando junto a cada passo): zero erros de página, `touchmove` disparando normalmente a
    cada passo, `window.scrollY` avançou de `0` para `177` — grep confirma zero
    `preventDefault()` no caminho de toque e `touch-action: pan-y` inalterado.
  - **Arquivo alterado**: só `features/design-system/webgl/UpgradeLogoParticles.tsx`. Nenhuma
    mudança em `HeroSection.module.css`/`HeroSection.tsx` nesta rodada (layout, tamanho, posição e
    quantidade de partículas continuam exatamente como no ajuste mobile 1).

- **[BUILDER - Escolha o seu Upgrade] Camada visual/interativa nova para a tela de seleção de
  serviço (WF-03) — cenário espacial cinematográfico, cards com a arte fornecida (PNGs reais,
  nunca redesenhados), flutuação orgânica, tilt/hover, carrossel mobile. Nenhuma regra de negócio
  alterada; desktop das OUTRAS telas do Builder continua 100% intocado.**
  - **Análise prévia (pedido explícito do usuário antes de codificar)**: a tela existia em
    `ServiceSelector.tsx`, renderizada por `BuilderShell.tsx` quando `state.activeService` é nulo
    (`getSceneKey` → `"selector"`). Seleção de serviço = `startNewService`/`startEditingService`
    (`BuilderContext.tsx`), `service_selected` disparado só para configuração NOVA
    (`docs/ANALYTICS.md`). Cabeçalho de todo o Builder = `BuilderNavigation.tsx` (logo, som,
    "Começar de novo", "Meu Upgrade"). Transição entre cenas = `SceneTransition.tsx` (crossfade
    GSAP já existente, `markForward`/`markBackward`). GSAP (`^3.15.0`) e Lenis já instalados; nenhum
    carrossel de terceiros presente — decidido usar CSS `scroll-snap` nativo em vez de instalar
    embla/swiper (Seção 17: "não adicionar bibliotecas grandes sem necessidade").
  - **Assets**: os 4 PNGs fornecidos (3 cards + 1 fundo espacial) salvos em
    `public/builder/service-select/`. Achado durante o teste visual: o PNG de fundo fornecido tinha
    uma interface de EXEMPLO "queimada" nos próprios pixels (logo, "ETAPA 1/4", barra de progresso,
    "MENU") — visivelmente a composição do mockup inteiro, não um fundo isolado, contrariando a
    instrução explícita "background... SEM interface". Recortada (`sharp`, script descartável) só a
    faixa superior (~11.5% da altura) que continha essa UI de exemplo; o resto da imagem (o cenário
    espacial em si) não foi redesenhado, só reenquadrado.
  - **Componentização** (Seção 18 do briefing, nomes próximos aos sugeridos):
    `ServiceSelectorBackground.tsx` (cenário + drift ambiental + camada de parallax),
    `ServiceSelectorHeader.tsx` (logo + "ETAPA 1/4" + progresso + som + reset + botão de menu),
    `ServiceSelectorCard.tsx` (um card: imagem + flutuação + tilt + hover + clique + acessibilidade),
    `ServiceSelector.tsx` (orquestrador — mesmo arquivo/nome de antes, para `BuilderShell.tsx`
    continuar importando sem mudança de path).
  - **Cabeçalho só desta tela**: `BuilderShell.tsx` deixou de renderizar `<BuilderNavigation>`
    quando `state.step === "choosing_service"` — `ServiceSelectorHeader` assume o lugar, recebendo
    as MESMAS duas funções (`onToggleMyUpgrade`/`onResetSession`) que `BuilderNavigation` sempre
    recebeu. O botão redondo de "menu" aciona o MESMO drawer do "Meu Upgrade" que já existia (não há
    um segundo menu de verdade no Builder para abrir) — decisão explícita para não duplicar lógica.
    "ETAPA 1/4" é só um rótulo estático desta cena (o Builder não tem um contador de 4 macro-fases
    nas outras telas; inventar um agora mudaria a experiência delas, fora do pedido desta tarefa).
  - **Fundo z-index bug real**: `.wrapper` do cenário usa `z-index: -1` para ficar atrás do
    conteúdo — sem `.scene` declarar seu PRÓPRIO stacking context (`position: relative` sozinho não
    cria um), esse `-1` escapava para o ancestral `.shell` (`BuilderShell.module.css`,
    `background: var(--ds-color-bg)` preto sólido), deixando o cenário espacial invisível. Corrigido
    com `.scene { position: relative; z-index: 0; }`.
  - **Cards = imagem real, interação em cima** (Seção 19): cada card é um `<button>` com a imagem
    (`next/image`, `object-fit: contain`, proporção 1:1 preservada integralmente — nunca cortada/
    esticada) e um `<span>` visualmente oculto (nunca `display:none`) com o `label` do serviço, que
    também é o `aria-label` do botão. O selo "Configurado" (funcionalidade já existente antes desta
    reformulação) virou um `Badge` sobreposto, nunca desenhado na arte. Achado de acessibilidade: o
    `aria-label` do card NUNCA deve conter a palavra "Editar" — o painel "Meu Upgrade"
    (`MyUpgradeItem.tsx`) já usa "Editar" para seus próprios botões e, por ser uma seção persistente
    (pode ficar aberta ao mesmo tempo que esta tela), duas fontes de "Editar ..." colidiam.
  - **UM ÚNICO conjunto de cards no DOM** (achado real, não só de teste): a primeira versão
    renderizava os 3 cards DUAS vezes (uma fileira desktop + uma fileira mobile, cada uma escondida
    por CSS na outra ponta) — desperdiçava imagem/GSAP/listener em dobro de verdade (CSS
    `display:none` não remove do DOM) e quebrava a unicidade do texto acessível de cada card
    (`getByText` encontrava 2 ocorrências). Corrigido para `.cardsRow` único, que muda de
    comportamento (flex central vs. carrossel com `scroll-snap`) só via `@media`, nunca duplicando
    o conteúdo.
  - **Flutuação idle**: `@keyframes` único, parametrizado por custom properties
    (`--card-base-rotate/--card-float-y/--card-float-rot/--card-float-duration/--card-float-delay`),
    valores por serviço exatamente os do briefing (SITE −2°/±8px/5.8s, TRÁFEGO 0°/±11px/6.5s, DESIGN
    +2°/±7px/5.3s). Zerada globalmente sob `prefers-reduced-motion` (`styles/tokens.css`, regra já
    existente) — nenhum tratamento extra necessário. Card em hover/foco troca para `.settled`
    (`animation: none`, transiciona pro resting rotate) — só ELE, os outros dois continuam
    flutuando (Seção 10: "flutuação DAQUELE card", singular); os outros só ganham `.dimmed`.
  - **Tilt/hover/clique**: GSAP `quickTo` por card (rotateX/rotateY pela posição do cursor, teto de
    10°, "sensação de profundidade" sem "efeito de cartão girando"), próprio (não reaproveita
    `useTilt.ts`, já usado por outros cards do Builder/Home, porque precisa compor com `dimmed`
    vindo do PAI — quais dos 3 cards recebem o quê depende da cena inteira). Fase A do clique
    (compressão imediata) é `handlePointerDown`, síncrono, real.
  - **Decisão importante revertida**: a primeira versão adiava a ação real (`startNewService`) em
    ~420ms para dar tempo a uma sequência local "seleção em destaque → transição" (Fase B/C do
    briefing) tocar antes. Quebrava DEZENAS de testes de fluxo já existentes
    (`BuilderShell*.test.tsx`, `MyUpgrade.test.tsx`) que fazem `fireEvent.click` seguido de
    asserção SÍNCRONA (sem `await`) — e mesmo se os testes fossem ajustados, o React troca
    `ServiceSelector` por `QuestionRenderer` no MESMO commit da mudança de estado, então esse atraso
    nunca chegaria a ser pintado num navegador de verdade (o "outgoing" do `SceneTransition` é um
    remount fresco, sem o estado local do clique). Revertido para dispatch 100% síncrono, idêntico
    ao original — a Fase C (avançar de cena) já é inteiramente coberta pelo crossfade que
    `SceneTransition` sempre fez.
  - **Testes ajustados (não a lógica)**: 22 ocorrências de `getByText("Por onde você quer
    começar?")` (a headline antiga) em 4 arquivos de teste trocadas para o novo texto auxiliar
    ("Selecione um serviço para montarmos a solução ideal para o seu momento.") — waypoint de "a
    tela do seletor está visível", nunca a lógica do fluxo em si, que segue idêntica.
  - **Verificação**: lint/typecheck/build/testes completos (630/630) limpos. Testado visualmente via
    Playwright contra `next build` + `next start` (não só `next dev`, que mostrou flakiness
    intermitente de hidratação/HMR do Turbopack em `/builder` E na Home — confirmado pré-existente,
    não relacionado a esta mudança) — 5 execuções consecutivas sem nenhum erro de console/página.
    Confirmado manualmente: clique real avança para a primeira pergunta (`QuestionRenderer`);
    seleção por teclado (Tab + Enter) funciona; "Escolher outra área" retorna à cena cinematográfica
    corretamente; a tela de pergunta seguinte usa `BuilderNavigation` normal, sem nenhum resquício
    do tema espacial.

- **[BUILDER - Carrossel circular mobile na tela "Escolha o seu Upgrade"]**
  - **Pedido do usuário**: substituir SOMENTE a experiência mobile por um seletor circular
    "estilo videogame" (1 card central em destaque, 2 laterais parcialmente atrás, gesto de swipe
    circular/infinito, indicador "‹ ● ○ ○ ›"), preservando a versão desktop (fileira estática)
    intocada.
  - **Arquitetura**: novo componente `MobileServiceCarousel.tsx`/`.module.css`, reaproveitando
    `ServiceSelectorCard` sem alterá-lo — a árvore virou `position-wrapper` (`.cardWrapper`, novo,
    controlado por GSAP: x/escala/rotateY/opacidade/z-index do carrossel) → `floating-wrapper`
    (`.floatOuter`, já existente DENTRO de `ServiceSelectorCard`, dono só da flutuação idle) →
    card. As duas nunca disputam a mesma propriedade por estarem em elementos diferentes.
  - **Modelo de posicionamento**: em vez de 3 estados discretos (centro/esquerda/direita), a
    posição de cada card é uma função CONTÍNUA de um ângulo num "orbit" de 3 posições (seno/
    cosseno) — necessário porque, durante um arrasto, o card saindo de um lado precisa atravessar
    "atrás do centro" pra reaparecer do outro lado SEM nenhum salto/teleporte; com seno/cosseno
    isso é automático (a 180°, `sin=0`, o card fica exatamente atrás do card da frente e some por
    trás dele sozinho). Um mapeamento linear simples do cosseno não bastava: o valor de repouso a
    ±120° saía bem abaixo da faixa pedida (~0.82–0.88 escala / ~0.65–0.80 opacidade) — resolvido
    com uma curva (`Math.pow(front, 0.35)`) que preserva os extremos (0 nas costas, 1 na frente)
    mas eleva esse ponto médio.
  - **Gesto**: Pointer Events (não Touch Events) + `touch-action: pan-y` no container — MDN
    confirma que `preventDefault()` num `pointermove` NÃO impede scroll nativo; só a propriedade
    CSS `touch-action` de fato garante que um gesto vertical continue rolando a página, então o
    `preventDefault()` no código é só defensivo. Um pequeno threshold (8px) decide a intenção
    (horizontal vs. vertical) antes de capturar o ponteiro, e outro (48px) decide se o swipe
    "completa" (troca de card) ou volta pro estado atual.
  - **Clique**: tocar no card CENTRAL sempre dispara a ação real (`onSelect`, idêntica à do
    desktop); tocar num card LATERAL só o recentraliza (muda `activeIndex`), nunca abre o serviço
    direto — precisa de um segundo toque, já centralizado, pra selecionar (Seção "manter a lógica
    de seleção semelhante a um videogame").
  - **Renderização condicional, não CSS-only**: a primeira versão manteve a fileira desktop E o
    carrossel sempre montados, um escondido via `@media`. Quebrou ~28 testes de fluxo do Builder
    (`getByText`/`getByRole` encontrando 2 elementos com o mesmo rótulo acessível, já que jsdom não
    aplica `display:none` de media query) — e essa ambiguidade seria real pra qualquer leitor de
    tela que não respeitasse o CSS também. Corrigido com renderização condicional de verdade
    (`useIsMobileViewport()`, só um dos dois monta por vez).
  - **`window.innerWidth`, não `matchMedia`, para esse hook**: `vitest.setup.ts` já mocka
    `window.matchMedia` globalmente pra SEMPRE `matches: true` (padrão determinístico pro
    `useReducedMotion`/`useFinePointer` nos testes) — reusar `matchMedia` faria a checagem
    mobile/desktop também sempre voltar `true`, trocando silenciosamente a árvore de TODOS os
    testes do Builder pro carrossel novo. `window.innerWidth < 900` lê a largura de verdade (jsdom
    default é 1024px = desktop), mesmo padrão já usado em `motionConfig.ts#getSceneDistance`.
  - **Verificação**: lint/typecheck/build/testes completos (630/630) limpos. Testado visualmente e
    funcionalmente via Playwright: swipe completo troca de card corretamente e de forma circular
    (inclusive "dando a volta" pelo lado oposto), arraste acompanha parcialmente o dedo, setas
    `‹`/`›` replicam o swipe, tocar num card lateral recentraliza sem navegar e um segundo toque
    então seleciona, `prefers-reduced-motion` mantém o funcionamento idêntico (só sem easing), sem
    overflow horizontal nem erro de console em 390×844/375×667, e o desktop (1440×900) permanece
    pixel-a-pixel o mesmo de antes.

## Comunicação (copy) da Home e do fluxo

- **[Rodada de copy com a skill `copychief`] O papel da `copychief` é só comunicação** — melhora como o que já
  foi definido é comunicado (palavras, hierarquia de mensagem, CTAs, microcopy, argumentação, estrutura da
  Home como landing page). Estratégia, modelo de negócio, serviços, categorias, perguntas, funil e o Builder
  são decisões do dono do projeto e não são redefinidos por ela.
- **[Rodada de copy] Site e Design não ganham pergunta de orçamento do projeto** — decisão já tomada. Tráfego
  Pago mantém a pergunta de **investimento mensal em anúncios**, que não é o orçamento para contratar a Upgrade.
- **[Rodada de copy] O Builder é o principal mecanismo comercial e um diferencial de comunicação** — a Home
  explica por que entrar nele ("Como funciona"); não existe diagnóstico, quiz ou captura antes dele.
  "Monte seu Upgrade" continua sendo o CTA principal.
- **[Rodada de copy] `/projetos` fica** — é parte do site final. Enquanto não há cases, o texto da página é
  honesto e leva ao Builder; links e sitemap não foram removidos.
- **[Rodada de copy] Nada é inventado e imagens dependem do dono** — sem clientes, números, depoimentos, logos,
  prazos, contatos ou garantias fictícios; sem imagens de banco ou geradas. O que falta fica em
  `docs/CONTENT-TODO.md`, com especificação do asset, e em placeholders identificados no código. WhatsApp e
  prazo de retorno vêm de variáveis de ambiente (`lib/contact/siteContact.ts`) e só aparecem quando
  preenchidos.

---

*Decisões futuras devem ser adicionadas ao final de sua seção correspondente (ou em nova seção, se
necessário), sempre indicando a fase em que foram tomadas.*

## Tela de dados/envio — identidade visual (só aparência)

- **O que mudou:** fundo com o desenho da Upgrade atravessando a tela na horizontal (`LeadFormBackdrop`), título com destaque verde e sublinhado desenhado, campos com foco verde discreto, seta no botão "Enviar meu projeto", entrada curta de título/campos/botões. Nenhum campo, validação, estado, navegação, envio ou tela de sucesso foi alterado.
- **Asset:** não existia um "desenho passando" dedicado no projeto. Foram reaproveitados assets reais da identidade: marca "U" (`public/logo-mark.png`), estrelas verdes (`service-complete/stars-green.png`) e o mascote do resumo (`project-summary/summary-mascot.png`). Para trocar o desenho, basta trocar as imagens em `MarqueeGroup`.
- **Loop:** GSAP, `xPercent: 0 → -50`, `ease: "none"`, `repeat: -1` (38 s no desktop, 52 s no mobile) sobre uma faixa com DOIS grupos idênticos, cada um com no mínimo a largura da viewport — a emenda é exata e nunca há quadro vazio.
- **Legibilidade:** véu preto estático em degradê (e não `mask-image`, que custou ~12 ms/quadro em teste). O desenho fica forte nas laterais e recua atrás do formulário.
- **Reduced motion:** o desenho fica parado (deslocado 14%), sem animação de entrada.
- **Montagem:** pelo `BuilderShell`, fora do `SceneTransition` (um `position: fixed` dentro de um elemento com `transform` andaria junto com ele).

## Preparação para a Hostinger (build sem SWC nativo)

- `next.config.ts` virou `next.config.mjs` (mesmas opções) para o Next não precisar do SWC só para ler a
  configuração; `next.config.test.ts` passou a importar `./next.config.mjs`.
- Novo script `build:webpack` (`next build --webpack`) para servidores onde o SWC nativo não carrega e o Next
  usa o SWC em WebAssembly (que não suporta Turbopack). O `build` padrão não mudou.
- `engines.node` passou de `>=20.9.0` para `>=22.0.0`: o Supabase exige Node 22+ (no 20 o cliente lança erro).
- Detalhes, evidências e o que depende do servidor: `docs/DEPLOY-HOSTINGER.md`.

## Correção de alertas de segurança das dependências (08/10/2026)

- Next/eslint-config-next 16.3.8, sharp 0.35.5, source-map-js 1.2.2, brace-expansion atualizado, Vitest 4.1.11 e Vite 7 explícito.
  `braces` (sem correção publicada) é o único aviso restante, só em ferramenta de lint.
- Script `build` continua `next build --webpack` (Hostinger). CI e Dependabot adicionados em `.github/`.
- Detalhes, evidências de exposição e limites: `docs/SECURITY-DEPENDENCIES.md`.

## Ver Projetos — cases reais em `/projetos` (08/11/2026)

- **Escopo:** só `/projetos` + a frase do teaser "Projetos" da Home, que deixava de ser verdade. Builder, Meu
  Upgrade, Supabase, CRM, leads, header e footer não foram tocados.
- **Conteúdo:** só os dois cases reais (SM Design e Kai Hikari), nenhum número de portfólio nem "em breve".
  Cada recurso citado foi conferido no site ao vivo e/ou no código de cada projeto. O registro do que foi
  confirmado e do que ficou de fora (por não estar confirmado) está em `docs/PROJECTS-CASES.md`.
- **Composição (alternativas comparadas):** blocos alternados com mídia fixa (sticky) ao lado do texto ·
  showcase editorial · case ocupando a viewport · cards expansíveis · transição horizontal/cinematográfica.
  - Primeiro foi implementado **mídia fixa ao lado + texto**. A validação visual derrubou: a mídia ficava com
    metade da largura e o texto virava uma coluna longa demais (a página parecia documentação).
  - Ficou o **editorial**: cabeçalho e contexto lado a lado, mídia grande (até 1040px) na largura da página e
    as duas camadas lado a lado. Venceu em presença da mídia, rolagem mais curta e leitura em duas colunas
    naturais. Também não usa JS de pin e só reaproveita componentes do Design System.
  - Transição horizontal e case de viewport inteira ficaram de fora: são caras em performance, frágeis no
    mobile e seguem a regra antiga de "não usar scroll horizontal só porque parece sofisticado".
- **Argumento central:** cada case divide os recursos em **"Na tela do cliente" (front-end)** e **"Nos
  bastidores" (back-end)**, sempre com a tradução do termo ao lado. É o que mostra, com recursos reais, por que
  um projeto completo vale mais do que uma página simples.
- **Sem nomes de ferramentas ou fornecedores (decisão do usuário, 08/11/2026):** o bloco "Estruturado com"
  (Next.js, Supabase, Mercado Pago, GSAP) foi removido, e "Mercado Pago" no texto virou "plataforma de
  pagamento". O cliente não precisa disso e a agência não entrega a própria stack de graça. Um teste em
  `features/projects/data/projects.test.ts` impede que esses nomes voltem aos cases.
- **Celular:** a mídia vem primeiro. Cada recurso mostra só o título, e a explicação abre em "Ver como
  funciona" (`aria-expanded`). Do tablet para cima, tudo fica visível. A página caiu de ~7.000px para
  ~5.800px de altura em 360px.
- **Mídia (`ProjectMedia`):** moldura de navegador em CSS + celular sobreposto, com capturas reais dos sites
  como pôster provisório (`public/assets/projects/`). O lado do celular é escolhido pelo conteúdo da captura
  (`media.phoneSide`); no Kai Hikari, do lado esquerdo ele cobria o título da captura.
  - Vídeo futuro: basta preencher `media.video` nos dados. O pôster sai do `next/image`, e o arquivo só é
    pedido perto da tela (`useInViewport`) ou no clique.
  - Autoplay só sem movimento reduzido; o vídeo pausa fora da tela. Botão de play só existe quando há vídeo
    (nada de play falso sobre imagem).
- **Reuso:** `FinalCtaSection` ganhou `heading`/`support` opcionais (a Home continua idêntica) e é o CTA
  final de `/projetos`. O reveal é o mesmo `useRevealScrollMotion` da Home. Os componentes base são `Badge`,
  `Heading`, `Text`, `LinkButton` e `SectionContainer`. Componentes novos: `ProjectCase` e `ProjectMedia`
  (`features/projects/`).
- **CTA dos cases:** "Ver projeto ao vivo", `target="_blank"` + `rel="noopener noreferrer"` e "(abre em nova
  aba)" no nome acessível.

## Correções da auditoria de 09/11/2026

Base: relatório da auditoria (achados C1, C2, A2, A3, A9, A10 e a nota sobre a Fase 4). Só acabamento e
comunicação: perguntas, categorias, funil, valores salvos, payload do lead, Supabase e rotas não mudaram.

### Fase 1 — bugs e conversão

- **Contato numa configuração só (`lib/contact/siteContact.ts`).** WhatsApp (`NEXT_PUBLIC_WHATSAPP_NUMBER`),
  e-mail (`NEXT_PUBLIC_CONTACT_EMAIL`) e Instagram (`NEXT_PUBLIC_INSTAGRAM`), todos vazios até a Upgrade informar
  o dado real (nenhum contato oficial existe no projeto, na memória ou nos docs; o número `wa.me` que aparece em
  relatórios antigos do Playwright é do Kai Hikari, não da Upgrade). `getContactChannels()` lista só o que
  existe; `getPrimaryContactChannel()` escolhe WhatsApp → Instagram → e-mail.
- **"Não sabe exatamente do que precisa? Fale com a Upgrade" some sem canal.** Antes era um botão cinza
  desativado ("Canal de contato em breve"). Ausente é melhor do que "em breve". Com canal, vira um link ativo
  (ícone do canal, hover, foco visível, alvo de 44px) que abre a conversa.
- **Rodapé:** os canais configurados aparecem com ícone + texto, numa linha. Sem canal, nada aparece.
- **Kai Hikari em finalização:** `liveLinkStatus` nos dados do case (`"active" | "finalizing"`). O Kai está em
  `"finalizing"`: selo "Projeto em finalização" no lugar do botão e domínio só como texto. Reativar = trocar
  para `"active"` (`docs/PROJECTS-CASES.md`). SM Design não mudou.
- **"Meu Upgrade (n)" fora das telas do painel:** o painel continua só em escolha, perguntas e serviço
  adicionado (abrir o drawer por cima do resumo/formulário duplicaria editar/remover, decisão da Etapa 11).
  Nas outras telas:
  - resumo: o botão **não aparece**. Ali ele só levaria para a mesma tela, e o resumo já é a versão
    completa do Meu Upgrade (decisão do dono em 09/11/2026: "prefiro remover o botão dali");
  - formulário e erro de envio: o botão **leva ao resumo**; volta ao resumo (o mesmo "Voltar ao projeto"; os dados digitados já ficam
    salvos a cada tecla);
  - enviando: travado; projeto enviado: o botão some.
- **"← Voltar" na 1ª pergunta:** faz o mesmo que "Escolher outra área" (ou "Cancelar edição", numa edição).
  Usa a ação que já existia (`goToEntry`/`cancelServiceDraft`); nenhuma experiência nova.
- **Investimento em anúncios com rótulo:** no resumo e no Meu Upgrade, a resposta de `trafego_investimento`
  aparece como "Investimento mensal em anúncios: R$ 1.000 a R$ 3.000"
  (`features/builder/logic/summaryAnswerContext.ts`). Só apresentação: a pergunta, os ids salvos, o
  `buildServiceSummary` (usado também pelo admin) e o payload do lead são os mesmos.
- **Progresso: um sistema só, coerente com a Fase 3 (rótulo contextual + barra não numérica).**
  - Progresso GERAL = os 4 passos que a Home promete em "Como funciona" (Escolha o que precisa → Responda
    poucas perguntas → Monte e revise o seu Upgrade → Envie e receba o retorno). Aparece no cabeçalho das duas
    barras do Builder (`BuilderJourneyProgress`), com o nome do passo + 4 traços que avançam de verdade. Os
    textos vêm de uma fonte só (`features/builder/data/journeySteps.ts`), usada também pela Home.
  - Progresso DENTRO do serviço = a barra do serviço + o rótulo contextual (nome do serviço, ou "Só mais uma
    coisa" na última pergunta). Mesmo cálculo nas duas apresentações (`getQuestionProgress`, pela posição
    real da pergunta no caminho).
  - Saíram: "Etapa 1/4" fixo, "1 de 3", "03. Pergunta do Builder (Site)" e "2/3". Leitores de tela continuam
    ouvindo a posição ("passo 2 de 4", `aria-valuenow`).
  - O "Etapa x/4" numérico sugerido como direção foi trocado pelo nome do passo para não contrariar a decisão
    da Fase 3, que proíbe "X de Y" na tela.
- **CTA da tela "Serviço adicionado":** restaurada a decisão "Fase 4 - revisão": **"Finalizar meu projeto"** é o
  principal (leva ao resumo, o que "Ver resumo do projeto" fazia) e **"Adicionar outro serviço"** é o secundário.

### Fase 2 — visual e UX

- **Logo do Hero (A4):** só posição/escala/breakpoint. No computador e no tablet deitado (≥900px) o envelope
  das partículas fica inteiro dentro do Hero (`right: 0`, centralizado na altura do texto, até 620px): o "U"
  cabe inteiro e não encosta no título (medido em 1920, 1440, 1366, 1180 e 1024). No tablet em pé (641–899px)
  a logo usa o mesmo arranjo do celular, como primeira cena acima do título, com altura própria. Física,
  densidade e interação das partículas não mudaram; o celular continua igual.
- **"O que fazemos" sem pin (A5):** o pin começava em "top top" e deixava uma tela inteira vazia antes dos
  cards aparecerem; o recorte ligado ao scroll deixava texto cortado parado. Ficou a mesma ideia de
  "apresentação em sequência", como entrada simples: a moldura ainda "abre" (recorte + escala, por tempo, uma
  vez) e os cards sobem em sequência ao aparecer. Reduced motion: nada anima. Detalhes em
  `docs/SCROLL-STORYTELLING.md`.
- **Tela de sucesso (A7):** mesma linguagem do Builder (janela com 3 pontinhos + check em pixel art da tela
  "Serviço adicionado"). Comunica: deu certo, o que foi montado, que ficou registrado, o que acontece agora
  (prazo só se configurado). CTA: com WhatsApp → "Continuar pelo WhatsApp" + "Ver projetos"; sem WhatsApp →
  "Ver projetos" + "Voltar ao site". "Iniciar novo projeto" virou link discreto. Os serviços aparecem pelo nome
  da categoria (o mesmo do Resumo).
- **Tela de erro do envio:** com WhatsApp configurado, oferece "Chamar no WhatsApp" como plano B.
- **Projetos na Home (A1):** teaser visual com os dois cases reais, reaproveitando `ProjectMedia` e os dados
  de `projects.ts` (capturas reais, `next/image` preguiçoso). Cada case leva a `/projetos#<case>`; CTA geral
  "Ver projetos". Nenhum link para site de cliente. O selo "Projeto em finalização" não aparece na Home: o
  teaser não leva ao site ao vivo, então o aviso só aparece em `/projetos`, onde o link existiria.

### Fase 3 — performance no celular

- **Partículas no toque:** prévia estática (imagem gerada uma vez da mesma nuvem, ~26 KB, só CSS) até o primeiro
  gesto; aí o efeito WebGL monta por cima, com a mesma física. A decisão aprovada ("a logo em partículas é a
  primeira cena no celular") continua valendo: o que aparece primeiro é a mesma nuvem, só que parada até o toque.
  Computador inalterado. Constantes compartilhadas em `features/design-system/webgl/logoParticlesConfig.ts`.
- **Cartas do Builder:** sem `lazy`; carta central do carrossel com prioridade alta.
- Números antes × depois e o que ficou de fora: `docs/PERFORMANCE.md`, "Rodada de 09/11/2026".

### Fase 4 — pendências, acessibilidade e protótipo

- **Provas (tráfego, design, social), depoimentos e "quem está por trás":** nenhum material real existe no
  projeto, então nenhuma seção ou estrutura vazia foi publicada. Pendências registradas em
  `docs/CONTENT-TODO.md` (seção 8), com o lugar natural de cada uma.
- **Privacidade:** a decisão sobre nomes de fornecedores e Vercel × Hostinger continua com o dono. Só entrou a
  correção técnica de `og:title`/`twitter:title` próprios em `/privacidade` e `/projetos`.
- **Acessibilidade (só onde foi tocado ou trivial):** link "Pular para o conteúdo" no cabeçalho público (leva
  ao `<main id="conteudo">` de Home, `/projetos`, `/privacidade` e 404); "Começar de novo" com alvo de 24px;
  rodapé com contraste do "©" e alvos de 24px (Fase 1).
- **Protótipo "O U que se monta" (`/lab/builder-logo`):** demonstração isolada da ideia E1 (1 serviço acende uma
  parte do U, 3 completam). Não está ligado ao Builder nem à Home, usa a mesma amostragem da logo, tem
  `noindex` e responde 404 em produção (mesmo padrão de `/builder/experiencia`). Mapeamento das partes
  (Site = metade prata, Tráfego = metade verde, Design = base curva do U) é só para a demonstração.

## Nova Home (26/11/2026)

Base: briefing do dono "PROMPT MASTER — Redesign completo da Home" (26/11/2026). Escopo: Home, cabeçalho e
rodapé (compartilhados), pré-seleção de serviço no Builder e eventos `home_*`. Banco, autenticação, admin,
`/projetos` (conteúdo), `/privacidade` (texto) e as perguntas do Builder não mudaram.

### Estrutura e componentes

- Ordem do briefing: header → Hero → "O que você quer tirar do papel?" (`#servicos`) → portfólio
  (`#projetos`) → diferenciais (`#sobre`) → Security Control (`#seguranca`) → plataformas (`#solucoes`) →
  processo (`#como-funciona`, mantém os links antigos) → FAQ (`#perguntas`) → CTA final (`#contato`) → footer.
- Copy e dados fora dos componentes: `features/site/data/home/` (`homeContent.ts`, `homeProjects.ts`,
  `platforms.ts`, `homeLinks.ts`, `statusLabels.ts`). Novo case = um item em `HOME_PROJECTS`; nova plataforma
  = um item em `PLATFORMS` + um visual em `PlatformsSection`.
- Saíram `CapabilitiesSection`, `HowItWorksSection`, `ProjectsTeaserSection` e `useCapabilitiesScrollMotion`
  (substituídos pelas seções novas). `journeySteps.ts` continua sendo do Builder (progresso geral); a Home
  agora mostra o processo comercial de 5 etapas do briefing, que é outra coisa.
- `FinalCtaSection` continua um componente só: `/projetos` usa o padrão de antes (sem mudança visual); a Home
  usa `variant="home"`.

### Hero

- A logo em partículas aprovada continua sendo a área visual (mesma lógica de carga: computador no ocioso,
  toque com prévia estática até o 1º gesto). É o ponto de extensão para WebGL/3D/animações do logo.
- Título maior que o `display` do Design System (só no H1 da Home), em duas frases num único H1; "Merece um
  Upgrade." em verde com traço desenhado (CSS, uma vez). Entrada 100% CSS (protege o LCP, Etapa 30).
- No computador, a coluna de texto termina antes do miolo do "U" (`max-width` calculado pelo tamanho do
  envelope das partículas). O recorte diagonal decorativo (`.heroAccentGraphic`) saiu do JSX: ficava atrás do
  microcopy e da nova faixa de frentes; a regra CSS ficou para a direção de arte decidir.
- CTA principal "Começar meu projeto" → `/builder`; secundário "Explorar projetos" → `/#projetos`.

### Cabeçalho e rodapé

- Menu: Serviços · Projetos · Soluções · Sobre · Contato (`PRIMARY_NAV`). Só `/projetos` é página; os outros
  são âncoras de seções que existem (destino provisório até existirem landing pages). Links com `/` na frente
  para funcionarem de qualquer página. Os 5 itens aparecem na barra a partir de 1024px (abaixo, no menu).
- CTA do cabeçalho e do fechamento: "Montar meu Upgrade" (texto do briefing; substitui "Monte seu Upgrade" na
  Home e no cabeçalho de todas as páginas). `/projetos` mantém o próprio CTA final como estava.
- Menu mobile: Esc fecha e devolve o foco ao botão; botão com 44px; itens com 48px.
- Rodapé em colunas (marca + descrição, Serviços, Projetos, Plataformas, Contato, legal). Contato só com canal
  configurado; sem canal, a coluna mostra "Conte seu projeto pelo Builder". Nenhuma rede, endereço ou CNPJ.

### Builder

- **Pré-seleção pela URL** (`/builder?servico=site|trafego|design`, `features/builder/logic/servicePreselection.ts`):
  só numa tela de escolha sem rascunho/edição; nunca duplica serviço confirmado; nunca apaga nada (dispara a
  mesma ação do clique no card); sai da URL logo depois de lida (recarregar não reabre). Testes unitários e E2E.
- **Sistemas Personalizados — NÃO implementado no Builder real (pendência fundamentada).** O banco aceitaria
  (o projeto do lead é JSONB; nenhuma constraint de serviço), mas o risco está no produto:
  - `ServiceId` é usado em ~40 arquivos, e vários são `Record<ServiceId, …>` visuais: arte de cada carta do
    seletor (`ServiceSelectorCard`: imagem, recorte, flutuação), cutscene, tema do painel especial, fundo,
    título do resumo. Uma 4ª carta exige arte própria (não pode ser inventada) e um seletor desenhado para 3.
  - Também mudariam o schema do lead (`leadPayloadSchema`), o schema de analytics, o Lead Score
    (`calculateLeadScore`), os filtros do admin e o protótipo "O U que se monta" (3 serviços completam o U).
  - Hoje uma ideia de sistema já tem caminho real: "Criar um site" → "Plataforma / Sistema" (com login,
    painel, pagamentos/assinaturas e integrações). O card "Tenho uma ideia de sistema" abre o Builder na
    escolha de serviços e diz isso numa dica curta.
  - Proposta para a 2ª etapa (sem migração): `ServiceId` ganha `"sistemas"` com 4 perguntas de escolha única
    (tipo de ideia; problema principal; funcionalidades essenciais — múltipla; estágio atual), arte da carta,
    tema, título de resumo, entrada no `leadPayloadSchema`/analytics e um perfil no Lead Score. Exige a arte da
    4ª carta e decisão do dono sobre o seletor com 4 opções.

### Portfólio, plataformas e Security Control

- SM Design e Kai Hikari reaproveitam necessidade, solução, recursos (só títulos conferidos) e capturas de
  `features/projects/data/projects.ts`; categoria do briefing; CTA "Ver o case completo" → `/projetos#<slug>`.
  Kai continua "Projeto em finalização" (conferido em 26/11/2026: o site ao vivo ainda mostra marcadores
  `[INSERIR…]`), sem link ao vivo.
- MZR Grafix: "Em desenvolvimento" (repositório próprio, não publicado — `CLAUDE.md`/`README.md` do projeto).
  Recursos como "Em construção"; nenhum link ao vivo nem página de case; CTA "Quero uma loja assim" → Builder
  com Site. Mídia: a logo oficial branca (`public/brand/logo-horizontal-branco.png` do projeto da MZR,
  convertida para WebP 720px sem distorção, com área de proteção) no preto da identidade, com legenda dizendo
  que as telas reais entram quando a loja for publicada. As artes de produto não foram usadas (ainda mostram a
  marca SM).
- Upgrade Negócios: status por módulo conferido em `upgrade-negocios/PRODUCT.md` e `docs/estado.md`
  (24/10/2026). "O painel do Kai Hikari já funciona nesta plataforma" é fato do `PRODUCT.md`. Custos, margens e
  gestão financeira aparecem como "Planejado".
- Prospekta: "Em uso interno" (`Prospekta/CLAUDE.md`, `docs/2.0/README.md`). Existe um endereço público do
  projeto (`*.vercel.app`), mas o cadastro de clientes depende de configuração e a página mostra planos e
  preços — por isso a Home não linka para ele nem captura a tela.
- CTAs "Conhecer o …": sem landing page, abrem os detalhes no próprio painel (`aria-expanded`); com `href`
  preenchido em `platforms.ts`, viram link sem mudar componente.
- Security Control: só a copy do briefing + 3 capacidades; selo "Tecnologia em implantação"; console de
  demonstração com rótulo visível "Exemplo · Demonstração com dados fictícios", eventos genéricos e nenhum
  status de bloqueio. Nada de arquitetura, números de testes ou cenários.

### Motion

- Hero: entrada CSS escalonada + traço do título; mesmo scroll de antes (`useHeroScrollMotion`).
- Seções: `useRevealScrollMotion` (entrada única) e o novo `useGroupRevealScrollMotion` (um gatilho por bloco
  grande: cases e painéis — é o ponto de extensão para o ScrollTrigger avançado). Processo:
  `useProcessScrollMotion` (linha enche com scrub suave via variável CSS + `transform: scale`). FAQ e detalhes
  das plataformas: altura com grid 0fr → 1fr. Security: varredura e pulso só enquanto a seção está na tela.
- Nada de pin, nada que prenda a rolagem; `gsap.context().revert()` em todos; reduced motion desliga tudo.

### SEO

- `SITE_TITLE`/`SITE_DESCRIPTION` passam a citar sistemas (o resto da metadata e o JSON-LD continuam iguais).
  Sem `FAQPage` em dados estruturados (o Google restringe esse resultado; nada a ganhar agora).

### Validação (26/11/2026)

- `npm run lint`, `npx tsc --noEmit`, `npx vitest run` e `npm run build` (webpack): aprovados. O Next 16.4.2
  interrompe a 1ª execução de `next dev`/`next build` com um aviso de vulnerabilidade ("Retry the same command");
  a 2ª execução segue. Nenhuma dependência foi atualizada (fora do escopo; fica a recomendação de avaliar o
  patch de segurança do Next em tarefa própria).
- Playwright, Chromium (suíte completa): todos aprovados, incluindo `builder-preselection.spec.ts` e
  `home.spec.ts` (novos). Fumaça em Firefox/WebKit/celular: a jornada até o envio falhou por limite de envio
  de leads do backend de teste (5 a cada 10 min, em memória, compartilhado com a suíte do Chromium); num
  servidor novo, o Firefox passa. Em WebKit e nos dois celulares emulados, a jornada para no carrossel do
  Builder (o helper não encontra a carta "Criar um site" visível) e o login do admin no celular fica coberto
  pelo aviso de cookies — nenhum desses arquivos mudou nesta rodada (Builder, helpers e dados idênticos ao
  checkpoint). Ficam como pendência de infraestrutura de teste.
- Navegador real (Chromium do Playwright, build de produção): 360, 390, 768, 1024, 1440 e 1920 sem rolagem
  horizontal, sem erro de console nem aviso de hidratação; 18 links únicos da Home conferidos (rota 200 e
  âncora existente); menu, Esc, FAQ (clique e teclado), "Conhecer o …", foco visível e as entradas no Builder
  (Hero, card com pré-seleção, card de sistemas, CTA final). Único aviso: CSS de `/builder` e `/projetos`
  pré-carregado pelo prefetch de links do Next (comportamento do framework). Safari real e celular físico não
  foram testados.

## Hero Upgrade Core (26/11/2026)

Base: "Prompt Master V2.0" do dono (condensado na especificação de trabalho) e
`docs/hero-core/ART-DIRECTION.md` (todos os números). Ramo `feat/hero-upgrade-core`. Módulo isolado e
reversível em `features/site/hero-core/`; reverter = voltar `HeroSection.tsx`/`.module.css`,
`useHeroScrollMotion.ts` e `app/page.tsx` ao commit `9349ad5`.

### Arquitetura

- **Config central** `config/heroCoreConfig.ts`: todos os parâmetros da Seção 8 (desktop/celular,
  qualidades). Desvios marcados com `DESVIO:` no próprio arquivo.
- **Layout + projeção única** `layout/stageLayout.ts`: tamanho/centro óptico do conjunto, passo P, halo,
  zonas, e `project()` (ref px → palco) com a MESMA câmera/pose do Three.js (FOV 18°, distância que dá
  `alturaDoConjunto` exata, rotação X 4° / Y −6°). Trilhas SVG, pulsos 2D, canvas WebGL e o vetor do
  fallback (CSS `perspective()` = distância focal) usam essa projeção — alinhamento em qualquer tamanho.
- **Geometria da marca** `brand/logoGeometry.ts` (sobre `upgradeLogoPaths.ts`): polígonos densos das regiões,
  as 15 portas da Seção 2.5 encaixadas por raio na direção de aproximação (1º contato real com o contorno),
  contornos de energia com tipo por amostra (branco / verde / petróleo).
- **Gerador de circuitos** `circuits/generateCircuits.ts`: "propõe e valida" com semente (`upgrade-core-v1`).
  Moldes da gramática (entrada perpendicular, jogs de 45°, variante com degrau de 90° no desktop, cantos em
  45°), barramentos a P/2, ramais 45° para longe da logo, secundárias terminando a 1–8 × P do halo. Cada
  trilha só entra se passar em todas as regras (ângulos, mínimos, dobras, halo só no último segmento, vão
  do U, corte verde, respiro, indicador, faixas de borda, zonas de silêncio, folga 1 × P, zero cruzamentos).
  Renovação gera outra secundária no mesmo slot com semente derivada.
- **Estado** `state/heroCoreStore.ts`: singleton de módulo (sem Web Storage). Fases só para frente; relógio
  `performance.now()` desde o 1º quadro; rolar não para o relógio; aba oculta pausa; remount/navegação
  client-side continuam do mesmo tempo; refresh reinicia. Qualidade só desce.
- **Energia** `energy/`: pulsos (pool fixo, Poisson, mix 55/25/15/5, cooldowns de trilha 1,6 s e de porta
  700 ms, 40 % por borda, ondas em pool próprio) e energia da logo (luz pelos contornos reais nos dois
  sentidos, salto do corte em 120 ms, cunha nunca acende, pontos quentes, bump de emissão por região,
  varredura do nome). O shader dos contornos e o fallback 2D usam a mesma fórmula.
- **Render**: trilhas em SVG (dashoffset), pulsos em Canvas 2D (pedaços ao longo das amostras + sprites
  aditivos pré-renderizados, sem `shadowBlur`), logo em WebGL (`webgl/logoScene.ts`, `import()` dinâmico)
  ou vetor + overlay 2D no fallback.
- **Coreografia** `engine/introTimeline.ts`: timeline GSAP `heroCore.intro` PAUSADA (rótulos dormant,
  transmit, converge, activate, operate; sub-timelines intro.traces/logo/contour/name). O motor faz
  `timeline.time(relógio)` a cada quadro do `gsap.ticker` (único relógio); saltos (volta de rolagem,
  remount, resize) usam `suppressEvents` — nada reinicia, nada dispara atrasado. Pulsos não são tweens: a
  timeline só agenda lançamentos calculados de trás para frente a partir da chegada desejada.
- **Motor** `engine/HeroCoreEngine.ts`: fora do React; ResizeObserver (recalcula sem reiniciar),
  IntersectionObserver + `visibilitychange` (para o ticker fora da tela/aba oculta), qualidade adaptativa
  (3 janelas de 2 s acima de 22 ms → desce um nível), dispose completo. Diagnóstico somente leitura em
  `window.__heroCore()` (usado pelos testes de navegador; não há painel de ajuste).
- **Bundle**: o motor entra por `import()` na 1ª montagem e fica em cache no módulo (remount síncrono, sem
  quadro "apagado"); o Three.js é outro `import()`; a logo vetorial é Server Component (`app/page.tsx` passa
  `stageLogo`), então os paths vão no HTML e não no JS inicial.

### Integração na Home

- `<section aria-labelledby="hero-title">` = palco (1ª tela, `clamp(520px, 100svh − header, 1120px)`,
  `--site-header-h` medido em tempo de execução, sem pin) + bloco de texto ABAIXO (decisão do dono).
  Texto, CTAs, efeito magnético e `trackEvent("home_hero_cta_click", …)` iguais; H1 no SSR. Desktop:
  coluna centralizada no eixo da logo (recomendação da direção de arte); celular: à esquerda.
- Palco `aria-hidden`, `pointer-events: none`, sem foco. Header intacto. `UpgradeLogoParticles` deixou de ser
  usado na Hero (módulo mantido).
- `useHeroScrollMotion` não anima mais nada (esmaecer o texto que agora entra na tela brigaria com a
  leitura); só publica o progresso de rolagem em `heroCoreStore.scrollProgress` — ponto de extensão para o
  ScrollTrigger futuro.
- Mudança mínima fora da Hero: `app/page.tsx` passa a renderizar `<FallbackLogo />` e entregá-la à Hero.

### Decisões e desvios de arte (com motivo)

- **Sem bloom de pós-processamento.** O "bloom seletivo" virou brilho próprio das faixas de contorno
  (perfil gaussiano de 4 px no shader, só no que está aceso acima da base) e sprites aditivos nos pontos
  quentes. Motivo: zero passe de tela cheia, zero risco de flash de fundo, mesmo resultado só onde a arte
  pede. Celular: brilho de 3 px.
- **Mistura apagado → energizado perceptual:** `mix(#0B0F14, cor, k^2,2)` (em linear, k^2,2 ≈ a mistura em
  sRGB que a Seção 4.7 descreve). Com k linear o apagado ficava cinza claro, longe de "silhueta pelo rim".
  Paredes/bisel também escurecem com k.
- **Cores calibradas por medição (Seção 4.3):** com os materiais nominais o verde lavava para menta
  (ΔE2000 até 20,8) e a cunha ficava clara (6,7). Ajustes: verde com clearcoat 0,1, rugosidade 0,46 (±0,1),
  reflexo de ambiente a 30 %, emissivo energizado 0,25 e albedo calibrado (peça superior ×0,60, inferior
  ×0,42); cunha com albedo ×0,55 e ambiente a 25 %. Medição final (1440×900, 15 pontos: 3 por região):
  branco 1,6–3,8; verde superior 1,8–4,9; verde inferior 0,8–6,0; cunha 1,4–1,5; nome 0,8–1,2 → **pior caso
  6,0** (meta ≤ 6). Script: `deltae.py` na pasta de trabalho da sessão.
- **Bisel para dentro** (`bevelOffset = −bevelSize`): a silhueta 3D continua a do vetor fiel. Cunha sem bisel
  e recuada 0,004 (cantos agudos de 12°/20°).
- **Zero cruzamentos** (a arte permite até 2 no desktop) — mais restritivo, mais limpo.
- **Fração acesa do contorno** conta os corpos dos pulsos (o rastro exponencial fica abaixo de "aceso") e é
  checada ANTES de nascer o par de pulsos: ≤ 22 % em operação, ≤ 60 % no pico. Na prática, em operação há
  uma luz viajando por vez na maior parte do tempo.
- **Ondas de ativação da intro** saem em 2,40 s e chegam por lado (2,70/2,76/2,82/2,88 s): a velocidade de
  cada trilha é a necessária para isso (≥ 900 px/s).
- **Tela baixa em paisagem (ex. 844×390):** sem indicador de rolagem e margens menores, para o nome não cair
  abaixo de 22 px (Seção 1.2: "reduzir circuitos, nunca a logo").
- **JS atrasado:** se a animação CSS (sem JS) já energizou a logo quando o motor monta, a intro não recomeça
  do escuro (entra direto em operação).
- **Qualidade reduzida:** DPR 1, 70 % das trilhas (saem secundárias), 5 pulsos sem secundários, sem
  `RoomEnvironment`, sem renovação. A troca de bisel para 1 segmento só vale em montagens novas (não
  reconstruímos a geometria no meio da visita).
- **Portas com a pose 3D:** enquanto o WebGL carrega ("pending"), circuitos e vetor já usam a pose 3D — ao
  chegar o WebGL nada muda de lugar. Só se o WebGL falhar a pose vira plana (recalcula sem reiniciar).

### Validação (26/11/2026, build de produção numa cópia isolada, Chromium com GPU, DPR 1)

- Capturas t = 0 / 1 / 2 / 3 / 6 s, retorno após rolar (rolagem em t ≈ 1,2 s, volta em t ≈ 4,2 s) em
  1440×900, 1920×1080, 1366×768, 390×844 e 360×800; reduced motion; sem WebGL (`--disable-webgl`).
- Rolar durante a intro: render para fora da tela (`running: false`), relógio continua; ao voltar mostra a
  operação (t ≈ 4,6 s), sem intro de novo. Remount (/ → /projetos → / sem reload): t continua (6,04 → 7,37 s),
  captura 30 ms após voltar já energizada. Resize: t e fase preservados. Aba oculta 1,5 s: relógio parado
  (9,04 → 9,04 s), ticker parado; volta e continua.
- Operação de 4,5 min (1440×900): pool fixo em 14 objetos, 0–7 pulsos simultâneos, 477 pulsos emitidos
  (≈ 1,75/s), 335 chegadas, 4 renovações, 190 nós no SVG (constante), heap JS 11,0–11,9 MB após GC
  (sem crescimento), ~60 fps, nenhum erro de página.
- Pixels com luminância > 0,7 fora da caixa da logo: ≤ 0,011 % (meta ≤ 0,4 %).
- JS inicial da Home: página 62 KB (19,9 KB gzip) contra 51 KB (15,7 KB gzip) antes; total inicial
  915 KB contra 903 KB (sem gzip). Three.js (510 KB) num chunk à parte, não referenciado no HTML de `/`.

### Limitações conhecidas

- A medição de cor (ΔE) e de fps foi feita no Chromium desta máquina (GPU), não em aparelhos reais; o
  celular foi emulado por viewport (sem limitação de CPU/GPU). Safari/Firefox não foram testados aqui.
- O 3D do nome usa o mesmo desenho da reconstrução (letras com quinas vivas); não houve fonte original.
- A cor calibrada depende da iluminação da Seção 4.4: mexer em key/exposição/ambiente pede nova medição.

## Hero Upgrade Core — rodada de refinamento (26/11/2026, noite)

Base: pedido do dono depois de ver a Hero ("incrível"; quer **no mínimo o dobro de trilhas**, trilhas
**realistas, com curvas e desvios como numa placa**, e pulsos **aleatórios de cada lado, sem ondas nem
lotes**) + revisões de arte/motion e técnica. Tabela do que foi relaxado na direção de arte:
`docs/hero-core/ART-DIRECTION.md`, "Revisão de 26/11/2026".

### Circuitos (P0)

- **Portas procedurais** (`circuits/ports.ts`): faixas do contorno real em `config.layout.portBands`; uma
  porta por linha da subgrade P/2 cujo raio toca a logo dentro da faixa (perna branca, topo inclinado,
  curvas inferiores a 45°, chanfro verde, borda direita verde sem o corte, base das letras, pontas do
  nome). Barramentos de até 3 linhas; ≥ 1 × P entre barramentos; raios de faixas vizinhas a < 1 × P
  (quinas) ficam com a faixa de maior prioridade. Sem portas na base do nome logo acima do indicador.
- **Roteador** (`circuits/router.ts`): A* octilinear na subgrade P/2. Custo = comprimento × peso do nó
  (ruído suave, zona de silêncio 2,5×, "fosso" de 6 × P em volta do halo 2×) + dobra 45° (1,5 × P) /
  90° (3 × P); ≥ 2 passos entre dobras; folga 1 × P de outros barramentos e 0,65 × P/2 do mesmo; duas
  diagonais nunca se cruzam numa célula. Heurística O(1) ponderada (1,5×), teto de 8 000 expansões.
- **Topologia sem cercar portas**: os inícios na borda seguem a MESMA ordem circular das portas em volta
  da logo (no anel logo↔borda é a condição para chegar sem cruzar); a linha porta→início de cada porta
  ainda não roteada custa 12 × P para as outras; roteamento em varredura angular; um preenchimento a
  partir do raio de cada porta escolhe só inícios que alcançam a porta.
- **Barramentos de placa**: o líder é roteado; os seguidores são PARALELAS do líder (`offsetPolyline`),
  terminando cada um no raio da sua porta — dobram juntos, últimas dobras em diagonal (sem moldura).
- **Meta**: desktop ≥ 30, tablet ≥ 22, celular ≥ 18, paisagem baixa ≥ 16 alimentadoras. Abaixo da meta, o
  gerador tenta outra variante determinística da semente (até 3) e fica com a melhor. Nos testes
  (9 resoluções): 1920 33 · 1440 32 · 1366 31 · 1280 30 · 768 23 · 430 19 · 390 20 · 360 18 · 844×390 16.
- **Sem tarefa longa**: `generateCircuitsSteps` é um gerador com `yield` entre portas; o motor executa
  em fatias de ~8 ms (MessageChannel) e a intro espera as trilhas. Cache dos 4 últimos conjuntos: remount
  e volta de navegação aplicam na hora (sem quadro vazio). Custo de CPU medido (Node, JIT quente):
  1440 ~100 ms, 1920 ~140 ms, celular ~25 ms — agora espalhado em fatias.
- Secundárias (2–6) terminam em "vias" reservadas antes das alimentadoras (elas desviam). Renovação e
  qualidade reduzida continuam (o reduzido é SUBCONJUNTO do completo).

### Pulsos e logo (P0)

- `PulseSystem`: um relógio por alimentadora (taxa média × 0,7–1,3; intervalo × 0,4–1,6), ≥ 90 ms entre
  duas emissões quaisquer, sem ondas nem rajadas; secundários com relógio próprio. Limites:
  desktop 24/3,4 por s, xl 26/3,6, notebook 20/2,8, tablet 16/3,0, celular 12/2,6, celular pequeno 11/2,4,
  reduzido 8/1,2. No celular, 1,6/s (valor sugerido) deixava ~26 % dos quadros sem pulso → 2,6/s.
- Intro: 3 pulsos isolados (esquerda, direita, topo) e depois 14–16 (celular 10–12) chegadas sorteadas em
  2,55–3,25 s, ≥ 50 ms entre elas; a ativação da logo segue o horário.
- Logo: toda chegada = ponto quente + lampejo local (18–28 px, 12 % do contorno); luz longa só a cada
  4–7 s ou no pico; corpos acesos ≤ 30 % (pico 40 %). Frente do pulso de contorno sobe suave (mesma
  fórmula no JS e no shader). Portas em repouso 0,10; só respiram as alimentadas há < 2 s.

### Arte (P1/P2)

- Pose 2,5° / −3°; paredes verdes `#05301A` sem emissão (some a faixa clara na quina do corte); parede
  branca `#3A4046`; nome com extrusão 0,018, bisel 0,003 e parede `#1C2024`; base do contorno 0,12; pico
  1,8; alimentação k branco 0,35 / key 1,5 / ambiente 0,30.
- Vetor do SSR com opacidade k^2,2 (mesma mistura do WebGL): o apagado do vetor deixou de ser mais claro
  que o 3D (cintilação na troca). Indicador aparece em 4,2 s (motor e CSS sem JS).
- Cor medida de novo (ΔE2000, 1440×900, 15 pontos) com a pose nova: pior caso **5,7** (meta ≤ 6).

### Técnico

- Store: tempo com a aba oculta ANTES do início não conta (a intro congelava em t = 0); fase derivada do
  relógio; sem API morta (assinaturas, contadores, `__reset`). Teste de regressão do cenário.
- WebGL em etapas (Three no ócio → geometria → PMREM no ócio → `compileAsync`); `checkShaderErrors` só em
  dev; o ambiente não é descartado no rebaixamento; `forceContextLoss` só com contexto vivo.
- Overlay 2D fora do fluxo até ser posicionado (era o CLS). Resize com espera de 140 ms; troca só de DPR
  redimensiona canvases. Renovação cancelada no resize e gravada só na troca. Import do motor tenta de
  novo após falha. Qualidade adaptativa ignora tela a 30 Hz estável e rebaixa recolhendo trilhas.
- `window.__heroCore` só em dev ou com `window.__HERO_CORE_DEBUG__ = true` (os testes de navegador ligam).
- Header achado por `[data-site-header]` (atributo novo no `SiteHeader`); `--site-header-h` removido no
  unmount; fallback de CSS 69/77 px (medido).
- Progresso de rolagem em `state/heroScrollProgress.ts` (o store e a config saíram do JS inicial).
- Órfãos removidos (grep + graphify sem referências): `public/assets/hero/logo-particles-preview.webp`,
  `scripts/generate-logo-particles-preview.mjs`, `HERO_GRAPHIC_SCALE`, `DESKTOP_SCROLL_QUERY`,
  `MOBILE_SCROLL_QUERY`.
- Não feito: os paths da logo ainda vão no HTML e no payload RSC (~30 KB, custo baixo, revisão item 9).
- **Equilíbrio entre bordas** (achado na validação): o roteador pode concentrar alimentadoras numa borda
  (1440×900: 15 começam à direita e 2 à esquerda) e, com taxa igual por trilha, a direita emitia 47 % dos
  pulsos e a esquerda 11 % (3 min medidos). A taxa de cada trilha agora mistura a parte justa no total
  (35 %) com uma divisão igual por borda (65 %, `pulse.sideBalance`); teste com esse layout exige cada
  borda entre 12 % e 42 %.

### Validação (26/11/2026, build de produção, Chromium com GPU, DPR 1)

- Capturas `scratchpad/hero-core/shots/v2-*.png`: 1440×900, 1920×1080, 1366×768, 390×844, 360×800 em
  t = 0 / 1 / 2 / 3 / 6 / 30 s, retorno após rolar, texto, remount (30 ms) e resize.
- Cenários: rolar durante a intro (render para, relógio segue; volta em operação, t ≈ 4,6 s, sem repetir
  a intro) nas 5 resoluções; remount mantém o tempo (6,04 → 7,50 s) e mostra o vetor já energizado até o
  3D assumir; resize preserva t e fase; aba oculta congela o relógio. Nenhum erro de página.
- 20 s de operação gravados (`v2-operacao-*.webm/.json`): 1440 — 2,1 emissões/s, intervalo mínimo 97 ms,
  CV dos intervalos 0,82 (irregular, não periódico), 0 emissões no mesmo quadro, quadros sem pulso
  12/1060; 390 — 2,1/s, mínimo 99 ms, CV 1,03, sem pulso em 33/1201 (antes do ajuste de taxa: 307/1201).
  Build final (com o equilíbrio entre bordas), 20 s: 1440 — 2,65/s, por borda E 0,60 · D 1,10 · T 0,35 ·
  B 0,60 por s (23/42/13/23 %; antes 11/47/25/16 %), mínimo 96 ms, CV 0,89, 0/1105 quadros sem pulso;
  390 — 2,1/s, E 0,65 · D 0,35 · T 0,50 · B 0,60, mínimo 101 ms, 6/1201 quadros sem pulso.
- 3 min de operação (1440): pool fixo em 24, heap 15,6–15,7 MB sem crescimento, 233–235 nós no SVG,
  60 fps, 3 renovações, ~3,1 emissões/s, nenhum erro.
- 1ª visita sem cache (3 rodadas): maior quadro antes 1 324 ms (1440) / 1 234 ms (390), quase todo
  Three.js + compilação de shaders → depois, maior tarefa do código da Hero 74–76 ms (222–233 ms só na 1ª
  rodada de um navegador recém-aberto, JIT frio). Quadros de ~300 ms sem script atribuído aparecem igual
  na versão anterior (pintura do navegador). CLS 0,071 / 0,103 → **0**.
- JS inicial da Home: 915 → 904 KB; chunk da página 19,9 → 16,0 KB gzip (store/config fora).
- Cor: ΔE2000 pior caso 5,7 (meta ≤ 6) com a pose nova.

### Limitações conhecidas (rodada)

- A contagem por resolução varia com a altura exata do palco (o roteamento é determinístico por
  tamanho); a meta é garantida por até 3 variantes — no pior caso o gerador gasta ~3× a CPU (em fatias).
- No remount, o 3D recompila (contexto WebGL novo) e entra por crossfade sobre o vetor energizado.
- Medições em Chromium desta máquina; celular emulado por viewport; Safari/Firefox não testados.

## Hero Upgrade Core — v3 (27/11/2026): trilha sem brilho parado e o dobro de trilhas de novo

Pedido do dono (gostou da v2): (1) remover o trecho levemente aceso e mais grosso que ficava nas trilhas
junto à logo antes de a luz chegar; (2) dobrar de novo as trilhas, com caminhos mais complexos e mais
curvas. Ponto de restauração da v2: tag `checkpoint-2026-11-27-hero-v2`. Tabela do que mudou na direção
de arte: `docs/hero-core/ART-DIRECTION.md`, "Revisão v3".

### 1. Sem trecho aceso (tag `checkpoint-2026-11-27-hero-v3-sem-brilho`)

- `traceLayer` desenhava, o tempo todo, sobre cada alimentadora um "trecho energizado" (últimos 3 × P,
  `#0C5C33`, 1,5 px) e um "dedo de contato" (0,5 × P, 2 px) — era o que o dono via. Os dois saíram.
- Uma trilha estrutural única para tudo (alimentadora, secundária, ramal), do começo ao fim: `#07351F`,
  1,0 px (celular 0,8), α 0,6 (antes alimentadora 1,25 px α 0,75; ramal α 0,45).
- Portas em repouso apagadas (antes ponto quente 0,10): o ponto quente só acende na chegada e some em
  ~650 ms. O lampejo da logo na chegada continua; o rastro do pulso acompanha o pulso e some com ele.
- Prova (1440, anel entre o halo e a logo, pixels de trilha): verde mediano **74** na v2 → **16** na v3;
  p95 32 sem pulso passando (sobe só com o pulso). Zoom: `v3-zoom-logo-v2-vs-v3-final.png`.

### 2. O dobro de trilhas, caminhos mais complexos

- Grade mais fina: P = conjunto/26 no desktop e /28 no celular, mínimo 10 px (1440: P 14; 390: P 12) —
  cabe o dobro de linhas por faixa e de corredores. Barramentos de até 5 linhas; faixas com mais portas.
- Mais curvas: até 10 dobras (desktop) / 7 (celular); inícios mais longe da linha da porta
  (`router.startSpread`), ruído de custo 1,3 com manchas de 3,5 × P, 9 "componentes" invisíveis, desvio
  intermediário 60 %. Média de dobras no desktop 3,3–5,6 (v2: 2,5–3,8).
- Alimentadoras (testes): 1920 54 · 1440 63 · 1366 57 · **1280 47** · tablet 44 · 430 40 · 390 36 ·
  360 36 · 844×390 32 (v2: 33/32/31/30/23/19/20/18/16). No palco real de 1440×900 (831 px): 59–60.
  O 1280×720 é o mais apertado (palco de 651 px): ficou em 47–54 — o máximo com a regra de zero
  cruzamentos e folga de 1 × P. Mínimos v3 nos testes: desktop 45, tablet 40, celular 34, paisagem 28.
- Custo: o roteador agora carimba as folgas das trilhas aceitas de forma INCREMENTAL na grade (antes
  recarimbava ~500 segmentos a cada busca: −35 a −45 % de CPU), tenta a busca direta antes do
  preenchimento de alcance e usa A* mais guloso. CPU total (Node, JIT quente): 1440 ~250 ms, celular
  ~50 ms; a geração roda em fatias de ≤ ~10 ms POR QUADRO (requestAnimationFrame), com a grade e o
  planejamento de portas também em passos (maior passo ~30–50 ms no Node).
- Pulsos proporcionais (aleatório por trilha, sem ondas, equilíbrio entre bordas): desktop 40
  simultâneos / 6,0 por s; xl 44 / 6,4; notebook 36 / 5,6; tablet 28 / 5,0; celular 20 / 4,4; pequeno
  18 / 4,0; reduzido 12 / 2,0.

### Validação v3 (build de produção no :3300, Chromium com GPU)

- Capturas `scratchpad/hero-core/shots/v3-*.png`: 1440×900, 1920×1080, 1366×768, 390×844, 360×800 em
  t = 0 / 2 / 3 / 6 / 30 s; zooms `v3-zoom-logo-v2-vs-v3.png` e `v3-zoom-logo-v2-vs-v3-final.png`.
- 20 s de operação: 1440 — 3,8 emissões/s; por borda E 0,90 · D 0,95 · T 0,90 · B 1,05 por s; menor
  intervalo 94 ms; CV 0,85; 0 emissões no mesmo quadro; 0/985 quadros sem pulso; até 14 simultâneos.
  390 — 3,65/s; E 0,80 · D 0,95 · T 1,15 · B 0,75; menor intervalo 97 ms; CV 0,97; 0/1201 sem pulso.
- Celular com CPU 4× mais lenta (CDP): 59,8–60 fps, p95 do quadro 16,8 ms, 0–1 quadro > 50 ms em 15 s,
  trabalho 4,5–7,4 ms/quadro. Na CPU normal: trilhas prontas 0,25 s depois do motor; com 4×: ~1,7 s
  (o carregamento da página em si leva ~5 s nessa emulação).
- 1ª visita sem cache: CLS 0–0,0001. A maior tarefa do chunk da Hero ficou em 78–85 ms (v2: 74–76 ms),
  276–334 ms só na 1ª rodada de um navegador recém-aberto; o roteamento não passa de ~10 ms por quadro.
- 3 min de operação (1440): pool fixo em 40, 64 trilhas, 231 nós no SVG (constante; menos que na v2
  porque saíram os trechos acesos), 60 fps, 3 renovações, ~5,0 emissões/s (E 28 % · D 23 % · T 28 % ·
  B 20 %), nenhum erro. Heap após GC 22,17 → 22,47 MB (+0,3 MB em 3 min, achatando: +0,01 MB no último
  minuto) — a vigiar numa sessão longa, sem sinal de vazamento contínuo.
- lint, tsc, vitest (137 arquivos / 897 testes) e build OK; `graphify update .`.

### Limitações v3

- 1280×720 (palco baixo) fica em 47–54 alimentadoras, abaixo dos ~60 pedidos: é o que coube sem cruzar
  e sem colar trilhas. Celular 34–40 (meta ~36–40) a 60 fps mesmo com CPU 4× mais lenta.
- O lado direito ainda tem um barramento reto longo em algumas resoluções (as portas da borda verde
  ficam alinhadas com a borda do palco).

## Hero Upgrade Core — v4 (27/11/2026): nasce escura, energia em ~5 s, feixes escoam, celular leve, cookies compacto

Pedidos do dono depois do deploy da v3. Editado direto (sem agentes, a pedido dele). Ponto de restauração anterior: `checkpoint-2026-11-27-hero-v3`.

### Abertura
- **Causa do "cinza com contorno claro e depois apaga":** a logo vetorial do SSR nascia com o contorno (`--hc-rim`) em 0,28. O motor zerava esse valor ao assumir e depois o subia de novo.
- **Agora o contorno nasce em 0.** O teto do contorno vetorial no apagado é `fallbackRimMax` 0,1. O contorno do 3D no apagado caiu de 0,9/0,5 para 0,3/0,15.
- **Potência máxima em ~5 s** ("pode acender na potência máxima com 5 segundos"):
  - a coreografia inteira foi esticada por `INTRO_TIME_SCALE = 1,45`, aplicado aos marcos, às durações e à velocidade de desenho;
  - a logo fica energizada em ~4,9 s e a intro termina em ~7,8 s;
  - os tempos fixos de `introTimeline.ts` passaram a seguir a escala.

### Feixes
- O corpo do pulso não fica mais preso cheio na ponta da trilha. Ele continua andando e "escoa" para dentro da logo: o canvas corta o que passou do fim.
- A intensidade cai em smoothstep até zero (`drainFactor`). O brilho da cabeça apaga em 3 × P (`pulse.arrivalFadePitches`).
- O pool só libera o pulso quando o rastro inteiro, inclusive o residual, terminou de escoar.

### Celular (modo leve: toque ou tela < 900 px)
- **Medição:** Playwright, 390×844 DPR 3, GPU real, CPU reduzida. Script e resultados em `scratchpad/perf/`.
- **Onde estava o custo:**
  - o JavaScript por quadro (canvas dos pulsos e render WebGL), não pintura nem layout;
  - o Three.js custava ~2,7 s de CPU no carregamento com CPU 4×;
  - o desenho das trilhas esperava quadros ociosos.
- **O que mudou:**
  - **Logo 2D no celular** (`quality.webglOnLite = false`): mesmos degradês amostrados e contorno energizado em Canvas 2D, sem carregar o Three.js. `true` devolve o 3D ao celular.
  - Enquanto a pessoa rola, a Hero cai para 30 fps no modo leve (um quadro sim, um não). O 3D, quando ativo no modo leve, roda a no máximo 30 fps, controlado por tempo.
  - Degradês dos pulsos em pedaços 2× maiores fora do desktop, com metade dos `stroke()`.
  - Teto de DPR no celular: 1,75 → 1,5 (balanced 1,25).
  - O download do motor começa na avaliação do módulo, sem esperar a hidratação.
  - As trilhas são geradas em fatias de 30 ms, cedendo por MessageChannel, antes da intro. Antes eram 10 ms por quadro.
  - O indicador de rolagem só reescreve o atributo quando o valor muda.
  - A aura WebGL do CTA final fica estática no toque (um quadro só).
- **Resultado medido, mesma máquina, CPU 1,5× (aprox. celular intermediário), contra o site no ar (v3):**

  | Medida | v3 (no ar) | v4 |
  |---|---|---|
  | fps da intro | 32–38 | ~46 |
  | Hero parada | 60 | 60 |
  | Rolagem sintética | ~43 | ~43 |
  | TBT | ~2,9 s | 1,6–2,1 s |
  | Início da intro | 5,2 s | 4,1 s |

  Com CPU 4× (aparelho bem fraco) as medidas oscilam muito entre rodadas, e a máquina tinha outros processos.
- **Falta testar:** celular físico (Android e iPhone).

### Aviso de cookies
- Cartão pequeno no canto inferior direito (≤ 360 px no desktop): uma frase, link para a Política e três ações do mesmo tamanho, com 32 px de altura (28 no celular).
- **No celular:** largura total, cerca de 85 px de altura, frase curta.
- **Botão "Recusar":** o rótulo visível é curto e o nome acessível continua "Recusar não essenciais" (WCAG 2.5.3).
- **Por que o canto direito:** no canto esquerdo, o selo do `next dev` ("1 Insight", que segue visível mesmo com `devIndicators: false`) cobria o botão e roubava o clique nos E2E.

### Testes
- **Teste do gerador:** o teste de determinismo ganhou prazo de 30 s. Ele faz duas gerações completas (~2 s cada em 1920×1080) e estourava o limite de 5 s com a suíte em paralelo.
- **Testes do store:** usam os marcos da config em vez de números fixos.

### v5 (27/11/2026): rastro mais longo
- O dono pediu um rastro que dure de 1 a 1,5 s e vá desaparecendo.
- O residual passou da exponencial (τ 500 ms, sumia em cerca de 0,5 s) para uma **duração fixa de 1,3 s**:
  - curva `(1 − x)^1,6` até zero;
  - alfa 0,25 → 0,3;
  - config `trace.residualDurationMs` / `residualCurve`.
- O rastro inteiro é desenhado em cerca de 40 degraus. Com isso, um rastro mais longo não multiplica os `stroke()`.
- **Limite de simultâneos:** passou a valer só para os feixes A CAMINHO (`sideCount` ignora os que já chegaram). O pool ganhou folga de 1,6× (`poolCapacity`) para os rastros que ainda se apagam. Sem isso, a densidade de feixes cairia.

## Upgrade 2.0 (23/12/2026)

Especificação completa e lista do que foi substituído: `docs/UPGRADE-2.0.md` (seções 12 e 13).

- **Sugestões voltaram, mais simples.** A Fase 5 as retirou para o Builder não parecer um consultor automático. Agora são
  opcionais, no máximo uma por serviço concluído, explicam o motivo e não voltam depois de recusadas.
- **Sessão continua na versão 1.** Os campos novos têm valor padrão, então ninguém perde o progresso.
- **Sem migração.** Projeto e propriedades de eventos já são JSON.
- **Rosa para Automação**, no lugar do ciano sugerido, que se confundia com o azul e o verde.
- **Imagens opcionais.** Cartas e opções são desenhadas em código; o manifesto traz os prompts de quem quiser trocar.
- **Security Control saiu da Home.** O componente está guardado; a oferta principal são os cinco serviços.
- **Loja de teste do E2E em `globalThis`.** No build de produção cada rota tinha a própria cópia. Só afeta testes.
- **Um IP por visitante nos E2E.** O limite de 5 envios por IP a cada 10 minutos ficou igual.
