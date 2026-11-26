import { describe, expect, it } from "vitest";
import { PROJECT_CASES } from "@/features/projects/data/projects";
import { SERVICE_IDS } from "@/features/builder/data/services";
import { HOME_SERVICE_PATHS, HOME_PLATFORM_IDS, HOME_PORTFOLIO_TARGETS } from "@/lib/analytics/events";
import {
  DIFFERENTIALS,
  FAQ_ITEMS,
  FINAL_CTA_CONTENT,
  HERO_CONTENT,
  PROCESS_STEPS,
  SECURITY_CONTENT,
  SERVICE_PATHS,
} from "./homeContent";
import { HOME_PROJECTS } from "./homeProjects";
import { PLATFORMS } from "./platforms";
import { HOME_SECTION_IDS, PRIMARY_NAV, builderHref, homeAnchor, projectCaseHref } from "./homeLinks";
import { STATUS_LABELS } from "./statusLabels";

/** Destinos válidos (sem DOM): rota real, âncora de seção/plataforma da Home, case de `/projetos`,
 * ou Builder com um serviço real. */
function isValidDestination(href: string): boolean {
  const url = new URL(href, "http://localhost");
  const homeIds = new Set<string>([...Object.values(HOME_SECTION_IDS), ...PLATFORMS.map((platform) => platform.id)]);
  if (url.pathname === "/") return url.hash === "" || homeIds.has(url.hash.slice(1));
  if (url.pathname === "/projetos") return url.hash === "" || PROJECT_CASES.some((project) => `#${project.slug}` === url.hash);
  if (url.pathname === "/builder") {
    const service = url.searchParams.get("servico");
    return service === null || (SERVICE_IDS as string[]).includes(service);
  }
  return url.pathname === "/privacidade";
}

const TOOL_NAMES = /next\.?js|supabase|gsap|webgl|three\.?js|vercel|mercado ?pago|hmac|totp|postgres|kanban|\bapi\b/i;

function allHomeText(): string {
  return JSON.stringify({ HERO_CONTENT, SERVICE_PATHS, DIFFERENTIALS, SECURITY_CONTENT, PROCESS_STEPS, FAQ_ITEMS, FINAL_CTA_CONTENT, HOME_PROJECTS, PLATFORMS });
}

describe("destinos dos CTAs da Home (nenhum link quebrado)", () => {
  it("helpers geram só destinos reais", () => {
    expect(builderHref()).toBe("/builder");
    expect(builderHref("trafego")).toBe("/builder?servico=trafego");
    expect(homeAnchor("projects")).toBe("/#projetos");
    expect(projectCaseHref("sm-design")).toBe("/projetos#sm-design");
  });

  it("navegação, Hero, caminhos de serviço e cases apontam para destinos válidos", () => {
    const hrefs = [
      ...PRIMARY_NAV.map((item) => item.href),
      HERO_CONTENT.primaryCta.href,
      HERO_CONTENT.secondaryCta.href,
      ...SERVICE_PATHS.map((path) => path.href),
      ...HOME_PROJECTS.map((project) => project.cta.href),
      ...PLATFORMS.flatMap((platform) => (platform.href ? [platform.href] : [])),
    ];
    expect(hrefs.filter((href) => !isValidDestination(href))).toEqual([]);
  });

  it("CTA principal do Hero vai ao Builder e o secundário ao portfólio", () => {
    expect(HERO_CONTENT.primaryCta.href).toBe("/builder");
    expect(HERO_CONTENT.secondaryCta.href).toBe(`/#${HOME_SECTION_IDS.projects}`);
  });

  it("os 3 caminhos com serviço real abrem o Builder já nele; sistemas abre a escolha (sem caminho próprio ainda)", () => {
    const byId = Object.fromEntries(SERVICE_PATHS.map((path) => [path.id, path.href]));
    expect(byId).toEqual({ site: "/builder?servico=site", sistemas: "/builder", trafego: "/builder?servico=trafego", design: "/builder?servico=design" });
    expect(SERVICE_PATHS.map((path) => path.id)).toEqual([...HOME_SERVICE_PATHS]);
  });
});

describe("dados dos cases (portfólio)", () => {
  it("são os 3 do briefing, na ordem, com categoria do briefing", () => {
    expect(HOME_PROJECTS.map((project) => [project.name, project.category])).toEqual([
      ["SM Design", "E-commerce e gestão de produção"],
      ["Kai Hikari", "Cardápio digital premium"],
      ["MZR Grafix", "E-commerce e experiência digital"],
    ]);
    expect(HOME_PROJECTS.map((project) => project.slug)).toEqual(HOME_PORTFOLIO_TARGETS.filter((target) => target !== "all"));
  });

  it("status honesto: SM no ar, Kai em finalização (mesmo dado de /projetos), MZR em desenvolvimento", () => {
    const status = Object.fromEntries(HOME_PROJECTS.map((project) => [project.slug, project.status]));
    const kai = PROJECT_CASES.find((project) => project.slug === "kai-hikari");
    expect(status["sm-design"]).toBe("live");
    expect(status["kai-hikari"]).toBe(kai?.liveLinkStatus === "active" ? "live" : "finalizing");
    expect(status["mzr-grafix"]).toBe("development");
  });

  it("SM e Kai reaproveitam necessidade/solução conferidas e levam ao case completo em /projetos", () => {
    for (const slug of ["sm-design", "kai-hikari"] as const) {
      const home = HOME_PROJECTS.find((project) => project.slug === slug);
      const source = PROJECT_CASES.find((project) => project.slug === slug);
      expect(home?.need).toBe(source?.context.need);
      expect(home?.solution).toBe(source?.context.solution);
      expect(home?.cta.href).toBe(`/projetos#${slug}`);
      expect(home?.media.kind).toBe("capture");
    }
  });

  it("recursos citados de SM e Kai existem no case conferido (títulos de 'Na tela'/'Nos bastidores')", () => {
    for (const slug of ["sm-design", "kai-hikari"] as const) {
      const home = HOME_PROJECTS.find((project) => project.slug === slug);
      const source = PROJECT_CASES.find((project) => project.slug === slug);
      const verified = new Set([...(source?.screen ?? []), ...(source?.backstage ?? [])].map((feature) => feature.title));
      expect(home?.highlights.filter((item) => !verified.has(item))).toEqual([]);
    }
  });

  it("MZR (em desenvolvimento): sem link ao vivo nem página de case, recursos como 'Em construção' e mídia = marca real", () => {
    const mzr = HOME_PROJECTS.find((project) => project.slug === "mzr-grafix");
    expect(mzr?.highlightsLabel).toBe("Em construção");
    expect(mzr?.cta.href).toBe("/builder?servico=site");
    expect(mzr?.media.kind).toBe("brand");
    if (mzr?.media.kind === "brand") expect(mzr.media.logo.src).toBe("/assets/projects/mzr-grafix/logo-horizontal-branco.webp");
  });
});

describe("plataformas próprias", () => {
  it("Upgrade Negócios e Prospekta, com ids de âncora e CTAs do briefing, sem landing page inventada", () => {
    expect(PLATFORMS.map((platform) => [platform.id, platform.cta])).toEqual([
      ["upgrade-negocios", "Conhecer o Upgrade Negócios"],
      ["prospekta", "Conhecer o Prospekta"],
    ]);
    expect(PLATFORMS.map((platform) => platform.id)).toEqual([...HOME_PLATFORM_IDS]);
    expect(PLATFORMS.every((platform) => platform.href === undefined)).toBe(true);
  });

  it("Upgrade Negócios separa o que está em uso do que é planejado (nada planejado aparece como disponível)", () => {
    const negocios = PLATFORMS.find((platform) => platform.id === "upgrade-negocios");
    const status = Object.fromEntries(negocios?.features.map((feature) => [feature.label, feature.status]) ?? []);
    expect(status["Cardápio digital"]).toBe("in_use");
    expect(status["Gestão de pedidos"]).toBe("in_use");
    expect(status["Agendamentos"]).toBe("testing");
    expect(status["Controle de custos"]).toBe("planned");
    expect(status["Margens de lucro"]).toBe("planned");
    expect(status["Gestão financeira"]).toBe("planned");
  });

  it("sem preço, plano, contrato ou teste grátis", () => {
    expect(JSON.stringify(PLATFORMS)).not.toMatch(/R\$|plano|premium|básico|assinatura|teste grátis|contrat/i);
  });

  it("todo status tem rótulo visível", () => {
    for (const platform of PLATFORMS) {
      expect(STATUS_LABELS[platform.status]).toBeTruthy();
      for (const feature of platform.features) expect(STATUS_LABELS[feature.status]).toBeTruthy();
    }
  });
});

describe("regras de comunicação", () => {
  it("nenhum nome de ferramenta, fornecedor ou termo técnico como argumento", () => {
    expect(allHomeText()).not.toMatch(TOOL_NAMES);
  });

  it("Security Control: selo de implantação, demonstração rotulada e nenhuma promessa proibida ou número interno", () => {
    expect(SECURITY_CONTENT.status).toBe("Tecnologia em implantação.");
    expect(SECURITY_CONTENT.demoLabel).toMatch(/fictícios/);
    expect(SECURITY_CONTENT.capabilities).toHaveLength(3);
    const text = JSON.stringify(SECURITY_CONTENT);
    expect(text).not.toMatch(/invadid|impede|qualquer ataque|com certeza|todos os sites|bloquei|\b155\b|\b17\b|cenários|testes automáticos|isca|hacker|intelig[eê]ncia artificial/i);
  });

  it("sem 'em breve', depoimento, número de clientes ou promessa de resultado", () => {
    expect(allHomeText()).not.toMatch(/em breve|depoimento|\+\d+ clientes|garantimos|resultado garantido|\d+% /i);
  });

  it("processo com as 5 etapas do briefing e FAQ com as 7 perguntas", () => {
    expect(PROCESS_STEPS.map((step) => step.title)).toEqual([
      "Conte o que você precisa",
      "Entendemos o projeto",
      "Você recebe uma proposta",
      "Desenvolvemos e validamos",
      "Seu projeto ganha vida",
    ]);
    expect(FAQ_ITEMS).toHaveLength(7);
    expect(new Set(FAQ_ITEMS.map((item) => item.id)).size).toBe(7);
  });
});
