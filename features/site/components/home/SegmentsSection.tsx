"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import ServiceIcon from "@/features/design-system/components/ServiceIcon";
import { SERVICES } from "@/features/builder/data/services";
import { SEGMENTS, SEGMENTS_CONTENT } from "../../data/home/homeSolutions";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./SegmentsSection.module.css";

/**
 * Soluções por tipo de negócio: abas (padrão WAI-ARIA "Tabs", com setas, Home e End). Todos os painéis
 * estão no HTML. Solução possível, projeto real e produto próprio ficam em blocos separados e rotulados.
 */
export default function SegmentsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.layout}`] });

  function handleKeyDown(event: KeyboardEvent) {
    const last = SEGMENTS.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.segments} className={styles.section} aria-labelledby="segmentos-title">
      <SectionIntro headingId="segmentos-title" heading={SEGMENTS_CONTENT.headline} support={SEGMENTS_CONTENT.support} className={styles.intro} />

      <div className={styles.layout}>
        <div role="tablist" aria-label="Tipo de negócio" className={styles.tabs} onKeyDown={handleKeyDown}>
          {SEGMENTS.map((segment, index) => (
            <button
              key={segment.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`segmento-${segment.id}-aba`}
              aria-controls={`segmento-${segment.id}`}
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(index)}
            >
              {segment.name}
            </button>
          ))}
        </div>

        <div className={styles.panels}>
          {SEGMENTS.map((segment, index) => (
            <div key={segment.id} role="tabpanel" id={`segmento-${segment.id}`} aria-labelledby={`segmento-${segment.id}-aba`} hidden={index !== active} className={styles.panel}>
              <h3 className={styles.panelTitle}>{segment.name}</h3>
              <p className={styles.groupLabel}>{SEGMENTS_CONTENT.possibleLabel}</p>
              <ul className={styles.solutions}>
                {segment.solutions.map((solution) => (
                  <li key={solution.text} data-service={solution.service}>
                    <span className={styles.icon}>
                      <ServiceIcon serviceId={solution.service} />
                    </span>
                    <span>
                      {solution.text}
                      <span className={styles.serviceName}>{SERVICES[solution.service].name}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {segment.references && (
                <ul className={styles.references}>
                  {segment.references.map((reference) => (
                    <li key={reference.name}>
                      <Link href={reference.href} className={styles.reference}>
                        <span className={styles.referenceTop}>
                          {reference.kind === "project" ? SEGMENTS_CONTENT.realLabel : SEGMENTS_CONTENT.productLabel}
                          <span className={styles.status}>{reference.status}</span>
                        </span>
                        <strong>{reference.name}</strong>
                        <span className={styles.referenceText}>{reference.text}</span>
                        <ArrowIcon className={styles.arrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
}
