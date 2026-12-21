import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Search,
  X,
  Home,
  ShoppingBag,
  Wrench,
  Truck,
  User,
  CheckCheck,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { ToastContainer } from './components/ToastContainer';
import { ComunidadeView } from './components/ComunidadeView';
import { MercadoView } from './components/MercadoView';
import { MestresView } from './components/MestresView';
import { TransporteView } from './components/TransporteView';
import { PerfilView } from './components/PerfilView';
import {
  INITIAL_ADMIN_STATS,
  INITIAL_MASTERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_PRODUCTS,
  MASTER_LEAD_FEE_KZ,
  MASTER_SIGNUP_FEE_KZ,
  formatKz,
  getInitials,
} from './data/mockData';
import type {
  AdminRevenueStats,
  AppNotification,
  CommunityPost,
  LuandaLocation,
  MasterProfession,
  MasterProfile,
  PostCategory,
  ProductItem,
  TabKey,
  ToastMessage,
  TransportOrder,
  UserActivitySummary,
} from './types';

function nowLabel(): string {
  const d = new Date();
  return `Hoje, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const NAV_ITEMS: Array<{ key: TabKey; label: string; Icon: typeof Home }> = [
  { key: 'comunidade', label: 'Comunidade', Icon: Home },
  { key: 'mercado', label: 'Mercado', Icon: ShoppingBag },
  { key: 'mestres', label: 'Mestres', Icon: Wrench },
  { key: 'transporte', label: 'Transporte', Icon: Truck },
  { key: 'perfil', label: 'Perfil', Icon: User },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('comunidade');
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [creatorMode, setCreatorMode] = useState(false);

  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [masters, setMasters] = useState<MasterProfile[]>(INITIAL_MASTERS);
  const [transportOrders, setTransportOrders] = useState<TransportOrder[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [adminStats, setAdminStats] = useState<AdminRevenueStats>(INITIAL_ADMIN_STATS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activity, setActivity] = useState<UserActivitySummary>({
    purchasesCount: 0,
    listingsPublished: 0,
    quotesRequested: 0,
    transportsBooked: 0,
    postsCreated: 0,
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const pushToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, type, message }, ...prev.slice(0, 2)]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const pushNotification = (title: string, detail: string, tab: TabKey) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title,
        detail,
        timeAgo: 'Agora',
        read: false,
        tab,
      },
      ...prev.slice(0, 8),
    ]);
  };

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      })
    );
  };

  const handleAddComment = (postId: string, author: string, text: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author,
                  location: 'Kilamba',
                  text,
                  timeAgo: 'Agora',
                },
              ],
            }
          : p
      )
    );
    pushToast('Comentário publicado na comunidade.');
  };

  const handleCreatePost = (payload: {
    author: string;
    location: LuandaLocation;
    category: PostCategory;
    content: string;
  }) => {
    const avatarPalette = ['bg-[#0F172A]', 'bg-[#1E3A8A]', 'bg-[#F97316]', 'bg-[#10B981]'];
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: payload.author,
      initials: getInitials(payload.author),
      avatarColor: avatarPalette[Math.floor(Math.random() * avatarPalette.length)],
      location: payload.location,
      category: payload.category,
      content: payload.content,
      timeAgo: 'Agora mesmo',
      likes: 1,
      likedByMe: true,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    setActivity((prev) => ({ ...prev, postsCreated: prev.postsCreated + 1 }));
    pushNotification(
      'Publicação criada',
      `A sua mensagem em ${payload.location} já está visível no feed.`,
      'comunidade'
    );
    pushToast('Publicação partilhada com a comunidade!');
  };

  const handleAddProduct = (item: Omit<ProductItem, 'id' | 'stock'>) => {
    const newItem: ProductItem = {
      ...item,
      id: `prod-${Date.now()}`,
      stock: 1,
    };
    setProducts((prev) => [newItem, ...prev]);
    setActivity((prev) => ({ ...prev, listingsPublished: prev.listingsPublished + 1 }));
    pushNotification(
      'Produto publicado no Mercado',
      `${item.title} disponível por ${formatKz(item.priceKz)}.`,
      'mercado'
    );
    pushToast(`"${item.title}" publicado por ${formatKz(item.priceKz)}!`);
  };

  const handlePurchaseComplete = (payload: {
    product: ProductItem;
    includeDelivery: boolean;
    subtotalKz: number;
    marketplaceFeeKz: number;
    deliveryKz: number;
    deliveryCommissionKz: number;
    totalKz: number;
    reference: string;
    receiptCode: string;
  }) => {
    const ts = nowLabel();
    setAdminStats((prev) => {
      const nextLedger = [
        {
          id: `tx-${Date.now()}-m`,
          source: 'Mercado' as const,
          title: `${payload.product.title} (${payload.receiptCode})`,
          grossKz: payload.subtotalKz,
          commissionKz: payload.marketplaceFeeKz,
          rateLabel: '8%',
          createdAt: ts,
        },
        ...(payload.includeDelivery
          ? [
              {
                id: `tx-${Date.now()}-t`,
                source: 'Transporte' as const,
                title: `Entrega Mercado — ${payload.product.location}`,
                grossKz: payload.deliveryKz,
                commissionKz: payload.deliveryCommissionKz,
                rateLabel: '12%',
                createdAt: ts,
              },
            ]
          : []),
        ...prev.ledger,
      ];

      return {
        ...prev,
        totalVolumeKz: prev.totalVolumeKz + payload.subtotalKz + payload.deliveryKz,
        mercadoVolumeKz: prev.mercadoVolumeKz + payload.subtotalKz,
        mercadoCommissionKz: prev.mercadoCommissionKz + payload.marketplaceFeeKz,
        mercadoOrdersCount: prev.mercadoOrdersCount + 1,
        transporteVolumeKz: prev.transporteVolumeKz + payload.deliveryKz,
        transporteCommissionKz: prev.transporteCommissionKz + payload.deliveryCommissionKz,
        transporteOrdersCount: payload.includeDelivery
          ? prev.transporteOrdersCount + 1
          : prev.transporteOrdersCount,
        ledger: nextLedger,
      };
    });

    setActivity((prev) => ({
      ...prev,
      purchasesCount: prev.purchasesCount + 1,
      transportsBooked: payload.includeDelivery
        ? prev.transportsBooked + 1
        : prev.transportsBooked,
    }));

    pushNotification(
      'Pagamento Multicaixa confirmado',
      `Ref. ${payload.reference} (${formatKz(payload.totalKz)}) retida com proteção.`,
      'perfil'
    );
    pushToast(
      `Pagamento confirmado (${formatKz(payload.totalKz)}). Valor protegido pela CentralAO.`
    );
  };

  const handleRegisterMaster = (payload: {
    name: string;
    profession: Exclude<MasterProfession, 'Todos'>;
    location: LuandaLocation;
    hourlyHintKz: number;
    yearsExp: number;
    bio: string;
  }) => {
    const newMaster: MasterProfile = {
      id: `mestre-${Date.now()}`,
      name: payload.name,
      initials: getInitials(payload.name),
      avatarColor: 'bg-[#1E3A8A]',
      profession: payload.profession,
      location: payload.location,
      rating: 5.0,
      completedJobs: 0,
      available: true,
      hourlyHintKz: payload.hourlyHintKz,
      bio: payload.bio,
      verified: true,
      yearsExp: payload.yearsExp,
    };
    setMasters((prev) => [newMaster, ...prev]);

    setAdminStats((prev) => ({
      ...prev,
      totalVolumeKz: prev.totalVolumeKz + MASTER_SIGNUP_FEE_KZ,
      mestresVolumeKz: prev.mestresVolumeKz + MASTER_SIGNUP_FEE_KZ,
      mestresCommissionKz: prev.mestresCommissionKz + MASTER_SIGNUP_FEE_KZ,
      mestresSignupsCount: prev.mestresSignupsCount + 1,
      ledger: [
        {
          id: `tx-${Date.now()}-ms`,
          source: 'Mestres',
          title: `Inscrição Verificada — ${payload.name} (${payload.profession})`,
          grossKz: MASTER_SIGNUP_FEE_KZ,
          commissionKz: MASTER_SIGNUP_FEE_KZ,
          rateLabel: 'Inscrição',
          createdAt: nowLabel(),
        },
        ...prev.ledger,
      ],
    }));

    pushNotification(
      'Novo Mestre verificado',
      `${payload.name} (${payload.profession}) aderiu em ${payload.location}.`,
      'mestres'
    );
    pushToast(`${payload.name} inscrito com sucesso! Taxa de ${formatKz(MASTER_SIGNUP_FEE_KZ)} registada.`);
  };

  const handleRequestQuote = (payload: {
    master: MasterProfile;
    location: LuandaLocation;
    description: string;
    urgency: 'Hoje' | 'Esta semana' | 'Agendar';
  }) => {
    setActivity((prev) => ({ ...prev, quotesRequested: prev.quotesRequested + 1 }));
    setAdminStats((prev) => ({
      ...prev,
      totalVolumeKz: prev.totalVolumeKz + MASTER_LEAD_FEE_KZ,
      mestresVolumeKz: prev.mestresVolumeKz + MASTER_LEAD_FEE_KZ,
      mestresCommissionKz: prev.mestresCommissionKz + MASTER_LEAD_FEE_KZ,
      mestresLeadsCount: prev.mestresLeadsCount + 1,
      ledger: [
        {
          id: `tx-${Date.now()}-ml`,
          source: 'Mestres',
          title: `Mediação de Orçamento — ${payload.master.name}`,
          grossKz: MASTER_LEAD_FEE_KZ,
          commissionKz: MASTER_LEAD_FEE_KZ,
          rateLabel: 'Ligação',
          createdAt: nowLabel(),
        },
        ...prev.ledger,
      ],
    }));

    pushNotification(
      'Pedido de orçamento enviado',
      `${payload.master.name} foi notificado para ${payload.location}.`,
      'mestres'
    );
    pushToast(`Orçamento enviado a ${payload.master.name} com proteção CentralAO.`);
  };

  const handleBookTransport = (order: Omit<TransportOrder, 'id' | 'createdAt'>) => {
    const fullOrder: TransportOrder = {
      ...order,
      id: `TR-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: nowLabel(),
    };
    setTransportOrders((prev) => [fullOrder, ...prev]);
    setActivity((prev) => ({ ...prev, transportsBooked: prev.transportsBooked + 1 }));

    setAdminStats((prev) => ({
      ...prev,
      totalVolumeKz: prev.totalVolumeKz + order.totalKz,
      transporteVolumeKz: prev.transporteVolumeKz + order.totalKz,
      transporteCommissionKz: prev.transporteCommissionKz + order.commissionKz,
      transporteOrdersCount: prev.transporteOrdersCount + 1,
      ledger: [
        {
          id: `tx-${Date.now()}-tr`,
          source: 'Transporte',
          title: `${order.vehicleType}: ${order.pickup} → ${order.dropoff}`,
          grossKz: order.totalKz,
          commissionKz: order.commissionKz,
          rateLabel: '12%',
          createdAt: nowLabel(),
        },
        ...prev.ledger,
      ],
    }));

    pushNotification(
      'Transporte solicitado',
      `${order.vehicleType} de ${order.pickup} para ${order.dropoff} (${formatKz(order.totalKz)}).`,
      'transporte'
    );
    pushToast(`Frete confirmado! Intermediação de ${formatKz(order.commissionKz)} registada.`);
  };

  const handleOpenAdmin = () => {
    setCreatorMode(true);
    setActiveTab('perfil');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleTabChange('comunidade')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
            aria-label="CentralAO — Início"
          >
            <BrandLogo />
          </button>

          <div className="flex items-center gap-1">
            {/* Search toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className={`min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center transition-colors ${
                searchOpen
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
              }`}
              aria-label="Pesquisar na CentralAO"
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            {/* Notifications popover trigger */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
                aria-label="Notificações"
                aria-expanded={notifOpen}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#F97316] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="animate-fade-in absolute right-0 mt-2 w-[310px] sm:w-[340px] bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/10 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">Notificações</h3>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-[#1E3A8A] hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Marcar lidas
                      </button>
                    )}
                  </div>
                  <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-100">
                    {notifications.map((notif) => (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => {
                          setNotifications((prev) =>
                            prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
                          );
                          handleTabChange(notif.tab);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#F8FAFC] transition-colors ${
                          notif.read ? 'opacity-75' : 'bg-[#FFF7ED]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0F172A]">
                            {notif.title}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {notif.timeAgo}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                          {notif.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Expandable Global Search Bar */}
      {searchOpen && (
        <div className="sticky top-14 z-20 bg-white border-b border-slate-200 animate-fade-in">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Pesquisar em Comunidade, Mercado ou Mestres..."
              className="flex-1 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none py-1.5"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] px-2 py-1"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24">
        {activeTab === 'comunidade' && (
          <ComunidadeView
            posts={posts}
            searchQuery={globalSearch}
            onToggleLike={handleToggleLike}
            onAddComment={handleAddComment}
            onCreatePost={handleCreatePost}
            onNavigateTab={handleTabChange}
          />
        )}
        {activeTab === 'mercado' && (
          <MercadoView
            products={products}
            globalSearch={globalSearch}
            onAddProduct={handleAddProduct}
            onPurchaseComplete={handlePurchaseComplete}
            onOpenAdmin={handleOpenAdmin}
          />
        )}
        {activeTab === 'mestres' && (
          <MestresView
            masters={masters}
            globalSearch={globalSearch}
            onRegisterMaster={handleRegisterMaster}
            onRequestQuote={handleRequestQuote}
          />
        )}
        {activeTab === 'transporte' && (
          <TransporteView orders={transportOrders} onBookTransport={handleBookTransport} />
        )}
        {activeTab === 'perfil' && (
          <PerfilView
            creatorMode={creatorMode}
            onToggleCreatorMode={setCreatorMode}
            stats={adminStats}
            activity={activity}
            onNavigateTab={handleTabChange}
          />
        )}
      </main>

      {/* Sticky Bottom 5-Tab Navigation Bar */}
      <nav
        aria-label="Navegação principal"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-safe"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-5 h-16">
          {NAV_ITEMS.map(({ key, label, Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleTabChange(key)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F97316] ${
                  active ? 'text-[#F97316]' : 'text-slate-500 hover:text-[#0F172A]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-full bg-[#F97316]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.3 : 1.8} />
                <span className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${active ? 'font-bold text-[#0F172A]' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
