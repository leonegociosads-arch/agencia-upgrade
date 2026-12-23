import { describe, expect, it } from "vitest";
import { NARRATIVE } from "../data/narrative";
import { questionsByService } from "../data/questionsByService";
import { RECOMMENDATION_RULES } from "../data/recommendations";
import { SERVICE_IDS } from "../data/services";
import type { AnswerValue, BuilderAnswers, Question, ServiceId } from "../types";
import { buildServiceNarrative } from "./buildProjectNarrative";
import { buildServiceSummary } from "./buildServiceSummary";
import { estimateTotalSteps, getNextQuestion } from "./flow";
import { invalidateDependentAnswers } from "./invalidateDependentAnswers";

/**
 * Percorre a árvore REAL de cada serviço, escolhendo cada opção de cada pergunta (na múltipla escolha:
 * cada opção sozinha e todas as não exclusivas juntas). Garante que nenhum caminho termina num beco sem saída.
 */
const optionsOf = (question: Question, answers: BuilderAnswers) =>
  typeof question.options === "function" ? question.options(answers) : question.options;

function choices(question: Question, answers: BuilderAnswers): AnswerValue[] {
  const options = optionsOf(question, answers);
  if (question.type === "single_choice") return options.map((option) => option.id);
  return [...options.map((option) => [option.id]), options.filter((option) => !option.exclusive).map((option) => option.id)];
}

function walk(serviceId: ServiceId): { count: number; maxDepth: number } {
  const seen = new Set<string>();
  let count = 0;
  let maxDepth = 0;
  const visit = (answers: BuilderAnswers, depth: number) => {
    const key = JSON.stringify(answers);
    if (seen.has(key)) return;
    seen.add(key);
    const question = getNextQuestion(serviceId, answers);
    if (!question) {
      count++;
      maxDepth = Math.max(maxDepth, depth);
      const raw = JSON.stringify(buildServiceSummary(serviceId, answers));
      if (/"answer":"[^"]*[a-z]_[a-z]/.test(raw)) throw new Error(`Id cru no resumo: ${raw}`);
      if (buildServiceNarrative(serviceId, answers) === "") throw new Error(`Sem texto: ${key}`);
      if (serviceId !== "design" && estimateTotalSteps(serviceId, answers) !== depth) throw new Error(`Total errado: ${key}`);
      return;
    }
    if (depth > 14) throw new Error(`Caminho sem fim: ${key}`);
    const values = choices(question, answers);
    if (values.length === 0 || optionsOf(question, answers).length < 2) throw new Error(`Pergunta sem opções: ${question.id} ${key}`);
    for (const value of values) visit(invalidateDependentAnswers(serviceId, question.id, { ...answers, [question.id]: value }), depth + 1);
  };
  visit({}, 0);
  return { count, maxDepth };
}

describe("todos os caminhos do Builder terminam", () => {
  it.each([
    ["site", 4],
    ["trafego", 4],
    ["sistemas", 5],
    ["automacao", 5],
  ] as const)("%s: sem pergunta vazia, sem id cru e no máximo %i perguntas", (serviceId, limit) => {
    const { count, maxDepth } = walk(serviceId);
    expect(count).toBeGreaterThan(5);
    expect(maxDepth).toBeLessThanOrEqual(limit);
  });

  it("design: todos os caminhos terminam, inclusive o pacote", () => {
    expect(walk("design").count).toBeGreaterThan(5);
  }, 30_000);
});

describe("ramificações da 2.0", () => {
  const next = (serviceId: ServiceId, answers: BuilderAnswers) => getNextQuestion(serviceId, answers)?.id ?? null;

  it("só pergunta a limitação a quem já usa sistema", () => {
    const base = { sistemas_necessidade: ["pedidos_vendas"] };
    expect(next("sistemas", { ...base, sistemas_controle_atual: "planilhas" })).toBe("sistemas_usuarios");
    expect(next("sistemas", { ...base, sistemas_controle_atual: "ja_uso_sistema" })).toBe("sistemas_limitacao");
    expect(next("sistemas", { ...base, sistemas_controle_atual: "varios_sistemas" })).toBe("sistemas_limitacao");
  });

  it("só pergunta os canais a quem quer automatizar atendimento", () => {
    const base = { automacao_tempo: ["responder_clientes"] };
    expect(next("automacao", { ...base, automacao_alvo: ["atendimento"] })).toBe("automacao_canais");
    expect(next("automacao", { ...base, automacao_alvo: ["dados"] })).toBe("automacao_ferramentas");
  });

  it("recursos do sistema acompanham as respostas anteriores", () => {
    const ids = (answers: BuilderAnswers) => {
      const question = questionsByService.sistemas.find((item) => item.id === "sistemas_recursos")!;
      return optionsOf(question, answers).map((option) => option.id);
    };
    expect(ids({ sistemas_necessidade: ["producao"], sistemas_usuarios: "eu_funcionarios" })).toContain("etapas_producao");
    expect(ids({ sistemas_necessidade: ["financeiro"], sistemas_usuarios: "eu_funcionarios" })).not.toContain("etapas_producao");
    expect(ids({ sistemas_necessidade: ["financeiro"], sistemas_usuarios: "somente_eu" })).not.toContain("permissoes");
  });

  it("quem quer melhorar o site atual não é perguntado se o projeto começa do zero", () => {
    expect(next("site", { site_tipo: "reformulacao" })).toBe("site_reforma");
    expect(next("site", { site_tipo: "reformulacao", site_reforma: ["visual"], site_recursos: ["apresentacao_contato"] })).toBeNull();
  });

  it("'Plataforma / Sistema' não é mais oferecida, mas uma resposta antiga continua completa e legível", () => {
    const tipo = questionsByService.site[0];
    expect(optionsOf(tipo, {}).map((option) => option.id)).not.toContain("sistema_plataforma");
    const antigo = { site_tipo: "sistema_plataforma", site_recursos: ["painel_dashboard"], site_situacao: "criar_do_zero" };
    expect(getNextQuestion("site", antigo)).toBeNull();
    expect(buildServiceSummary("site", antigo)[0].answer).toBe("Plataforma / Sistema");
    expect(invalidateDependentAnswers("site", "site_situacao", antigo)).toEqual(antigo);
  });
});

describe("textos do resumo", () => {
  it("toda opção de toda pergunta tem frase", () => {
    const missing: string[] = [];
    const contexts: BuilderAnswers[] = [
      {},
      ...["site_institucional", "landing_page", "ecommerce", "catalogo_cardapio", "reformulacao", "sistema_plataforma"].map((site_tipo) => ({ site_tipo })),
      { sistemas_necessidade: ["producao", "estoque", "agendamentos"], sistemas_usuarios: "varias_unidades" },
    ];
    for (const serviceId of SERVICE_IDS) {
      for (const question of questionsByService[serviceId]) {
        for (const context of contexts) {
          for (const option of optionsOf(question, context)) {
            const entry = NARRATIVE[question.id];
            if (!entry?.phrases?.[option.id] && !entry?.sentences?.[option.id]) missing.push(`${question.id}:${option.id}`);
          }
        }
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  it("monta uma frase natural", () => {
    expect(
      buildServiceNarrative("sistemas", {
        sistemas_necessidade: ["pedidos_vendas", "producao", "financeiro"],
        sistemas_controle_atual: "planilhas",
        sistemas_usuarios: "eu_funcionarios",
        sistemas_recursos: ["orientacao"],
      }),
    ).toBe(
      "Você quer organizar pedidos e vendas, acompanhar a produção e controlar as finanças. Hoje esse controle é feito em planilhas. O sistema seria usado por você e seus funcionários. Os recursos serão definidos com a nossa ajuda.",
    );
  });
});

describe("regras de recomendação", () => {
  it("apontam para perguntas e opções que existem, sem ids repetidos nem autossugestão", () => {
    expect(new Set(RECOMMENDATION_RULES.map((rule) => rule.id)).size).toBe(RECOMMENDATION_RULES.length);
    for (const rule of RECOMMENDATION_RULES) {
      expect(rule.source).not.toBe(rule.target);
      expect(rule.reason).not.toMatch(/garant|precisa contratar|última chance|você deve/i);
    }
  });

  it("cada regra pode de fato disparar em algum caminho", () => {
    const answersByService: Partial<Record<ServiceId, BuilderAnswers[]>> = {};
    for (const serviceId of SERVICE_IDS) {
      const list: BuilderAnswers[] = [];
      for (const question of questionsByService[serviceId]) {
        for (const context of [{}, { site_tipo: "ecommerce" }, { site_tipo: "landing_page" }] as BuilderAnswers[]) {
          for (const option of optionsOf(question, context)) {
            list.push({ [question.id]: question.type === "multi_choice" ? [option.id] : option.id });
          }
        }
      }
      list.push({ automacao_ferramentas: ["planilhas"], automacao_tempo: ["atualizar_planilhas"] });
      answersByService[serviceId] = list;
    }
    const dead = RECOMMENDATION_RULES.filter((rule) => !answersByService[rule.source]!.some((answers) => rule.applies(answers)));
    expect(dead.map((rule) => rule.id)).toEqual([]);
  });
});

