import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Truck,
  Copy,
  Check,
  CheckCircle2,
  ArrowLeft,
  Smartphone,
  Clock,
  Loader2,
  Receipt,
  BarChart3,
} from 'lucide-react';
import { ModalSheet } from './ModalSheet';
import { MediaFallback } from './MediaFallback';
import {
  DEFAULT_MARKETPLACE_DELIVERY_KZ,
  MARKETPLACE_FEE_RATE,
  TRANSPORT_FEE_RATE,
  formatKz,
} from '../data/mockData';
import type { ProductItem } from '../types';

type CheckoutStep = 'resumo' | 'multicaixa' | 'confirmado';

interface GeneratedReference {
  entity: string;
  reference: string;
  receiptCode: string;
  timestamp: string;
}

interface MulticaixaCheckoutModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onConfirmPurchase: (payload: {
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

function generateMulticaixaReference(): GeneratedReference {
  const seg1 = Math.floor(100 + Math.random() * 899);
  const seg2 = Math.floor(100 + Math.random() * 899);
  const seg3 = Math.floor(100 + Math.random() * 899);
  const receiptNum = Math.floor(10000 + Math.random() * 89999);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return {
    entity: '00145',
    reference: `${seg1} ${seg2} ${seg3}`,
    receiptCode: `MCX-${now.getFullYear()}-${receiptNum}`,
    timestamp: `Hoje, ${hh}:${mm}`,
  };
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MulticaixaCheckoutModal({
  product,
  onClose,
  onConfirmPurchase,
  onOpenAdmin,
}: MulticaixaCheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('resumo');
  const [includeDelivery, setIncludeDelivery] = useState(false);
  const [phone, setPhone] = useState('923 418 290');
  const [phoneError, setPhoneError] = useState('');
  const [mcxRef, setMcxRef] = useState<GeneratedReference | null>(null);
  const [copiedField, setCopiedField] = useState<'entity' | 'ref' | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(1799);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (product) {
      setStep('resumo');
      setIncludeDelivery(false);
      setPhoneError('');
      setMcxRef(null);
      setCopiedField(null);
      setSecondsLeft(1799);
      setProcessing(false);
    }
  }, [product]);

  useEffect(() => {
    if (step !== 'multicaixa') return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [step]);

  if (!product) return null;

  const subtotalKz = product.priceKz;
  const marketplaceFeeKz = Math.round(subtotalKz * MARKETPLACE_FEE_RATE);
  const deliveryKz = includeDelivery ? DEFAULT_MARKETPLACE_DELIVERY_KZ : 0;
  const deliveryCommissionKz = includeDelivery
    ? Math.round(DEFAULT_MARKETPLACE_DELIVERY_KZ * TRANSPORT_FEE_RATE)
    : 0;
  const totalKz = subtotalKz + marketplaceFeeKz + deliveryKz;

  const handleProceedToMulticaixa = () => {
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 9) {
      setPhoneError('Indique um número de telemóvel angolano válido (9 dígitos).');
      return;
    }
    setPhoneError('');
    setMcxRef(generateMulticaixaReference());
    setSecondsLeft(1799);
    setStep('multicaixa');
  };

  const handleCopy = (text: string, field: 'entity' | 'ref') => {
    const raw = text.replace(/\s+/g, '');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(raw).catch(() => {});
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSimulatePayment = () => {
    if (!mcxRef || processing) return;
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onConfirmPurchase({
        product,
        includeDelivery,
        subtotalKz,
        marketplaceFeeKz,
        deliveryKz,
        deliveryCommissionKz,
        totalKz,
        reference: mcxRef.reference,
        receiptCode: mcxRef.receiptCode,
      });
      setStep('confirmado');
    }, 1250);
  };

  const modalTitle =
    step === 'resumo'
      ? 'Resumo e Pagamento Seguro'
      : step === 'multicaixa'
      ? 'Multicaixa Express'
      : 'Pagamento Confirmado';

  const modalSubtitle =
    step === 'resumo'
      ? 'Verifique o valor e a proteção CentralAO antes de gerar a referência'
      : step === 'multicaixa'
      ? 'Pagamento simulado por referência em Kwanzas'
      : 'A sua compra está protegida até confirmar a receção';

  return (
    <ModalSheet
      open={Boolean(product)}
      onClose={onClose}
      title={modalTitle}
      subtitle={modalSubtitle}
      maxWidthClass="sm:max-w-[500px]"
    >
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-4 text-xs font-medium text-slate-500">
        <span className={step === 'resumo' ? 'text-[#0F172A] font-semibold' : 'text-[#10B981]'}>
          1. Resumo
        </span>
        <span aria-hidden="true">·</span>
        <span
          className={
            step === 'multicaixa'
              ? 'text-[#0F172A] font-semibold'
              : step === 'confirmado'
              ? 'text-[#10B981]'
              : ''
          }
        >
          2. Multicaixa Express
        </span>
        <span aria-hidden="true">·</span>
        <span className={step === 'confirmado' ? 'text-[#10B981] font-semibold' : ''}>
          3. Confirmação
        </span>
      </div>

      {/* STEP 1: RESUMO & COMISSÃO */}
      {step === 'resumo' && (
        <div className="space-y-4">
          <div className="flex gap-3.5 items-center bg-[#F8FAFC] p-3 rounded-xl border border-slate-200/80">
            <div className="w-20 shrink-0 rounded-lg overflow-hidden">
              <MediaFallback
                src={product.imageUrl}
                alt={product.imageAlt || product.title}
                variant={product.visualVariant}
                aspectClass="aspect-[4/3]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-500">
                {product.category} · {product.location}
              </p>
              <h3 className="text-sm font-semibold text-[#0F172A] leading-snug line-clamp-2 mt-0.5">
                {product.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1">Vendedor: {product.sellerName}</p>
            </div>
          </div>

          {/* Optional delivery checkbox */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={includeDelivery}
              onChange={(e) => setIncludeDelivery(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-[#F97316] rounded shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#F97316] shrink-0" />
                  Solicitar Transporte CentralAO
                </span>
                <span className="text-sm font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                  +{formatKz(DEFAULT_MARKETPLACE_DELIVERY_KZ)}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Entrega porta-a-porta em Luanda com acompanhamento (88% motorista · 12% intermediação).
              </p>
            </div>
          </label>

          {/* Breakdown */}
          <div className="bg-[#F8FAFC] rounded-xl p-4 space-y-2.5 border border-slate-200/80 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Subtotal do produto</span>
              <span className="font-medium text-[#0F172A] tabular-nums">{formatKz(subtotalKz)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Taxa de Serviço e Proteção CentralAO (8%)</span>
              <span className="font-medium text-[#0F172A] tabular-nums">
                {formatKz(marketplaceFeeKz)}
              </span>
            </div>
            {includeDelivery && (
              <div className="flex items-center justify-between text-slate-600">
                <span>Transporte CentralAO</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {formatKz(deliveryKz)}
                </span>
              </div>
            )}
            <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
              <span className="font-display font-bold text-[#0F172A]">Total a Pagar</span>
              <span className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums">
                {formatKz(totalKz)}
              </span>
            </div>
          </div>

          {/* Phone input for MCX Express */}
          <div>
            <label
              htmlFor="mcx-phone"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Telemóvel associado ao Multicaixa Express
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 bg-white focus-within:border-[#1E3A8A] focus-within:ring-2 focus-within:ring-[#1E3A8A]/15 overflow-hidden">
              <span className="px-3 py-2.5 text-sm font-medium text-slate-500 bg-slate-50 border-r border-slate-200 select-none">
                +244
              </span>
              <input
                id="mcx-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (phoneError) setPhoneError('');
                }}
                placeholder="923 000 000"
                className="flex-1 px-3 py-2.5 text-sm text-[#0F172A] tabular-nums focus:outline-none"
              />
            </div>
            {phoneError && <p className="text-xs text-red-600 mt-1">{phoneError}</p>}
          </div>

          {/* Trust Badge */}
          <div className="flex items-start gap-2.5 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 p-3.5 text-[#065F46]">
            <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed font-medium">
              Pagamento Seguro CentralAO: o valor fica retido até confirmar a receção.
            </p>
          </div>

          <button
            type="button"
            onClick={handleProceedToMulticaixa}
            className="w-full min-h-[48px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Smartphone className="w-4 h-4" />
            Pagar com Multicaixa Express
          </button>
        </div>
      )}

      {/* STEP 2: MULTICAIXA EXPRESS SIMULATED PAYMENT SCREEN */}
      {step === 'multicaixa' && mcxRef && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep('resumo')}
            disabled={processing}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Alterar resumo da compra
          </button>

          {/* Realistic Multicaixa Express Reference Card */}
          <div className="rounded-2xl bg-[#0F172A] text-white p-5 space-y-4 shadow-lg shadow-slate-900/15">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F97316] flex items-center justify-center font-display font-extrabold text-sm tracking-tight text-white">
                  MCX
                </div>
                <div>
                  <p className="font-display text-sm font-bold leading-tight">
                    Multicaixa Express
                  </p>
                  <p className="text-[11px] text-slate-300">Pagamento por Referência</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-300 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                {formatTimer(secondsLeft)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-slate-400">Entidade</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-display text-lg font-bold tracking-wider tabular-nums">
                    {mcxRef.entity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(mcxRef.entity, 'entity')}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                    aria-label="Copiar entidade"
                  >
                    {copiedField === 'entity' ? (
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Telemóvel MCX</p>
                <p className="font-display text-sm font-semibold mt-2 tabular-nums text-slate-100">
                  +244 {phone}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-300">Referência de Pagamento</p>
                <p className="font-display text-xl sm:text-2xl font-extrabold tracking-widest tabular-nums mt-0.5 text-white">
                  {mcxRef.reference}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(mcxRef.reference, 'ref')}
                className="min-h-[40px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors shrink-0"
              >
                {copiedField === 'ref' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    Copiada
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </>
                )}
              </button>
            </div>

            <div className="flex items-end justify-between pt-1">
              <div>
                <p className="text-[11px] text-slate-400">Montante em Kwanzas</p>
                <p className="font-display text-2xl font-extrabold text-[#F97316] tabular-nums leading-tight">
                  {formatKz(totalKz)}
                </p>
              </div>
              <span className="text-[11px] text-slate-300 text-right leading-snug">
                Proteção CentralAO
                <br />
                incluída ({formatKz(marketplaceFeeKz)})
              </span>
            </div>
          </div>

          {/* Simple instruction box */}
          <div className="bg-[#F8FAFC] rounded-xl p-3.5 border border-slate-200/80 text-xs text-slate-600 leading-relaxed space-y-1.5">
            <p className="font-semibold text-[#0F172A]">Como concluir (simulação):</p>
            <p>
              1. Utilize a entidade e referência acima na aplicação Multicaixa Express ou ATM.
            </p>
            <p>
              2. Clique no botão abaixo para simular a validação imediata do pagamento.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSimulatePayment}
            disabled={processing}
            className="w-full min-h-[48px] rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-80 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                A confirmar pagamento no Express...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Confirmar Pagamento de {formatKz(totalKz)}
              </>
            )}
          </button>
        </div>
      )}

      {/* STEP 3: CONFIRMAÇÃO BEM-SUCEDIDA */}
      {step === 'confirmado' && mcxRef && (
        <div className="space-y-4">
          <div className="text-center pt-2 pb-1">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] ring-8 ring-[#ECFDF5]/60 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-9 h-9 text-[#10B981]" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#0F172A]">
              Pagamento bem-sucedido!
            </h3>
            <p className="text-sm text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
              O pagamento via Multicaixa Express foi validado e o valor encontra-se protegido pela
              CentralAO.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-[#1E3A8A]" />
                Comprovativo Digital
              </span>
              <span className="text-xs font-medium text-[#065F46]">Liquidado</span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-500">Nº Operação</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">{mcxRef.receiptCode}</span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-500">Entidade / Referência</span>
              <span className="font-medium text-[#0F172A] tabular-nums">
                {mcxRef.entity} · {mcxRef.reference}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-500">Data</span>
              <span className="text-[#0F172A]">{mcxRef.timestamp}</span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-500">Artigo</span>
              <span className="text-[#0F172A] font-medium truncate max-w-[200px]">
                {product.title}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-500">Entrega</span>
              <span className="text-[#0F172A]">
                {includeDelivery ? 'Transporte CentralAO agendado' : 'Levantamento com o vendedor'}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="font-display font-bold text-[#0F172A]">Total Pago</span>
              <span className="font-display text-lg font-extrabold text-[#10B981] tabular-nums">
                {formatKz(totalKz)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 p-3 text-xs text-[#065F46]">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span>
              Estado de custódia: valor retido até confirmar a receção junto de {product.sellerName}.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="min-h-[46px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-[#1E3A8A]" />
              Ver Comissão Admin
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-sm flex items-center justify-center transition-colors"
            >
              Concluir
            </button>
          </div>
        </div>
      )}
    </ModalSheet>
  );
}
