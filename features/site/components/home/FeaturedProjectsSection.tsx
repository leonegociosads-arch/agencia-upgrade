"use client";

import { useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { PORTFOLIO_CONTENT } from "../../data/home/homeContent";
import { HOME_PROJECTS } from "../../data/home/homeProjects";
import { HOME_SECTION_IDS, PROJECTS_PATH } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import { useGroupRevealScrollMotion } from "../../motion/useGroupRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ProjectShowcase from "./ProjectShowcase";
import styles from "./FeaturedProjectsSection.module.css";
import showcaseStyles from "./ProjectShowcase.module.css";

/**
 * Seção 03 — Portfólio premium (briefing do dono, 26/11/2026). Três cases em linhas grandes e
 * alternadas (mídia de um lado, história do outro), cada um com o próprio CTA. Dados em
 * `data/home/homeProjects.ts` (SM Design e Kai Hikari vêm dos cases conferidos de `/projetos`;
 * MZR Grafix está em desenvolvimento e mostra só a marca real).
 *
 * Motion: cada linha revela quando chega na tela (`useGroupRevealScrollMotion` — o ponto de extensão
 * para o ScrollTrigger avançado da direção de arte futura). Imagens: `next/image` preguiçoso.
 */
export default function FeaturedProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`] });
  useGroupRevealScrollMotion(sectionRef, {
    groupSelector: `.${showcaseStyles.showcase}`,
    mediaSelector: `.${showcaseStyles.mediaColumn}`,
    itemSelectors: [`.${showcaseStyles.reveal}`],
  });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.projects} className={styles.section} aria-labelledby="projetos-title">
      <div className={styles.header}>
        <SectionIntro headingId="projetos-title" heading={PORTFOLIO_CONTENT.headline} support={PORTFOLIO_CONTENT.support} className={styles.intro} />
      </div>

      <ol className={styles.list}>
        {HOME_PROJECTS.map((project, index) => (
          <li key={project.slug}>
            <ProjectShowcase project={project} reversed={index % 2 === 1} />
          </li>
        ))}
      </ol>

      <div className={styles.footer}>
        <LinkButton href={PROJECTS_PATH} variant="secondary" onClick={() => trackEvent("home_portfolio_click", { project: "all" })}>
          {PORTFOLIO_CONTENT.allProjectsCta}
        </LinkButton>
      </div>
    </SectionContainer>
  );
}
