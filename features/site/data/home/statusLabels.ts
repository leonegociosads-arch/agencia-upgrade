import { PROJECT_FINALIZING_LABEL } from "@/features/projects/types";
import type { HomeStatus } from "./types";

/** Rótulo visível de cada status (curto, discreto — briefing, Seção 12: nada de "EM BREVE" gigante). */
export const STATUS_LABELS: Readonly<Record<HomeStatus, string>> = {
  live: "Site no ar",
  delivered: "Projeto entregue",
  published: "Publicado",
  finalizing: PROJECT_FINALIZING_LABEL,
  development: "Em desenvolvimento",
  in_use: "Em uso",
  internal: "Em uso interno",
  validating: "Pronto, em validação",
  testing: "Em teste",
  planned: "Planejado",
  implementing: "Tecnologia em implantação",
};

/** Tom visual: o que já funciona (verde), o que está a caminho (neutro) e o que é só plano (tracejado). */
export const STATUS_TONE: Readonly<Record<HomeStatus, "ready" | "progress" | "planned">> = {
  live: "ready",
  delivered: "ready",
  published: "ready",
  in_use: "ready",
  internal: "ready",
  finalizing: "progress",
  development: "progress",
  validating: "progress",
  testing: "progress",
  implementing: "progress",
  planned: "planned",
};
