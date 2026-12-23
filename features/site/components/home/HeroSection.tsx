"use client";

import { useRef, type ReactNode } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import { useHeroScrollMotion } from "../../motion/useHeroScrollMotion";
import { useMagneticHover } from "@/features/design-system/motion/useMagneticHover";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { HERO_CONTENT } from "../../data/home/homeContent";
import HeroCoreStage from "../../hero-core/components/HeroCoreStage";
import styles from "./HeroSection.module.css";

/**
 * Hero da nova Home (briefing do dono, 26/11/2026, Seção 01). Copy em `data/home/homeContent.ts`.
 *
 * UPGRADE CORE — ENERGY CONVERGENCE (`docs/hero-core/ART-DIRECTION.md`): a 1ª tela é só a
 * experiência (logo 3D no centro, circuitos vindo das bordas — `HeroCoreStage`, decorativo e
 * `aria-hidden`). Decisão do dono: o bloco de texto fica ABAIXO, na mesma `<section>`, e aparece ao
 * rolar. O H1 continua no HTML do SSR (SEO/acessibilidade), sem tela de carregamento.
 *
 * Hierarquia do texto: sobrelinha → título em duas linhas (a segunda, "Merece um Upgrade.", em verde
 * com o traço desenhado) → subtítulo → CTA principal (Builder, com efeito magnético) + secundário
 * (portfólio) → microcopy → faixa com as frentes da agência.
 *
 * `stageLogo`: a logo vetorial (`FallbackLogo`, Server Component) vem pronta de `app/page.tsx` —
 * os paths ficam no HTML e fora do JavaScript inicial.
 *
 * A logo em partículas (`UpgradeLogoParticles`) deixou de ser usada AQUI; o módulo continua no
 * repositório (`features/design-system/webgl/`).
 *
 * Analytics: cada CTA dispara UM evento (`home_hero_cta_click`), com o id fixo do botão.
 */
export default function HeroSection({ stageLogo }: { stageLogo?: ReactNode }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useHeroScrollMotion(sectionRef);
  const ctaRef = useMagneticHover<HTMLAnchorElement>();

  return (
    <section ref={sectionRef} className={styles.hero} aria-labelledby="hero-title">
      <HeroCoreStage logo={stageLogo} />
      <SectionContainer as="div" className={styles.heroContent}>
        <p className={styles.eyebrow}>{HERO_CONTENT.eyebrow}</p>
        <h1 id="hero-title" className={styles.heroTitle}>
          <span className={styles.titleLine}>{HERO_CONTENT.headline}</span>{" "}
          <span className={styles.titleComplement}>{HERO_CONTENT.headlineComplement}</span>
        </h1>
        <p className={styles.heroSubtitle}>{HERO_CONTENT.subheadline}</p>
        <div className={styles.heroActions}>
          <LinkButton
            ref={ctaRef}
            href={HERO_CONTENT.primaryCta.href}
            size="lg"
            onClick={() => trackEvent("home_hero_cta_click", { cta: "start_project" })}
          >
            {HERO_CONTENT.primaryCta.label}
          </LinkButton>
          <LinkButton
            href={HERO_CONTENT.secondaryCta.href}
            variant="secondary"
            size="lg"
            onClick={() => trackEvent("home_hero_cta_click", { cta: "explore_solutions" })}
          >
            {HERO_CONTENT.secondaryCta.label}
          </LinkButton>
        </div>
        <p className={styles.heroNote}>{HERO_CONTENT.note}</p>
        <ul className={styles.capabilities} aria-label="O que a Upgrade faz">
          {HERO_CONTENT.capabilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </SectionContainer>
    </section>
  );
}
