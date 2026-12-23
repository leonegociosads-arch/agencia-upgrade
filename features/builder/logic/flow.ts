import { estimateSiteTotalSteps, getNextSiteQuestion } from "../data/site";
import { estimateTrafegoTotalSteps, getNextTrafegoQuestion } from "../data/trafego";
import { estimateDesignTotalSteps, getNextDesignQuestion } from "../data/design";
import { AUTOMACAO_QUESTIONS } from "../data/automacao";
import { SISTEMAS_QUESTIONS } from "../data/sistemas";
import { countVisible, getNextUnanswered } from "./linearFlow";
import type { BuilderAnswers, Question, ServiceId } from "../types";

/** Um serviço novo sem `case` vira erro de compilação (antes, parecia um serviço "sem perguntas"). */
function assertNever(serviceId: never): never {
  throw new Error(`Serviço sem fluxo configurado: ${String(serviceId)}`);
}

/** Ponto único de despacho: qual pergunta mostrar a seguir, dado o estado atual do serviço. */
export function getNextQuestion(serviceId: ServiceId, answers: BuilderAnswers): Question | null {
  switch (serviceId) {
    case "site":
      return getNextSiteQuestion(answers);
    case "trafego":
      return getNextTrafegoQuestion(answers);
    case "design":
      return getNextDesignQuestion(answers);
    case "sistemas":
      return getNextUnanswered(SISTEMAS_QUESTIONS, answers);
    case "automacao":
      return getNextUnanswered(AUTOMACAO_QUESTIONS, answers);
    default:
      return assertNever(serviceId);
  }
}

export function estimateTotalSteps(serviceId: ServiceId, answers: BuilderAnswers): number {
  switch (serviceId) {
    case "site":
      return estimateSiteTotalSteps(answers);
    case "trafego":
      return estimateTrafegoTotalSteps();
    case "design":
      return estimateDesignTotalSteps(answers);
    case "sistemas":
      return countVisible(SISTEMAS_QUESTIONS, answers);
    case "automacao":
      return countVisible(AUTOMACAO_QUESTIONS, answers);
    default:
      return assertNever(serviceId);
  }
}

export function isServiceComplete(serviceId: ServiceId, answers: BuilderAnswers): boolean {
  return Object.keys(answers).length > 0 && getNextQuestion(serviceId, answers) === null;
}
