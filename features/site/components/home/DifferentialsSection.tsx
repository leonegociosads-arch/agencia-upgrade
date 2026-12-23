"use client";

import { useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import { DIFFERENTIALS, DIFFERENTIALS_CONTENT } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import styles from "./DifferentialsSection.module.css";

/**
 * GUARDADA (Home anterior à 2.0): fora da página, mantida para recuperação. Ver `docs/UPGRADE-2.0.md`.
 *
 * Seção 04 — Diferenciais (briefing do dono, 26/11/2026). Composição editorial, não uma grade de
 * atributos: o título fica fixo na coluna da esquerda (só `position: sticky` — nunca prende a
 * rolagem) enquanto os 4 blocos passam à direita, cada um com um EXEMPLO REAL de projeto da Upgrade
 * (`DIFFERENTIALS[].example`, conferidos em `docs/PROJECTS-CASES.md`). Âncora "Sobre" do menu.
 */
export default function DifferentialsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.item}`] });

  return (
    <div className={styles.band}>
      <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.about} className={styles.section} aria-labelledby="sobre-title">
        <div className={styles.introColumn}>
          <SectionIntro
            headingId="sobre-title"
            eyebrow={DIFFERENTIALS_CONTENT.eyebrow}
            heading={DIFFERENTIALS_CONTENT.headline}
            support={DIFFERENTIALS_CONTENT.support}
            className={styles.intro}
          />
        </div>
        <ol className={styles.list}>
          {DIFFERENTIALS.map((item, index) => (
            <li key={item.title} className={styles.item}>
              <span className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className={styles.body}>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.text}>{item.text}</p>
                <p className={styles.example}>
                  <span className={styles.exampleLabel}>Na prática</span>
                  {item.example}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </SectionContainer>
    </div>
  );
}
