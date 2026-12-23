import { describe, expect, it } from "vitest";
import { builderReducer, initialBuilderState } from "../state/builderReducer";
import type { BuilderAnswers, MyUpgrade, ServiceId } from "../types";
import { buildProjectSnapshot } from "./buildProjectSnapshot";
import { getRecommendations } from "./recommendations";
import { toggleMultiOption } from "./toggleMultiOption";

function project(services: Partial<Record<ServiceId, BuilderAnswers>>): MyUpgrade {
  return Object.fromEntries(
    Object.entries(services).map(([serviceId, answers]) => [serviceId, { serviceId, answers, status: "complete", createdAt: "", updatedAt: "" }]),
  ) as MyUpgrade;
}

const loja = { site_tipo: "ecommerce", site_recursos: ["controle_pedidos_producao"] };

describe("getRecommendations", () => {
  it("loja com controle de pedidos sugere Sistemas, com o motivo", () => {
    const [first] = getRecommendations(project({ site: loja }));
    expect(first.target).toBe("sistemas");
    expect(first.reason).toMatch(/pedidos/);
  });

  it("nunca sugere um serviço que já está no projeto", () => {
    const targets = getRecommendations(project({ site: loja, sistemas: { sistemas_controle_atual: "planilhas" } }), { limit: 9 }).map((rule) => rule.target);
    expect(targets).not.toContain("sistemas");
    expect(targets).not.toContain("site");
  });

  it("serviço recusado não volta, nem por outra regra", () => {
    const confirmed = project({ sistemas: { sistemas_controle_atual: "planilhas", sistemas_necessidade: ["agendamentos"] } });
    expect(getRecommendations(confirmed)[0].target).toBe("automacao");
    expect(getRecommendations(confirmed, { dismissed: ["sistemas_manual_automacao"] })).toEqual([]);
  });

  it("projeto vazio ou completo não recebe sugestão", () => {
    expect(getRecommendations({})).toEqual([]);
    expect(getRecommendations(project({ site: loja, trafego: {}, design: {}, sistemas: {}, automacao: {} }))).toEqual([]);
  });
});

describe("aceitar e recusar", () => {
  const base = { ...initialBuilderState, step: "service_complete" as const, confirmedServices: project({ site: loja }) };

  it("aceitar abre as perguntas do serviço, sem adicionar nada ao projeto", () => {
    const state = builderReducer(base, { type: "ACCEPT_RECOMMENDATION", ruleId: "site_operacao_sistemas" });
    expect(state).toMatchObject({ step: "configuring", activeService: "sistemas", serviceDraft: {} });
    expect(Object.keys(state.confirmedServices)).toEqual(["site"]);
    expect(state.acceptedRecommendations).toEqual(["site_operacao_sistemas"]);
  });

  it("id desconhecido ou serviço já no projeto não muda nada", () => {
    expect(builderReducer(base, { type: "ACCEPT_RECOMMENDATION", ruleId: "nao_existe" })).toBe(base);
    const withBoth = { ...base, confirmedServices: project({ site: loja, sistemas: {} }) };
    expect(builderReducer(withBoth, { type: "ACCEPT_RECOMMENDATION", ruleId: "site_operacao_sistemas" })).toBe(withBoth);
  });

  it("no lead, só conta como aceita se o serviço continuar no projeto", () => {
    const accepted = ["site_operacao_sistemas"];
    expect(buildProjectSnapshot(project({ site: loja }), accepted)).not.toHaveProperty("acceptedRecommendations");
    expect(buildProjectSnapshot(project({ site: loja, sistemas: {} }), accepted)).toMatchObject({ flowVersion: 2, acceptedRecommendations: accepted });
  });
});

describe("toggleMultiOption", () => {
  const options = [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "x", label: "Orientação", exclusive: true }];
  it("a exclusiva limpa as outras, e as outras limpam a exclusiva", () => {
    expect(toggleMultiOption(options, ["a", "b"], "x")).toEqual(["x"]);
    expect(toggleMultiOption(options, ["x"], "a")).toEqual(["a"]);
    expect(toggleMultiOption(options, ["a"], "b")).toEqual(["a", "b"]);
    expect(toggleMultiOption(options, ["a", "b"], "a")).toEqual(["b"]);
  });
});
