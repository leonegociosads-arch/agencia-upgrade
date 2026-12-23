"use client";

import { useEffect, useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import { useInViewport } from "@/features/design-system/webgl/useInViewport";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { SECURITY_CONTENT } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import StatusPill from "./shared/StatusPill";
import SecurityMonitorDemo from "./SecurityMonitorDemo";
import styles from "./SecurityControlSection.module.css";

const CAPABILITY_ICONS = [
  // Monitoramento: radar.
  <svg key="monitor" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 12 18 6" />
  </svg>,
  // Análise e classificação: camadas.
  <svg key="classify" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
    <path d="m3 13 9 5 9-5" />
  </svg>,
  // Alertas e histórico: sino.
  <svg key="alerts" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </svg>,
];

/**
 * GUARDADA (Home anterior à 2.0): fora da página, mantida para recuperação. Ver `docs/UPGRADE-2.0.md`.
 *
 * Seção 05 — Upgrade Security Control (briefing do dono, 26/11/2026). Visualmente diferente do resto
 * da Home (painel escuro com grade fina, "console" de demonstração), mas com a mesma tipografia.
 *
 * Regras de comunicação (todas no briefing): só a copy aprovada e as 3 capacidades; selo
 * "Tecnologia em implantação"; a visualização é DEMONSTRAÇÃO com dados fictícios, rotulada como tal;
 * nada de arquitetura interna, números de testes, bloqueios ativos ou promessa de proteção total.
 *
 * `home_security_view`: no máximo uma vez por carregamento, quando a seção entra de verdade na tela.
 */
export default function SecurityControlSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`, `.${styles.status}`, `.${styles.demo}`, `.${styles.capability}`] });
  const [, visible] = useInViewport<HTMLElement>("-30% 0px -30% 0px", sectionRef);
  const viewTrackedRef = useRef(false);

  useEffect(() => {
    if (!visible || viewTrackedRef.current) return;
    viewTrackedRef.current = true;
    trackEvent("home_security_view", {});
  }, [visible]);

  return (
    <div className={styles.band}>
      <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.security} className={styles.section} aria-labelledby="seguranca-title">
        <div className={styles.top}>
          <div className={styles.copy}>
            <SectionIntro
              headingId="seguranca-title"
              eyebrow={SECURITY_CONTENT.eyebrow}
              heading={SECURITY_CONTENT.headline}
              support={SECURITY_CONTENT.support}
              className={styles.intro}
            />
            <StatusPill status="implementing" className={styles.status} />
          </div>
          <div className={styles.demo}>
            <SecurityMonitorDemo label={SECURITY_CONTENT.demoLabel} active={visible} />
          </div>
        </div>

        <ul className={styles.capabilities}>
          {SECURITY_CONTENT.capabilities.map((capability, index) => (
            <li key={capability.title} className={styles.capability}>
              <span className={styles.capabilityIcon}>{CAPABILITY_ICONS[index]}</span>
              <h3 className={styles.capabilityTitle}>{capability.title}</h3>
              <p className={styles.capabilityText}>{capability.text}</p>
            </li>
          ))}
        </ul>
      </SectionContainer>
    </div>
  );
}
