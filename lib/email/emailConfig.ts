import "server-only";
import { z } from "zod";

/** Nome que aparece como remetente quando `RESEND_FROM_EMAIL` traz só o endereço. */
const DEFAULT_SENDER_NAME = "Upgrade Builder";

export interface EmailConfig {
  apiKey: string;
  from: string;
  /** Quem recebe os avisos. Definido só pelo servidor, nunca por quem preenche o formulário. */
  to: string[];
}

const emailSchema = z.email();

function readEnv(name: string): string {
  // Painéis de hospedagem às vezes gravam as aspas junto com o valor.
  return (process.env[name] ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
}

function parseSender(raw: string): string | null {
  const named = /^([^<>\r\n]+)<([^<>\s]+)>$/.exec(raw);
  const address = named ? named[2]! : raw;
  if (!emailSchema.safeParse(address).success) return null;
  return `${named ? named[1]!.trim() : DEFAULT_SENDER_NAME} <${address}>`;
}

/** `null` = falta variável ou o valor é inválido: o lead continua salvo e o aviso fica como não enviado. */
export function getEmailConfig(): EmailConfig | null {
  const apiKey = readEnv("RESEND_API_KEY");
  const from = parseSender(readEnv("RESEND_FROM_EMAIL"));
  const to = readEnv("BUILDER_NOTIFICATION_EMAIL").split(",").map((address) => address.trim()).filter(Boolean);
  if (!apiKey || !from || to.length === 0 || !to.every((address) => emailSchema.safeParse(address).success)) return null;
  return { apiKey, from, to };
}
