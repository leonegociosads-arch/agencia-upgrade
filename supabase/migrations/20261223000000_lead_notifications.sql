-- Aviso interno por e-mail a cada lead novo (docs/EMAIL-NOTIFICATIONS.md). Só acrescenta uma tabela:
-- não altera `upgrade_leads` nem nenhum dado existente.
--
-- Uma linha por lead (chave primária = lead_id): é ela que impede dois avisos do mesmo lead e guarda se
-- o envio deu certo. Não guarda conteúdo do e-mail, destinatário nem dado pessoal, só um código de erro.

create table if not exists public.upgrade_lead_notifications (
  lead_id uuid primary key references public.upgrade_leads (id) on delete cascade,
  status text not null check (status in ('sending', 'sent', 'failed')),
  attempts integer not null default 1 check (attempts >= 1),
  -- Início da tentativa atual: uma tentativa "sending" antiga (servidor reiniciado no meio) pode ser retomada.
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  provider_message_id text,
  last_error text check (last_error is null or char_length(last_error) <= 80),
  created_at timestamptz not null default now()
);

alter table public.upgrade_lead_notifications enable row level security;

create policy "admins can select lead notifications"
  on public.upgrade_lead_notifications
  for select
  using (public.is_admin());

revoke all on public.upgrade_lead_notifications from anon, authenticated;
grant select on public.upgrade_lead_notifications to authenticated;
-- Só o servidor (service role) grava: nem o painel altera esta tabela direto.
grant select, insert, update on public.upgrade_lead_notifications to service_role;
