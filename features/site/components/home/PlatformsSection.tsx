"use client";

import { useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import { cx } from "@/features/design-system/utils/cx";
import { PLATFORMS_CONTENT } from "../../data/home/homeContent";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { PLATFORMS, type Platform } from "../../data/home/platforms";
import { STATUS_TONE } from "../../data/home/statusLabels";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import { useGroupRevealScrollMotion } from "../../motion/useGroupRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import StatusPill from "./shared/StatusPill";
import PlatformCard from "./PlatformCard";
import cardStyles from "./PlatformCard.module.css";
import styles from "./PlatformsSection.module.css";

/**
 * Seção 06 — Plataformas próprias (briefing do dono, 26/11/2026). Dois painéis grandes e DIFERENTES:
 * - Upgrade Negócios: o visual é o mapa de módulos, cada um com o status real (em uso, em validação,
 *   em teste, planejado) — a diferença entre disponível e planejado fica visível de cara;
 * - Prospekta: um exemplo ilustrativo da busca (rotulado como exemplo, com empresas fictícias) e a
 *   lista de funcionalidades.
 * Nenhuma captura real existe ainda ([PENDENTE — CAPTURA REAL], `docs/CONTENT-TODO.md`). Novas
 * plataformas: um item a mais em `data/home/platforms.ts` + um visual em `PLATFORM_VISUALS`.
 * Âncora "Soluções" do menu.
 */
export default function PlatformsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, { itemSelectors: [`.${styles.intro}`] });
  useGroupRevealScrollMotion(sectionRef, {
    groupSelector: `.${cardStyles.card}`,
    mediaSelector: `.${cardStyles.visual}`,
    itemSelectors: [`.${cardStyles.body}`],
  });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.solutions} className={styles.section} aria-labelledby="solucoes-title">
      <SectionIntro headingId="solucoes-title" eyebrow={PLATFORMS_CONTENT.eyebrow} heading={PLATFORMS_CONTENT.headline} className={styles.intro} />
      <div className={styles.list}>
        {PLATFORMS.map((platform, index) => (
          <PlatformCard
            key={platform.id}
            platform={platform}
            visual={platform.id === "upgrade-negocios" ? <ModuleBoard platform={platform} /> : <ProspectingExample />}
            visualFirst={index % 2 === 1}
            showFeatureList={platform.id !== "upgrade-negocios"}
          />
        ))}
      </div>
    </SectionContainer>
  );
}

/** Mapa de módulos do Upgrade Negócios: é a própria lista de funcionalidades, com o status de cada uma. */
function ModuleBoard({ platform }: { platform: Platform }) {
  return (
    <div className={styles.board}>
      <p className={styles.boardTitle}>Módulos e situação atual</p>
      <ul className={styles.modules}>
        {platform.features.map((feature) => (
          <li key={feature.label} className={cx(styles.module, styles[`module_${STATUS_TONE[feature.status]}`])}>
            <span className={styles.moduleLabel}>{feature.label}</span>
            <StatusPill status={feature.status} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Exemplo ilustrativo do Prospekta — NÃO é captura do sistema: empresas e cidade fictícias, rótulo
 * "Exemplo ilustrativo" visível. Mostra a ideia (buscar por nicho e cidade, ver indicadores de presença
 * digital, priorizar), sem números de desempenho nem preços.
 */
function ProspectingExample() {
  const rows = [
    { name: "Barbearia Exemplo", site: 1, social: 3, priority: "Alta" },
    { name: "Studio Modelo", site: 2, social: 1, priority: "Média" },
    { name: "Barbearia Fictícia", site: 3, social: 3, priority: "Baixa" },
  ];
  return (
    <figure className={styles.prospect}>
      <figcaption className={styles.prospectCaption}>
        <span className={styles.prospectTag}>Exemplo ilustrativo</span>
        Empresas fictícias, só para mostrar a ideia
      </figcaption>
      <div className={styles.prospectPanel} aria-hidden="true">
        <div className={styles.searchBar}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span className={styles.searchChip}>Nicho: barbearias</span>
          <span className={styles.searchChip}>Cidade: exemplo</span>
        </div>
        <div className={styles.resultsHead}>
          <span>Empresa</span>
          <span>Site</span>
          <span>Redes</span>
          <span>Prioridade</span>
        </div>
        {rows.map((row) => (
          <div key={row.name} className={styles.result}>
            <span className={styles.resultName}>{row.name}</span>
            <Meter value={row.site} />
            <Meter value={row.social} />
            <span className={cx(styles.priority, row.priority === "Alta" && styles.priorityHigh)}>{row.priority}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

function Meter({ value }: { value: number }) {
  return (
    <span className={styles.meter}>
      {[1, 2, 3].map((step) => (
        <span key={step} className={cx(styles.meterStep, step <= value && styles.meterOn)} />
      ))}
    </span>
  );
}
