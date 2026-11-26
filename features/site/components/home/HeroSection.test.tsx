// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
// O efeito WebGL real (three) não roda no jsdom: um marcador simples mostra QUANDO ele é montado.
vi.mock("next/dynamic", () => ({
  default: () =>
    function LiveParticlesMarker() {
      return <div data-testid="live-particles" />;
    },
}));

import { act } from "@testing-library/react";
import HeroSection from "./HeroSection";

afterEach(cleanup);

/**
 * `HeroSection` orquestra GSAP/ScrollTrigger (`useHeroScrollMotion`) — como o resto do projeto
 * desde a Fase GSAP e Transições, estes testes verificam comportamento (conteúdo presente,
 * motion reduzido preserva tudo, desmontar não lança erro), nunca frames de animação.
 */
function mockMatchMedia(queryMatches: Record<string, boolean>) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: queryMatches[query] ?? false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe("HeroSection (Fase ScrollTrigger e Storytelling)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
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

  it("com motion reduzido, o conteúdo nunca fica oculto (Home continua completa sem animação)", () => {
    mockMatchMedia({ "(prefers-reduced-motion: reduce)": true });
    render(<HeroSection />);

    const title = screen.getByRole("heading", { level: 1 });
    expect(title.style.opacity).not.toBe("0");
  });

  it("com motion completo (desktop), monta e desmonta sem lançar erro", () => {
    mockMatchMedia({
      "(prefers-reduced-motion: reduce)": false,
      "(min-width: 641px)": true,
      "(max-width: 640px)": false,
    });
    const { unmount } = render(<HeroSection />);

    expect(screen.getByRole("heading", { level: 1 })).not.toBeNull();
    expect(() => unmount()).not.toThrow();
  });

  it("toque (celular/tablet): prévia estática leve primeiro; o efeito WebGL só monta no primeiro gesto", () => {
    mockMatchMedia({ "(hover: hover) and (pointer: fine)": false });
    const { container } = render(<HeroSection />);

    expect(container.querySelector("[class*=heroStaticPreview]")).not.toBeNull();
    expect(screen.queryByTestId("live-particles")).toBeNull();

    act(() => {
      window.dispatchEvent(new Event("touchstart"));
    });
    expect(screen.getByTestId("live-particles")).not.toBeNull();
  });

  it("computador (ponteiro fino): continua montando o efeito sozinho, sem esperar gesto", async () => {
    mockMatchMedia({ "(hover: hover) and (pointer: fine)": true });
    render(<HeroSection />);
    expect(await screen.findByTestId("live-particles", undefined, { timeout: 2500 })).not.toBeNull();
  });
});
