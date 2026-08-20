import { Client, Campaign, AILog, Conversation, ServiceItem, Appointment, Tenant, UserAccount, BarberTeamMember, BarberActivityLog, BlockedPeriod } from './types';

export const INITIAL_BLOCKED_PERIODS: BlockedPeriod[] = [
  {
    id: 'bp-1',
    title: 'Férias Coletivas do Salão',
    startDate: '2026-08-20',
    endDate: '2026-08-25',
    reason: 'Manutenção da estrutura e férias de inverno da equipe.',
    scope: 'ALL',
    active: true,
  },
  {
    id: 'bp-2',
    title: 'Festa de Aniversário SpaceCut',
    startDate: '2026-09-12',
    endDate: '2026-09-12',
    reason: 'Evento interno e confraternização.',
    scope: 'ALL',
    active: true,
  },
];

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: 'tenant-spacecut',
    name: 'SpaceCut Elite Grooming',
    slug: 'spacecut-elite',
    logo: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=120&auto=format&fit=crop&q=80',
    plan: 'Elite',
    monthlyPrice: 299.00,
    status: 'ATIVO',
    ownerName: 'Mestre Barbeiro',
    ownerEmail: 'mestre@spacecut.com.br',
    createdAt: '2025-01-15',
    barbersCount: 3,
    maxBarbers: 15,
    monthlyRevenue: 38450,
  },
  {
    id: 'tenant-dompedro',
    name: 'Salão Dom Pedro',
    slug: 'dom-pedro',
    logo: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=120&auto=format&fit=crop&q=80',
    plan: 'Pro',
    monthlyPrice: 199.00,
    status: 'ATIVO',
    ownerName: 'Pedro Henrique Santos',
    ownerEmail: 'pedro@dompedrobarber.com',
    createdAt: '2025-03-10',
    barbersCount: 5,
    maxBarbers: 6,
    monthlyRevenue: 24800,
  },
  {
    id: 'tenant-vipgrooming',
    name: 'VIP Grooming Studio',
    slug: 'vip-grooming',
    logo: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=120&auto=format&fit=crop&q=80',
    plan: 'Básico',
    monthlyPrice: 99.00,
    status: 'PAUSADO',
    ownerName: 'Rafael Guimarães',
    ownerEmail: 'rafael@vipgrooming.com',
    createdAt: '2025-05-20',
    barbersCount: 2,
    maxBarbers: 3,
    monthlyRevenue: 12500,
  },
  {
    id: 'tenant-retrocut',
    name: 'Salão Retrô Cut (Cancelado)',
    slug: 'retro-cut',
    logo: 'https://images.unsplash.com/photo-1517832606589-715006d3020e?w=120&auto=format&fit=crop&q=80',
    plan: 'Pro',
    monthlyPrice: 199.00,
    status: 'CANCELADO',
    ownerName: 'Bruno Alcantara',
    ownerEmail: 'bruno@retrocut.com.br',
    createdAt: '2025-02-10',
    barbersCount: 1,
    maxBarbers: 6,
    monthlyRevenue: 0,
  },
];

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'user-super-admin',
    name: 'Carlos Amorim (SaaS Admin)',
    email: 'admin@saasplatform.com',
    role: 'SUPER_ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    phone: '+55 11 99999-0000',
    initialPassword: 'Admin123!SaaS',
    active: true,
  },
  {
    id: 'user-owner-spacecut',
    name: 'Mestre Barbeiro (Dono)',
    email: 'mestre@spacecut.com.br',
    role: 'DONO_BARBEARIA',
    tenantId: 'tenant-spacecut',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    phone: '+55 11 98888-1111',
    initialPassword: 'SpaceCut2026!Master',
    active: true,
  },
  {
    id: 'user-barber-marcos',
    name: 'Marcos Andrade (Barbeiro)',
    email: 'marcos@spacecut.com.br',
    role: 'BARBEIRO',
    tenantId: 'tenant-spacecut',
    barberId: 'barber-marcos',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    phone: '+55 11 97777-2222',
    initialPassword: 'Marcos123!Cut',
    active: true,
  },
  {
    id: 'user-barber-lucas',
    name: 'Lucas Silva (Barbeiro)',
    email: 'lucas@spacecut.com.br',
    role: 'BARBEIRO',
    tenantId: 'tenant-spacecut',
    barberId: 'barber-lucas',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    phone: '+55 11 96666-3333',
    initialPassword: 'Lucas123!Cut',
    active: true,
  },
  {
    id: 'user-owner-retrocut',
    name: 'Bruno Alcantara (Retrô Cut - Cancelado)',
    email: 'bruno@retrocut.com.br',
    role: 'DONO_BARBEARIA',
    tenantId: 'tenant-retrocut',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    phone: '+55 11 95555-4444',
    initialPassword: 'Retro123!Cancel',
    active: true,
  },
];

export const INITIAL_BARBERS: BarberTeamMember[] = [
  {
    id: 'barber-mestre',
    tenantId: 'tenant-spacecut',
    name: 'Mestre Barbeiro',
    email: 'mestre@spacecut.com.br',
    phone: '+55 11 98888-1111',
    specialty: 'Especialista Fade & Barbaterapia',
    commissionRate: 60,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    active: true,
    userAccountId: 'user-owner-spacecut',
  },
  {
    id: 'barber-marcos',
    tenantId: 'tenant-spacecut',
    name: 'Marcos Andrade',
    email: 'marcos@spacecut.com.br',
    phone: '+55 11 97777-2222',
    specialty: 'Cortes Clássicos & Penteados Executive',
    commissionRate: 50,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    active: true,
    userAccountId: 'user-barber-marcos',
  },
  {
    id: 'barber-lucas',
    tenantId: 'tenant-spacecut',
    name: 'Lucas Silva',
    email: 'lucas@spacecut.com.br',
    phone: '+55 11 96666-3333',
    specialty: 'Especialista Barba Terapia & Pigmentação',
    commissionRate: 45,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    active: true,
    userAccountId: 'user-barber-lucas',
  },
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'leonardo-vansini',
    name: 'Leonardo Vansini',
    email: 'leo.vansini@email.com',
    phone: '+55 (11) 98765-4321',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDSW3o1uzF_tn52NQ1GBT2llPl3OGsYajBJ8tvnKTWuX9TETXgONfk4U2Lfb_kfcLb6JHE-LZJnBMjCKUf6DsAcf7a6IFM7iFPkkYtx5CQdjEKuccBMlJNb4WOyA_ur7h1AxHzjBJqvXCMQt065r_v95FjmSoTwcVZHunaCRPRQkgcdclG0d9x4RsVO8f2ulnHm1TAzebveBHg47YnEZALhrpougz3QlNQ_J-DCAx5P9fc4_-pZjFcDbQ',
    isVip: true,
    status: 'ativo',
    lastVisit: '22 Fev 2024',
    lastService: 'Corte Clássico + Barba Terapia',
    frequency: 'A cada 15 dias',
    totalSpend: 2840,
    cutsCount: 14,
    daysToReturn: 12,
    birthday: '14 de Março',
    birthdayDaysAway: 12,
    tags: ['Cerveja IPA', 'Fuma Charuto', 'Degradê Navalhado'],
    favoriteStyle: 'Disfarçado Navalhado',
    drinkPreference: 'Cerveja IPA',
    preferredBarber: 'Mestre Barbeiro',
    aiChurnRisk: 'baixo',
    aiSuggestedAction: 'Lembrar de aniversário na próxima semana. Sugerir horário na véspera para ele estar alinhado.',
    aiWhatsappDraft: 'Fala Leo! Vi que seu aniversário é semana que vem, dia 14. Parabéns antecipado, meu amigo! 🥃 Que tal dar aquele trato no visual pro final de semana? Tenho um horário livre quinta às 18h. A primeira IPA é por minha conta. Confirmo?',
    technicalNotes: [
      {
        id: 'n1',
        category: 'corte',
        title: 'Corte',
        content: 'Sempre máquina zero na lateral (High Fade). No topo, gosta de bastante textura, usar tesoura dentada. Penteia para a direita.',
        pinned: true,
      },
      {
        id: 'n2',
        category: 'barba',
        title: 'Barba',
        content: 'Pele sensível no pescoço. Usar sempre toalha quente extra e balm pós-barba da linha premium.',
        pinned: true,
      },
      {
        id: 'n3',
        category: 'bebida',
        title: 'Bebida',
        content: 'Aceita sempre um espresso logo que chega. Durante o corte, prefere água com gás.',
        pinned: false,
      },
    ],
    visitHistory: [
      {
        id: 'v1',
        date: '22 Fev 2024',
        service: 'Corte Clássico + Barba Terapia',
        price: 180,
        paymentMethod: 'Cartão de Crédito',
        barber: 'Mestre Barbeiro',
        isLatest: true,
        photos: [
          'https://lh3.googleusercontent.com/aida-public/AB6AXuBRpPomz-pcHhd0Ss4W5UkQ6_T-LMBXGBpFX1mYs6frFY1wIWwTccsJ3lEENfoO2bF-mr7DtGLGiyWM-rdfbfCIjR2HuAky4tnb04dSaj-AVFcYWLCMP1R440svgmNT0YXoXpAL0xrixcZXwIXNwYyGDYGSCGwF3H0eSv1foucHemxwF3de53tO2I5jhZrakuSXEVgeBmxeTfSEZIpmTolBNS9JAhd2MJS5QhtpRIdnMboeDzN-xYYAyQ',
          'https://lh3.googleusercontent.com/aida-public/AB6AXuDG1GzAHBXSZcFws49fkAgISb8JGLavClOQvrGQjKZQsIxqcfME0Mm8JQvISUP6TO8HPDsHaGmf-hbdGOFn43sdMlag1JY-CE6_yLr3gHHuOTcWXfvi1w3vZ4iK-H87o9BC1GcGOKFt9sGrVIndrrwtHqjP1r-3TtcNNuvUNdY7XSXH87exwLwxnMVYHpfC5csR_XeXBYaz19QrpyAiYbqa4Syu-T7uoXA_f0P8geVclkLqESLGdTJP_g'
        ]
      },
      {
        id: 'v2',
        date: '03 Jan 2024',
        service: 'Corte Clássico',
        price: 100,
        paymentMethod: 'PIX',
        barber: 'Mestre Barbeiro',
        isLatest: false,
      }
    ]
  },
  {
    id: 'carlos-mendes',
    name: 'Carlos Mendes',
    email: 'carlos.mendes@email.com',
    phone: '+55 11 99123-4567',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMccLpLaqlxZn5ChZAhmTMrhkRF2PvtYN2MH6F5J2_Fi7rrZdM1Ubs8kCzNJkuQhwuv3JmhKI89lv2DmBo8H8Gu1-UDYIzLqQk9pbsyF52Basppgg31bnmzXdTye70CgmkTgKnc-LMrCOxwCsTirn9nUeUHBgK8MT5O2QrCIhk19sD7Ch0aZWO-0vyapFOQorLI0wu8c__eFY4GbPLpQ4yF85WDtBFczjF9jdI6bLy8NNYHnHbPx8qqA',
    isVip: true,
    status: 'ativo',
    lastVisit: 'Ontem',
    lastService: 'Corte + Barba',
    frequency: 'A cada 15 dias',
    totalSpend: 2450,
    cutsCount: 18,
    daysToReturn: 14,
    birthday: '28 de Outubro',
    birthdayDaysAway: 82,
    tags: ['Whisky', 'Executive Fade', 'Reserva Fixa'],
    favoriteStyle: 'Executive Fade',
    drinkPreference: 'Whisky 12 Anos',
    preferredBarber: 'Mestre Barbeiro',
    aiChurnRisk: 'baixo',
    aiSuggestedAction: 'Agradecer a visita de ontem e solicitar avaliação de 5 estrelas no Google.',
    aiWhatsappDraft: 'Fala Carlos, vi que esteve ontem na SpaceCut! Deu tudo certo com o atendimento? Curtiu o resultado? Se puder nos avaliar com 5 estrelas, ajuda demais o canal!',
    technicalNotes: [
      {
        id: 'cn1',
        category: 'corte',
        title: 'Corte',
        content: 'Fade médio bem trabalhado na navalha, mantendo o topo mais longo e penteado para trás.',
        pinned: true
      }
    ],
    visitHistory: [
      {
        id: 'cv1',
        date: 'Ontem',
        service: 'Corte + Barba',
        price: 180,
        paymentMethod: 'Cartão de Crédito',
        barber: 'Mestre Barbeiro',
        isLatest: true
      }
    ]
  },
  {
    id: 'ricardo-lima',
    name: 'Ricardo Lima',
    email: 'ricardo.lima@email.com',
    phone: '+55 11 98765-4321',
    avatar: '',
    isVip: false,
    status: 'em_risco',
    lastVisit: 'Há 52 dias',
    lastService: 'Corte Máquina',
    frequency: 'Irregular',
    totalSpend: 380,
    cutsCount: 4,
    daysToReturn: -7,
    birthday: '05 de Junho',
    birthdayDaysAway: 300,
    tags: ['Máquina Zero', 'Cerveja Pilsen'],
    favoriteStyle: 'Militar Rente',
    drinkPreference: 'Cerveja Pilsen',
    preferredBarber: 'Marcos Andrade',
    aiChurnRisk: 'alto',
    aiSuggestedAction: 'Enviar mensagem de reativação com cupom de 15% de desconto para retorno imediato.',
    aiWhatsappDraft: 'Fala Ricardo, beleza? Notamos que faz mais de 50 dias do seu último corte! Liberamos 15% OFF exclusivo pra você alinhar o visual essa semana. Bora agendar?',
    technicalNotes: [],
    visitHistory: [
      {
        id: 'rv1',
        date: 'Há 52 dias',
        service: 'Corte Máquina',
        price: 70,
        paymentMethod: 'PIX',
        barber: 'Marcos Andrade',
        isLatest: true
      }
    ]
  },
  {
    id: 'thiago-silva',
    name: 'Thiago Silva',
    email: 'thiago.silva@email.com',
    phone: 'Instagram: @thsilva',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcw1OyoXiG3TlT6t7VDf2kVpG2qUIW37S5_CBsjwx47nFuX8Zo1fzlKdRK9503-wPkJvLUB6FHbQBc6T8N-Vzxb2XG_RPmClslXpBrFk61CROWSB0s4gfM_y_iZNtR0o2-1CY8SO25XbtTlFMb5p7Mb9fYAc5IO1fIH-AmRQFdqjpMkrL5g35odKaBstSRCIka6QBDxo9zWzF59-Hmj10zErg7SbAMsaTIpfnodhkZ8Ry3trOoOeQHPg',
    isVip: false,
    status: 'novo',
    lastVisit: 'Hoje',
    lastService: 'Primeira Visita (Textured Crop)',
    frequency: 'Primeiro atendimento',
    totalSpend: 95,
    cutsCount: 1,
    daysToReturn: 20,
    birthday: '12 de Setembro',
    birthdayDaysAway: 36,
    tags: ['Novo Cliente', 'Textured Crop', 'Redes Sociais'],
    favoriteStyle: 'Textured Crop',
    drinkPreference: 'Água com Gás',
    preferredBarber: 'Mestre Barbeiro',
    aiChurnRisk: 'baixo',
    aiSuggestedAction: 'Enviar fluxo de Boas-vindas Premium após 1 hora do término do serviço.',
    aiWhatsappDraft: 'Olá Thiago, bem-vindo à SpaceCut! Esperamos que tenha curtido a experiência. Conta com a gente pro visual estar sempre alinhado.',
    technicalNotes: [],
    visitHistory: [
      {
        id: 'tv1',
        date: 'Hoje',
        service: 'Corte Textured Crop',
        price: 95,
        paymentMethod: 'PIX',
        barber: 'Mestre Barbeiro',
        isLatest: true
      }
    ]
  },
  {
    id: 'lucas-fernandes',
    name: 'Lucas Fernandes',
    email: 'lucas.fernandes@email.com',
    phone: '+55 11 98765-4321',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbH2KedfGfcYd3i8N8ErlWLs8cP0S32Yo_UNntst3eMqToCx3z7a8lmtCTsj1vPYJ37Wq-OGEVjGovPID2RV1W_4n2rwCMUN13A-a_cFbJD5ZcucV4HDifShsvX2NmX5rgbmVBBQHMktsDIcdHO6Mrl9h7jqKXcjUEhr7e95pv1Z0SBYRACevyqW5JiUTZ2r_AIaUrarZx3QplEef555r8O8_wI7DfFsKOufdA38BkR9awj-9QfQw6Tg',
    isVip: true,
    status: 'ativo',
    lastVisit: '15 de Outubro, 2023',
    lastService: 'Combo Corte + Barba + Sobrancelha',
    frequency: 'A cada 20 dias',
    totalSpend: 1540,
    cutsCount: 12,
    daysToReturn: 45,
    birthday: '02 de Março',
    birthdayDaysAway: 200,
    tags: ['VIP', 'IPA', 'Disfarçado Navalhado'],
    favoriteStyle: 'Disfarçado Navalhado',
    drinkPreference: 'Cerveja IPA',
    preferredBarber: 'Mestre',
    aiChurnRisk: 'baixo',
    aiSuggestedAction: 'Sugerir confirmação para o horário das 18h na próxima sexta-feira.',
    aiWhatsappDraft: 'Fala Lucas! Aqui é a assistente virtual do Mestre. Sexta-feira à tarde temos horários para o Combo. Posso reservar as 18h pra você?',
    technicalNotes: [
      {
        id: 'ln1',
        category: 'corte',
        title: 'Corte Preferido',
        content: 'Disfarçado navalhado com acabamento cirúrgico no pezinho.',
        pinned: true
      }
    ],
    visitHistory: [
      {
        id: 'lv1',
        date: '15 de Outubro, 2023',
        service: 'Combo Corte + Barba + Sobrancelha',
        price: 120,
        paymentMethod: 'PIX',
        barber: 'Mestre',
        isLatest: true
      }
    ]
  }
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-1',
    title: 'Boas-vindas Premium',
    subtitle: 'Enviada 1 hora após o primeiro serviço. Foco em fidelização.',
    status: 'ATIVA',
    openRate: '92%',
    returnRate: '45%',
    icon: 'waving_hand',
    audience: 'Novos clientes no 1º atendimento',
    copy: 'Olá {{NOME_CLIENTE}}, bem-vindo à SpaceCut! Esperamos que tenha curtido o resultado. Já garantiu seu retorno para manter o visual em dia?'
  },
  {
    id: 'camp-2',
    title: 'Lembrete de Corte (15 Dias)',
    subtitle: 'Sugere novo agendamento com base no histórico do cliente.',
    status: 'ATIVA',
    openRate: '88%',
    returnRate: '72%',
    icon: 'schedule',
    audience: 'Clientes ativos sem retorno há 15 dias',
    copy: 'Fala {{NOME_CLIENTE}}! Vi que faz 15 dias do seu último corte. Bora garantir aquele talento pro fim de semana?'
  },
  {
    id: 'camp-3',
    title: 'Presente Aniversariante',
    subtitle: 'Oferece upgrade gratuito na semana do aniversário.',
    status: 'PAUSADA',
    openRate: '--',
    returnRate: '--',
    icon: 'cake',
    audience: 'Aniversariantes do mês corrente',
    copy: 'Parabéns {{NOME_CLIENTE}}! 🎂 Na semana do seu aniversário você ganha uma cerveja artesanal + hidratação gratuita no seu corte!'
  }
];

export const INITIAL_LOGS: AILog[] = [
  {
    id: 'log-1',
    type: 'sent',
    recipientOrSender: 'ENVIADO PARA: CARLOS SILVA',
    timeAgo: 'AGORA',
    message: '"Fala Carlos, vi que faz 20 dias do seu último corte. Que tal dar aquele talento pro fim de semana? Tenho um horário amanhã às 15h. Confirmo?"'
  },
  {
    id: 'log-2',
    type: 'response',
    recipientOrSender: 'RESPOSTA: MARCOS ANDRADE',
    timeAgo: '10 MIN',
    message: '"Pode confirmar! Valeu por lembrar."',
    successEvent: 'AGENDAMENTO REALIZADO COM SUCESSO'
  },
  {
    id: 'log-3',
    type: 'sent',
    recipientOrSender: 'ENVIADO PARA: JOÃO PEDRO',
    timeAgo: '45 MIN',
    message: '"Olá João, bem-vindo à SpaceCut! Esperamos que tenha curtido a experiência. Conta com a gente pro visual estar sempre alinhado."'
  }
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-lucas',
    clientId: 'lucas-fernandes',
    clientName: 'Lucas Fernandes',
    clientAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbH2KedfGfcYd3i8N8ErlWLs8cP0S32Yo_UNntst3eMqToCx3z7a8lmtCTsj1vPYJ37Wq-OGEVjGovPID2RV1W_4n2rwCMUN13A-a_cFbJD5ZcucV4HDifShsvX2NmX5rgbmVBBQHMktsDIcdHO6Mrl9h7jqKXcjUEhr7e95pv1Z0SBYRACevyqW5JiUTZ2r_AIaUrarZx3QplEef555r8O8_wI7DfFsKOufdA38BkR9awj-9QfQw6Tg',
    clientPhone: '+55 (11) 98765-4321',
    isVip: true,
    lastTime: '14:32',
    lastMessage: 'IA: Confirmo pra sexta às 18h?',
    unread: false,
    aiActive: true,
    messages: [
      {
        id: 'm1',
        sender: 'client',
        text: 'Fala mestre! Tem horário pra sexta a tarde? Queria mandar aquele combo de sempre.',
        time: '14:30'
      },
      {
        id: 'm2',
        sender: 'ai',
        text: 'Fala Lucas! Aqui é a assistente virtual do Mestre. Sexta-feira à tarde temos os seguintes horários disponíveis para o Combo (Corte + Barba):',
        time: '14:31',
        options: ['15:00', '16:30', '18:00'],
        isAiGenerated: true
      },
      {
        id: 'm3',
        sender: 'ai',
        text: 'Posso reservar as 18h pra você?',
        time: '14:31',
        isAiGenerated: true
      }
    ]
  },
  {
    id: 'conv-roberto',
    clientId: 'roberto-silva',
    clientName: 'Roberto Silva',
    clientAvatar: '',
    clientPhone: '+55 11 97777-8888',
    isVip: false,
    lastTime: '14:15',
    lastMessage: 'Preciso remarcar meu horário.',
    unread: true,
    aiActive: false,
    messages: [
      {
        id: 'rm1',
        sender: 'client',
        text: 'Opa, preciso remarcar meu horário de amanhã!',
        time: '14:15'
      }
    ]
  },
  {
    id: 'conv-marcos',
    clientId: 'marcos-paulo',
    clientName: 'Marcos Paulo',
    clientAvatar: '',
    clientPhone: '+55 11 96666-5555',
    isVip: false,
    lastTime: 'Ontem',
    lastMessage: 'IA: E aí Marcos, faz tempo que não...',
    unread: false,
    badge: 'REATIVAÇÃO',
    aiActive: true,
    messages: [
      {
        id: 'mm1',
        sender: 'ai',
        text: 'E aí Marcos, faz tempo que não nos vemos por aqui! Que tal dar um talento no cabelo essa semana?',
        time: 'Ontem 18:20',
        isAiGenerated: true
      }
    ]
  }
];

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 's1',
    name: 'Corte Clássico / Fade',
    category: 'Corte',
    price: 100,
    durationMin: 45,
    description: 'Corte tesoura ou máquina com lavagem especial, finalização e penteado.',
    active: true
  },
  {
    id: 's2',
    name: 'Barba Terapia',
    category: 'Barba',
    price: 90,
    durationMin: 30,
    description: 'Modelagem de barba com toalha quente, óleos essenciais e balm pós-barba.',
    active: true
  },
  {
    id: 's3',
    name: 'Combo Corte + Barba',
    category: 'Combo',
    price: 180,
    durationMin: 60,
    description: 'Corte completo + Barba Terapia com hidratação e bebida cortesia.',
    active: true
  },
  {
    id: 's4',
    name: 'Degradê Navalhado',
    category: 'Corte',
    price: 110,
    durationMin: 45,
    description: 'Fade extremo no shaver ou navalha com linhas cirúrgicas.',
    active: true
  },
  {
    id: 's5',
    name: 'Sobrancelha Navalhada',
    category: 'Adicional',
    price: 35,
    durationMin: 15,
    description: 'Alinhamento e limpeza de sobrancelhas na navalha.',
    active: true
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'ap-1',
    clientId: 'leonardo-vansini',
    clientName: 'Leonardo Vansini',
    serviceName: 'Combo Corte + Barba',
    barberName: 'Mestre Barbeiro',
    date: '2026-08-07',
    time: '15:00',
    durationMin: 60,
    price: 180,
    status: 'confirmado'
  },
  {
    id: 'ap-2',
    clientId: 'carlos-mendes',
    clientName: 'Carlos Mendes',
    serviceName: 'Corte Clássico',
    barberName: 'Mestre Barbeiro',
    date: '2026-08-07',
    time: '16:30',
    durationMin: 45,
    price: 100,
    status: 'confirmado'
  },
  {
    id: 'ap-3',
    clientId: 'lucas-fernandes',
    clientName: 'Lucas Fernandes',
    serviceName: 'Combo Corte + Barba',
    barberName: 'Marcos Andrade',
    date: '2026-08-07',
    time: '18:00',
    durationMin: 60,
    price: 180,
    status: 'confirmado'
  }
];

export const INITIAL_BARBER_ACTIVITY_LOGS: BarberActivityLog[] = [
  {
    id: 'log-1',
    tenantId: 'tenant-spacecut',
    barberName: 'Marcos Andrade',
    barberAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    actionType: 'CADASTRO_CLIENTE',
    description: 'Cadastrou o novo cliente Gabriel Lima com preferências de bebida IPA',
    clientName: 'Gabriel Lima',
    timestamp: 'Há 12 minutos',
    dateFormatted: 'Hoje às 10:35',
  },
  {
    id: 'log-2',
    tenantId: 'tenant-spacecut',
    barberName: 'Lucas Silva',
    barberAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    actionType: 'NOVO_AGENDAMENTO',
    description: 'Agendou "Combo Corte + Barba" para Rafael Costa para hoje às 18:00',
    clientName: 'Rafael Costa',
    timestamp: 'Há 35 minutos',
    dateFormatted: 'Hoje às 10:12',
  },
  {
    id: 'log-3',
    tenantId: 'tenant-spacecut',
    barberName: 'Marcos Andrade',
    barberAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    actionType: 'CONCLUSAO_ATENDIMENTO',
    description: 'Finalizou o serviço "Corte Clássico" para Felipe Santos (R$ 100,00 - PIX)',
    clientName: 'Felipe Santos',
    timestamp: 'Há 1 hora',
    dateFormatted: 'Hoje às 09:45',
  },
  {
    id: 'log-4',
    tenantId: 'tenant-spacecut',
    barberName: 'Lucas Silva',
    barberAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    actionType: 'CADASTRO_CLIENTE',
    description: 'Cadastrou o novo cliente Thiago Fonseca e adicionou nota técnica de visagismo',
    clientName: 'Thiago Fonseca',
    timestamp: 'Ontem',
    dateFormatted: 'Ontem às 17:20',
  },
  {
    id: 'log-5',
    tenantId: 'tenant-spacecut',
    barberName: 'Marcos Andrade',
    barberAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    actionType: 'NOVO_AGENDAMENTO',
    description: 'Agendou "Barba Terapia" para André Souza',
    clientName: 'André Souza',
    timestamp: 'Ontem',
    dateFormatted: 'Ontem às 15:10',
  },
];
