"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import LinkButton from "@/features/design-system/components/LinkButton";
import { cx } from "@/features/design-system/utils/cx";
import ProjectMedia from "@/features/projects/components/ProjectMedia";
import { trackEvent } from "@/lib/analytics/trackEvent";
import type { HomeProject, HomeProjectBrandMedia } from "../../data/home/homeProjects";
import StatusPill from "./shared/StatusPill";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./ProjectShowcase.module.css";

interface ProjectShowcaseProps {
  project: HomeProject;
  /** Mídia à direita (linhas alternadas no computador). */
  reversed?: boolean;
}

/**
 * Um case do portfólio da Home: mídia grande + história (necessidade → solução → recursos → CTA).
 * A classe `.reveal` marca os itens que o motion da seção revela em sequência.
 */
export default function ProjectShowcase({ project, reversed = false }: ProjectShowcaseProps) {
  const headingId = `case-${project.slug}-title`;

  return (
    <article className={cx(styles.showcase, reversed && styles.reversed)} aria-labelledby={headingId} style={{ "--case-accent": project.accent } as CSSProperties}>
      <div className={styles.mediaColumn}>
        {project.media.kind === "capture" ? (
          <ProjectMedia
            // Sempre a captura (pôster): os vídeos, quando existirem, ficam no case completo.
            media={{ ...project.media.config, video: undefined }}
            projectName={project.name}
            accent={project.accent}
            sizes="(min-width: 1240px) 660px, (min-width: 1024px) 55vw, 92vw"
            phoneSizes="(min-width: 1024px) 150px, 104px"
            showCaption={false}
          />
        ) : (
          <BrandPreview media={project.media} />
        )}
      </div>

      <div className={styles.content}>
        <div className={cx(styles.meta, styles.reveal)}>
          <span className={styles.index} aria-hidden="true">
            {project.index}
          </span>
          <StatusPill status={project.status} size="sm" />
        </div>
        <p className={cx(styles.category, styles.reveal)}>{project.category}</p>
        <h3 id={headingId} className={cx(styles.name, styles.reveal)}>
          {project.name}
        </h3>

        <dl className={cx(styles.story, styles.reveal)}>
          <div>
            <dt>A necessidade</dt>
            <dd>{project.need}</dd>
          </div>
          <div>
            <dt>O que desenvolvemos</dt>
            <dd>{project.solution}</dd>
          </div>
        </dl>

        <div className={cx(styles.highlights, styles.reveal)}>
          <p className={styles.highlightsLabel}>{project.highlightsLabel}</p>
          <ul>
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className={styles.reveal}>
          <LinkButton href={project.cta.href} variant="secondary" className={styles.cta} onClick={() => trackEvent("home_portfolio_click", { project: project.slug })}>
            {project.cta.label}
            <ArrowIcon />
          </LinkButton>
        </div>
      </div>
    </article>
  );
}

/**
 * [PENDENTE — CAPTURA REAL] Placeholder identificado para um case ainda sem telas publicadas: a logo
 * OFICIAL da marca (sem distorção, com área de proteção) sobre o preto da identidade, e uma legenda
 * visível dizendo o que falta. Nunca simula a tela do site. Pedido do asset em `docs/CONTENT-TODO.md`.
 */
function BrandPreview({ media }: { media: HomeProjectBrandMedia }) {
  return (
    <figure className={styles.brand}>
      <div className={styles.brandStage}>
        <span className={styles.brandStripes} aria-hidden="true" />
        <Image src={media.logo.src} width={media.logo.width} height={media.logo.height} alt={media.logo.alt} sizes="(min-width: 1024px) 360px, 60vw" className={styles.brandLogo} />
      </div>
      <figcaption className={styles.brandCaption}>
        <span className={styles.brandCaptionDot} aria-hidden="true" />
        {media.pendingNote}
      </figcaption>
    </figure>
  );
}
