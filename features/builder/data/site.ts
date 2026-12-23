import { countVisible, getNextUnanswered } from "../logic/linearFlow";
import type { BuilderAnswers, Question, QuestionOption } from "../types";

const SITE_TIPO_OPTIONS: QuestionOption[] = [
  {
    id: "site_institucional",
    label: "Site Institucional",
    description: "Para apresentar sua empresa, seus serviços e seus contatos.",
  },
  {
    id: "landing_page",
    label: "Landing Page",
    description: "Uma página única, focada em uma oferta, produto ou serviço.",
  },
  {
    id: "ecommerce",
    label: "Loja Virtual / E-commerce",
    description: "Produtos, carrinho, pagamento e pedidos pela internet.",
  },
  {
    id: "catalogo_cardapio",
    label: "Catálogo ou Cardápio Digital",
    description: "Para mostrar produtos ou pratos e facilitar o pedido.",
  },
  {
    id: "reformulacao",
    label: "Melhorar o site que já tenho",
    description: "Seu site já existe, mas precisa de um visual ou de funções melhores.",
  },
  {
    id: "nao_sei",
    label: "Ainda não sei",
    description: "A Upgrade ajuda a identificar o formato ideal.",
  },
];

/**
 * Opção APOSENTADA na 2.0: sistema virou um serviço próprio (`data/sistemas.ts`). Só reaparece quando
 * a resposta guardada já é ela (sessão ou lead do fluxo 1), para o rótulo, a edição e o resumo
 * continuarem certos — ninguém novo consegue escolhê-la.
 */
const SITE_TIPO_LEGACY_SISTEMA: QuestionOption = {
  id: "sistema_plataforma",
  label: "Plataforma / Sistema",
  description: "Área do cliente, login, painel, automações ou funções personalizadas.",
};

function siteTipoOptions(answers: BuilderAnswers): QuestionOption[] {
  return answers.site_tipo === SITE_TIPO_LEGACY_SISTEMA.id ? [...SITE_TIPO_OPTIONS, SITE_TIPO_LEGACY_SISTEMA] : SITE_TIPO_OPTIONS;
}

/** Tipos que têm a pergunta de estrutura (os demais pulam: ver `docs/UPGRADE-2.0.md`, Seção 3). */
const TIPOS_COM_ESTRUTURA = ["site_institucional", "landing_page", "ecommerce", "catalogo_cardapio"];

function siteEstruturaOptions(answers: BuilderAnswers): QuestionOption[] {
  const orientacao: QuestionOption = { id: "orientacao", label: "Quero ajuda para definir", exclusive: true };
  switch (answers.site_tipo) {
    case "site_institucional":
      return [
        { id: "sobre_empresa", label: "Apresentação da empresa" },
        { id: "servicos_produtos", label: "Serviços ou produtos" },
        { id: "portfolio_galeria", label: "Portfólio ou galeria de fotos" },
        { id: "novidades_blog", label: "Novidades ou blog" },
        { id: "localizacao_contato", label: "Localização e contato" },
        orientacao,
      ];
    case "landing_page":
      return [
        { id: "oferta_produto", label: "Apresentar um produto ou serviço" },
        { id: "receber_contatos", label: "Receber contatos de interessados" },
        { id: "evento_lancamento", label: "Divulgar um evento ou lançamento" },
        { id: "pagina_anuncios", label: "Receber quem vem dos anúncios" },
        orientacao,
      ];
    case "ecommerce":
      return [
        { id: "categorias_filtros", label: "Produtos por categoria, com busca e filtros" },
        { id: "variacoes_produto", label: "Tamanhos, cores ou outras variações" },
        { id: "produtos_personalizados", label: "Produtos personalizados pelo cliente" },
        { id: "promocoes_destaques", label: "Promoções e destaques" },
        { id: "institucional_loja", label: "Páginas sobre a loja, trocas e dúvidas" },
        orientacao,
      ];
    case "catalogo_cardapio":
      return [
        { id: "itens_categorias", label: "Itens por categoria, com foto e preço" },
        { id: "opcoes_adicionais", label: "Adicionais, tamanhos ou combos" },
        { id: "promocoes_destaques", label: "Promoções e destaques" },
        { id: "sobre_negocio", label: "Sobre o negócio, horários e localização" },
        orientacao,
      ];
    default:
      return [];
  }
}

function siteRecursosOptions(answers: BuilderAnswers): QuestionOption[] {
  const tipo = answers.site_tipo as string | undefined;
  switch (tipo) {
    case "landing_page":
    case "site_institucional":
    case "reformulacao":
      return [
        { id: "apresentacao_contato", label: "Somente apresentação e contato" },
        { id: "formularios_leads", label: "Formulários ou captação de leads" },
        { id: "agendamento_orcamento", label: "Agendamento ou solicitação de orçamento" },
        { id: "integracoes_ferramentas", label: "Integrações com outras ferramentas" },
      ];
    case "ecommerce":
      return [
        { id: "catalogo_pedidos", label: "Catálogo e pedidos" },
        { id: "pagamento_online", label: "Pagamento online" },
        { id: "area_cliente", label: "Área do cliente" },
        { id: "integracoes_estoque_pagamentos", label: "Integrações com estoque, pagamentos ou outros sistemas" },
        { id: "controle_pedidos_producao", label: "Controle interno de pedidos ou produção" },
      ];
    case "catalogo_cardapio":
      return [
        { id: "pedido_whatsapp", label: "Pedidos enviados pelo WhatsApp" },
        { id: "pedido_no_site", label: "Pedidos feitos no próprio site" },
        { id: "pagamento_online", label: "Pagamento online" },
        { id: "atualizar_itens", label: "Atualizar itens e preços por conta própria" },
        { id: "controle_pedidos_producao", label: "Controle interno de pedidos ou produção" },
      ];
    case "sistema_plataforma":
      return [
        { id: "login_area_restrita", label: "Login / área restrita" },
        { id: "painel_dashboard", label: "Painel ou dashboard" },
        { id: "pagamentos_assinaturas", label: "Pagamentos ou assinaturas" },
        { id: "integracao_outros_sistemas", label: "Integração com outros sistemas" },
      ];
    default:
      return [];
  }
}

const SITE_TIPO: Question = {
  id: "site_tipo",
  service: "site",
  title: "Do que você precisa?",
  type: "single_choice",
  options: siteTipoOptions,
  required: true,
};

const SITE_ESTRUTURA: Question = {
  id: "site_estrutura",
  service: "site",
  title: "O que o visitante precisa encontrar?",
  type: "multi_choice",
  options: siteEstruturaOptions,
  required: true,
  condition: (answers) => TIPOS_COM_ESTRUTURA.includes(answers.site_tipo as string),
};

const SITE_REFORMA: Question = {
  id: "site_reforma",
  service: "site",
  title: "O que você quer melhorar no seu site?",
  type: "multi_choice",
  options: [
    { id: "visual", label: "Visual mais atual e profissional" },
    { id: "celular_velocidade", label: "Funcionar melhor e mais rápido no celular" },
    { id: "gerar_contatos", label: "Gerar mais contatos ou vendas" },
    { id: "conteudo", label: "Textos, fotos e organização das páginas" },
    { id: "novas_funcoes", label: "Incluir funções que hoje não existem" },
    { id: "orientacao", label: "Quero uma avaliação da Upgrade", exclusive: true },
  ],
  required: true,
  condition: (answers) => answers.site_tipo === "reformulacao",
};

const SITE_RECURSOS: Question = {
  id: "site_recursos",
  service: "site",
  title: "O que esse projeto precisa ter?",
  type: "multi_choice",
  options: siteRecursosOptions,
  required: true,
  // SE site_tipo = "Ainda não sei" → não mostrar (nenhuma pergunta técnica extra).
  condition: (answers) => answers.site_tipo !== undefined && answers.site_tipo !== "nao_sei",
};

const SITE_SITUACAO: Question = {
  id: "site_situacao",
  service: "site",
  title: "Em que situação está esse projeto?",
  type: "single_choice",
  options: [
    { id: "criar_do_zero", label: "Vou criar do zero" },
    { id: "refazer", label: "Já tenho um site e quero refazer" },
    { id: "melhorar_expandir", label: "Já tenho algo funcionando e quero melhorar / expandir" },
  ],
  required: true,
  // Quem escolheu "Melhorar o site que já tenho" já respondeu isto na primeira pergunta.
  condition: (answers) => answers.site_tipo !== "reformulacao",
};

/**
 * Perguntas de Site na ordem em que são feitas. Toda pergunta dependente vem DEPOIS da pergunta de que
 * depende (a invalidação em cascata é de passagem única).
 */
export const SITE_QUESTIONS: Question[] = [SITE_TIPO, SITE_ESTRUTURA, SITE_REFORMA, SITE_RECURSOS, SITE_SITUACAO];

/** Próxima pergunta do caminho, ou `null` quando ele está completo. */
export function getNextSiteQuestion(answers: BuilderAnswers): Question | null {
  return getNextUnanswered(SITE_QUESTIONS, answers);
}

export function estimateSiteTotalSteps(answers: BuilderAnswers): number {
  // Antes da primeira resposta, conta o caminho mais comum — assim a barra não recua depois dela.
  if (answers.site_tipo === undefined) return 4;
  return countVisible(SITE_QUESTIONS, answers);
}
