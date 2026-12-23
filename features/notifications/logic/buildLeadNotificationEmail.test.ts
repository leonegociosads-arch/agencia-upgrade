import { describe, expect, it } from "vitest";
import type { AdminLeadDetail } from "@/lib/repositories/leads";
import { buildLeadNotificationEmail, formatWhatsapp } from "./buildLeadNotificationEmail";

const urls = { siteUrl: "https://exemplo.test", assetsUrl: "https://exemplo.test" };

function lead(overrides: Partial<AdminLeadDetail> = {}): AdminLeadDetail {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    name: "TESTE Maria Souza",
    company: "TESTE Padaria",
    whatsapp: "5513999998888",
    email: "maria@exemplo.test",
    websiteOrInstagram: "@padaria",
    project: {
      flowVersion: 2,
      services: [
        { serviceId: "site", answers: { site_tipo: "site_institucional" } },
        { serviceId: "trafego", answers: { trafego_negocio: "servicos" } },
      ],
    },
    leadScore: 82,
    leadScoreTier: "PRIORITY",
    leadScoreVersion: 2,
    leadScoreBreakdown: [],
    status: "new",
    idempotencyKey: "chave-interna",
    createdAt: "2026-12-23T18:30:00.000Z",
    ...overrides,
  };
}

describe("buildLeadNotificationEmail", () => {
  it("traz contato, horário de Brasília, score e um bloco por serviço, em HTML e em texto", () => {
    const email = buildLeadNotificationEmail(lead(), urls);
    expect(email.subject).toBe("🚀 Nova solicitação de orçamento | Upgrade Builder — TESTE Maria Souza");
    expect(email.replyTo).toBe("maria@exemplo.test");
    for (const body of [email.html, email.text]) {
      for (const expected of ["TESTE Padaria", "+55 (13) 99999-8888", "maria@exemplo.test", "@padaria", "23/12/2026, 15:30", "82 de 100 (Prioritário)", "11111111-1111-4111-8111-111111111111", "Sites e Lojas Virtuais", "Tráfego Pago"]) {
        expect(body).toContain(expected);
      }
      expect(body).not.toContain("chave-interna");
      expect(body).not.toMatch(/undefined|null|site_institucional/);
    }
    expect(email.text).toContain("TRÁFEGO PAGO");
    expect(email.text).not.toContain("?:");
  });

  it("links: WhatsApp, e-mail e a página do lead no painel", () => {
    const { html } = buildLeadNotificationEmail(lead(), urls);
    const links = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(links).toHaveLength(3);
    expect(links[0]).toMatch(/^https:\/\/wa\.me\/5513999998888\?text=/);
    expect(links[1]).toBe("mailto:maria@exemplo.test");
    expect(links[2]).toBe("https://exemplo.test/admin/leads/11111111-1111-4111-8111-111111111111");
  });

  it("dados opcionais ausentes não deixam campo vazio", () => {
    const { html, text } = buildLeadNotificationEmail(lead({ websiteOrInstagram: null, leadScore: null, leadScoreTier: null }), urls);
    for (const body of [html, text]) expect(body).not.toMatch(/Site ou Instagram|Lead Score|Sugestões aceitas|SUGESTÕES|null/);
  });

  it("código digitado no formulário vira texto, e quebra de linha não entra no assunto", () => {
    const email = buildLeadNotificationEmail(
      lead({ name: 'Ana\r\nBcc: x@y.z <img src=x onerror="a()">', company: "<script>alert(1)</script>", websiteOrInstagram: '"><a href="https://mal.test">' }),
      urls,
    );
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.html).not.toMatch(/<script|<img src=x|href="https:\/\/mal/);
    expect(email.html).toContain("&lt;script&gt;");
  });

  it("nome gigante é cortado no assunto", () => {
    expect(buildLeadNotificationEmail(lead({ name: "a".repeat(120) }), urls).subject.length).toBeLessThan(150);
  });

  it("a mesma solicitação gera sempre o mesmo e-mail", () => {
    expect(buildLeadNotificationEmail(lead(), urls)).toEqual(buildLeadNotificationEmail(lead(), urls));
  });

  it("telefone fixo também é formatado", () => {
    expect(formatWhatsapp("551333334444")).toBe("+55 (13) 3333-4444");
  });
});
