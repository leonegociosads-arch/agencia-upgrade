"use client";

import { useId, useState, type ReactNode } from "react";
import LinkButton from "@/features/design-system/components/LinkButton";
import { cx } from "@/features/design-system/utils/cx";
import { trackEvent } from "@/lib/analytics/trackEvent";
import type { Platform } from "../../data/home/platforms";
import StatusPill from "./shared/StatusPill";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./PlatformCard.module.css";

interface PlatformCardProps {
  platform: Platform;
  /** Visual próprio de cada plataforma (os dois painéis não podem parecer iguais). */
  visual: ReactNode;
  /** Visual à esquerda no computador. */
  visualFirst?: boolean;
  /** Lista de funcionalidades no corpo do texto (quando o visual não é a própria lista). */
  showFeatureList?: boolean;
}

/**
 * Painel de uma plataforma própria. O CTA "Conhecer o …":
 * - sem landing page (`href` vazio, o caso de hoje): abre os detalhes no próprio painel (botão com
 *   `aria-expanded`), sem link quebrado;
 * - com landing page: vira link para ela, sem mudar o componente.
 * O id do `<article>` é o id da plataforma (âncora usada pelo rodapé).
 */
export default function PlatformCard({ platform, visual, visualFirst = false, showFeatureList = false }: PlatformCardProps) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const headingId = `${platform.id}-title`;

  function toggle() {
    // Só a abertura conta como interesse (fechar não dispara nada).
    if (!open) trackEvent("home_platform_click", { platform: platform.id });
    setOpen(!open);
  }

  return (
    <article id={platform.id} className={cx(styles.card, visualFirst && styles.visualFirst)} aria-labelledby={headingId}>
      <div className={styles.body}>
        <div className={styles.head}>
          <h3 id={headingId} className={styles.name}>
            {platform.name}
          </h3>
          <StatusPill status={platform.status} size="sm" />
        </div>
        <p className={styles.headline}>{platform.headline}</p>
        <p className={styles.description}>{platform.description}</p>

        {showFeatureList && (
          <ul className={styles.features}>
            {platform.features.map((feature) => (
              <li key={feature.label}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
                {feature.label}
              </li>
            ))}
          </ul>
        )}

        {platform.href ? (
          <LinkButton href={platform.href} variant="secondary" className={styles.cta} onClick={() => trackEvent("home_platform_click", { platform: platform.id })}>
            {platform.cta}
            <ArrowIcon />
          </LinkButton>
        ) : (
          <>
            <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={detailsId} onClick={toggle}>
              {platform.cta}
              <svg className={styles.chevron} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div id={detailsId} className={styles.details} data-open={open || undefined} role="region" aria-label={`Situação atual: ${platform.name}`}>
              <div className={styles.detailsInner}>
                {platform.details.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className={styles.visual}>{visual}</div>
    </article>
  );
}
