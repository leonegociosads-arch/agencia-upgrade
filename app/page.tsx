import type { Metadata } from "next";
import SiteHeader from "@/features/site/components/SiteHeader";
import SiteFooter from "@/features/site/components/SiteFooter";
import HeroSection from "@/features/site/components/home/HeroSection";
import FallbackLogo from "@/features/site/hero-core/components/FallbackLogo";
import ProblemsSection from "@/features/site/components/home/ProblemsSection";
import SolutionsSection from "@/features/site/components/home/SolutionsSection";
import SystemsSection from "@/features/site/components/home/SystemsSection";
import AutomationSection from "@/features/site/components/home/AutomationSection";
import SegmentsSection from "@/features/site/components/home/SegmentsSection";
import FeaturedProjectsSection from "@/features/site/components/home/FeaturedProjectsSection";
import PlatformsSection from "@/features/site/components/home/PlatformsSection";
import ProcessSection from "@/features/site/components/home/ProcessSection";
import BuilderInviteSection from "@/features/site/components/home/BuilderInviteSection";
import FaqSection from "@/features/site/components/home/FaqSection";
import FinalCtaSection from "@/features/site/components/home/FinalCtaSection";
import { FINAL_CTA_CONTENT } from "@/features/site/data/home/homeContent";
import { HOME_SECTION_IDS, MAIN_CTA_LABEL } from "@/features/site/data/home/homeLinks";
import { getOrganizationJsonLd, getWebSiteJsonLd, toJsonLd } from "@/lib/seo/structuredData";
import styles from "./page.module.css";

/** Canonical explícito (Fase SEO, Seção 18 do briefing: "evitar duplicação por query params/UTM")
 * — o título/descrição já vêm do padrão de `app/layout.tsx` (`title.default`), então não
 * precisam ser repetidos aqui. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * Home 2.0 (`docs/UPGRADE-2.0.md`). Ordem: Hero → problemas → cinco frentes → sistemas → automação → tipos de
 * negócio → projetos e produtos → como funciona → convite ao Builder → perguntas → CTA final → rodapé.
 * `NeedsSection`, `DifferentialsSection` e `SecurityControlSection` (Home anterior) seguem guardadas no repositório.
 *
 * Cada seção é um Client Component próprio (`features/site/components/home/`), com o próprio hook de
 * motion; a copy e os dados vivem em `features/site/data/home/` (separados da apresentação, para a
 * direção de arte futura trocar composição e motion sem mexer em texto). Esta página continua um
 * Server Component: o HTML inicial chega completo, sem depender de JS (SEO).
 */
export default function Home() {
  return (
    <>
      {/* Dados estruturados (Seções 22-24 do briefing) — só fatos reais, ver `structuredData.ts`.
       * `<` escapado (Seção padrão de segurança para JSON-LD embutido): nenhum valor aqui vem de
       * entrada do usuário, mas evita por completo qualquer risco de fechar a tag `<script>` cedo. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(getOrganizationJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(getWebSiteJsonLd()) }} />
      <SiteHeader />
      <main id="conteudo" className={styles.main}>
        {/* Logo vetorial da Hero renderizada no servidor (fora do JS inicial); ver HeroSection. */}
        <HeroSection stageLogo={<FallbackLogo />} />
        <ProblemsSection />
        <SolutionsSection />
        <SystemsSection />
        <AutomationSection />
        <SegmentsSection />
        <FeaturedProjectsSection />
        <PlatformsSection />
        <ProcessSection />
        <BuilderInviteSection />
        <FaqSection />
        <FinalCtaSection
          variant="home"
          id={HOME_SECTION_IDS.contact}
          eyebrow={FINAL_CTA_CONTENT.eyebrow}
          heading={FINAL_CTA_CONTENT.headline}
          support={FINAL_CTA_CONTENT.support}
          ctaLabel={MAIN_CTA_LABEL}
          note={FINAL_CTA_CONTENT.note}
          directContact={{ lead: FINAL_CTA_CONTENT.contactLead, cta: FINAL_CTA_CONTENT.contactCta }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
