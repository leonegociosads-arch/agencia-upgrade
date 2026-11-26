"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { getScrollTrigger } from "@/features/design-system/motion/scrollTrigger";
import { useReducedMotion } from "@/features/design-system/motion/useReducedMotion";
import { DISTANCE, DURATION, EASE, STAGGER } from "@/features/design-system/motion/motionConfig";

export interface GroupRevealOptions {
  /** Cada elemento que casa com este seletor ganha o PRÓPRIO gatilho (ex.: uma linha de case). */
  groupSelector: string;
  /** Peça principal do grupo (a mídia): entra com escala, um pouco antes do texto. */
  mediaSelector?: string;
  /** Itens de texto do grupo, revelados em sequência. */
  itemSelectors: string[];
  /** Deslocamento da mídia (px). Padrão: 2× o deslocamento de texto. */
  mediaDistance?: number;
}

/**
 * Revelação por GRUPO (nova Home, 26/11/2026) — variação do `useRevealScrollMotion` para seções com
 * vários blocos grandes em sequência (cases do portfólio, painéis das plataformas): cada bloco revela
 * quando ELE chega na tela, não todos de uma vez quando a seção começa.
 *
 * Ponto de extensão da direção de arte futura: para um ScrollTrigger mais avançado (pin, scrub,
 * transições de imagem), é este hook que muda — os componentes só expõem as classes.
 *
 * Regras: só transform/opacity; uma timeline por grupo, sem `scrub`, sem `pin` (nunca prende a
 * rolagem); `gsap.context` + `revert()` limpam tudo ao desmontar; reduced motion = nada anima.
 */
export function useGroupRevealScrollMotion(
  sectionRef: RefObject<HTMLElement | null>,
  { groupSelector, mediaSelector, itemSelectors, mediaDistance = DISTANCE.reveal * 2 }: GroupRevealOptions,
) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ScrollTrigger = getScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(groupSelector, section).forEach((group) => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: group, start: "top 80%", toggleActions: "play none none none" },
          defaults: { duration: DURATION.scene, ease: EASE.emphasized },
        });
        if (mediaSelector) {
          const media = group.querySelectorAll(mediaSelector);
          if (media.length > 0) {
            timeline.fromTo(media, { opacity: 0, y: mediaDistance, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: DURATION.scene * 1.6 }, 0);
          }
        }
        itemSelectors.forEach((selector, index) => {
          const items = group.querySelectorAll(selector);
          if (items.length === 0) return;
          timeline.fromTo(
            items,
            { opacity: 0, y: DISTANCE.reveal },
            { opacity: 1, y: 0, stagger: STAGGER.xs },
            index === 0 ? STAGGER.md : `<+${STAGGER.sm}`,
          );
        });
      });
    }, section);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `itemSelectors` é um array literal recriado a cada render; o conteúdo (classes de CSS module) nunca muda em tempo de execução (mesmo caso de `useRevealScrollMotion`).
  }, [sectionRef, reducedMotion, groupSelector, mediaSelector, mediaDistance]);
}
