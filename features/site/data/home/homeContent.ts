import { SERVICES } from "@/features/builder/data/services";
import type { Differential, FaqItem, ProcessStep, ServicePath } from "./types";
import { MAIN_CTA_LABEL, builderHref, homeAnchor } from "./homeLinks";

/**
 * Copy da nova Home (briefing do dono, 26/11/2026). Os textos de título, apoio, cards, processo,
 * FAQ e CTA são os do briefing, literalmente. O que NÃO veio no briefing (microcopy de orientação e
 * os exemplos dos diferenciais) está marcado com "microcopy" e só usa fatos conferidos:
 * `docs/PROJECTS-CASES.md` (SM Design e Kai Hikari) e o próprio Builder.
 *
 * Separado dos componentes para a direção de arte futura poder trocar composição e motion sem tocar
 * em texto, e o texto ser revisado sem abrir JSX.
 */

export const HERO_CONTENT = {
  eyebrow: "Marketing e tecnologia",
  headline: "O próximo nível",
  headlineComplement: "da sua empresa.",
  subheadline: "Marketing, tecnologia e soluções inteligentes para sua empresa vender mais, trabalhar melhor e crescer.",
  primaryCta: { label: MAIN_CTA_LABEL, href: builderHref() },
  secondaryCta: { label: "Conheça nossas soluções", href: homeAnchor("services") },
  note: "Conte o que você precisa em poucas perguntas. Sem compromisso.",
  /** As cinco frentes, numa linha curta. */
  capabilities: ["Sites", "Tráfego pago", "Design", "Sistemas", "Automação e IA"],
} as const;

export const NEEDS_CONTENT = {
  headline: "Cinco frentes. Um projeto do seu tamanho.",
  support: "Contrate só o que precisa agora, ou combine. Uma empresa pequena pode começar por uma única frente.",
  note: "Cada cartão abre o Builder já na área certa. Você pode somar outras depois.",
} as const;

/** As cinco frentes (mesmos ids e nomes do Builder). Cada cartão abre o Builder já no serviço. */
export const SERVICE_PATHS: readonly ServicePath[] = [
  {
    id: "site",
    category: SERVICES.site.name,
    title: "Sua empresa pronta para ser encontrada",
    description: "Sites, lojas virtuais, páginas de venda, catálogos e cardápios digitais, novos ou refeitos.",
    cta: SERVICES.site.label,
    href: builderHref("site"),
  },
  {
    id: "trafego",
    category: SERVICES.trafego.name,
    title: "Mais gente certa chegando até você",
    description: "Anúncios no Google, no Instagram e no Facebook, planejados para o seu público e a sua região.",
    cta: SERVICES.trafego.label,
    href: builderHref("trafego"),
  },
  {
    id: "design",
    category: SERVICES.design.name,
    title: "Uma marca que mostra o seu valor",
    description: "Identidade visual, redes sociais, criativos para anúncios e edição dos vídeos que você já gravou.",
    cta: SERVICES.design.label,
    href: builderHref("design"),
  },
  {
    id: "sistemas",
    category: SERVICES.sistemas.name,
    title: "A empresa inteira sob controle",
    description: "Pedidos, produção, estoque, clientes e finanças em um sistema desenhado para a sua rotina.",
    cta: SERVICES.sistemas.label,
    href: builderHref("sistemas"),
  },
  {
    id: "automacao",
    category: SERVICES.automacao.name,
    title: "O trabalho repetitivo no automático",
    description: "Avisos, lembretes, primeiras respostas e relatórios com menos trabalho manual.",
    cta: SERVICES.automacao.label,
    href: builderHref("automacao"),
  },
];

export const PORTFOLIO_CONTENT = {
  headline: "Projetos que não ficam só na ideia.",
  support: "Lojas, cardápios e painéis feitos para negócios reais, cada um com a situação em que está hoje.",
  allProjectsCta: "Ver todos os projetos",
} as const;

export const DIFFERENTIALS_CONTENT = {
  eyebrow: "A diferença está nos detalhes",
  headline: "Seu negócio não é igual aos outros. Seu projeto também não precisa ser.",
  support:
    "Não acreditamos que toda empresa precise da mesma solução. Desenvolvemos experiências digitais que consideram a identidade da marca, as necessidades dos clientes e os processos de cada negócio.",
} as const;

/** Exemplos (microcopy): só recursos conferidos em `docs/PROJECTS-CASES.md`. */
export const DIFFERENTIALS: readonly Differential[] = [
  {
    title: "Identidade própria",
    text: "Design pensado para a personalidade e os objetivos de cada marca.",
    example: "No Kai Hikari, a abertura em 3D usa o símbolo da própria casa.",
  },
  {
    title: "Além da aparência",
    text: "Projetos que podem integrar vendas, pedidos, agendamentos e gestão.",
    example: "Na SM Design, pedido, pagamento e produção seguem no mesmo fluxo.",
  },
  {
    title: "Experiência intuitiva",
    text: "Interfaces planejadas para facilitar a vida de quem usa.",
    example: "Na SM Design, filtros em sequência levam cada piloto ao kit da própria moto.",
  },
  {
    title: "Atenção à segurança",
    text: "Práticas de desenvolvimento seguro e uma infraestrutura própria de monitoramento em implantação.",
    example: "O Upgrade Security Control, nossa central de monitoramento, está em implantação.",
  },
];

/**
 * Upgrade Security Control. Só a copy do briefing + as 3 capacidades. Proibido (briefing, Seção 05):
 * dizer que nenhum site pode ser invadido, que impede qualquer ataque, que identifica pessoas ou uso
 * de IA com certeza, que todos os sites já estão protegidos ou que bloqueios automáticos estão ativos.
 * Também não entram números internos (testes, cenários) nem detalhes de arquitetura.
 */
export const SECURITY_CONTENT = {
  eyebrow: "Tecnologia própria Upgrade",
  headline: "Um bom projeto precisa de atenção também depois que entra no ar.",
  support:
    "Estamos desenvolvendo nossa própria central de monitoramento de segurança, o Upgrade Security Control, para identificar comportamentos suspeitos e organizar alertas e incidentes dos sites acompanhados pela agência.",
  status: "Tecnologia em implantação.",
  capabilities: [
    {
      title: "Monitoramento de atividades suspeitas",
      text: "Os sinais dos sites acompanhados chegam a uma central separada, que destaca comportamentos fora do padrão.",
    },
    {
      title: "Análise e classificação de incidentes",
      text: "Eventos relacionados viram um incidente com nível de risco, para a equipe priorizar o que importa.",
    },
    {
      title: "Alertas e histórico para investigação",
      text: "A equipe é avisada, e cada incidente guarda o histórico e as evidências para a investigação.",
    },
  ],
  /** Legenda obrigatória da visualização: nada ali é evento real. */
  demoLabel: "Demonstração com dados fictícios",
} as const;

export const PLATFORMS_CONTENT = {
  eyebrow: "Produtos próprios",
  headline: "Também criamos os nossos próprios produtos.",
} as const;

export const PROCESS_CONTENT = {
  headline: "Da primeira conversa ao seu projeto no ar.",
  cta: { label: MAIN_CTA_LABEL, href: builderHref() },
} as const;

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    number: "01",
    title: "Conte o que você precisa",
    text: "Pelo Builder ou atendimento direto, você apresenta sua ideia e seus principais objetivos.",
  },
  { number: "02", title: "Entendemos o projeto", text: "Analisamos as necessidades, avaliamos possibilidades e alinhamos o escopo." },
  {
    number: "03",
    title: "Você recebe uma proposta",
    text: "Apresentamos entregas, condições, investimento e previsão de prazo.",
  },
  {
    number: "04",
    title: "Desenvolvemos e validamos",
    text: "O projeto passa por criação, desenvolvimento, testes e aprovações combinadas.",
  },
  {
    number: "05",
    title: "Seu projeto ganha vida",
    text: "Realizamos a entrega ou publicação e alinhamos o suporte previsto na contratação.",
  },
];

/** FAQ da 2.0. O Builder não calcula valor nem prazo: nenhuma resposta promete o contrário. */
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "combinar",
    question: "Posso combinar serviços?",
    answer: "Sim. Você pode escolher uma frente ou juntar várias no mesmo projeto, como loja virtual, anúncios e controle de pedidos.",
  },
  {
    id: "um-servico",
    question: "Posso contratar só um site ou só um design?",
    answer: "Sim. Cada serviço pode ser contratado sozinho. Se depois fizer sentido, você soma outros.",
  },
  {
    id: "tecnologia",
    question: "Preciso entender de tecnologia?",
    answer: "Não. Você explica o que acontece na sua empresa e o que gostaria de melhorar. A parte técnica fica com a Upgrade.",
  },
  {
    id: "sistema-personalizado",
    question: "O que é um sistema personalizado?",
    answer:
      "É uma ferramenta feita para a rotina da sua empresa. Em vez de se adaptar a telas prontas, você usa etapas, campos e relatórios que combinam com o seu trabalho.",
  },
  {
    id: "melhorar-sistema",
    question: "Já uso um sistema. Posso melhorar o que tenho?",
    answer:
      "Podemos avaliar. Às vezes vale ligar o sistema atual a outras ferramentas, às vezes vale criar só a parte que falta, e às vezes vale trocar. A resposta depende do que o seu sistema permite.",
  },
  {
    id: "integrar",
    question: "Vocês integram ferramentas que já uso?",
    answer: "Quando a ferramenta permite, sim. Verificamos isso antes de propor a solução.",
  },
  {
    id: "automatizar",
    question: "O que posso automatizar?",
    answer: "Tarefas que se repetem e seguem uma regra: avisos, lembretes, primeiras respostas, organização de informações e relatórios.",
  },
  {
    id: "desenvolvimento",
    question: "Como funciona o desenvolvimento?",
    answer: "Entendemos a necessidade, apresentamos uma proposta com o que será entregue, desenvolvemos por etapas e você aprova antes da entrega.",
  },
  {
    id: "depois-de-enviar",
    question: "O que acontece depois que envio meu projeto?",
    answer: "A equipe da Upgrade analisa suas respostas e entra em contato pelos dados que você informou para entender os detalhes.",
  },
  {
    id: "alterar",
    question: "Posso alterar minhas escolhas?",
    answer: "Sim. Antes de enviar, você pode editar, remover ou somar serviços. Depois, os ajustes são combinados na conversa.",
  },
  {
    id: "custo",
    question: "Quanto custa e quanto tempo leva?",
    answer: "Depende do tipo de projeto e do que ele precisa ter. Valor e previsão de prazo fazem parte da proposta, depois que entendemos a sua necessidade.",
  },
];

export const FINAL_CTA_CONTENT = {
  eyebrow: "Próximo passo",
  headline: "Qual é o próximo nível da sua empresa?",
  support:
    "Vender mais, organizar a casa ou ganhar tempo: conte o que você precisa e a Upgrade ajuda a encontrar o caminho.",
  note: "Poucas perguntas. Sem compromisso.",
  contactLead: "Prefere conversar diretamente?",
  contactCta: "Fale com a Upgrade.",
} as const;

/** Rodapé: descrição curta da marca (microcopy, a partir do posicionamento do briefing). */
export const FOOTER_DESCRIPTION =
  "Marketing, tecnologia e soluções inteligentes para sua empresa vender mais, trabalhar melhor e crescer.";
