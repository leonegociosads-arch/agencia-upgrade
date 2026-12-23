import type { ServiceId } from "@/features/builder/types";
import { builderHref, projectCaseHref } from "./homeLinks";

/**
 * Conteúdo das seções da Home criadas na 2.0 (`docs/UPGRADE-2.0.md`): problemas, sistemas, automação,
 * tipos de negócio e convite ao Builder. Regras: linguagem de cliente (sem termo técnico), nada de
 * promessa de resultado, e projeto real sempre separado de solução possível.
 */

export const PROBLEMS_CONTENT = {
  headline: "O que está travando a sua empresa?",
  support: "Comece pelo problema. Cada um tem um caminho, e você pode combinar mais de um.",
} as const;

export interface ProblemItem {
  title: string;
  text: string;
  service: ServiceId;
}

export const PROBLEMS: readonly ProblemItem[] = [
  { service: "trafego", title: "Preciso conseguir mais clientes", text: "Anúncios para alcançar as pessoas certas, com um destino claro para elas." },
  { service: "site", title: "Minha empresa não tem um site profissional", text: "Um lugar seu na internet para apresentar, vender e receber contatos." },
  { service: "design", title: "Minha marca não transmite a qualidade do que faço", text: "Uma identidade coerente do logo às redes sociais." },
  { service: "sistemas", title: "É difícil organizar os pedidos", text: "Cada pedido com etapa, responsável e situação à vista." },
  { service: "sistemas", title: "Dependo de muitas planilhas", text: "Informações em um só lugar, sem versões perdidas." },
  { service: "automacao", title: "A equipe repete as mesmas tarefas todo dia", text: "Avisos, lembretes e registros com menos trabalho manual." },
  { service: "sistemas", title: "O sistema que uso não atende", text: "Um sistema desenhado a partir da sua rotina." },
  { service: "automacao", title: "Minhas ferramentas não conversam entre si", text: "Informação que passa de uma para a outra sem copiar e colar." },
];

export const SYSTEMS_CONTENT = {
  eyebrow: "Sistemas sob medida",
  headline: "Um sistema que se adapta à sua empresa. Não o contrário.",
  support:
    "É uma ferramenta feita para a sua rotina: reúne pedidos, clientes, produção, estoque e finanças do jeito que a sua equipe trabalha, no computador e no celular.",
  areas: ["Pedidos e vendas", "Produção", "Estoque", "Clientes", "Agendamentos", "Finanças", "Equipe e permissões", "Relatórios"],
  demoLabel: "Exemplo ilustrativo, com pedidos fictícios",
  participationTitle: "Você participa do começo ao fim",
  participation: [
    { title: "Mostra a rotina", text: "Você conta como o trabalho acontece hoje e onde ele emperra." },
    { title: "Testa e opina", text: "Acompanha as telas e aprova cada parte antes da entrega." },
    { title: "Evolui aos poucos", text: "Dá para começar pelo essencial e avaliar novas funções depois." },
  ],
  compareTitle: "Sistema pronto ou sob medida?",
  compareSupport: "Os dois têm lugar. O melhor depende da sua rotina, e a Upgrade ajuda a avaliar.",
  compare: [
    { topic: "Para começar", ready: "Costuma ser mais rápido de colocar em uso.", custom: "Passa por conversa, desenvolvimento e testes." },
    { topic: "Forma de trabalhar", ready: "Sua empresa se ajusta às telas que já existem.", custom: "As telas seguem as etapas da sua empresa." },
    { topic: "Funções", ready: "Muitas prontas, nem sempre as que você precisa.", custom: "Só o que faz sentido para a sua operação." },
    { topic: "Mudanças", ready: "Dependem do que o fornecedor decide lançar.", custom: "São avaliadas e planejadas com você." },
    { topic: "Faz sentido quando", ready: "Sua rotina é parecida com a da maioria.", custom: "Você tem etapas próprias, ou o sistema atual já não atende." },
  ],
  note: "Todo projeto sob medida começa por uma análise do que é possível e do que vale a pena fazer.",
  cta: { label: "Quero organizar minha empresa", href: builderHref("sistemas") },
} as const;

export const AUTOMATION_CONTENT = {
  eyebrow: "Automação e inteligência artificial",
  headline: "Menos tarefa repetida. Mais tempo para o que importa.",
  support: "Site, sistema, automação e inteligência artificial fazem coisas diferentes. Veja os quatro trabalhando no mesmo pedido.",
  flowLabel: "Exemplo: uma loja que vende e produz por encomenda",
  flow: [
    { service: "site", role: "Site", title: "A loja recebe o pedido", text: "O cliente escolhe, paga e informa os detalhes." },
    { service: "sistemas", role: "Sistema", title: "O sistema organiza", text: "O pedido entra na fila e segue para a produção." },
    { service: "automacao", role: "Automação", title: "A automação avisa", text: "Equipe e cliente são avisados quando a etapa muda." },
    { service: "automacao", role: "Inteligência artificial", title: "O assistente ajuda a entender", text: "Você pergunta sobre as vendas e recebe um resumo para conferir." },
  ],
  beforeAfterTitle: "Na rotina, a diferença é esta",
  beforeAfter: [
    {
      task: "Perguntas que se repetem",
      before: "A equipe digita a mesma resposta várias vezes ao dia.",
      after: "As dúvidas comuns recebem a primeira resposta na hora, e a equipe assume quando precisa.",
    },
    {
      task: "Aviso de pedido pronto",
      before: "Alguém precisa lembrar de avisar cada cliente.",
      after: "O aviso sai quando o pedido muda de etapa.",
    },
    {
      task: "Relatório da semana",
      before: "Números espalhados, reunidos à mão.",
      after: "Os números chegam reunidos, prontos para você conferir.",
    },
  ],
  note: "Cada automação depende das ferramentas que você usa e é avaliada antes. As decisões continuam com a sua equipe.",
  cta: { label: "Quero economizar tempo", href: builderHref("automacao") },
} as const;

export const SEGMENTS_CONTENT = {
  headline: "Soluções para o seu tipo de negócio",
  support: "Escolha o seu e veja o que costuma ajudar. São possibilidades: o projeto é definido com você.",
  possibleLabel: "Soluções possíveis",
  realLabel: "Projeto da Upgrade",
  productLabel: "Produto próprio",
} as const;

/** Projeto real ou produto próprio ligado ao segmento, sempre com a situação verdadeira. */
export interface SegmentReference {
  kind: "project" | "product";
  name: string;
  status: string;
  text: string;
  href: string;
}

export interface Segment {
  id: string;
  name: string;
  solutions: readonly { service: ServiceId; text: string }[];
  references?: readonly SegmentReference[];
}

const SM: SegmentReference = {
  kind: "project",
  name: "SM Design",
  status: "Site no ar",
  text: "Loja virtual com personalização e painel de pedidos e produção.",
  href: projectCaseHref("sm-design"),
};
const MZR: SegmentReference = {
  kind: "project",
  name: "MZR Grafix",
  status: "Em desenvolvimento",
  text: "Loja virtual e painel de produção para uma marca de motocross.",
  href: "/#projetos",
};
const KAI: SegmentReference = {
  kind: "project",
  name: "Kai Hikari",
  status: "Projeto em finalização",
  text: "Cardápio digital com sacola, pedido e acompanhamento.",
  href: projectCaseHref("kai-hikari"),
};
const ELEVE_FOOD: SegmentReference = {
  kind: "product",
  name: "Eleve",
  status: "Publicado",
  text: "Pedidos, cardápio e operação do restaurante no mesmo painel.",
  href: "/#upgrade-negocios",
};
const ELEVE_AGENDA: SegmentReference = {
  kind: "product",
  name: "Eleve",
  status: "Agenda em teste",
  text: "A agenda para negócios com hora marcada está em fase de teste.",
  href: "/#upgrade-negocios",
};

export const SEGMENTS: readonly Segment[] = [
  {
    id: "restaurantes",
    name: "Restaurantes",
    solutions: [
      { service: "site", text: "Cardápio digital com pedido pelo celular" },
      { service: "sistemas", text: "Painel para acompanhar pedidos, cozinha e entregas" },
      { service: "trafego", text: "Anúncios para quem está na sua região" },
      { service: "design", text: "Artes para pratos, promoções e redes sociais" },
    ],
    references: [KAI, ELEVE_FOOD],
  },
  {
    id: "barbearias",
    name: "Barbearias",
    solutions: [
      { service: "site", text: "Página com serviços, equipe e agendamento" },
      { service: "automacao", text: "Lembrete de horário para reduzir esquecimentos" },
      { service: "design", text: "Identidade visual e conteúdo para o Instagram" },
      { service: "trafego", text: "Anúncios para preencher horários vagos" },
    ],
    references: [ELEVE_AGENDA],
  },
  {
    id: "saloes",
    name: "Salões de beleza",
    solutions: [
      { service: "sistemas", text: "Agenda por profissional, com histórico de cada cliente" },
      { service: "automacao", text: "Confirmação e lembrete de horário" },
      { service: "design", text: "Posts, vídeos editados e campanhas de datas especiais" },
      { service: "site", text: "Página com serviços e galeria de trabalhos" },
    ],
    references: [ELEVE_AGENDA],
  },
  {
    id: "graficas",
    name: "Gráficas",
    solutions: [
      { service: "site", text: "Loja com personalização e envio de arte" },
      { service: "sistemas", text: "Etapas da produção, da arte ao acabamento" },
      { service: "sistemas", text: "Controle de materiais e de prazos" },
      { service: "automacao", text: "Aviso ao cliente quando o pedido muda de etapa" },
    ],
    references: [SM],
  },
  {
    id: "lojas",
    name: "Lojas",
    solutions: [
      { service: "site", text: "Catálogo ou loja virtual com os seus produtos" },
      { service: "sistemas", text: "Estoque e vendas no mesmo lugar" },
      { service: "trafego", text: "Campanhas para a loja física e para a internet" },
      { service: "design", text: "Identidade, vitrines digitais e redes sociais" },
    ],
  },
  {
    id: "ecommerces",
    name: "E-commerces",
    solutions: [
      { service: "site", text: "Loja virtual nova ou melhoria da atual" },
      { service: "trafego", text: "Anúncios de produtos e campanhas sazonais" },
      { service: "sistemas", text: "Painel de pedidos, produção e envio" },
      { service: "automacao", text: "Avisos de pedido e ligação entre ferramentas" },
    ],
    references: [SM, MZR],
  },
  {
    id: "prestadores",
    name: "Prestadores de serviços",
    solutions: [
      { service: "site", text: "Página com serviços e pedido de orçamento" },
      { service: "trafego", text: "Anúncios para quem procura o seu serviço" },
      { service: "sistemas", text: "Clientes, orçamentos e trabalhos organizados" },
      { service: "automacao", text: "Lembrete de retorno para cada orçamento enviado" },
    ],
  },
  {
    id: "producao",
    name: "Empresas com produção",
    solutions: [
      { service: "sistemas", text: "Quadro com a etapa de cada trabalho" },
      { service: "sistemas", text: "Estoque de materiais com aviso de reposição" },
      { service: "automacao", text: "Avisos para a equipe quando uma etapa termina" },
      { service: "site", text: "Pedido que já chega completo, sem redigitar" },
    ],
    references: [SM],
  },
  {
    id: "atendimento",
    name: "Empresas de atendimento",
    solutions: [
      { service: "sistemas", text: "Histórico de cada cliente em um só lugar" },
      { service: "automacao", text: "Primeira resposta e direcionamento para a pessoa certa" },
      { service: "automacao", text: "Assistente para consultar informações da empresa" },
      { service: "sistemas", text: "Relatórios de atendimentos e prazos" },
    ],
  },
];

export const INVITE_CONTENT = {
  eyebrow: "Upgrade Builder",
  headline: "Monte o Upgrade da sua empresa em poucas perguntas.",
  support: "Você escolhe, responde o básico e vê um resumo do que entendemos. Só depois decide se quer enviar.",
  steps: ["Escolha por onde começar", "Responda poucas perguntas", "Revise, combine ou mude o que quiser"],
  exampleLabel: "Exemplo de resumo",
  exampleTitle: "O que entendemos do seu projeto",
  example:
    "Você quer organizar pedidos e vendas e acompanhar a produção. Hoje esse controle é feito em planilhas. O sistema seria usado por você e seus funcionários.",
  note: "Sem compromisso. O resumo ainda não é um orçamento.",
  pickLabel: "Ou comece direto por uma área",
} as const;
