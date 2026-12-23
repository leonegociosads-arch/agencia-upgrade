import "server-only";
import type { EmailConfig } from "./emailConfig";

const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;
/** Espera antes da 2ª e da 3ª tentativa. */
const RETRY_DELAYS_MS = [1_000, 3_000];

export interface OutgoingEmail {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Mesma chave em 24h = o Resend não envia de novo. */
  idempotencyKey: string;
}

export type SendEmailResult = { ok: true; messageId: string | null } | { ok: false; error: string };

type Attempt = SendEmailResult & { retryable?: boolean };

/**
 * Envio pela API oficial do Resend (https://resend.com/docs/api-reference/emails/send-email). Uma única
 * chamada HTTP, por isso sem o SDK. Tenta de novo só em falha passageira. O erro devolvido é um código
 * curto: a mensagem do Resend pode repetir endereços e nunca vai para log ou banco.
 */
export async function sendEmail(config: EmailConfig, email: OutgoingEmail): Promise<SendEmailResult> {
  for (let attempt = 0; ; attempt += 1) {
    const { retryable, ...result } = await sendOnce(config, email);
    const delay = RETRY_DELAYS_MS[attempt];
    if (result.ok || !retryable || delay === undefined) return result;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

async function sendOnce(config: EmailConfig, email: OutgoingEmail): Promise<Attempt> {
  let response: Response;
  try {
    response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        // Obrigatório: sem ele o Resend responde 403.
        "User-Agent": "node-server/1.0",
        "Idempotency-Key": email.idempotencyKey,
      },
      body: JSON.stringify({
        from: config.from,
        to: config.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "network_error", retryable: true };
  }

  const body = (await response.json().catch(() => null)) as { id?: unknown; name?: unknown } | null;
  if (response.ok) return { ok: true, messageId: typeof body?.id === "string" ? body.id : null };

  const name = typeof body?.name === "string" && /^[a-z_]{1,60}$/.test(body.name) ? body.name : null;
  // Esta chave já saiu nas últimas 24h com outro conteúdo (ex.: o modelo mudou no meio): já foi avisado.
  if (name === "invalid_idempotent_request") return { ok: true, messageId: null };

  const quotaExceeded = name?.includes("quota") ?? false;
  const retryable =
    response.status >= 500 || name === "concurrent_idempotent_requests" || (response.status === 429 && !quotaExceeded);
  return { ok: false, error: name ? `${response.status}_${name}` : `http_${response.status}`, retryable };
}
