import type { HomePlatformId } from "@/lib/analytics/events";
import type { HomeStatus } from "./types";

/**
 * Plataformas próprias (briefing, Seção 06). Cada funcionalidade tem um STATUS conferido na
 * documentação do próprio projeto em 26/11/2026 — nunca apresentar como disponível o que não está:
 *
 * Upgrade Negócios (`upgrade-negocios/PRODUCT.md` e `docs/estado.md`, atualizado em 24/10/2026):
 * - em uso: pedidos do site chegando ao painel com aviso, cardápio editado pelo painel, horário e
 *   pausas, relatórios por período — é o painel do restaurante Kai Hikari (`PRODUCT.md`: "Cada
 *   cliente tem o próprio site, em outro projeto (hoje `kaihikari`), ligado a esta plataforma");
 * - em validação: estoque e mercadorias (pronto e testado, desligado no Kai Hikari até o
 *   restaurante entregar as fichas);
 * - em teste: agendamento (primeira versão);
 * - planejado: custos, margens e gestão financeira (não constam como feitos em `docs/estado.md`).
 *
 * Prospekta (`Prospekta/CLAUDE.md` e `docs/2.0/README.md`): pesquisa no mapa, análise de presença
 * digital, prioridade comercial e organização em funil estão prontos e em uso pela equipe da Upgrade;
 * a versão para clientes (contas, planos) tem base pronta, mas o acesso de clientes ainda depende de
 * configuração — por isso "Em uso interno", sem preço, plano ou link de cadastro.
 *
 * Nenhuma das duas tem página própria ainda: o CTA "Conhecer o …" abre os detalhes no próprio card
 * (sem link quebrado). Quando a landing page existir, basta preencher `href` — o componente vira link.
 */

export interface PlatformFeature {
  label: string;
  status: HomeStatus;
}

export interface Platform {
  id: HomePlatformId;
  name: string;
  status: HomeStatus;
  headline: string;
  description: string;
  features: readonly PlatformFeature[];
  /** Texto que o CTA revela (situação atual, em linguagem de cliente). */
  details: readonly string[];
  cta: string;
  /** Landing page própria — vazio até ela existir (nunca uma rota inventada). */
  href?: string;
}

export const PLATFORMS: readonly Platform[] = [
  {
    id: "upgrade-negocios",
    name: "Upgrade Negócios",
    status: "development",
    headline: "Seu negócio, mais organizado. Suas decisões, mais claras.",
    description:
      "Uma plataforma em desenvolvimento para reunir soluções de vendas, cardápios digitais, agendamentos e gestão em um único ambiente.",
    features: [
      { label: "Cardápio digital", status: "in_use" },
      { label: "Gestão de pedidos", status: "in_use" },
      { label: "Indicadores e relatórios", status: "in_use" },
      { label: "Gestão operacional", status: "in_use" },
      { label: "Estoque e mercadorias", status: "validating" },
      { label: "Agendamentos", status: "testing" },
      { label: "Controle de custos", status: "planned" },
      { label: "Margens de lucro", status: "planned" },
      { label: "Gestão financeira", status: "planned" },
    ],
    details: [
      "O painel do restaurante Kai Hikari já funciona nesta plataforma: os pedidos do site chegam na hora, com aviso, e o próprio restaurante edita o cardápio, os horários e acompanha os relatórios.",
      "Os módulos novos são liberados por negócio, só depois de testados. A página própria do Upgrade Negócios está em preparação.",
    ],
    cta: "Conhecer o Upgrade Negócios",
  },
  {
    id: "prospekta",
    name: "Prospekta",
    status: "internal",
    headline: "Novas oportunidades começam com os clientes certos.",
    description:
      "Uma ferramenta de prospecção desenvolvida para ajudar freelancers, agências e prestadores de serviços a encontrar empresas e identificar oportunidades comerciais.",
    features: [
      { label: "Pesquisa de negócios por nicho e cidade", status: "internal" },
      { label: "Indicadores sobre presença digital", status: "internal" },
      { label: "Organização de oportunidades", status: "internal" },
      { label: "Apoio à prospecção comercial", status: "internal" },
    ],
    details: [
      "Hoje o Prospekta é usado pela equipe da Upgrade na prospecção comercial: encontra empresas, mostra como está a presença digital de cada uma e organiza as oportunidades.",
      "A versão para freelancers, agências e prestadores de serviços está em preparação, assim como a página própria do Prospekta.",
    ],
    cta: "Conhecer o Prospekta",
  },
];
