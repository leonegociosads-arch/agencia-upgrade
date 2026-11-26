"use client";

import { useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { PROCESS_CONTENT, PROCESS_STEPS } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import { useProcessScrollMotion } from "../../motion/useProcessScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./ProcessSection.module.css";

/**
 * Seção 07 — "Da primeira conversa ao seu projeto no ar." (briefing do dono, 26/11/2026). Cinco
 * etapas numa linha do tempo: horizontal do tablet deitado para cima, vertical no celular. A linha
 * enche com a rolagem (`useProcessScrollMotion`). Id `como-funciona` mantém os links antigos.
 * CTA discreto para o Builder logo depois do processo (ponto de entrada 4 do briefing, Seção 6).
 */
export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.footer}`] });
  useProcessScrollMotion(sectionRef, { track: `.${styles.timeline}`, fill: `.${styles.fill}`, steps: `.${styles.step}` });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.process} className={styles.section} aria-labelledby="processo-title">
      <SectionIntro headingId="processo-title" heading={PROCESS_CONTENT.headline} className={styles.intro} />

      <div className={styles.timeline}>
        <span className={styles.rail} aria-hidden="true">
          <span className={styles.fill} />
        </span>
        <ol className={styles.steps}>
          {PROCESS_STEPS.map((step) => (
            <li key={step.number} className={styles.step}>
              <span className={styles.marker} aria-hidden="true">
                {step.number}
              </span>
              <h3 className={styles.title}>{step.title}</h3>
              <p className={styles.text}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.footer}>
        <LinkButton href={PROCESS_CONTENT.cta.href} variant="secondary" onClick={() => trackEvent("home_builder_start", { source: "process" })}>
          {PROCESS_CONTENT.cta.label}
          <ArrowIcon />
        </LinkButton>
      </div>
    </SectionContainer>
  );
}
