"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LinkButton from "@/features/design-system/components/LinkButton";
import SoundToggle from "@/features/design-system/components/SoundToggle";
import { useMagneticHover } from "@/features/design-system/motion/useMagneticHover";
import { useScrolled } from "@/features/design-system/motion/useScrolled";
import { useScrollLock } from "@/features/design-system/motion/useScrollLock";
import { cx } from "@/features/design-system/utils/cx";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { BUILDER_PATH, MAIN_CTA_LABEL, PRIMARY_NAV, PRIVACY_PATH } from "../data/home/homeLinks";
import styles from "./SiteHeader.module.css";

/**
 * Cabeçalho das páginas institucionais (Fase 19) — navegação completa, como pedido pelo briefing
 * ("Home pode possuir navegação completa"). O Builder continua com `BuilderNavigation.tsx`
 * (navegação reduzida, propositalmente um componente à parte — Seção 27 do briefing pede menos
 * distração ali) e o admin com a própria barra em `app/admin/(protected)/layout.tsx`; nenhum dos
 * dois foi substituído por este componente.
 *
 * Menu mobile (Seção 25: "criar UI mobile de verdade, não apenas reduzir desktop") — sem ele, os
 * links de navegação simplesmente desapareciam abaixo de 768px, sem nenhuma forma de alcançá-los
 * a não ser rolar até o footer. `"use client"` só por causa deste estado local de aberto/fechado.
 *
 * Nova Home (26/11/2026, Seção 00 do briefing): Serviços · Projetos · Soluções · Sobre · Contato +
 * "Montar meu Upgrade". Itens em `data/home/homeLinks.ts` (`PRIMARY_NAV`): `/projetos` é página real;
 * os outros são âncoras de seções que EXISTEM na Home (`/#servicos` etc.), destino provisório até
 * existirem páginas próprias — nunca um item de menu morto. Os links começam com `/` para funcionar
 * também a partir de `/projetos`, `/privacidade` e da página 404.
 *
 * Os 5 links aparecem na barra a partir de 1024px; abaixo disso, ficam no menu (botão com
 * `aria-expanded`, Esc fecha e devolve o foco ao botão).
 */
export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const scrolled = useScrolled();
  const ctaRef = useMagneticHover<HTMLAnchorElement>();
  // Menu mobile é um dropdown sobre o conteúdo (Seção 29 do briefing: "menu aberto não pode
  // deixar página rolando atrás") — sem isso, um scroll por trás dele continuava rolando a Home.
  useScrollLock(menuOpen);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  // Esc fecha o menu e devolve o foco ao botão que o abriu (teclado e leitor de tela).
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className={cx(styles.header, scrolled && styles.headerScrolled)} data-site-header="">
      {/* "Pular para o conteúdo" (acessibilidade, auditoria de 09/11/2026): invisível até receber foco
          pelo teclado; leva ao `<main id="conteudo">` de cada página pública. */}
      <a href="#conteudo" className={styles.skipLink}>
        Pular para o conteúdo
      </a>
      <Link href="/" className={styles.logo}>
        {/* Etapa 30 (Performance): dimensões intrínsecas = 2x o tamanho real exibido (`.logoMark`,
         * `height: 26px`), não o tamanho do arquivo-fonte (556×731, usado só pelas rotas de geração
         * de ícone/OG em `app/icon.tsx`/`app/apple-icon.tsx`/`app/opengraph-image.tsx`). Sem isto,
         * `next/image` monta um `srcSet` pedindo até 1200px de largura para um logo que nunca é
         * exibido com mais de ~20px — o otimizador do Next não amplia além da fonte, então o
         * resultado real era sempre servir o PNG original inteiro (~31KB) por carregamento de
         * página. Com 40×52, o maior candidato do `srcSet` (2x) cai para ~1,5KB. */}
        <Image src="/logo-mark.png" alt="" width={40} height={52} className={styles.logoMark} priority />
        Upgrade
      </Link>

      <nav className={styles.nav} aria-label="Navegação principal">
        {PRIMARY_NAV.map((item) => (
          <Link key={item.href} href={item.href} className={styles.navLink}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className={styles.actions}>
        <SoundToggle className={styles.soundToggle} />

        <LinkButton
          ref={ctaRef}
          href={BUILDER_PATH}
          size="sm"
          className={styles.cta}
          // Evento só na Home (o cabeçalho é compartilhado; nas outras páginas não é "entrada pela Home").
          onClick={pathname === "/" ? () => trackEvent("home_builder_start", { source: "header" }) : undefined}
        >
          {MAIN_CTA_LABEL}
        </LinkButton>

        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuToggle}
          aria-expanded={menuOpen}
          aria-controls="site-mobile-menu"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className={cx(styles.menuIcon, menuOpen && styles.menuIconOpen)} aria-hidden="true" />
        </button>
      </div>

      {menuOpen && (
        <nav id="site-mobile-menu" className={styles.mobileMenu} aria-label="Navegação principal (mobile)">
          {PRIMARY_NAV.map((item) => (
            <Link key={item.href} href={item.href} className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href={PRIVACY_PATH} className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            Privacidade
          </Link>
          <div className={styles.mobileSoundRow}>
            <span>Som da interface</span>
            <SoundToggle />
          </div>
        </nav>
      )}
    </header>
  );
}
