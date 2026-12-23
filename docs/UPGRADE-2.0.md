# Upgrade 2.0 — especificação da reformulação (23/12/2026)

Branch: `feature/upgrade-2.0`. Versão anterior: tag `checkpoint-2026-12-23-antes-upgrade-2.0` (commit `55c99a5`).
Este documento é a fonte da versão 2.0. Onde ele contradiz um documento antigo, vale este.

## 1. Posicionamento

De "agência de serviços digitais" para **marketing + tecnologia + crescimento**. Três dimensões (estratégia,
não menu): **aquisição** (tráfego, comunicação), **conversão** (sites, lojas), **operação** (sistemas,
automação). Quem quer só um serviço continua sendo bem-vindo.

## 2. Os cinco pilares

| ID (nunca muda) | Categoria (`name`) | Chamada (`label`) | Cor |
|---|---|---|---|
| `site` | Sites e Lojas Virtuais | Criar ou melhorar meu site | verde |
| `trafego` | Tráfego Pago | Atrair mais clientes | roxo |
| `design` | Design e Social Media | Fortalecer minha marca | azul |
| `sistemas` | Sistemas Sob Medida | Organizar e controlar minha empresa | laranja |
| `automacao` | Automação e Inteligência Artificial | Economizar tempo e automatizar tarefas | rosa |

## 3. Árvore do Builder (fluxo versão 2)

**Site** (2 a 4 perguntas)
1. `site_tipo`: institucional · landing page · loja virtual · catálogo ou cardápio · reformulação · ainda não sei
2. `site_estrutura` (várias; muda com o tipo) ou `site_reforma` (só na reformulação)
3. `site_recursos` (várias; muda com o tipo)
4. `site_situacao` (não aparece na reformulação: a pessoa já disse que tem site)
- "Ainda não sei" pula 2 e 3.
- `sistema_plataforma` saiu das opções visíveis. Continua reconhecida em sessões e leads antigos.

**Tráfego** (4, sem mudança): `trafego_negocio` → `trafego_destino` → `trafego_experiencia` → `trafego_investimento`.

**Design** (2 a 5, sem mudança de regra; "Montar um pacote" mantido).

**Sistemas** (4 ou 5)
1. `sistemas_necessidade` (várias)
2. `sistemas_controle_atual`
3. `sistemas_limitacao` — **só** se já usa um ou vários sistemas
4. `sistemas_usuarios`
5. `sistemas_recursos` (várias; opções de produção, estoque e agenda só aparecem se foram citadas em 1;
   permissões e acesso de clientes somem quando só uma pessoa usa). "Preciso de orientação" é exclusiva.

**Automação** (4 ou 5)
1. `automacao_tempo` (várias)
2. `automacao_alvo` (várias)
3. `automacao_canais` (várias) — **só** se quer automatizar atendimento
4. `automacao_ferramentas` (várias; "Nenhuma ferramenta específica" é exclusiva)
5. `automacao_ajuda`

## 4. Recomendações

Função pura (`logic/recommendations.ts`), regras em `data/recommendations.ts`. Sempre opcional, com o motivo.
Nunca adiciona nada sozinha, nunca bloqueia, nunca repete um serviço recusado nem sugere um já escolhido.
No máximo uma em "Serviço adicionado"; no resumo, até duas. No lead, "aceita" = clicada **e** ainda no projeto.

## 5. Versão e compatibilidade

- `BUILDER_FLOW_VERSION = 2`, gravado em `project.flowVersion`. Lead sem o campo = fluxo 1.
- Sessão salva continua na versão 1 (mudança só aditiva): ninguém perde progresso.
- `project` é JSON no banco: **nenhuma migração necessária**.
- Lead Score passa à versão 2 (`docs/LEAD-SCORE.md`). Scores antigos não são recalculados.

## 6. Home

Hero → Problemas → Soluções (5 pilares) → Sistemas → Automação e IA → Por tipo de negócio → Projetos e
produtos → Como funciona → Convite ao Builder → Perguntas → CTA final.

| Seção (âncora) | Papel | Componente |
|---|---|---|
| Hero | Posicionamento e duas saídas: Builder ou soluções | `HeroSection` |
| Problemas (`problemas`) | 8 situações reais, cada uma leva ao serviço certo | `ProblemsSection` |
| Soluções (`servicos`) | Os 5 serviços; cada card abre o Builder já na área | `SolutionsSection` |
| Sistemas (`sistemas`) | O que dá para organizar; diferença entre site e sistema | `SystemsSection` |
| Automação e IA (`automacao`) | Diferença entre automação e IA, com exemplos | `AutomationSection` |
| Por tipo de negócio (`segmentos`) | 9 segmentos em abas; projetos reais só onde existem | `SegmentsSection` |
| Projetos (`projetos`) e produtos (`solucoes`) | SM Design, Kai Hikari, MZR Grafix; Eleve e Prospekta com situação real | `FeaturedProjectsSection`, `PlatformsSection` |
| Como funciona (`como-funciona`) | Etapas até o projeto no ar | `ProcessSection` |
| Convite (`monte-seu-upgrade`) | Explica o Builder e convida | `BuilderInviteSection` |
| Perguntas (`perguntas`) | 11 respostas, sem preço nem prazo | `FaqSection` |
| CTA final (`contato`) | "Qual é o próximo nível da sua empresa?" | `FinalCtaSection` |

Textos em `features/site/data/home/`. Guardadas, fora da página até a aprovação final: `NeedsSection`,
`DifferentialsSection` e `SecurityControlSection`.

## 7. Cor da Automação

A sugestão inicial era ciano, se não conflitasse. Lado a lado, o ciano ficou perto demais do azul de Design e do
verde de Sites. O **rosa** é a cor mais distante das outras quatro. A cor vive em `styles/tokens.css`
(`[data-service]`) e nos tons do Builder (`pink`); trocar é mudar esses valores.

## 8. Fluxo da pessoa

```mermaid
flowchart TD
  H[Home ou anúncio] --> E[Escolha do serviço]
  H -->|?servico=id| Q
  E --> Q[Perguntas do serviço: 2 a 5]
  Q --> A[Serviço adicionado]
  A -->|adicionar outro| E
  A -.->|sugestão opcional: Quero ver| Q
  A -.->|Não, obrigado: não volta| A
  A --> R[Resumo em texto e por serviço]
  R -->|editar ou remover| Q
  R --> C[Dados de contato]
  C --> S[Projeto recebido]
```

## 9. Telas (wireframe funcional)

| Tela | Elementos, na ordem |
|---|---|
| Escolha do serviço | Título · 5 cartas (carrossel no celular, com botões "Ver …") · "Meu Upgrade" |
| Pergunta | Progresso · nome do serviço · pergunta · opções em cards com ícone · voltar · continuar (só em múltipla escolha) |
| Serviço adicionado | Confirmação · até 1 sugestão com o motivo · adicionar outro · finalizar |
| Meu Upgrade | Serviços com respostas em texto · editar · remover com confirmação · finalizar |
| Resumo | Texto corrido com o que foi respondido · serviços · até 2 sugestões · pedir retorno. Avisa que não é orçamento |
| Contato | Nome, empresa, WhatsApp, e-mail, site ou Instagram (opcional) |

## 10. Todas as regras de sugestão

| Id | Quando aparece | Sugere |
|---|---|---|
| `site_operacao_sistemas` | Site com controle de pedidos, estoque ou painel | Sistemas |
| `sistemas_manual_automacao` | Controle atual em planilhas ou WhatsApp e anotações | Automação |
| `sistemas_atendimento_automacao` | Quer organizar atendimentos ou agendamentos | Automação |
| `automacao_dados_sistemas` | Usa planilhas ou nenhuma ferramenta **e** quer organizar pedidos, informações ou dados | Sistemas |
| `trafego_whatsapp_automacao` | Anúncio leva ao WhatsApp | Automação |
| `trafego_destino_site` | Anúncio leva a site, loja ou ainda não sabe | Site |
| `design_criativos_trafego` | Pediu criativos para anúncios | Tráfego |
| `design_marca_site` | Pediu identidade visual | Site |
| `site_anuncios_trafego` | Site para receber contatos ou vender | Tráfego |

A ordem é a prioridade. O motivo exibido fica em `data/recommendations.ts`.

## 11. Testes

| O que | Onde |
|---|---|
| Todos os caminhos de todos os serviços, texto do resumo e alcance das sugestões | `features/builder/logic/allPaths.test.ts`, `recommendations.test.ts` |
| Sessão e lead antigos | `lib/persistence`, `features/lead`, `features/admin/logic` |
| Lead Score 2 | `features/lead/logic/calculateLeadScore.test.ts` |
| Caminhos novos em 5 navegadores/aparelhos | `e2e/upgrade-2.smoke.spec.ts` |
| Sugestão aceita → envio → painel | `e2e/admin-upgrade-2.spec.ts` |
| Home: abas, menu e rolagem lateral de 360 a 1440 px | `e2e/home.spec.ts` |

**Ver localmente (PowerShell, na pasta do projeto):**

```powershell
npm run build
$env:E2E_TEST_MODE='true'; npx next start --port 3100
```

Abra `http://localhost:3100` e `http://localhost:3100/admin` (login de teste em `lib/testing/e2eStore.ts`). O `npm run build`
só é necessário quando o código muda. Os leads ficam na memória e somem ao fechar.

`npx playwright test` sobe o próprio servidor de desenvolvimento. Contra o build de produção, rode só
Chromium/Firefox (o WebKit exige HTTPS).

**Nunca envie o formulário num servidor local sem `E2E_TEST_MODE=true`:** `.env.local` aponta para o banco real.

### Resultado em 23/12/2026

| Verificação | Resultado |
|---|---|
| TypeScript, ESLint, build de produção | Sem erros |
| Vitest | 934 de 934 |
| Playwright, build de produção: Chromium, Firefox, Chrome no celular (emulado) | 82, 8 e 8 aprovados |
| Playwright, servidor de desenvolvimento: Safari e Safari no celular (WebKit emulado) | 8 e 8 aprovados |
| axe (WCAG A e AA), 11 telas em 1440 e 390 px | Nenhum aviso |
| `npm audit` (produção) | 1 moderado: `semver` dentro de `sharp`, anterior a esta entrega e não alterado |

- Com duas suítes ao mesmo tempo, Firefox, WebKit e parte do Vitest estouraram o tempo limite. Os números acima de
  Firefox, WebKit e Vitest são de rodadas isoladas.
- **Não testado:** celular físico, Supabase real, GA4 e Meta Pixel reais, leitor de tela com pessoa usando.
- Capturas: `docs/upgrade-2.0/capturas/`.

## 12. Como voltar à versão anterior

- **Antes de publicar:** nada a fazer. O site no ar não mudou; `git switch master` mostra a versão anterior.
- **Consultar ou recuperar um arquivo:** `git show checkpoint-2026-12-23-antes-upgrade-2.0:<caminho>`.
- **Ao publicar (só com autorização):** `git switch master` e `git merge --no-ff feature/upgrade-2.0`. O `--no-ff` cria o
  commit de merge, que é o que permite desfazer tudo de uma vez. O push no `master` publica sozinho.
- **Depois de publicar:** `git revert -m 1 <commit do merge>` e novo push. O Next 16.4.6 (`55c99a5`), que já estava no
  `master` local sem push, continua: ele não faz parte do merge.
- **Atenção:** a versão anterior não conhece os serviços `sistemas` e `automacao`. Leads da 2.0 continuam inteiros no
  banco, mas o painel antigo pode falhar ao abrir esses leads. Antes de reverter, exporte ou anote os que chegaram.
- Não há migração para desfazer.

## 13. O que este documento substitui

| Decisão anterior | Agora |
|---|---|
| Três serviços (`SERVICES-MAP.md`, `BUSINESS-RULES.md`, `USER-FLOW.md`) | Cinco (seção 2) |
| "Plataforma / Sistema" dentro de Site | Serviço próprio; a opção antiga só é lida em registros antigos |
| Sem sugestões entre serviços (Fase 5) | Sugestões opcionais, com motivo (seções 4 e 10) |
| Cartas do seletor em PNG com texto | Desenhadas em código; PNGs guardados (`ASSETS-MANIFEST.md`) |
| Home de 26/11/2026 (necessidades, diferenciais, Security Control) | Home da seção 6 |
| "Upgrade Negócios" | "Eleve"; o id técnico `upgrade-negocios` continua |

Continuam valendo: princípios de `PROJECT-OVERVIEW.md`, `DESIGN-SYSTEM.md`, `SECURITY.md`, `PRIVACY-*.md`,
`TECHNICAL-ARCHITECTURE.md` e a Hero (`docs/hero-core/`).

## 14. Anexo: todas as opções

Gerado a partir de `features/builder/data/*.ts` em 23/12/2026. Se divergir, vale o código.

### Sites e Lojas Virtuais

**`site_tipo`** (uma resposta)

- Site Institucional · Landing Page · Loja Virtual / E-commerce · Catálogo ou Cardápio Digital · Melhorar o site que já tenho · Ainda não sei

**`site_estrutura`** (várias respostas)

- **Institucional:** Apresentação da empresa · Serviços ou produtos · Portfólio ou galeria de fotos · Novidades ou blog · Localização e contato
- **Landing page:** Apresentar um produto ou serviço · Receber contatos de interessados · Divulgar um evento ou lançamento · Receber quem vem dos anúncios
- **Loja virtual:** Produtos por categoria, com busca e filtros · Tamanhos, cores ou outras variações · Produtos personalizados pelo cliente · Promoções e destaques · Páginas sobre a loja, trocas e dúvidas
- **Catálogo ou cardápio:** Itens por categoria, com foto e preço · Adicionais, tamanhos ou combos · Promoções e destaques · Sobre o negócio, horários e localização

**`site_reforma`** (várias respostas)

- Visual mais atual e profissional · Funcionar melhor e mais rápido no celular · Gerar mais contatos ou vendas · Textos, fotos e organização das páginas · Incluir funções que hoje não existem · Quero uma avaliação da Upgrade

**`site_recursos`** (várias respostas)

- **Institucional e landing page:** Somente apresentação e contato · Formulários ou captação de leads · Agendamento ou solicitação de orçamento · Integrações com outras ferramentas
- **Loja virtual:** Catálogo e pedidos · Pagamento online · Área do cliente · Integrações com estoque, pagamentos ou outros sistemas · Controle interno de pedidos ou produção
- **Catálogo ou cardápio:** Pedidos enviados pelo WhatsApp · Pedidos feitos no próprio site · Pagamento online · Atualizar itens e preços por conta própria · Controle interno de pedidos ou produção

**`site_situacao`** (uma resposta)

- Vou criar do zero · Já tenho um site e quero refazer · Já tenho algo funcionando e quero melhorar / expandir

### Tráfego Pago

**`trafego_negocio`** (uma resposta)

- Negócio local · Delivery · Serviços · E-commerce · Evento · Outro

**`trafego_destino`** (uma resposta)

- WhatsApp · Site / Landing Page · Loja Virtual · Delivery / plataforma de pedidos · Ainda não sei

**`trafego_experiencia`** (uma resposta)

- Nunca anunciei · Já anunciei algumas vezes · Já anuncio atualmente · Já anunciei, mas não tive bons resultados

**`trafego_investimento`** (uma resposta)

- Até R$ 1.000 · R$ 1.000 a R$ 3.000 · R$ 3.000 a R$ 5.000 · Acima de R$ 5.000 · Ainda não sei

### Design e Social Media

**`design_servico`** (uma resposta)

- Identidade Visual · Design para Redes Sociais · Gestão de Social Media · Criativos para Anúncios · Edição de Vídeo · Montar um pacote

**`identidade_situacao`** (uma resposta)

- Ainda não tenho identidade · Tenho algo básico e quero profissionalizar · Já tenho identidade e quero renovar

**`identidade_escopo`** (uma resposta)

- Identidade essencial · Identidade completa · Ainda não sei qual preciso

**`design_formato`** (uma resposta)

- Pacote de artes · Conteúdo recorrente · Campanha específica

**`marca_identidade`** (uma resposta)

- Sim · Parcialmente · Não

**`social_necessidade`** (uma resposta)

- Planejamento + conteúdo · Criação de conteúdo recorrente · Gestão mais completa das redes · Ainda não sei

**`criativos_formato`** (uma resposta)

- Imagens · Vídeos · Imagens + vídeos

**`criativos_material`** (uma resposta)

- Sim, tenho tudo · Tenho parte dos materiais · Preciso que a Upgrade desenvolva

**`video_material`** (uma resposta)

- Vídeos gravados · Fotos e imagens · Vídeos + fotos · Preciso criar a partir de materiais gráficos

**`video_destino`** (uma resposta)

- Redes sociais / Reels · Anúncios · Apresentação de produto ou serviço · Outro

### Sistemas Sob Medida

**`sistemas_necessidade`** (várias respostas)

- Organizar pedidos e vendas · Controlar estoque · Controlar finanças · Organizar clientes e atendimentos · Gerenciar funcionários · Organizar produção · Agendamentos · Centralizar várias áreas · Tenho outra necessidade

**`sistemas_controle_atual`** (uma resposta)

- Planilhas · WhatsApp e anotações · Já utilizo um sistema · Utilizo vários sistemas · Ainda não tenho um controle organizado

**`sistemas_limitacao`** (uma resposta)

- Faltam funcionalidades · É difícil de utilizar · Não se integra a outras ferramentas · Possui custos inadequados · Preciso adaptar meus processos ao sistema

**`sistemas_usuarios`** (uma resposta)

- Somente eu · Eu e meus funcionários · Minha equipe e meus clientes · Várias unidades da empresa

**`sistemas_recursos`** (várias respostas)

- Painel de controle · Relatórios · Acesso pelo celular · Permissões para funcionários · Pagamentos · Integração com outras ferramentas · Acesso para clientes · Preciso de orientação
- Só se foi citado na primeira pergunta: Etapas da produção · Aviso de estoque baixo · Agenda para marcar horários

### Automação e Inteligência Artificial

**`automacao_tempo`** (várias respostas)

- Responder clientes · Organizar informações · Fazer orçamentos · Acompanhar pedidos · Atualizar planilhas · Gerar relatórios · Enviar lembretes · Outras tarefas repetitivas

**`automacao_alvo`** (várias respostas)

- Atendimento · Processo comercial · Agendamentos · Notificações · Organização de dados · Processos administrativos · Integração entre ferramentas · Assistente inteligente para minha empresa

**`automacao_canais`** (várias respostas)

- WhatsApp · Instagram ou Facebook · Site ou loja virtual · E-mail · Telefone ou pessoalmente

**`automacao_ferramentas`** (várias respostas)

- WhatsApp · Planilhas · Sistema de gestão · Loja virtual · CRM · Outras ferramentas · Nenhuma ferramenta específica

**`automacao_ajuda`** (uma resposta)

- Auxiliando minha equipe · Executando tarefas repetitivas · Conectando minhas ferramentas · Ajudando a interpretar informações · Automatizando parte de um processo · Preciso entender quais possibilidades existem
