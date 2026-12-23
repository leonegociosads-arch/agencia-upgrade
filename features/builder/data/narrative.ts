/**
 * Frases do resumo em texto corrido ("Você quer organizar pedidos e vendas…"). Uma entrada por
 * pergunta; cada opção tem OU um trecho em `phrases` (entra na frase `lead … .`) OU uma frase inteira em
 * `sentences`. Nada é deduzido: sem resposta, sem frase (`logic/buildProjectNarrative.ts`).
 * `narrative.test.ts` exige que toda opção de toda pergunta esteja aqui.
 */
export interface NarrativeEntry {
  /** Começo da frase, completado pela lista de trechos. */
  lead?: string;
  phrases?: Readonly<Record<string, string>>;
  sentences?: Readonly<Record<string, string>>;
}

export const NARRATIVE: Readonly<Record<string, NarrativeEntry>> = {
  // ---------- Sites e Lojas Virtuais ----------
  site_tipo: {
    lead: "Você quer",
    phrases: {
      site_institucional: "um site para apresentar sua empresa",
      landing_page: "uma landing page focada em uma oferta",
      ecommerce: "uma loja virtual",
      catalogo_cardapio: "um catálogo ou cardápio digital",
      reformulacao: "melhorar o site que já tem",
      nao_sei: "um site e a nossa ajuda para escolher o melhor formato",
      sistema_plataforma: "uma plataforma com funções personalizadas",
    },
  },
  site_estrutura: {
    lead: "Quem visitar deve encontrar",
    phrases: {
      sobre_empresa: "a apresentação da empresa",
      servicos_produtos: "seus serviços ou produtos",
      portfolio_galeria: "um portfólio ou galeria de fotos",
      novidades_blog: "novidades ou um blog",
      localizacao_contato: "localização e contato",
      oferta_produto: "a apresentação do produto ou serviço",
      receber_contatos: "um jeito fácil de deixar contato",
      evento_lancamento: "as informações do evento ou lançamento",
      pagina_anuncios: "uma página pensada para quem vem dos anúncios",
      categorias_filtros: "produtos por categoria, com busca e filtros",
      variacoes_produto: "tamanhos, cores ou outras variações",
      produtos_personalizados: "produtos que podem ser personalizados",
      promocoes_destaques: "promoções e destaques",
      institucional_loja: "páginas sobre a loja, trocas e dúvidas",
      itens_categorias: "itens por categoria, com foto e preço",
      opcoes_adicionais: "adicionais, tamanhos ou combos",
      sobre_negocio: "informações do negócio, horários e localização",
    },
    sentences: { orientacao: "A organização das páginas será definida com a nossa ajuda." },
  },
  site_reforma: {
    lead: "As melhorias mais importantes são",
    phrases: {
      visual: "um visual mais atual",
      celular_velocidade: "um site melhor e mais rápido no celular",
      gerar_contatos: "mais contatos ou vendas",
      conteudo: "textos, fotos e páginas mais organizados",
      novas_funcoes: "funções que hoje não existem",
    },
    sentences: { orientacao: "Você quer que a Upgrade avalie o site atual e aponte o que melhorar." },
  },
  site_recursos: {
    lead: "O projeto deve ter",
    phrases: {
      apresentacao_contato: "apresentação e contato",
      formularios_leads: "formulários para receber contatos",
      agendamento_orcamento: "agendamento ou pedido de orçamento",
      integracoes_ferramentas: "integração com outras ferramentas",
      catalogo_pedidos: "catálogo e pedidos",
      pagamento_online: "pagamento online",
      area_cliente: "área do cliente",
      integracoes_estoque_pagamentos: "integração com estoque, pagamentos ou outros sistemas",
      controle_pedidos_producao: "controle interno de pedidos ou produção",
      pedido_whatsapp: "pedidos enviados pelo WhatsApp",
      pedido_no_site: "pedidos feitos no próprio site",
      atualizar_itens: "atualização de itens e preços por conta própria",
      login_area_restrita: "login e área restrita",
      painel_dashboard: "um painel de controle",
      pagamentos_assinaturas: "pagamentos ou assinaturas",
      integracao_outros_sistemas: "integração com outros sistemas",
    },
  },
  site_situacao: {
    sentences: {
      criar_do_zero: "O projeto começa do zero.",
      refazer: "Você já tem um site e quer refazê-lo.",
      melhorar_expandir: "Você já tem algo funcionando e quer melhorar ou expandir.",
    },
  },

  // ---------- Tráfego Pago ----------
  trafego_negocio: {
    lead: "Você quer divulgar",
    phrases: {
      negocio_local: "seu negócio local",
      delivery: "seu delivery",
      servicos: "seus serviços",
      ecommerce: "sua loja virtual",
      evento: "um evento",
      outro: "um negócio que vamos conhecer melhor na conversa",
    },
  },
  trafego_destino: {
    lead: "Os anúncios devem levar as pessoas",
    phrases: {
      whatsapp: "ao seu WhatsApp",
      site_landing_page: "ao seu site ou landing page",
      loja_virtual: "à sua loja virtual",
      delivery_plataforma: "à sua plataforma de pedidos",
    },
    sentences: { nao_sei: "O destino dos anúncios será definido com a nossa ajuda." },
  },
  trafego_experiencia: {
    sentences: {
      nunca_anunciei: "Será a primeira vez que você anuncia.",
      anunciei_algumas_vezes: "Você já anunciou algumas vezes.",
      anuncio_atualmente: "Você já anuncia atualmente.",
      anunciei_sem_resultado: "Você já anunciou, mas não teve bons resultados.",
    },
  },
  trafego_investimento: {
    lead: "O investimento mensal em anúncios, pago às plataformas e separado do serviço da Upgrade, seria de",
    phrases: {
      ate_1000: "até R$ 1.000",
      de_1000_a_3000: "R$ 1.000 a R$ 3.000",
      de_3000_a_5000: "R$ 3.000 a R$ 5.000",
      acima_5000: "mais de R$ 5.000",
    },
    sentences: { nao_sei: "O investimento em anúncios ainda será definido." },
  },

  // ---------- Design e Social Media ----------
  design_servico: {
    lead: "Sua marca precisa de",
    phrases: {
      identidade_visual: "identidade visual",
      design_redes_sociais: "design para redes sociais",
      gestao_social_media: "gestão das redes sociais",
      criativos_anuncios: "criativos para anúncios",
      edicao_video: "edição de vídeo",
      quero_combinar_servicos: "um pacote de serviços",
    },
  },
  identidade_situacao: {
    sentences: {
      sem_identidade: "Ela ainda não tem uma identidade definida.",
      basico_profissionalizar: "Ela tem algo básico, que você quer profissionalizar.",
      tenho_quero_renovar: "Ela já tem uma identidade, que você quer renovar.",
    },
  },
  identidade_escopo: {
    sentences: {
      identidade_essencial: "Você procura o essencial: logo, cores e tipografia.",
      identidade_completa: "Você procura uma identidade completa, com aplicações.",
      nao_sei_qual: "O tamanho da identidade será definido com a nossa ajuda.",
    },
  },
  design_formato: {
    lead: "Para as redes, você procura",
    phrases: {
      pacote_artes: "um pacote de artes",
      conteudo_recorrente: "conteúdo recorrente",
      campanha_especifica: "artes para uma campanha específica",
    },
  },
  social_necessidade: {
    lead: "Na gestão das redes, você precisa de",
    phrases: {
      planejamento_conteudo: "planejamento e conteúdo",
      criacao_recorrente: "criação de conteúdo recorrente",
      gestao_completa: "uma gestão mais completa",
    },
    sentences: { nao_sei: "O formato da gestão das redes será definido com a nossa ajuda." },
  },
  marca_identidade: {
    sentences: {
      sim: "Sua marca já possui identidade visual.",
      parcialmente: "Sua marca possui parte da identidade visual.",
      nao: "Sua marca ainda não possui identidade visual.",
    },
  },
  criativos_formato: {
    lead: "Os criativos serão em",
    phrases: { imagens: "imagem", videos: "vídeo", imagens_videos: "imagem e vídeo" },
  },
  criativos_material: {
    sentences: {
      tenho_tudo: "Você já tem os materiais da marca.",
      tenho_parte: "Você tem parte dos materiais da marca.",
      preciso_desenvolver: "Os materiais da marca precisam ser desenvolvidos.",
    },
  },
  video_material: {
    lead: "Os vídeos partem de",
    phrases: {
      videos_gravados: "vídeos que você já gravou",
      fotos_imagens: "fotos e imagens suas",
      videos_fotos: "vídeos e fotos seus",
      criar_materiais_graficos: "materiais gráficos",
    },
  },
  video_destino: {
    lead: "Eles serão usados em",
    phrases: {
      redes_sociais_reels: "redes sociais e Reels",
      anuncios: "anúncios",
      apresentacao_produto_servico: "apresentações de produto ou serviço",
      outro: "um formato que vamos entender na conversa",
    },
  },

  // ---------- Sistemas Sob Medida ----------
  sistemas_necessidade: {
    lead: "Você quer",
    phrases: {
      pedidos_vendas: "organizar pedidos e vendas",
      estoque: "controlar o estoque",
      financeiro: "controlar as finanças",
      clientes_atendimentos: "organizar clientes e atendimentos",
      funcionarios: "gerenciar funcionários",
      producao: "acompanhar a produção",
      agendamentos: "organizar agendamentos",
      centralizar_areas: "reunir várias áreas em um só lugar",
      outra_necessidade: "resolver uma necessidade específica, que vamos entender na conversa",
    },
  },
  sistemas_controle_atual: {
    sentences: {
      planilhas: "Hoje esse controle é feito em planilhas.",
      whatsapp_anotacoes: "Hoje esse controle é feito pelo WhatsApp e em anotações.",
      ja_uso_sistema: "Hoje você já utiliza um sistema.",
      varios_sistemas: "Hoje você utiliza vários sistemas.",
      sem_controle: "Hoje ainda não existe um controle organizado.",
    },
  },
  sistemas_limitacao: {
    sentences: {
      faltam_funcionalidades: "O principal problema é que faltam funcionalidades.",
      dificil_utilizar: "O principal problema é que ele é difícil de utilizar.",
      nao_integra: "O principal problema é que ele não conversa com outras ferramentas.",
      custos_inadequados: "O principal problema é o custo.",
      adaptar_processos: "O principal problema é ter que adaptar sua rotina ao sistema.",
    },
  },
  sistemas_usuarios: {
    lead: "O sistema seria usado por",
    phrases: {
      somente_eu: "você",
      eu_funcionarios: "você e seus funcionários",
      equipe_clientes: "sua equipe e seus clientes",
      varias_unidades: "várias unidades da empresa",
    },
  },
  sistemas_recursos: {
    lead: "Ele deve ter",
    phrases: {
      painel: "painel de controle",
      relatorios: "relatórios",
      celular: "acesso pelo celular",
      etapas_producao: "etapas da produção",
      aviso_estoque: "aviso de estoque baixo",
      agenda_online: "agenda para marcar horários",
      permissoes: "permissões para funcionários",
      pagamentos: "pagamentos",
      integracao: "integração com outras ferramentas",
      acesso_clientes: "acesso para clientes",
    },
    sentences: { orientacao: "Os recursos serão definidos com a nossa ajuda." },
  },

  // ---------- Automação e Inteligência Artificial ----------
  automacao_tempo: {
    lead: "O que mais toma seu tempo hoje é",
    phrases: {
      responder_clientes: "responder clientes",
      organizar_informacoes: "organizar informações",
      fazer_orcamentos: "fazer orçamentos",
      acompanhar_pedidos: "acompanhar pedidos",
      atualizar_planilhas: "atualizar planilhas",
      gerar_relatorios: "gerar relatórios",
      enviar_lembretes: "enviar lembretes",
      outras_tarefas: "fazer outras tarefas repetitivas",
    },
  },
  automacao_alvo: {
    lead: "Você gostaria de automatizar",
    phrases: {
      atendimento: "o atendimento",
      comercial: "o processo comercial",
      agendamentos: "os agendamentos",
      notificacoes: "as notificações",
      dados: "a organização de dados",
      administrativo: "processos administrativos",
      integracao: "a troca de informações entre ferramentas",
      assistente: "consultas do dia a dia, com um assistente inteligente",
    },
  },
  automacao_canais: {
    lead: "Seus clientes falam com você por",
    phrases: {
      whatsapp: "WhatsApp",
      instagram_facebook: "Instagram ou Facebook",
      site: "site ou loja virtual",
      email: "e-mail",
      telefone_presencial: "telefone ou pessoalmente",
    },
  },
  automacao_ferramentas: {
    lead: "Você já utiliza",
    phrases: {
      whatsapp: "WhatsApp",
      planilhas: "planilhas",
      sistema_gestao: "sistema de gestão",
      loja_virtual: "loja virtual",
      crm: "CRM",
      outras: "outras ferramentas",
    },
    sentences: { nenhuma: "Você ainda não utiliza nenhuma ferramenta específica." },
  },
  automacao_ajuda: {
    lead: "A automação entraria para",
    phrases: {
      auxiliar_equipe: "auxiliar sua equipe",
      tarefas_repetitivas: "executar tarefas repetitivas",
      conectar_ferramentas: "conectar suas ferramentas",
      interpretar_informacoes: "ajudar a interpretar informações",
      parte_processo: "automatizar parte de um processo",
    },
    sentences: { entender_possibilidades: "Você quer entender quais possibilidades existem para a sua empresa." },
  },
};

export const NARRATIVE_CLOSING =
  "A equipe da Upgrade analisará essas necessidades para recomendar a solução mais adequada. Este resumo ainda não é um orçamento.";
