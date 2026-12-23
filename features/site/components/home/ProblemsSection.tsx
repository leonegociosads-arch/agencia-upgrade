"use client";

import { useRef } from "react";
import Link from "next/link";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import ServiceIcon from "@/features/design-system/components/ServiceIcon";
import { SERVICES } from "@/features/builder/data/services";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { PROBLEMS, PROBLEMS_CONTENT } from "../../data/home/homeSolutions";
import { HOME_SECTION_IDS, builderHref } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./ProblemsSection.module.css";

/**
 * Problemas que a Upgrade resolve: o visitante se reconhece numa frase e já vê qual frente cuida disso.
 * A linha inteira é o link para o Builder naquele serviço.
 */
export default function ProblemsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.item}`] });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.problems} className={styles.section} aria-labelledby="problemas-title">
      <SectionIntro headingId="problemas-title" heading={PROBLEMS_CONTENT.headline} support={PROBLEMS_CONTENT.support} className={styles.intro} />
      <ul className={styles.list}>
        {PROBLEMS.map((problem) => (
          <li key={problem.title} className={styles.item} data-service={problem.service}>
            <Link href={builderHref(problem.service)} className={styles.link} onClick={() => trackEvent("home_service_select", { path: problem.service })}>
              <span className={styles.icon}>
                <ServiceIcon serviceId={problem.service} />
              </span>
              <span className={styles.body}>
                <span className={styles.title}>{problem.title}</span>
                <span className={styles.text}>{problem.text}</span>
                <span className={styles.service}>{SERVICES[problem.service].name}</span>
              </span>
              <ArrowIcon className={styles.arrow} />
            </Link>
          </li>
        ))}
      </ul>
    </SectionContainer>
  );
}
