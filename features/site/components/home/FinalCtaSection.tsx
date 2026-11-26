"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import Heading from "@/features/design-system/components/Heading";
import Text from "@/features/design-system/components/Text";
import LinkButton from "@/features/design-system/components/LinkButton";
import ContactIcon from "@/features/design-system/components/ContactIcon";
import { cx } from "@/features/design-system/utils/cx";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import { useMagneticHover } from "@/features/design-system/motion/useMagneticHover";
import { useInViewport } from "@/features/design-system/webgl/useInViewport";
import { getPrimaryContactChannel } from "@/lib/contact/siteContact";
import { trackEvent } from "@/lib/analytics/trackEvent";
import styles from "./FinalCtaSection.module.css";

// Mesmo raciocínio de `HeroSection.tsx` (Fase 3D/WebGL) — client-only + code-split, nunca no
// bundle inicial da Home. `.finalGraphic` mantém o gradiente CSS original como fallback.
const ProceduralAura = dynamic(() => import("@/features/design-system/webgl/ProceduralAura"), { ssr: false });

/**
 * CTA final — usado pela Home e por `/projetos` (um componente só, nunca duas versões).
 *
 * `/projetos` usa só `heading`/`support` (a aparência e o botão "Monte seu Upgrade" de antes não
 * mudaram). A nova Home (26/11/2026, Seção 09 do briefing) usa `variant="home"`: sobrelinha, título
 * maior num painel, "Montar meu Upgrade", microcopy e o contato direto.
 *
 * Contato direto ("Prefere conversar diretamente? Fale com a Upgrade."): só aparece quando existe um
 * canal oficial configurado (`lib/contact/siteContact.ts`). Sem canal, não aparece nada — nunca um
 * botão desativado ou um contato inventado.
 *
 * O brilho em WebGL (`ProceduralAura`) só monta perto da viewport (`useInViewport`).
 */
export interface FinalCtaSectionProps {
  /** Título (padrão: o de `/projetos`). */
  heading?: string;
  /** Frase de apoio abaixo do título. */
  support?: string;
  /** `"home"`: composição de fechamento da nova Home (com analytics `home_*`). */
  variant?: "default" | "home";
  eyebrow?: string;
  ctaLabel?: string;
  /** Microcopy abaixo do CTA. */
  note?: string;
  /** Texto do contato direto (só aparece com canal configurado). */
  directContact?: { lead: string; cta: string };
  /** Âncora da seção (Home: `contato`). */
  id?: string;
}

const DEFAULT_HEADING = "Pronto para montar o seu Upgrade?";
const DEFAULT_SUPPORT = "Escolha o que precisa, responda poucas perguntas e revise tudo antes de enviar.";
const DEFAULT_CTA = "Monte seu Upgrade";

export default function FinalCtaSection({
  heading = DEFAULT_HEADING,
  support = DEFAULT_SUPPORT,
  variant = "default",
  eyebrow,
  ctaLabel = DEFAULT_CTA,
  note,
  directContact,
  id,
}: FinalCtaSectionProps = {}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, {
    itemSelectors: [`.${styles.eyebrow}`, `.${styles.heading}`, `.${styles.support}`, `.${styles.actions}`],
  });
  const ctaRef = useMagneticHover<HTMLAnchorElement>();
  const [, nearViewport] = useInViewport<HTMLElement>("200px", sectionRef);
  const isHome = variant === "home";
  const channel = directContact ? getPrimaryContactChannel() : null;
  const headingId = id ? `${id}-title` : undefined;

  return (
    <SectionContainer as="section" ref={sectionRef} id={id} className={cx(styles.finalCta, isHome && styles.home)} aria-labelledby={headingId}>
      <div className={styles.finalGraphic} aria-hidden="true">
        <div className={styles.finalGraphicFallback} />
        {nearViewport && <ProceduralAura />}
      </div>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <Heading variant="h2" id={headingId} className={styles.heading}>
        {heading}
      </Heading>
      <Text color="secondary" className={styles.support}>
        {support}
      </Text>
      <div className={styles.actions}>
        <LinkButton
          ref={ctaRef}
          href="/builder"
          size="lg"
          className={styles.cta}
          onClick={isHome ? () => trackEvent("home_final_cta_click", { cta: "builder" }) : undefined}
        >
          {ctaLabel}
        </LinkButton>
        {note && <p className={styles.note}>{note}</p>}
        {directContact && channel && (
          <p className={styles.contact}>
            {directContact.lead}{" "}
            <a
              href={channel.href}
              className={styles.contactLink}
              {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={`${directContact.cta} ${channel.label}${channel.external ? " (abre em nova aba)" : ""}`}
              onClick={() =>
                isHome && (channel.kind === "whatsapp" ? trackEvent("home_whatsapp_click", {}) : trackEvent("home_final_cta_click", { cta: "contact" }))
              }
            >
              <ContactIcon kind={channel.kind} className={styles.contactIcon} />
              {directContact.cta}
            </a>
          </p>
        )}
      </div>
    </SectionContainer>
  );
}
