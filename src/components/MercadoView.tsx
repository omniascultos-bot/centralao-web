import { useState } from 'react';
import { Search, Plus, ShieldCheck, ShoppingBag, MapPin } from 'lucide-react';
import { ModalSheet } from './ModalSheet';
import { MediaFallback } from './MediaFallback';
import { MulticaixaCheckoutModal } from './MulticaixaCheckoutModal';
import { LUANDA_LOCATIONS, PRODUCT_CATEGORIES, formatKz } from '../data/mockData';
import type {
  LuandaLocation,
  ProductCategory,
  ProductItem,
  ProductVisualVariant,
} from '../types';

interface MercadoViewProps {
  products: ProductItem[];
  globalSearch: string;
  onAddProduct: (item: Omit<ProductItem, 'id' | 'stock'>) => void;
  onPurchaseComplete: (payload: {
    product: ProductItem;
    includeDelivery: boolean;
    subtotalKz: number;
    marketplaceFeeKz: number;
    deliveryKz: number;
    deliveryCommissionKz: number;
    totalKz: number;
    reference: string;
    receiptCode: string;
  }) => void;
  onOpenAdmin: () => void;
}

const CATEGORY_TO_VARIANT: Record<Exclude<ProductCategory, 'Todas'>, ProductVisualVariant> = {
  Ferramentas: 'hardware',
  Móveis: 'furniture',
  Eletrónica: 'solar',
  Construção: 'construction',
};

export function MercadoView({
  products,
  globalSearch,
  onAddProduct,
  onPurchaseComplete,
  onOpenAdmin,
}: MercadoViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Todas');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [sellOpen, setSellOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'Todas'>>('Ferramentas');
  const [priceInput, setPriceInput] = useState('');
  const [sellerName, setSellerName] = useState('Mateus Fernandes');
  const [location, setLocation] = useState<LuandaLocation>('Kilamba');
  const [condition, setCondition] = useState<'Novo' | 'Seminovo'>('Novo');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filteredProducts = products.filter((item) => {
    const matchesCat = selectedCategory === 'Todas' || item.category === selectedCategory;
    const matchesSearch =
      !effectiveQuery ||
      item.title.toLowerCase().includes(effectiveQuery) ||
      item.category.toLowerCase().includes(effectiveQuery) ||
      item.location.toLowerCase().includes(effectiveQuery) ||
      item.sellerName.toLowerCase().includes(effectiveQuery);
    return matchesCat && matchesSearch;
  });

  const handlePublishProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(priceInput.replace(/\D/g, ''));
    if (title.trim().length < 4) {
      setFormError('Indique um título claro para o produto.');
      return;
    }
    if (!parsedPrice || parsedPrice < 1000) {
      setFormError('Indique um preço válido em Kwanzas (mínimo 1 000 Kz).');
      return;
    }
    onAddProduct({
      title: title.trim(),
      category,
      priceKz: parsedPrice,
      sellerName: sellerName.trim() || 'Vendedor CentralAO',
      location,
      condition,
      description:
        description.trim() || 'Artigo disponível para entrega protegida em Luanda.',
      visualVariant: CATEGORY_TO_VARIANT[category],
    });
    setTitle('');
    setPriceInput('');
    setDescription('');
    setFormError('');
    setSellOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#10B981] flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Pagamento protegido via Multicaixa Express
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Mercado CentralAO
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ferramentas, móveis, energia e materiais de construção em Luanda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSellOpen(true)}
          className="min-h-[44px] px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-sm shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Vender Produto
        </button>
      </div>

      {/* Search + Category filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Procurar produto, vendedor ou zona (ex.: Viana, Talatona)..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {PRODUCT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
          <p className="font-display font-bold text-[#0F172A]">Nenhum artigo encontrado</p>
          <p className="text-sm text-slate-500 mt-1">
            Altere a pesquisa ou publique o seu próprio produto para venda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredProducts.map((item) => (
            <article
              key={item.id}
              className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col hover:shadow-md hover:shadow-slate-900/5 transition-all duration-200"
            >
              <MediaFallback
                src={item.imageUrl}
                alt={item.imageAlt || item.title}
                variant={item.visualVariant}
                aspectClass="aspect-[4/3]"
              />
              <div className="p-4 flex flex-col flex-1">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.condition}</span>
                </div>
                <h2 className="font-display text-[15px] font-bold text-[#0F172A] leading-snug mt-1 line-clamp-2">
                  {item.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {item.location} · {item.sellerName}
                  </span>
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-slate-100">
                  <div>
                    <p className="font-display text-lg font-extrabold text-[#0F172A] tabular-nums leading-none">
                      {formatKz(item.priceKz)}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      +8% proteção CentralAO
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="min-h-[42px] px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E3A8A] active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all shrink-0 whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Comprar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Vender Produto Modal */}
      <ModalSheet
        open={sellOpen}
        onClose={() => setSellOpen(false)}
        title="Vender Produto no Mercado"
        subtitle="Publique gratuitamente — a taxa de 8% aplica-se apenas quando vender"
      >
        <form onSubmit={handlePublishProduct} className="space-y-4">
          <div>
            <label htmlFor="prod-title" className="block text-xs font-semibold text-[#0F172A] mb-1">
              Título do produto
            </label>
            <input
              id="prod-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Ex.: Rebarbadora Bosch 2200W"
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prod-cat" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Categoria
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<ProductCategory, 'Todas'>)
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
              >
                {(['Ferramentas', 'Móveis', 'Eletrónica', 'Construção'] as const).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Preço em Kwanzas (Kz)
              </label>
              <input
                id="prod-price"
                type="number"
                min={1000}
                step={500}
                value={priceInput}
                onChange={(e) => {
                  setPriceInput(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Ex.: 75000"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prod-seller" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Nome do vendedor / loja
              </label>
              <input
                id="prod-seller"
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
            <div>
              <label htmlFor="prod-loc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Localização em Luanda
              </label>
              <select
                id="prod-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value as LuandaLocation)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
              >
                {LUANDA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F172A] mb-1.5">Estado</span>
            <div className="grid grid-cols-2 gap-2">
              {(['Novo', 'Seminovo'] as const).map((state) => (
                <button
                  key={state}
                  type="button"
                  onClick={() => setCondition(state)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors ${
                    condition === state
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {state}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-semibold text-[#0F172A] mb-1">
              Descrição breve
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes técnicos, garantia ou disponibilidade de entrega..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A] resize-none"
            />
          </div>

          {formError && <p className="text-xs text-red-600">{formError}</p>}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm transition-colors"
          >
            Publicar Produto
          </button>
        </form>
      </ModalSheet>

      {/* Multicaixa Express Checkout & Commission Modal */}
      <MulticaixaCheckoutModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onConfirmPurchase={onPurchaseComplete}
        onOpenAdmin={onOpenAdmin}
      />
    </div>
  );
}
