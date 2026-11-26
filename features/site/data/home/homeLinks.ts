import type { ServiceId } from "@/features/builder/types";
import { SERVICE_PRESELECTION_PARAM } from "@/features/builder/logic/servicePreselection";

/**
 * Destinos da Home numa fonte só (nova Home, 26/11/2026). Regra do briefing: nenhum link quebrado
 * e nenhuma rota inventada. Só existem três tipos de destino:
 * - rotas reais (`/builder`, `/projetos`, `/privacidade`);
 * - âncoras de seções que EXISTEM na Home (`HOME_SECTION_IDS`, cada id é aplicado por uma seção);
 * - o Builder com um serviço pré-selecionado (`/builder?servico=…`, só os 3 serviços reais).
 *
 * Landing pages futuras (sites, e-commerce, sistemas, tráfego, design, Upgrade Negócios, Prospekta,
 * cases individuais) ainda NÃO existem: quando existirem, basta trocar o destino aqui (ou o `href`
 * do item nos dados da seção) — nenhum componente muda. `homeLinks.test.ts` confere todos os destinos.
 */

export const BUILDER_PATH = "/builder";
export const PROJECTS_PATH = "/projetos";
export const PRIVACY_PATH = "/privacidade";

/** Ids das seções da Home (âncoras). `como-funciona` mantém o endereço antigo funcionando. */
export const HOME_SECTION_IDS = {
  services: "servicos",
  projects: "projetos",
  about: "sobre",
  security: "seguranca",
  solutions: "solucoes",
  process: "como-funciona",
  faq: "perguntas",
  contact: "contato",
} as const;

export type HomeSectionKey = keyof typeof HOME_SECTION_IDS;

/** `/#secao` — funciona da própria Home e de qualquer outra página (header e rodapé são compartilhados). */
export function homeAnchor(section: HomeSectionKey): string {
  return `/#${HOME_SECTION_IDS[section]}`;
}

/** Builder, opcionalmente já aberto num serviço (`features/builder/logic/servicePreselection.ts`). */
export function builderHref(serviceId?: ServiceId): string {
  return serviceId ? `${BUILDER_PATH}?${SERVICE_PRESELECTION_PARAM}=${serviceId}` : BUILDER_PATH;
}

/** Trecho de um case em `/projetos` (o `id` da seção é o `slug` do case). */
export function projectCaseHref(slug: string): string {
  return `${PROJECTS_PATH}#${slug}`;
}

export interface NavItem {
  label: string;
  href: string;
}

/** Navegação principal (cabeçalho). Sem "Sobre" como página: ainda não existe; aponta para a seção. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "Serviços", href: homeAnchor("services") },
  { label: "Projetos", href: PROJECTS_PATH },
  { label: "Soluções", href: homeAnchor("solutions") },
  { label: "Sobre", href: homeAnchor("about") },
  { label: "Contato", href: homeAnchor("contact") },
];

/** Texto do CTA principal do cabeçalho e do CTA final (briefing, Seções 00 e 09). */
export const MAIN_CTA_LABEL = "Montar meu Upgrade";
