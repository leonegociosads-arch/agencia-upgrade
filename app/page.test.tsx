// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";
import { PROJECT_CASES } from "@/features/projects/data/projects";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

/** Rotas que existem de verdade (`app/`). Qualquer outro caminho num link da Home é link quebrado. */
const EXISTING_ROUTES = new Set(["/", "/builder", "/projetos", "/privacidade"]);
const PROJECT_IDS = new Set(PROJECT_CASES.map((project) => project.slug));

describe("Home (nova Home, 26/11/2026)", () => {
  it("renderiza as seções 00–10 na ordem do briefing, com um único H1", () => {
    const { unmount } = render(<Home />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const h2s = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(h2s).toEqual([
      "O que você quer tirar do papel?",
      "Projetos que não ficam só na ideia.",
      "Seu negócio não é igual aos outros. Seu projeto também não precisa ser.",
      "Um bom projeto precisa de atenção também depois que entra no ar.",
      "Desenvolvemos soluções para desafios que vão além de um site.",
      "Da primeira conversa ao seu projeto no ar.",
      "Perguntas frequentes",
      "Toda grande ideia precisa de um primeiro passo.",
    ]);
    expect(screen.getByRole("banner")).not.toBeNull();
    expect(screen.getByRole("contentinfo")).not.toBeNull();
    expect(() => unmount()).not.toThrow();
  });

  it("todo link interno da Home leva a uma rota real, a uma âncora que existe ou ao Builder com serviço válido", () => {
    render(<Home />);
    const anchors = [...document.querySelectorAll<HTMLAnchorElement>("a[href]")];
    expect(anchors.length).toBeGreaterThan(20);

    const problems: string[] = [];
    for (const anchor of anchors) {
      const href = anchor.getAttribute("href") ?? "";
      if (/^(https:\/\/|mailto:)/.test(href)) continue;
      if (href.startsWith("#")) {
        if (!document.getElementById(href.slice(1))) problems.push(href);
        continue;
      }
      const url = new URL(href, "http://localhost");
      if (!EXISTING_ROUTES.has(url.pathname)) problems.push(href);
      if (url.pathname === "/" && url.hash && !document.getElementById(url.hash.slice(1))) problems.push(href);
      if (url.pathname === "/projetos" && url.hash && !PROJECT_IDS.has(url.hash.slice(1))) problems.push(href);
      if (url.pathname === "/builder") {
        const service = url.searchParams.get("servico");
        if (service !== null && !["site", "trafego", "design"].includes(service)) problems.push(href);
      }
    }
    expect(problems).toEqual([]);
  });

  it("nenhum link externo para site de cliente em finalização ou em desenvolvimento", () => {
    render(<Home />);
    expect(document.querySelector('a[href*="kaihikari"]')).toBeNull();
    expect(document.querySelector('a[href*="mzr"]')).toBeNull();
    expect(document.querySelector('a[href*="vercel.app"]')).toBeNull();
  });

  it("sem canal de contato configurado, não há botão desativado nem contato inventado", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "");
    vi.stubEnv("NEXT_PUBLIC_INSTAGRAM", "");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "");
    render(<Home />);
    expect(document.querySelector("a[aria-disabled], button[disabled]")).toBeNull();
    expect(document.querySelector('a[href^="https://wa.me"], a[href^="mailto:"]')).toBeNull();
  });
});
