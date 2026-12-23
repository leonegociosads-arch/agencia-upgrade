# Aviso por e-mail a cada lead novo

Aviso **interno**: vai só para a Upgrade. O cliente não recebe nada e não há aviso de sessão abandonada.

## Como funciona

1. O cliente confirma o formulário. `submitLead` valida (honeypot, 5 envios por IP a cada 10 min, Zod) e salva em `upgrade_leads`.
2. Só com o lead salvo, `after()` agenda `sendLeadNotification(id)`. O cliente já recebeu a confirmação: o e-mail não
   atrasa nem derruba o envio.
3. O aviso é reservado em `upgrade_lead_notifications`, o lead é relido do banco, o e-mail sai pela API do Resend e o
   resultado é registrado.

| Arquivo | Papel |
|---|---|
| `features/notifications/server/sendLeadNotification.ts` | Orquestra; recebe só o id do lead |
| `features/notifications/logic/buildLeadNotificationEmail.ts` | Assunto, HTML e texto |
| `lib/email/resend.ts`, `lib/email/emailConfig.ts` | Chamada HTTP e variáveis |
| `lib/repositories/leadNotifications.ts` | Reserva e situação do envio |
| `features/admin/actions/resendLeadNotification.ts` | Nova tentativa pelo painel (só admin) |
| `supabase/migrations/20261223000000_lead_notifications.sql` | Tabela nova |

Sem SDK: é uma única chamada HTTP, e a API oficial cobre idempotência e `reply_to`.

## Duplicidade
- **Banco:** uma linha por lead (chave primária). Só uma execução ganha o direito de enviar; `sent` nunca libera de novo.
- **Resend:** `Idempotency-Key: lead-notification/<id>`, válida por 24h.
- **Formulário:** a mesma `idempotency_key` nunca cria dois leads.
- **Limite conhecido:** se o Resend aceitar o e-mail, a resposta se perder e a nova tentativa vier depois de 24h, pode sair um
  segundo aviso.

## Falhas
Rede, 5xx e excesso de velocidade: até 3 tentativas (10 s cada). Depois fica `failed`, com um código curto (sem mensagem do
Resend nem dado pessoal). Em `/admin`, no lead, "Aviso por e-mail" mostra o motivo e o botão **Enviar aviso agora**.
Teto de 40 avisos automáticos por hora; o que passar disso fica salvo e pode ser enviado pelo painel.

**Sem a migração**, o aviso sai do mesmo jeito, protegido pelo Resend, mas o painel não mostra a situação nem permite tentar de novo.

## Ativar em produção
1. **Resend:** *Domains → Add Domain* → `somosupgrade.com.br` (o remetente precisa usar este mesmo domínio). Copiar os registros para o DNS da Hostinger, com o **mesmo tipo** (dois são CNAME), e
   esperar *Verified*. *API Keys → Create API Key* com *Sending access*.
2. **Supabase:** *SQL Editor* → colar e rodar `supabase/migrations/20261223000000_lead_notifications.sql`.
3. **Hostinger:** hPanel → *Websites* → painel de `somosupgrade.com.br` → *Environment variables* → criar as três variáveis de
   `.env.example` → *Apply changes*. São lidas com o servidor rodando: basta reiniciar. **Não** criar `E2E_*`.
4. Publicar o código e enviar um projeto com "TESTE" no nome.

## Testar no computador
- `E2E_TEST_MODE=true`: banco em memória e e-mail simulado; nada sai do computador.
- `E2E_TEST_MODE=true` + `E2E_SEND_REAL_EMAIL=true`: banco em memória e e-mail **real**, com as três variáveis no `.env.local`.
  O botão "Abrir no painel" só vale para leads do site publicado.

## Evoluções possíveis (não implementadas)
Nova tentativa automática por agendamento e outros canais podem reutilizar `sendEmail` e a tabela de situação.
