import type { BuilderAnswers, ServiceId } from "../types";

/** Respostas confirmadas por serviço (ausente = serviço não está no projeto). */
export type ConfirmedAnswers = Partial<Record<ServiceId, BuilderAnswers>>;

export interface RecommendationRule {
  /** Gravado no lead quando aceito — nunca reaproveitar com outro sentido. */
  id: string;
  /** Serviço cujas respostas motivam a sugestão. */
  source: ServiceId;
  /** Serviço sugerido. */
  target: ServiceId;
  /** Por que estamos sugerindo, a partir do que a pessoa respondeu. Sem promessa e sem pressão. */
  reason: string;
  applies: (answers: BuilderAnswers) => boolean;
}

function has(answers: BuilderAnswers, questionId: string, ...optionIds: string[]): boolean {
  const value = answers[questionId];
  const list = Array.isArray(value) ? value : value === undefined ? [] : [value];
  return optionIds.some((id) => list.includes(id));
}

/** Em ordem de relevância: a primeira que se aplica é a mostrada. */
export const RECOMMENDATION_RULES: readonly RecommendationRule[] = [
  {
    id: "site_operacao_sistemas",
    source: "site",
    target: "sistemas",
    reason: "Você quer controlar pedidos ou estoque. Um sistema pode receber o que chega pelo site e organizar o trabalho da equipe.",
    applies: (a) => has(a, "site_recursos", "controle_pedidos_producao", "integracoes_estoque_pagamentos", "painel_dashboard"),
  },
  {
    id: "sistemas_manual_automacao",
    source: "sistemas",
    target: "automacao",
    reason: "Hoje parte do controle é feita à mão. Avisos e atualizações podem acontecer sozinhos, junto com o sistema.",
    applies: (a) => has(a, "sistemas_controle_atual", "planilhas", "whatsapp_anotacoes"),
  },
  {
    id: "sistemas_atendimento_automacao",
    source: "sistemas",
    target: "automacao",
    reason: "Você quer organizar atendimentos ou horários. Lembretes e respostas mais comuns podem ser automatizados.",
    applies: (a) => has(a, "sistemas_necessidade", "clientes_atendimentos", "agendamentos"),
  },
  {
    id: "automacao_dados_sistemas",
    source: "automacao",
    target: "sistemas",
    reason: "Suas informações estão em planilhas ou espalhadas. Um sistema pode reunir tudo e deixar a automação mais simples.",
    applies: (a) =>
      has(a, "automacao_ferramentas", "planilhas", "nenhuma") &&
      (has(a, "automacao_tempo", "acompanhar_pedidos", "organizar_informacoes", "atualizar_planilhas") || has(a, "automacao_alvo", "dados")),
  },
  {
    id: "trafego_whatsapp_automacao",
    source: "trafego",
    target: "automacao",
    reason: "Seus anúncios vão levar pessoas ao WhatsApp. Parte das primeiras respostas pode ser automatizada para ninguém ficar esperando.",
    applies: (a) => has(a, "trafego_destino", "whatsapp"),
  },
  {
    id: "trafego_destino_site",
    source: "trafego",
    target: "site",
    reason: "Quem clica no anúncio precisa chegar a uma boa página. Podemos criar ou melhorar esse destino.",
    applies: (a) => has(a, "trafego_destino", "site_landing_page", "loja_virtual", "nao_sei"),
  },
  {
    id: "design_criativos_trafego",
    source: "design",
    target: "trafego",
    reason: "Você pediu peças para anúncios. Também podemos cuidar das campanhas em que elas vão aparecer.",
    applies: (a) => has(a, "design_servico", "criativos_anuncios"),
  },
  {
    id: "design_marca_site",
    source: "design",
    target: "site",
    reason: "Uma marca nova ou renovada pode ganhar um site com a mesma identidade.",
    applies: (a) => has(a, "design_servico", "identidade_visual"),
  },
  {
    id: "site_anuncios_trafego",
    source: "site",
    target: "trafego",
    reason: "Você quer receber contatos ou vender pelo site. Anúncios podem ajudar as pessoas certas a chegar até ele.",
    applies: (a) => has(a, "site_estrutura", "pagina_anuncios", "receber_contatos") || has(a, "site_reforma", "gerar_contatos") || has(a, "site_tipo", "ecommerce"),
  },
];
