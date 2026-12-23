/** Código de falha do aviso por e-mail (`upgrade_lead_notifications.last_error`) em português claro. */
export function describeNotificationError(code: string | null): string {
  if (!code) return "Motivo não registrado.";
  if (code === "not_configured") return "Falta configurar as variáveis do Resend na hospedagem, ou algum valor está inválido.";
  if (code === "hourly_limit") return "Muitos projetos chegaram na mesma hora e o aviso automático foi pausado por segurança.";
  if (code === "network_error") return "O Resend não respondeu.";
  if (code.includes("quota")) return "A cota de envios do Resend acabou.";
  if (code.startsWith("401") || code.includes("api_key")) return "O Resend recusou a chave de API.";
  if (code.startsWith("403")) return "O Resend recusou o envio. Confira se o domínio do remetente está verificado.";
  if (code.startsWith("5") || code.startsWith("http_5")) return "O Resend estava fora do ar.";
  return "O Resend recusou o envio.";
}
