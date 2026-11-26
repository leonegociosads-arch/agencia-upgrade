// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import FaqSection from "./FaqSection";
import { FAQ_ITEMS } from "../../data/home/homeContent";

afterEach(cleanup);

describe("FaqSection (nova Home, acordeão acessível)", () => {
  it("lista as 7 perguntas do briefing, cada uma como botão dentro de um h3, todas fechadas", () => {
    render(<FaqSection />);
    expect(screen.getByRole("heading", { level: 2, name: "Perguntas frequentes" })).toBeTruthy();
    const buttons = FAQ_ITEMS.map((item) => screen.getByRole("button", { name: item.question }));
    expect(buttons).toHaveLength(7);
    for (const button of buttons) {
      expect(button.getAttribute("aria-expanded")).toBe("false");
      expect(button.closest("h3")).not.toBeNull();
    }
  });

  it("botão e resposta ficam ligados (aria-controls → region com aria-labelledby); a resposta já está no HTML", () => {
    render(<FaqSection />);
    const button = screen.getByRole("button", { name: "O Builder mostra o preço na hora?" });
    const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
    expect(panel).not.toBeNull();
    expect(panel?.getAttribute("role")).toBe("region");
    expect(panel?.getAttribute("aria-labelledby")).toBe(button.id);
    expect(panel?.textContent).toMatch(/organizar as informações do seu projeto/);
  });

  it("abre e fecha pelo clique (e várias podem ficar abertas)", () => {
    render(<FaqSection />);
    const first = screen.getByRole("button", { name: FAQ_ITEMS[0].question });
    const second = screen.getByRole("button", { name: FAQ_ITEMS[1].question });
    fireEvent.click(first);
    fireEvent.click(second);
    expect(first.getAttribute("aria-expanded")).toBe("true");
    expect(second.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(first);
    expect(first.getAttribute("aria-expanded")).toBe("false");
  });

  it("é operável por teclado (botão nativo: Enter/Espaço viram clique; nada fora da ordem de Tab)", () => {
    const { container } = render(<FaqSection />);
    const list = container.querySelector("[class*=list]") as HTMLElement;
    const buttons = within(list).getAllByRole("button");
    for (const button of buttons) {
      expect(button.tagName).toBe("BUTTON");
      expect(button.getAttribute("tabindex")).toBeNull();
    }
  });

  it("não promete preço, prazo, garantia nem orçamento automático", () => {
    const { container } = render(<FaqSection />);
    expect(container.textContent).not.toMatch(/R\$|garantia|reembolso|em até|\d+ ?(horas|dias)|orçamento automático|preço na hora\./i);
  });
});
