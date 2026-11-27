/**
 * Configuração específica de scroll storytelling (Fase ScrollTrigger e Storytelling —
 * `docs/SCROLL-STORYTELLING.md`). Reaproveita `DURATION`/`EASE`/`STAGGER`/`DISTANCE` de
 * `motionConfig.ts` (a base de motion do projeto, Fase GSAP e Transições) — aqui só o que é
 * específico de scroll: breakpoint do `gsap.matchMedia()` (Seção 28 do briefing) e o fator de
 * suavização do scrub (Seção 9: "scrub suave").
 */

/**
 * Fator de scrub — nunca `true` (resposta rígida e instantânea ao pixel do scroll). Um número
 * introduz suavização: o GSAP persegue a posição alvo com esse tempo de atraso (em segundos), o
 * que evita a sensação "presa à roda do mouse" que o briefing pede para evitar (Seção 9).
 */
export const SCRUB = {
  /** Movimentos de acompanhamento simples (parallax, fade de saída do Hero). */
  smooth: 0.6,
} as const;
