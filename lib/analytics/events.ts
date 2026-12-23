import { z } from "zod";
import type { ServiceId } from "@/features/builder/types";
import { SERVICE_IDS } from "@/features/builder/data/services";
import { RECOMMENDATION_RULES } from "@/features/builder/data/recommendations";

/**
 * Contrato central de eventos (Fase 17) — `docs/ANALYTICS.md`, Seção "Eventos". Cada evento tem um
 * nome fixo (`snake_case`) e um formato de propriedades próprio; `trackEvent` (`trackEvent.ts`) é
 * genérico sobre este mapa, então `trackEvent("service_selected", { serviceId: "site" })` é
 * type-safe e `trackEvent("service_selected", { foo: 1 })` é um erro de compilação — ver
 * `lib/analytics/events.typecheck.ts` para a prova em tempo de compilação (TESTE 20 do briefing).
 *
 * Deliberadamente PEQUENO (12 eventos do funil, não os ~14 sugeridos no briefing; mais os 8 eventos
 * `home_*` de engajamento da nova Home, 26/11/2026):
 * - `question_answered` continua NÃO implementado; a 2.0 usa `question_viewed`, que basta para medir
 *   abandono por pergunta sem registrar resposta (`docs/ANALYTICS.md`).
 * - `service_started` foi avaliado e considerado semanticamente igual a `service_selected` neste
 *   fluxo (escolher um serviço novo já inicia a configuração imediatamente, sem etapa própria) —
 *   o próprio briefing previu essa possibilidade ("pode ser combinado... evite eventos duplicados").
 *
 * Nenhuma propriedade aqui pode conter dado pessoal (nome, e-mail, telefone, conteúdo de
 * respostas livres) — só IDs e categorias, nunca o texto digitado por alguém.
 */
export interface AnalyticsEventMap {
  page_view: { path: string };
  builder_started: Record<string, never>;
  service_selected: { serviceId: ServiceId };
  service_completed: { serviceId: ServiceId; questionCount: number };
  service_edited: { serviceId: ServiceId };
  service_removed: { serviceId: ServiceId };
  /** Uma pergunta apareceu na tela (Upgrade 2.0): a última vista antes de sair mostra onde a pessoa
   * desistiu. Só ids fixos da configuração, nunca a resposta. */
  question_viewed: { serviceId: ServiceId; questionId: string };
  /** Sugestão aceita ou recusada (`ruleId` de `data/recommendations.ts`). */
  recommendation_accepted: { ruleId: string };
  recommendation_dismissed: { ruleId: string };
  upgrade_reviewed: { serviceCount: number; serviceIds: ServiceId[] };
  contact_started: Record<string, never>;
  lead_submit_attempted: Record<string, never>;
  /** `idempotencyKey` (Fase 13) não é dado pessoal — é um UUID gerado no navegador só para evitar
   * duplicidade de envio; incluído aqui de propósito porque é a mesma chave já gravada em
   * `upgrade_leads.idempotency_key`, permitindo associar esta sessão anônima ao projeto convertido
   * por um JOIN, sem precisar devolver o `id` do lead para o cliente (`docs/ANALYTICS.md`, Seção
   * "Conversão"). Deliberadamente SEM `lead_score_tier`: o score é um dado comercial interno que
   * nunca deve chegar ao navegador (Fase 15) — expor esse valor aqui, mesmo só para analytics,
   * quebraria essa fronteira já estabelecida. */
  lead_submitted: { serviceCount: number; idempotencyKey: string };
  /** Nunca a mensagem crua do erro (poderia variar/vazar detalhe técnico) — só uma categoria fixa. */
  lead_submit_failed: { errorCategory: "validation" | "persistence" | "unknown" };
  /** Preparado, sem nenhum ponto de disparo ainda: o site público não tem um botão de WhatsApp
   * hoje, e o botão que já existe (Fase 16, `features/admin/logic/buildWhatsAppLink.ts`) é uma
   * ação do administrador, não do visitante — disparar este mesmo evento por lá misturaria o funil
   * público com uma ação interna (o próprio briefing pede para não misturar). */
  whatsapp_clicked: Record<string, never>;
  /*
   * Eventos da Home (nova Home, 26/11/2026 — `docs/ANALYTICS-EVENTS.md`). Regra: UM clique = UM
   * evento (nunca dois nomes para o mesmo clique). Propriedades só com ids fixos de seção/CTA; nada de
   * dado pessoal nem texto digitado.
   */
  /** CTAs do Hero: "Começar meu projeto" (Builder) e "Explorar projetos" (portfólio). */
  home_hero_cta_click: { cta: HomeHeroCta };
  /** Card de "O que você quer tirar do papel?" (o caminho escolhido, não um serviço do Builder). */
  home_service_select: { path: HomeServicePath };
  /** CTA de um case (ou o link geral "Ver todos os projetos"). */
  home_portfolio_click: { project: HomePortfolioTarget };
  /** CTA "Conhecer o …" de uma plataforma própria. */
  home_platform_click: { platform: HomePlatformId };
  /** A seção do Security Control apareceu na tela (no máximo uma vez por carregamento da Home). */
  home_security_view: Record<string, never>;
  /** Entradas no Builder que não têm evento próprio: CTA do cabeçalho (na Home) e CTA do processo. */
  home_builder_start: { source: HomeBuilderSource };
  /** "Fale com a Upgrade" do CTA final quando o canal configurado é o WhatsApp. */
  home_whatsapp_click: Record<string, never>;
  /** CTA final: "Montar meu Upgrade" ou o contato direto por um canal que não é o WhatsApp. */
  home_final_cta_click: { cta: HomeFinalCta };
}

export const HOME_HERO_CTAS = ["start_project", "explore_projects", "explore_solutions"] as const;
export type HomeHeroCta = (typeof HOME_HERO_CTAS)[number];
export const HOME_SERVICE_PATHS = ["site", "trafego", "design", "sistemas", "automacao"] as const;
export type HomeServicePath = (typeof HOME_SERVICE_PATHS)[number];
export const HOME_PORTFOLIO_TARGETS = ["sm-design", "kai-hikari", "mzr-grafix", "all"] as const;
export type HomePortfolioTarget = (typeof HOME_PORTFOLIO_TARGETS)[number];
export const HOME_PLATFORM_IDS = ["upgrade-negocios", "prospekta"] as const;
export type HomePlatformId = (typeof HOME_PLATFORM_IDS)[number];
export const HOME_BUILDER_SOURCES = ["header", "process", "systems", "automation", "invite"] as const;
export type HomeBuilderSource = (typeof HOME_BUILDER_SOURCES)[number];
export const HOME_FINAL_CTAS = ["builder", "contact"] as const;
export type HomeFinalCta = (typeof HOME_FINAL_CTAS)[number];

export type AnalyticsEventName = keyof AnalyticsEventMap;

export type AnalyticsEventCategory = "engagement" | "funnel" | "conversion" | "internal";

export const EVENT_CATEGORIES: Record<AnalyticsEventName, AnalyticsEventCategory> = {
  page_view: "engagement",
  builder_started: "funnel",
  service_selected: "funnel",
  service_completed: "funnel",
  service_edited: "funnel",
  service_removed: "funnel",
  question_viewed: "funnel",
  recommendation_accepted: "funnel",
  recommendation_dismissed: "funnel",
  upgrade_reviewed: "funnel",
  contact_started: "funnel",
  lead_submit_attempted: "conversion",
  lead_submitted: "conversion",
  lead_submit_failed: "conversion",
  whatsapp_clicked: "internal",
  home_hero_cta_click: "engagement",
  home_service_select: "engagement",
  home_portfolio_click: "engagement",
  home_platform_click: "engagement",
  home_security_view: "engagement",
  home_builder_start: "engagement",
  home_whatsapp_click: "engagement",
  home_final_cta_click: "engagement",
};

const serviceIdSchema = z.enum(SERVICE_IDS);
const ruleIdSchema = z.string().refine((id) => RECOMMENDATION_RULES.some((rule) => rule.id === id));
const emptyPropertiesSchema = z.strictObject({});

/**
 * Validação server-side (Fase 17: "Server-side validation... eventos inválidos devem ser
 * impossíveis ou detectáveis"). `.strictObject` rejeita qualquer chave a mais — nunca aceita
 * silenciosamente um campo extra que um cliente malicioso tentasse anexar (ex.: `email`).
 */
export const EVENT_PROPERTIES_SCHEMAS = {
  page_view: z.strictObject({ path: z.string().min(1).max(200) }),
  builder_started: emptyPropertiesSchema,
  service_selected: z.strictObject({ serviceId: serviceIdSchema }),
  service_completed: z.strictObject({ serviceId: serviceIdSchema, questionCount: z.number().int().min(0).max(50) }),
  service_edited: z.strictObject({ serviceId: serviceIdSchema }),
  service_removed: z.strictObject({ serviceId: serviceIdSchema }),
  question_viewed: z.strictObject({ serviceId: serviceIdSchema, questionId: z.string().regex(/^[a-z_]{1,60}$/) }),
  recommendation_accepted: z.strictObject({ ruleId: ruleIdSchema }),
  recommendation_dismissed: z.strictObject({ ruleId: ruleIdSchema }),
  upgrade_reviewed: z.strictObject({
    serviceCount: z.number().int().min(0).max(10),
    serviceIds: z.array(serviceIdSchema).max(10),
  }),
  contact_started: emptyPropertiesSchema,
  lead_submit_attempted: emptyPropertiesSchema,
  lead_submitted: z.strictObject({
    serviceCount: z.number().int().min(0).max(10),
    idempotencyKey: z.string().min(1).max(100),
  }),
  lead_submit_failed: z.strictObject({ errorCategory: z.enum(["validation", "persistence", "unknown"]) }),
  whatsapp_clicked: emptyPropertiesSchema,
  home_hero_cta_click: z.strictObject({ cta: z.enum(HOME_HERO_CTAS) }),
  home_service_select: z.strictObject({ path: z.enum(HOME_SERVICE_PATHS) }),
  home_portfolio_click: z.strictObject({ project: z.enum(HOME_PORTFOLIO_TARGETS) }),
  home_platform_click: z.strictObject({ platform: z.enum(HOME_PLATFORM_IDS) }),
  home_security_view: emptyPropertiesSchema,
  home_builder_start: z.strictObject({ source: z.enum(HOME_BUILDER_SOURCES) }),
  home_whatsapp_click: emptyPropertiesSchema,
  home_final_cta_click: z.strictObject({ cta: z.enum(HOME_FINAL_CTAS) }),
} satisfies { [K in AnalyticsEventName]: z.ZodType<AnalyticsEventMap[K]> };

export const ANALYTICS_EVENT_NAMES = Object.keys(EVENT_PROPERTIES_SCHEMAS) as AnalyticsEventName[];

export function isKnownEventName(value: string): value is AnalyticsEventName {
  return (ANALYTICS_EVENT_NAMES as string[]).includes(value);
}
