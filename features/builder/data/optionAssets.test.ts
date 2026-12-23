import { describe, expect, it } from "vitest";
import { questionsByService } from "./questionsByService";
import { getNextQuestion } from "../logic/flow";
import { ALL_OPTION_ASSET_KEYS, getOptionAsset, getOptionAssetKey } from "./optionAssets";
import type { BuilderAnswers, Question, ServiceId } from "../types";

/**
 * Contextos que fazem uma pergunta de opções DINÂMICAS resolver cada um dos seus ramos.
 * `site_tipo` só mostra "Plataforma / Sistema" quando ela já é a resposta guardada (fluxo 1).
 */
const BRANCH_CONTEXTS: Record<string, BuilderAnswers[]> = {
  site_tipo: [{ site_tipo: "sistema_plataforma" }],
  site_recursos: [
    { site_tipo: "landing_page" },
    { site_tipo: "site_institucional" },
    { site_tipo: "ecommerce" },
    { site_tipo: "sistema_plataforma" },
  ],
};

/** Toda pergunta realmente alcançável, com o contexto necessário para resolver suas opções. */
function allReachableQuestions(): { question: Question; answers: BuilderAnswers }[] {
  const result: { question: Question; answers: BuilderAnswers }[] = [];

  for (const service of Object.keys(questionsByService) as ServiceId[]) {
    for (const question of questionsByService[service]) {
      const contexts = BRANCH_CONTEXTS[question.id] ?? [{}];
      for (const answers of contexts) result.push({ question, answers });
    }
  }

  // "Montar um pacote" reaproveita o id `design_servico` como múltipla escolha e por isso não
  // aparece na lista declarativa — só o dispatcher a devolve.
  const combo = getNextQuestion("design", { design_servico: "quero_combinar_servicos" });
  expect(combo).not.toBeNull();
  result.push({ question: combo as Question, answers: {} });

  return result;
}

function resolveOptions(question: Question, answers: BuilderAnswers) {
  return typeof question.options === "function" ? question.options(answers) : question.options;
}

/**
 * Fluxo 2.0: os cards de opção são desenhados em código e nenhuma destas artes é exibida. O mapa fica no
 * repositório (versão anterior recuperável) e continua coerente: cobre as opções que já existiam no fluxo 1.
 */
const SEM_ARTE_ANTIGA =
  /^(sistemas_|automacao_|site_estrutura|site_reforma)|:(catalogo_cardapio|reformulacao|controle_pedidos_producao)$/;

describe("optionAssets — arte de cada opção do fluxo 1", () => {
  it("toda opção que já existia no fluxo 1 tem um asset correspondente", () => {
    const faltando: string[] = [];

    for (const { question, answers } of allReachableQuestions()) {
      for (const option of resolveOptions(question, answers)) {
        if (!getOptionAsset(question, option.id) && !SEM_ARTE_ANTIGA.test(`${question.id}:${option.id}`)) {
          faltando.push(`${question.id} (${question.type}) -> ${option.id}`);
        }
      }
    }

    expect(faltando).toEqual([]);
  });

  it("não existe asset órfão (todo arquivo mapeado pertence a uma opção real)", () => {
    const usadas = new Set<string>();
    for (const { question, answers } of allReachableQuestions()) {
      for (const option of resolveOptions(question, answers)) {
        usadas.add(getOptionAssetKey(question, option.id));
      }
    }

    const orfaos = ALL_OPTION_ASSET_KEYS.filter((key) => !usadas.has(key));
    expect(orfaos).toEqual([]);
  });

  it("só as opções de múltipla escolha têm caixa de seleção desenhada na arte", () => {
    const divergentes: string[] = [];

    for (const { question, answers } of allReachableQuestions()) {
      for (const option of resolveOptions(question, answers)) {
        const asset = getOptionAsset(question, option.id);
        if (!asset) continue;
        const deveriaTerCaixa = question.type === "multi_choice";
        if (Boolean(asset.checkbox) !== deveriaTerCaixa) {
          divergentes.push(`${question.id} (${question.type}) -> ${option.id}`);
        }
      }
    }

    expect(divergentes).toEqual([]);
  });

  it("toda arte aponta para /assets/builder e declara dimensões (evita layout shift)", () => {
    for (const { question, answers } of allReachableQuestions()) {
      for (const option of resolveOptions(question, answers)) {
        const asset = getOptionAsset(question, option.id);
        if (!asset) continue;
        expect(asset.src.startsWith("/assets/builder/")).toBe(true);
        expect(asset.width).toBeGreaterThan(0);
        expect(asset.height).toBeGreaterThan(0);
      }
    }
  });
});
