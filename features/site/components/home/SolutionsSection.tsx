"use client";

import { useRef } from "react";
import Link from "next/link";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import ServiceArt from "@/features/design-system/components/ServiceArt";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { NEEDS_CONTENT, SERVICE_PATHS } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./SolutionsSection.module.css";

/**
 * As cinco frentes, com o mesmo desenho, nome e cor das cartas do Builder. O cartão inteiro é o link e
 * abre o Builder já no serviço.
 */
export default function SolutionsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.item}`, `.${styles.note}`] });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.services} className={styles.section} aria-labelledby="servicos-title">
      <SectionIntro headingId="servicos-title" heading={NEEDS_CONTENT.headline} support={NEEDS_CONTENT.support} className={styles.intro} />
      <ul className={styles.grid}>
        {SERVICE_PATHS.map((path) => (
          <li key={path.id} className={styles.item} data-service={path.id}>
            <Link href={path.href} className={styles.card} onClick={() => trackEvent("home_service_select", { path: path.id })}>
              <span className={styles.stage}>
                <ServiceArt serviceId={path.id} className={styles.art} />
              </span>
              <span className={styles.body}>
                <span className={styles.name}>{path.category}</span>
                <span className={styles.title}>{path.title}</span>
                <span className={styles.description}>{path.description}</span>
                <span className={styles.cta}>
                  {path.cta}
                  <ArrowIcon className={styles.arrow} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className={styles.note}>{NEEDS_CONTENT.note}</p>
    </SectionContainer>
  );
}
