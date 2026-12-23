"use client";

import { useRef } from "react";
import Link from "next/link";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import ServiceIcon from "@/features/design-system/components/ServiceIcon";
import { SERVICES, SERVICE_IDS } from "@/features/builder/data/services";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { INVITE_CONTENT } from "../../data/home/homeSolutions";
import { HOME_SECTION_IDS, MAIN_CTA_LABEL, builderHref } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import styles from "./BuilderInviteSection.module.css";

/** Convite ao Builder: o que acontece lá dentro, um exemplo rotulado do resumo e entrada por área. */
export default function BuilderInviteSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.lead}`, `.${styles.sheet}`, `.${styles.pick}`] });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.builder} className={styles.section} aria-labelledby="convite-title">
      <div className={styles.lead}>
        <SectionIntro headingId="convite-title" eyebrow={INVITE_CONTENT.eyebrow} heading={INVITE_CONTENT.headline} support={INVITE_CONTENT.support} />
        <ol className={styles.steps}>
          {INVITE_CONTENT.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className={styles.actions}>
          <LinkButton href={builderHref()} size="lg" onClick={() => trackEvent("home_builder_start", { source: "invite" })}>
            {MAIN_CTA_LABEL}
          </LinkButton>
          <p>{INVITE_CONTENT.note}</p>
        </div>
      </div>

      <figure className={styles.sheet}>
        <figcaption>{INVITE_CONTENT.exampleLabel}</figcaption>
        <div className={styles.paper}>
          <span className={styles.dots} aria-hidden="true" />
          <p className={styles.paperTitle}>{INVITE_CONTENT.exampleTitle}</p>
          <p className={styles.paperText}>{INVITE_CONTENT.example}</p>
        </div>
      </figure>

      <nav className={styles.pick} aria-label={INVITE_CONTENT.pickLabel}>
        <p>{INVITE_CONTENT.pickLabel}</p>
        <ul>
          {SERVICE_IDS.map((id) => (
            <li key={id} data-service={id}>
              <Link href={builderHref(id)} onClick={() => trackEvent("home_service_select", { path: id })}>
                <ServiceIcon serviceId={id} />
                {SERVICES[id].shortName}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </SectionContainer>
  );
}
