"use client";

import { useEffect, type RefObject } from "react";
import { getScrollTrigger } from "@/features/design-system/motion/scrollTrigger";
import { heroScrollProgress } from "../hero-core/state/heroScrollProgress";

/**
 * Rolagem da Hero (revisado para a UPGRADE CORE, 26/11/2026).
 *
 * Antes este hook esmaecia/deslocava o bloco de texto e escalava o grafismo conforme a Hero saía da
 * tela. Com a nova composição (palco na 1ª tela, texto ABAIXO dele), esse efeito brigaria com a
 * leitura: o texto seria esmaecido justamente quando entra na tela. Por isso nada visual é animado
 * aqui — e não há pin (a experiência nunca prende a rolagem).
 *
 * O que fica é o ponto de extensão PREPARADO (direção de arte: "preparar, não implementar"): um
 * ScrollTrigger sem animação que publica o progresso de rolagem da seção em
 * `heroScrollProgress.value`. Uma coreografia futura ligada à rolagem lê esse valor sem tocar no
 * motor nem no layout. A entrada do texto continua 100% CSS (o H1 é renderizado no SSR).
 */
export function useHeroScrollMotion(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ScrollTrigger = getScrollTrigger();
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => {
        heroScrollProgress.value = self.progress;
      },
    });
    return () => trigger.kill();
  }, [sectionRef]);
}
