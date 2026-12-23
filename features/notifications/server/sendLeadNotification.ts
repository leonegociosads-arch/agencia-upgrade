import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getEmailConfig } from "@/lib/email/emailConfig";
import { sendEmail, type SendEmailResult } from "@/lib/email/resend";
import { claimLeadNotification, finishLeadNotification } from "@/lib/repositories/leadNotifications";
import { getLeadById } from "@/lib/repositories/leads";
import { checkRateLimit } from "@/lib/security/rateLimit";
import { OFFICIAL_SITE_URL, SITE_URL } from "@/lib/seo/siteConfig";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { e2eSendEmail } from "@/lib/testing/e2eStore";
import { isE2ETestMode } from "@/lib/testing/isE2ETestMode";
import { buildLeadNotificationEmail } from "../logic/buildLeadNotificationEmail";

/** Teto geral de avisos automáticos por hora: um ataque de spam não lota a caixa nem gasta a cota do
 * Resend. Os leads continuam salvos e o painel permite mandar o aviso depois. */
const HOURLY_LIMIT = { limit: 40, windowMs: 60 * 60 * 1000 };

export type LeadNotificationOutcome = "sent" | "already_sent" | "in_progress" | "failed";

/**
 * Avisa a Upgrade de um lead JÁ SALVO. Recebe só o id: conteúdo vem do banco e destinatário das variáveis
 * do servidor. Nunca lança: falha aqui não pode afetar quem enviou o formulário.
 */
export async function sendLeadNotification(leadId: string, trigger: "automatic" | "manual"): Promise<LeadNotificationOutcome> {
  try {
    const client = isE2ETestMode() ? ({} as SupabaseClient) : getSupabaseServerClient();

    const claim = await claimLeadNotification(client, leadId);
    if (claim === "already_sent" || claim === "in_progress") return claim;

    let result: SendEmailResult;
    try {
      result = await deliver(client, leadId, trigger);
    } catch (error) {
      console.error("Falha inesperada ao montar o aviso de lead:", { leadId, error: error instanceof Error ? error.name : "unknown" });
      result = { ok: false, error: "unexpected_error" };
    }

    if (!result.ok) console.error("Aviso de lead não enviado:", { leadId, error: result.error });
    if (claim === "claimed") await finishLeadNotification(client, leadId, result);
    return result.ok ? "sent" : "failed";
  } catch (error) {
    console.error("Falha inesperada no aviso de lead:", { leadId, error: error instanceof Error ? error.name : "unknown" });
    return "failed";
  }
}

async function deliver(client: SupabaseClient, leadId: string, trigger: "automatic" | "manual"): Promise<SendEmailResult> {
  if (trigger === "automatic" && !isE2ETestMode() && !checkRateLimit("lead-notification", HOURLY_LIMIT.limit, HOURLY_LIMIT.windowMs).ok) {
    return { ok: false, error: "hourly_limit" };
  }

  const lead = await getLeadById(client, leadId);
  if (!lead.ok) return { ok: false, error: "lead_not_loaded" };

  const email = {
    ...buildLeadNotificationEmail(lead.lead, { siteUrl: SITE_URL, assetsUrl: SITE_URL.startsWith("https://") ? SITE_URL : OFFICIAL_SITE_URL }),
    idempotencyKey: `lead-notification/${leadId}`,
  };

  // Testes automáticos nunca mandam e-mail de verdade, mesmo com a chave no `.env.local`.
  if (isE2ETestMode() && process.env.E2E_SEND_REAL_EMAIL !== "true") return e2eSendEmail(email);

  const config = getEmailConfig();
  if (!config) return { ok: false, error: "not_configured" };
  return sendEmail(config, email);
}
