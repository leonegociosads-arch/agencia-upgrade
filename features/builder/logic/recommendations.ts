import { RECOMMENDATION_RULES, type RecommendationRule } from "../data/recommendations";
import type { MyUpgrade, ServiceId } from "../types";

export interface GetRecommendationsOptions {
  dismissed?: readonly string[];
  /** Dá prioridade às sugestões motivadas por este serviço (o que acabou de ser configurado). */
  from?: ServiceId;
  limit?: number;
}

export function getRecommendationRule(id: string): RecommendationRule | undefined {
  return RECOMMENDATION_RULES.find((rule) => rule.id === id);
}

/**
 * Sugestões para o projeto atual — só sugere, nunca adiciona. Fora da lista: serviço que já está no
 * projeto, serviço recusado antes (por qualquer regra) e uma segunda sugestão do mesmo serviço.
 */
export function getRecommendations(
  confirmed: MyUpgrade,
  { dismissed = [], from, limit = 2 }: GetRecommendationsOptions = {},
): RecommendationRule[] {
  const blocked = new Set<ServiceId>(Object.keys(confirmed) as ServiceId[]);
  for (const id of dismissed) {
    const rule = getRecommendationRule(id);
    if (rule) blocked.add(rule.target);
  }

  const result: RecommendationRule[] = [];
  const ordered = from ? [...RECOMMENDATION_RULES].sort((a, b) => Number(b.source === from) - Number(a.source === from)) : RECOMMENDATION_RULES;
  for (const rule of ordered) {
    if (result.length >= limit) break;
    const source = confirmed[rule.source];
    if (!source || blocked.has(rule.target) || !rule.applies(source.answers)) continue;
    blocked.add(rule.target);
    result.push(rule);
  }
  return result;
}

/** "Aceita" para o lead = clicada E com o serviço ainda no projeto na hora do envio. */
export function getEffectiveAcceptedRecommendations(confirmed: MyUpgrade, accepted: readonly string[]): string[] {
  return [...new Set(accepted)].filter((id) => {
    const rule = getRecommendationRule(id);
    return rule !== undefined && confirmed[rule.target] !== undefined;
  });
}
