"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { getScrollTrigger } from "@/features/design-system/motion/scrollTrigger";
import { useReducedMotion } from "@/features/design-system/motion/useReducedMotion";
import { DISTANCE, DURATION, EASE, STAGGER } from "@/features/design-system/motion/motionConfig";
import { SCRUB } from "@/features/design-system/motion/scrollMotionConfig";

interface ProcessMotionSelectors {
  /** Trilho onde a linha de progresso corre (o gatilho do scrub). */
  track: string;
  /** A linha que enche (escala 0 → 1). */
  fill: string;
  /** As etapas, reveladas em sequência. */
  steps: string;
}

/**
 * "Da primeira conversa ao seu projeto no ar." (nova Home, 26/11/2026): a linha que liga as 5 etapas
 * enche conforme a rolagem (scrub suave, só `transform: scale`) e as etapas entram em sequência.
 * Horizontal no computador (scaleX), vertical no celular (scaleY) — a direção vem da CSS
 * (`transform-origin`), o hook anima as duas escalas pelo mesmo eixo lógico.
 *
 * Sem pin: a rolagem nunca para. Limpeza por `gsap.context().revert()`. Reduced motion: a linha
 * aparece cheia e as etapas, paradas.
 */
export function useProcessScrollMotion(sectionRef: RefObject<HTMLElement | null>, selectors: ProcessMotionSelectors) {
  const reducedMotion = useReducedMotion();
  const { track, fill, steps } = selectors;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ScrollTrigger = getScrollTrigger();
    const ctx = gsap.context(() => {
      const trackEl = section.querySelector(track);
      const fillEl = section.querySelector(fill);
      if (trackEl && fillEl) {
        gsap.fromTo(
          fillEl,
          { "--process-progress": 0 },
          {
            "--process-progress": 1,
            ease: "none",
            scrollTrigger: { trigger: trackEl, start: "top 75%", end: "bottom 45%", scrub: SCRUB.smooth },
          },
        );
      }
      gsap.fromTo(
        gsap.utils.toArray<Element>(steps, section),
        { opacity: 0, y: DISTANCE.reveal },
        {
          opacity: 1,
          y: 0,
          duration: DURATION.scene,
          ease: EASE.emphasized,
          stagger: STAGGER.md,
          scrollTrigger: { trigger: trackEl ?? section, start: "top 80%", toggleActions: "play none none none" },
        },
      );
    }, section);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [sectionRef, reducedMotion, track, fill, steps]);
}
