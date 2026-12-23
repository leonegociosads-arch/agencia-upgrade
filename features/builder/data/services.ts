import type { ServiceDefinition, ServiceId } from "../types";

// Fonte central dos 5 pilares — nunca espalhar nomes pelo projeto. O `id` nunca muda; os textos podem
// ser ajustados a qualquer momento.
export const SERVICES: Record<ServiceId, ServiceDefinition> = {
  site: {
    id: "site",
    name: "Sites e Lojas Virtuais",
    shortName: "Sites",
    label: "Criar ou melhorar meu site",
    shortDescription: "Sites, lojas virtuais, landing pages, catálogos e cardápios digitais.",
  },
  trafego: {
    id: "trafego",
    name: "Tráfego Pago",
    shortName: "Tráfego",
    label: "Atrair mais clientes",
    shortDescription: "Anúncios no Google, no Instagram e no Facebook para alcançar as pessoas certas.",
  },
  design: {
    id: "design",
    name: "Design e Social Media",
    shortName: "Design",
    label: "Fortalecer minha marca",
    shortDescription: "Identidade visual, redes sociais, criativos e edição de vídeos.",
  },
  sistemas: {
    id: "sistemas",
    name: "Sistemas Sob Medida",
    shortName: "Sistemas",
    label: "Organizar e controlar minha empresa",
    shortDescription: "Pedidos, produção, estoque, clientes e finanças em um sistema feito para a sua rotina.",
  },
  automacao: {
    id: "automacao",
    name: "Automação e Inteligência Artificial",
    shortName: "Automação",
    label: "Economizar tempo e automatizar tarefas",
    shortDescription: "Tarefas repetitivas, avisos e atendimento com menos trabalho manual.",
  },
};

export const SERVICE_IDS: ServiceId[] = ["site", "trafego", "design", "sistemas", "automacao"];
