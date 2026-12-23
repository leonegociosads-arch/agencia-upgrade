import type { BuilderAnswers, Question, QuestionOption } from "../types";

/** Sistemas Sob Medida — 4 ou 5 perguntas (`docs/UPGRADE-2.0.md`, Seção 3). */

function includes(answers: BuilderAnswers, questionId: string, optionId: string): boolean {
  const value = answers[questionId];
  return Array.isArray(value) ? value.includes(optionId) : value === optionId;
}

const SISTEMAS_NECESSIDADE: Question = {
  id: "sistemas_necessidade",
  service: "sistemas",
  title: "O que você gostaria de melhorar na sua empresa?",
  type: "multi_choice",
  required: true,
  options: [
    { id: "pedidos_vendas", label: "Organizar pedidos e vendas" },
    { id: "estoque", label: "Controlar estoque" },
    { id: "financeiro", label: "Controlar finanças" },
    { id: "clientes_atendimentos", label: "Organizar clientes e atendimentos" },
    { id: "funcionarios", label: "Gerenciar funcionários" },
    { id: "producao", label: "Organizar produção" },
    { id: "agendamentos", label: "Agendamentos" },
    { id: "centralizar_areas", label: "Centralizar várias áreas" },
    { id: "outra_necessidade", label: "Tenho outra necessidade" },
  ],
};

const SISTEMAS_CONTROLE_ATUAL: Question = {
  id: "sistemas_controle_atual",
  service: "sistemas",
  title: "Como você controla essas atividades hoje?",
  type: "single_choice",
  required: true,
  options: [
    { id: "planilhas", label: "Planilhas" },
    { id: "whatsapp_anotacoes", label: "WhatsApp e anotações" },
    { id: "ja_uso_sistema", label: "Já utilizo um sistema" },
    { id: "varios_sistemas", label: "Utilizo vários sistemas" },
    { id: "sem_controle", label: "Ainda não tenho um controle organizado" },
  ],
};

/** Só para quem já usa sistema: sem sistema, não faz sentido perguntar a limitação dele. */
const SISTEMAS_LIMITACAO: Question = {
  id: "sistemas_limitacao",
  service: "sistemas",
  title: "Qual é a principal limitação do que você usa hoje?",
  type: "single_choice",
  required: true,
  condition: (answers) =>
    answers.sistemas_controle_atual === "ja_uso_sistema" || answers.sistemas_controle_atual === "varios_sistemas",
  options: [
    { id: "faltam_funcionalidades", label: "Faltam funcionalidades" },
    { id: "dificil_utilizar", label: "É difícil de utilizar" },
    { id: "nao_integra", label: "Não se integra a outras ferramentas" },
    { id: "custos_inadequados", label: "Possui custos inadequados" },
    { id: "adaptar_processos", label: "Preciso adaptar meus processos ao sistema" },
  ],
};

const SISTEMAS_USUARIOS: Question = {
  id: "sistemas_usuarios",
  service: "sistemas",
  title: "Quem utilizaria o sistema?",
  type: "single_choice",
  required: true,
  options: [
    { id: "somente_eu", label: "Somente eu" },
    { id: "eu_funcionarios", label: "Eu e meus funcionários" },
    { id: "equipe_clientes", label: "Minha equipe e meus clientes" },
    { id: "varias_unidades", label: "Várias unidades da empresa" },
  ],
};

function sistemasRecursosOptions(answers: BuilderAnswers): QuestionOption[] {
  const somenteEu = answers.sistemas_usuarios === "somente_eu";
  const options: QuestionOption[] = [
    { id: "painel", label: "Painel de controle", description: "O que está acontecendo na empresa, em uma tela." },
    { id: "relatorios", label: "Relatórios" },
    { id: "celular", label: "Acesso pelo celular" },
  ];
  if (includes(answers, "sistemas_necessidade", "producao")) {
    options.push({ id: "etapas_producao", label: "Etapas da produção", description: "Acompanhar cada trabalho até a entrega." });
  }
  if (includes(answers, "sistemas_necessidade", "estoque")) {
    options.push({ id: "aviso_estoque", label: "Aviso de estoque baixo" });
  }
  if (includes(answers, "sistemas_necessidade", "agendamentos")) {
    options.push({ id: "agenda_online", label: "Agenda para marcar horários" });
  }
  if (!somenteEu) options.push({ id: "permissoes", label: "Permissões para funcionários", description: "Cada pessoa vê só o que precisa." });
  options.push({ id: "pagamentos", label: "Pagamentos" }, { id: "integracao", label: "Integração com outras ferramentas" });
  if (!somenteEu) options.push({ id: "acesso_clientes", label: "Acesso para clientes" });
  options.push({ id: "orientacao", label: "Preciso de orientação", description: "A Upgrade ajuda a definir.", exclusive: true });
  return options;
}

const SISTEMAS_RECURSOS: Question = {
  id: "sistemas_recursos",
  service: "sistemas",
  title: "O que você gostaria que seu sistema tivesse?",
  type: "multi_choice",
  required: true,
  options: sistemasRecursosOptions,
};

export const SISTEMAS_QUESTIONS: Question[] = [
  SISTEMAS_NECESSIDADE,
  SISTEMAS_CONTROLE_ATUAL,
  SISTEMAS_LIMITACAO,
  SISTEMAS_USUARIOS,
  SISTEMAS_RECURSOS,
];
