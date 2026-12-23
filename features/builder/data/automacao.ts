import type { Question } from "../types";

/** Automação e Inteligência Artificial — 4 ou 5 perguntas (`docs/UPGRADE-2.0.md`, Seção 3). */

const AUTOMACAO_TEMPO: Question = {
  id: "automacao_tempo",
  service: "automacao",
  title: "O que mais consome seu tempo atualmente?",
  type: "multi_choice",
  required: true,
  options: [
    { id: "responder_clientes", label: "Responder clientes" },
    { id: "organizar_informacoes", label: "Organizar informações" },
    { id: "fazer_orcamentos", label: "Fazer orçamentos" },
    { id: "acompanhar_pedidos", label: "Acompanhar pedidos" },
    { id: "atualizar_planilhas", label: "Atualizar planilhas" },
    { id: "gerar_relatorios", label: "Gerar relatórios" },
    { id: "enviar_lembretes", label: "Enviar lembretes" },
    { id: "outras_tarefas", label: "Outras tarefas repetitivas" },
  ],
};

const AUTOMACAO_ALVO: Question = {
  id: "automacao_alvo",
  service: "automacao",
  title: "O que você gostaria de automatizar?",
  type: "multi_choice",
  required: true,
  options: [
    { id: "atendimento", label: "Atendimento" },
    { id: "comercial", label: "Processo comercial", description: "Do primeiro contato até a venda." },
    { id: "agendamentos", label: "Agendamentos" },
    { id: "notificacoes", label: "Notificações", description: "Avisos para a equipe ou para os clientes." },
    { id: "dados", label: "Organização de dados" },
    { id: "administrativo", label: "Processos administrativos" },
    { id: "integracao", label: "Integração entre ferramentas" },
    { id: "assistente", label: "Assistente inteligente para minha empresa" },
  ],
};

/** Só quando a pessoa quer automatizar o atendimento. */
const AUTOMACAO_CANAIS: Question = {
  id: "automacao_canais",
  service: "automacao",
  title: "Por onde seus clientes falam com você?",
  type: "multi_choice",
  required: true,
  condition: (answers) => Array.isArray(answers.automacao_alvo) && answers.automacao_alvo.includes("atendimento"),
  options: [
    { id: "whatsapp", label: "WhatsApp" },
    { id: "instagram_facebook", label: "Instagram ou Facebook" },
    { id: "site", label: "Site ou loja virtual" },
    { id: "email", label: "E-mail" },
    { id: "telefone_presencial", label: "Telefone ou pessoalmente" },
  ],
};

const AUTOMACAO_FERRAMENTAS: Question = {
  id: "automacao_ferramentas",
  service: "automacao",
  title: "Quais ferramentas você já utiliza?",
  type: "multi_choice",
  required: true,
  options: [
    { id: "whatsapp", label: "WhatsApp" },
    { id: "planilhas", label: "Planilhas" },
    { id: "sistema_gestao", label: "Sistema de gestão" },
    { id: "loja_virtual", label: "Loja virtual" },
    { id: "crm", label: "CRM", description: "Ferramenta para acompanhar clientes e vendas." },
    { id: "outras", label: "Outras ferramentas" },
    { id: "nenhuma", label: "Nenhuma ferramenta específica", exclusive: true },
  ],
};

const AUTOMACAO_AJUDA: Question = {
  id: "automacao_ajuda",
  service: "automacao",
  title: "Como gostaria que a automação ajudasse sua empresa?",
  type: "single_choice",
  required: true,
  options: [
    { id: "auxiliar_equipe", label: "Auxiliando minha equipe" },
    { id: "tarefas_repetitivas", label: "Executando tarefas repetitivas" },
    { id: "conectar_ferramentas", label: "Conectando minhas ferramentas" },
    { id: "interpretar_informacoes", label: "Ajudando a interpretar informações" },
    { id: "parte_processo", label: "Automatizando parte de um processo" },
    { id: "entender_possibilidades", label: "Preciso entender quais possibilidades existem" },
  ],
};

export const AUTOMACAO_QUESTIONS: Question[] = [
  AUTOMACAO_TEMPO,
  AUTOMACAO_ALVO,
  AUTOMACAO_CANAIS,
  AUTOMACAO_FERRAMENTAS,
  AUTOMACAO_AJUDA,
];
