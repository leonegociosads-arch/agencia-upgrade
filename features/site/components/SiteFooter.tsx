import Image from "next/image";
import Link from "next/link";
import OpenConsentPreferencesButton from "@/features/privacy/components/OpenConsentPreferencesButton";
import { getContactChannels } from "@/lib/contact/siteContact";
import ContactIcon from "@/features/design-system/components/ContactIcon";
import { FOOTER_DESCRIPTION } from "../data/home/homeContent";
import { BUILDER_PATH, MAIN_CTA_LABEL, PRIVACY_PATH, PROJECTS_PATH, builderHref, homeAnchor, projectCaseHref } from "../data/home/homeLinks";
import { PLATFORMS } from "../data/home/platforms";
import styles from "./SiteFooter.module.css";

interface FooterLink {
  label: string;
  href: string;
}

/**
 * Colunas do rodapé (nova Home, 26/11/2026, Seção 10 do briefing). Só destinos que existem:
 * Builder já no serviço, a seção da Home, cases reais de `/projetos` e as âncoras das plataformas
 * (o `id` do painel de cada uma). Nenhuma rede social, endereço, CNPJ ou contato inventado.
 */
const SERVICE_LINKS: readonly FooterLink[] = [
  { label: "Sites e e-commerce", href: builderHref("site") },
  { label: "Sistemas personalizados", href: homeAnchor("services") },
  { label: "Tráfego pago", href: builderHref("trafego") },
  { label: "Design e social media", href: builderHref("design") },
];

const PROJECT_LINKS: readonly FooterLink[] = [
  { label: "Todos os projetos", href: PROJECTS_PATH },
  { label: "SM Design", href: projectCaseHref("sm-design") },
  { label: "Kai Hikari", href: projectCaseHref("kai-hikari") },
];

const PLATFORM_LINKS: readonly FooterLink[] = [
  ...PLATFORMS.map((platform) => ({ label: platform.name, href: `/#${platform.id}` })),
  { label: "Security Control", href: homeAnchor("security") },
];

/** Footer (Fase 19; reorganizado na nova Home). Server Component: só o botão de preferências de
 * privacidade é cliente (`OpenConsentPreferencesButton`, um `<button>` que reabre o `ConsentBanner`).
 *
 * Contato: os canais REALMENTE configurados (`lib/contact/siteContact.ts`, ícone + texto). Sem canal,
 * a coluna mostra o caminho que existe (o Builder) — nunca um contato adivinhado. Redes sociais: só o
 * Instagram, e só se configurado (é um dos canais). */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  const channels = getContactChannels();

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.brandBlock}>
          <Link href="/" className={styles.brand}>
            <Image src="/logo-mark.png" alt="" width={40} height={52} className={styles.brandMark} />
            Upgrade
          </Link>
          <p className={styles.description}>{FOOTER_DESCRIPTION}</p>
          <Link href={BUILDER_PATH} className={styles.builderLink}>
            {MAIN_CTA_LABEL}
          </Link>
        </div>

        <nav className={styles.columns} aria-label="Rodapé">
          <FooterColumn title="Serviços" links={SERVICE_LINKS} />
          <FooterColumn title="Projetos" links={PROJECT_LINKS} />
          <FooterColumn title="Plataformas" links={PLATFORM_LINKS} />
          <div className={styles.column}>
            <p className={styles.columnTitle}>Contato</p>
            {channels.length > 0 ? (
              <ul className={styles.columnList} aria-label="Fale com a Upgrade">
                {channels.map((channel) => (
                  <li key={channel.kind}>
                    <a
                      href={channel.href}
                      className={styles.contact}
                      {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      aria-label={`${channel.label}: ${channel.display}${channel.external ? " (abre em nova aba)" : ""}`}
                    >
                      <ContactIcon kind={channel.kind} className={styles.contactIcon} />
                      <span>{channel.display}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className={styles.columnList}>
                <li>
                  <Link href={BUILDER_PATH} className={styles.link}>
                    Conte seu projeto pelo Builder
                  </Link>
                </li>
              </ul>
            )}
          </div>
        </nav>
      </div>

      <div className={styles.bottom}>
        <p className={styles.copy}>© {year} Agência Upgrade.</p>
        <nav className={styles.legal} aria-label="Links institucionais">
          <Link href={PRIVACY_PATH} className={styles.link}>
            Privacidade
          </Link>
          <OpenConsentPreferencesButton className={styles.link}>Preferências de privacidade</OpenConsentPreferencesButton>
        </nav>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly FooterLink[] }) {
  return (
    <div className={styles.column}>
      <p className={styles.columnTitle}>{title}</p>
      <ul className={styles.columnList}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={styles.link}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
