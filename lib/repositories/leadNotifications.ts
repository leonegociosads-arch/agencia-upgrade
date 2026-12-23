import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isE2ETestMode } from "@/lib/testing/isE2ETestMode";
import * as e2eStore from "@/lib/testing/e2eStore";

/** Tabela `upgrade_lead_notifications`: uma linha por lead, com a situação do aviso por e-mail. */
const TABLE = "upgrade_lead_notifications";

/** Uma tentativa "enviando" há mais tempo que isto foi interrompida (o envio inteiro leva até ~35 s). */
export const STALE_CLAIM_MS = 2 * 60 * 1000;

export type LeadNotificationStatus = "sending" | "sent" | "failed";

export interface LeadNotification {
  status: LeadNotificationStatus;
  attempts: number;
  claimedAt: string;
  sentAt: string | null;
  lastError: string | null;
}

/**
 * - `claimed`: esta execução é a dona do envio.
 * - `already_sent` / `in_progress`: outra execução já cuidou ou está cuidando.
 * - `unavailable`: registro inacessível (ex.: migração ainda não aplicada). O aviso sai assim mesmo e a
 *   chave de idempotência do Resend segura a duplicidade por 24h.
 */
export type ClaimResult = "claimed" | "already_sent" | "in_progress" | "unavailable";

interface Row {
  status: LeadNotificationStatus;
  attempts: number;
  claimed_at: string;
  sent_at: string | null;
  last_error: string | null;
}

const COLUMNS = "status, attempts, claimed_at, sent_at, last_error";

function mapRow(row: Row): LeadNotification {
  return { status: row.status, attempts: row.attempts, claimedAt: row.claimed_at, sentAt: row.sent_at, lastError: row.last_error };
}

export function canRetryNotification(notification: LeadNotification | null, now = Date.now()): boolean {
  if (!notification || notification.status === "failed") return true;
  return notification.status === "sending" && now - new Date(notification.claimedAt).getTime() > STALE_CLAIM_MS;
}

function logError(action: string, error: { code?: string; message: string }) {
  console.error(`Registro de aviso de lead (${action}):`, { code: error.code, message: error.message });
}

export async function claimLeadNotification(client: SupabaseClient, leadId: string): Promise<ClaimResult> {
  if (isE2ETestMode()) return e2eStore.e2eClaimLeadNotification(leadId);

  const claimedAt = new Date().toISOString();
  const { error: insertError } = await client.from(TABLE).insert({ lead_id: leadId, status: "sending", claimed_at: claimedAt });
  if (!insertError) return "claimed";
  if (insertError.code !== "23505") {
    logError("reservar", insertError);
    return "unavailable";
  }

  const { data, error } = await client.from(TABLE).select(COLUMNS).eq("lead_id", leadId).maybeSingle();
  if (error || !data) {
    if (error) logError("ler", error);
    return "in_progress";
  }
  const current = mapRow(data as Row);
  if (current.status === "sent") return "already_sent";
  if (!canRetryNotification(current)) return "in_progress";

  // `attempts` serve de trava: se duas execuções tentarem retomar juntas, só uma encontra o valor lido.
  const { data: updated, error: updateError } = await client
    .from(TABLE)
    .update({ status: "sending", attempts: current.attempts + 1, claimed_at: claimedAt, last_error: null })
    .eq("lead_id", leadId)
    .eq("attempts", current.attempts)
    .select("lead_id");
  if (updateError) {
    logError("retomar", updateError);
    return "in_progress";
  }
  return updated && updated.length > 0 ? "claimed" : "in_progress";
}

export async function finishLeadNotification(
  client: SupabaseClient,
  leadId: string,
  outcome: { ok: true; messageId: string | null } | { ok: false; error: string },
): Promise<void> {
  if (isE2ETestMode()) return e2eStore.e2eFinishLeadNotification(leadId, outcome);

  const values = outcome.ok
    ? { status: "sent", sent_at: new Date().toISOString(), provider_message_id: outcome.messageId, last_error: null }
    : { status: "failed", last_error: outcome.error.slice(0, 80) };
  const { error } = await client.from(TABLE).update(values).eq("lead_id", leadId);
  if (error) logError("concluir", error);
}

export type GetLeadNotificationResult = { available: true; notification: LeadNotification | null } | { available: false };

export async function getLeadNotification(client: SupabaseClient, leadId: string): Promise<GetLeadNotificationResult> {
  if (isE2ETestMode()) return { available: true, notification: e2eStore.e2eGetLeadNotification(leadId) };

  const { data, error } = await client.from(TABLE).select(COLUMNS).eq("lead_id", leadId).maybeSingle();
  if (error) {
    logError("consultar", error);
    return { available: false };
  }
  return { available: true, notification: data ? mapRow(data as Row) : null };
}
