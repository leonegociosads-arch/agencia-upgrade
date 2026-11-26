// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import SiteHeader from "./SiteHeader";

afterEach(cleanup);

describe("SiteHeader (Fase 19)", () => {
  it("nova Home: Serviços, Projetos, Soluções, Sobre, Contato e o CTA 'Montar meu Upgrade', só com destinos reais", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Navegação principal" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Serviços", "/#servicos"],
      ["Projetos", "/projetos"],
      ["Soluções", "/#solucoes"],
      ["Sobre", "/#sobre"],
      ["Contato", "/#contato"],
    ]);
    expect(screen.getByRole("link", { name: "Montar meu Upgrade" }).getAttribute("href")).toBe("/builder");
  });

  it("Esc fecha o menu mobile e devolve o foco ao botão do menu", () => {
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: "Abrir menu" });
    fireEvent.click(toggle);
    expect(screen.getByRole("navigation", { name: "Navegação principal (mobile)" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Navegação principal (mobile)" })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Abrir menu" }));
  });

  it("TESTE (Fase 19) — o menu mobile começa fechado (sem duplicar os links de navegação)", () => {
    render(<SiteHeader />);
    expect(screen.queryByRole("navigation", { name: "Navegação principal (mobile)" })).toBeNull();
    expect(screen.getByRole("button", { name: "Abrir menu" })).toBeTruthy();
  });

  it("TESTE (Fase 19) — abrir o menu mobile mostra os links de navegação; fechar os remove de novo", () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const mobileMenu = screen.getByRole("navigation", { name: "Navegação principal (mobile)" });
    expect(mobileMenu).toBeTruthy();
    expect(screen.getByRole("button", { name: "Fechar menu" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Fechar menu" }));
    expect(screen.queryByRole("navigation", { name: "Navegação principal (mobile)" })).toBeNull();
  });

  it("clicar num link do menu mobile fecha o menu (não fica aberto após navegar)", () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const mobileMenu = screen.getByRole("navigation", { name: "Navegação principal (mobile)" });
    fireEvent.click(within(mobileMenu).getByRole("link", { name: "Privacidade" }));
    expect(screen.queryByRole("navigation", { name: "Navegação principal (mobile)" })).toBeNull();
  });
});
