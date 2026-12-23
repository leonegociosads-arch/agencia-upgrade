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
Componentes que saíram da página continuam no repositório até a aprovação final.

## 7. Cor da Automação

A sugestão inicial era ciano, se não conflitasse. Lado a lado, o ciano ficou perto demais do azul de Design e do
verde de Sites. O **rosa** é a cor mais distante das outras quatro. A cor vive em `styles/tokens.css`
(`[data-service]`) e nos tons do Builder (`pink`); trocar é mudar esses valores.
