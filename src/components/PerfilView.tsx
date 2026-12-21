import {
  ShieldCheck,
  TrendingUp,
  ShoppingBag,
  Wrench,
  Truck,
  MapPin,
  BarChart3,
  MessageSquare,
  ArrowUpRight,
} from 'lucide-react';
import { formatKz } from '../data/mockData';
import type { AdminRevenueStats, TabKey, UserActivitySummary } from '../types';

interface PerfilViewProps {
  creatorMode: boolean;
  onToggleCreatorMode: (enabled: boolean) => void;
  stats: AdminRevenueStats;
  activity: UserActivitySummary;
  onNavigateTab: (tab: TabKey) => void;
}

export function PerfilView({
  creatorMode,
  onToggleCreatorMode,
  stats,
  activity,
  onNavigateTab,
}: PerfilViewProps) {
  const totalCommissionsKz =
    stats.mercadoCommissionKz + stats.mestresCommissionKz + stats.transporteCommissionKz;

  const mercadoPct =
    totalCommissionsKz > 0 ? (stats.mercadoCommissionKz / totalCommissionsKz) * 100 : 0;
  const mestresPct =
    totalCommissionsKz > 0 ? (stats.mestresCommissionKz / totalCommissionsKz) * 100 : 0;
  const transportePct =
    totalCommissionsKz > 0 ? (stats.transporteCommissionKz / totalCommissionsKz) * 100 : 0;

  return (
    <div className="space-y-5">
      {/* User Profile Header Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center font-display text-lg font-extrabold shrink-0">
            MF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-extrabold text-[#0F172A]">
                Mateus Fernandes
              </h1>
              <ShieldCheck className="w-4 h-4 text-[#10B981]" aria-label="Conta verificada" />
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>Kilamba, Luanda</span>
              <span aria-hidden="true">·</span>
              <span>Membro CentralAO</span>
            </p>
          </div>
        </div>

        {/* Prominent Modo Criador (Admin) Toggle */}
        <div className="flex items-center justify-between sm:justify-end gap-3.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <div className="text-left sm:text-right">
            <p className="font-display text-sm font-bold text-[#0F172A]">
              Modo Criador (Admin)
            </p>
            <p className="text-xs text-slate-500">
              {creatorMode ? 'Painel de receitas visível' : 'Simular receitas em tempo real'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={creatorMode}
            aria-label="Alternar Modo Criador (Admin)"
            onClick={() => onToggleCreatorMode(!creatorMode)}
            className={`relative w-14 h-8 rounded-full transition-colors duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 ${
              creatorMode ? 'bg-[#F97316]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                creatorMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Personal Activity Summary */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Compras MCX',
            value: activity.purchasesCount,
            action: () => onNavigateTab('mercado'),
            Icon: ShoppingBag,
          },
          {
            label: 'Orçamentos',
            value: activity.quotesRequested,
            action: () => onNavigateTab('mestres'),
            Icon: Wrench,
          },
          {
            label: 'Fretes pedidos',
            value: activity.transportsBooked,
            action: () => onNavigateTab('transporte'),
            Icon: Truck,
          },
          {
            label: 'Publicações',
            value: activity.postsCreated,
            action: () => onNavigateTab('comunidade'),
            Icon: MessageSquare,
          },
        ].map(({ label, value, action, Icon }) => (
          <button
            key={label}
            type="button"
            onClick={action}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 text-left hover:border-slate-300 transition-colors"
          >
            <Icon className="w-4 h-4 text-[#1E3A8A] mb-2" />
            <p className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums leading-none">
              {value}
            </p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </button>
        ))}
      </section>

      {/* Creator Admin Analytics Dashboard */}
      {creatorMode ? (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#0F172A] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#F97316]" />
                Painel do Criador
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulação em tempo real atualizada a cada compra, inscrição de mestre ou frete.
              </p>
            </div>
          </div>

          {/* Primary KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#0F172A] text-white rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-medium text-slate-300">
                Volume Total de Transações
              </p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums mt-2 tracking-tight">
                {formatKz(stats.totalVolumeKz)}
              </p>
              <p className="text-xs text-slate-400 mt-2 tabular-nums">
                {stats.mercadoOrdersCount} compras · {stats.transporteOrdersCount} transportes ·{' '}
                {stats.mestresSignupsCount} mestres inscritos
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#10B981]/40 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#065F46]">
                  Total de Comissões CentralAO
                </p>
                <TrendingUp className="w-4 h-4 text-[#10B981]" />
              </div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#10B981] tabular-nums mt-2 tracking-tight">
                {formatKz(totalCommissionsKz)}
              </p>
              <p className="text-xs text-slate-500 mt-2 tabular-nums">
                Margem média efetiva:{' '}
                {stats.totalVolumeKz > 0
                  ? ((totalCommissionsKz / stats.totalVolumeKz) * 100).toFixed(1)
                  : '0.0'}
                % sobre o volume transacionado
              </p>
            </div>
          </div>

          {/* Revenue Breakdown by Pillar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-5">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Receitas por Área de Negócio
            </h3>

            {/* Multi-segment bar */}
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
              <div
                className="h-full bg-[#1E3A8A] transition-all duration-300"
                style={{ width: `${mercadoPct}%` }}
                title={`Mercado: ${mercadoPct.toFixed(1)}%`}
              />
              <div
                className="h-full bg-[#10B981] transition-all duration-300"
                style={{ width: `${mestresPct}%` }}
                title={`Mestres: ${mestresPct.toFixed(1)}%`}
              />
              <div
                className="h-full bg-[#F97316] transition-all duration-300"
                style={{ width: `${transportePct}%` }}
                title={`Transporte: ${transportePct.toFixed(1)}%`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1E3A8A]">
                  <span>Mercado (8%)</span>
                  <span className="tabular-nums">{mercadoPct.toFixed(0)}%</span>
                </div>
                <p className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums">
                  {formatKz(stats.mercadoCommissionKz)}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  Volume: {formatKz(stats.mercadoVolumeKz)} · {stats.mercadoOrdersCount} pedidos
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#059669]">
                  <span>Mestres (Taxas)</span>
                  <span className="tabular-nums">{mestresPct.toFixed(0)}%</span>
                </div>
                <p className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums">
                  {formatKz(stats.mestresCommissionKz)}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {stats.mestresSignupsCount} inscrições · {stats.mestresLeadsCount} orçamentos
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#EA580C]">
                  <span>Transporte (12%)</span>
                  <span className="tabular-nums">{transportePct.toFixed(0)}%</span>
                </div>
                <p className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums">
                  {formatKz(stats.transporteCommissionKz)}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  Volume: {formatKz(stats.transporteVolumeKz)} · {stats.transporteOrdersCount} fretes
                </p>
              </div>
            </div>
          </div>

          {/* Live Ledger Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                Registo de Comissões Recentes
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {stats.ledger.length} movimentos
              </span>
            </div>
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {stats.ledger.slice(0, 10).map((tx) => (
                <div
                  key={tx.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{tx.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span>{tx.source}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tx.rateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tx.createdAt}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-sm font-bold text-[#10B981] tabular-nums">
                      +{formatKz(tx.commissionKz)}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      Bruto {formatKz(tx.grossKz)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF7ED] text-[#F97316] flex items-center justify-center mx-auto">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Ative o Modo Criador (Admin)
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Ligue o interruptor acima para acompanhar o volume total em Kwanzas e todas as
            comissões geradas no Mercado (8%), Mestres e Transporte (12%).
          </p>
          <button
            type="button"
            onClick={() => onToggleCreatorMode(true)}
            className="min-h-[44px] px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            Abrir Painel do Criador
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </section>
      )}
    </div>
  );
}
