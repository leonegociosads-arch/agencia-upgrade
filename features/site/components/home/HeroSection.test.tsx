// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// O motor da Hero (WebGL/Canvas/ResizeObserver) não roda no jsdom: um duplo registra criação,
// opções e destruição — o que interessa aqui é o contrato com o React, não os quadros.
const engineLog = vi.hoisted(() => ({ created: [] as Array<{ reducedMotion: boolean }>, started: 0, destroyed: 0 }));
vi.mock("../../hero-core/engine/HeroCoreEngine", () => ({
  HeroCoreEngine: class {
    constructor(_el: unknown, opts: { reducedMotion: boolean }) {
      engineLog.created.push(opts);
    }
    start() {
      engineLog.started++;
    }
    destroy() {
      engineLog.destroyed++;
    }
  },
}));
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics/trackEvent", () => ({ trackEvent }));

import HeroSection from "./HeroSection";

/**
 * `HeroSection` = palco UPGRADE CORE (decorativo) + bloco de texto abaixo, na mesma `<section>`.
 * Estes testes garantem o que não pode mudar com a nova experiência: copy, H1 único e acessível,
 * CTAs com os mesmos destinos e o MESMO evento de analytics, motion reduzido nunca esconde conteúdo.
 */
function mockMatchMedia(queryMatches: Record<string, boolean>) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: queryMatches[query] ?? false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe("HeroSection (UPGRADE CORE)", () => {
  beforeEach(() => {
    engineLog.created.length = 0;
    engineLog.started = 0;
    engineLog.destroyed = 0;
    trackEvent.mockClear();
    mockMatchMedia({});
  });
  afterEach(() => {
    cleanup();
  });

  it("renderiza a copy do briefing (26/11/2026): H1 único em duas frases, subtítulo, CTAs e microcopy", () => {
    render(<HeroSection />);

    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("Sua ideia merece mais do que um site comum. Merece um Upgrade.");
    expect(screen.getByText("Agência criativa & tecnologia")).not.toBeNull();
    expect(screen.getByText(/Desenvolvemos sites, lojas virtuais e sistemas personalizados/)).not.toBeNull();
    expect(screen.getByRole("link", { name: "Começar meu projeto" }).getAttribute("href")).toBe("/builder");
    expect(screen.getByRole("link", { name: "Explorar projetos" }).getAttribute("href")).toBe("/#projetos");
    expect(screen.getByText("Conte o que você precisa em poucas etapas. Sem compromisso.")).not.toBeNull();
  });

  it("a seção é rotulada pelo H1 e o palco é decorativo (aria-hidden), antes do texto", () => {
    const { container } = render(<HeroSection />);
    const section = container.querySelector("section")!;
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(section.getAttribute("aria-labelledby")).toBe("hero-title");
    expect(h1.id).toBe("hero-title");
    const stage = container.querySelector("[data-hero-core]")!;
    expect(stage.getAttribute("aria-hidden")).toBe("true");
    // palco na 1ª tela, texto abaixo (ordem no DOM)
    expect(stage.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // nenhuma área interativa dentro do palco
    expect(stage.querySelector("a, button, input, [tabindex]")).toBeNull();
  });

  it("cada CTA dispara UM evento home_hero_cta_click com o id fixo do botão", () => {
    render(<HeroSection />);
    const start = screen.getByRole("link", { name: "Começar meu projeto" });
    const explore = screen.getByRole("link", { name: "Explorar projetos" });
    start.addEventListener("click", (e) => e.preventDefault());
    explore.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(start);
    fireEvent.click(explore);
    expect(trackEvent).toHaveBeenCalledTimes(2);
    expect(trackEvent).toHaveBeenNthCalledWith(1, "home_hero_cta_click", { cta: "start_project" });
    expect(trackEvent).toHaveBeenNthCalledWith(2, "home_hero_cta_click", { cta: "explore_projects" });
  });

  it("com motion reduzido, o conteúdo nunca fica oculto e o motor recebe reducedMotion", async () => {
    mockMatchMedia({ "(prefers-reduced-motion: reduce)": true });
    render(<HeroSection />);
    const title = screen.getByRole("heading", { level: 1 });
    expect(title.style.opacity).not.toBe("0");
    await waitFor(() => expect(engineLog.created.at(-1)?.reducedMotion).toBe(true));
  });

  it("monta o motor (carregado sob demanda) uma vez e destrói ao desmontar", async () => {
    const { unmount } = render(<HeroSection />);
    await waitFor(() => expect(engineLog.started).toBe(1));
    expect(() => unmount()).not.toThrow();
    expect(engineLog.destroyed).toBe(1);
  });

  it("remount com o motor já carregado assume de forma síncrona (sem quadro sem motor)", async () => {
    const first = render(<HeroSection />);
    await waitFor(() => expect(engineLog.started).toBe(1));
    first.unmount();
    render(<HeroSection />);
    expect(engineLog.started).toBe(2);
  });

  it("renderiza a logo vetorial recebida do servidor dentro do palco", () => {
    const { container } = render(<HeroSection stageLogo={<svg data-testid="logo-vetorial" />} />);
    expect(container.querySelector("[data-hero-core] [data-testid='logo-vetorial']")).not.toBeNull();
  });
});
