// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import FinalCtaSection from "./FinalCtaSection";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const HOME_PROPS = {
  variant: "home" as const,
  id: "contato",
  eyebrow: "O próximo projeto pode ser o seu",
  heading: "Toda grande ideia precisa de um primeiro passo.",
  support: "Seja um site, uma loja virtual, um sistema próprio ou uma estratégia para crescer, conte para nós o que você tem em mente.",
  ctaLabel: "Montar meu Upgrade",
  note: "Poucas perguntas. Sem compromisso.",
  directContact: { lead: "Prefere conversar diretamente?", cta: "Fale com a Upgrade." },
};

function clearContactEnv() {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "");
  vi.stubEnv("NEXT_PUBLIC_INSTAGRAM", "");
  vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "");
}

describe("FinalCtaSection — variante da nova Home", () => {
  it("mostra sobrelinha, título como h2 ligado à seção #contato, CTA para o Builder e microcopy", () => {
    clearContactEnv();
    render(<FinalCtaSection {...HOME_PROPS} />);
    const region = screen.getByRole("region", { name: HOME_PROPS.heading });
    expect(region.id).toBe("contato");
    expect(screen.getByRole("heading", { level: 2, name: HOME_PROPS.heading })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Montar meu Upgrade" }).getAttribute("href")).toBe("/builder");
    expect(screen.getByText(HOME_PROPS.note)).not.toBeNull();
  });

  it("sem canal oficial configurado, o contato direto NÃO aparece (nada desativado, nada inventado)", () => {
    clearContactEnv();
    render(<FinalCtaSection {...HOME_PROPS} />);
    expect(screen.queryByText(/Prefere conversar diretamente/)).toBeNull();
    expect(document.querySelector('a[href^="https://wa.me"], a[href^="mailto:"], a[href*="instagram.com"]')).toBeNull();
  });

  it("com WhatsApp configurado, 'Fale com a Upgrade.' abre o WhatsApp em nova aba", () => {
    clearContactEnv();
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "5511912345678");
    render(<FinalCtaSection {...HOME_PROPS} />);
    const link = screen.getByRole("link", { name: /Fale com a Upgrade\. WhatsApp \(abre em nova aba\)/ });
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5511912345678/);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches,
    media: "(prefers-reduced-motion: reduce)",
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
}

describe("FinalCtaSection (Fase ScrollTrigger e Storytelling)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza o convite final e o CTA para /builder (motion reduzido, padrão do ambiente de teste)", () => {
    render(<FinalCtaSection />);

    expect(screen.getByText("Pronto para montar o seu Upgrade?")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Monte seu Upgrade" }).getAttribute("href")).toBe("/builder");
  });

  it("com motion completo, monta e desmonta sem lançar erro", () => {
    mockMatchMedia(false);
    const { unmount } = render(<FinalCtaSection />);

    expect(screen.getByText("Pronto para montar o seu Upgrade?")).not.toBeNull();
    expect(() => unmount()).not.toThrow();
  });
});
