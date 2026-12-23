"use client";

import { useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { AUTOMATION_CONTENT } from "../../data/home/homeSolutions";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./AutomationSection.module.css";

/** Automação e IA: a diferença entre site, sistema, automação e IA num pedido só, e o antes e depois. */
export default function AutomationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, {
    itemSelectors: [`.${styles.intro}`, `.${styles.flowLabel}`, `.${styles.stop}`, `.${styles.change}`, `.${styles.footer}`],
  });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.automation} className={styles.section} data-service="automacao" aria-labelledby="automacao-title">
      <SectionIntro headingId="automacao-title" eyebrow={AUTOMATION_CONTENT.eyebrow} heading={AUTOMATION_CONTENT.headline} support={AUTOMATION_CONTENT.support} className={styles.intro} />

      <div className={styles.flowBlock}>
        <p className={styles.flowLabel}>{AUTOMATION_CONTENT.flowLabel}</p>
        <ol className={styles.flow}>
          {AUTOMATION_CONTENT.flow.map((stop) => (
            <li key={stop.role} className={styles.stop} data-service={stop.service}>
              <span className={styles.role}>{stop.role}</span>
              <h3 className={styles.stopTitle}>{stop.title}</h3>
              <p className={styles.stopText}>{stop.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.changes}>
        <h3 className={styles.changesTitle}>{AUTOMATION_CONTENT.beforeAfterTitle}</h3>
        <ul className={styles.changeList}>
          {AUTOMATION_CONTENT.beforeAfter.map((change) => (
            <li key={change.task} className={styles.change}>
              <h4>{change.task}</h4>
              <p className={styles.before}>
                <span>Antes</span>
                {change.before}
              </p>
              <p className={styles.after}>
                <span>Depois</span>
                {change.after}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.footer}>
        <LinkButton href={AUTOMATION_CONTENT.cta.href} variant="secondary" onClick={() => trackEvent("home_builder_start", { source: "automation" })}>
          {AUTOMATION_CONTENT.cta.label}
          <ArrowIcon />
        </LinkButton>
        <p>{AUTOMATION_CONTENT.note}</p>
      </div>
    </SectionContainer>
  );
}
