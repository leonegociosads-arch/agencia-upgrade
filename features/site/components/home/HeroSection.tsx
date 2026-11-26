"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import { useHeroScrollMotion } from "../../motion/useHeroScrollMotion";
import { useMagneticHover } from "@/features/design-system/motion/useMagneticHover";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { HERO_CONTENT } from "../../data/home/homeContent";
import styles from "./HeroSection.module.css";

// Client-only + code-split (Fase 3D/WebGL): `three` nunca entra no bundle inicial da Home. O fundo
// `.heroGraphicFallback` fica sempre por baixo — se o import falhar, demorar ou o WebGL não existir,
// a área continua igual (fallback obrigatório).
//
// A logo oficial recomposta como campo de partículas (aprovada pelo dono, otimizada para o celular na
// auditoria de 09/11/2026) continua sendo a área visual do Hero na nova Home (26/11/2026): é o ponto
// de extensão natural para a direção de arte futura (WebGL/3D, animações do logo) — ver
// `docs/DECISIONS.md`, "Nova Home". `UpgradeLogo3D` segue no repositório, sem uso aqui.
const UpgradeLogoParticles = dynamic(() => import("@/features/design-system/webgl/UpgradeLogoParticles"), { ssr: false });

/**
 * Hero da nova Home (briefing do dono, 26/11/2026, Seção 01). Copy em `data/home/homeContent.ts`.
 *
 * Hierarquia: sobrelinha → título em duas linhas (a segunda, "Merece um Upgrade.", em verde com o
 * traço desenhado) → subtítulo → CTA principal (Builder, com efeito magnético) + secundário
 * (portfólio) → microcopy → faixa com as frentes da agência, que faz a passagem para a próxima seção.
 *
 * Motion: entrada 100% CSS (não atrasa o H1, que é o LCP da Home — Etapa 30) e o mesmo
 * comportamento de rolagem de antes (`useHeroScrollMotion`). Reduced motion: tudo parado.
 *
 * Analytics: cada CTA dispara UM evento (`home_hero_cta_click`), com o id fixo do botão.
 */
export default function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useHeroScrollMotion(sectionRef);
  const ctaRef = useMagneticHover<HTMLAnchorElement>();

  // Etapa 30 (Performance, Seções 9/46 do briefing): adia a inicialização do WebGL para depois do
  // navegador ter uma folga no main thread, em vez de competir com hidratação/GSAP/Lenis pelo
  // mesmo frame. No COMPUTADOR (ponteiro fino) continua exatamente assim: `requestIdleCallback` com
  // `timeout` de 1,5 s (ou `setTimeout` onde não existe, ex. Safari) — comportamento aprovado.
  //
  // No TOQUE (celular/tablet — Fase 3 da auditoria de 09/11/2026): o motor 3D (~480 KB) montava em até
  // 1,5 s mesmo com o aparelho ainda ocupado, e era o maior trabalho de processador da Home no celular.
  // Agora a logo em partículas aparece desde o primeiro quadro como PRÉVIA ESTÁTICA: uma imagem leve
  // (~26 KB) da MESMA nuvem em repouso, gerada uma vez por `scripts/generate-logo-particles-preview.mjs`
  // e servida só pela CSS (`.heroStaticPreview`, nenhum JavaScript). O efeito interativo só monta no
  // primeiro gesto (toque, rolagem, roda do mouse ou tecla), que é justamente quando ele passa a ter
  // função. Mesma caixa, sem pulo de layout; a prévia só some quando o primeiro quadro WebGL já está na
  // tela.
  const pointerKind = usePointerKind();
  const [webglReady, setWebglReady] = useState(false);
  const [liveVisible, setLiveVisible] = useState(false);
  useEffect(() => {
    if (pointerKind === "unknown") return;
    if (pointerKind === "fine") {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(() => setWebglReady(true), { timeout: 1500 });
        return () => window.cancelIdleCallback(id);
      }
      const id = window.setTimeout(() => setWebglReady(true), 200);
      return () => window.clearTimeout(id);
    }

    const events = ["pointerdown", "touchstart", "wheel", "keydown", "scroll"] as const;
    const start = () => {
      events.forEach((name) => window.removeEventListener(name, start));
      setWebglReady(true);
    };
    events.forEach((name) => window.addEventListener(name, start, { passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, start));
  }, [pointerKind]);

  return (
    <SectionContainer as="section" ref={sectionRef} className={styles.hero} aria-labelledby="hero-title">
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
          onClick={() => trackEvent("home_hero_cta_click", { cta: "explore_projects" })}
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
      <div className={styles.heroGraphic} aria-hidden="true">
        <div className={styles.heroGraphicFallback} />
        {/* Só aparece em telas de toque (CSS); some quando o efeito vivo já desenhou o 1º quadro. */}
        <div className={styles.heroStaticPreview} data-hidden={liveVisible || undefined} />
        {webglReady && <UpgradeLogoParticles onReady={() => setLiveVisible(true)} />}
      </div>
    </SectionContainer>
  );
}

// Mesmo critério de `useFinePointer` (que também decide a densidade de partículas do efeito WebGL),
// mas com um terceiro estado: no servidor e na hidratação ainda não se sabe o tipo de ponteiro, e nada
// é montado até saber — assim o computador nunca desenha a prévia do celular, nem por um instante.
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
type PointerKind = "unknown" | "fine" | "coarse";

function subscribePointerKind(onChange: () => void) {
  const mediaQuery = window.matchMedia(FINE_POINTER_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function usePointerKind(): PointerKind {
  return useSyncExternalStore<PointerKind>(
    subscribePointerKind,
    () => (window.matchMedia(FINE_POINTER_QUERY).matches ? "fine" : "coarse"),
    () => "unknown",
  );
}
