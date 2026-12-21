export type TabKey = 'comunidade' | 'mercado' | 'mestres' | 'transporte' | 'perfil';

export type LuandaLocation =
  | 'Camama'
  | 'Corimba'
  | 'Kilamba'
  | 'Viana'
  | 'Talatona'
  | 'Nova Vida'
  | 'Maianga'
  | 'Benfica'
  | 'Morro Bento';

export type PostCategory = 'Recomendação' | 'Dica' | 'Obra' | 'Negócios';

export interface PostComment {
  id: string;
  author: string;
  location: string;
  text: string;
  timeAgo: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  initials: string;
  avatarColor: string;
  location: LuandaLocation;
  category: PostCategory;
  content: string;
  timeAgo: string;
  likes: number;
  likedByMe: boolean;
  comments: PostComment[];
  imageUrl?: string;
  imageAlt?: string;
}

export type ProductCategory =
  | 'Todas'
  | 'Ferramentas'
  | 'Móveis'
  | 'Eletrónica'
  | 'Construção';

export type ProductVisualVariant = 'hardware' | 'furniture' | 'solar' | 'construction' | 'electrical' | 'paint';

export interface ProductItem {
  id: string;
  title: string;
  category: Exclude<ProductCategory, 'Todas'>;
  priceKz: number;
  sellerName: string;
  location: LuandaLocation;
  condition: 'Novo' | 'Seminovo';
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  visualVariant: ProductVisualVariant;
  stock: number;
}

export type MasterProfession =
  | 'Todos'
  | 'Pedreiro'
  | 'Eletricista'
  | 'Canalizador'
  | 'Carpinteiro'
  | 'Estofador'
  | 'Pintor';

export interface MasterProfile {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  profession: Exclude<MasterProfession, 'Todos'>;
  location: LuandaLocation;
  rating: number;
  completedJobs: number;
  available: boolean;
  hourlyHintKz: number;
  bio: string;
  verified: boolean;
  yearsExp: number;
}

export type CargoType = 'Móveis' | 'Materiais de Construção' | 'Mercadoria Leve';
export type VehicleType = 'Mota' | 'Carrinha' | 'Camião';

export interface TransportOrder {
  id: string;
  pickup: LuandaLocation;
  dropoff: LuandaLocation;
  cargoType: CargoType;
  vehicleType: VehicleType;
  notes: string;
  totalKz: number;
  driverKz: number;
  commissionKz: number;
  createdAt: string;
}

export type LedgerSource = 'Mercado' | 'Mestres' | 'Transporte';

export interface LedgerTransaction {
  id: string;
  source: LedgerSource;
  title: string;
  grossKz: number;
  commissionKz: number;
  rateLabel: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  read: boolean;
  tab: TabKey;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  message: string;
}

export interface AdminRevenueStats {
  totalVolumeKz: number;
  mercadoVolumeKz: number;
  mercadoCommissionKz: number;
  mercadoOrdersCount: number;
  mestresVolumeKz: number;
  mestresCommissionKz: number;
  mestresLeadsCount: number;
  mestresSignupsCount: number;
  transporteVolumeKz: number;
  transporteCommissionKz: number;
  transporteOrdersCount: number;
  ledger: LedgerTransaction[];
}

export interface UserActivitySummary {
  purchasesCount: number;
  listingsPublished: number;
  quotesRequested: number;
  transportsBooked: number;
  postsCreated: number;
}
