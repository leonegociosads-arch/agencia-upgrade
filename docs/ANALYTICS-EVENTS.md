# ANALYTICS EVENTS — Referência de Eventos

> Fase 17 do roadmap. Tabela de referência de cada evento implementado. Definição formal (nomes,
> propriedades, validação) em `lib/analytics/events.ts`; contexto e princípios em
> `docs/ANALYTICS.md`.

| Evento | Momento | Propriedades | Finalidade | Provider(s) | Consentimento | Conversão? |
|---|---|---|---|---|---|---|
| `page_view` | Uma página relevante é visualizada (carregamento inicial e cada mudança de rota) | `path` | Medir visitas/origem de entrada | GA4, Interno | `analytics` | Não |
| `builder_started` | Builder hidratado e pronto pela primeira vez nesta sessão | — | Marco 1 do funil | GA4, Interno | `analytics` | Não |
| `service_selected` | Uma configuração NOVA de serviço começa (não reabrir um já configurado) | `serviceId` | Qual serviço é mais escolhido | GA4, Interno | `analytics` | Não |
| `service_completed` | Um serviço NOVO é confirmado (auto-save ao final do mini-fluxo) | `serviceId`, `questionCount` | Taxa de conclusão por serviço | GA4, Interno | `analytics` | Não |
| `service_edited` | Uma edição de serviço já confirmado é salva | `serviceId` | Distinguir edição de conclusão nova | GA4, Interno | `analytics` | Não |
| `service_removed` | Um serviço confirmado é removido | `serviceId` | Entender remoções/indecisão | GA4, Interno | `analytics` | Não |
| `question_viewed` (2.0) | Uma pergunta aparece na tela | `serviceId`, `questionId` | Abandono por pergunta | GA4, Interno | `analytics` | Não |
| `recommendation_accepted` (2.0) | Clique em "Quero ver" numa sugestão | `ruleId` | Saber quais sugestões ajudam | GA4, Interno | `analytics` | Não |
| `recommendation_dismissed` (2.0) | Clique em "Não, obrigado" | `ruleId` | Saber quais sugestões incomodam | GA4, Interno | `analytics` | Não |
| `upgrade_reviewed` | Chegada ao Resumo do Projeto (uma vez por sessão) | `serviceCount`, `serviceIds` | Marco do funil (chegada à revisão) | GA4, Interno | `analytics` | Não |
| `contact_started` | Entrada na etapa de contato (uma vez por sessão) | — | Marco do funil (início do contato) | GA4, Interno | `analytics` | Não |
| `lead_submit_attempted` | Clique em "Enviar meu projeto" (toda tentativa, inclusive retry) | — | Medir tentativas x sucessos | GA4, Interno | `analytics` | Não |
| `lead_submitted` | Persistência do lead confirmada com sucesso (uma vez por sessão) | `serviceCount`, `idempotencyKey` | Conversão principal | GA4, Meta Pixel (`Lead`), Interno | `analytics` (+ `marketing` para o Meta Pixel) | **Sim** |
| `lead_submit_failed` | Envio falha (validação ou persistência) | `errorCategory` (`validation`\|`persistence`\|`unknown`) | Diagnosticar falhas do funil | GA4, Interno | `analytics` | Não |
| `whatsapp_clicked` | Preparado — sem ponto de disparo real ainda (ver `docs/ANALYTICS.md`, Seção 4) | — | Reservado para um futuro CTA público de WhatsApp | GA4, Interno | `analytics` | Não |

## Eventos da nova Home (26/11/2026)

> **Upgrade 2.0 (23/12/2026):** `home_hero_cta_click` ganhou `explore_solutions`; `home_service_select` ganhou
> `automacao` e agora vem de `ProblemsSection`/`SolutionsSection`; `home_builder_start` ganhou `systems`, `automation` e
> `invite`. `home_security_view` continua no contrato, sem disparo (a seção saiu da página). `serviceId` aceita os cinco serviços.

Categoria `engagement`. Regra: **um clique = um evento** (nunca dois nomes para o mesmo clique).
Propriedades só com ids fixos (validados por `z.enum` estrito no servidor); nada de dado pessoal.
Vão para GA4 e Interno com `analytics`; o Meta Pixel ignora todos (só envia `lead_submitted`).
Nenhuma migração: `analytics_events.event_name` é texto livre.

| Evento | Momento | Propriedades | Onde |
|---|---|---|---|
| `home_hero_cta_click` | Clique num CTA do Hero | `cta`: `start_project` \| `explore_projects` | `HeroSection` |
| `home_service_select` | Clique num card de "O que você quer tirar do papel?" | `path`: `site` \| `sistemas` \| `trafego` \| `design` | `NeedsSection` |
| `home_portfolio_click` | CTA de um case ou "Ver todos os projetos" | `project`: `sm-design` \| `kai-hikari` \| `mzr-grafix` \| `all` | `FeaturedProjectsSection` / `ProjectShowcase` |
| `home_platform_click` | Abrir "Conhecer o …" de uma plataforma (fechar não conta) | `platform`: `upgrade-negocios` \| `prospekta` | `PlatformCard` |
| `home_security_view` | A seção do Security Control entra de verdade na tela (≤ 1 vez por carregamento) | — | `SecurityControlSection` |
| `home_builder_start` | Entradas no Builder sem evento próprio: CTA do cabeçalho (só na Home) e CTA do processo | `source`: `header` \| `process` | `SiteHeader`, `ProcessSection` |
| `home_whatsapp_click` | "Fale com a Upgrade." do CTA final quando o canal é o WhatsApp | — | `FinalCtaSection` (variante Home) |
| `home_final_cta_click` | "Montar meu Upgrade" do CTA final, ou o contato direto por outro canal | `cta`: `builder` \| `contact` | `FinalCtaSection` (variante Home) |

- **Início, conclusão e abandono do Builder** já eram medidos pelo funil (`builder_started`,
  `service_completed`, `lead_submitted`, e o abandono pela ausência dos marcos seguintes na mesma
  sessão). A pré-seleção por card (`/builder?servico=…`) dispara o mesmo `service_selected` do clique
  no card do Builder, uma vez.
- `whatsapp_clicked` (funil) continua sem disparo: o clique público de WhatsApp da Home usa o evento
  próprio da Home, para não misturar com o funil do Builder.

## Notas de leitura

- **Provider(s)**: todos os eventos vão para GA4 e para o provider Interno quando `analytics` está
  habilitado; só `lead_submitted` também vai para o Meta Pixel (mapeado para o evento padrão
  `Lead`), e só quando `marketing` está habilitado.
- **"Uma vez por sessão"** (`builder_started`, `upgrade_reviewed`, `contact_started`,
  `lead_submitted`): disparado via `trackFunnelMilestone` (não `trackEvent`) — um refresh ou uma
  remontagem do componente não conta uma segunda vez para a mesma sessão. Os demais eventos podem
  se repetir livremente (ex.: `service_selected` uma vez por serviço escolhido).
- **Nenhuma propriedade contém dado pessoal** — só IDs de serviço (`site`/`trafego`/`design`),
  contagens, categorias fixas, e o `idempotencyKey` (um UUID técnico, não um dado da pessoa).
- Eventos avaliados e **não implementados nesta fase** (`question_answered`, um `service_started`
  separado): ver `docs/ANALYTICS.md`, Seção 4, e `docs/DECISIONS.md`, Fase 17.
