"use client";

import { useRef, useState } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import { FAQ_ITEMS } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import styles from "./FaqSection.module.css";

/**
 * Seção 08 — Perguntas frequentes (briefing do dono, 26/11/2026; perguntas e respostas em
 * `data/home/homeContent.ts`).
 *
 * Acordeão acessível (padrão WAI-ARIA "Accordion"): cada pergunta é um `<button>` dentro de um `h3`,
 * com `aria-expanded` e `aria-controls`; a resposta é uma `region` ligada ao botão. Abre e fecha com
 * transição suave (altura via grid 0fr → 1fr) e, fechada, fica fora da leitura (`visibility: hidden`).
 * As respostas estão no HTML inicial (SEO). Várias podem ficar abertas ao mesmo tempo.
 *
 * Trocado do `<details>` nativo da versão anterior porque ele não anima o fechamento.
 */
export default function FaqSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.item}`] });
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());

  function toggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.faq} className={styles.section} aria-labelledby="faq-title">
      <SectionIntro headingId="faq-title" heading="Perguntas frequentes" className={styles.intro} />
      <div className={styles.list}>
        {FAQ_ITEMS.map((item) => {
          const open = openIds.has(item.id);
          const buttonId = `faq-${item.id}-button`;
          const panelId = `faq-${item.id}-panel`;
          return (
            <div key={item.id} className={styles.item} data-open={open || undefined}>
              <h3 className={styles.questionHeading}>
                <button type="button" id={buttonId} className={styles.question} aria-expanded={open} aria-controls={panelId} onClick={() => toggle(item.id)}>
                  <span>{item.question}</span>
                  <span className={styles.icon} aria-hidden="true" />
                </button>
              </h3>
              <div id={panelId} role="region" aria-labelledby={buttonId} className={styles.panel}>
                <div className={styles.panelInner}>
                  <p className={styles.answer}>{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionContainer>
  );
}
