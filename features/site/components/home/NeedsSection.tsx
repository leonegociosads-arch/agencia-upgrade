"use client";

import { useRef } from "react";
import Link from "next/link";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import ServiceIcon from "@/features/design-system/components/ServiceIcon";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { NEEDS_CONTENT, SERVICE_PATHS } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./NeedsSection.module.css";

/**
 * GUARDADA (Home anterior à 2.0): fora da página, substituída por `SolutionsSection`.
 *
 * Seção 02 — "O que você quer tirar do papel?" (briefing do dono, 26/11/2026). Quatro caminhos, um
 * por público. O card INTEIRO é o link (um só alvo, fácil no toque e no teclado); o texto do CTA fica
 * dentro dele. Destinos em `data/home/homeContent.ts`: Builder já no serviço (site, tráfego, design)
 * ou Builder na escolha (sistemas: ver a dica do card e `docs/DECISIONS.md`).
 *
 * Motion: entrada em sequência ao aparecer (`useRevealScrollMotion`); hover com borda e traço verde,
 * seta que avança e leve elevação; no toque, uma compressão curta. Tudo transform/opacity.
 */
export default function NeedsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.item}`, `.${styles.note}`] });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.services} className={styles.section} aria-labelledby="servicos-title">
      <SectionIntro headingId="servicos-title" heading={NEEDS_CONTENT.headline} support={NEEDS_CONTENT.support} className={styles.intro} />

      <ul className={styles.grid}>
        {SERVICE_PATHS.map((path, index) => (
          <li key={path.id} className={styles.item}>
            <Link href={path.href} className={styles.card} onClick={() => trackEvent("home_service_select", { path: path.id })}>
              <span className={styles.cardTop}>
                <span className={styles.icon}>
                  <ServiceIcon serviceId={path.id} />
                </span>
                <span className={styles.index} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </span>
              <span className={styles.category}>{path.category}</span>
              <span className={styles.title}>{path.title}</span>
              <span className={styles.description}>{path.description}</span>
              {path.hint && <span className={styles.hint}>{path.hint}</span>}
              <span className={styles.cta}>
                {path.cta}
                <ArrowIcon className={styles.arrow} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className={styles.note}>{NEEDS_CONTENT.note}</p>
    </SectionContainer>
  );
}
