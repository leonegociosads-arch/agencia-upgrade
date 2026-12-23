import { SERVICES } from "@/features/builder/data/services";
import type { ServiceId } from "@/features/builder/types";
import { buildAcceptedRecommendations, buildAdminProjectSummary } from "@/features/admin/logic/buildAdminProjectSummary";
import { buildMailtoLink } from "@/features/admin/logic/buildMailtoLink";
import { buildWhatsAppLink } from "@/features/admin/logic/buildWhatsAppLink";
import { LEAD_SCORE_TIER_LABELS } from "@/features/admin/logic/leadScoreDisplay";
import type { AdminLeadDetail } from "@/lib/repositories/leads";

/**
 * Aviso interno de lead novo. Tabelas e estilos inline porque Outlook e Gmail ignoram boa parte do CSS.
 * Tudo que vem do formulário passa por `escapeHtml`. O conteúdo depende só do lead salvo: a mesma
 * solicitação gera sempre o mesmo e-mail, condição para a chave de idempotência do Resend.
 */

/** Tons das cores dos serviços (`styles/tokens.css`) escurecidos para leitura em fundo branco. */
const SERVICE_COLORS: Record<ServiceId, string> = {
  site: "#1b7f3b",
  trafego: "#7a3fd1",
  design: "#1f6fc4",
  sistemas: "#b45309",
  automacao: "#be2d78",
};

const FONT = "font-family:Arial,Helvetica,sans-serif;";
const MAX_SUBJECT_NAME_LENGTH = 80;

export interface LeadNotificationUrls {
  /** Endereço do site em que o painel está. */
  siteUrl: string;
  /** Onde o logo está publicado (o cliente de e-mail precisa alcançar a imagem pela internet). */
  assetsUrl: string;
}

export interface LeadNotificationEmail {
  subject: string;
  html: string;
  text: string;
  replyTo: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Uma linha só: sem quebra nem caractere de controle (cabeçalho do e-mail e versão em texto). */
function singleLine(value: string): string {
  return value.replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, " ").replace(/\s+/g, " ").trim();
}

export function formatWhatsapp(whatsapp: string): string {
  const match = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(whatsapp);
  return match ? `+55 (${match[1]}) ${match[2]}-${match[3]}` : whatsapp;
}

function formatMoment(iso: string): string {
  const moment = new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${moment} (horário de Brasília)`;
}

function row(label: string, value: string): string {
  return `<tr><td style="${FONT}padding:0 0 12px;"><div style="font-size:13px;line-height:18px;color:#5f676d;">${escapeHtml(label)}</div><div style="font-size:16px;line-height:23px;color:#14191e;word-break:break-word;">${escapeHtml(value)}</div></td></tr>`;
}

function rows(items: Array<[string, string]>): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items.map(([label, value]) => row(label, value)).join("")}</table>`;
}

function sectionTitle(title: string, color = "#14191e"): string {
  return `<h2 style="${FONT}margin:0 0 14px;font-size:18px;line-height:24px;font-weight:bold;color:${color};">${escapeHtml(title)}</h2>`;
}

function section(content: string): string {
  return `<tr><td style="padding:24px 28px 12px;border-top:1px solid #e3e7ea;">${content}</td></tr>`;
}

function button(label: string, href: string, primary: boolean): string {
  const background = primary ? "#2db958" : "#ffffff";
  const border = primary ? "#2db958" : "#8b959c";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 10px;"><tr><td align="center" bgcolor="${background}" style="background:${background};border:1px solid ${border};border-radius:8px;"><a href="${escapeHtml(href)}" target="_blank" style="${FONT}display:block;padding:13px 16px;font-size:16px;line-height:20px;font-weight:bold;color:#0a0e12;text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`;
}

export function buildLeadNotificationEmail(lead: AdminLeadDetail, urls: LeadNotificationUrls): LeadNotificationEmail {
  const name = singleLine(lead.name);
  const firstName = name.split(" ")[0] ?? "";
  const subjectName = name.length > MAX_SUBJECT_NAME_LENGTH ? `${name.slice(0, MAX_SUBJECT_NAME_LENGTH)}…` : name;
  const subject = `🚀 Nova solicitação de orçamento | Upgrade Builder — ${subjectName}`;

  const contact: Array<[string, string]> = [
    ["Empresa", singleLine(lead.company)],
    ["WhatsApp", formatWhatsapp(lead.whatsapp)],
    ["E-mail", lead.email],
  ];
  if (lead.websiteOrInstagram) contact.push(["Site ou Instagram", singleLine(lead.websiteOrInstagram)]);

  const services = buildAdminProjectSummary(lead.project);
  const recommendations = buildAcceptedRecommendations(lead.project);
  const serviceNames = services.map((service) => service.title).join(", ");

  const details: Array<[string, string]> = [["Recebida em", formatMoment(lead.createdAt)]];
  if (lead.leadScore !== null) {
    const tier = lead.leadScoreTier ? ` (${LEAD_SCORE_TIER_LABELS[lead.leadScoreTier]})` : "";
    details.push(["Lead Score, indicador interno de prioridade", `${lead.leadScore} de 100${tier}`]);
  }
  details.push(["Identificador da solicitação", lead.id]);

  const actions: Array<{ label: string; href: string }> = [
    { label: "Conversar no WhatsApp", href: buildWhatsAppLink(lead.whatsapp, firstName) },
    { label: "Responder por e-mail", href: buildMailtoLink(lead.email) },
    { label: "Abrir no painel", href: `${urls.siteUrl}/admin/leads/${encodeURIComponent(lead.id)}` },
  ];

  const servicesHtml = services
    .map((service) => {
      const items: Array<[string, string]> = service.items.map((item) => [item.question, item.answer]);
      return section(
        sectionTitle(service.title, SERVICES[service.serviceId] ? SERVICE_COLORS[service.serviceId] : undefined) +
          (items.length > 0 ? rows(items) : rows([["Respostas", "Nenhuma resposta registrada"]])),
      );
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#eef1f3;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(`${singleLine(lead.company)}: ${serviceNames}`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef1f3" style="background:#eef1f3;">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;">
<tr><td bgcolor="#000000" style="background:#000000;padding:20px 28px;border-bottom:4px solid #2db958;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:12px;"><img src="${escapeHtml(urls.assetsUrl)}/logo-mark.png" width="40" height="40" alt="" style="display:block;border:0;"></td>
<td style="${FONT}font-size:18px;line-height:24px;font-weight:bold;color:#fbfbfb;">Agência Upgrade</td>
</tr></table>
</td></tr>
<tr><td style="padding:28px 28px 20px;">
<p style="${FONT}margin:0 0 6px;font-size:15px;line-height:21px;color:#5f676d;">Nova solicitação pelo Upgrade Builder</p>
<h1 style="${FONT}margin:0 0 20px;font-size:26px;line-height:32px;font-weight:bold;color:#14191e;word-break:break-word;">${escapeHtml(name)}</h1>
${rows([...contact, ["Serviços escolhidos", serviceNames]])}
</td></tr>
<tr><td style="padding:0 28px 18px;">
${actions.map((action, index) => button(action.label, action.href, index === 0)).join("\n")}
</td></tr>
${servicesHtml}
${recommendations.length > 0 ? section(sectionTitle("Sugestões aceitas no Builder") + rows(recommendations.map((item): [string, string] => [item.title, item.reason ?? "Sugestão de outra versão do site."]))) : ""}
${section(sectionTitle("Dados da solicitação") + rows(details))}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;

  const lines = (items: Array<[string, string]>) => items.map(([label, value]) => `- ${label}${/[?!.]$/.test(label) ? "" : ":"} ${value}`).join("\n");
  const text = [
    `Nova solicitação pelo Upgrade Builder\n\n${name}`,
    lines([...contact, ["Serviços escolhidos", serviceNames]]),
    ...services.map(
      (service) =>
        `${service.title.toLocaleUpperCase("pt-BR")}\n${lines(service.items.map((item) => [item.question, item.answer])) || "- Nenhuma resposta registrada"}`,
    ),
    ...(recommendations.length > 0
      ? [`SUGESTÕES ACEITAS NO BUILDER\n${recommendations.map((item) => `- ${item.title}${item.reason ? `: ${item.reason}` : ""}`).join("\n")}`]
      : []),
    `DADOS DA SOLICITAÇÃO\n${lines(details)}`,
    actions.map((action) => `${action.label}: ${action.href}`).join("\n"),
  ].join("\n\n");

  return { subject, html, text, replyTo: lead.email };
}
