import type { Differential, FaqItem, ProcessStep, ServicePath } from "./types";
import { builderHref, homeAnchor } from "./homeLinks";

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
  eyebrow: "Agência criativa & tecnologia",
  headline: "Sua ideia merece mais do que um site comum.",
  headlineComplement: "Merece um Upgrade.",
  subheadline:
    "Desenvolvemos sites, lojas virtuais e sistemas personalizados que unem design, tecnologia e estratégia. Também ajudamos empresas a crescer com tráfego pago, identidade visual e conteúdo.",
  primaryCta: { label: "Começar meu projeto", href: builderHref() },
  secondaryCta: { label: "Explorar projetos", href: homeAnchor("projects") },
  note: "Conte o que você precisa em poucas etapas. Sem compromisso.",
  /** Microcopy: as frentes da agência, numa linha (o que o visitante procura, sem jargão). */
  capabilities: ["Sites", "Lojas virtuais", "Sistemas sob medida", "Tráfego pago", "Identidade visual", "Social media"],
} as const;

export const NEEDS_CONTENT = {
  headline: "O que você quer tirar do papel?",
  support:
    "Seja para criar uma presença digital, desenvolver uma ideia ou conquistar mais clientes, encontramos o caminho certo para o seu negócio.",
  /** Microcopy: o que acontece ao clicar (Builder contextualizado). */
  note: "Cada caminho abre o Builder da Upgrade já na área certa. Você pode somar outros serviços depois.",
} as const;

/**
 * Os 4 caminhos. Sites, tráfego e design abrem o Builder com o serviço já escolhido. Sistemas ainda
 * não têm um caminho próprio no Builder (pendência registrada em `docs/DECISIONS.md`): o card abre o
 * Builder na escolha de serviços, e a dica mostra onde a ideia de sistema já cabe hoje (o serviço
 * "Criar ou melhorar meu site" tem a opção "Plataforma / Sistema", com login, painel e integrações).
 */
export const SERVICE_PATHS: readonly ServicePath[] = [
  {
    id: "site",
    category: "Sites e e-commerce",
    title: "Preciso de um site",
    description: "Sites institucionais, lojas virtuais, landing pages, cardápios digitais e agendamentos.",
    cta: "Explorar soluções",
    href: builderHref("site"),
  },
  {
    id: "sistemas",
    category: "Sistemas personalizados",
    title: "Tenho uma ideia de sistema",
    description: "Plataformas, aplicações web, ferramentas de gestão e produtos digitais desenvolvidos sob medida.",
    cta: "Tirar minha ideia do papel",
    href: builderHref(),
    hint: "No Builder, escolha “Criar ou melhorar meu site” e depois “Plataforma / Sistema”.",
  },
  {
    id: "trafego",
    category: "Tráfego pago",
    title: "Quero atrair mais clientes",
    description: "Campanhas e estratégias para alcançar as pessoas certas e gerar oportunidades para seu negócio.",
    cta: "Conhecer tráfego pago",
    href: builderHref("trafego"),
  },
  {
    id: "design",
    category: "Design e social media",
    title: "Quero valorizar minha marca",
    description: "Identidade visual, design, conteúdo para redes sociais, criativos e edição de vídeos.",
    cta: "Conhecer soluções criativas",
    href: builderHref("design"),
  },
];

export const PORTFOLIO_CONTENT = {
  headline: "Projetos que não ficam só na ideia.",
  support:
    "Cada negócio tem seus desafios. Conheça algumas das soluções que desenvolvemos para transformar necessidades em experiências digitais.",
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
  eyebrow: "Tecnologia que também criamos",
  headline: "Desenvolvemos soluções para desafios que vão além de um site.",
} as const;

export const PROCESS_CONTENT = {
  headline: "Da primeira conversa ao seu projeto no ar.",
  cta: { label: "Começar meu projeto", href: builderHref() },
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

/**
 * FAQ do briefing. "O Builder mostra o preço na hora?": conferido em 26/11/2026 — o Builder NÃO
 * calcula valor (a única faixa em reais é o investimento mensal em anúncios que o próprio cliente
 * informa em Tráfego), então a resposta do briefing vale como está.
 */
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "programar",
    question: "Preciso saber programar para desenvolver um sistema?",
    answer:
      "Não. Você pode apresentar sua ideia e explicar o problema que deseja resolver. A Upgrade ajuda a avaliar as possibilidades e estruturar uma proposta de desenvolvimento.",
  },
  {
    id: "segmentos",
    question: "Vocês trabalham com diferentes segmentos?",
    answer:
      "Podemos avaliar projetos de comércio, alimentação, serviços, profissionais liberais e negócios digitais. Cada proposta considera as necessidades específicas do projeto.",
  },
  {
    id: "funcionalidades",
    question: "Meu site pode ter agendamento, pedidos ou área administrativa?",
    answer: "Sim. Essas funcionalidades podem ser desenvolvidas conforme as necessidades e o escopo contratado.",
  },
  {
    id: "servicos-separados",
    question: "Posso contratar apenas design ou tráfego pago?",
    answer: "Sim. Os serviços podem ser contratados separadamente ou combinados.",
  },
  {
    id: "custo",
    question: "Quanto custa desenvolver um site ou sistema?",
    answer:
      "O investimento depende do tipo de projeto, das funcionalidades e da complexidade. Após entender sua necessidade, preparamos uma proposta.",
  },
  {
    id: "prazo",
    question: "Quanto tempo leva para ficar pronto?",
    answer: "O prazo varia conforme o escopo. A previsão é definida durante a elaboração da proposta.",
  },
  {
    id: "preco-builder",
    question: "O Builder mostra o preço na hora?",
    answer: "O Builder ajuda a organizar as informações do seu projeto e facilita a elaboração de uma proposta personalizada.",
  },
];

export const FINAL_CTA_CONTENT = {
  eyebrow: "O próximo projeto pode ser o seu",
  headline: "Toda grande ideia precisa de um primeiro passo.",
  support:
    "Seja um site, uma loja virtual, um sistema próprio ou uma estratégia para crescer, conte para nós o que você tem em mente.",
  note: "Poucas perguntas. Sem compromisso.",
  contactLead: "Prefere conversar diretamente?",
  contactCta: "Fale com a Upgrade.",
} as const;

/** Rodapé: descrição curta da marca (microcopy, a partir do posicionamento do briefing). */
export const FOOTER_DESCRIPTION =
  "Agência criativa e de tecnologia. Sites, lojas virtuais, sistemas sob medida, tráfego pago, identidade visual e conteúdo.";
