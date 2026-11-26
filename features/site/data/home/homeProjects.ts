import { PROJECT_CASES } from "@/features/projects/data/projects";
import type { ProjectCase, ProjectImage, ProjectMediaConfig } from "@/features/projects/types";
import type { HomePortfolioTarget } from "@/lib/analytics/events";
import type { HomeStatus } from "./types";
import { builderHref, projectCaseHref } from "./homeLinks";

/**
 * Cases da seção "Projetos que não ficam só na ideia." (nova Home, 26/11/2026).
 *
 * SM Design e Kai Hikari reaproveitam os dados CONFERIDOS de `/projetos`
 * (`features/projects/data/projects.ts`, fontes em `docs/PROJECTS-CASES.md`): necessidade, solução,
 * recursos e capturas reais. Só a categoria muda (a do briefing). Cada card leva ao case completo
 * em `/projetos#<slug>`; nenhum leva ao site do cliente (o do Kai Hikari está em finalização).
 *
 * MZR Grafix é novo e está EM DESENVOLVIMENTO (repositório próprio, não publicado — conferido no
 * `CLAUDE.md`/`README.md` do projeto em 26/11/2026). Por isso: selo "Em desenvolvimento", recursos
 * descritos como "em construção", nenhum link ao vivo, nenhuma página de case, e a mídia é a logo
 * real da marca (`public/assets/projects/mzr-grafix/`, convertida do arquivo oficial sem distorção)
 * no lugar das capturas que ainda não existem. [PENDENTE — CAPTURA REAL] em `docs/CONTENT-TODO.md`.
 *
 * Novo case: um item a mais aqui (e, se tiver página, o case em `projects.ts`).
 */

export interface HomeProjectCaptureMedia {
  kind: "capture";
  config: ProjectMediaConfig;
}

/** Placeholder elegante e identificado: a logo oficial da marca sobre a cor da identidade. */
export interface HomeProjectBrandMedia {
  kind: "brand";
  logo: ProjectImage;
  /** Texto visível que diz o que falta (nunca finge ser a tela do site). */
  pendingNote: string;
}

export interface HomeProject {
  slug: Exclude<HomePortfolioTarget, "all">;
  index: string;
  name: string;
  category: string;
  status: HomeStatus;
  need: string;
  solution: string;
  /** Até 4 recursos reais, só o nome (o detalhe fica no case completo). */
  highlights: readonly string[];
  /** Rótulo da lista de recursos ("Recursos" ou "Em construção"). */
  highlightsLabel: string;
  media: HomeProjectCaptureMedia | HomeProjectBrandMedia;
  /** Cor da marca do cliente (só brilho e detalhes; o resto é Design System Upgrade). */
  accent: string;
  cta: { label: string; href: string };
}

function fromCase(slug: "sm-design" | "kai-hikari"): ProjectCase {
  const found = PROJECT_CASES.find((project) => project.slug === slug);
  if (!found) throw new Error(`Case "${slug}" não existe em features/projects/data/projects.ts`);
  return found;
}

const sm = fromCase("sm-design");
const kai = fromCase("kai-hikari");

export const HOME_PROJECTS: readonly HomeProject[] = [
  {
    slug: "sm-design",
    index: "01",
    name: sm.name,
    category: "E-commerce e gestão de produção",
    status: sm.liveLinkStatus === "active" ? "live" : "finalizing",
    need: sm.context.need,
    solution: sm.context.solution,
    // Títulos de `screen`/`backstage` do case (todos conferidos).
    highlights: ["Filtros em sequência", "Personalização com preço na hora", "Carrinho e pagamento online", "Painel administrativo"],
    highlightsLabel: "Recursos",
    media: { kind: "capture", config: sm.media },
    accent: sm.accent,
    cta: { label: "Ver o case completo", href: projectCaseHref(sm.slug) },
  },
  {
    slug: "kai-hikari",
    index: "02",
    name: kai.name,
    category: "Cardápio digital premium",
    status: kai.liveLinkStatus === "active" ? "live" : "finalizing",
    need: kai.context.need,
    solution: kai.context.solution,
    highlights: ["Cardápio por categorias", "Ficha do prato", "Entrega ou retirada", "Acompanhamento do pedido"],
    highlightsLabel: "Recursos",
    media: { kind: "capture", config: kai.media },
    accent: kai.accent,
    cta: { label: "Ver o case completo", href: projectCaseHref(kai.slug) },
  },
  {
    slug: "mzr-grafix",
    index: "03",
    name: "MZR Grafix",
    category: "E-commerce e experiência digital",
    status: "development",
    need: "Uma marca nova de gráficos para motocross e enduro, herdeira da Zóin Racing, precisava estrear no digital com a mesma personalidade da identidade visual.",
    solution:
      "Uma loja virtual com a identidade da marca do catálogo ao checkout, e um painel para a equipe acompanhar pedidos e produção.",
    // Existe no código do projeto (README/CLAUDE.md), ainda sem publicação: por isso "Em construção".
    highlights: ["Identidade visual aplicada ao site", "Catálogo, carrinho e checkout", "Painel de produção e pedidos"],
    highlightsLabel: "Em construção",
    media: {
      kind: "brand",
      logo: {
        src: "/assets/projects/mzr-grafix/logo-horizontal-branco.webp",
        width: 720,
        height: 210,
        alt: "Logo da MZR Grafix: as letras MZR e GRAFIX com o olho verde da marca no centro.",
      },
      pendingNote: "As telas reais da loja entram aqui quando ela for publicada.",
    },
    accent: "#00ff12",
    cta: { label: "Quero uma loja assim", href: builderHref("site") },
  },
];
