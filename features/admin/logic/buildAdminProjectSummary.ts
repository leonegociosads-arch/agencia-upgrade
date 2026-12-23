import { SERVICES } from "@/features/builder/data/services";
import { RECOMMENDATION_RULES } from "@/features/builder/data/recommendations";
import { buildServiceSummary } from "@/features/builder/logic/buildServiceSummary";
import type { ProjectSnapshot, ServiceReviewSummary } from "@/features/builder/types";

/**
 * Resumo legível de um `ProjectSnapshot` para o detalhe do admin (Fase 16) — "reutilizar lógica de
 * display labels criada anteriormente", não reescrever. Reaproveita `buildServiceSummary`
 * (Etapa 9) diretamente, a mesma função pura que já monta o Resumo do Projeto público
 * (`features/builder/logic/buildProjectSummary.ts`) — só não usa `buildProjectSummary` porque
 * aquela função espera `MyUpgrade` (um record com `UpgradeItem`, que inclui `status`/timestamps
 * que um `ProjectSnapshot` não tem), enquanto aqui a entrada já é o `ProjectSnapshot` gravado no
 * banco (um array de `{serviceId, answers}`). O resultado é o mesmo tipo (`ServiceReviewSummary[]`).
 *
 * Reutilizar uma função pura de `features/builder/logic` a partir de `features/admin` é uma
 * exceção deliberada e estreita à regra da Fase 6 ("nunca admin → builder", pensada para
 * componentes/estado) — ver `docs/DECISIONS.md`, Fase 16.
 */
export function buildAdminProjectSummary(project: ProjectSnapshot): ServiceReviewSummary[] {
  return project.services.map((service) => ({
    serviceId: service.serviceId,
    // Serviço que esta versão do site não conhece (lead gravado por outra versão): mostra o id em vez de
    // derrubar a página inteira.
    title: SERVICES[service.serviceId]?.name ?? service.serviceId,
    items: SERVICES[service.serviceId] ? buildServiceSummary(service.serviceId, service.answers) : [],
  }));
}

export interface AcceptedRecommendationSummary {
  id: string;
  /** Serviço que entrou no projeto por causa da sugestão. */
  title: string;
  /** O motivo que a pessoa leu ao aceitar. `null` = regra que esta versão do site não conhece mais. */
  reason: string | null;
}

/** Sugestões do Builder que a pessoa aceitou, em texto legível para o detalhe do lead. */
export function buildAcceptedRecommendations(project: ProjectSnapshot): AcceptedRecommendationSummary[] {
  return (project.acceptedRecommendations ?? []).map((id) => {
    const rule = RECOMMENDATION_RULES.find((candidate) => candidate.id === id);
    return { id, title: rule ? SERVICES[rule.target].name : id, reason: rule?.reason ?? null };
  });
}

/** Lead sem `flowVersion` foi enviado antes da Upgrade 2.0 (fluxo 1, com três serviços). */
export function describeFlowVersion(project: ProjectSnapshot): string {
  return project.flowVersion === undefined ? "1 (antes da Upgrade 2.0)" : String(project.flowVersion);
}
