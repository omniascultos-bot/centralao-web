import { useState } from 'react';
import { Truck, Bike, MapPin, ShieldCheck, ArrowRight, CheckCircle2, Package } from 'lucide-react';
import {
  LUANDA_LOCATIONS,
  estimateTransportFare,
  formatKz,
} from '../data/mockData';
import type { CargoType, LuandaLocation, TransportOrder, VehicleType } from '../types';

interface TransporteViewProps {
  orders: TransportOrder[];
  onBookTransport: (order: Omit<TransportOrder, 'id' | 'createdAt'>) => void;
}

const CARGO_TYPES: CargoType[] = ['Mercadoria Leve', 'Móveis', 'Materiais de Construção'];

const VEHICLE_OPTIONS: Array<{
  type: VehicleType;
  label: string;
  capacity: string;
  Icon: typeof Bike;
}> = [
  { type: 'Mota', label: 'Mota', capacity: 'Até 25 kg · Encomendas rápidas', Icon: Bike },
  { type: 'Carrinha', label: 'Carrinha', capacity: 'Até 1 200 kg · Sofás e sacos', Icon: Truck },
  { type: 'Camião', label: 'Camião', capacity: 'Até 5 000 kg · Obras e lotes', Icon: Package },
];

export function TransporteView({ orders, onBookTransport }: TransporteViewProps) {
  const [pickup, setPickup] = useState<LuandaLocation>('Viana');
  const [dropoff, setDropoff] = useState<LuandaLocation>('Kilamba');
  const [cargoType, setCargoType] = useState<CargoType>('Materiais de Construção');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Carrinha');
  const [notes, setNotes] = useState('');
  const [justBooked, setJustBooked] = useState<TransportOrder | null>(null);

  const estimate = estimateTransportFare(pickup, dropoff, cargoType, vehicleType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const orderPayload = {
      pickup,
      dropoff,
      cargoType,
      vehicleType,
      notes: notes.trim(),
      totalKz: estimate.totalKz,
      driverKz: estimate.driverKz,
      commissionKz: estimate.commissionKz,
    };
    onBookTransport(orderPayload);
    setJustBooked({
      ...orderPayload,
      id: `TR-${Date.now().toString().slice(-4)}`,
      createdAt: 'Agora mesmo',
    });
    setNotes('');
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-[#F97316] mb-1">
          Logística transparente em Luanda
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Transporte e Fretes
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Calcule o preço estimado na hora com divisão clara entre motorista (88%) e intermediação
          (12%).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="t-pickup" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Local de recolha
              </label>
              <select
                id="t-pickup"
                value={pickup}
                onChange={(e) => setPickup(e.target.value as LuandaLocation)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1E3A8A]"
              >
                {LUANDA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="t-dropoff" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Local de entrega
              </label>
              <select
                id="t-dropoff"
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value as LuandaLocation)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1E3A8A]"
              >
                {LUANDA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cargo Type */}
          <div>
            <span className="block text-xs font-semibold text-[#0F172A] mb-2">Tipo de carga</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {CARGO_TYPES.map((cargo) => {
                const active = cargoType === cargo;
                return (
                  <button
                    key={cargo}
                    type="button"
                    onClick={() => setCargoType(cargo)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border transition-colors text-center ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cargo}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vehicle Type */}
          <div>
            <span className="block text-xs font-semibold text-[#0F172A] mb-2">Tipo de viatura</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {VEHICLE_OPTIONS.map(({ type, label, capacity, Icon }) => {
                const active = vehicleType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setVehicleType(type)}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                      active
                        ? 'bg-[#FFF7ED] border-[#F97316] ring-1 ring-[#F97316]'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        className={`w-5 h-5 ${active ? 'text-[#F97316]' : 'text-[#0F172A]'}`}
                      />
                      {active && <CheckCircle2 className="w-4 h-4 text-[#F97316]" />}
                    </div>
                    <span className="font-display text-sm font-bold text-[#0F172A]">{label}</span>
                    <span className="text-[11px] text-slate-500 leading-snug">{capacity}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="t-notes" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Observações de carga (opcional)
            </label>
            <textarea
              id="t-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: 20 sacos de cimento, acesso fácil para carrinha, ligar 15 min antes."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A] resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Truck className="w-4 h-4" />
            Solicitar Transporte ({formatKz(estimate.totalKz)})
          </button>
        </form>

        {/* Live Price Breakdown Card */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-[#0F172A] text-white rounded-2xl p-5 sm:p-6 space-y-5 shadow-md shadow-slate-900/10">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium text-white">
                <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                {pickup}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-medium text-white">{dropoff}</span>
            </div>

            <div className="pt-1 border-t border-white/10">
              <p className="text-xs text-slate-400">Estimativa total do frete</p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums mt-1">
                {formatKz(estimate.totalKz)}
              </p>
              <p className="text-xs text-slate-400 mt-1 tabular-nums">
                {vehicleType} · {cargoType} · ~{estimate.distanceKm} km
              </p>
            </div>

            {/* 88% / 12% visual split bar */}
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-white/10">
                <div className="h-full bg-[#10B981]" style={{ width: '88%' }} />
                <div className="h-full bg-[#F97316]" style={{ width: '12%' }} />
              </div>

              <div className="space-y-2.5 pt-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Valor do Motorista (88%)</span>
                  <span className="font-display font-bold text-[#10B981] tabular-nums">
                    {formatKz(estimate.driverKz)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Taxa de Intermediação CentralAO (12%)</span>
                  <span className="font-display font-bold text-[#F97316] tabular-nums">
                    {formatKz(estimate.commissionKz)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <span>
                Motoristas verificados em Luanda com proteção de carga e comprovativo digital na
                entrega.
              </span>
            </div>
          </div>

          {/* Instant booking confirmation */}
          {justBooked && (
            <div className="bg-[#ECFDF5] border border-[#10B981]/35 rounded-2xl p-4 text-xs text-[#065F46] space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                Pedido confirmado · {justBooked.id}
              </div>
              <p className="leading-relaxed">
                {justBooked.vehicleType} solicitada de <strong>{justBooked.pickup}</strong> para{' '}
                <strong>{justBooked.dropoff}</strong> ({formatKz(justBooked.totalKz)}). Comissão
                registada no Painel do Criador.
              </p>
            </div>
          )}

          {/* Recent session requests */}
          {orders.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#0F172A]">
                Os seus pedidos recentes
              </h2>
              <div className="divide-y divide-slate-100">
                {orders.slice(0, 4).map((ord) => (
                  <div key={ord.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F172A] truncate">
                        {ord.vehicleType} · {ord.pickup} → {ord.dropoff}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {ord.cargoType} · {ord.createdAt}
                      </p>
                    </div>
                    <span className="font-display font-bold text-[#0F172A] tabular-nums shrink-0">
                      {formatKz(ord.totalKz)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
