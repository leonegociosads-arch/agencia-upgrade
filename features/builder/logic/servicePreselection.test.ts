import { describe, expect, it } from "vitest";
import { initialBuilderState } from "../state/builderReducer";
import type { BuilderState } from "../types";
import { parseServicePreselection, resolveServicePreselection, withoutServicePreselectionParam } from "./servicePreselection";

const confirmedSite: BuilderState["confirmedServices"] = {
  site: {
    serviceId: "site",
    answers: { site_tipo: "landing_page" },
    status: "complete",
    createdAt: "2026-11-26T00:00:00.000Z",
    updatedAt: "2026-11-26T00:00:00.000Z",
  },
};

describe("parseServicePreselection", () => {
  it("aceita só os 5 serviços reais (sem diferenciar maiúsculas e espaços)", () => {
    expect(parseServicePreselection("site")).toBe("site");
    expect(parseServicePreselection(" Trafego ")).toBe("trafego");
    expect(parseServicePreselection("design")).toBe("design");
    expect(parseServicePreselection("sistemas")).toBe("sistemas");
    expect(parseServicePreselection("automacao")).toBe("automacao");
  });

  it("ignora valores desconhecidos, vazios ou ausentes", () => {
    expect(parseServicePreselection("video")).toBeNull();
    expect(parseServicePreselection("<script>")).toBeNull();
    expect(parseServicePreselection("")).toBeNull();
    expect(parseServicePreselection(null)).toBeNull();
    expect(parseServicePreselection(undefined)).toBeNull();
  });
});

describe("resolveServicePreselection", () => {
  it("inicia o serviço pedido numa sessão nova", () => {
    expect(resolveServicePreselection("trafego", initialBuilderState)).toBe("trafego");
  });

  it("não faz nada sem pedido", () => {
    expect(resolveServicePreselection(null, initialBuilderState)).toBeNull();
  });

  it("nunca duplica um serviço que já está no Meu Upgrade", () => {
    expect(resolveServicePreselection("site", { ...initialBuilderState, confirmedServices: confirmedSite })).toBeNull();
  });

  it("começa outro serviço sem apagar o que já foi confirmado (a decisão não mexe em confirmedServices)", () => {
    const state = { ...initialBuilderState, confirmedServices: confirmedSite };
    expect(resolveServicePreselection("design", state)).toBe("design");
    expect(state.confirmedServices).toBe(confirmedSite);
  });

  it("não interrompe um rascunho, uma edição, o resumo ou o formulário", () => {
    expect(resolveServicePreselection("design", { ...initialBuilderState, step: "configuring", activeService: "site" })).toBeNull();
    expect(resolveServicePreselection("design", { ...initialBuilderState, editingService: "site" })).toBeNull();
    expect(resolveServicePreselection("design", { ...initialBuilderState, step: "reviewing", confirmedServices: confirmedSite })).toBeNull();
    expect(resolveServicePreselection("design", { ...initialBuilderState, step: "contact", confirmedServices: confirmedSite })).toBeNull();
  });
});

describe("withoutServicePreselectionParam", () => {
  it("remove só o parâmetro de pré-seleção, preservando UTM e hash", () => {
    expect(withoutServicePreselectionParam("/builder", "?servico=site&utm_source=ig", "#x")).toBe("/builder?utm_source=ig#x");
    expect(withoutServicePreselectionParam("/builder", "?servico=site")).toBe("/builder");
  });

  it("devolve null quando não há nada para remover", () => {
    expect(withoutServicePreselectionParam("/builder", "?utm_source=ig")).toBeNull();
    expect(withoutServicePreselectionParam("/builder", "")).toBeNull();
  });
});
