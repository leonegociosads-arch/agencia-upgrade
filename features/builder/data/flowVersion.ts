/**
 * Versão da árvore de perguntas, gravada em cada lead (`project.flowVersion`).
 * - 1 (ou ausente): 3 serviços, "Plataforma / Sistema" dentro de Site;
 * - 2 (Upgrade 2.0, 23/12/2026): 5 serviços, estrutura do site, recomendações.
 *
 * Suba quando uma pergunta mudar de sentido ou uma opção for retirada. Regra: id publicado nunca é
 * reaproveitado com outro significado (`docs/UPGRADE-2.0.md`, Seção 5).
 */
export const BUILDER_FLOW_VERSION = 2;
