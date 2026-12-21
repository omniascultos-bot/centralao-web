import type {
  AdminRevenueStats,
  AppNotification,
  CargoType,
  CommunityPost,
  LuandaLocation,
  MasterProfession,
  MasterProfile,
  ProductCategory,
  ProductItem,
  VehicleType,
} from '../types';

export const ASSETS = {
  drillKit: '/src/assets/images/product_drill_kit_1797868845169.jpg',
  sofaModern: '/src/assets/images/product_sofa_modern_1797868844542.jpg',
  solarKit: '/src/assets/images/product_solar_kit_1797868845359.jpg',
  cementBricks: '/src/assets/images/product_cement_bricks_1797868846672.jpg',
  electricianWork: '/src/assets/images/feed_electrician_work_1797868845336.jpg',
  furnitureDelivery: '/src/assets/images/feed_furniture_delivery_1797868844863.jpg',
} as const;

export const LUANDA_LOCATIONS: LuandaLocation[] = [
  'Camama',
  'Corimba',
  'Kilamba',
  'Viana',
  'Talatona',
  'Nova Vida',
  'Maianga',
  'Benfica',
  'Morro Bento',
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Todas',
  'Ferramentas',
  'Móveis',
  'Eletrónica',
  'Construção',
];

export const MASTER_PROFESSIONS: MasterProfession[] = [
  'Todos',
  'Pedreiro',
  'Eletricista',
  'Canalizador',
  'Carpinteiro',
  'Estofador',
  'Pintor',
];

export const MARKETPLACE_FEE_RATE = 0.08;
export const TRANSPORT_FEE_RATE = 0.12;
export const MASTER_SIGNUP_FEE_KZ = 15000;
export const MASTER_LEAD_FEE_KZ = 2500;
export const DEFAULT_MARKETPLACE_DELIVERY_KZ = 7500;

export function formatKz(value: number): string {
  const rounded = Math.round(value);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Kz`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function estimateTransportFare(
  pickup: LuandaLocation,
  dropoff: LuandaLocation,
  cargoType: CargoType,
  vehicleType: VehicleType
): { totalKz: number; driverKz: number; commissionKz: number; distanceKm: number } {
  const zoneIndex: Record<LuandaLocation, number> = {
    Corimba: 1,
    Maianga: 2,
    'Morro Bento': 3,
    Talatona: 4,
    'Nova Vida': 4,
    Benfica: 5,
    Camama: 6,
    Kilamba: 8,
    Viana: 10,
  };

  const baseVehiclePrice: Record<VehicleType, number> = {
    Mota: 3500,
    Carrinha: 14000,
    Camião: 38000,
  };

  const cargoMultiplier: Record<CargoType, number> = {
    'Mercadoria Leve': 1.0,
    Móveis: 1.25,
    'Materiais de Construção': 1.4,
  };

  const distanceSteps = Math.max(1, Math.abs(zoneIndex[pickup] - zoneIndex[dropoff]));
  const distanceKm = pickup === dropoff ? 4 : distanceSteps * 4 + 3;
  const perKmRate: Record<VehicleType, number> = {
    Mota: 250,
    Carrinha: 650,
    Camião: 1500,
  };

  const raw = (baseVehiclePrice[vehicleType] + distanceKm * perKmRate[vehicleType]) * cargoMultiplier[cargoType];
  const totalKz = Math.round(raw / 500) * 500;
  const commissionKz = Math.round(totalKz * TRANSPORT_FEE_RATE);
  const driverKz = totalKz - commissionKz;

  return { totalKz, driverKz, commissionKz, distanceKm };
}

export const INITIAL_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    author: 'Joana Bunga',
    initials: 'JB',
    avatarColor: 'bg-[#1E3A8A]',
    location: 'Camama',
    category: 'Recomendação',
    content:
      'Alguém recomenda um bom eletricista em Camama? Preciso de refazer o quadro elétrico e instalar disjuntores novos antes de ligar o gerador e o sistema solar.',
    timeAgo: 'Há 25 min',
    likes: 18,
    likedByMe: false,
    imageUrl: ASSETS.electricianWork,
    imageAlt: 'Eletricista angolano a verificar um quadro elétrico residencial',
    comments: [
      {
        id: 'c-1',
        author: 'António Kiala',
        location: 'Talatona',
        text: 'Recomendo o mestre Mateus Domingos aqui na aba Mestres. Fez a instalação do meu apartamento no Kilamba e deixou tudo muito limpo e etiquetado.',
        timeAgo: 'Há 14 min',
      },
      {
        id: 'c-2',
        author: 'Helena Mendes',
        location: 'Camama',
        text: 'Confirmo! Trabalhou cá em casa no mês passado e o pagamento protegido da CentralAO deu-nos muita tranquilidade.',
        timeAgo: 'Há 6 min',
      },
    ],
  },
  {
    id: 'post-2',
    author: 'Paulo Tchissola',
    initials: 'PT',
    avatarColor: 'bg-[#0F172A]',
    location: 'Viana',
    category: 'Dica',
    content:
      'Dica para comprar material de construção em Viana: comparem sempre o frete antes de fechar. Quando encomendei 40 sacos de cimento e tijolos pelo Mercado daqui, usei uma carrinha pela aba Transporte e poupei cerca de 18 000 Kz face ao transporte avulso.',
    timeAgo: 'Há 2 h',
    likes: 34,
    likedByMe: false,
    imageUrl: ASSETS.furnitureDelivery,
    imageAlt: 'Carrinha branca de entregas estacionada numa avenida ensolarada em Luanda',
    comments: [
      {
        id: 'c-3',
        author: 'Rui Cassule',
        location: 'Kilamba',
        text: 'Excelente dica, Paulo. E com o valor retido até à entrega não há receio de falhas com os materiais.',
        timeAgo: 'Há 1 h',
      },
    ],
  },
  {
    id: 'post-3',
    author: 'Domingas Lopes',
    initials: 'DL',
    avatarColor: 'bg-[#F97316]',
    location: 'Nova Vida',
    category: 'Negócios',
    content:
      'Boa tarde comunidade! Acabámos de receber um novo lote de sofás de 3 lugares em tecido impermeável feitos por estofadores locais no Morro Bento. Entrega disponível para Talatona, Corimba e Kilamba.',
    timeAgo: 'Há 5 h',
    likes: 27,
    likedByMe: false,
    comments: [],
  },
  {
    id: 'post-4',
    author: 'Carlos Ndulu',
    initials: 'CN',
    avatarColor: 'bg-[#10B981]',
    location: 'Corimba',
    category: 'Obra',
    content:
      'Estou a renovar uma cozinha na Corimba e preciso de sugestões entre bancada em granito nacional ou mármore importado para resistir melhor à humidade junto à costa. Qual tem sido a vossa experiência?',
    timeAgo: 'Há 1 dia',
    likes: 15,
    likedByMe: false,
    comments: [
      {
        id: 'c-4',
        author: 'Isabel Ferreira',
        location: 'Maianga',
        text: 'Para a zona da Corimba o granito aguenta muito melhor a maresia e quase não mancha.',
        timeAgo: 'Há 20 h',
      },
    ],
  },
];

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-1',
    title: 'Berbequim de Impacto 20V + Maleta de Brocas',
    category: 'Ferramentas',
    priceKz: 89000,
    sellerName: 'Ferragens Luanda Sul',
    location: 'Talatona',
    condition: 'Novo',
    description:
      'Berbequim sem fios com bateria de lítio 2.0Ah, carregador rápido e conjunto completo de 38 pontas e brocas para betão, madeira e metal.',
    imageUrl: ASSETS.drillKit,
    imageAlt: 'Berbequim de impacto sem fios com maleta de brocas organizada',
    visualVariant: 'hardware',
    stock: 9,
  },
  {
    id: 'prod-2',
    title: 'Sofá Moderno 3 Lugares em Tecido Cinza',
    category: 'Móveis',
    priceKz: 345000,
    sellerName: 'Estofos & Casa Nova',
    location: 'Morro Bento',
    condition: 'Novo',
    description:
      'Estrutura reforçada em madeira maciça, espuma de alta densidade e duas almofadas decorativas incluídas. Pronto a entregar em Luanda.',
    imageUrl: ASSETS.sofaModern,
    imageAlt: 'Sofá moderno de três lugares em tecido cinza numa sala luminosa',
    visualVariant: 'furniture',
    stock: 3,
  },
  {
    id: 'prod-3',
    title: 'Kit Inversor Solar 3kW + Bateria de Lítio',
    category: 'Eletrónica',
    priceKz: 680000,
    sellerName: 'Energia Atlântico AO',
    location: 'Kilamba',
    condition: 'Novo',
    description:
      'Solução compacta para backup doméstico (iluminação, TV, ventoinhas, router e arca). Inclui inversor híbrido, bateria mural e painel portátil de apoio.',
    imageUrl: ASSETS.solarKit,
    imageAlt: 'Inversor solar residencial com bateria de lítio branca na parede',
    visualVariant: 'solar',
    stock: 4,
  },
  {
    id: 'prod-4',
    title: 'Pack Obra: 20 Sacos de Cimento + 200 Tijolos',
    category: 'Construção',
    priceKz: 195000,
    sellerName: 'Depósito Viana Directo',
    location: 'Viana',
    condition: 'Novo',
    description:
      'Lote selecionado de cimento de 50 kg e tijolos furados cerâmicos de 15 cm. Possibilidade de agendar entrega imediata em carrinha ou camião.',
    imageUrl: ASSETS.cementBricks,
    imageAlt: 'Sacos de cimento e tijolos cerâmicos empilhados em estaleiro limpo',
    visualVariant: 'construction',
    stock: 15,
  },
  {
    id: 'prod-5',
    title: 'Quadro Elétrico 12 Disjuntores Completo',
    category: 'Ferramentas',
    priceKz: 64000,
    sellerName: 'Electro Camama',
    location: 'Camama',
    condition: 'Novo',
    description:
      'Caixa de embutir com barramento em cobre, diferencial de proteção 40A e disjuntores termomagnéticos prontos para instalação residencial.',
    visualVariant: 'electrical',
    stock: 11,
  },
  {
    id: 'prod-6',
    title: 'Balde Tinta Acrílica Exterior 20L Branco Mate',
    category: 'Construção',
    priceKz: 58000,
    sellerName: 'Tintas Corimba',
    location: 'Corimba',
    condition: 'Novo',
    description:
      'Alta resistência solar e proteção contra humidade costeira. Excelente cobertura para fachadas exteriores e muros.',
    visualVariant: 'paint',
    stock: 22,
  },
];

export const INITIAL_MASTERS: MasterProfile[] = [
  {
    id: 'mestre-1',
    name: 'Mateus Domingos',
    initials: 'MD',
    avatarColor: 'bg-[#1E3A8A]',
    profession: 'Eletricista',
    location: 'Camama',
    rating: 4.9,
    completedJobs: 128,
    available: true,
    hourlyHintKz: 12000,
    bio: 'Especialista em quadros elétricos, sistemas inversores solares e manutenção preventiva residencial em Luanda.',
    verified: true,
    yearsExp: 9,
  },
  {
    id: 'mestre-2',
    name: 'Francisco Manuel',
    initials: 'FM',
    avatarColor: 'bg-[#0F172A]',
    profession: 'Pedreiro',
    location: 'Viana',
    rating: 4.8,
    completedJobs: 94,
    available: true,
    hourlyHintKz: 15000,
    bio: 'Alvenaria, reboco fino, assentamento de mosaicos e remodelações completas de casas e estabelecimentos comerciais.',
    verified: true,
    yearsExp: 12,
  },
  {
    id: 'mestre-3',
    name: 'Sérgio Sebastião',
    initials: 'SS',
    avatarColor: 'bg-[#F97316]',
    profession: 'Canalizador',
    location: 'Kilamba',
    rating: 4.9,
    completedJobs: 112,
    available: true,
    hourlyHintKz: 10000,
    bio: 'Deteção de fugas, montagem de reservatórios, bombas hidropressoras e canalização PPR para novas obras.',
    verified: true,
    yearsExp: 7,
  },
  {
    id: 'mestre-4',
    name: 'Afonso Gaspar',
    initials: 'AG',
    avatarColor: 'bg-[#334155]',
    profession: 'Carpinteiro',
    location: 'Talatona',
    rating: 4.7,
    completedJobs: 67,
    available: false,
    hourlyHintKz: 18000,
    bio: 'Cozinhas por medida, portas em madeira maciça, roupeiros embutidos e acabamentos de escritório.',
    verified: true,
    yearsExp: 10,
  },
  {
    id: 'mestre-5',
    name: 'Esperança Pedro',
    initials: 'EP',
    avatarColor: 'bg-[#059669]',
    profession: 'Estofador',
    location: 'Morro Bento',
    rating: 5.0,
    completedJobs: 83,
    available: true,
    hourlyHintKz: 14000,
    bio: 'Restauro e fabrico artesanal de sofás, cadeirões e cabeceiras com tecidos antimanchas e napa de alta durabilidade.',
    verified: true,
    yearsExp: 8,
  },
  {
    id: 'mestre-6',
    name: 'Daniel Cristóvão',
    initials: 'DC',
    avatarColor: 'bg-[#475569]',
    profession: 'Pintor',
    location: 'Corimba',
    rating: 4.8,
    completedJobs: 76,
    available: true,
    hourlyHintKz: 9500,
    bio: 'Pintura interior e exterior, estuque decorativo e impermeabilização de paredes contra humidade salina.',
    verified: true,
    yearsExp: 6,
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Novo comentário em Comunidade',
    detail: 'Helena Mendes respondeu ao pedido sobre eletricista em Camama.',
    timeAgo: 'Há 6 min',
    read: false,
    tab: 'comunidade',
  },
  {
    id: 'notif-2',
    title: 'Pagamento Protegido Ativo',
    detail: 'As compras no Mercado retêm o valor até confirmar a receção.',
    timeAgo: 'Há 1 h',
    read: false,
    tab: 'mercado',
  },
  {
    id: 'notif-3',
    title: 'Carrinhas disponíveis em Viana',
    detail: 'Tarifas atualizadas com discriminação transparente de 88% / 12%.',
    timeAgo: 'Há 3 h',
    read: true,
    tab: 'transporte',
  },
];

export const INITIAL_ADMIN_STATS: AdminRevenueStats = {
  totalVolumeKz: 2845000,
  mercadoVolumeKz: 1920000,
  mercadoCommissionKz: 153600,
  mercadoOrdersCount: 14,
  mestresVolumeKz: 195000,
  mestresCommissionKz: 195000,
  mestresLeadsCount: 24,
  mestresSignupsCount: 9,
  transporteVolumeKz: 730000,
  transporteCommissionKz: 87600,
  transporteOrdersCount: 22,
  ledger: [
    {
      id: 'tx-104',
      source: 'Mercado',
      title: 'Sofá Moderno 3 Lugares — Morro Bento',
      grossKz: 345000,
      commissionKz: 27600,
      rateLabel: '8%',
      createdAt: 'Hoje, 10:42',
    },
    {
      id: 'tx-103',
      source: 'Transporte',
      title: 'Carrinha: Viana → Kilamba',
      grossKz: 28000,
      commissionKz: 3360,
      rateLabel: '12%',
      createdAt: 'Hoje, 09:15',
    },
    {
      id: 'tx-102',
      source: 'Mestres',
      title: 'Inscrição Verificada — Eletricista',
      grossKz: 15000,
      commissionKz: 15000,
      rateLabel: 'Taxa fixa',
      createdAt: 'Ontem, 17:30',
    },
    {
      id: 'tx-101',
      source: 'Mercado',
      title: 'Pack Obra (Cimento + Tijolos) — Viana',
      grossKz: 195000,
      commissionKz: 15600,
      rateLabel: '8%',
      createdAt: 'Ontem, 14:05',
    },
  ],
};
